// ==UserScript==
// @name         ARC - Bot de Chefes
// @namespace    arc-bot-chefes
// @version      2.17.0
// @description  Entra nos chefes favoritos (prioridade total), usa buffs e poções, mantém a Caçada, choca ovos, vende itens no Valtor e no Ferreiro, e pausa e avisa no celular quando aparece captcha.
// @match        *://arcmmo.com/*
// @match        *://*.arcmmo.com/*
// @noframes
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @connect      ntfy.sh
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

    const VERSAO = '2.17.0';
    const RT = globalThis.ARCCompletoRuntime;
    const TITULO_ORIG = document.title;
    // ===================== AJUSTES =====================
    const PADRAO = {
        ligado: false,
        hp: 70,          // toma poção de VIDA abaixo de 70%
        hpT3: 85,        // piso opcional de cura para Lichmor e Vulkaris no Completo
        mp: 50,          // toma poção de MANA abaixo de 50%
        res: 40,         // toma poção de RESISTÊNCIA abaixo de 40%
        buffs: 'X',    // buffs: usados primeiro, sempre que saem da recarga
        skills: '4,5,6,7,Q,E,Z',   // habilidades de ataque, também usadas assim que saem da recarga
        ntfy: '',                // v1.4: tópico do ntfy (ex.: arc-cayetano-8k2p). Vazio = sem avisos no celular
        avisarRaridades: 'LENDÁRIO',   // padrão para novas instalações; configurações salvas são preservadas
        avisarVendaLeilao: true,
        avisarEssencia: true,
        mochilaAviso: 90,        // v1.4: avisa no celular quando a mochila passar desse %
        entrarChefes: true,      // v2.0: chaves liga/desliga de cada função (aba Funções do painel)
        entrarBaixaVida: false,   // T3/Evento com HP <80%, mesmo sem favorito
        usarSkills: true,
        perseguirChefes: false,
        buscarPartyMelhor: true,
        usarPocoes: true,
        comprarPocoes: true,
        farmarPocoes: false,
        farmPocoesMapa: 'portal71',   // ARC 5.6: Clareira do Alvorecer (portal71)
        farmPocoesSpot: null,
        avisos: true,
        vendaLeilao: true,       // perfil Tradicional ou Tiers, escolhido por personagem em Vendas
        vendaFerreiro: true,     // Tradicional: comuns; Tiers: equipamentos fora das regras do Valtor
        vendaIntervalo: 10,      // minutos entre rodadas de venda
        descontoMercado: 5,      // % abaixo da média do mercado
        bancaAuto: true,         // 2.13.0: reprecifica e libera vagas da banca do Valtor
        bancaDias: 2,            // dias anunciado sem vender para liberar a vaga quando a banca enche
        bancaMaxCancel: 3,       // máximo de anúncios cancelados por rodada
        precoB: 1500, precoBLend: 5000, precoA: 3000, precoALend: 10000,   // tabela quando ninguém vende
        excecoes: [],            // nunca vender: [{classe, cat, rar}] — você escolhe na aba Vendas
        cacada: true,
        cacadaDif: 0,            // v2.2: 0 = sempre a mais alta liberada; 1..6 = Normal..Apocalipse
        ovos: true,              // v1.7: a cada 5 min (fora do chefe) choca os ovos prontos e coloca novos (V → Fox → Chocar)
        evoluirTier: true,       // 3.43.35: ao chegar ao nível máximo do Tier (100/200/400/600), evolui para o próximo
    };
    let buildAtual = null, buildUiAte = 0;
    const TICK_MS = 200;          // combate e navegação; vida tem vigia independente
    const VIDA_MS = 50;           // verificação independente da navegação
    const BUSCA_MS = 1000;        // v1.3: confere os Favoritos a cada 1s (entra mais rápido)
    const SKILL_GAP_MS = 100;     // intervalo mínimo entre duas habilidades
    const POCAO_MIN = 50;         // reserva para antecipar cura T3 e farm sem compra
    const POCAO_COMPRA_MIN = 200; // gatilho individual de reposição no Magnus
    const POCAO_ALVO = 500;       // compra de 50 em 50 até chegar perto disso, sem passar
    const MAX_LOTES = 10;         // trava de segurança: no máximo 10 lotes (500 poções) por tipo, por vez
    const POCAO_FARM_SEM_OURO = 250; // meta do farm automático quando falta ouro (depois volta aos chefes)
    const presasHoje = () => { try { return Math.max(0, +(JOGO.ArcChar?.presaHuntToday?.() || 0)); } catch (_) { return 0; } };

    let cfg = Object.assign({}, PADRAO);
    try { Object.assign(cfg, JSON.parse(localStorage.getItem('arcBotCfg') || '{}')); } catch (e) {}
    const salvar = () => { try { localStorage.setItem('arcBotCfg', JSON.stringify(cfg)); } catch (e) {} };
    // ARC 5.6: 14 mapas novos (portal71..portal84) substituem os antigos; migra preferências salvas.
    const MAPA14_DE = {
        portal4: 'portal71', portal6: 'portal71', portal23: 'portal71', portal24: 'portal71',
        portal25: 'portal72', portal26: 'portal72', portal27: 'portal72', portal28: 'portal72', portal29: 'portal72',
        portal30: 'portal73', portal31: 'portal73', portal32: 'portal73', portal33: 'portal73', portal34: 'portal73',
        portal35: 'portal73', portal36: 'portal73', portal38: 'portal73', portal39: 'portal73',
        portal40: 'portal74', portal41: 'portal74', portal42: 'portal74', portal43: 'portal74', portal44: 'portal74', portal45: 'portal74',
        portal46: 'portal75', portal47: 'portal75', portal48: 'portal75',
        portal49: 'portal76', portal50: 'portal76',
        portal51: 'portal77', portal52: 'portal78', portal53: 'portal79', portal54: 'portal80',
        portal95: 'portal81', portal96: 'portal81', portal97: 'portal81',
        portal98: 'portal82', portal99: 'portal82',
    };
    if (cfg.farmPocoesMapa && MAPA14_DE[cfg.farmPocoesMapa]) {
        cfg.farmPocoesMapa = MAPA14_DE[cfg.farmPocoesMapa];
        if (cfg.farmPocoesSpot && MAPA14_DE[cfg.farmPocoesSpot.mapa]) cfg.farmPocoesSpot = null;
        salvar();
    } else if (cfg.farmPocoesSpot && MAPA14_DE[cfg.farmPocoesSpot.mapa]) {
        cfg.farmPocoesSpot = null; salvar();
    }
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
        if (!(r.width > 0 && r.height > 0) || getComputedStyle(el).visibility === 'hidden') return false;
        // 3.43.106: o Menu de Funções novo fica fora da tela (translateX) com todos os itens no DOM.
        // Exige o centro do elemento dentro da janela para não clicar em item do menu fechado.
        let vw = 0, vh = 0;
        try { vw = window.innerWidth || 0; vh = window.innerHeight || 0; } catch (_) {}
        if (vw && vh) {
            const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
            if (!(cx > 0 && cy > 0 && cx < vw && cy < vh)) return false;
        }
        return true;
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
        // 3.38.0: botões de fechar continuam valendo com o bot desligado, para não deixar Magnus, Fox ou Valtor abertos.
        if (RT && !cfg.ligado && !el?.matches?.('.up-city-close, .riv-x, .wb-x')) return false;
        if (!el || typeof globalThis.VTAHK?.clique !== 'function') return false;
        VTAHK.clique(el);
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

    // ===================== LEITURA DO JOGO =====================
    // porcentagem das barras do herói (canto superior esquerdo)
    function porcentagem(classeBarra) {
        const barra = document.querySelector('.' + classeBarra);
        const cheio = barra && barra.firstElementChild;
        if (!cheio) return NaN;
        const w = parseFloat(cheio.style.width);
        return w >= 0 && w <= 100 ? w : NaN;
    }

    // v1.2: o jogo mudou — a arena agora roda no mapa novo; o botão Automático é o "F" da barra de habilidades
    const botaoAuto = () => document.querySelector('button.rcb-auto');
    // na arena o minimapa mostra "Chefe · <nome>"
    const naArena = () => {
        const mini = document.querySelector('.rmp-mini');
        if (mini && /(?:Chefe|Boss)\s*·/i.test(mini.innerText || '')) return true;
        if (visivel(document.querySelector('#wbPreso'))) return true;     // arena nova antes de libertar o chefe
        return visivel(document.querySelector('.wb-hud-exit'));
    };
    // ARC 5.6: chefe global preso fica esperando a libertação na arena; enquanto isso não
    // gasta skills nem liga o Automático (não há alvo até o contador zerar).
    const esperandoLibertacao = () => {
        const raiz = document.documentElement;
        return visivel(document.querySelector('#wbPreso')) ||
            !!(raiz?.classList?.contains('arc-preso') || raiz?.classList?.contains('arc-cena'));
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
    // 3.43.36: horário próprio por nome de chefe (Chefes + Upar). A faixa do chefe manda; sem
    // faixa própria, vale a janela geral do modo. Fora do horário, o chefe não é escolhido.
    function chefeForaDoHorario(botao) {
        if (!RT?.chefeNaJanela) return false;
        const chefe = identificarChefe(botao);
        if (!chefe) return false;
        try { return RT.chefeNaJanela(chefe.nome) === false; } catch (_) { return false; }
    }
    // ARC 5.6: o chefe preso aceita entrada antecipada, mas entrar 2 min antes prende o herói na
    // arena sem alvo. Só clica em "Entrar" quando faltam 10 s (data-ends ou contador mm:ss).
    const LIBERTA_ENTRADA_MS = 10000;
    let proximaAberturaChefe = 0;
    function linhaDoChefePreso(linha) {
        return !!linha && (linha.classList?.contains('preso') || /liberta[çc][ãa]o em/i.test(txt(linha) || ''));
    }
    function fimDoContadorChefe(linha) {
        const t = linha?.querySelector?.('.wb-t');
        const fim = Number(t?.getAttribute?.('data-ends') || 0);
        if (Number.isFinite(fim) && fim > 1000000000000) return fim;
        const m = String(t?.textContent || t?.innerText || '').match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);
        if (m) return Date.now() + ((m[3] ? (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) : (+m[1]) * 60 + (+m[2])) * 1000);
        return 0;
    }
    function entradaDoChefeLiberada(b) {
        const linha = typeof b.closest === 'function' ? b.closest('.wb-row') : null;
        if (!linha) return true;
        if (!linhaDoChefePreso(linha)) return true;
        const fim = fimDoContadorChefe(linha);
        if (fim) return fim - Date.now() <= LIBERTA_ENTRADA_MS;
        return true;
    }
    function botaoEntrar() {
        const jan = janelaChefes();
        if (!jan) return null;
        return todos('button', jan).find((b) => visivel(b) && !b.disabled && /^\W*(?:Entrar|Enter)\W*$/i.test((b.innerText || '').trim()) &&
            !chefeIgnorado(b) && !chefeForaDoHorario(b) && entradaDoChefeLiberada(b)) || null;
    }
    // ARC 5.6: se o chefe ainda está preso por mais de 10 s (ou ainda vai nascer), o bot fecha
    // a lista e volta a farmar; guarda o horário para reabrir a lista só perto da entrada.
    function proximaOportunidadeChefe() {
        const jan = janelaChefes();
        if (!jan) return null;
        let melhor = null;
        for (const linha of todos('.wb-row', jan)) {
            if (!visivel(linha) || linha.querySelector('.wb-why')) continue;
            if (chefeIgnorado(linha) || chefeForaDoHorario(linha)) continue;
            const botao = linha.querySelector('.wb-join');
            if (linhaDoChefePreso(linha)) {
                if (!botao || !visivel(botao) || botao.disabled) continue;
                const fim = fimDoContadorChefe(linha);
                if (!fim) continue;
                const quando = Math.max(Date.now() + 400, fim - LIBERTA_ENTRADA_MS + 250);
                if (!melhor || quando < melhor.quando) melhor = { quando, fim, preso: true };
                continue;
            }
            if (linha.classList?.contains('alive')) continue;   // vivo sem botão = bloqueado (nível/tier/lotado)
            const t = linha.querySelector('.wb-t');
            const fim = Number(t?.getAttribute?.('data-ends') || 0);
            if (!Number.isFinite(fim) || fim <= 1000000000000) continue;
            const quando = Math.max(Date.now() + 400, fim + 800);
            if (!melhor || quando < melhor.quando) melhor = { quando, fim, preso: false };
        }
        return melhor;
    }
    // ARC 5.6: o chefe global preso aceita entrada antes ("Preso" + botão Entrar); o botão já é
    // encontrado por botaoEntrar (só nos últimos 10 s). A arena nova ataca clicando no chefe/lacaio.
    function alvoChefeGlobal() {
        const vis = (el) => el && visivel(el);
        if (!vis(document.querySelector('#wbHud')) && !vis(document.querySelector('.pz-boss'))) return null;
        if (vis(document.getElementById('wbPreso')) || document.documentElement?.classList?.contains('arc-cena') || sorteioAberto()) return null;
        const lacaio = todos('.pz-mob.wb-mob').map((e) => e.querySelector('.pz-mob-tag') || e.querySelector('img.sp')).find(vis);
        if (lacaio) return lacaio;
        return ['.pz-boss .pz-boss-tag', '.pz-boss img.sp'].map((s) => document.querySelector(s)).find(vis) || null;
    }
    function atacarChefeGlobal() {
        if (!cfg.ligado || captchaDesde || comprando) return false;
        const alvo = alvoChefeGlobal();
        // 3.43.160: cliques mais rápidos no chefe (world boss / arena).
        if (!alvo || !pode('atacar-chefe-global', 450)) return false;
        return clicar(alvo);
    }
    // 3.43.160: em luta de chefe (global ou chefe de mapa) o jogo não usa poção sozinho;
    // o bot controla tudo e acelera poções/skills.
    function emLutaDeChefe() {
        try {
            if (naArena()) return true;
            const J = typeof JOGO !== 'undefined' ? JOGO : globalThis;
            if (J?.ARC_VTCACA?.chefeMapa?.()) return true;
            const mini = document.querySelector('.rmp-mini')?.innerText || '';
            return /Arena|Chefe|Boss/i.test(mini);
        } catch (_) { return false; }
    }

    function mapearHabilidades() {
        const barra = new Map();
        for (const b of todos('button.rcb-sk')) {
            if (b.disabled || b.classList.contains('rcb-recarga') || b.classList.contains('vazio')) continue;
            const tecla = (b.innerText || '').trim().split(/\s+/).pop().toUpperCase();
            if (tecla && !barra.has(tecla)) barra.set(tecla, b);
        }
        return barra;
    }
    // 3.43.33: tecla física (AHK) para o atalho mostrado no botão da barra. Devolve null quando o
    // rótulo não é uma tecla conhecida (aí o clique no botão continua como reserva).
    function teclaDaBarra(rotulo) {
        const r = String(rotulo || '').trim().toUpperCase();
        if (/^\d$/.test(r)) return { key: r, code: 'Digit' + r };
        if (/^[A-Z]$/.test(r)) return { key: r.toLowerCase(), code: 'Key' + r };
        const especiais = { 'ESPAÇO': ' ', 'ESPACO': ' ', 'SPACE': ' ', 'ENTER': 'Enter', 'TAB': 'Tab', 'ESC': 'Escape', 'ESCAPE': 'Escape', 'SHIFT': 'Shift', 'CTRL': 'Control', 'ALT': 'Alt' };
        const e = especiais[r];
        return e ? { key: e, code: e === ' ' ? 'Space' : e } : null;
    }

    // ===================== AÇÕES =====================
    // Limite efetivo de poção: o humanizador varia Vida/Mana sem alterar cfg (o valor salvo continua o do jogador).
    function limiteHumano(tipo) {
        const h = RT?.limitesHumanos?.[tipo];
        return Number.isFinite(h) ? h : cfg[tipo];
    }
    // Só antecipa uma cura que o limite normal ainda não teria disparado.
    // Não grava o limite temporário em cfg e não depende do tier do personagem.
    // 2.13.0: vale para todos os chefes globais T3 ou acima, não só Lichmor e Vulkaris.
    function anteciparVidaT3(hp) {
        const limite = limiteHumano('hp');
        if (!RT || !cfg.ligado || !cfg.usarPocoes || !(limite > 0) ||
            !(hp >= limite && hp < cfg.hpT3 && cfg.hpT3 <= 100)) return false;
        if (!arenaT3()) return false;
        return qtdNaBarra('.rcb-pot.rcb-hp') > POCAO_MIN;
    }
    // Chefes globais T3+ quando a tabela do jogo não estiver disponível.
    const CHEFES_T3 = ['vulkaris', 'lichmor', 'sangrael', 'cristalith', 'asurak', 'abyssor', 'muralthor',
        'seraphiel', 'nihilor', 'solaryth', 'chronaxis', 'draconyx', 'valkyra'];
    const normalNome = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    function chefeT3(nome) {
        const alvo = normalNome(nome);
        if (!alvo) return false;
        try {
            const defs = (typeof JOGO !== 'undefined' && JOGO?.WORLD_BOSS_DEFS) || null;
            const def = defs && Object.values(defs).find(d => normalNome(d.short) === alvo || normalNome(d.key) === alvo);
            if (def) return def.tier >= 3 || (def.tier == null && def.level >= 170);
        } catch (_) {}
        return CHEFES_T3.includes(alvo);
    }
    // Arena de chefe global T3+ nos quatro modos de chefes, fora do sorteio.
    function arenaT3() {
        if (!RT || !['globais','chefesXP','chefesMineracao','chefesPesca'].includes(RT.atividadeAtual())) return false;
        const mini = document.querySelector('.rmp-mini');
        const m = visivel(mini) && (mini.innerText || '').match(/\b(?:Chefe|Boss)\s*·\s*([^\r\n]+?)[ \t]*(?:\r?\n|$)/i);
        if (!m || !chefeT3(m[1])) return false;
        return !visivel(document.querySelector('.wbr-in')) && !visivel(document.getElementById('wbrRound'));
    }
    // No farm de Upar e Chefes + Upar, skills e poções ficam só com o Automático do jogo (F).
    // Em luta com chefe (global ou de mapa) o jogo deixa a poção manual, então o bot volta a agir.
    function soAutomatico() {
        if (!RT || !['upar', 'chefesXP'].includes(RT.modoBase?.() || RT.atividadeAtual())) return false;
        if (emLutaDeChefe()) return false;
        return true;
    }
    // Espera um intervalo sorteado entre 0,7s e 1,2s depois de cada poção, contado por tipo.
    const proximaPocao = {};
    function usarPocoes() {
        if (RT?.atividadeAtual?.() === 'dgGrupo') return; // DG em Grupo cuida das poções manuais no iframe
        if (RT?.atividadeAtual() === 'evento') return;
        const hp = porcentagem('rpv-hp');
        if (!(hp > 0)) return; // poções não ressuscitam o herói
        const tipos = [
            { nome: 'vida', barra: 'rpv-hp', botao: '.rcb-pot.rcb-hp', limite: anteciparVidaT3(hp) ? cfg.hpT3 : limiteHumano('hp') },
            { nome: 'mana', barra: 'rpv-mp', botao: '.rcb-pot.rcb-mp', limite: limiteHumano('mp') },
            { nome: 'resistência', barra: 'rpv-st', botao: '.rcb-pot.rcb-stp', limite: cfg.res },
        ];
        for (const t of tipos) {
            const atual = t.nome === 'vida' ? hp : porcentagem(t.barra);
            if (!(atual < t.limite)) continue;
            const b = document.querySelector(t.botao);
            if (!b || b.disabled || b.classList.contains('zero') || b.classList.contains('rcb-recarga')) continue;
            if (Date.now() < (proximaPocao[t.nome] || 0)) continue;
            if (soAutomatico()) return;
            // 3.43.121: em chefe/dungeon a poção é manual; dispara a tecla física mostrada no slot
            // (o clique no botão da barra falha/atrasa nesses casos). Clique fica como reserva.
            const atalho = teclaDaBarra(b.querySelector('.rcb-k')?.textContent || '');
            if (atalho && typeof globalThis.VTAHK?.tecla === 'function') VTAHK.tecla(atalho.key, atalho.code);
            else clicar(b);
            // 3.43.160: em chefe (global ou mapa) repete a poção bem mais rápido para segurar o HP.
            proximaPocao[t.nome] = Date.now() + (emLutaDeChefe() ? 120 + Math.random() * 120 : 700 + Math.random() * 500);
        }
    }

    // Usa todos os atalhos com skill alocada na barra (ordem da barra) assim que saem da recarga.
    // 3.43.33: dispara a tecla física do atalho (isTrusted, como teclado real) em todos os modos,
    // inclusive Upar e Chefes + Upar no campo; o clique no botão fica só como reserva.
    const lista = (txt) => String(txt || '').split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
    const avisarRaridade = (rar) => {
        const filtro = lista(cfg.avisarRaridades);
        return filtro.includes('ALL') || (!!rar && filtro.includes(rar.toUpperCase()));
    };
    // O HUD só cria data-inv-est enquanto a carta está ativa ou recarregando.
    const vagasInvocacao = ['x1', 'x2', 'x3'];
    let proximaVaga = 0, aguardarInvocacao = 0;
    function usarCartaPronta() {
        const agora = Date.now();
        if (agora < aguardarInvocacao || !cfg.ligado || !cfg.usarSkills || captchaDesde || comprando) return false;
        if (RT && !['upar', 'chefesXP', 'chefesMineracao', 'chefesPesca', 'globais', 'mapa'].includes(RT.atividadeAtual())) return false;
        const inv = JOGO.ARC_INVOCA;
        if (!inv?.estado || !inv.ativo || !JOGO.arcCartasLib?.() || inv.ativo()) return false;
        const sala = JOGO.ARC_PLAZA?.room?.() || '';
        if (/^(pvp|arena_|duelo_|castelo_cla)/.test(sala)) return false;
        const campo = JOGO.ARC_CAMPO_VT && /^portal\d+$/.test(sala);
        if (!campo && !/^chefe_/.test(sala) && sala !== 'evento_veu' && !JOGO.ARC_VTCACA?.chefeMapa?.()) return false;
        if (!(porcentagem('rpv-hp') > 0)) return false;
        const botoes = todos('#hudVitals button.rcb-inv[data-inv][data-slot]');
        if (!botoes.length || botoes.some(b => b.dataset.invEst === 'on')) return false;
        const equipadas = JOGO.ArcChar?.grimInv?.();
        if (!equipadas) return false;
        for (let n = 0; n < vagasInvocacao.length; n++) {
            const i = (proximaVaga + n) % vagasInvocacao.length;
            const b = botoes.find(el => el.dataset.slot === vagasInvocacao[i] && visivel(el));
            const carta = b?.dataset.inv;
            if (!carta || equipadas[i] !== carta || b.disabled || b.classList.contains('vazio') ||
                b.dataset.invEst || b.querySelector('.rcb-inv-cd') || inv.estado(carta)) continue;
            // Uma tentativa por vez, inclusive durante a resposta do servidor.
            aguardarInvocacao = agora + 3000;
            proximaVaga = (i + 1) % vagasInvocacao.length;
            return clicar(b);
        }
        return false;
    }
    // 3.43.34: cooldown mapeado por atalho. Quando o botão sai de "rcb-recarga" (fim real da recarga,
    // inclusive de skill usada pelo Automático do jogo), o atalho espera um atraso sorteado de
    // 0,5–1,2 s. Entre duas teclas quaisquer há um intervalo mínimo aleatório de 80–200 ms:
    // duas skills prontas nunca saem no mesmo milissegundo.
    // 3.43.42: sem o bônus extra de 10% (+0,4–1,2 s), que fazia parecer atraso fora da faixa pedida.
    // 3.43.43: teto interno de 1,0 s para compensar a checagem a cada 100 ms; do fim da recarga até a
    // tecla o tempo observado fica dentro de 0,5–1,2 s.
    const ATRASO_SKILL = { min: 500, max: 1000, extraChance: 0, extraMin: 0, extraMax: 0 };
    const GAP_TECLAS = { min: 80, max: 200 };
    const skEstado = new Map();
    let proximaTeclaEm = 0;
    const sorteia = (min, max) => min + Math.random() * (max - min);
    function sorteiaAtrasoSkill() {
        // 3.43.160: em luta de chefe reduz o atraso pós-recarga para não perder DPS.
        if (emLutaDeChefe()) return Math.round(sorteia(120, 280));
        let ms = sorteia(ATRASO_SKILL.min, ATRASO_SKILL.max);
        if (Math.random() < ATRASO_SKILL.extraChance) ms += sorteia(ATRASO_SKILL.extraMin, ATRASO_SKILL.extraMax);
        return Math.round(ms);
    }
    function estadoSkill(tecla) {
        let s = skEstado.get(tecla);
        if (!s) { s = { rec: false, recDesde: 0, castAt: 0, delay: 0, prontoEm: 0, cd: 0 }; skEstado.set(tecla, s); }
        return s;
    }
    let ultimoMapaSkill = '', mapaChegadaSkill = 0;
    function usarHabilidades() {
        if (esperandoLibertacao()) return;                          // chefe preso: ainda sem alvo
        const gapSkill = emLutaDeChefe() ? 45 : SKILL_GAP_MS;
        if (!pode('qualquer-skill', gapSkill)) return;
        try {
            if (usarCartaPronta()) return;
        } catch (e) {
            if (pode('erro-invocacao', 60000)) evento('Cartas · ' + e.message);
        }
        // 3.43.66: não solta skill parado na Praça nem enquanto está indo pegar o baú do chefe de mapa.
        const mini = document.querySelector('.rmp-mini')?.innerText || '';
        if (/^[\d,\s]*Praça/i.test(mini)) return;
        const motores = RT?.motores || {};
        if (motores.chefesXP?.emBau?.() || motores.upar?.emBau?.() || motores.mapa?.emBau?.()) return;
        const agora = Date.now();
        // 3.43.69: ao chegar num mapa de farm, espera o spot (até 8 s) antes de soltar skills;
        // antes disparava a rajada inteira na entrada, deixando tudo em recarga sem alvo.
        const nomeMini = mini.replace(/^[\d,\s]+/, '').replace(/\s+/g, ' ').trim();
        if (nomeMini && nomeMini !== ultimoMapaSkill) { ultimoMapaSkill = nomeMini; mapaChegadaSkill = agora; }
        if (mapaChegadaSkill && agora - mapaChegadaSkill < 8000 && !/Arena|Chefe|Boss/i.test(nomeMini)) return;
        const botoes = [];
        for (const b of todos('button.rcb-sk')) {
            if (b.disabled || b.classList.contains('vazio')) continue;
            const tecla = (b.innerText || '').trim().split(/\s+/).pop().toUpperCase();
            if (tecla) botoes.push({ tecla, b, rec: b.classList.contains('rcb-recarga') });
        }
        // Observa começo/fim de cada recarga e agenda o atraso adaptativo por atalho.
        for (const { tecla, rec } of botoes) {
            const s = estadoSkill(tecla);
            if (rec && !s.rec) { s.rec = true; s.recDesde = agora; s.delay = sorteiaAtrasoSkill(); }
            else if (!rec && s.rec) {
                s.rec = false; s.cd = Math.max(0, agora - s.recDesde);
                s.prontoEm = Math.max(s.prontoEm || 0, agora + s.delay);
            }
        }
        if (agora < proximaTeclaEm) return;
        for (const { tecla, b, rec } of botoes) {
            if (rec) continue;
            const s = estadoSkill(tecla);
            // 350 ms para o jogo marcar a recarga; se a skill não mostrar recarga, aplica o atraso a partir da tecla.
            if (s.castAt && agora - s.castAt < 350) continue;
            if (s.castAt && !s.rec && s.prontoEm < s.castAt + 350) s.prontoEm = agora + (s.delay || sorteiaAtrasoSkill());
            if (agora < s.prontoEm) continue;
            if (!pode('sk-' + tecla, gapSkill)) continue;
            const t = teclaDaBarra(tecla);
            if (t && typeof globalThis.VTAHK?.tecla === 'function') VTAHK.tecla(t.key, t.code);
            else clicar(b);
            s.castAt = agora; s.delay = sorteiaAtrasoSkill();
            proximaTeclaEm = agora + Math.round(emLutaDeChefe() ? sorteia(30, 70) : sorteia(GAP_TECLAS.min, GAP_TECLAS.max));
            return;
        }
    }

    // ===================== COMPRA DE POÇÕES NO MAGNUS =====================
    const espera = (ms) => RT ? RT.esperar(ms, RT.atividadeAtual(), true) : new Promise((r) => setTimeout(r, ms));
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
        const m = (b.innerText || b.textContent || '').trim().match(/^(?:[×x]\s*)?(\d[\d.]*)/i);
        return m ? Number(m[1].replace(/\./g, '')) : NaN;
    }
    // quantidade na linha da loja ("Poção de Vida ×446 5")
    function qtdNaLoja(loja, id) {
        const row = loja.querySelector(`.lj2-row[data-lj2="${id}"]`);
        const m = row && (row.innerText || '').match(/×\s*([\d.]+)/);
        return m ? parseInt(m[1].replace(/\./g, ''), 10) : (row ? 0 : NaN);
    }
    const faltando = (limite = cfg.comprarPocoes ? POCAO_COMPRA_MIN : POCAO_MIN) =>
        POCOES.filter(p => qtdNaBarra(p.botao) < limite);

    let comprando = false;
    // 2.13.0: sem ouro para um lote do que falta, liga o farm de poções no mapa mais próximo do nível.
    const ouroAtual = () => { const n = parseInt((document.querySelector('.cw-gold')?.textContent || '').replace(/\D/g, ''), 10); return Number.isFinite(n) ? n : NaN; };
    function semOuroParaPocoes(lista) {
        const ouro = ouroAtual();
        if (!Number.isFinite(ouro) || !lista.length) return false;
        return ouro < Math.min(...lista.map(p => (PRECO_POCAO[p.id] || 5) * 50));
    }
    function iniciarFarmSemOuro(motivo = 'sem ouro') {
        if (!RT?.iniciarFarmPocoes || RT.farmPocoesAtiva?.()) return false;
        const mapas = (RT.motores.mapa?.mapas || []).filter(m => Array.isArray(m) && m[0]);
        const nv = Number(JOGO?.ArcChar?.get?.()?.level) || Number(RT.motores.mapa?.nivel?.()) || 0;
        const doNivel = nv > 0
            ? mapas.filter(m => Number.isFinite(+m[2]) && +m[2] <= nv).sort((a, b) => (+b[2]) - (+a[2]))[0]
            : null;
        const alvo = doNivel || mapas.slice().sort((a, b) => (a[2] || 0) - (b[2] || 0))[0];
        if (!alvo) return false;
        if (!RT.iniciarFarmPocoes({ forcado: true, mapa: alvo[0], nome: alvo[1], alvo: POCAO_FARM_SEM_OURO })) return false;
        evento(`poções acabando e ${motivo}: farm automático em ${alvo[1]} até ${POCAO_FARM_SEM_OURO} de cada`);
        avisar('ARC: farm de poções automático', `Sem ouro para repor poções. Farmando em ${alvo[1]} até ${POCAO_FARM_SEM_OURO} de cada; os chefes voltam depois.`, 'test_tube', 3);
        return true;
    }
    // Só reserva o intervalo de compra quando algum estoque realmente está baixo.
    function checarCompraPocoes() {
        if (!cfg.ligado || !cfg.comprarPocoes || comprando || captchaDesde || naArena() ||
            sorteioAberto() || RT?.emEncontro() || !pode('estoque-magnus', 2000)) return false;
        const lista = faltando();
        if (!lista.length || !pode('compra', 12000)) return false;
        if (RT?.atividadeAtual() === 'chefesMineracao') campoXP()?.interromper();
        reporPocoes(lista);
        return true;
    }
    const naCidadePraca = () => /^\s*[\d,\s]*Praça\b/i.test(document.querySelector('.rmp-mini')?.innerText || '');
    async function reporPocoes(lista) {
        if (semOuroParaPocoes(lista)) { iniciarFarmSemOuro(); return; }
        comprando = true;
        let semOuro = false;
        let gastos = 0;
        try {
            // 3.43.149: VIPs abrem os NPCs pelo atalho V (lista panelServicos, inclusive Magnus/loja).
            // Se o V falhar, cai para a Praça e fala com o Magnus pelo Menu → Serviços.
            status('poções acabando: abrindo o Magnus');
            let svc = todos('button.svc-row[data-svc="loja"]').find(visivel);
            if (!svc) {
                for (let i = 0; i < 2 && !svc; i++) {
                    if (typeof globalThis.VTAHK?.tecla === 'function') VTAHK.tecla('v', 'KeyV');
                    await espera(800);
                    svc = todos('button.svc-row[data-svc="loja"]').find(visivel);
                }
            }
            if (!svc) {
                const base = RT?.modoBase?.() || RT?.atividadeAtual?.() || '';
                const portal = globalThis.ARC_PORTAL;
                if (!naCidadePraca() && ['upar', 'chefesXP'].includes(base) && typeof portal?.irMapa === 'function') {
                    status('poções acabando: atalho V falhou; indo à Praça');
                    portal.irMapa(globalThis.ARC_CASA || 'portal7');
                    for (let i = 0; i < 30 && !naCidadePraca(); i++) await espera(300);
                    await espera(500);
                }
                if (naCidadePraca()) {
                    const fechar = todos('.up-city-close').find(visivel);
                    if (fechar) { clicar(fechar); await espera(350); }
                    let servicos = todos('.rtp-servicos').find(visivel);
                    if (!servicos) {
                        const menu = todos('button.rtp-menu').find(visivel);
                        if (menu && !menu.classList.contains('is-on')) {
                            clicar(menu);
                            for (let i = 0; i < 10 && !todos('.rtp-servicos').some(visivel); i++) await espera(150);
                        }
                        servicos = todos('.rtp-servicos').find(visivel) || document.querySelector('.rtp-servicos');
                    }
                    if (servicos) { clicar(servicos); await espera(600); }
                    for (let i = 0; i < 12 && !svc; i++) {
                        svc = todos('button.svc-row[data-svc="loja"]').find(visivel);
                        if (!svc) await espera(200);
                    }
                }
            }
            if (!svc) throw new Error('não achei o Magnus em Serviços');
            clicar(svc);
            await espera(800);
            const loja = document.getElementById('panelLoja');
            if (!loja || !visivel(loja)) throw new Error('a loja do Magnus não abriu');
            clicar(loja.querySelector('.lj2-aba[data-lj2aba="pocoes"]'));
            await espera(600);

            for (const p of lista) {
                let compras = 0;
                while (cfg.ligado && cfg.comprarPocoes && compras < MAX_LOTES) {
                    const antes = qtdNaLoja(loja, p.id);
                    if (isNaN(antes)) throw new Error('estoque indisponível na loja: ' + p.nome);
                    if ((!compras && antes >= POCAO_COMPRA_MIN) || antes + 50 > POCAO_ALVO) break;   // completou (sem passar de 500)
                    clicar(loja.querySelector(`.lj2-row[data-lj2="${p.id}"]`));
                    await espera(350);
                    clicar(loja.querySelector('.lj2-atal button[data-lqn="50"]'));
                    await espera(300);
                    const inp = loja.querySelector('.lj2-qtd input');
                    if (!inp || inp.value !== '50') throw new Error('não consegui marcar 50 na quantidade');
                    if (!cfg.comprarPocoes || !cfg.ligado || captchaDesde || naArena() || sorteioAberto()) return;
                    clicar(loja.querySelector('.lj2-comprar'));
                    compras++;
                    status(`comprando poção de ${p.nome}: lote ${compras}`);
                    await espera(1100);
                    const depois = qtdNaLoja(loja, p.id);
                    if (!(depois > antes)) { semOuro = semOuroParaPocoes([p]); throw new Error(`a compra de ${p.nome} não entrou (falta ouro?)`); }
                    gastos++;
                    rel.lotes++;
                    rel.ouro += (PRECO_POCAO[p.id] || 0) * 50;
                    salvarRel();
                }
            }
            status(`poções repostas (${gastos} lote(s) de 50)`);
        } catch (e) {
            if (e.name !== 'ArcPausa') { status('compra parou: ' + e.message); evento('Magnus · ' + e.message); }
        } finally {
            clicar(document.querySelector('.up-city-close'));            // fecha a loja
            try { await espera(400); } catch (e) { if (e.name !== 'ArcPausa') console.error('[ARC bot] fechar loja', e); }
            comprando = false;
        }
        if (semOuro && cfg.comprarPocoes && faltando().length) iniciarFarmSemOuro();
    }

    // ===================== 3.43.35: EVOLUÇÃO DE TIER AUTÔNOMA =====================
    // Ao chegar ao nível máximo do Tier (T1 100, T2 200, T3 400, T4 600) o jogo para de dar XP
    // ("a XP para aqui. Evolua para..."). O bot abre Menu → Evolução; se o botão "Evoluir" estiver
    // liberado (todos os requisitos concluídos), confirma. Vale para T2, T3 e T4; requisitos
    // pendentes vão para o log e são conferidos de novo a cada minuto.
    let evoluindoTier = false;
    const TIER_NIVEL_MAX = { 1: 100, 2: 200, 3: 400, 4: 600 };
    function tierDoJogo() {
        try {
            const c = JOGO.ArcChar?.get?.() || {};
            const h = +JOGO.ArcChar?.heroTier?.();
            return Math.max(1, Math.min(4, h || (+c.evoTier) || (+c.tier) || 1));
        } catch (_) { return 1; }
    }
    function nivelMaxDoTier(tier) {
        try { const n = +JOGO.ArcChar?.nivelMax?.(); if (Number.isFinite(n) && n > 0) return n; } catch (_) {}
        return TIER_NIVEL_MAX[tier] || 100;
    }
    function deveEvoluirTier() {
        if (!cfg.ligado || cfg.evoluirTier === false || evoluindoTier || comprando) return false;
        if (captchaDesde || naArena() || sorteioAberto() || listaAberta() || RT?.emEncontro?.()) return false;
        if (visivel(document.getElementById('cfmBox')) || visivel(document.querySelector('.srv-win'))) return false;
        const modo = RT?.atividadeAtual?.();
        if (modo && ['sobrevivencia', 'evento', 'dungeon', 'pesca', 'mineracao', 'pepita', 'chefesMineracao', 'chefesPesca'].includes(modo)) return false;
        let c = null;
        try { c = JOGO.ArcChar?.get?.(); } catch (_) {}
        if (!c) return false;
        const tier = tierDoJogo();
        if (tier >= 4) return false;
        return (+c.level || 0) >= nivelMaxDoTier(tier);
    }
    async function fecharJanelaEvolucao() {
        const x = todos('button.rev-x, .rev-x').find(visivel);
        if (x) { clicar(x); await espera(300); }
        const xMenu = document.querySelector('#rtpMenu .rml-x');
        const menu = (xMenu && visivel(xMenu)) ? xMenu : todos('button.rtp-menu').find(visivel);
        if (menu && (menu === xMenu || menu.classList.contains('is-on'))) { clicar(menu); await espera(250); }
    }
    async function evoluirTier() {
        if (evoluindoTier) return false;
        evoluindoTier = true;
        const eraComprando = comprando;
        comprando = true;                 // trava o laço de chefes enquanto mexe nos menus
        try {
            const tierAntes = tierDoJogo();
            status(`nível máximo do Tier ${tierAntes}: abrindo a Evolução`);
            // 3.44.5: Grimório aberto cobre o Menu e a janela de Evolução; fecha antes de abrir.
            const grim = document.querySelector('#grimTela');
            if (visivel(grim)) {
                const gx = grim.querySelector('.gr-x');
                if (gx && visivel(gx)) { clicar(gx); await espera(500); }
            }
            let btn = null;
            // Duas tentativas: o menu pode fechar/animação atrasar o clique físico no item Evolução.
            for (let tent = 0; tent < 2 && !btn; tent++) {
                let item = todos('button.rtp-evolucao').find(visivel);
                if (!item) {
                    const menu = todos('button.rtp-menu').find(visivel);
                    if (!menu) throw new Error('não achei o menu do jogo');
                    if (!menu.classList.contains('is-on')) clicar(menu);
                    for (let i = 0; i < 25 && !todos('button.rtp-evolucao').some(visivel); i++) await espera(150);
                    // espera curta depois de aparecer: clique durante a abertura do menu às vezes é ignorado
                    await espera(250);
                    item = todos('button.rtp-evolucao').find(visivel);
                }
                if (!item) { await espera(250); continue; }
                clicar(item);
                for (let i = 0; i < 20; i++) {
                    btn = todos('button.rev-btn').find(visivel);
                    if (btn) break;
                    await espera(200);
                }
                if (!btn) await espera(300);
            }
            // ARC 5.6/5.6.x: se o clique físico no Menu falhou (foco/modal), abre a Evolução pela API do jogo.
            if (!btn) {
                try { window.ARC_EVO?.abrir?.(); } catch (_) {}
                for (let i = 0; i < 25 && !btn; i++) {
                    await espera(150);
                    btn = todos('button.rev-btn').find(visivel);
                }
            }
            if (!btn) throw new Error('a janela de Evolução não abriu');
            const rotulo = (btn.innerText || btn.textContent || '').replace(/\s+/g, ' ').trim();
            if (btn.disabled || !/^Evoluir/i.test(rotulo)) {
                const reqs = (document.querySelector('.rev-reqs')?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 160);
                evento(`Tier ${tierAntes} no nível máximo; evolução ainda pendente: ${reqs || rotulo || 'requisitos'}`);
                status('evolução de Tier pendente: requisitos');
                try { await fecharJanelaEvolucao(); } catch (_) {}
                return false;
            }
            clicar(btn);
            let sim = null;
            for (let i = 0; i < 15; i++) {
                sim = todos('#revConf .rcf-sim, .rcf-sim').find(visivel);
                if (sim) break;
                await espera(150);
            }
            if (!sim) throw new Error('não apareceu a confirmação de Evoluir');
            const tierDepois = tierAntes + 1;
            clicar(sim);
            evento(`Evolução de Tier: T${tierAntes} → T${tierDepois} (o herói recomeça no Nv 1)`);
            try { if (cfg.avisos) avisar('ARC: Evolução de Tier', `O herói evoluiu de T${tierAntes} para T${tierDepois} e voltou ao Nv 1.`); } catch (_) {}
            await espera(600);
            return true;
        } catch (e) {
            if (e.name !== 'ArcPausa') { evento('Evolução de Tier · ' + e.message); status('evolução de Tier: ' + e.message); }
            try { await fecharJanelaEvolucao(); } catch (_) {}
            return false;
        } finally {
            evoluindoTier = false;
            comprando = eraComprando;
        }
    }
    function checarEvolucaoTier() {
        if (!deveEvoluirTier() || !pode('evoluir-tier', 60000)) return false;
        if (!evoluindoTier) evoluirTier();
        return true;
    }
    async function evoluirTierSeNecessario() {
        if (!deveEvoluirTier() || evoluindoTier || !pode('evoluir-tier', 60000)) return false;
        await evoluirTier();
        return true;
    }

    // liga o Automático UMA vez por entrada na arena (clicar de novo desligaria)
    let autoLigadoNestaArena = false;
    function autoPareceLigado(b) {
        if (!b) return false;
        return ['on', 'ativo', 'is-on', 'active', 'ligado'].some((c) => b.classList.contains(c)) ||
            b.getAttribute('aria-pressed') === 'true';
    }
    function garantirAutomatico() {
        if (RT?.perseguicaoChefes?.aproximando()) return;
        if (autoLigadoNestaArena && !cfg.perseguirChefes) return;
        const b = botaoAuto();
        if (!b) return;
        if (!autoPareceLigado(b) && pode('auto', 3000)) {
            clicar(b);
            status('na arena: liguei o automático');
        }
        autoLigadoNestaArena = true;
    }

    // fecha a janela "Combate ao Chefe" (lista ou a que ficou aberta por cima da arena)
    function fecharJanelaChefe(forcar = false) {
        if (janelaChefeAberta() && (forcar || pode('fechar', 1500))) clicar(document.querySelector('.wb-abox .wb-x'));
    }

    const modoGlobal = () => !RT || ['globais', 'chefesXP', 'chefesMineracao', 'chefesPesca', 'evento'].includes(RT.atividadeAtual());
    function campoXP() {
        const modo = RT?.atividadeAtual();
        if (modo === 'chefesPesca') {
            const pesca = RT.motores.chefesPesca;
            return pesca?.somenteChefes() ? null : pesca;
        }
        return ['chefesXP', 'chefesMineracao', 'evento'].includes(modo) ? RT.motores[modo] : null;
    }
    let entradaXPAte = 0;
    function concluirProgressaoCampo() {
        const xp = campoXP();
        if (!xp?.emChefeMapa?.()) return false;
        xp.aguardar(() => !sorteioAberto() && !captchaDesde);
        status('concluindo chefe de progressão e coletando o baú antes dos favoritos');
        return true;
    }
    // 2.13.0: nos modos combinados a espera para em intervalos para vendas, ovos e poções,
    // do mesmo jeito que para pelo chefe. Antes nada disso rodava e a mochila e a banca enchiam.
    function manutencaoMista() {
        if (RT?.atividadeAtual() === 'evento') return false;
        if (!RT || comprando || captchaDesde || naArena() || sorteioAberto() || listaAberta()) return false;
        const xp = campoXP();
        if (xp?.ocupado?.()) return false;          // aguarda a fisgada, coleta, troca ou conserto
        if (!pode('manut-mista', 2000)) return false;
        const lista = faltando();
        if (lista.length && semOuroParaPocoes(lista) && pode('farm-sem-ouro', 60000)) { if (iniciarFarmSemOuro()) { xp?.interromper(); return true; } }
        // Em Chefes + Upar o motor do Upar já cuida de ovos e poções pela manutenção comum.
        if (RT.atividadeAtual() !== 'chefesXP') {
            if (cfg.comprarPocoes && lista.length && pode('compra', 12000)) {
                xp?.interromper();
                reporPocoes(lista);
                return true;
            }
            if (cfg.ovos && pode('ovos', 300000)) { xp?.interromper(); rodarOvos(); return true; }
        }
        if ((cfg.vendaLeilao || cfg.vendaFerreiro) && pode('vendas', Math.max(3, cfg.vendaIntervalo) * 60000)) { xp?.interromper(); rodarVendas(); return true; }
        return false;
    }
    function decidirIrParaDungeon() {
        const api = RT.agendaFavoritos;
        if (!api?.ler) return false;
        let agenda; try { agenda = api.ler(); } catch (_) { return false; }
        const d = RT.decidirChefesDungeon ? RT.decidirChefesDungeon(agenda, Date.now()) : { acao: 'consultar' };
        if (d.acao === 'chefe') { status('Chefes + Dungeon · aguardando: ' + d.motivo); return false; }
        if (d.acao !== 'dungeon') return false;
        try { api.fechar?.(); } catch (_) {}
        return RT.dgIniciar(d.motivo);
    }
    let buscaBaixaVida = null, proximaBaixaVida = 0;
    const ENTRADA_BAIXA_VIDA_KEY = 'arcBotEntradaBaixaVida';
    let entradaBaixaVida = null;
    try { entradaBaixaVida = JSON.parse(localStorage.getItem(ENTRADA_BAIXA_VIDA_KEY) || 'null'); } catch (e) {}
    function salvarEntradaBaixaVida(dados) {
        entradaBaixaVida = dados;
        try { localStorage.setItem(ENTRADA_BAIXA_VIDA_KEY, JSON.stringify(dados)); } catch (e) {}
        return dados;
    }
    function registrarEntradaBaixaVida(botao) {
        const chefe = identificarChefe(botao), linha = botao.closest('.wb-row, [data-boss-id], [data-boss], [data-bossid]');
        const hp = parseInt(txt(linha?.querySelector('.wb-pct')), 10);
        return salvarEntradaBaixaVida({ nome: chefe?.nome || 'Chefe T3/Evento', hp: Number.isFinite(hp) ? hp : null,
            estado: 'solicitada', solicitadaEm: Date.now() });
    }
    function nomeArenaChefe() {
        const hud = document.querySelector('#wbHud .wb-hud-name, .wb-hud-name');
        if (hud && visivel(hud) && txt(hud)) return txt(hud).split(',')[0].trim();
        const m = txt(document.querySelector('.rmp-mini')).match(/(?:Chefe|Boss)\s*·\s*(.+)$/i);
        return m ? m[1].split(',')[0].trim() : '';
    }
    function confirmarEntradaBaixaVida() {
        const entrada = entradaBaixaVida;
        if (!entrada || entrada.estado !== 'solicitada') return entrada;
        const agora = Date.now(), arena = nomeArenaChefe();
        const normal = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
        if (arena && normal(arena) === normal(entrada.nome)) {
            salvarEntradaBaixaVida({ ...entrada, estado: 'confirmada', confirmadaEm: agora });
            avisar('ARC · entrada T3/Evento confirmada', entrada.nome + (Number.isFinite(entrada.hp) ? ' · HP ' + entrada.hp + '%' : ''));
            status('entrada T3/Evento confirmada: ' + entrada.nome);
        } else if (agora - entrada.solicitadaEm >= 30000) {
            salvarEntradaBaixaVida({ ...entrada, estado: 'nao_confirmada', encerradaEm: agora });
            evento('T3/Evento · entrada em ' + entrada.nome + ' não confirmada em 30 s');
        }
        return entradaBaixaVida;
    }
    function botaoBaixaVida(limite = 80) {
        for (const linha of todos('#wbRows .wb-row.alive')) {
            const hp = parseInt(txt(linha.querySelector('.wb-pct')), 10), botao = linha.querySelector('.wb-join');
            if (Number.isFinite(hp) && hp < limite && visivel(botao) && !botao.disabled && !chefeIgnorado(botao) && !chefeForaDoHorario(botao)) return botao;
        }
        return null;
    }
    function iniciarBuscaBaixaVida() {
        if (!cfg.entrarBaixaVida || Date.now() < proximaBaixaVida) return false;
        buscaBaixaVida = 't3'; clicar(document.querySelector('.wb-tab-t3'));
        status('procurando T3/Evento com HP < 80%'); return true;
    }
    function continuarBuscaBaixaVida() {
        if (!buscaBaixaVida) return null;
        const botao = botaoBaixaVida(); if (botao) return botao;
        if (buscaBaixaVida === 't3') {
            buscaBaixaVida = 'ev'; clicar(document.querySelector('.wb-tab-ev'));
        } else {
            buscaBaixaVida = null; proximaBaixaVida = Date.now() + 5000;
            clicar(document.querySelector('.wb-tab-fav'));
        }
        return null;
    }
    function procurarEvento(xp) {
        const ev = document.querySelector('.wb-tab-ev');
        if (!ev) { status('aguardando a aba Evento carregar'); return; }
        if (!ev.classList.contains('on')) { clicar(ev); status('procurando chefe de Evento com HP < 90%'); return; }
        const entrar = botaoBaixaVida(90);
        if (!entrar) {
            status('aguardando chefe de Evento com HP < 90%');
            xp?.aguardar(() => cfg.entrarChefes && !naArena() && !sorteioAberto() && !captchaDesde &&
                !(listaAberta() && botaoBaixaVida(90)));
            return;
        }
        if (xp) { xp.interromper(); entradaXPAte = Date.now() + 7000; }
        clicar(entrar); entradas++;
        status('chefe de Evento com HP < 90%: entrando');
    }
    // 3.43.97: se a janela de Equipamento ficou aberta (ex.: venda perdeu o foco no meio),
    // ela cobre a lista de chefes e o clique em "Entrar"; fecha antes de tentar entrar.
    function fecharJanelaEquipamento() {
        if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return false;
        const r = document.querySelector('#rivOverlay');
        if (!r || !visivel(r)) return false;
        const x = todos('#rivOverlay .riv-x, #rivOverlay .riv-fechar').find(visivel) ||
            todos('#rivOverlay button').find((b) => visivel(b) && /^(?:✕|×|x|fechar)$/i.test(txt(b)));
        if (!x) return false;
        clicar(x);
        return true;
    }
    function procurarChefe() {
        if (!pode('busca', BUSCA_MS)) return;
        if (fecharJanelaEquipamento()) return;

        const xp = campoXP();
        xp?.acompanhar?.();
        if (xp?.podeConsultar && !xp.podeConsultar(listaAberta())) return;
        xp?.consultar?.();
        if (xp && Date.now() < entradaXPAte) return;
        // Chefes + Upar fora do horário escolhido: mesmo farm da espera, sem abrir a lista de chefes.
        if (xp && RT.procurarChefesAgora?.() === false) {
            buscaBaixaVida = null;
            proximaAberturaChefe = 0;
            fecharJanelaChefe();
            status('fora do horário dos chefes: só farm');
            xp.aguardar(() => !naArena() && !sorteioAberto() && !captchaDesde && RT.procurarChefesAgora() === false);
            return;
        }
        // Lista fechada enquanto o próximo chefe ainda demora: farma até a hora de reabrir.
        if (proximaAberturaChefe && Date.now() < proximaAberturaChefe) {
            fecharJanelaChefe(true);
            xp?.aguardar(() => cfg.entrarChefes && !naArena() && !sorteioAberto() && !captchaDesde &&
                Date.now() < proximaAberturaChefe);
            if (pode('status-espera-chefe', 5000)) {
                const seg = Math.max(1, Math.ceil((proximaAberturaChefe + LIBERTA_ENTRADA_MS - Date.now()) / 1000));
                status('próximo chefe liberta em ~' + seg + 's · farmando');
            }
            return;
        }
        if (proximaAberturaChefe && Date.now() >= proximaAberturaChefe) proximaAberturaChefe = 0;
        if (!listaAberta()) {
            if (visivel(document.querySelector('#wbList'))) { status('carregando a lista de chefes'); return; }
            if (xp?.navegando()) return;
            // CORRIGIDO (v1.1): existem dois botões "Abrir" com a classe mg-open;
            // o primeiro é o do Mercado de Valtor (Casa de Trocas). Agora pega só o do Chefe.
            // 3.43.97: o painel HUD novo (#panelWorldBoss) pode estar recolhido/oculto; o botão
            // "Abrir" continua no DOM mas sem tamanho na tela. Só clica em alvo visível.
            const qa = (sel) => typeof document.querySelectorAll === 'function' ? Array.from(document.querySelectorAll(sel)) : [];
            const abrir = qa('#btnWorldBoss, button.mg-open[title*="Chefe"]').find(visivel) ||
                (typeof document.querySelectorAll !== 'function' ? document.querySelector('#btnWorldBoss, button.mg-open[title*="Chefe"]') : null);
            if (abrir) {
                clicar(abrir);
                status('abrindo a lista de chefes');
                return;
            }
            const painel = document.querySelector('#panelWorldBoss');
            if (visivel(painel)) {
                const linha = Array.from(painel.querySelectorAll('#wbxStage .wbx-row, #wbxStage .wbx-ico, #wbxStage')).find(visivel);
                if (linha) {
                    clicar(linha);
                    status('abrindo a lista de chefes');
                    return;
                }
            }
            const menuAberto = visivel(document.querySelector('#rtpMenu'));
            if (!menuAberto) {
                const menuBtn = qa('button.rtp-menu').find(visivel);
                if (menuBtn) {
                    clicar(menuBtn);
                    status('abrindo a lista de chefes');
                    return;
                }
            }
            const chefes = qa('.rtp-chefes').find(visivel);
            if (chefes) {
                clicar(chefes);             // Menu > Chefes (quando o painel HUD está recolhido)
                status('abrindo o painel Chefes de Mundo');
            } else {
                status('aguardando o botão Chefes do Menu');
            }
            return;
        }
        if (RT?.atividadeAtual() === 'evento') { procurarEvento(xp); return; }

        const fav = abaFavoritos();
        if (!cfg.entrarBaixaVida && buscaBaixaVida) { buscaBaixaVida = null; clicar(fav); return; }
        if (fav && !fav.classList.contains('on') && !buscaBaixaVida) { clicar(fav); return; }

        const varrendo = buscaBaixaVida;
        const entrar = varrendo ? continuarBuscaBaixaVida() : botaoEntrar();
        if (entrar) {
            proximaAberturaChefe = 0;
            if (xp) {
                xp.interromper();
                entradaXPAte = Date.now() + 7000;
            }
            clicar(entrar);
            entradas++;
            if (varrendo) {
                const entrada = registrarEntradaBaixaVida(entrar);
                buscaBaixaVida = null;
                status('entrada solicitada: ' + entrada.nome + ' · aguardando arena');
            } else status('chefe favorito no campo: entrando');
        } else {
            if (!varrendo && iniciarBuscaBaixaVida()) return;
            // Chefe ainda preso por mais tempo (ou próximo nascimento): fecha a lista, agenda
            // a reabertura perto da libertação e volta a farmar em vez de reabrir a cada 2 s.
            if (!varrendo && listaAberta()) {
                const oportunidade = proximaOportunidadeChefe();
                if (oportunidade) {
                    proximaAberturaChefe = oportunidade.preso
                        ? Math.max(Date.now() + 400, oportunidade.fim - LIBERTA_ENTRADA_MS + 250)
                        : Math.max(Date.now() + 400, oportunidade.fim + 800);
                    fecharJanelaChefe(true);
                    xp?.aguardar(() => cfg.entrarChefes && !naArena() && !sorteioAberto() && !captchaDesde &&
                        (!listaAberta() || Date.now() < proximaAberturaChefe));
                    const seg = Math.max(1, Math.ceil((oportunidade.fim - Date.now()) / 1000));
                    if (pode('log-espera-chefe', 5000)) {
                        evento('Chefe preso liberta em ~' + seg + 's; volto a abrir a lista 10s antes');
                    }
                    status(oportunidade.preso
                        ? 'próximo chefe liberta em ~' + seg + 's · farmando até lá'
                        : 'próximo chefe nasce em ~' + seg + 's · farmando até lá');
                    return;
                }
                // Nenhum contador útil na lista: fecha e só confere de novo daqui a 30 s.
                proximaAberturaChefe = Date.now() + 30000;
                fecharJanelaChefe(true);
                xp?.aguardar(() => cfg.entrarChefes && !naArena() && !sorteioAberto() && !captchaDesde &&
                    (!listaAberta() || Date.now() < proximaAberturaChefe));
                status('sem chefe com entrada disponível · verifico de novo em ~30s');
                return;
            }
            if (xp) {
                xp.aguardar(() => cfg.entrarChefes && !naArena() && !sorteioAberto() && !captchaDesde && !buscaBaixaVida &&
                    (['chefesMineracao','chefesPesca'].includes(RT?.atividadeAtual()) ? !listaAberta() :
                        !(listaAberta() && (!abaFavoritos()?.classList.contains('on') || botaoEntrar()))));
                return;
            }
            // Chefes + Dungeon: sem favorito vivo nem nascendo em até 3 min, vai fazer uma Dungeon inteira.
            if (RT?.dgDisponivel?.() && RT.atividadeAtual() === 'globais' && decidirIrParaDungeon()) return;
            // Sem chefe disponível, confira o estoque de cada tipo separadamente.
            const lista = faltando();
            if (!cfg.comprarPocoes && cfg.farmarPocoes && lista.length && RT?.iniciarFarmPocoes?.()) return;
            if (lista.length && semOuroParaPocoes(lista) && pode('farm-sem-ouro', 60000) && iniciarFarmSemOuro()) return;
            if (cfg.comprarPocoes && lista.length && pode('compra', 12000)) { reporPocoes(lista); return; }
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
    const HISTORICO_CHEFES_MAX = 50;
    const relNovo = () => ({ inicio: Date.now(), chefesTotal: 0, chefes: [], premios: [], pocoes: { vida: 0, mana: 0, resistencia: 0 }, ouro: 0, lotes: 0, vendas: { leilao: 0, ferreiro: 0, lista: [] } });
    let rel = relNovo();
    try { const r = JSON.parse(localStorage.getItem('arcBotRel') || 'null'); if (r && r.inicio) rel = Object.assign(relNovo(), r); if (!rel.vendas || !rel.vendas.lista) rel.vendas = { leilao: 0, ferreiro: 0, lista: [] }; } catch (e) {}
    rel.chefesTotal = Math.max(rel.chefes.length, Number.isSafeInteger(rel.chefesTotal) && rel.chefesTotal >= 0 ? rel.chefesTotal : 0);
    rel.chefes = rel.chefes.slice(-HISTORICO_CHEFES_MAX);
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
        const nome = nomeArenaChefe() || '?';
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
        rel.chefesTotal++;
        rel.chefes.push(lutaAtual);
        if (rel.chefes.length > HISTORICO_CHEFES_MAX) rel.chefes.shift();
        salvarRel();
        lutaAtual = null;
    }

    // lê as mensagens novas do chat do jogo (prêmios e poções usadas)
    // v1.5: o jogo tem DUAS cópias do chat na página (uma escondida) e pode redesenhar mensagens antigas.
    // Por isso cada mensagem é identificada pelo TEXTO (que já vem com a hora), não pelo elemento:
    // assim nada é contado duas vezes nem avisado em dobro.
    const vistas = new WeakSet();
    const textosVistos = new Set();
    let proximaLimpezaChat = 3000;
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
                if (rel.premios.length > 300) rel.premios.shift();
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
        if (textosVistos.size > proximaLimpezaChat) {
            textosVistos.clear();
            document.querySelectorAll('.fc-msg.sys').forEach((m) => textosVistos.add((m.textContent || '').replace(/\s+/g, ' ').trim()));
            proximaLimpezaChat = Math.max(3000, textosVistos.size + 1000);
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
        // 3.38.0: sem a frase em lugar nenhum da página, pula a varredura elemento por elemento.
        const aviso = RE_QUEDA.test(document.body?.textContent || '') && Array.from(document.querySelectorAll('div,span,p,h1,h2,h3,b')).find((e) => {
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
    const NORMAL = /^(aguardando um chefe|lutando|parado|na arena|poções repostas|comprando|poções acabando|vendendo|cuidando dos ovos|entrada em chefes desligada|captcha|Mineração|Pescaria|Aguardando favorito|Favorito nasceu|Somente World Boss)/;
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
    const proibido = (el) => !el || PROIBIDO.test((el.textContent || '').trim() + ' ' + (el.title || '') + ' ' + (el.getAttribute && el.getAttribute('aria-label') || ''));
    function dispensarCupom(doc){
        const janela=doc.querySelector?.('#cupBox .cup-win');
        const janelas=janela && visivel(janela) ? [janela] :
            doc.querySelectorAll('dialog[open],[role="dialog"],[aria-modal="true"]');
        for(const el of janelas){
            if(!visivel(el)||el.closest('#arcbot'))continue;
            const oficial=el===janela;
            if(!oficial && !POPUPS.test(el.getAttribute('aria-label')||''))continue;
            const fechar=Array.from(el.querySelectorAll('button,[role="button"]')).find(b=>{
                if(!visivel(b)||b.disabled||proibido(b)||b.getAttribute('aria-disabled')==='true')return false;
                if(oficial && b.matches('button.cup-x'))return true;
                return [txtC(b),b.title,b.getAttribute('aria-label')].some(v=>/^(?:fechar(?: cupom)?|×|✕|✖|x)$/i.test((v||'').trim()));
            });
            if(!fechar)continue;
            VTAHK.clique(fechar);
            setTimeout(()=>{
                if(!el.isConnected||!visivel(el))evento('Fechei o Cupom Relâmpago');
            },300);
            return true;
        }
        return false;
    }
    // 3.43.40: a janela "Mercador de Skins · Roleta" (#rskBox) aparece sozinha (evento/giro grátis)
    // e fica por cima das outras janelas, travando os cliques do bot. Fecha pelo ✕ (.rk-x);
    // enquanto a roleta está girando o jogo ignora o fechar, então tenta de novo no próximo ciclo.
    function dispensarMercadorSkins(doc) {
        const box = doc.querySelector?.('#rskBox');
        if (!box || !visivel(box)) return false;
        const x = box.querySelector('.rk-x');
        if (!x || !visivel(x)) return false;
        VTAHK.clique(x);
        setTimeout(() => {
            if ((!box.isConnected || !visivel(box)) && pode('log-mercador', 8000)) evento('Fechei o Mercador de Skins');
        }, 450);
        return true;
    }
    // ARC 5.6: janela do Morvo (máscaras/montarias/skins, #panelSkins dentro do city modal) fica por
    // cima do campo e prende os cliques. Fecha pelo X do slot.
    function dispensarMorvo(doc) {
        try {
            const box = doc.querySelector?.('#panelSkins');
            if (!box || !visivel(box)) return false;
            const slot = (box.closest && box.closest('.city-slot')) || doc.querySelector('.city-slot[data-panel="panelSkins"]');
            const x = (slot && slot.querySelector('.up-city-close')) || doc.querySelector('.city-slot[data-panel="panelSkins"] .up-city-close');
            if (!x || !visivel(x)) return false;
            clicar(x);
            setTimeout(() => {
                if ((!box.isConnected || !visivel(box)) && pode('log-morvo', 8000)) evento('Fechei o Morvo (montaria/skins)');
            }, 450);
            return true;
        } catch (_) { return false; }
    }
    // 3.44.5: o Grimório (#grimTela) aberto cobre o jogo inteiro ( inclusive o Menu e o painel do bot)
    // e travava a Evolução de Tier, o teleporte e o farm. Fecha pelo ✕ (.gr-x).
    function dispensarGrimorio(doc) {
        const box = doc.querySelector?.('#grimTela');
        if (!box || !visivel(box)) return false;
        const x = box.querySelector('.gr-x');
        if (!x || !visivel(x)) return false;
        VTAHK.clique(x);
        setTimeout(() => {
            if ((!box.isConnected || !visivel(box)) && pode('log-grimorio', 8000)) evento('Fechei o Grimório');
        }, 450);
        return true;
    }
    // ARC 5.6: aviso de atualização (#patchOverlay) aparece uma vez por versão e cobre o jogo;
    // o aviso de aba descartada (#arcAbaDescartada) e o perfil (#arcPerfil) também precisam fechar.
    function dispensarAvisosNovos(doc) {
        try {
            const patch = doc.getElementById('patchOverlay');
            if (patch && !patch.hidden && visivel(patch)) {
                const ok = patch.querySelector('.patch-ok') || Array.from(patch.querySelectorAll('button')).find((b) => visivel(b));
                if (ok && visivel(ok)) { clicar(ok); evento('Fechei o aviso de atualização'); return true; }
            }
            // ARC 5.6: aviso de teto diário de Presa da Caçada ("Entendi") cobre o centro da tela.
            const presa = doc.getElementById('presaCapBox');
            if (presa && visivel(presa)) {
                const ok = presa.querySelector('#presaCapOk') || Array.from(presa.querySelectorAll('button')).find((b) => visivel(b));
                if (ok && visivel(ok)) { clicar(ok); evento('Fechei o aviso de teto diário de Presa'); return true; }
            }
            // ARC 5.6: avisos de atualização do servidor (contagem/“Atualizando agora”).
            const upd = doc.querySelector('.arcUpdAvBox');
            if (upd && visivel(upd)) {
                const botoes = Array.from(upd.querySelectorAll('button')).filter(visivel);
                const ok = botoes.find((b) => /Agora n[ãa]o/i.test(b.innerText || b.textContent || '')) ||
                    botoes.find((b) => /Entendi|mesmo assim|^OK$/i.test((b.innerText || b.textContent || '').trim())) || botoes[0];
                if (ok) { clicar(ok); evento('Fechei o aviso de atualização do servidor'); return true; }
            }
            // ARC 5.6: janela da Sobrevivência (Rhea) aberta cobre o campo e prende os cliques do bot.
            const sob = doc.getElementById('sobWin');
            if (sob && visivel(sob)) {
                const x = sob.querySelector('.sob-x');
                if (x && visivel(x)) { clicar(x); evento('Fechei a janela Sobrevivência'); return true; }
            }
            const desc = doc.getElementById('arcAbaDescartada');
            if (desc && visivel(desc)) {
                const ok = Array.from(desc.querySelectorAll('button')).find((b) => visivel(b) && /Ok,\s*entendi/i.test((b.innerText || b.textContent || '').trim()));
                if (ok) { clicar(ok); evento('Fechei o aviso de aba descartada'); return true; }
            }
            const perfil = doc.getElementById('arcPerfil');
            if (perfil && visivel(perfil)) {
                const x = perfil.querySelector('.pf-x');
                if (x && visivel(x)) { clicar(x); evento('Fechei o perfil aberto'); return true; }
            }
        } catch (_) {}
        return false;
    }
    function fecharPopups() {
        if(!cfg.ligado||captchaDesde||!pode('fechar-cupom',500))return;
        try {
            // 3.43.149/153: "Monitor de FPS" (.pfm-raiz) aberto por engano cobre botões do jogo.
            // O X abre ".pfm-modal" (Desligar o monitor?); confirma "Desligar e apagar" para fechar de vez.
            const pfmModal = [...document.querySelectorAll('.pfm-modal')].find(visivel);
            if (pfmModal) {
                const sim = pfmModal.querySelector('button[data-m="sim"], button[data-m="ok"]') || pfmModal.querySelector('button[data-m]');
                if (visivel(sim)) { sim.click(); evento('Fechei o monitor de FPS'); return; }
            }
            const pfm = document.querySelector('.pfm-raiz');
            if (visivel(pfm)) {
                // 3.43.154: fecha pelo DOM (ARC_PERF.desligar) em vez de clique físico em loop no modal.
                try { if (globalThis.ARC_PERF?.ligado?.()) { globalThis.ARC_PERF.desligar(true); evento('Fechei o monitor de FPS'); return; } } catch (_) {}
                const x = pfm.querySelector('[data-a="fechar"]');
                if (visivel(x)) { x.click(); evento('Fechei o monitor de FPS'); return; }
            }
            // 3.43.158: tela de Equipamento/Mochila esquecida aberta por outra rotina é fechada.
            if (!comprando) {
                const eq = document.getElementById('rivOverlay');
                if (visivel(eq)) {
                    const x = todos('#rivOverlay .riv-x, #rivOverlay .riv-fechar').find(visivel) ||
                        todos('#rivOverlay button').find((e) => visivel(e) && /^(?:✕|×|x|fechar)$/i.test(txtV(e)));
                    if (x) { try { x.click(); } catch (_) {} }
                    try { globalThis.ARC_RIV?.fechar?.(); } catch (_) {}
                    return;
                }
            }
            if(dispensarAvisosNovos(document))return;
            if(dispensarGrimorio(document))return;
            if(dispensarMorvo(document))return;
            if(dispensarMercadorSkins(document))return;
            if(dispensarCupom(document))return;
            // 3.43.67: "Próximo mapa liberado: ..." (Ir agora / Agora não) ficava por cima do mapa e travava o spot.
            const cfm = document.getElementById('cfmBox');
            if (visivel(cfm) && /(?:pr[óo]ximo\s+)?mapa\s+liberado/i.test((cfm.innerText || cfm.textContent || '').replace(/\s+/g, ' '))) {
                const nao = cfm.querySelector('#cfmNo') || Array.from(cfm.querySelectorAll('button')).find((b) => visivel(b) && /Agora n[ãa]o/i.test(b.innerText || b.textContent || ''));
                if (nao && visivel(nao)) { clicar(nao); evento('próximo mapa liberado: cliquei em Agora não'); return; }
            }
            // Aviso de montaria ("Escolha a sua montaria" / "Você precisa ter uma montaria"): cancela
            // em "Agora não" para não abrir o Morvo no meio do farm.
            if (visivel(cfm) && /(escolha a sua montaria|precisa ter uma montaria|no morvo, aba montarias)/i.test((cfm.innerText || cfm.textContent || '').replace(/\s+/g, ' '))) {
                const nao = cfm.querySelector('#cfmNo') || Array.from(cfm.querySelectorAll('button')).find((b) => visivel(b) && /Agora n[ãa]o/i.test(b.innerText || b.textContent || ''));
                if (nao && visivel(nao)) { clicar(nao); evento('Fechei o aviso de montaria (Agora não)'); return; }
            }
            for(const f of document.querySelectorAll('iframe')){
                try{if(f.contentDocument&&dispensarCupom(f.contentDocument))return;}catch{}
            }
        }catch(e){console.warn('[ARC bot] Falha ao fechar cupom',e);}
    }

    // ===================== OVOS (V → Fox → Chocar) =====================
    // A cada 5 min: até 6 ovos prontos e até 6 novos por visita. Não usa acelerar (custa).
    const OVOS_POR_RODADA = 6;
    const txt = (e) => (e ? (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim() : '');
    const log = (m) => evento(m);
    const ovosInfo = { estoque: null, chocando: '', ultimo: '', em: 0 };
    const manutencaoPermitida = () => cfg.ligado && !captchaDesde && !naArena() && !sorteioAberto();
    // 3.43.145: na Enseada dos Pescadores o menu Serviços não tem o Magnus; abrir a manutenção
    // (compra de poções/ovos) depois de fisgar interrompia a pescaria e a loja falhava.
    const naEnseadaPescaria = () => {
        try { if (document.querySelector('#vtCampo')?.contentWindow?.VT_MAPA?.nome === 'pescaria') return true; } catch (_) {}
        return /Enseada dos Pescadores/i.test(document.querySelector('.rmp-mini')?.innerText || '');
    };
    async function cuidarDosOvos() {
        if (!cfg.ovos || !manutencaoPermitida()) return false;
        const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
        const tecla = (k, c) => { if (typeof globalThis.VTAHK?.tecla === 'function') VTAHK.tecla(k, c); };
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

    // 3.43.14: vendas também na manutenção do Upar, do farm de poções e da Dungeon, fora dos modos de Chefes.
    // Antes só rodarVendas rodava nos modos de Chefes; no Upar o ouro não subia e as habilidades ficavam sem compra.
    function checarVendas() {
        if (!cfg.ligado || comprando || captchaDesde || naArena() || sorteioAberto() || listaAberta() || RT?.emEncontro?.()) return false;
        if (!(cfg.vendaLeilao || cfg.vendaFerreiro)) return false;
        if (!pode('vendas', Math.max(3, +cfg.vendaIntervalo || 10) * 60000)) return false;
        rodarVendas();
        return true;
    }
    function checarServicos() {
        if (comprando) return true;
        if (naEnseadaPescaria()) return false;
        if (!RT?.farmPocoesForcado?.() && checarCompraPocoes()) return true;
        if (RT?.atividadeAtual?.() === 'pocoes' && checarVendas()) return true;
        if (!cfg.ovos || !manutencaoPermitida() || RT?.emEncontro() || listaAberta() || !pode('ovos', 300000)) return false;
        if (RT?.atividadeAtual() === 'chefesMineracao') campoXP()?.interromper();
        rodarOvos();
        return true;
    }
    async function rodarOvos() {
        comprando = true;               // pausa o laço enquanto mexe no Estábulo
        try { status('cuidando dos ovos (Fox)'); await cuidarDosOvos(); }
        catch (e) { if (e.name !== 'ArcPausa') console.error('[ARC bot] ovos', e); }
        finally { comprando = false; }
    }

    // ===================== CAÇADA (v1.8) =====================
    // Mantém a Caçada (ondas) sempre rodando: a cada 1 min, fora do chefe, confere se ela está ativa.
    // Parada/falhou → liga de novo no continente mais alto liberado, na maior dificuldade liberada.
    // Passou da onda 30 → recomeça na próxima dificuldade (se já liberou).
    const DIFS_CAC = ['Normal', 'Veterano', 'Elite', 'Pesadelo', 'Calamidade', 'Apocalipse'];
    const metaCacadaNv = () => {
        try { const m = +window.ARC_CACA_NV?.meta?.(); if (Number.isFinite(m) && m > 0) return m; } catch (_) {}
        return 30; // ARC 5.6: 30 ondas por mapa/nível para concluir e liberar o próximo
    };
    const paineisCac = () => ['panelHunt', 'panelMapa'].map((id) => document.getElementById(id)).filter(Boolean);
    const txtC = (e) => (e ? (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim() : '');
    const cac = { ativa: false, dif: '', onda: 0, semSubir: {}, chefeMarca: '', chefeDesde: 0, falhas: 0, cedo: {}, teto: 6, tetoAte: 0, naoLiberada: {} };
    const resultadoCac = () => {
        const b = document.getElementById('btnHuntAgain');
        return b && visivel(b) ? b : null;
    };
    function lerCac() {
        if (resultadoCac()) return { ativa: false, encerrada: true };
        // 3.43.63: a Caçada também roda numa janela flutuante/recolhida (fora de #panelHunt visível).
        // O jogo usa .char-arena/.boss-hud/.fish-hud dentro de #panelHunt para indicar Caçada ativa;
        // reconhecer isso evita clicar em "Caçada" de novo e repetir o aviso "Você já está numa caçada".
        const emJogo = document.querySelector('#panelHunt .char-arena, #panelHunt .boss-hud, #panelHunt .fish-hud');
        // 3.43.25: o painel da Caçada fechado guarda o botão "Parar caçada" no DOM. Contar botão
        // oculto como Caçada ativa fazia o bot reabrir o painel para sempre em preparando Caçada.
        const ps = paineisCac().filter((p) => visivel(p) || (!!emJogo && p.id === 'panelHunt'));
        const t = ps.map(txtC).join(' ');
        const bts = ps.flatMap((p) => Array.from(p.querySelectorAll('button')));
        // ARC 5.6: a Caçada pode estar na janela flutuante #huntSolto; o botão visível fica lá.
        const soltos = Array.from(document.querySelectorAll('#huntSolto button, .vlb-ctl .vlb-parar'));
        const todosBotoes = [...bts, ...soltos];
        const parar = todosBotoes.find((b) => /Parar caçada/i.test(txtC(b)) && visivel(b)) || bts.find((b) => /Parar caçada/i.test(txtC(b)));
        const desistir = todosBotoes.find((b) => /^Desistir$/i.test(txtC(b)) && visivel(b)) || bts.find((b) => /^Desistir$/i.test(txtC(b)));
        const m = t.match(/·\s*(Normal|Veterano|Elite|Pesadelo|Calamidade|Apocalipse)\s*·\s*Onda\s*(\d+)/);
        const chefe = /^Chefe\s*—/.test(t) && !!desistir;
        return { ativa: !!m || !!parar || chefe || !!emJogo, chefe, parar, desistir, dif: m ? m[1] : '', onda: m ? +m[2] : 0 };
    }
    function fecharCac() {
        // 3.43.81: o painel "Caçada encerrada" atual usa #panelHunt.hunt-solto .hs-x.
        const x = document.querySelector('#panelHunt.hunt-solto .hs-x') || document.querySelector('.up-city-close');
        if (visivel(x) && paineisCac().some(visivel) && !lerCac().chefe) VTAHK.clique(x);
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
    // A preferência salva vale fora da Dungeon, inclusive depois de uma troca pela agenda.
    const emDungeon = () => RT?.atividadeAtual() === 'dungeon' || RT?.modoBase?.() === 'diarias' || RT?.config?.modo === 'dungeon' ||
        (RT?.config?.modo === 'rotina' && RT.config.rotinaAtividade === 'dungeon');
    const cacadaHabilitada = () => cfg.cacada && !emDungeon();
    async function ligarCac(forcarMapa = false) {
        if (!cacadaHabilitada() || !manutencaoPermitida()) return false;
        if (!paineisCac().some(visivel)) {
            // 3.43.61: no HUD atual o item Caçada só fica visível com o Menu de Funções aberto.
            const selCacada = '.rtp-it[data-k="cacada"], .rtp-it.rtp-cacada';
            let btnCac = document.querySelector(selCacada);
            if (!visivel(btnCac)) {
                const menu = todos('button.rtp-menu').find(visivel);
                if (menu) { clicar(menu); await espera(700); }
                for (let i = 0; i < 4 && !visivel(btnCac); i++) { await espera(300); btnCac = document.querySelector(selCacada); }
            }
            if (btnCac && visivel(btnCac)) clicar(btnCac);
            await espera(1000);
            // 3.43.80: o Menu de Funções servia só para achar o item Caçada; se continuar aberto, cobre
            // o mapa e o bot achava que "a lista de mapas não abriu", ficando preso sem trocar de mapa.
            // 3.43.82: o botão rtp-menu fica coberto pelo painel aberto; fecha pelo X (#rtpMenu .rml-x).
            const menuAberto = document.querySelector('#rtpMenu .rml-x') || document.querySelector('button.rtp-menu.is-on');
            if (menuAberto && visivel(menuAberto)) { clicar(menuAberto); await espera(450); }
        }
        const novamente = resultadoCac();
        if (novamente && cacadaHabilitada() && manutencaoPermitida()) {
            if (novamente.disabled) return false;
            // Ao concluir/trocar de mapa, volta à escolha do mapa em vez de repetir a mesma dificuldade.
            if (forcarMapa) {
                const voltar = document.getElementById('btnBackMap');
                if (voltar && visivel(voltar)) { clicar(voltar); await espera(900); }
            } else if (Date.now() >= cac.tetoAte && (!cfg.cacadaDif || !cac.dif || DIFS_CAC[cfg.cacadaDif - 1] === cac.dif)) {
                evento('Caçada encerrada. Tentando retomar a mesma dificuldade.');
                clicar(novamente);
                for (let i = 0; i < 8; i++) {
                    await espera(500);
                    if (!cacadaHabilitada() || !manutencaoPermitida()) return false;
                    const atual = lerCac();
                    if (atual.ativa) {
                        Object.assign(cac, { ativa: true, onda: atual.onda, dif: atual.dif || cac.dif });
                        evento('Caçada retomada' + (atual.dif ? ' em ' + atual.dif : '') + ' · onda ' + (atual.onda || 'inicial'));
                        fecharCac();
                        return true;
                    }
                }
                evento('Caçada sem confirmação após 4 s. Vou verificar novamente.');
                return false;
            }
            const voltar = document.getElementById('btnBackMap');
            if (!voltar || !visivel(voltar)) return false;
            clicar(voltar); await espera(900);
        }
        // continente mais alto que tenha dificuldade liberada
        for (let k = 4; k >= 1; k--) {
            if (!cacadaHabilitada() || !manutencaoPermitida()) break;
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
            if (!cacadaHabilitada() || !manutencaoPermitida()) break;
            clicar(cacar); await espera(1500);
            const st = lerCac();
            if (st.ativa) Object.assign(cac, { ativa: true, dif: st.dif, onda: st.onda });
            evento(st.ativa ? 'Caçada ligada em ' + (st.dif || DIFS_CAC[+alvo.dataset.nv - 1]) : 'Caçada sem confirmação de início');
            fecharCac();
            return st.ativa;
        }
        fecharCac();
        return false;
    }
    async function cuidarDaCacada() {
        if (!cacadaHabilitada() || !manutencaoPermitida()) return false;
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
        const pararVisivel = () => {
            const cands = [st.parar, ...Array.from(document.querySelectorAll('#huntSolto .hs-parar, #panelHunt #btnHuntStop, #panelMapa #btnHuntStop, .vlb-ctl .vlb-parar'))];
            return cands.find((b) => b && visivel(b)) || st.parar;
        };
        // v2.2: está numa dificuldade diferente da escolhida no painel → troca
        const escolhida = cfg.cacadaDif ? DIFS_CAC[cfg.cacadaDif - 1] : '';
        if (escolhida && st.dif && st.dif !== escolhida && !cac.naoLiberada[escolhida] && pararVisivel()) {
            clicar(pararVisivel()); await espera(1500);
            cac.ativa = false;
            await ligarCac(true);
            const nova = lerCac().dif;
            if (nova && nova !== escolhida) { cac.naoLiberada[escolhida] = true; evento(`${escolhida} ainda não liberou; fiquei em ${nova}`); }
            return true;
        }
        // ARC 5.6: cada mapa/nível conclui ao atingir o meta de ondas (30 por padrão) e libera o próximo.
        // Antes o bot só trocava com >30 ondas, não recarregava os níveis e marcava "semSubir" para
        // sempre quando o próximo ainda não aparecia; ficava preso no mesmo mapa (ex.: Elite 114 ondas).
        const meta = metaCacadaNv();
        let nvAtual = null;
        try { nvAtual = window.ARC_CACA_NV?.atual?.() || null; } catch (_) {}
        const concluiu = st.onda >= meta || !!(nvAtual && nvAtual.nome === st.dif && (nvAtual.feito || +nvAtual.onda >= meta));
        const esperaSubir = Number(cac.semSubir[st.dif] || 0);
        if (!cfg.cacadaDif && concluiu && idx >= 0 && idx < 5 && Date.now() >= esperaSubir && pararVisivel() && !(Date.now() < cac.tetoAte)) {
            clicar(pararVisivel());
            await espera(1200);
            // Se a janela pedir confirmação para parar, confirma.
            const cfm = document.getElementById('cfmBox');
            if (visivel(cfm) && /(parar|encerrar|interromper).*ca[çc]ada/i.test(txtC(cfm))) {
                const sim = cfm.querySelector('#cfmYes');
                if (sim && visivel(sim)) { clicar(sim); await espera(500); }
            }
            cac.ativa = false;
            // Recarrega os níveis do ARC 5.6 antes de escolher o próximo mapa (o cache pode estar antigo).
            try { await Promise.race([window.ARC_CACA_NV?.carrega?.(true), espera(1500)]); } catch (_) {}
            await ligarCac(true);
            const nova = lerCac().dif;
            if (nova && nova === st.dif) {
                cac.semSubir[st.dif] = Date.now() + 60000; // tenta de novo em 1 min; não fica preso para sempre
                evento(`${st.dif}: mapa concluído, mas o próximo ainda não abriu; tento de novo em 1 min`);
            } else if (nova) {
                delete cac.semSubir[st.dif];
                evento(`Caçada: mapa ${st.dif} concluído; seguindo para ${nova}`);
            }
            return true;
        }
        return false;
    }
    let cuidandoOndas = false;
    async function rodarCacada() {
        if (!cacadaHabilitada() || comprando) return;
        cuidandoOndas = true;
        comprando = true;               // pausa o laço enquanto mexe na janela da Caçada
        try { await cuidarDaCacada(); } catch (e) { if (e.name !== 'ArcPausa') console.error('[ARC bot] caçada', e); } finally {
            cuidandoOndas = false; comprando = false;
            // Se não conseguiu deixar a Caçada ativa (ex.: HUD ainda carregando), tenta de novo em 10 s em vez de 60 s.
            if (cacadaHabilitada() && !lerCac().ativa) ultimo['cacada'] = Date.now() - 50000;
        }
    }

    // ===================== VENDAS (v2.0) =====================
    // Enquanto espera chefe: anuncia no Valtor (por OURO) T2 Épico/Lendário e T3 Épico de Categoria A/B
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
        return { id, rar: rar || '', cat: cat || '', classes, nome: d ? d.name : id, tier: Number(d?.tier) || 0,
            noSell: !!(d && (d.noSell || d.semTroca)), equip: String(pbid).includes('#') };
    }
    const PERFIS_VENDAS_KEY = 'arcBotVendasPerfisV1';
    let perfisVendas = {};
    try { const salvo = JSON.parse(localStorage.getItem(PERFIS_VENDAS_KEY) || '{}'); if (salvo && typeof salvo === 'object' && !Array.isArray(salvo)) perfisVendas = salvo; } catch (e) {}
    function nickVendas() {
        try { return String(JOGO.ArcChar?.get?.()?.nick || JOGO.ARC_PLAZA?.me?.()?.nick || '').trim().toLowerCase(); }
        catch (e) { return ''; }
    }
    function perfilVendaAtual() {
        const nick = nickVendas(), salvo = perfisVendas[nick];
        if (salvo === 'tiers' || salvo === 'tradicional') return salvo;
        return nick === 'caio' ? 'tiers' : 'tradicional';
    }
    function definirPerfilVendas(perfil) {
        const nick = nickVendas();
        if (!nick || !['tiers', 'tradicional'].includes(perfil)) return false;
        perfisVendas[nick] = perfil;
        try { localStorage.setItem(PERFIS_VENDAS_KEY, JSON.stringify(perfisVendas)); } catch (e) {}
        pulados.clear();
        return true;
    }
    function destinoVenda(it, perfil = perfilVendaAtual()) {
        const ab = /^[AB]$/.test(it.cat);
        if (perfil !== 'tiers') {
            if (ab && ['RARO', 'ÉPICO', 'LENDÁRIO'].includes(it.rar)) return 'leilao';
            return it.rar === 'COMUM' ? 'ferreiro' : 'guardar';
        }
        if (it.tier === 3 && it.rar === 'LENDÁRIO' && ab) return 'guardar';
        if (ab && ((it.tier === 2 && ['ÉPICO', 'LENDÁRIO'].includes(it.rar)) || (it.tier === 3 && it.rar === 'ÉPICO'))) return 'leilao';
        return 'ferreiro';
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
    // "2740.29", "2.740", "2.740,29" e "12539.5" → número.
    function numeroBR(texto) {
        let t = String(texto || '').replace(/[^\d.,-]/g, '');
        if (!t) return NaN;
        if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
        else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
        return parseFloat(t);
    }
    // ---------- 2.13.0: manutenção da banca do Valtor ----------
    // Lê cada anúncio da Minha Banca: preço, média do jogo em ouro, diferença e tempo até voltar pelo Correio.
    function lerBanca(p) {
        return todos('.rmk-row.own', p).map(r => {
            const avg = txtV(r.querySelector('.mk2-avg'));
            const tempo = txtV(r.querySelector('.rmk-c-tempo small'));
            const d = +(tempo.match(/(\d+)\s*d/)?.[1] || 0), h = +(tempo.match(/(\d+)\s*h/)?.[1] || 0), mi = +(tempo.match(/(\d+)\s*min/)?.[1] || 0);
            const restaH = /volta em/i.test(tempo) ? d * 24 + h + mi / 60 : NaN;
            return {
                el: r, nome: txtV(r.querySelector('.rmk-nome b')) || '?',
                preco: numeroBR(txtV(r.querySelector('.rmk-preco b'))),
                media: numeroBR(avg.match(/m[ée]dia\s*([\d.,]+)/i)?.[1]),
                pct: +(avg.match(/([+-]\d+)\s*%/)?.[1] ?? NaN),
                restaH, anunciadoH: Number.isFinite(restaH) ? Math.max(0, 7 * 24 - restaH) : NaN,
                cancelar: r.querySelector('[data-rcancel]'), renovar: r.querySelector('[data-rrenova]'),
            };
        });
    }
    // 3.38.1: anúncios cancelados nesta rodada; voltam à venda antes dos outros itens da mochila.
    let canceladosAgora = [];
    // O nome na banca é o do item com a raridade no fim ("Cajado Sombrio Épico").
    function ehCancelado(nomes, it) {
        const rar = RAR_NOME[it.rar] || '';
        return nomes.some((n) => n === it.nome || (rar && n === it.nome + ' ' + rar));
    }
    // Decide o que fazer com cada anúncio. Função pura para testes.
    function planejarBanca(itens, { max = 20, dias = 2, limite = 3, mochilaCheia = false } = {}) {
        const cancelar = [], renovar = [];
        const vale = (x) => Number.isFinite(x.preco) ? x.preco : 0;
        if (!mochilaCheia) {
            // 1. Preço errado: muito abaixo da média. 3.38.0: anúncios acima da média não são mais cancelados
            //    por preço (escolha do jogador); só saem como encalhados, com a banca cheia.
            for (const x of itens) {
                if (Number.isFinite(x.pct) && x.pct <= -30) cancelar.push({ ...x, motivo: `${x.pct}% da média` });
            }
            // 2. Banca cheia: libera os encalhados há mais de N dias, do menor valor para o maior.
            if (itens.length >= max) {
                const encalhados = itens.filter(x => !cancelar.some(c => c.el === x.el) && x.anunciadoH >= dias * 24)
                    .sort((a, b) => vale(a) - vale(b));
                for (const x of encalhados) cancelar.push({ ...x, motivo: `${Math.floor(x.anunciadoH / 24)} dias sem vender` });
            }
        }
        // 3. Perto de voltar pelo Correio e com preço competitivo: renova.
        for (const x of itens) {
            if (cancelar.some(c => c.el === x.el)) continue;
            if (x.restaH < 24 && (!Number.isFinite(x.pct) || x.pct < 5)) renovar.push(x);
        }
        // Os mais baratos primeiro, abrindo espaço para lendários e categoria A.
        cancelar.sort((a, b) => (a.pct <= -30 ? -1e12 : 0) + vale(a) - ((b.pct <= -30 ? -1e12 : 0) + vale(b)));
        return { cancelar: cancelar.slice(0, Math.max(0, limite)), renovar };
    }
    function mochilaQuaseCheia() {
        const b = Array.from(document.querySelectorAll('.rtp-mochila[title]')).find((x) => /\d+%/.test(x.title || ''));
        const m = b && (b.title || '').match(/(\d+)%/);
        return !!m && +m[1] >= 95;
    }
    async function cuidarDaBanca(p) {
        if (!cfg.bancaAuto) return 0;
        const itens = lerBanca(p);
        if (!itens.length) return 0;
        const max = +(txtV(p).match(/Minha Banca \(\d+\/(\d+)\)/)?.[1] || 20);
        const plano = planejarBanca(itens, { max, dias: Math.max(1, +cfg.bancaDias || 2), limite: Math.max(0, Math.trunc(+cfg.bancaMaxCancel || 0)), mochilaCheia: mochilaQuaseCheia() });
        // Não repete o mesmo item em 24 h, para não entrar em ciclo de cancelar e reanunciar.
        let memoria = {};
        try { memoria = JSON.parse(localStorage.getItem('arcBotBancaCancelados') || '{}') || {}; } catch (_) {}
        const agora = Date.now();
        for (const k of Object.keys(memoria)) if (!(agora - memoria[k] < 86400000)) delete memoria[k];
        plano.cancelar = plano.cancelar.filter(x => !memoria[x.nome + '|' + x.preco] && !memoria['n|' + x.nome]);
        let feitos = 0;
        const confirmar = async (re) => {
            const box = document.getElementById('cfmBox');
            if (visivel(box) && re.test(txtV(box))) { clicar(document.getElementById('cfmYes')); await espera(700); }
        };
        for (const x of plano.cancelar) {
            if (chefeChamando()) return feitos;
            if (!x.cancelar || !x.el.isConnected) continue;
            clicar(x.cancelar); await espera(900);
            await confirmar(/cancel|devolv|retir|remov/i);
            memoria['n|' + x.nome] = Date.now();
            try { localStorage.setItem('arcBotBancaCancelados', JSON.stringify(memoria)); } catch (_) {}
            evento(`Valtor: cancelei ${x.nome} (${num(x.preco)} ouro · ${x.motivo}); volta a ser anunciado pelo preço atual`);
            canceladosAgora.push(x.nome);
            feitos++;
        }
        for (const x of plano.renovar) {
            if (chefeChamando()) return feitos;
            if (!x.renovar || !x.el.isConnected) continue;
            clicar(x.renovar); await espera(900);
            await confirmar(/renov/i);
            evento(`Valtor: renovei ${x.nome} (${num(x.preco)} ouro)`);
            feitos++;
        }
        if (feitos) await espera(600);
        return feitos;
    }
    function precoTabela(it) {
        const lend = it.rar === 'LENDÁRIO';
        if (it.cat === 'A') return lend ? cfg.precoALend : cfg.precoA;
        return lend ? cfg.precoBLend : cfg.precoB;
    }
    // 3.44.0: preco digitado com clique + teclado fisico (AHK). Sem fallback direto de valor.
    const setValor = async (inp, v, espera = ms => new Promise(r => setTimeout(r, ms))) => {
        if (typeof globalThis.VTAHK?.clique !== 'function' || typeof globalThis.VTAHK?.digitar !== 'function') return false;
        const okClique = await VTAHK.clique(inp); await espera(120);
        const okTipo = okClique === false ? false : await VTAHK.digitar(String(v));
        await espera(100);
        // 3.43.159: se o clique físico não pegou o campo, garante o valor pelo DOM.
        if (String(inp.value || '') !== String(v)) {
            try { inp.focus(); inp.value = String(v); inp.dispatchEvent(new Event('input', { bubbles: true })); } catch (_) {}
        }
        return okTipo !== false || String(inp.value || '') === String(v);
    };
    async function abrirServico(svc) {
        // 3.43.158: VIP abre o NPC pelo atalho V em qualquer mapa (Valtor, Ferreiro, etc.);
        // se o V falhar, vai à Praça e abre pelo Menu → Serviços.
        const seletor = `button.svc-row[data-svc="${svc}"], .svc-row[data-svc="${svc}"]`;
        let row = todos(seletor).find(visivel);
        if (!row) {
            for (let i = 0; i < 2 && !row; i++) {
                if (typeof globalThis.VTAHK?.tecla === 'function') VTAHK.tecla('v', 'KeyV');
                await espera(800);
                row = todos(seletor).find(visivel);
            }
        }
        if (!row && !naCidadePraca()) {
            const base = RT?.modoBase?.() || RT?.atividadeAtual?.() || '';
            const portal = globalThis.ARC_PORTAL;
            if (['upar', 'chefesXP'].includes(base) && typeof portal?.irMapa === 'function') {
                portal.irMapa(globalThis.ARC_CASA || 'portal7');
                for (let i = 0; i < 30 && !naCidadePraca(); i++) await espera(300);
                await espera(500);
            }
        }
        if (!row && naCidadePraca()) {
            const fechar = todos('.up-city-close').find(visivel);
            if (fechar) { clicar(fechar); await espera(400); }
            let servicos = todos('.rtp-servicos').find(visivel);
            if (!servicos) {
                const menu = todos('button.rtp-menu').find(visivel);
                if (menu && !menu.classList.contains('is-on')) {
                    clicar(menu);
                    for (let i = 0; i < 10 && !todos('.rtp-servicos').some(visivel); i++) await espera(150);
                }
                servicos = todos('.rtp-servicos').find(visivel) || document.querySelector('.rtp-servicos');
            }
            if (servicos) { clicar(servicos); await espera(600); }
            for (let i = 0; i < 12 && !row; i++) {
                row = todos(seletor).find(visivel);
                if (!row) await espera(200);
            }
        }
        if (!row) return null;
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
            if (!it.equip || it.noSell || pulados.has(el.dataset.pbid)) return false;
            const perfil = perfilVendaAtual(), destino = destinoVenda(it, perfil);
            if (destino === 'guardar') { pulados.add(el.dataset.pbid); return false; }
            if (destino !== 'ferreiro') return false;
            if (perfil === 'tiers' && ehExcecao(it)) { pulados.add(el.dataset.pbid); return false; }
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
        if (vendidos) evento(`Ferreiro: vendi ${vendidos} item(ns) ${perfilVendaAtual() === 'tiers' ? 'fora das regras do Valtor' : 'comum(ns)'}`);
        return r === 'chefe' ? -1 : vendidos;
    }
    async function anunciarNoValtor() {
        const p = await abrirServico('valtor');
        if (!p || !p.querySelector('.rmk-fita[data-rview="vender"]')) { fecharServico(); return 0; }
        clicar(p.querySelector('.rmk-htab[data-mtab="comprar"]')); await espera(500);
        clicar(p.querySelector('.rmk-fita[data-rview="vender"]')); await espera(1100);
        const banca = () => { const m = txtV(p).match(/Minha Banca \((\d+)\/(\d+)\)/); return m ? [+m[1], +m[2]] : [0, 20]; };
        try { await cuidarDaBanca(p); } catch (e) { if (e.name === 'ArcPausa') throw e; evento('Valtor: manutenção da banca parou · ' + e.message); }
        let anunciados = 0;
        let resultado = 'ok';
        // 3.38.1: primeiro os itens que a manutenção acabou de cancelar, para a vaga liberada não ir para outro item.
        const prioritarios = canceladosAgora.splice(0);
        const passadas = [], raridades = perfilVendaAtual() === 'tiers' ? ['LENDÁRIO', 'ÉPICO'] : ['LENDÁRIO', 'ÉPICO', 'RARO'];
        for (const rar of raridades) if (prioritarios.some((n) => n.endsWith(' ' + RAR_NOME[rar]))) passadas.push({ rar, so: prioritarios });
        for (const rar of raridades) passadas.push({ rar, so: null });
        for (const { rar, so } of passadas) {
            resultado = await percorrerMochila(p, async (el, it) => {
                if (!it.equip || it.rar !== rar || it.noSell || pulados.has(el.dataset.pbid)) return false;
                const destino = destinoVenda(it);
                if (destino === 'guardar') { pulados.add(el.dataset.pbid); return false; }
                if (destino !== 'leilao' || (so && !ehCancelado(so, it))) return false;
                if (ehExcecao(it)) { pulados.add(el.dataset.pbid); return false; }
                if (melhorQueEquipado(el.dataset.pbid, it)) return guardar(el, it, 'da sua classe e melhor que o equipado');
                const [n, max] = banca();
                if (n >= max) { evento(`Valtor: banca cheia (${n}/${max})`); return 'parar'; }
                clicar(el); await espera(1100);
                const f0 = p.querySelector('.rmk-form');
                if (!f0 || !f0.querySelector('#btnMktSell')) { pulados.add(el.dataset.pbid); return false; }
                clicar(f0.querySelector('[data-rmodo="venda"]')); await espera(250);
                // 3.43.160: o jogo re-renderiza o formulário inteiro a cada clique de moeda/modo;
                // a referência antiga de .rmk-form fica destacada do DOM. Sempre relê o formulário atual.
                const F = () => p.querySelector('.rmk-form') || f0;
                // 2.13.0: o formulário abre em Denário. Só lê a média depois que Ouro estiver marcado e a
                // média tiver sido redesenhada. Antes a média em Denário virava preço em ouro (ex.: 94 com média 2.740).
                const mediaAntes = txtV(F().querySelector('.rmk-media'));
                const ouroBt = () => F().querySelector('[data-mcur="gold"]');
                clicar(ouroBt());
                let ouroOk = false;
                for (let i = 0; i < 16; i++) {
                    await espera(250);
                    // 3.43.159: se o clique físico não marcou Ouro, tenta o clique DOM do botão.
                    if (i === 4 && !ouroBt()?.classList.contains('is-on')) { try { ouroBt()?.click(); } catch (_) {} }
                    if (ouroBt()?.classList.contains('is-on') && (i >= 3 || txtV(F().querySelector('.rmk-media')) !== mediaAntes)) { ouroOk = true; break; }
                }
                if (!ouroOk) { evento(`Valtor: não confirmei a moeda Ouro para ${it.nome}; pulei`); pulados.add(el.dataset.pbid); return false; }
                const f1 = F();
                const media = numeroBR(txtV(f1.querySelector('.rmk-media .rmk-preco')));
                let preco, como;
                if (media > 0 && !/Ninguém mais está vendendo/i.test(txtV(f1))) {
                    preco = Math.max(1, Math.floor(media * (1 - cfg.descontoMercado / 100)));
                    como = `mercado ${Math.round(media)} −${cfg.descontoMercado}%`;
                } else { preco = precoTabela(it); como = 'tabela'; }
                // Trava de segurança: nunca anuncia abaixo de 30% da tabela da categoria.
                if (preco < precoTabela(it) * 0.3) { preco = precoTabela(it); como = 'tabela (média suspeita ' + Math.round(media) + ')'; }
                const inp = F().querySelector('input[type=number]');
                if (!inp) { pulados.add(el.dataset.pbid); return false; }
                await setValor(inp, preco, espera); await espera(300);
                if (chefeChamando()) return 'parar';
                const antes = n;
                clicar(F().querySelector('#btnMktSell')); await espera(1300);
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
    // 3.44.0: abre/fecha so por clique fisico (botao Mochila e X da janela), sem ARC_RIV.abrir/fechar direto.
    async function equiparMelhores() {
        const ov = document.getElementById('rivOverlay');
        const aberta = () => !!(ov && visivel(ov));
        if (!aberta()) {
            const mochila = document.querySelector('.rtp-mochila');
            if (!mochila) return false;
            clicar(mochila);
            await espera(900);
        }
        if (!aberta()) return false;
        const b = todos('#rivOverlay .riv-act, #rivOverlay button').find((x) => visivel(x) && /Equipar os melhores/i.test(txtV(x)));
        if (b) {
            clicar(b); await espera(900);
            const box = document.getElementById('cfmBox');
            if (visivel(box) && /equip/i.test(txtV(box))) { clicar(document.getElementById('cfmYes')); await espera(600); }
        }
        // Fecha sempre depois de usar (inclusive se a janela tinha ficado aberta de outra rotina).
        if (aberta()) {
            const x = todos('#rivOverlay .riv-x, #rivOverlay .riv-fechar').find(visivel) ||
                todos('#rivOverlay button').find((e) => visivel(e) && /^(?:✕|×|x|fechar)$/i.test(txtV(e)));
            if (x) clicar(x);
            await espera(400);
        }
        // Último recurso visual: se ainda estiver aberta, tenta o X do título do painel.
        if (aberta()) {
            for (const x of todos('#rivOverlay .riv-x').filter(visivel)) { clicar(x); await espera(350); }
        }
        // 3.43.158: se o clique físico não fechou, usa o DOM/API do jogo para não deixar a tela aberta.
        if (aberta()) {
            for (const x of todos('#rivOverlay .riv-x, #rivOverlay .riv-fechar').filter(visivel)) { try { x.click(); } catch (_) {} await espera(350); if (!aberta()) break; }
        }
        if (aberta()) { try { globalThis.ARC_RIV?.fechar?.(); } catch (_) {} await espera(350); }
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
            if (cfg.vendaFerreiro && !chefeChamando()) { status(perfilVendaAtual() === 'tiers' ? 'vendendo: restante no Ferreiro' : 'vendendo: comuns no Ferreiro'); await venderNoFerreiro(); }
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
    let captchaDesde = 0;

    function acharJanelaCaptcha() {
        const docs = [document];
        for (const f of document.querySelectorAll('iframe')) { try { if (f.contentDocument) docs.push(f.contentDocument); } catch (e) {} }
        for (const d of docs) {
            // 3.38.0: o texto de qualquer elemento é um trecho do texto da página. Se a página inteira não tem as
            // frases do captcha, nenhum elemento tem, e a varredura elemento por elemento (pesada) é pulada.
            const tudo = (d.body?.textContent || '').replace(/\s+/g, ' ');
            if (!CAP_TITULO.test(tudo) && !CAP_INSTR.test(tudo)) continue;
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
                captchaDesde = 0;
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
        } else if (agora - captchaDesde > 600000) {
            // 3.43.107: OCR automático pode ficar parado por algum motivo; antes o bot esperava para sempre.
            recarregar('CAPTCHA aberto há mais de 10 min');
        }
        // v2.8.6: sem aviso no celular quando o captcha pausa o bot (só o evento no painel)
        return true;
    }

    // ===================== LAÇO PRINCIPAL =====================
    let entradas = 0;          // contador de entradas pedidas (conferido pelos testes)
    let ultimoEvento = '';     // v1.6.1: último evento (o painel mostra a lista)
    // Modos em que a Caçada fica sempre ligada (a chave do painel aparece travada).
    function cacadaObrigatoria() {
        const modo = RT?.atividadeAtual();
        return !(RT && ['dungeon', 'pesca', 'mineracao', 'pepita', 'upar', 'evento', 'pocoes', 'chefesXP', 'chefesMineracao', 'chefesPesca', 'sobrevivencia'].includes(modo));
    }
    function garantirCacadaSempreQuePossivel() {
        if (cfg.ligado && cacadaObrigatoria() && !cfg.cacada) { cfg.cacada = true; salvar(); try { desenharFuncoes(); } catch (_) {} }
    }
    function tick() {
        try { if (pode('ler-chat', 1000)) lerChat(); } catch (e) {}
        if (!cfg.ligado) return;
        confirmarEntradaBaixaVida();
        const sobrevivencia = RT?.atividadeAtual() === 'sobrevivencia';
        if (!sobrevivencia) garantirCacadaSempreQuePossivel();
        try { if (conferirCaptcha()) { status('CAPTCHA na tela: aguardando você'); return; } } catch (e) { console.error('[ARC bot] captcha', e); }
        if (sobrevivencia) {
            if (checarServicos()) return;
            if (pode('status-vida', 500)) {
                const valores = ['rpv-hp', 'rpv-mp', 'rpv-st'].map(porcentagem);
                const [hp, mp, st] = valores.map(v => Number.isFinite(v) ? Math.round(v) + '%' : '—');
                status(!cfg.usarPocoes ? 'Ative Tomar poções em Funções' :
                    'Vida ' + hp + ' · Mana ' + mp + ' · Resistência ' + st);
            }
            return;
        }
        fecharPopups();
        // 3.43.127: Caixa de Boss do chefe de mapa (ARC 5.6): aparece na arena com "clique p/ pegar"
        // e botão "Voltar ao mapa". O bot antigo só caminhava até o ponto do chefe e saía sem clicar.
        try {
            // 3.43.151: a Caixa de Boss pode estar no documento principal ou no iframe do campo;
            // antes a busca só no documento principal deixava o baú 60 s na arena até o timeout.
            const caixaBoss = () => {
                const docs = [document];
                for (const f of document.querySelectorAll('iframe')) { try { if (f.contentDocument) docs.push(f.contentDocument); } catch (_) {} }
                for (const d of docs) {
                    const el = [...d.querySelectorAll('.cr-boss-box')].find((e) => {
                        const r = e.getBoundingClientRect();
                        return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none';
                    });
                    if (el) return el;
                }
                return null;
            };
            const caixa = caixaBoss();
            if (caixa && !caixa.classList.contains('cbb-got')) {
                if (pode('caixa-boss-mapa', 700)) { clicar(caixa); status('pegando a Caixa de Boss'); }
                return;
            }
            if (caixa && caixa.classList.contains('cbb-got')) return;
            const voltar = document.querySelector('#btnMbLootBack');
            if (visivel(voltar) && pode('caixa-boss-voltar', 900)) { clicar(voltar); status('voltando do chefe de mapa'); return; }
        } catch (e) {}
        if (RT && modoGlobal() && !RT.prepararModo()) return;
        // 3.43.61: modos combinados (Chefes + Upar/Mineração/Pescaria/Dungeon) também retomam a Caçada
        // na tela "Você caiu!"; antes só upar/globais/mapa clicavam em "Caçar de novo" e o bot ficava parado.
        if (cfg.cacada && !comprando && (!RT || ['upar', 'globais', 'mapa', 'chefesXP', 'chefesMineracao', 'chefesPesca', 'chefesDungeon'].includes(RT.atividadeAtual())) &&
            resultadoCac() && manutencaoPermitida() && !RT?.emEncontro() && pode('retomar-ondas', 12000)) rodarCacada();
        // Também cuida do HP no sorteio, na espera e durante as tarefas assíncronas.
        try { vigiarVida(); } catch (e) { console.error('[ARC bot] poções', e); }
        if (!modoGlobal()) return;
        if (comprando) return;
        try {
            // v2.5: com a Caçada ligada, ao entrar no chefe o jogo pergunta "Pausar caçada e enfrentar?". Confirma
            // (a Caçada volta sozinha depois da luta). Antes o bot ficava parado nessa pergunta.
            { const box = document.getElementById('cfmBox');
              if (visivel(box) && /Pausar caçada e enfrentar|caçada será pausada/i.test(txtV(box))) { clicar(document.getElementById('cfmYes')); status('entrando (pausei a Caçada)'); return; } }
            // 3.43.35: no Chefes + Upar quem cuida da evolução é o laço do Upar (com ocupado=true).
            if ((!RT || RT.atividadeAtual?.() === 'globais') && checarEvolucaoTier()) return;
            if (pode('vigia', 5000)) { conferirConexao(); conferirTravamento(); }
            if (pode('mochila', 30000)) conferirMochila();
            if (sorteioAberto()) { campoXP()?.interromper(); status('sorteio em andamento: aguardando'); return; }
            if (concluirProgressaoCampo()) return;
            if (naArena()) {
                proximaAberturaChefe = 0;
                campoXP()?.interromper();
                entradaXPAte = 0;
                acompanharLuta();
                fecharJanelaChefe();
                if (esperandoLibertacao()) {
                    status('chefe preso: aguardando libertação');
                    return;
                }
                garantirAutomatico();
                atacarChefeGlobal();
                // O ciclo de habilidades é independente da navegação.
                status('lutando');
                return;
            }
            fecharLuta();                      // saiu da arena: guarda o resultado no relatório
            autoLigadoNestaArena = false;      // saiu da arena: na próxima entrada liga de novo
            if (['chefesXP', 'chefesMineracao', 'evento'].includes(RT?.atividadeAtual()) || (RT?.atividadeAtual() === 'chefesPesca' && campoXP())) {
                if (!cfg.entrarChefes) { campoXP()?.interromper(); if (checarServicos()) return; status('entrada em chefes desligada · ative em Funções'); return; }
                if (manutencaoMista()) return;
                // 3.43.61: no Chefes + Upar a Caçada também é mantida ligada (inicia se parada e sobe de dificuldade).
                if (RT?.atividadeAtual() === 'chefesXP' && cfg.cacada && !resultadoCac() && pode('cacada', 60000)) { rodarCacada(); return; }
                procurarChefe();
                return;
            }
            if (cfg.ovos && pode('ovos', 300000)) { rodarOvos(); return; }
            if (cacadaHabilitada() && !resultadoCac() && pode('cacada', 60000)) { rodarCacada(); return; }
            if (!cfg.entrarChefes) {
                if (checarCompraPocoes()) return;
                status('entrada em chefes desligada');
                if ((cfg.vendaLeilao || cfg.vendaFerreiro) && pode('vendas', Math.max(3, +cfg.vendaIntervalo || 10) * 60000)) rodarVendas();
                return;
            }
            procurarChefe();
        } catch (e) {
            status('erro: ' + e.message);
            console.error('[ARC bot]', e);
        }
    }
    function vigiarSkillsGlobais() {
        if (RT?.atividadeAtual() === 'evento' || !cfg.ligado || !cfg.usarSkills || captchaDesde || comprando) return;
        if (RT && (!modoGlobal() || RT.core.buildAtiva() !== RT.buildNecessaria())) return;
        if (naArena() && !sorteioAberto() && !esperandoLibertacao()) usarHabilidades();
    }
    setInterval(vigiarSkillsGlobais, SKILL_GAP_MS);

    // O temporizador também cobre a troca de HUD e o fim da recarga sem mudança nas barras.
    let alvosVida = [];
    const observarVida = typeof MutationObserver === 'function' && RT
        ? new MutationObserver(() => vigiarVida()) : null;
    function sincronizarBarras(ativo) {
        if (!observarVida) return;
        const alvos = ativo ? ['.rpv-hp', '.rpv-mp', '.rpv-st'].map(sel =>
            document.querySelector(sel)?.firstElementChild) : [];
        if (alvos.length === alvosVida.length && alvos.every((el, i) => el === alvosVida[i])) return;
        observarVida.disconnect();
        alvosVida = alvos;
        for (const el of alvos) if (el) observarVida.observe(el, { attributeFilter: ['style'] });
    }
    function vigiarVida() {
        if (RT?.atividadeAtual?.() === 'dgGrupo') return;
        const usar = RT?.atividadeAtual() !== 'evento' && (cfg.usarPocoes || RT?.atividadeAtual() === 'chefesXP');
        sincronizarBarras(cfg.ligado && usar && !captchaDesde &&
            ['upar', 'sobrevivencia', 'chefesXP'].includes(RT?.atividadeAtual()));
        if (!cfg.ligado || !usar || captchaDesde) return;
        // A dungeon pode ler a vida diretamente no iframe; os demais usam a barra do HUD.
        if (RT?.atividadeAtual() === 'dungeon' && RT.motores.dungeon?.vida) RT.motores.dungeon.vida();
        else usarPocoes();
    }
    setInterval(vigiarVida, VIDA_MS);
    setInterval(tick, TICK_MS);

    // ===================== PAINEL (v2.0) =====================
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const hora = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const num = (n) => Number(n || 0).toLocaleString('pt-BR');
    const estilo = document.createElement('style');
    estilo.textContent = `
      #arcbot [hidden]{display:none!important}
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
#arcbot .tg[aria-disabled="true"]{opacity:.65;cursor:not-allowed}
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
    estilo.textContent += `
#arcbot:not(.min){width:min(398px,calc(100vw - 16px));max-height:calc(100vh - 16px);display:flex;flex-direction:column}
#arcbot{background:#0e1623;color:#deebf6;border:1px solid #304358;border-radius:15px;box-shadow:0 16px 54px #02071185;font:12px/1.45 "Segoe UI",sans-serif;font-variant-numeric:tabular-nums}
#arcbot .cab{padding:12px 14px;background:linear-gradient(110deg,#193146,#111b2b);border-bottom:1px solid #304358}
#arcbot .cab .logo{background:#203e4c;color:#6eead4;border:1px solid #34616c}
#arcbot .tit{font-size:14px;color:#f1f7ff}#arcbot .ver{color:#a3b9cf;opacity:1}
#arcbot .mestre.on{color:#07261f;background:#62dfbc;box-shadow:none}#arcbot .mestre.off{color:#ffd2a2;background:#492d22;box-shadow:none}
#arcbot:not(.min) .corpo{display:flex;flex-direction:column}#arcbot .corpo>*{flex-shrink:0}#arcbot .corpo>.pag{order:1}#arcbot .corpo{padding:10px 12px 12px;overflow:auto;overscroll-behavior:contain}
#arcbot .st{background:#172537;color:#e2edf9;margin:0;padding:9px 10px;border-radius:9px 9px 0 0}
#arcbot .arc-context{background:#172537;border-radius:0 0 9px 9px;padding:0 10px 10px;margin-bottom:9px;color:#a7bed6;font-size:11.5px}
#arcbot .arc-context strong{color:#71dfcc;font-weight:600}
#arcbot .cards .card{background:#131f30;border:1px solid #24364b;border-radius:8px}
#arcbot .cards .card b{color:#edf6ff;font-size:16px}#arcbot .cards .card i{color:#afc1d5;opacity:1}
#arcbot .corpo .abas{display:grid;grid-template-columns:repeat(4,1fr);padding:3px;gap:3px;background:#09111e;border-radius:10px}
#arcbot .corpo .abas .aba{font:600 11.5px "Segoe UI";padding:7px 1px;color:#adc0d5;opacity:1;border-radius:7px}
#arcbot .corpo .abas .aba:hover,#arcbot .bt:hover{background:#263a51;color:white}
#arcbot .corpo .abas .aba.on{background:#1d4549;color:#82f4d9}
#arcbot .corpo .pag{max-height:min(47vh,430px);overscroll-behavior:contain}
#arcbot .sec{color:#79e1d1;font-weight:600;opacity:1;margin:12px 0 6px}
#arcbot .bt{background:#203a53;color:#daedff;padding:6px 10px}
#arcbot input,#arcbot select{background:#0a1220;color:#e0ebfa;border:1px solid #334a63;padding:5px 6px;color-scheme:dark}
#arcbot :is(input,select,button):focus-visible{outline:2px solid #70dec9}
#arcbot .arc-tools{display:flex;gap:6px;margin:6px 0;align-items:center}
#arcbot .arc-tools input{flex:1;min-width:60px;width:auto;user-select:text}
#arcbot .arc-tools select{width:98px}
#arcbot #arc-count{color:#9fb6cc;font-size:11px}
#arcbot #arcbot-log{user-select:text;max-height:265px;overflow:auto;overscroll-behavior:contain}
#arcbot #arcbot-log div{display:grid;grid-template-columns:56px 62px 1fr;align-items:start;gap:6px;padding:8px 1px;border-bottom:1px solid #233248;font-size:11.5px;overflow-wrap:anywhere}
#arcbot #arcbot-log time{font:10.5px/1.65 Consolas,monospace;color:#a3bbd1}
#arcbot #arcbot-log b{font-size:10px;text-align:center;padding:2px 0;border-radius:5px;background:#21334a;color:#afcfee}
#arcbot #arcbot-log [data-cat="Alerta"]{color:#ffba9d;background:#462a2a}
#arcbot #arcbot-log [data-cat="Spot"]{color:#76ebce;background:#173935}
#arcbot #arcbot-log [data-cat="Caçada"]{color:#c9b7ff;background:#31294b}
#arcbot #arcbot-log [data-cat="Loot"]{color:#ffd58c;background:#422f1b}
#arcbot ::-webkit-scrollbar-thumb{background:#39516b}
@media(max-width:380px){#arcbot .corpo .abas{grid-template-columns:repeat(3,1fr)}#arcbot .corpo{padding:7px}}
/* 3.43.49: shell profissional — lateral fixa + área de trabalho */
#arcbot{background:#0f1722;border:1px solid #27384b;border-radius:18px;box-shadow:0 24px 64px rgba(0,0,0,.62),0 0 0 1px rgba(255,255,255,.03) inset;font:12px/1.45 "Inter","Segoe UI",sans-serif;color:#e7eef6}
#arcbot:not(.min){width:min(920px,calc(100vw - 16px));max-height:calc(100vh - 16px);display:flex;flex-direction:row}
#arcbot .side{width:236px;flex:0 0 236px;background:linear-gradient(180deg,#0a1018,#0d1520);border-right:1px solid #223247;display:flex;flex-direction:column;min-width:0}
#arcbot .cab{display:flex;align-items:center;gap:9px;padding:14px 12px 12px;background:transparent;border-bottom:1px solid #1d2b3c;cursor:move}
#arcbot .cab .logo{width:30px;height:30px;border-radius:10px;background:linear-gradient(135deg,#c47a16,#f0c470);color:#1b1407;border:0;font-weight:800;font-size:15px;box-shadow:0 4px 12px rgba(196,122,22,.35)}
#arcbot .cab-t{display:flex;flex-direction:column;line-height:1.15;min-width:0}
#arcbot .tit{font:700 13px/1.15 "Inter","Segoe UI",sans-serif;color:#f1f6fc;letter-spacing:.2px}
#arcbot .ver{font:500 9.5px/1.2 "Inter","Segoe UI",sans-serif;color:#7f93aa;opacity:1;margin:0}
#arcbot .mestre{font:700 10px/1 "Inter","Segoe UI",sans-serif;padding:5px 9px;border-radius:999px;letter-spacing:.5px}
#arcbot .mestre.on{background:#1e8f63;color:#03130d;box-shadow:0 0 0 1px #2fbd84 inset}
#arcbot .mestre.off{background:#3a2620;color:#ffb98f;box-shadow:0 0 0 1px #6a3d2c inset}
#arcbot .ib{width:22px;height:22px;color:#7f93aa;font-size:13px}
#arcbot .side-scroll{display:flex;flex-direction:column;gap:6px;padding:10px 9px 12px;overflow:auto;flex:1;min-height:0;scrollbar-width:thin}
#arcbot .side-label{font:600 9px/1 "Inter","Segoe UI",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#5e7288;padding:4px 4px 0}
#arcbot .st{display:flex;align-items:flex-start;gap:9px;padding:10px;border-radius:12px;background:#111d2b;border:1px solid #22354a;margin:0;box-shadow:0 6px 16px rgba(0,0,0,.18)}
#arcbot .st-txt{min-width:0;flex:1}
#arcbot .st b{display:block;font:600 11.5px/1.35 "Inter","Segoe UI",sans-serif;color:#e8f1fb;overflow-wrap:anywhere}
#arcbot .arc-context{background:transparent;border:0;padding:4px 0 0;margin:0;font-size:10.5px;line-height:1.4;color:#8ea4ba}
#arcbot .arc-context strong{color:#e0a84a;font-weight:600;display:block;margin-bottom:2px}
#arcbot .st .dot{width:8px;height:8px;margin-top:4px}
#arcbot .cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
#arcbot .cards .card{background:#111d2b;border:1px solid #22354a;border-radius:10px;padding:8px 6px;text-align:left}
#arcbot .cards .card b{display:block;font:700 15px/1.1 "Inter","Segoe UI",sans-serif;color:#f0f6fc;font-variant-numeric:tabular-nums}
#arcbot .cards .card i{font-style:normal;font-size:9.5px;letter-spacing:.04em;text-transform:uppercase;color:#71879e}
#arcbot .corpo .abas,#arcbot .abas{display:flex;flex-direction:column;gap:3px;margin:0;padding:0;background:transparent;flex-wrap:nowrap!important}
#arcbot .abas .aba{all:unset;box-sizing:border-box;flex:0 0 auto!important;display:flex;align-items:center;gap:7px;cursor:pointer;padding:9px 10px;border-radius:9px;font:600 11.5px/1.2 "Inter","Segoe UI",sans-serif;color:#9db0c4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border:1px solid transparent}
#arcbot .abas .aba::before{content:"";width:5px;height:5px;border-radius:50%;background:#3d536b;flex:none}
#arcbot .abas .aba:hover{background:#142235;color:#e8f1f9}
#arcbot .abas .aba.on{background:linear-gradient(90deg,#2a2314,#1c2331);color:#f4d391;border-color:#4a3a1d;box-shadow:inset 2px 0 0 #e0a84a}
#arcbot .abas .aba.on::before{background:#e0a84a;box-shadow:0 0 8px #e0a84a}
#arcbot:not(.min) .corpo{display:flex;flex-direction:column;gap:10px;flex:1;min-width:0;padding:14px 16px 14px;overflow:auto;overscroll-behavior:contain;background:radial-gradient(circle at 85% -10%,rgba(196,122,22,.08),transparent 45%),#0f1722}
#arcbot .topbar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:10px;border-bottom:1px solid #1e2d3f;flex-wrap:wrap}
#arcbot .tb-left{display:flex;flex-direction:column;gap:2px;min-width:0}
#arcbot .tb-eyebrow{font:600 9px/1 "Inter","Segoe UI",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6d8299}
#arcbot .tb-left b{font:700 17px/1.2 "Inter","Segoe UI",sans-serif;color:#f2f7fd;letter-spacing:-.01em}
#arcbot .tb-right{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
#arcbot .tb-chip{font:600 10px/1 "Inter","Segoe UI",sans-serif;color:#9db0c4;background:#111d2b;border:1px solid #22354a;border-radius:999px;padding:5px 9px;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#arcbot .cap{border-radius:10px;margin:0}
#arcbot .corpo>.pag{display:none;max-height:min(54vh,500px);overflow:auto;padding:2px 4px 2px 2px;overscroll-behavior:contain;min-width:0}
#arcbot .corpo>.pag.on{display:block}
#arcbot .sec{color:#e0a84a;font:600 10px/1.2 "Inter","Segoe UI",sans-serif;letter-spacing:.11em;text-transform:uppercase;margin:14px 0 6px}
#arcbot .sec:first-child{margin-top:2px}
#arcbot .lin{display:flex;justify-content:space-between;gap:10px;padding:8px 9px;border:0;border-bottom:1px solid #1c2a3b;border-radius:0;font-size:11.5px}
#arcbot .lin:nth-of-type(even){background:#0d1520}
#arcbot .tg{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 9px;border:0;border-bottom:1px solid #1c2a3b;cursor:pointer}
#arcbot .tg:hover{background:#0d1520}
#arcbot .tg small{display:block;color:#7d92a8;font-size:10px;margin-top:1px}
#arcbot .sw{width:34px;height:19px;border-radius:999px;background:#2c3d52;flex:none;position:relative;transition:.15s}
#arcbot .sw:after{content:"";position:absolute;top:3px;left:3px;width:13px;height:13px;border-radius:50%;background:#8ba0b6;transition:.15s}
#arcbot .sw.on{background:#1e8f63}#arcbot .sw.on:after{left:18px;background:#fff}
#arcbot .bt{all:unset;box-sizing:border-box;cursor:pointer;padding:8px 12px;border-radius:9px;background:#182738;color:#e4eef8;border:1px solid #2a3e53;font:600 11.5px/1.1 "Inter","Segoe UI",sans-serif;text-align:center;transition:.12s}
#arcbot .bt:hover{background:#21364b;color:#fff;border-color:#3a536d}
#arcbot .bt.sec{background:#111d2b;color:#b8c8da}
#arcbot .bt#arc-modo-aplicar{background:linear-gradient(180deg,#e0a84a,#c47a16);border-color:#c47a16;color:#1b1407}
#arcbot .bt#arc-modo-aplicar:hover{filter:brightness(1.08)}
#arcbot .fld{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 9px;font-size:11.5px}
#arcbot .fld span{color:#a6b8c9}
#arcbot input,#arcbot select{background:#0b131e;border:1px solid #293c51;border-radius:8px;padding:5px 7px;color:#e4eef8;font:inherit;width:120px}
#arcbot input[type=checkbox],#arcbot input[type=radio]{width:auto}
#arcbot :is(input,select,button):focus-visible{outline:2px solid #e0a84a;outline-offset:1px}
#arcbot .arc-tools{display:flex;gap:6px;margin:8px 0;align-items:center}
#arcbot .arc-tools input{flex:1;min-width:60px;width:auto;user-select:text}
#arcbot .arc-tools select{width:104px}
#arcbot #arc-count{color:#8ea4ba;font-size:10.5px}
#arcbot #arcbot-log{max-height:250px;overflow:auto;overscroll-behavior:contain;background:#0a1119;border:1px solid #1c2a3b;border-radius:11px;padding:4px 8px}
#arcbot #arcbot-log div{display:grid;grid-template-columns:52px 56px 1fr;align-items:start;gap:6px;padding:7px 1px;border-bottom:1px solid #162230;font-size:11px;overflow-wrap:anywhere}
#arcbot #arcbot-log time{font:10px/1.6 Consolas,monospace;color:#7d93a9}
#arcbot #arcbot-log b{font-size:9px;text-align:center;padding:2px 0;border-radius:5px;background:#1b2b3d;color:#a9c7e6}
#arcbot #arcbot-log [data-cat="Alerta"]{color:#ffba9d;background:#402626}
#arcbot #arcbot-log [data-cat="Spot"]{color:#76ebce;background:#143532}
#arcbot #arcbot-log [data-cat="Caçada"]{color:#c9b7ff;background:#2a2442}
#arcbot #arcbot-log [data-cat="Loot"]{color:#ffd58c;background:#3a2a18}
#arcbot .exc{display:flex;align-items:center;justify-content:space-between;padding:5px 8px;margin:4px 0;border-radius:8px;background:#111d2b;border:1px solid #22354a}
#arcbot .add{display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:5px;margin-top:6px}
#arcbot .add select{width:100%}
#arcbot.min .corpo,#arcbot.min .side-scroll{display:none}
#arcbot.min{width:auto;display:flex!important}
#arcbot.min .side{width:auto;flex:0 0 auto;border-right:0;background:transparent;flex-direction:row;align-items:center}
#arcbot.min .cab{border-bottom:0;padding:8px 10px}
#arcbot ::-webkit-scrollbar{width:6px;height:6px}#arcbot ::-webkit-scrollbar-thumb{background:#31465e;border-radius:4px}
@media(max-width:680px){
 #arcbot:not(.min){flex-direction:column}
 #arcbot .side{width:100%;flex:0 0 auto;border-right:0;border-bottom:1px solid #223247}
 #arcbot .side-scroll{max-height:190px}
 #arcbot .cards{grid-template-columns:repeat(4,minmax(0,1fr))}
 #arcbot .corpo .abas,#arcbot .abas{flex-direction:row;flex-wrap:wrap!important}
 #arcbot .abas .aba{flex:1 1 auto!important;padding:7px 9px}
 #arcbot:not(.min) .corpo>.pag{max-height:min(46vh,420px)}
}
/* 3.43.50: leitura confortável (mais espaço, texto maior, sem cortar linhas) */
#arcbot .tit{white-space:nowrap;font-size:14px}
#arcbot .cab{padding:14px 12px 12px;gap:7px}
#arcbot .side-scroll{padding:12px 11px 14px;gap:8px}
#arcbot .side-label{font-size:9.5px;padding:6px 4px 0}
#arcbot .st{padding:12px 11px}
#arcbot .st b{font:600 12.5px/1.5 "Inter","Segoe UI",sans-serif}
#arcbot .arc-context{font-size:11.5px;line-height:1.5}
#arcbot .cards .card{padding:10px 8px}
#arcbot .cards .card b{font-size:17px}
#arcbot .cards .card i{font-size:9.5px}
#arcbot .abas .aba{padding:10px 12px;font:600 12px/1.25 "Inter","Segoe UI",sans-serif}
#arcbot:not(.min) .corpo{gap:12px;padding:18px 20px 18px}
#arcbot .tb-left b{font-size:19px}
#arcbot .tb-eyebrow{font-size:9.5px}
#arcbot .tb-chip{font-size:10.5px;padding:6px 10px;max-width:280px}
#arcbot .corpo>.pag{max-height:min(66vh,620px);padding:4px 8px 4px 2px}
#arcbot .lin{padding:10px 10px;font-size:12.5px;line-height:1.5}
#arcbot .tg{padding:11px 10px;font-size:12.5px;line-height:1.45;align-items:flex-start}
#arcbot .tg small{font-size:11px;line-height:1.45;margin-top:3px}
#arcbot .sec{font-size:10.5px;margin:18px 0 8px}
#arcbot .fld{padding:8px 10px;font-size:12.5px;gap:14px}
#arcbot input,#arcbot select{width:150px;padding:7px 9px;font-size:12px;line-height:1.4}
#arcbot .bt{padding:9px 14px;font-size:12px}
#arcbot .corpo p{font-size:12px;line-height:1.55;margin:7px 0;color:#a9bdd0}
#arcbot .corpo label.lin{line-height:1.5;gap:12px}
#arcbot #arcbot-log div{font-size:11.5px;line-height:1.55;padding:9px 2px;grid-template-columns:56px 60px 1fr}
#arcbot #arcbot-log{max-height:300px;padding:6px 10px}
#arcbot .add select{font-size:11.5px;padding:6px}
/* Minimizado: só o ícone */
#arcbot.min .cab-t,#arcbot.min .mestre,#arcbot.min .ib,#arcbot.min .sp{display:none!important}
#arcbot.min .side{width:auto;flex:0 0 auto}
#arcbot.min .cab{padding:8px;border:0}
#arcbot.min .logo{width:34px;height:34px;border-radius:11px;cursor:pointer}
/* 3.43.50: no Bot Completo (classe arc-ui do painel unificado) valer a largura/leitura novas */
#arcbot.arc-ui:not(.min){width:min(920px,calc(100vw - 16px))!important;max-height:calc(100vh - 16px)!important}
#arcbot.arc-ui .side{width:236px!important;flex:0 0 236px!important}
#arcbot.arc-ui .corpo{gap:12px!important;padding:18px 20px!important}
#arcbot.arc-ui .corpo>.pag{max-height:min(64vh,600px)!important}
#arcbot.arc-ui .tg{padding:11px 10px;font-size:12.5px;line-height:1.45}
#arcbot.arc-ui .tg small{font-size:11px;line-height:1.45}
#arcbot.arc-ui .lin,#arcbot.arc-ui .fld{font-size:12.5px;padding:9px 10px;line-height:1.5}
#arcbot.arc-ui input,#arcbot.arc-ui select{width:150px;font-size:12px;padding:7px 9px}
#arcbot.arc-ui .bt{font-size:12px;padding:9px 14px}
#arcbot.arc-ui .abas .aba{font-size:12px;padding:10px 12px}
#arcbot.arc-ui .corpo p{font-size:12px;line-height:1.55}
#arcbot.arc-ui .sec{font-size:10.5px}
#arcbot.arc-ui:not(.min) .corpo #arc-modos select{width:67%;min-width:0;font-size:12px;padding:7px 9px}
#arcbot.arc-ui.min .side{width:auto;flex:0 0 auto}
#arcbot.arc-ui.min .cab{padding:0;border:0}
/* 3.43.53: botão ligado/desligado só como switch (sem texto) */
#arcbot .mestre{box-sizing:border-box;position:relative;width:40px;height:22px;min-width:40px;padding:0!important;border-radius:999px;font-size:0!important;line-height:0;color:transparent!important;background:#2c3d52!important;box-shadow:inset 0 0 0 1px #465a70!important;cursor:pointer;transition:.15s;overflow:hidden}
#arcbot .mestre::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#9db0c4;transition:.15s;box-shadow:0 1px 3px rgba(0,0,0,.4)}
#arcbot .mestre.on{background:#1e8f63!important;box-shadow:inset 0 0 0 1px #2fbd84!important}
#arcbot .mestre.on::after{left:21px;background:#fff}
#arcbot .mestre:focus-visible{outline:2px solid #e0a84a;outline-offset:2px}
#arcbot.arc-ui #arcbot-liga:before{display:none!important}
/* 3.43.54: título ARCBOT SUPREME + switch vertical com símbolo de power na bolinha */
#arcbot:not(.min){width:min(950px,calc(100vw - 16px))!important}
#arcbot .side,#arcbot.arc-ui .side{width:258px!important;flex:0 0 258px!important}
#arcbot .cab{gap:8px!important;align-items:center!important}
#arcbot .cab-t{flex:1;min-width:0}
#arcbot .tit{display:block;white-space:nowrap;font:700 14px/1.15 "Inter","Segoe UI",sans-serif!important;letter-spacing:.1px;color:#f1f6fc}
#arcbot .mestre{width:24px!important;height:42px!important;min-width:24px!important;border-radius:12px!important;position:relative!important;background:#2c3d52!important;box-shadow:inset 0 0 0 1px #465a70!important;padding:0!important;overflow:visible!important;flex:none}
#arcbot .mestre::after{content:"⏻";display:grid;place-items:center;position:absolute!important;top:3px!important;left:3px!important;width:18px!important;height:18px!important;border-radius:50%!important;background:#9db0c4!important;color:#17232f!important;font:700 11px/1 "Segoe UI Symbol","Segoe UI",sans-serif!important;box-shadow:0 1px 3px rgba(0,0,0,.45)}
#arcbot .mestre.on{background:#1e8f63!important;box-shadow:inset 0 0 0 1px #2fbd84!important}
#arcbot .mestre.on::after{top:21px!important;left:3px!important;background:#fff!important;color:#17804f!important}
#arcbot .mestre:focus-visible{outline:2px solid #e0a84a;outline-offset:2px}
/* 3.43.55: switch menor e alinhamentos simétricos */
#arcbot .mestre{width:20px!important;height:36px!important;min-width:20px!important;border-radius:10px!important}
#arcbot .mestre::after{width:14px!important;height:14px!important;top:3px!important;left:3px!important;font-size:9px!important}
#arcbot .mestre.on::after{top:19px!important;left:3px!important}
#arcbot .cab{padding:14px 14px 12px!important;align-items:center!important;gap:9px!important}
#arcbot .cab .logo{flex:none;width:30px!important;height:30px!important}
#arcbot .ib{width:22px!important;height:22px!important;display:grid;place-items:center;flex:none}
#arcbot .side-scroll{padding:12px 12px 14px!important;gap:8px!important}
#arcbot .st,#arcbot .cards .card,#arcbot .abas .aba,#arcbot .side-label{border-radius:11px}
#arcbot .cards{gap:7px!important}
#arcbot .abas{gap:4px!important}
#arcbot .side-label{padding:6px 6px 0!important}
#arcbot .st{padding:12px 13px!important}
#arcbot .cards .card{padding:10px 9px!important}
#arcbot .abas .aba{padding:10px 12px!important}
#arcbot:not(.min) .corpo{padding:18px 22px!important}
/* 3.43.58: minimizado no Bot Completo = só o orb do painel unificado (sem ícone duplicado) */
#arcbot.arc-ui.min .side{display:none!important}
#arcbot.arc-ui.min>.corpo{display:none!important}
#arcbot.arc-ui.min #arc-orb{display:grid!important}
`;
    document.head.appendChild(estilo);

    const painel = document.createElement('div');
    painel.id = 'arcbot';
    painel.innerHTML = `
<div class="side">
 <div class="cab"><div class="logo">⚔</div><div class="cab-t"><span class="tit">ARCBOT SUPREME</span><span class="ver">v${VERSAO}</span></div><div class="sp"></div>
 <button class="mestre" id="arcbot-liga"></button><button class="ib" id="arcbot-min" title="Minimizar">–</button></div>
 <div class="side-scroll">
  <div class="side-label">Agora</div>
  <div class="st"><span class="dot" id="arcbot-dot"></span><div class="st-txt"><b id="arcbot-st">–</b><div class="arc-context"><strong id="arc-atividade"></strong><div id="arc-spot"></div><div id="arc-ondas"></div></div></div></div>
  <div class="side-label">Sessão</div>
  <div class="cards"><div class="card"><b id="c-ent">0</b><i>chefes</i></div><div class="card"><b id="c-pre">0</b><i>prêmios</i></div>
   <div class="card"><b id="c-anu">0</b><i>anunciados</i></div><div class="card"><b id="c-fer">0</b><i>no ferreiro</i></div></div>
  <div class="side-label">Navegação</div>
  <div class="abas"><button class="aba on" data-p="inicio">Início</button><button class="aba" data-p="func">Funções</button><button class="aba" data-p="venda">Vendas</button><button class="aba" data-p="ajus">Ajustes</button><button class="aba" data-p="rel">Relatório</button></div>
 </div>
</div>
<div class="corpo">
 <div class="topbar"><div class="tb-left"><span class="tb-eyebrow">Central de controle</span><b id="arc-top-page">Início</b></div><div class="tb-right"><span class="tb-chip" id="arc-top-at">–</span><span class="tb-chip" id="arc-top-ver">v${VERSAO}</span></div></div>
 <div class="cap" id="arcbot-cap">CAPTCHA na tela — resolva no jogo. O bot volta sozinho.</div>
 <div class="pag on" data-p="inicio">
  <div class="lin"><span>Caçada</span><span id="l-cac">–</span></div>
  <div class="lin"><span>Poções (vida/mana/resist.)</span><span id="l-pot">–</span></div>
  <div class="lin"><span>Mochila</span><span id="l-moc">–</span></div>
  <div class="lin"><span>Banca no Valtor</span><span id="l-banca">–</span></div>
  <div class="arc-tools"><strong>Atividades</strong><span style="flex:1"></span><button class="bt" id="arc-pausa" title="Pausar só a leitura">Congelar</button><button class="bt" id="arc-exportar" title="Salvar os eventos filtrados">Exportar TXT</button></div>
        <div class="arc-tools"><input id="arc-busca" type="search" aria-label="Buscar atividades" placeholder="Buscar no histórico"><select id="arc-tipo" aria-label="Categoria"><option value="">Todas</option><option>Alerta</option><option>Spot</option><option>Mineração</option><option>Caçada</option><option>Combate</option><option>Loot</option><option>Sistema</option></select></div>
        <div id="arc-count"></div><div class="log" id="arcbot-log"></div>
 </div>
 <div class="pag" data-p="func" id="arcbot-func"></div>
 <div class="pag" data-p="venda">
  <div class="sec">Perfil deste personagem</div>
  <div class="fld"><span>Regra de vendas</span><select id="arc-perfil-vendas"><option value="tradicional">Tradicional · Raro+ A/B e comuns</option><option value="tiers">Tiers · T2/T3 e restante</option></select></div>
  <p id="arc-perfil-vendas-desc"></p>
  <div class="sec">Preço</div>
  <div class="fld"><span>Abaixo da média do mercado (%)</span><input type="number" min="0" max="50" data-cfg="descontoMercado"></div>
  <div class="fld" title="Com a banca cheia, libera anúncios parados há mais dias que isso"><span>Banca · dias sem vender</span><input type="number" min="1" max="7" data-cfg="bancaDias"></div>
  <div class="fld" title="Máximo de anúncios cancelados em cada rodada de vendas"><span>Banca · cancelar por rodada</span><input type="number" min="0" max="20" data-cfg="bancaMaxCancel"></div>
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
  ${RT ? '<div class="sec">Grupo ao upar</div><label class="lin"><input type="checkbox" id="arc-party-melhor"> Trocar automaticamente para uma party melhor</label><p>Vale para Upar e Chefes + Upar. Desligado mantém a party atual, inclusive sem parceiros ativos. Quando estiver sozinho, a busca continua conforme Gerenciar grupo.</p>' : ''}
  <div class="sec">Caçada</div>
  <div class="fld"><span>Dificuldade</span><select id="arcbot-dif"><option value="0">Mais alta (auto)</option><option value="1">Normal</option><option value="2">Veterano</option><option value="3">Elite</option><option value="4">Pesadelo</option><option value="5">Calamidade</option><option value="6">Apocalipse</option></select></div>
  <div class="sec">Poções (abaixo de %)</div>
  <div class="fld"><span>Vida</span><input type="number" min="0" max="100" data-cfg="hp"></div>
  ${RT ? '<div class="fld" title="Todos os chefes globais T3 ou acima. Só com mais de 50 poções e Vida habilitada. Zero desativa a antecipação."><span>Vida T3+ · chefes globais (%)</span><input type="number" min="0" max="100" data-cfg="hpT3" aria-label="Vida T3+ · chefes globais (%)"></div>' : ''}
  <div class="fld"><span>Mana</span><input type="number" min="0" max="100" data-cfg="mp"></div>
  <div class="fld"><span>Resistência</span><input type="number" min="0" max="100" data-cfg="res"></div>
  <div class="sec">Farm de poções (função de fundo)</div>
  <div class="fld"><span>Mapa</span><select id="arc-farm-pocoes-mapa"></select></div>
  <div><button class="bt sec" id="arc-farm-pocoes-salvar">Salvar spot atual</button> <button class="bt sec" id="arc-farm-pocoes-agora">Farmar agora</button></div>
  <p id="arc-farm-pocoes-spot">Vá até o ponto desejado antes de salvar. Upar/Chefes + Upar também farma aqui quando estiver neste mapa.</p>
  <div class="sec">Teclas</div>
  <div class="fld"><span>Buffs</span><input type="text" data-cfg="buffs"></div>
  <div class="fld"><span>Habilidades</span><input type="text" data-cfg="skills"></div>
  <div class="sec">Celular (ntfy)</div>
  <div class="fld"><span>Tópico</span><input type="text" data-cfg="ntfy" placeholder="vazio = sem aviso"></div>
  <div class="fld"><span>Avisar raridades</span><select data-cfg="avisarRaridades"><option value="LENDÁRIO">Somente lendários</option><option value="ÉPICO,LENDÁRIO">Épicos e lendários</option><option value="ALL">Todos os itens</option></select></div>
  <label class="lin"><input type="checkbox" id="arc-ntfy-essencias"> Avisar essências coletadas</label>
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
        if (cfg.ligado && cfg.cacada && !captchaDesde && resultadoCac() && (!RT || ['upar','mapa','globais'].includes(RT.atividadeAtual()))) msg = 'Caçada encerrada · aguardando reinício';
        if (elSt.textContent !== msg) { statusDesde = Date.now(); elSt.textContent = msg; }
        const topo = $('arc-top-at'); if (topo && topo.textContent !== msg) topo.textContent = msg;
        const d = $('arcbot-dot');
        const classe = 'dot ' + (/lutando|na arena|entrando/.test(msg) ? 'luta' : /vendendo|caçada|ovos|comprando|poções|captcha/.test(msg) ? 'job' : cfg.ligado ? 'ok' : '');
        if (d.className !== classe) d.className = classe;
    }
    const eventos = [];
    const chaveLog = 'arc.historico.v1';
    try {
        const salvo = JSON.parse(sessionStorage.getItem(chaveLog) || '[]');
        if (Array.isArray(salvo)) eventos.push(...salvo.filter(e => e && typeof e.msg === 'string' && Number.isFinite(e.t)).slice(0,300));
    } catch {}
    const categoriaLog = msg => /erro|falh|sem confirmação|sem dados|travou|cheia|indisponível|encerrada|morr|desconect/i.test(msg) ? 'Alerta'
        : /mineração|jazida|picareta/i.test(msg) ? 'Mineração' : /spot|jogador|monstro/i.test(msg) ? 'Spot' : /caçada|onda/i.test(msg) ? 'Caçada'
        : /prêmio|drop|item|venda|mochila|ouro|leilão/i.test(msg) ? 'Loot'
        : /chefe|arena|luta/i.test(msg) ? 'Combate' : 'Sistema';
    let leituraPausada = false, pendentes = 0;
    function evento(msg) {
        ultimoEvento = String(msg);
        const t = Date.now(), anterior = eventos[0];
        if (anterior && anterior.msg === ultimoEvento && t - anterior.t < 30000) {
            anterior.t = t; anterior.n = (anterior.n || 1) + 1;
        } else eventos.unshift({t, msg: ultimoEvento, n:1});
        if (eventos.length > 300) eventos.pop();
        try { sessionStorage.setItem(chaveLog, JSON.stringify(eventos)); } catch {}
        try { localStorage.setItem('vtUltLogs', JSON.stringify(eventos.slice(0, 80))); } catch {}
        if (leituraPausada) $('arc-count').textContent = 'Leitura pausada · ' + (++pendentes) + ' novas ocorrências';
        else desenharLog();
    }
    function selecionarEventos() {
        const cat = $('arc-tipo').value, termo = $('arc-busca').value.trim().toLowerCase();
        return eventos.filter(e => (!cat || categoriaLog(e.msg) === cat) && e.msg.toLowerCase().includes(termo));
    }
    function desenharLog() {
        const lista = selecionarEventos(), box = $('arcbot-log');
        $('arc-count').textContent = lista.length + ' de ' + eventos.length + ' registros · nesta aba';
        const antes = box.scrollHeight, topo = box.scrollTop;
        box.innerHTML = lista.map(e => {
            const cat = categoriaLog(e.msg), data = new Date(e.t);
            return '<div><time title="' + data.toLocaleDateString('pt-BR') + '">' + data.toTimeString().slice(0,8) +
                '</time><b data-cat="' + cat + '">' + cat + '</b><span>' + esc(e.msg) +
                (e.n > 1 ? ' ×' + Number(e.n) : '') + '</span></div>';
        }).join('') || '<p>' + (eventos.length ? 'Nenhum evento com esse filtro.' : 'Aguardando a primeira atividade.') + '</p>';
        if (topo > 0) box.scrollTop = topo + box.scrollHeight - antes;
    }
    function retomarLog() {
        leituraPausada = false; pendentes = 0; $('arc-pausa').textContent = 'Congelar';
        $('arcbot-log').scrollTop = 0; desenharLog();
    }
    for (const id of ['arc-busca','arc-tipo']) {
        const campo = $(id);
        campo.addEventListener('input', retomarLog);
        for (const tipo of ['keydown','keyup','keypress']) campo.addEventListener(tipo, e => e.stopPropagation());
    }
    $('arc-pausa').addEventListener('click', () => {
        if (leituraPausada) return retomarLog();
        leituraPausada = true; $('arc-pausa').textContent = 'Retomar'; $('arc-count').textContent = 'Leitura pausada · o bot continua';
    });
    $('arc-exportar').addEventListener('click', () => {
        const lista = selecionarEventos();
        if (!lista.length) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([lista.map(e => new Date(e.t).toLocaleString('pt-BR') +
            ' [' + categoriaLog(e.msg) + '] ' + e.msg + ' ×' + (e.n || 1)).join('\n')], {type:'text/plain;charset=utf-8'}));
        a.download = 'ARC-atividades-' + Date.now() + '.txt'; VTAHK.clique(a);
        setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    });
    // ----- funções liga/desliga -----
    const FUNCOES = [
        ['entrarChefes', 'Entrar nos chefes favoritos', 'abre a lista e entra assim que nascer'],
        ['usarSkills', 'Usar buffs e habilidades', 'inclui cartas do Grimório prontas em combate'],
        ...(RT ? [['perseguirChefes', 'Aproximar e perseguir chefes', 'fica perto do chefe para skills ao redor · modos simples e mistos']] : []),
        ['usarPocoes', 'Tomar poções', 'vida, mana e resistência'],
        ['comprarPocoes', 'Comprar poções no Magnus', 'repõe cada tipo abaixo de 200, até 500'],
        ['farmarPocoes', 'Farmar poções até 500', 'função de fundo; usa mapa/spot de Ajustes e retoma a atividade'],
        ['cacada', 'Manter a Caçada ligada', 'religa se cair e sobe a dificuldade'],
        ['ovos', 'Chocar ovos (Fox)', 'até 6 prontos + 6 novos por visita, a cada 5 min'],
        ['vendaLeilao', 'Anunciar no Valtor', 'conforme o perfil escolhido em Vendas'],
        ['bancaAuto', 'Liberar banca sozinho', 'reanuncia os muito abaixo da média, renova perto de expirar e libera encalhados'],
        ['vendaFerreiro', 'Vender no Ferreiro', 'Tradicional: comuns · Tiers: restante'],
        ['avisos', 'Avisos no celular (ntfy)', 'drops, mochila cheia, recarga, CAPTCHA'],
        ['avisarVendaLeilao', 'Avisar venda concluída no leilão', 'somente venda confirmada, não anúncio'],
        ['avisarEssencia', 'Avisar essência coletada', 'nome e quantidade quando o jogo confirmar'],
    ];
    function desenharFuncoes() {
        $('arcbot-func').innerHTML = FUNCOES.map(([k, t, s]) => {
            const bloqueada = k === 'cacada' && emDungeon();
            // 3.38.0: nestes modos o bot religa a Caçada sozinho; a chave mostra isso em vez de fingir que desligou.
            const travada = !bloqueada && k === 'cacada' && cacadaObrigatoria();
            const sub = bloqueada ? 'Desativada durante a Dungeon' : travada ? 'Sempre ligada neste modo' : s;
            return `<div class="tg" data-k="${k}"${bloqueada || travada ? ' aria-disabled="true"' : ''}><div>${t}<small>${sub}</small></div><div class="sw ${travada || (!bloqueada && cfg[k]) ? 'on' : ''}"></div></div>`;
        }).join('');
    }
    $('arcbot-func').addEventListener('click', (e) => {
        const tg = e.target.closest('.tg'); if (!tg) return;
        const k = tg.dataset.k;
        if (k === 'cacada' && (emDungeon() || cacadaObrigatoria())) return;
        cfg[k] = !cfg[k]; salvar(); desenharFuncoes();
        if (k === 'cacada') delete ultimo['ondas-coleta'];
        if (k === 'avisarEssencia') $('arc-ntfy-essencias').checked = cfg[k];
        if (k === 'farmarPocoes' && !cfg[k]) RT?.concluirFarmPocoes?.('Farm de poções desligado; retomando a atividade anterior.');
        evento(`${FUNCOES.find((f) => f[0] === k)[1]}: ${cfg[k] ? 'ligado' : 'desligado'}`);
    });

    // ----- campos de ajuste -----
    if (RT) {
        const buscaParty = $('arc-party-melhor');
        buscaParty.checked = cfg.buscarPartyMelhor !== false;
        buscaParty.addEventListener('change', () => {
            cfg.buscarPartyMelhor = buscaParty.checked;
            salvar();
            evento('Grupo ao upar: busca por party melhor ' + (cfg.buscarPartyMelhor ? 'ligada' : 'desligada'));
        });
    }
    $('arc-ntfy-essencias').checked = cfg.avisarEssencia !== false;
    $('arc-ntfy-essencias').addEventListener('change', (e) => {
        cfg.avisarEssencia = e.target.checked; salvar(); desenharFuncoes();
    });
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
            if (inp.type === 'number') { const v = parseFloat(inp.value); if (Number.isFinite(v)) cfg[k] = ['hp', 'hpT3', 'mp', 'res'].includes(k) ? Math.max(0, Math.min(100, v)) : v; inp.value = cfg[k]; }
            else cfg[k] = /buffs|skills|avisarRaridades/.test(k) ? inp.value.toUpperCase().replace(/\s/g, '') : inp.value.trim().replace(/^https?:\/\/ntfy\.sh\//i, '');
            salvar();
        });
        inp.addEventListener('keydown', (e) => e.stopPropagation(), true);    // não deixa a digitação virar tecla do jogo
    });
    const perfilVendasSelect = $('arc-perfil-vendas');
    function atualizarPerfilVendas() {
        const tiers = perfilVendaAtual() === 'tiers';
        perfilVendasSelect.value = tiers ? 'tiers' : 'tradicional';
        $('arc-perfil-vendas-desc').textContent = tiers
            ? 'Valtor: T2 Épico/Lendário e T3 Épico A/B. Guarda T3 Lendário A/B. Ferreiro: restante.'
            : 'Valtor: Raro/Épico/Lendário A/B de qualquer tier. Ferreiro: somente comuns.';
    }
    perfilVendasSelect.addEventListener('change', () => {
        if (definirPerfilVendas(perfilVendasSelect.value)) evento('Perfil de vendas de ' + nickVendas() + ': ' + perfilVendaAtual());
        atualizarPerfilVendas();
    });
    atualizarPerfilVendas();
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
        if (!r.classe && !r.cat && !r.rar && !confirm('Essa exceção bloqueia TODAS as vendas no Valtor e no Ferreiro. Continuar?')) return;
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
        const titulo = $('arc-top-page'); if (titulo) titulo.textContent = (a.textContent || 'Início').trim();
        if (a.dataset.p === 'rel') desenharRelatorio();
    });
    // 3.43.50: minimizado (só o ícone) — clicar no ícone restaura, inclusive no Bot Completo.
    painel.querySelector('.cab')?.addEventListener('click', (e) => {
        if (!painel.classList.contains('min')) return;
        if (e.target.closest?.('#arcbot-min, #arcbot-liga')) return; // 3.43.56: não desfaz o próprio clique de minimizar
        painel.classList.remove('min'); try { localStorage.setItem('arcBotMin', ''); } catch (_) {}
    });
    if (RT && globalThis.ARCCompletoPainel) globalThis.ARCCompletoPainel.montar(painel);
    else {
        $('arcbot-min').addEventListener('click', () => { painel.classList.toggle('min'); localStorage.setItem('arcBotMin', painel.classList.contains('min') ? '1' : ''); });
        if (localStorage.getItem('arcBotMin')) painel.classList.add('min');
        // 3.43.50: minimizado mostra só o ícone; clicar no ícone restaura o painel.
        painel.querySelector('.cab')?.addEventListener('click', (e) => {
            if (!painel.classList.contains('min')) return;
            if (e.target.closest?.('#arcbot-min, #arcbot-liga')) return;
            painel.classList.remove('min'); localStorage.setItem('arcBotMin', '');
        });
        (() => {
            const cab = painel.querySelector('.cab'); let dx = 0, dy = 0, arr = false;
            try { const pos = JSON.parse(localStorage.getItem('arcBotPos') || 'null'); if (pos) Object.assign(painel.style, { left: pos.l + 'px', top: pos.t + 'px', bottom: 'auto' }); } catch (e) {}
            cab.addEventListener('mousedown', (e) => { if (e.target.closest('button')) return; arr = true; const r = painel.getBoundingClientRect(); dx = e.clientX - r.left; dy = e.clientY - r.top; e.preventDefault(); });
            document.addEventListener('mousemove', (e) => { if (!arr) return; painel.style.left = Math.max(0, e.clientX - dx) + 'px'; painel.style.top = Math.max(0, e.clientY - dy) + 'px'; painel.style.bottom = 'auto'; });
            document.addEventListener('mouseup', () => { if (!arr) return; arr = false; const r = painel.getBoundingClientRect(); localStorage.setItem('arcBotPos', JSON.stringify({ l: r.left, t: r.top })); });
        })();
    }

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
        const linhas = ch.slice(-HISTORICO_CHEFES_MAX).reverse().map((c) =>
            `<tr><td>${hora(c.hora)}</td><td>${esc(c.nome)}</td><td style="text-align:right">${c.pct ? c.pct.toFixed(1) + '%' : '–'}</td>` +
            `<td style="text-align:center">${c.pos ? c.pos + 'º' : '–'}</td><td>${c.premio ? esc(c.premio) : '<span style="opacity:.5">–</span>'}</td></tr>`).join('');
        const vendas = (rel.vendas.lista || []).slice(-8).reverse().map((v) =>
            `<tr><td>${hora(v.hora)}</td><td>${esc(v.nome)}</td><td>${esc((RAR_NOME[v.rar] || v.rar) + ' ' + v.cat)}</td><td style="text-align:right">${num(v.preco)}</td></tr>`).join('');
        elRel.innerHTML =
            `<div class="lin"><span>Sessão</span><span>desde ${hora(rel.inicio)} (${dur} min)</span></div>` +
            `<div class="lin"><span>Chefes</span><span>${num(rel.chefesTotal)} no total · últimos ${ch.length} · dano médio ${media}% · ${primeiro}x em 1º</span></div>` +
            `<div class="lin"><span>Prêmios</span><span>${rel.premios.length} (${rars})</span></div>` +
            `<div class="lin"><span>Poções usadas</span><span>${num(rel.pocoes.vida)} / ${num(rel.pocoes.mana)} / ${num(rel.pocoes.resistencia)}</span></div>` +
            `<div class="lin"><span>Compras no Magnus</span><span>${rel.lotes} lote(s) · ${num(rel.ouro)} ouro</span></div>` +
            `<div class="lin"><span>Vendas</span><span>${rel.vendas.leilao} no Valtor · ${rel.vendas.ferreiro} no Ferreiro</span></div>` +
            `<div class="sec" style="display:flex;align-items:center;justify-content:space-between">Últimos chefes <button class="bt sec" id="arcbot-zerar" style="margin:0;padding:2px 6px;font-size:10px" title="Zerar todas as informações do relatório">Zerar</button></div>` +
            (linhas ? `<table>${linhas}</table>` : '<p>Nenhuma luta registrada.</p>') +
            (vendas ? `<div class="sec">Últimos anúncios</div><table>${vendas}</table>` : '');
        elRel.querySelector('#arcbot-zerar').onclick = zerarRelatorio;
    }
    function zerarRelatorio() {
        if (!confirm('Zerar todas as informações do relatório da sessão?')) return;
        rel = relNovo(); salvarRel(); desenharRelatorio(); atualizarPainel();
    }
    setInterval(() => { if (elRel.parentElement && elRel.classList.contains('on')) desenharRelatorio(); salvarRel(); }, 5000);

    // 3.38.0: nome próprio. Antes as duas funções se chamavam lerBanca e esta, declarada depois,
    // sobrescrevia a leitura dos anúncios, então a manutenção da banca nunca cancelava nem renovava nada.
    function resumoBanca() {
        const m = txtV(document.querySelector('.up-panel.rmk-on') || null).match(/Minha Banca \((\d+)\/(\d+)\)/);
        if (m) bancaVista = `${m[1]}/${m[2]}`;
        return bancaVista;
    }
    let bancaVista = '–';
    function atualizarPainel() {
        elLiga.textContent = cfg.ligado ? 'LIGADO' : 'DESLIGADO';
        elLiga.className = 'mestre ' + (cfg.ligado ? 'on' : 'off');
        $('c-ent').textContent = num(rel.chefesTotal);
        $('c-pre').textContent = num(rel.premios.length);
        $('c-anu').textContent = num(rel.vendas.leilao);
        $('c-fer').textContent = num(rel.vendas.ferreiro);
        const modo = RT?.atividadeAtual(), leitura = lerCac();
        $('arc-atividade').textContent = (RT?.MODOS[modo] || 'Chefes') + (buildAtual ? ' · Build ' + buildAtual : '') + (modo === 'upar' ? ' · ' + (RT.motores.upar?.resumo?.() || '') : '');
        $('arc-spot').textContent = modo === 'upar' ? RT.motores.upar?.diagnostico?.() || 'Lendo mapa…' : '';
        $('arc-ondas').textContent = leitura.encerrada ? 'Caçada encerrada' : leitura.ativa ? 'Caçada · ' + (leitura.dif || 'ativa') + ' · onda ' + (leitura.onda || '—') : 'Caçada sem leitura ativa';
        $('arc-ondas').style.color = leitura.encerrada ? '#ffbe95' : '';
        $('l-cac').textContent = leitura.encerrada ? 'encerrada' : leitura.ativa ? (leitura.dif || 'ativa') + ' · ' + leitura.onda : 'sem leitura';
        $('l-pot').textContent = POCOES.map((p) => { const q = qtdNaBarra(p.botao); return isNaN(q) ? '–' : q; }).join(' / ');
        const mb = document.querySelector('.rtp-mochila');
        $('l-moc').textContent = mb ? ((mb.title || '').match(/\d+% cheia[^—]*—\s*\d+ de \d+/) || [txtV(mb)])[0] : '–';
        $('l-banca').textContent = resumoBanca();
        if (captchaDesde) status('CAPTCHA na tela: aguardando você');
        else if (!cfg.ligado) status('parado (F8 ou o botão liga)');
    }
    function alternar() {
        cfg.ligado = !cfg.ligado;
        RT?.sync();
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
    function pararOndasParaAtividade(atividade) {
        const st = lerCac();
        if (st.chefe) return false;
        // 3.44.3: resultado "Caçada encerrada" aberto (hunt-solto) nao e Caçada ativa; fecha a janela
        // e libera a coleta. Antes o bot clicava "Parar" repetidamente e ficava preso na Pescaria.
        if (st.encerrada) {
            const x = document.querySelector('#panelHunt.hunt-solto .hs-x') || document.querySelector('.up-city-close');
            if (x && visivel(x)) clicar(x);
            else { const voltar = todos('#panelHunt button').find(b => visivel(b) && /Voltar ao mapa/i.test(txtC(b))); if (voltar) clicar(voltar); }
            return true;
        }
        const box = document.getElementById('cfmBox');
        if (visivel(box)) {
            if (/(parar|encerrar|interromper)\s+(?:a\s+)?caçada/i.test(txtC(box))) {
                clicar(box.querySelector('#cfmYes'));
                return false;
            }
            // 3.43.27: um diálogo pendente qualquer (ex.: "Ir para Praça?") não é da Caçada e
            // travava a coleta em "preparando Caçada para a coleta". Cancela e tenta no próximo tique.
            const nao = box.querySelector('#cfmNo');
            if (visivel(nao)) {
                clicar(nao);
                evento(atividade + ' · cancelei confirmação pendente: ' + txtC(box).slice(0, 40));
                return false;
            }
        }
        // 3.43.25: o botão compacto "Parar" da Caçada (.vlb-parar) também aparece fora do campo
        // (salão da mina). Antes só era usado na Pescaria; em Mineração/Pepita o bot apertava
        // outro "Parar" e a Caçada continuava, pausando com "Sem resposta em preparando Caçada".
        const compacto = document.querySelector('.vlb-ctl button.vlb-parar');
        if (visivel(compacto) && /^parar$/i.test(txtC(compacto))) {
            if (compacto.disabled) return false;
            // 3.43.162: se o clique físico não confirmar (AHK ocupado/recusou), o clique direto
            // no botão garante a parada; antes a Caçada compacta ficava presa por minutos.
            try {
                const p = globalThis.VTAHK?.clique ? globalThis.VTAHK.clique(compacto) : null;
                if (!p) compacto.click?.();
                else if (typeof p.then === 'function') p.then(ok => { if (!ok) { try { compacto.click?.(); } catch (_) {} } }).catch(() => {});
            } catch (_) { try { compacto.click?.(); } catch (_) {} }
            evento(atividade + ' · solicitei a parada da Caçada compacta');
            return false;
        }
        const botoes = todos('button,[role="button"]').filter(b => !b.closest('#arcbot') &&
            /^parar(?:\s+(?:a\s+)?caçada)?$/i.test(txtC(b)) && visivel(b));
        const parar = botoes.find(b => {
            if (/parar\s+(?:a\s+)?caçada/i.test([txtC(b),b.title,b.getAttribute('aria-label')].join(' '))) return true;
            let p=b.parentElement;
            for(let i=0;p && p!==document.body && i<4;i++,p=p.parentElement){
                const texto=txtC(p);
                if(texto.length<550 && /\bonda\s*\d+/i.test(texto)) return true;
            }
            return false;
        });
        if (parar) {
            clicar(parar);
            evento(atividade + ' · solicitei a parada da Caçada');
            return false;
        }
        const sinal = /Caçada em andamento/i.test(document.querySelector('.rtp-pesca')?.title || '');
        if (st.ativa || sinal) {
            if (st.parar && visivel(st.parar)) clicar(st.parar);
            else if (!paineisCac().some(visivel)) {
                const btn=document.querySelector('.rtp-it[data-k="cacada"], .rtp-it.rtp-cacada');
                clicar(visivel(btn) ? btn : document.querySelector('.rtp-menu'));
            }
            return false;
        }
        if (paineisCac().some(visivel) && visivel(document.querySelector('.up-city-close'))) {
            fecharCac(); return false;
        }
        cac.ativa=false;
        return true;
    }
    if (RT) RT.registrarCore({
        cfg, salvarConfig: salvar, status, log: evento, atacar: usarHabilidades, curar: usarPocoes, notificar: avisar,
        entradaBaixaVida: () => entradaBaixaVida,
        presasHoje,
        captcha: () => !!captchaDesde,
        liberarCaptcha() { captchaDesde = 0; bannerCaptcha(false); },
        emEncontro: naArena,
        bloqueado: () => !!captchaDesde || comprando,
        buildAtiva() { return buildAtual; },
        invalidarBuild() { buildAtual = null; },
        garantirBuild(numero) {
            const agora = Date.now();
            if (agora < buildUiAte) return false;
            // 3.43.24: Build 2/3 vazia. O jogo pergunta "Build vazia — Começar do zero ou copiar a atual?"
            // antes de ativar; sem responder, a troca de build (Pescaria, Mineração, Pepita, Dungeon) pausava.
            const vazia = document.querySelector('#rhbBuildPerg');
            if (visivel(vazia) && /Build vazia/i.test(vazia.querySelector('.rbp-tit')?.textContent || vazia.innerText || '')) {
                // 3.43.29: copiar a Build atual (ex.: Build 1 de combate) para a Build 2/3 vazia. Antes
                // começava do zero: na Dungeon o personagem ficava sem skills e morria nas ondas e no chefe.
                const copia = vazia.querySelector('button.rbp-ok');
                if (copia && visivel(copia)) { clicar(copia); buildUiAte = agora + 800; return false; }
                const zero = vazia.querySelector('button.rbp-zero');
                if (zero && visivel(zero)) { clicar(zero); buildUiAte = agora + 800; return false; }
            }
            const botoes = [...document.querySelectorAll('.rhb-build')];
            if (!botoes.length || !botoes.some(visivel)) {
                const hab = [...document.querySelectorAll('.rtp-hab')].find(visivel);
                if (!hab) {
                    // 3.43.166: o menu em grade abre com categorias recolhidas (ex.: Herói fechada) e o
                    // botão .rtp-hab fica oculto. Usa a própria busca do menu ("Hab") para trazer
                    // Habilidades à tela; o código antigo só abria o menu e ficava preso nele.
                    const grade = document.getElementById('rtpMenu');
                    const menuAberto = !!grade && visivel(grade);
                    const busca = [...document.querySelectorAll('#rtpMenu .rml-busca input, input')].find(i => visivel(i) &&
                        (i.closest('#rtpMenu') || /buscar|pesquisar|search/i.test((i.placeholder || '') + ' ' + (i.getAttribute('aria-label') || ''))));
                    if (busca) {
                        const termo = String(busca.value || '').trim().toLowerCase();
                        if (!menuAberto || (termo && termo !== 'hab')) {
                            try {
                                const setter = Object.getOwnPropertyDescriptor(busca.ownerDocument.defaultView.HTMLInputElement.prototype, 'value')?.set;
                                if (setter) setter.call(busca, ''); else busca.value = '';
                                busca.dispatchEvent(new Event('input', { bubbles: true }));
                            } catch (_) { try { busca.value = ''; } catch (_) {} }
                            buildUiAte = agora + 350;
                            return false;
                        }
                        if (menuAberto) {
                            if (termo !== 'hab') {
                                clicar(busca);
                                setTimeout(() => { try { globalThis.VTAHK.digitar('Hab'); } catch (_) {} }, 180);
                                buildUiAte = agora + 1100;
                                return false;
                            }
                            buildUiAte = agora + 450;
                            return false;
                        }
                    }
                    if (!menuAberto) {
                        const menu = [...document.querySelectorAll('button.rtp-menu')].find(visivel) || document.querySelector('.rtp-menu');
                        if (menu) clicar(menu);
                        buildUiAte = agora + 800;
                        return false;
                    }
                    const catHeroi = grade ? [...grade.querySelectorAll('.rml-cat')].find(b => visivel(b) && /^Her[oó]i$/i.test((b.innerText || '').trim())) : null;
                    if (catHeroi && catHeroi.classList.contains('is-fechada')) {
                        try { catHeroi.click(); } catch (_) {}
                        buildUiAte = agora + 650;
                        return false;
                    }
                    if (typeof globalThis.VTAHK?.tecla === 'function') {
                        try { globalThis.VTAHK.tecla('k', 'KeyK'); } catch (_) {}
                        buildUiAte = agora + 900;
                    }
                    return false;
                }
                // 3.43.125: overlay em cima do menu (ex.: Monitor de FPS) intercepta o clique físico em
                // Habilidades; desliga o pointer-events do elemento que cobre por instantes.
                try {
                    const r = hab.getBoundingClientRect();
                    const topo = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
                    if (topo && topo !== hab && !hab.contains(topo)) {
                        topo.style.pointerEvents = 'none';
                        setTimeout(() => { if (topo.style.pointerEvents === 'none') topo.style.pointerEvents = ''; }, 450);
                    }
                } catch (_) {}
                clicar(hab); buildUiAte = agora + 800;
                return false;
            }
            const alvo = botoes.find(b => +b.dataset.i + 1 === numero);
            if (!alvo || alvo.disabled) { status(`Build ${numero} indisponível; confira VIP/configuração`); return false; }
            if (alvo.classList.contains('is-on')) {
                buildAtual = numero;
                try {
                    const busca = document.getElementById('rtpMenu')?.querySelector('.rml-busca input');
                    if (busca && busca.value) {
                        const setter = Object.getOwnPropertyDescriptor(busca.ownerDocument.defaultView.HTMLInputElement.prototype, 'value')?.set;
                        if (setter) setter.call(busca, ''); else busca.value = '';
                        busca.dispatchEvent(new Event('input', { bubbles: true }));
                    }
                } catch (_) {}
                const x = document.querySelector('.rhb-x'); if (x && visivel(x)) clicar(x);
                return true;
            }
            status(`Trocando para Build ${numero}`); clicar(alvo); return false;
        },
        pausar() { if (cfg.ligado) alternar(); },
        retomar() { if (!cfg.ligado) alternar(); },
        cuidandoOndas: () => cuidandoOndas,
        manterOndasNaColeta() {
            // 3.43.25: Minerar (pepita) fica no salão da mina trocando de servidor; a Caçada corre
            // em outro mapa (ex.: Vales Primaveris) e, ativa, desencontrava o servidor do salão
            // ("Você precisa de uma picareta"). No Minerar (pepita), a Caçada é parada antes de minerar.
            if (!['mineracao', 'chefesMineracao', 'upar'].includes(RT.atividadeAtual()) ||
                !cacadaHabilitada() || comprando || !manutencaoPermitida() || RT.emEncontro()) return false;
            if (visivel(document.getElementById('cfmBox')) || visivel(document.querySelector('.srv-win'))) return false;
            if (!pode('ondas-coleta', 3000)) return false;
            const st = lerCac();
            // O HUD compacto pode continuar mostrando as ondas com o painel fechado.
            if (!st.ativa && !st.encerrada && /Caçada em andamento/i.test(document.querySelector('.rtp-pesca')?.title || '')) return false;
            if (st.ativa && !st.chefe && !pode('cacada', 60000)) return false;
            if (!st.ativa && !pode('iniciar-ondas-coleta', 12000)) return false;
            rodarCacada();
            return true;
        },
        prepararPesca() {
            // 3.43.25: Minerar (pepita) sempre para a Caçada antes de minerar; a opção "Manter a Caçada
            // ligada" continua valendo em Mineração, Chefes + Mineração e Upar.
            if (RT.atividadeAtual() === 'pepita') return pararOndasParaAtividade('Mineração');
            if (['mineracao', 'chefesMineracao'].includes(RT.atividadeAtual()))
                return cacadaHabilitada() || pararOndasParaAtividade('Mineração');
            if (RT.atividadeAtual() === 'dungeon') return pararOndasParaAtividade('Dungeon');
            // A pesca roda a cada 40 ms. Aguarde a atualização das ondas e da confirmação.
            if (!pode('parar-ondas-pesca', 650)) return false;
            return pararOndasParaAtividade('Pescaria');
        },
        checarServicos,
        checarEvolucaoTier,
        evoluirTierSeNecessario,
        manutencao() {
            if (RT.atividadeAtual() === 'evento') return false;
            if (!cfg.ligado || captchaDesde || RT.emEncontro() || sorteioAberto()) return false;
            // 3.43.75: comprando=true (vendas/ovos/Caçada em andamento) é ocupado, não "livre":
            // antes retornava false e o laço do Upar iniciava tarefas no meio da venda, dando "Modo pausado".
            if (comprando) return true;
            if (checarCompraPocoes()) return true;
            if (!cfg.comprarPocoes && cfg.farmarPocoes && pode('farm-pocoes', 5000) && faltando().length && RT.iniciarFarmPocoes?.()) return true;
            if (pode('farm-sem-ouro', 60000)) { const lista = faltando(); if (lista.length && semOuroParaPocoes(lista) && iniciarFarmSemOuro()) return true; }
            if (cfg.ovos && pode('ovos', 300000)) { rodarOvos(); return true; }
            if (cacadaHabilitada() && !resultadoCac() && pode('cacada', 60000)) { rodarCacada(); return true; }
            if (checarVendas()) return true;
            return false;
        },
    });
})();
