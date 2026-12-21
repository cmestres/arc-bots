const test = require('node:test');
const assert = require('node:assert/strict');
const {criar, lerImagem, lerRotulos, ficha, varredura, naRegiao, interfaceJogo} = require('../unificado/mineracao');

const digitos = {
    1: ['00100','01100','00100','00100','00100','00100','01110'],
    2: ['01110','10001','00001','00010','00100','01000','11111'],
    6: ['01110','10000','10000','11110','10001','10001','01110'],
    7: ['11111','00001','00010','00100','01000','01000','01000'],
    8: ['01110','10001','10001','01110','10001','10001','01110'],
    9: ['01110','10001','10001','01111','00001','00001','01110']
};

function modeloNivel(n) {
    const width = 20, height = 7;
    const bits = Array.from({length:width*height}, (_,i) => {
        const x = i % width, y = Math.floor(i / width);
        return x < 11 ? 1 : x > 14 ? Number(digitos[n][y][x-15]) : 0;
    });
    const direita=Math.max(...bits.flatMap((b,i)=>b?[i%width]:[]))+1;
    return {nome:n,width:direita,height,bits:Array.from({length:direita*height},(_,i)=>
        bits[Math.floor(i/direita)*width+i%direita])};
}

function lerJazida(nivel, reconhecerPrefixo = true) {
    const w = 280, h = 140;
    const pixels = new Uint8ClampedArray(w*h*4);
    const modelos = {
        nomes: [],
        niveis: [6,7,8,9].map(modeloNivel),
        prefixos: reconhecerPrefixo ? [{nome:'Jazida',width:46,height:8,bits:Array(46*8).fill(1)}] : []
    };
    function pintar(x,y,width,height,bits) {
        for(let j=0;j<height;j++)for(let i=0;i<width;i++){
            if(bits[j*width+i])pixels.set([255,235,190,255],((y+j)*w+x+i)*4);
        }
    }
    // Um rótulo de 200 pixels, como os nomes compridos de minérios,
    // ultrapassa o antigo limite de 158 pixels mesmo com prefixo legível.
    pintar(40,40,200,8,Array(200*8).fill(1));
    const m = modeloNivel(nivel);
    pintar(130,52,m.width,m.height,m.bits);
    return lerImagem(pixels,w,h,{},modelos);
}

test('OCR lê jazidas de níveis 6 e 7 com título comprido e distingue níveis 8 e 9', () => {
    for(const n of [6,7,8,9]){
        const resultado = lerJazida(n);
        assert.equal(resultado.length,1);
        assert.equal(resultado[0].nv,n);
        assert.equal(resultado[0].s,'Jazida Nv '+n);
        assert.deepEqual(lerJazida(n,false),[],'nível sem prefixo não basta para reconhecer jazida');
    }
});

test('leitura nativa reconhece Ouro Rúnico no nível informado pelo jogo', () => {
    const c = {};
    const resultado = lerRotulos([
        {c,t:100,x:200,y:30,s:'Jazida de Ouro Rúnico'},
        {c,t:100,x:200,y:45,s:'Nv. 7'}
    ],150);
    assert.equal(resultado[0].s,'Jazida de Ouro Rúnico');
    assert.equal(resultado[0].nv,7);
});

test('os dois modos de mineração só selecionam uma jazida até o nível atual da profissão', () => {
    const visiveis = [9,8,7,6].flatMap((n,i) => lerJazida(n).map(r => ({...r,dist:i})));
    for(const modo of ['mineracao','chefesMineracao']){
        for(const nv of [5,6,7]){
            let t=10000;
            const selecionadas=[];
            const s={mina:true,pos:[80,28],el:{},info:{nv,xp:10,dur:80,max:80,meta:300}};
            const rt={config:{},canAct:()=>true,prepararColeta:()=>true,prepararModo:()=>true,
                status(){},log(){},pausar:assert.fail};
            const ui={ler:()=>s,fechar(){s.el=null;return true;},
                campo(pos,destino,jazida){if(jazida)selecionadas.push(jazida.nv);return true;}};
            const radar={ler:()=>visiveis,ocupado:()=>false,limpar(){}};
            const motor=criar(rt,ui,()=>t,radar,{modo});
            for(let i=0;i<8&&!selecionadas.length;i++){motor.tick();t+=400;}
            assert.deepEqual(selecionadas,nv===5?[]:[nv],modo+' Nv '+nv);
        }
    }
});

test('uma leitura visual de Nv1 exige nível e nome inequívocos, mesmo com prefixo e largura parecidos',()=>{
    const w=180,h=140;
    function titulo(nome,desenho){
        const width=100,height=8;
        return {nome,width,height,bits:Array.from({length:width*height},(_,i)=>{
            const x=i%width,y=Math.floor(i/width);
            return x<52?1:desenho(x,y)?1:0;
        })};
    }
    const ferro=titulo('Ferro',(x,y)=>(x+y)%4!==0);
    const prata=titulo('Prata',(x,y)=>x%4===0 || y===0 || y===7);
    const nomes=[ferro,prata];
    function ler(t,niveis){
        const pixels=new Uint8ClampedArray(w*h*4);
        function pintar(m,x,y){
            for(let j=0;j<m.height;j++)for(let i=0;i<m.width;i++)
                if(m.bits[j*m.width+i])pixels.set([255,235,190,255],((y+j)*w+x+i)*4);
        }
        pintar(t,40,40);pintar(modeloNivel(1),80,52);
        return lerImagem(pixels,w,h,{}, {nomes,niveis});
    }
    assert.equal(ler(ferro,[modeloNivel(1),modeloNivel(2)])[0].s,'Jazida de Ferro');
    assert.deepEqual(ler(prata,[modeloNivel(1),modeloNivel(2)]),[]);
    // O mesmo desenho com dois níveis possíveis deve ficar sem identificação.
    assert.deepEqual(ler(ferro,[modeloNivel(1),{...modeloNivel(1),nome:7}]),[]);
});
test('rótulos nativos de nível baixo precisam corresponder aos minérios iniciais',()=>{
    const c={};
    function ler(s,linha){
        return lerRotulos([{c,t:100,x:200,y:30,s},{c,t:100,x:200,y:45,s:linha}],150);
    }
    assert.equal(ler('Jazida de Ferro','Nv 1')[0].nv,1);
    assert.equal(ler('Jazida de Jade','Nv. 2')[0].nv,2);
    assert.deepEqual(ler('Jazida de Ouro Rúnico','Nv 1'),[]);
    assert.deepEqual(ler('Jazida de Granada','Nv 1'),[]);
    assert.deepEqual(ler('Jazida de Ferro','Nv 1 / 7'),[]);
});
test('a ficha vincula nível e XP da Mineração sem confundir um requisito ou outra profissão',()=>{
    const dados='Durabilidade 80 / 81';
    const a=ficha('Profissões Mineração Nv 1 10 / 300 XP Sua picareta '+dados+' Próxima picareta requer Mineração Nv 7');
    assert.equal(a.nv,1);assert.equal(a.xp,10);
    assert.equal(ficha('Pesca Nv 8 100 / 500 XP Requer Mineração Nv 7 '+dados).nv,null);
    assert.equal(ficha('Mineração Nv 7 Pesca Nv 1 10 / 300 XP '+dados).nv,null);
    assert.equal(ficha('Requer Mineração Nv 7 10 / 300 XP '+dados).nv,null);
    assert.equal(ficha('Mineração Nv 7 10 / 300 XP Mineração Nv 1 8 / 300 XP '+dados).nv,null);
});
test('níveis iniciais percorrem apenas o salão de ferro e gemas',()=>{
    const c={clientWidth:1100,clientHeight:700};
    const centro={c,x:550,y:350};
    for(const nv of [1,2]){
        const rota=varredura(nv);
        let pos=[20,22],n=0;
        while(n++<40){
            const p=rota.proximo(pos,[9,6]);
            if(!p)break;
            assert.ok(p[0]<=60 && p[1]<=50);
            pos=p;
        }
        assert.equal(rota.progresso(),100);
        assert.equal(naRegiao([170,87],centro,nv),false);
        assert.equal(naRegiao([42,47],centro,nv),true);
    }
});
test('contas Nv1 e Nv2 descartam rótulos incompatíveis, inválidos e nomes ambíguos nos dois modos',()=>{
    for(const modo of ['mineracao','chefesMineracao'])for(const nv of [1,2]){
        let t=10000;
        const cliques=[];
        const s={mina:true,pos:[32,30],el:{},info:{nv:null,xp:10,dur:80,max:81}};
        const rt={config:{},canAct:()=>true,prepararColeta:()=>true,prepararModo:()=>true,
            status(){},log(){},pausar:assert.fail};
        const ui={ler:()=>s,fechar(){s.el=null;return true;},abrir(){s.el={};},
            campo(pos,p,r){if(r)cliques.push(r.s);return true;}};
        const radar={ocupado:()=>false,limpar(){},ler:()=>[
            {s:'Jazida de Ouro Rúnico',nv:1,dist:1},
            {s:'Jazida de Ferro',nv:null,dist:2},
            {s:'Jazida de Ferro',nv:'1',dist:3},
            {s:'Jazida de Prata',nv:3,dist:4},
            {s:'Jazida de Jade',nv:2,dist:5},
            {s:'Jazida de Ferro',nv:1,dist:10}
        ]};
        const motor=criar(rt,ui,()=>t,radar,{modo});
        for(let i=0;i<8;i++){motor.tick();t+=400;}
        assert.deepEqual(cliques,[],modo);
        s.info.nv=nv;
        for(let i=0;i<15&&!cliques.length;i++){motor.tick();t+=400;}
        assert.deepEqual(cliques,[nv===1?'Jazida de Ferro':'Jazida de Jade'],modo);
    }
});
test('o deslocamento nativo recusado nunca é convertido em clique sobre uma possível jazida',()=>{
    let eventos=0,viagens=0;
    const c={clientWidth:1100,clientHeight:700,getBoundingClientRect:()=>({left:0,top:0,width:1100,height:700}),
        tagName:'CANVAS',dispatchEvent(){eventos++;}};
    const campoDoc={querySelectorAll:()=>[c],elementFromPoint:()=>c,defaultView:{getComputedStyle:()=>({visibility:'visible'})}};
    c.ownerDocument=campoDoc;c.getClientRects=()=>[1];
    const w={document:campoDoc,VT_MAPA:{nome:'minas_profundas',ks:1.3},
        VT_MP:{vaiPara(){viagens++;return false;}},innerWidth:1100,innerHeight:700,
        PointerEvent:class{},MouseEvent:class{}};
    const doc={defaultView:{getComputedStyle:()=>({visibility:'visible'})},
        querySelector:()=>f,elementFromPoint:()=>f};
    const f={ownerDocument:doc,contentWindow:w,getClientRects:()=>[1],
        getBoundingClientRect:()=>({left:0,top:0})};
    assert.equal(interfaceJogo(doc).andar([20,22],[30,30]),false);
    assert.equal(viagens,1);assert.equal(eventos,0);
});

test('ao trocar de personagem, o mesmo motor perde o nível antigo e relê o novo antes de coletar',()=>{
    let t=10000,nick='veterano',aberturas=0;
    const cliques=[];
    const s={mina:true,pos:[32,30],el:{},info:{nv:7,xp:10,dur:80,max:81}};
    const rt={config:{},canAct:()=>true,prepararColeta:()=>true,prepararModo:()=>true,status(){},log(){},pausar:assert.fail};
    const ui={personagem:()=>nick,ler:()=>s,cancelar(){s.el=null;},fechar(){s.el=null;return true;},
        abrir(){aberturas++;s.el={};},campo(pos,p,r){if(r)cliques.push(r.s);return true;}};
    const radar={ocupado:()=>false,limpar(){},ler:()=>[
        {s:'Jazida de Ouro Rúnico',nv:7,dist:1},
        {s:'Jazida de Ferro',nv:1,dist:10}
    ]};
    const m=criar(rt,ui,()=>t,radar);
    for(let i=0;i<20&&!cliques.length;i++){m.tick();t+=400;}
    assert.deepEqual(cliques,['Jazida de Ouro Rúnico']);
    nick='iniciante';s.info.nv=1;s.el=null;
    for(let i=0;i<25&&cliques.length<2;i++){m.tick();t+=400;}
    assert.ok(aberturas>0);
    assert.deepEqual(cliques,['Jazida de Ouro Rúnico','Jazida de Ferro']);
});
test('o nível confirmado é relido após 30 s mesmo sem nenhuma coleta',()=>{
    let t=10000,aberturas=0;
    const s={mina:true,pos:[32,30],el:{},info:{nv:1,xp:10,dur:80,max:81}};
    const rt={config:{alternarMina:false},canAct:()=>true,prepararColeta:()=>true,prepararModo:()=>true,
        status(){},log(){},pausar:assert.fail};
    const ui={ler:()=>s,fechar(){s.el=null;return true;},abrir(){aberturas++;s.el={};},
        campo(pos,p,r){assert.ok(!r);s.pos=p;return true;}};
    const radar={ler:()=>[],ocupado:()=>false,limpar(){}};
    const m=criar(rt,ui,()=>t,radar);
    for(let i=0;i<100;i++){m.tick();t+=400;}
    assert.ok(aberturas>=1);
});
