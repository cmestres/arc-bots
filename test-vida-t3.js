const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/ARC-Bot-Completo.user.js','utf8');
function trecho(a,b){
    const i=src.indexOf(a), j=src.indexOf(b,i);
    assert.ok(i>=0 && j>i,a);
    return src.slice(i,j);
}
const codigo=[
    trecho('    const ultimo = {};','    // clique "completo"'),
    trecho('    function porcentagem(classeBarra)','    // v1.2: o jogo mudou'),
    trecho('    const naArena = () =>','    const janelaChefeAberta'),
    trecho('    function anteciparVidaT3','    // Usa os buffs configurados'),
    trecho('    function qtdNaBarra(sel)','    // quantidade na linha da loja'),
    trecho('    function vigiarVida()', '    setInterval(vigiarVida,')
].join('\n');
function ambiente(){
    const s={hp:80,mp:100,st:100,estoque:100,tempo:1000,modo:'chefesXP',nome:'Lichmor',cliques:[]};
    const barras={'rpv-hp':'hp','rpv-mp':'mp','rpv-st':'st'};
    const botoes={'.rcb-pot.rcb-hp':'hp','.rcb-pot.rcb-mp':'mp','.rcb-pot.rcb-stp':'st'};
    const x={cfg:{ligado:true,hp:70,hpT3:85,mp:50,res:40,usarPocoes:true},captchaDesde:0,
        Date:{now:()=>s.tempo},RT:{atividadeAtual:()=>s.modo,motores:{dungeon:{vida:()=>s.cliques.push('dg')}}},
        POCAO_MIN:50,visivel:b=>!!b&&!b.hidden,sincronizarBarras(){},
        clicar:b=>s.cliques.push(b.tipo),document:{
            getElementById:id=>id==='wbrRound'&&s.sorteio,
            querySelector(sel){
                if(sel==='.rmp-mini')return {innerText:s.mini??'Chefe · '+s.nome,hidden:s.oculto};
                if(barras[sel.slice(1)])return {firstElementChild:{style:{width:s[barras[sel.slice(1)]]+'%'}}};
                if(botoes[sel])return {tipo:botoes[sel],innerText:s.estoque+'\n1',disabled:s.desativado,
                    classList:{contains:c=>s.classe===c}};
                return null;
            }
        }};
    vm.runInNewContext(codigo,x);
    s.x=x;s.tick=()=>{s.cliques=[];x.vigiarVida();s.tempo+=1200;return s.cliques;};
    return s;
}
const modos=['globais','chefesXP','chefesPesca','chefesMineracao'];
const T3=['Lichmor','Vulkaris','Sangrael','Cristalith','Asurak','Abyssor','Muralthor','Seraphiel','Nihilor','Solaryth','Chronaxis','Draconyx','Valkyra'];
test('todos os chefes T3+ antecipam a cura nos quatro modos de chefe',()=>{
    const s=ambiente();
    for(const modo of modos)for(const nome of T3){
        Object.assign(s,{modo,nome,hp:85});assert.deepEqual(s.tick(),[]);
        s.hp=84.9;assert.deepEqual(s.tick(),['hp']);assert.equal(s.x.cfg.hp,70);
        s.nome='Kraknar';assert.deepEqual(s.tick(),[]);
    }
});
test('T1, T2 e demais chefes mantêm a curva de consumo configurada',()=>{
    const s=ambiente();
    for(const nome of ['Vórmara','Krumdar','Zephyra','Ignaroth','Thalzor','Umbrak',
        'Grimvald','Sylvenor','Skarthis','Taurgon','Morvathar','Kraknar','Medusa',
        'Lichmor II','Vulkaris antigo','']){
        for(let hp=0;hp<=100;hp++){
            Object.assign(s,{nome,hp});assert.deepEqual(s.tick(),hp>0&&hp<70?['hp']:[],nome);
        }
    }
});
test('campo, coleta, sobrevivência, chefes de mapa, dungeon e sorteio',()=>{
    const s=ambiente();
    for(const modo of ['upar','mapa','pesca','mineracao','sobrevivencia','pocoes','rotina']){
        s.modo=modo;assert.deepEqual(s.tick(),[]);
    }
    s.modo='dungeon';assert.deepEqual(s.tick(),['dg']);
    s.modo='chefesXP';s.sorteio=true;assert.deepEqual(s.tick(),[]);
    s.sorteio=false;s.mini='Salinas Malditas';assert.deepEqual(s.tick(),[]);
    s.mini='Boss · Vulkaris';s.oculto=true;assert.deepEqual(s.tick(),[]);
    s.oculto=false;assert.deepEqual(s.tick(),['hp']);
});
test('reserva de 50, zero, limite maior, recarga, pausa e outros recursos',()=>{
    const s=ambiente();
    for(const estoque of [50,49,1,'?']){s.estoque=estoque;assert.deepEqual(s.tick(),[]);}
    s.hp=68;s.estoque=49;assert.deepEqual(s.tick(),['hp']);
    s.hp=80;s.estoque=51;assert.deepEqual(s.tick(),['hp']);
    s.tempo-=501;assert.deepEqual(s.tick(),[],'T3+: no mínimo 0,7 s entre duas poções de vida');
    assert.deepEqual(s.tick(),['hp'],'T3+: bebe de novo em até 1,2 s');
    for(const classe of ['zero','rcb-recarga']){s.classe=classe;assert.deepEqual(s.tick(),[]);}
    s.classe='';s.desativado=true;assert.deepEqual(s.tick(),[]);s.desativado=false;
    s.x.cfg.hp=0;s.hp=25;assert.deepEqual(s.tick(),[]);
    s.x.cfg.hp=95;s.hp=90;assert.deepEqual(s.tick(),['hp']);
    s.x.cfg.hp=70;s.x.cfg.hpT3=0;s.hp=75;assert.deepEqual(s.tick(),[]);
    s.x.cfg.hpT3=85;s.mp=49;s.st=39;assert.deepEqual(s.tick(),['hp','mp','st']);
    s.x.cfg.ligado=false;assert.deepEqual(s.tick(),[]);s.x.cfg.ligado=true;
    s.x.captchaDesde=1;assert.deepEqual(s.tick(),[]);s.x.captchaDesde=0;
    s.hp=0;assert.deepEqual(s.tick(),[]);
    s.hp=80;s.mp=s.st=100;s.x.cfg.usarPocoes=false;assert.deepEqual(s.tick(),[]);
});

test('farm de Upar e Chefes + Upar deixa as poções com o Automático; em chefe o bot bebe',()=>{
    const s=ambiente();Object.assign(s,{hp:30,mp:10,st:10});
    for(const modo of ['upar','chefesXP']){
        s.modo=modo;s.mini='Salinas Malditas';assert.deepEqual(s.tick(),[],modo+' no farm');
        for(const mini of ['Chefe · Kraknar','Boss · Kraknar','Chefe — Guardião']){s.mini=mini;assert.deepEqual(s.tick(),['hp','mp','st'],modo+' '+mini);}
        s.mini='Salinas Malditas';s.x.JOGO={ARC_VTCACA:{chefeMapa:()=>true}};assert.deepEqual(s.tick(),['hp','mp','st'],'chefe de mapa');delete s.x.JOGO;
    }
    s.mini='Salinas Malditas';
    for(const modo of ['globais','mapa','sobrevivencia','pesca']){s.modo=modo;assert.deepEqual(s.tick(),['hp','mp','st'],modo);}
});

test('fora de T3+ a vida mantém 0,7 s entre poções e usa a tabela do jogo quando existe',()=>{
    const s=ambiente();
    Object.assign(s,{nome:'Kraknar',hp:60});
    assert.deepEqual(s.tick(),['hp']);
    s.tempo-=501;assert.deepEqual(s.tick(),[],'T2 espera ao menos 0,7 s');
    s.x.JOGO={WORLD_BOSS_DEFS:{kraknar:{key:'kraknar',short:'Kraknar',tier:3,level:130}}};
    s.tempo+=100;s.hp=80;assert.deepEqual(s.tick(),['hp'],'tier vindo do jogo prevalece');
    s.x.JOGO={WORLD_BOSS_DEFS:{lichmor:{key:'lichmor',short:'Lichmor',tier:2,level:180}}};
    s.nome='Lichmor';s.tempo+=100;assert.deepEqual(s.tick(),[]);
});
