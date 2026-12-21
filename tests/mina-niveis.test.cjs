const test = require('node:test');
const assert = require('node:assert/strict');
const {criar, lerImagem, lerRotulos} = require('../unificado/mineracao');

const digitos = {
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
    return {nome:n, width, height, bits};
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
