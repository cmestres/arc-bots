// Cenários controlados. Orçamento da árvore Arcanista concorre com ranks de ataques e crítico.
const f=require('./unificado/farm');
const custos=[0,1,2,4,6,9];
function avaliar(cl,t,b,lim=4,crit=.40,int=90,area=null){
 const tipo=['','farm','dg','pvp'][b],pl=f.resumoBuild(cl,t,t*100,tipo);
 const todos=f.catalogo[cl].filter(x=>x[2]<=t),ataques=todos.filter(x=>x[5]&&pl.barra.includes(x[1]));
 const criticos=todos.filter(x=>x[4]==='crit');
 const livres=new Set([...ataques,...criticos].map(x=>x[0]));
 const fixos=pl.ate.filter(x=>!livres.has(x[1])&&f.itens[x[1]][1]!=='Arcanista');
 const orc=t*100-1-fixos.reduce((s,x)=>s+x[3],0);
 const curva=(r)=>(1+(r-1)*.1)/(1-(r-1)*.05);
 let d=new Map([[0,0]]);
 for(const x of ataques){
  const prox=new Map(),peso=x[6]&1?(area??[0,1.5,2,1][b]):1;
  for(const [p,v] of d)for(let r=1;r<=lim;r++){
   const custo=p+2**r-1;
   if(custo<=orc)prox.set(custo,Math.max(prox.get(custo)||0,v+x[5]*curva(r)*peso));
  }
  d=prox;
 }
 const pontos=[...d.keys()];
 const best=Array.from({length:orc+1},(_,n)=>Math.max(0,...pontos.filter(x=>x<=n).map(x=>d.get(x))));
 const crits=[];
 function rec(i,p,c,m){
  if(i===criticos.length){crits.push([p,c,m]);return;}
  const tier=criticos[i][2];
  for(let k=0;k<=lim;k++)rec(i+1,p+2**k-1,c+k*[0,.01,.012,.015][tier],m+k*(cl==='lutador'?[0,.05,.06,.075]:[0,.06,.07,.085])[tier]);
 }
 rec(0,0,crit,.50);
 // Pares fluxo/barreira. Barreira não soma dano, mas conta como requisito.
 const resultados={};let vencedor={valor:0};
 for(let mente=0;mente<=5;mente++)for(let fluxo=0;fluxo<=5;fluxo++)
 for(let poder=0;poder<=5;poder++)for(let barreira=0;barreira<=5;barreira++)for(let temp=0;temp<=1;temp++){
  const ini=custos[mente]+custos[fluxo],pre=ini+custos[poder]+custos[barreira],p=pre+temp*5;
  if((ini<8&&(poder||barreira))||(temp&&pre<20)||p>orc-ataques.length)continue;
  const div=1+.4*Math.min(2,int*.02+fluxo*.05+temp*.1);
  const fator=div*(1+poder*.02+temp*.08);
  let valor=0;
  for(const [g,c,m] of crits){
   const teto=orc-p-g;
   if(teto<0)continue;
   valor=Math.max(valor,best[teto]*(1+Math.min(1,c+.01*mente)*(m+.05*mente))*fator);
  }
  const x={valor,p,mente,fluxo,poder,barreira,temp};
  if(valor>vencedor.valor)vencedor=x;
  if(valor>(resultados[p]?.valor||0))resultados[p]=x;
  if(mente===5&&fluxo===2&&poder===5&&barreira===0&&temp===1)resultados.nucleo=x;
  if(!fluxo&&!poder&&!barreira&&!temp)resultados['m'+mente]=x;
 }
 const r=id=>pl.ranks[id]||0;
 let c=crit,m=.50;
 for(const x of criticos){
  c+=r(x[0])*[0,.01,.012,.015][x[2]];
  m+=r(x[0])*(cl==='lutador'?[0,.05,.06,.075]:[0,.06,.07,.085])[x[2]];
 }
 const bruto=ataques.reduce((s,x)=>s+x[5]*curva(r(x[0]))*(x[6]&1?(area??[0,1.5,2,1][b]):1),0);
 const real=bruto*(1+Math.min(1,c+.01*r('a_mente_afiada'))*(m+.05*r('a_mente_afiada')))*
  (1+.4*Math.min(2,int*.02+r('a_fluxo')*.05+r('a_tempestade')*.1))*(1+r('a_poder_arcano')*.02+r('a_tempestade')*.08);
 const preset=+(100*(real/resultados[0].valor-1)).toFixed(2);
 const ganho=k=>resultados[k]?+(100*(resultados[k].valor/resultados[0].valor-1)).toFixed(2):null;
 return {cl,t,b,preset,orc,ranks:lim,m2:ganho('m2'),m5:ganho('m5'),arc25:ganho('nucleo'),melhor:ganho(vencedor.p),p:vencedor.p,distribuicao:[vencedor.mente,vencedor.fluxo,vencedor.poder,vencedor.barreira,vencedor.temp].join('/')};
}
module.exports={avaliar};
if(require.main===module){
 const linhas=[];
 for(const b of [1,2,3])for(const t of [1,2,3])for(const cl of Object.keys(f.nomes))for(const lim of [4,5])linhas.push(avaliar(cl,t,b,lim));
 console.table(linhas.filter(x=>x.b===2&&x.ranks===4));
 require('fs').writeFileSync('arcanista.json',JSON.stringify(linhas));
}
