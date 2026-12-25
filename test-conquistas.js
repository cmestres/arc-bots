const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/ARC-Bot-de-Upar.user.js','utf8');
const inicio=src.indexOf('// ===================== CONQUISTAS'),fim=src.indexOf('// ===================== EQUIPAR O MELHOR',inicio);
const codigo=src.slice(inicio,fim);
function cenario(opcoes={}){
 let gold=0,fx=false,bauPronto=false,bauPego=false,aberturas=0,aba='evo';
 const pontos=opcoes.pontos===undefined?100:opcoes.pontos;
 const prontas=opcoes.prontas;
 const cats=opcoes.cats||[{k:'evo',tem:true},{k:'jogo',tem:false}];
 const clicks=[],logs=[];
 const win={hidden:true,querySelectorAll(sel){return sel==='.rcq-cat'?cats.map(catEl):[];},querySelector(sel){
  if(sel==='.rcq-lcab .rcq-btn.ouro')return tudoEl;
  if(sel==='.rcq-bau.tem')return bauPronto&&!bauPego?bauEl:null;
  if(sel==='.rcq-x')return xEl;
  return null;
 }};
 function catEl(c){return {id:'cat:'+c.k,querySelector(sel){return sel==='.rcq-dot'&&c.tem?{}:null;},onclick(){aba=c.k;tudoEl.disabled=!c.tem;}};}
 const tudoEl={id:'tudo',disabled:true,onclick(){const c=cats.find(x=>x.k===aba);if(c&&c.tem){c.tem=false;fx=true;if(pontos>=100)bauPronto=true;}}};
 const fxEl={id:'fx',onclick(){fx=false;}};
 const bauEl={id:'bau',onclick(){bauPego=true;bauPronto=false;gold+=500;fx=true;}};
 const xEl={id:'x',onclick(){win.hidden=true;}};
 const conq={abrir(){aberturas++;win.hidden=false;},fechar(){win.hidden=true;}};
 if(prontas!==undefined)conq.prontas=()=>prontas;
 const x={unsafeWindow:{ARC_CONQ:conq},
  document:{getElementById:id=>id==='rcqWin'?win:null,querySelector:sel=>sel==='.elo-unlock'&&fx?fxEl:null},
  VTAHK:{clique(el){clicks.push(el.id);el.onclick&&el.onclick();}},
  espera:async()=>{},ouro:()=>gold,log:m=>logs.push(m),fmt:n=>String(n)};
 vm.runInNewContext(codigo,x);
 return {x,clicks,logs,get abatido(){return win.hidden;},get gold(){return gold;},aberturas:()=>aberturas};
}
(async()=>{
 let h=cenario({prontas:2});
 assert.equal(await h.x.resgatarConquistas(),true);
 assert.deepEqual(h.clicks,['cat:evo','tudo','fx','bau','fx','x']);
 assert.equal(h.gold,500);assert.equal(h.abatido,true,'fecha a janela');
 assert.ok(h.logs.some(m=>/1 categoria\(s\) coletada\(s\) e 1 baú\(s\) de nível · \+500 de ouro/.test(m)));
 h=cenario({prontas:0});
 assert.equal(await h.x.resgatarConquistas(),false);
 assert.equal(h.aberturas(),0,'sem conquista pronta não abre a janela');
 h=cenario({prontas:1,cats:[{k:'evo',tem:false}]});
 assert.equal(await h.x.resgatarConquistas(),false);
 assert.deepEqual(h.clicks,['x'],'nada pronto: só abre e fecha');
 assert.equal(h.abatido,true);
 h=cenario({prontas:1,cats:[{k:'evo',tem:true}],pontos:50});
 assert.equal(await h.x.resgatarConquistas(),true);
 assert.deepEqual(h.clicks,['cat:evo','tudo','fx','x'],'sem pontos suficientes não abre o baú');
 assert.equal(h.gold,0);
 console.log('OK · conquistas: coleta por categoria, baú de nível com ouro, fecha FX e janela, respeita prontas');
})().catch(e=>{console.error(e);process.exitCode=1});
