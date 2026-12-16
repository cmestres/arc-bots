// ==UserScript==
// @name         ARC MMO - Bot de Chefes
// @namespace    arcbot
// @version      2.9.10
// @description  Automatiza chefes, caçada, poções, vendas, ovos e captcha no ARC MMO
// @author       buckydroid
// @match        https://arcmmo.com/*
// @match        https://*.arcmmo.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM_notification
// @connect      api.ocr.space
// @connect      ntfy.sh
// @connect      *
// @run-at       document-idle
// @noframes
// ==/UserScript==

(function () {
    'use strict';
    if (window.top !== window.self) return;     // só roda na página principal, nunca dentro dos iframes do jogo

    const VERSAO = '2.9.10';
    const TICK_MS = 500;
    const TITULO_ORIG = document.title;

    const CLASSES = {
        mago: 'Mago', arqueiro: 'Arqueiro', clerigo: 'Clérigo', assassino: 'Assassino',
        guerreiro: 'Guerreiro', necromante: 'Necromante', druida: 'Druida', bardo: 'Bardo',
    };
    const RARIDADES = ['COMUM', 'RARO', 'ÉPICO', 'LENDÁRIO'];
    const RAR_NOME = { COMUM: 'Comum', RARO: 'Raro', 'ÉPICO': 'Épico', 'LENDÁRIO': 'Lendário' };
    const RAR_VENDA = ['RARO', 'ÉPICO', 'LENDÁRIO'];
    const RARIDADE_NOMES = [
        { id: 'LENDÁRIO', nome: 'Lendário', cls: 'lendario' },
        { id: 'ÉPICO', nome: 'Épico', cls: 'epico' },
        { id: 'RARO', nome: 'Raro', cls: 'raro' },
        { id: 'COMUM', nome: 'Comum', cls: 'comum' },
    ];
    const DIFS_CAC = ['Normal', 'Veterano', 'Elite', 'Pesadelo', 'Calamidade', 'Apocalipse'];
    const POCOES = [
        { id: 'vida', nome: 'Vida', sel: '.rcb-pot.rcb-hp', qtd: '.rcb-pot.rcb-hp .rcb-n', barra: '.rpv-bar.rpv-hp' },
        { id: 'mana', nome: 'Mana', sel: '.rcb-pot.rcb-mp', qtd: '.rcb-pot.rcb-mp .rcb-n', barra: '.rpv-bar.rpv-mp' },
        { id: 'resistencia', nome: 'Resistência', sel: '.rcb-pot.rcb-stp', qtd: '.rcb-pot.rcb-stp .rcb-n', barra: '.rpv-bar.rpv-st' },
    ];

    const PADRAO = {
        ligado: false,
        entrarChefes: true, usarSkills: true, usarPocoes: true, comprarPocoes: true,
        cacada: true, ovos: true, vendaLeilao: true, vendaFerreiro: true,
        avisos: true, captchaAuto: true,
        hp: 55, mp: 40, res: 45,
        buffs: '123', skills: 'F',
        ntfy: '', avisarRaridades: 'ÉPICO,LENDÁRIO', mochilaAviso: 85,
        descontoMercado: 12, precoA: 90000, precoALend: 250000,
        precoB: 40000, precoBLend: 120000, vendaIntervalo: 20,
        cacadaDif: 0, excecoes: [],
    };

    let cfg = Object.assign({}, PADRAO);
    try { Object.assign(cfg, JSON.parse(localStorage.getItem('arcBotCfg') || '{}')); } catch (e) {}
    if (!Array.isArray(cfg.excecoes)) cfg.excecoes = [];

    function salvar() {
        try { localStorage.setItem('arcBotCfg', JSON.stringify(cfg)); } catch (e) {}
    }

    const espera = (ms) => new Promise((r) => setTimeout(r, ms));
    const ultimo = {};
    function pode(chave, ms) {
        const agora = Date.now();
        if (ultimo[chave] && agora - ultimo[chave] < ms) return false;
        ultimo[chave] = agora;
        return true;
    }

    function visivel(el) {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
    }
    function txtV(el) { return el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
    function ehChat(el) { return !!el.closest('.chat, #chat, .chat-box, .rtp-chat, .rtp-mensagens'); }

    function clicar(el) {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        const base = { bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
        el.dispatchEvent(new MouseEvent('mousedown', base));
        el.dispatchEvent(new MouseEvent('mouseup', base));
        el.dispatchEvent(new MouseEvent('click', base));
        return true;
    }

    function setValor(inp, v) {
        if (!inp) return;
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
        set.call(inp, v);
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        inp.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function teclar(ch) {
        for (const tipo of ['keydown', 'keypress', 'keyup']) {
            document.dispatchEvent(new KeyboardEvent(tipo, {
                key: ch, code: /[0-9]/.test(ch) ? 'Digit' + ch : 'Key' + ch.toUpperCase(),
                keyCode: ch.toUpperCase().charCodeAt(0), bubbles: true, cancelable: true,
            }));
        }
    }

    // interface nova: as habilidades são botões na barra (.rcb-sk); clicar neles funciona melhor que simular tecla
    function apertar(ch) {
        const k = String(ch).toUpperCase();
        const bt = Array.from(document.querySelectorAll('.rcb-sk')).find((b) => txtV(b.querySelector('.rcb-k')).toUpperCase() === k);
        if (!bt) { teclar(ch); return; }
        if (bt.classList.contains('rcb-recarga')) return;   // ainda em recarga
        clicar(bt);
    }

    function qtdNaBarra(sel) {
        const el = document.querySelector(sel);
        if (!el) return NaN;
        const m = txtV(el).match(/(\d[\d.]*)/);
        return m ? parseInt(m[1].replace(/\./g, ''), 10) : NaN;
    }

    function pctBarra(sel, selPai) {
        const el = (selPai && document.querySelector(selPai)) || document.querySelector(sel);
        if (!el) return null;
        const alvo = el.matches('*[style*="width"]') ? el : el.querySelector('*[style*="width"], .rtp-barra, .barra');
        if (alvo) {
            const m = (alvo.getAttribute('style') || '').match(/width:\s*([\d.]+)%/);
            if (m) return parseFloat(m[1]);
        }
        const n = txtV(el).match(/(\d+)\s*%/);
        return n ? parseInt(n[1], 10) : null;
    }

    function avisar(titulo, msg, icone, prio, comSom) {
        if (!cfg.avisos) return;
        if (cfg.ntfy) {
            GM_xmlhttpRequest({
                method: 'POST',
                url: 'https://ntfy.sh/' + cfg.ntfy,
                headers: { Title: titulo, Priority: String(prio || 3), Tags: icone || 'robot' },
                data: msg,
                onerror: () => {},
            });
            return;
        }
        if (comSom && typeof GM_notification === 'function') GM_notification({ title: titulo, text: msg, timeout: 8000 });
    }

// ===================== CAPTCHA v2.9.11 =====================
// Substitui o bloco inteiro: de "// ===================== CAPTCHA ====================="
// até a linha antes de "// ===================== ESTADO DA SESSÃO ====================="
// Requer no topo do userscript:  @connect api.ocr.space
// Requer no HTML do painel, na aba Ajustes, este botão extra:
//   <button class="bt sec" id="arcbot-cap-apagar">Apagar aprendizado do captcha</button>

const CAP_TITULO = /Confirme que (é |e )?voc[eê]/i;
const CAP_INSTR = /digite os n[uú]meros/i;
let CAP_MAX_TENT = 6;
let CAP_MAX_TROCAS = 8;
const CAP_LEITURAS_POR_IMAGEM = 2;
const CAP_ERRO = /incorret|errad|inv[aá]lid|tente (de )?novo|n[aã]o confere/i;
const OCR_URL = 'https://api.ocr.space/parse/image';
const OCR_CHAVE = 'helloworld';

const CAP_LARG = 20, CAP_ALT = 28;
const CAP_MARGEM_MIN = 0.15;
const CAP_MODELOS = {};
let capModelosProntos = false;

let captchaDesde = 0, captchaAvisado = 0;
let captchaTent = 0, captchaLendo = false, captchaChave = '', captchaMeuValor = '', captchaUltima = 0;
let captchaFalhouNa = '', captchaLeiturasNaImagem = 0, captchaTrocas = 0, captchaPalpite = '';
let captchaErroVisto = 0;
let captchaPrep = null, captchaEnvieiEm = 0;

function zerarCaptcha() {
    captchaTent = 0; captchaChave = ''; captchaMeuValor = ''; captchaUltima = 0;
    captchaFalhouNa = ''; captchaLeiturasNaImagem = 0; captchaTrocas = 0;
    captchaPalpite = ''; captchaErroVisto = 0;
    captchaPrep = null; captchaEnvieiEm = 0;
}

function acharJanelaCaptcha() {
    const docs = [document];
    for (const f of document.querySelectorAll('iframe')) { try { if (f.contentDocument) docs.push(f.contentDocument); } catch (e) {} }
    for (const d of docs) {
        for (const e of d.querySelectorAll('body *')) {
            if (e.children.length > 3) continue;
            const tx = (e.textContent || '').replace(/\s+/g, ' ');
            if (tx.length > 120 || !(CAP_TITULO.test(tx) || CAP_INSTR.test(tx))) continue;
            if (painel.contains(e) || ehChat(e)) continue;
            if (!visivel(e)) continue;
            for (let jan = e; jan && jan !== d.body; jan = jan.parentElement) {
                const inp = jan.querySelector('input:not([type=hidden]):not([type=checkbox]):not([type=radio]), textarea');
                if (!inp || !visivel(inp)) continue;
                const imgs = Array.from(jan.querySelectorAll('img, canvas')).filter(visivel);
                if (!imgs.length) continue;
                imgs.sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width);
                return { jan, img: imgs[0], inp, doc: d };
            }
        }
    }
    return null;
}

function corteOtsu(hist, total) {
    let soma = 0;
    for (let i = 0; i < 256; i++) soma += i * hist[i];
    let somaB = 0, pesoB = 0, melhor = -1, corte = 127;
    for (let i = 0; i < 256; i++) {
        pesoB += hist[i];
        if (!pesoB) continue;
        const pesoF = total - pesoB;
        if (!pesoF) break;
        somaB += i * hist[i];
        const mB = somaB / pesoB;
        const mF = (soma - somaB) / pesoF;
        const entre = pesoB * pesoF * (mB - mF) * (mB - mF);
        if (entre > melhor) { melhor = entre; corte = i; }
    }
    return corte;
}

function preparar(d, W, H) {
    const p = d.data;
    const total = W * H;
    const lum = new Uint8Array(total);
    const hist = new Uint32Array(256);
    for (let k = 0; k < total; k++) {
        const i = k * 4;
        const v = Math.round(0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]);
        lum[k] = v;
        hist[v]++;
    }
    const corte = corteOtsu(hist, total);
    let somaBorda = 0, nBorda = 0;
    for (let x = 0; x < W; x++) {
        somaBorda += lum[x]; nBorda++;
        somaBorda += lum[(H - 1) * W + x]; nBorda++;
    }
    const fundoClaro = nBorda ? somaBorda / nBorda > corte : true;
    const tinta = new Uint8Array(total);
    for (let k = 0; k < total; k++) {
        const v = lum[k];
        tinta[k] = fundoClaro ? (v <= corte ? 1 : 0) : (v > corte ? 1 : 0);
    }
    const minH = Math.max(12, Math.round(W * 0.28));
    const minV = Math.max(12, Math.round(H * 0.28));
    for (let y = 0; y < H; y++) {
        let ini = -1;
        for (let x = 0; x <= W; x++) {
            const aceso = x < W && tinta[y * W + x];
            if (aceso && ini < 0) ini = x;
            if (!aceso && ini >= 0) {
                if (x - ini >= minH) for (let i = ini; i < x; i++) tinta[y * W + i] = 0;
                ini = -1;
            }
        }
    }
    for (let x = 0; x < W; x++) {
        let ini = -1;
        for (let y = 0; y <= H; y++) {
            const aceso = y < H && tinta[y * W + x];
            if (aceso && ini < 0) ini = y;
            if (!aceso && ini >= 0) {
                if (y - ini >= minV) for (let i = ini; i < y; i++) tinta[i * W + x] = 0;
                ini = -1;
            }
        }
    }
    const visto = new Uint8Array(total);
    const pilha = new Int32Array(total);
    const areaMin = Math.max(6, Math.round(total * 0.0008));
    const altMin = Math.max(4, Math.round(H * 0.07));
    for (let k = 0; k < total; k++) {
        if (!tinta[k] || visto[k]) continue;
        let topo = 0, n = 0, minX = W, maxX = -1, minY = H, maxY = -1;
        pilha[topo++] = k; visto[k] = 1;
        const membros = [];
        while (topo) {
            const c = pilha[--topo];
            membros.push(c); n++;
            const x = c % W, y = (c - x) / W;
            if (x < minX) minX = x; if (x > maxX) maxX = x;
            if (y < minY) minY = y; if (y > maxY) maxY = y;
            if (x > 0 && tinta[c - 1] && !visto[c - 1]) { visto[c - 1] = 1; pilha[topo++] = c - 1; }
            if (x < W - 1 && tinta[c + 1] && !visto[c + 1]) { visto[c + 1] = 1; pilha[topo++] = c + 1; }
            if (y > 0 && tinta[c - W] && !visto[c - W]) { visto[c - W] = 1; pilha[topo++] = c - W; }
            if (y < H - 1 && tinta[c + W] && !visto[c + W]) { visto[c + W] = 1; pilha[topo++] = c + W; }
        }
        if (n < areaMin || (maxY - minY + 1) < altMin) for (const c of membros) tinta[c] = 0;
    }
    let minX = W, minY = H, maxX = -1, maxY = -1;
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            if (!tinta[y * W + x]) continue;
            if (x < minX) minX = x; if (x > maxX) maxX = x;
            if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
    }
    if (maxX < 0) return null;
    return { tinta, W, H, box: { x0: minX, y0: minY, x1: maxX, y1: maxY } };
}

function renderLimpo(prep) {
    const { tinta, W, H, box } = prep;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const cx = cv.getContext('2d');
    const img = cx.createImageData(W, H);
    for (let k = 0; k < W * H; k++) {
        const i = k * 4;
        const v = tinta[k] ? 0 : 255;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
    }
    cx.putImageData(img, 0, 0);
    const m = Math.max(20, Math.round(W * 0.06));
    const lx = Math.max(0, box.x0 - m);
    const ly = Math.max(0, box.y0 - m);
    const aw = Math.max(1, Math.min(W - lx, box.x1 - box.x0 + m * 2));
    const ah = Math.max(1, Math.min(H - ly, box.y1 - box.y0 + m * 2));
    const fim = document.createElement('canvas');
    fim.width = aw; fim.height = ah;
    const fx = fim.getContext('2d');
    fx.fillStyle = '#fff';
    fx.fillRect(0, 0, aw, ah);
    fx.drawImage(cv, lx, ly, aw, ah, 0, 0, aw, ah);
    return fim.toDataURL('image/png');
}

function segmentar(prep) {
    const { tinta, W, box } = prep;
    const larg = box.x1 - box.x0 + 1;
    const cols = new Uint8Array(larg);
    for (let x = 0; x < larg; x++) {
        for (let y = box.y0; y <= box.y1; y++) {
            if (tinta[y * W + box.x0 + x]) { cols[x] = 1; break; }
        }
    }
    const grupos = [];
    let ini = -1;
    for (let x = 0; x <= larg; x++) {
        const aceso = x < larg && cols[x];
        if (aceso && ini < 0) ini = x;
        if (!aceso && ini >= 0) { grupos.push({ s: ini, e: x }); ini = -1; }
    }
    return grupos;
}

function normalizar(prep, g) {
    const { tinta, W, H, box } = prep;
    let minX = W, maxX = -1, minY = H, maxY = -1;
    for (let x = g.s; x < g.e; x++) {
        for (let y = box.y0; y <= box.y1; y++) {
            if (!tinta[y * W + box.x0 + x]) continue;
            if (x < minX) minX = x; if (x > maxX) maxX = x;
            if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
    }
    if (maxX < 0) return null;
    const lw = maxX - minX + 1, lh = maxY - minY + 1;
    const out = new Float32Array(CAP_LARG * CAP_ALT);
    for (let ty = 0; ty < CAP_ALT; ty++) {
        const ry0 = Math.floor((ty * lh) / CAP_ALT);
        const ry1 = Math.max(ry0 + 1, Math.floor(((ty + 1) * lh) / CAP_ALT));
        const sy0 = minY + ry0, sy1 = minY + ry1;
        for (let tx = 0; tx < CAP_LARG; tx++) {
            const rx0 = Math.floor((tx * lw) / CAP_LARG);
            const rx1 = Math.max(rx0 + 1, Math.floor(((tx + 1) * lw) / CAP_LARG));
            const sx0 = minX + rx0, sx1 = minX + rx1;
            let soma = 0, n = 0;
            for (let y = sy0; y < sy1 && y <= maxY; y++) {
                for (let x = sx0; x < sx1 && x <= maxX; x++) {
                    soma += tinta[y * W + box.x0 + x] ? 1 : 0;
                    n++;
                }
            }
            out[ty * CAP_LARG + tx] = n ? soma / n : 0;
        }
    }
    return out;
}

function distancia(a, b) {
    let s = 0;
    for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]);
    return s / a.length;
}

function lerLocal(prep) {
    if (!capModelosProntos) return null;
    const grupos = segmentar(prep);
    if (grupos.length !== 4) return null;
    let txt = '', somaMargem = 0;
    for (const g of grupos) {
        const v = normalizar(prep, g);
        if (!v) return null;
        let melhor = Infinity, melhorCh = '?', segundo = Infinity;
        for (const ch of Object.keys(CAP_MODELOS)) {
            for (const mo of CAP_MODELOS[ch]) {
                const dd = distancia(v, mo);
                if (dd < melhor) { segundo = melhor; melhor = dd; melhorCh = ch; }
                else if (dd < segundo && ch !== melhorCh) { segundo = dd; }
            }
        }
        if (segundo === Infinity) return null;
        somaMargem += segundo - melhor;
        txt += melhorCh;
    }
    return { txt, margem: somaMargem / 4 };
}

function aprender(prep, texto) {
    if (!texto || texto.length !== 4) return;
    const grupos = segmentar(prep);
    if (grupos.length !== 4) return;
    for (let i = 0; i < 4; i++) {
        const v = normalizar(prep, grupos[i]);
        if (!v) continue;
        const ch = texto[i];
        if (!CAP_MODELOS[ch]) CAP_MODELOS[ch] = [];
        if (CAP_MODELOS[ch].length < 40) CAP_MODELOS[ch].push(v);
    }
    try {
        const bruto = {};
        for (const ch of Object.keys(CAP_MODELOS)) bruto[ch] = CAP_MODELOS[ch].map((v) => Array.from(v, (n) => Math.round(n * 100)));
        localStorage.setItem('arcBotModelos', JSON.stringify(bruto));
        capModelosProntos = true;
    } catch (e) {}
    const total = Object.values(CAP_MODELOS).reduce((a, b) => a + b.length, 0);
    evento('captcha: aprendi a fonte com "' + texto + '" (' + total + ' amostras guardadas)');
}

function carregarModelos() {
    try {
        const bruto = JSON.parse(localStorage.getItem('arcBotModelos') || 'null');
        if (!bruto) return;
        for (const ch of Object.keys(bruto)) CAP_MODELOS[ch] = bruto[ch].map((arr) => Float32Array.from(arr, (n) => n / 100));
        capModelosProntos = Object.keys(CAP_MODELOS).length >= 8;
    } catch (e) {}
}

function apagarModelos() {
    for (const ch of Object.keys(CAP_MODELOS)) delete CAP_MODELOS[ch];
    capModelosProntos = false;
    try { localStorage.removeItem('arcBotModelos'); } catch (e) {}
    evento('captcha: aprendizado apagado, volto a depender do OCR');
}

function ligarBotaoApagar() {
    const b = document.getElementById('arcbot-cap-apagar');
    if (!b || b.dataset.ligado) return;
    b.dataset.ligado = '1';
    b.addEventListener('click', apagarModelos);
}

function bufferParaBase64(buf) {
    const bytes = new Uint8Array(buf);
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
}

async function capturarDoElemento(img) {
    const lw = img.naturalWidth || img.width || 0;
    const lh = img.naturalHeight || img.height || 0;
    if (!lw || !lh) return { erro: 'elemento sem tamanho natural' };
    const escala = Math.min(14, Math.max(3, 900 / lw));
    const W = Math.max(1, Math.round(lw * escala));
    const H = Math.max(1, Math.round(lh * escala));
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    cx.imageSmoothingEnabled = true;
    cx.imageSmoothingQuality = 'high';
    try { cx.drawImage(img, 0, 0, W, H); } catch (e) { return { erro: 'drawImage ' + (e.name || e) }; }
    let d;
    try { d = cx.getImageData(0, 0, W, H); } catch (e) { return { erro: 'canvas travado ' + (e.name || e) }; }
    const prep = preparar(d, W, H);
    if (!prep) return { erro: 'nada de tinta na imagem' };
    return { prep, dataUrl: renderLimpo(prep), larg: lw, origem: 'canvas' };
}

function baixarImagem(url) {
    return new Promise((resolve) => {
        try {
            GM_xmlhttpRequest({
                method: 'GET', url, responseType: 'arraybuffer',
                headers: { Accept: 'image/png,image/jpeg,image/*;q=0.8,*/*;q=0.5' },
                onload: (r) => {
                    if (!r.response) return resolve({ erro: 'resposta vazia (HTTP ' + r.status + ')' });
                    const bytes = new Uint8Array(r.response);
                    if (bytes.length < 200) return resolve({ erro: 'imagem minuscula (' + bytes.length + ' bytes)' });
                    const tipo = ((r.responseHeaders || '').match(/content-type:\s*([^\s;]+)/i) || [])[1] || 'image/png';
                    resolve({ buf: bytes, tipo });
                },
                onerror: (r) => resolve({ erro: 'rede bloqueou (HTTP ' + (r && r.status) + ')' }),
                ontimeout: () => resolve({ erro: 'download demorou demais' }),
                timeout: 10000,
            });
        } catch (e) { resolve({ erro: 'GM_xmlhttpRequest indisponivel: ' + (e.message || e) }); }
    });
}

async function capturarPorDownload(img) {
    const src = img.currentSrc || img.src || '';
    if (!/^https?:/i.test(src)) return { erro: 'imagem sem endereco http' };
    const dl = await baixarImagem(src);
    if (dl.erro) return { erro: dl.erro };
    let bmp;
    try { bmp = await createImageBitmap(new Blob([dl.buf], { type: dl.tipo })); }
    catch (e) { return { erro: 'imagem nao decodifica: ' + (e.name || e) }; }
    try {
        const lw = bmp.width || 0, lh = bmp.height || 0;
        if (!lw || !lh) return { erro: 'imagem sem dimensao' };
        const escala = Math.min(14, Math.max(3, 900 / lw));
        const W = Math.max(1, Math.round(lw * escala));
        const H = Math.max(1, Math.round(lh * escala));
        const cv = document.createElement('canvas');
        cv.width = W; cv.height = H;
        const cx = cv.getContext('2d', { willReadFrequently: true });
        cx.imageSmoothingEnabled = true;
        cx.imageSmoothingQuality = 'high';
        cx.drawImage(bmp, 0, 0, W, H);
        const d = cx.getImageData(0, 0, W, H);
        const prep = preparar(d, W, H);
        if (!prep) return { erro: 'nada de tinta na imagem' };
        return { prep, dataUrl: renderLimpo(prep), larg: lw, origem: 'download' };
    } catch (e) {
        return { erro: 'tratamento falhou: ' + (e.name || e) };
    } finally { if (bmp.close) bmp.close(); }
}

let ocrCastigo = 0, ocrUltima = 0;

async function ocrPausa() {
    const faltaPunicao = ocrCastigo - Date.now();
    if (faltaPunicao > 0) {
        evento('captcha: provedor limitou, esperando ' + Math.ceil(faltaPunicao / 1000) + 's');
        await espera(Math.min(faltaPunicao, 20000));
    }
    const faltaRitmo = 1800 - (Date.now() - ocrUltima);
    if (faltaRitmo > 0) await espera(faltaRitmo);
    ocrUltima = Date.now();
}

function pedirOCR(dataUrl, motor) {
    return new Promise((resolve) => {
        const corpo = new URLSearchParams({
            base64Image: dataUrl, apikey: OCR_CHAVE, language: 'eng',
            OCREngine: String(motor), scale: 'true', isTable: 'false', detectOrientation: 'false',
        }).toString();
        GM_xmlhttpRequest({
            method: 'POST', url: OCR_URL,
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            data: corpo,
            onload: (r) => {
                let j;
                try { j = JSON.parse(r.responseText); }
                catch (e) { resolve({ erro: 'resposta ilegivel (HTTP ' + r.status + ')' }); return; }
                if (j.IsOverRateLimit) { ocrCastigo = Date.now() + 25000; resolve({ erro: 'limite do provedor' }); return; }
                if (j.IsErroredOnProcessing) {
                    const msg = Array.isArray(j.ErrorMessage) ? j.ErrorMessage.join(' ') : (j.ErrorMessage || 'servico recusou');
                    if (/rate|limit|quota/i.test(msg)) ocrCastigo = Date.now() + 25000;
                    resolve({ erro: msg });
                    return;
                }
                const pr = (j.ParsedResults || [])[0] || {};
                resolve({ txt: String(pr.ParsedText || '').replace(/\D/g, '') });
            },
            onerror: () => resolve({ erro: 'a rede bloqueou a chamada do OCR' }),
            ontimeout: () => resolve({ erro: 'o servico de OCR demorou demais' }),
            timeout: 25000,
        });
    });
}

async function lerCaptcha(img) {
    evento('captcha: preparando a figura');
    let cap = await capturarDoElemento(img);
    if (cap.erro) {
        evento('captcha: canvas falhou (' + cap.erro + '), tento baixar');
        cap = await capturarPorDownload(img);
    }
    if (cap.erro) { evento('captcha: nenhuma captura funcionou (' + cap.erro + ')'); return null; }
    try { localStorage.setItem('arcBotCapImg', cap.dataUrl); } catch (e) {}

    const local = lerLocal(cap.prep);
    if (local && local.margem >= CAP_MARGEM_MIN) {
        evento('captcha: local leu "' + local.txt + '" com margem ' + local.margem.toFixed(3) + ' — nao gasto OCR');
        return { txt: local.txt, votos: 2, total: 2, local: true, prep: cap.prep };
    }
    if (local) evento('captcha: local leu "' + local.txt + '" mas margem baixa (' + local.margem.toFixed(3) + '), confirmo no OCR');

    const leituras = [];
    if (local) leituras.push(local.txt);
    const motores = [2, 1, 2];
    for (let i = 0; i < motores.length; i++) {
        if (i) await espera(500);
        await ocrPausa();
        evento('captcha: leitura ' + (i + 1) + '/' + motores.length + ' via ' + cap.origem + ' com ' + (cap.larg || '?') + 'px');
        const r = await pedirOCR(cap.dataUrl, motores[i]);
        if (r.erro) { evento('captcha: motor ' + motores[i] + ' falhou (' + r.erro + ')'); continue; }
        const t = (r.txt || '').slice(0, 4);
        evento('captcha: leitura ' + (i + 1) + ' = "' + (t || 'nada') + '"');
        if (t.length === 4) leituras.push(t);
        if (leituras.length >= 2 && leituras[0] === leituras[1]) break;
    }
    if (!leituras.length) return null;
    const contagem = {};
    for (const t of leituras) contagem[t] = (contagem[t] || 0) + 1;
    const melhor = Object.entries(contagem).sort((a, b) => b[1] - a[1])[0];
    return { txt: melhor[0], votos: melhor[1], total: leituras.length, prep: cap.prep };
}

async function digitarNoCampo(inp, texto) {
    inp.focus();
    try { inp.click(); } catch (e) {}
    if (inp.isContentEditable) {
        inp.textContent = '';
        document.execCommand('insertText', false, texto);
        return (inp.textContent || '').trim();
    }
    setValor(inp, '');
    let acc = '';
    for (const ch of texto) {
        const antes = inp.value;
        const base = { key: ch, code: 'Digit' + ch, keyCode: ch.charCodeAt(0), bubbles: true, cancelable: true };
        inp.dispatchEvent(new KeyboardEvent('keydown', base));
        inp.dispatchEvent(new KeyboardEvent('keypress', base));
        acc += ch;
        await espera(70);
        if (inp.value === antes) {
            setValor(inp, acc);
            inp.dispatchEvent(new InputEvent('input', { bubbles: true, data: ch, inputType: 'insertText' }));
        } else { acc = inp.value; }
        inp.dispatchEvent(new KeyboardEvent('keyup', base));
    }
    if (inp.value !== texto) {
        evento('captcha: as teclas nao pegaram, escrevendo direto no campo');
        setValor(inp, texto);
    }
    return inp.value;
}

async function confirmarCaptcha(c) {
    const ok = Array.from(c.jan.querySelectorAll('button, [role="button"], a')).find((b) =>
        visivel(b) && /entrar|confirmar|enviar|verificar|validar|^ok$/i.test(txtV(b)));
    if (ok) { clicar(ok); return 'botao'; }
    for (const tipo of ['keydown', 'keypress', 'keyup']) {
        c.inp.dispatchEvent(new KeyboardEvent(tipo, { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
    }
    return 'Enter';
}

function acharTrocarCaptcha(c) {
    const re = /^(trocar|outro|outra|novo|nova|atualizar|recarregar|refresh|reload|gerar outro|↻|⟳|🔄)$/i;
    for (const b of c.jan.querySelectorAll('button, [role="button"], a, [class*="refresh"], [class*="trocar"], [class*="reload"], [class*="atualizar"]')) {
        if (!visivel(b)) continue;
        const t = txtV(b);
        if (t.length <= 24 && re.test(t)) return { el: b, via: 'botao "' + t + '"' };
    }
    const caixa = c.img.parentElement;
    if (caixa) {
        for (const b of caixa.querySelectorAll('*')) {
            if (b === c.img || !visivel(b) || b.children.length) continue;
            const t = txtV(b);
            if (!/^(↻|⟳|🔄|\?)$/.test(t)) continue;
            if (b.getBoundingClientRect().width > 44) continue;
            return { el: b, via: 'icone "' + t + '"' };
        }
    }
    return null;
}

function decidirAcao(e) {
    if (e.tent >= CAP_MAX_TENT) return 'desistir';
    const podeTrocar = e.trocas < CAP_MAX_TROCAS;
    if (e.erroVisto) return podeTrocar ? 'trocar' : 'ler';
    if (e.falhouNa && e.chaveAtual === e.falhouNa && e.leiturasNaImagem >= CAP_LEITURAS_POR_IMAGEM) {
        return podeTrocar ? 'trocar' : 'desistir';
    }
    return 'ler';
}

async function trocarCaptcha(c) {
    if (captchaLendo) return;
    captchaLendo = true;
    try {
        const antes = c.img.currentSrc || c.img.src || '';
        const alvo = acharTrocarCaptcha(c);
        if (alvo) {
            clicar(alvo.el);
            evento('captcha: pedi outra imagem pelo ' + alvo.via);
        } else if (captchaPalpite) {
            if (!(c.inp.value || '').trim()) await digitarNoCampo(c.inp, captchaPalpite);
            await confirmarCaptcha(c);
            evento('captcha: sem controle de troca, enviei o palpite "' + captchaPalpite + '" so pra girar a imagem');
            captchaTent++;
        } else {
            evento('captcha: nao achei como pedir outra imagem');
            captchaTrocas = CAP_MAX_TROCAS;
            return;
        }
        captchaTrocas++;
        captchaLeiturasNaImagem = 0;
        captchaFalhouNa = '';
        captchaErroVisto = 0;
        await espera(1500);
        const depois = c.img.currentSrc || c.img.src || '';
        if (depois && depois !== antes) {
            evento('captcha: imagem nova na tela, lendo');
            captchaChave = depois;
            captchaMeuValor = '';
            captchaPalpite = '';
            setValor(c.inp, '');
            await espera(500);
            captchaLendo = false;
            await tentarResolverCaptcha(c);
            return;
        }
        evento('captcha: a imagem nao trocou (troca ' + captchaTrocas + '/' + CAP_MAX_TROCAS + ')');
    } catch (e) {
        evento('captcha: erro ao trocar (' + ((e && e.message) || e) + ')');
    } finally { captchaLendo = false; }
}

async function tentarResolverCaptcha(c, forcar) {
    if (captchaLendo) { if (forcar) evento('captcha: ja estou lendo, aguarde'); return; }
    if (!forcar && captchaTent >= CAP_MAX_TENT) return;
    const chaveAgora = c.img.currentSrc || c.img.src || '';

    if (!forcar) {
        if ((c.inp.value || '').trim()) {
            if (pode('log-cap-cheio', 4000)) evento('captcha: o campo ja tem "' + c.inp.value + '", aguardo');
            return;
        }
        if (!cfg.captchaAuto) { if (pode('log-cap-off', 4000)) evento('captcha: automatico desligado nas Funcoes'); return; }
        const acao = decidirAcao({
            tent: captchaTent, leiturasNaImagem: captchaLeiturasNaImagem, trocas: captchaTrocas,
            chaveAtual: chaveAgora, falhouNa: captchaFalhouNa, erroVisto: captchaErroVisto,
        });
        if (acao === 'desistir') {
            if (pode('log-cap-fim', 10000)) evento('captcha: acabei minhas tentativas, resolva na mao');
            return;
        }
        if (acao === 'trocar') { await trocarCaptcha(c); return; }
        if (!pode('cap-retry', 1200)) return;
    }

    captchaLendo = true;
    try {
        evento('captcha: lendo <' + c.img.tagName.toLowerCase() + '> ' + Math.round(c.img.getBoundingClientRect().width) + 'px na tela (envio ' + (captchaTent + 1) + '/' + CAP_MAX_TENT + ', troca ' + captchaTrocas + '/' + CAP_MAX_TROCAS + ')');
        const r = await lerCaptcha(c.img);
        if (!r) {
            captchaFalhouNa = chaveAgora;
            captchaLeiturasNaImagem++;
            evento('captcha: nenhuma leitura deu 4 digitos (' + captchaLeiturasNaImagem + '/' + CAP_LEITURAS_POR_IMAGEM + ' nesta imagem)');
            return;
        }
        if ((c.inp.value || '').trim()) { evento('captcha: o campo foi preenchido por voce, nao sobrescrevo'); return; }
        captchaPalpite = r.txt;
        captchaPrep = r.prep || null;
        evento('captcha: leitura "' + r.txt + '" com ' + r.votos + ' de ' + r.total + ' voto(s)' +
            (r.local ? ' — leitura local com margem alta' : r.votos >= 2 ? ' — confirmada' : ' — sem confirmacao, envio assim mesmo'));
        const gravado = await digitarNoCampo(c.inp, r.txt);
        captchaMeuValor = gravado;
        captchaUltima = Date.now();
        evento('captcha: digitei "' + gravado + '"');
        if (gravado !== r.txt) evento('captcha: o campo mostrou "' + gravado + '" e nao "' + r.txt + '"');
        await espera(400);
        if (!(c.inp.value || '').trim()) {
            evento('captcha: o campo esvaziou antes do envio');
            captchaFalhouNa = chaveAgora;
            captchaLeiturasNaImagem++;
            return;
        }
        const como = await confirmarCaptcha(c);
        evento('captcha: enviei "' + gravado + '" por ' + como);
        captchaEnvieiEm = Date.now();
        captchaTent++;
        captchaChave = chaveAgora;
        captchaFalhouNa = '';
        captchaLeiturasNaImagem = 0;
        captchaErroVisto = 0;
        await espera(1500);
        const depois = c.img.currentSrc || c.img.src || '';
        if (depois && depois !== chaveAgora) {
            evento('captcha: a imagem trocou, lendo a nova');
            captchaChave = depois;
            captchaMeuValor = '';
            captchaPalpite = '';
            setValor(c.inp, '');
            await espera(600);
            captchaLendo = false;
            await tentarResolverCaptcha(c);
            return;
        }
        evento('captcha: a imagem nao trocou, vou pedir outra');
        captchaLeiturasNaImagem = CAP_LEITURAS_POR_IMAGEM;
    } catch (e) {
        console.error('[ARC bot] captcha', e);
        evento('captcha: erro (' + ((e && e.message) || e) + ')');
        captchaFalhouNa = chaveAgora;
    } finally { captchaLendo = false; }
}

function bannerCaptcha(on) {
    const b = $('arcbot-cap');
    if (!b) return;
    b.classList.toggle('on', on);
    if (on) {
        painel.classList.remove('min');
        document.title = '⚠ CAPTCHA — ARC bot';
    } else if (document.title && document.title.startsWith('⚠')) {
        document.title = TITULO_ORIG;
    }
}

function conferirCaptcha() {
    CAP_MAX_TENT = Math.max(1, parseInt(cfg.capTent, 10) || 6);
    CAP_MAX_TROCAS = Math.max(0, parseInt(cfg.capTrocas, 10) || 8);
    if (!pode('cap-busca', captchaDesde ? 1200 : 1000)) return !!captchaDesde;
    const c = acharJanelaCaptcha();
    if (!c) {
        if (captchaDesde) {
            if (captchaPrep && captchaMeuValor && Date.now() - captchaEnvieiEm < 20000) {
                aprender(captchaPrep, captchaMeuValor);
            }
            captchaDesde = 0; captchaAvisado = 0;
            zerarCaptcha();
            bannerCaptcha(false);
            evento('captcha resolvido: voltando ao normal');
        }
        return false;
    }
    const agora = Date.now();
    if (!captchaDesde) {
        captchaDesde = agora;
        zerarCaptcha();
        evento('CAPTCHA na tela: bot pausado');
        bannerCaptcha(true);
        avisar('ARC: CAPTCHA!', 'Vou tentar resolver sozinho. Se falhar, abra o jogo.', 'rotating_light', 5, true);
        captchaAvisado = agora;
    }
    const atual = c.img.currentSrc || c.img.src || '';
    if (captchaChave && atual && atual !== captchaChave) {
        captchaChave = atual;
        captchaTent = 0;
        captchaFalhouNa = '';
        captchaLeiturasNaImagem = 0;
        captchaErroVisto = 0;
        if ((c.inp.value || '').trim() === captchaMeuValor) setValor(c.inp, '');
        captchaMeuValor = '';
        captchaPalpite = '';
        if (pode('log-trocou', 2500)) evento('captcha: a imagem trocou, contador zerado e lendo a nova');
    }
    if (!captchaErroVisto && CAP_ERRO.test(txtV(c.jan))) {
        captchaErroVisto = agora;
        if (pode('log-erro', 3000)) evento('captcha: o jogo reclamou da resposta, vou pedir outra imagem');
    }
    if (captchaMeuValor && captchaTent >= 1 && captchaTent < CAP_MAX_TENT &&
        agora - captchaUltima > 5000 && (c.inp.value || '').trim() === captchaMeuValor) {
        setValor(c.inp, '');
        captchaMeuValor = '';
        evento('captcha: nao passou, limpei o campo');
    }
    if (agora - captchaAvisado > 30000) {
        captchaAvisado = agora;
        const restam = CAP_MAX_TENT - captchaTent;
        avisar('ARC: CAPTCHA! bot pausado', restam > 0
            ? 'Tentando resolver sozinho (' + captchaTent + '/' + CAP_MAX_TENT + '). Abra o jogo se falhar.'
            : 'Tentei ' + CAP_MAX_TENT + 'x e nao passou. Abra o jogo e resolva.', 'rotating_light', 5, true);
    }
    tentarResolverCaptcha(c);
    return true;
}

carregarModelos();
ligarBotaoApagar();
setInterval(ligarBotaoApagar, 4000);
    }
    
    // ===================== ESTADO DA SESSÃO =====================
    const eventos = [];
    let ultimoEvento = '', statusDesde = Date.now();
    let comprando = false, bancaVista = '–';
    const pulados = new Set();
    const cac = { ativa: false, dif: '', onda: 0, naoLiberada: {}, tetoAte: 0 };

    function relNovo() {
        return {
            inicio: Date.now(),
            chefes: [], premios: [], lotes: 0, ouro: 0,
            pocoes: { vida: 0, mana: 0, resistencia: 0 },
            vendas: { leilao: 0, ferreiro: 0, lista: [] },
        };
    }
    let rel = relNovo();
    try { const r = JSON.parse(localStorage.getItem('arcBotRel') || 'null'); if (r && r.inicio) rel = r; } catch (e) {}
    function salvarRel() { try { localStorage.setItem('arcBotRel', JSON.stringify(rel)); } catch (e) {} }

    // ===================== PAINEL =====================
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const hora = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const num = (n) => Number(n || 0).toLocaleString('pt-BR');
    const estilo = document.createElement('style');
    estilo.textContent = `
#arcbot{position:fixed;left:12px;bottom:12px;z-index:2147483647;width:340px;font:12px/1.45 "Segoe UI",Roboto,Arial,sans-serif;color:#e9e4d8;
 background:linear-gradient(180deg,rgba(28,26,34,.97),rgba(17,16,22,.97));border:1px solid rgba(214,174,90,.45);border-radius:14px;
 box-shadow:0 10px 30px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.04);user-select:none;overflow:hidden}
#arcbot *{box-sizing:border-box}
#arcbot .cab{display:flex;align-items:center;gap:8px;padding:10px 12px;cursor:move;background:linear-gradient(90deg,rgba(214,174,90,.18),transparent)}
#arcbot .logo{width:26px;height:26px;border-radius:8px;display:grid;place-items:center;background:#2a2418;border:1px solid rgba(214,174,90,.5);font-size:14px}
#arcbot .tit{font-weight:700;color:#f1d48b;letter-spacing:.2px}#arcbot .ver{font-size:10px;opacity:.5;margin-left:2px}
#arcbot .sp{flex:1}
#arcbot .ib{all:unset;cursor:pointer;width:24px;height:24px;display:grid;place-items:center;border-radius:7px;color:#cfc7b4;font-size:13px}
#arcbot .ib:hover{background:rgba(255,255,255,.08)}
#arcbot .mestre{all:unset;cursor:pointer;font-weight:700;font-size:11px;padding:4px 10px;border-radius:999px;letter-spacing:.4px}
#arcbot .mestre.on{background:#1f7a3f;color:#fff;box-shadow:0 0 0 1px #2fa35a inset}
#arcbot .mestre.off{background:#5a2323;color:#ffd9d9;box-shadow:0 0 0 1px #8a3434 inset}
#arcbot .corpo{padding:0 12px 12px}
#arcbot .cap{display:none;align-items:center;gap:6px;padding:7px 10px;margin-bottom:8px;border-radius:10px;background:rgba(255,107,90,.18);border:1px solid rgba(255,107,90,.55);color:#ffd9d3;font-weight:600;font-size:11px}
#arcbot .cap.on{display:flex}
#arcbot .st{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.04);margin-bottom:8px}
#arcbot .dot{width:8px;height:8px;border-radius:50%;flex:none;background:#777}
#arcbot .dot.luta{background:#ff6b5a;box-shadow:0 0 8px #ff6b5a}#arcbot .dot.ok{background:#4cd07d;box-shadow:0 0 8px #4cd07d}#arcbot .dot.job{background:#f2c14e;box-shadow:0 0 8px #f2c14e}
#arcbot .st b{font-weight:600}
#arcbot .cards{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px}
#arcbot .card{background:rgba(255,255,255,.04);border-radius:10px;padding:6px 4px;text-align:center}
#arcbot .card b{display:block;font-size:15px;color:#f1d48b}#arcbot .card i{font-style:normal;font-size:10px;opacity:.6}
#arcbot .abas{display:flex;gap:4px;margin-bottom:8px;background:rgba(255,255,255,.04);padding:3px;border-radius:10px}
#arcbot .aba{all:unset;flex:1;text-align:center;cursor:pointer;padding:5px 0;border-radius:8px;font-size:11px;opacity:.7}
#arcbot .aba.on{background:rgba(214,174,90,.22);opacity:1;color:#f6e2ad}
#arcbot .pag{display:none;max-height:300px;overflow:auto;padding-right:2px}#arcbot .pag.on{display:block}
#arcbot .lin{display:flex;justify-content:space-between;gap:8px;padding:5px 2px;border-bottom:1px solid rgba(255,255,255,.05)}
#arcbot .lin span:first-child{opacity:.6}
#arcbot .tg{display:flex;align-items:center;justify-content:space-between;padding:6px 2px;border-bottom:1px solid rgba(255,255,255,.05);cursor:pointer}
#arcbot .tg small{display:block;opacity:.5;font-size:10px}
#arcbot .sw{width:34px;height:18px;border-radius:999px;background:#3a3742;position:relative;flex:none;transition:.15s}
#arcbot .sw:after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#bbb;transition:.15s}
#arcbot .sw.on{background:#2e8b57}#arcbot .sw.on:after{left:18px;background:#fff}
#arcbot .fld{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 2px}
#arcbot .fld span{opacity:.7}
#arcbot input,#arcbot select{background:#23212b;border:1px solid #3d3a47;color:#eee;border-radius:7px;padding:3px 6px;font:inherit;width:110px}
#arcbot input:focus,#arcbot select:focus{outline:1px solid #d6ae5a}
#arcbot .sec{margin:8px 0 4px;font-size:10px;letter-spacing:.8px;text-transform:uppercase;color:#d6ae5a;opacity:.85}
#arcbot .bt{all:unset;cursor:pointer;padding:5px 10px;border-radius:8px;background:rgba(214,174,90,.2);color:#f6e2ad;font-size:11px;text-align:center}
#arcbot .bt:hover{background:rgba(214,174,90,.32)}#arcbot .bt.sec{background:rgba(255,255,255,.07);color:#ddd}
#arcbot .exc{display:flex;align-items:center;justify-content:space-between;padding:4px 8px;margin:3px 0;border-radius:8px;background:rgba(255,255,255,.05)}
#arcbot .exc .x{all:unset;cursor:pointer;opacity:.6;padding:0 4px}#arcbot .exc .x:hover{opacity:1;color:#ff8a80}
#arcbot .add{display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:4px;margin-top:6px}#arcbot .add select{width:100%}
#arcbot .log div{padding:3px 2px;border-bottom:1px solid rgba(255,255,255,.04);font-size:11px}#arcbot .log em{font-style:normal;opacity:.45;margin-right:6px}
#arcbot table{width:100%;border-collapse:collapse;font-size:11px}#arcbot td{padding:3px 2px;border-bottom:1px solid rgba(255,255,255,.04)}
#arcbot.min .corpo{display:none}#arcbot.min{width:auto}
#arcbot ::-webkit-scrollbar{width:6px}#arcbot ::-webkit-scrollbar-thumb{background:#3d3a47;border-radius:3px}`;
    document.head.appendChild(estilo);

    const painel = document.createElement('div');
    painel.id = 'arcbot';
    painel.innerHTML = `
<div class="cab"><div class="logo">⚔</div><div><span class="tit">Bot de Chefes</span><span class="ver">v${VERSAO}</span></div><div class="sp"></div>
 <button class="mestre" id="arcbot-liga"></button><button class="ib" id="arcbot-min" title="Minimizar"><button class="bt sec" id="arcbot-cap-apagar">Apagar aprendizado do captcha</button>–</button></div>
<div class="corpo">
 <div class="cap" id="arcbot-cap">CAPTCHA na tela — resolva no jogo. O bot volta sozinho.</div>
 <div class="st"><span class="dot" id="arcbot-dot"></span><b id="arcbot-st">–</b></div>
 <div class="cards"><div class="card"><b id="c-ent">0</b><i>chefes</i></div><div class="card"><b id="c-pre">0</b><i>prêmios</i></div>
  <div class="card"><b id="c-anu">0</b><i>anunciados</i></div><div class="card"><b id="c-fer">0</b><i>no ferreiro</i></div></div>
 <div class="abas"><button class="aba on" data-p="inicio">Início</button><button class="aba" data-p="func">Funções</button><button class="aba" data-p="venda">Vendas</button><button class="aba" data-p="ajus">Ajustes</button><button class="aba" data-p="rel">Relatório</button></div>
 <div class="pag on" data-p="inicio">
  <div class="lin"><span>Caçada</span><span id="l-cac">–</span></div>
  <div class="lin"><span>Poções (vida/mana/resist.)</span><span id="l-pot">–</span></div>
  <div class="lin"><span>Mochila</span><span id="l-moc">–</span></div>
  <div class="lin"><span>Banca no Valtor</span><span id="l-banca">–</span></div>
  <div class="sec">Últimos eventos</div><div class="log" id="arcbot-log"></div>
 </div>
 <div class="pag" data-p="func" id="arcbot-func"></div>
 <div class="pag" data-p="venda">
  <div class="sec">Preço</div>
  <div class="fld"><span>Abaixo da média do mercado (%)</span><input type="number" min="0" max="50" data-cfg="descontoMercado"></div>
  <div class="sec">Sem ninguém vendendo (tabela, em ouro)</div>
  <div class="fld"><span>Categoria B · Raro/Épico</span><input type="number" data-cfg="precoB"></div>
  <div class="fld"><span>Categoria B · Lendário</span><input type="number" data-cfg="precoBLend"></div>
  <div class="fld"><span>Categoria A · Raro/Épico</span><input type="number" data-cfg="precoA"></div>
  <div class="fld"><span>Categoria A · Lendário</span><input type="number" data-cfg="precoALend"></div>
  <div class="fld"><span>Vender a cada (min)</span><input type="number" min="3" data-cfg="vendaIntervalo"></div>
  <div class="sec">Exceções — nunca vender</div><div id="arcbot-exc"></div>
  <div class="add"><select id="ex-cl"></select><select id="ex-cat"><option value="">Cat. A ou B</option><option value="A">Categoria A</option><option value="B">Categoria B</option></select>
   <select id="ex-rar"><option value="">Qualquer rar.</option><option value="RARO">Raro</option><option value="ÉPICO">Épico</option><option value="LENDÁRIO">Lendário</option></select><button class="bt" id="ex-add">+</button></div>
  <div style="margin-top:8px;display:flex;gap:6px"><button class="bt" id="arcbot-vender">Vender agora</button></div>
 </div>
 <div class="pag" data-p="ajus">
  <div class="sec">Caçada</div>
  <div class="fld"><span>Dificuldade</span><select id="arcbot-dif"><option value="0">Mais alta (auto)</option><option value="1">Normal</option><option value="2">Veterano</option><option value="3">Elite</option><option value="4">Pesadelo</option><option value="5">Calamidade</option><option value="6">Apocalipse</option></select></div>
  <div class="sec">Poções (abaixo de %)</div>
  <div class="fld"><span>Vida</span><input type="number" min="0" max="100" data-cfg="hp"></div>
  <div class="fld"><span>Mana</span><input type="number" min="0" max="100" data-cfg="mp"></div>
  <div class="fld"><span>Resistência</span><input type="number" min="0" max="100" data-cfg="res"></div>
  <div class="sec">Teclas</div>
  <div class="fld"><span>Buffs</span><input type="text" data-cfg="buffs"></div>
  <div class="fld"><span>Habilidades</span><input type="text" data-cfg="skills"></div>
  <div class="sec">Celular (ntfy)</div>
  <div class="fld"><span>Tópico</span><input type="text" data-cfg="ntfy" placeholder="vazio = sem aviso"></div>
  <div class="fld"><span>Avisar raridades</span><input type="text" data-cfg="avisarRaridades"></div>
  <div class="fld"><span>Mochila acima de (%)</span><input type="number" min="0" max="100" data-cfg="mochilaAviso"></div>
  <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap"><button class="bt sec" id="arcbot-teste">Testar aviso no celular</button><button class="bt sec" id="arcbot-cap-teste">Testar leitura de captcha</button><button class="bt sec" id="arcbot-cap-ver">Ver imagem do OCR</button></div>
 </div>
 <div class="pag" data-p="rel" id="arcbot-relbox"></div>
</div>`;
    document.body.appendChild(painel);
    const $ = (id) => painel.querySelector('#' + id);
    const elLiga = $('arcbot-liga'), elSt = $('arcbot-st'), elRel = $('arcbot-relbox');

    function status(msg) {
        if (elSt.textContent !== msg) statusDesde = Date.now();
        elSt.textContent = msg;
        const d = $('arcbot-dot');
        d.className = 'dot ' + (/lutando|na arena|entrando/.test(msg) ? 'luta' : /vendendo|caçada|ovos|comprando|poções|captcha/.test(msg) ? 'job' : cfg.ligado ? 'ok' : '');
    }

    function evento(msg) {
        ultimoEvento = msg;
        eventos.unshift({ t: Date.now(), msg });
        if (eventos.length > 30) eventos.pop();
        try {
            const cap = JSON.parse(localStorage.getItem('arcBotLogCap') || '[]');
            cap.push(new Date().toISOString().slice(11, 19) + ' ' + msg);
            localStorage.setItem('arcBotLogCap', JSON.stringify(cap.slice(-120)));
        } catch (e) {}
        desenharLog();
    }

    function desenharLog() {
        const box = $('arcbot-log');
        if (!box) return;
        box.innerHTML = eventos.slice(0, 10).map((e) => `<div><em>${hora(e.t)}</em>${esc(e.msg)}</div>`).join('') ||
            '<div style="opacity:.5">nada ainda</div>';
    }

    // ===================== FUNÇÕES =====================
    const FUNCOES = [
        ['entrarChefes', 'Entrar nos chefes favoritos', 'abre a lista e entra assim que nascer'],
        ['usarSkills', 'Usar buffs e habilidades', 'na arena, assim que saem da recarga'],
        ['usarPocoes', 'Tomar poções', 'vida, mana e resistência'],
        ['comprarPocoes', 'Comprar poções no Magnus', 'repõe abaixo de 50, até 500'],
        ['cacada', 'Manter a Caçada ligada', 'religa se cair e sobe a dificuldade'],
        ['ovos', 'Chocar ovos (Fox)', 'a cada 5 min, fora do chefe'],
        ['vendaLeilao', 'Anunciar no Valtor', 'Raro/Épico/Lendário · Categoria A e B · por ouro'],
        ['vendaFerreiro', 'Vender comuns no Ferreiro', 'equipamentos verdes'],
        ['avisos', 'Avisos no celular (ntfy)', 'drops, mochila cheia, recarga, CAPTCHA'],
        ['captchaAuto', 'Resolver captcha por OCR', 'lê a figura direto da tela; 6 tentativas e depois chama você'],
    ];

    function desenharFuncoes() {
        $('arcbot-func').innerHTML = FUNCOES.map(([k, t, s]) =>
            `<div class="tg" data-k="${k}"><div>${t}<small>${s}</small></div><div class="sw ${cfg[k] ? 'on' : ''}"></div></div>`).join('');
    }
    $('arcbot-func').addEventListener('click', (e) => {
        const tg = e.target.closest('.tg');
        if (!tg) return;
        const k = tg.dataset.k;
        cfg[k] = !cfg[k];
        salvar();
        desenharFuncoes();
        evento(`${FUNCOES.find((f) => f[0] === k)[1]}: ${cfg[k] ? 'ligado' : 'desligado'}`);
    });

    // ===================== CAMPOS =====================
    painel.querySelectorAll('[data-cfg]').forEach((inp) => {
        const k = inp.dataset.cfg;
        inp.value = cfg[k] == null ? '' : cfg[k];
        inp.addEventListener('change', () => {
            if (inp.type === 'number') {
                const v = parseFloat(inp.value);
                if (!isNaN(v)) cfg[k] = v;
                inp.value = cfg[k];
            } else if (/buffs|skills|avisarRaridades/.test(k)) {
                cfg[k] = inp.value.toUpperCase().replace(/\s/g, '');
                inp.value = cfg[k];
            } else {
                cfg[k] = inp.value.trim().replace(/^https?:\/\/ntfy\.sh\//i, '');
                inp.value = cfg[k];
            }
            salvar();
        });
        inp.addEventListener('keydown', (e) => e.stopPropagation(), true);
    });

    $('arcbot-dif').value = String(cfg.cacadaDif || 0);
    $('arcbot-dif').addEventListener('change', (e) => {
        cfg.cacadaDif = +e.target.value;
        salvar();
        cac.naoLiberada = {};
        cac.tetoAte = 0;
        ultimo['cacada'] = 0;
        evento('Caçada: ' + (cfg.cacadaDif ? DIFS_CAC[cfg.cacadaDif - 1] : 'mais alta (auto)'));
    });
    $('arcbot-dif').addEventListener('keydown', (e) => e.stopPropagation(), true);

    $('arcbot-teste').addEventListener('click', () => {
        if (!cfg.ntfy) { evento('defina o tópico do ntfy primeiro'); return; }
        avisar('ARC: teste do bot', 'Se chegou no celular, os avisos estão funcionando.', 'white_check_mark', 3, true);
        evento('aviso de teste enviado');
    });

    $('arcbot-cap-teste').addEventListener('click', async () => {
        const c = acharJanelaCaptcha();
        if (!c) { evento('captcha: nenhuma janela de captcha na tela agora'); return; }
        evento('captcha: teste manual pedido pelo painel');
        await tentarResolverCaptcha(c, true);
    });

    $('arcbot-cap-ver').addEventListener('click', async () => {
        const d = localStorage.getItem('arcBotCapImg');
        if (!d) { evento('captcha: nenhuma imagem guardada ainda'); return; }
        const blob = await fetch(d).then((r) => r.blob());
        window.open(URL.createObjectURL(blob), '_blank');
    });

    // ===================== EXCEÇÕES =====================
    $('ex-cl').innerHTML = '<option value="">Qualquer classe</option>' +
        Object.entries(CLASSES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
    const descExc = (r) => `${r.classe ? CLASSES[r.classe] : 'Qualquer classe'} · ${r.cat ? 'Categoria ' + r.cat : 'Cat. A ou B'} · ${r.rar ? RAR_NOME[r.rar] : 'qualquer raridade'}`;

    function desenharExc() {
        $('arcbot-exc').innerHTML = (cfg.excecoes || []).map((r, i) =>
            `<div class="exc"><span>${esc(descExc(r))}</span><button class="x" data-i="${i}" title="remover">✕</button></div>`).join('') ||
            '<div style="opacity:.5;padding:4px 2px">nenhuma — tudo que se encaixa é vendido</div>';
    }
    $('arcbot-exc').addEventListener('click', (e) => {
        const b = e.target.closest('.x');
        if (!b) return;
        cfg.excecoes.splice(+b.dataset.i, 1);
        salvar();
        desenharExc();
        pulados.clear();
    });
    $('ex-add').addEventListener('click', () => {
        const r = { classe: $('ex-cl').value, cat: $('ex-cat').value, rar: $('ex-rar').value };
        if (!r.classe && !r.cat && !r.rar && !confirm('Essa exceção bloqueia TODAS as vendas no Valtor. Continuar?')) return;
        cfg.excecoes = cfg.excecoes || [];
        cfg.excecoes.push(r);
        salvar();
        desenharExc();
    });

    $('arcbot-vender').addEventListener('click', () => {
        if (comprando) { evento('já estou ocupado; tento já já'); return; }
        if (chefeChamando()) { evento('tem chefe agora; vendo depois'); return; }
        pulados.clear();
        ultimo['vendas'] = Date.now();
        rodarVendas();
    });

    // ===================== ABAS, MINIMIZAR, ARRASTAR =====================
    painel.querySelector('.abas').addEventListener('click', (e) => {
        const a = e.target.closest('.aba');
        if (!a) return;
        painel.querySelectorAll('.aba').forEach((x) => x.classList.toggle('on', x === a));
        painel.querySelectorAll('.pag').forEach((x) => x.classList.toggle('on', x.dataset.p === a.dataset.p));
        if (a.dataset.p === 'rel') desenharRelatorio();
    });
    $('arcbot-min').addEventListener('click', () => {
        painel.classList.toggle('min');
        localStorage.setItem('arcBotMin', painel.classList.contains('min') ? '1' : '');
    });
    if (localStorage.getItem('arcBotMin')) painel.classList.add('min');

    (() => {
        const cab = painel.querySelector('.cab');
        let dx = 0, dy = 0, arr = false;
        try {
            const pos = JSON.parse(localStorage.getItem('arcBotPos') || 'null');
            if (pos) Object.assign(painel.style, { left: pos.l + 'px', top: pos.t + 'px', bottom: 'auto' });
        } catch (e) {}
        cab.addEventListener('mousedown', (e) => {
            if (e.target.closest('button')) return;
            arr = true;
            const r = painel.getBoundingClientRect();
            dx = e.clientX - r.left;
            dy = e.clientY - r.top;
            e.preventDefault();
        });
        document.addEventListener('mousemove', (e) => {
            if (!arr) return;
            painel.style.left = Math.max(0, e.clientX - dx) + 'px';
            painel.style.top = Math.max(0, e.clientY - dy) + 'px';
            painel.style.bottom = 'auto';
        });
        document.addEventListener('mouseup', () => {
            if (!arr) return;
            arr = false;
            const r = painel.getBoundingClientRect();
            localStorage.setItem('arcBotPos', JSON.stringify({ l: r.left, t: r.top }));
        });
    })();

    // ===================== RELATÓRIO =====================
    function desenharRelatorio() {
        const dur = Math.max(1, Math.round((Date.now() - rel.inicio) / 60000));
        const ch = rel.chefes || [];
        const comDano = ch.filter((c) => c.pct > 0);
        const media = comDano.length ? (comDano.reduce((a, c) => a + c.pct, 0) / comDano.length).toFixed(1) : '–';
        const primeiro = ch.filter((c) => c.pos === 1).length;
        const porRar = {};
        (rel.premios || []).forEach((p) => { porRar[p.rar || '?'] = (porRar[p.rar || '?'] || 0) + 1; });
        const rars = RARIDADES.filter((r) => porRar[r]).map((r) => `${porRar[r]} ${r.toLowerCase()}`).join(' · ') || 'nenhum ainda';
        const linhas = ch.slice(-10).reverse().map((c) =>
            `<tr><td>${hora(c.hora)}</td><td>${esc(c.nome)}</td><td style="text-align:right">${c.pct ? c.pct.toFixed(1) + '%' : '–'}</td>` +
            `<td style="text-align:center">${c.pos ? c.pos + 'º' : '–'}</td><td>${c.premio ? esc(c.premio) : '<span style="opacity:.5">–</span>'}</td></tr>`).join('');
        const vendas = ((rel.vendas && rel.vendas.lista) || []).slice(-8).reverse().map((v) =>
            `<tr><td>${hora(v.hora)}</td><td>${esc(v.nome)}</td><td>${esc((RAR_NOME[v.rar] || v.rar) + ' ' + v.cat)}</td><td style="text-align:right">${num(v.preco)}</td></tr>`).join('');
        elRel.innerHTML =
            `<div class="lin"><span>Sessão</span><span>desde ${hora(rel.inicio)} (${dur} min)</span></div>` +
            `<div class="lin"><span>Chefes</span><span>${ch.length} · dano médio ${media}% · ${primeiro}x em 1º</span></div>` +
            `<div class="lin"><span>Prêmios</span><span>${(rel.premios || []).length} (${rars})</span></div>` +
            `<div class="lin"><span>Poções usadas</span><span>${num(rel.pocoes.vida)} / ${num(rel.pocoes.mana)} / ${num(rel.pocoes.resistencia)}</span></div>` +
            `<div class="lin"><span>Compras no Magnus</span><span>${rel.lotes} lote(s) · ${num(rel.ouro)} ouro</span></div>` +
            `<div class="lin"><span>Vendas</span><span>${rel.vendas.leilao} no Valtor · ${rel.vendas.ferreiro} no Ferreiro</span></div>` +
            (linhas ? `<div class="sec">Últimos chefes</div><table>${linhas}</table>` : '') +
            (vendas ? `<div class="sec">Últimos anúncios</div><table>${vendas}</table>` : '') +
            `<div style="margin-top:8px"><button class="bt sec" id="arcbot-zerar">Zerar relatório</button></div>`;
        const z = elRel.querySelector('#arcbot-zerar');
        if (z) z.onclick = () => {
            if (!confirm('Zerar o relatório da sessão?')) return;
            rel = relNovo();
            salvarRel();
            desenharRelatorio();
        };
    }
    setInterval(() => {
        if (elRel && elRel.classList.contains('on')) desenharRelatorio();
        salvarRel();
    }, 5000);

    // ===================== AJUDANTES DO JOGO =====================
    function acharBotao(raiz, re) {
        const alvos = (raiz || document).querySelectorAll('button, a, [role="button"], .btn, .rtp-bt');
        for (const el of alvos) {
            if (!visivel(el)) continue;
            const t = txtV(el);
            if (t.length < 40 && re.test(t)) return el;
        }
        return null;
    }

    function mapaDoJogo() {   // nome do mapa atual no quadro do jogo (ex.: "praca", "chefe_skarthis")
        for (const f of document.querySelectorAll('iframe')) {
            try { const m = f.contentWindow.VT_MAPA; if (m && m.nome && !f.classList.contains('vt-caca-ifr')) return String(m.nome); } catch (e) {}
        }
        return '';
    }
    function naArena() {
        if (/^chefe/i.test(mapaDoJogo())) return true;
        // interface nova: na arena do chefe aparece o chefe no mapa (.pz-boss) e o botão "Sair da arena"
        if (Array.from(document.querySelectorAll('.scene-world .pz-boss, .wb-hud-exit')).some(visivel)) return true;
        return !!document.querySelector('.rtp-arena, .arena-pvp, [class*="arena"][class*="combate"]') ||
            !!acharBotao(document, /^fugir$/i);
    }

    function emCombate() {
        if (naArena()) return true;
        return !!document.querySelector('.rtp-combate, [class*="combate"][class*="on"]');
    }

    function janelaChefes() {
        const nova = document.querySelector('.wb-abox');   // janela "Combate ao Chefe" da interface nova
        if (nova && visivel(nova)) return nova;
        for (const el of document.querySelectorAll('body *')) {
            if (el.children.length > 4) continue;
            const t = txtV(el);
            if (t.length > 80) continue;
            if (!/Combate ao Chefe/i.test(t)) continue;
            if (!visivel(el)) continue;
            for (let j = el; j && j !== document.body; j = j.parentElement) {
                if (j.querySelector('.rtp-chefe, [class*="chefe"]')) return j;
            }
        }
        return null;
    }

    function chefeChamando() {
        const j = janelaChefes();
        if (!j) return false;
        const nasceu = Array.from(j.querySelectorAll('*')).some((e) =>
            e.children.length === 0 && visivel(e) && /nasceu/i.test(txtV(e)));
        return nasceu || !!naArena();
    }

    function vivoNaArena() {
        const hp = pctBarra('.rpv-bar.rpv-hp');
        return hp === null || hp > 0;
    }

    // ===================== HABILIDADES =====================
    async function usarSkills() {
        if (!cfg.usarSkills || !naArena() || !pode('skills', 400)) return;
        for (const ch of (cfg.buffs || '')) {
            if (!/[0-9a-z]/i.test(ch)) continue;
            if (!pode('buff-' + ch, 60000)) continue;
            apertar(ch);
            await espera(120);
        }
        for (const ch of (cfg.skills || '')) {
            if (!/[0-9a-z]/i.test(ch)) continue;
            if (!pode('skill-' + ch, 2500)) continue;
            apertar(ch);
            await espera(120);
        }
    }

    // ===================== POÇÕES =====================
    async function usarPocoes() {
        if (!cfg.usarPocoes || !emCombate() || !pode('pocoes', 500)) return;
        for (const p of POCOES) {
            const el = document.querySelector(p.sel);
            if (!el) continue;
            const pct = pctBarra(p.barra);
            const alvo = cfg[p.id === 'resistencia' ? 'res' : p.id === 'mana' ? 'mp' : 'hp'];
            if (pct === null || pct > alvo) continue;
            if (qtdNaBarra(p.qtd) <= 0) continue;
            if (!pode('pocao-' + p.id, 1200)) continue;
            clicar(el);
            rel.pocoes[p.id] = (rel.pocoes[p.id] || 0) + 1;
        }
    }

    // ===================== NPCs (interface nova) =====================
    // o jogo deixa o herói ir até um NPC da Praça (VT_MP.npcIr) e a janela dele abre sozinha
    function jogoFrame() {
        for (const f of document.querySelectorAll('iframe')) {
            try {
                const w = f.contentWindow;
                if (w && w.VT_MP && w.VT_MAPA && Array.isArray(w.VT_MAPA.npcs) && w.VT_MAPA.npcs.length) return w;
            } catch (e) {}
        }
        return null;
    }
    async function abrirNpc(npc, painelId) {
        const ja = document.getElementById(painelId);
        if (ja && visivel(ja)) return ja;
        const w = jogoFrame();
        if (!w) return null;                     // fora da Praça
        let ok = false;
        try { ok = w.VT_MP.npcIr(npc); } catch (e) {}
        if (!ok) return null;
        for (let i = 0; i < 40; i++) {           // até 20 s andando
            await espera(500);
            const p = document.getElementById(painelId);
            if (p && visivel(p)) return p;
        }
        return null;
    }
    function fecharJanelaNpc() {
        const x = Array.from(document.querySelectorAll('.up-city-close')).find(visivel);
        if (x) clicar(x);
    }
    function botaoTexto(raiz, re, sel) {
        return Array.from((raiz || document).querySelectorAll(sel || 'button')).find((b) => visivel(b) && re.test(txtV(b))) || null;
    }
    function numK(s) {   // "5.359" -> 5359 ; "25.0k" -> 25000
        const m = String(s || '').match(/([\d.,]+)\s*(k|mil)?/i);
        if (!m) return NaN;
        if (m[2]) return Math.round(parseFloat(m[1].replace(',', '.')) * 1000);
        return parseInt(m[1].replace(/[.,]/g, ''), 10);
    }
    async function confirmarSeTiver() {
        const sim = botaoTexto(document, /^(✔\s*)?sim|confirmar|^ok$/i, 'button.btn-gold, button.btn-primary');
        if (sim && !painel.contains(sim)) { clicar(sim); await espera(600); return true; }
        return false;
    }

    // ===================== COMPRA DE POÇÕES (Magnus) =====================
    async function comprarPocoes() {
        if (!cfg.comprarPocoes || comprando || emCombate() || !pode('compra', 60000)) return;
        const faltando = POCOES.filter((p) => { const q = qtdNaBarra(p.qtd); return !isNaN(q) && q < 50; });
        if (!faltando.length) return;
        comprando = true;
        status('comprando poções');
        try {
            const loja = await abrirNpc('loja', 'panelLoja');
            if (!loja) { evento('compra: não consegui abrir o Magnus'); return; }
            const aba = botaoTexto(loja, /^Poções$/i);
            if (aba && !aba.classList.contains('on')) { clicar(aba); await espera(600); }
            for (const p of faltando) {
                const linha = Array.from(loja.querySelectorAll('.lj2-row')).find((r) => visivel(r) && new RegExp('Poção de ' + p.nome, 'i').test(txtV(r)));
                if (!linha) continue;
                clicar(linha);
                await espera(400);
                const q = qtdNaBarra(p.qtd);
                const quero = Math.max(1, 500 - (isNaN(q) ? 0 : q));
                const campo = Array.from(loja.querySelectorAll('input')).find((i) => visivel(i) && !i.classList.contains('lj2-busca'));
                const comprar = loja.querySelector('.lj2-comprar');
                if (!campo || !comprar) continue;
                setValor(campo, String(quero));
                await espera(300);
                clicar(comprar);
                await espera(1000);
                await confirmarSeTiver();
                rel.lotes++;
                evento(`comprei ${quero} poções de ${p.nome}`);
            }
        } catch (e) {
            evento('compra: ' + e.message);
        } finally {
            fecharJanelaNpc();
            comprando = false;
        }
    }

    // ===================== CAÇADA =====================
    function painelDificuldade() {
        return Array.from(document.querySelectorAll('.up-panel-hunt')).find((e) => visivel(e) && e.querySelector('.mini-node')) || null;
    }
    function dificuldadeAtual() {
        const n = document.querySelector('.up-city-overlay .up-panel-hunt .mini-node.selected');
        return n ? txtV(n) : '';
    }
    async function manterCacada() {
        if (!cfg.cacada || comprando || emCombate() || !pode('cacada', 8000)) return;
        const alvo = cfg.cacadaDif ? DIFS_CAC[cfg.cacadaDif - 1] : '';
        cac.dif = dificuldadeAtual() || cac.dif;
        // a caçada roda na janelinha lateral (iframe .vt-caca-ifr); se ela está aberta, está ligada
        const ifrCac = document.querySelector('.vt-caca-ifr');
        if (ifrCac && visivel(ifrCac)) {
            cac.ativa = true;
            const m = txtV(document.querySelector('.char-hud .hud-arena')).match(/onda\s*(\d+)/i);
            if (m) cac.onda = +m[1];
            return;
        }
        cac.ativa = false;
        comprando = true;
        try {
            let painelDif = painelDificuldade();
            const deNovo = document.getElementById('btnHuntAgain');
            // 1) resumo "Caçada encerrada": "Caçar de novo" repete a dificuldade; para trocar, "Voltar ao mapa"
            if (!painelDif && deNovo && visivel(deNovo)) {
                if (!alvo || cac.dif === alvo) {
                    clicar(deNovo);
                    evento('caçada religada' + (cac.dif ? ' (' + cac.dif + ')' : ''));
                    return;
                }
                const voltar = document.getElementById('btnBackMap');
                if (voltar && visivel(voltar)) { clicar(voltar); await espera(1500); }
                painelDif = painelDificuldade();
            }
            // 2) senão, abre pelo Menu > Caçada
            if (!painelDif) {
                const menu = Array.from(document.querySelectorAll('.rtp-menu')).find(visivel);
                if (menu) { clicar(menu); await espera(700); }
                const item = Array.from(document.querySelectorAll('.rtp-it.is-menu[data-k="cacada"]')).find(visivel);
                if (item) { clicar(item); await espera(1200); }
                painelDif = painelDificuldade();
                if (!painelDif) {
                    if (menu && Array.from(document.querySelectorAll('.rtp-it.is-menu')).some(visivel)) clicar(menu);
                    if (pode('aviso-cacada', 300000)) evento('caçada parada e não achei onde religar');
                    return;
                }
            }
            // 3) escolhe a dificuldade e caça
            if (alvo) {
                const no = Array.from(painelDif.querySelectorAll('.mini-node')).find((n) => txtV(n) === alvo);
                if (no && !no.classList.contains('selected')) { clicar(no); await espera(500); }
                else if (!no) evento('caçada: não achei a dificuldade ' + alvo);
            }
            const cacar = painelDif.querySelector('.btn-primary') || botaoTexto(painelDif, /^Caçar$/i);
            if (!cacar) return;
            clicar(cacar);
            await espera(1500);
            cac.dif = dificuldadeAtual();
            evento('caçada ligada' + (cac.dif ? ' em ' + cac.dif : ''));
        } catch (e) {
            evento('caçada: ' + e.message);
        } finally {
            comprando = false;
        }
    }

    // ===================== OVOS (Fox) =====================
    async function chocarOvos() {
        if (!cfg.ovos || comprando || emCombate() || !pode('ovos', 300000)) return;
        comprando = true;
        try {
            const est = await abrirNpc('fox', 'panelEstabulo');
            if (!est) { evento('ovos: não consegui abrir o Fox'); return; }
            const aba = botaoTexto(est, /Chocar/i, '.rst-aba');
            if (aba && !aba.classList.contains('is-on')) { clicar(aba); await espera(700); }
            let nasceram = 0, colocados = 0;
            for (let i = 0; i < 8; i++) {
                if (!botaoTexto(est, /^Chocar!$/)) break;
                const todos = botaoTexto(est, /Chocar os prontos/i);
                if (!todos) break;
                clicar(todos);
                await espera(1200);
                const ok = botaoTexto(document, /^Ok$/i, 'button.btn-gold');
                if (ok) { clicar(ok); await espera(600); }
                nasceram++;
            }
            for (let i = 0; i < 8; i++) {
                const vaga = Array.from(est.querySelectorAll('button.rmk-bt-sec')).find((b) => visivel(b) && /Colocar ovo/i.test(txtV(b)));
                const colocar = Array.from(est.querySelectorAll('button.rmk-bt-ouro')).find((b) => visivel(b) && /Colocar ovo/i.test(txtV(b)));
                if (!vaga || !colocar) break;
                clicar(colocar);
                await espera(800);
                colocados++;
            }
            if (nasceram || colocados) evento(`ovos: ${nasceram} chocado(s), ${colocados} colocado(s)`);
        } catch (e) {
            evento('ovos: ' + e.message);
        } finally {
            fecharJanelaNpc();
            comprando = false;
        }
    }

    // ===================== CHEFES =====================
    async function entrarNoChefe() {
        if (!cfg.entrarChefes || comprando || captchaDesde || !pode('chefe', 3000)) return;
        let j = janelaChefes(), abriAgora = false;
        if (!j) {
            // interface nova: a lista não abre sozinha; se o painel de chefes mostra um vivo, abre a lista
            const hud = document.querySelector('.hud-wboss');
            const abrir = hud && hud.querySelector('.wbx-row.alive') && hud.querySelector('.mg-open');
            if (!abrir || !pode('abrir-lista', 30000)) return;
            clicar(abrir);
            await espera(900);
            j = janelaChefes();
            if (!j) return;
            abriAgora = true;
        }
        const abas = j.querySelectorAll('.wb-tab, [role="tab"], .rtp-aba, .aba');
        for (const a of abas) {
            if (/favoritos/i.test(txtV(a))) {
                if (!/on|active|ativo/i.test(a.className)) { clicar(a); await espera(600); }
                break;
            }
        }
        const vivo = Array.from(j.querySelectorAll('.wb-row.alive .wb-join')).find(visivel) || acharBotao(j, /^entrar$/i);
        if (!vivo) {   // nenhum favorito vivo: fecha a lista que o bot mesmo abriu
            const x = abriAgora && (j.querySelector('.wb-x') || acharBotao(j, /^fechar$|^[✕×]$/i));
            if (x) clicar(x);
            return;
        }
        const card = vivo.closest('.wb-row, [class*="chefe"], li, .rtp-lista-item');
        const nomeEl = card && card.querySelector('.wb-name');
        const nome = nomeEl ? txtV(nomeEl).replace(/★/g, '').trim() : card ? txtV(card).split(' ')[0] : '?';
        clicar(vivo);
        rel.chefes.push({ hora: Date.now(), nome, pct: 0, pos: 0, premio: '' });
        evento('entrei no chefe ' + nome);
        await espera(1500);
        const fechar = acharBotao(j, /^fechar$|^[✕×]$/i);
        if (fechar) clicar(fechar);
    }

    // no chefe, liga o Automático (F) pra o herói ir atrás e atacar; desliga ao sair se fui eu que liguei
    let autoLigueiEu = false;
    function cuidarDoAutomatico() {
        const bt = document.querySelector('.rcb-auto');
        if (!bt) return;
        const ligado = bt.classList.contains('is-on');
        if (naArena()) {
            if (!ligado && pode('auto-on', 4000)) { clicar(bt); autoLigueiEu = true; evento('liguei o Automático (F) no chefe'); }
        } else if (autoLigueiEu && ligado && pode('auto-off', 4000)) {
            clicar(bt); autoLigueiEu = false; evento('desliguei o Automático ao sair do chefe');
        }
    }

    async function lutarNoChefe() {
        if (!naArena()) return;
        const vivo = vivoNaArena();
        if (!vivo) return;
        await usarSkills();
        await usarPocoes();
    }

    // ===================== VENDAS =====================
    function categoriaDoItem(nome) {
        if (/anel|colar|brinco|amuleto|orbe|varinha|relíquia|reliquia/i.test(nome)) return 'B';
        return 'A';
    }
    function raridadeDoItem(raiz) {
        for (const r of RARIDADE_NOMES) {
            if (raiz.querySelector('.' + r.cls)) return r.id;
            if (new RegExp(r.nome, 'i').test(txtV(raiz))) return r.id;
        }
        return null;
    }

    function ocupado() {
        return comprando || captchaDesde;
    }

    async function precificar(nome) {
        const linha = Array.from(document.querySelectorAll('tr, .rtp-mercado-linha, .linha-mercado'))
            .find((e) => visivel(e) && txtV(e).toLowerCase().includes(nome.toLowerCase()));
        if (!linha) return null;
        const nums = (txtV(linha).match(/\d[\d.]*/g) || []).map((n) => parseInt(n.replace(/\./g, ''), 10));
        const menores = nums.filter((n) => n > 0).sort((a, b) => a - b);
        if (!menores.length) return null;
        const base = menores[0];
        const desc = Math.max(0, Math.min(50, cfg.descontoMercado || 0));
        return Math.max(1, Math.floor(base * (1 - desc / 100)));
    }

    function precoTabela(cat, rar) {
        if (rar === 'LENDÁRIO') return cat === 'A' ? cfg.precoALend : cfg.precoBLend;
        return cat === 'A' ? cfg.precoA : cfg.precoB;
    }

    function bloqueadoPorExcecao(classe, cat, rar) {
        return (cfg.excecoes || []).some((r) => {
            if (r.classe && classe && r.classe !== classe) return false;
            if (r.cat && r.cat !== cat) return false;
            if (r.rar && r.rar !== rar) return false;
            return true;
        });
    }

    function classeDoItem(raiz) {
        for (const [k, v] of Object.entries(CLASSES)) {
            if (raiz.querySelector('[class*="' + k + '"]') || new RegExp(v, 'i').test(txtV(raiz))) return k;
        }
        return null;
    }

    async function venderNoFerreiro() {
        const f = await abrirNpc('ferreiro', 'panelFerreiro');
        if (!f) { evento('ferreiro: não consegui abrir'); return 0; }
        let vendidos = 0;
        const paginas = Array.from(f.querySelectorAll('.inv-abas .inv-aba'));
        for (let pg = 0; pg < Math.max(1, paginas.length); pg++) {
            if (paginas[pg]) { clicar(paginas[pg]); await espera(400); }
            for (let i = 0; i < 25; i++) {
                const it = Array.from(f.querySelectorAll('.char-inv-item')).find((e) => visivel(e) && /#COMUM#/.test(e.dataset.pbid || ''));
                if (!it) break;
                clicar(it);
                await espera(600);
                const sim = botaoTexto(document, /Sim, vender/i);
                if (!sim) break;
                clicar(sim);
                await espera(800);
                vendidos++;
            }
        }
        fecharJanelaNpc();
        return vendidos;
    }

    async function abrirMercadoVenda() {
        let p = document.getElementById('panelMercado');
        if (!p || !visivel(p)) {
            const abrir = document.querySelector('.hud-mkt .mg-open');
            if (abrir && visivel(abrir)) { clicar(abrir); await espera(1000); }
            p = document.getElementById('panelMercado');
            if (!p || !visivel(p)) p = await abrirNpc('valtor', 'panelMercado');
        }
        if (!p) return null;
        const casa = botaoTexto(p, /Casa de Trocas/i, '.rmk-htab');
        if (casa && !casa.classList.contains('is-on')) { clicar(casa); await espera(700); }
        const vender = botaoTexto(p, /^Vender$/i, '.rmk-fita');
        if (vender && !vender.classList.contains('is-on')) { clicar(vender); await espera(800); }
        return p.querySelector('.rmk-vender') ? p : null;
    }
    function lerBancaDe(p) {
        const m = txtV(p.querySelector('.rmk-banca-t')).match(/(\d+)\s*\/\s*(\d+)/);
        return m ? { n: +m[1], max: +m[2] } : null;
    }

    async function anunciarNoValtor() {
        const p = await abrirMercadoVenda();
        if (!p) { evento('valtor: não consegui abrir o mercado'); return 0; }
        let banca = lerBancaDe(p);
        if (banca) bancaVista = `${banca.n}/${banca.max}`;
        if (banca && banca.n >= banca.max) { evento(`banca cheia (${banca.n}/${banca.max}), não anuncio`); fecharJanelaNpc(); return 0; }
        const vistos = new Set();
        let anunciados = 0;
        const paginas = Array.from(p.querySelectorAll('.rmk-vender .inv-abas .inv-aba'));
        for (let pg = 0; pg < Math.max(1, paginas.length) && anunciados < 12; pg++) {
            if (paginas[pg]) { clicar(paginas[pg]); await espera(400); }
            for (let volta = 0; volta < 30 && anunciados < 12; volta++) {
                if (captchaDesde) break;
                const it = Array.from(p.querySelectorAll('.rmk-vender .char-inv-item')).find((e) => {
                    const id = e.dataset.pbid || '';
                    if (!visivel(e) || vistos.has(id)) return false;
                    return RAR_VENDA.includes((id.split('#')[1] || '').toUpperCase());
                });
                if (!it) break;
                const id = it.dataset.pbid;
                vistos.add(id);
                const nome = (it.title || '').replace(/\s+(Raro|Épico|Lendário)$/i, '').trim() || id.split('#')[0];
                const rar = (id.split('#')[1] || '').toUpperCase();
                const cat = categoriaDoItem(nome);
                if (pulados.has(id) || bloqueadoPorExcecao(null, cat, rar)) { pulados.add(id); continue; }

                clicar(it);
                await espera(700);
                const direta = botaoTexto(p, /Venda direta/i, '.rmk-seg button');
                if (direta && !direta.classList.contains('is-on')) { clicar(direta); await espera(300); }
                const ouro = botaoTexto(p, /^Ouro$/i, '.rmk-seg-mini button');
                if (ouro && !ouro.classList.contains('is-on')) { clicar(ouro); await espera(700); }

                const mm = txtV(p.querySelector('.rmk-media')).match(/Valor de mercado:\s*([\d.,]+\s*k?)/i);
                const media = mm ? numK(mm[1]) : NaN;
                const desc = Math.max(0, Math.min(50, cfg.descontoMercado || 0));
                const preco = media > 0 ? Math.max(1, Math.floor(media * (1 - desc / 100))) : precoTabela(cat, rar);
                if (!preco) { pulados.add(id); continue; }

                const campo = p.querySelector('.rmk-campos input');
                const anunciar = p.querySelector('.rmk-anunciar');
                if (!campo || !anunciar) break;
                setValor(campo, String(preco));
                await espera(300);
                clicar(anunciar);
                await espera(1000);
                await confirmarSeTiver();

                const novo = lerBancaDe(p);
                if (banca && novo && novo.n <= banca.n) { evento(`valtor: o anúncio de ${nome} não entrou`); pulados.add(id); continue; }
                banca = novo || banca;
                if (banca) bancaVista = `${banca.n}/${banca.max}`;
                anunciados++;
                rel.vendas.leilao++;
                rel.vendas.lista.push({ hora: Date.now(), nome, rar, cat, preco });
                if (rel.vendas.lista.length > 60) rel.vendas.lista.shift();
                evento(`anunciei ${nome} (${RAR_NOME[rar] || rar} cat. ${cat}) por ${num(preco)} de ouro`);
                if (banca && banca.n >= banca.max) { evento('banca cheia agora'); break; }
            }
        }
        fecharJanelaNpc();
        return anunciados;
    }

    async function rodarVendas() {
        if (!cfg.vendaLeilao && !cfg.vendaFerreiro) { evento('vendas desligadas nas Funções'); return; }
        if (ocupado() || emCombate() || chefeChamando()) return;
        comprando = true;
        status('vendendo');
        let anunciados = 0, ferreiro = 0;
        try {
            if (cfg.vendaFerreiro) ferreiro = await venderNoFerreiro();
            if (cfg.vendaLeilao && !captchaDesde) anunciados = await anunciarNoValtor();
        } catch (e) {
            evento('vendas: ' + e.message);
            fecharJanelaNpc();
        } finally {
            comprando = false;
        }
        if (ferreiro) { rel.vendas.ferreiro += ferreiro; evento(`ferreiro: ${ferreiro} item(ns) comum(ns) vendido(s)`); }
        if (!anunciados && !ferreiro) evento('nada para vender agora');
        salvarRel();
    }

    // ===================== CHEFE: RESULTADO =====================
    function registrarPremio() {
        const cards = document.querySelectorAll('.rtp-premio, .premio-drop, .rtp-loot');
        for (const c of cards) {
            const nome = txtV(c);
            if (!nome) continue;
            const rar = raridadeDoItem(c) || '?';
            rel.premios.push({ hora: Date.now(), nome, rar });
            if ((cfg.avisarRaridades || '').split(',').includes(rar)) {
                avisar('ARC: prêmio ' + rar, nome, 'trophy', 4, true);
            }
        }
    }

    // ===================== LAÇO PRINCIPAL =====================
    function tick() {
        if (!cfg.ligado) return;
        const cap = conferirCaptcha();
        if (cap) return;
        cuidarDoAutomatico();
        usarSkills();
        usarPocoes();
        if (emCombate()) {
            registrarPremio();
            const hp = pctBarra('.rpv-bar.rpv-hp');
            if (hp !== null && hp <= 0) status('morri na arena');
            else status('lutando na arena');
            return;
        }
        status('caçada / esperando');
        entrarNoChefe();
        manterCacada();
        comprarPocoes();
        chocarOvos();
        const mb = document.querySelector('.rtp-mochila');
        const pctMoch = mb ? parseInt(((mb.title || txtV(mb)).match(/(\d+)\s*%/) || [])[1] || '0', 10) : 0;
        if (pctMoch >= (cfg.mochilaAviso || 85) && pode('aviso-mochila', 300000)) {
            avisar('ARC: mochila cheia', `Mochila em ${pctMoch}%.`, 'package', 4, true);
            evento('mochila em ' + pctMoch + '%, avisei');
        }
        if ((cfg.vendaLeilao || cfg.vendaFerreiro) && !comprando && pode('vendas', (cfg.vendaIntervalo || 20) * 60000)) rodarVendas();
    }

    // ===================== PAINEL: LIGA/DESLIGA =====================
    function lerBanca() {
        const alvo = document.querySelector('.up-panel.rmk-on') || document.body;
        const m = txtV(alvo).match(/Minha Banca \((\d+)\/(\d+)\)/);
        if (m) bancaVista = `${m[1]}/${m[2]}`;
        return bancaVista;
    }

    function atualizarPainel() {
        elLiga.textContent = cfg.ligado ? 'LIGADO' : 'DESLIGADO';
        elLiga.className = 'mestre ' + (cfg.ligado ? 'on' : 'off');
        $('c-ent').textContent = num(rel.chefes.length);
        $('c-pre').textContent = num(rel.premios.length);
        $('c-anu').textContent = num(rel.vendas.leilao);
        $('c-fer').textContent = num(rel.vendas.ferreiro);
        $('l-cac').textContent = !cfg.cacada ? 'desligada'
            : (cac.ativa ? `${cac.dif || 'ligada'} · onda ${cac.onda}` : 'conferindo') +
              ` · alvo: ${cfg.cacadaDif ? DIFS_CAC[cfg.cacadaDif - 1] : 'mais alta'}`;
        $('l-pot').textContent = POCOES.map((p) => { const q = qtdNaBarra(p.qtd); return isNaN(q) ? '–' : q; }).join(' / ');
        const mb = document.querySelector('.rtp-mochila');
        $('l-moc').textContent = mb ? ((mb.title || '').match(/\d+% cheia[^—]*—\s*\d+ de \d+/) || [txtV(mb)])[0] : '–';
        $('l-banca').textContent = lerBanca();
        if (captchaDesde) status(`CAPTCHA na tela: tentativa ${captchaTent}/${CAP_MAX_TENT}`);
        else if (!cfg.ligado) status('parado (F8 ou o botão liga)');
    }

    function alternar() {
        cfg.ligado = !cfg.ligado;
        salvar();
        atualizarPainel();
        status(cfg.ligado ? 'ligado' : 'parado (F8 ou o botão liga)');
        evento(cfg.ligado ? 'bot ligado' : 'bot desligado');
    }
    elLiga.addEventListener('click', alternar);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'F8' && e.isTrusted) { e.preventDefault(); alternar(); }
    });

    // ===================== ARRANQUE =====================
    window.addEventListener('beforeunload', salvarRel);
    desenharFuncoes();
    desenharExc();
    desenharLog();
    atualizarPainel();
    setInterval(atualizarPainel, 2000);
    setInterval(tick, TICK_MS);
})();
