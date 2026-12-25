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
    window.GM_info = { script: { name: 'vtbox', version: '1.0.0' }, scriptHandler: 'extension' };
  }
  if (typeof unsafeWindow === 'undefined') {
    window.unsafeWindow = window;
  }
})();
