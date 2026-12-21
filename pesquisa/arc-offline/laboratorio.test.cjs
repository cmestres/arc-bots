const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ler = nome => fs.readFileSync(require('node:path').join(__dirname,nome),'utf8');
const {minutos,analisar,casos,avaliar} = require('./laboratorio');
test('limites do relatório do ARC',()=>{
  assert.deepEqual([569999,570000,629999,630000].map(minutos),[9,10,10,11]);
});
test('resultados das seis sessões',()=>{
  assert.deepEqual(casos.map(avaliar).map(r=>r.pontos),[100,100,0,60,null,null]);
  assert.deepEqual(casos.map(avaliar).map(r=>r.classe),['Verdadeiro positivo','Falso positivo','Verdadeiro negativo','Falso negativo','Sem decisão','Sem decisão']);
});
test('a origem não interfere na triagem',()=>{
  assert.deepEqual(casos[0].eventos,casos[1].eventos);
  assert.equal(avaliar(casos[0]).estado,avaliar(casos[1]).estado);
});
const eventos = (...ms)=>ms.map(ms=>({ms,tipo:'decisao'}));
test('janela aberta à esquerda, fechada à direita, sem eventos futuros',()=>{
  assert.equal(analisar(eventos(0,1,600000,600001),600000).n,2);
});
test('cobertura mínima, pausa exata e amostra mínima',()=>{
  const serie = Array.from({length:100},(_,i)=>60000+i*5000);
  assert.equal(analisar(eventos(...serie),600000).pontos,60);
  assert.equal(analisar(eventos(...serie),599999).pontos,null);
  assert.equal(analisar(eventos(...serie.slice(0,99)),600000).pontos,null);
});
test('ordenação, dados inválidos e instantes coincidentes',()=>{
  assert.equal(analisar([...casos[0].eventos].reverse(),600000).pontos,100);
  assert.throws(()=>analisar(eventos(-1),600000),TypeError);
  assert.equal(analisar(eventos(...Array(100).fill(1)),600000).pontos,null);
});
test('tabela e controle de tempo em DOM simulado',()=>{
  const linhas=[];
  const els={linhas:{insertRow(){const r={cells:[],insertCell(){const c={};this.cells.push(c);return c}};linhas.push(r);return r}},saldo:{},tempo:{value:570},visor:{}};
    for(const k of ['matriz','metricas','auditoria']) els[k]={rows:[],replaceChildren(){this.rows=[]},insertRow(){const r=[];this.rows.push(r);return {insertCell(){const c={};r.push(c);return c}}}};
  Object.assign(els,{base:{value:1},resumo:{},interpretacao:{},arc:{}});
  const ctx=vm.createContext({document:{getElementById:id=>els[id]}});
  vm.runInContext(ler('avaliacao.js'),ctx); vm.runInContext(ler('laboratorio.js'),ctx);
  vm.runInContext(ler('index.html').split('<script>')[1].split('</script>')[0],ctx);
  assert.equal(linhas.length,6);
  assert.match(els.arc.textContent,/80 chefes/);
  assert.match(els.interpretacao.textContent,/99 de 189/);
  els.base.value=10;els.base.oninput();
  assert.equal(els.matriz.rows.length,2);
  assert.equal(els.auditoria.rows.length,7);
  assert.equal(els.saldo.textContent,'2 acertos · 2 erros · 2 inconclusivos');
  assert.match(els.visor.textContent,/10 min/);
  els.tempo.value=630;
  els.tempo.oninput();
  assert.match(els.visor.textContent,/11 min/);
});

const {projecao,metricas,livro,conferir}=require('./avaliacao');
const {resumirARC}=require('./laboratorio');
test('histórico ARC e acumulado são diferentes',()=>{
  const chefes=Array.from({length:51},(_,i)=>({pct:i===0?100:2}));
  const r=resumirARC({inicio:0,chefes,chefesTotal:80},600000);
  assert.deepEqual(r,{total:80,retidos:50,ausentes:30,media:'2.0%',minutos:10});
  assert.equal(chefes.length,51);
  assert.equal(resumirARC({inicio:0,chefes},1).total,51);
  assert.equal(resumirARC({inicio:0,chefes:[{pct:0}]},1).media,'–');
  assert.throws(()=>resumirARC({inicio:2,chefes},1));
});
test('projeção conserva a população em todos os cenários',()=>{
  for(let i=0;i<=100;i++){
    const c=projecao(i);
    assert.equal(c.vp+c.vn+c.fp+c.fn,10000);
    assert.equal(c.vp+c.fn,i*100);
  }
  assert.equal(metricas(projecao(0)).Sensibilidade,null);
  assert.equal(metricas(projecao(100)).Especificidade,null);
  assert.throws(()=>projecao(-1));
});
test('intervalos, cobertura e denominadores vazios',()=>{
  const m=metricas({vp:1,fp:1,vn:1,fn:1,inc:2});
  assert.equal(m.Cobertura.p,4/6);
  assert.ok(Math.abs(m.Sensibilidade.inf-0.09453)<0.0001);
  assert.equal(metricas({vp:0,fp:0,vn:0,fn:0,inc:2}).Sensibilidade,null);
  assert.throws(()=>metricas({...projecao(1),vp:-1}));
});
test('rejeições não modificam saldo ou relógio de aceitação',()=>{
  assert.deepEqual(conferir(livro).map(r=>r.saldo),[2,2,2,2,2,4,4]);
  assert.deepEqual(conferir([livro[0],{id:'Z',acao:'coletar',ms:500}]).map(r=>r.saldo),[2,4]);
  assert.equal(conferir([null])[0].motivo,'Formato inválido');
});
