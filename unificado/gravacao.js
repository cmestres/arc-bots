(function(factory){
    'use strict';
    const api=factory();
    if(typeof module==='object' && module.exports)module.exports=api;
    else api.montar(typeof unsafeWindow==='undefined'?window:unsafeWindow,document,sessionStorage);
})(function(){
    'use strict';
    const CHAVE='arcGravacaoRotinaV1', FORMATO='arc-rotina-v1';
    const privado='input,textarea,select,[contenteditable],[role="textbox"],form,[id*="chat" i],[class*="chat" i],.fc-msgs,[class*="rch-"],[class*="captcha" i],[id*="captcha" i],[id*="login" i]';
    const controles='button,[role="button"],.rtp-it,[data-sub],.fx,.wb-row,[role="tab"]';
    const telas={
        menu:'#rtpMenu',profissoes:'#profBox',confirmacao:'#cfmBox',chefes:'.wb-tab-fav',
        cacada:'#panelHunt',dungeon:'.vt-chefe-hud',cidade:'.up-city-close',combate:'.wb-abox',dialogo:'dialog[open],[role="dialog"]'
    };
    const visivel=el=>!!el?.getClientRects().length && el.ownerDocument.defaultView.getComputedStyle(el).visibility!=='hidden';
    // Somente termos da interface. Não copiar texto livre, nomes de jogadores ou identificadores de conta.
    const termos=/(?:^|\s)(ir para as minas profundas|minas profundas|consertar|ferreiro|osric|forjar|picareta|comprar|vender|fundir|mineração|profissões|início|pesca|pescar|coletar|caçada|viajar|teleportar|mapa|mochila|equipar|desequipar|usar|confirmar|cancelar|fechar|abrir|voltar|sim|não|entrar|sair|iniciar|parar|menu|favoritos|chefes|chefe|enfrentar|atacar|fugir|desafiar|dungeon|recompensa|resgatar|habilidades|atributos|missões|aceitar|entregar|loja|cidade|arena|inventário|auto|próximo|continuar|salvar|trocar|selecionar|melhorar|criar|fabricar|refinar|[\d.]+ (?:de )?ouro)(?=$|[\s·:!?()])/giu;
    function acao(el){
        const texto=String(el.innerText || el.title || el.getAttribute('aria-label') || '').slice(0,160);
        return [...texto.matchAll(termos)].slice(0,5).map(m=>m[1]).join(' ');
    }
    function estado(doc,campo){
        const s={telas:Object.keys(telas).filter(k=>visivel(doc.querySelector(telas[k])))};
        // As telas do jogo também podem ser redesenhadas sem mudar de mapa.
        for(const k of s.telas){
            const botoes=[...doc.querySelector(telas[k]).querySelectorAll(controles)]
                .filter(el=>!el.closest(privado) && visivel(el)).slice(0,16).map(acao).filter(Boolean);
            if(botoes.length)(s.opcoes ||= {})[k]=botoes;
        }
        const mini=doc.querySelector('.rmp-mini')?.textContent || '';
        const xy=mini.match(/(\d+)\s*,\s*(\d+)/);
        if(xy)s.minimapa=[+xy[1],+xy[2]];
        try{
            const nome=campo?.VT_MAPA?.nome;
            if(typeof nome==='string')s.mapa=nome.slice(0,65);
            const pos=campo?.VT_MP?._dbg?.();
            if(Number.isFinite(pos?.x) && Number.isFinite(pos?.y))s.posicao=[Math.round(pos.x),Math.round(pos.y)];
        }catch{ /* A troca de mapa pode substituir o iframe durante a leitura. */ }
        const prof=doc.querySelector('#profBox');
        if(visivel(prof)){
            const texto=prof.innerText || '';
            const dur=texto.match(/Durabilidade\s*:?\s*(\d+)\s*\/\s*(\d+)/i);
            if(dur)s.durabilidade=[+dur[1],+dur[2]];
            const nv=texto.match(/(Mineração|Pesca)\s*[·:-]?\s*Nv\.?\s*(\d+)/i);
            if(nv)s.profissao=[nv[1],+nv[2]];
        }
        return s;
    }
    function clique(e,origem){
        const alvo=e.target;
        if(!e.isTrusted || !alvo?.closest || alvo.closest(privado))return;
        const el=alvo.closest(controles+',canvas') || alvo;
        const r=el.getBoundingClientRect();
        if(!r.width || !r.height)return;
        const dados={origem,elemento:el.tagName.toLowerCase(),botao:e.button,
            ponto:[Math.round(e.clientX),Math.round(e.clientY)],
            janela:[el.ownerDocument.defaultView.innerWidth,el.ownerDocument.defaultView.innerHeight],
            relativo:[+((e.clientX-r.left)/r.width).toFixed(4),+((e.clientY-r.top)/r.height).toFixed(4)]};
        const classes=[...el.classList].filter(c=>/^[a-z][a-z_-]{1,35}$/i.test(c)).slice(0,4);
        if(classes.length)dados.classes=classes;
        if(el.matches(controles))dados.acao=acao(el);
        if(el.tagName==='CANVAS')dados.canvas=[el.width,el.height];
        return dados;
    }
    function criar(salvo,agora=Date.now,limite=1600000){
        const anterior=salvo?.formato===FORMATO && Array.isArray(salvo.eventos) && Number.isFinite(salvo.inicio);
        const run=anterior?salvo:{formato:FORMATO,inicio:agora(),ativo:true,eventos:[]};
        let ultimo='',tamanho=JSON.stringify(run).length;
        function registrar(tipo,dados={}){
            if(!run.ativo)return;
            const evento={ms:Math.max(0,agora()-run.inicio),tipo,...dados};
            const json=JSON.stringify(evento);
            if(tamanho+json.length>limite){run.ativo=false;run.lotado=true;return;}
            tamanho+=json.length+1;
            run.eventos.push(evento);
        }
        function observar(s){
            if(!run.ativo)return;
            const chave=JSON.stringify(s);
            if(chave!==ultimo){registrar('estado',s);ultimo=chave;}
        }
        function pausar(){
            if(run.ativo){registrar('pausa');run.ativo=false;}
        }
        function retomar(){
            if(!run.ativo && !run.lotado){ultimo='';run.ativo=true;registrar('retomada');}
        }
        registrar(anterior?'recarga':'inicio');
        return {run,registrar,observar,pausar,retomar};
    }
    function montar(root,doc,storage){
        let salvo,aviso='';
        try{salvo=JSON.parse(storage.getItem(CHAVE));}catch{aviso='Não foi possível ler a sessão anterior.';}
        let g=criar(salvo),ultimoSalvo='',campoDoc=null;
        const host=doc.createElement('div');
        host.id='arc-gravacao';
        const sombra=host.attachShadow({mode:'open'});
        sombra.innerHTML='<style>'+
        ':host{all:initial;position:fixed;top:12px;right:12px;z-index:2147483647;color:#f2f5fa;font:14px/1.4 system-ui}'+
        'section{width:268px;max-width:90vw;background:#152132;border:1px solid #496179;border-radius:12px;padding:12px;box-shadow:0 5px 24px #0006}'+
        'header,nav{display:flex;align-items:center;gap:6px}header{justify-content:space-between;font-weight:700}'+
        'button{border:0;border-radius:6px;color:inherit;background:#314763;padding:8px;cursor:pointer;font:inherit}button:hover{filter:brightness(1.2)}'+
        'button:disabled{opacity:.45;cursor:default}nav button{flex:1}#baixar{width:100%;background:#68e3be;color:#102c31;font-weight:700;margin:7px 0}'+
        'small{display:block;margin-top:8px;color:#becfe3}#aviso{color:#ffcb84}#estado{color:#74e2bf;font-variant-numeric:tabular-nums;margin:6px 0}'+
        '</style><section><header>Gravação de rotina<button id="min" title="Recolher ou expandir">−</button></header>'+
        '<div id="estado"></div><div id="aviso"></div><div id="corpo"><nav><button id="pausa"></button><button id="marcar">Marcar etapa</button></nav>'+
        '<button id="baixar">Finalizar e baixar JSON</button><nav><button id="novo">Nova gravação</button><button id="voltar">Voltar ao bot</button></nav>'+
        '<small>Bot pausado. Dados locais nesta aba. Baixe o arquivo antes de fechar.</small></div></section>';
        doc.body.appendChild(host);
        const $=id=>sombra.getElementById(id);
        function mostrar(){
            const r=g.run,seg=Math.floor((r.ativo?Date.now()-r.inicio:(r.eventos.at(-1)?.ms||0))/1000);
            $('estado').textContent=(r.ativo?'● Gravando':'Pausado')+' · '+Math.floor(seg/60)+':'+String(seg%60).padStart(2,'0')+' · '+r.eventos.length+' eventos';
            $('aviso').textContent=aviso || (r.lotado?'Limite atingido. Baixe o JSON e inicie outra gravação.':'');
            $('pausa').textContent=r.ativo?'Pausar':'Retomar';
            $('pausa').disabled=!!r.lotado;
            $('marcar').disabled=!r.ativo;
        }
        function salvar(){
            const chave=g.run.eventos.length+':'+g.run.ativo;
            if(chave===ultimoSalvo)return;
            try{storage.setItem(CHAVE,JSON.stringify(g.run));ultimoSalvo=chave;}
            catch{g.pausar();aviso='Sem espaço nesta aba. Baixe o JSON antes de sair.';mostrar();}
        }
        function campo(){
            const f=doc.querySelector('#vtCampo') || [...doc.querySelectorAll('iframe')].find(el=>visivel(el)&&/valterra/.test(el.src));
            return visivel(f)?f:null;
        }
        function amostrar(){
            if(!g.run.ativo)return;
            const f=campo();
            let atual=null;
            try{atual=f?.contentDocument || null;}catch{ /* sem acesso */ }
            if(atual!==campoDoc){
                if(campoDoc)ouvir(campoDoc,false);
                campoDoc=atual;
                if(atual)ouvir(atual,true);
            }
            g.observar(estado(doc,f?.contentWindow));
        }
        function apontar(e){
            if(!g.run.ativo || e.target===host || e.composedPath().includes(host))return;
            const dados=clique(e,e.currentTarget===doc?'jogo':'campo');
            if(!dados)return;
            amostrar();g.registrar('clique',dados);
            root.setTimeout(amostrar,80);
            root.setTimeout(salvar,150);
        }
        function navegar(e){
            if(!g.run.ativo || !e.isTrusted || e.repeat || e.target===host || e.target.closest?.(privado))return;
            if(!['Escape','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
            g.registrar('navegacao',{tecla:e.key,origem:e.currentTarget===doc?'jogo':'campo'});
        }
        function ouvir(d,ligar){
            const evento=ligar?'addEventListener':'removeEventListener';
            d[evento]('pointerdown',apontar,true);
            d[evento]('keydown',navegar,true);
        }
        $('min').onclick=()=>{
            $('corpo').hidden=!$('corpo').hidden;
            $('min').textContent=$('corpo').hidden?'+':'−';
        };
        $('pausa').onclick=()=>{
            if(g.run.ativo)g.pausar();else g.retomar();
            amostrar();salvar();mostrar();
        };
        $('marcar').onclick=()=>{
            const nota=root.prompt('Nota desta etapa (opcional, sem dados pessoais)','');
            if(nota===null)return;
            amostrar();g.registrar('marcador',{nota:nota.trim().slice(0,200)});salvar();mostrar();
        };
        $('baixar').onclick=()=>{
            amostrar();g.pausar();salvar();mostrar();
            const a=doc.createElement('a');
            a.href=URL.createObjectURL(new Blob([JSON.stringify(g.run)],{type:'application/json'}));
            a.download='arc-rotina-'+new Date(g.run.inicio).toISOString().replace(/[:.]/g,'-')+'.json';
            doc.body.appendChild(a);VTAHK.clique(a);a.remove();
            root.setTimeout(()=>URL.revokeObjectURL(a.href),30000);
        };
        $('novo').onclick=()=>{
            if(!root.confirm('Substituir esta gravação? Baixe o JSON anterior antes de continuar.'))return;
            g=criar();aviso='';ultimoSalvo='';amostrar();salvar();mostrar();
        };
        $('voltar').onclick=()=>{
            if(!root.confirm('Voltar ao bot pausado? Baixe o JSON antes de fechar a aba.'))return;
            g.pausar();salvar();
            if(aviso && !root.confirm('A gravação pode estar incompleta. Já baixou o JSON?'))return;
            storage.removeItem('arcAprendizadoAtivo');root.location.reload();
        };
        ouvir(doc,true);
        root.addEventListener('pagehide',salvar);
        root.setInterval(amostrar,250);
        root.setInterval(()=>{salvar();mostrar();},1000);
        amostrar();salvar();mostrar();
    }
    return {criar,estado,clique,montar};
});
