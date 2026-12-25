const fail = error => ({ ok: false, status: 0, body: '', headers: '', error });
const METODOS = { GET: 1, POST: 1 };
const CABECALHOS = /^(?:content-type|x-arc-audit-token)$/i;

function abaPermitida(url) {
  const { protocol, hostname } = new URL(url);
  return protocol === 'https:' && /^(?:.+\.)?arcmmo\.com$/.test(hostname);
}

// Só os serviços usados pelo bot: AHK local (8766), OCR local (8765) e ntfy.sh.
// Assim uma página não usa o service worker como proxy arbitrário.
function urlPermitida(valor) {
  let u;
  try { u = new URL(valor); } catch (e) { return false; }
  if (u.protocol === 'https:' && u.hostname === 'ntfy.sh' && !u.port) return true;
  if (u.protocol !== 'http:' || !['127.0.0.1', 'localhost'].includes(u.hostname)) return false;
  if (u.port === '8765') return u.pathname === '/health' || u.pathname === '/solve';
  if (u.port === '8766') return u.pathname === '/ping' || u.pathname === '/acao';
  return false;
}

async function requisitar(msg, sender) {
  let signal;
  try {
    if (sender.id !== chrome.runtime.id || !sender.tab?.url || !abaPermitida(sender.tab.url))
      return fail('TAB_DENIED');
    if (msg?.type !== 'GM_REQUEST' || typeof msg.url !== 'string' || !urlPermitida(msg.url) ||
        !METODOS[msg.method] || !Number.isInteger(msg.timeout) || msg.timeout < 1 || msg.timeout > 25000)
      return fail('BAD_REQUEST');
    if (msg.headers != null && (typeof msg.headers !== 'object' || Array.isArray(msg.headers)))
      return fail('BAD_HEADERS');
    if (msg.data != null && (typeof msg.data !== 'string' || msg.data.length > 1000000))
      return fail('BAD_BODY');
    const headers = {};
    for (const [k, v] of Object.entries(msg.headers || {})) {
      if (!CABECALHOS.test(k) || typeof v !== 'string') return fail('BAD_HEADERS');
      headers[k] = v;
    }
    signal = AbortSignal.timeout(msg.timeout);
    const u = new URL(msg.url);
    const loopback = u.hostname === '127.0.0.1' || u.hostname === 'localhost';
    const init = {
      method: msg.method, headers, credentials: 'omit', redirect: 'follow', cache: 'no-store', signal,
    };
    if (loopback) init.targetAddressSpace = 'loopback';
    if (msg.method !== 'GET' && typeof msg.data === 'string') init.body = msg.data;
    const res = await fetch(msg.url, init);
    const body = await res.text();
    const linhas = [];
    res.headers.forEach((v, k) => linhas.push(k + ': ' + v));
    return { ok: res.ok, status: res.status, body, headers: linhas.join('\r\n'), error: null };
  } catch (err) {
    return fail(signal?.aborted || err?.name === 'TimeoutError' ? 'TIMEOUT' : 'FETCH_FAILED');
  }
}

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg?.type !== 'GM_REQUEST') return false;
  requisitar(msg, sender).then(reply, () => reply(fail('INTERNAL_ERROR')));
  return true;
});
