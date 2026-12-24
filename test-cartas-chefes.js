const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/ARC-Bot-Completo.user.js','utf8');
const trecho=src.slice(src.indexOf('    const vagasInvocacao ='),src.indexOf('    // ===================== COMPRA DE POÇÕES NO MAGNUS'));
let tempo=10000,modo='upar',sala='portal25',ativo=null,hp=90,lib=true,chefe=false;
const slots=['a','b','c'],estado={},acoes=[];
const botoes=slots.map((inv,i)=>({dataset:{slot:'x'+(i+1),inv},classList:{contains:()=>false},querySelector:()=>null}));
const x={cfg:{ligado:true,usarSkills:true,buffs:'Z',skills:'Q'},captchaDesde:0,comprando:false,
 RT:{atividadeAtual:()=>modo},Date:{now:()=>tempo},pode:()=>true,soAutomatico:()=>false,SKILL_GAP_MS:100,
 JOGO:{ARC_INVOCA:{ativo:()=>ativo,estado:k=>estado[k]},ARC_PLAZA:{room:()=>sala},ARC_CAMPO_VT:true,
 ARC_VTCACA:{chefeMapa:()=>chefe},arcCartasLib:()=>lib,ArcChar:{grimInv:()=>slots}},
 porcentagem:()=>hp,visivel:b=>!b.hidden,todos:()=>botoes,clicar:b=>{acoes.push(b.dataset.inv);return true},
 mapearHabilidades:()=>new Map([['Q',{dataset:{inv:'Q'}}]]),lista:s=>s.split(','),evento:e=>{throw Error(e)}};
vm.runInNewContext(trecho,x);
const ciclo=(alvo,ms=3100)=>{tempo+=ms;x.usarHabilidades();assert.deepEqual(acoes.splice(0),[alvo])};
ciclo('a');ciclo('Q',100);ativo='a';ciclo('Q');ativo=null;
botoes[0].dataset.invEst='on';ciclo('Q');botoes[0].dataset.invEst='cd';ciclo('b');
estado.b={ativo:false};ciclo('c');estado.c={ativo:false};ciclo('Q');
delete botoes[0].dataset.invEst;estado.a={ativo:false};ciclo('Q');delete estado.a;ciclo('a');
for(const prop of ['hidden','disabled']){botoes[0][prop]=true;ciclo('Q');botoes[0][prop]=false}
slots[0]='';ciclo('Q');slots[0]='a';hp=0;ciclo('Q');hp=90;
lib=false;ciclo('Q');lib=true;x.captchaDesde=1;ciclo('Q');x.captchaDesde=0;
for(const m of ['dungeon','mineracao','pesca','sobrevivencia']){modo=m;ciclo('Q')}
modo='chefesXP';for(const r of ['pvp1','arena_1','duelo_1','castelo_cla','']){sala=r;ciclo('Q')}
modo='globais';sala='chefe_teste';ciclo('a');modo='mapa';sala='';chefe=true;ciclo('a');
x.cfg.ligado=false;assert.equal(x.usarCartaPronta(),false);x.cfg.ligado=true;
x.cfg.usarSkills=false;assert.equal(x.usarCartaPronta(),false);
console.log('OK · cartas 0, - e =, recarga, rotação, bloqueios e continuidade das habilidades');
