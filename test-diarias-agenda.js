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


test('DG em Grupo agendada roda N vezes e devolve o modo de chefes com as opções salvas', () => {
    const banco = new Map();
    const storage = {
        getItem: k => banco.has(k) ? banco.get(k) : null,
        setItem: (k, v) => banco.set(k, String(v)),
        removeItem: k => banco.delete(k),
    };
    banco.set(CHAVE, JSON.stringify({
        modo:'chefesXP', chefesDinamico:true, chefesDinamicoDistribuicao:'aleatorio',
        dgGrupoAgendaAtiva:true, dgGrupoAgendaHora:'00:00', dgGrupoAgendaVezes:2,
        dgGrupoLider:true, dgGrupoNomes:['Vis','Veridius'], dgGrupoTam:4,
    }));
    const rt = criarRuntime({storage, timer: fn => fn()});
    rt.registrarCore({cfg:{ligado:true}, emEncontro:()=>false, bloqueado:()=>false, log:()=>{}, status:()=>{}});
    assert.equal(rt.modoBase(), 'chefesXP');
    assert.equal(rt.tickDgGrupoAgenda(new Date()), true);
    assert.equal(JSON.parse(banco.get(CHAVE)).modo, 'dgGrupo');

    const rt2 = criarRuntime({storage, timer: fn => fn()});
    assert.equal(rt2.modoBase(), 'dgGrupo');
    assert.equal(rt2.config.dgGrupoLider, true);
    assert.deepEqual(rt2.config.dgGrupoNomes, ['Vis','Veridius']);
    assert.equal(rt2.dgGrupoAgendaEmCurso(), true);
    assert.equal(rt2.dgGrupoAgendaVitoria(), true);
    assert.equal(rt2.dgGrupoAgendaProntaParaVoltar(), false);
    assert.equal(rt2.dgGrupoAgendaVitoria(), true);
    assert.equal(rt2.dgGrupoAgendaProntaParaVoltar(), true);
    assert.equal(rt2.dgGrupoAgendaVitoria(), false);
    const antes = rt2.restaurarDgGrupoAgendada();
    assert.equal(antes.modo, 'chefesXP');

    const rt3 = criarRuntime({storage, timer: fn => fn()});
    assert.equal(rt3.config.modo, 'chefesXP');
    assert.equal(rt3.config.chefesDinamico, true);
    assert.equal(rt3.config.dgGrupoLider, true);
    assert.equal(rt3.config.dgGrupoAgendaAtiva, true);
    assert.equal(rt3.config.dgGrupoAgendaVezes, 2);
});

test('Diárias agendadas têm prioridade quando coincidem com a DG em Grupo agendada', () => {
    const banco = new Map();
    const storage = {
        getItem: k => banco.has(k) ? banco.get(k) : null,
        setItem: (k, v) => banco.set(k, String(v)),
        removeItem: k => banco.delete(k),
    };
    banco.set(CHAVE, JSON.stringify({
        modo:'globais', diariasAgendaAtiva:true, diariasAgendaHora:'00:00',
        dgGrupoAgendaAtiva:true, dgGrupoAgendaHora:'00:00', dgGrupoAgendaVezes:1,
    }));
    const rt = criarRuntime({storage, timer: fn => fn()});
    rt.registrarCore({cfg:{ligado:true}, emEncontro:()=>false, bloqueado:()=>false, log:()=>{}, status:()=>{}});
    assert.equal(rt.tickDiariasAgenda(new Date()), true);
    assert.equal(JSON.parse(banco.get(CHAVE)).modo, 'diarias');

    const rt2 = criarRuntime({storage, timer: fn => fn()});
    assert.equal(rt2.modoBase(), 'diarias');
    assert.equal(rt2.tickDgGrupoAgenda(new Date()), false);
    assert.equal(rt2.restaurarDiariasAgendadas().modo, 'globais');

    const rt3 = criarRuntime({storage, timer: fn => fn()});
    rt3.registrarCore({cfg:{ligado:true}, emEncontro:()=>false, bloqueado:()=>false, log:()=>{}, status:()=>{}});
    assert.equal(rt3.tickDgGrupoAgenda(new Date()), true);
    assert.equal(JSON.parse(banco.get(CHAVE)).modo, 'dgGrupo');
});
