(() => {
  // O manifest também casa http, mas a ponte só atende HTTPS.
  const { origin, protocol, hostname } = location;
  if (protocol !== 'https:' || !/^(?:.+\.)?arcmmo\.com$/.test(hostname)) return;
  const fail = error => ({ ok: false, status: 0, body: '', headers: '', error });
  const CAMPOS = new Set(['type', 'url', 'method', 'headers', 'data', 'timeout']);
  window.addEventListener('message', event => {
    const d = event.data;
    if (event.source !== window || event.origin !== origin || event.ports.length !== 1) return;
    if (!d || d.type !== 'GM_REQUEST' || typeof d.url !== 'string' ||
        (d.method !== 'GET' && d.method !== 'POST') ||
        !Number.isInteger(d.timeout) || d.timeout < 1 || d.timeout > 25000 ||
        !d.headers || typeof d.headers !== 'object' || Array.isArray(d.headers) ||
        typeof d.data !== 'string' || Object.keys(d).some(k => !CAMPOS.has(k))) return;
    const port = event.ports[0];
    let done = false;
    const timer = setTimeout(() => finish(fail('BRIDGE_TIMEOUT')), Math.min(26000, d.timeout + 1500));
    function finish(result) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try { port.postMessage(result); } finally { port.close(); }
    }
    try {
      chrome.runtime.sendMessage({
        type: 'GM_REQUEST', url: d.url, method: d.method,
        headers: d.headers, data: d.data, timeout: d.timeout,
      }).then(r => finish(r ?? fail('NO_REPLY')), () => finish(fail('RUNTIME_ERROR')));
    } catch {
      finish(fail('RUNTIME_ERROR'));
    }
  });
})();
