const test=require('node:test');
const assert=require('node:assert/strict');
const {criar,clique,estado}=require('../unificado/gravacao');

test('rotina manual registra mudanças, pausa, marcações e recarga sem perder o início',()=>{
    let t=100;
    const g=criar(null,()=>t);
    g.observar({mapa:'minas'});g.observar({mapa:'minas'});
    t+=250;g.observar({mapa:'praça'});g.pausar();
    g.observar({mapa:'oculto'});g.registrar('clique');
    const pausa=criar(JSON.parse(JSON.stringify(g.run)),()=>t);
    assert.equal(pausa.run.ativo,false);
    pausa.retomar();pausa.registrar('marcador',{nota:'chegada'});
    t+=500;
    const volta=criar(JSON.parse(JSON.stringify(pausa.run)),()=>t);
    assert.equal(volta.run.formato,'arc-rotina-v1');
    assert.equal(volta.run.eventos.at(-1).ms,750);
    assert.deepEqual(volta.run.eventos.map(e=>e.tipo),['inicio','estado','estado','pausa','retomada','marcador','recarga']);
});
test('ao atingir o limite, mantém a parte gravada e exige nova sessão',()=>{
    const g=criar(null,()=>10,250);
    g.registrar('marcador',{nota:'x'.repeat(300)});g.retomar();
    assert.equal(g.run.lotado,true);assert.equal(g.run.ativo,false);
    assert.equal(g.run.eventos.length,1);
});
test('estado só extrai posição, mapa e indicadores conhecidos',()=>{
    const doc={querySelector:s=>s==='.rmp-mini'?{textContent:'Praça 114, 42'}:null};
    const campo={VT_MAPA:{nome:'praca',segredo:'x'},VT_MP:{_dbg:()=>({x:300.2,y:140.8,nome:'Pessoa'})}};
    assert.deepEqual(estado(doc,campo),{telas:[],minimapa:[114,42],mapa:'praca',posicao:[300,141]});
    assert.doesNotThrow(()=>estado(doc,{get VT_MAPA(){throw Error('sem acesso');}}));
});
test('ignora entrada privada e eventos sintéticos, reduz texto livre e normaliza coordenadas',()=>{
    const alvo={tagName:'BUTTON',classList:['rtp-prof','conta123'],innerText:'Mineração · nome privado',
        closest:s=>s.includes('input')?null:alvo,matches:()=>true,ownerDocument:{defaultView:{innerWidth:800,innerHeight:400}},
        getBoundingClientRect:()=>({left:30,top:20,width:100,height:40})};
    const evento={button:0,clientX:80,clientY:30,target:alvo};
    assert.equal(clique(evento,'jogo'),undefined);
    evento.isTrusted=true;
    const dados=clique(evento,'jogo');
    assert.equal(dados.acao,'Mineração');assert.deepEqual(dados.classes,['rtp-prof']);
    assert.deepEqual(dados.relativo,[.5,.25]);
    alvo.closest=()=>alvo;
    assert.equal(clique(evento,'jogo'),undefined);
});
