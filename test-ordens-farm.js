const assert=require('node:assert/strict'),api=require('./unificado/integracao'),farm=require('./unificado/farm');
let chat=[{seq:1,nick:'L',text:'@f5'}],eu='V',id=1,tempo=1000,exec=[],out=[],reload=0,ocupado=false;
const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
const pagina={ARC_PARTY:{party:()=>({id,leader:'L'}),members:()=>[{nick:'L',leader:true},{nick:'V'}],you:()=>eu,state:()=>({chat})},
 arcUI:{chat:{send:(canal,text)=>{out.push([canal,text]);chat.push({nick:eu,text,seq:chat.length+1});return true}}}};
const rt=global.ARCCompletoRuntime={config:{modo:'upar'},atividadeAtual:()=>'upar',emEncontro:()=>ocupado,core:{bloqueado:()=>false,retomar:()=>exec.push('ligar')},
 motores:{upar:{follow:x=>{exec.push(x);return 'Follow ligado'}}},log(){},salvar:c=>rt.config=c};
const montar=()=>rt.ordensGrupo=api.controleGrupo(rt,pagina,storage,()=>reload++,()=>tempo);
let ctrl=montar();const tick=()=>ctrl.conferir();
tick();chat=[...chat];tick();assert.equal(reload,0);
for(const [nick,text] of [['Z','@vem'],['L','oi @vem'],['V','@f5?']])chat.push({nick,text});
tick();assert.deepEqual(exec,[]);assert.equal(reload,0);
assert.equal(api.entenderComando('/f5?'),null);
assert.equal(api.entenderComando('/reload'),'f5');
api.responderComando('/vem',{},storage);assert.deepEqual(out,[['grupo','@vem']]);
ocupado=true;tick();assert.deepEqual(exec,[]);ocupado=false;tick();tick();
assert.deepEqual(exec,['vem','ligar']);
api.responderComando('/f5',{},storage);tick();tick();assert.equal(reload,1);
assert.deepEqual(out.at(-1),['grupo','@f5']);
ctrl=montar();tick();chat=[...chat];tick();assert.equal(reload,1);
tempo+=20000;eu='L';tick();rt.config.modo='globais';
chat.push({nick:'V',text:'@vem',seq:9});tick();
assert.equal(exec.at(-1),'followOff');assert.equal(rt.config.modo,'upar');assert.equal(reload,2);
id=null;ctrl=montar();assert.match(ctrl.enviar('@vem'),/Sem grupo/);assert.equal(out.length,2);
const rota=farm.rotaBuild('lutador',3,1),ranks={};
for(const [,id,r] of rota.slice(0,6))ranks[id]=r;
assert.deepEqual(farm.proxima(rota,91,ranks).slice(1),['u_ritmo_caca',3,2,400]);
assert.equal(farm.gratuita(rota,91,ranks,7,new Set()),null);
let livre=farm.gratuita(rota,91,ranks,84,new Set());
assert.equal(livre[1],'vt3_l_gancho');ranks[livre[1]]=1;
assert.equal(farm.proxima(rota,91,ranks)[1],'u_ritmo_caca');
console.log('OK · Grupo, ntfy, eco, histórico, líder, modo, reserva e retorno à maestria');

async function semOuro(){
    const cl='lutador',t=3,b=1,modo='farm',nv=91;
    let saldo=84,aberto=false,aba,ouro=53;
    const compras=[],ranks={};
    for(const [,id,r] of rota.slice(0,6))ranks[id]=r;
    global.ARCPrepararBuild=require('./unificado/builds');
    const abas=['I','II','III','IV'].map((nome,i)=>({nome,lock:i>=t,classList:{contains:()=>i>=t}}));
    const fixos={
        '#vtCampo':{getAttribute:()=>'?classe='+cl+'&mapa=teste'},
        '.rhb-build.is-on':{dataset:{i:String(b-1)}},
        '.rhb-x':{click(){aberto=false}}
    };
    const rt={config:{presetFarm:modo},canAct:m=>m==='upar',buildNecessaria:()=>b,core:{buildAtiva:()=>b,bloqueado:()=>false}};
    const api={rt,txt:x=>x?.nome||'',visivel:Boolean,espera:async()=>{},log(){},nivel:()=>nv,tier:()=>t,
        abrirAba:async re=>{aba=re;return true;}};
    global.document={querySelectorAll:s=>s==='.rhb-aba'?abas:[],querySelector:s=>{
        if(s==='#rhbOverlay')return aberto?{}:null;
        if(s==='.rav-t[data-k="skill"]')return saldo?{nome:String(saldo),click(){aberto=true}}:null;
        if(s==='.rhb-pts b')return {nome:String(saldo)};
        if(!s.startsWith('[data-rhbid='))return fixos[s]||null;
        const id=s.split('"')[1],a=farm.itens[id][1];
        if(!aba.test(typeof a==='number'?abas[a-1].nome:a))return null;

        const item=rota.find(x=>x[1]===id&&x[2]===(ranks[id]||0)+1);
        const custo=item?.[3],preco=item?.[4]||(id==='vt3_l_gancho'?25:0);
        return {querySelector:sel=>sel==='.rhb-mais'?{
            disabled:preco>ouro,title:preco>ouro?'Ouro insuficiente — este rank custa '+preco+' de ouro':
            'Evoluir — custa '+custo+' ponto'+(custo>1?'s':'')+(preco?' + '+preco+' de ouro':''),
            click(){assert(ouro>=preco);ouro-=preco;saldo-=custo;ranks[id]=item[2];compras.push(id);}
        }:{nome:(ranks[id]||0)+'/5'}};
    }};
    await farm.executar(api);
    assert(compras.length>0);assert(!compras.includes('vt3_l_gancho'));assert.equal(ouro,53);
    assert.equal(ranks.u_ritmo_caca,2);assert(saldo>=7);
    compras.length=0;ouro=400;await farm.executar(api);
    assert.equal(compras[0],'u_ritmo_caca');assert.equal(ouro,0);assert.equal(ranks.u_ritmo_caca,3);
    console.log('OK · Nv 91 com 53 ouro, ignorou rank pago e voltou ao R3 com 400');
}
semOuro().catch(e=>{console.error(e);process.exitCode=1});
