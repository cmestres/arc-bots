const HEALTH = 'http://127.0.0.1:8765/health';
const fail = error => ({ ok: false, status: 0, body: '', error });

function abaPermitida(url) {
  const { protocol, hostname } = new URL(url);
  return protocol === 'https:' && /^(?:.+\.)?arcmmo\.com$/.test(hostname);
}

async function health(msg, sender) {
  let signal;
  try {
    if (sender.id !== chrome.runtime.id || !sender.tab?.url ||
        !abaPermitida(sender.tab.url))
      return fail('TAB_DENIED');
    if (msg?.type !== 'OCR_HEALTH' || Object.keys(msg).length !== 2 ||
        !Number.isInteger(msg.timeout) || msg.timeout < 1 || msg.timeout > 4000)
      return fail('BAD_REQUEST');

    signal = AbortSignal.timeout(msg.timeout);
    const res = await fetch(HEALTH, {
      method: 'GET', targetAddressSpace: 'loopback', signal,
      credentials: 'omit', redirect: 'error', cache: 'no-store'
    });
    const body = await res.text();
    return { ok: res.ok, status: res.status, body,
      error: res.ok ? null : 'HTTP_' + res.status };
  } catch (err) {
    return fail(signal?.aborted || err?.name === 'TimeoutError'
      ? 'TIMEOUT' : 'FETCH_FAILED');
  }
}

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  health(msg, sender).then(reply, () => reply(fail('INTERNAL_ERROR')));
  return true;
});
