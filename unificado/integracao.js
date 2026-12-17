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
        const iniciarOCR = () => {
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
    setTimeout(iniciar, 0);
})(function () {
    'use strict';
    const VERSAO = '3.4.0';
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

    return { VERSAO, integrarPainel, verificarOCR, atualizarSaude, iniciarAutomaticoSeNecessario, monitorarOCR };
});
