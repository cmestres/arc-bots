(function (factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) {
        module.exports = api;
        return;
    }
    let tentativas = 0;
    function iniciar() {
        if (!api.integrarPainel(document)) {
            if (++tentativas < 40) setTimeout(iniciar, 250);
            return;
        }
        api.monitorarOCR(document);
        const runtime = globalThis.ARCCompletoRuntime;
        if (runtime?.core) {
            runtime.aoTrocarAgenda = (atividade) => {
                const retomar = !!runtime.core.cfg.ligado;
                runtime.salvar({ ...runtime.config, modo: 'rotina', rotinaAtividade: atividade });
                if (retomar) localStorage.setItem('arcCompletoAgendaRetomar', '1');
                else localStorage.removeItem('arcCompletoAgendaRetomar');
                location.reload();
                return true;
            };
            if (localStorage.getItem('arcCompletoAgendaRetomar') === '1') {
                localStorage.removeItem('arcCompletoAgendaRetomar');
                runtime.core.retomar?.();
            }
        }
        globalThis.ARCCompletoModos?.montar(document, runtime);
        integrarChatQuandoPronto();
        const iniciarOCR = () => {
            if (api.aplicarModoPendente(document, globalThis.ARCCompletoRuntime)) return;
            api.verificarOCR(document).then((pronto) => {
                if (pronto && document.querySelector('#arcbot-liga')?.classList.contains('on')) {
                    api.iniciarAutomaticoSeNecessario(document);
                }
            });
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
    const VERSAO = '3.5.4';
    const CONTROLES_OCULTOS = new Set([
        'Chave do OCR (opcional)', 'Iniciar automático', 'Iniciar com resposta manual',
        'Pausar', 'Retomar', 'Encerrar',
        'Exportar JSON', 'Exportar imagem', 'Restaurar configuração anterior',
    ]);

    function atualizarSaude(doc, pronto, mensagem) {
        const el = doc.querySelector('#arc-ocr-saude-valor');
        if (el) {
            el.textContent = mensagem;
            el.style.color = pronto ? '#4cd07d' : '#ff8a80';
        }
        return pronto;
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
                onerror: () => resolve(atualizarSaude(doc, false, 'offline — veja o autostart')),
                ontimeout: () => resolve(atualizarSaude(doc, false, 'sem resposta')),
            });
        });
    }

    function integrarPainel(doc = document) {
        if (doc.querySelector('#arc-captcha-unificado')) return true;
        const bot = doc.querySelector('#arcbot');
        const auditoria = doc.querySelector('#arc-audit-captcha');
        if (!bot || !auditoria || !auditoria.children[1]) return false;
        const abas = bot.querySelector('.abas');
        const corpo = bot.querySelector('.corpo');
        if (!abas || !corpo) return false;

        const titulo = bot.querySelector('.tit');
        const versao = bot.querySelector('.ver');
        if (titulo) titulo.textContent = 'ARC Bot Completo';
        if (versao) versao.textContent = 'v' + VERSAO;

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
        const alvo = doc.querySelector('#arc-modo-alvo')?.value;
        const mapa = alvo === 'fixo' ? doc.querySelector('#arc-modo-fixo')?.value || '' : '';
        const pendente = selecionado !== cfg.modo || mapa !== (cfg.mapa || '')
            || mudou('arc-modo-dg', cfg.dungeon)
            || mudou('arc-modo-offset', cfg.anteriores, numero)
            || mudou('arc-modo-limite', cfg.limiteMapa, numero)
            || mudou('arc-modo-reliquia', cfg.pararReliquia, marcado)
            || mudou('arc-modo-build', String(cfg.builds?.[selecionado] || 1), (el) => String(el.value))
            || mudou('arc-agenda-ativa', cfg.agendaAtiva, marcado)
            || mudou('arc-agenda-inicio', cfg.agendaInicio)
            || mudou('arc-agenda-fim', cfg.agendaFim)
            || mudou('arc-agenda-modo', cfg.agendaModo)
            || mudou('arc-agenda-fora', cfg.agendaFora);
        if (!pendente) return false;
        runtime.pausar();
        aplicar.click();
        return true;
    }

    function iniciarAutomaticoSeNecessario(doc = document, storage = localStorage) {
        const estadosAtivos = ['rodando', 'captcha_detectado', 'ocr_em_andamento', 'resposta_enviada', 'aguardando_resultado', 'aguardando_novo_captcha', 'cancelando_chefe'];
        let run = null;
        try { run = JSON.parse(storage.getItem('arcAuditoriaCaptchaRun') || 'null'); } catch (e) { return false; }
        if (run && estadosAtivos.includes(run.estado)) return false;
        const botao = [...doc.querySelectorAll('#arc-captcha-unificado button')].find((el) => el.textContent === 'Iniciar automático');
        if (!botao) return false;
        botao.click();
        return true;
    }

    function monitorarOCR(doc = document) {
        verificarOCR(doc);
        setInterval(() => verificarOCR(doc), 10000);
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
#arcbot .abas{gap:2px}#arcbot .abas .aba{flex:1 1 auto;padding:5px 3px;font-size:10.5px;white-space:nowrap}`;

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

    return { VERSAO, integrarPainel, integrarChat, verificarOCR, atualizarSaude, aplicarModoPendente, iniciarAutomaticoSeNecessario, monitorarOCR };
});
