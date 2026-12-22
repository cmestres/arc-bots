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
  window.GM_info = { script: { name: 'vtbox', version: '1.0.0' }, scriptHandler: 'extension' };
  window.unsafeWindow = window;
})();
