// ==UserScript==
// @name         ARC - Observador de CAPTCHA (auditoria)
// @namespace    arc-auditoria-captcha
// @version      0.4.4
// @description  Integra o Bot de Chefes ao OCR local em execução contínua e exporta os resultados ao encerrar.
// @match        *://arcmmo.com/*
// @match        *://*.arcmmo.com/*
// @noframes
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @connect      127.0.0.1
// @run-at       document-idle
// ==/UserScript==

(function () {
    'use strict';
    const VERSAO = '0.4.4';
    const RUN_KEY = 'arcAuditoriaCaptchaRun';
    const BACKUP_KEY = 'arcAuditoriaCaptchaBackup';
    const CFG_KEY = 'arcBotCfg';
    const IGNORADOS_KEY = 'arcBotChefesIgnorados';
    const LIMITE_TENTATIVAS_CAPTCHA = 3;
    const ESTADOS_ATIVOS = ['rodando', 'captcha_detectado', 'ocr_em_andamento', 'resposta_enviada', 'aguardando_resultado', 'aguardando_novo_captcha', 'cancelando_chefe'];
    const FALHAS_CAPTCHA = ['imagem_indisponivel', 'token_local_ausente', 'desafio_repetido', 'erro_no_servico_ocr',
        'ocr_absteve', 'desafio_mudou', 'erro_ao_enviar_resposta', 'servico_ocr_indisponivel', 'timeout_ocr',
        'resposta_sem_entrada_observada', 'fechado_sem_entrada_observada', 'imagem_renovada_apos_resposta',
        'ponte_ahk_indisponivel', 'falha_ponte_captcha'];
    // ARC 5.6 (hardening): resposta humana leva ~0,7–2,3 s depois de o OCR devolver a leitura.
    const atrasoRespostaCaptcha = (sortear = Math.random) => 700 + Math.floor(sortear() * 1601);
    const normalizar = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const texto = (el) => String(el && (el.innerText || el.textContent) || '').replace(/\s+/g, ' ').trim();
    function visivel(el, doc) {
        if (!el || el.hidden) return false;
        const r = el.getBoundingClientRect(), css = doc.defaultView.getComputedStyle(el);
        return r.width > 0 && r.height > 0 && css.visibility !== 'hidden' && css.display !== 'none';
    }
    function detectarCaptcha(doc) {
        const docs = [doc];
        try {
            for (const f of doc.querySelectorAll('iframe')) {
                try { if (f.contentDocument) docs.push(f.contentDocument); } catch (e) {}
            }
        } catch (e) {}
        for (const d of docs) {
            for (const input of d.querySelectorAll('input:not([type="hidden"])')) {
                if (input.closest && input.closest('#arcbot, #arcchat')) continue;   // campos do próprio painel nunca são o CAPTCHA
                if (!visivel(input, d)) continue;
                let el = input.parentElement;
                for (let n = 0; el && n < 6 && el !== d.body; n++, el = el.parentElement) {
                    const t = normalizar(texto(el));
                    if (t.length > 2000) break;
                    if (/captcha|type the numbers in the image|digite os numeros|confirm it.s you|confirme que.*voce/.test(t) &&
                        el.querySelector('canvas, img') && visivel(el, d)) return { container: el, input, doc: d };
                }
            }
        }
        return null;
    }
    function identificarChefe(botao) {
        const linha = botao.closest('.wb-row, [data-boss-id], [data-boss], [data-bossid]');
        if (!linha) return null;
        const id = ['data-boss-id', 'data-boss', 'data-bossid'].map((k) => linha.getAttribute(k)).find((v) => v && v.trim());
        const elNome = linha.querySelector('.wb-name, .wb-nome, [data-boss-name], strong');
        const nome = String(elNome && (elNome.innerText || elNome.textContent) || '').replace(/★/g, '').trim();
        const normal = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
        return id ? { chave: 'id:' + normal(id), nome: nome || id } : nome ? { chave: 'nome:' + normal(nome), nome } : null;
    }
    function fecharCaptcha(challenge, doc) {
        const d = challenge.doc || doc;
        for (let jan = challenge.container, n = 0; jan && jan !== d.body && n < 3; jan = jan.parentElement, n++) {
            const fechar = Array.from(jan.querySelectorAll('button, [role="button"]')).find((b) =>
                visivel(b, d) && !b.disabled && [texto(b), b.getAttribute('aria-label'), b.getAttribute('title')].some((s) =>
                    /^(?:(?:cancelar|cancel|fechar|close)(?:\s+(?:captcha|desafio|challenge|janela))?|[×✕✖x])$/i.test(normalizar(s || '').trim())));
            if (fechar) { VTAHK.clique(fechar); return true; }
        }
        return false;
    }
    function renovarCaptcha(challenge, doc) {
        const d = challenge.doc || doc;
        for (let jan = challenge.container, n = 0; jan && jan !== d.body && n < 3; jan = jan.parentElement, n++) {
            const renovar = Array.from(jan.querySelectorAll('button, [role="button"]')).find((b) =>
                visivel(b, d) && !b.disabled && [texto(b), b.getAttribute('aria-label'), b.getAttribute('title')].some((s) =>
                    /^(?:(?:atualizar|recarregar|renovar|trocar|refresh|reload)(?:\s+(?:imagem|captcha|desafio|image|challenge))?|nova imagem|novo captcha|novo desafio|new image|new captcha|new challenge)$/i.test(normalizar(s || '').trim())));
            if (renovar) { VTAHK.clique(renovar); return true; }
        }
        return false;
    }
    // A execução é contínua: sem teto, a lista crescia sem fim e cada evento regravava megabytes no localStorage.
    const MAX_EVENTOS = 2000;
    function aparar(ensaio) {
        const excesso = (ensaio.eventos || []).length - MAX_EVENTOS;
        if (excesso <= 0) return;
        const r = ensaio.removidos || (ensaio.removidos = { total: 0, porTipo: {}, falhasPorMotivo: {} });
        for (const e of ensaio.eventos.splice(0, excesso)) {
            r.total++; r.porTipo[e.tipo] = (r.porTipo[e.tipo] || 0) + 1;
            if (e.tipo === 'falha_captcha') r.falhasPorMotivo[e.motivo] = (r.falhasPorMotivo[e.motivo] || 0) + 1;
        }
    }
    function compilarRelatorio(ensaio, agora = Date.now()) {
        const eventos = ensaio.eventos || [];
        // 3.38.0: eventos antigos saem da lista para não lotar o localStorage; as contagens ficam em `removidos`.
        const removidos = ensaio.removidos || {}, porTipo = removidos.porTipo || {};
        const contar = (tipo) => eventos.filter((e) => e.tipo === tipo).length + (porTipo[tipo] || 0);
        const falhas = eventos.filter((e) => e.tipo === 'falha_captcha');
        const falhasPorMotivo = { ...(removidos.falhasPorMotivo || {}) };
        for (const e of falhas) falhasPorMotivo[e.motivo] = (falhasPorMotivo[e.motivo] || 0) + 1;
        return {
            ...ensaio,
            imagens: (ensaio.imagens || []).map((i) => ({ sha256: i.sha256 })),
            resumo: {
                geradoEm: new Date(agora).toISOString(), estadoFinal: ensaio.estado,
                duracaoMs: Math.max(0, agora - (Date.parse(ensaio.inicio) || agora)),
                entradas: ensaio.entradas || 0, entradasLiberadas: ensaio.entradasLiberadas || 0,
                chefesDesistidos: ensaio.desistencias || 0,
                leiturasOcr: contar('ocr_solicitado'),
                respostasEnviadas: contar('ocr_candidato_enviado'),
                falhas: contar('falha_captcha'), falhasPorMotivo,
                eventosRemovidos: removidos.total || 0,
                limiteTentativasPorChefe: LIMITE_TENTATIVAS_CAPTCHA,
                imagensDistintas: (ensaio.imagens || []).length,
                politicaImagens: 'pixels_descartados_ao_concluir_desafio',
            },
        };
    }
    function descartarPixels(ensaio) {
        let descartadas = 0;
        for (const imagem of ensaio.imagens || []) {
            if (imagem.dataUrl) { delete imagem.dataUrl; descartadas++; }
        }
        return descartadas;
    }
    function configuracaoTeste(antiga) {
        return {
            ...antiga, ligado: true, entrarChefes: true, usarSkills: true, usarPocoes: true,
            comprarPocoes: false, vendaLeilao: false, vendaFerreiro: false,
            cacada: true, ovos: true, avisos: true, ntfy: antiga.ntfy || '',
        };
    }
    function decidir(run, observacao) {
        if (!run || !ESTADOS_ATIVOS.includes(run.estado)) return null;
        if (run.pausado) return null;
        if (run.estado === 'cancelando_chefe') return null;
        if (['captcha_detectado', 'ocr_em_andamento', 'resposta_enviada', 'aguardando_resultado', 'aguardando_novo_captcha'].includes(run.estado) && !observacao.captcha) {
            if (['upar', 'pesca', 'pocoes', 'chefesXP', 'globais', 'chefesMineracao', 'chefesPesca', 'evento', 'mapa'].includes(run.atividade)) return 'desafio_concluido';
            if (observacao.arena) return 'entrada_observada';
        }
        // Com o desafio ainda aberto, dá mais tempo para a validação do jogo antes de concluir que a resposta não entrou.
        if (observacao.captcha) {
            if (run.estado === 'rodando') return 'captcha_detectado';
            if (run.estado === 'resposta_enviada' && observacao.agora - run.transicaoEm >= 20000) return 'resposta_sem_entrada_observada';
            return null;
        }
        if (run.estado === 'resposta_enviada' && observacao.agora - run.transicaoEm >= 8000) return 'resposta_sem_entrada_observada';
        if (run.estado === 'captcha_detectado') return 'aguardando_resultado';
        if (run.estado === 'aguardando_resultado' && observacao.agora - run.transicaoEm >= 8000) return 'fechado_sem_entrada_observada';
        return null;
    }
    // As mesmas funções usadas pelo observador ficam disponíveis aos testes locais.
    if (typeof module === 'object' && module.exports) {
        module.exports = { aparar, MAX_EVENTOS, normalizar, detectarCaptcha, identificarChefe, fecharCaptcha, renovarCaptcha, compilarRelatorio, descartarPixels, configuracaoTeste, decidir, imagemDoDesafio, aguardarImagem, atrasoRespostaCaptcha, LIMITE_TENTATIVAS_CAPTCHA };
        return;
    }
    if (window.top !== window.self) return;
    if (!/^\/jogar(?:[/.]|$)/.test(location.pathname)) return;
    const RT = globalThis.ARCCompletoRuntime;
    const atividadeAtual = () => RT ? (RT.atividadeAtual?.() || RT.config?.modo || 'globais') : 'globais';
    const emEncontro = () => RT ? RT.emEncontro() : /(?:^|\s)(?:boss|chefe)\s*[·—]/i.test(texto(document.querySelector('.rmp-mini')));
    const ler = (key) => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } };
    let run = ler(RUN_KEY), painel, statusEl, pausaEl, ultimoErro = '';
    let ultimaBuscaEmEspera = -Infinity;
    function persistir() {
        try { if (run) localStorage.setItem(RUN_KEY, JSON.stringify(run)); }
        catch (e) { ultimoErro = 'Não consegui salvar a evidência local. Exporte o JSON antes de fechar.'; }
    }
    function registrar(tipo, dados = {}) {
        if (!run) return;
        run.eventos.push({ em: new Date().toISOString(), tipo, ...dados });
        aparar(run);
        persistir();
    }
    // 0.4.4: o observador marca cada clique fisico que envia. O evento de clique pode chegar
    // depois do HTTP responder (fila do AHK/Chrome lento); por isso a marca fica numa fila
    // com validade curta, em vez de um booleano que era zerado cedo demais.
    function marcarCliqueObservador() {
        const agora = Date.now();
        cliquesObservadorPendentes = cliquesObservadorPendentes.filter(t => t >= agora);
        cliquesObservadorPendentes.push(agora + 6000);
    }
    function consumirCliqueObservador() {
        const agora = Date.now();
        cliquesObservadorPendentes = cliquesObservadorPendentes.filter(t => t >= agora);
        if (!cliquesObservadorPendentes.length) return false;
        cliquesObservadorPendentes.shift();
        return true;
    }
    async function pararBot() {
        const botao = document.getElementById('arcbot-liga');
        if (!botao) return false;
        ultimoControleEm = Date.now();
        let tentativas = 0;
        while (botao.classList.contains('on') && tentativas < 3) {
            const A = globalThis.VTAHK;
            if (!A || A.emFoco?.() === false) break;
            marcarCliqueObservador();
            await A.clique(botao);
            await A.aguardar(() => !botao.classList.contains('on'), 700);
            tentativas++;
        }
        // 0.4.4: se o clique fisico nao chegar (janela sem foco/overlay), forca o estado pelo
        // controle interno do bot. Isso nao gera clique sintetico no jogo.
        if (botao.classList.contains('on') && typeof RT?.core?.pausar === 'function') {
            try {
                if (RT.core.cfg?.ligado) RT.core.pausar();
                else { RT.core.retomar?.(); RT.core.pausar(); }
            } catch (_) {}
            await new Promise(r => setTimeout(r, 80));
        }
        const cfg = ler(CFG_KEY) || {};
        if (cfg.ligado !== false) {
            cfg.ligado = false;
            localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
        }
        ultimoControleEm = Date.now();
        return !botao.classList.contains('on');
    }
    // 3.43.39: depois do CAPTCHA o bot precisa voltar ligado. O clique físico pode ser perdido
    // (janela sem foco/transição de arena), então confere e tenta de novo.
    // 3.43.63: sem foco, espera o jogo voltar em vez de usar click() sintético (real:0 no log de ações).
    async function retomarBot() {
        const ligado = () => !!document.getElementById('arcbot-liga')?.classList.contains('on');
        if (ligado()) return true;
        ultimoControleEm = Date.now();
        for (let i = 0; i < 3 && !ligado(); i++) {
            const b = document.getElementById('arcbot-liga');
            const A = globalThis.VTAHK;
            if (!b || !A || A.emFoco?.() === false) break;
            marcarCliqueObservador();
            await A.clique(b);
            if (await A.aguardar(ligado, 850)) break;
            await new Promise(r => setTimeout(r, 150));
        }
        // 0.4.4: reforco definitivo. Se o botao ficou dessincronizado do cfg interno, o
        // pausar+retomar normaliza os dois lados; caso contrario, retomar sozinho liga.
        if (!ligado() && typeof RT?.core?.retomar === 'function') {
            try {
                if (RT.core.cfg?.ligado) RT.core.pausar();
                RT.core.retomar();
            } catch (_) {}
            await new Promise(r => setTimeout(r, 80));
        }
        // Só usa o clique DOM quando nao existe ponte AHK (testes); com AHK, nunca gera real:0.
        if (!ligado() && !globalThis.VTAHK) document.getElementById('arcbot-liga')?.click();
        ultimoControleEm = Date.now();
        return ligado();
    }
    function garantirParada() {
        if (parando) return parando;
        parando = pararBot().catch(() => false).finally(() => {
            parando = null;
            ultimoControleEm = Date.now();
        });
        return parando;
    }
    function garantirRetomada() {
        if (retomando) return retomando;
        retomando = retomarBot().then((ok) => {
            if (!ok && run) registrar('retomada_falhou');
            return ok;
        }).catch(() => false).finally(() => {
            retomando = null;
            ultimoControleEm = Date.now();
        });
        return retomando;
    }
    function mostrar(mensagem) {
        if (statusEl && statusEl.textContent !== mensagem) statusEl.textContent = mensagem;
        if (pausaEl) {
            const rotulo = run && ESTADOS_ATIVOS.includes(run.estado) && run.pausado ? 'Retomar' : 'Pausar';
            const desabilitado = !run || !ESTADOS_ATIVOS.includes(run.estado);
            if (pausaEl.textContent !== rotulo) pausaEl.textContent = rotulo;
            if (pausaEl.disabled !== desabilitado) pausaEl.disabled = desabilitado;
        }
    }
    function definirPausa(pausado, controlarBot = true) {
        if (!run || !ESTADOS_ATIVOS.includes(run.estado)) return;
        if (!!run.pausado === !!pausado) return;
        run.pausado = !!pausado;
        registrar(run.pausado ? 'pausa_pelo_operador' : 'retomada_pelo_operador');
        if (controlarBot) {
            if (run.pausado) garantirParada();
            else if (run.estado === 'rodando' && !detectarCaptcha(document)) {
                garantirRetomada();
            }
        }
        mostrar(run.pausado ? 'Pausado pelo operador. Use Retomar ou o botão do Bot de Chefes.' : 'Ensaio retomado.');
    }
    function devolverControleManual() {
        if (!run || ESTADOS_ATIVOS.includes(run.estado) || run.restaurado) return;
        run.restaurado = true;
        localStorage.removeItem(IGNORADOS_KEY);
        registrar('controle_manual_devolvido');
        mostrar('Bot sob controle manual. O ensaio está encerrado.');
    }
    function sincronizarControleManual() {
        if (!run) return;
        const b = document.getElementById('arcbot-liga');
        if (!b) return;
        const ligado = b.classList.contains('on');
        if (ESTADOS_ATIVOS.includes(run.estado)) {
            // Nos estados de CAPTCHA o observador desliga o bot de propósito; não é pausa do operador.
            if (run.estado === 'rodando') definirPausa(!ligado, false);
        } else if (ligado) {
            devolverControleManual();
        }
    }
    function baixar(nome, conteudo, tipo) {
        const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
        const a = document.createElement('a');
        a.href = url; a.download = nome;
        document.body.appendChild(a); VTAHK.clique(a); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    function salvarRelatorioFinal() {
        if (!run || run.relatorioFinalGeradoEm) return;
        descartarPixels(run);
        run.relatorioFinalGeradoEm = new Date(Date.now()).toISOString();
        registrar('relatorio_final_gerado');
        baixar('arc-captcha-relatorio-final-' + run.id + '.json', JSON.stringify(compilarRelatorio(run), null, 2), 'application/json');
    }
    function imagemDoDesafio(challenge) {
        const canvas = challenge.container.querySelector('canvas');
        if (canvas) return canvas.toDataURL('image/png');
        const img = challenge.container.querySelector('img');
        if (!img) throw new Error('imagem_ausente');
        const src = img.currentSrc || img.src || '';
        if (/^data:image\/(png|jpeg|webp);base64,/.test(src)) return src;
        // O desafio pode ser um SVG, blob ou uma URL de imagem já carregada.
        // Copia seus pixels pelo navegador, sem buscar URLs ou ler dados do jogo.
        const largura = img.naturalWidth, altura = img.naturalHeight;
        if (!img.complete || !largura || !altura) throw new Error('imagem_nao_carregada');
        if (largura > 1024 || altura > 1024 || largura * altura > 500000) throw new Error('dimensoes_invalidas');
        const copia = img.ownerDocument.createElement('canvas');
        copia.width = largura; copia.height = altura;
        const contexto = copia.getContext('2d');
        if (!contexto) throw new Error('canvas_indisponivel');
        contexto.drawImage(img, 0, 0);
        return copia.toDataURL('image/png');
    }
    async function aguardarImagem(challenge) {
        if (challenge.container.querySelector('canvas')) return;
        const img = challenge.container.querySelector('img');
        if (!img || img.complete) return;
        await new Promise((resolve, reject) => {
            const concluir = (erro) => {
                clearTimeout(timer);
                img.removeEventListener('load', carregou);
                img.removeEventListener('error', falhou);
                erro ? reject(new Error('imagem_nao_carregada')) : resolve();
            };
            const carregou = () => concluir(false), falhou = () => concluir(true);
            const timer = setTimeout(falhou, 2000);
            img.addEventListener('load', carregou, { once: true });
            img.addEventListener('error', falhou, { once: true });
            if (img.complete) concluir(!img.naturalWidth);
        });
    }
    async function guardarImagem(challenge, permitirEncerrado = false) {
        const runId = run.id, tentativa = run.tentativasChefe;
        const aindaAtual = () => run && run.id === runId && run.tentativasChefe === tentativa &&
            (permitirEncerrado || ESTADOS_ATIVOS.includes(run.estado));
        try {
            await aguardarImagem(challenge);
            if (!aindaAtual()) return null;
            const dataUrl = imagemDoDesafio(challenge);
            if (!dataUrl || !/^data:image\/(png|jpeg|webp);base64,/.test(dataUrl) || dataUrl.length > 200000) {
                registrar('imagem_nao_exportavel', { motivo: 'Faça uma captura de tela pelo navegador.' });
                return null;
            }
            const bytes = Uint8Array.from(atob(dataUrl.split(',')[1]), (c) => c.charCodeAt(0));
            const digest = await crypto.subtle.digest('SHA-256', bytes);
            if (!aindaAtual()) return null;
            const imagem = { dataUrl, sha256: Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, '0')).join('') };
            run.imagens = run.imagens || [];
            const anterior = run.imagens.find((i) => i.sha256 === imagem.sha256);
            if (anterior) anterior.dataUrl = imagem.dataUrl;
            else run.imagens.push(imagem);
            registrar('imagem_capturada', { sha256: imagem.sha256 });
            return imagem;
        } catch (e) {
            const motivos = ['imagem_ausente', 'imagem_nao_carregada', 'dimensoes_invalidas', 'canvas_indisponivel'];
            const motivo = motivos.includes(e.message) ? e.message : e.name === 'SecurityError' ? 'canvas_restrito_por_origem' : 'erro_ao_copiar_imagem';
            registrar('imagem_nao_exportavel', { motivo });
            return null;
        }
    }
    async function falharSolver(estado, dados = {}) {
        if (!run) return;
        if (FALHAS_CAPTCHA.includes(estado)) {
            registrar('falha_captcha', { motivo: estado, tentativa: run.tentativasChefe || 1, chefe: run.chefeAtual, ...dados });
            if ((run.tentativasChefe || 1) >= LIMITE_TENTATIVAS_CAPTCHA) { desistirDoChefe(estado); return; }
            run.estado = 'aguardando_novo_captcha'; run.transicaoEm = Date.now();
            run.renovacaoSolicitada = false;
            persistir();
            return;
        }
        run.estado = estado;
        const confirmado = await garantirParada();
        registrar(estado, { ...dados, botDesligadoConfirmado: confirmado });
        salvarRelatorioFinal();
    }
    function tentarCaptcha(challenge) {
        descartarPixels(run);
        run.tentativasChefe = (run.tentativasChefe || 0) + 1;
        run.estado = 'captcha_detectado'; run.transicaoEm = Date.now();
        run.hashDesafioAtual = null;
        run.renovacaoSolicitada = false;
        run.respostaRegistrada = false;
        const idDaCaptura = run.id, tentativa = run.tentativasChefe;
        registrar('tentativa_captcha', { numero: tentativa, chefe: run.chefeAtual });
        guardarImagem(challenge).then((imagem) => {
            if (run && run.id === idDaCaptura && run.tentativasChefe === tentativa && run.estado === 'captcha_detectado' && run.modo === 'automatico') resolverLocal(challenge, imagem);
        });
    }
    function imagemMudou(challenge) {
        const antiga = (run.imagens || []).find((i) => i.sha256 === run.hashDesafioAtual);
        try { return !!antiga?.dataUrl && imagemDoDesafio(challenge) !== antiga.dataUrl; }
        catch (e) { return false; }
    }
    function processarRepeticao(challenge, arena) {
        if ((run.tentativasChefe || 0) >= LIMITE_TENTATIVAS_CAPTCHA) { desistirDoChefe('limite_de_tentativas_captcha'); return; }
        if (!challenge) {
            RT?.core.liberarCaptcha?.();
            if (['upar', 'pesca', 'pocoes', 'chefesXP', 'globais', 'chefesMineracao', 'chefesPesca', 'evento', 'mapa'].includes(run.atividade)) return;
            if (!arena && Date.now() - run.transicaoEm >= 3000) desistirDoChefe('desafio_fechado_sem_entrada');
            return;
        }
        if (imagemMudou(challenge)) { tentarCaptcha(challenge); return; }
        if (!run.renovacaoSolicitada) {
            run.renovacaoSolicitada = true;
            if (renovarCaptcha(challenge, document)) registrar('renovacao_de_imagem_solicitada');
        }
        if (Date.now() - run.transicaoEm < 3000) return;
        if ((run.imagensRespondidas || []).includes(run.hashDesafioAtual)) {
            desistirDoChefe('imagem_nao_renovada'); return;
        }
        // Falhas de captura ou serviço podem ser transitórias; nenhuma resposta foi enviada.
        tentarCaptcha(challenge);
    }
    function desistirDoChefe(motivo, dados = {}) {
        garantirParada();
        run.estado = 'cancelando_chefe';
        run.transicaoEm = Date.now();
        const chefe = run.chefeAtual;
        const chave = chefe && chefe.chave || 'nao_identificado';
        try {
            const ignorados = ler(IGNORADOS_KEY) || {};
            delete ignorados[chave];
            localStorage.setItem(IGNORADOS_KEY, JSON.stringify(ignorados));
        } catch (e) { /* A retomada do bot ainda permite uma nova tentativa nesta página. */ }
        run.cancelamento = { chefe, motivo, reentrar: true, solicitado: false, em: 0 };
        registrar('reentrada_apos_falhas', { motivo, chefe, ...dados });
        if (!run.pausado) processarDesistencia();
    }
    function processarDesistencia() {
        const cancelamento = run.cancelamento;
        const challenge = detectarCaptcha(document);
        if (!challenge) {
            RT?.core.liberarCaptcha?.();
            run.desistencias = (run.desistencias || 0) + 1;
            registrar('captcha_cancelado', { chefe: cancelamento.chefe, motivo: cancelamento.motivo });
            run.tentativasChefe = 0;
            run.hashDesafioAtual = null;
            run.renovacaoSolicitada = false;
            run.respostaRegistrada = false;
            registrar('reentrada_liberada', { chefe: cancelamento.chefe });
            run.cancelamento = null;
            descartarPixels(run);
            run.estado = 'rodando';
            persistir();
            const b = document.getElementById('arcbot-liga');
            if (b && !b.classList.contains('on')) VTAHK.clique(b);
            return;
        }
        if (!cancelamento.solicitado) {
            if (!fecharCaptcha(challenge, document)) {
                if (!cancelamento.erroRegistrado) { cancelamento.erroRegistrado = true; registrar('fechamento_pendente', { motivo: 'botao_nao_encontrado' }); }
                return;
            }
            cancelamento.solicitado = true; cancelamento.em = Date.now();
            registrar('cancelamento_solicitado', { chefe: cancelamento.chefe });
        } else if (Date.now() - cancelamento.em >= 3000 && !cancelamento.erroRegistrado) {
            cancelamento.erroRegistrado = true; registrar('fechamento_pendente', { motivo: 'janela_ainda_visivel' });
        }
    }
    function resolverLocal(challenge, imagem) {
        if (!imagem) { falharSolver('imagem_indisponivel'); return; }
        run.hashDesafioAtual = imagem.sha256;
        const token = GM_getValue('arcAuditSolverToken', '');
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['X-ARC-Audit-Token'] = token;
        run.imagensTentadas = run.imagensTentadas || [];
        if ((run.imagensRespondidas || []).includes(imagem.sha256)) { falharSolver('desafio_repetido'); return; }
        run.imagensTentadas.push(imagem.sha256);
        const runId = run.id, tentativa = run.tentativasChefe;
        const atualAinda = () => run && run.id === runId && run.tentativasChefe === tentativa && run.estado === 'ocr_em_andamento';
        run.estado = 'ocr_em_andamento'; run.transicaoEm = Date.now();
        registrar('ocr_solicitado', { sha256: imagem.sha256 });
        GM_xmlhttpRequest({
            method: 'POST', url: 'http://127.0.0.1:8765/solve', timeout: 20000,
            headers,
            data: JSON.stringify({ run_id: runId, image: imagem.dataUrl, sha256: imagem.sha256 }),
            onload: async (resposta) => {
                if (!atualAinda()) return;
                try {
                    if (resposta.status !== 200) { falharSolver('erro_no_servico_ocr'); return; }
                    const leitura = JSON.parse(resposta.responseText);
                    if (leitura.status !== 'candidate' || !/^[0-9]{4,}$/.test(leitura.candidate || '') || leitura.sha256 !== imagem.sha256) {
                        const leituras = Array.isArray(leitura.readings) ? leitura.readings.slice(0, 2).map((r) => ({
                            modelo: String(r.model || '').slice(0, 50), leitura: String(r.reading || '').slice(0, 20),
                            sanitizada: String(r.sanitized || '').slice(0, 20),
                        })) : [];
                        falharSolver('ocr_absteve', { sha256: imagem.sha256, leituras, duracaoMs: leitura.duration_ms }); return;
                    }
                    const atrasoMs = atrasoRespostaCaptcha();
                    registrar('aguardando_envio_captcha', { atrasoMs, sha256: imagem.sha256 });
                    await new Promise((resolve) => setTimeout(resolve, atrasoMs));
                    while (atualAinda() && run.pausado) {
                        await new Promise((resolve) => setTimeout(resolve, 250));
                    }
                    if (!atualAinda()) return;
                    const atual = detectarCaptcha(document);
                    if (!atual || atual.input !== challenge.input || imagemDoDesafio(atual) !== imagem.dataUrl) {
                        falharSolver('desafio_mudou'); return;
                    }
                    run.estado = 'resposta_enviada'; run.transicaoEm = Date.now();
                    registrar('ocr_candidato_enviado', {
                        candidato: leitura.candidate, sha256: imagem.sha256,
                        duracaoMs: leitura.duration_ms, criterio: leitura.criterion,
                    });
                    // 3.44.0: resposta digitada como teclado real pela ponte AHK (clique no campo + digitar).
                    // Sem a ponte (uso avulso/testes), usa o caminho antigo de valor direto.
                    run.imagensRespondidas = run.imagensRespondidas || [];
                    run.imagensRespondidas.push(imagem.sha256);
                    persistir();
                    const A = globalThis.VTAHK;
                    if (!A || typeof A.clique !== 'function' || typeof A.digitar !== 'function') {
                        falharSolver('ponte_ahk_indisponivel'); return;
                    }
                    const okClique = await A.clique(atual.input);
                    await new Promise((r) => setTimeout(r, 90 + Math.floor(Math.random() * 180)));
                    const okTipo = okClique ? await A.digitar(leitura.candidate) : false;
                    if (!okTipo || String(atual.input.value || '') !== leitura.candidate) {
                        falharSolver('falha_ponte_captcha'); return;
                    }
                } catch (e) { falharSolver('erro_ao_enviar_resposta'); }
            },
            onerror: () => { if (atualAinda()) falharSolver('servico_ocr_indisponivel'); },
            ontimeout: () => { if (atualAinda()) falharSolver('timeout_ocr'); },
        });
    }
    function configurarSolver() {
        const token = prompt('Chave opcional: o OCR local atual funciona sem chave. Use apenas se ativou --require-token ou ainda usa um serviço antigo. Deixe vazio para remover a chave salva.', '');
        if (token !== null) {
            GM_setValue('arcAuditSolverToken', token.trim());
            mostrar(token.trim() ? 'Chave opcional salva.' : 'OCR configurado sem chave. Inicie o serviço e use Iniciar automático.');
        }
    }
    function iniciar(automatico = false) {
        if (run && ESTADOS_ATIVOS.includes(run.estado)) {
            mostrar('Encerre e exporte o ensaio atual antes de começar outro.'); return;
        }
        if (!document.getElementById('arcbot-liga')) { mostrar('Instale e habilite também o Bot de Chefes original.'); return; }
        if (!RT && emEncontro()) {
            mostrar('Inicie a demonstração fora da arena de chefe.'); return;
        }
        if (!RT && detectarCaptcha(document)) { mostrar('Já existe um CAPTCHA aberto. Exporte ou encerre esse caso primeiro.'); return; }
        if (!localStorage.getItem(BACKUP_KEY)) localStorage.setItem(BACKUP_KEY, JSON.stringify(ler(CFG_KEY) || {}));
        const anterior = ler(CFG_KEY) || {};
        const backup = ler(BACKUP_KEY) || {};
        const cfg = RT ? { ...anterior, ligado: true } : configuracaoTeste({ ...anterior, ntfy: anterior.ntfy || backup.ntfy || '' });
        localStorage.removeItem(IGNORADOS_KEY);
        run = {
            esquema: 'arc-captcha-audit/1', id: crypto.randomUUID(), estado: 'rodando',
            inicio: new Date().toISOString(), expiraEm: null, transicaoEm: Date.now(),
            entradas: 0, limiteEntradas: null, eventos: [],
            entradasLiberadas: 0, imagens: [], imagensTentadas: [], imagensRespondidas: [], tentativasChefe: 0,
            atividade: atividadeAtual() || 'globais',
            modo: automatico ? 'automatico' : 'manual',
            metodo: automatico ? 'ARC Bot + OCR local ddddocr, candidata sanitizada válida e não ambígua' : 'Bot de Chefes + resposta fornecida pelo operador',
            pausado: false,
            configuracao: { compras: !!cfg.comprarPocoes, vendas: !!(cfg.vendaLeilao || cfg.vendaFerreiro), cacada: !!cfg.cacada, ovos: !!cfg.ovos, notificacoesExternas: !!cfg.ntfy },
        };
        registrar('inicio', { caminho: location.pathname, execucaoContinua: true });
        localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
        if (RT) Object.assign(RT.core.cfg, cfg);
        else location.reload();
    }
    // ARC 5.6 (hardening): permite iniciar o automático sem botão.click() sintético
    // (isTrusted=false, que o acoes_log.js do jogo registra como real:0).
    try {
        Object.defineProperty(globalThis, 'arcCaptchaIniciarAuto', {
            value: () => iniciar(true), configurable: true,
        });
    } catch (_) {}
    async function encerrar() {
        if (!run) { mostrar('Nenhuma demonstração iniciada.'); return; }
        const confirmado = await garantirParada();
        run.estado = 'encerrado_pelo_operador';
        localStorage.removeItem(IGNORADOS_KEY);
        registrar('encerramento', { botDesligadoConfirmado: confirmado });
        salvarRelatorioFinal();
        mostrar('Demonstração encerrada. Relatório final gerado.');
    }
    function restaurar() {
        const antiga = ler(BACKUP_KEY);
        if (!antiga) { mostrar('Não há configuração anterior salva.'); return; }
        garantirParada();
        localStorage.setItem(CFG_KEY, JSON.stringify({ ...antiga, ligado: false }));
        localStorage.removeItem(BACKUP_KEY);
        localStorage.removeItem(IGNORADOS_KEY);
        if (run) { run.estado = 'encerrado_pelo_operador'; run.restaurado = true; registrar('configuracao_restaurada'); salvarRelatorioFinal(); }
        location.reload();
    }
    if (RT) RT.encerrarAuditoria = () => {
        if (!run || !ESTADOS_ATIVOS.includes(run.estado)) return false;
        encerrar(); return true;
    };
    let ocupado = false, cliquesObservadorPendentes = [];
    let parando = null, retomando = null, ultimoControleEm = 0, ultimoCliqueHumanoEm = 0;
    async function observar() {
        if (!run || ocupado) return;
        ocupado = true;
        try {
            // Se o bot inicializar depois do observador, o estado terminal ainda
            // deve impedir que uma configuração antiga continue rodando.
            const ativo = ESTADOS_ATIVOS.includes(run.estado);
            if (!ativo) {
                const b = document.getElementById('arcbot-liga');
                if (!run.restaurado && b && b.classList.contains('on')) garantirParada();
                if (['encerrado_pelo_operador', 'limite_de_tempo', 'limite_de_entradas', 'entrada_observada', 'erro_no_observador'].includes(run.estado)) salvarRelatorioFinal();
                mostrar(ultimoErro || (run.restaurado ? 'Bot sob controle manual. Ensaio encerrado.' : run.estado + ' | ensaio encerrado; exporte a evidência'));
                return;
            }
            // 3.38.0: o bot foi religado por um clique sintético (/ligar do celular, @vem, agenda).
            // Antes a pausa antiga desligava o bot de novo em 250 ms.
            if (run.pausado && document.getElementById('arcbot-liga')?.classList.contains('on')) definirPausa(false, false);
            if (run.pausado) {
                garantirParada();
                mostrar('Pausado pelo operador. Use Retomar ou o botão do Bot de Chefes.');
                return;
            }
            if (run.estado === 'cancelando_chefe') {
                processarDesistencia();
                mostrar(run.estado + ' | reentradas após falhas: ' + (run.desistencias || 0));
                return;
            }
            // Na espera, uma varredura por segundo; desafio ativo mantém os 250 ms.
            if (run.estado === 'rodando') {
                const agora = Date.now();
                if (agora >= ultimaBuscaEmEspera && agora - ultimaBuscaEmEspera < 1000) return;
                ultimaBuscaEmEspera = agora;
            }
            const challenge = detectarCaptcha(document);
            const mapa = texto(document.querySelector('.rmp-mini'));
            const arena = emEncontro();
            if (run.estado === 'resposta_enviada' && challenge && imagemMudou(challenge)) {
                falharSolver('imagem_renovada_apos_resposta');
            }
            if (run.estado === 'aguardando_novo_captcha') {
                processarRepeticao(challenge, arena);
                if (!arena && run.estado === 'aguardando_novo_captcha') mostrar('CAPTCHA: tentativa ' + (run.tentativasChefe || 1) + '/' + LIMITE_TENTATIVAS_CAPTCHA + ' | aguardando nova leitura');
            }
            // 0.4.4: reconciliador. Depois do CAPTCHA (ou de um clique atrasado do proprio
            // observador), se a sessao automatica esta rodando e o botao ficou desligado,
            // religa sozinho. Nao interfere em pausa manual (run.pausado) nem durante CAPTCHA.
            if (run.estado === 'rodando' && !run.pausado && run.modo === 'automatico' && !challenge &&
                !retomando && !document.getElementById('arcbot-liga')?.classList.contains('on') &&
                Date.now() - Math.max(ultimoControleEm, ultimoCliqueHumanoEm) >= 1200) {
                garantirRetomada();
            }
            const proximo = decidir(run, { captcha: !!challenge, arena, agora: Date.now() });
            if (proximo) {
                if (FALHAS_CAPTCHA.includes(proximo)) { falharSolver(proximo); return; }
                run.estado = proximo;
                run.transicaoEm = Date.now();
                registrar(proximo, { mapa, botDesligadoConfirmado: await garantirParada() });
                if (proximo === 'captcha_detectado') {
                    tentarCaptcha(challenge);
                }
                if (proximo === 'entrada_observada' || proximo === 'desafio_concluido') {
                    RT?.core.liberarCaptcha?.();
                    if (proximo === 'entrada_observada') run.entradasLiberadas = (run.entradasLiberadas || 0) + 1;
                    else run.desafiosResolvidos = (run.desafiosResolvidos || 0) + 1;
                    run.tentativasChefe = 0;
                    run.hashDesafioAtual = null;
                    run.renovacaoSolicitada = false;
                    run.respostaRegistrada = false;
                    descartarPixels(run);
                    if (run.modo === 'automatico') {
                        run.estado = 'rodando';
                        registrar('retomada_do_bot');
                        garantirRetomada();
                    }
                    persistir();
                }
            }
            // Impede que o bot continue fazendo cliques enquanto o operador examina o desafio.
            if (challenge && ['captcha_detectado', 'ocr_em_andamento', 'resposta_enviada', 'aguardando_resultado', 'aguardando_novo_captcha'].includes(run.estado)) {
                const b = document.getElementById('arcbot-liga');
                if (b && b.classList.contains('on')) garantirParada();
            }
            mostrar(ultimoErro || run.estado + ' | entradas: ' + run.entradas + ' | CAPTCHA: ' + (run.tentativasChefe || 0) + '/' + LIMITE_TENTATIVAS_CAPTCHA + ' | liberadas: ' + (run.entradasLiberadas || 0) + ' | reentradas: ' + (run.desistencias || 0));
        } catch (e) {
            try { await garantirParada(); } catch (ignorar) {}
            if (run) { run.estado = 'erro_no_observador'; registrar('erro', { mensagem: 'Observador interrompido; verifique o estado do bot.' }); }
            mostrar('Observador interrompido. Confira se o bot está desligado e exporte o JSON.');
        } finally { ocupado = false; }
    }
    function montar() {
        if (run && RT && ESTADOS_ATIVOS.includes(run.estado) && run.atividade !== atividadeAtual()) {
            run.atividade = atividadeAtual();
            registrar('atividade_alterada', { atividade: run.atividade });
        }
        painel = document.createElement('section');
        painel.id = 'arc-audit-captcha';
        painel.style.cssText = 'position:fixed;right:12px;top:12px;z-index:2147483647;width:310px;background:#132433;color:#fff;padding:12px;border:1px solid #75cbd4;border-radius:10px;font:12px/1.5 Arial';
        const cabecalho = document.createElement('div');
        cabecalho.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:move;user-select:none;touch-action:none';
        const titulo = document.createElement('strong');
        titulo.textContent = 'ARC | Auditoria de CAPTCHA v' + VERSAO;
        cabecalho.appendChild(titulo);
        const minimizar = document.createElement('button');
        minimizar.type = 'button';
        minimizar.style.cssText = 'cursor:pointer;padding:3px 6px';
        cabecalho.appendChild(minimizar);
        painel.appendChild(cabecalho);
        const conteudo = document.createElement('div');
        painel.appendChild(conteudo);
        let minimizado = false, posicao = null, arrasto = null;
        try {
            minimizado = GM_getValue('arcAuditPanelMinimized', false) === true;
            const p = GM_getValue('arcAuditPanelPos', null);
            if (p && Number.isFinite(p.left) && Number.isFinite(p.top)) posicao = p;
        } catch (e) { /* Usa a posição padrão. */ }
        const posicionar = (p) => {
            const r = painel.getBoundingClientRect();
            const left = Math.max(0, Math.min(p.left, (window.innerWidth || 1024) - r.width));
            const top = Math.max(0, Math.min(p.top, (window.innerHeight || 768) - r.height));
            painel.style.left = left + 'px'; painel.style.top = top + 'px'; painel.style.right = 'auto';
            posicao = { left, top };
        };
        const aplicarMinimo = () => {
            conteudo.hidden = minimizado;
            painel.style.width = minimizado ? '260px' : '310px';
            minimizar.textContent = minimizado ? 'Expandir' : 'Minimizar';
            minimizar.ariaLabel = minimizar.textContent + ' painel de auditoria';
            if (posicao) posicionar(posicao);
        };
        minimizar.addEventListener('click', () => {
            minimizado = !minimizado;
            GM_setValue('arcAuditPanelMinimized', minimizado);
            aplicarMinimo();
        });
        cabecalho.addEventListener('pointerdown', (e) => {
            if (e.button !== 0 || e.target.closest('button')) return;
            const r = painel.getBoundingClientRect();
            arrasto = { x: e.clientX - r.left, y: e.clientY - r.top };
            e.preventDefault();
        });
        document.addEventListener('pointermove', (e) => {
            if (arrasto) posicionar({ left: e.clientX - arrasto.x, top: e.clientY - arrasto.y });
        });
        document.addEventListener('pointerup', () => {
            if (!arrasto) return;
            arrasto = null;
            if (posicao) GM_setValue('arcAuditPanelPos', posicao);
        });
        window.addEventListener?.('resize', () => { if (posicao) posicionar(posicao); });
        statusEl = document.createElement('p');
        statusEl.textContent = run ? run.estado : 'Pronto. OCR local sem chave; execução contínua até Encerrar.';
        conteudo.appendChild(statusEl);
        for (const [rotulo, acao] of [
            ['Chave do OCR (opcional)', configurarSolver],
            ['Iniciar automático', () => iniciar(true)],
            ['Iniciar com resposta manual', () => iniciar(false)],
            ['Pausar', () => definirPausa(!(run && run.pausado))],
            ['Encerrar', encerrar],
            ['Exportar JSON', () => {
                if (!run) { mostrar('Inicie uma demonstração antes de exportar.'); return; }
                const exportacao = compilarRelatorio(run);
                baixar('arc-captcha-' + run.id + '.json', JSON.stringify(exportacao, null, 2), 'application/json');
            }],
            ['Exportar imagem', async () => {
                if (run && !(run.imagens || []).some((i) => i.dataUrl)) {
                    const challenge = detectarCaptcha(document);
                    if (challenge) await guardarImagem(challenge, true);
                }
                const imagens = (run && run.imagens || []).filter((i) => i.dataUrl);
                if (!imagens.length) { mostrar('Imagens concluídas foram descartadas; os hashes e resultados continuam no JSON. Exporte a imagem enquanto o desafio estiver aberto.'); return; }
                for (const imagem of imagens) {
                    const mime = imagem.dataUrl.split(';')[0].slice(5);
                    const bytes = Uint8Array.from(atob(imagem.dataUrl.split(',')[1]), (c) => c.charCodeAt(0));
                    const ext = mime === 'image/png' ? 'png' : mime === 'image/jpeg' ? 'jpg' : 'webp';
                    baixar('arc-captcha-' + run.id + '-' + imagem.sha256.slice(0, 12) + '.' + ext, bytes, mime);
                }
                if (!ESTADOS_ATIVOS.includes(run.estado)) { descartarPixels(run); persistir(); }
            }],
            ['Restaurar configuração anterior', restaurar],
        ]) {
            const b = document.createElement('button');
            b.type = 'button'; b.textContent = rotulo;
            b.style.cssText = 'margin:3px;padding:5px 7px;cursor:pointer';
            b.addEventListener('click', acao); conteudo.appendChild(b);
            if (rotulo === 'Pausar') {
                pausaEl = b;
                pausaEl.disabled = !run || !ESTADOS_ATIVOS.includes(run.estado);
            }
        }
        document.body.appendChild(painel);
        aplicarMinimo();
        if (atividadeAtual() === 'sobrevivencia') { painel.hidden = true; return; }
        if (run && ESTADOS_ATIVOS.includes(run.estado) && (run.expiraEm !== null || run.limiteEntradas !== null)) {
            const anteriores = { expiraEm: run.expiraEm, limiteEntradas: run.limiteEntradas };
            run.expiraEm = null; run.limiteEntradas = null;
            registrar('limites_globais_removidos', { anteriores });
        }
        if (run && ESTADOS_ATIVOS.includes(run.estado) && localStorage.getItem(IGNORADOS_KEY)) {
            localStorage.removeItem(IGNORADOS_KEY);
            registrar('bloqueios_de_chefes_removidos');
        }
        if (run && !['captcha_detectado', 'ocr_em_andamento', 'resposta_enviada', 'aguardando_resultado', 'aguardando_novo_captcha'].includes(run.estado)) {
            if (descartarPixels(run)) persistir();
        }
        if (run && run.modo === 'automatico' && ['captcha_detectado', 'ocr_em_andamento'].includes(run.estado)) {
            run.estado = 'aguardando_novo_captcha'; run.transicaoEm = Date.now();
            run.renovacaoSolicitada = false;
            registrar('retomada_apos_recarga');
        }
        document.addEventListener('click', (e) => {
            // 0.4.4: o clique físico que o próprio observador dá no botão não é do operador;
            // consome uma marca pendente, mesmo que o evento chegue atrasado.
            if (!e.isTrusted || !e.target.closest('#arcbot-liga')) return;
            if (consumirCliqueObservador()) return;
            ultimoCliqueHumanoEm = Date.now();
            devolverControleManual();
            setTimeout(sincronizarControleManual, 0);
        }, true);
        document.addEventListener('keydown', (e) => {
            if (e.isTrusted && e.key === 'F8') {
                ultimoCliqueHumanoEm = Date.now();
                devolverControleManual();
                setTimeout(sincronizarControleManual, 0);
            }
        }, true);
        document.addEventListener('click', (e) => {
            if (!run || run.estado !== 'rodando') return;
            const b = e.target.closest('button');
            if (!b) return;
            const global = /^(enter|entrar)$/i.test(texto(b)) && b.closest('#wbList, #wbRows, .wb-abox');
            const mapa = RT && ['upar', 'mapa'].includes(atividadeAtual()) && b.matches('.amf-ir.amf-enf');
            const dungeon = atividadeAtual() === 'dungeon' && /^Entrar$/i.test(texto(b)) && b.closest('.amk-carta');
            if (!global && !mapa && !dungeon) return;
            run.entradas++;
            ultimaBuscaEmEspera = -Infinity;
            run.chefeAtual = identificarChefe(b);
            run.tentativasChefe = 0;
            run.hashDesafioAtual = null;
            registrar('tentativa_de_entrada', { numero: run.entradas, chefe: run.chefeAtual });
        }, true);
        document.addEventListener('input', (e) => {
            if (!run || !['rodando', 'captcha_detectado'].includes(run.estado)) return;
            const challenge = detectarCaptcha(document);
            if (!challenge || challenge.input !== e.target || String(e.target.value).length !== 4 || run.respostaRegistrada) return;
            run.respostaRegistrada = true;
            registrar('resposta_de_4_caracteres_digitada');
        }, true);
        setInterval(observar, 250);
        observar();
    }
    const iniciarObservador = () => {
        try { montar(); }
        catch (e) {
            try { localStorage.setItem('__obsErr', String(e && e.stack || e)); } catch (_) {}
            console.error('[ARC observador] falha ao montar', e);
        }
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciarObservador, { once: true });
    else iniciarObservador();
})();
