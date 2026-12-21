'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
function iniciar(){
 const html=fs.readFileSync(path.join(__dirname,'revisoes.html'),'utf8');
 const els=Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],{value:''}]));
 const saida={};
 const ctx={Blob,URL:{createObjectURL:b=>{saida.blob=b;return 'blob:test'}},setTimeout(){},
 document:{getElementById:id=>els[id],createElement:()=>({click(){saida.nome=this.download}})}};
 vm.runInNewContext(html.split('<script>')[1].split('</script>')[0],ctx);
 async function importar(texto){
  els.arquivo.files=[{size:texto.length,text:async()=>texto}];await els.arquivo.onchange();
 }
 return {ctx,els,saida,importar};
}
test('modelo e exemplo exportados com identificação',async()=>{
 const {els,saida}=iniciar();
 els.modelo.onclick();
 assert.equal((await saida.blob.text()).trim(),fs.readFileSync(path.join(__dirname,'modelo-revisoes.csv'),'utf8').trim().replace(/\r?\n/g,'\r\n'));
 els.exemplo.onclick();els.exportar.onclick();
 const r=JSON.parse(await saida.blob.text());
 assert.match(r.origem,/FICTÍCIO/);assert.equal(r.reversoesEntreConcluidas,0.0625);
 assert.deepEqual(r.faixaFinal,[0.05,0.25]);
 els.total.oninput();assert.equal(els.painel.hidden,true);
});
test('CSV com BOM, vírgula ou ponto e vírgula',async()=>{
 const {importar,els,saida}=iniciar();
 for(const sep of [',',';']){
 await importar('\uFEFFtotal;mantidas;revertidas;pendentes\r\n12;5;3;4'.replaceAll(';',sep));
 assert.equal(els.painel.hidden,false);els.exportar.onclick();
 const r=JSON.parse(await saida.blob.text());
 assert.equal(r.concluidas,8);assert.equal(r.reversoesEntreConcluidas,3/8);
 }
});
test('pendências e denominador zero',()=>{
 const {ctx}=iniciar();
 assert.equal(ctx.auditar(['3','0','0','3']).reversoesEntreConcluidas,null);
 for(const linha of ['0;0;0;0','3;2;2;1','4;2;-1;3','3;1.5;1.5;0','1;1;;0','1;0;0;1;2'])
 assert.throws(()=>ctx.auditar(linha.split(';')));
});
test('arquivo inválido descarta relatório anterior',async()=>{
 const {importar,els,saida}=iniciar();
 for(const s of ['a'.repeat(2050),'id;nome\n1;x','total;mantidas;revertidas;pendentes\n1;1;0;0\n2;1;1;0']){
 els.exemplo.onclick();await importar(s);assert.equal(els.painel.hidden,true);
 els.exportar.onclick();assert.equal(saida.blob,undefined);
 }
});
test('limpar durante a leitura impede restauração de dados antigos',async()=>{
 const {els}=iniciar();let concluir;
 els.arquivo.files=[{size:60,text:()=>new Promise(r=>concluir=r)}];
 const p=els.arquivo.onchange();els.limpar.onclick();
 concluir('total;mantidas;revertidas;pendentes\n1;1;0;0');await p;
 assert.equal(els.painel.hidden,true);assert.equal(els.total.value,'');
});
