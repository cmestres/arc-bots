'use strict';

// Servidor experimental de um livro-caixa fictício. Somente loopback.
// Não importa o bot, não conhece o jogo, nem recebe dados reais de jogadores.
const http = require('node:http');

const MAX_BODY = 4096;
const OBSERVATIONS = new Set(['normal', 'revisar', 'indisponivel']);

function createLabServer(fixtures) {
  // O pesquisador provisiona estados independentes. A interface HTTP nunca os recebe.
  const records = new Map();
  for (const fixture of fixtures) {
    for (const model of ['referencia', 'servidor']) {
      const key = model + '/' + fixture.id;
      if (records.has(key)) throw new Error('Ensaio duplicado');
      records.set(key, {
        balance: fixture.state.balance,
        nextSequence: fixture.state.nextSequence,
        applied: new Set(fixture.state.applied),
        used: false
      });
    }
  }

  function decide(model, state, action) {
    // Modelo de referência deliberadamente simplificado: apenas decisão hipotética.
    // Não executa transações, nem mesmo no livro-caixa fictício.
    if (model === 'referencia') {
      return action.observation === 'revisar'
        ? { decision: 'revisar', reason: 'observacao_cliente' }
        : { decision: 'aceitar', reason: 'modelo_referencia' };
    }

    // Política de integridade do livro-caixa: não é um algoritmo do ARC MMO.
    if (action.sequence !== state.nextSequence || state.applied.has(action.operationId)) {
      return { decision: 'rejeitar', reason: 'consistencia_do_registro' };
    }
    if (action.units <= 0 || action.units > state.balance) {
      return { decision: 'rejeitar', reason: 'invariante_do_livro_caixa' };
    }
    if (action.observation === 'revisar') {
      return { decision: 'revisar', reason: 'revisao_independente' };
    }
    // Um metadado ausente não permite inferir a identidade ou origem do cliente.
    state.balance -= action.units;
    state.nextSequence++;
    state.applied.add(action.operationId);
    return { decision: 'aceitar', reason: 'operacao_consistente' };
  }

  function validMessage(message) {
    if (!message || typeof message !== 'object' || Array.isArray(message)) return false;
    if (Object.keys(message).sort().join(',') !== 'action,id,model') return false;
    const { id, model, action } = message;
    if (!['referencia', 'servidor'].includes(model) || typeof id !== 'string' || id.length > 80) return false;
    return action && typeof action === 'object' && !Array.isArray(action) &&
      Object.keys(action).sort().join(',') === 'observation,operationId,sequence,units' &&
      OBSERVATIONS.has(action.observation) &&
      typeof action.operationId === 'string' && action.operationId.length > 0 && action.operationId.length <= 80 &&
      Number.isSafeInteger(action.sequence) && Number.isSafeInteger(action.units);
  }

  const server = http.createServer((req, res) => {
    function send(status, body) {
      if (res.writableEnded || res.destroyed) return;
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(body));
    }
    if (req.method !== 'POST' || req.url !== '/ensaio') return send(404, { error: 'rota_inexistente' });
    if (!(req.headers['content-type'] || '').startsWith('application/json')) {
      return send(415, { error: 'formato_invalido' });
    }
    let body = '';
    let size = 0;
    req.setEncoding('utf8');
    req.on('data', chunk => {
      size += Buffer.byteLength(chunk);
      if (size > MAX_BODY) {
        send(413, { error: 'limite_do_laboratorio' });
        req.destroy();
      } else body += chunk;
    });
    req.on('end', () => {
      if (res.writableEnded || req.destroyed && !req.complete) return;
      let message;
      try { message = JSON.parse(body); } catch { return send(400, { error: 'json_invalido' }); }
      if (!validMessage(message)) return send(400, { error: 'estrutura_invalida' });
      const state = records.get(message.model + '/' + message.id);
      if (!state) return send(404, { error: 'ensaio_nao_provisionado' });
      if (state.used) return send(409, { error: 'ensaio_ja_executado' });
      state.used = true;
      const result = decide(message.model, state, message.action);
      send(200, { ...result, balanceAfter: state.balance });
    });
    req.on('error', () => send(400, { error: 'requisicao_interrompida' }));
  });
  server.requestTimeout = 5000;
  server.headersTimeout = 5000;
  return server;
}

module.exports = { createLabServer };
