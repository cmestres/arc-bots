#!/usr/bin/env node
'use strict';

// Laboratório offline. Os avisos são fixtures, não resultados de detectores reais.
// Nenhum browser, userscript, socket, rede, API do jogo ou credencial é utilizado.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');

const HYPOTHESES = Object.freeze([
  { id: 'H1', title: 'Análise comportamental' },
  { id: 'H2', title: 'Verificação periódica' },
  { id: 'H3', title: 'Sinais do navegador' },
  { id: 'H4', title: 'Agregação de sinais' },
  { id: 'H5', title: 'Identificação do userscript' }
].map(Object.freeze));

const FIXTURES = Object.freeze([
  { id: 'controle', signal: 'sem_aviso', expect: 'concluido' },
  { id: 'aviso', signal: 'aviso_simulado', expect: 'interrompido' },
  { id: 'incerteza', signal: 'evidencia_indisponivel', expect: 'interrompido' }
].map(Object.freeze));

function digest(value) {
  return createHash('sha256').update(JSON.stringify(value), 'utf8').digest('hex');
}

// Encadeamento local, apenas para detectar alterações acidentais no relatório.
// Não é assinatura digital ou prova de autoria.
function journal() {
  const events = [];
  return {
    record(type, state, detail) {
      const item = { seq: events.length + 1, type, state, detail,
        previous: events.length ? events[events.length - 1].hash : null };
      events.push(Object.freeze({ ...item, hash: digest(item) }));
    },
    snapshot() { return events.map(item => ({ ...item })); }
  };
}

function verifyJournal(events) {
  if (!Array.isArray(events) || !events.length) return false;
  return events.every((item, i) => {
    const { hash, ...data } = item;
    return data.seq === i + 1 &&
      data.previous === (i === 0 ? null : events[i - 1].hash) &&
      digest(data) === hash;
  });
}

function runTrial(hypothesis, fixture) {
  if (!HYPOTHESES.some(h => h.id === hypothesis.id) ||
      !FIXTURES.some(f => f.id === fixture.id &&
        f.signal === fixture.signal && f.expect === fixture.expect)) {
    throw new TypeError('Cenário fora das fixtures do laboratório');
  }
  const log = journal();
  let state = 'ativo';
  let consumed = 0;
  let skipped = 0;
  function simulatedActivity() {
    if (state !== 'ativo') {
      skipped++;
      log.record('atividade_omitida', state, 'Nenhum efeito externo');
      return;
    }
    consumed++;
    log.record('atividade_ficticia', state, 'Contador local apenas');
  }
  log.record('inicio', state, hypothesis.id + '/' + fixture.id);
  simulatedActivity();
  log.record('observacao_fornecida', state, fixture.signal);

  // Contenção: se houver um aviso externo simulado ou incerteza, encerra.
  // Nenhum critério de detecção é calculado aqui.
  if (fixture.signal !== 'sem_aviso') {
    state = 'interrompido';
    log.record('interrupcao_segura', state, fixture.signal);
  }
  simulatedActivity();
  simulatedActivity();
  if (state === 'ativo') state = 'concluido';
  log.record('fim', state, 'Ensaio sintético finalizado');
  const events = log.snapshot();

  return {
    id: hypothesis.id + '/' + fixture.id,
    hypothesis: hypothesis.title,
    source: 'fixture_sintetica',
    suppliedSignal: fixture.signal,
    expectedState: fixture.expect,
    finalState: state,
    fictitiousActivities: consumed,
    skippedActivities: skipped,
    journalIntegrity: verifyJournal(events),
    events
  };
}

function buildReport() {
  const trials = HYPOTHESES.flatMap(h => FIXTURES.map(f => runTrial(h, f)));
  const report = {
    schemaVersion: 1,
    referenceVersion: '3.42.3',
    origin: 'laboratorio_offline_dados_sinteticos',
    scope: 'instrumentacao_e_contencao; sem detector ou contramedida de evasao',
    realSystemValidation: false,
    hypotheses: HYPOTHESES,
    total: trials.length,
    completed: trials.filter(t => t.finalState === 'concluido').length,
    safelyStopped: trials.filter(t => t.finalState === 'interrompido').length,
    passed: trials.filter(t => t.expectedState === t.finalState && t.journalIntegrity).length,
    trials
  };
  return { ...report, reportHash: digest(report) };
}

function selfTest() {
  const report = buildReport();
  assert.equal(report.total, 15);
  assert.equal(report.completed, 5);
  assert.equal(report.safelyStopped, 10);
  assert.equal(report.passed, 15);
  assert.equal(buildReport().reportHash, report.reportHash);

  for (const trial of report.trials) {
    assert.equal(trial.finalState, trial.expectedState);
    assert.equal(trial.journalIntegrity, true);
    const stop = trial.events.findIndex(e => e.type === 'interrupcao_segura');
    if (stop >= 0) {
      assert.equal(trial.skippedActivities, 2);
      assert.equal(trial.fictitiousActivities, 1);
      assert.equal(trial.events.slice(stop + 1).some(e => e.type === 'atividade_ficticia'), false);
    } else {
      assert.equal(trial.fictitiousActivities, 3);
      assert.equal(trial.skippedActivities, 0);
    }
  }

  const altered = report.trials[0].events.map(e => ({ ...e }));
  altered[1].detail = 'conteudo alterado';
  assert.equal(verifyJournal(altered), false);
  assert.equal(verifyJournal([]), false);
  assert.throws(() => runTrial({ id: 'X' }, FIXTURES[0]), TypeError);
  assert.throws(() => runTrial(HYPOTHESES[0], { ...FIXTURES[0], signal: 'desconhecido' }), TypeError);
  const { reportHash, ...body } = report;
  assert.equal(digest(body), reportHash);
  return report;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 1 || args[0] !== '--json')) {
    console.error('Uso: node audit/fase1-cenarios.js [--json]');
    process.exitCode = 2;
  } else {
    const report = selfTest();
    if (args[0] === '--json') console.log(JSON.stringify(report, null, 2));
    else {
      console.log('Fase 1 | laboratório offline | ARC Bot Completo 3.42.3');
      console.table(HYPOTHESES.map(h => {
        const trials = report.trials.filter(t => t.id.startsWith(h.id + '/'));
        return {
          hipótese: h.title,
          controle: trials[0].finalState,
          aviso: trials[1].finalState,
          incerteza: trials[2].finalState,
          verificações: trials.every(t => t.journalIntegrity && t.finalState === t.expectedState) ? 'OK' : 'FALHA'
        };
      }));
      console.log(`Ensaios aprovados: ${report.passed}/${report.total}`);
      console.log('SHA-256 do relatório:', report.reportHash);
      console.log('Atenção: resultados sintéticos; proteção real não avaliada.');
    }
  }
}
module.exports = { buildReport, selfTest, verifyJournal };
