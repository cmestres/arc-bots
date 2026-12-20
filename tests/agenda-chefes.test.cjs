const test=require('node:test');
const assert=require('node:assert/strict');
const {lerAgendaChefes,planejarAgenda,criarEsperaChefes}=require('../unificado/mineracao');

test('lê o prazo absoluto de cada favorito e distingue reaparecimento do fim de um chefe vivo',()=>{
    const linha=(key,alive,ends)=>({getAttribute:()=>key,classList:{contains:()=>alive},
        querySelector:s=>s==='.wb-name'?{textContent:key+' entrada Nv 20 ★'}:ends?{getAttribute:()=>String(ends)}:null});
    const doc={querySelector:s=>s==='.wb-tab-fav'?{classList:{contains:()=>true}}:
        {querySelectorAll:()=>[linha('ignaroth',false,200000),linha('vormara',true,300000),linha('evento',false,null)]}};
    const a=lerAgendaChefes(doc,100000);
    assert.equal(a.pronta,true);assert.equal(a.chefes[0].proximoEm,200000);
    assert.equal(a.chefes[1].proximoEm,null,'o prazo de sumir não é tratado como nascimento');
    assert.equal(a.chefes[2].proximoEm,null);
});

test('escolhe o favorito mais próximo e agenda a consulta para dez segundos antes',()=>{
    const a={pronta:true,chefes:[{key:'b',proximoEm:900000},{key:'a',proximoEm:500000}]};
    const p=planejarAgenda(a,100000);
    assert.equal(p.consultarEm,490000);assert.equal(p.proximo.key,'a');assert.equal(p.janela,false);
    assert.equal(planejarAgenda(a,490000).janela,true);
});

test('horários desconhecidos, vencidos, lista vazia e carregamento usam reconsulta finita',()=>{
    for(const a of [{pronta:false,chefes:[]},{pronta:true,chefes:[]},
        {pronta:true,chefes:[{proximoEm:null}]},{pronta:true,chefes:[{proximoEm:1}]}]){
        const p=planejarAgenda(a,100000);assert.ok(Number.isFinite(p.consultarEm));assert.ok(p.consultarEm>100000);
    }
});

function sessao(){
    let t=100000,xp=10,fechamentos=0,cancelamentos=0,campos=0,atuais=['ignaroth'];
    const nascimento=t+120000,status=[],cfg={ligado:true};
    const s={mina:true,pos:[20,22],el:{},info:{nv:1,dur:80,max:81,xp,meta:300}};
    const ui={ler:()=>s,fechar(){s.el=null;return true;},abrir(){xp+=80;s.el={};s.info={...s.info,xp};},
        campo(){campos++;return true;},cancelar(){cancelamentos++;s.el=null;},
        fecharChefes(){fechamentos++;return true;},favoritosAtuais:()=>atuais,
        agendaChefes:()=>({pronta:true,chefes:[{key:'ignaroth',nome:'Ignaroth',proximoEm:nascimento}]})};
    const rt={core:{cfg},canAct:()=>cfg.ligado,emEncontro:()=>false,config:{},
        prepararColeta:()=>true,prepararModo:()=>true,status:m=>status.push(m),log(){},pausar:assert.fail};
    const m=criarEsperaChefes(rt,ui,()=>t);m.aguardar(()=>true);
    return {m,cfg,status,nascimento,agora:()=>t,advance(ms=1000,controle=true){t+=ms;if(controle)m.acompanhar();m.tick();},
        editar(v){atuais=v;},contagens:()=>({fechamentos,cancelamentos,campos})};
}

test('minera por mais de um minuto sem reabrir chefes e interrompe exatamente no aviso de dez segundos',()=>{
    const h=sessao();
    for(let i=0;i<109;i++){h.advance();assert.equal(h.m.podeConsultar(),false);}
    assert.ok(h.contagens().campos>1);assert.equal(h.contagens().fechamentos,1);
    h.advance();assert.equal(h.agora(),h.nascimento-10000);assert.equal(h.m.podeConsultar(),true);
    assert.equal(h.m.permitido(),false);
    const antes=h.contagens();h.m.consultar();h.m.aguardar(()=>true);
    assert.equal(h.contagens().fechamentos,antes.fechamentos,'na espera final mantém a lista aberta');
    assert.match(h.status.at(-1),/Ignaroth.*10 s/);
    assert.match(h.m.resumo(),/aguardando Ignaroth/);
    for(let i=0;i<5;i++)h.advance();
    assert.equal(h.contagens().campos,antes.campos);
});

test('nascimento antecipado ou aleatório de favorito adianta a consulta; outros chefes não interferem',()=>{
    const h=sessao();h.advance();h.m.avisarNascimento('outro');assert.equal(h.m.podeConsultar(),false);
    h.m.avisarNascimento('ignaroth');assert.equal(h.m.podeConsultar(),true);assert.equal(h.m.permitido(),false);
});

test('editar favoritos invalida os horários e perda do controlador cancela a coleta',()=>{
    const h=sessao();h.advance();h.editar(['vormara']);h.advance();
    assert.equal(h.m.podeConsultar(),true);assert.equal(h.m.permitido(),false);
    const parado=sessao();parado.advance(3100,false);assert.equal(parado.m.permitido(),false);
    assert.equal(parado.m.podeConsultar(),true);
});

test('avisos de nascimento enquanto pausado não fecham janelas do usuário',()=>{
    const h=sessao();h.cfg.ligado=false;const antes=h.contagens();
    h.m.avisarNascimento('ignaroth');assert.deepEqual(h.contagens(),antes);
});

test('troca na mineração exige mais de 60 s até o primeiro nascimento, com todos os horários conhecidos',()=>{
    function simular(prazos){
        let t=100000,primeira=null;
        const chefes=prazos.map((ms,i)=>({key:String(i),proximoEm:ms===null?null:t+ms}));
        const s={mina:true,pos:[100,60],el:{},info:{nv:5,dur:89,max:89,xp:10,meta:300}};
        const ui={ler:()=>s,fechar(){s.el=null;return true;},alcance:()=>[100,65],
            agendaChefes:()=>({pronta:true,chefes}),trocarServidor(){primeira=t-100000;return 'confirmada';}};
        const rt={config:{},canAct:()=>true,emEncontro:()=>false,prepararColeta:()=>true,
            prepararModo:()=>true,status(){},log(){},pausar:assert.fail};
        const m=criarEsperaChefes(rt,ui,()=>t,{ler:()=>[],ocupado:()=>false,limpar(){}});
        m.aguardar(()=>true);
        for(let i=0;i<22 && primeira===null;i++){t+=500;m.acompanhar();m.tick();}
        return primeira;
    }
    const inicio=simular([120000]);
    assert.ok(inicio>0);
    assert.equal(simular([120000,inicio+60001]),inicio);
    assert.equal(simular([120000,inicio+60000]),null);
    assert.equal(simular([inicio+59000]),null);
    assert.equal(simular([120000,null]),null);
    assert.equal(simular([]),null);
});
