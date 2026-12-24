const test = require('node:test');
const assert = require('node:assert/strict');
const { criarPesca, diarioPesca, criarEsperaPesca } = require('./unificado/pesca');
const { planejarAgenda } = require('./unificado/mineracao');
const { normalizarConfig } = require('./unificado/runtime');

function simular() {
    const s = { t: 100000, dia: '2026-12-20', nome: 'Lua', aviso: '', acao: 'Lançar', ativa: false,
        iscas: 12, botoes: [10, 1], lote: 10, chefe: false, apto: true, acoes: 0, avisos: [], mensagens: [], alvo: 200000 };
    const now = () => s.t;
    const banco = new Map();
    const storage = { getItem: k => banco.get(k), setItem: (k,v) => banco.set(k,v) };
    const doc = { querySelector(sel) {
        if (sel.startsWith('.rpv-nome')) return { textContent: s.nome };
        if (sel === '#vtCampo') return { contentWindow: { VT_MAPA: { nome: 'pescaria' } } };
        if (sel.includes('ph-nota')) return { textContent: s.aviso };
        if (sel.includes('ph-acao')) return { textContent: s.acao };
        const n = Number(sel.match(/data-n="(\d+)"/)?.[1]);
        if (s.botoes.includes(n)) return { classList: { contains: () => s.lote === n }, click() { s.lote = n; } };
    } };
    const runtime = { diaBrasilia: () => s.dia, core: { notificar: (...args) => s.avisos.push(args) },
        canAct: m => s.apto && m === 'chefesPesca', emEncontro: () => s.chefe,
        prepararModo: () => true, prepararColeta: () => true, log: msg => s.mensagens.push(msg), status() {},
        agendaFavoritos: { atuais: () => ['a'], fechar: () => true, planejar: planejarAgenda,
            ler: () => ({ pronta: true, chefes: [{key:'a', nome:'A', proximoEm:s.alvo}] }) } };
    const mapa = { ativa: () => s.ativa, comeca() { return s.ativa = true; },
        para() { s.ativa = false; }, acao() { s.acoes++; } };
    const vt = { pesca: { barra() {} } };
    s.diario = () => diarioPesca(runtime, doc, storage);
    const diario = s.diario();
    const motor = criarPesca({runtime, doc, diario, modo: 'chefesPesca', now, getMapa: () => mapa,
        getVT: () => vt, getSala: () => ({pesqueiros:[{nome:'Sul'},{nome:'Norte'}]}),
        getMinhocas: () => s.iscas, aoParar: motivo => s.m.suspender(motivo)});
    s.m = criarEsperaPesca(runtime, motor, diario, now, () => s.iscas);
    s.abrir = () => { s.m.acompanhar(); s.m.consultar(); s.m.aguardar(() => true); };
    s.passo = (ms = 40) => { s.t += ms; s.m.acompanhar(); s.m.tick(); };
    s.puxar = () => { for (const agulha of [33,50,33]) vt.pesca.barra({ zona:[30,10], agulha }); };
    return s;
}
test('modo direto e na rotina, uma build de combate', () => {
    const cfg = normalizarConfig({modo:'chefesPesca',agendaModo:'chefesPesca',rotinaAtividade:'chefesPesca'});
    assert.equal(cfg.modo, 'chefesPesca');
    assert.equal(cfg.agendaModo, cfg.modo);
    assert.equal(cfg.rotinaAtividade, cfg.modo);
    assert.equal(cfg.builds.chefesPesca,1);
});
test('interrompe 10 s antes e aguarda consulta após a luta', () => {
    const s = simular();
    s.alvo = s.t + 14000;
    s.abrir(); s.passo(2600);
    assert.equal(s.acoes,1);
    s.passo(1400); assert.equal(s.ativa,false);
    s.abrir(); assert.equal(s.ativa,false);
    s.chefe = true; s.alvo += 90000; s.abrir(); assert.equal(s.ativa,false);
    s.chefe = false; s.passo(); assert.equal(s.ativa,false);
    s.abrir(); s.passo(2600); assert.equal(s.acoes,2); assert.equal(s.avisos.length,1);
});
test('spawn inesperado de favorito interrompe inclusive durante fisgada', () => {
    const s = simular(); s.abrir(); s.passo(2600); s.acao = 'FISGAR';
    s.m.avisarNascimento('b'); assert.ok(s.ativa);
    s.m.avisarNascimento('a'); assert.ok(!s.ativa);
    s.abrir(); s.passo(100); assert.equal(s.acoes,1);
    assert.equal(s.avisos.length,1);
});
test('último lote pequeno, isca debitada ao lançar e fim após puxar', () => {
    const s = simular(); s.iscas=2; s.abrir(); s.passo(600); assert.equal(s.lote,1);
    s.passo(2100); s.iscas=0; s.acao='FISGAR'; s.passo(2000); assert.equal(s.acoes,2);
    s.acao='PUXAR'; s.puxar(); s.passo(500); assert.equal(s.acoes,3);
    s.acao='Lançar'; s.passo(); s.passo(1600);
    assert.ok(s.m.somenteChefes()); assert.equal(s.ativa,false);
    assert.equal(s.avisos.length,2); assert.match(s.avisos[1][1],/Lua.*Sem minhocas/);
    s.m.parar(); s.abrir(); assert.equal(s.ativa,false);
    s.diario().inicio('duplicado'); s.diario().fim('duplicado'); assert.equal(s.avisos.length,2);
    s.dia='2026-12-21'; s.iscas=20; s.t+=2000; s.abrir(); assert.ok(s.ativa);
});
test('zero transitório e mochila cheia não anunciam conclusão', () => {
    const s=simular(); s.iscas=0; s.abrir(); s.iscas=5; s.passo(600); assert.ok(s.ativa);
    s.aviso='Mochila cheia'; s.passo(); assert.ok(s.m.somenteChefes()); assert.equal(s.avisos.length,0);
});
test('sem isca antes de começar não envia notificações falsas nem reentra', () => {
    const s=simular(); s.iscas=0; s.abrir(); s.passo(1600); s.abrir();
    assert.ok(s.m.somenteChefes()); assert.equal(s.avisos.length,0); assert.ok(!s.ativa);
});
test('pesqueiros esgotados encerram uma única vez e separam personagens', () => {
    const s=simular(); s.abrir(); s.passo(2600); s.aviso='Você já pescou os peixes daqui';
    s.passo(); s.passo(); s.passo(); assert.ok(s.m.somenteChefes()); assert.equal(s.avisos.length,2);
    s.nome='Sol'; assert.equal(s.diario().concluida(),''); s.diario().inicio('Início'); assert.equal(s.avisos.length,3);
});
test('perda de autorização, bloqueio ou desligamento impedem ações', () => {
    const s=simular(); s.abrir(); s.t+=4000; s.m.tick(); assert.ok(!s.ativa);
    s.abrir(); s.apto=false; s.passo(); assert.ok(!s.ativa); assert.equal(s.acoes,0);
});
test('tempo limite protege os chefes sem inventar o fim da pesca', () => {
    const s=simular(); s.iscas=3; s.alvo=s.t+180000; s.botoes=[]; s.abrir();
    for(let i=0; i<100; i++) { s.t+=1000; s.m.acompanhar(); if(s.m.podeConsultar())s.abrir(); else s.m.tick(); }
    assert.ok(s.m.somenteChefes()); assert.match(s.m.resumo(), /90 s/); assert.equal(s.avisos.length,0);
});
test('reconsulta da agenda mantém a linha e pausa os cliques enquanto a lista abre', () => {
    const s=simular(); s.abrir(); s.passo(2600); s.acao='FISGAR';
    s.m.consultar(); s.passo(); assert.equal(s.acoes,1); assert.ok(s.ativa);
    s.abrir(); assert.equal(s.acoes,2); assert.ok(s.ativa);
});

test('retoma a pesca no mesmo dia quando as minhocas voltam, sem repetir o aviso de fim', () => {
    const s = simular();
    s.abrir(); s.passo(2600); assert.equal(s.acoes, 1);
    s.iscas = 0; s.acao = 'Lançar';
    s.passo(2600); s.passo(2600);
    assert.equal(s.m.somenteChefes(), true);
    const avisosFim = s.avisos.length;
    s.iscas = 199; s.t += 61000; assert.equal(s.m.somenteChefes(), true, 'menos de 200 minhocas: segue só nos chefes');
    s.iscas = 200; s.t += 61000; assert.equal(s.m.somenteChefes(), false, 'com 200 minhocas volta a pescar');
    assert.ok(s.mensagens.some(m => /Pescaria retomada · 200 minhocas/.test(m)));
    s.alvo = s.t + 600000; s.iscas = 0; s.abrir(); s.passo(2600); s.passo(2600);
    assert.equal(s.m.somenteChefes(), true);
    assert.equal(s.avisos.length, avisosFim, 'o segundo encerramento não manda outro aviso');
});
test('limite diário não é reaberto pelas minhocas', () => {
    const s = simular();
    s.abrir(); s.passo(2600);
    s.aviso = 'Você atingiu o limite diário de pescaria'; s.acao = 'Lançar'; s.passo(2600);
    assert.equal(s.m.somenteChefes(), true);
    s.iscas = 100; s.t += 61000; assert.equal(s.m.somenteChefes(), true);
});

test('3.38.0: começa o dia sem minhocas e volta a pescar quando elas chegam a 200', () => {
    const s = simular();
    s.iscas = 0; s.abrir(); s.passo(2600); s.passo(2600);
    assert.equal(s.m.somenteChefes(), true, 'sem minhocas: só chefes');
    s.iscas = 500; s.t += 61000;
    assert.equal(s.m.somenteChefes(), false, 'com minhocas de novo volta a pescar, mesmo sem ter lançado antes');
});

test('3.38.0: um erro isolado na pescaria não suspende o dia; três seguidos suspendem', () => {
    const s = simular();
    let falhas = 0;
    s.abrir();
    // força o motor a lançar erro trocando o HUD por um objeto que quebra a leitura
    s.acao = { toString() { if (falhas < 99) { falhas++; throw new Error('HUD redesenhando'); } return 'Lançar'; } };
    s.passo(2600);
    assert.equal(s.m.somenteChefes(), false, 'primeiro erro só interrompe');
    s.abrir(); s.passo(2600); s.abrir(); s.passo(2600);
    assert.equal(s.m.somenteChefes(), true, 'terceiro erro seguido suspende');
    assert.ok(s.mensagens.some(m => /erro passageiro/.test(m)));
});
