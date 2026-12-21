'use strict';
// Intervalo de Wilson bilateral de 95% para proporções binomiais.
function proporcao(x,n) {
  if (!n) return null;
  const z=1.95996398454, p=x/n, d=1+z*z/n;
  const centro=(p+z*z/(2*n))/d;
  const raio=z*Math.sqrt((p*(1-p)+z*z/(4*n))/n)/d;
  return {p,inf:x===0?0:Math.max(0,centro-raio),sup:x===n?1:Math.min(1,centro+raio)};
}
function metricas({vp,fp,vn,fn,inc}) {
  const valores=[vp,fp,vn,fn,inc];
  if (!valores.every(x=>Number.isSafeInteger(x)&&x>=0)) throw new TypeError('Contagem inválida');
  const n=vp+fp+vn+fn;
  if(!Number.isSafeInteger(n+inc)) throw new RangeError('Total fora da faixa segura');
  return {
    'Cobertura':proporcao(n,n+inc),
    'Sensibilidade':proporcao(vp,vp+fn),
    'Taxa de falsos positivos':proporcao(fp,fp+vn),
    'Precisão dos alertas':proporcao(vp,vp+fp),
    'Especificidade':proporcao(vn,vn+fp),
    'Acurácia entre conclusivos':proporcao(vp+vn,n)
  };
}
// Projeção independente dos seis exemplos. Nenhum parâmetro do detector é ajustado.
function projecao(porcentagem) {
  if (!Number.isInteger(porcentagem)||porcentagem<0||porcentagem>100) throw new RangeError();
  const scripts=100*porcentagem, humanos=10000-scripts;
  const vp=90*porcentagem, fp=100-porcentagem;
  return {vp,fp,vn:humanos-fp,fn:scripts-vp,inc:0};
}
// Livro de registros fictício. Só o servidor local calcula o saldo.
function conferir(registros) {
  let saldo=10, anterior=-Infinity;
  const ids=new Set(), auditoria=[];
  for (const r of registros) {
    let motivo='Aceita';
    if (!r || typeof r.id!=='string'||!r.id.trim()||!Number.isSafeInteger(r.ms)||r.ms<0||
        !['coletar','comprar'].includes(r.acao)) motivo='Formato inválido';
    else if (ids.has(r.id)) motivo='Identificador repetido';
    else if (Object.hasOwn(r,'saldo')) motivo='Saldo declarado pelo cliente';
    else if (r.ms<anterior) motivo='Tempo fora de ordem';
    else if (r.ms-anterior<500) motivo='Intervalo insuficiente';
    else if (r.acao==='comprar' && saldo<8) motivo='Saldo insuficiente';
    else {
      ids.add(r.id);
      anterior=r.ms;
      saldo+=r.acao==='coletar'?2:-8;
    }
    auditoria.push({id:r?.id,ms:r?.ms,acao:r?.acao,motivo,saldo});
  }
  return auditoria;
}
const livro=[
  {id:'A',ms:0,acao:'comprar'},
  {id:'A',ms:0,acao:'comprar'},
  {id:'B',ms:100,acao:'coletar'},
  {id:'C',ms:500,acao:'comprar'},
  {id:'D',ms:600,acao:'coletar',saldo:900},
  {id:'E',ms:800,acao:'coletar'},
  {id:'F',ms:700,acao:'comprar'}
];
if(typeof module!=='undefined') module.exports={metricas,projecao,conferir,livro};
