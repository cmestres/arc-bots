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
  const OCR_HEALTH = 'http://127.0.0.1:8765/health';

  // A ponte só atende HTTPS, no domínio principal ou em subdomínios.
  const HOST_DO_JOGO = /^(?:.+\.)?arcmmo\.com$/.test(location.hostname);
  const PONTE_OCR = HOST_DO_JOGO && location.protocol === 'https:';

  function consultarSaude(opts) {
    const timeout = Math.min(6500, Math.ceil(Number(opts.timeout)) || 6500);
    let channel, timer, done = false;
    function finish(error, status = 0, body = '') {
      if (done) return;
      done = true;
      clearTimeout(timer);
      channel?.port1.close();
      const cb = !error ? opts.onload :
        error === 'ABORTED' ? opts.onabort ?? opts.onerror :
        error.endsWith('TIMEOUT') ? opts.ontimeout ?? opts.onerror :
        opts.onerror ?? opts.ontimeout;
      cb?.({ status, responseText: body, response: body, error });
    }
    try {
      channel = new MessageChannel();
      timer = setTimeout(() => finish('SHIM_TIMEOUT'), timeout);
      channel.port1.onmessageerror = () => finish('INVALID_REPLY');
      channel.port1.onmessage = ({ data: r }) => {
        if (typeof r?.ok !== 'boolean' || !Number.isInteger(r.status) ||
            typeof r.body !== 'string' ||
            (r.ok ? r.error !== null : typeof r.error !== 'string' || !r.error))
          return finish('INVALID_REPLY');
        finish(r.error, r.status, r.body);
      };
      window.postMessage({ url: opts.url, method: 'GET', timeout },
        location.origin, [channel.port2]);
    } catch {
      queueMicrotask(() => finish('DISPATCH_FAILED'));
    }
    return { abort() { finish('ABORTED'); } };
  }

  if (typeof GM_xmlhttpRequest !== 'function') {
    if (HOST_DO_JOGO && !PONTE_OCR) {
      console.warn('[vtbox] Página em HTTP: a ponte do OCR exige HTTPS. Abra o jogo com https://.');
    }
    window.GM_xmlhttpRequest = function (opts) {
      if (PONTE_OCR &&
          String(opts.method || 'GET').toUpperCase() === 'GET' &&
          (opts.url === OCR_HEALTH ||
           opts.url === 'http://localhost:8765/health')) {
        return consultarSaude(opts);
      }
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
    window.GM_info = { script: { name: 'vtbox', version: '1.0.0' }, scriptHandler: 'extension' };
  }
  if (typeof unsafeWindow === 'undefined') {
    window.unsafeWindow = window;
  }
})();
