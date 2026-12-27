const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function carregar(emFoco, statusPost = 200) {
    const enviados = [];
    const doc = {
        title: 'ARC — Jogar',
        visibilityState: emFoco ? 'visible' : 'hidden',
        hasFocus: () => emFoco,
        getElementById: () => null,
        querySelector: () => null,
        body: {},
        documentElement: {},
    };
    const janela = {
        document: doc,
        innerWidth: 1280, innerHeight: 720, outerWidth: 1280, outerHeight: 760,
        screenX: 0, screenY: 0, devicePixelRatio: 1, frames: [],
        visualViewport: { scale: 1, offsetLeft: 0, offsetTop: 0 },
    };
    const ctx = {
        window: janela,
        document: doc,
        GM_xmlhttpRequest: (o) => {
            if (o.method === 'GET') { o.onload({ status: 200, responseText: '{"ok":true,"dpiScale":1}' }); return; }
            enviados.push(o.data);
            const st = typeof statusPost === 'function' ? statusPost(o.data) : statusPost;
            o.onload({ status: st, responseText: st === 200 ? 'OK' : 'ERRO' });
        },
        setTimeout: (fn) => 0,
        setInterval: () => 0,
        clearTimeout: () => {},
        XMLHttpRequest: function () {},
        Number, String, Math, Date, JSON, Promise, Object, Array, Boolean, parseFloat, isNaN,
    };
    ctx.globalThis = ctx;
    const codigo = fs.readFileSync(path.join(__dirname, '..', 'unificado', 'ponte-ahk.js'), 'utf8');
    vm.runInNewContext(codigo, ctx, { filename: 'ponte-ahk.js' });
    const el = {
        nodeType: 1, isConnected: true, ownerDocument: doc,
        getBoundingClientRect: () => ({ left: 100, top: 100, width: 40, height: 20 }),
        click() { el.clicado += 1; return true; },
        clicado: 0,
    };
    return { api: janela.VTAHK, enviados, el, doc };
}

test('3.43.62: sem foco no jogo a ponte não manda clique/tecla física nem sintética (nada de real:0)', () => {
    const { api, enviados, el, doc } = carregar(false);
    api.ping();
    assert.equal(api.emFoco(), false);
    api.clique(el);
    assert.equal(enviados.length, 0, 'não pode mandar C| para o AHK');
    assert.equal(el.clicado, 0, 'sem foco não pode disparar click() sintético isTrusted=false');
    let sinteticas = 0;
    api.tecla('4', 'Digit4', () => { sinteticas += 1; });
    api.cliquePonto(null, 50, 60, () => { sinteticas += 1; });
    assert.equal(enviados.length, 0, 'não pode digitar 4/Q/E/Z/X em outra tela');
    assert.equal(sinteticas, 0, 'sem foco espera voltar o foco em vez de sintético real:0');
    // aba visível mas sem foco (outra janela na frente) também bloqueia
    doc.visibilityState = 'visible';
    doc.hasFocus = () => false;
    api.clique(el);
    assert.equal(enviados.length, 0);
    assert.equal(el.clicado, 0);
});

test('3.43.60: com o jogo em foco os comandos físicos continuam saindo normalmente', () => {
    const { api, enviados, el, doc } = carregar(true);
    api.ping();
    assert.equal(api.emFoco(), true);
    api.clique(el);
    assert.equal(enviados.length, 1);
    assert.match(enviados[0], /^C\|\d+\|\d+\|ARC — Jogar\|\d{10,}$/);
    api.tecla('4', 'Digit4');
    assert.equal(enviados.length, 2);
    assert.match(enviados[1], /^K\|52\|ARC — Jogar\|\d{10,}$/);
    doc.visibilityState = 'hidden';
    api.tecla('q', 'KeyQ');
    assert.equal(enviados.length, 2);
});

test('3.43.64: se o AHK recusar/falhar, não existe mais fallback sintético (nem quando o jogo está em foco)', () => {
    const { api, el } = carregar(true, 400);
    api.ping();
    let fallbacks = 0;
    api.clique(el, () => { fallbacks += 1; });
    api.tecla('4', 'Digit4', () => { fallbacks += 1; });
    api.cliquePonto(null, 50, 60, () => { fallbacks += 1; });
    assert.equal(fallbacks, 0);
    assert.equal(el.clicado, 0);
});

test('3.44.0: tecla segurada é solta mesmo sem foco (keyup/L) e digitar usa teclado físico', async () => {
    const { api, enviados, doc } = carregar(true);
    api.ping();
    await api.teclaDown('ArrowRight', 'ArrowRight');
    assert.equal(enviados.length, 1);
    assert.match(enviados[0], /^D\|39\|ARC — Jogar\|\d{10,}$/);
    doc.visibilityState = 'hidden';
    await api.teclaUp('ArrowRight', 'ArrowRight');
    assert.equal(enviados.length, 2, 'keyup não pode ser descartado sem foco');
    assert.match(enviados[1], /^U\|39\|ARC — Jogar\|\d{10,}$/);
    doc.visibilityState = 'visible';
    api.focarFrameJogo = () => {};
    await api.digitar('1234');
    assert.equal(enviados.length, 3);
    assert.match(enviados[2], /^T\|1234\|ARC — Jogar\|\d{10,}$/);
    assert.equal(await api.digitar(''), false, 'texto vazio não vira comando');
});

test('3.44.0: perder foco com tecla segurada solta tudo via L (sem clique sintético)', async () => {
    const { api, enviados, doc } = carregar(true);
    api.ping();
    await api.teclaDown('4', 'Digit4');
    doc.visibilityState = 'hidden';
    await api.liberarTeclas();
    assert.equal(enviados.length, 2);
    assert.match(enviados[1], /^L\|\|\d{10,}$/);
    assert.equal(api._estado().presas.length, 0);
});

test('3.44.2: tecla pendente fica preservada até o AHK confirmar a liberação (U/L com falha não limpam)', async () => {
    let falhar = false;
    const { api, enviados } = carregar(true, (corpo) => (falhar && /^(?:U|L)\|/.test(corpo) ? 400 : 200));
    api.ping();
    await api.teclaDown('4', 'Digit4');
    assert.deepEqual([...api._estado().presas], [52]);
    falhar = true;
    assert.equal(await api.teclaUp('4', 'Digit4'), false);
    assert.deepEqual([...api._estado().presas], [52], 'U recusado mantém a tecla pendente');
    assert.equal(await api.liberarTeclas(), false);
    assert.deepEqual([...api._estado().presas], [52], 'L recusado mantém a tecla pendente');
    falhar = false;
    assert.equal(await api.liberarTeclas(), true);
    assert.deepEqual([...api._estado().presas], [], 'só limpa após L confirmado');
    assert.match(enviados.at(-1), /^L\|\|\d{10,}$/);
});

test('3.43.79: HUD lateral da Caçada (#vtLatBox) cobrindo o alvo não engole o clique físico', () => {
    const { api, enviados, el, doc } = carregar(true);
    const hud = {
        style: {},
        contains: () => false,
        closest: (sel) => (sel === '#vtLatBox' ? hud : null),
        getBoundingClientRect: () => ({ left: 0, top: 0, right: 600, bottom: 500 }),
    };
    doc.getElementById = (id) => (id === 'vtLatBox' ? hud : null);
    doc.elementFromPoint = () => hud;
    api.ping();
    api.clique(el);
    assert.equal(hud.style.pointerEvents, 'none', 'HUD precisa liberar o pointer-events para o clique atravessar');
    assert.equal(enviados.length, 1, 'clique físico continua sendo enviado');
    assert.equal(el.clicado, 0, 'sem fallback sintético');
});
