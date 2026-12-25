const test=require('node:test');
const assert=require('node:assert/strict');
global.VTAHK={clique:el=>el?.click?.(),cliquePonto:(w,x,y,falha)=>falha?.()};
const {interfaceJogo,criar,ficha}=require('../unificado/mineracao');

function tela({minas=true,nativa=true,carregamento=0}={}){
    let t=10000,menuAberto=false,perfil=null,pronto=0,aberturas=0,menus=0,viagens=0,coletas=0;
    const doc={body:{},documentElement:{}};
    const view={document:doc,getComputedStyle:()=>({visibility:'visible'}),localStorage:{getItem:()=>null}};
    doc.defaultView=view;
    function el(texto,visivel,click=()=>{}){
        return {innerText:texto,textContent:texto,title:'',ownerDocument:doc,disabled:false,
            getClientRects:()=>visivel()?[1]:[],getAttribute:()=>null,closest:()=>null,click,
            querySelector:()=>null,querySelectorAll:()=>[],classList:{contains:()=>false}};
    }
    const caixa=el('Menu',()=>menuAberto,()=>assert.fail('Não deve clicar no contêiner .rtp-menu'));
    const menu=el('Esc Menu',()=>true,()=>{menus++;menuAberto=!menuAberto;});
    const oculto=el('Menu',()=>false,()=>assert.fail('Não deve clicar no botão oculto'));
    const fechar=el('✕',()=>!!perfil,()=>{perfil=null;});
    const viajar=el('Ir para as Minas Profundas',()=>!!perfil&&!minas&&t>=pronto,()=>{viagens++;minas=true;});
    function abrir(){
        aberturas++;pronto=t+carregamento;
        perfil=el('',()=>true);
        Object.defineProperty(perfil,'innerText',{get:()=>t<pronto?'Profissões Carregando…':
            'Profissões Mineração · Nv 1 10 / 300 XP Sua picareta Durabilidade 80 / 81 '+
            (minas?'Você está nas Minas Profundas':'Ir para as Minas Profundas')});
        perfil.querySelectorAll=s=>s==='button,[role="button"],.rtp-it'?[fechar,viajar]:[];
    }
    const profissao=el('★ Profissões',()=>menuAberto,()=>{menuAberto=false;abrir();});
    if(nativa)view.ARC_PROF={abrir};
    const frame=el('',()=>true);frame.src='?mapa='+ (minas?'minas_profundas':'praca');
    Object.defineProperty(frame,'contentWindow',{get:()=>({VT_MAPA:{nome:minas?'minas_profundas':'praca'}})});
    doc.querySelector=s=>s==='#profBox'?perfil:s==='#rtpMenu'||s==='.rtp-menu'?caixa:
        s==='.rmp-mini'?{innerText:minas?'20,22 Guilda dos Aventureiros':'114,42 Praça'}:s==='#vtCampo'?frame:null;
    doc.querySelectorAll=s=>s==='button.rtp-prof'?[profissao]:s==='button.rtp-menu'?[oculto,menu]:
        s==='button,[role="button"],.rtp-it'?[oculto,menu,profissao,fechar,viajar]:[];
    const ui=interfaceJogo(doc,view,()=>t);
    ui.campo=()=>{coletas++;return true;};
    return {ui,view,doc,advance(ms){t+=ms;},get t(){return t;},
        get contagens(){return {aberturas,menus,viagens,coletas};}};
}

test('abre Profissões pela ação nativa sem clicar no contêiner do Menu',()=>{
    const h=tela();h.ui.abrir();
    assert.equal(h.contagens.aberturas,1);assert.equal(h.contagens.menus,0);
    assert.ok(h.ui.ler().el);
});

test('painel Carregando é reconhecido e não é reaberto a cada tentativa',()=>{
    const h=tela({carregamento:5000});h.ui.abrir();
    assert.ok(h.ui.ler().el);assert.equal(h.ui.ler().info.dur,null);
    for(let i=0;i<4;i++){h.advance(1000);h.ui.abrir();}
    assert.equal(h.contagens.aberturas,1);
    h.advance(1000);assert.equal(h.ui.ler().info.dur,80);
});

test('sem ação nativa usa o botão visível do Menu e o controle de Profissões',()=>{
    const h=tela({nativa:false});h.ui.abrir();h.ui.abrir();
    assert.equal(h.contagens.menus,1,'não alterna o menu rapidamente');
    h.advance(1600);h.ui.abrir();
    assert.equal(h.contagens.aberturas,1);assert.equal(h.contagens.menus,1);
});

test('já nas Minas lê a ferramenta e coleta sem solicitar viagem, inclusive com dados demorados',()=>{
    const h=tela({carregamento:5000}),paradas=[];
    const rt={config:{},canAct:()=>true,prepararColeta:()=>true,prepararModo:()=>true,
        status(){},log(){},pausar:m=>paradas.push(m)};
    const m=criar(rt,h.ui,()=>h.t);
    for(let i=0;i<220;i++){h.advance(100);m.tick();}
    assert.equal(h.contagens.viagens,0);assert.ok(h.contagens.coletas>0);
    assert.equal(h.contagens.aberturas,1);assert.deepEqual(paradas,[]);
});

test('fora das Minas abre a ficha e solicita uma viagem antes da coleta',()=>{
    const h=tela({minas:false,carregamento:1000});
    const rt={config:{},canAct:()=>true,prepararColeta:()=>true,prepararModo:()=>true,status(){},log(){},pausar:assert.fail};
    const m=criar(rt,h.ui,()=>h.t);
    for(let i=0;i<220;i++){h.advance(100);m.tick();}
    assert.equal(h.contagens.viagens,1);assert.ok(h.contagens.coletas>0);
});

test('reconhece picareta quebrada no texto atual mesmo sem um contador de durabilidade',()=>{
    assert.equal(ficha('Mineração Nv 1 10 / 300 XP Quebrada: conserte com o Osric').dur,0);
});

test('uma ficha deixada no Ranking retorna à Mineração e ao Início antes de ler a ferramenta',()=>{
    const h=tela();h.ui.abrir();const p=h.doc.querySelector('#profBox');
    let mineracao=false,inicio=false;
    const botao=(nome,ativo,click)=>({ownerDocument:h.doc,innerText:nome,getClientRects:()=>[1],
        querySelector:()=>null,classList:{contains:ativo},click});
    const min=botao('Mineração',()=>mineracao,()=>{mineracao=true;});
    const aba=botao('Início',()=>inicio,()=>{inicio=true;});
    p.querySelectorAll=s=>s==='button.fx'?[min]:[];
    p.querySelector=s=>s==='.pr-aba[data-sub="inicio"]'?aba:null;
    assert.equal(h.ui.prepararPainel(p),false);assert.equal(mineracao,true);assert.equal(inicio,false);
    assert.equal(h.ui.prepararPainel(p),false);assert.equal(inicio,true);
    assert.equal(h.ui.prepararPainel(p),true);
});
