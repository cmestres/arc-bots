const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');

module.exports = function observador({ captcha = false, estado = 'rodando', preferencias = new Map(), registro = true,
    chefe = { chave: 'nome:krumdar', nome: 'Krumdar' }, cancelarDisponivel = true, cancelFecha = true, rejeicoes = 0, renovarDisponivel = false, token = 'token-apenas-local', legado = false, runtime } = {}) {
    const s = { now: 20000, captcha, arena: false, botLigado: true, value: '', requests: [], timers: [], downloads: [], cancelClicks: 0,
        image: 'data:image/png;base64,cGl4ZWxz', respostas: 0, refreshClicks: 0, buscasCaptcha: 0, gravacoes: [] };
    const docListeners = new Map();
    const ui = preferencias;
    const run = { id: webcrypto.randomUUID(), estado, modo: 'automatico', entradas: 1, entradasLiberadas: 0,
        expiraEm: legado ? s.now + 3600000 : null, limiteEntradas: legado ? 1200 : null,
        transicaoEm: s.now, eventos: [], imagens: [], imagensTentadas: [], chefeAtual: chefe };
    const storage = new Map([['arcBotCfg', JSON.stringify({ ligado: true })]]);
    if (registro) storage.set('arcAuditoriaCaptchaRun', JSON.stringify(run));
    if (legado) storage.set('arcBotChefesIgnorados', JSON.stringify({ 'nome:krumdar': { ate: run.expiraEm } }));
    class El {
        constructor(tag) { this.tag = tag; this.children = []; this.style = {}; this.listeners = new Map(); this.textContent = ''; }
        appendChild(el) { this.children.push(el); el.parentElement = this; }
        addEventListener(name, fn) { this.listeners.set(name, fn); }
        remove() {}
        querySelector() { return null; }
        querySelectorAll() { return []; }
        getAttribute(name) { return this[name] || null; }
        getBoundingClientRect() {
            return { left: parseFloat(this.style.left) || 12, top: parseFloat(this.style.top) || 12,
                width: parseFloat(this.style.width) || 310, height: this.children[1]?.hidden ? 46 : 350 };
        }
        closest(sel) {
            if (sel === 'button' && this.tag === 'button') return this;
            if (sel === '#arcbot-liga' && this === botao) return this;
            return this.parentElement?.closest(sel) || null;
        }
        click() {
            if (this.tag === 'a') s.downloads.push({ nome: this.download, blob });
            else this.listeners.get('click')?.({ target: this, isTrusted: false });
        }
    }
    const body = new El('body');
    const container = new El('div');
    const cancelar = new El('button'); cancelar.textContent = 'Cancelar';
    cancelar.click = () => { s.cancelClicks++; if (cancelFecha) s.captcha = false; };
    const renovar = new El('button'); renovar.textContent = 'Nova imagem';
    renovar.click = () => { s.refreshClicks++; s.image = 'data:image/png;base64,' + Buffer.from('imagem-renovada-' + s.refreshClicks).toString('base64'); };
    container.innerText = "Confirm it's you. Type the numbers in the image.";
    container.parentElement = body;
    container.querySelector = (sel) => ['canvas', 'canvas, img'].includes(sel) ? { toDataURL: () => s.image } : null;
    container.querySelectorAll = () => [...(cancelarDisponivel ? [cancelar] : []), ...(renovarDisponivel ? [renovar] : [])];
    class Input extends El {
        get value() { return s.value; }
        set value(value) { s.value = value; }
        getBoundingClientRect() { return { width: s.captcha ? 100 : 0, height: s.captcha ? 30 : 0 }; }
        dispatchEvent() {
            s.respostas++;
            if (s.respostas <= rejeicoes) s.image = 'data:image/png;base64,' + Buffer.from('captcha-apos-erro-' + s.respostas).toString('base64');
            else { s.captcha = false; s.arena = true; }
        }
    }
    const input = new Input('input'); input.parentElement = container;
    const botao = new El('button');
    botao.classList = { contains: () => s.botLigado };
    botao.click = () => { s.botLigado = !s.botLigado; storage.set('arcBotCfg', JSON.stringify({ ligado: s.botLigado })); };
    const document = {
        body, readyState: 'complete', createElement: (tag) => new El(tag),
        defaultView: { getComputedStyle: () => ({ visibility: 'visible', display: 'block' }) },
        addEventListener(name, fn) { if (!docListeners.has(name)) docListeners.set(name, []); docListeners.get(name).push(fn); },
        getElementById: (id) => id === 'arcbot-liga' ? botao : null,
        querySelectorAll: () => { s.buscasCaptcha++; return s.captcha ? [input] : []; },
        querySelector: (sel) => sel === '.rmp-mini' ? { innerText: s.arena ? '51,48 Boss · Krumdar' : 'Praça' } : null,
    };
    const window = { innerWidth: 800, innerHeight: 600, addEventListener() {} }; window.top = window.self = window;
    class Clock extends Date { static now() { return s.now; } }
    let ready;
    const requestReady = new Promise((resolve) => { ready = resolve; });
    const pendentes = new Map();
    const request = (n) => s.requests[n] ? Promise.resolve(s.requests[n]) : new Promise((resolve) => pendentes.set(n, resolve));
    let blob;
    const context = {
        document, window, Date: Clock, Blob, crypto: webcrypto, Uint8Array, HTMLInputElement: Input, Event: class {}, ARCCompletoRuntime: runtime,
        location: { pathname: '/jogar', reload() {} }, prompt: () => null,
        Math: Object.assign(Object.create(Math), { random: () => 0 }),
        setInterval() {}, setTimeout(fn, ms) { s.timers.push({ fn, ms }); return s.timers.length; }, clearTimeout() {},
        localStorage: { getItem: (k) => storage.get(k) || null, setItem: (k, v) => { s.gravacoes.push(k); storage.set(k, v); }, removeItem: (k) => storage.delete(k) },
        GM_getValue: (k, fallback) => k === 'arcAuditSolverToken' ? token : ui.has(k) ? ui.get(k) : fallback,
        GM_setValue: (k, v) => ui.set(k, v),
        GM_xmlhttpRequest(req) { const n = s.requests.length; s.requests.push(req); ready(req); pendentes.get(n)?.(req); },
        URL: { createObjectURL: (value) => { blob = value; return 'blob:local'; }, revokeObjectURL() {} },
        atob: (value) => Buffer.from(value, 'base64').toString('binary'),
        VTAHK: {
            // Clique físico: os listeners de clique da página veem o evento antes do botão agir.
            clique(el) { (docListeners.get('click') || []).forEach((fn) => fn({ target: el, isTrusted: true })); el.click?.(); },
            aguardar(cond) { return Promise.resolve(!!cond()); },
        },
    };
    const source = fs.readFileSync(path.join(__dirname, '../../audit/ARC-Observador-Captcha.user.js'), 'utf8');
    vm.runInNewContext(source.replace(/\}\)\(\);\s*$/, 'globalThis.hooks = { observar, definirPausa, getRun: () => run };\n})();'), context);
    const painel = body.children[0];
    const header = painel.children[0], content = painel.children[1];
    const button = (label) => content.children.find((el) => el.tag === 'button' && el.textContent === label);
    const emit = (name, event) => (docListeners.get(name) || []).forEach((fn) => fn(event));
    async function sincronizarAposControle() {
        const indice = s.timers.findIndex((timer) => timer.ms === 0);
        if (indice >= 0) s.timers.splice(indice, 1)[0].fn();
        await Promise.resolve();
    }
    async function userMasterClick(antesDeSincronizar) { emit('click', { target: botao, isTrusted: true }); botao.click(); antesDeSincronizar?.(); await sincronizarAposControle(); }
    async function userF8() { botao.click(); emit('keydown', { key: 'F8', isTrusted: true }); await sincronizarAposControle(); }
    async function timer() {
        const next = s.timers.shift();
        if (!next) throw new Error('Nenhum temporizador pendente.');
        s.now += next.ms; next.fn(); await Promise.resolve(); return next.ms;
    }
    const candidato = async (n = 0) => {
        const req = await request(n);
        const data = JSON.parse(req.data);
        const promise = req.onload({ status: 200, responseText: JSON.stringify({ status: 'candidate', candidate: '4444', sha256: data.sha256, duration_ms: 30 }) });
        return { promise, req };
    };
    return { s, hooks: context.hooks, storage, ui, painel, header, content, button, emit, userMasterClick, userF8, timer, candidato, requestReady, request };
};
