const test = require('node:test');
const assert = require('node:assert/strict');
const observador = require('./helpers/observador-harness.cjs');

test('3.43.22: observador não marca pausa do operador ao desligar o bot para o CAPTCHA', async () => {
    const h = observador({ captcha: true });
    await h.requestReady;
    const run = h.hooks.getRun();
    assert.equal(h.s.botLigado, false, 'desliga o bot para o desafio');
    assert.ok(['captcha_detectado', 'ocr_em_andamento'].includes(run.estado));
    assert.ok(!run.pausado, 'o ensaio automático segue sem pausa do operador');
    for (const t of h.s.timers.splice(0)) t.fn();
    assert.ok(!run.eventos.some((e) => e.tipo === 'pausa_pelo_operador'));
});

test('3.43.22: clique do operador no botão do bot continua pausando o ensaio', async () => {
    const h = observador();
    await h.userMasterClick();
    assert.equal(h.hooks.getRun().pausado, true);
    assert.ok(h.hooks.getRun().eventos.some((e) => e.tipo === 'pausa_pelo_operador'));
});
