(function (factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) {
        module.exports = api;
        return;
    }
    api.iniciarGrupo(globalThis.ARCCompletoRuntime);
    let tentativas = 0, tentativasCaptcha = 0;
    // 3.28.5: o painel principal não depende mais da aba CAPTCHA. Antes, se o Observador
    // demorasse ou falhasse, Modo, Rotina, comandos e chat nunca eram montados (limite de 10 s).
    function integrarCaptchaQuandoPronto() {
        if (!api.integrarPainel(document) && ++tentativasCaptcha < 240) setTimeout(integrarCaptchaQuandoPronto, 250);
    }
    function iniciar() {
        const bot = document.querySelector('#arcbot');
        if (!bot?.querySelector('.abas') || !bot.querySelector('.corpo')) {
            if (++tentativas < 240) setTimeout(iniciar, 250);
            else console.error('[ARC Completo] painel principal não apareceu em 60 s; recarregue a página.');
            return;
        }
        api.marcarVersao(document);
        integrarCaptchaQuandoPronto();
        const runtime = globalThis.ARCCompletoRuntime;
        api.monitorarOCR(document, runtime);
        if (runtime?.core) {
            if (localStorage.getItem('arcCompletoAgendaRetomar') === '1') {
                localStorage.removeItem('arcCompletoAgendaRetomar');
                runtime.core.retomar?.();
            }
            // 3.43.161: Diárias agendadas recarregam a página para trocar de modo e voltar depois.
            runtime.aoVoltarDiarias = () => { try { location.reload(); } catch (_) {} };
            if (localStorage.getItem('arcDiariasAgendaRetomar') === '1') {
                localStorage.removeItem('arcDiariasAgendaRetomar');
                runtime.core.retomar?.();
            }
            // 3.43.173: DG em Grupo agendada recarrega para trocar de modo e volta depois.
            runtime.aoVoltarDgGrupo = () => { try { location.reload(); } catch (_) {} };
            if (localStorage.getItem('arcDgGrupoAgendaRetomar') === '1') {
                localStorage.removeItem('arcDgGrupoAgendaRetomar');
                runtime.core.retomar?.();
            }
            if (localStorage.getItem('arcChefesPepitaRetomar') === '1') {
                localStorage.removeItem('arcChefesPepitaRetomar');
                runtime.core.retomar?.();
            }
        }
        globalThis.ARCCompletoModos?.montar(document, runtime);
        api.integrarFarmPocoes(document, runtime);
        integrarChatQuandoPronto();
        api.integrarComandos(document);
        api.iniciarComandos(document);
        api.monitorarAtividade(document);
        api.iniciarDiarias(document, runtime);
        api.protegerDiscord(document, runtime);
        api.aceitarCookiesQuandoAparecer(document, runtime);
        api.silenciarMonitorFps(document);
        api.iniciarVigia(document, runtime);
        const iniciarOCR = () => {
            if (api.aplicarModoPendente(document, globalThis.ARCCompletoRuntime)) return;
            // 3.43.44: confere uma vez por ativação do bot se a barra de skills segue o preset
            // (ajusta sozinha se a chave estiver ligada). Não fica verificando a cada ciclo.
            try {
                const p = globalThis.ARCCompletoFarm?.conferirBarraAoIniciar?.(runtime, m => runtime?.log?.(m));
                if (p && typeof p.catch === 'function') p.catch(() => {});
            } catch (_) {}
            if (runtime?.config.modo === 'sobrevivencia') return;
            api.verificarERetomarOCR(document, runtime);
        };
        if (globalThis.ARCCompletoRuntime) {
            globalThis.ARCCompletoRuntime.aoLigar = iniciarOCR;
            if (globalThis.ARCCompletoRuntime.core?.cfg.ligado) iniciarOCR();
        } else document.querySelector('#arcbot-liga')?.addEventListener('click', iniciarOCR);
    }
    let tentativasChat = 0;
    function integrarChatQuandoPronto() {
        if (!api.integrarChat(document) && ++tentativasChat < 40) setTimeout(integrarChatQuandoPronto, 250);
    }
    setTimeout(iniciar, 0);
})(function () {
    'use strict';
    const VERSAO = '3.43.0';
    const CONTROLES_OCULTOS = new Set([
        'Chave do OCR (opcional)', 'Iniciar automático', 'Iniciar com resposta manual',
        'Pausar', 'Retomar', 'Encerrar',
        'Exportar JSON', 'Exportar imagem', 'Restaurar configuração anterior',
    ]);
    try { localStorage.setItem('vtVersaoLive', VERSAO); } catch (_) {}
    // 3.43.124: o bot lê textos em português (Nv, Pts. rest., mapas); se o jogo abrir em outro
    // idioma (ex.: tela de seleção de servidor em inglês), força pt e recarrega uma única vez.
    try {
        if ((localStorage.getItem('arc_lang_jogo') || 'pt') !== 'pt') {
            localStorage.setItem('arc_lang_jogo', 'pt');
            setTimeout(() => { try { location.reload(); } catch (_) {} }, 600);
        }
    } catch (_) {}

    function atualizarSaude(doc, pronto, mensagem) {
        const el = doc.querySelector('#arc-ocr-saude-valor');
        if (el) {
            el.textContent = mensagem;
            el.style.color = pronto ? '#4cd07d' : '#ff8a80';
        }
        return pronto;
    }

    async function diagnosticarAcessoOCR(doc) {
        const permissoes = doc.defaultView?.navigator?.permissions;
        if (permissoes) {
            for (const name of ['loopback-network', 'local-network-access']) {
                try {
                    const { state } = await permissoes.query({ name });
                    if (state === 'denied') return 'acesso local bloqueado pelo navegador';
                    if (state === 'prompt') return 'acesso local pendente de permissão';
                    if (state === 'granted') break;
                } catch { /* A versão do navegador pode não reconhecer este nome. */ }
            }
        }
        return 'sem conexão com o serviço local';
    }

    function verificarOCR(doc = document) {
        return new Promise((resolve) => {
            GM_xmlhttpRequest({
                method: 'GET', url: 'http://127.0.0.1:8765/health', timeout: 3000,
                onload: (resposta) => {
                    try {
                        const data = JSON.parse(resposta.responseText);
                        const pronto = resposta.status === 200 && data.status === 'ready' && data.auth_required === false;
                        resolve(atualizarSaude(doc, pronto, pronto ? 'pronto, sem chave' : 'serviço incompatível'));
                    } catch (e) {
                        resolve(atualizarSaude(doc, false, 'resposta inválida'));
                    }
                },
                onerror: async () => resolve(atualizarSaude(doc, false, await diagnosticarAcessoOCR(doc))),
                ontimeout: () => resolve(atualizarSaude(doc, false, 'sem resposta')),
            });
        });
    }

    function marcarVersao(doc = document) {
        const bot = doc.querySelector('#arcbot');
        const titulo = bot?.querySelector('.tit'), versao = bot?.querySelector('.ver');
        if (titulo) titulo.textContent = 'ARCBOT SUPREME';
        if (versao) versao.textContent = 'v' + VERSAO;
    }

    function integrarPainel(doc = document) {
        if (doc.querySelector('#arc-captcha-unificado')) return true;
        const bot = doc.querySelector('#arcbot');
        const auditoria = doc.querySelector('#arc-audit-captcha');
        if (!bot || !auditoria || !auditoria.children[1]) return false;
        const abas = bot.querySelector('.abas');
        const corpo = bot.querySelector('.corpo');
        if (!abas || !corpo) return false;

        marcarVersao(doc);

        const aba = doc.createElement('button');
        aba.className = 'aba';
        aba.dataset.p = 'captcha';
        aba.textContent = 'CAPTCHA';
        abas.appendChild(aba);

        const pagina = doc.createElement('div');
        pagina.className = 'pag';
        pagina.dataset.p = 'captcha';
        pagina.id = 'arc-captcha-unificado';
        const secao = doc.createElement('div');
        secao.className = 'sec';
        secao.textContent = auditoria.querySelector('strong')?.textContent || 'Auditoria de CAPTCHA';
        pagina.appendChild(secao);
        const saude = doc.createElement('div');
        saude.className = 'lin';
        saude.innerHTML = '<span>OCR local</span><span id="arc-ocr-saude-valor">verificando…</span>';
        pagina.appendChild(saude);
        const conteudo = auditoria.children[1];
        conteudo.hidden = false;
        conteudo.querySelectorAll('button').forEach((botao) => {
            if (CONTROLES_OCULTOS.has(botao.textContent)) botao.style.display = 'none';
        });
        pagina.appendChild(conteudo);
        corpo.appendChild(pagina);
        auditoria.remove();
        return true;
    }

    function integrarFarmPocoes(doc, runtime) {
        const select = doc.querySelector('#arc-farm-pocoes-mapa');
        const botao = doc.querySelector('#arc-farm-pocoes-salvar');
        const agora = doc.querySelector('#arc-farm-pocoes-agora');
        const texto = doc.querySelector('#arc-farm-pocoes-spot');
        if (!select || !botao || !runtime?.core) return false;
        if (select.dataset.pronto) return true;
        const cfg = runtime.core.cfg, mapas = runtime.motores.mapa?.mapas || [];
        const salvar = () => runtime.core.salvarConfig?.();
        const desenhar = () => {
            select.value = cfg.farmPocoesMapa || mapas[0]?.[0] || '';
            const spot = cfg.farmPocoesSpot;
            const mapa = spot && mapas.find(m => m[0] === spot.mapa);
            texto.textContent = spot && mapa ? `Spot salvo: ${mapa[1]} · ${spot.x},${spot.y} · também usado no Upar/misto deste mapa` : 'Nenhum spot salvo; o bot escolhe um automaticamente.';
        };
        for (const m of mapas) {
            const opcao = doc.createElement('option'); opcao.value = m[0]; opcao.textContent = `${m[1]} · Nv ${m[2]}`; select.appendChild(opcao);
        }
        select.onchange = () => {
            if (cfg.farmPocoesSpot?.mapa !== select.value) cfg.farmPocoesSpot = null;
            cfg.farmPocoesMapa = select.value; salvar(); desenhar();
        };
        botao.onclick = () => {
            const atual = doc.querySelector('.rmp-mini')?.textContent || '';
            const coordenada = atual.match(/(\d+)\s*,\s*(\d+)/);
            const nome = atual.replace(/^[\d,\s]+/, '').trim();
            const mapa = mapas.find(m => nome.includes(m[1]));
            if (!coordenada || !mapa) { texto.textContent = 'Abra o mapa e fique no spot desejado antes de salvar.'; return; }
            cfg.farmPocoesMapa = mapa[0];
            cfg.farmPocoesSpot = { mapa: mapa[0], x: +coordenada[1], y: +coordenada[2] };
            salvar(); desenhar();
            runtime.log(`Spot de farm salvo: ${mapa[1]} · ${coordenada[1]},${coordenada[2]}`);
        };
        select.dataset.pronto = '1'; desenhar();
        if (agora) agora.onclick = () => {
            if (!runtime.iniciarFarmPocoes()) texto.textContent = 'Ative Farmar poções em Funções e ligue o bot para iniciar.';
            else texto.textContent = 'Farm iniciado; a atividade anterior será retomada em 500/500/500.';
        };
        return true;
    }

    function aplicarModoPendente(doc, runtime) {
        const selecionado = doc.querySelector('#arc-modo-escolha')?.value;
        const aplicar = doc.querySelector('#arc-modo-aplicar');
        if (!runtime || !selecionado || !aplicar) return false;
        const cfg = runtime.config;
        const mudou = (id, salvo, ler = (el) => el.value) => {
            const el = doc.querySelector('#' + id);
            return !!el && ler(el) !== salvo;
        };
        const numero = (el) => Number(el.value);
        const marcado = (el) => el.checked;
        const nomesFixa = (v) => (Array.isArray(v) ? v : String(v || '').split(/[,;\n]+/))
            .map(s => String(s || '').trim().toLowerCase()).filter(Boolean).join('|');
        const alvo = doc.querySelector('#arc-modo-alvo')?.value;
        const mapa = alvo === 'fixo' ? doc.querySelector('#arc-modo-fixo')?.value || '' : '';
        const campo = cfg.campos?.[selecionado] || {modo:'automatico',mapa:''};
        const usaCampo = ['upar','chefesXP'].includes(selecionado);
        const campoFixo = doc.querySelector('#arc-campo-modo')?.value === 'fixo';
        // 3.43.36: faixas múltiplas e horário por nome de chefe. Os campos ocultos JSON são a fonte
        // da verdade; se não existirem (versão antiga do painel/teste), cai no par simples antigo.
        const faixasCfg = Array.isArray(cfg.chefesFaixas) && cfg.chefesFaixas.length
            ? cfg.chefesFaixas.map(f => ({ inicio: f.inicio, fim: f.fim }))
            : ((cfg.chefesInicio && cfg.chefesFim) ? [{ inicio: cfg.chefesInicio, fim: cfg.chefesFim }] : []);
        const bossCfg = [];
        for (const b of (Array.isArray(cfg.chefesPorBoss) ? cfg.chefesPorBoss : []))
            for (const f of (b.faixas || [])) bossCfg.push({ nome: b.nome, inicio: f.inicio, fim: f.fim });
        const elFaixas = doc.querySelector('#arc-chefesxp-faixas-json');
        const elBoss = doc.querySelector('#arc-chefesxp-boss-json');
        const elDinHoras = doc.querySelector('#arc-chefesxp-dinamico-horas');
        const dinHoras = (() => {
            if (!elDinHoras) return null;
            const n = Math.round(Number(String(elDinHoras.value || '').replace(',', '.')) * 2);
            return Number.isFinite(n) ? n * 30 : null;
        })();
        const dinDist = ['padrao', 'semMadrugada', 'aleatorio'].includes(cfg.chefesDinamicoDistribuicao)
            ? cfg.chefesDinamicoDistribuicao : 'padrao';
        const pendente = selecionado !== cfg.modo || (selecionado === 'mapa' && mapa !== (cfg.mapa || ''))
            || (usaCampo && (mudou('arc-campo-modo',campo.modo) || (campoFixo && mudou('arc-campo-fixo',campo.mapa))))
            || (usaCampo && !doc.querySelector('#arc-farm-plano')?.disabled && mudou('arc-farm-plano', cfg.presetFarm))
            || (usaCampo && (mudou('arc-up-grupo', !!cfg.grupo, marcado)
                || mudou('arc-up-ptFixa', !!cfg.ptFixa, marcado)
                || mudou('arc-up-ptFixaNomes', nomesFixa(cfg.ptFixaNomes), el => nomesFixa(el.value))
                || mudou('arc-up-criarGrupo', !!cfg.criarGrupo, marcado)
                || mudou('arc-up-trocarServidor', !!cfg.trocarServidor, marcado)
                || mudou('arc-up-combateCampo', !!cfg.combateCampo, marcado)))
            || (['mineracao','pepita','chefesMineracao'].includes(selecionado) && (mudou('arc-min-srv', cfg.alternarMina!==false, marcado)
                || mudou('arc-min-srv-dif', cfg.servidorMineracaoDiferente!==false, marcado)
                || mudou('arc-reparo', !!cfg.consertarPicareta, marcado)))
            || (selecionado === 'chefesXP' && mudou('arc-chefesxp-baixa-vida', !!runtime.core?.cfg?.entrarBaixaVida, marcado))
            || (selecionado === 'chefesXP' && (
                mudou('arc-chefesxp-dinamico', !!cfg.chefesDinamico, marcado)
                || (elDinHoras && dinHoras !== (cfg.chefesDinamicoMin || 240))
                || mudou('arc-chefesxp-dinamico-sem-madrugada', dinDist === 'semMadrugada', marcado)
                || mudou('arc-chefesxp-dinamico-aleatorio', dinDist === 'aleatorio', marcado)
                || mudou('arc-chefesxp-pepita-fora', cfg.chefesXPForaPepita !== false, marcado)
                || (elFaixas ? ((elFaixas.value || '') !== JSON.stringify(faixasCfg))
                          : (mudou('arc-chefesxp-inicio', cfg.chefesInicio || '') || mudou('arc-chefesxp-fim', cfg.chefesFim || '')))
                || (elBoss ? ((elBoss.value || '') !== JSON.stringify(bossCfg)) : false)))
            || mudou('arc-min-ferro', !!cfg.comprarFerro, marcado)
            || mudou('arc-modo-dg', cfg.dungeon)
            || mudou('arc-modo-offset', cfg.anteriores, numero)
            || mudou('arc-modo-limite', cfg.limiteMapa, numero)
            || mudou('arc-modo-reliquia', cfg.pararReliquia, marcado)
            || mudou('arc-modo-build', String(cfg.builds?.[selecionado] || 1), (el) => String(el.value))
            || mudou('arc-dgg-agenda-ativa', !!cfg.dgGrupoAgendaAtiva, marcado)
            || mudou('arc-dgg-agenda-hora', cfg.dgGrupoAgendaHora || '20:00')
            || mudou('arc-dgg-agenda-vezes', String(cfg.dgGrupoAgendaVezes || 1), (el) => String(el.value));
        if (!pendente) return false;
        runtime.pausar();
        // 3.43.36: clique DOM no próprio botão (síncrono e sem depender da coordenada do painel/AHK).
        // Antes o clique físico podia cair fora do botão quando o painel estava rolado, e o modo
        // pendente ficava preso: cada LIGADO pausava e recarregava de novo, voltando ao modo salvo.
        // 3.43.38: quem clicou em LIGADO/Play quer o bot rodando; o recarregamento retoma sozinho
        // (se o Aplicar falhar na validação, o painel limpa a marca e mostra o erro no log).
        try { localStorage.setItem('arcCompletoAgendaRetomar', '1'); } catch (_) {}
        // 3.43.63: clique físico (isTrusted=true) quando o jogo está em foco; o jogo registra cliques
        // sintéticos no log de ações como real:0.
        const vta = globalThis.VTAHK;
        if (vta && typeof vta.clique === 'function') vta.clique(aplicar);
        else aplicar.click();
        return true;
    }

    function iniciarAutomaticoSeNecessario(doc = document, storage = localStorage) {
        const estadosAtivos = ['rodando', 'captcha_detectado', 'ocr_em_andamento', 'resposta_enviada', 'aguardando_resultado', 'aguardando_novo_captcha', 'cancelando_chefe'];
        let run = null;
        try { run = JSON.parse(storage.getItem('arcAuditoriaCaptchaRun') || 'null'); } catch (e) { return false; }
        if (run && estadosAtivos.includes(run.estado)) return false;
        const botao = [...doc.querySelectorAll('#arc-captcha-unificado button')].find((el) => el.textContent === 'Iniciar automático');
        if (!botao) return false;
        // O botão fica oculto na aba CAPTCHA (display:none); sem retângulo, o clique físico do AHK
        // não acontecia e a sessão automática continuava encerrada. Chama o início direto para
        // não gerar click sintético (isTrusted=false = real:0 no acoes_log.js do jogo).
        const iniciarDireto = globalThis.arcCaptchaIniciarAuto;
        if (typeof iniciarDireto === 'function') iniciarDireto();
        else if (typeof botao.click === 'function') botao.click();
        else VTAHK.clique(botao);
        return true;
    }

    async function verificarERetomarOCR(doc = document, runtime = globalThis.ARCCompletoRuntime, storage = localStorage) {
        if (!await verificarOCR(doc)) return false;
        // Releia após a resposta. O usuário pode ter desligado ou trocado de atividade.
        if (!doc.querySelector('#arcbot-liga')?.classList.contains('on')) return false;
        if (runtime && !runtime.core?.cfg?.ligado) return false;
        if (runtime?.config?.modo === 'sobrevivencia' || runtime?.atividadeAtual?.() === 'sobrevivencia') return false;
        return iniciarAutomaticoSeNecessario(doc, storage);
    }

    function monitorarOCR(doc = document, runtime = globalThis.ARCCompletoRuntime) {
        verificarOCR(doc);
        return setInterval(() => verificarERetomarOCR(doc, runtime), 10000);
    }

    // Estilo do Alerta de Chat quando ele mora dentro do painel principal.
    // Tudo prefixado com #arcbot #arcchat para vencer o CSS solto dos dois módulos
    // e deixar a aba com a mesma cara das outras (dourado, cantos e espaçamentos do bot).
    const CSS_CHAT = `
#arcbot #arcchat{position:static;width:auto;background:none;border:0;border-radius:0;box-shadow:none;color:inherit;font:inherit;user-select:none}
#arcbot #arcchat .hd{display:flex;align-items:center;gap:8px;padding:8px 10px;margin-bottom:8px;border:0;border-radius:10px;background:rgba(255,255,255,.04);cursor:default}
#arcbot #arcchat .hd .tt{flex:1;font-weight:600;color:#e9e4d8}#arcbot #arcchat .hd .tt small{font-size:10px;opacity:.5;color:inherit}
#arcbot #arcchat .hd .dot{width:8px;height:8px;background:#777;box-shadow:none}
#arcbot #arcchat.on .hd .dot{background:#4cd07d;box-shadow:0 0 8px #4cd07d}
#arcbot #arcchat .ib[data-a="min"]{display:none}
#arcbot #arcchat .ib[data-a="liga"]{all:unset;cursor:pointer;font-weight:700;font-size:11px;padding:3px 10px;border-radius:999px;letter-spacing:.4px;background:#5a2323;color:#ffd9d9;box-shadow:0 0 0 1px #8a3434 inset}
#arcbot #arcchat .ib[data-a="liga"]::after{content:" DESLIGADO"}
#arcbot #arcchat.on .ib[data-a="liga"]{background:#1f7a3f;color:#fff;box-shadow:0 0 0 1px #2fa35a inset}
#arcbot #arcchat.on .ib[data-a="liga"]::after{content:" LIGADO"}
#arcbot #arcchat .bd,#arcbot #arcchat.min .bd{display:flex;flex-direction:column;gap:6px;padding:0;max-height:none;overflow:visible}
#arcbot #arcchat .sec{margin:6px 0 0;font-size:10px;letter-spacing:.8px;text-transform:uppercase;color:#d6ae5a;opacity:.85}
#arcbot #arcchat .row{display:flex;gap:6px;align-items:center}
#arcbot #arcchat input[type=text]{width:100%;background:#23212b;border:1px solid #3d3a47;color:#eee;border-radius:7px;padding:4px 7px;font:inherit;user-select:text}
#arcbot #arcchat input[type=text]:focus{outline:1px solid #d6ae5a;border-color:#3d3a47}
#arcbot #arcchat input.num{width:52px;text-align:center}
#arcbot #arcchat .bt{all:unset;cursor:pointer;padding:5px 10px;border-radius:8px;background:rgba(214,174,90,.2);color:#f6e2ad;font-size:11px;text-align:center;white-space:nowrap}
#arcbot #arcchat .bt:hover{background:rgba(214,174,90,.32)}
#arcbot #arcchat .bt.sec{margin:0;font-size:11px;letter-spacing:0;text-transform:none;opacity:1;background:rgba(255,255,255,.07);color:#ddd}
#arcbot #arcchat .chips{display:flex;flex-wrap:wrap;gap:4px}
#arcbot #arcchat .chip{background:rgba(214,174,90,.14);border:1px solid rgba(214,174,90,.4);color:#f6e2ad;padding:1px 3px 1px 8px}
#arcbot #arcchat .chip.cz{background:rgba(255,255,255,.05);border-color:#3d3a47;color:#ddd}
#arcbot #arcchat .vazio{opacity:.5;font-style:italic;font-size:11px}
#arcbot #arcchat .seg{display:flex;gap:4px;padding:3px;border:0;border-radius:10px;background:rgba(255,255,255,.04)}
#arcbot #arcchat .seg button{all:unset;flex:1;text-align:center;cursor:pointer;padding:4px 0;border-radius:8px;font-size:11px;opacity:.7}
#arcbot #arcchat .seg button.on{background:rgba(214,174,90,.22);opacity:1;color:#f6e2ad;font-weight:400}
#arcbot #arcchat details{border-top:1px solid rgba(255,255,255,.05);padding-top:6px}
#arcbot #arcchat details summary{color:#d6ae5a;font-size:10px;letter-spacing:.8px;text-transform:uppercase;opacity:.85}
#arcbot #arcchat details>div{gap:0;margin-top:4px}
#arcbot #arcchat .tg{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 2px;border-bottom:1px solid rgba(255,255,255,.05);cursor:pointer}
#arcbot #arcchat .tg small{display:block;opacity:.5;font-size:10px;color:inherit}
#arcbot #arcchat .sw{width:34px;height:18px;background:#3a3742}
#arcbot #arcchat .sw:after{top:2px;left:2px;width:14px;height:14px}
#arcbot #arcchat .sw.on{background:#2e8b57}#arcbot #arcchat .sw.on:after{left:18px}
#arcbot #arcchat details>div>.row{padding:6px 2px}
#arcbot #arcchat details>div>.sec{margin-top:8px}
#arcbot #arcchat .st{display:inline;padding:0;margin:0;background:none;border-radius:0;font-size:10.5px;opacity:.6;color:inherit}
#arcbot #arcchat .hist{gap:4px}
#arcbot #arcchat .hi{background:rgba(255,255,255,.04);border:0;border-radius:8px;padding:5px 8px;font-size:11px}
#arcbot #arcchat .hi .m{opacity:.6;font-size:10px;color:inherit}#arcbot #arcchat .hi .m b{color:#f1d48b}
#arcbot .abas{gap:1px}#arcbot .abas .aba{flex:1 1 auto;min-width:0;padding:5px 2px;font-size:10.5px;letter-spacing:-.1px;white-space:nowrap}`;

    function integrarChat(doc = document) {
        if (doc.querySelector('#arc-chat-unificado')) return true;
        const bot = doc.querySelector('#arcbot');
        const chat = doc.querySelector('#arcchat');
        if (!bot || !chat) return false;
        const abas = bot.querySelector('.abas');
        const corpo = bot.querySelector('.corpo');
        if (!abas || !corpo) return false;

        const estilo = doc.createElement('style');
        estilo.id = 'arc-chat-unificado-css';
        estilo.textContent = CSS_CHAT;
        (doc.head || corpo).appendChild(estilo);

        const aba = doc.createElement('button');
        aba.className = 'aba';
        aba.dataset.p = 'chat';
        aba.textContent = 'Chat';
        abas.appendChild(aba);

        const pagina = doc.createElement('div');
        pagina.className = 'pag';
        pagina.dataset.p = 'chat';
        pagina.id = 'arc-chat-unificado';
        // Dentro da aba o cabeçalho não arrasta: barra o arrastar do módulo antes que ele chegue lá.
        if (pagina.addEventListener) {
            pagina.addEventListener('pointerdown', (e) => {
                if (e.target.closest && e.target.closest('#arcchat .hd') && !e.target.closest('button')) e.stopPropagation();
            }, true);
        }
        pagina.appendChild(chat);
        corpo.appendChild(pagina);
        return true;
    }

    // ===================== v1.3: COMANDOS PELO CELULAR (ntfy) =====================
    // Você publica "/status", "/relatorio", "/chat" ou "/ajuda" no tópico <seu tópico>-cmd
    // e o bot responde no seu tópico de avisos de sempre. Só leitura: nenhum comando
    // liga, desliga ou mexe no personagem. Lê o que os módulos já guardam (DOM e localStorage).
    const INTERVALO_COMANDOS = 20000;
    const semAcento = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const txtEl = (doc, sel) => (doc.querySelector(sel)?.textContent || '').replace(/\s+/g, ' ').trim();
    const horaCurta = (t) => new Date(t).toTimeString().slice(0, 5);
    const numBR = (n) => Number(n || 0).toLocaleString('pt-BR');
    function lerJSON(storage, chave, padrao) {
        try { const v = storage.getItem(chave); return v ? JSON.parse(v) : padrao; } catch (e) { return padrao; }
    }
    function gmLer(chave, padrao) {
        try { return typeof GM_getValue === 'function' ? GM_getValue(chave, padrao) : padrao; } catch (e) { return padrao; }
    }
    function gmGravar(chave, valor) {
        try { if (typeof GM_setValue === 'function') GM_setValue(chave, valor); } catch (e) {}
    }
    function topicoAvisos(storage = localStorage) {
        return String((lerJSON(storage, 'arcBotCfg', {}) || {}).ntfy || '').trim();
    }
    // Os tópicos do ntfy.sh são públicos. O nome é a única proteção do controle remoto.
    function topicoSeguro(topico) {
        const t = String(topico || '');
        return t.length >= 16 && /[a-z]/i.test(t) && /\d/.test(t);
    }
    const topicoComandos = (storage = localStorage) => (topicoAvisos(storage) ? topicoAvisos(storage) + '-cmd' : '');


    // ---------- v1.4: o bot está trabalhando de verdade? ----------
    // A cada 15 s guarda uma "foto" do que muda quando o bot trabalha: onda/estado da Caçada,
    // o que ele está fazendo, chefes e prêmios do relatório, poções, último evento e o CAPTCHA.
    // Se nada mudou por muito tempo, ele está ligado mas parado.
    const PARADO_MS = 10 * 60000, CAPTCHA_PRESO_MS = 3 * 60000;
    const atividade = { ultimaMudanca: Date.now(), oQue: 'script carregado', foto: null, capDesde: 0, carregadoEm: Date.now() };
    function fotoAtividade(doc = document, storage = localStorage) {
        const rel = lerJSON(storage, 'arcBotRel', {}) || {};
        const run = lerJSON(storage, 'arcAuditoriaCaptchaRun', null);
        return {
            'Caçada': txtEl(doc, '#l-cac'),
            'estado': txtEl(doc, '#arcbot-st'),
            'chefes': String(rel.chefesTotal ?? (rel.chefes || []).length),
            'prêmios': String((rel.premios || []).length),
            'poções': txtEl(doc, '#l-pot'),
            'evento': txtEl(doc, '#arcbot-log div'),
            'CAPTCHA': run ? run.estado + ':' + run.transicaoEm : '',
        };
    }
    function registrarAtividade(doc = document, storage = localStorage, agora = Date.now()) {
        const foto = fotoAtividade(doc, storage);
        if (atividade.foto) {
            const mudou = Object.keys(foto).filter((k) => foto[k] !== atividade.foto[k]);
            if (mudou.length) {
                atividade.ultimaMudanca = agora;
                const k = mudou[0];
                atividade.oQue = k === 'Caçada' || k === 'estado' || k === 'poções' ? k + ': ' + foto[k] : k + ' mudou';
            }
        }
        atividade.foto = foto;
        const capNaTela = !!doc.querySelector('#arcbot-cap.on');
        atividade.capDesde = capNaTela ? (atividade.capDesde || agora) : 0;
    }
    const tempo = (ms) => { const s = Math.round(ms / 1000); return s < 60 ? s + ' s' : s < 3600 ? Math.round(s / 60) + ' min' : Math.floor(s / 3600) + 'h' + String(Math.round(s % 3600 / 60)).padStart(2, '0'); };
    // Veredito: TRABALHANDO, DESLIGADO, PRESO NO CAPTCHA, COM PROBLEMA ou PARADO.
    function avaliarSaude(ligado, estado, a = atividade, agora = Date.now()) {
        const parado = agora - a.ultimaMudanca;
        if (!ligado) return { ok: false, rotulo: 'DESLIGADO', detalhe: 'o botão liga está desligado' };
        if (a.capDesde && agora - a.capDesde > CAPTCHA_PRESO_MS) return { ok: false, rotulo: 'PRESO NO CAPTCHA', detalhe: 'CAPTCHA na tela há ' + tempo(agora - a.capDesde) };
        if (/^(travado|erro)/i.test(estado || '')) return { ok: false, rotulo: 'COM PROBLEMA', detalhe: estado };
        if (parado > PARADO_MS && agora - a.carregadoEm > PARADO_MS) return { ok: false, rotulo: 'PARADO', detalhe: 'ligado, mas nada mudou há ' + tempo(parado) };
        return { ok: true, rotulo: 'TRABALHANDO', detalhe: 'última atividade há ' + tempo(parado) + ' (' + a.oQue + ')' };
    }
    function saudeAtual(doc = document) {
        return avaliarSaude(!!doc.querySelector('#arcbot-liga')?.classList.contains('on'), txtEl(doc, '#arcbot-st'));
    }
    // 3.43.142: o botão flutuante/menu Discord do jogo abre uma aba nova e deixa a aba do jogo
    // oculta (a ponte AHK para de agir). Enquanto o bot está ligado, bloqueia cliques/links do Discord;
    // Ctrl+clique continua abrindo para quem quiser manualmente.
    function protegerDiscord(doc = document, runtime = globalThis.ARCCompletoRuntime) {
        const w = typeof unsafeWindow !== 'undefined' ? unsafeWindow : globalThis;
        let liberarAte = 0, ultimoAviso = 0;
        const ligado = () => { try { return !!runtime?.core?.cfg?.ligado; } catch (_) { return false; } };
        const alvoDiscord = e => {
            try {
                const el = e?.target;
                if (!el || !el.closest) return false;
                if (el.closest('.rtp-discord, a[href*="discord.gg"], a[href*="discord.com"], [aria-label="Discord"], [data-k="discord"]')) return true;
                const b = el.closest('button,a');
                return !!b && /^(?:abrir o\s+)?discord$/i.test((b.textContent || '').trim());
            } catch (_) { return false; }
        };
        const bloquear = e => {
            try {
                if (!ligado()) return;
                if (e.ctrlKey || e.metaKey || e.altKey) { liberarAte = Date.now() + 1500; return; }
                if (!alvoDiscord(e)) return;
                e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
                if (Date.now() - ultimoAviso > 30000) {
                    ultimoAviso = Date.now();
                    try { runtime?.log?.('Proteção: clique no Discord bloqueado'); } catch (_) {}
                }
            } catch (_) {}
        };
        for (const tipo of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) {
            doc.addEventListener(tipo, bloquear, true);
        }
        try {
            const original = w.open;
            if (typeof original === 'function' && !original.__arcDiscordProtegido) {
                const aberto = function (url, ...args) {
                    try {
                        if (ligado() && Date.now() > liberarAte && /discord\.(gg|com)/i.test(String(url || ''))) {
                            if (Date.now() - ultimoAviso > 30000) {
                                ultimoAviso = Date.now();
                                try { runtime?.log?.('Proteção: abertura do Discord bloqueada'); } catch (_) {}
                            }
                            return null;
                        }
                    } catch (_) {}
                    return original.apply(this, [url, ...args]);
                };
                aberto.__arcDiscordProtegido = true;
                w.open = aberto;
            }
        } catch (_) {}
    }
    // 3.43.143: o jogo injeta o modal #arcConsent ("Usamos cookies...") quando localStorage.arc_consent
    // some (perfil novo, limpeza de dados ou troca de conta) e ele cobre o canto inferior esquerdo
    // do jogo, bloqueando cliques. Aceita uma vez (persistindo arc_consent) e fica vigiando o modal.
    function aceitarCookiesQuandoAparecer(doc = document, runtime = globalThis.ARCCompletoRuntime) {
        if (!doc) return null;
        let ultimoAviso = 0;
        const aceitar = () => {
            try {
                const box = doc.getElementById('arcConsent');
                if (!box || !box.getClientRects?.().length) return;
                const botoes = [...box.querySelectorAll('button')];
                const btn = botoes.find(b => /^Aceitar\b/i.test((b.textContent || '').trim()));
                if (!btn) return;
                btn.click();
                try { localStorage.setItem('arc_consent', JSON.stringify({ v: 1, ads: true, t: Date.now() })); } catch (_) {}
                if (Date.now() - ultimoAviso > 30000) {
                    ultimoAviso = Date.now();
                    try { runtime?.log?.('Cookies: modal aceito automaticamente'); } catch (_) {}
                }
            } catch (_) {}
        };
        aceitar();
        const t = setInterval(aceitar, 1500);
        return () => clearInterval(t);
    }
    // 3.43.149: o botão "Análise" do monitor de FPS fica colado no canto superior direito; cliques
    // físicos do bot podiam abri-lo e o painel "Monitor de FPS" cobria botões importantes. Desliga
    // o clique no botão (o painel aberto é fechado pelo fecharPopups/fecharJanelasPresas).
    function silenciarMonitorFps(doc = document) {
        try {
            if (!doc || doc.getElementById('arcNoFpsBtn')) return;
            const st = doc.createElement('style');
            st.id = 'arcNoFpsBtn';
            st.textContent = '.pfm-botao{pointer-events:none!important;opacity:0!important}';
            (doc.head || doc.documentElement).appendChild(st);
        } catch (_) {}
    }
    // 3.43.135: Diárias — leva o personagem à Praça antes de cada fase (pesca, dungeon e pepitas).
    function iniciarDiarias(doc = document, runtime = globalThis.ARCCompletoRuntime) {
        if (!doc || !runtime) return null;
        const jogo = typeof unsafeWindow !== 'undefined' ? unsafeWindow : globalThis;
        let tentativaEm = 0, ultimaFase = '', avisoVaraEm = 0, avisoFalhaEm = 0, agendandoDiarias = false, agendandoDgGrupo = false, grupoPepitaEm = 0, avisoGrupoPepitaEm = 0, grupoChefesPepitaEm = 0;
        const texto = e => String(e?.innerText || e?.textContent || '').trim();
        const textoMini = () => texto(doc.querySelector('.rmp-mini')).replace(/^[\d,\s]+/, '');
        const naCidade = () => /^Praça/i.test(textoMini());
        const visivel = el => !!el && (el.getClientRects?.().length > 0 || el.offsetParent !== null);
        const clicar = el => {
            if (!visivel(el)) return false;
            try {
                if (typeof globalThis.VTAHK?.clique === 'function') { globalThis.VTAHK.clique(el); return true; }
                el.click(); return true;
            } catch (_) { return false; }
        };
        function confirmarViagem() {
            const box = doc.querySelector('#cfmBox');
            if (!visivel(box)) return false;
            if (!/praça|praca|viajar|ir para|teleport|mapa/i.test(texto(box))) return false;
            return clicar(box.querySelector('#cfmYes'));
        }
        // ARC 5.6: sair da Dungeon usa o botão .vt-dg-sair e confirma na janela #dgSairBox (.dgs-sim).
        function sairDaDungeon() {
            const dgBox = doc.querySelector('#dgSairBox');
            if (visivel(dgBox)) {
                const sim = dgBox.querySelector('.dgs-sim');
                if (clicar(sim)) return true;
            }
            const btn = [...doc.querySelectorAll('.vt-chefe-hud button')]
                .find(b => visivel(b) && /^Sair\b/i.test(texto(b)));
            return clicar(btn);
        }
        function minhocas() {
            try { const n = jogo.ArcChar?.countItems?.('minhoca'); return Number.isFinite(n) ? n : null; } catch (_) { return null; }
        }
        function temVara() {
            try {
                if (!jogo.ArcChar?.countItems) return null;
                for (const id of ['vara', 'vara_pesca', 'vara_de_pesca', 'varaPesca']) {
                    const n = jogo.ArcChar.countItems(id);
                    if (Number.isFinite(n) && n > 0) return true;
                }
                return false;
            } catch (_) { return null; }
        }
        function comprarVaraSeFaltar() {
            if (temVara() !== false) return;
            // O jogo 5.6 não expõe vara no catálogo. Se houver um botão de compra visível, compra.
            const botao = [...doc.querySelectorAll('button,[role="button"],a')].find(b =>
                b.offsetParent !== null && !b.closest('#arcbot') &&
                /(?:comprar|adquirir).*vara|vara.*(?:pesca|comprar)/i.test(texto(b) + ' ' + (b.getAttribute('aria-label') || '') + ' ' + (b.title || '')));
            if (botao && clicar(botao)) {
                if (Date.now() - avisoVaraEm > 30000) {
                    avisoVaraEm = Date.now();
                    runtime.log('Diárias · vara ausente; cliquei em comprar vara.');
                }
                return;
            }
            if (Date.now() - avisoVaraEm > 60000) {
                avisoVaraEm = Date.now();
                runtime.log('Diárias · sem vara no inventário; o jogo 5.6 não exige vara para pescar. Seguindo.');
            }
        }
        function irParaCidade() {
            const t = Date.now();
            if (t - tentativaEm < 4000) return;
            tentativaEm = t;
            try {
                const portal = jogo.ARC_PORTAL;
                if (portal?.irMapa) {
                    portal.irMapa(jogo.ARC_CASA || 'portal7');
                    runtime.status('Diárias · indo para a Praça');
                    return;
                }
            } catch (e) {
                if (t - avisoFalhaEm > 30000) {
                    avisoFalhaEm = t;
                    runtime.log('Diárias · falha ao ir para a Praça: ' + e.message);
                }
            }
            runtime.status('Diárias · abra o mapa e vá para a Praça');
        }
        function tickDiarias() {
            try {
                // 3.43.161: no horário escolhido, guarda a função atual e recarrega em Diárias.
                if (!agendandoDiarias && runtime.tickDiariasAgenda?.()) {
                    agendandoDiarias = true;
                    runtime.status?.('Diárias agendadas · iniciando');
                    location.reload();
                    return;
                }
                // 3.43.173: DG em Grupo agendada no modo de chefes. Diárias tem prioridade
                // quando as duas agendas vencem no mesmo instante; depois a DG roda.
                if (!agendandoDgGrupo && runtime.tickDgGrupoAgenda?.()) {
                    agendandoDgGrupo = true;
                    runtime.status?.('DG em Grupo agendada · iniciando');
                    location.reload();
                    return;
                }
                if (runtime.modoBase?.() === 'dgGrupo' && runtime.dgGrupoAgendaProntaParaVoltar?.() && !runtime.dgGrupoVoltando?.()) {
                    const est = runtime.motores?.dgGrupo?.estado?.();
                    if (!est || est.fase !== 'dungeon') {
                        const anterior = runtime.restaurarDgGrupoAgendada?.();
                        if (anterior) {
                            runtime.status?.('DG em Grupo agendada concluída · voltando para ' + (runtime.MODOS[anterior.modo] || anterior.modo));
                            return;
                        }
                    }
                }
                const altChefes = runtime.tickChefesXPPepita?.();
                if (altChefes) {
                    runtime.status?.(altChefes === 'iniciar' ? 'Chefes + Upar · fora do horário · iniciando pepitas' : 'Chefes + Upar · voltando dos chefes');
                    location.reload();
                    return;
                }
                // O jogo recusa troca de servidor em grupo. Nas Pepitas agendadas fora do
                // horário dos chefes, desfaz a PT antes de espalhar as VMs pelos servidores.
                if (runtime.modoBase?.() === 'pepita' && runtime.chefesXPForaPepitaEmCurso?.()) {
                    try {
                        const P = jogo.ARC_PARTY;
                        if (P?.inGroup?.()) {
                            const t = Date.now();
                            if (t - grupoChefesPepitaEm >= 1800) {
                                grupoChefesPepitaEm = t;
                                if (typeof P.leave === 'function') P.leave();
                                runtime.log?.('Chefes + Upar · saindo do grupo para minerar pepitas');
                                runtime.status?.('Chefes + Upar · saindo do grupo para as pepitas');
                            }
                            return;
                        }
                    } catch (_) {}
                }
                if (runtime.modoBase?.() !== 'diarias' || !runtime.core?.cfg?.ligado) return;
                const fase = runtime.diariasFase?.();
                if (!fase) return;
                if (fase === 'fim') { if (runtime.diariasVoltando?.()) return; runtime.diariasReiniciar?.(); return; }
                if (fase !== ultimaFase) { ultimaFase = fase; tentativaEm = 0; }
                if (runtime.diariasPronta?.(fase)) return;
                if (runtime.core.bloqueado?.()) return;
                if (!naCidade()) {
                    if (confirmarViagem()) return;
                    if (sairDaDungeon()) {
                        runtime.status('Diárias · saindo da Dungeon');
                        return;
                    }
                    if (!runtime.prepararColeta?.()) {
                        runtime.status('Diárias · parando a Caçada para ir à Praça');
                        return;
                    }
                    irParaCidade();
                    return;
                }
                if (fase === 'pesca') {
                    comprarVaraSeFaltar();
                    const n = minhocas();
                    if (n !== null && n <= 0) {
                        runtime.status('Diárias · sem minhocas · indo para a Dungeon');
                        runtime.diariasConcluir?.('pesca', 'Sem minhocas para pescar');
                        return;
                    }
                }
                // 3.43.164: em grupo o jogo recusa trocar de servidor; nas pepitas o bot precisa
                // trocar de servidor quando o Ferro da tela acaba. Sai do grupo antes de minerar.
                if (fase === 'pepita') {
                    try {
                        const P = jogo.ARC_PARTY;
                        if (P?.inGroup?.()) {
                            const t = Date.now();
                            if (t - grupoPepitaEm >= 1800) {
                                grupoPepitaEm = t;
                                if (typeof P.leave === 'function') P.leave();
                                if (t - avisoGrupoPepitaEm >= 30000) {
                                    avisoGrupoPepitaEm = t;
                                    runtime.log('Diárias · saindo do grupo para trocar de servidor nas pepitas');
                                }
                            }
                            runtime.status('Diárias · saindo do grupo para as pepitas');
                            return;
                        }
                    } catch (_) {}
                }
                if (!runtime.diariasMarcarPronta?.(fase)) return;
                runtime.status('Diárias · ' + ({ pesca: 'Pescaria', dungeon: 'Dungeon', pepita: 'Mineração (pepitas)' }[fase] || fase));
            } catch (e) {
                if (Date.now() - avisoFalhaEm > 30000) {
                    avisoFalhaEm = Date.now();
                    runtime.log('Diárias · ' + e.message);
                }
            }
        }
        setInterval(tickDiarias, 500);
        tickDiarias();
        return tickDiarias;
    }
    function monitorarAtividade(doc = document) {
        registrarAtividade(doc);
        setInterval(() => registrarAtividade(doc), 15000);
        // Depois de um F5 pedido pelo celular, confirma que voltou.
        const pedido = +gmLer('cmdRefreshPend', 0) || 0;
        if (pedido && Date.now() - pedido < 5 * 60000) {
            gmGravar('cmdRefreshPend', 0);
            setTimeout(() => {
                const destino = topicoAvisos();
                if (destino) publicar(destino, 'ARC · voltei do F5', 'Página recarregada.\n' + montarStatus(doc), topicoComandos());
            }, 45000);
        }
    }

    // ---------- 3.28.5: vigia de autorrecuperação ----------
    // Ligado e PARADO por 15 min (nada mudou no painel) recarrega a página uma vez. O bot volta
    // ligado porque o estado fica salvo. Não age com CAPTCHA, em luta/dungeon ou em espera legítima.
    // No máximo 1 recarga a cada 30 min e 3 a cada 6 h; depois disso só avisa no celular.
    const VIGIA_KEY = 'arcCompletoVigiaV1', VIGIA_PARADO_MS = 15 * 60000;
    function vigiaLigada() { return gmLer('vigiaLigada', true) !== false; }
    function decidirVigia({ ligado, saude, estado, emEncontro, historico = [], agora = Date.now(), a = atividade, modo = '' }) {
        if (!ligado || saude.rotulo !== 'PARADO') return { acao: 'nada' };
        // 3.38.0: em Sobrevivência quem joga é você; o painel fica parado de propósito e a página não deve recarregar.
        if (modo === 'sobrevivencia') return { acao: 'nada' };
        if (agora - a.ultimaMudanca < VIGIA_PARADO_MS || agora - a.carregadoEm < VIGIA_PARADO_MS) return { acao: 'nada' };
        if (a.capDesde || emEncontro) return { acao: 'nada' };
        if (/aguardando|esperando|pr[oó]ximo|sorteio|lutando|na arena/i.test(estado || '')) return { acao: 'nada' };
        const recentes = historico.filter(t => agora - t < 6 * 3600000);
        if (recentes.some(t => agora - t < 30 * 60000)) return { acao: 'nada' };
        if (recentes.length >= 3) return { acao: 'avisar', recentes };
        return { acao: 'recarregar', recentes };
    }
    function iniciarVigia(doc = document, runtime = globalThis.ARCCompletoRuntime, storage = localStorage) {
        let avisadoEm = 0;
        return setInterval(() => {
            if (!vigiaLigada()) return;
            let historico = [];
            try { historico = JSON.parse(storage.getItem(VIGIA_KEY) || '[]'); } catch (_) {}
            if (!Array.isArray(historico)) historico = [];
            let emEncontro = false;
            try { emEncontro = !!runtime?.emEncontro?.(); } catch (_) {}
            const estado = txtEl(doc, '#arcbot-st');
            let modo = '';
            try { modo = runtime?.atividadeAtual?.() || ''; } catch (_) {}
            const d = decidirVigia({ ligado: !!doc.querySelector('#arcbot-liga')?.classList.contains('on'), saude: saudeAtual(doc), estado, emEncontro, historico, modo });
            const destino = topicoAvisos(storage);
            if (d.acao === 'avisar' && Date.now() - avisadoEm > 3600000) {
                avisadoEm = Date.now();
                runtime?.log?.('Vigia · parado de novo; limite de recargas atingido. Confira o jogo.');
                if (destino) publicar(destino, 'ARC · parado', 'O bot está ligado mas parado e já recarreguei 3 vezes em 6 h. Confira o jogo.\n' + montarStatus(doc, storage), topicoComandos(storage), true);
            }
            if (d.acao !== 'recarregar') return;
            storage.setItem(VIGIA_KEY, JSON.stringify([...d.recentes, Date.now()]));
            runtime?.log?.('Vigia · 15 min sem atividade. Recarregando a página.');
            gmGravar('cmdRefreshPend', Date.now());
            if (destino) publicar(destino, 'ARC · recarregando sozinho', 'Ligado e sem atividade há 15 min. Recarreguei a página.\nÚltimo estado: ' + (estado || '–'), topicoComandos(storage), true);
            setTimeout(() => (doc.defaultView || window).location.reload(), 3000);
        }, 60000);
    }

    function montarStatus(doc = document, storage = localStorage) {
        const ligado = doc.querySelector('#arcbot-liga')?.classList.contains('on');
        const run = lerJSON(storage, 'arcAuditoriaCaptchaRun', null);
        const chat = doc.querySelector('#arcchat');
        const saude = avaliarSaude(!!ligado, txtEl(doc, '#arcbot-st'));
        const linhas = [
            (saude.ok ? '✅ ' : '⚠️ ') + saude.rotulo + ' — ' + saude.detalhe,
            'Fazendo agora: ' + (txtEl(doc, '#arcbot-st') || '–'),
            'Caçada: ' + (txtEl(doc, '#l-cac') || '–'),
            'Poções: ' + (txtEl(doc, '#l-pot') || '–'),
            'Mochila: ' + (txtEl(doc, '#l-moc') || '–'),
            'Banca: ' + (txtEl(doc, '#l-banca') || '–'),
            'CAPTCHA: ' + (run ? run.estado + ' · ' + numBR(run.entradas) + ' entradas' : 'sem sessão') + ' · OCR ' + (txtEl(doc, '#arc-ocr-saude-valor') || '?'),
            'Alerta de chat: ' + (chat ? (chat.classList.contains('on') ? 'ligado' : 'desligado') + ' · ' + numBR(gmLer('contagem', 0)) + ' avisos' : '–'),
        ];
        if (doc.querySelector('#arcbot-cap.on')) linhas.unshift('⚠ CAPTCHA na tela agora');
        return linhas.join('\n');
    }

    function montarRelatorio(storage = localStorage) {
        const rel = lerJSON(storage, 'arcBotRel', null);
        if (!rel || !rel.inicio) return 'Nenhum relatório ainda.';
        const ch = rel.chefes || [];
        const comDano = ch.filter((c) => c.pct > 0);
        const media = comDano.length ? (comDano.reduce((a, c) => a + c.pct, 0) / comDano.length).toFixed(1) + '%' : '–';
        const primeiro = ch.filter((c) => c.pos === 1).length;
        const porRar = {};
        (rel.premios || []).forEach((x) => { const r = x.rar || '?'; porRar[r] = (porRar[r] || 0) + 1; });
        const rars = Object.entries(porRar).map(([r, n]) => n + ' ' + r.toLowerCase()).join(', ') || 'nenhum';
        const pocoes = rel.pocoes || {};
        const vendas = rel.vendas || {};
        const dur = Math.max(1, Math.round((Date.now() - rel.inicio) / 60000));
        const durTxt = dur >= 60 ? Math.floor(dur / 60) + 'h' + String(dur % 60).padStart(2, '0') : dur + ' min';
        const linhas = [
            'Sessão: desde ' + horaCurta(rel.inicio) + ' (' + durTxt + ')',
            'Chefes: ' + ch.length + ' · dano médio ' + media + ' · ' + primeiro + 'x em 1º',
            'Prêmios: ' + (rel.premios || []).length + ' (' + rars + ')',
            'Poções usadas: ' + numBR(pocoes.vida) + ' / ' + numBR(pocoes.mana) + ' / ' + numBR(pocoes.resistencia),
            'Magnus: ' + numBR(rel.lotes) + ' lote(s) · ' + numBR(rel.ouro) + ' ouro',
            'Vendas: ' + numBR(vendas.leilao) + ' no Valtor · ' + numBR(vendas.ferreiro) + ' no Ferreiro',
        ];
        const ultimos = ch.slice(-3).reverse();
        if (ultimos.length) {
            linhas.push('', 'Últimos chefes:');
            ultimos.forEach((c) => linhas.push('· ' + horaCurta(c.hora) + ' ' + c.nome + ' — ' + (c.pct ? c.pct.toFixed(1) + '%' : '–') +
                (c.pos ? ', ' + c.pos + 'º' : '') + (c.premio ? ', ' + c.premio : '')));
        }
        return linhas.join('\n');
    }

    function montarChat() {
        let hist = [];
        try { hist = JSON.parse(gmLer('hist', '[]')); } catch (e) {}
        if (!hist.length) return 'Nenhum aviso de chat ainda.';
        return hist.slice(0, 5).map((it) => it.h + ' · ' + it.c + ' · ' + it.n + ' (' + it.p + ')\n  ' + String(it.t || '').slice(0, 200)).join('\n');
    }

    const AJUDA = 'Pode escrever do seu jeito, ex.: "tá trabalhando?", "manda o resumo", "alguém falou de mim?".\n' +
        'Grupo no Upar · /follow · /follow status · /follow off\nConsultas: /status · /relatorio · /chat\nAções: /desligar · /ligar · /reload (local) · /vem e /f5 (Grupo)\n' +
        'Ou toque nos botões embaixo de cada resposta.';
    // Ações só valem como ordem (sem "?"): "tá desligado?" é pergunta de status, "desliga" é ordem.
    const ACOES = [
        ['f5', /\b(f5|refresh|reload|recarrega|recarregar|recarregue|reinicia|reiniciar|reinicie|da um f5|atualiza a pagina|atualizar a pagina)\b/],
        ['desligar', /\b(desliga|desligar|desligue|desativa|desativar|parar|pare|stop|para o bot|para tudo)\b/],
        ['ligar', /\b(liga|ligar|ligue|ativa|ativar|start|volta a farmar|continua)\b/],
    ];
    const INTENCOES = [
        ['relatorio', /\b(rel|relatorio|resumo|sessao|quanto|quantos|lucro|ganhei|ganhou|premios?|drop|dropou|chefes?|vendas?|vendeu)\b/],
        ['chat', /\b(chat|mensage(m|ns)|msg|falaram|falou|chamaram|chamou|alguem|avisos?|marcaram|me citaram)\b/],
        ['status', /\b(status|on|off|ligado|desligado|rodando|funcionando|trabalhando|farmando|online|vivo|caiu|parou|parado|travou|travado|captcha|como (ta|esta|vai)|tudo (certo|bem|ok)|e ai|oi|ola)\b|\?/],
        ['ajuda', /\b(ajuda|help|comandos?|menu|opcoes)\b/],
    ];
    // O jogo substitui o array ao carregar histórico. Só considerar acréscimos ao array atual.
    function controleGrupo(rt, pagina, storage, recarregar, agora=Date.now) {
        let canal, lista, ultimo, pendente, reiniciando=false;
        const comandos=new Set(['@vem','@f5']);
        const dados=()=>{
            const p=pagina.ARC_PARTY, id=p?.party?.()?.id, eu=p?.you?.(), membros=p?.members?.()||[];
            const chat=p?.state?.()?.chat;
            if(id==null||!eu||!membros.some(x=>x.nick===eu)||!Array.isArray(chat))return null;
            return {p,eu,membros,chat,chave:JSON.stringify([eu,id])};
        };
        function agir(d,ordem){
            if(reiniciando)return;
            if(ordem==='@f5'){
                reiniciando=true;
                rt.log('Grupo · @f5 recebido. Recarregando.');
                recarregar();return;
            }
            const lider=d.membros.find(x=>x.leader||x.nick===d.p.party()?.leader);
            if(!lider)return;
            pendente={chave:d.chave,lider:lider.nick,ate:agora()+120000};
        }
        function conferir(){
            if(reiniciando)return;
            const d=dados();
            if(!d){lista=canal=pendente=null;return;}
            const novas=canal===d.chave&&lista===d.chat
                ? d.chat.slice(ultimo?d.chat.lastIndexOf(ultimo)+1:0):[];
            canal=d.chave;lista=d.chat;ultimo=lista.at(-1);
            for(const m of novas){
                const ordem=String(m?.text||'').trim().toLowerCase();
                if(!comandos.has(ordem)||!d.membros.some(x=>x.nick===m.nick))continue;
                const key='arcGrupoOrdem:'+d.chave+ordem;
                let prev=null;try{prev=JSON.parse(storage.getItem(key)||'null');}catch(_){}
                const seq=Number(m.seq);
                if(prev&&(agora()-prev.em<10000||seq>0&&seq===prev.seq))continue;
                storage.setItem(key,JSON.stringify({em:agora(),seq}));
                agir(d,ordem);
                if(reiniciando)return;
            }
            if(!pendente)return;
            const lider=d.membros.find(x=>x.leader||x.nick===d.p.party()?.leader);
            if(pendente.chave!==canal||agora()>pendente.ate||lider?.nick!==pendente.lider){
                pendente=null;rt.log('Grupo · @vem expirou ou a liderança mudou');return;
            }
            if(!rt.core||!rt.motores.upar||rt.emEncontro()||rt.core.bloqueado())return;
            const trocar=rt.config.modo!=='upar'||rt.atividadeAtual()!=='upar';
            const resultado=rt.motores.upar.follow(lider.nick===d.eu?'followOff':'vem');
            if(lider.nick!==d.eu&&!resultado.startsWith('Follow ligado'))return;
            rt.log('Grupo · @vem · Upar com '+lider.nick);
            if(trocar){
                rt.salvar({...rt.config,modo:'upar'});
                storage.setItem('arcCompletoAgendaRetomar','1');
                reiniciando=true;recarregar();
            }else rt.core.retomar();
            pendente=null;
        }
        // 3.44.0: manda a mensagem ao chat de Grupo por cliques/teclado fisicos na janela de chat
        // (aba Grupo -> campo -> digitar -> Enter). Sem a ponte, usa arcUI.chat.send como antes.
        function chatGrupoFisico(msg,doc=globalThis.document){
            const A=globalThis.VTAHK;
            if(typeof A?.clique!=='function'||typeof A?.digitar!=='function'||!doc)return false;
            const tab=()=>Array.from(doc.querySelectorAll('.rch-tab')).find(e=>e.offsetParent&&/^Grupo/i.test((e.innerText||'').trim()));
            const campo=()=>Array.from(doc.querySelectorAll('.rch-campo')).find(e=>e.offsetParent);
            const espera=ms=>new Promise(r=>setTimeout(r,ms));
            (async()=>{
                try{
                    const t=tab();
                    if(t&&!t.classList.contains('is-on')){await A.clique(t);await espera(400);}
                    const c=campo();if(!c)return;
                    await A.clique(c);await espera(120);
                    const ok=await A.digitar(msg);if(!ok)return;
                    await espera(80);
                    await A.tecla('Enter','Enter');
                }catch(_){}
            })();
            return true;
        }
        function enviar(ordem){
            const d=dados();
            if(!d)return 'Sem grupo ativo. Nenhuma mensagem enviada.';
            if(!comandos.has(ordem)||reiniciando)return 'Comando indisponível.';
            conferir();
            if(reiniciando)return 'O jogo não aceitou o envio ao Grupo.';
            if(chatGrupoFisico(ordem))return ordem+' encaminhado ao chat de Grupo. A execução depende da entrega pelo jogo.';
            return 'Ponte AHK indisponível; mensagem não enviada ao Grupo.';
        }
        return {conferir,enviar};
    }
    // Remove marcas de ordens com mais de um dia. Sem isso, cada grupo deixava chaves para sempre.
    function limparOrdensGrupo(storage, agora=Date.now()) {
        let removidas=0;
        try{
            for(let i=storage.length-1;i>=0;i--){
                const k=storage.key(i);
                if(!k||!k.startsWith('arcGrupoOrdem:'))continue;
                let em=0;try{em=+JSON.parse(storage.getItem(k)||'null')?.em||0;}catch(_){}
                if(!(agora-em<86400000)){storage.removeItem(k);removidas++;}
            }
        }catch(_){}
        return removidas;
    }
    function iniciarGrupo(rt) {
        if(!rt||rt.ordensGrupo)return;
        limparOrdensGrupo(localStorage);
        const pagina=typeof unsafeWindow==='undefined'?window:unsafeWindow;
        const ctrl=rt.ordensGrupo=controleGrupo(rt,pagina,localStorage,()=>setTimeout(()=>location.reload(),1200));
        const ler=()=>{try{ctrl.conferir();}catch(e){rt.log('Grupo · '+e.message);}};
        ler();setInterval(ler,500);
    }
    function entenderComando(texto) {
        const ordem=String(texto).trim().toLowerCase();
        if(ordem==='/vem'||ordem==='/f5')return ordem==='/vem'?'grupoVem':'grupoF5';
        if(/^\/(vem|f5)\b/.test(ordem))return null;
        const t = semAcento(texto).replace(/[!.,;:]+/g, ' ').replace(/\s+/g, ' ').trim();
        if(/^\/follow\b/.test(t))return ({'/follow':'follow','/follow on':'follow','/follow off':'followOff','/follow status':'followStatus'})[t]||null;
        const exato = t.match(/^\/(\w+)/);
        if (exato) {
            const c = exato[1];
            const mapa = { rel: 'relatorio', relatorio: 'relatorio', resumo: 'relatorio', status: 'status', chat: 'chat', ajuda: 'ajuda', help: 'ajuda',
                desligar: 'desligar', off: 'desligar', parar: 'desligar', stop: 'desligar', ligar: 'ligar', on: 'ligar', start: 'ligar',
                f5: 'f5', refresh: 'f5', reload: 'f5', recarregar: 'f5' };
            if (mapa[c]) return mapa[c];
        }
        if (!t.includes('?')) for (const [nome, re] of ACOES) if (re.test(t)) return nome;
        for (const [nome, re] of INTENCOES) if (re.test(t)) return nome;
        return null;
    }
    function botaoLiga(doc) { return doc.querySelector('#arcbot-liga'); }
    function responderComando(texto, doc = document, storage = localStorage) {
        const cmd = entenderComando(texto);
        if(cmd==='grupoVem'||cmd==='grupoF5'){
            const ctrl=globalThis.ARCCompletoRuntime?.ordensGrupo;
            return {titulo:'ARC · Grupo',corpo:ctrl?.enviar(cmd==='grupoVem'?'@vem':'@f5')||'Grupo indisponível.'};
        }
        if(cmd?.startsWith('follow')){
            const motor=globalThis.ARCCompletoRuntime?.motores?.upar;
            return {titulo:'ARC · Follow',corpo:motor?.follow?.(cmd)||'Aguardando o módulo Upar.'};
        }
        if (cmd === 'status') {
            const s = saudeAtual(doc);
            return { titulo: 'ARC · ' + s.rotulo.toLowerCase(), corpo: montarStatus(doc, storage), alerta: s.ok ? false : s.rotulo === 'DESLIGADO' ? 'desligado' : true };
        }
        if (cmd === 'relatorio') return { titulo: 'ARC · relatório', corpo: montarRelatorio(storage) };
        if (cmd === 'chat') return { titulo: 'ARC · chat', corpo: montarChat() };
        if (cmd === 'desligar' || cmd === 'ligar') {
            const b = botaoLiga(doc), ligado = !!b?.classList.contains('on');
            if (!b) return { titulo: 'ARC · erro', corpo: 'Não achei o botão liga do painel.' };
            if (ligado === (cmd === 'ligar')) return { titulo: 'ARC · ' + (ligado ? 'já estava ligado' : 'já estava desligado'), corpo: montarStatus(doc, storage) };
            VTAHK.clique(b);
            return { titulo: 'ARC · ' + (cmd === 'ligar' ? 'liguei o bot' : 'desliguei o bot'), corpo: cmd === 'ligar' ? 'Bot ligado pelo celular. Peça o status daqui a 1–2 min para ver se ele voltou a trabalhar.' : 'Bot desligado pelo celular. O personagem fica parado até você ligar de novo.' };
        }
        if (cmd === 'f5') return { titulo: 'ARC · recarregando', corpo: 'Recarregando a página (F5). Aviso aqui quando voltar, em cerca de 1 min.', recarregar: true };
        return { titulo: 'ARC · comandos', corpo: (cmd === 'ajuda' ? '' : 'Não entendi "' + String(texto).slice(0, 40) + '".\n') + AJUDA };
    }

    // Botões na notificação: um toque publica o comando no tópico -cmd (o ntfy faz o POST pelo celular).
    function botoes(cmdTopico, alerta = false, grupo = '') {
        if (grupo === 'consultas') alerta = false;
        const lista = grupo === 'follow' ? [['Seguir','/follow'],['Status','/follow status'],['Parar de seguir','/follow off']]
            : grupo === 'controle' ? [['Ligar', '/ligar'], ['Desligar', '/desligar'], ['F5 local', '/reload']]
            : alerta === 'desligado' ? [['Status', '/status'], ['Ligar', '/ligar'], ['F5 local', '/reload']]
            : alerta ? [['Status', '/status'], ['F5 local', '/reload'], ['Desligar', '/desligar']]
            : [['Status', '/status'], ['Relatório', '/relatorio'], ['Chat', '/chat']];
        return lista.map(([label, body]) =>
            ({ action: 'http', label, url: 'https://ntfy.sh/' + encodeURIComponent(cmdTopico), method: 'POST', body, clear: grupo !== 'controle' }));
    }
    function publicar(topico, titulo, corpo, cmdTopico, alerta = false, grupo = '') {
        const msg = { topic: topico, title: titulo, message: corpo.slice(0, 3800), tags: [alerta ? 'warning' : 'robot'], priority: alerta ? 4 : 3 };
        if (cmdTopico) msg.actions = botoes(cmdTopico, alerta, grupo);
        GM_xmlhttpRequest({
            method: 'POST', url: 'https://ntfy.sh/', timeout: 10000,
            headers: { 'Content-Type': 'application/json' },
            data: JSON.stringify(msg),
        });
    }

    const comandosLigados = () => gmLer('cmdLigado', true) !== false;
    function verificarComandos(doc = document, storage = localStorage) {
        const cmdTopico = topicoComandos(storage), destino = topicoAvisos(storage);
        if (!comandosLigados() || !cmdTopico) return;
        const inicio = gmLer('cmdSessao', 0);
        GM_xmlhttpRequest({
            method: 'GET', timeout: 15000, nocache: true,
            url: 'https://ntfy.sh/' + encodeURIComponent(cmdTopico) + '/json?poll=1&since=10m',
            onload: (r) => {
                if (r.status !== 200 || !comandosLigados() || inicio !== gmLer('cmdSessao', 0) || cmdTopico !== topicoComandos(storage)) return;
                const data = String(r.responseHeaders || '').match(/^date:[ \t]*([^\r\n]+)/im);
                const dataMs = Date.parse(data?.[1] || '') / 1000;
                // Em XHR cross-origin o cabeçalho Date pode não ser exposto; usa o relógio local como reserva.
                const agora = Number.isFinite(dataMs) ? dataMs : Date.now() / 1000;
                let vistos = [];
                try { vistos = JSON.parse(gmLer('cmdVistos', '[]')); } catch (e) {}
                if (!Array.isArray(vistos)) vistos = [];
                // A primeira consulta ao iniciar ou reativar estabelece a base, sem executar o histórico.
                const base = gmLer('cmdBase', '') !== cmdTopico;
                const ids = new Set(vistos);
                let recarregar = false;
                for (const linha of String(r.responseText || '').split('\n')) {
                    let m; try { m = JSON.parse(linha); } catch (e) { continue; }
                    if (!m || m.event !== 'message' || !m.id || ids.has(m.id)) continue;
                    ids.add(m.id);
                    if (base) continue;
                    // Comando velho (mais de 10 min, ex.: o PC estava dormindo) não executa ação.
                    const velho = !Number.isFinite(m.time) || (Number.isFinite(agora) && (agora - m.time > 600 || m.time > agora + 30));
                    const comando = entenderComando(m.message || '');
                    const acao = ['desligar', 'ligar', 'f5', 'grupoVem', 'grupoF5', 'follow', 'followOff'].includes(comando);
                    const resp = velho && acao
                        ? { titulo: 'ARC · ordem ignorada', corpo: 'Ignorei "' + String(m.message).slice(0, 40) + '": chegou há mais de 10 min. Mande de novo.' }
                        : responderComando(m.message || '', doc, storage);
                    publicar(destino, resp.titulo, resp.corpo, cmdTopico, resp.alerta || false, comando?.startsWith('follow') ? 'follow' : comando === 'status' ? 'consultas' : '');
                    if (comando === 'status') {
                        publicar(destino, 'ARC · controle remoto', 'Ligar, desligar ou recarregar a página.', cmdTopico, false, 'controle');
                    }
                    if (resp.recarregar) recarregar = true;
                }
                // grava antes de recarregar, senão o mesmo /f5 seria lido de novo depois do F5
                gmGravar('cmdVistos', JSON.stringify([...ids].slice(-3000)));
                gmGravar('cmdBase', cmdTopico);
                if (recarregar) {
                    gmGravar('cmdRefreshPend', Date.now());
                    setTimeout(() => (doc.defaultView || window).location.reload(), 2500);
                }
            },
        });
    }

    function integrarComandos(doc = document) {
        if (doc.querySelector('#arc-cmd-sec')) return true;
        const ajustes = doc.querySelector('#arcbot .pag[data-p="ajus"]');
        if (!ajustes) return false;
        const sec = doc.createElement('div');
        sec.id = 'arc-cmd-sec';
        sec.innerHTML = '<div class="sec">Comandos pelo celular</div>' +
            '<label class="tg" id="arc-cmd-tg"><span>Responder comandos<small>/vem e /f5 no Grupo, /reload local, /follow, status, resumo, chat, desligar e ligar — escreva ou use os botões</small></span><i class="sw"></i></label>' +
            '<label class="tg" id="arc-vigia-tg"><span>Recarregar sozinho se parar<small>ligado e sem atividade por 15 min · máx. 3 recargas em 6 h · ignora CAPTCHA, lutas e esperas</small></span><i class="sw"></i></label>' +
            '<div class="lin"><span>Mande no tópico</span><span id="arc-cmd-topico" style="user-select:text">–</span></div>';
        ajustes.appendChild(sec);
        const desenhar = () => {
            sec.querySelector('#arc-cmd-tg .sw').classList.toggle('on', comandosLigados());
            sec.querySelector('#arc-vigia-tg .sw').classList.toggle('on', vigiaLigada());
            sec.querySelector('#arc-cmd-topico').textContent = topicoComandos() || 'defina o tópico ntfy acima';
        };
        sec.querySelector('#arc-cmd-tg').addEventListener('click', (e) => {
            e.preventDefault();
            gmGravar('cmdLigado', !comandosLigados());
            gmGravar('cmdSessao', Number(gmLer('cmdSessao', 0)) + 1);
            gmGravar('cmdBase', '');
            desenhar();
        });
        sec.querySelector('#arc-vigia-tg').addEventListener('click', (e) => {
            e.preventDefault();
            gmGravar('vigiaLigada', !vigiaLigada());
            desenhar();
        });
        desenhar();
        setInterval(desenhar, 3000);
        return true;
    }

    function iniciarComandos(doc = document) {
        setTimeout(() => verificarComandos(doc), 3000);
        setInterval(() => verificarComandos(doc), INTERVALO_COMANDOS);
    }

    return { VERSAO, marcarVersao, decidirVigia, iniciarVigia, topicoSeguro, limparOrdensGrupo, controleGrupo, iniciarGrupo, integrarPainel, integrarChat, integrarComandos, iniciarComandos, responderComando, entenderComando, botoes, avaliarSaude, fotoAtividade, monitorarAtividade, iniciarDiarias, protegerDiscord, aceitarCookiesQuandoAparecer, silenciarMonitorFps, montarStatus, montarRelatorio, verificarComandos, verificarOCR, atualizarSaude, integrarFarmPocoes, aplicarModoPendente, iniciarAutomaticoSeNecessario, verificarERetomarOCR, monitorarOCR };
});
