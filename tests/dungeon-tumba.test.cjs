const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const gravacao = require('./fixtures/tumba-gravada.json');

function tumba() {
    const primeiro = gravacao.eventos.find(e => e.objetos), timers = [], teclas = new Set();
    const s = { now: 20000, x: primeiro.x, y: primeiro.y, ligado: true, pausas: [], auto: false,
        hud: 'Tumba do Faraó Esquecido — 0% Moedas 0/8 · Baús 0/10 · Falta: 5 quebráveis, 3 câmaras secretas',
        arm: structuredClone(primeiro.objetos), mobs: [], abertos: new Set(), bloqueios: null };
    const base = { ...gravacao.mapa, blocks: gravacao.mapa.blocos, dg: structuredClone(gravacao.mapa.regras) };
    const V = { _dbg: () => ({ x:s.x/base.ks, y:s.y/base.ks, hp:100, st:100, mana:100, auto:s.auto }),
        _arm: () => s.arm, _inim: () => s.mobs, auto(on) {s.auto=on;},
        dgTeleporta() { throw new Error('Não pode teleportar o herói'); }, dgAbre() {throw new Error('Não pode abrir portas');} };
    const doc = { querySelector: sel => sel === '.vt-chefe-hud' ? {offsetParent:{},innerText:s.hud,contains:()=>false} : sel === '.rpv-hp' ? {textContent:'100/100'} : null,
        querySelectorAll: () => [], dispatchEvent(e) { if(e.type==='keydown')teclas.add(e.key); else teclas.delete(e.key); } };
    const f = { VT_MAPA:base, VT_MP:V, document:doc, frameElement:{offsetParent:{},clientWidth:900},
        VT_MINIMAPA: () => ({chave:[...s.abertos].sort().join(','),blocos:()=>s.bloqueios || base.blocks.filter(b=>!s.abertos.has(b.grupo))}) };
    const root = { document:doc, frames:[f], length:1, console:{log(){}},localStorage:{getItem:()=>null,setItem(){}},
        KeyboardEvent:class {constructor(type,opts){Object.assign(this,{type},opts);}} };
    const runtime = {config:{dungeon:'tumba'},core:{cfg:{hp:70,mp:50,res:40,skills:'Q,E',buffs:'Z'}},
        atividadeAtual:()=> 'globais',canAct:()=>s.ligado,enabled:()=>s.ligado,log(){},registrar(_,m){this.motor=m;},
        pausar(m){s.pausas.push(m);s.ligado=false;this.motor.parar();},atacar(){} };
    class Clock extends Date {static now(){return s.now;}}
    const context = {window:root,ARCCompletoRuntime:runtime,Date:Clock,setInterval(){},
        setTimeout(fn,ms){timers.push({em:s.now+ms,fn});}};
    const origem = fs.readFileSync(path.join(__dirname,'..','ARC-Bot-de-Dungeons.user.js'),'utf8').replaceAll('\r\n','\n');
    const marca = '  if (RT) {\n    RT.registrar'; assert.ok(origem.includes(marca));
    vm.runInNewContext(origem.replace(marca,`globalThis.api={ctx,novaDg,listaAlvos,gruposAbertos,perigos,segmentoPeso,controlarPeso,passoDg,getD:()=>D,DUNGEONS};
      if (RT) { RT.registrar`),context);
    const api = context.api; api.novaDg();
    function reproduzir(ate) {
        for(const e of gravacao.eventos){ if(e.ms>ate||e.tipo!=='estado')continue;
            s.x=e.x;s.y=e.y;if(e.hud!=null)s.hud=e.hud;if(e.objetos)s.arm=structuredClone(e.objetos);
            for(const [i,a] of e.objetosAlterados||[])s.arm[i]={...a}; }
    }
    function livre(x,y){return !base.blocks.some(b=>!b.grupo&&x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);}
    function avancar(ms,par) {
        const fim=s.now+ms;
        while(s.now<fim){const dt=Math.min(4,fim-s.now);s.now+=dt;
            const dx=(teclas.has('ArrowRight')?1:0)-(teclas.has('ArrowLeft')?1:0);
            const dy=(teclas.has('ArrowDown')?1:0)-(teclas.has('ArrowUp')?1:0);
            let nx=s.x+dx*.325*dt,ny=s.y+dy*.325*dt;
            if(par){const caixa=s.arm.find(a=>a.id===par.objeto),placa=s.arm.find(a=>a.id===par.id);
                const perto=Math.hypot(s.x-caixa.x,(s.y-caixa.y)/.7)<44;
                const aproxima=(dx*(caixa.x-s.x)+dy*(caixa.y-s.y))/Math.max(1,Math.hypot(s.x-caixa.x,s.y-caixa.y))>.35;
                if(perto&&aproxima){
                    const bx=caixa.x+dx*.325*dt,by=caixa.y+dy*.325*dt;
                    if(livre(bx-18,by)&&livre(bx+18,by)){caixa.x=bx;caixa.y=by;}else{nx=s.x;ny=s.y;}
                }
                if(Math.hypot((caixa.x-placa.x)/base.ks,(caixa.y-placa.y)/(base.ks*.7))<36){placa.ativa=true;caixa.x=placa.x;caixa.y=placa.y;}
            }
            if(livre(nx,ny)){s.x=nx;s.y=ny;}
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
test('Tumba lê portas reais, evita falsos/mímicos e busca quebráveis vivos pelo cacaId',()=>{
    const h=tumba();h.s.abertos.add('p1');
    const C=h.api.ctx();assert.ok(h.api.gruposAbertos(C).has('p1'));assert.ok(!C.M.blocks.some(b=>b.grupo==='p1'));
    h.s.mobs=[{cacaId:'q:Q1',objeto:true,x:200,y:300,stats:{hp:10}},{cacaId:'q:SM',objeto:true,x:200,y:320,stats:{hp:10}}];
    const L=h.api.listaAlvos(h.api.ctx());
    assert.ok(L.some(a=>a.t==='quebra'&&a.id==='Q1'));
    for(const id of ['AF1','AF2','AF3','AF4','BM','SM'])assert.ok(!L.some(a=>a.id===id),id);
    h.s.mobs[0].stats.hp=0;assert.ok(!h.api.listaAlvos(h.api.ctx()).some(a=>a.id==='Q1'));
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
test('pausa cancela pulso e Tumba interrompe sem mapa nativo, sem gastar nova entrada',()=>{
    const h=tumba(),plano=h.api.DUNGEONS.tumba.pesos[0],caixa=h.s.arm.find(a=>a.id===plano.objeto);
    h.s.x=caixa.x;h.s.y=caixa.y+38;h.api.controlarPeso(h.api.ctx(),{peso:plano});
    h.runtime.pausar('operador');const pos=[caixa.x,caixa.y];h.avancar(1000,plano);
    h.api.controlarPeso(h.api.ctx(),{peso:plano});h.avancar(1000,plano);
    assert.deepEqual([caixa.x,caixa.y],pos);assert.equal(h.teclas.size,0);
    const semLeitura=tumba();semLeitura.f.VT_MINIMAPA=undefined;semLeitura.api.passoDg();
    assert.equal(semLeitura.s.ligado,false);assert.match(semLeitura.s.pausas[0],/mapa ao vivo/);
});
