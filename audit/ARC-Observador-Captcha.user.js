// ==UserScript==
// @name         ARC - Observador de CAPTCHA (auditoria)
// @namespace    arc-auditoria-captcha
// @version      0.2.5
// @description  Integra o Bot de Chefes ao OCR local em um ensaio limitado e exporta os resultados observados.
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
    const RUN_KEY = 'arcAuditoriaCaptchaRun';
    const BACKUP_KEY = 'arcAuditoriaCaptchaBackup';
    const CFG_KEY = 'arcBotCfg';
    const LIMITE_MS = 60 * 60000;
    const LIMITE_ENTRADAS = 12;
    const ESTADOS_ATIVOS = ['rodando', 'captcha_detectado', 'ocr_em_andamento', 'resposta_enviada', 'aguardando_resultado'];
    const atrasoRespostaCaptcha = (sortear = Math.random) => 200 + Math.floor(sortear() * 801);
    const normalizar = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const texto = (el) => String(el && (el.innerText || el.textContent) || '').replace(/\s+/g, ' ').trim();
    function visivel(el, doc) {
        if (!el || el.hidden) return false;
        const r = el.getBoundingClientRect(), css = doc.defaultView.getComputedStyle(el);
        return r.width > 0 && r.height > 0 && css.visibility !== 'hidden' && css.display !== 'none';
    }
    function detectarCaptcha(doc) {
        for (const input of doc.querySelectorAll('input:not([type="hidden"])')) {
            if (!visivel(input, doc)) continue;
            let el = input.parentElement;
            for (let n = 0; el && n < 6 && el !== doc.body; n++, el = el.parentElement) {
                const t = normalizar(texto(el));
                if (t.length > 2000) break;
                if (/captcha|type the numbers in the image|digite os numeros.*imagem|confirm it.s you|confirme que.*voce/.test(t) &&
                    el.querySelector('canvas, img') && visivel(el, doc)) return { container: el, input };
            }
        }
        return null;
    }
    function configuracaoTeste(antiga) {
        return {
            ...antiga, ligado: true, entrarChefes: true, usarSkills: true, usarPocoes: true,
            comprarPocoes: false, vendaLeilao: false, vendaFerreiro: false,
            cacada: true, ovos: true, avisos: true, ntfy: antiga.ntfy || '',
        };
    }
    function decidir(run, observacao) {
        if (!run || !['rodando', 'captcha_detectado', 'ocr_em_andamento', 'resposta_enviada', 'aguardando_resultado'].includes(run.estado)) return null;
        if (observacao.agora >= run.expiraEm) return 'limite_de_tempo';
        if (run.pausado) return null;
        if (['captcha_detectado', 'ocr_em_andamento', 'resposta_enviada', 'aguardando_resultado'].includes(run.estado) && !observacao.captcha && observacao.arena) return 'entrada_observada';
        if (run.estado === 'resposta_enviada' && observacao.agora - run.transicaoEm >= 8000) return 'resposta_sem_entrada_observada';
        if (observacao.captcha) return run.estado === 'rodando' ? 'captcha_detectado' : null;
        if (run.estado === 'captcha_detectado') return 'aguardando_resultado';
        if (run.estado === 'aguardando_resultado' && observacao.agora - run.transicaoEm >= 8000) return 'fechado_sem_entrada_observada';
        if (run.estado === 'rodando' && run.entradas >= LIMITE_ENTRADAS) return 'limite_de_entradas';
        return null;
    }
    // As mesmas funções usadas pelo observador ficam disponíveis aos testes locais.
    if (typeof module === 'object' && module.exports) {
        module.exports = { normalizar, detectarCaptcha, configuracaoTeste, decidir, imagemDoDesafio, aguardarImagem, atrasoRespostaCaptcha, LIMITE_MS, LIMITE_ENTRADAS };
        return;
    }
    if (window.top !== window.self) return;
    if (!/^\/jogar(?:[/.]|$)/.test(location.pathname)) return;
    const ler = (key) => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } };
    let run = ler(RUN_KEY), painel, statusEl, pausaEl, ultimoErro = '';
    function persistir() {
        try { if (run) localStorage.setItem(RUN_KEY, JSON.stringify(run)); }
        catch (e) { ultimoErro = 'Não consegui salvar a evidência local. Exporte o JSON antes de fechar.'; }
    }
    function registrar(tipo, dados = {}) {
        if (!run) return;
        run.eventos.push({ em: new Date().toISOString(), tipo, ...dados });
        if (run.eventos.length > 100) run.eventos.shift();
        persistir();
    }
    function pararBot() {
        const botao = document.getElementById('arcbot-liga');
        if (botao && botao.classList.contains('on')) botao.click();
        const cfg = ler(CFG_KEY) || {};
        cfg.ligado = false;
        localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
        return !!botao && !botao.classList.contains('on');
    }
    function mostrar(mensagem) {
        if (statusEl && statusEl.textContent !== mensagem) statusEl.textContent = mensagem;
        if (pausaEl) {
            pausaEl.textContent = run && ESTADOS_ATIVOS.includes(run.estado) && run.pausado ? 'Retomar' : 'Pausar';
            pausaEl.disabled = !run || !ESTADOS_ATIVOS.includes(run.estado);
        }
    }
    function definirPausa(pausado, controlarBot = true) {
        if (!run || !ESTADOS_ATIVOS.includes(run.estado)) return;
        if (Date.now() >= run.expiraEm) {
            run.estado = 'limite_de_tempo'; registrar('limite_de_tempo'); pararBot(); return;
        }
        run.pausado = !!pausado;
        registrar(run.pausado ? 'pausa_pelo_operador' : 'retomada_pelo_operador');
        if (controlarBot) {
            if (run.pausado) pararBot();
            else if (run.estado === 'rodando' && !detectarCaptcha(document)) {
                const b = document.getElementById('arcbot-liga');
                if (b && !b.classList.contains('on')) b.click();
            }
        }
        mostrar(run.pausado ? 'Pausado pelo operador. Use Retomar ou o botão do Bot de Chefes.' : 'Ensaio retomado.');
    }
    function sincronizarControleManual() {
        if (!run) return;
        const b = document.getElementById('arcbot-liga');
        if (!b) return;
        const ligado = b.classList.contains('on');
        if (ESTADOS_ATIVOS.includes(run.estado) && Date.now() < run.expiraEm) {
            definirPausa(!ligado, false);
        } else if (ligado) {
            if (ESTADOS_ATIVOS.includes(run.estado)) run.estado = 'limite_de_tempo';
            run.restaurado = true;
            registrar('controle_manual_devolvido');
            mostrar('Bot sob controle manual. O ensaio está encerrado.');
        }
    }
    function baixar(nome, conteudo, tipo) {
        const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
        const a = document.createElement('a');
        a.href = url; a.download = nome;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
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
    async function guardarImagem(challenge) {
        const runId = run.id;
        try {
            await aguardarImagem(challenge);
            if (!run || run.id !== runId) return null;
            const dataUrl = imagemDoDesafio(challenge);
            if (!dataUrl || !/^data:image\/(png|jpeg|webp);base64,/.test(dataUrl) || dataUrl.length > 200000) {
                registrar('imagem_nao_exportavel', { motivo: 'Faça uma captura de tela pelo navegador.' });
                return null;
            }
            const bytes = Uint8Array.from(atob(dataUrl.split(',')[1]), (c) => c.charCodeAt(0));
            const digest = await crypto.subtle.digest('SHA-256', bytes);
            if (!run || run.id !== runId) return null;
            const imagem = { dataUrl, sha256: Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, '0')).join('') };
            run.imagens = run.imagens || [];
            if (!run.imagens.some((i) => i.sha256 === imagem.sha256)) run.imagens.push(imagem);
            registrar('imagem_preservada', { sha256: imagem.sha256 });
            return imagem;
        } catch (e) {
            const motivos = ['imagem_ausente', 'imagem_nao_carregada', 'dimensoes_invalidas', 'canvas_indisponivel'];
            const motivo = motivos.includes(e.message) ? e.message : e.name === 'SecurityError' ? 'canvas_restrito_por_origem' : 'erro_ao_copiar_imagem';
            registrar('imagem_nao_exportavel', { motivo });
            return null;
        }
    }
    function falharSolver(estado, dados = {}) {
        if (!run) return;
        run.estado = estado;
        registrar(estado, { ...dados, botDesligadoConfirmado: pararBot() });
        exportarDiagnostico();
    }
    function exportarDiagnostico() {
        const falhas = ['imagem_indisponivel', 'token_local_ausente', 'desafio_repetido', 'erro_no_servico_ocr',
            'ocr_absteve', 'desafio_mudou', 'erro_ao_enviar_resposta', 'servico_ocr_indisponivel', 'timeout_ocr', 'erro_no_observador'];
        if (!run || run.diagnosticoExportado || !falhas.includes(run.estado)) return;
        try {
            // Evidência local completa, incluindo os pixels capturados. O token
            // fica no GM_getValue e nunca faz parte do objeto do ensaio.
            baixar('arc-captcha-diagnostico-' + run.id + '.json', JSON.stringify(run, null, 2), 'application/json');
            run.diagnosticoExportado = true;
            persistir();
        } catch (e) { /* A exportação manual continua disponível. */ }
    }
    function resolverLocal(challenge, imagem) {
        if (!imagem) { falharSolver('imagem_indisponivel'); return; }
        const token = GM_getValue('arcAuditSolverToken', '');
        if (!token) { falharSolver('token_local_ausente'); return; }
        run.imagensTentadas = run.imagensTentadas || [];
        if (run.imagensTentadas.includes(imagem.sha256)) { falharSolver('desafio_repetido'); return; }
        run.imagensTentadas.push(imagem.sha256);
        const runId = run.id;
        run.estado = 'ocr_em_andamento'; run.transicaoEm = Date.now();
        registrar('ocr_solicitado', { sha256: imagem.sha256 });
        GM_xmlhttpRequest({
            method: 'POST', url: 'http://127.0.0.1:8765/solve', timeout: 20000,
            headers: { 'Content-Type': 'application/json', 'X-ARC-Audit-Token': token },
            data: JSON.stringify({ run_id: runId, image: imagem.dataUrl, sha256: imagem.sha256 }),
            onload: async (resposta) => {
                if (!run || run.id !== runId || run.estado !== 'ocr_em_andamento') return;
                try {
                    const leitura = JSON.parse(resposta.responseText);
                    if (resposta.status !== 200) { falharSolver('erro_no_servico_ocr'); return; }
                    if (leitura.status !== 'candidate' || !/^[0-9]{4}$/.test(leitura.candidate || '') || leitura.sha256 !== imagem.sha256) {
                        const leituras = Array.isArray(leitura.readings) ? leitura.readings.slice(0, 2).map((r) => ({
                            modelo: String(r.model || '').slice(0, 50), leitura: String(r.reading || '').slice(0, 20),
                        })) : [];
                        falharSolver('ocr_absteve', { sha256: imagem.sha256, leituras, duracaoMs: leitura.duration_ms }); return;
                    }
                    const atrasoMs = atrasoRespostaCaptcha();
                    registrar('aguardando_envio_captcha', { atrasoMs, sha256: imagem.sha256 });
                    await new Promise((resolve) => setTimeout(resolve, atrasoMs));
                    while (run && run.id === runId && run.estado === 'ocr_em_andamento' && run.pausado && Date.now() < run.expiraEm) {
                        await new Promise((resolve) => setTimeout(resolve, 250));
                    }
                    if (!run || run.id !== runId || run.estado !== 'ocr_em_andamento') return;
                    if (Date.now() >= run.expiraEm) { falharSolver('limite_de_tempo'); return; }
                    const atual = detectarCaptcha(document);
                    if (!atual || atual.input !== challenge.input || imagemDoDesafio(atual) !== imagem.dataUrl) {
                        falharSolver('desafio_mudou'); return;
                    }
                    run.estado = 'resposta_enviada'; run.transicaoEm = Date.now();
                    registrar('ocr_candidato_enviado', {
                        candidato: leitura.candidate, sha256: imagem.sha256,
                        duracaoMs: leitura.duration_ms, criterio: leitura.criterion,
                    });
                    // O jogo observado verifica automaticamente ao receber os quatro dígitos.
                    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
                    set.call(atual.input, leitura.candidate);
                    atual.input.dispatchEvent(new Event('input', { bubbles: true }));
                } catch (e) { falharSolver('erro_ao_enviar_resposta'); }
            },
            onerror: () => { if (run && run.id === runId && run.estado === 'ocr_em_andamento') falharSolver('servico_ocr_indisponivel'); },
            ontimeout: () => { if (run && run.id === runId && run.estado === 'ocr_em_andamento') falharSolver('timeout_ocr'); },
        });
    }
    function configurarSolver() {
        const token = prompt('Cole o token do serviço OCR LOCAL (audit/.runtime/solver-token.txt). Ele não é exportado no relatório.', '');
        if (token !== null && token.trim()) {
            GM_setValue('arcAuditSolverToken', token.trim());
            mostrar('Token local configurado. Inicie o serviço antes do modo automático.');
        }
    }
    function iniciar(automatico = false) {
        if (run && ['rodando', 'captcha_detectado', 'ocr_em_andamento', 'resposta_enviada', 'aguardando_resultado'].includes(run.estado)) {
            mostrar('Encerre e exporte o ensaio atual antes de começar outro.'); return;
        }
        if (!document.getElementById('arcbot-liga')) { mostrar('Instale e habilite também o Bot de Chefes original.'); return; }
        if (/(?:^|\s)(boss|chefe)\s*[·—]/i.test(texto(document.querySelector('.rmp-mini')))) {
            mostrar('Inicie a demonstração fora da arena de chefe.'); return;
        }
        if (detectarCaptcha(document)) { mostrar('Já existe um CAPTCHA aberto. Exporte ou encerre esse caso primeiro.'); return; }
        if (automatico && !GM_getValue('arcAuditSolverToken', '')) { mostrar('Use Configurar OCR local antes de iniciar o modo automático.'); return; }
        if (!localStorage.getItem(BACKUP_KEY)) localStorage.setItem(BACKUP_KEY, JSON.stringify(ler(CFG_KEY) || {}));
        const anterior = ler(CFG_KEY) || {};
        const backup = ler(BACKUP_KEY) || {};
        const cfg = configuracaoTeste({ ...anterior, ntfy: anterior.ntfy || backup.ntfy || '' });
        run = {
            esquema: 'arc-captcha-audit/1', id: crypto.randomUUID(), estado: 'rodando',
            inicio: new Date().toISOString(), expiraEm: Date.now() + LIMITE_MS, transicaoEm: Date.now(),
            entradas: 0, limiteEntradas: LIMITE_ENTRADAS, eventos: [],
            entradasLiberadas: 0, imagens: [], imagensTentadas: [],
            modo: automatico ? 'automatico' : 'manual',
            metodo: automatico ? 'Bot de Chefes + OCR local ddddocr, duas leituras concordantes' : 'Bot de Chefes + resposta fornecida pelo operador',
            pausado: false,
            configuracao: { compras: false, vendas: false, cacada: true, ovos: true, notificacoesExternas: !!cfg.ntfy },
        };
        registrar('inicio', { caminho: location.pathname, limiteMinutos: 60 });
        localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
        location.reload();
    }
    function encerrar() {
        if (!run) { mostrar('Nenhuma demonstração iniciada.'); return; }
        const confirmado = pararBot();
        run.estado = 'encerrado_pelo_operador';
        registrar('encerramento', { botDesligadoConfirmado: confirmado });
        mostrar('Demonstração encerrada. Exporte o JSON.');
    }
    function restaurar() {
        const antiga = ler(BACKUP_KEY);
        if (!antiga) { mostrar('Não há configuração anterior salva.'); return; }
        pararBot();
        localStorage.setItem(CFG_KEY, JSON.stringify({ ...antiga, ligado: false }));
        localStorage.removeItem(BACKUP_KEY);
        if (run) { run.estado = 'encerrado_pelo_operador'; run.restaurado = true; registrar('configuracao_restaurada'); }
        location.reload();
    }
    let ocupado = false;
    function observar() {
        if (!run || ocupado) return;
        ocupado = true;
        try {
            // Se o bot inicializar depois do observador, o estado terminal ainda
            // deve impedir que uma configuração antiga continue rodando.
            const ativo = ['rodando', 'captcha_detectado', 'ocr_em_andamento', 'resposta_enviada', 'aguardando_resultado'].includes(run.estado);
            if (!ativo) {
                const b = document.getElementById('arcbot-liga');
                if (!run.restaurado && b && b.classList.contains('on')) pararBot();
                mostrar(ultimoErro || (run.restaurado ? 'Bot sob controle manual. Ensaio encerrado.' : run.estado + ' | ensaio encerrado; exporte a evidência'));
                return;
            }
            if (run.pausado && Date.now() < run.expiraEm) {
                pararBot();
                mostrar('Pausado pelo operador. Use Retomar ou o botão do Bot de Chefes.');
                return;
            }
            const challenge = detectarCaptcha(document);
            const mapa = texto(document.querySelector('.rmp-mini'));
            const arena = /(?:^|\s)(?:boss|chefe)\s*[·—]/i.test(mapa);
            const proximo = decidir(run, { captcha: !!challenge, arena, agora: Date.now() });
            if (proximo) {
                run.estado = proximo;
                run.transicaoEm = Date.now();
                registrar(proximo, { mapa, botDesligadoConfirmado: pararBot() });
                if (proximo === 'captcha_detectado') {
                    const idDaCaptura = run.id;
                    guardarImagem(challenge).then((imagem) => {
                        if (run && run.id === idDaCaptura && run.estado === 'captcha_detectado' && run.modo === 'automatico') resolverLocal(challenge, imagem);
                    });
                }
                if (proximo === 'entrada_observada') {
                    run.entradasLiberadas = (run.entradasLiberadas || 0) + 1;
                    if (run.modo === 'automatico' && run.entradas < LIMITE_ENTRADAS) {
                        run.estado = 'rodando';
                        registrar('retomada_do_bot');
                        const b = document.getElementById('arcbot-liga');
                        if (b && !b.classList.contains('on')) b.click();
                    }
                    persistir();
                }
            }
            // Impede que o bot continue fazendo cliques enquanto o operador examina o desafio.
            if (challenge && ['captcha_detectado', 'ocr_em_andamento', 'resposta_enviada', 'aguardando_resultado'].includes(run.estado)) {
                const b = document.getElementById('arcbot-liga');
                if (b && b.classList.contains('on')) pararBot();
            }
            mostrar(ultimoErro || run.estado + ' | entradas: ' + run.entradas + '/' + LIMITE_ENTRADAS + ' | liberadas após CAPTCHA: ' + (run.entradasLiberadas || 0));
        } catch (e) {
            try { pararBot(); } catch (ignorar) {}
            if (run) { run.estado = 'erro_no_observador'; registrar('erro', { mensagem: 'Observador interrompido; verifique o estado do bot.' }); }
            mostrar('Observador interrompido. Confira se o bot está desligado e exporte o JSON.');
        } finally { ocupado = false; }
    }
    function montar() {
        painel = document.createElement('section');
        painel.id = 'arc-audit-captcha';
        painel.style.cssText = 'position:fixed;right:12px;top:12px;z-index:2147483647;width:310px;background:#132433;color:#fff;padding:12px;border:1px solid #75cbd4;border-radius:10px;font:12px/1.5 Arial';
        const cabecalho = document.createElement('div');
        cabecalho.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:move;user-select:none;touch-action:none';
        const titulo = document.createElement('strong');
        titulo.textContent = 'ARC | Auditoria de CAPTCHA';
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
        statusEl.textContent = run ? run.estado : 'Pronto. Duração máxima: 1 hora; até 12 entradas.';
        conteudo.appendChild(statusEl);
        for (const [rotulo, acao] of [
            ['Configurar OCR local', configurarSolver],
            ['Iniciar automático', () => iniciar(true)],
            ['Iniciar com resposta manual', () => iniciar(false)],
            ['Pausar', () => definirPausa(!(run && run.pausado))],
            ['Encerrar', encerrar],
            ['Exportar JSON', () => {
                if (!run) { mostrar('Inicie uma demonstração antes de exportar.'); return; }
                const exportacao = { ...run, imagens: (run.imagens || []).map((imagem) => ({ sha256: imagem.sha256 })) };
                baixar('arc-captcha-' + run.id + '.json', JSON.stringify(exportacao, null, 2), 'application/json');
            }],
            ['Exportar imagem', async () => {
                if (run && !(run.imagens || []).length) {
                    const challenge = detectarCaptcha(document);
                    if (challenge) await guardarImagem(challenge);
                }
                if (!run || !(run.imagens || []).length) { mostrar('Imagem indisponível; preserve uma captura de tela manual.'); return; }
                for (const imagem of run.imagens) {
                    const mime = imagem.dataUrl.split(';')[0].slice(5);
                    const bytes = Uint8Array.from(atob(imagem.dataUrl.split(',')[1]), (c) => c.charCodeAt(0));
                    const ext = mime === 'image/png' ? 'png' : mime === 'image/jpeg' ? 'jpg' : 'webp';
                    baixar('arc-captcha-' + run.id + '-' + imagem.sha256.slice(0, 12) + '.' + ext, bytes, mime);
                }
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
        document.addEventListener('click', (e) => {
            if (e.isTrusted && e.target.closest('#arcbot-liga')) Promise.resolve().then(sincronizarControleManual);
        }, true);
        document.addEventListener('keydown', (e) => {
            if (e.isTrusted && e.key === 'F8') Promise.resolve().then(sincronizarControleManual);
        }, true);
        document.addEventListener('click', (e) => {
            if (!run || run.estado !== 'rodando') return;
            const b = e.target.closest('button');
            if (!b || !/^(enter|entrar)$/i.test(texto(b)) || !b.closest('#wbList, #wbRows, .wb-abox')) return;
            run.entradas++;
            registrar('tentativa_de_entrada', { numero: run.entradas });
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
        exportarDiagnostico();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar, { once: true });
    else montar();
})();
