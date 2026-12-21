'use strict';
// Lê somente o texto do userscript, sem executar ou modificar o arquivo.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {resumirARC}=require('./laboratorio');
const fonte=fs.readFileSync(path.resolve(__dirname,'../../ARC-Bot-Completo.user.js'),'utf8');
const versao=fonte.match(/@version\s+([\d.]+)/)?.[1];
const limite=Number(fonte.match(/const HISTORICO_CHEFES_MAX = (\d+);/)?.[1]);
assert.equal(versao,'3.42.3','Revalidar o contrato para a nova versão');
assert.equal(limite,50);
const formula='const dur = Math.max(1, Math.round((Date.now() - rel.inicio) / 60000));';
assert.equal(fonte.split(formula).length-1,2);
assert.ok(fs.readFileSync(path.join(__dirname,'laboratorio.js'),'utf8').includes(formula));
for (const trecho of ["localStorage.getItem('arcBotRel')",'rel.chefesTotal++;',
  'rel.chefes = rel.chefes.slice(-HISTORICO_CHEFES_MAX);',
  'if (rel.chefes.length > HISTORICO_CHEFES_MAX) rel.chefes.shift();',
  'num(rel.chefesTotal)',"'Chefes: ' + ch.length","ch.filter((c) => c.pct > 0)"])
  assert.ok(fonte.includes(trecho),'Revisar compatibilidade de '+trecho);
const r=resumirARC({inicio:1000,chefes:Array.from({length:limite+1},()=>({pct:1}))},601000);
assert.equal(r.retidos,limite);
assert.equal(r.ausentes,1);
console.log('ARC '+versao+' | histórico de '+limite+' | fórmula presente em dois relatórios | contrato verificado');
const {conferirFonte}=require('./evidencias.cjs');
console.log(conferirFonte(fonte)+' referências de código conferidas na versão original.');
