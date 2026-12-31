const assert = require('node:assert/strict');
const test = require('node:test');
const { criarRuntime, normalizarConfig, MODOS, CHAVE } = require('./unificado/runtime');

test('Rotina completa foi removida e Diárias automáticas preservada', () => {
    assert.equal(MODOS.rotina, undefined);
    const cfg = normalizarConfig({modo:'rotina',rotinaAtividade:'chefesXP'});
    assert.equal(cfg.modo, 'chefesXP');
    const d = normalizarConfig({modo:'dungeon',diariasAgendaAtiva:true,diariasAgendaHora:'21:40'});
    assert.equal(d.modo, 'dungeon');
    assert.equal(d.diariasAgendaAtiva, true);
    assert.equal(d.diariasAgendaHora, '21:40');
});

test('Diárias agendadas rodam o modo Diárias e voltam à função anterior', () => {
    const banco = new Map();
    const storage = {
        getItem: k => banco.has(k) ? banco.get(k) : null,
        setItem: (k, v) => banco.set(k, String(v)),
        removeItem: k => banco.delete(k),
    };
    banco.set(CHAVE, JSON.stringify({modo:'dungeon',diariasAgendaAtiva:true,diariasAgendaHora:'00:00'}));
    const rt = criarRuntime({storage, timer: fn => fn()});
    rt.registrarCore({cfg:{ligado:true}, emEncontro:()=>false, bloqueado:()=>false, log:()=>{}, status:()=>{}});
    assert.equal(rt.modoBase(), 'dungeon');
    assert.equal(rt.tickDiariasAgenda(new Date()), true);
    assert.equal(JSON.parse(banco.get(CHAVE)).modo, 'diarias');

    const rt2 = criarRuntime({storage, timer: fn => fn()});
    assert.equal(rt2.config.modo, 'diarias');
    assert.equal(rt2.diariasFase(), 'pesca');
    const antes = rt2.restaurarDiariasAgendadas();
    assert.equal(antes.modo, 'dungeon');

    const rt3 = criarRuntime({storage, timer: fn => fn()});
    assert.equal(rt3.config.modo, 'dungeon');
    assert.equal(rt3.config.diariasAgendaAtiva, true);
    assert.equal(rt3.config.diariasAgendaHora, '00:00');
});
