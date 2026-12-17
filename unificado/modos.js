(function (factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else globalThis.ARCCompletoModos = api;
})(function () {
    'use strict';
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
          <div id="arc-modo-dungeon">
            <label class="lin">Dungeon <select id="arc-modo-dg"></select></label>
            <label><input type="checkbox" id="arc-modo-reliquia"> Parar com os materiais da relíquia</label>
          </div>
          <div id="arc-modo-mapa">
            <input id="arc-modo-alvo" type="hidden" value="fixo">
            <input id="arc-modo-offset" type="hidden" value="0">
            <label class="lin" id="arc-modo-fixo-linha">Mapa <select id="arc-modo-fixo" style="max-width:210px"></select></label>
            <p id="arc-modo-alvo-atual"></p>
          </div>
          <div id="arc-modo-pocoes">
            <label class="lin">Mapa de farm <select id="arc-modo-pocoes-mapa" style="max-width:210px"></select></label>
            <p>Caça neste mapa até ter 500 poções de vida, mana e resistência; depois pausa.</p>
          </div>
          <label class="lin">Build deste modo <select id="arc-modo-build"><option value="1">Build 1</option><option value="2">Build 2</option><option value="3">Build 3 (VIP)</option></select></label>
          <p id="arc-modo-build-atual"></p>
          <div id="arc-rotina-controles">
          <div class="sec">Rotina</div>
          <label class="lin">Chefes de mapa/dia (0 = ilimitado) <input id="arc-modo-limite" type="number" min="0" max="9999" style="width:70px"></label>
          <p id="arc-modo-diario"></p>
          <label><input type="checkbox" id="arc-agenda-ativa"> Usar agenda automática</label>
          <label class="lin">Dentro da janela <select id="arc-agenda-modo" class="arc-agenda-modo"></select></label>
          <label class="lin">Início <input id="arc-agenda-inicio" type="time"> Fim <input id="arc-agenda-fim" type="time"></label>
          <label class="lin">Fora da janela <select id="arc-agenda-fora" class="arc-agenda-modo"></select></label>
          <p id="arc-agenda-resumo"></p>
          </div>
          <p>Trocar o modo pausa o bot e recarrega o jogo. Depois use LIGADO ou F8.</p>
          <button class="bt" id="arc-modo-aplicar">Aplicar modo e recarregar</button>
          <button class="bt" id="arc-modo-encerrar">Encerrar sessão e salvar relatório</button>
          <p id="arc-modo-mensagem" role="status"></p>
          <div class="sec">Modo em execução</div><p id="arc-modo-atual"></p>
          <p>Vida: verificação e tentativa de poção a cada 100 ms. Skills/buffs: 200 ms. Respeita estoque e recargas.</p>`;
        corpo.prepend(pagina);
        const $ = id => pagina.querySelector('#' + id);
        function opcao(select, value, text, disabled = false) {
            const el = doc.createElement('option'); el.value = value; el.textContent = text; el.disabled = disabled; select.appendChild(el);
        }
        for (const [id, nome] of Object.entries(runtime.MODOS)) {
            opcao($('arc-modo-escolha'), id, nome);
            if (id !== 'rotina') pagina.querySelectorAll('.arc-agenda-modo').forEach(select => opcao(select, id, nome));
        }
        for (const dg of runtime.motores.dungeon?.dungeons || []) opcao($('arc-modo-dg'), dg.id, dg.nome);
        const mapas = runtime.motores.mapa?.mapas || [];
        for (const m of mapas) {
            opcao($('arc-modo-fixo'), m[0], m[1] + ' · Nv ' + m[2]);
            opcao($('arc-modo-pocoes-mapa'), m[0], m[1] + ' · Nv ' + m[2]);
        }
        const cfg = runtime.config;
        $('arc-modo-escolha').value = cfg.modo;
        $('arc-modo-dg').value = cfg.dungeon;
        $('arc-modo-reliquia').checked = cfg.pararReliquia;
        $('arc-modo-alvo').value = 'fixo';
        $('arc-modo-fixo').value = cfg.mapa || mapas[0]?.[0] || '';
        $('arc-modo-pocoes-mapa').value = cfg.mapaPocoes || mapas[0]?.[0] || '';
        $('arc-modo-offset').value = cfg.anteriores;
        $('arc-modo-limite').value = cfg.limiteMapa;
        $('arc-agenda-ativa').checked = cfg.agendaAtiva;
        $('arc-agenda-inicio').value = cfg.agendaInicio;
        $('arc-agenda-fim').value = cfg.agendaFim;
        $('arc-agenda-modo').value = cfg.agendaModo;
        $('arc-agenda-fora').value = cfg.agendaFora;
        const descricoes = {
            globais: 'Entra nos favoritos dos chefes globais, com o fluxo já existente.',
            upar: 'Caça e troca de mapa pelo nível. Usa os atalhos de skills e buffs de Ajustes, para qualquer classe. Mantém atributos, habilidades aprendidas, equipamentos e barra atuais.',
            pocoes: 'Caça no mapa escolhido até ter 500 poções de cada tipo e pausa. Não compra no Magnus.',
            dungeon: 'Repete a dungeon mapeada até acabar as chaves ou atingir a condição de parada. Rotas e mecânicas vêm do bot de Dungeons.',
            mapa: 'Repete o chefe do mapa escolhido. Usa o combate e as poções compartilhados.',
            pesca: 'Para a Caçada, vai à Enseada, lança, fisga e puxa somente na faixa verde. Para sem minhocas ou com mochila cheia.',
            rotina: 'Mistura atividades pela agenda. Só esta categoria troca automaticamente; a build segue a atividade em execução.',
        };
        function atualizarEscolha() {
            const modo = $('arc-modo-escolha').value;
            $('arc-modo-dungeon').hidden = modo !== 'dungeon'; $('arc-modo-mapa').hidden = modo !== 'mapa';
            $('arc-modo-pocoes').hidden = modo !== 'pocoes';
            $('arc-modo-build').value = String(cfg.builds[modo] || 1);
            $('arc-modo-build').disabled = modo === 'rotina';
            $('arc-rotina-controles').hidden = modo !== 'rotina';
            $('arc-modo-descricao').textContent = descricoes[modo];
            $('arc-modo-fixo-linha').hidden = false;
        }
        pagina.addEventListener('change', atualizarEscolha);
        // Digitar no painel não pode enviar atalhos para o jogo.
        pagina.addEventListener('keydown', e => e.stopPropagation());
        $('arc-modo-aplicar').addEventListener('click', () => {
            try {
                const fixo = $('arc-modo-alvo').value === 'fixo';
                const mapa = fixo ? $('arc-modo-fixo').value : '';
                const nivel = runtime.motores.mapa?.nivel() || 0;
                if ($('arc-modo-escolha').value === 'mapa' && mapa && !mapas.some(m => m[0] === mapa && m[2] <= nivel)) throw new Error('Esse mapa exige um nível maior.');
                const mapaPocoes = $('arc-modo-pocoes-mapa').value;
                if ($('arc-modo-escolha').value === 'pocoes' && mapaPocoes && !mapas.some(m => m[0] === mapaPocoes && m[2] <= nivel)) throw new Error('Esse mapa de farm exige um nível maior.');
                runtime.salvar({ modo: $('arc-modo-escolha').value, dungeon: $('arc-modo-dg').value,
                    mapa, mapaPocoes, anteriores: $('arc-modo-offset').value, pararReliquia: $('arc-modo-reliquia').checked,
                    limiteMapa: $('arc-modo-limite').value,
                    agendaAtiva: $('arc-agenda-ativa').checked,
                    agendaInicio: $('arc-agenda-inicio').value, agendaFim: $('arc-agenda-fim').value,
                    agendaModo: $('arc-agenda-modo').value, agendaFora: $('arc-agenda-fora').value,
                    builds: { ...cfg.builds, [$('arc-modo-escolha').value]: +$('arc-modo-build').value } });
                runtime.encerrarAuditoria?.();
                location.reload();
            } catch (e) { $('arc-modo-mensagem').textContent = e.message; }
        });
        $('arc-modo-encerrar').addEventListener('click', () => {
            runtime.pausar();
            const salvo = runtime.encerrarAuditoria?.();
            $('arc-modo-mensagem').textContent = salvo ? 'Sessão encerrada. Relatório final solicitado ao navegador.' : 'Bot pausado. Sem sessão de auditoria ativa.';
        });
        function atualizarEstado() {
            const atividade = runtime.atividadeAtual();
            const motor = runtime.motores[atividade];
            $('arc-modo-atual').textContent = runtime.MODOS[cfg.modo] + (cfg.modo === 'rotina' ? ' → ' + runtime.MODOS[atividade] : '') + ' · ' + (runtime.core.cfg.ligado ? 'ligado' : 'pausado') + (motor?.resumo ? ' · ' + motor.resumo() : '');
            $('arc-modo-build-atual').textContent = cfg.modo === 'rotina'
                ? `Build por atividade: ${runtime.MODOS[atividade]} = Build ${runtime.buildNecessaria()} · Chefes/farm ${cfg.builds.globais} · Dungeon ${cfg.builds.dungeon} · Pesca ${cfg.builds.pesca}`
                : `Build exigida: Build ${runtime.buildNecessaria()} · troca automática em Menu → Habilidades`;
            const alvo = runtime.selecionarMapa(mapas, runtime.motores.mapa?.nivel() || 0);
            $('arc-modo-alvo-atual').textContent = 'Alvo salvo: ' + (alvo ? 'Chefe de ' + alvo[1] : 'aguardando nível/mapa válido');
            $('arc-modo-diario').textContent = `Hoje em Brasília: ${runtime.chefesMapaHoje()}/${cfg.limiteMapa || '∞'} chefes de mapa · reset 00:00`;
            $('arc-agenda-resumo').textContent = 'Agenda: ' + runtime.resumoAgenda();
        }
        // Mostra a escolha de função logo ao abrir o painel.
        bot.querySelectorAll('.aba').forEach(el => el.classList.toggle('on', el === aba));
        bot.querySelectorAll('.pag').forEach(el => el.classList.toggle('on', el === pagina));
        atualizarEscolha(); atualizarEstado(); setInterval(atualizarEstado, 2000);
        setInterval(() => runtime.tickAgenda(), 15000);
        setTimeout(() => runtime.tickAgenda(), 2000);
    }
    return { montar };
});
