const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'..','ARC-Bot-de-Chefes.user.js'),'utf8');
const start=source.indexOf('    function concluirProgressaoCampo()');
const end=source.indexOf('    // ===================== v1.4:',start);
assert.ok(start>=0&&end>start);
function ambiente(){
    const acoes=[];let favorito=null,progresso=false,liberado;
    const xp={navegando:()=>true,interromper(){acoes.push('interromper');},
        aguardar(fn){acoes.push('upar');liberado=fn;},emChefeMapa:()=>progresso};
    const s={entradaXPAte:0,captchaDesde:0,entradas:0,cfg:{entrarChefes:true},BUSCA_MS:1000,
        Date:{now:()=>20000},RT:{atividadeAtual:()=> 'chefesXP'},pode:()=>true,campoXP:()=>xp,listaAberta:()=>true,
        abaFavoritos:()=>({classList:{contains:()=>true}}),botaoEntrar:()=>favorito,
        naArena:()=>false,sorteioAberto:()=>false,status(){},clicar(){acoes.push('entrar');}};
    vm.runInNewContext(source.slice(start,end)+';globalThis.api={procurarChefe,concluirProgressaoCampo};',s);
    return {s,acoes,api:s.api,favorito(v){favorito=v;},progresso(v){progresso=v;},livre:()=>liberado()};
}
test('favorito disponível revoga o campo antes de clicar na entrada',()=>{
    const h=ambiente();h.favorito({});h.api.procurarChefe();
    assert.deepEqual(h.acoes,['interromper','entrar']);assert.equal(h.s.entradas,1);
});
test('autorização de Upar deixa de valer quando aparece favorito ou CAPTCHA',()=>{
    const h=ambiente();h.api.procurarChefe();assert.equal(h.livre(),true);
    h.favorito({});assert.equal(h.livre(),false);
    h.favorito(null);h.s.captchaDesde=1;assert.equal(h.livre(),false);
});
test('chefe de progressão em andamento delega a luta e o baú ao motor de Upar',()=>{
    const h=ambiente();assert.equal(h.api.concluirProgressaoCampo(),false);
    h.progresso(true);assert.equal(h.api.concluirProgressaoCampo(),true);
    assert.deepEqual(h.acoes,['upar']);assert.equal(h.livre(),true);
    h.s.captchaDesde=1;assert.equal(h.livre(),false);
});
