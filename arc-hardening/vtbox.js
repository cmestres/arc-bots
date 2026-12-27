// ==UserScript==
// @name         ARC - Bot Completo
// @namespace    arc-bot-completo
// @version      3.43.96
// @updateURL    https://raw.githubusercontent.com/cmestres/arc-bots/hardening/arc-hardening/vtbox.js
// @downloadURL  https://raw.githubusercontent.com/cmestres/arc-bots/hardening/arc-hardening/vtbox.js
// @description  Upar, sobrevivência, chefes, dungeons, pesca, mineração, rotina, alertas de chat e OCR local em um único painel.
// @match        *://arcmmo.com/*
// @match        *://*.arcmmo.com/*
// @noframes
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        unsafeWindow
// @connect      ntfy.sh
// @connect      127.0.0.1
// @run-at       document-idle
// ==/UserScript==
(function () {
  'use strict';
  const P = 'gmshim:';
  if (typeof GM_getValue !== 'function') {
    window.GM_getValue = function (k, d) {
      try { const v = localStorage.getItem(P + k); return v === null ? d : JSON.parse(v); }
      catch (e) { return d; }
    };
  }
  if (typeof GM_setValue !== 'function') {
    window.GM_setValue = function (k, v) {
      try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {}
    };
  }
  if (typeof GM_deleteValue !== 'function') {
    window.GM_deleteValue = function (k) {
      try { localStorage.removeItem(P + k); } catch (e) {}
    };
  }
  if (typeof GM_listValues !== 'function') {
    window.GM_listValues = function () {
      const r = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.indexOf(P) === 0) r.push(k.slice(P.length));
      }
      return r;
    };
  }

  // A ponte só atende HTTPS, no domínio principal ou em subdomínios.
  const HOST_DO_JOGO = /^(?:.+\.)?arcmmo\.com$/.test(location.hostname);
  const PONTE = HOST_DO_JOGO && location.protocol === 'https:';

  // Todas as requisições GM passam pelo service worker na extensão: assim a CSP da
  // página (connect-src) não bloqueia AHK local, OCR local nem ntfy.sh.
  function consultarPonte(opts) {
    if (!PONTE || typeof MessageChannel !== 'function') return null;
    const method = String(opts.method || 'GET').toUpperCase();
    if (method !== 'GET' && method !== 'POST') return null;
    const timeout = Math.max(1, Math.min(25000, Math.ceil(Number(opts.timeout)) || 10000));
    const headers = {};
    if (opts.headers && typeof opts.headers === 'object') {
      for (const [k, v] of Object.entries(opts.headers)) headers[String(k)] = String(v);
    }
    const data = opts.data == null ? '' : String(opts.data);
    let channel, timer, done = false;
    function finish(error, status = 0, body = '', responseHeaders = '') {
      if (done) return;
      done = true;
      clearTimeout(timer);
      channel?.port1.close();
      const resposta = {
        status, statusText: '', responseText: body, response: body,
        responseHeaders, finalUrl: String(opts.url || ''), error: error || null,
      };
      const cb = !error ? opts.onload :
        error === 'ABORTED' ? opts.onabort ?? opts.onerror :
        error.endsWith('TIMEOUT') ? opts.ontimeout ?? opts.onerror :
        opts.onerror ?? opts.ontimeout;
      cb?.(resposta);
    }
    try {
      channel = new MessageChannel();
      timer = setTimeout(() => finish('SHIM_TIMEOUT'), timeout + 1500);
      channel.port1.onmessageerror = () => finish('INVALID_REPLY');
      channel.port1.onmessage = ({ data: r }) => {
        if (typeof r?.ok !== 'boolean' || !Number.isInteger(r.status) ||
            typeof r.body !== 'string' || typeof r.headers !== 'string' ||
            (r.error !== null && typeof r.error !== 'string')) return finish('INVALID_REPLY');
        finish(r.error, r.status, r.body, r.headers);
      };
      window.postMessage({
        type: 'GM_REQUEST', url: String(opts.url || ''), method, headers, data, timeout,
      }, location.origin, [channel.port2]);
      return { abort() { finish('ABORTED'); } };
    } catch (e) {
      queueMicrotask(() => finish('DISPATCH_FAILED'));
      return { abort() { finish('ABORTED'); } };
    }
  }

  if (typeof GM_xmlhttpRequest !== 'function') {
    if (HOST_DO_JOGO && !PONTE) {
      console.warn('[vtbox] Página em HTTP: a ponte do OCR exige HTTPS. Abra o jogo com https://.');
    }
    window.GM_xmlhttpRequest = function (opts) {
      const ponte = consultarPonte(opts);
      if (ponte) return ponte;
      const xhr = new XMLHttpRequest();
      // GM_xmlhttpRequest expõe os cabeçalhos de resposta; o XHR nativo não tem essa propriedade.
      const comCabecalhos = () => {
        try { xhr.responseHeaders = xhr.getAllResponseHeaders(); } catch (e) {}
        return xhr;
      };
      xhr.onload = () => opts.onload?.(comCabecalhos());
      xhr.onerror = () => opts.onerror?.(xhr);
      xhr.ontimeout = () => opts.ontimeout?.(xhr);
      xhr.onabort = () => opts.onabort?.(xhr);
      try {
        xhr.open(opts.method || 'GET', opts.url, true);
        xhr.timeout = opts.timeout ?? 0;
        for (const [key, value] of Object.entries(opts.headers || {})) {
          xhr.setRequestHeader(key, value);
        }
        if (opts.nocache) xhr.setRequestHeader('Cache-Control', 'no-cache');
        xhr.send(opts.data ?? null);
      } catch (error) {
        queueMicrotask(() => opts.onerror?.(error));
      }
      return xhr;
    };
  }
  if (typeof GM_info === 'undefined') {
    window.GM_info = { script: { name: 'vtbox', version: '3.43.96' }, scriptHandler: 'extension' };
  }
  if (typeof unsafeWindow === 'undefined') {
    window.unsafeWindow = window;
  }
})();



// ===================== PONTE DE CLIQUES FISICOS (AutoHotkey) =====================
// O bot fala com arc-hardening/arc-cliques.ahk por HTTP local (127.0.0.1:8766). O AHK move o
// mouse/pressiona a tecla de verdade, gerando eventos isTrusted. 3.43.64: só evento físico;
// sem fallback sintético (isTrusted=false = real:0 no log de ações do jogo).
(function () {
  const W = typeof window !== 'undefined' ? window : null;
  const BASE = 'http://127.0.0.1:8766';
  const TEMPO_PING = 700;
  const TEMPO_ACAO = 500;
  let online = null, dpiScale = 0, pingando = false;

  const api = {};

  function tituloJogo() {
    try { return String(document.title || '').replace(/[|\r\n\t]+/g, ' ').trim().slice(0, 120); }
    catch (e) { return ''; }
  }

  // No Tampermonkey o GM_xmlhttpRequest e nativo; na extensao o shim o encaminha pelo
  // service worker. Nos dois casos a CSP da pagina nao bloqueia o AHK local.
  function requisitar(o) {
    if (typeof GM_xmlhttpRequest === 'function') {
      GM_xmlhttpRequest({
        method: o.metodo, url: o.url, timeout: o.timeout, headers: o.headers, data: o.data,
        onload: (r) => o.onload(r.status, r.responseText || r.response || ''),
        onerror: () => o.onerror(),
        ontimeout: () => o.ontimeout(),
        onabort: () => o.onerror(),
      });
      return;
    }
    const xhr = new XMLHttpRequest();
    xhr.open(o.metodo, o.url, true);
    xhr.timeout = o.timeout;
    for (const [k, v] of Object.entries(o.headers || {})) xhr.setRequestHeader(k, v);
    xhr.onload = () => o.onload(xhr.status, xhr.responseText || '');
    xhr.onerror = xhr.onabort = () => o.onerror();
    xhr.ontimeout = () => o.ontimeout();
    xhr.send(o.data);
  }

  function ping() {
    if (!W || pingando) return;
    pingando = true;
    try {
      requisitar({
        metodo: 'GET', url: BASE + '/ping', timeout: TEMPO_PING,
        onload: (status, texto) => {
          pingando = false;
          try {
            const r = JSON.parse(texto || '{}');
            if (status >= 200 && status < 300 && r && r.ok) {
              online = true;
              if (Number.isFinite(+r.dpiScale) && +r.dpiScale > 0) dpiScale = +r.dpiScale;
              return;
            }
          } catch (e) {}
          online = false;
        },
        onerror: () => { pingando = false; online = false; },
        ontimeout: () => { pingando = false; online = false; },
      });
    } catch (e) { pingando = false; online = false; }
  }

  // 3.44.0: teclas seguradas pelo bot (teclaDown) para conseguir soltar todas em pausa/perda de foco.
  const presas = new Set();
  let ultimoL = 0;

  // 3.43.64: NUNCA chama fallback sintetico (isTrusted=false vira real:0 no log de acoes do jogo).
  // Se o AHK estiver fora do ar ou a acao falhar, simplesmente espera/perde aquela acao.
  // 3.44.0: devolve Promise<boolean> que so resolve true quando o AHK confirma a execucao (HTTP 2xx).
  // O horario vai no fim do comando para o AHK recusar comandos atrasados (nao atingir outra janela).
  function enviar(comando) {
    if (!W || online === false) return Promise.resolve(false);
    const corpo = String(comando) + '|' + Date.now();
    return new Promise((resolve) => {
      let terminado = false;
      const fim = (ok) => { if (!terminado) { terminado = true; resolve(ok); } };
      try {
        requisitar({
          metodo: 'POST', url: BASE + '/acao', timeout: TEMPO_ACAO,
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, data: corpo,
          onload: (status) => {
            if (status >= 200 && status < 300) { online = true; fim(true); return; }
            // 400 = AHK recusou (janela errada, coordenada invalida, SendInput falhou ou comando atrasado).
            fim(false);
          },
          onerror: () => { online = false; fim(false); },
          ontimeout: () => { fim(false); },
        });
      } catch (e) { online = false; fim(false); }
    });
  }

  // 3.44.2: solta as teclas seguradas via AHK sem exigir foco/ativacao. As teclas pendentes
  // so saem de `presas` depois que o AHK confirma a liberacao (HTTP 2xx); se falhar/timeout,
  // continuam pendentes para o proximo blur/watchdog/pausa tentar de novo.
  function liberarTeclas(forcar = false) {
    if (!presas.size && !forcar) return Promise.resolve(true);
    const t = Date.now();
    if (t - ultimoL < 200) return Promise.resolve(true);
    ultimoL = t;
    const alvo = [...presas];
    return enviar('L|').then((ok) => {
      if (ok) {
        for (const vk of alvo) presas.delete(vk);
        return true;
      }
      ultimoL = 0; // permite nova tentativa imediata no proximo ciclo
      return false;
    });
  }

  // Converte um ponto em CSS px de qualquer janela/iframe para CSS px do viewport principal.
  // O getBoundingClientRect ja desconta o scroll; aqui entram os deslocamentos dos iframes
  // (inclusive CSS transform/zoom) e o visualViewport (zoom de gesto/pinca).
  function pontoNoTopo(win, x, y) {
    let w = win || W;
    let px = x, py = y, guarda = 0;
    while (W && w && w !== W && w.frameElement && guarda++ < 16) {
      const fe = w.frameElement;
      const fr = fe.getBoundingClientRect();
      const cs = w.parent.getComputedStyle(fe);
      const bl = parseFloat(cs.borderLeftWidth) || 0;
      const bt = parseFloat(cs.borderTopWidth) || 0;
      const br = parseFloat(cs.borderRightWidth) || 0;
      const bb = parseFloat(cs.borderBottomWidth) || 0;
      const cw = fe.clientWidth, ch = fe.clientHeight;
      const sx = cw > 0 ? Math.max(0, fr.width - bl - br) / cw : 1;
      const sy = ch > 0 ? Math.max(0, fr.height - bt - bb) / ch : 1;
      px = fr.left + bl + px * sx;
      py = fr.top + bt + py * sy;
      w = w.parent;
    }
    const vv = W.visualViewport;
    if (vv && (vv.scale !== 1 || vv.offsetLeft || vv.offsetTop)) {
      px = (px - vv.offsetLeft) * vv.scale;
      py = (py - vv.offsetTop) * vv.scale;
    }
    return { x: px, y: py };
  }

  // CSS px do viewport -> pixels fisicos da tela (coordenadas do AHK).
  // no Chrome/Edge do Windows: screenX/screenY e outerWidth/outerHeight estao em pixels
  // logicos do SO (DIP); innerWidth/innerHeight e getBoundingClientRect() em CSS px; e
  // devicePixelRatio = escala do SO x zoom do navegador. O que sobra de outerWidth*escalaSO
  // menos innerWidth*DPR e a moldura horizontal (bordas laterais); a vertical inclui tambem
  // a borda inferior invisivel da janela, que no Windows tem a mesma largura da lateral.
  function paraTela(p) {
    const dpr = +W.devicePixelRatio || 1;
    const escalaLo = dpiScale > 0 ? dpiScale : dpr;
    const sx = +W.screenX || 0, sy = +W.screenY || 0;
    const ow = +W.outerWidth || +W.innerWidth || 0;
    const oh = +W.outerHeight || +W.innerHeight || 0;
    const iw = +W.innerWidth || ow, ih = +W.innerHeight || oh;
    const bordaLado = Math.max(0, (ow * escalaLo - iw * dpr) / 2);
    const bordaTopo = Math.max(0, oh * escalaLo - ih * dpr - bordaLado);
    return {
      x: Math.round(sx * escalaLo + bordaLado + p.x * dpr),
      y: Math.round(sy * escalaLo + bordaTopo + p.y * dpr),
    };
  }

  function coordenadaElemento(el) {
    if (!el || el.nodeType !== 1 || el.isConnected === false) return null;
    if (el === document.body || el === document.documentElement) return null; // body.click() e um alvo logico, sem botao na tela
    const r = el.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return null;
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    const p = paraTela(pontoNoTopo(el.ownerDocument && el.ownerDocument.defaultView, x, y));
    return Number.isFinite(p.x) && Number.isFinite(p.y) ? p : null;
  }

  // 3.43.60: clique/tecla fisicos so podem sair quando a aba do jogo esta visivel e focada.
  // Sem isso, com o bot ligado em outra aba ou janela, o AHK digitava atalhos de skills (4,5,6,7,Q,E,Z,X)
  // e clicava na tela errada (terminal, navegador, etc.) e mudava opcoes sem querer.
  // 3.43.62: sem foco, nao dispara fallback sintetico (isTrusted=false): o jogo registra "real: 0" no
  // log de acoes (acoes_log.js) e isso vira assinatura de bot. Aguarda voltar o foco para clicar de verdade.
  function jogoEmFoco() {
    try {
      if (!W || !W.document) return false;
      const d = W.document;
      if (d.visibilityState && d.visibilityState !== 'visible') return false;
      if (typeof d.hasFocus === 'function' && !d.hasFocus()) return false;
      return true;
    } catch (e) { return false; }
  }

  function virtualKey(key, code) {
    const c = String(code || '');
    if (/^Key[A-Z]$/.test(c)) return c.charCodeAt(3);
    if (/^Digit\d$/.test(c)) return c.charCodeAt(5);
    if (/^Numpad\d$/.test(c)) return 96 + +c.charAt(6);
    const k = String(key || '');
    const mapa = {
      ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40,
      Left: 37, Up: 38, Right: 39, Down: 40, Escape: 27, Esc: 27, Enter: 13, Tab: 9,
      Backspace: 8, ' ': 32, Space: 32, Spacebar: 32, Shift: 16, Control: 17, Alt: 18,
      Delete: 46, Insert: 45, Home: 36, End: 35, PageUp: 33, PageDown: 34,
    };
    if (mapa[k] != null) return mapa[k];
    if (k.length > 1 && mapa[k.toLowerCase()] != null) return mapa[k.toLowerCase()];
    if (/^[a-zA-Z]$/.test(k)) return k.toUpperCase().charCodeAt(0);
    if (/^[0-9]$/.test(k)) return k.charCodeAt(0);
    if (/^F([1-9]|1[0-2])$/i.test(k)) return 111 + +k.slice(1);
    return 0;
  }

  function clique(el) {
    if (!W) return Promise.resolve(false);
    if (!jogoEmFoco()) return Promise.resolve(false);
    const p = coordenadaElemento(el);
    if (!p) {
      // 3.43.64: link de download (sem tamanho na tela) e o unico caso que ainda usa click() direto;
      // o anchor nao tem rotulo, entao o acoes_log do jogo nao registra real:0.
      try { if (el && String(el.tagName || '').toUpperCase() === 'A' && el.download && typeof el.click === 'function') el.click(); } catch (e) {}
      return Promise.resolve(true);
    }
    // 3.44.0: coordenada invalida/fora de faixa nao vai para o AHK.
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || Math.abs(p.x) > 32000 || Math.abs(p.y) > 32000)
      return Promise.resolve(false);
    liberarCobertura(el);
    return enviar('C|' + p.x + '|' + p.y + '|' + tituloJogo());
  }

  // 3.44.0: extraido para clique esquerdo e direito (menu de contexto da barra de skills tambem fica
  // sob o painel do bot quando ele esta aberto). Desliga pointer-events de painel/HUD que cobrem o alvo.
  function liberarCobertura(el) {
    try {
      const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (r && r.width > 0 && r.height > 0) {
        const doc = el.ownerDocument || document;
        const pt = pontoNoTopo(doc.defaultView || window, r.left + r.width / 2, r.top + r.height / 2);
        const hit = doc.elementFromPoint ? doc.elementFromPoint(pt.x, pt.y) : null;
        const coberto = hit && hit !== el && !(el.contains && el.contains(hit)) && !(hit.contains && hit.contains(el));
        if (coberto) {
          const alvos = [];
          for (const sel of ['vtbox', 'vtbox', 'vtLatBox']) {
            const o = doc.getElementById(sel);
            if (!o || o === el || (o.contains && o.contains(el)) || alvos.includes(o)) continue;
            const or = o.getBoundingClientRect();
            if (pt.x >= or.left && pt.x <= or.right && pt.y >= or.top && pt.y <= or.bottom) alvos.push(o);
          }
          const lat = hit.closest && hit.closest('#vtLatBox');
          if (lat && !alvos.includes(lat)) alvos.push(lat);
          for (const o of alvos) {
            o.style.pointerEvents = 'none';
            setTimeout(() => { if (o.style.pointerEvents === 'none') o.style.pointerEvents = ''; }, 320);
          }
        }
      }
    } catch (e) {}
  }

  function menuContexto(el) {
    if (!W) return Promise.resolve(false);
    if (!jogoEmFoco()) return Promise.resolve(false);
    const p = coordenadaElemento(el);
    if (!p) return Promise.resolve(false);
    liberarCobertura(el);
    return enviar('R|' + p.x + '|' + p.y + '|' + tituloJogo());
  }

  function cliquePonto(win, x, y, aoFalhar, botao) {
    if (!W || !Number.isFinite(x) || !Number.isFinite(y)) return Promise.resolve(false);
    if (!jogoEmFoco()) return Promise.resolve(false);
    const p = paraTela(pontoNoTopo(win, x, y));
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || Math.abs(p.x) > 32000 || Math.abs(p.y) > 32000)
      return Promise.resolve(false);
    return enviar((botao === 'right' ? 'R' : 'C') + '|' + p.x + '|' + p.y + '|' + tituloJogo());
  }

  function tecla(key, code) {
    const vk = virtualKey(key, code);
    if (!W || !vk) return Promise.resolve(false);
    if (!jogoEmFoco()) return Promise.resolve(false);
    if (online !== false) focarFrameJogo();
    return enviar('K|' + vk + '|' + tituloJogo());
  }

  function teclaDown(key, code) {
    const vk = virtualKey(key, code);
    if (!W || !vk) return Promise.resolve(false);
    if (!jogoEmFoco()) return Promise.resolve(false);
    if (online !== false) focarFrameJogo();
    presas.add(vk);
    return enviar('D|' + vk + '|' + tituloJogo());
  }

  function teclaUp(key, code) {
    const vk = virtualKey(key, code);
    if (!W || !vk) return Promise.resolve(false);
    // 3.44.0: keyup SEMPRE sai (mesmo sem foco), para nao deixar tecla presa; o AHK solta sem ativar janela.
    // 3.44.2: so remove de `presas` quando o AHK confirma a liberacao.
    if (jogoEmFoco() && online !== false) focarFrameJogo();
    return enviar('U|' + vk + '|' + tituloJogo()).then((ok) => {
      if (ok) presas.delete(vk);
      return ok;
    });
  }

  // 3.44.0: digita texto como teclado real (SendInput via AHK). Usado em CAPTCHA, chat, preco e coordenadas.
  function digitar(texto) {
    const t = String(texto == null ? '' : texto).replace(/[|\r\n]+/g, ' ').trim();
    if (!W || !t || t.length > 200) return Promise.resolve(false);
    if (!jogoEmFoco()) return Promise.resolve(false);
    return enviar('T|' + t + '|' + tituloJogo());
  }

  // 3.44.0: clique fisico no chao do campo a partir de coordenadas do mundo (mesma unidade de VT_MP.vaiPara).
  // Usa a camera exposta pelo jogo e projeta no canvas do iframe; substitui chamadas diretas a vaiPara().
  function cliqueMundo(win, x, y, botao) {
    // Devolve false na hora se nao conseguiu projetar; se enviou, devolve Promise<boolean>.
    if (!W || !Number.isFinite(x) || !Number.isFinite(y)) return false;
    if (!jogoEmFoco()) return false;
    try {
      const V = win && win.VT_MP ? win.VT_MP : win;
      const cam = V && typeof V._cam === 'function' ? V._cam() : null;
      if (!cam || !Number.isFinite(cam.x) || !Number.isFinite(cam.y) || !(cam.zoom > 0)) return false;
      const doc = win.document;
      const cv = Array.from(doc.querySelectorAll ? doc.querySelectorAll('canvas') : [])
        .filter((c) => c.getClientRects && c.getClientRects().length)
        .sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
      if (!cv) return false;
      const r = cv.getBoundingClientRect();
      // 3.44.2: x,y vem na mesma unidade de VT_MP.vaiPara (pixels de dados = interno × ks);
      // a camera (_cam) usa coordenadas internas (as mesmas de _dbg/heroi). Sem dividir por ks o
      // clique fisico caia 1,3x longe do alvo.
      const ks = +(win.VT_MAPA && win.VT_MAPA.ks) || 1;
      const ix = x / ks, iy = y / ks;
      const sx = r.left + r.width / 2 + (ix - cam.x) * cam.zoom;
      const sy = r.top + r.height / 2 + (iy - cam.y) * cam.zoom;
      if (!Number.isFinite(sx) || !Number.isFinite(sy) || sx < 1 || sy < 1 || sx > (win.innerWidth || r.right) - 1 || sy > (win.innerHeight || r.bottom) - 1)
        return false;
      const p = paraTela(pontoNoTopo(win, sx, sy));
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || Math.abs(p.x) > 32000 || Math.abs(p.y) > 32000)
        return false;
      return enviar((botao === 'right' ? 'R' : 'C') + '|' + p.x + '|' + p.y + '|' + tituloJogo());
    } catch (e) { return false; }
  }

  // 3.44.0: liga/desliga o Automatico do jogo pelo teclado (tecla F ou a configurada em ARC_TECLAS),
  // conferindo o estado real antes e depois. Substitui chamadas diretas a VT_MP.auto().
  async function auto(win, deseja) {
    const alvo = !!deseja;
    // Aceita a janela do jogo ou o proprio objeto VT_MP (os motores as vezes guardam so o VT_MP).
    const vm = win && win.VT_MP ? win.VT_MP : win;
    const atual = () => {
      try { return !!(vm && ((vm._dbg && vm._dbg().auto) ?? vm.autoLigado?.())); }
      catch (e) { return false; }
    };
    if (atual() === alvo) return true;
    let k = 'f';
    try {
      const T = win?.ARC_TECLAS || vm?.ARC_TECLAS || W?.ARC_TECLAS;
      if (typeof T?.auto === 'function') k = T.auto() || 'f';
    } catch (e) {}
    const code = /^[a-z]$/i.test(k) ? 'Key' + k.toUpperCase() : undefined;
    const ok = await tecla(k, code);
    if (!ok) return atual() === alvo;
    await aguardar(() => atual() === alvo, 450);
    return atual() === alvo;
  }

  // Aguarda uma condicao virar verdadeira, em polling curto, sem passar do timeout.
  function aguardar(cond, ms = 300) {
    return new Promise((resolve) => {
      const inicio = Date.now();
      const verificar = () => {
        let ok = false;
        try { ok = !!cond(); } catch (e) {}
        if (ok || Date.now() - inicio >= ms) { resolve(ok); return; }
        setTimeout(verificar, 25);
      };
      verificar();
    });
  }

  // O jogo roda o campo dentro de um iframe (#vtCampo ou frame com VT_MP/VT_MAPA).
  // Tecla fisica vai para o frame focado; antes de enviar, confirma o foco no frame do jogo.
  function frameDoJogo() {
    if (!W) return null;
    try {
      const topo = W.document;
      const candidatos = [];
      for (let i = 0; i < W.frames.length; i++) {
        try {
          const w = W.frames[i];
          const fe = w.frameElement;
          if (!fe || !fe.getClientRects().length) continue;
          const src = String(fe.src || '');
          if (w.VT_MP || w.VT_MAPA || /valterra/i.test(src) || (w.document && w.document.querySelector('canvas')))
            candidatos.push(fe);
        } catch (e) {}
      }
      // 3.43.28: na Dungeon o iframe do campo antigo (#vtCampo) continua na página, sobreposto pelo
      // iframe da Dungeon. Focar #vtCampo primeiro mandava as setas para o mapa antigo e o herói não andava.
      const dg = candidatos.find(fe => { try { return !!fe.contentWindow.VT_MAPA?.dungeon; } catch (e) { return false; } });
      if (dg) return dg;
      const direto = topo.querySelector('#vtCampo');
      if (direto && direto.getClientRects().length) return direto;
      if (!candidatos.length) return null;
      candidatos.sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight);
      return candidatos[0];
    } catch (e) { return null; }
  }

  function focarFrameJogo() {
    if (!W) return;
    try {
      const topo = W.document;
      const fe = frameDoJogo();
      const ativo = topo.activeElement;
      if (fe) {
        if (ativo === fe) return;
        try { if (ativo && /^(INPUT|TEXTAREA|SELECT)$/.test(ativo.tagName)) ativo.blur(); } catch (e) {}
        try { fe.focus({ preventScroll: true }); } catch (e) { try { fe.focus(); } catch (_) {} }
        try { if (fe.contentWindow) fe.contentWindow.focus(); } catch (e) {}
      } else if (ativo && ativo !== topo.body && /^(INPUT|TEXTAREA|SELECT)$/.test(ativo.tagName)) {
        try { ativo.blur(); } catch (e) {}
      }
    } catch (e) {}
  }

  api.clique = clique;
  api.menuContexto = menuContexto;
  api.cliquePonto = cliquePonto;
  api.tecla = tecla;
  api.teclaDown = teclaDown;
  api.teclaUp = teclaUp;
  api.digitar = digitar;
  api.auto = auto;
  api.cliqueMundo = cliqueMundo;
  api.liberarTeclas = (forcar) => liberarTeclas(!!forcar);
  api.aguardar = aguardar;
  api.focarFrameJogo = focarFrameJogo;
  api.ping = ping;
  api.virtualKey = virtualKey;
  api.emFoco = jogoEmFoco;
  api._estado = () => ({ online, dpiScale, presas: [...presas] });
  globalThis.VTAHK = api;
  if (W) {
    W.VTAHK = api;
    ping();
    setInterval(ping, 3000);
    // 3.44.0: solta teclas seguradas ao perder foco, trocar de aba, fechar/recarregar a pagina ou
    // se o jogo ficar sem foco por mais de um instante (watchdog).
    try {
      if (typeof W.addEventListener === 'function') {
        W.addEventListener('blur', () => { liberarTeclas(true); });
        W.addEventListener('pagehide', () => { liberarTeclas(true); });
        W.addEventListener('beforeunload', () => { liberarTeclas(true); });
      }
      if (W.document && typeof W.document.addEventListener === 'function') {
        W.document.addEventListener('visibilitychange', () => {
          if (W.document.visibilityState !== 'visible') liberarTeclas(true);
        });
      }
      // 3.44.2: watchdog continua tentando enquanto houver tecla pendente sem foco (ou falha anterior).
      setInterval(() => { if (presas.size && !jogoEmFoco()) liberarTeclas(); }, 400);
    } catch (e) {}
  }
})();


if (sessionStorage.getItem('vtAprendizadoAtivo') === '1' || localStorage.getItem('vtDgMapeandoV1') === '1') {
globalThis.ARC_DG_MODELOS_EMBUTIDOS = [];
(function (factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else globalThis.ARCDungeonModelo = api;
})(function () {
    'use strict';
    // Modelos de Dungeon: uma partida manual gravada no Aprendizado vira uma rota que o bot repete.
    // O modelo guarda só o trajeto do personagem, paradas, botões do HUD e cliques no campo.
    const FORMATO = 'arc-dg-modelo-v1';
    const CHAVE = 'vtDgModelosV1';
    const PREF = 'vtDgModeloUsar';
    const MAX_PASSOS = 5000;
    const DIST_MIN = 8;           // px mínimos entre amostras antes da simplificação
    const PARADA_MIN = 1500;      // ms parado que viram espera, quando algo mudou no mapa
    const ESPERA_MAX = 8000;
    const texto = (v, n = 80) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
    const num = (v) => Number.isFinite(+v) ? Math.round(+v) : NaN;

    // Chave da dungeon no jogo a partir do nome do mapa (ex.: dungeon_tumba → tumba).
    function chaveDoMapa(mapa, lista = {}) {
        const m = texto(mapa, 60).toLowerCase();
        const chaves = Object.keys(lista || {});
        for (const k of chaves) {
            const info = lista[k] || {};
            if (Object.values(info).some(v => typeof v === 'string' && v.toLowerCase() === m)) return k;
        }
        return chaves.find(k => m === 'dungeon_' + k.toLowerCase()) || chaves.find(k => m.includes(k.toLowerCase()))
            || m.replace(/^dungeon_/, '') || '';
    }

    // Remove pontos intermediários de trechos quase retos (Douglas-Peucker, 12 px).
    // Pontos com ação, espera, troca de andar e extremos são sempre mantidos.
    function simplificar(passos, tolerancia = 12) {
        const fixo = (p) => p.e || p.b || p.c || p.obj;
        const saida = [];
        let trecho = [];
        const fechar = () => {
            if (trecho.length <= 2) { saida.push(...trecho); trecho = []; return; }
            const manter = new Array(trecho.length).fill(false);
            manter[0] = manter[trecho.length - 1] = true;
            const pilha = [[0, trecho.length - 1]];
            while (pilha.length) {
                const [a, b] = pilha.pop();
                const A = trecho[a], B = trecho[b], L = Math.hypot(B.x - A.x, B.y - A.y) || 1;
                let maior = -1, idx = -1;
                for (let i = a + 1; i < b; i++) {
                    // Distância ao segmento, inclusive em retornos A → B → A.
                    const dx = B.x-A.x, dy = B.y-A.y;
                    const u = Math.max(0, Math.min(1, ((trecho[i].x-A.x)*dx+(trecho[i].y-A.y)*dy)/(L*L)));
                    const d = Math.hypot(trecho[i].x-A.x-u*dx, trecho[i].y-A.y-u*dy);
                    if (d > maior) { maior = d; idx = i; }
                }
                // 3.38.0: com dois pontos vizinhos a mais de 400 px (teleporte, morte) não há ponto intermediário: idx fica -1.
                if (idx > a && (maior > tolerancia || Math.hypot(B.x - A.x, B.y - A.y) > 400)) { manter[idx] = true; pilha.push([a, idx], [idx, b]); }
            }
            trecho.forEach((p, i) => { if (manter[i]) saida.push(p); });
            trecho = [];
        };
        for (const p of passos) {
            if (trecho.length && trecho.at(-1).m !== p.m) fechar();
            if (fixo(p)) { trecho.push(p); fechar(); continue; }
            trecho.push(p);
        }
        fechar();
        return saida.filter((p, i) => i === 0 || fixo(p) || p.m !== saida[i - 1].m || p.x !== saida[i - 1].x || p.y !== saida[i - 1].y);
    }
    // Converte a gravação do Aprendizado (arc-dungeon-v1) em modelo.
    function criarModelo(run, { lista = {}, agora = Date.now, versao = '' } = {}) {
        if (!run || run.formato !== 'arc-dungeon-v1' || !Array.isArray(run.rota) || !Array.isArray(run.mapas))
            throw new Error('Arquivo não é uma gravação do Aprendizado de Dungeon.');
        const ehDg = run.mapas.map(m => !!m?.dungeon);
        const nomes = run.mapas.map(m => texto(m?.nome, 60));
        const rota = run.rota.filter(r => Array.isArray(r) && ehDg[r[1]] && Number.isFinite(r[2]) && Number.isFinite(r[3]));
        if (rota.length < 2) throw new Error('A gravação não tem trajeto dentro da Dungeon.');
        const eventos = (Array.isArray(run.eventos) ? run.eventos : []).filter(e => ehDg[e?.mapa]);
        const passos = [];
        const add = (p) => { passos.push(p); };
        let ultimo = null;
        for (let i = 0; i < rota.length; i++) {
            const [ms, mi, x, y] = rota[i];
            const prox = rota[i + 1];
            const parado = prox && prox[1] === mi ? prox[0] - ms : 0;
            const nesta = eventos.filter(e => e.mapa === mi && e.ms >= ms && (!prox || e.ms < prox[0]));
            const acoes = nesta.filter(e => e.tipo === 'botao_hud' || e.tipo === 'clique_canvas');
            const metas = [];
            for (const e of nesta) {
                if (e.tipo !== 'estado') continue;
                for (const [,a] of e.objetosAlterados || []) {
                    if (a?.t === 'alavanca' && a.ativa && a.id != null) metas.push({t:a.t,id:String(a.id)});
                }
                for (const id of e.quebrasFeitas || []) metas.push({t:'quebra',id:String(id)});
            }
            const mudouMapa = parado >= PARADA_MIN && nesta.some(e => e.tipo === 'estado' &&
                Object.keys(e).some(k => /^(portas|objetos|passagens|regras)/.test(k)));
            const longe = !ultimo || ultimo.m !== nomes[mi] || Math.hypot(x - ultimo.x, y - ultimo.y) >= DIST_MIN;
            const fim = i === rota.length - 1 || !prox || prox[1] !== mi;
            if (!(longe || metas.length || acoes.length || mudouMapa || fim)) continue;
            const p = { m: nomes[mi], x: Math.round(x), y: Math.round(y) };
            if (mudouMapa) p.e = Math.min(ESPERA_MAX, Math.round(parado));
            add(p); ultimo = p;
            for (const a of acoes) {
                if (a.tipo === 'botao_hud' && texto(a.acao)) add({ m: p.m, x: p.x, y: p.y, b: texto(a.acao, 60) });
                if (a.tipo === 'clique_canvas' && Number.isFinite(a.u) && Number.isFinite(a.v))
                    add({ m: p.m, x: p.x, y: p.y, c: [Math.round(a.u * 1000) / 1000, Math.round(a.v * 1000) / 1000] });
            }
            for (const obj of metas) add({m:p.m,x:p.x,y:p.y,obj});
        }
        const mapa = nomes[rota[0][1]];
        const info = run.mapas[rota[0][1]] || {};
        passos.splice(0, passos.length, ...simplificar(passos));
        const chave = chaveDoMapa(mapa, lista);
        return validar({
            formato: FORMATO, mapa, chave, nome: texto(lista?.[chave]?.nome || mapa, 60),
            w: num(info.w), h: num(info.h), criadoEm: agora(), duracaoMs: Math.max(0, rota.at(-1)[0] - rota[0][0]),
            versao: texto(versao, 20), passos,
        });
    }

    // Valida e normaliza um modelo vindo de arquivo. Recusa qualquer coisa fora do formato.
    function validar(obj) {
        if (!obj || obj.formato !== FORMATO) throw new Error('Formato de modelo desconhecido.');
        const mapa = texto(obj.mapa, 60), chave = texto(obj.chave, 40).toLowerCase().replace(/[^\w-]/g, '');
        if (!mapa || !chave) throw new Error('Modelo sem mapa ou dungeon.');
        if (!Array.isArray(obj.passos) || obj.passos.length < 2) throw new Error('Modelo sem rota.');
        if (obj.passos.length > MAX_PASSOS) throw new Error('Modelo grande demais.');
        const passos = obj.passos.map((p, i) => {
            const x = num(p?.x), y = num(p?.y), m = texto(p?.m, 60);
            if (!m || !Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x > 50000 || y > 50000)
                throw new Error('Passo ' + (i + 1) + ' inválido.');
            const s = { m, x, y };
            if (Number.isFinite(+p.e) && +p.e > 0) s.e = Math.min(ESPERA_MAX, Math.round(+p.e));
            if (p.b != null && texto(p.b, 60)) s.b = texto(p.b, 60);
            if (Array.isArray(p.c) && p.c.length === 2 && p.c.every(v => Number.isFinite(+v) && +v >= 0 && +v <= 1)) s.c = p.c.map(v => +v);
            if (p.obj) {
                if (!['alavanca','quebra'].includes(p.obj.t) || !texto(p.obj.id,80)) throw new Error('Objetivo inválido.');
                s.obj = {t:p.obj.t,id:texto(p.obj.id,80)};
            }
            return s;
        });
        return { formato: FORMATO, mapa, chave, nome: texto(obj.nome || chave, 60), w: num(obj.w) || 0, h: num(obj.h) || 0,
            criadoEm: num(obj.criadoEm) || 0, duracaoMs: num(obj.duracaoMs) || 0, versao: texto(obj.versao, 20), passos };
    }
    // Aceita um modelo ou uma gravação bruta do Aprendizado.
    function importar(textoJson, opcoes) {
        if (String(textoJson || '').length > 4000000) throw new Error('Arquivo grande demais.');
        let obj; try { obj = JSON.parse(textoJson); } catch (_) { throw new Error('O arquivo não é JSON válido.'); }
        return obj?.formato === 'arc-dungeon-v1' ? criarModelo(obj, opcoes) : validar(obj);
    }

    // Modelos embutidos vêm da pasta modelos-dg/ do repositório (build.py). Os locais têm prioridade.
    function embutidos(lista = globalThis.ARC_DG_MODELOS_EMBUTIDOS) {
        const saida = {};
        for (const m of Array.isArray(lista) ? lista : []) {
            try { const v = validar(m); saida[v.chave] = { ...v, origem: 'embutido' }; } catch (_) {}
        }
        return saida;
    }
    function armazem(storage, base = embutidos()) {
        const ler = () => { try { const v = JSON.parse(storage.getItem(CHAVE) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (_) { return {}; } };
        const todos = () => {
            const v = { ...base };
            for (const [k, m] of Object.entries(ler())) v[k] = { ...m, origem: 'local' };
            return v;
        };
        return {
            listar: () => Object.values(todos()),
            obter: (chave) => todos()[chave] || null,
            embutido: (chave) => base[chave] || null,
            porMapa: (mapa) => Object.values(todos()).find(m => m.mapa === mapa) || null,
            salvar(modelo) { const v = ler(); v[modelo.chave] = validar(modelo); storage.setItem(CHAVE, JSON.stringify(v)); return v[modelo.chave]; },
            // Apaga só a cópia local. Um modelo embutido continua disponível até outro substituí-lo.
            apagar(chave) { const v = ler(); delete v[chave]; storage.setItem(CHAVE, JSON.stringify(v)); },
            usar: () => storage.getItem(PREF) !== '0',
            definirUso: (on) => storage.setItem(PREF, on ? '1' : '0'),
        };
    }
    function exportar(modelo) { return JSON.stringify(validar(modelo), null, 1); }

    // Segue a rota do modelo. Devolve 'andando', 'acao', 'esperando', 'mapa', 'fim' ou 'falhou'.
    // As lutas ficam com o bot de Dungeon: ele só chama passo() quando não há monstro perto.
    // 3.31.0: parado 5 s longe do ponto devolve 'travado'. O bot de Dungeon passa a vez ao automático,
    // que resolve o obstáculo (quebrável, alavanca, estátua), e depois chama ressincronizar().
    const TRAVADO_MS = 5000;
    function criarReprodutor(modelo, agora = Date.now) {
        const passos = modelo.passos;
        let i = 0, desde = agora(), falhas = 0, esperaAte = 0, feito = false, ultimaPos = null, movidoEm = agora();
        function avancar() { i++; falhas = 0; desde = agora(); esperaAte = 0; feito = false; movidoEm = agora(); }
        // Depois do apoio, retoma no ponto mais próximo do personagem, mas nunca passa por cima de um
        // objetivo ainda não confirmado (alavanca, quebrável) nem de um botão/clique ainda não feito:
        // cruzar um trecho futuro não prova que o objetivo atual foi cumprido.
        function ressincronizar(C, confirmado) {
            desde = movidoEm = agora(); ultimaPos = null;
            if (!C || i >= passos.length) return i;
            const atual = passos[i];
            if ((atual.b || atual.c) && !feito) return i;
            let melhor = i, menor = Infinity;
            for (let j = i; j < passos.length; j++) {
                const p = passos[j];
                if (p.m !== C.M.nome) break;
                const pendente = p.obj ? !confirmado?.(p.obj) : false;
                const d = Math.hypot(p.x - C.px, p.y - C.py);
                if (d < menor) { menor = d; melhor = j; }
                if (pendente || (j > i && (p.b || p.c))) break;
            }
            if (melhor !== i) { i = melhor; falhas = 0; esperaAte = 0; feito = false; }
            return i;
        }
        async function passo(C, api) {
            if (i >= passos.length) return 'fim';
            let p = passos[i];
            if (p.m !== C.M.nome) {
                api.segura([]);
                return agora()-desde >= 8000 ? 'travado' : 'mapa';
            }
            if (p.obj) {
                api.segura([]);
                if (!api.confirmado?.(p.obj)) return 'objetivo';
                avancar(); return i >= passos.length ? 'fim' : 'andando';
            }
            const dist = Math.hypot(p.x - C.px, p.y - C.py);
            if (!ultimaPos || Math.hypot(C.px - ultimaPos.x, C.py - ultimaPos.y) >= 4) { ultimaPos = { x: C.px, y: C.py }; movidoEm = agora(); }
            if (dist > 28 && agora() - movidoEm >= TRAVADO_MS) { movidoEm = agora(); return 'travado'; }
            if (dist > 28) {
                if (!api.andaAte(C, { x: p.x, y: p.y, id: 'rota' + i }, 'rota:' + i)) {
                    // 3.31.1: caminho fechado quase sempre é um obstáculo que você abriu na gravação
                    // (quebrável, porta, estátua). Pede apoio ao automático em vez de pular pontos.
                    movidoEm = agora();
                    return 'travado';
                }
                if (agora()-desde > 20000) return 'travado';
                return 'andando';
            }
            api.segura([]);
            if (!feito) {
                if (p.b || p.c) {
                    if (agora() < esperaAte) return 'esperando';
                    const ok = p.b ? await api.botao(p.b) : api.clique(...p.c);
                    esperaAte = agora() + 700;
                    if (ok === false) {
                        if (++falhas >= 4) return 'travado';
                        return 'esperando';
                    }
                    feito = true; return 'acao';
                }
                feito = true;
                if (p.e) { esperaAte = agora() + p.e; return 'esperando'; }
            }
            if (agora() < esperaAte) return 'esperando';
            avancar();
            return i >= passos.length ? 'fim' : 'andando';
        }
        return { passo, atual: () => passos[i], ressincronizar, indice: () => i, total: passos.length, progresso: () => Math.round(100 * Math.min(i, passos.length) / passos.length) };
    }
    return { FORMATO, CHAVE, PREF, chaveDoMapa, criarModelo, validar, importar, exportar, embutidos, armazem, criarReprodutor };
});

(function (factory) {
    'use strict';
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else api.montar(typeof unsafeWindow === 'undefined' ? window : unsafeWindow, document, sessionStorage);
})(function () {
    'use strict';
    const CHAVE = 'vtLearnDadosV1';
    const ATIVO = 'vtAprendizadoAtivo';
    // 3.30.6: o mapeamento continua mesmo se a aba for recarregada, fechada ou trocada.
    const MAPEANDO = 'vtDgMapeandoV1';
    const campos = 'id t tipo kind nome x y w h r grupo ordem ativa ativo aberta aberto acesa aceso fechado fechada bloqueada liberada selada resolvida completa usada coletado estado valor alvo indice cor simbolo sentido direcao orientacao'.split(' ');
    function selecionar(obj, chaves = campos) {
        const saida = {};
        for (const k of chaves) {
            const v = obj?.[k];
            if (typeof v === 'boolean' || Number.isFinite(v)) saida[k] = v;
            if (typeof v === 'string') saida[k] = v.slice(0, 96);
        }
        return saida;
    }
    // Copia apenas regras de mapa conhecidas. Nunca serializa o iframe ou o estado completo do jogador.
    function regra(v, nivel = 0) {
        if (nivel > 5) return null;
        if (Array.isArray(v)) return v.slice(0, 300).map(x => regra(x, nivel + 1));
        if (v && typeof v === 'object') {
            const entradas = Object.entries(v).filter(([k]) =>
                /^[\w-]{1,60}$/.test(k) && !/token|senha|user|player|chat|email|cookie|session|secretKey/i.test(k));
            return Object.fromEntries(entradas.slice(0, 150).map(([k, x]) => [k, regra(x, nivel + 1)]));
        }
        return typeof v === 'string' ? v.slice(0, 96) : v;
    }
    const lista = v => Array.isArray(v) ? v : [];
    function lerRegras(M) {
        const dg = M.dg || {};
        const regras = {};
        for (const k of ['seq','seqGrupo','alavancas','abre','mimico','falsas','estatuas','selos','runas',
            'portas','portoes','pilares','placas','camaras','ordem','barreiras','chaves','puzzle','altares']) {
            if (dg[k] != null) regras[k] = regra(dg[k]);
        }
        return regras;
    }
    function mapa(M) {
        const dg = M.dg || {};
        return { ...selecionar(M, ['id','nome','dungeon','w','h','ks','andar']),
            chefePos: regra(M.chefePos), blocos: lista(M.blocks).map(b => selecionar(b)),
            armadilhas: lista(M.armadilhas).map(a => selecionar(a)), regras: lerRegras(M),
            camposDg: Object.keys(dg).filter(k => !k.startsWith('_')).slice(0, 100) };
    }
    function campo(root) {
        for (let i = 0; i < root.length; i++) {
            try {
                const f = root.frames[i];
                if (f.frameElement?.offsetParent !== null && f.VT_MAPA?.dungeon && f.VT_MP) return f;
            } catch (_) { /* outro domínio */ }
        }
        return null;
    }
    function ler(f, doc) {
        const V = f.VT_MP, M = f.VT_MAPA, d = V._dbg();
        const escala = +M.ks || 1.3;
        if (!Number.isFinite(d?.x) || !Number.isFinite(d?.y)) throw new Error('posição indisponível');
        const painel = doc.querySelector('.vt-chefe-hud');
        const hud = (painel?.innerText || painel?.textContent || '').replace(/\s+/g, ' ').trim()
            .split(/\bVocê/i)[0].replace(/\b\d+:\d\d\b/g, '').slice(0, 450);
        const objetos = lista(V._arm()).map(a => selecionar(a));
        const portas = lista(M.armadilhas).filter(a => a.aberta != null || a.bloqueada != null || a.t === 'barreira')
            .map(a => selecionar(a));
        const passagens = lista(M.blocks).filter(b => b.grupo != null)
            .map(b => selecionar(b, ['grupo','x','y','aberta','ativa','bloqueada']));
        const entidades = lista(V._inim?.());
        const destruidas = [], vivas = [];
        for (const m of entidades) if (m.objeto) {
            const id = m.cacaId ?? m.mpId ?? m.id;
            if (String(id).startsWith('q:')) (m.morto || m.stats?.dead || m.stats?.hp <= 0 ? destruidas : vivas).push(String(id).slice(2));
        }
        const inimigos = entidades.filter(m => !m.morto && !m.stats?.dead && m.stats?.hp !== 0);
        const chefe = inimigos.filter(m => m.boss || m.chefe || m.stats?.base?.maxHP >= 50000)
            .map(m => ({ ...selecionar(m, ['id','kind','name']), maxHP: m.stats?.base?.maxHP }));
        return { M, escala, x: Math.round(d.x * escala), y: Math.round(d.y * escala),
            estado: { hud, vivas, destruidas, objetos, portas, passagens, regras: lerRegras(M), morto: !!d.morto, automatico: !!d.auto, inimigos: inimigos.length, chefe } };
    }
    function criar(dados, agora = Date.now) {
        const run = dados || { formato: 'arc-dungeon-v1', inicio: agora(), ativo: true, mapas: [],
            colunasRota: ['ms', 'mapa', 'x', 'y'], rota: [], eventos: [] };
        let atual = null, referencia, ultimo = {}, assinaturas = {};
        const tempo = () => agora() - run.inicio;
        function evento(tipo, dados = {}) {
            const ponto = atual ? { mapa: atual.indice, x: atual.x, y: atual.y } : {};
            run.eventos.push({ ms: tempo(), tipo, ...ponto, ...dados });
        }
        function sair() {
            if (atual) evento('campo_ausente');
            atual = null; referencia = null; ultimo = {}; assinaturas = {};
        }
        function registrar(amostra) {
            if (!run.ativo) return;
            if (!amostra) { sair(); return; }
            const { M, escala, x, y, estado } = amostra;
            const chave = [M.id, M.nome, M.andar, M.w, M.h].join('|');
            if (!atual || atual.chave !== chave || referencia !== M) {
                const dados = { ...mapa(M), escala };
                const assinatura = JSON.stringify(dados);
                let indice = run.mapas.findIndex(m => JSON.stringify(m) === assinatura);
                if (indice < 0) indice = run.mapas.push(dados) - 1;
                atual = { chave, indice, x, y };
                referencia = M; ultimo = {}; assinaturas = {};
                evento('entrada');
            }
            const anterior = run.rota.at(-1);
            if (!anterior || anterior[1] !== atual.indice || anterior[2] !== x || anterior[3] !== y || !ultimo.objetos) {
                run.rota.push([tempo(), atual.indice, x, y]);
            }
            atual.x = x; atual.y = y;
            const mudancas = {};
            if (ultimo.vivas && estado.destruidas) {
                const ids = estado.destruidas.filter(id => ultimo.vivas.includes(id));
                if (ids.length) mudancas.quebrasFeitas = ids;
            }
            for (const [k, valor] of Object.entries(estado)) {
                const sig = JSON.stringify(valor);
                if (sig === assinaturas[k]) continue;
                if ((k === 'objetos' || k === 'portas') && ultimo[k]?.length === valor.length) {
                    const itens = [];
                    valor.forEach((item, i) => {
                        if (JSON.stringify(item) !== JSON.stringify(ultimo[k][i])) itens.push([i, item]);
                    });
                    mudancas[k + 'Alterados'] = itens;
                } else mudancas[k] = valor;
                assinaturas[k] = sig;
                ultimo[k] = valor;
            }
            if (Object.keys(mudancas).length) evento('estado', mudancas);
        }
        function marcar(tipo, detalhe) {
            if (run.ativo && atual) evento(tipo, detalhe);
        }
        function alternar() {
            run.ativo = !run.ativo;
            evento(run.ativo ? 'retomada' : 'pausa');
            atual = null;
        }
        if (dados?.ativo) evento('recarga');
        return { run, registrar, marcar, alternar, emCampo: () => !!atual,
            nome: () => atual && (run.mapas[atual.indice].nome || 'Dungeon') };
    }
    // ---------- Ajuda durante a gravação ----------
    // Você anda e decide o caminho. O bot só bebe poções, solta skills e liga o Automático nas lutas,
    // com os limites e teclas de Ajustes. Os cliques do bot não são confiáveis (isTrusted) e não viram ações gravadas.
    const AJUDA = 'vtAjudaV1';
    function lerAjuda(storage) {
        let v = {}; try { v = JSON.parse(storage.getItem(AJUDA) || '{}') || {}; } catch (_) {}
        return { pocoes: v.pocoes !== false, skills: v.skills !== false, auto: v.auto !== false };
    }
    function pct(doc, cls) {
        const w = parseFloat(doc.querySelector('.' + cls)?.firstElementChild?.style.width);
        return w >= 0 && w <= 100 ? w : NaN;
    }
    // Decide o que fazer neste instante. Função pura para testes.
    function decidirAjuda({ opcoes, cfg, vida, mana, res, inimigoPerto, autoLigado, morto }) {
        const acoes = [];
        if (morto || !(vida > 0)) return acoes;
        if (opcoes.pocoes) {
            if (vida < (+cfg.hp || 0)) acoes.push('pocao:hp');
            if (mana < (+cfg.mp || 0)) acoes.push('pocao:mp');
            if (res < (+cfg.res || 0)) acoes.push('pocao:st');
        }
        if (inimigoPerto && opcoes.skills) acoes.push('skills');
        if (opcoes.auto && inimigoPerto && !autoLigado) acoes.push('auto:on');
        if (opcoes.auto && !inimigoPerto && autoLigado) acoes.push('auto:off');
        return acoes;
    }
    function criarAjuda(root, doc, storage, agora = Date.now) {
        const vezes = {};
        const pode = (k, ms) => { const t = agora(); if ((vezes[k] || 0) + ms > t) return false; vezes[k] = t; return true; };
        // Skills e cada tipo de poção: intervalo sorteado entre 0,7s e 1,2s depois do uso.
        const proxima = {};
        const livre = (k) => agora() >= (proxima[k] || 0);
        const usar = (k, el) => { clicar(el); proxima[k] = agora() + 700 + Math.random() * 500; };
        const clicar = (el) => { if (typeof globalThis.VTAHK?.clique === 'function') VTAHK.clique(el); };
        const pronta = (b) => b && !b.disabled && !b.classList.contains('zero') && !b.classList.contains('rcb-recarga');
        const teclas = (s) => String(s || '').split(',').map(x => x.trim().toUpperCase()).filter(Boolean);
        let skillI = 0, autoNosso = false;
        return function passo(f) {
            const opcoes = lerAjuda(storage);
            if (!opcoes.pocoes && !opcoes.skills && !opcoes.auto) return '';
            let cfg = {}; try { cfg = JSON.parse(storage.getItem('vtCfg') || '{}') || {}; } catch (_) {}
            cfg = { hp: 70, mp: 50, res: 40, skills: '4,5,6,7,Q,E,Z', buffs: 'X', ...cfg };
            let d = null, inimigoPerto = false;
            try {
                d = f?.VT_MP?._dbg?.();
                const vivos = (f?.VT_MP?._inim?.() || []).filter(m => !m.morto && !(m.stats && (m.stats.dead || m.stats.hp <= 0)));
                inimigoPerto = !!d && vivos.some(m => Math.hypot(m.x - d.x, m.y - d.y) < 260);
            } catch (_) {}
            const acoes = decidirAjuda({ opcoes, cfg, vida: pct(doc, 'rpv-hp'), mana: pct(doc, 'rpv-mp'), res: pct(doc, 'rpv-st'),
                inimigoPerto, autoLigado: !!d?.auto, morto: !!d?.morto });
            for (const a of acoes) {
                if (a.startsWith('pocao:')) {
                    const sel = { hp: '.rcb-pot.rcb-hp', mp: '.rcb-pot.rcb-mp', st: '.rcb-pot.rcb-stp' }[a.slice(6)];
                    const b = doc.querySelector(sel);
                    if (pronta(b) && livre(a)) usar(a, b);
                } else if (a === 'skills' && livre('skill')) {
                    const barra = new Map();
                    for (const b of doc.querySelectorAll('button.rcb-sk')) {
                        if (!pronta(b) || b.classList.contains('vazio')) continue;
                        const t = (b.innerText || '').trim().split(/\s+/).pop().toUpperCase();
                        if (t && !barra.has(t)) barra.set(t, b);
                    }
                    const ordem = [...teclas(cfg.buffs), ...teclas(cfg.skills)].filter(t => barra.has(t));
                    if (ordem.length) { skillI = (skillI + 1) % ordem.length; usar('skill', barra.get(ordem[skillI])); }
                } else if (a === 'auto:on' && pode('auto', 1500)) {
                    if (typeof globalThis.VTAHK?.auto === 'function') globalThis.VTAHK.auto(f?.VT_MP, true);
                    autoNosso = true;
                }
                // Só desliga o Automático que a própria ajuda ligou.
                else if (a === 'auto:off' && autoNosso && pode('auto', 1500)) {
                    if (typeof globalThis.VTAHK?.auto === 'function') globalThis.VTAHK.auto(f?.VT_MP, false);
                    autoNosso = false;
                }
            }
            return acoes.length ? 'ajudando: ' + acoes.map(a => a.split(':')[0]).filter((v, i, l) => l.indexOf(v) === i).join(', ') : '';
        };
    }
    function montar(root, doc, sessao) {
        // A gravação fica no localStorage: sobrevive a recarregar e a trocar de aba. A cópia antiga da sessão é migrada.
        const storage = root.localStorage || sessao;
        let dados, aviso = '', erro = '', anterior, ultimoSalvo = 0;
        try {
            dados = JSON.parse(storage.getItem(CHAVE) || sessao.getItem(CHAVE));
        } catch (_) { aviso = 'Não consegui recuperar a gravação anterior.'; }
        let gravador = criar(dados?.formato === 'arc-dungeon-v1' ? dados : null);
        const painel = doc.createElement('div');
        painel.id = 'arc-aprendizado';
        painel.style.cssText = 'position:fixed;top:12px;right:12px;z-index:2147483647;width:265px;max-width:92vw';
        const ui = painel.attachShadow({ mode: 'open' });
        ui.innerHTML = `<style>
          section{background:#111b29;color:#f4f8ff;border:1px solid #426077;border-radius:12px;padding:12px;font:13px/1.45 system-ui;box-shadow:0 6px 24px #0006}
          header,nav{display:flex;align-items:center;justify-content:space-between;gap:6px}
          header{font-weight:700}small{color:#adc5d8}p{margin:6px 0}strong{color:#60e8c9}
          button{font:inherit;background:#263a50;color:inherit;border:0;border-radius:6px;padding:5px 8px;cursor:pointer}
          button:hover{background:#395578}button:disabled{opacity:.5;cursor:default}
          #exportar{background:#69e3c4;color:#082127;font-weight:700;width:100%;margin:8px 0}
          #modelo{background:#f0c870;color:#2a1d04;font-weight:700;width:100%;margin:0 0 8px}
          fieldset{border:1px solid #426077;border-radius:8px;margin:8px 0 0;padding:6px 8px}legend{color:#60e8c9;padding:0 4px}
          fieldset label{display:block}fieldset small{display:block}
          #erro{color:#ffd486}#estado{overflow-wrap:anywhere}nav button{flex:1}
        </style>
        <section><header>ARC · Aprendizado <button id="min" title="Recolher ou expandir">−</button></header>
          <strong id="estado"></strong><div id="detalhes"><small id="contagem"></small>
          <p>1. Entre na Dungeon: a gravação começa sozinha.<br>2. Jogue a partida inteira, até os 100% e o baú.<br>3. Saia e clique em Salvar como modelo da Dungeon, depois em Voltar ao bot.<br>Grave uma partida só; para recomeçar, use Nova gravação.</p>
          <nav><button id="pausa">Pausar</button><button id="marcar">Marcar</button></nav>
          <fieldset id="ajuda"><legend>Ajuda durante a gravação</legend>
            <label><input type="checkbox" id="aj-pocoes"> Poções (sobrevivência)</label>
            <label><input type="checkbox" id="aj-skills"> Skills e buffs com inimigo perto</label>
            <label><input type="checkbox" id="aj-auto"> Automático do jogo nas lutas</label>
            <small>Usa os limites e as teclas de Ajustes. Você continua andando; o Automático pode deslocar o personagem e isso entra no trajeto.</small>
            <small id="aj-estado"></small>
          </fieldset>
          <button id="exportar">Finalizar e baixar JSON</button>
          <button id="modelo" title="O bot de Dungeon passa a repetir esta rota">Salvar como modelo da Dungeon</button>
          <nav><button id="novo">Nova gravação</button><button id="voltar">Voltar ao bot</button></nav>
          <small>Gravação local nesta aba. Baixe antes de fechar.</small></div>
          <div id="erro" role="status"></div></section>`;
        doc.body.appendChild(painel);
        const $ = id => ui.getElementById(id);
        // Preferências e Ajustes do bot ficam no localStorage, não na sessão da gravação.
        const ajudaStorage = root.localStorage || storage;
        const ajudar = criarAjuda(root, doc, ajudaStorage);
        const desenharAjuda = () => {
            const o = lerAjuda(ajudaStorage);
            $('aj-pocoes').checked = o.pocoes; $('aj-skills').checked = o.skills; $('aj-auto').checked = o.auto;
        };
        for (const id of ['aj-pocoes', 'aj-skills', 'aj-auto']) $(id).addEventListener('change', () => {
            ajudaStorage.setItem(AJUDA, JSON.stringify({ pocoes: $('aj-pocoes').checked, skills: $('aj-skills').checked, auto: $('aj-auto').checked }));
        });
        desenharAjuda();
        function mostrar() {
            const { run } = gravador;
            $('estado').textContent = run.modeloSalvo ? '✓ Modelo salvo · clique em Voltar ao bot' : !run.ativo ? 'Pausado' : gravador.emCampo() ? '● Gravando · ' + gravador.nome() + ' · jogue até os 100% e o baú'
                : run.mapas.length ? 'Fora da Dungeon · clique em Salvar como modelo da Dungeon' : 'Pronto · entre na Dungeon para começar a gravar';
            $('contagem').textContent = run.rota.length + ' posições · ' + run.eventos.length + ' eventos';
            $('pausa').textContent = run.ativo ? 'Pausar' : 'Retomar';
            $('marcar').disabled = !gravador.emCampo();
            $('exportar').disabled = !run.rota.length;
            $('modelo').disabled = !run.rota.length;
            $('exportar').textContent = run.ativo ? 'Finalizar e baixar JSON' : 'Baixar JSON';
            $('erro').textContent = erro || aviso;
        }
        // Converte a gravação em modelo e guarda. Automático ao sair da Dungeon depois dos 100%.
        function salvarModelo(automatico = false) {
            const MOD = globalThis.ARCDungeonModelo;
            if (!MOD) { erro = 'Módulo de modelos indisponível nesta versão.'; return false; }
            try {
                if (gravador.run.ativo) gravador.alternar();
                salvar();
                const modelo = MOD.criarModelo(gravador.run, { lista: root.ARC_DUNGEON?.lista || {} });
                const armazem = MOD.armazem(root.localStorage);
                const antigo = armazem.obter(modelo.chave);
                if (!automatico && antigo?.origem === 'local' && !root.confirm('Substituir o modelo salvo de ' + antigo.nome + '?')) return false;
                armazem.salvar(modelo);
                gravador.run.modeloSalvo = modelo.chave; salvar();
                // 3.38.0: mapeamento concluído. Sem isto, fechar a aba em vez de clicar em Voltar ao bot deixava
                // todas as abas do jogo abrindo no gravador, sem o bot.
                try { root.localStorage.removeItem(MAPEANDO); } catch (_) {}
                aviso = (automatico ? '✓ Partida concluída. ' : '✓ ') + 'Modelo de ' + modelo.nome + ' salvo (' + modelo.passos.length +
                    ' passos). Clique em Voltar ao bot e escolha a Dungeon no modo Dungeon.';
                erro = '';
                return true;
            } catch (e) { erro = e.message; return false; }
        }
        function salvar() {
            ultimoSalvo = Date.now();
            try {
                const json = JSON.stringify(gravador.run);
                if (json.length > 3500000) throw new Error('limite');
                storage.setItem(CHAVE, json);
            } catch (_) {
                if (gravador.run.ativo) gravador.alternar();
                aviso = 'Sem espaço. Baixe o JSON agora, antes de recarregar.';
            }
        }
        function clique(e) {
            if (!e.isTrusted || !gravador.emCampo() || !gravador.run.ativo) return;
            const alvo = e.target;
            if (alvo?.matches?.('canvas')) {
                const r = alvo.getBoundingClientRect();
                if (r.width && r.height) gravador.marcar('clique_canvas', {
                    u: Math.round(1000 * (e.clientX - r.left) / r.width) / 1000,
                    v: Math.round(1000 * (e.clientY - r.top) / r.height) / 1000 });
            } else {
                const b = alvo?.closest?.('.vt-chefe-hud button');
                if (b) gravador.marcar('botao_hud', { acao: b.textContent.trim().slice(0, 60) });
            }
        }
        doc.addEventListener('pointerdown', clique, true);
        let falhaAuto = false;
        function tick() {
            if (!gravador.run.ativo) return;
            try {
                const f = campo(root);
                if (anterior !== f?.document) {
                    anterior?.removeEventListener('pointerdown', clique, true);
                    anterior = f?.document;
                    anterior?.addEventListener('pointerdown', clique, true);
                }
                gravador.registrar(f ? ler(f, doc) : null);
                // Marca a partida como concluída quando o HUD chega aos 100%; ao sair, salva o modelo sozinho.
                if (f && /—\s*100%/.test(doc.querySelector('.vt-chefe-hud')?.innerText || '')) gravador.run.completou = true;
                erro = !f && doc.querySelector('.vt-chefe-hud')?.offsetParent ? 'Mapa ainda sem leitura. Aguarde antes de avançar.' : '';
                // 3.38.0: depois da leitura, para o erro do salvamento automático não ser apagado no mesmo instante.
                if (!f && gravador.run.completou && !gravador.run.modeloSalvo && gravador.run.rota.length && !falhaAuto) {
                    if (!salvarModelo(true)) { falhaAuto = true; erro = 'Não consegui salvar o modelo sozinho: ' + erro + ' Use Salvar como modelo ou Baixar JSON.'; }
                }
            } catch (_) { erro = 'Leitura indisponível. Tentando novamente…'; }
            if (Date.now() - ultimoSalvo >= 2000) salvar();
            mostrar();
        }
        $('min').onclick = () => {
            $('detalhes').hidden = !$('detalhes').hidden;
            $('min').textContent = $('detalhes').hidden ? '+' : '−';
        };
        $('marcar').onclick = () => {
            gravador.marcar('marcador'); salvar(); mostrar();
            $('marcar').textContent = 'Marcado ✓';
            setTimeout(() => { $('marcar').textContent = 'Marcar'; }, 1000);
        };
        $('pausa').onclick = () => { gravador.alternar(); salvar(); tick(); mostrar(); };
        $('exportar').onclick = () => {
            tick();
            const { run } = gravador;
            if (!run.rota.length) return;
            if (run.ativo) gravador.alternar();
            salvar();
            const blob = new Blob([JSON.stringify(run)], { type: 'application/json' });
            const a = doc.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'ARC-Dungeon-' + new Date(run.inicio).toISOString().replace(/[:.]/g, '-') + '.json';
            doc.body.appendChild(a); VTAHK.clique(a); a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 30000);
            mostrar();
        };
        // Converte a gravação em modelo e guarda neste navegador. O bot de Dungeon passa a segui-lo.
        $('modelo').onclick = () => { tick(); salvarModelo(false); mostrar(); };
        $('novo').onclick = () => {
            if (gravador.run.rota.length && !gravador.run.modeloSalvo && !root.confirm('Descartar a gravação atual, que ainda não virou modelo?')) return;
            gravador = criar(); aviso = ''; falhaAuto = false; salvar(); tick(); mostrar();
        };
        $('voltar').onclick = () => {
            const semModelo = gravador.run.rota.length && !gravador.run.modeloSalvo;
            if (semModelo && !root.confirm('A gravação ainda não virou modelo. Sair mesmo assim? Ela fica guardada e reaparece em Mapear esta Dungeon só se você não começar outra.')) return;
            if (gravador.run.ativo) gravador.alternar();
            salvar();
            sessao.removeItem(ATIVO);
            try { root.localStorage.removeItem(MAPEANDO); } catch (_) {}
            root.location.reload();
        };
        window.addEventListener('pagehide', salvar);
        mostrar(); tick(); setInterval(tick, 200);
        // A ajuda roda em ritmo próprio, inclusive com a gravação pausada.
        setInterval(() => { try { const f = campo(root); $('aj-estado').textContent = f ? ajudar(f) : ''; } catch (_) {} }, 100);
    }
    return { MAPEANDO, criar, montar, campo, ler, mapa, decidirAjuda, lerAjuda, criarAjuda };
});
} else if (sessionStorage.getItem('vtAprendizadoAtivo') === 'rotina') {
(function(factory){
    'use strict';
    const api=factory();
    if(typeof module==='object' && module.exports)module.exports=api;
    else api.montar(typeof unsafeWindow==='undefined'?window:unsafeWindow,document,sessionStorage);
})(function(){
    'use strict';
    const CHAVE='arcGravacaoRotinaV1', FORMATO='arc-rotina-v1';
    const privado='input,textarea,select,[contenteditable],[role="textbox"],form,[id*="chat" i],[class*="chat" i],.fc-msgs,[class*="rch-"],[class*="captcha" i],[id*="captcha" i],[id*="login" i]';
    const controles='button,[role="button"],.rtp-it,[data-sub],.fx,.wb-row,[role="tab"]';
    const telas={
        menu:'#rtpMenu',profissoes:'#profBox',confirmacao:'#cfmBox',chefes:'.wb-tab-fav',
        cacada:'#panelHunt',dungeon:'.vt-chefe-hud',cidade:'.up-city-close',combate:'.wb-abox',dialogo:'dialog[open],[role="dialog"]'
    };
    const visivel=el=>!!el?.getClientRects().length && el.ownerDocument.defaultView.getComputedStyle(el).visibility!=='hidden';
    // Somente termos da interface. Não copiar texto livre, nomes de jogadores ou identificadores de conta.
    const termos=/(?:^|\s)(ir para as minas profundas|minas profundas|consertar|ferreiro|osric|forjar|picareta|comprar|vender|fundir|mineração|profissões|início|pesca|pescar|coletar|caçada|viajar|teleportar|mapa|mochila|equipar|desequipar|usar|confirmar|cancelar|fechar|abrir|voltar|sim|não|entrar|sair|iniciar|parar|menu|favoritos|chefes|chefe|enfrentar|atacar|fugir|desafiar|dungeon|recompensa|resgatar|habilidades|atributos|missões|aceitar|entregar|loja|cidade|arena|inventário|auto|próximo|continuar|salvar|trocar|selecionar|melhorar|criar|fabricar|refinar|[\d.]+ (?:de )?ouro)(?=$|[\s·:!?()])/giu;
    function acao(el){
        const texto=String(el.innerText || el.title || el.getAttribute('aria-label') || '').slice(0,160);
        return [...texto.matchAll(termos)].slice(0,5).map(m=>m[1]).join(' ');
    }
    function estado(doc,campo){
        const s={telas:Object.keys(telas).filter(k=>visivel(doc.querySelector(telas[k])))};
        // As telas do jogo também podem ser redesenhadas sem mudar de mapa.
        for(const k of s.telas){
            const botoes=[...doc.querySelector(telas[k]).querySelectorAll(controles)]
                .filter(el=>!el.closest(privado) && visivel(el)).slice(0,16).map(acao).filter(Boolean);
            if(botoes.length)(s.opcoes ||= {})[k]=botoes;
        }
        const mini=doc.querySelector('.rmp-mini')?.textContent || '';
        const xy=mini.match(/(\d+)\s*,\s*(\d+)/);
        if(xy)s.minimapa=[+xy[1],+xy[2]];
        try{
            const nome=campo?.VT_MAPA?.nome;
            if(typeof nome==='string')s.mapa=nome.slice(0,65);
            const pos=campo?.VT_MP?._dbg?.();
            if(Number.isFinite(pos?.x) && Number.isFinite(pos?.y))s.posicao=[Math.round(pos.x),Math.round(pos.y)];
        }catch{ /* A troca de mapa pode substituir o iframe durante a leitura. */ }
        const prof=doc.querySelector('#profBox');
        if(visivel(prof)){
            const texto=prof.innerText || '';
            const dur=texto.match(/Durabilidade\s*:?\s*(\d+)\s*\/\s*(\d+)/i);
            if(dur)s.durabilidade=[+dur[1],+dur[2]];
            const nv=texto.match(/(Mineração|Pesca)\s*[·:-]?\s*Nv\.?\s*(\d+)/i);
            if(nv)s.profissao=[nv[1],+nv[2]];
        }
        return s;
    }
    function clique(e,origem){
        const alvo=e.target;
        if(!e.isTrusted || !alvo?.closest || alvo.closest(privado))return;
        const el=alvo.closest(controles+',canvas') || alvo;
        const r=el.getBoundingClientRect();
        if(!r.width || !r.height)return;
        const dados={origem,elemento:el.tagName.toLowerCase(),botao:e.button,
            ponto:[Math.round(e.clientX),Math.round(e.clientY)],
            janela:[el.ownerDocument.defaultView.innerWidth,el.ownerDocument.defaultView.innerHeight],
            relativo:[+((e.clientX-r.left)/r.width).toFixed(4),+((e.clientY-r.top)/r.height).toFixed(4)]};
        const classes=[...el.classList].filter(c=>/^[a-z][a-z_-]{1,35}$/i.test(c)).slice(0,4);
        if(classes.length)dados.classes=classes;
        if(el.matches(controles))dados.acao=acao(el);
        if(el.tagName==='CANVAS')dados.canvas=[el.width,el.height];
        return dados;
    }
    function criar(salvo,agora=Date.now,limite=1600000){
        const anterior=salvo?.formato===FORMATO && Array.isArray(salvo.eventos) && Number.isFinite(salvo.inicio);
        const run=anterior?salvo:{formato:FORMATO,inicio:agora(),ativo:true,eventos:[]};
        let ultimo='',tamanho=JSON.stringify(run).length;
        function registrar(tipo,dados={}){
            if(!run.ativo)return;
            const evento={ms:Math.max(0,agora()-run.inicio),tipo,...dados};
            const json=JSON.stringify(evento);
            if(tamanho+json.length>limite){run.ativo=false;run.lotado=true;return;}
            tamanho+=json.length+1;
            run.eventos.push(evento);
        }
        function observar(s){
            if(!run.ativo)return;
            const chave=JSON.stringify(s);
            if(chave!==ultimo){registrar('estado',s);ultimo=chave;}
        }
        function pausar(){
            if(run.ativo){registrar('pausa');run.ativo=false;}
        }
        function retomar(){
            if(!run.ativo && !run.lotado){ultimo='';run.ativo=true;registrar('retomada');}
        }
        registrar(anterior?'recarga':'inicio');
        return {run,registrar,observar,pausar,retomar};
    }
    function montar(root,doc,storage){
        let salvo,aviso='';
        try{salvo=JSON.parse(storage.getItem(CHAVE));}catch{aviso='Não foi possível ler a sessão anterior.';}
        let g=criar(salvo),ultimoSalvo='',campoDoc=null;
        const host=doc.createElement('div');
        host.id='arc-gravacao';
        const sombra=host.attachShadow({mode:'open'});
        sombra.innerHTML='<style>'+
        ':host{all:initial;position:fixed;top:12px;right:12px;z-index:2147483647;color:#f2f5fa;font:14px/1.4 system-ui}'+
        'section{width:268px;max-width:90vw;background:#152132;border:1px solid #496179;border-radius:12px;padding:12px;box-shadow:0 5px 24px #0006}'+
        'header,nav{display:flex;align-items:center;gap:6px}header{justify-content:space-between;font-weight:700}'+
        'button{border:0;border-radius:6px;color:inherit;background:#314763;padding:8px;cursor:pointer;font:inherit}button:hover{filter:brightness(1.2)}'+
        'button:disabled{opacity:.45;cursor:default}nav button{flex:1}#baixar{width:100%;background:#68e3be;color:#102c31;font-weight:700;margin:7px 0}'+
        'small{display:block;margin-top:8px;color:#becfe3}#aviso{color:#ffcb84}#estado{color:#74e2bf;font-variant-numeric:tabular-nums;margin:6px 0}'+
        '</style><section><header>Gravação de rotina<button id="min" title="Recolher ou expandir">−</button></header>'+
        '<div id="estado"></div><div id="aviso"></div><div id="corpo"><nav><button id="pausa"></button><button id="marcar">Marcar etapa</button></nav>'+
        '<button id="baixar">Finalizar e baixar JSON</button><nav><button id="novo">Nova gravação</button><button id="voltar">Voltar ao bot</button></nav>'+
        '<small>Bot pausado. Dados locais nesta aba. Baixe o arquivo antes de fechar.</small></div></section>';
        doc.body.appendChild(host);
        const $=id=>sombra.getElementById(id);
        function mostrar(){
            const r=g.run,seg=Math.floor((r.ativo?Date.now()-r.inicio:(r.eventos.at(-1)?.ms||0))/1000);
            $('estado').textContent=(r.ativo?'● Gravando':'Pausado')+' · '+Math.floor(seg/60)+':'+String(seg%60).padStart(2,'0')+' · '+r.eventos.length+' eventos';
            $('aviso').textContent=aviso || (r.lotado?'Limite atingido. Baixe o JSON e inicie outra gravação.':'');
            $('pausa').textContent=r.ativo?'Pausar':'Retomar';
            $('pausa').disabled=!!r.lotado;
            $('marcar').disabled=!r.ativo;
        }
        function salvar(){
            const chave=g.run.eventos.length+':'+g.run.ativo;
            if(chave===ultimoSalvo)return;
            try{storage.setItem(CHAVE,JSON.stringify(g.run));ultimoSalvo=chave;}
            catch{g.pausar();aviso='Sem espaço nesta aba. Baixe o JSON antes de sair.';mostrar();}
        }
        function campo(){
            const f=doc.querySelector('#vtCampo') || [...doc.querySelectorAll('iframe')].find(el=>visivel(el)&&/valterra/.test(el.src));
            return visivel(f)?f:null;
        }
        function amostrar(){
            if(!g.run.ativo)return;
            const f=campo();
            let atual=null;
            try{atual=f?.contentDocument || null;}catch{ /* sem acesso */ }
            if(atual!==campoDoc){
                if(campoDoc)ouvir(campoDoc,false);
                campoDoc=atual;
                if(atual)ouvir(atual,true);
            }
            g.observar(estado(doc,f?.contentWindow));
        }
        function apontar(e){
            if(!g.run.ativo || e.target===host || e.composedPath().includes(host))return;
            const dados=clique(e,e.currentTarget===doc?'jogo':'campo');
            if(!dados)return;
            amostrar();g.registrar('clique',dados);
            root.setTimeout(amostrar,80);
            root.setTimeout(salvar,150);
        }
        function navegar(e){
            if(!g.run.ativo || !e.isTrusted || e.repeat || e.target===host || e.target.closest?.(privado))return;
            if(!['Escape','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
            g.registrar('navegacao',{tecla:e.key,origem:e.currentTarget===doc?'jogo':'campo'});
        }
        function ouvir(d,ligar){
            const evento=ligar?'addEventListener':'removeEventListener';
            d[evento]('pointerdown',apontar,true);
            d[evento]('keydown',navegar,true);
        }
        $('min').onclick=()=>{
            $('corpo').hidden=!$('corpo').hidden;
            $('min').textContent=$('corpo').hidden?'+':'−';
        };
        $('pausa').onclick=()=>{
            if(g.run.ativo)g.pausar();else g.retomar();
            amostrar();salvar();mostrar();
        };
        $('marcar').onclick=()=>{
            const nota=root.prompt('Nota desta etapa (opcional, sem dados pessoais)','');
            if(nota===null)return;
            amostrar();g.registrar('marcador',{nota:nota.trim().slice(0,200)});salvar();mostrar();
        };
        $('baixar').onclick=()=>{
            amostrar();g.pausar();salvar();mostrar();
            const a=doc.createElement('a');
            a.href=URL.createObjectURL(new Blob([JSON.stringify(g.run)],{type:'application/json'}));
            a.download='arc-rotina-'+new Date(g.run.inicio).toISOString().replace(/[:.]/g,'-')+'.json';
            doc.body.appendChild(a);VTAHK.clique(a);a.remove();
            root.setTimeout(()=>URL.revokeObjectURL(a.href),30000);
        };
        $('novo').onclick=()=>{
            if(!root.confirm('Substituir esta gravação? Baixe o JSON anterior antes de continuar.'))return;
            g=criar();aviso='';ultimoSalvo='';amostrar();salvar();mostrar();
        };
        $('voltar').onclick=()=>{
            if(!root.confirm('Voltar ao bot pausado? Baixe o JSON antes de fechar a aba.'))return;
            g.pausar();salvar();
            if(aviso && !root.confirm('A gravação pode estar incompleta. Já baixou o JSON?'))return;
            storage.removeItem('vtAprendizadoAtivo');root.location.reload();
        };
        ouvir(doc,true);
        root.addEventListener('pagehide',salvar);
        root.setInterval(amostrar,250);
        root.setInterval(()=>{salvar();mostrar();},1000);
        amostrar();salvar();mostrar();
    }
    return {criar,estado,clique,montar};
});
} else {
(function (factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else globalThis.VTRuntime = api.criarRuntime({ storage: localStorage });
})(function () {
    'use strict';
    const CHAVE = 'vtModosV1';
    const DIA_KEY = 'vtDiarioV1';
    const FARM_KEY = 'vtFarmPocoesV1';
    const DG_KEY = 'vtDungeonV1';
    const PP_KEY = 'vtPepitaFaseV1';
    const MODOS = { globais: 'Chefes globais', chefesXP: 'Chefes + Upar', chefesMineracao: 'Chefes + Mineração', chefesPesca: 'Chefes + Pescaria', chefesDungeon: 'Chefes + Dungeon', upar: 'Upar', evento: 'Evento', sobrevivencia: 'Sobrevivência', pocoes: 'Farmar poções', dungeon: 'Dungeon', mapa: 'Chefes de mapa', pesca: 'Pescaria', mineracao: 'Mineração', pepita: 'Minerar (pepita)', rotina: 'Rotina completa' };
    function diaBrasilia(data = new Date()) {
        const partes = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(data);
        const valor = Object.fromEntries(partes.filter(p => p.type !== 'literal').map(p => [p.type, p.value]));
        return `${valor.year}-${valor.month}-${valor.day}`;
    }
    function minutosBrasilia(data = new Date()) {
        const partes = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(data);
        const hora = +(partes.find(p => p.type === 'hour')?.value || 0), minuto = +(partes.find(p => p.type === 'minute')?.value || 0);
        return hora * 60 + minuto;
    }
    function minuto(hora) { const [h, m] = hora.split(':').map(Number); return h * 60 + m; }
    const HORA_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
    function normalizarFaixasChefes(lista) {
        if (!Array.isArray(lista)) return [];
        const saida = [];
        for (const f of lista) {
            const inicio = String(f?.inicio || '').trim(), fim = String(f?.fim || '').trim();
            if (!HORA_RE.test(inicio) || !HORA_RE.test(fim)) continue;
            saida.push({ inicio, fim });
            if (saida.length >= 12) break;
        }
        return saida;
    }
    function nomeChefeNormal(s) {
        return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
            .replace(/★/g, '').replace(/\s+/g, ' ').trim();
    }
    function normalizarChefesPorBoss(valor) {
        if (!Array.isArray(valor)) return [];
        const saida = [], pos = new Map();
        for (const item of valor) {
            const nome = String(item?.nome || '').replace(/\s+/g, ' ').trim().slice(0, 60);
            if (!nome) continue;
            const faixas = normalizarFaixasChefes(item.faixas || (item.inicio && item.fim ? [{ inicio: item.inicio, fim: item.fim }] : []));
            if (!faixas.length) continue;
            const chave = nomeChefeNormal(nome);
            if (pos.has(chave)) {
                const alvo = saida[pos.get(chave)];
                for (const f of faixas) if (alvo.faixas.length < 12 && !alvo.faixas.some(x => x.inicio === f.inicio && x.fim === f.fim)) alvo.faixas.push(f);
            } else {
                pos.set(chave, saida.length);
                saida.push({ nome, faixas: faixas.slice(0, 12) });
            }
            if (saida.length >= 40) break;
        }
        return saida;
    }
    function dentroFaixasChefes(faixas, data = new Date()) {
        if (!Array.isArray(faixas) || !faixas.length) return true;
        const agora = minutosBrasilia(data);
        return faixas.some(({ inicio, fim }) => {
            const i = minuto(inicio), f = minuto(fim);
            return i === f || (i < f ? agora >= i && agora < f : agora >= i || agora < f);
        });
    }
    function modoAgenda(config, data = new Date()) {
        if (!config.agendaAtiva) return config.modo === 'rotina' ? config.rotinaAtividade : config.modo;
        const agora = minutosBrasilia(data), inicio = minuto(config.agendaInicio), fim = minuto(config.agendaFim);
        const dentro = inicio === fim || (inicio < fim ? agora >= inicio && agora < fim : agora >= inicio || agora < fim);
        return dentro ? config.agendaModo : config.agendaFora;
    }
    // Chefes + Upar: horário diário em que os chefes são procurados. Sem faixas, vale o dia todo.
    // Fórmula antiga (chefesInicio/chefesFim) continua valendo quando não há chefesFaixas.
    function dentroJanelaChefes(config, data = new Date()) {
        const faixas = Array.isArray(config.chefesFaixas) && config.chefesFaixas.length
            ? config.chefesFaixas
            : (config.chefesInicio && config.chefesFim ? [{ inicio: config.chefesInicio, fim: config.chefesFim }] : []);
        return dentroFaixasChefes(faixas, data);
    }
    // 3.43.37: horário por nome do chefe. Quando há qualquer horário por chefe, SÓ os chefes
    // assinalados são procurados — cada um dentro das suas faixas. Chefe não assinalado fica de
    // fora (mesmo na janela geral) e, fora de todas as faixas deles, o bot só farma. Sem horário
    // por chefe, valem as faixas gerais (vazio = dia todo).
    function chefeNaJanelaChefes(config, nome, data = new Date()) {
        const lista = config.chefesPorBoss || [];
        if (lista.length) {
            const chave = nomeChefeNormal(nome);
            const proprio = chave && lista.find(b => nomeChefeNormal(b.nome) === chave);
            return proprio ? dentroFaixasChefes(proprio.faixas, data) : false;
        }
        return dentroJanelaChefes(config, data);
    }
    // Abre a lista se há algum chefe assinalado na faixa dele agora (ou, sem horário por chefe,
    // se a janela geral está aberta).
    function procurarChefesAgoraEm(config, data = new Date()) {
        const lista = config.chefesPorBoss || [];
        if (lista.length) return lista.some(b => dentroFaixasChefes(b.faixas, data));
        return dentroJanelaChefes(config, data);
    }
    function normalizarConfig(valor = {}) {
        const bruto = valor.nivelMaxMinerio;
        const maxMinerio = (typeof bruto === 'number' || (typeof bruto === 'string' && /^\d+$/.test(bruto))) ? Number(bruto) : 0;
        let chefesFaixas, chefesInicio, chefesFim;
        if (Array.isArray(valor.chefesFaixas)) {
            chefesFaixas = normalizarFaixasChefes(valor.chefesFaixas);
            chefesInicio = chefesFaixas[0]?.inicio || '';
            chefesFim = chefesFaixas[0]?.fim || '';
        } else {
            chefesInicio = HORA_RE.test(valor.chefesInicio || '') ? valor.chefesInicio : '';
            chefesFim = HORA_RE.test(valor.chefesFim || '') ? valor.chefesFim : '';
            chefesFaixas = (chefesInicio && chefesFim) ? [{ inicio: chefesInicio, fim: chefesFim }] : [];
        }
        return {
            modo: valor.modo !== 'pocoes' && Object.hasOwn(MODOS, valor.modo) ? valor.modo : 'globais',
            rotinaAtividade: Object.hasOwn(MODOS, valor.rotinaAtividade) && !['rotina', 'pocoes', 'sobrevivencia'].includes(valor.rotinaAtividade) ? valor.rotinaAtividade : 'globais',
            dungeon: String(valor.dungeon || 'fornalha'),
            mapa: String(valor.mapa || ''),
            campos: Object.fromEntries(['upar','chefesXP'].map(modo => [modo, {
                modo: valor.campos?.[modo]?.modo === 'fixo' ? 'fixo' : 'automatico',
                mapa: String(valor.campos?.[modo]?.mapa || ''),
            }])),
            anteriores: Math.max(0, Math.min(99, Math.trunc(Number(valor.anteriores) || 0))),
            pararReliquia: valor.pararReliquia !== false,
            limiteMapa: Math.max(0, Math.min(9999, Math.trunc(Number(valor.limiteMapa) || 0))),
            presetFarm: ['farm','skills','manual','joias','pvp'].includes(valor.presetFarm) ? valor.presetFarm : 'manual',
            grupo: valor.grupo !== false,
            ptFixa: valor.ptFixa === true,
            criarGrupo: valor.criarGrupo !== false,
            trocarServidor: valor.trocarServidor !== false,
            combateCampo: valor.combateCampo !== false,
            consertarPicareta: valor.consertarPicareta === true,
            alternarMina: valor.alternarMina !== false,
            comprarFerro: valor.comprarFerro === true,
            nivelMaxMinerio: Number.isInteger(maxMinerio) && maxMinerio >= 0 && maxMinerio <= 100 ? maxMinerio : 0,
            agendaAtiva: valor.agendaAtiva === true,
            agendaInicio: /^([01]\d|2[0-3]):[0-5]\d$/.test(valor.agendaInicio || '') ? valor.agendaInicio : '12:00',
            agendaFim: /^([01]\d|2[0-3]):[0-5]\d$/.test(valor.agendaFim || '') ? valor.agendaFim : '20:00',
            chefesInicio, chefesFim, chefesFaixas,
            chefesPorBoss: normalizarChefesPorBoss(valor.chefesPorBoss),
            agendaModo: Object.hasOwn(MODOS, valor.agendaModo) && !['rotina', 'pocoes', 'sobrevivencia'].includes(valor.agendaModo) ? valor.agendaModo : 'globais',
            agendaFora: Object.hasOwn(MODOS, valor.agendaFora) && !['rotina', 'pocoes', 'sobrevivencia'].includes(valor.agendaFora) ? valor.agendaFora : 'upar',
            builds: Object.fromEntries(Object.keys(MODOS).map(modo => {
                const padrao = ['dungeon', 'pesca', 'mineracao', 'pepita'].includes(modo) ? 2 : 1;
                const escolhida = Math.trunc(Number(valor.builds?.[modo]) || padrao);
                return [modo, Math.max(1, Math.min(3, escolhida))];
            })),
        };
    }
    function selecionarMapa(mapas, nivel, config) {
        if (!(nivel > 0)) return null;
        const liberados = mapas.filter(m => m[2] <= nivel);
        if (config.mapa) return liberados.find(m => m[0] === config.mapa) || null;
        return liberados[Math.max(0, liberados.length - 1 - config.anteriores)] || null;
    }
    function criarRuntime({ storage, timer = setTimeout } = {}) {
        let salvo = {};
        try { salvo = JSON.parse(storage.getItem(CHAVE) || '{}') || {}; } catch (_) {}
        const config = normalizarConfig(salvo);
        let diario = { dia: diaBrasilia(), chefesMapa: 0 };
        try { diario = { ...diario, ...(JSON.parse(storage.getItem(DIA_KEY) || '{}')) }; } catch (_) {}
        function sincronizarDia() {
            const dia = diaBrasilia();
            if (diario.dia !== dia) diario = { dia, chefesMapa: 0 };
            return diario;
        }
        function salvarDia() { storage.setItem(DIA_KEY, JSON.stringify(sincronizarDia())); }
        const motores = {};
        let core = null, geracao = 0, ligadoAnterior = false, farmPocoes = false, farmForcado = null;
        try {
            const salvoFarm = JSON.parse(storage.getItem(FARM_KEY) || 'null');
            farmPocoes = salvoFarm?.ativo === true;
            farmForcado = farmPocoes && salvoFarm?.forcado?.mapa ? salvoFarm.forcado : null;
        } catch (_) {}
        // O farm automático por falta de ouro sobrevive à recarga também nos modos combinados.
        if (['sobrevivencia', 'evento'].includes(config.modo) || (!farmForcado && ['chefesXP', 'chefesMineracao', 'chefesPesca', 'chefesDungeon'].includes(config.modo === 'rotina' ? config.rotinaAtividade : config.modo))) { farmPocoes = false; farmForcado = null; }
        const modoBase = () => config.modo === 'rotina' ? config.rotinaAtividade : config.modo;
        // Chefes + Dungeon alterna entre as fases 'globais' e 'dungeon'. A fase sobrevive à recarga.
        let dg = { fase: 'globais', semChaves: '', bloqueioAte: 0 };
        try { dg = { ...dg, ...(JSON.parse(storage.getItem(DG_KEY) || '{}') || {}) }; } catch (_) {}
        if (dg.fase !== 'dungeon') dg.fase = 'globais';
        const salvarDg = () => { try { storage.setItem(DG_KEY, JSON.stringify(dg)); } catch (_) {} };
        // 3.42.0: Minerar (pepita) pesca quando falta ouro para o conserto e volta a minerar.
        let pp = { fase: 'mina', fimPesca: 0 };
        try { pp = { ...pp, ...(JSON.parse(storage.getItem(PP_KEY) || '{}') || {}) }; } catch (_) {}
        if (pp.fase !== 'pesca') pp.fase = 'mina';
        const salvarPp = () => { try { storage.setItem(PP_KEY, JSON.stringify(pp)); } catch (_) {} };
        const PESCA_DE_NOVO_MS = 15 * 60000;
        const atividade = () => farmPocoes ? 'pocoes' : modoBase() === 'chefesDungeon' ? dg.fase
            : modoBase() === 'pepita' && pp.fase === 'pesca' ? 'pesca' : modoBase();
        const api = {
            config, MODOS, motores, atividadeAtual: atividade, modoBase, diaBrasilia,
            // Só limita Chefes + Upar; nos outros modos os chefes seguem sem horário.
            procurarChefesAgora: (data = new Date()) => atividade() !== 'chefesXP' || procurarChefesAgoraEm(config, data),
            // Horário por nome do chefe (3.43.36): a faixa própria manda; sem ela, vale a janela geral.
            chefeNaJanela: (nome, data = new Date()) => chefeNaJanelaChefes(config, nome, data),
            // ---------- Chefes + Dungeon ----------
            dgFase: () => dg.fase,
            decidirChefesDungeon: (agenda, t) => decidirChefesDungeon(agenda, t),
            dgDisponivel(agora = Date.now()) {
                return modoBase() === 'chefesDungeon' && dg.semChaves !== diaBrasilia() && agora >= (dg.bloqueioAte || 0);
            },
            dgIniciar(motivo = '') {
                if (modoBase() !== 'chefesDungeon' || dg.fase === 'dungeon' || !api.dgDisponivel()) return false;
                dg.fase = 'dungeon'; geracao++; salvarDg();
                api.log('Chefes + Dungeon · indo para a Dungeon' + (motivo ? ' · ' + motivo : ''));
                return true;
            },
            // semChaves: só chefes até a virada do dia de Brasília. bloqueioMs: pausa a Dungeon por um tempo.
            dgConcluir({ semChaves = false, bloqueioMs = 0, motivo = '' } = {}) {
                if (modoBase() !== 'chefesDungeon') return false;
                if (semChaves) dg.semChaves = diaBrasilia();
                if (bloqueioMs > 0) dg.bloqueioAte = Date.now() + bloqueioMs;
                const mudou = dg.fase !== 'globais';
                dg.fase = 'globais'; if (mudou) geracao++; salvarDg();
                api.log('Chefes + Dungeon · conferindo os chefes' + (motivo ? ' · ' + motivo : ''));
                return true;
            },
            // ---------- Minerar (pepita) ----------
            pepitaFase: () => pp.fase,
            // Recusa se a última pescaria terminou há menos de 15 min: evita ir e voltar sem ouro novo.
            pepitaPescar(motivo = '', agora = Date.now()) {
                if (modoBase() !== 'pepita' || pp.fase === 'pesca' || (pp.fimPesca && agora - pp.fimPesca < PESCA_DE_NOVO_MS)) return false;
                pp.fase = 'pesca'; geracao++; salvarPp();
                api.log('Minerar (pepita) · indo pescar' + (motivo ? ' · ' + motivo : ''));
                return true;
            },
            pepitaVoltar(motivo = '', agora = Date.now()) {
                if (pp.fase !== 'pesca') return false;
                pp.fase = 'mina'; pp.fimPesca = agora; geracao++; salvarPp();
                api.log('Minerar (pepita) · voltando à mineração' + (motivo ? ' · ' + motivo : ''));
                return true;
            },
            farmPocoesAtiva: () => farmPocoes,
            farmPocoesForcado: () => farmForcado,
            // 3.43.14: o farm forçado sobe para o mapa do nível atual quando o personagem passa da faixa; a meta continua.
            atualizarFarmPocoesMapa(mapa, nome) {
                if (!farmForcado || !mapa || String(mapa) === farmForcado.mapa) return false;
                farmForcado = { ...farmForcado, mapa: String(mapa), nome: String(nome || mapa) };
                try { storage.setItem(FARM_KEY, JSON.stringify({ ativo: true, forcado: farmForcado })); } catch (_) {}
                api.log(`Farm de poções: mapa do farm atualizado para ${farmForcado.nome}`);
                return true;
            },
            // forcado: {mapa, nome, alvo}. Usado quando falta ouro para comprar poções.
            // Vale em qualquer modo exceto Sobrevivência, mesmo com a função Farmar poções desligada.
            iniciarFarmPocoes(opcoes = {}) {
                const forcado = opcoes.forcado ? { mapa: String(opcoes.mapa || ''), nome: String(opcoes.nome || opcoes.mapa || ''), alvo: Math.max(50, Math.min(500, Math.trunc(Number(opcoes.alvo) || 250))) } : null;
                if (config.modo === 'sobrevivencia' || !core?.cfg.ligado) return false;
                if (atividade() === 'evento' || (forcado ? !forcado.mapa : (['chefesXP', 'chefesMineracao', 'chefesPesca'].includes(atividade()) || modoBase() === 'chefesDungeon' || !core.cfg.farmarPocoes))) return false;
                if (farmPocoes) return true;
                farmPocoes = true; farmForcado = forcado; geracao++;
                storage.setItem(FARM_KEY, JSON.stringify({ ativo: true, forcado }));
                api.log(forcado
                    ? `Sem ouro para poções: farm automático em ${forcado.nome} até ${forcado.alvo} de cada. Chefes pausados até lá.`
                    : 'Farm de poções iniciado; a atividade anterior será retomada em 500/500/500.');
                return true;
            },
            concluirFarmPocoes(motivo = 'Farm de poções concluído; retomando a atividade anterior.') {
                if (!farmPocoes) return false;
                farmPocoes = false; farmForcado = null; geracao++;
                storage.removeItem?.(FARM_KEY);
                api.log(motivo);
                return true;
            },
            registrarCore(valor) { core = valor; ligadoAnterior = !!core.cfg.ligado; },
            registrar(modo, motor) { motores[modo] = motor; },
            get core() { return core; },
            enabled(modos) {
                return !!core?.cfg.ligado && (Array.isArray(modos) ? modos : [modos]).includes(atividade());
            },
            canAct(modos) { return api.enabled(modos) && !core.bloqueado(); },
            sync() {
                const ligado = !!core?.cfg.ligado;
                if (ligado !== ligadoAnterior) {
                    ligadoAnterior = ligado; geracao++;
                    if (!ligado) motores[atividade()]?.parar?.();
                    else api.aoLigar?.();
                }
            },
            esperar(ms, modos, permitirOcupado = false) {
                const inicio = geracao;
                return new Promise((resolve, reject) => timer(() => {
                    if (inicio !== geracao || !(permitirOcupado ? api.enabled(modos) : api.canAct(modos))) {
                        const erro = new Error('Modo pausado'); erro.name = 'ArcPausa'; reject(erro);
                    } else resolve();
                }, ms));
            },
            pausar(motivo) { core?.pausar(); api.sync(); if (motivo) api.log(motivo); },
            status(mensagem) { core?.status(mensagem); },
            log(mensagem) { core?.log(mensagem); },
            // 3.43.33: skills também no Evento; a escolha de quais atalhos usar vem da barra do jogo.
            atacar() { if (core?.cfg.usarSkills && core.cfg.ligado && !core.bloqueado()) core.atacar(); },
            manutencao() { return atividade() !== 'evento' && !!core?.manutencao(); },
            emEncontro() { return ['globais', 'chefesXP', 'chefesMineracao', 'chefesPesca', 'evento'].includes(atividade()) ? !!core?.emEncontro() : !!motores[atividade()]?.emEncontro?.(); },
            ativarPontosManuais() {
                // Revoga o gasto inclusive para rotinas que já passaram por um await.
                config.presetFarm = 'manual';
                storage.setItem(CHAVE, JSON.stringify(config));
            },
            salvar(valor) {
                const bruto = { ...config, ...valor };
                // Compatibilidade: quem salva só chefesInicio/chefesFim (sem a lista nova) reescreve a faixa única.
                if (!('chefesFaixas' in valor) && ('chefesInicio' in valor || 'chefesFim' in valor)) delete bruto.chefesFaixas;
                const proxima = normalizarConfig(bruto);
                if (proxima.modo === 'dungeon' && !motores.dungeon?.dungeons?.some(d => d.id === proxima.dungeon)) {
                    throw new Error('Escolha uma dungeon já mapeada. Aguarde o jogo carregar.');
                }
                if (api.emEncontro()) throw new Error('Saia da luta antes de trocar o modo.');
                api.pausar();
                farmPocoes = false; farmForcado = null; storage.removeItem?.(FARM_KEY);
                dg.fase = 'globais'; salvarDg();
                pp.fase = 'mina'; pp.fimPesca = 0; salvarPp();
                // O recarregamento descarta rotas e tarefas pendentes do modo anterior.
                storage.setItem(CHAVE, JSON.stringify(proxima));
                return proxima;
            },
            selecionarMapa(mapas, nivel) { return selecionarMapa(mapas, nivel, config); },
            chefesMapaHoje() { return sincronizarDia().chefesMapa || 0; },
            limiteMapaAtingido() { return config.limiteMapa > 0 && api.chefesMapaHoje() >= config.limiteMapa; },
            registrarChefeMapa(nome) {
                sincronizarDia(); diario.chefesMapa = (diario.chefesMapa || 0) + 1; salvarDia();
                api.log(`Chefe de mapa ${nome || ''}: ${diario.chefesMapa}/${config.limiteMapa || '∞'} hoje`);
                if (api.limiteMapaAtingido()) api.pausar('Limite diário de chefes de mapa atingido; reinicia à meia-noite de Brasília.');
            },
            buildNecessaria(modo = atividade()) {
                if (modoBase() === 'chefesDungeon' && ['globais', 'dungeon'].includes(modo)) return config.builds.chefesDungeon || 1;
                return config.builds[modo] || 1;
            },
            prepararModo() {
                if (atividade() === 'sobrevivencia' || !core?.garantirBuild) return true;
                const necessaria = api.buildNecessaria();
                const atual = core.buildAtiva?.();
                if (atual === necessaria) return true;
                // 3.43.41: recarregar a página (F5) apaga a build lida (null). Se já estiver na
                // arena/luta, não dá para abrir Habilidades para confirmar: segue com a build atual
                // em vez de pausar o bot com "Troque para Build N" e deixá-lo desligado.
                if (atual == null && api.emEncontro()) return true;
                if (api.emEncontro()) {
                    api.pausar(`Troque para Build ${necessaria} antes de continuar.`);
                    return false;
                }
                return core.garantirBuild(necessaria);
            },
            prepararColeta() { return core?.prepararPesca ? core.prepararPesca() : true; },
            resumoAgenda(data = new Date()) {
                if (config.modo !== 'rotina') return 'disponível apenas na Rotina completa';
                return config.agendaAtiva ? `${config.rotinaAtividade} · ${config.agendaInicio}–${config.agendaFim}` : 'agenda desligada';
            },
            tickAgenda(data = new Date()) {
                if (config.modo !== 'rotina' || !config.agendaAtiva || !core) return false;
                const desejado = modoAgenda(config, data);
                if (desejado === config.rotinaAtividade) return false;
                // 3.38.0: com o bot pausado (jogando à mão) a agenda não recarrega a página; troca quando ligar.
                if (!core.cfg?.ligado) { api.status('Agenda troca para ' + desejado + ' quando você ligar o bot'); return false; }
                if (api.emEncontro() || core.bloqueado()) { api.status('Agenda aguardando um ponto seguro para trocar de modo'); return false; }
                return api.aoTrocarAgenda ? api.aoTrocarAgenda(desejado) : false;
            },
        };
        return api;
    }
    // Chefes + Dungeon: 'chefe' espera favorito vivo ou que nasce em até 3 min; senão 'dungeon'.
    const JANELA_CHEFE_MS = 180000;
    function decidirChefesDungeon(agenda, t = Date.now()) {
        if (!agenda?.pronta) return { acao: 'consultar' };
        const chefes = Array.isArray(agenda.chefes) ? agenda.chefes : [];
        const vivo = chefes.find(c => c.vivo);
        if (vivo) return { acao: 'chefe', chefe: vivo, motivo: vivo.nome + ' está vivo' };
        const proximos = chefes.filter(c => Number.isFinite(c.proximoEm)).sort((a, b) => a.proximoEm - b.proximoEm);
        const p = proximos[0];
        if (p && p.proximoEm - t <= JANELA_CHEFE_MS) return { acao: 'chefe', chefe: p, motivo: p.nome + ' nasce em ' + Math.max(0, Math.ceil((p.proximoEm - t) / 60000)) + ' min' };
        return { acao: 'dungeon', chefe: p || null, motivo: p ? 'próximo favorito ' + p.nome + ' em ' + Math.ceil((p.proximoEm - t) / 60000) + ' min' : 'nenhum favorito com horário' };
    }
    return { criarRuntime, normalizarConfig, selecionarMapa, diaBrasilia, minutosBrasilia, modoAgenda, dentroJanelaChefes, chefeNaJanelaChefes, procurarChefesAgoraEm, dentroFaixasChefes, normalizarFaixasChefes, normalizarChefesPorBoss, nomeChefeNormal, decidirChefesDungeon, JANELA_CHEFE_MS, CHAVE, DIA_KEY, FARM_KEY, DG_KEY, MODOS };
});

(function(factory) {
    const api=factory();
    if (typeof module==='object' && module.exports) module.exports=api;
    else globalThis.ARCCompletoPainel=api;
})(function(){
    'use strict';
    const css=`#vtbox.arc-ui {
    --line:#293441; --ink:#edf3fc; --muted:#a3b3c7; --mint:#73ebcb; --gold:#f2c68a;
    color:var(--ink); background:#0d121b; border:1px solid #354253; border-radius:18px;
    font:12.5px/1.48 "Segoe UI Variable Text","Segoe UI",sans-serif;
    font-variant-numeric:tabular-nums; box-shadow:0 18px 50px #03071175,0 2px 8px #03071155;
    color-scheme:dark; isolation:isolate; text-align:left;
}
#vtbox.arc-ui:not(.min){width:min(406px,calc(100vw - 12px));max-height:calc(100dvh - 12px)}
#vtbox.arc-ui .cab{flex:none;gap:10px;touch-action:none;cursor:grab;padding:13px 15px;
    background:radial-gradient(ellipse at 5% 0%,#1b4143,transparent 66%),#131c28;border-bottom:1px solid var(--line)}
#vtbox.arc-ui .cab:active{cursor:grabbing}
#vtbox.arc-ui .cab .logo{width:34px;height:34px;border:1px solid #519a8d70;background:#0f262d;border-radius:11px;color:var(--mint)}
#vtbox.arc-ui .tit{font-size:14px;letter-spacing:-.24px;font-weight:650}
#vtbox.arc-ui .ver{display:block;color:#9bb6c6;letter-spacing:1.2px;font:10px/1.2 Consolas,monospace;margin:2px 0 0}
#vtbox.arc-ui #vtbox-liga{font:700 10px/1.5 "Segoe UI",sans-serif;letter-spacing:1px;cursor:pointer;padding:5px 10px}
#vtbox.arc-ui #vtbox-liga.on{color:#97f7d5;background:#103b34;box-shadow:inset 0 0 0 1px #286453}
#vtbox.arc-ui #vtbox-liga.off{color:#ffce92;background:#422e20;box-shadow:inset 0 0 0 1px #715031}
#vtbox.arc-ui #vtbox-liga:before{content:"";display:inline-block;background:currentColor;width:6px;height:6px;border-radius:50%;margin-right:6px;vertical-align:1px}
#vtbox.arc-ui #vtbox-min{width:28px;height:28px;border:1px solid #364454;color:#daecf8;font-size:20px;cursor:pointer}
#vtbox.arc-ui .corpo{padding:12px 14px 14px;min-height:0}
#vtbox.arc-ui .st,#vtbox.arc-ui .arc-context{background:linear-gradient(100deg,#172831,#131d29);border-left:2px solid #5aceb0}
#vtbox.arc-ui .st{padding:10px 12px 3px;color:#f4f7fc;font-size:13px;overflow-wrap:anywhere}
#vtbox.arc-ui .arc-context{padding:0 12px 11px 28px;font-size:11.5px;line-height:1.55;color:var(--muted)}
#vtbox.arc-ui .arc-context strong{color:var(--mint)}
#vtbox.arc-ui .cards{gap:0;background:#131c27;border:1px solid var(--line);border-radius:11px;padding:9px 0;margin-bottom:11px}
#vtbox.arc-ui .cards .card{background:none;border:0;border-radius:0;padding:0 2px;line-height:1.3}
#vtbox.arc-ui .cards .card+.card{border-left:1px solid var(--line)}
#vtbox.arc-ui .cards .card b{font-weight:600;font-size:17px}#vtbox.arc-ui .cards .card:nth-child(2) b{color:var(--gold)}
#vtbox.arc-ui .cards .card i{color:var(--muted);font-size:10.5px}
#vtbox.arc-ui .corpo .abas{grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding:0;background:none;margin:0 0 9px}
#vtbox.arc-ui .corpo .abas .aba{display:flex;align-items:center;justify-content:flex-start;gap:8px;
    padding:7px 0 7px 12px;font:550 12px/1.35 "Segoe UI",sans-serif;color:#b8c8db;
    background:#151e2a;border:1px solid transparent;border-radius:8px;transition:background .15s}
#vtbox.arc-ui .abas svg{flex:none;color:#91a8c0;pointer-events:none}
#vtbox.arc-ui .corpo .abas .aba.on{border-color:#35695d;background:#173934;color:#a1f8de}
#vtbox.arc-ui .abas .on svg{color:var(--mint)}
#vtbox.arc-ui .corpo .abas .aba:hover,#vtbox.arc-ui .bt:hover,#vtbox.arc-ui #vtbox-min:hover{background:#284055;color:white}
#vtbox.arc-ui .corpo .pag{max-height:min(46vh,428px);padding:2px 5px 2px 1px;scrollbar-width:thin;scrollbar-color:#364659 transparent}
#vtbox.arc-ui .pag [hidden]{display:none!important}
#vtbox.arc-ui .sec:not(button){color:var(--gold);letter-spacing:1.2px;font-size:10px;font-weight:700;margin:11px 0 7px}
#vtbox.arc-ui .lin,#vtbox.arc-ui .fld,#vtbox.arc-ui .tg{align-items:center;gap:9px;padding:7px 1px;border-color:#202c3a}
#vtbox.arc-ui .lin span:first-child,#vtbox.arc-ui .fld span,#vtbox.arc-ui .tg small{opacity:1;color:#b9c7d8}
#vtbox.arc-ui .tg small{font-size:11px;color:#9baec2}
#vtbox.arc-ui .sw{background:#394456}#vtbox.arc-ui .sw.on{background:#239d85}
#vtbox.arc-ui #arc-modos p{color:#adbed1;font-size:11.5px;margin:5px 0 9px}
#vtbox.arc-ui #arc-modos details{border:1px solid #2a384a;background:#121c28;padding:8px 10px;border-radius:9px}
#vtbox.arc-ui #arc-modos summary{cursor:pointer;color:#ccdceb;font-weight:600}
#vtbox.arc-ui #arc-modos select{width:67%;min-width:0;padding:6px;font-size:12px}
#vtbox.arc-ui input,#vtbox.arc-ui select{accent-color:var(--mint);color:#e8eff8;background:#111a26;border-color:#334253}
#vtbox.arc-ui input[type=checkbox]{width:16px;height:16px;flex:none;cursor:pointer}
#vtbox.arc-ui .bt{font-size:11.5px;font-weight:600;padding:7px 10px;background:#223348;color:#dfedfc;cursor:pointer}
#vtbox.arc-ui #arc-modo-aplicar{background:var(--mint);color:#082720;border-radius:9px;padding:9px 12px}
#vtbox.arc-ui #arc-modo-aplicar:hover{background:#a2f6e0}
#vtbox.arc-ui #vtbox-log div{padding:8px 2px;border-color:#222d3b;font-size:12px}
#vtbox.arc-ui #vtbox-log time{color:#8ea5bb}
#vtbox.arc-ui .arc-opacity{display:flex;align-items:center;gap:12px;padding:11px 12px;border-radius:10px;background:#172331;color:#eaf1fb}
#vtbox.arc-ui .arc-opacity input{flex:1;min-width:50px;padding:0;cursor:pointer}
#vtbox.arc-ui .arc-opacity output{color:var(--mint);min-width:32px;text-align:right}
#vtbox.arc-ui #arc-orb{display:none}
#vtbox.arc-ui.min{width:46px;height:46px;border:none;background:none;border-radius:50%;overflow:visible;box-shadow:none}
#vtbox.arc-ui.min>.cab,#vtbox.arc-ui.min>.corpo{display:none!important}
#vtbox.arc-ui.min #arc-orb{all:unset;display:grid;place-items:center;box-sizing:border-box;width:46px;height:46px;
    touch-action:none;user-select:none;position:relative;cursor:grab;color:var(--gold);
    border-radius:50%;border:1.5px solid currentColor;box-shadow:0 3px 14px #0009,inset 0 0 0 3px #0a1723;
    background:radial-gradient(circle at 45% 20%,#344155,#101824 72%);opacity:var(--orb-alpha,.85);transition:opacity .18s}
#vtbox.arc-ui.min #arc-orb[data-on="1"]{color:var(--mint);background:radial-gradient(circle at 45% 20%,#265053,#0c1925 72%)}
#vtbox.arc-ui.min #arc-orb:hover,#vtbox.arc-ui.min #arc-orb:focus-visible{opacity:1}
#vtbox.arc-ui.min #arc-orb:active{cursor:grabbing}
#vtbox.arc-ui #arc-orb:after{content:"Ⅱ";font:900 9px/1 Arial;display:grid;place-items:center;color:#111a23;
    width:14px;height:14px;background:var(--gold);border-radius:50%;border:2px solid #0c1521;position:absolute;right:-2px;bottom:-1px}
#vtbox.arc-ui #arc-orb[data-on="1"]:after{content:"▶";background:var(--mint);font-size:8px}
@media(max-width:365px){#vtbox.arc-ui .corpo .abas .aba{font-size:11px;gap:4px;padding-left:5px}#vtbox.arc-ui .cab{gap:5px;padding:10px}#vtbox.arc-ui .tit{font-size:12px}#vtbox.arc-ui .cab .logo{display:none}}
`;
    const simbolo='<svg aria-hidden="true" width="25" height="25" viewBox="0 0 28 28" fill="none"><path d="M14 2 26 24 14 18 2 24Z" stroke="currentColor" stroke-linejoin="round" stroke-width="2.2"/><path d="m14 9 3 6-3-1-3 1Z" fill="currentColor"/></svg>';
    const desenhos={
        inicio:'M3 10 12 3l9 7v10H3z M9 20v-7h6v7',
        modos:'M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11 M8 4h4v4H8zM14 10h4v4h-4zM6 16h4v4H6z',
        func:'M13 2 4 14h7l-1 8 10-13h-8z',
        venda:'M3 4h3l2 12h11l2-9H7M10 20h.5M18 20h.5',
        ajus:'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
        rel:'M4 20V9m8 11V3m8 17v-6',
        captcha:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5z M8 12l3 3 5-6',
        builds:'M12 3 2 8l10 5 10-5z M2 12l10 5 10-5M2 16l10 5 10-5',
        chat:'M3 4h18v13H9l-6 4z M7 9h10M7 13h6'
    };
    const limitar=(v,min,max)=>Math.max(min,Math.min(max,v));
    function posicao(p,w,h,vw,vh){
        return {l:limitar(p.l,6,vw-w-6),t:limitar(p.t,6,vh-h-6)};
    }
    const opacidade=v=>Number.isFinite(+v)&&+v>0?limitar(+v,25,100):85;
    function montar(painel){
        if(painel.querySelector('#arc-orb'))return;
        const q=s=>painel.querySelector(s);
        const ler=k=>{try{return localStorage.getItem(k);}catch{return null;}};
        const salvar=(k,v)=>{try{localStorage.setItem(k,v);}catch{}};
        const estilo=document.createElement('style');estilo.textContent=css;document.head.appendChild(estilo);
        painel.classList.add('arc-ui');
        q('.cab .logo').innerHTML=simbolo;
        const orb=document.createElement('button');
        orb.type='button';orb.id='arc-orb';orb.innerHTML=simbolo;painel.appendChild(orb);
        const cab=q('.cab'),liga=q('#vtbox-liga'),min=q('#vtbox-min');
        min.setAttribute('aria-label','Minimizar painel');
        const op=document.createElement('label');
        op.className='arc-opacity';
        op.innerHTML='<span>Opacidade do botão</span><input aria-label="Opacidade do botão minimizado" type="range" min="25" max="100" step="5"><output></output>';
        q('.pag[data-p="ajus"]').prepend(op);
        const slider=op.querySelector('input');
        slider.value=opacidade(ler('vtMiniAlpha'));
        function atualizarOpacidade(){
            const v=opacidade(slider.value);
            painel.style.setProperty('--orb-alpha',String(v/100));op.querySelector('output').textContent=v+'%';
        }
        atualizarOpacidade();
        slider.addEventListener('input',()=>{atualizarOpacidade();salvar('vtMiniAlpha',slider.value);});
        slider.addEventListener('keydown',e=>e.stopPropagation());
        function estado(){
            const ligado=liga.classList.contains('on'),nome=ligado?'ligado':'pausado';
            orb.dataset.on=ligado?'1':'0';
            orb.title='ARCBOT SUPREME · Clique para abrir ou arraste para mover';
            orb.setAttribute('aria-label','Abrir painel ARC · '+nome);
        }
        estado();
        new MutationObserver(estado).observe(liga,{attributeFilter:['class']});
        function icones(){
            for(const aba of painel.querySelectorAll('.abas>.aba')){
                const d=desenhos[aba.dataset.p];
                if(!d||aba.querySelector('svg'))continue;
                aba.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>');
            }
        }
        icones();new MutationObserver(icones).observe(q('.abas'),{childList:true});
        const reduzido=()=>painel.classList.contains('min');
        const chave=()=>reduzido()?'vtMiniPos':'vtPos';
        function colocar(p){
            const r=painel.getBoundingClientRect();
            const v=posicao(p,r.width,r.height,innerWidth,innerHeight);
            Object.assign(painel.style,{left:v.l+'px',top:v.t+'px',bottom:'auto'});
            return v;
        }
        let arrasto=null,ignorar=false;
        function restaurar(){
            let p;
            try{p=JSON.parse(ler(chave()));}catch{}
            if(!Number.isFinite(p?.l)||!Number.isFinite(p?.t)){
                painel.style.left='12px';painel.style.top='auto';painel.style.bottom='12px';return;
            }
            colocar(p);
        }
        function mudar(mini){
            painel.classList.toggle('min',mini);salvar('vtMin',mini?'1':'');
            restaurar();
        }
        min.addEventListener('click',()=>mudar(true));
        orb.addEventListener('click',e=>{
            e.stopPropagation();
            if(!ignorar||e.detail===0)mudar(false);
            ignorar=false;
        });
        for(const alca of [cab,orb]){
            alca.addEventListener('pointerdown',e=>{
                if(e.button!==0||arrasto||(alca===cab&&e.target.closest('button')))return;
                const r=painel.getBoundingClientRect();
                ignorar=false;arrasto={id:e.pointerId,x:e.clientX,y:e.clientY,l:r.left,t:r.top};
                alca.setPointerCapture(e.pointerId);e.stopPropagation();
            });
            alca.addEventListener('pointermove',e=>{
                if(arrasto?.id!==e.pointerId)return;
                const dx=e.clientX-arrasto.x,dy=e.clientY-arrasto.y;
                if(!arrasto.p&&Math.hypot(dx,dy)<5)return;
                arrasto.p=colocar({l:arrasto.l+dx,t:arrasto.t+dy});
                e.stopPropagation();
            });
            const fim=e=>{
                if(arrasto?.id!==e.pointerId)return;
                if(arrasto.p){salvar(chave(),JSON.stringify(arrasto.p));ignorar=alca===orb;}
                arrasto=null;
            };
            for(const nome of ['pointerup','pointercancel','lostpointercapture'])alca.addEventListener(nome,fim);
        }
        painel.classList.toggle('min',!!ler('vtMin'));
        restaurar();
        const ajustar=()=>{if(!arrasto)restaurar();};
        window.addEventListener('resize',ajustar);
        if(typeof ResizeObserver!=='undefined')new ResizeObserver(ajustar).observe(painel);
    }
    return { montar, posicao, opacidade };
});

(function () {
    'use strict';
    // v1.6.3: o jogo roda o mapa dentro de um "iframe" (uma página dentro da página). O bot só pode rodar
    // na página principal — dentro do iframe ele não acha o minimapa, acha que "o jogo não carregou"
    // e fica mandando aviso falso no celular. (@noframes já cobre isso; esta linha é a garantia extra.)
    if (window.top !== window.self) return;
    // v2.3: o Tampermonkey roda o script numa "caixa" separada; as funções do jogo (itens, categoria, poder)
    // ficam na página de verdade (unsafeWindow). Sem isso o bot não enxergava a categoria e não vendia nada.
    const JOGO = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;

    const VERSAO = '2.17.0';
    const RT = globalThis.VTRuntime;
    const TITULO_ORIG = document.title;
    // ===================== AJUSTES =====================
    const PADRAO = {
        ligado: false,
        hp: 70,          // toma poção de VIDA abaixo de 70%
        hpT3: 85,        // piso opcional de cura para Lichmor e Vulkaris no Completo
        mp: 50,          // toma poção de MANA abaixo de 50%
        res: 40,         // toma poção de RESISTÊNCIA abaixo de 40%
        buffs: 'X',    // buffs: usados primeiro, sempre que saem da recarga
        skills: '4,5,6,7,Q,E,Z',   // habilidades de ataque, também usadas assim que saem da recarga
        ntfy: '',                // v1.4: tópico do ntfy (ex.: arc-cayetano-8k2p). Vazio = sem avisos no celular
        avisarRaridades: 'LENDÁRIO',   // padrão para novas instalações; configurações salvas são preservadas
        avisarVendaLeilao: true,
        avisarEssencia: true,
        mochilaAviso: 90,        // v1.4: avisa no celular quando a mochila passar desse %
        entrarChefes: true,      // v2.0: chaves liga/desliga de cada função (aba Funções do painel)
        entrarBaixaVida: false,   // T3/Evento com HP <80%, mesmo sem favorito
        usarSkills: true,
        perseguirChefes: false,
        buscarPartyMelhor: true,
        usarPocoes: true,
        comprarPocoes: true,
        farmarPocoes: false,
        farmPocoesMapa: 'portal4',
        farmPocoesSpot: null,
        avisos: true,
        vendaLeilao: true,       // perfil Tradicional ou Tiers, escolhido por personagem em Vendas
        vendaFerreiro: true,     // Tradicional: comuns; Tiers: equipamentos fora das regras do Valtor
        vendaIntervalo: 10,      // minutos entre rodadas de venda
        descontoMercado: 5,      // % abaixo da média do mercado
        bancaAuto: true,         // 2.13.0: reprecifica e libera vagas da banca do Valtor
        bancaDias: 2,            // dias anunciado sem vender para liberar a vaga quando a banca enche
        bancaMaxCancel: 3,       // máximo de anúncios cancelados por rodada
        precoB: 1500, precoBLend: 5000, precoA: 3000, precoALend: 10000,   // tabela quando ninguém vende
        excecoes: [],            // nunca vender: [{classe, cat, rar}] — você escolhe na aba Vendas
        cacada: true,
        cacadaDif: 0,            // v2.2: 0 = sempre a mais alta liberada; 1..6 = Normal..Apocalipse
        ovos: true,              // v1.7: a cada 5 min (fora do chefe) choca os ovos prontos e coloca novos (V → Fox → Chocar)
        evoluirTier: true,       // 3.43.35: ao chegar ao nível máximo do Tier (100/200/400/600), evolui para o próximo
    };
    let buildAtual = null, buildUiAte = 0;
    const TICK_MS = 200;          // combate e navegação; vida tem vigia independente
    const VIDA_MS = 50;           // verificação independente da navegação
    const BUSCA_MS = 1000;        // v1.3: confere os Favoritos a cada 1s (entra mais rápido)
    const SKILL_GAP_MS = 100;     // intervalo mínimo entre duas habilidades
    const POCAO_MIN = 50;         // reserva para antecipar cura T3 e farm sem compra
    const POCAO_COMPRA_MIN = 200; // gatilho individual de reposição no Magnus
    const POCAO_ALVO = 500;       // compra de 50 em 50 até chegar perto disso, sem passar
    const MAX_LOTES = 10;         // trava de segurança: no máximo 10 lotes (500 poções) por tipo, por vez
    const POCAO_FARM_SEM_OURO = 250; // meta do farm automático quando falta ouro (depois volta aos chefes)
    const presasHoje = () => { try { return Math.max(0, +(JOGO.ArcChar?.presaHuntToday?.() || 0)); } catch (_) { return 0; } };

    let cfg = Object.assign({}, PADRAO);
    try { Object.assign(cfg, JSON.parse(localStorage.getItem('vtCfg') || '{}')); } catch (e) {}
    const salvar = () => { try { localStorage.setItem('vtCfg', JSON.stringify(cfg)); } catch (e) {} };
    // Ativa uma vez os cuidados pedidos, inclusive em perfis configurados pelo ensaio antigo.
    if ((cfg.farmVer || 0) < 283) {
        Object.assign(cfg, { ovos: true, cacada: true, usarPocoes: true, farmVer: 283 });
        salvar();
    }
    // v1.4.1: novos padrões (vida <70%, mana <50%) valem também pra quem já tinha a config salva
    if ((cfg.cfgVer || 0) < 210) {
        // v2.1: a v2.0 vinha com 2 exceções de exemplo (Arqueira); agora começa vazio — você escolhe no painel
        if (JSON.stringify(cfg.excecoes) === JSON.stringify([{ classe: 'arqueira', cat: '', rar: 'LENDÁRIO' }, { classe: 'arqueira', cat: 'A', rar: '' }])) cfg.excecoes = [];
        cfg.cfgVer = Math.max(cfg.cfgVer || 0, 210);
        try { localStorage.setItem('vtCfg', JSON.stringify(cfg)); } catch (e) {}
    }
    if ((cfg.cfgVer || 0) < 141) {
        cfg.hp = PADRAO.hp;
        cfg.mp = PADRAO.mp;
        cfg.cfgVer = 141;
        salvar();
    }

    // ===================== UTILITÁRIOS =====================
    // v1.2: offsetParent dá falso em elementos "fixos" do jogo; agora mede o tamanho na tela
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

    // clique "completo" (o jogo aceita: testado no botão Z)
    function clicar(el) {
        // 3.38.0: botões de fechar continuam valendo com o bot desligado, para não deixar Magnus, Fox ou Valtor abertos.
        if (RT && !cfg.ligado && !el?.matches?.('.up-city-close, .riv-x, .wb-x')) return false;
        if (!el || typeof globalThis.VTAHK?.clique !== 'function') return false;
        VTAHK.clique(el);
        return true;
    }

    function textoVisivelComeca(prefixo) {
        const r = document.evaluate(
            `//*[starts-with(normalize-space(text()), "${prefixo}")]`,
            document, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
        for (let i = 0; i < r.snapshotLength; i++) if (visivel(r.snapshotItem(i))) return true;
        return false;
    }

    // v2.8.1: o jogo coloca a classe "rch-on" no <html> da página; por isso "[class*=rch-]" batia em TUDO
    // e o bot ignorava captcha, cupom e aviso de conexão. Agora só conta se for chat/log DE VERDADE.
    function ehChat(e) {
        const c = e.closest('.fc-msgs, [class*="rch-"], [class*="hud-chat"]');
        return !!c && c !== c.ownerDocument.documentElement && c !== c.ownerDocument.body;
    }

    // ===================== LEITURA DO JOGO =====================
    // porcentagem das barras do herói (canto superior esquerdo)
    function porcentagem(classeBarra) {
        const barra = document.querySelector('.' + classeBarra);
        const cheio = barra && barra.firstElementChild;
        if (!cheio) return NaN;
        const w = parseFloat(cheio.style.width);
        return w >= 0 && w <= 100 ? w : NaN;
    }

    // v1.2: o jogo mudou — a arena agora roda no mapa novo; o botão Automático é o "F" da barra de habilidades
    const botaoAuto = () => document.querySelector('button.rcb-auto');
    // na arena o minimapa mostra "Chefe · <nome>"
    const naArena = () => {
        const mini = document.querySelector('.rmp-mini');
        if (mini && /(?:Chefe|Boss)\s*·/i.test(mini.innerText || '')) return true;
        return visivel(document.querySelector('.wb-hud-exit'));          // HUD antigo, por garantia
    };
    const janelaChefeAberta = () => visivel(document.querySelector('.wb-abox'));
    // v1.5: a janela do sorteio é ".wbr-in" (só existe durante o sorteio). A busca por texto, que é pesada,
    // ficou só de reserva e roda no máximo a cada 2s.
    let sorteioCache = false;
    const sorteioAberto = () => {
        if (visivel(document.querySelector('.wbr-in')) || visivel(document.getElementById('wbrRound'))) return true;
        if (pode('xp-sorteio', 2000)) sorteioCache = textoVisivelComeca('Sorteio de');
        return sorteioCache;
    };
    const abaFavoritos = () => document.querySelector('.wb-tab-fav');
    const listaAberta = () => visivel(abaFavoritos());

    // raiz da janela "Combate ao Chefe" (sobe a partir da aba Favoritos)
    function janelaChefes() {
        let el = abaFavoritos();
        while (el && el.getBoundingClientRect().height < 300) el = el.parentElement;
        return el;
    }

    function identificarChefe(botao) {
        const linha = botao.closest('.wb-row, [data-boss-id], [data-boss], [data-bossid]');
        if (!linha) return null;
        const id = ['data-boss-id', 'data-boss', 'data-bossid'].map((k) => linha.getAttribute(k)).find((v) => v && v.trim());
        const elNome = linha.querySelector('.wb-name, .wb-nome, [data-boss-name], strong');
        const nome = String(elNome && (elNome.innerText || elNome.textContent) || '').replace(/★/g, '').trim();
        const normal = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
        return id ? { chave: 'id:' + normal(id), nome: nome || id } : nome ? { chave: 'nome:' + normal(nome), nome } : null;
    }
    function chefeIgnorado(botao) {
        const chefe = identificarChefe(botao);
        try {
            const ignorados = JSON.parse(localStorage.getItem('vtChefesIgnorados') || '{}');
            const bloqueio = ignorados[chefe && chefe.chave || 'nao_identificado'];
            return !!bloqueio && (bloqueio.ate === null || Number(bloqueio.ate) > Date.now());
        } catch (e) { return false; }
    }
    // 3.43.36: horário próprio por nome de chefe (Chefes + Upar). A faixa do chefe manda; sem
    // faixa própria, vale a janela geral do modo. Fora do horário, o chefe não é escolhido.
    function chefeForaDoHorario(botao) {
        if (!RT?.chefeNaJanela) return false;
        const chefe = identificarChefe(botao);
        if (!chefe) return false;
        try { return RT.chefeNaJanela(chefe.nome) === false; } catch (_) { return false; }
    }
    function botaoEntrar() {
        const jan = janelaChefes();
        if (!jan) return null;
        return todos('button', jan).find((b) => visivel(b) && !b.disabled && /^\W*(?:Entrar|Enter)\W*$/i.test((b.innerText || '').trim()) &&
            !chefeIgnorado(b) && !chefeForaDoHorario(b)) || null;
    }

    function mapearHabilidades() {
        const barra = new Map();
        for (const b of todos('button.rcb-sk')) {
            if (b.disabled || b.classList.contains('rcb-recarga') || b.classList.contains('vazio')) continue;
            const tecla = (b.innerText || '').trim().split(/\s+/).pop().toUpperCase();
            if (tecla && !barra.has(tecla)) barra.set(tecla, b);
        }
        return barra;
    }
    // 3.43.33: tecla física (AHK) para o atalho mostrado no botão da barra. Devolve null quando o
    // rótulo não é uma tecla conhecida (aí o clique no botão continua como reserva).
    function teclaDaBarra(rotulo) {
        const r = String(rotulo || '').trim().toUpperCase();
        if (/^\d$/.test(r)) return { key: r, code: 'Digit' + r };
        if (/^[A-Z]$/.test(r)) return { key: r.toLowerCase(), code: 'Key' + r };
        const especiais = { 'ESPAÇO': ' ', 'ESPACO': ' ', 'SPACE': ' ', 'ENTER': 'Enter', 'TAB': 'Tab', 'ESC': 'Escape', 'ESCAPE': 'Escape', 'SHIFT': 'Shift', 'CTRL': 'Control', 'ALT': 'Alt' };
        const e = especiais[r];
        return e ? { key: e, code: e === ' ' ? 'Space' : e } : null;
    }

    // ===================== AÇÕES =====================
    // Limite efetivo de poção: o humanizador varia Vida/Mana sem alterar cfg (o valor salvo continua o do jogador).
    function limiteHumano(tipo) {
        const h = RT?.limitesHumanos?.[tipo];
        return Number.isFinite(h) ? h : cfg[tipo];
    }
    // Só antecipa uma cura que o limite normal ainda não teria disparado.
    // Não grava o limite temporário em cfg e não depende do tier do personagem.
    // 2.13.0: vale para todos os chefes globais T3 ou acima, não só Lichmor e Vulkaris.
    function anteciparVidaT3(hp) {
        const limite = limiteHumano('hp');
        if (!RT || !cfg.ligado || !cfg.usarPocoes || !(limite > 0) ||
            !(hp >= limite && hp < cfg.hpT3 && cfg.hpT3 <= 100)) return false;
        if (!arenaT3()) return false;
        return qtdNaBarra('.rcb-pot.rcb-hp') > POCAO_MIN;
    }
    // Chefes globais T3+ quando a tabela do jogo não estiver disponível.
    const CHEFES_T3 = ['vulkaris', 'lichmor', 'sangrael', 'cristalith', 'asurak', 'abyssor', 'muralthor',
        'seraphiel', 'nihilor', 'solaryth', 'chronaxis', 'draconyx', 'valkyra'];
    const normalNome = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    function chefeT3(nome) {
        const alvo = normalNome(nome);
        if (!alvo) return false;
        try {
            const defs = (typeof JOGO !== 'undefined' && JOGO?.WORLD_BOSS_DEFS) || null;
            const def = defs && Object.values(defs).find(d => normalNome(d.short) === alvo || normalNome(d.key) === alvo);
            if (def) return def.tier >= 3 || (def.tier == null && def.level >= 170);
        } catch (_) {}
        return CHEFES_T3.includes(alvo);
    }
    // Arena de chefe global T3+ nos quatro modos de chefes, fora do sorteio.
    function arenaT3() {
        if (!RT || !['globais','chefesXP','chefesMineracao','chefesPesca'].includes(RT.atividadeAtual())) return false;
        const mini = document.querySelector('.rmp-mini');
        const m = visivel(mini) && (mini.innerText || '').match(/\b(?:Chefe|Boss)\s*·\s*([^\r\n]+?)[ \t]*(?:\r?\n|$)/i);
        if (!m || !chefeT3(m[1])) return false;
        return !visivel(document.querySelector('.wbr-in')) && !visivel(document.getElementById('wbrRound'));
    }
    // No farm de Upar e Chefes + Upar, skills e poções ficam só com o Automático do jogo (F).
    // Em luta com chefe (global ou de mapa) o jogo deixa a poção manual, então o bot volta a agir.
    function soAutomatico() {
        if (!RT || !['upar', 'chefesXP'].includes(RT.modoBase?.() || RT.atividadeAtual())) return false;
        if (naArena() || /^\s*Arena|(?:Chefe|Boss)\s*—/i.test(document.querySelector('.rmp-mini')?.innerText || '')) return false;
        try { return !JOGO.ARC_VTCACA?.chefeMapa?.(); } catch (_) { return true; }
    }
    // Espera um intervalo sorteado entre 0,7s e 1,2s depois de cada poção, contado por tipo.
    const proximaPocao = {};
    function usarPocoes() {
        if (RT?.atividadeAtual() === 'evento') return;
        const hp = porcentagem('rpv-hp');
        if (!(hp > 0)) return; // poções não ressuscitam o herói
        const tipos = [
            { nome: 'vida', barra: 'rpv-hp', botao: '.rcb-pot.rcb-hp', limite: anteciparVidaT3(hp) ? cfg.hpT3 : limiteHumano('hp') },
            { nome: 'mana', barra: 'rpv-mp', botao: '.rcb-pot.rcb-mp', limite: limiteHumano('mp') },
            { nome: 'resistência', barra: 'rpv-st', botao: '.rcb-pot.rcb-stp', limite: cfg.res },
        ];
        for (const t of tipos) {
            const atual = t.nome === 'vida' ? hp : porcentagem(t.barra);
            if (!(atual < t.limite)) continue;
            const b = document.querySelector(t.botao);
            if (!b || b.disabled || b.classList.contains('zero') || b.classList.contains('rcb-recarga')) continue;
            if (Date.now() < (proximaPocao[t.nome] || 0)) continue;
            if (soAutomatico()) return;
            clicar(b);
            proximaPocao[t.nome] = Date.now() + 700 + Math.random() * 500;
        }
    }

    // Usa todos os atalhos com skill alocada na barra (ordem da barra) assim que saem da recarga.
    // 3.43.33: dispara a tecla física do atalho (isTrusted, como teclado real) em todos os modos,
    // inclusive Upar e Chefes + Upar no campo; o clique no botão fica só como reserva.
    const lista = (txt) => String(txt || '').split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
    const avisarRaridade = (rar) => {
        const filtro = lista(cfg.avisarRaridades);
        return filtro.includes('ALL') || (!!rar && filtro.includes(rar.toUpperCase()));
    };
    // O HUD só cria data-inv-est enquanto a carta está ativa ou recarregando.
    const vagasInvocacao = ['x1', 'x2', 'x3'];
    let proximaVaga = 0, aguardarInvocacao = 0;
    function usarCartaPronta() {
        const agora = Date.now();
        if (agora < aguardarInvocacao || !cfg.ligado || !cfg.usarSkills || captchaDesde || comprando) return false;
        if (RT && !['upar', 'chefesXP', 'chefesMineracao', 'chefesPesca', 'globais', 'mapa'].includes(RT.atividadeAtual())) return false;
        const inv = JOGO.ARC_INVOCA;
        if (!inv?.estado || !inv.ativo || !JOGO.arcCartasLib?.() || inv.ativo()) return false;
        const sala = JOGO.ARC_PLAZA?.room?.() || '';
        if (/^(pvp|arena_|duelo_|castelo_cla)/.test(sala)) return false;
        const campo = JOGO.ARC_CAMPO_VT && /^portal\d+$/.test(sala);
        if (!campo && !/^chefe_/.test(sala) && sala !== 'evento_veu' && !JOGO.ARC_VTCACA?.chefeMapa?.()) return false;
        if (!(porcentagem('rpv-hp') > 0)) return false;
        const botoes = todos('#hudVitals button.rcb-inv[data-inv][data-slot]');
        if (!botoes.length || botoes.some(b => b.dataset.invEst === 'on')) return false;
        const equipadas = JOGO.ArcChar?.grimInv?.();
        if (!equipadas) return false;
        for (let n = 0; n < vagasInvocacao.length; n++) {
            const i = (proximaVaga + n) % vagasInvocacao.length;
            const b = botoes.find(el => el.dataset.slot === vagasInvocacao[i] && visivel(el));
            const carta = b?.dataset.inv;
            if (!carta || equipadas[i] !== carta || b.disabled || b.classList.contains('vazio') ||
                b.dataset.invEst || b.querySelector('.rcb-inv-cd') || inv.estado(carta)) continue;
            // Uma tentativa por vez, inclusive durante a resposta do servidor.
            aguardarInvocacao = agora + 3000;
            proximaVaga = (i + 1) % vagasInvocacao.length;
            return clicar(b);
        }
        return false;
    }
    // 3.43.34: cooldown mapeado por atalho. Quando o botão sai de "rcb-recarga" (fim real da recarga,
    // inclusive de skill usada pelo Automático do jogo), o atalho espera um atraso sorteado de
    // 0,5–1,2 s. Entre duas teclas quaisquer há um intervalo mínimo aleatório de 80–200 ms:
    // duas skills prontas nunca saem no mesmo milissegundo.
    // 3.43.42: sem o bônus extra de 10% (+0,4–1,2 s), que fazia parecer atraso fora da faixa pedida.
    // 3.43.43: teto interno de 1,0 s para compensar a checagem a cada 100 ms; do fim da recarga até a
    // tecla o tempo observado fica dentro de 0,5–1,2 s.
    const ATRASO_SKILL = { min: 500, max: 1000, extraChance: 0, extraMin: 0, extraMax: 0 };
    const GAP_TECLAS = { min: 80, max: 200 };
    const skEstado = new Map();
    let proximaTeclaEm = 0;
    const sorteia = (min, max) => min + Math.random() * (max - min);
    function sorteiaAtrasoSkill() {
        let ms = sorteia(ATRASO_SKILL.min, ATRASO_SKILL.max);
        if (Math.random() < ATRASO_SKILL.extraChance) ms += sorteia(ATRASO_SKILL.extraMin, ATRASO_SKILL.extraMax);
        return Math.round(ms);
    }
    function estadoSkill(tecla) {
        let s = skEstado.get(tecla);
        if (!s) { s = { rec: false, recDesde: 0, castAt: 0, delay: 0, prontoEm: 0, cd: 0 }; skEstado.set(tecla, s); }
        return s;
    }
    let ultimoMapaSkill = '', mapaChegadaSkill = 0;
    function usarHabilidades() {
        if (!pode('qualquer-skill', SKILL_GAP_MS)) return;          // uma verificação a cada 100 ms
        try {
            if (usarCartaPronta()) return;
        } catch (e) {
            if (pode('erro-invocacao', 60000)) evento('Cartas · ' + e.message);
        }
        // 3.43.66: não solta skill parado na Praça nem enquanto está indo pegar o baú do chefe de mapa.
        const mini = document.querySelector('.rmp-mini')?.innerText || '';
        if (/^[\d,\s]*Praça/i.test(mini)) return;
        const motores = RT?.motores || {};
        if (motores.chefesXP?.emBau?.() || motores.upar?.emBau?.() || motores.mapa?.emBau?.()) return;
        const agora = Date.now();
        // 3.43.69: ao chegar num mapa de farm, espera o spot (até 8 s) antes de soltar skills;
        // antes disparava a rajada inteira na entrada, deixando tudo em recarga sem alvo.
        const nomeMini = mini.replace(/^[\d,\s]+/, '').replace(/\s+/g, ' ').trim();
        if (nomeMini && nomeMini !== ultimoMapaSkill) { ultimoMapaSkill = nomeMini; mapaChegadaSkill = agora; }
        if (mapaChegadaSkill && agora - mapaChegadaSkill < 8000 && !/Arena|Chefe|Boss/i.test(nomeMini)) return;
        const botoes = [];
        for (const b of todos('button.rcb-sk')) {
            if (b.disabled || b.classList.contains('vazio')) continue;
            const tecla = (b.innerText || '').trim().split(/\s+/).pop().toUpperCase();
            if (tecla) botoes.push({ tecla, b, rec: b.classList.contains('rcb-recarga') });
        }
        // Observa começo/fim de cada recarga e agenda o atraso adaptativo por atalho.
        for (const { tecla, rec } of botoes) {
            const s = estadoSkill(tecla);
            if (rec && !s.rec) { s.rec = true; s.recDesde = agora; s.delay = sorteiaAtrasoSkill(); }
            else if (!rec && s.rec) {
                s.rec = false; s.cd = Math.max(0, agora - s.recDesde);
                s.prontoEm = Math.max(s.prontoEm || 0, agora + s.delay);
            }
        }
        if (agora < proximaTeclaEm) return;
        for (const { tecla, b, rec } of botoes) {
            if (rec) continue;
            const s = estadoSkill(tecla);
            // 350 ms para o jogo marcar a recarga; se a skill não mostrar recarga, aplica o atraso a partir da tecla.
            if (s.castAt && agora - s.castAt < 350) continue;
            if (s.castAt && !s.rec && s.prontoEm < s.castAt + 350) s.prontoEm = agora + (s.delay || sorteiaAtrasoSkill());
            if (agora < s.prontoEm) continue;
            if (!pode('sk-' + tecla, SKILL_GAP_MS)) continue;
            const t = teclaDaBarra(tecla);
            if (t && typeof globalThis.VTAHK?.tecla === 'function') VTAHK.tecla(t.key, t.code);
            else clicar(b);
            s.castAt = agora; s.delay = sorteiaAtrasoSkill();
            proximaTeclaEm = agora + Math.round(sorteia(GAP_TECLAS.min, GAP_TECLAS.max));
            return;
        }
    }

    // ===================== COMPRA DE POÇÕES NO MAGNUS =====================
    const espera = (ms) => RT ? RT.esperar(ms, RT.atividadeAtual(), true) : new Promise((r) => setTimeout(r, ms));
    const POCOES = [
        { id: 'pocao_hp', nome: 'vida', botao: '.rcb-pot.rcb-hp' },
        { id: 'pocao_mp', nome: 'mana', botao: '.rcb-pot.rcb-mp' },
        { id: 'pocao_st', nome: 'resistência', botao: '.rcb-pot.rcb-stp' },
    ];
    // quantidade na barra de poções (o 1º número do botão; "zero" = acabou)
    function qtdNaBarra(sel) {
        const b = document.querySelector(sel);
        if (!b) return NaN;
        if (b.classList.contains('zero')) return 0;
        const m = (b.innerText || b.textContent || '').trim().match(/^(?:[×x]\s*)?(\d[\d.]*)/i);
        return m ? Number(m[1].replace(/\./g, '')) : NaN;
    }
    // quantidade na linha da loja ("Poção de Vida ×446 5")
    function qtdNaLoja(loja, id) {
        const row = loja.querySelector(`.lj2-row[data-lj2="${id}"]`);
        const m = row && (row.innerText || '').match(/×\s*([\d.]+)/);
        return m ? parseInt(m[1].replace(/\./g, ''), 10) : (row ? 0 : NaN);
    }
    const faltando = (limite = cfg.comprarPocoes ? POCAO_COMPRA_MIN : POCAO_MIN) =>
        POCOES.filter(p => qtdNaBarra(p.botao) < limite);

    let comprando = false;
    // 2.13.0: sem ouro para um lote do que falta, liga o farm de poções no mapa mais próximo do nível.
    const ouroAtual = () => { const n = parseInt((document.querySelector('.cw-gold')?.textContent || '').replace(/\D/g, ''), 10); return Number.isFinite(n) ? n : NaN; };
    function semOuroParaPocoes(lista) {
        const ouro = ouroAtual();
        if (!Number.isFinite(ouro) || !lista.length) return false;
        return ouro < Math.min(...lista.map(p => (PRECO_POCAO[p.id] || 5) * 50));
    }
    function iniciarFarmSemOuro(motivo = 'sem ouro') {
        if (!RT?.iniciarFarmPocoes || RT.farmPocoesAtiva?.()) return false;
        const mapas = (RT.motores.mapa?.mapas || []).filter(m => Array.isArray(m) && m[0]);
        const nv = Number(JOGO?.ArcChar?.get?.()?.level) || Number(RT.motores.mapa?.nivel?.()) || 0;
        const doNivel = nv > 0
            ? mapas.filter(m => Number.isFinite(+m[2]) && +m[2] <= nv).sort((a, b) => (+b[2]) - (+a[2]))[0]
            : null;
        const alvo = doNivel || mapas.slice().sort((a, b) => (a[2] || 0) - (b[2] || 0))[0];
        if (!alvo) return false;
        if (!RT.iniciarFarmPocoes({ forcado: true, mapa: alvo[0], nome: alvo[1], alvo: POCAO_FARM_SEM_OURO })) return false;
        evento(`poções acabando e ${motivo}: farm automático em ${alvo[1]} até ${POCAO_FARM_SEM_OURO} de cada`);
        avisar('ARC: farm de poções automático', `Sem ouro para repor poções. Farmando em ${alvo[1]} até ${POCAO_FARM_SEM_OURO} de cada; os chefes voltam depois.`, 'test_tube', 3);
        return true;
    }
    // Só reserva o intervalo de compra quando algum estoque realmente está baixo.
    function checarCompraPocoes() {
        if (!cfg.ligado || !cfg.comprarPocoes || comprando || captchaDesde || naArena() ||
            sorteioAberto() || RT?.emEncontro() || !pode('estoque-magnus', 2000)) return false;
        const lista = faltando();
        if (!lista.length || !pode('compra', 12000)) return false;
        if (RT?.atividadeAtual() === 'chefesMineracao') campoXP()?.interromper();
        reporPocoes(lista);
        return true;
    }
    async function reporPocoes(lista) {
        if (semOuroParaPocoes(lista)) { iniciarFarmSemOuro(); return; }
        comprando = true;
        let semOuro = false;
        let gastos = 0;
        try {
            status('poções acabando: abrindo o Magnus');
            let servicos = todos('.rtp-servicos').find(visivel);
            if (!servicos) {
                const menu = todos('button.rtp-menu').find(visivel);
                if (menu && !menu.classList.contains('is-on')) {
                    clicar(menu);
                    // 3.43.30: o menu abre animado. Espera o item Serviços aparecer de verdade em vez de
                    // clicar na posição antiga/oculta e falhar com "não achei o Magnus em Serviços".
                    for (let i = 0; i < 10 && !todos('.rtp-servicos').some(visivel); i++) await espera(150);
                }
                servicos = todos('.rtp-servicos').find(visivel) || document.querySelector('.rtp-servicos');
            }
            if (!servicos) throw new Error('não achei Serviços no menu');
            clicar(servicos);
            await espera(500);
            let svc = null;
            for (let i = 0; i < 12 && !svc; i++) {
                svc = todos('button.svc-row[data-svc="loja"]').find(visivel);
                if (!svc) await espera(200);
            }
            if (!svc) throw new Error('não achei o Magnus em Serviços');
            clicar(svc);
            await espera(800);
            const loja = document.getElementById('panelLoja');
            if (!loja || !visivel(loja)) throw new Error('a loja do Magnus não abriu');
            clicar(loja.querySelector('.lj2-aba[data-lj2aba="pocoes"]'));
            await espera(600);

            for (const p of lista) {
                let compras = 0;
                while (cfg.ligado && cfg.comprarPocoes && compras < MAX_LOTES) {
                    const antes = qtdNaLoja(loja, p.id);
                    if (isNaN(antes)) throw new Error('estoque indisponível na loja: ' + p.nome);
                    if ((!compras && antes >= POCAO_COMPRA_MIN) || antes + 50 > POCAO_ALVO) break;   // completou (sem passar de 500)
                    clicar(loja.querySelector(`.lj2-row[data-lj2="${p.id}"]`));
                    await espera(350);
                    clicar(loja.querySelector('.lj2-atal button[data-lqn="50"]'));
                    await espera(300);
                    const inp = loja.querySelector('.lj2-qtd input');
                    if (!inp || inp.value !== '50') throw new Error('não consegui marcar 50 na quantidade');
                    if (!cfg.comprarPocoes || !cfg.ligado || captchaDesde || naArena() || sorteioAberto()) return;
                    clicar(loja.querySelector('.lj2-comprar'));
                    compras++;
                    status(`comprando poção de ${p.nome}: lote ${compras}`);
                    await espera(1100);
                    const depois = qtdNaLoja(loja, p.id);
                    if (!(depois > antes)) { semOuro = semOuroParaPocoes([p]); throw new Error(`a compra de ${p.nome} não entrou (falta ouro?)`); }
                    gastos++;
                    rel.lotes++;
                    rel.ouro += (PRECO_POCAO[p.id] || 0) * 50;
                    salvarRel();
                }
            }
            status(`poções repostas (${gastos} lote(s) de 50)`);
        } catch (e) {
            if (e.name !== 'ArcPausa') { status('compra parou: ' + e.message); evento('Magnus · ' + e.message); }
        } finally {
            clicar(document.querySelector('.up-city-close'));            // fecha a loja
            try { await espera(400); } catch (e) { if (e.name !== 'ArcPausa') console.error('[ARC bot] fechar loja', e); }
            comprando = false;
        }
        if (semOuro && cfg.comprarPocoes && faltando().length) iniciarFarmSemOuro();
    }

    // ===================== 3.43.35: EVOLUÇÃO DE TIER AUTÔNOMA =====================
    // Ao chegar ao nível máximo do Tier (T1 100, T2 200, T3 400, T4 600) o jogo para de dar XP
    // ("a XP para aqui. Evolua para..."). O bot abre Menu → Evolução; se o botão "Evoluir" estiver
    // liberado (todos os requisitos concluídos), confirma. Vale para T2, T3 e T4; requisitos
    // pendentes vão para o log e são conferidos de novo a cada minuto.
    let evoluindoTier = false;
    const TIER_NIVEL_MAX = { 1: 100, 2: 200, 3: 400, 4: 600 };
    function tierDoJogo() {
        try {
            const c = JOGO.ArcChar?.get?.() || {};
            const h = +JOGO.ArcChar?.heroTier?.();
            return Math.max(1, Math.min(4, h || (+c.evoTier) || (+c.tier) || 1));
        } catch (_) { return 1; }
    }
    function nivelMaxDoTier(tier) {
        try { const n = +JOGO.ArcChar?.nivelMax?.(); if (Number.isFinite(n) && n > 0) return n; } catch (_) {}
        return TIER_NIVEL_MAX[tier] || 100;
    }
    function deveEvoluirTier() {
        if (!cfg.ligado || cfg.evoluirTier === false || evoluindoTier || comprando) return false;
        if (captchaDesde || naArena() || sorteioAberto() || listaAberta() || RT?.emEncontro?.()) return false;
        if (visivel(document.getElementById('cfmBox')) || visivel(document.querySelector('.srv-win'))) return false;
        const modo = RT?.atividadeAtual?.();
        if (modo && ['sobrevivencia', 'evento', 'dungeon', 'pesca', 'mineracao', 'pepita', 'chefesMineracao', 'chefesPesca'].includes(modo)) return false;
        let c = null;
        try { c = JOGO.ArcChar?.get?.(); } catch (_) {}
        if (!c) return false;
        const tier = tierDoJogo();
        if (tier >= 4) return false;
        return (+c.level || 0) >= nivelMaxDoTier(tier);
    }
    async function fecharJanelaEvolucao() {
        const x = todos('button.rev-x, .rev-x').find(visivel);
        if (x) { clicar(x); await espera(300); }
        const xMenu = document.querySelector('#rtpMenu .rml-x');
        const menu = (xMenu && visivel(xMenu)) ? xMenu : todos('button.rtp-menu').find(visivel);
        if (menu && (menu === xMenu || menu.classList.contains('is-on'))) { clicar(menu); await espera(250); }
    }
    async function evoluirTier() {
        if (evoluindoTier) return false;
        evoluindoTier = true;
        const eraComprando = comprando;
        comprando = true;                 // trava o laço de chefes enquanto mexe nos menus
        try {
            const tierAntes = tierDoJogo();
            status(`nível máximo do Tier ${tierAntes}: abrindo a Evolução`);
            let menu = todos('button.rtp-menu').find(visivel);
            if (!menu) throw new Error('não achei o menu do jogo');
            if (!menu.classList.contains('is-on')) {
                clicar(menu);
                for (let i = 0; i < 12 && !todos('button.rtp-evolucao').some(visivel); i++) await espera(150);
            }
            const item = todos('button.rtp-evolucao').find(visivel);
            if (!item) throw new Error('não achei Evolução no menu');
            clicar(item);
            let btn = null;
            for (let i = 0; i < 15; i++) {
                btn = todos('button.rev-btn').find(visivel);
                if (btn) break;
                await espera(200);
            }
            if (!btn) throw new Error('a janela de Evolução não abriu');
            const rotulo = (btn.innerText || btn.textContent || '').replace(/\s+/g, ' ').trim();
            if (btn.disabled || !/^Evoluir/i.test(rotulo)) {
                const reqs = (document.querySelector('.rev-reqs')?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 160);
                evento(`Tier ${tierAntes} no nível máximo; evolução ainda pendente: ${reqs || rotulo || 'requisitos'}`);
                status('evolução de Tier pendente: requisitos');
                try { await fecharJanelaEvolucao(); } catch (_) {}
                return false;
            }
            clicar(btn);
            let sim = null;
            for (let i = 0; i < 15; i++) {
                sim = todos('#revConf .rcf-sim, .rcf-sim').find(visivel);
                if (sim) break;
                await espera(150);
            }
            if (!sim) throw new Error('não apareceu a confirmação de Evoluir');
            const tierDepois = tierAntes + 1;
            clicar(sim);
            evento(`Evolução de Tier: T${tierAntes} → T${tierDepois} (o herói recomeça no Nv 1)`);
            try { if (cfg.avisos) avisar('ARC: Evolução de Tier', `O herói evoluiu de T${tierAntes} para T${tierDepois} e voltou ao Nv 1.`); } catch (_) {}
            await espera(600);
            return true;
        } catch (e) {
            if (e.name !== 'ArcPausa') { evento('Evolução de Tier · ' + e.message); status('evolução de Tier: ' + e.message); }
            try { await fecharJanelaEvolucao(); } catch (_) {}
            return false;
        } finally {
            evoluindoTier = false;
            comprando = eraComprando;
        }
    }
    function checarEvolucaoTier() {
        if (!deveEvoluirTier() || !pode('evoluir-tier', 60000)) return false;
        if (!evoluindoTier) evoluirTier();
        return true;
    }
    async function evoluirTierSeNecessario() {
        if (!deveEvoluirTier() || evoluindoTier || !pode('evoluir-tier', 60000)) return false;
        await evoluirTier();
        return true;
    }

    // liga o Automático UMA vez por entrada na arena (clicar de novo desligaria)
    let autoLigadoNestaArena = false;
    function autoPareceLigado(b) {
        if (!b) return false;
        return ['on', 'ativo', 'is-on', 'active', 'ligado'].some((c) => b.classList.contains(c)) ||
            b.getAttribute('aria-pressed') === 'true';
    }
    function garantirAutomatico() {
        if (RT?.perseguicaoChefes?.aproximando()) return;
        if (autoLigadoNestaArena && !cfg.perseguirChefes) return;
        const b = botaoAuto();
        if (!b) return;
        if (!autoPareceLigado(b) && pode('auto', 3000)) {
            clicar(b);
            status('na arena: liguei o automático');
        }
        autoLigadoNestaArena = true;
    }

    // fecha a janela "Combate ao Chefe" se ela ficou aberta por cima da arena
    function fecharJanelaChefe() {
        if (janelaChefeAberta() && pode('fechar', 1500)) clicar(document.querySelector('.wb-abox .wb-x'));
    }

    const modoGlobal = () => !RT || ['globais', 'chefesXP', 'chefesMineracao', 'chefesPesca', 'evento'].includes(RT.atividadeAtual());
    function campoXP() {
        const modo = RT?.atividadeAtual();
        if (modo === 'chefesPesca') {
            const pesca = RT.motores.chefesPesca;
            return pesca?.somenteChefes() ? null : pesca;
        }
        return ['chefesXP', 'chefesMineracao', 'evento'].includes(modo) ? RT.motores[modo] : null;
    }
    let entradaXPAte = 0;
    function concluirProgressaoCampo() {
        const xp = campoXP();
        if (!xp?.emChefeMapa?.()) return false;
        xp.aguardar(() => !sorteioAberto() && !captchaDesde);
        status('concluindo chefe de progressão e coletando o baú antes dos favoritos');
        return true;
    }
    // 2.13.0: nos modos combinados a espera para em intervalos para vendas, ovos e poções,
    // do mesmo jeito que para pelo chefe. Antes nada disso rodava e a mochila e a banca enchiam.
    function manutencaoMista() {
        if (RT?.atividadeAtual() === 'evento') return false;
        if (!RT || comprando || captchaDesde || naArena() || sorteioAberto() || listaAberta()) return false;
        const xp = campoXP();
        if (xp?.ocupado?.()) return false;          // aguarda a fisgada, coleta, troca ou conserto
        if (!pode('manut-mista', 2000)) return false;
        const lista = faltando();
        if (lista.length && semOuroParaPocoes(lista) && pode('farm-sem-ouro', 60000)) { if (iniciarFarmSemOuro()) { xp?.interromper(); return true; } }
        // Em Chefes + Upar o motor do Upar já cuida de ovos e poções pela manutenção comum.
        if (RT.atividadeAtual() !== 'chefesXP') {
            if (cfg.comprarPocoes && lista.length && pode('compra', 12000)) {
                xp?.interromper();
                reporPocoes(lista);
                return true;
            }
            if (cfg.ovos && pode('ovos', 300000)) { xp?.interromper(); rodarOvos(); return true; }
        }
        if ((cfg.vendaLeilao || cfg.vendaFerreiro) && pode('vendas', Math.max(3, cfg.vendaIntervalo) * 60000)) { xp?.interromper(); rodarVendas(); return true; }
        return false;
    }
    function decidirIrParaDungeon() {
        const api = RT.agendaFavoritos;
        if (!api?.ler) return false;
        let agenda; try { agenda = api.ler(); } catch (_) { return false; }
        const d = RT.decidirChefesDungeon ? RT.decidirChefesDungeon(agenda, Date.now()) : { acao: 'consultar' };
        if (d.acao === 'chefe') { status('Chefes + Dungeon · aguardando: ' + d.motivo); return false; }
        if (d.acao !== 'dungeon') return false;
        try { api.fechar?.(); } catch (_) {}
        return RT.dgIniciar(d.motivo);
    }
    let buscaBaixaVida = null, proximaBaixaVida = 0;
    const ENTRADA_BAIXA_VIDA_KEY = 'vtBoxEntradaBaixaVida';
    let entradaBaixaVida = null;
    try { entradaBaixaVida = JSON.parse(localStorage.getItem(ENTRADA_BAIXA_VIDA_KEY) || 'null'); } catch (e) {}
    function salvarEntradaBaixaVida(dados) {
        entradaBaixaVida = dados;
        try { localStorage.setItem(ENTRADA_BAIXA_VIDA_KEY, JSON.stringify(dados)); } catch (e) {}
        return dados;
    }
    function registrarEntradaBaixaVida(botao) {
        const chefe = identificarChefe(botao), linha = botao.closest('.wb-row, [data-boss-id], [data-boss], [data-bossid]');
        const hp = parseInt(txt(linha?.querySelector('.wb-pct')), 10);
        return salvarEntradaBaixaVida({ nome: chefe?.nome || 'Chefe T3/Evento', hp: Number.isFinite(hp) ? hp : null,
            estado: 'solicitada', solicitadaEm: Date.now() });
    }
    function nomeArenaChefe() {
        return txt(document.querySelector('.rmp-mini')).match(/(?:Chefe|Boss)\s*·\s*(.+)$/i)?.[1] || '';
    }
    function confirmarEntradaBaixaVida() {
        const entrada = entradaBaixaVida;
        if (!entrada || entrada.estado !== 'solicitada') return entrada;
        const agora = Date.now(), arena = nomeArenaChefe();
        const normal = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
        if (arena && normal(arena) === normal(entrada.nome)) {
            salvarEntradaBaixaVida({ ...entrada, estado: 'confirmada', confirmadaEm: agora });
            avisar('ARC · entrada T3/Evento confirmada', entrada.nome + (Number.isFinite(entrada.hp) ? ' · HP ' + entrada.hp + '%' : ''));
            status('entrada T3/Evento confirmada: ' + entrada.nome);
        } else if (agora - entrada.solicitadaEm >= 30000) {
            salvarEntradaBaixaVida({ ...entrada, estado: 'nao_confirmada', encerradaEm: agora });
            evento('T3/Evento · entrada em ' + entrada.nome + ' não confirmada em 30 s');
        }
        return entradaBaixaVida;
    }
    function botaoBaixaVida(limite = 80) {
        for (const linha of todos('#wbRows .wb-row.alive')) {
            const hp = parseInt(txt(linha.querySelector('.wb-pct')), 10), botao = linha.querySelector('.wb-join');
            if (Number.isFinite(hp) && hp < limite && visivel(botao) && !botao.disabled && !chefeIgnorado(botao) && !chefeForaDoHorario(botao)) return botao;
        }
        return null;
    }
    function iniciarBuscaBaixaVida() {
        if (!cfg.entrarBaixaVida || Date.now() < proximaBaixaVida) return false;
        buscaBaixaVida = 't3'; clicar(document.querySelector('.wb-tab-t3'));
        status('procurando T3/Evento com HP < 80%'); return true;
    }
    function continuarBuscaBaixaVida() {
        if (!buscaBaixaVida) return null;
        const botao = botaoBaixaVida(); if (botao) return botao;
        if (buscaBaixaVida === 't3') {
            buscaBaixaVida = 'ev'; clicar(document.querySelector('.wb-tab-ev'));
        } else {
            buscaBaixaVida = null; proximaBaixaVida = Date.now() + 5000;
            clicar(document.querySelector('.wb-tab-fav'));
        }
        return null;
    }
    function procurarEvento(xp) {
        const ev = document.querySelector('.wb-tab-ev');
        if (!ev) { status('aguardando a aba Evento carregar'); return; }
        if (!ev.classList.contains('on')) { clicar(ev); status('procurando chefe de Evento com HP < 90%'); return; }
        const entrar = botaoBaixaVida(90);
        if (!entrar) {
            status('aguardando chefe de Evento com HP < 90%');
            xp?.aguardar(() => cfg.entrarChefes && !naArena() && !sorteioAberto() && !captchaDesde &&
                !(listaAberta() && botaoBaixaVida(90)));
            return;
        }
        if (xp) { xp.interromper(); entradaXPAte = Date.now() + 7000; }
        clicar(entrar); entradas++;
        status('chefe de Evento com HP < 90%: entrando');
    }
    function procurarChefe() {
        if (!pode('busca', BUSCA_MS)) return;

        const xp = campoXP();
        xp?.acompanhar?.();
        if (xp?.podeConsultar && !xp.podeConsultar(listaAberta())) return;
        xp?.consultar?.();
        if (xp && Date.now() < entradaXPAte) return;
        // Chefes + Upar fora do horário escolhido: mesmo farm da espera, sem abrir a lista de chefes.
        if (xp && RT.procurarChefesAgora?.() === false) {
            buscaBaixaVida = null;
            fecharJanelaChefe();
            status('fora do horário dos chefes: só farm');
            xp.aguardar(() => !naArena() && !sorteioAberto() && !captchaDesde && RT.procurarChefesAgora() === false);
            return;
        }
        if (!listaAberta()) {
            if (visivel(document.querySelector('#wbList'))) { status('carregando a lista de chefes'); return; }
            if (xp?.navegando()) return;
            // CORRIGIDO (v1.1): existem dois botões "Abrir" com a classe mg-open;
            // o primeiro é o do Mercado de Valtor (Casa de Trocas). Agora pega só o do Chefe.
            const abrir = document.querySelector('#btnWorldBoss, button.mg-open[title*="Chefe"]');
            if (abrir) {
                clicar(abrir);
                status('abrindo a lista de chefes');
            } else {
                clicar(document.querySelector('.rtp-chefes'));             // Menu > Chefes (quando o painel sumiu)
                status('abrindo o painel Chefes de Mundo');
            }
            return;
        }
        if (RT?.atividadeAtual() === 'evento') { procurarEvento(xp); return; }

        const fav = abaFavoritos();
        if (!cfg.entrarBaixaVida && buscaBaixaVida) { buscaBaixaVida = null; clicar(fav); return; }
        if (fav && !fav.classList.contains('on') && !buscaBaixaVida) { clicar(fav); return; }

        const varrendo = buscaBaixaVida;
        const entrar = varrendo ? continuarBuscaBaixaVida() : botaoEntrar();
        if (entrar) {
            if (xp) {
                xp.interromper();
                entradaXPAte = Date.now() + 7000;
            }
            clicar(entrar);
            entradas++;
            if (varrendo) {
                const entrada = registrarEntradaBaixaVida(entrar);
                buscaBaixaVida = null;
                status('entrada solicitada: ' + entrada.nome + ' · aguardando arena');
            } else status('chefe favorito no campo: entrando');
        } else {
            if (!varrendo && iniciarBuscaBaixaVida()) return;
            if (xp) {
                xp.aguardar(() => cfg.entrarChefes && !naArena() && !sorteioAberto() && !captchaDesde && !buscaBaixaVida &&
                    (['chefesMineracao','chefesPesca'].includes(RT?.atividadeAtual()) ? !listaAberta() :
                        !(listaAberta() && (!abaFavoritos()?.classList.contains('on') || botaoEntrar()))));
                return;
            }
            // Chefes + Dungeon: sem favorito vivo nem nascendo em até 3 min, vai fazer uma Dungeon inteira.
            if (RT?.dgDisponivel?.() && RT.atividadeAtual() === 'globais' && decidirIrParaDungeon()) return;
            // Sem chefe disponível, confira o estoque de cada tipo separadamente.
            const lista = faltando();
            if (!cfg.comprarPocoes && cfg.farmarPocoes && lista.length && RT?.iniciarFarmPocoes?.()) return;
            if (lista.length && semOuroParaPocoes(lista) && pode('farm-sem-ouro', 60000) && iniciarFarmSemOuro()) return;
            if (cfg.comprarPocoes && lista.length && pode('compra', 12000)) { reporPocoes(lista); return; }
            // v2.0: sem chefe agora → rodada de vendas (para sozinha se aparecer chefe)
            if ((cfg.vendaLeilao || cfg.vendaFerreiro) && pode('vendas', Math.max(3, cfg.vendaIntervalo) * 60000)) { rodarVendas(); return; }
            status('aguardando um chefe favorito nascer');
        }
    }

    // ===================== v1.4: AVISOS NO CELULAR (ntfy) =====================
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

    // ===================== v1.4: RELATÓRIO DA SESSÃO =====================
    const PRECO_POCAO = { pocao_hp: 5, pocao_mp: 3, pocao_st: 2 };   // ouro por unidade (visto na loja)
    const HISTORICO_CHEFES_MAX = 50;
    const relNovo = () => ({ inicio: Date.now(), chefesTotal: 0, chefes: [], premios: [], pocoes: { vida: 0, mana: 0, resistencia: 0 }, ouro: 0, lotes: 0, vendas: { leilao: 0, ferreiro: 0, lista: [] } });
    let rel = relNovo();
    try { const r = JSON.parse(localStorage.getItem('vtBoxRel') || 'null'); if (r && r.inicio) rel = Object.assign(relNovo(), r); if (!rel.vendas || !rel.vendas.lista) rel.vendas = { leilao: 0, ferreiro: 0, lista: [] }; } catch (e) {}
    rel.chefesTotal = Math.max(rel.chefes.length, Number.isSafeInteger(rel.chefesTotal) && rel.chefesTotal >= 0 ? rel.chefesTotal : 0);
    rel.chefes = rel.chefes.slice(-HISTORICO_CHEFES_MAX);
    const salvarRel = () => { try { localStorage.setItem('vtBoxRel', JSON.stringify(rel)); } catch (e) {} };

    // luta em andamento (nome do chefe, meu dano, minha posição, prêmio)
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
        // v1.5: entrou num chefe novo sem passar pela cidade → fecha a luta anterior e liga o Automático de novo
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
        rel.chefesTotal++;
        rel.chefes.push(lutaAtual);
        if (rel.chefes.length > HISTORICO_CHEFES_MAX) rel.chefes.shift();
        salvarRel();
        lutaAtual = null;
    }

    // lê as mensagens novas do chat do jogo (prêmios e poções usadas)
    // v1.5: o jogo tem DUAS cópias do chat na página (uma escondida) e pode redesenhar mensagens antigas.
    // Por isso cada mensagem é identificada pelo TEXTO (que já vem com a hora), não pelo elemento:
    // assim nada é contado duas vezes nem avisado em dobro.
    const vistas = new WeakSet();
    const textosVistos = new Set();
    let proximaLimpezaChat = 3000;
    let premiosVistos = [];
    try { premiosVistos = JSON.parse(localStorage.getItem('vtBoxPremiosVistos') || '[]'); } catch (e) {}
    const INICIO_SCRIPT = Date.now();
    const RARIDADES = ['MÍTICO', 'LENDÁRIO', 'ÉPICO', 'RARO', 'INCOMUM', 'COMUM'];
    function lerChat() {
        const aquecendo = Date.now() - INICIO_SCRIPT < 15000;   // 15s iniciais: só marca o histórico como lido
        for (const m of document.querySelectorAll('.fc-msg.sys')) {    // só mensagens do sistema (jogador não engana)
            if (vistas.has(m)) continue;
            vistas.add(m);
            const t = (m.textContent || '').replace(/\s+/g, ' ').trim();
            if (textosVistos.has(t)) continue;
            textosVistos.add(t);
            if (aquecendo) continue;
            let x = t.match(/Você ganhou (.+?) no sorteio/);
            if (x) {
                if (premiosVistos.includes(t)) continue;               // já registrado antes de recarregar
                premiosVistos.push(t);
                premiosVistos = premiosVistos.slice(-50);
                try { localStorage.setItem('vtBoxPremiosVistos', JSON.stringify(premiosVistos)); } catch (e) {}
                const item = x[1].trim();
                const rar = RARIDADES.find((r) => item.toUpperCase().endsWith(r)) || '';
                const luta = lutaAtual || rel.chefes[rel.chefes.length - 1];
                const chefe = luta ? luta.nome : '?';
                rel.premios.push({ item, rar, chefe, hora: Date.now() });
                if (rel.premios.length > 300) rel.premios.shift();
                if (luta) luta.premio = item;
                salvarRel();
                if (avisarRaridade(rar)) {
                    avisar('ARC: drop ' + (rar ? rar.toLowerCase() : 'recebido') + '!', `${item} (chefe ${chefe})`, 'tada,gem', rar === 'COMUM' ? 3 : 4);
                }
                continue;
            }
            x = t.match(/Poção de (Vida|Mana|Resistência)!/);
            if (x) {
                const k = { Vida: 'vida', Mana: 'mana', 'Resistência': 'resistencia' }[x[1]];
                rel.pocoes[k]++;
            }
        }
        // limpa a memória sem "esquecer" o que ainda está na tela (senão contaria de novo)
        if (textosVistos.size > proximaLimpezaChat) {
            textosVistos.clear();
            document.querySelectorAll('.fc-msg.sys').forEach((m) => textosVistos.add((m.textContent || '').replace(/\s+/g, ' ').trim()));
            proximaLimpezaChat = Math.max(3000, textosVistos.size + 1000);
        }
    }

    // ===================== v1.4: MOCHILA CHEIA =====================
    function conferirMochila() {
        // v1.5: existem 2 botões "Mochila"; o que tem o % no título é o da barra de cima
        const b = Array.from(document.querySelectorAll('.rtp-mochila[title]')).find((x) => /\d+%/.test(x.title || ''));
        const m = b && (b.title || '').match(/(\d+)%/);
        if (!m) return;
        const pct = +m[1];
        const jaAvisou = localStorage.getItem('vtBoxMochilaAvisada') === '1';
        if (pct >= cfg.mochilaAviso && !jaAvisou) {
            avisar('ARC: mochila ' + pct + '% cheia', (b.title || '') + ' — hora de esvaziar.', 'school_satchel', 4);
            localStorage.setItem('vtBoxMochilaAvisada', '1');
        } else if (pct < cfg.mochilaAviso - 5 && jaAvisou) {
            localStorage.removeItem('vtBoxMochilaAvisada');
        }
    }

    // ===================== v1.4: CONEXÃO CAIU → RECARREGA =====================
    const RE_QUEDA = /desconectad|conex[aã]o (perdida|caiu|encerrada|interrompida)|reconectando|sess[aã]o expir|servidor (caiu|offline|fora)|connection lost|disconnected/i;
    let quedaDesde = 0, semJogoDesde = 0;
    function podeRecarregar() {
        let h = [];
        try { h = JSON.parse(localStorage.getItem('vtBoxReloads') || '[]'); } catch (e) {}
        const agora = Date.now();
        h = h.filter((t) => agora - t < 3600000);
        if (h.length && agora - h[h.length - 1] < 180000) return false;   // no máximo 1 a cada 3 min
        if (h.length >= 5) return false;                                    // e 5 por hora
        h.push(agora);
        localStorage.setItem('vtBoxReloads', JSON.stringify(h));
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
        // v1.5: ignora o chat (alguém escrevendo "desconectado" não pode fazer recarregar) e o próprio painel do bot.
        // Testa o texto primeiro (barato) e só depois se está visível.
        // 3.38.0: sem a frase em lugar nenhum da página, pula a varredura elemento por elemento.
        const aviso = RE_QUEDA.test(document.body?.textContent || '') && Array.from(document.querySelectorAll('div,span,p,h1,h2,h3,b')).find((e) => {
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
        // o jogo nem carregou (sem minimapa) por mais de 90s
        if (!document.querySelector('.rmp-mini')) {
            if (!semJogoDesde) semJogoDesde = agora;
            else if (agora - semJogoDesde > 90000) { semJogoDesde = 0; recarregar('o jogo não carregou'); }
        } else semJogoDesde = 0;
    }

    // ===================== v1.4: DESTRAVAR SOZINHO =====================
    // estados normais (podem durar muito): esperando chefe nascer, lutando, parado, sorteio, captcha
    const NORMAL = /^(aguardando um chefe|lutando|parado|na arena|poções repostas|comprando|poções acabando|vendendo|cuidando dos ovos|entrada em chefes desligada|captcha|Mineração|Pescaria|Aguardando favorito|Favorito nasceu|Somente World Boss)/;
    let statusDesde = Date.now(), sorteioDesde = 0, destravadas = [];
    function destravar(motivo) {
        status('destravando: ' + motivo);
        // fecha janelas que podem ter ficado abertas (v1.5: sem apertar Esc, que no jogo abre o Menu)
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
        if (captchaDesde) return;                   // v2.7: com captcha na tela o bot fica parado de propósito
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

    // ===================== v1.6: FECHAR POP-UPS DO JOGO =====================
    // Ex.: "Cupom Relâmpago" (aparece de vez em quando por cima de tudo). Fecha só no X —
    // nunca clica em "Resgatar" nem em "Abrir o Discord".
    const POPUPS = /Cupom Rel[aâ]mpago/i;
    const PROIBIDO = /resgatar|discord|comprar|aceitar|confirmar|pagar|doar/i;
    const proibido = (el) => !el || PROIBIDO.test((el.textContent || '').trim() + ' ' + (el.title || '') + ' ' + (el.getAttribute && el.getAttribute('aria-label') || ''));
    function dispensarCupom(doc){
        const janela=doc.querySelector?.('#cupBox .cup-win');
        const janelas=janela && visivel(janela) ? [janela] :
            doc.querySelectorAll('dialog[open],[role="dialog"],[aria-modal="true"]');
        for(const el of janelas){
            if(!visivel(el)||el.closest('#vtbox'))continue;
            const oficial=el===janela;
            if(!oficial && !POPUPS.test(el.getAttribute('aria-label')||''))continue;
            const fechar=Array.from(el.querySelectorAll('button,[role="button"]')).find(b=>{
                if(!visivel(b)||b.disabled||proibido(b)||b.getAttribute('aria-disabled')==='true')return false;
                if(oficial && b.matches('button.cup-x'))return true;
                return [txtC(b),b.title,b.getAttribute('aria-label')].some(v=>/^(?:fechar(?: cupom)?|×|✕|✖|x)$/i.test((v||'').trim()));
            });
            if(!fechar)continue;
            VTAHK.clique(fechar);
            setTimeout(()=>{
                if(!el.isConnected||!visivel(el))evento('Fechei o Cupom Relâmpago');
            },300);
            return true;
        }
        return false;
    }
    // 3.43.40: a janela "Mercador de Skins · Roleta" (#rskBox) aparece sozinha (evento/giro grátis)
    // e fica por cima das outras janelas, travando os cliques do bot. Fecha pelo ✕ (.rk-x);
    // enquanto a roleta está girando o jogo ignora o fechar, então tenta de novo no próximo ciclo.
    function dispensarMercadorSkins(doc) {
        const box = doc.querySelector?.('#rskBox');
        if (!box || !visivel(box)) return false;
        const x = box.querySelector('.rk-x');
        if (!x || !visivel(x)) return false;
        VTAHK.clique(x);
        setTimeout(() => {
            if ((!box.isConnected || !visivel(box)) && pode('log-mercador', 8000)) evento('Fechei o Mercador de Skins');
        }, 450);
        return true;
    }
    function fecharPopups() {
        if(!cfg.ligado||captchaDesde||!pode('fechar-cupom',500))return;
        try {
            if(dispensarMercadorSkins(document))return;
            if(dispensarCupom(document))return;
            // 3.43.67: "Próximo mapa liberado: ..." (Ir agora / Agora não) ficava por cima do mapa e travava o spot.
            const cfm = document.getElementById('cfmBox');
            if (visivel(cfm) && /(?:pr[óo]ximo\s+)?mapa\s+liberado/i.test((cfm.innerText || cfm.textContent || '').replace(/\s+/g, ' '))) {
                const nao = cfm.querySelector('#cfmNo') || Array.from(cfm.querySelectorAll('button')).find((b) => visivel(b) && /Agora n[ãa]o/i.test(b.innerText || b.textContent || ''));
                if (nao && visivel(nao)) { clicar(nao); evento('próximo mapa liberado: cliquei em Agora não'); return; }
            }
            for(const f of document.querySelectorAll('iframe')){
                try{if(f.contentDocument&&dispensarCupom(f.contentDocument))return;}catch{}
            }
        }catch(e){console.warn('[ARC bot] Falha ao fechar cupom',e);}
    }

    // ===================== OVOS (V → Fox → Chocar) =====================
    // A cada 5 min: até 6 ovos prontos e até 6 novos por visita. Não usa acelerar (custa).
    const OVOS_POR_RODADA = 6;
    const txt = (e) => (e ? (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim() : '');
    const log = (m) => evento(m);
    const ovosInfo = { estoque: null, chocando: '', ultimo: '', em: 0 };
    const manutencaoPermitida = () => cfg.ligado && !captchaDesde && !naArena() && !sorteioAberto();
    async function cuidarDosOvos() {
        if (!cfg.ovos || !manutencaoPermitida()) return false;
        const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
        const tecla = (k, c) => { if (typeof globalThis.VTAHK?.tecla === 'function') VTAHK.tecla(k, c); };
        const permitido = () => cfg.ovos && manutencaoPermitida() &&
            !todos('button').some((b) => visivel(b) && /^Lutar agora$/i.test(txt(b)) && !painel.contains(b));
        const painelOvos = () => document.querySelector('.rst-corpo.rst-ovos');
        const botoesOvos = (seletor) => Array.from(painelOvos()?.querySelectorAll(seletor) || []);
        const habilitado = (b) => b && visivel(b) && !b.disabled && b.getAttribute('aria-disabled') !== 'true';
        async function abrirOvos() {
            if (!permitido()) return false;
            if (vis(painelOvos())) return true;
            if (!vis(document.querySelector('.svc-row[data-svc="fox"]'))) {
                const sv = document.querySelector('.rtp-servicos');
                if (sv) clicar(sv); else tecla('v', 'KeyV');
                await espera(800);
                if (!permitido()) return false;
                if (!vis(document.querySelector('.svc-row[data-svc="fox"]'))) { tecla('v', 'KeyV'); await espera(800); }
            }
            if (!permitido()) return false;
            const fox = document.querySelector('.svc-row[data-svc="fox"]');
            if (!vis(fox)) return false;
            clicar(fox); await espera(1000);
            if (!permitido()) return false;
            const aba = document.querySelector('.rst-aba[data-rsttab="ovos"]');
            if (!aba) return false;
            clicar(aba); await espera(800);
            return permitido() && vis(painelOvos());
        }
        async function rodadaOvos(seletor, chocar) {
            let tentados = 0;
            while (tentados < OVOS_POR_RODADA && permitido()) {
                if (!await abrirOvos()) break;
                let alvo = null;
                // O jogo pode desabilitar os controles enquanto atualiza a lista.
                for (let esperaBotao = 0; esperaBotao < 15 && permitido(); esperaBotao++) {
                    const botoes = botoesOvos(seletor);
                    if (!botoes.length) break;
                    alvo = botoes.find(habilitado);
                    if (!alvo && chocar && botoes.length <= OVOS_POR_RODADA - tentados) {
                        const todosProntos = document.querySelector('#rstHatchAll');
                        if (habilitado(todosProntos)) alvo = todosProntos;
                    }
                    if (alvo) break;
                    await espera(200);
                    if (!await abrirOvos()) break;
                }
                if (!alvo || !permitido()) break;
                const antes = botoesOvos(seletor).length;
                clicar(alvo);
                let confirmados = 0;
                for (let atualizacao = 0; atualizacao < 15 && permitido(); atualizacao++) {
                    await espera(200);
                    if (!await abrirOvos()) break;
                    confirmados = Math.max(0, antes - botoesOvos(seletor).length);
                    if (confirmados) break;
                }
                // Conta também uma tentativa sem confirmação, sem repetir indefinidamente.
                tentados += chocar ? Math.min(Math.max(1, confirmados), OVOS_POR_RODADA - tentados) : 1;
            }
            return tentados;
        }
        try {
            const chocou = await rodadaOvos('[data-rsthatch]', true);
            const colocou = await rodadaOvos('[data-rstput]', false);
            const p = painelOvos();
            ovosInfo.estoque = parseInt(txt(p && p.querySelector('.rst-estoque')), 10);
            ovosInfo.chocando = p ? Array.from(p.querySelectorAll('.rst-pod:not(.travado) small')).map(txt).filter((s) => /Chocando/.test(s)).map((s) => s.replace('Chocando', '').trim()).join(', ') : '';
            const ult = txt(p && p.querySelector('.rst-ovos-ficha')).match(/Último nascimento (.*?) Sem ovo/);
            if (ult) ovosInfo.ultimo = ult[1];
            ovosInfo.em = Date.now();
            if (chocou || colocou) log(`ovos: ${chocou ? `tentei chocar ${chocou}` : ''}${chocou && colocou ? ', ' : ''}${colocou ? `tentei colocar ${colocou}` : ''}${ovosInfo.ultimo ? ' · nasceu: ' + ovosInfo.ultimo : ''}`);
            return chocou + colocou > 0;
        } catch (e) {
            log('ovos: ' + e.message); return false;
        } finally {
            const x = document.querySelector('.up-city-close');
            if (x && vis(x)) { clicar(x); await espera(400); }
        }
    }

    // 3.43.14: vendas também na manutenção do Upar, do farm de poções e da Dungeon, fora dos modos de Chefes.
    // Antes só rodarVendas rodava nos modos de Chefes; no Upar o ouro não subia e as habilidades ficavam sem compra.
    function checarVendas() {
        if (!cfg.ligado || comprando || captchaDesde || naArena() || sorteioAberto() || listaAberta() || RT?.emEncontro?.()) return false;
        if (!(cfg.vendaLeilao || cfg.vendaFerreiro)) return false;
        if (!pode('vendas', Math.max(3, +cfg.vendaIntervalo || 10) * 60000)) return false;
        rodarVendas();
        return true;
    }
    function checarServicos() {
        if (comprando) return true;
        if (!RT?.farmPocoesForcado?.() && checarCompraPocoes()) return true;
        if (RT?.atividadeAtual?.() === 'pocoes' && checarVendas()) return true;
        if (!cfg.ovos || !manutencaoPermitida() || RT?.emEncontro() || listaAberta() || !pode('ovos', 300000)) return false;
        if (RT?.atividadeAtual() === 'chefesMineracao') campoXP()?.interromper();
        rodarOvos();
        return true;
    }
    async function rodarOvos() {
        comprando = true;               // pausa o laço enquanto mexe no Estábulo
        try { status('cuidando dos ovos (Fox)'); await cuidarDosOvos(); }
        catch (e) { if (e.name !== 'ArcPausa') console.error('[ARC bot] ovos', e); }
        finally { comprando = false; }
    }

    // ===================== CAÇADA (v1.8) =====================
    // Mantém a Caçada (ondas) sempre rodando: a cada 1 min, fora do chefe, confere se ela está ativa.
    // Parada/falhou → liga de novo no continente mais alto liberado, na maior dificuldade liberada.
    // Passou da onda 30 → recomeça na próxima dificuldade (se já liberou).
    const DIFS_CAC = ['Normal', 'Veterano', 'Elite', 'Pesadelo', 'Calamidade', 'Apocalipse'];
    const paineisCac = () => ['panelHunt', 'panelMapa'].map((id) => document.getElementById(id)).filter(Boolean);
    const txtC = (e) => (e ? (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim() : '');
    const cac = { ativa: false, dif: '', onda: 0, semSubir: {}, chefeMarca: '', chefeDesde: 0, falhas: 0, cedo: {}, teto: 6, tetoAte: 0, naoLiberada: {} };
    const resultadoCac = () => {
        const b = document.getElementById('btnHuntAgain');
        return b && visivel(b) ? b : null;
    };
    function lerCac() {
        if (resultadoCac()) return { ativa: false, encerrada: true };
        // 3.43.63: a Caçada também roda numa janela flutuante/recolhida (fora de #panelHunt visível).
        // O jogo usa .char-arena/.boss-hud/.fish-hud dentro de #panelHunt para indicar Caçada ativa;
        // reconhecer isso evita clicar em "Caçada" de novo e repetir o aviso "Você já está numa caçada".
        const emJogo = document.querySelector('#panelHunt .char-arena, #panelHunt .boss-hud, #panelHunt .fish-hud');
        // 3.43.25: o painel da Caçada fechado guarda o botão "Parar caçada" no DOM. Contar botão
        // oculto como Caçada ativa fazia o bot reabrir o painel para sempre em preparando Caçada.
        const ps = paineisCac().filter((p) => visivel(p) || (!!emJogo && p.id === 'panelHunt'));
        const t = ps.map(txtC).join(' ');
        const bts = ps.flatMap((p) => Array.from(p.querySelectorAll('button')));
        const parar = bts.find((b) => /Parar caçada/.test(txtC(b)));
        const desistir = bts.find((b) => /^Desistir$/.test(txtC(b)));
        const m = t.match(/·\s*(Normal|Veterano|Elite|Pesadelo|Calamidade|Apocalipse)\s*·\s*Onda\s*(\d+)/);
        const chefe = /^Chefe\s*—/.test(t) && !!desistir;
        return { ativa: !!m || !!parar || chefe || !!emJogo, chefe, parar, desistir, dif: m ? m[1] : '', onda: m ? +m[2] : 0 };
    }
    function fecharCac() {
        // 3.43.81: o painel "Caçada encerrada" atual usa #panelHunt.hunt-solto .hs-x.
        const x = document.querySelector('#panelHunt.hunt-solto .hs-x') || document.querySelector('.up-city-close');
        if (visivel(x) && paineisCac().some(visivel) && !lerCac().chefe) VTAHK.clique(x);
    }
    // v2.6: a janela da Caçada abre direto no ÚLTIMO continente usado (ex.: Vales Primaveris, Tier 1). Pra escolher
    // outro, antes é preciso voltar ao "Mapa-múndi". Os continentes ficam no #panelHunt e as dificuldades no #panelMapa.
    const visiveisCac = (sel) => paineisCac().flatMap((p) => Array.from(p.querySelectorAll(sel))).filter(visivel);
    async function irMapaMundi() {
        if (visiveisCac('.world-cont').length) return true;
        const mm = paineisCac().flatMap((p) => Array.from(p.querySelectorAll('button, a'))).find((b) => visivel(b) && /Mapa-múndi/i.test(txtC(b)));
        if (mm) { clicar(mm); await espera(800); }
        return visiveisCac('.world-cont').length > 0;
    }
    // A preferência salva vale fora da Dungeon, inclusive depois de uma troca pela agenda.
    const emDungeon = () => RT?.atividadeAtual() === 'dungeon' || RT?.config?.modo === 'dungeon' ||
        (RT?.config?.modo === 'rotina' && RT.config.rotinaAtividade === 'dungeon');
    const cacadaHabilitada = () => cfg.cacada && !emDungeon();
    async function ligarCac() {
        if (!cacadaHabilitada() || !manutencaoPermitida()) return false;
        if (!paineisCac().some(visivel)) {
            // 3.43.61: no HUD atual o item Caçada só fica visível com o Menu de Funções aberto.
            const selCacada = '.rtp-it[data-k="cacada"], .rtp-it.rtp-cacada';
            let btnCac = document.querySelector(selCacada);
            if (!visivel(btnCac)) {
                const menu = todos('button.rtp-menu').find(visivel);
                if (menu) { clicar(menu); await espera(700); }
                for (let i = 0; i < 4 && !visivel(btnCac); i++) { await espera(300); btnCac = document.querySelector(selCacada); }
            }
            if (btnCac && visivel(btnCac)) clicar(btnCac);
            await espera(1000);
            // 3.43.80: o Menu de Funções servia só para achar o item Caçada; se continuar aberto, cobre
            // o mapa e o bot achava que "a lista de mapas não abriu", ficando preso sem trocar de mapa.
            // 3.43.82: o botão rtp-menu fica coberto pelo painel aberto; fecha pelo X (#rtpMenu .rml-x).
            const menuAberto = document.querySelector('#rtpMenu .rml-x') || document.querySelector('button.rtp-menu.is-on');
            if (menuAberto && visivel(menuAberto)) { clicar(menuAberto); await espera(450); }
        }
        const novamente = resultadoCac();
        if (novamente && cacadaHabilitada() && manutencaoPermitida()) {
            if (novamente.disabled) return false;
            if (Date.now() >= cac.tetoAte && (!cfg.cacadaDif || !cac.dif || DIFS_CAC[cfg.cacadaDif - 1] === cac.dif)) {
                evento('Caçada encerrada. Tentando retomar a mesma dificuldade.');
                clicar(novamente);
                for (let i = 0; i < 8; i++) {
                    await espera(500);
                    if (!cacadaHabilitada() || !manutencaoPermitida()) return false;
                    const atual = lerCac();
                    if (atual.ativa) {
                        Object.assign(cac, { ativa: true, onda: atual.onda, dif: atual.dif || cac.dif });
                        evento('Caçada retomada' + (atual.dif ? ' em ' + atual.dif : '') + ' · onda ' + (atual.onda || 'inicial'));
                        fecharCac();
                        return true;
                    }
                }
                evento('Caçada sem confirmação após 4 s. Vou verificar novamente.');
                return false;
            }
            const voltar = document.getElementById('btnBackMap');
            if (!voltar || !visivel(voltar)) return false;
            clicar(voltar); await espera(900);
        }
        // continente mais alto que tenha dificuldade liberada
        for (let k = 4; k >= 1; k--) {
            if (!cacadaHabilitada() || !manutencaoPermitida()) break;
            if (!(await irMapaMundi())) break;
            const c = visiveisCac(`.world-cont[data-wcont="${k}"]`)[0];
            if (!c || c.classList.contains('locked')) continue;
            clicar(c); await espera(900);
            const nos = visiveisCac('.nv-node').filter((n) => !n.classList.contains('locked'));
            if (!nos.length) continue;
            // dificuldade escolhida no painel (ou a mais alta); no automático respeita o "teto" de quando morre cedo
            const limite = cfg.cacadaDif ? cfg.cacadaDif : (Date.now() < cac.tetoAte ? cac.teto : 6);
            const alvo = nos.filter((n) => +n.dataset.nv <= limite).pop() || nos[0];
            clicar(alvo); await espera(500);
            const cacar = paineisCac().flatMap((p) => Array.from(p.querySelectorAll('button'))).find((b) => visivel(b) && /^Caçar$/.test(txtC(b)));
            if (!cacar) { evento('Caçada: botão "Caçar" não apareceu'); break; }
            if (!cacadaHabilitada() || !manutencaoPermitida()) break;
            clicar(cacar); await espera(1500);
            const st = lerCac();
            if (st.ativa) Object.assign(cac, { ativa: true, dif: st.dif, onda: st.onda });
            evento(st.ativa ? 'Caçada ligada em ' + (st.dif || DIFS_CAC[+alvo.dataset.nv - 1]) : 'Caçada sem confirmação de início');
            fecharCac();
            return st.ativa;
        }
        fecharCac();
        return false;
    }
    async function cuidarDaCacada() {
        if (!cacadaHabilitada() || !manutencaoPermitida()) return false;
        const st = lerCac();
        if (st.chefe) {
            // luta de chefe da Caçada no painel: se nada mudar em 60s, desiste pra não travar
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
            // v2.2: no automático, se morrer antes da onda 10 duas vezes na mesma dificuldade, desce 1 por 30 min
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
        // v2.2: está numa dificuldade diferente da escolhida no painel → troca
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
            if (lerCac().dif === st.dif) cac.semSubir[st.dif] = true;    // a próxima ainda não liberou
            return true;
        }
        return false;
    }
    let cuidandoOndas = false;
    async function rodarCacada() {
        if (!cacadaHabilitada() || comprando) return;
        cuidandoOndas = true;
        comprando = true;               // pausa o laço enquanto mexe na janela da Caçada
        try { await cuidarDaCacada(); } catch (e) { if (e.name !== 'ArcPausa') console.error('[ARC bot] caçada', e); } finally {
            cuidandoOndas = false; comprando = false;
            // Se não conseguiu deixar a Caçada ativa (ex.: HUD ainda carregando), tenta de novo em 10 s em vez de 60 s.
            if (cacadaHabilitada() && !lerCac().ativa) ultimo['cacada'] = Date.now() - 50000;
        }
    }

    // ===================== VENDAS (v2.0) =====================
    // Enquanto espera chefe: anuncia no Valtor (por OURO) T2 Épico/Lendário e T3 Épico de Categoria A/B
    // e vende no Ferreiro os equipamentos Comuns (verdes). Trabalha em rodadas curtas e PARA NA HORA se
    // aparecer chefe ("Lutar agora") — o chefe sempre tem prioridade.
    //  • Preço: se outros vendem o mesmo item, usa a média de mercado (em ouro) que o jogo mostra, menos o desconto (%).
    //    Ninguém vendendo → tabela fixa (configurável).
    //  • Exceções: regras "classe + categoria + raridade" que nunca são vendidas (ex.: Arqueira · qualquer · Lendário).
    const CLASSES = { arqueira: 'Arqueira', cavaleiro: 'Cavaleiro', heroifoice: 'Ceifador', lanceira: 'Lanceira', lutador: 'Lutador', magico: 'Mágico', sacerdotisa: 'Sacerdotisa' };
    const RAR_NOME = { RARO: 'Raro', 'ÉPICO': 'Épico', 'LENDÁRIO': 'Lendário' };
    const txtV = (e) => (e ? (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim() : '');
    // v2.4: o aviso mais confiável de chefe novo é a mensagem do chat "X nasceu" — se aparecer uma nova
    // enquanto vende, larga tudo na hora e volta pra lista de chefes.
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
        return { id, rar: rar || '', cat: cat || '', classes, nome: d ? d.name : id, tier: Number(d?.tier) || 0,
            noSell: !!(d && (d.noSell || d.semTroca)), equip: String(pbid).includes('#') };
    }
    const PERFIS_VENDAS_KEY = 'vtBoxVendasPerfisV1';
    let perfisVendas = {};
    try { const salvo = JSON.parse(localStorage.getItem(PERFIS_VENDAS_KEY) || '{}'); if (salvo && typeof salvo === 'object' && !Array.isArray(salvo)) perfisVendas = salvo; } catch (e) {}
    function nickVendas() {
        try { return String(JOGO.ArcChar?.get?.()?.nick || JOGO.ARC_PLAZA?.me?.()?.nick || '').trim().toLowerCase(); }
        catch (e) { return ''; }
    }
    function perfilVendaAtual() {
        const nick = nickVendas(), salvo = perfisVendas[nick];
        if (salvo === 'tiers' || salvo === 'tradicional') return salvo;
        return nick === 'caio' ? 'tiers' : 'tradicional';
    }
    function definirPerfilVendas(perfil) {
        const nick = nickVendas();
        if (!nick || !['tiers', 'tradicional'].includes(perfil)) return false;
        perfisVendas[nick] = perfil;
        try { localStorage.setItem(PERFIS_VENDAS_KEY, JSON.stringify(perfisVendas)); } catch (e) {}
        pulados.clear();
        return true;
    }
    function destinoVenda(it, perfil = perfilVendaAtual()) {
        const ab = /^[AB]$/.test(it.cat);
        if (perfil !== 'tiers') {
            if (ab && ['RARO', 'ÉPICO', 'LENDÁRIO'].includes(it.rar)) return 'leilao';
            return it.rar === 'COMUM' ? 'ferreiro' : 'guardar';
        }
        if (it.tier === 3 && it.rar === 'LENDÁRIO' && ab) return 'guardar';
        if (ab && ((it.tier === 2 && ['ÉPICO', 'LENDÁRIO'].includes(it.rar)) || (it.tier === 3 && it.rar === 'ÉPICO'))) return 'leilao';
        return 'ferreiro';
    }
    // a regra de exceção bate? (classe '' = qualquer; cat '' = A ou B; rar '' = qualquer)
    function ehExcecao(it) {
        return (cfg.excecoes || []).some((r) =>
            (!r.classe || (it.classes || []).includes(r.classe)) &&
            (!r.cat || r.cat === it.cat) &&
            (!r.rar || r.rar === it.rar));
    }
    // v2.1: nunca vende item que sirva na SUA classe e seja MELHOR que o que você está usando no mesmo lugar.
    // Classe: a da arma equipada (ou a última usada no jogo). "Melhor": Poder do item (o mesmo número do jogo)
    // maior que o do pior item equipado naquele tipo de vaga. Vaga vazia ou dúvida → guarda (não vende).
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
        if (it.classes && cl && !it.classes.includes(cl)) return false;        // não é da sua classe
        try {
            const AC = JOGO.ArcChar;
            const slots = AC.slotsOfCategory(AC.categoryOf(pbid)) || [];
            if (!slots.length) return false;
            const poder = JOGO.itemPowerValue(pbid);
            let pior = Infinity;
            for (const sl of slots) {
                const eq = AC.equippedAt(sl);
                if (!eq) return true;                                         // vaga vazia: pode servir
                pior = Math.min(pior, JOGO.itemPowerValue(eq));
            }
            return poder > pior;
        } catch (e) { return true; }                                          // na dúvida, guarda
    }
    let guardados = [];
    function guardar(el, it, motivo) {
        pulados.add(el.dataset.pbid);
        guardados.push(it.nome);
        return false;
    }
    // "2740.29", "2.740", "2.740,29" e "12539.5" → número.
    function numeroBR(texto) {
        let t = String(texto || '').replace(/[^\d.,-]/g, '');
        if (!t) return NaN;
        if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
        else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
        return parseFloat(t);
    }
    // ---------- 2.13.0: manutenção da banca do Valtor ----------
    // Lê cada anúncio da Minha Banca: preço, média do jogo em ouro, diferença e tempo até voltar pelo Correio.
    function lerBanca(p) {
        return todos('.rmk-row.own', p).map(r => {
            const avg = txtV(r.querySelector('.mk2-avg'));
            const tempo = txtV(r.querySelector('.rmk-c-tempo small'));
            const d = +(tempo.match(/(\d+)\s*d/)?.[1] || 0), h = +(tempo.match(/(\d+)\s*h/)?.[1] || 0), mi = +(tempo.match(/(\d+)\s*min/)?.[1] || 0);
            const restaH = /volta em/i.test(tempo) ? d * 24 + h + mi / 60 : NaN;
            return {
                el: r, nome: txtV(r.querySelector('.rmk-nome b')) || '?',
                preco: numeroBR(txtV(r.querySelector('.rmk-preco b'))),
                media: numeroBR(avg.match(/m[ée]dia\s*([\d.,]+)/i)?.[1]),
                pct: +(avg.match(/([+-]\d+)\s*%/)?.[1] ?? NaN),
                restaH, anunciadoH: Number.isFinite(restaH) ? Math.max(0, 7 * 24 - restaH) : NaN,
                cancelar: r.querySelector('[data-rcancel]'), renovar: r.querySelector('[data-rrenova]'),
            };
        });
    }
    // 3.38.1: anúncios cancelados nesta rodada; voltam à venda antes dos outros itens da mochila.
    let canceladosAgora = [];
    // O nome na banca é o do item com a raridade no fim ("Cajado Sombrio Épico").
    function ehCancelado(nomes, it) {
        const rar = RAR_NOME[it.rar] || '';
        return nomes.some((n) => n === it.nome || (rar && n === it.nome + ' ' + rar));
    }
    // Decide o que fazer com cada anúncio. Função pura para testes.
    function planejarBanca(itens, { max = 20, dias = 2, limite = 3, mochilaCheia = false } = {}) {
        const cancelar = [], renovar = [];
        const vale = (x) => Number.isFinite(x.preco) ? x.preco : 0;
        if (!mochilaCheia) {
            // 1. Preço errado: muito abaixo da média. 3.38.0: anúncios acima da média não são mais cancelados
            //    por preço (escolha do jogador); só saem como encalhados, com a banca cheia.
            for (const x of itens) {
                if (Number.isFinite(x.pct) && x.pct <= -30) cancelar.push({ ...x, motivo: `${x.pct}% da média` });
            }
            // 2. Banca cheia: libera os encalhados há mais de N dias, do menor valor para o maior.
            if (itens.length >= max) {
                const encalhados = itens.filter(x => !cancelar.some(c => c.el === x.el) && x.anunciadoH >= dias * 24)
                    .sort((a, b) => vale(a) - vale(b));
                for (const x of encalhados) cancelar.push({ ...x, motivo: `${Math.floor(x.anunciadoH / 24)} dias sem vender` });
            }
        }
        // 3. Perto de voltar pelo Correio e com preço competitivo: renova.
        for (const x of itens) {
            if (cancelar.some(c => c.el === x.el)) continue;
            if (x.restaH < 24 && (!Number.isFinite(x.pct) || x.pct < 5)) renovar.push(x);
        }
        // Os mais baratos primeiro, abrindo espaço para lendários e categoria A.
        cancelar.sort((a, b) => (a.pct <= -30 ? -1e12 : 0) + vale(a) - ((b.pct <= -30 ? -1e12 : 0) + vale(b)));
        return { cancelar: cancelar.slice(0, Math.max(0, limite)), renovar };
    }
    function mochilaQuaseCheia() {
        const b = Array.from(document.querySelectorAll('.rtp-mochila[title]')).find((x) => /\d+%/.test(x.title || ''));
        const m = b && (b.title || '').match(/(\d+)%/);
        return !!m && +m[1] >= 95;
    }
    async function cuidarDaBanca(p) {
        if (!cfg.bancaAuto) return 0;
        const itens = lerBanca(p);
        if (!itens.length) return 0;
        const max = +(txtV(p).match(/Minha Banca \(\d+\/(\d+)\)/)?.[1] || 20);
        const plano = planejarBanca(itens, { max, dias: Math.max(1, +cfg.bancaDias || 2), limite: Math.max(0, Math.trunc(+cfg.bancaMaxCancel || 0)), mochilaCheia: mochilaQuaseCheia() });
        // Não repete o mesmo item em 24 h, para não entrar em ciclo de cancelar e reanunciar.
        let memoria = {};
        try { memoria = JSON.parse(localStorage.getItem('vtBoxBancaCancelados') || '{}') || {}; } catch (_) {}
        const agora = Date.now();
        for (const k of Object.keys(memoria)) if (!(agora - memoria[k] < 86400000)) delete memoria[k];
        plano.cancelar = plano.cancelar.filter(x => !memoria[x.nome + '|' + x.preco] && !memoria['n|' + x.nome]);
        let feitos = 0;
        const confirmar = async (re) => {
            const box = document.getElementById('cfmBox');
            if (visivel(box) && re.test(txtV(box))) { clicar(document.getElementById('cfmYes')); await espera(700); }
        };
        for (const x of plano.cancelar) {
            if (chefeChamando()) return feitos;
            if (!x.cancelar || !x.el.isConnected) continue;
            clicar(x.cancelar); await espera(900);
            await confirmar(/cancel|devolv|retir|remov/i);
            memoria['n|' + x.nome] = Date.now();
            try { localStorage.setItem('vtBoxBancaCancelados', JSON.stringify(memoria)); } catch (_) {}
            evento(`Valtor: cancelei ${x.nome} (${num(x.preco)} ouro · ${x.motivo}); volta a ser anunciado pelo preço atual`);
            canceladosAgora.push(x.nome);
            feitos++;
        }
        for (const x of plano.renovar) {
            if (chefeChamando()) return feitos;
            if (!x.renovar || !x.el.isConnected) continue;
            clicar(x.renovar); await espera(900);
            await confirmar(/renov/i);
            evento(`Valtor: renovei ${x.nome} (${num(x.preco)} ouro)`);
            feitos++;
        }
        if (feitos) await espera(600);
        return feitos;
    }
    function precoTabela(it) {
        const lend = it.rar === 'LENDÁRIO';
        if (it.cat === 'A') return lend ? cfg.precoALend : cfg.precoA;
        return lend ? cfg.precoBLend : cfg.precoB;
    }
    // 3.44.0: preco digitado com clique + teclado fisico (AHK). Sem fallback direto de valor.
    const setValor = async (inp, v, espera = ms => new Promise(r => setTimeout(r, ms))) => {
        if (typeof globalThis.VTAHK?.clique !== 'function' || typeof globalThis.VTAHK?.digitar !== 'function') return false;
        const okClique = await VTAHK.clique(inp); await espera(120);
        const okTipo = okClique === false ? false : await VTAHK.digitar(String(v));
        await espera(100);
        return okTipo !== false;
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
    // percorre mochilas liberadas × páginas; chama fn(item) pra cada item visível. fn devolve true se mexeu no item.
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
                        if (r === true) { mexeu = true; break; }      // a grade mudou: lê de novo
                    }
                    if (!mexeu) break;
                }
            }
        }
        return 'ok';
    }
    const pulados = new Set();       // itens que já decidimos não vender nesta sessão (pra não reabrir)
    async function venderNoFerreiro() {
        const p = await abrirServico('ferreiro');
        if (!p || !/Ferreiro/.test(txtV(p))) { fecharServico(); return 0; }
        let vendidos = 0;
        const r = await percorrerMochila(p, async (el, it) => {
            if (!it.equip || it.noSell || pulados.has(el.dataset.pbid)) return false;
            const perfil = perfilVendaAtual(), destino = destinoVenda(it, perfil);
            if (destino === 'guardar') { pulados.add(el.dataset.pbid); return false; }
            if (destino !== 'ferreiro') return false;
            if (perfil === 'tiers' && ehExcecao(it)) { pulados.add(el.dataset.pbid); return false; }
            if (/\+\d/.test(txtV(el))) { pulados.add(el.dataset.pbid); return false; }      // refinado (+N): não vende no Ferreiro
            if (melhorQueEquipado(el.dataset.pbid, it)) return guardar(el, it, 'da sua classe e melhor que o equipado');
            const antes = todos('.char-inv-item[data-pbid]', p).length;
            clicar(el); await espera(450);
            const box = document.getElementById('cfmBox');
            if (visivel(box) && /vend/i.test(txtV(box))) { clicar(document.getElementById('cfmYes')); await espera(400); }
            if (todos('.char-inv-item[data-pbid]', p).length < antes || !document.contains(el)) { vendidos++; rel.vendas.ferreiro++; return true; }
            pulados.add(el.dataset.pbid); return false;
        });
        fecharServico();
        if (vendidos) evento(`Ferreiro: vendi ${vendidos} item(ns) ${perfilVendaAtual() === 'tiers' ? 'fora das regras do Valtor' : 'comum(ns)'}`);
        return r === 'chefe' ? -1 : vendidos;
    }
    async function anunciarNoValtor() {
        const p = await abrirServico('valtor');
        if (!p || !p.querySelector('.rmk-fita[data-rview="vender"]')) { fecharServico(); return 0; }
        clicar(p.querySelector('.rmk-htab[data-mtab="comprar"]')); await espera(500);
        clicar(p.querySelector('.rmk-fita[data-rview="vender"]')); await espera(1100);
        const banca = () => { const m = txtV(p).match(/Minha Banca \((\d+)\/(\d+)\)/); return m ? [+m[1], +m[2]] : [0, 20]; };
        try { await cuidarDaBanca(p); } catch (e) { if (e.name === 'ArcPausa') throw e; evento('Valtor: manutenção da banca parou · ' + e.message); }
        let anunciados = 0;
        let resultado = 'ok';
        // 3.38.1: primeiro os itens que a manutenção acabou de cancelar, para a vaga liberada não ir para outro item.
        const prioritarios = canceladosAgora.splice(0);
        const passadas = [], raridades = perfilVendaAtual() === 'tiers' ? ['LENDÁRIO', 'ÉPICO'] : ['LENDÁRIO', 'ÉPICO', 'RARO'];
        for (const rar of raridades) if (prioritarios.some((n) => n.endsWith(' ' + RAR_NOME[rar]))) passadas.push({ rar, so: prioritarios });
        for (const rar of raridades) passadas.push({ rar, so: null });
        for (const { rar, so } of passadas) {
            resultado = await percorrerMochila(p, async (el, it) => {
                if (!it.equip || it.rar !== rar || it.noSell || pulados.has(el.dataset.pbid)) return false;
                const destino = destinoVenda(it);
                if (destino === 'guardar') { pulados.add(el.dataset.pbid); return false; }
                if (destino !== 'leilao' || (so && !ehCancelado(so, it))) return false;
                if (ehExcecao(it)) { pulados.add(el.dataset.pbid); return false; }
                if (melhorQueEquipado(el.dataset.pbid, it)) return guardar(el, it, 'da sua classe e melhor que o equipado');
                const [n, max] = banca();
                if (n >= max) { evento(`Valtor: banca cheia (${n}/${max})`); return 'parar'; }
                clicar(el); await espera(1100);
                const f = p.querySelector('.rmk-form');
                if (!f || !f.querySelector('#btnMktSell')) { pulados.add(el.dataset.pbid); return false; }
                clicar(f.querySelector('[data-rmodo="venda"]')); await espera(250);
                // 2.13.0: o formulário abre em Denário. Só lê a média depois que Ouro estiver marcado e a
                // média tiver sido redesenhada. Antes a média em Denário virava preço em ouro (ex.: 94 com média 2.740).
                const mediaAntes = txtV(f.querySelector('.rmk-media'));
                const ouroBt = () => f.querySelector('[data-mcur="gold"]');
                clicar(ouroBt());
                let ouroOk = false;
                for (let i = 0; i < 12; i++) {
                    await espera(250);
                    if (ouroBt()?.classList.contains('is-on') && (i >= 3 || txtV(f.querySelector('.rmk-media')) !== mediaAntes)) { ouroOk = true; break; }
                }
                if (!ouroOk) { evento(`Valtor: não confirmei a moeda Ouro para ${it.nome}; pulei`); pulados.add(el.dataset.pbid); return false; }
                const media = numeroBR(txtV(f.querySelector('.rmk-media .rmk-preco')));
                let preco, como;
                if (media > 0 && !/Ninguém mais está vendendo/i.test(txtV(f))) {
                    preco = Math.max(1, Math.floor(media * (1 - cfg.descontoMercado / 100)));
                    como = `mercado ${Math.round(media)} −${cfg.descontoMercado}%`;
                } else { preco = precoTabela(it); como = 'tabela'; }
                // Trava de segurança: nunca anuncia abaixo de 30% da tabela da categoria.
                if (preco < precoTabela(it) * 0.3) { preco = precoTabela(it); como = 'tabela (média suspeita ' + Math.round(media) + ')'; }
                const inp = f.querySelector('input[type=number]');
                if (!inp) { pulados.add(el.dataset.pbid); return false; }
                await setValor(inp, preco, espera); await espera(300);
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
        // volta o filtro pra "Todos" e fecha
        const todosF = p.querySelector('.inv-filter[data-pbfilter=""]'); if (todosF) clicar(todosF);
        fecharServico();
        return resultado === 'chefe' ? -1 : anunciados;
    }
    // v2.2: antes de vender, manda o jogo "Equipar os melhores" (Mochila) — o que for melhor vai pro corpo e não é vendido
    // 3.44.0: abre/fecha so por clique fisico (botao Mochila e X da janela), sem ARC_RIV.abrir/fechar direto.
    async function equiparMelhores() {
        const ov = document.getElementById('rivOverlay');
        const aberta = () => !!(ov && visivel(ov));
        if (!aberta()) {
            const mochila = document.querySelector('.rtp-mochila');
            if (!mochila) return false;
            clicar(mochila);
            await espera(900);
        }
        if (!aberta()) return false;
        const b = todos('#rivOverlay .riv-act, #rivOverlay button').find((x) => visivel(x) && /Equipar os melhores/i.test(txtV(x)));
        if (b) {
            clicar(b); await espera(900);
            const box = document.getElementById('cfmBox');
            if (visivel(box) && /equip/i.test(txtV(box))) { clicar(document.getElementById('cfmYes')); await espera(600); }
        }
        // Fecha sempre depois de usar (inclusive se a janela tinha ficado aberta de outra rotina).
        if (aberta()) {
            const x = todos('#rivOverlay .riv-x, #rivOverlay .riv-fechar').find(visivel) ||
                todos('#rivOverlay button').find((e) => visivel(e) && /^(?:✕|×|x|fechar)$/i.test(txtV(e)));
            if (x) clicar(x);
            await espera(400);
        }
        // Último recurso visual: se ainda estiver aberta, tenta o X do título do painel.
        if (aberta()) {
            for (const x of todos('#rivOverlay .riv-x').filter(visivel)) { clicar(x); await espera(350); }
        }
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
            if (cfg.vendaFerreiro && !chefeChamando()) { status(perfilVendaAtual() === 'tiers' ? 'vendendo: restante no Ferreiro' : 'vendendo: comuns no Ferreiro'); await venderNoFerreiro(); }
            if (baseNasceu !== null && ultimoNasceu() !== baseNasceu) { evento('chefe nasceu: parei as vendas'); ultimo['busca'] = 0; }
            if (guardados.length) evento(`guardei ${guardados.length} item(ns) da sua classe melhores que o equipado: ${guardados.slice(0, 3).join(', ')}${guardados.length > 3 ? '…' : ''}`);
            salvarRel();
        } catch (e) { console.error('[ARC bot] vendas', e); evento('vendas: ' + e.message); fecharServico(); }
        finally { comprando = false; baseNasceu = null; }
    }

    // ===================== v2.8: CAPTCHA (verificação humana) =====================
    // Quando o jogo pede "Confirme que é você", o bot PAUSA tudo, mostra a faixa no painel, muda o título
    // da aba e avisa no celular a cada 30s até você resolver. Depois volta sozinho.
    // Correções da v2.8: o texto tem "é" ("Confirme que é você"), o título pode estar em qualquer tag
    // (h2, p, span...) ou quebrado em pedaços, e a busca sobe na página até achar imagem + campo juntos.
    const CAP_TITULO = /Confirme que (é |e )?voc[eê]/i;
    const CAP_INSTR = /digite os n[uú]meros/i;
    let captchaDesde = 0;

    function acharJanelaCaptcha() {
        const docs = [document];
        for (const f of document.querySelectorAll('iframe')) { try { if (f.contentDocument) docs.push(f.contentDocument); } catch (e) {} }
        for (const d of docs) {
            // 3.38.0: o texto de qualquer elemento é um trecho do texto da página. Se a página inteira não tem as
            // frases do captcha, nenhum elemento tem, e a varredura elemento por elemento (pesada) é pulada.
            const tudo = (d.body?.textContent || '').replace(/\s+/g, ' ');
            if (!CAP_TITULO.test(tudo) && !CAP_INSTR.test(tudo)) continue;
            for (const e of d.querySelectorAll('body *')) {
                if (e.children.length > 3) continue;
                const tx = (e.textContent || '').replace(/\s+/g, ' ');
                if (tx.length > 120 || !(CAP_TITULO.test(tx) || CAP_INSTR.test(tx))) continue;
                if (painel.contains(e) || ehChat(e)) continue;
                if (!visivel(e)) continue;
                // sobe até achar um bloco que tenha a imagem E o campo de digitar
                for (let jan = e; jan && jan !== d.body; jan = jan.parentElement) {
                    const img = jan.querySelector('img, canvas');
                    const inp = jan.querySelector('input:not([type=hidden]):not([type=checkbox]):not([type=radio])');
                    if (img && inp && visivel(inp)) return { jan, img, inp, doc: d };
                }
            }
        }
        return null;
    }

    function bannerCaptcha(on) {
        const b = $('vtbox-cap');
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
        // busca pesada: no máximo 1x por segundo (sem captcha) ou a cada 1,5s (com captcha na tela)
        if (!pode('cap-busca', captchaDesde ? 1500 : 1000)) return !!captchaDesde;
        const c = acharJanelaCaptcha();
        if (!c) {
            if (captchaDesde) {
                captchaDesde = 0;
                bannerCaptcha(false);
                evento('captcha resolvido: voltando ao normal');
            }
            return false;
        }
        const agora = Date.now();
        if (!captchaDesde) {
            captchaDesde = agora;
            evento('CAPTCHA na tela: bot pausado');
            bannerCaptcha(true);
        }
        // v2.8.6: sem aviso no celular quando o captcha pausa o bot (só o evento no painel)
        return true;
    }

    // ===================== LAÇO PRINCIPAL =====================
    let entradas = 0;          // contador de entradas pedidas (conferido pelos testes)
    let ultimoEvento = '';     // v1.6.1: último evento (o painel mostra a lista)
    // Modos em que a Caçada fica sempre ligada (a chave do painel aparece travada).
    function cacadaObrigatoria() {
        const modo = RT?.atividadeAtual();
        return !(RT && ['dungeon', 'pesca', 'mineracao', 'pepita', 'upar', 'evento', 'pocoes', 'chefesXP', 'chefesMineracao', 'chefesPesca', 'sobrevivencia'].includes(modo));
    }
    function garantirCacadaSempreQuePossivel() {
        if (cfg.ligado && cacadaObrigatoria() && !cfg.cacada) { cfg.cacada = true; salvar(); try { desenharFuncoes(); } catch (_) {} }
    }
    function tick() {
        try { if (pode('ler-chat', 1000)) lerChat(); } catch (e) {}
        if (!cfg.ligado) return;
        confirmarEntradaBaixaVida();
        const sobrevivencia = RT?.atividadeAtual() === 'sobrevivencia';
        if (!sobrevivencia) garantirCacadaSempreQuePossivel();
        try { if (conferirCaptcha()) { status('CAPTCHA na tela: aguardando você'); return; } } catch (e) { console.error('[ARC bot] captcha', e); }
        if (sobrevivencia) {
            if (checarServicos()) return;
            if (pode('status-vida', 500)) {
                const valores = ['rpv-hp', 'rpv-mp', 'rpv-st'].map(porcentagem);
                const [hp, mp, st] = valores.map(v => Number.isFinite(v) ? Math.round(v) + '%' : '—');
                status(!cfg.usarPocoes ? 'Ative Tomar poções em Funções' :
                    'Vida ' + hp + ' · Mana ' + mp + ' · Resistência ' + st);
            }
            return;
        }
        fecharPopups();
        if (RT && modoGlobal() && !RT.prepararModo()) return;
        // 3.43.61: modos combinados (Chefes + Upar/Mineração/Pescaria/Dungeon) também retomam a Caçada
        // na tela "Você caiu!"; antes só upar/globais/mapa clicavam em "Caçar de novo" e o bot ficava parado.
        if (cfg.cacada && !comprando && (!RT || ['upar', 'globais', 'mapa', 'chefesXP', 'chefesMineracao', 'chefesPesca', 'chefesDungeon'].includes(RT.atividadeAtual())) &&
            resultadoCac() && manutencaoPermitida() && !RT?.emEncontro() && pode('retomar-ondas', 12000)) rodarCacada();
        // Também cuida do HP no sorteio, na espera e durante as tarefas assíncronas.
        try { vigiarVida(); } catch (e) { console.error('[ARC bot] poções', e); }
        if (!modoGlobal()) return;
        if (comprando) return;
        try {
            // v2.5: com a Caçada ligada, ao entrar no chefe o jogo pergunta "Pausar caçada e enfrentar?". Confirma
            // (a Caçada volta sozinha depois da luta). Antes o bot ficava parado nessa pergunta.
            { const box = document.getElementById('cfmBox');
              if (visivel(box) && /Pausar caçada e enfrentar|caçada será pausada/i.test(txtV(box))) { clicar(document.getElementById('cfmYes')); status('entrando (pausei a Caçada)'); return; } }
            // 3.43.35: no Chefes + Upar quem cuida da evolução é o laço do Upar (com ocupado=true).
            if ((!RT || RT.atividadeAtual?.() === 'globais') && checarEvolucaoTier()) return;
            if (pode('vigia', 5000)) { conferirConexao(); conferirTravamento(); }
            if (pode('mochila', 30000)) conferirMochila();
            if (sorteioAberto()) { campoXP()?.interromper(); status('sorteio em andamento: aguardando'); return; }
            if (concluirProgressaoCampo()) return;
            if (naArena()) {
                campoXP()?.interromper();
                entradaXPAte = 0;
                acompanharLuta();
                fecharJanelaChefe();
                garantirAutomatico();
                // O ciclo de habilidades é independente da navegação.
                status('lutando');
                return;
            }
            fecharLuta();                      // saiu da arena: guarda o resultado no relatório
            autoLigadoNestaArena = false;      // saiu da arena: na próxima entrada liga de novo
            if (['chefesXP', 'chefesMineracao', 'evento'].includes(RT?.atividadeAtual()) || (RT?.atividadeAtual() === 'chefesPesca' && campoXP())) {
                if (!cfg.entrarChefes) { campoXP()?.interromper(); if (checarServicos()) return; status('entrada em chefes desligada · ative em Funções'); return; }
                if (manutencaoMista()) return;
                // 3.43.61: no Chefes + Upar a Caçada também é mantida ligada (inicia se parada e sobe de dificuldade).
                if (RT?.atividadeAtual() === 'chefesXP' && cfg.cacada && !resultadoCac() && pode('cacada', 60000)) { rodarCacada(); return; }
                procurarChefe();
                return;
            }
            if (cfg.ovos && pode('ovos', 300000)) { rodarOvos(); return; }
            if (cacadaHabilitada() && !resultadoCac() && pode('cacada', 60000)) { rodarCacada(); return; }
            if (!cfg.entrarChefes) {
                if (checarCompraPocoes()) return;
                status('entrada em chefes desligada');
                if ((cfg.vendaLeilao || cfg.vendaFerreiro) && pode('vendas', Math.max(3, +cfg.vendaIntervalo || 10) * 60000)) rodarVendas();
                return;
            }
            procurarChefe();
        } catch (e) {
            status('erro: ' + e.message);
            console.error('[ARC bot]', e);
        }
    }
    function vigiarSkillsGlobais() {
        if (RT?.atividadeAtual() === 'evento' || !cfg.ligado || !cfg.usarSkills || captchaDesde || comprando) return;
        if (RT && (!modoGlobal() || RT.core.buildAtiva() !== RT.buildNecessaria())) return;
        if (naArena() && !sorteioAberto()) usarHabilidades();
    }
    setInterval(vigiarSkillsGlobais, SKILL_GAP_MS);

    // O temporizador também cobre a troca de HUD e o fim da recarga sem mudança nas barras.
    let alvosVida = [];
    const observarVida = typeof MutationObserver === 'function' && RT
        ? new MutationObserver(() => vigiarVida()) : null;
    function sincronizarBarras(ativo) {
        if (!observarVida) return;
        const alvos = ativo ? ['.rpv-hp', '.rpv-mp', '.rpv-st'].map(sel =>
            document.querySelector(sel)?.firstElementChild) : [];
        if (alvos.length === alvosVida.length && alvos.every((el, i) => el === alvosVida[i])) return;
        observarVida.disconnect();
        alvosVida = alvos;
        for (const el of alvos) if (el) observarVida.observe(el, { attributeFilter: ['style'] });
    }
    function vigiarVida() {
        const usar = RT?.atividadeAtual() !== 'evento' && (cfg.usarPocoes || RT?.atividadeAtual() === 'chefesXP');
        sincronizarBarras(cfg.ligado && usar && !captchaDesde &&
            ['upar', 'sobrevivencia', 'chefesXP'].includes(RT?.atividadeAtual()));
        if (!cfg.ligado || !usar || captchaDesde) return;
        // A dungeon pode ler a vida diretamente no iframe; os demais usam a barra do HUD.
        if (RT?.atividadeAtual() === 'dungeon' && RT.motores.dungeon?.vida) RT.motores.dungeon.vida();
        else usarPocoes();
    }
    setInterval(vigiarVida, VIDA_MS);
    setInterval(tick, TICK_MS);

    // ===================== PAINEL (v2.0) =====================
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const hora = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const num = (n) => Number(n || 0).toLocaleString('pt-BR');
    const estilo = document.createElement('style');
    estilo.textContent = `
      #vtbox [hidden]{display:none!important}
#vtbox{position:fixed;left:12px;bottom:12px;z-index:2147483647;width:340px;font:12px/1.45 "Segoe UI",Roboto,Arial,sans-serif;color:#e9e4d8;
 background:linear-gradient(180deg,rgba(28,26,34,.97),rgba(17,16,22,.97));border:1px solid rgba(214,174,90,.45);border-radius:14px;
 box-shadow:0 10px 30px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.04);user-select:none;overflow:hidden}
#vtbox *{box-sizing:border-box}
#vtbox .cab{display:flex;align-items:center;gap:8px;padding:10px 12px;cursor:move;background:linear-gradient(90deg,rgba(214,174,90,.18),transparent)}
#vtbox .logo{width:26px;height:26px;border-radius:8px;display:grid;place-items:center;background:#2a2418;border:1px solid rgba(214,174,90,.5);font-size:14px}
#vtbox .tit{font-weight:700;color:#f1d48b;letter-spacing:.2px}#vtbox .ver{font-size:10px;opacity:.5;margin-left:2px}
#vtbox .sp{flex:1}
#vtbox .ib{all:unset;cursor:pointer;width:24px;height:24px;display:grid;place-items:center;border-radius:7px;color:#cfc7b4;font-size:13px}
#vtbox .ib:hover{background:rgba(255,255,255,.08)}
#vtbox .mestre{all:unset;cursor:pointer;font-weight:700;font-size:11px;padding:4px 10px;border-radius:999px;letter-spacing:.4px}
#vtbox .mestre.on{background:#1f7a3f;color:#fff;box-shadow:0 0 0 1px #2fa35a inset}
#vtbox .mestre.off{background:#5a2323;color:#ffd9d9;box-shadow:0 0 0 1px #8a3434 inset}
#vtbox .corpo{padding:0 12px 12px}
#vtbox .cap{display:none;align-items:center;gap:6px;padding:7px 10px;margin-bottom:8px;border-radius:10px;background:rgba(255,107,90,.18);border:1px solid rgba(255,107,90,.55);color:#ffd9d3;font-weight:600;font-size:11px}
#vtbox .cap.on{display:flex}
#vtbox .st{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.04);margin-bottom:8px}
#vtbox .dot{width:8px;height:8px;border-radius:50%;flex:none;background:#777}
#vtbox .dot.luta{background:#ff6b5a;box-shadow:0 0 8px #ff6b5a}#vtbox .dot.ok{background:#4cd07d;box-shadow:0 0 8px #4cd07d}#vtbox .dot.job{background:#f2c14e;box-shadow:0 0 8px #f2c14e}
#vtbox .st b{font-weight:600}
#vtbox .cards{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px}
#vtbox .card{background:rgba(255,255,255,.04);border-radius:10px;padding:6px 4px;text-align:center}
#vtbox .card b{display:block;font-size:15px;color:#f1d48b}#vtbox .card i{font-style:normal;font-size:10px;opacity:.6}
#vtbox .abas{display:flex;gap:4px;margin-bottom:8px;background:rgba(255,255,255,.04);padding:3px;border-radius:10px}
#vtbox .aba{all:unset;flex:1;text-align:center;cursor:pointer;padding:5px 0;border-radius:8px;font-size:11px;opacity:.7}
#vtbox .aba.on{background:rgba(214,174,90,.22);opacity:1;color:#f6e2ad}
#vtbox .pag{display:none;max-height:300px;overflow:auto;padding-right:2px}#vtbox .pag.on{display:block}
#vtbox .lin{display:flex;justify-content:space-between;gap:8px;padding:5px 2px;border-bottom:1px solid rgba(255,255,255,.05)}
#vtbox .lin span:first-child{opacity:.6}
#vtbox .tg[aria-disabled="true"]{opacity:.65;cursor:not-allowed}
#vtbox .tg{display:flex;align-items:center;justify-content:space-between;padding:6px 2px;border-bottom:1px solid rgba(255,255,255,.05);cursor:pointer}
#vtbox .tg small{display:block;opacity:.5;font-size:10px}
#vtbox .sw{width:34px;height:18px;border-radius:999px;background:#3a3742;position:relative;flex:none;transition:.15s}
#vtbox .sw:after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#bbb;transition:.15s}
#vtbox .sw.on{background:#2e8b57}#vtbox .sw.on:after{left:18px;background:#fff}
#vtbox .fld{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 2px}
#vtbox .fld span{opacity:.7}
#vtbox input,#vtbox select{background:#23212b;border:1px solid #3d3a47;color:#eee;border-radius:7px;padding:3px 6px;font:inherit;width:110px}
#vtbox input:focus,#vtbox select:focus{outline:1px solid #d6ae5a}
#vtbox .sec{margin:8px 0 4px;font-size:10px;letter-spacing:.8px;text-transform:uppercase;color:#d6ae5a;opacity:.85}
#vtbox .bt{all:unset;cursor:pointer;padding:5px 10px;border-radius:8px;background:rgba(214,174,90,.2);color:#f6e2ad;font-size:11px;text-align:center}
#vtbox .bt:hover{background:rgba(214,174,90,.32)}#vtbox .bt.sec{background:rgba(255,255,255,.07);color:#ddd}
#vtbox .exc{display:flex;align-items:center;justify-content:space-between;padding:4px 8px;margin:3px 0;border-radius:8px;background:rgba(255,255,255,.05)}
#vtbox .exc .x{all:unset;cursor:pointer;opacity:.6;padding:0 4px}#vtbox .exc .x:hover{opacity:1;color:#ff8a80}
#vtbox .add{display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:4px;margin-top:6px}#vtbox .add select{width:100%}
#vtbox .log div{padding:3px 2px;border-bottom:1px solid rgba(255,255,255,.04);font-size:11px}#vtbox .log em{font-style:normal;opacity:.45;margin-right:6px}
#vtbox table{width:100%;border-collapse:collapse;font-size:11px}#vtbox td{padding:3px 2px;border-bottom:1px solid rgba(255,255,255,.04)}
#vtbox.min .corpo{display:none}#vtbox.min{width:auto}
#vtbox ::-webkit-scrollbar{width:6px}#vtbox ::-webkit-scrollbar-thumb{background:#3d3a47;border-radius:3px}`;
    estilo.textContent += `
#vtbox:not(.min){width:min(398px,calc(100vw - 16px));max-height:calc(100vh - 16px);display:flex;flex-direction:column}
#vtbox{background:#0e1623;color:#deebf6;border:1px solid #304358;border-radius:15px;box-shadow:0 16px 54px #02071185;font:12px/1.45 "Segoe UI",sans-serif;font-variant-numeric:tabular-nums}
#vtbox .cab{padding:12px 14px;background:linear-gradient(110deg,#193146,#111b2b);border-bottom:1px solid #304358}
#vtbox .cab .logo{background:#203e4c;color:#6eead4;border:1px solid #34616c}
#vtbox .tit{font-size:14px;color:#f1f7ff}#vtbox .ver{color:#a3b9cf;opacity:1}
#vtbox .mestre.on{color:#07261f;background:#62dfbc;box-shadow:none}#vtbox .mestre.off{color:#ffd2a2;background:#492d22;box-shadow:none}
#vtbox:not(.min) .corpo{display:flex;flex-direction:column}#vtbox .corpo>*{flex-shrink:0}#vtbox .corpo>.pag{order:1}#vtbox .corpo{padding:10px 12px 12px;overflow:auto;overscroll-behavior:contain}
#vtbox .st{background:#172537;color:#e2edf9;margin:0;padding:9px 10px;border-radius:9px 9px 0 0}
#vtbox .arc-context{background:#172537;border-radius:0 0 9px 9px;padding:0 10px 10px;margin-bottom:9px;color:#a7bed6;font-size:11.5px}
#vtbox .arc-context strong{color:#71dfcc;font-weight:600}
#vtbox .cards .card{background:#131f30;border:1px solid #24364b;border-radius:8px}
#vtbox .cards .card b{color:#edf6ff;font-size:16px}#vtbox .cards .card i{color:#afc1d5;opacity:1}
#vtbox .corpo .abas{display:grid;grid-template-columns:repeat(4,1fr);padding:3px;gap:3px;background:#09111e;border-radius:10px}
#vtbox .corpo .abas .aba{font:600 11.5px "Segoe UI";padding:7px 1px;color:#adc0d5;opacity:1;border-radius:7px}
#vtbox .corpo .abas .aba:hover,#vtbox .bt:hover{background:#263a51;color:white}
#vtbox .corpo .abas .aba.on{background:#1d4549;color:#82f4d9}
#vtbox .corpo .pag{max-height:min(47vh,430px);overscroll-behavior:contain}
#vtbox .sec{color:#79e1d1;font-weight:600;opacity:1;margin:12px 0 6px}
#vtbox .bt{background:#203a53;color:#daedff;padding:6px 10px}
#vtbox input,#vtbox select{background:#0a1220;color:#e0ebfa;border:1px solid #334a63;padding:5px 6px;color-scheme:dark}
#vtbox :is(input,select,button):focus-visible{outline:2px solid #70dec9}
#vtbox .arc-tools{display:flex;gap:6px;margin:6px 0;align-items:center}
#vtbox .arc-tools input{flex:1;min-width:60px;width:auto;user-select:text}
#vtbox .arc-tools select{width:98px}
#vtbox #arc-count{color:#9fb6cc;font-size:11px}
#vtbox #vtbox-log{user-select:text;max-height:265px;overflow:auto;overscroll-behavior:contain}
#vtbox #vtbox-log div{display:grid;grid-template-columns:56px 62px 1fr;align-items:start;gap:6px;padding:8px 1px;border-bottom:1px solid #233248;font-size:11.5px;overflow-wrap:anywhere}
#vtbox #vtbox-log time{font:10.5px/1.65 Consolas,monospace;color:#a3bbd1}
#vtbox #vtbox-log b{font-size:10px;text-align:center;padding:2px 0;border-radius:5px;background:#21334a;color:#afcfee}
#vtbox #vtbox-log [data-cat="Alerta"]{color:#ffba9d;background:#462a2a}
#vtbox #vtbox-log [data-cat="Spot"]{color:#76ebce;background:#173935}
#vtbox #vtbox-log [data-cat="Caçada"]{color:#c9b7ff;background:#31294b}
#vtbox #vtbox-log [data-cat="Loot"]{color:#ffd58c;background:#422f1b}
#vtbox ::-webkit-scrollbar-thumb{background:#39516b}
@media(max-width:380px){#vtbox .corpo .abas{grid-template-columns:repeat(3,1fr)}#vtbox .corpo{padding:7px}}
/* 3.43.49: shell profissional — lateral fixa + área de trabalho */
#vtbox{background:#0f1722;border:1px solid #27384b;border-radius:18px;box-shadow:0 24px 64px rgba(0,0,0,.62),0 0 0 1px rgba(255,255,255,.03) inset;font:12px/1.45 "Inter","Segoe UI",sans-serif;color:#e7eef6}
#vtbox:not(.min){width:min(920px,calc(100vw - 16px));max-height:calc(100vh - 16px);display:flex;flex-direction:row}
#vtbox .side{width:236px;flex:0 0 236px;background:linear-gradient(180deg,#0a1018,#0d1520);border-right:1px solid #223247;display:flex;flex-direction:column;min-width:0}
#vtbox .cab{display:flex;align-items:center;gap:9px;padding:14px 12px 12px;background:transparent;border-bottom:1px solid #1d2b3c;cursor:move}
#vtbox .cab .logo{width:30px;height:30px;border-radius:10px;background:linear-gradient(135deg,#c47a16,#f0c470);color:#1b1407;border:0;font-weight:800;font-size:15px;box-shadow:0 4px 12px rgba(196,122,22,.35)}
#vtbox .cab-t{display:flex;flex-direction:column;line-height:1.15;min-width:0}
#vtbox .tit{font:700 13px/1.15 "Inter","Segoe UI",sans-serif;color:#f1f6fc;letter-spacing:.2px}
#vtbox .ver{font:500 9.5px/1.2 "Inter","Segoe UI",sans-serif;color:#7f93aa;opacity:1;margin:0}
#vtbox .mestre{font:700 10px/1 "Inter","Segoe UI",sans-serif;padding:5px 9px;border-radius:999px;letter-spacing:.5px}
#vtbox .mestre.on{background:#1e8f63;color:#03130d;box-shadow:0 0 0 1px #2fbd84 inset}
#vtbox .mestre.off{background:#3a2620;color:#ffb98f;box-shadow:0 0 0 1px #6a3d2c inset}
#vtbox .ib{width:22px;height:22px;color:#7f93aa;font-size:13px}
#vtbox .side-scroll{display:flex;flex-direction:column;gap:6px;padding:10px 9px 12px;overflow:auto;flex:1;min-height:0;scrollbar-width:thin}
#vtbox .side-label{font:600 9px/1 "Inter","Segoe UI",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#5e7288;padding:4px 4px 0}
#vtbox .st{display:flex;align-items:flex-start;gap:9px;padding:10px;border-radius:12px;background:#111d2b;border:1px solid #22354a;margin:0;box-shadow:0 6px 16px rgba(0,0,0,.18)}
#vtbox .st-txt{min-width:0;flex:1}
#vtbox .st b{display:block;font:600 11.5px/1.35 "Inter","Segoe UI",sans-serif;color:#e8f1fb;overflow-wrap:anywhere}
#vtbox .arc-context{background:transparent;border:0;padding:4px 0 0;margin:0;font-size:10.5px;line-height:1.4;color:#8ea4ba}
#vtbox .arc-context strong{color:#e0a84a;font-weight:600;display:block;margin-bottom:2px}
#vtbox .st .dot{width:8px;height:8px;margin-top:4px}
#vtbox .cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
#vtbox .cards .card{background:#111d2b;border:1px solid #22354a;border-radius:10px;padding:8px 6px;text-align:left}
#vtbox .cards .card b{display:block;font:700 15px/1.1 "Inter","Segoe UI",sans-serif;color:#f0f6fc;font-variant-numeric:tabular-nums}
#vtbox .cards .card i{font-style:normal;font-size:9.5px;letter-spacing:.04em;text-transform:uppercase;color:#71879e}
#vtbox .corpo .abas,#vtbox .abas{display:flex;flex-direction:column;gap:3px;margin:0;padding:0;background:transparent;flex-wrap:nowrap!important}
#vtbox .abas .aba{all:unset;box-sizing:border-box;flex:0 0 auto!important;display:flex;align-items:center;gap:7px;cursor:pointer;padding:9px 10px;border-radius:9px;font:600 11.5px/1.2 "Inter","Segoe UI",sans-serif;color:#9db0c4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border:1px solid transparent}
#vtbox .abas .aba::before{content:"";width:5px;height:5px;border-radius:50%;background:#3d536b;flex:none}
#vtbox .abas .aba:hover{background:#142235;color:#e8f1f9}
#vtbox .abas .aba.on{background:linear-gradient(90deg,#2a2314,#1c2331);color:#f4d391;border-color:#4a3a1d;box-shadow:inset 2px 0 0 #e0a84a}
#vtbox .abas .aba.on::before{background:#e0a84a;box-shadow:0 0 8px #e0a84a}
#vtbox:not(.min) .corpo{display:flex;flex-direction:column;gap:10px;flex:1;min-width:0;padding:14px 16px 14px;overflow:auto;overscroll-behavior:contain;background:radial-gradient(circle at 85% -10%,rgba(196,122,22,.08),transparent 45%),#0f1722}
#vtbox .topbar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:10px;border-bottom:1px solid #1e2d3f;flex-wrap:wrap}
#vtbox .tb-left{display:flex;flex-direction:column;gap:2px;min-width:0}
#vtbox .tb-eyebrow{font:600 9px/1 "Inter","Segoe UI",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6d8299}
#vtbox .tb-left b{font:700 17px/1.2 "Inter","Segoe UI",sans-serif;color:#f2f7fd;letter-spacing:-.01em}
#vtbox .tb-right{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
#vtbox .tb-chip{font:600 10px/1 "Inter","Segoe UI",sans-serif;color:#9db0c4;background:#111d2b;border:1px solid #22354a;border-radius:999px;padding:5px 9px;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#vtbox .cap{border-radius:10px;margin:0}
#vtbox .corpo>.pag{display:none;max-height:min(54vh,500px);overflow:auto;padding:2px 4px 2px 2px;overscroll-behavior:contain;min-width:0}
#vtbox .corpo>.pag.on{display:block}
#vtbox .sec{color:#e0a84a;font:600 10px/1.2 "Inter","Segoe UI",sans-serif;letter-spacing:.11em;text-transform:uppercase;margin:14px 0 6px}
#vtbox .sec:first-child{margin-top:2px}
#vtbox .lin{display:flex;justify-content:space-between;gap:10px;padding:8px 9px;border:0;border-bottom:1px solid #1c2a3b;border-radius:0;font-size:11.5px}
#vtbox .lin:nth-of-type(even){background:#0d1520}
#vtbox .tg{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 9px;border:0;border-bottom:1px solid #1c2a3b;cursor:pointer}
#vtbox .tg:hover{background:#0d1520}
#vtbox .tg small{display:block;color:#7d92a8;font-size:10px;margin-top:1px}
#vtbox .sw{width:34px;height:19px;border-radius:999px;background:#2c3d52;flex:none;position:relative;transition:.15s}
#vtbox .sw:after{content:"";position:absolute;top:3px;left:3px;width:13px;height:13px;border-radius:50%;background:#8ba0b6;transition:.15s}
#vtbox .sw.on{background:#1e8f63}#vtbox .sw.on:after{left:18px;background:#fff}
#vtbox .bt{all:unset;box-sizing:border-box;cursor:pointer;padding:8px 12px;border-radius:9px;background:#182738;color:#e4eef8;border:1px solid #2a3e53;font:600 11.5px/1.1 "Inter","Segoe UI",sans-serif;text-align:center;transition:.12s}
#vtbox .bt:hover{background:#21364b;color:#fff;border-color:#3a536d}
#vtbox .bt.sec{background:#111d2b;color:#b8c8da}
#vtbox .bt#arc-modo-aplicar{background:linear-gradient(180deg,#e0a84a,#c47a16);border-color:#c47a16;color:#1b1407}
#vtbox .bt#arc-modo-aplicar:hover{filter:brightness(1.08)}
#vtbox .fld{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 9px;font-size:11.5px}
#vtbox .fld span{color:#a6b8c9}
#vtbox input,#vtbox select{background:#0b131e;border:1px solid #293c51;border-radius:8px;padding:5px 7px;color:#e4eef8;font:inherit;width:120px}
#vtbox input[type=checkbox],#vtbox input[type=radio]{width:auto}
#vtbox :is(input,select,button):focus-visible{outline:2px solid #e0a84a;outline-offset:1px}
#vtbox .arc-tools{display:flex;gap:6px;margin:8px 0;align-items:center}
#vtbox .arc-tools input{flex:1;min-width:60px;width:auto;user-select:text}
#vtbox .arc-tools select{width:104px}
#vtbox #arc-count{color:#8ea4ba;font-size:10.5px}
#vtbox #vtbox-log{max-height:250px;overflow:auto;overscroll-behavior:contain;background:#0a1119;border:1px solid #1c2a3b;border-radius:11px;padding:4px 8px}
#vtbox #vtbox-log div{display:grid;grid-template-columns:52px 56px 1fr;align-items:start;gap:6px;padding:7px 1px;border-bottom:1px solid #162230;font-size:11px;overflow-wrap:anywhere}
#vtbox #vtbox-log time{font:10px/1.6 Consolas,monospace;color:#7d93a9}
#vtbox #vtbox-log b{font-size:9px;text-align:center;padding:2px 0;border-radius:5px;background:#1b2b3d;color:#a9c7e6}
#vtbox #vtbox-log [data-cat="Alerta"]{color:#ffba9d;background:#402626}
#vtbox #vtbox-log [data-cat="Spot"]{color:#76ebce;background:#143532}
#vtbox #vtbox-log [data-cat="Caçada"]{color:#c9b7ff;background:#2a2442}
#vtbox #vtbox-log [data-cat="Loot"]{color:#ffd58c;background:#3a2a18}
#vtbox .exc{display:flex;align-items:center;justify-content:space-between;padding:5px 8px;margin:4px 0;border-radius:8px;background:#111d2b;border:1px solid #22354a}
#vtbox .add{display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:5px;margin-top:6px}
#vtbox .add select{width:100%}
#vtbox.min .corpo,#vtbox.min .side-scroll{display:none}
#vtbox.min{width:auto;display:flex!important}
#vtbox.min .side{width:auto;flex:0 0 auto;border-right:0;background:transparent;flex-direction:row;align-items:center}
#vtbox.min .cab{border-bottom:0;padding:8px 10px}
#vtbox ::-webkit-scrollbar{width:6px;height:6px}#vtbox ::-webkit-scrollbar-thumb{background:#31465e;border-radius:4px}
@media(max-width:680px){
 #vtbox:not(.min){flex-direction:column}
 #vtbox .side{width:100%;flex:0 0 auto;border-right:0;border-bottom:1px solid #223247}
 #vtbox .side-scroll{max-height:190px}
 #vtbox .cards{grid-template-columns:repeat(4,minmax(0,1fr))}
 #vtbox .corpo .abas,#vtbox .abas{flex-direction:row;flex-wrap:wrap!important}
 #vtbox .abas .aba{flex:1 1 auto!important;padding:7px 9px}
 #vtbox:not(.min) .corpo>.pag{max-height:min(46vh,420px)}
}
/* 3.43.50: leitura confortável (mais espaço, texto maior, sem cortar linhas) */
#vtbox .tit{white-space:nowrap;font-size:14px}
#vtbox .cab{padding:14px 12px 12px;gap:7px}
#vtbox .side-scroll{padding:12px 11px 14px;gap:8px}
#vtbox .side-label{font-size:9.5px;padding:6px 4px 0}
#vtbox .st{padding:12px 11px}
#vtbox .st b{font:600 12.5px/1.5 "Inter","Segoe UI",sans-serif}
#vtbox .arc-context{font-size:11.5px;line-height:1.5}
#vtbox .cards .card{padding:10px 8px}
#vtbox .cards .card b{font-size:17px}
#vtbox .cards .card i{font-size:9.5px}
#vtbox .abas .aba{padding:10px 12px;font:600 12px/1.25 "Inter","Segoe UI",sans-serif}
#vtbox:not(.min) .corpo{gap:12px;padding:18px 20px 18px}
#vtbox .tb-left b{font-size:19px}
#vtbox .tb-eyebrow{font-size:9.5px}
#vtbox .tb-chip{font-size:10.5px;padding:6px 10px;max-width:280px}
#vtbox .corpo>.pag{max-height:min(66vh,620px);padding:4px 8px 4px 2px}
#vtbox .lin{padding:10px 10px;font-size:12.5px;line-height:1.5}
#vtbox .tg{padding:11px 10px;font-size:12.5px;line-height:1.45;align-items:flex-start}
#vtbox .tg small{font-size:11px;line-height:1.45;margin-top:3px}
#vtbox .sec{font-size:10.5px;margin:18px 0 8px}
#vtbox .fld{padding:8px 10px;font-size:12.5px;gap:14px}
#vtbox input,#vtbox select{width:150px;padding:7px 9px;font-size:12px;line-height:1.4}
#vtbox .bt{padding:9px 14px;font-size:12px}
#vtbox .corpo p{font-size:12px;line-height:1.55;margin:7px 0;color:#a9bdd0}
#vtbox .corpo label.lin{line-height:1.5;gap:12px}
#vtbox #vtbox-log div{font-size:11.5px;line-height:1.55;padding:9px 2px;grid-template-columns:56px 60px 1fr}
#vtbox #vtbox-log{max-height:300px;padding:6px 10px}
#vtbox .add select{font-size:11.5px;padding:6px}
/* Minimizado: só o ícone */
#vtbox.min .cab-t,#vtbox.min .mestre,#vtbox.min .ib,#vtbox.min .sp{display:none!important}
#vtbox.min .side{width:auto;flex:0 0 auto}
#vtbox.min .cab{padding:8px;border:0}
#vtbox.min .logo{width:34px;height:34px;border-radius:11px;cursor:pointer}
/* 3.43.50: no Bot Completo (classe arc-ui do painel unificado) valer a largura/leitura novas */
#vtbox.arc-ui:not(.min){width:min(920px,calc(100vw - 16px))!important;max-height:calc(100vh - 16px)!important}
#vtbox.arc-ui .side{width:236px!important;flex:0 0 236px!important}
#vtbox.arc-ui .corpo{gap:12px!important;padding:18px 20px!important}
#vtbox.arc-ui .corpo>.pag{max-height:min(64vh,600px)!important}
#vtbox.arc-ui .tg{padding:11px 10px;font-size:12.5px;line-height:1.45}
#vtbox.arc-ui .tg small{font-size:11px;line-height:1.45}
#vtbox.arc-ui .lin,#vtbox.arc-ui .fld{font-size:12.5px;padding:9px 10px;line-height:1.5}
#vtbox.arc-ui input,#vtbox.arc-ui select{width:150px;font-size:12px;padding:7px 9px}
#vtbox.arc-ui .bt{font-size:12px;padding:9px 14px}
#vtbox.arc-ui .abas .aba{font-size:12px;padding:10px 12px}
#vtbox.arc-ui .corpo p{font-size:12px;line-height:1.55}
#vtbox.arc-ui .sec{font-size:10.5px}
#vtbox.arc-ui:not(.min) .corpo #arc-modos select{width:67%;min-width:0;font-size:12px;padding:7px 9px}
#vtbox.arc-ui.min .side{width:auto;flex:0 0 auto}
#vtbox.arc-ui.min .cab{padding:0;border:0}
/* 3.43.53: botão ligado/desligado só como switch (sem texto) */
#vtbox .mestre{box-sizing:border-box;position:relative;width:40px;height:22px;min-width:40px;padding:0!important;border-radius:999px;font-size:0!important;line-height:0;color:transparent!important;background:#2c3d52!important;box-shadow:inset 0 0 0 1px #465a70!important;cursor:pointer;transition:.15s;overflow:hidden}
#vtbox .mestre::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#9db0c4;transition:.15s;box-shadow:0 1px 3px rgba(0,0,0,.4)}
#vtbox .mestre.on{background:#1e8f63!important;box-shadow:inset 0 0 0 1px #2fbd84!important}
#vtbox .mestre.on::after{left:21px;background:#fff}
#vtbox .mestre:focus-visible{outline:2px solid #e0a84a;outline-offset:2px}
#vtbox.arc-ui #vtbox-liga:before{display:none!important}
/* 3.43.54: título ARCBOT SUPREME + switch vertical com símbolo de power na bolinha */
#vtbox:not(.min){width:min(950px,calc(100vw - 16px))!important}
#vtbox .side,#vtbox.arc-ui .side{width:258px!important;flex:0 0 258px!important}
#vtbox .cab{gap:8px!important;align-items:center!important}
#vtbox .cab-t{flex:1;min-width:0}
#vtbox .tit{display:block;white-space:nowrap;font:700 14px/1.15 "Inter","Segoe UI",sans-serif!important;letter-spacing:.1px;color:#f1f6fc}
#vtbox .mestre{width:24px!important;height:42px!important;min-width:24px!important;border-radius:12px!important;position:relative!important;background:#2c3d52!important;box-shadow:inset 0 0 0 1px #465a70!important;padding:0!important;overflow:visible!important;flex:none}
#vtbox .mestre::after{content:"⏻";display:grid;place-items:center;position:absolute!important;top:3px!important;left:3px!important;width:18px!important;height:18px!important;border-radius:50%!important;background:#9db0c4!important;color:#17232f!important;font:700 11px/1 "Segoe UI Symbol","Segoe UI",sans-serif!important;box-shadow:0 1px 3px rgba(0,0,0,.45)}
#vtbox .mestre.on{background:#1e8f63!important;box-shadow:inset 0 0 0 1px #2fbd84!important}
#vtbox .mestre.on::after{top:21px!important;left:3px!important;background:#fff!important;color:#17804f!important}
#vtbox .mestre:focus-visible{outline:2px solid #e0a84a;outline-offset:2px}
/* 3.43.55: switch menor e alinhamentos simétricos */
#vtbox .mestre{width:20px!important;height:36px!important;min-width:20px!important;border-radius:10px!important}
#vtbox .mestre::after{width:14px!important;height:14px!important;top:3px!important;left:3px!important;font-size:9px!important}
#vtbox .mestre.on::after{top:19px!important;left:3px!important}
#vtbox .cab{padding:14px 14px 12px!important;align-items:center!important;gap:9px!important}
#vtbox .cab .logo{flex:none;width:30px!important;height:30px!important}
#vtbox .ib{width:22px!important;height:22px!important;display:grid;place-items:center;flex:none}
#vtbox .side-scroll{padding:12px 12px 14px!important;gap:8px!important}
#vtbox .st,#vtbox .cards .card,#vtbox .abas .aba,#vtbox .side-label{border-radius:11px}
#vtbox .cards{gap:7px!important}
#vtbox .abas{gap:4px!important}
#vtbox .side-label{padding:6px 6px 0!important}
#vtbox .st{padding:12px 13px!important}
#vtbox .cards .card{padding:10px 9px!important}
#vtbox .abas .aba{padding:10px 12px!important}
#vtbox:not(.min) .corpo{padding:18px 22px!important}
/* 3.43.58: minimizado no Bot Completo = só o orb do painel unificado (sem ícone duplicado) */
#vtbox.arc-ui.min .side{display:none!important}
#vtbox.arc-ui.min>.corpo{display:none!important}
#vtbox.arc-ui.min #arc-orb{display:grid!important}
`;
    document.head.appendChild(estilo);

    const painel = document.createElement('div');
    painel.id = 'vtbox';
    painel.innerHTML = `
<div class="side">
 <div class="cab"><div class="logo">⚔</div><div class="cab-t"><span class="tit">ARCBOT SUPREME</span><span class="ver">v${VERSAO}</span></div><div class="sp"></div>
 <button class="mestre" id="vtbox-liga"></button><button class="ib" id="vtbox-min" title="Minimizar">–</button></div>
 <div class="side-scroll">
  <div class="side-label">Agora</div>
  <div class="st"><span class="dot" id="vtbox-dot"></span><div class="st-txt"><b id="vtbox-st">–</b><div class="arc-context"><strong id="arc-atividade"></strong><div id="arc-spot"></div><div id="arc-ondas"></div></div></div></div>
  <div class="side-label">Sessão</div>
  <div class="cards"><div class="card"><b id="c-ent">0</b><i>chefes</i></div><div class="card"><b id="c-pre">0</b><i>prêmios</i></div>
   <div class="card"><b id="c-anu">0</b><i>anunciados</i></div><div class="card"><b id="c-fer">0</b><i>no ferreiro</i></div></div>
  <div class="side-label">Navegação</div>
  <div class="abas"><button class="aba on" data-p="inicio">Início</button><button class="aba" data-p="func">Funções</button><button class="aba" data-p="venda">Vendas</button><button class="aba" data-p="ajus">Ajustes</button><button class="aba" data-p="rel">Relatório</button></div>
 </div>
</div>
<div class="corpo">
 <div class="topbar"><div class="tb-left"><span class="tb-eyebrow">Central de controle</span><b id="arc-top-page">Início</b></div><div class="tb-right"><span class="tb-chip" id="arc-top-at">–</span><span class="tb-chip" id="arc-top-ver">v${VERSAO}</span></div></div>
 <div class="cap" id="vtbox-cap">CAPTCHA na tela — resolva no jogo. O bot volta sozinho.</div>
 <div class="pag on" data-p="inicio">
  <div class="lin"><span>Caçada</span><span id="l-cac">–</span></div>
  <div class="lin"><span>Poções (vida/mana/resist.)</span><span id="l-pot">–</span></div>
  <div class="lin"><span>Mochila</span><span id="l-moc">–</span></div>
  <div class="lin"><span>Banca no Valtor</span><span id="l-banca">–</span></div>
  <div class="arc-tools"><strong>Atividades</strong><span style="flex:1"></span><button class="bt" id="arc-pausa" title="Pausar só a leitura">Congelar</button><button class="bt" id="arc-exportar" title="Salvar os eventos filtrados">Exportar TXT</button></div>
        <div class="arc-tools"><input id="arc-busca" type="search" aria-label="Buscar atividades" placeholder="Buscar no histórico"><select id="arc-tipo" aria-label="Categoria"><option value="">Todas</option><option>Alerta</option><option>Spot</option><option>Mineração</option><option>Caçada</option><option>Combate</option><option>Loot</option><option>Sistema</option></select></div>
        <div id="arc-count"></div><div class="log" id="vtbox-log"></div>
 </div>
 <div class="pag" data-p="func" id="vtbox-func"></div>
 <div class="pag" data-p="venda">
  <div class="sec">Perfil deste personagem</div>
  <div class="fld"><span>Regra de vendas</span><select id="arc-perfil-vendas"><option value="tradicional">Tradicional · Raro+ A/B e comuns</option><option value="tiers">Tiers · T2/T3 e restante</option></select></div>
  <p id="arc-perfil-vendas-desc"></p>
  <div class="sec">Preço</div>
  <div class="fld"><span>Abaixo da média do mercado (%)</span><input type="number" min="0" max="50" data-cfg="descontoMercado"></div>
  <div class="fld" title="Com a banca cheia, libera anúncios parados há mais dias que isso"><span>Banca · dias sem vender</span><input type="number" min="1" max="7" data-cfg="bancaDias"></div>
  <div class="fld" title="Máximo de anúncios cancelados em cada rodada de vendas"><span>Banca · cancelar por rodada</span><input type="number" min="0" max="20" data-cfg="bancaMaxCancel"></div>
  <div class="sec">Sem ninguém vendendo (tabela, em ouro)</div>
  <div class="fld"><span>Categoria B · Raro/Épico</span><input type="number" data-cfg="precoB"></div>
  <div class="fld"><span>Categoria B · Lendário</span><input type="number" data-cfg="precoBLend"></div>
  <div class="fld"><span>Categoria A · Raro/Épico</span><input type="number" data-cfg="precoA"></div>
  <div class="fld"><span>Categoria A · Lendário</span><input type="number" data-cfg="precoALend"></div>
  <div class="fld"><span>Vender a cada (min)</span><input type="number" min="3" data-cfg="vendaIntervalo"></div>
  <div class="sec">Exceções — nunca vender</div><div id="vtbox-exc"></div>
  <div class="add"><select id="ex-cl"></select><select id="ex-cat"><option value="">Cat. A ou B</option><option value="A">Categoria A</option><option value="B">Categoria B</option></select>
   <select id="ex-rar"><option value="">Qualquer rar.</option><option value="RARO">Raro</option><option value="ÉPICO">Épico</option><option value="LENDÁRIO">Lendário</option></select><button class="bt" id="ex-add">+</button></div>
  <div style="margin-top:8px;display:flex;gap:6px"><button class="bt" id="vtbox-vender">Vender agora</button></div>
 </div>
 <div class="pag" data-p="ajus">
  ${RT ? '<div class="sec">Grupo ao upar</div><label class="lin"><input type="checkbox" id="arc-party-melhor"> Trocar automaticamente para uma party melhor</label><p>Vale para Upar e Chefes + Upar. Desligado mantém a party atual, inclusive sem parceiros ativos. Quando estiver sozinho, a busca continua conforme Gerenciar grupo.</p>' : ''}
  <div class="sec">Caçada</div>
  <div class="fld"><span>Dificuldade</span><select id="vtbox-dif"><option value="0">Mais alta (auto)</option><option value="1">Normal</option><option value="2">Veterano</option><option value="3">Elite</option><option value="4">Pesadelo</option><option value="5">Calamidade</option><option value="6">Apocalipse</option></select></div>
  <div class="sec">Poções (abaixo de %)</div>
  <div class="fld"><span>Vida</span><input type="number" min="0" max="100" data-cfg="hp"></div>
  ${RT ? '<div class="fld" title="Todos os chefes globais T3 ou acima. Só com mais de 50 poções e Vida habilitada. Zero desativa a antecipação."><span>Vida T3+ · chefes globais (%)</span><input type="number" min="0" max="100" data-cfg="hpT3" aria-label="Vida T3+ · chefes globais (%)"></div>' : ''}
  <div class="fld"><span>Mana</span><input type="number" min="0" max="100" data-cfg="mp"></div>
  <div class="fld"><span>Resistência</span><input type="number" min="0" max="100" data-cfg="res"></div>
  <div class="sec">Farm de poções (função de fundo)</div>
  <div class="fld"><span>Mapa</span><select id="arc-farm-pocoes-mapa"></select></div>
  <div><button class="bt sec" id="arc-farm-pocoes-salvar">Salvar spot atual</button> <button class="bt sec" id="arc-farm-pocoes-agora">Farmar agora</button></div>
  <p id="arc-farm-pocoes-spot">Vá até o ponto desejado antes de salvar. Upar/Chefes + Upar também farma aqui quando estiver neste mapa.</p>
  <div class="sec">Teclas</div>
  <div class="fld"><span>Buffs</span><input type="text" data-cfg="buffs"></div>
  <div class="fld"><span>Habilidades</span><input type="text" data-cfg="skills"></div>
  <div class="sec">Celular (ntfy)</div>
  <div class="fld"><span>Tópico</span><input type="text" data-cfg="ntfy" placeholder="vazio = sem aviso"></div>
  <div class="fld"><span>Avisar raridades</span><select data-cfg="avisarRaridades"><option value="LENDÁRIO">Somente lendários</option><option value="ÉPICO,LENDÁRIO">Épicos e lendários</option><option value="ALL">Todos os itens</option></select></div>
  <label class="lin"><input type="checkbox" id="arc-ntfy-essencias"> Avisar essências coletadas</label>
  <div><button class="bt sec" id="vtbox-ntfy-all">ALL · qualquer item recebido</button></div>
  <div class="fld"><span>Mochila acima de (%)</span><input type="number" min="0" max="100" data-cfg="mochilaAviso"></div>
  <div style="margin-top:8px"><button class="bt sec" id="vtbox-teste">Testar aviso no celular</button></div>
 </div>
 <div class="pag" data-p="rel" id="vtbox-relbox"></div>
</div>`;
    document.body.appendChild(painel);
    const $ = (id) => painel.querySelector('#' + id);
    const elLiga = $('vtbox-liga'), elSt = $('vtbox-st'), elRel = $('vtbox-relbox');

    function status(msg) {
        if (cfg.ligado && cfg.cacada && !captchaDesde && resultadoCac() && (!RT || ['upar','mapa','globais'].includes(RT.atividadeAtual()))) msg = 'Caçada encerrada · aguardando reinício';
        if (elSt.textContent !== msg) { statusDesde = Date.now(); elSt.textContent = msg; }
        const topo = $('arc-top-at'); if (topo && topo.textContent !== msg) topo.textContent = msg;
        const d = $('vtbox-dot');
        const classe = 'dot ' + (/lutando|na arena|entrando/.test(msg) ? 'luta' : /vendendo|caçada|ovos|comprando|poções|captcha/.test(msg) ? 'job' : cfg.ligado ? 'ok' : '');
        if (d.className !== classe) d.className = classe;
    }
    const eventos = [];
    const chaveLog = 'arc.historico.v1';
    try {
        const salvo = JSON.parse(sessionStorage.getItem(chaveLog) || '[]');
        if (Array.isArray(salvo)) eventos.push(...salvo.filter(e => e && typeof e.msg === 'string' && Number.isFinite(e.t)).slice(0,300));
    } catch {}
    const categoriaLog = msg => /erro|falh|sem confirmação|sem dados|travou|cheia|indisponível|encerrada|morr|desconect/i.test(msg) ? 'Alerta'
        : /mineração|jazida|picareta/i.test(msg) ? 'Mineração' : /spot|jogador|monstro/i.test(msg) ? 'Spot' : /caçada|onda/i.test(msg) ? 'Caçada'
        : /prêmio|drop|item|venda|mochila|ouro|leilão/i.test(msg) ? 'Loot'
        : /chefe|arena|luta/i.test(msg) ? 'Combate' : 'Sistema';
    let leituraPausada = false, pendentes = 0;
    function evento(msg) {
        ultimoEvento = String(msg);
        const t = Date.now(), anterior = eventos[0];
        if (anterior && anterior.msg === ultimoEvento && t - anterior.t < 30000) {
            anterior.t = t; anterior.n = (anterior.n || 1) + 1;
        } else eventos.unshift({t, msg: ultimoEvento, n:1});
        if (eventos.length > 300) eventos.pop();
        try { sessionStorage.setItem(chaveLog, JSON.stringify(eventos)); } catch {}
        if (leituraPausada) $('arc-count').textContent = 'Leitura pausada · ' + (++pendentes) + ' novas ocorrências';
        else desenharLog();
    }
    function selecionarEventos() {
        const cat = $('arc-tipo').value, termo = $('arc-busca').value.trim().toLowerCase();
        return eventos.filter(e => (!cat || categoriaLog(e.msg) === cat) && e.msg.toLowerCase().includes(termo));
    }
    function desenharLog() {
        const lista = selecionarEventos(), box = $('vtbox-log');
        $('arc-count').textContent = lista.length + ' de ' + eventos.length + ' registros · nesta aba';
        const antes = box.scrollHeight, topo = box.scrollTop;
        box.innerHTML = lista.map(e => {
            const cat = categoriaLog(e.msg), data = new Date(e.t);
            return '<div><time title="' + data.toLocaleDateString('pt-BR') + '">' + data.toTimeString().slice(0,8) +
                '</time><b data-cat="' + cat + '">' + cat + '</b><span>' + esc(e.msg) +
                (e.n > 1 ? ' ×' + Number(e.n) : '') + '</span></div>';
        }).join('') || '<p>' + (eventos.length ? 'Nenhum evento com esse filtro.' : 'Aguardando a primeira atividade.') + '</p>';
        if (topo > 0) box.scrollTop = topo + box.scrollHeight - antes;
    }
    function retomarLog() {
        leituraPausada = false; pendentes = 0; $('arc-pausa').textContent = 'Congelar';
        $('vtbox-log').scrollTop = 0; desenharLog();
    }
    for (const id of ['arc-busca','arc-tipo']) {
        const campo = $(id);
        campo.addEventListener('input', retomarLog);
        for (const tipo of ['keydown','keyup','keypress']) campo.addEventListener(tipo, e => e.stopPropagation());
    }
    $('arc-pausa').addEventListener('click', () => {
        if (leituraPausada) return retomarLog();
        leituraPausada = true; $('arc-pausa').textContent = 'Retomar'; $('arc-count').textContent = 'Leitura pausada · o bot continua';
    });
    $('arc-exportar').addEventListener('click', () => {
        const lista = selecionarEventos();
        if (!lista.length) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([lista.map(e => new Date(e.t).toLocaleString('pt-BR') +
            ' [' + categoriaLog(e.msg) + '] ' + e.msg + ' ×' + (e.n || 1)).join('\n')], {type:'text/plain;charset=utf-8'}));
        a.download = 'ARC-atividades-' + Date.now() + '.txt'; VTAHK.clique(a);
        setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    });
    // ----- funções liga/desliga -----
    const FUNCOES = [
        ['entrarChefes', 'Entrar nos chefes favoritos', 'abre a lista e entra assim que nascer'],
        ['usarSkills', 'Usar buffs e habilidades', 'inclui cartas do Grimório prontas em combate'],
        ...(RT ? [['perseguirChefes', 'Aproximar e perseguir chefes', 'fica perto do chefe para skills ao redor · modos simples e mistos']] : []),
        ['usarPocoes', 'Tomar poções', 'vida, mana e resistência'],
        ['comprarPocoes', 'Comprar poções no Magnus', 'repõe cada tipo abaixo de 200, até 500'],
        ['farmarPocoes', 'Farmar poções até 500', 'função de fundo; usa mapa/spot de Ajustes e retoma a atividade'],
        ['cacada', 'Manter a Caçada ligada', 'religa se cair e sobe a dificuldade'],
        ['ovos', 'Chocar ovos (Fox)', 'até 6 prontos + 6 novos por visita, a cada 5 min'],
        ['evoluirTier', 'Evoluir de Tier sozinho', 'ao atingir o nível máximo do Tier, evolui para o próximo (até o T4)'],
        ['vendaLeilao', 'Anunciar no Valtor', 'conforme o perfil escolhido em Vendas'],
        ['bancaAuto', 'Liberar banca sozinho', 'reanuncia os muito abaixo da média, renova perto de expirar e libera encalhados'],
        ['vendaFerreiro', 'Vender no Ferreiro', 'Tradicional: comuns · Tiers: restante'],
        ['avisos', 'Avisos no celular (ntfy)', 'drops, mochila cheia, recarga, CAPTCHA'],
        ['avisarVendaLeilao', 'Avisar venda concluída no leilão', 'somente venda confirmada, não anúncio'],
        ['avisarEssencia', 'Avisar essência coletada', 'nome e quantidade quando o jogo confirmar'],
    ];
    function desenharFuncoes() {
        $('vtbox-func').innerHTML = FUNCOES.map(([k, t, s]) => {
            const bloqueada = k === 'cacada' && emDungeon();
            // 3.38.0: nestes modos o bot religa a Caçada sozinho; a chave mostra isso em vez de fingir que desligou.
            const travada = !bloqueada && k === 'cacada' && cacadaObrigatoria();
            const sub = bloqueada ? 'Desativada durante a Dungeon' : travada ? 'Sempre ligada neste modo' : s;
            return `<div class="tg" data-k="${k}"${bloqueada || travada ? ' aria-disabled="true"' : ''}><div>${t}<small>${sub}</small></div><div class="sw ${travada || (!bloqueada && cfg[k]) ? 'on' : ''}"></div></div>`;
        }).join('');
    }
    $('vtbox-func').addEventListener('click', (e) => {
        const tg = e.target.closest('.tg'); if (!tg) return;
        const k = tg.dataset.k;
        if (k === 'cacada' && (emDungeon() || cacadaObrigatoria())) return;
        cfg[k] = !cfg[k]; salvar(); desenharFuncoes();
        if (k === 'cacada') delete ultimo['ondas-coleta'];
        if (k === 'avisarEssencia') $('arc-ntfy-essencias').checked = cfg[k];
        if (k === 'farmarPocoes' && !cfg[k]) RT?.concluirFarmPocoes?.('Farm de poções desligado; retomando a atividade anterior.');
        evento(`${FUNCOES.find((f) => f[0] === k)[1]}: ${cfg[k] ? 'ligado' : 'desligado'}`);
    });

    // ----- campos de ajuste -----
    if (RT) {
        const buscaParty = $('arc-party-melhor');
        buscaParty.checked = cfg.buscarPartyMelhor !== false;
        buscaParty.addEventListener('change', () => {
            cfg.buscarPartyMelhor = buscaParty.checked;
            salvar();
            evento('Grupo ao upar: busca por party melhor ' + (cfg.buscarPartyMelhor ? 'ligada' : 'desligada'));
        });
    }
    $('arc-ntfy-essencias').checked = cfg.avisarEssencia !== false;
    $('arc-ntfy-essencias').addEventListener('change', (e) => {
        cfg.avisarEssencia = e.target.checked; salvar(); desenharFuncoes();
    });
    $('vtbox-ntfy-all').addEventListener('click', () => {
        cfg.avisarRaridades = 'ALL';
        painel.querySelector('[data-cfg="avisarRaridades"]').value = 'ALL';
        salvar();
        evento('ntfy: avisar qualquer item recebido (ALL)');
    });
    painel.querySelectorAll('[data-cfg]').forEach((inp) => {
        const k = inp.dataset.cfg;
        inp.value = cfg[k] == null ? '' : cfg[k];
        inp.addEventListener('change', () => {
            if (inp.type === 'number') { const v = parseFloat(inp.value); if (Number.isFinite(v)) cfg[k] = ['hp', 'hpT3', 'mp', 'res'].includes(k) ? Math.max(0, Math.min(100, v)) : v; inp.value = cfg[k]; }
            else cfg[k] = /buffs|skills|avisarRaridades/.test(k) ? inp.value.toUpperCase().replace(/\s/g, '') : inp.value.trim().replace(/^https?:\/\/ntfy\.sh\//i, '');
            salvar();
        });
        inp.addEventListener('keydown', (e) => e.stopPropagation(), true);    // não deixa a digitação virar tecla do jogo
    });
    const perfilVendasSelect = $('arc-perfil-vendas');
    function atualizarPerfilVendas() {
        const tiers = perfilVendaAtual() === 'tiers';
        perfilVendasSelect.value = tiers ? 'tiers' : 'tradicional';
        $('arc-perfil-vendas-desc').textContent = tiers
            ? 'Valtor: T2 Épico/Lendário e T3 Épico A/B. Guarda T3 Lendário A/B. Ferreiro: restante.'
            : 'Valtor: Raro/Épico/Lendário A/B de qualquer tier. Ferreiro: somente comuns.';
    }
    perfilVendasSelect.addEventListener('change', () => {
        if (definirPerfilVendas(perfilVendasSelect.value)) evento('Perfil de vendas de ' + nickVendas() + ': ' + perfilVendaAtual());
        atualizarPerfilVendas();
    });
    atualizarPerfilVendas();
    $('vtbox-dif').value = String(cfg.cacadaDif || 0);
    $('vtbox-dif').addEventListener('change', (e) => {
        cfg.cacadaDif = +e.target.value; salvar();
        cac.naoLiberada = {}; cac.tetoAte = 0; ultimo['cacada'] = 0;           // confere já
        evento('Caçada: ' + (cfg.cacadaDif ? DIFS_CAC[cfg.cacadaDif - 1] : 'mais alta (auto)'));
    });
    $('vtbox-dif').addEventListener('keydown', (e) => e.stopPropagation(), true);
    $('vtbox-teste').addEventListener('click', () => {
        if (!cfg.ntfy) { evento('defina o tópico do ntfy primeiro'); return; }
        avisar('ARC: teste do bot', 'Se chegou no celular, os avisos estão funcionando.', 'white_check_mark', 3, true);
        evento('aviso de teste enviado');
    });

    // ----- exceções -----
    $('ex-cl').innerHTML = '<option value="">Qualquer classe</option>' + Object.entries(CLASSES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
    const descExc = (r) => `${r.classe ? CLASSES[r.classe] : 'Qualquer classe'} · ${r.cat ? 'Categoria ' + r.cat : 'Cat. A ou B'} · ${r.rar ? RAR_NOME[r.rar] : 'qualquer raridade'}`;
    function desenharExc() {
        $('vtbox-exc').innerHTML = (cfg.excecoes || []).map((r, i) => `<div class="exc"><span>${esc(descExc(r))}</span><button class="x" data-i="${i}" title="remover">✕</button></div>`).join('') ||
            '<div style="opacity:.5;padding:4px 2px">nenhuma — tudo que se encaixa é vendido</div>';
    }
    $('vtbox-exc').addEventListener('click', (e) => {
        const b = e.target.closest('.x'); if (!b) return;
        cfg.excecoes.splice(+b.dataset.i, 1); salvar(); desenharExc(); pulados.clear();
    });
    $('ex-add').addEventListener('click', () => {
        const r = { classe: $('ex-cl').value, cat: $('ex-cat').value, rar: $('ex-rar').value };
        if (!r.classe && !r.cat && !r.rar && !confirm('Essa exceção bloqueia TODAS as vendas no Valtor e no Ferreiro. Continuar?')) return;
        cfg.excecoes = cfg.excecoes || []; cfg.excecoes.push(r); salvar(); desenharExc();
    });
    $('vtbox-vender').addEventListener('click', () => {
        if (comprando) { evento('já estou ocupado; tento já já'); return; }
        if (chefeChamando()) { evento('tem chefe agora; vendo depois'); return; }
        pulados.clear(); ultimo['vendas'] = Date.now(); rodarVendas();
    });

    // ----- abas, minimizar, arrastar -----
    painel.querySelector('.abas').addEventListener('click', (e) => {
        const a = e.target.closest('.aba'); if (!a) return;
        painel.querySelectorAll('.aba').forEach((x) => x.classList.toggle('on', x === a));
        painel.querySelectorAll('.pag').forEach((x) => x.classList.toggle('on', x.dataset.p === a.dataset.p));
        const titulo = $('arc-top-page'); if (titulo) titulo.textContent = (a.textContent || 'Início').trim();
        if (a.dataset.p === 'rel') desenharRelatorio();
    });
    // 3.43.50: minimizado (só o ícone) — clicar no ícone restaura, inclusive no Bot Completo.
    painel.querySelector('.cab')?.addEventListener('click', (e) => {
        if (!painel.classList.contains('min')) return;
        if (e.target.closest?.('#vtbox-min, #vtbox-liga')) return; // 3.43.56: não desfaz o próprio clique de minimizar
        painel.classList.remove('min'); try { localStorage.setItem('vtMin', ''); } catch (_) {}
    });
    if (RT && globalThis.ARCCompletoPainel) globalThis.ARCCompletoPainel.montar(painel);
    else {
        $('vtbox-min').addEventListener('click', () => { painel.classList.toggle('min'); localStorage.setItem('vtMin', painel.classList.contains('min') ? '1' : ''); });
        if (localStorage.getItem('vtMin')) painel.classList.add('min');
        // 3.43.50: minimizado mostra só o ícone; clicar no ícone restaura o painel.
        painel.querySelector('.cab')?.addEventListener('click', (e) => {
            if (!painel.classList.contains('min')) return;
            if (e.target.closest?.('#vtbox-min, #vtbox-liga')) return;
            painel.classList.remove('min'); localStorage.setItem('vtMin', '');
        });
        (() => {
            const cab = painel.querySelector('.cab'); let dx = 0, dy = 0, arr = false;
            try { const pos = JSON.parse(localStorage.getItem('vtPos') || 'null'); if (pos) Object.assign(painel.style, { left: pos.l + 'px', top: pos.t + 'px', bottom: 'auto' }); } catch (e) {}
            cab.addEventListener('mousedown', (e) => { if (e.target.closest('button')) return; arr = true; const r = painel.getBoundingClientRect(); dx = e.clientX - r.left; dy = e.clientY - r.top; e.preventDefault(); });
            document.addEventListener('mousemove', (e) => { if (!arr) return; painel.style.left = Math.max(0, e.clientX - dx) + 'px'; painel.style.top = Math.max(0, e.clientY - dy) + 'px'; painel.style.bottom = 'auto'; });
            document.addEventListener('mouseup', () => { if (!arr) return; arr = false; const r = painel.getBoundingClientRect(); localStorage.setItem('vtPos', JSON.stringify({ l: r.left, t: r.top })); });
        })();
    }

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
        const linhas = ch.slice(-HISTORICO_CHEFES_MAX).reverse().map((c) =>
            `<tr><td>${hora(c.hora)}</td><td>${esc(c.nome)}</td><td style="text-align:right">${c.pct ? c.pct.toFixed(1) + '%' : '–'}</td>` +
            `<td style="text-align:center">${c.pos ? c.pos + 'º' : '–'}</td><td>${c.premio ? esc(c.premio) : '<span style="opacity:.5">–</span>'}</td></tr>`).join('');
        const vendas = (rel.vendas.lista || []).slice(-8).reverse().map((v) =>
            `<tr><td>${hora(v.hora)}</td><td>${esc(v.nome)}</td><td>${esc((RAR_NOME[v.rar] || v.rar) + ' ' + v.cat)}</td><td style="text-align:right">${num(v.preco)}</td></tr>`).join('');
        elRel.innerHTML =
            `<div class="lin"><span>Sessão</span><span>desde ${hora(rel.inicio)} (${dur} min)</span></div>` +
            `<div class="lin"><span>Chefes</span><span>${num(rel.chefesTotal)} no total · últimos ${ch.length} · dano médio ${media}% · ${primeiro}x em 1º</span></div>` +
            `<div class="lin"><span>Prêmios</span><span>${rel.premios.length} (${rars})</span></div>` +
            `<div class="lin"><span>Poções usadas</span><span>${num(rel.pocoes.vida)} / ${num(rel.pocoes.mana)} / ${num(rel.pocoes.resistencia)}</span></div>` +
            `<div class="lin"><span>Compras no Magnus</span><span>${rel.lotes} lote(s) · ${num(rel.ouro)} ouro</span></div>` +
            `<div class="lin"><span>Vendas</span><span>${rel.vendas.leilao} no Valtor · ${rel.vendas.ferreiro} no Ferreiro</span></div>` +
            `<div class="sec" style="display:flex;align-items:center;justify-content:space-between">Últimos chefes <button class="bt sec" id="vtbox-zerar" style="margin:0;padding:2px 6px;font-size:10px" title="Zerar todas as informações do relatório">Zerar</button></div>` +
            (linhas ? `<table>${linhas}</table>` : '<p>Nenhuma luta registrada.</p>') +
            (vendas ? `<div class="sec">Últimos anúncios</div><table>${vendas}</table>` : '');
        elRel.querySelector('#vtbox-zerar').onclick = zerarRelatorio;
    }
    function zerarRelatorio() {
        if (!confirm('Zerar todas as informações do relatório da sessão?')) return;
        rel = relNovo(); salvarRel(); desenharRelatorio(); atualizarPainel();
    }
    setInterval(() => { if (elRel.parentElement && elRel.classList.contains('on')) desenharRelatorio(); salvarRel(); }, 5000);

    // 3.38.0: nome próprio. Antes as duas funções se chamavam lerBanca e esta, declarada depois,
    // sobrescrevia a leitura dos anúncios, então a manutenção da banca nunca cancelava nem renovava nada.
    function resumoBanca() {
        const m = txtV(document.querySelector('.up-panel.rmk-on') || null).match(/Minha Banca \((\d+)\/(\d+)\)/);
        if (m) bancaVista = `${m[1]}/${m[2]}`;
        return bancaVista;
    }
    let bancaVista = '–';
    function atualizarPainel() {
        elLiga.textContent = cfg.ligado ? 'LIGADO' : 'DESLIGADO';
        elLiga.className = 'mestre ' + (cfg.ligado ? 'on' : 'off');
        $('c-ent').textContent = num(rel.chefesTotal);
        $('c-pre').textContent = num(rel.premios.length);
        $('c-anu').textContent = num(rel.vendas.leilao);
        $('c-fer').textContent = num(rel.vendas.ferreiro);
        const modo = RT?.atividadeAtual(), leitura = lerCac();
        $('arc-atividade').textContent = (RT?.MODOS[modo] || 'Chefes') + (buildAtual ? ' · Build ' + buildAtual : '') + (modo === 'upar' ? ' · ' + (RT.motores.upar?.resumo?.() || '') : '');
        $('arc-spot').textContent = modo === 'upar' ? RT.motores.upar?.diagnostico?.() || 'Lendo mapa…' : '';
        $('arc-ondas').textContent = leitura.encerrada ? 'Caçada encerrada' : leitura.ativa ? 'Caçada · ' + (leitura.dif || 'ativa') + ' · onda ' + (leitura.onda || '—') : 'Caçada sem leitura ativa';
        $('arc-ondas').style.color = leitura.encerrada ? '#ffbe95' : '';
        $('l-cac').textContent = leitura.encerrada ? 'encerrada' : leitura.ativa ? (leitura.dif || 'ativa') + ' · ' + leitura.onda : 'sem leitura';
        $('l-pot').textContent = POCOES.map((p) => { const q = qtdNaBarra(p.botao); return isNaN(q) ? '–' : q; }).join(' / ');
        const mb = document.querySelector('.rtp-mochila');
        $('l-moc').textContent = mb ? ((mb.title || '').match(/\d+% cheia[^—]*—\s*\d+ de \d+/) || [txtV(mb)])[0] : '–';
        $('l-banca').textContent = resumoBanca();
        if (captchaDesde) status('CAPTCHA na tela: aguardando você');
        else if (!cfg.ligado) status('parado (F8 ou o botão liga)');
    }
    function alternar() {
        cfg.ligado = !cfg.ligado;
        RT?.sync();
        salvar();
        atualizarPainel();
        if (cfg.ligado) status('ligado');
        evento(cfg.ligado ? 'bot ligado' : 'bot desligado');
    }
    elLiga.addEventListener('click', alternar);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'F8' && e.isTrusted) { e.preventDefault(); alternar(); }
    }, true);
    desenharFuncoes(); desenharExc(); desenharLog();
    setInterval(atualizarPainel, 2000);
    atualizarPainel();
    function pararOndasParaAtividade(atividade) {
        const st = lerCac();
        if (st.chefe) return false;
        // 3.44.3: resultado "Caçada encerrada" aberto (hunt-solto) nao e Caçada ativa; fecha a janela
        // e libera a coleta. Antes o bot clicava "Parar" repetidamente e ficava preso na Pescaria.
        if (st.encerrada) {
            const x = document.querySelector('#panelHunt.hunt-solto .hs-x') || document.querySelector('.up-city-close');
            if (x && visivel(x)) clicar(x);
            else { const voltar = todos('#panelHunt button').find(b => visivel(b) && /Voltar ao mapa/i.test(txtC(b))); if (voltar) clicar(voltar); }
            return true;
        }
        const box = document.getElementById('cfmBox');
        if (visivel(box)) {
            if (/(parar|encerrar|interromper)\s+(?:a\s+)?caçada/i.test(txtC(box))) {
                clicar(box.querySelector('#cfmYes'));
                return false;
            }
            // 3.43.27: um diálogo pendente qualquer (ex.: "Ir para Praça?") não é da Caçada e
            // travava a coleta em "preparando Caçada para a coleta". Cancela e tenta no próximo tique.
            const nao = box.querySelector('#cfmNo');
            if (visivel(nao)) {
                clicar(nao);
                evento(atividade + ' · cancelei confirmação pendente: ' + txtC(box).slice(0, 40));
                return false;
            }
        }
        // 3.43.25: o botão compacto "Parar" da Caçada (.vlb-parar) também aparece fora do campo
        // (salão da mina). Antes só era usado na Pescaria; em Mineração/Pepita o bot apertava
        // outro "Parar" e a Caçada continuava, pausando com "Sem resposta em preparando Caçada".
        const compacto = document.querySelector('.vlb-ctl button.vlb-parar');
        if (visivel(compacto) && /^parar$/i.test(txtC(compacto))) {
            if (compacto.disabled) return false;
            clicar(compacto);
            evento(atividade + ' · solicitei a parada da Caçada compacta');
            return false;
        }
        const botoes = todos('button,[role="button"]').filter(b => !b.closest('#vtbox') &&
            /^parar(?:\s+(?:a\s+)?caçada)?$/i.test(txtC(b)) && visivel(b));
        const parar = botoes.find(b => {
            if (/parar\s+(?:a\s+)?caçada/i.test([txtC(b),b.title,b.getAttribute('aria-label')].join(' '))) return true;
            let p=b.parentElement;
            for(let i=0;p && p!==document.body && i<4;i++,p=p.parentElement){
                const texto=txtC(p);
                if(texto.length<550 && /\bonda\s*\d+/i.test(texto)) return true;
            }
            return false;
        });
        if (parar) {
            clicar(parar);
            evento(atividade + ' · solicitei a parada da Caçada');
            return false;
        }
        const sinal = /Caçada em andamento/i.test(document.querySelector('.rtp-pesca')?.title || '');
        if (st.ativa || sinal) {
            if (st.parar && visivel(st.parar)) clicar(st.parar);
            else if (!paineisCac().some(visivel)) {
                const btn=document.querySelector('.rtp-it[data-k="cacada"], .rtp-it.rtp-cacada');
                clicar(visivel(btn) ? btn : document.querySelector('.rtp-menu'));
            }
            return false;
        }
        if (paineisCac().some(visivel) && visivel(document.querySelector('.up-city-close'))) {
            fecharCac(); return false;
        }
        cac.ativa=false;
        return true;
    }
    if (RT) RT.registrarCore({
        cfg, salvarConfig: salvar, status, log: evento, atacar: usarHabilidades, curar: usarPocoes, notificar: avisar,
        entradaBaixaVida: () => entradaBaixaVida,
        presasHoje,
        captcha: () => !!captchaDesde,
        liberarCaptcha() { captchaDesde = 0; bannerCaptcha(false); },
        emEncontro: naArena,
        bloqueado: () => !!captchaDesde || comprando,
        buildAtiva() { return buildAtual; },
        invalidarBuild() { buildAtual = null; },
        garantirBuild(numero) {
            const agora = Date.now();
            if (agora < buildUiAte) return false;
            // 3.43.24: Build 2/3 vazia. O jogo pergunta "Build vazia — Começar do zero ou copiar a atual?"
            // antes de ativar; sem responder, a troca de build (Pescaria, Mineração, Pepita, Dungeon) pausava.
            const vazia = document.querySelector('#rhbBuildPerg');
            if (visivel(vazia) && /Build vazia/i.test(vazia.querySelector('.rbp-tit')?.textContent || vazia.innerText || '')) {
                // 3.43.29: copiar a Build atual (ex.: Build 1 de combate) para a Build 2/3 vazia. Antes
                // começava do zero: na Dungeon o personagem ficava sem skills e morria nas ondas e no chefe.
                const copia = vazia.querySelector('button.rbp-ok');
                if (copia && visivel(copia)) { clicar(copia); buildUiAte = agora + 800; return false; }
                const zero = vazia.querySelector('button.rbp-zero');
                if (zero && visivel(zero)) { clicar(zero); buildUiAte = agora + 800; return false; }
            }
            const botoes = [...document.querySelectorAll('.rhb-build')];
            if (!botoes.length || !botoes.some(visivel)) {
                const hab = [...document.querySelectorAll('.rtp-hab')].find(visivel);
                if (!hab) {
                    const menu = document.querySelector('.rtp-menu');
                    if (!menu?.classList.contains('is-on')) { clicar(menu); buildUiAte = agora + 800; }
                    return false;
                }
                clicar(hab); buildUiAte = agora + 800;
                return false;
            }
            const alvo = botoes.find(b => +b.dataset.i + 1 === numero);
            if (!alvo || alvo.disabled) { status(`Build ${numero} indisponível; confira VIP/configuração`); return false; }
            if (alvo.classList.contains('is-on')) {
                buildAtual = numero;
                const x = document.querySelector('.rhb-x'); if (x && visivel(x)) clicar(x);
                return true;
            }
            status(`Trocando para Build ${numero}`); clicar(alvo); return false;
        },
        pausar() { if (cfg.ligado) alternar(); },
        retomar() { if (!cfg.ligado) alternar(); },
        cuidandoOndas: () => cuidandoOndas,
        manterOndasNaColeta() {
            // 3.43.25: Minerar (pepita) fica no salão da mina trocando de servidor; a Caçada corre
            // em outro mapa (ex.: Vales Primaveris) e, ativa, desencontrava o servidor do salão
            // ("Você precisa de uma picareta"). No Minerar (pepita), a Caçada é parada antes de minerar.
            if (!['mineracao', 'chefesMineracao', 'upar'].includes(RT.atividadeAtual()) ||
                !cacadaHabilitada() || comprando || !manutencaoPermitida() || RT.emEncontro()) return false;
            if (visivel(document.getElementById('cfmBox')) || visivel(document.querySelector('.srv-win'))) return false;
            if (!pode('ondas-coleta', 3000)) return false;
            const st = lerCac();
            // O HUD compacto pode continuar mostrando as ondas com o painel fechado.
            if (!st.ativa && !st.encerrada && /Caçada em andamento/i.test(document.querySelector('.rtp-pesca')?.title || '')) return false;
            if (st.ativa && !st.chefe && !pode('cacada', 60000)) return false;
            if (!st.ativa && !pode('iniciar-ondas-coleta', 12000)) return false;
            rodarCacada();
            return true;
        },
        prepararPesca() {
            // 3.43.25: Minerar (pepita) sempre para a Caçada antes de minerar; a opção "Manter a Caçada
            // ligada" continua valendo em Mineração, Chefes + Mineração e Upar.
            if (RT.atividadeAtual() === 'pepita') return pararOndasParaAtividade('Mineração');
            if (['mineracao', 'chefesMineracao'].includes(RT.atividadeAtual()))
                return cacadaHabilitada() || pararOndasParaAtividade('Mineração');
            if (RT.atividadeAtual() === 'dungeon') return pararOndasParaAtividade('Dungeon');
            // A pesca roda a cada 40 ms. Aguarde a atualização das ondas e da confirmação.
            if (!pode('parar-ondas-pesca', 650)) return false;
            return pararOndasParaAtividade('Pescaria');
        },
        checarServicos,
        checarEvolucaoTier,
        evoluirTierSeNecessario,
        manutencao() {
            if (RT.atividadeAtual() === 'evento') return false;
            if (!cfg.ligado || captchaDesde || RT.emEncontro() || sorteioAberto()) return false;
            // 3.43.75: comprando=true (vendas/ovos/Caçada em andamento) é ocupado, não "livre":
            // antes retornava false e o laço do Upar iniciava tarefas no meio da venda, dando "Modo pausado".
            if (comprando) return true;
            if (checarCompraPocoes()) return true;
            if (!cfg.comprarPocoes && cfg.farmarPocoes && pode('farm-pocoes', 5000) && faltando().length && RT.iniciarFarmPocoes?.()) return true;
            if (pode('farm-sem-ouro', 60000)) { const lista = faltando(); if (lista.length && semOuroParaPocoes(lista) && iniciarFarmSemOuro()) return true; }
            if (cfg.ovos && pode('ovos', 300000)) { rodarOvos(); return true; }
            if (cacadaHabilitada() && !resultadoCac() && pode('cacada', 60000)) { rodarCacada(); return true; }
            if (checarVendas()) return true;
            return false;
        },
    });
})();

// Rotas calculadas de farm, Build 1. Cada compra contém nível, id, rank, pontos e ouro de maestria.
(function (factory) {
    const api=factory();
    if(typeof module==='object' && module.exports) module.exports=api;
    else globalThis.ARCCompletoFarm=api;
})(function(){
    'use strict';
    const planos={"lutador":{"1":[[2,"vt_l_soco",1,1,0],
[5,"vt_l_pisao",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[12,"u_ritmo_caca",5,3,900],
[13,"vt_l_rajada",1,1,0],
[14,"a_mente_afiada",1,1,150],
[15,"vt_l_quebra",1,1,0],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt_l_salto",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"vt_l_gancho",1,1,0],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[29,"vt_l_soco",2,2,0],
[30,"vt_l_grito",1,1,0],
[31,"l_furia",1,1,0],
[32,"a_poder_arcano",1,1,150],
[33,"a_poder_arcano",2,1,250],
[35,"vt_l_chamas",1,1,0],
[36,"a_poder_arcano",3,2,400],
[38,"a_poder_arcano",4,2,600],
[41,"a_poder_arcano",5,3,900],
[46,"a_tempestade",1,5,2000],
[47,"vt_l_onda",1,1,0],
[49,"vt_l_onda",2,2,0],
[51,"l_furia",2,2,0],
[53,"vt_l_gancho",2,2,0],
[55,"vt_l_furia",1,1,0],
[58,"vt_l_soco",3,4,0],
[60,"vt_l_rajada",2,2,0],
[62,"vt_l_quebra",2,2,0],
[64,"vt_l_furia",2,2,0],
[65,"vt_l_meteoro",1,1,0],
[66,"u_olhos_lince",1,1,150],
[67,"u_olhos_lince",2,1,250],
[69,"u_olhos_lince",3,2,400],
[70,"u_toque_brasgor",1,1,150],
[71,"u_toque_brasgor",2,1,250],
[73,"u_toque_brasgor",3,2,400],
[74,"u_faro_raro",1,1,150],
[75,"u_ima_butim",1,1,150],
[76,"u_ima_butim",2,1,250],
[81,"u_lenda_cacada",1,5,2000],
[83,"vt_l_meteoro",2,2,0],
[84,"a_barreira",1,1,150],
[85,"a_barreira",2,1,250],
[89,"vt_l_meteoro",3,4,0],
[93,"l_furia",3,4,0],
[97,"vt_l_onda",3,4,0],
[99,"a_barreira",3,2,400],
[100,"l_pele",1,1,0]],"2":[[2,"vt2_l_dragao",1,1,0],
[3,"vt_l_soco",1,1,0],
[5,"vt_l_pisao",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[13,"u_ritmo_caca",5,3,900],
[14,"vt2_l_pilares",1,1,0],
[15,"a_mente_afiada",1,1,150],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt2_l_brasas",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"a_fluxo",1,1,150],
[26,"a_fluxo",2,1,250],
[27,"vt_l_gancho",1,1,0],
[28,"vt_l_rajada",1,1,0],
[29,"vt_l_quebra",1,1,0],
[30,"vt2_l_vulcao",1,1,0],
[31,"l2_furia",1,1,0],
[32,"l_furia",1,1,0],
[33,"a_poder_arcano",1,1,150],
[34,"a_poder_arcano",2,1,250],
[36,"a_poder_arcano",3,2,400],
[38,"a_poder_arcano",4,2,600],
[41,"a_poder_arcano",5,3,900],
[46,"a_tempestade",1,5,2000],
[47,"vt2_l_massacre",1,1,0],
[48,"vt_l_onda",1,1,0],
[50,"vt2_l_dragao",2,2,0],
[52,"l2_furia",2,2,0],
[54,"vt_l_soco",2,2,0],
[56,"vt2_l_brasas",2,2,0],
[58,"l_furia",2,2,0],
[60,"vt2_l_cataclismo",1,1,0],
[61,"vt2_l_cataclismo",2,2,0],
[63,"vt2_l_massacre",2,2,0],
[65,"vt_l_meteoro",1,1,0],
[66,"vt2_l_pilares",2,2,0],
[68,"vt_l_meteoro",2,2,0],
[72,"l2_furia",3,4,0],
[73,"a_barreira",1,1,150],
[74,"a_barreira",2,1,250],
[78,"vt2_l_dragao",3,4,0],
[82,"l_furia",3,4,0],
[86,"vt_l_soco",3,4,0],
[90,"u_olhos_lince",1,1,150],
[90,"u_olhos_lince",2,1,250],
[90,"u_olhos_lince",3,2,400],
[91,"u_toque_brasgor",1,1,150],
[92,"u_toque_brasgor",2,1,250],
[94,"u_toque_brasgor",3,2,400],
[95,"u_faro_raro",1,1,150],
[96,"u_ima_butim",1,1,150],
[97,"u_ima_butim",2,1,250],
[102,"u_lenda_cacada",1,5,2000],
[106,"vt2_l_brasas",3,4,0],
[110,"vt2_l_cataclismo",3,4,0],
[114,"vt2_l_massacre",3,4,0],
[116,"vt2_l_vulcao",2,2,0],
[117,"l2_pele",1,1,0],
[121,"vt2_l_pilares",3,4,0],
[125,"vt_l_meteoro",3,4,0],
[133,"l2_furia",4,8,0],
[135,"a_barreira",3,2,400],
[143,"vt2_l_dragao",4,8,0],
[151,"l_furia",4,8,0],
[159,"vt_l_soco",4,8,0],
[167,"vt2_l_brasas",4,8,0],
[175,"vt2_l_cataclismo",4,8,0],
[183,"vt2_l_massacre",4,8,0],
[187,"vt2_l_vulcao",3,4,0],
[188,"l_pele",1,1,0],
[190,"l2_pele",2,2,0],
[198,"vt2_l_pilares",4,8,0],
[200,"l_pele",2,2,0]],"3":[[2,"vt3_l_jab",1,1,0],
[3,"vt2_l_dragao",1,1,0],
[4,"vt_l_soco",1,1,0],
[5,"vt_l_pisao",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[11,"u_ritmo_caca",4,2,600],
[14,"u_ritmo_caca",5,3,900],
[15,"vt3_l_gancho",1,1,0],
[16,"a_mente_afiada",1,1,150],
[17,"a_mente_afiada",2,1,250],
[19,"a_mente_afiada",3,2,400],
[20,"vt3_l_tempestade",1,1,0],
[22,"a_mente_afiada",4,2,600],
[25,"a_mente_afiada",5,3,900],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[28,"vt2_l_brasas",1,1,0],
[29,"vt2_l_pilares",1,1,0],
[30,"vt3_l_pulso",1,1,0],
[31,"l3_furia",1,1,0],
[32,"l2_furia",1,1,0],
[33,"l_furia",1,1,0],
[35,"a_poder_arcano",1,1,150],
[35,"a_poder_arcano",2,1,250],
[37,"a_poder_arcano",3,2,400],
[39,"a_poder_arcano",4,2,600],
[42,"a_poder_arcano",5,3,900],
[47,"a_tempestade",1,5,2000],
[48,"vt3_l_relampago",1,1,0],
[50,"vt3_l_jab",2,2,0],
[52,"l3_furia",2,2,0],
[54,"l2_furia",2,2,0],
[56,"l_furia",2,2,0],
[58,"vt3_l_tempestade",2,2,0],
[60,"vt3_l_ceus",1,1,0],
[61,"vt3_l_ceus",2,2,0],
[63,"vt3_l_relampago",2,2,0],
[67,"vt3_l_jab",3,4,0],
[71,"l3_furia",3,4,0],
[73,"vt2_l_dragao",2,2,0],
[75,"vt3_l_gancho",2,2,0],
[77,"vt_l_soco",2,2,0],
[81,"l2_furia",3,4,0],
[82,"a_barreira",1,1,150],
[83,"a_barreira",2,1,250],
[87,"l_furia",3,4,0],
[88,"l3_pele",1,1,0],
[90,"u_olhos_lince",1,1,150],
[90,"u_olhos_lince",2,1,250],
[92,"u_olhos_lince",3,2,400],
[93,"u_toque_brasgor",1,1,150],
[94,"u_toque_brasgor",2,1,250],
[96,"u_toque_brasgor",3,2,400],
[97,"u_faro_raro",1,1,150],
[98,"u_ima_butim",1,1,150],
[99,"u_ima_butim",2,1,250],
[104,"u_lenda_cacada",1,5,2000],
[108,"vt3_l_tempestade",3,4,0],
[112,"vt3_l_ceus",3,4,0],
[116,"vt3_l_relampago",3,4,0],
[124,"l3_furia",4,8,0],
[126,"vt3_l_pulso",2,2,0],
[134,"vt3_l_jab",4,8,0],
[138,"vt2_l_dragao",3,4,0],
[139,"l2_pele",1,1,0],
[143,"vt3_l_gancho",3,4,0],
[151,"l2_furia",4,8,0],
[153,"a_barreira",3,2,400],
[157,"vt_l_soco",3,4,0],
[159,"l3_pele",2,2,0],
[167,"l_furia",4,8,0],
[175,"vt3_l_tempestade",4,8,0],
[183,"vt3_l_ceus",4,8,0],
[191,"vt3_l_relampago",4,8,0],
[195,"vt3_l_pulso",3,4,0],
[203,"vt2_l_dragao",4,8,0],
[204,"l_pele",1,1,0],
[206,"l2_pele",2,2,0],
[214,"vt3_l_gancho",4,8,0],
[222,"vt_l_soco",4,8,0],
[226,"l3_pele",3,4,0],
[227,"l3_braco",1,1,0],
[235,"vt3_l_pulso",4,8,0],
[237,"l_pele",2,2,0],
[238,"l2_braco",1,1,0],
[242,"l2_pele",3,4,0],
[243,"l_braco",1,1,0],
[251,"l3_pele",4,8,0],
[253,"l3_braco",2,2,0],
[257,"l_pele",3,4,0],
[259,"l2_braco",2,2,0],
[267,"l2_pele",4,8,0],
[269,"l_braco",2,2,0],
[273,"l3_braco",3,4,0],
[281,"l_pele",4,8,0],
[285,"l2_braco",3,4,0],
[289,"l_braco",3,4,0],
[297,"l3_braco",4,8,0],
[299,"u_ima_butim",3,2,400]]},"arqueira":{"1":[[2,"vt_a_perfura",1,1,0],
[5,"vt_a_leque",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[12,"u_ritmo_caca",5,3,900],
[13,"vt_a_veneno",1,1,0],
[14,"a_mente_afiada",1,1,150],
[15,"vt_a_chuva",1,1,0],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt_a_salto",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"vt_a_glacial",1,1,0],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[28,"a_olho_aguia",1,1,0],
[30,"vt_a_foco",1,1,0],
[31,"vt_a_leque",2,2,0],
[32,"a_poder_arcano",1,1,150],
[33,"a_poder_arcano",2,1,250],
[35,"vt_a_trovao",1,1,0],
[36,"a_poder_arcano",3,2,400],
[38,"a_poder_arcano",4,2,600],
[41,"a_poder_arcano",5,3,900],
[46,"a_tempestade",1,5,2000],
[47,"vt_a_tempestade",1,1,0],
[49,"a_olho_aguia",2,2,0],
[51,"vt_a_trovao",2,2,0],
[53,"vt_a_perfura",2,2,0],
[55,"vt_a_lanca",1,1,0],
[58,"vt_a_leque",3,4,0],
[60,"vt_a_lanca",2,2,0],
[62,"vt_a_tempestade",2,2,0],
[64,"vt_a_salto",2,2,0],
[65,"vt_a_fenix",1,1,0],
[66,"u_olhos_lince",1,1,150],
[67,"u_olhos_lince",2,1,250],
[69,"u_olhos_lince",3,2,400],
[70,"u_toque_brasgor",1,1,150],
[71,"u_toque_brasgor",2,1,250],
[73,"u_toque_brasgor",3,2,400],
[74,"u_faro_raro",1,1,150],
[75,"u_ima_butim",1,1,150],
[76,"u_ima_butim",2,1,250],
[81,"u_lenda_cacada",1,5,2000],
[83,"vt_a_fenix",2,2,0],
[84,"a_barreira",1,1,150],
[85,"a_barreira",2,1,250],
[89,"a_olho_aguia",3,4,0],
[93,"vt_a_trovao",3,4,0],
[97,"vt_a_perfura",3,4,0],
[99,"vt_a_foco",2,2,0],
[100,"a_couro",1,1,0]],"2":[[2,"vt2_a_rajada",1,1,0],
[3,"vt_a_perfura",1,1,0],
[5,"vt_a_leque",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[13,"u_ritmo_caca",5,3,900],
[14,"vt2_a_espinhos",1,1,0],
[15,"a_mente_afiada",1,1,150],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt2_a_glacial",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"a_fluxo",1,1,150],
[26,"a_fluxo",2,1,250],
[27,"vt_a_salto",1,1,0],
[28,"vt_a_veneno",1,1,0],
[29,"a2_falcao",1,1,0],
[30,"vt2_a_vento",1,1,0],
[31,"a_olho_aguia",1,1,0],
[32,"a_poder_arcano",1,1,150],
[33,"a_poder_arcano",2,1,250],
[35,"a_poder_arcano",3,2,400],
[37,"a_poder_arcano",4,2,600],
[40,"a_poder_arcano",5,3,900],
[45,"a_tempestade",1,5,2000],
[46,"vt2_a_falcao",1,1,0],
[47,"vt_a_trovao",1,1,0],
[49,"a2_falcao",2,2,0],
[51,"vt_a_leque",2,2,0],
[53,"a_olho_aguia",2,2,0],
[55,"vt2_a_rajada",2,2,0],
[57,"vt2_a_glacial",2,2,0],
[59,"vt2_a_espinhos",2,2,0],
[60,"vt2_a_cometa",1,1,0],
[62,"vt2_a_cometa",2,2,0],
[64,"vt_a_trovao",2,2,0],
[66,"vt2_a_falcao",2,2,0],
[70,"a2_falcao",3,4,0],
[71,"a_barreira",1,1,150],
[72,"a_barreira",2,1,250],
[76,"a_olho_aguia",3,4,0],
[80,"vt_a_leque",3,4,0],
[84,"vt2_a_rajada",3,4,0],
[88,"vt2_a_glacial",3,4,0],
[90,"u_olhos_lince",1,1,150],
[90,"u_olhos_lince",2,1,250],
[92,"u_olhos_lince",3,2,400],
[93,"u_toque_brasgor",1,1,150],
[94,"u_toque_brasgor",2,1,250],
[96,"u_toque_brasgor",3,2,400],
[97,"u_faro_raro",1,1,150],
[98,"u_ima_butim",1,1,150],
[99,"u_ima_butim",2,1,250],
[104,"u_lenda_cacada",1,5,2000],
[108,"vt2_a_espinhos",3,4,0],
[112,"vt2_a_cometa",3,4,0],
[114,"vt2_a_vento",2,2,0],
[118,"vt_a_trovao",3,4,0],
[122,"vt2_a_falcao",3,4,0],
[123,"a2_couro",1,1,0],
[131,"a2_falcao",4,8,0],
[133,"a_barreira",3,2,400],
[141,"a_olho_aguia",4,8,0],
[149,"vt_a_leque",4,8,0],
[157,"vt2_a_rajada",4,8,0],
[165,"vt2_a_glacial",4,8,0],
[173,"vt2_a_espinhos",4,8,0],
[181,"vt2_a_cometa",4,8,0],
[185,"vt2_a_vento",3,4,0],
[193,"vt_a_trovao",4,8,0],
[194,"a_couro",1,1,0],
[196,"a2_couro",2,2,0],
[197,"a2_mira",1,1,0],
[198,"a_mira",1,1,0],
[200,"a_couro",2,2,0]],"3":[[2,"vt3_a_seiva",1,1,0],
[3,"vt2_a_rajada",1,1,0],
[4,"vt_a_perfura",1,1,0],
[5,"vt_a_leque",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[11,"u_ritmo_caca",4,2,600],
[14,"u_ritmo_caca",5,3,900],
[15,"vt3_a_raizes",1,1,0],
[16,"a_mente_afiada",1,1,150],
[17,"a_mente_afiada",2,1,250],
[19,"a_mente_afiada",3,2,400],
[20,"vt3_a_espinhos",1,1,0],
[22,"a_mente_afiada",4,2,600],
[25,"a_mente_afiada",5,3,900],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[28,"vt2_a_glacial",1,1,0],
[29,"vt2_a_espinhos",1,1,0],
[30,"vt3_a_selva",1,1,0],
[31,"a3_instinto",1,1,0],
[32,"a2_falcao",1,1,0],
[33,"a_olho_aguia",1,1,0],
[34,"a_poder_arcano",1,1,150],
[35,"a_poder_arcano",2,1,250],
[37,"a_poder_arcano",3,2,400],
[39,"a_poder_arcano",4,2,600],
[42,"a_poder_arcano",5,3,900],
[47,"a_tempestade",1,5,2000],
[48,"vt3_a_enxame",1,1,0],
[50,"a3_instinto",2,2,0],
[52,"a2_falcao",2,2,0],
[54,"vt3_a_seiva",2,2,0],
[56,"a_olho_aguia",2,2,0],
[58,"vt3_a_espinhos",2,2,0],
[60,"vt3_a_natureza",1,1,0],
[61,"vt3_a_raizes",2,2,0],
[63,"vt3_a_natureza",2,2,0],
[67,"a3_instinto",3,4,0],
[69,"vt3_a_enxame",2,2,0],
[71,"vt_a_leque",2,2,0],
[73,"vt2_a_rajada",2,2,0],
[77,"a2_falcao",3,4,0],
[81,"vt3_a_seiva",3,4,0],
[82,"a_barreira",1,1,150],
[83,"a_barreira",2,1,250],
[87,"a_olho_aguia",3,4,0],
[88,"a3_casca",1,1,0],
[90,"u_olhos_lince",1,1,150],
[90,"u_olhos_lince",2,1,250],
[92,"u_olhos_lince",3,2,400],
[93,"u_toque_brasgor",1,1,150],
[94,"u_toque_brasgor",2,1,250],
[96,"u_toque_brasgor",3,2,400],
[97,"u_faro_raro",1,1,150],
[98,"u_ima_butim",1,1,150],
[99,"u_ima_butim",2,1,250],
[104,"u_lenda_cacada",1,5,2000],
[108,"vt3_a_espinhos",3,4,0],
[112,"vt3_a_raizes",3,4,0],
[116,"vt3_a_natureza",3,4,0],
[124,"a3_instinto",4,8,0],
[126,"vt3_a_selva",2,2,0],
[130,"vt3_a_enxame",3,4,0],
[131,"a2_couro",1,1,0],
[139,"a2_falcao",4,8,0],
[143,"vt_a_leque",3,4,0],
[147,"vt2_a_rajada",3,4,0],
[149,"a_barreira",3,2,400],
[157,"vt3_a_seiva",4,8,0],
[165,"a_olho_aguia",4,8,0],
[167,"a3_casca",2,2,0],
[175,"vt3_a_espinhos",4,8,0],
[183,"vt3_a_raizes",4,8,0],
[191,"vt3_a_natureza",4,8,0],
[195,"vt3_a_selva",3,4,0],
[203,"vt3_a_enxame",4,8,0],
[204,"a_couro",1,1,0],
[206,"a2_couro",2,2,0],
[214,"vt_a_leque",4,8,0],
[222,"vt2_a_rajada",4,8,0],
[223,"a3_mira",1,1,0],
[227,"a3_casca",3,4,0],
[228,"a2_mira",1,1,0],
[236,"vt3_a_selva",4,8,0],
[237,"a_mira",1,1,0],
[239,"a_couro",2,2,0],
[243,"a2_couro",3,4,0],
[245,"a3_mira",2,2,0],
[253,"a3_casca",4,8,0],
[255,"a2_mira",2,2,0],
[257,"a_mira",2,2,0],
[261,"a_couro",3,4,0],
[269,"a2_couro",4,8,0],
[273,"a3_mira",3,4,0],
[277,"a2_mira",3,4,0],
[281,"a_mira",3,4,0],
[289,"a_couro",4,8,0],
[297,"a3_mira",4,8,0],
[299,"u_ima_butim",3,2,400]]},"heroifoice":{"1":[[2,"vt_f_ceifa",1,1,0],
[5,"vt_f_gancho",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[12,"u_ritmo_caca",5,3,900],
[13,"vt_f_colheita",1,1,0],
[14,"a_mente_afiada",1,1,150],
[15,"vt_f_turbilhao",1,1,0],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt_f_marca",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"vt_f_costas",1,1,0],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[28,"f_sede",1,1,0],
[30,"vt_f_pacto",1,1,0],
[31,"vt_f_ceifa",2,2,0],
[32,"a_poder_arcano",1,1,150],
[33,"a_poder_arcano",2,1,250],
[35,"vt_f_sangria",1,1,0],
[36,"a_poder_arcano",3,2,400],
[38,"a_poder_arcano",4,2,600],
[41,"a_poder_arcano",5,3,900],
[46,"a_tempestade",1,5,2000],
[47,"vt_f_espectro",1,1,0],
[49,"vt_f_espectro",2,2,0],
[51,"f_sede",2,2,0],
[53,"vt_f_costas",2,2,0],
[55,"vt_f_necropole",1,1,0],
[56,"vt_f_necropole",2,2,0],
[58,"vt_f_turbilhao",2,2,0],
[60,"vt_f_marca",2,2,0],
[64,"vt_f_ceifa",3,4,0],
[65,"vt_f_execucao",1,1,0],
[66,"u_olhos_lince",1,1,150],
[67,"u_olhos_lince",2,1,250],
[69,"u_olhos_lince",3,2,400],
[70,"u_toque_brasgor",1,1,150],
[71,"u_toque_brasgor",2,1,250],
[73,"u_toque_brasgor",3,2,400],
[74,"u_faro_raro",1,1,150],
[75,"u_ima_butim",1,1,150],
[76,"u_ima_butim",2,1,250],
[81,"u_lenda_cacada",1,5,2000],
[83,"vt_f_execucao",2,2,0],
[84,"a_barreira",1,1,150],
[85,"a_barreira",2,1,250],
[89,"vt_f_execucao",3,4,0],
[93,"f_sede",3,4,0],
[97,"vt_f_espectro",3,4,0],
[99,"vt_f_pacto",2,2,0],
[100,"f_couraca",1,1,0]],"2":[[2,"vt2_f_rasgo",1,1,0],
[3,"vt_f_ceifa",1,1,0],
[5,"vt_f_gancho",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[13,"u_ritmo_caca",5,3,900],
[14,"vt2_f_abismo",1,1,0],
[15,"a_mente_afiada",1,1,150],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt2_f_cadaver",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"a_fluxo",1,1,150],
[26,"a_fluxo",2,1,250],
[27,"vt_f_costas",1,1,0],
[28,"vt_f_turbilhao",1,1,0],
[29,"vt_f_marca",1,1,0],
[30,"vt2_f_ritual",1,1,0],
[31,"f2_sede",1,1,0],
[32,"f_sede",1,1,0],
[33,"a_poder_arcano",1,1,150],
[34,"a_poder_arcano",2,1,250],
[36,"a_poder_arcano",3,2,400],
[38,"a_poder_arcano",4,2,600],
[41,"a_poder_arcano",5,3,900],
[46,"a_tempestade",1,5,2000],
[47,"vt2_f_furia",1,1,0],
[48,"vt_f_espectro",1,1,0],
[50,"f2_sede",2,2,0],
[52,"vt2_f_rasgo",2,2,0],
[54,"f_sede",2,2,0],
[56,"vt2_f_cadaver",2,2,0],
[58,"vt2_f_furia",2,2,0],
[60,"vt2_f_juizo",1,1,0],
[61,"vt2_f_juizo",2,2,0],
[63,"vt_f_ceifa",2,2,0],
[65,"vt_f_execucao",1,1,0],
[66,"vt_f_execucao",2,2,0],
[68,"vt2_f_abismo",2,2,0],
[72,"f2_sede",3,4,0],
[73,"a_barreira",1,1,150],
[74,"a_barreira",2,1,250],
[78,"f_sede",3,4,0],
[82,"vt2_f_rasgo",3,4,0],
[86,"vt2_f_juizo",3,4,0],
[90,"u_olhos_lince",1,1,150],
[90,"u_olhos_lince",2,1,250],
[90,"u_olhos_lince",3,2,400],
[91,"u_toque_brasgor",1,1,150],
[92,"u_toque_brasgor",2,1,250],
[94,"u_toque_brasgor",3,2,400],
[95,"u_faro_raro",1,1,150],
[96,"u_ima_butim",1,1,150],
[97,"u_ima_butim",2,1,250],
[102,"u_lenda_cacada",1,5,2000],
[106,"vt2_f_cadaver",3,4,0],
[110,"vt2_f_furia",3,4,0],
[112,"vt2_f_ritual",2,2,0],
[116,"vt_f_ceifa",3,4,0],
[120,"vt_f_execucao",3,4,0],
[124,"vt2_f_abismo",3,4,0],
[125,"f2_couraca",1,1,0],
[133,"f2_sede",4,8,0],
[135,"a_barreira",3,2,400],
[143,"f_sede",4,8,0],
[151,"vt2_f_rasgo",4,8,0],
[159,"vt2_f_juizo",4,8,0],
[167,"vt2_f_cadaver",4,8,0],
[175,"vt2_f_furia",4,8,0],
[179,"vt2_f_ritual",3,4,0],
[187,"vt_f_ceifa",4,8,0],
[195,"vt_f_execucao",4,8,0],
[196,"f_couraca",1,1,0],
[198,"f2_couraca",2,2,0],
[199,"f2_gume",1,1,0],
[200,"f_gume",1,1,0]],"3":[[2,"vt3_f_vazio",1,1,0],
[3,"vt2_f_rasgo",1,1,0],
[4,"vt_f_ceifa",1,1,0],
[5,"vt_f_gancho",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[11,"u_ritmo_caca",4,2,600],
[14,"u_ritmo_caca",5,3,900],
[15,"vt3_f_grilhoes",1,1,0],
[16,"a_mente_afiada",1,1,150],
[17,"a_mente_afiada",2,1,250],
[19,"a_mente_afiada",3,2,400],
[20,"vt3_f_garras",1,1,0],
[22,"a_mente_afiada",4,2,600],
[25,"a_mente_afiada",5,3,900],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[28,"vt2_f_cadaver",1,1,0],
[29,"vt2_f_abismo",1,1,0],
[30,"vt3_f_manto",1,1,0],
[31,"f3_sede",1,1,0],
[32,"f2_sede",1,1,0],
[33,"f_sede",1,1,0],
[34,"a_poder_arcano",1,1,150],
[35,"a_poder_arcano",2,1,250],
[37,"a_poder_arcano",3,2,400],
[39,"a_poder_arcano",4,2,600],
[42,"a_poder_arcano",5,3,900],
[47,"a_tempestade",1,5,2000],
[48,"vt3_f_danca",1,1,0],
[49,"vt2_f_furia",1,1,0],
[51,"f3_sede",2,2,0],
[53,"f2_sede",2,2,0],
[55,"vt3_f_vazio",2,2,0],
[57,"f_sede",2,2,0],
[59,"vt3_f_garras",2,2,0],
[60,"vt3_f_eclipse",1,1,0],
[61,"vt2_f_juizo",1,1,0],
[63,"vt3_f_eclipse",2,2,0],
[65,"vt3_f_danca",2,2,0],
[69,"f3_sede",3,4,0],
[71,"vt3_f_grilhoes",2,2,0],
[73,"vt2_f_rasgo",2,2,0],
[75,"vt2_f_juizo",2,2,0],
[79,"f2_sede",3,4,0],
[80,"a_barreira",1,1,150],
[81,"a_barreira",2,1,250],
[85,"f_sede",3,4,0],
[89,"vt3_f_vazio",3,4,0],
[90,"u_olhos_lince",1,1,150],
[91,"u_olhos_lince",2,1,250],
[93,"u_olhos_lince",3,2,400],
[94,"u_toque_brasgor",1,1,150],
[95,"u_toque_brasgor",2,1,250],
[97,"u_toque_brasgor",3,2,400],
[98,"u_faro_raro",1,1,150],
[99,"u_ima_butim",1,1,150],
[100,"u_ima_butim",2,1,250],
[105,"u_lenda_cacada",1,5,2000],
[106,"f3_couraca",1,1,0],
[110,"vt3_f_eclipse",3,4,0],
[114,"vt3_f_garras",3,4,0],
[118,"vt3_f_danca",3,4,0],
[126,"f3_sede",4,8,0],
[128,"vt3_f_manto",2,2,0],
[132,"vt3_f_grilhoes",3,4,0],
[136,"vt2_f_rasgo",3,4,0],
[137,"f2_couraca",1,1,0],
[145,"f2_sede",4,8,0],
[149,"vt2_f_juizo",3,4,0],
[151,"a_barreira",3,2,400],
[159,"f_sede",4,8,0],
[167,"vt3_f_vazio",4,8,0],
[169,"f3_couraca",2,2,0],
[177,"vt3_f_eclipse",4,8,0],
[185,"vt3_f_garras",4,8,0],
[193,"vt3_f_danca",4,8,0],
[197,"vt3_f_manto",3,4,0],
[205,"vt3_f_grilhoes",4,8,0],
[213,"vt2_f_rasgo",4,8,0],
[214,"f_couraca",1,1,0],
[216,"f2_couraca",2,2,0],
[224,"vt2_f_juizo",4,8,0],
[225,"f3_gume",1,1,0],
[229,"f3_couraca",3,4,0],
[230,"f2_gume",1,1,0],
[238,"vt3_f_manto",4,8,0],
[239,"f_gume",1,1,0],
[241,"f_couraca",2,2,0],
[245,"f2_couraca",3,4,0],
[247,"f3_gume",2,2,0],
[255,"f3_couraca",4,8,0],
[257,"f2_gume",2,2,0],
[259,"f_gume",2,2,0],
[263,"f_couraca",3,4,0],
[271,"f2_couraca",4,8,0],
[275,"f3_gume",3,4,0],
[279,"f2_gume",3,4,0],
[283,"f_gume",3,4,0],
[291,"f_couraca",4,8,0],
[299,"f3_gume",4,8,0]]},"cavaleiro":{"1":[[2,"vt_corte",1,1,0],
[5,"vt_estocada",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[12,"u_ritmo_caca",5,3,900],
[13,"vt_tormenta",1,1,0],
[14,"a_mente_afiada",1,1,150],
[15,"vt_lua",1,1,0],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt_anel",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"vt_prisao",1,1,0],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[28,"a_poder_arcano",1,1,150],
[29,"a_poder_arcano",2,1,250],
[30,"vt_egide",1,1,0],
[32,"vt_tormenta",2,2,0],
[34,"vt_corte",2,2,0],
[35,"vt_juizo",1,1,0],
[37,"a_poder_arcano",3,2,400],
[39,"a_poder_arcano",4,2,600],
[42,"a_poder_arcano",5,3,900],
[47,"a_tempestade",1,5,2000],
[48,"vt_ciclone",1,1,0],
[50,"vt_ciclone",2,2,0],
[52,"vt_estocada",2,2,0],
[54,"vt_juizo",2,2,0],
[55,"vt_cortes",1,1,0],
[57,"vt_cortes",2,2,0],
[59,"vt_prisao",2,2,0],
[60,"a_barreira",1,1,150],
[61,"a_barreira",2,1,250],
[65,"vt_orbita",1,1,0],
[65,"vt_orbita",2,2,0],
[66,"u_olhos_lince",1,1,150],
[66,"u_olhos_lince",2,1,250],
[68,"u_olhos_lince",3,2,400],
[69,"u_toque_brasgor",1,1,150],
[70,"u_toque_brasgor",2,1,250],
[72,"u_toque_brasgor",3,2,400],
[73,"u_faro_raro",1,1,150],
[74,"u_ima_butim",1,1,150],
[75,"vt_iai",1,1,0],
[76,"u_ima_butim",2,1,250],
[81,"u_lenda_cacada",1,5,2000],
[83,"vt_iai",2,2,0],
[87,"vt_tormenta",3,4,0],
[91,"vt_ciclone",3,4,0],
[95,"vt_corte",3,4,0],
[99,"vt_orbita",3,4,0],
[100,"c_pele_ferro",1,1,0]],"2":[[2,"vt2_c_ruptura",1,1,0],
[3,"vt_corte",1,1,0],
[5,"vt_estocada",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[13,"u_ritmo_caca",5,3,900],
[14,"vt2_c_vendaval",1,1,0],
[15,"a_mente_afiada",1,1,150],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt2_c_martelo",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"a_fluxo",1,1,150],
[26,"a_fluxo",2,1,250],
[27,"vt_tormenta",1,1,0],
[28,"vt_prisao",1,1,0],
[29,"c2_ira",1,1,0],
[30,"vt2_c_bastiao",1,1,0],
[31,"a_poder_arcano",1,1,150],
[32,"a_poder_arcano",2,1,250],
[34,"c2_ira",2,2,0],
[36,"a_poder_arcano",3,2,400],
[38,"a_poder_arcano",4,2,600],
[41,"a_poder_arcano",5,3,900],
[46,"a_tempestade",1,5,2000],
[47,"vt2_c_espectral",1,1,0],
[48,"vt_ciclone",1,1,0],
[50,"vt2_c_espectral",2,2,0],
[52,"vt2_c_ruptura",2,2,0],
[54,"vt2_c_vendaval",2,2,0],
[56,"vt_tormenta",2,2,0],
[58,"vt2_c_martelo",2,2,0],
[60,"vt2_c_cataclismo",1,1,0],
[61,"vt2_c_cataclismo",2,2,0],
[65,"c2_ira",3,4,0],
[67,"vt_ciclone",2,2,0],
[68,"a_barreira",1,1,150],
[69,"a_barreira",2,1,250],
[73,"vt2_c_espectral",3,4,0],
[77,"vt2_c_ruptura",3,4,0],
[81,"vt2_c_vendaval",3,4,0],
[85,"vt2_c_cataclismo",3,4,0],
[89,"vt_tormenta",3,4,0],
[90,"u_olhos_lince",1,1,150],
[91,"u_olhos_lince",2,1,250],
[93,"u_olhos_lince",3,2,400],
[94,"u_toque_brasgor",1,1,150],
[95,"u_toque_brasgor",2,1,250],
[97,"u_toque_brasgor",3,2,400],
[98,"u_faro_raro",1,1,150],
[99,"u_ima_butim",1,1,150],
[100,"u_ima_butim",2,1,250],
[105,"u_lenda_cacada",1,5,2000],
[107,"vt2_c_bastiao",2,2,0],
[108,"c2_armadura",1,1,0],
[116,"c2_ira",4,8,0],
[120,"vt2_c_martelo",3,4,0],
[124,"vt_ciclone",3,4,0],
[126,"a_barreira",3,2,400],
[134,"vt2_c_espectral",4,8,0],
[142,"vt2_c_ruptura",4,8,0],
[150,"vt2_c_vendaval",4,8,0],
[158,"vt2_c_cataclismo",4,8,0],
[162,"vt2_c_bastiao",3,4,0],
[170,"vt_tormenta",4,8,0],
[171,"c_pele_ferro",1,1,0],
[173,"c2_armadura",2,2,0],
[181,"vt2_c_martelo",4,8,0],
[189,"vt_ciclone",4,8,0],
[190,"c2_fe",1,1,0],
[198,"vt2_c_bastiao",4,8,0],
[199,"c_fe_sagrada",1,1,0]],"3":[[2,"vt3_c_escudo",1,1,0],
[3,"vt2_c_ruptura",1,1,0],
[4,"vt_corte",1,1,0],
[5,"vt_estocada",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[11,"u_ritmo_caca",4,2,600],
[14,"u_ritmo_caca",5,3,900],
[15,"vt3_c_inverno",1,1,0],
[16,"a_mente_afiada",1,1,150],
[17,"a_mente_afiada",2,1,250],
[19,"a_mente_afiada",3,2,400],
[20,"vt3_c_muralha",1,1,0],
[22,"a_mente_afiada",4,2,600],
[25,"a_mente_afiada",5,3,900],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[28,"vt2_c_vendaval",1,1,0],
[29,"vt_tormenta",1,1,0],
[30,"vt3_c_egide",1,1,0],
[31,"vt2_c_martelo",1,1,0],
[32,"c3_ira",1,1,0],
[33,"c2_ira",1,1,0],
[34,"a_poder_arcano",1,1,150],
[35,"a_poder_arcano",2,1,250],
[37,"a_poder_arcano",3,2,400],
[39,"a_poder_arcano",4,2,600],
[42,"a_poder_arcano",5,3,900],
[47,"a_tempestade",1,5,2000],
[48,"vt3_c_avalanche",1,1,0],
[49,"vt2_c_espectral",1,1,0],
[51,"c3_ira",2,2,0],
[53,"c2_ira",2,2,0],
[55,"vt3_c_escudo",2,2,0],
[57,"vt3_c_inverno",2,2,0],
[59,"vt3_c_avalanche",2,2,0],
[60,"vt3_c_juizo",1,1,0],
[62,"vt3_c_juizo",2,2,0],
[66,"c3_ira",3,4,0],
[68,"vt3_c_muralha",2,2,0],
[70,"vt2_c_espectral",2,2,0],
[74,"c2_ira",3,4,0],
[76,"vt2_c_ruptura",2,2,0],
[77,"a_barreira",1,1,150],
[78,"a_barreira",2,1,250],
[82,"vt3_c_escudo",3,4,0],
[86,"vt3_c_inverno",3,4,0],
[87,"c3_escudo",1,1,0],
[90,"u_olhos_lince",1,1,150],
[90,"u_olhos_lince",2,1,250],
[91,"u_olhos_lince",3,2,400],
[92,"u_toque_brasgor",1,1,150],
[93,"u_toque_brasgor",2,1,250],
[95,"u_toque_brasgor",3,2,400],
[96,"u_faro_raro",1,1,150],
[97,"u_ima_butim",1,1,150],
[98,"u_ima_butim",2,1,250],
[103,"u_lenda_cacada",1,5,2000],
[107,"vt3_c_juizo",3,4,0],
[111,"vt3_c_avalanche",3,4,0],
[119,"c3_ira",4,8,0],
[121,"vt3_c_egide",2,2,0],
[125,"vt3_c_muralha",3,4,0],
[126,"c2_armadura",1,1,0],
[134,"c2_ira",4,8,0],
[138,"vt2_c_espectral",3,4,0],
[142,"vt2_c_ruptura",3,4,0],
[144,"a_barreira",3,2,400],
[152,"vt3_c_escudo",4,8,0],
[154,"c3_escudo",2,2,0],
[162,"vt3_c_inverno",4,8,0],
[170,"vt3_c_juizo",4,8,0],
[178,"vt3_c_avalanche",4,8,0],
[182,"vt3_c_egide",3,4,0],
[190,"vt3_c_muralha",4,8,0],
[191,"c_pele_ferro",1,1,0],
[193,"c2_armadura",2,2,0],
[201,"vt2_c_espectral",4,8,0],
[209,"vt2_c_ruptura",4,8,0],
[210,"c3_gelo",1,1,0],
[214,"c3_escudo",3,4,0],
[215,"c2_fe",1,1,0],
[223,"vt3_c_egide",4,8,0],
[224,"c_fe_sagrada",1,1,0],
[226,"c_pele_ferro",2,2,0],
[230,"c2_armadura",3,4,0],
[232,"c3_gelo",2,2,0],
[240,"c3_escudo",4,8,0],
[242,"c2_fe",2,2,0],
[244,"c_fe_sagrada",2,2,0],
[248,"c_pele_ferro",3,4,0],
[256,"c2_armadura",4,8,0],
[260,"c3_gelo",3,4,0],
[264,"c2_fe",3,4,0],
[268,"c_fe_sagrada",3,4,0],
[276,"c_pele_ferro",4,8,0],
[284,"c3_gelo",4,8,0],
[292,"c2_fe",4,8,0],
[300,"c_fe_sagrada",4,8,0]]},"magico":{"1":[[2,"vt_m_lanca",1,1,0],
[5,"vt_m_dreno",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[12,"u_ritmo_caca",5,3,900],
[13,"vt_m_inverno",1,1,0],
[14,"a_mente_afiada",1,1,150],
[15,"vt_m_meteoros",1,1,0],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"a_mente_afiada",4,2,600],
[23,"a_mente_afiada",5,3,900],
[24,"a_fluxo",1,1,150],
[25,"vt_m_singular",1,1,0],
[26,"a_fluxo",2,1,250],
[27,"mg_foco",1,1,0],
[29,"vt_m_meteoros",2,2,0],
[30,"vt_m_manto",1,1,0],
[31,"a_poder_arcano",1,1,150],
[32,"a_poder_arcano",2,1,250],
[34,"vt_m_lanca",2,2,0],
[35,"vt_m_portas",1,1,0],
[37,"a_poder_arcano",3,2,400],
[39,"a_poder_arcano",4,2,600],
[42,"a_poder_arcano",5,3,900],
[47,"a_tempestade",1,5,2000],
[49,"vt_m_portas",2,2,0],
[51,"mg_foco",2,2,0],
[55,"vt_m_sol",1,1,0],
[55,"vt_m_sol",2,2,0],
[58,"vt_m_portas",3,4,0],
[62,"vt_m_meteoros",3,4,0],
[63,"a_barreira",1,1,150],
[64,"a_barreira",2,1,250],
[65,"vt_m_decreto",1,1,0],
[66,"u_olhos_lince",1,1,150],
[67,"u_olhos_lince",2,1,250],
[69,"u_olhos_lince",3,2,400],
[70,"u_toque_brasgor",1,1,150],
[71,"u_toque_brasgor",2,1,250],
[73,"u_toque_brasgor",3,2,400],
[74,"u_faro_raro",1,1,150],
[75,"u_ima_butim",1,1,150],
[76,"u_ima_butim",2,1,250],
[81,"u_lenda_cacada",1,5,2000],
[85,"vt_m_sol",3,4,0],
[89,"mg_foco",3,4,0],
[91,"vt_m_singular",2,2,0],
[93,"vt_m_dreno",2,2,0],
[97,"vt_m_lanca",3,4,0],
[99,"vt_m_manto",2,2,0],
[100,"mg_manto",1,1,0]],"2":[[2,"vt2_m_cometa",1,1,0],
[3,"vt_m_lanca",1,1,0],
[5,"vt_m_dreno",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[13,"u_ritmo_caca",5,3,900],
[14,"vt2_m_nevasca",1,1,0],
[15,"a_mente_afiada",1,1,150],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt2_m_corrente",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"a_fluxo",1,1,150],
[26,"a_fluxo",2,1,250],
[27,"vt_m_meteoros",1,1,0],
[28,"vt_m_singular",1,1,0],
[29,"m2_foco",1,1,0],
[30,"vt2_m_coroa",1,1,0],
[31,"mg_foco",1,1,0],
[32,"a_poder_arcano",1,1,150],
[33,"a_poder_arcano",2,1,250],
[35,"a_poder_arcano",3,2,400],
[37,"a_poder_arcano",4,2,600],
[40,"a_poder_arcano",5,3,900],
[45,"a_tempestade",1,5,2000],
[46,"vt2_m_fenda",1,1,0],
[47,"vt_m_portas",1,1,0],
[49,"vt2_m_corrente",2,2,0],
[51,"m2_foco",2,2,0],
[53,"mg_foco",2,2,0],
[55,"vt_m_sol",1,1,0],
[56,"vt_m_portas",2,2,0],
[58,"vt2_m_fenda",2,2,0],
[60,"vt2_m_apocalipse",1,1,0],
[61,"vt2_m_apocalipse",2,2,0],
[63,"vt2_m_cometa",2,2,0],
[65,"vt_m_decreto",1,1,0],
[66,"vt2_m_nevasca",2,2,0],
[68,"vt_m_meteoros",2,2,0],
[72,"m2_foco",3,4,0],
[76,"vt2_m_corrente",3,4,0],
[77,"a_barreira",1,1,150],
[78,"a_barreira",2,1,250],
[82,"mg_foco",3,4,0],
[86,"vt2_m_apocalipse",3,4,0],
[90,"u_olhos_lince",1,1,150],
[90,"u_olhos_lince",2,1,250],
[90,"u_olhos_lince",3,2,400],
[91,"u_toque_brasgor",1,1,150],
[92,"u_toque_brasgor",2,1,250],
[94,"u_toque_brasgor",3,2,400],
[95,"u_faro_raro",1,1,150],
[96,"u_ima_butim",1,1,150],
[97,"u_ima_butim",2,1,250],
[102,"u_lenda_cacada",1,5,2000],
[106,"vt_m_portas",3,4,0],
[110,"vt2_m_fenda",3,4,0],
[114,"vt2_m_cometa",3,4,0],
[116,"vt2_m_coroa",2,2,0],
[120,"vt2_m_nevasca",3,4,0],
[121,"m2_veu",1,1,0],
[129,"m2_foco",4,8,0],
[133,"vt_m_meteoros",3,4,0],
[141,"vt2_m_corrente",4,8,0],
[143,"a_barreira",3,2,400],
[151,"mg_foco",4,8,0],
[159,"vt2_m_apocalipse",4,8,0],
[167,"vt_m_portas",4,8,0],
[175,"vt2_m_fenda",4,8,0],
[179,"vt2_m_coroa",3,4,0],
[187,"vt2_m_cometa",4,8,0],
[195,"vt2_m_nevasca",4,8,0],
[196,"mg_manto",1,1,0],
[198,"m2_veu",2,2,0],
[199,"m2_arcano",1,1,0],
[200,"mg_poder_arcano",1,1,0]],"3":[[2,"vt3_m_onda",1,1,0],
[3,"vt2_m_cometa",1,1,0],
[4,"vt_m_lanca",1,1,0],
[5,"vt_m_dreno",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[11,"u_ritmo_caca",4,2,600],
[14,"u_ritmo_caca",5,3,900],
[15,"vt3_m_redemoinho",1,1,0],
[16,"a_mente_afiada",1,1,150],
[17,"a_mente_afiada",2,1,250],
[19,"a_mente_afiada",3,2,400],
[20,"vt3_m_maremoto",1,1,0],
[22,"a_mente_afiada",4,2,600],
[25,"a_mente_afiada",5,3,900],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[28,"vt2_m_corrente",1,1,0],
[29,"vt2_m_nevasca",1,1,0],
[30,"vt3_m_veu",1,1,0],
[31,"vt_m_meteoros",1,1,0],
[32,"m3_foco",1,1,0],
[33,"m2_foco",1,1,0],
[34,"mg_foco",1,1,0],
[35,"a_poder_arcano",1,1,150],
[36,"a_poder_arcano",2,1,250],
[38,"a_poder_arcano",3,2,400],
[40,"a_poder_arcano",4,2,600],
[43,"a_poder_arcano",5,3,900],
[48,"a_tempestade",1,5,2000],
[49,"vt3_m_tufao",1,1,0],
[50,"vt_m_portas",1,1,0],
[51,"vt2_m_fenda",1,1,0],
[53,"m3_foco",2,2,0],
[55,"vt3_m_maremoto",2,2,0],
[57,"m2_foco",2,2,0],
[59,"mg_foco",2,2,0],
[60,"vt3_m_diluvio",1,1,0],
[61,"vt2_m_apocalipse",1,1,0],
[63,"vt3_m_diluvio",2,2,0],
[65,"vt_m_decreto",1,1,0],
[66,"vt2_m_corrente",2,2,0],
[70,"m3_foco",3,4,0],
[72,"vt3_m_tufao",2,2,0],
[74,"vt3_m_onda",2,2,0],
[76,"vt3_m_redemoinho",2,2,0],
[80,"m2_foco",3,4,0],
[82,"vt2_m_apocalipse",2,2,0],
[86,"vt3_m_maremoto",3,4,0],
[87,"a_barreira",1,1,150],
[88,"a_barreira",2,1,250],
[90,"u_olhos_lince",1,1,150],
[90,"u_olhos_lince",2,1,250],
[92,"u_olhos_lince",3,2,400],
[93,"u_toque_brasgor",1,1,150],
[94,"u_toque_brasgor",2,1,250],
[96,"u_toque_brasgor",3,2,400],
[97,"u_faro_raro",1,1,150],
[98,"u_ima_butim",1,1,150],
[99,"u_ima_butim",2,1,250],
[104,"u_lenda_cacada",1,5,2000],
[108,"mg_foco",3,4,0],
[112,"vt3_m_diluvio",3,4,0],
[113,"m3_veu",1,1,0],
[121,"m3_foco",4,8,0],
[125,"vt2_m_corrente",3,4,0],
[129,"vt3_m_tufao",3,4,0],
[131,"vt3_m_veu",2,2,0],
[135,"vt3_m_onda",3,4,0],
[139,"vt3_m_redemoinho",3,4,0],
[140,"m2_veu",1,1,0],
[148,"m2_foco",4,8,0],
[156,"vt3_m_maremoto",4,8,0],
[160,"vt2_m_apocalipse",3,4,0],
[162,"a_barreira",3,2,400],
[170,"mg_foco",4,8,0],
[178,"vt3_m_diluvio",4,8,0],
[180,"m3_veu",2,2,0],
[188,"vt2_m_corrente",4,8,0],
[196,"vt3_m_tufao",4,8,0],
[200,"vt3_m_veu",3,4,0],
[208,"vt3_m_onda",4,8,0],
[209,"mg_manto",1,1,0],
[211,"m2_veu",2,2,0],
[212,"m3_mares",1,1,0],
[220,"vt3_m_redemoinho",4,8,0],
[228,"vt2_m_apocalipse",4,8,0],
[229,"m2_arcano",1,1,0],
[233,"m3_veu",3,4,0],
[234,"mg_poder_arcano",1,1,0],
[242,"vt3_m_veu",4,8,0],
[244,"mg_manto",2,2,0],
[248,"m2_veu",3,4,0],
[250,"m3_mares",2,2,0],
[252,"m2_arcano",2,2,0],
[260,"m3_veu",4,8,0],
[262,"mg_poder_arcano",2,2,0],
[266,"mg_manto",3,4,0],
[274,"m2_veu",4,8,0],
[278,"m3_mares",3,4,0],
[282,"m2_arcano",3,4,0],
[286,"mg_poder_arcano",3,4,0],
[294,"mg_manto",4,8,0],
[296,"u_ima_butim",3,2,400],
[298,"u_ima_butim",4,2,600]]},"sacerdotisa":{"1":[[2,"vt_s_raio",1,1,0],
[5,"vt_s_cura",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[12,"u_ritmo_caca",5,3,900],
[13,"vt_s_castigo",1,1,0],
[14,"a_mente_afiada",1,1,150],
[15,"vt_s_nova",1,1,0],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt_s_purifica",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"vt_s_fonte",1,1,0],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[29,"vt_s_raio",2,2,0],
[30,"vt_s_bencao",1,1,0],
[31,"s_fe",1,1,0],
[32,"a_poder_arcano",1,1,150],
[33,"a_poder_arcano",2,1,250],
[35,"vt_s_danca",1,1,0],
[36,"a_poder_arcano",3,2,400],
[38,"a_poder_arcano",4,2,600],
[41,"a_poder_arcano",5,3,900],
[46,"a_tempestade",1,5,2000],
[47,"vt_s_milagre",1,1,0],
[49,"s_fe",2,2,0],
[53,"vt_s_raio",3,4,0],
[55,"vt_s_julgamento",1,1,0],
[56,"vt_s_julgamento",2,2,0],
[58,"vt_s_purifica",2,2,0],
[60,"vt_s_milagre",2,2,0],
[62,"vt_s_castigo",2,2,0],
[64,"vt_s_danca",2,2,0],
[65,"vt_s_ira",1,1,0],
[66,"u_olhos_lince",1,1,150],
[67,"u_olhos_lince",2,1,250],
[69,"u_olhos_lince",3,2,400],
[70,"u_toque_brasgor",1,1,150],
[71,"u_toque_brasgor",2,1,250],
[73,"u_toque_brasgor",3,2,400],
[74,"u_faro_raro",1,1,150],
[75,"u_ima_butim",1,1,150],
[76,"u_ima_butim",2,1,250],
[81,"u_lenda_cacada",1,5,2000],
[83,"vt_s_ira",2,2,0],
[87,"vt_s_ira",3,4,0],
[88,"a_barreira",1,1,150],
[89,"a_barreira",2,1,250],
[93,"s_fe",3,4,0],
[97,"vt_s_julgamento",3,4,0],
[99,"vt_s_bencao",2,2,0],
[100,"s_veu",1,1,0]],"2":[[2,"vt2_s_lanca",1,1,0],
[3,"vt_s_raio",1,1,0],
[5,"vt_s_cura",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[13,"u_ritmo_caca",5,3,900],
[14,"vt2_s_prisao",1,1,0],
[15,"a_mente_afiada",1,1,150],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt2_s_florescer",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"a_fluxo",1,1,150],
[26,"a_fluxo",2,1,250],
[27,"vt_s_purifica",1,1,0],
[28,"vt_s_castigo",1,1,0],
[29,"vt_s_nova",1,1,0],
[30,"vt2_s_aurora",1,1,0],
[31,"s2_fe",1,1,0],
[32,"s_fe",1,1,0],
[34,"vt2_s_lanca",2,2,0],
[35,"a_poder_arcano",1,1,150],
[36,"a_poder_arcano",2,1,250],
[38,"a_poder_arcano",3,2,400],
[40,"a_poder_arcano",4,2,600],
[43,"a_poder_arcano",5,3,900],
[48,"a_tempestade",1,5,2000],
[49,"vt2_s_revoada",1,1,0],
[50,"vt_s_milagre",1,1,0],
[52,"s2_fe",2,2,0],
[54,"s_fe",2,2,0],
[55,"vt_s_julgamento",1,1,0],
[57,"vt_s_raio",2,2,0],
[59,"vt2_s_florescer",2,2,0],
[60,"vt2_s_juizo",1,1,0],
[62,"vt2_s_juizo",2,2,0],
[64,"vt2_s_revoada",2,2,0],
[65,"vt_s_ira",1,1,0],
[67,"vt_s_ira",2,2,0],
[71,"s2_fe",3,4,0],
[73,"vt2_s_prisao",2,2,0],
[77,"vt2_s_lanca",3,4,0],
[78,"a_barreira",1,1,150],
[79,"a_barreira",2,1,250],
[83,"s_fe",3,4,0],
[87,"vt2_s_juizo",3,4,0],
[90,"u_olhos_lince",1,1,150],
[90,"u_olhos_lince",2,1,250],
[91,"u_olhos_lince",3,2,400],
[92,"u_toque_brasgor",1,1,150],
[93,"u_toque_brasgor",2,1,250],
[95,"u_toque_brasgor",3,2,400],
[96,"u_faro_raro",1,1,150],
[97,"u_ima_butim",1,1,150],
[98,"u_ima_butim",2,1,250],
[103,"u_lenda_cacada",1,5,2000],
[107,"vt_s_raio",3,4,0],
[111,"vt_s_ira",3,4,0],
[113,"vt2_s_aurora",2,2,0],
[117,"vt2_s_florescer",3,4,0],
[118,"s2_veu",1,1,0],
[126,"s2_fe",4,8,0],
[130,"vt2_s_revoada",3,4,0],
[134,"vt2_s_prisao",3,4,0],
[136,"a_barreira",3,2,400],
[144,"vt2_s_lanca",4,8,0],
[152,"s_fe",4,8,0],
[160,"vt2_s_juizo",4,8,0],
[168,"vt_s_raio",4,8,0],
[176,"vt_s_ira",4,8,0],
[180,"vt2_s_aurora",3,4,0],
[188,"vt2_s_florescer",4,8,0],
[189,"s_veu",1,1,0],
[191,"s2_veu",2,2,0],
[199,"vt2_s_revoada",4,8,0],
[200,"s2_luz",1,1,0]],"3":[[2,"vt3_s_lunar",1,1,0],
[3,"vt2_s_lanca",1,1,0],
[4,"vt_s_raio",1,1,0],
[5,"vt_s_cura",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[11,"u_ritmo_caca",4,2,600],
[14,"u_ritmo_caca",5,3,900],
[15,"vt3_s_espiritos",1,1,0],
[16,"a_mente_afiada",1,1,150],
[17,"a_mente_afiada",2,1,250],
[19,"a_mente_afiada",3,2,400],
[20,"vt3_s_jardim",1,1,0],
[22,"a_mente_afiada",4,2,600],
[25,"a_mente_afiada",5,3,900],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[28,"vt2_s_florescer",1,1,0],
[29,"vt2_s_prisao",1,1,0],
[30,"vt3_s_lua",1,1,0],
[31,"s3_fe",1,1,0],
[32,"s2_fe",1,1,0],
[33,"s_fe",1,1,0],
[34,"a_poder_arcano",1,1,150],
[35,"a_poder_arcano",2,1,250],
[37,"a_poder_arcano",3,2,400],
[39,"a_poder_arcano",4,2,600],
[42,"a_poder_arcano",5,3,900],
[47,"a_tempestade",1,5,2000],
[48,"vt3_s_coro",1,1,0],
[50,"s3_fe",2,2,0],
[52,"vt3_s_lunar",2,2,0],
[54,"s2_fe",2,2,0],
[56,"s_fe",2,2,0],
[58,"vt3_s_jardim",2,2,0],
[60,"vt3_s_luacheia",1,1,0],
[60,"vt2_s_juizo",1,1,0],
[62,"vt3_s_luacheia",2,2,0],
[66,"s3_fe",3,4,0],
[68,"vt2_s_lanca",2,2,0],
[70,"vt2_s_juizo",2,2,0],
[72,"vt3_s_espiritos",2,2,0],
[74,"vt3_s_coro",2,2,0],
[78,"s2_fe",3,4,0],
[82,"vt3_s_lunar",3,4,0],
[83,"a_barreira",1,1,150],
[84,"a_barreira",2,1,250],
[88,"vt3_s_luacheia",3,4,0],
[90,"u_olhos_lince",1,1,150],
[90,"u_olhos_lince",2,1,250],
[92,"u_olhos_lince",3,2,400],
[93,"u_toque_brasgor",1,1,150],
[94,"u_toque_brasgor",2,1,250],
[96,"u_toque_brasgor",3,2,400],
[97,"u_faro_raro",1,1,150],
[98,"u_ima_butim",1,1,150],
[99,"u_ima_butim",2,1,250],
[104,"u_lenda_cacada",1,5,2000],
[108,"s_fe",3,4,0],
[109,"s3_veu",1,1,0],
[117,"s3_fe",4,8,0],
[121,"vt3_s_jardim",3,4,0],
[123,"vt3_s_lua",2,2,0],
[127,"vt2_s_lanca",3,4,0],
[131,"vt2_s_juizo",3,4,0],
[132,"s2_veu",1,1,0],
[136,"vt3_s_espiritos",3,4,0],
[144,"s2_fe",4,8,0],
[148,"vt3_s_coro",3,4,0],
[156,"vt3_s_lunar",4,8,0],
[158,"a_barreira",3,2,400],
[166,"s_fe",4,8,0],
[174,"vt3_s_luacheia",4,8,0],
[176,"s3_veu",2,2,0],
[180,"vt3_s_lua",3,4,0],
[188,"vt3_s_jardim",4,8,0],
[196,"vt2_s_lanca",4,8,0],
[204,"vt2_s_juizo",4,8,0],
[205,"s_veu",1,1,0],
[207,"s2_veu",2,2,0],
[215,"vt3_s_espiritos",4,8,0],
[223,"vt3_s_coro",4,8,0],
[224,"s3_luz",1,1,0],
[228,"s3_veu",3,4,0],
[229,"s2_luz",1,1,0],
[237,"vt3_s_lua",4,8,0],
[238,"s_luz",1,1,0],
[240,"s_veu",2,2,0],
[244,"s2_veu",3,4,0],
[246,"s3_luz",2,2,0],
[254,"s3_veu",4,8,0],
[256,"s2_luz",2,2,0],
[258,"s_luz",2,2,0],
[262,"s_veu",3,4,0],
[270,"s2_veu",4,8,0],
[274,"s3_luz",3,4,0],
[278,"s2_luz",3,4,0],
[282,"s_luz",3,4,0],
[290,"s_veu",4,8,0],
[298,"s3_luz",4,8,0],
[300,"u_ima_butim",3,2,400]]}};
    const itens={"vt_l_soco":["Jab Rápido",1],
"vt_l_pisao":["Pisão de Guerra",1],
"u_ritmo_caca":["Ritmo de Caça","Mestre do Up"],
"vt_l_rajada":["Rajada de Socos",1],
"a_mente_afiada":["Mente Afiada","Arcanista"],
"vt_l_quebra":["Investida do Touro",1],
"vt_l_salto":["Salto do Titã",1],
"vt_l_gancho":["Gancho Ascendente",1],
"a_fluxo":["Fluxo Arcano","Arcanista"],
"vt_l_grito":["Esquiva",1],
"l_furia":["Instinto de Luta",1],
"a_poder_arcano":["Poder Arcano","Arcanista"],
"vt_l_chamas":["Punhos Flamejantes",1],
"a_tempestade":["Tempestade Arcana","Arcanista"],
"vt_l_onda":["Onda de Choque",1],
"vt_l_furia":["Fúria do Titã",1],
"vt_l_meteoro":["Punho Meteoro",1],
"u_olhos_lince":["Faro de Fragmento","Mestre do Up"],
"u_toque_brasgor":["Toque de Brasgor","Mestre do Up"],
"u_faro_raro":["Garimpeiro","Mestre do Up"],
"u_ima_butim":["Ímã de Butim","Mestre do Up"],
"u_lenda_cacada":["Veterano dos Mapas","Mestre do Up"],
"a_barreira":["Barreira Arcana","Arcanista"],
"l_pele":["Guarda Alta",1],
"vt2_l_dragao":["Punho do Dragão",2],
"vt2_l_pilares":["Pilares de Fogo",2],
"vt2_l_brasas":["Tempestade de Brasas",2],
"vt2_l_vulcao":["Coração do Vulcão",2],
"l2_furia":["Fúria do Duelista",2],
"vt2_l_massacre":["Massacre",2],
"vt2_l_cataclismo":["Cataclismo do Titã",2],
"l2_pele":["Pele de Magma",2],
"vt3_l_jab":["Jab Elétrico",3],
"vt3_l_gancho":["Gancho Trovejante",3],
"vt3_l_tempestade":["Tempestade de Punhos",3],
"vt3_l_pulso":["Pulso do Trovão",3],
"l3_furia":["Reflexo do Trovão",3],
"vt3_l_relampago":["Fúria Relâmpago",3],
"vt3_l_ceus":["Punho dos Céus",3],
"l3_pele":["Pele Estática",3],
"l3_braco":["Punho Elétrico",3],
"l2_braco":["Punho de Titã",2],
"l_braco":["Punho de Ferro",1],
"vt_a_perfura":["Flecha Perfurante",1],
"vt_a_leque":["Leque de Flechas",1],
"vt_a_veneno":["Flecha Venenosa",1],
"vt_a_chuva":["Chuva de Flechas",1],
"vt_a_salto":["Salto do Vento",1],
"vt_a_glacial":["Flecha Glacial",1],
"a_olho_aguia":["Olho de Águia",1],
"vt_a_foco":["Foco do Caçador",1],
"vt_a_trovao":["Flecha do Trovão",1],
"vt_a_tempestade":["Tempestade de Flechas",1],
"vt_a_lanca":["Lança Celestial",1],
"vt_a_fenix":["Flecha da Fênix",1],
"a_couro":["Couro de Patrulheira",1],
"vt2_a_rajada":["Rajada Tripla",2],
"vt2_a_espinhos":["Flecha de Espinhos",2],
"vt2_a_glacial":["Chuva Glacial",2],
"a2_falcao":["Olhos do Falcão",2],
"vt2_a_vento":["Espírito do Vento",2],
"vt2_a_falcao":["Falcão Espiritual",2],
"vt2_a_cometa":["Flecha do Cometa",2],
"a2_couro":["Couro Élfico",2],
"a2_mira":["Mira Perfeita",2],
"a_mira":["Mira Certeira",1],
"vt3_a_seiva":["Flecha de Seiva",3],
"vt3_a_raizes":["Raízes Vivas",3],
"vt3_a_espinhos":["Chuva de Espinhos",3],
"vt3_a_selva":["Espírito da Selva",3],
"a3_instinto":["Instinto Selvagem",3],
"vt3_a_enxame":["Enxame Venenoso",3],
"vt3_a_natureza":["Fúria da Natureza",3],
"a3_casca":["Casca de Carvalho",3],
"a3_mira":["Mira da Selva",3],
"vt_f_ceifa":["Ceifada",1],
"vt_f_gancho":["Gancho Sombrio",1],
"vt_f_colheita":["Colheita de Almas",1],
"vt_f_turbilhao":["Turbilhão da Foice",1],
"vt_f_marca":["Marca da Morte",1],
"vt_f_costas":["Golpe Pelas Costas",1],
"f_sede":["Sede de Sangue",1],
"vt_f_pacto":["Pacto de Sangue",1],
"vt_f_sangria":["Sangria",1],
"vt_f_espectro":["Ceifador Espectral",1],
"vt_f_necropole":["Necrópole",1],
"vt_f_execucao":["Execução",1],
"f_couraca":["Couraça de Ossos",1],
"vt2_f_rasgo":["Rasgo Carmesim",2],
"vt2_f_abismo":["Correntes do Abismo",2],
"vt2_f_cadaver":["Explosão de Cadáveres",2],
"vt2_f_ritual":["Ritual Sombrio",2],
"f2_sede":["Fome Carmesim",2],
"vt2_f_furia":["Fúria do Ceifador",2],
"vt2_f_juizo":["Juízo do Ceifador",2],
"f2_couraca":["Couraça do Ceifador",2],
"f2_gume":["Gume do Abismo",2],
"f_gume":["Gume Negro",1],
"vt3_f_vazio":["Corte do Vazio",3],
"vt3_f_grilhoes":["Grilhões Sombrios",3],
"vt3_f_garras":["Garras do Abismo",3],
"vt3_f_manto":["Manto do Vazio",3],
"f3_sede":["Fome do Vazio",3],
"vt3_f_danca":["Dança da Morte",3],
"vt3_f_eclipse":["Eclipse do Ceifador",3],
"f3_couraca":["Couraça Sombria",3],
"f3_gume":["Gume do Vazio",3],
"vt_corte":["Corte do Vazio",1],
"vt_estocada":["Estocada Relâmpago",1],
"vt_tormenta":["Tormenta de Aço",1],
"vt_lua":["Lua Carmesim",1],
"vt_anel":["Anel de Espadas",1],
"vt_prisao":["Prisão de Lâminas",1],
"vt_egide":["Égide Sagrada",1],
"vt_juizo":["Juízo Celestial",1],
"vt_ciclone":["Ciclone Carmesim",1],
"vt_cortes":["Mil Cortes Suspensos",1],
"vt_orbita":["Órbita Soberana",1],
"vt_iai":["Iai: Céu Partido",1],
"c_pele_ferro":["Pele de Ferro",1],
"vt2_c_ruptura":["Ruptura Sísmica",2],
"vt2_c_vendaval":["Vendaval de Lâminas",2],
"vt2_c_martelo":["Martelo Celestial",2],
"c2_ira":["Ira Justa",2],
"vt2_c_bastiao":["Bastião Divino",2],
"vt2_c_espectral":["Tempestade Espectral",2],
"vt2_c_cataclismo":["Cataclismo Sagrado",2],
"c2_armadura":["Armadura Sagrada",2],
"c2_fe":["Fé Inabalável",2],
"c_fe_sagrada":["Fé Sagrada",1],
"vt3_c_escudo":["Investida do Escudo Real",3],
"vt3_c_inverno":["Leque da Guarda Real",3],
"vt3_c_muralha":["Juramento de Aço",3],
"vt3_c_egide":["Estandarte do Rei",3],
"c3_ira":["Fúria do Guardião",3],
"vt3_c_avalanche":["Cavalgada Real",3],
"vt3_c_juizo":["Decreto do Rei",3],
"c3_escudo":["Escudo Real",3],
"c3_gelo":["Aço Real",3],
"vt_m_lanca":["Lança Ígnea",1],
"vt_m_dreno":["Drenagem Sombria",1],
"vt_m_inverno":["Inverno Eterno",1],
"vt_m_meteoros":["Meteoros",1],
"vt_m_singular":["Singularidade",1],
"mg_foco":["Foco Arcano",1],
"vt_m_manto":["Manto Arcano",1],
"vt_m_portas":["Portas do Infinito",1],
"vt_m_sol":["Sol do Fim",1],
"vt_m_decreto":["Decreto de Morte",1],
"mg_manto":["Manto Etéreo",1],
"vt2_m_cometa":["Cometa Arcano",2],
"vt2_m_nevasca":["Nevasca Eterna",2],
"vt2_m_corrente":["Corrente Arcana",2],
"m2_foco":["Foco Absoluto",2],
"vt2_m_coroa":["Coroa Estelar",2],
"vt2_m_fenda":["Fenda do Vazio",2],
"vt2_m_apocalipse":["Apocalipse Ígneo",2],
"m2_veu":["Véu Etéreo",2],
"m2_arcano":["Arcano Supremo",2],
"mg_poder_arcano":["Poder Arcano",1],
"vt3_m_onda":["Onda das Marés",3],
"vt3_m_redemoinho":["Redemoinho",3],
"vt3_m_maremoto":["Maremoto",3],
"vt3_m_veu":["Véu das Marés",3],
"m3_foco":["Olho da Tempestade",3],
"vt3_m_tufao":["Tufão",3],
"vt3_m_diluvio":["Dilúvio",3],
"m3_veu":["Véu de Bruma",3],
"m3_mares":["Poder das Marés",3],
"vt_s_raio":["Raio Solar",1],
"vt_s_cura":["Luz Curativa",1],
"vt_s_castigo":["Castigo Sagrado",1],
"vt_s_nova":["Nova Sagrada",1],
"vt_s_purifica":["Purificação",1],
"vt_s_fonte":["Fonte da Vida",1],
"vt_s_bencao":["Bênção do Sol",1],
"s_fe":["Fé Inabalável",1],
"vt_s_danca":["Dança Solar",1],
"vt_s_milagre":["Milagre",1],
"vt_s_julgamento":["Julgamento Divino",1],
"vt_s_ira":["Ira do Sol",1],
"s_veu":["Véu Sagrado",1],
"vt2_s_lanca":["Lança Celeste",2],
"vt2_s_prisao":["Prisão Celestial",2],
"vt2_s_florescer":["Florescer da Vida",2],
"vt2_s_aurora":["Aurora Celeste",2],
"s2_fe":["Fé Radiante",2],
"vt2_s_revoada":["Revoada Celeste",2],
"vt2_s_juizo":["Juízo Celestial",2],
"s2_veu":["Manto Celestial",2],
"s2_luz":["Luz Celeste",2],
"vt3_s_lunar":["Raio Lunar",3],
"vt3_s_espiritos":["Chamas Espirituais",3],
"vt3_s_jardim":["Jardim Lunar",3],
"vt3_s_lua":["Bênção da Lua",3],
"s3_fe":["Fé Lunar",3],
"vt3_s_coro":["Coro Celestial",3],
"vt3_s_luacheia":["Lua Cheia",3],
"s3_veu":["Véu Prateado",3],
"s3_luz":["Luz da Lua",3],
"s_luz":["Luz Interior",1]};
    // Técnicas por classe: identificador, nome, tier, nível, papel, %/s teórico e prioridades (área, PvP, defesa).
    const catalogo={"cavaleiro":[["c_fe_sagrada","Fé Sagrada",1,10,"base",0,0],
["c_pele_ferro","Pele de Ferro",1,25,"vida",0,0],
["vt_corte","Corte do Vazio",1,1,"ataque",52.22,0],
["vt_estocada","Estocada Relâmpago",1,5,"ataque",50.0,2],
["vt_tormenta","Tormenta de Aço",1,10,"ataque",63.0,1],
["vt_lua","Lua Carmesim",1,15,"ataque",28.89,0],
["vt_anel","Anel de Espadas",1,20,"ataque",32.0,1],
["vt_prisao","Prisão de Lâminas",1,25,"ataque",37.92,2],
["vt_egide","Égide Sagrada",1,30,"reforço",0.0,4],
["vt_juizo","Juízo Celestial",1,35,"ataque",40.0,0],
["vt_ciclone","Ciclone Carmesim",1,45,"ataque",54.38,1],
["vt_cortes","Mil Cortes Suspensos",1,55,"ataque",44.44,0],
["vt_orbita","Órbita Soberana",1,65,"ataque",50.91,1],
["vt_iai","Iai: Céu Partido",1,75,"ataque",50.0,0],
["c2_fe","Fé Inabalável",2,10,"base",0,0],
["c2_ira","Ira Justa",2,20,"crit",0,0],
["c2_armadura","Armadura Sagrada",2,25,"vida",0,0],
["vt2_c_ruptura","Ruptura Sísmica",2,1,"ataque",78.4,1],
["vt2_c_vendaval","Vendaval de Lâminas",2,10,"ataque",77.0,1],
["vt2_c_martelo","Martelo Celestial",2,20,"ataque",55.58,2],
["vt2_c_bastiao","Bastião Divino",2,30,"reforço",0.0,0],
["vt2_c_espectral","Tempestade Espectral",2,45,"ataque",78.67,1],
["vt2_c_cataclismo","Cataclismo Sagrado",2,60,"ataque",74.65,1],
["c3_gelo","Aço Real",3,10,"base",0,0],
["c3_ira","Fúria do Guardião",3,20,"crit",0,0],
["c3_escudo","Escudo Real",3,25,"vida",0,0],
["vt3_c_escudo","Investida do Escudo Real",3,1,"ataque",112.6,2],
["vt3_c_inverno","Leque da Guarda Real",3,10,"ataque",111.85,1],
["vt3_c_muralha","Juramento de Aço",3,20,"ataque",83.43,2],
["vt3_c_egide","Estandarte do Rei",3,30,"reforço",0.0,0],
["vt3_c_avalanche","Cavalgada Real",3,45,"ataque",108.6,1],
["vt3_c_juizo","Decreto do Rei",3,60,"ataque",111.72,1]],"magico":[["mg_poder_arcano","Poder Arcano",1,10,"base",0,0],
["mg_foco","Foco Arcano",1,25,"crit",0,0],
["mg_manto","Manto Etéreo",1,30,"vida",0,0],
["vt_m_lanca","Lança Ígnea",1,1,"ataque",42.86,0],
["vt_m_dreno","Drenagem Sombria",1,5,"ataque",25.71,0],
["vt_m_inverno","Inverno Eterno",1,10,"ataque",16.0,3],
["vt_m_meteoros","Meteoros",1,15,"ataque",54.55,1],
["vt_m_pulso","Pulso Vital",1,20,"utilidade",0.0,6],
["vt_m_singular","Singularidade",1,25,"ataque",27.69,3],
["vt_m_manto","Manto Arcano",1,30,"reforço",0.0,0],
["vt_m_portas","Portas do Infinito",1,35,"ataque",66.67,1],
["vt_m_hora","Hora Zero",1,45,"utilidade",0.0,2],
["vt_m_sol","Sol do Fim",1,55,"ataque",53.57,1],
["vt_m_decreto","Decreto de Morte",1,65,"utilidade",0.0,0],
["m2_arcano","Arcano Supremo",2,10,"base",0,0],
["m2_foco","Foco Absoluto",2,25,"crit",0,0],
["m2_veu","Véu Etéreo",2,30,"vida",0,0],
["vt2_m_cometa","Cometa Arcano",2,1,"ataque",60.71,0],
["vt2_m_nevasca","Nevasca Eterna",2,10,"ataque",56.54,3],
["vt2_m_corrente","Corrente Arcana",2,20,"ataque",89.86,1],
["vt2_m_coroa","Coroa Estelar",2,30,"reforço",0.0,0],
["vt2_m_fenda","Fenda do Vazio",2,45,"ataque",64.4,0],
["vt2_m_apocalipse","Apocalipse Ígneo",2,60,"ataque",73.0,1],
["m3_mares","Poder das Marés",3,10,"base",0,0],
["m3_foco","Olho da Tempestade",3,25,"crit",0,0],
["m3_veu","Véu de Bruma",3,30,"vida",0,0],
["vt3_m_onda","Onda das Marés",3,1,"ataque",83.29,0],
["vt3_m_redemoinho","Redemoinho",3,10,"ataque",79.38,3],
["vt3_m_maremoto","Maremoto",3,20,"ataque",131.0,3],
["vt3_m_veu","Véu das Marés",3,30,"reforço",0.0,0],
["vt3_m_tufao","Tufão",3,45,"ataque",88.8,0],
["vt3_m_diluvio","Dilúvio",3,60,"ataque",121.81,1]],"arqueira":[["a_mira","Mira Certeira",1,10,"base",0,0],
["a_olho_aguia","Olho de Águia",1,20,"crit",0,0],
["a_couro","Couro de Patrulheira",1,25,"vida",0,0],
["vt_a_perfura","Flecha Perfurante",1,1,"ataque",53.33,0],
["vt_a_leque","Leque de Flechas",1,5,"ataque",83.33,1],
["vt_a_veneno","Flecha Venenosa",1,10,"ataque",41.25,0],
["vt_a_chuva","Chuva de Flechas",1,15,"ataque",36.36,1],
["vt_a_salto","Salto do Vento",1,20,"ataque",42.22,2],
["vt_a_glacial","Flecha Glacial",1,25,"ataque",23.33,6],
["vt_a_foco","Foco do Caçador",1,30,"reforço",0.0,0],
["vt_a_trovao","Flecha do Trovão",1,35,"ataque",60.0,3],
["vt_a_tempestade","Tempestade de Flechas",1,45,"ataque",44.0,1],
["vt_a_lanca","Lança Celestial",1,55,"ataque",45.83,2],
["vt_a_fenix","Flecha da Fênix",1,65,"ataque",42.0,1],
["a2_mira","Mira Perfeita",2,10,"base",0,0],
["a2_falcao","Olhos do Falcão",2,20,"crit",0,0],
["a2_couro","Couro Élfico",2,25,"vida",0,0],
["vt2_a_rajada","Rajada Tripla",2,1,"ataque",82.8,0],
["vt2_a_espinhos","Flecha de Espinhos",2,10,"ataque",67.33,0],
["vt2_a_glacial","Chuva Glacial",2,20,"ataque",70.15,3],
["vt2_a_vento","Espírito do Vento",2,30,"reforço",0.0,0],
["vt2_a_falcao","Falcão Espiritual",2,45,"ataque",58.67,2],
["vt2_a_cometa","Flecha do Cometa",2,60,"ataque",65.25,1],
["a3_mira","Mira da Selva",3,10,"base",0,0],
["a3_instinto","Instinto Selvagem",3,20,"crit",0,0],
["a3_casca","Casca de Carvalho",3,25,"vida",0,0],
["vt3_a_seiva","Flecha de Seiva",3,1,"ataque",132.8,0],
["vt3_a_raizes","Raízes Vivas",3,10,"ataque",108.23,2],
["vt3_a_espinhos","Chuva de Espinhos",3,20,"ataque",116.21,1],
["vt3_a_selva","Espírito da Selva",3,30,"reforço",0.0,0],
["vt3_a_enxame","Enxame Venenoso",3,45,"ataque",89.8,1],
["vt3_a_natureza","Fúria da Natureza",3,60,"ataque",102.66,1]],"heroifoice":[["f_gume","Gume Negro",1,10,"base",0,0],
["f_sede","Sede de Sangue",1,20,"crit",0,0],
["f_couraca","Couraça de Ossos",1,25,"vida",0,0],
["vt_f_ceifa","Ceifada",1,1,"ataque",66.44,0],
["vt_f_gancho","Gancho Sombrio",1,5,"ataque",27.86,6],
["vt_f_colheita","Colheita de Almas",1,10,"ataque",26.0,1],
["vt_f_turbilhao","Turbilhão da Foice",1,15,"ataque",39.0,1],
["vt_f_marca","Marca da Morte",1,20,"ataque",37.82,2],
["vt_f_costas","Golpe Pelas Costas",1,25,"ataque",49.11,2],
["vt_f_pacto","Pacto de Sangue",1,30,"reforço",0.0,0],
["vt_f_sangria","Sangria",1,35,"ataque",25.07,0],
["vt_f_espectro","Ceifador Espectral",1,45,"ataque",58.5,1],
["vt_f_necropole","Necrópole",1,55,"ataque",42.25,1],
["vt_f_execucao","Execução",1,65,"ataque",65.0,2],
["f2_gume","Gume do Abismo",2,10,"base",0,0],
["f2_sede","Fome Carmesim",2,20,"crit",0,0],
["f2_couraca","Couraça do Ceifador",2,25,"vida",0,0],
["vt2_f_rasgo","Rasgo Carmesim",2,1,"ataque",89.6,0],
["vt2_f_abismo","Correntes do Abismo",2,10,"ataque",64.77,3],
["vt2_f_cadaver","Explosão de Cadáveres",2,20,"ataque",81.64,1],
["vt2_f_ritual","Ritual Sombrio",2,30,"reforço",0.0,0],
["vt2_f_furia","Fúria do Ceifador",2,45,"ataque",77.9,0],
["vt2_f_juizo","Juízo do Ceifador",2,60,"ataque",85.12,1],
["f3_gume","Gume do Vazio",3,10,"base",0,0],
["f3_sede","Fome do Vazio",3,20,"crit",0,0],
["f3_couraca","Couraça Sombria",3,25,"vida",0,0],
["vt3_f_vazio","Corte do Vazio",3,1,"ataque",128.8,0],
["vt3_f_grilhoes","Grilhões Sombrios",3,10,"ataque",90.38,2],
["vt3_f_garras","Garras do Abismo",3,20,"ataque",112.0,1],
["vt3_f_manto","Manto do Vazio",3,30,"reforço",0.0,0],
["vt3_f_danca","Dança da Morte",3,45,"ataque",107.65,3],
["vt3_f_eclipse","Eclipse do Ceifador",3,60,"ataque",116.62,1]],"lutador":[["l_braco","Punho de Ferro",1,10,"base",0,0],
["l_furia","Instinto de Luta",1,20,"crit",0,0],
["l_pele","Guarda Alta",1,25,"vida",0,0],
["vt_l_soco","Jab Rápido",1,1,"ataque",78.0,0],
["vt_l_pisao","Pisão de Guerra",1,5,"ataque",22.86,1],
["vt_l_rajada","Rajada de Socos",1,10,"ataque",39.0,0],
["vt_l_quebra","Investida do Touro",1,15,"ataque",38.0,2],
["vt_l_salto","Salto do Titã",1,20,"ataque",34.18,0],
["vt_l_gancho","Gancho Ascendente",1,25,"ataque",45.56,2],
["vt_l_grito","Esquiva",1,30,"reforço",0.0,6],
["vt_l_chamas","Punhos Flamejantes",1,35,"ataque",23.14,0],
["vt_l_onda","Onda de Choque",1,45,"ataque",51.5,1],
["vt_l_furia","Fúria do Titã",1,55,"ataque",37.0,1],
["vt_l_meteoro","Punho Meteoro",1,65,"ataque",57.0,0],
["l2_braco","Punho de Titã",2,10,"base",0,0],
["l2_furia","Fúria do Duelista",2,20,"crit",0,0],
["l2_pele","Pele de Magma",2,25,"vida",0,0],
["vt2_l_dragao","Punho do Dragão",2,1,"ataque",93.2,0],
["vt2_l_pilares","Pilares de Fogo",2,10,"ataque",58.46,1],
["vt2_l_brasas","Tempestade de Brasas",2,20,"ataque",75.21,1],
["vt2_l_vulcao","Coração do Vulcão",2,30,"reforço",0.0,0],
["vt2_l_massacre","Massacre",2,45,"ataque",68.85,0],
["vt2_l_cataclismo","Cataclismo do Titã",2,60,"ataque",75.0,1],
["l3_braco","Punho Elétrico",3,10,"base",0,0],
["l3_furia","Reflexo do Trovão",3,20,"crit",0,0],
["l3_pele","Pele Estática",3,25,"vida",0,0],
["vt3_l_jab","Jab Elétrico",3,1,"ataque",168.0,0],
["vt3_l_gancho","Gancho Trovejante",3,10,"ataque",81.85,2],
["vt3_l_tempestade","Tempestade de Punhos",3,20,"ataque",102.93,1],
["vt3_l_pulso","Pulso do Trovão",3,30,"reforço",0.0,0],
["vt3_l_relampago","Fúria Relâmpago",3,45,"ataque",95.25,3],
["vt3_l_ceus","Punho dos Céus",3,60,"ataque",102.66,1]],"sacerdotisa":[["s_luz","Luz Interior",1,10,"base",0,0],
["s_fe","Fé Inabalável",1,20,"crit",0,0],
["s_veu","Véu Sagrado",1,25,"vida",0,0],
["vt_s_raio","Raio Solar",1,1,"ataque",51.11,0],
["vt_s_cura","Luz Curativa",1,5,"utilidade",0.0,6],
["vt_s_castigo","Castigo Sagrado",1,10,"ataque",22.5,0],
["vt_s_nova","Nova Sagrada",1,15,"ataque",16.0,1],
["vt_s_purifica","Purificação",1,20,"ataque",27.27,2],
["vt_s_fonte","Fonte da Vida",1,25,"ataque",14.06,3],
["vt_s_bencao","Bênção do Sol",1,30,"reforço",0.0,0],
["vt_s_danca","Dança Solar",1,35,"ataque",21.43,1],
["vt_s_milagre","Milagre",1,45,"ataque",27.27,7],
["vt_s_julgamento","Julgamento Divino",1,55,"ataque",32.5,0],
["vt_s_ira","Ira do Sol",1,65,"ataque",50.0,1],
["s2_luz","Luz Celeste",2,10,"base",0,0],
["s2_fe","Fé Radiante",2,20,"crit",0,0],
["s2_veu","Manto Celestial",2,25,"vida",0,0],
["vt2_s_lanca","Lança Celeste",2,1,"ataque",68.8,0],
["vt2_s_prisao","Prisão Celestial",2,10,"ataque",40.77,2],
["vt2_s_florescer","Florescer da Vida",2,20,"ataque",45.0,1],
["vt2_s_aurora","Aurora Celeste",2,30,"reforço",0.0,0],
["vt2_s_revoada","Revoada Celeste",2,45,"ataque",41.0,1],
["vt2_s_juizo","Juízo Celestial",2,60,"ataque",65.44,1],
["s3_luz","Luz da Lua",3,10,"base",0,0],
["s3_fe","Fé Lunar",3,20,"crit",0,0],
["s3_veu","Véu Prateado",3,25,"vida",0,0],
["vt3_s_lunar","Raio Lunar",3,1,"ataque",111.4,0],
["vt3_s_espiritos","Chamas Espirituais",3,10,"ataque",63.54,0],
["vt3_s_jardim","Jardim Lunar",3,20,"ataque",69.25,3],
["vt3_s_lua","Bênção da Lua",3,30,"reforço",0.0,0],
["vt3_s_coro","Coro Celestial",3,45,"ataque",63.1,1],
["vt3_s_luacheia","Lua Cheia",3,60,"ataque",100.38,3]]};
    // T4 (3.43.44): técnicas e passivas do Tier 4 conforme data_skills; área/PvP marcados pela descrição.
    Object.entries({
cavaleiro:[["vt4_c_lanca","Lança do Firmamento",4,1,"ataque",157.4,1],["vt4_c_cruz","Cruz do Firmamento",4,10,"ataque",226.46,1],["vt4_c_estrelas","Julgamento Estelar",4,20,"ataque",112.64,2],["vt4_c_aureola","Auréola do Paladino",4,30,"reforço",0,4],["vt4_c_tempestade","Tempestade Celeste",4,45,"ataque",147.3,1],["vt4_c_firmamento","Queda do Firmamento",4,60,"ataque",150.63,1],["c4_fe","Fé do Firmamento",4,10,"base",0,0],["c4_ira","Julgamento Celeste",4,20,"crit",0,0],["c4_armadura","Armadura Estelar",4,25,"vida",0,0]],
magico:[["vt4_m_estrela","Estrela Cadente",4,1,"ataque",112.14,2],["vt4_m_gravidade","Poço Gravitacional",4,10,"ataque",108.62,1],["vt4_m_raios","Tempestade do Vazio",4,20,"ataque",253.14,2],["vt4_m_relogio","Relógio Cósmico",4,30,"reforço",0,4],["vt4_m_sinfonia","Sinfonia Cósmica",4,45,"ataque",120.45,1],["vt4_m_bigbang","Big Bang",4,60,"ataque",167.59,2],["m4_cosmos","Poder Cósmico",4,10,"base",0,0],["m4_foco","Olhar do Vazio",4,25,"crit",0,0],["m4_veu","Véu das Estrelas",4,30,"vida",0,0]],
arqueira:[["vt4_a_gelida","Flecha Estelar Gélida",4,1,"ataque",186.2,1],["vt4_a_ardente","Chuva Ardente",4,10,"ataque",148.92,2],["vt4_a_prisma","Flecha Prismática",4,20,"ataque",156.64,1],["vt4_a_constelacao","Constelação",4,30,"reforço",0,4],["vt4_a_estrelas","Rajada de Estrelas",4,45,"ataque",121.45,1],["vt4_a_supernova","Supernova",4,60,"ataque",138.84,1],["a4_mira","Mira Estelar",4,10,"base",0,0],["a4_olho","Olho da Constelação",4,20,"crit",0,0],["a4_manto","Manto Celeste",4,25,"vida",0,0]],
heroifoice:[["vt4_f_ossos","Ceifa dos Ossos",4,1,"ataque",180.8,2],["vt4_f_profano","Ritual Profano",4,10,"ataque",123.85,2],["vt4_f_berserk","Berserk Sangrento",4,20,"ataque",151.71,1],["vt4_f_coroa","Coroa de Ossos",4,30,"reforço",0,4],["vt4_f_colheita","Colheita Sangrenta",4,45,"ataque",146.05,1],["vt4_f_apocalipse","Apocalipse do Ceifador",4,60,"ataque",222.81,1],["f4_gume","Gume Sangrento",4,10,"base",0,0],["f4_sede","Sede de Ossos",4,20,"crit",0,0],["f4_couraca","Couraça de Ossos",4,25,"vida",0,0]],
lutador:[["vt4_l_magma","Soco de Magma",4,1,"ataque",235,2],["vt4_l_terremoto","Terremoto",4,10,"ataque",112.62,1],["vt4_l_vulcanico","Salto Vulcânico",4,20,"ataque",138.86,1],["vt4_l_coracao","Coração de Magma",4,30,"reforço",0,4],["vt4_l_milpunhos","Mil Punhos de Magma",4,45,"ataque",129.25,1],["vt4_l_colosso","Colosso de Magma",4,60,"ataque",138.81,1],["l4_braco","Punho de Magma",4,10,"base",0,0],["l4_furia","Fúria do Colosso",4,20,"crit",0,0],["l4_pele","Pele de Rocha",4,25,"vida",0,0]],
sacerdotisa:[["vt4_s_vida","Raio da Vida",4,1,"ataque",156,2],["vt4_s_vinhas","Vinhas Sagradas",4,10,"ataque",87.77,2],["vt4_s_floresta","Floresta Sagrada",4,20,"ataque",109.88,1],["vt4_s_arvore","Árvore da Vida",4,30,"reforço",0,4],["vt4_s_revoada","Revoada da Vida",4,45,"ataque",86.35,1],["vt4_s_genese","Gênese",4,60,"ataque",135.28,1],["s4_luz","Luz da Vida",4,10,"base",0,0],["s4_fe","Fé Florescente",4,20,"crit",0,0],["s4_veu","Casca Sagrada",4,25,"vida",0,0]]}).forEach(([cl,lista])=>catalogo[cl].push(...lista));
    const nomes={sacerdotisa:'Sacerdotisa',magico:'Mágico',lutador:'Lutador',arqueira:'Arqueira',heroifoice:'Ceifador',cavaleiro:'Cavaleiro'};
    for(const lista of Object.values(catalogo))for(const [id,n,t] of lista)itens[id]=[n,t];
    Object.assign(itens,{
        d_chave_mestra:['Chave Mestra','Delver'],d_saqueador:['Saqueador','Delver'],d_pele_pedra:['Pele de Pedra','Delver'],
        d_folego_heroi:['Fôlego de Herói','Delver'],d_pe_leve:['Pé Leve','Delver'],d_lenda_masmorra:['Lenda da Masmorra','Delver'],
        j_maos_ourives:['Mãos de Ourives','Joalheiro'],j_olho_clinico:['Olho Clínico','Joalheiro'],
        j_pechincha:['Pechincha','Joalheiro'],j_obra_prima:['Obra-Prima','Joalheiro'],
        g_passo_arena:['Passo de Arena','Gladiador'],g_folego_arena:['Fôlego de Arena','Gladiador'],g_pele_dura:['Pele Dura','Gladiador'],g_golpe_sujo:['Golpe Sujo','Gladiador'],g_vigor_campeao:['Vigor de Campeão','Gladiador'],
        g_campeao_coliseu:['Campeão do Coliseu','Gladiador']
    });
    // 3.43.44: ordem da barra = prioridade de uso. O bot dispara pela ordem da barra, então:
    //  1º buff (reforço), depois os ataques na ordem de maior dano/recarga ajustado pelos ranks.
    //  Farm: área primeiro (limpar grupos) e depois alvo único.
    //  World Boss: alvo único/dano puro por DPS.
    //  DG: poucas de área (no máximo 2, para os grupos fáceis) e o resto alvo único, priorizando o chefe.
    //  PvP: controle/PvP primeiro, depois dano; utilidade por último.
    function barra(cl,t,nv,tipo,ranks){
        const disponiveis=catalogo[cl].filter(([id,,tr,lv])=>tr<=t&&lv<=nv&&(!ranks||ranks[id]));
        const ganho=r=>{const extra=(ranks?.[r[0]]||1)-1;return r[5]*(1+.10*extra)/(1-.05*extra)};
        const area=r=>(r[6]&1)!==0, pvp=r=>(r[6]&2)!==0;
        const dano=disponiveis.filter(r=>r[5]&&r[4]==='ataque').sort((a,b)=>ganho(b)-ganho(a));
        const lista=[];
        const incluir=r=>{if(r&&!lista.includes(r)&&lista.length<8)lista.push(r)};
        const buff=disponiveis.filter(r=>r[4]==='reforço').at(-1);
        const util=disponiveis.filter(r=>r[4]==='utilidade'&&(r[6]&4)).sort((a,b)=>ganho(b)-ganho(a))[0];
        incluir(buff);
        if(tipo==='pvp'){
            dano.filter(pvp).forEach(incluir);
            dano.filter(r=>!pvp(r)).forEach(incluir);
            incluir(util);
        }else if(tipo==='dg'){
            const areaSkills=dano.filter(area).slice(0,2);
            // Reserva as vagas das poucas de área e preenche o resto com alvo único (chefe).
            const restam=8-lista.length-areaSkills.length;
            dano.filter(r=>!area(r)).slice(0,Math.max(0,restam)).forEach(incluir);
            areaSkills.forEach(incluir);
        }else if(tipo==='farm'||tipo==='boss'){
            if(tipo==='farm'){
                dano.filter(area).forEach(incluir);
                dano.filter(r=>!area(r)).forEach(incluir);
                incluir(util);
            }else{
                dano.forEach(incluir);
                incluir(util);
            }
        }else{
            dano.forEach(incluir);
            incluir(util);
        }
        return lista.slice(0,8);
    }
    Object.assign(itens,{
        j_afinidade:['Afinidade Natural','Joalheiro'],j_mao_aldric:['Mão de Aldric','Joalheiro'],
        p_isca_certeira:['Isca Certeira','Pescador'],p_paciencia:['Paciência','Pescador'],
        p_linha_forte:['Linha Forte','Pescador'],p_pesca_farta:['Pesca Farta','Pescador'],
        p_faro_raridade:['Faro de Raridade','Pescador'],p_mestre_aguas:['Mestre das Águas','Pescador']
    });
    // 3.43.44: nível máximo por Tier do herói (T1 100, T2 200, T3 400, T4 600).
    const LIMITES_TIER={1:100,2:200,3:400,4:600};
    function criarEspecial(cl,t,b,tipo){
        const pvp=b===3,rota=[],ranks={},gastos={},limite=LIMITES_TIER[t]||100*t;
        const arc=[['a_mente_afiada',5,10],['a_fluxo',2,10],['a_poder_arcano',5,25],['a_tempestade',1,40]];
        const dg=[['d_chave_mestra',5,10],['d_saqueador',2,10],['d_pele_pedra',5,25],['d_lenda_masmorra',1,40]];
        const forja=[['j_maos_ourives',5,10],['j_olho_clinico',5,10],['j_pechincha',5,25],
            ['j_obra_prima',1,40],['j_mao_aldric',5,40],['j_afinidade',5,25]];
        // 3.43.87: Pescador mínimo focado em OURO (o ouro da pesca vem só do Mestre das Águas:
        // 6% por pescaria de 100 + 15×nível; peixes/Siri/Camarão são só troféus, não viram ouro).
        // O capstone exige Nv 40 + 20 pontos gastos na árvore e custa 5 pontos (total 25).
        // Paciência 5 (9 pts) = -25% espera → mais lançamentos/hora → mais tesouros.
        // Pesca Farta 2 (2 pts) + Linha Forte 5 (9 pts) = 11 pts: completam os 20 exigidos.
        // Linha Forte 5 alarga a faixa verde e evita perder peixe por atraso; Isca Certeira fica
        // de fora porque o bot fisga em milissegundos e não precisa de +40% de tempo de reação.
        // Faro de Raridade só dá troféus raros — não rende ouro.
        const pesca=[['p_paciencia',5,10],['p_pesca_farta',2,25],['p_linha_forte',5,25],
            ['p_mestre_aguas',1,40]];
        // Build 2 (DG/Pescaria para ouro): T1 = Pescador + Delver + Arcanista (sem Joalheiro,
        // 99 pontos não pagam a árvore); T2 em diante = Pescador + Joalheiro + Delver + Arcanista.
        const profissao=t===1?[...pesca]:[...pesca,...forja];
        const arena=[['g_golpe_sujo',5,10],['g_pele_dura',5,10],['g_vigor_campeao',2,25],['g_campeao_coliseu',1,40]];
        const fases=pvp?[[10,arena],[45,arc],[105,[['g_vigor_campeao',5,25],['a_barreira',4,25]]],[205,[['g_passo_arena',4,40],['g_folego_arena',3,25],['a_barreira',5,25]]]]:
            [[10,profissao],[52,dg],[85,t===1?[['a_mente_afiada',4,10],['a_fluxo',2,10],['a_poder_arcano',2,25]]:arc],[160,[['d_pe_leve',4,25]]],[205,[['d_folego_heroi',4,40],['d_pe_leve',5,25],['a_barreira',4,25]]]];
        let saldo=0;
        for(let nv=2;nv<=limite;nv++){
            saldo++;
            const lista=catalogo[cl].filter(x=>x[2]<=t&&x[3]<=nv);
            const ativas=barra(cl,t,nv,pvp?'pvp':'dg');
            const passivas=lista.filter(x=>['crit','vida','base'].includes(x[4])).reverse();
            const alvos=[...new Set([...ativas.slice(0,3),...passivas.filter(x=>x[4]==='crit'),...ativas,...passivas])];
            while(saldo){
                const formando=!pvp&&profissao.some(([id,r])=>(ranks[id]||0)<r);
                let id=formando?null:ativas.find(x=>!ranks[x[0]])?.[0];
                if(!id)for(const [inicio,grupo] of fases){
                    if(nv<inicio)continue;
                    const alvo=grupo.find(([k,r,lv])=>!(grupo===profissao&&nv<40&&((ranks[k]||0)>=4)&&['j_afinidade','p_linha_forte'].includes(k))&&nv>=lv&&(ranks[k]||0)<r&&
                        (gastos[itens[k][1]]||0)>=(lv===40?20:lv===25?8:0));
                    if(alvo){id=alvo[0];break;}
                }
                if(formando&&!id)break;
                if(!id){
                    const candidatas=alvos.filter(x=>{
                        const n=ranks[x[0]]||0;
                        return n<(x[4]==='utilidade'?1:4)&&2**n<=saldo+limite-nv;
                    });
                    const peso=x=>({crit:5,vida:pvp?3:1,base:.5,'reforço':1.5}[x[4]]||1+x[5]/60)/2**(ranks[x[0]]||0);
                    id=candidatas.sort((a,b)=>peso(b)-peso(a))[0]?.[0];
                }
                if(!id)break;
                const n=ranks[id]||0,aba=itens[id][1],maestria=typeof aba==='string';
                const final=['a_tempestade','d_lenda_masmorra','g_campeao_coliseu','j_obra_prima','p_mestre_aguas'].includes(id);
                const pts=final?5:maestria?[1,1,2,2,3][n]:2**n;
                if(pts>saldo)break;
                const ouro=final?2000:maestria?[150,250,400,600,900][n]:0;
                saldo-=pts;ranks[id]=n+1;gastos[aba]=(gastos[aba]||0)+pts;
                rota.push([nv,id,n+1,pts,ouro]);
            }
        }
        return rota;
    }
    // Mantém a barra de referência, os desbloqueios e os pontos de suporte.
    // Maximiza o dano estimado dos ataques com o orçamento livre de ranks.
    const mult=r=>(1+.10*(r-1))/(1-.05*(r-1));
    function otimizar(cl,t,b,original){
        const fim=LIMITES_TIER[t]||100*t,final=Object.fromEntries(original.map(x=>[x[1],x[2]]));
        const tipo=['','farm','dg','pvp'][b];
        const ativos=barra(cl,t,fim,tipo,final).filter(x=>x[5]);
        const peso=x=>x[5]*(b===3?1:(x[6]&1)?(b===2?2:1.5):1);
        const ids=new Set(ativos.map(x=>x[0]));
        const livre=x=>ids.has(x[1])&&x[2]>1;
        const orcamento=fim-1-original.filter(x=>!livre(x)).reduce((n,x)=>n+x[3],0);
        let dp=new Map([[0,{total:0,alvos:{}}]]);
        for(const x of ativos){
            const novo=new Map();
            for(const [c,prev] of dp)for(let r=1;r<=4;r++){
                const custo=c+2**r-2,total=prev.total+peso(x)*mult(r);
                if(custo<=orcamento&&(!novo.has(custo)||novo.get(custo).total<total))
                    novo.set(custo,{total,alvos:{...prev.alvos,[x[0]]:r}});
            }
            dp=novo;
        }
        const melhor=[...dp.values()].sort((a,b)=>b.total-a.total)[0];
        const atual={},rota=[];
        let saldo=0;
        for(let nv=2;nv<=fim;nv++){
            for(const x of original.filter(x=>x[0]===nv)){
                if(livre(x))saldo+=x[3];
                else {rota.push(x);atual[x[1]]=x[2];}
            }
            if(nv===fim)saldo=orcamento-rota.filter(livre).reduce((n,x)=>n+x[3],0);
            while(saldo>=2){
                const candidatos=ativos.filter(([id])=>atual[id]&&atual[id]<melhor.alvos[id]&&2**atual[id]<=saldo);
                const ganho=x=>{const n=atual[x[0]];return peso(x)*(mult(n+1)-mult(n))/2**n;};
                const x=candidatos.sort((a,b)=>ganho(b)-ganho(a))[0];
                if(!x)break;
                const id=x[0],custo=2**atual[id];
                saldo-=custo;rota.push([nv,id,++atual[id],custo,0]);
            }
        }
        return {rota,ativos,orcamento,total:melhor.total};
    }
    function referencia(cl,t,b,tipo){return b===1?planos[cl][t]:criarEspecial(cl,t,b,tipo);}
    // 3.43.44: estende a rota de Build 1 até o novo teto do Tier (T3 400, T4 600), preenchendo
    // os pontos restantes com as técnicas e passivas disponíveis, da maior contribuição de dano/peso para a menor.
    function estenderPlano(cl,t,fim,base){
        const rota=(base||planos[cl]?.[t]||[]).map(x=>x.slice());
        if(!rota.length)return rota;
        const fimBase=rota.reduce((m,x)=>Math.max(m,x[0]),1);
        const ranks={};for(const [,id,r] of rota)ranks[id]=Math.max(ranks[id]||0,r);
        const cand=(catalogo[cl]||[]).filter(x=>x[2]<=t);
        const peso=x=>x[5]?x[5]*(x[6]&1?1.5:1):({base:.5,crit:5,vida:1}[x[4]]||1);
        let saldo=Math.max(0,fimBase-1-rota.reduce((s,x)=>s+x[3],0));
        for(let nv=fimBase;nv<=fim;nv++){
            if(nv>fimBase)saldo++;
            for(;;){
                const opcoes=cand.filter(x=>x[3]<=nv&&(ranks[x[0]]||0)<4)
                    .map(x=>{const r=ranks[x[0]]||0;return{x,c:2**r,w:peso(x)*(1+.1*r)/(1-.05*r)};})
                    .filter(o=>o.c<=saldo).sort((a,b)=>b.w-a.w||a.c-b.c);
                if(!opcoes.length)break;
                const {x,c}=opcoes[0],id=x[0];
                saldo-=c;ranks[id]=(ranks[id]||0)+1;
                rota.push([nv,id,ranks[id],c,0]);
            }
        }
        return rota.sort((a,b)=>a[0]-b[0]);
    }
    if(planos.magico){for(const cl of Object.keys(planos)){
        if(!planos[cl][3])continue;
        const base3=planos[cl][3].map(x=>x.slice());
        planos[cl][3]=estenderPlano(cl,3,LIMITES_TIER[3],base3);
        planos[cl][4]=estenderPlano(cl,4,LIMITES_TIER[4],base3);
    }}

    const especiais=new Map();
    function rotaBuild(cl,t,b,tipo){
        if(!Object.hasOwn(planos,cl)||![1,2,3,4].includes(t)||![1,2,3].includes(b))return [];

        const chave=[cl,t,b,tipo==='pesca'&&b===2?1:0].join('/');
        if(!especiais.has(chave))especiais.set(chave,otimizar(cl,t,b,referencia(cl,t,b,tipo)).rota);
        return especiais.get(chave);
    }
    function resumoBuild(cl,t,nv,tipo){
        const b=tipo==='pvp'?3:['dg','pesca'].includes(tipo)?2:1,rota=rotaBuild(cl,t,b,tipo);
        const ate=rota.filter(x=>x[0]<=nv),ranks=Object.fromEntries(ate.map(x=>[x[1],x[2]]));
        const resumo={};
        for(const [,id,,pts] of ate){
            const aba=itens[id][1],nome=typeof aba==='string'?aba:'Luta';
            resumo[nome]=(resumo[nome]||0)+pts;
        }
        return {b,rota,ate,ranks,resumo,barra:barra(cl,t,nv,b===2?'dg':tipo,ranks).map(x=>x[1]),ouro:ate.reduce((s,x)=>s+x[4],0)};
    }

    const slot=modo=>modo==='joias'?2:modo==='pvp'?3:1;
    const q=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
    // 3.43.19: em Chefes + Upar a janela "Combate ao Chefe" fica aberta no campo e cobre os atalhos de pontos.
    // Se o atalho está coberto, dispara o clique direto nele; a ficha abre por cima (z 4640 > 950).
    function abrirAtalho(el){
        if(!el||typeof globalThis.VTAHK?.clique!=='function')return false;
        try{
            const r=el.getBoundingClientRect?.();
            const topo=r&&r.width>0&&r.height>0&&typeof document.elementFromPoint==='function'
                ? document.elementFromPoint(r.left+r.width/2,r.top+r.height/2):null;
            if(topo&&topo!==el&&!el.contains(topo)){
                topo.style.pointerEvents='none';
                setTimeout(()=>{if(topo.style.pointerEvents==='none')topo.style.pointerEvents='';},280);
            }
        }catch(_){}
        VTAHK.clique(el);return true;
    }
    function atributo(int,vel){
        if(!Number.isInteger(int)||int<0||!Number.isFinite(vel)||vel<1||vel>3)return null;
        // Com Fluxo 2 e Tempestade, 90 é uma estimativa. A ficha real prevalece.
        return vel>=3||int>=95?'Vitalidade':'Inteligência';
    }
    function gratuita(plano,nv,ranks,saldo,adiados){
        // Não gastar pontos de nenhuma compra anterior ainda pendente.
        for(const item of plano){
            const [lv,id,r,c]=item,atual=ranks[id]??0;
            if(lv>nv||atual>=r)continue;
            saldo-=c;
            if(saldo<0)return null;
            if(typeof itens[id][1]==='number'&&atual===r-1&&!adiados.has(id))return item;
        }
        return null;
    }
    function proxima(plano,nv,ranks){
        return plano.find(([lv,id,r])=>lv<=nv && (ranks[id]??0)<r);
    }
    // Em Upar, o farm automático de poções mantém modoBase 'upar' e atividade 'pocoes'.
    function pontoEmCampoUp(rt) {
        return rt.canAct('upar') || (rt.atividadeAtual?.() === 'pocoes' && rt.modoBase?.() === 'upar');
    }
    // A atividade efetiva inclui a Rotina. A permissão expira assim que o favorito tem prioridade.
    function campoDePontos(rt) {
        if (pontoEmCampoUp(rt)) return true;
        if (!rt.canAct('chefesXP') || rt.config.builds?.upar !== rt.buildNecessaria()) return false;
        const campo = rt.motores?.chefesXP;
        return !!campo?.permitido?.() && !campo.emChefeMapa?.() && !rt.emEncontro();
    }
    // Ao perder a janela de campo, só feche a ficha aberta pelo próprio ciclo.
    function janelaDoFarm(rt) {
        return pontoEmCampoUp(rt) || (rt.canAct('chefesXP') && !rt.emEncontro());
    }
    function podeDistribuir(rt, modo = rt.config.presetFarm) {
        return ['farm','skills','joias','pvp'].includes(modo) && rt.config.presetFarm === modo &&
            campoDePontos(rt) && rt.buildNecessaria() === slot(modo) && rt.core.buildAtiva() === slot(modo) &&
            !rt.core.bloqueado();
    }
    function autorizado(rt,modo,t,abas,build){
        return podeDistribuir(rt,modo)&&build===String(slot(modo)-1)&&
            [1,2,3,4].includes(t)&&abas.length===4&&abas.every((a,i)=>a.nome===['I','II','III','IV'][i]&&a.lock===(i>=t));
    }
    const paginaFarm=()=>typeof unsafeWindow!=='undefined'?unsafeWindow:globalThis;
    const fichaFarm=()=>paginaFarm().ArcChar;
    function classeFarm(){
        const chave=fichaFarm()?.activeKey?.();
        const campo=q('#vtCampo')?.getAttribute('src')?.match(/[?&]classe=([a-z]+)(?:&|$)/)?.[1];
        const real=campo==='mago'?'magico':campo;
        if(chave&&real&&chave!==real)return null;
        return chave||real;
    }
    async function atributosFarm({rt,txt,visivel,espera,log,nivel},base){
        const sel='.rav-t[data-k="attr"]',btn=q(sel);
        if(!base()||!visivel(btn)||visivel(q('#rhbOverlay'))||visivel(q('#ricOverlay')))return false;
        const saldo=()=>{const p=txt(q('.ric-atrib .ric-rod')).match(/Pts\. rest\.:\s*(\d+)/);return p?+p[1]:null;};
        const ler=()=>{
            const dados=paginaFarm().arcUI?.charInfo?.();
            const corpo=q('#ricOverlay .ric-info')?.textContent||txt(q('#ricOverlay .ric-info'));
            const v=String(dados?.stats?.find(x=>x.id==='vc')?.v||corpo.match(/Vel\. de Conjuração\s*(\d+[.,]\d+[x×])/i)?.[1]||'').match(/(\d+[.,]\d+)[x×]/i);
            const i=dados?.attrs?.find(x=>x.nome==='Inteligência')?.v??corpo.match(/Inteligência\s*(\d+)/)?.[1];
            const p=txt(q('.ric-atrib .ric-rod')).match(/Pts\. rest\.:\s*(\d+)/);
            return {vel:v?Number(v[1].replace(',','.')):null,int:i==null?null:+i,pts:p?+p[1]:null};
        };
        const valida=()=>{
            const indice=fichaFarm()?.buildsOf?.()?.ativo;
            const hud=txt(q('.rcb-build b'));
            return base()&&rt.core.buildAtiva()===1&&(indice===0||hud==='1')&&(indice==null||indice===0)&&(!hud||hud==='1');
        };
        if(!valida()){log('Farm · sem confirmação da Build 1 para atributos');return false;}
        abrirAtalho(btn);
        let proprio=true,aplicou=false;   // 3.38.0: aberta por este ciclo desde o clique
        const row=nome=>all('.ric-atrib .ric-lin').find(e=>txt(e.querySelector('.ric-an'))===nome);
        const valor=nome=>txt(row(nome)?.querySelector('.ric-av b'));
        const extra=nome=>txt(row(nome)?.querySelector('.ric-av-mais'));
        const parar=motivo=>{log('Farm · atributos · '+motivo);return false;};
        try{
            await espera(450);
            if(!visivel(q('.ric-atrib'))||!q('.ric-atrib .ric-ok')?.disabled)return parar('janela indisponível ou edição pendente');
            for(let lote=0;lote<4;lote++){
                const s=ler(),nome=atributo(s.int,s.vel);
                if(s.pts===0)break;
                if(!valida()||!nome||!s.pts||!q('.ric-atrib .ric-ok')?.disabled)return parar('ficha ou saldo não confirmado');
                const limite=nome==='Inteligência'?Math.min(95-s.int,Math.ceil((3-s.vel)/.02-1e-6)):25;
                const qtd=Math.min(25,s.pts,limite),inicio=valor(nome);
                if(!/^\d+$/.test(inicio)||extra(nome)||qtd<1)return parar('valor inicial inválido');
                for(let k=1;k<=qtd;k++){
                    const mais=row(nome)?.querySelector('.ric-mais');
                    if(!valida()||!visivel(mais)||mais.disabled||saldo()!==s.pts-k+1)return parar('saldo mudou ou comando interrompido');
                    VTAHK.clique(mais);await espera(55);
                    if(saldo()!==s.pts-k||valor(nome)!==inicio||extra(nome)!=='+'+k)return parar('prévia divergente em '+nome);
                }
                const ok=q('.ric-atrib .ric-ok');
                if(!valida()||!visivel(ok)||ok.disabled||txt(ok)!=='Confirmar (+'+qtd+')'||extra(nome)!=='+'+qtd||saldo()!==s.pts-qtd)return parar('total divergente');
                VTAHK.clique(ok);await espera(350);
                if(!base()||valor(nome)!==String(+inicio+qtd)||extra(nome)||saldo()!==s.pts-qtd)return parar('aguardando atualização da ficha');
                aplicou=true;log('Farm · Nv '+nivel()+' · +'+qtd+' '+nome+' · restam '+(s.pts-qtd));
            }
            return aplicou;
        }finally{
            // 3.38.0: fecha a ficha que o próprio ciclo abriu mesmo após captcha, pausa ou perda do campo;
            // antes ela ficava aberta e bloqueava toda distribuição seguinte.
            if((proprio||q('.ric-atrib .ric-ok')?.disabled)&&!visivel(q('#cfmBox'))&&visivel(q('.ric-info .ric-x'))){
                VTAHK.clique(q('.ric-info .ric-x'));
                if(janelaDoFarm(rt))await espera(250);
            }
        }
    }
    let reserva=null,habAbertaPeloFarm=false;
    async function executar(params){
        const {rt,txt,visivel,espera,log,abrirAba,nivel,tier}=params;
        const modo=rt.config.presetFarm,b=slot(modo);
        if(!['farm','skills','joias','pvp'].includes(modo))return false;
        // 3.38.0: sobra de um ciclo interrompido (captcha, pausa): fecha a janela de habilidades que o farm abriu.
        if(habAbertaPeloFarm){
            habAbertaPeloFarm=false;
            if(!visivel(q('#cfmBox'))&&visivel(q('#rhbOverlay'))){VTAHK.clique(q('.rhb-x'));return false;}
        }
        const cl=classeFarm(),nv=nivel(),pl=planos[cl];
        const permitido=()=>podeDistribuir(rt,modo)&&classeFarm()===cl&&nivel()===nv&&(fichaFarm()?.buildsOf?.()?.ativo??b-1)===b-1;
        const base=()=>permitido()&&!visivel(q('#cfmBox'));
        if(!Object.hasOwn(planos,cl)||!pl||!nv||!base()||visivel(q('#rhbOverlay'))||visivel(q('#ricOverlay')))return false;
        const aplicou=modo==='farm'&&await atributosFarm(params,base);
        const attr=q('.rav-t[data-k="attr"]'),skill=q('.rav-t[data-k="skill"]');
        if(!base()||!visivel(skill)||visivel(q('#ricOverlay')))return aplicou;
        const chave=[cl,nv,modo,txt(attr),txt(skill)].join('|');
        if(reserva?.chave===chave&&Date.now()-reserva.em<180000)return aplicou;
        abrirAtalho(skill);habAbertaPeloFarm=true;
        try {
            await espera(650);
            const t=fichaFarm()?.heroTier?.()??tier(),plano=rotaBuild(cl,t,b);
            const ok=()=>base()&&visivel(q('#rhbOverlay'))&&autorizado(rt,modo,t,all('.rhb-aba').slice(0,4).map(a=>({nome:txt(a.querySelector?.('.rhb-los-n')||a),lock:a.classList.contains('is-lock')})),q('.rhb-build.is-on')?.dataset.i);
            const linha=id=>q('[data-rhbid="'+id+'"]');
            const rank=id=>{const m=txt(linha(id)?.querySelector('.rhb-lv,.rmm-lv')).match(/^(\d+)\s*\/\s*[15]$/);return m?+m[1]:null};
            const pontos=()=>{const s=txt(q('.rhb-pts b'));return /^\d+$/.test(s)?+s:null};
            const aba=a=>abrirAba(typeof a==='number'?[null,/^I$/,/^II$/,/^III$/,/^IV$/][a]:new RegExp(a));
            const aviso=m=>log(('Build '+b)+' · '+cl+' T'+t+' Nv '+nv+' · '+m);
            let alterou=aplicou;
            if(!plano.length||!ok()){aviso('janela, tier ou build não confirmados');return alterou;}
            const ranks={};
            if(pontos()>0){
                const ids=[...new Set(plano.filter(x=>x[0]<=nv).map(x=>x[1]))];
                if(b===2&&nv>=10)for(const [id,[,arvore]] of Object.entries(itens))if(arvore==='Pescador')ids.push(id);
                const api=fichaFarm();
                for(const id of ids){
                    const l=typeof itens[id][1]==='number'?api?.skillLevelOf?.(id):api?.masteryLevelOf?.(id);
                    if(Number.isInteger(l)&&l>=0&&l<=5)ranks[id]=l;
                }
                // 3.43.45: Build 2 sobe Joalheiro E Pescador (antes Pescador suspendia Joalheiro).
                const faltam=ids.filter(id=>ranks[id]===undefined);
                for(const a of new Set(faltam.map(id=>itens[id][1]))){
                    if(!ok()||!await aba(a)||!ok())return alterou;
                    for(const id of faltam.filter(x=>itens[x][1]===a)){
                        ranks[id]=rank(id);
                        if(ranks[id]===null){aviso('rank não identificado · '+itens[id][0]);return alterou;}
                    }
                }
                // Cada verificação recomeça pela primeira compra pendente.
                let semOuro=false;
                const adiados=new Set();
                for(let i=0;i<12&&ok()&&pontos()>0;){
                    const item=semOuro?gratuita(plano,nv,ranks,pontos(),adiados):proxima(plano,nv,ranks);
                    if(!item&&semOuro){reserva={chave,em:Date.now()};aviso('sem outra habilidade gratuita confirmada · prioridades preservadas');break;}
                    if(!item){reserva={chave,em:Date.now()};aviso('reservando '+pontos()+' ponto(s) para o próximo nível de compra');break;}
                    const [,id,r,c,g]=item,[nome,a]=itens[id];
                    const msg=nome+' R'+r+' · '+c+' pt'+(g?' · '+g+' ouro':'');
                    if(pontos()<c){reserva={chave,em:Date.now()};aviso('próxima compra · '+msg);break;}
                    if(!ok()||!await aba(a)||!ok()||rank(id)!==r-1){aviso('aba ou rank divergente · '+msg);return alterou;}
                    const botao=linha(id)?.querySelector('.rhb-mais'),antes=pontos();
                    // 3.38.0: o caminho sem ouro vale em todos os presets (antes só no farm).
                    if(visivel(botao)&&botao.disabled&&/^Ouro insuficiente/i.test(botao.title)){
                        if(!semOuro)aviso('falta ouro · '+msg+' · buscando habilidades gratuitas');
                        semOuro=true;adiados.add(id);continue;
                    }
                    if(semOuro){
                        const preco=globalThis.ARCPrepararBuild?.custoBotao(botao?.title);
                        if(!visivel(botao)||botao.disabled||preco?.ouro!==0||preco.pontos!==c){adiados.add(id);continue;}
                    }
                    if(!visivel(botao)||botao.disabled||antes===null||antes<c){reserva={chave,em:Date.now()};aviso('aguardando saldo ou liberação · '+msg);break;}
                    const titulo=botao.title,custo=titulo.match(/custa\s*(\d+)\s*(?:pt|ponto)/i);
                    if(custo&&+custo[1]!==c){aviso('custo divergente · '+msg);break;}
                    if(!ok())return false;
                    i++;VTAHK.clique(botao);await espera(600);
                    if(visivel(q('#cfmBox'))){
                        const box=q('#cfmBox'),preparo=globalThis.ARCPrepararBuild;
                        const preco=preparo?.custoBotao(titulo);
                        // 3.38.0: confirma os dois avisos conhecidos (ouro e rank máximo) em todos os presets, conferindo
                        // a build do preset. Antes só o farm confirmava e nos outros a caixa ficava aberta para sempre.
                        const sim=!semOuro&&preco?.pontos===c&&(typeof a==='number'||preco.ouro===g)&&preparo.confirma(box,nome,r,c,typeof a==='string');
                        if(!sim||!visivel(sim)||!permitido()||pontos()!==antes||rank(id)!==r-1||q('.rhb-build.is-on')?.dataset.i!==String(b-1)){
                            const nao=box.querySelector('#cfmNo');
                            if(visivel(nao))VTAHK.clique(nao);
                            aviso('confirmação recusada · '+msg);return true;
                        }
                        VTAHK.clique(sim);await espera(550);
                    }
                    if(!ok()||pontos()!==antes-c||rank(id)!==r){aviso('compra não confirmada · '+msg);return true;}
                    alterou=true;ranks[id]=r;aviso('comprado · '+msg);
                }
            }
            return alterou;
        }finally{
            if(!visivel(q('#cfmBox'))&&visivel(q('#rhbOverlay'))&&(habAbertaPeloFarm||(janelaDoFarm(rt)&&classeFarm()===cl))){
                VTAHK.clique(q('.rhb-x'));habAbertaPeloFarm=false;
                if(janelaDoFarm(rt))await espera(350);
            }
        }
    }
    // ===================== 3.43.44: BARRA DE SKILLS (preset, conferência e ajuste automático) =====================
    const BARRA_PREFS_KEY='arcBarraCfgV1';
    function lerPrefsBarra(){try{return Object.assign({auto:true,ligar:true,objetivo:'auto'},JSON.parse(localStorage.getItem(BARRA_PREFS_KEY)||'{}'));}catch{return{auto:true,ligar:true,objetivo:'auto'};}}
    // 3.44.3: migracao unica — antes, aplicar preset na aba Builds salvava o objetivo (ex.: dg) como
    // preferencia global da barra e o Upar acabava reorganizando a barra para DG ao iniciar.
    try{
        if(typeof localStorage!=='undefined' && !localStorage.getItem('arcBarraCfgAutoV1')){
            const p=lerPrefsBarra();
            if(p.objetivo!=='auto'){ p.objetivo='auto'; localStorage.setItem(BARRA_PREFS_KEY,JSON.stringify(p)); }
            localStorage.setItem('arcBarraCfgAutoV1','1');
        }
    }catch(_){}
    function salvarPrefsBarra(p){try{const v=Object.assign(lerPrefsBarra(),p);localStorage.setItem(BARRA_PREFS_KEY,JSON.stringify(v));return v;}catch{return lerPrefsBarra();}}
    function teclasBarra(){
        const chaves=['4','5','6','7','Q','E','Z','X'];
        const dom=[...document.querySelectorAll('button.rcb-sk')].map(b=>{const k=(b.querySelector('.rcb-k')?.innerText||b.querySelector('.rcb-k')?.textContent||'').trim();return (k|| (b.innerText||b.textContent||'').trim().split(/\s+/).pop()||'').toUpperCase();});
        for(let i=0;i<Math.min(dom.length,8);i++)if(dom[i])chaves[i]=dom[i];
        return chaves;
    }
    function barraIds(cl,t,nv,tipo){
        const b=tipo==='pvp'?3:['dg','pesca'].includes(tipo)?2:1;
        const rota=rotaBuild(cl,t,b,tipo),ate=rota.filter(x=>x[0]<=nv),ranks=Object.fromEntries(ate.map(x=>[x[1],x[2]]));
        return barra(cl,t,nv,b===2?'dg':tipo,ranks).map(x=>x[0]);
    }
    function objetivoBarraAtual(rt,cl,t,nv,tipo){
        if(['farm','boss','dg','pvp'].includes(tipo))return tipo;
        const ativo=rt?.core?.buildAtiva?.()??(rt?.config?.presetFarm==='joias'?2:rt?.config?.presetFarm==='pvp'?3:1);
        if(ativo===3)return 'pvp';
        if(ativo===2)return 'dg';
        const modo=rt?.atividadeAtual?.()||rt?.modoBase?.()||'';
        return ['globais','chefesXP','mapa','chefesMineracao','chefesPesca','evento'].includes(modo)?'boss':'farm';
    }
    function nomesBarra(ids,teclas){return ids.map((id,i)=>(teclas[i]||i+1)+':'+(itens[id]?.[0]||id));}
    // 3.44.0: a HUD do jogo usa a ordem visual das teclas [4,5,6,7,Q,E,Z,X], mas ArcChar.vtBarraOf()
    // devolve os 8 slots na ordem interna bO [Q,E,4,5,6,7,Z,X]. Sem converter, o ajuste fisico
    // colocava o buff na tecla errada e a conferencia dava "OK" numa barra fora de ordem.
    function barraVisual(AC){
        const I=(AC?.vtBarraOf?.()||[]).slice(0,8);
        while(I.length<8)I.push(null);
        return [I[2],I[3],I[4],I[5],I[0],I[1],I[6],I[7]];
    }
    function barraInterna(V){
        const v=V.slice(0,8);while(v.length<8)v.push(null);
        return [v[4],v[5],v[0],v[1],v[2],v[3],v[6],v[7]];
    }
    // 3.44.0: organiza a barra de skills com cliques fisicos na HUD (mesma UI que o Upar avulso usa),
    // sem chamar AC.setVtBarra() direto no jogo. Retorna true se terminou sem erro.
    const esperaBarra = ms => new Promise(r => setTimeout(r, ms));
    function idDoBotaoBarra(b){
        try{
            if(!b||b.classList?.contains('vazio'))return '';
            const src=b.querySelector?.('img')?.getAttribute?.('src')||'';
            return src.split('?')[0].split('/').pop().replace(/\.png$/,'');
        }catch(_){return '';}
    }
    async function aplicarBarraFisica(recomendada){
        const A=globalThis.VTAHK;
        if(typeof A?.clique!=='function'||typeof document==='undefined')return false;
        const slots=()=>Array.from(document.querySelectorAll('button.rcb-sk'));
        if(slots().length<1)return false;
        // 3.44.0: janela de Equipamento/Inventario aberta cobre os slots da barra; fecha antes pelo X fisico.
        const riv=document.querySelector('#rivOverlay');
        if(riv&&riv.offsetParent){
            const xr=riv.querySelector('.riv-x');
            if(xr&&xr.offsetParent){await A.clique(xr);await esperaBarra(350);}
            else {riv.style.pointerEvents='none';setTimeout(()=>{try{riv.style.pointerEvents='';}catch(_){}},20000);}
        }
        const esperar=typeof A.aguardar==='function'?A.aguardar:(f,ms)=>new Promise(r=>setTimeout(()=>r(!!f()),ms));
        // 1) limpa os espacos ocupados pelo menu de contexto -> Retirar (com retentativa)
        const removerSlot=async(i)=>{
            for(let t=0;t<2;t++){
                const b=slots()[i]; if(!b||!idDoBotaoBarra(b))return true;
                if(typeof A.menuContexto==='function')await A.menuContexto(b);
                await esperar(()=>{const x=document.querySelector('.rcbp-tira');return x&&x.offsetParent;},700);
                const tira=document.querySelector('.rcbp-tira');
                if(!tira){await esperaBarra(150);continue;}
                await A.clique(tira);
                await esperar(()=>!idDoBotaoBarra(slots()[i]),800);
                await esperar(()=>{const ic=document.querySelector('.rcbp-ico');return !ic||!ic.offsetParent;},500);
                if(!idDoBotaoBarra(slots()[i]))return true;
                await esperaBarra(120);
            }
            return !idDoBotaoBarra(slots()[i]);
        };
        for(let i=0;i<8;i++){
            if(!slots()[i])break;
            if(!idDoBotaoBarra(slots()[i]))continue;
            await removerSlot(i);
        }
        // 2) preenche na ordem recomendada; aguarda o seletor fechar antes de ir ao proximo slot
        for(let i=0;i<recomendada.length;i++){
            const id=recomendada[i],b=slots()[i]; if(!b)return false;
            let posto=false;
            for(let tent=0;tent<2&&!posto;tent++){
                if(idDoBotaoBarra(slots()[i])!==id){
                    await A.clique(slots()[i]);
                    await esperar(()=>{const ic=document.querySelector('.rcbp-ico');return ic&&ic.offsetParent;},700);
                    const ico=Array.from(document.querySelectorAll('.rcbp-ico')).find(x=>idDoBotaoBarra(x)===id);
                    if(!ico){try{if(typeof A.tecla==='function')await A.tecla('Escape','Escape');}catch(_){}await esperaBarra(150);continue;}
                    await A.clique(ico);
                    await esperar(()=>idDoBotaoBarra(slots()[i])===id,800);
                    await esperar(()=>{const ic=document.querySelector('.rcbp-ico');return !ic||!ic.offsetParent;},700);
                    await esperaBarra(120);
                }
                posto=idDoBotaoBarra(slots()[i])===id;
            }
            if(!posto)return false;
        }
        return true;
    }
    async function conferirBarra({cl,t,nv,tipo,auto=false,rt,log=()=>{}}={}){
        const AC=paginaFarm().ArcChar;
        if(!AC?.vtBarraOf||!cl||!t||!nv)return {ok:false,erro:'ficha do jogo indisponível',aplicada:false,texto:'Barra de skills: ficha do jogo indisponível.'};
        const alvoTipo=objetivoBarraAtual(rt,cl,t,nv,tipo);
        const teclas=teclasBarra();
        const todas=barraIds(cl,t,nv,alvoTipo);
        const aprendidas=new Set((AC.vtTecnicas?.()||[]).filter(s=>AC.skillLevelOf?.(s.id)>0).map(s=>s.id));
        const recomendada=todas.filter(id=>aprendidas.has(id)).slice(0,8);
        const atual=barraVisual(AC).filter(Boolean);
        const igual=atual.length===recomendada.length&&atual.every((id,i)=>id===recomendada[i]);
        let aplicada=false;
        if(!igual&&auto){
            // 3.44.2: somente pela ponte AHK na HUD; sem setVtBarra direto nem fallback.
            if(typeof globalThis.VTAHK?.clique==='function'&&typeof document!=='undefined'&&document.querySelectorAll?.('button.rcb-sk').length){
                try{aplicada=await aplicarBarraFisica(recomendada);}catch(e){aplicada=false;}
            }
        }
        const agora=barraVisual(AC).filter(Boolean);
        const okAgora=agora.length===recomendada.length&&agora.every((id,i)=>id===recomendada[i]);
        const lista=nomesBarra(recomendada,teclas).join(' · ');
        const txt=okAgora
            ? ((aplicada?'Barra ajustada (':'Barra de skills OK (')+alvoTipo+'): '+lista)
            : 'Barra fora do preset ('+alvoTipo+'). Ordem recomendada: '+lista+' | Atual: '+(agora.length?nomesBarra(agora,teclas).join(' · '):'vazia');
        try{log(txt);}catch(e){}
        return {ok:okAgora,igual,aplicada,tipo:alvoTipo,atual:agora,recomendada,teclas,texto:txt,cl,t,nv};
    }
    async function conferirBarraAoIniciar(rt,log){
        try{
            const prefs=lerPrefsBarra();if(!prefs.ligar)return null;
            const AC=paginaFarm().ArcChar,cl=AC?.activeKey?.(),t=AC?.heroTier?.(),nv=AC?.get?.()?.level;
            if(!cl||!t||!nv)return null;
            const tipo=prefs.objetivo&&prefs.objetivo!=='auto'?prefs.objetivo:undefined;
            return await conferirBarra({cl,t,nv,tipo,auto:prefs.auto!==false,rt,log});
        }catch(e){return null;}
    }
    return {planos,itens,podeDistribuir,atributo,gratuita,proxima,autorizado,executar,nomes,rotaBuild,resumoBuild,catalogo,referencia,otimizar,
        barraIds,teclasBarra,lerPrefsBarra,salvarPrefsBarra,conferirBarra,conferirBarraAoIniciar};
});

// Preparação avulsa. Usa somente os botões exibidos pelo jogo.
(function(factory){
    const api=factory();
    if(typeof module==='object'&&module.exports)module.exports=api;
    else globalThis.ARCPrepararBuild=api;
})(function(){
    'use strict';
    const destinos={farm:1,dg:2,pesca:2,pvp:3,voltar:1};
    const texto=e=>String(e?.innerText||e?.textContent||'').replace(/\s+/g,' ').trim();
    const vis=e=>!!e&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&e.ownerDocument.defaultView.getComputedStyle(e).visibility!=='hidden';
    function zero(doc,slot){
        const box=doc.querySelector('#rhbBuildPerg');
        if(!box||texto(box.querySelector('.rbp-tit'))!=='Build vazia')return null;
        const pergunta=texto(box.querySelector('.rbp-txt'));
        return pergunta==='A Build '+slot+' está vazia. Começar do zero ou copiar a atual?'?
            box.querySelector('button.rbp-zero'):null;
    }
    function confirma(box,nome,rank,custo,maestria){
        if(!box)return null;
        const sim=box.querySelector('#cfmYes'),s=texto(box);
        const rotulo=texto(sim).replace(/^[✔✓\s]+/,'');
        const maximo=maestria&&(rank===5||custo===5)&&s.includes('rank máximo de '+nome+'.')&&s.includes('Pedra de Maestria')&&rotulo==='Fechar no máximo';
        const aviso=s.includes('Evoluir custa ouro a partir de agora')&&s.includes('ouro gasto não volta')&&rotulo==='Entendi, continuar';
        return maximo||aviso?sim:null;
    }
    function custoBotao(titulo){
        const m=String(titulo).match(/Evoluir\s*[—–-]\s*custa\s+(\d+)\s+pontos?(?:\s*\+\s*([\d.]+)\s+de ouro)?\s*$/i);
        return m?{pontos:+m[1],ouro:Number((m[2]||'0').replace(/\./g,''))}:null;
    }
    // 3.43.83: o bot não reseta árvore nem bloqueia por pontos antigos em outra profissão.
    // Ele apenas compra os próximos ranks do preset; o que já existe na build é mantido e conta como feito.
    function planoPendente(farm,cl,t,nv,tipo,estado){
        const b=destinos[tipo];
        return farm.rotaBuild(cl,t,b,tipo).filter(([lv,id,r])=>lv<=nv&&(estado[id]||0)<r);
    }
    let emCurso=false;
    async function aplicar({doc,rt,farm,tipo,notificar,soProfissao=false,cancelado=()=>false,esperar=ms=>new Promise(r=>setTimeout(r,ms)),visivel=vis}){
        if(emCurso)throw Error('Já existe uma preparação em andamento.');
        const b=destinos[tipo],q=s=>doc.querySelector(s),all=s=>Array.from(doc.querySelectorAll(s));
        const identidade=()=>q('#vtCampo')?.getAttribute('src')||'';
        const apelidoClasse=c=>({mago:'magico',ceifador:'heroifoice'}[c]||c);
        const inicio=identidade(),clBruta=inicio.match(/[?&]classe=([a-z]+)(?:&|$)/)?.[1];
        let cl=apelidoClasse(clBruta);
        try{
            const jogo=typeof unsafeWindow!=='undefined'?unsafeWindow:globalThis;
            const k=apelidoClasse(jogo.ArcChar?.activeKey?.()||'');
            if(Object.hasOwn(farm.nomes,k))cl=k;
        }catch(_){}
        const nivel=()=>Number(texto(q('.rpv-par')).match(/\bNv\s*(\d+)/)?.[1]||rt.motores.mapa?.nivel?.()||0);
        const nv=nivel();
        if(!Object.hasOwn(destinos,tipo)||!Object.hasOwn(farm.nomes,cl)||!Number.isInteger(nv)||nv<1)throw Error('Abra o herói no jogo para detectar classe e nível.');
        const combate=()=>rt.emEncontro()||q('#upLayout')?.dataset.scene==='hunt';
        if(combate()||rt.core.bloqueado())throw Error('Saia do combate ou aguarde o jogo ficar livre.');
        if(visivel(q('#rhbBuildPerg'))||visivel(q('#cfmBox'))||visivel(q('#ricOverlay')))throw Error('Conclua ou feche a janela pendente antes de preparar.');
        const botao=()=>q('.rhb-build[data-i="'+(b-1)+'"]');
        const ativo=()=>visivel(botao())&&botao().classList.contains('is-on')&&q('.rhb-build.is-on')===botao();
        const pontos=()=>{const s=texto(q('.rhb-pts b'));return /^\d+$/.test(s)?+s:null;};
        const abas=()=>all('.rhb-aba').slice(0,4);
        function tier(){
            const arr=abas(),t=arr.filter(a=>!a.classList.contains('is-lock')).length;
            if(arr.length!==4||t<1||t>3||arr.some((e,i)=>texto(e)!==['I','II','III','IV'][i]||e.classList.contains('is-lock')!==(i>=t)))return 0;
            return t;
        }
        let compras=0,ouro=0,pontosUsados=0,t=0;
        const valida=(slot=true)=>{
            if(cancelado()||rt.core.cfg.ligado||rt.core.bloqueado()||combate())throw Error('Preparação interrompida. Confira o histórico.');
            if(inicio!==identidade()||nv!==nivel())throw Error('Herói, mapa ou nível mudou.');
            if(slot&&(!ativo()||tier()!==t||!visivel(q('#rhbOverlay'))||visivel(q('#rhbBuildPerg'))))throw Error('Build ou tier divergente. Parei antes da próxima compra.');
        };
        const aguardar=async(fn,erro,slot=true,n=32)=>{
            for(let i=0;i<n;i++){valida(slot);if(fn())return;await esperar(100);}
            throw Error(erro);
        };
        const acionar=e=>{
            if(!visivel(e)||e.disabled||e.getAttribute('aria-disabled')==='true')throw Error('Controle indisponível. Verifique o jogo.');
            VTAHK.clique(e);
        };
        const ir=async a=>{
            valida();
            if(visivel(q('#cfmBox')))throw Error('Há uma confirmação pendente.');
            const aba=()=>all('.rhb-aba').find(e=>typeof a==='number'?texto(e)===['','I','II','III'][a]:texto(e).endsWith(a));
            if(!aba()||aba().classList.contains('is-lock'))throw Error('Aba bloqueada ou indisponível · '+a);
            if(!aba().classList.contains('is-on')){
                acionar(aba());await esperar(160);
                await aguardar(()=>aba()?.classList.contains('is-on'),'Não consegui abrir a aba '+a);
            }
        };
        const linha=id=>q('#rhbOverlay [data-rhbid="'+id+'"]');
        function rank(id){
            const m=texto(linha(id)?.querySelector('.rhb-lv,.rmm-lv')).match(/^(\d+)\s*\/\s*[15]$/);
            if(!m)throw Error('Não consegui ler '+farm.itens[id][0]);
            return +m[1];
        }
        const resumo=()=>compras+' compra(s) · '+pontosUsados+' pt · '+ouro.toLocaleString('pt-BR')+' ouro';
        emCurso=true;
        try{
            if(rt.core.cfg.ligado)rt.pausar('Pausado para preparar a Build '+b);
            valida(false);
            notificar(farm.nomes[cl]+' · Nv '+nv+' · abrindo Build '+b);
            if(!visivel(q('#rhbOverlay'))){
                const hab=()=>all('.rtp-hab').find(visivel);
                if(!hab()){acionar(q('.rtp-menu'));await esperar(300);valida(false);}
                acionar(hab());
            }
            await aguardar(()=>visivel(q('#rhbOverlay'))&&visivel(botao()),'Não encontrei Habilidades ou o slot da build.',false);
            if(botao().classList.contains('is-vip'))throw Error('Build 3 requer VIP ativo.');
            if(!ativo()){
                if(botao().classList.contains('is-espera'))throw Error('Troca em recarga. Aguarde '+(texto(botao().querySelector('.rhb-build-cd'))||'o jogo liberar')+' e tente novamente.');
                rt.core.invalidarBuild?.();
                acionar(botao());
                await aguardar(()=>ativo()||visivel(q('#rhbBuildPerg')),'O jogo não autorizou a troca. Confira combate e recarga.',false);
                if(visivel(q('#rhbBuildPerg'))){
                    const z=zero(doc,b);
                    if(!z||texto(z)!=='Começar do zero')throw Error('Pergunta não reconhecida. Não copiei nenhuma build.');
                    acionar(z);
                    await aguardar(()=>ativo()&&!visivel(q('#rhbBuildPerg')),'A build vazia não foi ativada.',false);
                }
                await esperar(350);
            }
            valida(false);
            if(!ativo())throw Error('Build não confirmada.');
            rt.core.invalidarBuild?.();
            if(tipo==='voltar'){notificar('Build 1 ativa. Nenhum ponto gasto.');return;}
            t=tier();
            if(!t||nv>t*100)throw Error('Confira o nível e o tier no jogo.');
            valida();
            const limite=b===2&&soProfissao?Math.min(nv,51):nv;
            const plano=farm.rotaBuild(cl,t,b,tipo).filter(x=>!(b===2&&soProfissao)||x[0]<=51);
            const ids=[...new Set(plano.filter(x=>x[0]<=nv).map(x=>x[1]))];
            const ranks={};
            for(const a of new Set(ids.map(id=>farm.itens[id][1]))){
                await ir(a);valida();
                for(const id of ids.filter(id=>farm.itens[id][1]===a))ranks[id]=rank(id);
            }
            const pendentes=planoPendente(farm,cl,t,limite,tipo,ranks);
            let motivo='';
            for(const [,id,r,c,g] of pendentes){
                valida();
                const [nome,a]=farm.itens[id];
                if(pontos()===null)throw Error('Saldo de pontos ilegível.');
                if(pontos()<c){motivo='Faltam pontos para '+nome+' R'+r;break;}
                await ir(a);valida();
                if(rank(id)!==r-1)throw Error('Rank alterado em '+nome);
                const mais=linha(id).querySelector('.rhb-mais');
                if(!mais||mais.disabled){motivo=nome+' · '+(mais?.title||'indisponível');break;}
                const preco=custoBotao(mais.title),antes=pontos();
                if(!preco||preco.pontos!==c||(typeof a==='string'&&preco.ouro!==g)||antes===null||antes<c)throw Error('Custo ou saldo divergente em '+nome);
                if(visivel(q('#cfmBox')))throw Error('Confirmação externa pendente.');
                notificar('B'+b+' · '+nome+' R'+r+' · '+resumo());
                valida();acionar(mais);
                await esperar(160);valida();
                // 3.38.0: a confirmação (ouro ou rank máximo) pode aparecer depois de 160 ms; espera até 1,2 s por ela.
                for(let i=0;i<8&&!visivel(q('#cfmBox'))&&!(pontos()===antes-c&&rank(id)===r);i++){await esperar(130);valida();}
                if(visivel(q('#cfmBox'))){
                    const sim=confirma(q('#cfmBox'),nome,r,c,typeof a==='string');
                    if(!sim||rank(id)!==r-1||pontos()!==antes)throw Error('Verifique a confirmação no jogo. Não aceitei uma janela inesperada.');
                    acionar(sim);await esperar(170);
                }
                await aguardar(()=>!visivel(q('#cfmBox'))&&pontos()===antes-c&&rank(id)===r,'Não confirmei a compra de '+nome+'. Confira o jogo antes de repetir.');
                compras++;pontosUsados+=c;ouro+=preco.ouro;
                rt.log('Build '+b+' · '+nome+' R'+r+' · '+c+' pt · '+preco.ouro+' ouro');
            }
            const seguinte=plano.find(x=>x[0]>nv);
            notificar('Build '+b+' ativa · '+resumo()+' · '+(motivo||('Plano em dia'+(seguinte?' · próxima no Nv '+seguinte[0]:''))));
        }catch(e){throw Error(e.message+' · '+resumo());}
        finally{emCurso=false;}
    }
    return {aplicar,zero,confirma,custoBotao,planoPendente};
});

(function () {
    'use strict';
    if (window.top !== window.self) return;     // só roda na página principal, nunca dentro do iframe do mapa
    const VERSAO = '0.34.0';
    const RT = globalThis.VTRuntime;
    const MODOS = ['upar', 'chefesXP', 'evento', 'mapa', 'pocoes'];
    let campoMisto = null, geracaoCampo = 0, tarefaCampo = null;
    let chefeProgressaoMisto = null;
    const campoPermitido = () => !['chefesXP', 'evento'].includes(RT?.atividadeAtual()) || !!campoMisto?.permitido();

    // ===================== AJUSTES =====================
    const PADRAO = {
        ligado: false,
        hp: 70, mp: 50, res: 40,      // % pra tomar poção
        ntfy: '',                     // tópico do ntfy (avisos no celular)
        combateCampo: true,
        grupo: true,                  // v0.4: procura grupo do mesmo mapa e aceita convite
        buscarPartyMelhor: true,      // pode sair da party atual para procurar outra melhor
        ptFixa: false,                // Caio, VIRUS, 3nvull e Unm4ker; progressão conjunta
        trocarServidor: true,         // v0.5: troca de servidor se lá tiver um grupo bem melhor
        comprarPocoes: false,         // v0.5.3: desligado — no farm cai muita poção no chão
        cacada: true,                 // v0.6: mantém a Caçada (ondas) sempre ligada, na maior dificuldade
        criarGrupo: true,
        ovos: true,                   // v0.10: a cada 5 min choca os ovos prontos e coloca novos (V → Fox → Chocar)             // v0.8: sem grupo no mapa dela, cria e anuncia o próprio grupo
    };
    let cfg = Object.assign({}, PADRAO);
    try { Object.assign(cfg, JSON.parse(localStorage.getItem('vtUpCfg') || '{}')); } catch (e) {}
    const salvar = () => { try { localStorage.setItem('vtUpCfg', JSON.stringify(cfg)); } catch (e) {} };

    if (RT) {
        Object.defineProperty(cfg, 'ligado', { get: () => RT.canAct(MODOS) && campoPermitido() });
        for (const k of ['hp', 'mp', 'res']) Object.defineProperty(cfg, k, { get: () => RT.core.cfg[k] });
        Object.defineProperty(cfg, 'ntfy', { get: () => RT.core.cfg.avisos ? RT.core.cfg.ntfy : '' });
        Object.assign(cfg, { ovos: false, cacada: false, comprarPocoes: false });
    }
    const TICK_MS = 300;
    const SEM_XP_MS = 25000;          // sem ganhar XP por 25s → anda pelo mapa procurando monstro
    const POCAO_MIN = 200, POCAO_ALVO = 500, MAX_LOTES = 10;

    // Mapas de up (lidos na Amanda). Ordem crescente de nível.
    const MAPAS = [
        ['portal4', 'Clareira do Alvorecer', 1, 10], ['portal6', 'Trilha dos Ventos', 11, 16],
        ['portal23', 'Bosque das Miragens', 17, 23], ['portal24', 'Vale Sereno', 24, 30],
        ['portal25', 'Bambuzal Prateado', 31, 35], ['portal26', 'Retiro dos Anciãos', 36, 39],
        ['portal27', 'Mata dos Sussurros', 40, 43], ['portal28', 'Ruínas de Elbeth', 44, 47],
        ['portal29', 'Vilarejo Soterrado', 48, 51], ['portal30', 'Enseada de Kazan', 52, 55],
        ['portal31', 'Ermo Rachado', 56, 60], ['portal32', 'Dunas Silentes', 61, 63],
        ['portal33', 'Catacumbas de Kazan', 64, 66], ['portal34', 'Areia Esquecida', 67, 69],
        ['portal35', 'Espinhal Seco', 70, 71], ['portal36', 'Catacumbas Profundas', 72, 74],
        ['portal38', 'Fossa Cinérea', 75, 77], ['portal39', 'Terra Interdita', 78, 82],
        ['portal40', 'Oásis de Cinzas', 83, 85], ['portal41', 'Campo dos Caídos', 86, 88],
        ['portal42', 'Colmeia do Abismo', 89, 91], ['portal43', 'Grutas Fúngicas', 92, 94],
        ['portal44', 'Templo Profanado', 95, 97], ['portal45', 'Santuário das Trevas', 98, 100],
        ['portal46', 'Salinas dos Ossos', 101, 120], ['portal47', 'Picos Gelados', 121, 140],
        ['portal48', 'Ermos Vulcânicos', 141, 160], ['portal49', 'Cidadela Sombria', 161, 180],
        ['portal50', 'Trono das Cinzas', 181, 200], ['portal51', 'Salinas Malditas', 201, 250],
        ['portal52', 'Geleira Eterna', 251, 300], ['portal53', 'Forja do Abismo', 301, 350],
        ['portal54', 'Trono do Caos', 351, 400], ['portal95', 'Jardins Celestes', 401, 420],
        ['portal96', 'Pântano das Raízes', 421, 440], ['portal97', 'Floresta de Cristal', 441, 460],
        ['portal98', 'Ossário dos Titãs', 461, 480], ['portal99', 'Fenda do Vazio', 481, 500],
    ];

    // Ordem de pontos de habilidade (Tier 1), baseada no guia da Arqueira.
    // [id da habilidade, rank desejado]. O bot percorre a lista e compra o 1º que puder.
    const HAB_T1 = [
        // 1) 1 ponto em cada técnica assim que liberar
        ['vt_a_perfura', 1], ['vt_a_leque', 1], ['vt_a_veneno', 1], ['vt_a_chuva', 1], ['vt_a_salto', 1],
        ['vt_a_glacial', 1], ['vt_a_foco', 1], ['vt_a_trovao', 1], ['vt_a_tempestade', 1],
        ['vt_a_lanca', 1], ['vt_a_fenix', 1],
        // 2) ordem do guia (Nv 50 → Nv 100)
        ['a_olho_aguia', 1], ['vt_a_leque', 2], ['a_mira', 1], ['vt_a_trovao', 2], ['vt_a_perfura', 2],
        ['a_olho_aguia', 2], ['vt_a_leque', 3], ['vt_a_tempestade', 2], ['vt_a_lanca', 2], ['vt_a_fenix', 2],
        ['vt_a_foco', 2], ['a_mira', 2], ['vt_a_trovao', 3], ['vt_a_perfura', 3], ['a_olho_aguia', 3],
        ['vt_a_lanca', 3], ['vt_a_tempestade', 3], ['vt_a_fenix', 3], ['vt_a_leque', 4],
    ];


    // ===================== PERFIS DE CLASSE (v0.20) =====================
    // Cada classe com os próprios dados, lidos do cliente do jogo (SKILL_TREES): técnica, nível de liberar e
    // DANO POR SEGUNDO de recarga (dano % ÷ recarga, no rank 1). Mesma lógica da Arqueira:
    //  rank 1 em tudo que libera → Ritmo de Caça 5 → crítico + as técnicas de maior dano/s → Mente Afiada → resto.
    // B = reforço (fica ligado o tempo todo). Curas e utilidades sem dano ficam fora da barra.
    const PERFIS = {
        arqueira: { nome: 'Arqueira', magico: false,
            t1: { buff: 'vt_a_foco', crit: 'a_olho_aguia', dano: 'a_mira',
                  tec: [['vt_a_perfura', 1, 53], ['vt_a_leque', 5, 83], ['vt_a_veneno', 10, 41], ['vt_a_chuva', 15, 36], ['vt_a_salto', 20, 42],
                        ['vt_a_glacial', 25, 23], ['vt_a_trovao', 35, 60], ['vt_a_tempestade', 45, 44], ['vt_a_lanca', 55, 46], ['vt_a_fenix', 65, 42]] },
            t2: { buff: 'vt2_a_vento', crit: 'a2_falcao', dano: 'a2_mira',
                  tec: [['vt2_a_rajada', 1, 83], ['vt2_a_espinhos', 10, 67], ['vt2_a_glacial', 20, 70], ['vt2_a_falcao', 45, 59], ['vt2_a_cometa', 60, 65]] } },
        lutador: { nome: 'Lutador', magico: false,
            t1: { buff: 'vt_l_grito', crit: 'l_furia', dano: 'l_braco',
                  tec: [['vt_l_soco', 1, 78], ['vt_l_pisao', 5, 23], ['vt_l_rajada', 10, 39], ['vt_l_quebra', 15, 38], ['vt_l_salto', 20, 34],
                        ['vt_l_gancho', 25, 46], ['vt_l_chamas', 35, 23], ['vt_l_onda', 45, 52], ['vt_l_furia', 55, 37], ['vt_l_meteoro', 65, 57]] },
            t2: { buff: 'vt2_l_vulcao', crit: 'l2_furia', dano: 'l2_braco',
                  tec: [['vt2_l_dragao', 1, 93], ['vt2_l_pilares', 10, 58], ['vt2_l_brasas', 20, 75], ['vt2_l_massacre', 45, 69], ['vt2_l_cataclismo', 60, 75]] } },
        heroifoice: { nome: 'Ceifador', magico: false,
            t1: { buff: 'vt_f_pacto', crit: 'f_sede', dano: 'f_gume',
                  tec: [['vt_f_ceifa', 1, 66], ['vt_f_gancho', 5, 28], ['vt_f_colheita', 10, 26], ['vt_f_turbilhao', 15, 39], ['vt_f_marca', 20, 38],
                        ['vt_f_costas', 25, 49], ['vt_f_sangria', 35, 25], ['vt_f_espectro', 45, 59], ['vt_f_necropole', 55, 42], ['vt_f_execucao', 65, 65]] },
            t2: { buff: 'vt2_f_ritual', crit: 'f2_sede', dano: 'f2_gume',
                  tec: [['vt2_f_rasgo', 1, 90], ['vt2_f_abismo', 10, 65], ['vt2_f_cadaver', 20, 82], ['vt2_f_furia', 45, 78], ['vt2_f_juizo', 60, 85]] } },
        sacerdotisa: { nome: 'Sacerdotisa', magico: true,
            t1: { buff: 'vt_s_bencao', crit: 's_fe', dano: 's_luz', extra: ['vt_s_cura'],
                  tec: [['vt_s_raio', 1, 51], ['vt_s_castigo', 10, 23], ['vt_s_nova', 15, 16], ['vt_s_purifica', 20, 27], ['vt_s_fonte', 25, 14],
                        ['vt_s_danca', 35, 21], ['vt_s_milagre', 45, 27], ['vt_s_julgamento', 55, 33], ['vt_s_ira', 65, 50]] },
            t2: { buff: 'vt2_s_aurora', crit: 's2_fe', dano: 's2_luz',
                  tec: [['vt2_s_lanca', 1, 69], ['vt2_s_prisao', 10, 41], ['vt2_s_florescer', 20, 45], ['vt2_s_revoada', 45, 41], ['vt2_s_juizo', 60, 65]] } },
        magico: { nome: 'Mágico', magico: true,
            t1: { buff: 'vt_m_manto', crit: 'mg_foco', dano: 'mg_poder_arcano', extra: ['mg_fluxo_mana'],
                  tec: [['vt_m_lanca', 1, 43], ['vt_m_dreno', 5, 26], ['vt_m_inverno', 10, 16], ['vt_m_meteoros', 15, 55], ['vt_m_singular', 25, 28],
                        ['vt_m_portas', 35, 67], ['vt_m_sol', 55, 54]] },
            t2: { buff: 'vt2_m_coroa', crit: 'm2_foco', dano: 'm2_arcano', extra: ['m2_mente'],
                  tec: [['vt2_m_cometa', 1, 61], ['vt2_m_nevasca', 10, 57], ['vt2_m_corrente', 20, 90], ['vt2_m_fenda', 45, 64], ['vt2_m_apocalipse', 60, 73]] } },
        cavaleiro: { nome: 'Cavaleiro', magico: false,
            t1: { buff: 'vt_egide', crit: null, dano: 'c_fe_sagrada',
                  tec: [['vt_corte', 1, 52], ['vt_estocada', 5, 50], ['vt_tormenta', 10, 63], ['vt_lua', 15, 29], ['vt_anel', 20, 32], ['vt_prisao', 25, 38],
                        ['vt_juizo', 35, 40], ['vt_ciclone', 45, 54], ['vt_cortes', 55, 44], ['vt_orbita', 65, 51], ['vt_iai', 75, 50]] },
            t2: { buff: 'vt2_c_bastiao', crit: 'c2_ira', dano: 'c2_fe',
                  tec: [['vt2_c_ruptura', 1, 78], ['vt2_c_vendaval', 10, 77], ['vt2_c_martelo', 20, 56], ['vt2_c_espectral', 45, 79], ['vt2_c_cataclismo', 60, 75]] } },
    };
    // ordem de compra de um Tier: rank 1 em tudo (na ordem que libera) → crítico e as de maior dano/s
    function planoTier(T) {
        if (!T) return [];
        const L = [];
        for (const [id] of T.tec) L.push([id, 1]);
        L.push([T.buff, 1]);
        for (const x of (T.extra || [])) L.push([x, 1]);
        const top = T.tec.slice().sort((a, b) => b[2] - a[2]).map((x) => x[0]);
        const c = T.crit || T.dano;
        L.push([c, 1], [top[0], 2], [top[1], 2], [c, 2], [top[2], 2], [top[0], 3], [top[1], 3], [T.dano, 1], [c, 3],
               [top[2], 3], [top[3], 2], [top[4], 2], [T.buff, 2], [top[0], 4], [top[1], 4], [c, 4], [top[2], 4], [T.dano, 2], [top[3], 3]);
        return L.filter((x) => x[0]);
    }
    // v0.21: no Tier 2+ NÃO gasta ponto em técnica fraca do Tier 1. Do Tier 1 só entra o que vai pra barra
    // (as 8 melhores somando os dois Tiers: reforço + as de maior dano/s) e o crítico do Tier 1 (barato).
    // Ordem: rank 1 nas técnicas do Tier 2 → rank 1 nas do Tier 1 que vão pra barra → críticos → ranks das
    // de maior dano/s (dos dois Tiers juntos). Foi o que fiz na Arqueira em 16/12 (Nv 57, 30 pontos).
    function planoTier2(P) {
        const T1 = P.t1, T2 = P.t2;
        const barra = prioridadeBarraTier(P, 2).slice(0, 8);
        const t1Barra = barra.filter((id) => T1.tec.some((x) => x[0] === id) || id === T1.buff);
        const dps = {}; for (const x of T1.tec.concat(T2.tec)) dps[x[0]] = x[2];
        const top = barra.filter((id) => dps[id]).sort((a, b) => dps[b] - dps[a]);
        const c2 = T2.crit || T2.dano, c1 = T1.crit || T1.dano;
        const L = [];
        for (const [id] of T2.tec) L.push([id, 1]);
        L.push([T2.buff, 1]);
        for (const id of t1Barra) L.push([id, 1]);
        for (const x of (T2.extra || [])) L.push([x, 1]);
        L.push([c2, 1], [c1, 1], [top[0], 2], [top[1], 2], [top[2], 2], [c2, 2], [top[3], 2], [c1, 2], [top[0], 3], [top[1], 3],
               [T2.dano, 1], [c2, 3], [top[2], 3], [top[4], 2], [top[5], 2], [T2.buff, 2], [top[0], 4], [top[1], 4], [c2, 4], [T2.dano, 2], [top[2], 4]);
        return L.filter((x) => x[0]);
    }
    const ehDoTier2 = (P, id) => /^vt2_/.test(id) || [P.t2.crit, P.t2.dano, P.t2.buff].concat(P.t2.extra || []).includes(id);
    function prioridadeBarraTier(P, tr) {
        const ts = [P.t1].concat(tr >= 2 ? [P.t2] : []);
        const buffs = ts.map((t) => t.buff).reverse();
        const tec = ts.flatMap((t) => t.tec).sort((a, b) => b[2] - a[2]).map((x) => x[0]);
        return buffs.concat(tec);
    }
    let classeCache = '';
    function classe() {
        if (classeCache) return classeCache;
        const ids = Array.from(document.querySelectorAll('.rhb-sk[data-rhbid^="vt"], button.rcb-sk img'))
            .map((e) => e.dataset && e.dataset.rhbid ? e.dataset.rhbid : (e.getAttribute('src') || '').split('/').pop());
        for (const id of ids) {
            const m = String(id).match(/^vt\d?_([alfsm])_/);
            if (m) { classeCache = { a: 'arqueira', l: 'lutador', f: 'heroifoice', s: 'sacerdotisa', m: 'magico' }[m[1]]; break; }
            if (/^vt2?_?c?_?(corte|estocada|tormenta|ruptura|vendaval)/.test(id)) { classeCache = 'cavaleiro'; break; }
        }
        if (classeCache) log(`classe: ${PERFIS[classeCache].nome}`);
        return classeCache || 'arqueira';
    }
    const perfil = () => PERFIS[classe()] || PERFIS.arqueira;
    // barra: reforços primeiro, depois o maior dano/s (Tier atual + anteriores)
    function prioridadeBarra() {
        const P = perfil(), tr = tier();
        const ts = [P.t1].concat(tr >= 2 ? [P.t2] : []);
        const buffs = ts.map((t) => t.buff).reverse();
        const tec = ts.flatMap((t) => t.tec).sort((a, b) => b[2] - a[2]).map((x) => x[0]);
        return buffs.concat(tec);
    }

    // ===================== UTILITÁRIOS =====================
    const visivel = (el) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
    };
    const txt = (e) => (e ? (e.innerText || e.textContent || '') : '').replace(/\s+/g, ' ').trim();
    const espera = async (ms) => {
        const geracao = geracaoCampo;
        if (RT) await RT.esperar(ms, MODOS); else await new Promise(r => setTimeout(r, ms));
        if (RT && (geracao !== geracaoCampo || !campoPermitido())) throw Object.assign(new Error('Campo interrompido'),{name:'ArcPausa'});
    };
    const ultimo = {};
    const pode = (k, ms) => { const a = Date.now(); if ((ultimo[k] || 0) + ms > a) return false; ultimo[k] = a; return true; };
    function clicar(el) {
        if (RT && (!RT.canAct(MODOS) || !campoPermitido() || (tarefaCampo && tarefaCampo.geracao !== geracaoCampo))) return false;
        return acionar(el);
    }
    function acionar(el) {
        if (!el || typeof globalThis.VTAHK?.clique !== 'function') return false;
        VTAHK.clique(el);
        return true;
    }

    // ===================== LEITURA DO JOGO =====================
    const nivel = () => { const m = txt(document.querySelector('.rpv-par')).match(/Nv\s*(\d+)/); return m ? +m[1] : 0; };
    const mapaAtual = () => txt(document.querySelector('.rmp-mini')).replace(/^[\d,\s]+/, '');
    // 3.43.20: na Praça (cidade), com o Automático ligado, o jogo ataca os bonecos de treino.
    const naCidade = () => /^Praça/i.test(mapaAtual());
    const pctBarra = (sel) => { const i = document.querySelector(sel); const w = i && i.firstElementChild && parseFloat(i.firstElementChild.style.width); return isNaN(w) ? 100 : w; };
    const xpTexto = () => txt(document.querySelector('.hc-xp'));
    const ouro = () => parseInt(txt(document.querySelector('.cw-gold')).replace(/\D/g, ''), 10) || 0;
    // Tier = quantas abas de "Luta" (I, II, III, IV) estão liberadas na janela de habilidades
    const tier = () => Math.max(1, Array.from(document.querySelectorAll('.rhb-aba')).slice(0, 4).filter((a) => !a.classList.contains('is-lock')).length);
    function mapaAlvo(nv) {
        let alvo = MAPAS[0];
        for (const m of MAPAS) if (nv >= m[2]) alvo = m;   // o mapa mais alto que o nível já libera
        return alvo;
    }
    // 3.43.16: mapa do nível para o farm forçado, pulando os bloqueados por chefe ou por nível (acesso().ok === false).
    function mapaFarmDoNivel(nv) {
        const alvo = mapaAlvo(nv);
        for (let i = MAPAS.indexOf(alvo); i >= 0; i--) {
            const m = MAPAS[i], e = acesso(m);
            if (!e || e.ok !== false) return m;
        }
        return alvo;
    }
    // ===================== ATRIBUTOS =====================
    // Tier 1: tudo em Força. Tier 2+: Força até o Dano Físico passar do limite, depois Inteligência até 95, depois Força.
    const LIMITE_FISICO = { 1: 999999, 2: 560, 3: 1100, 4: 1100 };
    function lerStatus() {
        const st = document.getElementById('panelStatus');
        const t = txt(st);
        const n = (re) => { const m = t.match(re); return m ? parseFloat(m[1].replace(',', '.')) : 0; };
        return {
            pontos: n(/Pontos disponíveis:\s*(\d+)/),
            fisico: n(/Dano Físico\s*([\d.,]+)/),
            int: n(/Inteligência\s*(\d+)/),
        };
    }
    // 3.38.0: no Completo quem gasta pontos é o farm (unificado/farm.js). O antigo preset 'original',
    // único caso em que o Upar gastava pontos com o runtime, não existe mais, e os ramos foram removidos.
    function pontosPermitidos() { return !RT; }
    async function distribuirAtributos() {
        if (RT) return false;
        const st = document.getElementById('panelStatus');
        if (!st) return false;
        let s = lerStatus();
        if (s.pontos <= 0) return false;
        const tr = tier();
        let gastos = 0;
        while (s.pontos > 0 && gastos < 50) {
            if (!pontosPermitidos()) break;
            let attr = 'forca';
            if (perfil().magico) attr = 'inteligencia';          // v0.20: Mágico e Sacerdotisa: dano vem da Inteligência
            else if (tr >= 2 && s.fisico >= LIMITE_FISICO[tr] && s.int < 95) attr = 'inteligencia';
            clicar(st.querySelector(`.attr-btn[data-attr="${attr}"]`));
            const antes = s.pontos;
            await espera(150);
            s = lerStatus();
            if (antes <= s.pontos) break;
            gastos += antes - s.pontos;
        }
        if (!gastos) return false;
        await espera(300);
        if (!pontosPermitidos()) return false;
        clicar(document.querySelector('.ric-ok'));          // confirma os pontos
        await espera(500);
        log(`atributos: +${gastos} ponto(s)`);
        return true;
    }

    // ===================== HABILIDADES E MAESTRIAS =====================
    // Os pontos são os mesmos pra técnicas e maestrias. Maestria custa ouro também.
    // Prioridade: rank 1 nas técnicas novas → Ritmo de Caça 5 e Mente Afiada 5 → resto das técnicas.
    const MAESTRIAS = [            // [aba, id, rank desejado] na ordem do guia
        ['Mestre do Up', 'u_ritmo_caca', 5],
        ['Arcanista', 'a_mente_afiada', 5],
        ['Arcanista', 'a_poder_arcano', 5],
        ['Arcanista', 'a_barreira', 2],
        ['Arcanista', 'a_tempestade', 1],
    ];
    const PTS_RANK_MAESTRIA = [1, 1, 2, 2, 3];      // pontos de cada rank (1º ao 5º)
    const OURO_RANK_MAESTRIA = [150, 250, 400, 600, 900];   // ouro de cada rank (1º ao 5º)
    let custoOuroHab = 50;                          // estimativa do ouro de 1 rank de habilidade (vai se ajustando)
    const pontosHab = () => parseInt(txt(document.querySelector('.rhb-pts b')), 10) || 0;
    const rankNo = (el) => { const m = txt(el && el.querySelector('.rhb-lv, .rmm-lv')).match(/(\d+)\s*\/\s*(\d)/); return m ? +m[1] : 0; };
    const custoDoBotao = (b) => { const m = (b && b.title || '').match(/custa\s*(\d+)/); return m ? +m[1] : 1; };
    async function abrirAba(re) {
        const aba = Array.from(document.querySelectorAll('.rhb-aba')).find((a) => re.test(txt(a)));
        if (!aba || aba.classList.contains('is-lock')) return false;
        if (!aba.classList.contains('is-on')) { clicar(aba); await espera(600); }
        return true;
    }
    // v0.3.1: só abre a janela de habilidades quando algo mudou (pontos, ouro ou nível) desde a última
    // tentativa sem compra. Antes ela abria a cada 15s à toa quando os pontos estavam guardados p/ maestria.
    let ultimaTentativaHab = '';
    async function distribuirHabilidades() {
        if (RT) {
            if (RT.config.presetFarm === 'manual') return false;
            return globalThis.ARCCompletoFarm.executar({rt:RT,txt,visivel,espera,log,abrirAba,nivel,tier});
        }
        // v0.7.1: com a janela fechada o jogo NÃO mostra os pontos (fica vazio) — antes o bot achava que eram 0
        // e nunca abria a janela. Agora ele abre quando o nível ou o ouro mudam, ou a cada 5 min.
        const chave = `${nivel()}|${Math.floor(ouro() / 200)}`;
        if (chave === ultimaTentativaHab && !pode('hab-forcado', 300000)) return false;
        const ov = document.getElementById('rhbOverlay');
        const abriu = !ov || !visivel(ov);
        if (abriu) {
            const hab = () => [...document.querySelectorAll('.rtp-hab')].find(visivel);
            clicar(hab()); await espera(700);
        }
        let compras = 0;
        try {
            if (pontosHab() <= 0) { ultimaTentativaHab = `${nivel()}|${Math.floor(ouro() / 200)}`; return false; }
            const nv = nivel();
            // PRIORIDADE (v0.7, combinado com o jogador):
            //   1º) rank 1 em toda técnica de dano que liberar
            //   2º) RITMO DE CAÇA até o 5 (Mestre do Up, +10% de XP) — guarda ponto e ouro só pra ele
            //   3º) técnicas "baratas" (rank que custa até 4 pontos), na ordem do guia
            //   4º) Mente Afiada (Arcanista, crítico) — quando o que sobrou nas técnicas é caro (8+ pontos)
            //   5º) técnicas caras (rank 4, 8 pontos)
            //   6º) Poder Arcano, Barreira e Tempestade Arcana
            // Por quê: no começo, 1 rank de técnica dá ~+10% de dano numa magia por 2–4 pontos; o rank de
            // Mente Afiada dá ~+1,5% no dano total. Quando os ranks de técnica passam a custar 8 pontos,
            // a Mente Afiada fica mais vantajosa por ponto.
            const comprarTecnicas = async (filtro, maxCusto, reservaPts, reservaOuro) => {
                let n = 0;
                // v0.20: plano da classe, Tier a Tier — no Tier 2+ as técnicas do Tier 2 (aba II) vêm primeiro
                const P = perfil();
                let abas = [[/^I$/, classe() === 'arqueira' ? HAB_T1 : planoTier(P.t1)]];
                if (tier() >= 2 && P.t2) {
                    const pl = planoTier2(P);
                    abas = [[/^II$/, pl.filter((x) => ehDoTier2(P, x[0]))], [/^I$/, pl.filter((x) => !ehDoTier2(P, x[0]))]];
                }
                for (const [reAba, PLANO] of abas) {
                if (!(await abrirAba(reAba))) continue;
                for (let volta = 0; volta < 40; volta++) {
                    const livre = pontosHab() - reservaPts;
                    if (livre <= 0) break;
                    if (nv >= 20 && ouro() - reservaOuro < custoOuroHab) break;    // habilidade custa ouro a partir do Nv 20
                    const item = PLANO.filter(filtro).find(([id, alvo]) => {
                        const el = document.querySelector(`.rhb-sk[data-rhbid="${id}"]`);
                        if (!el || rankNo(el) >= alvo) return false;
                        const b = el.querySelector('.rhb-mais');
                        const c = custoDoBotao(b);
                        return b && !b.disabled && c <= livre && c <= maxCusto;
                    });
                    if (!item) break;
                    if (!pontosPermitidos()) break;
                    const antes = pontosHab(), ouroAntes = ouro();
                    clicar(document.querySelector(`.rhb-sk[data-rhbid="${item[0]}"] .rhb-mais`));
                    await confirmarCustoOuro();
                    await espera(300);
                    if (pontosHab() >= antes) break;          // não comprou (falta ouro?): para aqui
                    const gasto = ouroAntes - ouro();
                    if (gasto > 0) custoOuroHab = Math.max(custoOuroHab, gasto);
                    n++;
                }
                }
                return n;
            };
            // compra ranks de uma maestria até o alvo; devolve {r, travado}
            const comprarMaestria = async (nomeAba, id, alvo) => {
                if (!(await abrirAba(new RegExp(nomeAba)))) return { r: 0, travado: true };
                let no = document.querySelector(`.rmm-no[data-rhbid="${id}"]`);
                for (let i = 0; i < 5 && no && rankNo(no) < alvo; i++) {
                    const b = no.querySelector('.rhb-mais');
                    if (!b || b.disabled) break;                       // falta nível, ponto ou ouro
                    if (!pontosPermitidos()) break;
                    const antes = pontosHab();
                    clicar(b); await confirmarCustoOuro(); await espera(400);
                    if (pontosHab() >= antes) break;
                    compras++;
                    no = document.querySelector(`.rmm-no[data-rhbid="${id}"]`);
                    log(`maestria: ${txt(no && no.querySelector('.rmm-nm')) || id} → rank ${rankNo(no)}`);
                }
                return { r: rankNo(no), travado: !no || no.classList.contains('is-lock') };
            };
            // 1º
            compras += await comprarTecnicas(([id, alvo]) => /^vt/.test(id) && alvo === 1, 99, 0, 0);
            // 2º Ritmo de Caça
            let reservaPts = 0, reservaOuro = 0;
            if (nv >= 10) {
                const rc = await comprarMaestria('Mestre do Up', 'u_ritmo_caca', 5);
                if (!rc.travado && rc.r < 5) { reservaPts = PTS_RANK_MAESTRIA[rc.r]; reservaOuro = OURO_RANK_MAESTRIA[rc.r]; }
            }
            // 3º técnicas baratas (guardando o próximo rank do Ritmo)
            compras += await comprarTecnicas(() => true, 4, reservaPts, reservaOuro);
            // 4º, 5º e 6º só depois do Ritmo de Caça completo
            if (nv >= 10 && reservaPts === 0) {
                await comprarMaestria('Arcanista', 'a_mente_afiada', 5);
                compras += await comprarTecnicas(() => true, 99, 0, 0);
                for (const [aba, id, alvo] of MAESTRIAS.filter((m) => !['u_ritmo_caca', 'a_mente_afiada'].includes(m[1]))) {
                    await comprarMaestria(aba, id, alvo);
                }
            }
            const reserva = reservaPts;
            if (compras) log(`habilidades/maestrias: ${compras} compra(s)` + (reserva ? ` · guardando ${reserva} ponto(s) e ${reservaOuro} de ouro p/ o Ritmo de Caça` : ''));
            else {
                if (RT && pontosHab() && pode('log-reserva',120000)) log('Pontos · ' + pontosHab() + ' de habilidade livres, sem compra disponível no plano ou saldo insuficiente');
                ultimaTentativaHab = chave;
            }
            return compras > 0;
        } finally {
            try {
                await abrirAba(/^I$/);
                aprendidas = Array.from(document.querySelectorAll('.rhb-sk[data-rhbid^="vt_"]')).filter((el) => rankNo(el) >= 1).map((el) => el.dataset.rhbid);
                if (tier() >= 2 && await abrirAba(/^II$/)) aprendidas = aprendidas.concat(Array.from(document.querySelectorAll('.rhb-sk[data-rhbid^="vt2_"]')).filter((el) => rankNo(el) >= 1).map((el) => el.dataset.rhbid));
            } catch (e) {}
            if (abriu) { clicar(document.querySelector('.rhb-x')); await espera(300); }
        }
    }

    // v0.8: fecha janelas que o bot abriu e que ficavam na tela (Caçada, Achar grupo)
    function fecharJanelasSoltas() {
        for (const id of ['rgpAchar', 'rgpConvite', 'rgpAuto']) {
            const w = document.getElementById(id);
            if (visivel(w)) { const x = w.querySelector('.rgp-win-x'); if (x) VTAHK.clique(x); }
        }
        const cc = document.querySelector('.up-city-close');
        if (visivel(cc) && paineisCacada().some(visivel) && !lerCacada().chefe) VTAHK.clique(cc);   // v0.12: na luta de chefe, não fecha
    }
    // fecha a janela do mapa (M) se ela estiver aberta — v0.4: antes ela às vezes ficava aberta e travava o Automático
    function fecharMapa() {
        const ov = document.getElementById('rmpOverlay');
        if (ov && getComputedStyle(ov).display !== 'none') { const x = ov.querySelector('.rmp-x'); if (x) VTAHK.clique(x); }
    }
    // 3.43.18: janelas do jogo que ficam abertas por engano (Mapa do Mundo, Ranking, menu Esc, ficha, habilidades,
    // missões e conquistas) bloqueiam os cliques do bot e travam o Upar e o farm de poções. Fecha uma por vez.
    function fecharJanelasPresas() {
        const mundo = document.getElementById('amuTela');
        if (visivel(mundo)) {
            const x = ['.amf-x', '.amut-x'].map(s => document.querySelector(s)).find(visivel);
            if (x) { VTAHK.clique(x); return true; }
        }
        const mapa = document.getElementById('rmpOverlay');
        if (mapa && getComputedStyle(mapa).display !== 'none') { const x = mapa.querySelector('.rmp-x'); if (x) { VTAHK.clique(x); return true; } }
        // 3.44.4: Mapa-Múndi da Caçada (#panelMapa) aberto por engano cobre o mapa e trava o teleporte.
        const mapaCac = document.getElementById('panelMapa');
        if (visivel(mapaCac)) { const voltar = mapaCac.querySelector('#btnHuntBackCity'); if (visivel(voltar)) { VTAHK.clique(voltar); return true; } }
        const ranking = document.getElementById('rrkOverlay');
        if (ranking && !ranking.hidden) { const x = ranking.querySelector('.rrk-x'); if (x) { VTAHK.clique(x); return true; } }
        const conq = document.getElementById('rcqWin');
        if (conq && !conq.hidden) { const x = conq.querySelector('.rcq-x'); if (x) { VTAHK.clique(x); return true; } }
        const ficha = document.getElementById('ricOverlay');
        if (visivel(ficha)) { const x = ficha.querySelector('.ric-info .ric-x'); if (x) { VTAHK.clique(x); return true; } }
        const hab = document.getElementById('rhbOverlay');
        if (visivel(hab)) { const x = hab.querySelector('.rhb-x'); if (x) { VTAHK.clique(x); return true; } }
        const miss = document.getElementById('lvmOv');
        if (visivel(miss)) { const x = miss.querySelector('.lvm-x'); if (x) { VTAHK.clique(x); return true; } }
        // 3.43.82: com o Menu de Funções aberto, o botão rtp-menu fica coberto pelo próprio painel
        // e o clique físico não fecha nada. O X do painel é #rtpMenu .rml-x.
        const menu = document.querySelector('#rtpMenu .rml-x') || document.querySelector('button.rtp-menu.is-on');
        if (menu && visivel(menu)) { VTAHK.clique(menu); return true; }
        return false;
    }

    // ===================== TELEPORTE (Mapa → Mundo) =====================
    // Abre o mapa (M) → "Mundo" → escolhe o mapa na lista. Funciona sem VIP.
    const navegacao = { clicar, espera };
    async function abrirMundo({ clicar, espera } = navegacao) {
        if (RT?.atividadeAtual() === 'chefesXP' && tarefaCampo) tarefaCampo.mapaAberto = true;
        // 3.43.80: Menu de Funções aberto (ex.: depois de religar a Caçada) cobre o botão Mundo e
        // impedia a lista de mapas de abrir. Fecha antes de navegar.
        const menuAberto = document.querySelector('#rtpMenu .rml-x') || document.querySelector('button.rtp-menu.is-on');
        if (menuAberto && visivel(menuAberto)) { clicar(menuAberto); await espera(450); }
        clicar(document.querySelector('.rmp-ob[title="Mapa (M)"]'));
        await espera(800);
        const mundo = Array.from(document.querySelectorAll('.rmp-at')).find((b) => /Mundo/.test(txt(b) + ' ' + (b.title || '')));
        if (!mundo) throw new Error('não achei o botão "Mundo" no mapa');
        clicar(mundo);
        await espera(900);
        const tela = document.getElementById('amuTela');
        if (!visivel(tela)) throw new Error('a lista de mapas não abriu');
        return tela;
    }
    function fecharMundo(clicar = navegacao.clicar) {
        for (const s of ['.amf-x', '.amut-x']) { const b = document.querySelector(s); if (visivel(b)) clicar(b); }
        fecharMapa();
    }
    async function selecionarNaLista(tela, id, nome, { clicar, espera } = navegacao) {
        let li = tela.querySelector(`.amut-li[data-li="${id}"]`);
        const pags = tela.querySelectorAll('.amu-pags i');
        for (let i = 0; !li && i < pags.length; i++) {
            clicar(tela.querySelector(`.amu-pags i[data-ip="${i}"]`));
            await espera(400);
            li = tela.querySelector(`.amut-li[data-li="${id}"]`);
        }
        if (!li) throw new Error('não achei ' + nome + ' na lista de mapas');
        // 3.43.21: o mapa abre com a ficha do mapa atual (overlay de tela cheia #amuFicha) por cima
        // da lista e engolia o clique no item. Fecha a ficha antes de escolher o destino.
        const ficha = document.querySelector('.amf-x');
        if (visivel(ficha)) { clicar(ficha); await espera(350); }
        clicar(li);
        await espera(600);
    }
    // devolve: 'ok', 'chefe' (precisa vencer o chefe do mapa anterior) ou lança erro
    async function irParaMapa(m, valido=()=>true, nav=navegacao) {
        const { clicar, espera } = nav;
        const [id, nome] = m;
        if (RT?.atividadeAtual() === 'chefesXP' && tarefaCampo) tarefaCampo.destino = nome;
        log('indo para ' + nome);
        pausaAuto = true;
        setTimeout(() => { pausaAuto = false; }, 12000);
        const tela = await abrirMundo(nav);
        await selecionarNaLista(tela, id, nome, nav);
        const ir = Array.from(document.querySelectorAll('.amf-ir')).find((b) => !b.classList.contains('amf-enf'));
        if (!ir || ir.classList.contains('off')) {
            const motivo = txt(ir);
            fecharMundo(clicar);
            if (/Chefe/i.test(motivo)) return 'chefe';
            if (/Você está aqui/i.test(motivo)) return 'ok';   // 3.43.20: o jogo já está neste mapa
            throw new Error(nome + ' bloqueado: ' + motivo);
        }
        if(!valido()){fecharMundo(clicar);return 'cancelado';}
        clicar(ir);
        if (nav.confirmarViagem) return nav.confirmarViagem(nome);
        await espera(4000);
        if(!valido()){confirmarDialogo(false);return 'cancelado';}
        confirmarDialogo(true);
        await espera(3000);
        return 'ok';
    }

    // ===================== CHEFE DO MAPA =====================
    // Pra liberar o próximo mapa é preciso vencer o chefe do mapa atual (ex.: Krolgar na Clareira).
    const tentativasChefe = new Map();
    async function enfrentarChefe(m) {
        const [id, nome] = m;
        const progressao = RT?.atividadeAtual() !== 'mapa';
        const agora = Date.now();
        const recentes = (tentativasChefe.get(id) || []).filter(t => agora - t < 300000);
        if (progressao && recentes.length >= 3) {
            const segundos = Math.ceil((recentes[0] + 300000 - agora) / 1000);
            log('Chefe de ' + nome + ' · 3 entradas em 5 min · nova tentativa em ' + segundos + ' s');
            return false;
        }
        log('Abrindo chefe de ' + nome);
        pausaAuto = true;
        setTimeout(() => { pausaAuto = false; }, 9000);
        const tela = await abrirMundo();
        await selecionarNaLista(tela, id, nome);
        const aba = Array.from(document.querySelectorAll('.amf-aba')).find((a) => txt(a) === 'Chefe');
        if (aba) { clicar(aba); await espera(500); }
        const enf = document.querySelector('.amf-ir.amf-enf');
        if (!enf || enf.classList.contains('off')) { fecharMundo(); throw new Error('chefe de ' + nome + ' ainda não liberou'); }
        if (enf.disabled || !visivel(enf) || !cfg.ligado || (progressao && !emUp())) {
            fecharMundo();
            return false;
        }
        if (RT?.atividadeAtual() === 'chefesXP') chefeProgressaoMisto = {ate:Date.now()+20000,entrou:false};
        clicar(enf);
        await espera(5000);
        if (!cfg.ligado || (progressao && !emUp())) return false;
        if (!naArenaChefe() && !naLutaPainel()) confirmarDialogo(true);
        if (!progressao) return true;
        for (let i = 0; i < 12 && emUp(); i++) {
            if (naArenaChefe() || naLutaPainel()) {
                recentes.push(Date.now());
                tentativasChefe.set(id, recentes);
                log('Chefe de ' + nome + ' · entrada confirmada');
                return true;
            }
            await espera(250);
        }
        log('Chefe de ' + nome + ' · entrada não confirmada, sem contar derrota');
        if (RT?.atividadeAtual() === 'chefesXP') chefeProgressaoMisto = null;
        return false;
    }
    const naArenaChefe = () => /^Arena/i.test(mapaAtual()) || /(?:Boss|Chefe)\s*[·—]/i.test(mapaAtual());
    function emChefeProgressaoMisto() {
        if (!chefeProgressaoMisto) return false;
        if (naArenaChefe() || naLutaPainel()) { chefeProgressaoMisto.entrou = true; chefeProgressaoMisto.saiuEm = 0; return true; }
        // 3.43.66: depois de matar o chefe o minimapa pode deixar de dizer "Chefe —"; segura a fase
        // de progressão por alguns segundos para o laço do baú levar o herói até o baú e teleportar.
        if (chefeProgressaoMisto.entrou && ultimoChefeMapa && !bauChefeChego) {
            if (!chefeProgressaoMisto.saiuEm) chefeProgressaoMisto.saiuEm = Date.now();
            if (Date.now() - chefeProgressaoMisto.saiuEm < 15000) return true;
        }
        if (chefeProgressaoMisto.entrou || Date.now() > chefeProgressaoMisto.ate) { chefeProgressaoMisto = null; return false; }
        return true;
    }
    let ultimoChefeMapa = null, bauChefeSaiuEm = 0, bauChefeChego = false, bauChefeAberto = false;
    function cuidarBauChefeMapa() {
        let W;
        try {
            const pagina = typeof unsafeWindow !== 'undefined' ? unsafeWindow : globalThis;
            W = pagina.ARC_VTCACA?.palcoWin?.() || document.querySelector('iframe')?.contentWindow;
        } catch (e) { return false; }
        const C = W?.VT_CHEFE, V = W?.VT_MP;
        const bruto = C?.mpChefe?.() || C?.estado?.();
        const e = bruto ? { x: bruto.x, y: bruto.y, hp: bruto.stats ? bruto.stats.hp : bruto.hp } : null;
        if (e && Number.isFinite(e.x) && Number.isFinite(e.y)) { ultimoChefeMapa = { x: e.x, y: e.y }; bauChefeSaiuEm = 0; bauChefeChego = false; }
        if (e && e.hp > 0) { bauChefeAberto = false; return false; }
        const heroi = C?.heroi?.();
        if (heroi?.stats?.dead) { ultimoChefeMapa = null; bauChefeSaiuEm = 0; bauChefeChego = false; bauChefeAberto = false; pausaAuto = false; return false; }
        if (!ultimoChefeMapa) { bauChefeAberto = false; pausaAuto = false; return false; }
        const naArena = naLutaPainel() || naArenaChefe();
        const distancia = heroi ? Math.hypot(heroi.x - ultimoChefeMapa.x, heroi.y - ultimoChefeMapa.y) : Infinity;
        if (!naArena) {
            // 3.43.66: se o minimapa já não marca arena mas o herói ainda está longe do baú,
            // continua indo até ele por até 15 s (o baú cai no ponto do chefe e teleporta à cidade).
            if (bauChefeChego || distancia <= 18) { ultimoChefeMapa = null; bauChefeSaiuEm = 0; bauChefeChego = false; bauChefeAberto = false; pausaAuto = false; return false; }
            if (!bauChefeSaiuEm) bauChefeSaiuEm = Date.now();
            if (Date.now() - bauChefeSaiuEm > 15000) { ultimoChefeMapa = null; bauChefeSaiuEm = 0; bauChefeChego = false; bauChefeAberto = false; pausaAuto = false; return false; }
        }
        if (!V || !heroi) return true;
        bauChefeAberto = true;
        pausaAuto = true;
        // 3.44.0: Automatico liga/desliga pela tecla fisica (F via AHK), nao por VT_MP.auto() direto.
        const autoFisico = (ligar) => {
            if (typeof VTAHK !== 'undefined' && typeof VTAHK.auto === 'function') VTAHK.auto(V, !!ligar);
        };
        if (distancia > 18) {
            if (V._dbg?.().auto) autoFisico(false);
            if (pode('bau-chefe-mapa', 1000)) {
                const k = +dadosDoMapa()?.ks || 1.3;
                // 3.44.0: vai ate o bau por clique fisico no chao (ponte AHK), nao por VT_MP.vaiPara() direto.
                if (typeof VTAHK !== 'undefined' && typeof VTAHK.cliqueMundo === 'function') VTAHK.cliqueMundo(W, ultimoChefeMapa.x * k, ultimoChefeMapa.y * k);
            }
            status('indo ao baú do chefe de mapa');
        } else {
            bauChefeChego = true;
            if (!V._dbg?.().auto) autoFisico(true);
            status('pegando o baú do chefe de mapa');
        }
        return true;
    }

    // caixas "Ir para X?": confirma só quando o próprio bot pediu; senão cancela
    function confirmarDialogo(sim) {
        const box = document.getElementById('cfmBox');
        if (!visivel(box)) return false;
        const texto = txt(box);
        // v0.5.1: só mexe nas caixas de "Ir para ...?". As outras (ex.: "Evoluir custa ouro") são tratadas onde o bot pediu.
        // 3.43.67: no Upar avulso também fecha "Próximo mapa liberado" (Agora não); no unificado o Chefes cuida.
        if (!sim && !/Ir para/i.test(texto) && !(!RT && /(?:pr[óo]ximo\s+)?mapa\s+liberado/i.test(texto))) return false;
        // 3.43.80: confirmação "Caçada automática está ligada → Pausar caçada e enfrentar" usa o #cfmYes fixo.
        if (sim && /Pausar caçada e enfrentar|caçada será pausada/i.test(texto)) {
            const simC = box.querySelector('#cfmYes');
            if (simC && visivel(simC)) { clicar(simC); return true; }
        }
        const alvo = Array.from(box.querySelectorAll('button')).find((b) => (sim ? /^Ir$|Sim|Confirmar|Entendi|enfrentar|Ir até o líder/i : /Cancelar|Não/i).test(txt(b)))
            || (!sim ? box.querySelector('#cfmNo') : null);
        if (alvo) clicar(alvo);
        return !!alvo;
    }
    // v0.5.1: a partir do Nv 20 evoluir habilidade custa OURO e o jogo pergunta "Evoluir custa ouro… Entendi, continuar".
    // Quando é o bot que está comprando, ele confirma.
    async function confirmarCustoOuro() {
        await espera(250);
        const box = document.getElementById('cfmBox');
        if (visivel(box) && /custa ouro|Evoluir|rank máximo|Fechar no máximo/i.test(txt(box))) {
            const sim = document.getElementById('cfmYes') || Array.from(box.querySelectorAll('button')).find((b) => /Entendi|continuar|Sim/i.test(txt(b)));
            if (sim && pontosPermitidos()) { clicar(sim); await espera(400); }
        }
    }

    // ===================== ANDAR PELO MAPA =====================
    // clica no chão (no canvas do jogo, que fica num iframe) numa direção aleatória
    let direcao = Math.random() * Math.PI * 2;
    function andarAleatorio() {
        const f = document.querySelector('iframe');
        if (!f || !f.contentDocument) return false;
        const W = f.contentWindow, d = f.contentDocument;
        const w = W.innerWidth, h = W.innerHeight;
        direcao += (Math.random() - 0.5) * 1.6;               // muda um pouco a direção a cada vez
        const raio = Math.min(w, h) * 0.42;
        const x = Math.round(w / 2 + Math.cos(direcao) * raio), y = Math.round(h / 2 + Math.sin(direcao) * raio);
        const alvo = d.elementFromPoint(x, y);
        if (!alvo) return false;
        if (typeof globalThis.VTAHK?.cliquePonto === 'function') VTAHK.cliquePonto(W, x, y);
        return true;
    }

    // ===================== ESCOLHER O SPOT (v0.3) =====================
    // O jogo guarda onde os monstros de cada mapa nascem. O bot acha os pontos com MAIS monstros
    // perto um do outro, longe da entrada, e vai até o melhor pelo campo "Ir até a coordenada" do mapa.
    // Depois mede o XP por minuto: se o spot render pouco (outros jogadores matando, poucos monstros),
    // troca pro próximo spot da lista.
    const TILE = 26;                                    // 1 casa do mapa = 26 pixels
    let spot = { mapa: '', lista: [], i: 0, desde: 0, xp0: 0, melhor: 0 };
    // v0.17: procura em todos os iframes (são 2) o que tem os dados do mapa
    function dadosDoMapa() {
        for (const f of document.querySelectorAll('iframe')) {
            try { const M = f.contentWindow.VT_MAPA; if (M && Array.isArray(M.mobs) && M.mobs.length) return M; } catch (e) {}
        }
        return null;
    }
    function calcularSpots(nomeMapa) {
        const M = dadosDoMapa();
        if (!M || !Array.isArray(M.mobs) || !M.mobs.length) return [];
        // v0.17: logo depois do teleporte o iframe ainda pode ter os dados do mapa ANTERIOR
        if (nomeMapa && M.titulo && !nomeMapa.includes(M.titulo)) return [];
        const mobs = M.mobs.map((m) => [m[1], m[2]]);
        const R = 9 * TILE;
        const ent = Array.isArray(M.spawn) ? M.spawn : [0, 0];
        const notas = mobs.map(([x, y]) => ({ x, y, n: mobs.filter(([a, b]) => Math.hypot(a - x, b - y) <= R).length }))
            .filter((s) => Math.hypot(s.x - ent[0], s.y - ent[1]) > 15 * TILE)      // longe da entrada
            .sort((a, b) => b.n - a.n);
        const lista = [];
        for (const s of notas) {
            if (lista.every((p) => Math.hypot(p.x - s.x, p.y - s.y) > 14 * TILE)) lista.push(s);
        }
        return lista.map((s) => ({ x: Math.round(s.x / TILE), y: Math.round(s.y / TILE), n: s.n }));
    }
    // v0.11: o jogo manda pro mapa a lista dos outros jogadores (nick, x, y em pixels). O bot escuta essa lista.
    let outros = { lista: [], em: 0 };
    function escutarJogadores() {
        try {
            const f = Array.from(document.querySelectorAll('iframe')).find(i => {
                try { return typeof i.contentWindow.VT_MP?.outros === 'function' && i.contentWindow.VT_MAPA?.mobs?.length; }
                catch { return false; }
            });
            const M = f && f.contentWindow && f.contentWindow.VT_MP;
            if (!M || typeof M.outros !== 'function' || M.outros.__vtUp) return;
            const orig = M.outros;
            const novo = function (lista) { try { if (Array.isArray(lista)) outros = { lista, em: Date.now() }; } catch (e) {} return orig.apply(this, arguments); };
            novo.__vtUp = true;
            M.outros = novo;
        } catch (e) {}
    }
    escutarJogadores();
    setInterval(() => { if (!RT || RT.canAct(MODOS) || RT.canAct('chefesXP')) escutarJogadores(); }, 1000);

    // VT_MP.outros fornece os demais personagens, inclusive a PT.
    const listaRecente = () => outros.em > 0 && Date.now() - outros.em <= 10000;
    function jogadoresPerto(x, y, raio = 9) {
        return outros.lista.filter(j => j && j.nick &&
            Math.hypot(j.x / TILE - x, j.y / TILE - y) <= raio).map(j => j.nick);
    }
    // A lista já está em ordem decrescente de densidade.
    function proximoSpotLivre(de = -1) {
        const n = spot.lista.length;
        // 3.43.70: sem lista de jogadores, reveza pelos spots em vez de devolver -1 e ficar preso no mesmo.
        if (!listaRecente()) return n > 1 ? (de < 0 ? 0 : (de + 1) % n) : -1;
        return spot.lista.findIndex((s, i) => i !== de && !jogadoresPerto(s.x, s.y).length);
    }
    function alternativaSpot(de = -1) {
        const livre = proximoSpotLivre(de);
        if (livre >= 0) return livre;
        // 3.43.70: se todos estão ocupados (ou não há lista), escolhe o menos disputado em vez de ficar parado.
        return escolherSpotSemVaga(spot.lista, (s) => jogadoresPerto(s.x, s.y).length, de);
    }
    function escolherSpotSemVaga(lista, ocupacao, de = -1) {
        let melhor = -1, nota = Infinity;
        lista.forEach((s, i) => {
            if (i === de && lista.length > 1) return;
            const valor = ocupacao(s) * 1000 - (s.n || 0);
            if (valor < nota) { nota = valor; melhor = i; }
        });
        return melhor;
    }
    let estranhoDesde = 0;
    const posicao = () => { const m = txt(document.querySelector('.rmp-mini')).match(/(\d+)\s*,\s*(\d+)/); return m ? [+m[1], +m[2]] : null; };
    // "pontos de XP" contínuos: nível*100 + % da barra (pra medir XP/min mesmo quando sobe de nível)
    const xpTotal = () => { const m = xpTexto().match(/\((\d+(?:[.,]\d+)?)%\)/); return nivel() * 100 + (m ? parseFloat(m[1].replace(',', '.')) : 0); };
    async function irAteCoordenada(x, y, { clicar, espera } = navegacao) {
        pausaAuto = true;
        setTimeout(() => { pausaAuto = false; }, 5000);       // depois de andar, o vigia religa o Automático
        const ov = document.getElementById('rmpOverlay');
        if (!ov || getComputedStyle(ov).display === 'none') { clicar(document.querySelector('.rmp-ob[title="Mapa (M)"]')); await espera(700); }
        const ins = Array.from(document.querySelectorAll('#rmpOverlay input.rmp-cin'));
        if (ins.length < 2) throw new Error('não achei o campo de coordenada do mapa');
        // 3.44.0: preenche os campos com clique + digitacao fisica (AHK), sem fallback direto.
        const preencher = async (inp, v) => {
            if (typeof globalThis.VTAHK?.clique !== 'function' || typeof globalThis.VTAHK?.digitar !== 'function') throw new Error('ponte AHK indisponível para digitar coordenadas');
            const okClique = await VTAHK.clique(inp); await espera(120);
            const okTipo = okClique === false ? false : await VTAHK.digitar(String(v));
            await espera(80);
            if (okTipo === false) throw new Error('não consegui digitar a coordenada');
        };
        for (const [inp, v] of [[ins[0], x], [ins[1], y]]) await preencher(inp, v);
        await espera(200);
        clicar(document.querySelector('#rmpOverlay .rmp-ir'));
        await espera(400);
        fecharMapa();
    }
    function spotSalvoNesteMapa(nomeMapa){
        const salvo=RT?.core?.cfg?.farmPocoesSpot;
        if(!salvo||!Number.isFinite(salvo.x)||!Number.isFinite(salvo.y))return null;
        const mapa=MAPAS.find(m=>m[0]===salvo.mapa&&nomeMapa.includes(m[1]));
        return mapa?{mapa:mapa[0],x:salvo.x,y:salvo.y}:null;
    }
    // chamado nas tarefas: escolhe/troca o spot
    async function cuidarDoSpot() {
        const mapa = mapaAtual();
        if (!mapa || naArenaChefe() || /Praça/.test(mapa)) return false;
        const nomeMapa = mapa.replace(/^[\d,\s]+/, '');
        const salvo=spotSalvoNesteMapa(nomeMapa);
        if(salvo){
            const chave=`${salvo.mapa}|${salvo.x},${salvo.y}`;
            if(!spot.salvo||spot.mapa!==nomeMapa||spot.salvoChave!==chave){
                spot={mapa:nomeMapa,lista:[{x:salvo.x,y:salvo.y,n:0}],i:0,desde:0,xp0:xpTotal(),melhor:0,salvo:true,salvoChave:chave};
            }
            const pos=posicao();if(!pos)return false;
            if(Math.hypot(pos[0]-salvo.x,pos[1]-salvo.y)>3){
                if(!pode('spot-salvo:'+chave,10000))return false;
                log(`indo pro spot salvo ${salvo.x},${salvo.y}`);
                await irAteCoordenada(salvo.x,salvo.y);await espera(3000);
                spot.desde=Date.now();spot.xp0=xpTotal();ultimoXpEm=Date.now();return true;
            }
            if(!spot.desde){spot.desde=Date.now();spot.xp0=xpTotal();}
            return false;
        }
        if(spot.salvo)spot={mapa:'',lista:[],i:0,desde:0,xp0:0,melhor:0};
        // v0.17: se a lista veio vazia (mapa ainda carregando quando chegou), tenta de novo. Antes ela ficava
        // vazia pra sempre: o bot marcava o mapa como "já calculado" e o personagem ficava parado na entrada.
        if (spot.mapa !== nomeMapa || !spot.lista.length) {
            spot = { mapa: nomeMapa, lista: calcularSpots(nomeMapa), i: -1, desde: 0, xp0: 0, melhor: 0 };
            estranhoDesde = 0;
        }
        if (!spot.lista.length) return false;
        // 3.43.67: sem a lista de outros jogadores (mapa vazio ou jogo sem enviar), vai mesmo assim
        // para o melhor spot em vez de ficar parado na entrada; quando a lista chegar, volta a desviar de disputados.
        if (!listaRecente()) {
            estranhoDesde = 0;
            if (spot.i < 0) { spot.i = 0; spot.desde = 0; }
            if (pode('sem-lista', 30000)) log('Sem dados recentes de jogadores. Usando o melhor spot disponível.');
        }
        const pos = posicao();
        const alvo = spot.lista[spot.i];
        const longe = pos && alvo && Math.hypot(pos[0] - alvo.x, pos[1] - alvo.y) > 18;
        const perto = alvo ? jogadoresPerto(alvo.x, alvo.y) : [];
        if (pos && !longe && spot.desde) perto.push(...jogadoresPerto(...pos));
        if (!alvo || perto.length) {
            if (alvo && spot.desde && !longe) {
                if (!estranhoDesde) estranhoDesde = Date.now();
                if (Date.now() - estranhoDesde < 5000) return false;
            }
            const livre = proximoSpotLivre(spot.i);
            const alternativa = alternativaSpot(spot.i);
            if (alternativa < 0) {
                if (pode('sem-livre', 30000)) log('Nenhum spot livre. Continuo procurando.');
                return false;
            }
            if (livre < 0) log('Nenhum spot livre; usando o menos disputado mesmo assim.');
            if (alvo) {
                log('Spot disputado por ' + [...new Set(perto)].join(', ') + '. Mudando para o mais cheio livre.');
                rel.trocasSpot = (rel.trocasSpot || 0) + 1;
            }
            spot.i = alternativa;
            spot.desde = 0;
        }
        estranhoDesde = 0;
        // mede o rendimento do spot a cada 3 min
        if (spot.desde && Date.now() - spot.desde > 180000) {
            const porMin = (xpTotal() - spot.xp0) / ((Date.now() - spot.desde) / 60000);
            spot.melhor = Math.max(spot.melhor, porMin);
            if (porMin < spot.melhor * 0.6 || porMin <= 0) {
                const alternativa = alternativaSpot(spot.i);
                if (alternativa < 0) { spot.desde = Date.now(); spot.xp0 = xpTotal(); return false; }
                spot.i = alternativa;
                log(`spot rendendo pouco (${porMin.toFixed(1)}%/min); indo pro próximo`);
                spot.desde = 0;
            } else {
                spot.desde = Date.now(); spot.xp0 = xpTotal();
            }
        }
        if (!spot.desde || longe) {
            const a = spot.lista[spot.i];
            if (longe || !spot.desde) {
                // v0.19: andando até o spot: não manda de novo a cada 5s (antes repetia o "indo pro spot" 4x)
                const chave = `${spot.mapa}|${a.x},${a.y}`;
                if (spot.enviado === chave && Date.now() - spot.enviadoEm < 45000) { if (longe) return false; }
                else {
                spot.enviado = chave; spot.enviadoEm = Date.now();
                log(`indo pro spot ${a.x},${a.y} (${a.n} monstros por perto)`);
                await irAteCoordenada(a.x, a.y);
                await espera(3000);
                }
            }
            spot.desde = Date.now(); spot.xp0 = xpTotal();
            ultimoXpEm = Date.now();
            return true;
        }
        return false;
    }

    // ===================== COMBATE =====================
    const botaoAuto = () => document.querySelector('button.rcb-auto');
    const autoLigado = () => { const b = botaoAuto(); return !!b && b.classList.contains('is-on'); };
    function ligarAuto() { if (!naCidade() && !RT?.perseguicaoChefes?.aproximando() && !autoLigado() && pode('auto', 2500)) clicar(botaoAuto()); }
    function usarPocoes() {
        if (RT) return; // vigia compartilhada de 50 ms
        const tipos = [['.rpv-hp', '.rcb-pot.rcb-hp', cfg.hp, 'v'], ['.rpv-mp', '.rcb-pot.rcb-mp', cfg.mp, 'm'], ['.rpv-st', '.rcb-pot.rcb-stp', cfg.res, 'r']];
        for (const [barra, botao, lim, k] of tipos) {
            if (pctBarra(barra) >= lim) continue;
            const b = document.querySelector(botao);
            if (!b || b.classList.contains('zero')) continue;
            if (pode('pot' + k, 900)) clicar(b);
        }
    }
    // usa qualquer habilidade da barra que esteja pronta (uma a cada 0,3s)
    // v0.9: a barra só tem 8 teclas. Ordem de prioridade (mais dano primeiro; Foco é o reforço, sempre ligado).
    // Fonte: tabela de técnicas do guia (dano % do Físico ÷ recarga).
    // v0.20: a prioridade vem do perfil da classe (prioridadeBarra)
    const skillDoBotao = (b) => ((b && b.querySelector('img') && b.querySelector('img').getAttribute('src')) || '').split('?')[0].split('/').pop().replace(/\.png$/, '');
    // usa as habilidades na ORDEM DE PRIORIDADE (antes ia na ordem da barra e as das teclas Z/X quase nunca saíam)
    const falhou = {};
    let ultimoCast = null;
    function usarHabilidades() {
        if (RT) return RT.atacar();
        // 3.43.66: parado na cidade ou indo pegar o baú do chefe de mapa não solta skill à toa.
        if (naCidade() || bauChefeAberto) return;
        // confere se o último clique pegou (a tecla entrou em recarga); se não pegou, deixa ela de lado 2s
        if (ultimoCast && Date.now() - ultimoCast.em > 500) {
            if (!ultimoCast.b.classList.contains('rcb-recarga')) falhou[ultimoCast.id] = Date.now();
            ultimoCast = null;
        }
        if (!pode('sk', 450)) return;
        const prontas = Array.from(document.querySelectorAll('button.rcb-sk')).filter((x) =>
            !x.classList.contains('vazio') && !x.classList.contains('rcb-recarga'));
        if (!prontas.length) return;
        const PB = prioridadeBarra(); const ordem = (b) => { const i = PB.indexOf(skillDoBotao(b)); return i < 0 ? 99 : i; };
        prontas.sort((a, b) => ordem(a) - ordem(b));
        const b = prontas.find((x) => Date.now() - (falhou[skillDoBotao(x)] || 0) > 2000);
        if (!b) return;
        clicar(b);
        ultimoCast = { b, id: skillDoBotao(b), em: Date.now() };
    }

    // v0.9: monta a barra com as 8 melhores técnicas aprendidas (troca as fracas pelas fortes que ficaram fora).
    // A lista de aprendidas vem da janela de habilidades (rank 1+), lida em distribuirHabilidades.
    let aprendidas = [];
    async function arrumarBarra() {
        if (!aprendidas.length) return false;
        let trocas = 0;
        for (let volta = 0; volta < 8; volta++) {
            const slots = Array.from(document.querySelectorAll('button.rcb-sk'));
            const naBarra = slots.map((b) => (b.classList.contains('vazio') ? '' : skillDoBotao(b)));
            const PRIORIDADE_BARRA = prioridadeBarra(); const desejadas = PRIORIDADE_BARRA.filter((id) => aprendidas.includes(id)).slice(0, slots.length);
            const falta = desejadas.find((id) => !naBarra.includes(id));
            if (!falta) break;                                       // barra já tem as melhores
            // tecla a trocar: uma vazia, senão a que tem a técnica de menor prioridade que não está nas desejadas
            let alvo = slots.find((b) => b.classList.contains('vazio'));
            if (!alvo) {
                alvo = slots.filter((b) => !desejadas.includes(skillDoBotao(b)))
                    .sort((a, b) => PRIORIDADE_BARRA.indexOf(skillDoBotao(b)) - PRIORIDADE_BARRA.indexOf(skillDoBotao(a)))[0];
                if (!alvo) break;
                VTAHK.menuContexto(alvo);
                await espera(400);
                const tira = document.querySelector('.rcbp-tira');
                if (!tira) break;
                VTAHK.clique(tira); await espera(500);
            }
            const antiga = alvo.classList.contains('vazio') ? '(vazia)' : skillDoBotao(alvo);
            clicar(alvo); await espera(600);                          // tecla vazia abre o seletor
            const ico = Array.from(document.querySelectorAll('.rcbp-ico')).find((b) => skillDoBotao(b) === falta);
            if (!ico) { VTAHK.clique(document.body); break; }
            VTAHK.clique(ico); await espera(500);
            trocas++;
            log(`barra: ${antiga} → ${falta}`.replace(/vt\d?_[a-z]_/g, ''));
        }
        return trocas > 0;
    }

    // ===================== OVOS (V → Fox → Chocar) =====================
    // A cada 5 min: abre o Estábulo, choca os prontos e coloca ovos nos espaços livres. Não usa o botão de acelerar (custa).
    const ovosInfo = { estoque: null, chocando: '', ultimo: '', em: 0 };
    async function cuidarDosOvos() {
        if (!cfg.ovos) return false;
        const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
        const tecla = (k, c) => {
            if (typeof globalThis.VTAHK?.tecla === 'function') VTAHK.tecla(k, c);
        };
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
            // 1) choca os que já estão prontos
            const todos = document.querySelector('#rstHatchAll');
            const prontos = painel().querySelectorAll('[data-rsthatch]').length;
            if (prontos && todos) { clicar(todos); chocou = prontos; await espera(1200); }
            // 2) coloca ovo enquanto tiver ovo e espaço livre (máx. 14 espaços)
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

    // ===================== POÇÕES NO MAGNUS (VIP) =====================
    const qtdBarra = (sel) => { const b = document.querySelector(sel); if (!b) return NaN; if (b.classList.contains('zero')) return 0; const m = txt(b).match(/^(?:[×x]\s*)?(\d[\d.]*)/i); return m ? Number(m[1].replace(/\./g, '')) : NaN; };
    const qtdLoja = (loja, id) => { const row = loja.querySelector(`.lj2-row[data-lj2="${id}"]`); const m = row && txt(row).match(/×\s*([\d.]+)/); return m ? parseInt(m[1].replace(/\./g, ''), 10) : (row ? 0 : NaN); };
    const POCOES = [['pocao_hp', 'vida', '.rcb-pot.rcb-hp', 5], ['pocao_mp', 'mana', '.rcb-pot.rcb-mp', 3], ['pocao_st', 'resistência', '.rcb-pot.rcb-stp', 2]];
    async function reporPocoes() {
        const faltam = POCOES.filter(([, , sel]) => { const q = qtdBarra(sel); return !isNaN(q) && q < POCAO_MIN; });
        if (!faltam.length) return false;
        if (ouro() < 250) return false;                         // sem ouro pra um lote
        log('comprando poções no Magnus');
        try {
            clicar(document.querySelector('.rtp-servicos')); await espera(700);
            const svc = document.querySelector('button.svc-row[data-svc="loja"]');
            if (!svc) throw new Error('Magnus não apareceu em Serviços');
            clicar(svc); await espera(800);
            const loja = document.getElementById('panelLoja');
            if (!visivel(loja)) throw new Error('a loja não abriu');
            clicar(loja.querySelector('.lj2-aba[data-lj2aba="pocoes"]')); await espera(600);
            for (const [id, nome, , preco] of faltam) {
                for (let n = 0; n < MAX_LOTES && cfg.ligado; n++) {
                    const antes = qtdLoja(loja, id);
                    if (isNaN(antes) || (!n && antes >= POCAO_MIN) || antes + 50 > POCAO_ALVO || ouro() < preco * 50) break;
                    clicar(loja.querySelector(`.lj2-row[data-lj2="${id}"]`)); await espera(350);
                    clicar(loja.querySelector('.lj2-atal button[data-lqn="50"]')); await espera(300);
                    if ((loja.querySelector('.lj2-qtd input') || {}).value !== '50') throw new Error('não marcou 50');
                    clicar(loja.querySelector('.lj2-comprar')); await espera(1100);
                    if (!(qtdLoja(loja, id) > antes)) throw new Error('compra de ' + nome + ' não entrou');
                }
            }
        } catch (e) { log('compra parou: ' + e.message); }
        finally { clicar(document.querySelector('.up-city-close')); await espera(400); }
        return true;
    }

    // ===================== PRESENTES E JANELAS DO JOGO =====================
    // Aceita presentes do Ancião Eldrin (tutorial), fecha os "OK" de recompensa e as telas de "novo pet/skin".
    // Fecha o Cupom Relâmpago no X. Nunca clica em compra, resgate, Discord ou doação.
    function janelasDoJogo() {
        const botoes = Array.from(document.querySelectorAll('button')).filter(visivel);
        const aceitar = botoes.find((b) => /^Aceitar os presentes$/.test(txt(b)));
        if (aceitar) { clicar(aceitar); log('aceitei os presentes do Ancião'); return true; }
        const ok = botoes.find((b) => b.classList.contains('eld-g-ok') || (/^OK$/.test(txt(b)) && b.closest('[class*="eld"]')));
        if (ok) { clicar(ok); return true; }
        // v0.5.1: falas do Ancião só com informação (ex.: "Nível 20! Chefes do Mundo…") → fecha no X
        const eldX = document.querySelector('.eld-box .eld-x');
        if (visivel(eldX)) { clicar(eldX); return true; }
        const un = document.querySelector('.elo-unlock');
        if (visivel(un)) { clicar(un.querySelector('.elo-unlock-card') || un); return true; }
        return false;
    }

    // ===================== CAÇADA (v0.6) =====================
    // A Caçada é a luta em ondas que roda em paralelo (painel "Caçada"), sem tirar o herói do mapa.
    // Ela dá Presa e conta pra evolução de Tier ("Mapas da Caçada"). Dificuldades: Normal → Veterano →
    // Elite → Pesadelo → Calamidade → Apocalipse; cada uma abre vencendo 30 ondas na anterior.
    // O bot deixa a Caçada sempre ligada, sempre na MAIOR dificuldade liberada. Quando passa da onda 30
    // (o que libera a próxima), ele para e recomeça na nova dificuldade.
    const DIFS = ['Normal', 'Veterano', 'Elite', 'Pesadelo', 'Calamidade', 'Apocalipse'];
    let cacada = { ativa: false, dif: '', onda: 0, falhas: {}, tetoAte: 0, teto: 6, semSubir: {} };
    // v0.8: a tela da Caçada às vezes fica no #panelHunt e às vezes no #panelMapa — olha os dois
    const paineisCacada = () => ['panelHunt', 'panelMapa'].map((id) => document.getElementById(id)).filter(Boolean);
    function lerCacada() {
        const ps = paineisCacada();
        const t = ps.map((p) => txt(p)).join(' ');
        const bts = ps.flatMap((p) => Array.from(p.querySelectorAll('button')));
        const parar = bts.find((b) => /Parar caçada/.test(txt(b)));
        const desistir = bts.find((b) => /^Desistir$/.test(txt(b)));
        const m = t.match(/·\s*(Normal|Veterano|Elite|Pesadelo|Calamidade|Apocalipse)\s*·\s*Onda\s*(\d+)/);
        // v0.7.1: o mesmo painel às vezes mostra uma luta de chefe ("Chefe — Nome … Desistir")
        const chefe = /^Chefe\s*—/.test(t) && !!desistir;
        return { ativa: !!parar || chefe, chefe, parar, desistir, texto: t.slice(0, 120), dif: m ? m[1] : '', onda: m ? +m[2] : 0 };
    }
    let cacadaLiberaNv = 0;
    // v0.12: LUTA DE CHEFE NO PAINEL ("Chefe — Nome … Desistir"). Antes o bot seguia fazendo outras coisas
    // (fechava a janela, abria mapa, tentava teleportar) e a luta congelava. Agora, enquanto ela durar:
    // a janela fica aberta, nada de mapa/spot/grupo/missão/ovo, Automático e habilidades ligados.
    // Se o cronômetro e o dano ficarem parados 60s → Desistir. Se nem assim sair, recarrega a página (no máx. 1x a cada 15 min).
    const naLutaPainel = () => lerCacada().chefe || /Chefe\s*—/.test(txt(document.querySelector('.rmp-mini')));
    let lutaPainel = { marca: '', desde: 0, desistiuEm: 0 };
    async function cuidarDoChefePainel() {
        const st = lerCacada();
        if (!st.chefe) { lutaPainel = { marca: '', desde: 0, desistiuEm: 0 }; return false; }
        const p = paineisCacada().find((x) => /Chefe\s*—/.test(txt(x)));
        if (p && !visivel(p)) { clicar(document.querySelector('.rtp-it[data-k="cacada"]')); await espera(800); }
        const nome = (st.texto.match(/Chefe\s*—\s*(\S+)/) || [])[1] || 'chefe';
        const marca = txt(p && p.querySelector('.boss-timer')) + '|' + txt(p && p.querySelector('.boss-hpbar'));
        status(`lutando com ${nome} (painel) · ${marca.replace('|', ' · ')}`);
        if (marca !== lutaPainel.marca) { lutaPainel.marca = marca; lutaPainel.desde = Date.now(); return true; }
        const parado = Date.now() - lutaPainel.desde;
        if (lutaPainel.desistiuEm && Date.now() - lutaPainel.desistiuEm > 15000) {
            const ultimaRec = parseInt(localStorage.getItem('vtUpRecarga') || '0', 10);
            if (Date.now() - ultimaRec > 15 * 60000) {
                localStorage.setItem('vtUpRecarga', String(Date.now()));
                log(`luta com ${nome} continua travada mesmo depois de desistir; recarregando a página`);
                salvarRel(); location.reload(); return true;
            }
        }
        if (parado > 60000 && !lutaPainel.desistiuEm) {
            log(`luta com ${nome} travou (nada mudou em 60s); desisti`);
            clicar(st.desistir); await espera(800);
            const ok = document.getElementById('cfmYes'); if (visivel(document.getElementById('cfmBox')) && ok) clicar(ok);
            lutaPainel.desistiuEm = Date.now();
        }
        return true;
    }
    async function iniciarCacada() {
        // v0.15: quando a Caçada cai, o jogo mostra a tela "Você caiu!" (com "Caçar de novo" / "Voltar ao mapa")
        // no lugar da lista de dificuldades — antes o bot não achava a lista e ficava parado.
        // "Caçar de novo" recomeça na mesma dificuldade, sem precisar escolher de novo.
        const deNovo = document.getElementById('btnHuntAgain');
        if (visivel(deNovo) && Date.now() >= cacada.tetoAte) {
            clicar(deNovo); await espera(1500);
            if (lerCacada().ativa) { log('Caçada caiu; recomecei ("Caçar de novo")'); return; }
        }
        const voltar = document.getElementById('btnBackMap');
        if (visivel(voltar)) { clicar(voltar); await espera(900); }   // sai da tela de resultado e cai na lista
        clicar(document.querySelector('.rtp-it[data-k="cacada"]'));
        await espera(900);
        let cont = null;
        for (const p of paineisCacada()) { cont = cont || p.querySelector(`.world-cont[data-wcont="${tier()}"]`); }
        if (cont && !paineisCacada().some((p) => visivel(p.querySelector('.nv-node')))) { clicar(cont); await espera(800); }
        // o painel que tem os nós de dificuldade visíveis
        const h = paineisCacada().find((p) => Array.from(p.querySelectorAll('.nv-node')).some(visivel)) ||
                  paineisCacada().find((p) => p.querySelector('.nv-node'));
        const nos = h ? Array.from(h.querySelectorAll('.nv-node')).filter((n) => !n.classList.contains('locked')) : [];
        if (!nos.length) { fecharJanelasSoltas(); throw new Error('não achei as dificuldades da Caçada'); }
        // maior dificuldade liberada (respeitando um "teto" temporário se ela estiver perdendo)
        let alvo = nos.filter((n) => +n.dataset.nv <= (Date.now() < cacada.tetoAte ? cacada.teto : 6)).pop() || nos[0];
        clicar(alvo); await espera(400);
        const cacar = Array.from(h.querySelectorAll('button')).find((b) => /^Caçar$/.test(txt(b)));
        if (!cacar) throw new Error('botão "Caçar" não apareceu');
        clicar(cacar); await espera(1500);
        const st = lerCacada();
        log(`Caçada ligada: ${st.dif || DIFS[+alvo.dataset.nv - 1]}`);
        fecharJanelasSoltas();
        return st.ativa;
    }
    async function cuidarDaCacada() {
        if (!cfg.cacada) return false;
        // o jogo avisa "Caçada libera no Nível N": espera chegar nesse nível
        const aviso = Array.from(document.querySelectorAll('.fc-msg.sys')).reverse().map((m) => txt(m)).find((t) => /Caçada libera no Nível\s*\d+/.test(t));
        if (aviso) cacadaLiberaNv = Math.max(cacadaLiberaNv, +aviso.match(/Nível\s*(\d+)/)[1]);
        if (cacadaLiberaNv && nivel() < cacadaLiberaNv) { if (pode('log-cac-nv', 600000)) log(`Caçada só libera no Nv ${cacadaLiberaNv}; espero`); return false; }
        const st = lerCacada();
        if (st.chefe) return false;          // v0.12: luta de chefe no painel é cuidada por cuidarDoChefePainel()
        if (cacada.ativa && !st.ativa) {
            // a Caçada parou sozinha (perdeu?). Se parou cedo 2x na mesma dificuldade, desce 1 por 30 min.
            const d = cacada.dif;
            if (cacada.onda < 5 && d) {
                cacada.falhas[d] = (cacada.falhas[d] || 0) + 1;
                if (cacada.falhas[d] >= 2) { cacada.teto = Math.max(1, DIFS.indexOf(d)); cacada.tetoAte = Date.now() + 30 * 60000; cacada.falhas[d] = 0; log(`Caçada difícil em ${d}; vou numa abaixo por 30 min`); }
            }
            log(`Caçada parou na onda ${cacada.onda} (${d})`);
        }
        cacada.ativa = st.ativa; if (st.ativa) { cacada.dif = st.dif; cacada.onda = st.onda; }
        // v0.18: em grupo, só o líder inicia a Caçada ("Só o líder inicia a caçada") — membro não tenta à toa
        if (!st.ativa && !semGrupo() && !souLider()) return false;
        if (!st.ativa) { await iniciarCacada(); return true; }
        // passou da onda 30 e não está na última dificuldade → recomeça na próxima (que acabou de liberar)
        const idx = DIFS.indexOf(st.dif);
        if (st.onda > 30 && idx >= 0 && idx < 5 && Date.now() >= cacada.tetoAte && !cacada.semSubir[st.dif]) {
            log(`onda ${st.onda} em ${st.dif}: subindo a dificuldade da Caçada`);
            clicar(st.parar); await espera(1500);
            cacada.ativa = false;
            await iniciarCacada();
            // se voltou na mesma dificuldade, a próxima ainda não liberou: não fica parando à toa
            const novo = lerCacada();
            if (novo.dif === st.dif) { cacada.semSubir[st.dif] = true; log(`${DIFS[idx + 1]} ainda não liberou; sigo em ${st.dif}`); }
            return true;
        }
        return false;
    }

    // ===================== ENTREGAR MISSÕES PRONTAS (v0.6) =====================
    // Não vai atrás de missão: só entrega as que ficaram prontas sozinhas durante o farm.
    // Livro de Missões → cada aba (Iniciantes, Diárias, Semanais, Chefes, Jornada) → missão "✔ pronta" → "Entregar".
    async function entregarMissoes() {
        if (!document.querySelector('.rqs-card.is-pronta') && !pode('missao-forcada', 900000)) return false;
        const abrir = document.querySelector('.rqs-abre');
        if (!abrir) return false;
        clicar(abrir); await espera(900);
        const ov = document.getElementById('lvmOv');
        if (!visivel(ov)) return false;
        const ouro0 = ouro(); let n = 0, aceitas = 0;
        try {
            for (const cap of ['inicial', 'diaria', 'semanal', 'boss', 'jornada']) {
                const f = ov.querySelector(`.lvm-fita[data-lvm-cap="${cap}"]`);
                if (!f) continue;
                VTAHK.clique(f); await espera(600);
                // v0.6.1: pega (Aceitar) todas as missões disponíveis — muitas completam sozinhas upando
                for (let k = 0; k < 15; k++) {
                    const q = ov.querySelector('.lvm-q.disp');
                    if (!q) break;
                    const nome = txt(q).slice(0, 30);
                    VTAHK.clique(q); await espera(400);
                    const ac = Array.from(ov.querySelectorAll('.lvm-bt')).find((x) => /^Aceitar$/.test(txt(x)));
                    if (!ac) break;
                    VTAHK.clique(ac); await espera(700);
                    if (Array.from(ov.querySelectorAll('.lvm-q.disp')).some((x) => txt(x).slice(0, 30) === nome)) break;
                    aceitas++;
                }
                for (let k = 0; k < 20; k++) {
                    const q = Array.from(ov.querySelectorAll('.lvm-q')).find((x) => /pronta/.test(txt(x)));
                    if (!q) break;
                    const nome = txt(q);
                    VTAHK.clique(q); await espera(400);
                    const b = Array.from(ov.querySelectorAll('.lvm-bt')).find((x) => /^Entregar$/.test(txt(x)));
                    if (!b) break;
                    VTAHK.clique(b); await espera(900);
                    if (Array.from(ov.querySelectorAll('.lvm-q')).some((x) => txt(x) === nome)) break;   // não saiu: para
                    n++;
                }
            }
        } finally { const x = ov.querySelector('.lvm-x'); if (x) VTAHK.clique(x); await espera(300); }
        if (aceitas) log(`peguei ${aceitas} missão(ões) nova(s)`);
        if (n) { log(`entreguei ${n} missão(ões) · +${fmt(ouro() - ouro0)} de ouro`); rel.missoes = (rel.missoes || 0) + n; salvarRel(); }
        return n > 0 || aceitas > 0;
    }

    // ===================== CONQUISTAS (v3.43.15) =====================
    // Menu → Conquistas do jogo: recebe o que já está pronto em cada categoria ("Coletar tudo") e o baú
    // de nível do rodapé, que paga presa e ouro. Não persegue conquista nem muda o que está em andamento.
    async function resgatarConquistas() {
        const pagina = typeof unsafeWindow !== 'undefined' ? unsafeWindow : (typeof window !== 'undefined' ? window : globalThis);
        const conq = pagina.ARC_CONQ;
        if (!conq) return false;
        if (typeof conq.prontas === 'function') { let n = NaN; try { n = Number(conq.prontas()); } catch (e) {} if (Number.isFinite(n) && n <= 0) return false; }
        const ouro0 = ouro();
        // 3.44.0: abre Conquistas por cliques fisicos (Menu -> Conquistas), sem conq.abrir() direto.
        const btnConq = () => document.querySelector('.rtp-conquistas');
        if (!visivel(btnConq())) {
            const menu = Array.from(document.querySelectorAll('button.rtp-menu')).find(visivel) || document.querySelector('button.rtp-menu');
            if (menu) { clicar(menu); await espera(500); }
        }
        const bc = btnConq();
        if (!bc || !visivel(bc)) { const xm = document.querySelector('#rtpMenu .rml-x'); if (visivel(xm)) clicar(xm); return false; }
        clicar(bc);
        await espera(700);
        const win = document.getElementById('rcqWin');
        if (!win || win.hidden) { const xm = document.querySelector('#rtpMenu .rml-x'); if (visivel(xm)) clicar(xm); return false; }
        // O baú de nível e as conquistas que dão pontos abrem um aviso em tela cheia que precisa de um clique.
        const fecharFx = async () => {
            for (let k = 0; k < 3; k++) {
                const fx = document.querySelector('.elo-unlock');
                if (!fx) break;
                VTAHK.clique(fx); await espera(1100);
            }
        };
        let abas = 0, baus = 0;
        try {
            for (let i = 0; i < 10; i++) {
                await fecharFx();
                const cat = win.querySelectorAll('.rcq-cat')[i];
                if (!cat) break;
                if (!cat.querySelector('.rcq-dot')) continue;
                VTAHK.clique(cat); await espera(600);
                const tudo = win.querySelector('.rcq-lcab .rcq-btn.ouro');
                if (!tudo || tudo.disabled) continue;
                VTAHK.clique(tudo); await espera(800);
                abas++;
            }
            for (let k = 0; k < 3; k++) {
                await fecharFx();
                const bau = win.querySelector('.rcq-bau.tem');
                if (!bau) break;
                VTAHK.clique(bau); await espera(800);
                baus++;
            }
        } finally {
            await fecharFx();
            const x = win.querySelector('.rcq-x');
            if (x) VTAHK.clique(x);
            await espera(300);
            // Se o Menu de Funcoes ficou aberto atras, fecha pelo X do painel.
            const xm = document.querySelector('#rtpMenu .rml-x');
            if (visivel(xm)) VTAHK.clique(xm);
        }
        const ganho = ouro() - ouro0;
        if (abas || baus) log(`conquistas: ${abas} categoria(s) coletada(s) e ${baus} baú(s) de nível` + (ganho > 0 ? ` · +${fmt(ganho)} de ouro` : ''));
        return abas > 0 || baus > 0;
    }

    // ===================== EQUIPAR O MELHOR =====================
    async function equiparMelhores() {
        const b = Array.from(document.querySelectorAll('button')).find((x) => /Equipar os melhores/.test(txt(x)));
        if (!b) return;
        clicar(b);
        await espera(500);
    }

    // ===================== AVISOS (ntfy) =====================
    function avisar(titulo, texto, prioridade = 3) {
        if (!cfg.ntfy) return;
        const url = 'https://ntfy.sh/' + encodeURIComponent(cfg.ntfy) + '?title=' + encodeURIComponent(titulo) + '&priority=' + prioridade;
        try {
            if (typeof GM_xmlhttpRequest === 'function') GM_xmlhttpRequest({ method: 'POST', url, data: texto });
            else fetch(url, { method: 'POST', body: texto });
        } catch (e) {}
    }

    // ===================== RELATÓRIO DA SESSÃO (v0.4) =====================
    const relNovo = () => ({ inicio: Date.now(), nv0: nivel(), xp0: 0, ouro0: ouro(), chefes: [], mapas: [], niveis: [], grupos: 0 });
    let rel = relNovo();
    try { const r = JSON.parse(localStorage.getItem('vtUpRel') || 'null'); if (r && r.inicio) rel = Object.assign(relNovo(), r); } catch (e) {}
    const salvarRel = () => { try { localStorage.setItem('vtUpRel', JSON.stringify(rel)); } catch (e) {} };
    if (!rel.xp0) { rel.xp0 = 0; }
    // registra chefe vencido lendo o chat do sistema ("Krolgar derrotado!")
    const msgsVistas = new Set();
    function lerChat() {
        for (const m of document.querySelectorAll('.fc-msg.sys')) {
            const t = (m.textContent || '').replace(/\s+/g, ' ').trim();
            if (msgsVistas.has(t)) continue;
            msgsVistas.add(t);
            const c = t.match(/(\S+) derrotado! Pegue o baú/);
            if (c) {
                rel.chefes.push({ nome: c[1], hora: Date.now(), mapa: spot.mapa || '' }); if (rel.chefes.length > 400) rel.chefes.shift(); salvarRel(); log('chefe ' + c[1] + ' vencido!');
                if (RT?.atividadeAtual?.() === 'mapa') RT.registrarChefeMapa(c[1]);
                else avisar('ARC ' + perfil().nome + ': chefe vencido', c[1] + ' — próximo mapa liberado.');
            }
        }
        // 3.38.0: depois de limpar, as mensagens ainda na tela continuam vistas (antes recontavam chefes antigos).
        if (msgsVistas.size > 3000) {
            msgsVistas.clear();
            document.querySelectorAll('.fc-msg.sys').forEach((m) => msgsVistas.add((m.textContent || '').replace(/\s+/g, ' ').trim()));
        }
    }
    document.querySelectorAll('.fc-msg.sys').forEach((m) => msgsVistas.add((m.textContent || '').replace(/\s+/g, ' ').trim()));

    // Grupo e progressão em campo. Todas as ações passam pela atividade Upar.
    const jogoUp=()=>typeof unsafeWindow==='undefined'?window:unsafeWindow;
    const emUp=()=>cfg.ligado&&(!RT||['upar','chefesXP','evento','pocoes'].includes(RT.atividadeAtual())&&RT.canAct(RT.atividadeAtual()));
    const opcaoUp=k=>RT?RT.config[k]:cfg[k];
    const buscarPartyMelhor=()=>(RT?RT.core?.cfg?.buscarPartyMelhor:cfg.buscarPartyMelhor)!==false;
    const escolhaCampo=()=>RT?.config.campos?.[RT.atividadeAtual()] || {modo:'automatico',mapa:''};
    const servidorAtual=()=>jogoUp().ARC_SERVIDORES?.nome?.(jogoUp().ARC_SERVIDORES.atual?.())||txt(document.querySelector('.rpv-srv'));
    const G=()=>jogoUp().ARC_PARTY;
    const semGrupo=()=>G()?.inGroup ? !G().inGroup() : !document.querySelector('.rgp-box:not(.sem-grupo)');
    const souLider=()=>G()?.isLeader?.()??!!document.querySelector('.rgp-box .rgp-m.eu .rgp-coroa');
    const campoUp=()=>MAPAS.find(m=>mapaAtual().includes(m[1]));
    const baseSala=r=>r&&(jogoUp().arcSalaBase?.(r)||r);
    const emCampo=m=>!!m&&campoUp()===m&&emUp()&&!naArenaChefe()&&!naLutaPainel()&&!G()?.hunt?.()&&!visivel(document.getElementById('vtMorte'));
    const podeGrupo=m=>(!segueGrupo()||ptFixaAtiva())&&opcaoUp('grupo')&&emCampo(m)&&!visivel(document.getElementById('cfmBox'))&&!jogoUp().ARC_PK?.emLuta?.();
    const quadro=()=>document.getElementById('rgpAchar');
    // 3.44.0: Achar grupo abre/fecha por clique fisico nos botoes do jogo (fallback API so sem botao).
    const abrirAchar=()=>{
        const b=Array.from(document.querySelectorAll('.rgp-bt-achar')).find(visivel);
        if(b){clicar(b);return true;}
        return false;
    };
    const fecharAchar=()=>{
        const x=quadro()?.querySelector('.rgp-win-x');
        if(visivel(x)){clicar(x);return true;}
        return false;
    };
    // 3.44.2: convidar e expulsar pela interface do jogo (clique + digitacao fisica), sem API direta.
    const titBtn=b=>String(b?.title||b?.innerText||'').replace(/\s+/g,' ').trim();
    async function convidarFisico(nick){
        let w=document.querySelector('#rgpConvite');
        if(!visivel(w)){
            const criar=Array.from(document.querySelectorAll('.rgp-a-criar')).find(visivel);
            if(!criar)return false;
            clicar(criar);await espera(600);
            w=document.querySelector('#rgpConvite');
        }
        if(!visivel(w))return false;
        const inp=Array.from(w.querySelectorAll('input')).find(visivel);
        if(!inp)return false;
        clicar(inp);await espera(150);
        if(typeof globalThis.VTAHK?.digitar==='function')await VTAHK.digitar(nick); else return false;
        await espera(120);
        const conv=Array.from(w.querySelectorAll('button')).find(b=>visivel(b)&&/^convidar$/i.test(txt(b))&&!b.closest('.rgp-lista'));
        if(!conv)return false;
        clicar(conv);await espera(500);
        const x=w.querySelector('.rgp-win-x');if(visivel(x))clicar(x);
        return true;
    }
    async function selecionarOpcaoFisica(sel,valor){
        if(!sel||typeof globalThis.VTAHK?.clique!=='function'||typeof globalThis.VTAHK?.tecla!=='function')return false;
        const opts=Array.from(sel.options||[]);
        const idx=opts.findIndex(o=>o.value===valor);
        if(idx<0)return false;
        if(sel.value===valor)return true;
        await VTAHK.clique(sel);await espera(150);
        await VTAHK.tecla('Home','Home');
        for(let i=0;i<idx;i++)await VTAHK.tecla('ArrowDown','ArrowDown');
        await VTAHK.tecla('Enter','Enter');
        await espera(150);
        return sel.value===valor;
    }
    async function digitarEmFisico(inp,texto){
        if(!inp||typeof globalThis.VTAHK?.clique!=='function'||typeof globalThis.VTAHK?.digitar!=='function')return false;
        const ok=await VTAHK.clique(inp);await espera(120);
        if(ok===false)return false;
        const ok2=await VTAHK.digitar(String(texto));await espera(100);
        return ok2!==false;
    }
    async function expulsarFisico(nick){
        let w=document.querySelector('#rgpGerir');
        if(!visivel(w)){
            const gerir=Array.from(document.querySelectorAll('.rgp-bt-gerir')).find(visivel);
            if(!gerir)return false;
            clicar(gerir);await espera(600);
            w=document.querySelector('#rgpGerir');
        }
        if(!visivel(w))return false;
        const alvoNick=String(nick||'').trim().toLowerCase();
        const btns=Array.from(w.querySelectorAll('button')).filter(visivel);
        const b=btns.find(x=>{const t=titBtn(x).toLowerCase();return t==='expulsar '+alvoNick||(t.startsWith('expulsar')&&t.includes(alvoNick));});
        if(!b){const x=w.querySelector('.rgp-win-x');if(visivel(x))clicar(x);return false;}
        clicar(b);await espera(500);
        const box=document.getElementById('cfmBox');
        const sim=box?.querySelector('#cfmYes');
        if(visivel(sim)&&/expulsar/i.test(txt(box))){clicar(sim);await espera(800);}
        const x=w.querySelector('.rgp-win-x');if(visivel(x))clicar(x);
        return true;
    }
    // 3.44.0: sair do grupo por clique fisico no botao do jogo + confirmacao; null = sem botao (cai na API).
    async function sairDoGrupoFisico(){
        const b=Array.from(document.querySelectorAll('.rgp-bt-sair,#hudGrupoLeave')).find(visivel);
        if(!b)return null;
        clicar(b);await espera(450);
        const box=document.getElementById('cfmBox');
        const sim=box?.querySelector('#cfmYes');
        if(visivel(sim)&&/sair/i.test(txt(box))){clicar(sim);await espera(800);return true;}
        return false;
    }
    const membros=()=>G()?.members?.()||[];
    const perto=()=>jogoUp().ARC_PLAZA?.outros?.()||[];
    const chaveUp=()=>G()?.you?.()||document.querySelector('#vtCampo')?.getAttribute('src')?.match(/[?&]heroi=([^&]+)/)?.[1];
    const GAP_PT=20,PT_FIXA=['Caio','VIRUS','3nvull','Unm4ker'];
    const nivelValido=n=>Number.isFinite(+n)&&+n>0;
    const ptFixaAtiva=()=>!!opcaoUp('ptFixa')&&PT_FIXA.includes(chaveUp());
    function membrosPtFixa(){
        if(!ptFixaAtiva()||semGrupo())return [];
        const eu=chaveUp();
        return membros().filter(x=>x.nick!==eu&&PT_FIXA.includes(x.nick));
    }
    function protegerGrupoFixo(){return membrosPtFixa().length>0;}
    const terceirosOfflineDesde=new Map();
    async function limparTerceirosOffline(){
        if(!ptFixaAtiva()||!souLider()||!protegerGrupoFixo()||!document.querySelector('.rgp-bt-gerir')){terceirosOfflineDesde.clear();return false;}
        const agora=Date.now(),eu=chaveUp(),terceiros=membros().filter(x=>x.nick&&x.nick!==eu&&!PT_FIXA.includes(x.nick));
        const nomes=new Set(terceiros.map(x=>x.nick));
        for(const nick of terceirosOfflineDesde.keys())if(!nomes.has(nick))terceirosOfflineDesde.delete(nick);
        for(const x of terceiros){
            if(x.online!==false){terceirosOfflineDesde.delete(x.nick);continue;}
            if(!terceirosOfflineDesde.has(x.nick)){terceirosOfflineDesde.set(x.nick,agora);continue;}
            if(agora-terceirosOfflineDesde.get(x.nick)<30000||!pode('kick-fixa:'+x.nick,60000))continue;
            try{
                const ok=await expulsarFisico(x.nick);
                if(!ok){log('PT fixa · não consegui remover '+x.nick+' pela interface');return false;}
                terceirosOfflineDesde.delete(x.nick);log('PT fixa · '+x.nick+' removido após 30 s offline');return true;
            }catch(e){log('PT fixa · erro ao remover '+x.nick+' · '+e.message);return false;}
        }
        return false;
    }
    let anuncioFixoEmCurso=false,proximoAnuncioFixo=0;
    async function anunciarPtFixa(nv){
        if(anuncioFixoEmCurso)return true;
        if(!emUp()||!ptFixaAtiva()||!souLider()||!protegerGrupoFixo()||!(document.querySelector('.rgp-bt-achar')||jogoUp().ARC_RGP_ACHAR?.abrir))return false;
        const p=G()?.party?.(),max=+p?.max||6;
        if(!p||membros().length>=max||Date.now()<proximoAnuncioFixo||visivel(quadro()))return false;
        const id=p.id;
        const atual=()=>emUp()&&ptFixaAtiva()&&souLider()&&protegerGrupoFixo()&&G()?.party?.()?.id===id&&membros().length<max;
        anuncioFixoEmCurso=true;proximoAnuncioFixo=Date.now()+60000;
        try{
            abrirAchar();
            let post=null;
            for(let i=0;i<20;i++){
                await espera(200);post=quadro()?.querySelector('.rgp-post');
                if(visivel(post)&&post.querySelector('select')&&post.querySelectorAll('button').length)break;
            }
            if(!visivel(post)||!atual())return false;
            const select=post.querySelector('select'),input=post.querySelector('input');
            const botao=[...post.querySelectorAll('button')].find(b=>/^(Publicar|Atualizar)/.test(txt(b)));
            if(!select||!botao||botao.disabled||!atual())return false;
            const alvo=mapaAlvoPtFixa(nv);if(!alvo)return false;
            const nativo=(jogoUp().MAP_LEVELS||[]).find(x=>x.name===alvo[1]&&+x.min===alvo[2]);
            // 3.44.2: anuncio preenchido com selecao/teclado fisicos (sem value/dispatchEvent direto).
            if(!(await selecionarOpcaoFisica(select,nativo?'map:'+nativo.id:'campo')))return false;
            if(input && !(await digitarEmFisico(input,'PT fixa')))return false;
            if(!atual())return false;
            clicar(botao);proximoAnuncioFixo=Date.now()+600000;
            log('PT fixa · anúncio solicitado para '+alvo[1]+' · '+membros().length+'/'+max);return true;
        }catch(e){log('PT fixa · anúncio não concluído · '+e.message);return false;}
        finally{fecharAchar();anuncioFixoEmCurso=false;}
    }
    let convocarFixoChave='',convocarFixoDesde=0;
    function convocarPtFixa(m,nv){
        const limpar=()=>{convocarFixoChave='';convocarFixoDesde=0;};
        if(!emUp()||!ptFixaAtiva()||!souLider()||!protegerGrupoFixo()||!m||m!==mapaAlvoPtFixa(nv)){limpar();return false;}
        const p=G()?.party?.(),eu=membros().find(x=>x.nick===chaveUp());
        const ausentes=membrosPtFixa().filter(x=>{
            if(x.online!==true||x.inHunt||eu?.serv&&x.serv&&servidorMembro(x.serv)!==servidorMembro(eu.serv))return false;
            const sala=baseSala(x.room);
            return !!sala&&sala!==m[0]&&MAPAS.some(a=>a[0]===sala);
        });
        if(!ausentes.length){limpar();return false;}
        const chave=[p?.id,m[0],...ausentes.map(x=>x.nick+':'+baseSala(x.room))].join('|'),agora=Date.now();
        if(chave!==convocarFixoChave){convocarFixoChave=chave;convocarFixoDesde=agora;return false;}
        if(agora-convocarFixoDesde<15000)return false;
        const botao=document.querySelector('.rgp-bt-convocar');
        if(!visivel(botao)||botao.disabled||!pode('convocar-pt-fixa',60000))return false;
        clicar(botao);limpar();log('PT fixa · convocação solicitada · '+ausentes.map(x=>x.nick).join(', '));return true;
    }
    function nivelBasePtFixa(nv){
        const presentes=membrosPtFixa();
        if(!presentes.length)return nv;
        const niveis=[nv,...presentes.map(x=>x.level)];
        return niveis.every(nivelValido)?Math.min(...niveis.map(Number)):null;
    }
    function mapaAlvoPtFixa(nv,individual=false){
        const campo=escolhaCampo();
        if(!individual&&campo.modo==='fixo')return MAPAS.find(m=>m[0]===campo.mapa&&nv>=m[2])||null;
        const base=!individual&&ptFixaAtiva()?nivelBasePtFixa(nv):nv;
        if(!nivelValido(base))return null;
        for(let i=MAPAS.indexOf(mapaAlvo(base));i>=0;i--){
            const m=MAPAS[i],e=acesso(m);
            if(e?.ok!==false||exigeChefe(e))return m;
        }
        return null;
    }
    function pendentesPtFixa(dest){
        if(!ptFixaAtiva()||!dest)return [];
        return membrosPtFixa().filter(x=>!nivelValido(x.level)||+x.level<dest[2]);
    }
    function podeMudarMapaPtFixa(dest){
        const pendentes=pendentesPtFixa(dest);
        if(!pendentes.length)return true;
        const nomes=pendentes.map(x=>x.nick+' '+(nivelValido(x.level)?x.level:'?')+'/'+dest[2]).join(', ');
        if(pode('pt-fixa:'+dest[0]+':'+nomes,60000))log('PT fixa · aguardando nível para '+dest[1]+' · '+nomes);
        return false;
    }
    function memoriaUp(){
        const id=chaveUp();if(!id)return null;
        const chave='arcCampo40:'+id;
        try{
            const v=JSON.parse(localStorage.getItem(chave)||'{}');
            return {v,salvar(){localStorage.setItem(chave,JSON.stringify(v));}};
        }catch{return null;}
    }
    function chefeFeito(m){
        const j=jogoUp(),d=j.TELEPORT_MAPS?.find(x=>x.key===m?.[0]);
        if(!d?.boss||d.semTrava||!j.MAP_BOSS_DEFS?.[d.boss])return null;
        return j.ArcChar?.bossCleared?.('map_'+d.boss)??null;
    }
    function acesso(m){
        try{return m?jogoUp().arcTpEstado?.(m[0]):null;}catch{return null;}
    }
    const exigeChefe=e=>e?.ok===false&&/chefe/i.test((e.rot||'')+' '+(e.msg||''));
    const anteriorDe=m=>MAPAS[MAPAS.indexOf(m)-1];
    const seguinteDe=m=>MAPAS[MAPAS.indexOf(m)+1];
    const vistos=new Map();
    let identidadeGrupo='';
    function lerMembros(m){
        const eu=G()?.you?.(),lista=membros(),meu=lista.find(x=>x.nick===eu);
        const identidade=[eu,meu?.serv,G()?.party?.()?.leader].join('/');
        if(identidadeGrupo!==identidade){vistos.clear();identidadeGrupo=identidade;}
        for(const k of vistos.keys())if(!lista.some(x=>x.nick===k))vistos.delete(k);
        const sala=new Map(perto().map(x=>[x.nick,x]));
        return lista.filter(x=>x.nick&&x.nick!==eu).map(x=>{
            const u=sala.get(x.nick),r=baseSala(x.room);
            const outro=!!(x.serv&&meu?.serv&&servidorMembro(x.serv)!==servidorMembro(meu.serv));
            const online=!!x.online&&!x.inHunt&&!outro;
            const aqui=online&&(r?r===m[0]:!!u);
            const local=online&&r?MAPAS.find(a=>a[0]===r):aqui?m:null;
            const nv=+x.level,anterior=vistos.get(x.nick);
            const pos=u?[u.tx??u.x,u.ty??u.y,nv].join('/'):null;
            const mudou=pos&&anterior?.pos&&anterior.pos!==pos;
            const jogador=jogoUp().ARC_PORTAL?.state?.()?.players?.[x.nick];
            const mov=u?.moving||u?.remoteMoving||mudou||jogador?.moving||jogador?.attacking;
            const desde=local&&anterior?.local===local?anterior.desde:Date.now();
            const ativo=mov?Date.now():anterior && anterior.local===local?anterior.ativo:0;
            vistos.set(x.nick,{local,desde,pos,ativo});
            return {nick:x.nick,nv,local,aqui,desde,ativo:Date.now()-ativo<45000,online};
        });
    }
    function ajudaCurta(m,nv,ms){
        const dest=seguinteDe(m),memo=memoriaUp();
        if(!memo||!podeGrupo(m)||semGrupo()||nv!==m[3]+1||dest!==mapaAlvo(nv)||acesso(dest)?.ok!==true)return false;
        const {v}=memo;
        if(v.mudou?.id!==m[0]||v.mudou.nv!==nv){
            v.mudou={id:m[0],nv,ate:Date.now()+(ms.some(x=>x.aqui&&x.nv===m[3]&&x.ativo)?45000:0)};
            memo.salvar();
            if(v.mudou.ate>Date.now())log('Grupo · até 45 s de ajuda no último nível de '+m[1]);
        }
        return Date.now()<v.mudou.ate&&ms.some(x=>x.aqui&&x.nv===m[3]&&x.ativo)&&!ms.some(x=>x.local===dest);
    }
    // O jogo não informa sempre o autor da queda. Conta uma vez por tela, inclusive com Ressu.
    function observarQueda(){
        if(!emUp()||!opcaoUp('combateCampo'))return;
        const p=jogoUp().ARC_PK,memo=memoriaUp();if(!memo||!p)return;
        const {v}=memo,morto=visivel(document.getElementById('vtMorte'));
        if(!!v.morto===morto)return;
        v.morto=morto;
        if(morto&&campoUp()&&p.estado?.()?.combate){
            const agora=Date.now();
            v.quedas=(v.quedas||[]).filter(x=>agora-x<300000);v.quedas.push(agora);
            log('Combate · '+v.quedas.length+' queda(s) no campo em 5 min');
            if(v.quedas.length>=2){v.bloqueio=agora+1800000;v.quedas=[];v.desligar=true;}
        }
        memo.salvar();
    }
    async function combateCampo(m,nv){
        const p=jogoUp().ARC_PK,d=p?.estado?.(),memo=memoriaUp();
        if(!memo||!emUp()||!opcaoUp('combateCampo')||!d?.aberto||d.pk||p.emLuta?.()||!p.alternar)return false;
        const {v}=memo,agora=Date.now(),ligar=!d.combate;
        if(ligar&&(v.desligar||v.ligado)){
            if(agora-(v.pedido||0)<8000)return false;
            if(v.ligado&&!v.desligar)v.bloqueio=agora+1800000;
            v.desligar=v.ligado=false;memo.salvar();return false;
        }
        // 3.43.70: o jogo libera o Modo Combate por nível (50+), mesmo em mapa de nível menor.
        if(ligar&&(!emCampo(m)||nv<Math.max(50,+d.nivelMin||50)||agora<v.bloqueio))return false;
        if(!ligar&&!v.desligar&&!(v.ligado&&nv>0&&nv<50))return false;
        if(visivel(document.getElementById('cfmBox'))||agora-(v.pedido||0)<15000)return false;
        v.pedido=agora;memo.salvar();p.alternar();
        if(ligar){
            const caixa=document.getElementById('cfmBox'),sim=caixa?.querySelector('#cfmYes');
            if(!emCampo(m)||!visivel(sim)||!txt(caixa).includes('Ligar o Modo Combate?')||txt(sim)!=='Ligar'||p.estado()?.combate)return false;
            clicar(sim);
        }
        await espera(850);
        if(!!p.estado()?.combate===ligar){
            v.ligado=ligar;v.desligar=false;memo.salvar();
            log(ligar?'Modo Combate ativo no campo':'Modo Combate desligado · proteção após quedas ou reset');
        }else log('Combate · alteração ainda não confirmada pelo jogo');
        return true;
    }
    const bonusGrupo=n=>Number(G()?.bonusPct?.(n))||0;
    const rendimento=(n,pen=0)=>n*(1+bonusGrupo(n)/100)*(1-pen/100);
    let amostra=null;
    function punicao(m,nv){
        const j=jogoUp(),agora=Date.now(),k=m[0]+'/'+nv+'/'+chaveUp();
        const hist=j.arcUI?.chat?.history?.()?.sistema||[],fim=hist.at(-1)?.id||0;
        if(amostra?.k!==k||amostra.id>fim)amostra={k,id:fim,pen:null,xp:[],inicio:agora};
        for(const l of hist){
            if(l.id<=amostra.id)continue;
            const ganho=String(l.text).match(/^\+([\d.]+)\s*XP(?:\s*·\s*PUNIÇÃO|$)/i);
            if(ganho)amostra.xp.push([agora,Number(ganho[1].replace(/\./g,''))]);
            const x=String(l.text).match(/^\+[\d.,]+\s*XP\s*·\s*PUNIÇÃO\s*[-−](\d+)%.*nível do mapa/i);
            if(x&&+x[1]<=99){amostra.pen=+x[1];amostra.em=agora;}
        }
        amostra.id=fim;
        amostra.xp=amostra.xp.filter(([em])=>agora-em<90000);
        if(agora-amostra.em<30000)return amostra.pen;
        const p=j.arcCampoPen?.(m[0]);
        return Number.isFinite(p)&&p>=0&&p<=99?p:null;
    }
    function ritmoCampo(agora){
        if(!amostra||agora-amostra.inicio<90000)return null;
        const soma=[0,0],qtd=[0,0];
        for(const [em,xp] of amostra.xp){
            const i=agora-em<45000?1:0;
            soma[i]+=xp;qtd[i]++;
        }
        if(qtd[0]<4||!soma[0])return null;
        return {queda:soma[1]<soma[0]*.60,forte:qtd[1]>=4&&soma[1]>=soma[0]*1.10,porMin:Math.round(soma[1]*4/3)};
    }
    function lerGrupos(w,nv,m){
        return [...w.querySelectorAll('.rgp-ac-row')].map(r=>{
            const q=s=>r.querySelector(s),nome=txt(q('.rgp-ac-l1 b')),linha=txt(q('.rgp-ac-l2'));
            const faixa=linha.match(/^(.+?) · Nv (\d+)(?:[–-](\d+))?/),tam=txt(q('.rgp-ac-n')).match(/^(\d+)\/(\d+)$/);
            if(!faixa||!tam||r.classList.contains('fora'))return null;
            const lider=faixa[1],prioritario=ptFixaAtiva()&&PT_FIXA.includes(lider)&&lider!==chaveUp();
            if(ptFixaAtiva()&&!prioritario)return null;
            if(!nome.startsWith('Caçada: ')||(!prioritario&&!nome.startsWith('Caçada: '+m[1]+' (Nv ')))return null;
            const min=+faixa[2],max=+(faixa[3]||min),n=+tam[1],botao=q('button');
            const outroServ=r.classList.contains('outro-serv'),serv=txt(q('.rgp-ac-serv'));
            if(n<1||n>=+tam[2]||min>max||max-nv>20||nv-min>20||txt(botao)!=='Pedir')return null;
            if(!prioritario&&(max<m[2]||min>m[3]))return null;
            if(lider===G()?.you?.()||membros().some(x=>x.nick===lider)||outroServ&&!serv)return null;
            if(semGrupo()&&!outroServ&&botao.disabled)return null;
            const afinidade=(min>=m[2]?1:.8)*(max<=m[3]?1:.9);
            const nota=rendimento(n+1)*afinidade*(outroServ?.8:1);
            return {lider,n,nota,botao,outroServ,serv,prioritario};
        }).filter(Boolean).sort((a,b)=>Number(b.prioritario)-Number(a.prioritario)||b.nota-a.nota);
    }
    const revisao={};
    const cancelarBuscaParty=()=>{revisao.candidato=revisao.fora=null;revisao.sem=0;return false;};
    function aceitarConvite(){
        const m=campoUp(),sim=document.getElementById('ptyInvAccept');
        if(!podeGrupo(m)||!semGrupo()||!visivel(sim)||sim.disabled)return false;
        const convite=G()?.state?.()?.invite||{},cartao=document.getElementById('partyInviteCard');
        const nomeCartao=txt(cartao).match(/^([^·]+?)\s*·\s*líder\s+Nv\s*\d+\b/i)?.[1].trim();
        const nomes=[convite.from,convite.leader,nomeCartao].filter(n=>n!=null&&n!=='');
        const lider=convite.from||convite.leader||nomeCartao;
        if(!lider||nomes.some(n=>n!==lider))return false;
        const nv=+convite.level||+(txt(cartao).match(/líder Nv\s*(\d+)/)?.[1]||0);
        const prioritario=ptFixaAtiva()&&PT_FIXA.includes(lider)&&lider!==chaveUp();
        if(ptFixaAtiva()&&!prioritario)return false;
        const valido=prioritario?nivelValido(nv)&&Math.abs(nivel()-nv)<=GAP_PT:
            nv>=m[2]&&nv<=m[3]&&Math.abs(nivel()-nv)<=20&&perto().some(x=>x.nick===lider);
        if(!valido)return false;
        clicar(sim);log(prioritario?'PT fixa · convite de '+lider+' aceito · diferença de nível dentro de 20':'Grupo · convite de jogador do campo');
        return true;
    }
    function aceitarPedidoGrupo(w,m){
        if(!souLider()||membros().length>=6||!podeGrupo(m))return false;
        for(const r of w.querySelectorAll('.rgp-ped')){
            const nv=+(txt(r.querySelector('.rgp-nv')).match(/\d+/)?.[0]||0);
            const b=r.querySelector('.rgp-btn-ouro');
            if(nv>=m[2]&&nv<=m[3]&&visivel(b)&&!b.disabled&&txt(b)==='Aceitar'){
                clicar(b);log('Grupo · pedido compatível com '+m[1]);return true;
            }
        }
        return false;
    }
    async function revisarGrupo(m,nv,ms){
        if(!podeGrupo(m)||!G()?.you?.()||!(document.querySelector('.rgp-bt-achar')||jogoUp().ARC_RGP_ACHAR?.abrir)||!document.querySelector('.rgp-box'))return false;
        if(protegerGrupoFixo())return false;
        const agora=Date.now(),solo=semGrupo(),atuais=ms.filter(x=>x.aqui),n=1+atuais.length;
        if(!solo && !buscarPartyMelhor()){
            cancelarBuscaParty();
            if(!souLider())return false;
        }
        const podeBuscar=()=>solo || buscarPartyMelhor() || cancelarBuscaParty();
        const id=[chaveUp(),m[0],G().party?.()?.id||'-',G().party?.()?.leader||'-',servidorAtual()].join('/');
        if(id!==revisao.id)Object.assign(revisao,{id,n:0,proxima:agora,sem:0,candidato:null,fora:null});
        if(n!==revisao.n){
            revisao.n=n;revisao.proxima=Math.min(revisao.proxima,agora+12000);
            log('Grupo · '+n+'/6 no campo · bônus estimado +'+bonusGrupo(n)+'% · '+m[1]);
        }
        if(n>1||solo)revisao.sem=0;else if(!revisao.sem)revisao.sem=agora;
        const ritmo=ritmoCampo(agora);
        if(ritmo?.queda&&pode('xp-fraco:'+id,45000)){
            revisao.proxima=agora;
            log('Grupo · XP do campo caiu mais de 40% · '+ritmo.porMin+' XP/min nos últimos 45 s');
        }
        if(n===6||agora<revisao.proxima||visivel(quadro())||visivel(document.getElementById('cfmBox')))return false;
        revisao.proxima=agora+(solo?30000:n<4?45000:90000);
        const valido=()=>podeGrupo(m)&&nv===nivel()&&solo===semGrupo()&&id===[chaveUp(),m[0],G().party?.()?.id||'-',G().party?.()?.leader||'-',servidorAtual()].join('/');
        let melhor=null;
        try{
            const antiga=quadro()?.querySelector('.rgp-win-lista')?.firstChild;
            abrirAchar();
            for(let i=0;i<15;i++){
                await espera(160);
                const lista=quadro()?.querySelector('.rgp-win-lista');
                if(lista?.firstChild&&lista.firstChild!==antiga)break;
            }
            const w=quadro(),nova=w?.querySelector('.rgp-win-lista')?.firstChild;
            if(!visivel(w)||!nova||nova===antiga||!valido()){revisao.fora=revisao.candidato=null;return false;}
            if(!solo&&aceitarPedidoGrupo(w,m))return true;
            if(!podeBuscar())return false;
            const grupos=lerGrupos(w,nv,m);
            const local=grupos.find(g=>!g.outroServ);
            const fora=grupos.find(g=>g.outroServ&&(g.prioritario||g.n>=3));
            const trocar=opcaoUp('trocarServidor')&&fora&&(fora.prioritario||fora.n>=(local?.n||0)+1&&fora.nota>(local?.nota||0))&&agora-Number(localStorage.getItem('vtUpTrocaSrv')||0)>1200000;
            if(fora?.prioritario&&!trocar&&!local?.prioritario)return false;
            melhor=trocar?fora:local;
            const chave=trocar?[fora.serv,fora.lider].join('/'):null;
            const confirmou=chave&&revisao.fora===chave;
            revisao.fora=chave;
            if(fora&&pode('log-servidores:'+id,90000))log('Grupo · '+n+' no campo · melhor anúncio local '+(local?.n||0)+'/6 · '+fora.serv+' '+fora.n+'/6');
            if(trocar&&!confirmou){
                revisao.proxima=agora+15000;
                return false;
            }
            if(solo&&local&&!trocar){
                if(!valido()||!visivel(local.botao)||local.botao.disabled||!pode('pedido:'+local.lider,90000))return false;
                clicar(local.botao);rel.grupos++;salvarRel();log('Grupo · pedido para '+local.lider+' · '+local.n+'/6 em '+m[1]);return true;
            }
        }finally{fecharAchar();}
        if(!valido()||!podeBuscar())return false;
        if(solo&&melhor?.outroServ)return trocarServidor(melhor,valido);
        if(solo){
            if(ptFixaAtiva())return false;
            if(!opcaoUp('criarGrupo')||!pode('convites-perto',180000)||!document.querySelector('.rgp-a-criar'))return false;
            const x=perto().map(u=>({nick:u.nick,level:jogoUp().ARC_PLAZA.unit?.(u.nick)?.p?.level||u.level})).filter(u=>u.nick&&u.nick!==G().you()&&u.level>=m[2]&&u.level<=m[3]&&Math.abs(nv-u.level)<=20)
                .sort((a,b)=>Math.abs(nv-a.level)-Math.abs(nv-b.level)).find(u=>pode('convidado:'+u.nick,1200000));
            if(x&&valido()){
                const ok=await convidarFisico(x.nick);
                if(ok)log('Grupo · convidei '+x.nick+' no campo');
                return ok;
            }
            return false;
        }
        const vazio=revisao.sem&&agora-revisao.sem>=120000;
        const margem=ritmo?.forte?1.8:ritmo?.queda?1.25:1.4;
        const vantagem=melhor&&(melhor.prioritario||melhor.nota>=rendimento(n)*margem&&melhor.n+1>=n+(ritmo?.queda&&!melhor.outroServ?1:2));
        const repetido=vantagem&&(melhor.outroServ||revisao.candidato===melhor.lider);
        revisao.candidato=vantagem?melhor.lider:null;
        if((souLider()&&!vazio&&!melhor?.prioritario)||!valido()||(!vazio&&!repetido)||agora-(revisao.saida||0)<300000)return false;
        const atual=lerMembros(m);
        if(!melhor?.prioritario&&(atual.some(x=>x.online&&x.local===seguinteDe(m))||atual.filter(x=>x.aqui).length!==n-1))return false;
        if(!melhor&&(!vazio||atual.some(x=>x.online&&!x.local)||agora-revisao.sem<300000))return false;
        if(melhor?.outroServ)return trocarServidor(melhor,()=>valido()&&podeBuscar()&&(melhor.prioritario||lerMembros(m).filter(x=>x.aqui).length===n-1));
        if(!Array.from(document.querySelectorAll('.rgp-bt-sair,#hudGrupoLeave')).some(visivel)||!valido()||!podeBuscar()||protegerGrupoFixo())return false;
        revisao.saida=agora;
        try{
            const fisico=await sairDoGrupoFisico();
            if(fisico===null||!fisico||!semGrupo())throw new Error('o jogo recusou a saída');
        }catch(e){revisao.saida=0;log('Grupo · saída não confirmada · '+e.message);return false;}
        log('Grupo · saída confirmada · '+(melhor?.prioritario?'vou procurar a PT fixa':melhor?'alternativa em '+m[1]:'5 min sem parceiros no campo'));
        return true;
    }
    // Compara o XP já creditado. Não reaplica bônus nem penalidade à amostra.
    let faixa=null;
    function compararFaixas(m,alvo,nv,ms,pen){
        const velho=anteriorDe(alvo),agora=Date.now();
        if(!velho||semGrupo()||![alvo,velho].includes(m)||nv<alvo[2]||nv>alvo[3]||acesso(alvo)?.ok!==true)return null;
        const k=[chaveUp(),servidorAtual(),G()?.party?.()?.leader,alvo[0]].join('/');
        const antigos=ms.filter(x=>x.online&&x.local===velho),novos=ms.filter(x=>x.online&&x.local===alvo);
        const predomina=antigos.length>=2&&antigos.length>novos.length;
        if(!faixa||faixa.k!==k)faixa={k,volta:0};
        const f=faixa;
        if(f.nv!==nv){
            f.nv=nv;f.antiga=null;f.mapa=null;f.nova=null;
        }
        const assumir=m===velho;
        if(!predomina){
            f.mapa=null;f.antiga=null;f.nova=null;
            return null;
        }
        const e=acesso(velho),taxa=assumir?pen:jogoUp().arcCampoPen?.(velho[0]);
        if(e?.ok!==true||!Number.isFinite(taxa)||taxa<0||taxa>=100)return null;
        if(!assumir&&agora-f.volta<300000){f.mapa=null;return null;}
        if(f.mapa!==m){
            f.mapa=m;f.desde=agora;f.checado=0;
        }
        // A contagem é só um filtro para iniciar uma medição sem histórico.
        const estimativa=rendimento(1+antigos.length,taxa)/rendimento(1+novos.length);
        if(!f.antiga&&estimativa<1.10&&!f.nova)return null;
        if(agora-f.desde<45000)return 'medir';
        if(!assumir&&agora-f.desde>90000)return null;
        const recente=amostra.xp.filter(([em])=>em>f.desde&&agora-em<45000);
        const xp=Math.round(recente.reduce((a,x)=>a+x[1],0)*4/3);
        if(assumir){
            if(!f.nova){
                if(recente.length>=4)f.antiga={xp,em:agora};
                log('Grupo · '+m[1]+' · '+xp+' XP/min com punição · medindo '+alvo[1]);
                return 'avancar';
            }
            if(agora-f.checado<15000)return 'manter';
            f.checado=agora;
            const ficar=recente.length>=4&&xp>f.nova.xp*1.15&&agora-f.nova.em<300000;
            log('Grupo · '+xp+' XP/min em '+m[1]+' contra '+f.nova.xp+' em '+alvo[1]+(ficar?' · mantendo grupo':' · avançando'));
            if(!ficar){f.volta=agora;f.nova=null;f.antiga=null;}
            return ficar?'manter':'avancar';
        }
        if(f.antiga&&agora-f.antiga.em>150000)f.antiga=null;
        if(f.antiga&&f.antiga.xp<=xp*1.15){
            log('Grupo · '+alvo[1]+' '+xp+' XP/min · anterior '+f.antiga.xp+' · fico aqui');
            f.volta=agora;return null;
        }
        if(!f.antiga&&estimativa<1.25)return null;
        f.nova={xp,em:agora};f.volta=agora;
        log('Grupo · '+xp+' XP/min no destino · '+(f.antiga?f.antiga.xp+' XP/min no anterior':'testando o anterior por 45 s')+' · '+antigos.length+' colegas em '+velho[1]);
        return 'voltar';
    }
    // A ficha da PT pode trazer o nome pronto. ARC_SERVIDORES.nome recebe o ID numérico.
    function servidorMembro(valor){
        const s=String(valor??'').trim();
        return /^\d+$/.test(s)?(jogoUp().ARC_SERVIDORES?.nome?.(+s)||''):s;
    }
    function liderCampo(){
        const p=G()?.party?.(),l=membros().find(x=>x.leader||x.nick===p?.leader);
        return !semGrupo()&&l&&l.nick!==G()?.you?.()?l:null;
    }
    function mapaLider(l){
        if(!l?.online||l.inHunt)return null;
        const r=baseSala(l.room);
        return r?MAPAS.find(m=>m[0]===r):perto().some(u=>u.nick===l.nick)?campoUp():null;
    }
    function alvoLider(l){
        const eu=membros().find(x=>x.nick===G()?.you?.());
        if(!eu||!eu.serv||!l?.serv||servidorMembro(eu.serv)!==servidorMembro(l.serv))return null;
        return mapaLider(l);
    }
    const segueGrupo=()=>!!memoriaUp()?.v.follow;
    // O vínculo é preservado. Nunca substituir uma transferência ou uma reconexão em curso.
    function farmDuranteFollow(f,nv){
        if(!f||!nv||(!f.convocacao&&escolhaCampo().modo==='fixo'))return false;
        if(f.transferencia&&Date.now()-f.transferencia.em<300000)return false;
        const l=liderCampo(),grupo=G()?.party?.()?.id;
        if(!l||l.nick!==f.nick||(f.grupo!=null&&grupo!==f.grupo))return false;
        const eu=membros().find(x=>x.nick===G()?.you?.());
        const origem=servidorMembro(eu?.serv)||servidorAtual(),serv=servidorMembro(l.serv);
        if(!origem||!serv)return !mapaLider(l);
        if(serv!==origem){
            // @vem pode precisar mudar de servidor antes de conhecer a sala.
            return !!(l.online&&(l.inHunt||(l.room&&!mapaLider(l))));
        }
        const dest=alvoLider(l);
        return !dest||dest[2]>nv||acesso(dest)?.ok!==true;
    }
    let ultimoFarmFollow='';
    function follow(acao){
        const memo=memoriaUp();if(!memo)return 'Aguardando identificação do personagem.';
        const {v}=memo,l=liderCampo();
        if(acao==='followOff'){
            delete v.follow;memo.salvar();faixa=null;revisao.id=null;
            log('Follow desligado · decisão automática restaurada');
            return 'Follow desligado. O modo Upar volta a escolher o campo automaticamente.';
        }
        if(acao==='follow'||acao==='vem'){
            if(!l)return 'Entre em uma party como membro. Não há outro líder para seguir.';
            v.follow={nick:l.nick,grupo:G()?.party?.()?.id||null};
            if(acao==='vem')v.follow.convocacao=true;
            memo.salvar();faixa=null;revisao.id=null;
            log('Follow · seguindo o campo de '+l.nick);
        }
        if(!v.follow)return 'Follow desligado. O botão Seguir ativa o acompanhamento do líder.';
        const alvo=alvoLider(l)||mapaLider(l),eu=membros().find(x=>x.nick===G()?.you?.());
        const outroServ=!!(l&&eu&&l.serv&&eu.serv&&servidorMembro(l.serv)!==servidorMembro(eu.serv));
        const temporario=emUp()&&farmDuranteFollow(v.follow,nivel())&&mapaAlvoPtFixa(nivel(),true);
        const estado=!emUp()?'Aguardando o modo Upar ligado.':temporario?'Farm por nível · '+temporario[1]+' · mantendo a party até o líder voltar a um campo acessível.':outroServ?'Líder em '+servidorMembro(l.serv)+' · preparando troca de servidor.':!l||!alvo?'Aguardando o líder em um campo do mesmo servidor.':
            alvo===campoUp()?'Farmando no mesmo campo.':acesso(alvo)?.ok!==true?'Campo bloqueado ou indisponível.':'Aguardando transferência para '+alvo[1]+'.';
        return 'Follow ligado · '+v.follow.nick+' · '+(alvo?.[1]||'campo indisponível')+'\n'+estado;
    }
    function aceitarConviteDoLider(f){
        const sim=document.getElementById('ptyInvAccept');
        if(!semGrupo()||!visivel(sim)||sim.disabled||servidorAtual()!==f.transferencia.serv)return false;
        const convite=G()?.state?.()?.invite||{},cartao=document.getElementById('partyInviteCard');
        const nomeCartao=txt(cartao).match(/^([^·]+?)\s*·\s*líder\s+Nv\s*\d+\b/i)?.[1].trim();
        const nomes=[convite.from,convite.leader,nomeCartao].filter(n=>n!=null&&n!=='');
        if(!nomes.length||nomes.some(n=>n!==f.nick))return false;
        clicar(sim);log('Follow · convite aceito de '+f.nick+' após a troca de servidor');return true;
    }
    async function teleporteDoLider(l,dest,atual){
        const botao=document.querySelector('.rgp-bt-seguir');
        if(!visivel(botao))return false;
        if(!botao.classList.contains('on')){clicar(botao);await espera(1200);}
        if(!atual())return true;
        const box=document.getElementById('cfmBox');
        if(visivel(box)){
            const sim=document.getElementById('cfmYes')||Array.from(box.querySelectorAll('button')).find(b=>/^(Ir|Sim|Confirmar|Teleportar)$/.test(txt(b)));
            if(!visivel(sim)||!/Teleportar|seguir|líder/i.test(txt(box)))return false;
            clicar(sim);
        }
        pausaAuto=true;setTimeout(()=>{pausaAuto=false;},12000);
        await espera(5000);
        if(botao.classList.contains('on'))clicar(botao);
        log('Follow · usei Seguir líder para ir a '+dest[1]);return true;
    }
    async function acompanharLider(m,nv){
        const memo=memoriaUp(),f=memo?.v.follow;
        if(!f)return false;
        const l=liderCampo(), grupo=G()?.party?.()?.id, tr=f.transferencia;
        const transferindo=tr&&tr.nick===f.nick&&Date.now()-tr.em<300000;
        const eu=membros().find(x=>x.nick===G()?.you?.());
        // A party pode ser recriada com outro ID. Só vincular após confirmar o destino e o líder.
        if(transferindo&&servidorAtual()===tr.serv){
            if(!l||l.nick!==f.nick){
                if(!aceitarConviteDoLider(f)&&pode('follow-reencontro',30000))log('Follow · em '+tr.serv+' · aguardando convite de '+f.nick);
                return true;
            }
            if(!eu?.serv||servidorMembro(eu.serv)!==tr.serv||servidorMembro(l.serv)!==tr.serv)return true;
            if(f.grupo!=null&&grupo==null)return true;
            f.grupo=grupo??null;
            delete f.transferencia;delete f.ausente;memo.salvar();
        }
        if(!l||l.nick!==f.nick||f.grupo!=null&&grupo!==f.grupo){
            if(f.transferencia&&transferindo)return true;
            if(f.transferencia){delete f.transferencia;memo.salvar();}
            if(!f.ausente){f.ausente=Date.now();memo.salvar();}
            if(Date.now()-f.ausente>60000){follow('followOff');return false;}
            return true;
        }
        if(f.ausente){delete f.ausente;memo.salvar();}
        const serv=servidorMembro(l.serv),origem=servidorMembro(eu?.serv)||servidorAtual();
        if(!serv||!origem||!l.online){
            if(pode('follow-dados',30000))log('Follow · aguardando líder online e identificação dos servidores');
            return true;
        }
        if(serv!==origem){
            if(!f.convocacao&&protegerGrupoFixo())return true;
            // A sala pode estar ausente fora do servidor. Só resolvê-la após a convocação.
            if(!f.convocacao&&!mapaLider(l))return true;
            if(!pode('follow-servidor:'+serv,30000))return true;
            const valido=()=>{
                const atual=liderCampo(),ordem=memoriaUp()?.v.follow;
                return emUp()&&ordem?.nick===f.nick&&ordem.convocacao===f.convocacao&&
                    grupo===G()?.party?.()?.id&&atual?.nick===f.nick&&atual.online&&
                    servidorMembro(atual.serv)===serv&&!jogoUp().ARC_PK?.emLuta?.()&&!naArenaChefe()&&!naLutaPainel();
            };
            log('Follow · '+origem+' → '+serv+' · líder '+l.nick);
            try{
                const iniciou=await trocarServidor({serv,lider:l.nick,convocacao:f.convocacao,antesDeConfirmar(){
                    const ativo=memoriaUp();
                    ativo.v.follow.transferencia={serv,nick:l.nick,em:Date.now()};ativo.salvar();
                }},valido);
                if(!iniciou)log('Follow · troca para '+serv+' não iniciada · vou verificar novamente');
            }catch(e){log('Follow · '+e.message);}
            return true;
        }
        if(f.transferencia){delete f.transferencia;memo.salvar();}
        const dest=alvoLider(l);
        if(!dest||dest[2]>nv||acesso(dest)?.ok!==true){
            if(pode('follow-espera',60000))log('Follow · aguardando campo acessível de '+l.nick+' no mesmo servidor');
            return true;
        }
        if(!f.convocacao&&protegerGrupoFixo()&&dest!==mapaAlvoPtFixa(nv))return true;
        if(!f.convocacao&&m!==dest&&!podeMudarMapaPtFixa(dest))return true;
        if(m===dest||pausaAuto||!pode('follow:'+dest[0],25000)||visivel(document.getElementById('cfmBox')))return true;
        const atual=()=>emUp()&&memoriaUp()?.v.follow?.nick===l.nick&&alvoLider(liderCampo())===dest&&!jogoUp().ARC_PK?.emLuta?.()&&!naArenaChefe()&&!naLutaPainel();
        if(!atual())return true;
        log('Follow · indo para '+dest[1]+' com '+l.nick);
        try{
            if(await teleporteDoLider(l,dest,atual))ultimoXpEm=Date.now();
            else{await irParaMapa(dest,atual);ultimoXpEm=Date.now();}
        }
        catch(e){fecharMundo();log('Follow · '+e.message);}
        return true;
    }
    let ofertaChefe=null;
    function limparOfertaForaDaFaixa(m,alvo,nv,temporario=false){
        const caixa=document.getElementById('cfmBox');
        if(!m||m===alvo||nv<=m[3]||!visivel(caixa)||(!temporario&&segueGrupo())){ofertaChefe=null;return false;}
        const nao=caixa.querySelector('#cfmNo'),sim=caixa.querySelector('#cfmYes'),t=txt(caixa);
        if(!/^Enfrentar o chefe do mapa .+\?/.test(t)||!t.includes('Tentativas hoje:')||txt(nao)!=='Cancelar'||txt(sim)!=='Enfrentar')return false;
        if(ofertaChefe?.caixa!==caixa||ofertaChefe.t!==t){ofertaChefe={caixa,t,inicio:Date.now()};return true;}
        if(Date.now()-ofertaChefe.inicio<8000)return true;
        if(!emUp()||!visivel(nao)||nivel()!==nv||campoUp()!==m)return true;
        const proximo=seguinteDe(m);
        if(exigeChefe(acesso(proximo))&&chefeFeito(m)!==true){
            log('Chefe pendente para liberar '+proximo[1]+' · retomando pela tela de mapas');
            ultimo['chefe-faixa:'+m[0]]=0;
        }else log('Fechei oferta de chefe fora da faixa · destino '+alvo[1]);
        clicar(nao);ofertaChefe=null;
        return true;
    }
    // 3.43.73: mapa de farm acessível mais alto até alvo (para quando o chefe de progressão trava a entrada).
    async function mapaFallbackFarm(nv,alvo){
        if(!naCidade()) return false;
        const inicio=Math.max(0,MAPAS.indexOf(alvo));
        let fb=null;
        for(const cond of [m=>{const e=acesso(m);return e?.ok===true&&!exigeChefe(e);}, m=>acesso(m)?.ok!==false]){
            for(let i=inicio;i>=0;i--) if(cond(MAPAS[i])){ fb=MAPAS[i]; break; }
            if(fb) break;
        }
        if(!fb) return false;
        // 3.44.0: teleporte so pelo fluxo fisico da janela do mapa (cliques via AHK).
        // ARC_PORTAL.irMapa() direto saiu; a janela do mapa ja fecha o Menu/HUD sozinha (3.43.79+).
        log('Fallback · indo para '+fb[1]);
        try{ const rf=await irParaMapa(fb); if(rf!=='ok') fecharMundo(); return rf==='ok'; }
        catch(e){ fecharMundo(); log('Teleporte · '+e.message); return false; }
    }
    async function rotinaCampo(nv){
        if(!nv||!emUp()||naArenaChefe()||naLutaPainel()||G()?.hunt?.())return false;
        const m=campoUp(),memo=memoriaUp(),ordem=memo?.v.follow;
        const temporario=farmDuranteFollow(ordem,nv);
        const alvo=mapaAlvoPtFixa(nv,temporario),fixo=!temporario&&escolhaCampo().modo==='fixo';
        const valido=()=>{
            const atual=memoriaUp()?.v.follow;
            return emUp()&&nivel()===nv&&atual?.nick===ordem?.nick&&atual?.grupo===ordem?.grupo&&
                atual?.convocacao===ordem?.convocacao&&farmDuranteFollow(atual,nv)&&
                !naArenaChefe()&&!naLutaPainel()&&!G()?.hunt?.()&&!jogoUp().ARC_PK?.emLuta?.()&&!visivel(document.getElementById('vtMorte'));
        };
        if(temporario){
            if(ordem.ausente){delete ordem.ausente;memo.salvar();}
            const chave=ordem.nick+'|'+alvo?.[0];
            if(ultimoFarmFollow!==chave)log('Follow · '+ordem.nick+' sem campo acessível · mantendo a PT · farm por nível em '+(alvo?.[1]||'mapa pendente'));
            ultimoFarmFollow=chave;
        }else if(ultimoFarmFollow){
            ultimoFarmFollow='';
            if(ordem&&alvoLider(liderCampo()))log('Follow · retomando acompanhamento de '+ordem.nick);
        }
        if(!temporario&&ordem?.convocacao){
            if(jogoUp().ARC_PK?.emLuta?.()||visivel(document.getElementById('vtMorte')))return true;
            if(await acompanharLider(m,nv))return false;
        }
        if(fixo&&(!alvo||(acesso(alvo)?.ok===false&&!exigeChefe(acesso(alvo))))){
            RT?.pausar('Mapa fixo indisponível, inválido ou acima do nível; confira Modo → Mapa de caça');return true;
        }
        try{if(await combateCampo(m,nv))return true;}
        catch(e){if(pode('pk-erro',60000))log('Combate · '+e.message);}
        if(!emUp()||jogoUp().ARC_PK?.emLuta?.()||visivel(document.getElementById('vtMorte')))return true;
        if(!alvo||!MAPAS.length){
            if(MAPAS.length&&naCidade()) await mapaFallbackFarm(nv,MAPAS[0]);
            return false;
        }
        if(!temporario&&!fixo&&segueGrupo()&&await acompanharLider(m,nv))return false;
        if(temporario&&!valido())return true;
        if(limparOfertaForaDaFaixa(m,alvo,nv,temporario))return true;
        let ajudar=false;
        if(!temporario&&m&&podeGrupo(m)){
            try{
                if(convocarPtFixa(m,nv))return true;
                if(await limparTerceirosOffline())return true;
                if(await anunciarPtFixa(nv))return true;
                const ms=lerMembros(m),pen=punicao(m,nv);
                const decisao=fixo||protegerGrupoFixo()?null:compararFaixas(m,alvo,nv,ms,pen);
                if(decisao==='voltar'&&!pausaAuto&&podeGrupo(m)&&nivel()===nv){
                    if(!podeMudarMapaPtFixa(anteriorDe(alvo)))return false;
                    try{await irParaMapa(anteriorDe(alvo));ultimoXpEm=Date.now();}
                    catch(e){fecharMundo();log('Grupo · retorno indisponível · '+e.message);}
                    return true;
                }
                if(decisao==='medir'||decisao==='manter')return false;
                if(m===alvo&&(fixo||nv<=m[3])&&!( !fixo&&nv===m[3]&&chefeFeito(m)===false&&!ultimo['chefe-faixa:'+m[0]])){
                    if(await revisarGrupo(m,nv,ms))return true;
                }else if(!fixo&&nv>m[3]){
                    const juntos=1+ms.filter(x=>x.aqui&&x.ativo).length;
                    ajudar=decisao!=='avancar'&&ajudaCurta(m,nv,ms)&&pen!==null&&rendimento(juntos,pen)>=1;
                    if(pode('pen:'+m[0]+':'+nv+':'+pen,60000)){
                        const n=1+ms.filter(x=>x.aqui).length;
                        log('Grupo · '+m[1]+' · '+(pen===null?'punição desconhecida':'−'+pen+'% · '+rendimento(n,pen).toFixed(2)+'× solo se todos produzirem igual')+(ajudar?' · ajuda breve':' · avançando'));
                    }
                }
            }catch(e){if(pode('erro-grupo',60000))log('Grupo · '+e.message);}
        }
        // 3.43.72: na Praça (fora de mapa de farm) m/campoUp() são undefined; sem o (m && ...) a condição
        // dava undefined === undefined e retornava true, impedindo o teleporte de volta ao mapa de caça.
        if(!emUp()||nivel()!==nv||(m && campoUp()!==m)||visivel(document.getElementById('cfmBox')))return true;
        if(ajudar||pausaAuto)return false;
        if(m===alvo){
            if(!fixo&&nv===m[3]&&seguinteDe(m)&&chefeFeito(m)===false&&pode('chefe-faixa:'+m[0],90000)){
                let c;try{c=JSON.parse(localStorage.getItem('arc_drop_cfg')||'{}');}catch{}
                if(c?.bossGate===true){
                    try{await enfrentarChefe(m);}catch(e){fecharMundo();log('Chefe · '+e.message);}
                    return true;
                }
            }
            return false;
        }
        if(!temporario&&!podeMudarMapaPtFixa(alvo))return false;
        const e=acesso(alvo),ant=anteriorDe(alvo);
        if(exigeChefe(e)&&m&&nv>m[3]&&m!==ant&&exigeChefe(acesso(seguinteDe(m)))&&chefeFeito(m)!==true){
            if(pode('chefe-faixa:'+m[0],60000)){
                try{await enfrentarChefe(m);}catch(err){fecharMundo();log('Chefe · '+err.message);}
                return true;
            }
            return false;
        }
        if(e?.ok===false&&!exigeChefe(e)){
            // 3.43.76: alvo bloqueado por outro motivo que não chefe: não fica parado na Praça.
            if(naCidade()) await mapaFallbackFarm(nv,alvo);
            return false;
        }
        if(!pode('teleporte:'+alvo[0],20000))return false;
        try{
            const r=exigeChefe(e)?'chefe':await irParaMapa(alvo,temporario?valido:undefined);
            if(r==='cancelado'||(temporario&&!valido()))return true;
            if(r==='chefe'&&ant&&nv>=ant[3]&&emUp()&&chefeFeito(ant)!==true&&pode('chefe-faixa:'+ant[0],60000)){
                try{ await enfrentarChefe(ant); }
                catch(err){
                    log('Chefe · '+err.message); fecharMundo();
                    // 3.43.73: se o chefe de progressão não liberou, vai farmar no mapa acessível mais alto
                    // em vez de ficar parado na Praça tentando de novo a cada minuto.
                    await mapaFallbackFarm(nv,alvo);
                }
            } else if(r==='chefe'&&naCidade()){
                // mapa seguinte trancado mas o chefe já consta feito (ou tentativa agendada): não fica na Praça.
                await mapaFallbackFarm(nv,alvo);
            }
            ultimoXpEm=Date.now();
        }catch(err){log('Teleporte · '+err.message);fecharMundo();}
        return true;
    }
    async function trocarServidor(g,valido){
        const api=jogoUp().ARC_SERVIDORES;
        if(!api||!valido()||visivel(document.querySelector('.srv-win')))return false;
        const ok=()=>valido()&&(g.convocacao||opcaoUp('trocarServidor'))&&!visivel(document.getElementById('cfmBox'));
        if(!ok())return false;
        // 3.44.0: abre a lista de servidores por clique fisico (Menu -> Servidor); API so se o botao faltar.
        const srvBtn=()=>Array.from(document.querySelectorAll('.rtp-servidor')).find(visivel);
        if(!srvBtn()){
            const menu=Array.from(document.querySelectorAll('button.rtp-menu')).find(visivel);
            if(menu){clicar(menu);await espera(450);}
        }
        const sb=srvBtn();
        if(!sb||!visivel(sb)){ log('Grupo · não achei o botão Servidor no Menu'); return false; }
        clicar(sb);
        try{
            for(let i=0;i<20&&!document.querySelector('.srv-it[data-srv]');i++)await espera(150);
            const itens=[...document.querySelectorAll('.srv-it[data-srv]')].filter(b=>api.nome(+b.dataset.srv)===g.serv);
            const item=itens[0];
            if(itens.length!==1||!visivel(item)||item.disabled||item.classList.contains('atual')||!ok()){
                log('Grupo · servidor indisponível, mantive a situação atual');return false;
            }
            const k=+item.dataset.srv;
            clicar(item);await espera(180);
            const selecionado=()=>item.isConnected&&item.classList.contains('sel')&&api.nome(k)===g.serv;
            const entrar=document.querySelector('.srv-win .srv-entrar');
            if(!ok()||!selecionado()||!visivel(entrar)||entrar.disabled)return false;
            clicar(entrar);await espera(200);
            const sim=document.querySelector('#srvConf .srv-sim');
            if(!ok()||!selecionado()||!visivel(sim)||txt(sim)!=='Trocar'||txt(document.querySelector('#srvConf .srv-h'))!=='Trocar de servidor')return false;
            g.antesDeConfirmar?.();
            localStorage.setItem('vtUpTrocaSrv',String(Date.now()));
            log('Grupo · trocando para '+g.serv+' · vou conferir novamente as vagas de '+g.lider);
            clicar(sim);pausaAuto=true;
            try{
                for(let i=0;i<24;i++){
                    await espera(400);
                    if(!emUp())return true;
                    if(+api.atual()===k&&(g.antesDeConfirmar||semGrupo())){
                        revisao.id=null;log('Grupo · '+g.serv+' confirmado');return true;
                    }
                }
                log('Grupo · troca ainda não confirmada, sem novo pedido nesta rodada');
            }finally{pausaAuto=false;}
            return true;
        }finally{if(emUp())fecharServidores();}
    }
    // v0.14: fecha a confirmação "Trocar de servidor" e a lista "Escolha o servidor" se ficaram abertas
    function fecharServidores() {
        const nao = document.querySelector('#srvConf .srv-nao');
        if (visivel(nao)) clicar(nao);
        const x = document.querySelector('.srv-win .srv-x');
        if (visivel(x)) clicar(x);
    }
    // ===================== LAÇO PRINCIPAL =====================
    let ocupado = false;            // true enquanto faz algo demorado (teleporte, loja, pontos)
    let pausaAuto = false;          // true enquanto o bot anda/teleporta (aí o Automático fica desligado de propósito)
    let ultimoXp = '', ultimoXpEm = Date.now(), ultimoNivel = 0;
    async function tarefasPocoes() {
        // 3.43.17: durante a luta com chefe (progressão ou chefe de mapa) só espera; o Automático e a cura seguem.
        if (naArenaChefe() || naLutaPainel()) { ultimoXpEm = Date.now(); return; }
        // Farm automático por falta de ouro: mapa e meta próprios, independente da função Farmar poções.
        let forcado = RT.farmPocoesForcado?.();
        // 3.43.17: se o mapa do nível está preso a um chefe de progressão, derrota o primeiro chefe pendente da cadeia.
        if (forcado) {
            const nv = nivel(), alvoNivel = nv > 0 ? mapaAlvo(nv) : null, indice = alvoNivel ? MAPAS.indexOf(alvoNivel) : -1;
            for (let i = 1; i <= indice; i++) {
                const m = MAPAS[i], e = acesso(m);
                if (!e || e.ok !== false || !exigeChefe(e)) continue;
                const ant = MAPAS[i - 1];
                if (chefeFeito(ant) === true) continue;
                if (pode('chefe-farm:' + ant[0], 60000)) {
                    try { await enfrentarChefe(ant); } catch (err) { fecharMundo(); log('Chefe · ' + err.message); }
                }
                return;
            }
        }
        // 3.43.14: quando o nível passa da faixa do mapa forçado, o farm sobe para o mapa do nível atual.
        // 3.43.16: só escolhe um mapa já liberado; mapa preso a chefe de progressão fica para o Upar normal.
        if (forcado) {
            const nv = nivel(), melhor = nv > 0 ? mapaFarmDoNivel(nv) : null;
            if (melhor && melhor[0] !== forcado.mapa && RT.atualizarFarmPocoesMapa?.(melhor[0], melhor[1])) forcado = RT.farmPocoesForcado?.();
        }
        if (!forcado && !RT.core.cfg.farmarPocoes) { RT.concluirFarmPocoes('Farm de poções desligado; retomando a atividade anterior.'); return; }
        const meta = forcado?.alvo || POCAO_ALVO;
        const quantidades = POCOES.map(([, , sel]) => qtdBarra(sel));
        if (quantidades.every(q => q >= meta)) {
            status(`${meta} poções de cada tipo; retomando a atividade`);
            RT.concluirFarmPocoes(`Farm de poções concluído: ${meta} de vida, mana e resistência. Retomando a atividade anterior.`);
            return;
        }
        const alvo = MAPAS.find(m => m[0] === (forcado?.mapa || RT.core.cfg.farmPocoesMapa));
        if (!alvo || nivel() < alvo[2]) {
            RT.concluirFarmPocoes();
            RT.pausar('Escolha um mapa de farm de poções liberado para o seu nível.');
            return;
        }
        const atual = quantidades.map(q => isNaN(q) ? '?' : q).join(' / ');
        status(`farmando poções em ${alvo[1]} · ${atual}/${meta}`);
        if (!mapaAtual().includes(alvo[1])) {
            if (pode('teleporte-pocoes', 10000)) await irParaMapa(alvo);
            return;
        }
        const salvo = RT.core.cfg.farmPocoesSpot;
        if (salvo?.mapa === alvo[0] && Number.isFinite(salvo.x) && Number.isFinite(salvo.y)) {
            const pos = posicao();
            if (!pos || Math.hypot(pos[0] - salvo.x, pos[1] - salvo.y) > 3) {
                if (pode('spot-pocoes-salvo', 10000)) await irAteCoordenada(salvo.x, salvo.y);
                return;
            }
            ultimoXpEm = Date.now();
            status(`farmando poções no spot salvo ${salvo.x},${salvo.y} · ${atual}/${meta}`);
            return;
        }
        if (pode('spot-pocoes', 5000)) await cuidarDoSpot();
    }
    async function tarefasMapa() {
        if (cuidarBauChefeMapa()) return;
        if (naArenaChefe()) return;
        if (RT.limiteMapaAtingido()) { RT.pausar('Limite diário de chefes de mapa atingido; reinicia à meia-noite de Brasília.'); return; }
        const alvo = RT.selecionarMapa(MAPAS, nivel());
        if (!alvo) { status('aguardando nível ou mapa liberado para o chefe escolhido'); return; }
        status('chefe de ' + alvo[1]);
        if (pode('chefe-mapa', 15000)) await enfrentarChefe(alvo);
    }
    async function tarefasIntegradas() {
        // 3.43.35: no nível máximo do Tier o jogo para de dar XP; evolui sozinho (Menu → Evolução).
        // Fica aqui (com ocupado=true) para o laço do Upar não fechar o menu no meio do caminho.
        if (!naLutaPainel() && RT.core?.evoluirTierSeNecessario && await RT.core.evoluirTierSeNecessario()) return;
        if (RT?.atividadeAtual() === 'pocoes') {
            if (RT.modoBase?.() === 'upar' && globalThis.ARCCompletoFarm?.podeDistribuir(RT) && !naArenaChefe() && pode('hab', 30000) && await distribuirHabilidades()) return;
            // 3.43.15: Upar e Chefes + Upar também entregam missões e conquistas durante o farm de poções.
            const base = RT.modoBase?.();
            if (!naArenaChefe() && (base === 'upar' || base === 'chefesXP')) {
                if (pode('missoes', 120000)) { try { if (await entregarMissoes()) return; } catch (e) { log('missões: ' + e.message); } }
                if (pode('conquistas', 1800000)) { try { if (await resgatarConquistas()) return; } catch (e) { log('conquistas: ' + e.message); } }
            }
            return tarefasPocoes();
        }
        if (naLutaPainel()) {
            ultimoXpEm = Date.now();
            if (RT?.atividadeAtual() === 'mapa' && cuidarBauChefeMapa()) return;
            await cuidarDoChefePainel();
            return;
        }
        if (RT?.atividadeAtual() === 'mapa') return tarefasMapa();
        if (!emUp()) return;
        // coisas demoradas, uma de cada vez
        const nv = nivel();
        // 3.43.78: na cidade em Upar, garante a saída para o mapa acessível mesmo se a rotina retornar cedo.
        if(naCidade()&&RT?.atividadeAtual()==='upar'&&nv&&pode('sair-praca',15000)){
            await mapaFallbackFarm(nv,mapaAlvoPtFixa(nv)||mapaAlvo(nv));
            if(!naCidade()) return;
        }
        if (nv && nv !== ultimoNivel) {
            if (ultimoNivel && nv > ultimoNivel) { log('subiu para o Nv ' + nv); if (nv % 10 === 0) avisar('ARC ' + perfil().nome + ': Nv ' + nv, 'Subiu para o nível ' + nv + ' em ' + mapaAtual()); }
            if (ultimoNivel && nv > ultimoNivel) { rel.niveis.push({ nv, hora: Date.now() }); if (rel.niveis.length > 400) rel.niveis.shift(); salvarRel(); }
            ultimoNivel = nv;
        }
        if(await rotinaCampo(nv)){
            // 3.43.77: rede de segurança: se a rotina retornou mas continuamos na Praça, força a saída
            // para o mapa acessível mais alto em vez de ficar parado na cidade.
            if(naCidade()&&emUp()&&!pausaAuto&&pode('sair-praca',20000)){
                await mapaFallbackFarm(nv,mapaAlvoPtFixa(nv)||mapaAlvo(nv));
            }
            return;
        }
        const m = mapaAtual();
        if (m && !/^Arena|Praça/.test(m) && rel.mapas[rel.mapas.length - 1] !== m) { rel.mapas.push(m); if (rel.mapas.length > 400) rel.mapas.shift(); salvarRel(); }
        if (globalThis.ARCCompletoFarm?.podeDistribuir(RT) && !naArenaChefe() && pode('hab', 30000) && await distribuirHabilidades()) return;
        if (!RT && pode('equip', 300000)) { await equiparMelhores(); }
        if (cfg.ovos && !naArenaChefe() && pode('ovos', 300000)) { await cuidarDosOvos(); }
        if (!RT && !naArenaChefe() && pode('barra', 300000)) { try { if (await arrumarBarra()) return; } catch (e) { log('barra: ' + e.message); } }
        if (!naArenaChefe() && pode('missoes', 120000)) { try { if (await entregarMissoes()) return; } catch (e) { log('missões: ' + e.message); } }
        // 3.43.15: conquistas só no Upar e no Chefes + Upar.
        if (!naArenaChefe() && (RT?.modoBase?.() === 'upar' || RT?.modoBase?.() === 'chefesXP') && pode('conquistas', 1800000)) { try { if (await resgatarConquistas()) return; } catch (e) { log('conquistas: ' + e.message); } }
        if (pode('cacada', 60000)) { try { if (await cuidarDaCacada()) return; } catch (e) { if (pode('log-cac-erro', 600000)) log('Caçada: ' + e.message); } }
        if (naArenaChefe()) return;                          // lutando com chefe: não sai
        if (cfg.comprarPocoes && pode('pocoes', 12000)) { if (await reporPocoes()) return; }
        if (pode('spot', 5000)) { try { await cuidarDoSpot(); } catch (e) { log('spot: ' + e.message); } }
    }
    async function tarefas() {
        if (RT) return tarefasIntegradas();
        if (naLutaPainel()) { ultimoXpEm = Date.now(); await cuidarDoChefePainel(); return; }   // v0.12
        // coisas demoradas, uma de cada vez
        const nv = nivel();
        if (nv && nv !== ultimoNivel) {
            if (ultimoNivel && nv > ultimoNivel) { log('subiu para o Nv ' + nv); if (nv % 10 === 0) avisar('ARC ' + perfil().nome + ': Nv ' + nv, 'Subiu para o nível ' + nv + ' em ' + mapaAtual()); }
            if (ultimoNivel && nv > ultimoNivel) { rel.niveis.push({ nv, hora: Date.now() }); if (rel.niveis.length > 400) rel.niveis.shift(); salvarRel(); }
            ultimoNivel = nv;
        }
        if(await rotinaCampo(nv))return;
        const m = mapaAtual();
        if (m && !/^Arena|Praça/.test(m) && rel.mapas[rel.mapas.length - 1] !== m) { rel.mapas.push(m); if (rel.mapas.length > 400) rel.mapas.shift(); salvarRel(); }
        if (pode('janelas-soltas', 30000)) fecharJanelasSoltas();      // v0.19
        if (lerStatus().pontos > 0) { await distribuirAtributos(); return; }
        if (pode('hab', 15000)) { if (await distribuirHabilidades()) return; }
        if (pode('equip', 300000)) { await equiparMelhores(); }
        if (cfg.ovos && !naArenaChefe() && pode('ovos', 300000)) { await cuidarDosOvos(); }
        if (!naArenaChefe() && pode('barra', 300000)) { try { if (await arrumarBarra()) return; } catch (e) { log('barra: ' + e.message); } }
        if (!naArenaChefe() && pode('missoes', 120000)) { try { if (await entregarMissoes()) return; } catch (e) { log('missões: ' + e.message); } }
        if (!naArenaChefe() && pode('conquistas', 1800000)) { try { if (await resgatarConquistas()) return; } catch (e) { log('conquistas: ' + e.message); } }
        if (pode('cacada', 60000)) { try { if (await cuidarDaCacada()) return; } catch (e) { if (pode('log-cac-erro', 600000)) log('Caçada: ' + e.message); } }
        if (naArenaChefe()) return;                          // lutando com chefe: não sai
        if (cfg.comprarPocoes && pode('pocoes', 12000)) { if (await reporPocoes()) return; }
        if (pode('spot', 5000)) { try { await cuidarDoSpot(); } catch (e) { log('spot: ' + e.message); } }
    }
    let coletandoRara=false;
    async function tick() {
        if (!cfg.ligado || ocupado) return;
        const cicloGeracao = geracaoCampo;
        if (RT && !RT.prepararModo()) return;
        try{observarQueda();}catch(e){if(pode('erro-pk',60000))log('Combate · '+e.message);}
        if (RT?.atividadeAtual()==='upar' && RT.motores.mineracao?.raras && !pausaAuto && !naArenaChefe() && !naLutaPainel()) {
            if(!coletandoRara && RT.core?.manterOndasNaColeta?.())return;
            const raras=RT.motores.mineracao.raras;
            try {
                coletandoRara=raras.tentar(mapaAtual(),pctBarra('.rpv-hp'),()=>{
                    if(!autoLigado())return false;
                    clicar(botaoAuto());return true;
                });
                if(coletandoRara){ultimoXpEm=Date.now();return;}
            } catch(e){coletandoRara=false;raras.parar();if(pode('erro-min',60000))log('Mineração · '+e.message);}
        } else coletandoRara=false;
        // 3.43.18: janela esquecida aberta (Mapa do Mundo, Ranking, menu, ficha...) bloqueia os cliques: fecha antes de seguir.
        if (!pausaAuto && !naArenaChefe() && !naLutaPainel() && pode('janelas-presas', 3000) && fecharJanelasPresas()) return;
        if (RT && !naArenaChefe() && (RT.atividadeAtual() === 'pocoes'
            ? RT.core.checarServicos?.() : RT.manutencao())) return;
        try {
            confirmarDialogo(false);                         // cancela "Ir para ...?" que não foi o bot que pediu
            if (pode('chat', 2000)) lerChat();
            // 3.43.66: chefe de mapa em Upar ou Chefes + Upar (não confundir com chefe mundial no Chefes + Upar).
            const arenaMapa = RT?.atividadeAtual() === 'upar'
                ? (naArenaChefe() || ultimoChefeMapa)
                : (RT?.atividadeAtual() === 'chefesXP' && (chefeProgressaoMisto || ultimoChefeMapa));
            if (arenaMapa && cuidarBauChefeMapa()) return;
            if (pode('convite', 3000)) aceitarConvite();
            if (pode('janelas', 1500) && janelasDoJogo()) return;
            if (!pausaAuto && pode('srv-solta', 5000) && (visivel(document.getElementById('srvConf')) || visivel(document.querySelector('.srv-win')))) {
                fecharServidores(); log('fechei a janela de servidor que ficou aberta'); return;   // v0.14
            }
            usarPocoes();
            if (pode('tarefas', 2000)) {
                const dono = {geracao:geracaoCampo}; tarefaCampo = dono;
                ocupado = true;
                try { await tarefas(); } finally { ocupado = false; if(tarefaCampo===dono)tarefaCampo=null; }
            }
            if (cicloGeracao !== geracaoCampo || !cfg.ligado) return;
            if (RT?.atividadeAtual() === 'mapa' && cuidarBauChefeMapa()) return;
            if (RT?.atividadeAtual() === 'mapa' && !naArenaChefe()) return;
            if (!cfg.ligado) return;
            // caça
            const xp = xpTexto();
            if (xp !== ultimoXp) { ultimoXp = xp; ultimoXpEm = Date.now(); }
            if (naArenaChefe()) ultimoXpEm = Date.now();     // no chefe, não sai andando
            if (pctBarra('.rpv-hp') < 95) ultimoXpEm = Math.max(ultimoXpEm, Date.now() - SEM_XP_MS + 5000);  // apanhando: fica e luta
            if (Date.now() - ultimoXpEm > SEM_XP_MS) {
                // sem XP há um tempo: se tem lista de spots, vai pro próximo; senão anda um pouco
                status('procurando monstros…');
                if (spot.lista.length) {
                    // 3.43.70: sem XP, troca para o próximo spot (ou menos disputado) em vez de ficar preso.
                    const alt = alternativaSpot(spot.i);
                    if (alt >= 0) { spot.i = alt; spot.desde = 0; spot.enviado = ''; if (pode('sem-xp', 60000)) log('sem XP no spot; trocando de spot'); }
                }
                else andarAleatorio();
                ultimoXpEm = Date.now() - SEM_XP_MS + 3500;     // dá 3,5s andando antes de ligar o auto
                return;
            }
            ligarAuto();
            usarHabilidades();
            status('caçando em ' + mapaAtual() + ' · Nv ' + nivel());
        } catch (e) {
            if (e.name === 'ArcPausa') return;
            status('erro: ' + e.message);
            console.error('[ARC upar]', e);
        }
    }
    setInterval(tick, TICK_MS);

    // v0.3.1: VIGIA RÁPIDO — roda sempre, mesmo enquanto o bot faz outra coisa (abrir janela, loja...).
    // Toma poção e religa o Automático se ele desligou sozinho (o jogo desliga ao clicar no chão, ao
    // trocar de mapa etc.). Só não religa enquanto o próprio bot está andando/teleportando.
    function vigiaRapido() {
        if(coletandoRara)return;
        if (!cfg.ligado || (RT?.atividadeAtual() === 'mapa' && !naArenaChefe())) return;
        try {
            usarPocoes();
            // v0.9: habilidades rodam aqui também, sem depender do loop principal (que fica ocupado com janelas)
            // 3.43.42: antes bastava o elemento existir no DOM (mesmo oculto) para pular as habilidades,
            // deixando-as só no laço de 300 ms do Upar — a skill saía bem depois do fim da recarga.
            if (!pausaAuto && !['#rhbOverlay', '#lvmOv', '#rmpOverlay'].some(s => visivel(document.querySelector(s))) &&
                Date.now() - ultimoXpEm < SEM_XP_MS) usarHabilidades();
            if (!pausaAuto && !RT?.perseguicaoChefes?.aproximando() && !naCidade() && !autoLigado() && pode('auto-vigia', 1500)) {
                clicar(botaoAuto());
                if (pode('log-auto', 60000)) log('o Automático tinha desligado; liguei de novo');
            } else if (!pausaAuto && naCidade() && autoLigado() && pode('auto-cidade', 2000)) {
                clicar(botaoAuto());   // 3.43.20: na Praça o Automático fica desligado (sem bater nos bonecos de treino)
            }
        } catch (e) {}
    }
    setInterval(vigiaRapido, RT ? 100 : 500);
    // Os formatadores também são usados pelas tarefas, mesmo sem o painel antigo.
    const fmt = (n) => Number(n || 0).toLocaleString('pt-BR');
    // O modo misto autoriza o mesmo motor de Upar enquanto os favoritos estão indisponíveis.
    // Revogar a autorização invalida os awaits e cliques de uma tarefa de campo antiga.
    function criarEsperaChefes(motor) {
        let livre = null;
        const permitido = () => !!livre && RT.canAct(['chefesXP', 'evento']) &&
            (!ocupado || !tarefaCampo || tarefaCampo.geracao === geracaoCampo) && livre();
        function interromper() {
            if (!livre) return;
            livre = null; geracaoCampo++;
            if (tarefaCampo?.mapaAberto) {
                const box = document.getElementById('cfmBox');
                if (visivel(box) && /Ir para/i.test(txt(box)) && tarefaCampo.destino && txt(box).includes(tarefaCampo.destino))
                    acionar(Array.from(box.querySelectorAll('button')).find(b => /Cancelar|Não/i.test(txt(b))));
                fecharMundo(acionar);
            }
            pausaAuto = false;
            if (!naArenaChefe() && autoLigado()) acionar(botaoAuto());
        }
        return { ...motor, permitido, interromper,
            async aguardar(valido) { livre = valido; if (permitido()) await tick(); },
            navegando: () => !!livre && ocupado,
            emChefeMapa: emChefeProgressaoMisto,
            parar() { interromper(); motor.parar(); },
        };
    }
    if (RT) {
        const motor = {
            mapas: MAPAS, nivel, follow, emEncontro: naArenaChefe,
            diagnostico() {
                const a = spot.lista[spot.i];
                const leitura = listaRecente() ? 'leitura há ' + Math.floor((Date.now()-outros.em)/1000) + ' s' : 'sem dados recentes de jogadores';
                if(spot.salvo&&a)return 'Spot salvo ' + a.x + ',' + a.y + ' · permanência fixa';
                if (!a || spot.mapa !== mapaAtual()) return 'Procurando spot · ' + leitura;
                const perto = listaRecente() ? jogadoresPerto(a.x,a.y).length : null;
                return 'Alvo ' + a.x + ',' + a.y + ' · ' + a.n + ' mobs' + (perto === null ? '' : ' · ' + perto + ' perto') + ' · ' + leitura;
            },
            resumo: () => RT?.atividadeAtual() === 'pocoes'
                ? POCOES.map(([, , sel]) => qtdBarra(sel)).map(q => isNaN(q) ? '?' : q).join(' / ') + ' / 500 poções'
                : 'Nv ' + nivel() + ' · ' + mapaAtual(),
            emBau: () => bauChefeAberto,
            parar() { coletandoRara=false; RT.motores.mineracao?.raras?.parar(); pausaAuto = false; if (autoLigado()) VTAHK.clique(botaoAuto()); },
        };
        campoMisto = criarEsperaChefes(motor);
        RT.registrar('chefesXP', campoMisto); RT.registrar('evento', campoMisto);
        RT.registrar('upar', motor); RT.registrar('mapa', motor); RT.registrar('pocoes', motor);
        return;
    }

    // ===================== PAINEL (v0.4) =====================
    const css = document.createElement('style');
    css.textContent = `
      #arcup{position:fixed;right:10px;bottom:10px;z-index:2147483647;width:300px;font:12px/1.45 'Segoe UI',Arial,sans-serif;color:#e4f2dc;
        background:linear-gradient(180deg,rgba(24,38,26,.96),rgba(12,20,14,.96));border:1px solid #5f9e4c;border-radius:12px;
        box-shadow:0 6px 22px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.06);overflow:hidden}
      #arcup .cab{display:flex;align-items:center;gap:6px;padding:8px 10px;background:rgba(95,158,76,.18);border-bottom:1px solid rgba(95,158,76,.35);cursor:move;user-select:none}
      #arcup .tit{font-weight:700;color:#a8e08f;letter-spacing:.2px}
      #arcup .ver{font-size:10px;opacity:.55;margin-left:2px}
      #arcup .bt{cursor:pointer;border:0;border-radius:7px;padding:4px 8px;font:600 11px/1 'Segoe UI',Arial;background:rgba(255,255,255,.1);color:#e4f2dc}
      #arcup .bt:hover{background:rgba(255,255,255,.2)}
      #arcup .liga{margin-left:auto;padding:5px 10px;color:#fff}
      #arcup .on{background:#3f9b4c}#arcup .off{background:#8a2f2f}
      #arcup .corpo{padding:8px 10px}
      #arcup .st{font-weight:600;margin-bottom:6px;color:#fff}
      #arcup .cards{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:6px}
      #arcup .card{background:rgba(255,255,255,.06);border-radius:8px;padding:5px 6px;text-align:center}
      #arcup .card b{display:block;font-size:14px;color:#c9f0b6}
      #arcup .card span{font-size:10px;opacity:.65}
      #arcup .lin{display:flex;justify-content:space-between;gap:6px;font-size:11px;padding:2px 0;border-bottom:1px dashed rgba(255,255,255,.07)}
      #arcup .lin i{font-style:normal;opacity:.6}
      #arcup .log{margin-top:6px;font-size:10.5px;opacity:.7;max-height:84px;overflow:auto}
      #arcup .rel{display:none;padding:8px 10px;border-top:1px solid rgba(95,158,76,.3);background:rgba(0,0,0,.18);max-height:300px;overflow:auto}
      #arcup .rel h4{margin:6px 0 4px;font-size:11px;color:#a8e08f;text-transform:uppercase;letter-spacing:.5px}
      #arcup table{width:100%;border-collapse:collapse;font-size:11px}#arcup td{padding:2px 3px;border-bottom:1px solid rgba(255,255,255,.06)}
      #arcup.min .corpo,#arcup.min .rel{display:none}`;
    document.head.appendChild(css);
    const painel = document.createElement('div');
    painel.id = 'arcup';
    painel.innerHTML =
        '<div class="cab"><span class="tit">🏹 Bot de Upar</span><span class="ver">v' + VERSAO + '</span>' +
        '<button class="bt liga" id="arcup-liga"></button>' +
        '<button class="bt" id="arcup-rel" title="Relatório">📊</button>' +
        '<button class="bt" id="arcup-cfg" title="Ajustes">⚙</button>' +
        '<button class="bt" id="arcup-min" title="Minimizar">–</button></div>' +
        '<div class="corpo"><div class="st" id="arcup-st"></div>' +
        '<div class="cards"><div class="card"><b id="c-nv">–</b><span>nível</span></div>' +
        '<div class="card"><b id="c-xph">–</b><span>níveis/hora</span></div>' +
        '<div class="card"><b id="c-ouro">–</b><span>ouro</span></div></div>' +
        '<div class="lin"><i>Mapa</i><span id="l-mapa">–</span></div>' +
        '<div class="lin"><i>Spot</i><span id="l-spot">–</span></div>' +
        '<div class="lin"><i>Grupo</i><span id="l-grupo">–</span></div>' +
        '<div class="lin"><i>Caçada</i><span id="l-cacada">–</span></div>' +
        '<div class="lin"><i>Ovos</i><span id="l-ovos">–</span></div>' +
        '<div class="lin"><i>Poções</i><span id="l-pot">–</span></div>' +
        '<div class="log" id="arcup-log"></div></div>' +
        '<div class="rel" id="arcup-relbox"></div>';
    document.body.appendChild(painel);
    const $ = (id) => painel.querySelector('#' + id);
    const elLiga = $('arcup-liga'), elSt = $('arcup-st'), elLog = $('arcup-log'), elRel = $('arcup-relbox');
    function status(m) { if (RT) { RT.status(m); return; } elSt.textContent = m; }
    const linhas = [];
    function log(m) {
        if (RT) { RT.log(m); return; }
        const h = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        linhas.unshift(h + ' · ' + m); linhas.length = Math.min(linhas.length, 30);
        elLog.innerHTML = linhas.map((l) => '<div>' + l.replace(/[<>&]/g, '') + '</div>').join('');
        console.log('[ARC upar]', m);
    }
    const horasSessao = () => Math.max(1 / 60, (Date.now() - rel.inicio) / 3600000);
    const hhmm = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    function desenharRelatorio() {
        const h = horasSessao(), nv = nivel();
        const subiu = Math.max(0, nv - (rel.nv0 || nv));
        const ult = rel.niveis.slice(-10).reverse().map((x) => `<tr><td>Nv ${x.nv}</td><td style="text-align:right">${hhmm(x.hora)}</td></tr>`).join('');
        const chefes = rel.chefes.slice(-8).reverse().map((c) => `<tr><td>${c.nome}</td><td style="text-align:right">${hhmm(c.hora)}</td></tr>`).join('');
        elRel.innerHTML =
            `<h4>Sessão</h4>` +
            `<div class="lin"><i>Desde</i><span>${hhmm(rel.inicio)} (${Math.round(h * 60)} min)</span></div>` +
            `<div class="lin"><i>Níveis</i><span>Nv ${rel.nv0} → ${nv} (+${subiu})</span></div>` +
            `<div class="lin"><i>Ritmo</i><span>${(subiu / h).toFixed(1)} nível/hora</span></div>` +
            `<div class="lin"><i>Ouro</i><span>${fmt(rel.ouro0)} → ${fmt(ouro())}</span></div>` +
            `<div class="lin"><i>Chefes de mapa</i><span>${rel.chefes.length}</span></div>` +
            `<div class="lin"><i>Pedidos de grupo</i><span>${rel.grupos}</span></div>` +
            `<div class="lin"><i>Missões entregues</i><span>${rel.missoes || 0}</span></div>` +
            `<div class="lin"><i>Mapas</i><span style="text-align:right">${rel.mapas.slice(-4).join(' → ') || '–'}</span></div>` +
            (ult ? `<h4>Últimos níveis</h4><table>${ult}</table>` : '') +
            (chefes ? `<h4>Chefes vencidos</h4><table>${chefes}</table>` : '') +
            `<div style="margin-top:8px"><button class="bt" id="arcup-zerar">zerar relatório</button></div>`;
        elRel.querySelector('#arcup-zerar').onclick = () => { if (confirm('Zerar o relatório?')) { rel = relNovo(); salvarRel(); desenharRelatorio(); } };
    }
    let ritmo = { t: 0, xp: 0 };
    function atualizar() {
        elLiga.textContent = cfg.ligado ? 'LIGADO' : 'DESLIGADO';
        elLiga.className = 'bt liga ' + (cfg.ligado ? 'on' : 'off');
        if (!cfg.ligado) status('parado — F9 ou o botão liga');
        const nv = nivel();
        $('c-nv').textContent = nv || '–';
        // v0.17: ritmo medido só enquanto o bot está ligado nesta página (antes contava desde o início do
        // relatório, incluindo o tempo com o PC desligado, e mostrava bem menos do que o real)
        if (cfg.ligado && !ritmo.t) ritmo = { t: Date.now(), xp: xpTotal() };
        if (!cfg.ligado) ritmo = { t: 0, xp: 0 };
        const minRitmo = (Date.now() - ritmo.t) / 60000;
        $('c-xph').textContent = ritmo.t && minRitmo >= 3 ? ((xpTotal() - ritmo.xp) / 100 / (minRitmo / 60)).toFixed(1) : '…';
        $('c-ouro').textContent = fmt(ouro());
        $('l-mapa').textContent = mapaAtual() || '–';
        const a = spot.lista[spot.i];
        $('l-spot').textContent = a ? (spot.salvo?`${a.x},${a.y} · spot salvo`:`${a.x},${a.y} · ${a.n} monstros (${spot.i + 1}/${spot.lista.length})`) : '–';
        const gb = document.querySelector('.rgp-box');
        $('l-grupo').textContent = (!cfg.grupo ? 'desligado' : semGrupo() ? 'procurando…' : (txt(gb).match(/\d\/6/) || ['no grupo'])[0]) + ' · servidor ' + (servidorAtual() || '–');
        { const c = lerCacada(); $('l-cacada').textContent = !cfg.cacada ? 'desligada' : c.chefe ? 'luta de chefe' : c.ativa ? `${c.dif} · onda ${c.onda}` : (cacadaLiberaNv && nivel() < cacadaLiberaNv ? `libera no Nv ${cacadaLiberaNv}` : 'parada'); }
        $('l-ovos').textContent = !cfg.ovos ? 'desligado' : ovosInfo.em ? `${isNaN(ovosInfo.estoque) ? '?' : ovosInfo.estoque} na mochila${ovosInfo.chocando ? ' · chocando ' + ovosInfo.chocando : ''}` : 'confere em até 5 min';
        $('l-pot').textContent = ['.rcb-pot.rcb-hp', '.rcb-pot.rcb-mp', '.rcb-pot.rcb-stp'].map((sel) => { const q = qtdBarra(sel); return isNaN(q) ? '–' : q; }).join(' / ') + '  (vida/mana/resist.)';
        if (elRel.style.display === 'block') desenharRelatorio();
    }
    function alternar() { cfg.ligado = !cfg.ligado; salvar(); atualizar(); if (cfg.ligado) { ultimoXpEm = Date.now(); log('ligado'); } }
    elLiga.addEventListener('click', alternar);
    $('arcup-rel').addEventListener('click', () => { const ab = elRel.style.display !== 'block'; elRel.style.display = ab ? 'block' : 'none'; if (ab) desenharRelatorio(); });
    $('arcup-min').addEventListener('click', () => painel.classList.toggle('min'));
    $('arcup-cfg').addEventListener('click', () => {
        const n = (m, a) => { const v = parseInt(prompt(m, a), 10); return isNaN(v) ? a : Math.max(0, Math.min(100, v)); };
        cfg.hp = n('Poção de VIDA abaixo de quantos %?', cfg.hp);
        cfg.mp = n('Poção de MANA abaixo de quantos %?', cfg.mp);
        cfg.res = n('Poção de RESISTÊNCIA abaixo de quantos %?', cfg.res);
        cfg.grupo = confirm('Procurar grupo sozinho (mesmo mapa)?\nOK = sim · Cancelar = não');
        cfg.buscarPartyMelhor = cfg.grupo && confirm('Trocar automaticamente para uma party melhor quando já estiver em grupo?\nCancelar = manter a party atual.');
        cfg.ptFixa = cfg.grupo && confirm('PT fixa com Caio, VIRUS, 3nvull e Unm4ker?\nOK = grupos somente com esses integrantes e mapa comum pelo menor nível');
        cfg.ovos = confirm('Chocar ovos sozinho a cada 5 min (V → Fox → Chocar)?\nOK = sim · Cancelar = não');
        cfg.combateCampo = confirm('Ativar Modo Combate nos campos a partir do Nv 50? Outros jogadores poderão atacar.');
        cfg.trocarServidor = cfg.grupo && confirm('Pode trocar de SERVIDOR se lá tiver um grupo bem melhor (3+ pessoas)?\nOK = sim · Cancelar = não');
        const t = prompt('Tópico do ntfy (vazio = sem aviso):', cfg.ntfy);
        if (t !== null) cfg.ntfy = t.trim().replace(/^https?:\/\/ntfy\.sh\//i, '');
        salvar(); atualizar();
        if (t !== null && cfg.ntfy) avisar('ARC ' + perfil().nome + ': teste', 'Avisos do Bot de Upar funcionando.');
    });
    // arrastar o painel pelo cabeçalho
    (() => { const cab = painel.querySelector('.cab'); let dx = 0, dy = 0, arr = false;
        cab.addEventListener('mousedown', (e) => { if (e.target.tagName === 'BUTTON') return; arr = true; const r = painel.getBoundingClientRect(); dx = e.clientX - r.left; dy = e.clientY - r.top; });
        document.addEventListener('mousemove', (e) => { if (!arr) return; painel.style.left = (e.clientX - dx) + 'px'; painel.style.top = (e.clientY - dy) + 'px'; painel.style.right = 'auto'; painel.style.bottom = 'auto'; });
        document.addEventListener('mouseup', () => { arr = false; }); })();
    document.addEventListener('keydown', (e) => { if (e.key === 'F9' && e.isTrusted) { e.preventDefault(); alternar(); } }, true);
    setInterval(atualizar, 2000);
    setInterval(salvarRel, 15000);
    atualizar();
})();

globalThis.ARC_DG_MODELOS_EMBUTIDOS = [];
(function (factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else globalThis.ARCDungeonModelo = api;
})(function () {
    'use strict';
    // Modelos de Dungeon: uma partida manual gravada no Aprendizado vira uma rota que o bot repete.
    // O modelo guarda só o trajeto do personagem, paradas, botões do HUD e cliques no campo.
    const FORMATO = 'arc-dg-modelo-v1';
    const CHAVE = 'vtDgModelosV1';
    const PREF = 'vtDgModeloUsar';
    const MAX_PASSOS = 5000;
    const DIST_MIN = 8;           // px mínimos entre amostras antes da simplificação
    const PARADA_MIN = 1500;      // ms parado que viram espera, quando algo mudou no mapa
    const ESPERA_MAX = 8000;
    const texto = (v, n = 80) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
    const num = (v) => Number.isFinite(+v) ? Math.round(+v) : NaN;

    // Chave da dungeon no jogo a partir do nome do mapa (ex.: dungeon_tumba → tumba).
    function chaveDoMapa(mapa, lista = {}) {
        const m = texto(mapa, 60).toLowerCase();
        const chaves = Object.keys(lista || {});
        for (const k of chaves) {
            const info = lista[k] || {};
            if (Object.values(info).some(v => typeof v === 'string' && v.toLowerCase() === m)) return k;
        }
        return chaves.find(k => m === 'dungeon_' + k.toLowerCase()) || chaves.find(k => m.includes(k.toLowerCase()))
            || m.replace(/^dungeon_/, '') || '';
    }

    // Remove pontos intermediários de trechos quase retos (Douglas-Peucker, 12 px).
    // Pontos com ação, espera, troca de andar e extremos são sempre mantidos.
    function simplificar(passos, tolerancia = 12) {
        const fixo = (p) => p.e || p.b || p.c || p.obj;
        const saida = [];
        let trecho = [];
        const fechar = () => {
            if (trecho.length <= 2) { saida.push(...trecho); trecho = []; return; }
            const manter = new Array(trecho.length).fill(false);
            manter[0] = manter[trecho.length - 1] = true;
            const pilha = [[0, trecho.length - 1]];
            while (pilha.length) {
                const [a, b] = pilha.pop();
                const A = trecho[a], B = trecho[b], L = Math.hypot(B.x - A.x, B.y - A.y) || 1;
                let maior = -1, idx = -1;
                for (let i = a + 1; i < b; i++) {
                    // Distância ao segmento, inclusive em retornos A → B → A.
                    const dx = B.x-A.x, dy = B.y-A.y;
                    const u = Math.max(0, Math.min(1, ((trecho[i].x-A.x)*dx+(trecho[i].y-A.y)*dy)/(L*L)));
                    const d = Math.hypot(trecho[i].x-A.x-u*dx, trecho[i].y-A.y-u*dy);
                    if (d > maior) { maior = d; idx = i; }
                }
                // 3.38.0: com dois pontos vizinhos a mais de 400 px (teleporte, morte) não há ponto intermediário: idx fica -1.
                if (idx > a && (maior > tolerancia || Math.hypot(B.x - A.x, B.y - A.y) > 400)) { manter[idx] = true; pilha.push([a, idx], [idx, b]); }
            }
            trecho.forEach((p, i) => { if (manter[i]) saida.push(p); });
            trecho = [];
        };
        for (const p of passos) {
            if (trecho.length && trecho.at(-1).m !== p.m) fechar();
            if (fixo(p)) { trecho.push(p); fechar(); continue; }
            trecho.push(p);
        }
        fechar();
        return saida.filter((p, i) => i === 0 || fixo(p) || p.m !== saida[i - 1].m || p.x !== saida[i - 1].x || p.y !== saida[i - 1].y);
    }
    // Converte a gravação do Aprendizado (arc-dungeon-v1) em modelo.
    function criarModelo(run, { lista = {}, agora = Date.now, versao = '' } = {}) {
        if (!run || run.formato !== 'arc-dungeon-v1' || !Array.isArray(run.rota) || !Array.isArray(run.mapas))
            throw new Error('Arquivo não é uma gravação do Aprendizado de Dungeon.');
        const ehDg = run.mapas.map(m => !!m?.dungeon);
        const nomes = run.mapas.map(m => texto(m?.nome, 60));
        const rota = run.rota.filter(r => Array.isArray(r) && ehDg[r[1]] && Number.isFinite(r[2]) && Number.isFinite(r[3]));
        if (rota.length < 2) throw new Error('A gravação não tem trajeto dentro da Dungeon.');
        const eventos = (Array.isArray(run.eventos) ? run.eventos : []).filter(e => ehDg[e?.mapa]);
        const passos = [];
        const add = (p) => { passos.push(p); };
        let ultimo = null;
        for (let i = 0; i < rota.length; i++) {
            const [ms, mi, x, y] = rota[i];
            const prox = rota[i + 1];
            const parado = prox && prox[1] === mi ? prox[0] - ms : 0;
            const nesta = eventos.filter(e => e.mapa === mi && e.ms >= ms && (!prox || e.ms < prox[0]));
            const acoes = nesta.filter(e => e.tipo === 'botao_hud' || e.tipo === 'clique_canvas');
            const metas = [];
            for (const e of nesta) {
                if (e.tipo !== 'estado') continue;
                for (const [,a] of e.objetosAlterados || []) {
                    if (a?.t === 'alavanca' && a.ativa && a.id != null) metas.push({t:a.t,id:String(a.id)});
                }
                for (const id of e.quebrasFeitas || []) metas.push({t:'quebra',id:String(id)});
            }
            const mudouMapa = parado >= PARADA_MIN && nesta.some(e => e.tipo === 'estado' &&
                Object.keys(e).some(k => /^(portas|objetos|passagens|regras)/.test(k)));
            const longe = !ultimo || ultimo.m !== nomes[mi] || Math.hypot(x - ultimo.x, y - ultimo.y) >= DIST_MIN;
            const fim = i === rota.length - 1 || !prox || prox[1] !== mi;
            if (!(longe || metas.length || acoes.length || mudouMapa || fim)) continue;
            const p = { m: nomes[mi], x: Math.round(x), y: Math.round(y) };
            if (mudouMapa) p.e = Math.min(ESPERA_MAX, Math.round(parado));
            add(p); ultimo = p;
            for (const a of acoes) {
                if (a.tipo === 'botao_hud' && texto(a.acao)) add({ m: p.m, x: p.x, y: p.y, b: texto(a.acao, 60) });
                if (a.tipo === 'clique_canvas' && Number.isFinite(a.u) && Number.isFinite(a.v))
                    add({ m: p.m, x: p.x, y: p.y, c: [Math.round(a.u * 1000) / 1000, Math.round(a.v * 1000) / 1000] });
            }
            for (const obj of metas) add({m:p.m,x:p.x,y:p.y,obj});
        }
        const mapa = nomes[rota[0][1]];
        const info = run.mapas[rota[0][1]] || {};
        passos.splice(0, passos.length, ...simplificar(passos));
        const chave = chaveDoMapa(mapa, lista);
        return validar({
            formato: FORMATO, mapa, chave, nome: texto(lista?.[chave]?.nome || mapa, 60),
            w: num(info.w), h: num(info.h), criadoEm: agora(), duracaoMs: Math.max(0, rota.at(-1)[0] - rota[0][0]),
            versao: texto(versao, 20), passos,
        });
    }

    // Valida e normaliza um modelo vindo de arquivo. Recusa qualquer coisa fora do formato.
    function validar(obj) {
        if (!obj || obj.formato !== FORMATO) throw new Error('Formato de modelo desconhecido.');
        const mapa = texto(obj.mapa, 60), chave = texto(obj.chave, 40).toLowerCase().replace(/[^\w-]/g, '');
        if (!mapa || !chave) throw new Error('Modelo sem mapa ou dungeon.');
        if (!Array.isArray(obj.passos) || obj.passos.length < 2) throw new Error('Modelo sem rota.');
        if (obj.passos.length > MAX_PASSOS) throw new Error('Modelo grande demais.');
        const passos = obj.passos.map((p, i) => {
            const x = num(p?.x), y = num(p?.y), m = texto(p?.m, 60);
            if (!m || !Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x > 50000 || y > 50000)
                throw new Error('Passo ' + (i + 1) + ' inválido.');
            const s = { m, x, y };
            if (Number.isFinite(+p.e) && +p.e > 0) s.e = Math.min(ESPERA_MAX, Math.round(+p.e));
            if (p.b != null && texto(p.b, 60)) s.b = texto(p.b, 60);
            if (Array.isArray(p.c) && p.c.length === 2 && p.c.every(v => Number.isFinite(+v) && +v >= 0 && +v <= 1)) s.c = p.c.map(v => +v);
            if (p.obj) {
                if (!['alavanca','quebra'].includes(p.obj.t) || !texto(p.obj.id,80)) throw new Error('Objetivo inválido.');
                s.obj = {t:p.obj.t,id:texto(p.obj.id,80)};
            }
            return s;
        });
        return { formato: FORMATO, mapa, chave, nome: texto(obj.nome || chave, 60), w: num(obj.w) || 0, h: num(obj.h) || 0,
            criadoEm: num(obj.criadoEm) || 0, duracaoMs: num(obj.duracaoMs) || 0, versao: texto(obj.versao, 20), passos };
    }
    // Aceita um modelo ou uma gravação bruta do Aprendizado.
    function importar(textoJson, opcoes) {
        if (String(textoJson || '').length > 4000000) throw new Error('Arquivo grande demais.');
        let obj; try { obj = JSON.parse(textoJson); } catch (_) { throw new Error('O arquivo não é JSON válido.'); }
        return obj?.formato === 'arc-dungeon-v1' ? criarModelo(obj, opcoes) : validar(obj);
    }

    // Modelos embutidos vêm da pasta modelos-dg/ do repositório (build.py). Os locais têm prioridade.
    function embutidos(lista = globalThis.ARC_DG_MODELOS_EMBUTIDOS) {
        const saida = {};
        for (const m of Array.isArray(lista) ? lista : []) {
            try { const v = validar(m); saida[v.chave] = { ...v, origem: 'embutido' }; } catch (_) {}
        }
        return saida;
    }
    function armazem(storage, base = embutidos()) {
        const ler = () => { try { const v = JSON.parse(storage.getItem(CHAVE) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (_) { return {}; } };
        const todos = () => {
            const v = { ...base };
            for (const [k, m] of Object.entries(ler())) v[k] = { ...m, origem: 'local' };
            return v;
        };
        return {
            listar: () => Object.values(todos()),
            obter: (chave) => todos()[chave] || null,
            embutido: (chave) => base[chave] || null,
            porMapa: (mapa) => Object.values(todos()).find(m => m.mapa === mapa) || null,
            salvar(modelo) { const v = ler(); v[modelo.chave] = validar(modelo); storage.setItem(CHAVE, JSON.stringify(v)); return v[modelo.chave]; },
            // Apaga só a cópia local. Um modelo embutido continua disponível até outro substituí-lo.
            apagar(chave) { const v = ler(); delete v[chave]; storage.setItem(CHAVE, JSON.stringify(v)); },
            usar: () => storage.getItem(PREF) !== '0',
            definirUso: (on) => storage.setItem(PREF, on ? '1' : '0'),
        };
    }
    function exportar(modelo) { return JSON.stringify(validar(modelo), null, 1); }

    // Segue a rota do modelo. Devolve 'andando', 'acao', 'esperando', 'mapa', 'fim' ou 'falhou'.
    // As lutas ficam com o bot de Dungeon: ele só chama passo() quando não há monstro perto.
    // 3.31.0: parado 5 s longe do ponto devolve 'travado'. O bot de Dungeon passa a vez ao automático,
    // que resolve o obstáculo (quebrável, alavanca, estátua), e depois chama ressincronizar().
    const TRAVADO_MS = 5000;
    function criarReprodutor(modelo, agora = Date.now) {
        const passos = modelo.passos;
        let i = 0, desde = agora(), falhas = 0, esperaAte = 0, feito = false, ultimaPos = null, movidoEm = agora();
        function avancar() { i++; falhas = 0; desde = agora(); esperaAte = 0; feito = false; movidoEm = agora(); }
        // Depois do apoio, retoma no ponto mais próximo do personagem, mas nunca passa por cima de um
        // objetivo ainda não confirmado (alavanca, quebrável) nem de um botão/clique ainda não feito:
        // cruzar um trecho futuro não prova que o objetivo atual foi cumprido.
        function ressincronizar(C, confirmado) {
            desde = movidoEm = agora(); ultimaPos = null;
            if (!C || i >= passos.length) return i;
            const atual = passos[i];
            if ((atual.b || atual.c) && !feito) return i;
            let melhor = i, menor = Infinity;
            for (let j = i; j < passos.length; j++) {
                const p = passos[j];
                if (p.m !== C.M.nome) break;
                const pendente = p.obj ? !confirmado?.(p.obj) : false;
                const d = Math.hypot(p.x - C.px, p.y - C.py);
                if (d < menor) { menor = d; melhor = j; }
                if (pendente || (j > i && (p.b || p.c))) break;
            }
            if (melhor !== i) { i = melhor; falhas = 0; esperaAte = 0; feito = false; }
            return i;
        }
        async function passo(C, api) {
            if (i >= passos.length) return 'fim';
            let p = passos[i];
            if (p.m !== C.M.nome) {
                api.segura([]);
                return agora()-desde >= 8000 ? 'travado' : 'mapa';
            }
            if (p.obj) {
                api.segura([]);
                if (!api.confirmado?.(p.obj)) return 'objetivo';
                avancar(); return i >= passos.length ? 'fim' : 'andando';
            }
            const dist = Math.hypot(p.x - C.px, p.y - C.py);
            if (!ultimaPos || Math.hypot(C.px - ultimaPos.x, C.py - ultimaPos.y) >= 4) { ultimaPos = { x: C.px, y: C.py }; movidoEm = agora(); }
            if (dist > 28 && agora() - movidoEm >= TRAVADO_MS) { movidoEm = agora(); return 'travado'; }
            if (dist > 28) {
                if (!api.andaAte(C, { x: p.x, y: p.y, id: 'rota' + i }, 'rota:' + i)) {
                    // 3.31.1: caminho fechado quase sempre é um obstáculo que você abriu na gravação
                    // (quebrável, porta, estátua). Pede apoio ao automático em vez de pular pontos.
                    movidoEm = agora();
                    return 'travado';
                }
                if (agora()-desde > 20000) return 'travado';
                return 'andando';
            }
            api.segura([]);
            if (!feito) {
                if (p.b || p.c) {
                    if (agora() < esperaAte) return 'esperando';
                    const ok = p.b ? await api.botao(p.b) : api.clique(...p.c);
                    esperaAte = agora() + 700;
                    if (ok === false) {
                        if (++falhas >= 4) return 'travado';
                        return 'esperando';
                    }
                    feito = true; return 'acao';
                }
                feito = true;
                if (p.e) { esperaAte = agora() + p.e; return 'esperando'; }
            }
            if (agora() < esperaAte) return 'esperando';
            avancar();
            return i >= passos.length ? 'fim' : 'andando';
        }
        return { passo, atual: () => passos[i], ressincronizar, indice: () => i, total: passos.length, progresso: () => Math.round(100 * Math.min(i, passos.length) / passos.length) };
    }
    return { FORMATO, CHAVE, PREF, chaveDoMapa, criarModelo, validar, importar, exportar, embutidos, armazem, criarReprodutor };
});

(function () {
  'use strict';
  const root = (typeof unsafeWindow !== 'undefined') ? unsafeWindow : window;
  const doc = root.document;
  const RT = globalThis.VTRuntime;
  let iniciando = true;
  const sleep = ms => RT && !iniciando ? RT.esperar(ms, 'dungeon') : new Promise(r => setTimeout(r, ms));
  const agora = () => Date.now();
  // 3.44.0: Automatico liga/desliga pelo teclado fisico (F via AHK), nao por VT_MP.auto() direto.
  const autoJogo = (V, ligar) => {
    if (globalThis.VTAHK && typeof globalThis.VTAHK.auto === 'function') globalThis.VTAHK.auto(V, !!ligar);
  };

  // ====================== CONFIG ======================
  const CFG_KEY = 'vt_dg_cfg_v1', EST_KEY = 'vt_dg_estado_v1';
  const cfgPadrao = {
    dungeon: 'fornalha',     // chave em ARC_DUNGEON.lista
    hpPct: 70,               // bebe poção de vida abaixo disso
    mpPct: 50,               // bebe poção de mana abaixo disso
    stPct: 40,               // bebe poção de resistência (stamina) abaixo disso
    teclaHp: '1', teclaSt: '2', teclaMp: '3',
    skillsChefe: '4,5,6,7,q,e,z', // no chefe, além do automático, solta essas skills
    buffsChefe: 'x',            // e esse buff (a cada 20 s)
    maxRuns: 0,              // 0 = até acabar as chaves
    pararReliquia: true,     // para quando tiver 6 essências + 1 receita da relíquia na mochila
    ntfyTopico: '',
    ntfyCadaRun: false,      // avisa também a cada dungeon concluída
    assist: false,           // v1.1: modo Assistência (você anda; o bot solta skills e bebe poções)
  };
  // Galeria e Tumba foram mapeadas com gravações manuais concluídas em 100%.
  // Os testes simulam as mecânicas; a rodada automática ainda exige validação no jogo.
  const DUNGEONS = {
    fornalha: { nome: 'Fornalha de Brasgor' },
    galeria: { nome: 'Galeria Esquecida', mapa: 'dungeon_galeria', entrada: 'Entrar pela Entrada B', onda: 'onda' },
    tumba: { nome: 'Tumba do Faraó Esquecido', mapa: 'dungeon_tumba', objetos: true,
      pesos: [
        { id: 'W1', objeto: 'E1', rota: [[1040,2960],[1040,2840],[656,2840],[656,2992]] },
        { id: 'W2', objeto: 'E2', rota: [[464,1840],[912,1840]], laterais: [28] },
        // E3 começa junto à parede leste: empurrar para a esquerda antes de descer
        // evita pedir ao personagem uma posição de apoio dentro dessa parede.
        { id: 'W3', objeto: 'E3', rota: [[4496,464],[4240,464],[4240,624]], laterais: [28] },
      ] },
  };
  const SUPORTADAS = Object.keys(DUNGEONS);
  // 1.9.0: limites que fecham todos os laços. Cada objetivo tem um orçamento de tentativas
  // que só é renovado por um marco real (parede aberta, placa ou alavanca verdadeira acionada).
  // Como cada marco acontece uma única vez, o número total de tentativas da partida é finito.
  const LIMITE = {
    semProgressoMs: 150000,   // sem avanço de objetivo (HUD, alavanca, parede, chefe), a partida é abandonada
    runMs: 20 * 60000,        // nenhuma partida passa disso (a Tumba gravada levou 7,5 min)
    tentativasPremio: 4,      // baú, moeda ou câmara sem confirmação
    tentativasAlavanca: 3,    // cada tentativa entra até 3 vezes no gatilho da alavanca
    tentativasQuebra: 3,      // posições diferentes diante do quebrável sem causar dano
    ignorarMs: 15000,         // pausa entre tentativas do mesmo objetivo
    saidaMs: 40000,           // tempo para conseguir sair da Dungeon ao desistir
  };
  // Modelos gravados (Aprendizado) ou importados: a dungeon com modelo também pode ser repetida.
  const MOD = globalThis.ARCDungeonModelo || null;
  const modelos = MOD ? MOD.armazem(root.localStorage) : null;
  const modeloDe = (k) => { try { return modelos?.obter(k) || null; } catch (e) { return null; } };
  const suportada = (k) => SUPORTADAS.includes(k) || !!modeloDe(k);
  let cfg = Object.assign({}, cfgPadrao, lerJSON(CFG_KEY, {}));
  if (!suportada(cfg.dungeon)) cfg.dungeon = SUPORTADAS[0];
  if (!RT && !cfg.ntfyTopico) { cfg.ntfyTopico = 'arc-dg-' + Math.random().toString(36).slice(2, 10); salvaCfg(); }
  function lerJSON(k, d) { try { return JSON.parse(root.localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function salvaCfg() { try { root.localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) {} }

  // estado persistente (sobrevive a recarregar a página)
  let est = Object.assign({ ligado: false, runs: 0, ok: 0, falhas: 0, inicio: 0 }, lerJSON(EST_KEY, {}));
  function salvaEst() { try { root.localStorage.setItem(EST_KEY, JSON.stringify(est)); } catch (e) {} }

  // ====================== LOG / NTFY ======================
  if (RT) {
    // Mantém a escolha mesmo sem rota: o ciclo avisa que é preciso mapear, em vez de trocar de Dungeon calado.
    cfg.dungeon = RT.config.dungeon || SUPORTADAS[0];
    cfg.maxRuns = 0; cfg.assist = false; cfg.pararReliquia = RT.config.pararReliquia;
    for (const [destino, fonte] of [['hpPct', 'hp'], ['mpPct', 'mp'], ['stPct', 'res'], ['skillsChefe', 'skills'], ['buffsChefe', 'buffs']]) {
      Object.defineProperty(cfg, destino, { get: () => RT.core.cfg[fonte] });
    }
    Object.defineProperty(cfg, 'ntfyTopico', { get: () => RT.core.cfg.avisos ? RT.core.cfg.ntfy : '' });
    est.ligado = false;
  }
  const logs = [];
  function log(m) { const s = new Date().toLocaleTimeString().slice(0, 8) + ' ' + m; logs.push(s); if (logs.length > 300) logs.shift(); if (RT) RT.log(m); else ui.log(s); try { root.console.log('[DG-BOT] ' + m); } catch (e) {} }
  function ntfy(titulo, msg, tags) {
    if (!cfg.ntfyTopico) return;
    const url = 'https://ntfy.sh/' + encodeURIComponent(cfg.ntfyTopico);
    const headers = { 'Title': semAcento(titulo), 'Tags': tags || 'crossed_swords', 'Priority': 'high' };
    try {
      if (typeof GM_xmlhttpRequest === 'function') GM_xmlhttpRequest({ method: 'POST', url, data: msg, headers });
      else fetch(url, { method: 'POST', body: msg, headers });
    } catch (e) { log('ntfy falhou: ' + e.message); }
  }
  const semAcento = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, ''); // header HTTP não aceita acento

  // ====================== ACESSO AO JOGO ======================
  function campo() { // iframe do campo: o da dungeon se houver, senão o maior visível
    const fs = [];
    for (let i = 0; i < root.length; i++) { try { const f = root.frames[i]; if (f.VT_MP && f.VT_MAPA && f.frameElement && f.frameElement.offsetParent !== null) fs.push(f); } catch (e) {} }
    return fs.find(f => f.VT_MAPA.dungeon) || fs.sort((a, b) => b.frameElement.clientWidth - a.frameElement.clientWidth)[0] || null;
  }
  function naDungeon() { const f = campo(); return !!(f && f.VT_MAPA.dungeon); }
  function hudTxt() { const e = doc.querySelector('.vt-chefe-hud'); return e && e.offsetParent ? e.innerText.replace(/\s+/g, ' ') : ''; }
  function pct() { const m = hudTxt().match(/—\s*(\d+)%/); return m ? +m[1] : 0; }
  function falta() { const m = hudTxt().match(/Falta:\s*([^]*?)(?:Você|$)/); return m ? m[1].toLowerCase() : ''; }
  function hpMax() { const e = doc.querySelector('.rpv-hp'); const m = e && e.textContent.match(/\/\s*([\d.]+)/); return m ? +m[1].replace(/\./g, '') : 0; }
  function tecla(k, curando = false) {
    if (RT && !(curando ? RT.enabled('dungeon') && !RT.core.captcha() : RT.canAct('dungeon'))) return;
    const c = /^\d$/.test(k) ? 'Digit' + k : 'Key' + k.toUpperCase();
    const sintetico = () => { for (const t of ['keydown', 'keyup']) doc.dispatchEvent(new root.KeyboardEvent(t, { key: k, code: c, keyCode: k.toUpperCase().charCodeAt(0), which: k.toUpperCase().charCodeAt(0), bubbles: true })); };
    VTAHK.tecla(k, c, sintetico);
  }
  // setas seguradas (andar)
  const seguradas = new Set();
  function segura(ks) {
    if (RT && !RT.canAct('dungeon')) ks = [];
    const f = campo(); const alvos = f ? [doc, f.document] : [doc];
    const ev = (t, k) => {
      const sintetico = () => { for (const tg of alvos) tg.dispatchEvent(new root.KeyboardEvent(t, { key: k, code: k, bubbles: true })); };
      if (t === 'keydown') VTAHK.teclaDown(k, k, sintetico);
      else VTAHK.teclaUp(k, k, sintetico);
    };
    for (const k of [...seguradas]) if (!ks.includes(k)) { ev('keyup', k); seguradas.delete(k); }
    for (const k of ks) if (!seguradas.has(k)) { ev('keydown', k); seguradas.add(k); }
  }
  function contaItem(id) {
    try { const c = root.ArcChar.get(); let n = 0; for (const k of Object.keys(c)) { if (!/^items\d*$/.test(k) || !Array.isArray(c[k])) continue; for (const it of c[k]) { if (!it) continue; const iid = typeof it === 'string' ? it : (it.id || it.itemId); if (iid === id) n += (typeof it === 'object' && (it.qty || it.q || it.n)) || 1; } } return n; } catch (e) { return -1; }
  }
  function listaDgs() { try { return root.ARC_DUNGEON.lista; } catch (e) { return {}; } }

  // ====================== NAVEGAÇÃO (A* próprio + setas) ======================
  const S = 16; let gradeCache = null;
  function grade(M, abertos) {
    const sig = M.nome + '|' + [...abertos].sort().join(',') + '|' + (M.chaveNavegacao || '');
    if (gradeCache && gradeCache.sig === sig) return gradeCache;
    const W = Math.ceil(M.w / S), H = Math.ceil(M.h / S), g = new Uint8Array(W * H);
    for (const b of M.blocks) {
      if (b.grupo && abertos.has(b.grupo)) continue;
      const x0 = Math.max(0, Math.floor(b.x / S)), x1 = Math.min(W, Math.ceil((b.x + b.w) / S));
      const y0 = Math.max(0, Math.floor(b.y / S)), y1 = Math.min(H, Math.ceil((b.y + b.h) / S));
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) g[y * W + x] = 1;
    }
    const perto = new Uint8Array(W * H);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!g[i] && (g[i - 1] || g[i + 1] || g[i - W] || g[i + W] || g[i - W - 1] || g[i - W + 1] || g[i + W - 1] || g[i + W + 1])) perto[i] = 1; }
    return (gradeCache = { sig, W, H, g, perto });
  }
  function caminho(M, abertos, sx, sy, tx, ty, evitar) {
    const { W, H, g, perto } = grade(M, abertos);
    const cl = (v, m) => Math.max(0, Math.min(m - 1, v));
    const acha = i => { if (!g[i]) return i; const x = i % W, y = (i / W) | 0; for (let r = 1; r < 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && !g[yy * W + xx]) return yy * W + xx; } return -1; };
    const s = acha(cl(Math.floor(sx / S), W) + cl(Math.floor(sy / S), H) * W);
    const t = acha(cl(Math.floor(tx / S), W) + cl(Math.floor(ty / S), H) * W);
    if (s < 0 || t < 0) return null;
    const pen = new Float32Array(W * H);
    for (const e of evitar) { const ex = Math.floor(e[0] / S), ey = Math.floor(e[1] / S), r = Math.ceil(e[2] / S); for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const xx = ex + dx, yy = ey + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && dx * dx + dy * dy <= r * r) pen[yy * W + xx] += e[3] || 80; } }
    const gs = new Float32Array(W * H).fill(Infinity), de = new Int32Array(W * H).fill(-1), fech = new Uint8Array(W * H);
    const tX = t % W, tY = (t / W) | 0;
    const h = i => { const dx = Math.abs(i % W - tX), dy = Math.abs(((i / W) | 0) - tY); return dx + dy + (Math.SQRT2 - 2) * Math.min(dx, dy); };
    const hp = [], hf = [];
    const push = (i, f) => { hp.push(i); hf.push(f); let c = hp.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (hf[p] <= hf[c]) break;[hp[p], hp[c]] = [hp[c], hp[p]];[hf[p], hf[c]] = [hf[c], hf[p]]; c = p; } };
    const pop = () => { const r = hp[0], li = hp.pop(), lf = hf.pop(); if (hp.length) { hp[0] = li; hf[0] = lf; let c = 0; for (;;) { const l = 2 * c + 1, rr = l + 1; let m = c; if (l < hp.length && hf[l] < hf[m]) m = l; if (rr < hp.length && hf[rr] < hf[m]) m = rr; if (m === c) break;[hp[m], hp[c]] = [hp[c], hp[m]];[hf[m], hf[c]] = [hf[c], hf[m]]; c = m; } } return r; };
    const N = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
    gs[s] = 0; push(s, h(s)); let it = 0;
    while (hp.length && it++ < 500000) {
      const c = pop(); if (c === t) break; if (fech[c]) continue; fech[c] = 1;
      const cx = c % W, cy = (c / W) | 0;
      for (const [dx, dy, w] of N) {
        const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const n = ny * W + nx; if (g[n]) continue;
        if (dx && dy && (g[cy * W + nx] || g[ny * W + cx])) continue;
        const ng = gs[c] + w + (perto[n] ? 1.5 : 0) + pen[n];
        if (ng < gs[n]) { gs[n] = ng; de[n] = c; push(n, ng + h(n)); }
      }
    }
    if (t !== s && de[t] < 0) return null;
    const cel = []; for (let c = t; c !== -1; c = de[c]) cel.push(c); cel.reverse();
    const pts = []; let pd = null;
    for (let k = 1; k < cel.length; k++) { const a = cel[k - 1], b = cel[k]; const d = (b % W - a % W) + ',' + (((b / W) | 0) - ((a / W) | 0)); if (d !== pd) pts.push(a); pd = d; }
    pts.push(cel[cel.length - 1]);
    return { pts: pts.map(i => ({ x: (i % W) * S + S / 2, y: ((i / W) | 0) * S + S / 2 })), custo: gs[t] * S };
  }

  // ====================== LÓGICA DA DUNGEON ======================
  let D = null; // estado da dungeon atual
  function novaDg() {
    D = { feitos: new Set(), ignora: new Map(), tentativas: new Map(), desistidos: new Set(), marcos: new Set(),
      alvo: null, rota: null, ri: 0, ultPos: null, paradoT: agora(), alvoT: 0, lutaAte: 0, entrouT: agora(),
      destravT: -Infinity, morreuT: 0, fimClicado: 0, bausN: null };
    gradeCache = null;
  }

  // v1.1: dungeons novas (ex.: Tumba) guardam seq/alavancas/mímico em outro formato — padroniza
  function normDg(M) {
    const dg = M.dg || {};
    if (dg.__norm) return dg.__norm;
    const n = Object.assign({}, dg);
    n.mimicos = [].concat(dg.mimico || []).filter(Boolean);
    if (dg.seq && !Array.isArray(dg.seq)) { n.seq = dg.seq.ids || []; n.seqGrupo = dg.seq.grupo || dg.seqGrupo; }
    if (!n.alavancas && dg.abre) n.alavancas = dg.abre;
    if (Array.isArray(dg.mimico)) n.mimico = dg.mimico.find(m => m && m.x != null) || null;
    try { Object.defineProperty(dg, '__norm', { value: n, enumerable: false }); } catch (e) {}
    return n;
  }
  function ctx() {
    const f = campo(); if (!f) return null;
    const V = f.VT_MP, base = f.VT_MAPA; const d = V._dbg(); const k = +base.ks || 1.3;
    let M = base, mini = null;
    try { mini = f.VT_MINIMAPA?.(); } catch (_) {}
    if (DUNGEONS[cfg.dungeon]?.objetos && base.nome === 'dungeon_tumba') {
      try {
        const blocos = mini?.blocos?.();
        if (Array.isArray(blocos)) M = { ...base, blocks: blocos, chaveNavegacao: mini.chave };
      } catch (_) { mini = null; }
    }
    return { f, V, M, base, mini, d, k, px: d.x * k, py: d.y * k, arm: V._arm(), dg: normDg(base) };
  }
  const idInimigo = m => m.cacaId ?? m.mpId ?? m.id;
  function vivos(C) { return C.V._inim().filter(m => !m.morto && !(m.stats && (m.stats.dead || m.stats.hp <= 0))); }
  function pontoDoMapa(C, tipo, x, y) {
    return (C.mini?.pontos || []).find(p => p.tipo === tipo && Math.hypot(p.x-x,p.y-y) <= 3);
  }
  function observarQuebras(C) {
    if (!DUNGEONS[cfg.dungeon]?.objetos) return [];

    if (!D.quebras) D.quebras = new Map();
    const mimicos = new Set((C.dg.mimicos || []).map(m => m.id));
    const registros = new Map(C.arm.filter(a => a.t === 'quebra').map(a => [a.id,{id:a.id,x:a.x,y:a.y}]));
    for (const q of C.dg.quebras || []) registros.set(q.id,{id:q.id,x:q.x,y:q.y});
    const inimigos = C.V._inim();
    for (const m of inimigos) if (m.objeto && idInimigo(m)!=null) {
      const id = String(idInimigo(m) || '').replace(/^q:/,'');
      registros.set(id,{id,x:m.x*C.k,y:m.y*C.k});
    }
    for (const [id,q] of registros) {
      if (mimicos.has(id)) continue;
      const anterior = D.quebras.get(id);
      D.quebras.set(id,Object.assign(anterior || {},q));
    }
    for (const q of D.quebras.values()) {
      const m = inimigos.find(m => String(idInimigo(m)) === 'q:'+q.id || (m.objeto && idInimigo(m) === q.id));
      if (m) { q.hp = m.stats?.hp; q.morto = !!(m.morto || m.stats?.dead || q.hp <= 0); }
      const parede = C.base.blocks.some(b => b.grupo === q.id);
      const aberta = parede && C.mini && C.M !== C.base && !C.M.blocks.some(b => b.grupo === q.id);
      const morreu = q.morto || pontoDoMapa(C,'quebra',q.x,q.y)?.feito ||
        C.arm.some(a => a.t === 'quebra' && a.id === q.id && a.ativa);
      const confirmado = parede ? aberta && (morreu || !m) : !!morreu;
      if (confirmado && !q.confirmado) {
        log('quebrável confirmado '+q.id+(parede ? ' — passagem aberta' : ''));
        // Só o que foi confirmado individualmente fica em D.feitos; nada confirmado volta à fila.
        marco(C, 'quebra:'+q.id);
      }
      // Não reabrir uma parede já confirmada se o minimapa perder o marcador.
      q.confirmado = !!confirmado || !!(q.confirmado && (!parede || aberta));
    }
    return [...(D.quebras?.values() || [])];
  }

  function gruposAbertos(C) {
    const { M, arm } = C, dg = C.dg; const at = new Set(arm.filter(a => a.ativa).map(a => a.id));
    const ab = new Set(); const grupos = new Set(M.blocks.filter(b => b.grupo).map(b => b.grupo));
    const fal = falta();
    if (DUNGEONS[cfg.dungeon]?.objetos && C.mini && M !== C.base) {
      const fechados = new Set(M.blocks.filter(b => b.grupo).map(b => b.grupo));
      for (const b of C.base.blocks) if (b.grupo && !fechados.has(b.grupo)) ab.add(b.grupo);
      return ab;
    }
    for (const g of grupos) {
      const alav = (dg.alavancas || {})[g];
      if (alav && alav.length && alav.every(a => at.has(a))) ab.add(g);
      else if (g === dg.seqGrupo && (dg.seq || []).length && ((dg.seq.every(a => at.has(a))) ||
        (cfg.dungeon === 'tumba' ? /Sequência ✓/i.test(hudTxt()) : fal && !/runa/.test(fal)))) ab.add(g);
      else if (g === 'eco') { const b = M.armadilhas.find(a => a.t === 'barreira' && a.grupo === 'eco'); if (b && b.aberta) ab.add(g); }
      else if (g === 'fenda' && /secreta ✓/i.test(hudTxt())) ab.add(g);
    }
    // A barreira da Galeria depende de combate, não das alavancas. Consulta
    // somente a colisão real do motor; nunca solicita a abertura de uma porta.
    const perfil = DUNGEONS[cfg.dungeon];
    if (perfil?.mapa === M.nome && grupos.has(perfil.onda) && !ab.has(perfil.onda)) {
      try {
        const leitura = C.V?._rota?.(C.d.x, C.d.y, C.d.x, C.d.y);
        const portas = M.blocks.filter(b => b.grupo === perfil.onda);
        if (typeof leitura?.livre === 'function' && portas.length && portas.every(b =>
          leitura.livre((b.x + b.w / 2) / C.k, (b.y + b.h / 2) / C.k))) ab.add(perfil.onda);
      } catch (_) { /* Sem leitura válida, a passagem continua fechada no planejador. */ }
    }
    return ab;
  }

  function entradaDaDungeon(C) {
    const perfil = DUNGEONS[cfg.dungeon];
    if (perfil?.mapa !== C.M.nome || !perfil.entrada || C.d.morto || (RT && !RT.canAct('dungeon'))) return false;
    const b = [...doc.querySelectorAll('.vt-chefe-hud button')].find(b =>
      b.offsetParent !== null && !b.disabled && (b.textContent || '').replace(/\s+/g, ' ').trim().endsWith(perfil.entrada));
    if (!b) return false;
    segura([]); if (C.d.auto) autoJogo(C.V, false);
    D.alvo = null; D.rota = null; D.ultPos = null; D.semAlvoT = 0;
    if (agora() - (D.entradaT ?? -Infinity) >= 3000) {
      D.entradaT = agora(); VTAHK.clique(b); log('Galeria: entrando pela Entrada B liberada pelo jogo');
    }
    status = 'Galeria: aguardando a Entrada B';
    return true;
  }

  function perigos(C, alvoId) {
    const { M, arm } = C, dg = C.dg; const ev = [];
    const falsas = new Set(Object.keys(dg.falsas || {}));
    const seq = dg.seq || []; const at = new Set(arm.filter(a => a.ativa).map(a => a.id));
    let prox = null; for (const id of seq) if (!at.has(id)) { prox = id; break; }
    for (const a of arm) {
      if (a.id === alvoId) continue;
      // Gatilho de alavanca falsa ou fora da ordem: custo proibitivo no miolo (28 px), alto no entorno.
      if (a.t === 'alavanca' && falsas.has(a.id)) ev.push([a.x, a.y, cfg.dungeon === 'tumba' ? 85 : 48, 400], [a.x, a.y, 28, 100000]);
      else if (a.t === 'alavanca' && seq.includes(a.id) && a.id !== prox && !at.has(a.id)) ev.push([a.x, a.y, cfg.dungeon === 'tumba' ? 80 : 40, 400], [a.x, a.y, 28, 100000]);
      else if (a.t === 'placa') ev.push([a.x, a.y, 30, 200]);
    }
    if (dg.mimico) ev.push([dg.mimico.x, dg.mimico.y, 70, 200]);
    if (cfg.dungeon === 'tumba') for (const a of arm) {
      if ((dg.mimicos || []).some(m => m.id === a.id)) ev.push([a.x, a.y, 100, 600]);
      if (a.t === 'empurra' && a.id !== alvoId) ev.push([a.x, a.y, 38, 2000]);
    }
    for (const a of M.armadilhas) {
      if (a.t === 'geiser') ev.push([a.x, a.y, a.r || 70, 25]);
      else if (a.t === 'fogo') ev.push([a.x + (a.w || 0) / 2, a.y + (a.h || 0) / 2, Math.max(a.w || 0, a.h || 0) / 2 + 10, 25]);
    }
    return ev;
  }

  function listaAlvos(C) {
    const { M, arm } = C, dg = C.dg; const L = [];
    const quebras = observarQuebras(C);
    const falsas = new Set(Object.keys(dg.falsas || {})); const seq = dg.seq || [];
    const at = new Set(arm.filter(a => a.ativa).map(a => a.id));
    let prox = null; for (const id of seq) if (!at.has(id)) { prox = id; break; }
    const mim = new Set([dg.mimico?.id, ...(cfg.dungeon === 'tumba' ? (dg.mimicos || []).map(m => m.id) : [])]);
    const bh = bausHud(); const bausCompletos = bh && bh.n >= bh.t;
    const chefeOk = /chefe ✓/i.test(hudTxt());
    const vitoria = new Set(M.armadilhas.filter(a => a.t === 'bau' && a.grupo === 'vitoria').map(a => a.id));
    // Uma porta que abre e fecha (sala amaldiçoada) não renova tentativas: só marcos reais renovam.
    const ig = k => D.feitos.has(k) || D.desistidos?.has(k) || (D.ignora.get(k) || 0) > agora();
    for (const a of arm) {
      const k = a.id + '@' + a.x + ',' + a.y; if (a.ativa || pontoDoMapa(C,a.t,a.x,a.y)?.feito || ig(k)) continue;
      if (a.t === 'moeda') L.push({ k, id: a.id, t: 'moeda', x: a.x, y: a.y, pri: 1 });
      else if (a.t === 'bau') { if (mim.has(a.id) || bausCompletos || (vitoria.has(a.id) && !chefeOk)) continue; L.push({ k, id: a.id, t: 'bau', x: a.x, y: a.y, pri: 1 }); }
      else if (a.t === 'alavanca') {
        if (falsas.has(a.id)) continue;
        if (seq.includes(a.id)) { if (a.id === prox) L.push({ k, id: a.id, t: 'alavanca', x: a.x, y: a.y, pri: 0 }); continue; }
        L.push({ k, id: a.id, t: 'alavanca', x: a.x, y: a.y, pri: 0 });
      }
    }
    // Se a rota passar longe do ninho, buscar apenas moedas/baús deixaria a
    // onda viva e a ala norte inacessível. Os IDs vêm dos mobs dessa partida.
    const perfil = DUNGEONS[cfg.dungeon];
    if (perfil?.mapa === M.nome && perfil.onda && !gruposAbertos(C).has(perfil.onda)) {
      const ids = new Set((dg.mobs || []).flatMap((m, i) => m[3] === perfil.onda ? ['dg' + i] : []));
      for (const m of vivos(C)) {
        const id = ids.has(idInimigo(m)) ? idInimigo(m) : null;
        if (id && Number.isFinite(m.x) && Number.isFinite(m.y)) {
          const k = 'onda:' + id;
          if (!ig(k)) L.push({ k, id, t: 'onda', x: m.x * C.k, y: m.y * C.k, pri: 0 });
        }
      }
    }
    if (perfil?.objetos && perfil.mapa === M.nome) {
      const fal = falta();
      for (const peso of perfil.pesos) {
        const placa = arm.find(a => a.id === peso.id), objeto = arm.find(a => a.id === peso.objeto);
        if (placa && !placa.ativa && objeto && !ig('peso:' + peso.id))
          L.push({ k: 'peso:' + peso.id, id: peso.id, t: 'peso', x: objeto.x, y: objeto.y, peso, pri: 0 });
      }
      if (/c[âa]mara[s]? secreta/i.test(fal)) for (const zona of dg.secretas || []) {
        const [x,y,r,id] = zona;
        if (Number.isFinite(x) && Number.isFinite(y) && !ig('secreta:' + id))
          L.push({ k: 'secreta:' + id, id, t: 'secreta', x, y, raio: r, pri: 1 });
      }
    }
    for (const q of quebras) if (!q.confirmado && !ig('quebra:'+q.id))
      L.push({ k:'quebra:'+q.id, id:q.id, t:'quebra', x:q.x, y:q.y, pri:0 });
    return L;
  }

  function rotaQuebra(C, alvo, usados = []) {
    const ab = gruposAbertos(C), G = grade(C.M,ab), {W,H,g} = G;
    // Testar muitos pontos do outro lado de uma porta fechada com A* bloqueia
    // o ciclo de poções. Rotula as áreas conectadas uma vez por mudança do mapa.
    if (!G.zonas) {
      const zonas = G.zonas = new Int32Array(g.length), fila = new Int32Array(g.length);
      let numero = 0;
      for (let inicio = 0; inicio < g.length; inicio++) if (!g[inicio] && !zonas[inicio]) {
        let leitura = 0, fim = 1; fila[0] = inicio; zonas[inicio] = ++numero;
        while (leitura < fim) {
          const i = fila[leitura++], x = i%W, y = Math.floor(i/W);
          for (const n of [x ? i-1 : -1,x+1 < W ? i+1 : -1,y ? i-W : -1,y+1 < H ? i+W : -1])
            if (n >= 0 && !g[n] && !zonas[n]) { zonas[n] = numero; fila[fim++] = n; }
        }
      }
    }
    const sx = Math.max(0,Math.min(W-1,Math.floor(C.px/S))), sy = Math.max(0,Math.min(H-1,Math.floor(C.py/S)));
    let zona = G.zonas[sy*W+sx];
    for (let r = 1; !zona && r < 4; r++) for (let dy = -r; dy <= r && !zona; dy++) for (let dx = -r; dx <= r && !zona; dx++) {
      const x = sx+dx, y = sy+dy;
      if (x >= 0 && y >= 0 && x < W && y < H) zona = G.zonas[y*W+x];
    }
    if (!zona) return null;
    const livre = (x,y) => [[0,0],[-10,0],[10,0],[0,-6],[0,6]].every(([dx,dy]) => {
      const xx = Math.floor((x+dx)/S), yy = Math.floor((y+dy)/S);
      return xx >= 0 && yy >= 0 && xx < W && yy < H && !g[yy*W+xx];
    });
    // O ponto livre e alcançável mais perto do quebrável vence; cada nova tentativa fica a 20 px ou mais das anteriores.
    const candidatos = apoiosQuebra(C, alvo).filter(p => !usados.some(u => Math.hypot(u.x-p.x,u.y-p.y) < 20) &&
      livre(p.x,p.y) && G.zonas[Math.floor(p.y/S)*W+Math.floor(p.x/S)] === zona);
    candidatos.sort((a,b) => (b.dica ? 1 : 0)-(a.dica ? 1 : 0) || a.d-b.d || Math.hypot(a.x-C.px,a.y-C.py)-Math.hypot(b.x-C.px,b.y-C.py));
    let testados = 0;
    for (const p of candidatos) {
      if (++testados > 12) break;
      const rota = caminho(C.M,ab,C.px,C.py,p.x,p.y,perigos(C,alvo.id));
      if (rota && Math.hypot(rota.pts.at(-1).x-p.x, rota.pts.at(-1).y-p.y) < 16) return {x:p.x,y:p.y,dir:p.dir,custo:rota.custo,dica:!!p.dica,d:p.d};
    }
    return null;
  }
  // Seta que vira o personagem do ponto (x,y) para o alvo.
  const setaPara = (x, y, ax, ay) => Math.abs(ax-x) >= Math.abs(ay-y) ? (ax > x ? 'ArrowRight' : 'ArrowLeft') : (ay > y ? 'ArrowDown' : 'ArrowUp');
  // Onde ficar para acertar um quebrável: o ponto livre mais perto do próprio quebrável (q.x, q.y).
  // No jogo (20/12, Tumba), a Q1 fica no meio de uma coluna e o único lado alcançável no início fica a
  // ~96 px dela; ali o personagem a destruiu. Pontos fixos (eixos a 24–80 px, anel diagonal) não
  // achavam esse lugar. Antes de tudo vem a posição gravada, quando a rota tem a quebra registrada.
  const ALCANCE_QUEBRA = 112;
  function apoiosQuebra(C, q) {
    const lista = [];
    const dica = dicaModelo(C, 'quebra', q.id);
    if (dica && Math.hypot(dica.x-q.x, dica.y-q.y) <= 140)
      lista.push({ x: dica.x, y: dica.y, dir: setaPara(dica.x, dica.y, q.x, q.y), d: 0, dica: true });
    for (let dx = -ALCANCE_QUEBRA; dx <= ALCANCE_QUEBRA; dx += 8) for (let dy = -ALCANCE_QUEBRA; dy <= ALCANCE_QUEBRA; dy += 8) {
      const d = Math.hypot(dx, dy);
      if (d < 16 || d > ALCANCE_QUEBRA) continue;
      lista.push({ x: q.x+dx, y: q.y+dy, dir: setaPara(q.x+dx, q.y+dy, q.x, q.y), d });
    }
    return lista;
  }
  // Conhecimento tirado da gravação: posição do personagem quando o jogo confirmou o objetivo.
  function dicaModelo(C, t, id) {
    if (!MOD || !modelos?.usar?.()) return null;
    if (D.dicas === undefined) {
      D.dicas = null;
      try {
        const m = modelos.porMapa(C.M.nome) || modeloDe(cfg.dungeon);
        if (m) { D.dicas = new Map(); for (const p of m.passos) if (p.obj && p.m === C.M.nome) D.dicas.set(p.obj.t+':'+p.obj.id, { x: p.x, y: p.y }); }
      } catch (_) { D.dicas = null; }
    }
    return D.dicas?.get(t+':'+id) || null;
  }
  function controlarQuebra(C, alvo) {
    const q = observarQuebras(C).find(q => q.id === alvo.id);
    alvo.t ||= 'quebra'; alvo.k ||= 'quebra:' + alvo.id;
    if (q?.confirmado) { segura([]); if (C.d.auto) autoJogo(C.V, false); D.alvo = null; D.quebra = null; D.rota = null; return true; }
    if (!q) return desistirObjetivo(alvo, 'Quebrável '+alvo.id+' sumiu sem confirmação do jogo');
    if (!D.quebra || D.quebra.id !== q.id) D.quebra = {id:q.id,hp:q.hp,progresso:agora(),tentativa:0,usados:[],hx:C.px,hy:C.py};
    const P = D.quebra;
    if (q.hp < P.hp) { P.progresso = agora(); P.tentativa = 0; P.danoT = agora(); }
    P.hp = q.hp;
    if (q.morto) {
      segura([]); if (C.d.auto) autoJogo(C.V, false);
      status = 'confirmando a abertura da parede '+q.id;
      if (!P.aguardando) P.aguardando = agora();
      if (agora()-P.aguardando > 10000) return desistirObjetivo(alvo, 'Parede '+q.id+' destruída, mas a passagem não abriu');
      return true;
    }
    if (P.apoio) {
      const dist = Math.hypot(C.px-P.apoio.x,C.py-P.apoio.y);
      if (dist > 8 && dist < (P.melhor ?? Infinity)-4) { P.melhor = dist; P.progresso = agora(); }
    }
    // 7 s sem dano e sem se aproximar: troca de posição. Checado antes de mirar/atacar para nunca ser pulado.
    if (agora()-P.progresso > 7000 && P.apoio) {
      segura([]); if (C.d.auto) autoJogo(C.V, false); P.tentativa++; P.melhor = Infinity; P.usados.push(P.apoio); P.apoio = null; D.rota = null; D.ultPos = null; P.progresso = agora();
      if (P.tentativa >= LIMITE.tentativasQuebra) return desistirObjetivo(alvo, 'Quebrável '+q.id+' continua intacto após '+P.tentativa+' posições; não foi considerado concluído');
      log('quebrável '+q.id+' ainda vivo — reposicionando para tentar novamente');
    }
    if (!P.apoio) {
      P.apoio = rotaQuebra(C,q,P.usados);
      // Só aproximação real conta como avanço: a distância inicial ao novo ponto é a referência.
      if (P.apoio) P.melhor = Math.hypot(C.px-P.apoio.x,C.py-P.apoio.y);
    }
    if (!P.apoio) {
      segura([]); if (C.d.auto) autoJogo(C.V, false); status = 'buscando acesso ao quebrável '+q.id;
      if (agora()-P.progresso > 7000) return desistirObjetivo(alvo, 'Sem acesso para destruir '+q.id);
      return true;
    }
    const distancia = Math.hypot(C.px-P.apoio.x,C.py-P.apoio.y);
    if (distancia > 8) {
      if (C.d.auto) autoJogo(C.V, false);
      P.mirouT = -Infinity;
      if (!andaAte(C,P.apoio,'quebra:'+q.id+':'+P.tentativa, distancia < 40 ? P : undefined)) P.apoio = null;
      status = 'aproximando para destruir '+q.id;
    } else {
      // Mirar: segurar a seta na direção do quebrável por um instante. Repete a cada 2,5 s sem dano,
      // porque o automático do jogo pode virar o personagem para um monstro.
      if (agora()-(P.mirouT ?? -Infinity) >= 2500 && agora()-(P.danoT ?? -Infinity) >= 2500) {
        P.mirouT = agora();
        if (C.d.auto) autoJogo(C.V, false);
        const token = {}; P.pulso = token; segura([P.apoio.dir || setaPara(C.px,C.py,q.x,q.y)]);
        setTimeout(() => { if (D?.quebra === P && P.pulso === token) segura([]); }, 60);
        status = 'mirando '+q.id;
        return true;
      }
      segura([]);
      if (!C.d.auto) autoJogo(C.V, true); if (RT) RT.atacar();
      else if (agora()-(P.skillT || 0) >= 350) { const sk = cfg.skillsChefe.split(',').map(k => k.trim()).filter(Boolean); P.skillI = ((P.skillI || 0)+1)%Math.max(1,sk.length); if (sk.length) tecla(sk[P.skillI]); P.skillT = agora(); }
      status = 'destruindo '+q.id+' — aguardando confirmação';
    }
    return true;
  }

  function segmentoPeso(objeto, rota) {
    let melhor = null;
    for (let i = 0; i < rota.length - 1; i++) {
      const a = rota[i], b = rota[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
      const t = Math.max(0, Math.min(1, ((objeto.x-a[0])*dx+(objeto.y-a[1])*dy)/(dx*dx+dy*dy)));
      const distancia = Math.hypot(objeto.x-a[0]-t*dx, objeto.y-a[1]-t*dy);
      if (!melhor || distancia <= melhor.distancia) melhor = { i, distancia };
    }
    return melhor && melhor.distancia <= 80 ? melhor.i : null;
  }
  function pulsoPeso(P, teclaDirecao, ms) {
    const token = {}; P.pulso = token;
    segura([teclaDirecao]);
    setTimeout(() => { if (D?.peso === P && P.pulso === token) segura([]); }, ms);
  }
  function apoioPeso(C, objeto, dx, dy, lateral) {
    const { W, H, g } = grade(C.M, gruposAbertos(C));
    const livre = (x,y) => [[0,0],[-10,0],[10,0],[0,-6],[0,6]].every(([ox,oy]) => {
      const xx = Math.floor((x+ox)/S), yy = Math.floor((y+oy)/S);
      return xx >= 0 && yy >= 0 && xx < W && yy < H && !g[yy*W+xx];
    });
    for (const distancia of dx ? [lateral ? 36 : 52,48,44,40,36,32] : [38,34,30,26]) {
      const p = { x: objeto.x-dx*distancia+(dy ? lateral : 0), y: objeto.y-dy*distancia+(dx ? lateral : 0) };
      if (livre(p.x,p.y)) return p;
    }
    return null;
  }
  function controlarPeso(C, alvo) {
    if (C.d.morto || (RT && !RT.canAct('dungeon'))) { segura([]); return true; }
    alvo.t ||= 'peso'; alvo.k ||= 'peso:' + alvo.peso.id;
    const plano = alvo.peso, placa = C.arm.find(a => a.id === plano.id), objeto = C.arm.find(a => a.id === plano.objeto);
    if (placa?.ativa) { segura([]); D.peso = null; D.alvo = null; D.rota = null; return true; }
    if (!objeto || !placa) { desistirObjetivo(alvo, 'Tumba: placa ou estátua indisponível'); return true; }
    if (C.d.auto) autoJogo(C.V, false);
    if (!D.peso || D.peso.id !== plano.id) {
      const i = segmentoPeso(objeto, plano.rota);
      if (i == null) { desistirObjetivo(alvo, 'Tumba: estátua ' + plano.objeto + ' fora do trajeto mapeado; confira sua posição'); return true; }
      D.peso = { id: plano.id, i, fase: 'aproximar', x: objeto.x, y: objeto.y, mudou: agora(), velocidade: .325,
        hx: C.px, hy: C.py, andou: agora() };
    }
    const P = D.peso, mov = Math.hypot(objeto.x-P.x, objeto.y-P.y), dt = agora()-(P.em || agora());
    if (Math.hypot(C.px-P.hx, C.py-P.hy) > 3) { P.hx = C.px; P.hy = C.py; P.andou = agora(); }
    if (mov > 2) { P.mudou = agora(); if (dt > 0) P.velocidade = Math.max(.05, Math.min(1, mov/dt)); }
    P.x = objeto.x; P.y = objeto.y; P.em = agora();
    if (P.i >= plano.rota.length - 1) {
      segura([]); status = 'Tumba: aguardando a placa ' + plano.id;
      if (agora()-P.mudou > 5000) desistirObjetivo(alvo, 'Tumba: a placa ' + plano.id + ' ainda não confirmou o peso');
      return true;
    }
    const a = plano.rota[P.i], b = plano.rota[P.i+1], dx = Math.sign(b[0]-a[0]), dy = Math.sign(b[1]-a[1]);
    const falta = dx ? (b[0]-objeto.x)*dx : (b[1]-objeto.y)*dy;
    const tolerancia = P.i === plano.rota.length - 2 || Math.hypot(b[0]-a[0], b[1]-a[1]) < 24 ? 3 : 10;
    if (falta <= tolerancia) { segura([]); P.i++; P.fase = 'aproximar'; P.mudou = agora(); D.rota = null; return true; }
    const deslocamento = plano.laterais?.[P.i] || 0;
    const atras = apoioPeso(C, objeto, dx, dy, deslocamento);
    if (!atras) { desistirObjetivo(alvo, 'Tumba: sem espaço atrás da estátua ' + plano.objeto); return true; }
    const lateral = dx ? C.py-objeto.y-deslocamento : C.px-objeto.x-deslocamento;
    const distanciaAtras = (objeto.x-C.px)*dx+(objeto.y-C.py)*dy;
    // Na faixa lateral, poucos pixels a mais deixam o personagem fora do
    // alcance do empurrão, mesmo que pareça estar encostado na estátua.
    const toleranciaLateral = deslocamento ? 1.5 : 18;
    if (P.fase === 'aproximar') {
      if (agora()-P.andou > 12000) { desistirObjetivo(alvo, 'Tumba: não consegui posicionar atrás de ' + plano.objeto); return true; }
      if (Math.hypot(C.px-atras.x, C.py-atras.y) > 10) {
        const chave = 'peso:' + plano.id + ':' + P.i + ':' + Math.round(objeto.x/16) + ',' + Math.round(objeto.y/16);
        if (!andaAte(C, atras, chave, P)) { desistirObjetivo(alvo, 'Tumba: sem caminho para ficar atrás da estátua ' + plano.objeto); }
        else { P.mudou = agora(); status = 'Tumba: posicionando atrás de ' + plano.objeto; }
        return true;
      }
      if (Math.abs(lateral) > toleranciaLateral) {
        pulsoPeso(P, dx ? (lateral > 0 ? 'ArrowUp' : 'ArrowDown') : (lateral > 0 ? 'ArrowLeft' : 'ArrowRight'), Math.max(4,Math.min(16,Math.abs(lateral)/.65)));
        return true;
      }
      P.fase = 'empurrar'; P.mudou = agora();
    }
    if (Math.abs(lateral) > toleranciaLateral+3 || distanciaAtras < (deslocamento ? 5 : 12) || distanciaAtras > 85) { segura([]); P.fase = 'aproximar'; D.rota = null; return true; }
    if (agora()-P.mudou > 12000) { desistirObjetivo(alvo, 'Tumba: estátua ' + plano.objeto + ' não avançou; confira o caminho'); return true; }
    const duracao = Math.max(8, Math.min(50, falta / (P.velocidade * 2)));
    pulsoPeso(P, dx ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : (dy > 0 ? 'ArrowDown' : 'ArrowUp'), duracao);
    status = 'Tumba: empurrando ' + plano.objeto + ' para ' + plano.id;
    return true;
  }

  function chefeVivo(C) {
    // o chefe é o de maior vida máxima, bem acima do segundo
    const mh = m => (m.stats && m.stats.base && m.stats.base.maxHP) || 0;
    const vs = vivos(C).filter(m=>!m.objeto && !String(idInimigo(m)).startsWith('q:')).sort((a, b) => mh(b) - mh(a)); if (!vs.length) return null;
    return mh(vs[0]) >= 50000 && (!vs[1] || mh(vs[0]) > 3 * mh(vs[1])) ? vs[0] : null;
  }
  function camaraChefe(C) {
    const cp = C.M.chefePos;
    if (!Array.isArray(cp) || cp.length < 2 || !cp.every(Number.isFinite)) return null;
    const casa = C.dg.casaChefe;
    if (Array.isArray(casa) && casa.length === 4 && casa.every(Number.isFinite) && casa[2] > casa[0] && casa[3] > casa[1]) {
      const mx = Math.min(32,(casa[2]-casa[0])/4), my = Math.min(32,(casa[3]-casa[1])/4);
      const x0 = casa[0]+mx, x1 = casa[2]-mx, y0 = casa[1]+my, y1 = casa[3]-my;
      return { x: Math.max(x0,Math.min(x1,cp[0])), y: Math.max(y0,Math.min(y1,cp[1])),
        dentro: C.px >= x0 && C.px <= x1 && C.py >= y0 && C.py <= y1 };
    }
    // Mapas antigos não expõem o retângulo: aproximar da posição fixa da sala,
    // nunca da posição atual do chefe, que pode ter vindo até a ponte.
    return { x: cp[0], y: cp[1], dentro: Math.hypot(C.px-cp[0],C.py-cp[1]) <= 110 };
  }
  function entrarCamaraChefe(C, chefe) {
    const sala = camaraChefe(C);
    if (!sala || !chefe || sala.dentro) {
      if (D.entrandoChefe) { D.entrandoChefe = false; D.alvo = null; D.rota = null; D.ultPos = null; }
      return false;
    }
    if (!D.entrandoChefe && D.alvo?.t !== 'chefe' && Math.hypot(chefe.x-C.d.x,chefe.y-C.d.y) >= 420) return false;
    if (!D.entrandoChefe) {
      segura([]); D.entrandoChefe = true; D.alvo = null; D.peso = null; D.rota = null; D.ultPos = null;
      log('Entrando na câmara antes de enfrentar o chefe');
    }
    if (C.d.auto) autoJogo(C.V, false);
    D.lutaAte = 0;
    const ok = andaAte(C,sala,'camara-chefe');
    status = ok ? 'entrando na câmara do chefe' : 'aguardando caminho para a câmara do chefe';
    if (!ok) segura([]);
    if (agora()-D.paradoT > 12000) { D.entrandoChefe = false; pausarDg(C, 'Não consegui entrar na câmara do chefe; confira a passagem'); }
    return true;
  }
  function bausHud() { const m = hudTxt().match(/Baús\s*(\d+)\/(\d+)/); return m ? { n: +m[1], t: +m[2] } : null; }

  function andaAte(C, alvoXY, chave, preciso) {
    const t = agora();
    // 3.43.28: conta só deslocamento real (3 px). Antes, estar a menos de 26 px do alvo (sem chegar
    // aos 10 px, por parede/obstáculo) zerava o relógio todo tique e o Destravar nunca era tentado.
    if (!D.ultPos || D.rotaK !== chave || Math.hypot(C.px - D.ultPos.x, C.py - D.ultPos.y) >= 3) {
      D.ultPos = { x: C.px, y: C.py };
      D.paradoT = t;
    }
    // A rota pode mudar sem o personagem andar. Só movimento reinicia o relógio.
    const repetir = t - D.paradoT >= 1200 && t - D.rotaT >= 1200;
    if (repetir) segura([]); // reenvia keydown mesmo se a direção continuar igual
    const precisa = !D.rota || D.rotaK !== chave || t - D.rotaT > 4000 || repetir;
    if (precisa) {
      const r = caminho(C.M, gruposAbertos(C), C.px, C.py, alvoXY.x, alvoXY.y, perigos(C, alvoXY.id));
      D.rota = r; D.ri = 0; D.rotaK = chave; D.rotaT = t;
      if (!r) return false;
    }
    const pts = D.rota.pts;
    while (D.ri < pts.length - 1 && Math.hypot(pts[D.ri].x - C.px, pts[D.ri].y - C.py) < 14) D.ri++;
    const p = preciso && D.ri === pts.length-1 ? alvoXY : pts[D.ri]; const dx = p.x - C.px, dy = p.y - C.py;
    const ks = [];
    if (Math.abs(dx) > 6 && Math.abs(dx) >= Math.abs(dy) * 0.4) ks.push(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
    if (Math.abs(dy) > 6 && Math.abs(dy) >= Math.abs(dx) * 0.4) ks.push(dy > 0 ? 'ArrowDown' : 'ArrowUp');
    if (preciso && ks.length) {
      const token = {}; preciso.pulso = token; segura(ks);
      setTimeout(() => { if (D && [D.peso, D.pendente, D.quebra, D.lev].includes(preciso) && preciso.pulso === token) segura([]); }, Math.max(8,Math.min(50,Math.hypot(dx,dy)/.65)));
    } else segura(ks);
    return true;
  }

  function cuidaVida(C, chefe, Z) {
    Z = Z || D || A;
    if (C.d.morto || C.d.hp <= 0) return;
    const pronta = seletor => { const b = doc.querySelector(seletor); return !b || (!b.disabled && !b.classList.contains('zero') && !b.classList.contains('rcb-recarga')); };
    const sorteia = () => 700 + Math.random() * 500; // no Bot Completo: 0,7s a 1,2s entre poções do mesmo tipo
    const mx = hpMax() || 1;
    // 3.43.31: no chefe, bebe 10% mais cedo também no Bot Completo (antes o +10 só valia fora do RT;
    // na Fornalha o chefe tirava o resto da vida entre uma poção e outra).
    const limiteHp = Math.min(95, cfg.hpPct + (chefe ? 10 : 0));
    if (C.d.hp / mx * 100 < limiteHp && (!RT || pronta('.rcb-pot.rcb-hp')) && agora() - (Z.potT || 0) >= (RT ? Z.potG || 0 : chefe ? 600 : 900)) { tecla(cfg.teclaHp, !!RT); Z.potT = agora(); Z.potG = sorteia(); }
    if (C.d.st != null && C.d.st < cfg.stPct && (!RT || pronta('.rcb-pot.rcb-stp')) && agora() - (Z.stT || 0) >= (RT ? Z.stG || 0 : 3000)) { tecla(cfg.teclaSt, !!RT); Z.stT = agora(); Z.stG = sorteia(); }
    Z.mpMax = Math.max(Z.mpMax || 0, C.d.mana || 0);
    if (Z.mpMax && C.d.mana / Z.mpMax * 100 < cfg.mpPct && (!RT || pronta('.rcb-pot.rcb-mp')) && agora() - (Z.mpT || 0) >= (RT ? Z.mpG || 0 : 1500)) { tecla(cfg.teclaMp, !!RT); Z.mpT = agora(); Z.mpG = sorteia(); }
  }

  // ====================== MODO ASSISTÊNCIA (v1.1) ======================
  // Você anda e decide tudo; o bot só bebe poções e, com inimigo perto, solta as skills e os buffs.
  const A = {}; let assistStatus = '';
  const lista = s => String(s || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  function assistir() {
    const C = ctx(); if (!C || !C.M.dungeon) { assistStatus = 'fora da dungeon (aguardando)'; return; }
    if (C.d.morto) { assistStatus = 'morto'; return; }
    const chefe = chefeVivo(C);
    cuidaVida(C, !!(chefe && Math.hypot(chefe.x - C.d.x, chefe.y - C.d.y) < 420), A);
    let pd = 1e9; for (const m of vivos(C)) pd = Math.min(pd, Math.hypot(m.x - C.d.x, m.y - C.d.y));
    if (pd > 260) { assistStatus = 'sem inimigo perto'; return; }
    const sk = lista(cfg.skillsChefe);
    if (sk.length && agora() - (A.skT || 0) > 350) { A.skI = ((A.skI || 0) + 1) % sk.length; tecla(sk[A.skI]); A.skT = agora(); }
    if (agora() - (A.bfT || 0) > 20000) { for (const b of lista(cfg.buffsChefe)) tecla(b); A.bfT = agora(); }
    assistStatus = 'soltando skills' + (chefe ? ' (chefe)' : '');
  }
  function ligaAssist(on) {
    cfg.assist = on; salvaCfg();
    if (on && est.ligado) liga(false); // os dois juntos brigariam
    log(on ? 'ASSISTÊNCIA ligada — você anda, eu solto skills e poções' : 'assistência desligada'); ui.atualiza();
  }

  function clicaFim() {
    // painel de vitória (100%): botão "Sair da ..." que NÃO é o do HUD
    const hud = doc.querySelector('.vt-chefe-hud');
    const bs = [...doc.querySelectorAll('button')].filter(b => b.offsetParent && /^Sair d/i.test(b.textContent.trim()) && !(hud && hud.contains(b)));
    if (bs.length) { VTAHK.clique(bs[0]); return true; }
    return false;
  }
  function clicaDestravar() { const b = [...doc.querySelectorAll('.vt-chefe-hud button')].find(b => /Destravar/i.test(b.textContent)); if (b && !b.disabled) { VTAHK.clique(b); return true; } return false; }

  let status = '';
  // Desistir de uma partida. Em Chefes + Dungeon o bot sai da Dungeon e volta aos chefes;
  // no modo Dungeon puro ele pausa dentro da partida, como antes, para você conferir.
  function pausarDg(C, motivo) {
    segura([]); if (C.d.auto) autoJogo(C.V, false);
    status = motivo; log(motivo);
    D.controle = null;
    if (RT?.modoBase?.() === 'chefesDungeon') {
      D.desistiu = motivo;
      if (!D.saindo) D.saindo = { t: agora(), clique: -Infinity };
      return true;
    }
    if (RT) RT.pausar(motivo); else terminar(motivo);
    return true;
  }
  function confirmarSaida() {
    const box = doc.getElementById?.('cfmBox');
    if (!box || box.offsetParent === null) return false;
    if (!/sair|abandon|deixar|tumba|dungeon|masmorra|galeria|fornalha/i.test(box.innerText || box.textContent || '')) return false;
    const sim = box.querySelector('#cfmYes'); if (!sim) return false;
    VTAHK.clique(sim); return true;
  }
  function sairDesistindo(C) {
    segura([]); if (C.d.auto) autoJogo(C.V, false);
    status = 'saindo da Dungeon: ' + D.desistiu;
    if (confirmarSaida()) { log('confirmei a saída da Dungeon'); return true; }
    if (agora() - D.saindo.clique >= 3000) { D.saindo.clique = agora(); sairDg(); }
    if (agora() - D.saindo.t > LIMITE.saidaMs) {
      const motivo = 'Não consegui sair da Dungeon depois de desistir: ' + D.desistiu;
      D.saindo = null; log(motivo); if (RT) RT.pausar(motivo); else terminar(motivo);
    }
    return true;
  }
  // Vigia da partida. Progresso é só avanço de objetivo: % do HUD, moedas, baús, texto "Falta",
  // alavanca/placa/moeda acionada, parede confirmada, dano em quebrável ou no chefe, passo da rota.
  // Dano em monstro comum não conta, porque monstros que renascem prendiam o bot por 35 min.
  function vigiarRun(C) {
    const t = agora();
    const v = D.controle ||= { t, inicio: D.entrouT ?? t, vistos: new Set(), hp: new Map(), passo: -1 };
    const registrar = k => { if (!v.vistos.has(k)) { v.vistos.add(k); v.t = t; } };
    registrar('pct:' + pct());
    const bh = bausHud(); if (bh) registrar('baus:' + bh.n);
    const mh = hudTxt().match(/Moedas\s*(\d+)\//); if (mh) registrar('moedas:' + mh[1]);
    registrar('falta:' + falta().replace(/\(.*$/, '').trim());
    const i = D.repro?.indice() ?? -1;
    if (i > v.passo) { v.passo = i; v.t = t; }
    const falsas = C.dg.falsas || {};
    for (const a of C.arm) if (a.ativa && ['alavanca','bau','moeda','peso'].includes(a.t) && !Object.hasOwn(falsas, a.id)) registrar(a.t+':'+a.id);
    for (const q of D.quebras?.values() || []) if (q.confirmado) registrar('q:'+q.id);
    const chefe = chefeVivo(C);
    for (const m of C.V._inim()) {
      const id = idInimigo(m), hp = m.stats?.hp;
      if (id == null || !Number.isFinite(hp)) continue;
      if (!(m === chefe || m.objeto || String(id).startsWith('q:'))) continue;
      const min = v.hp.get(id);
      if (min != null && hp < min) v.t = t;
      if (min == null || hp < min) v.hp.set(id, hp);
    }
    const passo = D.repro ? ' · passo ' + (i + 1) : '';
    if (t - v.inicio > LIMITE.runMs)
      return pausarDg(C, 'Dungeon passou de ' + Math.round(LIMITE.runMs / 60000) + ' min · ' + C.M.nome + passo + ' · ' + falta().slice(0, 120));
    if (t - v.t < LIMITE.semProgressoMs) return false;
    return pausarDg(C, 'Dungeon sem progresso há ' + Math.round(LIMITE.semProgressoMs / 1000) + ' s · ' + C.M.nome + passo + ' · ' + (D.alvo?.id || status) + ' · ' + falta().slice(0, 120));
  }
  function camarasPendentes() {
    const m=falta().match(/(\d+)\s+c[âa]maras? secretas?/i);
    return m ? +m[1] : null;
  }
  // Orçamento por objetivo. Esgotado, o objetivo sai da fila até o próximo marco real.
  function falhaObjetivo(a) {
    const limite = ['bau','moeda','secreta'].includes(a.t) ? LIMITE.tentativasPremio
      : a.t === 'alavanca' ? LIMITE.tentativasAlavanca : 0;
    if (!limite) return false;
    const tentativas = D.tentativas ||= new Map(), desistidos = D.desistidos ||= new Set();
    const n = (tentativas.get(a.k) || 0) + 1;
    tentativas.set(a.k, n);
    if (n >= limite) {
      desistidos.add(a.k);
      log(a.t+' '+a.id+' sem confirmação após '+n+' tentativas; só volto a ele se uma passagem nova abrir');
    } else {
      D.ignora.set(a.k, agora() + LIMITE.ignorarMs);
      log(a.t+' '+a.id+' sem confirmação ('+n+'/'+limite+'); tento de novo depois');
    }
    return true;
  }
  // Quebrável ou estátua que não responde sai da fila; o resto da partida continua.
  function desistirObjetivo(alvo, motivo) {
    segura([]);
    (D.desistidos ||= new Set()).add(alvo.k || (alvo.t+':'+alvo.id));
    if (D.alvo?.k === alvo.k || D.alvo?.id === alvo.id) D.alvo = null;
    if (alvo.t === 'quebra') D.quebra = null;
    if (alvo.t === 'peso') D.peso = null;
    D.rota = null; D.ultPos = null;
    status = motivo; log(motivo + ' · sigo com os outros objetivos');
    return true;
  }
  // Marco: algo que só acontece uma vez por partida e pode liberar caminho novo.
  function marco(C, chave) {
    if (!D.marcos) D.marcos = new Set();
    if (D.marcos.has(chave)) return false;
    D.marcos.add(chave);
    // Uma passagem nova pode dar acesso a um lado melhor da parede ou da estátua: tudo volta à fila.
    // No jogo, a Q1 só ficou ao alcance depois de outras alavancas; desistir dela para sempre perdia a câmara.
    D.tentativas?.clear(); D.desistidos?.clear(); D.ignora.clear();
    D.semAlvoT = 0; D.rota = null; gradeCache = null;
    return true;
  }
  function observarMarcos(C) {
    const falsas = C.dg.falsas || {};
    for (const a of C.arm) if (a.ativa && a.id != null && !Object.hasOwn(falsas, a.id) &&
        (a.t === 'alavanca' || a.t === 'peso') && !D.marcos?.has(a.t+':'+a.id)) {
      if (D.marcos) marco(C, a.t+':'+a.id); else (D.marcos = new Set()).add(a.t+':'+a.id);
    }
  }
  // O HUD só diz quantas câmaras secretas faltam. Quando o número cai, a câmara feita é a que contém
  // o personagem. No jogo (20/12), a s2 foi feita de passagem ao pegar o baú B9, e o bot ficou 80 s
  // tentando "confirmar" a s2 enquanto a câmara que faltava era outra.
  function observarCamaras(C) {
    const n = camarasPendentes();
    if (n == null) return;
    if (D.camarasN == null || n > D.camarasN) { D.camarasN = n; return; }
    let feitas = D.camarasN - n; D.camarasN = n;
    if (feitas <= 0) return;
    const zonas = (C.dg.secretas || []).filter(z => Number.isFinite(z[0]) && Number.isFinite(z[1]) && !D.feitos.has('secreta:'+z[3]))
      .map(z => ({ id: z[3], d: Math.hypot(z[0]-C.px, z[1]-C.py) - (z[2] || 80) })).filter(z => z.d <= 48).sort((a, b) => a.d - b.d);
    for (const z of zonas) {
      if (feitas-- <= 0) break;
      D.feitos.add('secreta:'+z.id); log('câmara secreta confirmada ' + z.id + ' (contador do HUD)');
    }
  }
  // O contador "Baús N/T" é global. Um aumento só confirma o baú que está ao lado do personagem,
  // e nunca um baú que o minimapa ainda mostra fechado.
  function observarBaus(C) {
    const b = bausHud(); if (!b) return;
    if (D.bausN == null || b.n < D.bausN) { D.bausN = b.n; return; }
    let novos = b.n - D.bausN; D.bausN = b.n;
    if (novos <= 0) return;
    const candidatos = C.arm.filter(a => a.t === 'bau' && !D.feitos.has(a.id+'@'+a.x+','+a.y) && !pontoDoMapa(C,'bau',a.x,a.y))
      .map(a => ({ a, d: Math.hypot(a.x-C.px, a.y-C.py) })).filter(z => z.d <= 80).sort((x, y) => x.d - y.d);
    for (const { a } of candidatos) {
      if (novos-- <= 0) break;
      D.feitos.add(a.id+'@'+a.x+','+a.y); log('baú confirmado ' + a.id + ' (contador do HUD)');
    }
  }
  // Alavanca: pisar no centro e esperar o jogo marcar "ativa". Sem resposta, sair do gatilho e
  // entrar de novo (até 3 vezes por tentativa). Nunca dá a alavanca por feita sem o jogo confirmar.
  function acionarAlavanca(C, alvo) {
    const a = C.arm.find(x => x.t === 'alavanca' && String(x.id) === String(alvo.id));
    if (!a || a.ativa) { segura([]); if (a?.ativa) log('alavanca confirmada ' + alvo.id); D.alvo = null; D.rota = null; D.lev = null; return true; }
    if (!D.lev || D.lev.k !== alvo.k) D.lev = { k: alvo.k, entradas: 0, chegou: null, voltar: null, ox: C.px, oy: C.py };
    const L = D.lev, d = Math.hypot(a.x-C.px, a.y-C.py);
    if (L.voltar) {
      if (d >= 40) { L.voltar = null; D.rota = null; }
      else {
        if (!andaAte(C, L.voltar, 'recuo:' + alvo.k)) L.voltar = null;
        status = 'saindo do gatilho de ' + alvo.id; return true;
      }
    }
    if (d <= 10) {
      segura([]); status = 'confirmando alavanca ' + alvo.id;
      if (L.chegou == null) L.chegou = agora();
      if (agora()-L.chegou > 1500) {
        L.chegou = null; L.entradas++;
        if (L.entradas >= 3) { log('alavanca ' + alvo.id + ' não ativou após 3 entradas'); falhaObjetivo(alvo); D.alvo = null; D.rota = null; D.lev = null; return true; }
        L.voltar = recuoDe(C, a, L);
        if (!L.voltar) { falhaObjetivo(alvo); D.alvo = null; D.rota = null; D.lev = null; }
      }
      return true;
    }
    L.chegou = null;
    if (!andaAte(C, a, 'alavanca:' + alvo.k, d < 40 ? L : undefined)) {
      log('sem caminho p/ alavanca ' + alvo.id); falhaObjetivo(alvo); D.alvo = null; D.lev = null; segura([]); return true;
    }
    status = 'indo: alavanca ' + alvo.id;
    return true;
  }
  // Ponto livre a 48 px da alavanca, preferindo o lado de onde o personagem veio.
  function recuoDe(C, a, L) {
    const { W, H, g } = grade(C.M, gruposAbertos(C));
    const livre = (x,y) => [[0,0],[-10,0],[10,0],[0,-6],[0,6]].every(([dx,dy]) => {
      const xx = Math.floor((x+dx)/S), yy = Math.floor((y+dy)/S);
      return xx >= 0 && yy >= 0 && xx < W && yy < H && !g[yy*W+xx];
    });
    const vx = L.ox-a.x, vy = L.oy-a.y, n = Math.hypot(vx, vy);
    const dirs = [n > 1 ? [vx/n, vy/n] : null, [0,1], [0,-1], [1,0], [-1,0]].filter(Boolean);
    for (const [ux, uy] of dirs) { const p = { x: a.x+ux*48, y: a.y+uy*48 }; if (livre(p.x, p.y)) return p; }
    return null;
  }
  async function passoDg() {
    const C = ctx(); if (!C || !C.M.dungeon) return;
    if (D.saindo) return sairDesistindo(C);
    if (DUNGEONS[cfg.dungeon]?.objetos && (!C.mini || C.M === C.base)) { pausarDg(C, 'Tumba: leitura do mapa ao vivo indisponível'); return; }
    if (vigiarRun(C)) return;
    if (C.d.morto) { D.ultPos = null; D.quebra = null; segura([]); if (!D.morreuT) { D.morreuT = agora(); log('morri — esperando voltar'); } status = 'morto'; return; }
    D.morreuT = 0;
    const chefe = chefeVivo(C);
    const naLutaChefe = chefe && Math.hypot(chefe.x - C.d.x, chefe.y - C.d.y) < 420;
    cuidaVida(C, naLutaChefe);

    // terminou?
    if (pct() >= 100) {
      segura([]); if (C.d.auto) autoJogo(C.V, false);
      D.venceu = true;
      if (agora() - D.fimClicado > 3000) { if (clicaFim()) { D.fimClicado = agora(); log('dungeon 100% — saindo com o prêmio'); } }
      status = '100% — saindo'; return;
    }
    if (entradaDaDungeon(C)) return;
    observarQuebras(C); observarMarcos(C); observarBaus(C); observarCamaras(C);
    if (D.entrandoChefe && entrarCamaraChefe(C, chefe)) return;
    if (!D.alvo && !D.pendente && (!DUNGEONS[cfg.dungeon]?.objetos || D.reproFim || camaraChefe(C)?.dentro ||
        (chefe && naLutaChefe && caminho(C.M,gruposAbertos(C),C.px,C.py,chefe.x*C.k,chefe.y*C.k,[]))) &&
        entrarCamaraChefe(C, chefe)) return;
    if (D.alvo?.t === 'chefe' && entrarCamaraChefe(C, chefe)) return;
    if (D.alvo?.t === 'quebra') return controlarQuebra(C,D.alvo);

    // luta: inimigo perto -> automático do jogo
    const mimicos = new Set(cfg.dungeon === 'tumba' ? (C.dg.mimicos || []).map(m => 'q:' + m.id) : []);
    const vs = vivos(C).filter(m => !mimicos.has(String(idInimigo(m))) && !m.objeto && !String(idInimigo(m)).startsWith('q:')); let perto = null, pd = 1e9;
    for (const m of vs) { const dd = Math.hypot(m.x - C.d.x, m.y - C.d.y); if (dd < pd) { pd = dd; perto = m; } }
    if (perto && pd < 220 && (!DUNGEONS[cfg.dungeon]?.objetos ||
        (caminho(C.M,gruposAbertos(C),C.px,C.py,perto.x*C.k,perto.y*C.k,[])?.custo ?? Infinity)<520)) {
      segura([]); if (D.peso) D.peso.fase = 'aproximar'; if (!C.d.auto) autoJogo(C.V, true); D.lutaAte = agora() + 1200; status = 'lutando: ' + (perto.name || perto.kind); D.ultPos = null;
      if (RT) RT.atacar();
      if (!RT && naLutaChefe) { // reforço no chefe: skills + buffs
        const sk = cfg.skillsChefe.split(',').map(x => x.trim()).filter(Boolean);
        if (sk.length && agora() - (D.skT || 0) > 350) { D.skI = ((D.skI || 0) + 1) % sk.length; tecla(sk[D.skI]); D.skT = agora(); }
        if (agora() - (D.bfT || 0) > 20000) { for (const b of cfg.buffsChefe.split(',').map(x => x.trim()).filter(Boolean)) tecla(b); D.bfT = agora(); }
        status = 'chefe: ' + (perto.name || '') + ' ' + Math.round(perto.stats.hp / perto.stats.base.maxHP * 100) + '%';
      }
      return;
    }
    if (agora() < D.lutaAte) { status = 'pegando drops'; return; } // deixa o automático pegar o que caiu
    if (C.d.auto) autoJogo(C.V, false);
    if (D.alvo?.t === 'peso') return controlarPeso(C, D.alvo);
    // 1.9.0: nas Dungeons que o bot conhece (Tumba, Galeria, Fornalha) quem decide é o planejador
    // de objetivos. A gravação vira conhecimento (onde você ficou ao quebrar cada parede), não roteiro.
    // A rota gravada só conduz Dungeons sem perfil automático.
    if (!DUNGEONS[cfg.dungeon] && await seguirModelo(C)) return;
    if (D.alvo?.t === 'alavanca') return acionarAlavanca(C, D.alvo);

    // chegou em cima do alvo. Baú não muda "ativa": confere pelo contador "Baús N/8" do HUD
    if (D.alvo && Math.hypot(D.alvo.x - C.px, D.alvo.y - C.py) < 26) {
      if (!D.alvo.chegou) D.alvo.chegou = agora();
      else if (agora() - D.alvo.chegou > (D.alvo.t === 'bau' ? 1500 : 4000)) {
        if (D.alvo.t === 'bau') {
          const ponto = pontoDoMapa(C,'bau',D.alvo.x,D.alvo.y);
          if (ponto?.feito || (!ponto && D.feitos.has(D.alvo.k))) { D.feitos.add(D.alvo.k); log('baú confirmado ' + D.alvo.id); }
          else falhaObjetivo(D.alvo);
        } else if (D.alvo.t === 'moeda') { falhaObjetivo(D.alvo); }
        else if (D.alvo.t === 'secreta') {
          const n=camarasPendentes();
          if (pontoDoMapa(C,'secreta',D.alvo.x,D.alvo.y)?.feito ||
              (n!==null && n<D.alvo.camarasAntes)) D.feitos.add(D.alvo.k);
          else falhaObjetivo(D.alvo);
        }
        else { D.ignora.set(D.alvo.k, agora() + (D.alvo.t === 'chefe' ? 8000 : 60000)); log('nada em ' + D.alvo.id); }
        D.alvo = null; D.rota = null;
      }
    }

    const L = listaAlvos(C).filter(a=>!D.reproApoioAte || a.pri===0);
    if (D.alvo && D.alvo.t !== 'chefe' && !L.find(a => a.k === D.alvo.k)) { log('ok: ' + D.alvo.t + ' ' + D.alvo.id); D.alvo = null; D.rota = null; }
    if (D.alvo && agora() - D.alvoT > (['moeda','bau'].includes(D.alvo.t) ? 16000 : 40000)) { log('demorou, pulando ' + D.alvo.t + ' ' + D.alvo.id); if (!falhaObjetivo(D.alvo)) D.ignora.set(D.alvo.k, agora() + 45000); D.alvo = null; D.rota = null; D.lev = null; }

    if (!D.alvo) {
      const ab = gruposAbertos(C); let best = null, bc = Infinity;
      const exigeQuebra = /quebráve/i.test(falta());
      for (const a of L) { const r = a.t === 'quebra' ? rotaQuebra(C,a) : caminho(C.M, ab, C.px, C.py, a.x, a.y, perigos(C, a.id)); if (!r) continue; const c = r.custo + (exigeQuebra && a.pri>0 ? 100000 : r.custo < PERTO_CUSTO ? 0 : a.pri * 300); if (c < bc) { bc = c; best = a; } }
      if (!best && !D.reproApoioAte && (/chefe/.test(falta()) || chefe)) {
        const cp = C.M.chefePos || [0, 0]; const ch = chefe;
        const x = ch ? ch.x * C.k : cp[0], y = ch ? ch.y * C.k : cp[1];
        if (caminho(C.M, ab, C.px, C.py, x, y, [])) best = { k: 'chefe', id: 'chefe', t: 'chefe', x, y };
      }
      if (!best) {
        segura([]); status = 'sem alvo alcançável';
        if (!D.semAlvoT) D.semAlvoT = agora();
        if (agora() - D.semAlvoT > 90000) {
          if (RT) return pausarDg(C,'Dungeon sem rota por 90 s · '+falta().slice(0,120));
          else { log('nada mais alcançável há 90 s — saindo da dungeon'); sairDg(); }
        }
        return;
      }
      D.semAlvoT = 0; D.ultPos = null; D.alvo = best; if (best.t==='secreta') best.camarasAntes=camarasPendentes(); D.alvoT = agora(); D.rota = null; log('indo: ' + best.t + ' ' + best.id);
    }
    if (D.alvo.t === 'chefe') { const ch = chefeVivo(C); if (ch) { D.alvo.x = ch.x * C.k; D.alvo.y = ch.y * C.k; } }
    if (D.alvo.t === 'peso') return controlarPeso(C, D.alvo);
    if (D.alvo.t === 'quebra') return controlarQuebra(C,D.alvo);
    if (D.alvo.t === 'alavanca') return acionarAlavanca(C, D.alvo);

    const ok = andaAte(C, D.alvo, D.alvo.k);
    if (!ok) { log('sem caminho p/ ' + D.alvo.t + ' ' + D.alvo.id); if (!falhaObjetivo(D.alvo)) D.ignora.set(D.alvo.k, agora() + 30000); D.alvo = null; segura([]); return; }

    // travado de verdade: tenta destravar
    if (agora() - D.paradoT >= 9000 && agora() - D.destravT >= 30000 &&
        agora() - (D.buscaDestravarT ?? -Infinity) >= 1000) {
      D.buscaDestravarT = agora();
      if (clicaDestravar()) {
        segura([]); D.destravT = agora(); D.rota = null; D.ultPos = null;
        status = 'travado — Destravar'; log(status); return;
      }
    }
    status = 'indo: ' + D.alvo.t + ' ' + D.alvo.id;
  }

  // ---------- Rota gravada (modelo) ----------
  // Segue o trajeto da partida manual. Lutas continuam com o bloco de combate acima.
  // Terminada ou sem conseguir avançar, o motor automático assume o que faltar.
  async function botaoHud(textoBotao) {
    const alvo = String(textoBotao || '').replace(/\s+/g, ' ').trim().toLowerCase();
    const b = [...doc.querySelectorAll('.vt-chefe-hud button')].find(x => x.offsetParent !== null && !x.disabled &&
      (x.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase().includes(alvo));
    if (!b) return false;
    VTAHK.clique(b);
    const texto = () => (b.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
    await VTAHK.aguardar(() => !b.isConnected || b.offsetParent === null || b.disabled || !texto().includes(alvo), 300);
    return true;
  }
  function cliqueCampo(C, u, v) {
    const cv = [...C.f.document.querySelectorAll('canvas')].sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
    if (!cv) return false;
    const r = cv.getBoundingClientRect(), x = r.left + u * r.width, y = r.top + v * r.height;
    const W = C.f;
    const sintetico = () => {
      const o = { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerId: 1, isPrimary: true };
      for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'])
        cv.dispatchEvent(t.startsWith('pointer') ? new W.PointerEvent(t, o) : new W.MouseEvent(t, o));
    };
    VTAHK.cliquePonto(W, x, y, sintetico);
    return true;
  }
  function confirmado(C,obj) {
    // Alavanca falsa acionada na gravação não é objetivo: o bot nunca a puxa e segue a rota.
    if (obj.t==='alavanca' && Object.hasOwn(C.dg.falsas || {}, obj.id)) return true;
    if (obj.t==='quebra') return [...(D.quebras?.values() || [])].some(q=>String(q.id)===obj.id && q.confirmado);
    return C.arm.some(a=>a.t===obj.t && String(a.id)===obj.id &&
      (a.ativa || pontoDoMapa(C,a.t,a.x,a.y)?.feito));
  }
  function objetivoDaRota(C,p) {
    if (!p || p.m!==C.M.nome) return false;
    const i=D.repro.indice();
    if (D.pendente && confirmado(C,D.pendente.obj)) {
      log('rota · confirmado '+D.pendente.obj.id);
      D.pendente=null; D.rota=null; D.ultPos=null;
    }
    if (!D.pendente) {
      if (p.obj && confirmado(C,p.obj)) return false;
      let obj=p.obj;
      if (!obj) {
        // Modelos antigos só têm coordenadas. Reconhecer uma alavanca no trecho
        // percorrido pelo jogador, sem escolher outra só porque fica perto.
        const ant=D.modelo.passos[i-1];
        const a=ant?.m===p.m ? ant : p;
        const dx=p.x-a.x,dy=p.y-a.y;
        const proxima=C.arm.filter(x=>x.t==='alavanca' && !x.ativa && x.id!=null &&
          !Object.hasOwn(C.dg.falsas || {},x.id) &&
          (!C.dg.seq?.includes(x.id) || x.id===C.dg.seq.find(id=>!C.arm.some(b=>b.id===id && b.ativa))) && !pontoDoMapa(C,x.t,x.x,x.y)?.feito).map(x=>{
            const u=Math.max(0,Math.min(1,((x.x-a.x)*dx+(x.y-a.y)*dy)/(dx*dx+dy*dy||1)));
            return {x,u,dist:Math.hypot(x.x-a.x-u*dx,x.y-a.y-u*dy)};
          }).filter(z=>z.dist<=22 && Math.hypot(z.x.x-C.px,z.x.y-C.py)<110)
          .sort((a,b)=>a.u-b.u)[0];
        if (proxima) obj={t:'alavanca',id:String(proxima.x.id)};
        else {
          const plano=DUNGEONS[cfg.dungeon]?.pesos?.find(w=>{
            const placa=C.arm.find(a=>a.id===w.id), bloco=C.arm.find(a=>a.id===w.objeto);
            return placa && !placa.ativa && bloco && Math.hypot(bloco.x-p.x,bloco.y-p.y)<52 &&
              Math.hypot(bloco.x-C.px,bloco.y-C.py)<120;
          });
          if (plano) {
            D.alvo={k:'peso:'+plano.id,t:'peso',id:plano.id,peso:plano}; D.alvoT=agora();
            return controlarPeso(C,D.alvo);
          }
          const parede=[...(D.quebras?.values() || [])].find(q=>!q.confirmado &&
            Math.hypot(q.x-C.px,q.y-C.py)<180 && Math.hypot(q.x-p.x,q.y-p.y)<95 &&
            C.base.blocks.some(b=>b.grupo===q.id));
          if (!parede) return false;
          obj={t:'quebra',id:String(parede.id)};
        }
      }
      D.pendente={obj,t:agora(),tentativas:0};
      log('rota · passo '+(i+1)+' aguarda '+obj.t+' '+obj.id);
    }
    const pend=D.pendente, obj=pend.obj;
    const alvo=listaAlvos(C).find(a=>a.t===obj.t && String(a.id)===obj.id);
    if (alvo?.t==='quebra') { D.alvo=alvo; D.alvoT=agora(); return controlarQuebra(C,alvo); }
    if (agora()-pend.t>12000) {
      if (++pend.tentativas>=3) return pausarDg(C,'Rota · passo '+(i+1)+' sem confirmação de '+obj.t+' '+obj.id);
      D.rota=null; D.ultPos=null; gradeCache=null; pend.t=agora(); segura([]);
      log('rota · recalculando acesso a '+obj.id);
    }
    if (!alvo) { segura([]); status='aguardando '+obj.t+' '+obj.id; return 'bloqueado'; }
    const d=Math.hypot(alvo.x-C.px,alvo.y-C.py);
    if (d<=10) {
      segura([]); status='confirmando alavanca '+obj.id;
      if (pend.chegou==null) pend.chegou=agora();
      if (agora()-pend.chegou>1800 && pend.tentativas<2) {
        pend.voltar=true; pend.chegou=null; pend.tentativas++; D.rota=null;
      }
    }
    if (pend.voltar && d>=32) { pend.voltar=false; D.rota=null; }
    if (pend.voltar) {
      const ref=D.modelo.passos.slice(Math.max(0,i-12),i).reverse().find(r=>r.m===p.m && Math.hypot(r.x-alvo.x,r.y-alvo.y)>=38);
      if (!ref || !andaAte(C,ref,'recuar:'+obj.id)) pend.voltar=false;
    } else if (d>10 && !andaAte(C,alvo,'acionar:'+obj.id,pend)) { segura([]); return 'bloqueado'; }
    return true;
  }
  const APOIO_MS = 12000;   // tempo que o automático tem para resolver um obstáculo da rota
  async function seguirModelo(C) {
    if (!MOD || !modelos?.usar() || D.reproFim) return false;
    // Durante o apoio o automático age (quebráveis, alavancas, estátuas). Depois a rota repete o mesmo passo.
    if (D.reproApoioAte) {
      const resolvido = (D.pendente && confirmado(C,D.pendente.obj)) || (D.reproApoioFeitos != null && D.feitos.size > D.reproApoioFeitos && !D.alvo);
      if (agora() < D.reproApoioAte && !resolvido) return false;
      D.reproApoioAte = 0; D.alvo = null; D.rota = null; D.ultPos = null; segura([]);
      const j = D.repro.ressincronizar(C, obj => confirmado(C,obj));
      log('rota gravada retomada no ponto ' + (j + 1) + (resolvido ? ' (obstáculo resolvido)' : ''));
    }
    if (!D.repro) {
      const m = modelos.porMapa(C.M.nome) || modeloDe(cfg.dungeon);
      if (!m) { D.reproFim = 'sem'; return false; }
      D.modelo = m; D.repro = MOD.criarReprodutor(m); D.reproNome = m.nome;
      log('seguindo a rota gravada de ' + m.nome + ' (' + m.passos.length + ' passos' + (m.origem === 'embutido' ? ', modelo compartilhado' : '') + ')');
    }
    const alvoRota = objetivoDaRota(C,D.repro.atual());
    if (alvoRota===true) return true;
    const r = alvoRota==='bloqueado' ? 'travado' : await D.repro.passo(C, { confirmado: obj=>confirmado(C,obj), andaAte, segura, log, destravar: clicaDestravar, botao: botaoHud, clique: (u, v) => cliqueCampo(C, u, v) });
    if (r === 'travado') {
      const i = D.repro.indice();
      D.reproTravas = D.reproTravas || {};
      D.reproTravas[i] = (D.reproTravas[i] || 0) + 1;
      if (D.reproTravas[i] > 3) return pausarDg(C,'Rota presa no passo '+(i+1)+' · '+(D.pendente?.obj.id || falta().slice(0,120)));
      D.reproApoioAte = agora() + APOIO_MS; D.reproApoioFeitos = D.feitos.size; D.rota = null; D.ultPos = null; segura([]);
      log('rota gravada parada no ponto ' + (i + 1) + '; o automático resolve o obstáculo');
      return false;
    }
    if (r === 'fim' || r === 'falhou') {
      D.reproFim = r; D.rota = null; D.ultPos = null; segura([]);
      log(r === 'fim' ? 'rota gravada concluída; o automático cuida do que faltar' : 'rota gravada travou; voltando ao modo automático');
      return false;
    }
    status = 'rota gravada · ' + D.repro.progresso() + '% · ' + r;
    return true;
  }
  // 1.6.2: moeda, baú ou câmara a até ~250 px de caminho é pega na hora, sem a penalidade de prioridade.
  // Antes o bot largava o que estava ao lado para ir a uma alavanca longe e depois voltava.
  const PERTO_CUSTO = 250;
  function sairDg() { const b = [...doc.querySelectorAll('.vt-chefe-hud button')].find(b => /^Sair/i.test(b.textContent.trim())); if (b) VTAHK.clique(b); }

  // ====================== ENTRAR NA DUNGEON ======================
  function chavesTxt() { const e = [...doc.querySelectorAll('*')].find(e => e.children.length < 3 && !e.closest('#arc-dgbot') && /Chaves de hoje:\s*\d+\/\d+/.test(e.textContent || '') && e.textContent.length < 120); return e ? e.textContent : ''; }
  function chavesRestantes() { const t = chavesTxt(); const m = t.match(/Chaves de hoje:\s*(\d+)\/\d+(?:\s*·\s*\+(\d+)\s*extra)?/); return m ? (+m[1]) + (+(m[2] || 0)) : null; }

  async function abreModal() {
    if (root.ARC_DUNGEONS_ABERTA && root.ARC_DUNGEONS_ABERTA()) return true;
    try { root.ARC_DUNGEONS_ABRIR(); } catch (e) {}
    for (let i = 0; i < 20; i++) { await sleep(250); if ([...doc.querySelectorAll('.amk-carta')].some(c => c.offsetParent)) return true; }
    return false;
  }
  function fechaModal() { const b = [...doc.querySelectorAll('button')].find(b => b.offsetParent && /^Fechar$/.test((b.getAttribute('aria-label') || b.title || b.textContent || '').trim())); if (b) VTAHK.clique(b); }

  async function entrar() {
    const info = listaDgs()[cfg.dungeon]; if (!info) { log('dungeon desconhecida: ' + cfg.dungeon); return 'erro'; }
    if (!suportada(cfg.dungeon)) { log(info.nome + ': o modo automático ainda não sabe fazer essa — grave um modelo no Aprendizado ou use a Assistência (F7)'); return 'naosuportada'; }
    if (!await abreModal()) { log('não abriu a janela de dungeons'); return 'erro'; }
    const nome = info.nome.toUpperCase();
    const tiers = [...doc.querySelectorAll('*')].filter(e => e.children.length === 0 && e.offsetParent && /^TIER [1-4]$/i.test(e.textContent.trim()));
    for (const te of tiers) {
      const cartaDaDungeon = () => [...doc.querySelectorAll('.amk-carta')].find(c => c.offsetParent && c.innerText.toUpperCase().includes(nome));
      VTAHK.clique(te.closest('button') || te.parentElement);
      const apareceu = await VTAHK.aguardar(() => !!cartaDaDungeon(), 300);
      if (!apareceu) await sleep(150);
      const carta = cartaDaDungeon();
      if (!carta) continue;
      const b = [...carta.querySelectorAll('button')].find(b => b.offsetParent);
      const txt = b ? b.textContent.trim() : '';
      // 3.43.32: com 0 chaves a carta mostra "Sem chaves" em vez de "Entrar"; antes isso virava
      // "A dungeon escolhida está bloqueada agora" em vez de "Acabaram as chaves de hoje".
      if (!b || !/^Entrar$/i.test(txt)) {
        const semChave = /sem chave/i.test(txt) || chavesRestantes() === 0;
        log(info.nome + ': ' + (txt || 'indisponível'));
        fechaModal();
        if (semChave) { log('Acabaram as chaves de hoje.'); return 'semchave'; }
        return txt && /fechad/i.test(txt) ? 'fechada' : 'bloqueada';
      }
      const ch = chavesRestantes();
      if (ch === 0) { fechaModal(); return 'semchave'; }
      VTAHK.clique(b); log('entrando: ' + info.nome + (ch != null ? ' (chaves: ' + ch + ')' : ''));
      if (await VTAHK.aguardar(() => naDungeon(), 300)) return 'ok';
      for (let i = 0; i < 40; i++) {
        if (naDungeon()) return 'ok';
        // 3.43.28: o jogo pode pedir confirmação ("Entrar na Fornalha…?") antes de trocar de mapa.
        const box = doc.getElementById && doc.getElementById('cfmBox');
        if (box && box.offsetParent !== null && /entrar|dungeon|fornalha|galeria|tumba|masmorra/i.test(box.innerText || box.textContent || '')) {
          const sim = box.querySelector('#cfmYes');
          if (sim) { VTAHK.clique(sim); log('confirmei a entrada na dungeon'); await sleep(600); continue; }
        }
        await sleep(500);
      }
      const t = [...doc.querySelectorAll('*')].filter(e => e.offsetParent && e.children.length === 0 && !e.closest('#arc-dgbot') && /chave/i.test(e.textContent) && e.textContent.length < 160).map(e => e.textContent.trim()).pop();
      fechaModal(); log('não entrou' + (t ? ': ' + t : '')); return /sem chave|acabaram|0\//i.test(t || '') ? 'semchave' : 'erro';
    }
    fechaModal(); log('não achei ' + info.nome + ' na janela'); return 'erro';
  }

  function podeForjar() {
    const slug = cfg.dungeon;
    const e = contaItem('essencia_dg_' + slug), r = contaItem('receita_dg_' + slug);
    return { e, r, ok: e >= 6 && r >= 1 };
  }

  // ====================== CICLO PRINCIPAL ======================
  let fase = 'parado', ocupado = false, errosSeguidos = 0;
  async function ciclo() {
    if (RT) {
      est.ligado = RT.canAct('dungeon');
      // Pausado (você, CAPTCHA): ao retomar, a vigia e o limite da partida recomeçam do zero.
      if (!est.ligado) { if (D) { D.ultPos = null; D.controle = null; D.entrouT = agora(); } segura([]); return; }
      if (!naDungeon() && (!RT.prepararColeta() || !RT.prepararModo())) { est.ligado = false; return; }
      if (!est.inicio) { est.inicio = agora(); salvaEst(); }
      if (!naDungeon() && !ocupado && RT.manutencao()) return;
    }
    if (!est.ligado && cfg.assist) { try { assistir(); } catch (e) { if (agora() - (A.errT || 0) > 5000) { log('assistência: ' + e.message); A.errT = agora(); } } return; }
    if (!est.ligado || ocupado) return;
    try {
      if (naDungeon()) {
        if (!D && !suportada(cfg.dungeon)) return terminar('Essa dungeon ainda não é suportada no automático (grave um modelo no Aprendizado ou use a Assistência, F7).');
        if (!D) { novaDg(); est.runs++; salvaEst(); }
        fase = 'dungeon'; ocupado = true;
        try { await passoDg(); } finally { ocupado = false; }
        return;
      }
      // fora da dungeon
      segura([]);
      if (/Jogo em manuten/i.test(doc.body.innerText.slice(0, 5000)) || [...doc.querySelectorAll('*')].some(e => e.children.length === 0 && e.offsetParent && /^Jogo em manuten/i.test(e.textContent.trim()))) return terminar('O jogo entrou em manutenção.');
      if (D) { // acabou uma run
        ocupado = true;
        const venceu = D.venceu, desistiu = !venceu && D.desistiu;
        D = null;
        if (venceu) { est.ok++; } else { est.falhas++; }
        salvaEst();
        log('run terminou ' + (venceu ? '(100%)' : '(incompleta)') + ' — total ' + est.ok + ' ok / ' + est.falhas + ' falhas');
        // Chefes + Dungeon: uma Dungeon por vez. Ao sair, volta a conferir os favoritos.
        if (RT?.modoBase?.() === 'chefesDungeon') {
          // Desistência: volta aos chefes e só tenta Dungeon de novo depois do bloqueio de 30 min.
          if (desistiu) { RT.dgConcluir({ bloqueioMs: 30 * 60000, motivo: 'Dungeon abandonada: ' + desistiu + ' · Dungeon pausada por 30 min' }); log('Chefes + Dungeon · Dungeon abandonada; voltando aos chefes'); }
          else RT.dgConcluir({ motivo: 'Dungeon ' + (venceu ? 'concluída' : 'incompleta') });
          ocupado = false; return;
        }
        if (cfg.ntfyCadaRun) ntfy('Dungeon ' + (venceu ? 'concluida' : 'incompleta'), (listaDgs()[cfg.dungeon] || {}).nome + ' — runs: ' + est.ok + ' ok, ' + est.falhas + ' falhas', venceu ? 'white_check_mark' : 'warning');
        await sleep(2500); ocupado = false; return; // próximo tique segue para entrar de novo
      }
      if (cfg.pararReliquia) { const f = podeForjar(); if (f.ok) return terminar('Relíquia pronta pra forjar: ' + f.e + ' essências + ' + f.r + ' receita.'); }
      if (cfg.maxRuns > 0 && est.ok + est.falhas >= cfg.maxRuns) return terminar('Fiz as ' + cfg.maxRuns + ' runs pedidas.');
      fase = 'entrando'; ocupado = true;
      const r = await entrar(); ocupado = false;
      if (r === 'ok') { errosSeguidos = 0; return; }
      if (r === 'semchave') return terminar('Acabaram as chaves de hoje.');
      if (r === 'naosuportada') return terminar('Essa dungeon ainda não é suportada no automático (use a Assistência, F7).');
      if (r === 'fechada' || r === 'bloqueada') return terminar('A dungeon escolhida está ' + r + ' agora.');
      if (++errosSeguidos >= 4) return terminar('Não consegui entrar na dungeon (4 tentativas).');
      await sleep(4000);
    } catch (e) { ocupado = false; if (e.name !== 'ArcPausa') log('erro: ' + e.message); }
  }
  function terminar(motivo) {
    // Chefes + Dungeon: o fim da Dungeon não pausa o bot. Sem chaves, segue só nos chefes até amanhã.
    if (RT?.modoBase?.() === 'chefesDungeon') {
      segura([]); fase = 'parado';
      const semChaves = /chave/i.test(motivo);
      RT.dgConcluir({ semChaves, bloqueioMs: semChaves ? 0 : 30 * 60000, motivo: motivo + (semChaves ? ' · só chefes globais até amanhã' : ' · Dungeon pausada por 30 min') });
      log('Chefes + Dungeon · ' + motivo);
      if (semChaves) ntfy('ARC: acabaram as chaves', 'Chefes + Dungeon: ' + est.ok + ' Dungeons concluídas hoje. Seguindo só nos chefes globais.', 'key');
      return;
    }
    est.ligado = false; salvaEst(); segura([]); fase = 'parado';
    if (RT) RT.pausar(motivo);
    const nome = (listaDgs()[cfg.dungeon] || {}).nome || cfg.dungeon; const f = podeForjar();
    const msg = motivo + '\n' + nome + ': ' + est.ok + ' concluídas, ' + est.falhas + ' incompletas.' + (f.e >= 0 ? '\nMochila: ' + f.e + '/6 essências, ' + f.r + '/1 receita (abra as Caixas da Dungeon para contar).' : '');
    log('FIM — ' + motivo); ntfy('ARC: acabou as dungeons', msg, 'checkered_flag'); ui.atualiza();
  }
  // acompanha % para saber se venceu
  setInterval(() => { if (D) { const p = pct(); if (p) D.ultPct = p; if (p >= 100) D.venceu = true; } }, 500);

  function liga(on) {
    if (on && cfg.assist) { cfg.assist = false; salvaCfg(); log('assistência desligada (automático assumiu)'); }
    est.ligado = on; if (on) { est.runs = 0; est.ok = 0; est.falhas = 0; est.inicio = agora(); errosSeguidos = 0; log('LIGADO — ' + ((listaDgs()[cfg.dungeon] || {}).nome || cfg.dungeon)); }
    else { if (D) D.ultPos = null; segura([]); try { const C = ctx(); if (C && C.d.auto) autoJogo(C.V, false); } catch (e) {} log('desligado'); }
    salvaEst(); ui.atualiza();
  }

  // ====================== PAINEL ======================
  const ui = (() => {
    let el, logEl, stEl, btn;
    function monta() {
      el = doc.createElement('div'); el.id = 'arc-dgbot';
      el.innerHTML = `
<style>
#arc-dgbot{position:fixed;left:6px;bottom:64px;z-index:99999;width:300px;background:rgba(18,14,10,.92);border:1px solid #8a6a2f;border-radius:6px;color:#e8dcc0;font:11px/1.35 system-ui,sans-serif;box-shadow:0 2px 10px #000a}
#arc-dgbot .h{display:flex;align-items:center;gap:6px;padding:4px 6px;cursor:move;border-bottom:1px solid #5a4520}
#arc-dgbot .h b{color:#f0c060;flex:1}
#arc-dgbot .bt{border:0;border-radius:3px;padding:2px 8px;font-weight:700;cursor:pointer}
#arc-dgbot .on{background:#2e8b3e;color:#fff}#arc-dgbot .off{background:#a83232;color:#fff}
#arc-dgbot .c{padding:5px 6px;display:grid;grid-template-columns:auto 1fr;gap:3px 6px;align-items:center}
#arc-dgbot .c.min{display:none}
#arc-dgbot select,#arc-dgbot input[type=text],#arc-dgbot input[type=number]{background:#2a2118;color:#e8dcc0;border:1px solid #5a4520;border-radius:3px;font:11px system-ui;padding:1px 3px;width:100%;box-sizing:border-box}
#arc-dgbot .st{padding:2px 6px;color:#9fd3ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#arc-dgbot .lg{padding:2px 6px 5px;max-height:70px;overflow:auto;color:#bfb39a;font:10px/1.3 ui-monospace,monospace;white-space:pre-wrap}
#arc-dgbot .lg.min{display:none}
#arc-dgbot .s{grid-column:1/3;display:flex;gap:6px;align-items:center}
</style>
<div class="h"><b>Bot de Dungeons</b><span class="cnt"></span><button class="bt mn" title="minimizar">–</button><button class="bt tg off">DESLIGADO</button></div>
<div class="h" style="cursor:default"><span style="flex:1">Assistência <small style="color:#9a8a6a">(você anda; eu solto skills e poções) · F7</small></span><button class="bt as off">OFF</button></div>
<div class="st">parado (F10 liga/desliga)</div>
<div class="c">
 <span>Dungeon</span><select class="dg"></select>
 <span>Poção vida</span><span class="s"><input type="number" class="hp" min="10" max="95" style="width:52px">% &nbsp; mana <input type="number" class="mp" min="0" max="95" style="width:52px">%</span>
 <span>Skills</span><input type="text" class="sk" title="teclas separadas por vírgula, soltas em rodízio com inimigo perto">
 <span>Buffs</span><input type="text" class="bf" title="teclas separadas por vírgula, a cada 20 s">
 <span>Máx. runs</span><span class="s"><input type="number" class="mx" min="0" style="width:52px"> (0 = até acabar as chaves)</span>
 <label class="s"><input type="checkbox" class="pr"> parar quando der pra forjar a relíquia</label>
 <span>ntfy tópico</span><span class="s"><input type="text" class="nt"><button class="bt tst" style="background:#5a4520;color:#fff">testar</button></span>
 <label class="s"><input type="checkbox" class="nc"> avisar também a cada dungeon</label>
 <span class="s fg" style="grid-column:1/3;color:#c8b27a"></span>
</div>
<div class="lg"></div>`;
      doc.body.appendChild(el);
      const $ = s => el.querySelector(s);
      logEl = $('.lg'); stEl = $('.st'); btn = $('.tg');
      const sel = $('.dg'); const L = listaDgs();
      for (const k of Object.keys(L)) { if (!SUPORTADAS.includes(k)) continue; const o = doc.createElement('option'); o.value = k; o.textContent = L[k].nome; sel.appendChild(o); }
      sel.value = cfg.dungeon; sel.onchange = () => { cfg.dungeon = sel.value; salvaCfg(); atualiza(); };
      const num = (s, k) => { const i = $(s); i.value = cfg[k]; i.onchange = () => { cfg[k] = Math.max(0, +i.value || 0); salvaCfg(); }; };
      num('.hp', 'hpPct'); num('.mp', 'mpPct'); num('.mx', 'maxRuns');
      const chk = (s, k) => { const i = $(s); i.checked = !!cfg[k]; i.onchange = () => { cfg[k] = i.checked; salvaCfg(); }; };
      const txtC = (s, k) => { const i = $(s); i.value = cfg[k]; i.onchange = () => { cfg[k] = i.value.trim(); salvaCfg(); }; };
      txtC('.sk', 'skillsChefe'); txtC('.bf', 'buffsChefe');
      $('.as').onclick = () => ligaAssist(!cfg.assist);
      chk('.pr', 'pararReliquia'); chk('.nc', 'ntfyCadaRun');
      const nt = $('.nt'); nt.value = cfg.ntfyTopico; nt.onchange = () => { cfg.ntfyTopico = nt.value.trim(); salvaCfg(); };
      $('.tst').onclick = () => { ntfy('ARC: teste', 'Bot de Dungeons conectado. Tópico: ' + cfg.ntfyTopico, 'bell'); log('teste enviado p/ ntfy.sh/' + cfg.ntfyTopico); };
      btn.onclick = () => liga(!est.ligado);
      $('.mn').onclick = () => { el.querySelector('.c').classList.toggle('min'); logEl.classList.toggle('min'); };
      // arrastar
      const h = $('.h'); let dx = 0, dy = 0, arr = false;
      h.addEventListener('mousedown', e => { if (e.target.tagName === 'BUTTON') return; arr = true; const r = el.getBoundingClientRect(); dx = e.clientX - r.left; dy = e.clientY - r.top; e.preventDefault(); });
      root.addEventListener('mousemove', e => { if (!arr) return; el.style.left = (e.clientX - dx) + 'px'; el.style.top = (e.clientY - dy) + 'px'; el.style.bottom = 'auto'; });
      root.addEventListener('mouseup', () => arr = false);
      for (const l of logs.slice(-30)) log2(l);
      atualiza();
    }
    function log2(s) { if (!logEl) return; logEl.textContent += (logEl.textContent ? '\n' : '') + s; const ls = logEl.textContent.split('\n'); if (ls.length > 60) logEl.textContent = ls.slice(-60).join('\n'); logEl.scrollTop = 1e9; }
    function atualiza() {
      if (!el) return;
      btn.textContent = est.ligado ? 'LIGADO' : 'DESLIGADO'; btn.className = 'bt tg ' + (est.ligado ? 'on' : 'off');
      const as = el.querySelector('.as'); as.textContent = cfg.assist ? 'ON' : 'OFF'; as.className = 'bt as ' + (cfg.assist ? 'on' : 'off');
      el.querySelector('.cnt').textContent = (est.ok || est.falhas) ? (est.ok + '✓ ' + est.falhas + '✗') : '';
      const f = podeForjar(); el.querySelector('.fg').textContent = f.e >= 0 ? 'Mochila: ' + f.e + '/6 essências · ' + f.r + '/1 receita' : '';
    }
    function st() { if (!stEl) return; stEl.textContent = est.ligado ? (fase === 'dungeon' ? (pct() + '% · ' + status) : fase) : cfg.assist ? 'assistência: ' + assistStatus : 'parado (F10 automático · F7 assistência)'; }
    return { monta, log: log2, atualiza, st };
  })();

  // ====================== START ======================
  async function start() {
    for (let i = 0; i < 120 && !(root.ARC_DUNGEON && doc.body && campo()); i++) await sleep(500);
    if (!root.ARC_DUNGEON) return; // não é a página do jogo
    iniciando = false;
    if (!RT) ui.monta();
    if (!RT) root.addEventListener('keydown', e => { if (!e.isTrusted) return; if (e.key === 'F10') { e.preventDefault(); liga(!est.ligado); } else if (e.key === 'F7') { e.preventDefault(); ligaAssist(!cfg.assist); } });
    setInterval(ciclo, 80);        // passo rápido (direção por setas precisa ser fino)
    setInterval(() => { if (RT && RT.canAct('dungeon')) RT.status(pct() + '% · ' + (status || fase)); else if (!RT) { ui.st(); ui.atualiza(); } }, 1000);
    if (est.ligado) log('retomando (estava ligado antes de recarregar)');
    root.ARC_DGBOT_V1 = { cfg, est, liga, ligaAssist, log: () => logs.slice(), ctx, caminho, entrar, podeForjar };
  }
  if (RT) {
    RT.registrar('dungeon', {
      // 1.5.1: todas as Dungeons do jogo aparecem, para poder mapear as que ainda não têm rota.
      get dungeons() {
        const lista = listaDgs() || {};
        const ids = [...new Set([...SUPORTADAS, ...Object.keys(lista), ...(modelos ? modelos.listar().map(m => m.chave) : [])])];
        return ids.map(id => {
          const nome = lista[id]?.nome || DUNGEONS[id]?.nome || modeloDe(id)?.nome || id;
          const situacao = modeloDe(id) ? ' · rota gravada' : SUPORTADAS.includes(id) ? ' · automático' : ' · sem rota · mapeie';
          return { id, nome: nome + situacao };
        });
      },
      modelos, MOD,
      emEncontro: naDungeon,
      resumo: () => est.ok + ' concluídas · ' + est.falhas + ' incompletas · ' + pct() + '%',
      vida() {
        const C = ctx();
        if (C && C.M.dungeon) cuidaVida(C, !!chefeVivo(C));
        else RT.core.curar();
      },
      parar() { if (D) { D.ultPos = null; D.peso = null; D.quebra = null; } segura([]); try { const C = ctx(); if (C?.d.auto) autoJogo(C.V, false); } catch (_) {} },
    });
    // Chefes + Dungeon também precisa do motor: a fase Dungeon começa sem recarregar a página.
    if (RT.atividadeAtual() !== 'dungeon' && RT.modoBase?.() !== 'chefesDungeon') return;
  }
  start();
})();

(function () {
    'use strict';
    const VERSAO = '0.4.2';
    const RUN_KEY = 'vtCaptchaRun';
    const BACKUP_KEY = 'vtAuditCaptchaBackup';
    const CFG_KEY = 'vtCfg';
    const IGNORADOS_KEY = 'vtChefesIgnorados';
    const LIMITE_TENTATIVAS_CAPTCHA = 3;
    const ESTADOS_ATIVOS = ['rodando', 'captcha_detectado', 'ocr_em_andamento', 'resposta_enviada', 'aguardando_resultado', 'aguardando_novo_captcha', 'cancelando_chefe'];
    const FALHAS_CAPTCHA = ['imagem_indisponivel', 'token_local_ausente', 'desafio_repetido', 'erro_no_servico_ocr',
        'ocr_absteve', 'desafio_mudou', 'erro_ao_enviar_resposta', 'servico_ocr_indisponivel', 'timeout_ocr',
        'resposta_sem_entrada_observada', 'fechado_sem_entrada_observada', 'imagem_renovada_apos_resposta'];
    const atrasoRespostaCaptcha = (sortear = Math.random) => 200 + Math.floor(sortear() * 801);
    const normalizar = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const texto = (el) => String(el && (el.innerText || el.textContent) || '').replace(/\s+/g, ' ').trim();
    function visivel(el, doc) {
        if (!el || el.hidden) return false;
        const r = el.getBoundingClientRect(), css = doc.defaultView.getComputedStyle(el);
        return r.width > 0 && r.height > 0 && css.visibility !== 'hidden' && css.display !== 'none';
    }
    function detectarCaptcha(doc) {
        const docs = [doc];
        try {
            for (const f of doc.querySelectorAll('iframe')) {
                try { if (f.contentDocument) docs.push(f.contentDocument); } catch (e) {}
            }
        } catch (e) {}
        for (const d of docs) {
            for (const input of d.querySelectorAll('input:not([type="hidden"])')) {
                if (input.closest && input.closest('#vtbox, #arcchat')) continue;   // campos do próprio painel nunca são o CAPTCHA
                if (!visivel(input, d)) continue;
                let el = input.parentElement;
                for (let n = 0; el && n < 6 && el !== d.body; n++, el = el.parentElement) {
                    const t = normalizar(texto(el));
                    if (t.length > 2000) break;
                    if (/captcha|type the numbers in the image|digite os numeros|confirm it.s you|confirme que.*voce/.test(t) &&
                        el.querySelector('canvas, img') && visivel(el, d)) return { container: el, input, doc: d };
                }
            }
        }
        return null;
    }
    function identificarChefe(botao) {
        const linha = botao.closest('.wb-row, [data-boss-id], [data-boss], [data-bossid]');
        if (!linha) return null;
        const id = ['data-boss-id', 'data-boss', 'data-bossid'].map((k) => linha.getAttribute(k)).find((v) => v && v.trim());
        const elNome = linha.querySelector('.wb-name, .wb-nome, [data-boss-name], strong');
        const nome = String(elNome && (elNome.innerText || elNome.textContent) || '').replace(/★/g, '').trim();
        const normal = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
        return id ? { chave: 'id:' + normal(id), nome: nome || id } : nome ? { chave: 'nome:' + normal(nome), nome } : null;
    }
    function fecharCaptcha(challenge, doc) {
        const d = challenge.doc || doc;
        for (let jan = challenge.container, n = 0; jan && jan !== d.body && n < 3; jan = jan.parentElement, n++) {
            const fechar = Array.from(jan.querySelectorAll('button, [role="button"]')).find((b) =>
                visivel(b, d) && !b.disabled && [texto(b), b.getAttribute('aria-label'), b.getAttribute('title')].some((s) =>
                    /^(?:(?:cancelar|cancel|fechar|close)(?:\s+(?:captcha|desafio|challenge|janela))?|[×✕✖x])$/i.test(normalizar(s || '').trim())));
            if (fechar) { VTAHK.clique(fechar); return true; }
        }
        return false;
    }
    function renovarCaptcha(challenge, doc) {
        const d = challenge.doc || doc;
        for (let jan = challenge.container, n = 0; jan && jan !== d.body && n < 3; jan = jan.parentElement, n++) {
            const renovar = Array.from(jan.querySelectorAll('button, [role="button"]')).find((b) =>
                visivel(b, d) && !b.disabled && [texto(b), b.getAttribute('aria-label'), b.getAttribute('title')].some((s) =>
                    /^(?:(?:atualizar|recarregar|renovar|trocar|refresh|reload)(?:\s+(?:imagem|captcha|desafio|image|challenge))?|nova imagem|novo captcha|novo desafio|new image|new captcha|new challenge)$/i.test(normalizar(s || '').trim())));
            if (renovar) { VTAHK.clique(renovar); return true; }
        }
        return false;
    }
    // A execução é contínua: sem teto, a lista crescia sem fim e cada evento regravava megabytes no localStorage.
    const MAX_EVENTOS = 2000;
    function aparar(ensaio) {
        const excesso = (ensaio.eventos || []).length - MAX_EVENTOS;
        if (excesso <= 0) return;
        const r = ensaio.removidos || (ensaio.removidos = { total: 0, porTipo: {}, falhasPorMotivo: {} });
        for (const e of ensaio.eventos.splice(0, excesso)) {
            r.total++; r.porTipo[e.tipo] = (r.porTipo[e.tipo] || 0) + 1;
            if (e.tipo === 'falha_captcha') r.falhasPorMotivo[e.motivo] = (r.falhasPorMotivo[e.motivo] || 0) + 1;
        }
    }
    function compilarRelatorio(ensaio, agora = Date.now()) {
        const eventos = ensaio.eventos || [];
        // 3.38.0: eventos antigos saem da lista para não lotar o localStorage; as contagens ficam em `removidos`.
        const removidos = ensaio.removidos || {}, porTipo = removidos.porTipo || {};
        const contar = (tipo) => eventos.filter((e) => e.tipo === tipo).length + (porTipo[tipo] || 0);
        const falhas = eventos.filter((e) => e.tipo === 'falha_captcha');
        const falhasPorMotivo = { ...(removidos.falhasPorMotivo || {}) };
        for (const e of falhas) falhasPorMotivo[e.motivo] = (falhasPorMotivo[e.motivo] || 0) + 1;
        return {
            ...ensaio,
            imagens: (ensaio.imagens || []).map((i) => ({ sha256: i.sha256 })),
            resumo: {
                geradoEm: new Date(agora).toISOString(), estadoFinal: ensaio.estado,
                duracaoMs: Math.max(0, agora - (Date.parse(ensaio.inicio) || agora)),
                entradas: ensaio.entradas || 0, entradasLiberadas: ensaio.entradasLiberadas || 0,
                chefesDesistidos: ensaio.desistencias || 0,
                leiturasOcr: contar('ocr_solicitado'),
                respostasEnviadas: contar('ocr_candidato_enviado'),
                falhas: contar('falha_captcha'), falhasPorMotivo,
                eventosRemovidos: removidos.total || 0,
                limiteTentativasPorChefe: LIMITE_TENTATIVAS_CAPTCHA,
                imagensDistintas: (ensaio.imagens || []).length,
                politicaImagens: 'pixels_descartados_ao_concluir_desafio',
            },
        };
    }
    function descartarPixels(ensaio) {
        let descartadas = 0;
        for (const imagem of ensaio.imagens || []) {
            if (imagem.dataUrl) { delete imagem.dataUrl; descartadas++; }
        }
        return descartadas;
    }
    function configuracaoTeste(antiga) {
        return {
            ...antiga, ligado: true, entrarChefes: true, usarSkills: true, usarPocoes: true,
            comprarPocoes: false, vendaLeilao: false, vendaFerreiro: false,
            cacada: true, ovos: true, avisos: true, ntfy: antiga.ntfy || '',
        };
    }
    function decidir(run, observacao) {
        if (!run || !ESTADOS_ATIVOS.includes(run.estado)) return null;
        if (run.pausado) return null;
        if (run.estado === 'cancelando_chefe') return null;
        if (['captcha_detectado', 'ocr_em_andamento', 'resposta_enviada', 'aguardando_resultado', 'aguardando_novo_captcha'].includes(run.estado) && !observacao.captcha) {
            if (['upar', 'pesca', 'pocoes'].includes(run.atividade)) return 'desafio_concluido';
            if (observacao.arena) return 'entrada_observada';
        }
        // Com o desafio ainda aberto, dá mais tempo para a validação do jogo antes de concluir que a resposta não entrou.
        if (observacao.captcha) {
            if (run.estado === 'rodando') return 'captcha_detectado';
            if (run.estado === 'resposta_enviada' && observacao.agora - run.transicaoEm >= 20000) return 'resposta_sem_entrada_observada';
            return null;
        }
        if (run.estado === 'resposta_enviada' && observacao.agora - run.transicaoEm >= 8000) return 'resposta_sem_entrada_observada';
        if (run.estado === 'captcha_detectado') return 'aguardando_resultado';
        if (run.estado === 'aguardando_resultado' && observacao.agora - run.transicaoEm >= 8000) return 'fechado_sem_entrada_observada';
        return null;
    }
    // As mesmas funções usadas pelo observador ficam disponíveis aos testes locais.
    if (typeof module === 'object' && module.exports) {
        module.exports = { aparar, MAX_EVENTOS, normalizar, detectarCaptcha, identificarChefe, fecharCaptcha, renovarCaptcha, compilarRelatorio, descartarPixels, configuracaoTeste, decidir, imagemDoDesafio, aguardarImagem, atrasoRespostaCaptcha, LIMITE_TENTATIVAS_CAPTCHA };
        return;
    }
    if (window.top !== window.self) return;
    if (!/^\/jogar(?:[/.]|$)/.test(location.pathname)) return;
    const RT = globalThis.VTRuntime;
    const atividadeAtual = () => RT ? (RT.atividadeAtual?.() || RT.config?.modo || 'globais') : 'globais';
    const emEncontro = () => RT ? RT.emEncontro() : /(?:^|\s)(?:boss|chefe)\s*[·—]/i.test(texto(document.querySelector('.rmp-mini')));
    const ler = (key) => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } };
    let run = ler(RUN_KEY), painel, statusEl, pausaEl, ultimoErro = '';
    let ultimaBuscaEmEspera = -Infinity;
    function persistir() {
        try { if (run) localStorage.setItem(RUN_KEY, JSON.stringify(run)); }
        catch (e) { ultimoErro = 'Não consegui salvar a evidência local. Exporte o JSON antes de fechar.'; }
    }
    function registrar(tipo, dados = {}) {
        if (!run) return;
        run.eventos.push({ em: new Date().toISOString(), tipo, ...dados });
        aparar(run);
        persistir();
    }
    async function pararBot() {
        const botao = document.getElementById('vtbox-liga');
        const estavaLigado = !!(botao && botao.classList.contains('on'));
        if (estavaLigado) { cliqueDoObservador = true; VTAHK.clique(botao); }
        const cfg = ler(CFG_KEY) || {};
        if (cfg.ligado !== false) {
            cfg.ligado = false;
            localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
        }
        if (estavaLigado) await VTAHK.aguardar(() => !botao.classList.contains('on'), 300);
        cliqueDoObservador = false;
        return !!botao && !botao.classList.contains('on');
    }
    // 3.43.39: depois do CAPTCHA o bot precisa voltar ligado. O clique físico pode ser perdido
    // (janela sem foco/transição de arena), então confere e tenta de novo.
    // 3.43.63: sem foco, espera o jogo voltar em vez de usar click() sintético (real:0 no log de ações).
    async function retomarBot() {
        const ligado = () => !!document.getElementById('vtbox-liga')?.classList.contains('on');
        if (ligado()) return true;
        for (let i = 0; i < 6; i++) {
            const b = document.getElementById('vtbox-liga');
            if (b && (globalThis.VTAHK?.emFoco?.() !== false)) VTAHK.clique(b);
            if (await VTAHK.aguardar(ligado, 400)) return true;
        }
        const el = document.getElementById('vtbox-liga');
        // Só usa o clique DOM quando nao existe ponte AHK (testes); com AHK, nunca gera real:0.
        if (el && !el.classList.contains('on') && !globalThis.VTAHK) el.click();
        return await VTAHK.aguardar(ligado, 600);
    }
    function mostrar(mensagem) {
        if (statusEl && statusEl.textContent !== mensagem) statusEl.textContent = mensagem;
        if (pausaEl) {
            const rotulo = run && ESTADOS_ATIVOS.includes(run.estado) && run.pausado ? 'Retomar' : 'Pausar';
            const desabilitado = !run || !ESTADOS_ATIVOS.includes(run.estado);
            if (pausaEl.textContent !== rotulo) pausaEl.textContent = rotulo;
            if (pausaEl.disabled !== desabilitado) pausaEl.disabled = desabilitado;
        }
    }
    function definirPausa(pausado, controlarBot = true) {
        if (!run || !ESTADOS_ATIVOS.includes(run.estado)) return;
        if (!!run.pausado === !!pausado) return;
        run.pausado = !!pausado;
        registrar(run.pausado ? 'pausa_pelo_operador' : 'retomada_pelo_operador');
        if (controlarBot) {
            if (run.pausado) pararBot();
            else if (run.estado === 'rodando' && !detectarCaptcha(document)) {
                retomarBot();
            }
        }
        mostrar(run.pausado ? 'Pausado pelo operador. Use Retomar ou o botão do Bot de Chefes.' : 'Ensaio retomado.');
    }
    function devolverControleManual() {
        if (!run || ESTADOS_ATIVOS.includes(run.estado) || run.restaurado) return;
        run.restaurado = true;
        localStorage.removeItem(IGNORADOS_KEY);
        registrar('controle_manual_devolvido');
        mostrar('Bot sob controle manual. O ensaio está encerrado.');
    }
    function sincronizarControleManual() {
        if (!run) return;
        const b = document.getElementById('vtbox-liga');
        if (!b) return;
        const ligado = b.classList.contains('on');
        if (ESTADOS_ATIVOS.includes(run.estado)) {
            definirPausa(!ligado, false);
        } else if (ligado) {
            devolverControleManual();
        }
    }
    function baixar(nome, conteudo, tipo) {
        const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
        const a = document.createElement('a');
        a.href = url; a.download = nome;
        document.body.appendChild(a); VTAHK.clique(a); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    function salvarRelatorioFinal() {
        if (!run || run.relatorioFinalGeradoEm) return;
        descartarPixels(run);
        run.relatorioFinalGeradoEm = new Date(Date.now()).toISOString();
        registrar('relatorio_final_gerado');
        baixar('arc-captcha-relatorio-final-' + run.id + '.json', JSON.stringify(compilarRelatorio(run), null, 2), 'application/json');
    }
    function imagemDoDesafio(challenge) {
        const canvas = challenge.container.querySelector('canvas');
        if (canvas) return canvas.toDataURL('image/png');
        const img = challenge.container.querySelector('img');
        if (!img) throw new Error('imagem_ausente');
        const src = img.currentSrc || img.src || '';
        if (/^data:image\/(png|jpeg|webp);base64,/.test(src)) return src;
        // O desafio pode ser um SVG, blob ou uma URL de imagem já carregada.
        // Copia seus pixels pelo navegador, sem buscar URLs ou ler dados do jogo.
        const largura = img.naturalWidth, altura = img.naturalHeight;
        if (!img.complete || !largura || !altura) throw new Error('imagem_nao_carregada');
        if (largura > 1024 || altura > 1024 || largura * altura > 500000) throw new Error('dimensoes_invalidas');
        const copia = img.ownerDocument.createElement('canvas');
        copia.width = largura; copia.height = altura;
        const contexto = copia.getContext('2d');
        if (!contexto) throw new Error('canvas_indisponivel');
        contexto.drawImage(img, 0, 0);
        return copia.toDataURL('image/png');
    }
    async function aguardarImagem(challenge) {
        if (challenge.container.querySelector('canvas')) return;
        const img = challenge.container.querySelector('img');
        if (!img || img.complete) return;
        await new Promise((resolve, reject) => {
            const concluir = (erro) => {
                clearTimeout(timer);
                img.removeEventListener('load', carregou);
                img.removeEventListener('error', falhou);
                erro ? reject(new Error('imagem_nao_carregada')) : resolve();
            };
            const carregou = () => concluir(false), falhou = () => concluir(true);
            const timer = setTimeout(falhou, 2000);
            img.addEventListener('load', carregou, { once: true });
            img.addEventListener('error', falhou, { once: true });
            if (img.complete) concluir(!img.naturalWidth);
        });
    }
    async function guardarImagem(challenge, permitirEncerrado = false) {
        const runId = run.id, tentativa = run.tentativasChefe;
        const aindaAtual = () => run && run.id === runId && run.tentativasChefe === tentativa &&
            (permitirEncerrado || ESTADOS_ATIVOS.includes(run.estado));
        try {
            await aguardarImagem(challenge);
            if (!aindaAtual()) return null;
            const dataUrl = imagemDoDesafio(challenge);
            if (!dataUrl || !/^data:image\/(png|jpeg|webp);base64,/.test(dataUrl) || dataUrl.length > 200000) {
                registrar('imagem_nao_exportavel', { motivo: 'Faça uma captura de tela pelo navegador.' });
                return null;
            }
            const bytes = Uint8Array.from(atob(dataUrl.split(',')[1]), (c) => c.charCodeAt(0));
            const digest = await crypto.subtle.digest('SHA-256', bytes);
            if (!aindaAtual()) return null;
            const imagem = { dataUrl, sha256: Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, '0')).join('') };
            run.imagens = run.imagens || [];
            const anterior = run.imagens.find((i) => i.sha256 === imagem.sha256);
            if (anterior) anterior.dataUrl = imagem.dataUrl;
            else run.imagens.push(imagem);
            registrar('imagem_capturada', { sha256: imagem.sha256 });
            return imagem;
        } catch (e) {
            const motivos = ['imagem_ausente', 'imagem_nao_carregada', 'dimensoes_invalidas', 'canvas_indisponivel'];
            const motivo = motivos.includes(e.message) ? e.message : e.name === 'SecurityError' ? 'canvas_restrito_por_origem' : 'erro_ao_copiar_imagem';
            registrar('imagem_nao_exportavel', { motivo });
            return null;
        }
    }
    async function falharSolver(estado, dados = {}) {
        if (!run) return;
        if (FALHAS_CAPTCHA.includes(estado)) {
            registrar('falha_captcha', { motivo: estado, tentativa: run.tentativasChefe || 1, chefe: run.chefeAtual, ...dados });
            if ((run.tentativasChefe || 1) >= LIMITE_TENTATIVAS_CAPTCHA) { desistirDoChefe(estado); return; }
            run.estado = 'aguardando_novo_captcha'; run.transicaoEm = Date.now();
            run.renovacaoSolicitada = false;
            persistir();
            return;
        }
        run.estado = estado;
        const confirmado = await pararBot();
        registrar(estado, { ...dados, botDesligadoConfirmado: confirmado });
        salvarRelatorioFinal();
    }
    function tentarCaptcha(challenge) {
        descartarPixels(run);
        run.tentativasChefe = (run.tentativasChefe || 0) + 1;
        run.estado = 'captcha_detectado'; run.transicaoEm = Date.now();
        run.hashDesafioAtual = null;
        run.renovacaoSolicitada = false;
        run.respostaRegistrada = false;
        const idDaCaptura = run.id, tentativa = run.tentativasChefe;
        registrar('tentativa_captcha', { numero: tentativa, chefe: run.chefeAtual });
        guardarImagem(challenge).then((imagem) => {
            if (run && run.id === idDaCaptura && run.tentativasChefe === tentativa && run.estado === 'captcha_detectado' && run.modo === 'automatico') resolverLocal(challenge, imagem);
        });
    }
    function imagemMudou(challenge) {
        const antiga = (run.imagens || []).find((i) => i.sha256 === run.hashDesafioAtual);
        try { return !!antiga?.dataUrl && imagemDoDesafio(challenge) !== antiga.dataUrl; }
        catch (e) { return false; }
    }
    function processarRepeticao(challenge, arena) {
        if ((run.tentativasChefe || 0) >= LIMITE_TENTATIVAS_CAPTCHA) { desistirDoChefe('limite_de_tentativas_captcha'); return; }
        if (!challenge) {
            RT?.core.liberarCaptcha?.();
            if (['upar', 'pesca', 'pocoes'].includes(run.atividade)) return;
            if (!arena && Date.now() - run.transicaoEm >= 3000) desistirDoChefe('desafio_fechado_sem_entrada');
            return;
        }
        if (imagemMudou(challenge)) { tentarCaptcha(challenge); return; }
        if (!run.renovacaoSolicitada) {
            run.renovacaoSolicitada = true;
            if (renovarCaptcha(challenge, document)) registrar('renovacao_de_imagem_solicitada');
        }
        if (Date.now() - run.transicaoEm < 3000) return;
        if ((run.imagensRespondidas || []).includes(run.hashDesafioAtual)) {
            desistirDoChefe('imagem_nao_renovada'); return;
        }
        // Falhas de captura ou serviço podem ser transitórias; nenhuma resposta foi enviada.
        tentarCaptcha(challenge);
    }
    function desistirDoChefe(motivo, dados = {}) {
        pararBot();
        run.estado = 'cancelando_chefe';
        run.transicaoEm = Date.now();
        const chefe = run.chefeAtual;
        const chave = chefe && chefe.chave || 'nao_identificado';
        try {
            const ignorados = ler(IGNORADOS_KEY) || {};
            delete ignorados[chave];
            localStorage.setItem(IGNORADOS_KEY, JSON.stringify(ignorados));
        } catch (e) { /* A retomada do bot ainda permite uma nova tentativa nesta página. */ }
        run.cancelamento = { chefe, motivo, reentrar: true, solicitado: false, em: 0 };
        registrar('reentrada_apos_falhas', { motivo, chefe, ...dados });
        if (!run.pausado) processarDesistencia();
    }
    function processarDesistencia() {
        const cancelamento = run.cancelamento;
        const challenge = detectarCaptcha(document);
        if (!challenge) {
            RT?.core.liberarCaptcha?.();
            run.desistencias = (run.desistencias || 0) + 1;
            registrar('captcha_cancelado', { chefe: cancelamento.chefe, motivo: cancelamento.motivo });
            run.tentativasChefe = 0;
            run.hashDesafioAtual = null;
            run.renovacaoSolicitada = false;
            run.respostaRegistrada = false;
            registrar('reentrada_liberada', { chefe: cancelamento.chefe });
            run.cancelamento = null;
            descartarPixels(run);
            run.estado = 'rodando';
            persistir();
            const b = document.getElementById('vtbox-liga');
            if (b && !b.classList.contains('on')) VTAHK.clique(b);
            return;
        }
        if (!cancelamento.solicitado) {
            if (!fecharCaptcha(challenge, document)) {
                if (!cancelamento.erroRegistrado) { cancelamento.erroRegistrado = true; registrar('fechamento_pendente', { motivo: 'botao_nao_encontrado' }); }
                return;
            }
            cancelamento.solicitado = true; cancelamento.em = Date.now();
            registrar('cancelamento_solicitado', { chefe: cancelamento.chefe });
        } else if (Date.now() - cancelamento.em >= 3000 && !cancelamento.erroRegistrado) {
            cancelamento.erroRegistrado = true; registrar('fechamento_pendente', { motivo: 'janela_ainda_visivel' });
        }
    }
    function resolverLocal(challenge, imagem) {
        if (!imagem) { falharSolver('imagem_indisponivel'); return; }
        run.hashDesafioAtual = imagem.sha256;
        const token = GM_getValue('arcAuditSolverToken', '');
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['X-ARC-Audit-Token'] = token;
        run.imagensTentadas = run.imagensTentadas || [];
        if ((run.imagensRespondidas || []).includes(imagem.sha256)) { falharSolver('desafio_repetido'); return; }
        run.imagensTentadas.push(imagem.sha256);
        const runId = run.id, tentativa = run.tentativasChefe;
        const atualAinda = () => run && run.id === runId && run.tentativasChefe === tentativa && run.estado === 'ocr_em_andamento';
        run.estado = 'ocr_em_andamento'; run.transicaoEm = Date.now();
        registrar('ocr_solicitado', { sha256: imagem.sha256 });
        GM_xmlhttpRequest({
            method: 'POST', url: 'http://127.0.0.1:8765/solve', timeout: 20000,
            headers,
            data: JSON.stringify({ run_id: runId, image: imagem.dataUrl, sha256: imagem.sha256 }),
            onload: async (resposta) => {
                if (!atualAinda()) return;
                try {
                    if (resposta.status !== 200) { falharSolver('erro_no_servico_ocr'); return; }
                    const leitura = JSON.parse(resposta.responseText);
                    if (leitura.status !== 'candidate' || !/^[0-9]{4,}$/.test(leitura.candidate || '') || leitura.sha256 !== imagem.sha256) {
                        const leituras = Array.isArray(leitura.readings) ? leitura.readings.slice(0, 2).map((r) => ({
                            modelo: String(r.model || '').slice(0, 50), leitura: String(r.reading || '').slice(0, 20),
                            sanitizada: String(r.sanitized || '').slice(0, 20),
                        })) : [];
                        falharSolver('ocr_absteve', { sha256: imagem.sha256, leituras, duracaoMs: leitura.duration_ms }); return;
                    }
                    const atrasoMs = atrasoRespostaCaptcha();
                    registrar('aguardando_envio_captcha', { atrasoMs, sha256: imagem.sha256 });
                    await new Promise((resolve) => setTimeout(resolve, atrasoMs));
                    while (atualAinda() && run.pausado) {
                        await new Promise((resolve) => setTimeout(resolve, 250));
                    }
                    if (!atualAinda()) return;
                    const atual = detectarCaptcha(document);
                    if (!atual || atual.input !== challenge.input || imagemDoDesafio(atual) !== imagem.dataUrl) {
                        falharSolver('desafio_mudou'); return;
                    }
                    run.estado = 'resposta_enviada'; run.transicaoEm = Date.now();
                    registrar('ocr_candidato_enviado', {
                        candidato: leitura.candidate, sha256: imagem.sha256,
                        duracaoMs: leitura.duration_ms, criterio: leitura.criterion,
                    });
                    // 3.44.0: resposta digitada como teclado real pela ponte AHK (clique no campo + digitar).
                    // Sem a ponte (uso avulso/testes), usa o caminho antigo de valor direto.
                    run.imagensRespondidas = run.imagensRespondidas || [];
                    run.imagensRespondidas.push(imagem.sha256);
                    persistir();
                    const A = globalThis.VTAHK;
                    if (!A || typeof A.clique !== 'function' || typeof A.digitar !== 'function') {
                        falharSolver('ponte_ahk_indisponivel'); return;
                    }
                    const okClique = await A.clique(atual.input);
                    await new Promise((r) => setTimeout(r, 120));
                    const okTipo = okClique ? await A.digitar(leitura.candidate) : false;
                    if (!okTipo || String(atual.input.value || '') !== leitura.candidate) {
                        falharSolver('falha_ponte_captcha'); return;
                    }
                } catch (e) { falharSolver('erro_ao_enviar_resposta'); }
            },
            onerror: () => { if (atualAinda()) falharSolver('servico_ocr_indisponivel'); },
            ontimeout: () => { if (atualAinda()) falharSolver('timeout_ocr'); },
        });
    }
    function configurarSolver() {
        const token = prompt('Chave opcional: o OCR local atual funciona sem chave. Use apenas se ativou --require-token ou ainda usa um serviço antigo. Deixe vazio para remover a chave salva.', '');
        if (token !== null) {
            GM_setValue('arcAuditSolverToken', token.trim());
            mostrar(token.trim() ? 'Chave opcional salva.' : 'OCR configurado sem chave. Inicie o serviço e use Iniciar automático.');
        }
    }
    function iniciar(automatico = false) {
        if (run && ESTADOS_ATIVOS.includes(run.estado)) {
            mostrar('Encerre e exporte o ensaio atual antes de começar outro.'); return;
        }
        if (!document.getElementById('vtbox-liga')) { mostrar('Instale e habilite também o Bot de Chefes original.'); return; }
        if (!RT && emEncontro()) {
            mostrar('Inicie a demonstração fora da arena de chefe.'); return;
        }
        if (!RT && detectarCaptcha(document)) { mostrar('Já existe um CAPTCHA aberto. Exporte ou encerre esse caso primeiro.'); return; }
        if (!localStorage.getItem(BACKUP_KEY)) localStorage.setItem(BACKUP_KEY, JSON.stringify(ler(CFG_KEY) || {}));
        const anterior = ler(CFG_KEY) || {};
        const backup = ler(BACKUP_KEY) || {};
        const cfg = RT ? { ...anterior, ligado: true } : configuracaoTeste({ ...anterior, ntfy: anterior.ntfy || backup.ntfy || '' });
        localStorage.removeItem(IGNORADOS_KEY);
        run = {
            esquema: 'arc-captcha-audit/1', id: crypto.randomUUID(), estado: 'rodando',
            inicio: new Date().toISOString(), expiraEm: null, transicaoEm: Date.now(),
            entradas: 0, limiteEntradas: null, eventos: [],
            entradasLiberadas: 0, imagens: [], imagensTentadas: [], imagensRespondidas: [], tentativasChefe: 0,
            atividade: atividadeAtual() || 'globais',
            modo: automatico ? 'automatico' : 'manual',
            metodo: automatico ? 'ARC Bot + OCR local ddddocr, candidata sanitizada válida e não ambígua' : 'Bot de Chefes + resposta fornecida pelo operador',
            pausado: false,
            configuracao: { compras: !!cfg.comprarPocoes, vendas: !!(cfg.vendaLeilao || cfg.vendaFerreiro), cacada: !!cfg.cacada, ovos: !!cfg.ovos, notificacoesExternas: !!cfg.ntfy },
        };
        registrar('inicio', { caminho: location.pathname, execucaoContinua: true });
        localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
        if (RT) Object.assign(RT.core.cfg, cfg);
        else location.reload();
    }
    async function encerrar() {
        if (!run) { mostrar('Nenhuma demonstração iniciada.'); return; }
        const confirmado = await pararBot();
        run.estado = 'encerrado_pelo_operador';
        localStorage.removeItem(IGNORADOS_KEY);
        registrar('encerramento', { botDesligadoConfirmado: confirmado });
        salvarRelatorioFinal();
        mostrar('Demonstração encerrada. Relatório final gerado.');
    }
    function restaurar() {
        const antiga = ler(BACKUP_KEY);
        if (!antiga) { mostrar('Não há configuração anterior salva.'); return; }
        pararBot();
        localStorage.setItem(CFG_KEY, JSON.stringify({ ...antiga, ligado: false }));
        localStorage.removeItem(BACKUP_KEY);
        localStorage.removeItem(IGNORADOS_KEY);
        if (run) { run.estado = 'encerrado_pelo_operador'; run.restaurado = true; registrar('configuracao_restaurada'); salvarRelatorioFinal(); }
        location.reload();
    }
    if (RT) RT.encerrarAuditoria = () => {
        if (!run || !ESTADOS_ATIVOS.includes(run.estado)) return false;
        encerrar(); return true;
    };
    let ocupado = false, cliqueDoObservador = false;
    async function observar() {
        if (!run || ocupado) return;
        ocupado = true;
        try {
            // Se o bot inicializar depois do observador, o estado terminal ainda
            // deve impedir que uma configuração antiga continue rodando.
            const ativo = ESTADOS_ATIVOS.includes(run.estado);
            if (!ativo) {
                const b = document.getElementById('vtbox-liga');
                if (!run.restaurado && b && b.classList.contains('on')) pararBot();
                if (['encerrado_pelo_operador', 'limite_de_tempo', 'limite_de_entradas', 'entrada_observada', 'erro_no_observador'].includes(run.estado)) salvarRelatorioFinal();
                mostrar(ultimoErro || (run.restaurado ? 'Bot sob controle manual. Ensaio encerrado.' : run.estado + ' | ensaio encerrado; exporte a evidência'));
                return;
            }
            // 3.38.0: o bot foi religado por um clique sintético (/ligar do celular, @vem, agenda).
            // Antes a pausa antiga desligava o bot de novo em 250 ms.
            if (run.pausado && document.getElementById('vtbox-liga')?.classList.contains('on')) definirPausa(false, false);
            if (run.pausado) {
                pararBot();
                mostrar('Pausado pelo operador. Use Retomar ou o botão do Bot de Chefes.');
                return;
            }
            if (run.estado === 'cancelando_chefe') {
                processarDesistencia();
                mostrar(run.estado + ' | reentradas após falhas: ' + (run.desistencias || 0));
                return;
            }
            // Na espera, uma varredura por segundo; desafio ativo mantém os 250 ms.
            if (run.estado === 'rodando') {
                const agora = Date.now();
                if (agora >= ultimaBuscaEmEspera && agora - ultimaBuscaEmEspera < 1000) return;
                ultimaBuscaEmEspera = agora;
            }
            const challenge = detectarCaptcha(document);
            const mapa = texto(document.querySelector('.rmp-mini'));
            const arena = emEncontro();
            if (run.estado === 'resposta_enviada' && challenge && imagemMudou(challenge)) {
                falharSolver('imagem_renovada_apos_resposta');
            }
            if (run.estado === 'aguardando_novo_captcha') {
                processarRepeticao(challenge, arena);
                if (!arena && run.estado === 'aguardando_novo_captcha') mostrar('CAPTCHA: tentativa ' + (run.tentativasChefe || 1) + '/' + LIMITE_TENTATIVAS_CAPTCHA + ' | aguardando nova leitura');
            }
            const proximo = decidir(run, { captcha: !!challenge, arena, agora: Date.now() });
            if (proximo) {
                if (FALHAS_CAPTCHA.includes(proximo)) { falharSolver(proximo); return; }
                run.estado = proximo;
                run.transicaoEm = Date.now();
                registrar(proximo, { mapa, botDesligadoConfirmado: await pararBot() });
                if (proximo === 'captcha_detectado') {
                    tentarCaptcha(challenge);
                }
                if (proximo === 'entrada_observada' || proximo === 'desafio_concluido') {
                    RT?.core.liberarCaptcha?.();
                    if (proximo === 'entrada_observada') run.entradasLiberadas = (run.entradasLiberadas || 0) + 1;
                    else run.desafiosResolvidos = (run.desafiosResolvidos || 0) + 1;
                    run.tentativasChefe = 0;
                    run.hashDesafioAtual = null;
                    run.renovacaoSolicitada = false;
                    run.respostaRegistrada = false;
                    descartarPixels(run);
                    if (run.modo === 'automatico') {
                        run.estado = 'rodando';
                        registrar('retomada_do_bot');
                        retomarBot();
                    }
                    persistir();
                }
            }
            // Impede que o bot continue fazendo cliques enquanto o operador examina o desafio.
            if (challenge && ['captcha_detectado', 'ocr_em_andamento', 'resposta_enviada', 'aguardando_resultado', 'aguardando_novo_captcha'].includes(run.estado)) {
                const b = document.getElementById('vtbox-liga');
                if (b && b.classList.contains('on')) pararBot();
            }
            mostrar(ultimoErro || run.estado + ' | entradas: ' + run.entradas + ' | CAPTCHA: ' + (run.tentativasChefe || 0) + '/' + LIMITE_TENTATIVAS_CAPTCHA + ' | liberadas: ' + (run.entradasLiberadas || 0) + ' | reentradas: ' + (run.desistencias || 0));
        } catch (e) {
            try { await pararBot(); } catch (ignorar) {}
            if (run) { run.estado = 'erro_no_observador'; registrar('erro', { mensagem: 'Observador interrompido; verifique o estado do bot.' }); }
            mostrar('Observador interrompido. Confira se o bot está desligado e exporte o JSON.');
        } finally { ocupado = false; }
    }
    function montar() {
        if (run && RT && ESTADOS_ATIVOS.includes(run.estado) && run.atividade !== atividadeAtual()) {
            run.atividade = atividadeAtual();
            registrar('atividade_alterada', { atividade: run.atividade });
        }
        painel = document.createElement('section');
        painel.id = 'arc-audit-captcha';
        painel.style.cssText = 'position:fixed;right:12px;top:12px;z-index:2147483647;width:310px;background:#132433;color:#fff;padding:12px;border:1px solid #75cbd4;border-radius:10px;font:12px/1.5 Arial';
        const cabecalho = document.createElement('div');
        cabecalho.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:move;user-select:none;touch-action:none';
        const titulo = document.createElement('strong');
        titulo.textContent = 'ARC | Auditoria de CAPTCHA v' + VERSAO;
        cabecalho.appendChild(titulo);
        const minimizar = document.createElement('button');
        minimizar.type = 'button';
        minimizar.style.cssText = 'cursor:pointer;padding:3px 6px';
        cabecalho.appendChild(minimizar);
        painel.appendChild(cabecalho);
        const conteudo = document.createElement('div');
        painel.appendChild(conteudo);
        let minimizado = false, posicao = null, arrasto = null;
        try {
            minimizado = GM_getValue('arcAuditPanelMinimized', false) === true;
            const p = GM_getValue('arcAuditPanelPos', null);
            if (p && Number.isFinite(p.left) && Number.isFinite(p.top)) posicao = p;
        } catch (e) { /* Usa a posição padrão. */ }
        const posicionar = (p) => {
            const r = painel.getBoundingClientRect();
            const left = Math.max(0, Math.min(p.left, (window.innerWidth || 1024) - r.width));
            const top = Math.max(0, Math.min(p.top, (window.innerHeight || 768) - r.height));
            painel.style.left = left + 'px'; painel.style.top = top + 'px'; painel.style.right = 'auto';
            posicao = { left, top };
        };
        const aplicarMinimo = () => {
            conteudo.hidden = minimizado;
            painel.style.width = minimizado ? '260px' : '310px';
            minimizar.textContent = minimizado ? 'Expandir' : 'Minimizar';
            minimizar.ariaLabel = minimizar.textContent + ' painel de auditoria';
            if (posicao) posicionar(posicao);
        };
        minimizar.addEventListener('click', () => {
            minimizado = !minimizado;
            GM_setValue('arcAuditPanelMinimized', minimizado);
            aplicarMinimo();
        });
        cabecalho.addEventListener('pointerdown', (e) => {
            if (e.button !== 0 || e.target.closest('button')) return;
            const r = painel.getBoundingClientRect();
            arrasto = { x: e.clientX - r.left, y: e.clientY - r.top };
            e.preventDefault();
        });
        document.addEventListener('pointermove', (e) => {
            if (arrasto) posicionar({ left: e.clientX - arrasto.x, top: e.clientY - arrasto.y });
        });
        document.addEventListener('pointerup', () => {
            if (!arrasto) return;
            arrasto = null;
            if (posicao) GM_setValue('arcAuditPanelPos', posicao);
        });
        window.addEventListener?.('resize', () => { if (posicao) posicionar(posicao); });
        statusEl = document.createElement('p');
        statusEl.textContent = run ? run.estado : 'Pronto. OCR local sem chave; execução contínua até Encerrar.';
        conteudo.appendChild(statusEl);
        for (const [rotulo, acao] of [
            ['Chave do OCR (opcional)', configurarSolver],
            ['Iniciar automático', () => iniciar(true)],
            ['Iniciar com resposta manual', () => iniciar(false)],
            ['Pausar', () => definirPausa(!(run && run.pausado))],
            ['Encerrar', encerrar],
            ['Exportar JSON', () => {
                if (!run) { mostrar('Inicie uma demonstração antes de exportar.'); return; }
                const exportacao = compilarRelatorio(run);
                baixar('arc-captcha-' + run.id + '.json', JSON.stringify(exportacao, null, 2), 'application/json');
            }],
            ['Exportar imagem', async () => {
                if (run && !(run.imagens || []).some((i) => i.dataUrl)) {
                    const challenge = detectarCaptcha(document);
                    if (challenge) await guardarImagem(challenge, true);
                }
                const imagens = (run && run.imagens || []).filter((i) => i.dataUrl);
                if (!imagens.length) { mostrar('Imagens concluídas foram descartadas; os hashes e resultados continuam no JSON. Exporte a imagem enquanto o desafio estiver aberto.'); return; }
                for (const imagem of imagens) {
                    const mime = imagem.dataUrl.split(';')[0].slice(5);
                    const bytes = Uint8Array.from(atob(imagem.dataUrl.split(',')[1]), (c) => c.charCodeAt(0));
                    const ext = mime === 'image/png' ? 'png' : mime === 'image/jpeg' ? 'jpg' : 'webp';
                    baixar('arc-captcha-' + run.id + '-' + imagem.sha256.slice(0, 12) + '.' + ext, bytes, mime);
                }
                if (!ESTADOS_ATIVOS.includes(run.estado)) { descartarPixels(run); persistir(); }
            }],
            ['Restaurar configuração anterior', restaurar],
        ]) {
            const b = document.createElement('button');
            b.type = 'button'; b.textContent = rotulo;
            b.style.cssText = 'margin:3px;padding:5px 7px;cursor:pointer';
            b.addEventListener('click', acao); conteudo.appendChild(b);
            if (rotulo === 'Pausar') {
                pausaEl = b;
                pausaEl.disabled = !run || !ESTADOS_ATIVOS.includes(run.estado);
            }
        }
        document.body.appendChild(painel);
        aplicarMinimo();
        if (atividadeAtual() === 'sobrevivencia') { painel.hidden = true; return; }
        if (run && ESTADOS_ATIVOS.includes(run.estado) && (run.expiraEm !== null || run.limiteEntradas !== null)) {
            const anteriores = { expiraEm: run.expiraEm, limiteEntradas: run.limiteEntradas };
            run.expiraEm = null; run.limiteEntradas = null;
            registrar('limites_globais_removidos', { anteriores });
        }
        if (run && ESTADOS_ATIVOS.includes(run.estado) && localStorage.getItem(IGNORADOS_KEY)) {
            localStorage.removeItem(IGNORADOS_KEY);
            registrar('bloqueios_de_chefes_removidos');
        }
        if (run && !['captcha_detectado', 'ocr_em_andamento', 'resposta_enviada', 'aguardando_resultado', 'aguardando_novo_captcha'].includes(run.estado)) {
            if (descartarPixels(run)) persistir();
        }
        if (run && run.modo === 'automatico' && ['captcha_detectado', 'ocr_em_andamento'].includes(run.estado)) {
            run.estado = 'aguardando_novo_captcha'; run.transicaoEm = Date.now();
            run.renovacaoSolicitada = false;
            registrar('retomada_apos_recarga');
        }
        document.addEventListener('click', (e) => {
            // 3.43.22: o clique físico que o próprio observador dá no botão para pausar o bot
            // não é do operador; antes ele marcava pausa_pelo_operador e congelava o observador no CAPTCHA.
            if (cliqueDoObservador) return;
            if (e.isTrusted && e.target.closest('#vtbox-liga')) {
                devolverControleManual();
                setTimeout(sincronizarControleManual, 0);
            }
        }, true);
        document.addEventListener('keydown', (e) => {
            if (e.isTrusted && e.key === 'F8') {
                devolverControleManual();
                setTimeout(sincronizarControleManual, 0);
            }
        }, true);
        document.addEventListener('click', (e) => {
            if (!run || run.estado !== 'rodando') return;
            const b = e.target.closest('button');
            if (!b) return;
            const global = /^(enter|entrar)$/i.test(texto(b)) && b.closest('#wbList, #wbRows, .wb-abox');
            const mapa = RT && ['upar', 'mapa'].includes(atividadeAtual()) && b.matches('.amf-ir.amf-enf');
            const dungeon = atividadeAtual() === 'dungeon' && /^Entrar$/i.test(texto(b)) && b.closest('.amk-carta');
            if (!global && !mapa && !dungeon) return;
            run.entradas++;
            ultimaBuscaEmEspera = -Infinity;
            run.chefeAtual = identificarChefe(b);
            run.tentativasChefe = 0;
            run.hashDesafioAtual = null;
            registrar('tentativa_de_entrada', { numero: run.entradas, chefe: run.chefeAtual });
        }, true);
        document.addEventListener('input', (e) => {
            if (!run || !['rodando', 'captcha_detectado'].includes(run.estado)) return;
            const challenge = detectarCaptcha(document);
            if (!challenge || challenge.input !== e.target || String(e.target.value).length !== 4 || run.respostaRegistrada) return;
            run.respostaRegistrada = true;
            registrar('resposta_de_4_caracteres_digitada');
        }, true);
        setInterval(observar, 250);
        observar();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar, { once: true });
    else montar();
})();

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

(function (factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else setTimeout(() => api.iniciar(document, globalThis.VTRuntime), 0);
})(function () {
    'use strict';
    function dentroDaZona(leitura) {
        return !!leitura && Array.isArray(leitura.zona) && leitura.agulha >= leitura.zona[0] && leitura.agulha <= leitura.zona[0] + leitura.zona[1];
    }
    function diarioPesca(runtime, doc, storage) {
        const memoria = new Map();
        function registro() {
            const nome = doc.querySelector('.rpv-nome, .hud-nome, #pNome')?.textContent?.trim() || '';
            const chave = 'arcPescaDia:' + (nome || 'local');
            const dia = runtime.diaBrasilia();
            let dados = memoria.get(chave);
            try { dados = JSON.parse(storage?.getItem(chave) || 'null') || dados; } catch {}
            if (dados?.dia !== dia) dados = { dia };
            return { nome, chave, dados };
        }
        function gravar(chave, dados) {
            memoria.set(chave, dados);
            try { storage?.setItem(chave, JSON.stringify(dados)); } catch {}
        }
        function marcar(fim, motivo) {
            const { nome, chave, dados } = registro();
            if (dados.fim || (fim ? !dados.inicio : dados.inicio)) return;
            if (fim) dados.fim = motivo;
            else dados.inicio = true;
            gravar(chave, dados);
            // Depois de uma retomada, o novo encerramento não repete o aviso do dia.
            if (fim && dados.fimAvisado) { runtime.log('Pescaria pausada de novo · ' + motivo); return; }
            if (fim) { dados.fimAvisado = true; gravar(chave, dados); }
            const titulo = fim ? 'Pescaria do dia concluída' : 'Pescaria iniciada';
            const detalhe = (nome ? nome + ' · ' : '') + motivo;
            runtime.log(titulo + ' · ' + detalhe);
            runtime.core.notificar?.('ARC: ' + titulo, detalhe, 'fishing_pole_and_fish', 3);
        }
        return {
            dia: () => runtime.diaBrasilia(),
            inicio: motivo => marcar(false, motivo),
            fim: motivo => marcar(true, motivo),
            concluida: () => registro().dados.fim || '',
            // 3.28.7: reabre o dia quando o motivo foi falta de minhocas e elas voltaram.
            reabrir() {
                const { chave, dados } = registro();
                // 3.38.0: sem fim gravado (o bot começou o dia sem minhocas) não há o que reabrir, mas pode retomar.
                if (!dados.fim) return true;
                delete dados.fim; gravar(chave, dados);
                return true;
            },
        };
    }

    // O motor de chefes concede uma janela de pesca e a renova a cada consulta.
    const MINHOCAS_RETOMAR = 200;
    const semIscas = (motivo) => /minhoca|isca/i.test(motivo || '') && !/limite/i.test(motivo || '');
    function criarEsperaPesca(runtime, motor, diario, now = Date.now, contarIscas = () => undefined) {
        let livre = null, consulta = 0, controle = 0, limite = 0, conferirIscas = 0;
        let favoritos = new Set(), preferencia = null, suspensa = '', dia = '', revisar = 0;
        let consultando = false, proximo = '', nasceuAte = 0, errosSeguidos = 0;
        function interromper() {
            const ativa = !!livre;
            livre = null; consulta = controle = limite = 0; consultando = false;
            if (ativa) {
                try { motor.parar(); } catch (e) { runtime.log('Erro ao parar a pesca: ' + e.message); }
            }
        }
        function suspender(motivo) {
            interromper();
            suspensa = motivo;
            dia = diario.dia();
            runtime.log('Somente World Boss · ' + motivo);
            runtime.status('Somente World Boss · ' + motivo);
        }
        function somenteChefes() {
            if (now() >= revisar) {
                revisar = now() + 1000;
                if (dia !== diario.dia()) { dia = diario.dia(); suspensa = ''; motor.reiniciar(); }
                // As minhocas caem na Caçada. Com estoque de novo, volta a pescar no mesmo dia.
                if (suspensa && semIscas(suspensa) && now() >= conferirIscas) {
                    conferirIscas = now() + 60000;
                    let qtd; try { qtd = contarIscas(); } catch (_) {}
                    if (Number.isFinite(qtd) && qtd >= MINHOCAS_RETOMAR && diario.reabrir?.() !== false) {
                        suspensa = ''; motor.reiniciar();
                        runtime.log('Pescaria retomada · ' + qtd + ' minhocas na mochila');
                    }
                }
                if (!suspensa) {
                    const fim = diario.concluida();
                    if (fim) suspender(fim);
                }
            }
            return !!suspensa;
        }
        function acompanhar() {
            const atuais = runtime.agendaFavoritos?.atuais();
            if (Array.isArray(atuais)) {
                const valor = JSON.stringify(atuais);
                if (preferencia !== null && preferencia !== valor) interromper();
                preferencia = valor;
                favoritos = new Set(atuais);
            }
            controle = now() + 3500;
        }
        function tick() {
            if (!livre) return;
            const t = now();
            if (t >= controle || t >= limite || !runtime.canAct('chefesPesca') || runtime.emEncontro()) {
                interromper(); return;
            }
            if (consultando && t > consulta + 3500) { interromper(); return; }
            if (consultando || t >= consulta || !livre()) return;
            // 3.38.0: um erro isolado (HUD redesenhando) só interrompe; três seguidos suspendem a pescaria.
            try { motor.tick(); errosSeguidos = 0; } catch (e) {
                if (++errosSeguidos >= 3) { errosSeguidos = 0; suspender('Erro na pescaria · ' + e.message); }
                else { runtime.log('Pescaria · erro passageiro: ' + e.message); interromper(); }
            }
        }
        return {
            tick, interromper, acompanhar, somenteChefes, suspender,
            navegando: () => false,
            // Linha na água: a manutenção espera para não perder a isca.
            ocupado: () => { try { return !!livre && !!motor.emEncontro?.(); } catch (_) { return false; } },
            podeConsultar: aberta => aberta || consultando || now() >= consulta,
            consultar() { if (!consultando) consulta = now(); consultando = true; },
            avisarNascimento(key) {
                if (!livre || (key && favoritos.size && !favoritos.has(key))) return;
                nasceuAte = now() + 5000;
                interromper();
                runtime.status('Favorito nasceu · conferindo entrada');
            },
            aguardar(valido) {
                const t = now(), api = runtime.agendaFavoritos;
                if (!api || somenteChefes()) return;
                const agenda = api.ler();
                if (!agenda.pronta || t < nasceuAte) { interromper(); return; }
                favoritos = new Set(agenda.chefes.map(c => c.key).filter(Boolean));
                const plano = api.planejar(agenda, t);
                proximo = plano.proximo?.nome || '';
                if (plano.janela) {
                    interromper(); runtime.status('Aguardando favorito · ' + proximo); return;
                }
                if (!api.fechar()) { suspender('Feche a lista de chefes e pause/ligue para tentar novamente.'); return; }
                // A reconsulta de segurança só suspende os cliques, sem descartar a linha.
                limite = plano.proximo ? plano.proximo.proximoEm - 10000 : Infinity;
                consulta = Math.min(plano.consultarEm, t + (agenda.chefes.some(c => !c.proximoEm) ? 5000 : 30000));
                controle = t + 3500;
                consultando = false;
                livre = valido;
                tick();
            },
            parar() { interromper(); suspensa = ''; revisar = nasceuAte = 0; motor.reiniciar(); },
            resumo() {
                if (suspensa) return 'Somente World Boss · ' + suspensa;
                if (!livre) return 'Prioridade World Boss';
                return 'Pesca · ' + motor.resumo() + (proximo ? ' · próximo: ' + proximo : '');
            },
        };
    }
    function criarPesca({ runtime, doc, diario, modo = 'pesca', aoParar, getMapa, getVT, getSala, getMinhocas = () => undefined, now = () => Date.now() }) {
        let leitura = null, indice = 1, preparado = false, ultimaEntrada = 0, ultimaAcao = 0, ultimaTrocaIsca = 0, fisgouEm = 0, faseAnterior = '';
        const vazios = new Set();
        let ultimoLance = 0, ultimoCliquePesca = 0;
        let ultimoProgresso = null, ultimaFase = '', zeroDesde = null, checarIscas = 0, quantidade;
        let lancou = false;
        // Deixa a agulha cruzar a faixa inteira uma vez e só puxa a partir da segunda passagem.
        let passagens = 0, naFaixa = false;
        function contarPassagem() {
            const dentro = dentroDaZona(leitura);
            if (naFaixa && !dentro) passagens++;
            naFaixa = dentro;
        }
        function concluir(motivo, fim = false) {
            if (fim) diario?.fim(motivo);
            if (aoParar) aoParar(motivo);
            // 3.42.0: a pescaria de Minerar (pepita) termina voltando à mineração, sem desligar o bot.
            else if (modo === 'pesca' && runtime.modoBase?.() === 'pepita' && runtime.pepitaVoltar?.(motivo)) parar();
            else { runtime.pausar(motivo); parar(); }
        }
        const mapa = () => getMapa();
        const vt = () => getVT();
        const nota = () => doc.querySelector('#pescaHud .ph-nota')?.textContent || '';
        const acaoTexto = () => doc.querySelector('#pescaHud .ph-acao')?.textContent || '';
        function garantirIsca() {
            const botoes = [10, 5, 1].filter(n => quantidade == null || n <= quantidade)
                .map(n => doc.querySelector('#pescaHud .ph-isca[data-n="' + n + '"]'));
            const botao = botoes.find(b => b && (!b.disabled || b.classList.contains('on')));
            if (!botao) return false;
            if (botao.classList.contains('on')) return true;
            const agora = now();
            if (!botao.disabled && agora - ultimaTrocaIsca >= 500) { ultimaTrocaIsca = agora; VTAHK.clique(botao); }
            return false;
        }
        function instalarHook() {
            const p = vt()?.pesca;
            if (!p || p.__vtHook) return;
            const original = p.barra;
            p.__vtHook = true;
            p.barra = function (valor) { leitura = valor; contarPassagem(); return original.call(this, valor); };
        }
        function entrar() {
            const sim = doc.querySelector('#cfmYes');
            if (sim?.offsetParent && /Enseada dos Pescadores/i.test(doc.querySelector('.mkt-confirm-txt')?.textContent || '')) { VTAHK.clique(sim); return; }
            const menu = doc.querySelector('.rtp-menu'), pesca = doc.querySelector('.rtp-pesca');
            if (pesca && !pesca.offsetParent) VTAHK.clique(menu);
            else VTAHK.clique(pesca);
        }
        function sairFisico() {
            const s = doc.querySelector('#pescaHud .ph-sair');
            if (s && s.offsetParent && typeof globalThis.VTAHK?.clique === 'function') { VTAHK.clique(s); return true; }
            return false;
        }
        function parar() {
            if (modo === 'chefesPesca' && doc.querySelector('#cfmNo')?.offsetParent &&
                /Enseada dos Pescadores/i.test(doc.querySelector('.mkt-confirm-txt')?.textContent || '')) VTAHK.clique(doc.querySelector('#cfmNo'));
            // 3.44.2: parar somente pelo botao "Parar" da HUD (clique fisico via AHK); sem API direta.
            if (mapa()?.ativa()) sairFisico();
            if (modo === 'pesca') vazios.clear();
            ultimoProgresso = zeroDesde = null; lancou = false; checarIscas = 0; ultimaFase = '';
            preparado = false; faseAnterior = ''; leitura = null;
        }
        function tick() {
            if (!runtime.canAct(modo)) { if (mapa()?.ativa()) parar(); return; }
            const t = now();
            if (ultimoProgresso === null) ultimoProgresso = t;
            if (modo === 'chefesPesca' && t - ultimoProgresso > 90000) {
                concluir('Sem progresso por 90 s. Pause e ligue para tentar outra vez.'); return;
            }
            const sala = getSala(), vtAtual = vt();
            if (!vtAtual) return;
            const naEnseada = doc.querySelector('#vtCampo')?.contentWindow?.VT_MAPA?.nome === 'pescaria';
            const aviso = naEnseada ? nota() : '';
            const acao = naEnseada ? acaoTexto() : '';
            if (t >= checarIscas || (acao !== ultimaFase && acao.includes('Lançar'))) {
                checarIscas = t + 500;
                try { quantidade = getMinhocas(); } catch { quantidade = undefined; }
                if (!Number.isFinite(quantidade)) quantidade = undefined;
            }
            if (acao !== ultimaFase) {
                if (/FISGAR|PUXAR|Lançar/.test(acao)) ultimoProgresso = t;
                ultimaFase = acao;
            }
            const emCurso = naEnseada && mapa()?.ativa() &&
                (/FISGAR|PUXAR/.test(acao) || (lancou && /aguard|esper|mord|…|\.\.\./i.test(acao)));
            if (/mochila cheia|pesca foi bloqueada/i.test(aviso)) { concluir(aviso); return; }
            if (lancou && !/FISGAR|PUXAR/.test(acao) && t - ultimoLance < 1800 && quantidade === 0) return;
            if (!/FISGAR|PUXAR/.test(acao) && /sem (?:minhocas|iscas)|limite (?:diário|de (?:iscas|pescaria|pesca))|(?:minhocas|iscas) (?:acabaram|esgotadas)/i.test(aviso)) {
                concluir(aviso, true); return;
            }
            // O jogo pode debitar a última isca ao lançar. Termine a fisgada antes de sair.
            if (!emCurso && quantidade !== undefined && quantidade <= 0) {
                if (zeroDesde === null) zeroDesde = t;
                if (t - zeroDesde >= 1500) concluir('Sem minhocas para pescar.', true);
                return;
            }
            zeroDesde = null;
            if (modo === 'pesca' && !emCurso && runtime.core?.checarServicos?.()) return;
            // 3.43.81: o resultado "Caçada encerrada" agora vive em #panelHunt.hunt-solto com botão .hs-x
            // (o antigo #cupBox .cup-x não existe mais e a janela ficava aberta cobrindo a tela).
            const xResultado = doc.querySelector('#panelHunt.hunt-solto .hs-x') || doc.querySelector('#cupBox .cup-x');
            if (xResultado && xResultado.offsetParent) VTAHK.clique(xResultado);
            if (!preparado) {
                if (!runtime.prepararColeta()) { runtime.status('Confirmando que a Caçada parou'); return; }
                if (!runtime.prepararModo()) { runtime.status(`Trocando para Build ${runtime.buildNecessaria()}`); return; }
                preparado = true;
            }
            if (!naEnseada) {
                const agora = now();
                if (agora - ultimaEntrada > 2000) { ultimaEntrada = agora; runtime.status('Abrindo Menu → Pescaria'); entrar(); }
                return;
            }
            if (!sala) { runtime.status('Carregando os pesqueiros da Enseada'); return; }
            instalarHook();
            const pesqueiros = sala.pesqueiros || [];
            if (!pesqueiros.length) {
                if (modo === 'pesca') concluir('Nenhum pesqueiro disponível.');
                return;
            }
            indice = ((indice % pesqueiros.length) + pesqueiros.length) % pesqueiros.length;
            if (!mapa()?.ativa()) {
                const alvo = pesqueiros[indice];
                // 3.44.2: inicia fisicamente clicando no alvo do pesqueiro no canvas do campo;
                // o proprio jogo leva o heroi ate o pe e chama ARC_VTC.pesca (sem comeca direto).
                const q = alvo && alvo.alvo;
                const win = doc.querySelector('#vtCampo')?.contentWindow;
                if (!q || typeof globalThis.VTAHK?.cliqueMundo !== 'function') return;
                const t = now();
                if (t - ultimoCliquePesca >= 2500) {
                    ultimoCliquePesca = t;
                    VTAHK.cliqueMundo(win, q[0], q[1]);
                }
                runtime.status('Pescaria: indo ao ' + (alvo.nome || 'pesqueiro'));
                return;
            }
            if (/Você já pescou os peixes daqui/i.test(aviso)) {
                vazios.add(indice);
                sairFisico();
                if (vazios.size >= pesqueiros.length) { concluir('Todos os pesqueiros esgotados.', true); return; }
                do { indice = (indice + 1) % pesqueiros.length; } while (vazios.has(indice));
                preparado = true; return;
            }
            const agora = now();
            // 3.28.6: informa a fase no painel. Sem isso o status ficava parado no último texto do motor
            // de chefes ("abrindo a lista de chefes") e o detector de travamento recarregava o jogo.
            const nomePesqueiro = pesqueiros[indice]?.nome || 'Enseada';
            runtime.status('Pescaria · ' + nomePesqueiro + ' · ' + (/FISGAR/.test(acao) ? 'fisgando' : /PUXAR/.test(acao) ? 'puxando'
                : acao.includes('Lançar') ? 'lançando' : 'aguardando mordida'));
            if (acao.includes('Lançar') && !garantirIsca()) { runtime.status('Pescaria: selecionando iscas'); return; }
            // 3.44.2: Lançar/FISGAR/PUXAR somente pelo botao .ph-acao da HUD (clique fisico via AHK),
            // sem fallback para ARC_PESCA_MAPA.acao().
            const acaoFisica = () => {
                const b = doc.querySelector('#pescaHud .ph-acao');
                if (b && b.offsetParent && !b.disabled && typeof globalThis.VTAHK?.clique === 'function') { VTAHK.clique(b); return true; }
                return false;
            };
            if (acao.includes('FISGAR')) {
                if (faseAnterior !== 'mordida') { passagens = 0; naFaixa = false; acaoFisica(); fisgouEm = agora; faseAnterior = 'mordida'; }
                return;
            }
            if (acao.includes('PUXAR')) {
                faseAnterior = 'puxar';
                if (agora - fisgouEm >= 360 && passagens >= 1 && dentroDaZona(leitura) && agora - ultimaAcao > 250) {
                    ultimaAcao = agora; acaoFisica();
                }
                return;
            }
            const esperaRetry = /Calma/i.test(aviso) ? 30000 : 2500;
            if (acao.includes('Lançar') && agora - ultimaAcao > esperaRetry) {
                ultimaAcao = ultimoLance = agora; faseAnterior = ''; lancou = true;
                if (acaoFisica()) diario?.inicio('Primeiro lançamento · ' + pesqueiros[indice].nome);
                else lancou = false;
                return;
            }
            faseAnterior = acao.includes('…') ? faseAnterior : '';
        }
        return {
            tick, parar,
            reiniciar() { vazios.clear(); },
            emEncontro() { return !!mapa()?.ativa() && !acaoTexto().includes('Lançar'); },
            resumo() { return doc.querySelector('#pescaHud .ph-tally')?.textContent || nota() || 'aguardando'; },
        };
    }
    function iniciar(doc, runtime) {
        if (!runtime?.core || runtime.motores.pesca) return;
        const jogo = typeof unsafeWindow !== 'undefined' ? unsafeWindow : globalThis;
        const diario = diarioPesca(runtime, doc, jogo.localStorage);
        const opcoes = { runtime, doc, diario,
            getMapa: () => jogo.ARC_PESCA_MAPA,
            getVT: () => doc.querySelector('#vtCampo')?.contentWindow?.VT_MP,
            getSala: () => jogo.ARC_PESCARIA,
            getMinhocas: () => jogo.ArcChar?.countItems?.('minhoca'),
        };
        const motor = criarPesca(opcoes);
        const combinado = criarPesca({ ...opcoes, modo: 'chefesPesca', aoParar: motivo => misto.suspender(motivo) });
        const misto = criarEsperaPesca(runtime, combinado, diario, Date.now, opcoes.getMinhocas);
        runtime.registrar('pesca', motor);
        runtime.registrar('chefesPesca', misto);
        setInterval(() => {
            if (runtime.atividadeAtual() === 'chefesPesca') misto.tick();
            else if (runtime.atividadeAtual() === 'pesca') motor.tick();
        }, 40);
    }
    return { MINHOCAS_RETOMAR, diarioPesca, criarEsperaPesca, criarPesca, dentroDaZona, iniciar };
});

(function(factory){
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else setTimeout(() => api.iniciar(document, globalThis.VTRuntime), 0);
})(function(){
    'use strict';
    // Rota inicial de ferro no salão de Osric. Coordenadas do minimapa, não da janela.
    const ferro = [[35,31],[40,26],[45,28.5],[48,19],[58.5,29.5],[31,40],[16.5,39],[23,46],[37.5,47]];
    // Jade e Granada no mesmo salão, habilitadas só com a profissão no Nv 2.
    const gemas = [[31,25.5,'Jade'],[28,31,'Jade'],[24.5,27.5,'Granada']];
    const osric=[20,12],inicio=[20,22],fim=[185,116];
    // Ponto de clique do Osric no chão do HD2D (x, z do mundo), medido no jogo em 21/12 de duas posições.
    const OSRIC_HD2D=[411,265];
    // Minerar (pepita): ponto de espera na entrada da mina, entre o Osric e o Ferro do salão inicial.
    const ENTRADA_PEPITA=[24,22];
    const distancia=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    // Corredores e salões adicionais percorridos na gravação com Mineração
    // Nv 7. Os vértices delimitam a cobertura, sem impor a ordem da caminhada.
    const trechosAvancados=[
        [[35,26],[39,42],[42,50],[47,41],[54,30]],
        [[173,23],[174,34],[182,47],[193,60],[193,82],[196,97],[195,99],[178,99],
            [174,88],[171,88],[170,95],[178,97],[182,106],[182,116]],
        [[182,116],[169,117],[158,128],[139,128],[136,123],[138,116],[134,106],[129,99],
            [124,99],[123,108],[119,114],[115,123],[110,134],[103,141],[96,146],
            [99,149],[110,149],[113,143],[122,137]]
    ];
    const margemAvancada=10;
    function distanciaAoTrecho(p,a,b){
        const dx=b[0]-a[0],dy=b[1]-a[1];
        const f=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));
        return distancia(p,[a[0]+f*dx,a[1]+f*dy]);
    }
    function amostrarTrechos(area,trechos){
        const presentes=new Set(area.map(p=>p.join(',')));
        for(const linha of trechos){
            for(let i=1;i<linha.length;i++){
                const a=linha[i-1],b=linha[i];
                const passos=Math.max(1,Math.ceil(distancia(a,b)/5));
                for(let j=0;j<=passos;j++){
                    const p=a.map((v,k)=>Math.round(v+(b[k]-v)*j/passos));
                    const chave=p.join(',');
                    if(!presentes.has(chave)){presentes.add(chave);area.push(p);}
                }
            }
        }
    }
    // A entrada fica junto à borda. Deixa margem para as rochas ao redor dos extremos.
    function pontoJazida(pos,r){
        if(!pos || !Number.isFinite(r.x) || !Number.isFinite(r.y))return null;
        const escala=19.2*(Number(r.c?.ownerDocument?.defaultView?.VT_MAPA?.ks)||1.3);
        if(!r.c?.clientWidth || !r.c?.clientHeight)return [pos[0]+r.x/escala,pos[1]+r.y/escala];
        return [Math.max(0,pos[0]-r.c.clientWidth/(2*escala))+r.x/escala,
            Math.max(0,pos[1]-r.c.clientHeight/(2*escala))+r.y/escala];
    }
    function naRegiao(pos,r,nivel=5){
        if(!r.c?.clientWidth || !r.c?.clientHeight)return true;
        if(r.x<24 || r.y-10<24 || r.x>r.c.clientWidth-24 || r.y-10>r.c.clientHeight-24)return false;
        const ponto=pontoJazida(pos,r);
        if(!ponto)return false;
        const [x,y]=ponto;
        if(nivel<=2)return x>=inicio[0]-8 && x<=65 && y>=osric[1] && y<=55;
        if(x>=inicio[0]-8 && x<=fim[0]+6 && y>=osric[1] && y<=fim[1]+6)return true;
        // A margem inclui rochas visíveis nas laterais do corredor gravado,
        // evitando habilitar todo o retângulo que contém os novos extremos.
        return nivel>=6 && trechosAvancados.some(linha=>linha.some((b,i)=>i>0 &&
            distanciaAoTrecho([x,y],linha[i-1],b)<=margemAvancada));
    }
    // Amostras de cobertura dos salões e do corredor. Não são destinos obrigatórios.
    // Cada leitura sem alvos elimina de uma vez toda a parte visível.
    function varredura(nivel=5){
        const area=[];
        const limiteX=nivel<=2?60:fim[0];
        for(let x=inicio[0];x<=limiteX;x+=5){
            const sul=nivel<=2?50:x<130?42:x<160?62:fim[1];
            for(let y=inicio[1];y<sul;y+=5)area.push([x,y]);
            area.push([x,sul]);
        }
        if(nivel>=6)amostrarTrechos(area,trechosAvancados);
        let pendentes=area.slice(),evitar=[];
        function proximo(pos,alcance=[18,10]){
            const [rx,ry]=alcance;
            const cobre=(a,b)=>Math.abs(a[0]-b[0])<=rx && Math.abs(a[1]-b[1])<=ry;
            pendentes=pendentes.filter(p=>!cobre(pos,p));
            if(!pendentes.length)return null;
            // Prefere cobrir mais área nova num deslocamento curto. A posição pós-coleta
            // determina a próxima busca, mesmo se o personagem atravessou o salão.
            let melhor=null,nota=-1;
            for(const p of area){
                if(cobre(pos,p) && distancia(pos,p)<5)continue;
                if(evitar.some(b=>distancia(b,p)<6))continue;
                const d=distancia(pos,p);
                const ganho=pendentes.reduce((n,q)=>n+Number(cobre(p,q)),0);
                if(!ganho)continue;
                const valor=ganho/((8+d)**1.35);
                if(valor>nota){melhor=p;nota=valor;}
            }
            if(!melhor){evitar=[];return pendentes[0];}
            return melhor;
        }
        return {proximo,bloquear(p){evitar.push(p);},reiniciar(){pendentes=area.slice();evitar=[];},
            progresso:()=>Math.round(100*(1-pendentes.length/area.length))};
    }
    const norm = s => String(s || '').replace(/\s+/g,' ').trim();
    const nivelValido=n=>Number.isSafeInteger(n) && n>0;
    function limiteMinerio(nivel,teto){
        if(!nivelValido(nivel))return null;
        return nivelValido(teto)?Math.min(nivel,teto):nivel;
    }
    const niveisIniciais={ferro:1,jade:2,granada:2};
    function nivelPeloNome(s){
        const m=norm(s).match(/^Jazida (?:de |da |do )?(Ferro|Jade|Granada)$/i);
        return m?niveisIniciais[m[1].toLowerCase()]:null;
    }
    function jazidaCompativel(j,nivel){
        if(!nivelValido(nivel) || !nivelValido(j?.nv) || j.nv>nivel)return false;
        const conhecido=nivelPeloNome(j.s);
        // Os níveis iniciais só são liberados pelos nomes já confirmados.
        // Uma leitura ambígua de outra rocha nunca autoriza Ferro/Jade/Granada.
        return conhecido!==null?conhecido===j.nv:j.nv>=3;
    }
    function ficha(t) {
        t=norm(t);
        const d=t.match(/Durabilidade\s*:?\s*(\d+)\s*\/\s*(\d+)/i);
        // Vincula o XP ao cabeçalho de Mineração da ficha atual. Não confunde
        // a exigência da próxima picareta ou o XP de Pesca com a profissão.
        const progresso=[...t.matchAll(/([\d.]+)\s*\/\s*([\d.]+)\s*XP\b/gi)];
        const cabecalhos=[...t.matchAll(/Mineração\s*[·:-]?\s*Nv\.?\s*(\d+)\b/gi)];
        const candidatos=[];
        for(const xp of progresso){
            const cab=cabecalhos.findLast(m=>m.index<xp.index);
            if(!cab)continue;
            const antes=t.slice(Math.max(0,cab.index-40),cab.index);
            const entre=t.slice(cab.index+cab[0].length,xp.index);
            if(entre.length>100 || /Pesca|Nv\.?\s*\d|Requer|Precisa|Próxima|Herói|Ranking/i.test(entre) ||
                /(?:Requer|Exige|Necessita|Precisa(?: de)?|Próxima|Herói)\s*[:·-]?\s*$/i.test(antes))continue;
            const nv=+cab[1],atual=+xp[1].replace(/\./g,''),meta=+xp[2].replace(/\./g,'');
            if(nivelValido(nv) && Number.isSafeInteger(atual) && atual>=0 && Number.isSafeInteger(meta) && meta>0)
                candidatos.push({nv,xp:atual,meta});
        }
        const niveis=new Set(candidatos.map(c=>c.nv));
        const dados=niveis.size===1?candidatos[0]:{nv:null,xp:null,meta:null};
        return {sem:/sem picareta/i.test(t),dur:d?+d[1]:/Quebrada:\s*conserte/i.test(t)?0:null,
            max:d?+d[2]:null,...dados};
    }
    function ganho(a,b) {
        return a.xp!==null && b.xp!==null && (b.nv>a.nv || b.xp>a.xp);
    }
    function escolher(pos, ate, agora, nivel=1) {
        const dist = p => Math.hypot(pos[0]-p[0],pos[1]-p[1]);
        const pontos = nivel>=2 ? [...ferro,...gemas] : ferro;
        return pontos.filter(p => !(ate.get(p)>agora) && dist(p)>1.6)
            .sort((a,b)=>dist(a)-dist(b))[0];
    }
    // Só associa o nível desenhado na linha imediatamente abaixo do nome, no mesmo quadro.
    function lerRotulos(linhas,agora) {
        const recentes=linhas.filter(l=>agora-l.t<240);
        const saida=[];
        for(const n of recentes){
            if(!/^Jazida (?:de |da |do )?.+/i.test(n.s))continue;
            const v=recentes.filter(l=>l.c===n.c && Math.abs(l.t-n.t)<25 && Math.abs(l.x-n.x)<5 &&
                l.y-n.y>=7 && l.y-n.y<=26 && /^Nv\.?\s*\d+$/i.test(l.s));
            if(!v.length || v.some(l=>/voc[eê]|requer/i.test(l.s)))continue;
            const niveis=new Set(v.map(l=>+l.s.match(/\d+/)[0]));
            if(niveis.size!==1)continue;
            const nv=[...niveis][0];
            if(jazidaCompativel({...n,nv},100) && !saida.some(a=>Math.hypot(a.x-n.x,a.y-55-n.y)<8))
                saida.push({...n,nv,y:n.y+55});
        }
        return saida;
    }
    function escolherRara(lista,info,teto=0){
        const limite=limiteMinerio(info?.nv,teto);
        if(!limite || info.sem || !(info.dur>0))return null;
        return lista.filter(j=>jazidaCompativel(j,limite)).sort((a,b)=>a.dist-b.dist)[0] || null;
    }
    // OCR local por comparação de palavras e dígitos. Somente o canvas do campo.
    function lerImagem(rgba,w,h,c,modelos,ferreiro=false,escuro=false){
        const claro=new Uint8Array(w*h);
        for(let i=0,k=0;i<claro.length;i++,k+=4)
            claro[i]=+(rgba[k]>(escuro?105:172) && rgba[k+1]>(escuro?90:142) && rgba[k+2]>(escuro?55:86) && rgba[k+2]<=rgba[k]+16 && rgba[k+3]>160);
        // Junta traços em várias linhas antes de separar as palavras.
        const grupos=[],col=new Int16Array(w);
        for(let y=0;y<h-35;y++){
            let inicio=-1,fim=-1,n=0;
            for(let x=0;x<=w;x++){
                if(x<w){
                    col[x]+=claro[y*w+x]-(y>=9?claro[(y-9)*w+x]:0);
                    if(col[x]>0){
                        if(inicio<0)inicio=x;
                        fim=x;n+=col[x];continue;
                    }
                }
                if(inicio>=0 && (x-fim>8 || x===w)){
                    // Títulos como "Jazida de Ouro Rúnico" são maiores que os
                    // nomes das jazidas iniciais, principalmente com zoom.
                    const largura=fim-inicio+1;
                    if(n>=84 && largura>62 && largura<=(ferreiro?165:220)){
                        const cx=Math.round((inicio+fim)/2);
                        const grupo=grupos.findLast(p=>Math.abs(p.x-cx)<12 && y-p.y<10);
                        if(!grupo)grupos.push({x:cx,y,n,largura});
                        else if(grupo.n<n)Object.assign(grupo,{x:cx,y,n,largura});
                    }
                    inicio=-1;n=0;
                }
            }
        }
        modelos.diag=w+'x'+h+' · '+grupos.length+' linhas';let melhor=0;
        const resultado=[];
        for(const g of grupos.slice(0,90)){
            function linha(y0,y1,rx){
                let l=w,r=0,u=h,d=0,n=0;
                for(let y=Math.max(0,y0);y<=y1;y++)for(let x=Math.max(0,g.x-rx);x<Math.min(w,g.x+rx);x++)
                    if(claro[y*w+x]){l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);d=Math.max(d,y);n++;}
                return {l,r,u,d,n,width:r-l+1,height:d-u+1};
            }
            if(ferreiro){
                // O convite "clique pra falar" fica acima das duas linhas do NPC.
                const nome=linha(g.y+4,g.y+18,28), oficio=linha(g.y+25,g.y+34,30);
                if(nome.width>=29 && nome.width<=54 && oficio.width>=32 && oficio.width<=60 &&
                    comparar(nome,modelos.osric).nota>=.65 && comparar(oficio,modelos.ferreiro).nota>=.46)
                    return [{c,x:g.x,y:oficio.d+38}];
                continue;
            }
            const raioTitulo=Math.max(79,Math.ceil(g.largura/2)+6);
            const titulo=linha(g.y-12,g.y+2,raioTitulo);
            if(titulo.width<68 || titulo.width>220 || titulo.height<6 || titulo.height>16)continue;
            const nv=linha(titulo.d+2,titulo.d+16,31);
            if(nv.width<14 || nv.width>38 || nv.height<4 || nv.n<18 || Math.abs((nv.l+nv.r)/2-g.x)>7)continue;
            function comparar(b,tipos,fracao=0,folga=14){
                const notas=new Map();
                for(const m of tipos){
                    if(Math.abs(m.width-b.width)>folga)continue;
                    let acertos=0,soma=0;
                    for(let y=0;y<b.height;y++)for(let x=Math.floor(b.width*fracao);x<b.width;x++){
                        const p=claro[(b.u+y)*w+b.l+x];
                        const q=m.bits[Math.floor((y+.5)*m.height/b.height)*m.width+Math.floor((x+.5)*m.width/b.width)];
                        soma+=p+q;acertos+=p*q;
                    }
                    const f=2*acertos/(soma||1);
                    notas.set(m.nome,Math.max(f,notas.get(m.nome)||0));
                }
                const ordem=[...notas].sort((a,b)=>b[1]-a[1]);
                const [nome,nota]=ordem[0]||['',0];
                return {nome,nota,margem:nota-(ordem[1]?.[1]||0)};
            }
            // A parte comum do rótulo domina a comparação inteira. O final
            // contém o dígito do nível e o nome que distingue cada minério.
            const nome=comparar(titulo,modelos.nomes,.52,10);
            const nivel=comparar(nv,modelos.niveis,.54,6);
            if(nome.nota+nivel.nota>melhor){
                melhor=nome.nota+nivel.nota;
                modelos.diag=nome.nome+Math.round(nome.nota*100)+' N'+nivel.nome+' '+Math.round(nivel.nota*100);
            }
            if(!nivelValido(nivel.nome) || nivel.nota<.68 || nivel.margem<.05)continue;
            let req=niveisIniciais[String(nome.nome).toLowerCase()],rotulo='Jazida de '+nome.nome;
            if(nivel.nome>=3 && nivel.nome<=9 && modelos.prefixos){
                const prefixo=modelos.prefixos.some(m=>{
                    const width=Math.round(m.width*titulo.height/m.height);
                    return width<titulo.width && comparar({...titulo,width},[m]).nota>=.62;
                });
                if(!prefixo)continue;
                req=nivel.nome;rotulo='Jazida Nv '+req;
            }else{
                const tituloInteiro=comparar(titulo,modelos.nomes,0,10);
                if(!req || req!==nivel.nome || nome.nota<.75 || nome.margem<.08 ||
                    tituloInteiro.nome!==nome.nome || tituloInteiro.nota<.72)continue;
            }
            const x=(nv.l+nv.r)/2,y=nv.d+Math.round(39*Math.min(1.3,Math.max(1,nv.width/21)));
            resultado.push({c,x,y,s:rotulo,nv:req,ocr:true,t:Date.now(),dist:Math.hypot(x-w/2,y-h/2)});
        }
        return resultado;
    }
    function criarLeitorVisual(doc){
        const tela=doc.createElement('canvas'),ctx=tela.getContext('2d',{willReadFrequently:true});
        const modelos={nomes:[],niveis:[],prefixos:[],osric:[],ferreiro:[]};
        function modelo(destino,nome,texto,fonte){
            ctx.clearRect(0,0,160,28);ctx.font=fonte;ctx.fillStyle='white';ctx.fillText(texto,2,20);
            const a=ctx.getImageData(0,0,160,28).data;
            let l=160,r=0,u=28,d=0;
            for(let i=0;i<4480;i++)if(a[i*4+3]>130){
                const x=i%160,y=Math.floor(i/160);
                l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);d=Math.max(d,y);
            }
            const bits=[];
            for(let y=u;y<=d;y++)for(let x=l;x<=r;x++)bits.push(+(a[(y*160+x)*4+3]>130));
            destino.push({nome,bits,width:r-l+1,height:d-u+1});
        }
        function ler(ferreiro=false){
            const telas=[...(doc.querySelector('#vtCampo')?.contentDocument?.querySelectorAll('canvas')||[])].filter(e=>e.clientWidth>300&&e.clientHeight>200).sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight);
            const c=telas[0];
            if(!c || !c.clientWidth || !c.clientHeight)return [];
            if(!modelos.nomes.length){
                for(const f of ['Georgia','Arial','serif','Verdana'])for(const tam of [10,11,12,13,14,15,16,17]){
                    modelo(modelos.prefixos,'Jazida','Jazida','bold '+tam+'px '+f);
                    modelo(modelos.osric,'Osric','Osric','bold '+tam+'px '+f);
                    modelo(modelos.ferreiro,'Ferreiro','Ferreiro',tam+'px '+f);
                }
                for(const nome of ['Ferro','Granada','Jade','Prata','Obsidiana','Ouro Rúnico'])for(const f of ['Georgia','Arial','serif'])for(const tam of [11,12,13,14,15,16,17])
                    modelo(modelos.nomes,nome,'Jazida de '+nome,'bold '+tam+'px '+f);
                for(const n of [1,2,3,4,5,6,7,8,9])for(const f of ['Arial','Georgia','Verdana'])for(const tam of [8,9,10,11,12])
                    modelo(modelos.niveis,n,'NV '+n,'bold '+tam+'px '+f);
            }
            const w=c.clientWidth,h=c.clientHeight;
            if(tela.width!==w || tela.height!==h){tela.width=w;tela.height=h;}
            ctx.clearRect(0,0,w,h);
            const leituras=[];
            for(const camada of telas){
                if(camada.clientWidth!==w || camada.clientHeight!==h)continue;
                ctx.clearRect(0,0,w,h);
                ctx.drawImage(camada,0,0,w,h);
                const dados=ctx.getImageData(0,0,w,h).data;
                const achados=lerImagem(dados,w,h,c,modelos,ferreiro);
                leituras.push((camada.id||'HUD')+': '+modelos.diag.replace(w+'x'+h+' · ',''));
                if(achados.length)return achados;
                if(ferreiro){
                    const escuro=lerImagem(dados,w,h,c,modelos,true,true);
                    if(escuro.length)return escuro;
                }
            }
            modelos.diag=leituras.join(' / ');
            return [];
        }
        return {ler,diag:()=>modelos.diag||"sem imagem"};
    }
    function criarRadar(doc,visual=false){
        const leitor=visual?criarLeitorVisual(doc):null;
        let ctx,orig,obs,linhas=[],ultimo=0,minerando=0,ultimaImagem=0;
        function limpar(){
            try{if(ctx && ctx.fillText===obs)ctx.fillText=orig;}catch{}
            ctx=null;linhas=[];minerando=0;
        }
        function ler(amostrar=false){
            const now=Date.now();
            if(!ctx || now-ultimo>2000){
                ultimo=now;
                const f=doc.querySelector('#vtCampo') || [...doc.querySelectorAll('iframe')].find(e=>e.offsetWidth&&/valterra/.test(e.src));
                const c=(visual && f?.contentDocument?.querySelector('canvas#game')) || [...(f?.contentDocument?.querySelectorAll('canvas')||[])].filter(e=>e.clientWidth>300&&e.clientHeight>200)
                  .sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
                if(c!==ctx?.canvas){
                    limpar();
                    const novo=c?.getContext('2d');
                    if(!novo)return amostrar && leitor?leitor.ler():[];
                    ctx=novo;orig=ctx.fillText;
                    const desenhar=orig;
                    obs=function(s,x,y){
                        try{
                            if(typeof s==='string' && /^minerando/i.test(s))minerando=Date.now();
                            if(typeof s==='string' && /^(Osric$|Ferreiro$|Jazida |Pepita|Nv\.?\s*\d)/i.test(s.trim())){
                                const m=this.getTransform(), tx=(m.a*x+m.c*y+m.e)*c.clientWidth/c.width, ty=(m.b*x+m.d*y+m.f)*c.clientHeight/c.height;
                                linhas.unshift({c,s:norm(s),x:tx,y:ty,t:Date.now()});
                                if(linhas.length>96)linhas.pop();
                            }
                        }catch{}
                        return desenhar.apply(this,arguments);
                    };
                    ctx.fillText=obs;
                }
            }
            const diretos=lerRotulos(linhas,now).map(p=>({...p,dist:Math.hypot(p.x-p.c.clientWidth/2,p.y-p.c.clientHeight/2)}));
            if(diretos.length || !amostrar || !leitor)return diretos;
            if(now-ultimaImagem<400)return [];
            ultimaImagem=now;
            return leitor.ler();
        }
        function osric(){
            ler();
            const nome=linhas.find(n=>n.s==='Osric' && Date.now()-n.t<200 && linhas.some(l=>
                l.s==='Ferreiro' && l.c===n.c && Math.abs(l.t-n.t)<30 && Math.abs(l.x-n.x)<6 && l.y-n.y>=8 && l.y-n.y<=26));
            return nome ? {...nome,y:nome.y+55} : leitor?.ler(true)[0];
        }
        // Rótulo de pepita desenhado no campo nos últimos 400 ms (sem nível).
        function pepita(){
            ler();
            const p=linhas.find(n=>/^Pepita\b/i.test(n.s) && Date.now()-n.t<400);
            return p?{...p,nv:0,pepita:true,y:p.y+55,dist:Math.hypot(p.x-p.c.clientWidth/2,p.y+55-p.c.clientHeight/2)}:null;
        }
        return {ler,limpar,osric,pepita,disponivel:()=>!!ctx?.canvas?.isConnected || !!doc.querySelector('#vtCampo')?.contentDocument?.querySelector('canvas')?.clientWidth,diag:()=>leitor?.diag(),ocupado:()=>Date.now()-minerando<280};
    }
    function criarOportunista(rt,ui,radar,now=Date.now){
        let ate=0,proxima=0,leitura=0,info=null,alvo=null,mapa='',tentativas=0,personagem='';
        let iniciouAlvo=0,paradoEm=0,posAlvo='',premioAntes=null,viuBarra=false;
        function parar(){ate=proxima=leitura=tentativas=0;info=alvo=null;mapa='';radar.limpar();}
        function sair(msg,ms=30000){
            if(msg)rt.log('Mineração · '+msg);
            ate=tentativas=0;alvo=null;proxima=now()+ms;
            return false;
        }
        function tentar(local,hp,desligar){
            const t=now();
            if(!rt.canAct('upar') || !local || /Praça|Minas Profundas|Arena/i.test(local))return false;
            const atual=ui.personagem?.();
            if(atual && atual!==personagem){parar();personagem=atual;}
            if(local!==mapa){parar();mapa=local;}
            if(hp<85)return alvo?sair('Vida baixa. Voltando ao combate.'):false;
            if(t<proxima)return false;
            const lista=radar.ler();
            if(!alvo && !tentativas && !lista.length)return false;
            const s=ui.ler();
            if(s.stop)return sair(s.stop,180000);
            if(alvo && ate){
                const pos=s.pos?.join(',');
                if(pos && pos!==posAlvo){posAlvo=pos;paradoEm=t;}
                const barra=!!radar.ocupado?.();
                const ativo=barra || (s.ocupado && t-iniciouAlvo<20000);
                if(ativo && t-iniciouAlvo<45000){
                    viuBarra=true;rt.status('Minerando · '+alvo.s+' · Nv '+alvo.nv);return true;
                }
                const terminou=viuBarra || (s.premio && s.premio!==premioAntes);
                if(!terminou && t<ate && t-paradoEm<2200)return true;
                ate=0;
            }
            if(alvo || !info || t-leitura>60000 || tentativas){
                if(!s.el){
                    if(++tentativas>4)return sair('Não consegui conferir a profissão. Retomando o up.',120000);
                    ui.abrir();proxima=t+1350;return true;
                }
                if(!tentativas && !alvo)return false;
                if(ui.prepararPainel?.(s.el)===false){proxima=t+600;return true;}
                const antes=info;
                const dados=s.info;
                if(!dados || !nivelValido(dados.nv) || !Number.isSafeInteger(dados.xp) ||
                    dados.xp<0 || !(dados.dur>0) || dados.sem){
                    info=null;
                    if(++tentativas<=6){proxima=t+1000;return true;}
                    ui.fechar(s.el);
                    return sair('Profissão ou picareta indisponível.',120000);
                }
                info=dados;leitura=t;tentativas=0;
                if(!ui.fechar(s.el))return sair('Feche a ficha de profissão.');
                if(alvo)return sair(antes && ganho(antes,info)?'XP confirmado após '+alvo.s+'. Retomando o up.':'Sem XP confirmado. Retomando o up.');
                proxima=t+600;return true;
            }
            if(s.el || s.mina || s.praca || !s.pos || info.xp===null)return false;
            const p=escolherRara(lista,info,rt.config?.nivelMaxMinerio);
            if(!p)return false;
            if(desligar()){proxima=t+400;return true;}
            premioAntes=s.premio;
            if(!ui.campo(s.pos,null,p))return sair('',5000);
            alvo=p;ate=t+15000;iniciouAlvo=paradoEm=t;posAlvo=s.pos.join(',');viuBarra=false;
            rt.log('Mineração · '+p.s+' Nv '+p.nv+' no mapa de up · profissão Nv '+info.nv);
            return true;
        }
        return {tentar,parar};
    }
    function motivoPausa(avisos,bolsa,mina){
        const risco=/picareta (?:está |foi |se )?(?:quebrada|quebrou)|limite (?:de mineração|por hora|horário)|sem durabilidade/i.exec(avisos);
        if(risco)return risco[0];
        const vagas=bolsa.match(/(\d+)\s+de\s+(\d+)\s+vagas/i);
        if(vagas && +vagas[2]>0 && +vagas[1]>=+vagas[2])return 'Mochila cheia';
        if(/100%\s*cheia|mochila cheia/i.test(bolsa))return 'Mochila cheia';
        // Fora das Minas o resultado da Caçada pode trazer um aviso antigo.
        if(!mina && vagas && +vagas[1]<+vagas[2])return;
        if(/mochila cheia|100%\s*cheia/i.test(avisos))return 'Mochila cheia';
    }
    function nasMinas(m,t,src,mapaAtivo=''){
        if(mapaAtivo==='minas_profundas')return true;
        if(/Você está nas Minas Profundas/i.test(t) || /Minas Profund/i.test(m))return true;
        return /Guilda dos Aventureiros/i.test(m) && /[?&]mapa=minas_profundas(?:&|$)/i.test(src);
    }
    // data-ends é o prazo absoluto desenhado pelo cliente, não o texto do contador.
    function lerAgendaChefes(doc,agora=Date.now()){
        const aba=doc.querySelector('.wb-tab-fav');
        const corpo=doc.querySelector('#wbRows .wb-tabbody-fav');
        if(!aba?.classList.contains('on') || !corpo)return {pronta:false,chefes:[]};
        const chefes=[...corpo.querySelectorAll('.wb-row')].map(linha=>{
            const key=linha.getAttribute('data-key') || '';
            const nome=norm(linha.querySelector('.wb-name')?.textContent).replace(/entrada Nv.*$/i,'').replace(/[★☆]/g,'').trim() || key;
            const vivo=linha.classList.contains('alive');
            const bruto=Number(linha.querySelector('.wb-t[data-ends]')?.getAttribute('data-ends'));
            const proximoEm=!vivo && Number.isFinite(bruto) && bruto>0 && bruto>=agora-30000 ? bruto : null;
            return {key,nome,vivo,proximoEm};
        });
        return {pronta:true,chefes};
    }
    function planejarAgenda(agenda,t){
        const chefes=agenda?.pronta && Array.isArray(agenda.chefes)?agenda.chefes:[];
        const conhecidos=chefes.filter(c=>Number.isFinite(c.proximoEm) && c.proximoEm>=t-30000)
            .sort((a,b)=>a.proximoEm-b.proximoEm);
        const proximo=conhecidos[0] || null;
        const espera=!agenda?.pronta || chefes.some(c=>c.vivo)?15000:
            !chefes.length || conhecidos.length!==chefes.length?60000:Infinity;
        return {proximo,janela:!!proximo && proximo.proximoEm-10000<=t,
            consultarEm:Math.min(proximo?proximo.proximoEm-10000:Infinity,t+espera)};
    }
    function interfaceJogo(doc,jogo=doc.defaultView,agora=Date.now) {
        const texto = e => norm(e?.innerText || e?.textContent);
        const vis = e => !!e && !e.hidden && e.getClientRects().length && e.ownerDocument.defaultView.getComputedStyle(e).visibility!=='hidden';
        const botoes = (r=doc) => [...r.querySelectorAll('button,[role="button"],.rtp-it')].filter(e=>!e.closest('#vtbox') && vis(e));
        const botao = (re,r) => botoes(r).find(e=>[texto(e),e.title,e.getAttribute('aria-label')].some(t=>re.test(norm(t))));
        let abertura='aguardando Profissões',abriuEm=-Infinity,vistas=null;
        function painel(){
            const atual=doc.querySelector('#profBox');
            if(vis(atual))return atual;
            let el = botao(/^(Mineração\s*(Nv|$)|Ir para as Minas Profundas|Guia da Mineração na Wiki|Abrir o guia da Mineração)/i);
            while(el && el!==doc.body && el!==doc.documentElement) {
                const t = texto(el);
                if (/Profissões/i.test(t) && /picareta/i.test(t) && !el.querySelector('#vtbox')) return el;
                el=el.parentElement;
            }
            return null;
        }
        let janelaOsric=null;
        function ferreiro(){
            const preco=/^Consertar\s*(?:[·•:–—-]\s*)?([1-9]\d{0,2}(?:\.\d{3})+|[1-9]\d*)\s*(?:de\s+)?ouro$/i;
            const rotulo=b=>norm(b.value || texto(b) || b.getAttribute('aria-label') || b.title);
            const doOsric=el=>{
                const t=texto(el);
                return /Osric/i.test(t) && /Ferreiro/i.test(t) && /Sua\s*picareta/i.test(t) &&
                    /Mineração/i.test(t) && !el.querySelector('#vtbox');
            };
            // A janela do NPC usa o mesmo #profBox da ficha. Detectar a janela
            // independentemente do botão, que pode aparecer depois ou sumir após pagar.
            const prof=doc.querySelector?.('#profBox');
            let el=vis(prof) && doOsric(prof)?prof:null;
            if(!el){
                for(const b of botoes()){
                    if(!/^Consertar\b/i.test(rotulo(b)))continue;
                    for(let pai=b.parentElement;pai && pai!==doc.body && pai!==doc.documentElement;pai=pai.parentElement){
                        if(doOsric(pai)){el=pai;break;}
                    }
                    if(el)break;
                }
            }
            if(!el && vis(janelaOsric) && doOsric(janelaOsric))el=janelaOsric;
            janelaOsric=el;
            if(!el)return;
            const candidatos=el.querySelectorAll
                ? [...el.querySelectorAll('button,[role="button"],input[type="button"],input[type="submit"],a,[onclick],[data-action],.fx')]
                : botoes().filter(b=>b.parentElement===el);
            let opcoes=candidatos.filter(b=>vis(b) && /^Consertar\b/i.test(rotulo(b)) && !/Forjar/i.test(rotulo(b)));
            if(!opcoes.length && el===prof){
                // Há versões com o comando desenhado como texto clicável dentro da ficha.
                opcoes=[...el.querySelectorAll('div,span')].filter(b=>vis(b) && preco.test(rotulo(b)));
            }
            const botoesReais=opcoes.filter(b=>!opcoes.some(outro=>outro!==b && b.contains?.(outro)));
            const b=botoesReais.length===1?botoesReais[0]:null;
            const m=b && rotulo(b).match(preco);
            const t=texto(el);
            const sua=t.match(/Sua\s*picareta\b(.*?)(?=\bPróxima\b|$)/i);
            return {el,b,valor:m?Number(m[1].replace(/\./g,'')):null,...ficha(sua?sua[1]:t)};
        }
        function fechar(el) {
            const x = botao(/^(fechar|[×✕✖x])$/i,el) || [...el.querySelectorAll('[title],span,div')].find(n=>vis(n)&&/^[×✕✖]$/.test(texto(n)));
            if (!x) return false;
            VTAHK.clique(x); return true;
        }
        // Converte um ponto do chão (x, z do mundo) em coordenadas do canvas pela
        // câmera do HD2D. null quando o HD2D está desligado ou o ponto sai da tela.
        function projetarHD2D(w,c,[x,z]){
            const cam=w.VT_HD2D?.ativo ? w.VT_HD2D.cam : null;
            const P=cam?.projectionMatrix?.elements, V=cam?.matrixWorldInverse?.elements;
            if(!P || !V || P.length!==16 || V.length!==16)return null;
            try{cam.updateMatrixWorld?.();}catch{}
            const mul=(m,v)=>[0,1,2,3].map(i=>m[i]*v[0]+m[4+i]*v[1]+m[8+i]*v[2]+m[12+i]*v[3]);
            const b=mul(P,mul(V,[x,0,z,1]));
            if(!b[3])return null;
            const px=(b[0]/b[3]+1)/2*c.clientWidth, py=(1-b[1]/b[3])/2*c.clientHeight;
            if(!Number.isFinite(px) || !Number.isFinite(py) || px<24 || py<24 || px>c.clientWidth-24 || py>c.clientHeight-24)return null;
            return [px,py];
        }
        function campo(pos,p,rotulo,falar=false,soAndar=false) {
            const f = doc.querySelector('#vtCampo') || [...doc.querySelectorAll('iframe')].find(e=>vis(e)&&/valterra/.test(e.src));
            const w=f?.contentWindow;
            if (!w || !vis(f)) return false;
            const c=[...w.document.querySelectorAll('canvas')].filter(vis).sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
            if(!c) return false;
            const r=c.getBoundingClientRect();
            const k=Number(w.VT_MAPA?.ks)||1.3;
            const ponto=p===osric?[389,235]:p?.map(v=>(v+0.5)*19.2);
            if(ponto && !falar && w.VT_MAPA?.nome==='minas_profundas'){
                // 3.44.0: deslocamento por clique fisico no chao via camera (ponte AHK).
                const A=globalThis.VTAHK;
                if(typeof A?.cliqueMundo==='function'){
                    if(A.cliqueMundo(w,ponto[0]*k,ponto[1]*k)!==false)return true;
                }
            }
            // A busca é deslocamento. Se a API não aceitar, não clique às
            // cegas: o destino pode conter uma jazida de nível acima do atual.
            if(soAndar)return false;
            // Na borda superior esquerda a câmera para de seguir o herói.
            if(!rotulo && ponto && w.VT_MAPA?.nome==='minas_profundas'){
                const d=w.VT_MP?._dbg?.();
                if(Number.isFinite(d?.x) && Number.isFinite(d?.y)){
                    const destino=falar?[394,187]:ponto;
                    const x=destino[0]*k-Math.max(0,d.x*k-r.width/2);
                    const y=destino[1]*k-Math.max(0,d.y*k-r.height/2);
                    if(falar || (x>=24 && y>=24 && x<=r.width-24 && y<=r.height-24))rotulo={c,x,y};
                }
            }
            // 3.42.1: no visual HD2D (câmera 3D ortográfica) o ponto gravado do 2D cai
            // fora do Osric em janelas grandes. Projeta a posição do NPC pela câmera do jogo.
            if(falar && w.VT_MAPA?.nome==='minas_profundas'){
                const tela=projetarHD2D(w,c,OSRIC_HD2D);
                if(tela)rotulo={c,x:tela[0],y:tela[1]};
            }
            if(falar && !rotulo)return false;
            if(rotulo && (rotulo.c.ownerDocument!==w.document || rotulo.c.isConnected===false ||
                rotulo.c.clientWidth!==c.clientWidth || rotulo.c.clientHeight!==c.clientHeight))return false;
            const escala=rotulo?1:Math.min(1,(r.width/2-32)/(22.6*Math.abs(p[0]-pos[0])||1),(r.height/2-32)/(22.6*Math.abs(p[1]-pos[1])||1));
            if(escala<=0)return false;
            const z=22.6*escala, x=r.left+(rotulo ? rotulo.x : r.width/2+(p[0]-pos[0])*z), y=r.top+(rotulo ? rotulo.y : r.height/2+(p[1]-pos[1])*z);
            const alvo=w.document.elementFromPoint(x,y);
            if(!alvo || (alvo!==c && alvo.tagName!=='CANVAS') || x<24 || y<24 || x>w.innerWidth-24 || y>w.innerHeight-24) return false;
            const fr=f.getBoundingClientRect();
            if(doc.elementFromPoint(fr.left+x,fr.top+y)!==f) return false;
            const sintetico = () => {
                for (const type of ['pointermove','mousemove','pointerdown','mousedown','pointerup','mouseup','click']) {
                    const E = type.startsWith('pointer') ? w.PointerEvent : w.MouseEvent;
                    alvo.dispatchEvent(new E(type,{view:w,bubbles:true,cancelable:true,clientX:x,clientY:y,button:0,
                        buttons:type.endsWith('down')?1:0,pointerType:'mouse',pointerId:1,isPrimary:true}));
                }
            };
            VTAHK.cliquePonto(w, x, y, sintetico);
            return true;
        }
        // Uma ação por ciclo permite interromper a troca se um chefe aparecer.
        let troca=null;
        function cancelarTroca(){
            if(!troca)return;
            const nao=doc.querySelector('#srvConf .srv-nao');
            if(vis(nao))VTAHK.clique(nao);
            const x=doc.querySelector('.srv-win .srv-x');
            if(vis(x))VTAHK.clique(x);
            troca=null;
        }
        function trocarServidor(permitir=()=>true){
            const api=jogo?.ARC_SERVIDORES;
            const srv=api?.atual?.();
            const atual=/^\d+$/.test(String(srv))?Number(srv):NaN;
            const fim=resultado=>{cancelarTroca();return resultado;};
            if(troca?.enviada && atual===troca.destino)return fim('confirmada');
            // Depois de enviar a confirmação, só acompanhar a resposta do jogo.
            if(!troca?.enviada && !permitir())return fim('semTempo');
            if(!api || !Number.isInteger(atual) || atual<0 || jogo.ARC_PK?.emLuta?.() ||
                (jogo.ARC_PARTY?.inGroup ? jogo.ARC_PARTY.inGroup() : doc.querySelector('.rgp-box:not(.sem-grupo)')) ||
                vis(doc.querySelector('#cfmBox')))return fim('indisponivel');
            if(!troca){
                if(vis(doc.querySelector('.srv-win')))return 'indisponivel';
                troca={origem:atual,desde:agora()};
            }
            if(!troca.abriu){
                // 3.44.2: abre Servidor por clique fisico (Menu -> Servidor), sem ARC_SERVIDORES.abrir().
                const srvBtn=[...doc.querySelectorAll('.rtp-servidor')].find(b=>vis(b));
                if(srvBtn){troca.abriu=true;VTAHK.clique(srvBtn);return 'aguardando';}
                if(!troca.menu){
                    const menu=doc.querySelector('button.rtp-menu');
                    if(vis(menu)){troca.menu=true;VTAHK.clique(menu);}
                }
                return 'aguardando';
            }
            if(agora()-troca.desde>14000 || atual!==troca.origem)return fim('indisponivel');
            if(troca.enviada)return 'aguardando';
            const itens=[...doc.querySelectorAll('.srv-it[data-srv]')].filter(b=>vis(b) && !b.disabled &&
                !b.classList.contains('atual') && b.getAttribute('aria-disabled')!=='true' &&
                /^\d+$/.test(b.dataset.srv) && +b.dataset.srv!==atual);
            if(!itens.length)return 'aguardando';
            if(troca.destino===undefined){
                itens.sort((a,b)=>+a.dataset.srv-+b.dataset.srv);
                const item=itens.find(b=>+b.dataset.srv>atual)||itens[0];
                troca.destino=+item.dataset.srv;VTAHK.clique(item);return 'aguardando';
            }
            const item=itens.find(b=>+b.dataset.srv===troca.destino);
            if(!item?.classList.contains('sel'))return 'aguardando';
            if(!troca.entrou){
                const entrar=doc.querySelector('.srv-win .srv-entrar');
                if(vis(entrar) && !entrar.disabled){troca.entrou=true;VTAHK.clique(entrar);}
                return 'aguardando';
            }
            const sim=doc.querySelector('#srvConf .srv-sim');
            if(!vis(sim) || sim.disabled)return 'aguardando';
            if(texto(sim)!=='Trocar' || texto(doc.querySelector('#srvConf .srv-h'))!=='Trocar de servidor')
                return fim('indisponivel');
            if(!permitir())return fim('semTempo');
            troca.enviada=true;VTAHK.clique(sim);return 'aguardando';
        }
        return {
            trocarServidor,cancelarTroca,
            personagem(){
                try{return String(jogo?.ArcChar?.get?.()?.nick || jogo?.ARC_PLAZA?.me?.()?.nick || '').trim().toLowerCase();}
                catch{return '';}
            },
            alcance(){
                const w=doc.querySelector('#vtCampo')?.contentWindow;
                const c=w?.document.querySelector('canvas#game') || w?.document.querySelector('canvas');
                if(!c?.clientWidth || !c.clientHeight)return [18,10];
                const escala=19.2*(Number(w.VT_MAPA?.ks)||1.3);
                return [Math.max(3,(c.clientWidth/2-100)/escala),Math.max(3,(c.clientHeight/2-105)/escala)];
            },
            ler(emRota=false){
                const m=texto(doc.querySelector('.rmp-mini')), xy=m.match(/(\d+)\s*,\s*(\d+)/);
                const el=emRota?null:painel(), t=texto(el);
                const avisosTela=[...doc.querySelectorAll('[role="alert"],.toast,.rmp-toast,.mkt-confirm-txt,#cfmBox,[class*="toast"]')].filter(vis);
                const avisos=avisosTela.map(texto).join(' ');
                const premio=avisosTela.find(e=>/\+\d+\s+Minério .{1,45}\+\d+ de experiência/i.test(texto(e)));
                const bolsa=doc.querySelector('.rtp-mochila')?.title || '';
                const frame=doc.querySelector('#vtCampo');let mapaAtivo='';
                try{if(vis(frame))mapaAtivo=frame.contentWindow?.VT_MAPA?.nome || '';}catch{}
                const mina=nasMinas(m,t,frame?.src||'',mapaAtivo);
                const stop=motivoPausa(avisos,bolsa,mina);
                return {el,t,premio,ocupado:/minerando|extraindo minério/i.test(avisos),mapa:m,info:el?ficha(t):null,pos:xy?[+xy[1],+xy[2]]:null,mina,praca:/Praça/i.test(m),stop};
            },
            abrir(){
                if(painel()){abertura='painel Profissões aberto; aguardando dados';return;}
                if(agora()-abriuEm<1500)return;
                const profissao=[...doc.querySelectorAll('button.rtp-prof')].find(vis) || botao(/^Profissões$/i);
                if(profissao && !profissao.disabled){VTAHK.clique(profissao);abriuEm=agora();abertura='aguardando painel Profissões';return;}
                const menu=[...doc.querySelectorAll('button.rtp-menu')].find(vis) || botao(/^Menu(?: \(Esc\))?$/i);
                if(vis(doc.querySelector('#rtpMenu'))){abertura='menu aberto, mas Profissões não está disponível';return;}
                if(menu && !menu.disabled){VTAHK.clique(menu);abriuEm=agora();abertura='aguardando botão Profissões no menu';return;}
                abertura='não encontrei o botão Menu nem a abertura de Profissões';
            },
            diagnosticoAbertura:()=>abertura,
            minhocas(){try{const n=jogo?.ArcChar?.countItems?.('minhoca');return Number.isFinite(n)?n:null;}catch{return null;}},
            // Saldo da carteira no HUD. null quando ilegível: nunca bloqueia um conserto por falta de leitura.
            ouro(){
                const v=texto(doc.querySelector('.rhb-ouro b')).replace(/\./g,'');
                return /^\d{1,12}$/.test(v)?+v:null;
            },
            // Mensagens novas do chat do sistema (cada linha é contada uma vez).
            // A primeira leitura só marca o histórico já existente.
            novasMensagens(){
                const linhas=[...doc.querySelectorAll('#hudSysMsgs .fc-msg')];
                const primeira=!vistas;
                if(primeira)vistas=new WeakSet();
                const novas=[];
                for(const l of linhas){if(vistas.has(l))continue;vistas.add(l);if(!primeira)novas.push(texto(l));}
                return novas;
            },
            prepararPainel(el){
                const min=[...el.querySelectorAll('button.fx')].find(b=>/^Mineração(?:\s|Nv|$)/i.test(texto(b.querySelector('.fx-top b')||b)));
                if(vis(min) && !min.classList.contains('on')){VTAHK.clique(min);return false;}
                const inicio=el.querySelector('.pr-aba[data-sub="inicio"]');
                if(vis(inicio) && !inicio.classList.contains('on')){VTAHK.clique(inicio);return false;}
                return true;
            },
            agendaChefes:()=>lerAgendaChefes(doc,agora()),
            favoritosAtuais(){
                try{const v=JSON.parse(jogo?.localStorage?.getItem('arc_wb_fav')||'null');return Array.isArray(v)?v.filter(k=>typeof k==='string').sort():null;}catch{return null;}
            },
            fechar, campo, andar:(pos,p)=>campo(pos,p,null,false,true), ferreiro, falarOsric:pos=>campo(pos,osric,null,true),
            fecharChefes(){
                let el=doc.querySelector('.wb-tab-fav');
                if(!vis(el))return true;
                // O X da lista pode pertencer ao contêiner externo da aba,
                // e não ao .wb-abox usado pela janela de combate.
                for(;el && el!==doc.body && el!==doc.documentElement;el=el.parentElement)
                    if(fechar(el))return true;
                return false;
            },
            cancelar(){
                if(vis(janelaOsric) && /Osric/i.test(texto(janelaOsric)))fechar(janelaOsric);
                const el=painel();if(el)fechar(el);
            },
            viajar(el){const b=botao(/^Ir para as Minas Profundas$/i,el);if(!b||b.disabled)return false;VTAHK.clique(b);return true;},
            comprar(el){const b=botao(/^Comprar picareta$/i,el);if(!b||b.disabled)return false;VTAHK.clique(b);return true;}
        };
    }
    // As médias incluem tentativas sem minério. Só a ficha real libera outro nível.
    function estimador(){
        let taxa=0, media=0, desgaste=1, inicio=null;
        function iniciar(t){if(inicio===null)inicio=t;}
        function medir(a,b,n,t){
            const dt=t-inicio, delta=b.xp-a.xp;
            desgaste=Math.max(1,(a.dur-b.dur)/n);
            if(a.nv===b.nv && delta>0 && dt>0){
                taxa=delta/dt;media=delta/n;
            } else {taxa=media=0;}
            inicio=null;
        }
        function conferir(d,n,t,ocioso,reserva=1){
            if(!n)return false;
            const sobra=d.dur-n*desgaste;
            if(sobra<=reserva || (inicio!==null && t-inicio>=180000))return true;
            if(!media)return n>=8 || ocioso;
            return !!d.meta && d.xp+media*n>=d.meta;
        }
        function resumo(d,n){
            const dur=Math.max(0,Math.floor(d.dur-desgaste*n));
            const xp=Math.round(d.xp+media*n);
            let msg=' · ferramenta '+(n?'≈':'')+dur+'/'+d.max;
            if(!taxa || !d.meta)return msg+' · medindo XP';
            const seg=Math.max(0,Math.ceil((d.meta-xp)/taxa/1000));
            return msg+' · XP ≈'+xp+'/'+d.meta+' · Nv '+(d.nv+1)+' em ≈'+Math.floor(seg/60)+'min '+seg%60+'s';
        }
        return {iniciar,medir,conferir,resumo};
    }
    function setorBusca(pos,ate,t,nv,passos){
        const raio=Math.min(30,20+5*passos);
        const dist=p=>Math.hypot(p[0]-pos[0],p[1]-pos[1]);
        return (nv>=2?[...ferro,...gemas]:ferro)
            .filter(p=>!(ate.get(p)>t) && dist(p)>1.6)
            .sort((a,b)=>Math.abs(dist(a)-raio)-Math.abs(dist(b)-raio))[0];
    }
    function passoBusca(pos,p,passos){
        const dx=p[0]-pos[0],dy=p[1]-pos[1],dist=Math.hypot(dx,dy);
        const raio=Math.min(30,20+5*passos), f=Math.min(Math.max(0,dist-1),raio)/(dist||1);
        return [pos[0]+dx*f,pos[1]+dy*f];
    }
    // 3.41.0: pepitas de ouro. O jogo paga 8, 11, 14 ou 25 mil direto na carteira,
    // até 10 por dia e por conta. A carteira é a prova; o chat só serve sem leitura dela.
    const VALORES_PEPITA=[8000,11000,14000,25000];
    const LIMITE_PEPITAS=10;
    const MINHOCAS_PESCA=100;
    // 3.43.23: um único crédito na carteira pode somar mais de uma pepita (dois prêmios lidos juntos).
    // Devolve os valores que somam o delta, do menor nº de pepitas para o maior; null se não for pepita.
    function valoresPepita(delta){
        if(!Number.isFinite(delta) || delta<VALORES_PEPITA[0])return null;
        for(const a of VALORES_PEPITA)if(delta===a)return [a];
        for(const a of VALORES_PEPITA)for(const b of VALORES_PEPITA)if(delta===a+b)return [a,b];
        for(const a of VALORES_PEPITA)for(const b of VALORES_PEPITA)for(const c of VALORES_PEPITA)if(delta===a+b+c)return [a,b,c];
        return null;
    }
    function criarContadorPepitas({memoria=null,agora=Date.now,dia=d=>d.toISOString().slice(0,10),personagem=()=>''}={}){
        const CHAVE='arc_pepitas_dia';
        const ler=()=>{try{const v=JSON.parse(memoria?.getItem(CHAVE)||'{}');return v&&typeof v==='object'?v:{};}catch{return {};}};
        const quem=()=>String(personagem()||'').trim().toLowerCase()||'?';
        function estado(){
            const d=dia(new Date(agora())),r=ler()[quem()];
            return r && r.dia===d ? {dia:d,n:+r.n||0,ouro:+r.ouro||0,cheio:r.cheio===true} : {dia:d,n:0,ouro:0,cheio:false};
        }
        function gravar(r){
            const v=ler();
            for(const k of Object.keys(v))if(v[k]?.dia!==r.dia)delete v[k];
            v[quem()]=r;
            try{memoria?.setItem(CHAVE,JSON.stringify(v));}catch{}
            return r;
        }
        return {estado,
            somar(valor){const r=estado();r.n++;r.ouro+=valor;return gravar(r);},
            encher(){const r=estado();r.cheio=true;return gravar(r);}};
    }
    function criar(runtime, ui, agora=Date.now, radar=null, {modo='mineracao',permitido=()=>true,aoPausar=null,podeTrocar=()=>true,podeCacar=()=>true,aposTroca=()=>{},contador=null,limitePepitas=0}={}) {
        let nivelRota=null,rota=varredura(1),ultimaFicha=0,personagem='';
        let trocando=false,proximaTroca=0,fimDesde=null,semClique=0,ocupadoDesde=null;
        let bloqueios=[],recuperouCaminho=false,recuperouXP=false,semRadarDesde=null;
        let avisoColetaDesde=null,avisoColetaAntigo=false;
        // 3.42.2: Minerar (pepita) fica só no Ferro Nv 1 do salão inicial. É a jazida mais
        // rápida e abundante perto do Osric, e cada jazida terminada é uma chance de pepita.
        const tetoMinerio=()=>limitePepitas?1:runtime.config.nivelMaxMinerio;
        function ajustarRota(nv){
            const limite=limiteMinerio(nv,tetoMinerio());
            if(!limite || nivelRota===limite)return;
            nivelRota=limite;rota=varredura(limite);fimDesde=null;semAlvoDesde=0;
            runtime.log('Mineração · profissão Nv '+nv+' · buscando minérios até Nv '+limite+
                (limite>=6?' · incluindo os salões avançados':''));
        }
        function bloquearJazida(r,ponto,t,ms){
            bloqueios=bloqueios.filter(b=>b.ate>t);
            bloqueios.push({ponto,nome:r.s,ate:t+ms});
        }
        function jazidaBloqueada(r,pos,t){
            const ponto=pontoJazida(pos,r);
            return bloqueios.some(b=>b.ate>t &&
                (ponto && b.ponto?distancia(ponto,b.ponto)<=2.5:b.nome===r.s));
        }
        function recuperarCaminho(t,motivo){
            if(recuperouCaminho)return pausa(motivo+' Confira o caminho ou janelas sobre o mapa.');
            recuperouCaminho=true;travado=semClique=0;deslocamento=null;posicao='';
            radar?.limpar();inicioRadar=null;rota.reiniciar();fimDesde=null;semAlvoDesde=0;
            dizer('refazendo busca após falha de deslocamento');espera=t+1000;
            runtime.log('Mineração · '+motivo+' Reiniciando a busca.');
        }
        function rodarTroca(t){
            // Minerar (pepita) sempre troca de servidor quando o Ferro da entrada acaba.
            if(runtime.config.alternarMina===false && !limitePepitas){
                ui.cancelarTroca?.();trocando=false;return;
            }
            const resultado=ui.trocarServidor(podeTrocar);
            if(resultado==='semTempo'){
                trocando=false;fimDesde=null;rota.reiniciar();
                dizer('troca cancelada · continuando neste servidor');return;
            }
            if(resultado==='aguardando'){dizer('trocando servidor após a varredura');espera=t+350;return;}
            // No Minerar (pepita), ao menos 20 s entre trocas: dá tempo de ler a tela nova.
            trocando=false;proximaTroca=resultado==='confirmada'?(limitePepitas?t+20000:0):t+60000;
            rota.reiniciar();
            // 3.43.23: no Minerar (pepita) a ficha de profissão é do personagem, não do servidor.
            // Mantê-la (e adiar a releitura de 30 s) evita reabrir Profissões a cada troca e deixa o
            // bot voltar a clicar no Ferro ~2 s mais cedo na tela nova; XP e durabilidade continuam
            // medidos a partir da última ficha real.
            parar(!!limitePepitas);
            if(limitePepitas)ultimaFicha=Math.max(ultimaFicha,t);
            espera=t+2500;
            if(resultado==='confirmada'){
                bloqueios=[];
                runtime.log('Mineração · servidor alterado. Conferindo mapa, ferramenta e favoritos.');
                aposTroca();
            }else runtime.log('Mineração · troca indisponível. Nova varredura neste servidor.');
        }
        let origemBusca="",travado=0;
        let viuBarra=false,premioAnterior=null,semAlvoDesde=0,podeLog=0,deslocamento=null, inicioRadar=null, ultimoAlvo='', ignorarAte=0, passos=0;
        let ritmo=estimador();
        let espera=0, etapa='', desde=0, ultimoPasso=0, tentativas=0, anterior=null, alvo=null, total=0, falhas=0, estado='aguardando', compra=false, verificada=false;
        let preferenciaOndas;
        let lote=0, partida=0, parado=0, posicao='', coletaPronta=false, estavelDesde=null;
        const ate=new Map();
        function dizer(m){if(m!==estado){estado=m;runtime.status('Mineração · '+m);}}
        function pausa(m){esperasSemXP=0;dizer(m);if(aoPausar)aoPausar(m);else runtime.pausar('Mineração · '+m);}
        // 3.40.3: falhas avisadas pelo jogo ("não está cedendo") e pepitas de ouro.
        let esperasSemXP=0,custoConserto=0,pepitas=0,ultimoTentado=null,semCeder=0,saldoAnterior=null;
        const fmt=n=>Number(n).toLocaleString('pt-BR');
        const reValorPepita=new RegExp('\\b(?:'+VALORES_PEPITA.map(v=>fmt(v).replace('.','\\.')).join('|')+')\\b','g');
        // A falha acontece até no Ferro Nv 1 (é sorteio do jogo, e três falhas
        // desmoronam a rocha). Só a rocha que falhou fica de lado por 1 min.
        function naoCedeu(t){
            const r=ultimoTentado;
            if(!r || t-r.t>20000)return;
            semCeder++;ultimoTentado=null;
            if(r.ponto)bloquearJazida(r,r.ponto,t,60000);
        }
        // 3.43.23: cada prêmio conta uma vez; dois prêmios próximos (ou no mesmo crédito) não se perdem.
        // A carteira e o chat são fontes exclusivas no mesmo tick (o chat só entra quando a carteira não é legível),
        // então não há contagem dupla entre elas.
        function registrarPepita(t,valor){
            pepitas++;
            const r=contador?.somar(valor);
            runtime.log('Mineração · pepita de ouro: +'+fmt(valor)+' de ouro'+(r?' · '+r.n+'/'+LIMITE_PEPITAS+' hoje':''));
        }
        function lerChat(t){
            const saldo=ui.ouro?.();
            if(Number.isSafeInteger(saldo)){
                if(saldoAnterior!==null){
                    const valores=valoresPepita(saldo-saldoAnterior);
                    if(valores)for(const v of valores)registrarPepita(t,v);
                }
                saldoAnterior=saldo;
            }
            for(const linha of ui.novasMensagens?.()||[]){
                if(/n[ãa]o est[áa] cedendo/i.test(linha))naoCedeu(t);
                else if(/pepita/i.test(linha)){
                    if(/limite|m[áa]ximo|amanh[ãa]|por hoje|j[áa] pegou/i.test(linha)){
                        contador?.encher();
                        runtime.log('Mineração · o jogo avisou que as pepitas do dia acabaram.');
                    }else if(!Number.isSafeInteger(saldo)){
                        for(const m of linha.matchAll(reValorPepita))registrarPepita(t,+m[0].replace(/\./g,''));
                    }
                }
            }
        }
        // Minerar (pepita): desliga o bot ao completar o limite diário.
        function limiteAtingido(){
            if(!limitePepitas || !contador)return false;
            const r=contador.estado();
            if(r.n<limitePepitas && !r.cheio)return false;
            const msg=(r.cheio && r.n<limitePepitas?'O jogo avisou que as pepitas de hoje acabaram':r.n+' pepitas hoje')+
                (r.ouro?' · +'+fmt(r.ouro)+' de ouro':'')+'. Limite diário atingido; desliguei o bot.';
            dizer(msg);
            runtime.core?.notificar?.('ARC: pepitas do dia completas',msg,'moneybag',3);
            runtime.pausar('Minerar (pepita) · '+msg);
            return true;
        }
        function semOuro(saldo,valor,loja){
            buscando=false;procuras=dialogos=aguardarOsric=0;marchaOsric=null;
            if(loja?.el)ui.fechar(loja.el);
            const msg='Ouro insuficiente para consertar a picareta: '+fmt(saldo)+' de '+fmt(valor)+'. Nenhum ouro gasto.';
            // Minerar (pepita): com mais de 100 minhocas, pesca até acabar e volta a minerar.
            // Sem minhocas, ou ainda sem ouro depois da pescaria, desliga e avisa no celular.
            if(limitePepitas){
                const n=ui.minhocas?.();
                if(Number.isFinite(n) && n>MINHOCAS_PESCA && runtime.pepitaPescar?.(msg+' '+n+' minhocas na mochila.')){
                    dizer('sem ouro para o conserto · pescando '+n+' minhocas');return;
                }
                runtime.core?.notificar?.('ARC: mineração parada sem ouro',msg+(Number.isFinite(n)?' Minhocas: '+n+'.':''),'warning',4);
            }
            return pausa(msg);
        }
        const automatico=()=>runtime.config.consertarPicareta===true;
        const precisa=d=>d.dur===0;
        let buscando=false,pendente=null,procuras=0,dialogos=0,aguardarOsric=0,marchaOsric=null;
        let avisoAtendido=false,ultimoAvisoQuebra=0,confirmadoEm=-Infinity;
        const avisoQuebra=s=>/picareta (?:está |foi |se )?(?:quebrada|quebrou)|sem durabilidade/i.test(s.stop||'');
        const ferramentaInteira=d=>Number.isSafeInteger(d?.dur) && Number.isSafeInteger(d?.max) && d.dur>0 && d.dur<=d.max;
        function concluirReparo(t,d,loja){
            runtime.log('Mineração · '+(pendente?'conserto confirmado':'picareta já reparada')+', durabilidade '+d.dur+'/'+d.max);
            // O aviso pode continuar visível mesmo após o jogo atualizar a ferramenta.
            avisoAtendido=true;ultimoAvisoQuebra=confirmadoEm=t;
            pendente=null;buscando=false;procuras=dialogos=aguardarOsric=0;marchaOsric=null;
            verificada=false;etapa='';
            if(loja && !ui.fechar(loja.el))return pausa('Feche o Ferreiro.');
            espera=t+500;
        }
        function reparar(s,t,loja){
            if(pendente){
                // Após uma luta, captcha ou pausa, a primeira leitura pode vir da
                // ficha antiga. Reinicia apenas a janela de verificação, sem pagar de novo.
                if(pendente.t===null)pendente.t=t;
                const decorrido=t-pendente.t;
                if(decorrido<3000)return;
                if(loja && ferramentaInteira(loja))return concluirReparo(t,loja,loja);
                if(!loja && s.el && ui.prepararPainel?.(s.el)!==false && ferramentaInteira(s.info))
                    return concluirReparo(t,s.info,null);
                if(decorrido>=18000)return pausa('Conserto sem confirmação. Confira a picareta antes de continuar.');
                dizer('conferindo pagamento e durabilidade do conserto');
                if(!loja && !s.el)ui.abrir();
                espera=t+1000;
                return;
            }
            const saldo=ui.ouro?.();
            if(!loja && custoConserto && Number.isSafeInteger(saldo) && saldo<custoConserto)
                return semOuro(saldo,custoConserto,null);
            if(loja){
                if(ferramentaInteira(loja))return concluirReparo(t,loja,loja);
                const {b,valor,dur,max}=loja;
                if(!b || !Number.isSafeInteger(max) || max<=0 || dur!==0 || b.disabled || b.closest?.('[disabled],[aria-disabled="true"]') || b.getAttribute('aria-disabled')==='true')
                    return passo('aguardando botão Consertar e durabilidade zero no Ferreiro',750,()=>{},20);
                if(!Number.isSafeInteger(valor) || valor<1)
                    return pausa('Preço ilegível no botão Consertar do Osric. Nenhum ouro gasto.');
                custoConserto=valor;
                // O jogo recusa o pagamento sem saldo e o bot ficava esperando a confirmação.
                if(Number.isSafeInteger(saldo) && saldo<valor)return semOuro(saldo,valor,loja);
                if(!permitido() || !runtime.canAct(modo))return;
                pendente={t};espera=t+3000;
                dizer('aguardando confirmação do conserto · '+valor+' de ouro');
                VTAHK.clique(b);
                runtime.log('Mineração · solicitei conserto com Osric por '+valor+' de ouro.');
                return;
            }
            // Deixe o NPC responder antes de repetir o clique, mesmo quando
            // nenhum painel aparece imediatamente.
            if(t<aguardarOsric)return;
            if(s.el){
                if(s.mina && dialogos && /Ferreiro|Consertar/i.test(s.t||''))
                    return passo('aguardando painel do Osric',750,()=>{},20);
                if(!s.mina)return passo('viajando para as Minas Profundas',6000,()=>ui.viajar(s.el),2);
                if(!ui.fechar(s.el))return pausa('Feche Profissões para procurar Osric.');
                espera=t+500;return;
            }
            if(!s.mina)return passo('Menu → Profissões',1000,ui.abrir,12);
            const perto=distancia(s.pos,osric)<=4;
            const pos=s.pos.join(',');
            if(marchaOsric && pos!==marchaOsric.pos){
                marchaOsric.pos=pos;marchaOsric.mudou=t;
            }
            if(!perto){
                if(marchaOsric && t-marchaOsric.desde<25000 && t-marchaOsric.mudou<2500)return;
                if(++procuras>8)return pausa('Não consegui chegar ao Osric. Confira o caminho até 20,12.');
                dizer('voltando ao Osric · 20,12');
                ui.campo(s.pos,osric);
                marchaOsric={pos,desde:t,mudou:t};
                espera=t+750;return;
            }
            // O clique de interação usa a posição da câmera. Espere o herói parar
            // no salão antes de calcular o ponto, para não clicar em outra parte do mapa.
            if(marchaOsric && t-marchaOsric.mudou<500)return;
            marchaOsric=null;
            if(dialogos>=5)return pausa('O painel do Osric não abriu após 5 tentativas. Confira se há uma janela sobre o NPC.');
            // O ponto observado na gravação funciona mesmo sem o rótulo visual.
            // Alterne com o rótulo do NPC caso o clique não abra a janela.
            const npc=radar?.osric?.();
            const gravado=dialogos%2===0 || !npc;
            const clicou=(gravado && ui.falarOsric?.(s.pos)) || (npc && ui.campo(s.pos,null,npc)) ||
                (!gravado && ui.falarOsric?.(s.pos));
            dialogos++;
            dizer((clicou?'falando com Osric':'clique no Osric bloqueado')+' · '+dialogos+'/5');
            aguardarOsric=t+4000;espera=t+500;
        }
        // Preserva uma quebra em andamento e, principalmente, um pagamento já
        // enviado. Cada retomada refaz apenas a aproximação/abertura necessária.
        function parar(manterFicha=false){
            if(trocando)ui.cancelarTroca?.();
            trocando=false;fimDesde=ocupadoDesde=null;semClique=0;posicao='';parado=0;
            recuperouCaminho=recuperouXP=false;semRadarDesde=avisoColetaDesde=null;avisoColetaAntigo=false;
            if(pendente)pendente.t=null;
            // 3.43.25: na troca de servidor do Minerar (pepita) o ouro é o mesmo da conta. Manter a
            // última leitura evita perder uma pepita creditada enquanto o HUD ainda não voltou.
            if(!manterFicha)saldoAnterior=null;
            procuras=dialogos=aguardarOsric=0;marchaOsric=null;
            travado=0;viuBarra=false;premioAnterior=null;semAlvoDesde=0;radar?.limpar();inicioRadar=null;deslocamento=null;passos=0;ignorarAte=0;ritmo=estimador();lote=semCeder=0;coletaPronta=false;estavelDesde=null;ate.clear();espera=0;etapa='';alvo=null;falhas=0;estado='pausado';
            if(!manterFicha){anterior=null;verificada=false;}}
        function passo(nome, ms, acao, max=4){
            const t=agora();
            // 3.38.0: mais de 45 s sem passar pela mesma etapa recomeça a conta (antes pausava na segunda leitura vazia).
            if(etapa!==nome || t-ultimoPasso>45000){etapa=nome;desde=t;tentativas=0;}
            ultimoPasso=t;
            if(++tentativas>max || t-desde>45000) return pausa('Sem resposta em '+nome+
                (nome==='Menu → Profissões' && ui.diagnosticoAbertura?' ('+ui.diagnosticoAbertura()+')':'')+'. Confira o jogo.');
            dizer(nome);espera=t+ms;acao();
        }
        function tick(){
            if(!runtime.canAct(modo) || !permitido()){
                if(pendente)pendente.t=null;
                return;
            }
            try {
                const atual=ui.personagem?.();
                if(atual && atual!==personagem){
                    if(personagem || anterior || pendente || buscando){
                        // Uma troca de personagem invalida a ficha e qualquer
                        // operação pendente pertencente à personagem anterior.
                        parar();ui.cancelar?.();
                        nivelRota=null;rota=varredura(1);ultimaFicha=0;bloqueios=[];
                        buscando=false;pendente=null;avisoAtendido=false;ultimoAvisoQuebra=0;confirmadoEm=-Infinity;
                        compra=false;
                    }
                    personagem=atual;
                }
                lerChat(agora());
                if(limiteAtingido())return;
                if(agora()<espera)return;
                if(trocando)return rodarTroca(agora());
                const s=ui.ler(!!alvo), t=agora();
                const repararAtivo=automatico();
                const aviso=avisoQuebra(s);
                if(aviso)ultimoAvisoQuebra=t;
                else if(t-ultimoAvisoQuebra>=3000)avisoAtendido=false;
                const quebra=aviso && !avisoAtendido;
                const problema=s.stop && !(aviso && (repararAtivo || avisoAtendido || pendente));
                if(!radar && s.mina && (s.pos?.[0]>65 || s.pos?.[1]>55))return pausa('Volte ao salão inicial das Minas Profundas.');
                if(s.mina && /(?:andar\\s*[2-5]|[2-5]º?\\s*andar)/i.test(s.mapa||''))return pausa('Rota disponível apenas no primeiro andar.');
                if(!s.pos){estavelDesde=null;return passo('aguardando mapa',2000,()=>{},15);}
                // Confirme o pagamento ou trate uma quebra antes de mexer na Caçada.
                if(!problema && (repararAtivo || pendente)){
                    const loja=s.mina && (!verificada || buscando || pendente || quebra) ? ui.ferreiro?.() : null;
                    const zeroFicha=s.info && !s.info.sem && precisa(s.info);
                    const zeroFerreiro=loja && precisa(loja);
                    if(!pendente && !buscando && !loja && zeroFicha && s.el && ui.prepararPainel?.(s.el)===false){
                        dizer('abrindo Mineração → Início para conferir a ferramenta');espera=t+600;return;
                    }
                    // A ficha pode apresentar o valor antigo logo depois que o
                    // Ferreiro confirmou o novo. Reabra para pedir dados atualizados.
                    if(!pendente && !buscando && !quebra && t-confirmadoEm<10000 && (zeroFicha || zeroFerreiro)){
                        const el=loja?.el || s.el;
                        if(el && !ui.fechar(el))return pausa('Feche a ficha para atualizar a durabilidade.');
                        dizer('atualizando ficha após o conserto');espera=t+1200;return;
                    }
                    if(quebra || pendente || buscando || zeroFerreiro || zeroFicha){
                        if(!buscando){
                            buscando=true;dialogos=aguardarOsric=0;alvo=deslocamento=anterior=null;verificada=false;
                            lote=falhas=0;ritmo=estimador();viuBarra=false;
                        }
                        return reparar(s,t,loja);
                    }
                }else if(!repararAtivo && !pendente)buscando=false;
                const manterOndas=runtime.core?.cfg?.cacada;
                if(preferenciaOndas!==manterOndas){
                    preferenciaOndas=manterOndas;coletaPronta=false;estavelDesde=null;
                }
                if(!s.mina || !coletaPronta){
                    if(!runtime.prepararColeta()){
                        coletaPronta=false;estavelDesde=null;
                        return passo('preparando Caçada para a coleta',1250,()=>{},30);
                    }
                    if(estavelDesde===null)estavelDesde=t;
                    if(t-estavelDesde<1500){dizer('confirmando mapa e Caçada');return;}
                    if(!coletaPronta)runtime.log('Mineração · preparando busca com manutenção da Caçada '+(manterOndas?'ligada':'desligada'));
                    coletaPronta=true;
                }
                if(problema)return pausa(s.stop);
                if(!s.mina && (alvo || lote))return pausa('Saiu das Minas durante a coleta.');
                if(nivelValido(anterior?.nv))ajustarRota(anterior.nv);
                bloqueios=bloqueios.filter(b=>b.ate>t);
                const visiveis=radar && s.mina ? radar.ler(!alvo && !s.el).filter(r=>
                    jazidaCompativel(r,limiteMinerio(anterior?.nv,tetoMinerio())) &&
                    naRegiao(s.pos,r,nivelRota||1)) : [];
                const barraAtiva=!!radar?.ocupado();
                if(!s.ocupado || barraAtiva){
                    avisoColetaDesde=s.ocupado?t:null;avisoColetaAntigo=false;
                }else{
                    if(avisoColetaDesde===null)avisoColetaDesde=t;
                    if(radar && t-avisoColetaDesde>=20000 && !avisoColetaAntigo){
                        avisoColetaAntigo=true;
                        runtime.log('Mineração · aviso de coleta antigo, sem barra recente; conferindo o campo.');
                    }
                }
                const emColeta=barraAtiva || (s.ocupado && !avisoColetaAntigo);
                if(visiveis.length && radar && !alvo && !deslocamento && podeLog<t){
                    runtime.log('Mineração · '+(visiveis[0].ocr?'OCR':'Texto')+' · '+visiveis.length+' visíveis · '+visiveis[0].s+' Nv '+visiveis[0].nv);
                    podeLog=t+15000;
                }
                if(radar && inicioRadar===null && s.mina)inicioRadar=t;
                if(deslocamento){
                    if(posicao!==s.pos.join(',')){posicao=s.pos.join(',');parado=t;}
                    const avistou=visiveis.some(r=>t-r.t<180 && !jazidaBloqueada(r,s.pos,t));
                    const chegou=distancia(s.pos,deslocamento)<=2.5;
                    if(!avistou && !chegou && t-partida<18000 && t-parado<1600)return;
                    if(avistou)parado=t-300;
                    if(avistou || chegou){travado=0;recuperouCaminho=false;}
                    else {travado++;rota.bloquear(deslocamento);}
                    if(travado>=5)return recuperarCaminho(t,'Personagem não alcançou cinco destinos.');
                    deslocamento=null;
                }
                if(alvo){
                    if(posicao!==s.pos.join(',')){posicao=s.pos.join(',');parado=t;}
                    // Espera a aproximação e a canalização. Não troca de alvo em movimento.
                    const perto=!!radar || Math.hypot(alvo[0]-s.pos[0],alvo[1]-s.pos[1])<=3;
                    if(emColeta){
                        viuBarra=true;
                        if(t-partida>45000)return pausa('Coleta ainda em curso há 45 s. Confira o mapa.');
                        return;
                    }
                    const terminou=viuBarra || (s.premio && s.premio!==premioAnterior);
                    const limiteParado=radar?2200:(perto?5000:2800);
                    if(!terminou && t-partida<15000 && t-parado<limiteParado)return;
                    if(t-parado<250)return;
                    if(!radar)ate.set(alvo,t+90000);
                    else {
                        ultimoAlvo=alvo.s;ignorarAte=t+450;
                        if(!terminou){
                            bloquearJazida(alvo,alvo.ponto,t,20000);
                            runtime.log('Mineração · sem resposta da jazida '+alvo.s+'; tentando outro alvo.');
                        }
                    }
                    viuBarra=false;
                    // A pepita do chão rende ouro, não XP: não conta como tentativa sem XP.
                    if(alvo.pepita){semCeder++;runtime.log('Mineração · pepita de ouro no chão minerada.');}
                    alvo=null;lote++;
                }
                if(s.el){
                    if(ui.prepararPainel?.(s.el)===false){dizer('abrindo Mineração → Início');espera=t+600;return;}
                    const d=s.info;
                    if(d?.sem) {
                        if(compra) return pausa('Compra não confirmada. Não vou repetir.');
                        if(!s.praca || !/Picareta de Ferro/i.test(s.t) || !/por\s+5\.?000 de ouro\b/i.test(s.t))
                            return pausa('Confira a Picareta de Ferro com Grumbar na Praça.');
                        if(!runtime.config.comprarFerro) return pausa('Sem ferramenta. Autorize a compra inicial nas opções de Mineração.');
                        if(ui.comprar(s.el)){
                            compra=true;espera=t+4000;runtime.log('Mineração · solicitei uma Picareta de Ferro por 5.000 de ouro.');return;
                        }
                        if(etapa==='indo ao Grumbar')return pausa('Fale com Grumbar em 114,42.');
                        if(!ui.fechar(s.el))return pausa('Abra Profissões diretamente com Grumbar, na Praça (114,42).');
                        espera=t+1000;etapa='grumbar';return;
                    }
                    if(d?.dur===0)return pausa('Picareta quebrada. Conserte com Osric.');
                    if(!Number.isSafeInteger(d?.dur) || d.dur<0 || !nivelValido(d.nv) ||
                        !Number.isSafeInteger(d.xp) || d.xp<0){
                        verificada=false;anterior=null;
                        return passo('conferindo nível da Mineração, ferramenta e XP',1000,()=>{},15);
                    }
                    if(!s.mina) {
                        if(!s.praca && !/Ir para as Minas Profundas/i.test(s.t))return pausa('Volte à Praça.');
                        return passo('viajando para as Minas Profundas',6000,()=>ui.viajar(s.el),2);
                    }
                    if(anterior && lote){
                        ritmo.medir(anterior,d,lote,t);
                        const ok=ganho(anterior,d);
                        if(ok){total++;falhas=0;recuperouXP=false;esperasSemXP=0;}
                        // Tentativas que o jogo recusou ("não está cedendo") não indicam campo esgotado.
                        else falhas+=Math.max(0,lote-semCeder);
                        runtime.log('Mineração · '+lote+' tentativa(s)'+(semCeder?' ('+semCeder+' sem ceder)':'')+' · '+(ok?'ganho de XP confirmado':'sem ganho de XP')+' · XP '+d.xp+ritmo.resumo(d,0));
                        lote=semCeder=0;
                    }
                    ajustarRota(d.nv);
                    anterior={...d};
                    let descanso=0;
                    if(falhas>=4){
                        // Jazidas são disputadas e renascem com o tempo. Antes de desligar,
                        // refaz a leitura e espera o campo renascer até três vezes (≈6 min).
                        if(!radar || (recuperouXP && esperasSemXP>=3))
                            return pausa(falhas+' tentativas sem XP. Confira as jazidas, a mochila e o limite por hora.');
                        if(recuperouXP){esperasSemXP++;descanso=120000;}
                        recuperouXP=true;falhas=0;
                        radar.limpar();inicioRadar=null;rota.reiniciar();fimDesde=null;semAlvoDesde=0;
                        runtime.log(descanso?'Mineração · sem XP de novo. Aguardando 2 min para as jazidas renascerem ('+esperasSemXP+'/3).':
                            'Mineração · sem XP confirmado. Refazendo a leitura do campo antes de tentar novamente.');
                    }
                    if(!ui.fechar(s.el))return pausa('Feche o painel Profissões para continuar.');
                    verificada=true;ultimaFicha=t+descanso;etapa='';espera=t+(descanso||350);
                    if(descanso)dizer('sem XP · aguardando as jazidas renascerem ('+esperasSemXP+'/3)');
                    return;
                }
                if(s.praca && etapa==='grumbar'){
                    if(Math.hypot(s.pos[0]-114,s.pos[1]-42)<5)return pausa('Fale com Grumbar para liberar Comprar picareta.');
                    if(!ui.campo(s.pos,[117,41]))return pausa('Aproxime-se de Grumbar na Praça (114,42).');
                    etapa='indo ao Grumbar';espera=t+12000;return;
                }
                if(etapa==='indo ao Grumbar' && !s.el)return pausa('Abra Profissões com o Grumbar na Praça (114,42).');
                const nivelConferido=limiteMinerio(anterior?.nv,tetoMinerio());
                if(radar && emColeta && !s.el){dizer('aguardando fim da coleta');return;}
                const p=s.mina && verificada && nivelConferido && !radar ? escolher(s.pos,ate,t,nivelConferido) : null;
                if(!s.mina || !verificada || !nivelConferido || t-ultimaFicha>=30000 || ritmo.conferir(anterior,lote,t,!radar && !p,0))
                    return passo('Menu → Profissões',1000,ui.abrir,12);
                if(!runtime.prepararModo())return passo('preparando build',800,()=>{},12);
                // Entre duas jazidas o motor pode retomar antes do próximo tick de Chefes.
                if(!emColeta && runtime.core?.checarServicos?.())return;
                // Aqui não há painel de profissão, reparo, servidor ou coleta em andamento.
                if(manterOndas && !emColeta && podeCacar() && runtime.core.manterOndasNaColeta?.())return;
                if(radar){
                    if(t-inicioRadar<900 || emColeta)return;
                    if(radar.disponivel && !radar.disponivel()){
                        fimDesde=null;
                        if(semRadarDesde===null)semRadarDesde=t;
                        if(t-semRadarDesde>=4000){
                            radar.limpar();inicioRadar=null;semRadarDesde=t;
                            dizer('reconectando leitura do campo');
                            runtime.log('Mineração · leitura do campo indisponível. Reconectando radar.');
                        }else dizer('aguardando leitura do campo');
                        return;
                    }
                    semRadarDesde=null;
                    if(!nivelValido(anterior?.nv))return passo('conferindo nível da Mineração',1000,ui.abrir,12);
                    if(deslocamento===null && posicao && posicao!==s.pos.join(',')){posicao=s.pos.join(',');parado=t;return;}
                    if(t-parado<250)return;
                    const candidatas=visiveis.filter(r=>!jazidaBloqueada(r,s.pos,t) &&
                        !(r.s===ultimoAlvo && t<ignorarAte && r.dist<110))
                        .sort((a,b)=>a.dist-b.dist);
                    // Pepita no chão (feixe dourado) vale 8 a 25 mil de ouro: vem antes de qualquer jazida.
                    const pepita=s.mina?radar.pepita?.():null;
                    if(pepita && !jazidaBloqueada(pepita,s.pos,t))candidatas.unshift(pepita);
                    for(const r of candidatas){
                        // O centro da rocha fica cerca de 45 px abaixo da linha do nome.
                        const ponto=pontoJazida(s.pos,r),premioAntes=s.premio;
                        if(!ui.campo(s.pos,null,{...r,y:r.y-10})){
                            bloquearJazida(r,ponto,t,10000);continue;
                        }
                        fimDesde=null;semClique=0;ocupadoDesde=null;
                        premioAnterior=premioAntes;viuBarra=false;semAlvoDesde=0;
                        ritmo.iniciar(t);alvo={...r,ponto};ultimoTentado={...alvo,t};passos=0;etapa='';partida=parado=t;posicao=s.pos.join(',');espera=t+210;
                        recuperouCaminho=false;travado=0;
                        dizer(r.pepita?'pepita de ouro no chão · minerando':(r.ocr?'OCR · ':'')+r.s+' Nv '+r.nv+' · alvo visível · tentativa '+(lote+1));return;
                    }
                    if(candidatas.length){
                        fimDesde=null;dizer('jazidas sem acesso momentâneo · buscando outro setor');
                    }
                    if(!semAlvoDesde)semAlvoDesde=t;
                    if(t<ignorarAte || t-semAlvoDesde<300)return;
                    if(fimDesde===null)fimDesde=t;
                    // Não confundir um intervalo entre leituras do canvas com uma região esgotada.
                    if(t-fimDesde<400 && passos>0)return;
                    // 3.42.3: Minerar (pepita) não sai da entrada da mina. Sem Ferro na tela,
                    // troca de servidor e recomeça; não anda atrás de outros minérios.
                    if(limitePepitas){
                        // 3.42.3: Ferro ainda na tela (sendo minerado por outro jogador, recém-minerado
                        // ou com o clique recusado) segura a troca; só troca com a tela vazia por 4 s,
                        // ou depois de 90 s com o Ferro da tela sempre indisponível.
                        if(visiveis.length){
                            if(ocupadoDesde===null)ocupadoDesde=t;
                            if(t-ocupadoDesde<90000){
                                fimDesde=null;espera=t+800;
                                dizer('Ferro na tela ocupado · aguardando antes de trocar de servidor');return;
                            }
                        }else ocupadoDesde=null;
                        if(t-fimDesde<4000)return;
                        if(lote)return passo('conferindo XP antes de trocar de servidor',1000,ui.abrir,12);
                        if(ui.trocarServidor && podeTrocar() && t>=proximaTroca){trocando=true;return rodarTroca(t);}
                        if(distancia(s.pos,ENTRADA_PEPITA)>6 && (ui.andar?ui.andar(s.pos,ENTRADA_PEPITA):ui.campo(s.pos,ENTRADA_PEPITA))){
                            fimDesde=null;semAlvoDesde=0;deslocamento=ENTRADA_PEPITA;passos++;partida=parado=t;posicao=s.pos.join(',');espera=t+360;
                            dizer('voltando à entrada da mina');return;
                        }
                        fimDesde=null;espera=t+3000;
                        dizer('sem Ferro na tela · aguardando a troca de servidor');return;
                    }
                    const destino=rota.proximo(s.pos,ui.alcance?.());
                    if(!destino){
                        if(lote)return passo('conferindo XP após varredura',1000,ui.abrir,12);
                        if(t-fimDesde<2200)return;
                        if(runtime.config.alternarMina!==false && ui.trocarServidor && podeTrocar() && t>=proximaTroca &&
                            !visiveis.some(r=>jazidaBloqueada(r,s.pos,t))){
                            trocando=true;return rodarTroca(t);
                        }
                        rota.reiniciar();fimDesde=null;espera=t+1000;
                        dizer(t<proximaTroca?'troca ainda indisponível · buscando neste servidor':'área examinada · reiniciando busca');return;
                    }
                    origemBusca=s.pos.join(',');
                    if(!(ui.andar?ui.andar(s.pos,destino):ui.campo(s.pos,destino))){
                        rota.bloquear(destino);
                        if(++semClique>=8)return recuperarCaminho(t,'O deslocamento foi recusado repetidamente.');
                        espera=t+500;return;
                    }
                    semClique=0;fimDesde=null;semAlvoDesde=0;
                    deslocamento=destino;passos++;partida=parado=t;posicao=origemBusca;espera=t+360;
                    dizer('área examinada '+rota.progresso()+'% · destino '+destino.join(','));return;
                }
                if(!p){dizer('aguardando reaparecimento das jazidas');espera=t+5000;return;}
                if(!ui.campo(s.pos,p)){
                    ate.set(p,t+15000);
                    return passo('sem acesso à jazida pelo mapa',1600,()=>{},8);
                }
                ritmo.iniciar(t);
                alvo=p;etapa='';partida=parado=t;posicao=s.pos.join(',');espera=t+900;
                dizer('tentando '+(p[2]||'Ferro')+' em '+p.slice(0,2).join(',')+' · tentativa '+(lote+1));
            } catch(e){pausa('Erro de leitura: '+e.message);}
        }
        function cancelarTroca(){
            if(trocando){ui.cancelarTroca?.();trocando=false;fimDesde=null;}
        }
        return {tick,parar,cancelarTroca,emReparo:()=>!!(buscando || pendente),ocupado:()=>!!(trocando || buscando || pendente || alvo),resumo:()=>estado+' · '+total+(total===1?' lote com XP':' lotes com XP')+(limitePepitas&&contador?' · pepitas hoje '+contador.estado().n+'/'+limitePepitas:pepitas?' · '+pepitas+(pepitas===1?' pepita':' pepitas'):'')+(nivelRota?' · minérios até Nv '+nivelRota:'')+(anterior?ritmo.resumo(anterior,lote):'')};
    }
    function criarEsperaChefes(runtime,ui,agora=Date.now,radar=null){
        const TEMPO_CONTROLE=3000;
        let livre=null,controleAte=0,suspensa='',suspensaEm=0,consultando=false,proximaConsulta=0;
        // 3.40.3: uma suspensão não dura a noite toda. Os chefes seguem e a
        // mineração tenta de novo após 10 min (sem ouro, só com saldo para o conserto).
        const NOVA_TENTATIVA=600000;
        let agenda=null,ultimoControle=null,preferencia=null,favoritos=new Set();
        // O controlador continua ativo sem abrir janelas. Sua autorização e
        // o prazo memorizado do próximo chefe são independentes.
        function limiteConsulta(){
            // Uma consulta periódica pode esperar pelo Ferreiro. Nascimento
            // conhecido, favorito vivo e eventos de spawn mantêm a prioridade.
            if(!livre || suspensa || consultando || !motor.emReparo() || !agenda || agenda.chefes?.some(c=>c.vivo))
                return proximaConsulta;
            const horarios=(agenda.chefes||[]).map(c=>c.proximoEm).filter(Number.isFinite);
            const limiteFavorito=horarios.length?Math.min(...horarios)-10000:Infinity;
            return Math.min(proximaConsulta+30000,limiteFavorito);
        }
        const permitido=()=>!suspensa && !consultando && !!livre && agora()<controleAte && agora()<limiteConsulta() &&
            runtime.canAct('chefesMineracao') && !runtime.emEncontro() && livre();
        const motor=criar(runtime,ui,agora,radar,{modo:'chefesMineracao',permitido,
            podeCacar:()=>permitido() && proximaConsulta-agora()>6000 && !agenda?.chefes?.some(c=>c.vivo),
            // A consulta ocorre 10 s antes do nascimento. Use o horário real do favorito.
            podeTrocar:()=>{
                const limite=agora()+60000;
                return permitido() && agenda?.pronta && agenda.chefes.length>0 &&
                    agenda.chefes.every(c=>!c.vivo && Number.isFinite(c.proximoEm) && c.proximoEm>limite);
            },
            aposTroca:()=>interromper(),
            aoPausar(motivo){
                suspensa=motivo;suspensaEm=agora();interromper();
                runtime.log('Mineração suspensa · '+motivo+' · continuando os chefes globais. Nova tentativa em 10 min.');
            }});
        function retomarSuspensa(){
            if(!suspensa || agora()-suspensaEm<NOVA_TENTATIVA)return;
            const custo=+suspensa.match(/ de ([\d.]+)\. Nenhum ouro/)?.[1]?.replace(/\./g,'');
            const saldo=ui.ouro?.();
            if(custo && Number.isSafeInteger(saldo) && saldo<custo){suspensaEm=agora();return;}
            runtime.log('Mineração · nova tentativa após a suspensão: '+suspensa);
            suspensa='';
        }
        function interromper(){
            const ativo=!!livre || consultando;
            livre=null;controleAte=0;consultando=false;proximaConsulta=0;agenda=null;
            if(!ativo)return;
            motor.parar();
            try{ui.cancelar?.();}catch(e){runtime.log('Mineração · não consegui fechar Profissões: '+e.message);}
        }
        function acompanhar(){
            const t=agora();
            if(ultimoControle!==null && (t<ultimoControle || t-ultimoControle>60000))interromper();
            ultimoControle=t;controleAte=t+TEMPO_CONTROLE;
            const atuais=ui.favoritosAtuais?.();
            if(Array.isArray(atuais)){
                const chave=JSON.stringify([...atuais].sort());
                if(preferencia!==null && chave!==preferencia){interromper();controleAte=t+TEMPO_CONTROLE;}
                preferencia=chave;favoritos=new Set(atuais);
            }
        }
        function tick(){
            if(!livre)return;
            // A manutenção bloqueia cliques temporariamente. Preserve a coleta e a agenda.
            if(runtime.core?.cuidandoOndas?.() && agora()<limiteConsulta() && !runtime.emEncontro()){
                controleAte=agora()+TEMPO_CONTROLE;return;
            }
            if(agora()>=controleAte || agora()>=limiteConsulta() || !runtime.canAct('chefesMineracao') || runtime.emEncontro()){
                interromper();return;
            }
            // Abrir a lista ou mudar para Favoritos suspende os cliques por um
            // instante, preservando a coleta. A entrada no chefe a revoga de vez.
            if(!permitido())return;
            motor.tick();
        }
        return {
            tick,interromper,permitido,navegando:()=>false,ocupado:()=>!!livre && motor.ocupado(),
            acompanhar,
            podeConsultar(listaVisivel=false){return listaVisivel || consultando || agora()>=limiteConsulta();},
            consultar(){acompanhar();motor.cancelarTroca();consultando=true;},
            avisarNascimento(key){
                if(!favoritos.has(key))return;
                if(runtime.canAct('chefesMineracao'))interromper();
                agenda=null;proximaConsulta=0;
            },
            aguardar(valido){
                const t=agora();
                agenda=ui.agendaChefes?.() || {pronta:false,chefes:[]};
                if(agenda.pronta){
                    favoritos=new Set(agenda.chefes.map(c=>c.key).filter(Boolean));
                    if(preferencia===null)preferencia=JSON.stringify([...favoritos].sort());
                }
                const plano=planejarAgenda(agenda,t);
                if(plano.janela){
                    const capturada=agenda;
                    interromper();agenda=capturada;consultando=true;controleAte=t+TEMPO_CONTROLE;
                    runtime.status('Aguardando favorito · '+plano.proximo.nome+' · '+Math.max(0,Math.ceil((plano.proximo.proximoEm-t)/1000))+' s');
                    return;
                }
                consultando=false;proximaConsulta=plano.consultarEm;controleAte=t+TEMPO_CONTROLE;
                retomarSuspensa();
                if(ui.fecharChefes && !ui.fecharChefes()){
                    suspensa='Não consegui fechar a lista de chefes. Feche a janela e pause/ligue para tentar novamente.';
                    interromper();runtime.log('Mineração suspensa · '+suspensa);runtime.status('Mineração suspensa · '+suspensa);return;
                }
                if(suspensa){runtime.status('Mineração suspensa · '+suspensa+' · aguardando chefe favorito');return;}
                if(!livre && plano.proximo){
                    runtime.log('Agenda de chefes · próximo: '+plano.proximo.nome+' às '+new Date(plano.proximo.proximoEm).toLocaleTimeString('pt-BR')+' · mineração até 10 s antes.');
                }
                livre=valido;tick();
            },
            parar(){interromper();motor.parar();suspensa='';ultimoControle=null;},
            resumo(){
                if(suspensa)return 'suspensa: '+suspensa+' · chefes ativos';
                const p=planejarAgenda(agenda,agora()).proximo;
                if(consultando)return p?'aguardando '+p.nome+' · mineração interrompida':'consultando favoritos · mineração aguardando';
                return motor.resumo()+(p?' · próximo: '+p.nome+' às '+new Date(p.proximoEm).toLocaleTimeString('pt-BR'):'');
            },
        };
    }
    function iniciar(doc,runtime){
        if(!runtime?.core || runtime.motores.mineracao)return;
        const jogo=typeof unsafeWindow!=='undefined'?unsafeWindow:doc.defaultView;
        const ui=interfaceJogo(doc,jogo),radar=criarRadar(jogo?.document||doc,true);
        let memoria=null;try{memoria=jogo?.localStorage||doc.defaultView?.localStorage||null;}catch{}
        const contador=criarContadorPepitas({memoria,dia:runtime.diaBrasilia,personagem:ui.personagem});
        const motor=criar(runtime,ui,Date.now,radar,{contador});
        const pepita=criar(runtime,ui,Date.now,radar,{modo:'pepita',contador,limitePepitas:LIMITE_PEPITAS});
        // Compartilha a leitura da lista e um único ouvinte de nascimentos.
        runtime.agendaFavoritos={ler:ui.agendaChefes,fechar:ui.fecharChefes,atuais:ui.favoritosAtuais,planejar:planejarAgenda};
        motor.raras=criarOportunista(runtime,ui,criarRadar(doc));
        const misto=criarEsperaChefes(runtime,ui,Date.now,radar);
        runtime.registrar('mineracao',motor);runtime.registrar('chefesMineracao',misto);runtime.registrar('pepita',pepita);
        if(typeof jogo?.ARC_NET?.on==='function')jogo.ARC_NET.on('boss.event',e=>{if(e?.type==='spawn'){
            misto.avisarNascimento(e.key);
            runtime.motores.chefesPesca?.avisarNascimento(e.key);
        }});
        setInterval(motor.tick,210);setInterval(misto.tick,210);setInterval(pepita.tick,210);
    }
    return {criarContadorPepitas,VALORES_PEPITA,valoresPepita,LIMITE_PEPITAS,varredura,naRegiao,setorBusca,passoBusca,nasMinas,lerImagem,motivoPausa,estimador,criarOportunista,criarEsperaChefes,lerAgendaChefes,planejarAgenda,lerRotulos,escolherRara,criar,iniciar,ficha,ganho,escolher,ferro,gemas,interfaceJogo};
});

(function(factory){
    const api=factory();
    if(typeof module==='object' && module.exports)module.exports=api;
    else setTimeout(()=>api.iniciar(document,globalThis.VTRuntime,
        typeof unsafeWindow!=='undefined'?unsafeWindow:window),0);
})(function(){
    'use strict';
    const MODOS=['globais','mapa','upar','chefesXP','chefesMineracao','chefesPesca'];
    const ponto=p=>p && Number.isFinite(p.x) && Number.isFinite(p.y);
    // 3.44.0: Automatico liga/desliga pela tecla fisica (F via AHK), nao por VT_MP.auto() direto.
    const autoJogo=(V,ligar)=>{
        if(typeof globalThis.VTAHK?.auto==='function')globalThis.VTAHK.auto(V,!!ligar);
    };
    function lerContexto(doc,jogo){
        const mini=doc.querySelector('.rmp-mini');
        if(!/(?:\bArena\b|(?:Chefe|Boss)\s*[·—])/i.test(mini?.innerText || mini?.textContent || ''))return null;
        const janelas=[];
        try{janelas.push(jogo.ARC_VTCACA?.palcoWin?.());}catch{}
        for(const f of doc.querySelectorAll('iframe')){
            try{if(f.getClientRects().length)janelas.push(f.contentWindow);}catch{}
        }
        let vazio=null;
        for(const win of new Set(janelas.filter(Boolean))){
            try{
                if(win.frameElement && !win.frameElement.getClientRects().length)continue;
                const C=win.VT_CHEFE,V=win.VT_MP;
                if(!C || !V?.vaiPara || !V.auto)continue;
                const chefe=C.mpChefe?.() || C.chefe?.() || C.estado?.(),heroi=C.heroi?.();
                const k=Number(win.VT_MAPA?.ks) || 1.3;
                if(!ponto(heroi) || !Number.isFinite(k) || !(k>0))continue;
                const leitura={win,V,chefe,heroi,k};
                if(chefe)return leitura;
                vazio ||= leitura;
            }catch{}
        }
        return vazio;
    }
    function criar(runtime,{ler,agora=Date.now,bloqueado=()=>false}){
        let dono=null,retentarEm=0,erroEm=-Infinity,autoPendente=null,foraAte=0;
        // pendente: a perseguição desligou o automático e foi interrompida (captcha, janela, morte, erro)
        // com o bot ainda ligado. O automático volta assim que der, mesmo com o herói já perto do chefe.
        function liberar(atual,retomar,pendente=false){
            const anterior=dono;dono=null;
            // Um iframe anterior pode continuar em memória depois de sair da arena.
            if(anterior && atual?.win===anterior.win && atual.V===anterior.V){
                autoJogo(anterior.V, !!retomar);
                if(!retomar && pendente)autoPendente={win:anterior.win,V:anterior.V};
            }
        }
        function tick(){
            const cfg=runtime.core?.cfg;
            const modo=MODOS.includes(runtime.atividadeAtual());
            const ligado=!!cfg?.ligado && modo;
            if(!dono && (!ligado || !cfg.perseguirChefes))return;
            let c;
            // 3.38.0: fora da arena, lê a página a cada 500 ms em vez de 100 ms (o minimapa força recálculo de layout).
            if(!dono && !autoPendente && agora()<foraAte)return;
            try{
                c=ler();
                foraAte=c ? 0 : agora()+500;
                const suspenso=!runtime.canAct(MODOS) || bloqueado();
                const vivo=ponto(c?.heroi) && !c.heroi.stats?.dead && c.heroi.stats?.hp>0;
                const hp=c?.chefe?.stats?.hp ?? c?.chefe?.hp;
                const alvo=ponto(c?.chefe) && !c.chefe.stats?.dead && hp>0;
                const ativo=ligado && cfg.perseguirChefes;
                if(autoPendente && (!ligado || autoPendente.win!==c?.win || autoPendente.V!==c?.V))autoPendente=null;
                if(autoPendente && !suspenso && vivo){autoJogo(autoPendente.V, true);autoPendente=null;}
                if(!ativo || suspenso || !vivo || !alvo){
                    liberar(c,ligado && !suspenso && vivo,ativo);retentarEm=0;return;
                }
                if(dono && (dono.win!==c.win || dono.V!==c.V)){dono=null;retentarEm=0;}
                const t=agora();
                if(t<retentarEm)return;
                const dx=c.heroi.x-c.chefe.x,dy=c.heroi.y-c.chefe.y,dist=Math.hypot(dx,dy);
                if(dono && dist<=65){liberar(c,true);return;}
                if(!dono && dist<=90)return;
                if(c.heroi.busy>0 || c.heroi.knock || c.heroi.lunge)return;
                if(!dono)dono={win:c.win,V:c.V,x:c.heroi.x,y:c.heroi.y,progresso:t,enviado:-Infinity};
                if(Math.hypot(c.heroi.x-dono.x,c.heroi.y-dono.y)>=6){
                    dono.x=c.heroi.x;dono.y=c.heroi.y;dono.progresso=t;
                }
                if(t-dono.progresso>=5000){
                    liberar(c,true);retentarEm=t+5000;
                    runtime.log('Perseguir chefe · sem avanço; retomando o combate e aguardando para tentar outra aproximação.');return;
                }
                if(t-dono.enviado<500)return;
                const x=(c.chefe.x+dx/dist*55)*c.k,y=(c.chefe.y+dy/dist*55)*c.k;
                // 3.44.2: deslocamento somente por clique fisico no chao (ponte AHK), sem vaiPara direto.
                let ok=false;
                if(typeof globalThis.VTAHK?.cliqueMundo==='function')ok=globalThis.VTAHK.cliqueMundo(c.win,x,y)!==false;
                if(!ok){
                    liberar(c,true);retentarEm=t+5000;return;
                }
                dono.enviado=t;
            }catch(e){
                try{liberar(c,false,!!(runtime.core?.cfg?.ligado && runtime.core.cfg.perseguirChefes));}catch{}
                const t=agora();retentarEm=t+5000;
                if(t-erroEm>=30000){erroEm=t;runtime.log('Perseguir chefe · falha de leitura: '+e.message);}
            }
        }
        return {tick,aproximando:()=>!!dono};
    }
    function iniciar(doc,runtime,jogo){
        if(!runtime?.core || runtime.perseguicaoChefes)return;
        const vis=e=>e && e.getClientRects().length;
        const motor=criar(runtime,{ler:()=>lerContexto(doc,jogo),bloqueado:()=>
            ['.wbr-in','#wbrRound','.wb-abox','.amf-box','#cfmBox','#vtMorte']
                .some(s=>vis(doc.querySelector(s)))});
        runtime.perseguicaoChefes=motor;setInterval(motor.tick,100);
    }
    return {criar,lerContexto,iniciar,MODOS};
});

(function (factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else setTimeout(() => api.iniciar(document, globalThis.VTRuntime), 0);
})(function () {
    'use strict';
    function processarTexto(texto, cfg = {}, nick = '') {
        const t = String(texto || '').replace(/\s+/g, ' ').trim();
        if (!t) return null;
        const escapado = String(nick || '').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const proprio = /\bVocê\s+(?:ganhou|recebeu|coletou|obteve|pegou|adquiriu|vendeu)/i.test(t) ||
            (escapado && new RegExp('(?:^|\\s)' + escapado + '\\s+(?:ganhou|recebeu|coletou|obteve|pegou|adquiriu|vendeu)', 'i').test(t));
        if (!proprio) return null;
        const leilao = /leil[aã]o|valtor/i.test(t), venda = /vend(?:eu|ido|ida|a conclu)/i.test(t), anuncio = /anunci/i.test(t);
        if (cfg.avisarVendaLeilao !== false && leilao && venda && !anuncio) {
            return { tipo: 'venda', titulo: 'ARC: venda no leilão', corpo: t, tags: 'moneybag', prioridade: 4 };
        }
        const ganho = /ganhou|recebeu|coletou|obteve|pegou|adquiriu/i.test(t);
        if (cfg.avisarEssencia !== false && /ess[eê]ncia/i.test(t) && ganho) {
            return { tipo: 'essencia', titulo: 'ARC: essência coletada', corpo: t, tags: 'gem', prioridade: 4 };
        }
        return null;
    }
    function chaveEssencia(texto) {
        const t = String(texto || '').replace(/\s+/g, ' ').trim();
        const minuto = t.match(/\b\d{1,2}:\d{2}\b/)?.[0] || '';
        const item = t.match(/Ess[eê]ncia\s+(?:d[aeo]s?\s+)?(.+?)(?=\s+(?:no\s+sorteio|na\s+mochila)|\s+x\d+\b|[.!,]|$)/i);
        if (!item) return null;
        const nome = item[1].trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const quantidade = t.match(/Ess[eê]ncia\b[^\n.!]*?\bx(\d+)\b/i)?.[1] || '1';
        return minuto + '|' + nome + '|' + quantidade;
    }
    function iniciar(doc, runtime) {
        if (!runtime?.core || doc.querySelector('#arc-notificacoes-ativas')) return;
        const marca = doc.createElement('span'); marca.id = 'arc-notificacoes-ativas'; marca.hidden = true; doc.body.appendChild(marca);
        const vistas = new WeakSet();
        const essenciasRecentes = new Map();
        const conteineres = new WeakSet();
        let aquecendo = true;
        function varrer() {
            const msgs = Array.from(doc.querySelectorAll('.fc-msg.sys'));
            // 3.38.0: uma caixa de chat nova que já chega com várias mensagens é histórico (troca de aba,
            // histórico carregado depois do início ou caixa redesenhada) e não gera aviso no celular.
            const novos = new Map();
            for (const m of msgs) {
                const pai = m.parentElement;
                if (!pai || conteineres.has(pai)) continue;
                novos.set(pai, (novos.get(pai) || 0) + (vistas.has(m) ? 0 : 1));
            }
            for (const [pai, n] of novos) {
                conteineres.add(pai);
                if (n >= 2 && !aquecendo) for (const m of pai.querySelectorAll('.fc-msg.sys')) vistas.add(m);
            }
            for (const m of msgs) {
                if (vistas.has(m)) continue;
                vistas.add(m);
                const evento = processarTexto(m.textContent, runtime.core.cfg, doc.querySelector('.rpv-nome')?.textContent || '');
                if (!evento) continue;
                if (!aquecendo) {
                    const agora = Date.now();
                    for (const [chave, em] of essenciasRecentes) if (agora - em > 120000) essenciasRecentes.delete(chave);
                    const chave = evento.tipo === 'essencia' ? chaveEssencia(evento.corpo) : null;
                    if (chave && essenciasRecentes.has(chave)) continue;
                    if (chave) essenciasRecentes.set(chave, agora);
                    runtime.log(evento.corpo);
                    runtime.core.notificar?.(evento.titulo, evento.corpo, evento.tags, evento.prioridade);
                }
            }
            aquecendo = false;
        }
        varrer(); setInterval(varrer, 1000);
    }
    return { processarTexto, chaveEssencia, iniciar };
});

(function (factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else setTimeout(() => api.iniciar(document, globalThis.VTRuntime,
        typeof unsafeWindow !== 'undefined' ? unsafeWindow : window), 0);
})(function () {
    'use strict';
    // 3.40.0: o Chrome limita uma aba escondida a um passo por minuto e o jogo praticamente para
    // (VIRUS passou a noite de 20/12 sem upar atrás de outra aba). Abas que tocam som não são limitadas,
    // então o bot toca um tom de 30 Hz quase sem volume enquanto está ligado. Testado no jogo: 7 min
    // com a aba escondida, timers a cada 1 s e o personagem upando normalmente.
    const VOLUME = 0.0005, FREQUENCIA = 30;
    const LIMITADO_MS = 10000;          // um passo de 1 s que demora mais que isso: a aba foi limitada
    const AVISO_INTERVALO_MS = 30 * 60000;

    function criar({ runtime, doc, win, agora = () => Date.now() }) {
        let ctx = null, ultimoPasso = agora(), avisadoEm = -Infinity, esperandoGesto = false, logAudio = '';
        const ligado = () => !!runtime?.core?.cfg?.ligado;
        function registrar(msg) {
            if (msg === logAudio) return;
            logAudio = msg;
            runtime?.log?.('Segundo plano · ' + msg);
        }
        function montarAudio() {
            if (ctx) return ctx;
            const AC = win?.AudioContext || win?.webkitAudioContext;
            if (!AC) { registrar('este navegador não tem áudio; a aba pode ser limitada quando ficar escondida.'); return null; }
            try {
                ctx = new AC();
                const osc = ctx.createOscillator(), ganho = ctx.createGain();
                osc.frequency.value = FREQUENCIA; ganho.gain.value = VOLUME;
                osc.connect(ganho); ganho.connect(ctx.destination); osc.start();
            } catch (e) { ctx = null; registrar('não consegui criar o áudio mudo: ' + e.message); }
            return ctx;
        }
        // Sem um clique ou tecla na página, o Chrome pode não deixar o áudio começar.
        function aoGesto() {
            esperandoGesto = false;
            for (const tipo of ['pointerdown', 'keydown']) doc.removeEventListener(tipo, aoGesto, true);
            if (ligado()) ctx?.resume?.().catch(() => {});
        }
        function pedirGesto() {
            if (esperandoGesto) return;
            esperandoGesto = true;
            for (const tipo of ['pointerdown', 'keydown']) doc.addEventListener(tipo, aoGesto, true);
            registrar('clique uma vez na página do jogo para ligar o áudio mudo que mantém a aba rodando escondida.');
        }
        function sincronizarAudio() {
            if (!ligado()) {
                if (ctx?.state === 'running') ctx.suspend?.().catch(() => {});
                return;
            }
            const c = montarAudio();
            if (!c) return;
            if (c.state === 'running') { registrar('áudio mudo ligado; a aba continua rodando mesmo escondida.'); return; }
            const r = c.resume?.();
            if (r?.then) r.then(() => { if (c.state !== 'running') pedirGesto(); else registrar('áudio mudo ligado; a aba continua rodando mesmo escondida.'); }, pedirGesto);
            else if (c.state !== 'running') pedirGesto();
        }
        function tick() {
            const t = agora(), passo = t - ultimoPasso;
            ultimoPasso = t;
            sincronizarAudio();
            if (!ligado() || passo < LIMITADO_MS || t - avisadoEm < AVISO_INTERVALO_MS) return;
            avisadoEm = t;
            const seg = Math.round(passo / 1000);
            const msg = 'O Chrome está limitando a aba do jogo (um passo levou ' + seg + ' s). Deixe a aba do jogo à frente ou clique nela uma vez para ligar o áudio mudo.';
            runtime?.log?.('Segundo plano · ' + msg);
            runtime?.core?.notificar?.('ARC: aba do jogo limitada', msg, 'warning', 4);
        }
        return { tick, sincronizarAudio, estado: () => ctx?.state || 'sem áudio' };
    }
    function iniciar(doc, runtime, win) {
        if (!runtime?.core || runtime.segundoPlano) return;
        const motor = criar({ runtime, doc, win });
        runtime.segundoPlano = motor;
        setInterval(motor.tick, 1000);
    }
    return { criar, iniciar, VOLUME, FREQUENCIA, LIMITADO_MS };
});

(function (factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else globalThis.ARCCompletoModos = api;
})(function () {
    'use strict';
    function textoEntradaBaixaVida(entrada) {
        if (!entrada) return 'Nenhuma entrada em T3/Evento registrada.';
        const hp = Number.isFinite(entrada.hp) ? ' · HP ' + entrada.hp + '%' : '';
        const hora = (t) => new Date(t).toLocaleTimeString('pt-BR');
        if (entrada.estado === 'confirmada') return 'Entrada confirmada na arena: ' + entrada.nome + hp + ' · ' + hora(entrada.confirmadaEm) + '.';
        if (entrada.estado === 'nao_confirmada') return 'Entrada não confirmada em 30 s: ' + entrada.nome + hp + ' · clique às ' + hora(entrada.solicitadaEm) + '.';
        return 'Entrada solicitada; aguardando arena: ' + entrada.nome + hp + ' · ' + hora(entrada.solicitadaEm) + '.';
    }
    function montarBuilds(doc,bot,abas,corpo,runtime){
        const aba=doc.createElement('button');
        aba.className='aba';aba.dataset.p='builds';aba.textContent='Builds';abas.appendChild(aba);
        const pag=doc.createElement('div');
        pag.className='pag';pag.id='arc-builds';pag.dataset.p='builds';
        pag.innerHTML=`<div class="sec">Como o bot usa as builds (leia primeiro)</div>
          <p>O bot <b>não reseta nenhuma árvore</b>. Se quiser apagar pontos que já estão numa build, faça isso manualmente no jogo (Habilidades → redefinir/reverter). O bot só faz duas coisas:</p>
          <p>1. <b>Compra os próximos ranks do preset</b> com os pontos livres (e o ouro das maestrias), sem mexer nos pontos que já existem.<br>
             2. <b>Organiza a barra de skills</b> na ordem calculada de maior DPS: buff primeiro; Farm prioriza área; World Boss e DG priorizam alvo único; PvP prioriza controle.</p>
          <p><b>Build 1 · Farm / Upar / Chefes:</b> Mestre do Up + Arcanista. É a build de upar. No jogo, o preset Farm também distribui atributos (INT até 3,00× de conjuração ou 95, depois VIT).<br>
             <b>Build 2 · DG + Pescaria (foco em ouro):</b> no Pescador o ouro vem do Mestre das Águas (tesouro). O preset compra só o necessário: Paciência 5 + Pesca Farta 2 + Linha Forte 5 (20 pts) e Mestre das Águas (5 pts) = 25 pts no Pescador; depois Delver e Arcanista. A partir do T2 também Joalheiro; no T1 não compra Joalheiro.<br>
             <b>Build 3 · PvP (requer VIP):</b> Gladiador + Arcanista.</p>
          <div class="sec">1 · Escolher build e preset</div>
          <label class="lin">Build do jogo <select id="ab-alvo-build" style="max-width:65%"><option value="1">Build 1 · Farm / Upar / Chefes</option><option value="2">Build 2 · DG + Pescaria (ouro)</option><option value="3">Build 3 · PvP (VIP)</option></select></label>
          <label class="lin">Preset de pontos <select id="ab-alvo-preset" style="max-width:65%"></select></label>
          <p id="ab-alvo-descricao"></p>
          <label><input type="checkbox" id="ab-salvar-modo" checked> Salvar também no modo atual (o bot distribui sozinho quando jogar nele)</label>
          <label id="ab-soProf-linha"><input type="checkbox" id="ab-soProf"> Build 2 no T1: comprar só a profissão (Pescador) e poupar ouro</label>
          <div style="display:grid;gap:5px;margin-top:6px">
            <button id="ab-aplicar" class="bt" style="border-color:#dfb066">Usar esta build agora: distribuir pontos + ajustar barra</button>
            <button id="ab-parar" class="bt sec" disabled>Interromper</button>
          </div>
          <p id="ab-status" role="status">Escolha a build e o preset e clique no botão acima. O bot pausa antes de mexer, troca para a build escolhida, compra só os pontos pendentes do preset e ajusta a barra. Não reseta pontos existentes e não gasta Pedra.</p>
          <div class="sec">2 · Conferir o plano antes de gastar (só leitura)</div>
          <label class="lin">Classe<select id="ab-classe"></select></label>
          <label class="lin">Tier de consulta<select id="ab-tier"><option value="1">I</option><option value="2">II</option><option value="3">III</option><option value="4">IV</option></select></label>
          <label class="lin">Nível<input id="ab-nv" type="number" min="1" max="600" style="width:76px"></label>
          <label class="lin">Plano<select id="ab-tipo"><option value="farm">Build 1 · Farm</option><option value="boss">Build 1 · World Boss</option><option value="dg">Build 2 · DG + Pescaria (Joalheiro)</option><option value="pesca">Build 2 · DG + Pescaria (Pescador)</option><option value="pvp">Build 3 · PvP (VIP)</option></select></label>
          <p id="ab-impacto"></p><div id="ab-resumo" style="padding:10px;border:1px solid #6696aa55;border-radius:10px;white-space:pre-line;line-height:1.6"></div>
          <div class="sec">3 · Barra de skills (ordem de maior DPS)</div>
          <p>Ordem de uso calculada para o objetivo: o bot começa pela primeira da barra. Use os controles abaixo para conferir ou mandar o bot ajustar a barra na hora.</p>
          <p id="ab-barra"></p>
          <label class="lin">Objetivo da barra<select id="ab-barra-tipo"><option value="auto">Automático (pela build/modo)</option><option value="farm">Farm (área primeiro)</option><option value="boss">World Boss (alvo único)</option><option value="dg">DG (alvo único, 2 de área)</option><option value="pvp">PvP</option></select></label>
          <label><input type="checkbox" id="ab-barra-auto"> Ajustar a barra automaticamente pelo bot</label>
          <label><input type="checkbox" id="ab-barra-ligar"> Conferir ao ligar o bot (uma vez por ativação)</label>
          <button id="ab-barra-conferir" class="bt" style="border-color:#dfb066">Conferir / ajustar barra agora</button>
          <p id="ab-barra-res" style="white-space:pre-line"></p>
          <details><summary>Ver compras por nível (plano completo)</summary><div style="max-height:205px;overflow:auto;white-space:pre-line" id="ab-rota"></div></details>
          <p>A consulta não altera o personagem. A Forja e o reset de pontos continuam manuais.</p><p id="ab-config"></p>`;
        corpo.appendChild(pag);
        const api=globalThis.ARCCompletoFarm;
        if(!api)return;
        const el=id=>pag.querySelector('#ab-'+id);
        // 3.43.83: "Builds" simplificado. Um lugar só para escolher a build e o preset; o bot
        // distribui apenas os pontos pendentes e organiza a barra, sem resetar nenhuma árvore.
        const PRESETS={
            1:{
                farm:{tipo:'farm',objetivo:'farm',rotulo:'Farm / Upar · habilidades e maestrias (INT → VIT no farm)',desc:'Plano da Build 1: Mestre do Up e Arcanista. No jogo, o preset Farm também distribui atributos (INT até 3,00× ou 95, depois VIT). Barra: buff primeiro, depois área e alvo único por dano.'},
                boss:{tipo:'farm',objetivo:'boss',rotulo:'World Boss / Chefes · mesmas compras do Farm, barra de alvo único',desc:'Compra os mesmos ranks do Farm, mas a barra fica sem prioridade de área: skills de alvo único em ordem de dano para chefes.'},
                skills:{tipo:'farm',objetivo:'farm',rotulo:'Só habilidades e maestrias (não mexe em atributos)',desc:'Compra habilidades e maestrias do plano Farm sem alterar atributos. A barra segue a ordem de farm.'},
            },
            2:{
                pesca:{tipo:'pesca',objetivo:'dg',rotulo:'DG + Pescaria (foco em ouro) · Pescador mínimo para o Mestre das Águas',desc:'Plano da Build 2: o ouro da pesca vem só do Mestre das Águas (6% por pescaria de 100 + 15×nível; peixe/Siri/Camarão são troféus). Pescador: Paciência 5 (mais lançamentos/hora) + Linha Forte 5 + Pesca Farta 2 (20 pts exigidos pelo jogo) + Mestre das Águas (5 pts) = 25 pts; depois Delver e Arcanista; do T2 em diante também Joalheiro. No T1 não compra Joalheiro. Barra com no máximo 2 skills de área e o resto alvo único para o chefe da DG.'},
            },
            3:{
                pvp:{tipo:'pvp',objetivo:'pvp',rotulo:'PvP (VIP) · Gladiador + Arcanista',desc:'Plano da Build 3: Gladiador e Arcanista; barra com controle/PvP primeiro, depois dano. Requer VIP ativo.'},
            },
        };
        let cancelar=false,ocupado=false;
        const preencherPresets=()=>{
            const b=el('alvo-build').value||'1',sel=el('alvo-preset'),atual=sel.value;
            const lista=PRESETS[b]||{};
            sel.innerHTML='';
            for(const [k,p] of Object.entries(lista)){
                const o=doc.createElement('option');o.value=k;o.textContent=p.rotulo;sel.appendChild(o);
            }
            sel.value=lista[atual]?atual:(Object.keys(lista)[0]||'');
            el('soProf-linha').hidden=b!=='2';
            el('alvo-descricao').textContent=lista[sel.value]?.desc||'';
        };
        const salvarNoModo=(b,preset)=>{
            const cfg=runtime.config;
            const modo=cfg.modo==='rotina'?cfg.rotinaAtividade:cfg.modo;
            const map={farm:'farm',boss:'farm',skills:'skills',pesca:'joias',pvp:'pvp'}[preset]||'manual';
            const usaPreset=['upar','chefesXP'].includes(modo);
            const builds={...cfg.builds,[modo]:b};
            if(modo==='chefesXP')builds.upar=b;
            // 3.43.86: o preset global de pontos só vale para Upar/Chefes + Upar. Salvar a build
            // a partir de Pescaria/Dungeon não pode trocar o preset do Upar (ex.: Farm → DG).
            const patch={builds}; if(usaPreset)patch.presetFarm=map;
            runtime.salvar?.(patch);
            cfg.builds=builds; if(usaPreset)cfg.presetFarm=map;
            return {modo,map:usaPreset?map:cfg.presetFarm,usaPreset};
        };
        // Mantém a prévia (seção 2) no mesmo plano da build/preset escolhidos acima.
        const sincronizarPreview=()=>{
            const b=el('alvo-build').value,key=el('alvo-preset').value;
            el('tipo').value=b==='2'?'pesca':b==='3'?'pvp':key==='boss'?'boss':'farm';
            el('classe').value=classeDoJogo();
        };
        el('alvo-build').addEventListener('change',()=>{preencherPresets();sincronizarPreview();mostrar();});
        el('alvo-preset').addEventListener('change',()=>{preencherPresets();sincronizarPreview();mostrar();});
        el('parar').addEventListener('click',()=>{cancelar=true;});
        el('aplicar').addEventListener('click',async()=>{
            if(ocupado)return;
            ocupado=true;cancelar=false;
            const bloquear=v=>{el('aplicar').disabled=v;el('parar').disabled=!v;};
            const notificar=s=>{el('status').textContent=s;};
            bloquear(true);
            try{
                const b=+el('alvo-build').value,key=el('alvo-preset').value,P=PRESETS[b]?.[key];
                if(!P)throw Error('Escolha uma build e um preset.');
                if(el('salvar-modo')?.checked){
                    const {modo,usaPreset}=salvarNoModo(b,key);
                    notificar('Salvo no modo '+(runtime.MODOS[modo]||modo)+' · Build '+b+(usaPreset?' · preset '+P.rotulo:'')+'. Preparando...');
                }
                await globalThis.ARCPrepararBuild.aplicar({doc,rt:runtime,farm:api,tipo:P.tipo,soProfissao:el('soProf').checked,notificar,cancelado:()=>cancelar});
                // Depois de comprar, reorganiza a barra na ordem do preset (maior DPS).
                let barra='';
                try{
                    const jogo=typeof unsafeWindow!=='undefined'?unsafeWindow:globalThis;
                    const AC=jogo.ArcChar||globalThis.ArcChar;
                    const cl=classeDoJogo();
                    const nv=+(AC?.get?.()?.level||runtime.motores.mapa?.nivel?.()||+el('nv').value||1);
                    const t=+(AC?.heroTier?.()||Math.min(4,Math.ceil(nv/100)));
                    // 3.44.3: o objetivo do preset vale so para este ajuste; nao sobrescreve a
                    // preferencia global "Objetivo da barra" (que fica Auto para seguir o modo ativo).
                    const r=await api.conferirBarra?.({cl,t,nv,tipo:P.objetivo,auto:true,rt:runtime,log:m=>runtime.log?.('Barra · '+m)});
                    if(r?.texto)barra=' · '+r.texto;
                }catch(e){barra=' · barra: '+e.message;}
                notificar(el('status').textContent+barra);
            }catch(e){notificar(e.message);}
            finally{ocupado=false;bloquear(false);try{mostrar();}catch(_){}runtime.log('Builds · '+el('status').textContent);}
        });
        for(const [id,n] of Object.entries(api.nomes)){
            const opt=doc.createElement('option');opt.value=id;opt.textContent=n;el('classe').appendChild(opt);
        }
        const LIMITES=[0,100,200,400,600];
        // 3.43.84: o iframe do campo pode trazer "classe=mago" (apelido do jogo), não "magico".
        // Antes o seletor caía em Sacerdotisa e o plano/preset ficava errado para o Mágico.
        const apelidoClasse=c=>({mago:'magico',ceifador:'heroifoice'}[c]||c);
        const classeDoJogo=()=>{
            try{
                const jogo=typeof unsafeWindow!=='undefined'?unsafeWindow:globalThis;
                const k=apelidoClasse(jogo.ArcChar?.activeKey?.()||'');
                if(Object.hasOwn(api.nomes,k))return k;
            }catch(_){}
            const src=apelidoClasse(doc.querySelector('#vtCampo')?.getAttribute('src')?.match(/[?&]classe=([a-z]+)/)?.[1]||'');
            return Object.hasOwn(api.nomes,src)?src:Object.keys(api.nomes)[0];
        };
        el('classe').value=classeDoJogo();
        const nivelAtual=Math.max(1,+(runtime.motores.mapa?.nivel?.()||1));
        const tierDeNv=n=>n<=100?1:n<=200?2:n<=400?3:4;
        el('tier').value=String(tierDeNv(nivelAtual));
        el('nv').value=String(Math.min(nivelAtual,LIMITES[tierDeNv(nivelAtual)]));
        el('tipo').value='farm';
        function salvarBarraPrefs(){
            return api.salvarPrefsBarra?.({objetivo:el('barra-tipo').value,auto:el('barra-auto').checked,ligar:el('barra-ligar').checked})||{};
        }
        function mostrar(){
            if(!el('alvo-build').value)el('alvo-build').value='1';
            preencherPresets();
            const cl=el('classe').value,t=+el('tier').value,tipo=el('tipo').value;
            const max=LIMITES[t]||600;
            const nv=Math.min(max,Math.max(1,Math.floor(+el('nv').value)||1));
            el('nv').max=max;el('nv').value=nv;
            const {b,rota,ate,resumo,barra,ouro}=api.resumoBuild(cl,t,nv,tipo);
            const proxima=rota[ate.length],saldo=nv-1-Object.values(resumo).reduce((a,x)=>a+x,0);
            const linha=([lv,id,r,c,g])=>'Nv '+lv+' · '+api.itens[id][0]+' R'+r+' · '+c+' pt'+(g?' · '+g+' ouro':'');
            el('impacto').textContent={
                farm:'Mestre do Up e Arcanista. Garanta Ritmo 5 antes dos outros ranks. Barra: buff primeiro, depois área e alvo único por DPS.',
                boss:'Mesmas compras do farm. Barra por dano teórico por segundo em um alvo único, supondo todos os acertos.',
                dg:'Build 2 para DG/Pescaria focada em ouro: sobe Pescador E Joalheiro primeiro, depois Delver e Arcanista. Barra com no máximo 2 habilidades de área e o restante alvo único para o chefe.',
                pesca:'Build 2 para DG/Pescaria focada em ouro: sobe Pescador E Joalheiro primeiro, depois Delver e Arcanista.',
                pvp:'Gladiador e Arcanista. Priorize controle, defesa e dano concentrado. Barra PvP primeiro, depois dano. Requer Build 3 VIP liberada.'
            }[tipo];
            el('resumo').textContent='Build '+b+' · '+(nv-1-saldo)+' / '+(nv-1)+' pontos · '+saldo+' em reserva\n'+
                Object.entries(resumo).map(([k,v])=>k+' '+v).join(' · ')+'\nOuro de maestrias · '+ouro.toLocaleString('pt-BR')+
                '\nPróxima · '+(proxima?linha(proxima):'Fim do plano');
            el('barra').textContent=barra.length?barra.map((n,i)=>(i+1)+'º '+n).join(' · '):'Aguardando a primeira técnica.';
            el('rota').textContent=rota.map(linha).join('\n');
            const rc=runtime.config,cfg=rc.builds;
            const modo=rc.modo==='rotina'?rc.rotinaAtividade:rc.modo;
            const nomePreset=rc.presetFarm==='farm'?'Farm (INT → VIT + habilidades)':rc.presetFarm==='skills'?'Só habilidades e maestrias':rc.presetFarm==='joias'?'DG + Pescaria (ouro)':rc.presetFarm==='pvp'?'PvP (VIP)':'Manual (não gasta pontos)';
            el('config').textContent='Salvo agora · modo '+(runtime.MODOS[modo]||modo)+' usa Build '+(cfg[modo]||1)+' · preset automático: '+nomePreset+
                ' · Upar B'+cfg.upar+' · Chefes globais B'+cfg.globais+' · Dungeon B'+cfg.dungeon;
        }
        const prefsBarra=api.lerPrefsBarra?.()||{objetivo:'auto',auto:true,ligar:true};
        if(el('barra-tipo'))el('barra-tipo').value=prefsBarra.objetivo||'auto';
        if(el('barra-auto'))el('barra-auto').checked=prefsBarra.auto!==false;
        if(el('barra-ligar'))el('barra-ligar').checked=prefsBarra.ligar!==false;
        for(const id of ['barra-tipo','barra-auto','barra-ligar']){const e=el(id);if(e)e.addEventListener('change',()=>{salvarBarraPrefs();mostrar();});}
        if(el('barra-conferir'))el('barra-conferir').onclick=async()=>{
            try{
                const cl=el('classe').value,t=+el('tier').value,nv=Math.min(LIMITES[t]||600,Math.max(1,Math.floor(+el('nv').value)||1));
                const objetivo=el('barra-tipo')?.value||'auto';
                salvarBarraPrefs();
                el('barra-res').textContent='Conferindo a barra de skills...';
                const r=await api.conferirBarra?.({cl,t,nv,tipo:objetivo==='auto'?undefined:objetivo,auto:!!el('barra-auto')?.checked,rt:runtime,log:m=>runtime.log?.('Barra · '+m)});
                el('barra-res').textContent=r?.texto||'Não foi possível conferir a barra (abrar o jogo com o herói ativo).';
                mostrar();
            }catch(e){el('barra-res').textContent='Erro: '+e.message;}
        };
        pag.addEventListener('change',mostrar);pag.addEventListener('keydown',e=>e.stopPropagation());mostrar();
    }

    function montar(doc, runtime) {
        if (!runtime?.core || doc.querySelector('#arc-modos')) return;
        const bot = doc.querySelector('#vtbox'), abas = bot.querySelector('.abas'), corpo = bot.querySelector('.corpo');
        const aba = doc.createElement('button'); aba.className = 'aba'; aba.dataset.p = 'modos'; aba.textContent = 'Modo'; abas.prepend(aba);
        abas.style.flexWrap = 'wrap';
        abas.querySelectorAll('.aba').forEach(el => { el.style.flexBasis = '64px'; });
        // As abas são tratadas pelo listener delegado do painel principal.
        const pagina = doc.createElement('div'); pagina.id = 'arc-modos'; pagina.className = 'pag'; pagina.dataset.p = 'modos';
        pagina.innerHTML = `<div class="sec">O que o bot vai fazer?</div>
          <label class="lin">Função <select id="arc-modo-escolha"></select></label>
          <p id="arc-modo-descricao"></p>
          <label class="lin" id="arc-min-srv-op"><span>Trocar servidor após varrer a região (solo)</span><input type="checkbox" id="arc-min-srv"></label>
          <label class="lin" id="arc-reparo-op"><span>Consertar picareta quebrada com Osric (sem limite de ouro)</span><input type="checkbox" id="arc-reparo"></label>
          <label class="lin" id="arc-min-op"><span>Comprar a primeira picareta de ferro (5.000 de ouro)</span><input type="checkbox" id="arc-min-ferro"></label>
          <div id="arc-min-nivel-op">
            <label class="lin">Minério · nível máximo <select id="arc-min-nivel"></select></label>
            <p>Automático acompanha o nível da profissão. Um limite fixo seleciona jazidas até esse nível, respeitando o nível real de mineração.</p>
          </div>
          <div id="arc-farm-op">
            <label class="lin">Preset de pontos automáticos<select id="arc-farm-plano" style="max-width:70%"></select></label>
            <p id="arc-farm-aviso"></p>
            <div id="arc-chefesxp-baixa-vida-op">
              <label class="lin"><span>Entrar em T3/Evento com HP < 80% (mesmo sem favorito)</span><input type="checkbox" id="arc-chefesxp-baixa-vida"></label>
              <p id="arc-chefesxp-baixa-vida-resultado"></p>
            </div>
            <div id="arc-chefesxp-janela-op">
              <div class="sec">Horário dos chefes (Brasília)</div>
              <p>Faixas gerais: usadas quando não há horário por nome de chefe abaixo. Nelas o bot procura os favoritos; fora delas, só farm, sem abrir a lista. Pode haver várias faixas por dia; todas vazias = chefes o dia todo. Aceita virar a meia-noite (22:00 às 02:00). Digite no formato HH:MM — “2” vira 02:00 e “5:30” vira 05:30.</p>
              <div id="arc-chefesxp-faixas"></div>
              <button class="bt sec" id="arc-chefesxp-add-faixa" type="button">Adicionar faixa</button>
              <div class="sec">Horário por nome do chefe</div>
              <p>Se houver qualquer chefe aqui, <b>só os assinalados</b> são procurados, cada um dentro das suas faixas: na faixa de um chefe, o bot entra só nos chefes assinalados que estiverem na hora; fora de todas as faixas, só farma sem abrir a lista (as faixas gerais acima não são usadas). Chefes favoritos não listados ficam de fora. Para mais de uma faixa do mesmo chefe, adicione uma linha para cada uma.</p>
              <div id="arc-chefesxp-boss-lista"></div>
              <button class="bt sec" id="arc-chefesxp-add-boss" type="button">Adicionar horário por chefe</button>
              <datalist id="arc-chefesxp-boss-nomes"></datalist>
              <input type="hidden" id="arc-chefesxp-faixas-json" value="[]">
              <input type="hidden" id="arc-chefesxp-boss-json" value="[]">
            </div>
          </div>
          <div id="arc-campo-op">
            <label class="lin">Mapa de caça <select id="arc-campo-modo"></select></label>
            <label class="lin" id="arc-campo-fixo-linha">Mapa fixo <select id="arc-campo-fixo" style="max-width:210px"></select></label>
            <p id="arc-campo-aviso"></p>
            <details><summary>Grupo e combate em campo</summary>
            <label class="lin"><span>Gerenciar grupo no campo</span><input type="checkbox" id="arc-up-grupo"></label>
            <label class="lin"><span>PT fixa · Caio, VIRUS, 3nvull e Unm4ker</span><input type="checkbox" id="arc-up-ptFixa"></label>
            <label class="lin"><span>Convidar jogadores do campo se estiver solo</span><input type="checkbox" id="arc-up-criarGrupo"></label>
            <label class="lin"><span>Comparar servidores e trocar se compensar</span><input type="checkbox" id="arc-up-trocarServidor"></label>
            <label class="lin"><span>Modo Combate automático no Nv 50+ (risco de PvP)</span><input type="checkbox" id="arc-up-combateCampo"></label>
            <p>PT fixa é exclusiva para Caio, VIRUS, 3nvull e Unm4ker: não entra em grupos comuns. No automático, usa o melhor mapa liberado pelo menor nível presente; no fixo, aguarda o nível necessário dos integrantes. O líder remove terceiros após 30 s offline, convoca após 15 s de divergência de mapa e renova o anúncio nativo a cada 10 min enquanto houver vaga. Integrantes fixos nunca são removidos. Em outros personagens, a opção não altera o comportamento.</p>
            <p>Duas quedas em 5 min suspendem o Combate por 30 min. Desmarcar a automação deixa o controle do PvP com você.</p>
            </details>
          </div>
          <div id="arc-modo-dungeon">
            <label class="lin">Dungeon <select id="arc-modo-dg"></select></label>
            <label><input type="checkbox" id="arc-modo-reliquia"> Parar com os materiais da relíquia</label>
            <div id="arc-dg-modelos">
              <label><input type="checkbox" id="arc-dg-usar"> Seguir a rota gravada quando houver</label>
              <p id="arc-dg-modelo"></p>
              <div style="display:flex;gap:4px;flex-wrap:wrap">
                <button class="bt" id="arc-dg-exportar">Exportar modelo</button>
                <button class="bt" id="arc-dg-importar">Importar modelo</button>
                <button class="bt" id="arc-dg-apagar">Apagar e remapear</button>
              </div>
              <input type="file" id="arc-dg-arquivo" accept=".json,application/json" hidden>
              <div class="sec">Como mapear</div>
              <p>1. Fora da Dungeon, clique em Mapear esta Dungeon. O jogo recarrega com o painel de gravação.<br>
                 2. Entre na Dungeon. A gravação começa sozinha (● Gravando). Faça a partida inteira, até os 100% e o baú.<br>
                 3. Saia da Dungeon e clique em Salvar como modelo da Dungeon, depois em Voltar ao bot.<br>
                 Grave uma partida só. Entrar de novo junta as duas rotas; use Nova gravação para recomeçar.</p>
              <div class="sec">Ajuda ao mapear (gravação manual)</div>
              <label><input type="checkbox" id="arc-aj-pocoes"> Poções (sobrevivência)</label>
              <label><input type="checkbox" id="arc-aj-skills"> Skills e buffs com inimigo perto</label>
              <label><input type="checkbox" id="arc-aj-auto"> Automático do jogo nas lutas</label>
              <p>Valem enquanto você grava a partida em Mapear esta Dungeon. Usam os limites e teclas de Ajustes.</p>
            </div>
          </div>
          <div id="arc-modo-mapa">
            <input id="arc-modo-alvo" type="hidden" value="fixo">
            <input id="arc-modo-offset" type="hidden" value="0">
            <label class="lin" id="arc-modo-fixo-linha">Mapa <select id="arc-modo-fixo" style="max-width:210px"></select></label>
            <p id="arc-modo-alvo-atual"></p>
          </div>
          <label class="lin">Build usada por este modo <select id="arc-modo-build"><option value="1">Build 1</option><option value="2">Build 2</option><option value="3">Build 3 (VIP)</option></select></label>
          <p id="arc-modo-build-atual"></p>
          <div id="arc-rotina-controles">
          <div class="sec">Rotina</div>
          <label class="lin">Chefes de mapa/dia (0 = ilimitado) <input id="arc-modo-limite" type="number" min="0" max="9999" style="width:70px"></label>
          <p id="arc-modo-diario"></p>
          <label><input type="checkbox" id="arc-agenda-ativa"> Usar agenda automática</label>
          <label class="lin">Dentro da janela <select id="arc-agenda-modo" class="arc-agenda-modo"></select></label>
          <label class="lin">Início <input id="arc-agenda-inicio" type="time"> Fim <input id="arc-agenda-fim" type="time"></label>
          <label class="lin">Fora da janela <select id="arc-agenda-fora" class="arc-agenda-modo"></select></label>
          <p id="arc-agenda-resumo"></p>
          </div>
          <p id="arc-modo-instrucao">Trocar o modo pausa o bot e recarrega o jogo. Depois use LIGADO ou F8.</p>
          <button class="bt" id="arc-modo-aplicar">Aplicar modo e recarregar</button>
          <button class="bt" id="arc-modo-encerrar">Encerrar sessão e salvar relatório</button>
          <p id="arc-modo-mensagem" role="status"></p>
          <div class="sec">Modo em execução</div><p id="arc-modo-atual"></p>
          <p>Verificação de poções a cada 50 ms. Poções (por tipo), skills e buffs com intervalo variável de 0,7 a 1,2 s. No farm de Upar e Chefes + Upar, só o Automático do jogo (F) usa skills e poções. Respeita estoque e recargas.</p>`;
        corpo.prepend(pagina);
        montarBuilds(doc,bot,abas,corpo,runtime);
        abas.querySelectorAll('.aba').forEach(el=>{el.style.flexBasis='64px';});
        const $ = id => pagina.querySelector('#' + id);
        function opcao(select, value, text, disabled = false) {
            const el = doc.createElement('option'); el.value = value; el.textContent = text; el.disabled = disabled; select.appendChild(el);
        }
        for (const [id, nome] of Object.entries(runtime.MODOS)) {
            if (id === 'pocoes') continue;
            opcao($('arc-modo-escolha'), id, nome);
            if (!['rotina', 'pocoes', 'sobrevivencia'].includes(id)) pagina.querySelectorAll('.arc-agenda-modo').forEach(select => opcao(select, id, nome));
        }
        opcao($('arc-min-nivel'), '0', 'Automático');
        for (let nv = 1; nv <= 100; nv++) opcao($('arc-min-nivel'), String(nv), 'Nv ' + nv);
        // 3.30.3: a gravação de Dungeon fica só em Modo → Dungeon → Mapear esta Dungeon.
        opcao($('arc-modo-escolha'), 'gravacao', 'Gravação de rotina');
        // A lista vem do jogo e pode chegar depois do painel: redesenha quando muda, sem perder a escolha.
        let assinaturaDgs = '';
        function preencherDgs() {
            const lista = runtime.motores.dungeon?.dungeons || [];
            const assinatura = JSON.stringify(lista);
            if (assinatura === assinaturaDgs) return;
            assinaturaDgs = assinatura;
            const sel = $('arc-modo-dg'), atual = sel.value || runtime.config.dungeon;
            sel.innerHTML = '';
            for (const dg of lista) opcao(sel, dg.id, dg.nome);
            // 3.38.0: a Dungeon salva continua escolhida mesmo antes de a lista do jogo chegar. Antes o select caía na
            // primeira opção, o painel via uma mudança e Aplicar trocava a Dungeon escolhida.
            if (atual && ![...(sel.options || sel.children || [])].some(o => o.value === atual)) opcao(sel, atual, atual);
            if ([...(sel.options || sel.children || [])].some(o => o.value === atual)) sel.value = atual;
            if (dgsMontadas) desenharModelo();
        }
        let dgsMontadas = false;
        preencherDgs();
        dgsMontadas = true;
        const mapas = runtime.motores.mapa?.mapas || [];
        for (const m of mapas) opcao($('arc-modo-fixo'), m[0], m[1] + ' · Nv ' + m[2]);
        // ---------- Modelos de Dungeon: rota gravada, importar, exportar, apagar e remapear ----------
        const armazemDg = runtime.motores.dungeon?.modelos || null;
        const MOD = runtime.motores.dungeon?.MOD || globalThis.ARCDungeonModelo || null;
        const paginaJogo = typeof unsafeWindow !== 'undefined' ? unsafeWindow : globalThis;
        function desenharModelo(msg) {
            const caixa = $('arc-dg-modelos');
            if (!caixa) return;
            if (!armazemDg || !MOD) { caixa.hidden = true; return; }
            const m = armazemDg.obter($('arc-modo-dg').value);
            $('arc-dg-usar').checked = armazemDg.usar();
            $('arc-dg-exportar').disabled = !m;
            $('arc-dg-apagar').textContent = m?.origem === 'local' ? 'Apagar e remapear' : 'Mapear esta Dungeon';
            $('arc-dg-modelo').textContent = msg || (m
                ? `Rota gravada · ${m.passos.length} passos · ${m.origem === 'embutido' ? 'compartilhada no script' : 'gravada ou importada aqui'}` +
                  (m.criadoEm ? ' · ' + new Date(m.criadoEm).toLocaleDateString('pt-BR') : '')
                : 'Sem rota gravada. O bot usa o modo automático. Use Mapear esta Dungeon para gravar uma partida manual.');
        }
        // Mesma preferência do painel do Aprendizado (vtAjudaV1), tudo ligado por padrão.
        const AJUDA = 'vtAjudaV1';
        const lerAjuda = () => { let v = {}; try { v = JSON.parse(localStorage.getItem(AJUDA) || '{}') || {}; } catch (_) {} return { pocoes: v.pocoes !== false, skills: v.skills !== false, auto: v.auto !== false }; };
        if ($('arc-aj-pocoes')) {
            const aj = lerAjuda();
            $('arc-aj-pocoes').checked = aj.pocoes; $('arc-aj-skills').checked = aj.skills; $('arc-aj-auto').checked = aj.auto;
            for (const id of ['arc-aj-pocoes', 'arc-aj-skills', 'arc-aj-auto']) $(id).addEventListener('change', () => {
                try { localStorage.setItem(AJUDA, JSON.stringify({ pocoes: $('arc-aj-pocoes').checked, skills: $('arc-aj-skills').checked, auto: $('arc-aj-auto').checked })); } catch (_) {}
            });
        }
        if (armazemDg && MOD) {
            $('arc-dg-usar').addEventListener('change', () => { armazemDg.definirUso($('arc-dg-usar').checked); desenharModelo(); });
            $('arc-dg-exportar').addEventListener('click', () => {
                const m = armazemDg.obter($('arc-modo-dg').value);
                if (!m) return;
                const blob = new Blob([MOD.exportar(m)], { type: 'application/json' });
                const a = doc.createElement('a');
                a.href = URL.createObjectURL(blob); a.download = 'ARC-DG-modelo-' + m.chave + '.json';
                doc.body.appendChild(a); VTAHK.clique(a); a.remove();
                setTimeout(() => URL.revokeObjectURL(a.href), 30000);
            });
            $('arc-dg-importar').addEventListener('click', () => VTAHK.clique($('arc-dg-arquivo')));
            $('arc-dg-arquivo').addEventListener('change', async () => {
                const arquivo = $('arc-dg-arquivo').files?.[0];
                $('arc-dg-arquivo').value = '';
                if (!arquivo) return;
                try {
                    const m = MOD.importar(await arquivo.text(), { lista: paginaJogo.ARC_DUNGEON?.lista || {} });
                    const antigo = armazemDg.obter(m.chave);
                    if (antigo?.origem === 'local' && !confirm('Substituir a rota gravada de ' + antigo.nome + '?')) return;
                    armazemDg.salvar(m);
                    if (![...$('arc-modo-dg').options].some(o => o.value === m.chave)) opcao($('arc-modo-dg'), m.chave, m.nome + ' · rota gravada');
                    $('arc-modo-dg').value = m.chave;
                    desenharModelo(`Importado: ${m.nome} · ${m.passos.length} passos. Use Aplicar modo e recarregar.`);
                } catch (e) { desenharModelo('Importação recusada: ' + e.message); }
            });
            $('arc-dg-apagar').addEventListener('click', () => {
                const chave = $('arc-modo-dg').value, m = armazemDg.obter(chave);
                const texto = m?.origem === 'local'
                    ? `Apagar a rota gravada de ${m.nome} e abrir o Aprendizado para mapear de novo?`
                    : 'Abrir o Aprendizado para mapear esta Dungeon? Entre nela e jogue a partida inteira manualmente.';
                if (!confirm(texto)) return;
                if (m?.origem === 'local') armazemDg.apagar(chave);
                runtime.pausar();
                runtime.encerrarAuditoria?.();
                sessionStorage.setItem('vtAprendizadoAtivo', '1');
                // Gravação nova, guardada fora da aba: trocar ou recarregar a aba não perde o mapeamento.
                try { localStorage.setItem('vtDgMapeandoV1', '1'); localStorage.removeItem('vtLearnDadosV1'); } catch (_) {}
                location.reload();
            });
        }
        opcao($('arc-campo-modo'),'automatico','Automático · lógica de progressão');
        opcao($('arc-campo-modo'),'fixo','Mapa fixo');
        for (const m of mapas) opcao($('arc-campo-fixo'),m[0],m[1]+' · Nv '+m[2]);
        const cfg = runtime.config;
        const campos = Object.fromEntries(['upar','chefesXP'].map(m => [m,{modo:'automatico',mapa:'',...cfg.campos?.[m]}]));
        let campoEditado = null;
        function guardarCampo() {
            if (campoEditado) campos[campoEditado] = {modo:$('arc-campo-modo').value,mapa:$('arc-campo-fixo').value};
        }
        function mostrarCampo(modo) {
            guardarCampo(); campoEditado = ['upar','chefesXP'].includes(modo) ? modo : null;
            if (campoEditado) {
                $('arc-campo-modo').value = campos[modo].modo;
                $('arc-campo-fixo').value = campos[modo].mapa || mapas[0]?.[0] || '';
            }
            const fixo = $('arc-campo-modo').value === 'fixo';
            $('arc-campo-fixo-linha').hidden = !fixo;
            $('arc-campo-aviso').textContent = fixo
                ? 'Mantém este mapa após subir de nível e voltar dos chefes. Tem prioridade sobre o Follow; respeita nível, desbloqueios e a PT fixa.'
                : 'Usa a progressão atual do Upar, incluindo o menor nível da PT fixa quando essa opção está ativa.';
        }
        $('arc-modo-escolha').value = cfg.modo;
        $('arc-modo-dg').value = cfg.dungeon;
        $('arc-modo-reliquia').checked = cfg.pararReliquia;
        $('arc-modo-alvo').value = 'fixo';
        $('arc-modo-fixo').value = cfg.mapa || mapas[0]?.[0] || '';
        $('arc-modo-offset').value = cfg.anteriores;
        $('arc-modo-limite').value = cfg.limiteMapa;
        $('arc-agenda-ativa').checked = cfg.agendaAtiva;
        $('arc-agenda-inicio').value = cfg.agendaInicio;
        $('arc-agenda-fim').value = cfg.agendaFim;
        $('arc-agenda-modo').value = cfg.agendaModo;
        $('arc-agenda-fora').value = cfg.agendaFora;
        function preencherPontos(){
            const b=+$('arc-modo-build').value,sel=$('arc-farm-plano');
            sel.innerHTML='';
            const diferente = $('arc-modo-escolha').value === 'chefesXP' && cfg.builds.upar !== b;
            sel.disabled = diferente;
            opcao(sel,'manual','Manual · o bot não gasta pontos');
            if(b===1){
                opcao(sel,'skills','Build 1 · só habilidades e maestrias (sem atributos)');
                opcao(sel,'farm','Build 1 · Farm/Upar: INT → VIT + habilidades');
            }else if(b===2)opcao(sel,'joias','Build 2 · DG + Pescaria (ouro) · habilidades e maestrias');
            else if(b===3)opcao(sel,'pvp','Build 3 · PvP (VIP) · habilidades e maestrias');
            sel.value=cfg.builds.upar===b?cfg.presetFarm:'manual';
            if(!sel.value)sel.value='manual';
            $('arc-farm-aviso').textContent=diferente
                ? 'Pontos suspensos. Escolha a mesma build do Upar (Build '+cfg.builds.upar+') ou salve a build e o preset na aba Builds.'
                : 'O bot compra sozinho os próximos ranks deste preset (não reseta a árvore) e organiza a barra no maior DPS. Manual só para de gastar pontos. '+
                    (b===1?'Farm com atributos aplica INT até 3,00× ou 95, depois VIT. Só habilidades não mexe em atributos.':'Não mexe em atributos; maestrias usam ouro.');
        }
        $('arc-min-srv').checked = cfg.alternarMina !== false;
        $('arc-reparo').checked = !!cfg.consertarPicareta;
        $('arc-min-ferro').checked = !!cfg.comprarFerro;
        $('arc-min-nivel').value = String(cfg.nivelMaxMinerio || 0);
        $('arc-up-grupo').checked = !!cfg.grupo;
        $('arc-up-ptFixa').checked = !!cfg.ptFixa;
        $('arc-up-criarGrupo').checked = !!cfg.criarGrupo;
        $('arc-up-trocarServidor').checked = !!cfg.trocarServidor;
        $('arc-up-combateCampo').checked = !!cfg.combateCampo;
        $('arc-chefesxp-baixa-vida').checked = !!runtime.core?.cfg?.entrarBaixaVida;
        // 3.43.36: várias faixas de horário para os chefes e horário próprio por nome de chefe.
        const horaOk = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(v || '');
        // 3.43.38: aceita "2", "02", "2:3", "0230", "2h30" etc. e devolve "HH:MM". Evita o campo de
        // hora nativo ficar em "02:--" (valor vazio) quando a pessoa digita só a hora sem os minutos.
        const horaTexto = v => {
            let s = String(v || '').trim().toLowerCase().replace(/\s+/g, '');
            if (!s) return '';
            s = s.replace('h', ':').replace('.', ':');
            if (/^\d{1,2}$/.test(s)) { const h = +s; return h >= 0 && h <= 23 ? String(h).padStart(2, '0') + ':00' : ''; }
            if (/^\d{3,4}$/.test(s)) {
                const h = +s.slice(0, -2), m = +s.slice(-2);
                return h <= 23 && m <= 59 ? String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') : '';
            }
            const mm = s.match(/^(\d{1,2}):(\d{1,2})$/);
            if (!mm) return '';
            const h = +mm[1], m = +mm[2];
            return h <= 23 && m <= 59 ? String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') : '';
        };
        const normalNome = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/★/g, '').replace(/\s+/g, ' ').trim();
        let faixasChefe = [];
        if (Array.isArray(cfg.chefesFaixas) && cfg.chefesFaixas.length) faixasChefe = cfg.chefesFaixas.map(f => ({ inicio: f.inicio, fim: f.fim }));
        else if (cfg.chefesInicio && cfg.chefesFim) faixasChefe = [{ inicio: cfg.chefesInicio, fim: cfg.chefesFim }];
        let bossChefe = [];
        for (const b of (Array.isArray(cfg.chefesPorBoss) ? cfg.chefesPorBoss : []))
            for (const f of (b.faixas || [])) bossChefe.push({ nome: b.nome, inicio: f.inicio, fim: f.fim });
        function atualizarHiddenChefe() {
            const faixas = faixasChefe.map(f => ({ inicio: (f.inicio || '').trim(), fim: (f.fim || '').trim() }))
                .filter(f => f.inicio || f.fim);
            const bosses = bossChefe.map(b => ({ nome: (b.nome || '').trim(), inicio: (b.inicio || '').trim(), fim: (b.fim || '').trim() }))
                .filter(b => b.nome || b.inicio || b.fim);
            const ef = $('arc-chefesxp-faixas-json'), eb = $('arc-chefesxp-boss-json');
            if (ef) ef.value = JSON.stringify(faixas);
            if (eb) eb.value = JSON.stringify(bosses);
        }
        function sincronizarFaixasDoDom() {
            const box = $('arc-chefesxp-faixas'); if (!box) return;
            const linhas = [...box.querySelectorAll('.arc-chefesxp-faixa')];
            if (!linhas.length) return;
            faixasChefe = linhas.map(l => ({
                inicio: l.querySelector('.arc-chefesxp-ini')?.value || '',
                fim: l.querySelector('.arc-chefesxp-fim')?.value || '',
            }));
        }
        function sincronizarBossDoDom() {
            const box = $('arc-chefesxp-boss-lista'); if (!box) return;
            const linhas = [...box.querySelectorAll('.arc-chefesxp-boss')];
            if (!linhas.length) return;
            bossChefe = linhas.map(l => ({
                nome: l.querySelector('.arc-chefesxp-boss-nome')?.value || '',
                inicio: l.querySelector('.arc-chefesxp-boss-ini')?.value || '',
                fim: l.querySelector('.arc-chefesxp-boss-fim')?.value || '',
            }));
        }
        function desenharFaixasChefe() {
            const box = $('arc-chefesxp-faixas'); if (!box) return;
            box.innerHTML = '';
            const linhas = faixasChefe.length ? faixasChefe : [{ inicio: '', fim: '' }];
            linhas.forEach((f, i) => {
                const row = doc.createElement('div'); row.className = 'lin arc-chefesxp-faixa';
                const campoHora = (cls, valor) => {
                    const inp = doc.createElement('input'); inp.type = 'text'; inp.className = cls; inp.placeholder = 'HH:MM';
                    inp.maxLength = 5; inp.setAttribute?.('inputmode', 'numeric'); inp.style.width = '64px'; inp.value = valor || '';
                    const normalizar = () => { const h = horaTexto(inp.value); if (h) inp.value = h; };
                    const mudar = () => { normalizar(); sincronizarFaixasDoDom(); atualizarHiddenChefe(); };
                    inp.addEventListener('change', mudar); inp.addEventListener('blur', mudar); inp.addEventListener('input', () => { sincronizarFaixasDoDom(); atualizarHiddenChefe(); });
                    return inp;
                };
                const ini = campoHora('arc-chefesxp-ini', f.inicio);
                const ate = doc.createElement('span'); ate.textContent = 'às';
                const fim = campoHora('arc-chefesxp-fim', f.fim);
                const rem = doc.createElement('button'); rem.type = 'button'; rem.className = 'bt sec arc-chefesxp-remover'; rem.textContent = '✕';
                rem.addEventListener('click', () => { sincronizarFaixasDoDom(); faixasChefe.splice(i, 1); desenharFaixasChefe(); });
                row.appendChild(ini); row.appendChild(ate); row.appendChild(fim); row.appendChild(rem); box.appendChild(row);
            });
            atualizarHiddenChefe();
        }
        function desenharBossChefe() {
            const box = $('arc-chefesxp-boss-lista'); if (!box) return;
            box.innerHTML = '';
            bossChefe.forEach((b, i) => {
                const row = doc.createElement('div'); row.className = 'lin arc-chefesxp-boss';
                const nome = doc.createElement('input'); nome.type = 'text'; nome.className = 'arc-chefesxp-boss-nome';
                nome.placeholder = 'Nome do chefe'; nome.setAttribute?.('list', 'arc-chefesxp-boss-nomes'); nome.value = b.nome || '';
                const mudar = () => { sincronizarBossDoDom(); atualizarHiddenChefe(); };
                nome.addEventListener('change', mudar); nome.addEventListener('input', mudar);
                const campoHora = (cls, valor) => {
                    const inp = doc.createElement('input'); inp.type = 'text'; inp.className = cls; inp.placeholder = 'HH:MM';
                    inp.maxLength = 5; inp.setAttribute?.('inputmode', 'numeric'); inp.style.width = '64px'; inp.value = valor || '';
                    const normalizar = () => { const h = horaTexto(inp.value); if (h) inp.value = h; };
                    inp.addEventListener('change', () => { normalizar(); sincronizarBossDoDom(); atualizarHiddenChefe(); });
                    inp.addEventListener('blur', () => { normalizar(); sincronizarBossDoDom(); atualizarHiddenChefe(); });
                    inp.addEventListener('input', mudar);
                    return inp;
                };
                const ini = campoHora('arc-chefesxp-boss-ini', b.inicio);
                const ate = doc.createElement('span'); ate.textContent = 'às';
                const fim = campoHora('arc-chefesxp-boss-fim', b.fim);
                const rem = doc.createElement('button'); rem.type = 'button'; rem.className = 'bt sec arc-chefesxp-boss-remover'; rem.textContent = '✕';
                rem.addEventListener('click', () => { sincronizarBossDoDom(); bossChefe.splice(i, 1); desenharBossChefe(); });
                row.appendChild(nome); row.appendChild(ini); row.appendChild(ate); row.appendChild(fim); row.appendChild(rem); box.appendChild(row);
            });
            atualizarHiddenChefe();
        }
        function coletarFaixasChefe() {
            sincronizarFaixasDoDom();
            const out = [];
            for (const f of faixasChefe) {
                const brutoIni = (f.inicio || '').trim(), brutoFim = (f.fim || '').trim();
                if (!brutoIni && !brutoFim) continue;
                const inicio = horaTexto(brutoIni), fim = horaTexto(brutoFim);
                if (!horaOk(inicio) || !horaOk(fim)) throw new Error('Preencha início e fim de cada faixa de horário dos chefes no formato HH:MM (ex.: 02:00 às 05:00), ou apague a linha vazia.');
                out.push({ inicio, fim });
            }
            return out;
        }
        function coletarBossChefe() {
            sincronizarBossDoDom();
            const out = [], pos = new Map();
            for (const r of bossChefe) {
                const nome = (r.nome || '').trim(), brutoIni = (r.inicio || '').trim(), brutoFim = (r.fim || '').trim();
                if (!nome && !brutoIni && !brutoFim) continue;
                if (!nome) throw new Error('Diga o nome do chefe no horário por chefe (ou apague a linha vazia).');
                const inicio = horaTexto(brutoIni), fim = horaTexto(brutoFim);
                if (!horaOk(inicio) || !horaOk(fim)) throw new Error('Preencha início e fim do horário de ' + nome + ' no formato HH:MM (ex.: 20:00 às 21:00).');
                const chave = normalNome(nome);
                if (pos.has(chave)) {
                    const alvo = out[pos.get(chave)];
                    if (!alvo.faixas.some(x => x.inicio === inicio && x.fim === fim)) alvo.faixas.push({ inicio, fim });
                } else { pos.set(chave, out.length); out.push({ nome, faixas: [{ inicio, fim }] }); }
            }
            return out;
        }
        function atualizarNomesChefes() {
            const dl = $('arc-chefesxp-boss-nomes'); if (!dl || typeof doc.querySelectorAll !== 'function') return;
            const nomes = new Set();
            for (const el of doc.querySelectorAll('#wbRows .wb-name, #wbRows .wb-nome, #wbRows [data-boss-name]')) {
                const t = (el.innerText || el.textContent || '').replace(/★/g, '').trim();
                if (t) nomes.add(t);
            }
            if (!nomes.size || (dl.children && dl.children.length === nomes.size)) return;
            dl.innerHTML = '';
            for (const n of nomes) { const o = doc.createElement('option'); o.value = n; dl.appendChild(o); }
        }
        $('arc-chefesxp-add-faixa')?.addEventListener('click', () => {
            sincronizarFaixasDoDom(); faixasChefe.push({ inicio: '', fim: '' }); desenharFaixasChefe();
        });
        $('arc-chefesxp-add-boss')?.addEventListener('click', () => {
            sincronizarBossDoDom(); bossChefe.push({ nome: '', inicio: '', fim: '' }); desenharBossChefe();
        });
        desenharFaixasChefe();
        desenharBossChefe();

        const descricoes = {
            mineracao: 'Menu → Profissões → Minas Profundas. Varre as regiões compatíveis do 1º andar. Confere nível, XP e durabilidade. Conserto opcional com Osric e troca de servidor após examinar a região.',
            pepita: 'Minera para ganhar pepitas de ouro (8, 11, 14 ou 25 mil cada). Fica na entrada da mina, perto do Osric, minerando só o Ferro Nv 1 da tela: é a jazida mais rápida, e cada jazida terminada é uma chance de pepita. Quando o Ferro da tela acaba, troca de servidor e recomeça, em loop. Conta as pepitas do dia pelo ouro que entra na carteira, prioriza a pepita que nasce no chão e desliga o bot ao completar as 10 pepitas do dia (limite do jogo), com aviso no celular. Sem ouro para consertar a picareta, pesca se houver mais de 100 minhocas e volta a minerar quando elas acabam; sem minhocas, ou ainda sem ouro depois, desliga e avisa no celular. A contagem volta a zero à meia-noite de Brasília. Mesmas opções de conserto, servidor e nível da Mineração.',
            chefesMineracao: 'Memoriza o horário de cada favorito e interrompe a mineração 10 s antes do próximo. Varre a mina até 185,116. Só troca de servidor se faltar mais de 1 minuto para o próximo favorito. Eventos aleatórios e horários desconhecidos recebem nova consulta. Uma falha suspende somente a mineração e continua buscando chefes; a mineração tenta de novo após 10 min. Usa a mesma build nas duas atividades e não distribui pontos.',
            chefesDungeon: 'Confere os chefes favoritos. Se algum estiver vivo ou nascer em até 3 min, espera e entra. Se não, faz uma Dungeon inteira da lista abaixo e, ao sair, confere os favoritos de novo. Sem chaves, fica só nos chefes globais até o dia seguinte. A build vale para chefes e Dungeon.',
            chefesPesca: 'Prioriza os favoritos. Pesca nas folgas com a build deste modo e para 10 s antes do próximo chefe. Ao acabar a isca, segue só nos chefes. Início e fim pelo ntfy se os avisos estiverem ligados.',
            chefesXP: 'Prioriza os chefes globais favoritos dentro das faixas de horário escolhidas (e do horário por nome de chefe, se houver). Na espera, usa o mesmo motor de Upar: mapa automático ou fixo, progressão, grupo e spots. No farm, skills e poções ficam só com o Automático do jogo (F); na luta com chefe, o bot usa skills, buffs e poções. Distribui pontos pelo plano do Upar na mesma build, fora da luta com o chefe.',
            globais: 'Entra nos favoritos dos chefes globais, com o fluxo já existente.',
            sobrevivencia: 'Usa poções e, se ativados, compra no Magnus e choca ovos na Fox. Ative Tomar poções em Funções e defina os limites em Ajustes → Poções. Zero desativa o recurso. O automático do jogo continua sob seu controle.',
            upar: 'Caça e troca de mapa pelo nível. No farm, skills e poções ficam só com o Automático do jogo (F): ajuste as poções no Robô do jogo. Em chefe de mapa, o bot usa os atalhos de Ajustes. Mantém a build salva e tenta minerar jazidas visíveis de nível compatível com vida ≥ 85%.',
            evento: 'Upa no campo como no modo Upar, usando o Automático nativo. Não usa poções, skills, buffs, cartas, vendas, ovos nem distribuição de pontos pelo bot. Consulta somente a aba Evento e entra no chefe quando ele estiver com HP < 90% (89% entra; 90% não). Favoritos e T3 não têm prioridade neste modo.',
            gravacao: 'Demonstre uma rotina manual com o bot pausado. Registra posições, cliques e menus nesta aba. Marque etapas e baixe o JSON para análise.',
            aprendizado: 'Grava uma partida manual, inclusive a Tumba. Aplique antes de entrar. O bot fica inativo e o gravador começa sozinho ao detectar a Dungeon.',
            dungeon: 'Repete a dungeon até acabar as chaves ou atingir a condição de parada. Com rota gravada, refaz o trajeto da sua partida manual e luta quando houver monstros; sem ela, usa o modo automático.',
            mapa: 'Repete o chefe do mapa escolhido. Usa o combate e as poções compartilhados.',
            pesca: 'Para a Caçada, vai à Enseada, lança, fisga, deixa a agulha passar uma vez pela faixa verde e puxa na segunda passagem. Para sem minhocas ou com mochila cheia.',
            rotina: 'Mistura atividades pela agenda. Só esta categoria troca automaticamente; a build segue a atividade em execução.',
        };
        function atualizarEscolha() {
            const modo = $('arc-modo-escolha').value;
            $('arc-farm-op').hidden = !['upar','chefesXP'].includes(modo);
            $('arc-chefesxp-baixa-vida-op').hidden = modo !== 'chefesXP';
            $('arc-chefesxp-janela-op').hidden = modo !== 'chefesXP';
            if (modo === 'chefesXP') atualizarNomesChefes();
            $('arc-campo-op').hidden = !['upar','chefesXP'].includes(modo);
            mostrarCampo(modo);
            $('arc-reparo-op').hidden = $('arc-min-srv-op').hidden = !['mineracao', 'pepita', 'chefesMineracao'].includes(modo);
            $('arc-min-op').hidden = !['mineracao', 'pepita', 'chefesMineracao'].includes(modo);
            $('arc-min-nivel-op').hidden = !['mineracao', 'pepita', 'chefesMineracao', 'upar', 'chefesXP', 'rotina'].includes(modo);
            $('arc-modo-dungeon').hidden = !['dungeon', 'chefesDungeon'].includes(modo); $('arc-modo-mapa').hidden = modo !== 'mapa';
            $('arc-modo-build').value = String(cfg.builds[modo] || 1);
            if(['upar','chefesXP'].includes(modo))preencherPontos();
            const aprender = modo === 'aprendizado' || modo === 'gravacao';
            $('arc-modo-build').disabled = aprender || modo === 'rotina' || modo === 'sobrevivencia';
            $('arc-modo-instrucao').textContent = aprender
                ? 'Ao terminar, use Finalizar e baixar JSON antes de fechar a aba.'
                : 'Trocar o modo pausa o bot e recarrega o jogo. Depois use LIGADO ou F8.';
            $('arc-modo-encerrar').hidden = aprender;
            $('arc-rotina-controles').hidden = modo !== 'rotina';
            $('arc-modo-descricao').textContent = descricoes[modo];
            $('arc-modo-fixo-linha').hidden = false;
            // 3.43.60: deixa visivel quando a Funcao escolhida ainda e so uma previa (nao foi aplicada).
            // Antes dava para ver "Chefes + Mineracao" na lista e "Chefes + Upar" na barra lateral sem aviso.
            const pendente = modo !== cfg.modo;
            const bt = $('arc-modo-aplicar'), msg = $('arc-modo-mensagem');
            if (bt && bt.style) bt.style.outline = pendente ? '2px solid #e0a84a' : '';
            if (msg) msg.textContent = pendente
                ? 'Selecionado: ' + (runtime.MODOS[modo] || modo) + '. Ainda é só uma prévia — clique em Aplicar modo e recarregar para ativar.'
                : (String(msg.textContent || '').startsWith('Selecionado:') ? '' : msg.textContent);
        }
        pagina.addEventListener('change', e => { if (e.target.id === 'arc-modo-escolha') atualizarEscolha();
            if (e.target.id === 'arc-modo-dg') desenharModelo();
            if(e.target.id==='arc-campo-modo'||e.target.id==='arc-campo-fixo'){guardarCampo();mostrarCampo($('arc-modo-escolha').value);}
            if(e.target.id==='arc-up-ptFixa'&&e.target.checked)$('arc-up-grupo').checked=true;
            if(e.target.id==='arc-up-grupo'&&!e.target.checked)$('arc-up-ptFixa').checked=false;
            if(e.target.id==='arc-modo-build'&&['upar','chefesXP'].includes($('arc-modo-escolha').value))preencherPontos(); });
        $('arc-farm-plano').addEventListener('change', () => {
            const aviso = $('arc-modo-mensagem');
            if ($('arc-farm-plano').value !== 'manual') {
                aviso.textContent = 'Aplique o modo para ativar o plano escolhido.';
                return;
            }
            try {
                runtime.ativarPontosManuais();
                aviso.textContent = 'Manual salvo. Distribuição de atributos, habilidades e maestrias desligada.';
            } catch (e) {
                aviso.textContent = 'Manual ativo nesta aba. Não foi possível salvar. ' + e.message;
            }
        });
        // Digitar no painel não pode enviar atalhos para o jogo.
        pagina.addEventListener('keydown', e => e.stopPropagation());
        $('arc-modo-aplicar').addEventListener('click', () => {
            try {
                const escolha = $('arc-modo-escolha').value;
                if (escolha === 'aprendizado' || escolha === 'gravacao') {
                    runtime.pausar();
                    runtime.encerrarAuditoria?.();
                    sessionStorage.setItem('vtAprendizadoAtivo', escolha === 'gravacao' ? 'rotina' : '1');
                    location.reload();
                    return;
                }
                guardarCampo();
                const modo = $('arc-modo-escolha').value;
                const fixo = $('arc-modo-alvo').value === 'fixo';
                const mapa = modo === 'mapa' ? (fixo ? $('arc-modo-fixo').value : '') : cfg.mapa;
                const nivel = runtime.motores.mapa?.nivel() || 0;
                if ($('arc-modo-escolha').value === 'mapa' && mapa && !mapas.some(m => m[0] === mapa && m[2] <= nivel)) throw new Error('Esse mapa exige um nível maior.');
                if (campos[modo]?.modo === 'fixo' && !mapas.some(m => m[0] === campos[modo].mapa && m[2] <= nivel)) throw new Error('Escolha um mapa fixo válido e liberado para o nível do personagem.');
                let faixasNovas = null, bossNovos = null;
                if (modo === 'chefesXP') { faixasNovas = coletarFaixasChefe(); bossNovos = coletarBossChefe(); }
                runtime.core.cfg.entrarBaixaVida = $('arc-chefesxp-baixa-vida').checked;
                runtime.core.salvarConfig?.();
                runtime.salvar({
                    alternarMina: $('arc-min-srv').checked, consertarPicareta: $('arc-reparo').checked,
                    nivelMaxMinerio: $('arc-min-nivel').value,
                    campos,
                    grupo: $('arc-up-grupo').checked,
                    ptFixa: $('arc-up-ptFixa').checked,
                    criarGrupo: $('arc-up-criarGrupo').checked,
                    trocarServidor: $('arc-up-trocarServidor').checked,
                    combateCampo: $('arc-up-combateCampo').checked,
                    presetFarm: ['upar','chefesXP'].includes(modo)&&!$('arc-farm-plano').disabled?$('arc-farm-plano').value:cfg.presetFarm, comprarFerro: $('arc-min-ferro').checked, modo: $('arc-modo-escolha').value, dungeon: $('arc-modo-dg').value,
                    mapa, anteriores: $('arc-modo-offset').value, pararReliquia: $('arc-modo-reliquia').checked,
                    limiteMapa: $('arc-modo-limite').value,
                    ...(modo === 'chefesXP' ? {
                        chefesFaixas: faixasNovas, chefesPorBoss: bossNovos,
                        chefesInicio: faixasNovas[0]?.inicio || '', chefesFim: faixasNovas[0]?.fim || '',
                    } : {}),
                    agendaAtiva: $('arc-agenda-ativa').checked,
                    agendaInicio: $('arc-agenda-inicio').value, agendaFim: $('arc-agenda-fim').value,
                    agendaModo: $('arc-agenda-modo').value, agendaFora: $('arc-agenda-fora').value,
                    builds: { ...cfg.builds, [$('arc-modo-escolha').value]: +$('arc-modo-build').value } });
                runtime.encerrarAuditoria?.();
                location.reload();
            } catch (e) {
                $('arc-modo-mensagem').textContent = e.message;
                // 3.43.38: o Play/LIGADO não pode mais ficar preso "desligado" em silêncio se o Aplicar falhar.
                try { localStorage.removeItem('vtAgendaRetomar'); } catch (_) {}
                runtime.log?.('Modo: ' + e.message);
            }
        });
        $('arc-modo-encerrar').addEventListener('click', () => {
            runtime.pausar();
            const salvo = runtime.encerrarAuditoria?.();
            $('arc-modo-mensagem').textContent = salvo ? 'Sessão encerrada. Relatório final solicitado ao navegador.' : 'Bot pausado. Sem sessão de auditoria ativa.';
        });
        function atualizarEstado() {
            preencherDgs();
            const atividade = runtime.atividadeAtual();
            const motor = runtime.motores[atividade];
            $('arc-modo-atual').textContent = runtime.MODOS[cfg.modo] + (cfg.modo === 'rotina' || (cfg.modo === 'pepita' && atividade === 'pesca') ? ' → ' + runtime.MODOS[atividade] : '') + (runtime.farmPocoesAtiva?.() && cfg.modo !== 'rotina' ? ' → Farmar poções' : '') + ' · ' + (runtime.core.cfg.ligado ? 'ligado' : 'pausado') + (motor?.resumo ? ' · ' + motor.resumo() : '');
            $('arc-modo-build-atual').textContent = cfg.modo === 'sobrevivencia' ? 'Sem troca de build.' : cfg.modo === 'rotina'
                ? `Build por atividade: ${runtime.MODOS[atividade]} = Build ${runtime.buildNecessaria()} · Chefes/farm ${cfg.builds.globais} · Dungeon ${cfg.builds.dungeon} · Pesca ${cfg.builds.pesca} · Mineração ${cfg.builds.mineracao}`
                : `Build exigida: Build ${runtime.buildNecessaria()} · troca automática em Menu → Habilidades`;
            const alvo = runtime.selecionarMapa(mapas, runtime.motores.mapa?.nivel() || 0);
            $('arc-modo-alvo-atual').textContent = 'Alvo salvo: ' + (alvo ? 'Chefe de ' + alvo[1] : 'aguardando nível/mapa válido');
            $('arc-modo-diario').textContent = `Hoje em Brasília: ${runtime.chefesMapaHoje()}/${cfg.limiteMapa || '∞'} chefes de mapa · reset 00:00`;
            $('arc-agenda-resumo').textContent = 'Agenda: ' + runtime.resumoAgenda();
            $('arc-chefesxp-baixa-vida-resultado').textContent = textoEntradaBaixaVida(runtime.core.entradaBaixaVida?.());
        }
        // Mostra a escolha de função logo ao abrir o painel.
        bot.querySelectorAll('.aba').forEach(el => el.classList.toggle('on', el === aba));
        bot.querySelectorAll('.pag').forEach(el => el.classList.toggle('on', el === pagina));
        atualizarEscolha(); atualizarEstado(); desenharModelo(); setInterval(atualizarEstado, 2000);
        // 3.28.5: uma falha ao trocar de atividade (ex.: dungeon ainda não carregada) não pode
        // interromper a agenda em silêncio. Registra no log no máximo uma vez a cada 5 min.
        let erroAgendaEm = 0;
        const tickAgenda = () => {
            try { runtime.tickAgenda(); }
            catch (e) { if (Date.now() - erroAgendaEm > 300000) { erroAgendaEm = Date.now(); runtime.log('Agenda · troca adiada: ' + e.message); } }
        };
        setInterval(tickAgenda, 15000);
        setTimeout(tickAgenda, 2000);
    }
    return { montar, textoEntradaBaixaVida };
});

(function (factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) {
        module.exports = api;
        return;
    }
    api.iniciarGrupo(globalThis.VTRuntime);
    let tentativas = 0, tentativasCaptcha = 0;
    // 3.28.5: o painel principal não depende mais da aba CAPTCHA. Antes, se o Observador
    // demorasse ou falhasse, Modo, Rotina, comandos e chat nunca eram montados (limite de 10 s).
    function integrarCaptchaQuandoPronto() {
        if (!api.integrarPainel(document) && ++tentativasCaptcha < 240) setTimeout(integrarCaptchaQuandoPronto, 250);
    }
    function iniciar() {
        const bot = document.querySelector('#vtbox');
        if (!bot?.querySelector('.abas') || !bot.querySelector('.corpo')) {
            if (++tentativas < 240) setTimeout(iniciar, 250);
            else console.error('[ARC Completo] painel principal não apareceu em 60 s; recarregue a página.');
            return;
        }
        api.marcarVersao(document);
        integrarCaptchaQuandoPronto();
        const runtime = globalThis.VTRuntime;
        api.monitorarOCR(document, runtime);
        if (runtime?.core) {
            runtime.aoTrocarAgenda = (atividade) => {
                const retomar = !!runtime.core.cfg.ligado;
                runtime.salvar({ ...runtime.config, modo: 'rotina', rotinaAtividade: atividade });
                if (retomar) localStorage.setItem('vtAgendaRetomar', '1');
                else localStorage.removeItem('vtAgendaRetomar');
                location.reload();
                return true;
            };
            if (localStorage.getItem('vtAgendaRetomar') === '1') {
                localStorage.removeItem('vtAgendaRetomar');
                runtime.core.retomar?.();
            }
        }
        globalThis.ARCCompletoModos?.montar(document, runtime);
        api.integrarFarmPocoes(document, runtime);
        integrarChatQuandoPronto();
        api.integrarComandos(document);
        api.iniciarComandos(document);
        api.monitorarAtividade(document);
        api.iniciarVigia(document, runtime);
        const iniciarOCR = () => {
            if (api.aplicarModoPendente(document, globalThis.VTRuntime)) return;
            // 3.43.44: confere uma vez por ativação do bot se a barra de skills segue o preset
            // (ajusta sozinha se a chave estiver ligada). Não fica verificando a cada ciclo.
            try {
                const p = globalThis.ARCCompletoFarm?.conferirBarraAoIniciar?.(runtime, m => runtime?.log?.(m));
                if (p && typeof p.catch === 'function') p.catch(() => {});
            } catch (_) {}
            if (runtime?.config.modo === 'sobrevivencia') return;
            api.verificarERetomarOCR(document, runtime);
        };
        if (globalThis.VTRuntime) {
            globalThis.VTRuntime.aoLigar = iniciarOCR;
            if (globalThis.VTRuntime.core?.cfg.ligado) iniciarOCR();
        } else document.querySelector('#vtbox-liga')?.addEventListener('click', iniciarOCR);
    }
    let tentativasChat = 0;
    function integrarChatQuandoPronto() {
        if (!api.integrarChat(document) && ++tentativasChat < 40) setTimeout(integrarChatQuandoPronto, 250);
    }
    setTimeout(iniciar, 0);
})(function () {
    'use strict';
    const VERSAO = '3.43.96';
    const CONTROLES_OCULTOS = new Set([
        'Chave do OCR (opcional)', 'Iniciar automático', 'Iniciar com resposta manual',
        'Pausar', 'Retomar', 'Encerrar',
        'Exportar JSON', 'Exportar imagem', 'Restaurar configuração anterior',
    ]);

    function atualizarSaude(doc, pronto, mensagem) {
        const el = doc.querySelector('#arc-ocr-saude-valor');
        if (el) {
            el.textContent = mensagem;
            el.style.color = pronto ? '#4cd07d' : '#ff8a80';
        }
        return pronto;
    }

    async function diagnosticarAcessoOCR(doc) {
        const permissoes = doc.defaultView?.navigator?.permissions;
        if (permissoes) {
            for (const name of ['loopback-network', 'local-network-access']) {
                try {
                    const { state } = await permissoes.query({ name });
                    if (state === 'denied') return 'acesso local bloqueado pelo navegador';
                    if (state === 'prompt') return 'acesso local pendente de permissão';
                    if (state === 'granted') break;
                } catch { /* A versão do navegador pode não reconhecer este nome. */ }
            }
        }
        return 'sem conexão com o serviço local';
    }

    function verificarOCR(doc = document) {
        return new Promise((resolve) => {
            GM_xmlhttpRequest({
                method: 'GET', url: 'http://127.0.0.1:8765/health', timeout: 3000,
                onload: (resposta) => {
                    try {
                        const data = JSON.parse(resposta.responseText);
                        const pronto = resposta.status === 200 && data.status === 'ready' && data.auth_required === false;
                        resolve(atualizarSaude(doc, pronto, pronto ? 'pronto, sem chave' : 'serviço incompatível'));
                    } catch (e) {
                        resolve(atualizarSaude(doc, false, 'resposta inválida'));
                    }
                },
                onerror: async () => resolve(atualizarSaude(doc, false, await diagnosticarAcessoOCR(doc))),
                ontimeout: () => resolve(atualizarSaude(doc, false, 'sem resposta')),
            });
        });
    }

    function marcarVersao(doc = document) {
        const bot = doc.querySelector('#vtbox');
        const titulo = bot?.querySelector('.tit'), versao = bot?.querySelector('.ver');
        if (titulo) titulo.textContent = 'ARCBOT SUPREME';
        if (versao) versao.textContent = 'v' + VERSAO;
    }

    function integrarPainel(doc = document) {
        if (doc.querySelector('#arc-captcha-unificado')) return true;
        const bot = doc.querySelector('#vtbox');
        const auditoria = doc.querySelector('#arc-audit-captcha');
        if (!bot || !auditoria || !auditoria.children[1]) return false;
        const abas = bot.querySelector('.abas');
        const corpo = bot.querySelector('.corpo');
        if (!abas || !corpo) return false;

        marcarVersao(doc);

        const aba = doc.createElement('button');
        aba.className = 'aba';
        aba.dataset.p = 'captcha';
        aba.textContent = 'CAPTCHA';
        abas.appendChild(aba);

        const pagina = doc.createElement('div');
        pagina.className = 'pag';
        pagina.dataset.p = 'captcha';
        pagina.id = 'arc-captcha-unificado';
        const secao = doc.createElement('div');
        secao.className = 'sec';
        secao.textContent = auditoria.querySelector('strong')?.textContent || 'Auditoria de CAPTCHA';
        pagina.appendChild(secao);
        const saude = doc.createElement('div');
        saude.className = 'lin';
        saude.innerHTML = '<span>OCR local</span><span id="arc-ocr-saude-valor">verificando…</span>';
        pagina.appendChild(saude);
        const conteudo = auditoria.children[1];
        conteudo.hidden = false;
        conteudo.querySelectorAll('button').forEach((botao) => {
            if (CONTROLES_OCULTOS.has(botao.textContent)) botao.style.display = 'none';
        });
        pagina.appendChild(conteudo);
        corpo.appendChild(pagina);
        auditoria.remove();
        return true;
    }

    function integrarFarmPocoes(doc, runtime) {
        const select = doc.querySelector('#arc-farm-pocoes-mapa');
        const botao = doc.querySelector('#arc-farm-pocoes-salvar');
        const agora = doc.querySelector('#arc-farm-pocoes-agora');
        const texto = doc.querySelector('#arc-farm-pocoes-spot');
        if (!select || !botao || !runtime?.core) return false;
        if (select.dataset.pronto) return true;
        const cfg = runtime.core.cfg, mapas = runtime.motores.mapa?.mapas || [];
        const salvar = () => runtime.core.salvarConfig?.();
        const desenhar = () => {
            select.value = cfg.farmPocoesMapa || mapas[0]?.[0] || '';
            const spot = cfg.farmPocoesSpot;
            const mapa = spot && mapas.find(m => m[0] === spot.mapa);
            texto.textContent = spot && mapa ? `Spot salvo: ${mapa[1]} · ${spot.x},${spot.y} · também usado no Upar/misto deste mapa` : 'Nenhum spot salvo; o bot escolhe um automaticamente.';
        };
        for (const m of mapas) {
            const opcao = doc.createElement('option'); opcao.value = m[0]; opcao.textContent = `${m[1]} · Nv ${m[2]}`; select.appendChild(opcao);
        }
        select.onchange = () => {
            if (cfg.farmPocoesSpot?.mapa !== select.value) cfg.farmPocoesSpot = null;
            cfg.farmPocoesMapa = select.value; salvar(); desenhar();
        };
        botao.onclick = () => {
            const atual = doc.querySelector('.rmp-mini')?.textContent || '';
            const coordenada = atual.match(/(\d+)\s*,\s*(\d+)/);
            const nome = atual.replace(/^[\d,\s]+/, '').trim();
            const mapa = mapas.find(m => nome.includes(m[1]));
            if (!coordenada || !mapa) { texto.textContent = 'Abra o mapa e fique no spot desejado antes de salvar.'; return; }
            cfg.farmPocoesMapa = mapa[0];
            cfg.farmPocoesSpot = { mapa: mapa[0], x: +coordenada[1], y: +coordenada[2] };
            salvar(); desenhar();
            runtime.log(`Spot de farm salvo: ${mapa[1]} · ${coordenada[1]},${coordenada[2]}`);
        };
        select.dataset.pronto = '1'; desenhar();
        if (agora) agora.onclick = () => {
            if (!runtime.iniciarFarmPocoes()) texto.textContent = 'Ative Farmar poções em Funções e ligue o bot para iniciar.';
            else texto.textContent = 'Farm iniciado; a atividade anterior será retomada em 500/500/500.';
        };
        return true;
    }

    function aplicarModoPendente(doc, runtime) {
        const selecionado = doc.querySelector('#arc-modo-escolha')?.value;
        const aplicar = doc.querySelector('#arc-modo-aplicar');
        if (!runtime || !selecionado || !aplicar) return false;
        const cfg = runtime.config;
        const mudou = (id, salvo, ler = (el) => el.value) => {
            const el = doc.querySelector('#' + id);
            return !!el && ler(el) !== salvo;
        };
        const numero = (el) => Number(el.value);
        const marcado = (el) => el.checked;
        const alvo = doc.querySelector('#arc-modo-alvo')?.value;
        const mapa = alvo === 'fixo' ? doc.querySelector('#arc-modo-fixo')?.value || '' : '';
        const campo = cfg.campos?.[selecionado] || {modo:'automatico',mapa:''};
        const usaCampo = ['upar','chefesXP'].includes(selecionado);
        const campoFixo = doc.querySelector('#arc-campo-modo')?.value === 'fixo';
        // 3.43.36: faixas múltiplas e horário por nome de chefe. Os campos ocultos JSON são a fonte
        // da verdade; se não existirem (versão antiga do painel/teste), cai no par simples antigo.
        const faixasCfg = Array.isArray(cfg.chefesFaixas) && cfg.chefesFaixas.length
            ? cfg.chefesFaixas.map(f => ({ inicio: f.inicio, fim: f.fim }))
            : ((cfg.chefesInicio && cfg.chefesFim) ? [{ inicio: cfg.chefesInicio, fim: cfg.chefesFim }] : []);
        const bossCfg = [];
        for (const b of (Array.isArray(cfg.chefesPorBoss) ? cfg.chefesPorBoss : []))
            for (const f of (b.faixas || [])) bossCfg.push({ nome: b.nome, inicio: f.inicio, fim: f.fim });
        const elFaixas = doc.querySelector('#arc-chefesxp-faixas-json');
        const elBoss = doc.querySelector('#arc-chefesxp-boss-json');
        const pendente = selecionado !== cfg.modo || (selecionado === 'mapa' && mapa !== (cfg.mapa || ''))
            || (usaCampo && (mudou('arc-campo-modo',campo.modo) || (campoFixo && mudou('arc-campo-fixo',campo.mapa))))
            || (usaCampo && !doc.querySelector('#arc-farm-plano')?.disabled && mudou('arc-farm-plano', cfg.presetFarm))
            || (usaCampo && (mudou('arc-up-grupo', !!cfg.grupo, marcado)
                || mudou('arc-up-ptFixa', !!cfg.ptFixa, marcado)
                || mudou('arc-up-criarGrupo', !!cfg.criarGrupo, marcado)
                || mudou('arc-up-trocarServidor', !!cfg.trocarServidor, marcado)
                || mudou('arc-up-combateCampo', !!cfg.combateCampo, marcado)))
            || (['mineracao','pepita','chefesMineracao'].includes(selecionado) && (mudou('arc-min-srv', cfg.alternarMina!==false, marcado)
                || mudou('arc-reparo', !!cfg.consertarPicareta, marcado)))
            || (selecionado === 'chefesXP' && mudou('arc-chefesxp-baixa-vida', !!runtime.core?.cfg?.entrarBaixaVida, marcado))
            || (selecionado === 'chefesXP' && (
                (elFaixas ? ((elFaixas.value || '') !== JSON.stringify(faixasCfg))
                          : (mudou('arc-chefesxp-inicio', cfg.chefesInicio || '') || mudou('arc-chefesxp-fim', cfg.chefesFim || '')))
                || (elBoss ? ((elBoss.value || '') !== JSON.stringify(bossCfg)) : false)))
            || mudou('arc-min-ferro', !!cfg.comprarFerro, marcado)
            || mudou('arc-modo-dg', cfg.dungeon)
            || mudou('arc-modo-offset', cfg.anteriores, numero)
            || mudou('arc-modo-limite', cfg.limiteMapa, numero)
            || mudou('arc-modo-reliquia', cfg.pararReliquia, marcado)
            || mudou('arc-modo-build', String(cfg.builds?.[selecionado] || 1), (el) => String(el.value))
            || mudou('arc-agenda-ativa', cfg.agendaAtiva, marcado)
            || mudou('arc-agenda-inicio', cfg.agendaInicio)
            || mudou('arc-agenda-fim', cfg.agendaFim)
            || mudou('arc-agenda-modo', cfg.agendaModo)
            || mudou('arc-agenda-fora', cfg.agendaFora);
        if (!pendente) return false;
        runtime.pausar();
        // 3.43.36: clique DOM no próprio botão (síncrono e sem depender da coordenada do painel/AHK).
        // Antes o clique físico podia cair fora do botão quando o painel estava rolado, e o modo
        // pendente ficava preso: cada LIGADO pausava e recarregava de novo, voltando ao modo salvo.
        // 3.43.38: quem clicou em LIGADO/Play quer o bot rodando; o recarregamento retoma sozinho
        // (se o Aplicar falhar na validação, o painel limpa a marca e mostra o erro no log).
        try { localStorage.setItem('vtAgendaRetomar', '1'); } catch (_) {}
        // 3.43.63: clique físico (isTrusted=true) quando o jogo está em foco; o jogo registra cliques
        // sintéticos no log de ações como real:0.
        const vta = globalThis.VTAHK;
        if (vta && typeof vta.clique === 'function') vta.clique(aplicar);
        else aplicar.click();
        return true;
    }

    function iniciarAutomaticoSeNecessario(doc = document, storage = localStorage) {
        const estadosAtivos = ['rodando', 'captcha_detectado', 'ocr_em_andamento', 'resposta_enviada', 'aguardando_resultado', 'aguardando_novo_captcha', 'cancelando_chefe'];
        let run = null;
        try { run = JSON.parse(storage.getItem('vtCaptchaRun') || 'null'); } catch (e) { return false; }
        if (run && estadosAtivos.includes(run.estado)) return false;
        const botao = [...doc.querySelectorAll('#arc-captcha-unificado button')].find((el) => el.textContent === 'Iniciar automático');
        if (!botao) return false;
        VTAHK.clique(botao);
        return true;
    }

    async function verificarERetomarOCR(doc = document, runtime = globalThis.VTRuntime, storage = localStorage) {
        if (!await verificarOCR(doc)) return false;
        // Releia após a resposta. O usuário pode ter desligado ou trocado de atividade.
        if (!doc.querySelector('#vtbox-liga')?.classList.contains('on')) return false;
        if (runtime && !runtime.core?.cfg?.ligado) return false;
        if (runtime?.config?.modo === 'sobrevivencia' || runtime?.atividadeAtual?.() === 'sobrevivencia') return false;
        return iniciarAutomaticoSeNecessario(doc, storage);
    }

    function monitorarOCR(doc = document, runtime = globalThis.VTRuntime) {
        verificarOCR(doc);
        return setInterval(() => verificarERetomarOCR(doc, runtime), 10000);
    }

    // Estilo do Alerta de Chat quando ele mora dentro do painel principal.
    // Tudo prefixado com #vtbox #arcchat para vencer o CSS solto dos dois módulos
    // e deixar a aba com a mesma cara das outras (dourado, cantos e espaçamentos do bot).
    const CSS_CHAT = `
#vtbox #arcchat{position:static;width:auto;background:none;border:0;border-radius:0;box-shadow:none;color:inherit;font:inherit;user-select:none}
#vtbox #arcchat .hd{display:flex;align-items:center;gap:8px;padding:8px 10px;margin-bottom:8px;border:0;border-radius:10px;background:rgba(255,255,255,.04);cursor:default}
#vtbox #arcchat .hd .tt{flex:1;font-weight:600;color:#e9e4d8}#vtbox #arcchat .hd .tt small{font-size:10px;opacity:.5;color:inherit}
#vtbox #arcchat .hd .dot{width:8px;height:8px;background:#777;box-shadow:none}
#vtbox #arcchat.on .hd .dot{background:#4cd07d;box-shadow:0 0 8px #4cd07d}
#vtbox #arcchat .ib[data-a="min"]{display:none}
#vtbox #arcchat .ib[data-a="liga"]{all:unset;cursor:pointer;font-weight:700;font-size:11px;padding:3px 10px;border-radius:999px;letter-spacing:.4px;background:#5a2323;color:#ffd9d9;box-shadow:0 0 0 1px #8a3434 inset}
#vtbox #arcchat .ib[data-a="liga"]::after{content:" DESLIGADO"}
#vtbox #arcchat.on .ib[data-a="liga"]{background:#1f7a3f;color:#fff;box-shadow:0 0 0 1px #2fa35a inset}
#vtbox #arcchat.on .ib[data-a="liga"]::after{content:" LIGADO"}
#vtbox #arcchat .bd,#vtbox #arcchat.min .bd{display:flex;flex-direction:column;gap:6px;padding:0;max-height:none;overflow:visible}
#vtbox #arcchat .sec{margin:6px 0 0;font-size:10px;letter-spacing:.8px;text-transform:uppercase;color:#d6ae5a;opacity:.85}
#vtbox #arcchat .row{display:flex;gap:6px;align-items:center}
#vtbox #arcchat input[type=text]{width:100%;background:#23212b;border:1px solid #3d3a47;color:#eee;border-radius:7px;padding:4px 7px;font:inherit;user-select:text}
#vtbox #arcchat input[type=text]:focus{outline:1px solid #d6ae5a;border-color:#3d3a47}
#vtbox #arcchat input.num{width:52px;text-align:center}
#vtbox #arcchat .bt{all:unset;cursor:pointer;padding:5px 10px;border-radius:8px;background:rgba(214,174,90,.2);color:#f6e2ad;font-size:11px;text-align:center;white-space:nowrap}
#vtbox #arcchat .bt:hover{background:rgba(214,174,90,.32)}
#vtbox #arcchat .bt.sec{margin:0;font-size:11px;letter-spacing:0;text-transform:none;opacity:1;background:rgba(255,255,255,.07);color:#ddd}
#vtbox #arcchat .chips{display:flex;flex-wrap:wrap;gap:4px}
#vtbox #arcchat .chip{background:rgba(214,174,90,.14);border:1px solid rgba(214,174,90,.4);color:#f6e2ad;padding:1px 3px 1px 8px}
#vtbox #arcchat .chip.cz{background:rgba(255,255,255,.05);border-color:#3d3a47;color:#ddd}
#vtbox #arcchat .vazio{opacity:.5;font-style:italic;font-size:11px}
#vtbox #arcchat .seg{display:flex;gap:4px;padding:3px;border:0;border-radius:10px;background:rgba(255,255,255,.04)}
#vtbox #arcchat .seg button{all:unset;flex:1;text-align:center;cursor:pointer;padding:4px 0;border-radius:8px;font-size:11px;opacity:.7}
#vtbox #arcchat .seg button.on{background:rgba(214,174,90,.22);opacity:1;color:#f6e2ad;font-weight:400}
#vtbox #arcchat details{border-top:1px solid rgba(255,255,255,.05);padding-top:6px}
#vtbox #arcchat details summary{color:#d6ae5a;font-size:10px;letter-spacing:.8px;text-transform:uppercase;opacity:.85}
#vtbox #arcchat details>div{gap:0;margin-top:4px}
#vtbox #arcchat .tg{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 2px;border-bottom:1px solid rgba(255,255,255,.05);cursor:pointer}
#vtbox #arcchat .tg small{display:block;opacity:.5;font-size:10px;color:inherit}
#vtbox #arcchat .sw{width:34px;height:18px;background:#3a3742}
#vtbox #arcchat .sw:after{top:2px;left:2px;width:14px;height:14px}
#vtbox #arcchat .sw.on{background:#2e8b57}#vtbox #arcchat .sw.on:after{left:18px}
#vtbox #arcchat details>div>.row{padding:6px 2px}
#vtbox #arcchat details>div>.sec{margin-top:8px}
#vtbox #arcchat .st{display:inline;padding:0;margin:0;background:none;border-radius:0;font-size:10.5px;opacity:.6;color:inherit}
#vtbox #arcchat .hist{gap:4px}
#vtbox #arcchat .hi{background:rgba(255,255,255,.04);border:0;border-radius:8px;padding:5px 8px;font-size:11px}
#vtbox #arcchat .hi .m{opacity:.6;font-size:10px;color:inherit}#vtbox #arcchat .hi .m b{color:#f1d48b}
#vtbox .abas{gap:1px}#vtbox .abas .aba{flex:1 1 auto;min-width:0;padding:5px 2px;font-size:10.5px;letter-spacing:-.1px;white-space:nowrap}`;

    function integrarChat(doc = document) {
        if (doc.querySelector('#arc-chat-unificado')) return true;
        const bot = doc.querySelector('#vtbox');
        const chat = doc.querySelector('#arcchat');
        if (!bot || !chat) return false;
        const abas = bot.querySelector('.abas');
        const corpo = bot.querySelector('.corpo');
        if (!abas || !corpo) return false;

        const estilo = doc.createElement('style');
        estilo.id = 'arc-chat-unificado-css';
        estilo.textContent = CSS_CHAT;
        (doc.head || corpo).appendChild(estilo);

        const aba = doc.createElement('button');
        aba.className = 'aba';
        aba.dataset.p = 'chat';
        aba.textContent = 'Chat';
        abas.appendChild(aba);

        const pagina = doc.createElement('div');
        pagina.className = 'pag';
        pagina.dataset.p = 'chat';
        pagina.id = 'arc-chat-unificado';
        // Dentro da aba o cabeçalho não arrasta: barra o arrastar do módulo antes que ele chegue lá.
        if (pagina.addEventListener) {
            pagina.addEventListener('pointerdown', (e) => {
                if (e.target.closest && e.target.closest('#arcchat .hd') && !e.target.closest('button')) e.stopPropagation();
            }, true);
        }
        pagina.appendChild(chat);
        corpo.appendChild(pagina);
        return true;
    }

    // ===================== v1.3: COMANDOS PELO CELULAR (ntfy) =====================
    // Você publica "/status", "/relatorio", "/chat" ou "/ajuda" no tópico <seu tópico>-cmd
    // e o bot responde no seu tópico de avisos de sempre. Só leitura: nenhum comando
    // liga, desliga ou mexe no personagem. Lê o que os módulos já guardam (DOM e localStorage).
    const INTERVALO_COMANDOS = 20000;
    const semAcento = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const txtEl = (doc, sel) => (doc.querySelector(sel)?.textContent || '').replace(/\s+/g, ' ').trim();
    const horaCurta = (t) => new Date(t).toTimeString().slice(0, 5);
    const numBR = (n) => Number(n || 0).toLocaleString('pt-BR');
    function lerJSON(storage, chave, padrao) {
        try { const v = storage.getItem(chave); return v ? JSON.parse(v) : padrao; } catch (e) { return padrao; }
    }
    function gmLer(chave, padrao) {
        try { return typeof GM_getValue === 'function' ? GM_getValue(chave, padrao) : padrao; } catch (e) { return padrao; }
    }
    function gmGravar(chave, valor) {
        try { if (typeof GM_setValue === 'function') GM_setValue(chave, valor); } catch (e) {}
    }
    function topicoAvisos(storage = localStorage) {
        return String((lerJSON(storage, 'vtCfg', {}) || {}).ntfy || '').trim();
    }
    // Os tópicos do ntfy.sh são públicos. O nome é a única proteção do controle remoto.
    function topicoSeguro(topico) {
        const t = String(topico || '');
        return t.length >= 16 && /[a-z]/i.test(t) && /\d/.test(t);
    }
    const topicoComandos = (storage = localStorage) => (topicoAvisos(storage) ? topicoAvisos(storage) + '-cmd' : '');


    // ---------- v1.4: o bot está trabalhando de verdade? ----------
    // A cada 15 s guarda uma "foto" do que muda quando o bot trabalha: onda/estado da Caçada,
    // o que ele está fazendo, chefes e prêmios do relatório, poções, último evento e o CAPTCHA.
    // Se nada mudou por muito tempo, ele está ligado mas parado.
    const PARADO_MS = 10 * 60000, CAPTCHA_PRESO_MS = 3 * 60000;
    const atividade = { ultimaMudanca: Date.now(), oQue: 'script carregado', foto: null, capDesde: 0, carregadoEm: Date.now() };
    function fotoAtividade(doc = document, storage = localStorage) {
        const rel = lerJSON(storage, 'vtBoxRel', {}) || {};
        const run = lerJSON(storage, 'vtCaptchaRun', null);
        return {
            'Caçada': txtEl(doc, '#l-cac'),
            'estado': txtEl(doc, '#vtbox-st'),
            'chefes': String(rel.chefesTotal ?? (rel.chefes || []).length),
            'prêmios': String((rel.premios || []).length),
            'poções': txtEl(doc, '#l-pot'),
            'evento': txtEl(doc, '#vtbox-log div'),
            'CAPTCHA': run ? run.estado + ':' + run.transicaoEm : '',
        };
    }
    function registrarAtividade(doc = document, storage = localStorage, agora = Date.now()) {
        const foto = fotoAtividade(doc, storage);
        if (atividade.foto) {
            const mudou = Object.keys(foto).filter((k) => foto[k] !== atividade.foto[k]);
            if (mudou.length) {
                atividade.ultimaMudanca = agora;
                const k = mudou[0];
                atividade.oQue = k === 'Caçada' || k === 'estado' || k === 'poções' ? k + ': ' + foto[k] : k + ' mudou';
            }
        }
        atividade.foto = foto;
        const capNaTela = !!doc.querySelector('#vtbox-cap.on');
        atividade.capDesde = capNaTela ? (atividade.capDesde || agora) : 0;
    }
    const tempo = (ms) => { const s = Math.round(ms / 1000); return s < 60 ? s + ' s' : s < 3600 ? Math.round(s / 60) + ' min' : Math.floor(s / 3600) + 'h' + String(Math.round(s % 3600 / 60)).padStart(2, '0'); };
    // Veredito: TRABALHANDO, DESLIGADO, PRESO NO CAPTCHA, COM PROBLEMA ou PARADO.
    function avaliarSaude(ligado, estado, a = atividade, agora = Date.now()) {
        const parado = agora - a.ultimaMudanca;
        if (!ligado) return { ok: false, rotulo: 'DESLIGADO', detalhe: 'o botão liga está desligado' };
        if (a.capDesde && agora - a.capDesde > CAPTCHA_PRESO_MS) return { ok: false, rotulo: 'PRESO NO CAPTCHA', detalhe: 'CAPTCHA na tela há ' + tempo(agora - a.capDesde) };
        if (/^(travado|erro)/i.test(estado || '')) return { ok: false, rotulo: 'COM PROBLEMA', detalhe: estado };
        if (parado > PARADO_MS && agora - a.carregadoEm > PARADO_MS) return { ok: false, rotulo: 'PARADO', detalhe: 'ligado, mas nada mudou há ' + tempo(parado) };
        return { ok: true, rotulo: 'TRABALHANDO', detalhe: 'última atividade há ' + tempo(parado) + ' (' + a.oQue + ')' };
    }
    function saudeAtual(doc = document) {
        return avaliarSaude(!!doc.querySelector('#vtbox-liga')?.classList.contains('on'), txtEl(doc, '#vtbox-st'));
    }
    function monitorarAtividade(doc = document) {
        registrarAtividade(doc);
        setInterval(() => registrarAtividade(doc), 15000);
        // Depois de um F5 pedido pelo celular, confirma que voltou.
        const pedido = +gmLer('cmdRefreshPend', 0) || 0;
        if (pedido && Date.now() - pedido < 5 * 60000) {
            gmGravar('cmdRefreshPend', 0);
            setTimeout(() => {
                const destino = topicoAvisos();
                if (destino) publicar(destino, 'ARC · voltei do F5', 'Página recarregada.\n' + montarStatus(doc), topicoComandos());
            }, 45000);
        }
    }

    // ---------- 3.28.5: vigia de autorrecuperação ----------
    // Ligado e PARADO por 15 min (nada mudou no painel) recarrega a página uma vez. O bot volta
    // ligado porque o estado fica salvo. Não age com CAPTCHA, em luta/dungeon ou em espera legítima.
    // No máximo 1 recarga a cada 30 min e 3 a cada 6 h; depois disso só avisa no celular.
    const VIGIA_KEY = 'vtRuntimeVigiaV1', VIGIA_PARADO_MS = 15 * 60000;
    function vigiaLigada() { return gmLer('vigiaLigada', true) !== false; }
    function decidirVigia({ ligado, saude, estado, emEncontro, historico = [], agora = Date.now(), a = atividade, modo = '' }) {
        if (!ligado || saude.rotulo !== 'PARADO') return { acao: 'nada' };
        // 3.38.0: em Sobrevivência quem joga é você; o painel fica parado de propósito e a página não deve recarregar.
        if (modo === 'sobrevivencia') return { acao: 'nada' };
        if (agora - a.ultimaMudanca < VIGIA_PARADO_MS || agora - a.carregadoEm < VIGIA_PARADO_MS) return { acao: 'nada' };
        if (a.capDesde || emEncontro) return { acao: 'nada' };
        if (/aguardando|esperando|pr[oó]ximo|sorteio|lutando|na arena/i.test(estado || '')) return { acao: 'nada' };
        const recentes = historico.filter(t => agora - t < 6 * 3600000);
        if (recentes.some(t => agora - t < 30 * 60000)) return { acao: 'nada' };
        if (recentes.length >= 3) return { acao: 'avisar', recentes };
        return { acao: 'recarregar', recentes };
    }
    function iniciarVigia(doc = document, runtime = globalThis.VTRuntime, storage = localStorage) {
        let avisadoEm = 0;
        return setInterval(() => {
            if (!vigiaLigada()) return;
            let historico = [];
            try { historico = JSON.parse(storage.getItem(VIGIA_KEY) || '[]'); } catch (_) {}
            if (!Array.isArray(historico)) historico = [];
            let emEncontro = false;
            try { emEncontro = !!runtime?.emEncontro?.(); } catch (_) {}
            const estado = txtEl(doc, '#vtbox-st');
            let modo = '';
            try { modo = runtime?.atividadeAtual?.() || ''; } catch (_) {}
            const d = decidirVigia({ ligado: !!doc.querySelector('#vtbox-liga')?.classList.contains('on'), saude: saudeAtual(doc), estado, emEncontro, historico, modo });
            const destino = topicoAvisos(storage);
            if (d.acao === 'avisar' && Date.now() - avisadoEm > 3600000) {
                avisadoEm = Date.now();
                runtime?.log?.('Vigia · parado de novo; limite de recargas atingido. Confira o jogo.');
                if (destino) publicar(destino, 'ARC · parado', 'O bot está ligado mas parado e já recarreguei 3 vezes em 6 h. Confira o jogo.\n' + montarStatus(doc, storage), topicoComandos(storage), true);
            }
            if (d.acao !== 'recarregar') return;
            storage.setItem(VIGIA_KEY, JSON.stringify([...d.recentes, Date.now()]));
            runtime?.log?.('Vigia · 15 min sem atividade. Recarregando a página.');
            gmGravar('cmdRefreshPend', Date.now());
            if (destino) publicar(destino, 'ARC · recarregando sozinho', 'Ligado e sem atividade há 15 min. Recarreguei a página.\nÚltimo estado: ' + (estado || '–'), topicoComandos(storage), true);
            setTimeout(() => (doc.defaultView || window).location.reload(), 3000);
        }, 60000);
    }

    function montarStatus(doc = document, storage = localStorage) {
        const ligado = doc.querySelector('#vtbox-liga')?.classList.contains('on');
        const run = lerJSON(storage, 'vtCaptchaRun', null);
        const chat = doc.querySelector('#arcchat');
        const saude = avaliarSaude(!!ligado, txtEl(doc, '#vtbox-st'));
        const linhas = [
            (saude.ok ? '✅ ' : '⚠️ ') + saude.rotulo + ' — ' + saude.detalhe,
            'Fazendo agora: ' + (txtEl(doc, '#vtbox-st') || '–'),
            'Caçada: ' + (txtEl(doc, '#l-cac') || '–'),
            'Poções: ' + (txtEl(doc, '#l-pot') || '–'),
            'Mochila: ' + (txtEl(doc, '#l-moc') || '–'),
            'Banca: ' + (txtEl(doc, '#l-banca') || '–'),
            'CAPTCHA: ' + (run ? run.estado + ' · ' + numBR(run.entradas) + ' entradas' : 'sem sessão') + ' · OCR ' + (txtEl(doc, '#arc-ocr-saude-valor') || '?'),
            'Alerta de chat: ' + (chat ? (chat.classList.contains('on') ? 'ligado' : 'desligado') + ' · ' + numBR(gmLer('contagem', 0)) + ' avisos' : '–'),
        ];
        if (doc.querySelector('#vtbox-cap.on')) linhas.unshift('⚠ CAPTCHA na tela agora');
        return linhas.join('\n');
    }

    function montarRelatorio(storage = localStorage) {
        const rel = lerJSON(storage, 'vtBoxRel', null);
        if (!rel || !rel.inicio) return 'Nenhum relatório ainda.';
        const ch = rel.chefes || [];
        const comDano = ch.filter((c) => c.pct > 0);
        const media = comDano.length ? (comDano.reduce((a, c) => a + c.pct, 0) / comDano.length).toFixed(1) + '%' : '–';
        const primeiro = ch.filter((c) => c.pos === 1).length;
        const porRar = {};
        (rel.premios || []).forEach((x) => { const r = x.rar || '?'; porRar[r] = (porRar[r] || 0) + 1; });
        const rars = Object.entries(porRar).map(([r, n]) => n + ' ' + r.toLowerCase()).join(', ') || 'nenhum';
        const pocoes = rel.pocoes || {};
        const vendas = rel.vendas || {};
        const dur = Math.max(1, Math.round((Date.now() - rel.inicio) / 60000));
        const durTxt = dur >= 60 ? Math.floor(dur / 60) + 'h' + String(dur % 60).padStart(2, '0') : dur + ' min';
        const linhas = [
            'Sessão: desde ' + horaCurta(rel.inicio) + ' (' + durTxt + ')',
            'Chefes: ' + ch.length + ' · dano médio ' + media + ' · ' + primeiro + 'x em 1º',
            'Prêmios: ' + (rel.premios || []).length + ' (' + rars + ')',
            'Poções usadas: ' + numBR(pocoes.vida) + ' / ' + numBR(pocoes.mana) + ' / ' + numBR(pocoes.resistencia),
            'Magnus: ' + numBR(rel.lotes) + ' lote(s) · ' + numBR(rel.ouro) + ' ouro',
            'Vendas: ' + numBR(vendas.leilao) + ' no Valtor · ' + numBR(vendas.ferreiro) + ' no Ferreiro',
        ];
        const ultimos = ch.slice(-3).reverse();
        if (ultimos.length) {
            linhas.push('', 'Últimos chefes:');
            ultimos.forEach((c) => linhas.push('· ' + horaCurta(c.hora) + ' ' + c.nome + ' — ' + (c.pct ? c.pct.toFixed(1) + '%' : '–') +
                (c.pos ? ', ' + c.pos + 'º' : '') + (c.premio ? ', ' + c.premio : '')));
        }
        return linhas.join('\n');
    }

    function montarChat() {
        let hist = [];
        try { hist = JSON.parse(gmLer('hist', '[]')); } catch (e) {}
        if (!hist.length) return 'Nenhum aviso de chat ainda.';
        return hist.slice(0, 5).map((it) => it.h + ' · ' + it.c + ' · ' + it.n + ' (' + it.p + ')\n  ' + String(it.t || '').slice(0, 200)).join('\n');
    }

    const AJUDA = 'Pode escrever do seu jeito, ex.: "tá trabalhando?", "manda o resumo", "alguém falou de mim?".\n' +
        'Grupo no Upar · /follow · /follow status · /follow off\nConsultas: /status · /relatorio · /chat\nAções: /desligar · /ligar · /reload (local) · /vem e /f5 (Grupo)\n' +
        'Ou toque nos botões embaixo de cada resposta.';
    // Ações só valem como ordem (sem "?"): "tá desligado?" é pergunta de status, "desliga" é ordem.
    const ACOES = [
        ['f5', /\b(f5|refresh|reload|recarrega|recarregar|recarregue|reinicia|reiniciar|reinicie|da um f5|atualiza a pagina|atualizar a pagina)\b/],
        ['desligar', /\b(desliga|desligar|desligue|desativa|desativar|parar|pare|stop|para o bot|para tudo)\b/],
        ['ligar', /\b(liga|ligar|ligue|ativa|ativar|start|volta a farmar|continua)\b/],
    ];
    const INTENCOES = [
        ['relatorio', /\b(rel|relatorio|resumo|sessao|quanto|quantos|lucro|ganhei|ganhou|premios?|drop|dropou|chefes?|vendas?|vendeu)\b/],
        ['chat', /\b(chat|mensage(m|ns)|msg|falaram|falou|chamaram|chamou|alguem|avisos?|marcaram|me citaram)\b/],
        ['status', /\b(status|on|off|ligado|desligado|rodando|funcionando|trabalhando|farmando|online|vivo|caiu|parou|parado|travou|travado|captcha|como (ta|esta|vai)|tudo (certo|bem|ok)|e ai|oi|ola)\b|\?/],
        ['ajuda', /\b(ajuda|help|comandos?|menu|opcoes)\b/],
    ];
    // O jogo substitui o array ao carregar histórico. Só considerar acréscimos ao array atual.
    function controleGrupo(rt, pagina, storage, recarregar, agora=Date.now) {
        let canal, lista, ultimo, pendente, reiniciando=false;
        const comandos=new Set(['@vem','@f5']);
        const dados=()=>{
            const p=pagina.ARC_PARTY, id=p?.party?.()?.id, eu=p?.you?.(), membros=p?.members?.()||[];
            const chat=p?.state?.()?.chat;
            if(id==null||!eu||!membros.some(x=>x.nick===eu)||!Array.isArray(chat))return null;
            return {p,eu,membros,chat,chave:JSON.stringify([eu,id])};
        };
        function agir(d,ordem){
            if(reiniciando)return;
            if(ordem==='@f5'){
                reiniciando=true;
                rt.log('Grupo · @f5 recebido. Recarregando.');
                recarregar();return;
            }
            const lider=d.membros.find(x=>x.leader||x.nick===d.p.party()?.leader);
            if(!lider)return;
            pendente={chave:d.chave,lider:lider.nick,ate:agora()+120000};
        }
        function conferir(){
            if(reiniciando)return;
            const d=dados();
            if(!d){lista=canal=pendente=null;return;}
            const novas=canal===d.chave&&lista===d.chat
                ? d.chat.slice(ultimo?d.chat.lastIndexOf(ultimo)+1:0):[];
            canal=d.chave;lista=d.chat;ultimo=lista.at(-1);
            for(const m of novas){
                const ordem=String(m?.text||'').trim().toLowerCase();
                if(!comandos.has(ordem)||!d.membros.some(x=>x.nick===m.nick))continue;
                const key='arcGrupoOrdem:'+d.chave+ordem;
                let prev=null;try{prev=JSON.parse(storage.getItem(key)||'null');}catch(_){}
                const seq=Number(m.seq);
                if(prev&&(agora()-prev.em<10000||seq>0&&seq===prev.seq))continue;
                storage.setItem(key,JSON.stringify({em:agora(),seq}));
                agir(d,ordem);
                if(reiniciando)return;
            }
            if(!pendente)return;
            const lider=d.membros.find(x=>x.leader||x.nick===d.p.party()?.leader);
            if(pendente.chave!==canal||agora()>pendente.ate||lider?.nick!==pendente.lider){
                pendente=null;rt.log('Grupo · @vem expirou ou a liderança mudou');return;
            }
            if(!rt.core||!rt.motores.upar||rt.emEncontro()||rt.core.bloqueado())return;
            const trocar=rt.config.modo!=='upar'||rt.atividadeAtual()!=='upar'||rt.config.agendaAtiva;
            const resultado=rt.motores.upar.follow(lider.nick===d.eu?'followOff':'vem');
            if(lider.nick!==d.eu&&!resultado.startsWith('Follow ligado'))return;
            rt.log('Grupo · @vem · Upar com '+lider.nick);
            if(trocar){
                rt.salvar({...rt.config,modo:'upar',agendaAtiva:false});
                storage.setItem('vtAgendaRetomar','1');
                reiniciando=true;recarregar();
            }else rt.core.retomar();
            pendente=null;
        }
        // 3.44.0: manda a mensagem ao chat de Grupo por cliques/teclado fisicos na janela de chat
        // (aba Grupo -> campo -> digitar -> Enter). Sem a ponte, usa arcUI.chat.send como antes.
        function chatGrupoFisico(msg,doc=globalThis.document){
            const A=globalThis.VTAHK;
            if(typeof A?.clique!=='function'||typeof A?.digitar!=='function'||!doc)return false;
            const tab=()=>Array.from(doc.querySelectorAll('.rch-tab')).find(e=>e.offsetParent&&/^Grupo/i.test((e.innerText||'').trim()));
            const campo=()=>Array.from(doc.querySelectorAll('.rch-campo')).find(e=>e.offsetParent);
            const espera=ms=>new Promise(r=>setTimeout(r,ms));
            (async()=>{
                try{
                    const t=tab();
                    if(t&&!t.classList.contains('is-on')){await A.clique(t);await espera(400);}
                    const c=campo();if(!c)return;
                    await A.clique(c);await espera(120);
                    const ok=await A.digitar(msg);if(!ok)return;
                    await espera(80);
                    await A.tecla('Enter','Enter');
                }catch(_){}
            })();
            return true;
        }
        function enviar(ordem){
            const d=dados();
            if(!d)return 'Sem grupo ativo. Nenhuma mensagem enviada.';
            if(!comandos.has(ordem)||reiniciando)return 'Comando indisponível.';
            conferir();
            if(reiniciando)return 'O jogo não aceitou o envio ao Grupo.';
            if(chatGrupoFisico(ordem))return ordem+' encaminhado ao chat de Grupo. A execução depende da entrega pelo jogo.';
            return 'Ponte AHK indisponível; mensagem não enviada ao Grupo.';
        }
        return {conferir,enviar};
    }
    // Remove marcas de ordens com mais de um dia. Sem isso, cada grupo deixava chaves para sempre.
    function limparOrdensGrupo(storage, agora=Date.now()) {
        let removidas=0;
        try{
            for(let i=storage.length-1;i>=0;i--){
                const k=storage.key(i);
                if(!k||!k.startsWith('arcGrupoOrdem:'))continue;
                let em=0;try{em=+JSON.parse(storage.getItem(k)||'null')?.em||0;}catch(_){}
                if(!(agora-em<86400000)){storage.removeItem(k);removidas++;}
            }
        }catch(_){}
        return removidas;
    }
    function iniciarGrupo(rt) {
        if(!rt||rt.ordensGrupo)return;
        limparOrdensGrupo(localStorage);
        const pagina=typeof unsafeWindow==='undefined'?window:unsafeWindow;
        const ctrl=rt.ordensGrupo=controleGrupo(rt,pagina,localStorage,()=>setTimeout(()=>location.reload(),1200));
        const ler=()=>{try{ctrl.conferir();}catch(e){rt.log('Grupo · '+e.message);}};
        ler();setInterval(ler,500);
    }
    function entenderComando(texto) {
        const ordem=String(texto).trim().toLowerCase();
        if(ordem==='/vem'||ordem==='/f5')return ordem==='/vem'?'grupoVem':'grupoF5';
        if(/^\/(vem|f5)\b/.test(ordem))return null;
        const t = semAcento(texto).replace(/[!.,;:]+/g, ' ').replace(/\s+/g, ' ').trim();
        if(/^\/follow\b/.test(t))return ({'/follow':'follow','/follow on':'follow','/follow off':'followOff','/follow status':'followStatus'})[t]||null;
        const exato = t.match(/^\/(\w+)/);
        if (exato) {
            const c = exato[1];
            const mapa = { rel: 'relatorio', relatorio: 'relatorio', resumo: 'relatorio', status: 'status', chat: 'chat', ajuda: 'ajuda', help: 'ajuda',
                desligar: 'desligar', off: 'desligar', parar: 'desligar', stop: 'desligar', ligar: 'ligar', on: 'ligar', start: 'ligar',
                f5: 'f5', refresh: 'f5', reload: 'f5', recarregar: 'f5' };
            if (mapa[c]) return mapa[c];
        }
        if (!t.includes('?')) for (const [nome, re] of ACOES) if (re.test(t)) return nome;
        for (const [nome, re] of INTENCOES) if (re.test(t)) return nome;
        return null;
    }
    function botaoLiga(doc) { return doc.querySelector('#vtbox-liga'); }
    function responderComando(texto, doc = document, storage = localStorage) {
        const cmd = entenderComando(texto);
        if(cmd==='grupoVem'||cmd==='grupoF5'){
            const ctrl=globalThis.VTRuntime?.ordensGrupo;
            return {titulo:'ARC · Grupo',corpo:ctrl?.enviar(cmd==='grupoVem'?'@vem':'@f5')||'Grupo indisponível.'};
        }
        if(cmd?.startsWith('follow')){
            const motor=globalThis.VTRuntime?.motores?.upar;
            return {titulo:'ARC · Follow',corpo:motor?.follow?.(cmd)||'Aguardando o módulo Upar.'};
        }
        if (cmd === 'status') {
            const s = saudeAtual(doc);
            return { titulo: 'ARC · ' + s.rotulo.toLowerCase(), corpo: montarStatus(doc, storage), alerta: s.ok ? false : s.rotulo === 'DESLIGADO' ? 'desligado' : true };
        }
        if (cmd === 'relatorio') return { titulo: 'ARC · relatório', corpo: montarRelatorio(storage) };
        if (cmd === 'chat') return { titulo: 'ARC · chat', corpo: montarChat() };
        if (cmd === 'desligar' || cmd === 'ligar') {
            const b = botaoLiga(doc), ligado = !!b?.classList.contains('on');
            if (!b) return { titulo: 'ARC · erro', corpo: 'Não achei o botão liga do painel.' };
            if (ligado === (cmd === 'ligar')) return { titulo: 'ARC · ' + (ligado ? 'já estava ligado' : 'já estava desligado'), corpo: montarStatus(doc, storage) };
            VTAHK.clique(b);
            return { titulo: 'ARC · ' + (cmd === 'ligar' ? 'liguei o bot' : 'desliguei o bot'), corpo: cmd === 'ligar' ? 'Bot ligado pelo celular. Peça o status daqui a 1–2 min para ver se ele voltou a trabalhar.' : 'Bot desligado pelo celular. O personagem fica parado até você ligar de novo.' };
        }
        if (cmd === 'f5') return { titulo: 'ARC · recarregando', corpo: 'Recarregando a página (F5). Aviso aqui quando voltar, em cerca de 1 min.', recarregar: true };
        return { titulo: 'ARC · comandos', corpo: (cmd === 'ajuda' ? '' : 'Não entendi "' + String(texto).slice(0, 40) + '".\n') + AJUDA };
    }

    // Botões na notificação: um toque publica o comando no tópico -cmd (o ntfy faz o POST pelo celular).
    function botoes(cmdTopico, alerta = false, grupo = '') {
        if (grupo === 'consultas') alerta = false;
        const lista = grupo === 'follow' ? [['Seguir','/follow'],['Status','/follow status'],['Parar de seguir','/follow off']]
            : grupo === 'controle' ? [['Ligar', '/ligar'], ['Desligar', '/desligar'], ['F5 local', '/reload']]
            : alerta === 'desligado' ? [['Status', '/status'], ['Ligar', '/ligar'], ['F5 local', '/reload']]
            : alerta ? [['Status', '/status'], ['F5 local', '/reload'], ['Desligar', '/desligar']]
            : [['Status', '/status'], ['Relatório', '/relatorio'], ['Chat', '/chat']];
        return lista.map(([label, body]) =>
            ({ action: 'http', label, url: 'https://ntfy.sh/' + encodeURIComponent(cmdTopico), method: 'POST', body, clear: grupo !== 'controle' }));
    }
    function publicar(topico, titulo, corpo, cmdTopico, alerta = false, grupo = '') {
        const msg = { topic: topico, title: titulo, message: corpo.slice(0, 3800), tags: [alerta ? 'warning' : 'robot'], priority: alerta ? 4 : 3 };
        if (cmdTopico) msg.actions = botoes(cmdTopico, alerta, grupo);
        GM_xmlhttpRequest({
            method: 'POST', url: 'https://ntfy.sh/', timeout: 10000,
            headers: { 'Content-Type': 'application/json' },
            data: JSON.stringify(msg),
        });
    }

    const comandosLigados = () => gmLer('cmdLigado', true) !== false;
    function verificarComandos(doc = document, storage = localStorage) {
        const cmdTopico = topicoComandos(storage), destino = topicoAvisos(storage);
        if (!comandosLigados() || !cmdTopico) return;
        const inicio = gmLer('cmdSessao', 0);
        GM_xmlhttpRequest({
            method: 'GET', timeout: 15000, nocache: true,
            url: 'https://ntfy.sh/' + encodeURIComponent(cmdTopico) + '/json?poll=1&since=10m',
            onload: (r) => {
                if (r.status !== 200 || !comandosLigados() || inicio !== gmLer('cmdSessao', 0) || cmdTopico !== topicoComandos(storage)) return;
                const data = String(r.responseHeaders || '').match(/^date:[ \t]*([^\r\n]+)/im);
                const dataMs = Date.parse(data?.[1] || '') / 1000;
                // Em XHR cross-origin o cabeçalho Date pode não ser exposto; usa o relógio local como reserva.
                const agora = Number.isFinite(dataMs) ? dataMs : Date.now() / 1000;
                let vistos = [];
                try { vistos = JSON.parse(gmLer('cmdVistos', '[]')); } catch (e) {}
                if (!Array.isArray(vistos)) vistos = [];
                // A primeira consulta ao iniciar ou reativar estabelece a base, sem executar o histórico.
                const base = gmLer('cmdBase', '') !== cmdTopico;
                const ids = new Set(vistos);
                let recarregar = false;
                for (const linha of String(r.responseText || '').split('\n')) {
                    let m; try { m = JSON.parse(linha); } catch (e) { continue; }
                    if (!m || m.event !== 'message' || !m.id || ids.has(m.id)) continue;
                    ids.add(m.id);
                    if (base) continue;
                    // Comando velho (mais de 10 min, ex.: o PC estava dormindo) não executa ação.
                    const velho = !Number.isFinite(m.time) || (Number.isFinite(agora) && (agora - m.time > 600 || m.time > agora + 30));
                    const comando = entenderComando(m.message || '');
                    const acao = ['desligar', 'ligar', 'f5', 'grupoVem', 'grupoF5', 'follow', 'followOff'].includes(comando);
                    const resp = velho && acao
                        ? { titulo: 'ARC · ordem ignorada', corpo: 'Ignorei "' + String(m.message).slice(0, 40) + '": chegou há mais de 10 min. Mande de novo.' }
                        : responderComando(m.message || '', doc, storage);
                    publicar(destino, resp.titulo, resp.corpo, cmdTopico, resp.alerta || false, comando?.startsWith('follow') ? 'follow' : comando === 'status' ? 'consultas' : '');
                    if (comando === 'status') {
                        publicar(destino, 'ARC · controle remoto', 'Ligar, desligar ou recarregar a página.', cmdTopico, false, 'controle');
                    }
                    if (resp.recarregar) recarregar = true;
                }
                // grava antes de recarregar, senão o mesmo /f5 seria lido de novo depois do F5
                gmGravar('cmdVistos', JSON.stringify([...ids].slice(-3000)));
                gmGravar('cmdBase', cmdTopico);
                if (recarregar) {
                    gmGravar('cmdRefreshPend', Date.now());
                    setTimeout(() => (doc.defaultView || window).location.reload(), 2500);
                }
            },
        });
    }

    function integrarComandos(doc = document) {
        if (doc.querySelector('#arc-cmd-sec')) return true;
        const ajustes = doc.querySelector('#vtbox .pag[data-p="ajus"]');
        if (!ajustes) return false;
        const sec = doc.createElement('div');
        sec.id = 'arc-cmd-sec';
        sec.innerHTML = '<div class="sec">Comandos pelo celular</div>' +
            '<label class="tg" id="arc-cmd-tg"><span>Responder comandos<small>/vem e /f5 no Grupo, /reload local, /follow, status, resumo, chat, desligar e ligar — escreva ou use os botões</small></span><i class="sw"></i></label>' +
            '<label class="tg" id="arc-vigia-tg"><span>Recarregar sozinho se parar<small>ligado e sem atividade por 15 min · máx. 3 recargas em 6 h · ignora CAPTCHA, lutas e esperas</small></span><i class="sw"></i></label>' +
            '<div class="lin"><span>Mande no tópico</span><span id="arc-cmd-topico" style="user-select:text">–</span></div>';
        ajustes.appendChild(sec);
        const desenhar = () => {
            sec.querySelector('#arc-cmd-tg .sw').classList.toggle('on', comandosLigados());
            sec.querySelector('#arc-vigia-tg .sw').classList.toggle('on', vigiaLigada());
            sec.querySelector('#arc-cmd-topico').textContent = topicoComandos() || 'defina o tópico ntfy acima';
        };
        sec.querySelector('#arc-cmd-tg').addEventListener('click', (e) => {
            e.preventDefault();
            gmGravar('cmdLigado', !comandosLigados());
            gmGravar('cmdSessao', Number(gmLer('cmdSessao', 0)) + 1);
            gmGravar('cmdBase', '');
            desenhar();
        });
        sec.querySelector('#arc-vigia-tg').addEventListener('click', (e) => {
            e.preventDefault();
            gmGravar('vigiaLigada', !vigiaLigada());
            desenhar();
        });
        desenhar();
        setInterval(desenhar, 3000);
        return true;
    }

    function iniciarComandos(doc = document) {
        setTimeout(() => verificarComandos(doc), 3000);
        setInterval(() => verificarComandos(doc), INTERVALO_COMANDOS);
    }

    return { VERSAO, marcarVersao, decidirVigia, iniciarVigia, topicoSeguro, limparOrdensGrupo, controleGrupo, iniciarGrupo, integrarPainel, integrarChat, integrarComandos, iniciarComandos, responderComando, entenderComando, botoes, avaliarSaude, fotoAtividade, monitorarAtividade, montarStatus, montarRelatorio, verificarComandos, verificarOCR, atualizarSaude, integrarFarmPocoes, aplicarModoPendente, iniciarAutomaticoSeNecessario, verificarERetomarOCR, monitorarOCR };
});
}

(function () {
  'use strict';
  const rnd = (a, b) => a + Math.random() * (b - a);
  const chance = (p) => Math.random() < p;

  function ehEventoMouse(ev) {
    try {
      if (typeof MouseEvent !== 'undefined' && ev instanceof MouseEvent) return true;
    } catch (e) {}
    const nome = ev && ev.constructor && ev.constructor.name;
    return nome === 'MouseEvent' || nome === 'PointerEvent';
  }

  function alvosDispatch() {
    const alvos = [];
    const adicionar = (win) => {
      try {
        const proto = win && win.EventTarget && win.EventTarget.prototype;
        if (!proto || typeof proto.dispatchEvent !== 'function') return;
        if (alvos.some((a) => a.proto === proto)) return;
        alvos.push({ proto, orig: proto.dispatchEvent });
      } catch (e) {}
    };
    adicionar(window);
    try {
      for (let i = 0; i < window.frames.length; i++) adicionar(window.frames[i]);
    } catch (e) {}
    return alvos;
  }

  function visto(ctx, el, tipo) {
    const s = ctx.vistos.get(el);
    return !!s && s.has(tipo);
  }
  function marcar(ctx, el, tipo) {
    let s = ctx.vistos.get(el);
    if (!s) { s = new Set(); ctx.vistos.set(el, s); }
    s.add(tipo);
  }

  function coordsDe(el, ev, ctx) {
    const x = Number(ev.clientX), y = Number(ev.clientY);
    if (Number.isFinite(x) && Number.isFinite(y) && (x !== 0 || y !== 0)) {
      const ponto = { x, y };
      if (el) ctx.pontos.set(el, ponto);
      return ponto;
    }
    if (el && ctx.pontos.has(el)) return ctx.pontos.get(el);
    if (!el || typeof el.getBoundingClientRect !== 'function') return null;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    const ponto = {
      x: Math.round(r.left + r.width * (0.35 + Math.random() * 0.3)),
      y: Math.round(r.top + r.height * (0.35 + Math.random() * 0.3)),
    };
    ctx.pontos.set(el, ponto);
    return ponto;
  }

  function iniciarEvento(ev, c) {
    const tipo = ev.type;
    const down = /down$/.test(tipo);
    const up = /up$/.test(tipo) || tipo === 'click' || tipo === 'dblclick' || tipo === 'auxclick';
    let buttons = ev.buttons;
    if (down && !buttons) buttons = 1;
    if (up && buttons == null) buttons = 0;
    let offX = 0, offY = 0;
    try {
      const view = ev.view;
      if (view && Number.isFinite(view.screenX)) { offX = view.screenX; offY = view.screenY; }
      else { offX = Number(window.screenX) || 0; offY = Number(window.screenY) || 0; }
    } catch (e) {}
    const init = {
      bubbles: ev.bubbles, cancelable: ev.cancelable, composed: ev.composed,
      view: ev.view || window,
      detail: ev.detail || (tipo === 'click' ? 1 : 0),
      relatedTarget: ev.relatedTarget ?? null,
      screenX: (ev.screenX || ev.screenY) ? ev.screenX : c.x + offX,
      screenY: (ev.screenX || ev.screenY) ? ev.screenY : c.y + offY,
      clientX: c.x, clientY: c.y,
      ctrlKey: !!ev.ctrlKey, shiftKey: !!ev.shiftKey, altKey: !!ev.altKey, metaKey: !!ev.metaKey,
      button: Number.isFinite(ev.button) ? ev.button : 0,
      buttons,
    };
    const ehPointer = (typeof PointerEvent !== 'undefined' && ev instanceof PointerEvent) ||
      !!(ev.constructor && ev.constructor.name === 'PointerEvent');
    if (ehPointer) {
      init.pointerId = 1;
      init.pointerType = ev.pointerType || 'mouse';
      init.isPrimary = true;
      init.width = ev.width ?? 1;
      init.height = ev.height ?? 1;
      init.pressure = ev.pressure || (down ? 0.5 : 0);
      init.tangentialPressure = ev.tangentialPressure || 0;
      init.tiltX = ev.tiltX || 0;
      init.tiltY = ev.tiltY || 0;
      init.twist = ev.twist || 0;
    }
    return init;
  }

  function despachar(orig, alvo, ev, ctx) {
    if (!ev || ev.isTrusted || typeof ev.type !== 'string' || !ehEventoMouse(ev)) return orig.call(alvo, ev);
    const el = alvo && alvo.nodeType === 1 ? alvo : (ev.target && ev.target.nodeType === 1 ? ev.target : null);
    const c = coordsDe(el, ev, ctx);
    if (!c) return orig.call(alvo, ev);
    const Ctor = ev.constructor;
    if (typeof Ctor !== 'function') return orig.call(alvo, ev);
    const init = iniciarEvento(ev, c);
    const tipo = ev.type;
    if (el) {
      const pointer = /^pointer/.test(tipo);
      const mouse = /^mouse/.test(tipo);
      const pre = pointer ? 'pointerover' : mouse ? 'mouseover' : '';
      const mov = pointer ? 'pointermove' : mouse ? 'mousemove' : '';
      if (pre && tipo === mov) {
        if (!visto(ctx, el, pre)) {
          const initOver = Object.assign({}, init, { buttons: 0, pressure: 0 });
          orig.call(alvo, new Ctor(pre, initOver));
          marcar(ctx, el, pre);
        }
      } else if (pre && (tipo === 'pointerdown' || tipo === 'mousedown')) {
        if (!visto(ctx, el, mov)) {
          const initOver = Object.assign({}, init, { buttons: 0, pressure: 0 });
          if (!visto(ctx, el, pre)) {
            orig.call(alvo, new Ctor(pre, initOver));
            marcar(ctx, el, pre);
          }
          orig.call(alvo, new Ctor(mov, initOver));
          marcar(ctx, el, mov);
        } else if (!visto(ctx, el, pre)) {
          const initOver = Object.assign({}, init, { buttons: 0, pressure: 0 });
          orig.call(alvo, new Ctor(pre, initOver));
          marcar(ctx, el, pre);
        }
      }
      marcar(ctx, el, tipo);
    }
    return orig.call(alvo, new Ctor(tipo, init));
  }

  let profundidade = 0;
  function executarHumano(fn) {
    if (typeof fn !== 'function') return;
    if (profundidade > 0) {
      profundidade++;
      try { return fn(); } finally { profundidade--; }
    }
    const alvos = alvosDispatch();
    if (!alvos.length) return fn();
    const ctx = { vistos: new WeakMap(), pontos: new WeakMap() };
    profundidade++;
    for (const a of alvos) {
      a.proto.dispatchEvent = function (ev) {
        try { return despachar(a.orig, this, ev, ctx); }
        catch (e) { return a.orig.call(this, ev); }
      };
    }
    try { return fn(); }
    finally {
      for (const a of alvos) { try { a.proto.dispatchEvent = a.orig; } catch (e) {} }
      profundidade--;
    }
  }

  let vtEnvolvido = false;
  function envolverVTAHK() {
    if (vtEnvolvido) return;
    const A = typeof window !== 'undefined' ? window.VTAHK : null;
    if (!A) return;
    const indices = { clique: 1, menuContexto: 1, cliquePonto: 3, tecla: 2, teclaDown: 2, teclaUp: 2 };
    let algum = false;
    for (const [nome, indice] of Object.entries(indices)) {
      const orig = A[nome];
      if (typeof orig !== 'function') continue;
      A[nome] = function (...args) {
        const falha = args[indice];
        if (typeof falha === 'function') args[indice] = (...a) => executarHumano(() => falha(...a));
        return orig.apply(this, args);
      };
      algum = true;
    }
    if (algum) vtEnvolvido = true;
  }

  function acharRuntime() {
    return window.VTRuntime || window.vtRuntime || window.ARCCompletoRuntime || null;
  }

  // Reduz a assinatura no page JS: os nomes continuam acessiveis, mas saem de Object.keys(window).
  function esconderGlobais() {
    const nomes = ['VTAHK', 'VTRuntime', 'ARCCompletoFarm', 'ARCCompletoModos', 'ARCCompletoPainel',
      'ARCPrepararBuild', 'ARCDungeonModelo', 'ARC_DG_MODELOS_EMBUTIDOS', 'GM_getValue', 'GM_setValue',
      'GM_deleteValue', 'GM_listValues', 'GM_xmlhttpRequest', 'GM_info', 'unsafeWindow'];
    for (const nome of nomes) {
      try {
        const d = Object.getOwnPropertyDescriptor(window, nome);
        if (d && d.configurable && d.enumerable) Object.defineProperty(window, nome, { ...d, enumerable: false });
      } catch (e) {}
    }
  }

  envolverVTAHK();
  esconderGlobais();
  const ATIVIDADES_PAUSA_SEGURAS = new Set(['globais', 'mapa', 'upar', 'chefesXP', 'pocoes']);

  const iv = setInterval(() => {
    const RT = acharRuntime();
    envolverVTAHK();
    if (!RT || RT.__vtHum) return;
    RT.__vtHum = true;
    clearInterval(iv);

    // 3.44.0: pausa temporaria sem mexer em cfg.ligado (antes gravava false e o timeout religava
    // o bot mesmo depois de uma parada manual). Fica num portao proprio em canAct/enabled.
    let pausaAte = 0;
    try {
      const esperarOrig = RT.esperar.bind(RT);
      RT.esperar = (ms, modos, ocupado) => {
        const f = ms < 120 ? rnd(0.6, 2.4) : ms < 800 ? rnd(0.75, 1.6) : rnd(0.85, 1.45);
        return esperarOrig(Math.round(ms * f), modos, ocupado);
      };
      const canActOrig = RT.canAct.bind(RT);
      RT.canAct = (modos) => Date.now() >= pausaAte && canActOrig(modos);
      if (typeof RT.enabled === 'function') {
        const enabledOrig = RT.enabled.bind(RT);
        RT.enabled = (modos) => Date.now() >= pausaAte && enabledOrig(modos);
      }
      // Para o motor/telemetria saberem que e pausa temporaria (sem alterar o que o usuario salvou).
      Object.defineProperty(RT, 'pausaTemporaria', { get: () => Date.now() < pausaAte, configurable: true });
    } catch (e) {}
    // 3.44.0: se o bot for pausado/desligado ou entrar em pausa temporaria com uma tecla segurada
    // (setas/teclas de movimento), solta pelo AHK. O blur/watchdog da ponte tambem cobre perda de foco.
    setInterval(() => {
      try {
        const cfg = RT.core && RT.core.cfg;
        const A = typeof window !== 'undefined' ? window.VTAHK : null;
        const estado = A && typeof A._estado === 'function' ? A._estado() : null;
        if (estado && estado.presas && estado.presas.length && ((cfg && !cfg.ligado) || Date.now() < pausaAte)) {
          if (typeof A.liberarTeclas === 'function') A.liberarTeclas();
        }
      } catch (e) {}
    }, 300);

    try {
      const atacarOrig = RT.atacar.bind(RT);
      let ultimo = 0;
      RT.atacar = () => {
        const t = Date.now();
        if (t - ultimo < rnd(120, 260)) return;
        if (chance(0.04)) return;
        ultimo = t;
        atacarOrig();
      };
    } catch (e) {}

    const pausaSegura = () => {
      try {
        const core = RT.core, cfg = core && core.cfg;
        if (!cfg || !cfg.ligado) return false;
        if (core.bloqueado && core.bloqueado()) return false;
        if (core.emEncontro && core.emEncontro()) return false;
        if (RT.emEncontro && RT.emEncontro()) return false;
        const atividade = RT.atividadeAtual ? RT.atividadeAtual() : '';
        return ATIVIDADES_PAUSA_SEGURAS.has(atividade);
      } catch (e) { return false; }
    };
    const pausa = () => {
      setTimeout(() => {
        try {
          const core = RT.core, cfg = core && core.cfg;
          if (pausaSegura()) {
            const ms = Math.round(rnd(1500, 9000));
            if (typeof RT.log === 'function') RT.log('Humanizador: pausa de ' + (ms / 1000).toFixed(1) + 's');
            pausaAte = Date.now() + ms;
            try {
              const A = typeof window !== 'undefined' ? window.VTAHK : null;
              if (A && typeof A.liberarTeclas === 'function') A.liberarTeclas();
            } catch (e) {}
            setTimeout(() => {
              if (Date.now() >= pausaAte) pausaAte = 0;
              pausa();
            }, ms);
          } else pausa();
        } catch (e) { pausa(); }
      }, rnd(90000, 300000));
    };
    pausa();

    const atualizarLimites = () => {
      try {
        const cfg = RT.core && RT.core.cfg;
        if (!cfg) return;
        // 3.44.0: respeita exatamente os limites configurados pelo usuario (antes viravam 58-76 / 40-62).
        const numero = (v) => (Number.isFinite(Number(v)) ? Number(v) : v);
        RT.limitesHumanos = { hp: numero(cfg.hp), mp: numero(cfg.mp) };
      } catch (e) {}
    };
    atualizarLimites();
    setInterval(atualizarLimites, 45000);
  }, 500);
})();
