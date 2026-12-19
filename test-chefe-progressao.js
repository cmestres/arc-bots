const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const fonte=fs.readFileSync(__dirname+'/ARC-Bot-de-Upar.user.js','utf8');
const trecho=fonte.slice(fonte.indexOf('    const tentativasChefe ='),fonte.indexOf('    const naArenaChefe'));
let tempo=1000000,ativo=true,arena=false,bloqueado=true,cliques=0;
const b={classList:{contains:()=>bloqueado}};
const ctx={Date:{now:()=>tempo},RT:{atividadeAtual:()=>'upar'},cfg:{ligado:true},emUp:()=>ativo,
 document:{querySelectorAll:()=>[],querySelector:()=>b},visivel:()=>true,abrirMundo:async()=>({}),selecionarNaLista:async()=>{},
 fecharMundo(){},clicar(){cliques++},espera:async()=>{},setTimeout(){},log(){},naArenaChefe:()=>arena,naLutaPainel:()=>false,confirmarDialogo(){}};
vm.runInNewContext(trecho,ctx);
(async()=>{
 const tentar=()=>ctx.enfrentarChefe(['portal25','Bambuzal']);
 for(let i=0;i<5;i++)await assert.rejects(tentar(),/não liberou/);
 assert.equal(cliques,0);
 bloqueado=false;
 for(let i=0;i<4;i++)assert.equal(await tentar(),false);
 assert.equal(cliques,4);
 arena=true;
 for(let i=0;i<3;i++)assert.equal(await tentar(),true);
 assert.equal(await tentar(),false);assert.equal(cliques,7);
 tempo+=300000;
 assert.equal(await tentar(),true);
 ativo=false;assert.equal(await tentar(),false);assert.equal(cliques,8);
 console.log('OK · falhas de interface, entrada, limite por tempo e pausa');
})().catch(e=>{console.error(e);process.exitCode=1});
