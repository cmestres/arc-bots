const assert=require('node:assert/strict');
const src=require('fs').readFileSync('ARC-Bot-Completo.user.js','utf8');
const parte=src.slice(src.indexOf('const POPUPS ='),src.indexOf('// ===================== OVOS ('));
const inicio=src.indexOf('function tick() {',src.indexOf('function garantirCacadaSempreQuePossivel'));
const tick=src.slice(inicio,src.indexOf('fecharPopups();',inicio)+15)+'}';
let cliques=0,logs=0;
const fechar={getAttribute:k=>k==='aria-label'?'Fechar':'',matches:s=>s==='button.cup-x',textContent:'✕',click(){cliques++;}};
const discord={...fechar,textContent:'Abrir o Discord',click(){assert.fail('Discord')}};
const modal={closest:()=>null,querySelectorAll:()=>[discord,fechar],getAttribute:()=>null};
const doc={querySelector:()=>modal,querySelectorAll:()=>[]};
const iframe={querySelector:()=>null,querySelectorAll:s=>s==='iframe'?[{contentDocument:doc}]:[]};
const executar=Function('document','cfg','captchaDesde','evento','setTimeout',`
 const RT={atividadeAtual:()=>cfg.modo}, porcentagem=()=>100, status=()=>{}, checarServicos=()=>false;
 const visivel=Boolean,txtC=b=>b.textContent,pode=()=>true,lerChat=()=>{},garantirCacadaSempreQuePossivel=()=>{},conferirCaptcha=()=>false,confirmarEntradaBaixaVida=()=>{};
 ${parte}
 ${tick}
 tick();`);
for(const modo of Object.keys(require('./unificado/runtime').MODOS)){
 for(const ligado of [false,true])for(const alvo of [doc,iframe])for(const captcha of [0,1]){
  const antes=cliques;
  executar(alvo,{ligado,modo},captcha,()=>logs++,fn=>fn());
  assert.equal(cliques-antes,ligado&&!captcha&&modo!=='sobrevivencia'?1:0);
 }
}
assert.equal(logs,cliques);
console.log('Cupom: todos os modos, ligado/desligado, sem Resgatar, iframe e pausa de segurança OK');
