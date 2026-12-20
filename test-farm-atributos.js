const assert=require('node:assert/strict'),farm=require('./unificado/farm');
global.ARCPrepararBuild=require('./unificado/builds');
async function teste(modo,cl,interrompe=false,diverge=false,misto=false){
 let pontos=misto?4:87,aberto=false,int=misto?95:50,vit=2,draft=0,sel='',habilidades=0,hab=false,confirmacoes=0,box=null;
 let livre=true;
 const inicial={int,vit},cfg={presetFarm:modo,builds:{upar:1}};
 const rt={config:cfg,core:{buildAtiva:()=>1,bloqueado:()=>false},canAct:m=>m===(misto?"chefesXP":"upar"),emEncontro:()=>false,motores:{chefesXP:{permitido:()=>livre}},buildNecessaria:()=>1};
 const el=(text,click,disabled=false)=>({text,innerText:text,click,disabled});
 const alvo=()=>int<95?'Inteligência':'Vitalidade';
 const linhas=['Inteligência','Vitalidade'].map(nome=>({querySelector:k=>({
   '.ric-an':el(nome),'.ric-av b':el(String(nome==='Inteligência'?int:vit)),
   '.ric-av-mais':draft&&sel===nome?el('+'+draft):null,
   '.ric-mais':el('',()=>{assert.equal(alvo(),nome);sel=nome;draft++;if(interrompe==='favorito')livre=false;else if(interrompe)cfg.presetFarm='manual';})
 })[k]}));
 global.ArcChar={activeKey:()=>cl,buildsOf:()=>({ativo:diverge?1:0}),heroTier:()=>3,skillLevelOf:()=>0,masteryLevelOf:()=>0};
 global.arcUI={charInfo:()=>({attrs:[{nome:'Inteligência',v:int}],stats:[{id:'vc',v:(1+int*.02).toFixed(2)+'x'}]})};
 const abas=['I','II','III','IV'].map((text,i)=>({...el(text),classList:{contains:()=>i===3}}));
 const id=farm.rotaBuild(cl,3,1)[0][1];
 global.document={querySelectorAll:k=>k==='.ric-atrib .ric-lin'?linhas:k==='.rhb-aba'?abas:[],querySelector:k=>{
  if(k.includes('data-rhbid'))return {querySelector:s=>s==='.rhb-mais'?{title:'Evoluir — custa 1 ponto + 150 de ouro',click(){
    assert(k.includes(id));
    box={innerText:'Evoluir custa ouro a partir de agora · o ouro gasto não volta',querySelector:()=>el('✔ Entendi, continuar',()=>{habilidades++;box=null;})};
  }}:el(habilidades+'/5')};
  return {
   '#ricOverlay':aberto||null,'.ric-atrib':aberto||null,'#cfmBox':box,
   '.rav-t[data-k="attr"]':pontos?el('',()=>{aberto=true;}):null,
   '.ric-info .ric-x':el('',()=>{aberto=false;}),
   '.ric-atrib .ric-rod':el('Pts. rest.: '+(pontos-draft)),
   '.ric-atrib .ric-ok':el('Confirmar (+'+draft+')',()=>{
    assert(draft>0&&draft<=25);confirmacoes++;
    if(sel==='Inteligência')int+=draft;else vit+=draft;
    pontos-=draft;draft=0;
   },draft===0),
   '.rav-t[data-k="skill"]':el('1',()=>{hab=true;}),
   '#rhbOverlay':hab||null,'.rhb-build.is-on':{dataset:{i:'0'}},
   '.rhb-pts b':el(String((misto?8:1)-habilidades)),'.rhb-x':el('',()=>{hab=false;})
  }[k]||null;
 }};
 await farm.executar({rt,txt:e=>e?.text||'',visivel:Boolean,espera:async()=>{},nivel:()=>misto?235:88,tier:()=>3,log(){},abrirAba:async()=>true});
 if(modo==='farm'&&!interrompe&&!diverge){
  assert.deepEqual({int,vit,pontos,habilidades,confirmacoes},misto?{int:95,vit:6,pontos:0,habilidades:1,confirmacoes:1}:{int:95,vit:44,pontos:0,habilidades:1,confirmacoes:4});
 }else{assert.deepEqual({int,vit},inicial);assert.equal(habilidades,0);}
}
(async()=>{
 for(const cl of Object.keys(farm.nomes))await teste('farm',cl);
 await teste('farm','lutador',false,false,true);
 await teste('farm','lutador','favorito',false,true);
 await teste('manual','lutador');await teste('farm','lutador',true);await teste('farm','lutador',false,true);
 console.log('OK · 87 atributos por classe, prévia separada, confirmação de ouro, Manual, interrupção e build divergente');
})().catch(e=>{console.error(e);process.exitCode=1});
