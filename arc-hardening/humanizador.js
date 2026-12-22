(function () {
  'use strict';
  const rnd = (a, b) => a + Math.random() * (b - a);
  const chance = (p) => Math.random() < p;
  const PTR = Math.floor(Math.random() * 900) + 100;

  const origDispatch = EventTarget.prototype.dispatchEvent;
  function coords(el) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return {
      x: Math.round(r.left + r.width * (0.35 + Math.random() * 0.3)),
      y: Math.round(r.top + r.height * (0.35 + Math.random() * 0.3)),
    };
  }
  function opts(ev, c) {
    return {
      bubbles: ev.bubbles, cancelable: ev.cancelable, composed: ev.composed,
      pointerId: PTR, isPrimary: true, pointerType: 'mouse',
      button: ev.button, buttons: ev.buttons,
      clientX: c.x, clientY: c.y, screenX: c.x, screenY: c.y, view: window,
    };
  }

  EventTarget.prototype.dispatchEvent = function (ev) {
    try {
      if ((ev instanceof PointerEvent || ev instanceof MouseEvent) && this instanceof Element && ev.isTrusted === false) {
        const c = coords(this);
        if (c) {
          const Ctor = ev instanceof PointerEvent ? PointerEvent : MouseEvent;
          if (ev.type === 'pointerdown' || ev.type === 'mousedown') {
            const pre = ev.type === 'pointerdown' ? 'pointerover' : 'mouseover';
            const mov = ev.type === 'pointerdown' ? 'pointermove' : 'mousemove';
            const o = opts(ev, c);
            origDispatch.call(this, new Ctor(pre, o));
            origDispatch.call(this, new Ctor(mov, o));
          }
          return origDispatch.call(this, new Ctor(ev.type, opts(ev, c)));
        }
      }
    } catch (e) {}
    return origDispatch.call(this, ev);
  };

  function acharRuntime() {
    return window.VTRuntime || window.vtRuntime || window.ARCCompletoRuntime || null;
  }

  const iv = setInterval(() => {
    const RT = acharRuntime();
    if (!RT || RT.__vtHum) return;
    RT.__vtHum = true;
    clearInterval(iv);

    try {
      const esperarOrig = RT.esperar.bind(RT);
      RT.esperar = (ms, modos, ocupado) => {
        const f = ms < 120 ? rnd(0.6, 2.4) : ms < 800 ? rnd(0.75, 1.6) : rnd(0.85, 1.45);
        return esperarOrig(Math.round(ms * f), modos, ocupado);
      };
    } catch (e) {}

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

    const pausa = () => {
      setTimeout(() => {
        try {
          const core = RT.core;
          const ok = core && core.cfg && core.cfg.ligado && !(core.bloqueado && core.bloqueado());
          if (ok && typeof core.pausar === 'function' && typeof core.retomar === 'function') {
            const ms = Math.round(rnd(1500, 9000));
            if (typeof RT.log === 'function') RT.log('Humanizador: pausa de ' + (ms / 1000).toFixed(1) + 's');
            core.pausar();
            setTimeout(() => { try { core.retomar(); } catch (e) {} pausa(); }, ms);
          } else pausa();
        } catch (e) { pausa(); }
      }, rnd(90000, 300000));
    };
    pausa();

    setInterval(() => {
      try {
        const cfg = RT.core && RT.core.cfg;
        if (!cfg) return;
        cfg.hp = Math.round(rnd(58, 76));
        cfg.mp = Math.round(rnd(40, 62));
      } catch (e) {}
    }, 45000);
  }, 500);
})();
