const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { criarRuntime } = require('../unificado/runtime.js');

function bot({ config = {}, sorteio = false, busy = false, hp = 30, mp = 100, res = 100, ovos = false, cacada = false,
    prontos = 2, vagas = 2, estoque = 20, fecharOvos = false, demoraOvos = 0, individuais = true, todosUm = false, runtime, relatorio = null, armazenamento = null, evo = null } = {}) {
    const s = { now: 20000, hp, mp, res, clicks: [], requests: [], mensagens: [], prontos, vagas, estoque, huntActive: false,
        ovosAberto: false, abaOvos: false, ovosAte: 0, agenda: [], chefeChamando: false, consultasChat: 0, intervalos: [], presas: 0 };
    const storage = new Map([['arcBotCfg', JSON.stringify({ ligado: true, farmVer: 283,
        ovos: false, cacada: false, entrarChefes: false, vendaLeilao: false, vendaFerreiro: false, ...config })]]);
    if (relatorio) storage.set('arcBotRel', JSON.stringify(relatorio));
    if (armazenamento) for (const [k, v] of armazenamento) storage.set(k, v);
    const el = (nome, text = '') => ({
        innerText: text, textContent: text, value: '', style: {}, title: '', disabled: false, children: [], childNodes: [], listeners: new Map(),
        classList: { values: new Set(), contains(c) { return this.values.has(c); }, add(c) { this.values.add(c); }, remove(c) { this.values.delete(c); }, toggle() {} },
        getBoundingClientRect: () => ({ width: 300, height: 400 }), getAttribute: () => null,
        querySelector: () => null, querySelectorAll: () => [], closest: () => null, contains: () => false,
        addEventListener(name, fn) { this.listeners.set(name, fn); }, appendChild() {}, dispatchEvent() {},
        click() { s.clicks.push(nome); this.listeners.get('click')?.({ target: this }); },
    });
    const painel = el('painel'), ids = new Map();
    painel.querySelector = (sel) => { if (!ids.has(sel)) ids.set(sel, el(sel)); return ids.get(sel); };
    const vida = el('vida'), mana = el('mana'), resistencia = el('resistencia');
    const skills = [el('skill-Z', 'Z'), el('skill-4', '4')];
    const fechar = el('fechar'), fox = el('fox'), abaOvos = el('aba-ovos'), hatch = el('chocar'), put = el('colocar');
    fox.click = () => { s.clicks.push('fox'); s.ovosAberto = true; s.abaOvos = false; };
    abaOvos.click = () => { s.clicks.push('aba-ovos'); s.abaOvos = true; };
    const processarOvo = (acao) => {
        const concluir = () => { acao(); if (fecharOvos) { s.ovosAberto = false; s.abaOvos = false; } };
        s.ovosAte = s.now + demoraOvos;
        if (demoraOvos) s.agenda.push({ em: s.ovosAte, acao: concluir }); else concluir();
    };
    hatch.click = () => { s.clicks.push('chocar'); processarOvo(() => { const n = todosUm ? 1 : s.prontos; s.prontos -= n; s.vagas += n; s.onChocar?.(); }); };
    put.click = () => { s.clicks.push('colocar'); processarOvo(() => { s.vagas--; s.estoque--; }); };
    Object.defineProperty(hatch, 'disabled', { get: () => s.now < s.ovosAte });
    Object.defineProperty(put, 'disabled', { get: () => s.now < s.ovosAte || s.estoque <= 0 });
    const ovosPainel = el('ovos');
    ovosPainel.querySelector = (sel) => sel === '[data-rstput]' && s.vagas > 0 ? put : sel === '.rst-estoque' ? el('estoque', String(s.estoque)) : null;
    ovosPainel.querySelectorAll = (sel) => {
        if (sel === '[data-rstput]') return Array.from({ length: s.vagas }, () => put);
        if (sel !== '[data-rsthatch]') return [];
        return Array.from({ length: s.prontos }, () => {
            const pronto = el('chocar-um');
            pronto.getBoundingClientRect = () => ({ width: individuais ? 100 : 0, height: individuais ? 30 : 0 });
            Object.defineProperty(pronto, 'disabled', { get: () => s.now < s.ovosAte });
            pronto.click = () => { s.clicks.push('chocar-um'); processarOvo(() => { s.prontos--; s.vagas++; s.onChocar?.(); }); };
            return pronto;
        });
    };
    const continente = el('continente'), dificuldade = el('dificuldade'); dificuldade.dataset = { nv: '6' };
    const cacar = el('cacar', 'Caçar'), parar = el('parar', 'Parar caçada');
    cacar.click = () => { s.clicks.push('cacar'); s.huntActive = true; };
    parar.click = () => { s.clicks.push('parar'); s.huntActive = false; };
    const hunt = el('hunt');
    Object.defineProperty(hunt, 'innerText', { get: () => s.huntActive ? '· Apocalipse · Onda 1' : '' });
    hunt.querySelectorAll = (sel) => {
        if (sel === 'button') return [s.huntActive ? parar : cacar];
        if (sel === '.world-cont' || sel === '.world-cont[data-wcont="4"]') return [continente];
        if (sel === '.nv-node') return [dificuldade];
        return [];
    };
    // 3.43.35: elementos do menu → Evolução (usados só nos testes de evolução de Tier)
    const evoState = { menuOn: false, itemVis: false, revVis: false, confVis: false, pendente: !!evo?.pendente, rotulo: evo?.rotulo ?? 'Evoluir', reqs: evo?.reqs || 'Nível 100 Concluído' };
    const evoMenu = el('evo-menu'), evoItem = el('evo-item'), evoBtn = el('evo-btn', evoState.rotulo), evoSim = el('evo-sim', 'Evoluir'), evoX = el('evo-x', '✕');
    const evoVis = (get) => () => ({ width: get() ? 100 : 0, height: get() ? 30 : 0 });
    evoItem.getBoundingClientRect = evoVis(() => evoState.itemVis);
    evoBtn.getBoundingClientRect = evoVis(() => evoState.revVis);
    evoSim.getBoundingClientRect = evoVis(() => evoState.confVis);
    evoX.getBoundingClientRect = evoVis(() => evoState.revVis);
    evoBtn.disabled = evoState.pendente;
    evoMenu.click = () => { s.clicks.push('evo-menu'); evoState.menuOn = !evoState.menuOn; evoMenu.classList[evoState.menuOn ? 'add' : 'remove']('is-on'); evoState.itemVis = evoState.menuOn; };
    evoItem.click = () => { s.clicks.push('evo-item'); evoState.itemVis = false; evoState.menuOn = false; evoMenu.classList.remove('is-on'); evoState.revVis = true; };
    evoBtn.click = () => { s.clicks.push('evo-btn'); if (!evoState.pendente) evoState.confVis = true; };
    evoSim.click = () => { s.clicks.push('evo-sim'); evoState.confVis = false; evoState.revVis = false;
        if (evo?.char) { evo.char.level = 1; evo.char.evoTier = (+evo.char.evoTier || 1) + 1; s.evoluiu = (s.evoluiu || 0) + 1; } };
    evoX.click = () => { s.clicks.push('evo-x'); evoState.revVis = false; evoState.confVis = false; };
    const document = {
        title: 'ARC', head: el('head'), body: el('body'),
        createElement: (tag) => tag === 'style' ? el('style') : painel, addEventListener() {},
        evaluate: () => ({ snapshotLength: 0 }),
        getElementById: (id) => cacada && id === 'panelHunt' ? hunt : null,
        querySelectorAll(sel) {
            if (sel === '.fc-msg.sys') { s.consultasChat++; return s.mensagens; }
            if (sel === '.fc-msg.sys, .rch-msg') return s.mensagens;
            if (sel === 'button.rcb-sk') return skills;
            if (sel === 'button' && s.chefeChamando) return [el('chefe', 'Lutar agora')];
            if (sel === 'button.rtp-menu') return [evoMenu];
            if (sel === 'button.rtp-evolucao') return [evoItem];
            if (sel === 'button.rev-btn') return [evoBtn];
            if (sel === '#revConf .rcf-sim, .rcf-sim') return [evoSim];
            if (sel === 'button.rev-x, .rev-x') return [evoX];
            return [];
        },
        querySelector(sel) {
            if (sel === '.rpv-hp') return { firstElementChild: { style: { width: s.hp + '%' } } };
            if (sel === '.rpv-mp' || sel === '.rpv-st') return { firstElementChild: { style: { width: (sel === '.rpv-mp' ? s.mp : s.res) + '%' } } };
            if (sel === '.rcb-pot.rcb-hp') return vida;
            if (sel === '.rcb-pot.rcb-mp') return mana;
            if (sel === '.rcb-pot.rcb-stp') return resistencia;
            if (sel === '.wbr-in' && sorteio) return el('sorteio');
            if (sel === '.svc-row[data-svc="fox"]' && ovos) return fox;
            if (sel === '.rst-aba[data-rsttab="ovos"]' && ovos && s.ovosAberto) return abaOvos;
            if (sel === '.rst-corpo.rst-ovos' && ovos && s.ovosAberto && s.abaOvos) return ovosPainel;
            if (sel === '#rstHatchAll' && ovos && s.ovosAberto && s.abaOvos) return hatch;
            if (sel === '.up-city-close') return fechar;
            if (sel === '.rev-reqs') return evoState.revVis ? el('reqs', evoState.reqs) : null;
            if (sel === '.srv-win') return null;
            return null;
        },
    };
    const window = { ArcChar: { presaHuntToday: () => s.presas } }; window.top = window.self = window;
    if (evo) {
        evo.char = evo.char || { level: evo.nivel ?? 100, evoTier: evo.tier ?? 1 };
        window.ArcChar = {
            presaHuntToday: () => s.presas,
            get: () => evo.char,
            heroTier: () => Math.max(1, Math.min(4, +evo.char.evoTier || 1)),
            nivelMax: () => evo.max ?? ({ 1: 100, 2: 200, 3: 400, 4: 600 }[+evo.char.evoTier || 1] || 100),
        };
    }
    class Clock extends Date { static now() { return s.now; } }
    const context = {
        MutationObserver: class {
            constructor(fn) { s.mudanca = fn; }
            observe() { s.observando = true; }
            disconnect() { s.observando = false; }
        },
        document, window, Date: Clock, console, ARCCompletoRuntime: runtime,
        XPathResult: { ORDERED_NODE_SNAPSHOT_TYPE: 1 }, getComputedStyle: () => ({ visibility: 'visible' }),
        PointerEvent: class {}, MouseEvent: class {}, KeyboardEvent: class {},
        setInterval(fn, ms) { s.intervalos.push({ fn, ms }); }, setTimeout(fn, ms) {
            s.now += ms;
            const prontas = s.agenda.filter((a) => a.em <= s.now);
            s.agenda = s.agenda.filter((a) => a.em > s.now);
            prontas.forEach((a) => a.acao()); fn();
        },
        localStorage: { getItem: (k) => storage.get(k) || null, setItem: (k, v) => storage.set(k, v), removeItem: (k) => storage.delete(k) },
        GM_xmlhttpRequest: (req) => s.requests.push(req), confirm: () => true,
        VTAHK: { clique: (el) => el?.click?.(), cliquePonto: (w, x, y, falha) => falha?.() },
    };
    const source = fs.readFileSync(path.join(__dirname, '../ARC-Bot-de-Chefes.user.js'), 'utf8');
    vm.runInNewContext(source.replace(/\}\)\(\);\s*$/, `
      globalThis.api = { cfg, tick, procurarChefe, usarPocoes, usarHabilidades, lerChat, cuidarDosOvos, ligarCac, reporPocoes, rodarOvos,
        modoAtual: () => RT?.atividadeAtual?.(),
        registrarEntradaBaixaVida, confirmarEntradaBaixaVida, entradaBaixaVida: () => entradaBaixaVida,
        acompanharLuta, fecharLuta, atualizarPainel, desenharRelatorio, garantirAutomatico, rel: () => rel,
        infoItem, destinoVenda, perfilVendaAtual, definirPerfilVendas,
        checarEvolucaoTier, evoluirTier, evoluirTierSeNecessario, deveEvoluirTier, ultimoEvento: () => ultimoEvento, fecharPopups,
        isBusy: () => comprando, setBusy: (v) => { comprando = v; }, setSearch: (fn) => { procurarChefe = fn; }, TICK_MS, SKILL_GAP_MS };
    })();`), context);
    context.api.setBusy(busy);
    return { s, api: context.api, document, jogo: window, context, el, ids, storage, vida, mana, resistencia, skills, put, mensagem: (texto) => el('mensagem', texto) };
}

test('as poções continuam na espera, no sorteio e enquanto uma tarefa de fundo está ocupada', () => {
    for (const opcoes of [{}, { sorteio: true }, { busy: true }]) {
        const h = bot(opcoes);
        h.api.tick();
        assert.equal(h.s.clicks.filter((n) => n === 'vida').length, 1);
    }
});

test('a navegação de chefes globais inclui Chefes + Upar', () => {
    for (const modo of ['upar', 'dungeon', 'mapa', 'globais', 'chefesXP', 'evento']) {
        const runtime = criarRuntime({ storage: { getItem: () => JSON.stringify({ modo }), setItem() {} } });
        runtime.prepararModo = () => true;
        const h = bot({ runtime, config: { entrarChefes: true } });
        let buscas = 0; h.api.setSearch(() => buscas++); h.api.tick();
        assert.equal(buscas, ['globais', 'chefesXP', 'evento'].includes(modo) ? 1 : 0);
    }
});

test('troca de Build abre Menu e Habilidades uma única vez, sem alternar o Menu a cada tick', () => {
    const runtime = criarRuntime({ storage: { getItem: () => JSON.stringify({ modo: 'upar' }), setItem() {} } });
    const h = bot({ runtime });
    let menuAberto = false, habVisivel = false, buildVisivel = false, menus = 0, habilidades = 0;
    const caixa = (vis, click, classes = () => false) => ({ dataset: {}, disabled: false, classList: { contains: classes },
        getBoundingClientRect: () => ({ width: vis() ? 300 : 0, height: vis() ? 400 : 0 }), click, dispatchEvent() {}, querySelector: () => null });
    const menu = caixa(() => true, () => { menus++; menuAberto = !menuAberto; }, c => c === 'is-on' && menuAberto);
    const hab = caixa(() => habVisivel, () => { habilidades++; buildVisivel = true; });
    const habOculto = caixa(() => false, () => { throw new Error('não pode clicar no Habilidades oculto da barra'); });
    const build = caixa(() => buildVisivel, () => {}, c => c === 'is-on'); build.dataset.i = '0';
    const baseQuery = h.document.querySelector, baseAll = h.document.querySelectorAll;
    h.document.querySelector = sel => sel === '.rtp-menu' ? menu : sel === '.rtp-hab' ? habOculto : baseQuery(sel);
    h.document.querySelectorAll = sel => sel === '.rtp-hab' ? [habOculto, hab] : sel === '.rhb-build' && buildVisivel ? [build] : baseAll(sel);
    assert.equal(runtime.core.garantirBuild(1), false);
    assert.equal(menus, 1);
    for (let i = 0; i < 5; i++) runtime.core.garantirBuild(1);
    assert.equal(menus, 1, 'Menu aberto não é clicado para fechar');
    habVisivel = true; h.s.now += 1000;
    assert.equal(runtime.core.garantirBuild(1), false);
    assert.equal(habilidades, 1);
    h.s.now += 1000;
    assert.equal(runtime.core.garantirBuild(1), true);
    assert.equal(runtime.core.buildAtiva(), 1);
    assert.equal(menus, 1); assert.equal(habilidades, 1);
});

test('3.43.24: Build vazia responde "Copiar a build atual" no aviso do jogo antes de ativar a Build 2', () => {
    const runtime = criarRuntime({ storage: { getItem: () => JSON.stringify({ modo: 'mineracao' }), setItem() {} } });
    const h = bot({ runtime });
    let habVisivel = false, buildVisivel = false, pergVisivel = false, zeroCliques = 0, copiaCliques = 0, buildOn = false;
    const caixa = (vis, click, classes = () => false) => ({ dataset: {}, disabled: false, classList: { contains: classes },
        getBoundingClientRect: () => ({ width: vis() ? 300 : 0, height: vis() ? 400 : 0 }), click, dispatchEvent() {}, querySelector: () => null, innerText: '' });
    const menu = caixa(() => true, () => {}, c => c === 'is-on');
    const hab = caixa(() => habVisivel, () => { buildVisivel = true; });
    const habOculto = caixa(() => false, () => { throw new Error('não pode clicar no Habilidades oculto da barra'); });
    const build = caixa(() => buildVisivel, () => { pergVisivel = true; }, c => c === 'is-on' && buildOn); build.dataset.i = '1';
    const zero = caixa(() => pergVisivel, () => { zeroCliques++; pergVisivel = false; buildOn = true; });
    const copia = caixa(() => pergVisivel, () => { copiaCliques++; pergVisivel = false; buildOn = true; });
    const perg = { innerText: 'Build vazia A Build 2 está vazia. Começar do zero ou copiar a atual?',
        getBoundingClientRect: () => ({ width: pergVisivel ? 200 : 0, height: pergVisivel ? 80 : 0 }),
        querySelector: sel => sel === 'button.rbp-zero' ? zero : sel === 'button.rbp-ok' ? copia : null, classList: { contains: () => false } };
    const baseQuery = h.document.querySelector, baseAll = h.document.querySelectorAll;
    h.document.querySelector = sel => sel === '.rtp-menu' ? menu : sel === '.rtp-hab' ? habOculto : sel === '#rhbBuildPerg' ? perg : baseQuery(sel);
    h.document.querySelectorAll = sel => sel === '.rtp-hab' ? [habOculto, hab] : sel === '.rhb-build' && buildVisivel ? [build] : baseAll(sel);
    assert.equal(runtime.core.garantirBuild(2), false);
    habVisivel = true; h.s.now += 1000;
    assert.equal(runtime.core.garantirBuild(2), false);
    h.s.now += 1000;
    assert.equal(runtime.core.garantirBuild(2), false);
    assert.equal(pergVisivel, true, 'o jogo pediu a confirmação de Build vazia');
    h.s.now += 1000;
    assert.equal(runtime.core.garantirBuild(2), false);
    assert.equal(copiaCliques, 1, 'copia a build atual (combate) para a Build 2');
    assert.equal(zeroCliques, 0);
    assert.equal(pergVisivel, false);
    h.s.now += 1000;
    assert.equal(runtime.core.garantirBuild(2), true, 'ativa a Build 2 depois do aviso');
    assert.equal(runtime.core.buildAtiva(), 2);
});

test('cancelar esperas na pausa libera o estado ocupado de compras e ovos', async () => {
    const runtime = criarRuntime({ storage: { getItem: () => null, setItem() {} } });
    runtime.esperar = async () => { const erro = new Error('Modo pausado'); erro.name = 'ArcPausa'; throw erro; };
    const h = bot({ runtime, ovos: true });
    await h.api.reporPocoes([]); assert.equal(h.api.isBusy(), false);
    await h.api.rodarOvos(); assert.equal(h.api.isBusy(), false);
});

test('Dungeon/Pescaria param a Caçada sem apagar a preferência e só liberam após confirmar a parada', () => {
    const runtime = criarRuntime({ storage: { getItem: () => JSON.stringify({ modo: 'pesca' }), setItem() {} } });
    const h = bot({ runtime, cacada: true, config: { cacada: true } });
    h.s.huntActive = true;
    // 3.33.1: o primeiro tique só pede a parada; a pesca é liberada no tique seguinte, já sem Caçada.
    assert.equal(runtime.core.prepararPesca(), false);
    assert.equal(h.s.huntActive, false);
    // Enquanto a janela da Caçada continua aberta, a pesca não é liberada (o bot a fecha primeiro).
    h.s.now += 700;
    assert.equal(runtime.core.prepararPesca(), false);
    assert.equal(h.s.huntActive, false, 'não religa a Caçada');
    assert.equal(runtime.core.cfg.cacada, true);
});

test('3.43.25: Minerar (pepita) para a Caçada antes de minerar e usa o botão compacto Parar', () => {
    const runtime = criarRuntime({ storage: { getItem: () => JSON.stringify({ modo: 'pepita' }), setItem() {} } });
    const h = bot({ runtime, cacada: true, config: { cacada: true } });
    assert.equal(runtime.atividadeAtual(), 'pepita');
    h.s.huntActive = true;
    const baseQuery = h.document.querySelector;
    let compactos = 0;
    const compacto = { innerText: 'Parar', disabled: false, getBoundingClientRect: () => h.s.huntActive ? ({ width: 80, height: 28 }) : ({ width: 0, height: 0 }),
        click() { compactos++; h.s.huntActive = false; }, getAttribute: () => null };
    const oculto = { getBoundingClientRect: () => ({ width: 0, height: 0 }), getAttribute: () => null, innerText: '' };
    h.document.querySelector = sel => sel === '.vlb-ctl button.vlb-parar' ? compacto : sel === '.up-city-close' ? oculto : baseQuery(sel);
    // Pepita não mantém a Caçada ligada enquanto minera.
    assert.equal(runtime.core.manterOndasNaColeta(), false);
    // Para a Caçada pelo botão compacto antes de liberar a coleta.
    assert.equal(runtime.core.prepararPesca(), false);
    assert.equal(compactos, 1);
    assert.equal(h.s.huntActive, false);
    h.s.now += 700;
    assert.equal(runtime.core.prepararPesca(), true, 'libera a coleta com a Caçada parada');
    assert.equal(runtime.core.cfg.cacada, true, 'a preferência salva não é apagada');
});

test('3.43.25: painel fechado da Caçada com botão "Parar caçada" antigo não prende a coleta', () => {
    const runtime = criarRuntime({ storage: { getItem: () => JSON.stringify({ modo: 'pepita' }), setItem() {} } });
    const h = bot({ runtime, cacada: true, config: { cacada: true } });
    const escondido = { innerText: 'Parar caçada', disabled: false, getBoundingClientRect: () => ({ width: 0, height: 0 }), getAttribute: () => null, click() {} };
    const painel = { innerText: '', getBoundingClientRect: () => ({ width: 0, height: 0 }), querySelectorAll: sel => sel === 'button' ? [escondido] : [] };
    const baseGet = h.document.getElementById;
    h.document.getElementById = id => id === 'panelHunt' ? painel : baseGet(id);
    assert.equal(runtime.core.prepararPesca(), true, 'Caçada fechada não bloqueia a coleta');
});

test('3.43.27: diálogo pendente que não é da Caçada é cancelado e não trava a coleta', () => {
    const runtime = criarRuntime({ storage: { getItem: () => JSON.stringify({ modo: 'pepita' }), setItem() {} } });
    const h = bot({ runtime, cacada: true, config: { cacada: true } });
    let aberto = true, cancelou = 0;
    const nao = { get innerText() { return 'Cancelar'; }, getBoundingClientRect: () => aberto ? ({ width: 80, height: 28 }) : ({ width: 0, height: 0 }),
        click() { cancelou++; aberto = false; } };
    const sim = { innerText: 'Ir', getBoundingClientRect: () => ({ width: 60, height: 28 }), click() {} };
    const box = { get innerText() { return 'Ir para Praça? Ir Cancelar'; }, getBoundingClientRect: () => aberto ? ({ width: 300, height: 99 }) : ({ width: 0, height: 0 }),
        querySelector: sel => sel === '#cfmNo' ? nao : sel === '#cfmYes' ? sim : null };
    const baseGet = h.document.getElementById;
    h.document.getElementById = id => id === 'cfmBox' ? box : baseGet(id);
    const oculto = { getBoundingClientRect: () => ({ width: 0, height: 0 }), getAttribute: () => null, innerText: '' };
    const baseQuery = h.document.querySelector;
    h.document.querySelector = sel => sel === '.up-city-close' ? oculto : baseQuery(sel);
    assert.equal(runtime.core.prepararPesca(), false, 'pede para cancelar o diálogo');
    assert.equal(cancelou, 1);
    assert.equal(runtime.core.prepararPesca(), true, 'libera a coleta depois de cancelar');
});

test('Caçada continua antes, durante e após 80 mil presas sem desligar a função salva', () => {
    for (const presas of [79999, 80000, 80001, 120000]) {
        const h = bot({ cacada: true, config: { cacada: true } });
        h.s.huntActive = true; h.s.presas = presas;
        h.api.tick(); h.s.now += 200; h.api.tick();
        assert.equal(h.s.huntActive, true, `${presas}: mantém a caça em andamento`);
        assert.equal(h.api.cfg.cacada, true);
        assert.equal(JSON.parse(h.storage.get('arcBotCfg')).cacada, true);
        assert.equal(h.s.clicks.includes('parar'), false);
        h.s.intervalos.find(i => i.fn.name === 'atualizarPainel').fn();
        assert.match(h.ids.get('#l-cac').textContent, /Apocalipse/);
        assert.doesNotMatch(h.ids.get('#l-cac').textContent, /reinicia|80\.000\/80\.000/);
    }
});

test('Caçada pode ser religada acima de 80 mil presas e o ciclo reativa uma preferência desligada', async () => {
    const h = bot({ cacada: true, config: { cacada: true } }); h.s.presas = 120000;
    assert.equal(await h.api.ligarCac(), true);
    assert.equal(h.s.huntActive, true);
    const parado = bot({ cacada: true, config: { cacada: false } }); parado.s.presas = 120000;
    assert.equal(await parado.api.ligarCac(), false);
    parado.api.tick();
    assert.equal(parado.api.cfg.cacada, true);
    assert.equal(JSON.parse(parado.storage.get('arcBotCfg')).cacada, true);
});

test('Caçada não religa durante Dungeon/Pescaria, mas volta ao trocar para um modo permitido', () => {
    const runtime = criarRuntime({ storage: { getItem: () => JSON.stringify({ modo: 'pesca' }), setItem() {} } });
    const h = bot({ runtime, cacada: true, config: { cacada: false } });
    h.api.tick();
    assert.equal(h.api.cfg.cacada, false);
    runtime.config.modo = 'globais';
    h.api.tick();
    assert.equal(h.api.cfg.cacada, true);
});

test('em todos os modos, skills saem (inclui Upar/Chefes + Upar no campo e Evento) e pulam as em recarga', () => {
    for (const modo of ['upar', 'globais', 'chefesXP', 'dungeon', 'mapa', 'sobrevivencia', 'mineracao', 'pesca', 'evento']) {
        const runtime = criarRuntime({ storage: { getItem: () => JSON.stringify({ modo }), setItem() {} } });
        const h = bot({ runtime }), usadas = () => h.s.clicks.filter((n) => n.startsWith('skill'));
        h.api.usarHabilidades();
        assert.deepEqual(usadas(), ['skill-Z'], modo + ': usa a skill no primeiro ciclo');
        h.s.now += 1300;
        h.skills[0].classList.add('rcb-recarga');
        h.api.usarHabilidades();
        assert.deepEqual(usadas(), ['skill-Z', 'skill-4'], modo + ': pula a skill em recarga');
        h.s.now += 1300;
        h.skills[1].classList.add('rcb-recarga');
        h.api.usarHabilidades();
        assert.deepEqual(usadas(), ['skill-Z', 'skill-4'], modo + ': tudo em recarga não tecla');
    }
});

test('3.43.34: skill espera o fim da recarga + atraso adaptativo de 0,5–1,2 s; duas skills usam gap de 80–200 ms', () => {
    const h = bot();
    const cds = { Z: 2000, 4: 3000 }, agenda = [], eventos = [];
    const skills = ['Z', '4'].map((k) => {
        const b = h.el('skill-' + k, k);
        b.click = () => {
            const t = h.s.now; eventos.push({ k, t });
            b.classList.add('rcb-recarga');
            agenda.push({ em: t + cds[k], fn: () => b.classList.remove('rcb-recarga') });
        };
        return b;
    });
    h.skills.length = 0; h.skills.push(...skills);
    const andar = (ms) => {
        const fim = h.s.now + ms;
        while (h.s.now < fim) {
            h.s.now = Math.min(fim, h.s.now + 50);
            for (const a of agenda.filter((x) => x.em <= h.s.now)) { agenda.splice(agenda.indexOf(a), 1); a.fn(); }
            h.api.usarHabilidades();
        }
    };
    andar(13000);
    const zs = eventos.filter((e) => e.k === 'Z'), qs = eventos.filter((e) => e.k === '4');
    assert.ok(zs.length >= 3 && qs.length >= 2, JSON.stringify(eventos));
    // Primeira rajada: as duas skills prontas saem em sequência com gap curto aleatório.
    const primeira4 = qs[0].t - zs[0].t;
    assert.ok(primeira4 >= 80 && primeira4 <= 250, 'gap entre teclas: ' + primeira4);
    // Depois da recarga: nunca antes de 0,5 s e nunca depois de 1,2 s (+ extra de 10%, + polling).
    for (const [lista, cd] of [[zs, cds.Z], [qs, cds['4']]]) {
        for (let i = 1; i < lista.length; i++) {
            const dt = lista[i].t - lista[i - 1].t;
            assert.ok(dt >= cd + 500, `cedo demais (${dt} ms, cd ${cd})`);
            assert.ok(dt <= cd + 3000, `tarde demais (${dt} ms, cd ${cd})`);
        }
    }
    // Nenhuma tecla no mesmo instante de outra.
    for (let i = 1; i < eventos.length; i++) assert.ok(eventos[i].t - eventos[i - 1].t >= 80, JSON.stringify(eventos));
});

test('3.43.33/3.44.2: skills usam a tecla física de todos os atalhos alocados; sem fallback de clique quando a tecla falha', () => {
    const h = bot(), teclas = [];
    h.context.VTAHK.tecla = (key, code) => { teclas.push([key, code]); };
    h.skills.push(h.el('skill-F1', 'F1'));
    h.api.usarHabilidades();
    assert.deepEqual(teclas.at(-1), ['z', 'KeyZ'], 'tecla física do atalho da barra');
    h.skills[0].classList.add('rcb-recarga'); h.s.now += 1300;
    h.api.usarHabilidades();
    assert.deepEqual(teclas.at(-1), ['4', 'Digit4']);
    h.skills[1].classList.add('rcb-recarga'); h.s.now += 1300;
    h.api.usarHabilidades();
    assert.equal(teclas.length, 2, 'F1 não é tecla mapeada');
    assert.ok(h.s.clicks.includes('skill-F1'), 'sem tecla conhecida, clica no botão');
    // 3.44.2: sem fallback sintético quando a tecla física falha (a ponte só tenta a tecla).
    h.skills[0].classList.remove('rcb-recarga'); h.skills[1].classList.add('rcb-recarga'); h.skills[2].classList.add('rcb-recarga');
    let tentativas = 0;
    h.context.VTAHK.tecla = () => { tentativas++; };
    h.s.now += 1300;
    for (let i = 0; i < 30 && !tentativas; i++) { h.api.usarHabilidades(); h.s.now += 100; }
    assert.ok(tentativas >= 1, 'tentou a tecla física');
    assert.ok(!h.s.clicks.includes('skill-Z'), 'não cai em clique sintético quando a tecla falha');
});

test('cura tem vigia independente de 50 ms e a verificação de skills roda a 100 ms, respeitando a recarga', () => {
    const h = bot();
    assert.equal(h.api.TICK_MS, 200);
    const vigia = h.s.intervalos.find(i => i.fn.name === 'vigiarVida');
    assert.equal(vigia.ms, 50);
    assert.equal(h.s.intervalos.find(i => i.fn.name === 'vigiarSkillsGlobais').ms, 100);
    h.api.usarPocoes(); h.api.usarHabilidades();
    h.s.now += 99;
    h.api.usarPocoes(); h.api.usarHabilidades();
    assert.equal(h.s.clicks.filter((n) => n === 'vida').length, 1);
    assert.equal(h.s.clicks.filter((n) => n.startsWith('skill')).length, 1);
    h.s.now += 1101;
    h.api.setBusy(true); vigia.fn(); h.api.usarHabilidades();
    assert.equal(h.s.clicks.filter((n) => n === 'vida').length, 2);
    assert.equal(h.s.clicks.filter((n) => n.startsWith('skill')).length, 2);
    h.vida.classList.add('rcb-recarga'); h.skills.forEach((b) => b.classList.add('rcb-recarga'));
    h.s.now += 1200;
    h.api.usarPocoes(); h.api.usarHabilidades();
    assert.equal(h.s.clicks.filter((n) => n === 'vida').length, 2);
    assert.equal(h.s.clicks.filter((n) => n.startsWith('skill')).length, 2);
});

test('poções variam de 0,7s a 1,2s por tipo, e um tipo não segura o outro', () => {
    const h = bot({ hp: 30, mp: 100 }), qtd = (tipo) => h.s.clicks.filter((n) => n === tipo).length, esperas = new Set();
    for (let i = 0; i < 40; i++) {
        const antes = qtd('vida'), inicio = h.s.now;
        h.api.usarPocoes(); assert.equal(qtd('vida'), antes + 1);
        while (qtd('vida') === antes + 1) { h.s.now += 50; h.api.usarPocoes(); }
        const espera = h.s.now - inicio;
        assert.ok(espera >= 700 && espera <= 1200, String(espera)); esperas.add(espera);
        h.s.now += 1200;
    }
    assert.ok(esperas.size > 1, 'o intervalo varia');
    h.api.usarPocoes(); h.s.mp = 10; h.s.clicks = []; h.api.usarPocoes();
    assert.deepEqual(h.s.clicks, ['mana'], 'mana sai mesmo com a vida esperando');
});

test('o chat continua sendo lido uma vez por segundo no ciclo de navegação', () => {
    const h = bot();
    for (let i = 0; i < 5; i++) { h.api.tick(); h.s.now += 200; }
    assert.equal(h.s.consultasChat, 1);
    const vidas = h.s.clicks.filter((n) => n === 'vida').length;
    assert.ok(vidas === 1 || vidas === 2, 'em 0,8 s cabem no máximo duas poções: ' + vidas);
    h.api.tick();
    assert.equal(h.s.consultasChat, 2);
});

test('histórico grande não é reconstruído repetidamente nem duplica prêmios ao redesenhar', () => {
    const h = bot({ config: { ntfy: 'topico-do-teste', avisarRaridades: 'ALL' } });
    h.s.mensagens = Array.from({ length: 3501 }, (_, i) => h.mensagem('10:00 histórico ' + i));
    h.api.lerChat();
    const consultas = h.s.consultasChat;
    for (let i = 0; i < 5; i++) h.api.lerChat();
    assert.equal(h.s.consultasChat - consultas, 5);
    h.s.now += 16000;
    const premio = '10:01 Você ganhou Espada COMUM no sorteio';
    h.s.mensagens.push(h.mensagem(premio)); h.api.lerChat();
    assert.equal(h.s.requests.length, 1);
    h.s.mensagens = h.s.mensagens.map((m) => h.mensagem(m.textContent));
    h.api.lerChat();
    assert.equal(h.s.requests.length, 1);
});

test('total de chefes continua aumentando com histórico de 50 e o botão pequeno zera o relatório', () => {
    const chefes = Array.from({ length: 200 }, (_, i) => ({ nome: 'Antigo ' + i, hora: i + 1 }));
    const h = bot({ relatorio: { inicio: 1, chefes } });
    assert.equal(h.api.rel().chefesTotal, 200, 'relatório antigo migra sem inventar lutas anteriores');
    assert.equal(h.api.rel().chefes.length, 50, 'a migração já reduz o extrato antigo');
    const consulta = h.document.querySelector, mini = h.el('mini', 'Chefe · Teste');
    h.document.querySelector = sel => sel === '.rmp-mini' ? mini : consulta(sel);
    for (let i = 200; i < 203; i++) {
        mini.innerText = 'Chefe · Novo ' + i;
        h.api.acompanharLuta(); h.api.fecharLuta();
    }
    assert.equal(h.api.rel().chefesTotal, 203);
    assert.equal(h.api.rel().chefes.length, 50);
    assert.equal(h.api.rel().chefes[0].nome, 'Antigo 153');
    assert.equal(h.api.rel().chefes.at(-1).nome, 'Novo 202');
    h.api.atualizarPainel();
    assert.equal(h.ids.get('#c-ent').textContent, '203');
    let salvo = JSON.parse(h.storage.get('arcBotRel'));
    assert.equal(salvo.chefesTotal, 203); assert.equal(salvo.chefes.length, 50);

    const zerar = h.el('zerar'), caixa = h.ids.get('#arcbot-relbox');
    caixa.querySelector = sel => sel === '#arcbot-zerar' ? zerar : null;
    h.api.desenharRelatorio(); zerar.onclick();
    assert.equal(h.api.rel().chefesTotal, 0); assert.equal(h.api.rel().chefes.length, 0);
    assert.equal(h.ids.get('#c-ent').textContent, '0');
    salvo = JSON.parse(h.storage.get('arcBotRel'));
    assert.equal(salvo.chefesTotal, 0); assert.equal(salvo.chefes.length, 0);
});

test('pausar o bot, desativar poções ou estar morto impede a tentativa de cura', () => {
    for (const opts of [{ config: { ligado: false } }, { config: { usarPocoes: false } }, { hp: 0 }]) {
        const h = bot(opts); h.api.tick();
        assert.equal(h.s.clicks.includes('vida'), false);
    }
});

test('ALL avisa prêmios comuns e sem raridade reconhecida sem repetir mensagens', () => {
    const h = bot({ config: { avisarRaridades: 'all', ntfy: 'topico-do-teste' } });
    h.s.now += 16000;
    h.s.mensagens = [h.mensagem('10:00 Você ganhou Espada COMUM no sorteio'), h.mensagem('10:01 Você ganhou Item especial no sorteio')];
    h.api.lerChat(); h.api.lerChat();
    assert.equal(h.s.requests.length, 2);
    assert.ok(h.s.requests.every((req) => req.url.startsWith('https://ntfy.sh/topico-do-teste')));
    const filtrado = bot({ config: { avisarRaridades: 'ÉPICO', ntfy: 'topico-do-teste' } });
    filtrado.s.now += 16000;
    filtrado.s.mensagens = [filtrado.mensagem('10:00 Você ganhou Espada COMUM no sorteio')];
    filtrado.api.lerChat();
    assert.equal(filtrado.s.requests.length, 0);
});

test('o atalho ALL altera somente o filtro e conserva o tópico registrado', () => {
    const h = bot({ config: { ntfy: 'topico-do-teste' } });
    h.ids.get('#arcbot-ntfy-all').click();
    assert.equal(h.api.cfg.avisarRaridades, 'ALL');
    assert.equal(JSON.parse(h.storage.get('arcBotCfg')).ntfy, 'topico-do-teste');
});

test('a atualização ativa ovos, Caçada e poções uma vez sem perder o restante da configuração', () => {
    const h = bot({ config: { farmVer: 0, ovos: false, cacada: false, usarPocoes: false, hp: 82, ntfy: 'topico-do-teste' } });
    assert.equal(h.api.cfg.ovos, true); assert.equal(h.api.cfg.cacada, true); assert.equal(h.api.cfg.usarPocoes, true);
    assert.equal(h.api.cfg.hp, 82); assert.equal(h.api.cfg.ntfy, 'topico-do-teste');
    const posterior = bot({ config: { farmVer: 283, ovos: false } });
    assert.equal(posterior.api.cfg.ovos, false);
});

test('Fox choca os ovos prontos e preenche os espaços disponíveis', async () => {
    const h = bot({ ovos: true, config: { ovos: true } });
    assert.equal(await h.api.cuidarDosOvos(), true);
    assert.equal(h.s.prontos, 0); assert.equal(h.s.vagas, 0);
    assert.equal(h.s.clicks.filter((n) => n === 'chocar-um').length, 2);
    assert.equal(h.s.clicks.filter((n) => n === 'colocar').length, 4);
});

test('uma visita limita o lote a seis choques e seis colocações', async () => {
    const h = bot({ ovos: true, prontos: 8, vagas: 2, config: { ovos: true } });
    await h.api.cuidarDosOvos();
    assert.equal(h.s.clicks.filter((n) => n === 'chocar-um').length, 6);
    assert.equal(h.s.clicks.filter((n) => n === 'colocar').length, 6);
    assert.equal(h.s.prontos, 2);
    assert.equal(h.s.vagas, 2);
});

test('reabre a lista após cada ação e espera atualizações lentas para concluir os seis', async () => {
    const h = bot({ ovos: true, prontos: 6, vagas: 0, fecharOvos: true, demoraOvos: 1800, config: { ovos: true } });
    await h.api.cuidarDosOvos();
    assert.equal(h.s.prontos, 0); assert.equal(h.s.vagas, 0);
    assert.equal(h.s.clicks.filter((n) => n === 'chocar-um').length, 6);
    assert.equal(h.s.clicks.filter((n) => n === 'colocar').length, 6);
    assert.ok(h.s.clicks.filter((n) => n === 'fox').length > 1);
});

test('se Chocar todos libera só um por clique, tenta novamente até completar seis', async () => {
    const h = bot({ ovos: true, prontos: 6, vagas: 0, individuais: false, todosUm: true, config: { ovos: true } });
    await h.api.cuidarDosOvos();
    assert.equal(h.s.clicks.filter((n) => n === 'chocar').length, 6);
    assert.equal(h.s.prontos, 0); assert.equal(h.s.vagas, 0);
});

test('estoque insuficiente limita a colocação aos ovos disponíveis', async () => {
    const h = bot({ ovos: true, prontos: 0, vagas: 6, estoque: 2, config: { ovos: true } });
    await h.api.cuidarDosOvos();
    assert.equal(h.s.clicks.filter((n) => n === 'colocar').length, 2);
    assert.equal(h.s.vagas, 4);
});

test('um chefe disponível interrompe o lote antes do segundo ovo', async () => {
    const h = bot({ ovos: true, prontos: 6, vagas: 0, config: { ovos: true } });
    h.s.onChocar = () => { h.s.chefeChamando = true; };
    await h.api.cuidarDosOvos();
    assert.equal(h.s.clicks.filter((n) => n === 'chocar-um').length, 1);
    assert.equal(h.s.clicks.filter((n) => n === 'colocar').length, 0);
});

test('o aviso de nascimento de um mascote não interrompe os ovos como se fosse um chefe', async () => {
    const h = bot({ ovos: true, prontos: 6, vagas: 0, config: { ovos: true } });
    h.s.onChocar = () => h.s.mensagens.push(h.mensagem('Nasceu um mascote novo!'));
    await h.api.cuidarDosOvos();
    assert.equal(h.s.clicks.filter((n) => n === 'chocar-um').length, 6);
    assert.equal(h.s.clicks.filter((n) => n === 'colocar').length, 6);
});

test('a tarefa de ovos respeita uma pausa feita durante a colocação', async () => {
    const h = bot({ ovos: true, config: { ovos: true } });
    h.put.click = () => { h.s.clicks.push('colocar'); h.api.cfg.ligado = false; };
    await h.api.cuidarDosOvos();
    assert.equal(h.s.clicks.filter((n) => n === 'colocar').length, 1);
});

test('a Caçada seleciona uma dificuldade liberada e aciona Caçar', async () => {
    const h = bot({ cacada: true, config: { cacada: true } });
    assert.equal(await h.api.ligarCac(), true);
    assert.ok(h.s.clicks.includes('continente'));
    assert.ok(h.s.clicks.includes('dificuldade'));
    assert.ok(h.s.clicks.includes('cacar'));
});

test('Chefes + Mineração busca favoritos e mantém combate e poções sem religar a Caçada', () => {
    const runtime = criarRuntime({ storage: { getItem: () => null, setItem() {} } });
    runtime.config.modo = 'chefesMineracao';
    const h = bot({ runtime, config: { entrarChefes: true, cacada: false, ovos: true } });
    runtime.prepararModo = () => true; runtime.core.buildAtiva = () => 1;
    let buscas = 0; h.api.setSearch(() => buscas++);
    h.api.tick();
    assert.equal(buscas, 1); assert.equal(h.api.cfg.cacada, false);
    assert.ok(h.s.clicks.includes('vida')); assert.equal(h.s.clicks.includes('fox'), false);
    const query = h.document.querySelector;
    h.document.querySelector = sel => sel === '.rmp-mini' ? { innerText: 'Chefe · Teste' } : query(sel);
    h.s.intervalos.find(i => i.fn.name === 'vigiarSkillsGlobais').fn();
    assert.equal(h.s.clicks.filter(n => n.startsWith('skill')).length, 1);
});

test('3.43.61: Chefes + Upar retoma a Caçada na tela "Você caiu!" clicando em Caçar de novo', async () => {
    const runtime = criarRuntime({ storage: { getItem: () => JSON.stringify({ modo: 'chefesXP' }), setItem() {} } });
    runtime.prepararModo = () => true; runtime.esperar = async () => {};
    const h = bot({ runtime, cacada: true, config: { cacada: true, entrarChefes: true } });
    h.s.huntActive = false; // tela "Você caiu!" aberta: a Caçada não está ativa
    const get = h.document.getElementById;
    const novamente = h.el('novamente', 'Caçar de novo');
    novamente.click = () => { h.s.clicks.push('retomou'); h.s.huntActive = true; };
    h.document.getElementById = id => id === 'btnHuntAgain' && !h.s.huntActive ? novamente : get(id);
    h.api.tick();
    for (let i = 0; i < 10; i++) await new Promise(r => setImmediate(r));
    assert.ok(h.s.clicks.includes('retomou'), 'o modal "Você caiu!" precisa ser clicado');
    assert.equal(h.s.huntActive, true, 'Caçada deve voltar ativa');
});

test('3.43.61: Chefes + Upar inicia a Caçada quando ela está parada', async () => {
    const runtime = criarRuntime({ storage: { getItem: () => JSON.stringify({ modo: 'chefesXP' }), setItem() {} } });
    runtime.prepararModo = () => true; runtime.esperar = async () => {};
    const h = bot({ runtime, cacada: true, config: { cacada: true, entrarChefes: true } });
    h.s.huntActive = false;
    h.s.now = 100000; // passa do primeiro intervalo de 60 s do controle de Caçada
    h.api.tick();
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    assert.ok(h.s.clicks.includes('cacar'), 'deve acionar Caçar: ' + h.s.clicks.join(','));
    assert.equal(h.s.huntActive, true, 'Caçada deve ficar ativa');
});

test('3.43.63: Caçada ativa em janela flutuante/recolhida não reabre o menu nem clica em Caçada de novo', async () => {
    const runtime = criarRuntime({ storage: { getItem: () => JSON.stringify({ modo: 'chefesXP' }), setItem() {} } });
    runtime.prepararModo = () => true; runtime.esperar = async () => {};
    const h = bot({ runtime, cacada: true, config: { cacada: true, entrarChefes: true } });
    h.s.now = 100000;
    h.document.getElementById('panelHunt').getBoundingClientRect = () => ({ width: 0, height: 0 });
    const base = h.document.querySelector.bind(h.document);
    h.document.querySelector = sel => String(sel).includes('.char-arena') ? h.el('arena') : base(sel);
    h.api.tick();
    for (let i = 0; i < 15; i++) await new Promise(r => setImmediate(r));
    assert.equal(h.s.clicks.includes('cacar'), false, 'não deve clicar em Caçar com Caçada já ativa');
    assert.equal(h.s.clicks.includes('continente'), false, 'não deve reabrir a lista de continentes');
});

test('a aproximação do chefe segura o Automático até liberar o movimento', () => {
    const runtime=criarRuntime({storage:{getItem:()=>null,setItem(){}}});
    const h=bot({runtime,config:{perseguirChefes:true}});
    let andando=true;
    runtime.perseguicaoChefes={aproximando:()=>andando};runtime.prepararModo=()=>true;
    const auto=h.el('automatico'),query=h.document.querySelector;
    h.document.querySelector=sel=>sel==='.rmp-mini'?h.el('minimapa','Chefe · Teste'):sel==='button.rcb-auto'?auto:query(sel);
    h.api.tick();assert.equal(h.s.clicks.includes('automatico'),false);
    andando=false;h.s.now+=1000;h.api.tick();
    assert.equal(h.s.clicks.filter(x=>x==='automatico').length,1);
});

test('a opção de perseguir chefes começa desligada e o menu salva e desliga sem reiniciar', () => {
    const runtime=criarRuntime({storage:{getItem:()=>null,setItem(){}}});
    const h=bot({runtime});assert.equal(h.api.cfg.perseguirChefes,false);
    const menu=h.ids.get('#arcbot-func');
    assert.match(menu.innerHTML,/Aproximar e perseguir chefes/);
    const clicar=()=>menu.listeners.get('click')({target:{closest:()=>({dataset:{k:'perseguirChefes'}})}});
    clicar();assert.equal(h.api.cfg.perseguirChefes,true);
    assert.equal(JSON.parse(h.storage.get('arcBotCfg')).perseguirChefes,true);
    clicar();assert.equal(h.api.cfg.perseguirChefes,false);assert.equal(h.api.cfg.ligado,true);
});

test('Ajustes salva a preferência de party imediatamente e restaura ao recarregar', () => {
    const runtime = criarRuntime({ storage: { getItem: () => null, setItem() {} } });
    const h = bot({ runtime });
    const campo = h.ids.get('#arc-party-melhor');
    assert.equal(h.api.cfg.buscarPartyMelhor, true);
    assert.equal(campo.checked, true);
    campo.checked = false; campo.listeners.get('change')();
    assert.equal(h.api.cfg.buscarPartyMelhor, false);
    assert.equal(runtime.core.cfg.buscarPartyMelhor, false);
    assert.equal(JSON.parse(h.storage.get('arcBotCfg')).buscarPartyMelhor, false);
    assert.equal(h.api.cfg.ligado, true);
    const recarregado = bot({ runtime: criarRuntime({ storage: { getItem: () => null, setItem() {} } }), armazenamento: h.storage });
    assert.equal(recarregado.ids.get('#arc-party-melhor').checked, false);
    campo.checked = true; campo.listeners.get('change')();
    assert.equal(h.api.cfg.buscarPartyMelhor, true);
    assert.equal(JSON.parse(h.storage.get('arcBotCfg')).buscarPartyMelhor, true);
});

test('o sorteio dos chefes interrompe a mineração e não procura outra entrada', () => {
    const runtime = criarRuntime({ storage: { getItem: () => null, setItem() {} } });
    runtime.config.modo = 'chefesMineracao';
    const h = bot({ runtime, sorteio: true, config: { entrarChefes: true } });
    let interrupcoes = 0;
    runtime.prepararModo = () => true;
    runtime.registrar('chefesMineracao', { interromper() { interrupcoes++; } });
    h.api.setSearch(() => assert.fail('Não pode procurar durante o sorteio'));
    h.api.tick(); assert.equal(interrupcoes, 1);
});

test('Sobrevivência mantém somente as poções e respeita os três limites, pausa, estoque e morte', () => {
    const runtime = criarRuntime({ storage: { getItem: () => null, setItem() {} } });
    runtime.config.modo = 'sobrevivencia';
    const h = bot({ runtime, hp: 85, mp: 34, res: 24, config: {
        hp: 85, mp: 35, res: 25, farmarPocoes: true, ovos: true, entrarChefes: true,
    } });
    const verificar = h.s.intervalos.find(i => i.fn.name === 'vigiarVida').fn;
    h.api.tick();
    assert.equal(runtime.iniciarFarmPocoes(), false);
    assert.equal(runtime.prepararModo(), true);
    assert.equal(runtime.enabled(['upar', 'mapa', 'pocoes']), false);
    assert.equal(h.api.cfg.cacada, false);
    h.s.intervalos.find(i => i.fn.name === 'vigiarSkillsGlobais').fn();
    verificar();
    assert.deepEqual(h.s.clicks, ['mana', 'resistencia']);
    h.s.hp = 84;
    h.s.mudanca();
    assert.deepEqual(h.s.clicks, ['mana', 'resistencia', 'vida']);
    h.s.now += 1200;
    h.vida.classList.add('zero');
    h.mana.disabled = true;
    h.resistencia.classList.add('rcb-recarga');
    verificar();
    h.mana.disabled = false;
    h.s.hp = 0;
    verificar();
    h.s.hp = 20;
    runtime.pausar();
    verificar();
    assert.equal(h.s.observando, false);
    assert.equal(h.s.clicks.length, 3);
});

test('em chefe de mapa, Upar reage à queda entre verificações e bloqueia repetições até o intervalo sorteado de 0,7s a 1,2s', () => {
    const runtime = criarRuntime({ storage: { getItem: () => null, setItem() {} } });
    runtime.config.modo = 'upar';
    const h = bot({ runtime, hp: 100 }); h.jogo.ARC_VTCACA = { chefeMapa: () => true };
    const verificar = h.s.intervalos.find(i => i.fn.name === 'vigiarVida').fn;
    verificar();
    assert.equal(h.s.observando, true);
    h.s.now += 10;
    h.s.hp = 40;
    h.s.mudanca();
    h.s.now += 699;
    verificar();
    assert.deepEqual(h.s.clicks, ['vida']);
    h.s.now += 501;
    verificar();
    assert.deepEqual(h.s.clicks, ['vida', 'vida']);
    h.api.cfg.usarPocoes = false;
    h.s.now += 1200;
    verificar();
    assert.equal(h.s.clicks.length, 2);
});

test('Chefes + Upar interrompe o campo por um favorito e deixa as poções do farm com o Automático', () => {
    const runtime = criarRuntime({ storage: { getItem: () => null, setItem() {} } });
    runtime.config.modo = 'chefesXP';
    runtime.prepararModo = () => true;
    const h = bot({ runtime, config: { entrarChefes: true, usarPocoes: false, farmarPocoes: true,
        ovos: true, cacada: true, vendaLeilao: true } });
    const favoritos = h.el('favoritos'), entrar = h.el('entrar', 'Entrar');
    favoritos.classList.add('on');
    let disponivel = false;
    favoritos.querySelectorAll = () => disponivel ? [entrar] : [];
    const consulta = h.document.querySelector;
    h.document.querySelector = sel => sel === '.wb-tab-fav' ? favoritos : consulta(sel);
    runtime.registrar('chefesXP', {
        aguardar(livre) { assert.equal(livre(), true); h.s.clicks.push('campo'); },
        interromper() { h.s.clicks.push('interromper'); },
        navegando: () => false,
    });
    assert.equal(runtime.iniciarFarmPocoes(), false);
    h.api.tick();
    assert.deepEqual(h.s.clicks, ['campo']);
    assert.equal(h.api.cfg.usarPocoes, false);
    disponivel = true; h.s.hp = 100; h.s.now += 1000; h.api.tick();
    assert.deepEqual(h.s.clicks.slice(-2), ['interromper', 'entrar']);
    disponivel = false; h.s.now += 1000; h.api.tick();
    assert.equal(h.s.clicks.at(-1), 'entrar');
    h.s.now += 7000; h.api.tick();
    assert.equal(h.s.clicks.at(-1), 'campo');
});

test('Dungeon avulsa e na Rotina bloqueiam a Caçada mesmo com a preferência salva ligada', async () => {
    for (const modo of ['dungeon', 'rotina']) {
        const runtime = criarRuntime({ storage: { getItem: () => null, setItem() {} } });
        Object.assign(runtime.config, { modo, rotinaAtividade: 'dungeon' });
        const h = bot({ runtime, cacada: true, config: { cacada: true, comprarPocoes: false, farmarPocoes: false } });
        const painel = h.ids.get('#arcbot-func');
        assert.match(painel.innerHTML, /data-k="cacada" aria-disabled="true"[^]*?Desativada durante a Dungeon<\/small><\/div><div class="sw "/);
        painel.listeners.get('click')({ target: { closest: () => ({ dataset: { k: 'cacada' } }) } });
        assert.equal(h.api.cfg.cacada, true);
        h.s.huntActive = true;
        assert.equal(runtime.prepararColeta(), false);
        assert.equal(h.s.huntActive, false);
        assert.equal(runtime.prepararColeta(), false);
        const get = h.document.getElementById;
        h.document.getElementById = id => id === 'panelHunt' ? null : get(id);
        assert.equal(runtime.prepararColeta(), true);
        for (let i=0; i<3; i++) {
            h.s.now += 61000;
            h.api.tick();
            assert.equal(runtime.manutencao(), false);
            assert.equal(await h.api.ligarCac(), false);
        }
        assert.deepEqual(h.s.clicks.filter(c => ['parar','cacar'].includes(c)), ['parar']);
        assert.equal(JSON.parse(h.storage.get('arcBotCfg')).cacada, true);
        h.document.getElementById = get;
        runtime.config.modo = 'globais';
        assert.equal(await h.api.ligarCac(), true);
        assert.equal(h.s.huntActive, true);
    }
});

for (const modo of ['mineracao','chefesMineracao']) {
    test(modo+' mantém a Caçada, inicia ondas e retoma após queda sem abandonar a coleta', async () => {
        const {criar,criarEsperaChefes}=require('../unificado/mineracao');
        const runtime=criarRuntime({storage:{getItem:()=>null,setItem(){}}});
        runtime.config.modo=modo;
        const h=bot({runtime,cacada:true,config:{cacada:true,entrarChefes:true}});
        runtime.prepararModo=()=>true;
        runtime.esperar=async()=>{};
        h.s.huntActive=true;
        assert.equal(runtime.prepararColeta(),true);
        assert.equal(h.s.huntActive,true);
        h.s.huntActive=false;
        let painel=true,cancelamentos=0;
        const ui={
            ler:()=>({mina:true,pos:[20,22],el:painel?{}:null,info:{dur:89,max:89,nv:5,xp:10,meta:300}}),
            fechar(){painel=false;return true;},cancelar(){cancelamentos++;},
            agendaChefes:()=>({pronta:true,chefes:[]}),campo:()=>true
        };
        const radar={ler:()=>[],limpar(){},ocupado:()=>false};
        const motor=(modo==='mineracao'?criar:criarEsperaChefes)(runtime,ui,()=>h.s.now,radar);
        runtime.registrar(modo,motor);
        motor.aguardar?.(()=>true);
        function passo(ms){
            h.s.now+=ms;motor.acompanhar?.();motor.tick();
        }
        passo(0);passo(1600);passo(500);
        assert.equal(runtime.core.cuidandoOndas(),true);
        passo(210);
        await new Promise(resolve=>setImmediate(resolve));
        assert.equal(h.s.huntActive,true);
        assert.equal(cancelamentos,0);
        assert.equal(h.s.clicks.includes('parar'),false);
        h.s.huntActive=false;
        const get=h.document.getElementById;
        const novamente=h.el('novamente','Caçar de novo');
        novamente.click=()=>{h.s.clicks.push('retomou');h.s.huntActive=true;};
        h.document.getElementById=id=>id==='btnHuntAgain'&&!h.s.huntActive?novamente:get(id);
        passo(13000);
        await new Promise(resolve=>setImmediate(resolve));
        assert.ok(h.s.clicks.includes('retomou'));
        assert.equal(h.s.huntActive,true);
        assert.equal(cancelamentos,0);
    });
}
test('Upar e mineração respeitam a preferência desligada, inclusive na Rotina',()=>{
    const runtime=criarRuntime({storage:{getItem:()=>null,setItem(){}}});
    const h=bot({runtime,cacada:true,config:{cacada:false}});
    for(const modo of ['upar','mineracao','chefesMineracao','rotina']){
        Object.assign(runtime.config,{modo,rotinaAtividade:'mineracao'});
        h.api.tick();
        assert.equal(runtime.core.cfg.cacada,false);
        assert.equal(runtime.core.manterOndasNaColeta(),false);
    }
    assert.ok(!h.s.clicks.includes('cacar'));
});
test('Upar e mineração pela Rotina iniciam Caçada quando a opção está ligada',async()=>{
    for(const atividade of ['upar','mineracao','chefesMineracao']){
        const runtime=criarRuntime({storage:{getItem:()=>null,setItem(){}}});
        Object.assign(runtime.config,{modo:'rotina',rotinaAtividade:atividade});
        const h=bot({runtime,cacada:true,config:{cacada:true}});
        runtime.esperar=async()=>{};
        assert.equal(runtime.core.manterOndasNaColeta(),true);
        await new Promise(resolve=>setImmediate(resolve));
        assert.equal(h.s.huntActive,true);
    }
});

function simularMagnus(modo,config={}) {
    const runtime=criarRuntime({storage:{getItem:()=>null,setItem(){}}});
    runtime.config.modo=modo;
    runtime.prepararModo=()=>true;
    runtime.esperar=async()=>{};
    const h=bot({runtime,hp:100,config:{entrarChefes:true,comprarPocoes:true,...config}});
    const quantidades={pocao_hp:200,pocao_mp:200,pocao_st:200};
    const compras=[];
    let selecionada,ocupado=false;
    for(const [id,b] of Object.entries({pocao_hp:h.vida,pocao_mp:h.mana,pocao_st:h.resistencia})){
        Object.defineProperty(b,'innerText',{get:()=> '×'+quantidades[id]});
    }
    const loja=h.el('loja'),servicos=h.el('serviços'),magnus=h.el('magnus'),comprar=h.el('comprar');
    comprar.click=()=>{compras.push(selecionada);quantidades[selecionada]+=50;};
    loja.querySelector=sel=>{
        const id=sel.match(/data-lj2="([^"]+)"/)?.[1];
        if(id){
            const linha=h.el(id,'Poção ×'+quantidades[id]);
            linha.click=()=>{selecionada=id;};return linha;
        }
        if(sel==='.lj2-qtd input')return {value:'50'};
        if(sel==='.lj2-comprar')return comprar;
        return h.el(sel);
    };
    const todos=h.document.querySelectorAll,obter=h.document.getElementById;
    h.document.querySelectorAll=sel=>sel==='.rtp-servicos'?[servicos]:
        sel==='button.svc-row[data-svc="loja"]'?[magnus]:todos(sel);
    h.document.getElementById=id=>id==='panelLoja'?loja:obter(id);
    runtime.registrar(modo,{ocupado:()=>ocupado,interromper:()=>h.s.clicks.push('interrompeu')});
    h.api.setSearch(()=>{});
    return {h,runtime,quantidades,compras,ocupar:v=>ocupado=v};
}
test('Chefes + Mineração espera a atividade terminar e repõe tipos abaixo de 200, em lotes de 50',async()=>{
    const {h,quantidades,compras,ocupar}=simularMagnus('chefesMineracao');
    h.api.tick();assert.deepEqual(compras,[]);
    quantidades.pocao_hp=199;quantidades.pocao_st=100;
    ocupar(true);h.s.now+=2100;h.api.tick();
    assert.ok(!h.s.clicks.includes('serviços'));
    ocupar(false);h.api.tick();
    await new Promise(resolve=>setImmediate(resolve));
    assert.deepEqual(h.s.clicks.slice(0,3),['interrompeu','serviços','magnus']);
    assert.deepEqual(quantidades,{pocao_hp:499,pocao_mp:200,pocao_st:500});
    assert.equal(compras.length,14);assert.equal(h.api.isBusy(),false);
});
test('uma leitura com estoque cheio não bloqueia a próxima compra de mana por um minuto',async()=>{
    for(const modo of ['upar','chefesXP','mapa','dungeon','mineracao','pesca','sobrevivencia']){
        const {h,runtime,quantidades}=simularMagnus(modo);
        const verificar=()=>modo==='sobrevivencia'?h.api.tick():
            ['mineracao','pesca'].includes(modo)?runtime.core.checarServicos():runtime.manutencao();
        verificar();assert.ok(!h.s.clicks.includes('serviços'),modo);
        quantidades.pocao_mp=199;h.s.now+=2100;verificar();
        await new Promise(resolve=>setImmediate(resolve));
        assert.equal(quantidades.pocao_mp,499,modo);
    }
});
test('desabilitar a compra no Magnus mantém o estoque intacto',async()=>{
    const {h,quantidades,compras}=simularMagnus('chefesMineracao',{comprarPocoes:false});
    quantidades.pocao_hp=1;h.api.tick();
    await new Promise(resolve=>setImmediate(resolve));
    assert.deepEqual(compras,[]);assert.ok(!h.s.clicks.includes('serviços'));
});

test('Fox respeita a opção e o intervalo nos modos de coleta, sobrevivência, farm e chefes',async()=>{
    for(const modo of ['mineracao','pesca','sobrevivencia','pocoes','chefesMineracao','chefesPesca','globais','upar','chefesXP','mapa','dungeon','chefesDungeon','rotina']){
        const runtime=criarRuntime({storage:{getItem:k=>k==='arcCompletoModosV1'?JSON.stringify({modo,rotinaAtividade:'upar'}):
            k==='arcCompletoFarmPocoesV1' && modo==='pocoes'?JSON.stringify({ativo:true}):null,setItem(){}}});
        runtime.prepararModo=()=>true;
        runtime.esperar=async ms=>{h.s.now+=ms;};
        const h=bot({runtime,ovos:true,config:{ovos:false,cacada:false,comprarPocoes:false,entrarChefes:true}});
        h.api.setSearch(()=>{});
        h.s.now=400000;
        let ocupado=false;
        const atividade=runtime.atividadeAtual();
        runtime.registrar(atividade,{somenteChefes:()=>false,ocupado:()=>ocupado,interromper(){},emEncontro:()=>ocupado});
        const verificar=()=>['mineracao','pesca','pocoes'].includes(atividade)?runtime.core.checarServicos():
            ['upar','chefesXP','mapa','dungeon'].includes(atividade)?runtime.manutencao():h.api.tick();
        verificar();await new Promise(resolve=>setImmediate(resolve));
        assert.equal(h.s.prontos,2,modo);
        h.api.cfg.ovos=true;
        if(!['globais','chefesXP','sobrevivencia'].includes(atividade)){
            ocupado=true;h.s.now+=2100;verificar();assert.equal(h.api.isBusy(),false,modo);
            ocupado=false;
        }
        h.s.now+=2100;verificar();
        await new Promise(resolve=>setImmediate(resolve));
        assert.equal(h.s.prontos,0,modo);assert.equal(h.s.vagas,0,modo);
        h.s.prontos=1;h.s.now+=2100;verificar();
        await new Promise(resolve=>setImmediate(resolve));
        assert.equal(h.s.prontos,1,modo);
    }
});

test('vendas: somente T2 Épico/Lendário e T3 Épico A/B vão ao Valtor; T3 Lendário A/B é guardado', () => {
    const h = bot(), dados = {}, categorias = {};
    h.jogo.ITEM_DATA = dados;
    h.jogo.ArcChar.get = () => ({ nick: 'Caio' });
    h.jogo.arcItemCategoria = id => categorias[id];
    assert.equal(h.api.perfilVendaAtual(), 'tiers');
    const destinos = [];
    for (const tier of [1, 2, 3]) for (const rar of ['COMUM', 'RARO', 'ÉPICO', 'LENDÁRIO']) for (const cat of ['A', 'B', 'C']) {
        const id = `item_${tier}_${rar}_${cat}`;
        dados[id] = { name: id, tier }; categorias[id] = cat;
        const item = h.api.infoItem(id + '#' + rar);
        assert.equal(item.tier, tier, 'tier vem do ITEM_DATA do jogo');
        destinos.push({ tier, rar, cat, destino: h.api.destinoVenda(item), legado: h.api.destinoVenda(item, 'tradicional') });
    }
    assert.equal(destinos.filter(x => x.destino === 'leilao').length, 6);
    assert.equal(destinos.filter(x => x.destino === 'guardar').length, 2);
    assert.equal(destinos.filter(x => x.destino === 'ferreiro').length, 28);
    for (const x of destinos) {
        const esperado = x.tier === 3 && x.rar === 'LENDÁRIO' && x.cat !== 'C' ? 'guardar' :
            x.cat !== 'C' && ((x.tier === 2 && ['ÉPICO', 'LENDÁRIO'].includes(x.rar)) || (x.tier === 3 && x.rar === 'ÉPICO')) ? 'leilao' : 'ferreiro';
        assert.equal(x.destino, esperado, `T${x.tier} ${x.rar} ${x.cat}`);
        const anterior = x.cat !== 'C' && ['RARO', 'ÉPICO', 'LENDÁRIO'].includes(x.rar) ? 'leilao' : x.rar === 'COMUM' ? 'ferreiro' : 'guardar';
        assert.equal(x.legado, anterior, `perfil antigo: T${x.tier} ${x.rar} ${x.cat}`);
    }
    h.jogo.ArcChar.get = () => ({ nick: 'VIRUS' });
    assert.equal(h.api.perfilVendaAtual(), 'tradicional');
    const seletor = h.ids.get('#arc-perfil-vendas');
    seletor.value = 'tiers'; seletor.listeners.get('change')();
    assert.equal(h.api.perfilVendaAtual(), 'tiers', 'outro personagem pode escolher o perfil novo');
    h.jogo.ArcChar.get = () => ({ nick: 'Caio' });
    assert.equal(h.api.perfilVendaAtual(), 'tiers', 'a escolha do VIRUS não altera o Caio');
    seletor.value = 'tradicional'; seletor.listeners.get('change')();
    h.jogo.ArcChar.get = () => ({ nick: 'VIRUS' });
    assert.equal(h.api.perfilVendaAtual(), 'tiers', 'a escolha do Caio não altera o VIRUS');
    assert.deepEqual(JSON.parse(h.storage.get('arcBotVendasPerfisV1')), { virus: 'tiers', caio: 'tradicional' });

    const recarregado = bot({ armazenamento: [...h.storage] });
    recarregado.jogo.ArcChar.get = () => ({ nick: 'VIRUS' });
    assert.equal(recarregado.api.perfilVendaAtual(), 'tiers', 'escolha do VIRUS sobrevive à recarga');
    recarregado.jogo.ArcChar.get = () => ({ nick: 'Caio' });
    assert.equal(recarregado.api.perfilVendaAtual(), 'tradicional', 'escolha do Caio sobrevive separada');
    recarregado.jogo.ArcChar.get = () => { throw new Error('sem leitura'); };
    recarregado.jogo.ARC_PLAZA = { me: () => ({ nick: 'Unm4ker' }) };
    assert.equal(recarregado.api.perfilVendaAtual(), 'tradicional', 'sem escolha salva, nick desconhecido usa o perfil antigo');
});

test('T3 e Evento entram sem favorito abaixo de 80%, após priorizar favoritos e sem alternar em loop', () => {
    function ambiente() {
        const h = bot({ config: { entrarChefes: true, entrarBaixaVida: true, comprarPocoes: false, ovos: false } });
        const fav = h.el('fav'), t3 = h.el('t3'), ev = h.el('ev'); fav.classList.add('on');
        let atual = 'fav';
        const linhas = { fav: [], t3: [], ev: [] };
        function linha(nome, hp, { disabled = false, ignorado = false } = {}) {
            const botao = h.el('join-' + nome, 'Entrar'); botao.disabled = disabled;
            const row = h.el('row-' + nome);
            row.querySelector = sel => sel === '.wb-join' ? botao : sel === '.wb-pct' ? (hp == null ? null : h.el('pct', hp + '%')) :
                sel.includes('.wb-name') || ['.wb-nome', '[data-boss-name]', 'strong'].includes(sel) ? h.el('nome-' + nome, nome) : null;
            botao.closest = () => row;
            if (ignorado) h.storage.set('arcBotChefesIgnorados', JSON.stringify({ ['nome:' + nome.toLowerCase()]: { ate: null } }));
            return row;
        }
        for (const [nome, tab] of [['fav', fav], ['t3', t3], ['ev', ev]]) tab.click = () => {
            atual = nome; fav.classList[nome === 'fav' ? 'add' : 'remove']('on'); h.s.clicks.push('aba-' + nome);
        };
        fav.querySelectorAll = sel => sel === 'button' ? linhas.fav.map(l => l.querySelector('.wb-join')) : [];
        const query = h.document.querySelector, all = h.document.querySelectorAll;
        h.document.querySelector = sel => sel === '.wb-tab-fav' ? fav : sel === '.wb-tab-t3' ? t3 : sel === '.wb-tab-ev' ? ev : query(sel);
        h.document.querySelectorAll = sel => sel === '#wbRows .wb-row.alive' ? linhas[atual] : all(sel);
        return { h, linhas, linha, avanca: () => { h.s.now += 1000; h.api.procurarChefe(); } };
    }
    let a = ambiente();
    a.linhas.fav = [a.linha('Favorito', 50)]; a.avanca();
    assert.ok(a.h.s.clicks.includes('join-Favorito')); assert.ok(!a.h.s.clicks.includes('aba-t3'));

    a = ambiente(); a.linhas.t3 = [a.linha('T3 79', 79)]; a.avanca(); a.avanca();
    assert.ok(a.h.s.clicks.includes('join-T3 79'));
    assert.deepEqual(JSON.parse(a.h.storage.get('arcBotEntradaBaixaVida')), { nome: 'T3 79', hp: 79, estado: 'solicitada', solicitadaEm: a.h.s.now });

    a = ambiente(); a.linhas.t3 = [a.linha('Acima', 80), a.linha('Ignorado', 60, { ignorado: true }), a.linha('Bloqueado', 65, { disabled: true })];
    a.linhas.ev = [a.linha('Evento', 79)]; a.avanca(); a.avanca(); a.avanca();
    assert.ok(a.h.s.clicks.includes('aba-ev')); assert.ok(a.h.s.clicks.includes('join-Evento'));
    assert.ok(!a.h.s.clicks.includes('join-Acima')); assert.ok(!a.h.s.clicks.includes('join-Ignorado')); assert.ok(!a.h.s.clicks.includes('join-Bloqueado'));

    a = ambiente(); a.linhas.t3 = [a.linha('Sem HP', null)]; a.avanca(); a.avanca(); a.avanca();
    assert.ok(a.h.s.clicks.includes('aba-fav')); a.h.s.clicks = []; a.avanca();
    assert.ok(!a.h.s.clicks.includes('aba-t3'), 'aguarda 5 s antes de nova varredura');
    a.h.s.now += 5000; a.avanca(); assert.ok(a.h.s.clicks.includes('aba-t3'));
    a = ambiente(); a.h.api.cfg.entrarBaixaVida = false; a.avanca();
    assert.ok(!a.h.s.clicks.includes('aba-t3'));
});

test('modo Evento entra somente no Evento abaixo de 90%, sem poções, com skills e Automático nativo', () => {
    const runtime = criarRuntime({ storage: { getItem: () => JSON.stringify({ modo: 'evento' }), setItem() {} } });
    const h = bot({ runtime, config: { entrarChefes: true, usarPocoes: true, usarSkills: true, ovos: true, comprarPocoes: true } });
    let interrompido = 0, aguardando = 0;
    runtime.registrar('evento', { acompanhar() {}, podeConsultar: () => true, consultar() {}, navegando: () => false,
        interromper() { interrompido++; }, aguardar() { aguardando++; } });
    const fav = h.el('fav'), ev = h.el('ev'), auto = h.el('auto'); ev.classList.add('on');
    let linhas = [];
    const consulta = h.document.querySelector, todas = h.document.querySelectorAll;
    h.document.querySelector = sel => sel === '.wb-tab-fav' ? fav : sel === '.wb-tab-ev' ? ev : sel === 'button.rcb-auto' ? auto : consulta(sel);
    h.document.querySelectorAll = sel => sel === '#wbRows .wb-row.alive' ? linhas : todas(sel);
    function linha(nome, hp) {
        const botao = h.el('join-' + nome, 'Entrar'), row = h.el('row-' + nome);
        botao.closest = () => row;
        row.querySelector = sel => sel === '.wb-join' ? botao : sel === '.wb-pct' ? h.el('hp', hp + '%') : sel.includes('.wb-name') ? h.el('nome', nome) : null;
        return row;
    }
    linhas = [linha('Evento', 90)];
    assert.equal(runtime.atividadeAtual(), 'evento'); assert.equal(h.api.modoAtual(), 'evento');
    h.api.procurarChefe();
    assert.equal(h.s.clicks.length, 0, '90% não entra e Favorito não tem prioridade: ' + JSON.stringify(h.s.clicks));
    assert.equal(aguardando, 1);
    linhas = [linha('Evento', 89)]; h.s.now += 1000;
    h.api.procurarChefe();
    assert.ok(h.s.clicks.includes('join-Evento')); assert.ok(!h.s.clicks.includes('join-Favorito'));
    assert.equal(interrompido, 1);
    h.s.clicks = []; h.api.usarPocoes(); h.api.usarHabilidades(); runtime.atacar();
    assert.equal(h.s.clicks.filter((n) => ['vida','mana','resistencia'].includes(n)).length, 0, 'poções continuam bloqueadas no Evento');
    assert.ok(h.s.clicks.some((n) => n.startsWith('skill')), 'skills da barra agora também no Evento');
    assert.equal(runtime.manutencao(), false, 'vendas, ovos e manutenção não rodam no Evento');
    h.api.garantirAutomatico(); assert.ok(h.s.clicks.includes('auto'), 'o Automático nativo continua sendo ligado');
});

test('indicador T3/Evento diferencia clique, arena correta, arena errada e timeout', () => {
    function tentativa(nomeArena) {
        const h = bot({ config: { ntfy: 'teste', avisos: true } });
        const botao = h.el('join', 'Entrar'), row = h.el('row');
        botao.closest = () => row;
        row.getAttribute = nome => nome === 'data-boss-id' ? 'cristalith' : null;
        row.querySelector = sel => sel === '.wb-pct' ? h.el('hp', '50%') : sel.includes('.wb-name') ? h.el('nome', 'Cristalith☆') : null;
        const consulta = h.document.querySelector;
        h.document.querySelector = sel => sel === '.rmp-mini' && nomeArena() !== null ? h.el('mini', '19,15\nChefe · ' + nomeArena()) : consulta(sel);
        return { h, entrada: h.api.registrarEntradaBaixaVida(botao) };
    }
    let arena = null;
    let t = tentativa(() => arena);
    assert.equal(t.entrada.estado, 'solicitada'); assert.equal(t.entrada.hp, 50);
    arena = 'Vulkaris'; t.h.s.now += 1000;
    assert.equal(t.h.api.confirmarEntradaBaixaVida().estado, 'solicitada');
    arena = 'Cristalith';
    assert.equal(t.h.api.confirmarEntradaBaixaVida().estado, 'confirmada');
    assert.equal(JSON.parse(t.h.storage.get('arcBotEntradaBaixaVida')).estado, 'confirmada');
    assert.equal(t.h.s.requests.length, 1);

    t = tentativa(() => null); t.h.s.now += 29999;
    assert.equal(t.h.api.confirmarEntradaBaixaVida().estado, 'solicitada');
    t.h.s.now += 1;
    assert.equal(t.h.api.confirmarEntradaBaixaVida().estado, 'nao_confirmada');
    assert.equal(JSON.parse(t.h.storage.get('arcBotEntradaBaixaVida')).estado, 'nao_confirmada');
});

// ===================== 3.43.35: evolução de Tier autônoma =====================
test('evolui sozinho ao atingir o nível máximo do Tier (Menu → Evolução → Evoluir → confirmar)', async () => {
    const evo = { nivel: 100, tier: 1 };
    const h = bot({ evo, config: { evoluirTier: true } });
    h.s.now += 100000;   // relógio depois do primeiro minuto (pode('evoluir-tier', 60000))
    assert.equal(h.api.deveEvoluirTier(), true);
    await h.api.evoluirTierSeNecessario();
    assert.deepEqual(h.s.clicks.filter((n) => n.startsWith('evo-')), ['evo-menu', 'evo-item', 'evo-btn', 'evo-sim']);
    assert.equal(evo.char.level, 1);
    assert.equal(evo.char.evoTier, 2);
    assert.equal(h.s.evoluiu, 1);
    assert.equal(h.api.deveEvoluirTier(), false, 'depois de evoluir, Nv 1 não evolui de novo');
});

test('evolução de Tier cobre T2→T3 e T3→T4 usando o nível máximo do jogo', async () => {
    let evo = { nivel: 200, tier: 2, max: 200 };
    let h = bot({ evo });
    h.s.now += 100000;
    await h.api.evoluirTierSeNecessario();
    assert.equal(evo.char.evoTier, 3); assert.equal(evo.char.level, 1);
    assert.ok(h.s.clicks.includes('evo-sim'));
    evo = { nivel: 400, tier: 3, max: 400 };
    h = bot({ evo });
    h.s.now += 100000;
    await h.api.evoluirTierSeNecessario();
    assert.equal(evo.char.evoTier, 4); assert.equal(evo.char.level, 1);
    assert.ok(h.s.clicks.includes('evo-sim'));
    evo = { nivel: 600, tier: 4, max: 600 };
    h = bot({ evo });
    h.s.now += 100000;
    assert.equal(h.api.deveEvoluirTier(), false, 'T4 é o último Tier');
    await h.api.evoluirTierSeNecessario();
    assert.equal(h.s.clicks.filter((n) => n.startsWith('evo-')).length, 0);
});

test('não evolui antes do nível máximo nem com a função desligada', async () => {
    let evo = { nivel: 99, tier: 1, max: 100 };
    let h = bot({ evo });
    assert.equal(h.api.deveEvoluirTier(), false);
    await h.api.evoluirTierSeNecessario();
    assert.equal(h.s.clicks.length, 0);
    evo = { nivel: 100, tier: 1, max: 100 };
    h = bot({ evo, config: { evoluirTier: false } });
    assert.equal(h.api.deveEvoluirTier(), false);
    await h.api.evoluirTierSeNecessario();
    assert.equal(h.s.clicks.length, 0);
    assert.equal(evo.char.evoTier, 1);
});

test('requisitos pendentes: fecha a janela, registra no log e não confirma', async () => {
    const evo = { nivel: 200, tier: 2, max: 200, pendente: true, rotulo: 'Requisitos pendentes', reqs: 'Nível 200 Concluído Mapas da Caçada 6 / 10 mapas Poder 746 / 3.000' };
    const h = bot({ evo });
    h.s.now += 100000;
    assert.equal(h.api.deveEvoluirTier(), true);
    await h.api.evoluirTierSeNecessario();
    assert.deepEqual(h.s.clicks.filter((n) => n.startsWith('evo-')), ['evo-menu', 'evo-item', 'evo-x']);
    assert.equal(evo.char.evoTier, 2);
    assert.equal(evo.char.level, 200, 'não passa de nível para 1 sem requisitos');
});

test('evolução fica de fora no Evento, Dungeon, Pesca e Mineração', () => {
    for (const modo of ['evento', 'dungeon', 'pesca', 'mineracao', 'pepita', 'sobrevivencia', 'chefesMineracao', 'chefesPesca']) {
        const runtime = criarRuntime({ storage: { getItem: () => JSON.stringify({ modo }), setItem() {} } });
        const h = bot({ runtime, evo: { nivel: 200, tier: 2, max: 200 } });
        assert.equal(h.api.deveEvoluirTier(), false, modo);
    }
    for (const modo of ['upar', 'globais', 'mapa', 'pocoes', 'chefesXP']) {
        const runtime = criarRuntime({ storage: { getItem: () => JSON.stringify({ modo }), setItem() {} } });
        const h = bot({ runtime, evo: { nivel: 200, tier: 2, max: 200 } });
        assert.equal(h.api.deveEvoluirTier(), true, modo);
    }
});

test('3.43.40: fecha a janela do Mercador de Skins (roleta) que aparece por cima do jogo', () => {
    const h = bot();
    const box = h.el('rskBox'), x = h.el('rk-x', '✕');
    let fechou = false;
    box.querySelector = sel => sel === '.rk-x' ? x : null;
    x.click = () => { h.s.clicks.push('rk-x'); fechou = true; };
    const q = h.document.querySelector;
    h.document.querySelector = sel => sel === '#rskBox' ? (fechou ? null : box) : q(sel);
    h.s.now += 1000;
    h.api.fecharPopups();
    assert.ok(h.s.clicks.includes('rk-x'), 'clicou no ✕ da roleta');
    // depois de fechada, não clica de novo
    h.s.now += 600; h.s.clicks = [];
    h.api.fecharPopups();
    assert.ok(!h.s.clicks.includes('rk-x'));
});
