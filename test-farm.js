const assert=require('node:assert/strict');
const f=require('./unificado/farm'),rt=require('./unificado/runtime');
assert.equal(rt.normalizarConfig({}).presetFarm,'manual');
assert.equal(rt.normalizarConfig({presetFarm:'dg'}).presetFarm,'manual');
for(const presetFarm of ['manual','farm','skills','joias','pvp'])assert.equal(rt.normalizarConfig({presetFarm}).presetFarm,presetFarm);
let casos=0;
for(const [cl,ts] of Object.entries(f.planos)){
 for(const [t,rota] of Object.entries(ts)){
  const ranks={},trees={},gastos=[0,1,1,2,2,3],ouro=[0,150,250,400,600,900];
  let custo=0,ritmo=false;
  for(const item of rota){
   const [nv,id,r,c,g]=item;
   const [nome,aba]=f.itens[id];
   assert(nv<=100*t && (custo+=c)<nv);
   assert.equal(r,(ranks[id]||0)+1);
   assert.deepEqual(f.proxima(rota,nv,ranks),item);
   if(!ritmo&&id!=='u_ritmo_caca')assert(nv<=5&&r===1&&id.startsWith('vt'));
   if(typeof aba==='number'){assert(aba<=t&&r<=4&&c===2**(r-1)&&g===0)}
   else {
    const spent=trees[aba]||0;
    const fim=['a_tempestade','u_lenda_cacada'].includes(id);
    if(fim)assert(spent>=20&&nv>=40&&r===1);
    else if(id==='u_ima_butim'||id==='a_elemental')assert(spent>=18&&nv>=40);
    else if(['a_poder_arcano','a_barreira','u_toque_brasgor','u_faro_raro'].includes(id))assert(spent>=8&&nv>=25);
    assert(nv>=10&&c===(fim?5:gastos[r])&&g===(fim?2000:ouro[r]));
    trees[aba]=spent+c;
   }
   if(id==='u_ritmo_caca'&&r===5){assert.equal(nv,11+Number(t));ritmo=true;}
   ranks[id]=r;
  }
  assert(ritmo&&ranks.a_fluxo===2&&ranks.a_tempestade===1&&ranks.a_mente_afiada===5&&ranks.a_poder_arcano===5);
  assert.equal(f.proxima(rota,300,ranks),undefined);
  casos++;
 }
}
assert.equal(casos,18);
for(const [i,v,a] of [[89,2.98,'Inteligência'],[90,3,'Vitalidade'],[95,2.9,'Vitalidade'],[83,2.86,'Inteligência'],[0,null,null],[null,1,null],[0,4,null]])assert.equal(f.atributo(i,v),a);
const rt0={config:{presetFarm:'farm'},canAct:m=>m==='upar',buildNecessaria:()=>1,core:{buildAtiva:()=>1,bloqueado:()=>false}};
for(let t=0;t<=4;t++){
 const abas=['I','II','III','IV'].map((nome,i)=>({nome,lock:i>=t}));
 for(let b of ['0','1','2'])assert.equal(f.autorizado(rt0,'farm',t,abas,b),b==='0'&&t>0&&t<4);
 assert(!f.autorizado(rt0,'manual',t,abas,'0'));
 assert(!f.autorizado({...rt0,canAct:()=>false},'farm',t,abas,'0'));
}
console.log('OK: 18 planos, saldos, pré-requisitos, fluxo, teto, builds, troca de modo');

async function testarModo(modo, interromper=false){
 let aberto=false, pontos=4, ranks={}, aba=0, gastos=0;
 const build={dataset:{i:'0'}};
 const botoes=['I','II','III','IV'].map((nome,i)=>({nome,classList:{contains:()=>i===3}}));
 const skill={click(){aberto=true}};
 const ui={
 '#vtCampo':{getAttribute:()=>'?mapa=trilhas&classe=lutador&heroi=x'},
 '.rav-t[data-k="skill"]':skill,
 '.rhb-build.is-on':build,
 '.rhb-x':{click(){aberto=false}},
 };
 global.document={querySelectorAll:s=>s==='.rhb-aba'?botoes:[],querySelector:s=>{
 if(s==='#rhbOverlay')return aberto?{}:null;
 if(s==='.rhb-pts b')return {nome:String(pontos)};
 if(s.includes('data-rhbid')){
   const id=s.split('"')[1];assert.equal(aba,f.itens[id][1]);
   return {querySelector:k=>k==='.rhb-mais'?{title:'Evoluir — custa 1 ponto',click(){pontos--;gastos++;ranks[id]=1}}:{nome:(ranks[id]||0)+'/5'}};
 }
 return ui[s]||null;
 }};
 const params={rt:{...rt0,config:{presetFarm:modo}},txt:e=>e?.nome||'',visivel:Boolean,espera:async()=>{},log:()=>{},nivel:()=>5,tier:()=>3,abrirAba:async re=>{aba=botoes.findIndex(b=>re.test(b.nome))+1;return true}};
 if(interromper)params.espera=async()=>{if(gastos===1)params.rt.config.presetFarm='manual'};
 await f.executar(params);
 assert.equal(aberto,false);assert.equal(gastos,interromper?1:modo==='manual'?0:4);
 if(gastos && !interromper)assert.deepEqual(Object.keys(ranks),['vt3_l_jab','vt2_l_dragao','vt_l_soco','vt_l_pisao']);
}
(async()=>{for(const m of ['manual','skills','farm'])await testarModo(m);await testarModo('farm',true);console.log('VIRUS Nv 5: manual sem gasto e quatro compras corretas em ambiente de teste')})().catch(e=>{console.error(e);process.exitCode=1});

