const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const gravacao = require('./fixtures/tumba-gravada.json');

function tumba(dungeon = 'tumba', opcoes = {}) {
    const primeiro = gravacao.eventos.find(e => e.objetos), timers = [], teclas = new Set();
    const s = { now: 20000, x: primeiro.x, y: primeiro.y, ligado: true, pausas: [], auto: false, ataques: 0,
        hud: 'Tumba do Faraó Esquecido — 0% Moedas 0/8 · Baús 0/10 · Falta: 5 quebráveis, 3 câmaras secretas',
        arm: structuredClone(primeiro.objetos), mobs: [], pontos: [], abertos: new Set(), bloqueios: null };
    const base = { ...gravacao.mapa, blocks: gravacao.mapa.blocos, dg: structuredClone(gravacao.mapa.regras) };
    const V = { _dbg: () => ({ x:s.x/base.ks, y:s.y/base.ks, hp:100, st:100, mana:100, auto:s.auto }),
        _arm: () => s.arm, _inim: () => s.mobs, auto(on) {s.auto=on;},
        dgTeleporta() { throw new Error('Não pode teleportar o herói'); }, dgAbre() {throw new Error('Não pode abrir portas');} };
    const doc = { querySelector: sel => sel === '.vt-chefe-hud' ? {offsetParent:{},innerText:s.hud,contains:()=>false} : sel === '.rpv-hp' ? {textContent:'100/100'} : null,
        querySelectorAll: () => [], dispatchEvent(e) { if(e.type==='keydown')teclas.add(e.key); else teclas.delete(e.key); } };
    const f = { VT_MAPA:base, VT_MP:V, document:doc, frameElement:{offsetParent:{},clientWidth:900},
        VT_MINIMAPA: () => ({chave:[...s.abertos].sort().join(',')+'|'+(s.bloqueios?.length||0),pontos:s.pontos,blocos:()=>s.bloqueios || base.blocks.filter(b=>!s.abertos.has(b.grupo))}) };
    const root = { document:doc, frames:[f], length:1, console:{log(){}},localStorage:opcoes.storage||{getItem:()=>null,setItem(){}},
        KeyboardEvent:class {constructor(type,opts){Object.assign(this,{type},opts);}} };
    const runtime = {config:{dungeon},core:{cfg:{hp:70,mp:50,res:40,skills:'Q,E',buffs:'Z'}},
        atividadeAtual:()=> 'globais',canAct:()=>s.ligado,enabled:()=>s.ligado,log(){},registrar(_,m){this.motor=m;},
        pausar(m){s.pausas.push(m);s.ligado=false;this.motor.parar();},atacar(){s.ataques++;} };
    class Clock extends Date {static now(){return s.now;}}
    const context = {window:root,ARCCompletoRuntime:runtime,ARCDungeonModelo:opcoes.MOD,Date:Clock,setInterval(){},
        VTAHK:{auto:(v,on)=>{s.auto=!!on;},clique:el=>el?.click?.(),cliquePonto:(w,x,y,falha)=>falha?.(),tecla:(k,c,falha)=>falha?.(),teclaDown:(k,c,falha)=>falha?.(),teclaUp:(k,c,falha)=>falha?.()},
        setTimeout(fn,ms){timers.push({em:s.now+ms,fn});}};
    const origem = fs.readFileSync(path.join(__dirname,'..','ARC-Bot-de-Dungeons.user.js'),'utf8').replaceAll('\r\n','\n');
    const marca = '  if (RT) {\n    RT.registrar'; assert.ok(origem.includes(marca));
    vm.runInNewContext(origem.replace(marca,`globalThis.api={caminho,ctx,novaDg,listaAlvos,gruposAbertos,perigos,segmentoPeso,controlarPeso,passoDg,getD:()=>D,DUNGEONS};
      if (RT) { RT.registrar`),context);
    const api = context.api; api.novaDg();
    function reproduzir(ate) {
        for(const e of gravacao.eventos){ if(e.ms>ate||e.tipo!=='estado')continue;
            s.x=e.x;s.y=e.y;if(e.hud!=null)s.hud=e.hud;if(e.objetos)s.arm=structuredClone(e.objetos);
            for(const [i,a] of e.objetosAlterados||[])s.arm[i]={...a}; }
    }
    // As paredes da simulação acompanham base.blocks (testes podem trocar o mapa).
    let paredes=new Set(),paredesDe=null;
    function livre(x,y){
        if(paredesDe!==base.blocks){paredesDe=base.blocks;paredes=new Set();
            for(const b of base.blocks.filter(b=>!b.grupo||!s.abertos.has(b.grupo)))for(let yy=Math.floor(b.y/16);yy<Math.ceil((b.y+b.h)/16);yy++)for(let xx=Math.floor(b.x/16);xx<Math.ceil((b.x+b.w)/16);xx++)paredes.add(xx+','+yy);}
        return x>=0&&y>=0&&x<base.w&&y<base.h&&!paredes.has(Math.floor(x/16)+','+Math.floor(y/16));}
    const corpoLivre=(x,y)=>[[0,0],[-10,0],[10,0],[0,-6],[0,6]].every(([dx,dy])=>livre(x+dx,y+dy));
    function avancar(ms,par) {
        const fim=s.now+ms;
        while(s.now<fim){const dt=Math.min(4,fim-s.now);s.now+=dt;
            const dx=(teclas.has('ArrowRight')?1:0)-(teclas.has('ArrowLeft')?1:0);
            const dy=(teclas.has('ArrowDown')?1:0)-(teclas.has('ArrowUp')?1:0);
            const velocidade=.325/Math.max(1,Math.hypot(dx,dy));
            const podeAndar=(x,y)=>corpoLivre(x,y)&&s.arm.filter(a=>a.t==='empurra').every(a=>
                Math.hypot(x-a.x,(y-a.y)/.7)>=24*base.ks);
            let nx=s.x+dx*velocidade*dt,ny=s.y+dy*velocidade*dt;
            if(!podeAndar(nx,ny)){
                if(podeAndar(nx,s.y))ny=s.y;
                else if(podeAndar(s.x,ny))nx=s.x;
                else {nx=s.x;ny=s.y;}
            }
            if(par){const caixa=s.arm.find(a=>a.id===par.objeto),placa=s.arm.find(a=>a.id===par.id);
                const mx=nx-s.x,my=ny-s.y,passo=Math.hypot(mx,my);
                const perto=Math.hypot(nx-caixa.x,(ny-caixa.y)/.7)<34*base.ks;
                const aproxima=passo>0&&(mx*(caixa.x-s.x)+my*(caixa.y-s.y))/passo/Math.max(1,Math.hypot(s.x-caixa.x,s.y-caixa.y))>.35;
                if(perto&&aproxima){
                    const bx=caixa.x+mx,by=caixa.y+my;
                    if(corpoLivre(bx-14*base.ks,by)&&corpoLivre(bx,by)&&corpoLivre(bx+14*base.ks,by)){caixa.x=bx;caixa.y=by;}else{nx=s.x;ny=s.y;}
                }
                if(Math.hypot((caixa.x-placa.x)/base.ks,(caixa.y-placa.y)/(base.ks*.7))<36){placa.ativa=true;caixa.x=placa.x;caixa.y=placa.y;}
            }
            s.x=nx;s.y=ny;
            for(const t of timers.filter(t=>t.em<=s.now)){timers.splice(timers.indexOf(t),1);t.fn();}
        }
    }
    return {s,base,V,doc,f,runtime,api,teclas,reproduzir,avancar,livre};
}

test('Tumba exige a sequência gravada e nunca infere liberação pela ausência da palavra runa',()=>{
    const h=tumba();h.f.VT_MINIMAPA=undefined;
    assert.equal(h.api.gruposAbertos(h.api.ctx()).has('p3'),false);
    for(const id of ['A5','A3','A7','A6','A4']){
        const proximas=h.api.listaAlvos(h.api.ctx()).filter(a=>['A5','A3','A7','A6','A4'].includes(a.id));
        assert.equal(proximas.length,1);assert.equal(proximas[0].id,id);
        h.s.arm.find(a=>a.id===id).ativa=true;
    }
    assert.equal(h.api.gruposAbertos(h.api.ctx()).has('p3'),true);
});
for(const [x,y] of [[4508,542],[4529,489],[4456,464]])test('W3 reposiciona a partir do lado '+x+','+y+' sem desistir junto à estátua',()=>{
    const h=tumba(),plano=h.api.DUNGEONS.tumba.pesos.find(p=>p.id==='W3');
    h.s.bloqueios=h.base.blocks.filter(b=>!b.grupo);h.s.x=x;h.s.y=y;
    const placa=h.s.arm.find(a=>a.id==='W3'),alvo={peso:plano,t:'peso',id:plano.id};
    for(let i=0;i<2500&&!placa.ativa&&h.s.ligado;i++){h.api.controlarPeso(h.api.ctx(),alvo);h.avancar(80,plano);}
    assert.equal(placa.ativa,true,JSON.stringify({x:h.s.x,y:h.s.y,caixa:h.s.arm.find(a=>a.id===plano.objeto),pausas:h.s.pausas,estado:h.api.getD().peso}));
});
for(const dungeon of ['tumba','galeria','fornalha'])test(dungeon+': entra na câmara antes de atacar e retorna se for lançado na ponte',()=>{
    const h=tumba(dungeon);
    h.base.blocks=h.base.blocks.filter(b=>!b.grupo);
    if(dungeon==='tumba')h.base.dg.casaChefe=[2080,640,2528,1024];
    h.s.x=2320;h.s.y=1050;h.s.auto=true;
    h.s.mobs=[{cacaId:'chefe',name:'Chefe',x:2320/h.base.ks,y:784/h.base.ks,stats:{hp:212400,base:{maxHP:212400}}}];
    h.api.passoDg();
    assert.equal(h.s.auto,false);assert.equal(h.s.ataques,0);assert.ok(h.teclas.has('ArrowUp'));
    assert.equal(h.api.getD().entrandoChefe,true);
    h.s.y=880;h.api.passoDg();
    assert.equal(h.s.auto,true);assert.equal(h.s.ataques,1);assert.equal(h.api.getD().entrandoChefe,false);
    h.s.y=1050;h.api.passoDg();
    assert.equal(h.s.auto,false);assert.equal(h.s.ataques,1);assert.ok(h.teclas.has('ArrowUp'));
});
test('chefe que vem até a ponte não arrasta o destino da entrada para fora da câmara',()=>{
    const h=tumba();h.base.dg.casaChefe=[2080,640,2528,1024];h.base.blocks=h.base.blocks.filter(b=>!b.grupo);
    h.s.x=2320;h.s.y=1050;
    h.s.mobs=[{cacaId:'chefe',x:2320/h.base.ks,y:1100/h.base.ks,stats:{hp:212400,base:{maxHP:212400}}}];
    h.api.passoDg();
    assert.equal(h.s.ataques,0);assert.equal(h.s.auto,false);assert.ok(h.teclas.has('ArrowUp'));
    assert.ok(h.api.getD().rota.pts.at(-1).y<1000);
});
test('margem interna da câmara impede combate na borda da ponte e falta de rota termina em pausa',()=>{
    const h=tumba();h.base.dg.casaChefe=[2080,640,2528,1024];h.base.blocks=h.base.blocks.filter(b=>!b.grupo);
    h.s.x=2320;h.s.y=1010;
    h.s.mobs=[{cacaId:'chefe',x:2320/h.base.ks,y:784/h.base.ks,stats:{hp:212400,base:{maxHP:212400}}}];
    h.api.passoDg();assert.equal(h.s.ataques,0);assert.ok(h.teclas.has('ArrowUp'));
    h.s.bloqueios=[...h.base.blocks,{x:0,y:1000,w:4608,h:32}];h.s.y=1050;h.s.now+=5000;
    h.api.passoDg();assert.equal(h.s.ataques,0);assert.equal(h.api.getD().rota,null);assert.equal(h.teclas.size,0);
    h.s.now+=13000;h.api.passoDg();
    assert.equal(h.s.ligado,false);assert.equal(h.teclas.size,0);assert.match(h.s.pausas[0],/câmara do chefe/);
});
test('Tumba lê portas reais, evita falsos/mímicos e busca quebráveis vivos pelo cacaId',()=>{
    const h=tumba();h.s.abertos.add('p1');
    const C=h.api.ctx();assert.ok(h.api.gruposAbertos(C).has('p1'));assert.ok(!C.M.blocks.some(b=>b.grupo==='p1'));
    h.s.mobs=[{cacaId:'q:Q1',objeto:true,x:200,y:300,stats:{hp:10}},{cacaId:'q:SM',objeto:true,x:200,y:320,stats:{hp:10}}];
    const L=h.api.listaAlvos(h.api.ctx());
    assert.ok(L.some(a=>a.t==='quebra'&&a.id==='Q1'));
    for(const id of ['AF1','AF2','AF3','AF4','BM','SM'])assert.ok(!L.some(a=>a.id===id),id);
    h.s.mobs[0].stats.hp=0;assert.ok(h.api.listaAlvos(h.api.ctx()).some(a=>a.id==='Q1'),'HP zero ainda aguarda a passagem');
    h.s.abertos.add('Q1');assert.ok(!h.api.listaAlvos(h.api.ctx()).some(a=>a.id==='Q1'));
});
test('registro contém as três placas ativadas, sequência correta e conclusão real em 100%',()=>{
    const h=tumba();h.reproduzir(1188310);
    for(const id of ['W1','W2','W3','A5','A3','A7','A6','A4'])assert.equal(h.s.arm.find(a=>a.id===id).ativa,true,id);
    assert.match(h.s.hud,/100%.*Moedas 8\/8.*Baús 10\/10.*Sequência ✓.*Chefe ✓/);
    assert.ok(!h.api.listaAlvos(h.api.ctx()).some(a=>a.t==='peso'));
});
test('baú do chefe fica bloqueado até a vitória e as câmaras pendentes continuam sendo objetivos',()=>{
    const h=tumba();
    h.base.dg.secretas=[[1488,1328,80,'S2']];
    let L=h.api.listaAlvos(h.api.ctx());
    assert.ok(!L.some(a=>a.id==='B7'));assert.ok(L.some(a=>a.t==='secreta'&&a.id==='S2'));
    h.s.hud='Tumba do Faraó Esquecido — 88% Moedas 7/8 · Baús 8/10 · Sequência ✓ · Chefe ✓ · Falta: 1 câmara secreta';
    L=h.api.listaAlvos(h.api.ctx());assert.ok(L.some(a=>a.id==='B7'));assert.ok(L.some(a=>a.t==='secreta'));
    h.reproduzir(1188310);L=h.api.listaAlvos(h.api.ctx());assert.ok(!L.some(a=>a.t==='secreta'||a.t==='bau'));
});
test('Tumba só clica na saída depois de observar os 100% gravados',()=>{
    const h=tumba();let saidas=0;const consulta=h.doc.querySelectorAll;
    h.doc.querySelectorAll=s=>s==='button'?[{offsetParent:{},textContent:'Sair da tumba',click:()=>saidas++}]:consulta(s);
    h.api.passoDg();assert.equal(saidas,0);
    h.reproduzir(1188310);h.api.passoDg();assert.equal(saidas,1);
});
for(const id of ['W1','W2','W3'])test('empurra pela geometria gravada até confirmar '+id+' usando somente setas',()=>{
    const h=tumba(),plano=h.api.DUNGEONS.tumba.pesos.find(p=>p.id===id);
    h.s.bloqueios=h.base.blocks.filter(b=>!b.grupo);
    const caixa=h.s.arm.find(a=>a.id===plano.objeto),placa=h.s.arm.find(a=>a.id===id);
    const p0=plano.rota[0],p1=plano.rota[1],dx=Math.sign(p1[0]-p0[0]),dy=Math.sign(p1[1]-p0[1]);
    const deslocamento=plano.laterais?.[0]||0;
    h.s.x=caixa.x-dx*(deslocamento?36:52)+(dy?deslocamento:0);h.s.y=caixa.y-dy*38+(dx?deslocamento:0);
    const alvo={peso:plano,t:'peso',id:plano.id};
    for(let i=0;i<2000&&!placa.ativa&&h.s.ligado;i++){h.api.controlarPeso(h.api.ctx(),alvo);h.avancar(80,plano);}
    assert.equal(placa.ativa,true,JSON.stringify({id,caixa,x:h.s.x,y:h.s.y,pausas:h.s.pausas,estado:h.api.getD().peso}));
    h.api.controlarPeso(h.api.ctx(),alvo);assert.equal(h.teclas.size,0);
    assert.ok(h.s.arm.filter(a=>a.t==='peso'&&a.id!==id).every(a=>!a.ativa));
});
test('W1 com estátua deixada fora do trajeto entra no trecho mapeado e termina na placa',()=>{
    const h=tumba(),plano=h.api.DUNGEONS.tumba.pesos.find(p=>p.id==='W1');
    h.s.bloqueios=h.base.blocks.filter(b=>!b.grupo);
    const caixa=h.s.arm.find(a=>a.id==='E1'),placa=h.s.arm.find(a=>a.id==='W1');
    caixa.x=893;caixa.y=2966;
    h.s.x=caixa.x+52;h.s.y=caixa.y;
    const alvo={peso:plano,t:'peso',id:plano.id};
    for(let i=0;i<4000&&!placa.ativa&&h.s.ligado;i++){h.api.controlarPeso(h.api.ctx(),alvo);h.avancar(80,plano);}
    assert.equal(placa.ativa,true,JSON.stringify({x:h.s.x,y:h.s.y,caixa:[caixa.x,caixa.y],pausas:h.s.pausas,estado:h.api.getD().peso}));
});
test('Tumba vai até a câmara do chefe mesmo antes de o chefe nascer (sem outros objetivos)',()=>{
    const h=salaVazia();h.base.chefePos=[500,400];
    h.s.arm=[];h.s.mobs=[];h.s.hud='Tumba do Faraó Esquecido — 79% Moedas 8/8 · Baús 9/10 · Sequência ✓';
    h.api.passoDg();
    const D=h.api.getD();
    assert.equal(D.alvo?.t,'chefe');assert.equal(D.alvo?.id,'chefe');
    assert.equal(h.s.ligado,true);
});
test('pausa cancela pulso e Tumba interrompe sem mapa nativo, sem gastar nova entrada',()=>{
    const h=tumba(),plano=h.api.DUNGEONS.tumba.pesos[0],caixa=h.s.arm.find(a=>a.id===plano.objeto);
    h.s.x=caixa.x;h.s.y=caixa.y+38;h.api.controlarPeso(h.api.ctx(),{peso:plano});
    h.runtime.pausar('operador');const pos=[caixa.x,caixa.y];h.avancar(1000,plano);
    h.api.controlarPeso(h.api.ctx(),{peso:plano});h.avancar(1000,plano);
    assert.deepEqual([caixa.x,caixa.y],pos);assert.equal(h.teclas.size,0);
    const semLeitura=tumba();semLeitura.f.VT_MINIMAPA=undefined;semLeitura.api.passoDg();
    assert.equal(semLeitura.s.ligado,false);assert.match(semLeitura.s.pausas[0],/mapa ao vivo/);
});

const ALCANCE=112;
function paredeInicial() {
    const h=tumba();
    h.base.w=1000;h.base.h=800;
    h.base.blocks=[{x:480,y:0,w:32,h:800,grupo:'Q1'}];
    h.base.dg={abre:{Q1:['Q1']},quebras:[{id:'Q1',x:496,y:400}]};
    h.s.arm=[{id:'Q1',t:'quebra',x:496,y:400,ativa:false},{id:'M1',t:'moeda',x:650,y:400,ativa:false},{id:'B1',t:'bau',x:700,y:400,ativa:false}];
    h.s.x=400;h.s.y=400;h.s.hud='Tumba — 0% Moedas 0/1 · Baús 0/1 · Falta: 1 quebrável';
    h.s.pontos=[{tipo:'bau',x:700,y:400,feito:false},{tipo:'moeda',x:650,y:400,feito:false}];
    h.s.mobs=[{cacaId:'q:Q1',objeto:true,x:496/h.base.ks,y:400/h.base.ks,stats:{hp:100,dead:false}}];
    return h;
}
function chegarNaParede(h) {
    h.api.passoDg();assert.equal(h.api.getD().alvo?.id,'Q1');
    const p=h.api.getD().quebra.apoio;assert.ok(p.x<480,'apoio deve ficar do lado acessível da parede');
    assert.equal(p.y,400,'apoio alinhado ao quebrável para a mira acertar');assert.equal(p.dir,'ArrowRight');
    // 1º tique no apoio: mira (seta na direção da parede), sem atacar ainda; 2º tique: ataca.
    h.s.x=p.x;h.s.y=p.y;h.api.passoDg();assert.ok(h.teclas.has('ArrowRight'));assert.equal(h.s.ataques,0);
    h.api.passoDg();assert.ok(h.s.ataques>0);assert.equal(h.teclas.size,0);
}
test('parede inicial no mapa gravado é alcançada pelo lado livre, sem caminhar para dentro dela',()=>{
    const h=tumba();h.s.arm=h.s.arm.filter(a=>a.id==='Q1');
    h.base.dg={abre:{Q1:['Q1']},quebras:[{id:'Q1',x:2640,y:2000}]};
    h.s.mobs=[{cacaId:'q:Q1',objeto:true,x:2640/h.base.ks,y:2000/h.base.ks,stats:{hp:60,dead:false}}];
    h.api.passoDg();assert.equal(h.api.getD().alvo.id,'Q1');
    const p=h.api.getD().quebra.apoio;assert.ok(p);
    for(const [dx,dy] of [[0,0],[-10,0],[10,0],[0,-6],[0,6]])
        assert.ok(!h.api.ctx().M.blocks.some(b=>p.x+dx>=b.x&&p.x+dx<b.x+b.w&&p.y+dy>=b.y&&p.y+dy<b.y+b.h));
});
test('parede que sobrevive ao primeiro ataque continua sendo alvo mesmo após 40 segundos',()=>{
    const h=paredeInicial();chegarNaParede(h);
    h.s.mobs[0].stats.hp=60;h.s.now+=5000;h.api.passoDg();
    const ataques=h.s.ataques;
    h.s.mobs[0].stats.hp=59;h.s.now+=42000;h.api.passoDg();
    assert.equal(h.api.getD().alvo.id,'Q1');assert.ok(h.s.ataques>ataques);
    assert.equal(h.api.getD().quebras.get('Q1').confirmado,false);
    assert.equal(h.api.getD().ignora.has('quebra:Q1'),false);assert.equal(h.s.ligado,true);
});
test('HP zero e desaparecimento do ator aguardam a abertura real; depois moeda e baú voltam à rota',()=>{
    const h=paredeInicial();chegarNaParede(h);
    for(const id of ['M1','B1'])h.api.getD().ignora.set(id+'@'+(id==='M1'?650:700)+',400',h.s.now+60000);
    // Baú que esgotou as tentativas enquanto a parede estava fechada volta à fila quando ela abre.
    h.api.getD().tentativas.set('B1@700,400',4);h.api.getD().desistidos.add('B1@700,400');
    h.s.mobs[0].stats.hp=0;h.s.mobs[0].stats.dead=true;h.api.passoDg();
    assert.equal(h.api.getD().alvo.id,'Q1');assert.equal(h.api.getD().quebras.get('Q1').confirmado,false);
    h.s.mobs=[];h.s.now+=1000;h.api.passoDg();assert.equal(h.api.getD().alvo.id,'Q1');
    h.s.abertos.add('Q1');h.api.passoDg();
    assert.equal(h.api.getD().quebras.get('Q1').confirmado,true);
    assert.equal(h.api.getD().ignora.size,0);assert.equal(h.api.getD().desistidos.has('B1@700,400'),false);
    assert.equal(h.api.getD().tentativas.has('B1@700,400'),false);
    h.api.passoDg();assert.equal(h.api.getD().alvo.id,'M1');
    h.s.x=650;h.s.arm.find(a=>a.id==='M1').ativa=true;h.s.pontos.find(p=>p.tipo==='moeda').feito=true;
    h.api.passoDg();assert.equal(h.api.getD().alvo.id,'B1');
});
test('ator que some sem morrer não comprova a destruição da parede',()=>{
    const h=paredeInicial();chegarNaParede(h);h.s.mobs=[];h.api.passoDg();
    assert.equal(h.api.getD().quebras.get('Q1').confirmado,false);
    assert.equal(h.api.getD().alvo.id,'Q1');assert.equal(h.s.ligado,true);
});
test('build 1: quebrável com recarga de ~12 s não troca de posição antes da skill voltar',()=>{
    const h=paredeInicial();chegarNaParede(h);
    const p={...h.api.getD().quebra.apoio};
    h.s.now+=12000;h.api.passoDg();
    const q=h.api.getD().quebra;
    assert.equal(q.tentativa,0);assert.equal(q.apoio.x,p.x);assert.equal(q.apoio.y,p.y);
});
test('parede sem dano tenta outra posição e, após 3 posições, espera e volta à fila sem marcar sucesso',()=>{
    const h=paredeInicial();chegarNaParede(h);
    const primeiro={...h.api.getD().quebra.apoio};
    h.s.now+=16000;h.api.passoDg();
    const segundo=h.api.getD().quebra.apoio;
    assert.ok(Math.hypot(primeiro.x-segundo.x,primeiro.y-segundo.y)>=16);
    assert.ok(Math.hypot(segundo.x-496,segundo.y-400)<=ALCANCE,'continua ao alcance do quebrável');
    for(let i=0;i<2;i++){h.s.now+=16000;h.api.passoDg();}
    const D=h.api.getD();
    assert.equal(D.tentativas.get('quebra:Q1'),1);assert.equal(D.desistidos.has('quebra:Q1'),false);
    assert.equal(D.quebras.get('Q1').confirmado,false);
    assert.equal(D.feitos.has('quebra:Q1'),false);assert.equal(h.teclas.size,0);
    assert.ok(!h.api.listaAlvos(h.api.ctx()).some(a=>a.id==='Q1'),'descansa antes de insistir');
    h.s.now+=15000;h.api.passoDg();
    assert.equal(h.api.getD().alvo?.id,'Q1');assert.equal(h.s.ligado,true,'depois da pausa curta volta a perseguir a parede');
});
test('parede que continua sem dano após várias rodadas só sai da fila depois de 4 tentativas, e sem rota pausa',()=>{
    const h=paredeInicial();chegarNaParede(h);
    for(let r=0;r<3;r++)for(let i=0;i<3;i++){h.s.now+=16000;h.api.passoDg();}
    // Entre rodadas a parede espera 15 s e volta à fila; aqui o vigia é zerado a cada rodada
    // porque na partida outros objetivos renovam o relógio de sem progresso.
    let guard=0;while(!h.api.getD().desistidos.has('quebra:Q1')&&guard++<120){
        h.api.getD().controle={t:h.s.now,inicio:h.s.now,vistos:new Set(),hp:new Map(),passo:-1};
        h.s.now+=16000;h.api.passoDg();
    }
    assert.equal(h.api.getD().desistidos.has('quebra:Q1'),true);
    assert.equal(h.api.getD().quebras.get('Q1').confirmado,false);
    assert.equal(h.api.getD().feitos.has('quebra:Q1'),false);assert.equal(h.teclas.size,0);
    assert.ok(!h.api.listaAlvos(h.api.ctx()).some(a=>a.id==='Q1'),'não volta a insistir na mesma parede');
    // Sem outro objetivo alcançável, a partida termina em 90 s em vez de rodar sem fim.
    h.s.now+=1000;h.api.passoDg();h.s.now+=91000;h.api.passoDg();
    assert.equal(h.s.ligado,false);assert.match(h.s.pausas[0],/sem rota por 90 s/);
});
test('duas tentativas de baú sem confirmação nunca removem o baú dos objetivos pendentes',()=>{
    const h=paredeInicial();h.s.abertos.add('Q1');h.s.mobs[0].stats.hp=0;
    h.s.arm.find(a=>a.id==='M1').ativa=true;h.s.x=700;h.s.y=400;
    for(let i=0;i<2;i++){
        h.api.passoDg();assert.equal(h.api.getD().alvo.id,'B1');h.s.now+=100;h.api.passoDg();
        h.s.now+=1600;h.api.passoDg();
        assert.equal(h.api.getD().feitos.has('B1@700,400'),false);
        h.s.now+=21000;
    }
    assert.ok(h.api.listaAlvos(h.api.ctx()).some(a=>a.id==='B1'));
    h.s.pontos.find(p=>p.tipo==='bau').feito=true;
    assert.ok(!h.api.listaAlvos(h.api.ctx()).some(a=>a.id==='B1'));
});
test('o contador de outro baú não confirma um baú que o minimapa ainda mostra fechado',()=>{
    const h=paredeInicial();h.s.abertos.add('Q1');h.s.mobs[0].stats.hp=0;
    h.s.arm.find(a=>a.id==='M1').ativa=true;h.s.x=700;h.s.y=400;
    h.api.passoDg();h.s.now+=100;h.api.passoDg();
    h.s.hud='Tumba — 50% Moedas 1/1 · Baús 1/2';h.s.now+=1600;h.api.passoDg();
    assert.equal(h.api.getD().feitos.has('B1@700,400'),false);
});
test('pausa zera a tentativa de combate à parede e retomar não herda o prazo expirado',()=>{
    const h=paredeInicial();chegarNaParede(h);h.runtime.pausar('operador');h.s.now+=120000;
    h.s.ligado=true;h.api.passoDg();
    assert.equal(h.s.ligado,true);assert.equal(h.api.getD().quebra.tentativa,0);
    assert.equal(h.api.getD().quebra.progresso,h.s.now);
});
test('caminhar até uma parede distante conta como avanço e não consome nova tentativa de ataque',()=>{
    const h=paredeInicial();h.s.x=100;h.api.passoDg();
    h.s.x=200;h.s.now+=16000;h.api.passoDg();
    assert.equal(h.api.getD().quebra.tentativa,0);assert.equal(h.api.getD().quebra.progresso,h.s.now);
    assert.equal(h.s.ligado,true);
});
for(const dungeon of ['galeria','fornalha'])test(dungeon+': minimapa confirma individualmente um baú já aberto',()=>{
    const h=tumba(dungeon);h.s.arm=[{id:'B1',t:'bau',x:700,y:400,ativa:false}];
    h.s.pontos=[{tipo:'bau',x:700,y:400,feito:true}];
    assert.ok(!h.api.listaAlvos(h.api.ctx()).some(a=>a.id==='B1'));
});

// ---------- 1.9.0: planejador de objetivos (casos relatados na Tumba a 29%) ----------
function salaVazia(opcoes) {
    const h=tumba('tumba',opcoes);
    h.base.w=1000;h.base.h=800;h.base.blocks=[];h.base.dg={};
    h.s.arm=[];h.s.pontos=[];h.s.mobs=[];h.s.x=200;h.s.y=400;
    h.s.hud='Tumba do Faraó Esquecido — 29% Moedas 3/8 · Baús 4/10 · Falta: 3 quebráveis, 2 câmaras secretas';
    return h;
}
function rodar(h,ms,cada) {
    for(let t=0;t<ms;t+=80){h.api.passoDg();h.avancar(80);if(cada&&cada()===false)return;}
}
test('alavanca: pisa no centro, sai do gatilho e entra de novo até o jogo confirmar',()=>{
    const h=salaVazia();h.s.arm=[{id:'A1',t:'alavanca',x:600,y:400,ativa:false}];
    let entradas=0,dentro=false;
    rodar(h,30000,()=>{
        const d=Math.hypot(h.s.x-600,h.s.y-400);
        if(d<=10&&!dentro){entradas++;dentro=true;if(entradas===2)h.s.arm[0].ativa=true;}
        if(d>=38)dentro=false;
        return !(h.s.arm[0].ativa&&!h.api.getD().alvo);
    });
    assert.equal(entradas,2,'entrou duas vezes no gatilho');
    assert.equal(h.api.getD().alvo,null);assert.equal(h.s.ligado,true);
});
test('alavanca que não responde não é dada por feita: 3 entradas por tentativa e volta à fila depois',()=>{
    const h=salaVazia();h.s.arm=[{id:'A1',t:'alavanca',x:600,y:400,ativa:false}];
    let entradas=0,dentro=false;
    rodar(h,20000,()=>{
        const d=Math.hypot(h.s.x-600,h.s.y-400);
        if(d<=10&&!dentro){entradas++;dentro=true;}
        if(d>=38)dentro=false;
        return !h.api.getD().tentativas.has('A1@600,400');
    });
    assert.equal(entradas,3);
    const D=h.api.getD();assert.equal(D.tentativas.get('A1@600,400'),1);assert.equal(D.feitos.has('A1@600,400'),false);
    h.s.now+=16000;assert.ok(h.api.listaAlvos(h.api.ctx()).some(a=>a.id==='A1'),'volta à fila depois da espera');
});
test('caminho até a alavanca certa contorna a alavanca falsa e a da sequência fora de ordem',()=>{
    const h=salaVazia();
    h.base.dg={falsas:{AF:{tipo:'fogo'}},seq:{ids:['S1','S2'],grupo:'p3'}};
    h.s.arm=[{id:'A1',t:'alavanca',x:700,y:400,ativa:false},{id:'AF',t:'alavanca',x:400,y:400,ativa:false},
        {id:'S2',t:'alavanca',x:550,y:400,ativa:false},{id:'S1',t:'alavanca',x:200,y:700,ativa:false}];
    h.s.x=200;h.s.y=400;let perto=Infinity;
    rodar(h,30000,()=>{
        // S2 só é proibida enquanto S1 (a primeira da sequência) não foi acionada.
        perto=Math.min(perto,Math.hypot(h.s.x-400,h.s.y-400),h.s.arm[3].ativa?Infinity:Math.hypot(h.s.x-550,h.s.y-400));
        if(Math.hypot(h.s.x-700,h.s.y-400)<=10)h.s.arm[0].ativa=true;
        if(Math.hypot(h.s.x-200,h.s.y-700)<=10)h.s.arm[3].ativa=true;
        return !(h.s.arm[0].ativa&&h.s.arm[3].ativa);
    });
    assert.ok(h.s.arm[0].ativa&&h.s.arm[3].ativa,'acionou A1 e S1');
    assert.ok(perto>28,'passou a '+perto.toFixed(1)+' px de uma alavanca proibida');
});
test('contador global de baús só confirma o baú ao lado do personagem',()=>{
    const h=salaVazia();h.s.arm=[{id:'B1',t:'bau',x:700,y:400,ativa:false},{id:'B2',t:'bau',x:200,y:700,ativa:false}];
    h.s.x=400;h.s.y=400;h.api.passoDg();
    h.s.hud=h.s.hud.replace('Baús 4/10','Baús 5/10');h.api.passoDg();
    assert.equal(h.api.getD().feitos.size,0,'longe de todos os baús, o +1 não é atribuído a nenhum');
    h.s.x=700;h.s.hud=h.s.hud.replace('Baús 5/10','Baús 6/10');h.api.passoDg();
    assert.ok(h.api.getD().feitos.has('B1@700,400'));assert.ok(!h.api.getD().feitos.has('B2@200,700'));
});
test('quebrar uma parede não devolve à fila um baú já confirmado',()=>{
    const h=paredeInicial();h.s.pontos=[];h.api.passoDg();
    h.api.getD().feitos.add('B1@700,400');
    h.s.mobs[0].stats.hp=0;h.s.abertos.add('Q1');h.api.passoDg();
    assert.equal(h.api.getD().quebras.get('Q1').confirmado,true);
    assert.ok(h.api.getD().feitos.has('B1@700,400'));
    assert.ok(!h.api.listaAlvos(h.api.ctx()).some(a=>a.id==='B1'));
});
test('Chefes + Dungeon: sem progresso o bot sai da Dungeon em vez de ficar pausado lá dentro',()=>{
    const h=paredeInicial();h.runtime.modoBase=()=> 'chefesDungeon';let saidas=0;
    h.doc.querySelectorAll=s=>s==='.vt-chefe-hud button'?[{offsetParent:{},textContent:'Sair da tumba',click:()=>saidas++}]:[];
    h.api.passoDg();h.s.now+=151000;h.api.passoDg();
    assert.match(h.api.getD().desistiu,/sem progresso há 150 s/);assert.equal(h.s.pausas.length,0);assert.equal(h.s.ligado,true);
    h.api.passoDg();assert.equal(saidas,1);assert.equal(h.teclas.size,0);
    h.s.now+=1000;h.api.passoDg();assert.equal(saidas,1,'não repete o clique a cada tique');
    h.s.now+=2500;h.api.passoDg();assert.equal(saidas,2);
    h.s.now+=40000;h.api.passoDg();assert.equal(h.s.ligado,false);assert.match(h.s.pausas[0],/Não consegui sair/);
});
test('Dungeon pura: sem progresso pausa dentro da partida, como antes',()=>{
    const h=paredeInicial();h.api.passoDg();h.s.now+=151000;h.api.passoDg();
    assert.equal(h.s.ligado,false);assert.match(h.s.pausas[0],/sem progresso há 150 s/);
});
test('Tumba com rota gravada: o planejador decide e usa a posição gravada como primeiro apoio da parede',()=>{
    const MOD=require('../unificado/dg-modelo.js');
    const modelo=MOD.validar({formato:MOD.FORMATO,mapa:'dungeon_tumba',chave:'tumba',passos:[
        {m:'dungeon_tumba',x:200,y:400},{m:'dungeon_tumba',x:300,y:600},{m:'dungeon_tumba',x:452,y:400,obj:{t:'quebra',id:'Q1'}},{m:'dungeon_tumba',x:900,y:100}]});
    const dados={arcDgModelosV1:JSON.stringify({tumba:modelo})};
    const h=tumba('tumba',{MOD,storage:{getItem:k=>dados[k]??null,setItem(){}}});
    h.base.w=1000;h.base.h=800;h.base.blocks=[{x:480,y:0,w:32,h:800,grupo:'Q1'}];
    h.base.dg={abre:{Q1:['Q1']},quebras:[{id:'Q1',x:496,y:400}]};
    h.s.arm=[{id:'Q1',t:'quebra',x:496,y:400,ativa:false}];h.s.pontos=[];h.s.x=200;h.s.y=400;
    h.s.mobs=[{cacaId:'q:Q1',objeto:true,x:496/h.base.ks,y:400/h.base.ks,stats:{hp:100,dead:false}}];
    h.s.hud='Tumba — 0% Moedas 0/0 · Baús 0/0 · Falta: 1 quebrável';
    h.api.passoDg();
    const D=h.api.getD();assert.equal(D.repro,undefined,'não segue a rota gravada na Tumba');
    assert.equal(D.alvo.id,'Q1');assert.equal(D.quebra.apoio.dica,true);assert.equal(D.quebra.apoio.x,452);
    assert.equal(D.quebra.apoio.dir,'ArrowRight');
});
test('vasos opcionais (sem parede) não entram na fila enquanto o HUD pede paredes e não são perseguidos depois',()=>{
    const h=salaVazia();
    h.base.blocks=[{x:480,y:0,w:32,h:800,grupo:'Q1'}];
    h.base.dg={abre:{Q1:['Q1']},quebras:[{id:'Q1',x:496,y:400},{id:'Q7',x:600,y:200}]};
    h.s.arm=[];h.s.mobs=[{cacaId:'q:Q1',objeto:true,x:496/h.base.ks,y:400/h.base.ks,stats:{hp:60}},
        {cacaId:'q:Q7',objeto:true,x:600/h.base.ks,y:200/h.base.ks,stats:{hp:80}}];
    h.s.hud='Tumba — 30% Moedas 2/8 · Baús 3/10 · Falta: 1 quebrável, 2 câmaras secretas';
    let ids=h.api.listaAlvos(h.api.ctx()).filter(a=>a.t==='quebra').map(a=>a.id);
    assert.equal(JSON.stringify(ids),'["Q1"]','só a parede conta enquanto o HUD pede quebrável');
    h.s.abertos.add('Q1');h.s.mobs[0].stats.hp=0;h.s.mobs[0].stats.dead=true;h.s.now+=1;
    h.s.hud='Tumba — 40% Moedas 2/8 · Baús 3/10 · Falta: 2 câmaras secretas';
    ids=h.api.listaAlvos(h.api.ctx()).filter(a=>a.t==='quebra').map(a=>a.id);
    assert.equal(JSON.stringify(ids),'[]');
});
test('quebrável que não é parede (fora do trajeto) também vira objetivo',()=>{
    const h=salaVazia();h.s.arm=[];h.base.dg={quebras:[{id:'Q6',x:600,y:400}]};
    h.s.mobs=[{cacaId:'q:Q6',objeto:true,x:600/h.base.ks,y:400/h.base.ks,stats:{hp:100,dead:false}}];
    h.api.passoDg();assert.equal(h.api.getD().alvo?.id,'Q6');
    h.s.mobs[0].stats.hp=0;h.s.mobs[0].stats.dead=true;h.api.passoDg();
    assert.equal(h.api.getD().quebras.get('Q6').confirmado,true);
});
test('rota em linha reta até a alavanca desvia do gatilho de alavanca falsa e da sequência fora de ordem',()=>{
    const h=salaVazia();
    h.base.dg={falsas:{AF:{tipo:'fogo'}},seq:{ids:['S1','S2'],grupo:'p3'}};
    h.s.arm=[{id:'A1',t:'alavanca',x:700,y:400,ativa:false},{id:'AF',t:'alavanca',x:400,y:400,ativa:false},
        {id:'S2',t:'alavanca',x:550,y:400,ativa:false},{id:'S1',t:'alavanca',x:200,y:700,ativa:false}];
    h.api.passoDg();const C=h.api.ctx();
    const r=h.api.caminho(C.M,h.api.gruposAbertos(C),200,400,700,400,h.api.perigos(C,'A1'));
    assert.ok(r);
    // Distância mínima de cada trecho reto da rota até os gatilhos proibidos.
    const dist=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,u=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/((dx*dx+dy*dy)||1)));return Math.hypot(p.x-a.x-u*dx,p.y-a.y-u*dy);};
    const pts=[{x:200,y:400},...r.pts];
    for(const proibida of [{x:400,y:400},{x:550,y:400}]){
        let m=Infinity;for(let i=1;i<pts.length;i++)m=Math.min(m,dist(proibida,pts[i-1],pts[i]));
        assert.ok(m>28,'rota passa a '+m.toFixed(1)+' px de '+JSON.stringify(proibida));
    }
});

test('jogo 20/12: quebrável no meio da coluna é atacado do ponto alcançável mais perto, mesmo a ~96 px',()=>{
    // Geometria real da Q1 da Tumba: o ator fica em (2640,2000), dentro da coluna; o lado leste só abre depois.
    const h=salaVazia();h.base.w=3000;h.base.h=2400;
    const q1=[[2624,1856,64,32],[2624,1952,64,32],[2592,2048,96,32],[2624,1888,64,32],[2592,2080,96,32],[2592,2016,96,32],[2624,1984,64,32],[2592,2112,64,32],[2624,1920,64,32]];
    h.base.blocks=[...q1.map(([x,y,w,hh])=>({x,y,w,h:hh,grupo:'Q1'})),
        {x:0,y:1780,w:3000,h:20},{x:2400,y:1800,w:224,h:248},{x:2688,y:1800,w:16,h:600}];
    h.base.dg={abre:{Q1:['Q1']},quebras:[{id:'Q1',x:2640,y:2000}]};
    h.s.arm=[{id:'Q1',t:'quebra',x:2640,y:2144,ativa:false}];h.s.x=2400;h.s.y=2300;
    h.s.mobs=[{cacaId:'q:Q1',objeto:true,x:2640/h.base.ks,y:2000/h.base.ks,stats:{hp:60,dead:false}}];
    h.api.passoDg();const P=h.api.getD().quebra;assert.ok(P&&P.apoio,'achou onde ficar');
    const d=Math.hypot(P.apoio.x-2640,P.apoio.y-2000);
    assert.ok(d<=ALCANCE,'apoio a '+d.toFixed(0)+' px');assert.ok(P.apoio.x<2592&&P.apoio.y>2040,'lado sudoeste, o único alcançável');
});
test('câmara secreta feita de passagem é atribuída à zona do personagem e não vira alvo de novo',()=>{
    const h=salaVazia();h.base.dg={secretas:[[300,400,128,'s1'],[800,400,128,'s2']]};
    h.s.hud='Tumba — 80% Moedas 8/8 · Baús 10/10 · Falta: 2 câmaras secretas';h.s.x=800;h.s.y=420;h.api.passoDg();
    h.s.hud='Tumba — 85% Moedas 8/8 · Baús 10/10 · Falta: 1 câmara secreta';h.api.passoDg();
    const L=h.api.listaAlvos(h.api.ctx()).filter(a=>a.t==='secreta').map(a=>a.id);
    assert.equal(JSON.stringify(L),'["s1"]');
});
test('quebrável abandonado volta à fila quando uma alavanca verdadeira abre caminho',()=>{
    const h=paredeInicial();chegarNaParede(h);
    h.api.getD().tentativas.set('quebra:Q1',3); // próxima falha esgota as tentativas da parede
    for(let i=0;i<3;i++){h.s.now+=16000;h.api.passoDg();}
    assert.ok(h.api.getD().desistidos.has('quebra:Q1'));
    h.s.arm.push({id:'A9',t:'alavanca',x:100,y:100,ativa:true});h.api.passoDg();
    assert.ok(!h.api.getD().desistidos.has('quebra:Q1'));
    assert.ok(h.api.listaAlvos(h.api.ctx()).some(a=>a.id==='Q1'));
});
