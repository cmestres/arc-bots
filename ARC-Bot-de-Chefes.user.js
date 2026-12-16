// ==UserScript==
// @name         ARC MMO - Bot de Chefes
// @namespace    arcbot
// @version      2.9.8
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
// ==/UserScript==

(function () {
    'use strict';

    const VERSAO = '2.9.8';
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
        { id: 'vida', nome: 'Vida', sel: '.rtp-pocao-vida' },
        { id: 'mana', nome: 'Mana', sel: '.rtp-pocao-mana' },
        { id: 'resistencia', nome: 'Resistência', sel: '.rtp-pocao-res' },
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

    // ===================== CAPTCHA =====================
    const CAP_TITULO = /Confirme que (é |e )?voc[eê]/i;
    const CAP_INSTR = /digite os n[uú]meros/i;
    const CAP_MAX_TENT = 8;
    const OCR_URL = 'https://api.ocr.space/parse/image';
    const OCR_CHAVE = 'helloworld';
    let captchaDesde = 0, captchaAvisado = 0;
    let captchaTent = 0, captchaLendo = false, captchaChave = '', captchaMeuValor = '', captchaUltima = 0;
    let captchaFalhouNa = '';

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

    function bufferParaBase64(buf) {
        const bytes = new Uint8Array(buf);
        let s = '';
        for (let i = 0; i < bytes.length; i += 0x8000) {
            s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
        }
        return btoa(s);
    }

    function recortarComFolga(cv, W, H, minX, minY, maxX, maxY) {
        const folga = Math.max(30, Math.round(W * 0.10));
        const lx = Math.max(0, minX - folga);
        const ly = Math.max(0, minY - folga);
        const aw = Math.max(1, Math.min(W - lx, (maxX - minX) + folga * 2));
        const ah = Math.max(1, Math.min(H - ly, (maxY - minY) + folga * 2));
        const fim = document.createElement('canvas');
        fim.width = aw; fim.height = ah;
        const fx = fim.getContext('2d');
        fx.fillStyle = '#fff';
        fx.fillRect(0, 0, aw, ah);
        fx.drawImage(cv, lx, ly, aw, ah, 0, 0, aw, ah);
        return fim.toDataURL('image/png');
    }

    function prepararVariantes(d, W, H) {
        const p = d.data;
        const tinta = new Uint8Array(W * H);
        let minX = W, minY = H, maxX = -1, maxY = -1;
        for (let y = 0; y < H; y++) {
            for (let x = 0; x < W; x++) {
                const i = (y * W + x) * 4;
                const r = p[i], g = p[i + 1], b = p[i + 2];
                const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                const sat = Math.max(r, g, b) - Math.min(r, g, b);
                if (lum > 195 && sat < 55) continue;
                if (!(lum < 125 || sat > 60)) continue;
                tinta[y * W + x] = 1;
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
        if (maxX < 0) return null;

        function podar(base, limite) {
            const mapa = base.slice();
            for (let y = 1; y < H - 1; y++) {
                for (let x = 1; x < W - 1; x++) {
                    const k = y * W + x;
                    if (!mapa[k]) continue;
                    let viz = 0;
                    for (let dy = -1; dy <= 1; dy++) {
                        for (let dx = -1; dx <= 1; dx++) {
                            if (!dx && !dy) continue;
                            if (mapa[k + dy * W + dx]) viz++;
                        }
                    }
                    if (viz < limite) mapa[k] = 0;
                }
            }
            return mapa;
        }

        const limpa = podar(podar(tinta, 4), 3);
        const leve = podar(tinta, 2);

        const saidas = [];
        for (const [nome, mapa] of 
