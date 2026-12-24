// Uso: node analisar.cjs resultados/arquivo.json [outro.json ...]
// Resume exportações do Click Lab (schema 3) em Markdown. Não infere a origem: usa o rótulo gravado.
const fs=require('fs');
const files=process.argv.slice(2);
if(!files.length){console.error('Informe ao menos um JSON exportado.');process.exit(1);}
const by=new Map();
for(const f of files){
  const d=JSON.parse(fs.readFileSync(f,'utf8'));
  if(d.schema!==3)throw new Error(f+': schema '+d.schema+' não suportado');
  for(const r of d.records){if(!by.has(r.source))by.set(r.source,[]);by.get(r.source).push(r);}
}
const uniq=a=>{const c={};for(const v of a){const k=JSON.stringify(v);c[k]=(c[k]||0)+1;}return Object.entries(c).map(([k,n])=>`${k} ×${n}`).join(', ');};
const stat=a=>{a=a.filter(v=>v!==null&&v!==undefined).sort((x,y)=>x-y);if(!a.length)return 'sem dados';
  const m=a.reduce((s,v)=>s+v,0)/a.length,q=a.length>>1,med=a.length%2?a[q]:(a[q-1]+a[q])/2;
  const sd=a.length>1?Math.sqrt(a.reduce((s,v)=>s+(v-m)**2,0)/(a.length-1)):0;
  return `n=${a.length}, mín ${a[0].toFixed(1)}, mediana ${med.toFixed(1)}, máx ${a.at(-1).toFixed(1)}, dp ${sd.toFixed(1)}`;};
for(const [source,rs] of by){
  const clicks=rs.filter(r=>r.type==='click');const seqs=[];let cur=[];
  for(const r of rs){cur.push(r.type);if(r.type==='click'){seqs.push(cur.join(' > '));cur=[];}}
  console.log(`\n## ${source} (rótulo declarado)\n\n- Cliques: ${clicks.length}${clicks.length<30?' (abaixo do mínimo de 30)':''}`);
  console.log(`- Sequência: ${uniq(seqs)}`);
  console.log(`- holdMs (pointerdown > pointerup): ${stat(clicks.map(r=>r.holdMs))}`);
  console.log(`- intervalMs (click > click): ${stat(clicks.map(r=>r.intervalMs))}`);
  console.log(`- Coordenadas client distintas nos cliques: ${new Set(clicks.map(r=>r.clientX+','+r.clientY)).size}\n`);
  console.log('| Evento | Construtor | isTrusted | pointerType | button | buttons | pressure | detail |\n|---|---|---|---|---|---|---|---|');
  for(const t of [...new Set(rs.map(r=>r.type))]){const x=rs.filter(r=>r.type===t);
    console.log('| '+[t,...['constructor','isTrusted','pointerType','button','buttons','pressure','detail'].map(k=>uniq(x.map(r=>r[k])))].join(' | ')+' |');}
}
