// ==UserScript==
// @name         ARC - Bot de Dungeons
// @namespace    arc-bot-dungeons
// @version      1.9.1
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
  const RT = globalThis.ARCCompletoRuntime;
  let iniciando = true;
  const sleep = ms => RT && !iniciando ? RT.esperar(ms, 'dungeon') : new Promise(r => setTimeout(r, ms));
  const agora = () => Date.now();
  // 3.44.0: Automatico liga/desliga pelo teclado fisico (F via AHK), nao por VT_MP.auto() direto.
  const autoJogo = (V, ligar) => {
    if (globalThis.VTAHK && typeof globalThis.VTAHK.auto === 'function') globalThis.VTAHK.auto(V, !!ligar);
  };

  // ====================== CONFIG ======================
  const CFG_KEY = 'arc_dgbot_cfg_v1', EST_KEY = 'arc_dgbot_estado_v1';
  const cfgPadrao = {
    dungeon: 'fornalha',     // chave em ARC_DUNGEON.lista
    hpPct: 70,               // bebe poção de vida abaixo disso
    mpPct: 50,               // bebe poção de mana abaixo disso
    stPct: 40,               // bebe poção de resistência (stamina) abaixo disso
    teclaHp: '1', teclaSt: '2', teclaMp: '3',
    skillsChefe: '4,5,6,7,q,e,z', // no chefe, além do automático, solta essas skills
    buffsChefe: 'x',            // e esse buff (a cada 20 s)
    maxRuns: 0,              // 0 = até acabar as chaves
    pararReliquia: true,     // para quando tiver 6 essências + 1 receita da relíquia na mochila
    ntfyTopico: '',
    ntfyCadaRun: false,      // avisa também a cada dungeon concluída
    assist: false,           // v1.1: modo Assistência (você anda; o bot solta skills e bebe poções)
  };
  // Galeria e Tumba foram mapeadas com gravações manuais concluídas em 100%.
  // Os testes simulam as mecânicas; a rodada automática ainda exige validação no jogo.
  const DUNGEONS = {
    fornalha: { nome: 'Fornalha de Brasgor' },
    galeria: { nome: 'Galeria Esquecida', mapa: 'dungeon_galeria', entrada: 'Entrar pela Entrada B', onda: 'onda' },
    tumba: { nome: 'Tumba do Faraó Esquecido', mapa: 'dungeon_tumba', objetos: true,
      pesos: [
        { id: 'W1', objeto: 'E1', rota: [[1040,2960],[1040,2840],[656,2840],[656,2992]] },
        { id: 'W2', objeto: 'E2', rota: [[464,1840],[912,1840]], laterais: [28] },
        // E3 começa junto à parede leste: empurrar para a esquerda antes de descer
        // evita pedir ao personagem uma posição de apoio dentro dessa parede.
        { id: 'W3', objeto: 'E3', rota: [[4496,464],[4240,464],[4240,624]], laterais: [28] },
      ] },
  };
  const SUPORTADAS = Object.keys(DUNGEONS);
  // 1.9.0: limites que fecham todos os laços. Cada objetivo tem um orçamento de tentativas
  // que só é renovado por um marco real (parede aberta, placa ou alavanca verdadeira acionada).
  // Como cada marco acontece uma única vez, o número total de tentativas da partida é finito.
  const LIMITE = {
    semProgressoMs: 150000,   // sem avanço de objetivo (HUD, alavanca, parede, chefe), a partida é abandonada
    runMs: 20 * 60000,        // nenhuma partida passa disso (a Tumba gravada levou 7,5 min)
    tentativasPremio: 4,      // baú, moeda ou câmara sem confirmação
    tentativasAlavanca: 3,    // cada tentativa entra até 3 vezes no gatilho da alavanca
    tentativasQuebra: 3,      // posições diferentes diante do quebrável sem causar dano
    ignorarMs: 15000,         // pausa entre tentativas do mesmo objetivo
    saidaMs: 40000,           // tempo para conseguir sair da Dungeon ao desistir
  };
  // Modelos gravados (Aprendizado) ou importados: a dungeon com modelo também pode ser repetida.
  const MOD = globalThis.ARCDungeonModelo || null;
  const modelos = MOD ? MOD.armazem(root.localStorage) : null;
  const modeloDe = (k) => { try { return modelos?.obter(k) || null; } catch (e) { return null; } };
  const suportada = (k) => SUPORTADAS.includes(k) || !!modeloDe(k);
  let cfg = Object.assign({}, cfgPadrao, lerJSON(CFG_KEY, {}));
  if (!suportada(cfg.dungeon)) cfg.dungeon = SUPORTADAS[0];
  if (!RT && !cfg.ntfyTopico) { cfg.ntfyTopico = 'arc-dg-' + Math.random().toString(36).slice(2, 10); salvaCfg(); }
  function lerJSON(k, d) { try { return JSON.parse(root.localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function salvaCfg() { try { root.localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) {} }

  // estado persistente (sobrevive a recarregar a página)
  let est = Object.assign({ ligado: false, runs: 0, ok: 0, falhas: 0, inicio: 0 }, lerJSON(EST_KEY, {}));
  function salvaEst() { try { root.localStorage.setItem(EST_KEY, JSON.stringify(est)); } catch (e) {} }

  // ====================== LOG / NTFY ======================
  if (RT) {
    // Mantém a escolha mesmo sem rota: o ciclo avisa que é preciso mapear, em vez de trocar de Dungeon calado.
    cfg.dungeon = RT.config.dungeon || SUPORTADAS[0];
    cfg.maxRuns = 0; cfg.assist = false; cfg.pararReliquia = RT.config.pararReliquia;
    for (const [destino, fonte] of [['hpPct', 'hp'], ['mpPct', 'mp'], ['stPct', 'res'], ['skillsChefe', 'skills'], ['buffsChefe', 'buffs']]) {
      Object.defineProperty(cfg, destino, { get: () => RT.core.cfg[fonte] });
    }
    Object.defineProperty(cfg, 'ntfyTopico', { get: () => RT.core.cfg.avisos ? RT.core.cfg.ntfy : '' });
    est.ligado = false;
  }
  const logs = [];
  function log(m) { const s = new Date().toLocaleTimeString().slice(0, 8) + ' ' + m; logs.push(s); if (logs.length > 300) logs.shift(); if (RT) RT.log(m); else ui.log(s); try { root.console.log('[DG-BOT] ' + m); } catch (e) {} }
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
  function tecla(k, curando = false) {
    if (RT && !(curando ? RT.enabled('dungeon') && !RT.core.captcha() : RT.canAct('dungeon'))) return;
    const c = /^\d$/.test(k) ? 'Digit' + k : 'Key' + k.toUpperCase();
    const sintetico = () => { for (const t of ['keydown', 'keyup']) doc.dispatchEvent(new root.KeyboardEvent(t, { key: k, code: c, keyCode: k.toUpperCase().charCodeAt(0), which: k.toUpperCase().charCodeAt(0), bubbles: true })); };
    VTAHK.tecla(k, c, sintetico);
  }
  // setas seguradas (andar)
  const seguradas = new Set();
  function segura(ks) {
    if (RT && !RT.canAct('dungeon')) ks = [];
    const f = campo(); const alvos = f ? [doc, f.document] : [doc];
    const ev = (t, k) => {
      const sintetico = () => { for (const tg of alvos) tg.dispatchEvent(new root.KeyboardEvent(t, { key: k, code: k, bubbles: true })); };
      if (t === 'keydown') VTAHK.teclaDown(k, k, sintetico);
      else VTAHK.teclaUp(k, k, sintetico);
    };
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
    const sig = M.nome + '|' + [...abertos].sort().join(',') + '|' + (M.chaveNavegacao || '');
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
  function novaDg() {
    D = { feitos: new Set(), ignora: new Map(), tentativas: new Map(), desistidos: new Set(), marcos: new Set(),
      alvo: null, rota: null, ri: 0, ultPos: null, paradoT: agora(), alvoT: 0, lutaAte: 0, entrouT: agora(),
      destravT: -Infinity, morreuT: 0, fimClicado: 0, bausN: null };
    gradeCache = null;
  }

  // v1.1: dungeons novas (ex.: Tumba) guardam seq/alavancas/mímico em outro formato — padroniza
  function normDg(M) {
    const dg = M.dg || {};
    if (dg.__norm) return dg.__norm;
    const n = Object.assign({}, dg);
    n.mimicos = [].concat(dg.mimico || []).filter(Boolean);
    if (dg.seq && !Array.isArray(dg.seq)) { n.seq = dg.seq.ids || []; n.seqGrupo = dg.seq.grupo || dg.seqGrupo; }
    if (!n.alavancas && dg.abre) n.alavancas = dg.abre;
    if (Array.isArray(dg.mimico)) n.mimico = dg.mimico.find(m => m && m.x != null) || null;
    try { Object.defineProperty(dg, '__norm', { value: n, enumerable: false }); } catch (e) {}
    return n;
  }
  function ctx() {
    const f = campo(); if (!f) return null;
    const V = f.VT_MP, base = f.VT_MAPA; const d = V._dbg(); const k = +base.ks || 1.3;
    let M = base, mini = null;
    try { mini = f.VT_MINIMAPA?.(); } catch (_) {}
    if (DUNGEONS[cfg.dungeon]?.objetos && base.nome === 'dungeon_tumba') {
      try {
        const blocos = mini?.blocos?.();
        if (Array.isArray(blocos)) M = { ...base, blocks: blocos, chaveNavegacao: mini.chave };
      } catch (_) { mini = null; }
    }
    return { f, V, M, base, mini, d, k, px: d.x * k, py: d.y * k, arm: V._arm(), dg: normDg(base) };
  }
  const idInimigo = m => m.cacaId ?? m.mpId ?? m.id;
  function vivos(C) { return C.V._inim().filter(m => !m.morto && !(m.stats && (m.stats.dead || m.stats.hp <= 0))); }
  function pontoDoMapa(C, tipo, x, y) {
    return (C.mini?.pontos || []).find(p => p.tipo === tipo && Math.hypot(p.x-x,p.y-y) <= 3);
  }
  function observarQuebras(C) {
    if (!DUNGEONS[cfg.dungeon]?.objetos) return [];

    if (!D.quebras) D.quebras = new Map();
    const mimicos = new Set((C.dg.mimicos || []).map(m => m.id));
    const registros = new Map(C.arm.filter(a => a.t === 'quebra').map(a => [a.id,{id:a.id,x:a.x,y:a.y}]));
    for (const q of C.dg.quebras || []) registros.set(q.id,{id:q.id,x:q.x,y:q.y});
    const inimigos = C.V._inim();
    for (const m of inimigos) if (m.objeto && idInimigo(m)!=null) {
      const id = String(idInimigo(m) || '').replace(/^q:/,'');
      registros.set(id,{id,x:m.x*C.k,y:m.y*C.k});
    }
    for (const [id,q] of registros) {
      if (mimicos.has(id)) continue;
      const anterior = D.quebras.get(id);
      D.quebras.set(id,Object.assign(anterior || {},q));
    }
    for (const q of D.quebras.values()) {
      const m = inimigos.find(m => String(idInimigo(m)) === 'q:'+q.id || (m.objeto && idInimigo(m) === q.id));
      if (m) { q.hp = m.stats?.hp; q.morto = !!(m.morto || m.stats?.dead || q.hp <= 0); }
      const parede = C.base.blocks.some(b => b.grupo === q.id);
      const aberta = parede && C.mini && C.M !== C.base && !C.M.blocks.some(b => b.grupo === q.id);
      const morreu = q.morto || pontoDoMapa(C,'quebra',q.x,q.y)?.feito ||
        C.arm.some(a => a.t === 'quebra' && a.id === q.id && a.ativa);
      const confirmado = parede ? aberta && (morreu || !m) : !!morreu;
      if (confirmado && !q.confirmado) {
        log('quebrável confirmado '+q.id+(parede ? ' — passagem aberta' : ''));
        // Só o que foi confirmado individualmente fica em D.feitos; nada confirmado volta à fila.
        marco(C, 'quebra:'+q.id);
      }
      // Não reabrir uma parede já confirmada se o minimapa perder o marcador.
      q.confirmado = !!confirmado || !!(q.confirmado && (!parede || aberta));
    }
    return [...(D.quebras?.values() || [])];
  }

  function gruposAbertos(C) {
    const { M, arm } = C, dg = C.dg; const at = new Set(arm.filter(a => a.ativa).map(a => a.id));
    const ab = new Set(); const grupos = new Set(M.blocks.filter(b => b.grupo).map(b => b.grupo));
    const fal = falta();
    if (DUNGEONS[cfg.dungeon]?.objetos && C.mini && M !== C.base) {
      const fechados = new Set(M.blocks.filter(b => b.grupo).map(b => b.grupo));
      for (const b of C.base.blocks) if (b.grupo && !fechados.has(b.grupo)) ab.add(b.grupo);
      return ab;
    }
    for (const g of grupos) {
      const alav = (dg.alavancas || {})[g];
      if (alav && alav.length && alav.every(a => at.has(a))) ab.add(g);
      else if (g === dg.seqGrupo && (dg.seq || []).length && ((dg.seq.every(a => at.has(a))) ||
        (cfg.dungeon === 'tumba' ? /Sequência ✓/i.test(hudTxt()) : fal && !/runa/.test(fal)))) ab.add(g);
      else if (g === 'eco') { const b = M.armadilhas.find(a => a.t === 'barreira' && a.grupo === 'eco'); if (b && b.aberta) ab.add(g); }
      else if (g === 'fenda' && /secreta ✓/i.test(hudTxt())) ab.add(g);
    }
    // A barreira da Galeria depende de combate, não das alavancas. Consulta
    // somente a colisão real do motor; nunca solicita a abertura de uma porta.
    const perfil = DUNGEONS[cfg.dungeon];
    if (perfil?.mapa === M.nome && grupos.has(perfil.onda) && !ab.has(perfil.onda)) {
      try {
        const leitura = C.V?._rota?.(C.d.x, C.d.y, C.d.x, C.d.y);
        const portas = M.blocks.filter(b => b.grupo === perfil.onda);
        if (typeof leitura?.livre === 'function' && portas.length && portas.every(b =>
          leitura.livre((b.x + b.w / 2) / C.k, (b.y + b.h / 2) / C.k))) ab.add(perfil.onda);
      } catch (_) { /* Sem leitura válida, a passagem continua fechada no planejador. */ }
    }
    return ab;
  }

  function entradaDaDungeon(C) {
    const perfil = DUNGEONS[cfg.dungeon];
    if (perfil?.mapa !== C.M.nome || !perfil.entrada || C.d.morto || (RT && !RT.canAct('dungeon'))) return false;
    const b = [...doc.querySelectorAll('.vt-chefe-hud button')].find(b =>
      b.offsetParent !== null && !b.disabled && (b.textContent || '').replace(/\s+/g, ' ').trim().endsWith(perfil.entrada));
    if (!b) return false;
    segura([]); if (C.d.auto) autoJogo(C.V, false);
    D.alvo = null; D.rota = null; D.ultPos = null; D.semAlvoT = 0;
    if (agora() - (D.entradaT ?? -Infinity) >= 3000) {
      D.entradaT = agora(); VTAHK.clique(b); log('Galeria: entrando pela Entrada B liberada pelo jogo');
    }
    status = 'Galeria: aguardando a Entrada B';
    return true;
  }

  function perigos(C, alvoId) {
    const { M, arm } = C, dg = C.dg; const ev = [];
    const falsas = new Set(Object.keys(dg.falsas || {}));
    const seq = dg.seq || []; const at = new Set(arm.filter(a => a.ativa).map(a => a.id));
    let prox = null; for (const id of seq) if (!at.has(id)) { prox = id; break; }
    for (const a of arm) {
      if (a.id === alvoId) continue;
      // Gatilho de alavanca falsa ou fora da ordem: custo proibitivo no miolo (28 px), alto no entorno.
      if (a.t === 'alavanca' && falsas.has(a.id)) ev.push([a.x, a.y, cfg.dungeon === 'tumba' ? 85 : 48, 400], [a.x, a.y, 28, 100000]);
      else if (a.t === 'alavanca' && seq.includes(a.id) && a.id !== prox && !at.has(a.id)) ev.push([a.x, a.y, cfg.dungeon === 'tumba' ? 80 : 40, 400], [a.x, a.y, 28, 100000]);
      else if (a.t === 'placa') ev.push([a.x, a.y, 30, 200]);
    }
    if (dg.mimico) ev.push([dg.mimico.x, dg.mimico.y, 70, 200]);
    if (cfg.dungeon === 'tumba') for (const a of arm) {
      if ((dg.mimicos || []).some(m => m.id === a.id)) ev.push([a.x, a.y, 100, 600]);
      if (a.t === 'empurra' && a.id !== alvoId) ev.push([a.x, a.y, 38, 2000]);
    }
    for (const a of M.armadilhas) {
      if (a.t === 'geiser') ev.push([a.x, a.y, a.r || 70, 25]);
      else if (a.t === 'fogo') ev.push([a.x + (a.w || 0) / 2, a.y + (a.h || 0) / 2, Math.max(a.w || 0, a.h || 0) / 2 + 10, 25]);
    }
    return ev;
  }

  function listaAlvos(C) {
    const { M, arm } = C, dg = C.dg; const L = [];
    const quebras = observarQuebras(C);
    const falsas = new Set(Object.keys(dg.falsas || {})); const seq = dg.seq || [];
    const at = new Set(arm.filter(a => a.ativa).map(a => a.id));
    let prox = null; for (const id of seq) if (!at.has(id)) { prox = id; break; }
    const mim = new Set([dg.mimico?.id, ...(cfg.dungeon === 'tumba' ? (dg.mimicos || []).map(m => m.id) : [])]);
    const bh = bausHud(); const bausCompletos = bh && bh.n >= bh.t;
    const chefeOk = /chefe ✓/i.test(hudTxt());
    const vitoria = new Set(M.armadilhas.filter(a => a.t === 'bau' && a.grupo === 'vitoria').map(a => a.id));
    // Uma porta que abre e fecha (sala amaldiçoada) não renova tentativas: só marcos reais renovam.
    const ig = k => D.feitos.has(k) || D.desistidos?.has(k) || (D.ignora.get(k) || 0) > agora();
    for (const a of arm) {
      const k = a.id + '@' + a.x + ',' + a.y; if (a.ativa || pontoDoMapa(C,a.t,a.x,a.y)?.feito || ig(k)) continue;
      if (a.t === 'moeda') L.push({ k, id: a.id, t: 'moeda', x: a.x, y: a.y, pri: 1 });
      else if (a.t === 'bau') { if (mim.has(a.id) || bausCompletos || (vitoria.has(a.id) && !chefeOk)) continue; L.push({ k, id: a.id, t: 'bau', x: a.x, y: a.y, pri: 1 }); }
      else if (a.t === 'alavanca') {
        if (falsas.has(a.id)) continue;
        if (seq.includes(a.id)) { if (a.id === prox) L.push({ k, id: a.id, t: 'alavanca', x: a.x, y: a.y, pri: 0 }); continue; }
        L.push({ k, id: a.id, t: 'alavanca', x: a.x, y: a.y, pri: 0 });
      }
    }
    // Se a rota passar longe do ninho, buscar apenas moedas/baús deixaria a
    // onda viva e a ala norte inacessível. Os IDs vêm dos mobs dessa partida.
    const perfil = DUNGEONS[cfg.dungeon];
    if (perfil?.mapa === M.nome && perfil.onda && !gruposAbertos(C).has(perfil.onda)) {
      const ids = new Set((dg.mobs || []).flatMap((m, i) => m[3] === perfil.onda ? ['dg' + i] : []));
      for (const m of vivos(C)) {
        const id = ids.has(idInimigo(m)) ? idInimigo(m) : null;
        if (id && Number.isFinite(m.x) && Number.isFinite(m.y)) {
          const k = 'onda:' + id;
          if (!ig(k)) L.push({ k, id, t: 'onda', x: m.x * C.k, y: m.y * C.k, pri: 0 });
        }
      }
    }
    if (perfil?.objetos && perfil.mapa === M.nome) {
      const fal = falta();
      for (const peso of perfil.pesos) {
        const placa = arm.find(a => a.id === peso.id), objeto = arm.find(a => a.id === peso.objeto);
        if (placa && !placa.ativa && objeto && !ig('peso:' + peso.id))
          L.push({ k: 'peso:' + peso.id, id: peso.id, t: 'peso', x: objeto.x, y: objeto.y, peso, pri: 0 });
      }
      if (/c[âa]mara[s]? secreta/i.test(fal)) for (const zona of dg.secretas || []) {
        const [x,y,r,id] = zona;
        if (Number.isFinite(x) && Number.isFinite(y) && !ig('secreta:' + id))
          L.push({ k: 'secreta:' + id, id, t: 'secreta', x, y, raio: r, pri: 1 });
      }
    }
    // Vasos canopo (Q6–Q9 na Tumba) também aparecem em dg.quebras, mas não entram no contador
    // "Falta: N quebráveis" do HUD e ficam dentro da câmara do chefe: persegui-los abria a luta
    // do chefe antes da hora e com pouca vida. Só paredes (que bloqueiam passagem) contam enquanto
    // houver paredes; se o HUD ainda pedir quebráveis sem paredes restantes, vale o quebrável avulso.
    const paredeDe = q => C.base.blocks.some(b => b.grupo === q.id);
    const paredesRestantes = quebras.filter(q => !q.confirmado && paredeDe(q)).length;
    const nQuebra = +((falta().match(/(\d+)\s+quebr[aá]ve/i) || [])[1] || 0);
    for (const q of quebras) {
      if (q.confirmado || ig('quebra:'+q.id)) continue;
      const parede = paredeDe(q);
      if (!parede && paredesRestantes > 0) continue;
      if (!parede && paredesRestantes === 0 && nQuebra === 0) continue;
      L.push({ k:'quebra:'+q.id, id:q.id, t:'quebra', x:q.x, y:q.y, pri:0 });
    }
    return L;
  }

  function rotaQuebra(C, alvo, usados = []) {
    const ab = gruposAbertos(C), G = grade(C.M,ab), {W,H,g} = G;
    // Testar muitos pontos do outro lado de uma porta fechada com A* bloqueia
    // o ciclo de poções. Rotula as áreas conectadas uma vez por mudança do mapa.
    if (!G.zonas) {
      const zonas = G.zonas = new Int32Array(g.length), fila = new Int32Array(g.length);
      let numero = 0;
      for (let inicio = 0; inicio < g.length; inicio++) if (!g[inicio] && !zonas[inicio]) {
        let leitura = 0, fim = 1; fila[0] = inicio; zonas[inicio] = ++numero;
        while (leitura < fim) {
          const i = fila[leitura++], x = i%W, y = Math.floor(i/W);
          for (const n of [x ? i-1 : -1,x+1 < W ? i+1 : -1,y ? i-W : -1,y+1 < H ? i+W : -1])
            if (n >= 0 && !g[n] && !zonas[n]) { zonas[n] = numero; fila[fim++] = n; }
        }
      }
    }
    const sx = Math.max(0,Math.min(W-1,Math.floor(C.px/S))), sy = Math.max(0,Math.min(H-1,Math.floor(C.py/S)));
    let zona = G.zonas[sy*W+sx];
    for (let r = 1; !zona && r < 4; r++) for (let dy = -r; dy <= r && !zona; dy++) for (let dx = -r; dx <= r && !zona; dx++) {
      const x = sx+dx, y = sy+dy;
      if (x >= 0 && y >= 0 && x < W && y < H) zona = G.zonas[y*W+x];
    }
    if (!zona) return null;
    const livre = (x,y) => [[0,0],[-10,0],[10,0],[0,-6],[0,6]].every(([dx,dy]) => {
      const xx = Math.floor((x+dx)/S), yy = Math.floor((y+dy)/S);
      return xx >= 0 && yy >= 0 && xx < W && yy < H && !g[yy*W+xx];
    });
    // O ponto livre e alcançável mais perto do quebrável vence; cada nova tentativa fica a 12 px ou mais das anteriores.
    // 12 px: apoios da Q1 ficam num bloco de ~32 px; excluir tudo em 20 px deixava uma única posição.
    const candidatos = apoiosQuebra(C, alvo).filter(p => !usados.some(u => Math.hypot(u.x-p.x,u.y-p.y) < 12) &&
      livre(p.x,p.y) && G.zonas[Math.floor(p.y/S)*W+Math.floor(p.x/S)] === zona);
    candidatos.sort((a,b) => (b.dica ? 1 : 0)-(a.dica ? 1 : 0) || a.d-b.d || Math.hypot(a.x-C.px,a.y-C.py)-Math.hypot(b.x-C.px,b.y-C.py));
    let testados = 0;
    for (const p of candidatos) {
      if (++testados > 12) break;
      const rota = caminho(C.M,ab,C.px,C.py,p.x,p.y,perigos(C,alvo.id));
      if (rota && Math.hypot(rota.pts.at(-1).x-p.x, rota.pts.at(-1).y-p.y) < 16) return {x:p.x,y:p.y,dir:p.dir,custo:rota.custo,dica:!!p.dica,d:p.d};
    }
    return null;
  }
  // Seta que vira o personagem do ponto (x,y) para o alvo.
  const setaPara = (x, y, ax, ay) => Math.abs(ax-x) >= Math.abs(ay-y) ? (ax > x ? 'ArrowRight' : 'ArrowLeft') : (ay > y ? 'ArrowDown' : 'ArrowUp');
  // Onde ficar para acertar um quebrável: o ponto livre mais perto do próprio quebrável (q.x, q.y).
  // No jogo (20/12, Tumba), a Q1 fica no meio de uma coluna e o único lado alcançável no início fica a
  // ~96 px dela; ali o personagem a destruiu. Pontos fixos (eixos a 24–80 px, anel diagonal) não
  // achavam esse lugar. Antes de tudo vem a posição gravada, quando a rota tem a quebra registrada.
  const ALCANCE_QUEBRA = 112;
  // Build 1 (Farm/Upar) tem recarga de ~12-13 s nas skills da barra; 7 s sem dano trocava de
  // posição antes da próxima skill ficar pronta e o quebrável nunca terminava. 16 s cobre a recarga.
  const ESPERA_DANO_MS = 16000;
  const TENTATIVAS_QUEBRA = 4; // blocos de posições antes de sair da fila; alavanca nova reinicia
  function apoiosQuebra(C, q) {
    const lista = [];
    const dica = dicaModelo(C, 'quebra', q.id);
    if (dica && Math.hypot(dica.x-q.x, dica.y-q.y) <= 140)
      lista.push({ x: dica.x, y: dica.y, dir: setaPara(dica.x, dica.y, q.x, q.y), d: 0, dica: true });
    for (let dx = -ALCANCE_QUEBRA; dx <= ALCANCE_QUEBRA; dx += 8) for (let dy = -ALCANCE_QUEBRA; dy <= ALCANCE_QUEBRA; dy += 8) {
      const d = Math.hypot(dx, dy);
      if (d < 16 || d > ALCANCE_QUEBRA) continue;
      lista.push({ x: q.x+dx, y: q.y+dy, dir: setaPara(q.x+dx, q.y+dy, q.x, q.y), d });
    }
    return lista;
  }
  // Conhecimento tirado da gravação: posição do personagem quando o jogo confirmou o objetivo.
  function dicaModelo(C, t, id) {
    if (!MOD || !modelos?.usar?.()) return null;
    if (D.dicas === undefined) {
      D.dicas = null;
      try {
        const m = modelos.porMapa(C.M.nome) || modeloDe(cfg.dungeon);
        if (m) { D.dicas = new Map(); for (const p of m.passos) if (p.obj && p.m === C.M.nome) D.dicas.set(p.obj.t+':'+p.obj.id, { x: p.x, y: p.y }); }
      } catch (_) { D.dicas = null; }
    }
    return D.dicas?.get(t+':'+id) || null;
  }
  function controlarQuebra(C, alvo) {
    const q = observarQuebras(C).find(q => q.id === alvo.id);
    alvo.t ||= 'quebra'; alvo.k ||= 'quebra:' + alvo.id;
    if (q?.confirmado) { segura([]); if (C.d.auto) autoJogo(C.V, false); D.alvo = null; D.quebra = null; D.rota = null; return true; }
    if (!q) return desistirObjetivo(alvo, 'Quebrável '+alvo.id+' sumiu sem confirmação do jogo');
    if (!D.quebra || D.quebra.id !== q.id) D.quebra = {id:q.id,hp:q.hp,progresso:agora(),tentativa:0,usados:[],hx:C.px,hy:C.py};
    const P = D.quebra;
    if (q.hp < P.hp) { P.progresso = agora(); P.tentativa = 0; P.danoT = agora(); }
    P.hp = q.hp;
    if (q.morto) {
      segura([]); if (C.d.auto) autoJogo(C.V, false);
      status = 'confirmando a abertura da parede '+q.id;
      if (!P.aguardando) P.aguardando = agora();
      if (agora()-P.aguardando > 10000) return desistirObjetivo(alvo, 'Parede '+q.id+' destruída, mas a passagem não abriu');
      return true;
    }
    if (P.apoio) {
      const dist = Math.hypot(C.px-P.apoio.x,C.py-P.apoio.y);
      if (dist > 8 && dist < (P.melhor ?? Infinity)-4) { P.melhor = dist; P.progresso = agora(); }
    }
    // Sem dano e sem se aproximar por ESPERA_DANO_MS: troca de posição. Checado antes de mirar/atacar para nunca ser pulado.
    if (agora()-P.progresso >= ESPERA_DANO_MS && P.apoio) {
      segura([]); if (C.d.auto) autoJogo(C.V, false); P.tentativa++; P.melhor = Infinity; P.usados.push(P.apoio); P.apoio = null; D.rota = null; D.ultPos = null; P.progresso = agora();
      if (P.tentativa >= LIMITE.tentativasQuebra) return desistirObjetivo(alvo, 'Quebrável '+q.id+' continua intacto após '+P.tentativa+' posições; não foi considerado concluído');
      log('quebrável '+q.id+' ainda vivo — reposicionando para tentar novamente');
    }
    if (!P.apoio) {
      P.apoio = rotaQuebra(C,q,P.usados);
      // Só aproximação real conta como avanço: a distância inicial ao novo ponto é a referência.
      if (P.apoio) P.melhor = Math.hypot(C.px-P.apoio.x,C.py-P.apoio.y);
    }
    if (!P.apoio) {
      segura([]); if (C.d.auto) autoJogo(C.V, false); status = 'buscando acesso ao quebrável '+q.id;
      if (agora()-P.progresso >= ESPERA_DANO_MS) return desistirObjetivo(alvo, 'Sem acesso para destruir '+q.id);
      return true;
    }
    const distancia = Math.hypot(C.px-P.apoio.x,C.py-P.apoio.y);
    if (distancia > 8) {
      if (C.d.auto) autoJogo(C.V, false);
      P.mirouT = -Infinity;
      if (!andaAte(C,P.apoio,'quebra:'+q.id+':'+P.tentativa, distancia < 40 ? P : undefined)) P.apoio = null;
      status = 'aproximando para destruir '+q.id;
    } else {
      // Mirar: segurar a seta na direção do quebrável por um instante. Repete a cada 2,5 s sem dano,
      // porque o automático do jogo pode virar o personagem para um monstro.
      if (agora()-(P.mirouT ?? -Infinity) >= 2500 && agora()-(P.danoT ?? -Infinity) >= 2500) {
        P.mirouT = agora();
        if (C.d.auto) autoJogo(C.V, false);
        const token = {}; P.pulso = token; segura([P.apoio.dir || setaPara(C.px,C.py,q.x,q.y)]);
        setTimeout(() => { if (D?.quebra === P && P.pulso === token) segura([]); }, 60);
        status = 'mirando '+q.id;
        return true;
      }
      segura([]);
      if (!C.d.auto) autoJogo(C.V, true); if (RT) RT.atacar();
      else if (agora()-(P.skillT || 0) >= 350) { const sk = cfg.skillsChefe.split(',').map(k => k.trim()).filter(Boolean); P.skillI = ((P.skillI || 0)+1)%Math.max(1,sk.length); if (sk.length) tecla(sk[P.skillI]); P.skillT = agora(); }
      status = 'destruindo '+q.id+' — aguardando confirmação';
    }
    return true;
  }

  function segmentoPeso(objeto, rota) {
    let melhor = null;
    for (let i = 0; i < rota.length - 1; i++) {
      const a = rota[i], b = rota[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
      const t = Math.max(0, Math.min(1, ((objeto.x-a[0])*dx+(objeto.y-a[1])*dy)/(dx*dx+dy*dy)));
      const distancia = Math.hypot(objeto.x-a[0]-t*dx, objeto.y-a[1]-t*dy);
      if (!melhor || distancia <= melhor.distancia) melhor = { i, distancia };
    }
    return melhor && melhor.distancia <= 80 ? melhor.i : null;
  }
  // Estátua deixada fora do trajeto (ex.: uma partida anterior incompleta). Em vez de desistir
  // da placa para sempre, entra no trecho mapeado mais próximo por uma linha livre e segue a rota.
  function rotaPesoAjustada(C, objeto, plano) {
    const R = plano.rota, { W, H, g } = grade(C.M, gruposAbertos(C));
    const livre = (x,y) => [[0,0],[-10,0],[10,0],[0,-6],[0,6]].every(([ox,oy]) => {
      const xx = Math.floor((x+ox)/S), yy = Math.floor((y+oy)/S);
      return xx >= 0 && yy >= 0 && xx < W && yy < H && !g[yy*W+xx];
    });
    const linhaLivre = (x0,y0,x1,y1) => {
      const n = Math.max(1, Math.ceil(Math.hypot(x1-x0,y1-y0)/8));
      for (let t = 0; t <= n; t++) {
        const x = x0+(x1-x0)*t/n, y = y0+(y1-y0)*t/n;
        if (!livre(x,y)) return false;
      }
      return true;
    };
    let melhor = null;
    for (let k = 0; k < R.length - 1; k++) {
      const a = R[k], b = R[k+1], dx = b[0]-a[0], dy = b[1]-a[1];
      let entrada = null;
      if (dx === 0) { // trecho vertical: entra empurrando na horizontal até a linha x=a[0]
        const y0 = Math.min(a[1],b[1])-6, y1 = Math.max(a[1],b[1])+6;
        if (objeto.y >= y0 && objeto.y <= y1 && Math.abs(objeto.x-a[0]) >= 1) entrada = [a[0], objeto.y];
      } else if (dy === 0) { // trecho horizontal: entra empurrando na vertical até a linha y=a[1]
        const x0 = Math.min(a[0],b[0])-6, x1 = Math.max(a[0],b[0])+6;
        if (objeto.x >= x0 && objeto.x <= x1 && Math.abs(objeto.y-a[1]) >= 1) entrada = [objeto.x, a[1]];
      }
      if (!entrada || !linhaLivre(objeto.x, objeto.y, entrada[0], entrada[1])) continue;
      const rota = [[objeto.x, objeto.y], entrada, ...R.slice(k+1)];
      let dist = Math.abs(entrada[0]-objeto.x)+Math.abs(entrada[1]-objeto.y)+
        Math.abs(R[k+1][0]-entrada[0])+Math.abs(R[k+1][1]-entrada[1]);
      for (let j = k+2; j < R.length; j++) dist += Math.abs(R[j][0]-R[j-1][0])+Math.abs(R[j][1]-R[j-1][1]);
      if (!melhor || dist < melhor.dist) {
        const laterais = rota.map((_, j) => j === 0 ? 0 : plano.laterais?.[k+j-1]);
        melhor = { dist, rota, laterais };
      }
    }
    return melhor;
  }
  function pulsoPeso(P, teclaDirecao, ms) {
    const token = {}; P.pulso = token;
    segura([teclaDirecao]);
    setTimeout(() => { if (D?.peso === P && P.pulso === token) segura([]); }, ms);
  }
  function apoioPeso(C, objeto, dx, dy, lateral) {
    const { W, H, g } = grade(C.M, gruposAbertos(C));
    const livre = (x,y) => [[0,0],[-10,0],[10,0],[0,-6],[0,6]].every(([ox,oy]) => {
      const xx = Math.floor((x+ox)/S), yy = Math.floor((y+oy)/S);
      return xx >= 0 && yy >= 0 && xx < W && yy < H && !g[yy*W+xx];
    });
    for (const distancia of dx ? [lateral ? 36 : 52,48,44,40,36,32] : [38,34,30,26]) {
      const p = { x: objeto.x-dx*distancia+(dy ? lateral : 0), y: objeto.y-dy*distancia+(dx ? lateral : 0) };
      if (livre(p.x,p.y)) return p;
    }
    return null;
  }
  function controlarPeso(C, alvo) {
    if (C.d.morto || (RT && !RT.canAct('dungeon'))) { segura([]); return true; }
    alvo.t ||= 'peso'; alvo.k ||= 'peso:' + alvo.peso.id;
    const plano = alvo.peso, placa = C.arm.find(a => a.id === plano.id), objeto = C.arm.find(a => a.id === plano.objeto);
    if (placa?.ativa) { segura([]); D.peso = null; D.alvo = null; D.rota = null; return true; }
    if (!objeto || !placa) { desistirObjetivo(alvo, 'Tumba: placa ou estátua indisponível'); return true; }
    if (C.d.auto) autoJogo(C.V, false);
    if (!D.peso || D.peso.id !== plano.id) {
      let i = segmentoPeso(objeto, plano.rota), rota = plano.rota, laterais = plano.laterais;
      if (i == null) {
        const ajuste = rotaPesoAjustada(C, objeto, plano);
        if (!ajuste) { desistirObjetivo(alvo, 'Tumba: estátua ' + plano.objeto + ' fora do trajeto mapeado; confira sua posição'); return true; }
        i = 0; rota = ajuste.rota; laterais = ajuste.laterais;
        log('Tumba: estátua ' + plano.objeto + ' fora do trajeto; entrando no trecho mapeado para a placa ' + plano.id);
      }
      D.peso = { id: plano.id, i, rota, laterais, fase: 'aproximar', x: objeto.x, y: objeto.y, mudou: agora(), velocidade: .325,
        hx: C.px, hy: C.py, andou: agora() };
    }
    const P = D.peso, mov = Math.hypot(objeto.x-P.x, objeto.y-P.y), dt = agora()-(P.em || agora());
    if (Math.hypot(C.px-P.hx, C.py-P.hy) > 3) { P.hx = C.px; P.hy = C.py; P.andou = agora(); }
    if (mov > 2) { P.mudou = agora(); if (dt > 0) P.velocidade = Math.max(.05, Math.min(1, mov/dt)); }
    P.x = objeto.x; P.y = objeto.y; P.em = agora();
    if (P.i >= P.rota.length - 1) {
      segura([]); status = 'Tumba: aguardando a placa ' + plano.id;
      if (agora()-P.mudou > 5000) desistirObjetivo(alvo, 'Tumba: a placa ' + plano.id + ' ainda não confirmou o peso');
      return true;
    }
    const a = P.rota[P.i], b = P.rota[P.i+1], dx = Math.sign(b[0]-a[0]), dy = Math.sign(b[1]-a[1]);
    const falta = dx ? (b[0]-objeto.x)*dx : (b[1]-objeto.y)*dy;
    const tolerancia = P.i === P.rota.length - 2 || Math.hypot(b[0]-a[0], b[1]-a[1]) < 24 ? 3 : 10;
    if (falta <= tolerancia) { segura([]); P.i++; P.fase = 'aproximar'; P.mudou = agora(); D.rota = null; return true; }
    const deslocamento = P.laterais?.[P.i] || 0;
    const atras = apoioPeso(C, objeto, dx, dy, deslocamento);
    if (!atras) { desistirObjetivo(alvo, 'Tumba: sem espaço atrás da estátua ' + plano.objeto); return true; }
    const lateral = dx ? C.py-objeto.y-deslocamento : C.px-objeto.x-deslocamento;
    const distanciaAtras = (objeto.x-C.px)*dx+(objeto.y-C.py)*dy;
    // Na faixa lateral, poucos pixels a mais deixam o personagem fora do
    // alcance do empurrão, mesmo que pareça estar encostado na estátua.
    const toleranciaLateral = deslocamento ? 1.5 : 18;
    if (P.fase === 'aproximar') {
      if (agora()-P.andou > 12000) { desistirObjetivo(alvo, 'Tumba: não consegui posicionar atrás de ' + plano.objeto); return true; }
      if (Math.hypot(C.px-atras.x, C.py-atras.y) > 10) {
        const chave = 'peso:' + plano.id + ':' + P.i + ':' + Math.round(objeto.x/16) + ',' + Math.round(objeto.y/16);
        if (!andaAte(C, atras, chave, P)) { desistirObjetivo(alvo, 'Tumba: sem caminho para ficar atrás da estátua ' + plano.objeto); }
        else { P.mudou = agora(); status = 'Tumba: posicionando atrás de ' + plano.objeto; }
        return true;
      }
      if (Math.abs(lateral) > toleranciaLateral) {
        pulsoPeso(P, dx ? (lateral > 0 ? 'ArrowUp' : 'ArrowDown') : (lateral > 0 ? 'ArrowLeft' : 'ArrowRight'), Math.max(4,Math.min(16,Math.abs(lateral)/.65)));
        return true;
      }
      P.fase = 'empurrar'; P.mudou = agora();
    }
    if (Math.abs(lateral) > toleranciaLateral+3 || distanciaAtras < (deslocamento ? 5 : 12) || distanciaAtras > 85) { segura([]); P.fase = 'aproximar'; D.rota = null; return true; }
    if (agora()-P.mudou > 12000) { desistirObjetivo(alvo, 'Tumba: estátua ' + plano.objeto + ' não avançou; confira o caminho'); return true; }
    const duracao = Math.max(8, Math.min(50, falta / (P.velocidade * 2)));
    pulsoPeso(P, dx ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : (dy > 0 ? 'ArrowDown' : 'ArrowUp'), duracao);
    status = 'Tumba: empurrando ' + plano.objeto + ' para ' + plano.id;
    return true;
  }

  function chefeVivo(C) {
    // o chefe é o de maior vida máxima, bem acima do segundo
    const mh = m => (m.stats && m.stats.base && m.stats.base.maxHP) || 0;
    const vs = vivos(C).filter(m=>!m.objeto && !String(idInimigo(m)).startsWith('q:')).sort((a, b) => mh(b) - mh(a)); if (!vs.length) return null;
    return mh(vs[0]) >= 50000 && (!vs[1] || mh(vs[0]) > 3 * mh(vs[1])) ? vs[0] : null;
  }
  function camaraChefe(C) {
    const cp = C.M.chefePos;
    if (!Array.isArray(cp) || cp.length < 2 || !cp.every(Number.isFinite)) return null;
    const casa = C.dg.casaChefe;
    if (Array.isArray(casa) && casa.length === 4 && casa.every(Number.isFinite) && casa[2] > casa[0] && casa[3] > casa[1]) {
      const mx = Math.min(32,(casa[2]-casa[0])/4), my = Math.min(32,(casa[3]-casa[1])/4);
      const x0 = casa[0]+mx, x1 = casa[2]-mx, y0 = casa[1]+my, y1 = casa[3]-my;
      return { x: Math.max(x0,Math.min(x1,cp[0])), y: Math.max(y0,Math.min(y1,cp[1])),
        dentro: C.px >= x0 && C.px <= x1 && C.py >= y0 && C.py <= y1 };
    }
    // Mapas antigos não expõem o retângulo: aproximar da posição fixa da sala,
    // nunca da posição atual do chefe, que pode ter vindo até a ponte.
    return { x: cp[0], y: cp[1], dentro: Math.hypot(C.px-cp[0],C.py-cp[1]) <= 110 };
  }
  function entrarCamaraChefe(C, chefe) {
    const sala = camaraChefe(C);
    if (!sala || !chefe || sala.dentro) {
      if (D.entrandoChefe) { D.entrandoChefe = false; D.alvo = null; D.rota = null; D.ultPos = null; }
      return false;
    }
    if (!D.entrandoChefe && D.alvo?.t !== 'chefe' && Math.hypot(chefe.x-C.d.x,chefe.y-C.d.y) >= 420) return false;
    if (!D.entrandoChefe) {
      segura([]); D.entrandoChefe = true; D.alvo = null; D.peso = null; D.rota = null; D.ultPos = null;
      log('Entrando na câmara antes de enfrentar o chefe');
    }
    if (C.d.auto) autoJogo(C.V, false);
    D.lutaAte = 0;
    const ok = andaAte(C,sala,'camara-chefe');
    status = ok ? 'entrando na câmara do chefe' : 'aguardando caminho para a câmara do chefe';
    if (!ok) segura([]);
    if (agora()-D.paradoT > 12000) { D.entrandoChefe = false; pausarDg(C, 'Não consegui entrar na câmara do chefe; confira a passagem'); }
    return true;
  }
  function bausHud() { const m = hudTxt().match(/Baús\s*(\d+)\/(\d+)/); return m ? { n: +m[1], t: +m[2] } : null; }

  function andaAte(C, alvoXY, chave, preciso) {
    const t = agora();
    // 3.43.28: conta só deslocamento real (3 px). Antes, estar a menos de 26 px do alvo (sem chegar
    // aos 10 px, por parede/obstáculo) zerava o relógio todo tique e o Destravar nunca era tentado.
    if (!D.ultPos || D.rotaK !== chave || Math.hypot(C.px - D.ultPos.x, C.py - D.ultPos.y) >= 3) {
      D.ultPos = { x: C.px, y: C.py };
      D.paradoT = t;
    }
    // A rota pode mudar sem o personagem andar. Só movimento reinicia o relógio.
    const repetir = t - D.paradoT >= 1200 && t - D.rotaT >= 1200;
    if (repetir) segura([]); // reenvia keydown mesmo se a direção continuar igual
    const precisa = !D.rota || D.rotaK !== chave || t - D.rotaT > 4000 || repetir;
    if (precisa) {
      const r = caminho(C.M, gruposAbertos(C), C.px, C.py, alvoXY.x, alvoXY.y, perigos(C, alvoXY.id));
      D.rota = r; D.ri = 0; D.rotaK = chave; D.rotaT = t;
      if (!r) return false;
    }
    const pts = D.rota.pts;
    while (D.ri < pts.length - 1 && Math.hypot(pts[D.ri].x - C.px, pts[D.ri].y - C.py) < 14) D.ri++;
    const p = preciso && D.ri === pts.length-1 ? alvoXY : pts[D.ri]; const dx = p.x - C.px, dy = p.y - C.py;
    const ks = [];
    if (Math.abs(dx) > 6 && Math.abs(dx) >= Math.abs(dy) * 0.4) ks.push(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
    if (Math.abs(dy) > 6 && Math.abs(dy) >= Math.abs(dx) * 0.4) ks.push(dy > 0 ? 'ArrowDown' : 'ArrowUp');
    if (preciso && ks.length) {
      const token = {}; preciso.pulso = token; segura(ks);
      setTimeout(() => { if (D && [D.peso, D.pendente, D.quebra, D.lev].includes(preciso) && preciso.pulso === token) segura([]); }, Math.max(8,Math.min(50,Math.hypot(dx,dy)/.65)));
    } else segura(ks);
    return true;
  }

  function cuidaVida(C, chefe, Z) {
    Z = Z || D || A;
    if (C.d.morto || C.d.hp <= 0) return;
    const pronta = seletor => { const b = doc.querySelector(seletor); return !b || (!b.disabled && !b.classList.contains('zero') && !b.classList.contains('rcb-recarga')); };
    const sorteia = () => 700 + Math.random() * 500; // no Bot Completo: 0,7s a 1,2s entre poções do mesmo tipo
    const mx = hpMax() || 1;
    // 3.43.31: no chefe, bebe 10% mais cedo também no Bot Completo (antes o +10 só valia fora do RT;
    // na Fornalha o chefe tirava o resto da vida entre uma poção e outra).
    const limiteHp = Math.min(95, cfg.hpPct + (chefe ? 10 : 0));
    if (C.d.hp / mx * 100 < limiteHp && (!RT || pronta('.rcb-pot.rcb-hp')) && agora() - (Z.potT || 0) >= (RT ? Z.potG || 0 : chefe ? 600 : 900)) { tecla(cfg.teclaHp, !!RT); Z.potT = agora(); Z.potG = sorteia(); }
    if (C.d.st != null && C.d.st < cfg.stPct && (!RT || pronta('.rcb-pot.rcb-stp')) && agora() - (Z.stT || 0) >= (RT ? Z.stG || 0 : 3000)) { tecla(cfg.teclaSt, !!RT); Z.stT = agora(); Z.stG = sorteia(); }
    Z.mpMax = Math.max(Z.mpMax || 0, C.d.mana || 0);
    if (Z.mpMax && C.d.mana / Z.mpMax * 100 < cfg.mpPct && (!RT || pronta('.rcb-pot.rcb-mp')) && agora() - (Z.mpT || 0) >= (RT ? Z.mpG || 0 : 1500)) { tecla(cfg.teclaMp, !!RT); Z.mpT = agora(); Z.mpG = sorteia(); }
  }

  // ====================== MODO ASSISTÊNCIA (v1.1) ======================
  // Você anda e decide tudo; o bot só bebe poções e, com inimigo perto, solta as skills e os buffs.
  const A = {}; let assistStatus = '';
  const lista = s => String(s || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  function assistir() {
    const C = ctx(); if (!C || !C.M.dungeon) { assistStatus = 'fora da dungeon (aguardando)'; return; }
    if (C.d.morto) { assistStatus = 'morto'; return; }
    const chefe = chefeVivo(C);
    cuidaVida(C, !!(chefe && Math.hypot(chefe.x - C.d.x, chefe.y - C.d.y) < 420), A);
    let pd = 1e9; for (const m of vivos(C)) pd = Math.min(pd, Math.hypot(m.x - C.d.x, m.y - C.d.y));
    if (pd > 260) { assistStatus = 'sem inimigo perto'; return; }
    const sk = lista(cfg.skillsChefe);
    if (sk.length && agora() - (A.skT || 0) > 350) { A.skI = ((A.skI || 0) + 1) % sk.length; tecla(sk[A.skI]); A.skT = agora(); }
    if (agora() - (A.bfT || 0) > 20000) { for (const b of lista(cfg.buffsChefe)) tecla(b); A.bfT = agora(); }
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
    if (bs.length) { VTAHK.clique(bs[0]); return true; }
    return false;
  }
  function clicaDestravar() { const b = [...doc.querySelectorAll('.vt-chefe-hud button')].find(b => /Destravar/i.test(b.textContent)); if (b && !b.disabled) { VTAHK.clique(b); return true; } return false; }

  let status = '';
  // Desistir de uma partida. Em Chefes + Dungeon o bot sai da Dungeon e volta aos chefes;
  // no modo Dungeon puro ele pausa dentro da partida, como antes, para você conferir.
  function pausarDg(C, motivo) {
    segura([]); if (C.d.auto) autoJogo(C.V, false);
    status = motivo; log(motivo);
    D.controle = null;
    if (['chefesDungeon', 'diarias'].includes(RT?.modoBase?.())) {
      D.desistiu = motivo;
      if (!D.saindo) D.saindo = { t: agora(), clique: -Infinity };
      return true;
    }
    if (RT) RT.pausar(motivo); else terminar(motivo);
    return true;
  }
  function confirmarSaida() {
    // ARC 5.6: o botão "Sair da fornalha" abre a janela própria #dgSairBox (Ficar/Sair).
    const dgBox = doc.getElementById?.('dgSairBox');
    if (dgBox && dgBox.getClientRects?.().length) {
      const simDg = dgBox.querySelector('.dgs-sim');
      if (simDg && simDg.getClientRects?.().length) { VTAHK.clique(simDg); return true; }
    }
    const box = doc.getElementById?.('cfmBox');
    if (!box || !box.getClientRects?.().length) return false;
    if (!/sair|abandon|deixar|tumba|dungeon|masmorra|galeria|fornalha/i.test(box.innerText || box.textContent || '')) return false;
    const sim = box.querySelector('#cfmYes'); if (!sim) return false;
    VTAHK.clique(sim); return true;
  }
  function sairDesistindo(C) {
    segura([]); if (C.d.auto) autoJogo(C.V, false);
    status = 'saindo da Dungeon: ' + D.desistiu;
    if (confirmarSaida()) { log('confirmei a saída da Dungeon'); return true; }
    if (agora() - D.saindo.clique >= 3000) { D.saindo.clique = agora(); sairDg(); }
    if (agora() - D.saindo.t > LIMITE.saidaMs) {
      const motivo = 'Não consegui sair da Dungeon depois de desistir: ' + D.desistiu;
      D.saindo = null; log(motivo);
      if (RT?.modoBase?.() === 'diarias') { RT.diariasConcluir?.('dungeon', motivo); D = null; }
      else if (RT) RT.pausar(motivo); else terminar(motivo);
    }
    return true;
  }
  // Vigia da partida. Progresso é só avanço de objetivo: % do HUD, moedas, baús, texto "Falta",
  // alavanca/placa/moeda acionada, parede confirmada, dano em quebrável ou no chefe, passo da rota.
  // Dano em monstro comum não conta, porque monstros que renascem prendiam o bot por 35 min.
  function vigiarRun(C) {
    const t = agora();
    const v = D.controle ||= { t, inicio: D.entrouT ?? t, vistos: new Set(), hp: new Map(), passo: -1 };
    const registrar = k => { if (!v.vistos.has(k)) { v.vistos.add(k); v.t = t; } };
    registrar('pct:' + pct());
    const bh = bausHud(); if (bh) registrar('baus:' + bh.n);
    const mh = hudTxt().match(/Moedas\s*(\d+)\//); if (mh) registrar('moedas:' + mh[1]);
    registrar('falta:' + falta().replace(/\(.*$/, '').trim());
    const i = D.repro?.indice() ?? -1;
    if (i > v.passo) { v.passo = i; v.t = t; }
    const falsas = C.dg.falsas || {};
    for (const a of C.arm) if (a.ativa && ['alavanca','bau','moeda','peso'].includes(a.t) && !Object.hasOwn(falsas, a.id)) registrar(a.t+':'+a.id);
    for (const q of D.quebras?.values() || []) if (q.confirmado) registrar('q:'+q.id);
    const chefe = chefeVivo(C);
    for (const m of C.V._inim()) {
      const id = idInimigo(m), hp = m.stats?.hp;
      if (id == null || !Number.isFinite(hp)) continue;
      if (!(m === chefe || m.objeto || String(id).startsWith('q:'))) continue;
      const min = v.hp.get(id);
      if (min != null && hp < min) v.t = t;
      if (min == null || hp < min) v.hp.set(id, hp);
    }
    const passo = D.repro ? ' · passo ' + (i + 1) : '';
    if (t - v.inicio > LIMITE.runMs)
      return pausarDg(C, 'Dungeon passou de ' + Math.round(LIMITE.runMs / 60000) + ' min · ' + C.M.nome + passo + ' · ' + falta().slice(0, 120));
    if (t - v.t < LIMITE.semProgressoMs) return false;
    return pausarDg(C, 'Dungeon sem progresso há ' + Math.round(LIMITE.semProgressoMs / 1000) + ' s · ' + C.M.nome + passo + ' · ' + (D.alvo?.id || status) + ' · ' + falta().slice(0, 120));
  }
  function camarasPendentes() {
    const m=falta().match(/(\d+)\s+c[âa]maras? secretas?/i);
    return m ? +m[1] : null;
  }
  // Orçamento por objetivo. Esgotado, o objetivo sai da fila até o próximo marco real.
  function falhaObjetivo(a) {
    const limite = ['bau','moeda','secreta'].includes(a.t) ? LIMITE.tentativasPremio
      : a.t === 'alavanca' ? LIMITE.tentativasAlavanca : 0;
    if (!limite) return false;
    const tentativas = D.tentativas ||= new Map(), desistidos = D.desistidos ||= new Set();
    const n = (tentativas.get(a.k) || 0) + 1;
    tentativas.set(a.k, n);
    if (n >= limite) {
      desistidos.add(a.k);
      log(a.t+' '+a.id+' sem confirmação após '+n+' tentativas; só volto a ele se uma passagem nova abrir');
    } else {
      D.ignora.set(a.k, agora() + LIMITE.ignorarMs);
      log(a.t+' '+a.id+' sem confirmação ('+n+'/'+limite+'); tento de novo depois');
    }
    return true;
  }
  // Quebrável ou estátua que não responde sai da fila; o resto da partida continua.
  // Na Tumba um quebrável volta após uma pausa curta antes de sair de vez: build com skill
  // em recarga perdia a parede de vez quando não havia mais alavanca para reiniciar a fila.
  function desistirObjetivo(alvo, motivo) {
    segura([]);
    const k = alvo.k || (alvo.t+':'+alvo.id);
    if (alvo.t === 'quebra') {
      const tent = (D.tentativas ||= new Map());
      const n = (tent.get(k) || 0) + 1;
      tent.set(k, n);
      if (n >= TENTATIVAS_QUEBRA) (D.desistidos ||= new Set()).add(k);
      else D.ignora.set(k, agora() + 15000);
    } else (D.desistidos ||= new Set()).add(k);
    if (D.alvo?.k === alvo.k || D.alvo?.id === alvo.id) D.alvo = null;
    if (alvo.t === 'quebra') D.quebra = null;
    if (alvo.t === 'peso') D.peso = null;
    D.rota = null; D.ultPos = null;
    status = motivo; log(motivo + ' · sigo com os outros objetivos');
    return true;
  }
  // Marco: algo que só acontece uma vez por partida e pode liberar caminho novo.
  function marco(C, chave) {
    if (!D.marcos) D.marcos = new Set();
    if (D.marcos.has(chave)) return false;
    D.marcos.add(chave);
    // Uma passagem nova pode dar acesso a um lado melhor da parede ou da estátua: tudo volta à fila.
    // No jogo, a Q1 só ficou ao alcance depois de outras alavancas; desistir dela para sempre perdia a câmara.
    D.tentativas?.clear(); D.desistidos?.clear(); D.ignora.clear();
    D.semAlvoT = 0; D.rota = null; gradeCache = null;
    return true;
  }
  function observarMarcos(C) {
    const falsas = C.dg.falsas || {};
    for (const a of C.arm) if (a.ativa && a.id != null && !Object.hasOwn(falsas, a.id) &&
        (a.t === 'alavanca' || a.t === 'peso') && !D.marcos?.has(a.t+':'+a.id)) {
      if (D.marcos) marco(C, a.t+':'+a.id); else (D.marcos = new Set()).add(a.t+':'+a.id);
    }
  }
  // O HUD só diz quantas câmaras secretas faltam. Quando o número cai, a câmara feita é a que contém
  // o personagem. No jogo (20/12), a s2 foi feita de passagem ao pegar o baú B9, e o bot ficou 80 s
  // tentando "confirmar" a s2 enquanto a câmara que faltava era outra.
  function observarCamaras(C) {
    const n = camarasPendentes();
    if (n == null) return;
    if (D.camarasN == null || n > D.camarasN) { D.camarasN = n; return; }
    let feitas = D.camarasN - n; D.camarasN = n;
    if (feitas <= 0) return;
    const zonas = (C.dg.secretas || []).filter(z => Number.isFinite(z[0]) && Number.isFinite(z[1]) && !D.feitos.has('secreta:'+z[3]))
      .map(z => ({ id: z[3], d: Math.hypot(z[0]-C.px, z[1]-C.py) - (z[2] || 80) })).filter(z => z.d <= 48).sort((a, b) => a.d - b.d);
    for (const z of zonas) {
      if (feitas-- <= 0) break;
      D.feitos.add('secreta:'+z.id); log('câmara secreta confirmada ' + z.id + ' (contador do HUD)');
    }
  }
  // O contador "Baús N/T" é global. Um aumento só confirma o baú que está ao lado do personagem,
  // e nunca um baú que o minimapa ainda mostra fechado.
  function observarBaus(C) {
    const b = bausHud(); if (!b) return;
    if (D.bausN == null || b.n < D.bausN) { D.bausN = b.n; return; }
    let novos = b.n - D.bausN; D.bausN = b.n;
    if (novos <= 0) return;
    const candidatos = C.arm.filter(a => a.t === 'bau' && !D.feitos.has(a.id+'@'+a.x+','+a.y) && !pontoDoMapa(C,'bau',a.x,a.y))
      .map(a => ({ a, d: Math.hypot(a.x-C.px, a.y-C.py) })).filter(z => z.d <= 80).sort((x, y) => x.d - y.d);
    for (const { a } of candidatos) {
      if (novos-- <= 0) break;
      D.feitos.add(a.id+'@'+a.x+','+a.y); log('baú confirmado ' + a.id + ' (contador do HUD)');
    }
  }
  // Alavanca: pisar no centro e esperar o jogo marcar "ativa". Sem resposta, sair do gatilho e
  // entrar de novo (até 3 vezes por tentativa). Nunca dá a alavanca por feita sem o jogo confirmar.
  function acionarAlavanca(C, alvo) {
    const a = C.arm.find(x => x.t === 'alavanca' && String(x.id) === String(alvo.id));
    if (!a || a.ativa) { segura([]); if (a?.ativa) log('alavanca confirmada ' + alvo.id); D.alvo = null; D.rota = null; D.lev = null; return true; }
    if (!D.lev || D.lev.k !== alvo.k) D.lev = { k: alvo.k, entradas: 0, chegou: null, voltar: null, ox: C.px, oy: C.py };
    const L = D.lev, d = Math.hypot(a.x-C.px, a.y-C.py);
    if (L.voltar) {
      if (d >= 40) { L.voltar = null; D.rota = null; }
      else {
        if (!andaAte(C, L.voltar, 'recuo:' + alvo.k)) L.voltar = null;
        status = 'saindo do gatilho de ' + alvo.id; return true;
      }
    }
    if (d <= 10) {
      segura([]); status = 'confirmando alavanca ' + alvo.id;
      if (L.chegou == null) L.chegou = agora();
      if (agora()-L.chegou > 1500) {
        L.chegou = null; L.entradas++;
        if (L.entradas >= 3) { log('alavanca ' + alvo.id + ' não ativou após 3 entradas'); falhaObjetivo(alvo); D.alvo = null; D.rota = null; D.lev = null; return true; }
        L.voltar = recuoDe(C, a, L);
        if (!L.voltar) { falhaObjetivo(alvo); D.alvo = null; D.rota = null; D.lev = null; }
      }
      return true;
    }
    L.chegou = null;
    if (!andaAte(C, a, 'alavanca:' + alvo.k, d < 40 ? L : undefined)) {
      log('sem caminho p/ alavanca ' + alvo.id); falhaObjetivo(alvo); D.alvo = null; D.lev = null; segura([]); return true;
    }
    status = 'indo: alavanca ' + alvo.id;
    return true;
  }
  // Ponto livre a 48 px da alavanca, preferindo o lado de onde o personagem veio.
  function recuoDe(C, a, L) {
    const { W, H, g } = grade(C.M, gruposAbertos(C));
    const livre = (x,y) => [[0,0],[-10,0],[10,0],[0,-6],[0,6]].every(([dx,dy]) => {
      const xx = Math.floor((x+dx)/S), yy = Math.floor((y+dy)/S);
      return xx >= 0 && yy >= 0 && xx < W && yy < H && !g[yy*W+xx];
    });
    const vx = L.ox-a.x, vy = L.oy-a.y, n = Math.hypot(vx, vy);
    const dirs = [n > 1 ? [vx/n, vy/n] : null, [0,1], [0,-1], [1,0], [-1,0]].filter(Boolean);
    for (const [ux, uy] of dirs) { const p = { x: a.x+ux*48, y: a.y+uy*48 }; if (livre(p.x, p.y)) return p; }
    return null;
  }
  async function passoDg() {
    const C = ctx(); if (!C || !C.M.dungeon) return;
    if (D.saindo) return sairDesistindo(C);
    if (DUNGEONS[cfg.dungeon]?.objetos && (!C.mini || C.M === C.base)) { pausarDg(C, 'Tumba: leitura do mapa ao vivo indisponível'); return; }
    if (vigiarRun(C)) return;
    if (C.d.morto) { D.ultPos = null; D.quebra = null; segura([]); if (!D.morreuT) { D.morreuT = agora(); log('morri — esperando voltar'); } status = 'morto'; return; }
    D.morreuT = 0;
    const chefe = chefeVivo(C);
    const naLutaChefe = chefe && Math.hypot(chefe.x - C.d.x, chefe.y - C.d.y) < 420;
    cuidaVida(C, naLutaChefe);

    // terminou?
    if (pct() >= 100) {
      segura([]); if (C.d.auto) autoJogo(C.V, false);
      D.venceu = true;
      if (agora() - D.fimClicado > 3000) { if (clicaFim()) { D.fimClicado = agora(); log('dungeon 100% — saindo com o prêmio'); } }
      status = '100% — saindo'; return;
    }
    if (entradaDaDungeon(C)) return;
    observarQuebras(C); observarMarcos(C); observarBaus(C); observarCamaras(C);
    if (D.entrandoChefe && entrarCamaraChefe(C, chefe)) return;
    if (!D.alvo && !D.pendente && (!DUNGEONS[cfg.dungeon]?.objetos || D.reproFim || camaraChefe(C)?.dentro ||
        (chefe && naLutaChefe && caminho(C.M,gruposAbertos(C),C.px,C.py,chefe.x*C.k,chefe.y*C.k,[]))) &&
        entrarCamaraChefe(C, chefe)) return;
    if (D.alvo?.t === 'chefe' && entrarCamaraChefe(C, chefe)) return;
    if (D.alvo?.t === 'quebra') return controlarQuebra(C,D.alvo);

    // luta: inimigo perto -> automático do jogo
    const mimicos = new Set(cfg.dungeon === 'tumba' ? (C.dg.mimicos || []).map(m => 'q:' + m.id) : []);
    const vs = vivos(C).filter(m => !mimicos.has(String(idInimigo(m))) && !m.objeto && !String(idInimigo(m)).startsWith('q:')); let perto = null, pd = 1e9;
    for (const m of vs) { const dd = Math.hypot(m.x - C.d.x, m.y - C.d.y); if (dd < pd) { pd = dd; perto = m; } }
    if (perto && pd < 220 && (!DUNGEONS[cfg.dungeon]?.objetos ||
        (caminho(C.M,gruposAbertos(C),C.px,C.py,perto.x*C.k,perto.y*C.k,[])?.custo ?? Infinity)<520)) {
      segura([]); if (D.peso) D.peso.fase = 'aproximar'; if (!C.d.auto) autoJogo(C.V, true); D.lutaAte = agora() + 1200; status = 'lutando: ' + (perto.name || perto.kind); D.ultPos = null;
      if (RT) RT.atacar();
      if (!RT && naLutaChefe) { // reforço no chefe: skills + buffs
        const sk = cfg.skillsChefe.split(',').map(x => x.trim()).filter(Boolean);
        if (sk.length && agora() - (D.skT || 0) > 350) { D.skI = ((D.skI || 0) + 1) % sk.length; tecla(sk[D.skI]); D.skT = agora(); }
        if (agora() - (D.bfT || 0) > 20000) { for (const b of cfg.buffsChefe.split(',').map(x => x.trim()).filter(Boolean)) tecla(b); D.bfT = agora(); }
        status = 'chefe: ' + (perto.name || '') + ' ' + Math.round(perto.stats.hp / perto.stats.base.maxHP * 100) + '%';
      }
      return;
    }
    if (agora() < D.lutaAte) { status = 'pegando drops'; return; } // deixa o automático pegar o que caiu
    if (C.d.auto) autoJogo(C.V, false);
    if (D.alvo?.t === 'peso') return controlarPeso(C, D.alvo);
    // 1.9.0: nas Dungeons que o bot conhece (Tumba, Galeria, Fornalha) quem decide é o planejador
    // de objetivos. A gravação vira conhecimento (onde você ficou ao quebrar cada parede), não roteiro.
    // A rota gravada só conduz Dungeons sem perfil automático.
    if (!DUNGEONS[cfg.dungeon] && await seguirModelo(C)) return;
    if (D.alvo?.t === 'alavanca') return acionarAlavanca(C, D.alvo);

    // chegou em cima do alvo. Baú não muda "ativa": confere pelo contador "Baús N/8" do HUD
    if (D.alvo && Math.hypot(D.alvo.x - C.px, D.alvo.y - C.py) < 26) {
      if (!D.alvo.chegou) D.alvo.chegou = agora();
      else if (agora() - D.alvo.chegou > (D.alvo.t === 'bau' ? 1500 : 4000)) {
        if (D.alvo.t === 'bau') {
          const ponto = pontoDoMapa(C,'bau',D.alvo.x,D.alvo.y);
          if (ponto?.feito || (!ponto && D.feitos.has(D.alvo.k))) { D.feitos.add(D.alvo.k); log('baú confirmado ' + D.alvo.id); }
          else falhaObjetivo(D.alvo);
        } else if (D.alvo.t === 'moeda') { falhaObjetivo(D.alvo); }
        else if (D.alvo.t === 'secreta') {
          const n=camarasPendentes();
          if (pontoDoMapa(C,'secreta',D.alvo.x,D.alvo.y)?.feito ||
              (n!==null && n<D.alvo.camarasAntes)) D.feitos.add(D.alvo.k);
          else falhaObjetivo(D.alvo);
        }
        else { D.ignora.set(D.alvo.k, agora() + (D.alvo.t === 'chefe' ? 8000 : 60000)); log('nada em ' + D.alvo.id); }
        D.alvo = null; D.rota = null;
      }
    }

    const L = listaAlvos(C).filter(a=>!D.reproApoioAte || a.pri===0);
    if (D.alvo && D.alvo.t !== 'chefe' && !L.find(a => a.k === D.alvo.k)) { log('ok: ' + D.alvo.t + ' ' + D.alvo.id); D.alvo = null; D.rota = null; }
    if (D.alvo && agora() - D.alvoT > (['moeda','bau'].includes(D.alvo.t) ? 16000 : 40000)) { log('demorou, pulando ' + D.alvo.t + ' ' + D.alvo.id); if (!falhaObjetivo(D.alvo)) D.ignora.set(D.alvo.k, agora() + 45000); D.alvo = null; D.rota = null; D.lev = null; }

    if (!D.alvo) {
      const ab = gruposAbertos(C); let best = null, bc = Infinity;
      const exigeQuebra = /quebráve/i.test(falta());
      for (const a of L) { const r = a.t === 'quebra' ? rotaQuebra(C,a) : caminho(C.M, ab, C.px, C.py, a.x, a.y, perigos(C, a.id)); if (!r) continue; const c = r.custo + (exigeQuebra && a.pri>0 ? 100000 : r.custo < PERTO_CUSTO ? 0 : a.pri * 300); if (c < bc) { bc = c; best = a; } }
      // Na Tumba o chefe só nasce ao entrar na câmara: quando só falta ele (chefe ainda fora de
      // _inim), caminhar até chefePos; ao pisar na câmara ele aparece e entrarCamaraChefe assume.
      // Objetivos em pausa curta (D.ignora) ainda estão na fila: não antecipa o chefe por causa deles.
      const emEspera = [...(D.ignora?.values() || [])].some(t => t > agora());
      if (!best && !D.reproApoioAte && !emEspera && (/chefe/.test(falta()) || chefe || (DUNGEONS[cfg.dungeon]?.objetos && Array.isArray(C.M.chefePos)))) {
        const ch = chefe, cp = C.M.chefePos || [0, 0];
        const x = ch ? ch.x * C.k : cp[0], y = ch ? ch.y * C.k : cp[1];
        if (caminho(C.M, ab, C.px, C.py, x, y, [])) best = { k: 'chefe', id: 'chefe', t: 'chefe', x, y };
      }
      if (!best) {
        segura([]); status = 'sem alvo alcançável';
        if (!D.semAlvoT) D.semAlvoT = agora();
        if (agora() - D.semAlvoT > 90000) {
          if (RT) return pausarDg(C,'Dungeon sem rota por 90 s · '+falta().slice(0,120));
          else { log('nada mais alcançável há 90 s — saindo da dungeon'); sairDg(); }
        }
        return;
      }
      D.semAlvoT = 0; D.ultPos = null; D.alvo = best; if (best.t==='secreta') best.camarasAntes=camarasPendentes(); D.alvoT = agora(); D.rota = null; log('indo: ' + best.t + ' ' + best.id);
    }
    if (D.alvo.t === 'chefe') { const ch = chefeVivo(C); if (ch) { D.alvo.x = ch.x * C.k; D.alvo.y = ch.y * C.k; } }
    if (D.alvo.t === 'peso') return controlarPeso(C, D.alvo);
    if (D.alvo.t === 'quebra') return controlarQuebra(C,D.alvo);
    if (D.alvo.t === 'alavanca') return acionarAlavanca(C, D.alvo);

    const ok = andaAte(C, D.alvo, D.alvo.k);
    if (!ok) { log('sem caminho p/ ' + D.alvo.t + ' ' + D.alvo.id); if (!falhaObjetivo(D.alvo)) D.ignora.set(D.alvo.k, agora() + 30000); D.alvo = null; segura([]); return; }

    // travado de verdade: tenta destravar
    if (agora() - D.paradoT >= 9000 && agora() - D.destravT >= 30000 &&
        agora() - (D.buscaDestravarT ?? -Infinity) >= 1000) {
      D.buscaDestravarT = agora();
      if (clicaDestravar()) {
        segura([]); D.destravT = agora(); D.rota = null; D.ultPos = null;
        status = 'travado — Destravar'; log(status); return;
      }
    }
    status = 'indo: ' + D.alvo.t + ' ' + D.alvo.id;
  }

  // ---------- Rota gravada (modelo) ----------
  // Segue o trajeto da partida manual. Lutas continuam com o bloco de combate acima.
  // Terminada ou sem conseguir avançar, o motor automático assume o que faltar.
  async function botaoHud(textoBotao) {
    const alvo = String(textoBotao || '').replace(/\s+/g, ' ').trim().toLowerCase();
    const b = [...doc.querySelectorAll('.vt-chefe-hud button')].find(x => x.offsetParent !== null && !x.disabled &&
      (x.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase().includes(alvo));
    if (!b) return false;
    VTAHK.clique(b);
    const texto = () => (b.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
    await VTAHK.aguardar(() => !b.isConnected || b.offsetParent === null || b.disabled || !texto().includes(alvo), 300);
    return true;
  }
  function cliqueCampo(C, u, v) {
    const cv = [...C.f.document.querySelectorAll('canvas')].sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
    if (!cv) return false;
    const r = cv.getBoundingClientRect(), x = r.left + u * r.width, y = r.top + v * r.height;
    const W = C.f;
    const sintetico = () => {
      const o = { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerId: 1, isPrimary: true };
      for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'])
        cv.dispatchEvent(t.startsWith('pointer') ? new W.PointerEvent(t, o) : new W.MouseEvent(t, o));
    };
    VTAHK.cliquePonto(W, x, y, sintetico);
    return true;
  }
  function confirmado(C,obj) {
    // Alavanca falsa acionada na gravação não é objetivo: o bot nunca a puxa e segue a rota.
    if (obj.t==='alavanca' && Object.hasOwn(C.dg.falsas || {}, obj.id)) return true;
    if (obj.t==='quebra') return [...(D.quebras?.values() || [])].some(q=>String(q.id)===obj.id && q.confirmado);
    return C.arm.some(a=>a.t===obj.t && String(a.id)===obj.id &&
      (a.ativa || pontoDoMapa(C,a.t,a.x,a.y)?.feito));
  }
  function objetivoDaRota(C,p) {
    if (!p || p.m!==C.M.nome) return false;
    const i=D.repro.indice();
    if (D.pendente && confirmado(C,D.pendente.obj)) {
      log('rota · confirmado '+D.pendente.obj.id);
      D.pendente=null; D.rota=null; D.ultPos=null;
    }
    if (!D.pendente) {
      if (p.obj && confirmado(C,p.obj)) return false;
      let obj=p.obj;
      if (!obj) {
        // Modelos antigos só têm coordenadas. Reconhecer uma alavanca no trecho
        // percorrido pelo jogador, sem escolher outra só porque fica perto.
        const ant=D.modelo.passos[i-1];
        const a=ant?.m===p.m ? ant : p;
        const dx=p.x-a.x,dy=p.y-a.y;
        const proxima=C.arm.filter(x=>x.t==='alavanca' && !x.ativa && x.id!=null &&
          !Object.hasOwn(C.dg.falsas || {},x.id) &&
          (!C.dg.seq?.includes(x.id) || x.id===C.dg.seq.find(id=>!C.arm.some(b=>b.id===id && b.ativa))) && !pontoDoMapa(C,x.t,x.x,x.y)?.feito).map(x=>{
            const u=Math.max(0,Math.min(1,((x.x-a.x)*dx+(x.y-a.y)*dy)/(dx*dx+dy*dy||1)));
            return {x,u,dist:Math.hypot(x.x-a.x-u*dx,x.y-a.y-u*dy)};
          }).filter(z=>z.dist<=22 && Math.hypot(z.x.x-C.px,z.x.y-C.py)<110)
          .sort((a,b)=>a.u-b.u)[0];
        if (proxima) obj={t:'alavanca',id:String(proxima.x.id)};
        else {
          const plano=DUNGEONS[cfg.dungeon]?.pesos?.find(w=>{
            const placa=C.arm.find(a=>a.id===w.id), bloco=C.arm.find(a=>a.id===w.objeto);
            return placa && !placa.ativa && bloco && Math.hypot(bloco.x-p.x,bloco.y-p.y)<52 &&
              Math.hypot(bloco.x-C.px,bloco.y-C.py)<120;
          });
          if (plano) {
            D.alvo={k:'peso:'+plano.id,t:'peso',id:plano.id,peso:plano}; D.alvoT=agora();
            return controlarPeso(C,D.alvo);
          }
          const parede=[...(D.quebras?.values() || [])].find(q=>!q.confirmado &&
            Math.hypot(q.x-C.px,q.y-C.py)<180 && Math.hypot(q.x-p.x,q.y-p.y)<95 &&
            C.base.blocks.some(b=>b.grupo===q.id));
          if (!parede) return false;
          obj={t:'quebra',id:String(parede.id)};
        }
      }
      D.pendente={obj,t:agora(),tentativas:0};
      log('rota · passo '+(i+1)+' aguarda '+obj.t+' '+obj.id);
    }
    const pend=D.pendente, obj=pend.obj;
    const alvo=listaAlvos(C).find(a=>a.t===obj.t && String(a.id)===obj.id);
    if (alvo?.t==='quebra') { D.alvo=alvo; D.alvoT=agora(); return controlarQuebra(C,alvo); }
    if (agora()-pend.t>12000) {
      if (++pend.tentativas>=3) return pausarDg(C,'Rota · passo '+(i+1)+' sem confirmação de '+obj.t+' '+obj.id);
      D.rota=null; D.ultPos=null; gradeCache=null; pend.t=agora(); segura([]);
      log('rota · recalculando acesso a '+obj.id);
    }
    if (!alvo) { segura([]); status='aguardando '+obj.t+' '+obj.id; return 'bloqueado'; }
    const d=Math.hypot(alvo.x-C.px,alvo.y-C.py);
    if (d<=10) {
      segura([]); status='confirmando alavanca '+obj.id;
      if (pend.chegou==null) pend.chegou=agora();
      if (agora()-pend.chegou>1800 && pend.tentativas<2) {
        pend.voltar=true; pend.chegou=null; pend.tentativas++; D.rota=null;
      }
    }
    if (pend.voltar && d>=32) { pend.voltar=false; D.rota=null; }
    if (pend.voltar) {
      const ref=D.modelo.passos.slice(Math.max(0,i-12),i).reverse().find(r=>r.m===p.m && Math.hypot(r.x-alvo.x,r.y-alvo.y)>=38);
      if (!ref || !andaAte(C,ref,'recuar:'+obj.id)) pend.voltar=false;
    } else if (d>10 && !andaAte(C,alvo,'acionar:'+obj.id,pend)) { segura([]); return 'bloqueado'; }
    return true;
  }
  const APOIO_MS = 12000;   // tempo que o automático tem para resolver um obstáculo da rota
  async function seguirModelo(C) {
    if (!MOD || !modelos?.usar() || D.reproFim) return false;
    // Durante o apoio o automático age (quebráveis, alavancas, estátuas). Depois a rota repete o mesmo passo.
    if (D.reproApoioAte) {
      const resolvido = (D.pendente && confirmado(C,D.pendente.obj)) || (D.reproApoioFeitos != null && D.feitos.size > D.reproApoioFeitos && !D.alvo);
      if (agora() < D.reproApoioAte && !resolvido) return false;
      D.reproApoioAte = 0; D.alvo = null; D.rota = null; D.ultPos = null; segura([]);
      const j = D.repro.ressincronizar(C, obj => confirmado(C,obj));
      log('rota gravada retomada no ponto ' + (j + 1) + (resolvido ? ' (obstáculo resolvido)' : ''));
    }
    if (!D.repro) {
      const m = modelos.porMapa(C.M.nome) || modeloDe(cfg.dungeon);
      if (!m) { D.reproFim = 'sem'; return false; }
      D.modelo = m; D.repro = MOD.criarReprodutor(m); D.reproNome = m.nome;
      log('seguindo a rota gravada de ' + m.nome + ' (' + m.passos.length + ' passos' + (m.origem === 'embutido' ? ', modelo compartilhado' : '') + ')');
    }
    const alvoRota = objetivoDaRota(C,D.repro.atual());
    if (alvoRota===true) return true;
    const r = alvoRota==='bloqueado' ? 'travado' : await D.repro.passo(C, { confirmado: obj=>confirmado(C,obj), andaAte, segura, log, destravar: clicaDestravar, botao: botaoHud, clique: (u, v) => cliqueCampo(C, u, v) });
    if (r === 'travado') {
      const i = D.repro.indice();
      D.reproTravas = D.reproTravas || {};
      D.reproTravas[i] = (D.reproTravas[i] || 0) + 1;
      if (D.reproTravas[i] > 3) return pausarDg(C,'Rota presa no passo '+(i+1)+' · '+(D.pendente?.obj.id || falta().slice(0,120)));
      D.reproApoioAte = agora() + APOIO_MS; D.reproApoioFeitos = D.feitos.size; D.rota = null; D.ultPos = null; segura([]);
      log('rota gravada parada no ponto ' + (i + 1) + '; o automático resolve o obstáculo');
      return false;
    }
    if (r === 'fim' || r === 'falhou') {
      D.reproFim = r; D.rota = null; D.ultPos = null; segura([]);
      log(r === 'fim' ? 'rota gravada concluída; o automático cuida do que faltar' : 'rota gravada travou; voltando ao modo automático');
      return false;
    }
    status = 'rota gravada · ' + D.repro.progresso() + '% · ' + r;
    return true;
  }
  // 1.6.2: moeda, baú ou câmara a até ~250 px de caminho é pega na hora, sem a penalidade de prioridade.
  // Antes o bot largava o que estava ao lado para ir a uma alavanca longe e depois voltava.
  const PERTO_CUSTO = 250;
  function sairDg() { const b = [...doc.querySelectorAll('.vt-chefe-hud button')].find(b => /^Sair/i.test(b.textContent.trim())); if (b) VTAHK.clique(b); }

  // ====================== ENTRAR NA DUNGEON ======================
  function chavesTxt() { const e = [...doc.querySelectorAll('*')].find(e => e.children.length < 3 && !e.closest('#arc-dgbot') && /Chaves de hoje:\s*\d+\/\d+/.test(e.textContent || '') && e.textContent.length < 120); return e ? e.textContent : ''; }
  function chavesRestantes() { const t = chavesTxt(); const m = t.match(/Chaves de hoje:\s*(\d+)\/\d+(?:\s*·\s*\+(\d+)\s*extra)?/); return m ? (+m[1]) + (+(m[2] || 0)) : null; }

  async function abreModal() {
    if (root.ARC_DUNGEONS_ABERTA && root.ARC_DUNGEONS_ABERTA()) return true;
    try { root.ARC_DUNGEONS_ABRIR(); } catch (e) {}
    for (let i = 0; i < 20; i++) { await sleep(250); if ([...doc.querySelectorAll('.amk-carta')].some(c => c.offsetParent)) return true; }
    return false;
  }
  function fechaModal() { const b = [...doc.querySelectorAll('button')].find(b => b.offsetParent && /^Fechar$/.test((b.getAttribute('aria-label') || b.title || b.textContent || '').trim())); if (b) VTAHK.clique(b); }

  async function entrar() {
    const info = listaDgs()[cfg.dungeon]; if (!info) { log('dungeon desconhecida: ' + cfg.dungeon); return 'erro'; }
    if (!suportada(cfg.dungeon)) { log(info.nome + ': o modo automático ainda não sabe fazer essa — grave um modelo no Aprendizado ou use a Assistência (F7)'); return 'naosuportada'; }
    if (!await abreModal()) { log('não abriu a janela de dungeons'); return 'erro'; }
    const nome = info.nome.toUpperCase();
    const tiers = [...doc.querySelectorAll('*')].filter(e => e.children.length === 0 && e.offsetParent && /^TIER [1-4]$/i.test(e.textContent.trim()));
    for (const te of tiers) {
      const cartaDaDungeon = () => [...doc.querySelectorAll('.amk-carta')].find(c => c.offsetParent && c.innerText.toUpperCase().includes(nome));
      VTAHK.clique(te.closest('button') || te.parentElement);
      const apareceu = await VTAHK.aguardar(() => !!cartaDaDungeon(), 300);
      if (!apareceu) await sleep(150);
      const carta = cartaDaDungeon();
      if (!carta) continue;
      const b = [...carta.querySelectorAll('button')].find(b => b.offsetParent);
      const txt = b ? b.textContent.trim() : '';
      // 3.43.32: com 0 chaves a carta mostra "Sem chaves" em vez de "Entrar"; antes isso virava
      // "A dungeon escolhida está bloqueada agora" em vez de "Acabaram as chaves de hoje".
      if (!b || !/^Entrar$/i.test(txt)) {
        const semChave = /sem chave/i.test(txt) || chavesRestantes() === 0;
        log(info.nome + ': ' + (txt || 'indisponível'));
        fechaModal();
        if (semChave) { log('Acabaram as chaves de hoje.'); return 'semchave'; }
        return txt && /fechad/i.test(txt) ? 'fechada' : 'bloqueada';
      }
      const ch = chavesRestantes();
      if (ch === 0) { fechaModal(); return 'semchave'; }
      VTAHK.clique(b); log('entrando: ' + info.nome + (ch != null ? ' (chaves: ' + ch + ')' : ''));
      if (await VTAHK.aguardar(() => naDungeon(), 300)) return 'ok';
      for (let i = 0; i < 40; i++) {
        if (naDungeon()) return 'ok';
        // 3.43.28: o jogo pode pedir confirmação ("Entrar na Fornalha…?") antes de trocar de mapa.
        const box = doc.getElementById && doc.getElementById('cfmBox');
        if (box && box.offsetParent !== null && /entrar|dungeon|fornalha|galeria|tumba|masmorra/i.test(box.innerText || box.textContent || '')) {
          const sim = box.querySelector('#cfmYes');
          if (sim) { VTAHK.clique(sim); log('confirmei a entrada na dungeon'); await sleep(600); continue; }
        }
        await sleep(500);
      }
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
    if (RT) {
      est.ligado = RT.canAct('dungeon');
      // Pausado (você, CAPTCHA): ao retomar, a vigia e o limite da partida recomeçam do zero.
      // Também zera as falhas de entrada: depois de um FIM manual, ligar de novo recupera as 4 tentativas.
      if (!est.ligado) { if (D) { D.ultPos = null; D.controle = null; D.entrouT = agora(); } segura([]); errosSeguidos = 0; return; }
      // 3.43.135: Diárias esperam a ida à Praça antes de abrir a janela das Dungeons.
      if (!naDungeon() && RT.modoBase?.() === 'diarias' && !RT.diariasPronta?.('dungeon')) { RT.status?.('Diárias · indo para a Praça'); return; }
      if (!naDungeon() && (!RT.prepararColeta() || !RT.prepararModo())) { est.ligado = false; return; }
      if (!est.inicio) { est.inicio = agora(); salvaEst(); }
      if (!naDungeon() && !ocupado && RT.manutencao()) return;
    }
    if (!est.ligado && cfg.assist) { try { assistir(); } catch (e) { if (agora() - (A.errT || 0) > 5000) { log('assistência: ' + e.message); A.errT = agora(); } } return; }
    if (!est.ligado || ocupado) return;
    try {
      if (naDungeon()) {
        if (!D && !suportada(cfg.dungeon)) return terminar('Essa dungeon ainda não é suportada no automático (grave um modelo no Aprendizado ou use a Assistência, F7).');
        if (!D) { novaDg(); est.runs++; salvaEst(); }
        fase = 'dungeon'; ocupado = true;
        try { await passoDg(); } finally { ocupado = false; }
        return;
      }
      // fora da dungeon
      segura([]);
      if (/Jogo em manuten/i.test(doc.body.innerText.slice(0, 5000)) || [...doc.querySelectorAll('*')].some(e => e.children.length === 0 && e.offsetParent && /^Jogo em manuten/i.test(e.textContent.trim()))) return terminar('O jogo entrou em manutenção.');
      if (D) { // acabou uma run
        ocupado = true;
        const venceu = D.venceu, desistiu = !venceu && D.desistiu;
        D = null;
        if (venceu) { est.ok++; } else { est.falhas++; }
        salvaEst();
        log('run terminou ' + (venceu ? '(100%)' : '(incompleta)') + ' — total ' + est.ok + ' ok / ' + est.falhas + ' falhas');
        // Chefes + Dungeon: uma Dungeon por vez. Ao sair, volta a conferir os favoritos.
        if (RT?.modoBase?.() === 'chefesDungeon') {
          // Desistência: volta aos chefes e só tenta Dungeon de novo depois do bloqueio de 30 min.
          if (desistiu) { RT.dgConcluir({ bloqueioMs: 30 * 60000, motivo: 'Dungeon abandonada: ' + desistiu + ' · Dungeon pausada por 30 min' }); log('Chefes + Dungeon · Dungeon abandonada; voltando aos chefes'); }
          else RT.dgConcluir({ motivo: 'Dungeon ' + (venceu ? 'concluída' : 'incompleta') });
          ocupado = false; return;
        }
        // 3.43.135: Diárias — se a Dungeon desistiu e saiu, segue para as pepitas.
        if (RT?.modoBase?.() === 'diarias' && desistiu) {
          segura([]); fase = 'parado'; errosSeguidos = 0;
          RT.diariasConcluir?.('dungeon', 'Dungeon abandonada: ' + desistiu);
          log('Diárias · Dungeon abandonada; indo para as pepitas');
          ocupado = false; return;
        }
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
    } catch (e) { ocupado = false; if (e.name !== 'ArcPausa') log('erro: ' + e.message); }
  }
  function terminar(motivo) {
    // 3.43.135: Diárias — o fim da Dungeon não pausa: segue para as pepitas até o limite diário.
    if (RT?.modoBase?.() === 'diarias' && RT.diariasConcluir?.('dungeon', motivo)) {
      est.ligado = false; salvaEst(); segura([]); fase = 'parado'; errosSeguidos = 0;
      log('Diárias · Dungeon concluída: ' + motivo);
      return;
    }
    // Chefes + Dungeon: o fim da Dungeon não pausa o bot. Sem chaves, segue só nos chefes até amanhã.
    if (RT?.modoBase?.() === 'chefesDungeon') {
      segura([]); fase = 'parado';
      const semChaves = /chave/i.test(motivo);
      RT.dgConcluir({ semChaves, bloqueioMs: semChaves ? 0 : 30 * 60000, motivo: motivo + (semChaves ? ' · só chefes globais até amanhã' : ' · Dungeon pausada por 30 min') });
      log('Chefes + Dungeon · ' + motivo);
      if (semChaves) ntfy('ARC: acabaram as chaves', 'Chefes + Dungeon: ' + est.ok + ' Dungeons concluídas hoje. Seguindo só nos chefes globais.', 'key');
      return;
    }
    est.ligado = false; salvaEst(); segura([]); fase = 'parado'; errosSeguidos = 0;
    if (RT) RT.pausar(motivo);
    const nome = (listaDgs()[cfg.dungeon] || {}).nome || cfg.dungeon; const f = podeForjar();
    const msg = motivo + '\n' + nome + ': ' + est.ok + ' concluídas, ' + est.falhas + ' incompletas.' + (f.e >= 0 ? '\nMochila: ' + f.e + '/6 essências, ' + f.r + '/1 receita (abra as Caixas da Dungeon para contar).' : '');
    log('FIM — ' + motivo); ntfy('ARC: acabou as dungeons', msg, 'checkered_flag'); ui.atualiza();
  }
  // acompanha % para saber se venceu
  setInterval(() => { if (D) { const p = pct(); if (p) D.ultPct = p; if (p >= 100) D.venceu = true; } }, 500);

  function liga(on) {
    if (on && cfg.assist) { cfg.assist = false; salvaCfg(); log('assistência desligada (automático assumiu)'); }
    est.ligado = on; if (on) { est.runs = 0; est.ok = 0; est.falhas = 0; est.inicio = agora(); errosSeguidos = 0; log('LIGADO — ' + ((listaDgs()[cfg.dungeon] || {}).nome || cfg.dungeon)); }
    else { if (D) D.ultPos = null; segura([]); try { const C = ctx(); if (C && C.d.auto) autoJogo(C.V, false); } catch (e) {} log('desligado'); }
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
    iniciando = false;
    if (!RT) ui.monta();
    if (!RT) root.addEventListener('keydown', e => { if (!e.isTrusted) return; if (e.key === 'F10') { e.preventDefault(); liga(!est.ligado); } else if (e.key === 'F7') { e.preventDefault(); ligaAssist(!cfg.assist); } });
    setInterval(ciclo, 80);        // passo rápido (direção por setas precisa ser fino)
    setInterval(() => { if (RT && RT.canAct('dungeon')) RT.status(pct() + '% · ' + (status || fase)); else if (!RT) { ui.st(); ui.atualiza(); } }, 1000);
    if (est.ligado) log('retomando (estava ligado antes de recarregar)');
    root.ARC_DGBOT_V1 = { cfg, est, liga, ligaAssist, log: () => logs.slice(), ctx, caminho, entrar, podeForjar };
  }
  if (RT) {
    RT.registrar('dungeon', {
      // 1.5.1: todas as Dungeons do jogo aparecem, para poder mapear as que ainda não têm rota.
      get dungeons() {
        const lista = listaDgs() || {};
        const ids = [...new Set([...SUPORTADAS, ...Object.keys(lista), ...(modelos ? modelos.listar().map(m => m.chave) : [])])];
        return ids.map(id => {
          const nome = lista[id]?.nome || DUNGEONS[id]?.nome || modeloDe(id)?.nome || id;
          const situacao = modeloDe(id) ? ' · rota gravada' : SUPORTADAS.includes(id) ? ' · automático' : ' · sem rota · mapeie';
          return { id, nome: nome + situacao };
        });
      },
      modelos, MOD,
      emEncontro: naDungeon,
      resumo: () => est.ok + ' concluídas · ' + est.falhas + ' incompletas · ' + pct() + '%',
      vida() {
        const C = ctx();
        if (C && C.M.dungeon) cuidaVida(C, !!chefeVivo(C));
        else RT.core.curar();
      },
      parar() { if (D) { D.ultPos = null; D.peso = null; D.quebra = null; } segura([]); try { const C = ctx(); if (C?.d.auto) autoJogo(C.V, false); } catch (_) {} },
    });
    // Chefes + Dungeon e Diárias também precisam do motor: a fase Dungeon começa sem recarregar a página.
    if (RT.atividadeAtual() !== 'dungeon' && RT.modoBase?.() !== 'chefesDungeon' && RT.modoBase?.() !== 'diarias') return;
  }
  start();
})();
