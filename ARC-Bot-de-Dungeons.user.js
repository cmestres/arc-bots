// ==UserScript==
// @name         ARC - Bot de Dungeons
// @namespace    arc-bot-dungeons
// @version      1.8.0
// @description  Faz as dungeons sozinho: pega moedas, baús, alavancas (na ordem certa), runas, câmara secreta e chefe; entra de novo até acabar as chaves e avisa no ntfy.
// @match        *://arcmmo.com/*
// @match        *://*.arcmmo.com/*
// @run-at       document-idle
// @grant        GM_xmlhttpRequest
// @connect      ntfy.sh
// @noframes
// ==/UserScript==

(function () {
  'use strict';
  const root = (typeof unsafeWindow !== 'undefined') ? unsafeWindow : window;
  const doc = root.document;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const agora = () => Date.now();

  // ====================== CONFIG ======================
  const CFG_KEY = 'arc_dgbot_cfg_v1', EST_KEY = 'arc_dgbot_estado_v1';
  const cfgPadrao = {
    dungeon: 'fornalha',     // chave em ARC_DUNGEON.lista
    hpPct: 70,               // bebe poção de vida abaixo disso
    mpPct: 50,               // bebe poção de mana abaixo disso
    stPct: 40,               // bebe poção de resistência (stamina) abaixo disso
    teclaHp: '1', teclaSt: '2', teclaMp: '3',
    skillsChefe: '4,5,6,7,q,e', // no chefe, além do automático, solta essas skills
    buffsChefe: 'z,x',          // e esses reforços (cada um assim que fica pronto)
    maxRuns: 0,              // 0 = até acabar as chaves
    pararReliquia: true,     // para quando tiver 6 essências + 1 receita da relíquia na mochila
    ntfyTopico: '',
    ntfyCadaRun: false,      // avisa também a cada dungeon concluída
    assist: false,           // v1.1: modo Assistência (você anda; o bot solta skills e bebe poções)
  };
  // Dungeons já mapeadas: o automático só mostra e só entra nestas. Cada dungeon nova entra aqui depois de
  // uma run feita na mão com o Claude observando (Tumba, etc. têm estátuas, selos e câmaras próprias).
  const SUPORTADAS = ['fornalha', 'tumba'];   // v1.5.0: Tumba do Faraó (experimental)
  // Ordem das runs gravadas (ids do mapa do jogo). Tumba: run do VIRUS em 16/12 (~4 min, 100%).
  const ROTAS = {
    tumba: ['M1', 'B1', 'A1', 'A2', 'Q1', 'M7', 'B8', 'W1', 'B2', 'Q2', 'M2', 'W2', 'B3',
            'A5', 'A3', 'A7', 'A6', 'A4', 'Q3', 'M3', 'M4', 'B4', 'A9', 'Q5', 'M5', 'B5', 'A8', 'W3', 'B10',
            'B6', 'Q4', 'A10', 'M6', 'AS', 'M8', 'B9', 'Q6', 'Q7', 'Q8', 'Q9', 'B7'],
  };
  let cfg = Object.assign({}, cfgPadrao, lerJSON(CFG_KEY, {}));
  if (!SUPORTADAS.includes(cfg.dungeon)) cfg.dungeon = SUPORTADAS[0];
  if (!cfg.ntfyTopico) { cfg.ntfyTopico = 'arc-dg-' + Math.random().toString(36).slice(2, 10); salvaCfg(); }
  function lerJSON(k, d) { try { return JSON.parse(root.localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function salvaCfg() { try { root.localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) {} }

  // estado persistente (sobrevive a recarregar a página)
  let est = Object.assign({ ligado: false, runs: 0, ok: 0, falhas: 0, inicio: 0 }, lerJSON(EST_KEY, {}));
  function salvaEst() { try { root.localStorage.setItem(EST_KEY, JSON.stringify(est)); } catch (e) {} }

  // ====================== LOG / NTFY ======================
  const logs = [];
  function log(m) { const s = new Date().toLocaleTimeString().slice(0, 8) + ' ' + m; logs.push(s); if (logs.length > 300) logs.shift(); ui.log(s); try { root.console.log('[DG-BOT] ' + m); } catch (e) {} }
  function ntfy(titulo, msg, tags) {
    if (!cfg.ntfyTopico) return;
    const url = 'https://ntfy.sh/' + encodeURIComponent(cfg.ntfyTopico);
    const headers = { 'Title': semAcento(titulo), 'Tags': tags || 'crossed_swords', 'Priority': 'high' };
    try {
      if (typeof GM_xmlhttpRequest === 'function') GM_xmlhttpRequest({ method: 'POST', url, data: msg, headers });
      else fetch(url, { method: 'POST', body: msg, headers });
    } catch (e) { log('ntfy falhou: ' + e.message); }
  }
  const semAcento = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, ''); // header HTTP não aceita acento

  // ====================== ACESSO AO JOGO ======================
  function campo() { // iframe do campo: o da dungeon se houver, senão o maior visível
    const fs = [];
    for (let i = 0; i < root.length; i++) { try { const f = root.frames[i]; if (f.VT_MP && f.VT_MAPA && f.frameElement && f.frameElement.offsetParent !== null) fs.push(f); } catch (e) {} }
    return fs.find(f => f.VT_MAPA.dungeon) || fs.sort((a, b) => b.frameElement.clientWidth - a.frameElement.clientWidth)[0] || null;
  }
  function naDungeon() { const f = campo(); return !!(f && f.VT_MAPA.dungeon); }
  function hudTxt() { const e = doc.querySelector('.vt-chefe-hud'); return e && e.offsetParent ? e.innerText.replace(/\s+/g, ' ') : ''; }
  function pct() { const m = hudTxt().match(/—\s*(\d+)%/); return m ? +m[1] : 0; }
  function falta() { const m = hudTxt().match(/Falta:\s*([^]*?)(?:Você|$)/); return m ? m[1].toLowerCase() : ''; }
  function hpMax() { const e = doc.querySelector('.rpv-hp'); const m = e && e.textContent.match(/\/\s*([\d.]+)/); return m ? +m[1].replace(/\./g, '') : 0; }
  // interface nova: habilidades e poções são botões na barra (.rcb-sk / .rcb-pot, rótulo da tecla em .rcb-k);
  // o jogo ignora tecla simulada pra eles, então clico no botão
  function clicaBt(el) {
    const r = el.getBoundingClientRect();
    const base = { bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
    for (const t of ['mousedown', 'mouseup', 'click']) el.dispatchEvent(new root.MouseEvent(t, base));
  }
  function tecla(k) {
    const K = String(k).trim().toUpperCase();
    const bt = [...doc.querySelectorAll('.rcb-sk, .rcb-pot')].find(b => ((b.querySelector('.rcb-k') || {}).textContent || '').trim().toUpperCase() === K);
    if (bt) { if (!bt.classList.contains('rcb-recarga')) clicaBt(bt); return; }
    const c = /^\d$/.test(k) ? 'Digit' + k : 'Key' + k.toUpperCase();
    for (const t of ['keydown', 'keyup']) doc.dispatchEvent(new root.KeyboardEvent(t, { key: k, code: c, keyCode: k.toUpperCase().charCodeAt(0), which: k.toUpperCase().charCodeAt(0), bubbles: true }));
  }
  // setas seguradas (andar)
  const seguradas = new Set();
  function segura(ks) {
    const f = campo(); const alvos = f ? [doc, f.document] : [doc];
    const ev = (t, k) => { for (const tg of alvos) tg.dispatchEvent(new root.KeyboardEvent(t, { key: k, code: k, bubbles: true })); };
    for (const k of [...seguradas]) if (!ks.includes(k)) { ev('keyup', k); seguradas.delete(k); }
    for (const k of ks) if (!seguradas.has(k)) { ev('keydown', k); seguradas.add(k); }
  }
  function contaItem(id) {
    try { const c = root.ArcChar.get(); let n = 0; for (const k of Object.keys(c)) { if (!/^items\d*$/.test(k) || !Array.isArray(c[k])) continue; for (const it of c[k]) { if (!it) continue; const iid = typeof it === 'string' ? it : (it.id || it.itemId); if (iid === id) n += (typeof it === 'object' && (it.qty || it.q || it.n)) || 1; } } return n; } catch (e) { return -1; }
  }
  function listaDgs() { try { return root.ARC_DUNGEON.lista; } catch (e) { return {}; } }

  // ====================== NAVEGAÇÃO (A* próprio + setas) ======================
  const S = 16; let gradeCache = null;
  function grade(M, abertos) {
    const sig = M.nome + '|' + [...abertos].sort().join(',');
    if (gradeCache && gradeCache.sig === sig) return gradeCache;
    const W = Math.ceil(M.w / S), H = Math.ceil(M.h / S), g = new Uint8Array(W * H);
    for (const b of M.blocks) {
      if (b.grupo && abertos.has(b.grupo)) continue;
      const x0 = Math.max(0, Math.floor(b.x / S)), x1 = Math.min(W, Math.ceil((b.x + b.w) / S));
      const y0 = Math.max(0, Math.floor(b.y / S)), y1 = Math.min(H, Math.ceil((b.y + b.h) / S));
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) g[y * W + x] = 1;
    }
    const perto = new Uint8Array(W * H);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!g[i] && (g[i - 1] || g[i + 1] || g[i - W] || g[i + W] || g[i - W - 1] || g[i - W + 1] || g[i + W - 1] || g[i + W + 1])) perto[i] = 1; }
    return (gradeCache = { sig, W, H, g, perto });
  }
  function caminho(M, abertos, sx, sy, tx, ty, evitar) {
    const { W, H, g, perto } = grade(M, abertos);
    const cl = (v, m) => Math.max(0, Math.min(m - 1, v));
    const acha = i => { if (!g[i]) return i; const x = i % W, y = (i / W) | 0; for (let r = 1; r < 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && !g[yy * W + xx]) return yy * W + xx; } return -1; };
    const s = acha(cl(Math.floor(sx / S), W) + cl(Math.floor(sy / S), H) * W);
    const t = acha(cl(Math.floor(tx / S), W) + cl(Math.floor(ty / S), H) * W);
    if (s < 0 || t < 0) return null;
    const pen = new Float32Array(W * H);
    for (const e of evitar) { const ex = Math.floor(e[0] / S), ey = Math.floor(e[1] / S), r = Math.ceil(e[2] / S); for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const xx = ex + dx, yy = ey + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && dx * dx + dy * dy <= r * r) pen[yy * W + xx] += e[3] || 80; } }
    const gs = new Float32Array(W * H).fill(Infinity), de = new Int32Array(W * H).fill(-1), fech = new Uint8Array(W * H);
    const tX = t % W, tY = (t / W) | 0;
    const h = i => { const dx = Math.abs(i % W - tX), dy = Math.abs(((i / W) | 0) - tY); return dx + dy + (Math.SQRT2 - 2) * Math.min(dx, dy); };
    const hp = [], hf = [];
    const push = (i, f) => { hp.push(i); hf.push(f); let c = hp.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (hf[p] <= hf[c]) break;[hp[p], hp[c]] = [hp[c], hp[p]];[hf[p], hf[c]] = [hf[c], hf[p]]; c = p; } };
    const pop = () => { const r = hp[0], li = hp.pop(), lf = hf.pop(); if (hp.length) { hp[0] = li; hf[0] = lf; let c = 0; for (;;) { const l = 2 * c + 1, rr = l + 1; let m = c; if (l < hp.length && hf[l] < hf[m]) m = l; if (rr < hp.length && hf[rr] < hf[m]) m = rr; if (m === c) break;[hp[m], hp[c]] = [hp[c], hp[m]];[hf[m], hf[c]] = [hf[c], hf[m]]; c = m; } } return r; };
    const N = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
    gs[s] = 0; push(s, h(s)); let it = 0;
    while (hp.length && it++ < 500000) {
      const c = pop(); if (c === t) break; if (fech[c]) continue; fech[c] = 1;
      const cx = c % W, cy = (c / W) | 0;
      for (const [dx, dy, w] of N) {
        const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const n = ny * W + nx; if (g[n]) continue;
        if (dx && dy && (g[cy * W + nx] || g[ny * W + cx])) continue;
        const ng = gs[c] + w + (perto[n] ? 1.5 : 0) + pen[n];
        if (ng < gs[n]) { gs[n] = ng; de[n] = c; push(n, ng + h(n)); }
      }
    }
    if (t !== s && de[t] < 0) return null;
    const cel = []; for (let c = t; c !== -1; c = de[c]) cel.push(c); cel.reverse();
    const pts = []; let pd = null;
    for (let k = 1; k < cel.length; k++) { const a = cel[k - 1], b = cel[k]; const d = (b % W - a % W) + ',' + (((b / W) | 0) - ((a / W) | 0)); if (d !== pd) pts.push(a); pd = d; }
    pts.push(cel[cel.length - 1]);
    return { pts: pts.map(i => ({ x: (i % W) * S + S / 2, y: ((i / W) | 0) * S + S / 2 })), custo: gs[t] * S };
  }

  // ====================== LÓGICA DA DUNGEON ======================
  let D = null; // estado da dungeon atual
  function novaDg() { D = { feitos: new Set(), ignora: new Map(), alvo: null, rota: null, ri: 0, ultPos: null, paradoT: agora(), alvoT: 0, lutaAte: 0, entrouT: agora(), destravT: 0, morreuT: 0, fimClicado: 0 }; gradeCache = null; }

  // v1.1: dungeons novas (ex.: Tumba) guardam seq/alavancas/mímico em outro formato — padroniza
  function normDg(M) {
    const dg = M.dg || {};
    if (dg.__norm) return dg.__norm;
    const n = Object.assign({}, dg);
    if (dg.seq && !Array.isArray(dg.seq)) { n.seq = dg.seq.ids || []; n.seqGrupo = dg.seq.grupo || dg.seqGrupo; }
    if (!n.alavancas && dg.abre) n.alavancas = dg.abre;
    if (Array.isArray(dg.mimico)) { n.mimicos = dg.mimico.map(m => m && m.id).filter(Boolean); n.mimico = dg.mimico.find(m => m && m.x != null) || null; }
    else if (dg.mimico && dg.mimico.id) n.mimicos = [dg.mimico.id];
    try { Object.defineProperty(dg, '__norm', { value: n, enumerable: false }); } catch (e) {}
    return n;
  }
  function ctx() {
    const f = campo(); if (!f) return null;
    const V = f.VT_MP, M = f.VT_MAPA; const d = V._dbg(); const k = +M.ks || 1.3;
    return { f, V, M, d, k, px: d.x * k, py: d.y * k, arm: V._arm(), dg: normDg(M) };
  }
  function vivos(C) { return C.V._inim().filter(m => !m.morto && !(m.stats && (m.stats.dead || m.stats.hp <= 0))); }

  // v1.7.1: paredes/selos/vasos quebrados contam como "acionados" (abrem a parede Q1/Q5 das câmaras secretas
  // e a passarela p5 dos 3 selos). Antes o bot achava a câmara fechada e não ia buscar a moeda e o baú lá dentro.
  function quebrados(C) {
    const out = new Set();
    let inim = []; try { inim = C.V._inim(); } catch (e) {}
    const qs = C.arm.filter(a => a.t === 'quebra').concat((C.M.armadilhas || []).filter(a => a.t === 'quebra'));
    for (const q of qs) {
      const ent = inim.find(m => Math.hypot(m.x * C.k - q.x, m.y * C.k - q.y) < 200 && m.stats && /parede|selo|vaso/i.test((m.name || '') + (m.kind || '')));
      if (ent && (ent.morto || ent.stats.hp <= 0)) out.add(q.id);
    }
    return out;
  }
  function gruposAbertos(C) {
    const { M, arm } = C, dg = C.dg; const at = new Set(arm.filter(a => a.ativa).map(a => a.id));
    for (const q of quebrados(C)) at.add(q);
    const ab = new Set(); const grupos = new Set(M.blocks.filter(b => b.grupo).map(b => b.grupo));
    const fal = falta();
    for (const g of grupos) {
      const alav = (dg.alavancas || {})[g];
      if (alav && alav.length && alav.every(a => at.has(a))) ab.add(g);
      else if (g === dg.seqGrupo && (dg.seq || []).length && ((dg.seq.every(a => at.has(a))) || (fal && !/runa/.test(fal)))) ab.add(g);
      else if (g === 'eco') { const b = M.armadilhas.find(a => a.t === 'barreira' && a.grupo === 'eco'); if (b && b.aberta) ab.add(g); }
      else if (g === 'fenda' && /secreta ✓/i.test(hudTxt())) ab.add(g);
    }
    return ab;
  }

  function perigos(C, alvoId) {
    const { M, arm } = C, dg = C.dg; const ev = [];
    const falsas = new Set(Object.keys(dg.falsas || {}));
    const seq = dg.seq || []; const at = new Set(arm.filter(a => a.ativa).map(a => a.id));
    let prox = null; for (const id of seq) if (!at.has(id)) { prox = id; break; }
    for (const a of arm) {
      if (a.id === alvoId) continue;
      if (a.t === 'alavanca' && falsas.has(a.id)) ev.push([a.x, a.y, 48, 400]);
      else if (a.t === 'alavanca' && seq.includes(a.id) && a.id !== prox && !at.has(a.id)) ev.push([a.x, a.y, 40, 400]);
      else if (a.t === 'placa') ev.push([a.x, a.y, 30, 200]);
      else if (a.t === 'empurra') ev.push([a.x, a.y, 40, 400]);   // v1.7.4: estátua é sólida — contorna (e não empurra sem querer)
    }
    if (dg.mimico) ev.push([dg.mimico.x, dg.mimico.y, 70, 200]);
    for (const a of M.armadilhas) {
      if (a.t === 'geiser') ev.push([a.x, a.y, a.r || 70, 25]);
      else if (a.t === 'fogo') ev.push([a.x + (a.w || 0) / 2, a.y + (a.h || 0) / 2, Math.max(a.w || 0, a.h || 0) / 2 + 10, 25]);
      else if (a.t === 'espinhos') ev.push([a.x, a.y, (a.r || 28) + 12, 20]);
      else if (a.t === 'dardo') ev.push([a.x, a.y, (a.w || 100) / 2, 10]);
    }
    return ev;
  }

  function listaAlvos(C) {
    const { M, arm } = C, dg = C.dg; const L = [];
    const falsas = new Set(Object.keys(dg.falsas || {})); const seq = dg.seq || [];
    const at = new Set(arm.filter(a => a.ativa).map(a => a.id));
    let prox = null; for (const id of seq) if (!at.has(id)) { prox = id; break; }
    const mims = new Set(dg.mimicos || (dg.mimico && dg.mimico.id ? [dg.mimico.id] : []));
    const bh = bausHud(); const bausCompletos = bh && bh.n >= bh.t;
    const chefeOk = /chefe ✓/i.test(hudTxt());
    const vitoria = new Set(M.armadilhas.filter(a => a.t === 'bau' && a.grupo === 'vitoria').map(a => a.id));
    const ig = k => D.feitos.has(k) || (D.ignora.get(k) || 0) > agora();
    for (const a of arm) {
      const k = a.id + '@' + a.x + ',' + a.y; if (a.ativa || ig(k)) continue;
      if (a.t === 'moeda') L.push({ k, id: a.id, t: 'moeda', x: a.x, y: a.y, pri: 1 });
      else if (a.t === 'bau') { if (mims.has(a.id) || bausCompletos || (vitoria.has(a.id) && !chefeOk)) continue; L.push({ k, id: a.id, t: 'bau', x: a.x, y: a.y, pri: 1 }); }
      else if (a.t === 'alavanca') {
        if (falsas.has(a.id)) continue;
        if (seq.includes(a.id)) { if (a.id === prox) L.push({ k, id: a.id, t: 'alavanca', x: a.x, y: a.y, pri: 0 }); continue; }
        L.push({ k, id: a.id, t: 'alavanca', x: a.x, y: a.y, pri: 0 });
      }
    }
    // v1.5.0 (Tumba): paredes/selos/vasos quebráveis e estátuas que vão até as placas
    const ativos = new Set(arm.filter(a => a.ativa).map(a => a.id));
    const todas = arm.concat(M.armadilhas || []);
    const vistos = new Set();
    for (const a of todas) {
      if (!a || !a.id || vistos.has(a.id)) continue; vistos.add(a.id);
      if (a.t === 'quebra') {
        const k = 'Q:' + a.id; if (a.quebrada || a.morto || ativos.has(a.id) || ig(k)) continue;
        // v1.7.0: paredes/selos/vasos são "inimigos" pro jogo, com vida — vida 0 = quebrado
        const ent = C.V._inim().find(m => Math.hypot(m.x * C.k - a.x, m.y * C.k - a.y) < 200 && m.stats && m.stats.base && /parede|selo|vaso/i.test((m.name || '') + (m.kind || '')));
        if (ent && (ent.morto || ent.stats.hp <= 0)) continue;
        if (a.grupo === 'canopos' && !chefeVivo(C)) continue;            // vasos só na luta do chefe
        L.push({ k, id: a.id, t: 'quebra', x: a.x, y: a.y, r: a.r || 30, pri: a.grupo === 'canopos' ? -1 : 0 });
      }
    }
    for (const w of arm.filter(a => a.t === 'peso')) {
      if (w.ativa || ig('W:' + w.id)) continue;
      const est = estatuaDe(C, w); if (!est) continue;
      L.push({ k: 'W:' + w.id, id: w.id, t: 'empurra', x: est.x, y: est.y, est: est.id, placa: { x: w.x, y: w.y }, pri: 0 });
    }
    return L;
  }
  // estátua móvel mais perto da placa (posição atual, se o jogo mandar; senão a do mapa)
  function estatuaDe(C, w) {
    const ests = C.arm.filter(a => a.t === 'empurra'); const lst = ests.length ? ests : (C.M.armadilhas || []).filter(a => a.t === 'empurra');
    let b = null, bd = 1e9; for (const e of lst) { const d = Math.hypot(e.x - w.x, e.y - w.y); if (d < bd) { bd = d; b = e; } }
    return b && bd < 900 ? b : null;
  }
  // v1.6.0: empurra a estátua até a placa (o olho no chão): chega encostado atrás dela e anda na direção da placa,
  // um eixo por vez. O jogo não manda a posição da estátua enquanto ela anda, então o bot estima: ela fica
  // sempre "R" à frente de você na direção do empurrão. Perto da placa ela encaixa sozinha.
  function empurrar(C, alvo) {
    D.estPos = D.estPos || {};
    const viva = C.arm.find(a => a.t === 'empurra' && a.id === alvo.est);
    // v1.7.0: o jogo manda a posição REAL da estátua (_arm) — usa ela; só a estimativa se faltar
    const e = viva ? { x: viva.x, y: viva.y } : (D.estPos[alvo.est] || { x: alvo.x, y: alvo.y });
    const p = alvo.placa;
    // regra do jogo: empurra quando você anda NA DIREÇÃO dela a menos de 34 (no eixo vertical a distância vale /0,7)
    const R = 40;
    const placa = C.arm.find(a => a.t === 'peso' && a.id === alvo.id);
    if (placa && placa.ativa) { segura([]); return 'pronto'; }        // encaixou no olho
    let dx = p.x - e.x, dy = p.y - e.y;
    if (Math.hypot(dx, dy) < 6) { dx = 0; dy = 0; }
    // eixo: termina primeiro o maior; troca quando faltar pouco nele
    let eixo = D.empEixo;
    if (!dx && !dy) { dx = p.x >= C.px ? 1 : -1; }                   // em cima mas não encaixou: dá um toque
    // v1.7.5: a placa só encaixa com a estátua ALINHADA (no vertical a tolerância é ~25 px). Então alinha primeiro
    // o eixo MENOR e só depois empurra no maior — antes ela passava reto por cima do olho e ia parar na parede.
    if (!eixo || (eixo === 'x' && Math.abs(dx) < 4) || (eixo === 'y' && Math.abs(dy) < 4)) {
      const precisaY = Math.abs(dy) > 6, precisaX = Math.abs(dx) > 6;
      eixo = (precisaX && precisaY) ? (Math.abs(dx) < Math.abs(dy) ? 'x' : 'y') : (precisaX ? 'x' : 'y');
      D.empEixo = eixo; D.empPronto = false;
    }
    const sx = eixo === 'x' ? Math.sign(dx) : 0, sy = eixo === 'y' ? Math.sign(dy) : 0;
    const atras = { x: e.x - sx * R, y: e.y - sy * R, id: alvo.est };
    if (!D.empPronto) {
      if (Math.hypot(atras.x - C.px, atras.y - C.py) > 14) {
        if (!andaAte(C, atras, 'atras:' + alvo.id + eixo + Math.round(e.x / 30) + ',' + Math.round(e.y / 30))) return 'sem caminho';
        return 'posicionando';
      }
      D.empPronto = true; D.empMov = agora(); D.empUlt = { x: C.px, y: C.py };
    }
    // perto do ponto: empurra aos toquinhos pra não passar do lugar
    const falta1 = Math.abs(eixo === 'x' ? dx : dy);
    const tecla1 = eixo === 'x' ? (sx > 0 ? 'ArrowRight' : 'ArrowLeft') : (sy > 0 ? 'ArrowDown' : 'ArrowUp');
    if (falta1 < 40) { const fase = (agora() % 300) < 90; segura(fase ? [tecla1] : []); }
    else segura([tecla1]);
    // andou na direção do empurrão? a estátua foi junto
    const anda = (C.px - D.empUlt.x) * sx + (C.py - D.empUlt.y) * sy;
    const movE = viva && D.empEUlt ? Math.hypot(viva.x - D.empEUlt.x, viva.y - D.empEUlt.y) : 0;
    if (viva) D.empEUlt = { x: viva.x, y: viva.y };
    if (anda > 2 || movE > 1) { D.empMov = agora(); D.empUlt = { x: C.px, y: C.py }; if (!viva) D.estPos[alvo.est] = { x: C.px + sx * R, y: C.py + sy * R }; }
    // não está alinhado com a estátua (escorregou de lado)? reposiciona
    if (Math.abs(eixo === 'x' ? C.py - e.y : C.px - e.x) > 18) { D.empPronto = false; segura([]); return 'realinhando'; }
    if (agora() - D.empMov > 3500) { D.empPronto = false; D.empEixo = null; return 'preso'; }
    return 'empurrando';
  }
  // ataque básico (Espaço): botão da barra, ou a tecla
  function ataqueBasico() {
    const bt = [...doc.querySelectorAll('button')].find(b => /espa/i.test(((b.querySelector('.rcb-k') || {}).textContent || '') + ' ' + (b.getAttribute('aria-label') || '') + ' ' + (b.title || '')) && b.offsetParent);
    if (bt) { clicaBt(bt); return; }
    const f = campo(); for (const tg of (f ? [doc, f.document] : [doc])) for (const t of ['keydown', 'keyup']) tg.dispatchEvent(new root.KeyboardEvent(t, { key: ' ', code: 'Space', keyCode: 32, which: 32, bubbles: true }));
  }

  function chefeVivo(C) {
    // o chefe é o de maior vida máxima, bem acima do segundo
    const mh = m => (m.stats && m.stats.base && m.stats.base.maxHP) || 0;
    const vs = vivos(C).sort((a, b) => mh(b) - mh(a)); if (!vs.length) return null;
    return mh(vs[0]) >= 50000 && (!vs[1] || mh(vs[0]) > 3 * mh(vs[1])) ? vs[0] : null;
  }
  function bausHud() { const m = hudTxt().match(/Baús\s*(\d+)\/(\d+)/); return m ? { n: +m[1], t: +m[2] } : null; }

  function andaAte(C, alvoXY, chave) {
    // (re)calcula rota quando muda de alvo, a cada 4 s, ou quando fica parado
    const precisa = !D.rota || D.rotaK !== chave || agora() - D.rotaT > 4000 || agora() - D.paradoT > 1200;
    if (precisa) {
      const r = caminho(C.M, gruposAbertos(C), C.px, C.py, alvoXY.x, alvoXY.y, perigos(C, alvoXY.id));
      D.rota = r; D.ri = 0; D.rotaK = chave; D.rotaT = agora(); if (agora() - D.paradoT > 1200) D.paradoT = agora();
      if (!r) return false;
    }
    const pts = D.rota.pts;
    while (D.ri < pts.length - 1 && Math.hypot(pts[D.ri].x - C.px, pts[D.ri].y - C.py) < 14) D.ri++;
    const p = pts[D.ri]; const dx = p.x - C.px, dy = p.y - C.py;
    // v1.7.2: batendo numa parede (parado 1,2 s andando)? desvia: tenta cima/baixo/lados por um instante e refaz a rota
    if (agora() - D.paradoT > 1200 && agora() > (D.desvioAte || 0)) {
      const giro = [['ArrowUp'], ['ArrowLeft'], ['ArrowDown'], ['ArrowRight'], ['ArrowUp', 'ArrowLeft'], ['ArrowUp', 'ArrowRight'], ['ArrowDown', 'ArrowLeft'], ['ArrowDown', 'ArrowRight']];
      D.desvioI = ((D.desvioI || 0) + 1) % giro.length;
      D.desvio = giro[D.desvioI]; D.desvioAte = agora() + 450; D.rota = null;
    }
    if (agora() < (D.desvioAte || 0)) { segura(D.desvio); return true; }
    const ks = [];
    if (Math.abs(dx) > 6 && Math.abs(dx) >= Math.abs(dy) * 0.4) ks.push(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
    if (Math.abs(dy) > 6 && Math.abs(dy) >= Math.abs(dx) * 0.4) ks.push(dy > 0 ? 'ArrowDown' : 'ArrowUp');
    segura(ks);
    return true;
  }

  function cuidaVida(C, chefe, Z) {
    Z = Z || D;
    const mx = hpMax() || 1;
    if (C.d.hp / mx * 100 < cfg.hpPct + (chefe ? 10 : 0) && agora() - (Z.potT || 0) > (chefe ? 600 : 900)) { tecla(cfg.teclaHp); Z.potT = agora(); }
    if (C.d.st != null && C.d.st < cfg.stPct && agora() - (Z.stT || 0) > 3000) { tecla(cfg.teclaSt); Z.stT = agora(); }
    Z.mpMax = Math.max(Z.mpMax || 0, C.d.mana || 0);
    if (Z.mpMax && C.d.mana / Z.mpMax * 100 < cfg.mpPct && agora() - (Z.mpT || 0) > 1500) { tecla(cfg.teclaMp); Z.mpT = agora(); }
  }

  const lista = s => String(s || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  // v1.4.0: técnicas e reforços pelo estado real da barra. Antes: Z e X eram apertados juntos a cada 20 s — o 2º
  // clique caía no meio do 1º lançamento e se perdia (por isso a Esquiva quase nunca saía), e as skills giravam
  // às cegas, gastando a vez em tecla que estava recarregando.
  function btTecla(k) { const K = String(k).trim().toUpperCase(); return [...doc.querySelectorAll('.rcb-sk')].find(b => ((b.querySelector('.rcb-k') || {}).textContent || '').trim().toUpperCase() === K) || null; }
  function prontaTecla(k) { const b = btTecla(k); return !!b && !b.classList.contains('rcb-recarga') && !b.classList.contains('vazio'); }
  function usaBarra(Z) {
    if (agora() - (Z.skT || 0) < 380) return;              // um lançamento por vez
    for (const b of lista(cfg.buffsChefe)) if (prontaTecla(b)) { tecla(b); Z.skT = agora(); return; }   // reforços primeiro, assim que prontos
    const sk = lista(cfg.skillsChefe); if (!sk.length) return;
    for (let i = 1; i <= sk.length; i++) { const k = sk[((Z.skI || 0) + i) % sk.length]; if (prontaTecla(k)) { Z.skI = ((Z.skI || 0) + i) % sk.length; tecla(k); Z.skT = agora(); return; } }
  }

  // ====================== MODO ASSISTÊNCIA (v1.1) ======================
  // Você anda e decide tudo; o bot só bebe poções e, com inimigo perto, solta as skills e os buffs.
  const A = {}; let assistStatus = '';
  function assistir() {
    const C = ctx(); if (!C || !C.M.dungeon) { assistStatus = 'fora da dungeon (aguardando)'; return; }
    if (C.d.morto) { assistStatus = 'morto'; return; }
    const chefe = chefeVivo(C);
    cuidaVida(C, !!(chefe && Math.hypot(chefe.x - C.d.x, chefe.y - C.d.y) < 420), A);
    let pd = 1e9; for (const m of vivos(C)) pd = Math.min(pd, Math.hypot(m.x - C.d.x, m.y - C.d.y));
    if (pd > 260) { assistStatus = 'sem inimigo perto'; return; }
    usaBarra(A);
    assistStatus = 'soltando skills' + (chefe ? ' (chefe)' : '');
  }
  function ligaAssist(on) {
    cfg.assist = on; salvaCfg();
    if (on && est.ligado) liga(false); // os dois juntos brigariam
    log(on ? 'ASSISTÊNCIA ligada — você anda, eu solto skills e poções' : 'assistência desligada'); ui.atualiza();
  }

  function clicaFim() {
    // painel de vitória (100%): botão "Sair da ..." que NÃO é o do HUD
    const hud = doc.querySelector('.vt-chefe-hud');
    const bs = [...doc.querySelectorAll('button')].filter(b => b.offsetParent && /^Sair d/i.test(b.textContent.trim()) && !(hud && hud.contains(b)));
    if (bs.length) { bs[0].click(); return true; }
    return false;
  }
  function clicaDestravar() { const b = [...doc.querySelectorAll('.vt-chefe-hud button')].find(b => /Destravar/i.test(b.textContent)); if (b) { b.click(); return true; } return false; }

  let status = '';
  function passoDg() {
    const C = ctx(); if (!C || !C.M.dungeon) return;
    if (C.d.morto) { segura([]); if (!D.morreuT) { D.morreuT = agora(); log('morri — esperando voltar'); } status = 'morto'; return; }
    D.morreuT = 0;
    const chefe = chefeVivo(C);
    const naLutaChefe = chefe && Math.hypot(chefe.x - C.d.x, chefe.y - C.d.y) < 420;
    cuidaVida(C, naLutaChefe);

    // terminou?
    if (pct() >= 100) {
      segura([]); if (C.d.auto) C.V.auto(false);
      if (agora() - D.fimClicado > 3000) { if (clicaFim()) { D.fimClicado = agora(); log('dungeon 100% — saindo com o prêmio'); } }
      status = '100% — saindo'; return;
    }

    // luta: inimigo perto -> automático do jogo
    const vs = vivos(C); let perto = null, pd = 1e9;
    for (const m of vs) { const dd = Math.hypot(m.x - C.d.x, m.y - C.d.y); if (dd < pd) { pd = dd; perto = m; } }
    if (perto && pd < 220) {
      segura([]); if (!C.d.auto) C.V.auto(true); D.lutaAte = agora() + 1200; status = 'lutando: ' + (perto.name || perto.kind); D.paradoT = agora();
      if (naLutaChefe) { // reforço no chefe: skills + buffs
        usaBarra(D);
        status = 'chefe: ' + (perto.name || '') + ' ' + Math.round(perto.stats.hp / perto.stats.base.maxHP * 100) + '%';
      }
      return;
    }
    if (agora() < D.lutaAte) { status = 'pegando drops'; return; } // deixa o automático pegar o que caiu
    if (C.d.auto) C.V.auto(false);

    // progresso / travado
    const pos = Math.round(C.px) + ',' + Math.round(C.py);
    if (pos !== D.ultPos) { D.ultPos = pos; D.paradoT = agora(); }

    // chegou em cima do alvo. Baú não muda "ativa": confere pelo contador "Baús N/8" do HUD
    if (D.alvo && !/quebra|empurra/.test(D.alvo.t) && Math.hypot(D.alvo.x - C.px, D.alvo.y - C.py) < 26) {
      if (!D.alvo.chegou) { D.alvo.chegou = agora(); if (D.alvo.bauAntes == null) { const b = bausHud(); D.alvo.bauAntes = b ? b.n : -1; } }
      else if (agora() - D.alvo.chegou > (D.alvo.t === 'bau' ? 1500 : 4000)) {
        if (D.alvo.t === 'bau') {
          const b = bausHud();
          if (b && b.n > D.alvo.bauAntes) { D.feitos.add(D.alvo.k); log('baú aberto ' + D.alvo.id + ' (' + b.n + '/' + b.t + ')'); }
          else { D.tent = D.tent || {}; D.tent[D.alvo.k] = (D.tent[D.alvo.k] || 0) + 1; if (D.tent[D.alvo.k] >= 2) D.feitos.add(D.alvo.k); else D.ignora.set(D.alvo.k, agora() + 20000); log('baú ' + D.alvo.id + ' não contou (já aberto?)'); }
        } else { D.ignora.set(D.alvo.k, agora() + (D.alvo.t === 'chefe' ? 8000 : 60000)); log('nada em ' + D.alvo.id); }
        D.alvo = null; D.rota = null;
      }
    }

    const L = listaAlvos(C);
    if (D.alvo && D.alvo.t !== 'chefe' && !L.find(a => a.k === D.alvo.k)) { log('ok: ' + D.alvo.t + ' ' + D.alvo.id); D.alvo = null; D.rota = null; }
    if (D.alvo && agora() - D.alvoT > (/quebra|empurra/.test(D.alvo.t) ? 120000 : 40000)) { log('demorou, pulando ' + D.alvo.t + ' ' + D.alvo.id); D.ignora.set(D.alvo.k, agora() + 45000); D.alvo = null; D.rota = null; }

    if (!D.alvo) {
      const ab = gruposAbertos(C); let best = null, bc = Infinity;
      // v1.8.0: dungeons com ROTA gravada de uma run sua seguem a mesma ordem (o próximo da lista que dá pra
      // alcançar); o resto entra depois, pelo mais perto.
      const rota = ROTAS[cfg.dungeon] || [];
      for (const a of L) {
        const r = caminho(C.M, ab, C.px, C.py, a.x, a.y, perigos(C, a.id)); if (!r) continue;
        const ir = rota.indexOf(a.id);
        const c = (ir >= 0 ? ir * 1e5 : 1e8) + r.custo + a.pri * 300;
        if (c < bc) { bc = c; best = a; }
      }
      if (!best && (/chefe/.test(falta()) || chefe)) {
        const cp = C.M.chefePos || [0, 0]; const ch = chefe;
        const x = ch ? ch.x * C.k : cp[0], y = ch ? ch.y * C.k : cp[1];
        if (caminho(C.M, ab, C.px, C.py, x, y, [])) best = { k: 'chefe', id: 'chefe', t: 'chefe', x, y };
      }
      if (!best) {
        segura([]); status = 'sem alvo alcançável';
        if (!D.semAlvoT) D.semAlvoT = agora();
        if (agora() - D.semAlvoT > 90000) { log('nada mais alcançável há 90 s — saindo da dungeon'); sairDg(); }
        return;
      }
      D.semAlvoT = 0; D.alvo = best; D.alvoT = agora(); D.rota = null; D.empEixo = null; D.empPronto = false; if (best.t === 'bau') { const b = bausHud(); best.bauAntes = b ? b.n : -1; } log('indo: ' + best.t + ' ' + best.id);
    }
    if (D.alvo.t === 'chefe') { const ch = chefeVivo(C); if (ch) { D.alvo.x = ch.x * C.k; D.alvo.y = ch.y * C.k; } }
    if (D.alvo.t === 'empurra') {
      const r = empurrar(C, D.alvo);
      if (r === 'pronto') { log('estátua na placa ' + D.alvo.id); D.feitos.add(D.alvo.k); D.alvo = null; return; }
      if (r === 'sem caminho' || r === 'preso') { log('estátua ' + D.alvo.est + ': ' + r + ' — tento depois'); D.ignora.set(D.alvo.k, agora() + 40000); D.alvo = null; segura([]); return; }
      status = r + ': estátua ' + D.alvo.est + ' → placa ' + D.alvo.id; return;
    }
    // v1.6.0: quebráveis são blocos sólidos — o caminho termina na borda. Bate quando chega perto OU quando a rota
    // acabou a até ~170 px. Vira pra ele e ataca com Espaço + skills (o Automático do jogo não bate em parede).
    if (D.alvo.t === 'quebra') {
      const dist = Math.hypot(D.alvo.x - C.px, D.alvo.y - C.py);
      const fimRota = D.rota && D.ri >= D.rota.pts.length - 1;
      if (dist < (D.alvo.r || 30) + 90 || (fimRota && dist < 170) || (D.alvo.bateuT && dist < 200)) {
        if (C.d.auto) C.V.auto(false);
        if (!D.alvo.bateuT) { D.alvo.bateuT = agora(); D.alvo.faltaAntes = falta(); D.alvo.viraT = 0; }
        if (falta() !== D.alvo.faltaAntes || !listaAlvos(C).find(a => a.k === D.alvo.k)) { segura([]); log('quebrou ' + D.alvo.id); D.feitos.add(D.alvo.k); D.alvo = null; return; }
        if (agora() - D.alvo.bateuT > 45000) { segura([]); log('não quebrou ' + D.alvo.id + ' em 45 s — tento depois'); D.ignora.set(D.alvo.k, agora() + 60000); D.alvo = null; return; }
        // chega mais perto (encostado) e vira pro alvo; depois ataca parado
        const ddx = D.alvo.x - C.px, ddy = D.alvo.y - C.py;
        const ks = [];
        if (Math.abs(ddx) > 8 && Math.abs(ddx) >= Math.abs(ddy) * 0.4) ks.push(ddx > 0 ? 'ArrowRight' : 'ArrowLeft');
        if (Math.abs(ddy) > 8 && Math.abs(ddy) >= Math.abs(ddx) * 0.4) ks.push(ddy > 0 ? 'ArrowDown' : 'ArrowUp');
        if (agora() - D.alvo.viraT > 2500) { segura(ks); D.alvo.viraT = agora(); D.alvo.soltaT = agora() + 220; }
        else if (agora() > (D.alvo.soltaT || 0)) segura([]);
        if (agora() - (D.atkT || 0) > 380) { ataqueBasico(); D.atkT = agora(); }
        usaBarra(D); D.paradoT = agora(); status = 'quebrando ' + D.alvo.id; return;
      }
    }

    const ok = andaAte(C, D.alvo, D.alvo.k);
    if (!ok) { log('sem caminho p/ ' + D.alvo.t + ' ' + D.alvo.id); D.ignora.set(D.alvo.k, agora() + 30000); D.alvo = null; segura([]); return; }

    // travado de verdade: tenta destravar
    if (agora() - D.paradoT > 9000 && agora() - D.destravT > 30000) { log('travado — Destravar'); segura([]); clicaDestravar(); D.destravT = agora(); D.rota = null; }
    status = 'indo: ' + D.alvo.t + ' ' + D.alvo.id;
  }

  function sairDg() { const b = [...doc.querySelectorAll('.vt-chefe-hud button')].find(b => /^Sair/i.test(b.textContent.trim())); if (b) b.click(); }

  // ====================== ENTRAR NA DUNGEON ======================
  function chavesTxt() { const e = [...doc.querySelectorAll('*')].find(e => e.children.length < 3 && !e.closest('#arc-dgbot') && /Chaves de hoje:\s*\d+\/\d+/.test(e.textContent || '') && e.textContent.length < 120); return e ? e.textContent : ''; }
  function chavesRestantes() { const t = chavesTxt(); const m = t.match(/Chaves de hoje:\s*(\d+)\/\d+(?:\s*·\s*\+(\d+)\s*extra)?/); return m ? (+m[1]) + (+(m[2] || 0)) : null; }

  async function abreModal() {
    if (root.ARC_DUNGEONS_ABERTA && root.ARC_DUNGEONS_ABERTA()) return true;
    try { root.ARC_DUNGEONS_ABRIR(); } catch (e) {}
    for (let i = 0; i < 20; i++) { await sleep(250); if ([...doc.querySelectorAll('.amk-carta')].some(c => c.offsetParent)) return true; }
    return false;
  }
  function fechaModal() { const b = [...doc.querySelectorAll('button')].find(b => b.offsetParent && /^Fechar$/.test((b.getAttribute('aria-label') || b.title || b.textContent || '').trim())); if (b) b.click(); }

  async function entrar() {
    const info = listaDgs()[cfg.dungeon]; if (!info) { log('dungeon desconhecida: ' + cfg.dungeon); return 'erro'; }
    if (!SUPORTADAS.includes(cfg.dungeon)) { log(info.nome + ': o modo automático ainda não sabe fazer essa — use a Assistência (F7)'); return 'naosuportada'; }
    if (!await abreModal()) { log('não abriu a janela de dungeons'); return 'erro'; }
    const nome = info.nome.toUpperCase();
    // abas de tier da janela (.amk-aba); a busca antiga por texto "Tier N" pegava também o Mercado Global
    let tiers = [...doc.querySelectorAll('.amk-aba')].filter(b => b.offsetParent && /TIER\s*[1-4]/i.test(b.textContent));
    if (!tiers.length) tiers = [...doc.querySelectorAll('*')].filter(e => e.children.length === 0 && e.offsetParent && /^TIER [1-4]$/i.test(e.textContent.trim()) && e.closest('.amk-aba, button'));
    for (const te of tiers) {
      (te.closest('button') || te).click(); await sleep(450);
      const carta = [...doc.querySelectorAll('.amk-carta')].find(c => c.offsetParent && c.innerText.toUpperCase().includes(nome));
      if (!carta) continue;
      const b = [...carta.querySelectorAll('button')].find(b => b.offsetParent);
      const txt = b ? b.textContent.trim() : '';
      if (!b || !/^Entrar$/i.test(txt)) { log(info.nome + ': ' + (txt || 'indisponível')); fechaModal(); return txt && /fechad/i.test(txt) ? 'fechada' : 'bloqueada'; }
      const ch = chavesRestantes();
      if (ch === 0) { fechaModal(); return 'semchave'; }
      b.click(); log('entrando: ' + info.nome + (ch != null ? ' (chaves: ' + ch + ')' : ''));
      for (let i = 0; i < 40; i++) { await sleep(500); if (naDungeon()) { return 'ok'; } }
      const t = [...doc.querySelectorAll('*')].filter(e => e.offsetParent && e.children.length === 0 && !e.closest('#arc-dgbot') && /chave/i.test(e.textContent) && e.textContent.length < 160).map(e => e.textContent.trim()).pop();
      fechaModal(); log('não entrou' + (t ? ': ' + t : '')); return /sem chave|acabaram|0\//i.test(t || '') ? 'semchave' : 'erro';
    }
    fechaModal(); log('não achei ' + info.nome + ' na janela'); return 'erro';
  }

  function podeForjar() {
    const slug = cfg.dungeon;
    const e = contaItem('essencia_dg_' + slug), r = contaItem('receita_dg_' + slug);
    return { e, r, ok: e >= 6 && r >= 1 };
  }

  // ====================== CICLO PRINCIPAL ======================
  let fase = 'parado', ocupado = false, errosSeguidos = 0;
  async function ciclo() {
    if (!est.ligado && cfg.assist) { try { assistir(); } catch (e) { if (agora() - (A.errT || 0) > 5000) { log('assistência: ' + e.message); A.errT = agora(); } } return; }
    if (!est.ligado || ocupado) return;
    try {
      if (naDungeon()) {
        if (!D && !SUPORTADAS.includes(cfg.dungeon)) return terminar('Essa dungeon ainda não é suportada no automático (use a Assistência, F7).');
        if (!D) { novaDg(); est.runs++; salvaEst(); }
        fase = 'dungeon'; passoDg(); return;
      }
      // fora da dungeon
      segura([]);
      if (/Jogo em manuten/i.test(doc.body.innerText.slice(0, 5000)) || [...doc.querySelectorAll('*')].some(e => e.children.length === 0 && e.offsetParent && /^Jogo em manuten/i.test(e.textContent.trim()))) return terminar('O jogo entrou em manutenção.');
      if (D) { // acabou uma run
        ocupado = true;
        const venceu = D.venceu;
        D = null;
        if (venceu) { est.ok++; } else { est.falhas++; }
        salvaEst();
        log('run terminou ' + (venceu ? '(100%)' : '(incompleta)') + ' — total ' + est.ok + ' ok / ' + est.falhas + ' falhas');
        if (cfg.ntfyCadaRun) ntfy('Dungeon ' + (venceu ? 'concluida' : 'incompleta'), (listaDgs()[cfg.dungeon] || {}).nome + ' — runs: ' + est.ok + ' ok, ' + est.falhas + ' falhas', venceu ? 'white_check_mark' : 'warning');
        await sleep(2500); ocupado = false; return; // próximo tique segue para entrar de novo
      }
      if (cfg.pararReliquia) { const f = podeForjar(); if (f.ok) return terminar('Relíquia pronta pra forjar: ' + f.e + ' essências + ' + f.r + ' receita.'); }
      if (cfg.maxRuns > 0 && est.ok + est.falhas >= cfg.maxRuns) return terminar('Fiz as ' + cfg.maxRuns + ' runs pedidas.');
      fase = 'entrando'; ocupado = true;
      const r = await entrar(); ocupado = false;
      if (r === 'ok') { errosSeguidos = 0; return; }
      if (r === 'semchave') return terminar('Acabaram as chaves de hoje.');
      if (r === 'naosuportada') return terminar('Essa dungeon ainda não é suportada no automático (use a Assistência, F7).');
      if (r === 'fechada' || r === 'bloqueada') return terminar('A dungeon escolhida está ' + r + ' agora.');
      if (++errosSeguidos >= 4) return terminar('Não consegui entrar na dungeon (4 tentativas).');
      await sleep(4000);
    } catch (e) { ocupado = false; log('erro: ' + e.message); }
  }
  function terminar(motivo) {
    est.ligado = false; salvaEst(); segura([]); fase = 'parado';
    const nome = (listaDgs()[cfg.dungeon] || {}).nome || cfg.dungeon; const f = podeForjar();
    const msg = motivo + '\n' + nome + ': ' + est.ok + ' concluídas, ' + est.falhas + ' incompletas.' + (f.e >= 0 ? '\nMochila: ' + f.e + '/6 essências, ' + f.r + '/1 receita (abra as Caixas da Dungeon para contar).' : '');
    log('FIM — ' + motivo); ntfy('ARC: acabou as dungeons', msg, 'checkered_flag'); ui.atualiza();
  }
  // acompanha % para saber se venceu
  setInterval(() => { if (D) { const p = pct(); if (p) D.ultPct = p; if (p >= 100) D.venceu = true; } }, 500);

  function liga(on) {
    if (on && cfg.assist) { cfg.assist = false; salvaCfg(); log('assistência desligada (automático assumiu)'); }
    est.ligado = on; if (on) { est.runs = 0; est.ok = 0; est.falhas = 0; est.inicio = agora(); errosSeguidos = 0; log('LIGADO — ' + ((listaDgs()[cfg.dungeon] || {}).nome || cfg.dungeon)); }
    else { segura([]); try { const C = ctx(); if (C && C.d.auto) C.V.auto(false); } catch (e) {} log('desligado'); }
    salvaEst(); ui.atualiza();
  }

  // ====================== PAINEL ======================
  const ui = (() => {
    let el, logEl, stEl, btn;
    function monta() {
      el = doc.createElement('div'); el.id = 'arc-dgbot';
      el.innerHTML = `
<style>
#arc-dgbot{position:fixed;left:6px;bottom:64px;z-index:99999;width:300px;background:rgba(18,14,10,.92);border:1px solid #8a6a2f;border-radius:6px;color:#e8dcc0;font:11px/1.35 system-ui,sans-serif;box-shadow:0 2px 10px #000a}
#arc-dgbot .h{display:flex;align-items:center;gap:6px;padding:4px 6px;cursor:move;border-bottom:1px solid #5a4520}
#arc-dgbot .h b{color:#f0c060;flex:1}
#arc-dgbot .bt{border:0;border-radius:3px;padding:2px 8px;font-weight:700;cursor:pointer}
#arc-dgbot .on{background:#2e8b3e;color:#fff}#arc-dgbot .off{background:#a83232;color:#fff}
#arc-dgbot .c{padding:5px 6px;display:grid;grid-template-columns:auto 1fr;gap:3px 6px;align-items:center}
#arc-dgbot .c.min{display:none}
#arc-dgbot select,#arc-dgbot input[type=text],#arc-dgbot input[type=number]{background:#2a2118;color:#e8dcc0;border:1px solid #5a4520;border-radius:3px;font:11px system-ui;padding:1px 3px;width:100%;box-sizing:border-box}
#arc-dgbot .st{padding:2px 6px;color:#9fd3ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#arc-dgbot .lg{padding:2px 6px 5px;max-height:70px;overflow:auto;color:#bfb39a;font:10px/1.3 ui-monospace,monospace;white-space:pre-wrap}
#arc-dgbot .lg.min{display:none}
#arc-dgbot .s{grid-column:1/3;display:flex;gap:6px;align-items:center}
</style>
<div class="h"><b>Bot de Dungeons</b><span class="cnt"></span><button class="bt mn" title="minimizar">–</button><button class="bt tg off">DESLIGADO</button></div>
<div class="h" style="cursor:default"><span style="flex:1">Assistência <small style="color:#9a8a6a">(você anda; eu solto skills e poções) · F7</small></span><button class="bt as off">OFF</button></div>
<div class="st">parado (F10 liga/desliga)</div>
<div class="c">
 <span>Dungeon</span><select class="dg"></select>
 <span>Poção vida</span><span class="s"><input type="number" class="hp" min="10" max="95" style="width:52px">% &nbsp; mana <input type="number" class="mp" min="0" max="95" style="width:52px">%</span>
 <span>Skills</span><input type="text" class="sk" title="teclas separadas por vírgula, soltas em rodízio com inimigo perto">
 <span>Buffs</span><input type="text" class="bf" title="teclas separadas por vírgula, a cada 20 s">
 <span>Máx. runs</span><span class="s"><input type="number" class="mx" min="0" style="width:52px"> (0 = até acabar as chaves)</span>
 <label class="s"><input type="checkbox" class="pr"> parar quando der pra forjar a relíquia</label>
 <span>ntfy tópico</span><span class="s"><input type="text" class="nt"><button class="bt tst" style="background:#5a4520;color:#fff">testar</button></span>
 <label class="s"><input type="checkbox" class="nc"> avisar também a cada dungeon</label>
 <span class="s fg" style="grid-column:1/3;color:#c8b27a"></span>
</div>
<div class="lg"></div>`;
      doc.body.appendChild(el);
      const $ = s => el.querySelector(s);
      logEl = $('.lg'); stEl = $('.st'); btn = $('.tg');
      const sel = $('.dg'); const L = listaDgs();
      for (const k of Object.keys(L)) { if (!SUPORTADAS.includes(k)) continue; const o = doc.createElement('option'); o.value = k; o.textContent = L[k].nome; sel.appendChild(o); }
      sel.value = cfg.dungeon; sel.onchange = () => { cfg.dungeon = sel.value; salvaCfg(); atualiza(); };
      const num = (s, k) => { const i = $(s); i.value = cfg[k]; i.onchange = () => { cfg[k] = Math.max(0, +i.value || 0); salvaCfg(); }; };
      num('.hp', 'hpPct'); num('.mp', 'mpPct'); num('.mx', 'maxRuns');
      const chk = (s, k) => { const i = $(s); i.checked = !!cfg[k]; i.onchange = () => { cfg[k] = i.checked; salvaCfg(); }; };
      const txtC = (s, k) => { const i = $(s); i.value = cfg[k]; i.onchange = () => { cfg[k] = i.value.trim(); salvaCfg(); }; };
      txtC('.sk', 'skillsChefe'); txtC('.bf', 'buffsChefe');
      $('.as').onclick = () => ligaAssist(!cfg.assist);
      chk('.pr', 'pararReliquia'); chk('.nc', 'ntfyCadaRun');
      const nt = $('.nt'); nt.value = cfg.ntfyTopico; nt.onchange = () => { cfg.ntfyTopico = nt.value.trim(); salvaCfg(); };
      $('.tst').onclick = () => { ntfy('ARC: teste', 'Bot de Dungeons conectado. Tópico: ' + cfg.ntfyTopico, 'bell'); log('teste enviado p/ ntfy.sh/' + cfg.ntfyTopico); };
      btn.onclick = () => liga(!est.ligado);
      $('.mn').onclick = () => { el.querySelector('.c').classList.toggle('min'); logEl.classList.toggle('min'); };
      // arrastar
      const h = $('.h'); let dx = 0, dy = 0, arr = false;
      h.addEventListener('mousedown', e => { if (e.target.tagName === 'BUTTON') return; arr = true; const r = el.getBoundingClientRect(); dx = e.clientX - r.left; dy = e.clientY - r.top; e.preventDefault(); });
      root.addEventListener('mousemove', e => { if (!arr) return; el.style.left = (e.clientX - dx) + 'px'; el.style.top = (e.clientY - dy) + 'px'; el.style.bottom = 'auto'; });
      root.addEventListener('mouseup', () => arr = false);
      for (const l of logs.slice(-30)) log2(l);
      atualiza();
    }
    function log2(s) { if (!logEl) return; logEl.textContent += (logEl.textContent ? '\n' : '') + s; const ls = logEl.textContent.split('\n'); if (ls.length > 60) logEl.textContent = ls.slice(-60).join('\n'); logEl.scrollTop = 1e9; }
    function atualiza() {
      if (!el) return;
      btn.textContent = est.ligado ? 'LIGADO' : 'DESLIGADO'; btn.className = 'bt tg ' + (est.ligado ? 'on' : 'off');
      const as = el.querySelector('.as'); as.textContent = cfg.assist ? 'ON' : 'OFF'; as.className = 'bt as ' + (cfg.assist ? 'on' : 'off');
      el.querySelector('.cnt').textContent = (est.ok || est.falhas) ? (est.ok + '✓ ' + est.falhas + '✗') : '';
      const f = podeForjar(); el.querySelector('.fg').textContent = f.e >= 0 ? 'Mochila: ' + f.e + '/6 essências · ' + f.r + '/1 receita' : '';
    }
    function st() { if (!stEl) return; stEl.textContent = est.ligado ? (fase === 'dungeon' ? (pct() + '% · ' + status) : fase) : cfg.assist ? 'assistência: ' + assistStatus : 'parado (F10 automático · F7 assistência)'; }
    return { monta, log: log2, atualiza, st };
  })();

  // ====================== START ======================
  async function start() {
    for (let i = 0; i < 120 && !(root.ARC_DUNGEON && doc.body && campo()); i++) await sleep(500);
    if (!root.ARC_DUNGEON) return; // não é a página do jogo
    ui.monta();
    root.addEventListener('keydown', e => { if (!e.isTrusted) return; if (e.key === 'F10') { e.preventDefault(); liga(!est.ligado); } else if (e.key === 'F7') { e.preventDefault(); ligaAssist(!cfg.assist); } });
    setInterval(ciclo, 80);        // passo rápido (direção por setas precisa ser fino)
    setInterval(() => { ui.st(); ui.atualiza(); }, 1000);
    if (est.ligado) log('retomando (estava ligado antes de recarregar)');
    root.ARC_DGBOT_V1 = { cfg, est, liga, ligaAssist, log: () => logs.slice(), ctx, caminho, entrar, podeForjar };
  }
  start();
})();
