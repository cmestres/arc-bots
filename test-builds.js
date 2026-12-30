const assert=require('node:assert/strict'),f=require('./unificado/farm');
global.VTAHK={clique:el=>el?.click?.(),cliquePonto:(w,x,y,falha)=>falha?.(),tecla:(k,c,falha)=>falha?.()};
const LIMITES={1:100,2:200,3:400,4:600};
const totals=[];
let combinacoes=0,validas=0,niveis=0;
for(const cl of Object.keys(f.nomes))for(let t=1;t<=4;t++)for(let b=1;b<=3;b++){
    const rota=f.rotaBuild(cl,t,b),ref=f.referencia(cl,t,b);
    const {ativos,orcamento,total}=f.otimizar(cl,t,b,ref);
    let max=0;
    function busca(i,pts,dano){
        if(i===ativos.length){
            combinacoes++;
            if(pts<=orcamento){validas++;max=Math.max(max,dano);}
            return;
        }
        const x=ativos[i];
        const alvos=b===3||!(x[6]&1)?1:b===2?2:1.5;
        for(let k=0;k<4;k++)busca(i+1,pts+[0,2,6,14][k],dano+x[5]*alvos*(10+k)*2/(20-k));
    }
    busca(0,0,0);assert(Math.abs(max-total)<1e-6);
    const gasto={},ranks={};let custo=0,ouro=0;
    const skills=new Map(f.catalogo[cl].map(x=>[x[0],x]));
    const permitidas=[[],['Arcanista','Mestre do Up'],['Delver','Joalheiro','Pescador','Arcanista'],['Gladiador','Arcanista']];
    for(let nv=1;nv<=LIMITES[t];nv++){
        niveis++;
        for(const evento of rota.filter(a=>a[0]===nv)){
            const [,id,r,c,g]=evento;
            const [nome,aba]=f.itens[id];
            assert.deepEqual(f.proxima(rota,nv,ranks),evento);
            assert.equal(r,(ranks[id]||0)+1);
            if(typeof aba==='number'){
                const x=skills.get(id);
                assert(x&&x[2]<=t&&x[3]<=nv&&r<=4&&g===0&&c===2**(r-1),cl+' '+id+' '+nv);
            }else{
                assert(permitidas[b].includes(aba));
                const fim=['a_tempestade','u_lenda_cacada','d_lenda_masmorra','g_campeao_coliseu','j_obra_prima','p_mestre_aguas'].includes(id);
                const tres=['j_mao_aldric','d_folego_heroi','g_passo_arena','u_ima_butim','a_elemental'].includes(id);
                const dois=['a_poder_arcano','a_barreira','u_toque_brasgor','u_faro_raro','g_vigor_campeao','g_folego_arena','d_pe_leve','d_pele_pedra','j_pechincha','j_afinidade'].includes(id);
                assert(nv>=(fim||tres?40:dois?25:10));
                assert((gasto[aba]||0)>=(fim?20:tres?18:dois?8:0));
                assert(r<=(fim?1:5));assert.equal(c,fim?5:[0,1,1,2,2,3][r]);assert.equal(g,fim?2000:[0,150,250,400,600,900][r]);
                gasto[aba]=(gasto[aba]||0)+c;
            }
            custo+=c;ouro+=g;ranks[id]=r;
        }
        assert(custo<=nv-1);
        assert.equal(f.proxima(rota,nv,ranks),undefined);
        for(const tipo of [[],['farm','boss'],['dg'],['pvp']][b]){
            const s=f.resumoBuild(cl,t,nv,tipo);
            assert(s.barra.length<=8&&new Set(s.barra).size===s.barra.length);
            assert.equal(s.ouro,ouro);assert.deepEqual(s.ranks,ranks);
            for(const nome of s.barra)assert(Object.keys(ranks).some(id=>f.itens[id][0]===nome));
        }
    }
    if(b===1)assert.equal(ranks.u_ritmo_caca,5);
    if(b===2){assert.ok(gasto.Pescador>=25,'Pescador para ouro'); // sem Faro de Raridade (troféu)
        assert(ranks.d_lenda_masmorra); if(t>=2)assert(ranks.a_tempestade);
        if(t===1)assert(!gasto.Joalheiro,'T1: sem Joalheiro, só Pescador + Delver + Arcanista');
        else {
            assert.equal(gasto.Joalheiro,50,'T2+: Joalheiro 50 + Pescador + Delver + Arcanista');
            const prof=rota.filter(([,id])=>['Joalheiro','Pescador'].includes(f.itens[id][1]));
            const ultimoJ=prof.map(([,id])=>f.itens[id][1]).lastIndexOf('Joalheiro');
            const primeiroP=prof.findIndex(([,id])=>f.itens[id][1]==='Pescador');
            assert.ok(ultimoJ>=0&&primeiroP>ultimoJ,'T2+: Joalheiro completo antes de Pescador');
        }
        // Ordem pedida na Build 2: profissões completas -> habilidades (Luta) -> Delver -> Arcanista.
        const primeiraLuta=rota.findIndex(([,id])=>typeof f.itens[id][1]==='number');
        const ultimaProf=rota.reduce((m,[,id],i)=>['Joalheiro','Pescador'].includes(f.itens[id][1])?i:m,-1);
        const primeiroDelver=rota.findIndex(([,id])=>f.itens[id][1]==='Delver');
        const primeiroArcanista=rota.findIndex(([,id])=>f.itens[id][1]==='Arcanista');
        if(t>=2)assert.ok(primeiraLuta>ultimaProf,'T2+: habilidades só depois de Joalheiro+Pescador');
        else assert.ok(primeiraLuta>ultimaProf,'T1: habilidades só depois do Pescador');
        assert.ok(primeiraLuta>=0&&primeiroDelver>primeiraLuta,'Build 2: Delver só depois das habilidades');
        assert.ok(primeiroArcanista>primeiroDelver,'Build 2: Arcanista só depois de Delver');
    }
    if(b===3)assert(ranks.g_campeao_coliseu&&ranks.a_tempestade);
    const obtido=ativos.reduce((s,x)=>{let k=ranks[x[0]]-1;return s+x[5]*(b===3||!(x[6]&1)?1:b===2?2:1.5)*(1+k/10)/(1-k/20)},0);
    assert(Math.abs(obtido-max)<1e-6);
    totals.push({cl,t,b,custo,ouro,gasto});
}
assert.equal(totals.length,72);
for(const [m,slot] of [['farm',1],['skills',1],['joias',2],['pvp',3],['manual',0],['simular',0],['original',0]]){
 for(let a=1;a<=3;a++)for(let b=1;b<=3;b++)for(let c=1;c<=3;c++){
    const rt={config:{presetFarm:m},canAct:()=>true,core:{buildAtiva:()=>a,bloqueado:()=>false},buildNecessaria:()=>b};
    const abas=['I','II','III','IV'].map((nome,i)=>({nome,lock:i>1}));
    assert.equal(f.autorizado(rt,m,2,abas,String(c-1)),slot===a&&a===b&&b===c);
 }
}
console.log({planos:totals.length,niveis,combinacoes,validas});
async function simular(cl,t,b){
    let nv=1,saldo=0,aberto=false,aba,compras=0;
    const ranks={},rota=f.rotaBuild(cl,t,b),modo=['','skills','joias','pvp'][b];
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
        const id=s.split('"')[1],a=f.itens[id][1];
        if(!aba.test(typeof a==='number'?abas[a-1].nome:a))return null;
        return {querySelector:sel=>sel==='.rhb-mais'?{title:'Evoluir',click(){
            const item=rota[compras++];assert.equal(item[1],id);assert.equal(item[0],nv);assert(aberto);
            ranks[id]=(ranks[id]||0)+1;saldo-=item[3];assert(saldo>=0);
        }}:{nome:(ranks[id]||0)+'/5'}};
    }};
    for(nv=2;nv<=LIMITES[t];nv++){
        saldo++;
        // executar compra no máximo 12 ranks por chamada; um nível pode ter mais de 12 compras.
        let anteriores;
        do { anteriores=compras; await f.executar(api); } while(compras>anteriores);
        assert(!aberto);
        assert.equal(compras,rota.filter(x=>x[0]<=nv).length,cl+' B'+b+' Nv '+nv);
    }
    return compras;
}
(async()=>{
 let n=0;
 for(const cl of Object.keys(f.nomes))for(const t of [1,2,3,4])for(const b of [1,2,3])n+=await simular(cl,t,b);
 console.log(n+' compras de habilidades simuladas sem jogo real');
})().catch(e=>{console.error(e);process.exitCode=1;});

