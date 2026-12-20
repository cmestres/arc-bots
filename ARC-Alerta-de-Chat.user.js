// ==UserScript==
// @name         ARC - Alerta de Chat
// @namespace    arc-alerta-chat
// @version      1.1.1
// @description  Manda um aviso no celular (ntfy) quando alguém escreve no chat uma das palavras-chave que você escolher. Roda ao lado de qualquer bot, sem mexer nele.
// @match        *://arcmmo.com/*
// @match        *://*.arcmmo.com/*
// @noframes
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @connect      ntfy.sh
// @run-at       document-idle
// ==/UserScript==

(function () {
    'use strict';
    if (window.top !== window.self) return;
    const VERSAO = '1.1.1';

    // ===================== CONFIGURAÇÃO =====================
    const PADRAO = {
        ligado: true,
        ntfy: '',                    // tópico (o mesmo do bot, ex.: arc-cayetano-xxxx)
        palavras: [],                // palavras ou frases
        canais: { geral: true, cla: true, grupo: true },
        palavraInteira: true,        // "pt" não pega "ptbr"
        meuNick: true,               // também avisa quando alguém escreve o seu nick
        ignorarMeus: true,           // não avisa as suas próprias mensagens
        espera: 60,                  // segundos sem repetir aviso da mesma palavra pelo mesmo jogador
        destacar: true,
        conversa: true,              // v1.1: manda junto as outras linhas seguidas da mesma pessoa              // pinta a mensagem no chat do jogo
        som: false,                  // bipe no navegador
        ignorados: [],               // jogadores que nunca geram aviso
        min: false,
        pos: null,
    };
    let cfg;
    try { cfg = Object.assign({}, PADRAO, JSON.parse(GM_getValue('cfg', '{}'))); } catch (e) { cfg = Object.assign({}, PADRAO); }
    cfg.canais = Object.assign({}, PADRAO.canais, cfg.canais || {});
    const salvar = () => GM_setValue('cfg', JSON.stringify(cfg));
    let historico = [];
    try { historico = JSON.parse(GM_getValue('hist', '[]')); } catch (e) {}
    let contagem = +GM_getValue('contagem', 0) || 0;

    const CANAIS = [
        { id: 'geral', nome: 'Geral', sel: '#hudChatMsgs' },
        { id: 'cla', nome: 'Clã', sel: '#hudClaMsgs' },
        { id: 'grupo', nome: 'Grupo', sel: '#hudGrupoMsgs' },
    ];

    // ===================== TEXTO =====================
    const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
    const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const txt = (e) => (e ? (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim() : '');
    function meuNick() {
        const m = document.querySelector('.fc-msg.mine .fc-nick');
        if (m) return txt(m).replace(/:$/, '');
        return txt(document.querySelector('.rpv-nome, .hud-nome, #pNome')) || '';
    }
    function bate(texto, palavra) {
        const t = norm(texto), p = norm(palavra);
        if (!p) return false;
        if (!cfg.palavraInteira) return t.includes(p);
        return new RegExp('(^|[^a-z0-9])' + esc(p) + '($|[^a-z0-9])').test(t);
    }

    // ===================== AVISO =====================
    function ntfy(titulo, msg, tags, prio) {
        if (!cfg.ntfy) return Promise.resolve(false);
        return new Promise((ok) => {
            GM_xmlhttpRequest({
                method: 'POST', url: 'https://ntfy.sh/',
                headers: { 'Content-Type': 'application/json' },
                data: JSON.stringify({ topic: cfg.ntfy, title: titulo, message: msg, tags: tags || ['speech_balloon'], priority: prio || 4 }),
                onload: (r) => ok(r.status >= 200 && r.status < 300),
                onerror: () => ok(false), ontimeout: () => ok(false), timeout: 10000,
            });
        });
    }
    function bipe() {
        try {
            const a = new (window.AudioContext || window.webkitAudioContext)();
            const o = a.createOscillator(), g = a.createGain();
            o.frequency.value = 880; g.gain.value = 0.08; o.connect(g); g.connect(a.destination);
            o.start(); setTimeout(() => { o.stop(); a.close(); }, 180);
        } catch (e) {}
    }

    // ===================== LEITURA DO CHAT =====================
    const visto = new WeakSet();
    const ultimo = new Map();              // palavra|nick -> hora do último aviso
    const observados = new Map();          // canal -> elemento observado
    // v1.1: últimas linhas de cada canal, pra mandar a conversa inteira da pessoa (antes e logo depois)
    const recentes = { geral: [], cla: [], grupo: [] };
    const ANTES_MS = 90000, DEPOIS_MS = 6000, MAX_LINHAS = 8;
    function guardar(canal, nick, texto) {
        const L = recentes[canal.id]; L.push({ n: norm(nick), t: texto, h: Date.now() });
        if (L.length > 120) L.splice(0, L.length - 120);
    }
    function conversa(canal, nick, desde, ate) {
        return recentes[canal.id].filter((x) => x.n === norm(nick) && x.h >= desde && x.h <= ate).slice(-MAX_LINHAS).map((x) => x.t);
    }

    // O jogo às vezes redesenha mensagens antigas com elementos novos; o texto decide se a mensagem já foi vista.
    const textosVistos = new Map();        // canal|nick|texto -> hora em que apareceu
    const LEMBRAR_TEXTO_MS = 30 * 60000;
    function jaVisto(chave, agora) {
        const antes = textosVistos.get(chave);
        textosVistos.set(chave, agora);
        if (textosVistos.size > 600) for (const [k, h] of textosVistos) { if (agora - h > LEMBRAR_TEXTO_MS || textosVistos.size > 500) textosVistos.delete(k); else break; }
        return antes !== undefined && agora - antes < LEMBRAR_TEXTO_MS;
    }
    function processar(el, canal, inicial) {
        if (visto.has(el)) return;
        visto.add(el);
        const chaveTexto = canal.id + '|' + norm(txt(el.querySelector?.('.fc-nick'))) + '|' + txt(el.querySelector?.('.fc-txt'));
        if (jaVisto(chaveTexto, Date.now()) && !inicial) return;
        if (inicial || !cfg.ligado) return;
        if (!el.classList || !el.classList.contains('fc-msg') || el.classList.contains('sys')) return;
        if (cfg.ignorarMeus && el.classList.contains('mine')) return;
        const nick = txt(el.querySelector('.fc-nick')).replace(/:$/, '');
        const texto = txt(el.querySelector('.fc-txt'));
        if (!nick || !texto) return;
        guardar(canal, nick, texto);
        if (cfg.ignorados.some((n) => norm(n) === norm(nick))) return;

        const achou = cfg.palavras.filter((p) => bate(texto, p));
        const eu = meuNick();
        if (cfg.meuNick && eu && norm(nick) !== norm(eu) && bate(texto, eu)) achou.push('@' + eu);
        if (!achou.length) return;

        const agora = Date.now();
        const novas = achou.filter((p) => agora - (ultimo.get(norm(p) + '|' + norm(nick)) || 0) > cfg.espera * 1000);
        if (cfg.destacar) { el.style.outline = '1px solid #f5c542'; el.style.background = 'rgba(245,197,66,.14)'; }
        if (!novas.length) return;
        novas.forEach((p) => ultimo.set(norm(p) + '|' + norm(nick), agora));

        const hora = new Date().toTimeString().slice(0, 5);
        const item = { h: hora, c: canal.nome, n: nick, t: texto.slice(0, 300), p: novas.join(', ') };
        historico.unshift(item);
        historico = historico.slice(0, 40);
        contagem++;
        if (cfg.som) bipe();
        const enviar = () => {
            // v1.1: as linhas seguidas da mesma pessoa (até 90 s antes e 6 s depois), em ordem
            const linhas = cfg.conversa ? conversa(canal, nick, agora - ANTES_MS, Date.now()) : [texto];
            if (!linhas.length) linhas.push(texto);
            item.t = linhas.join(' / ').slice(0, 600);
            GM_setValue('hist', JSON.stringify(historico));
            GM_setValue('contagem', contagem);
            const corpo = linhas.map((l) => (l === texto ? '» ' : '  ') + l).join('\n');
            ntfy('ARC · ' + nick + ' (' + canal.nome + ') · ' + novas.join(', '), corpo, ['speech_balloon'], 4);
            desenhar();
        };
        desenhar();
        if (cfg.conversa) setTimeout(enviar, DEPOIS_MS); else enviar();
    }

    function ligarCanais() {
        for (const c of CANAIS) {
            const box = document.querySelector(c.sel);
            if (!box || observados.get(c.id) === box) continue;
            const velho = observados.get(c.id + ':obs');
            if (velho) velho.disconnect();
            for (const m of box.querySelectorAll('.fc-msg')) processar(m, c, true);   // o que já estava lá não avisa
            const obs = new MutationObserver((muts) => {
                if (!cfg.canais[c.id]) { for (const mu of muts) mu.addedNodes.forEach((n) => n.nodeType === 1 && visto.add(n)); return; }
                for (const mu of muts) for (const n of mu.addedNodes) {
                    if (n.nodeType !== 1) continue;
                    if (n.classList.contains('fc-msg')) processar(n, c, false);
                    else n.querySelectorAll && n.querySelectorAll('.fc-msg').forEach((m) => processar(m, c, false));
                }
            });
            obs.observe(box, { childList: true, subtree: true });
            observados.set(c.id, box);
            observados.set(c.id + ':obs', obs);
        }
    }

    // ===================== PAINEL =====================
    const css = document.createElement('style');
    css.textContent = `
#arcchat{position:fixed;z-index:99998;width:290px;font:12px/1.35 system-ui,Segoe UI,Roboto,sans-serif;color:#e8e6df;background:#17181c;border:1px solid #33353d;border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,.45);user-select:none}
#arcchat *{box-sizing:border-box}
#arcchat .hd{display:flex;align-items:center;gap:8px;padding:8px 10px;cursor:move;border-bottom:1px solid #2a2c33}
#arcchat .tt{font-weight:600;flex:1}#arcchat .tt small{color:#8a8c94;font-weight:400;margin-left:4px}
#arcchat .dot{width:8px;height:8px;border-radius:50%;background:#555}#arcchat.on .dot{background:#3ecf6e;box-shadow:0 0 6px #3ecf6e}
#arcchat .ib{background:none;border:0;color:#9a9ca4;cursor:pointer;font-size:14px;padding:0 2px}#arcchat .ib:hover{color:#fff}
#arcchat .bd{padding:10px;display:flex;flex-direction:column;gap:9px;max-height:70vh;overflow:auto}
#arcchat.min .bd{display:none}
#arcchat .sec{font-size:10.5px;text-transform:uppercase;letter-spacing:.06em;color:#8a8c94;margin-bottom:-3px}
#arcchat input[type=text]{width:100%;background:#0f1013;border:1px solid #33353d;border-radius:6px;color:#e8e6df;padding:6px 8px;font:inherit;user-select:text}
#arcchat input[type=text]:focus{outline:none;border-color:#f5c542}
#arcchat .row{display:flex;gap:6px;align-items:center}
#arcchat .chips{display:flex;flex-wrap:wrap;gap:5px}
#arcchat .chip{display:inline-flex;align-items:center;gap:4px;background:#2a2410;border:1px solid #5a4a14;color:#f5d77a;border-radius:999px;padding:2px 4px 2px 9px}
#arcchat .chip.cz{background:#22242a;border-color:#3a3c44;color:#c9cad0}
#arcchat .chip b{font-weight:500}#arcchat .chip button{background:none;border:0;color:inherit;opacity:.6;cursor:pointer;font-size:12px;padding:0 3px}#arcchat .chip button:hover{opacity:1}
#arcchat .vazio{color:#6c6e76;font-style:italic}
#arcchat .bt{background:#f5c542;color:#1a1608;border:0;border-radius:6px;padding:6px 10px;font:600 12px system-ui;cursor:pointer;white-space:nowrap}
#arcchat .bt.sec{background:#2a2c33;color:#e8e6df}#arcchat .bt:hover{filter:brightness(1.1)}
#arcchat .tg{display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer}
#arcchat .tg span small{display:block;color:#7c7e86;font-size:10.5px}
#arcchat .sw{position:relative;width:30px;height:17px;flex:none;background:#3a3c44;border-radius:999px;transition:.15s}
#arcchat .sw:after{content:'';position:absolute;top:2px;left:2px;width:13px;height:13px;border-radius:50%;background:#bbb;transition:.15s}
#arcchat .sw.on{background:#3ecf6e}#arcchat .sw.on:after{left:15px;background:#fff}
#arcchat .seg{display:flex;border:1px solid #33353d;border-radius:6px;overflow:hidden}
#arcchat .seg button{flex:1;background:#0f1013;border:0;color:#9a9ca4;padding:5px 0;cursor:pointer;font:inherit}
#arcchat .seg button.on{background:#f5c542;color:#1a1608;font-weight:600}
#arcchat .hist{display:flex;flex-direction:column;gap:5px}
#arcchat .hi{background:#0f1013;border:1px solid #26282e;border-radius:6px;padding:5px 7px}
#arcchat .hi .m{color:#8a8c94;font-size:10.5px}#arcchat .hi .m b{color:#f5d77a;font-weight:500}
#arcchat .num{width:54px!important;text-align:center}
#arcchat .st{color:#8a8c94;font-size:11px}
#arcchat details summary{cursor:pointer;color:#c9cad0;list-style:none}#arcchat details summary::-webkit-details-marker{display:none}
#arcchat details summary:before{content:'▸ ';color:#8a8c94}#arcchat details[open] summary:before{content:'▾ '}
#arcchat details>div{display:flex;flex-direction:column;gap:9px;margin-top:9px}`;
    document.head.appendChild(css);

    const p = document.createElement('div');
    p.id = 'arcchat';
    p.innerHTML = `
<div class="hd"><span class="dot"></span><span class="tt">Alerta de Chat<small>v${VERSAO}</small></span>
<button class="ib" data-a="liga" title="Ligar/desligar">⏻</button><button class="ib" data-a="min" title="Minimizar">–</button></div>
<div class="bd">
  <div class="sec">Palavras-chave</div>
  <div class="row"><input type="text" id="acPal" placeholder="ex.: vendo arco, pt t2, krumdar"><button class="bt" data-a="add">+</button></div>
  <div class="chips" id="acChips"></div>
  <div class="sec">Canais</div>
  <div class="seg" id="acCan"></div>
  <div class="sec">Celular (ntfy)</div>
  <div class="row"><input type="text" id="acNtfy" placeholder="tópico, ex.: arc-cayetano-xxxx"><button class="bt sec" data-a="teste">Testar</button></div>
  <details><summary>Opções</summary><div>
    <label class="tg" data-t="meuNick"><span>Avisar quando falarem meu nick<small>pega o nick do seu personagem sozinho</small></span><i class="sw"></i></label>
    <label class="tg" data-t="palavraInteira"><span>Só palavra inteira<small>"pt" não dispara em "ptbr"</small></span><i class="sw"></i></label>
    <label class="tg" data-t="ignorarMeus"><span>Ignorar minhas mensagens</span><i class="sw"></i></label>
    <label class="tg" data-t="conversa"><span>Mandar a conversa inteira<small>junta as linhas seguidas da pessoa (espera 6 s)</small></span><i class="sw"></i></label>
    <label class="tg" data-t="destacar"><span>Destacar no chat do jogo</span><i class="sw"></i></label>
    <label class="tg" data-t="som"><span>Bipe no navegador</span><i class="sw"></i></label>
    <div class="row" style="justify-content:space-between"><span>Não repetir o mesmo jogador/palavra por</span><span class="row"><input type="text" class="num" id="acEsp"> s</span></div>
    <div class="sec">Jogadores ignorados</div>
    <div class="row"><input type="text" id="acIgn" placeholder="nick"><button class="bt sec" data-a="ign">+</button></div>
    <div class="chips" id="acIgnChips"></div>
  </div></details>
  <div class="row" style="justify-content:space-between"><span class="sec" style="margin:0">Últimos avisos</span><span class="st" id="acSt"></span></div>
  <div class="hist" id="acHist"></div>
</div>`;
    document.body.appendChild(p);
    const $ = (s) => p.querySelector(s);

    function chips(box, lista, cz, onDel) {
        box.innerHTML = '';
        if (!lista.length) { box.innerHTML = '<span class="vazio">' + (cz ? 'ninguém' : 'nenhuma palavra ainda') + '</span>'; return; }
        lista.forEach((w, i) => {
            const c = document.createElement('span');
            c.className = 'chip' + (cz ? ' cz' : '');
            c.innerHTML = '<b></b><button title="remover">✕</button>';
            c.querySelector('b').textContent = w;
            c.querySelector('button').onclick = () => onDel(i);
            box.appendChild(c);
        });
    }
    function desenhar() {
        p.classList.toggle('on', !!cfg.ligado);
        p.classList.toggle('min', !!cfg.min);
        chips($('#acChips'), cfg.palavras, false, (i) => { cfg.palavras.splice(i, 1); salvar(); desenhar(); });
        chips($('#acIgnChips'), cfg.ignorados, true, (i) => { cfg.ignorados.splice(i, 1); salvar(); desenhar(); });
        const seg = $('#acCan'); seg.innerHTML = '';
        for (const c of CANAIS) {
            const b = document.createElement('button');
            b.textContent = c.nome; b.className = cfg.canais[c.id] ? 'on' : '';
            b.onclick = () => { cfg.canais[c.id] = !cfg.canais[c.id]; salvar(); desenhar(); };
            seg.appendChild(b);
        }
        p.querySelectorAll('.tg').forEach((l) => l.querySelector('.sw').classList.toggle('on', !!cfg[l.dataset.t]));
        if (document.activeElement !== $('#acNtfy')) $('#acNtfy').value = cfg.ntfy;
        if (document.activeElement !== $('#acEsp')) $('#acEsp').value = cfg.espera;
        $('#acSt').textContent = (cfg.ligado ? (cfg.ntfy ? 'ligado' : 'sem tópico!') : 'desligado') + ' · ' + contagem + ' avisos';
        const h = $('#acHist');
        h.innerHTML = historico.length ? '' : '<span class="vazio">nada ainda</span>';
        for (const it of historico.slice(0, 8)) {
            const d = document.createElement('div'); d.className = 'hi';
            d.innerHTML = '<div class="m"></div><div class="t"></div>';
            d.querySelector('.m').innerHTML = it.h + ' · ' + it.c + ' · <b></b> · ';
            d.querySelector('.m b').textContent = it.n;
            d.querySelector('.m').appendChild(document.createTextNode('“' + it.p + '”'));
            d.querySelector('.t').textContent = it.t;
            h.appendChild(d);
        }
    }

    function addPalavra() {
        const v = $('#acPal').value.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean);
        for (const w of v) if (!cfg.palavras.some((x) => norm(x) === norm(w))) cfg.palavras.push(w);
        $('#acPal').value = ''; salvar(); desenhar();
    }
    function addIgn() {
        const w = $('#acIgn').value.trim();
        if (w && !cfg.ignorados.some((x) => norm(x) === norm(w))) cfg.ignorados.push(w);
        $('#acIgn').value = ''; salvar(); desenhar();
    }
    p.addEventListener('click', async (e) => {
        const a = e.target.closest('[data-a]'); const tg = e.target.closest('.tg');
        if (tg) { e.preventDefault(); cfg[tg.dataset.t] = !cfg[tg.dataset.t]; salvar(); desenhar(); return; }
        if (!a) return;
        const k = a.dataset.a;
        if (k === 'liga') cfg.ligado = !cfg.ligado;
        if (k === 'min') cfg.min = !cfg.min;
        if (k === 'add') addPalavra();
        if (k === 'ign') addIgn();
        if (k === 'teste') {
            if (!cfg.ntfy) { $('#acSt').textContent = 'defina o tópico primeiro'; return; }
            $('#acSt').textContent = 'enviando…';
            const ok = await ntfy('ARC · teste do Alerta de Chat', 'Se chegou, está tudo certo. Palavras: ' + (cfg.palavras.join(', ') || 'nenhuma'), ['white_check_mark'], 3);
            $('#acSt').textContent = ok ? 'teste enviado ✓' : 'falhou — confira o tópico';
            return;
        }
        salvar(); desenhar();
    });
    // teclas digitadas no painel não vão pro jogo (senão o herói anda/usa skill)
    p.addEventListener('keydown', (e) => {
        e.stopPropagation();
        if (e.key !== 'Enter') return;
        if (e.target.id === 'acPal') addPalavra();
        if (e.target.id === 'acIgn') addIgn();
    });
    ['keyup', 'keypress'].forEach((ev) => p.addEventListener(ev, (e) => e.stopPropagation()));
    $('#acNtfy').addEventListener('change', (e) => { cfg.ntfy = e.target.value.trim().replace(/^https?:\/\/ntfy\.sh\//i, ''); salvar(); desenhar(); });
    $('#acEsp').addEventListener('change', (e) => { cfg.espera = Math.max(0, Math.min(3600, parseInt(e.target.value, 10) || 0)); salvar(); desenhar(); });

    // arrastar pelo cabeçalho
    (function () {
        const hd = $('.hd'); let ox = 0, oy = 0, arr = false;
        const pos = (x, y) => {
            x = Math.max(0, Math.min(innerWidth - 60, x)); y = Math.max(0, Math.min(innerHeight - 30, y));
            p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.right = 'auto';
        };
        if (cfg.pos) pos(cfg.pos[0], cfg.pos[1]); else { p.style.right = '12px'; p.style.top = '120px'; }
        hd.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; arr = true; const r = p.getBoundingClientRect(); ox = e.clientX - r.left; oy = e.clientY - r.top; hd.setPointerCapture(e.pointerId); });
        hd.addEventListener('pointermove', (e) => { if (arr) pos(e.clientX - ox, e.clientY - oy); });
        hd.addEventListener('pointerup', () => { if (!arr) return; arr = false; const r = p.getBoundingClientRect(); cfg.pos = [r.left, r.top]; salvar(); });
    })();

    desenhar();
    ligarCanais();
    setInterval(ligarCanais, 2000);   // o jogo pode recriar a caixa do chat (troca de mapa, reconexão)
})();
