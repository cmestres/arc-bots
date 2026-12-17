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
        integrarChatQuandoPronto();
        api.integrarComandos(document);
        api.iniciarComandos(document);
        document.querySelector('#arcbot-liga')?.addEventListener('click', () => {
            api.verificarOCR(document).then((pronto) => {
                if (pronto && document.querySelector('#arcbot-liga')?.classList.contains('on')) {
                    api.iniciarAutomaticoSeNecessario(document);
                }
            });
        });
    }
    let tentativasChat = 0;
    function integrarChatQuandoPronto() {
        if (!api.integrarChat(document) && ++tentativasChat < 40) setTimeout(integrarChatQuandoPronto, 250);
    }
    setTimeout(iniciar, 0);
})(function () {
    'use strict';
    const VERSAO = '1.3.0';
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
    const topicoComandos = (storage = localStorage) => (topicoAvisos(storage) ? topicoAvisos(storage) + '-cmd' : '');

    function montarStatus(doc = document, storage = localStorage) {
        const ligado = doc.querySelector('#arcbot-liga')?.classList.contains('on');
        const run = lerJSON(storage, 'arcAuditoriaCaptchaRun', null);
        const chat = doc.querySelector('#arcchat');
        const linhas = [
            'Bot: ' + (ligado ? 'LIGADO' : 'DESLIGADO') + ' · ' + (txtEl(doc, '#arcbot-st') || '–'),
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

    const AJUDA = 'Pode escrever do seu jeito, ex.: "tá on?", "manda o resumo", "alguém falou de mim?".\n' +
        '/status — bot ligado?, caçada, poções, CAPTCHA\n/relatorio — resumo da sessão\n/chat — últimos avisos do chat\n' +
        'Ou só toque nos botões embaixo de cada resposta.';
    // Entende o comando exato (/status) ou frases soltas pelas palavras que aparecem nelas.
    const INTENCOES = [
        ['relatorio', /\b(rel|relatorio|resumo|sessao|quanto|quantos|lucro|ganhei|ganhou|premios?|drop|dropou|chefes?|vendas?|vendeu)\b/],
        ['chat', /\b(chat|mensage(m|ns)|msg|falaram|falou|chamaram|chamou|alguem|avisos?|marcaram|me citaram)\b/],
        ['status', /\b(status|on|off|ligado|desligado|rodando|funcionando|online|vivo|caiu|parou|travou|captcha|como (ta|esta|vai)|tudo (certo|bem|ok)|e ai|oi|ola|\?)\b|\?/],
        ['ajuda', /\b(ajuda|help|comandos?|menu|opcoes)\b/],
    ];
    function entenderComando(texto) {
        const t = semAcento(texto).replace(/[!.,;:]+/g, ' ');
        const exato = t.match(/^\/(\w+)/);
        if (exato) {
            const c = exato[1];
            if (c === 'rel' || c === 'relatorio' || c === 'resumo') return 'relatorio';
            if (c === 'status' || c === 'chat' || c === 'ajuda') return c;
            if (c === 'help') return 'ajuda';
        }
        for (const [nome, re] of INTENCOES) if (re.test(t)) return nome;
        return null;
    }
    function responderComando(texto, doc = document, storage = localStorage) {
        const cmd = entenderComando(texto);
        if (cmd === 'status') return { titulo: 'ARC · status', corpo: montarStatus(doc, storage) };
        if (cmd === 'relatorio') return { titulo: 'ARC · relatório', corpo: montarRelatorio(storage) };
        if (cmd === 'chat') return { titulo: 'ARC · chat', corpo: montarChat() };
        return { titulo: 'ARC · comandos', corpo: (cmd === 'ajuda' ? '' : 'Não entendi "' + String(texto).slice(0, 40) + '".\n') + AJUDA };
    }

    // Botões na notificação: um toque publica o comando no tópico -cmd (o ntfy faz o POST pelo celular).
    function botoes(cmdTopico) {
        return [['Status', '/status'], ['Relatório', '/relatorio'], ['Chat', '/chat']].map(([label, body]) =>
            ({ action: 'http', label, url: 'https://ntfy.sh/' + encodeURIComponent(cmdTopico), method: 'POST', body, clear: true }));
    }
    function publicar(topico, titulo, corpo, cmdTopico) {
        const msg = { topic: topico, title: titulo, message: corpo.slice(0, 3800), tags: ['robot'], priority: 3 };
        if (cmdTopico) msg.actions = botoes(cmdTopico);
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
        let desde = +gmLer('cmdDesde', 0) || 0;
        if (!desde) { desde = Math.floor(Date.now() / 1000); gmGravar('cmdDesde', desde); return; }   // 1ª vez: não responde comando antigo
        GM_xmlhttpRequest({
            method: 'GET', timeout: 15000,
            url: 'https://ntfy.sh/' + encodeURIComponent(cmdTopico) + '/json?poll=1&since=' + desde,
            onload: (r) => {
                if (r.status !== 200) return;
                let vistos = [];
                try { vistos = JSON.parse(gmLer('cmdVistos', '[]')); } catch (e) {}
                let maior = desde;
                for (const linha of String(r.responseText || '').split('\n')) {
                    let m; try { m = JSON.parse(linha); } catch (e) { continue; }
                    if (!m || m.event !== 'message' || !m.id || vistos.includes(m.id)) continue;
                    vistos.push(m.id);
                    if (m.time > maior) maior = m.time;
                    const resp = responderComando(m.message || '', doc, storage);
                    publicar(destino, resp.titulo, resp.corpo, cmdTopico);
                }
                gmGravar('cmdVistos', JSON.stringify(vistos.slice(-50)));
                gmGravar('cmdDesde', maior);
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
            '<label class="tg" id="arc-cmd-tg"><span>Responder comandos<small>escreva "tá on?", "resumo", "chat"… ou use os botões da resposta</small></span><i class="sw"></i></label>' +
            '<div class="lin"><span>Mande no tópico</span><span id="arc-cmd-topico" style="user-select:text">–</span></div>';
        ajustes.appendChild(sec);
        const desenhar = () => {
            sec.querySelector('.sw').classList.toggle('on', comandosLigados());
            sec.querySelector('#arc-cmd-topico').textContent = topicoComandos() || 'defina o tópico ntfy acima';
        };
        sec.querySelector('#arc-cmd-tg').addEventListener('click', (e) => {
            e.preventDefault();
            gmGravar('cmdLigado', !comandosLigados());
            gmGravar('cmdDesde', Math.floor(Date.now() / 1000));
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

    return { VERSAO, integrarPainel, integrarChat, integrarComandos, iniciarComandos, responderComando, entenderComando, botoes, montarStatus, montarRelatorio, verificarOCR, atualizarSaude, iniciarAutomaticoSeNecessario, monitorarOCR };
});
