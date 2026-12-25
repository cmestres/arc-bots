const test = require('node:test');
const assert = require('node:assert/strict');
const farm = require('../unificado/farm');
global.ARCPrepararBuild = require('../unificado/builds');
global.VTAHK = { clique: (el) => el?.click?.() };

// Janela de habilidades simulada: um ponto por compra e caixa de confirmação opcional.
function montar({ modo = 'farm', caixaOuro = false, pausarNoPasso = 0, coberto = false } = {}) {
    const s = { aberto: false, pontos: 4, ranks: {}, bloq: false, box: null, passos: 0, confirmou: 0, cancelou: 0 };
    const botoes = ['I', 'II', 'III', 'IV'].map((nome, i) => ({ nome, classList: { contains: () => i === 3 } }));
    const atalho = { nome: '4', click() { s.aberto = true; } };
    if (coberto) { atalho.getBoundingClientRect = () => ({ left: 10, top: 10, width: 30, height: 30 }); atalho.contains = () => false; }
    const ui = { '#vtCampo': { getAttribute: () => '?mapa=t&classe=lutador' }, '.rav-t[data-k="skill"]': atalho,
        '.rhb-build.is-on': { dataset: { i: '0' } }, '.rhb-x': { click() { s.aberto = false; } } };
    global.document = { querySelectorAll: (q) => q === '.rhb-aba' ? botoes : [], elementFromPoint: () => ({ nome: 'wbList' }), querySelector: (q) => {
        if (q === '#rhbOverlay') return s.aberto ? {} : null;
        if (q === '#cfmBox') return s.box;
        if (q === '.rhb-pts b') return { nome: String(s.pontos) };
        if (q.includes('data-rhbid')) {
            const id = q.split('"')[1];
            return { querySelector: (k) => k === '.rhb-mais' ? { title: 'Evoluir — custa 1 ponto', click() {
                if (caixaOuro && !s.confirmou) {
                    s.box = { nome: 'x', innerText: 'Evoluir custa ouro a partir de agora · o ouro gasto não volta', querySelector: (b) => b === '#cfmYes'
                        ? { nome: '✔ Entendi, continuar', innerText: '✔ Entendi, continuar', click() { s.confirmou++; s.box = null; s.pontos--; s.ranks[id] = 1; } }
                        : b === '#cfmNo' ? { nome: 'Cancelar', click() { s.cancelou++; s.box = null; } } : null };
                    return;
                }
                s.pontos--; s.ranks[id] = 1;
            } } : { nome: (s.ranks[id] || 0) + '/5' } };
        }
        return ui[q] || null;
    } };
    const rt = { config: { presetFarm: modo }, canAct: (m) => m === 'upar' && !s.bloq, buildNecessaria: () => 1,
        core: { buildAtiva: () => 1, bloqueado: () => s.bloq }, emEncontro: () => false };
    const espera = async () => {
        if (pausarNoPasso && ++s.passos === pausarNoPasso) s.bloq = true;
        if (s.bloq) { const e = new Error('Modo pausado'); e.name = 'ArcPausa'; throw e; }
    };
    const rodar = (esp = espera) => farm.executar({ rt, txt: (e) => e?.nome || '', visivel: Boolean, espera: esp,
        log: () => {}, nivel: () => 5, tier: () => 3, abrirAba: async () => true });
    return { s, rt, rodar };
}

test('3.38.0: captcha no meio da distribuição não deixa a janela de habilidades aberta', async () => {
    const h = montar({ pausarNoPasso: 2 });
    await assert.rejects(h.rodar(), { name: 'ArcPausa' });
    assert.equal(h.s.aberto, false, 'a janela aberta pelo farm fecha mesmo com a pausa');
    h.s.bloq = false;
    const r = await h.rodar(async () => {});
    assert.equal(r, true, 'a distribuição seguinte volta a comprar');
    assert.equal(h.s.aberto, false);
});

test('3.38.0: no preset só habilidades, o aviso de ouro é confirmado e nada fica aberto', async () => {
    const h = montar({ modo: 'skills', caixaOuro: true });
    h.rt.buildNecessaria = () => 1;
    await h.rodar(async () => {});
    assert.equal(h.s.confirmou, 1, 'confirma o aviso conhecido');
    assert.equal(h.s.box, null);
    assert.equal(h.s.aberto, false);
});

test('3.43.19: atalho coberto pela janela de chefes abre a janela pelo clique direto', async () => {
    const h = montar({ modo: 'skills', coberto: true });
    h.rt.buildNecessaria = () => 1;
    const antes = global.VTAHK.clique;
    let fisicos = 0;
    global.VTAHK = { clique: (el) => { if (el && el.nome === '4') fisicos++; el?.click?.(); } };
    try {
        await h.rodar(async () => {});
    } finally { global.VTAHK = antes; }
    assert.equal(h.s.aberto, false);
    assert.equal(fisicos, 0, 'não usa o clique físico que cairia na janela de chefes');
});
