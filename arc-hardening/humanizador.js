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
