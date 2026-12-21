#!/usr/bin/env node
'use strict';

// Fase 1: demonstração de observabilidade limitada com dados inventados.
// Não importa o userscript, não acessa navegador, contas, rede ou jogo.
const assert = require('node:assert/strict');

const reference = Object.freeze({
  component: 'ARC-Bot-Completo.user.js',
  version: '3.42.3',
  sourceCommit: '5e4ddd8f185fda451ed5fdc2b1e10c9e6c198740',
  evidence: 'synthetic'
});

// A origem conhecida pelo pesquisador é separada da observação abstrata.
// A observação não representa campos, eventos ou sinais do ARC MMO.
const cases = Object.freeze([
  { id: 'C01', origin: 'controle', observation: 'observacao-A' },
  { id: 'C02', origin: 'automatizado', observation: 'observacao-A' },
  { id: 'C03', origin: 'controle', observation: 'observacao-B' },
  { id: 'C04', origin: 'automatizado', observation: 'observacao-B' },
  { id: 'C05', origin: 'controle', observation: 'observacao-C' }
].map(Object.freeze));

function summarize(samples) {
  if (!Array.isArray(samples)) throw new TypeError('Amostras inválidas');
  const seen = new Set();
  for (const sample of samples) {
    if (!sample || typeof sample.id !== 'string' || seen.has(sample.id) ||
        !['controle', 'automatizado'].includes(sample.origin) ||
        typeof sample.observation !== 'string' || !sample.observation.length) {
      throw new TypeError('Amostra inválida ou duplicada');
    }
    seen.add(sample.id);
  }
  // Compara somente observações já fixadas. Não classifica nem modifica clientes.
  const pairs = samples.flatMap((a, i) => samples.slice(i + 1)
    .filter(b => a.origin !== b.origin && a.observation === b.observation)
    .map(b => [a.id, b.id]));
  return {
    reference,
    sampleCount: samples.length,
    controlCount: samples.filter(s => s.origin === 'controle').length,
    automatedCount: samples.filter(s => s.origin === 'automatizado').length,
    identicalObservationPairs: pairs,
    claim: 'Neste modelo sintético, a observação isolada não identifica unicamente a origem.',
    realSystemValidation: 'não executada',
    detectionImplementation: 'fora do escopo da fase 1'
  };
}

function selfTest() {
  const result = summarize(cases);
  assert.equal(result.sampleCount, 5);
  assert.equal(result.controlCount, 3);
  assert.equal(result.automatedCount, 2);
  assert.deepEqual(result.identicalObservationPairs, [['C01', 'C02'], ['C03', 'C04']]);
  assert.deepEqual(summarize([]).identicalObservationPairs, []);
  assert.deepEqual(summarize(cases.filter(s => s.origin === 'controle')).identicalObservationPairs, []);
  assert.deepEqual(summarize([
    { id: '1', origin: 'controle', observation: 'A' },
    { id: '2', origin: 'automatizado', observation: 'B' }
  ]).identicalObservationPairs, []);
  assert.throws(() => summarize([cases[0], cases[0]]), TypeError);
  assert.throws(() => summarize([{ id: 'invalid', origin: 'other', observation: 'A' }]), TypeError);
}

if (require.main === module) {
  selfTest();
  console.log(JSON.stringify(summarize(cases), null, 2));
}
module.exports = { summarize, selfTest };
