const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { criarRuntime, decidirChefesDungeon, normalizarConfig, MODOS } = require('../unificado/runtime.js');

const MIN = 60000;
test('decisão: favorito vivo ou nascendo em até 3 min espera; senão faz Dungeon', () => {
    const t = 1000 * MIN;
    assert.equal(decidirChefesDungeon({ pronta: false }, t).acao, 'consultar');
    assert.equal(decidirChefesDungeon({ pronta: true, chefes: [{ nome: 'A', vivo: true }] }, t).acao, 'chefe');
    const perto = decidirChefesDungeon({ pronta: true, chefes: [{ nome: 'A', proximoEm: t + 10 * MIN }, { nome: 'B', proximoEm: t + 2.5 * MIN }] }, t);
    assert.equal(perto.acao, 'chefe'); assert.equal(perto.chefe.nome, 'B'); assert.match(perto.motivo, /B nasce em 3 min/);
    assert.equal(decidirChefesDungeon({ pronta: true, chefes: [{ nome: 'A', proximoEm: t + 3 * MIN }] }, t).acao, 'chefe', 'exatamente 3 min espera');
    const longe = decidirChefesDungeon({ pronta: true, chefes: [{ nome: 'A', proximoEm: t + 3 * MIN + 1000 }] }, t);
    assert.equal(longe.acao, 'dungeon'); assert.match(longe.motivo, /próximo favorito A em 4 min/);
    assert.equal(decidirChefesDungeon({ pronta: true, chefes: [{ nome: 'A' }] }, t).acao, 'dungeon', 'sem horário conhecido não bloqueia a Dungeon');
    assert.equal(decidirChefesDungeon({ pronta: true, chefes: [] }, t).acao, 'dungeon');
});

function rt(modo = 'chefesDungeon', extra = {}) {
    const banco = new Map([['arcCompletoModosV1', JSON.stringify({ modo, ...extra })]]);
    const storage = { getItem: k => banco.get(k) ?? null, setItem: (k, v) => banco.set(k, String(v)), removeItem: k => banco.delete(k) };
    const logs = [];
    const r = criarRuntime({ storage });
    r.registrarCore({ cfg: { ligado: true, farmarPocoes: true }, bloqueado: () => false, log: m => logs.push(m), pausar() {}, status() {}, emEncontro: () => false });
    return { r, storage, banco, logs };
}

test('modo existe no menu, na Rotina e com build própria (padrão 1)', () => {
    assert.equal(MODOS.chefesDungeon, 'Chefes + Dungeon');
    const cfg = normalizarConfig({ modo: 'chefesDungeon', rotinaAtividade: 'chefesDungeon', agendaModo: 'chefesDungeon' });
    assert.equal(cfg.modo, 'chefesDungeon'); assert.equal(cfg.rotinaAtividade, 'chefesDungeon'); assert.equal(cfg.agendaModo, 'chefesDungeon');
    assert.equal(cfg.builds.chefesDungeon, 1);
});

test('fases: começa nos chefes, vai à Dungeon, volta; a fase sobrevive à recarga', () => {
    const { r, storage } = rt('chefesDungeon', { builds: { chefesDungeon: 2, globais: 1, dungeon: 3 } });
    assert.equal(r.atividadeAtual(), 'globais');
    assert.equal(r.buildNecessaria(), 2, 'build do modo vale nos chefes');
    assert.equal(r.dgIniciar('teste'), true);
    assert.equal(r.atividadeAtual(), 'dungeon');
    assert.equal(r.buildNecessaria(), 2, 'e na Dungeon');
    assert.equal(r.dgIniciar(), false, 'não reinicia a fase');
    assert.equal(criarRuntime({ storage }).atividadeAtual(), 'dungeon', 'recarga no meio da Dungeon continua nela');
    r.dgConcluir({ motivo: 'Dungeon concluída' });
    assert.equal(r.atividadeAtual(), 'globais');
});

test('sem chaves: só chefes até virar o dia; erro de entrada pausa a Dungeon por um tempo', () => {
    const { r } = rt();
    r.dgIniciar(); r.dgConcluir({ semChaves: true });
    assert.equal(r.dgDisponivel(), false);
    assert.equal(r.dgIniciar(), false);
    assert.equal(r.atividadeAtual(), 'globais');
    const b = rt().r;
    b.dgConcluir({ bloqueioMs: 30 * MIN });
    assert.equal(b.dgDisponivel(Date.now()), false);
    assert.equal(b.dgDisponivel(Date.now() + 31 * MIN), true);
});

test('outros modos não são afetados', () => {
    const { r } = rt('globais');
    assert.equal(r.atividadeAtual(), 'globais');
    assert.equal(r.dgIniciar(), false);
    assert.equal(r.dgDisponivel(), false);
    assert.equal(rt('dungeon').r.atividadeAtual(), 'dungeon');
    assert.equal(rt('chefesDungeon').r.iniciarFarmPocoes(), false, 'farm comum não interrompe o ciclo');
});

test('integração: Chefes decide pela agenda e Dungeon volta aos chefes sem pausar', () => {
    const chefes = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-de-Chefes.user.js'), 'utf8');
    assert.match(chefes, /if \(RT\?\.dgDisponivel\?\.\(\) && RT\.atividadeAtual\(\) === 'globais' && decidirIrParaDungeon\(\)\) return;/);
    assert.ok(chefes.indexOf('decidirIrParaDungeon()) return;') < chefes.indexOf('const lista = faltando();', chefes.indexOf('decidirIrParaDungeon()) return;')));
    const dg = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-de-Dungeons.user.js'), 'utf8');
    assert.match(dg, /RT\.modoBase\?\.\(\) !== 'chefesDungeon'\) return;\s*\}\s*start\(\);/);
    const terminar = dg.slice(dg.indexOf('  function terminar(motivo)'), dg.indexOf('  // acompanha % para saber se venceu'));
    assert.ok(terminar.indexOf("RT?.modoBase?.() === 'chefesDungeon'") < terminar.indexOf('RT.pausar(motivo)'), 'no modo combinado não pausa');
    assert.match(terminar, /semChaves = \/chave\/i\.test\(motivo\)/);
    assert.match(dg, /RT\.dgConcluir\(\{ motivo: 'Dungeon ' \+ \(venceu \? 'concluída' : 'incompleta'\) \}\)/);
});
