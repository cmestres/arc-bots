(function(factory) {
    const api=factory();
    if (typeof module==='object' && module.exports) module.exports=api;
    else globalThis.ARCCompletoPainel=api;
})(function(){
    'use strict';
    const css=`#arcbot.arc-ui {
    --line:#293441; --ink:#edf3fc; --muted:#a3b3c7; --mint:#73ebcb; --gold:#f2c68a;
    color:var(--ink); background:#0d121b; border:1px solid #354253; border-radius:18px;
    font:12.5px/1.48 "Segoe UI Variable Text","Segoe UI",sans-serif;
    font-variant-numeric:tabular-nums; box-shadow:0 18px 50px #03071175,0 2px 8px #03071155;
    color-scheme:dark; isolation:isolate; text-align:left;
}
#arcbot.arc-ui:not(.min){width:min(406px,calc(100vw - 12px));max-height:calc(100dvh - 12px)}
#arcbot.arc-ui .cab{flex:none;gap:10px;touch-action:none;cursor:grab;padding:13px 15px;
    background:radial-gradient(ellipse at 5% 0%,#1b4143,transparent 66%),#131c28;border-bottom:1px solid var(--line)}
#arcbot.arc-ui .cab:active{cursor:grabbing}
#arcbot.arc-ui .cab .logo{width:34px;height:34px;border:1px solid #519a8d70;background:#0f262d;border-radius:11px;color:var(--mint)}
#arcbot.arc-ui .tit{font-size:14px;letter-spacing:-.24px;font-weight:650}
#arcbot.arc-ui .ver{display:block;color:#9bb6c6;letter-spacing:1.2px;font:10px/1.2 Consolas,monospace;margin:2px 0 0}
#arcbot.arc-ui #arcbot-liga{font:700 10px/1.5 "Segoe UI",sans-serif;letter-spacing:1px;cursor:pointer;padding:5px 10px}
#arcbot.arc-ui #arcbot-liga.on{color:#97f7d5;background:#103b34;box-shadow:inset 0 0 0 1px #286453}
#arcbot.arc-ui #arcbot-liga.off{color:#ffce92;background:#422e20;box-shadow:inset 0 0 0 1px #715031}
#arcbot.arc-ui #arcbot-liga:before{content:"";display:inline-block;background:currentColor;width:6px;height:6px;border-radius:50%;margin-right:6px;vertical-align:1px}
#arcbot.arc-ui #arcbot-min{width:28px;height:28px;border:1px solid #364454;color:#daecf8;font-size:20px;cursor:pointer}
#arcbot.arc-ui .corpo{padding:12px 14px 14px;min-height:0}
#arcbot.arc-ui .st,#arcbot.arc-ui .arc-context{background:linear-gradient(100deg,#172831,#131d29);border-left:2px solid #5aceb0}
#arcbot.arc-ui .st{padding:10px 12px 3px;color:#f4f7fc;font-size:13px;overflow-wrap:anywhere}
#arcbot.arc-ui .arc-context{padding:0 12px 11px 28px;font-size:11.5px;line-height:1.55;color:var(--muted)}
#arcbot.arc-ui .arc-context strong{color:var(--mint)}
#arcbot.arc-ui .cards{gap:0;background:#131c27;border:1px solid var(--line);border-radius:11px;padding:9px 0;margin-bottom:11px}
#arcbot.arc-ui .cards .card{background:none;border:0;border-radius:0;padding:0 2px;line-height:1.3}
#arcbot.arc-ui .cards .card+.card{border-left:1px solid var(--line)}
#arcbot.arc-ui .cards .card b{font-weight:600;font-size:17px}#arcbot.arc-ui .cards .card:nth-child(2) b{color:var(--gold)}
#arcbot.arc-ui .cards .card i{color:var(--muted);font-size:10.5px}
#arcbot.arc-ui .corpo .abas{grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding:0;background:none;margin:0 0 9px}
#arcbot.arc-ui .corpo .abas .aba{display:flex;align-items:center;justify-content:flex-start;gap:8px;
    padding:7px 0 7px 12px;font:550 12px/1.35 "Segoe UI",sans-serif;color:#b8c8db;
    background:#151e2a;border:1px solid transparent;border-radius:8px;transition:background .15s}
#arcbot.arc-ui .abas svg{flex:none;color:#91a8c0;pointer-events:none}
#arcbot.arc-ui .corpo .abas .aba.on{border-color:#35695d;background:#173934;color:#a1f8de}
#arcbot.arc-ui .abas .on svg{color:var(--mint)}
#arcbot.arc-ui .corpo .abas .aba:hover,#arcbot.arc-ui .bt:hover,#arcbot.arc-ui #arcbot-min:hover{background:#284055;color:white}
#arcbot.arc-ui .corpo .pag{max-height:min(46vh,428px);padding:2px 5px 2px 1px;scrollbar-width:thin;scrollbar-color:#364659 transparent}
#arcbot.arc-ui .pag [hidden]{display:none!important}
#arcbot.arc-ui .sec:not(button){color:var(--gold);letter-spacing:1.2px;font-size:10px;font-weight:700;margin:11px 0 7px}
#arcbot.arc-ui .lin,#arcbot.arc-ui .fld,#arcbot.arc-ui .tg{align-items:center;gap:9px;padding:7px 1px;border-color:#202c3a}
#arcbot.arc-ui .lin span:first-child,#arcbot.arc-ui .fld span,#arcbot.arc-ui .tg small{opacity:1;color:#b9c7d8}
#arcbot.arc-ui .tg small{font-size:11px;color:#9baec2}
#arcbot.arc-ui .sw{background:#394456}#arcbot.arc-ui .sw.on{background:#239d85}
#arcbot.arc-ui #arc-modos p{color:#adbed1;font-size:11.5px;margin:5px 0 9px}
#arcbot.arc-ui #arc-modos details{border:1px solid #2a384a;background:#121c28;padding:8px 10px;border-radius:9px}
#arcbot.arc-ui #arc-modos summary{cursor:pointer;color:#ccdceb;font-weight:600}
#arcbot.arc-ui #arc-modos select{width:67%;min-width:0;padding:6px;font-size:12px}
#arcbot.arc-ui input,#arcbot.arc-ui select{accent-color:var(--mint);color:#e8eff8;background:#111a26;border-color:#334253}
#arcbot.arc-ui input[type=checkbox]{width:16px;height:16px;flex:none;cursor:pointer}
#arcbot.arc-ui .bt{font-size:11.5px;font-weight:600;padding:7px 10px;background:#223348;color:#dfedfc;cursor:pointer}
#arcbot.arc-ui #arc-modo-aplicar{background:var(--mint);color:#082720;border-radius:9px;padding:9px 12px}
#arcbot.arc-ui #arc-modo-aplicar:hover{background:#a2f6e0}
#arcbot.arc-ui #arcbot-log div{padding:8px 2px;border-color:#222d3b;font-size:12px}
#arcbot.arc-ui #arcbot-log time{color:#8ea5bb}
#arcbot.arc-ui .arc-opacity{display:flex;align-items:center;gap:12px;padding:11px 12px;border-radius:10px;background:#172331;color:#eaf1fb}
#arcbot.arc-ui .arc-opacity input{flex:1;min-width:50px;padding:0;cursor:pointer}
#arcbot.arc-ui .arc-opacity output{color:var(--mint);min-width:32px;text-align:right}
#arcbot.arc-ui #arc-orb{display:none}
#arcbot.arc-ui.min{width:46px;height:46px;border:none;background:none;border-radius:50%;overflow:visible;box-shadow:none}
#arcbot.arc-ui.min>.cab,#arcbot.arc-ui.min>.corpo{display:none!important}
#arcbot.arc-ui.min #arc-orb{all:unset;display:grid;place-items:center;box-sizing:border-box;width:46px;height:46px;
    touch-action:none;user-select:none;position:relative;cursor:grab;color:var(--gold);
    border-radius:50%;border:1.5px solid currentColor;box-shadow:0 3px 14px #0009,inset 0 0 0 3px #0a1723;
    background:radial-gradient(circle at 45% 20%,#344155,#101824 72%);opacity:var(--orb-alpha,.85);transition:opacity .18s}
#arcbot.arc-ui.min #arc-orb[data-on="1"]{color:var(--mint);background:radial-gradient(circle at 45% 20%,#265053,#0c1925 72%)}
#arcbot.arc-ui.min #arc-orb:hover,#arcbot.arc-ui.min #arc-orb:focus-visible{opacity:1}
#arcbot.arc-ui.min #arc-orb:active{cursor:grabbing}
#arcbot.arc-ui #arc-orb:after{content:"Ⅱ";font:900 9px/1 Arial;display:grid;place-items:center;color:#111a23;
    width:14px;height:14px;background:var(--gold);border-radius:50%;border:2px solid #0c1521;position:absolute;right:-2px;bottom:-1px}
#arcbot.arc-ui #arc-orb[data-on="1"]:after{content:"▶";background:var(--mint);font-size:8px}
@media(max-width:365px){#arcbot.arc-ui .corpo .abas .aba{font-size:11px;gap:4px;padding-left:5px}#arcbot.arc-ui .cab{gap:5px;padding:10px}#arcbot.arc-ui .tit{font-size:12px}#arcbot.arc-ui .cab .logo{display:none}}
`;
    const simbolo='<svg aria-hidden="true" width="25" height="25" viewBox="0 0 28 28" fill="none"><path d="M14 2 26 24 14 18 2 24Z" stroke="currentColor" stroke-linejoin="round" stroke-width="2.2"/><path d="m14 9 3 6-3-1-3 1Z" fill="currentColor"/></svg>';
    const desenhos={
        inicio:'M3 10 12 3l9 7v10H3z M9 20v-7h6v7',
        modos:'M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11 M8 4h4v4H8zM14 10h4v4h-4zM6 16h4v4H6z',
        func:'M13 2 4 14h7l-1 8 10-13h-8z',
        venda:'M3 4h3l2 12h11l2-9H7M10 20h.5M18 20h.5',
        ajus:'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
        rel:'M4 20V9m8 11V3m8 17v-6',
        captcha:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5z M8 12l3 3 5-6',
        builds:'M12 3 2 8l10 5 10-5z M2 12l10 5 10-5M2 16l10 5 10-5',
        chat:'M3 4h18v13H9l-6 4z M7 9h10M7 13h6'
    };
    const limitar=(v,min,max)=>Math.max(min,Math.min(max,v));
    function posicao(p,w,h,vw,vh){
        return {l:limitar(p.l,6,vw-w-6),t:limitar(p.t,6,vh-h-6)};
    }
    const opacidade=v=>Number.isFinite(+v)&&+v>0?limitar(+v,25,100):85;
    function montar(painel){
        if(painel.querySelector('#arc-orb'))return;
        const q=s=>painel.querySelector(s);
        const ler=k=>{try{return localStorage.getItem(k);}catch{return null;}};
        const salvar=(k,v)=>{try{localStorage.setItem(k,v);}catch{}};
        const estilo=document.createElement('style');estilo.textContent=css;document.head.appendChild(estilo);
        painel.classList.add('arc-ui');
        q('.cab .logo').innerHTML=simbolo;
        const orb=document.createElement('button');
        orb.type='button';orb.id='arc-orb';orb.innerHTML=simbolo;painel.appendChild(orb);
        const cab=q('.cab'),liga=q('#arcbot-liga'),min=q('#arcbot-min');
        min.setAttribute('aria-label','Minimizar painel');
        const op=document.createElement('label');
        op.className='arc-opacity';
        op.innerHTML='<span>Opacidade do botão</span><input aria-label="Opacidade do botão minimizado" type="range" min="25" max="100" step="5"><output></output>';
        q('.pag[data-p="ajus"]').prepend(op);
        const slider=op.querySelector('input');
        slider.value=opacidade(ler('arcBotMiniAlpha'));
        function atualizarOpacidade(){
            const v=opacidade(slider.value);
            painel.style.setProperty('--orb-alpha',String(v/100));op.querySelector('output').textContent=v+'%';
        }
        atualizarOpacidade();
        slider.addEventListener('input',()=>{atualizarOpacidade();salvar('arcBotMiniAlpha',slider.value);});
        slider.addEventListener('keydown',e=>e.stopPropagation());
        function estado(){
            const ligado=liga.classList.contains('on'),nome=ligado?'ligado':'pausado';
            orb.dataset.on=ligado?'1':'0';
            orb.title='ARCBOT SUPREME · Clique para abrir ou arraste para mover';
            orb.setAttribute('aria-label','Abrir painel ARC · '+nome);
        }
        estado();
        new MutationObserver(estado).observe(liga,{attributeFilter:['class']});
        function icones(){
            for(const aba of painel.querySelectorAll('.abas>.aba')){
                const d=desenhos[aba.dataset.p];
                if(!d||aba.querySelector('svg'))continue;
                aba.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>');
            }
        }
        icones();new MutationObserver(icones).observe(q('.abas'),{childList:true});
        const reduzido=()=>painel.classList.contains('min');
        const chave=()=>reduzido()?'arcBotMiniPos':'arcBotPos';
        function colocar(p){
            const r=painel.getBoundingClientRect();
            const v=posicao(p,r.width,r.height,innerWidth,innerHeight);
            Object.assign(painel.style,{left:v.l+'px',top:v.t+'px',bottom:'auto'});
            return v;
        }
        let arrasto=null,ignorar=false;
        function restaurar(){
            let p;
            try{p=JSON.parse(ler(chave()));}catch{}
            if(!Number.isFinite(p?.l)||!Number.isFinite(p?.t)){
                painel.style.left='12px';painel.style.top='auto';painel.style.bottom='12px';return;
            }
            colocar(p);
        }
        function mudar(mini){
            painel.classList.toggle('min',mini);salvar('arcBotMin',mini?'1':'');
            restaurar();
        }
        min.addEventListener('click',()=>mudar(true));
        orb.addEventListener('click',e=>{
            e.stopPropagation();
            if(!ignorar||e.detail===0)mudar(false);
            ignorar=false;
        });
        for(const alca of [cab,orb]){
            alca.addEventListener('pointerdown',e=>{
                if(e.button!==0||arrasto||(alca===cab&&e.target.closest('button')))return;
                const r=painel.getBoundingClientRect();
                ignorar=false;arrasto={id:e.pointerId,x:e.clientX,y:e.clientY,l:r.left,t:r.top};
                alca.setPointerCapture(e.pointerId);e.stopPropagation();
            });
            alca.addEventListener('pointermove',e=>{
                if(arrasto?.id!==e.pointerId)return;
                const dx=e.clientX-arrasto.x,dy=e.clientY-arrasto.y;
                if(!arrasto.p&&Math.hypot(dx,dy)<5)return;
                arrasto.p=colocar({l:arrasto.l+dx,t:arrasto.t+dy});
                e.stopPropagation();
            });
            const fim=e=>{
                if(arrasto?.id!==e.pointerId)return;
                if(arrasto.p){salvar(chave(),JSON.stringify(arrasto.p));ignorar=alca===orb;}
                arrasto=null;
            };
            for(const nome of ['pointerup','pointercancel','lostpointercapture'])alca.addEventListener(nome,fim);
        }
        painel.classList.toggle('min',!!ler('arcBotMin'));
        restaurar();
        const ajustar=()=>{if(!arrasto)restaurar();};
        window.addEventListener('resize',ajustar);
        if(typeof ResizeObserver!=='undefined')new ResizeObserver(ajustar).observe(painel);
    }
    return { montar, posicao, opacidade };
});
