const test = require('node:test');
const assert = require('node:assert/strict');
global.VTAHK = { clique: (el) => el?.click?.(), cliquePonto: (w, x, y, falha) => falha?.() };
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { criarRuntime, normalizarConfig, CHAVE, FARM_KEY, modoAgenda } = require('../unificado/runtime');
const { criarEsperaChefes, criar, lerImagem, interfaceJogo } = require('../unificado/mineracao');

const source = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-de-Chefes.user.js'), 'utf8');
const start = source.indexOf('    function concluirProgressaoCampo()');
const end = source.indexOf('    // ===================== v1.4:', start);

function ambiente({ radar = null, modo = 'chefesMineracao' } = {}) {
    let t = 10000, bloqueado = false, arena = false, sorteio = false, favorito = false, lista = true;
    const acoes = [], logs = [];
    const valores = new Map([[CHAVE, JSON.stringify({ modo })]]);
    const runtime = criarRuntime({ storage: { getItem: k => valores.get(k), setItem: (k,v) => valores.set(k,v), removeItem: k => valores.delete(k) } });
    const cfg = { ligado: true, entrarChefes: true, farmarPocoes: true };
    runtime.registrarCore({ cfg, bloqueado: () => bloqueado, emEncontro: () => arena,
        buildAtiva: () => 1, prepararPesca: () => true,
        pausar() { cfg.ligado = false; }, log: s => logs.push(s), status() {} });
    const s = { mina: true, praca: false, mapa: 'Minas Profundas · 1º andar', pos: [20,22], el: {},
        info: { nv: 1, dur: 80, max: 81, xp: 10, meta: 300, sem: false } };
    const ui = { ler: () => s,
        fechar() { acoes.push('fechar profissão'); s.el = null; return true; },
        abrir() { acoes.push('abrir profissão'); s.el = {}; },
        viajar() { acoes.push('viajar às minas'); return true; },
        comprar() { acoes.push('comprar picareta'); return true; },
        campo(pos, p, r) { acoes.push({ campo: true, destino: p, jazida: r }); return true; },
        fecharChefes() { if(lista){acoes.push('fechar lista');lista=false;}return true; },
        cancelar() { acoes.push('cancelar profissão'); s.el = null; } };
    const motor = criarEsperaChefes(runtime, ui, () => t, radar);
    runtime.registrar('chefesMineracao', motor);
    const ctx = { cfg, RT: runtime, BUSCA_MS: 1000, entradaXPAte: 0, captchaDesde: 0, entradas: 0,
        Date: { now: () => t }, pode: () => true, campoXP: () => motor,
        listaAberta: () => lista, abaFavoritos: () => ({ classList: { contains: () => true } }),
        botaoEntrar: () => favorito ? 'entrar' : null, naArena: () => arena, sorteioAberto: () => sorteio,
        visivel:Boolean,
        document: { querySelector: sel => sel === '#wbList' ? null : sel === '.wb-abox .wb-x' ? 'fechar lista' : 'abrir lista' },
        clicar(b) { acoes.push(b); if (b === 'entrar') arena = true; if (b === 'abrir lista') lista = true; if (b === 'fechar lista') lista = false; }, status() {} };
    vm.runInNewContext(source.slice(start,end) + ';globalThis.procurar=procurarChefe;', ctx);
    function step(ms = 400) {
        t += ms;
        if (cfg.ligado && !arena && !sorteio && !bloqueado) ctx.procurar();
        motor.tick();
    }
    return { runtime, cfg, s, motor, ui, ctx, acoes, logs, valores, step,
        advance(ms) { t += ms; }, get now() { return t; },
        favorito(v) { favorito = v; lista = true; }, arena(v) { arena = v; }, sorteio(v) { sorteio = v; },
        bloquear(v) { bloqueado = v; ctx.captchaDesde = v ? t : 0; },
        campos: () => acoes.filter(a => a?.campo) };
}

test('modo misto é persistível, participa da agenda e mantém build própria sem ativar farm de poções', () => {
    const cfg = normalizarConfig({ modo: 'chefesMineracao', builds: { mineracao: 2, chefesMineracao: 3 } });
    assert.equal(cfg.modo, 'chefesMineracao');
    assert.equal(cfg.builds.chefesMineracao, 3); assert.equal(cfg.builds.mineracao, 2);
    assert.equal(normalizarConfig({}).builds.chefesMineracao, 1);
    assert.equal(modoAgenda({ ...cfg, agendaAtiva: true, agendaInicio: '00:00', agendaFim: '00:00', agendaModo: cfg.modo }), cfg.modo);
    const h = ambiente();
    assert.equal(h.runtime.iniciarFarmPocoes(), false);
    h.runtime.salvar({ modo: cfg.modo });
    assert.equal(JSON.parse(h.valores.get(CHAVE)).modo, cfg.modo);
    const salvo = new Map([[CHAVE, JSON.stringify({ modo: cfg.modo })], [FARM_KEY, '{"ativo":true}']]);
    const rt = criarRuntime({ storage: { getItem: k => salvo.get(k) } });
    assert.equal(rt.atividadeAtual(), cfg.modo);
});

test('sem favorito inicia a mineração; favorito revoga a coleta antes de entrar e ela volta após luta e sorteio', () => {
    const h = ambiente();
    h.motor.tick(); assert.equal(h.acoes.length, 0, 'sem autorização não age');
    h.step(); h.step(1700); h.step();
    assert.equal(h.campos().length, 1);
    assert.equal(h.cfg.ligado, true);
    h.favorito(true); h.ctx.procurar();
    assert.equal(h.acoes.at(-1), 'entrar');
    assert.equal(h.acoes.at(-2), 'cancelar profissão');
    assert.equal(h.motor.permitido(), false);
    for (let i=0;i<4;i++) h.step(2000);
    assert.equal(h.campos().length, 1);
    assert.equal(h.runtime.emEncontro(), true);
    assert.throws(() => h.runtime.salvar({ modo: 'upar' }), /Saia da luta/);
    h.favorito(false); h.arena(false); h.sorteio(true); h.step(5000);
    assert.equal(h.campos().length, 1);
    h.sorteio(false); h.s.el = {};
    h.step(); h.step(1700); h.step();
    assert.equal(h.campos().length, 2, 'relê ferramenta e retoma uma rota nova');
});

test('pausa, desafio na tela e desativação da entrada em chefes bloqueiam a mineração', () => {
    for (const motivo of ['pausa', 'captcha', 'entrada']) {
        const h = ambiente(); h.step(); h.step(1700); h.step();
        const antes = h.campos().length;
        if (motivo === 'pausa') h.runtime.pausar();
        else if (motivo === 'captcha') h.bloquear(true);
        else h.cfg.entrarChefes = false;
        for (let i=0;i<5;i++) { h.advance(1000); h.motor.tick(); }
        assert.equal(h.campos().length, antes, motivo);
        assert.equal(h.motor.permitido(), false, motivo);
    }
});

test('sem nova consulta aos favoritos expira a autorização e exige reler a profissão', () => {
    const h = ambiente(); h.step(); h.step(1700); h.step();
    h.advance(8100); h.motor.tick();
    assert.equal(h.motor.permitido(), false);
    const antes = h.campos().length;
    h.motor.aguardar(() => true);
    assert.equal(h.campos().length, antes);
    h.advance(1700); h.motor.aguardar(() => true);
    assert.equal(h.acoes.at(-1), 'abrir profissão');
});

test('a lista de chefes ainda carregando não é reaberta e não libera a coleta sem consultar favoritos',()=>{
    const h=ambiente();
    h.ctx.listaAberta=()=>false;
    h.ctx.document.querySelector=s=>s==='#wbList'?{}:'abrir lista';
    for(let i=0;i<5;i++){h.advance(1000);h.ctx.procurar();h.motor.tick();}
    assert.equal(h.acoes.length,0);assert.equal(h.motor.permitido(),false);
});

test('consultar a lista mantém a coleta pendente sem cliques enquanto Favoritos não está pronto', () => {
    const h = ambiente(); h.step(); h.step(1700); h.step();
    let pronto = false;
    h.motor.aguardar(() => pronto);
    const antes = h.acoes.length;
    for(let i=0;i<4;i++){h.advance(1000);h.motor.consultar();h.motor.tick();}
    assert.equal(h.acoes.length, antes);
    h.s.ocupado = true; pronto = true; h.motor.aguardar(() => pronto);
    assert.equal(h.acoes.length, antes, 'preserva a canalização em vez de reabrir a profissão');
    assert.equal(h.motor.permitido(), true);
    assert.equal(h.campos().length, 1);
});

for (const motivo of ['Mochila cheia', 'Picareta quebrada', 'limite por hora']) {
    test(motivo + ' suspende somente a mineração e não impede o próximo favorito', () => {
        const h = ambiente(); h.s.stop = motivo; h.step(); h.step(1700);
        assert.match(h.motor.resumo(), /suspensa/); assert.equal(h.cfg.ligado, true);
        const antes = h.acoes.length;
        for (let i=0;i<3;i++) { h.advance(4000); h.motor.aguardar(() => true); h.motor.tick(); }
        assert.equal(h.acoes.length, antes);
        h.favorito(true); h.ctx.procurar(); assert.equal(h.acoes.at(-1), 'entrar');
        h.arena(false); h.favorito(false); h.s.stop = ''; h.s.el = {};
        h.runtime.pausar(); h.cfg.ligado = true; h.runtime.sync();
        h.advance(8000); h.step(); h.step(1700); h.step();
        assert.equal(h.campos().length, 1);
    });
}

test('sem picareta não gasta ouro nem desliga os chefes; compra depende da opção existente', () => {
    const h = ambiente(); Object.assign(h.s, { mina: false, praca: true, t: 'Picareta de Ferro por 5.000 de ouro', info: { sem: true } });
    h.step(); h.step(1700);
    assert.equal(h.cfg.ligado, true); assert.match(h.motor.resumo(), /Sem ferramenta/);
    assert.equal(h.acoes.includes('comprar picareta'), false);
    h.runtime.config.comprarFerro = true; h.motor.parar(); h.s.el = {};
    h.step(); h.step(1700); h.step(1700);
    assert.equal(h.acoes.filter(a => a === 'comprar picareta').length, 1);
    h.advance(5000); h.s.el = {}; h.motor.aguardar(() => true);
    assert.equal(h.acoes.filter(a => a === 'comprar picareta').length, 1);
    assert.match(h.motor.resumo(), /Compra não confirmada/);
});

test('retorno pela Praça usa o botão nativo das Minas e confere a ficha novamente', () => {
    const h = ambiente(); Object.assign(h.s, { mina: false, praca: true });
    h.step(); h.step(1700); assert.ok(h.acoes.includes('viajar às minas'));
    Object.assign(h.s, { mina: true, praca: false });
    for (let i=0;i<5;i++) h.step(1700);
    assert.equal(h.campos().length, 1);
});

test('jazida reconhecida pela imagem interrompe a busca em movimento e vira alvo de coleta', () => {
    const pixels = new Uint8ClampedArray(200*140*4);
    function bloco(x,y,width,height,nome) {
        for (let i=y;i<y+height;i++) for (let j=x;j<x+width;j++) pixels.set([255,235,190,255],(i*200+j)*4);
        return { nome, width, height, bits: Array(width*height).fill(1) };
    }
    const modelos = { nomes: [bloco(55,40,90,8,'Ferro')], niveis: [bloco(90,52,20,7,1)] };
    const frameTime = Date.now();
    const lista = lerImagem(pixels,200,140,{},modelos);
    let t = frameTime - 3500, visiveis = [];
    const cliques = [], s = { mina: true, pos: [86,24], el: {}, info: { nv: 1, xp: 10, dur: 80, max: 81, meta: 300 } };
    const rt = { canAct: () => true, config: {}, prepararColeta: () => true, prepararModo: () => true,
        status() {}, log() {}, pausar: assert.fail };
    const m = criar(rt, { ler: () => s, fechar() { s.el=null;return true; }, campo(p,d,r) { cliques.push({d,r});return true; } },
        () => t, { ler: () => visiveis, ocupado: () => false, limpar() {} });
    m.tick(); t+=1700; m.tick();
    for(let i=0;i<4;i++){t+=400;m.tick();}
    assert.equal(cliques.length,1); assert.ok(cliques[0].d, 'iniciou deslocamento de busca');
    t=frameTime+170; visiveis=lista; m.tick();
    assert.equal(cliques.length,2); assert.equal(cliques[1].r.s,'Jazida de Ferro');
});

test('rótulo de canvas substituído não causa clique no mapa novo de mesmas dimensões', () => {
    const eventos = [], doc = {};
    const w = { innerWidth: 500, innerHeight: 400, PointerEvent: class {}, MouseEvent: class {} };
    const canvas = { tagName: 'CANVAS', ownerDocument: {}, clientWidth: 400, clientHeight: 300,
        getClientRects: () => [1], getBoundingClientRect: () => ({left:0,top:0,width:400,height:300}),
        dispatchEvent: e => eventos.push(e) };
    w.document = canvas.ownerDocument;
    w.document.querySelectorAll = () => [canvas]; w.document.elementFromPoint = () => canvas;
    w.document.defaultView = { getComputedStyle: () => ({visibility:'visible'}) };
    const iframe = { contentWindow: w, ownerDocument: doc, getClientRects: () => [1], getBoundingClientRect: () => ({left:0,top:0}) };
    doc.defaultView = w.document.defaultView;
    doc.querySelector = () => iframe; doc.elementFromPoint = () => iframe;
    const ui = interfaceJogo(doc);
    const antigo = { ...canvas, ownerDocument: {}, isConnected: false };
    assert.equal(ui.campo([0,0],null,{c:antigo,x:150,y:150}),false); assert.equal(eventos.length,0);
    assert.equal(ui.campo([0,0],null,{c:canvas,x:150,y:150}),true); assert.equal(eventos.length,7);
});
