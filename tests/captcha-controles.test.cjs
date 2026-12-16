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

test('encerrar, expirar ou trocar o desafio durante a espera impede o envio', async () => {
    for (const motivo of ['encerrar', 'expirar', 'trocar']) {
        const h = observador({ captcha: true });
        const { promise } = await h.candidato();
        if (motivo === 'encerrar') h.button('Encerrar').click();
        if (motivo === 'expirar') h.hooks.getRun().expiraEm = h.s.now;
        if (motivo === 'trocar') h.s.captcha = false;
        await h.timer();
        await promise;
        assert.equal(h.s.value, '', motivo);
    }
});

test('a pausa não reinicia o prazo máximo nem ignora sua expiração', () => {
    const run = { estado: 'rodando', pausado: true, expiraEm: 1000, entradas: 1 };
    assert.equal(decidir(run, { agora: 900, captcha: true, arena: false }), null);
    assert.equal(decidir(run, { agora: 1000 }), 'limite_de_tempo');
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
