const {test}=require('node:test');
const assert=require('node:assert/strict');
const {montar,posicao,opacidade}=require('./unificado/painel');

test('limites da janela e da opacidade',()=>{
    for(const [w,h] of [[46,46],[406,740]]) {
        for(const [vw,vh] of [[2560,1440],[1920,1080],[1280,800],[800,768]]){
            const p=posicao({l:2480,t:1320},w,h,vw,vh);
            assert.ok(p.l+w<=vw-6 && p.t+h<=vh-6);
            assert.deepEqual(posicao({l:-30,t:-10},w,h,vw,vh),{l:6,t:6});
        }
    }
    assert.equal(opacidade(null),85);assert.equal(opacidade(5),25);assert.equal(opacidade(120),100);
});
test('arrastar não alterna o bot e cada posição é independente',()=>{
    class El {
        constructor(){
            this.handlers={};this.dataset={};this.nodes={};
            this.style={setProperty:(k,v)=>this.style[k]=v};
            const classes=new Set();
            this.classList={add:c=>classes.add(c),toggle:(c,on)=>on?classes.add(c):classes.delete(c),contains:c=>classes.has(c)};
        }
        addEventListener(k,fn){this.handlers[k]=fn;}
        enviar(k,x=0,y=0){this.handlers[k]({pointerId:1,button:0,clientX:x,clientY:y,detail:1,target:{closest:()=>false},stopPropagation(){}});}
        setAttribute(k,v){this[k]=v;}
        setPointerCapture(){}
        appendChild(el){this.nodes['#'+el.id]=el;}
        querySelector(k){return this.nodes[k]||null;}
        querySelectorAll(){return [];}
        prepend(el){this.op=el;}
        getBoundingClientRect(){return {left:12,top:40,width:46,height:46};}
    }
    const painel=new El(),dados=new Map();
    for(const k of ['.cab .logo','.cab','#arcbot-liga','#arcbot-min','.pag[data-p="ajus"]','.abas'])painel.nodes[k]=new El();
    global.window=new El();global.innerWidth=1280;global.innerHeight=800;
    global.document={head:new El(),createElement(){const el=new El();el.nodes.input=new El();el.nodes.output=new El();return el;}};
    global.localStorage={getItem:k=>dados.get(k),setItem:(k,v)=>dados.set(k,v)};
    global.MutationObserver=class{constructor(f){this.f=f;}observe(el){el.change=this.f;}};
    const liga=painel.nodes['#arcbot-liga'];liga.classList.add('on');
    montar(painel);
    const orb=painel.nodes['#arc-orb'],cab=painel.nodes['.cab'];
    const arrastar=el=>{el.enviar('pointerdown',15,45);el.enviar('pointermove',100,150);el.enviar('pointerup',100,150);};
    arrastar(cab);const pos=dados.get('arcBotPos');
    painel.nodes['#arcbot-min'].enviar('click');
    assert.equal(orb.dataset.on,'1');
    arrastar(orb);orb.enviar('click');
    assert.ok(painel.classList.contains('min'));assert.ok(dados.has('arcBotMiniPos'));
    assert.equal(dados.get('arcBotPos'),pos);
    orb.enviar('pointerdown');orb.enviar('pointerup');orb.enviar('click');
    assert.ok(!painel.classList.contains('min'));assert.ok(liga.classList.contains('on'));
    const slider=painel.nodes['.pag[data-p="ajus"]'].op.nodes.input;
    slider.value='45';slider.enviar('input');assert.equal(painel.style['--orb-alpha'],'0.45');
    assert.equal(dados.get('arcBotMiniAlpha'),'45');
    liga.classList.toggle('on',false);liga.change();assert.equal(orb.dataset.on,'0');
});
