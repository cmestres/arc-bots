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

  // 3.43.64: NUNCA chama fallback sintetico (isTrusted=false vira real:0 no log de acoes do jogo).
  // Se o AHK estiver fora do ar ou a acao falhar, simplesmente espera/perde aquela acao.
  function enviar(comando) {
    if (!W || online === false) return;
    let terminado = false;
    try {
      requisitar({
        metodo: 'POST', url: BASE + '/acao', timeout: TEMPO_ACAO,
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, data: comando,
        onload: (status) => {
          if (terminado) return;
          terminado = true;
          if (status >= 200 && status < 300) { online = true; return; }
          // 400 = AHK recusou (janela do jogo nao estava ativa); nao vira clique sintetico.
        },
        onerror: () => {
          if (terminado) return;
          terminado = true;
          online = false;
        },
        ontimeout: () => {
          if (terminado) return;
          terminado = true;
        },
      });
    } catch (e) { online = false; }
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
    if (!W) return;
    if (!jogoEmFoco()) return;
    const p = coordenadaElemento(el);
    if (!p) {
      // 3.43.64: link de download (sem tamanho na tela) e o unico caso que ainda usa click() direto;
      // o anchor nao tem rotulo, entao o acoes_log do jogo nao registra real:0.
      try { if (el && String(el.tagName || '').toUpperCase() === 'A' && el.download && typeof el.click === 'function') el.click(); } catch (e) {}
      return;
    }
    // 3.43.59: se o painel do bot cobre o elemento do jogo (ex.: botão Mundo no mapa com o layout largo),
    // deixa o clique físico atravessar o painel por um instante em vez de acertar o próprio painel.
    // 3.43.79: o HUD lateral da Caçada (#vtLatBox, iframe fixo no canto esquerdo) também cobre itens da
    // lista do Mapa do Mundo (ex.: Vilarejo Soterrado) e engolia o clique do teleporte/chefe. Quando o
    // elemento real no ponto do clique é uma dessas coberturas, desliga o pointer-events dela por um instante.
    try {
      const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (r && r.width > 0 && r.height > 0) {
        const doc = el.ownerDocument || document;
        const pt = pontoNoTopo(doc.defaultView || window, r.left + r.width / 2, r.top + r.height / 2);
        const hit = doc.elementFromPoint ? doc.elementFromPoint(pt.x, pt.y) : null;
        const coberto = hit && hit !== el && !(el.contains && el.contains(hit)) && !(hit.contains && hit.contains(el));
        if (coberto) {
          const alvos = [];
          for (const sel of ['vtbox', 'arcbot', 'vtLatBox']) {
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
    enviar('C|' + p.x + '|' + p.y + '|' + tituloJogo());
  }

  function menuContexto(el) {
    if (!W) return;
    if (!jogoEmFoco()) return;
    const p = coordenadaElemento(el);
    if (!p) return;
    enviar('R|' + p.x + '|' + p.y + '|' + tituloJogo());
  }

  function cliquePonto(win, x, y, aoFalhar, botao) {
    if (!W || !Number.isFinite(x) || !Number.isFinite(y)) return;
    if (!jogoEmFoco()) return;
    const p = paraTela(pontoNoTopo(win, x, y));
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) return;
    enviar((botao === 'right' ? 'R' : 'C') + '|' + p.x + '|' + p.y + '|' + tituloJogo());
  }

  function tecla(key, code) {
    const vk = virtualKey(key, code);
    if (!W || !vk) return;
    if (!jogoEmFoco()) return;
    if (online !== false) focarFrameJogo();
    enviar('K|' + vk + '|' + tituloJogo());
  }

  function teclaDown(key, code) {
    const vk = virtualKey(key, code);
    if (!W || !vk) return;
    if (!jogoEmFoco()) return;
    if (online !== false) focarFrameJogo();
    enviar('D|' + vk + '|' + tituloJogo());
  }

  function teclaUp(key, code) {
    const vk = virtualKey(key, code);
    if (!W || !vk) return;
    if (!jogoEmFoco()) return;
    if (online !== false) focarFrameJogo();
    enviar('U|' + vk + '|' + tituloJogo());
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
  api.aguardar = aguardar;
  api.focarFrameJogo = focarFrameJogo;
  api.ping = ping;
  api.virtualKey = virtualKey;
  api.emFoco = jogoEmFoco;
  api._estado = () => ({ online, dpiScale });
  globalThis.VTAHK = api;
  if (W) {
    W.VTAHK = api;
    ping();
    setInterval(ping, 3000);
  }
})();
