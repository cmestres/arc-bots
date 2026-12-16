// ==UserScript==
// @name         ARC - Bot de Chefes
// @namespace    arc-bot-chefes
// @version      1.8
// @description  Entra nos chefes favoritos, liga o automático, usa buffs e poções, espera o sorteio e repete.
// @match        *://arcmmo.com/*
// @match        *://*.arcmmo.com/*
// @noframes
// @grant        GM_xmlhttpRequest
// @connect      ntfy.sh
// @run-at       document-idle
// ==/UserScript==

(function () {
    'use strict';
    // v1.6.3: o jogo roda o mapa dentro de um "iframe" (uma página dentro da página). O bot só pode rodar
    // na página principal — dentro do iframe ele não acha o minimapa, acha que "o jogo não carregou"
    // e fica mandando aviso falso no celular. (@noframes já cobre isso; esta linha é a garantia extra.)
    if (window.top !== window.self) return;

    const VERSAO = '1.8';
    // ===================== AJUSTES =====================
    const PADRAO = {
        ligado: false,
        hp: 70,          // toma poção de VIDA abaixo de 70%
        mp: 50,          // toma poção de MANA abaixo de 50%
        res: 40,         // toma poção de RESISTÊNCIA abaixo de 40%
        buffs: 'Z,X',    // buffs: usados primeiro, sempre que saem da recarga
        skills: '4,5,6,7,Q,E',   // v1.3: habilidades de ataque, também usadas assim que saem da recarga
        ntfy: '',                // v1.4: tópico do ntfy (ex.: arc-cayetano-8k2p). Vazio = sem avisos no celular
        avisarRaridades: 'ÉPICO,LENDÁRIO,MÍTICO',   // v1.4: avisa no celular quando ganhar item dessas raridades
        mochilaAviso: 90,        // v1.4: avisa no celular quando a mochila passar desse %
        cacada: true,            // v1.8: mantém a Caçada sempre rodando (religa se parar/falhar; sobe a dificuldade)
        ovos: true,              // v1.7: a cada 5 min (fora do chefe) choca os ovos prontos e coloca novos (V → Fox → Chocar)
    };
    const TICK_MS = 250;          // v1.3: laço mais rápido pra soltar habilidade assim que sai da recarga
    const BUSCA_MS = 1000;        // v1.3: confere os Favoritos a cada 1s (entra mais rápido)
    const SKILL_GAP_MS = 300;     // intervalo mínimo entre duas habilidades
    const POCAO_MIN = 50;         // abaixo disso compra
    const POCAO_ALVO = 500;       // compra de 50 em 50 até chegar perto disso, sem passar
    const MAX_LOTES = 10;         // trava de segurança: no máximo 10 lotes (500 poções) por tipo, por vez
    const POCAO_CD_MS = 900;      // intervalo mínimo entre duas poções do mesmo tipo

    let cfg = Object.assign({}, PADRAO);
    try { Object.assign(cfg, JSON.parse(localStorage.getItem('arcBotCfg') || '{}')); } catch (e) {}
    const salvar = () => { try { localStorage.setItem('arcBotCfg', JSON.stringify(cfg)); } catch (e) {} };
    // v1.4.1: novos padrões (vida <70%, mana <50%) valem também pra quem já tinha a config salva
    if ((cfg.cfgVer || 0) < 141) {
        cfg.hp = PADRAO.hp;
        cfg.mp = PADRAO.mp;
        cfg.cfgVer = 141;
        salvar();
    }

    // ===================== UTILITÁRIOS =====================
    // v1.2: offsetParent dá falso em elementos "fixos" do jogo; agora mede o tamanho na tela
    const visivel = (el) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
    };
    const todos = (sel, raiz = document) => Array.from(raiz.querySelectorAll(sel));
    const ultimo = {};
    const pode = (chave, ms) => {
        const agora = Date.now();
        if ((ultimo[chave] || 0) + ms > agora) return false;
        ultimo[chave] = agora;
        return true;
    };

    // clique "completo" (o jogo aceita: testado no botão Z)
    function clicar(el) {
        if (!el) return false;
        const o = { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, button: 0 };
        el.dispatchEvent(new PointerEvent('pointerdown', o));
        el.dispatchEvent(new MouseEvent('mousedown', o));
        el.dispatchEvent(new PointerEvent('pointerup', o));
        el.dispatchEvent(new MouseEvent('mouseup', o));
        el.click();
        return true;
    }

    function textoVisivelComeca(prefixo) {
        const r = document.evaluate(
            `//*[starts-with(normalize-space(text()), "${prefixo}")]`,
            document, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
        for (let i = 0; i < r.snapshotLength; i++) if (visivel(r.snapshotItem(i))) return true;
        return false;
    }

    // ===================== LEITURA DO JOGO =====================
    // porcentagem das barras do herói (canto superior esquerdo)
    function porcentagem(classeBarra) {
        const barra = document.querySelector('.' + classeBarra);
        const cheio = barra && barra.firstElementChild;
        if (!cheio) return 100;
        const w = parseFloat(cheio.style.width);
        return isNaN(w) ? 100 : w;
    }

    // v1.2: o jogo mudou — a arena agora roda no mapa novo; o botão Automático é o "F" da barra de habilidades
    const botaoAuto = () => document.querySelector('button.rcb-auto');
    // na arena o minimapa mostra "Chefe · <nome>"
    const naArena = () => {
        const mini = document.querySelector('.rmp-mini');
        if (mini && /Chefe\s*·/.test(mini.innerText || '')) return true;
        return visivel(document.querySelector('.wb-hud-exit'));          // HUD antigo, por garantia
    };
    const janelaChefeAberta = () => visivel(document.querySelector('.wb-abox'));
    // v1.5: a janela do sorteio é ".wbr-in" (só existe durante o sorteio). A busca por texto, que é pesada,
    // ficou só de reserva e roda no máximo a cada 2s.
    let sorteioCache = false;
    const sorteioAberto = () => {
        if (visivel(document.querySelector('.wbr-in')) || visivel(document.getElementById('wbrRound'))) return true;
        if (pode('xp-sorteio', 2000)) sorteioCache = textoVisivelComeca('Sorteio de');
        return sorteioCache;
    };
    const abaFavoritos = () => document.querySelector('.wb-tab-fav');
    const listaAberta = () => visivel(abaFavoritos());

    // raiz da janela "Combate ao Chefe" (sobe a partir da aba Favoritos)
    function janelaChefes() {
        let el = abaFavoritos();
        while (el && el.getBoundingClientRect().height < 300) el = el.parentElement;
        return el;
    }

    function botaoEntrar() {
        const jan = janelaChefes();
        if (!jan) return null;
        return todos('button', jan).find((b) => visivel(b) && /^\W*Entrar\W*$/i.test((b.innerText || '').trim())) || null;
    }

    function botaoHabilidade(tecla) {
        return todos('button.rcb-sk').find((b) => {
            const partes = (b.innerText || '').trim().split(/\s+/);
            return partes[partes.length - 1].toUpperCase() === tecla.toUpperCase();
        });
    }

    // ===================== AÇÕES =====================
    function usarPocoes() {
        const tipos = [
            { nome: 'vida', barra: 'rpv-hp', botao: '.rcb-pot.rcb-hp', limite: cfg.hp },
            { nome: 'mana', barra: 'rpv-mp', botao: '.rcb-pot.rcb-mp', limite: cfg.mp },
            { nome: 'resistência', barra: 'rpv-st', botao: '.rcb-pot.rcb-stp', limite: cfg.res },
        ];
        for (const t of tipos) {
            if (porcentagem(t.barra) >= t.limite) continue;
            const b = document.querySelector(t.botao);
            if (!b || b.classList.contains('zero')) continue;      // acabou essa poção
            if (pode('pot-' + t.nome, POCAO_CD_MS)) clicar(b);
        }
    }

    // v1.3: usa buffs (Z,X) E todas as habilidades de ataque assim que saem da recarga.
    // O Automático do jogo só solta uma a cada ~5s; aqui nenhuma fica parada esperando.
    const lista = (txt) => String(txt || '').split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
    function usarHabilidades() {
        if (!pode('qualquer-skill', SKILL_GAP_MS)) return;          // uma por vez, pra o jogo não engolir o clique
        for (const tecla of [...lista(cfg.buffs), ...lista(cfg.skills)]) {
            const b = botaoHabilidade(tecla);
            if (!b || b.classList.contains('rcb-recarga')) continue;
            if (!pode('sk-' + tecla, 800)) continue;
            clicar(b);
            return;                                                    // próxima no próximo ciclo
        }
    }

    // ===================== COMPRA DE POÇÕES NO MAGNUS =====================
    const espera = (ms) => new Promise((r) => setTimeout(r, ms));
    const POCOES = [
        { id: 'pocao_hp', nome: 'vida', botao: '.rcb-pot.rcb-hp' },
        { id: 'pocao_mp', nome: 'mana', botao: '.rcb-pot.rcb-mp' },
        { id: 'pocao_st', nome: 'resistência', botao: '.rcb-pot.rcb-stp' },
    ];
    // quantidade na barra de poções (o 1º número do botão; "zero" = acabou)
    function qtdNaBarra(sel) {
        const b = document.querySelector(sel);
        if (!b) return NaN;
        if (b.classList.contains('zero')) return 0;
        return parseInt((b.innerText || '').trim().split(/\s+/)[0], 10);
    }
    // quantidade na linha da loja ("Poção de Vida ×446 5")
    function qtdNaLoja(loja, id) {
        const row = loja.querySelector(`.lj2-row[data-lj2="${id}"]`);
        const m = row && (row.innerText || '').match(/×\s*([\d.]+)/);
        return m ? parseInt(m[1].replace(/\./g, ''), 10) : (row ? 0 : NaN);
    }
    const faltando = () => POCOES.filter((p) => { const q = qtdNaBarra(p.botao); return !isNaN(q) && q < POCAO_MIN; });

    let comprando = false;
    async function reporPocoes(lista) {
        comprando = true;
        let gastos = 0;
        try {
            status('poções acabando: abrindo o Magnus');
            clicar(document.querySelector('.rtp-servicos'));               // Menu > Serviços (tecla V)
            await espera(700);
            const svc = document.querySelector('button.svc-row[data-svc="loja"]');
            if (!svc) throw new Error('não achei o Magnus em Serviços');
            clicar(svc);
            await espera(800);
            const loja = document.getElementById('panelLoja');
            if (!loja || !visivel(loja)) throw new Error('a loja do Magnus não abriu');
            clicar(loja.querySelector('.lj2-aba[data-lj2aba="pocoes"]'));
            await espera(600);

            for (const p of lista) {
                let compras = 0;
                while (cfg.ligado && compras < MAX_LOTES) {
                    const antes = qtdNaLoja(loja, p.id);
                    if (isNaN(antes) || antes + 50 > POCAO_ALVO) break;   // completou (sem passar de 500)
                    clicar(loja.querySelector(`.lj2-row[data-lj2="${p.id}"]`));
                    await espera(350);
                    clicar(loja.querySelector('.lj2-atal button[data-lqn="50"]'));
                    await espera(300);
                    const inp = loja.querySelector('.lj2-qtd input');
                    if (!inp || inp.value !== '50') throw new Error('não consegui marcar 50 na quantidade');
                    clicar(loja.querySelector('.lj2-comprar'));
                    compras++;
                    status(`comprando poção de ${p.nome}: lote ${compras}`);
                    await espera(1100);
                    const depois = qtdNaLoja(loja, p.id);
                    if (!(depois > antes)) throw new Error(`a compra de ${p.nome} não entrou (falta ouro?)`);
                    gastos++;
                    rel.lotes++;
                    rel.ouro += (PRECO_POCAO[p.id] || 0) * 50;
                    salvarRel();
                }
            }
            status(`poções repostas (${gastos} lote(s) de 50)`);
        } catch (e) {
            status('compra parou: ' + e.message);
            console.error('[ARC bot] compra', e);
        } finally {
            clicar(document.querySelector('.up-city-close'));            // fecha a loja
            await espera(400);
            comprando = false;
        }
    }

    // liga o Automático UMA vez por entrada na arena (clicar de novo desligaria)
    let autoLigadoNestaArena = false;
    function autoPareceLigado(b) {
        if (!b) return false;
        return ['on', 'ativo', 'is-on', 'active', 'ligado'].some((c) => b.classList.contains(c)) ||
            b.getAttribute('aria-pressed') === 'true';
    }
    function garantirAutomatico() {
        if (autoLigadoNestaArena) return;
        const b = botaoAuto();
        if (!b) return;
        if (!autoPareceLigado(b) && pode('auto', 3000)) {
            clicar(b);
            status('na arena: liguei o automático');
        }
        autoLigadoNestaArena = true;
    }

    // fecha a janela "Combate ao Chefe" se ela ficou aberta por cima da arena
    function fecharJanelaChefe() {
        if (janelaChefeAberta() && pode('fechar', 1500)) clicar(document.querySelector('.wb-abox .wb-x'));
    }

    function procurarChefe() {
        if (!pode('busca', BUSCA_MS)) return;

        if (!listaAberta()) {
            // CORRIGIDO (v1.1): existem dois botões "Abrir" com a classe mg-open;
            // o primeiro é o do Mercado de Valtor (Casa de Trocas). Agora pega só o do Chefe.
            const abrir = document.querySelector('button.mg-open[title*="Chefe"]');
            if (abrir) {
                clicar(abrir);
                status('abrindo a lista de chefes');
            } else {
                clicar(document.querySelector('.rtp-chefes'));             // Menu > Chefes (quando o painel sumiu)
                status('abrindo o painel Chefes de Mundo');
            }
            return;
        }

        const fav = abaFavoritos();
        if (fav && !fav.classList.contains('on')) { clicar(fav); return; }

        const entrar = botaoEntrar();
        if (entrar) {
            clicar(entrar);
            entradas++;
            status('chefe favorito no campo: entrando');
        } else {
            // sem chefe pra entrar agora: aproveita pra repor poções se alguma estiver abaixo de 50
            const lista = faltando();
            if (lista.length && pode('compra', 60000)) { reporPocoes(lista); return; }
            status('aguardando um chefe favorito nascer');
        }
    }

    // ===================== v1.4: AVISOS NO CELULAR (ntfy) =====================
    function avisar(titulo, texto, tags = 'crossed_swords', prioridade = 3) {
        if (!cfg.ntfy) return;
        const url = 'https://ntfy.sh/' + encodeURIComponent(cfg.ntfy) +
            '?title=' + encodeURIComponent(titulo) + '&tags=' + encodeURIComponent(tags) + '&priority=' + prioridade;
        try {
            if (typeof GM_xmlhttpRequest === 'function') {
                GM_xmlhttpRequest({ method: 'POST', url, data: texto, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
            } else {
                fetch(url, { method: 'POST', body: texto });
            }
        } catch (e) { console.error('[ARC bot] ntfy', e); }
    }

    // ===================== v1.4: RELATÓRIO DA SESSÃO =====================
    const PRECO_POCAO = { pocao_hp: 5, pocao_mp: 3, pocao_st: 2 };   // ouro por unidade (visto na loja)
    const relNovo = () => ({ inicio: Date.now(), chefes: [], premios: [], pocoes: { vida: 0, mana: 0, resistencia: 0 }, ouro: 0, lotes: 0 });
    let rel = relNovo();
    try { const r = JSON.parse(localStorage.getItem('arcBotRel') || 'null'); if (r && r.inicio) rel = Object.assign(relNovo(), r); } catch (e) {}
    const salvarRel = () => { try { localStorage.setItem('arcBotRel', JSON.stringify(rel)); } catch (e) {} };

    // luta em andamento (nome do chefe, meu dano, minha posição, prêmio)
    let lutaAtual = null;
    function lerMeuDano() {
        const box = document.querySelector('.rch-arena') || document.querySelector('.rch-log');
        const t = box ? (box.innerText || '').replace(/\s+/g, ' ') : '';
        const m = t.match(/(\d+)\.\s*\S+\s*\(você\)\s*([\d.]+)\s*·\s*([\d,]+)%/);
        if (!m) return null;
        return { pos: +m[1], dano: parseInt(m[2].replace(/\./g, ''), 10), pct: parseFloat(m[3].replace(',', '.')) };
    }
    function acompanharLuta() {
        const mini = document.querySelector('.rmp-mini');
        const m = ((mini && mini.innerText) || '').match(/Chefe\s*·\s*(.+)/);
        const nome = m ? m[1].trim() : '?';
        // v1.5: entrou num chefe novo sem passar pela cidade → fecha a luta anterior e liga o Automático de novo
        if (lutaAtual && nome !== '?' && lutaAtual.nome !== '?' && nome !== lutaAtual.nome) {
            fecharLuta();
            autoLigadoNestaArena = false;
        }
        if (!lutaAtual) lutaAtual = { nome, hora: Date.now(), pos: null, dano: 0, pct: 0, premio: null };
        if (lutaAtual.nome === '?' && nome !== '?') lutaAtual.nome = nome;
        const d = lerMeuDano();
        if (d) Object.assign(lutaAtual, d);
    }
    function fecharLuta() {
        if (!lutaAtual) return;
        rel.chefes.push(lutaAtual);
        if (rel.chefes.length > 200) rel.chefes.shift();
        salvarRel();
        lutaAtual = null;
    }

    // lê as mensagens novas do chat do jogo (prêmios e poções usadas)
    // v1.5: o jogo tem DUAS cópias do chat na página (uma escondida) e pode redesenhar mensagens antigas.
    // Por isso cada mensagem é identificada pelo TEXTO (que já vem com a hora), não pelo elemento:
    // assim nada é contado duas vezes nem avisado em dobro.
    const vistas = new WeakSet();
    const textosVistos = new Set();
    let premiosVistos = [];
    try { premiosVistos = JSON.parse(localStorage.getItem('arcBotPremiosVistos') || '[]'); } catch (e) {}
    const INICIO_SCRIPT = Date.now();
    const RARIDADES = ['MÍTICO', 'LENDÁRIO', 'ÉPICO', 'RARO', 'INCOMUM', 'COMUM'];
    function lerChat() {
        const aquecendo = Date.now() - INICIO_SCRIPT < 15000;   // 15s iniciais: só marca o histórico como lido
        for (const m of document.querySelectorAll('.fc-msg.sys')) {    // só mensagens do sistema (jogador não engana)
            if (vistas.has(m)) continue;
            vistas.add(m);
            const t = (m.textContent || '').replace(/\s+/g, ' ').trim();
            if (textosVistos.has(t)) continue;
            textosVistos.add(t);
            if (aquecendo) continue;
            let x = t.match(/Você ganhou (.+?) no sorteio/);
            if (x) {
                if (premiosVistos.includes(t)) continue;               // já registrado antes de recarregar
                premiosVistos.push(t);
                premiosVistos = premiosVistos.slice(-50);
                try { localStorage.setItem('arcBotPremiosVistos', JSON.stringify(premiosVistos)); } catch (e) {}
                const item = x[1].trim();
                const rar = RARIDADES.find((r) => item.toUpperCase().endsWith(r)) || '';
                const luta = lutaAtual || rel.chefes[rel.chefes.length - 1];
                const chefe = luta ? luta.nome : '?';
                rel.premios.push({ item, rar, chefe, hora: Date.now() });
                if (luta) luta.premio = item;
                salvarRel();
                if (rar && lista(cfg.avisarRaridades).includes(rar)) {
                    avisar('ARC: drop ' + rar.toLowerCase() + '!', `${item} (chefe ${chefe})`, 'tada,gem', rar === 'COMUM' ? 3 : 4);
                }
                continue;
            }
            x = t.match(/Poção de (Vida|Mana|Resistência)!/);
            if (x) {
                const k = { Vida: 'vida', Mana: 'mana', 'Resistência': 'resistencia' }[x[1]];
                rel.pocoes[k]++;
            }
        }
        // limpa a memória sem "esquecer" o que ainda está na tela (senão contaria de novo)
        if (textosVistos.size > 3000) {
            textosVistos.clear();
            document.querySelectorAll('.fc-msg.sys').forEach((m) => textosVistos.add((m.textContent || '').replace(/\s+/g, ' ').trim()));
        }
    }

    // ===================== v1.4: MOCHILA CHEIA =====================
    function conferirMochila() {
        // v1.5: existem 2 botões "Mochila"; o que tem o % no título é o da barra de cima
        const b = Array.from(document.querySelectorAll('.rtp-mochila[title]')).find((x) => /\d+%/.test(x.title || ''));
        const m = b && (b.title || '').match(/(\d+)%/);
        if (!m) return;
        const pct = +m[1];
        const jaAvisou = localStorage.getItem('arcBotMochilaAvisada') === '1';
        if (pct >= cfg.mochilaAviso && !jaAvisou) {
            avisar('ARC: mochila ' + pct + '% cheia', (b.title || '') + ' — hora de esvaziar.', 'school_satchel', 4);
            localStorage.setItem('arcBotMochilaAvisada', '1');
        } else if (pct < cfg.mochilaAviso - 5 && jaAvisou) {
            localStorage.removeItem('arcBotMochilaAvisada');
        }
    }

    // ===================== v1.4: CONEXÃO CAIU → RECARREGA =====================
    const RE_QUEDA = /desconectad|conex[aã]o (perdida|caiu|encerrada|interrompida)|reconectando|sess[aã]o expir|servidor (caiu|offline|fora)|connection lost|disconnected/i;
    let quedaDesde = 0, semJogoDesde = 0;
    function podeRecarregar() {
        let h = [];
        try { h = JSON.parse(localStorage.getItem('arcBotReloads') || '[]'); } catch (e) {}
        const agora = Date.now();
        h = h.filter((t) => agora - t < 3600000);
        if (h.length && agora - h[h.length - 1] < 180000) return false;   // no máximo 1 a cada 3 min
        if (h.length >= 5) return false;                                    // e 5 por hora
        h.push(agora);
        localStorage.setItem('arcBotReloads', JSON.stringify(h));
        return true;
    }
    function recarregar(motivo) {
        if (!podeRecarregar()) {
            if (pode('aviso-sem-reload', 1800000)) avisar('ARC: bot precisa de você', motivo + ' — já recarreguei várias vezes e não voltou.', 'warning', 5);
            status('travado: ' + motivo + ' (aguardando você)');
            return;
        }
        avisar('ARC: recarregando o jogo', motivo, 'arrows_counterclockwise', 3);
        status('recarregando: ' + motivo);
        setTimeout(() => location.reload(), 1500);
    }
    function conferirConexao() {
        const agora = Date.now();
        // v1.5: ignora o chat (alguém escrevendo "desconectado" não pode fazer recarregar) e o próprio painel do bot.
        // Testa o texto primeiro (barato) e só depois se está visível.
        const aviso = Array.from(document.querySelectorAll('div,span,p,h1,h2,h3,b')).find((e) => {
            if (e.children.length >= 3) return false;
            const tx = e.textContent || '';
            if (tx.length > 140 || !RE_QUEDA.test(tx)) return false;
            if (painel.contains(e) || e.closest('.fc-msgs, [class*="rch-"], [class*="hud-chat"]')) return false;
            return visivel(e);
        });
        if (aviso) {
            if (!quedaDesde) quedaDesde = agora;
            else if (agora - quedaDesde > 20000) { quedaDesde = 0; recarregar('conexão caiu: "' + aviso.innerText.trim().slice(0, 60) + '"'); }
        } else quedaDesde = 0;
        // o jogo nem carregou (sem minimapa) por mais de 90s
        if (!document.querySelector('.rmp-mini')) {
            if (!semJogoDesde) semJogoDesde = agora;
            else if (agora - semJogoDesde > 90000) { semJogoDesde = 0; recarregar('o jogo não carregou'); }
        } else semJogoDesde = 0;
    }

    // ===================== v1.4: DESTRAVAR SOZINHO =====================
    // estados normais (podem durar muito): esperando chefe nascer, lutando, parado, sorteio
    const NORMAL = /^(aguardando um chefe|lutando|parado|na arena|poções repostas|comprando|poções acabando)/;
    let statusDesde = Date.now(), sorteioDesde = 0, destravadas = [];
    function destravar(motivo) {
        status('destravando: ' + motivo);
        // fecha janelas que podem ter ficado abertas (v1.5: sem apertar Esc, que no jogo abre o Menu)
        for (const sel of ['.wb-abox .wb-x', '.up-city-close']) {
            const b = document.querySelector(sel);
            if (visivel(b)) clicar(b);
        }
        const agora = Date.now();
        destravadas = destravadas.filter((t) => agora - t < 600000);
        destravadas.push(agora);
        statusDesde = agora;
        if (destravadas.length >= 3) { destravadas = []; recarregar('travou 3 vezes em 10 min (' + motivo + ')'); }
    }
    function conferirTravamento() {
        const agora = Date.now();
        const st = elSt.textContent || '';
        if (sorteioAberto()) {
            if (!sorteioDesde) sorteioDesde = agora;
            else if (agora - sorteioDesde > 240000) { sorteioDesde = 0; destravar('sorteio aberto há 4 min'); }
            return;
        }
        sorteioDesde = 0;
        if (!NORMAL.test(st) && agora - statusDesde > 120000) destravar('2 min parado em "' + st.slice(0, 40) + '"');
    }

    // ===================== v1.6: FECHAR POP-UPS DO JOGO =====================
    // Ex.: "Cupom Relâmpago" (aparece de vez em quando por cima de tudo). Fecha só no X —
    // nunca clica em "Resgatar" nem em "Abrir o Discord".
    const POPUPS = /Cupom Rel[aâ]mpago/i;
    const PROIBIDO = /resgatar|discord|comprar|aceitar|confirmar|pagar|doar/i;
    // v1.6.1: busca mais robusta. Procura o TÍTULO pelo texto próprio do elemento (em qualquer tag, e também
    // dentro de iframes do jogo). Pra achar o X tenta 2 jeitos: (1) botão com "✕/×/X" ou classe de fechar;
    // (2) se não achar, pega o que estiver desenhado no CANTO DE CIMA À DIREITA da janela (onde fica o X vermelho).
    let popupTentativas = 0;
    function textoProprio(e) {
        let s = '';
        for (const n of e.childNodes) if (n.nodeType === 3) s += n.nodeValue;
        return s;
    }
    function acharTituloPopup() {
        const docs = [document];
        for (const f of document.querySelectorAll('iframe')) { try { if (f.contentDocument) docs.push(f.contentDocument); } catch (e) {} }
        for (const d of docs) {
            for (const e of d.querySelectorAll('body *')) {
                const tp = textoProprio(e);
                if (!tp || !POPUPS.test(tp)) continue;
                if (painel.contains(e) || e.closest('.fc-msgs, [class*="rch-"], [class*="hud-chat"]')) continue;
                if (visivel(e)) return e;
            }
        }
        return null;
    }
    const proibido = (el) => !el || PROIBIDO.test((el.textContent || '').trim() + ' ' + (el.title || '') + ' ' + (el.getAttribute && el.getAttribute('aria-label') || ''));
    function fecharPopups() {
        const titulo = acharTituloPopup();
        if (!titulo) { popupTentativas = 0; return; }
        const doc = titulo.ownerDocument;
        let jan = titulo;                                       // sobe até a janela inteira do pop-up
        while (jan && jan !== doc.body) {
            const r = jan.getBoundingClientRect();
            if (r.height >= 150 && r.width >= 250) break;
            jan = jan.parentElement;
        }
        if (!jan || jan === doc.body) return;

        // jeito 1: botão de fechar pelo texto/classe
        let fechar = Array.from(jan.querySelectorAll('*')).find((b) => {
            if (!visivel(b) || b.children.length > 2 || proibido(b)) return false;
            const tx = (b.textContent || '').trim();
            const cls = String(b.className && b.className.baseVal !== undefined ? b.className.baseVal : b.className || '') +
                ' ' + (b.getAttribute('aria-label') || '') + ' ' + (b.title || '');
            return /^[✕×xX✖✗]$/.test(tx) || /(^|[\s_-])(x|close|fechar|sair)([\s_-]|$)/i.test(cls);
        });

        // jeito 2: o que estiver no canto de cima à direita da janela
        if (!fechar) {
            const r = jan.getBoundingClientRect();
            const rt = titulo.getBoundingClientRect();
            const y = rt.top + rt.height / 2;
            for (const dx of [18, 26, 34, 12]) {
                const el = doc.elementFromPoint(r.right - dx, y);
                if (el && jan.contains(el) && el !== jan && !el.contains(titulo) && !proibido(el)) {
                    fechar = el.closest('button,[role="button"],a') || el;
                    break;
                }
            }
        }

        if (fechar) {
            clicar(fechar);
            popupTentativas++;
            ultimoEvento = 'fechei o Cupom Relâmpago ' + hora(Date.now());
            if (popupTentativas === 3) console.warn('[ARC bot] cliquei 3x no X do cupom e ele não fechou:', fechar, jan);
        } else if (pode('log-popup', 60000)) {
            console.warn('[ARC bot] achei o Cupom Relâmpago mas não achei o X:', jan);
        }
    }

    // ===================== OVOS (V → Fox → Chocar) =====================
    // A cada 5 min: abre o Estábulo, choca os prontos e coloca ovos nos espaços livres. Não usa o botão de acelerar (custa).
    const txt = (e) => (e ? (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim() : '');
    const log = (m) => { ultimoEvento = m + ' ' + hora(Date.now()); };
    const ovosInfo = { estoque: null, chocando: '', ultimo: '', em: 0 };
    async function cuidarDosOvos() {
        if (!cfg.ovos) return false;
        const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
        const tecla = (k, c) => { for (const ty of ['keydown', 'keyup']) document.dispatchEvent(new KeyboardEvent(ty, { key: k, code: c, keyCode: k.toUpperCase().charCodeAt(0), bubbles: true })); };
        try {
            if (!vis(document.querySelector('.svc-row[data-svc="fox"]'))) {
                const sv = document.querySelector('.rtp-servicos');
                if (sv) clicar(sv); else tecla('v', 'KeyV');
                await espera(800);
                if (!vis(document.querySelector('.svc-row[data-svc="fox"]'))) { tecla('v', 'KeyV'); await espera(800); }
            }
            const fox = document.querySelector('.svc-row[data-svc="fox"]');
            if (!vis(fox)) return false;
            clicar(fox); await espera(1000);
            const aba = document.querySelector('.rst-aba[data-rsttab="ovos"]');
            if (!aba) return false;
            clicar(aba); await espera(800);
            const painel = () => document.querySelector('.rst-corpo.rst-ovos');
            if (!painel()) return false;
            let chocou = 0, colocou = 0;
            // 1) choca os que já estão prontos
            const todos = document.querySelector('#rstHatchAll');
            const prontos = painel().querySelectorAll('[data-rsthatch]').length;
            if (prontos && todos) { clicar(todos); chocou = prontos; await espera(1200); }
            // 2) coloca ovo enquanto tiver ovo e espaço livre (máx. 14 espaços)
            for (let i = 0; i < 14; i++) {
                const put = painel() && painel().querySelector('[data-rstput]');
                if (!put || put.disabled) break;
                clicar(put); colocou++; await espera(900);
            }
            const p = painel();
            ovosInfo.estoque = parseInt(txt(p && p.querySelector('.rst-estoque')), 10);
            ovosInfo.chocando = p ? Array.from(p.querySelectorAll('.rst-pod:not(.travado) small')).map(txt).filter((s) => /Chocando/.test(s)).map((s) => s.replace('Chocando', '').trim()).join(', ') : '';
            const ult = txt(p && p.querySelector('.rst-ovos-ficha')).match(/Último nascimento (.*?) Sem ovo/);
            if (ult) ovosInfo.ultimo = ult[1];
            ovosInfo.em = Date.now();
            if (chocou || colocou) log(`ovos: ${chocou ? `choquei ${chocou}` : ''}${chocou && colocou ? ', ' : ''}${colocou ? `coloquei ${colocou}` : ''}${ovosInfo.ultimo ? ' · nasceu: ' + ovosInfo.ultimo : ''}`);
            return chocou + colocou > 0;
        } catch (e) {
            log('ovos: ' + e.message); return false;
        } finally {
            const x = document.querySelector('.up-city-close');
            if (x && vis(x)) { clicar(x); await espera(400); }
        }
    }

    async function rodarOvos() {
        comprando = true;               // pausa o laço enquanto mexe no Estábulo
        try { status('cuidando dos ovos (Fox)'); await cuidarDosOvos(); } finally { comprando = false; }
    }

    // ===================== CAÇADA (v1.8) =====================
    // Mantém a Caçada (ondas) sempre rodando: a cada 1 min, fora do chefe, confere se ela está ativa.
    // Parada/falhou → liga de novo no continente mais alto liberado, na maior dificuldade liberada.
    // Passou da onda 30 → recomeça na próxima dificuldade (se já liberou).
    const DIFS_CAC = ['Normal', 'Veterano', 'Elite', 'Pesadelo', 'Calamidade', 'Apocalipse'];
    const paineisCac = () => ['panelHunt', 'panelMapa'].map((id) => document.getElementById(id)).filter(Boolean);
    const txtC = (e) => (e ? (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim() : '');
    const cac = { ativa: false, dif: '', onda: 0, semSubir: {}, chefeMarca: '', chefeDesde: 0, falhas: 0 };
    function lerCac() {
        const ps = paineisCac();
        const t = ps.map(txtC).join(' ');
        const bts = ps.flatMap((p) => Array.from(p.querySelectorAll('button')));
        const parar = bts.find((b) => /Parar caçada/.test(txtC(b)));
        const desistir = bts.find((b) => /^Desistir$/.test(txtC(b)));
        const m = t.match(/·\s*(Normal|Veterano|Elite|Pesadelo|Calamidade|Apocalipse)\s*·\s*Onda\s*(\d+)/);
        const chefe = /^Chefe\s*—/.test(t) && !!desistir;
        return { ativa: !!m || !!parar || chefe, chefe, parar, desistir, dif: m ? m[1] : '', onda: m ? +m[2] : 0 };
    }
    function fecharCac() {
        const x = document.querySelector('.up-city-close');
        if (visivel(x) && paineisCac().some(visivel) && !lerCac().chefe) x.click();
    }
    async function ligarCac() {
        clicar(document.querySelector('.rtp-it[data-k="cacada"]'));
        await espera(900);
        const p = paineisCac().find((x) => x.querySelector('.world-cont')) || paineisCac()[0];
        if (!p) return false;
        // continente mais alto que tenha dificuldade liberada
        for (let k = 4; k >= 1; k--) {
            const c = p.querySelector(`.world-cont[data-wcont="${k}"]`);
            if (!c || c.classList.contains('locked')) continue;
            clicar(c); await espera(800);
            const nos = Array.from(p.querySelectorAll('.nv-node')).filter((n) => !n.classList.contains('locked'));
            if (!nos.length) { const mm = Array.from(p.querySelectorAll('button, a')).find((b) => /Mapa-múndi/i.test(txtC(b))); if (mm) { clicar(mm); await espera(600); } continue; }
            const alvo = nos[nos.length - 1];
            clicar(alvo); await espera(400);
            const cacar = Array.from(p.querySelectorAll('button')).find((b) => /^Caçar$/.test(txtC(b)));
            if (!cacar) break;
            clicar(cacar); await espera(1500);
            const st = lerCac();
            ultimoEvento = `Caçada ligada: ${st.dif || DIFS_CAC[+alvo.dataset.nv - 1]} ${hora(Date.now())}`;
            fecharCac();
            return st.ativa;
        }
        fecharCac();
        return false;
    }
    async function cuidarDaCacada() {
        const st = lerCac();
        if (st.chefe) {
            // luta de chefe da Caçada no painel: se nada mudar em 60s, desiste pra não travar
            const p = paineisCac().find((x) => /Chefe\s*—/.test(txtC(x)));
            const marca = txtC(p && p.querySelector('.boss-timer')) + '|' + txtC(p && p.querySelector('.boss-hpbar'));
            if (marca !== cac.chefeMarca) { cac.chefeMarca = marca; cac.chefeDesde = Date.now(); return false; }
            if (Date.now() - cac.chefeDesde > 60000) {
                clicar(st.desistir); await espera(800);
                const ok = document.getElementById('cfmYes'); if (ok && visivel(ok)) clicar(ok);
                ultimoEvento = 'luta de chefe da Caçada travou; desisti ' + hora(Date.now());
                cac.chefeMarca = ''; cac.chefeDesde = 0;
            }
            return false;
        }
        if (cac.ativa && !st.ativa) { cac.falhas++; ultimoEvento = `Caçada parou na onda ${cac.onda} (${cac.dif}); religando ${hora(Date.now())}`; }
        cac.ativa = st.ativa; if (st.ativa) { cac.dif = st.dif || cac.dif; cac.onda = st.onda; }
        if (!st.ativa) return await ligarCac();
        const idx = DIFS_CAC.indexOf(st.dif);
        if (st.onda > 30 && idx >= 0 && idx < 5 && !cac.semSubir[st.dif] && st.parar) {
            clicar(st.parar); await espera(1500);
            cac.ativa = false;
            await ligarCac();
            if (lerCac().dif === st.dif) cac.semSubir[st.dif] = true;    // a próxima ainda não liberou
            return true;
        }
        return false;
    }
    async function rodarCacada() {
        comprando = true;               // pausa o laço enquanto mexe na janela da Caçada
        try { await cuidarDaCacada(); } catch (e) { console.error('[ARC bot] caçada', e); } finally { comprando = false; }
    }

    // ===================== LAÇO PRINCIPAL =====================
    let entradas = 0;
    let ultimoEvento = '';     // v1.6.1: mostrado no painel (não some como o status)
    function tick() {
        try { lerChat(); } catch (e) {}
        if (!cfg.ligado || comprando) return;
        try {
            if (pode('popup', 2000)) fecharPopups();
            if (pode('vigia', 5000)) { conferirConexao(); conferirTravamento(); }
            if (pode('mochila', 30000)) conferirMochila();
            if (sorteioAberto()) { status('sorteio em andamento: aguardando'); return; }
            if (naArena()) {
                acompanharLuta();
                fecharJanelaChefe();
                garantirAutomatico();
                usarPocoes();
                usarHabilidades();
                status('lutando');
                return;
            }
            fecharLuta();                      // saiu da arena: guarda o resultado no relatório
            autoLigadoNestaArena = false;      // saiu da arena: na próxima entrada liga de novo
            if (cfg.ovos && pode('ovos', 300000)) { rodarOvos(); return; }
            if (cfg.cacada && pode('cacada', 60000)) { rodarCacada(); return; }
            procurarChefe();
        } catch (e) {
            status('erro: ' + e.message);
            console.error('[ARC bot]', e);
        }
    }
    setInterval(tick, TICK_MS);

    // ===================== PAINEL NA TELA =====================
    const painel = document.createElement('div');
    painel.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:2147483647;background:rgba(20,16,10,.92);' +
        'color:#f3e6c4;font:12px/1.4 Arial,sans-serif;padding:8px 10px;border:1px solid #c9a24a;border-radius:8px;' +
        'min-width:210px;box-shadow:0 2px 8px rgba(0,0,0,.5)';
    painel.innerHTML =
        '<div style="display:flex;align-items:center;gap:8px">' +
        '<b style="color:#e8c063">Bot de Chefes</b>' +
        '<button id="arcbot-liga" style="margin-left:auto;cursor:pointer;border:0;border-radius:5px;padding:3px 10px;font-weight:bold"></button>' +
        '<button id="arcbot-rel" title="Relatório da sessão" style="cursor:pointer;border:0;border-radius:5px;padding:3px 6px">📊</button>' +
        '<button id="arcbot-cfg" title="Ajustar poções, habilidades e avisos" style="cursor:pointer;border:0;border-radius:5px;padding:3px 6px">⚙</button>' +
        '</div>' +
        '<div id="arcbot-st" style="margin-top:4px;opacity:.9"></div>' +
        '<div id="arcbot-info" style="margin-top:2px;opacity:.6;font-size:11px"></div>' +
        '<div id="arcbot-relbox" style="display:none;margin-top:6px;padding-top:6px;border-top:1px solid #5a4a2a;max-height:320px;overflow:auto;font-size:11px;max-width:360px"></div>';
    document.body.appendChild(painel);

    const elLiga = painel.querySelector('#arcbot-liga');
    const elSt = painel.querySelector('#arcbot-st');
    const elInfo = painel.querySelector('#arcbot-info');
    const elRel = painel.querySelector('#arcbot-relbox');

    function status(msg) {
        if (elSt.textContent !== msg) statusDesde = Date.now();
        elSt.textContent = msg;
    }

    // ----- relatório -----
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const hora = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const num = (n) => Number(n || 0).toLocaleString('pt-BR');
    function desenharRelatorio() {
        const dur = Math.max(1, Math.round((Date.now() - rel.inicio) / 60000));
        const ch = rel.chefes;
        const comDano = ch.filter((c) => c.pct > 0);
        const media = comDano.length ? (comDano.reduce((a, c) => a + c.pct, 0) / comDano.length).toFixed(1) : '–';
        const primeiro = ch.filter((c) => c.pos === 1).length;
        const porRar = {};
        rel.premios.forEach((p) => { porRar[p.rar || '?'] = (porRar[p.rar || '?'] || 0) + 1; });
        const rars = RARIDADES.filter((r) => porRar[r]).map((r) => `${porRar[r]} ${r.toLowerCase()}`).join(' · ') || 'nenhum ainda';
        const linhas = ch.slice(-12).reverse().map((c) =>
            `<tr><td>${hora(c.hora)}</td><td>${esc(c.nome)}</td><td style="text-align:right">${c.pct ? c.pct.toFixed(1) + '%' : '–'}</td>` +
            `<td style="text-align:center">${c.pos ? c.pos + 'º' : '–'}</td><td>${c.premio ? esc(c.premio) : '<span style="opacity:.5">–</span>'}</td></tr>`).join('');
        elRel.innerHTML =
            `<div><b>Sessão:</b> desde ${hora(rel.inicio)} (${dur} min)</div>` +
            `<div><b>Chefes:</b> ${ch.length} · média do seu dano ${media}% · ${primeiro}x em 1º</div>` +
            `<div><b>Prêmios:</b> ${rel.premios.length} (${rars})</div>` +
            `<div><b>Poções usadas:</b> vida ${num(rel.pocoes.vida)} · mana ${num(rel.pocoes.mana)} · resist. ${num(rel.pocoes.resistencia)}</div>` +
            `<div><b>Compras no Magnus:</b> ${rel.lotes} lote(s) · ${num(rel.ouro)} de ouro</div>` +
            (linhas ? `<table style="width:100%;margin-top:6px;border-collapse:collapse"><tr style="opacity:.6"><td>hora</td><td>chefe</td><td style="text-align:right">dano</td><td style="text-align:center">pos.</td><td>prêmio</td></tr>${linhas}</table>` : '') +
            `<div style="margin-top:6px"><button id="arcbot-zerar" style="cursor:pointer;border:0;border-radius:4px;padding:2px 8px">zerar relatório</button></div>`;
        elRel.querySelector('#arcbot-zerar').onclick = () => {
            if (confirm('Zerar o relatório da sessão?')) { rel = relNovo(); salvarRel(); desenharRelatorio(); }
        };
    }
    painel.querySelector('#arcbot-rel').addEventListener('click', () => {
        const abrir = elRel.style.display === 'none';
        elRel.style.display = abrir ? 'block' : 'none';
        if (abrir) desenharRelatorio();
    });
    setInterval(() => { if (elRel.style.display !== 'none') desenharRelatorio(); salvarRel(); }, 5000);
    function atualizarPainel() {
        elLiga.textContent = cfg.ligado ? 'LIGADO' : 'DESLIGADO';
        elLiga.style.background = cfg.ligado ? '#3fa34d' : '#8a2b2b';
        elLiga.style.color = '#fff';
        elInfo.textContent = `poções: vida <${cfg.hp}% · mana <${cfg.mp}% · resist. <${cfg.res}% · buffs ${cfg.buffs} · skills ${cfg.skills} · entradas ${entradas}` + (cfg.ovos ? ' · ovos a cada 5 min' : '') + (cfg.cacada ? ` · caçada: ${cac.ativa ? (cac.dif || 'ligada') + ' onda ' + cac.onda : 'conferindo'}` : '') +
            (ultimoEvento ? ` · ${ultimoEvento}` : '') + ' · v' + VERSAO;
        if (!cfg.ligado) status('parado (F8 ou o botão liga)');
    }
    function alternar() {
        cfg.ligado = !cfg.ligado;
        salvar();
        atualizarPainel();
        if (cfg.ligado) status('ligado');
    }
    elLiga.addEventListener('click', alternar);
    painel.querySelector('#arcbot-cfg').addEventListener('click', () => {
        const n = (msg, atual) => { const v = prompt(msg, atual); const x = parseInt(v, 10); return isNaN(x) ? atual : Math.max(0, Math.min(100, x)); };
        cfg.hp = n('Tomar poção de VIDA abaixo de quantos %?', cfg.hp);
        cfg.mp = n('Tomar poção de MANA abaixo de quantos %?', cfg.mp);
        cfg.res = n('Tomar poção de RESISTÊNCIA abaixo de quantos %?', cfg.res);
        const b = prompt('Teclas de buff, separadas por vírgula:', cfg.buffs);
        if (b !== null) cfg.buffs = b.toUpperCase().replace(/\s/g, '');
        const s = prompt('Teclas das habilidades de ataque, separadas por vírgula:', cfg.skills);
        if (s !== null) cfg.skills = s.toUpperCase().replace(/\s/g, '');
        const t = prompt('Tópico do ntfy pra avisos no celular (deixe vazio pra desligar):', cfg.ntfy);
        if (t !== null) cfg.ntfy = t.trim().replace(/^https?:\/\/ntfy\.sh\//i, '');
        const r = prompt('Avisar no celular quando ganhar item destas raridades (vírgula):', cfg.avisarRaridades);
        if (r !== null) cfg.avisarRaridades = r.toUpperCase().replace(/\s/g, '');
        cfg.mochilaAviso = n('Avisar quando a mochila passar de quantos %?', cfg.mochilaAviso);
        cfg.cacada = confirm('Manter a Caçada sempre ligada (religa se parar, sobe a dificuldade)?\nOK = sim · Cancelar = não');
        cfg.ovos = confirm('Chocar ovos sozinho a cada 5 min, fora do chefe (V → Fox → Chocar)?\nOK = sim · Cancelar = não');
        salvar();
        if (t !== null && cfg.ntfy) avisar('ARC: teste do bot', 'Se chegou no celular, os avisos estão funcionando.', 'white_check_mark', 3);
        atualizarPainel();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'F8' && e.isTrusted) { e.preventDefault(); alternar(); }
    }, true);
    setInterval(atualizarPainel, 3000);
    atualizarPainel();
})();
