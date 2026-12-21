const test = require('node:test');
const assert = require('node:assert/strict');
const { criar, VOLUME, FREQUENCIA } = require('../unificado/segundo-plano');

function montar({ estadoInicial = 'suspended', resumeLiga = true } = {}) {
    let t = 0;
    const cfg = { ligado: true }, logs = [], avisos = [], ouvintes = {};
    const criados = [];
    class FakeAC {
        constructor() { this.state = estadoInicial; this.destination = {}; criados.push(this); this.osc = null; this.ganho = null; }
        createOscillator() { return this.osc = { frequency: {}, connect() {}, start() { this.tocando = true; } }; }
        createGain() { return this.ganho = { gain: {}, connect() {} }; }
        resume() { if (resumeLiga) this.state = 'running'; return Promise.resolve(); }
        suspend() { this.state = 'suspended'; return Promise.resolve(); }
    }
    const doc = { addEventListener: (tipo, fn) => { ouvintes[tipo] = fn; }, removeEventListener: (tipo) => { delete ouvintes[tipo]; } };
    const runtime = { core: { cfg, notificar: (...a) => avisos.push(a) }, log: (m) => logs.push(m) };
    const m = criar({ runtime, doc, win: { AudioContext: FakeAC }, agora: () => t });
    return { m, cfg, logs, avisos, ouvintes, criados, passar: (ms) => { t += ms; m.tick(); } };
}

test('3.40.0: com o bot ligado, toca um tom de 30 Hz quase sem volume', async () => {
    const h = montar();
    h.passar(1000); await Promise.resolve();
    assert.equal(h.criados.length, 1);
    assert.equal(h.criados[0].state, 'running');
    assert.equal(h.criados[0].osc.frequency.value, FREQUENCIA);
    assert.equal(h.criados[0].ganho.gain.value, VOLUME);
    assert.ok(VOLUME <= 0.001, 'inaudível');
    h.passar(1000); assert.equal(h.criados.length, 1, 'não cria outro áudio');
});

test('3.40.0: bot desligado suspende o áudio; religado volta a tocar', async () => {
    const h = montar();
    h.passar(1000); await Promise.resolve();
    h.cfg.ligado = false; h.passar(1000);
    assert.equal(h.criados[0].state, 'suspended');
    h.cfg.ligado = true; h.passar(1000); await Promise.resolve();
    assert.equal(h.criados[0].state, 'running');
});

test('3.40.0: sem permissão para tocar, espera um clique na página e avisa no log', async () => {
    const h = montar({ resumeLiga: false });
    h.passar(1000); await Promise.resolve(); await Promise.resolve();
    assert.ok(h.ouvintes.pointerdown && h.ouvintes.keydown);
    assert.ok(h.logs.some((l) => /clique uma vez/.test(l)));
    h.ouvintes.pointerdown();
    assert.equal(h.ouvintes.pointerdown, undefined, 'tira o ouvinte depois do clique');
});

test('3.40.0: aba limitada pelo Chrome avisa no celular uma vez a cada 30 min', () => {
    const h = montar();
    h.passar(1000); h.passar(60000);
    assert.equal(h.avisos.length, 1);
    assert.match(h.avisos[0][1], /60 s/);
    h.passar(60000); assert.equal(h.avisos.length, 1, 'não repete em seguida');
    h.passar(31 * 60000); assert.equal(h.avisos.length, 2);
    h.cfg.ligado = false; h.passar(31 * 60000); assert.equal(h.avisos.length, 2, 'bot desligado não avisa');
});
