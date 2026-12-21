'use strict';
const {metricas}=require('./avaliacao');
const {casos,avaliar}=require('./laboratorio');
const referencia=require('./referencia.json');

function conferirFonte(texto) {
  const linhas=texto.split(/\r?\n/);
  const divergencias=Object.keys(referencia).filter(i=>linhas[i-1]?.trim()!==referencia[i]);
  if(divergencias.length) throw Error('Revalidar linhas do ARC: '+divergencias.join(', '));
  return Object.keys(referencia).length;
}

// Recebe apenas rótulos agregáveis. Nenhum dado de navegação é necessário.
function consolidar(amostras) {
  const ids=new Set();
  const c={vp:0,fp:0,vn:0,fn:0,inc:0};
  let incH=0, incS=0;
  for (const {id,origem,estado} of amostras) {
    if(typeof id!=='string'||!id.trim()||ids.has(id.trim())) throw Error('ID inválido ou repetido');
    ids.add(id.trim());
    if(!['Humana','Script'].includes(origem)||!['Sem alerta','Atenção','Revisão','Inconclusivo'].includes(estado))
      throw Error('Rótulo inválido');
    const humana=origem==='Humana';
    if(estado==='Inconclusivo') {
      c.inc++;
      if(humana) incH++; else incS++;
    } else if(estado==='Revisão') c[humana?'fp':'vp']++;
    else c[humana?'vn':'fn']++;
  }
  const humanas=c.fp+c.vn+incH, scripts=c.vp+c.fn+incS;
  const dividir=(a,b)=>b?a/b:null;
  const limites=(a,u,n)=>n?[a/n,(a+u)/n]:null;
  return {contagens:c,inconclusivos:{humanas:incH,scripts:incS},
    cobertura:{humanas:dividir(humanas-incH,humanas),scripts:dividir(scripts-incS,scripts)},
    limitesSeResolvidos:{
      falsosPositivos:limites(c.fp,incH,humanas),
      sensibilidade:limites(c.vp,incS,scripts),
      acuracia:limites(c.vp+c.vn,c.inc,ids.size)
    },metricas:metricas(c)};
}

function relatorio(){
  const linhas=casos.map(c=>({id:c.nome,origem:c.origem,estado:avaliar(c).estado}));
  return {base:'ARC Bot Completo 3.42.3',tipo:'Cenários construídos, sem observações do jogo',
    unidade:'Uma sessão sintética por linha',positivo:'Revisão',linhas,...consolidar(linhas)};
}
module.exports={conferirFonte,consolidar,relatorio};
if(require.main===module) process.stdout.write(JSON.stringify(relatorio(),null,2)+'\n');
