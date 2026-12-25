const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
global.VTAHK = { clique: (el, falha) => (typeof falha === 'function' ? falha() : el?.click?.()) };
const MOD = require('../unificado/dg-modelo.js');

// Gravação real da Tumba, no formato do Aprendizado.
function gravacaoTumba() {
    const f = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'tumba-gravada.json'), 'utf8'));
    return { formato: 'arc-dungeon-v1', inicio: 0, ativo: false, mapas: [f.mapa], rota: f.rota, eventos: f.eventos.map(e => ({ ...e, mapa: 0 })) };
}
function memoria() {
    const banco = new Map();
    return { banco, getItem: k => banco.get(k) ?? null, setItem: (k, v) => banco.set(k, String(v)), removeItem: k => banco.delete(k) };
}

test('gravação real da Tumba vira modelo compacto da dungeon certa', () => {
    const run = gravacaoTumba();
    const m = MOD.criarModelo(run, { lista: { tumba: { nome: 'Tumba do Faraó Esquecido' }, galeria: { nome: 'Galeria' } }, agora: () => 1 });
    assert.equal(m.formato, 'arc-dg-modelo-v1');
    assert.equal(m.chave, 'tumba');
    assert.equal(m.mapa, 'dungeon_tumba');
    assert.equal(m.nome, 'Tumba do Faraó Esquecido');
    assert.ok(m.passos.length > 50 && m.passos.length < run.rota.length, `${m.passos.length} passos de ${run.rota.length}`);
    assert.deepEqual([m.passos[0].x, m.passos[0].y], [run.rota[0][2], run.rota[0][3]]);
    assert.deepEqual([m.passos.at(-1).x, m.passos.at(-1).y], [run.rota.at(-1)[2], run.rota.at(-1)[3]]);
    for (let i = 1; i < m.passos.length; i++) assert.ok(m.passos[i].m === 'dungeon_tumba');
    assert.ok(m.passos.some(p => p.e > 0), 'paradas com mudança no mapa viram espera');
    const seg = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy || 1; const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l)); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
    let pior = 0;
    for (const [, , x, y] of run.rota) { let mn = Infinity; for (let i = 1; i < m.passos.length; i++) mn = Math.min(mn, seg({ x, y }, m.passos[i - 1], m.passos[i])); pior = Math.max(pior, mn); }
    assert.ok(pior <= 28, 'a rota simplificada fica a até 28 px da gravada: ' + Math.round(pior));
});

test('botões do HUD e cliques no campo entram como ações; mapas fora da dungeon ficam de fora', () => {
    const run = { formato: 'arc-dungeon-v1', mapas: [{ nome: 'praca', dungeon: false }, { nome: 'dungeon_nova', dungeon: true, w: 100, h: 100 }],
        rota: [[0, 0, 5, 5], [100, 1, 100, 100], [300, 1, 300, 100], [2500, 1, 300, 400], [2600, 1, 300, 600]],
        eventos: [{ ms: 400, mapa: 1, tipo: 'botao_hud', acao: 'Puxar alavanca' }, { ms: 2550, mapa: 1, tipo: 'clique_canvas', u: 0.51234, v: 0.4 }] };
    const m = MOD.criarModelo(run, { lista: {} });
    assert.equal(m.chave, 'nova');
    assert.ok(!m.passos.some(p => p.m === 'praca'));
    assert.ok(m.passos.some(p => p.b === 'Puxar alavanca' && p.x === 300 && p.y === 100));
    assert.ok(m.passos.some(p => p.c && p.c[0] === 0.512 && p.y === 400));
});

test('importar aceita modelo ou gravação bruta e recusa arquivos estranhos', () => {
    const modelo = MOD.criarModelo(gravacaoTumba(), { lista: {} });
    assert.equal(MOD.importar(MOD.exportar(modelo)).passos.length, modelo.passos.length);
    assert.equal(MOD.importar(JSON.stringify(gravacaoTumba())).chave, 'tumba');
    assert.throws(() => MOD.importar('{x'), /JSON válido/);
    assert.throws(() => MOD.importar('{"formato":"outro"}'), /desconhecido/);
    assert.throws(() => MOD.importar(JSON.stringify({ ...modelo, passos: [{ m: 'a', x: 1, y: 1 }, { m: 'a', x: 'oi', y: 2 }] })), /Passo 2/);
    const sujo = MOD.validar({ ...modelo, chave: 'Tum<b>a', passos: [{ m: 'a', x: 1, y: 1, e: 99999, b: 'x'.repeat(200), c: [2, 0.5], extra: 'nao' }, { m: 'a', x: 2, y: 2 }] });
    assert.equal(sujo.chave, 'tumba');
    assert.equal(sujo.passos[0].e, 8000);
    assert.equal(sujo.passos[0].b.length, 60);
    assert.equal(sujo.passos[0].c, undefined);
    assert.equal(sujo.passos[0].extra, undefined);
});

test('modelos embutidos aparecem para todos; o local tem prioridade e apagar remove só o local', () => {
    const base = MOD.criarModelo(gravacaoTumba(), { lista: {} });
    const st = memoria();
    const a = MOD.armazem(st, MOD.embutidos([base, { formato: 'lixo' }]));
    assert.equal(a.obter('tumba').origem, 'embutido');
    assert.equal(a.listar().length, 1);
    a.salvar({ ...base, nome: 'Minha Tumba' });
    assert.equal(a.obter('tumba').origem, 'local');
    assert.equal(a.porMapa('dungeon_tumba').nome, 'Minha Tumba');
    a.apagar('tumba');
    assert.equal(a.obter('tumba').origem, 'embutido');
    assert.equal(a.usar(), true);
    a.definirUso(false); assert.equal(a.usar(), false);
});

function cena(modelo) {
    let t = 0;
    const C = { M: { nome: modelo.passos[0].m }, px: modelo.passos[0].x, py: modelo.passos[0].y };
    const feitos = [];
    const api = {
        andaAte(c, alvo) { feitos.push(['anda', alvo.x, alvo.y]); C.px = alvo.x; C.py = alvo.y; return true; },
        segura() {}, log: (m) => feitos.push(['log', m]), destravar: () => feitos.push(['destravar']),
        botao: (b) => { feitos.push(['botao', b]); return true; }, clique: (u, v) => feitos.push(['clique', u, v]),
    };
    const r = MOD.criarReprodutor(modelo, () => t);
    return { C, api, r, feitos, passar: (ms) => { t += ms; }, passo: () => r.passo(C, api) };
}

test('reprodução segue os pontos, executa ações e espera o tempo gravado', async () => {
    const modelo = MOD.validar({ formato: MOD.FORMATO, mapa: 'dg', chave: 'dg', passos: [
        { m: 'dg', x: 0, y: 0 }, { m: 'dg', x: 100, y: 0, b: 'Abrir' }, { m: 'dg', x: 100, y: 0, e: 2000 }, { m: 'dg', x: 200, y: 50, c: [0.5, 0.5] }] });
    const s = cena(modelo);
    assert.equal(await s.passo(), 'andando');                   // já está no ponto 1
    assert.equal(await s.passo(), 'andando'); assert.deepEqual(s.feitos.at(-1), ['anda', 100, 0]);
    assert.equal(await s.passo(), 'acao'); assert.deepEqual(s.feitos.at(-1), ['botao', 'Abrir']);
    s.passar(800); assert.equal(await s.passo(), 'andando');
    assert.equal(await s.passo(), 'esperando');
    s.passar(1000); assert.equal(await s.passo(), 'esperando');
    s.passar(1100); assert.equal(await s.passo(), 'andando');
    assert.equal(await s.passo(), 'andando'); assert.deepEqual(s.feitos.at(-1), ['anda', 200, 50]);
    assert.equal(await s.passo(), 'acao'); assert.deepEqual(s.feitos.at(-1), ['clique', 0.5, 0.5]);
    s.passar(700); assert.equal(await s.passo(), 'fim');
    assert.equal(s.r.progresso(), 100);
});

test('caminho fechado pede apoio sem pular pontos; troca de andar espera o próximo mapa', async () => {
    const passos = [{ m: 'a1', x: 0, y: 0 }, { m: 'a1', x: 500, y: 0 }, { m: 'a2', x: 10, y: 10 }, { m: 'a2', x: 90, y: 10 }];
    const s = cena(MOD.validar({ formato: MOD.FORMATO, mapa: 'a1', chave: 'x', passos }));
    s.api.andaAte = () => false;
    await s.passo(); assert.equal(s.r.indice(), 1);
    for (let k = 0; k < 12; k++) assert.equal(await s.passo(), 'travado');
    assert.equal(s.r.indice(), 1, 'nunca pula o ponto por falta de caminho');
    s.api.andaAte = (c, alvo) => { s.C.px = alvo.x; s.C.py = alvo.y; return true; };
    await s.passo(); await s.passo();
    assert.equal(s.r.indice(), 2);
    assert.equal(await s.passo(), 'mapa', 'espera o próximo andar');
    s.C.M.nome = 'a2'; s.C.px = 10; s.C.py = 10;
    assert.notEqual(await s.passo(), 'mapa');
});

test('bot de Dungeon segue o modelo depois do combate e aceita Dungeons só com rota gravada', () => {
    const src = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-de-Dungeons.user.js'), 'utf8');
    const passo = src.slice(src.indexOf('  async function passoDg()'), src.indexOf('  // ---------- Rota gravada'));
    // 1.9.0: a rota gravada só conduz Dungeons sem perfil automático; nas outras o planejador decide.
    const replay = 'if (!DUNGEONS[cfg.dungeon] && await seguirModelo(C)) return;';
    assert.ok(passo.includes(replay));
    assert.ok(passo.indexOf('if (perto && pd < 220') < passo.indexOf(replay));
    assert.ok(passo.indexOf(replay) < passo.indexOf('const L = listaAlvos(C)'));
    assert.match(src, /if \(!suportada\(cfg\.dungeon\)\) \{ log/);
    assert.match(src, /get dungeons\(\)/);
    assert.match(src, /' · sem rota · mapeie'/);
    const apr = fs.readFileSync(path.join(__dirname, '..', 'unificado', 'aprendizado.js'), 'utf8');
    assert.match(apr, /Salvar como modelo da Dungeon/);
    const completo = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-Completo.user.js'), 'utf8');
    const ini = completo.indexOf("if (sessionStorage.getItem('arcAprendizadoAtivo') === '1') {");
    assert.ok(completo.indexOf('globalThis.ARC_DG_MODELOS_EMBUTIDOS', ini) > ini, 'Aprendizado também carrega os modelos');
});

test('ajuda do Aprendizado: poções, skills e Automático conforme as opções', () => {
    const { decidirAjuda, lerAjuda } = require('../unificado/aprendizado.js');
    const cfg = { hp: 70, mp: 50, res: 40 };
    const tudo = { pocoes: true, skills: true, auto: true };
    assert.deepEqual(decidirAjuda({ opcoes: tudo, cfg, vida: 60, mana: 40, res: 30, inimigoPerto: true, autoLigado: false }),
        ['pocao:hp', 'pocao:mp', 'pocao:st', 'skills', 'auto:on']);
    assert.deepEqual(decidirAjuda({ opcoes: tudo, cfg, vida: 90, mana: 90, res: 90, inimigoPerto: false, autoLigado: true }), ['auto:off']);
    assert.deepEqual(decidirAjuda({ opcoes: { pocoes: true, skills: false, auto: false }, cfg, vida: 60, mana: 90, res: 90, inimigoPerto: true }), ['pocao:hp']);
    assert.deepEqual(decidirAjuda({ opcoes: tudo, cfg, vida: 0, mana: 10, res: 10, inimigoPerto: true }), [], 'morto não bebe');
    assert.deepEqual(decidirAjuda({ opcoes: tudo, cfg, vida: 50, mana: 10, res: 10, inimigoPerto: true, morto: true }), []);
    const st = { v: null, getItem: () => st.v, setItem() {} };
    assert.deepEqual(lerAjuda(st), tudo, 'tudo ligado por padrão');
    st.v = JSON.stringify({ auto: false }); assert.deepEqual(lerAjuda(st), { pocoes: true, skills: true, auto: false });
    st.v = '{x'; assert.deepEqual(lerAjuda(st), tudo);
});

test('ajuda do Aprendizado espera de 0,7s a 1,2s entre skills e entre poções do mesmo tipo', () => {
    const { criarAjuda } = require('../unificado/aprendizado.js');
    let t = 10000; const cliques = [];
    const botao = (nome) => ({ innerText: nome, disabled: false, classList: { contains: () => false }, dispatchEvent() {}, click() { cliques.push(nome); } });
    const vida = botao('vida'), skill = botao('Q');
    const barra = (w) => ({ firstElementChild: { style: { width: w + '%' } }, style: { width: w + '%' } });
    const doc = {
        querySelector: (sel) => sel === '.rcb-pot.rcb-hp' ? vida : sel.includes('rpv-hp') ? barra(30) : sel.includes('rpv-') ? barra(100) : null,
        querySelectorAll: (sel) => sel === 'button.rcb-sk' ? [skill] : [],
    };
    class Ev { constructor(tipo) { this.type = tipo; } }
    const storage = { getItem: (k) => k === 'arcBotCfg' ? JSON.stringify({ skills: 'Q', buffs: '' }) : JSON.stringify({ auto: false }) };
    const passo = criarAjuda({ PointerEvent: Ev, MouseEvent: Ev }, doc, storage, () => t);
    const f = { VT_MP: { _dbg: () => ({ x: 0, y: 0 }), _inim: () => [{ x: 1, y: 1 }] } };
    const conta = (n) => cliques.filter(c => c === n).length;
    passo(f); assert.deepEqual([conta('vida'), conta('Q')], [1, 1]);
    t += 699; passo(f); assert.deepEqual([conta('vida'), conta('Q')], [1, 1]);
    t += 501; passo(f); assert.deepEqual([conta('vida'), conta('Q')], [2, 2]);
});

test('rota parada 5 s vira travado e ressincroniza no ponto mais próximo depois do apoio', async () => {
    const passos = Array.from({ length: 20 }, (_, i) => ({ m: 'dg', x: i * 50, y: 0 }));
    const s = cena(MOD.validar({ formato: MOD.FORMATO, mapa: 'dg', chave: 'z', passos }));
    s.api.andaAte = () => true;                       // tenta andar, mas o personagem não sai do lugar
    await s.passo();                                   // chega no ponto 0
    assert.equal(await s.passo(), 'andando');
    s.passar(4900); assert.equal(await s.passo(), 'andando');
    s.passar(200); assert.equal(await s.passo(), 'travado');
    // O automático abriu caminho e levou o personagem para perto do ponto 7.
    s.C.px = 352; s.C.py = 4;
    assert.equal(s.r.ressincronizar(s.C), 7);
    s.api.andaAte = (c, alvo) => { s.C.px = alvo.x; s.C.py = alvo.y; return true; };
    assert.equal(await s.passo(), 'andando');
    assert.ok(s.r.indice() >= 7);
});

test('ressincronizar avança até o ponto mais próximo, mas nunca passa por objetivo pendente ou botão', () => {
    const passos = Array.from({ length: 20 }, (_, i) => ({ m: 'dg', x: i * 50, y: 0 }));
    passos[5] = { ...passos[5], obj: { t: 'alavanca', id: 'A5' } };
    const s = cena(MOD.validar({ formato: MOD.FORMATO, mapa: 'dg', chave: 'z', passos }));
    s.C.px = 352; s.C.py = 4;
    assert.equal(s.r.ressincronizar(s.C, () => false), 5, 'para na alavanca A5 ainda não confirmada');
    assert.equal(s.r.ressincronizar(s.C, o => o.id === 'A5'), 7, 'com A5 confirmada segue para o ponto mais próximo');
    const comBotao = passos.map((p, i) => i === 3 ? { ...p, b: 'Abrir' } : { m: p.m, x: p.x, y: p.y });
    const b = cena(MOD.validar({ formato: MOD.FORMATO, mapa: 'dg', chave: 'z', passos: comBotao }));
    b.C.px = 352; b.C.py = 4;
    assert.equal(b.r.ressincronizar(b.C, () => true), 3, 'não pula o botão do passo 4');
    b.C.M.nome = 'outro';
    assert.equal(cena(MOD.validar({ formato: MOD.FORMATO, mapa: 'dg', chave: 'z', passos })).r.ressincronizar({ M: { nome: 'outro' }, px: 0, py: 0 }, () => true), 0);
});

test('bot de Dungeon passa a vez ao automático quando a rota trava e desiste após 3 travas no mesmo ponto', () => {
    const src = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-de-Dungeons.user.js'), 'utf8');
    const seguir = src.slice(src.indexOf('  async function seguirModelo(C)'), src.indexOf('  function sairDg()'));
    assert.match(seguir, /if \(r === 'travado'\)/);
    assert.match(seguir, /D\.reproApoioAte = agora\(\) \+ APOIO_MS/);
    assert.match(seguir, /D\.repro\.ressincronizar\(C, obj => confirmado\(C,obj\)\)/);
    assert.match(seguir, /D\.reproTravas\[i\] > 3/);
});

test('3.38.0: salto de mais de 400 px entre dois pontos vizinhos (teleporte) não quebra o modelo', () => {
    const run = gravacaoTumba();
    const meio = Math.floor(run.rota.length / 2);
    run.rota = run.rota.map((p, i) => i < meio ? p : [p[0], p[1], p[2] + 900, p[3], ...p.slice(4)]);
    const m = MOD.criarModelo(run, { lista: { tumba: { nome: 'Tumba do Faraó Esquecido' } }, agora: () => 1 });
    assert.equal(m.formato, 'arc-dg-modelo-v1');
    assert.ok(m.passos.length > 2);
    assert.ok(m.passos.every(p => Number.isFinite(p.x) && Number.isFinite(p.y)));
});
