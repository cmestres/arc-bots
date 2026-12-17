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
            <label class="lin">Chefe <select id="arc-modo-alvo"><option value="nivel">Pelo nível do herói</option><option value="fixo">Escolher mapa</option></select></label>
            <label class="lin" id="arc-modo-offset-linha">Mapas anteriores <input id="arc-modo-offset" type="number" min="0" max="99" style="width:60px"></label>
            <label class="lin" id="arc-modo-fixo-linha">Mapa <select id="arc-modo-fixo" style="max-width:210px"></select></label>
            <p>0 = o mais forte pela faixa de nível; 1 = o anterior; 2 = dois antes. A liberação do chefe continua sendo validada pelo jogo.</p>
            <p id="arc-modo-alvo-atual"></p>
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
        for (const [id, nome] of Object.entries(runtime.MODOS)) opcao($('arc-modo-escolha'), id, nome);
        for (const dg of runtime.motores.dungeon?.dungeons || []) opcao($('arc-modo-dg'), dg.id, dg.nome);
        const mapas = runtime.motores.mapa?.mapas || [];
        for (const m of mapas) opcao($('arc-modo-fixo'), m[0], m[1] + ' · Nv ' + m[2]);
        const cfg = runtime.config;
        $('arc-modo-escolha').value = cfg.modo;
        $('arc-modo-dg').value = cfg.dungeon;
        $('arc-modo-reliquia').checked = cfg.pararReliquia;
        $('arc-modo-alvo').value = cfg.mapa ? 'fixo' : 'nivel';
        $('arc-modo-fixo').value = cfg.mapa || mapas[0]?.[0] || '';
        $('arc-modo-offset').value = cfg.anteriores;
        const descricoes = {
            globais: 'Entra nos favoritos dos chefes globais, com o fluxo já existente.',
            upar: 'Caça e troca de mapa pelo nível. Usa os atalhos de skills e buffs de Ajustes, para qualquer classe. Mantém atributos, habilidades aprendidas, equipamentos e barra atuais.',
            dungeon: 'Repete a dungeon mapeada até acabar as chaves ou atingir a condição de parada. Rotas e mecânicas vêm do bot de Dungeons.',
            mapa: 'Repete o chefe do mapa escolhido. Usa o combate e as poções compartilhados.',
        };
        function atualizarEscolha() {
            const modo = $('arc-modo-escolha').value;
            $('arc-modo-dungeon').hidden = modo !== 'dungeon'; $('arc-modo-mapa').hidden = modo !== 'mapa';
            $('arc-modo-descricao').textContent = descricoes[modo];
            const fixo = $('arc-modo-alvo').value === 'fixo';
            $('arc-modo-offset-linha').hidden = fixo; $('arc-modo-fixo-linha').hidden = !fixo;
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
                runtime.salvar({ modo: $('arc-modo-escolha').value, dungeon: $('arc-modo-dg').value,
                    mapa, anteriores: $('arc-modo-offset').value, pararReliquia: $('arc-modo-reliquia').checked });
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
            const motor = runtime.motores[cfg.modo];
            $('arc-modo-atual').textContent = runtime.MODOS[cfg.modo] + ' · ' + (runtime.core.cfg.ligado ? 'ligado' : 'pausado') + (motor?.resumo ? ' · ' + motor.resumo() : '');
            const alvo = runtime.selecionarMapa(mapas, runtime.motores.mapa?.nivel() || 0);
            $('arc-modo-alvo-atual').textContent = 'Alvo salvo: ' + (alvo ? 'Chefe de ' + alvo[1] : 'aguardando nível/mapa válido');
        }
        // Mostra a escolha de função logo ao abrir o painel.
        bot.querySelectorAll('.aba').forEach(el => el.classList.toggle('on', el === aba));
        bot.querySelectorAll('.pag').forEach(el => el.classList.toggle('on', el === pagina));
        atualizarEscolha(); atualizarEstado(); setInterval(atualizarEstado, 2000);
    }
    return { montar };
});
