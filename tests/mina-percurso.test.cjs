const test=require('node:test');
const assert=require('node:assert/strict');
global.VTAHK={clique:el=>el?.click?.(),cliquePonto:(w,x,y,falha)=>falha?.()};
const {criar,motivoPausa,varredura,naRegiao,interfaceJogo,lerImagem}=require('../unificado/mineracao');

test('seleciona área ainda não vista conforme a posição e o alcance, sem repetir o trajeto manual',()=>{
    const v=varredura();
    assert.equal(v.proximo([100,60],[100,65]),null);
    assert.equal(v.progresso(),100);
    v.reiniciar();
    const primeiro=v.proximo([20,22]);
    assert.ok(primeiro && primeiro[0]<100);
    v.reiniciar();
    const ultimo=v.proximo([185,116]);
    assert.ok(ultimo && ultimo[0]>100);
    const voltou=v.proximo([20,22]);
    assert.deepEqual(voltou,primeiro);
    const c={clientWidth:1914,clientHeight:841};
    assert.ok(naRegiao([185,116],{c,x:1062,y:361}));
    assert.ok(!naRegiao([185,116],{c,x:1600,y:600}));
});

test('a região avançada cobre os dois extremos gravados e restringe a coleta ao corredor',()=>{
    const c={clientWidth:1100,clientHeight:700};
    const centro={c,x:550,y:350};
    for(const pos of [[196,97],[105,149],[122,137]]){
        assert.equal(naRegiao(pos,centro,5),false);
        assert.equal(naRegiao(pos,centro,6),true);
        assert.equal(naRegiao(pos,centro,7),true);
    }
    assert.equal(naRegiao([20,149],centro,7),false);
    assert.equal(naRegiao([196,149],centro,7),false);
    const rota=varredura(7),alcance=[18,10],visitas=[[20,22]];
    for(let i=0;i<150;i++){
        const destino=rota.proximo(visitas.at(-1),alcance);
        if(!destino)break;
        visitas.push(destino);
    }
    assert.equal(rota.progresso(),100);
    for(const [x,y] of [[196,97],[105,149],[195,83],[124,99],[147,128]]){
        assert.ok(visitas.some(([a,b])=>Math.abs(a-x)<=18 && Math.abs(b-y)<=10),'cobertura de '+x+','+y);
    }
});

function simularRegiaoAvancada(modo,nivel,subirDuranteColeta=false){
    let t=0,trocas=0;
    const colhidas=[],pausas=[],destinos=[];
    const jazidas=[
        ...(subirDuranteColeta?[{nome:'Obsidiana',nv:5,pos:[35,32]}]:[]),
        {nome:'Minério Nv 6',nv:6,pos:[196,97]},
        {nome:'Ouro Rúnico',nv:7,pos:[105,149]},
        {nome:'Minério Nv 8',nv:8,pos:[106,148]}
    ];
    const s={mina:true,pos:[20,22],el:{},info:{nv:nivel,xp:10,meta:300,dur:89,max:89}};
    const rt={config:{},canAct:()=>true,prepararColeta:()=>true,prepararModo:()=>true,status(){},log(){},pausar:m=>pausas.push(m)};
    const ui={ler:()=>s,abrir(){s.el={};},fechar(){s.el=null;return true;},alcance:()=>[18,10],
        campo(pos,p,r){
            if(p){destinos.push(p);s.pos=p;return true;}
            const j=jazidas.find(j=>'Jazida de '+j.nome===r.s);
            assert.ok(j && j.nv<=s.info.nv);
            colhidas.push(j.nome);s.pos=j.pos;s.info.xp++;s.info.dur--;s.premio={};
            if(subirDuranteColeta && j.nv===5){s.info.nv=7;s.info.xp=1;}
            return true;
        },
        trocarServidor(){trocas++;return 'confirmada';}};
    const c={clientWidth:1100,clientHeight:700};
    const radar={ocupado:()=>false,limpar(){},ler(){
        return jazidas.filter(j=>!colhidas.includes(j.nome) &&
            Math.abs(j.pos[0]-s.pos[0])<=18 && Math.abs(j.pos[1]-s.pos[1])<=10)
            .map(j=>{
                const dx=j.pos[0]-s.pos[0],dy=j.pos[1]-s.pos[1];
                return {c,s:'Jazida de '+j.nome,nv:j.nv,x:550+dx*24.96,y:350+dy*24.96,
                    dist:Math.hypot(dx,dy)*24.96,t};
            });
    }};
    const m=criar(rt,ui,()=>t,radar,{modo});
    for(let i=0;i<2000 && !trocas && !pausas.length;i++){t+=420;m.tick();}
    assert.deepEqual(pausas,[],modo);
    assert.equal(trocas,1,m.resumo());
    return {colhidas,destinos};
}

test('ambos os modos esgotam as jazidas novas compatíveis antes de trocar o servidor',()=>{
    for(const modo of ['mineracao','chefesMineracao']){
        const baixo=simularRegiaoAvancada(modo,5);
        assert.deepEqual(baixo.colhidas,[]);
        assert.ok(!baixo.destinos.some(([x,y])=>x>185 || y>116));
        const medio=simularRegiaoAvancada(modo,6);
        assert.deepEqual(medio.colhidas,['Minério Nv 6']);
        const alto=simularRegiaoAvancada(modo,7);
        assert.deepEqual(alto.colhidas.sort(),['Minério Nv 6','Ouro Rúnico']);
    }
});
test('subir de nível durante a coleta amplia a busca ao reler a profissão, antes de trocar o servidor',()=>{
    const h=simularRegiaoAvancada('mineracao',5,true);
    assert.deepEqual(h.colhidas.sort(),['Minério Nv 6','Obsidiana','Ouro Rúnico']);
});

test('o leitor visual aceita jazida desconhecida de Nv 5 somente com prefixo reconhecido',()=>{
    const pixels=new Uint8ClampedArray(200*140*4);
    function bloco(x,y,width,height,nome){
        for(let i=y;i<y+height;i++)for(let j=x;j<x+width;j++)pixels.set([255,235,190,255],(i*200+j)*4);
        return {nome,width,height,bits:Array(width*height).fill(1)};
    }
    const modelos={nomes:[bloco(55,40,90,8,'Ferro')],niveis:[bloco(90,52,20,7,5)],prefixos:[]};
    assert.equal(lerImagem(pixels,200,140,{},modelos).length,0);
    modelos.prefixos.push(bloco(55,40,38,8,'Jazida'));
    assert.equal(lerImagem(pixels,200,140,{},modelos)[0].nv,5);
});

function simular(config={},inicio=[20,22]){
    let t=0,trocas=0,coletas=0,loja=false,reparos=0;
    const destinos=[],logs=[],pausas=[];
    const s={mina:true,pos:inicio,el:{},info:{nv:5,xp:1,meta:300,dur:89,max:89}};
    const rt={config,canAct:()=>true,prepararColeta:()=>true,prepararModo:()=>true,status(){},log:m=>logs.push(m),pausar:m=>pausas.push(m)};
    const ui={ler:()=>s,abrir(){s.el={};},fechar(){s.el=null;loja=false;return true;},
        ferreiro:()=>loja?{el:{},dur:s.info.dur,max:89,valor:3200,b:{getAttribute(){},click(){reparos++;s.info.dur=89;}}}:null,
        campo(pos,p,r){
            if(p){destinos.push(p);s.pos=p;return true;}
            assert.equal(r.nv,5);coletas++;s.info.xp++;s.info.dur--;s.premio={};return true;
        },
        falarOsric(){loja=true;return true;},
        trocarServidor(){trocas++;return 'confirmada';}};
    const radar={ocupado:()=>false,limpar(){},ler(){
        const r={s:'Jazida de teste',nv:5,dist:200,t,x:100,y:100};
        return Math.abs(s.pos[0]-109)<=18 && coletas<2?[r]:[{...r,nv:6}];
    }};
    const m=criar(rt,ui,()=>t,radar);
    return {s,ui,logs,pausas,destinos,m,get trocas(){return trocas;},get coletas(){return coletas;},get reparos(){return reparos;},
        ate(f){for(let i=0;i<1500&&!f()&&!pausas.length;i++){t+=420;m.tick();}assert.deepEqual(pausas,[]);assert.ok(f(),m.resumo());}};
}
test('esgota alvos compatíveis no caminho e troca somente no fim, inclusive na volta',()=>{
    const h=simular();
    h.ate(()=>h.trocas===1);
    assert.equal(h.coletas,2);
    assert.ok(h.destinos.some(([x,y])=>x>=167 && y>=106));
    assert.ok(h.logs.some(m=>m.includes('ganho de XP confirmado')));
    const n=h.destinos.length;
    h.ate(()=>h.trocas===2);assert.ok(h.destinos.length>n);
});
test('não visita Osric com 1/89, mesmo após duas trocas de servidor',()=>{
    const h=simular({consertarPicareta:true});
    h.s.info.dur=3;
    h.ate(()=>h.trocas===2);
    assert.equal(h.s.info.dur,1);assert.equal(h.reparos,0);
    assert.ok(!h.destinos.some(([x,y])=>x===20 && y===12));
});
test('o aviso de quebra inicia retorno e o ferreiro confirma a ferramenta quebrada',()=>{
    const h=simular({consertarPicareta:true},[170,87]);
    h.s.stop=motivoPausa('Sua picareta quebrou!', '',true);
    h.ate(()=>h.destinos.length>0);assert.deepEqual(h.destinos[0],[20,12]);
    h.s.stop=null;h.s.info.dur=0;h.ate(()=>h.reparos===1);
});
test('o reparo volta do extremo até 20,12 e confirma 89/89',()=>{
    const h=simular({consertarPicareta:true},[185,116]);
    h.s.info.dur=0;h.ate(()=>h.logs.some(m=>m.includes('89/89')));
    assert.deepEqual(h.destinos.at(-1),[20,12]);assert.equal(h.reparos,1);assert.equal(h.trocas,0);
});
test('sem autorização o bot percorre a região de volta no mesmo servidor',()=>{
    const h=simular({alternarMina:false});
    h.ate(()=>h.destinos.length>30);assert.equal(h.trocas,0);
});
test('interromper uma troca em andamento fecha a janela sem confirmar',()=>{
    const h=simular();let pedidos=0,cancelou=0;
    h.ui.trocarServidor=()=>{pedidos++;return 'aguardando';};
    h.ui.cancelarTroca=()=>cancelou++;
    h.ate(()=>pedidos===1);h.m.parar();assert.equal(cancelou,1);
});

function servidores(grupo=false,titulo='Trocar de servidor',permitir){
    const doc={defaultView:{getComputedStyle:()=>({visibility:'visible'})}};
    let atual=2,abriu=false,escolha,confirmacoes=0;
    const botao=(innerText,click)=>({innerText,ownerDocument:doc,click,getAttribute:()=>null,getClientRects:()=>abriu?[1]:[]});
    const itens=[1,2,3].map(id=>({...botao('',()=>escolha=id),dataset:{srv:String(id)},classList:{contains:c=>c==='sel'?id===escolha:id===atual}}));
    const els={'.srv-win':botao(''),'.srv-win .srv-entrar':botao('Entrar',()=>{}),'#srvConf .srv-h':botao(titulo),
        '#srvConf .srv-sim':botao('Trocar',()=>{confirmacoes++;atual=escolha;})};
    doc.querySelector=s=>els[s];doc.querySelectorAll=()=>itens;
    const ui=interfaceJogo(doc,{ARC_PARTY:{inGroup:()=>grupo},ARC_SERVIDORES:{atual:()=>atual,abrir(){abriu=true;}}});
    let resultado;
    for(let i=0;i<6;i++){resultado=ui.trocarServidor(permitir);if(resultado!=='aguardando')break;}
    return {atual,confirmacoes,resultado};
}
test('troca apenas pelo botão da confirmação de servidor e não abandona grupos',()=>{
    assert.deepEqual(servidores(),{atual:3,confirmacoes:1,resultado:'confirmada'});
    assert.equal(servidores(true).confirmacoes,0);
    assert.equal(servidores(false,'Comprar item').confirmacoes,0);
});

test('cancela se a margem acabar entre a seleção e o clique final',()=>{
    let leituras=0;
    const resultado=servidores(false,undefined,()=>++leituras<=4);
    assert.deepEqual(resultado,{atual:2,confirmacoes:0,resultado:'semTempo'});
});
