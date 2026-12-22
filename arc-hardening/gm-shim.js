(function () {
  'use strict';
  const P = 'gmshim:';
  window.GM_getValue = function (k, d) {
    try { const v = localStorage.getItem(P + k); return v === null ? d : JSON.parse(v); }
    catch (e) { return d; }
  };
  window.GM_setValue = function (k, v) {
    try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {}
  };
  window.GM_deleteValue = function (k) {
    try { localStorage.removeItem(P + k); } catch (e) {}
  };
  window.GM_listValues = function () {
    const r = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.indexOf(P) === 0) r.push(k.slice(P.length));
    }
    return r;
  };
  // No mundo MAIN, mantenha as restrições de origem e de rede do navegador.
  window.GM_xmlhttpRequest = function (opts) {
    const xhr = new XMLHttpRequest();
    xhr.onload = () => opts.onload?.(xhr);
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
  window.GM_info = { script: { name: 'vtbox', version: '1.0.0' }, scriptHandler: 'extension' };
  window.unsafeWindow = window;
})();
