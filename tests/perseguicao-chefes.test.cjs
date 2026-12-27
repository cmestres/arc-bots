const test=require('node:test');
const assert=require('node:assert/strict');
const {criar,lerContexto,MODOS}=require('../unificado/perseguicao');

function sim(modo='globais'){
    let t=10000,bloqueado=false,janela=false,leituras=0;
    const cfg={ligado:true,perseguirChefes:true},moves=[],autos=[],logs=[];
    const rt={core:{cfg},atividadeAtual:()=>modo,
        canAct:ms=>cfg.ligado && ms.includes(modo) && !bloqueado,log:m=>logs.push(m)};
    const c={win:{},k:1.3,heroi:{x:0,y:0,stats:{hp:100}},chefe:{x:300,y:0,stats:{hp:500}},
        V:{vaiPara(x,y){moves.push([x,y]);return true;},auto(v){autos.push(v);}}};
    let leitura=c;
    // 3.44.2: movimento e Automatico passam pela ponte (cliqueMundo/auto), nao mais por V.vaiPara/V.auto.
    globalThis.VTAHK={cliqueMundo(win,x,y){moves.push([x,y]);return Promise.resolve(true);},auto(V,v){autos.push(v);return Promise.resolve(true);}};
    globalThis.VTAHK_v = c.V;
    const m=criar(rt,{ler:()=>{leituras++;return leitura;},agora:()=>t,bloqueado:()=>janela});
    return {cfg,c,m,moves,autos,logs,rt,tick(ms=100){t+=ms;m.tick();},
        bloquear(v){bloqueado=v;},janela(v){janela=v;},leitura(v){leitura=v;},leituras:()=>leituras};
}

test('opção desligada preserva o combate; ativa aproximação nos modos simples e mistos',()=>{
    const h=sim();h.cfg.perseguirChefes=false;h.tick();
    assert.equal(h.moves.length,0);assert.equal(h.leituras(),0);
    for(const modo of MODOS){const h=sim(modo);h.tick();assert.equal(h.m.aproximando(),true,modo);assert.equal(h.moves.length,1,modo);}
    for(const modo of ['mineracao','pesca','dungeon','sobrevivencia','pocoes']){
        const h=sim(modo);h.tick();assert.equal(h.moves.length,0,modo);
    }
});

test('se aproxima com escala do mapa, retoma o automático perto e acompanha o chefe quando se afasta',()=>{
    const h=sim();h.tick();assert.deepEqual(h.moves,[[318.5,0]]);
    h.c.heroi.x=245;h.tick();assert.equal(h.m.aproximando(),false);assert.deepEqual(h.autos,[true]);
    h.tick();assert.equal(h.moves.length,1,'não oscila perto do chefe');
    h.c.chefe.x=500;h.tick();assert.equal(h.moves.length,2);
    assert.deepEqual(h.moves.at(-1),[578.5,0]);
});

test('recalcula a posição de um chefe móvel sem mandar movimento a cada verificação',()=>{
    const h=sim();h.tick();h.c.chefe.y=200;
    h.tick(499);assert.equal(h.moves.length,1);
    h.tick(1);assert.equal(h.moves.length,2);assert.ok(h.moves[1][1]>0);
});

test('pausa, desmarcar a opção, morte e janelas encerram a rota própria',()=>{
    for(const motivo of ['pausa','opcao','morte','captcha','sorteio']){
        const h=sim();h.tick();
        if(motivo==='pausa')h.cfg.ligado=false;
        if(motivo==='opcao')h.cfg.perseguirChefes=false;
        if(motivo==='morte')h.c.heroi.stats.hp=0;
        if(motivo==='captcha')h.bloquear(true);
        if(motivo==='sorteio')h.janela(true);
        h.tick();assert.equal(h.m.aproximando(),false,motivo);
        assert.equal(h.moves.length,1,motivo);
        assert.equal(h.autos.at(-1),motivo==='opcao',motivo);
    }
});

test('chefe morto ou sem posição não recebe novos destinos e libera a coleta normal do baú',()=>{
    for(const motivo of ['morto','ausente','invalido']){
        const h=sim();h.tick();
        if(motivo==='morto')h.c.chefe.stats.hp=0;
        if(motivo==='ausente')h.c.chefe=null;
        if(motivo==='invalido')h.c.chefe.x=NaN;
        h.tick();assert.equal(h.moves.length,1);assert.equal(h.m.aproximando(),false);assert.equal(h.autos.at(-1),true);
    }
});

test('trocar o iframe ou sair da arena descarta a rota sem controlar a instância anterior',()=>{
    const h=sim();h.tick();h.leitura(null);h.tick();assert.equal(h.autos.length,0);assert.equal(h.m.aproximando(),false);
    h.leitura(h.c);h.tick();h.leitura({...h.c,win:{},heroi:{x:290,y:0,stats:{hp:100}}});
    h.tick();assert.equal(h.autos.length,0,'não manda automático à janela anterior');assert.equal(h.m.aproximando(),false);
    const recarregado=sim();recarregado.tick();
    const novasAcoes=[];
    recarregado.leitura({...recarregado.c,heroi:{x:290,y:0,stats:{hp:100}},
        V:{vaiPara(){novasAcoes.push('andar');},auto(){novasAcoes.push('auto');}}});
    recarregado.tick();
    assert.equal(recarregado.autos.length,0,'navegar no mesmo iframe também descarta a API antiga');
    assert.equal(novasAcoes.length,0,'não transfere o estado de aproximação para o motor novo');
});

test('sem avanço por cinco segundos libera o combate e espera antes de tentar outra aproximação',()=>{
    const h=sim();h.tick();h.tick(5000);
    assert.equal(h.m.aproximando(),false);assert.equal(h.autos.at(-1),true);assert.equal(h.logs.length,1);
    h.tick(4999);assert.equal(h.moves.length,1);
    h.tick(1);assert.equal(h.moves.length,2);
});

test('movimento com progresso não é considerado travamento e casts não são interrompidos',()=>{
    const h=sim();h.c.heroi.busy=1;h.tick();assert.equal(h.moves.length,0);
    h.c.heroi.busy=0;h.tick();h.c.heroi.x=10;h.tick(4500);h.c.heroi.x=20;h.tick(4500);
    assert.equal(h.logs.length,0);assert.equal(h.m.aproximando(),true);
});

test('lê o chefe global ou local do iframe visível e usa coordenadas atuais, não posições fixas',()=>{
    let arena='130,40 Chefe · Ignaroth',estado={x:100,y:120,hp:30};
    const global={x:450,y:90,stats:{hp:50}};
    const win={VT_MAPA:{ks:2},VT_MP:{vaiPara(){},auto(){}},
        VT_CHEFE:{heroi:()=>({x:0,y:0,stats:{hp:100}}),mpChefe:()=>global,estado:()=>estado}};
    const iframe={getClientRects:()=>[1],contentWindow:win};
    const doc={querySelector:()=>({innerText:arena}),querySelectorAll:()=>[iframe]};
    const jogo={ARC_VTCACA:{palcoWin:()=>null}};
    assert.equal(lerContexto(doc,jogo).chefe,global);assert.equal(lerContexto(doc,jogo).k,2);
    win.VT_CHEFE.mpChefe=()=>null;assert.equal(lerContexto(doc,jogo).chefe,estado);
    arena='100,50 Arena de Nerûl';estado={x:80,y:75,hp:20};assert.equal(lerContexto(doc,jogo).chefe,estado);
    arena='100,50 Praça';assert.equal(lerContexto(doc,jogo),null);
    arena='Arena de Nerûl';iframe.getClientRects=()=>[];assert.equal(lerContexto(doc,jogo),null);
});

test('3.38.0: depois de captcha, janela ou morte no meio da perseguição, o automático volta mesmo já perto do chefe',()=>{
    for(const motivo of ['captcha','sorteio','morte']){
        const h=sim();h.tick();assert.equal(h.m.aproximando(),true,motivo);
        h.c.heroi.x=220;                                   // já a menos de 90 px do chefe
        if(motivo==='captcha')h.bloquear(true);
        if(motivo==='sorteio')h.janela(true);
        if(motivo==='morte')h.c.heroi.stats.hp=0;
        h.tick();assert.deepEqual(h.autos,[false],motivo);
        for(let i=0;i<5;i++)h.tick();
        assert.deepEqual(h.autos,[false],motivo+': ainda bloqueado');
        h.bloquear(false);h.janela(false);h.c.heroi.stats.hp=100;
        h.tick();assert.deepEqual(h.autos,[false,true],motivo);
        for(let i=0;i<20;i++)h.tick();
        assert.deepEqual(h.autos,[false,true],motivo+': religa uma vez só');
    }
});

test('3.38.0: bot desligado no meio da perseguição não religa o automático sozinho',()=>{
    const h=sim();h.tick();h.c.heroi.x=220;h.cfg.ligado=false;h.tick();
    assert.deepEqual(h.autos,[false]);
    for(let i=0;i<10;i++)h.tick();
    assert.deepEqual(h.autos,[false]);
});

test('3.38.0: fora da arena lê a página a cada 500 ms e começa a perseguir logo que entra',()=>{
    const h=sim();h.leitura(null);
    for(let i=0;i<10;i++)h.tick();
    assert.equal(h.leituras(),2,'1 s fora da arena: duas leituras em vez de dez');
    h.leitura(h.c);
    for(let i=0;i<5;i++)h.tick();
    assert.equal(h.m.aproximando(),true);
    assert.equal(h.moves.length,1);
});
