const test = require('node:test');
const assert = require('node:assert/strict');
const { criar, campo, ler } = require('../unificado/aprendizado.js');

function tumba() {
    const selo = { id: 's1', t: 'selo', x: 30, y: 80, ativa: false, token: 'ignorar' };
    const heroi = { x: 12, y: 6, nome: 'ignorar', chat: 'ignorar' };
    const doc = { querySelector: () => ({ innerText: 'Tumba — 5% Falta: Selo Você: ignorar' }) };
    const f = {
        VT_MAPA: { nome: 'Tumba', ks: 2, dungeon: true, dg: { seq: { ids: ['s1'] } },
            blocks: [{ grupo: 'g', x: 30, y: 50 }], armadilhas: [{ ...selo }] },
        VT_MP: { _dbg: () => heroi, _arm: () => [selo], _inim: () => [] },
    };
    return { f, selo, heroi, amostra: () => ler(f, doc) };
}

test('Aprendizado usa o campo de Dungeon visível e ignora iframes inacessíveis', () => {
    const { f } = tumba();
    const frames = [{ get VT_MAPA() { throw Error('domínio externo'); } },
        { ...f, frameElement: { offsetParent: null } }, { VT_MAPA: {}, VT_MP: {} }, f];
    assert.equal(campo({ frames, length: 3 }), null);
    assert.equal(campo({ frames, length: 4 }), f);
});

test('Aprendizado registra o antes e depois, sem copiar dados do jogador ou repetir mapa parado', () => {
    let t = 1000;
    const g = criar(null, () => t);
    const { f, selo, heroi, amostra } = tumba();
    g.registrar(null);
    g.registrar(amostra());
    t += 200;
    g.registrar(amostra());
    assert.equal(g.run.eventos.length, 2);
    assert.deepEqual(g.run.rota, [[0, 0, 24, 12]]);
    t += 200;
    heroi.x += 3;
    selo.ativa = true;
    f.VT_MAPA.blocks.length = 0;
    f.VT_MAPA.dg.seq.ids.push('s2');
    g.registrar(amostra());
    const e = g.run.eventos.at(-1);
    assert.equal(e.x, 30);
    assert.equal(e.ms, 400);
    assert.equal(e.objetosAlterados[0][1].ativa, true);
    assert.deepEqual(e.passagens, []);
    assert.deepEqual(g.run.mapas[0].regras.seq.ids, ['s1']);
    assert.deepEqual(e.regras.seq.ids, ['s1','s2']);
    assert.equal(g.run.eventos[1].objetos[0].ativa, false);
    assert(!JSON.stringify(g.run).includes('ignorar'));
});

test('Aprendizado mantém marcadores, pausa, retorno à aba e saída do campo', () => {
    const { amostra, heroi } = tumba();
    const g = criar();
    g.registrar(amostra());
    g.marcar('marcador');
    g.alternar();
    heroi.y = 22;
    g.registrar(amostra());
    assert.equal(g.run.rota.length, 1);
    g.alternar();
    const novo = criar(JSON.parse(JSON.stringify(g.run)));
    novo.registrar(amostra());
    novo.registrar(null);
    novo.registrar(null);
    assert.equal(novo.run.mapas.length, 1);
    assert.equal(novo.run.rota.length, 2);
    assert.equal(novo.run.eventos.filter(e => e.tipo === 'campo_ausente').length, 1);
    assert(novo.run.eventos.some(e => e.tipo === 'marcador'));
    assert(novo.run.eventos.some(e => e.tipo === 'recarga'));
    assert.equal(novo.emCampo(), false);
});
