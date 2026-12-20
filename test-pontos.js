const assert = require('node:assert/strict');
const src = require('node:fs').readFileSync('ARC-Bot-de-Upar.user.js','utf8');
const guard = src.slice(src.indexOf('function buildDeUp()'),src.indexOf('async function distribuirAtributos'));
assert.match(src,/if \(globalThis\.ARCCompletoFarm\?\.podeDistribuir.*await distribuirHabilidades/);
function permitido(t, build=1, classe='arqueira', modo='upar', alvo=1, presetFarm='original') {
    const abas=['I','II','III','IV'].map((s,i)=>({s,classList:{contains:()=>i>=t}}));
    const doc={querySelectorAll:()=>abas,querySelector:()=>({dataset:{i:String(build-1)}})};
    const rt={config:{presetFarm},canAct:m=>m===modo,buildNecessaria:()=>alvo,core:{buildAtiva:()=>1}};
    return Function('RT','classeCache','PERFIS','document','txt','tier',guard+';return pontosPermitidos()')(rt,classe,{arqueira:{}},doc,a=>a.s,()=>t);
}
for (const t of [1,2]) assert.equal(permitido(t),true);
for (const args of [[0],[3],[4],[1,2],[2,1,''],[2,1,'desconhecida'],[2,1,'arqueira','mapa'],[2,1,'arqueira','upar',2]]) assert.equal(permitido(...args),false);
for (const plano of ['manual','skills','simular','farm']) assert.equal(permitido(1,1,'arqueira','upar',1,plano),false);
console.log('Pontos: 14 cenários OK');
