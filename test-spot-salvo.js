const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/ARC-Bot-de-Upar.user.js','utf8');
const inicio=src.indexOf('function spotSalvoNesteMapa'),fim=src.indexOf('// ===================== COMBATE',inicio);
const codigo=src.slice(inicio,fim);
function setup(){
 let pos=[0,0],nome='Bambuzal Prateado',recente=true,perto=[],generico=0;
 const chamadas=[],logs=[];
 const x={MAPAS:[['portal25','Bambuzal Prateado',31,35],['portal26','Retiro dos Anciãos',36,39]],
  RT:{core:{cfg:{farmPocoesSpot:{mapa:'portal25',x:120,y:130}}}},spot:{mapa:'',lista:[],i:0,desde:0,xp0:0,melhor:0},estranhoDesde:0,ultimoXpEm:0,
  mapaAtual:()=>pos[0]+','+pos[1]+nome,naArenaChefe:()=>false,posicao:()=>pos,xpTotal:()=>100,pode:()=>true,log:t=>logs.push(t),
  irAteCoordenada:async(a,b)=>{chamadas.push([a,b]);pos=[a,b];},espera:async()=>{},calcularSpots:()=>{generico++;return[{x:10,y:20,n:5}];},
  listaRecente:()=>recente,jogadoresPerto:()=>perto,proximoSpotLivre:(de=-1)=>de===0?-1:0,segueGrupo:()=>false,escolherSpotSemVaga:()=>0};
 vm.runInNewContext(codigo,x);
 return {x,chamadas,logs,setPos:v=>{pos=v;},setMapa:v=>{nome=v;},setRecente:v=>{recente=v;},setPerto:v=>{perto=v;},generico:()=>generico};
}
(async()=>{
 let h=setup();h.setRecente(false);assert.equal(await h.x.cuidarDoSpot(),true);
 assert.deepEqual(h.chamadas,[[120,130]]);assert.equal(h.x.spot.salvo,true);assert.equal(h.generico(),0);
 h.setPerto(['Hitmaker']);assert.equal(await h.x.cuidarDoSpot(),false);assert.equal(h.chamadas.length,1,'disputa não remove do spot salvo');
 h.x.RT.core.cfg.farmPocoesSpot={mapa:'portal25',x:140,y:150};await h.x.cuidarDoSpot();assert.deepEqual(h.chamadas.at(-1),[140,150]);
 h=setup();h.setMapa('Retiro dos Anciãos');await h.x.cuidarDoSpot();assert.equal(h.generico(),1);assert.equal(h.x.spot.salvo,undefined);assert.deepEqual(h.chamadas.at(-1),[10,20]);
 h=setup();await h.x.cuidarDoSpot();h.x.RT.core.cfg.farmPocoesSpot=null;h.setPos([0,0]);await h.x.cuidarDoSpot();assert.equal(h.generico(),1,'remover o salvo restaura o automático');
 h=setup();h.x.RT.core.cfg.farmPocoesSpot={mapa:'portal25',x:null,y:130};await h.x.cuidarDoSpot();assert.equal(h.generico(),1,'coordenada inválida usa automático');
 h=setup();h.setMapa('Praça');await h.x.cuidarDoSpot();assert.deepEqual(h.chamadas,[]);
 console.log('OK · spot salvo no mapa, permanência, disputa, coordenadas e retomada automática');
})().catch(e=>{console.error(e);process.exitCode=1});
