const test = require('node:test');
const assert = require('node:assert/strict');
global.VTAHK = { clique: (el) => el?.click?.(), cliquePonto: (w, x, y, falha) => falha?.() };
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { criarRuntime, CHAVE } = require('../unificado/runtime');
const { criarEsperaChefes, interfaceJogo } = require('../unificado/mineracao');

function jogo() {
    let now=20000, modal='', favorito=false, favoritos=false, mina=false, arena=false, pronto=0,menuPronto=0;
    const acoes=[], valores=new Map([[CHAVE,JSON.stringify({modo:'chefesMineracao'})]]);
    const runtime=criarRuntime({storage:{getItem:k=>valores.get(k),setItem:(k,v)=>valores.set(k,v)}});
    const cfg={ligado:true,entrarChefes:true};
    runtime.registrarCore({cfg,bloqueado:()=>false,emEncontro:()=>arena,buildAtiva:()=>1,
        prepararPesca:()=>true,pausar(){cfg.ligado=false;},status(){},log(){}});
    const registrar=(acao)=>acoes.push({acao,t:now});
    const ui={
        ler(){return {pos:mina?[20,22]:[114,42],mina,praca:!mina,mapa:mina?'Minas Profundas':'Praça',
            el:modal==='profissoes'?{}:null,
            info:now>=pronto?{nv:1,dur:80,max:81,xp:10,meta:300}:{dur:null,xp:null}};},
        abrir(){
            if(modal==='menu'){
                if(now>=menuPronto){modal='profissoes';pronto=now+600;registrar('profissões');}
            }
            else {modal='menu';menuPronto=now+600;registrar('menu');}
        },
        fechar(){modal='';registrar('fechar profissões');return true;},
        viajar(){if(modal!=='profissoes')return false;mina=true;modal='';registrar('viajar');return true;},
        campo(){if(modal)return false;registrar('jazida');return true;},
        fecharChefes(){if(modal==='chefes'){modal='';registrar('fechar chefes');}return modal!=='chefes';},
        agendaChefes:()=>({pronta:true,chefes:[{key:'ignaroth',nome:'Ignaroth',proximoEm:null}]}),
        cancelar(){if(modal==='profissoes')modal='';},
    };
    const motor=criarEsperaChefes(runtime,ui,()=>now);
    runtime.registrar('chefesMineracao',motor);
    const fonte=fs.readFileSync(path.join(__dirname,'..','ARC-Bot-de-Chefes.user.js'),'utf8');
    const inicio=fonte.indexOf('    function concluirProgressaoCampo()'),fim=fonte.indexOf('    // ===================== v1.4:',inicio);
    let ultimaBusca=0;
    const aba={classList:{contains:()=>favoritos}};
    const context={RT:runtime,cfg,BUSCA_MS:1000,entradaXPAte:0,captchaDesde:0,entradas:0,
        Date:{now:()=>now},campoXP:()=>motor,
        pode(k,ms){if(now-ultimaBusca<ms)return false;ultimaBusca=now;return true;},
        listaAberta:()=>modal==='chefes',abaFavoritos:()=>aba,botaoEntrar:()=>favorito?'entrar':null,
        naArena:()=>arena,sorteioAberto:()=>false,status(){},
        visivel:Boolean,
        document:{querySelector:s=>s==='#wbList'?null:s==='.wb-abox .wb-x'?'fechar chefes':'abrir chefes'},
        clicar(b){
            if(b===aba){favoritos=true;registrar('favoritos');}
            else if(b==='abrir chefes'){modal='chefes';favoritos=false;registrar('abrir chefes');}
            else if(b==='fechar chefes'){modal='';registrar('fechar chefes');}
            else if(b==='entrar'){arena=true;registrar('entrar');}
        }};
    vm.runInNewContext(fonte.slice(inicio,fim)+';globalThis.procurar=procurarChefe;',context);
    let coreEm=now,coletaEm=now;
    function rodar(ms){
        const fim=now+ms;
        while(now<fim){
            now+=10;
            if(now>=coreEm){coreEm=now+200;if(!arena)context.procurar();}
            if(now>=coletaEm){coletaEm=now+210;motor.tick();}
        }
    }
    return {rodar,acoes,motor,favorito(){favorito=true;motor.avisarNascimento('ignaroth');return now;}};
}

test('janelas que se substituem permitem Menu → Profissões → Minas e coleta antes da próxima consulta',()=>{
    const h=jogo();h.rodar(24000);
    assert.ok(h.acoes.some(a=>a.acao==='viajar'),'precisa concluir a viagem apesar das consultas aos chefes');
    assert.ok(h.acoes.some(a=>a.acao==='jazida'),'precisa sair da preparação e clicar numa jazida');
    assert.equal(h.acoes.filter(a=>a.acao==='abrir chefes').length,1,'não reabre a janela durante a espera memorizada');
    const nasceu=h.favorito();h.rodar(8000);
    const entrou=h.acoes.find(a=>a.acao==='entrar');
    assert.ok(entrou && entrou.t-nasceu<=8000,'continua consultando e prioriza o favorito no próximo ciclo');
    assert.equal(h.acoes.filter(a=>a.acao==='jazida' && a.t>entrou.t).length,0);
});

test('fecha a lista pelo controle do contêiner de Favoritos sem depender da janela de combate',()=>{
    let visivel=true,cliques=0;
    const doc={body:{},documentElement:{},defaultView:{getComputedStyle:()=>({visibility:'visible'})}};
    const node=()=>({ownerDocument:doc,getClientRects:()=>visivel?[1]:[],querySelectorAll:()=>[]});
    const fav=node(),linha=node(),janela=node();fav.parentElement=linha;linha.parentElement=janela;janela.parentElement=doc.body;
    const fechar={...node(),innerText:'',title:'',getAttribute:k=>k==='aria-label'?'Fechar':null,closest:()=>null,
        click(){cliques++;visivel=false;}};
    janela.querySelectorAll=sel=>sel==='button,[role="button"],.rtp-it'?[fechar]:[];
    doc.querySelector=sel=>sel==='.wb-tab-fav'?fav:null;
    const ui=interfaceJogo(doc);
    assert.equal(ui.fecharChefes(),true);assert.equal(cliques,1);
    assert.equal(ui.fecharChefes(),true);assert.equal(cliques,1,'janela fechada não recebe outro clique');
    visivel=true;janela.querySelectorAll=()=>[];
    assert.equal(ui.fecharChefes(),false,'ausência de controle é informada ao coordenador');
});

function reparoPertoDaConsulta(horario=null){
    let now=20000,quebrou=false,viagens=0;
    const ui={
        ler:()=>({mina:true,pos:[150,85],stop:quebrou?'picareta quebrada':undefined}),
        agendaChefes:()=>({pronta:true,chefes:[{key:'ignaroth',nome:'Ignaroth',proximoEm:horario}]}),
        favoritosAtuais:()=>['ignaroth'],
        fecharChefes:()=>true,campo(){viagens++;return true;},
        cancelar(){}
    };
    const runtime={config:{consertarPicareta:true},canAct:()=>true,emEncontro:()=>false,
        prepararColeta:()=>false,status(){},log(){}};
    const radar={ler:()=>[],limpar(){}};
    const motor=criarEsperaChefes(runtime,ui,()=>now,radar);
    motor.aguardar(()=>true);
    // A quebra acontece um segundo antes do prazo de consulta da agenda.
    now=79000;quebrou=true;motor.acompanhar();motor.tick();
    assert.equal(viagens,1);assert.equal(motor.ocupado(),true);
    return {motor,ir(t){now=t;motor.acompanhar();},get viagens(){return viagens;}};
}
test('consulta periódica sem horário pode esperar pelo conserto, com limite de 30 segundos',()=>{
    const h=reparoPertoDaConsulta();
    for(const t of [80000,82000,84000,86000,88000,90000,92000,94000,96000,98000,100000,102000,104000,106000,108000,109999]){
        h.ir(t);assert.equal(h.motor.podeConsultar(),false);
    }
    h.ir(110000);assert.equal(h.motor.podeConsultar(),true);
});
test('reparo não adia a consulta 10 segundos antes de um favorito conhecido ou seu nascimento',()=>{
    const h=reparoPertoDaConsulta(90000);
    h.ir(80000);assert.equal(h.motor.podeConsultar(),true);
    const outro=reparoPertoDaConsulta();
    outro.ir(81000);assert.equal(outro.motor.podeConsultar(),false);
    outro.motor.avisarNascimento('ignaroth');
    assert.equal(outro.motor.podeConsultar(),true);
});
