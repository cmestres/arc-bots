// ==UserScript==
// @name         ARC - Bot Completo
// @namespace    arc-bot-completo
// @version      1.4.1
// @description  Bot de Chefes, Observador de CAPTCHA e Alerta de Chat em um único painel, com OCR local.
// @match        *://arcmmo.com/*
// @match        *://*.arcmmo.com/*
// @noframes
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        unsafeWindow
// @connect      ntfy.sh
// @connect      127.0.0.1
// @run-at       document-idle
// ==/UserScript==

(function () {
    'use strict';
    // v1.6.3: o jogo roda o mapa dentro de um "iframe" (uma página dentro da página). O bot só pode rodar
    // na página principal — dentro do iframe ele não acha o minimapa, acha que "o jogo não carregou"
    // e fica mandando aviso falso no celular. (@noframes já cobre isso; esta linha é a garantia extra.)
    if (window.top !== window.self) return;
    // v2.3: o Tampermonkey roda o script numa "caixa" separada; as funções do jogo (itens, categoria, poder)
    // ficam na página de verdade (unsafeWindow). Sem isso o bot não enxergava a categoria e não vendia nada.
    const JOGO = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;

    const VERSAO = '2.8.8';
    const TITULO_ORIG = document.title;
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
        entrarChefes: true,      // v2.0: chaves liga/desliga de cada função (aba Funções do painel)
        usarSkills: true,
        usarPocoes: true,
        comprarPocoes: true,
        avisos: true,
        vendaLeilao: true,       // v2.0: anuncia Raro/Épico/Lendário Cat. A/B no Valtor, por ouro
        vendaFerreiro: true,     // v2.0: vende equipamentos comuns (verdes) no Ferreiro
        vendaIntervalo: 10,      // minutos entre rodadas de venda
        descontoMercado: 5,      // % abaixo da média do mercado
        precoB: 1500, precoBLend: 5000, precoA: 3000, precoALend: 10000,   // tabela quando ninguém vende
        excecoes: [],            // nunca vender: [{classe, cat, rar}] — você escolhe na aba Vendas
        cacada: true,
        cacadaDif: 0,            // v2.2: 0 = sempre a mais alta liberada; 1..6 = Normal..Apocalipse
        ovos: true,              // v1.7: a cada 5 min (fora do chefe) choca os ovos prontos e coloca novos (V → Fox → Chocar)
    };
    const TICK_MS = 200;          // verifica poções e habilidades a cada 200 ms
    const BUSCA_MS = 1000;        // v1.3: confere os Favoritos a cada 1s (entra mais rápido)
    const SKILL_GAP_MS = 200;     // intervalo mínimo entre duas habilidades
    const POCAO_MIN = 50;         // abaixo disso compra
    const POCAO_ALVO = 500;       // compra de 50 em 50 até chegar perto disso, sem passar
    const MAX_LOTES = 10;         // trava de segurança: no máximo 10 lotes (500 poções) por tipo, por vez
    const POCAO_CD_MS = 200;      // intervalo mínimo entre duas poções do mesmo tipo

    let cfg = Object.assign({}, PADRAO);
    try { Object.assign(cfg, JSON.parse(localStorage.getItem('arcBotCfg') || '{}')); } catch (e) {}
    const salvar = () => { try { localStorage.setItem('arcBotCfg', JSON.stringify(cfg)); } catch (e) {} };
    // Ativa uma vez os cuidados pedidos, inclusive em perfis configurados pelo ensaio antigo.
    if ((cfg.farmVer || 0) < 283) {
        Object.assign(cfg, { ovos: true, cacada: true, usarPocoes: true, farmVer: 283 });
        salvar();
    }
    // v1.4.1: novos padrões (vida <70%, mana <50%) valem também pra quem já tinha a config salva
    if ((cfg.cfgVer || 0) < 210) {
        // v2.1: a v2.0 vinha com 2 exceções de exemplo (Arqueira); agora começa vazio — você escolhe no painel
        if (JSON.stringify(cfg.excecoes) === JSON.stringify([{ classe: 'arqueira', cat: '', rar: 'LENDÁRIO' }, { classe: 'arqueira', cat: 'A', rar: '' }])) cfg.excecoes = [];
        cfg.cfgVer = Math.max(cfg.cfgVer || 0, 210);
        try { localStorage.setItem('arcBotCfg', JSON.stringify(cfg)); } catch (e) {}
    }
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

    // v2.8.1: o jogo coloca a classe "rch-on" no <html> da página; por isso "[class*=rch-]" batia em TUDO
    // e o bot ignorava captcha, cupom e aviso de conexão. Agora só conta se for chat/log DE VERDADE.
    function ehChat(e) {
        const c = e.closest('.fc-msgs, [class*="rch-"], [class*="hud-chat"]');
        return !!c && c !== c.ownerDocument.documentElement && c !== c.ownerDocument.body;
    }

    function textoProprio(e) {
        let s = '';
        for (const n of e.childNodes) if (n.nodeType === 3) s += n.nodeValue;
        return s;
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
        if (mini && /(?:Chefe|Boss)\s*·/i.test(mini.innerText || '')) return true;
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

    function identificarChefe(botao) {
        const linha = botao.closest('.wb-row, [data-boss-id], [data-boss], [data-bossid]');
        if (!linha) return null;
        const id = ['data-boss-id', 'data-boss', 'data-bossid'].map((k) => linha.getAttribute(k)).find((v) => v && v.trim());
        const elNome = linha.querySelector('.wb-name, .wb-nome, [data-boss-name], strong');
        const nome = String(elNome && (elNome.innerText || elNome.textContent) || '').replace(/★/g, '').trim();
        const normal = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
        return id ? { chave: 'id:' + normal(id), nome: nome || id } : nome ? { chave: 'nome:' + normal(nome), nome } : null;
    }
    function chefeIgnorado(botao) {
        const chefe = identificarChefe(botao);
        try {
            const ignorados = JSON.parse(localStorage.getItem('arcBotChefesIgnorados') || '{}');
            const bloqueio = ignorados[chefe && chefe.chave || 'nao_identificado'];
            return !!bloqueio && (bloqueio.ate === null || Number(bloqueio.ate) > Date.now());
        } catch (e) { return false; }
    }
    function botaoEntrar() {
        const jan = janelaChefes();
        if (!jan) return null;
        return todos('button', jan).find((b) => visivel(b) && !b.disabled && /^\W*(?:Entrar|Enter)\W*$/i.test((b.innerText || '').trim()) && !chefeIgnorado(b)) || null;
    }

    function botaoHabilidade(tecla) {
        return todos('button.rcb-sk').find((b) => {
            const partes = (b.innerText || '').trim().split(/\s+/);
            return partes[partes.length - 1].toUpperCase() === tecla.toUpperCase();
        });
    }

    // ===================== AÇÕES =====================
    function usarPocoes() {
        if (porcentagem('rpv-hp') <= 0) return; // poções não ressuscitam o herói
        const tipos = [
            { nome: 'vida', barra: 'rpv-hp', botao: '.rcb-pot.rcb-hp', limite: cfg.hp },
            { nome: 'mana', barra: 'rpv-mp', botao: '.rcb-pot.rcb-mp', limite: cfg.mp },
            { nome: 'resistência', barra: 'rpv-st', botao: '.rcb-pot.rcb-stp', limite: cfg.res },
        ];
        for (const t of tipos) {
            if (porcentagem(t.barra) >= t.limite) continue;
            const b = document.querySelector(t.botao);
            if (!b || b.disabled || b.classList.contains('zero') || b.classList.contains('rcb-recarga')) continue;
            if (pode('pot-' + t.nome, POCAO_CD_MS)) clicar(b);
        }
    }

    // v1.3: usa buffs (Z,X) E todas as habilidades de ataque assim que saem da recarga.
    // O Automático do jogo só solta uma a cada ~5s; aqui nenhuma fica parada esperando.
    const lista = (txt) => String(txt || '').split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
    const avisarRaridade = (rar) => {
        const filtro = lista(cfg.avisarRaridades);
        return filtro.includes('ALL') || (!!rar && filtro.includes(rar.toUpperCase()));
    };
    function usarHabilidades() {
        if (!pode('qualquer-skill', SKILL_GAP_MS)) return;          // uma por vez, pra o jogo não engolir o clique
        for (const tecla of [...lista(cfg.buffs), ...lista(cfg.skills)]) {
            const b = botaoHabilidade(tecla);
            if (!b || b.classList.contains('rcb-recarga')) continue;
            if (b.disabled || !pode('sk-' + tecla, SKILL_GAP_MS)) continue;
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
            const abrir = document.querySelector('#btnWorldBoss, button.mg-open[title*="Chefe"]');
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
            if (cfg.comprarPocoes && lista.length && pode('compra', 60000)) { reporPocoes(lista); return; }
            // v2.0: sem chefe agora → rodada de vendas (para sozinha se aparecer chefe)
            if ((cfg.vendaLeilao || cfg.vendaFerreiro) && pode('vendas', Math.max(3, cfg.vendaIntervalo) * 60000)) { rodarVendas(); return; }
            status('aguardando um chefe favorito nascer');
        }
    }

    // ===================== v1.4: AVISOS NO CELULAR (ntfy) =====================
    function avisar(titulo, texto, tags = 'crossed_swords', prioridade = 3, forcar = false) {
        if (!cfg.ntfy || (!cfg.avisos && !forcar)) return;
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
    const relNovo = () => ({ inicio: Date.now(), chefes: [], premios: [], pocoes: { vida: 0, mana: 0, resistencia: 0 }, ouro: 0, lotes: 0, vendas: { leilao: 0, ferreiro: 0, lista: [] } });
    let rel = relNovo();
    try { const r = JSON.parse(localStorage.getItem('arcBotRel') || 'null'); if (r && r.inicio) rel = Object.assign(relNovo(), r); if (!rel.vendas || !rel.vendas.lista) rel.vendas = { leilao: 0, ferreiro: 0, lista: [] }; } catch (e) {}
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
                if (avisarRaridade(rar)) {
                    avisar('ARC: drop ' + (rar ? rar.toLowerCase() : 'recebido') + '!', `${item} (chefe ${chefe})`, 'tada,gem', rar === 'COMUM' ? 3 : 4);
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
            if (painel.contains(e) || ehChat(e)) return false;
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
    // estados normais (podem durar muito): esperando chefe nascer, lutando, parado, sorteio, captcha
    const NORMAL = /^(aguardando um chefe|lutando|parado|na arena|poções repostas|comprando|poções acabando|vendendo|cuidando dos ovos|entrada em chefes desligada|captcha)/;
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
        if (captchaDesde) return;                   // v2.7: com captcha na tela o bot fica parado de propósito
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
    function acharTituloPopup() {
        const docs = [document];
        for (const f of document.querySelectorAll('iframe')) { try { if (f.contentDocument) docs.push(f.contentDocument); } catch (e) {} }
        for (const d of docs) {
            for (const e of d.querySelectorAll('body *')) {
                const tp = textoProprio(e);
                if (!tp || !POPUPS.test(tp)) continue;
                if (painel.contains(e) || ehChat(e)) continue;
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
            evento('fechei o Cupom Relâmpago');
            if (popupTentativas === 3) console.warn('[ARC bot] cliquei 3x no X do cupom e ele não fechou:', fechar, jan);
        } else if (pode('log-popup', 60000)) {
            console.warn('[ARC bot] achei o Cupom Relâmpago mas não achei o X:', jan);
        }
    }

    // ===================== OVOS (V → Fox → Chocar) =====================
    // A cada 5 min: até 6 ovos prontos e até 6 novos por visita. Não usa acelerar (custa).
    const OVOS_POR_RODADA = 6;
    const txt = (e) => (e ? (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim() : '');
    const log = (m) => evento(m);
    const ovosInfo = { estoque: null, chocando: '', ultimo: '', em: 0 };
    const manutencaoPermitida = () => cfg.ligado && !captchaDesde && !naArena() && !sorteioAberto();
    async function cuidarDosOvos() {
        if (!cfg.ovos || !manutencaoPermitida()) return false;
        const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
        const tecla = (k, c) => { for (const ty of ['keydown', 'keyup']) document.dispatchEvent(new KeyboardEvent(ty, { key: k, code: c, keyCode: k.toUpperCase().charCodeAt(0), bubbles: true })); };
        const permitido = () => cfg.ovos && manutencaoPermitida() &&
            !todos('button').some((b) => visivel(b) && /^Lutar agora$/i.test(txt(b)) && !painel.contains(b));
        const painelOvos = () => document.querySelector('.rst-corpo.rst-ovos');
        const botoesOvos = (seletor) => Array.from(painelOvos()?.querySelectorAll(seletor) || []);
        const habilitado = (b) => b && visivel(b) && !b.disabled && b.getAttribute('aria-disabled') !== 'true';
        async function abrirOvos() {
            if (!permitido()) return false;
            if (vis(painelOvos())) return true;
            if (!vis(document.querySelector('.svc-row[data-svc="fox"]'))) {
                const sv = document.querySelector('.rtp-servicos');
                if (sv) clicar(sv); else tecla('v', 'KeyV');
                await espera(800);
                if (!permitido()) return false;
                if (!vis(document.querySelector('.svc-row[data-svc="fox"]'))) { tecla('v', 'KeyV'); await espera(800); }
            }
            if (!permitido()) return false;
            const fox = document.querySelector('.svc-row[data-svc="fox"]');
            if (!vis(fox)) return false;
            clicar(fox); await espera(1000);
            if (!permitido()) return false;
            const aba = document.querySelector('.rst-aba[data-rsttab="ovos"]');
            if (!aba) return false;
            clicar(aba); await espera(800);
            return permitido() && vis(painelOvos());
        }
        async function rodadaOvos(seletor, chocar) {
            let tentados = 0;
            while (tentados < OVOS_POR_RODADA && permitido()) {
                if (!await abrirOvos()) break;
                let alvo = null;
                // O jogo pode desabilitar os controles enquanto atualiza a lista.
                for (let esperaBotao = 0; esperaBotao < 15 && permitido(); esperaBotao++) {
                    const botoes = botoesOvos(seletor);
                    if (!botoes.length) break;
                    alvo = botoes.find(habilitado);
                    if (!alvo && chocar && botoes.length <= OVOS_POR_RODADA - tentados) {
                        const todosProntos = document.querySelector('#rstHatchAll');
                        if (habilitado(todosProntos)) alvo = todosProntos;
                    }
                    if (alvo) break;
                    await espera(200);
                    if (!await abrirOvos()) break;
                }
                if (!alvo || !permitido()) break;
                const antes = botoesOvos(seletor).length;
                clicar(alvo);
                let confirmados = 0;
                for (let atualizacao = 0; atualizacao < 15 && permitido(); atualizacao++) {
                    await espera(200);
                    if (!await abrirOvos()) break;
                    confirmados = Math.max(0, antes - botoesOvos(seletor).length);
                    if (confirmados) break;
                }
                // Conta também uma tentativa sem confirmação, sem repetir indefinidamente.
                tentados += chocar ? Math.min(Math.max(1, confirmados), OVOS_POR_RODADA - tentados) : 1;
            }
            return tentados;
        }
        try {
            const chocou = await rodadaOvos('[data-rsthatch]', true);
            const colocou = await rodadaOvos('[data-rstput]', false);
            const p = painelOvos();
            ovosInfo.estoque = parseInt(txt(p && p.querySelector('.rst-estoque')), 10);
            ovosInfo.chocando = p ? Array.from(p.querySelectorAll('.rst-pod:not(.travado) small')).map(txt).filter((s) => /Chocando/.test(s)).map((s) => s.replace('Chocando', '').trim()).join(', ') : '';
            const ult = txt(p && p.querySelector('.rst-ovos-ficha')).match(/Último nascimento (.*?) Sem ovo/);
            if (ult) ovosInfo.ultimo = ult[1];
            ovosInfo.em = Date.now();
            if (chocou || colocou) log(`ovos: ${chocou ? `tentei chocar ${chocou}` : ''}${chocou && colocou ? ', ' : ''}${colocou ? `tentei colocar ${colocou}` : ''}${ovosInfo.ultimo ? ' · nasceu: ' + ovosInfo.ultimo : ''}`);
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
    const cac = { ativa: false, dif: '', onda: 0, semSubir: {}, chefeMarca: '', chefeDesde: 0, falhas: 0, cedo: {}, teto: 6, tetoAte: 0, naoLiberada: {} };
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
    // v2.6: a janela da Caçada abre direto no ÚLTIMO continente usado (ex.: Vales Primaveris, Tier 1). Pra escolher
    // outro, antes é preciso voltar ao "Mapa-múndi". Os continentes ficam no #panelHunt e as dificuldades no #panelMapa.
    const visiveisCac = (sel) => paineisCac().flatMap((p) => Array.from(p.querySelectorAll(sel))).filter(visivel);
    async function irMapaMundi() {
        if (visiveisCac('.world-cont').length) return true;
        const mm = paineisCac().flatMap((p) => Array.from(p.querySelectorAll('button, a'))).find((b) => visivel(b) && /Mapa-múndi/i.test(txtC(b)));
        if (mm) { clicar(mm); await espera(800); }
        return visiveisCac('.world-cont').length > 0;
    }
    async function ligarCac() {
        if (!cfg.cacada || !manutencaoPermitida()) return false;
        if (!paineisCac().some(visivel)) { clicar(document.querySelector('.rtp-it[data-k="cacada"]')); await espera(1000); }
        // continente mais alto que tenha dificuldade liberada
        for (let k = 4; k >= 1; k--) {
            if (!cfg.cacada || !manutencaoPermitida()) break;
            if (!(await irMapaMundi())) break;
            const c = visiveisCac(`.world-cont[data-wcont="${k}"]`)[0];
            if (!c || c.classList.contains('locked')) continue;
            clicar(c); await espera(900);
            const nos = visiveisCac('.nv-node').filter((n) => !n.classList.contains('locked'));
            if (!nos.length) continue;
            // dificuldade escolhida no painel (ou a mais alta); no automático respeita o "teto" de quando morre cedo
            const limite = cfg.cacadaDif ? cfg.cacadaDif : (Date.now() < cac.tetoAte ? cac.teto : 6);
            const alvo = nos.filter((n) => +n.dataset.nv <= limite).pop() || nos[0];
            clicar(alvo); await espera(500);
            const cacar = paineisCac().flatMap((p) => Array.from(p.querySelectorAll('button'))).find((b) => visivel(b) && /^Caçar$/.test(txtC(b)));
            if (!cacar) { evento('Caçada: botão "Caçar" não apareceu'); break; }
            if (!cfg.cacada || !manutencaoPermitida()) break;
            clicar(cacar); await espera(1500);
            const st = lerCac();
            evento(`Caçada ligada: ${st.dif || DIFS_CAC[+alvo.dataset.nv - 1]}`);
            fecharCac();
            return st.ativa;
        }
        fecharCac();
        return false;
    }
    async function cuidarDaCacada() {
        if (!cfg.cacada || !manutencaoPermitida()) return false;
        const st = lerCac();
        if (st.chefe) {
            // luta de chefe da Caçada no painel: se nada mudar em 60s, desiste pra não travar
            const p = paineisCac().find((x) => /Chefe\s*—/.test(txtC(x)));
            const marca = txtC(p && p.querySelector('.boss-timer')) + '|' + txtC(p && p.querySelector('.boss-hpbar'));
            if (marca !== cac.chefeMarca) { cac.chefeMarca = marca; cac.chefeDesde = Date.now(); return false; }
            if (Date.now() - cac.chefeDesde > 60000) {
                clicar(st.desistir); await espera(800);
                const ok = document.getElementById('cfmYes'); if (ok && visivel(ok)) clicar(ok);
                evento('luta de chefe da Caçada travou; desisti');
                cac.chefeMarca = ''; cac.chefeDesde = 0;
            }
            return false;
        }
        if (cac.ativa && !st.ativa) {
            cac.falhas++;
            evento(`Caçada parou na onda ${cac.onda} (${cac.dif}); religando`);
            // v2.2: no automático, se morrer antes da onda 10 duas vezes na mesma dificuldade, desce 1 por 30 min
            if (!cfg.cacadaDif && cac.dif && cac.onda < 10) {
                cac.cedo[cac.dif] = (cac.cedo[cac.dif] || 0) + 1;
                if (cac.cedo[cac.dif] >= 2) {
                    cac.cedo[cac.dif] = 0;
                    cac.teto = Math.max(1, DIFS_CAC.indexOf(cac.dif)); cac.tetoAte = Date.now() + 30 * 60000;
                    evento(`morrendo cedo no ${cac.dif}: uso ${DIFS_CAC[cac.teto - 1]} por 30 min`);
                }
            }
        }
        cac.ativa = st.ativa; if (st.ativa) { cac.dif = st.dif || cac.dif; cac.onda = st.onda; }
        if (!st.ativa) return await ligarCac();
        const idx = DIFS_CAC.indexOf(st.dif);
        // v2.2: está numa dificuldade diferente da escolhida no painel → troca
        const escolhida = cfg.cacadaDif ? DIFS_CAC[cfg.cacadaDif - 1] : '';
        if (escolhida && st.dif && st.dif !== escolhida && !cac.naoLiberada[escolhida] && st.parar) {
            clicar(st.parar); await espera(1500);
            cac.ativa = false;
            await ligarCac();
            const nova = lerCac().dif;
            if (nova && nova !== escolhida) { cac.naoLiberada[escolhida] = true; evento(`${escolhida} ainda não liberou; fiquei em ${nova}`); }
            return true;
        }
        if (!cfg.cacadaDif && st.onda > 30 && idx >= 0 && idx < 5 && !cac.semSubir[st.dif] && st.parar && !(Date.now() < cac.tetoAte)) {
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

    // ===================== VENDAS (v2.0) =====================
    // Enquanto espera chefe: anuncia no Valtor (por OURO) os equipamentos Raro/Épico/Lendário de Categoria A/B
    // e vende no Ferreiro os equipamentos Comuns (verdes). Trabalha em rodadas curtas e PARA NA HORA se
    // aparecer chefe ("Lutar agora") — o chefe sempre tem prioridade.
    //  • Preço: se outros vendem o mesmo item, usa a média de mercado (em ouro) que o jogo mostra, menos o desconto (%).
    //    Ninguém vendendo → tabela fixa (configurável).
    //  • Exceções: regras "classe + categoria + raridade" que nunca são vendidas (ex.: Arqueira · qualquer · Lendário).
    const CLASSES = { arqueira: 'Arqueira', cavaleiro: 'Cavaleiro', heroifoice: 'Ceifador', lanceira: 'Lanceira', lutador: 'Lutador', magico: 'Mágico', sacerdotisa: 'Sacerdotisa' };
    const RAR_NOME = { RARO: 'Raro', 'ÉPICO': 'Épico', 'LENDÁRIO': 'Lendário' };
    const txtV = (e) => (e ? (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim() : '');
    // v2.4: o aviso mais confiável de chefe novo é a mensagem do chat "X nasceu" — se aparecer uma nova
    // enquanto vende, larga tudo na hora e volta pra lista de chefes.
    const ultimoNasceu = () => { const ms = todos('.fc-msg.sys, .rch-msg').filter((m) => /nasceu/i.test(m.textContent || '')); return ms.length ? txtV(ms[ms.length - 1]) : ''; };
    let baseNasceu = null;
    const chefeChamando = () => naArena() || sorteioAberto() || !!captchaDesde ||
        (baseNasceu !== null && ultimoNasceu() !== baseNasceu) ||
        todos('button').some((b) => visivel(b) && /^Lutar agora$/i.test(txtV(b)) && !painel.contains(b));
    function infoItem(pbid) {
        const [id, rar] = String(pbid || '').split('#');
        const d = (JOGO.ITEM_DATA || {})[id];
        let cat = '', classes = null;
        try { cat = typeof JOGO.arcItemCategoria === 'function' ? JOGO.arcItemCategoria(id) : ''; } catch (e) {}
        try { classes = typeof JOGO.classesForItem === 'function' ? JOGO.classesForItem(id) : null; } catch (e) {}
        return { id, rar: rar || '', cat: cat || '', classes, nome: d ? d.name : id, noSell: !!(d && (d.noSell || d.semTroca)), equip: String(pbid).includes('#') };
    }
    // a regra de exceção bate? (classe '' = qualquer; cat '' = A ou B; rar '' = qualquer)
    function ehExcecao(it) {
        return (cfg.excecoes || []).some((r) =>
            (!r.classe || (it.classes || []).includes(r.classe)) &&
            (!r.cat || r.cat === it.cat) &&
            (!r.rar || r.rar === it.rar));
    }
    // v2.1: nunca vende item que sirva na SUA classe e seja MELHOR que o que você está usando no mesmo lugar.
    // Classe: a da arma equipada (ou a última usada no jogo). "Melhor": Poder do item (o mesmo número do jogo)
    // maior que o do pior item equipado naquele tipo de vaga. Vaga vazia ou dúvida → guarda (não vende).
    function minhaClasse() {
        try {
            const a = JOGO.ArcChar && JOGO.ArcChar.equippedAt('arma_1m');
            const c = a && JOGO.classesForItem(String(a).split('#')[0]);
            if (c && c.length === 1) return c[0];
        } catch (e) {}
        return localStorage.getItem('arc_ultimo_heroi') || '';
    }
    function melhorQueEquipado(pbid, it) {
        const cl = minhaClasse();
        if (it.classes && cl && !it.classes.includes(cl)) return false;        // não é da sua classe
        try {
            const AC = JOGO.ArcChar;
            const slots = AC.slotsOfCategory(AC.categoryOf(pbid)) || [];
            if (!slots.length) return false;
            const poder = JOGO.itemPowerValue(pbid);
            let pior = Infinity;
            for (const sl of slots) {
                const eq = AC.equippedAt(sl);
                if (!eq) return true;                                         // vaga vazia: pode servir
                pior = Math.min(pior, JOGO.itemPowerValue(eq));
            }
            return poder > pior;
        } catch (e) { return true; }                                          // na dúvida, guarda
    }
    let guardados = [];
    function guardar(el, it, motivo) {
        pulados.add(el.dataset.pbid);
        guardados.push(it.nome);
        return false;
    }
    function precoTabela(it) {
        const lend = it.rar === 'LENDÁRIO';
        if (it.cat === 'A') return lend ? cfg.precoALend : cfg.precoA;
        return lend ? cfg.precoBLend : cfg.precoB;
    }
    const setValor = (inp, v) => {
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
        inp.focus(); set.call(inp, String(v));
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        inp.dispatchEvent(new Event('change', { bubbles: true }));
    };
    async function abrirServico(svc) {
        const fechar = document.querySelector('.up-city-close');
        if (visivel(fechar)) { clicar(fechar); await espera(400); }
        if (!visivel(document.querySelector(`.svc-row[data-svc="${svc}"]`))) { clicar(document.querySelector('.rtp-servicos')); await espera(900); }
        const row = document.querySelector(`.svc-row[data-svc="${svc}"]`);
        if (!visivel(row)) return null;
        clicar(row); await espera(1300);
        return todos('.up-panel').filter(visivel).pop() || null;
    }
    function fecharServico() { const x = document.querySelector('.up-city-close'); if (visivel(x)) clicar(x); }
    // percorre mochilas liberadas × páginas; chama fn(item) pra cada item visível. fn devolve true se mexeu no item.
    async function percorrerMochila(p, fn, filtro) {
        const views = todos('.kv-btn', p).filter((b) => !b.classList.contains('locked')).map((b) => b.dataset.pbview);
        for (const v of (views.length ? views : ['1'])) {
            const bv = p.querySelector(`.kv-btn[data-pbview="${v}"]`);
            if (bv && !bv.classList.contains('active')) { clicar(bv); await espera(600); }
            if (filtro) { const f = p.querySelector(`.inv-filter[data-pbfilter="${filtro}"]`); if (f && !f.classList.contains('active')) { clicar(f); await espera(500); } }
            const pags = todos('.inv-aba[data-pbpage]', p).map((b) => b.dataset.pbpage);
            for (const pg of (pags.length ? pags : ['1'])) {
                const bp = p.querySelector(`.inv-aba[data-pbpage="${pg}"]`);
                if (bp && !bp.classList.contains('active')) { clicar(bp); await espera(500); }
                for (let guarda = 0; guarda < 40; guarda++) {
                    if (chefeChamando() || !cfg.ligado) return 'chefe';
                    const itens = todos('.char-inv-item[data-pbid]', p).filter(visivel);
                    let mexeu = false;
                    for (const el of itens) {
                        const r = await fn(el, infoItem(el.dataset.pbid));
                        if (r === 'parar') return 'parar';
                        if (r === true) { mexeu = true; break; }      // a grade mudou: lê de novo
                    }
                    if (!mexeu) break;
                }
            }
        }
        return 'ok';
    }
    const pulados = new Set();       // itens que já decidimos não vender nesta sessão (pra não reabrir)
    async function venderNoFerreiro() {
        const p = await abrirServico('ferreiro');
        if (!p || !/Ferreiro/.test(txtV(p))) { fecharServico(); return 0; }
        let vendidos = 0;
        const r = await percorrerMochila(p, async (el, it) => {
            if (!it.equip || it.rar !== 'COMUM' || it.noSell || pulados.has(el.dataset.pbid)) return false;
            if (/\+\d/.test(txtV(el))) { pulados.add(el.dataset.pbid); return false; }      // refinado (+N): não vende no Ferreiro
            if (melhorQueEquipado(el.dataset.pbid, it)) return guardar(el, it, 'da sua classe e melhor que o equipado');
            const antes = todos('.char-inv-item[data-pbid]', p).length;
            clicar(el); await espera(450);
            const box = document.getElementById('cfmBox');
            if (visivel(box) && /vend/i.test(txtV(box))) { clicar(document.getElementById('cfmYes')); await espera(400); }
            if (todos('.char-inv-item[data-pbid]', p).length < antes || !document.contains(el)) { vendidos++; rel.vendas.ferreiro++; return true; }
            pulados.add(el.dataset.pbid); return false;
        });
        fecharServico();
        if (vendidos) evento(`Ferreiro: vendi ${vendidos} item(ns) comum(ns)`);
        return r === 'chefe' ? -1 : vendidos;
    }
    async function anunciarNoValtor() {
        const p = await abrirServico('valtor');
        if (!p || !p.querySelector('.rmk-fita[data-rview="vender"]')) { fecharServico(); return 0; }
        clicar(p.querySelector('.rmk-htab[data-mtab="comprar"]')); await espera(500);
        clicar(p.querySelector('.rmk-fita[data-rview="vender"]')); await espera(1100);
        const banca = () => { const m = txtV(p).match(/Minha Banca \((\d+)\/(\d+)\)/); return m ? [+m[1], +m[2]] : [0, 20]; };
        let anunciados = 0;
        let resultado = 'ok';
        for (const rar of ['LENDÁRIO', 'ÉPICO', 'RARO']) {
            resultado = await percorrerMochila(p, async (el, it) => {
                if (!it.equip || it.rar !== rar || !/^[AB]$/.test(it.cat) || it.noSell || pulados.has(el.dataset.pbid)) return false;
                if (ehExcecao(it)) { pulados.add(el.dataset.pbid); return false; }
                if (melhorQueEquipado(el.dataset.pbid, it)) return guardar(el, it, 'da sua classe e melhor que o equipado');
                const [n, max] = banca();
                if (n >= max) { evento(`Valtor: banca cheia (${n}/${max})`); return 'parar'; }
                clicar(el); await espera(1100);
                const f = p.querySelector('.rmk-form');
                if (!f || !f.querySelector('#btnMktSell')) { pulados.add(el.dataset.pbid); return false; }
                clicar(f.querySelector('[data-rmodo="venda"]')); await espera(250);
                clicar(f.querySelector('[data-mcur="gold"]')); await espera(800);
                const media = parseFloat((txtV(f.querySelector('.rmk-media .rmk-preco')) || '').replace(/\./g, '').replace(',', '.'));
                let preco, como;
                if (media > 0 && !/Ninguém mais está vendendo/i.test(txtV(f))) {
                    preco = Math.max(1, Math.floor(media * (1 - cfg.descontoMercado / 100)));
                    como = `mercado ${Math.round(media)} −${cfg.descontoMercado}%`;
                } else { preco = precoTabela(it); como = 'tabela'; }
                const inp = f.querySelector('input[type=number]');
                if (!inp) { pulados.add(el.dataset.pbid); return false; }
                setValor(inp, preco); await espera(300);
                if (chefeChamando()) return 'parar';
                const antes = n;
                clicar(f.querySelector('#btnMktSell')); await espera(1300);
                const box = document.getElementById('cfmBox');
                if (visivel(box) && /anunci|vender|confirm/i.test(txtV(box))) { clicar(document.getElementById('cfmYes')); await espera(800); }
                if (banca()[0] > antes) {
                    anunciados++; rel.vendas.leilao++; rel.vendas.lista.push({ hora: Date.now(), nome: it.nome, rar: it.rar, cat: it.cat, preco, como });
                    if (rel.vendas.lista.length > 100) rel.vendas.lista.shift();
                    evento(`Valtor: ${it.nome} (${RAR_NOME[it.rar] || it.rar} ${it.cat}) por ${num(preco)} ouro · ${como}`);
                    return true;
                }
                pulados.add(el.dataset.pbid); return false;
            }, rar);
            if (resultado !== 'ok') break;
        }
        // volta o filtro pra "Todos" e fecha
        const todosF = p.querySelector('.inv-filter[data-pbfilter=""]'); if (todosF) clicar(todosF);
        fecharServico();
        return resultado === 'chefe' ? -1 : anunciados;
    }
    // v2.2: antes de vender, manda o jogo "Equipar os melhores" (Mochila) — o que for melhor vai pro corpo e não é vendido
    async function equiparMelhores() {
        const ov = document.getElementById('rivOverlay');
        const aberto = ov && visivel(ov.querySelector('.riv-win'));
        if (!aberto) { clicar(document.querySelector('.rtp-mochila')); await espera(900); }
        const b = todos('#rivOverlay .riv-act, #rivOverlay button').find((x) => visivel(x) && /Equipar os melhores/i.test(txtV(x)));
        if (b) {
            clicar(b); await espera(900);
            const box = document.getElementById('cfmBox');
            if (visivel(box) && /equip/i.test(txtV(box))) { clicar(document.getElementById('cfmYes')); await espera(600); }
        }
        if (!aberto) todos('#rivOverlay .riv-x').filter(visivel).forEach((x) => clicar(x));
        await espera(300);
        return !!b;
    }
    async function rodarVendas() {
        comprando = true;
        try {
            guardados = [];
            baseNasceu = ultimoNasceu();
            if (!chefeChamando()) { status('vendendo: equipando os melhores'); await equiparMelhores(); }
            if (cfg.vendaLeilao && !chefeChamando()) { status('vendendo: anunciando no Valtor'); await anunciarNoValtor(); }
            if (cfg.vendaFerreiro && !chefeChamando()) { status('vendendo: comuns no Ferreiro'); await venderNoFerreiro(); }
            if (baseNasceu !== null && ultimoNasceu() !== baseNasceu) { evento('chefe nasceu: parei as vendas'); ultimo['busca'] = 0; }
            if (guardados.length) evento(`guardei ${guardados.length} item(ns) da sua classe melhores que o equipado: ${guardados.slice(0, 3).join(', ')}${guardados.length > 3 ? '…' : ''}`);
            salvarRel();
        } catch (e) { console.error('[ARC bot] vendas', e); evento('vendas: ' + e.message); fecharServico(); }
        finally { comprando = false; baseNasceu = null; }
    }

    // ===================== v2.8: CAPTCHA (verificação humana) =====================
    // Quando o jogo pede "Confirme que é você", o bot PAUSA tudo, mostra a faixa no painel, muda o título
    // da aba e avisa no celular a cada 30s até você resolver. Depois volta sozinho.
    // Correções da v2.8: o texto tem "é" ("Confirme que é você"), o título pode estar em qualquer tag
    // (h2, p, span...) ou quebrado em pedaços, e a busca sobe na página até achar imagem + campo juntos.
    const CAP_TITULO = /Confirme que (é |e )?voc[eê]/i;
    const CAP_INSTR = /digite os n[uú]meros/i;
    let captchaDesde = 0, captchaAvisado = 0;

    function acharJanelaCaptcha() {
        const docs = [document];
        for (const f of document.querySelectorAll('iframe')) { try { if (f.contentDocument) docs.push(f.contentDocument); } catch (e) {} }
        for (const d of docs) {
            for (const e of d.querySelectorAll('body *')) {
                if (e.children.length > 3) continue;
                const tx = (e.textContent || '').replace(/\s+/g, ' ');
                if (tx.length > 120 || !(CAP_TITULO.test(tx) || CAP_INSTR.test(tx))) continue;
                if (painel.contains(e) || ehChat(e)) continue;
                if (!visivel(e)) continue;
                // sobe até achar um bloco que tenha a imagem E o campo de digitar
                for (let jan = e; jan && jan !== d.body; jan = jan.parentElement) {
                    const img = jan.querySelector('img, canvas');
                    const inp = jan.querySelector('input:not([type=hidden]):not([type=checkbox]):not([type=radio])');
                    if (img && inp && visivel(inp)) return { jan, img, inp, doc: d };
                }
            }
        }
        return null;
    }

    function bannerCaptcha(on) {
        const b = $('arcbot-cap');
        if (!b) return;
        b.classList.toggle('on', on);
        if (on) {
            painel.classList.remove('min');
            document.title = '⚠ CAPTCHA — ARC bot';
        } else if (document.title && document.title.startsWith('⚠')) {
            document.title = TITULO_ORIG;
        }
    }

    function conferirCaptcha() {
        // busca pesada: no máximo 1x por segundo (sem captcha) ou a cada 1,5s (com captcha na tela)
        if (!pode('cap-busca', captchaDesde ? 1500 : 1000)) return !!captchaDesde;
        const c = acharJanelaCaptcha();
        if (!c) {
            if (captchaDesde) {
                captchaDesde = 0; captchaAvisado = 0;
                bannerCaptcha(false);
                evento('captcha resolvido: voltando ao normal');
            }
            return false;
        }
        const agora = Date.now();
        if (!captchaDesde) {
            captchaDesde = agora;
            evento('CAPTCHA na tela: bot pausado');
            bannerCaptcha(true);
        }
        // v2.8.6: sem aviso no celular quando o captcha pausa o bot (só o evento no painel)
        return true;
    }

    // ===================== LAÇO PRINCIPAL =====================
    let entradas = 0;
    let ultimoEvento = '';     // v1.6.1: último evento (o painel mostra a lista)
    function tick() {
        try { lerChat(); } catch (e) {}
        if (!cfg.ligado) return;
        try { if (conferirCaptcha()) { status('CAPTCHA na tela: aguardando você'); return; } } catch (e) { console.error('[ARC bot] captcha', e); }
        // Também cuida do HP no sorteio, na espera e durante as tarefas assíncronas.
        try { if (cfg.usarPocoes) usarPocoes(); } catch (e) { console.error('[ARC bot] poções', e); }
        if (comprando) return;
        try {
            // v2.5: com a Caçada ligada, ao entrar no chefe o jogo pergunta "Pausar caçada e enfrentar?". Confirma
            // (a Caçada volta sozinha depois da luta). Antes o bot ficava parado nessa pergunta.
            { const box = document.getElementById('cfmBox');
              if (visivel(box) && /Pausar caçada e enfrentar|caçada será pausada/i.test(txtV(box))) { clicar(document.getElementById('cfmYes')); status('entrando (pausei a Caçada)'); return; } }
            if (pode('popup', 2000)) fecharPopups();
            if (pode('vigia', 5000)) { conferirConexao(); conferirTravamento(); }
            if (pode('mochila', 30000)) conferirMochila();
            if (sorteioAberto()) { status('sorteio em andamento: aguardando'); return; }
            if (naArena()) {
                acompanharLuta();
                fecharJanelaChefe();
                garantirAutomatico();
                if (cfg.usarSkills) usarHabilidades();
                status('lutando');
                return;
            }
            fecharLuta();                      // saiu da arena: guarda o resultado no relatório
            autoLigadoNestaArena = false;      // saiu da arena: na próxima entrada liga de novo
            if (cfg.ovos && pode('ovos', 300000)) { rodarOvos(); return; }
            if (cfg.cacada && pode('cacada', 60000)) { rodarCacada(); return; }
            if (!cfg.entrarChefes) {
                status('entrada em chefes desligada');
                if ((cfg.vendaLeilao || cfg.vendaFerreiro) && pode('vendas', cfg.vendaIntervalo * 60000)) rodarVendas();
                return;
            }
            procurarChefe();
        } catch (e) {
            status('erro: ' + e.message);
            console.error('[ARC bot]', e);
        }
    }
    setInterval(tick, TICK_MS);

    // ===================== PAINEL (v2.0) =====================
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const hora = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const num = (n) => Number(n || 0).toLocaleString('pt-BR');
    const estilo = document.createElement('style');
    estilo.textContent = `
#arcbot{position:fixed;left:12px;bottom:12px;z-index:2147483647;width:340px;font:12px/1.45 "Segoe UI",Roboto,Arial,sans-serif;color:#e9e4d8;
 background:linear-gradient(180deg,rgba(28,26,34,.97),rgba(17,16,22,.97));border:1px solid rgba(214,174,90,.45);border-radius:14px;
 box-shadow:0 10px 30px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.04);user-select:none;overflow:hidden}
#arcbot *{box-sizing:border-box}
#arcbot .cab{display:flex;align-items:center;gap:8px;padding:10px 12px;cursor:move;background:linear-gradient(90deg,rgba(214,174,90,.18),transparent)}
#arcbot .logo{width:26px;height:26px;border-radius:8px;display:grid;place-items:center;background:#2a2418;border:1px solid rgba(214,174,90,.5);font-size:14px}
#arcbot .tit{font-weight:700;color:#f1d48b;letter-spacing:.2px}#arcbot .ver{font-size:10px;opacity:.5;margin-left:2px}
#arcbot .sp{flex:1}
#arcbot .ib{all:unset;cursor:pointer;width:24px;height:24px;display:grid;place-items:center;border-radius:7px;color:#cfc7b4;font-size:13px}
#arcbot .ib:hover{background:rgba(255,255,255,.08)}
#arcbot .mestre{all:unset;cursor:pointer;font-weight:700;font-size:11px;padding:4px 10px;border-radius:999px;letter-spacing:.4px}
#arcbot .mestre.on{background:#1f7a3f;color:#fff;box-shadow:0 0 0 1px #2fa35a inset}
#arcbot .mestre.off{background:#5a2323;color:#ffd9d9;box-shadow:0 0 0 1px #8a3434 inset}
#arcbot .corpo{padding:0 12px 12px}
#arcbot .cap{display:none;align-items:center;gap:6px;padding:7px 10px;margin-bottom:8px;border-radius:10px;background:rgba(255,107,90,.18);border:1px solid rgba(255,107,90,.55);color:#ffd9d3;font-weight:600;font-size:11px}
#arcbot .cap.on{display:flex}
#arcbot .st{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.04);margin-bottom:8px}
#arcbot .dot{width:8px;height:8px;border-radius:50%;flex:none;background:#777}
#arcbot .dot.luta{background:#ff6b5a;box-shadow:0 0 8px #ff6b5a}#arcbot .dot.ok{background:#4cd07d;box-shadow:0 0 8px #4cd07d}#arcbot .dot.job{background:#f2c14e;box-shadow:0 0 8px #f2c14e}
#arcbot .st b{font-weight:600}
#arcbot .cards{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px}
#arcbot .card{background:rgba(255,255,255,.04);border-radius:10px;padding:6px 4px;text-align:center}
#arcbot .card b{display:block;font-size:15px;color:#f1d48b}#arcbot .card i{font-style:normal;font-size:10px;opacity:.6}
#arcbot .abas{display:flex;gap:4px;margin-bottom:8px;background:rgba(255,255,255,.04);padding:3px;border-radius:10px}
#arcbot .aba{all:unset;flex:1;text-align:center;cursor:pointer;padding:5px 0;border-radius:8px;font-size:11px;opacity:.7}
#arcbot .aba.on{background:rgba(214,174,90,.22);opacity:1;color:#f6e2ad}
#arcbot .pag{display:none;max-height:300px;overflow:auto;padding-right:2px}#arcbot .pag.on{display:block}
#arcbot .lin{display:flex;justify-content:space-between;gap:8px;padding:5px 2px;border-bottom:1px solid rgba(255,255,255,.05)}
#arcbot .lin span:first-child{opacity:.6}
#arcbot .tg{display:flex;align-items:center;justify-content:space-between;padding:6px 2px;border-bottom:1px solid rgba(255,255,255,.05);cursor:pointer}
#arcbot .tg small{display:block;opacity:.5;font-size:10px}
#arcbot .sw{width:34px;height:18px;border-radius:999px;background:#3a3742;position:relative;flex:none;transition:.15s}
#arcbot .sw:after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#bbb;transition:.15s}
#arcbot .sw.on{background:#2e8b57}#arcbot .sw.on:after{left:18px;background:#fff}
#arcbot .fld{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 2px}
#arcbot .fld span{opacity:.7}
#arcbot input,#arcbot select{background:#23212b;border:1px solid #3d3a47;color:#eee;border-radius:7px;padding:3px 6px;font:inherit;width:110px}
#arcbot input:focus,#arcbot select:focus{outline:1px solid #d6ae5a}
#arcbot .sec{margin:8px 0 4px;font-size:10px;letter-spacing:.8px;text-transform:uppercase;color:#d6ae5a;opacity:.85}
#arcbot .bt{all:unset;cursor:pointer;padding:5px 10px;border-radius:8px;background:rgba(214,174,90,.2);color:#f6e2ad;font-size:11px;text-align:center}
#arcbot .bt:hover{background:rgba(214,174,90,.32)}#arcbot .bt.sec{background:rgba(255,255,255,.07);color:#ddd}
#arcbot .exc{display:flex;align-items:center;justify-content:space-between;padding:4px 8px;margin:3px 0;border-radius:8px;background:rgba(255,255,255,.05)}
#arcbot .exc .x{all:unset;cursor:pointer;opacity:.6;padding:0 4px}#arcbot .exc .x:hover{opacity:1;color:#ff8a80}
#arcbot .add{display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:4px;margin-top:6px}#arcbot .add select{width:100%}
#arcbot .log div{padding:3px 2px;border-bottom:1px solid rgba(255,255,255,.04);font-size:11px}#arcbot .log em{font-style:normal;opacity:.45;margin-right:6px}
#arcbot table{width:100%;border-collapse:collapse;font-size:11px}#arcbot td{padding:3px 2px;border-bottom:1px solid rgba(255,255,255,.04)}
#arcbot.min .corpo{display:none}#arcbot.min{width:auto}
#arcbot ::-webkit-scrollbar{width:6px}#arcbot ::-webkit-scrollbar-thumb{background:#3d3a47;border-radius:3px}`;
    document.head.appendChild(estilo);

    const painel = document.createElement('div');
    painel.id = 'arcbot';
    painel.innerHTML = `
<div class="cab"><div class="logo">⚔</div><div><span class="tit">Bot de Chefes</span><span class="ver">v${VERSAO}</span></div><div class="sp"></div>
 <button class="mestre" id="arcbot-liga"></button><button class="ib" id="arcbot-min" title="Minimizar">–</button></div>
<div class="corpo">
 <div class="cap" id="arcbot-cap">CAPTCHA na tela — resolva no jogo. O bot volta sozinho.</div>
 <div class="st"><span class="dot" id="arcbot-dot"></span><b id="arcbot-st">–</b></div>
 <div class="cards"><div class="card"><b id="c-ent">0</b><i>chefes</i></div><div class="card"><b id="c-pre">0</b><i>prêmios</i></div>
  <div class="card"><b id="c-anu">0</b><i>anunciados</i></div><div class="card"><b id="c-fer">0</b><i>no ferreiro</i></div></div>
 <div class="abas"><button class="aba on" data-p="inicio">Início</button><button class="aba" data-p="func">Funções</button><button class="aba" data-p="venda">Vendas</button><button class="aba" data-p="ajus">Ajustes</button><button class="aba" data-p="rel">Relatório</button></div>
 <div class="pag on" data-p="inicio">
  <div class="lin"><span>Caçada</span><span id="l-cac">–</span></div>
  <div class="lin"><span>Poções (vida/mana/resist.)</span><span id="l-pot">–</span></div>
  <div class="lin"><span>Mochila</span><span id="l-moc">–</span></div>
  <div class="lin"><span>Banca no Valtor</span><span id="l-banca">–</span></div>
  <div class="sec">Últimos eventos</div><div class="log" id="arcbot-log"></div>
 </div>
 <div class="pag" data-p="func" id="arcbot-func"></div>
 <div class="pag" data-p="venda">
  <div class="sec">Preço</div>
  <div class="fld"><span>Abaixo da média do mercado (%)</span><input type="number" min="0" max="50" data-cfg="descontoMercado"></div>
  <div class="sec">Sem ninguém vendendo (tabela, em ouro)</div>
  <div class="fld"><span>Categoria B · Raro/Épico</span><input type="number" data-cfg="precoB"></div>
  <div class="fld"><span>Categoria B · Lendário</span><input type="number" data-cfg="precoBLend"></div>
  <div class="fld"><span>Categoria A · Raro/Épico</span><input type="number" data-cfg="precoA"></div>
  <div class="fld"><span>Categoria A · Lendário</span><input type="number" data-cfg="precoALend"></div>
  <div class="fld"><span>Vender a cada (min)</span><input type="number" min="3" data-cfg="vendaIntervalo"></div>
  <div class="sec">Exceções — nunca vender</div><div id="arcbot-exc"></div>
  <div class="add"><select id="ex-cl"></select><select id="ex-cat"><option value="">Cat. A ou B</option><option value="A">Categoria A</option><option value="B">Categoria B</option></select>
   <select id="ex-rar"><option value="">Qualquer rar.</option><option value="RARO">Raro</option><option value="ÉPICO">Épico</option><option value="LENDÁRIO">Lendário</option></select><button class="bt" id="ex-add">+</button></div>
  <div style="margin-top:8px;display:flex;gap:6px"><button class="bt" id="arcbot-vender">Vender agora</button></div>
 </div>
 <div class="pag" data-p="ajus">
  <div class="sec">Caçada</div>
  <div class="fld"><span>Dificuldade</span><select id="arcbot-dif"><option value="0">Mais alta (auto)</option><option value="1">Normal</option><option value="2">Veterano</option><option value="3">Elite</option><option value="4">Pesadelo</option><option value="5">Calamidade</option><option value="6">Apocalipse</option></select></div>
  <div class="sec">Poções (abaixo de %)</div>
  <div class="fld"><span>Vida</span><input type="number" min="0" max="100" data-cfg="hp"></div>
  <div class="fld"><span>Mana</span><input type="number" min="0" max="100" data-cfg="mp"></div>
  <div class="fld"><span>Resistência</span><input type="number" min="0" max="100" data-cfg="res"></div>
  <div class="sec">Teclas</div>
  <div class="fld"><span>Buffs</span><input type="text" data-cfg="buffs"></div>
  <div class="fld"><span>Habilidades</span><input type="text" data-cfg="skills"></div>
  <div class="sec">Celular (ntfy)</div>
  <div class="fld"><span>Tópico</span><input type="text" data-cfg="ntfy" placeholder="vazio = sem aviso"></div>
  <div class="fld"><span>Avisar raridades</span><input type="text" data-cfg="avisarRaridades" placeholder="ALL ou ÉPICO,LENDÁRIO"></div>
  <div><button class="bt sec" id="arcbot-ntfy-all">ALL · qualquer item recebido</button></div>
  <div class="fld"><span>Mochila acima de (%)</span><input type="number" min="0" max="100" data-cfg="mochilaAviso"></div>
  <div style="margin-top:8px"><button class="bt sec" id="arcbot-teste">Testar aviso no celular</button></div>
 </div>
 <div class="pag" data-p="rel" id="arcbot-relbox"></div>
</div>`;
    document.body.appendChild(painel);
    const $ = (id) => painel.querySelector('#' + id);
    const elLiga = $('arcbot-liga'), elSt = $('arcbot-st'), elRel = $('arcbot-relbox');

    function status(msg) {
        if (elSt.textContent !== msg) statusDesde = Date.now();
        elSt.textContent = msg;
        const d = $('arcbot-dot');
        d.className = 'dot ' + (/lutando|na arena|entrando/.test(msg) ? 'luta' : /vendendo|caçada|ovos|comprando|poções|captcha/.test(msg) ? 'job' : cfg.ligado ? 'ok' : '');
    }
    const eventos = [];
    function evento(msg) {
        ultimoEvento = msg;
        eventos.unshift({ t: Date.now(), msg });
        if (eventos.length > 30) eventos.pop();
        desenharLog();
    }
    function desenharLog() {
        $('arcbot-log').innerHTML = eventos.slice(0, 10).map((e) => `<div><em>${hora(e.t)}</em>${esc(e.msg)}</div>`).join('') || '<div style="opacity:.5">nada ainda</div>';
    }

    // ----- funções liga/desliga -----
    const FUNCOES = [
        ['entrarChefes', 'Entrar nos chefes favoritos', 'abre a lista e entra assim que nascer'],
        ['usarSkills', 'Usar buffs e habilidades', 'na arena, assim que saem da recarga'],
        ['usarPocoes', 'Tomar poções', 'vida, mana e resistência'],
        ['comprarPocoes', 'Comprar poções no Magnus', 'repõe abaixo de 50, até 500'],
        ['cacada', 'Manter a Caçada ligada', 'religa se cair e sobe a dificuldade'],
        ['ovos', 'Chocar ovos (Fox)', 'até 6 prontos + 6 novos por visita, a cada 5 min'],
        ['vendaLeilao', 'Anunciar no Valtor', 'Raro/Épico/Lendário · Categoria A e B · por ouro'],
        ['vendaFerreiro', 'Vender comuns no Ferreiro', 'equipamentos verdes'],
        ['avisos', 'Avisos no celular (ntfy)', 'drops, mochila cheia, recarga, CAPTCHA'],
    ];
    function desenharFuncoes() {
        $('arcbot-func').innerHTML = FUNCOES.map(([k, t, s]) =>
            `<div class="tg" data-k="${k}"><div>${t}<small>${s}</small></div><div class="sw ${cfg[k] ? 'on' : ''}"></div></div>`).join('');
    }
    $('arcbot-func').addEventListener('click', (e) => {
        const tg = e.target.closest('.tg'); if (!tg) return;
        const k = tg.dataset.k; cfg[k] = !cfg[k]; salvar(); desenharFuncoes();
        evento(`${FUNCOES.find((f) => f[0] === k)[1]}: ${cfg[k] ? 'ligado' : 'desligado'}`);
    });

    // ----- campos de ajuste -----
    $('arcbot-ntfy-all').addEventListener('click', () => {
        cfg.avisarRaridades = 'ALL';
        painel.querySelector('[data-cfg="avisarRaridades"]').value = 'ALL';
        salvar();
        evento('ntfy: avisar qualquer item recebido (ALL)');
    });
    painel.querySelectorAll('[data-cfg]').forEach((inp) => {
        const k = inp.dataset.cfg;
        inp.value = cfg[k] == null ? '' : cfg[k];
        inp.addEventListener('change', () => {
            if (inp.type === 'number') { const v = parseFloat(inp.value); if (!isNaN(v)) cfg[k] = v; inp.value = cfg[k]; }
            else cfg[k] = /buffs|skills|avisarRaridades/.test(k) ? inp.value.toUpperCase().replace(/\s/g, '') : inp.value.trim().replace(/^https?:\/\/ntfy\.sh\//i, '');
            salvar();
        });
        inp.addEventListener('keydown', (e) => e.stopPropagation(), true);    // não deixa a digitação virar tecla do jogo
    });
    $('arcbot-dif').value = String(cfg.cacadaDif || 0);
    $('arcbot-dif').addEventListener('change', (e) => {
        cfg.cacadaDif = +e.target.value; salvar();
        cac.naoLiberada = {}; cac.tetoAte = 0; ultimo['cacada'] = 0;           // confere já
        evento('Caçada: ' + (cfg.cacadaDif ? DIFS_CAC[cfg.cacadaDif - 1] : 'mais alta (auto)'));
    });
    $('arcbot-dif').addEventListener('keydown', (e) => e.stopPropagation(), true);
    $('arcbot-teste').addEventListener('click', () => {
        if (!cfg.ntfy) { evento('defina o tópico do ntfy primeiro'); return; }
        avisar('ARC: teste do bot', 'Se chegou no celular, os avisos estão funcionando.', 'white_check_mark', 3, true);
        evento('aviso de teste enviado');
    });

    // ----- exceções -----
    $('ex-cl').innerHTML = '<option value="">Qualquer classe</option>' + Object.entries(CLASSES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
    const descExc = (r) => `${r.classe ? CLASSES[r.classe] : 'Qualquer classe'} · ${r.cat ? 'Categoria ' + r.cat : 'Cat. A ou B'} · ${r.rar ? RAR_NOME[r.rar] : 'qualquer raridade'}`;
    function desenharExc() {
        $('arcbot-exc').innerHTML = (cfg.excecoes || []).map((r, i) => `<div class="exc"><span>${esc(descExc(r))}</span><button class="x" data-i="${i}" title="remover">✕</button></div>`).join('') ||
            '<div style="opacity:.5;padding:4px 2px">nenhuma — tudo que se encaixa é vendido</div>';
    }
    $('arcbot-exc').addEventListener('click', (e) => {
        const b = e.target.closest('.x'); if (!b) return;
        cfg.excecoes.splice(+b.dataset.i, 1); salvar(); desenharExc(); pulados.clear();
    });
    $('ex-add').addEventListener('click', () => {
        const r = { classe: $('ex-cl').value, cat: $('ex-cat').value, rar: $('ex-rar').value };
        if (!r.classe && !r.cat && !r.rar && !confirm('Essa exceção bloqueia TODAS as vendas no Valtor. Continuar?')) return;
        cfg.excecoes = cfg.excecoes || []; cfg.excecoes.push(r); salvar(); desenharExc();
    });
    $('arcbot-vender').addEventListener('click', () => {
        if (comprando) { evento('já estou ocupado; tento já já'); return; }
        if (chefeChamando()) { evento('tem chefe agora; vendo depois'); return; }
        pulados.clear(); ultimo['vendas'] = Date.now(); rodarVendas();
    });

    // ----- abas, minimizar, arrastar -----
    painel.querySelector('.abas').addEventListener('click', (e) => {
        const a = e.target.closest('.aba'); if (!a) return;
        painel.querySelectorAll('.aba').forEach((x) => x.classList.toggle('on', x === a));
        painel.querySelectorAll('.pag').forEach((x) => x.classList.toggle('on', x.dataset.p === a.dataset.p));
        if (a.dataset.p === 'rel') desenharRelatorio();
    });
    $('arcbot-min').addEventListener('click', () => { painel.classList.toggle('min'); localStorage.setItem('arcBotMin', painel.classList.contains('min') ? '1' : ''); });
    if (localStorage.getItem('arcBotMin')) painel.classList.add('min');
    (() => {
        const cab = painel.querySelector('.cab'); let dx = 0, dy = 0, arr = false;
        try { const pos = JSON.parse(localStorage.getItem('arcBotPos') || 'null'); if (pos) Object.assign(painel.style, { left: pos.l + 'px', top: pos.t + 'px', bottom: 'auto' }); } catch (e) {}
        cab.addEventListener('mousedown', (e) => { if (e.target.closest('button')) return; arr = true; const r = painel.getBoundingClientRect(); dx = e.clientX - r.left; dy = e.clientY - r.top; e.preventDefault(); });
        document.addEventListener('mousemove', (e) => { if (!arr) return; painel.style.left = Math.max(0, e.clientX - dx) + 'px'; painel.style.top = Math.max(0, e.clientY - dy) + 'px'; painel.style.bottom = 'auto'; });
        document.addEventListener('mouseup', () => { if (!arr) return; arr = false; const r = painel.getBoundingClientRect(); localStorage.setItem('arcBotPos', JSON.stringify({ l: r.left, t: r.top })); });
    })();

    // ----- relatório -----
    function desenharRelatorio() {
        const dur = Math.max(1, Math.round((Date.now() - rel.inicio) / 60000));
        const ch = rel.chefes;
        const comDano = ch.filter((c) => c.pct > 0);
        const media = comDano.length ? (comDano.reduce((a, c) => a + c.pct, 0) / comDano.length).toFixed(1) : '–';
        const primeiro = ch.filter((c) => c.pos === 1).length;
        const porRar = {};
        rel.premios.forEach((p) => { porRar[p.rar || '?'] = (porRar[p.rar || '?'] || 0) + 1; });
        const rars = RARIDADES.filter((r) => porRar[r]).map((r) => `${porRar[r]} ${r.toLowerCase()}`).join(' · ') || 'nenhum ainda';
        const linhas = ch.slice(-10).reverse().map((c) =>
            `<tr><td>${hora(c.hora)}</td><td>${esc(c.nome)}</td><td style="text-align:right">${c.pct ? c.pct.toFixed(1) + '%' : '–'}</td>` +
            `<td style="text-align:center">${c.pos ? c.pos + 'º' : '–'}</td><td>${c.premio ? esc(c.premio) : '<span style="opacity:.5">–</span>'}</td></tr>`).join('');
        const vendas = (rel.vendas.lista || []).slice(-8).reverse().map((v) =>
            `<tr><td>${hora(v.hora)}</td><td>${esc(v.nome)}</td><td>${esc((RAR_NOME[v.rar] || v.rar) + ' ' + v.cat)}</td><td style="text-align:right">${num(v.preco)}</td></tr>`).join('');
        elRel.innerHTML =
            `<div class="lin"><span>Sessão</span><span>desde ${hora(rel.inicio)} (${dur} min)</span></div>` +
            `<div class="lin"><span>Chefes</span><span>${ch.length} · dano médio ${media}% · ${primeiro}x em 1º</span></div>` +
            `<div class="lin"><span>Prêmios</span><span>${rel.premios.length} (${rars})</span></div>` +
            `<div class="lin"><span>Poções usadas</span><span>${num(rel.pocoes.vida)} / ${num(rel.pocoes.mana)} / ${num(rel.pocoes.resistencia)}</span></div>` +
            `<div class="lin"><span>Compras no Magnus</span><span>${rel.lotes} lote(s) · ${num(rel.ouro)} ouro</span></div>` +
            `<div class="lin"><span>Vendas</span><span>${rel.vendas.leilao} no Valtor · ${rel.vendas.ferreiro} no Ferreiro</span></div>` +
            (linhas ? `<div class="sec">Últimos chefes</div><table>${linhas}</table>` : '') +
            (vendas ? `<div class="sec">Últimos anúncios</div><table>${vendas}</table>` : '') +
            `<div style="margin-top:8px"><button class="bt sec" id="arcbot-zerar">Zerar relatório</button></div>`;
        elRel.querySelector('#arcbot-zerar').onclick = () => { if (confirm('Zerar o relatório da sessão?')) { rel = relNovo(); salvarRel(); desenharRelatorio(); } };
    }
    setInterval(() => { if (elRel.parentElement && elRel.classList.contains('on')) desenharRelatorio(); salvarRel(); }, 5000);

    function lerBanca() {
        const m = txtV(document.querySelector('.up-panel.rmk-on') || null).match(/Minha Banca \((\d+)\/(\d+)\)/);
        if (m) bancaVista = `${m[1]}/${m[2]}`;
        return bancaVista;
    }
    let bancaVista = '–';
    function atualizarPainel() {
        elLiga.textContent = cfg.ligado ? 'LIGADO' : 'DESLIGADO';
        elLiga.className = 'mestre ' + (cfg.ligado ? 'on' : 'off');
        $('c-ent').textContent = num(rel.chefes.length);
        $('c-pre').textContent = num(rel.premios.length);
        $('c-anu').textContent = num(rel.vendas.leilao);
        $('c-fer').textContent = num(rel.vendas.ferreiro);
        $('l-cac').textContent = !cfg.cacada ? 'desligada' : (cac.ativa ? `${cac.dif || 'ligada'} · onda ${cac.onda}` : 'conferindo') + ` · alvo: ${cfg.cacadaDif ? DIFS_CAC[cfg.cacadaDif - 1] : 'mais alta'}`;
        $('l-pot').textContent = POCOES.map((p) => { const q = qtdNaBarra(p.botao); return isNaN(q) ? '–' : q; }).join(' / ');
        const mb = document.querySelector('.rtp-mochila');
        $('l-moc').textContent = mb ? ((mb.title || '').match(/\d+% cheia[^—]*—\s*\d+ de \d+/) || [txtV(mb)])[0] : '–';
        $('l-banca').textContent = lerBanca();
        if (captchaDesde) status('CAPTCHA na tela: aguardando você');
        else if (!cfg.ligado) status('parado (F8 ou o botão liga)');
    }
    function alternar() {
        cfg.ligado = !cfg.ligado;
        salvar();
        atualizarPainel();
        if (cfg.ligado) status('ligado');
        evento(cfg.ligado ? 'bot ligado' : 'bot desligado');
    }
    elLiga.addEventListener('click', alternar);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'F8' && e.isTrusted) { e.preventDefault(); alternar(); }
    }, true);
    desenharFuncoes(); desenharExc(); desenharLog();
    setInterval(atualizarPainel, 2000);
    atualizarPainel();
})();

(function () {
    'use strict';
    const VERSAO = '0.3.1';
    const RUN_KEY = 'arcAuditoriaCaptchaRun';
    const BACKUP_KEY = 'arcAuditoriaCaptchaBackup';
    const CFG_KEY = 'arcBotCfg';
    const IGNORADOS_KEY = 'arcBotChefesIgnorados';
    const LIMITE_TENTATIVAS_CAPTCHA = 3;
    const ESTADOS_ATIVOS = ['rodando', 'captcha_detectado', 'ocr_em_andamento', 'resposta_enviada', 'aguardando_resultado', 'aguardando_novo_captcha', 'cancelando_chefe'];
    const FALHAS_CAPTCHA = ['imagem_indisponivel', 'token_local_ausente', 'desafio_repetido', 'erro_no_servico_ocr',
        'ocr_absteve', 'desafio_mudou', 'erro_ao_enviar_resposta', 'servico_ocr_indisponivel', 'timeout_ocr',
        'resposta_sem_entrada_observada', 'fechado_sem_entrada_observada', 'imagem_renovada_apos_resposta'];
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
            if (input.closest && input.closest('#arcbot, #arcchat')) continue;   // campos do próprio painel nunca são o CAPTCHA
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
        for (let jan = challenge.container, n = 0; jan && jan !== doc.body && n < 3; jan = jan.parentElement, n++) {
            const fechar = Array.from(jan.querySelectorAll('button, [role="button"]')).find((b) =>
                visivel(b, doc) && !b.disabled && [texto(b), b.getAttribute('aria-label'), b.getAttribute('title')].some((s) =>
                    /^(?:(?:cancelar|cancel|fechar|close)(?:\s+(?:captcha|desafio|challenge|janela))?|[×✕✖x])$/i.test(normalizar(s || '').trim())));
            if (fechar) { fechar.click(); return true; }
        }
        return false;
    }
    function renovarCaptcha(challenge, doc) {
        for (let jan = challenge.container, n = 0; jan && jan !== doc.body && n < 3; jan = jan.parentElement, n++) {
            const renovar = Array.from(jan.querySelectorAll('button, [role="button"]')).find((b) =>
                visivel(b, doc) && !b.disabled && [texto(b), b.getAttribute('aria-label'), b.getAttribute('title')].some((s) =>
                    /^(?:(?:atualizar|recarregar|renovar|trocar|refresh|reload)(?:\s+(?:imagem|captcha|desafio|image|challenge))?|nova imagem|novo captcha|novo desafio|new image|new captcha|new challenge)$/i.test(normalizar(s || '').trim())));
            if (renovar) { renovar.click(); return true; }
        }
        return false;
    }
    function compilarRelatorio(ensaio, agora = Date.now()) {
        const eventos = ensaio.eventos || [];
        const falhas = eventos.filter((e) => e.tipo === 'falha_captcha');
        const falhasPorMotivo = {};
        for (const e of falhas) falhasPorMotivo[e.motivo] = (falhasPorMotivo[e.motivo] || 0) + 1;
        return {
            ...ensaio,
            imagens: (ensaio.imagens || []).map((i) => ({ sha256: i.sha256 })),
            resumo: {
                geradoEm: new Date(agora).toISOString(), estadoFinal: ensaio.estado,
                duracaoMs: Math.max(0, agora - (Date.parse(ensaio.inicio) || agora)),
                entradas: ensaio.entradas || 0, entradasLiberadas: ensaio.entradasLiberadas || 0,
                chefesDesistidos: ensaio.desistencias || 0,
                leiturasOcr: eventos.filter((e) => e.tipo === 'ocr_solicitado').length,
                respostasEnviadas: eventos.filter((e) => e.tipo === 'ocr_candidato_enviado').length,
                falhas: falhas.length, falhasPorMotivo,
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
        if (['captcha_detectado', 'ocr_em_andamento', 'resposta_enviada', 'aguardando_resultado', 'aguardando_novo_captcha'].includes(run.estado) && !observacao.captcha && observacao.arena) return 'entrada_observada';
        if (run.estado === 'resposta_enviada' && observacao.agora - run.transicaoEm >= 8000) return 'resposta_sem_entrada_observada';
        if (observacao.captcha) return run.estado === 'rodando' ? 'captcha_detectado' : null;
        if (run.estado === 'captcha_detectado') return 'aguardando_resultado';
        if (run.estado === 'aguardando_resultado' && observacao.agora - run.transicaoEm >= 8000) return 'fechado_sem_entrada_observada';
        return null;
    }
    // As mesmas funções usadas pelo observador ficam disponíveis aos testes locais.
    if (typeof module === 'object' && module.exports) {
        module.exports = { normalizar, detectarCaptcha, identificarChefe, fecharCaptcha, renovarCaptcha, compilarRelatorio, descartarPixels, configuracaoTeste, decidir, imagemDoDesafio, aguardarImagem, atrasoRespostaCaptcha, LIMITE_TENTATIVAS_CAPTCHA };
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
        if (ESTADOS_ATIVOS.includes(run.estado)) {
            definirPausa(!ligado, false);
        } else if (ligado) {
            run.restaurado = true;
            localStorage.removeItem(IGNORADOS_KEY);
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
    function falharSolver(estado, dados = {}) {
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
        registrar(estado, { ...dados, botDesligadoConfirmado: pararBot() });
        salvarRelatorioFinal();
    }
    function tentarCaptcha(challenge) {
        descartarPixels(run);
        run.tentativasChefe = (run.tentativasChefe || 0) + 1;
        run.estado = 'captcha_detectado'; run.transicaoEm = Date.now();
        run.hashDesafioAtual = null;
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
        pararBot();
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
            const arena = /(?:^|\s)(?:boss|chefe)\s*[·—]/i.test(texto(document.querySelector('.rmp-mini')));
            if (arena) {
                run.entradasLiberadas = (run.entradasLiberadas || 0) + 1;
                registrar('entrada_observada_apos_cancelamento');
            } else {
                run.desistencias = (run.desistencias || 0) + 1;
                registrar('captcha_cancelado', { chefe: cancelamento.chefe, motivo: cancelamento.motivo });
            }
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
            if (b && !b.classList.contains('on')) b.click();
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
                    const leitura = JSON.parse(resposta.responseText);
                    if (resposta.status !== 200) { falharSolver('erro_no_servico_ocr'); return; }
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
                    // O jogo observado verifica automaticamente ao receber os dígitos.
                    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
                    run.imagensRespondidas = run.imagensRespondidas || [];
                    run.imagensRespondidas.push(imagem.sha256);
                    persistir();
                    set.call(atual.input, leitura.candidate);
                    atual.input.dispatchEvent(new Event('input', { bubbles: true }));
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
        if (/(?:^|\s)(boss|chefe)\s*[·—]/i.test(texto(document.querySelector('.rmp-mini')))) {
            mostrar('Inicie a demonstração fora da arena de chefe.'); return;
        }
        if (detectarCaptcha(document)) { mostrar('Já existe um CAPTCHA aberto. Exporte ou encerre esse caso primeiro.'); return; }
        if (!localStorage.getItem(BACKUP_KEY)) localStorage.setItem(BACKUP_KEY, JSON.stringify(ler(CFG_KEY) || {}));
        const anterior = ler(CFG_KEY) || {};
        const backup = ler(BACKUP_KEY) || {};
        const cfg = configuracaoTeste({ ...anterior, ntfy: anterior.ntfy || backup.ntfy || '' });
        localStorage.removeItem(IGNORADOS_KEY);
        run = {
            esquema: 'arc-captcha-audit/1', id: crypto.randomUUID(), estado: 'rodando',
            inicio: new Date().toISOString(), expiraEm: null, transicaoEm: Date.now(),
            entradas: 0, limiteEntradas: null, eventos: [],
            entradasLiberadas: 0, imagens: [], imagensTentadas: [], imagensRespondidas: [], tentativasChefe: 0,
            modo: automatico ? 'automatico' : 'manual',
            metodo: automatico ? 'Bot de Chefes + OCR local ddddocr, candidata sanitizada válida e não ambígua' : 'Bot de Chefes + resposta fornecida pelo operador',
            pausado: false,
            configuracao: { compras: false, vendas: false, cacada: true, ovos: true, notificacoesExternas: !!cfg.ntfy },
        };
        registrar('inicio', { caminho: location.pathname, execucaoContinua: true });
        localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
        location.reload();
    }
    function encerrar() {
        if (!run) { mostrar('Nenhuma demonstração iniciada.'); return; }
        const confirmado = pararBot();
        run.estado = 'encerrado_pelo_operador';
        localStorage.removeItem(IGNORADOS_KEY);
        registrar('encerramento', { botDesligadoConfirmado: confirmado });
        salvarRelatorioFinal();
        mostrar('Demonstração encerrada. Relatório final gerado.');
    }
    function restaurar() {
        const antiga = ler(BACKUP_KEY);
        if (!antiga) { mostrar('Não há configuração anterior salva.'); return; }
        pararBot();
        localStorage.setItem(CFG_KEY, JSON.stringify({ ...antiga, ligado: false }));
        localStorage.removeItem(BACKUP_KEY);
        localStorage.removeItem(IGNORADOS_KEY);
        if (run) { run.estado = 'encerrado_pelo_operador'; run.restaurado = true; registrar('configuracao_restaurada'); salvarRelatorioFinal(); }
        location.reload();
    }
    let ocupado = false;
    function observar() {
        if (!run || ocupado) return;
        ocupado = true;
        try {
            // Se o bot inicializar depois do observador, o estado terminal ainda
            // deve impedir que uma configuração antiga continue rodando.
            const ativo = ESTADOS_ATIVOS.includes(run.estado);
            if (!ativo) {
                const b = document.getElementById('arcbot-liga');
                if (!run.restaurado && b && b.classList.contains('on')) pararBot();
                if (['encerrado_pelo_operador', 'limite_de_tempo', 'limite_de_entradas', 'entrada_observada', 'erro_no_observador'].includes(run.estado)) salvarRelatorioFinal();
                mostrar(ultimoErro || (run.restaurado ? 'Bot sob controle manual. Ensaio encerrado.' : run.estado + ' | ensaio encerrado; exporte a evidência'));
                return;
            }
            if (run.pausado) {
                pararBot();
                mostrar('Pausado pelo operador. Use Retomar ou o botão do Bot de Chefes.');
                return;
            }
            if (run.estado === 'cancelando_chefe') {
                processarDesistencia();
                mostrar(run.estado + ' | reentradas após falhas: ' + (run.desistencias || 0));
                return;
            }
            const challenge = detectarCaptcha(document);
            const mapa = texto(document.querySelector('.rmp-mini'));
            const arena = /(?:^|\s)(?:boss|chefe)\s*[·—]/i.test(mapa);
            if (run.estado === 'resposta_enviada' && challenge && imagemMudou(challenge)) {
                falharSolver('imagem_renovada_apos_resposta');
            }
            if (run.estado === 'aguardando_novo_captcha') {
                processarRepeticao(challenge, arena);
                if (!arena) {
                    mostrar('CAPTCHA: tentativa ' + (run.tentativasChefe || 1) + '/' + LIMITE_TENTATIVAS_CAPTCHA + ' | aguardando nova leitura');
                    return;
                }
            }
            const proximo = decidir(run, { captcha: !!challenge, arena, agora: Date.now() });
            if (proximo) {
                if (FALHAS_CAPTCHA.includes(proximo)) { falharSolver(proximo); return; }
                run.estado = proximo;
                run.transicaoEm = Date.now();
                registrar(proximo, { mapa, botDesligadoConfirmado: pararBot() });
                if (proximo === 'captcha_detectado') {
                    tentarCaptcha(challenge);
                }
                if (proximo === 'entrada_observada') {
                    run.entradasLiberadas = (run.entradasLiberadas || 0) + 1;
                    descartarPixels(run);
                    if (run.modo === 'automatico') {
                        run.estado = 'rodando';
                        registrar('retomada_do_bot');
                        const b = document.getElementById('arcbot-liga');
                        if (b && !b.classList.contains('on')) b.click();
                    }
                    persistir();
                }
            }
            // Impede que o bot continue fazendo cliques enquanto o operador examina o desafio.
            if (challenge && ['captcha_detectado', 'ocr_em_andamento', 'resposta_enviada', 'aguardando_resultado', 'aguardando_novo_captcha'].includes(run.estado)) {
                const b = document.getElementById('arcbot-liga');
                if (b && b.classList.contains('on')) pararBot();
            }
            mostrar(ultimoErro || run.estado + ' | entradas: ' + run.entradas + ' | CAPTCHA: ' + (run.tentativasChefe || 0) + '/' + LIMITE_TENTATIVAS_CAPTCHA + ' | liberadas: ' + (run.entradasLiberadas || 0) + ' | reentradas: ' + (run.desistencias || 0));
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
            if (e.isTrusted && e.target.closest('#arcbot-liga')) setTimeout(sincronizarControleManual, 0);
        }, true);
        document.addEventListener('keydown', (e) => {
            if (e.isTrusted && e.key === 'F8') setTimeout(sincronizarControleManual, 0);
        }, true);
        document.addEventListener('click', (e) => {
            if (!run || run.estado !== 'rodando') return;
            const b = e.target.closest('button');
            if (!b || !/^(enter|entrar)$/i.test(texto(b)) || !b.closest('#wbList, #wbRows, .wb-abox')) return;
            run.entradas++;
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
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar, { once: true });
    else montar();
})();

(function () {
    'use strict';
    if (window.top !== window.self) return;
    const VERSAO = '1.1.0';

    // ===================== CONFIGURAÇÃO =====================
    const PADRAO = {
        ligado: true,
        ntfy: '',                    // tópico (o mesmo do bot, ex.: arc-cayetano-xxxx)
        palavras: [],                // palavras ou frases
        canais: { geral: true, cla: true, grupo: true },
        palavraInteira: true,        // "pt" não pega "ptbr"
        meuNick: true,               // também avisa quando alguém escreve o seu nick
        ignorarMeus: true,           // não avisa as suas próprias mensagens
        espera: 60,                  // segundos sem repetir aviso da mesma palavra pelo mesmo jogador
        destacar: true,
        conversa: true,              // v1.1: manda junto as outras linhas seguidas da mesma pessoa              // pinta a mensagem no chat do jogo
        som: false,                  // bipe no navegador
        ignorados: [],               // jogadores que nunca geram aviso
        min: false,
        pos: null,
    };
    let cfg;
    try { cfg = Object.assign({}, PADRAO, JSON.parse(GM_getValue('cfg', '{}'))); } catch (e) { cfg = Object.assign({}, PADRAO); }
    cfg.canais = Object.assign({}, PADRAO.canais, cfg.canais || {});
    const salvar = () => GM_setValue('cfg', JSON.stringify(cfg));
    let historico = [];
    try { historico = JSON.parse(GM_getValue('hist', '[]')); } catch (e) {}
    let contagem = +GM_getValue('contagem', 0) || 0;

    const CANAIS = [
        { id: 'geral', nome: 'Geral', sel: '#hudChatMsgs' },
        { id: 'cla', nome: 'Clã', sel: '#hudClaMsgs' },
        { id: 'grupo', nome: 'Grupo', sel: '#hudGrupoMsgs' },
    ];

    // ===================== TEXTO =====================
    const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
    const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const txt = (e) => (e ? (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim() : '');
    function meuNick() {
        const m = document.querySelector('.fc-msg.mine .fc-nick');
        if (m) return txt(m).replace(/:$/, '');
        return txt(document.querySelector('.rpv-nome, .hud-nome, #pNome')) || '';
    }
    function bate(texto, palavra) {
        const t = norm(texto), p = norm(palavra);
        if (!p) return false;
        if (!cfg.palavraInteira) return t.includes(p);
        return new RegExp('(^|[^a-z0-9])' + esc(p) + '($|[^a-z0-9])').test(t);
    }

    // ===================== AVISO =====================
    function ntfy(titulo, msg, tags, prio) {
        if (!cfg.ntfy) return Promise.resolve(false);
        return new Promise((ok) => {
            GM_xmlhttpRequest({
                method: 'POST', url: 'https://ntfy.sh/',
                headers: { 'Content-Type': 'application/json' },
                data: JSON.stringify({ topic: cfg.ntfy, title: titulo, message: msg, tags: tags || ['speech_balloon'], priority: prio || 4 }),
                onload: (r) => ok(r.status >= 200 && r.status < 300),
                onerror: () => ok(false), ontimeout: () => ok(false), timeout: 10000,
            });
        });
    }
    function bipe() {
        try {
            const a = new (window.AudioContext || window.webkitAudioContext)();
            const o = a.createOscillator(), g = a.createGain();
            o.frequency.value = 880; g.gain.value = 0.08; o.connect(g); g.connect(a.destination);
            o.start(); setTimeout(() => { o.stop(); a.close(); }, 180);
        } catch (e) {}
    }

    // ===================== LEITURA DO CHAT =====================
    const visto = new WeakSet();
    const ultimo = new Map();              // palavra|nick -> hora do último aviso
    const observados = new Map();          // canal -> elemento observado
    // v1.1: últimas linhas de cada canal, pra mandar a conversa inteira da pessoa (antes e logo depois)
    const recentes = { geral: [], cla: [], grupo: [] };
    const ANTES_MS = 90000, DEPOIS_MS = 6000, MAX_LINHAS = 8;
    function guardar(canal, nick, texto) {
        const L = recentes[canal.id]; L.push({ n: norm(nick), t: texto, h: Date.now() });
        if (L.length > 120) L.splice(0, L.length - 120);
    }
    function conversa(canal, nick, desde, ate) {
        return recentes[canal.id].filter((x) => x.n === norm(nick) && x.h >= desde && x.h <= ate).slice(-MAX_LINHAS).map((x) => x.t);
    }

    function processar(el, canal, inicial) {
        if (visto.has(el)) return;
        visto.add(el);
        if (inicial || !cfg.ligado) return;
        if (!el.classList || !el.classList.contains('fc-msg') || el.classList.contains('sys')) return;
        if (cfg.ignorarMeus && el.classList.contains('mine')) return;
        const nick = txt(el.querySelector('.fc-nick')).replace(/:$/, '');
        const texto = txt(el.querySelector('.fc-txt'));
        if (!nick || !texto) return;
        guardar(canal, nick, texto);
        if (cfg.ignorados.some((n) => norm(n) === norm(nick))) return;

        const achou = cfg.palavras.filter((p) => bate(texto, p));
        const eu = meuNick();
        if (cfg.meuNick && eu && norm(nick) !== norm(eu) && bate(texto, eu)) achou.push('@' + eu);
        if (!achou.length) return;

        const agora = Date.now();
        const novas = achou.filter((p) => agora - (ultimo.get(norm(p) + '|' + norm(nick)) || 0) > cfg.espera * 1000);
        if (cfg.destacar) { el.style.outline = '1px solid #f5c542'; el.style.background = 'rgba(245,197,66,.14)'; }
        if (!novas.length) return;
        novas.forEach((p) => ultimo.set(norm(p) + '|' + norm(nick), agora));

        const hora = new Date().toTimeString().slice(0, 5);
        const item = { h: hora, c: canal.nome, n: nick, t: texto.slice(0, 300), p: novas.join(', ') };
        historico.unshift(item);
        historico = historico.slice(0, 40);
        contagem++;
        if (cfg.som) bipe();
        const enviar = () => {
            // v1.1: as linhas seguidas da mesma pessoa (até 90 s antes e 6 s depois), em ordem
            const linhas = cfg.conversa ? conversa(canal, nick, agora - ANTES_MS, Date.now()) : [texto];
            if (!linhas.length) linhas.push(texto);
            item.t = linhas.join(' / ').slice(0, 600);
            GM_setValue('hist', JSON.stringify(historico));
            GM_setValue('contagem', contagem);
            const corpo = linhas.map((l) => (l === texto ? '» ' : '  ') + l).join('\n');
            ntfy('ARC · ' + nick + ' (' + canal.nome + ') · ' + novas.join(', '), corpo, ['speech_balloon'], 4);
            desenhar();
        };
        desenhar();
        if (cfg.conversa) setTimeout(enviar, DEPOIS_MS); else enviar();
    }

    function ligarCanais() {
        for (const c of CANAIS) {
            const box = document.querySelector(c.sel);
            if (!box || observados.get(c.id) === box) continue;
            const velho = observados.get(c.id + ':obs');
            if (velho) velho.disconnect();
            for (const m of box.querySelectorAll('.fc-msg')) processar(m, c, true);   // o que já estava lá não avisa
            const obs = new MutationObserver((muts) => {
                if (!cfg.canais[c.id]) { for (const mu of muts) mu.addedNodes.forEach((n) => n.nodeType === 1 && visto.add(n)); return; }
                for (const mu of muts) for (const n of mu.addedNodes) {
                    if (n.nodeType !== 1) continue;
                    if (n.classList.contains('fc-msg')) processar(n, c, false);
                    else n.querySelectorAll && n.querySelectorAll('.fc-msg').forEach((m) => processar(m, c, false));
                }
            });
            obs.observe(box, { childList: true, subtree: true });
            observados.set(c.id, box);
            observados.set(c.id + ':obs', obs);
        }
    }

    // ===================== PAINEL =====================
    const css = document.createElement('style');
    css.textContent = `
#arcchat{position:fixed;z-index:99998;width:290px;font:12px/1.35 system-ui,Segoe UI,Roboto,sans-serif;color:#e8e6df;background:#17181c;border:1px solid #33353d;border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,.45);user-select:none}
#arcchat *{box-sizing:border-box}
#arcchat .hd{display:flex;align-items:center;gap:8px;padding:8px 10px;cursor:move;border-bottom:1px solid #2a2c33}
#arcchat .tt{font-weight:600;flex:1}#arcchat .tt small{color:#8a8c94;font-weight:400;margin-left:4px}
#arcchat .dot{width:8px;height:8px;border-radius:50%;background:#555}#arcchat.on .dot{background:#3ecf6e;box-shadow:0 0 6px #3ecf6e}
#arcchat .ib{background:none;border:0;color:#9a9ca4;cursor:pointer;font-size:14px;padding:0 2px}#arcchat .ib:hover{color:#fff}
#arcchat .bd{padding:10px;display:flex;flex-direction:column;gap:9px;max-height:70vh;overflow:auto}
#arcchat.min .bd{display:none}
#arcchat .sec{font-size:10.5px;text-transform:uppercase;letter-spacing:.06em;color:#8a8c94;margin-bottom:-3px}
#arcchat input[type=text]{width:100%;background:#0f1013;border:1px solid #33353d;border-radius:6px;color:#e8e6df;padding:6px 8px;font:inherit;user-select:text}
#arcchat input[type=text]:focus{outline:none;border-color:#f5c542}
#arcchat .row{display:flex;gap:6px;align-items:center}
#arcchat .chips{display:flex;flex-wrap:wrap;gap:5px}
#arcchat .chip{display:inline-flex;align-items:center;gap:4px;background:#2a2410;border:1px solid #5a4a14;color:#f5d77a;border-radius:999px;padding:2px 4px 2px 9px}
#arcchat .chip.cz{background:#22242a;border-color:#3a3c44;color:#c9cad0}
#arcchat .chip b{font-weight:500}#arcchat .chip button{background:none;border:0;color:inherit;opacity:.6;cursor:pointer;font-size:12px;padding:0 3px}#arcchat .chip button:hover{opacity:1}
#arcchat .vazio{color:#6c6e76;font-style:italic}
#arcchat .bt{background:#f5c542;color:#1a1608;border:0;border-radius:6px;padding:6px 10px;font:600 12px system-ui;cursor:pointer;white-space:nowrap}
#arcchat .bt.sec{background:#2a2c33;color:#e8e6df}#arcchat .bt:hover{filter:brightness(1.1)}
#arcchat .tg{display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer}
#arcchat .tg span small{display:block;color:#7c7e86;font-size:10.5px}
#arcchat .sw{position:relative;width:30px;height:17px;flex:none;background:#3a3c44;border-radius:999px;transition:.15s}
#arcchat .sw:after{content:'';position:absolute;top:2px;left:2px;width:13px;height:13px;border-radius:50%;background:#bbb;transition:.15s}
#arcchat .sw.on{background:#3ecf6e}#arcchat .sw.on:after{left:15px;background:#fff}
#arcchat .seg{display:flex;border:1px solid #33353d;border-radius:6px;overflow:hidden}
#arcchat .seg button{flex:1;background:#0f1013;border:0;color:#9a9ca4;padding:5px 0;cursor:pointer;font:inherit}
#arcchat .seg button.on{background:#f5c542;color:#1a1608;font-weight:600}
#arcchat .hist{display:flex;flex-direction:column;gap:5px}
#arcchat .hi{background:#0f1013;border:1px solid #26282e;border-radius:6px;padding:5px 7px}
#arcchat .hi .m{color:#8a8c94;font-size:10.5px}#arcchat .hi .m b{color:#f5d77a;font-weight:500}
#arcchat .num{width:54px!important;text-align:center}
#arcchat .st{color:#8a8c94;font-size:11px}
#arcchat details summary{cursor:pointer;color:#c9cad0;list-style:none}#arcchat details summary::-webkit-details-marker{display:none}
#arcchat details summary:before{content:'▸ ';color:#8a8c94}#arcchat details[open] summary:before{content:'▾ '}
#arcchat details>div{display:flex;flex-direction:column;gap:9px;margin-top:9px}`;
    document.head.appendChild(css);

    const p = document.createElement('div');
    p.id = 'arcchat';
    p.innerHTML = `
<div class="hd"><span class="dot"></span><span class="tt">Alerta de Chat<small>v${VERSAO}</small></span>
<button class="ib" data-a="liga" title="Ligar/desligar">⏻</button><button class="ib" data-a="min" title="Minimizar">–</button></div>
<div class="bd">
  <div class="sec">Palavras-chave</div>
  <div class="row"><input type="text" id="acPal" placeholder="ex.: vendo arco, pt t2, krumdar"><button class="bt" data-a="add">+</button></div>
  <div class="chips" id="acChips"></div>
  <div class="sec">Canais</div>
  <div class="seg" id="acCan"></div>
  <div class="sec">Celular (ntfy)</div>
  <div class="row"><input type="text" id="acNtfy" placeholder="tópico, ex.: arc-cayetano-xxxx"><button class="bt sec" data-a="teste">Testar</button></div>
  <details><summary>Opções</summary><div>
    <label class="tg" data-t="meuNick"><span>Avisar quando falarem meu nick<small>pega o nick do seu personagem sozinho</small></span><i class="sw"></i></label>
    <label class="tg" data-t="palavraInteira"><span>Só palavra inteira<small>"pt" não dispara em "ptbr"</small></span><i class="sw"></i></label>
    <label class="tg" data-t="ignorarMeus"><span>Ignorar minhas mensagens</span><i class="sw"></i></label>
    <label class="tg" data-t="conversa"><span>Mandar a conversa inteira<small>junta as linhas seguidas da pessoa (espera 6 s)</small></span><i class="sw"></i></label>
    <label class="tg" data-t="destacar"><span>Destacar no chat do jogo</span><i class="sw"></i></label>
    <label class="tg" data-t="som"><span>Bipe no navegador</span><i class="sw"></i></label>
    <div class="row" style="justify-content:space-between"><span>Não repetir o mesmo jogador/palavra por</span><span class="row"><input type="text" class="num" id="acEsp"> s</span></div>
    <div class="sec">Jogadores ignorados</div>
    <div class="row"><input type="text" id="acIgn" placeholder="nick"><button class="bt sec" data-a="ign">+</button></div>
    <div class="chips" id="acIgnChips"></div>
  </div></details>
  <div class="row" style="justify-content:space-between"><span class="sec" style="margin:0">Últimos avisos</span><span class="st" id="acSt"></span></div>
  <div class="hist" id="acHist"></div>
</div>`;
    document.body.appendChild(p);
    const $ = (s) => p.querySelector(s);

    function chips(box, lista, cz, onDel) {
        box.innerHTML = '';
        if (!lista.length) { box.innerHTML = '<span class="vazio">' + (cz ? 'ninguém' : 'nenhuma palavra ainda') + '</span>'; return; }
        lista.forEach((w, i) => {
            const c = document.createElement('span');
            c.className = 'chip' + (cz ? ' cz' : '');
            c.innerHTML = '<b></b><button title="remover">✕</button>';
            c.querySelector('b').textContent = w;
            c.querySelector('button').onclick = () => onDel(i);
            box.appendChild(c);
        });
    }
    function desenhar() {
        p.classList.toggle('on', !!cfg.ligado);
        p.classList.toggle('min', !!cfg.min);
        chips($('#acChips'), cfg.palavras, false, (i) => { cfg.palavras.splice(i, 1); salvar(); desenhar(); });
        chips($('#acIgnChips'), cfg.ignorados, true, (i) => { cfg.ignorados.splice(i, 1); salvar(); desenhar(); });
        const seg = $('#acCan'); seg.innerHTML = '';
        for (const c of CANAIS) {
            const b = document.createElement('button');
            b.textContent = c.nome; b.className = cfg.canais[c.id] ? 'on' : '';
            b.onclick = () => { cfg.canais[c.id] = !cfg.canais[c.id]; salvar(); desenhar(); };
            seg.appendChild(b);
        }
        p.querySelectorAll('.tg').forEach((l) => l.querySelector('.sw').classList.toggle('on', !!cfg[l.dataset.t]));
        if (document.activeElement !== $('#acNtfy')) $('#acNtfy').value = cfg.ntfy;
        if (document.activeElement !== $('#acEsp')) $('#acEsp').value = cfg.espera;
        $('#acSt').textContent = (cfg.ligado ? (cfg.ntfy ? 'ligado' : 'sem tópico!') : 'desligado') + ' · ' + contagem + ' avisos';
        const h = $('#acHist');
        h.innerHTML = historico.length ? '' : '<span class="vazio">nada ainda</span>';
        for (const it of historico.slice(0, 8)) {
            const d = document.createElement('div'); d.className = 'hi';
            d.innerHTML = '<div class="m"></div><div class="t"></div>';
            d.querySelector('.m').innerHTML = it.h + ' · ' + it.c + ' · <b></b> · ';
            d.querySelector('.m b').textContent = it.n;
            d.querySelector('.m').appendChild(document.createTextNode('“' + it.p + '”'));
            d.querySelector('.t').textContent = it.t;
            h.appendChild(d);
        }
    }

    function addPalavra() {
        const v = $('#acPal').value.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean);
        for (const w of v) if (!cfg.palavras.some((x) => norm(x) === norm(w))) cfg.palavras.push(w);
        $('#acPal').value = ''; salvar(); desenhar();
    }
    function addIgn() {
        const w = $('#acIgn').value.trim();
        if (w && !cfg.ignorados.some((x) => norm(x) === norm(w))) cfg.ignorados.push(w);
        $('#acIgn').value = ''; salvar(); desenhar();
    }
    p.addEventListener('click', async (e) => {
        const a = e.target.closest('[data-a]'); const tg = e.target.closest('.tg');
        if (tg) { e.preventDefault(); cfg[tg.dataset.t] = !cfg[tg.dataset.t]; salvar(); desenhar(); return; }
        if (!a) return;
        const k = a.dataset.a;
        if (k === 'liga') cfg.ligado = !cfg.ligado;
        if (k === 'min') cfg.min = !cfg.min;
        if (k === 'add') addPalavra();
        if (k === 'ign') addIgn();
        if (k === 'teste') {
            if (!cfg.ntfy) { $('#acSt').textContent = 'defina o tópico primeiro'; return; }
            $('#acSt').textContent = 'enviando…';
            const ok = await ntfy('ARC · teste do Alerta de Chat', 'Se chegou, está tudo certo. Palavras: ' + (cfg.palavras.join(', ') || 'nenhuma'), ['white_check_mark'], 3);
            $('#acSt').textContent = ok ? 'teste enviado ✓' : 'falhou — confira o tópico';
            return;
        }
        salvar(); desenhar();
    });
    // teclas digitadas no painel não vão pro jogo (senão o herói anda/usa skill)
    p.addEventListener('keydown', (e) => {
        e.stopPropagation();
        if (e.key !== 'Enter') return;
        if (e.target.id === 'acPal') addPalavra();
        if (e.target.id === 'acIgn') addIgn();
    });
    ['keyup', 'keypress'].forEach((ev) => p.addEventListener(ev, (e) => e.stopPropagation()));
    $('#acNtfy').addEventListener('change', (e) => { cfg.ntfy = e.target.value.trim().replace(/^https?:\/\/ntfy\.sh\//i, ''); salvar(); desenhar(); });
    $('#acEsp').addEventListener('change', (e) => { cfg.espera = Math.max(0, Math.min(3600, parseInt(e.target.value, 10) || 0)); salvar(); desenhar(); });

    // arrastar pelo cabeçalho
    (function () {
        const hd = $('.hd'); let ox = 0, oy = 0, arr = false;
        const pos = (x, y) => {
            x = Math.max(0, Math.min(innerWidth - 60, x)); y = Math.max(0, Math.min(innerHeight - 30, y));
            p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.right = 'auto';
        };
        if (cfg.pos) pos(cfg.pos[0], cfg.pos[1]); else { p.style.right = '12px'; p.style.top = '120px'; }
        hd.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; arr = true; const r = p.getBoundingClientRect(); ox = e.clientX - r.left; oy = e.clientY - r.top; hd.setPointerCapture(e.pointerId); });
        hd.addEventListener('pointermove', (e) => { if (arr) pos(e.clientX - ox, e.clientY - oy); });
        hd.addEventListener('pointerup', () => { if (!arr) return; arr = false; const r = p.getBoundingClientRect(); cfg.pos = [r.left, r.top]; salvar(); });
    })();

    desenhar();
    ligarCanais();
    setInterval(ligarCanais, 2000);   // o jogo pode recriar a caixa do chat (troca de mapa, reconexão)
})();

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
        api.monitorarAtividade(document);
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
    const VERSAO = '1.4.1';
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
            'chefes': String((rel.chefes || []).length),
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
        'Consultas: /status · /relatorio · /chat\nAções: /desligar · /ligar · /f5 (recarrega a página)\n' +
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
    function entenderComando(texto) {
        const t = semAcento(texto).replace(/[!.,;:]+/g, ' ').replace(/\s+/g, ' ').trim();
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
            b.click();
            return { titulo: 'ARC · ' + (cmd === 'ligar' ? 'liguei o bot' : 'desliguei o bot'), corpo: cmd === 'ligar' ? 'Bot ligado pelo celular. Peça o status daqui a 1–2 min para ver se ele voltou a trabalhar.' : 'Bot desligado pelo celular. O personagem fica parado até você ligar de novo.' };
        }
        if (cmd === 'f5') return { titulo: 'ARC · recarregando', corpo: 'Recarregando a página (F5). Aviso aqui quando voltar, em cerca de 1 min.', recarregar: true };
        return { titulo: 'ARC · comandos', corpo: (cmd === 'ajuda' ? '' : 'Não entendi "' + String(texto).slice(0, 40) + '".\n') + AJUDA };
    }

    // Botões na notificação: um toque publica o comando no tópico -cmd (o ntfy faz o POST pelo celular).
    function botoes(cmdTopico, alerta = false, grupo = '') {
        if (grupo === 'consultas') alerta = false;
        const lista = grupo === 'controle' ? [['Ligar', '/ligar'], ['Desligar', '/desligar'], ['F5', '/f5']]
            : alerta === 'desligado' ? [['Status', '/status'], ['Ligar', '/ligar'], ['F5', '/f5']]
            : alerta ? [['Status', '/status'], ['F5', '/f5'], ['Desligar', '/desligar']]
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
        let desde = +gmLer('cmdDesde', 0) || 0;
        if (!desde) { desde = Math.floor(Date.now() / 1000); gmGravar('cmdDesde', desde); return; }   // 1ª vez: não responde comando antigo
        GM_xmlhttpRequest({
            method: 'GET', timeout: 15000,
            url: 'https://ntfy.sh/' + encodeURIComponent(cmdTopico) + '/json?poll=1&since=' + desde,
            onload: (r) => {
                if (r.status !== 200) return;
                let vistos = [];
                try { vistos = JSON.parse(gmLer('cmdVistos', '[]')); } catch (e) {}
                let maior = desde, recarregar = false;
                for (const linha of String(r.responseText || '').split('\n')) {
                    let m; try { m = JSON.parse(linha); } catch (e) { continue; }
                    if (!m || m.event !== 'message' || !m.id || vistos.includes(m.id)) continue;
                    vistos.push(m.id);
                    if (m.time > maior) maior = m.time;
                    // Comando velho (mais de 10 min, ex.: o PC estava dormindo) não executa ação.
                    const velho = m.time && Date.now() / 1000 - m.time > 600;
                    const comando = entenderComando(m.message || '');
                    const acao = ['desligar', 'ligar', 'f5'].includes(comando);
                    const resp = velho && acao
                        ? { titulo: 'ARC · ordem ignorada', corpo: 'Ignorei "' + String(m.message).slice(0, 40) + '": chegou há mais de 10 min. Mande de novo.' }
                        : responderComando(m.message || '', doc, storage);
                    publicar(destino, resp.titulo, resp.corpo, cmdTopico, resp.alerta || false, comando === 'status' ? 'consultas' : '');
                    if (comando === 'status') {
                        publicar(destino, 'ARC · controle remoto', 'Ligar, desligar ou recarregar a página.', cmdTopico, false, 'controle');
                    }
                    if (resp.recarregar) recarregar = true;
                }
                // grava antes de recarregar, senão o mesmo /f5 seria lido de novo depois do F5
                gmGravar('cmdVistos', JSON.stringify(vistos.slice(-50)));
                gmGravar('cmdDesde', maior);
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
            '<label class="tg" id="arc-cmd-tg"><span>Responder comandos<small>status, resumo, chat, desligar, ligar e F5 — escreva ou use os botões</small></span><i class="sw"></i></label>' +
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

    return { VERSAO, integrarPainel, integrarChat, integrarComandos, iniciarComandos, responderComando, entenderComando, botoes, avaliarSaude, monitorarAtividade, montarStatus, montarRelatorio, verificarOCR, atualizarSaude, iniciarAutomaticoSeNecessario, monitorarOCR };
});
