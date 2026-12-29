const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { criarRuntime, selecionarMapa, normalizarConfig, CHAVE } = require('../unificado/runtime.js');
const observador = require('./helpers/observador-harness.cjs');

function ambiente(modo = 'upar') {
    const valores = new Map([[CHAVE, JSON.stringify({ modo })]]);
    const storage = { getItem: k => valores.get(k) || null, setItem: (k, v) => valores.set(k, v) };
    const pendentes = [], intervalos = [], mensagens = [];
    const runtime = criarRuntime({ storage, timer: fn => pendentes.push(fn) });
    let bloqueado = false, now = 20000, hp = 40;
    const cfg = { ligado: true, hp: 70, mp: 50, res: 40, skills: 'Q,E', buffs: 'Z', usarSkills: true, avisos: true, ntfy: 'exemplo' };
    const acoes = { ataque: 0, cura: 0, manutencao: 0, teclas: [] };
    runtime.registrarCore({ cfg, bloqueado: () => bloqueado, captcha: () => false,
        status: m => mensagens.push(m), log: m => mensagens.push(m),
        pausar() { cfg.ligado = false; }, emEncontro: () => false, buildAtiva: () => 1,
        atacar() { acoes.ataque++; }, curar() { acoes.cura++; },
        manutencao() { acoes.manutencao++; return false; },
    });
    const document = {
        querySelector(sel) {
            if (sel === '.rpv-par') return { innerText: 'Nv 70' };
            if (sel === '.rmp-mini') return { innerText: 'Catacumbas de Kazan' };
            if (sel === '.rpv-hp') return { textContent: hp + '/100', firstElementChild: { style: { width: hp + '%' } } };
            return null;
        },
        querySelectorAll: () => [], getElementById: () => null,
        createElement() { throw new Error('Painel antigo não deve ser criado'); },
        dispatchEvent(e) { acoes.teclas.push(e); },
    };
    const window = { document, frames: [], length: 0, localStorage: storage, console: { log() {} } };
    window.top = window.self = window;
    class Clock extends Date { static now() { return now; } }
    const context = { window, document, localStorage: storage, ARCCompletoRuntime: runtime, console: window.console,
        Date: Clock, setInterval: (fn, ms) => intervalos.push({ fn, ms }), setTimeout: () => {},
        getComputedStyle: () => ({ visibility: 'visible' }),
        PointerEvent: class {}, MouseEvent: class {},
        KeyboardEvent: class { constructor(type, options) { Object.assign(this, { type }, options); } },
    };
    window.KeyboardEvent = context.KeyboardEvent;
    return { runtime, cfg, storage, valores, pendentes, context, intervalos, acoes, mensagens, window, document,
        setBusy(v) { bloqueado = v; }, advance(ms) { now += ms; }, setHp(v) { hp = v; } };
}
function carregar(h, arquivo, instrumentar = s => s) {
    vm.runInNewContext(instrumentar(fs.readFileSync(path.join(__dirname, '..', arquivo), 'utf8').replaceAll('\r\n', '\n')), h.context);
}

test('apenas o modo escolhido recebe autorização de agir; pausa bloqueia todos', () => {
    for (const modo of ['upar', 'globais', 'dungeon', 'mapa', 'sobrevivencia']) {
        const h = ambiente(modo);
        for (const candidato of ['upar', 'globais', 'dungeon', 'mapa', 'sobrevivencia']) assert.equal(h.runtime.canAct(candidato), modo === candidato);
        h.setBusy(true); assert.equal(h.runtime.canAct(modo), false);
        h.setBusy(false); h.runtime.pausar();
        for (const candidato of ['upar', 'globais', 'dungeon', 'mapa', 'sobrevivencia']) assert.equal(h.runtime.canAct(candidato), false);
    }
});
test('o ciclo de habilidades de Upar roda a cada 100 ms e fica inativo em Sobrevivência', () => {
    for (const modo of ['upar', 'sobrevivencia']) {
        const h = ambiente(modo);
        carregar(h, 'ARC-Bot-de-Upar.user.js');
        const vigia = h.intervalos.find(i => i.fn.name === 'vigiaRapido');
        assert.equal(vigia.ms, 100);
        vigia.fn();
        h.advance(100);
        vigia.fn();
        assert.equal(h.acoes.ataque, modo === 'upar' ? 2 : 0);
    }
});
test('Upar preserva a aproximação ao chefe no ciclo e no vigia sem suspender habilidades', () => {
    const h=ambiente('mapa');let andando=true,ligado=false,cliques=0;
    h.runtime.perseguicaoChefes={aproximando:()=>andando};
    const query=h.document.querySelector;
    h.document.querySelector=sel=>sel==='.rmp-mini'?{innerText:'Arena de Nerûl'}:sel==='button.rcb-auto'?{
        classList:{contains:()=>ligado},dispatchEvent(){},click(){cliques++;ligado=true;},
    }:query(sel);
    carregar(h,'ARC-Bot-de-Upar.user.js',s=>s.replace('    if (RT) {\n        const motor = {',
        '    globalThis.autoTeste={ligarAuto};\n    if (RT) {\n        const motor = {'));
    h.context.autoTeste.ligarAuto();
    h.intervalos.find(i=>i.fn.name==='vigiaRapido').fn();
    assert.equal(cliques,0);assert.ok(h.acoes.ataque>0);
    andando=false;h.advance(1600);h.context.autoTeste.ligarAuto();
    assert.equal(cliques,1);
});

test('pausa e retomada cancelam a continuação de uma tarefa antiga', async () => {
    const h = ambiente();
    const espera = h.runtime.esperar(500, 'upar');
    h.runtime.pausar(); h.cfg.ligado = true; h.runtime.sync();
    h.pendentes.shift()();
    await assert.rejects(espera, { name: 'ArcPausa' });
});
test('troca de modo exige sair do encontro e aceita somente dungeons mapeadas', () => {
    const h = ambiente('dungeon'); let dentro = true;
    h.runtime.registrar('dungeon', { dungeons: [{ id: 'fornalha' }], emEncontro: () => dentro });
    assert.throws(() => h.runtime.salvar({ modo: 'dungeon', dungeon: 'tumba' }), /mapeada/);
    assert.throws(() => h.runtime.salvar({ modo: 'upar' }), /Saia da luta/);
    dentro = false; h.runtime.salvar({ modo: 'upar' });
    assert.equal(h.cfg.ligado, false);
    assert.equal(JSON.parse(h.storage.getItem(CHAVE)).modo, 'upar');
    assert.equal(h.runtime.config.modo, 'dungeon', 'motor anterior só é substituído no reload');
});
test('seleção de chefe respeita nível, anteriores, mapa fixo e extremos', () => {
    const mapas = [['a', 'A', 1], ['b', 'B', 20], ['c', 'C', 50], ['d', 'D', 80]];
    assert.equal(selecionarMapa(mapas, 70, { anteriores: 0 })[0], 'c');
    assert.equal(selecionarMapa(mapas, 70, { anteriores: 1 })[0], 'b');
    assert.equal(selecionarMapa(mapas, 70, { anteriores: 99 })[0], 'a');
    assert.equal(selecionarMapa(mapas, 70, { mapa: 'b' })[0], 'b');
    assert.equal(selecionarMapa(mapas, 70, { mapa: 'd' }), null);
    assert.equal(selecionarMapa(mapas, 0, { anteriores: 0 }), null);
});
test('configuração antiga mantém campo automático e não reutiliza o mapa do chefe',()=>{
    const cfg=normalizarConfig({mapa:'portal49'});
    assert.deepEqual(cfg.campos,{upar:{modo:'automatico',mapa:''},chefesXP:{modo:'automatico',mapa:''}});
    const salvos=normalizarConfig({campos:{upar:{modo:'fixo',mapa:'portal34'},chefesXP:{modo:'automatico',mapa:'portal35'}}});
    assert.equal(salvos.campos.upar.mapa,'portal73');assert.equal(salvos.campos.chefesXP.modo,'automatico');
});
test('upar não cria painel antigo e usa o combate compartilhado sem distribuir pontos', async () => {
    const h = ambiente('upar');
    carregar(h, 'ARC-Bot-de-Upar.user.js', s => s.replace('    if (RT) {\n        const motor = {', `
      globalThis.upTeste = { tarefas, usarHabilidades };
      distribuirAtributos = async () => { throw new Error('atributos'); };
      distribuirHabilidades = async () => { throw new Error('habilidades'); };
      equiparMelhores = async () => { throw new Error('equipar'); };
      arrumarBarra = async () => { throw new Error('barra'); };
      entregarMissoes = async () => false;
      cuidarDoSpot = async () => globalThis.spotTestado = true;
      if (RT) { const motor = {`));
    assert.deepEqual(Object.keys(h.runtime.motores), ['chefesXP', 'evento', 'upar', 'mapa', 'pocoes']);
    await h.context.upTeste.tarefas();
    assert.equal(h.context.spotTestado, true);
    h.context.upTeste.usarHabilidades(); assert.equal(h.acoes.ataque, 1);
    h.cfg.ligado = false; h.runtime.sync(); h.context.upTeste.usarHabilidades();
    assert.equal(h.acoes.ataque, 1);
});
test('tarefas de Upar continuam cuidando da Caçada acima de 80 mil presas', async () => {
    const h = ambiente('upar');
    h.window.ArcChar = { presaHuntToday: () => 120000 };
    h.context.root = h.window;
    h.advance(61000);
    carregar(h, 'ARC-Bot-de-Upar.user.js', s => s.replace('    if (RT) {\n        const motor = {', `
      globalThis.upTeste = { tarefas };
      distribuirHabilidades = async () => false;
      entregarMissoes = async () => false;
      cuidarDaCacada = async () => { globalThis.cacadaRetomada = true; return true; };
      cuidarDoSpot = async () => {};
      if (RT) { const motor = {`));
    await h.context.upTeste.tarefas();
    assert.equal(h.context.cacadaRetomada, true);
});
test('farm de poções usa tarefa temporária, spot salvo e retoma a atividade em 500 de cada tipo', async () => {
    const h = ambiente('upar'), quantidades = [10, 20, 30];
    h.cfg.farmarPocoes = true; h.cfg.farmPocoesMapa = 'portal71'; h.cfg.farmPocoesSpot = null;
    h.runtime.iniciarFarmPocoes();
    let mapa = 'Catacumbas de Kazan';
    const baseQuery = h.document.querySelector;
    h.document.querySelector = sel => {
        if (sel === '.rmp-mini') return { innerText: mapa };
        const i = ['.rcb-pot.rcb-hp', '.rcb-pot.rcb-mp', '.rcb-pot.rcb-stp'].indexOf(sel);
        if (i >= 0) return { innerText: String(quantidades[i]), classList: { contains: () => false } };
        return baseQuery(sel);
    };
    carregar(h, 'ARC-Bot-de-Upar.user.js', s => s.replace('    if (RT) {\n        const motor = {', `
      globalThis.upTeste = { tarefasPocoes };
      irParaMapa = async m => { globalThis.mapaFarm = m[0]; };
      irAteCoordenada = async (x, y) => { globalThis.coordFarm = [x, y]; };
      cuidarDoSpot = async () => { globalThis.spotFarm = true; };
      if (RT) { const motor = {`));
    await h.context.upTeste.tarefasPocoes();
    assert.equal(h.context.mapaFarm, 'portal71');
    mapa = 'Clareira do Alvorecer';
    await h.context.upTeste.tarefasPocoes();
    assert.equal(h.context.spotFarm, true);
    h.cfg.farmPocoesSpot = { mapa: 'portal71', x: 120, y: 131 };
    mapa = '82,175Clareira do Alvorecer';
    await h.context.upTeste.tarefasPocoes();
    assert.deepEqual(Array.from(h.context.coordFarm), [120, 131]);
    mapa = '120,131Clareira do Alvorecer';
    await h.context.upTeste.tarefasPocoes();
    assert.ok(h.mensagens.some(m => /spot salvo 120,131/.test(m)));
    quantidades.fill(500);
    await h.context.upTeste.tarefasPocoes();
    assert.equal(h.cfg.ligado, true);
    assert.equal(h.runtime.farmPocoesAtiva(), false);
    assert.equal(h.runtime.atividadeAtual(), 'upar');
    assert.ok(h.mensagens.some(m => /500 de vida, mana e resistência/.test(m)));
});

test('farm forçado sobe para o mapa do nível quando o personagem passa da faixa', async () => {
    const h = ambiente('upar'), quantidades = [10, 20, 30];
    h.cfg.farmarPocoes = true; h.cfg.farmPocoesMapa = 'portal71'; h.cfg.farmPocoesSpot = null;
    assert.equal(h.runtime.iniciarFarmPocoes({ forcado: true, mapa: 'portal71', nome: 'Clareira do Alvorecer', alvo: 250 }), true);
    const mapa = 'Clareira do Alvorecer';
    const baseQuery = h.document.querySelector;
    h.document.querySelector = sel => {
        if (sel === '.rmp-mini') return { innerText: mapa };
        const i = ['.rcb-pot.rcb-hp', '.rcb-pot.rcb-mp', '.rcb-pot.rcb-stp'].indexOf(sel);
        if (i >= 0) return { innerText: String(quantidades[i]), classList: { contains: () => false } };
        return baseQuery(sel);
    };
    carregar(h, 'ARC-Bot-de-Upar.user.js', s => s.replace('    if (RT) {\n        const motor = {', `
      globalThis.upTeste = { tarefasPocoes };
      irParaMapa = async m => { globalThis.mapaFarm = m[0]; };
      if (RT) { const motor = {`));
    // ambiente() devolve "Nv 70" em .rpv-par: o mapa do nível é portal73 (Catacumbas de Kazan, 51–80).
    await h.context.upTeste.tarefasPocoes();
    assert.deepEqual(h.runtime.farmPocoesForcado(), { mapa: 'portal73', nome: 'Catacumbas de Kazan', alvo: 250 });
    assert.equal(h.context.mapaFarm, 'portal73');
    assert.ok(h.mensagens.some(m => /mapa do farm atualizado para Catacumbas de Kazan/.test(m)));
});

test('farm forçado só sobe para mapa liberado (pula mapa bloqueado sem chefe)', async () => {
    const h = ambiente('upar'), quantidades = [10, 20, 30];
    h.cfg.farmarPocoes = true; h.cfg.farmPocoesMapa = 'portal71'; h.cfg.farmPocoesSpot = null;
    h.window.arcTpEstado = id => id === 'portal73' ? { ok: false, rot: 'Nível 71' } : { ok: true };
    assert.equal(h.runtime.iniciarFarmPocoes({ forcado: true, mapa: 'portal71', nome: 'Clareira do Alvorecer', alvo: 250 }), true);
    const baseQuery = h.document.querySelector;
    h.document.querySelector = sel => {
        if (sel === '.rmp-mini') return { innerText: 'Catacumbas de Kazan' };
        const i = ['.rcb-pot.rcb-hp', '.rcb-pot.rcb-mp', '.rcb-pot.rcb-stp'].indexOf(sel);
        if (i >= 0) return { innerText: String(quantidades[i]), classList: { contains: () => false } };
        return baseQuery(sel);
    };
    carregar(h, 'ARC-Bot-de-Upar.user.js', s => s.replace('    if (RT) {\n        const motor = {', `
      globalThis.upTeste = { tarefasPocoes };
      irParaMapa = async m => { globalThis.mapaFarm = m[0]; };
      if (RT) { const motor = {`));
    h.advance(2000000);
    await h.context.upTeste.tarefasPocoes();
    assert.equal(h.runtime.farmPocoesForcado().mapa, 'portal72', 'desce para o mapa liberado mais alto');
    assert.equal(h.context.mapaFarm, 'portal72');
});

test('farm forçado derrota o chefe de progressão que trava o mapa do nível e depois sobe', async () => {
    const h = ambiente('upar'), quantidades = [10, 20, 30];
    let livro = false;
    h.cfg.farmarPocoes = true; h.cfg.farmPocoesMapa = 'portal71'; h.cfg.farmPocoesSpot = null;
    h.window.arcTpEstado = id => id === 'portal73' && !livro ? { ok: false, rot: 'Chefe: Skarwing' } : { ok: true };
    h.window.TELEPORT_MAPS = [{ key: 'portal72', boss: 'areia' }];
    h.window.MAP_BOSS_DEFS = { areia: {} };
    h.window.ArcChar = { bossCleared: id => id === 'map_areia' && livro };
    assert.equal(h.runtime.iniciarFarmPocoes({ forcado: true, mapa: 'portal71', nome: 'Clareira do Alvorecer', alvo: 250 }), true);
    const baseQuery = h.document.querySelector;
    h.document.querySelector = sel => {
        if (sel === '.rmp-mini') return { innerText: 'Catacumbas de Kazan' };
        const i = ['.rcb-pot.rcb-hp', '.rcb-pot.rcb-mp', '.rcb-pot.rcb-stp'].indexOf(sel);
        if (i >= 0) return { innerText: String(quantidades[i]), classList: { contains: () => false } };
        return baseQuery(sel);
    };
    carregar(h, 'ARC-Bot-de-Upar.user.js', s => s.replace('    if (RT) {\n        const motor = {', `
      globalThis.upTeste = { tarefasPocoes };
      irParaMapa = async m => { globalThis.mapaFarm = m[0]; };
      enfrentarChefe = async m => { globalThis.chefeFarm = m[0]; };
      cuidarDoSpot = async () => {};
      if (RT) { const motor = {`));
    h.advance(2000000);
    await h.context.upTeste.tarefasPocoes();
    assert.equal(h.context.chefeFarm, 'portal72', 'enfrenta o chefe do mapa anterior');
    assert.equal(h.runtime.farmPocoesForcado().mapa, 'portal71', 'só sobe depois de liberar o mapa');
    livro = true;
    await h.context.upTeste.tarefasPocoes();
    assert.equal(h.runtime.farmPocoesForcado().mapa, 'portal73', 'com o chefe derrotado, sobe para o mapa do nível');
});

test('conquistas: Upar e Chefes + Upar resgatam no início e a cada 30 min; Evento não', async () => {
    for (const modo of ['upar', 'chefesXP', 'evento']) {
        const h = ambiente(modo);
        let aberturas = 0;
        h.window.ARC_CONQ = { abrir() { aberturas++; }, fechar() {} };
        h.runtime.esperar = async () => {};
        carregar(h, 'ARC-Bot-de-Upar.user.js', s => s
          .replace('    if (RT) {\n        const motor = {', `
          globalThis.upTeste = { tarefasIntegradas };
          distribuirHabilidades = async () => false;
          rotinaCampo = async () => false;
          cuidarDoSpot = async () => {};
          if (RT) { const motor = {`));
        h.runtime.motores.chefesXP.permitido = () => true;
        h.advance(2000000);
        await h.context.upTeste.tarefasIntegradas();
        assert.equal(aberturas, modo === 'evento' ? 0 : 1, modo + ': primeira verificação');
        h.advance(60000);
        await h.context.upTeste.tarefasIntegradas();
        assert.equal(aberturas, modo === 'evento' ? 0 : 1, modo + ': não repete antes de 30 min');
        h.advance(30 * 60000);
        await h.context.upTeste.tarefasIntegradas();
        assert.equal(aberturas, modo === 'evento' ? 0 : 2, modo + ': repete depois de 30 min');
    }
});

test('conquistas também rodam durante o farm de poções do Upar e do Chefes + Upar', async () => {
    for (const modo of ['upar', 'chefesXP']) {
        const h = ambiente(modo);
        let aberturas = 0;
        h.cfg.farmarPocoes = true; h.cfg.farmPocoesMapa = 'portal71'; h.cfg.farmPocoesSpot = null;
        h.window.ARC_CONQ = { abrir() { aberturas++; }, fechar() {} };
        h.runtime.esperar = async () => {};
        assert.equal(h.runtime.iniciarFarmPocoes({ forcado: true, mapa: 'portal71', nome: 'Clareira do Alvorecer', alvo: 250 }), true, modo);
        const baseQuery = h.document.querySelector;
        h.document.querySelector = sel => {
            if (sel === '.rmp-mini') return { innerText: 'Clareira do Alvorecer' };
            const i = ['.rcb-pot.rcb-hp', '.rcb-pot.rcb-mp', '.rcb-pot.rcb-stp'].indexOf(sel);
            if (i >= 0) return { innerText: '10', classList: { contains: () => false } };
            return baseQuery(sel);
        };
        carregar(h, 'ARC-Bot-de-Upar.user.js', s => s
          .replace('    if (RT) {\n        const motor = {', `
          globalThis.upTeste = { tarefasIntegradas };
          rotinaCampo = async () => false;
          cuidarDoSpot = async () => {};
          if (RT) { const motor = {`));
        h.runtime.motores.chefesXP.permitido = () => true;
        h.advance(2000000);
        await h.context.upTeste.tarefasIntegradas();
        assert.equal(aberturas, 1, modo + ': farm de poções verifica conquistas');
    }
});

test('3.43.20: na Praça o Automático fica desligado (sem bater nos bonecos de treino)', () => {
    const h = ambiente('upar');
    let ligado = true, cliques = 0;
    const auto = { classList: { contains: () => ligado }, click() { cliques++; ligado = !ligado; } };
    const baseQS = h.document.querySelector;
    let mapa = '69,59Praça';
    h.document.querySelector = sel => sel === '.rmp-mini' ? { innerText: mapa } : sel === 'button.rcb-auto' ? auto : baseQS(sel);
    h.context.VTAHK = { clique(el) { el.click(); } };
    carregar(h, 'ARC-Bot-de-Upar.user.js');
    const vigia = h.intervalos.find(i => i.fn.name === 'vigiaRapido');
    vigia.fn();
    assert.equal(ligado, false, 'desliga o Automático na cidade');
    cliques = 0; h.advance(2000); vigia.fn();
    assert.equal(ligado, false, 'não religa na cidade');
    assert.equal(cliques, 0);
    mapa = '23,64Ermo Rachado';
    h.advance(2000); vigia.fn();
    assert.equal(ligado, true, 'no campo religa o Automático');
});

test('3.43.20: "Você está aqui" no mapa conta como já chegado', () => {
    const upar = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-de-Upar.user.js'), 'utf8');
    assert.match(upar, /if \(\/Você está aqui\/i\.test\(motivo\)\) return 'ok';/);
    assert.match(upar, /const naCidade = \(\) => \/\^Praça\/i\.test\(mapaAtual\(\)\);/);
});

test('3.43.21: ficha do mapa aberta não engole o clique no destino', async () => {
    const h = ambiente('upar');
    carregar(h, 'ARC-Bot-de-Upar.user.js', s => s.replace('    if (RT) {\n        const motor = {', `
      globalThis.upTeste = { selecionarNaLista };
      if (RT) { const motor = {`));
    let fichaAberta = true, escolhido = null;
    const r = () => ({ width: 100, height: 80 });
    const fichaX = { id: 'amf-x', getBoundingClientRect: () => fichaAberta ? r() : { width: 0, height: 0 } };
    const baseQS = h.document.querySelector;
    h.document.querySelector = sel => sel === '.amf-x' ? fichaX : baseQS(sel);
    const li = { id: 'portal32', getBoundingClientRect: r };
    const tela = { querySelector: sel => sel.includes('portal32') ? li : null, querySelectorAll: () => [] };
    const eventos = [];
    const clicar = el => {
        if (el === fichaX) { eventos.push('fecha-ficha'); fichaAberta = false; }
        else if (el === li) { eventos.push(fichaAberta ? 'li-bloqueado' : 'seleciona'); if (!fichaAberta) escolhido = 'portal32'; }
    };
    const espera = async () => {};
    await h.context.upTeste.selecionarNaLista(tela, 'portal32', 'Dunas Silentes', { clicar, espera });
    assert.equal(escolhido, 'portal32', 'seleciona o mapa depois de fechar a ficha');
    assert.deepEqual(eventos, ['fecha-ficha', 'seleciona']);
    eventos.length = 0; escolhido = null;
    await h.context.upTeste.selecionarNaLista(tela, 'portal32', 'Dunas Silentes', { clicar, espera });
    assert.deepEqual(eventos, ['seleciona'], 'sem ficha aberta, clica direto no mapa');
    assert.equal(escolhido, 'portal32');
});

test('janelas esquecidas abertas (Mapa do Mundo, Ranking, menu) são fechadas no ciclo do Upar', async () => {
    const h = ambiente('upar'), cliques = [];
    h.context.VTAHK = { clique(el) { cliques.push(el.id); if (el.onclick) el.onclick(); } };
    const vis = () => ({ width: 100, height: 100 });
    const mundo = { id: 'amuTela', getBoundingClientRect: vis, querySelector: () => null };
    const xMundo = { id: 'amut-x', getBoundingClientRect: vis };
    const xRank = { id: 'rrk-x', getBoundingClientRect: vis };
    const menu = { id: 'menu' };
    let atual = { mundo: true, ranking: false, menu: false };
    h.document.getElementById = id => id === 'amuTela' && atual.mundo ? mundo : id === 'rrkOverlay' && atual.ranking ? { hidden: false, querySelector: s => s === '.rrk-x' ? xRank : null } : null;
    const baseQS = h.document.querySelector;
    h.document.querySelector = sel => sel === '.amut-x' && atual.mundo ? xMundo : sel === 'button.rtp-menu.is-on' && atual.menu ? menu : baseQS(sel);
    carregar(h, 'ARC-Bot-de-Upar.user.js', s => s.replace('    if (RT) {\n        const motor = {', `
      globalThis.upTeste = { fecharJanelasPresas };
      if (RT) { const motor = {`));
    assert.equal(h.context.upTeste.fecharJanelasPresas(), true);
    assert.deepEqual(cliques, ['amut-x'], 'fecha o Mapa do Mundo');
    atual = { mundo: false, ranking: true, menu: false };
    assert.equal(h.context.upTeste.fecharJanelasPresas(), true);
    assert.deepEqual(cliques, ['amut-x', 'rrk-x'], 'fecha o Ranking');
    atual = { mundo: false, ranking: false, menu: true };
    assert.equal(h.context.upTeste.fecharJanelasPresas(), true);
    assert.deepEqual(cliques, ['amut-x', 'rrk-x', 'menu'], 'fecha o menu Esc');
    atual = { mundo: false, ranking: false, menu: false };
    assert.equal(h.context.upTeste.fecharJanelasPresas(), false, 'nada aberto: não clica');
});

test('chefes de mapa repetem o alvo e não ficam presos no limite antigo de três entradas', async () => {
    const h = ambiente('mapa');
    carregar(h, 'ARC-Bot-de-Upar.user.js', s => s.replace('    if (RT) {\n        const motor = {', `
      globalThis.upTeste = { tarefasMapa, enfrentarChefe };
      abrirMundo = async () => ({}); selecionarNaLista = async () => {};
      confirmarDialogo = () => {}; globalThis.alvos = [];
      if (RT) { const motor = {`));
    const baseQuery = h.document.querySelector;
    let entradas = 0;
    h.document.querySelector = sel => sel === '.amf-ir.amf-enf' ? {
        getBoundingClientRect: () => ({width: 80, height: 32}),
        classList: { contains: () => false }, dispatchEvent() {}, click() { entradas++; },
    } : baseQuery(sel);
    // Resolve as esperas controladas sem depender do relógio real.
    h.runtime.esperar = async () => {};
    const m = h.runtime.motores.mapa.mapas.find(m => m[0] === 'portal35');
    for (let i = 0; i < 5; i++) assert.equal(await h.context.upTeste.enfrentarChefe(m), true);
    assert.equal(entradas, 5);
});
test('chefe de mapa morto guarda a posição, vai até o baú e retoma a coleta ao chegar', () => {
    const h = ambiente('mapa');
    let estado = { x: 100, y: 120, hp: 50 }, arena = false, auto = true;
    const heroi = { x: 10, y: 10, stats: { dead: false } }, moves = [], autos = [];
    const W = {
        VT_MAPA: { ks: 1.3 },
        VT_CHEFE: { estado: () => estado, mpChefe: () => estado ? { x: estado.x, y: estado.y, stats: { hp: estado.hp } } : null, heroi: () => heroi },
        VT_MP: { _dbg: () => ({ auto }), auto(v) { auto = v; autos.push(v); }, vaiPara(x, y) { moves.push([x, y]); } },
    };
    h.context.unsafeWindow = { ARC_VTCACA: { palcoWin: () => W } };
    h.context.VTAHK = { auto(V, on) { auto = !!on; autos.push(!!on); }, cliqueMundo(win, x, y) { moves.push([x, y]); return Promise.resolve(true); } };
    const baseQuery = h.document.querySelector;
    h.document.querySelector = sel => {
        if (sel === 'iframe') return { contentWindow: W };
        if (sel === '.rmp-mini') return { innerText: arena ? '—Chefe — Nerûl' : 'Espinhal Seco' };
        return baseQuery(sel);
    };
    carregar(h, 'ARC-Bot-de-Upar.user.js', s => s.replace('    if (RT) {\n        const motor = {', `
      globalThis.upTeste = { cuidarBauChefeMapa };
      if (RT) { const motor = {`));
    assert.equal(h.context.upTeste.cuidarBauChefeMapa(), false, 'chefe vivo apenas registra a posição');
    estado = null; arena = true;
    assert.equal(h.context.upTeste.cuidarBauChefeMapa(), true);
    assert.deepEqual(moves, [[130, 156]]);
    assert.equal(auto, false);
    heroi.x = 100; heroi.y = 120;
    assert.equal(h.context.upTeste.cuidarBauChefeMapa(), true);
    assert.equal(auto, true, 'ao chegar no ponto, religa a coleta automática');
    arena = false;
    assert.equal(h.context.upTeste.cuidarBauChefeMapa(), false, 'ao sair do painel, libera a próxima entrada');
});

test('vitória de chefe de mapa registra o dia sem enviar ntfy', () => {
    const h = ambiente('mapa'), mensagensChat = [];
    h.document.querySelectorAll = sel => sel === '.fc-msg.sys' ? mensagensChat : [];
    carregar(h, 'ARC-Bot-de-Upar.user.js', s => s.replace('    if (RT) {\n        const motor = {', `
      globalThis.upTeste = { lerChat }; globalThis.avisosMapa = [];
      avisar = (...args) => globalThis.avisosMapa.push(args);
      if (RT) { const motor = {`));
    mensagensChat.push({ textContent: 'Nerûl derrotado! Pegue o baú' });
    h.context.upTeste.lerChat();
    assert.equal(h.runtime.chefesMapaHoje(), 1);
    assert.equal(h.context.avisosMapa.length, 0);
});

test('dungeon expõe Fornalha, Galeria e Tumba, reaproveita atalhos e respeita de 0,7s a 1,2s entre poções', () => {
    const h = ambiente('globais');
    carregar(h, 'ARC-Bot-de-Dungeons.user.js', s => s.replace('  if (RT) {\n    RT.registrar', '  globalThis.dgTeste = { cuidaVida, cfg };\n  if (RT) {\n    RT.registrar'));
    assert.equal(h.runtime.motores.dungeon.dungeons.map(d => d.id).join(','), 'fornalha,galeria,tumba');
    assert.equal(h.context.dgTeste.cfg.skillsChefe, 'Q,E');
    h.cfg.skills = '4,5'; assert.equal(h.context.dgTeste.cfg.skillsChefe, '4,5');
    // A API de cura também é usada pelo vigia enquanto a navegação está ocupada.
    h.runtime.config.modo = 'dungeon';
    const C = { d: { hp: 40, morto: false } }, estado = {};
    h.context.dgTeste.cuidaVida(C, false, estado);
    h.advance(699); h.context.dgTeste.cuidaVida(C, false, estado);
    assert.equal(h.acoes.teclas.filter(e => e.type === 'keydown').length, 1);
    h.advance(501); h.setBusy(true); h.context.dgTeste.cuidaVida(C, false, estado);
    assert.equal(h.acoes.teclas.filter(e => e.type === 'keydown').length, 2);
    const consulta = h.document.querySelector;
    h.document.querySelector = sel => sel === '.rcb-pot.rcb-hp' ? { disabled: false, classList: { contains: c => c === 'rcb-recarga' } } : consulta(sel);
    h.advance(1200); h.context.dgTeste.cuidaVida(C, false, estado);
    assert.equal(h.acoes.teclas.filter(e => e.type === 'keydown').length, 2, 'recarga impede a poção');
    h.document.querySelector = consulta;
    C.d.morto = true; h.advance(1200); h.context.dgTeste.cuidaVida(C, false, estado);
    assert.equal(h.acoes.teclas.filter(e => e.type === 'keydown').length, 2, 'não cura morto');
    C.d.morto = false;
    h.runtime.pausar(); h.advance(1200); h.context.dgTeste.cuidaVida(C, false, estado);
    assert.equal(h.acoes.teclas.filter(e => e.type === 'keydown').length, 2);
});
test('OCR unificado inicia sem recarregar nem alterar preferências do bot', () => {
    const runtime = { config: { modo: 'upar' }, emEncontro: () => false, core: { cfg: {} } };
    const h = observador({ registro: false, runtime });
    h.storage.set('arcBotCfg', JSON.stringify({ ligado: true, ovos: false, cacada: false, skills: 'Q,E' }));
    h.button('Iniciar automático').click();
    assert.equal(h.hooks.getRun().atividade, 'upar');
    assert.equal(runtime.core.cfg.ovos, false);
    assert.equal(runtime.core.cfg.cacada, false);
    assert.equal(runtime.core.cfg.skills, 'Q,E');
    assert.equal(h.hooks.getRun().configuracao.ovos, false);
    assert.equal(h.hooks.getRun().configuracao.cacada, false);
});

function dungeonSimulada() {
    const h = ambiente('globais');
    carregar(h, 'ARC-Bot-de-Dungeons.user.js', s => s.replace('  if (RT) {\n    RT.registrar',
        '  globalThis.dg = { novaDg, passoDg };\n  if (RT) {\n    RT.registrar'));
    h.runtime.config.modo = 'dungeon';
    const heroi = { x: 40, y: 40, hp: 100 };
    const alvo = { x: 248, y: 40, id: 'a', t: 'bau' };
    const inimigos = [];
    const botao = { textContent: 'Destravar', cliques: 0, click() { this.cliques++; } };
    h.document.querySelectorAll = sel => sel === '.vt-chefe-hud button' ? [botao] : [];
    h.window.length = 1;
    h.window.frames[0] = {
        document: { dispatchEvent() {} }, frameElement: { offsetParent: {} },
        VT_MAPA: { nome: 'Teste', dungeon: true, ks: 1, w: 400, h: 240, blocks: [], armadilhas: [] },
        VT_MP: { _dbg: () => heroi, _arm: () => [alvo], _inim: () => inimigos, auto(v) { heroi.auto = v; } },
    };
    h.context.dg.novaDg();
    const passo = ms => { h.advance(ms); h.context.dg.passoDg(); };
    passo(0);
    return { h, passo, heroi, alvo, botao, inimigos };
}

test('Dungeon reenvia setas na mesma rota e recalcular não adia Destravar', () => {
    const { h, passo, botao } = dungeonSimulada();
    passo(1199);
    assert.deepEqual(h.acoes.teclas.map(e => e.type), ['keydown']);
    passo(1);
    assert.deepEqual(h.acoes.teclas.map(e => e.type), ['keydown', 'keyup', 'keydown']);
    for (let n = 0; n < 6; n++) passo(1200);
    assert.equal(botao.cliques, 0);
    passo(600);
    assert.equal(botao.cliques, 1);
    passo(80); passo(10000);
    assert.equal(botao.cliques, 1);
});

test('Dungeon zera a espera com movimento, combate e pausa e não destrava perto do baú', () => {
    const { h, passo, heroi, alvo, botao, inimigos } = dungeonSimulada();
    passo(8000); heroi.x += 10; passo(2000);
    inimigos.push({ x: 65, y: 40 }); passo(8000); passo(12000);
    inimigos.pop(); passo(1300);
    h.runtime.pausar(); h.advance(15000); h.cfg.ligado = true; h.runtime.sync(); passo(0);
    passo(8000); heroi.x = alvo.x; passo(1200);
    assert.equal(botao.cliques, 0);
});

test('Chefes + Upar sai da cidade, evita mapa bloqueado e cancela navegação pendente', async () => {
    const h = ambiente('chefesXP'), cliques = [];
    const botao = nome => ({ dispatchEvent() {}, click() { cliques.push(nome); }, innerText: nome, classList: { contains: () => false } });
    h.window.arcTpEstado = id => ({ ok: id !== 'portal35' });
    h.document.querySelector = sel => sel === '.rpv-par' ? {innerText:'Nv 70'} :
        sel === '.rmp-mini' ? {innerText:'Praça'} : sel.includes('Mapa (M)') ? botao('M') : null;
    h.document.querySelectorAll = sel => sel === '.rmp-at' ? [botao('Mundo')] : sel === '.amf-ir' ? [botao('Ir')] : [];
    h.document.getElementById = id => id === 'amuTela' ? {
        getBoundingClientRect: () => ({width: 80, height: 80}),
        querySelector: s => s.includes('portal34') ? botao('Catacumbas') : null, querySelectorAll: () => [],
    } : null;
    carregar(h, 'ARC-Bot-de-Upar.user.js');
    const motor = h.runtime.motores.chefesXP;
    const avancar = async () => { h.pendentes.shift()(); await new Promise(resolve => setImmediate(resolve)); };
    let viagem = motor.aguardar(() => true);
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(cliques, ['M']);
    motor.interromper(); await motor.aguardar(() => true); await avancar(); await viagem;
    assert.deepEqual(cliques, ['M']);
    h.advance(22000);
    viagem = motor.aguardar(() => true);
    await new Promise(resolve => setImmediate(resolve));
    await avancar(); await avancar(); await avancar();
    assert.deepEqual(cliques.slice(1), ['M','Mundo','Catacumbas','Ir']);
    h.runtime.pausar(); await avancar(); await viagem;
    assert.equal(motor.navegando(), false);
    assert.equal(h.acoes.ataque, 0);
});

test('Chefes + Upar usa o motor atual de Upar, mantém o campo e religa o Automático', async () => {
    const h = ambiente('chefesXP'), consulta = h.document.querySelector;
    let ligado = false, cliques = 0;
    const auto = { classList: { contains: () => ligado }, dispatchEvent() {}, click() { ligado = !ligado; cliques++; } };
    h.document.querySelector = s => s === 'button.rcb-auto' ? auto : s === '.rmp-mini' ? {innerText:'40,40 Espinhal Seco'} : consulta(s);
    const M = {titulo:'Espinhal Seco',spawn:[0,0],mobs:[['a',1040,1040],['b',1050,1040]]};
    h.document.querySelectorAll = s => s === 'iframe' ? [{contentWindow:{VT_MAPA:M}}] : [];
    carregar(h, 'ARC-Bot-de-Upar.user.js');
    const motor = h.runtime.motores.chefesXP;
    await motor.aguardar(() => true);
    assert.equal(ligado, true);
    assert.match(h.mensagens.at(-1), /caçando em Espinhal Seco/);
    h.advance(5000); await motor.aguardar(() => true);
    assert.equal(cliques, 1);
    ligado = false; await motor.aguardar(() => false); assert.equal(cliques, 1);
    await motor.aguardar(() => true); assert.equal(cliques, 2);
    assert.equal(h.runtime.canAct('upar'), false);
    assert.ok(h.acoes.manutencao > 0);
    h.runtime.pausar(); assert.equal(ligado, false);
});

for(const modo of ['upar','chefesXP'])test(modo+': campo fixo próprio é retomado após voltar à cidade',async()=>{
    const h=ambiente(modo),consulta=h.document.querySelector,destinos=[];
    let nome='Praça',nv=70;
    h.runtime.config.grupo=false;h.runtime.config.combateCampo=false;
    h.runtime.config.campos={upar:{modo:'fixo',mapa:'portal34'},chefesXP:{modo:'fixo',mapa:'portal33'}};
    h.document.querySelector=s=>s==='.rmp-mini'?{innerText:nome}:s==='.rpv-par'?{innerText:'Nv '+nv}:consulta(s);
    h.context.destinos=destinos;
    carregar(h,'ARC-Bot-de-Upar.user.js',s=>s.replace('    if (RT) {\n        const motor = {',`
        irParaMapa=async m=>{globalThis.destinos.push(m[0]);return 'ok';};
        entregarMissoes=async()=>false;cuidarDoSpot=async()=>false;
        globalThis.upCampoTeste={tarefas};
        if (RT) { const motor = {`));
    const passo=()=>modo==='chefesXP'?h.runtime.motores.chefesXP.aguardar(()=>true):h.context.upCampoTeste.tarefas();
    await passo();const esperado=modo==='upar'?'portal34':'portal33';assert.deepEqual(destinos,[esperado]);
    nome=modo==='upar'?'Areia Esquecida':'Catacumbas de Kazan';nv=80;h.advance(22000);await passo();
    assert.deepEqual(destinos,[esperado],'subir de nível não altera o destino fixo');
    if(modo==='chefesXP')h.runtime.motores.chefesXP.interromper();
    nome='Praça';h.advance(22000);await passo();assert.deepEqual(destinos,[esperado,esperado]);
});

test('modo misto mantém a coleta do baú de um chefe de progressão antes de retomar favoritos',async()=>{
    const h=ambiente('chefesXP'),consulta=h.document.querySelector,movimentos=[];
    let mapa='Chefe · Guardião',auto=false;
    const heroi={x:0,y:0,stats:{dead:false}};
    const W={VT_CHEFE:{estado:()=>({x:100,y:100,hp:0}),heroi:()=>heroi},VT_MP:{_dbg:()=>({auto}),auto(v){auto=v;},vaiPara(x,y){movimentos.push([x,y]);}}};
    h.document.querySelector=s=>s==='.rmp-mini'?{innerText:mapa}:s==='iframe'?{contentWindow:W}:consulta(s);
    h.context.VTAHK={auto(V,on){auto=!!on;},cliqueMundo(w,x,y){movimentos.push([x,y]);return Promise.resolve(true);}};
    carregar(h,'ARC-Bot-de-Upar.user.js',s=>s.replace('    if (RT) {\n        const motor = {',`
        chefeProgressaoMisto={ate:Date.now()+20000,entrou:false};
        if (RT) { const motor = {`));
    const motor=h.runtime.motores.chefesXP;assert.equal(motor.emChefeMapa(),true);
    await motor.aguardar(()=>true);assert.deepEqual(movimentos,[[130,130]]);
    heroi.x=100;heroi.y=100;await motor.aguardar(()=>true);assert.equal(auto,true);
    mapa='Espinhal Seco';assert.equal(motor.emChefeMapa(),false);
});
