'use strict';
// Relógio virtual. Não lê o navegador, o jogo ou o relógio da máquina.
const janelaMs = 600000;
function minutos(ms) {
  const rel = { inicio: 0 };
  const Date = { now: () => ms };
  const dur = Math.max(1, Math.round((Date.now() - rel.inicio) / 60000));
  return dur;
}

// Um único recorte retrospectivo, inclusive no fim e exclusivo no início.
function analisar(eventos, fim) {
  if (!Number.isSafeInteger(fim) || fim < 0 || !Array.isArray(eventos))
    throw new TypeError('Janela inválida');
  const tempos = [];
  for (const e of eventos) {
    if (!Number.isSafeInteger(e?.ms) || e.ms < 0) throw new TypeError('Instante inválido');
    if (e.tipo === 'decisao' && e.ms > fim - janelaMs && e.ms <= fim) tempos.push(e.ms);
  }
  tempos.sort((a,b) => a-b);
  const n = tempos.length;
  const pendente = { n, pontos: null, estado: 'Inconclusivo' };
  if (n < 100 || fim - tempos[0] < janelaMs * 0.9) return pendente;
  const intervalos = tempos.slice(1).map((t,i) => t - tempos[i]);
  const media = (tempos[n-1] - tempos[0]) / intervalos.length;
  if (!media) return pendente;
  const variancia = intervalos.reduce((s,t) => s + (t-media)**2, 0) / intervalos.length;
  const pontos = (Math.sqrt(variancia)/media < 0.1 ? 60 : 0)
    + (intervalos.every(t => t < 5000) ? 40 : 0);
  return { n, pontos, estado: pontos >= 100 ? 'Revisão' : pontos >= 40 ? 'Atenção' : 'Sem alerta' };
}

function amostra(nome, origem, quantidade, passos, tipo = 'decisao') {
  let ms = 1000;
  const eventos = Array.from({length: quantidade}, (_,i) => {
    if (i) ms += passos[(i-1) % passos.length];
    return {ms,tipo};
  });
  return {nome, origem, eventos};
}
const casos = [
  amostra('Rotina automática', 'Script', 150, [4000]),
  amostra('Exercício com metrônomo', 'Humana', 150, [4000]),
  amostra('Atividade livre', 'Humana', 120, [2500,7500]),
  amostra('Tarefa programada', 'Script', 100, [6000]),
  amostra('Registro parcial', 'Script', 20, [4000]),
  amostra('Tecla mantida', 'Humana', 150, [4000], 'repeticao')
];
function avaliar(caso) {
  const r = analisar(caso.eventos, janelaMs);
  const positivo = r.estado === 'Revisão';
  const classe = r.pontos === null ? 'Sem decisão' : caso.origem === 'Script'
    ? (positivo ? 'Verdadeiro positivo' : 'Falso negativo')
    : (positivo ? 'Falso positivo' : 'Verdadeiro negativo');
  return {...r, classe};
}
if (typeof module !== 'undefined') module.exports = {minutos,analisar,casos,avaliar};
function resumirARC(rel,agora) {
  if(!Number.isSafeInteger(rel?.inicio)||rel.inicio<0||!Number.isSafeInteger(agora)||agora<rel.inicio||
    !Array.isArray(rel.chefes)) throw new TypeError('Relatório inválido');
  const total=Math.max(rel.chefes.length,Number.isSafeInteger(rel.chefesTotal)&&rel.chefesTotal>=0?rel.chefesTotal:0);
  const historico=rel.chefes.slice(-50);
  if(historico.some(c=>!c || (c.pct!=null && !Number.isFinite(c.pct)))) throw new TypeError('Dano inválido');
  const danos=historico.filter(c=>c.pct>0);
  return {total,retidos:historico.length,ausentes:total-historico.length,
    media:danos.length?(danos.reduce((a,c)=>a+c.pct,0)/danos.length).toFixed(1)+'%':'–',
    minutos:minutos(agora-rel.inicio)};
}
if(typeof module!=='undefined') module.exports.resumirARC=resumirARC;
