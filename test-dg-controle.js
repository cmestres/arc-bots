const assert=require('node:assert/strict'), test=require('node:test');
const fs=require('node:fs'), vm=require('node:vm');
const mod=require('./unificado/dg-modelo');
const src=fs.readFileSync(__dirname+'/ARC-Bot-de-Dungeons.user.js','utf8');
function trecho(a,b){ const i=src.indexOf(a),j=src.indexOf(b,i); assert.ok(i>=0 && j>i,a); return src.slice(i,j); }
const m='dungeon_tumba', pos=(x,y=40)=>({m,x,y});
const run={formato:'arc-dungeon-v1',mapas:[{nome:m,dungeon:true}],rota:[[0,0,10,40],[100,0,40,40],[200,0,80,40],[300,0,100,40]],
  eventos:[{tipo:'estado',ms:100,mapa:0,objetosAlterados:[[0,{t:'alavanca',id:'A',ativa:true}]]},
  {tipo:'estado',ms:200,mapa:0,quebrasFeitas:['Q']}]};
test('preserva alavanca em movimento e destruição na exportação',()=>{
 const modelo=mod.importar(mod.exportar(mod.criarModelo(run)));
 assert.deepEqual(modelo.passos.filter(p=>p.obj).map(p=>p.obj.id),['A','Q']);
});
test('ida e volta em linha reta preservam o extremo',()=>{
 const modelo=mod.criarModelo({...run,eventos:[],rota:[[0,0,10,0],[100,0,150,0],[200,0,10,0]]});
 assert.equal(modelo.passos[1].x,150);
});
test('cruzamento e botão ausente não permitem saltar etapas',()=>{
 let t=0; const r=mod.criarReprodutor({passos:[{...pos(0),b:'Entrar'},pos(120),pos(15)]},()=>t);
 const C={M:{nome:m},px:0,py:40}, api={segura(){},botao:()=>false};
 for(let i=0;i<4;i++){r.passo(C,api); t+=800;}
 assert.equal(r.ressincronizar({...C,px:120}),0);
 api.botao=()=>true; r.passo(C,api);t+=750;r.passo(C,api); assert.equal(r.indice(),1);
});
test('não avança sem sinal do objetivo correto',()=>{
 const r=mod.criarReprodutor({passos:[{...pos(0),obj:{id:'Q',t:'quebra'}},pos(10)]});
 const C={M:{nome:m},px:0,py:40},api={segura(){},confirmado:()=>false};
 assert.equal(r.passo(C,api),'objetivo'); assert.equal(r.indice(),0);
 api.confirmado=o=>o.id==='Q'; r.passo(C,api); assert.equal(r.indice(),1);
});
function palco(){
 const D={quebras:new Map(),ignora:new Map(),feitos:new Set(),modelo:{passos:[pos(0),pos(80)]},repro:{indice:()=>1}};
 const C={M:{nome:m,blocks:[],armadilhas:[]},base:{blocks:[]},mini:{pontos:[]},dg:{},arm:[],V:{_inim:()=>[]},d:{},px:10,py:40,k:1};
 const x={D,cfg:{dungeon:'tumba'},C,log(){},segura(){},agora:()=>x.t,t:0,
   RT:{pausar:msg=>x.pausa=msg},status:'',hudTxt:()=> 'Tumba do Faraó Esquecido — 29% Moedas 3/8 · Baús 4/10 · Falta: 3 quebráveis, 2 câmaras secretas (há um objeto escondido perto de uma parede) Você',
   gruposAbertos:()=>new Set(),andaAte:()=>true,controlarPeso:()=>true,controlarQuebra:()=>true};
 vm.runInNewContext(trecho('  const DUNGEONS =','  const SUPORTADAS')+
   trecho('  function pct()', '  function hpMax')+trecho('  const idInimigo','  function gruposAbertos')+
   trecho('  function listaAlvos','  function rotaQuebra')+trecho('  function bausHud','  function andaAte')+
   trecho('  function pausarDg','  function passoDg')+trecho('  function confirmado','  const APOIO_MS'),x);
 return x;
}
test('Tumba 29%: reconhece texto do HUD, baús e câmaras',()=>{
 const x=palco(); assert.equal(x.pct(),29); assert.equal(x.bausHud().n,4); assert.equal(x.camarasPendentes(),2);
});
test('baú sem confirmação sai da fila após duas tentativas, sem marcar como feito',()=>{
 const x=palco(),a={t:'bau',id:'B',x:10,y:40,k:'B@10,40'};x.C.arm=[a];
 x.falhaPremio(a);x.t=13000;assert.equal(x.listaAlvos(x.C).length,1);
 x.falhaPremio(a);x.t+=600000;assert.equal(x.listaAlvos(x.C).length,0);assert.equal(x.D.feitos.size,0);
});
test('parede só libera quando a colisão desaparece',()=>{
 const x=palco(),C=x.C;C.base.blocks=[{grupo:'Q'}];C.M.blocks=C.base.blocks;C.arm=[{id:'Q',t:'quebra',x:60,y:40}];
 C.V._inim=()=>[{objeto:true,id:'q:Q',stats:{hp:0},x:60,y:40}];
 assert.ok(!x.observarQuebras(C)[0].confirmado); C.M.blocks=[];assert.ok(x.observarQuebras(C)[0].confirmado);
});
test('modelo antigo: detecta alavanca no segmento e ignora falsa',()=>{
 const x=palco(),C=x.C;C.arm=[{t:'alavanca',id:'F',x:20,y:40},{t:'alavanca',id:'A',x:40,y:40}];C.dg.falsas={F:1};
 assert.equal(x.objetivoDaRota(C,pos(80)),true);assert.equal(x.D.pendente.obj.id,'A');
 C.arm[1].ativa=true;assert.equal(x.objetivoDaRota(C,pos(80)),false);
});
test('andar em círculo não reinicia o tempo de progresso, dano efetivo sim',()=>{
 const x=palco(),C=x.C;let hp=50; C.V._inim=()=>[{id:2,stats:{hp}}];
 for(let i=0;i<120;i++){x.t=i*1000; C.px=i%2*100;assert.ok(!x.vigiarRun(C));}
 hp=40;x.t=120000;assert.ok(!x.vigiarRun(C));hp=50;x.t=240000;assert.ok(x.vigiarRun(C));assert.match(x.pausa,/120 s/);
});

test('Tumba: pesos só entram em ação quando o trajeto se aproxima da estátua',()=>{
 const x=palco(); x.C.arm=[{t:'placa',id:'W1',ativa:false},{t:'empurra',id:'E1',x:1040,y:2960}];
 x.C.px=1126; x.C.py=2946;
 assert.equal(x.objetivoDaRota(x.C,pos(1065,2946)),true);
 assert.equal(x.D.alvo.id,'W1');
});
test('quebrável sem dano: muda o ângulo e interrompe após três posições',()=>{
 const x=palco(); x.C.arm=[{t:'quebra',id:'Q',x:45,y:40}];x.C.d.auto=true;
 let n=0,ataques=0;Object.assign(x,{rotaQuebra:()=>{n++;return {x:10,y:40}},setTimeout:fn=>fn()});
 x.C.V.auto=v=>x.C.d.auto=v;x.RT.atacar=()=>ataques++;
 vm.runInNewContext(trecho('  function controlarQuebra','  function segmentoPeso'),x);
 for(let i=0;i<3;i++){x.controlarQuebra(x.C,{id:'Q'});x.t+=7100;x.controlarQuebra(x.C,{id:'Q'});}
 assert.equal(n,3); assert.equal(ataques,3);assert.match(x.pausa,/intacto/);
});

test('rota sem quebráveis continua sem mapa de paredes',()=>{
 const x=palco(); delete x.D.quebras;
 assert.equal(x.objetivoDaRota(x.C,pos(80)),false);
});