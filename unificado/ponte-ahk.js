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
  // 3.43.141: alguns Chrome/abas nao casam o titulo da pagina no AHK (a janela aparece
  // como "Google Chrome" ou com omnibox aberto). Nesse caso o AHK devolve 400 e a acao
  // e repetida uma vez usando o nome do navegador, que casa com o titulo da janela.
  function tituloAlternativo() {
    try {
      const ua = String((W && W.navigator && W.navigator.userAgent) || '');
      if (/Edg\//.test(ua)) return 'Microsoft Edge';
      if (/OPR\//.test(ua)) return 'Opera';
      if (/Chrome\//.test(ua)) return 'Google Chrome';
      if (/Firefox\//.test(ua)) return 'Mozilla Firefox';
    } catch (_) {}
    return '';
  }
  function comTituloAlternativo(comando) {
    const alt = tituloAlternativo();
    if (!alt) return null;
    const p = String(comando).split('|');
    if (!['C', 'R', 'K', 'D', 'U', 'T'].includes(p[0]) || p.length < 2) return null;
    p[p.length - 1] = alt;
    return p.join('|');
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
  function enviar(comando, tentativa = 0) {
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
            // 400 = AHK recusou (janela/título errado, coordenada inválida, SendInput falhou ou atraso).
            if (status === 400 && tentativa === 0) {
              const alt = comTituloAlternativo(comando);
              if (alt) { enviar(alt, 1).then(fim); return; }
            }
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
  // devicePixelRatio = escala do SO x zoom do navegador.
  // 3.43.97: painel lateral (Claude/DevTools) ancorado a direita encolhe innerWidth sem mover o
  // viewport. A diferenca grande (>64px) nao e moldura simetrica: fica toda a direita.
  // DevTools ancorado embaixo tambem aumenta a sobra vertical; a barra do Chrome fica em ~95 DIP.
  function paraTela(p) {
    const dpr = +W.devicePixelRatio || 1;
    const escalaLo = dpiScale > 0 ? dpiScale : dpr;
    const sx = +W.screenX || 0, sy = +W.screenY || 0;
    const ow = +W.outerWidth || +W.innerWidth || 0;
    const oh = +W.outerHeight || +W.innerHeight || 0;
    const iw = +W.innerWidth || ow, ih = +W.innerHeight || oh;
    const sobraH = Math.max(0, ow * escalaLo - iw * dpr);
    const sobraV = Math.max(0, oh * escalaLo - ih * dpr);
    const lateral = sobraH > 64;
    const barraChrome = Math.min(sobraV, 95 * escalaLo);
    let bordaEsq, bordaTopo;
    if (lateral) {
      bordaEsq = 0;
      bordaTopo = barraChrome;
    } else if (sobraV > 150) {
      bordaEsq = sobraH / 2;
      bordaTopo = barraChrome;
    } else {
      bordaEsq = sobraH / 2;
      bordaTopo = Math.max(0, sobraV - sobraH / 2);
    }
    return {
      x: Math.round(sx * escalaLo + bordaEsq + p.x * dpr),
      y: Math.round(sy * escalaLo + bordaTopo + p.y * dpr),
    };
  }

  function coordenadaElemento(el) {
    if (!el || el.nodeType !== 1 || el.isConnected === false) return null;
    if (el === document.body || el === document.documentElement) return null; // body.click() e um alvo logico, sem botao na tela
    const r = el.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return null;
    // ARC 5.6 (hardening): varia o ponto dentro do elemento em vez de clicar sempre no centro exato.
    const fx = r.width > 8 ? 0.25 + Math.random() * 0.5 : 0.5;
    const fy = r.height > 8 ? 0.25 + Math.random() * 0.5 : 0.5;
    const x = r.left + r.width * fx, y = r.top + r.height * fy;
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
      // 3.43.141: aba visível conta mesmo com a barra de endereço selecionada ou outra janela
      // na frente; o AHK ativa a janela do jogo e o clique devolve o foco para a página.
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

  // 3.43.107: o painel tem filhos com pointer-events:auto; desligar so a raiz nao deixa o clique
  // atravessar. 3.43.156: 1500ms (antes 320ms): com o painel aberto o AHK podia chegar depois
  // de restaurar e o clique físico caía no painel em vez da aba/linha do jogo (Builds).
  function desligarPainel(o) {
    if (!o || !o.style) return;
    const alvos = [o, ...Array.from(o.querySelectorAll ? o.querySelectorAll('*') : [])];
    const antes = alvos.map(e => e.style.pointerEvents);
    for (const e of alvos) e.style.pointerEvents = 'none';
    setTimeout(() => {
      alvos.forEach((e, i) => {
        try { if (e.style.pointerEvents === 'none') e.style.pointerEvents = antes[i] || ''; } catch (_) {}
      });
    }, 1500);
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
          for (const sel of ['vtbox', 'arcbot', 'vtLatBox']) {
            const o = doc.getElementById(sel);
            if (!o || o === el || (o.contains && o.contains(el)) || alvos.includes(o)) continue;
            const or = o.getBoundingClientRect();
            if (pt.x >= or.left && pt.x <= or.right && pt.y >= or.top && pt.y <= or.bottom) alvos.push(o);
          }
          const lat = hit.closest && hit.closest('#vtLatBox');
          if (lat && !alvos.includes(lat)) alvos.push(lat);
          for (const o of alvos) desligarPainel(o);
        }
      }
    } catch (e) {}
  }

  // 3.43.106: clique no chao (cliqueMundo) tambem precisa liberar o painel flutuante quando o
  // ponto projetado cai debaixo dele; senao o clique fisico acerta o painel e o heroi nao anda/minera.
  function liberarPonto(pt) {
    try {
      if (!pt || !document.elementFromPoint) return;
      const alvos = [];
      for (const sel of ['vtbox', 'arcbot', 'vtLatBox']) {
        const o = document.getElementById(sel);
        if (!o) continue;
        const or = o.getBoundingClientRect();
        if (pt.x >= or.left && pt.x <= or.right && pt.y >= or.top && pt.y <= or.bottom) alvos.push(o);
      }
      for (const o of alvos) desligarPainel(o);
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
    const ptop = pontoNoTopo(win, x, y);
    liberarPonto(ptop);
    const p = paraTela(ptop);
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
      const ptop = pontoNoTopo(win, sx, sy);
      // 3.43.174: a HUD do jogo (poções, skills) fica no documento de cima, sobre o iframe.
      // Se o alvo projetado estiver coberto por ela, devolve false para o chamador escolher
      // outro ponto visível; antes o clique físico caía na HUD e o herói não andava.
      try {
        const fe = win.frameElement;
        if (fe && W?.document?.elementFromPoint) {
          const hit = W.document.elementFromPoint(ptop.x, ptop.y);
          if (hit && hit !== fe && !(hit.closest && hit.closest('#vtbox, #arcbot, #vtLatBox'))) return false;
        }
      } catch (_) {}
      liberarPonto(ptop);
      const p = paraTela(ptop);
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
