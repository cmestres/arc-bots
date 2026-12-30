// Preparação avulsa. Usa somente os botões exibidos pelo jogo.
(function(factory){
    const api=factory();
    if(typeof module==='object'&&module.exports)module.exports=api;
    else globalThis.ARCPrepararBuild=api;
})(function(){
    'use strict';
    const destinos={farm:1,dg:2,pesca:2,pvp:3,voltar:1};
    const texto=e=>String(e?.innerText||e?.textContent||'').replace(/\s+/g,' ').trim();
    const vis=e=>!!e&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&e.ownerDocument.defaultView.getComputedStyle(e).visibility!=='hidden';
    function zero(doc,slot){
        const box=doc.querySelector('#rhbBuildPerg');
        if(!box||texto(box.querySelector('.rbp-tit'))!=='Build vazia')return null;
        const pergunta=texto(box.querySelector('.rbp-txt'));
        return pergunta==='A Build '+slot+' está vazia. Começar do zero ou copiar a atual?'?
            box.querySelector('button.rbp-zero'):null;
    }
    function confirma(box,nome,rank,custo,maestria){
        if(!box)return null;
        const sim=box.querySelector('#cfmYes'),s=texto(box);
        const rotulo=texto(sim).replace(/^[✔✓\s]+/,'');
        const maximo=maestria&&(rank===5||custo===5)&&s.includes('rank máximo de '+nome+'.')&&s.includes('Pedra de Maestria')&&rotulo==='Fechar no máximo';
        const aviso=s.includes('Evoluir custa ouro a partir de agora')&&s.includes('ouro gasto não volta')&&rotulo==='Entendi, continuar';
        return maximo||aviso?sim:null;
    }
    function custoBotao(titulo){
        const m=String(titulo).match(/Evoluir\s*[—–-]\s*custa\s+(\d+)\s+pontos?(?:\s*\+\s*([\d.]+)\s+de ouro)?\s*$/i);
        return m?{pontos:+m[1],ouro:Number((m[2]||'0').replace(/\./g,''))}:null;
    }
    // 3.43.83: o bot não reseta árvore nem bloqueia por pontos antigos em outra profissão.
    // Ele apenas compra os próximos ranks do preset; o que já existe na build é mantido e conta como feito.
    function planoPendente(farm,cl,t,nv,tipo,estado){
        const b=destinos[tipo];
        return farm.rotaBuild(cl,t,b,tipo).filter(([lv,id,r])=>lv<=nv&&(estado[id]||0)<r);
    }
    let emCurso=false;
    async function aplicar({doc,rt,farm,tipo,notificar,soProfissao=false,cancelado=()=>false,esperar=ms=>new Promise(r=>setTimeout(r,ms)),visivel=vis}){
        if(emCurso)throw Error('Já existe uma preparação em andamento.');
        const b=destinos[tipo],q=s=>doc.querySelector(s),all=s=>Array.from(doc.querySelectorAll(s));
        const identidade=()=>q('#vtCampo')?.getAttribute('src')||'';
        const apelidoClasse=c=>({mago:'magico',ceifador:'heroifoice'}[c]||c);
        const inicio=identidade(),clBruta=inicio.match(/[?&]classe=([a-z]+)(?:&|$)/)?.[1];
        let cl=apelidoClasse(clBruta);
        try{
            const jogo=typeof unsafeWindow!=='undefined'?unsafeWindow:globalThis;
            const k=apelidoClasse(jogo.ArcChar?.activeKey?.()||'');
            if(Object.hasOwn(farm.nomes,k))cl=k;
        }catch(_){}
        const nivel=()=>Number(texto(q('.rpv-par')).match(/\bNv\s*(\d+)/)?.[1]||rt.motores.mapa?.nivel?.()||0);
        const nv=nivel();
        if(!Object.hasOwn(destinos,tipo)||!Object.hasOwn(farm.nomes,cl)||!Number.isInteger(nv)||nv<1)throw Error('Abra o herói no jogo para detectar classe e nível.');
        const combate=()=>rt.emEncontro()||q('#upLayout')?.dataset.scene==='hunt';
        if(combate()||rt.core.bloqueado())throw Error('Saia do combate ou aguarde o jogo ficar livre.');
        if(visivel(q('#rhbBuildPerg'))||visivel(q('#cfmBox'))||visivel(q('#ricOverlay')))throw Error('Conclua ou feche a janela pendente antes de preparar.');
        const botao=()=>q('.rhb-build[data-i="'+(b-1)+'"]');
        const ativo=()=>visivel(botao())&&botao().classList.contains('is-on')&&q('.rhb-build.is-on')===botao();
        const pontos=()=>{const s=texto(q('.rhb-pts b'));return /^\d+$/.test(s)?+s:null;};
        const abas=()=>all('.rhb-aba').slice(0,4);
        function tier(){
            const arr=abas(),t=arr.filter(a=>!a.classList.contains('is-lock')).length;
            if(arr.length!==4||t<1||t>3||arr.some((e,i)=>texto(e)!==['I','II','III','IV'][i]||e.classList.contains('is-lock')!==(i>=t)))return 0;
            return t;
        }
        let compras=0,ouro=0,pontosUsados=0,t=0;
        const valida=(slot=true)=>{
            if(cancelado()||rt.core.cfg.ligado||rt.core.bloqueado()||combate())throw Error('Preparação interrompida. Confira o histórico.');
            if(inicio!==identidade()||nv!==nivel())throw Error('Herói, mapa ou nível mudou.');
            if(slot&&(!ativo()||tier()!==t||!visivel(q('#rhbOverlay'))||visivel(q('#rhbBuildPerg'))))throw Error('Build ou tier divergente. Parei antes da próxima compra.');
        };
        const aguardar=async(fn,erro,slot=true,n=32)=>{
            for(let i=0;i<n;i++){valida(slot);if(fn())return;await esperar(100);}
            throw Error(erro);
        };
        const rolarAte=async e=>{
            try{
                const w=e.ownerDocument?.defaultView||window,r=e.getBoundingClientRect();
                if(r.top<4||r.left<4||r.bottom>(w.innerHeight||0)-4||r.right>(w.innerWidth||0)-4){
                    e.scrollIntoView({block:'center',inline:'nearest'});
                    await esperar(220);
                }
            }catch(_){}
        };
        const acionar=e=>{
            if(!visivel(e)||e.disabled||e.getAttribute('aria-disabled')==='true')throw Error('Controle indisponível. Verifique o jogo.');
            VTAHK.clique(e);
        };
        const ir=async a=>{
            valida();
            if(visivel(q('#cfmBox')))throw Error('Há uma confirmação pendente.');
            const aba=()=>all('.rhb-aba').find(e=>typeof a==='number'?texto(e)===['','I','II','III'][a]:texto(e).endsWith(a));
            if(!aba()||aba().classList.contains('is-lock'))throw Error('Aba bloqueada ou indisponível · '+a);
            if(!aba().classList.contains('is-on')){
                await rolarAte(aba());
                acionar(aba());await esperar(200);
                await aguardar(()=>aba()?.classList.contains('is-on'),'Não consegui abrir a aba '+a);
            }
        };
        const linha=id=>q('#rhbOverlay [data-rhbid="'+id+'"]');
        function rank(id){
            const m=texto(linha(id)?.querySelector('.rhb-lv,.rmm-lv')).match(/^(\d+)\s*\/\s*[15]$/);
            if(!m)throw Error('Não consegui ler '+farm.itens[id][0]);
            return +m[1];
        }
        const resumo=()=>compras+' compra(s) · '+pontosUsados+' pt · '+ouro.toLocaleString('pt-BR')+' ouro';
        emCurso=true;
        // 3.43.157: enquanto prepara, o painel aberto não pode interceptar nenhum clique físico
        // (abas, botões da árvore e confirmações do jogo).
        let semPainel=null;
        try{
            semPainel=doc.createElement('style');
            semPainel.id='arcBuildSemPainel';
            semPainel.textContent='#vtbox,#vtbox *,#arcbot,#arcbot *{pointer-events:none!important}';
            (doc.head||doc.documentElement).appendChild(semPainel);
        }catch(_){}
        try{
            if(rt.core.cfg.ligado)rt.pausar('Pausado para preparar a Build '+b);
            valida(false);
            notificar(farm.nomes[cl]+' · Nv '+nv+' · abrindo Build '+b);
            if(!visivel(q('#rhbOverlay'))){
                // 3.43.148: painéis da cidade (Clã, loja, estábulo etc.) cobrem o botão Menu e o clique
                // físico acerta o painel em vez de abrir o menu de Habilidades.
                for(let i=0;i<3&&visivel(q('.up-city-close'));i++){
                    acionar(q('.up-city-close'));await esperar(280);valida(false);
                }
                const hab=()=>all('.rtp-hab').find(visivel);
                if(!hab()){
                    const menu=all('button.rtp-menu').find(visivel)||q('button.rtp-menu')||q('.rtp-menu');
                    acionar(menu);
                    await aguardar(()=>!!hab(),'Não encontrei o botão Habilidades no menu.',false,12);
                    await esperar(500); // espera a animação do menu terminar antes do clique físico
                    valida(false);
                }
                acionar(hab());
            }
            await aguardar(()=>visivel(q('#rhbOverlay'))&&visivel(botao()),'Não encontrei Habilidades ou o slot da build.',false);
            if(botao().classList.contains('is-vip'))throw Error('Build 3 requer VIP ativo.');
            if(!ativo()){
                if(botao().classList.contains('is-espera'))throw Error('Troca em recarga. Aguarde '+(texto(botao().querySelector('.rhb-build-cd'))||'o jogo liberar')+' e tente novamente.');
                rt.core.invalidarBuild?.();
                acionar(botao());
                await aguardar(()=>ativo()||visivel(q('#rhbBuildPerg')),'O jogo não autorizou a troca. Confira combate e recarga.',false);
                if(visivel(q('#rhbBuildPerg'))){
                    const z=zero(doc,b);
                    if(!z||texto(z)!=='Começar do zero')throw Error('Pergunta não reconhecida. Não copiei nenhuma build.');
                    acionar(z);
                    await aguardar(()=>ativo()&&!visivel(q('#rhbBuildPerg')),'A build vazia não foi ativada.',false);
                }
                await esperar(350);
            }
            valida(false);
            if(!ativo())throw Error('Build não confirmada.');
            rt.core.invalidarBuild?.();
            if(tipo==='voltar'){notificar('Build 1 ativa. Nenhum ponto gasto.');return;}
            t=tier();
            if(!t||nv>t*100)throw Error('Confira o nível e o tier no jogo.');
            valida();
            const limite=b===2&&soProfissao?Math.min(nv,51):nv;
            const plano=farm.rotaBuild(cl,t,b,tipo).filter(x=>!(b===2&&soProfissao)||x[0]<=51);
            const ids=[...new Set(plano.filter(x=>x[0]<=nv).map(x=>x[1]))];
            const ranks={};
            for(const a of new Set(ids.map(id=>farm.itens[id][1]))){
                await ir(a);valida();
                for(const id of ids.filter(id=>farm.itens[id][1]===a))ranks[id]=rank(id);
            }
            const pendentes=planoPendente(farm,cl,t,limite,tipo,ranks);
            let motivo='';
            for(const [,id,r,c,g] of pendentes){
                valida();
                const [nome,a]=farm.itens[id];
                if(pontos()===null)throw Error('Saldo de pontos ilegível.');
                if(pontos()<c){motivo='Faltam pontos para '+nome+' R'+r;break;}
                await ir(a);valida();
                if(rank(id)!==r-1)throw Error('Rank alterado em '+nome);
                const mais=linha(id).querySelector('.rhb-mais');
                if(!mais||mais.disabled){motivo=nome+' · '+(mais?.title||'indisponível');break;}
                const preco=custoBotao(mais.title),antes=pontos();
                if(!preco||preco.pontos!==c||(typeof a==='string'&&preco.ouro!==g)||antes===null||antes<c)throw Error('Custo ou saldo divergente em '+nome);
                if(visivel(q('#cfmBox')))throw Error('Confirmação externa pendente.');
                notificar('B'+b+' · '+nome+' R'+r+' · '+resumo());
                await rolarAte(mais);
                valida();acionar(mais);
                await esperar(160);valida();
                // 3.38.0: a confirmação (ouro ou rank máximo) pode aparecer depois de 160 ms; espera até 1,2 s por ela.
                for(let i=0;i<8&&!visivel(q('#cfmBox'))&&!(pontos()===antes-c&&rank(id)===r);i++){await esperar(130);valida();}
                if(visivel(q('#cfmBox'))){
                    const sim=confirma(q('#cfmBox'),nome,r,c,typeof a==='string');
                    if(!sim||rank(id)!==r-1||pontos()!==antes)throw Error('Verifique a confirmação no jogo. Não aceitei uma janela inesperada.');
                    acionar(sim);await esperar(170);
                }
                await aguardar(()=>!visivel(q('#cfmBox'))&&pontos()===antes-c&&rank(id)===r,'Não confirmei a compra de '+nome+'. Confira o jogo antes de repetir.');
                compras++;pontosUsados+=c;ouro+=preco.ouro;
                rt.log('Build '+b+' · '+nome+' R'+r+' · '+c+' pt · '+preco.ouro+' ouro');
            }
            const seguinte=plano.find(x=>x[0]>nv);
            notificar('Build '+b+' ativa · '+resumo()+' · '+(motivo||('Plano em dia'+(seguinte?' · próxima no Nv '+seguinte[0]:''))));
        }catch(e){throw Error(e.message+' · '+resumo());}
        finally{
            try{ semPainel?.remove(); }catch(_){}
            emCurso=false;
        }
    }
    return {aplicar,zero,confirma,custoBotao,planoPendente};
});
