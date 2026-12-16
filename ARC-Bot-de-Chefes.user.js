// ==UserScript==
// @name         ARC - Bot de Chefes
// @namespace    arc-bot-chefes
// @version      2.9
// @description  Entra nos chefes favoritos (prioridade total), usa buffs e poções, mantém a Caçada, choca ovos, vende itens no Valtor e no Ferreiro, e resolve captcha de números por OCR.
// @match        *://arcmmo.com/*
// @match        *://*.arcmmo.com/*
// @noframes
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @connect      ntfy.sh
// @connect      cdn.jsdelivr.net
// @connect      tessdata.projectnaptha.com
// @require      https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js
// @run-at       document-idle
// ==/UserScript==

(function () {
    'use strict';
    if (window.top !== window.self) return;
    const JOGO = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;

    const VERSAO = '2.9';
    const TITULO_ORIG = document.title;
    // ===================== AJUSTES =====================
    const PADRAO = {
        ligado: false,
        hp: 70,
        mp: 50,
        res: 40,
        buffs: 'Z,X',
        skills: '4,5,6,7,Q,E',
        ntfy: '',
        avisarRaridades: 'ÉPICO,LENDÁRIO,MÍTICO',
        mochilaAviso: 90,
        entrarChefes: true,
        usarSkills: true,
        usarPocoes: true,
        comprarPocoes: true,
        avisos: true,
        captchaAuto: true,
        vendaLeilao: true,
        vendaFerreiro: true,
        vendaIntervalo: 10,
        descontoMercado: 5,
        precoB: 1500, precoBLend: 5000, precoA: 3000, precoALend: 10000,
        excecoes: [],
        cacada: true,
        cacadaDif: 0,
        ovos: true,
    };
    const TICK_MS = 250;
    const BUSCA_MS = 1000;
    const SKILL_GAP_MS = 300;
    const POCAO_MIN = 50;
    const POCAO_ALVO = 500;
    const MAX_LOTES = 10;
    const POCAO_CD_MS = 900;

    let cfg = Object.assign({}, PADRAO);
    try { Object.assign(cfg, JSON.parse(localStorage.getItem('arcBotCfg') || '{}')); } catch (e) {}
    const salvar = () => { try { localStorage.setItem('arcBotCfg', JSON.stringify(cfg)); } catch (e) {} };
    if ((cfg.cfgVer || 0) < 210) {
        if (JSON.stringify(cfg.excecoes) === JSON.stringify([{ classe: 'arqueira', cat: '', rar: 'LENDÁRIO' }, { classe: 'arqueira', cat: 'A', rar: '' }])) cfg.excecoes = [];
        cfg.cfgVer = Math.max(cfg.cfgVer || 0, 210);
        try { localStorage.setItem('arcBotCfg', JSON.stringify(cfg)); } catch (e) {}
    }
    if ((cfg.cfgVer || 0) < 141) {
        cfg.hp = PADRAO.hp;
        cfg.mp = PADRAO.mp;
        cfg.cfgVer = 141;
        salvar();
    }

    // ===================== UTILITÁRIOS =====================
    const visivel = (el) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
    };
    const todos = (sel, raiz = document) => Array.from(raiz.querySelectorAll(sel));
    const ultimo = {};
    const pode = (chave, ms) => {
        const agora = Date.now();
        if ((ultimo[chave] || 0) + ms > agora) return false;
        ultimo[chave] = agora;
        return true;
    };

    function clicar(el) {
        if (!el) return false;
        const o = { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, button: 0 };
        el.dispatchEvent(new PointerEvent('pointerdown', o));
        el.dispatchEvent(new MouseEvent('mousedown', o));
        el.dispatchEvent(new PointerEvent('pointerup', o));
        el.dispatchEvent(new MouseEvent('mouseup', o));
        el.click();
        return true;
    }

    function textoVisivelComeca(prefixo) {
        const r = document.evaluate(
            `//*[starts-with(normalize-space(text()), "${prefixo}")]`,
            document, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
        for (let i = 0; i < r.snapshotLength; i++) if (visivel(r.snapshotItem(i))) return true;
        return false;
    }

    function ehChat(e) {
        const c = e.closest('.fc-msgs, [class*="rch-"], [class*="hud-chat"]');
        return !!c && c !== c.ownerDocument.documentElement && c !== c.ownerDocument.body;
    }

    function textoProprio(e) {
        let s = '';
        for (const n of e.childNodes) if (n.nodeType === 3) s += n.nodeValue;
        return s;
    }

    // ===================== LEITURA DO JOGO =====================
    function porcentagem(classeBarra) {
        const barra = document.querySelector('.' + classeBarra);
        const cheio = barra && barra.firstElementChild;
        if (!cheio) return 100;
        const w = parseFloat(cheio.style.width);
        return isNaN(w) ? 100 : w;
    }

    const botaoAuto = () => document.querySelector('button.rcb-auto');
    const naArena = () => {
        const mini = document.querySelector('.rmp-mini');
        if (mini && /Chefe\s*·/.test(mini.innerText || '')) return true;
        return visivel(document.querySelector('.wb-hud-exit'));
    };
    const janelaChefeAberta = () => visivel(document.querySelector('.wb-abox'));
    let sorteioCache = false;
    const sorteioAberto = () => {
        if (visivel(document.querySelector('.wbr-in')) || visivel(document.getElementById('wbrRound'))) return true;
        if (pode('xp-sorteio', 2000)) sorteioCache = textoVisivelComeca('Sorteio de');
        return sorteioCache;
    };
    const abaFavoritos = () => document.querySelector('.wb-tab-fav');
    const listaAberta = () => visivel(abaFavoritos());

    function janelaChefes() {
        let el = abaFavoritos();
        while (el && el.getBoundingClientRect().height < 300) el = el.parentElement;
        return el;
    }

    function botaoEntrar() {
        const jan = janelaChefes();
        if (!jan) return null;
        return todos('button', jan).find((b) => visivel(b) && /^\W*Entrar\W*$/i.test((b.innerText || '').trim())) || null;
    }

    function botaoHabilidade(tecla) {
        return todos('button.rcb-sk').find((b) => {
            const partes = (b.innerText || '').trim().split(/\s+/);
            return partes[partes.length - 1].toUpperCase() === tecla.toUpperCase();
        });
    }

    // ===================== AÇÕES =====================
    function usarPocoes() {
        const tipos = [
            { nome: 'vida', barra: 'rpv-hp', botao: '.rcb-pot.rcb-hp', limite: cfg.hp },
            { nome: 'mana', barra: 'rpv-mp', botao: '.rcb-pot.rcb-mp', limite: cfg.mp },
            { nome: 'resistência', barra: 'rpv-st', botao: '.rcb-pot.rcb-stp', limite: cfg.res },
        ];
        for (const t of tipos) {
            if (porcentagem(t.barra) >= t.limite) continue;
            const b = document.querySelector(t.botao);
            if (!b || b.classList.contains('zero')) continue;
            if (pode('pot-' + t.nome, POCAO_CD_MS)) clicar(b);
        }
    }

    const lista = (txt) => String(txt || '').split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
    function usarHabilidades() {
        if (!pode('qualquer-skill', SKILL_GAP_MS)) return;
        for (const tecla of [...lista(cfg.buffs), ...lista(cfg.skills)]) {
            const b = botaoHabilidade(tecla);
            if (!b || b.classList.contains('rcb-recarga')) continue;
            if (!pode('sk-' + tecla, 800)) continue;
            clicar(b);
            return;
        }
    }

    // ===================== COMPRA DE POÇÕES NO MAGNUS =====================
    const espera = (ms) => new Promise((r) => setTimeout(r, ms));
    const POCOES = [
        { id: 'pocao_hp', nome: 'vida', botao: '.rcb-pot.rcb-hp' },
        { id: 'pocao_mp', nome: 'mana', botao: '.rcb-pot.rcb-mp' },
        { id: 'pocao_st', nome: 'resistência', botao: '.rcb-pot.rcb-stp' },
    ];
    function qtdNaBarra(sel) {
        const b = document.querySelector(sel);
        if (!b) return NaN;
        if (b.classList.contains('zero')) return 0;
        return parseInt((b.innerText || '').trim().split(/\s+/)[0], 10);
    }
    function qtdNaLoja(loja, id) {
        const row = loja.querySelector(`.lj2-row[data-lj2="${id}"]`);
        const m = row && (row.innerText || '').match(/×\s*([\d.]+)/);
        return m ? parseInt(m[1].replace(/\./g, ''), 10) : (row ? 0 : NaN);
    }
    const faltando = () => POCOES.filter((p) => { const q = qtdNaBarra(p.botao); return !isNaN(q) && q < POCAO_MIN; });

    let comprando = false;
    async function reporPocoes(lista) {
        comprando = true;
        let gastos = 0;
        try {
            status('poções acabando: abrindo o Magnus');
            clicar(document.querySelector('.rtp-servicos'));
            await espera(700);
            const svc = document.querySelector('button.svc-row[data-svc="loja"]');
            if (!svc) throw new Error('não achei o Magnus em Serviços');
            clicar(svc);
            await espera(800);
            const loja = document.getElementById('panelLoja');
            if (!loja || !visivel(loja)) throw new Error('a loja do Magnus não abriu');
            clicar(loja.querySelector('.lj2-aba[data-lj2aba="pocoes"]'));
            await espera(600);

            for (const p of lista) {
                let compras = 0;
                while (cfg.ligado && compras < MAX_LOTES) {
                    const antes = qtdNaLoja(loja, p.id);
                    if (isNaN(antes) || antes + 50 > POCAO_ALVO) break;
                    clicar(loja.querySelector(`.lj2-row[data-lj2="${p.id}"]`));
                    await espera(350);
                    clicar(loja.querySelector('.lj2-atal button[data-lqn="50"]'));
                    await espera(300);
                    const inp = loja.querySelector('.lj2-qtd input');
                    if (!inp || inp.value !== '50') throw new Error('não consegui marcar 50 na quantidade');
                    clicar(loja.querySelector('.lj2-comprar'));
                    compras++;
                    status(`comprando poção de ${p.nome}: lote ${compras}`);
                    await espera(1100);
                    const depois = qtdNaLoja(loja, p.id);
                    if (!(depois > antes)) throw new Error(`a compra de ${p.nome} não entrou (falta ouro?)`);
                    gastos++;
                    rel.lotes++;
                    rel.ouro += (PRECO_POCAO[p.id] || 0) * 50;
                    salvarRel();
                }
            }
            status(`poções repostas (${gastos} lote(s) de 50)`);
        } catch (e) {
            status('compra parou: ' + e.message);
            console.error('[ARC bot] compra', e);
        } finally {
            clicar(document.querySelector('.up-city-close'));
            await espera(400);
            comprando = false;
        }
    }

    let autoLigadoNestaArena = false;
    function autoPareceLigado(b) {
        if (!b) return false;
        return ['on', 'ativo', 'is-on', 'active', 'ligado'].some((c) => b.classList.contains(c)) ||
            b.getAttribute('aria-pressed') === 'true';
    }
    function garantirAutomatico() {
        if (autoLigadoNestaArena) return;
        const b = botaoAuto();
        if (!b) return;
        if (!autoPareceLigado(b) && pode('auto', 3000)) {
            clicar(b);
            status('na arena: liguei o automático');
        }
        autoLigadoNestaArena = true;
    }

    function fecharJanelaChefe() {
        if (janelaChefeAberta() && pode('fechar', 1500)) clicar(document.querySelector('.wb-abox .wb-x'));
    }

    function procurarChefe() {
        if (!pode('busca', BUSCA_MS)) return;

        if (!listaAberta()) {
            const abrir = document.querySelector('button.mg-open[title*="Chefe"]');
            if (abrir) {
                clicar(abrir);
                status('abrindo a lista de chefes');
            } else {
                clicar(document.querySelector('.rtp-chefes'));
                status('abrindo o painel Chefes de Mundo');
            }
            return;
        }

        const fav = abaFavoritos();
        if (fav && !fav.classList.contains('on')) { clicar(fav); return; }

        const entrar = botaoEntrar();
        if (entrar) {
            clicar(entrar);
            entradas++;
            status('chefe favorito no campo: entrando');
        } else {
            const lista = faltando();
            if (cfg.comprarPocoes && lista.length && pode('compra', 60000)) { reporPocoes(lista); return; }
            if ((cfg.vendaLeilao || cfg.vendaFerreiro) && pode('vendas', Math.max(3, cfg.vendaIntervalo) * 60000)) { rodarVendas(); return; }
            status('aguardando um chefe favorito nascer');
        }
    }

    // ===================== AVISOS NO CELULAR (ntfy) =====================
    function avisar(titulo, texto, tags = 'crossed_swords', prioridade = 3, forcar = false) {
        if (!cfg.ntfy || (!cfg.avisos && !forcar)) return;
        const url = 'https://ntfy.sh/' + encodeURIComponent(cfg.ntfy) +
            '?title=' + encodeURIComponent(titulo) + '&tags=' + encodeURIComponent(tags) + '&priority=' + prioridade;
        try {
            if (typeof GM_xmlhttpRequest === 'function') {
                GM_xmlhttpRequest({ method: 'POST', url, data: texto, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
            } else {
                fetch(url, { method: 'POST', body: texto });
            }
        } catch (e) { console.error('[ARC bot] ntfy', e); }
    }

    // ===================== RELATÓRIO DA SESSÃO =====================
    const PRECO_POCAO = { pocao_hp: 5, pocao_mp: 3, pocao_st: 2 };
    const relNovo = () => ({ inicio: Date.now(), chefes: [], premios: [], pocoes: { vida: 0, mana: 0, resistencia: 0 }, ouro: 0, lotes: 0, vendas: { leilao: 0, ferreiro: 0, lista: [] } });
    let rel = relNovo();
    try { const r = JSON.parse(localStorage.getItem('arcBotRel') || 'null'); if (r && r.inicio) rel = Object.assign(relNovo(), r); if (!rel.vendas || !rel.vendas.lista) rel.vendas = { leilao: 0, ferreiro: 0, lista: [] }; } catch (e) {}
    const salvarRel = () => { try { localStorage.setItem('arcBotRel', JSON.stringify(rel)); } catch (e) {} };

    let lutaAtual = null;
    function lerMeuDano() {
        const box = document.querySelector('.rch-arena') || document.querySelector('.rch-log');
        const t = box ? (box.innerText || '').replace(/\s+/g, ' ') : '';
        const m = t.match(/(\d+)\.\s*\S+\s*\(você\)\s*([\d.]+)\s*·\s*([\d,]+)%/);
        if (!m) return null;
        return { pos: +m[1], dano: parseInt(m[2].replace(/\./g, ''), 10), pct: parseFloat(m[3].replace(',', '.')) };
    }
    function acompanharLuta() {
        const mini = document.querySelector('.rmp-mini');
        const m = ((mini && mini.innerText) || '').match(/Chefe\s*·\s*(.+)/);
        const nome = m ? m[1].trim() : '?';
        if (lutaAtual && nome !== '?' && lutaAtual.nome !== '?' && nome !== lutaAtual.nome) {
            fecharLuta();
            autoLigadoNestaArena = false;
        }
        if (!lutaAtual) lutaAtual = { nome, hora: Date.now(), pos: null, dano: 0, pct: 0, premio: null };
        if (lutaAtual.nome === '?' && nome !== '?') lutaAtual.nome = nome;
        const d = lerMeuDano();
        if (d) Object.assign(lutaAtual, d);
    }
    function fecharLuta() {
        if (!lutaAtual) return;
        rel.chefes.push(lutaAtual);
        if (rel.chefes.length > 200) rel.chefes.shift();
        salvarRel();
        lutaAtual = null;
    }

    const vistas = new WeakSet();
    const textosVistos = new Set();
    let premiosVistos = [];
    try { premiosVistos = JSON.parse(localStorage.getItem('arcBotPremiosVistos') || '[]'); } catch (e) {}
    const INICIO_SCRIPT = Date.now();
    const RARIDADES = ['MÍTICO', 'LENDÁRIO', 'ÉPICO', 'RARO', 'INCOMUM', 'COMUM'];
    function lerChat() {
        const aquecendo = Date.now() - INICIO_SCRIPT < 15000;
        for (const m of document.querySelectorAll('.fc-msg.sys')) {
            if (vistas.has(m)) continue;
            vistas.add(m);
            const t = (m.textContent || '').replace(/\s+/g, ' ').trim();
            if (textosVistos.has(t)) continue;
            textosVistos.add(t);
            if (aquecendo) continue;
            let x = t.match(/Você ganhou (.+?) no sorteio/);
            if (x) {
                if (premiosVistos.includes(t)) continue;
                premiosVistos.push(t);
                premiosVistos = premiosVistos.slice(-50);
                try { localStorage.setItem('arcBotPremiosVistos', JSON.stringify(premiosVistos)); } catch (e) {}
                const item = x[1].trim();
                const rar = RARIDADES.find((r) => item.toUpperCase().endsWith(r)) || '';
                const luta = lutaAtual || rel.chefes[rel.chefes.length - 1];
                const chefe = luta ? luta.nome : '?';
                rel.premios.push({ item, rar, chefe, hora: Date.now() });
                if (luta) luta.premio = item;
                salvarRel();
                if (rar && lista(cfg.avisarRaridades).includes(rar)) {
                    avisar('ARC: drop ' + rar.toLowerCase() + '!', `${item} (chefe ${chefe})`, 'tada,gem', rar === 'COMUM' ? 3 : 4);
                }
                continue;
            }
            x = t.match(/Poção de (Vida|Mana|Resistência)!/);
            if (x) {
                const k = { Vida: 'vida', Mana: 'mana', 'Resistência': 'resistencia' }[x[1]];
                rel.pocoes[k]++;
            }
        }
        if (textosVistos.size > 3000) {
            textosVistos.clear();
            document.querySelectorAll('.fc-msg.sys').forEach((m) => textosVistos.add((m.textContent || '').replace(/\s+/g, ' ').trim()));
        }
    }

    function conferirMochila() {
        const b = Array.from(document.querySelectorAll('.rtp-mochila[title]')).find((x) => /\d+%/.test(x.title || ''));
        const m = b && (b.title || '').match(/(\d+)%/);
        if (!m) return;
        const pct = +m[1];
        const jaAvisou = localStorage.getItem('arcBotMochilaAvisada') === '1';
        if (pct >= cfg.mochilaAviso && !jaAvisou) {
            avisar('ARC: mochila ' + pct + '% cheia', (b.title || '') + ' — hora de esvaziar.', 'school_satchel', 4);
            localStorage.setItem('arcBotMochilaAvisada', '1');
        } else if (pct < cfg.mochilaAviso - 5 && jaAvisou) {
            localStorage.removeItem('arcBotMochilaAvisada');
        }
    }

    const RE_QUEDA = /desconectad|conex[aã]o (perdida|caiu|encerrada|interrompida)|reconectando|sess[aã]o expir|servidor (caiu|offline|fora)|connection lost|disconnected/i;
    let quedaDesde = 0, semJogoDesde = 0;
    function podeRecarregar() {
        let h = [];
        try { h = JSON.parse(localStorage.getItem('arcBotReloads') || '[]'); } catch (e) {}
        const agora = Date.now();
        h = h.filter((t) => agora - t < 3600000);
        if (h.length && agora - h[h.length - 1] < 180000) return false;
        if (h.length >= 5) return false;
        h.push(agora);
        localStorage.setItem('arcBotReloads', JSON.stringify(h));
        return true;
    }
    function recarregar(motivo) {
        if (!podeRecarregar()) {
            if (pode('aviso-sem-reload', 1800000)) avisar('ARC: bot precisa de você', motivo + ' — já recarreguei várias vezes e não voltou.', 'warning', 5);
            status('travado: ' + motivo + ' (aguardando você)');
            return;
        }
        avisar('ARC: recarregando o jogo', motivo, 'arrows_counterclockwise', 3);
        status('recarregando: ' + motivo);
        setTimeout(() => location.reload(), 1500);
    }
    function conferirConexao() {
        const agora = Date.now();
        const aviso = Array.from(document.querySelectorAll('div,span,p,h1,h2,h3,b')).find((e) => {
            if (e.children.length >= 3) return false;
            const tx = e.textContent || '';
            if (tx.length > 140 || !RE_QUEDA.test(tx)) return false;
            if (painel.contains(e) || ehChat(e)) return false;
            return visivel(e);
        });
        if (aviso) {
            if (!quedaDesde) quedaDesde = agora;
            else if (agora - quedaDesde > 20000) { quedaDesde = 0; recarregar('conexão caiu: "' + aviso.innerText.trim().slice(0, 60) + '"'); }
        } else quedaDesde = 0;
        if (!document.querySelector('.rmp-mini')) {
            if (!semJogoDesde) semJogoDesde = agora;
            else if (agora - semJogoDesde > 90000) { semJogoDesde = 0; recarregar('o jogo não carregou'); }
        } else semJogoDesde = 0;
    }

    const NORMAL = /^(aguardando um chefe|lutando|parado|na arena|poções repostas|comprando|poções acabando|vendendo|cuidando dos ovos|entrada em chefes desligada|captcha)/;
    let statusDesde = Date.now(), sorteioDesde = 0, destravadas = [];
    function destravar(motivo) {
        status('destravando: ' + motivo);
        for (const sel of ['.wb-abox .wb-x', '.up-city-close']) {
            const b = document.querySelector(sel);
            if (visivel(b)) clicar(b);
        }
        const agora = Date.now();
        destravadas = destravadas.filter((t) => agora - t < 600000);
        destravadas.push(agora);
        statusDesde = agora;
        if (destravadas.length >= 3) { destravadas = []; recarregar('travou 3 vezes em 10 min (' + motivo + ')'); }
    }
    function conferirTravamento() {
        if (captchaDesde) return;
        const agora = Date.now();
        const st = elSt.textContent || '';
        if (sorteioAberto()) {
            if (!sorteioDesde) sorteioDesde = agora;
            else if (agora - sorteioDesde > 240000) { sorteioDesde = 0; destravar('sorteio aberto há 4 min'); }
            return;
        }
        sorteioDesde = 0;
        if (!NORMAL.test(st) && agora - statusDesde > 120000) destravar('2 min parado em "' + st.slice(0, 40) + '"');
    }

    const POPUPS = /Cupom Rel[aâ]mpago/i;
    const PROIBIDO = /resgatar|discord|comprar|aceitar|confirmar|pagar|doar/i;
    let popupTentativas = 0;
    function acharTituloPopup() {
        const docs = [document];
        for (const f of document.querySelectorAll('iframe')) { try { if (f.contentDocument) docs.push(f.contentDocument); } catch (e) {} }
        for (const d of docs) {
            for (const e of d.querySelectorAll('body *')) {
                const tp = textoProprio(e);
                if (!tp || !POPUPS.test(tp)) continue;
                if (painel.contains(e) || ehChat(e)) continue;
                if (visivel(e)) return e;
            }
        }
        return null;
    }
    const proibido = (el) => !el || PROIBIDO.test((el.textContent || '').trim() + ' ' + (el.title || '') + ' ' + (el.getAttribute && el.getAttribute('aria-label') || ''));
    function fecharPopups() {
        const titulo = acharTituloPopup();
        if (!titulo) { popupTentativas = 0; return; }
        const doc = titulo.ownerDocument;
        let jan = titulo;
        while (jan && jan !== doc.body) {
            const r = jan.getBoundingClientRect();
            if (r.height >= 150 && r.width >= 250) break;
            jan = jan.parentElement;
        }
        if (!jan || jan === doc.body) return;

        let fechar = Array.from(jan.querySelectorAll('*')).find((b) => {
            if (!visivel(b) || b.children.length > 2 || proibido(b)) return false;
            const tx = (b.textContent || '').trim();
            const cls = String(b.className && b.className.baseVal !== undefined ? b.className.baseVal : b.className || '') +
                ' ' + (b.getAttribute('aria-label') || '') + ' ' + (b.title || '');
            return /^[✕×xX✖✗]$/.test(tx) || /(^|[\s_-])(x|close|fechar|sair)([\s_-]|$)/i.test(cls);
        });

        if (!fechar) {
            const r = jan.getBoundingClientRect();
            const rt = titulo.getBoundingClientRect();
            const y = rt.top + rt.height / 2;
            for (const dx of [18, 26, 34, 12]) {
                const el = doc.elementFromPoint(r.right - dx, y);
                if (el && jan.contains(el) && el !== jan && !el.contains(titulo) && !proibido(el)) {
                    fechar = el.closest('button,[role="button"],a') || el;
                    break;
                }
            }
        }

        if (fechar) {
            clicar(fechar);
            popupTentativas++;
            evento('fechei o Cupom Relâmpago');
            if (popupTentativas === 3) console.warn('[ARC bot] cliquei 3x no X do cupom e ele não fechou:', fechar, jan);
        } else if (pode('log-popup', 60000)) {
            console.warn('[ARC bot] achei o Cupom Relâmpago mas não achei o X:', jan);
        }
    }

    const txt = (e) => (e ? (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim() : '');
    const log = (m) => evento(m);
    const ovosInfo = { estoque: null, chocando: '', ultimo: '', em: 0 };
    async function cuidarDosOvos() {
        if (!cfg.ovos) return false;
        const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
        const tecla = (k, c) => { for (const ty of ['keydown', 'keyup']) document.dispatchEvent(new KeyboardEvent(ty, { key: k, code: c, keyCode: k.toUpperCase().charCodeAt(0), bubbles: true })); };
        try {
            if (!vis(document.querySelector('.svc-row[data-svc="fox"]'))) {
                const sv = document.querySelector('.rtp-servicos');
                if (sv) clicar(sv); else tecla('v', 'KeyV');
                await espera(800);
                if (!vis(document.querySelector('.svc-row[data-svc="fox"]'))) { tecla('v', 'KeyV'); await espera(800); }
            }
            const fox = document.querySelector('.svc-row[data-svc="fox"]');
            if (!vis(fox)) return false;
            clicar(fox); await espera(1000);
            const aba = document.querySelector('.rst-aba[data-rsttab="ovos"]');
            if (!aba) return false;
            clicar(aba); await espera(800);
            const painel = () => document.querySelector('.rst-corpo.rst-ovos');
            if (!painel()) return false;
            let chocou = 0, colocou = 0;
            const todos = document.querySelector('#rstHatchAll');
            const prontos = painel().querySelectorAll('[data-rsthatch]').length;
            if (prontos && todos) { clicar(todos); chocou = prontos; await espera(1200); }
            for (let i = 0; i < 14; i++) {
                const put = painel() && painel().querySelector('[data-rstput]');
                if (!put || put.disabled) break;
                clicar(put); colocou++; await espera(900);
            }
            const p = painel();
            ovosInfo.estoque = parseInt(txt(p && p.querySelector('.rst-estoque')), 10);
            ovosInfo.chocando = p ? Array.from(p.querySelectorAll('.rst-pod:not(.travado) small')).map(txt).filter((s) => /Chocando/.test(s)).map((s) => s.replace('Chocando', '').trim()).join(', ') : '';
            const ult = txt(p && p.querySelector('.rst-ovos-ficha')).match(/Último nascimento (.*?) Sem ovo/);
            if (ult) ovosInfo.ultimo = ult[1];
            ovosInfo.em = Date.now();
            if (chocou || colocou) log(`ovos: ${chocou ? `choquei ${chocou}` : ''}${chocou && colocou ? ', ' : ''}${colocou ? `coloquei ${colocou}` : ''}${ovosInfo.ultimo ? ' · nasceu: ' + ovosInfo.ultimo : ''}`);
            return chocou + colocou > 0;
        } catch (e) {
            log('ovos: ' + e.message); return false;
        } finally {
            const x = document.querySelector('.up-city-close');
            if (x && vis(x)) { clicar(x); await espera(400); }
        }
    }

    async function rodarOvos() {
        comprando = true;
        try { status('cuidando dos ovos (Fox)'); await cuidarDosOvos(); } finally { comprando = false; }
    }

    const DIFS_CAC = ['Normal', 'Veterano', 'Elite', 'Pesadelo', 'Calamidade', 'Apocalipse'];
    const paineisCac = () => ['panelHunt', 'panelMapa'].map((id) => document.getElementById(id)).filter(Boolean);
    const txtC = (e) => (e ? (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim() : '');
    const cac = { ativa: false, dif: '', onda: 0, semSubir: {}, chefeMarca: '', chefeDesde: 0, falhas: 0, cedo: {}, teto: 6, tetoAte: 0, naoLiberada: {} };
    function lerCac() {
        const ps = paineisCac();
        const t = ps.map(txtC).join(' ');
        const bts = ps.flatMap((p) => Array.from(p.querySelectorAll('button')));
        const parar = bts.find((b) => /Parar caçada/.test(txtC(b)));
        const desistir = bts.find((b) => /^Desistir$/.test(txtC(b)));
        const m = t.match(/·\s*(Normal|Veterano|Elite|Pesadelo|Calamidade|Apocalipse)\s*·\s*Onda\s*(\d+)/);
        const chefe = /^Chefe\s*—/.test(t) && !!desistir;
        return { ativa: !!m || !!parar || chefe, chefe, parar, desistir, dif: m ? m[1] : '', onda: m ? +m[2] : 0 };
    }
    function fecharCac() {
        const x = document.querySelector('.up-city-close');
        if (visivel(x) && paineisCac().some(visivel) && !lerCac().chefe) x.click();
    }
    const visiveisCac = (sel) => paineisCac().flatMap((p) => Array.from(p.querySelectorAll(sel))).filter(visivel);
    async function irMapaMundi() {
        if (visiveisCac('.world-cont').length) return true;
        const mm = paineisCac().flatMap((p) => Array.from(p.querySelectorAll('button, a'))).find((b) => visivel(b) && /Mapa-múndi/i.test(txtC(b)));
        if (mm) { clicar(mm); await espera(800); }
        return visiveisCac('.world-cont').length > 0;
    }
    async function ligarCac() {
        if (!paineisCac().some(visivel)) { clicar(document.querySelector('.rtp-it[data-k="cacada"]')); await espera(1000); }
        for (let k = 4; k >= 1; k--) {
            if (!(await irMapaMundi())) break;
            const c = visiveisCac(`.world-cont[data-wcont="${k}"]`)[0];
            if (!c || c.classList.contains('locked')) continue;
            clicar(c); await espera(900);
            const nos = visiveisCac('.nv-node').filter((n) => !n.classList.contains('locked'));
            if (!nos.length) continue;
            const limite = cfg.cacadaDif ? cfg.cacadaDif : (Date.now() < cac.tetoAte ? cac.teto : 6);
            const alvo = nos.filter((n) => +n.dataset.nv <= limite).pop() || nos[0];
            clicar(alvo); await espera(500);
            const cacar = paineisCac().flatMap((p) => Array.from(p.querySelectorAll('button'))).find((b) => visivel(b) && /^Caçar$/.test(txtC(b)));
            if (!cacar) { evento('Caçada: botão "Caçar" não apareceu'); break; }
            clicar(cacar); await espera(1500);
            const st = lerCac();
            evento(`Caçada ligada: ${st.dif || DIFS_CAC[+alvo.dataset.nv - 1]}`);
            fecharCac();
            return st.ativa;
        }
        fecharCac();
        return false;
    }
    async function cuidarDaCacada() {
        const st = lerCac();
        if (st.chefe) {
            const p = paineisCac().find((x) => /Chefe\s*—/.test(txtC(x)));
            const marca = txtC(p && p.querySelector('.boss-timer')) + '|' + txtC(p && p.querySelector('.boss-hpbar'));
            if (marca !== cac.chefeMarca) { cac.chefeMarca = marca; cac.chefeDesde = Date.now(); return false; }
            if (Date.now() - cac.chefeDesde > 60000) {
                clicar(st.desistir); await espera(800);
                const ok = document.getElementById('cfmYes'); if (ok && visivel(ok)) clicar(ok);
                evento('luta de chefe da Caçada travou; desisti');
                cac.chefeMarca = ''; cac.chefeDesde = 0;
            }
            return false;
        }
        if (cac.ativa && !st.ativa) {
            cac.falhas++;
            evento(`Caçada parou na onda ${cac.onda} (${cac.dif}); religando`);
            if (!cfg.cacadaDif && cac.dif && cac.onda < 10) {
                cac.cedo[cac.dif] = (cac.cedo[cac.dif] || 0) + 1;
                if (cac.cedo[cac.dif] >= 2) {
                    cac.cedo[cac.dif] = 0;
                    cac.teto = Math.max(1, DIFS_CAC.indexOf(cac.dif)); cac.tetoAte = Date.now() + 30 * 60000;
                    evento(`morrendo cedo no ${cac.dif}: uso ${DIFS_CAC[cac.teto - 1]} por 30 min`);
                }
            }
        }
        cac.ativa = st.ativa; if (st.ativa) { cac.dif = st.dif || cac.dif; cac.onda = st.onda; }
        if (!st.ativa) return await ligarCac();
        const idx = DIFS_CAC.indexOf(st.dif);
        const escolhida = cfg.cacadaDif ? DIFS_CAC[cfg.cacadaDif - 1] : '';
        if (escolhida && st.dif && st.dif !== escolhida && !cac.naoLiberada[escolhida] && st.parar) {
            clicar(st.parar); await espera(1500);
            cac.ativa = false;
            await ligarCac();
            const nova = lerCac().dif;
            if (nova && nova !== escolhida) { cac.naoLiberada[escolhida] = true; evento(`${escolhida} ainda não liberou; fiquei em ${nova}`); }
            return true;
        }
        if (!cfg.cacadaDif && st.onda > 30 && idx >= 0 && idx < 5 && !cac.semSubir[st.dif] && st.parar && !(Date.now() < cac.tetoAte)) {
            clicar(st.parar); await espera(1500);
            cac.ativa = false;
            await ligarCac();
            if (lerCac().dif === st.dif) cac.semSubir[st.dif] = true;
            return true;
        }
        return false;
    }
    async function rodarCacada() {
        comprando = true;
        try { await cuidarDaCacada(); } catch (e) { console.error('[ARC bot] caçada', e); } finally { comprando = false; }
    }

    const CLASSES = { arqueira: 'Arqueira', cavaleiro: 'Cavaleiro', heroifoice: 'Ceifador', lanceira: 'Lanceira', lutador: 'Lutador', magico: 'Mágico', sacerdotisa: 'Sacerdotisa' };
    const RAR_NOME = { RARO: 'Raro', 'ÉPICO': 'Épico', 'LENDÁRIO': 'Lendário' };
    const txtV = (e) => (e ? (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim() : '');
    const ultimoNasceu = () => { const ms = todos('.fc-msg.sys, .rch-msg').filter((m) => /nasceu/i.test(m.textContent || '')); return ms.length ? txtV(ms[ms.length - 1]) : ''; };
    let baseNasceu = null;
    const chefeChamando = () => naArena() || sorteioAberto() || !!captchaDesde ||
        (baseNasceu !== null && ultimoNasceu() !== baseNasceu) ||
        todos('button').some((b) => visivel(b) && /^Lutar agora$/i.test(txtV(b)) && !painel.contains(b));
    function infoItem(pbid) {
        const [id, rar] = String(pbid || '').split('#');
        const d = (JOGO.ITEM_DATA || {})[id];
        let cat = '', classes = null;
        try { cat = typeof JOGO.arcItemCategoria === 'function' ? JOGO.arcItemCategoria(id) : ''; } catch (e) {}
        try { classes = typeof JOGO.classesForItem === 'function' ? JOGO.classesForItem(id) : null; } catch (e) {}
        return { id, rar: rar || '', cat: cat || '', classes, nome: d ? d.name : id, noSell: !!(d && (d.noSell || d.semTroca)), equip: String(pbid).includes('#') };
    }
    function ehExcecao(it) {
        return (cfg.excecoes || []).some((r) =>
            (!r.classe || (it.classes || []).includes(r.classe)) &&
            (!r.cat || r.cat === it.cat) &&
            (!r.rar || r.rar === it.rar));
    }
    function minhaClasse() {
        try {
            const a = JOGO.ArcChar && JOGO.ArcChar.equippedAt('arma_1m');
            const c = a && JOGO.classesForItem(String(a).split('#')[0]);
            if (c && c.length === 1) return c[0];
        } catch (e) {}
        return localStorage.getItem('arc_ultimo_heroi') || '';
    }
    function melhorQueEquipado(pbid, it) {
        const cl = minhaClasse();
        if (it.classes && cl && !it.classes.includes(cl)) return false;
        try {
            const AC = JOGO.ArcChar;
            const slots = AC.slotsOfCategory(AC.categoryOf(pbid)) || [];
            if (!slots.length) return false;
            const poder = JOGO.itemPowerValue(pbid);
            let pior = Infinity;
            for (const sl of slots) {
                const eq = AC.equippedAt(sl);
                if (!eq) return true;
                pior = Math.min(pior, JOGO.itemPowerValue(eq));
            }
            return poder > pior;
        } catch (e) { return true; }
    }
    let guardados = [];
    function guardar(el, it, motivo) {
        pulados.add(el.dataset.pbid);
        guardados.push(it.nome);
        return false;
    }
    function precoTabela(it) {
        const lend = it.rar === 'LENDÁRIO';
        if (it.cat === 'A') return lend ? cfg.precoALend : cfg.precoA;
        return lend ? cfg.precoBLend : cfg.precoB;
    }
    const setValor = (inp, v) => {
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
        inp.focus(); set.call(inp, String(v));
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        inp.dispatchEvent(new Event('change', { bubbles: true }));
    };
    async function abrirServico(svc) {
        const fechar = document.querySelector('.up-city-close');
        if (visivel(fechar)) { clicar(fechar); await espera(400); }
        if (!visivel(document.querySelector(`.svc-row[data-svc="${svc}"]`))) { clicar(document.querySelector('.rtp-servicos')); await espera(900); }
        const row = document.querySelector(`.svc-row[data-svc="${svc}"]`);
        if (!visivel(row)) return null;
        clicar(row); await espera(1300);
        return todos('.up-panel').filter(visivel).pop() || null;
    }
    function fecharServico() { const x = document.querySelector('.up-city-close'); if (visivel(x)) clicar(x); }
    async function percorrerMochila(p, fn, filtro) {
        const views = todos('.kv-btn', p).filter((b) => !b.classList.contains('locked')).map((b) => b.dataset.pbview);
        for (const v of (views.length ? views : ['1'])) {
            const bv = p.querySelector(`.kv-btn[data-pbview="${v}"]`);
            if (bv && !bv.classList.contains('active')) { clicar(bv); await espera(600); }
            if (filtro) { const f = p.querySelector(`.inv-filter[data-pbfilter="${filtro}"]`); if (f && !f.classList.contains('active')) { clicar(f); await espera(500); } }
            const pags = todos('.inv-aba[data-pbpage]', p).map((b) => b.dataset.pbpage);
            for (const pg of (pags.length ? pags : ['1'])) {
                const bp = p.querySelector(`.inv-aba[data-pbpage="${pg}"]`);
                if (bp && !bp.classList.contains('active')) { clicar(bp); await espera(500); }
                for (let guarda = 0; guarda < 40; guarda++) {
                    if (chefeChamando() || !cfg.ligado) return 'chefe';
                    const itens = todos('.char-inv-item[data-pbid]', p).filter(visivel);
                    let mexeu = false;
                    for (const el of itens) {
                        const r = await fn(el, infoItem(el.dataset.pbid));
                        if (r === 'parar') return 'parar';
                        if (r === true) { mexeu = true; break; }
                    }
                    if (!mexeu) break;
                }
            }
        }
        return 'ok';
    }
    const pulados = new Set();
    async function venderNoFerreiro() {
        const p = await abrirServico('ferreiro');
        if (!p || !/Ferreiro/.test(txtV(p))) { fecharServico(); return 0; }
        let vendidos = 0;
        const r = await percorrerMochila(p, async (el, it) => {
            if (!it.equip || it.rar !== 'COMUM' || it.noSell || pulados.has(el.dataset.pbid)) return false;
            if (/\+\d/.test(txtV(el))) { pulados.add(el.dataset.pbid); return false; }
            if (melhorQueEquipado(el.dataset.pbid, it)) return guardar(el, it, 'da sua classe e melhor que o equipado');
            const antes = todos('.char-inv-item[data-pbid]', p).length;
            clicar(el); await espera(450);
            const box = document.getElementById('cfmBox');
            if (visivel(box) && /vend/i.test(txtV(box))) { clicar(document.getElementById('cfmYes')); await espera(400); }
            if (todos('.char-inv-item[data-pbid]', p).length < antes || !document.contains(el)) { vendidos++; rel.vendas.ferreiro++; return true; }
            pulados.add(el.dataset.pbid); return false;
        });
        fecharServico();
        if (vendidos) evento(`Ferreiro: vendi ${vendidos} item(ns) comum(ns)`);
        return r === 'chefe' ? -1 : vendidos;
    }
    async function anunciarNoValtor() {
        const p = await abrirServico('valtor');
        if (!p || !p.querySelector('.rmk-fita[data-rview="vender"]')) { fecharServico(); return 0; }
        clicar(p.querySelector('.rmk-htab[data-mtab="comprar"]')); await espera(500);
        clicar(p.querySelector('.rmk-fita[data-rview="vender"]')); await espera(1100);
        const banca = () => { const m = txtV(p).match(/Minha Banca \((\d+)\/(\d+)\)/); return m ? [+m[1], +m[2]] : [0, 20]; };
        let anunciados = 0;
        let resultado = 'ok';
        for (const rar of ['LENDÁRIO', 'ÉPICO', 'RARO']) {
            resultado = await percorrerMochila(p, async (el, it) => {
                if (!it.equip || it.rar !== rar || !/^[AB]$/.test(it.cat) || it.noSell || pulados.has(el.dataset.pbid)) return false;
                if (ehExcecao(it)) { pulados.add(el.dataset.pbid); return false; }
                if (melhorQueEquipado(el.dataset.pbid, it)) return guardar(el, it, 'da sua classe e melhor que o equipado');
                const [n, max] = banca();
                if (n >= max) { evento(`Valtor: banca cheia (${n}/${max})`); return 'parar'; }
                clicar(el); await espera(1100);
                const f = p.querySelector('.rmk-form');
                if (!f || !f.querySelector('#btnMktSell')) { pulados.add(el.dataset.pbid); return false; }
                clicar(f.querySelector('[data-rmodo="venda"]')); await espera(250);
                clicar(f.querySelector('[data-mcur="gold"]')); await espera(800);
                const media = parseFloat((txtV(f.querySelector('.rmk-media .rmk-preco')) || '').replace(/\./g, '').replace(',', '.'));
                let preco, como;
                if (media > 0 && !/Ninguém mais está vendendo/i.test(txtV(f))) {
                    preco = Math.max(1, Math.floor(media * (1 - cfg.descontoMercado / 100)));
                    como = `mercado ${Math.round(media)} −${cfg.descontoMercado}%`;
                } else { preco = precoTabela(it); como = 'tabela'; }
                const inp = f.querySelector('input[type=number]');
                if (!inp) { pulados.add(el.dataset.pbid); return false; }
                setValor(inp, preco); await espera(300);
                if (chefeChamando()) return 'parar';
                const antes = n;
                clicar(f.querySelector('#btnMktSell')); await espera(1300);
                const box = document.getElementById('cfmBox');
                if (visivel(box) && /anunci|vender|confirm/i.test(txtV(box))) { clicar(document.getElementById('cfmYes')); await espera(800); }
                if (banca()[0] > antes) {
                    anunciados++; rel.vendas.leilao++; rel.vendas.lista.push({ hora: Date.now(), nome: it.nome, rar: it.rar, cat: it.cat, preco, como });
                    if (rel.vendas.lista.length > 100) rel.vendas.lista.shift();
                    evento(`Valtor: ${it.nome} (${RAR_NOME[it.rar] || it.rar} ${it.cat}) por ${num(preco)} ouro · ${como}`);
                    return true;
                }
                pulados.add(el.dataset.pbid); return false;
            }, rar);
            if (resultado !== 'ok') break;
        }
        const todosF = p.querySelector('.inv-filter[data-pbfilter=""]'); if (todosF) clicar(todosF);
        fecharServico();
        return resultado === 'chefe' ? -1 : anunciados;
    }
    async function equiparMelhores() {
        const ov = document.getElementById('rivOverlay');
        const aberto = ov && visivel(ov.querySelector('.riv-win'));
        if (!aberto) { clicar(document.querySelector('.rtp-mochila')); await espera(900); }
        const b = todos('#rivOverlay .riv-act, #rivOverlay button').find((x) => visivel(x) && /Equipar os melhores/i.test(txtV(x)));
        if (b) {
            clicar(b); await espera(900);
            const box = document.getElementById('cfmBox');
            if (visivel(box) && /equip/i.test(txtV(box))) { clicar(document.getElementById('cfmYes')); await espera(600); }
        }
        if (!aberto) todos('#rivOverlay .riv-x').filter(visivel).forEach((x) => clicar(x));
        await espera(300);
        return !!b;
    }
    async function rodarVendas() {
        comprando = true;
        try {
            guardados = [];
            baseNasceu = ultimoNasceu();
            if (!chefeChamando()) { status('vendendo: equipando os melhores'); await equiparMelhores(); }
            if (cfg.vendaLeilao && !chefeChamando()) { status('vendendo: anunciando no Valtor'); await anunciarNoValtor(); }
            if (cfg.vendaFerreiro && !chefeChamando()) { status('vendendo: comuns no Ferreiro'); await venderNoFerreiro(); }
            if (baseNasceu !== null && ultimoNasceu() !== baseNasceu) { evento('chefe nasceu: parei as vendas'); ultimo['busca'] = 0; }
            if (guardados.length) evento(`guardei ${guardados.length} item(ns) da sua classe melhores que o equipado: ${guardados.slice(0, 3).join(', ')}${guardados.length > 3 ? '…' : ''}`);
            salvarRel();
        } catch (e) { console.error('[ARC bot] vendas', e); evento('vendas: ' + e.message); fecharServico(); }
        finally { comprando = false; baseNasceu = null; }
    }

        // ===================== CAPTCHA (v2.9.2) =====================
    const CAP_TITULO = /Confirme que (é |e )?voc[eê]/i;
    const CAP_INSTR = /digite os n[uú]meros/i;
    const CAP_MAX_TENT = 4;
    let captchaDesde = 0, captchaAvisado = 0;
    let captchaTent = 0, captchaLendo = false, captchaChave = '', captchaMeuValor = '', captchaUltima = 0;
    let captchaFalhouNa = '';
    let carregandoTess = null, capWorker = null;

    function carregarTesseract() {
        if (typeof Tesseract !== 'undefined') return Promise.resolve();
        if (carregandoTess) return carregandoTess;
        carregandoTess = new Promise((resolve, reject) => {
            const falhar = (e) => { carregandoTess = null; reject(e); };
            GM_xmlhttpRequest({
                method: 'GET',
                url: 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js',
                onload: (r) => {
                    try {
                        if (r.status !== 200) throw new Error('HTTP ' + r.status);
                        (0, eval)(r.responseText);
                        if (typeof Tesseract === 'undefined') throw new Error('a biblioteca não exportou o Tesseract');
                        resolve();
                    } catch (e) { falhar(e); }
                },
                onerror: () => falhar(new Error('a rede bloqueou o download do OCR')),
                ontimeout: () => falhar(new Error('tempo esgotado baixando o OCR')),
                timeout: 25000,
            });
        });
        return carregandoTess;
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

    // devolve data URL, ou a string 'CORS' quando o canvas está bloqueado
    function prepararImagem(origem, limiar, minViz) {
        try {
            const S = 4;
            const w = origem.naturalWidth || origem.width || 0, h = origem.naturalHeight || origem.height || 0;
            if (!w || !h) return null;
            const cv = document.createElement('canvas');
            cv.width = Math.min(w * S, 1400); cv.height = Math.max(1, Math.round(h * (cv.width / w)));
            const cx = cv.getContext('2d', { willReadFrequently: true });
            cx.imageSmoothingEnabled = true;
            cx.drawImage(origem, 0, 0, cv.width, cv.height);
            const d = cx.getImageData(0, 0, cv.width, cv.height);
            const p = d.data, W = cv.width, H = cv.height, N = W * H;
            const bin = new Uint8Array(N);
            for (let i = 0, j = 0; j < N; i += 4, j++) {
                bin[j] = (0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]) < limiar ? 1 : 0;
            }
            const out = new Uint8Array(N);
            for (let y = 1; y < H - 1; y++) {
                for (let x = 1; x < W - 1; x++) {
                    const i = y * W + x;
                    if (!bin[i]) continue;
                    let n = 0;
                    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (bin[i + dy * W + dx]) n++;
                    if (n >= minViz) out[i] = 1;
                }
            }
            for (let i = 0, j = 0; j < N; i += 4, j++) {
                const v = out[j] ? 0 : 255;
                p[i] = p[i + 1] = p[i + 2] = v; p[i + 3] = 255;
            }
            cx.putImageData(d, 0, 0);
            return cv.toDataURL('image/png');
        } catch (e) {
            if (e && e.name === 'SecurityError') return 'CORS';
            return null;
        }
    }

    function baixarImagem(url) {
        return new Promise((resolve) => {
            try {
                GM_xmlhttpRequest({
                    method: 'GET', url, responseType: 'arraybuffer',
                    onload: (r) => {
                        try { resolve(URL.createObjectURL(new Blob([r.response], { type: 'image/png' }))); }
                        catch (e) { resolve(null); }
                    },
                    onerror: () => resolve(null), ontimeout: () => resolve(null), timeout: 8000,
                });
            } catch (e) { resolve(null); }
        });
    }

    async function workerCap() {
        if (capWorker) return capWorker;
        evento('captcha: iniciando motor de OCR (a primeira vez baixa os dados, pode demorar)');
        capWorker = await Tesseract.createWorker('eng', 1, {
            workerPath: 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',
            corePath: 'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1/',
            langPath: 'https://tessdata.projectnaptha.com/4.0.0',
        });
        await capWorker.setParameters({ tessedit_char_whitelist: '0123456789', tessedit_pageseg_mode: '8' });
        evento('captcha: motor de OCR pronto');
        return capWorker;
    }

    async function rodarVariantes(origem, w, variantes) {
        let melhor = null, algumCanvas = false;
        for (const va of variantes) {
            const url = prepararImagem(origem, va.l, va.v);
            if (!url) continue;
            if (url === 'CORS') return { cors: true, melhor: null };
            algumCanvas = true;
            try { localStorage.setItem('arcBotCapImg', url); } catch (e) {}
            const r = await w.recognize(url);
            const txt = ((r.data.text || '').replace(/\D/g, '')).trim();
            const conf = r.data.confidence || 0;
            evento(`captcha: limiar ${va.l} leu "${txt || 'nada'}" (${Math.round(conf)}%)`);
            if (txt.length === 4 && (!melhor || conf > melhor.conf)) melhor = { txt, conf };
        }
        return { cors: !algumCanvas, melhor };
    }

    async function lerCaptcha(img) {
        const variantes = [{ l: 105, v: 4 }, { l: 140, v: 5 }, { l: 175, v: 5 }];
        const w = await workerCap();
        const primeira = await rodarVariantes(img, w, variantes);
        if (!primeira.cors && primeira.melhor) return primeira.melhor;

        const src = img.currentSrc || img.src || '';
        if (!/^https?:/i.test(src)) {
            evento('captcha: canvas bloqueado e sem URL para baixar a imagem');
            return primeira.melhor;
        }
        evento('captcha: canvas bloqueado, baixando a imagem pela rede');
        const obj = await baixarImagem(src);
        if (!obj) { evento('captcha: não consegui baixar a imagem'); return primeira.melhor; }
        try {
            const cru = new Image();
            cru.crossOrigin = 'anonymous';
            await new Promise((ok, ko) => { cru.onload = ok; cru.onerror = ko; cru.src = obj; });
            const segunda = await rodarVariantes(cru, w, variantes);
            return segunda.melhor || primeira.melhor;
        } catch (e) {
            evento('captcha: a imagem baixada não abriu (' + e.message + ')');
            return primeira.melhor;
        } finally { URL.revokeObjectURL(obj); }
    }

    async function digitarNoCampo(inp, texto) {
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
        inp.focus();
        try { inp.click(); } catch (e) {}
        if (inp.isContentEditable) {
            inp.textContent = '';
            document.execCommand('insertText', false, texto);
            return (inp.textContent || '').trim();
        }
        set.call(inp, '');
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        let acc = '';
        for (const ch of texto) {
            const antes = inp.value;
            const base = { key: ch, code: 'Digit' + ch, keyCode: ch.charCodeAt(0), bubbles: true, cancelable: true };
            inp.dispatchEvent(new KeyboardEvent('keydown', base));
            inp.dispatchEvent(new KeyboardEvent('keypress', base));
            acc += ch;
            await espera(70);
            if (inp.value === antes) {
                set.call(inp, acc);
                inp.dispatchEvent(new InputEvent('input', { bubbles: true, data: ch, inputType: 'insertText' }));
            } else {
                acc = inp.value;
            }
            inp.dispatchEvent(new KeyboardEvent('keyup', base));
        }
        inp.dispatchEvent(new Event('change', { bubbles: true }));
        if (inp.value !== texto) {
            evento('captcha: as teclas não pegaram, escrevendo direto no campo');
            set.call(inp, texto);
            inp.dispatchEvent(new InputEvent('input', { bubbles: true, data: texto, inputType: 'insertText' }));
            inp.dispatchEvent(new Event('change', { bubbles: true }));
        }
        return inp.value;
    }

    async function confirmarCaptcha(c) {
        const ok = Array.from(c.jan.querySelectorAll('button, [role="button"], a')).find((b) =>
            visivel(b) && /entrar|confirmar|enviar|verificar|validar|^ok$/i.test((b.innerText || '').trim()));
        if (ok) { clicar(ok); return 'botão'; }
        for (const tipo of ['keydown', 'keypress', 'keyup']) {
            c.inp.dispatchEvent(new KeyboardEvent(tipo, { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
        }
        return 'Enter';
    }

    async function tentarResolverCaptcha(c, forcar) {
        if (captchaLendo) { if (forcar) evento('captcha: já estou lendo, aguarde'); return; }
        if (!forcar && captchaTent >= CAP_MAX_TENT) return;
        const chaveAgora = c.img.currentSrc || c.img.src || '';
        if (!forcar && captchaFalhouNa && chaveAgora && chaveAgora === captchaFalhouNa) {
            if (pode('log-falhou-mesma', 5000)) evento('captcha: já falhei nesta imagem, esperando trocar');
            return;
        }
        if ((c.inp.value || '').trim()) { if (forcar) evento('captcha: o campo já tem "' + c.inp.value + '"'); return; }
        if (!cfg.captchaAuto && !forcar) { if (pode('log-cap-off', 4000)) evento('captcha: automático desligado nas Funções'); return; }
        captchaLendo = true;
        try {
            if (typeof Tesseract === 'undefined') {
                evento('captcha: motor ausente, baixando');
                try { await carregarTesseract(); } catch (e) { evento('captcha: ' + e.message); return; }
            }
            evento(`captcha: lendo <${c.img.tagName.toLowerCase()}> de ${Math.round(c.img.getBoundingClientRect().width)}px (tentativa ${captchaTent + 1}/${CAP_MAX_TENT})`);
            const r = await lerCaptcha(c.img);
            if (!r) {
                evento('captcha: nenhuma leitura deu 4 dígitos');
                captchaFalhouNa = chaveAgora;
                captchaTent++;
                return;
            }
            if ((c.inp.value || '').trim()) { evento('captcha: o campo foi preenchido por você, não sobrescrevo'); return; }
            const gravado = await digitarNoCampo(c.inp, r.txt);
            captchaMeuValor = gravado;
            captchaUltima = Date.now();
            evento(`captcha: digitei "${gravado}" (confiança ${Math.round(r.conf)}%)`);
            if (gravado !== r.txt) evento(`captcha: o campo mostrou "${gravado}" e não "${r.txt}"`);
            await espera(400);
            if (!(c.inp.value || '').trim()) {
                evento('captcha: o campo esvaziou antes do envio, marquei a imagem como falha');
                captchaFalhouNa = chaveAgora;
                captchaTent++;
                return;
            }
            const como = await confirmarCaptcha(c);
            evento('captcha: enviei por ' + como);
            captchaTent++;
            captchaChave = chaveAgora;
        } catch (e) {
            console.error('[ARC bot] captcha', e);
            evento('captcha: erro (' + e.message + ')');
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
        if (!pode('cap-busca', captchaDesde ? 1500 : 1000)) return !!captchaDesde;
        const c = acharJanelaCaptcha();
        if (!c) {
            if (captchaDesde) {
                captchaDesde = 0; captchaAvisado = 0; captchaTent = 0;
                captchaChave = ''; captchaMeuValor = ''; captchaUltima = 0; captchaFalhouNa = '';
                bannerCaptcha(false);
                evento('captcha resolvido: voltando ao normal');
            }
            return false;
        }
        const agora = Date.now();
        if (!captchaDesde) {
            captchaDesde = agora;
            captchaTent = 0; captchaChave = ''; captchaMeuValor = ''; captchaUltima = 0; captchaFalhouNa = '';
            evento('CAPTCHA na tela: bot pausado');
            bannerCaptcha(true);
            avisar('ARC: CAPTCHA!', 'Vou tentar resolver sozinho. Se falhar, abra o jogo.', 'rotating_light', 5, true);
            captchaAvisado = agora;
        }

        const atual = c.img.currentSrc || c.img.src || '';
        if (captchaChave && atual && atual !== captchaChave) {
            captchaChave = atual;
            if ((c.inp.value || '').trim() === captchaMeuValor) setValor(c.inp, '');
            captchaMeuValor = '';
            if (pode('log-trocou', 2500)) evento('captcha: a imagem trocou');
        }

        if (captchaMeuValor && captchaTent >= 1 && captchaTent < CAP_MAX_TENT &&
            agora - captchaUltima > 8000 && (c.inp.value || '').trim() === captchaMeuValor) {
            setValor(c.inp, '');
            captchaMeuValor = '';
            evento('captcha: não passou, limpei o campo');
        }

        if (agora - captchaAvisado > 30000) {
            captchaAvisado = agora;
            const restam = CAP_MAX_TENT - captchaTent;
            avisar('ARC: CAPTCHA! bot pausado', restam > 0
                ? `Tentando resolver sozinho (${captchaTent}/${CAP_MAX_TENT}). Abra o jogo se falhar.`
                : `Tentei ${CAP_MAX_TENT}x e não passou. Abra o jogo e resolva.`, 'rotating_light', 5, true);
        }

        tentarResolverCaptcha(c);
        return true;
    }

    // ===================== LAÇO PRINCIPAL =====================
    let entradas = 0;
    let ultimoEvento = '';
    function tick() {
        try { lerChat(); } catch (e) {}
        if (!cfg.ligado) return;
        try { if (conferirCaptcha()) { status('CAPTCHA na tela: resolvendo'); return; } } catch (e) { console.error('[ARC bot] captcha', e); }
        if (comprando) return;
        try {
            { const box = document.getElementById('cfmBox');
              if (visivel(box) && /Pausar caçada e enfrentar|caçada será pausada/i.test(txtV(box))) { clicar(document.getElementById('cfmYes')); status('entrando (pausei a Caçada)'); return; } }
            if (pode('popup', 2000)) fecharPopups();
            if (pode('vigia', 5000)) { conferirConexao(); conferirTravamento(); }
            if (pode('mochila', 30000)) conferirMochila();
            if (sorteioAberto()) { status('sorteio em andamento: aguardando'); return; }
            if (naArena()) {
                acompanharLuta();
                fecharJanelaChefe();
                garantirAutomatico();
                if (cfg.usarPocoes) usarPocoes();
                if (cfg.usarSkills) usarHabilidades();
                status('lutando');
                return;
            }
            fecharLuta();
            autoLigadoNestaArena = false;
            if (cfg.ovos && pode('ovos', 300000)) { rodarOvos(); return; }
            if (cfg.cacada && pode('cacada', 60000)) { rodarCacada(); return; }
            if (!cfg.entrarChefes) {
                status('entrada em chefes desligada');
                if ((cfg.vendaLeilao || cfg.vendaFerreiro) && pode('vendas', cfg.vendaIntervalo * 60000)) rodarVendas();
                return;
            }
            procurarChefe();
        } catch (e) {
            status('erro: ' + e.message);
            console.error('[ARC bot]', e);
        }
    }
    setInterval(tick, TICK_MS);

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
 <button class="mestre" id="arcbot-liga"></button><button class="ib" id="arcbot-min" title="Minimizar">–</button></div>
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
  <div style="margin-top:8px"><button class="bt sec" id="arcbot-teste">Testar aviso no celular</button></div>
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
    const eventos = [];
    function evento(msg) {
        ultimoEvento = msg;
        eventos.unshift({ t: Date.now(), msg });
        if (eventos.length > 30) eventos.pop();
        desenharLog();
    }
    function desenharLog() {
        $('arcbot-log').innerHTML = eventos.slice(0, 10).map((e) => `<div><em>${hora(e.t)}</em>${esc(e.msg)}</div>`).join('') || '<div style="opacity:.5">nada ainda</div>';
    }

    // ----- funções liga/desliga -----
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
        ['captchaAuto', 'Resolver captcha por OCR', 'só os de número; 3 tentativas e depois chama você'],
    ];
    function desenharFuncoes() {
        $('arcbot-func').innerHTML = FUNCOES.map(([k, t, s]) =>
            `<div class="tg" data-k="${k}"><div>${t}<small>${s}</small></div><div class="sw ${cfg[k] ? 'on' : ''}"></div></div>`).join('');
    }
    $('arcbot-func').addEventListener('click', (e) => {
        const tg = e.target.closest('.tg'); if (!tg) return;
        const k = tg.dataset.k; cfg[k] = !cfg[k]; salvar(); desenharFuncoes();
        evento(`${FUNCOES.find((f) => f[0] === k)[1]}: ${cfg[k] ? 'ligado' : 'desligado'}`);
    });

    // ----- campos de ajuste -----
    painel.querySelectorAll('[data-cfg]').forEach((inp) => {
        const k = inp.dataset.cfg;
        inp.value = cfg[k] == null ? '' : cfg[k];
        inp.addEventListener('change', () => {
            if (inp.type === 'number') { const v = parseFloat(inp.value); if (!isNaN(v)) cfg[k] = v; inp.value = cfg[k]; }
            else cfg[k] = /buffs|skills|avisarRaridades/.test(k) ? inp.value.toUpperCase().replace(/\s/g, '') : inp.value.trim().replace(/^https?:\/\/ntfy\.sh\//i, '');
            salvar();
        });
        inp.addEventListener('keydown', (e) => e.stopPropagation(), true);
    });
    $('arcbot-dif').value = String(cfg.cacadaDif || 0);
    $('arcbot-dif').addEventListener('change', (e) => {
        cfg.cacadaDif = +e.target.value; salvar();
        cac.naoLiberada = {}; cac.tetoAte = 0; ultimo['cacada'] = 0;
        evento('Caçada: ' + (cfg.cacadaDif ? DIFS_CAC[cfg.cacadaDif - 1] : 'mais alta (auto)'));
    });
    $('arcbot-dif').addEventListener('keydown', (e) => e.stopPropagation(), true);
    $('arcbot-teste').addEventListener('click', () => {
        if (!cfg.ntfy) { evento('defina o tópico do ntfy primeiro'); return; }
        avisar('ARC: teste do bot', 'Se chegou no celular, os avisos estão funcionando.', 'white_check_mark', 3, true);
        evento('aviso de teste enviado');
    });

    // ----- exceções -----
    $('ex-cl').innerHTML = '<option value="">Qualquer classe</option>' + Object.entries(CLASSES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
    const descExc = (r) => `${r.classe ? CLASSES[r.classe] : 'Qualquer classe'} · ${r.cat ? 'Categoria ' + r.cat : 'Cat. A ou B'} · ${r.rar ? RAR_NOME[r.rar] : 'qualquer raridade'}`;
    function desenharExc() {
        $('arcbot-exc').innerHTML = (cfg.excecoes || []).map((r, i) => `<div class="exc"><span>${esc(descExc(r))}</span><button class="x" data-i="${i}" title="remover">✕</button></div>`).join('') ||
            '<div style="opacity:.5;padding:4px 2px">nenhuma — tudo que se encaixa é vendido</div>';
    }
    $('arcbot-exc').addEventListener('click', (e) => {
        const b = e.target.closest('.x'); if (!b) return;
        cfg.excecoes.splice(+b.dataset.i, 1); salvar(); desenharExc(); pulados.clear();
    });
    $('ex-add').addEventListener('click', () => {
        const r = { classe: $('ex-cl').value, cat: $('ex-cat').value, rar: $('ex-rar').value };
        if (!r.classe && !r.cat && !r.rar && !confirm('Essa exceção bloqueia TODAS as vendas no Valtor. Continuar?')) return;
        cfg.excecoes = cfg.excecoes || []; cfg.excecoes.push(r); salvar(); desenharExc();
    });
    $('arcbot-vender').addEventListener('click', () => {
        if (comprando) { evento('já estou ocupado; tento já já'); return; }
        if (chefeChamando()) { evento('tem chefe agora; vendo depois'); return; }
        pulados.clear(); ultimo['vendas'] = Date.now(); rodarVendas();
    });

    // ----- abas, minimizar, arrastar -----
    painel.querySelector('.abas').addEventListener('click', (e) => {
        const a = e.target.closest('.aba'); if (!a) return;
        painel.querySelectorAll('.aba').forEach((x) => x.classList.toggle('on', x === a));
        painel.querySelectorAll('.pag').forEach((x) => x.classList.toggle('on', x.dataset.p === a.dataset.p));
        if (a.dataset.p === 'rel') desenharRelatorio();
    });
    $('arcbot-min').addEventListener('click', () => { painel.classList.toggle('min'); localStorage.setItem('arcBotMin', painel.classList.contains('min') ? '1' : ''); });
    if (localStorage.getItem('arcBotMin')) painel.classList.add('min');
    (() => {
        const cab = painel.querySelector('.cab'); let dx = 0, dy = 0, arr = false;
        try { const pos = JSON.parse(localStorage.getItem('arcBotPos') || 'null'); if (pos) Object.assign(painel.style, { left: pos.l + 'px', top: pos.t + 'px', bottom: 'auto' }); } catch (e) {}
        cab.addEventListener('mousedown', (e) => { if (e.target.closest('button')) return; arr = true; const r = painel.getBoundingClientRect(); dx = e.clientX - r.left; dy = e.clientY - r.top; e.preventDefault(); });
        document.addEventListener('mousemove', (e) => { if (!arr) return; painel.style.left = Math.max(0, e.clientX - dx) + 'px'; painel.style.top = Math.max(0, e.clientY - dy) + 'px'; painel.style.bottom = 'auto'; });
        document.addEventListener('mouseup', () => { if (!arr) return; arr = false; const r = painel.getBoundingClientRect(); localStorage.setItem('arcBotPos', JSON.stringify({ l: r.left, t: r.top })); });
    })();

    // ----- relatório -----
    function desenharRelatorio() {
        const dur = Math.max(1, Math.round((Date.now() - rel.inicio) / 60000));
        const ch = rel.chefes;
        const comDano = ch.filter((c) => c.pct > 0);
        const media = comDano.length ? (comDano.reduce((a, c) => a + c.pct, 0) / comDano.length).toFixed(1) : '–';
        const primeiro = ch.filter((c) => c.pos === 1).length;
        const porRar = {};
        rel.premios.forEach((p) => { porRar[p.rar || '?'] = (porRar[p.rar || '?'] || 0) + 1; });
        const rars = RARIDADES.filter((r) => porRar[r]).map((r) => `${porRar[r]} ${r.toLowerCase()}`).join(' · ') || 'nenhum ainda';
        const linhas = ch.slice(-10).reverse().map((c) =>
            `<tr><td>${hora(c.hora)}</td><td>${esc(c.nome)}</td><td style="text-align:right">${c.pct ? c.pct.toFixed(1) + '%' : '–'}</td>` +
            `<td style="text-align:center">${c.pos ? c.pos + 'º' : '–'}</td><td>${c.premio ? esc(c.premio) : '<span style="opacity:.5">–</span>'}</td></tr>`).join('');
        const vendas = (rel.vendas.lista || []).slice(-8).reverse().map((v) =>
            `<tr><td>${hora(v.hora)}</td><td>${esc(v.nome)}</td><td>${esc((RAR_NOME[v.rar] || v.rar) + ' ' + v.cat)}</td><td style="text-align:right">${num(v.preco)}</td></tr>`).join('');
        elRel.innerHTML =
            `<div class="lin"><span>Sessão</span><span>desde ${hora(rel.inicio)} (${dur} min)</span></div>` +
            `<div class="lin"><span>Chefes</span><span>${ch.length} · dano médio ${media}% · ${primeiro}x em 1º</span></div>` +
            `<div class="lin"><span>Prêmios</span><span>${rel.premios.length} (${rars})</span></div>` +
            `<div class="lin"><span>Poções usadas</span><span>${num(rel.pocoes.vida)} / ${num(rel.pocoes.mana)} / ${num(rel.pocoes.resistencia)}</span></div>` +
            `<div class="lin"><span>Compras no Magnus</span><span>${rel.lotes} lote(s) · ${num(rel.ouro)} ouro</span></div>` +
            `<div class="lin"><span>Vendas</span><span>${rel.vendas.leilao} no Valtor · ${rel.vendas.ferreiro} no Ferreiro</span></div>` +
            (linhas ? `<div class="sec">Últimos chefes</div><table>${linhas}</table>` : '') +
            (vendas ? `<div class="sec">Últimos anúncios</div><table>${vendas}</table>` : '') +
            `<div style="margin-top:8px"><button class="bt sec" id="arcbot-zerar">Zerar relatório</button></div>`;
        elRel.querySelector('#arcbot-zerar').onclick = () => { if (confirm('Zerar o relatório da sessão?')) { rel = relNovo(); salvarRel(); desenharRelatorio(); } };
    }
    setInterval(() => { if (elRel.parentElement && elRel.classList.contains('on')) desenharRelatorio(); salvarRel(); }, 5000);

    function lerBanca() {
        const m = txtV(document.querySelector('.up-panel.rmk-on') || null).match(/Minha Banca \((\d+)\/(\d+)\)/);
        if (m) bancaVista = `${m[1]}/${m[2]}`;
        return bancaVista;
    }
    let bancaVista = '–';
    function atualizarPainel() {
        elLiga.textContent = cfg.ligado ? 'LIGADO' : 'DESLIGADO';
        elLiga.className = 'mestre ' + (cfg.ligado ? 'on' : 'off');
        $('c-ent').textContent = num(rel.chefes.length);
        $('c-pre').textContent = num(rel.premios.length);
        $('c-anu').textContent = num(rel.vendas.leilao);
        $('c-fer').textContent = num(rel.vendas.ferreiro);
        $('l-cac').textContent = !cfg.cacada ? 'desligada' : (cac.ativa ? `${cac.dif || 'ligada'} · onda ${cac.onda}` : 'conferindo') + ` · alvo: ${cfg.cacadaDif ? DIFS_CAC[cfg.cacadaDif - 1] : 'mais alta'}`;
        $('l-pot').textContent = POCOES.map((p) => { const q = qtdNaBarra(p.botao); return isNaN(q) ? '–' : q; }).join(' / ');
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
        if (cfg.ligado) status('ligado');
        evento(cfg.ligado ? 'bot ligado' : 'bot desligado');
    }
    elLiga.addEventListener('click', alternar);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'F8' && e.isTrusted) { e.preventDefault(); alternar(); }
    });
    desenharFuncoes(); desenharExc(); desenharLog();
    setInterval(atualizarPainel, 2000);
    atualizarPainel();
})();
