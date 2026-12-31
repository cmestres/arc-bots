(function (factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else globalThis.ARCCompletoModos = api;
})(function () {
    'use strict';
    function textoEntradaBaixaVida(entrada) {
        if (!entrada) return 'Nenhuma entrada em T3/Evento registrada.';
        const hp = Number.isFinite(entrada.hp) ? ' · HP ' + entrada.hp + '%' : '';
        const hora = (t) => new Date(t).toLocaleTimeString('pt-BR');
        if (entrada.estado === 'confirmada') return 'Entrada confirmada na arena: ' + entrada.nome + hp + ' · ' + hora(entrada.confirmadaEm) + '.';
        if (entrada.estado === 'nao_confirmada') return 'Entrada não confirmada em 30 s: ' + entrada.nome + hp + ' · clique às ' + hora(entrada.solicitadaEm) + '.';
        return 'Entrada solicitada; aguardando arena: ' + entrada.nome + hp + ' · ' + hora(entrada.solicitadaEm) + '.';
    }
    function montarBuilds(doc,bot,abas,corpo,runtime){
        const aba=doc.createElement('button');
        aba.className='aba';aba.dataset.p='builds';aba.textContent='Builds';abas.appendChild(aba);
        const pag=doc.createElement('div');
        pag.className='pag';pag.id='arc-builds';pag.dataset.p='builds';
        pag.innerHTML=`<div class="sec">Como o bot usa as builds (leia primeiro)</div>
          <p>O bot <b>não reseta nenhuma árvore</b>. Se quiser apagar pontos que já estão numa build, faça isso manualmente no jogo (Habilidades → redefinir/reverter). O bot só faz duas coisas:</p>
          <p>1. <b>Compra os próximos ranks do preset</b> com os pontos livres (e o ouro das maestrias), sem mexer nos pontos que já existem.<br>
             2. <b>Organiza a barra de skills</b> na ordem calculada de maior DPS: buff primeiro; Farm prioriza área; World Boss e DG priorizam alvo único; PvP prioriza controle.</p>
          <p><b>Build 1 · Farm / Upar / Chefes:</b> Mestre do Up + Arcanista. É a build de upar. No jogo, o preset Farm também distribui atributos (INT até 3,00× de conjuração ou 95, depois VIT).<br>
             <b>Build 2 · DG + Pescaria (foco em ouro):</b> no Pescador o ouro vem do Mestre das Águas (tesouro). O preset compra só o necessário: Paciência 5 + Pesca Farta 2 + Linha Forte 5 (20 pts) e Mestre das Águas (5 pts) = 25 pts no Pescador; depois Delver e Arcanista. A partir do T2 o <b>Joalheiro vem primeiro</b>, com a árvore completa (50 pts), depois Pescador, depois Delver e Arcanista; no T1 não compra Joalheiro.<br>
             <b>Build 3 · PvP (requer VIP):</b> Gladiador + Arcanista.</p>
          <div class="sec">1 · Escolher build e preset</div>
          <label class="lin">Build do jogo <select id="ab-alvo-build" style="max-width:65%"><option value="1">Build 1 · Farm / Upar / Chefes</option><option value="2">Build 2 · DG + Pescaria (ouro)</option><option value="3">Build 3 · PvP (VIP)</option></select></label>
          <label class="lin">Preset de pontos <select id="ab-alvo-preset" style="max-width:65%"></select></label>
          <p id="ab-alvo-descricao"></p>
          <label><input type="checkbox" id="ab-salvar-modo" checked> Salvar também no modo atual (o bot distribui sozinho quando jogar nele)</label>
          <label id="ab-soProf-linha"><input type="checkbox" id="ab-soProf"> Build 2 no T1: comprar só a profissão (Pescador) e poupar ouro</label>
          <div style="display:grid;gap:5px;margin-top:6px">
            <button id="ab-aplicar" class="bt" style="border-color:#dfb066">Usar esta build agora: distribuir pontos + ajustar barra</button>
            <button id="ab-parar" class="bt sec" disabled>Interromper</button>
          </div>
          <p id="ab-status" role="status">Escolha a build e o preset e clique no botão acima. O bot pausa antes de mexer, troca para a build escolhida, compra só os pontos pendentes do preset e ajusta a barra. Não reseta pontos existentes e não gasta Pedra.</p>
          <div class="sec">2 · Conferir o plano antes de gastar (só leitura)</div>
          <label class="lin">Classe<select id="ab-classe"></select></label>
          <label class="lin">Tier de consulta<select id="ab-tier"><option value="1">I</option><option value="2">II</option><option value="3">III</option><option value="4">IV</option></select></label>
          <label class="lin">Nível<input id="ab-nv" type="number" min="1" max="600" style="width:76px"></label>
          <label class="lin">Plano<select id="ab-tipo"><option value="farm">Build 1 · Farm</option><option value="boss">Build 1 · World Boss</option><option value="dg">Build 2 · DG + Pescaria (Joalheiro)</option><option value="pesca">Build 2 · DG + Pescaria (Pescador)</option><option value="pvp">Build 3 · PvP (VIP)</option></select></label>
          <p id="ab-impacto"></p><div id="ab-resumo" style="padding:10px;border:1px solid #6696aa55;border-radius:10px;white-space:pre-line;line-height:1.6"></div>
          <div class="sec">3 · Barra de skills (ordem de maior DPS)</div>
          <p>Ordem de uso calculada para o objetivo: o bot começa pela primeira da barra. Use os controles abaixo para conferir ou mandar o bot ajustar a barra na hora.</p>
          <p id="ab-barra"></p>
          <label class="lin">Objetivo da barra<select id="ab-barra-tipo"><option value="auto">Automático (pela build/modo)</option><option value="farm">Farm (área primeiro)</option><option value="boss">World Boss (alvo único)</option><option value="dg">DG (alvo único, 2 de área)</option><option value="pvp">PvP</option></select></label>
          <label><input type="checkbox" id="ab-barra-auto"> Ajustar a barra automaticamente pelo bot</label>
          <label><input type="checkbox" id="ab-barra-ligar"> Conferir ao ligar o bot (uma vez por ativação)</label>
          <button id="ab-barra-conferir" class="bt" style="border-color:#dfb066">Conferir / ajustar barra agora</button>
          <p id="ab-barra-res" style="white-space:pre-line"></p>
          <details><summary>Ver compras por nível (plano completo)</summary><div style="max-height:205px;overflow:auto;white-space:pre-line" id="ab-rota"></div></details>
          <p>A consulta não altera o personagem. A Forja e o reset de pontos continuam manuais.</p><p id="ab-config"></p>`;
        corpo.appendChild(pag);
        const api=globalThis.ARCCompletoFarm;
        if(!api)return;
        const el=id=>pag.querySelector('#ab-'+id);
        // 3.43.83: "Builds" simplificado. Um lugar só para escolher a build e o preset; o bot
        // distribui apenas os pontos pendentes e organiza a barra, sem resetar nenhuma árvore.
        const PRESETS={
            1:{
                farm:{tipo:'farm',objetivo:'farm',rotulo:'Farm / Upar · habilidades e maestrias (INT → VIT no farm)',desc:'Plano da Build 1: Mestre do Up e Arcanista. No jogo, o preset Farm também distribui atributos (INT até 3,00× ou 95, depois VIT). Barra: buff primeiro, depois área e alvo único por dano.'},
                boss:{tipo:'farm',objetivo:'boss',rotulo:'World Boss / Chefes · mesmas compras do Farm, barra de alvo único',desc:'Compra os mesmos ranks do Farm, mas a barra fica sem prioridade de área: skills de alvo único em ordem de dano para chefes.'},
                skills:{tipo:'farm',objetivo:'farm',rotulo:'Só habilidades e maestrias (não mexe em atributos)',desc:'Compra habilidades e maestrias do plano Farm sem alterar atributos. A barra segue a ordem de farm.'},
            },
            2:{
                pesca:{tipo:'pesca',objetivo:'dg',rotulo:'DG + Pescaria (foco em ouro) · Pescador mínimo para o Mestre das Águas',desc:'Plano da Build 2: o ouro da pesca vem só do Mestre das Águas (6% por pescaria de 100 + 15×nível; peixe/Siri/Camarão são troféus). Pescador: Paciência 5 (mais lançamentos/hora) + Linha Forte 5 + Pesca Farta 2 (20 pts exigidos pelo jogo) + Mestre das Águas (5 pts) = 25 pts. Do T2 em diante o Joalheiro vem primeiro, com a árvore completa (50 pts); depois Pescador, depois Delver e Arcanista. No T1 não compra Joalheiro. Barra com no máximo 2 skills de área e o resto alvo único para o chefe da DG.'},
            },
            3:{
                pvp:{tipo:'pvp',objetivo:'pvp',rotulo:'PvP (VIP) · Gladiador + Arcanista',desc:'Plano da Build 3: Gladiador e Arcanista; barra com controle/PvP primeiro, depois dano. Requer VIP ativo.'},
            },
        };
        let cancelar=false,ocupado=false;
        const preencherPresets=()=>{
            const b=el('alvo-build').value||'1',sel=el('alvo-preset'),atual=sel.value;
            const lista=PRESETS[b]||{};
            sel.innerHTML='';
            for(const [k,p] of Object.entries(lista)){
                const o=doc.createElement('option');o.value=k;o.textContent=p.rotulo;sel.appendChild(o);
            }
            sel.value=lista[atual]?atual:(Object.keys(lista)[0]||'');
            el('soProf-linha').hidden=b!=='2';
            el('alvo-descricao').textContent=lista[sel.value]?.desc||'';
        };
        const salvarNoModo=(b,preset)=>{
            const cfg=runtime.config;
            const modo=cfg.modo;
            const map={farm:'farm',boss:'farm',skills:'skills',pesca:'joias',pvp:'pvp'}[preset]||'manual';
            const usaPreset=['upar','chefesXP'].includes(modo);
            const builds={...cfg.builds,[modo]:b};
            if(modo==='chefesXP')builds.upar=b;
            // 3.43.86: o preset global de pontos só vale para Upar/Chefes + Upar. Salvar a build
            // a partir de Pescaria/Dungeon não pode trocar o preset do Upar (ex.: Farm → DG).
            const patch={builds}; if(usaPreset)patch.presetFarm=map;
            runtime.salvar?.(patch);
            cfg.builds=builds; if(usaPreset)cfg.presetFarm=map;
            return {modo,map:usaPreset?map:cfg.presetFarm,usaPreset};
        };
        // Mantém a prévia (seção 2) no mesmo plano da build/preset escolhidos acima.
        const sincronizarPreview=()=>{
            const b=el('alvo-build').value,key=el('alvo-preset').value;
            el('tipo').value=b==='2'?'pesca':b==='3'?'pvp':key==='boss'?'boss':'farm';
            el('classe').value=classeDoJogo();
        };
        el('alvo-build').addEventListener('change',()=>{preencherPresets();sincronizarPreview();mostrar();});
        el('alvo-preset').addEventListener('change',()=>{preencherPresets();sincronizarPreview();mostrar();});
        el('parar').addEventListener('click',()=>{cancelar=true;});
        el('aplicar').addEventListener('click',async()=>{
            if(ocupado)return;
            ocupado=true;cancelar=false;
            const bloquear=v=>{el('aplicar').disabled=v;el('parar').disabled=!v;};
            const notificar=s=>{el('status').textContent=s;};
            bloquear(true);
            try{
                const b=+el('alvo-build').value,key=el('alvo-preset').value,P=PRESETS[b]?.[key];
                if(!P)throw Error('Escolha uma build e um preset.');
                if(el('salvar-modo')?.checked){
                    const {modo,usaPreset}=salvarNoModo(b,key);
                    notificar('Salvo no modo '+(runtime.MODOS[modo]||modo)+' · Build '+b+(usaPreset?' · preset '+P.rotulo:'')+'. Preparando...');
                }
                await globalThis.ARCPrepararBuild.aplicar({doc,rt:runtime,farm:api,tipo:P.tipo,soProfissao:el('soProf').checked,notificar,cancelado:()=>cancelar});
                // Depois de comprar, reorganiza a barra na ordem do preset (maior DPS).
                let barra='';
                try{
                    const jogo=typeof unsafeWindow!=='undefined'?unsafeWindow:globalThis;
                    const AC=jogo.ArcChar||globalThis.ArcChar;
                    const cl=classeDoJogo();
                    const nv=+(AC?.get?.()?.level||runtime.motores.mapa?.nivel?.()||+el('nv').value||1);
                    const t=+(AC?.heroTier?.()||Math.min(4,Math.ceil(nv/100)));
                    // 3.44.3: o objetivo do preset vale so para este ajuste; nao sobrescreve a
                    // preferencia global "Objetivo da barra" (que fica Auto para seguir o modo ativo).
                    const r=await api.conferirBarra?.({cl,t,nv,tipo:P.objetivo,auto:true,rt:runtime,log:m=>runtime.log?.('Barra · '+m)});
                    if(r?.texto)barra=' · '+r.texto;
                }catch(e){barra=' · barra: '+e.message;}
                notificar(el('status').textContent+barra);
            }catch(e){notificar(e.message);}
            finally{ocupado=false;bloquear(false);try{mostrar();}catch(_){}runtime.log('Builds · '+el('status').textContent);}
        });
        for(const [id,n] of Object.entries(api.nomes)){
            const opt=doc.createElement('option');opt.value=id;opt.textContent=n;el('classe').appendChild(opt);
        }
        const LIMITES=[0,100,200,400,600];
        // 3.43.84: o iframe do campo pode trazer "classe=mago" (apelido do jogo), não "magico".
        // Antes o seletor caía em Sacerdotisa e o plano/preset ficava errado para o Mágico.
        const apelidoClasse=c=>({mago:'magico',ceifador:'heroifoice'}[c]||c);
        const classeDoJogo=()=>{
            try{
                const jogo=typeof unsafeWindow!=='undefined'?unsafeWindow:globalThis;
                const k=apelidoClasse(jogo.ArcChar?.activeKey?.()||'');
                if(Object.hasOwn(api.nomes,k))return k;
            }catch(_){}
            const src=apelidoClasse(doc.querySelector('#vtCampo')?.getAttribute('src')?.match(/[?&]classe=([a-z]+)/)?.[1]||'');
            return Object.hasOwn(api.nomes,src)?src:Object.keys(api.nomes)[0];
        };
        el('classe').value=classeDoJogo();
        const nivelAtual=Math.max(1,+(runtime.motores.mapa?.nivel?.()||1));
        const tierDeNv=n=>n<=100?1:n<=200?2:n<=400?3:4;
        el('tier').value=String(tierDeNv(nivelAtual));
        el('nv').value=String(Math.min(nivelAtual,LIMITES[tierDeNv(nivelAtual)]));
        el('tipo').value='farm';
        function salvarBarraPrefs(){
            return api.salvarPrefsBarra?.({objetivo:el('barra-tipo').value,auto:el('barra-auto').checked,ligar:el('barra-ligar').checked})||{};
        }
        function mostrar(){
            if(!el('alvo-build').value)el('alvo-build').value='1';
            preencherPresets();
            const cl=el('classe').value,t=+el('tier').value,tipo=el('tipo').value;
            const max=LIMITES[t]||600;
            const nv=Math.min(max,Math.max(1,Math.floor(+el('nv').value)||1));
            el('nv').max=max;el('nv').value=nv;
            const {b,rota,ate,resumo,barra,ouro}=api.resumoBuild(cl,t,nv,tipo);
            const proxima=rota[ate.length],saldo=nv-1-Object.values(resumo).reduce((a,x)=>a+x,0);
            const linha=([lv,id,r,c,g])=>'Nv '+lv+' · '+api.itens[id][0]+' R'+r+' · '+c+' pt'+(g?' · '+g+' ouro':'');
            el('impacto').textContent={
                farm:'Mestre do Up e Arcanista. Garanta Ritmo 5 antes dos outros ranks. Barra: buff primeiro, depois área e alvo único por DPS.',
                boss:'Mesmas compras do farm. Barra por dano teórico por segundo em um alvo único, supondo todos os acertos.',
                dg:'Build 2 para DG/Pescaria focada em ouro: no T2 em diante sobe Joalheiro primeiro (árvore completa), depois Pescador, depois Delver e Arcanista. Barra com no máximo 2 habilidades de área e o restante alvo único para o chefe.',
                pesca:'Build 2 para DG/Pescaria focada em ouro: no T2 em diante sobe Joalheiro primeiro (árvore completa), depois Pescador, depois Delver e Arcanista.',
                pvp:'Gladiador e Arcanista. Priorize controle, defesa e dano concentrado. Barra PvP primeiro, depois dano. Requer Build 3 VIP liberada.'
            }[tipo];
            el('resumo').textContent='Build '+b+' · '+(nv-1-saldo)+' / '+(nv-1)+' pontos · '+saldo+' em reserva\n'+
                Object.entries(resumo).map(([k,v])=>k+' '+v).join(' · ')+'\nOuro de maestrias · '+ouro.toLocaleString('pt-BR')+
                '\nPróxima · '+(proxima?linha(proxima):'Fim do plano');
            el('barra').textContent=barra.length?barra.map((n,i)=>(i+1)+'º '+n).join(' · '):'Aguardando a primeira técnica.';
            el('rota').textContent=rota.map(linha).join('\n');
            const rc=runtime.config,cfg=rc.builds;
            const modo=rc.modo;
            const nomePreset=rc.presetFarm==='farm'?'Farm (INT → VIT + habilidades)':rc.presetFarm==='skills'?'Só habilidades e maestrias':rc.presetFarm==='joias'?'DG + Pescaria (ouro)':rc.presetFarm==='pvp'?'PvP (VIP)':'Manual (não gasta pontos)';
            el('config').textContent='Salvo agora · modo '+(runtime.MODOS[modo]||modo)+' usa Build '+(cfg[modo]||1)+' · preset automático: '+nomePreset+
                ' · Upar B'+cfg.upar+' · Chefes globais B'+cfg.globais+' · Dungeon B'+cfg.dungeon;
        }
        const prefsBarra=api.lerPrefsBarra?.()||{objetivo:'auto',auto:true,ligar:true};
        if(el('barra-tipo'))el('barra-tipo').value=prefsBarra.objetivo||'auto';
        if(el('barra-auto'))el('barra-auto').checked=prefsBarra.auto!==false;
        if(el('barra-ligar'))el('barra-ligar').checked=prefsBarra.ligar!==false;
        for(const id of ['barra-tipo','barra-auto','barra-ligar']){const e=el(id);if(e)e.addEventListener('change',()=>{salvarBarraPrefs();mostrar();});}
        if(el('barra-conferir'))el('barra-conferir').onclick=async()=>{
            try{
                const cl=el('classe').value,t=+el('tier').value,nv=Math.min(LIMITES[t]||600,Math.max(1,Math.floor(+el('nv').value)||1));
                const objetivo=el('barra-tipo')?.value||'auto';
                salvarBarraPrefs();
                el('barra-res').textContent='Conferindo a barra de skills...';
                // 3.43.144: o botão "Conferir / ajustar barra agora" sempre ajusta (mesmo com a
                // caixa "Ajustar automaticamente pelo bot" desmarcada, que vale para o ligar).
                const r=await api.conferirBarra?.({cl,t,nv,tipo:objetivo==='auto'?undefined:objetivo,auto:true,rt:runtime,log:m=>runtime.log?.('Barra · '+m)});
                el('barra-res').textContent=r?.texto||'Não foi possível conferir a barra (abrar o jogo com o herói ativo).';
                mostrar();
            }catch(e){el('barra-res').textContent='Erro: '+e.message;}
        };
        pag.addEventListener('change',mostrar);pag.addEventListener('keydown',e=>e.stopPropagation());mostrar();
    }

    function montar(doc, runtime) {
        if (!runtime?.core || doc.querySelector('#arc-modos')) return;
        const bot = doc.querySelector('#arcbot'), abas = bot.querySelector('.abas'), corpo = bot.querySelector('.corpo');
        const aba = doc.createElement('button'); aba.className = 'aba'; aba.dataset.p = 'modos'; aba.textContent = 'Modo'; abas.prepend(aba);
        abas.style.flexWrap = 'wrap';
        abas.querySelectorAll('.aba').forEach(el => { el.style.flexBasis = '64px'; });
        // As abas são tratadas pelo listener delegado do painel principal.
        const pagina = doc.createElement('div'); pagina.id = 'arc-modos'; pagina.className = 'pag'; pagina.dataset.p = 'modos';
        pagina.innerHTML = `<div class="sec">O que o bot vai fazer?</div>
          <label class="lin">Função <select id="arc-modo-escolha"></select></label>
          <p id="arc-modo-descricao"></p>
          <label class="lin" id="arc-min-srv-op"><span>Trocar servidor após varrer a região (solo)</span><input type="checkbox" id="arc-min-srv"></label>
          <label class="lin" id="arc-min-srv-dif-op"><span>Entrar em servidor diferente por personagem (evita disputa entre VMs)</span><input type="checkbox" id="arc-min-srv-dif"></label>
          <label class="lin" id="arc-reparo-op"><span>Consertar picareta quebrada com Osric (sem limite de ouro)</span><input type="checkbox" id="arc-reparo"></label>
          <label class="lin" id="arc-min-op"><span>Comprar a primeira picareta de ferro (5.000 de ouro)</span><input type="checkbox" id="arc-min-ferro"></label>
          <div id="arc-min-nivel-op">
            <label class="lin">Minério · nível máximo <select id="arc-min-nivel"></select></label>
            <p>Automático acompanha o nível da profissão. Um limite fixo seleciona jazidas até esse nível, respeitando o nível real de mineração.</p>
          </div>
          <div id="arc-farm-op">
            <label class="lin"><span>Evoluir de Tier automaticamente (Nv 100/200/400/600)</span><input type="checkbox" id="arc-up-evoluirTier"></label>
            <p>Ligado: ao chegar ao nível máximo do Tier, o bot abre Menu → Evolução e confirma sozinho (o herói recomeça no Nv 1 do próximo Tier). Desligado: o bot não evolui; você escolhe quando evoluir.</p>
            <label class="lin">Preset de pontos automáticos<select id="arc-farm-plano" style="max-width:70%"></select></label>
            <p id="arc-farm-aviso"></p>
            <div id="arc-chefesxp-baixa-vida-op">
              <label class="lin"><span>Entrar em T3/Evento com HP < 80% (mesmo sem favorito)</span><input type="checkbox" id="arc-chefesxp-baixa-vida"></label>
              <p id="arc-chefesxp-baixa-vida-resultado"></p>
            </div>
            <div id="arc-chefesxp-janela-op">
              <div class="sec">Agenda dos chefes (Brasília)</div>
              <label class="lin"><span>Agenda dinâmica de chefes (sortear blocos de tempo)</span><input type="checkbox" id="arc-chefesxp-dinamico"></label>
              <p>Ligada: o bot sorteia os blocos de chefe do dia e ignora as faixas manuais abaixo (elas ficam cinza). Fora dos blocos, só farma.</p>
              <label class="lin">Tempo total por dia nos chefes (horas) <input type="number" id="arc-chefesxp-dinamico-horas" min="1" max="15" step="0.5" style="width:70px"></label>
              <p>Blocos de 1h a 3h (múltiplos de 30 min), sempre separados por pausas de 30 min a 3h. Pode usar meias horas (ex.: 10 ou 10.5); máximo 15h.</p>
              <label class="lin"><span>Não realizar pela madrugada (100% entre 05:00 e 00:00)</span><input type="checkbox" id="arc-chefesxp-dinamico-sem-madrugada"></label>
              <label class="lin"><span>Sortear aleatoriamente durante todo o dia</span><input type="checkbox" id="arc-chefesxp-dinamico-aleatorio"></label>
              <p id="arc-chefesxp-dinamico-regra"></p>
              <p id="arc-chefesxp-dinamico-resumo" style="margin:6px 0;padding:7px 9px;border:1px solid #c9a55c;border-radius:6px;background:rgba(201,165,92,.12);line-height:1.5;white-space:pre-line;user-select:text"></p>
              <label class="lin"><span>Fora do horário dos chefes, minerar pepitas se o limite diário ainda não foi atingido</span><input type="checkbox" id="arc-chefesxp-pepita-fora"></label>
              <p>Se marcado, quando a agenda (inclusive a aleatória) estiver fora da janela, o bot troca para Minerar pepitas até completar as 10 do dia ou até abrir a próxima janela de chefes; depois volta para Chefes + Upar.</p>
              <div id="arc-chefesxp-manual">
                <div class="sec">Horário dos chefes (manual)</div>
                <p>Faixas gerais: usadas quando a agenda dinâmica está desligada e não há horário por nome de chefe abaixo. Nelas o bot procura os favoritos; fora delas, só farm, sem abrir a lista. Pode haver várias faixas por dia; todas vazias = chefes o dia todo. Aceita virar a meia-noite (22:00 às 02:00). Digite no formato HH:MM — “2” vira 02:00 e “5:30” vira 05:30.</p>
                <div id="arc-chefesxp-faixas"></div>
                <button class="bt sec" id="arc-chefesxp-add-faixa" type="button">Adicionar faixa</button>
                <div class="sec">Horário por nome do chefe</div>
                <p>Se houver qualquer chefe aqui, <b>só os assinalados</b> são procurados, cada um dentro das suas faixas: na faixa de um chefe, o bot entra só nos chefes assinalados que estiverem na hora; fora de todas as faixas, só farma sem abrir a lista (as faixas gerais acima não são usadas). Chefes favoritos não listados ficam de fora. Para mais de uma faixa do mesmo chefe, adicione uma linha para cada uma.</p>
                <div id="arc-chefesxp-boss-lista"></div>
                <button class="bt sec" id="arc-chefesxp-add-boss" type="button">Adicionar horário por chefe</button>
                <datalist id="arc-chefesxp-boss-nomes"></datalist>
              </div>
              <input type="hidden" id="arc-chefesxp-faixas-json" value="[]">
              <input type="hidden" id="arc-chefesxp-boss-json" value="[]">
            </div>
          </div>
          <div id="arc-campo-op">
            <label class="lin">Mapa de caça <select id="arc-campo-modo"></select></label>
            <label class="lin" id="arc-campo-fixo-linha">Mapa fixo <select id="arc-campo-fixo" style="max-width:210px"></select></label>
            <p id="arc-campo-aviso"></p>
            <details><summary>Grupo e combate em campo</summary>
            <label class="lin"><span>Gerenciar grupo no campo</span><input type="checkbox" id="arc-up-grupo"></label>
            <label class="lin"><span>Grupo Fixo (mesma party e servidor, sem expulsar a lista)</span><input type="checkbox" id="arc-up-ptFixa"></label>
            <label class="lin" id="arc-up-ptFixaNomes-linha"><span>Jogadores do Grupo Fixo</span><input type="text" id="arc-up-ptFixaNomes" placeholder="Caio, VIRUS, 3nvull, Unm4ker" maxlength="240" style="max-width:220px"></label>
            <label class="lin"><span>Convidar jogadores do campo se estiver solo</span><input type="checkbox" id="arc-up-criarGrupo"></label>
            <label class="lin" id="arc-up-trocarServidor-linha"><span>Comparar servidores e trocar se compensar</span><input type="checkbox" id="arc-up-trocarServidor"></label>
            <label class="lin"><span>Modo Combate automático no Nv 50+ (risco de PvP)</span><input type="checkbox" id="arc-up-combateCampo"></label>
            <p><b>Grupo Fixo:</b> inclua os nomes separados por vírgula. Com a opção marcada, o bot fica sempre nessa party e nunca troca de servidor nem expulsa integrantes da lista. Todos farmam no mesmo mapa até o integrante mais fraco da lista ter nível para o próximo mapa; se ele ganhar o nível mas não migrar em 15 min, todos ficam no mapa inferior (mapa comum pelo menor nível). O líder (sempre um nome da lista) anuncia o mapa atual a cada 10–25 min, convida jogadores do mesmo mapa e remove terceiros offline ou em outro servidor após 15 min. Sem Grupo Fixo, procura o grupo com mais jogadores (mesmo em outro servidor), prioriza o mapa com mais integrantes do grupo e revisa a cada 20 min.</p>
            <p>Duas quedas em 5 min suspendem o Combate por 30 min. Desmarcar a automação deixa o controle do PvP com você.</p>
            </details>
          </div>
          <div id="arc-modo-dungeon">
            <label class="lin">Dungeon <select id="arc-modo-dg"></select></label>
            <label><input type="checkbox" id="arc-modo-reliquia"> Parar com os materiais da relíquia</label>
            <div id="arc-dg-modelos">
              <label><input type="checkbox" id="arc-dg-usar"> Seguir a rota gravada quando houver</label>
              <p id="arc-dg-modelo"></p>
              <div style="display:flex;gap:4px;flex-wrap:wrap">
                <button class="bt" id="arc-dg-exportar">Exportar modelo</button>
                <button class="bt" id="arc-dg-importar">Importar modelo</button>
                <button class="bt" id="arc-dg-apagar">Apagar e remapear</button>
              </div>
              <input type="file" id="arc-dg-arquivo" accept=".json,application/json" hidden>
              <div class="sec">Como mapear</div>
              <p>1. Fora da Dungeon, clique em Mapear esta Dungeon. O jogo recarrega com o painel de gravação.<br>
                 2. Entre na Dungeon. A gravação começa sozinha (● Gravando). Faça a partida inteira, até os 100% e o baú.<br>
                 3. Saia da Dungeon e clique em Salvar como modelo da Dungeon, depois em Voltar ao bot.<br>
                 Grave uma partida só. Entrar de novo junta as duas rotas; use Nova gravação para recomeçar.</p>
              <div class="sec">Ajuda ao mapear (gravação manual)</div>
              <label><input type="checkbox" id="arc-aj-pocoes"> Poções (sobrevivência)</label>
              <label><input type="checkbox" id="arc-aj-skills"> Skills e buffs com inimigo perto</label>
              <label><input type="checkbox" id="arc-aj-auto"> Automático do jogo nas lutas</label>
              <p>Valem enquanto você grava a partida em Mapear esta Dungeon. Usam os limites e teclas de Ajustes.</p>
            </div>
          </div>
          <div id="arc-modo-dggrupo" hidden>
            <div class="sec">DG em Grupo · As Seis Prisões</div>
            <label class="lin" id="arc-dgg-lider-linha"><span>Sou líder do grupo</span><input type="checkbox" id="arc-dgg-lider"></label>
            <label class="lin" id="arc-dgg-nomes-linha"><span>Nomes dos jogadores do grupo (separados por vírgula)</span><input type="text" id="arc-dgg-nomes" placeholder="Vis, Veridius, Slytherin" maxlength="240" style="max-width:220px"></label>
            <label class="lin" id="arc-dgg-completo-linha"><span>Grupo completo (PT desconhecida)</span><input type="checkbox" id="arc-dgg-completo"></label>
            <label class="lin">Jogadores na sala <select id="arc-dgg-tam"><option value="2">2</option><option value="4">4</option><option value="6">6</option></select></label>
            <p id="arc-dgg-ajuda"></p>
          </div>
          <div id="arc-modo-mapa">
            <input id="arc-modo-alvo" type="hidden" value="fixo">
            <input id="arc-modo-offset" type="hidden" value="0">
            <label class="lin" id="arc-modo-fixo-linha">Mapa <select id="arc-modo-fixo" style="max-width:210px"></select></label>
            <p id="arc-modo-alvo-atual"></p>
            <label class="lin">Chefes de mapa/dia (0 = ilimitado) <input id="arc-modo-limite" type="number" min="0" max="9999" style="width:70px"></label>
            <p id="arc-modo-diario"></p>
          </div>
          <label class="lin">Build usada por este modo <select id="arc-modo-build"><option value="1">Build 1</option><option value="2">Build 2</option><option value="3">Build 3 (VIP)</option></select></label>
          <p id="arc-modo-build-atual"></p>
          <div id="arc-dgg-agenda-op">
            <div class="sec">DG em Grupo automática (Brasília)</div>
            <label><input type="checkbox" id="arc-dgg-agenda-ativa"> Rodar DG em Grupo todo dia às <input type="time" id="arc-dgg-agenda-hora" style="width:100px"></label>
            <label class="lin">Quantidade de DGs completas <input type="number" id="arc-dgg-agenda-vezes" min="1" max="20" step="1" style="width:70px"></label>
            <p>No horário escolhido, o bot guarda a função atual, roda a DG em Grupo (As Seis Prisões) completa a quantidade escolhida — usando as opções de líder, grupo e build já salvas no modo DG em Grupo — e depois volta sozinho à função anterior. Vale uma vez por dia. Se a agenda aleatória dos chefes estiver ativa, este horário tem prioridade.</p>
            <p id="arc-dgg-agenda-resumo"></p>
          </div>
          <div class="sec">Diárias automáticas (Brasília)</div>
          <label><input type="checkbox" id="arc-diarias-agenda-ativa"> Rodar Diárias todo dia às <input type="time" id="arc-diarias-agenda-hora" style="width:100px"></label>
          <p>No horário escolhido, o bot para a função atual, roda as Diárias (pesca → dungeon → pepitas) e depois volta sozinho à mesma função. Vale uma vez por dia; se já estiver em Diárias, não interrompe. Pode continuar na função atual: marque, defina a hora e clique em Aplicar modo e recarregar.</p>
          <p id="arc-diarias-agenda-resumo"></p>
          <p id="arc-modo-instrucao">Trocar o modo pausa o bot e recarrega o jogo. Depois use LIGADO ou F8.</p>
          <button class="bt" id="arc-modo-aplicar">Aplicar modo e recarregar</button>
          <button class="bt" id="arc-modo-encerrar">Encerrar sessão e salvar relatório</button>
          <p id="arc-modo-mensagem" role="status"></p>
          <div class="sec">Modo em execução</div><p id="arc-modo-atual"></p>
          <p>Verificação de poções a cada 50 ms. Poções (por tipo), skills e buffs com intervalo variável de 0,7 a 1,2 s. No farm de Upar e Chefes + Upar, só o Automático do jogo (F) usa skills e poções. Respeita estoque e recargas.</p>`;
        corpo.prepend(pagina);
        montarBuilds(doc,bot,abas,corpo,runtime);
        abas.querySelectorAll('.aba').forEach(el=>{el.style.flexBasis='64px';});
        const $ = id => pagina.querySelector('#' + id);
        function opcao(select, value, text, disabled = false) {
            const el = doc.createElement('option'); el.value = value; el.textContent = text; el.disabled = disabled; select.appendChild(el);
        }
        for (const [id, nome] of Object.entries(runtime.MODOS)) {
            if (id === 'pocoes') continue;
            opcao($('arc-modo-escolha'), id, nome);
        }
        opcao($('arc-min-nivel'), '0', 'Automático');
        for (let nv = 1; nv <= 100; nv++) opcao($('arc-min-nivel'), String(nv), 'Nv ' + nv);
        // 3.30.3: a gravação de Dungeon fica só em Modo → Dungeon → Mapear esta Dungeon.
        opcao($('arc-modo-escolha'), 'gravacao', 'Gravação de rotina');
        // A lista vem do jogo e pode chegar depois do painel: redesenha quando muda, sem perder a escolha.
        let assinaturaDgs = '';
        function preencherDgs() {
            const lista = runtime.motores.dungeon?.dungeons || [];
            const assinatura = JSON.stringify(lista);
            if (assinatura === assinaturaDgs) return;
            assinaturaDgs = assinatura;
            const sel = $('arc-modo-dg'), atual = sel.value || runtime.config.dungeon;
            sel.innerHTML = '';
            for (const dg of lista) opcao(sel, dg.id, dg.nome);
            // 3.38.0: a Dungeon salva continua escolhida mesmo antes de a lista do jogo chegar. Antes o select caía na
            // primeira opção, o painel via uma mudança e Aplicar trocava a Dungeon escolhida.
            if (atual && ![...(sel.options || sel.children || [])].some(o => o.value === atual)) opcao(sel, atual, atual);
            if ([...(sel.options || sel.children || [])].some(o => o.value === atual)) sel.value = atual;
            if (dgsMontadas) desenharModelo();
        }
        let dgsMontadas = false;
        preencherDgs();
        dgsMontadas = true;
        const mapas = runtime.motores.mapa?.mapas || [];
        for (const m of mapas) opcao($('arc-modo-fixo'), m[0], m[1] + ' · Nv ' + m[2]);
        // ---------- Modelos de Dungeon: rota gravada, importar, exportar, apagar e remapear ----------
        const armazemDg = runtime.motores.dungeon?.modelos || null;
        const MOD = runtime.motores.dungeon?.MOD || globalThis.ARCDungeonModelo || null;
        const paginaJogo = typeof unsafeWindow !== 'undefined' ? unsafeWindow : globalThis;
        function desenharModelo(msg) {
            const caixa = $('arc-dg-modelos');
            if (!caixa) return;
            if (!armazemDg || !MOD) { caixa.hidden = true; return; }
            const m = armazemDg.obter($('arc-modo-dg').value);
            $('arc-dg-usar').checked = armazemDg.usar();
            $('arc-dg-exportar').disabled = !m;
            $('arc-dg-apagar').textContent = m?.origem === 'local' ? 'Apagar e remapear' : 'Mapear esta Dungeon';
            $('arc-dg-modelo').textContent = msg || (m
                ? `Rota gravada · ${m.passos.length} passos · ${m.origem === 'embutido' ? 'compartilhada no script' : 'gravada ou importada aqui'}` +
                  (m.criadoEm ? ' · ' + new Date(m.criadoEm).toLocaleDateString('pt-BR') : '')
                : 'Sem rota gravada. O bot usa o modo automático. Use Mapear esta Dungeon para gravar uma partida manual.');
        }
        // Mesma preferência do painel do Aprendizado (arcAprendizadoAjudaV1), tudo ligado por padrão.
        const AJUDA = 'arcAprendizadoAjudaV1';
        const lerAjuda = () => { let v = {}; try { v = JSON.parse(localStorage.getItem(AJUDA) || '{}') || {}; } catch (_) {} return { pocoes: v.pocoes !== false, skills: v.skills !== false, auto: v.auto !== false }; };
        if ($('arc-aj-pocoes')) {
            const aj = lerAjuda();
            $('arc-aj-pocoes').checked = aj.pocoes; $('arc-aj-skills').checked = aj.skills; $('arc-aj-auto').checked = aj.auto;
            for (const id of ['arc-aj-pocoes', 'arc-aj-skills', 'arc-aj-auto']) $(id).addEventListener('change', () => {
                try { localStorage.setItem(AJUDA, JSON.stringify({ pocoes: $('arc-aj-pocoes').checked, skills: $('arc-aj-skills').checked, auto: $('arc-aj-auto').checked })); } catch (_) {}
            });
        }
        if (armazemDg && MOD) {
            $('arc-dg-usar').addEventListener('change', () => { armazemDg.definirUso($('arc-dg-usar').checked); desenharModelo(); });
            $('arc-dg-exportar').addEventListener('click', () => {
                const m = armazemDg.obter($('arc-modo-dg').value);
                if (!m) return;
                const blob = new Blob([MOD.exportar(m)], { type: 'application/json' });
                const a = doc.createElement('a');
                a.href = URL.createObjectURL(blob); a.download = 'ARC-DG-modelo-' + m.chave + '.json';
                doc.body.appendChild(a); VTAHK.clique(a); a.remove();
                setTimeout(() => URL.revokeObjectURL(a.href), 30000);
            });
            $('arc-dg-importar').addEventListener('click', () => VTAHK.clique($('arc-dg-arquivo')));
            $('arc-dg-arquivo').addEventListener('change', async () => {
                const arquivo = $('arc-dg-arquivo').files?.[0];
                $('arc-dg-arquivo').value = '';
                if (!arquivo) return;
                try {
                    const m = MOD.importar(await arquivo.text(), { lista: paginaJogo.ARC_DUNGEON?.lista || {} });
                    const antigo = armazemDg.obter(m.chave);
                    if (antigo?.origem === 'local' && !confirm('Substituir a rota gravada de ' + antigo.nome + '?')) return;
                    armazemDg.salvar(m);
                    if (![...$('arc-modo-dg').options].some(o => o.value === m.chave)) opcao($('arc-modo-dg'), m.chave, m.nome + ' · rota gravada');
                    $('arc-modo-dg').value = m.chave;
                    desenharModelo(`Importado: ${m.nome} · ${m.passos.length} passos. Use Aplicar modo e recarregar.`);
                } catch (e) { desenharModelo('Importação recusada: ' + e.message); }
            });
            $('arc-dg-apagar').addEventListener('click', () => {
                const chave = $('arc-modo-dg').value, m = armazemDg.obter(chave);
                const texto = m?.origem === 'local'
                    ? `Apagar a rota gravada de ${m.nome} e abrir o Aprendizado para mapear de novo?`
                    : 'Abrir o Aprendizado para mapear esta Dungeon? Entre nela e jogue a partida inteira manualmente.';
                if (!confirm(texto)) return;
                if (m?.origem === 'local') armazemDg.apagar(chave);
                runtime.pausar();
                runtime.encerrarAuditoria?.();
                sessionStorage.setItem('arcAprendizadoAtivo', '1');
                // Gravação nova, guardada fora da aba: trocar ou recarregar a aba não perde o mapeamento.
                try { localStorage.setItem('arcDgMapeandoV1', '1'); localStorage.removeItem('arcAprendizadoDadosV1'); } catch (_) {}
                location.reload();
            });
        }
        opcao($('arc-campo-modo'),'automatico','Automático · lógica de progressão');
        opcao($('arc-campo-modo'),'fixo','Mapa fixo');
        for (const m of mapas) opcao($('arc-campo-fixo'),m[0],m[1]+' · Nv '+m[2]);
        const cfg = runtime.config;
        const campos = Object.fromEntries(['upar','chefesXP'].map(m => [m,{modo:'automatico',mapa:'',...cfg.campos?.[m]}]));
        let campoEditado = null;
        function guardarCampo() {
            if (campoEditado) campos[campoEditado] = {modo:$('arc-campo-modo').value,mapa:$('arc-campo-fixo').value};
        }
        function mostrarCampo(modo) {
            guardarCampo(); campoEditado = ['upar','chefesXP'].includes(modo) ? modo : null;
            if (campoEditado) {
                $('arc-campo-modo').value = campos[modo].modo;
                $('arc-campo-fixo').value = campos[modo].mapa || mapas[0]?.[0] || '';
            }
            const fixo = $('arc-campo-modo').value === 'fixo';
            $('arc-campo-fixo-linha').hidden = !fixo;
            $('arc-campo-aviso').textContent = fixo
                ? 'Mantém este mapa após subir de nível e voltar dos chefes. Tem prioridade sobre o Follow; respeita nível, desbloqueios e a PT fixa.'
                : 'Usa a progressão atual do Upar, incluindo o menor nível da PT fixa quando essa opção está ativa.';
        }
        $('arc-modo-escolha').value = cfg.modo;
        $('arc-modo-dg').value = cfg.dungeon;
        $('arc-modo-reliquia').checked = cfg.pararReliquia;
        $('arc-dgg-lider').checked = !!cfg.dgGrupoLider;
        $('arc-dgg-completo').checked = !cfg.dgGrupoLider && !!cfg.dgGrupoCompleto;
        $('arc-dgg-nomes').value = (Array.isArray(cfg.dgGrupoNomes) ? cfg.dgGrupoNomes : normalizarNomes(cfg.dgGrupoNomes)).join(', ');
        $('arc-dgg-tam').value = String([2, 4, 6].includes(Number(cfg.dgGrupoTam)) ? Number(cfg.dgGrupoTam) : 4);
        sincronizarDgGrupo();
        $('arc-modo-alvo').value = 'fixo';
        $('arc-modo-fixo').value = cfg.mapa || mapas[0]?.[0] || '';
        $('arc-modo-offset').value = cfg.anteriores;
        $('arc-modo-limite').value = cfg.limiteMapa;
        $('arc-dgg-agenda-ativa').checked = cfg.dgGrupoAgendaAtiva === true;
        $('arc-dgg-agenda-hora').value = cfg.dgGrupoAgendaHora || '20:00';
        $('arc-dgg-agenda-vezes').value = String(cfg.dgGrupoAgendaVezes || 1);
        $('arc-diarias-agenda-ativa').checked = cfg.diariasAgendaAtiva === true;
        $('arc-diarias-agenda-hora').value = cfg.diariasAgendaHora || '08:00';
        function preencherPontos(){
            const b=+$('arc-modo-build').value,sel=$('arc-farm-plano');
            sel.innerHTML='';
            const diferente = $('arc-modo-escolha').value === 'chefesXP' && cfg.builds.upar !== b;
            sel.disabled = diferente;
            opcao(sel,'manual','Manual · o bot não gasta pontos');
            if(b===1){
                opcao(sel,'skills','Build 1 · só habilidades e maestrias (sem atributos)');
                opcao(sel,'farm','Build 1 · Farm/Upar: INT → VIT + habilidades');
            }else if(b===2)opcao(sel,'joias','Build 2 · DG + Pescaria (ouro) · habilidades e maestrias');
            else if(b===3)opcao(sel,'pvp','Build 3 · PvP (VIP) · habilidades e maestrias');
            sel.value=cfg.builds.upar===b?cfg.presetFarm:'manual';
            if(!sel.value)sel.value='manual';
            $('arc-farm-aviso').textContent=diferente
                ? 'Pontos suspensos. Escolha a mesma build do Upar (Build '+cfg.builds.upar+') ou salve a build e o preset na aba Builds.'
                : 'O bot compra sozinho os próximos ranks deste preset (não reseta a árvore) e organiza a barra no maior DPS. Manual só para de gastar pontos. '+
                    (b===1?'Farm com atributos aplica INT até 3,00× ou 95, depois VIT. Só habilidades não mexe em atributos.':'Não mexe em atributos; maestrias usam ouro.');
        }
        $('arc-min-srv').checked = cfg.alternarMina !== false;
        $('arc-min-srv-dif').checked = cfg.servidorMineracaoDiferente !== false;
        $('arc-reparo').checked = !!cfg.consertarPicareta;
        $('arc-min-ferro').checked = !!cfg.comprarFerro;
        $('arc-min-nivel').value = String(cfg.nivelMaxMinerio || 0);
        $('arc-up-grupo').checked = !!cfg.grupo;
        $('arc-up-ptFixa').checked = !!cfg.ptFixa;
        if ($('arc-up-ptFixaNomes')) $('arc-up-ptFixaNomes').value = (Array.isArray(cfg.ptFixaNomes) && cfg.ptFixaNomes.length ? cfg.ptFixaNomes : ['Caio', 'VIRUS', '3nvull', 'Unm4ker']).join(', ');
        $('arc-up-criarGrupo').checked = !!cfg.criarGrupo;
        $('arc-up-trocarServidor').checked = !!cfg.trocarServidor;
        $('arc-up-combateCampo').checked = !!cfg.combateCampo;
        // Grupo Fixo nunca troca de servidor: a opção de comparar/trocar servidor fica cinza e bloqueada.
        {
            const troca = $('arc-up-trocarServidor'), linhaTroca = $('arc-up-trocarServidor-linha');
            const fixo = !!$('arc-up-ptFixa')?.checked;
            if (troca) troca.disabled = fixo;
            if (linhaTroca?.style) linhaTroca.style.opacity = fixo ? '.45' : '';
        }
        if ($('arc-up-evoluirTier')) $('arc-up-evoluirTier').checked = runtime.core?.cfg?.evoluirTier !== false;
        $('arc-chefesxp-baixa-vida').checked = !!runtime.core?.cfg?.entrarBaixaVida;
        $('arc-chefesxp-pepita-fora').checked = cfg.chefesXPForaPepita !== false;
        // 3.43.36: várias faixas de horário para os chefes e horário próprio por nome de chefe.
        const horaOk = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(v || '');
        // 3.43.38: aceita "2", "02", "2:3", "0230", "2h30" etc. e devolve "HH:MM". Evita o campo de
        // hora nativo ficar em "02:--" (valor vazio) quando a pessoa digita só a hora sem os minutos.
        const horaTexto = v => {
            let s = String(v || '').trim().toLowerCase().replace(/\s+/g, '');
            if (!s) return '';
            s = s.replace('h', ':').replace('.', ':');
            if (/^\d{1,2}$/.test(s)) { const h = +s; return h >= 0 && h <= 23 ? String(h).padStart(2, '0') + ':00' : ''; }
            if (/^\d{3,4}$/.test(s)) {
                const h = +s.slice(0, -2), m = +s.slice(-2);
                return h <= 23 && m <= 59 ? String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') : '';
            }
            const mm = s.match(/^(\d{1,2}):(\d{1,2})$/);
            if (!mm) return '';
            const h = +mm[1], m = +mm[2];
            return h <= 23 && m <= 59 ? String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') : '';
        };
        const normalNome = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/★/g, '').replace(/\s+/g, ' ').trim();
        let faixasChefe = [];
        if (Array.isArray(cfg.chefesFaixas) && cfg.chefesFaixas.length) faixasChefe = cfg.chefesFaixas.map(f => ({ inicio: f.inicio, fim: f.fim }));
        else if (cfg.chefesInicio && cfg.chefesFim) faixasChefe = [{ inicio: cfg.chefesInicio, fim: cfg.chefesFim }];
        let bossChefe = [];
        for (const b of (Array.isArray(cfg.chefesPorBoss) ? cfg.chefesPorBoss : []))
            for (const f of (b.faixas || [])) bossChefe.push({ nome: b.nome, inicio: f.inicio, fim: f.fim });
        function atualizarHiddenChefe() {
            const faixas = faixasChefe.map(f => ({ inicio: (f.inicio || '').trim(), fim: (f.fim || '').trim() }))
                .filter(f => f.inicio || f.fim);
            const bosses = bossChefe.map(b => ({ nome: (b.nome || '').trim(), inicio: (b.inicio || '').trim(), fim: (b.fim || '').trim() }))
                .filter(b => b.nome || b.inicio || b.fim);
            const ef = $('arc-chefesxp-faixas-json'), eb = $('arc-chefesxp-boss-json');
            if (ef) ef.value = JSON.stringify(faixas);
            if (eb) eb.value = JSON.stringify(bosses);
        }
        function sincronizarFaixasDoDom() {
            const box = $('arc-chefesxp-faixas'); if (!box) return;
            const linhas = [...box.querySelectorAll('.arc-chefesxp-faixa')];
            if (!linhas.length) return;
            faixasChefe = linhas.map(l => ({
                inicio: l.querySelector('.arc-chefesxp-ini')?.value || '',
                fim: l.querySelector('.arc-chefesxp-fim')?.value || '',
            }));
        }
        function sincronizarBossDoDom() {
            const box = $('arc-chefesxp-boss-lista'); if (!box) return;
            const linhas = [...box.querySelectorAll('.arc-chefesxp-boss')];
            if (!linhas.length) return;
            bossChefe = linhas.map(l => ({
                nome: l.querySelector('.arc-chefesxp-boss-nome')?.value || '',
                inicio: l.querySelector('.arc-chefesxp-boss-ini')?.value || '',
                fim: l.querySelector('.arc-chefesxp-boss-fim')?.value || '',
            }));
        }
        function desenharFaixasChefe() {
            const box = $('arc-chefesxp-faixas'); if (!box) return;
            box.innerHTML = '';
            const linhas = faixasChefe.length ? faixasChefe : [{ inicio: '', fim: '' }];
            linhas.forEach((f, i) => {
                const row = doc.createElement('div'); row.className = 'lin arc-chefesxp-faixa';
                const campoHora = (cls, valor) => {
                    const inp = doc.createElement('input'); inp.type = 'text'; inp.className = cls; inp.placeholder = 'HH:MM';
                    inp.maxLength = 5; inp.setAttribute?.('inputmode', 'numeric'); inp.style.width = '64px'; inp.value = valor || '';
                    const normalizar = () => { const h = horaTexto(inp.value); if (h) inp.value = h; };
                    const mudar = () => { normalizar(); sincronizarFaixasDoDom(); atualizarHiddenChefe(); };
                    inp.addEventListener('change', mudar); inp.addEventListener('blur', mudar); inp.addEventListener('input', () => { sincronizarFaixasDoDom(); atualizarHiddenChefe(); });
                    return inp;
                };
                const ini = campoHora('arc-chefesxp-ini', f.inicio);
                const ate = doc.createElement('span'); ate.textContent = 'às';
                const fim = campoHora('arc-chefesxp-fim', f.fim);
                const rem = doc.createElement('button'); rem.type = 'button'; rem.className = 'bt sec arc-chefesxp-remover'; rem.textContent = '✕';
                rem.addEventListener('click', () => { sincronizarFaixasDoDom(); faixasChefe.splice(i, 1); desenharFaixasChefe(); });
                row.appendChild(ini); row.appendChild(ate); row.appendChild(fim); row.appendChild(rem); box.appendChild(row);
            });
            atualizarHiddenChefe();
        }
        function desenharBossChefe() {
            const box = $('arc-chefesxp-boss-lista'); if (!box) return;
            box.innerHTML = '';
            bossChefe.forEach((b, i) => {
                const row = doc.createElement('div'); row.className = 'lin arc-chefesxp-boss';
                const nome = doc.createElement('input'); nome.type = 'text'; nome.className = 'arc-chefesxp-boss-nome';
                nome.placeholder = 'Nome do chefe'; nome.setAttribute?.('list', 'arc-chefesxp-boss-nomes'); nome.value = b.nome || '';
                const mudar = () => { sincronizarBossDoDom(); atualizarHiddenChefe(); };
                nome.addEventListener('change', mudar); nome.addEventListener('input', mudar);
                const campoHora = (cls, valor) => {
                    const inp = doc.createElement('input'); inp.type = 'text'; inp.className = cls; inp.placeholder = 'HH:MM';
                    inp.maxLength = 5; inp.setAttribute?.('inputmode', 'numeric'); inp.style.width = '64px'; inp.value = valor || '';
                    const normalizar = () => { const h = horaTexto(inp.value); if (h) inp.value = h; };
                    inp.addEventListener('change', () => { normalizar(); sincronizarBossDoDom(); atualizarHiddenChefe(); });
                    inp.addEventListener('blur', () => { normalizar(); sincronizarBossDoDom(); atualizarHiddenChefe(); });
                    inp.addEventListener('input', mudar);
                    return inp;
                };
                const ini = campoHora('arc-chefesxp-boss-ini', b.inicio);
                const ate = doc.createElement('span'); ate.textContent = 'às';
                const fim = campoHora('arc-chefesxp-boss-fim', b.fim);
                const rem = doc.createElement('button'); rem.type = 'button'; rem.className = 'bt sec arc-chefesxp-boss-remover'; rem.textContent = '✕';
                rem.addEventListener('click', () => { sincronizarBossDoDom(); bossChefe.splice(i, 1); desenharBossChefe(); });
                row.appendChild(nome); row.appendChild(ini); row.appendChild(ate); row.appendChild(fim); row.appendChild(rem); box.appendChild(row);
            });
            atualizarHiddenChefe();
        }
        function coletarFaixasChefe(ignorarInvalida = false) {
            sincronizarFaixasDoDom();
            const out = [];
            for (const f of faixasChefe) {
                const brutoIni = (f.inicio || '').trim(), brutoFim = (f.fim || '').trim();
                if (!brutoIni && !brutoFim) continue;
                const inicio = horaTexto(brutoIni), fim = horaTexto(brutoFim);
                if (!horaOk(inicio) || !horaOk(fim)) {
                    if (ignorarInvalida) continue;
                    throw new Error('Preencha início e fim de cada faixa de horário dos chefes no formato HH:MM (ex.: 02:00 às 05:00), ou apague a linha vazia.');
                }
                out.push({ inicio, fim });
            }
            return out;
        }
        function coletarBossChefe() {
            sincronizarBossDoDom();
            const out = [], pos = new Map();
            for (const r of bossChefe) {
                const nome = (r.nome || '').trim(), brutoIni = (r.inicio || '').trim(), brutoFim = (r.fim || '').trim();
                if (!nome && !brutoIni && !brutoFim) continue;
                if (!nome) throw new Error('Diga o nome do chefe no horário por chefe (ou apague a linha vazia).');
                const inicio = horaTexto(brutoIni), fim = horaTexto(brutoFim);
                if (!horaOk(inicio) || !horaOk(fim)) throw new Error('Preencha início e fim do horário de ' + nome + ' no formato HH:MM (ex.: 20:00 às 21:00).');
                const chave = normalNome(nome);
                if (pos.has(chave)) {
                    const alvo = out[pos.get(chave)];
                    if (!alvo.faixas.some(x => x.inicio === inicio && x.fim === fim)) alvo.faixas.push({ inicio, fim });
                } else { pos.set(chave, out.length); out.push({ nome, faixas: [{ inicio, fim }] }); }
            }
            return out;
        }
        function atualizarNomesChefes() {
            const dl = $('arc-chefesxp-boss-nomes'); if (!dl || typeof doc.querySelectorAll !== 'function') return;
            const nomes = new Set();
            for (const el of doc.querySelectorAll('#wbRows .wb-name, #wbRows .wb-nome, #wbRows [data-boss-name]')) {
                const t = (el.innerText || el.textContent || '').replace(/★/g, '').trim();
                if (t) nomes.add(t);
            }
            if (!nomes.size || (dl.children && dl.children.length === nomes.size)) return;
            dl.innerHTML = '';
            for (const n of nomes) { const o = doc.createElement('option'); o.value = n; dl.appendChild(o); }
        }
        $('arc-chefesxp-add-faixa')?.addEventListener('click', () => {
            sincronizarFaixasDoDom(); faixasChefe.push({ inicio: '', fim: '' }); desenharFaixasChefe();
        });
        $('arc-chefesxp-add-boss')?.addEventListener('click', () => {
            sincronizarBossDoDom(); bossChefe.push({ nome: '', inicio: '', fim: '' }); desenharBossChefe();
        });
        desenharFaixasChefe();
        desenharBossChefe();

        // 3.43.108: agenda dinâmica de chefes (blocos sorteados por dia).
        $('arc-chefesxp-dinamico').checked = !!cfg.chefesDinamico;
        $('arc-chefesxp-dinamico-horas').value = String((cfg.chefesDinamicoMin || 240) / 60);
        $('arc-chefesxp-dinamico-sem-madrugada').checked = cfg.chefesDinamicoDistribuicao === 'semMadrugada';
        $('arc-chefesxp-dinamico-aleatorio').checked = cfg.chefesDinamicoDistribuicao === 'aleatorio';
        function lerDinamico() {
            const horas = Number(String($('arc-chefesxp-dinamico-horas').value || '').replace(',', '.'));
            const unidades = Number.isFinite(horas) ? Math.round(horas * 2) : 0;
            const distribuicao = $('arc-chefesxp-dinamico-aleatorio').checked ? 'aleatorio'
                : $('arc-chefesxp-dinamico-sem-madrugada').checked ? 'semMadrugada' : 'padrao';
            return { ativo: !!$('arc-chefesxp-dinamico').checked, horas, unidades, min: unidades * 30, distribuicao };
        }
        function textoDuracaoChefe(f) {
            const [hi, mi] = f.inicio.split(':').map(Number), [hf, mf] = f.fim.split(':').map(Number);
            let ini = hi * 60 + mi, fim = hf * 60 + mf;
            if (fim <= ini) fim += 1440;
            const total = fim - ini, h = Math.floor(total / 60), m = total % 60;
            return (h ? h + 'h' : '') + (m ? (h ? ' ' : '') + m + 'min' : (h ? '' : '0min'));
        }
        function atualizarDinamico() {
            const d = lerDinamico();
            const sem = $('arc-chefesxp-dinamico-sem-madrugada'), ale = $('arc-chefesxp-dinamico-aleatorio');
            sem.disabled = ale.checked;
            ale.disabled = sem.checked;
            for (const el of [sem, ale]) {
                el.style.opacity = el.disabled ? '.45' : '';
                el.style.cursor = el.disabled ? 'not-allowed' : '';
            }
            $('arc-chefesxp-dinamico-regra').textContent = ale.checked
                ? 'Sorteio livre: os blocos podem cair em qualquer horário do dia.'
                : sem.checked
                    ? '100% dos chefes entre 05:00 e 00:00; nenhum bloco na madrugada.'
                    : 'Padrão: 70% do tempo entre 05:00 e 00:00 e 30% na madrugada (00:00–05:00).';
            const manual = $('arc-chefesxp-manual');
            manual.style.opacity = d.ativo ? '.45' : '';
            manual.style.pointerEvents = d.ativo ? 'none' : '';
            if (manual.setAttribute) manual.setAttribute('aria-disabled', d.ativo ? 'true' : 'false');
            if (manual.querySelectorAll) {
                for (const el of manual.querySelectorAll('input, button')) el.disabled = d.ativo;
            }
            const resumo = $('arc-chefesxp-dinamico-resumo');
            if (!d.ativo) { resumo.textContent = ''; resumo.hidden = true; resumo.style.display = 'none'; return; }
            resumo.hidden = false; resumo.style.display = '';
            if (!(d.horas >= 1 && d.horas <= 15) || Math.abs(d.horas * 2 - d.unidades) > 1e-9) {
                resumo.textContent = 'Informe um total entre 1 e 15 horas, em múltiplos de 30 min (ex.: 10 ou 10.5).';
                return;
            }
            try {
                const faixas = runtime.gerarFaixasChefesDinamicas?.({ chefesDinamico: true, chefesDinamicoMin: d.min, chefesDinamicoDistribuicao: d.distribuicao }, new Date()) || [];
                resumo.textContent = faixas.length
                    ? 'HORÁRIOS SORTEADOS DE HOJE — SOMENTE VISUALIZAÇÃO (não é possível editar)\n' +
                      faixas.map(f => '• ' + f.inicio + '–' + f.fim + ' (' + textoDuracaoChefe(f) + ')').join('\n')
                    : 'Nenhuma faixa sorteada para hoje.';
            } catch (_) { resumo.textContent = ''; }
        }
        atualizarDinamico();

        const descricoes = {
            mineracao: 'Menu → Profissões → Minas Profundas. Varre as regiões compatíveis do 1º andar. Confere nível, XP e durabilidade. Conserto opcional com Osric e troca de servidor após examinar a região.',
            pepita: 'Minera para ganhar pepitas de ouro (8, 11, 14 ou 25 mil cada). Fica na entrada da mina, perto do Osric, minerando só o Ferro Nv 1 da tela: é a jazida mais rápida, e cada jazida terminada é uma chance de pepita. Quando o Ferro da tela acaba, troca de servidor e recomeça, em loop. Conta as pepitas do dia pelo ouro que entra na carteira, prioriza a pepita que nasce no chão e desliga o bot ao completar as 10 pepitas do dia (limite do jogo), com aviso no celular. Sem ouro para consertar a picareta, pesca se houver mais de 100 minhocas e volta a minerar quando elas acabam; sem minhocas, ou ainda sem ouro depois, desliga e avisa no celular. A contagem volta a zero à meia-noite de Brasília. Mesmas opções de conserto, servidor e nível da Mineração.',
            diarias: 'Rotina diária na ordem: vai para a Praça, pesca até esgotar as minhocas (compra a vara se houver botão de compra e faltar), faz a Dungeon selecionada abaixo e, por último, minera pepitas até o limite diário. Ao terminar, pausa o bot e envia aviso ntfy "rotina diária encerrada". A fase fica salva por dia de Brasília; ligar de novo depois de encerrada reinicia a rotina do dia. A build é escolhida por fase (Pescaria, Dungeon e Mineração configuram a própria build).',
            chefesMineracao: 'Memoriza o horário de cada favorito e interrompe a mineração 10 s antes do próximo. Varre a mina até 185,116. Só troca de servidor se faltar mais de 1 minuto para o próximo favorito. Eventos aleatórios e horários desconhecidos recebem nova consulta. Uma falha suspende somente a mineração e continua buscando chefes; a mineração tenta de novo após 10 min. Usa a mesma build nas duas atividades e não distribui pontos.',
            chefesDungeon: 'Confere os chefes favoritos. Se algum estiver vivo ou nascer em até 3 min, espera e entra. Se não, faz uma Dungeon inteira da lista abaixo e, ao sair, confere os favoritos de novo. Sem chaves, fica só nos chefes globais até o dia seguinte. A build vale para chefes e Dungeon.',
            chefesPesca: 'Prioriza os favoritos. Pesca nas folgas com a build deste modo e para 10 s antes do próximo chefe. Ao acabar a isca, segue só nos chefes. Início e fim pelo ntfy se os avisos estiverem ligados.',
            chefesXP: 'Prioriza os chefes globais favoritos dentro das faixas de horário escolhidas (e do horário por nome de chefe, se houver) ou dos blocos sorteados pela agenda dinâmica. Na espera, usa o mesmo motor de Upar: mapa automático ou fixo, progressão, grupo e spots. No farm, skills e poções ficam só com o Automático do jogo (F); na luta com chefe, o bot usa skills, buffs e poções. Distribui pontos pelo plano do Upar na mesma build, fora da luta com o chefe.',
            globais: 'Entra nos favoritos dos chefes globais, com o fluxo já existente.',
            sobrevivencia: 'Usa poções e, se ativados, compra no Magnus e choca ovos na Fox. Ative Tomar poções em Funções e defina os limites em Ajustes → Poções. Zero desativa o recurso. O automático do jogo continua sob seu controle.',
            upar: 'Caça e troca de mapa pelo nível. No farm, skills e poções ficam só com o Automático do jogo (F): ajuste as poções no Robô do jogo. Em chefe de mapa, o bot usa os atalhos de Ajustes. Mantém a build salva e tenta minerar jazidas visíveis de nível compatível com vida ≥ 85%.',
            evento: 'Upa no campo como no modo Upar, usando o Automático nativo. Não usa poções, skills, buffs, cartas, vendas, ovos nem distribuição de pontos pelo bot. Consulta somente a aba Evento e entra no chefe quando ele estiver com HP < 90% (89% entra; 90% não). Favoritos e T3 não têm prioridade neste modo.',
            gravacao: 'Demonstre uma rotina manual com o bot pausado. Registra posições, cliques e menus nesta aba. Marque etapas e baixe o JSON para análise.',
            aprendizado: 'Grava uma partida manual, inclusive a Tumba. Aplique antes de entrar. O bot fica inativo e o gravador começa sozinho ao detectar a Dungeon.',
            dungeon: 'Repete a dungeon até acabar as chaves ou atingir a condição de parada. Com rota gravada, refaz o trajeto da sua partida manual e luta quando houver monstros; sem ela, usa o modo automático.',
            dgGrupo: 'Joga As Seis Prisões em grupo. Com Sou líder, convida os nomes listados se ainda não estiver em grupo e cria a sala; com Grupo completo (PT desconhecida), não convida e só entra na sala do líder; sem nada marcado, aguarda o convite do líder. Durante a dungeon, amplia o Automático para perseguir as ondas, permite skills e usa poções de Vida/Mana pelos limites de Ajustes, vota Força e atravessa a barreira sozinho.',
            mapa: 'Repete o chefe do mapa escolhido. Usa o combate e as poções compartilhados.',
            pesca: 'Para a Caçada, vai à Enseada, lança, fisga, deixa a agulha passar uma vez pela faixa verde e puxa na segunda passagem. Para sem minhocas ou com mochila cheia.',
        };
        function normalizarNomes(valor) {
            const lista = Array.isArray(valor) ? valor : String(valor == null ? '' : valor).split(/[,;\n]+/);
            const vistos = new Set(), nomes = [];
            for (const item of lista) {
                const nome = String(item == null ? '' : item).trim().slice(0, 24), chave = nome.toLowerCase();
                if (!nome || vistos.has(chave)) continue;
                vistos.add(chave); nomes.push(nome);
                if (nomes.length >= 16) break;
            }
            return nomes;
        }
        function sincronizarDgGrupo() {
            const lider = $('arc-dgg-lider'), completo = $('arc-dgg-completo'), nomes = $('arc-dgg-nomes');
            if (!lider || !completo) return;
            if (lider.checked && completo.checked) completo.checked = false;
            completo.disabled = lider.checked;
            lider.disabled = completo.checked && !lider.checked;
            const linhaL = $('arc-dgg-lider-linha'), linhaC = $('arc-dgg-completo-linha'), linhaN = $('arc-dgg-nomes-linha');
            if (linhaL && linhaL.style) linhaL.style.opacity = lider.disabled ? '.45' : '';
            if (linhaC && linhaC.style) linhaC.style.opacity = completo.disabled ? '.45' : '';
            if (linhaN && linhaN.style) linhaN.style.opacity = completo.checked ? '.45' : '';
            if (nomes) nomes.disabled = completo.checked;
            const ajuda = $('arc-dgg-ajuda');
            if (ajuda) ajuda.textContent = lider.checked
                ? 'Líder: o bot confere se você já está em grupo; se não estiver (ou faltar alguém da lista), convida os nomes acima. Depois abre a sala de ' + (+$('arc-dgg-tam').value || 4) + ' jogadores.'
                : completo.checked
                    ? 'PT desconhecida: o bot entende que o grupo já está completo, não convida ninguém e só entra na sala do líder.'
                    : 'Sem opção marcada: o bot aguarda e aceita o convite de grupo do líder; depois entra na sala dele.';
        }
        function atualizarEscolha() {
            const modo = $('arc-modo-escolha').value;
            $('arc-farm-op').hidden = !['upar','chefesXP'].includes(modo);
            $('arc-chefesxp-baixa-vida-op').hidden = modo !== 'chefesXP';
            $('arc-chefesxp-janela-op').hidden = modo !== 'chefesXP';
            if (modo === 'chefesXP') atualizarNomesChefes();
            $('arc-campo-op').hidden = !['upar','chefesXP'].includes(modo);
            mostrarCampo(modo);
            $('arc-reparo-op').hidden = $('arc-min-srv-op').hidden = $('arc-min-srv-dif-op').hidden = !['mineracao', 'pepita', 'chefesMineracao', 'diarias'].includes(modo);
            $('arc-min-op').hidden = !['mineracao', 'pepita', 'chefesMineracao', 'diarias'].includes(modo);
            $('arc-min-nivel-op').hidden = !['mineracao', 'pepita', 'chefesMineracao', 'upar', 'chefesXP'].includes(modo);
            $('arc-modo-dungeon').hidden = !['dungeon', 'chefesDungeon', 'diarias'].includes(modo); $('arc-modo-dggrupo').hidden = modo !== 'dgGrupo'; $('arc-modo-mapa').hidden = modo !== 'mapa';
            $('arc-modo-build').value = String(cfg.builds[modo] || 1);
            if(['upar','chefesXP'].includes(modo))preencherPontos();
            const aprender = modo === 'aprendizado' || modo === 'gravacao';
            $('arc-modo-build').disabled = aprender || modo === 'sobrevivencia' || modo === 'diarias';
            $('arc-modo-instrucao').textContent = aprender
                ? 'Ao terminar, use Finalizar e baixar JSON antes de fechar a aba.'
                : modo === 'diarias'
                    ? 'Diárias usa a build de cada fase (Pescaria, Dungeon e Mineração). Clique em Aplicar modo e recarregue; depois LIGADO ou F8.'
                    : 'Trocar o modo pausa o bot e recarrega o jogo. Depois use LIGADO ou F8.';
            $('arc-dgg-agenda-op').hidden = !['globais', 'chefesXP', 'chefesMineracao', 'chefesPesca', 'chefesDungeon'].includes(modo);
            $('arc-modo-encerrar').hidden = aprender;
            $('arc-modo-descricao').textContent = descricoes[modo];
            $('arc-modo-fixo-linha').hidden = false;
            // 3.43.60: deixa visivel quando a Funcao escolhida ainda e so uma previa (nao foi aplicada).
            // Antes dava para ver "Chefes + Mineracao" na lista e "Chefes + Upar" na barra lateral sem aviso.
            const pendente = modo !== cfg.modo;
            const bt = $('arc-modo-aplicar'), msg = $('arc-modo-mensagem');
            if (bt && bt.style) bt.style.outline = pendente ? '2px solid #e0a84a' : '';
            if (msg) msg.textContent = pendente
                ? 'Selecionado: ' + (runtime.MODOS[modo] || modo) + '. Ainda é só uma prévia — clique em Aplicar modo e recarregar para ativar.'
                : (String(msg.textContent || '').startsWith('Selecionado:') ? '' : msg.textContent);
        }
        pagina.addEventListener('change', e => { if (e.target.id === 'arc-modo-escolha') atualizarEscolha();
            if (e.target.id === 'arc-dgg-lider' && e.target.checked) $('arc-dgg-completo').checked = false;
            if (e.target.id === 'arc-dgg-completo' && e.target.checked) $('arc-dgg-lider').checked = false;
            if (e.target.id === 'arc-dgg-lider' || e.target.id === 'arc-dgg-completo') sincronizarDgGrupo();
            if (e.target.id === 'arc-modo-dg') desenharModelo();
            if(e.target.id==='arc-campo-modo'||e.target.id==='arc-campo-fixo'){guardarCampo();mostrarCampo($('arc-modo-escolha').value);}
            if(e.target.id==='arc-up-ptFixa'&&e.target.checked){
                $('arc-up-grupo').checked=true;
                const nomes=$('arc-up-ptFixaNomes');
                if(nomes&&!nomes.value.trim())nomes.value='Caio, VIRUS, 3nvull, Unm4ker';
            }
            if(e.target.id==='arc-up-grupo'&&!e.target.checked)$('arc-up-ptFixa').checked=false;
            if(e.target.id==='arc-up-ptFixa'||e.target.id==='arc-up-grupo'){
                const troca=$('arc-up-trocarServidor'),linha=$('arc-up-trocarServidor-linha');
                const fixo=!!$('arc-up-ptFixa')?.checked;
                if(troca)troca.disabled=fixo;
                if(linha?.style)linha.style.opacity=fixo?'.45':'';
            }
            if(e.target.id==='arc-modo-build'&&['upar','chefesXP'].includes($('arc-modo-escolha').value))preencherPontos();
            const dinId = ['arc-chefesxp-dinamico','arc-chefesxp-dinamico-horas','arc-chefesxp-dinamico-sem-madrugada','arc-chefesxp-dinamico-aleatorio'];
            if (dinId.includes(e.target.id)) {
                if (e.target.id === 'arc-chefesxp-dinamico-sem-madrugada' && e.target.checked) $('arc-chefesxp-dinamico-aleatorio').checked = false;
                if (e.target.id === 'arc-chefesxp-dinamico-aleatorio' && e.target.checked) $('arc-chefesxp-dinamico-sem-madrugada').checked = false;
                atualizarDinamico();
            }
        });
        pagina.addEventListener('input', e => { if (e.target.id === 'arc-chefesxp-dinamico-horas') atualizarDinamico(); });
        $('arc-up-evoluirTier')?.addEventListener('change', e => {
            const c = runtime.core?.cfg;
            if (!c) return;
            c.evoluirTier = !!e.target.checked;
            runtime.core.salvarConfig?.();
            const aviso = $('arc-modo-mensagem');
            if (aviso) aviso.textContent = e.target.checked
                ? 'Evolução automática de Tier ligada.'
                : 'Evolução automática de Tier desligada: o bot não evolui; você decide quando evoluir.';
        });
        $('arc-farm-plano').addEventListener('change', () => {
            const aviso = $('arc-modo-mensagem');
            if ($('arc-farm-plano').value !== 'manual') {
                aviso.textContent = 'Aplique o modo para ativar o plano escolhido.';
                return;
            }
            try {
                runtime.ativarPontosManuais();
                aviso.textContent = 'Manual salvo. Distribuição de atributos, habilidades e maestrias desligada.';
            } catch (e) {
                aviso.textContent = 'Manual ativo nesta aba. Não foi possível salvar. ' + e.message;
            }
        });
        // Digitar no painel não pode enviar atalhos para o jogo.
        pagina.addEventListener('keydown', e => e.stopPropagation());
        $('arc-modo-aplicar').addEventListener('click', () => {
            try {
                const escolha = $('arc-modo-escolha').value;
                if (escolha === 'aprendizado' || escolha === 'gravacao') {
                    runtime.pausar();
                    runtime.encerrarAuditoria?.();
                    sessionStorage.setItem('arcAprendizadoAtivo', escolha === 'gravacao' ? 'rotina' : '1');
                    location.reload();
                    return;
                }
                guardarCampo();
                const modo = $('arc-modo-escolha').value;
                const fixo = $('arc-modo-alvo').value === 'fixo';
                const mapa = modo === 'mapa' ? (fixo ? $('arc-modo-fixo').value : '') : cfg.mapa;
                const nivel = runtime.motores.mapa?.nivel() || 0;
                if ($('arc-modo-escolha').value === 'mapa' && mapa && !mapas.some(m => m[0] === mapa && m[2] <= nivel)) throw new Error('Esse mapa exige um nível maior.');
                if (campos[modo]?.modo === 'fixo' && !mapas.some(m => m[0] === campos[modo].mapa && m[2] <= nivel)) throw new Error('Escolha um mapa fixo válido e liberado para o nível do personagem.');
                const dim = lerDinamico();
                if (modo === 'chefesXP' && dim.ativo && (!(dim.horas >= 1 && dim.horas <= 15) || Math.abs(dim.horas * 2 - dim.unidades) > 1e-9)) {
                    throw new Error('Informe o tempo total diário de chefes entre 1 e 15 horas, em múltiplos de 30 min (ex.: 10 ou 10.5).');
                }
                const dggAgendaAtiva = $('arc-dgg-agenda-ativa').checked;
                const dggAgendaHora = $('arc-dgg-agenda-hora').value;
                const dggAgendaVezes = Math.max(1, Math.min(20, Math.trunc(Number($('arc-dgg-agenda-vezes').value) || 1)));
                if (dggAgendaAtiva && !horaOk(dggAgendaHora)) {
                    throw new Error('Informe o horário da DG em Grupo automática no formato HH:MM.');
                }
                const diariasAgendaAtiva = $('arc-diarias-agenda-ativa').checked;
                const diariasAgendaHora = $('arc-diarias-agenda-hora').value;
                if (diariasAgendaAtiva && !horaOk(diariasAgendaHora)) {
                    throw new Error('Informe o horário das Diárias automáticas no formato HH:MM.');
                }
                let faixasNovas = null, bossNovos = null;
                if (modo === 'chefesXP') {
                    faixasNovas = coletarFaixasChefe(dim.ativo);
                    bossNovos = dim.ativo ? (cfg.chefesPorBoss || []) : coletarBossChefe();
                }
                runtime.core.cfg.entrarBaixaVida = $('arc-chefesxp-baixa-vida').checked;
                if ($('arc-up-evoluirTier')) runtime.core.cfg.evoluirTier = $('arc-up-evoluirTier').checked;
                runtime.core.salvarConfig?.();
                runtime.salvar({
                    alternarMina: $('arc-min-srv').checked, servidorMineracaoDiferente: $('arc-min-srv-dif').checked, consertarPicareta: $('arc-reparo').checked,
                    nivelMaxMinerio: $('arc-min-nivel').value,
                    campos,
                    grupo: $('arc-up-grupo').checked,
                    ptFixa: $('arc-up-ptFixa').checked,
                    ptFixaNomes: (() => {
                        const el = $('arc-up-ptFixaNomes');
                        if (!el) return Array.isArray(cfg.ptFixaNomes) && cfg.ptFixaNomes.length ? cfg.ptFixaNomes : ['Caio', 'VIRUS', '3nvull', 'Unm4ker'];
                        const vistos = new Set(), nomes = [];
                        for (const item of String(el.value || '').split(/[,;\n]+/)) {
                            const nome = item.trim().slice(0, 24), chave = nome.toLowerCase();
                            if (!nome || vistos.has(chave)) continue;
                            vistos.add(chave); nomes.push(nome);
                            if (nomes.length >= 16) break;
                        }
                        return nomes;
                    })(),
                    criarGrupo: $('arc-up-criarGrupo').checked,
                    trocarServidor: $('arc-up-trocarServidor').checked,
                    combateCampo: $('arc-up-combateCampo').checked,
                    presetFarm: ['upar','chefesXP'].includes(modo)&&!$('arc-farm-plano').disabled?$('arc-farm-plano').value:cfg.presetFarm, comprarFerro: $('arc-min-ferro').checked, modo: $('arc-modo-escolha').value, dungeon: $('arc-modo-dg').value,
                    dgGrupoLider: $('arc-dgg-lider').checked, dgGrupoCompleto: !$('arc-dgg-lider').checked && $('arc-dgg-completo').checked,
                    dgGrupoNomes: normalizarNomes($('arc-dgg-nomes').value), dgGrupoTam: +$('arc-dgg-tam').value,
                    mapa, anteriores: $('arc-modo-offset').value, pararReliquia: $('arc-modo-reliquia').checked,
                    limiteMapa: $('arc-modo-limite').value,
                    ...(modo === 'chefesXP' ? {
                        chefesFaixas: faixasNovas, chefesPorBoss: bossNovos,
                        chefesInicio: faixasNovas[0]?.inicio || '', chefesFim: faixasNovas[0]?.fim || '',
                        chefesDinamico: dim.ativo, chefesDinamicoMin: dim.unidades * 30,
                        chefesDinamicoDistribuicao: dim.distribuicao,
                    } : {}),
                    chefesXPForaPepita: $('arc-chefesxp-pepita-fora').checked,
                    dgGrupoAgendaAtiva: dggAgendaAtiva,
                    dgGrupoAgendaHora: dggAgendaHora || cfg.dgGrupoAgendaHora || '20:00',
                    dgGrupoAgendaVezes: dggAgendaVezes,
                    diariasAgendaAtiva, diariasAgendaHora: diariasAgendaHora || cfg.diariasAgendaHora || '08:00',
                    builds: { ...cfg.builds, [$('arc-modo-escolha').value]: +$('arc-modo-build').value } });
                runtime.encerrarAuditoria?.();
                location.reload();
            } catch (e) {
                $('arc-modo-mensagem').textContent = e.message;
                // 3.43.38: o Play/LIGADO não pode mais ficar preso "desligado" em silêncio se o Aplicar falhar.
                try { localStorage.removeItem('arcCompletoAgendaRetomar'); } catch (_) {}
                runtime.log?.('Modo: ' + e.message);
            }
        });
        $('arc-modo-encerrar').addEventListener('click', () => {
            runtime.pausar();
            const salvo = runtime.encerrarAuditoria?.();
            $('arc-modo-mensagem').textContent = salvo ? 'Sessão encerrada. Relatório final solicitado ao navegador.' : 'Bot pausado. Sem sessão de auditoria ativa.';
        });
        function atualizarEstado() {
            preencherDgs();
            const atividade = runtime.atividadeAtual();
            const motor = runtime.motores[atividade];
            const mostrarAtividade = (cfg.modo === 'diarias' && atividade !== 'diarias') || (cfg.modo === 'pepita' && atividade === 'pesca');
            $('arc-modo-atual').textContent = runtime.MODOS[cfg.modo] + (mostrarAtividade ? ' → ' + (runtime.MODOS[atividade] || atividade) : '') + (runtime.farmPocoesAtiva?.() ? ' → Farmar poções' : '') + ' · ' + (runtime.core.cfg.ligado ? 'ligado' : 'pausado') + (motor?.resumo ? ' · ' + motor.resumo() : '');
            $('arc-modo-build-atual').textContent = cfg.modo === 'sobrevivencia' ? 'Sem troca de build.' : cfg.modo === 'diarias'
                ? `Build por fase: Pescaria ${cfg.builds.pesca} · Dungeon ${cfg.builds.dungeon} · Mineração/pepitas ${cfg.builds.pepita}`
                : `Build exigida: Build ${runtime.buildNecessaria()} · troca automática em Menu → Habilidades`;
            const alvo = runtime.selecionarMapa(mapas, runtime.motores.mapa?.nivel() || 0);
            $('arc-modo-alvo-atual').textContent = 'Alvo salvo: ' + (alvo ? 'Chefe de ' + alvo[1] : 'aguardando nível/mapa válido');
            $('arc-modo-diario').textContent = `Hoje em Brasília: ${runtime.chefesMapaHoje()}/${cfg.limiteMapa || '∞'} chefes de mapa · reset 00:00`;
            const resDgg = $('arc-dgg-agenda-resumo');
            if (resDgg) resDgg.textContent = cfg.dgGrupoAgendaAtiva
                ? (runtime.dgGrupoAgendaHoje?.()
                    ? 'DG em Grupo automática: hoje já executada · próxima amanhã às ' + cfg.dgGrupoAgendaHora
                    : 'DG em Grupo automática: agendada para ' + cfg.dgGrupoAgendaHora + ' · ' + (cfg.dgGrupoAgendaVezes || 1) + ' DG(s) completa(s).')
                : '';
            const resDiarias = $('arc-diarias-agenda-resumo');
            if (resDiarias) resDiarias.textContent = cfg.diariasAgendaAtiva
                ? (runtime.diariasAgendaHoje?.()
                    ? 'Diárias automáticas: hoje já executada · próxima amanhã às ' + cfg.diariasAgendaHora
                    : 'Diárias automáticas: agendada para ' + cfg.diariasAgendaHora + ' (Brasília).')
                : '';
            $('arc-chefesxp-baixa-vida-resultado').textContent = textoEntradaBaixaVida(runtime.core.entradaBaixaVida?.());
        }
        // Mostra a escolha de função logo ao abrir o painel.
        bot.querySelectorAll('.aba').forEach(el => el.classList.toggle('on', el === aba));
        bot.querySelectorAll('.pag').forEach(el => el.classList.toggle('on', el === pagina));
        atualizarEscolha(); atualizarEstado(); desenharModelo(); setInterval(atualizarEstado, 2000);
    }
    return { montar, textoEntradaBaixaVida };
});
