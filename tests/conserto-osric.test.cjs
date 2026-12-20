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
test('recusa preço acima do limite e formatos ambíguos',()=>{
    for(const preco of ['3.201','3,200','3.20','0']){
        const h=simular({preco});h.rodar(8);assert.equal(h.pago,0);assert.match(h.pausas[0],/Preço/);
    }
});
test('o chefe interrompe a ida ao Osric e um pagamento sem confirmação não se repete',()=>{
    const h=simular();h.rodar(3);h.permitir(false);h.rodar(3);assert.equal(h.pago,0);
    h.permitir(true);h.rodar(1);assert.equal(h.pago,1);
    h.motor.parar();h.rodar(10);assert.equal(h.pago,1);assert.match(h.pausas[0],/sem confirmação/);
});
