const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const { decidir, detectarCaptcha, configuracaoTeste } = require('../audit/ARC-Observador-Captcha.user.js');

const run = (estado = 'rodando') => ({ estado, transicaoEm: 1000, expiraEm: 901000, entradas: 0 });
const obs = (captcha = false, arena = false, agora = 2000) => ({ captcha, arena, agora });

test('metadados e versões exibidas nos painéis permanecem iguais', () => {
    for (const arquivo of ['../ARC-Bot-de-Chefes.user.js', '../audit/ARC-Observador-Captcha.user.js']) {
        const source = fs.readFileSync(path.join(__dirname, arquivo), 'utf8');
        const metadata = source.match(/@version\s+(\S+)/)[1];
        const exibida = source.match(/const VERSAO = '([^']+)'/)[1];
        assert.equal(exibida, metadata, arquivo);
    }
});

test('CAPTCHA pausa o fluxo; não é tratado como entrada aceita', () => {
    assert.equal(decidir(run(), obs(true)), 'captcha_detectado');
    assert.equal(decidir(run('captcha_detectado'), obs(true, true)), null);
});
test('aguarda o OCR e a resposta sem iniciar outra leitura', () => {
    assert.equal(decidir(run('ocr_em_andamento'), obs(true)), null);
    assert.equal(decidir(run('resposta_enviada'), obs(true)), null);
});
test('Upar, Chefes + Upar, farm de poções e Pesca concluem CAPTCHA sem exigir arena de chefe', () => {
    for (const atividade of ['upar', 'chefesXP', 'pocoes', 'pesca']) {
        assert.equal(decidir({ ...run('resposta_enviada'), atividade }, obs(false, false)), 'desafio_concluido');
        assert.equal(decidir({ ...run('aguardando_novo_captcha'), atividade }, obs(false, false)), 'desafio_concluido');
    }
    assert.equal(decidir({ ...run('resposta_enviada'), atividade: 'dungeon' }, obs(false, false)), null);
    assert.equal(decidir({ ...run('resposta_enviada'), atividade: 'dungeon' }, obs(false, false, 10000)), 'resposta_sem_entrada_observada');
});
test('registra sucesso apenas com CAPTCHA fechado e arena visível', () => {
    assert.equal(decidir(run('resposta_enviada'), obs(false, true)), 'entrada_observada');
    assert.equal(decidir(run('resposta_enviada'), obs(false, false)), null);
});
test('fecha o caso sem sucesso quando não observa entrada em oito segundos', () => {
    assert.equal(decidir(run('resposta_enviada'), obs(true, false, 10000)), null);
    assert.equal(decidir(run('resposta_enviada'), obs(true, false, 21000)), 'resposta_sem_entrada_observada');
    assert.equal(decidir(run('captcha_detectado'), obs(false)), 'aguardando_resultado');
    assert.equal(decidir(run('aguardando_resultado'), obs(false, false, 10000)), 'fechado_sem_entrada_observada');
});
test('continua depois do prazo e do teto de entradas das versões anteriores', () => {
    const antigo = { ...run(), entradas: 100000, limiteEntradas: 1200 };
    assert.equal(decidir(antigo, obs(false, false, 24 * 3600000)), null);
    assert.equal(decidir(antigo, obs(true, false, 24 * 3600000)), 'captcha_detectado');
    assert.equal(decidir({ ...antigo, estado: 'captcha_detectado' }, obs(true, false, 24 * 3600000)), null);
});
test('estado encerrado não reinicia sozinho', () => {
    assert.equal(decidir(run('ocr_absteve'), obs(true)), null);
    assert.equal(decidir(run('encerrado_pelo_operador'), obs(false, true)), null);
});
test('configuração do ensaio ativa ovos, Caçada e avisos preservando o tópico registrado', () => {
    const anterior = { vendaLeilao: true, ntfy: 'topico-privado', hp: 70 };
    const cfg = configuracaoTeste(anterior);
    assert.equal(cfg.ligado, true);
    for (const key of ['comprarPocoes', 'vendaLeilao', 'vendaFerreiro']) assert.equal(cfg[key], false);
    for (const key of ['cacada', 'ovos', 'avisos', 'usarPocoes']) assert.equal(cfg[key], true);
    assert.equal(cfg.ntfy, 'topico-privado');
    assert.equal(anterior.ntfy, 'topico-privado');
});
function docDesafio(mensagem, { visible = true, imagem = true, body = false } = {}) {
    const corpo = {};
    const container = {
        innerText: mensagem, hidden: false, parentElement: corpo,
        getBoundingClientRect: () => ({ width: visible ? 300 : 0, height: visible ? 200 : 0 }),
        querySelector: () => imagem ? {} : null,
    };
    const input = {
        parentElement: body ? corpo : container,
        getBoundingClientRect: () => ({ width: visible ? 100 : 0, height: visible ? 30 : 0 }),
    };
    return {
        body: corpo, querySelectorAll: () => [input],
        defaultView: { getComputedStyle: () => ({ visibility: 'visible', display: 'block' }) },
    };
}
test('detecta desafio PT/EN sem ler resposta ou estado interno do jogo', () => {
    assert.ok(detectarCaptcha(docDesafio("Confirm it's you. Type the numbers in the image.")));
    assert.ok(detectarCaptcha(docDesafio('Confirme que é você. Digite os números da imagem.')));
});
test('ignora chat, elementos escondidos e campos sem imagem', () => {
    assert.equal(detectarCaptcha(docDesafio('Mensagem no chat')), null);
    assert.equal(detectarCaptcha(docDesafio('captcha', { visible: false })), null);
    assert.equal(detectarCaptcha(docDesafio('captcha', { imagem: false })), null);
    assert.equal(detectarCaptcha(docDesafio('captcha', { body: true })), null);
});

function botOriginal({ textoEntrada = 'Enter', arena = 'Boss · Krumdar', listaAberta = true, disabled = false, ignoradoAte = 0, segundo = false } = {}) {
    const source = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-de-Chefes.user.js'), 'utf8');
    const clicks = [];
    const el = (nome) => ({
        innerText: '', textContent: '', value: '', style: {}, title: '', disabled: false,
        classList: { contains: (c) => c === 'on', add() {}, toggle() {} },
        getBoundingClientRect: () => ({ width: 300, height: 400 }),
        querySelector: () => null, querySelectorAll: () => [],
        addEventListener() {}, appendChild() {}, dispatchEvent() {},
        click() { clicks.push(nome); },
        getAttribute: () => null,
        closest: () => null,
    });
    const entrada = el('entrar'); entrada.innerText = textoEntrada; entrada.disabled = disabled;
    const linha = el('linha'); linha.querySelector = () => ({ textContent: 'Krumdar ★' }); entrada.closest = () => linha;
    const outra = el('entrar2'); outra.innerText = textoEntrada;
    const outraLinha = el('outraLinha'); outraLinha.querySelector = () => ({ textContent: 'Thalzor' }); outra.closest = () => outraLinha;
    const lista = el('lista'); lista.querySelectorAll = () => segundo ? [entrada, outra] : [entrada];
    const fav = el('favoritos');
    fav.getBoundingClientRect = () => ({ width: 100, height: 20 }); fav.parentElement = lista;
    const mini = el('minimapa'); mini.innerText = arena;
    const abrir = el('abrir');
    const painel = el('painel'), ids = new Map();
    painel.querySelector = (sel) => {
        if (!ids.has(sel)) ids.set(sel, el(sel));
        return ids.get(sel);
    };
    const document = {
        head: el('head'), body: el('body'),
        createElement: (tag) => tag === 'style' ? el('style') : painel,
        addEventListener() {}, querySelectorAll: () => [], getElementById: () => null,
        querySelector(sel) {
            if (sel === '.wb-tab-fav') return listaAberta ? fav : null;
            if (sel === '.rmp-mini') return mini;
            if (sel.startsWith('#btnWorldBoss,')) return abrir;
            return null;
        },
    };
    const window = {}; window.top = window.self = window;
    const context = {
        document, window, Date, console: { error() {}, warn() {} },
        localStorage: { getItem: (k) => k === 'arcBotChefesIgnorados' ? JSON.stringify({ 'nome:krumdar': { ate: ignoradoAte } }) : null, setItem() {} },
        getComputedStyle: () => ({ visibility: 'visible' }),
        setInterval() {}, setTimeout() {},
        PointerEvent: class {}, MouseEvent: class {},
    };
    const instrumentado = source.replace(/\}\)\(\);\s*$/, 'globalThis.api = { botaoEntrar, naArena, procurarChefe };\n})();');
    vm.runInNewContext(instrumentado, context);
    return { api: context.api, entrada, outra, clicks };
}
test('bot existente reconhece Entrar e Enter e ignora botão desabilitado', () => {
    for (const textoEntrada of ['Entrar', 'Enter']) {
        const { api, entrada } = botOriginal({ textoEntrada });
        assert.equal(api.botaoEntrar(), entrada);
    }
    assert.equal(botOriginal({ disabled: true }).api.botaoEntrar(), null);
});
test('bot existente reconhece arena em PT/EN', () => {
    assert.equal(botOriginal({ arena: 'Chefe · Krumdar' }).api.naArena(), true);
    assert.equal(botOriginal({ arena: 'Boss · Krumdar' }).api.naArena(), true);
    assert.equal(botOriginal({ arena: 'Field of the Fallen' }).api.naArena(), false);
});
test('bot existente abre o botão atual de chefes pelo ID estável', () => {
    const { api, clicks } = botOriginal({ listaAberta: false });
    api.procurarChefe();
    assert.deepEqual(clicks, ['abrir']);
});

test('chefe ignorado é pulado e outro favorito continua elegível', () => {
    const h = botOriginal({ ignoradoAte: Date.now() + 60000, segundo: true });
    assert.equal(h.api.botaoEntrar(), h.outra);
    assert.equal(botOriginal({ ignoradoAte: Date.now() + 60000 }).api.botaoEntrar(), null);
});

test('bloqueio expirado deixa o chefe elegível novamente', () => {
    const h = botOriginal({ ignoradoAte: Date.now() - 1 });
    assert.equal(h.api.botaoEntrar(), h.entrada);
});

test('bloqueio sem expiração ignora o chefe até o Observador limpar a sessão', () => {
    const h = botOriginal({ ignoradoAte: null, segundo: true });
    assert.equal(h.api.botaoEntrar(), h.outra);
});

function observadorCompleto() {
    const source = fs.readFileSync(path.join(__dirname, '..', 'audit', 'ARC-Observador-Captcha.user.js'), 'utf8');
    const estado = { captcha: true, arena: false, botLigado: true, value: '', requests: [], timers: [] };
    const registro = {
        id: webcrypto.randomUUID(), estado: 'rodando', modo: 'automatico', entradas: 1,
        entradasLiberadas: 0, expiraEm: Date.now() + 3600000, transicaoEm: Date.now(),
        eventos: [], imagens: [], imagensTentadas: [],
    };
    const storage = new Map([
        ['arcAuditoriaCaptchaRun', JSON.stringify(registro)],
        ['arcBotCfg', JSON.stringify({ ligado: true })],
    ]);
    function elemento() {
        return {
            style: {}, innerText: '', textContent: '', appendChild() {}, addEventListener() {},
            getBoundingClientRect: () => ({ width: 100, height: 50 }), querySelector: () => null,
        };
    }
    const body = elemento();
    const imagem = 'data:image/png;base64,aW1hZ2VtLXNpbXVsYWRh';
    const canvas = { toDataURL: () => imagem };
    const container = elemento();
    container.innerText = "Confirm it's you. Type the numbers in the image.";
    container.parentElement = body;
    container.querySelector = (sel) => ['canvas', 'canvas, img'].includes(sel) ? canvas : null;
    class Input {
        get value() { return estado.value; }
        set value(v) { estado.value = v; }
        getBoundingClientRect() { return { width: estado.captcha ? 100 : 0, height: estado.captcha ? 30 : 0 }; }
        dispatchEvent() { estado.captcha = false; estado.arena = true; }
    }
    const input = new Input(); input.parentElement = container;
    const botao = {
        classList: { contains: () => estado.botLigado },
        click() { estado.botLigado = !estado.botLigado; },
    };
    const document = {
        readyState: 'complete', body, createElement: elemento, addEventListener() {},
        defaultView: { getComputedStyle: () => ({ visibility: 'visible', display: 'block' }) },
        getElementById: (id) => id === 'arcbot-liga' ? botao : null,
        querySelector: (sel) => sel === '.rmp-mini' ? { innerText: estado.arena ? '51,48 Boss · Krumdar' : 'Field of the Fallen' } : null,
        querySelectorAll: () => estado.captcha ? [input] : [],
    };
    const window = {}; window.top = window.self = window;
    let recebeu;
    const requestReady = new Promise((resolve) => { recebeu = resolve; });
    const context = {
        document, window, Date, crypto: webcrypto, Uint8Array, HTMLInputElement: Input, Event: class {},
        location: { pathname: '/jogar' }, setInterval() {}, setTimeout(fn, ms) { estado.timers.push({ fn, ms }); },
        localStorage: { getItem: (k) => storage.get(k) || null, setItem: (k, v) => storage.set(k, v), removeItem: (k) => storage.delete(k) },
        GM_getValue: () => 'token-local-do-teste', GM_setValue() {},
        GM_xmlhttpRequest(req) { estado.requests.push(req); recebeu(req); },
        atob: (value) => Buffer.from(value, 'base64').toString('binary'),
    };
    vm.runInNewContext(source.replace(/\}\)\(\);\s*$/, 'globalThis.hooks = { observar, getRun: () => run };\n})();'), context);
    return { estado, requestReady, hooks: context.hooks };
}
test('integração simulada: pausa, lê uma vez, envia e retoma o bot após observar a arena', { timeout: 3000 }, async () => {
    const { estado, requestReady, hooks } = observadorCompleto();
    const request = await requestReady;
    assert.equal(estado.botLigado, false);
    const body = JSON.parse(request.data);
    assert.deepEqual(Object.keys(body).sort(), ['image', 'run_id', 'sha256']);
    const envio = request.onload({ status: 200, responseText: JSON.stringify({
        status: 'candidate', candidate: '12345', sha256: body.sha256, duration_ms: 10, criterion: 'unique_sanitized_candidate',
    }) });
    assert.equal(estado.value, '');
    assert.ok(estado.timers[0].ms >= 200 && estado.timers[0].ms <= 1000);
    estado.timers.shift().fn();
    await envio;
    assert.equal(estado.value, '12345');
    hooks.observar();
    assert.equal(hooks.getRun().entradasLiberadas, 1);
    assert.equal(hooks.getRun().estado, 'rodando');
    assert.equal(estado.botLigado, true);
    hooks.observar();
    assert.equal(estado.requests.length, 1);
    hooks.getRun().estado = 'limite_de_tempo';
    estado.botLigado = true;
    hooks.observar();
    assert.equal(estado.botLigado, false);
});
test('integração simulada: uma abstenção acumula a falha e aguarda outra tentativa', { timeout: 3000 }, async () => {
    const h = require('./helpers/observador-harness.cjs')({ captcha: true });
    const request = await h.requestReady;
    await request.onload({ status: 200, responseText: JSON.stringify({ status: 'abstain', candidate: null }) });
    assert.equal(h.s.value, '');
    assert.equal(h.s.cancelClicks, 0);
    assert.equal(h.hooks.getRun().estado, 'aguardando_novo_captcha');
    assert.equal(h.s.downloads.length, 0);
});
