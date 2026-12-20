const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const integ = require('../unificado/integracao.js');

const MIN = 60000;
const base = (agora, extra = {}) => ({ ultimaMudanca: agora - 20 * MIN, carregadoEm: agora - 60 * MIN, capDesde: 0, oQue: '', ...extra });
const parado = { ok: false, rotulo: 'PARADO' };

test('vigia recarrega só quando ligado e parado há 15 min', () => {
    const agora = 1000 * MIN;
    assert.equal(integ.decidirVigia({ ligado: true, saude: parado, estado: 'caçando', agora, a: base(agora) }).acao, 'recarregar');
    assert.equal(integ.decidirVigia({ ligado: false, saude: parado, agora, a: base(agora) }).acao, 'nada');
    assert.equal(integ.decidirVigia({ ligado: true, saude: { ok: true, rotulo: 'TRABALHANDO' }, agora, a: base(agora) }).acao, 'nada');
    assert.equal(integ.decidirVigia({ ligado: true, saude: parado, agora, a: base(agora, { ultimaMudanca: agora - 12 * MIN }) }).acao, 'nada');
    assert.equal(integ.decidirVigia({ ligado: true, saude: parado, agora, a: base(agora, { carregadoEm: agora - 5 * MIN }) }).acao, 'nada');
});

test('vigia respeita CAPTCHA, luta e esperas legítimas', () => {
    const agora = 1000 * MIN;
    assert.equal(integ.decidirVigia({ ligado: true, saude: parado, agora, a: base(agora, { capDesde: agora - MIN }) }).acao, 'nada');
    assert.equal(integ.decidirVigia({ ligado: true, saude: parado, emEncontro: true, agora, a: base(agora) }).acao, 'nada');
    for (const estado of ['aguardando Chefe X', 'próximo: Golem às 10:00', 'sorteio em andamento', 'lutando'])
        assert.equal(integ.decidirVigia({ ligado: true, saude: parado, estado, agora, a: base(agora) }).acao, 'nada', estado);
});

test('vigia limita recargas: 30 min entre elas e 3 em 6 h', () => {
    const agora = 1000 * MIN;
    const a = base(agora);
    assert.equal(integ.decidirVigia({ ligado: true, saude: parado, historico: [agora - 10 * MIN], agora, a }).acao, 'nada');
    assert.equal(integ.decidirVigia({ ligado: true, saude: parado, historico: [agora - 60 * MIN, agora - 120 * MIN], agora, a }).acao, 'recarregar');
    assert.equal(integ.decidirVigia({ ligado: true, saude: parado, historico: [agora - 60 * MIN, agora - 120 * MIN, agora - 180 * MIN], agora, a }).acao, 'avisar');
    assert.equal(integ.decidirVigia({ ligado: true, saude: parado, historico: [agora - 7 * 60 * MIN, agora - 8 * 60 * MIN, agora - 9 * 60 * MIN], agora, a }).acao, 'recarregar');
});

test('tópico ntfy curto ou só com letras é sinalizado', () => {
    assert.equal(integ.topicoSeguro('arc'), false);
    assert.equal(integ.topicoSeguro('arc-cayetano-bot'), false);
    assert.equal(integ.topicoSeguro('arc-cayetano-8k2p'), true);
});

test('limpeza remove ordens de grupo antigas ou corrompidas e mantém as recentes', () => {
    const agora = 10 * 86400000, dados = new Map([
        ['arcGrupoOrdem:a@vem', JSON.stringify({ em: agora - 2 * 86400000 })],
        ['arcGrupoOrdem:b@f5', '{quebrado'],
        ['arcGrupoOrdem:c@vem', JSON.stringify({ em: agora - 1000 })],
        ['outraChave', 'x'],
    ]);
    const storage = { get length() { return dados.size; }, key: i => [...dados.keys()][i], getItem: k => dados.get(k) ?? null, removeItem: k => dados.delete(k) };
    assert.equal(integ.limparOrdensGrupo(storage, agora), 2);
    assert.deepEqual([...dados.keys()].sort(), ['arcGrupoOrdem:c@vem', 'outraChave']);
});

test('ordem de grupo com marca corrompida não trava a leitura', () => {
    const logs = [], recargas = [];
    const rt = { log: m => logs.push(m), core: null, motores: {}, emEncontro: () => false };
    const chat = [];
    const pagina = { ARC_PARTY: { party: () => ({ id: 7, leader: 'A' }), you: () => 'B', members: () => [{ nick: 'A', leader: true }, { nick: 'B' }], state: () => ({ chat }) } };
    const storage = { getItem: () => '{corrompido', setItem() {} };
    const ctrl = integ.controleGrupo(rt, pagina, storage, () => recargas.push(1));
    ctrl.conferir();
    chat.push({ nick: 'A', text: '@f5', seq: 1 });
    assert.doesNotThrow(() => ctrl.conferir());
    assert.equal(recargas.length, 1);
});

test('agenda com erro na troca é registrada sem quebrar o intervalo', () => {
    const src = fs.readFileSync(path.join(__dirname, '..', 'unificado', 'modos.js'), 'utf8');
    assert.match(src, /try \{ runtime\.tickAgenda\(\); \}\s*catch/);
});

test('3.38.0: vigia não recarrega em Sobrevivência, onde quem joga é você', () => {
    const agora = 1000 * MIN;
    assert.equal(integ.decidirVigia({ ligado: true, saude: parado, estado: 'Vida 100%', agora, a: base(agora), modo: 'sobrevivencia' }).acao, 'nada');
    assert.equal(integ.decidirVigia({ ligado: true, saude: parado, estado: 'caçando', agora, a: base(agora), modo: 'upar' }).acao, 'recarregar');
});
