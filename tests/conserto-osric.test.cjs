const test=require('node:test');
const assert=require('node:assert/strict');
const {criar,interfaceJogo}=require('../unificado/mineracao');

function simular({preco='3.200',ativo=true,dur=0}={}){
    let tempo=0, aberto=false, painel=true, pago=0, livre=true;
    const pausas=[], logs=[];
    const doc={body:{},defaultView:{getComputedStyle:()=>({visibility:'visible'})}};
    const elemento=texto=>({innerText:texto,ownerDocument:doc,getClientRects:()=>aberto?[1]:[],
        closest:()=>null,getAttribute:()=>null,querySelector:()=>null});
    const janela=elemento('');
    Object.defineProperty(janela,'innerText',{get:()=> 'Ferreiro OSRIC · MINERAÇÃO · NV 2 SUA PICARETA Picareta de Ferro Durabilidade '+dur+' / 80 Próxima Forjar'});
    const botao={...elemento('Consertar · '+preco+' ouro'),parentElement:janela,click(){pago++;}};
    doc.querySelectorAll=()=>[{...elemento('Forjar'),click(){assert.fail('Forjar');}},botao];
    const ui={ferreiro:interfaceJogo(doc).ferreiro,
        ler:()=>({mina:true,pos:[32,29],el:painel?{}:null,info:painel?{dur,max:80,xp:10,nv:2}:null}),
        abrir(){painel=true;},fechar(){painel=aberto=false;return true;},
        campo(pos,p,npc){if(npc?.osric)aberto=true;return true;}};
    const rt={config:{consertarPicareta:ativo,tetoConserto:3200},status(){},log:m=>logs.push(m),
        canAct:()=>livre,prepararColeta:()=>true,prepararModo:()=>true,pausar:m=>pausas.push(m)};
    const motor=criar(rt,ui,()=>tempo,{ler:()=>[],osric:()=>({osric:true}),limpar(){},ocupado:()=>false},{modo:'chefesMineracao'});
    return {pausas,logs,motor,get pago(){return pago;},reparar(){dur=80;},permitir(v){livre=v;},
        rodar(n){for(let i=0;i<n&&!pausas.length;i++){motor.tick();tempo+=2000;}}};
}
test('Osric recebe um pagamento após a quebra e o bot confirma a recuperação',()=>{
    const h=simular({dur:0});h.rodar(5);assert.equal(h.pago,1);
    h.reparar();h.rodar(4);
    assert.equal(h.pago,1);assert.deepEqual(h.pausas,[]);
    assert.ok(h.logs.some(m=>m.includes('conserto confirmado')));
});
test('com durabilidade restante ou com a opção desligada o bot não paga',()=>{
    for(const opts of [{dur:1},{dur:4},{dur:5},{ativo:false}]){
        const h=simular(opts);h.rodar(6);assert.equal(h.pago,0);
        if(opts.ativo===false)assert.match(h.pausas[0],/quebrada/);
        else assert.deepEqual(h.pausas,[]);
    }
});
test('recusa preço zero ou ambíguo',()=>{
    for(const preco of ['3,200','3.20','0']){
        const h=simular({preco});h.rodar(8);assert.equal(h.pago,0);assert.match(h.pausas[0],/Preço/);
    }
});
test('o chefe interrompe a ida ao Osric e um pagamento sem confirmação não se repete',()=>{
    const h=simular();h.rodar(3);h.permitir(false);h.rodar(3);assert.equal(h.pago,0);
    h.permitir(true);h.rodar(1);assert.equal(h.pago,1);
    h.motor.parar();h.rodar(10);assert.equal(h.pago,1);assert.match(h.pausas[0],/sem confirmação/);
});

test('após a aproximação, tenta o ponto gravado e espera o comando tardio no próprio profBox',()=>{
    let t=0,pos=[33,20],abriu=0,pagos=0,fechou=0,aproximou=0,interacoes=0;
    const logs=[],pausas=[];
    const doc={defaultView:{getComputedStyle:()=>({visibility:'visible'})},querySelectorAll:()=>[]};
    const base={ownerDocument:doc,getClientRects:()=>abriu?[1]:[],getAttribute:()=>null,querySelector:()=>null};
    const forjar={...base,innerText:'Forjar',click:()=>assert.fail('clicou em Forjar')};
    const consertar={...base,innerText:'Consertar · 3.200 ouro',click:()=>pagos++};
    const prof={...base,get innerText(){return 'Ferreiro ! × OSRIC · MINERAÇÃO · NV 5 SUA PICARETA Durabilidade '+(pagos?89:0)+' / 89';},
        querySelectorAll:sel=>sel==='div,span' && t-abriu>=2500 && !pagos?[consertar]:[forjar]};
    doc.querySelector=sel=>sel==='#profBox'?prof:null;
    const ui={ferreiro:interfaceJogo(doc).ferreiro,
        ler:()=>({mina:true,pos,el:abriu?prof:null,info:{dur:pagos?89:0,max:89},t:abriu?prof.innerText:''}),
        campo(){aproximou++;pos=[20,12];return true;},
        falarOsric(){interacoes++;abriu=t;return true;},
        fechar(){fechou++;abriu=0;return true;}};
    const rt={config:{consertarPicareta:true},log:m=>logs.push(m),status(){},pausar:m=>pausas.push(m),
        prepararColeta:()=>true,canAct:()=>true};
    const m=criar(rt,ui,()=>t,{osric:()=>({x:510,y:240})},{modo:'chefesMineracao'});
    for(let i=0;i<40&&!fechou&&!pausas.length;i++){t+=500;m.tick();}
    assert.deepEqual(pausas,[]);assert.equal(aproximou,1);assert.equal(interacoes,1);
    assert.equal(fechou,1);assert.equal(pagos,1);
    assert.ok(logs.some(m=>m.includes('89/89')));
});

test('conserta acima do teto antigo mesmo com a configuração legada',()=>{
    const h=simular({preco:'3.560'});h.rodar(5);h.reparar();h.rodar(4);
    assert.equal(h.pago,1);assert.deepEqual(h.pausas,[]);assert.ok(h.logs.some(m=>m.includes('3560')));
});
