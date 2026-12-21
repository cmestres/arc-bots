
const test = require('node:test');
const assert = require('node:assert/strict');
const {criar, escolherRara, criarOportunista} = require('../unificado/mineracao');

function ambiente({modo='mineracao',nivel=7,teto=0,alternarMina=true,jazidas=[],disponivel=true}={}){
    let t=10000,barra=false,limpezas=0,trocas=0,movimento=true;
    const cliques=[],destinos=[],logs=[],pausas=[],status=[];
    const config={nivelMaxMinerio:teto,alternarMina};
    const estado={mina:true,pos:[32,30],el:{},info:{nv:nivel,xp:10,dur:89,max:89,meta:300}};
    const rt={config,canAct:()=>true,prepararColeta:()=>true,prepararModo:()=>true,
        status:m=>status.push(m),log:m=>logs.push(m),pausar:m=>pausas.push(m)};
    const ui={
        ler:()=>estado,fechar(){estado.el=null;return true;},abrir(){estado.el={};},
        campo(pos,p,r){
            if(p){destinos.push({p,t});if(movimento)estado.pos=p;return movimento;}
            cliques.push({...r,t});return true;
        },
        trocarServidor(){trocas++;return 'indisponivel';}
    };
    const radar={
        ler:()=>disponivel?jazidas.map(j=>({...j,t})):[],
        ocupado:()=>barra,disponivel:()=>disponivel,
        limpar(){limpezas++;disponivel=true;}
    };
    const motor=criar(rt,ui,()=>t,radar,{modo});
    return {rt,estado,motor,cliques,destinos,logs,pausas,status,get now(){return t;},
        get limpezas(){return limpezas;},get trocas(){return trocas;},
        barra(v){barra=v;},movimento(v){movimento=v;},
        rodar(ms){
            const fim=t+ms;
            while(t<fim && !pausas.length){t+=200;motor.tick();}
        },
        ate(f,ms=60000){
            const fim=t+ms;
            while(!f() && t<fim && !pausas.length){t+=200;motor.tick();}
            assert.deepEqual(pausas,[]);assert.ok(f(),motor.resumo());
        }
    };
}
const ferro={s:'Jazida de Ferro',nv:1,x:400,y:400,dist:50};
const jade={s:'Jazida de Jade',nv:2,x:600,y:400,dist:30};
const ouro={s:'Jazida de Ouro Rúnico',nv:7,x:800,y:400,dist:15};

test('o teto escolhido limita jazidas e região sem ultrapassar a profissão em ambos os modos',()=>{
    for(const modo of ['mineracao','chefesMineracao']){
        for(const [nivel,teto,esperado] of [[7,1,1],[7,2,2],[7,0,7],[1,9,1],[2,100,2]]){
            const h=ambiente({modo,nivel,teto,jazidas:[ouro,jade,ferro]});
            h.ate(()=>h.cliques.length);
            assert.equal(h.cliques[0].nv,esperado,modo);
            assert.match(h.motor.resumo(),new RegExp('minérios até Nv '+esperado));
        }
        const h=ambiente({modo,nivel:7,teto:1,jazidas:[]});
        h.ate(()=>h.trocas>0);
        assert.ok(h.destinos.length>0);
        assert.ok(h.destinos.every(({p:[x,y]})=>x<=60 && y<=50));
    }
});

test('a coleta oportunista respeita a configuração máxima e mantém a profissão como limite',()=>{
    const lista=[ouro,jade,ferro];
    assert.equal(escolherRara(lista,{nv:7,dur:89},1).nv,1);
    assert.equal(escolherRara(lista,{nv:7,dur:89},0).nv,7);
    assert.equal(escolherRara(lista,{nv:1,dur:89},100).nv,1);
    let t=10000,aberta=false,cliques=[];
    const rt={config:{nivelMaxMinerio:1},canAct:()=>true,status(){},log(){}};
    const ui={ler:()=>({pos:[32,30],el:aberta,info:{nv:7,dur:89,xp:10}}),
        abrir(){aberta=true;},fechar(){aberta=false;return true;},
        campo(pos,p,r){cliques.push(r);return true;}};
    const op=criarOportunista(rt,ui,{ler:()=>lista,limpar(){}},()=>t);
    for(let i=0;i<10 && !cliques.length;i++){t+=400;op.tentar('Salinas dos Ossos',100,()=>false);}
    assert.equal(cliques[0].nv,1);
});

test('sem resposta da primeira jazida, busca outra em menos de três segundos sem repetir o clique',()=>{
    const outra={...ferro,x:700,dist:70};
    for(const modo of ['mineracao','chefesMineracao']){
        const h=ambiente({modo,nivel:1,jazidas:[ferro,outra]});
        h.ate(()=>h.cliques.length===1);
        h.ate(()=>h.cliques.length>=2,3000);
        assert.deepEqual(h.cliques.slice(0,2).map(r=>r.x),[400,700]);
        assert.ok(h.cliques[1].t-h.cliques[0].t<=3000);
        assert.ok(h.logs.some(m=>m.includes('sem resposta da jazida')));
    }
});

test('uma barra de coleta ativa protege a jazida mesmo após o prazo de tentativa sem movimento',()=>{
    const h=ambiente({nivel:1,jazidas:[ferro,{...ferro,x:700,dist:80}]});
    h.ate(()=>h.cliques.length===1);
    h.barra(true);h.rodar(10000);
    assert.equal(h.cliques.length,1);
    assert.deepEqual(h.pausas,[]);
    h.estado.premio={};h.barra(false);
    h.ate(()=>h.cliques.length===2,3000);
});

test('radar indisponível reconecta e retoma sem clique cego',()=>{
    const h=ambiente({nivel:1,jazidas:[ferro],disponivel:false});
    h.ate(()=>h.cliques.length>0,12000);
    assert.ok(h.limpezas>0);
    assert.ok(h.logs.some(m=>m.includes('Reconectando radar')));
});

test('aviso antigo de coleta sem barra não bloqueia indefinidamente a busca',()=>{
    const h=ambiente({nivel:1,jazidas:[ferro]});
    h.estado.ocupado=true;
    h.rodar(10000);assert.equal(h.cliques.length,0);
    h.ate(()=>h.cliques.length>0,18000);
    assert.ok(h.logs.some(m=>m.includes('aviso de coleta antigo')));
});

test('troca de servidor indisponível volta a examinar o mapa antes do minuto de espera',()=>{
    const h=ambiente({nivel:1,jazidas:[]});
    h.ate(()=>h.trocas===1);
    const antes=h.destinos.length,t=h.now;
    h.ate(()=>h.destinos.length>antes,12000);
    assert.ok(h.now-t<60000);
    assert.equal(h.trocas,1);
});

test('deslocamentos recusados rearmam o radar e o percurso uma vez antes de suspender',()=>{
    const h=ambiente({nivel:1,jazidas:[],alternarMina:false});
    h.movimento(false);
    h.ate(()=>h.limpezas>=1,15000);
    assert.deepEqual(h.pausas,[]);
    const antes=h.destinos.length;
    h.movimento(true);
    h.ate(()=>h.destinos.length>antes,8000);
    assert.ok(h.logs.some(m=>m.includes('Reiniciando a busca')));
});
