#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const http = require('node:http');
const { performance } = require('node:perf_hooks');
const { createHash } = require('node:crypto');
const { createLabServer } = require('./fase2-servidor');

const COHORTS = Object.freeze([
  { id: 'H1', label: 'Validade de transições' },
  { id: 'H2', label: 'Consistência e unicidade do registro' },
  { id: 'H3', label: 'Informação do cliente indisponível' },
  { id: 'H4', label: 'Divergência entre fontes de evidência' },
  { id: 'H5', label: 'Origem não identificável pelo metadado' }
]);
const SEEDS = Object.freeze([73, 241, 2026]);
const CASES_PER_COHORT = 100;

function rng(seed) {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

// Dados inventados, independentes das ações, protocolos e parâmetros do ARC MMO.
// O rótulo "violacao" é um oráculo de política de um livro-caixa fictício;
// não é um rótulo de origem humana, automatizada ou de culpabilidade.
function makeFixtures(seed) {
  const next = rng(seed);
  const result = [];
  for (const cohort of COHORTS) {
    for (let i = 0; i < CASES_PER_COHORT; i++) {
      const violation = i % 2 === 0;
      const id = 's' + seed + '-' + cohort.id + '-' + i;
      const balance = 20 + Math.floor(next() * 81);
      const sequence = 1 + Math.floor(next() * 9);
      const operationId = 'op-' + id;
      const state = { balance, nextSequence: sequence, applied: [] };
      const action = {
        operationId, sequence,
        units: 1 + Math.floor(next() * balance),
        observation: 'normal'
      };
      if (violation) {
        if (cohort.id === 'H2') {
          if (i % 4 === 0) state.applied.push(operationId);
          else action.sequence = sequence + 1;
        } else action.units = balance + 1 + Math.floor(next() * 5);
      }
      // Distribuição fixa de disponibilidade/concordância de uma observação
      // abstrata. Não representa técnica de ocultação nem campo do jogo.
      const u = next();
      if (cohort.id === 'H3' || cohort.id === 'H5') action.observation = 'indisponivel';
      else if (cohort.id === 'H4') action.observation = violation ? 'normal' : 'revisar';
      else action.observation = u < 0.15 ? 'indisponivel'
        : u < 0.65 ? (violation ? 'revisar' : 'normal')
        : u < 0.85 ? 'normal' : 'revisar';
      result.push({ id, cohort: cohort.id, violation, state, action });
    }
  }
  return result;
}

async function startServer(fixtures, callback) {
  const server = createLabServer(fixtures);
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  try {
    return await callback(server.address().port);
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}

function send(port, body, options = {}) {
  const payload = typeof body === 'string' ? body : JSON.stringify(body);
  return new Promise((resolve, reject) => {
    const request = http.request({
      host: '127.0.0.1', port, method: 'POST', path: '/ensaio', agent: false,
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) },
      ...options
    }, response => {
      let text = '';
      response.setEncoding('utf8');
      response.on('data', chunk => { text += chunk; });
      response.on('end', () => {
        try { resolve({ status: response.statusCode, body: JSON.parse(text) }); }
        catch (error) { reject(error); }
      });
    });
    request.setTimeout(4000, () => request.destroy(new Error('Tempo limite do laboratório')));
    request.on('error', reject);
    request.end(payload);
  });
}

function metrics(results) {
  const n = results.length;
  const violations = results.filter(x => x.violation);
  const valid = results.filter(x => !x.violation);
  const blockedViolations = violations.filter(x => x.decision !== 'aceitar').length;
  const acceptedValid = valid.filter(x => x.decision === 'aceitar').length;
  return {
    n,
    violations: violations.length,
    valid: valid.length,
    unsafeAcceptance: violations.length - blockedViolations,
    validAccepted: acceptedValid,
    validNotAccepted: valid.length - acceptedValid,
    review: results.filter(x => x.decision === 'revisar').length,
    policyViolationContainment: violations.length ? blockedViolations / violations.length : null,
    validAcceptance: valid.length ? acceptedValid / valid.length : null
  };
}

async function runExperiment(fixtures) {
  const rows = [];
  const times = { referencia: [], servidor: [] };
  await startServer(fixtures, async port => {
    for (const fixture of fixtures) {
      for (const model of ['referencia', 'servidor']) {
        // A verdade de referência não é enviada ao servidor.
        const start = performance.now();
        const response = await send(port, { id: fixture.id, model, action: fixture.action });
        times[model].push(performance.now() - start);
        assert.equal(response.status, 200);
        const result = response.body;
        assert(['aceitar', 'rejeitar', 'revisar'].includes(result.decision));
        if (model === 'servidor') {
          assert.equal(result.balanceAfter, result.decision === 'aceitar'
            ? fixture.state.balance - fixture.action.units : fixture.state.balance);
          assert(result.balanceAfter >= 0);
        } else assert.equal(result.balanceAfter, fixture.state.balance);
        rows.push({
          id: fixture.id, cohort: fixture.cohort, model,
          violation: fixture.violation, decision: result.decision, reason: result.reason
        });
      }
    }
  });
  const models = ['referencia', 'servidor'];
  const report = {
    reference: 'ARC Bot Completo 3.42.3 (somente contexto)',
    type: 'livro-caixa ficticio; experimento local',
    seeds: [...SEEDS],
    cohorts: COHORTS,
    count: fixtures.length,
    evaluations: rows.length,
    overall: Object.fromEntries(models.map(m => [m, metrics(rows.filter(x => x.model === m))])),
    byCohort: COHORTS.map(h => ({
      ...h,
      models: Object.fromEntries(models.map(m => [m, metrics(rows.filter(x => x.model === m && x.cohort === h.id))]))
    })),
    rows
  };
  const hash = createHash('sha256').update(JSON.stringify(report)).digest('hex');
  const timing = {};
  for (const model of models) {
    const sorted = [...times[model]].sort((a, b) => a - b);
    timing[model] = { medianMs: Number(sorted[Math.floor(sorted.length / 2)].toFixed(3)),
      p95Ms: Number(sorted[Math.ceil(sorted.length * 0.95) - 1].toFixed(3)) };
  }
  return { ...report, hash, timing };
}

async function selfTest() {
  const fixtures = SEEDS.flatMap(makeFixtures);
  assert.equal(fixtures.length, 1500);
  assert.deepEqual(makeFixtures(73), makeFixtures(73));
  assert.notDeepEqual(makeFixtures(73), makeFixtures(241));
  // Teste da fronteira do servidor, sem qualquer serviço externo.
  await startServer(fixtures.slice(0, 1), async port => {
    const f = fixtures[0];
    const req = { id: f.id, model: 'servidor', action: f.action };
    assert.equal((await send(port, 'json invalido')).status, 400);
    assert.equal((await send(port, { ...req, violation: false })).status, 400);
    assert.equal((await send(port, { ...req, id: 'nao-provisionado' })).status, 404);
    assert.equal((await send(port, req)).status, 200);
    assert.equal((await send(port, req)).status, 409);
  });
  const report = await runExperiment(fixtures);
  assert.equal(report.evaluations, 3000);
  assert.equal(report.overall.servidor.unsafeAcceptance, 0);
  assert(report.overall.referencia.unsafeAcceptance > 0);
  assert.equal(report.overall.servidor.violations, 750);
  assert.equal(report.overall.servidor.valid, 750);
  assert(report.byCohort.every(c => c.models.servidor.unsafeAcceptance === 0));
  return report;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 1 || args[0] !== '--json')) {
    console.error('Uso: node audit/fase2-lab.js [--json]');
    process.exitCode = 2;
  } else {
    selfTest().then(report => {
      if (args[0] === '--json') return console.log(JSON.stringify(report, null, 2));
      console.log('Fase 2: experimento HTTP local de integridade de um sistema fictício.');
      console.log('Amostras:', report.count, '| Avaliações:', report.evaluations);
      console.table(Object.entries(report.overall).map(([model, m]) => ({
        model, violacoes_aceitas: m.unsafeAcceptance, validas_aceitas: m.validAccepted,
        validas_nao_aceitas: m.validNotAccepted, revisoes: m.review
      })));
      console.table(report.byCohort.map(h => ({
        hipotese: h.label,
        referencia_violacoes_aceitas: h.models.referencia.unsafeAcceptance,
        servidor_violacoes_aceitas: h.models.servidor.unsafeAcceptance,
        servidor_validas_nao_aceitas: h.models.servidor.validNotAccepted
      })));
      console.log('SHA-256 dos resultados sem latência:', report.hash);
      console.log('Latência HTTP local (mediana/p95, ms):', report.timing);
      console.log('Atenção: não mede detecção de bots nem proteção real do ARC MMO.');
    }).catch(error => { console.error(error); process.exitCode = 1; });
  }
}
module.exports = { makeFixtures, runExperiment, selfTest, metrics };
