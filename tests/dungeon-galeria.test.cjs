const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const gravacao = require('./fixtures/galeria-gravada.json');

function dungeon(dungeon = 'galeria') {
    const mapa = gravacao.mapa;
    const inicial = gravacao.eventos.find(e => e.objetos);
    const s = { now: 20000, x: inicial.x, y: inicial.y, ligado: true, onda: false, auto: false,
        hud: 'Galeria Esquecida — 0% Moedas 0/5 · Baús 0/8 · Alavancas 0/4 · Falta: câmara secreta, chefe',
        arm: structuredClone(inicial.objetos), mobs: [], botoes: [], finais: [], cliques: [], sondas: [], teclas: [], intervalos: [] };
    const M = { ...mapa, blocks: mapa.blocos, dg: structuredClone(mapa.regras) };
    const V = {
        _dbg: () => ({ x: s.x / mapa.ks, y: s.y / mapa.ks, hp: 100, mana: 100, st: 100, auto: s.auto }),
        _arm: () => s.arm, _inim: () => s.mobs,
        auto(on) { s.auto = on; },
        _rota: () => ({ livre(x, y) { s.sondas.push([x, y]); return s.onda; } }),
        dgAbre() { throw new Error('A automação não pode abrir a barreira do jogo'); },
    };
    const hud = { offsetParent: {}, get innerText() { return s.hud; }, contains: el => s.botoes.includes(el) };
    const doc = {
        body: { innerText: '' },
        querySelector: sel => sel === '.vt-chefe-hud' ? hud : sel === '.rpv-hp' ? { textContent: '100/100' } : null,
        querySelectorAll: sel => sel === '.vt-chefe-hud button' ? s.botoes : sel === 'button' ? s.finais : [],
        dispatchEvent: e => s.teclas.push(e),
    };
    const f = { VT_MAPA: M, VT_MP: V, document: doc, frameElement: { offsetParent: {}, clientWidth: 900 } };
    const root = { document: doc, frames: [f], length: 1, console: { log() {} },
        localStorage: { getItem: () => null, setItem() {} },
        KeyboardEvent: class { constructor(type, options) { Object.assign(this, { type }, options); } },
    };
    const runtime = { config: { dungeon }, core: { cfg: { hp: 70, mp: 50, res: 40, skills: 'Q,E', buffs: 'Z', avisos: false } },
        atividadeAtual: () => 'globais', canAct: () => s.ligado, enabled: () => s.ligado, log() {}, atacar() {},
        registrar(modo, motor) { this.motor = motor; } };
    class Clock extends Date { static now() { return s.now; } }
    const context = { window: root, ARCCompletoRuntime: runtime, Date: Clock,
        VTAHK: { clique: el => el?.click?.(), cliquePonto: (w, x, y, falha) => falha?.(),
            tecla: (k, c, falha) => falha?.(), teclaDown: (k, c, falha) => falha?.(), teclaUp: (k, c, falha) => falha?.(),
            aguardar: cond => Promise.resolve(!!cond?.()) },
        setInterval: (fn, ms) => s.intervalos.push({ fn, ms }), setTimeout: fn => fn() };
    let source = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-de-Dungeons.user.js'), 'utf8').replaceAll('\r\n', '\n');
    const marca = '  if (RT) {\n    RT.registrar';
    assert.ok(source.includes(marca), 'harness deve capturar a API usada pelo motor real');
    source = source.replace(marca, `  globalThis.api = { cfg, ctx, gruposAbertos, listaAlvos, caminho, novaDg, entradaDaDungeon, passoDg, entrar, getD: () => D };
      if (RT) { RT.registrar`);
    vm.runInNewContext(source, context);
    context.api.novaDg();
    const api = context.api;
    function reproduzir(ate) {
        for (const evento of gravacao.eventos) {
            if (evento.ms > ate || evento.tipo !== 'estado') continue;
            s.x = evento.x; s.y = evento.y;
            if (evento.hud != null) s.hud = evento.hud;
            if (evento.objetos) s.arm = structuredClone(evento.objetos);
            for (const [i, objeto] of evento.objetosAlterados || []) s.arm[i] = { ...objeto };
        }
    }
    function rota(x, y) {
        const C = api.ctx();
        return api.caminho(M, api.gruposAbertos(C), s.x, s.y, x, y, []);
    }
    return { s, M, V, runtime, root, doc, api, reproduzir, rota };
}

test('Galeria aparece no seletor, preserva a seleção e dungeons sem rota ficam escolhidas, mas bloqueadas', () => {
    const h = dungeon();
    assert.equal(h.api.cfg.dungeon, 'galeria');
    assert.equal(h.runtime.motor.dungeons.map(d => d.nome).join('|'),
        'Fornalha de Brasgor · automático|Galeria Esquecida · automático|Tumba do Faraó Esquecido · automático');
    // Sem rota: a escolha é mantida (o ciclo avisa para mapear) em vez de trocar para a Fornalha calado.
    assert.equal(dungeon('naomapeada').api.cfg.dungeon, 'naomapeada');
});

test('mapa gravado mantém a câmara secreta fechada até A1 e A2, com rotas reais da zona 1', () => {
    const h = dungeon();
    for (const id of ['B1','B2','B3','M1','M2','A1','A2']) {
        const alvo = h.s.arm.find(a => a.id === id);
        assert.ok(h.rota(alvo.x, alvo.y), id + ' é alcançável pela Entrada A');
    }
    assert.equal(h.rota(208, 1565), null, 'câmara secreta ainda fechada');
    h.s.arm.find(a => a.id === 'A1').ativa = true;
    assert.equal(h.rota(208, 1565), null, 'uma alavanca não basta');
    h.reproduzir(82101);
    assert.ok(h.rota(208, 1565));
    assert.match(h.s.hud, /Secreta ✓/);
});

test('Entrada B usa o botão liberado pelo jogo, limita repetições e respeita pausa', () => {
    const h = dungeon();
    assert.equal(h.api.entradaDaDungeon(h.api.ctx()), false);
    const botao = { textContent: '🔑 Entrar pela Entrada B', offsetParent: {}, disabled: true,
        click() { h.s.cliques.push('entradaB'); } };
    h.s.botoes = [botao];
    assert.equal(h.api.entradaDaDungeon(h.api.ctx()), false);
    botao.disabled = false; h.s.auto = true;
    assert.equal(h.api.entradaDaDungeon(h.api.ctx()), true);
    assert.equal(h.s.auto, false);
    h.api.entradaDaDungeon(h.api.ctx());
    assert.deepEqual(h.s.cliques, ['entradaB']);
    h.s.ligado = false; h.s.now += 5000;
    assert.equal(h.api.entradaDaDungeon(h.api.ctx()), false);
    assert.deepEqual(h.s.cliques, ['entradaB']);
});

test('3.43.32: carta com "Sem chaves" termina como semchave (não como bloqueada)', async () => {
    const h = dungeon();
    h.root.ARC_DUNGEON = { lista: { galeria: { nome: 'Galeria Esquecida' } } };
    h.root.ARC_DUNGEONS_ABERTA = () => true;
    const entrar = { textContent: 'Sem chaves', offsetParent: {}, click: () => h.s.cliques.push('sem') };
    const carta = { offsetParent: {}, innerText: 'Galeria Esquecida', querySelectorAll: () => [entrar] };
    const tier = { children: [], offsetParent: {}, textContent: 'TIER 1', closest: () => ({ click() {} }) };
    const consulta = h.doc.querySelectorAll;
    h.doc.querySelectorAll = sel => sel === '*' ? [tier] : sel === '.amk-carta' ? [carta] : consulta(sel);
    assert.equal(await h.api.entrar(), 'semchave');
    assert.deepEqual(h.s.cliques, []);
});

test('barreira de onda só entra no planejamento quando a colisão real confirma abertura', () => {
    const h = dungeon(); h.reproduzir(111863);
    const chegada = gravacao.rota.find(p => p[0] > 111863);
    [h.s.x, h.s.y] = chegada.slice(2);
    assert.deepEqual([h.s.x, h.s.y], [3632, 1569]);
    assert.ok(h.rota(3600, 2320), 'A3 alcançável pela Entrada B');
    assert.equal(h.rota(2256, 528), null, 'A4 depende da barreira do ninho');
    const b = h.M.blocks.find(b => b.grupo === 'onda');
    assert.deepEqual(h.s.sondas.at(-1), [(b.x + b.w / 2) / h.M.ks, (b.y + b.h / 2) / h.M.ks]);
    h.s.onda = true;
    assert.ok(h.api.gruposAbertos(h.api.ctx()).has('onda'));
    for (const id of ['B5','M3','A4']) {
        const alvo = h.s.arm.find(a => a.id === id);
        assert.ok(h.rota(alvo.x, alvo.y), id + ' alcançável após a onda');
    }
    h.V._rota = () => { throw new Error('motor indisponível'); };
    assert.equal(h.api.gruposAbertos(h.api.ctx()).has('onda'), false);
});

test('motor busca os inimigos da onda pendente e deixa de buscá-los após a abertura', () => {
    const h = dungeon(); h.reproduzir(111863); h.s.x = 3632; h.s.y = 1569;
    h.M.dg.mobs = [[2700, 1615, 'aranha', 'onda'], [1500, 1500, 'outro']];
    h.s.mobs = [
        { cacaId: 'dg0', x: 2700 / h.M.ks, y: 1615 / h.M.ks, stats: { hp: 100, base: { maxHP: 1000 } } },
        { mpId: 'dg1', x: 1500 / h.M.ks, y: 1500 / h.M.ks, stats: { hp: 100, base: { maxHP: 1000 } } },
    ];
    const alvos = h.api.listaAlvos(h.api.ctx()).filter(a => a.t === 'onda');
    assert.equal(alvos.length, 1); assert.equal(alvos[0].id, 'dg0');
    assert.ok(h.rota(alvos[0].x, alvos[0].y));
    h.s.mobs[0].stats.hp = 0;
    assert.equal(h.api.listaAlvos(h.api.ctx()).some(a => a.t === 'onda'), false);
    h.s.mobs[0].stats.hp = 100; h.s.onda = true;
    assert.equal(h.api.listaAlvos(h.api.ctx()).some(a => a.t === 'onda'), false);
});

test('gravação confirma atalho, sala do chefe e baú final; saída só acontece nos 100%', () => {
    const h = dungeon(); h.reproduzir(170302); h.s.onda = true;
    assert.equal([...h.api.gruposAbertos(h.api.ctx())].sort().join(','), 'atalho,chefe,onda,racha');
    assert.ok(h.rota(...h.M.chefePos), 'rota para o Terrogar');
    assert.equal(h.api.listaAlvos(h.api.ctx()).some(a => a.id === 'B8'), false);
    h.reproduzir(205104);
    assert.equal(h.api.listaAlvos(h.api.ctx()).some(a => a.id === 'B8'), true);
    assert.ok(h.rota(816, 221), 'baú do chefe é alcançável após a vitória');
    h.reproduzir(208305);
    assert.match(h.s.hud, /100%.*Moedas 5\/5.*Baús 8\/8.*Alavancas 4\/4.*Secreta ✓.*Chefe ✓/);
    h.s.finais = [{ textContent: 'Sair da galeria', offsetParent: {}, click: () => h.s.cliques.push('sair') }];
    h.api.passoDg();
    assert.deepEqual(h.s.cliques, ['sair']);
    h.s.intervalos.find(i => i.ms === 500).fn();
    assert.equal(h.api.getD().venceu, true);
});

test('entrada automática escolhe a carta Galeria Esquecida pelo ID galeria', async () => {
    const h = dungeon();
    h.root.ARC_DUNGEON = { lista: { galeria: { nome: 'Galeria Esquecida' }, fornalha: { nome: 'Fornalha de Brasgor' } } };
    h.root.ARC_DUNGEONS_ABERTA = () => true;
    const entrar = { textContent: 'Entrar', offsetParent: {}, click: () => h.s.cliques.push('galeria') };
    const carta = { offsetParent: {}, innerText: 'Galeria Esquecida', querySelectorAll: () => [entrar] };
    const tier = { children: [], offsetParent: {}, textContent: 'TIER 1', closest: () => ({ click() {} }) };
    const consulta = h.doc.querySelectorAll;
    h.doc.querySelectorAll = sel => sel === '*' ? [tier] : sel === '.amk-carta' ? [carta] : consulta(sel);
    assert.equal(await h.api.entrar(), 'ok');
    assert.deepEqual(h.s.cliques, ['galeria']);
});
