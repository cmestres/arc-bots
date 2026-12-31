const assert = require('node:assert/strict');
const { criarRuntime, normalizarConfig, CHAVE } = require('./unificado/runtime');

const banco = new Map();
const storage = {
    getItem: k => banco.has(k) ? banco.get(k) : null,
    setItem: (k, v) => banco.set(k, String(v)),
    removeItem: k => banco.delete(k),
};
const cfg = {modo:'chefesXP', chefesDinamico:false, chefesFaixas:[{inicio:'21:40',fim:'23:40'}], chefesXPForaPepita:true, builds:{pepita:2,chefesXP:1}};
banco.set(CHAVE, JSON.stringify(cfg));
globalThis.ArcChar = {get:()=>({nick:'Vis'})};
const rt = criarRuntime({storage, timer:fn=>fn()});
const dia = rt.diaBrasilia();
banco.set('arc_pepitas_dia', JSON.stringify({vis:{dia,n:0,ouro:0}}));
const core = {cfg:{ligado:true}, emEncontro:()=>false, bloqueado:()=>false, log:()=>{}, status:()=>{}};
rt.registrarCore(core);
const fora = new Date(dia + 'T12:00:00-03:00');
const dentro = new Date(dia + 'T22:00:00-03:00');
assert.equal(normalizarConfig({modo:'chefesXP'}).chefesXPForaPepita, true);
assert.deepEqual(rt.pepitasHoje(), {n:0, cheio:false});
assert.equal(rt.tickChefesXPPepita(fora), 'iniciar');
assert.equal(JSON.parse(banco.get(CHAVE)).modo, 'pepita');

const rt2 = criarRuntime({storage, timer:fn=>fn()});
rt2.registrarCore(core);
assert.equal(rt2.config.modo, 'pepita');
assert.equal(rt2.tickChefesXPPepita(dentro), 'restaurar');
assert.equal(JSON.parse(banco.get(CHAVE)).modo, 'chefesXP');

const rt3 = criarRuntime({storage, timer:fn=>fn()});
rt3.registrarCore(core);
assert.equal(rt3.config.modo, 'chefesXP');
assert.equal(rt3.config.chefesXPForaPepita, true);
banco.set('arc_pepitas_dia', JSON.stringify({vis:{dia,n:10,ouro:0}}));
assert.equal(rt3.tickChefesXPPepita(fora), '');
banco.set('arc_pepitas_dia', JSON.stringify({vis:{dia,n:2,ouro:0}}));
assert.equal(rt3.tickChefesXPPepita(fora), 'iniciar');
delete globalThis.ArcChar;
console.log('OK: Chefes + Upar minera pepitas fora do horário quando o limite diário não foi atingido');
