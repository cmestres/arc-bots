const test=require('node:test');
const assert=require('node:assert/strict');
global.VTAHK={clique:el=>el?.click?.(),cliquePonto:(w,x,y,falha)=>falha?.()};
const {criar,interfaceJogo,criarEsperaChefes,valoresPepita}=require('../unificado/mineracao');

// Mesmo cenário do Osric de conserto-osric.test.cjs, com saldo de ouro.
function simular({preco='3.240',dur=0,saldo=null,modo='mineracao'}={}){
    let tempo=0,aberto=false,painel=true,pago=0,pos=[32,29],viagens=0;
    const pausas=[],logs=[];
    const doc={body:{},defaultView:{getComputedStyle:()=>({visibility:'visible'})}};
    const elemento=texto=>({innerText:texto,ownerDocument:doc,getClientRects:()=>aberto?[1]:[],
        closest:()=>null,getAttribute:()=>null,querySelector:()=>null});
    const janela=elemento('');
    Object.defineProperty(janela,'innerText',{get:()=>'Ferreiro OSRIC · MINERAÇÃO · NV 3 SUA PICARETA Picareta de Ferro Durabilidade '+dur+' / 81 Próxima Forjar'});
    const botao={...elemento('Consertar · '+preco+' ouro'),parentElement:janela,click(){pago++;}};
    doc.querySelectorAll=()=>[botao];
    const ui={ferreiro:interfaceJogo(doc).ferreiro,ouro:()=>saldo,
        ler:()=>({mina:true,pos,el:painel?{}:null,info:painel?{dur,max:81,xp:10,nv:3}:null}),
        abrir(){painel=true;},fechar(){painel=aberto=false;return true;},
        campo(origem,p,npc){if(p && p[0]===20 && p[1]===12){viagens++;pos=p;}if(npc?.osric)aberto=true;return true;}};
    const rt={config:{consertarPicareta:true},status(){},log:m=>logs.push(m),
        canAct:()=>true,prepararColeta:()=>true,prepararModo:()=>true,pausar:m=>pausas.push(m)};
    const motor=criar(rt,ui,()=>tempo,{ler:()=>[],osric:()=>({osric:true}),limpar(){},ocupado:()=>false},{modo});
    return {pausas,logs,motor,get pago(){return pago;},get viagens(){return viagens;},
        saldo(v){saldo=v;},rodar(n){for(let i=0;i<n&&!pausas.length;i++){motor.tick();tempo+=2000;}}};
}

test('sem ouro para o conserto não clica em Consertar e avisa o saldo',()=>{
    const h=simular({saldo:2716});h.rodar(8);
    assert.equal(h.pago,0);
    assert.match(h.pausas[0],/Ouro insuficiente.*2\.716 de 3\.240\. Nenhum ouro gasto/);
});
test('com saldo suficiente ou ilegível o conserto segue como antes',()=>{
    for(const saldo of [3240,50000,null]){
        const h=simular({saldo});h.rodar(5);assert.equal(h.pago,1,String(saldo));
    }
});
test('depois de ver o preço, não volta ao Osric enquanto falta ouro',()=>{
    const h=simular({saldo:100});h.rodar(8);
    assert.equal(h.viagens,1);h.pausas.length=0;
    h.motor.parar();h.rodar(6);
    assert.equal(h.viagens,1);assert.match(h.pausas[0],/Ouro insuficiente/);
});

test('interface lê a carteira do HUD e só as mensagens novas do chat',()=>{
    const linhas=[{innerText:'06:08 ESSA JAZIDA NÃO ESTÁ CEDENDO'}];
    const doc={defaultView:{getComputedStyle:()=>({visibility:'visible'})},
        querySelector:sel=>sel==='.rhb-ouro b'?{innerText:'2.716'}:null,
        querySelectorAll:sel=>sel==='#hudSysMsgs .fc-msg'?linhas:[]};
    const ui=interfaceJogo(doc);
    assert.equal(ui.ouro(),2716);
    assert.deepEqual(ui.novasMensagens(),[]);
    linhas.push({innerText:'Pepita de Ouro! +11.000 de ouro'});
    assert.deepEqual(ui.novasMensagens(),['Pepita de Ouro! +11.000 de ouro']);
    assert.deepEqual(ui.novasMensagens(),[]);
});

test('Chefes + Mineração tenta minerar de novo 10 min após uma suspensão, sem ouro só com saldo',()=>{
    let t=0,saldo=1000,pago=0;const logs=[];
    const loja={b:{click(){pago++;},getAttribute:()=>null,closest:()=>null},valor:3240,dur:0,max:81,el:{}};
    const ui={ouro:()=>saldo,ferreiro:()=>loja,fechar:()=>true,cancelar(){},
        agendaChefes:()=>({pronta:true,chefes:[{key:'a',nome:'A',vivo:false,proximoEm:t+3600000}]}),
        fecharChefes:()=>true,favoritosAtuais:()=>null,
        ler:()=>({mina:true,pos:[20,12],el:{},info:{dur:0,max:81,nv:3,xp:10}})};
    const rt={config:{consertarPicareta:true},log:m=>logs.push(m),status(){},canAct:()=>true,emEncontro:()=>false,
        prepararColeta:()=>true,prepararModo:()=>true};
    const m=criarEsperaChefes(rt,ui,()=>t,null);
    const ciclo=()=>{m.aguardar(()=>true);for(let i=0;i<6;i++){m.acompanhar();m.tick();t+=1000;}};
    ciclo();
    assert.equal(pago,0);assert.match(m.resumo(),/suspensa: Ouro insuficiente/);
    t+=600001;ciclo();
    assert.match(m.resumo(),/suspensa/,'sem saldo continua suspensa');assert.equal(pago,0);
    saldo=5000;t+=600001;ciclo();
    assert.ok(logs.some(l=>l.includes('nova tentativa')));
    assert.equal(pago,1);
});

// Campo com uma jazida sempre visível que nunca rende XP.
function campo({cedendo=false}={}){
    let t=0,painel=false,cliques=0,pos=[25,25];const pausas=[],logs=[],estados=[],msgs=[];let vistas=0;
    const ui={ouro:()=>50000,
        novasMensagens(){const n=msgs.slice(vistas);vistas=msgs.length;return n;},
        ler:()=>({mina:true,pos,el:painel?{}:null,info:painel?{dur:50,max:81,nv:3,xp:1386}:null}),
        abrir(){painel=true;},fechar(){painel=false;return true;},prepararPainel:()=>true,
        campo(_,p,r){if(r){cliques++;if(cedendo)msgs.push('ESSA JAZIDA NÃO ESTÁ CEDENDO — CONFIRA A PICARETA');}return true;},
        andar:(_,p)=>{pos=p.slice(0,2);return true;},alcance:()=>[18,10]};
    const radar={ler:()=>[{s:'Jazida de Ferro',nv:1,x:40+(cliques%4)*150,y:60,t,dist:10}],limpar(){},ocupado:()=>false,disponivel:()=>true};
    const rt={config:{consertarPicareta:true,alternarMina:false},log:m=>logs.push(m),status:m=>estados.push(m),
        canAct:()=>true,prepararColeta:()=>true,prepararModo:()=>true,pausar:m=>pausas.push(m),core:{cfg:{}}};
    const motor=criar(rt,ui,()=>t,radar,{modo:'mineracao'});
    return {pausas,logs,estados,get t(){return t;},rodar(ms){const fim=t+ms;while(t<fim && !pausas.length){motor.tick();t+=210;}}};
}
test('sem XP no campo espera as jazidas renascerem antes de desligar',()=>{
    const h=campo();h.rodar(5*60000);
    assert.deepEqual(h.pausas,[],'não desliga nos primeiros 5 min');
    assert.ok(h.logs.some(l=>l.includes('Aguardando 2 min')));
    h.rodar(20*60000);
    assert.match(h.pausas[0]||'',/tentativas sem XP/);
});
test('jazidas que "não estão cedendo" não contam como campo esgotado',()=>{
    const h=campo({cedendo:true});h.rodar(4*60000);
    assert.deepEqual(h.pausas,[]);
    assert.ok(!h.logs.some(l=>l.includes('Aguardando 2 min')),h.logs.slice(-5).join('\n'));
    assert.ok(h.logs.some(l=>/sem ceder/.test(l)));
});

// ===== 3.41.0: modo Minerar (pepita) =====
const {criarContadorPepitas}=require('../unificado/mineracao');
function memoria(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))};}

test('contador de pepitas guarda o dia e o personagem, e zera no dia seguinte',()=>{
    let t=Date.UTC(2026,11,21,12),nick='hitmaker';
    const mem=memoria(),c=criarContadorPepitas({memoria:mem,agora:()=>t,personagem:()=>nick});
    c.somar(8000);c.somar(25000);
    assert.deepEqual(c.estado(),{dia:'2026-12-21',n:2,ouro:33000,cheio:false});
    nick='virus';assert.equal(c.estado().n,0);
    nick='hitmaker';t+=86400000;assert.equal(c.estado().n,0);
});

function modoPepita({inicio=0,passo=11000,ouro=null,trocar=false}={}){
    let t=0,saldo=2716,painel=false,trocas=0;const pausas=[],logs=[],avisos=[],msgs=[];let vistas=0;
    const mem=memoria(),contador=criarContadorPepitas({memoria:mem,agora:()=>t,personagem:()=>'hitmaker'});
    for(let i=0;i<inicio;i++)contador.somar(8000);
    const ui={ouro:ouro||(()=>saldo),novasMensagens(){const n=msgs.slice(vistas);vistas=msgs.length;return n;},
        ler:()=>({mina:true,pos:[25,25],el:painel?{}:null,info:painel?{dur:50,max:81,nv:3,xp:1386}:null}),
        abrir(){painel=true;},fechar(){painel=false;return true;},prepararPainel:()=>true,campo:()=>true,andar:()=>true,alcance:()=>[18,10]};
    if(trocar){ui.trocarServidor=()=>{trocas++;return 'confirmada';};ui.cancelarTroca=()=>{};}
    const radar={ler:()=>[],limpar(){},ocupado:()=>false,disponivel:()=>true};
    const rt={config:{},log:m=>logs.push(m),status(){},canAct:()=>!pausas.length,prepararColeta:()=>true,prepararModo:()=>true,
        pausar:m=>pausas.push(m),core:{cfg:{},notificar:(...a)=>avisos.push(a)}};
    const motor=criar(rt,ui,()=>t,radar,{modo:'pepita',contador,limitePepitas:10});
    return {pausas,logs,avisos,contador,motor,msgs,get trocas(){return trocas;},get saldo(){return saldo;},ganhar(v){saldo+=v;},tick(n=1){for(let i=0;i<n;i++){motor.tick();t+=passo;}}};
}
test('Minerar (pepita) conta pela carteira e desliga ao completar 10 no dia',()=>{
    const h=modoPepita({inicio:8});h.tick();
    h.ganhar(11000);h.tick();
    h.ganhar(500);h.tick();              // outro ganho de ouro não conta
    h.ganhar(-3240);h.tick();            // conserto não conta
    assert.equal(h.contador.estado().n,9);assert.deepEqual(h.pausas,[]);
    h.ganhar(25000);h.tick(2);
    assert.equal(h.contador.estado().n,10);
    assert.match(h.pausas[0],/Minerar \(pepita\) · 10 pepitas hoje.*Limite diário atingido/);
    assert.equal(h.avisos.length,1);
    assert.ok(h.logs.some(l=>l.includes('pepita de ouro: +25.000 de ouro · 10/10 hoje')));
});
test('Minerar (pepita) não começa se as 10 de hoje já saíram, e respeita o aviso do jogo',()=>{
    const h=modoPepita({inicio:10});h.tick();
    assert.match(h.pausas[0],/10 pepitas hoje/);
    const g=modoPepita();g.tick();
    g.msgs.push('Você já pegou o limite de pepitas de hoje');g.tick();
    assert.match(g.pausas[0],/O jogo avisou que as pepitas de hoje acabaram/);
});

// ===== 3.43.23: contagem precisa e troca de servidor sem reabrir a ficha =====
test('3.43.23: duas pepitas seguidas contam as duas, mesmo com menos de 10 s',()=>{
    const h=modoPepita({passo:1000});h.tick();
    h.ganhar(8000);h.tick();
    h.ganhar(11000);h.tick();                 // 1 s depois da primeira
    assert.equal(h.contador.estado().n,2);
    assert.equal(h.contador.estado().ouro,19000);
    assert.equal(h.logs.filter(l=>l.includes('pepita de ouro')).length,2);
});
test('3.43.23: um crédito na carteira que soma duas ou três pepitas conta cada uma',()=>{
    const h=modoPepita({passo:1000});h.tick();
    h.ganhar(25000+8000);h.tick();            // 33.000 = 25.000 + 8.000
    assert.equal(h.contador.estado().n,2);
    h.ganhar(8000+8000);h.tick();             // 16.000 = 8.000 + 8.000
    assert.equal(h.contador.estado().n,4);
    h.ganhar(8000+8000+11000);h.tick();       // 27.000 = 8.000 + 8.000 + 11.000
    assert.equal(h.contador.estado().n,7);
    assert.equal(h.contador.estado().ouro,76000);
    h.ganhar(5000);h.tick();                  // outro ganho de ouro não conta
    assert.equal(h.contador.estado().n,7);
});
test('3.43.23: sem leitura da carteira, cada valor da mensagem do chat conta',()=>{
    const h=modoPepita({passo:500,ouro:()=>null});h.tick();
    h.msgs.push('Pepita de Ouro! +11.000 de ouro');h.tick();
    h.msgs.push('Pepita de Ouro! +25.000 de ouro');h.tick();   // 0,5 s depois
    assert.equal(h.contador.estado().n,2);
    assert.equal(h.contador.estado().ouro,36000);
    h.msgs.push('Pepita de Ouro! +8.000 e +14.000 de ouro');h.tick();
    assert.equal(h.contador.estado().n,4);
});
test('valoresPepita reconhece só somas dos prêmios (1 a 3 pepitas)',()=>{
    assert.deepEqual(valoresPepita(8000),[8000]);
    assert.deepEqual(valoresPepita(33000),[8000,25000]);
    assert.deepEqual(valoresPepita(16000),[8000,8000]);
    assert.deepEqual(valoresPepita(27000),[8000,8000,11000]);
    assert.deepEqual(valoresPepita(50000),[25000,25000],'menos pepitas primeiro');
    assert.equal(valoresPepita(5000),null);
    assert.equal(valoresPepita(0),null);
    assert.equal(valoresPepita(-3240),null);
    assert.equal(valoresPepita(100000),null);
});

test('3.43.25: pepita creditada enquanto o HUD some na troca de servidor ainda é contada',()=>{
    let legivel=true;
    const h=modoPepita({passo:1000,ouro:()=>legivel?h.saldo:null,trocar:true});
    h.tick();                                    // primeira leitura da carteira
    for(let i=0;i<40&&!h.trocas;i++)h.tick();
    assert.ok(h.trocas>=1);
    legivel=false;h.tick(2);                     // HUD indisponível durante a troca
    h.ganhar(8000);                              // pepita cai no meio
    legivel=true;h.tick();
    assert.equal(h.contador.estado().n,1,'não perde a pepita creditada na troca');
    assert.equal(h.contador.estado().ouro,8000);
});
test('3.43.23: Minerar (pepita) não reabre Profissões depois de trocar de servidor',()=>{
    let t=0,painel=false,trocas=0,temFerro=false;const estados=[],aberturas=[];
    const ui={ouro:()=>50000,novasMensagens:()=>[],
        ler:()=>({mina:true,pos:[25,25],el:painel?{}:null,info:painel?{dur:50,max:81,nv:3,xp:1386}:null}),
        abrir(){painel=true;aberturas.push(t);},fechar(){painel=false;return true;},prepararPainel:()=>true,
        campo:()=>true,andar:()=>true,alcance:()=>[18,10],
        trocarServidor(){trocas++;return 'confirmada';},cancelarTroca(){}};
    const radar={ler:()=>temFerro?[{s:'Jazida de Ferro',nv:1,x:40,y:60,t,dist:5}]:[],limpar(){},ocupado:()=>false,disponivel:()=>true};
    const rt={config:{},log(){},status:m=>estados.push(m),canAct:()=>true,prepararColeta:()=>true,prepararModo:()=>true,pausar(){},core:{cfg:{}}};
    const motor=criar(rt,ui,()=>t,radar,{modo:'pepita',limitePepitas:10});
    for(let i=0;i<80&&!trocas;i++){motor.tick();t+=210;}
    assert.equal(trocas,1,estados.slice(-3).join('\n'));
    const antes=aberturas.length;                 // só a ficha inicial
    assert.equal(antes,1);
    temFerro=true;
    for(let i=0;i<50;i++){motor.tick();t+=210;}
    assert.ok(estados.some(e=>/alvo visível/.test(e)),estados.slice(-4).join('\n'));
    assert.equal(aberturas.length,antes,'a ficha do personagem continua válida após a troca');
});

// ===== 3.42.0: sem ouro no Minerar (pepita), pesca e volta =====
const {criarRuntime}=require('../unificado/runtime.js');
const {criarPesca}=require('../unificado/pesca.js');
function runtimePepita(){
    const mem=new Map([['arcCompletoModosV1',JSON.stringify({modo:'pepita'})]]);
    const storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k)};
    const rt=criarRuntime({storage});
    const logs=[];let pausado=false;
    rt.registrarCore({cfg:{ligado:true},bloqueado:()=>false,pausar(){pausado=true;this.cfg.ligado=false;},log:m=>logs.push(m),status(){},notificar(){}});
    return {rt,logs,get pausado(){return pausado;}};
}
test('runtime: Minerar (pepita) troca para pesca e volta, sem repetir a ida em 15 min',()=>{
    const {rt}=runtimePepita();
    assert.equal(rt.config.modo,'pepita');
    assert.equal(rt.atividadeAtual(),'pepita');
    assert.equal(rt.pepitaPescar('sem ouro',1000),true);
    assert.equal(rt.atividadeAtual(),'pesca');
    assert.equal(rt.canAct('pesca'),true);
    assert.equal(rt.pepitaVoltar('sem minhocas',5000),true);
    assert.equal(rt.atividadeAtual(),'pepita');
    assert.equal(rt.pepitaPescar('',5000+60000),false,'logo depois não pesca de novo');
    assert.equal(rt.pepitaPescar('',5000+15*60000),true);
});
test('pescaria de Minerar (pepita) termina voltando à mineração, sem desligar o bot',()=>{
    const {rt,pausado}=runtimePepita();
    rt.pepitaPescar('teste',1000);
    const doc={querySelector:()=>null};
    const p=criarPesca({runtime:rt,doc,diario:{fim(){}},getMapa:()=>({ativa:()=>false,para(){}}),getVT:()=>({}),getSala:()=>null,getMinhocas:()=>0,now:(()=>{let t=0;return()=>t+=1000;})()});
    for(let i=0;i<5;i++)p.tick();
    assert.equal(rt.atividadeAtual(),'pepita');
    assert.equal(pausado,false);
});
function semOuroPepita(minhocas,pescar=true){
    let tempo=0,painel=true,aberto=false;const pausas=[],avisos=[],idas=[];
    const doc={body:{},defaultView:{getComputedStyle:()=>({visibility:'visible'})}};
    const elemento=texto=>({innerText:texto,ownerDocument:doc,getClientRects:()=>aberto?[1]:[],closest:()=>null,getAttribute:()=>null,querySelector:()=>null});
    const janela=elemento('');
    Object.defineProperty(janela,'innerText',{get:()=>'Ferreiro OSRIC · MINERAÇÃO · NV 3 SUA PICARETA Picareta de Ferro Durabilidade 0 / 81 Próxima Forjar'});
    const botao={...elemento('Consertar · 3.240 ouro'),parentElement:janela,click(){assert.fail('pagou sem ouro');}};
    doc.querySelectorAll=()=>[botao];
    const ui={ferreiro:interfaceJogo(doc).ferreiro,ouro:()=>2716,minhocas:()=>minhocas,
        ler:()=>({mina:true,pos:[20,12],el:painel?{}:null,info:painel?{dur:0,max:81,xp:10,nv:3}:null}),
        abrir(){painel=true;},fechar(){painel=aberto=false;return true;},
        campo(o,p,npc){if(npc?.osric)aberto=true;return true;}};
    const rt={config:{consertarPicareta:true},status(){},log(){},canAct:()=>!pausas.length&&!idas.length,prepararColeta:()=>true,prepararModo:()=>true,
        pausar:m=>pausas.push(m),pepitaPescar:m=>{if(!pescar)return false;idas.push(m);return true;},core:{notificar:(...a)=>avisos.push(a)}};
    const motor=criar(rt,ui,()=>tempo,{ler:()=>[],osric:()=>({osric:true}),limpar(){},ocupado:()=>false},{modo:'pepita',limitePepitas:10});
    for(let i=0;i<10&&!pausas.length&&!idas.length;i++){motor.tick();tempo+=2000;}
    return {pausas,avisos,idas};
}
test('sem ouro e com mais de 100 minhocas, vai pescar em vez de desligar',()=>{
    const h=semOuroPepita(250);
    assert.equal(h.idas.length,1);assert.match(h.idas[0],/250 minhocas/);
    assert.deepEqual(h.pausas,[]);assert.equal(h.avisos.length,0);
});
test('sem ouro e sem minhocas (ou já pescou), desliga e avisa no celular',()=>{
    for(const [n,pescar] of [[100,true],[null,true],[500,false]]){
        const h=semOuroPepita(n,pescar);
        assert.equal(h.idas.length,0);assert.match(h.pausas[0],/Ouro insuficiente/);
        assert.equal(h.avisos.length,1);assert.equal(h.avisos[0][0],'ARC: mineração parada sem ouro');
    }
});

// ===== 3.42.1: Osric no visual HD2D =====
test('no HD2D o clique no Osric usa a câmera do jogo, não o ponto gravado do 2D',()=>{
    const eventos=[];
    const estilo={getComputedStyle:()=>({visibility:'visible'})};
    const wdoc={defaultView:estilo};
    const c={clientWidth:2000,clientHeight:1000,ownerDocument:wdoc,isConnected:true,hidden:false,getClientRects:()=>[1],
        getBoundingClientRect:()=>({left:0,top:0,width:2000,height:1000}),tagName:'CANVAS',dispatchEvent:e=>eventos.push(e)};
    wdoc.querySelectorAll=()=>[c];wdoc.elementFromPoint=()=>c;
    const P=[1/1000,0,0,0, 0,0,0,0, 0,-1/1000,1,0, -0.4,0.25,0,1];
    const I=[1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
    class Ev{constructor(type,o){Object.assign(this,o,{type});}}
    const w={document:wdoc,innerWidth:2000,innerHeight:1000,PointerEvent:Ev,MouseEvent:Ev,
        VT_MAPA:{nome:'minas_profundas',ks:1.3},VT_MP:{_dbg:()=>({x:368,y:215})},
        VT_HD2D:{ativo:true,cam:{projectionMatrix:{elements:P},matrixWorldInverse:{elements:I},updateMatrixWorld(){}}}};
    const f={contentWindow:w,hidden:false,ownerDocument:{defaultView:estilo},getClientRects:()=>[1],getBoundingClientRect:()=>({left:0,top:0})};
    const doc={defaultView:estilo,querySelector:s=>s==='#vtCampo'?f:null,querySelectorAll:()=>[],elementFromPoint:()=>f};
    const ui=interfaceJogo(doc,w);
    assert.equal(ui.falarOsric([19,11]),true);
    const clique=eventos.find(e=>e.type==='click');
    assert.equal(Math.round(clique.clientX),1011);assert.equal(Math.round(clique.clientY),508);
    // Sem HD2D volta ao ponto gravado (394,187 com a câmera presa no canto).
    eventos.length=0;w.VT_HD2D.ativo=false;
    assert.equal(ui.falarOsric([19,11]),true);
    assert.equal(Math.round(eventos.find(e=>e.type==='click').clientX),Math.round(394*1.3));
});

// ===== 3.42.2: Minerar (pepita) só no Ferro Nv 1 =====
test('Minerar (pepita) mira só o Ferro Nv 1 do salão inicial, mesmo com a profissão mais alta',()=>{
    let t=0,painel=false;const estados=[],logs=[];
    const ui={ouro:()=>50000,novasMensagens:()=>[],
        ler:()=>({mina:true,pos:[25,25],el:painel?{}:null,info:painel?{dur:50,max:81,nv:3,xp:1386}:null}),
        abrir(){painel=true;},fechar(){painel=false;return true;},prepararPainel:()=>true,campo:()=>true,andar:()=>true,alcance:()=>[18,10]};
    const radar={ler:()=>[{s:'Jazida de Prata',nv:3,x:40,y:60,t,dist:5},{s:'Jazida de Ferro',nv:1,x:200,y:60,t,dist:50}],limpar(){},ocupado:()=>false,disponivel:()=>true};
    const rt={config:{nivelMaxMinerio:0},log:m=>logs.push(m),status:m=>estados.push(m),canAct:()=>true,prepararColeta:()=>true,prepararModo:()=>true,
        pausar(){},core:{cfg:{}}};
    const motor=criar(rt,ui,()=>t,radar,{modo:'pepita',limitePepitas:10});
    for(let i=0;i<40;i++){motor.tick();t+=210;}
    const alvos=estados.filter(e=>/alvo visível/.test(e));
    assert.ok(alvos.length>0,estados.slice(-5).join('\n'));
    assert.ok(alvos.every(e=>/Ferro Nv 1/.test(e)),alvos.join('\n'));
    assert.ok(logs.some(l=>/buscando minérios até Nv 1/.test(l)));
});
test('Minerar (pepita) sem Ferro na tela troca de servidor em vez de andar, mesmo com a troca desligada',()=>{
    let t=0,painel=false,trocas=0,andou=0;const estados=[];
    const ui={ouro:()=>50000,novasMensagens:()=>[],
        ler:()=>({mina:true,pos:[25,25],el:painel?{}:null,info:painel?{dur:50,max:81,nv:3,xp:1386}:null}),
        abrir(){painel=true;},fechar(){painel=false;return true;},prepararPainel:()=>true,campo:()=>true,
        andar(){andou++;return true;},alcance:()=>[18,10],
        trocarServidor(){trocas++;return 'confirmada';},cancelarTroca(){}};
    const radar={ler:()=>[{s:'Jazida de Prata',nv:3,x:40,y:60,t,dist:5}],limpar(){},ocupado:()=>false,disponivel:()=>true};
    const rt={config:{alternarMina:false},log(){},status:m=>estados.push(m),canAct:()=>true,prepararColeta:()=>true,prepararModo:()=>true,
        pausar(){},core:{cfg:{}}};
    const motor=criar(rt,ui,()=>t,radar,{modo:'pepita',limitePepitas:10});
    for(let i=0;i<200;i++){motor.tick();t+=210;}
    assert.ok(trocas>=1,estados.slice(-6).join('\n'));
    assert.equal(andou,0,'não anda atrás de outros minérios');
    // Ao menos 20 s entre as trocas.
    assert.ok(trocas<=Math.ceil(t/20000)+1,String(trocas));
});
test('Minerar (pepita) não troca de servidor enquanto ainda há Ferro na tela, mesmo bloqueado',()=>{
    let t=0,painel=false,trocas=0,ferro=true;const estados=[];
    const ui={ouro:()=>50000,novasMensagens:()=>[],
        ler:()=>({mina:true,pos:[25,25],el:painel?{}:null,info:painel?{dur:50,max:81,nv:3,xp:1386}:null}),
        abrir(){painel=true;},fechar(){painel=false;return true;},prepararPainel:()=>true,
        campo:()=>false,                       // clique recusado: a jazida fica bloqueada
        andar:()=>true,alcance:()=>[18,10],trocarServidor(){trocas++;return 'confirmada';},cancelarTroca(){}};
    const radar={ler:()=>ferro?[{s:'Jazida de Ferro',nv:1,x:60,y:80,t,dist:5}]:[],limpar(){},ocupado:()=>false,disponivel:()=>true};
    const rt={config:{},log(){},status:m=>estados.push(m),canAct:()=>true,prepararColeta:()=>true,prepararModo:()=>true,pausar(){},core:{cfg:{}}};
    const motor=criar(rt,ui,()=>t,radar,{modo:'pepita',limitePepitas:10});
    for(let i=0;i<300;i++){motor.tick();t+=210;}      // ~63 s com Ferro na tela
    assert.equal(trocas,0,estados.slice(-4).join('\n'));
    ferro=false;
    for(let i=0;i<60;i++){motor.tick();t+=210;}       // tela vazia por ~12 s
    assert.equal(trocas,1);
});
