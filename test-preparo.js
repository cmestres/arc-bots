const assert=require('node:assert/strict');
const farm=require('./unificado/farm'),api=require('./unificado/builds');
const {avaliar}=require('./comparar-arcanista');
const slots={farm:1,dg:2,pesca:2,pvp:3,voltar:1};
function ambiente(cl,t,tipo,opts={}){
 let aberto=false,ativo=false,pergunta=false,aba=1,cfm=null,compras=0,zero=0,saldo=t*100-1;
 const estado={},b=slots[tipo],pl=farm.resumoBuild(cl,t,opts.so?51:saldo+1,tipo);
 const el=(innerText,click,classes=()=>false)=>({innerText,click,classList:{contains:classes},getAttribute:()=>null,querySelector:()=>null});
 const abas=[1,2,3,4,...new Set(Object.values(farm.itens).map(x=>x[1]).filter(x=>typeof x==='string'))].map(a=>
  el(typeof a==='string'?'II '+a:'I II III IV'.split(' ')[a-1],()=>{aba=a},k=>k==='is-on'?aba===a:k==='is-lock'&&a>t));
 const slot=el('B',()=>{pergunta=true},k=>k==='is-on'?ativo:k===opts.bloq);
 const caixa={querySelector:s=>({
  '.rbp-tit':el('Build vazia'),'.rbp-txt':el('A Build '+(opts.errado||b)+' está vazia. Começar do zero ou copiar a atual?'),
  'button.rbp-zero':el('Começar do zero',()=>{pergunta=false;ativo=true;zero++})
 })[s]};
 function linha(id){
  const [nome,a]=farm.itens[id];if(a!==aba)return null;
  return {querySelector:s=>{
   if(s==='.rhb-lv,.rmm-lv')return el((estado[id]||0)+'/5');
   assert.equal(s,'.rhb-mais');
   const [,i,r,c,g]=pl.ate[compras];assert.equal(i,id);
   const concluir=()=>{cfm=null;estado[i]=r;saldo-=c;compras++};
   const mais=el('+',()=>{
    if(c===5||r===5)cfm={innerText:'rank máximo de '+nome+'. Pedra de Maestria',querySelector:()=>el('✔ Fechar no máximo',concluir)};
    else concluir();
   });
   mais.title='Evoluir — custa '+(opts.preco||c)+' pontos + '+g.toLocaleString('pt-BR')+' de ouro';
   return mais;
  }};
 }
 const hab=el('',()=>{aberto=true}),habOculto={...el('',()=>{throw Error('Habilidades oculto')}),visivel:false};
 const doc={querySelectorAll:s=>s==='.rhb-aba'?abas:s==='.rtp-hab'?[habOculto,hab]:[],querySelector:s=>{
  const id=s.match(/data-rhbid="([^"]+)"/)?.[1];if(id)return linha(id);
  return ({'#vtCampo':{getAttribute:()=>'?classe='+cl+'&heroi=1'},'.rpv-par':el('Nv '+t*100),
   '.rtp-hab':habOculto,'#rhbOverlay':aberto||null,['.rhb-build[data-i="'+(b-1)+'"]']:aberto?slot:null,
   '.rhb-build.is-on':ativo?slot:null,'#rhbBuildPerg':pergunta?caixa:null,'.rhb-pts b':el(String(saldo)),'#cfmBox':cfm})[s]||null;
 }};
 const rt={core:{cfg:{ligado:true},bloqueado:()=>false},emEncontro:()=>false,pausar(){this.core.cfg.ligado=false},log(){}};
 return {run:()=>api.aplicar({doc,rt,farm,tipo,soProfissao:opts.so,visivel:e=>!!e&&e.visivel!==false,esperar:async()=>{},notificar(){},cancelado:()=>compras===opts.parar}),
  estado,check(){assert.equal(zero,1);assert.equal(rt.core.cfg.ligado,false);assert.equal(compras,tipo==='voltar'?0:pl.ate.length);if(tipo!=='voltar')assert.deepEqual(estado,pl.ranks)}};
}
(async()=>{
 for(const cl of Object.keys(farm.nomes))for(let t=1;t<=3;t++){
  for(const tipo of ['farm','dg','pesca','pvp']){
   const env=ambiente(cl,t,tipo);await env.run();env.check();await env.run();env.check();
   if(slots[tipo]===2){
    const s=farm.resumoBuild(cl,t,51,tipo);
    assert.equal(s.ouro,13500);assert.deepEqual(Object.values(s.resumo),[50]);
    assert.throws(()=>api.planoPendente(farm,cl,t,51,tipo==='dg'?'pesca':'dg',s.ranks),/já tem pontos/);
   }
  }
  for(const crit of [.1,.4])for(const area of [1,2]){
   const x=avaliar(cl,t,2,5,crit,90,area);
   if(t>1){assert.equal(x.p,25);assert(x.preset>20);}
   else if(crit===.4)assert.equal(x.p,10);
   assert(x.melhor>=x.preset);
  }
 }
 const sim=(tipo,opts)=>ambiente('lutador',1,tipo,opts);
 for(const tipo of ['dg','pesca']){const e=sim(tipo,{so:true});await e.run();e.check();}
 const v=sim('voltar',{});await v.run();v.check();
 for(const [tipo,opts,erro] of [['dg',{errado:3},/Pergunta/],['pvp',{bloq:'is-vip'},/VIP/],['dg',{bloq:'is-espera'},/recarga/],['dg',{preco:9},/Custo/]]){
  const e=sim(tipo,opts);await assert.rejects(e.run(),erro);assert.deepEqual(e.estado,{});
 }
 const opts={parar:3},p=sim('pesca',opts);await assert.rejects(p.run(),/interrompida/);delete opts.parar;await p.run();p.check();
 assert.equal(api.confirma({innerText:'Excluir',querySelector:()=>({innerText:'Confirmar'})},'X',5,3,true),null);
 console.log('72 preparações e repetições, 72 cenários de dano, retorno, conflitos, recarga, VIP, custo e retomada OK');
})().catch(e=>{console.error(e);process.exitCode=1});
