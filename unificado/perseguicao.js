(function(factory){
    const api=factory();
    if(typeof module==='object' && module.exports)module.exports=api;
    else setTimeout(()=>api.iniciar(document,globalThis.ARCCompletoRuntime,
        typeof unsafeWindow!=='undefined'?unsafeWindow:window),0);
})(function(){
    'use strict';
    const MODOS=['globais','mapa','upar','chefesXP','chefesMineracao','chefesPesca'];
    const ponto=p=>p && Number.isFinite(p.x) && Number.isFinite(p.y);
    // 3.44.0: Automatico liga/desliga pela tecla fisica (F via AHK), nao por VT_MP.auto() direto.
    const autoJogo=(V,ligar)=>{
        if(typeof globalThis.VTAHK?.auto==='function'){globalThis.VTAHK.auto(V,!!ligar);return;}
        try{V.auto(!!ligar);}catch(_){}
    };
    function lerContexto(doc,jogo){
        const mini=doc.querySelector('.rmp-mini');
        if(!/(?:\bArena\b|(?:Chefe|Boss)\s*[·—])/i.test(mini?.innerText || mini?.textContent || ''))return null;
        const janelas=[];
        try{janelas.push(jogo.ARC_VTCACA?.palcoWin?.());}catch{}
        for(const f of doc.querySelectorAll('iframe')){
            try{if(f.getClientRects().length)janelas.push(f.contentWindow);}catch{}
        }
        let vazio=null;
        for(const win of new Set(janelas.filter(Boolean))){
            try{
                if(win.frameElement && !win.frameElement.getClientRects().length)continue;
                const C=win.VT_CHEFE,V=win.VT_MP;
                if(!C || !V?.vaiPara || !V.auto)continue;
                const chefe=C.mpChefe?.() || C.chefe?.() || C.estado?.(),heroi=C.heroi?.();
                const k=Number(win.VT_MAPA?.ks) || 1.3;
                if(!ponto(heroi) || !Number.isFinite(k) || !(k>0))continue;
                const leitura={win,V,chefe,heroi,k};
                if(chefe)return leitura;
                vazio ||= leitura;
            }catch{}
        }
        return vazio;
    }
    function criar(runtime,{ler,agora=Date.now,bloqueado=()=>false}){
        let dono=null,retentarEm=0,erroEm=-Infinity,autoPendente=null,foraAte=0;
        // pendente: a perseguição desligou o automático e foi interrompida (captcha, janela, morte, erro)
        // com o bot ainda ligado. O automático volta assim que der, mesmo com o herói já perto do chefe.
        function liberar(atual,retomar,pendente=false){
            const anterior=dono;dono=null;
            // Um iframe anterior pode continuar em memória depois de sair da arena.
            if(anterior && atual?.win===anterior.win && atual.V===anterior.V){
                autoJogo(anterior.V, !!retomar);
                if(!retomar && pendente)autoPendente={win:anterior.win,V:anterior.V};
            }
        }
        function tick(){
            const cfg=runtime.core?.cfg;
            const modo=MODOS.includes(runtime.atividadeAtual());
            const ligado=!!cfg?.ligado && modo;
            if(!dono && (!ligado || !cfg.perseguirChefes))return;
            let c;
            // 3.38.0: fora da arena, lê a página a cada 500 ms em vez de 100 ms (o minimapa força recálculo de layout).
            if(!dono && !autoPendente && agora()<foraAte)return;
            try{
                c=ler();
                foraAte=c ? 0 : agora()+500;
                const suspenso=!runtime.canAct(MODOS) || bloqueado();
                const vivo=ponto(c?.heroi) && !c.heroi.stats?.dead && c.heroi.stats?.hp>0;
                const hp=c?.chefe?.stats?.hp ?? c?.chefe?.hp;
                const alvo=ponto(c?.chefe) && !c.chefe.stats?.dead && hp>0;
                const ativo=ligado && cfg.perseguirChefes;
                if(autoPendente && (!ligado || autoPendente.win!==c?.win || autoPendente.V!==c?.V))autoPendente=null;
                if(autoPendente && !suspenso && vivo){autoJogo(autoPendente.V, true);autoPendente=null;}
                if(!ativo || suspenso || !vivo || !alvo){
                    liberar(c,ligado && !suspenso && vivo,ativo);retentarEm=0;return;
                }
                if(dono && (dono.win!==c.win || dono.V!==c.V)){dono=null;retentarEm=0;}
                const t=agora();
                if(t<retentarEm)return;
                const dx=c.heroi.x-c.chefe.x,dy=c.heroi.y-c.chefe.y,dist=Math.hypot(dx,dy);
                if(dono && dist<=65){liberar(c,true);return;}
                if(!dono && dist<=90)return;
                if(c.heroi.busy>0 || c.heroi.knock || c.heroi.lunge)return;
                if(!dono)dono={win:c.win,V:c.V,x:c.heroi.x,y:c.heroi.y,progresso:t,enviado:-Infinity};
                if(Math.hypot(c.heroi.x-dono.x,c.heroi.y-dono.y)>=6){
                    dono.x=c.heroi.x;dono.y=c.heroi.y;dono.progresso=t;
                }
                if(t-dono.progresso>=5000){
                    liberar(c,true);retentarEm=t+5000;
                    runtime.log('Perseguir chefe · sem avanço; retomando o combate e aguardando para tentar outra aproximação.');return;
                }
                if(t-dono.enviado<500)return;
                const x=(c.chefe.x+dx/dist*55)*c.k,y=(c.chefe.y+dy/dist*55)*c.k;
                // 3.44.0: deslocamento por clique fisico no chao (ponte AHK), nao por VT_MP.vaiPara() direto.
                let ok=false;
                if(typeof globalThis.VTAHK?.cliqueMundo==='function')ok=globalThis.VTAHK.cliqueMundo(c.win,x,y)!==false;
                else { try{ok=c.V.vaiPara(x,y)!==false;}catch(_){ok=false;} }
                if(!ok){
                    liberar(c,true);retentarEm=t+5000;return;
                }
                dono.enviado=t;
            }catch(e){
                try{liberar(c,false,!!(runtime.core?.cfg?.ligado && runtime.core.cfg.perseguirChefes));}catch{}
                const t=agora();retentarEm=t+5000;
                if(t-erroEm>=30000){erroEm=t;runtime.log('Perseguir chefe · falha de leitura: '+e.message);}
            }
        }
        return {tick,aproximando:()=>!!dono};
    }
    function iniciar(doc,runtime,jogo){
        if(!runtime?.core || runtime.perseguicaoChefes)return;
        const vis=e=>e && e.getClientRects().length;
        const motor=criar(runtime,{ler:()=>lerContexto(doc,jogo),bloqueado:()=>
            ['.wbr-in','#wbrRound','.wb-abox','.amf-box','#cfmBox','#vtMorte']
                .some(s=>vis(doc.querySelector(s)))});
        runtime.perseguicaoChefes=motor;setInterval(motor.tick,100);
    }
    return {criar,lerContexto,iniciar,MODOS};
});
