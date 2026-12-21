'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {metricas,projecao,conferir}=require('./avaliacao');
const {minutos,resumirARC}=require('./laboratorio');
const {relatorio,consolidar,conferirFonte}=require('./evidencias.cjs');
const ref=require('./referencia.json');
const perto=(a,b)=>assert.ok(Math.abs(a-b)<1e-12);
test('reprodução integral da evidência publicada',()=>{
  const salvo=require('./resultado.json');
  assert.deepEqual(relatorio(),salvo);
  assert.deepEqual(JSON.parse(JSON.stringify(relatorio())),salvo);
});
test('as nove referências falham individualmente quando alteradas',()=>{
  const linhas=Array(13943).fill('');
  for(const [i,s] of Object.entries(ref)) linhas[i-1]=s;
  assert.equal(conferirFonte(linhas.join('\r\n')),9);
  for(const i of Object.keys(ref)){
    const alterada=linhas.slice(); alterada[i-1]+='!';
    assert.throws(()=>conferirFonte(alterada.join('\n')),new RegExp(i));
  }
});
test('limites de minuto por 24 horas, incluindo a duração mínima',()=>{
  assert.equal(minutos(0),1);
  for(let n=1;n<=1440;n++){
    const limite=n*60000+30000;
    assert.equal(minutos(limite-1),n);
    assert.equal(minutos(limite),n+1);
    assert.equal(minutos(limite+1),n+1);
  }
});
test('histórico de 0 a 150, dados legados e total acumulado',()=>{
  for(let n=0;n<=150;n++){
    const chefes=Object.freeze(Array.from({length:n},()=>Object.freeze({pct:10})));
    for(const valor of [undefined,null,-1,0,n,n+7,1.5,'80']){
      const r=resumirARC(Object.freeze({inicio:0,chefes,chefesTotal:valor}),1);
      assert.equal(r.total,valor===n+7?n+7:n);
      assert.equal(r.retidos,Math.min(n,50));
      assert.equal(r.ausentes,r.total-r.retidos);
      assert.equal(r.media,n?'10.0%':'–');
    }
  }
});
test('média preserva apenas danos positivos recentes',()=>{
  const chefes=[{pct:999},...Array.from({length:47},()=>({pct:0})),{}, {pct:5},{pct:8}];
  assert.equal(resumirARC({inicio:0,chefes},1).media,'6.5%');
});
test('rejeita entradas incompatíveis antes de calcular média',()=>{
  for(const c of [null,{pct:'4'},{pct:Infinity},{pct:NaN}])
    assert.throws(()=>resumirARC({inicio:0,chefes:[c]},1),TypeError);
});
test('3125 matrizes pequenas, denominadores e limites de Wilson',()=>{
  for(let i=0;i<3125;i++){
    const [vp,fp,vn,fn,inc]=[1,5,25,125,625].map(x=>Math.floor(i/x)%5);
    const n=vp+fp+vn+fn;
    const m=Object.values(metricas({vp,fp,vn,fn,inc}));
    const esperado=[[n,n+inc],[vp,vp+fn],[fp,fp+vn],[vp,vp+fp],[vn,vn+fp],[vp+vn,n]];
    m.forEach((v,j)=>{
      const [x,d]=esperado[j];
      if(!d) return assert.equal(v,null);
      perto(v.p,x/d);
      assert.ok(v.inf>=0&&v.inf<=v.p&&v.p<=v.sup&&v.sup<=1);
      if(!x) assert.equal(v.inf,0);
      if(x===d) assert.equal(v.sup,1);
    });
    if(fp+vn) perto(m[2].p+m[4].p,1);
  }
});
test('Wilson contra valores de referência de 0, 5 e 10 em 10',()=>{
  for(const [vp,inf,sup] of [[0,0,0.2775328],[5,0.2365931,0.7634069],[10,0.7224672,1]]){
    const m=metricas({vp,fp:0,vn:0,fn:10-vp,inc:0}).Sensibilidade;
    assert.ok(Math.abs(inf-m.inf)<1e-6&&Math.abs(sup-m.sup)<1e-6);
  }
});
test('contagens inválidas e soma insegura',()=>{
  for(const vp of [-1,'1',null,1.2,Infinity,NaN,Number.MAX_SAFE_INTEGER])
    assert.throws(()=>metricas({...projecao(1),vp}));
});
test('projeção em 101 prevalências, com precisão monotônica',()=>{
  let anterior=-1;
  for(let p=0;p<=100;p++){
    const c=projecao(p),m=metricas(c);
    if(p>0) perto(m.Sensibilidade.p,0.9);
    if(p<100) perto(m['Taxa de falsos positivos'].p,0.01);
    assert.ok(m['Precisão dos alertas'].p>anterior);
    anterior=m['Precisão dos alertas'].p;
  }
});
test('origens não avaliadas não são convertidas em taxa zero',()=>{
  const a=consolidar([]);
  assert.equal(a.cobertura.humanas,null);
  assert.equal(a.limitesSeResolvidos.acuracia,null);
  const b=consolidar([{id:'A',origem:'Humana',estado:'Inconclusivo'}]);
  assert.deepEqual(b.limitesSeResolvidos.falsosPositivos,[0,1]);
  assert.equal(b.metricas.Especificidade,null);
  assert.equal(b.cobertura.humanas,0);
});
test('sem duplicar sessões, sem inventar rótulos',()=>{
  const r=relatorio().linhas[0];
  for(const item of [{...r,id:' '},{...r,origem:'?'},{...r,estado:'?' }])
    assert.throws(()=>consolidar([item]));
  assert.throws(()=>consolidar([r,{...r,id:' '+r.id}]));
});
test('invariância à ordem e avaliação exaustiva dos quatro desfechos pendentes',()=>{
  const linhas=relatorio().linhas, base=consolidar(linhas);
  assert.deepEqual(consolidar([...linhas].reverse()),base);
  const obs=[];
  for(let i=0;i<4;i++){
    let bit=0;
    const copia=linhas.map(l=>l.estado!=='Inconclusivo'?l:
      {...l,estado:(i&(1<<bit++))?'Revisão':'Sem alerta'});
    obs.push(consolidar(copia).metricas);
  }
  for(const [nome,k] of [['Acurácia entre conclusivos','acuracia'],['Taxa de falsos positivos','falsosPositivos'],['Sensibilidade','sensibilidade']]){
    const valores=obs.map(m=>m[nome].p);
    assert.deepEqual([Math.min(...valores),Math.max(...valores)],base.limitesSeResolvidos[k]);
  }
});
test('registro contábil preserva saldo e idempotência em mil operações',()=>{
  const entradas=Array.from({length:1000},(_,i)=>({id:String(i),ms:i*500,acao:i%3?'coletar':'comprar'}));
  const saida=conferir(entradas.flatMap(e=>[e,e]));
  let saldo=10;
  for(const [i,e] of entradas.entries()){
    if(e.acao==='coletar') saldo+=2; else if(saldo>=8) saldo-=8;
    assert.equal(saida[i*2].saldo,saldo);
    assert.equal(saida[i*2+1].saldo,saldo);
  }
});
