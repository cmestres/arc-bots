const test = require('node:test');
const assert = require('node:assert/strict');
const { iniciar } = require('../unificado/notificacoes');

// DOM mínimo: caixas de chat com mensagens de sistema.
function montar() {
    const caixas = [];
    const caixa = () => { const c = { filhos: [], querySelectorAll: () => c.filhos }; caixas.push(c); return c; };
    const msg = (c, texto) => { const m = { textContent: texto, parentElement: c }; c.filhos.push(m); return m; };
    const doc = {
        body: { appendChild() {} }, createElement: () => ({}),
        querySelector: (sel) => sel === '.rpv-nome' ? { textContent: 'Lua' } : null,
        querySelectorAll: () => caixas.flatMap(c => c.filhos),
    };
    const avisos = [];
    const runtime = { core: { cfg: {}, notificar: (t, c) => avisos.push(c) }, log() {} };
    let varrer;
    const original = global.setInterval;
    global.setInterval = (fn) => { varrer = fn; return 0; };
    try { iniciar(doc, runtime); } finally { global.setInterval = original; }
    return { caixas, caixa, msg, avisos, varrer: () => varrer() };
}

test('3.38.0: caixa de chat redesenhada com mensagens antigas não repete avisos', () => {
    const h = montar();
    const c1 = h.caixa();
    h.varrer();
    h.msg(c1, 'Você vendeu Espada Rara no leilão do Valtor por 900 ouro'); h.varrer();
    assert.equal(h.avisos.length, 1, 'venda nova avisa');
    // o jogo troca a caixa e redesenha o histórico com elementos novos
    h.caixas.length = 0;
    const c2 = h.caixa();
    h.msg(c2, 'Você vendeu Espada Rara no leilão do Valtor por 900 ouro');
    h.msg(c2, 'Você coletou Essência de Fogo x2');
    h.varrer();
    assert.equal(h.avisos.length, 1, 'histórico redesenhado não avisa');
    h.msg(c2, 'Você coletou Essência de Gelo x1'); h.varrer();
    assert.equal(h.avisos.length, 2, 'mensagem nova na caixa redesenhada avisa');
});

test('3.38.0: caixa nova com uma única mensagem ao vivo ainda avisa', () => {
    const h = montar();
    h.varrer();
    const c = h.caixa();
    h.msg(c, 'Você coletou Essência de Fogo x1'); h.varrer();
    assert.equal(h.avisos.length, 1);
});
