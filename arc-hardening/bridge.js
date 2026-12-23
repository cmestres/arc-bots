(() => {
  // O manifest também casa http, mas a ponte só atende HTTPS.
  const { origin, protocol, hostname } = location;
  if (protocol !== 'https:' || !/^(?:.+\.)?arcmmo\.com$/.test(hostname)) return;
  const allowed = new Set(['http://127.0.0.1:8765/health', 'http://localhost:8765/health']);
  const fail = error => ({ ok: false, status: 0, body: '', error });
  window.addEventListener('message', event => {
    const d = event.data;
    if (event.source !== window || event.origin !== origin || event.ports.length !== 1 ||
        !allowed.has(d?.url) || d.method !== 'GET' || Object.keys(d).length !== 3 ||
        !Number.isInteger(d.timeout) || d.timeout < 1 || d.timeout > 6500) return;
    const port = event.ports[0];
    let done = false;
    const timer = setTimeout(() => finish(fail('BRIDGE_TIMEOUT')), Math.min(5500, d.timeout));
    function finish(result) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try { port.postMessage(result); } finally { port.close(); }
    }
    try {
      chrome.runtime.sendMessage({
        type: 'OCR_HEALTH', timeout: Math.min(4000, d.timeout)
      }).then(r => finish(r ?? fail('NO_REPLY')), () => finish(fail('RUNTIME_ERROR')));
    } catch {
      finish(fail('RUNTIME_ERROR'));
    }
  });
})();
