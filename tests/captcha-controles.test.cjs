const test = require('node:test');
const assert = require('node:assert/strict');
const observador = require('./helpers/observador-harness.cjs');
const { atrasoRespostaCaptcha, decidir } = require('../audit/ARC-Observador-Captcha.user.js');

test('espera sorteada cobre os limites de 200 e 1000 ms', () => {
    assert.equal(atrasoRespostaCaptcha(() => 0), 200);
    assert.equal(atrasoRespostaCaptcha(() => 1 - Number.EPSILON), 1000);
});

test('Pausar fica desativado quando ainda não existe ensaio', () => {
    const h = observador({ registro: false });
    assert.equal(h.button('Pausar').disabled, true);
});

test('na espera varre uma vez por segundo e durante o desafio mantém 250 ms', async () => {
    const espera = observador();
    for (let i = 0; i < 4; i++) { espera.s.now += 250; espera.hooks.observar(); }
    assert.equal(espera.s.buscasCaptcha, 2);
    const desafio = observador({ captcha: true });
    await desafio.requestReady;
    const buscas = desafio.s.buscasCaptcha;
    for (let i = 0; i < 4; i++) { desafio.s.now += 250; desafio.hooks.observar(); }
    assert.equal(desafio.s.buscasCaptcha - buscas, 4);
    assert.equal(desafio.s.requests.length, 1);
});

test('uma pausa longa não regrava a configuração a cada verificação', () => {
    const h = observador();
    h.hooks.definirPausa(true);
    const gravacoes = h.s.gravacoes.filter((k) => k === 'arcBotCfg').length;
    for (let i = 0; i < 20; i++) { h.s.now += 250; h.hooks.observar(); }
    assert.equal(h.s.gravacoes.filter((k) => k === 'arcBotCfg').length, gravacoes);
    assert.equal(h.s.botLigado, false);
    h.hooks.definirPausa(false);
    assert.equal(h.s.botLigado, true);
});

test('não envia antes do atraso e envia apenas uma resposta depois da espera', async () => {
    const h = observador({ captcha: true });
    const { promise } = await h.candidato();
    assert.equal(h.s.value, '');
    assert.equal(await h.timer(), 200);
    await promise;
    assert.equal(h.s.value, '4444');
    h.hooks.observar();
    assert.equal(h.hooks.getRun().entradasLiberadas, 1);
    assert.equal(h.s.requests.length, 1);
});

test('o botão normal do Bot de Chefes pausa e religa sem ser desfeito pelo Observador', async () => {
    const h = observador();
    await h.userMasterClick();
    assert.equal(h.hooks.getRun().pausado, true);
    h.hooks.observar();
    assert.equal(h.s.botLigado, false);
    await h.userMasterClick();
    h.hooks.observar();
    assert.equal(h.hooks.getRun().pausado, false);
    assert.equal(h.s.botLigado, true);
});

test('F8 e Pausar/Retomar conservam o mesmo ensaio', async () => {
    const h = observador();
    const id = h.hooks.getRun().id;
    await h.userF8();
    assert.equal(h.s.botLigado, false);
    h.button('Retomar').click();
    assert.equal(h.s.botLigado, true);
    h.button('Pausar').click();
    assert.equal(h.s.botLigado, false);
    assert.equal(h.hooks.getRun().id, id);
});

test('uma leitura concluída durante a pausa aguarda retomada sem consultar OCR de novo', async () => {
    const h = observador({ captcha: true });
    const { promise } = await h.candidato();
    h.hooks.definirPausa(true);
    await h.timer();
    assert.equal(h.s.value, '');
    h.hooks.definirPausa(false);
    await h.timer();
    await promise;
    assert.equal(h.s.value, '4444');
    assert.equal(h.s.requests.length, 1);
});

test('encerrar ou trocar o desafio durante a espera impede o envio', async () => {
    for (const motivo of ['encerrar', 'trocar']) {
        const h = observador({ captcha: true });
        const { promise } = await h.candidato();
        if (motivo === 'encerrar') h.button('Encerrar').click();
        if (motivo === 'trocar') h.s.captcha = false;
        await h.timer();
        await promise;
        assert.equal(h.s.value, '', motivo);
    }
});

test('a pausa continua válida depois de uma antiga data de expiração', () => {
    const run = { estado: 'rodando', pausado: true, expiraEm: 1000, entradas: 1 };
    assert.equal(decidir(run, { agora: 900, captcha: true, arena: false }), null);
    assert.equal(decidir(run, { agora: 24 * 3600000 }), null);
});

test('uma leitura pausada pode ser retomada depois de mais de uma hora', async () => {
    const h = observador({ captcha: true });
    const { promise } = await h.candidato();
    h.hooks.definirPausa(true); await h.timer();
    h.s.now += 2 * 3600000;
    h.hooks.definirPausa(false); await h.timer(); await promise;
    h.hooks.observar();
    assert.equal(h.s.value, '4444');
    assert.equal(h.hooks.getRun().estado, 'rodando');
    assert.equal(h.s.botLigado, true);
    assert.equal(h.s.downloads.length, 0);
});

test('um ensaio ativo antigo é migrado sem prazo nem teto e sem reiniciar o contador', () => {
    const h = observador({ legado: true });
    assert.equal(h.hooks.getRun().expiraEm, null);
    assert.equal(h.hooks.getRun().limiteEntradas, null);
    assert.equal(h.hooks.getRun().entradas, 1);
    assert.equal(h.storage.get('arcBotChefesIgnorados'), undefined);
    h.s.now += 24 * 3600000; h.hooks.observar();
    assert.equal(h.hooks.getRun().estado, 'rodando');
    assert.equal(h.s.botLigado, true);
    assert.equal(h.s.downloads.length, 0);
});

test('depois de um ensaio encerrado o botão normal devolve controle manual ao bot', async () => {
    const h = observador({ estado: 'ocr_absteve' });
    assert.equal(h.s.botLigado, false);
    await h.userMasterClick();
    h.hooks.observar();
    assert.equal(h.s.botLigado, true);
    assert.equal(h.hooks.getRun().restaurado, true);
    assert.equal(h.hooks.getRun().estado, 'ocr_absteve');
});

test('sessão encerrada não desliga o Play enquanto a nova verificação do OCR está pendente', async () => {
    const h = observador({ estado: 'encerrado_pelo_operador' });
    assert.equal(h.s.botLigado, false);
    await h.userMasterClick(() => {
        h.hooks.observar();
        assert.equal(h.s.botLigado, true);
        assert.equal(h.hooks.getRun().restaurado, true);
    });
    h.hooks.observar();
    assert.equal(h.s.botLigado, true);
    assert.equal(h.hooks.getRun().eventos.filter(e => e.tipo === 'controle_manual_devolvido').length, 1);
});

test('minimizar mantém o bot e o ensaio ativos e restaura a preferência', () => {
    const h = observador();
    h.header.children[1].click();
    assert.equal(h.content.hidden, true);
    assert.equal(h.s.botLigado, true);
    assert.equal(h.hooks.getRun().estado, 'rodando');
    const outro = observador({ preferencias: h.ui });
    assert.equal(outro.content.hidden, true);
    outro.header.children[1].click();
    assert.equal(outro.content.hidden, false);
});

test('arrastar a barra salva a posição dentro da janela e não mexe no bot', () => {
    const h = observador();
    h.header.listeners.get('pointerdown')({ button: 0, target: h.header.children[0], clientX: 30, clientY: 30, preventDefault() {} });
    h.emit('pointermove', { clientX: 900, clientY: 900 });
    h.emit('pointerup', {});
    assert.deepEqual(JSON.parse(JSON.stringify(h.ui.get('arcAuditPanelPos'))), { left: 490, top: 250 });
    const outro = observador({ preferencias: h.ui });
    assert.equal(outro.painel.style.left, '490px');
    assert.equal(outro.painel.style.top, '250px');
    assert.equal(h.s.botLigado, true);
});
