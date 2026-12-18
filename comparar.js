const f=require('./unificado/farm');
function comparar(cl,t,b){
 const plano=f.rotaBuild(cl,t,b),r=Object.fromEntries(plano.map(x=>[x[1],x[2]]));
 const skills=f.catalogo[cl].filter(x=>r[x[0]]),atk=skills.filter(x=>x[5]);
 const coef=x=>x[5]*(1+.1*(r[x[0]]-1))/(1-.05*(r[x[0]]-1));
 const dps=atk.sort((a,b)=>coef(b)-coef(a)).slice(0,7).reduce((v,x)=>v+coef(x),0);
 const ref=skills.filter(x=>x[4]==='reforço').at(-1);
 const bonus=ref&&!(ref[2]===1&&['lutador','cavaleiro'].includes(cl))?([0,5,6,8][ref[2]]+r[ref[0]]-1)*.01:0;
 const arc=1+.02*(r.a_poder_arcano||0)+.08*(r.a_tempestade||0);
 let c=.4+(r.a_mente_afiada||0)*.01,dc=.5+(r.a_mente_afiada||0)*.05;
 for(const x of skills.filter(x=>x[4]==='crit')){
  c+=r[x[0]]*[0,.01,.012,.015][x[2]];
  dc+=r[x[0]]*(cl==='lutador'?[0,.05,.06,.075]:[0,.06,.07,.085])[x[2]];
 }
 const conj=Math.min(3,1+1.8+.05*(r.a_fluxo||0)+.1*(r.a_tempestade||0));
 return dps*arc*(1+bonus)*(1+Math.min(c,1)*dc)*(1+.4*(conj-1));
}
const indice={};
for(const c in f.nomes)for(let t=1;t<=3;t++){
 let val=[1,2,3].map(b=>comparar(c,t,b));
 indice[c+t]=val.map(x=>+(x*100/val[0]).toFixed(1));
}
console.log(indice);
require('fs').writeFileSync('indice.json',JSON.stringify(indice));
