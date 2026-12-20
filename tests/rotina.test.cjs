const test = require('node:test');
const assert = require('node:assert/strict');
const { criarRuntime, diaBrasilia, modoAgenda, normalizarConfig, CHAVE } = require('../unificado/runtime.js');
const { processarTexto, chaveEssencia, iniciar } = require('../unificado/notificacoes.js');
const { dentroDaZona } = require('../unificado/pesca.js');

test('builds padrão separam farm/chefes de Dungeon/Pescaria e permitem Build 3', () => {
    const cfg = normalizarConfig();
    assert.equal(cfg.builds.globais, 1);
    assert.equal(cfg.builds.upar, 1);
    assert.equal(cfg.builds.mapa, 1);
    assert.equal(cfg.builds.dungeon, 2);
    assert.equal(cfg.builds.pesca, 2);
    assert.equal(normalizarConfig({ builds: { pesca: 3 } }).builds.pesca, 3);
});

test('reset diário usa meia-noite de Brasília, não o fuso do processo', () => {
    assert.equal(diaBrasilia(new Date('2026-12-17T02:59:59Z')), '2026-12-16');
    assert.equal(diaBrasilia(new Date('2026-12-17T03:00:00Z')), '2026-12-17');
});

test('agenda usa 12–20 com bordas exclusivas e suporta janela overnight', () => {
    const cfg = normalizarConfig({ agendaAtiva: true, agendaModo: 'globais', agendaFora: 'upar' });
    const hora = h => new Date(`2026-12-17T${String(h).padStart(2, '0')}:00:00-03:00`);
    assert.equal(modoAgenda(cfg, hora(11)), 'upar');
    assert.equal(modoAgenda(cfg, hora(12)), 'globais');
    assert.equal(modoAgenda(cfg, hora(19)), 'globais');
    assert.equal(modoAgenda(cfg, hora(20)), 'upar');
    const noite = normalizarConfig({ agendaAtiva: true, agendaInicio: '22:00', agendaFim: '02:00', agendaModo: 'pesca', agendaFora: 'upar' });
    assert.equal(modoAgenda(noite, hora(23)), 'pesca');
    assert.equal(modoAgenda(noite, hora(12)), 'upar');
});

test('limite diário conta conclusões e pausa ao atingir o teto', () => {
    const valores = new Map([[CHAVE, JSON.stringify({ modo: 'mapa', limiteMapa: 2 })]]);
    const storage = { getItem: k => valores.get(k) || null, setItem: (k, v) => valores.set(k, v) };
    const runtime = criarRuntime({ storage });
    const cfg = { ligado: true };
    runtime.registrarCore({ cfg, bloqueado: () => false, emEncontro: () => false, pausar() { cfg.ligado = false; }, log() {}, status() {} });
    runtime.registrarChefeMapa('A');
    assert.equal(runtime.chefesMapaHoje(), 1);
    assert.equal(runtime.limiteMapaAtingido(), false);
    runtime.registrarChefeMapa('B');
    assert.equal(runtime.chefesMapaHoje(), 2);
    assert.equal(runtime.limiteMapaAtingido(), true);
    assert.equal(cfg.ligado, false);
});

test('agenda só troca em ponto seguro', () => {
    const valores = new Map([[CHAVE, JSON.stringify({ modo: 'rotina', rotinaAtividade: 'upar', agendaAtiva: true })]]);
    const storage = { getItem: k => valores.get(k) || null, setItem: (k, v) => valores.set(k, v) };
    const runtime = criarRuntime({ storage });
    let ocupado = true, trocas = 0;
    runtime.registrarCore({ cfg: { ligado: true }, bloqueado: () => false, emEncontro: () => ocupado, pausar() {}, status() {} });
    runtime.registrar('upar', { emEncontro: () => ocupado });
    runtime.aoTrocarAgenda = () => { trocas++; return true; };
    assert.equal(runtime.tickAgenda(new Date('2026-12-17T12:00:00-03:00')), false);
    assert.equal(trocas, 0);
    ocupado = false;
    assert.equal(runtime.tickAgenda(new Date('2026-12-17T12:00:00-03:00')), true);
    assert.equal(trocas, 1);
});

test('modo isolado nunca executa agenda; Rotina usa atividade e build próprios', () => {
    const isolado = criarRuntime({ storage: { getItem: () => JSON.stringify({ modo: 'globais', agendaAtiva: true }), setItem() {} } });
    isolado.registrarCore({ cfg: { ligado: true }, bloqueado: () => false, emEncontro: () => false });
    assert.equal(isolado.tickAgenda(new Date('2026-12-17T12:00:00-03:00')), false);
    const rotina = criarRuntime({ storage: { getItem: () => JSON.stringify({ modo: 'rotina', rotinaAtividade: 'dungeon', agendaAtiva: true }), setItem() {} } });
    assert.equal(rotina.atividadeAtual(), 'dungeon');
    assert.equal(rotina.buildNecessaria(), 2);
    rotina.config.rotinaAtividade = 'pesca';
    assert.equal(rotina.atividadeAtual(), 'pesca');
    assert.equal(rotina.buildNecessaria(), 2);
    rotina.config.rotinaAtividade = 'globais';
    assert.equal(rotina.buildNecessaria(), 1);
});

test('notificações distinguem venda de anúncio e detectam essência', () => {
    assert.equal(processarTexto('Item anunciado no Valtor por 1000 ouro.'), null);
    assert.equal(processarTexto('Você vendeu Espada Lendária no leilão por 1000 ouro.').tipo, 'venda');
    assert.equal(processarTexto('Você recebeu Essência de Dungeon x2.').tipo, 'essencia');
    assert.equal(processarTexto('Unmaker recebeu Essência de Dungeon x2.', {}, 'Caio'), null);
    assert.equal(processarTexto('Caio recebeu Essência de Dungeon x1.', {}, 'Caio').tipo, 'essencia');
    assert.equal(processarTexto('Você vendeu item no Ferreiro.'), null);
    assert.equal(processarTexto('Você vendeu item no leilão.', { avisarVendaLeilao: false }), null);
});

test('essência notifica uma única vez nas mensagens de sorteio e de rodada', () => {
    const direto = '05:45 Você ganhou Essência de Skarthis no sorteio! Já está indo pra sua mochila.';
    const rodada = '05:45 Rodada 1/6: Caio ganhou Essência de Skarthis.';
    assert.equal(chaveEssencia(direto), chaveEssencia(rodada));
    assert.notEqual(chaveEssencia(direto), chaveEssencia('05:46 Rodada 1/6: Caio ganhou Essência de Skarthis.'));
    const mensagens = [], avisos = [];
    const doc = {
        body: { appendChild() {} }, createElement: () => ({}),
        querySelector: sel => sel === '.rpv-nome' ? { textContent: 'Caio' } : null,
        querySelectorAll: sel => sel === '.fc-msg.sys' ? mensagens : [],
    };
    const intervaloOriginal = global.setInterval;
    let varrer;
    global.setInterval = fn => { varrer = fn; return 1; };
    try {
        iniciar(doc, { core: { cfg: {}, notificar: (...args) => avisos.push(args) }, log() {} });
        mensagens.push({ textContent: direto }, { textContent: rodada });
        varrer();
        assert.equal(avisos.length, 1);
        assert.equal(avisos[0][1], direto);
        mensagens.push({ textContent: '05:45 Rodada 2/6: Caio ganhou Essência de Vórmara.' });
        varrer();
        assert.equal(avisos.length, 2, 'outra essência continua gerando aviso');
    } finally {
        global.setInterval = intervaloOriginal;
    }
});

test('ponteiro só é válido dentro dos limites da faixa verde', () => {
    assert.equal(dentroDaZona({ zona: [20, 15], agulha: 19.9 }), false);
    assert.equal(dentroDaZona({ zona: [20, 15], agulha: 20 }), true);
    assert.equal(dentroDaZona({ zona: [20, 15], agulha: 35 }), true);
    assert.equal(dentroDaZona({ zona: [20, 15], agulha: 35.1 }), false);
    assert.equal(dentroDaZona(null), false);
});

test('3.38.0: agenda não recarrega a página com o bot pausado', () => {
    const valores = new Map([[CHAVE, JSON.stringify({ modo: 'rotina', rotinaAtividade: 'upar', agendaAtiva: true })]]);
    const storage = { getItem: k => valores.get(k) || null, setItem: (k, v) => valores.set(k, v) };
    const runtime = criarRuntime({ storage });
    const cfg = { ligado: false };
    let trocas = 0;
    runtime.registrarCore({ cfg, bloqueado: () => false, emEncontro: () => false, pausar() {}, status() {} });
    runtime.aoTrocarAgenda = () => { trocas++; return true; };
    assert.equal(runtime.tickAgenda(new Date('2026-12-17T12:00:00-03:00')), false);
    assert.equal(trocas, 0);
    cfg.ligado = true;
    assert.equal(runtime.tickAgenda(new Date('2026-12-17T12:00:00-03:00')), true);
    assert.equal(trocas, 1);
});
