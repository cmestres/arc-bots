// ==UserScript==
// @name         ARC - Bot de Upar (Arqueira)
// @namespace    arc-bot-upar
// @version      0.33.1
// @description  Upa qualquer classe sozinho (perfil de cada classe): caça no mapa certo pro nível, distribui atributos e habilidades, troca de mapa, usa poções e habilidades.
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
    if (window.top !== window.self) return;     // só roda na página principal, nunca dentro do iframe do mapa
    const VERSAO = '0.34.0';
    const RT = globalThis.ARCCompletoRuntime;
    const MODOS = ['upar', 'chefesXP', 'evento', 'mapa', 'pocoes'];
    let campoMisto = null, geracaoCampo = 0, tarefaCampo = null;
    let chefeProgressaoMisto = null;
    const campoPermitido = () => !['chefesXP', 'evento'].includes(RT?.atividadeAtual()) || !!campoMisto?.permitido();

    // ===================== AJUSTES =====================
    const PADRAO = {
        ligado: false,
        hp: 70, mp: 50, res: 40,      // % pra tomar poção
        ntfy: '',                     // tópico do ntfy (avisos no celular)
        combateCampo: true,
        grupo: true,                  // v0.4: procura grupo do mesmo mapa e aceita convite
        buscarPartyMelhor: true,      // pode sair da party atual para procurar outra melhor
        ptFixa: false,                // Grupo Fixo: mesma party/servidor; lista configurável de integrantes
        ptFixaNomes: ['Caio', 'VIRUS', '3nvull', 'Unm4ker'],
        trocarServidor: true,         // v0.5: troca de servidor se lá tiver um grupo bem melhor
        comprarPocoes: false,         // v0.5.3: desligado — no farm cai muita poção no chão
        cacada: true,                 // v0.6: mantém a Caçada (ondas) sempre ligada, na maior dificuldade
        criarGrupo: true,
        ovos: true,                   // v0.10: a cada 5 min choca os ovos prontos e coloca novos (V → Fox → Chocar)             // v0.8: sem grupo no mapa dela, cria e anuncia o próprio grupo
    };
    let cfg = Object.assign({}, PADRAO);
    try { Object.assign(cfg, JSON.parse(localStorage.getItem('arcUpCfg') || '{}')); } catch (e) {}
    const salvar = () => { try { localStorage.setItem('arcUpCfg', JSON.stringify(cfg)); } catch (e) {} };

    if (RT) {
        Object.defineProperty(cfg, 'ligado', { get: () => RT.canAct(MODOS) && campoPermitido() });
        for (const k of ['hp', 'mp', 'res']) Object.defineProperty(cfg, k, { get: () => RT.core.cfg[k] });
        Object.defineProperty(cfg, 'ntfy', { get: () => RT.core.cfg.avisos ? RT.core.cfg.ntfy : '' });
        Object.assign(cfg, { ovos: false, cacada: false, comprarPocoes: false });
    }
    const TICK_MS = 300;
    const SEM_XP_MS = 25000;          // sem ganhar XP por 25s → anda pelo mapa procurando monstro
    const POCAO_MIN = 200, POCAO_ALVO = 500, MAX_LOTES = 10;

    // Mapas de up (ARC 5.6 — 14 mapas de caça, salas portal71 a portal84). Ordem crescente de nível.
    const MAPAS = [
        ['portal71', 'Clareira do Alvorecer', 1, 30],
        ['portal72', 'Mata dos Sussurros', 31, 50],
        ['portal73', 'Catacumbas de Kazan', 51, 80],
        ['portal74', 'Santuário das Trevas', 81, 100],
        ['portal75', 'Picos Gelados', 101, 150],
        ['portal76', 'Cidadela Sombria', 151, 200],
        ['portal77', 'Salinas Malditas', 201, 250],
        ['portal78', 'Geleira Eterna', 251, 300],
        ['portal79', 'Forja do Abismo', 301, 350],
        ['portal80', 'Trono do Caos', 351, 400],
        ['portal81', 'Jardins Celestes', 401, 450],
        ['portal82', 'Floresta de Cristal', 451, 500],
        ['portal83', 'Ossário dos Titãs', 501, 550],
        ['portal84', 'Fenda do Vazio', 551, 600],
    ];

    // Ordem de pontos de habilidade (Tier 1), baseada no guia da Arqueira.
    // [id da habilidade, rank desejado]. O bot percorre a lista e compra o 1º que puder.
    const HAB_T1 = [
        // 1) 1 ponto em cada técnica assim que liberar
        ['vt_a_perfura', 1], ['vt_a_leque', 1], ['vt_a_veneno', 1], ['vt_a_chuva', 1], ['vt_a_salto', 1],
        ['vt_a_glacial', 1], ['vt_a_foco', 1], ['vt_a_trovao', 1], ['vt_a_tempestade', 1],
        ['vt_a_lanca', 1], ['vt_a_fenix', 1],
        // 2) ordem do guia (Nv 50 → Nv 100)
        ['a_olho_aguia', 1], ['vt_a_leque', 2], ['a_mira', 1], ['vt_a_trovao', 2], ['vt_a_perfura', 2],
        ['a_olho_aguia', 2], ['vt_a_leque', 3], ['vt_a_tempestade', 2], ['vt_a_lanca', 2], ['vt_a_fenix', 2],
        ['vt_a_foco', 2], ['a_mira', 2], ['vt_a_trovao', 3], ['vt_a_perfura', 3], ['a_olho_aguia', 3],
        ['vt_a_lanca', 3], ['vt_a_tempestade', 3], ['vt_a_fenix', 3], ['vt_a_leque', 4],
    ];


    // ===================== PERFIS DE CLASSE (v0.20) =====================
    // Cada classe com os próprios dados, lidos do cliente do jogo (SKILL_TREES): técnica, nível de liberar e
    // DANO POR SEGUNDO de recarga (dano % ÷ recarga, no rank 1). Mesma lógica da Arqueira:
    //  rank 1 em tudo que libera → Ritmo de Caça 5 → crítico + as técnicas de maior dano/s → Mente Afiada → resto.
    // B = reforço (fica ligado o tempo todo). Curas e utilidades sem dano ficam fora da barra.
    const PERFIS = {
        arqueira: { nome: 'Arqueira', magico: false,
            t1: { buff: 'vt_a_foco', crit: 'a_olho_aguia', dano: 'a_mira',
                  tec: [['vt_a_perfura', 1, 53], ['vt_a_leque', 5, 83], ['vt_a_veneno', 10, 41], ['vt_a_chuva', 15, 36], ['vt_a_salto', 20, 42],
                        ['vt_a_glacial', 25, 23], ['vt_a_trovao', 35, 60], ['vt_a_tempestade', 45, 44], ['vt_a_lanca', 55, 46], ['vt_a_fenix', 65, 42]] },
            t2: { buff: 'vt2_a_vento', crit: 'a2_falcao', dano: 'a2_mira',
                  tec: [['vt2_a_rajada', 1, 83], ['vt2_a_espinhos', 10, 67], ['vt2_a_glacial', 20, 70], ['vt2_a_falcao', 45, 59], ['vt2_a_cometa', 60, 65]] } },
        lutador: { nome: 'Lutador', magico: false,
            t1: { buff: 'vt_l_grito', crit: 'l_furia', dano: 'l_braco',
                  tec: [['vt_l_soco', 1, 78], ['vt_l_pisao', 5, 23], ['vt_l_rajada', 10, 39], ['vt_l_quebra', 15, 38], ['vt_l_salto', 20, 34],
                        ['vt_l_gancho', 25, 46], ['vt_l_chamas', 35, 23], ['vt_l_onda', 45, 52], ['vt_l_furia', 55, 37], ['vt_l_meteoro', 65, 57]] },
            t2: { buff: 'vt2_l_vulcao', crit: 'l2_furia', dano: 'l2_braco',
                  tec: [['vt2_l_dragao', 1, 93], ['vt2_l_pilares', 10, 58], ['vt2_l_brasas', 20, 75], ['vt2_l_massacre', 45, 69], ['vt2_l_cataclismo', 60, 75]] } },
        heroifoice: { nome: 'Ceifador', magico: false,
            t1: { buff: 'vt_f_pacto', crit: 'f_sede', dano: 'f_gume',
                  tec: [['vt_f_ceifa', 1, 66], ['vt_f_gancho', 5, 28], ['vt_f_colheita', 10, 26], ['vt_f_turbilhao', 15, 39], ['vt_f_marca', 20, 38],
                        ['vt_f_costas', 25, 49], ['vt_f_sangria', 35, 25], ['vt_f_espectro', 45, 59], ['vt_f_necropole', 55, 42], ['vt_f_execucao', 65, 65]] },
            t2: { buff: 'vt2_f_ritual', crit: 'f2_sede', dano: 'f2_gume',
                  tec: [['vt2_f_rasgo', 1, 90], ['vt2_f_abismo', 10, 65], ['vt2_f_cadaver', 20, 82], ['vt2_f_furia', 45, 78], ['vt2_f_juizo', 60, 85]] } },
        sacerdotisa: { nome: 'Sacerdotisa', magico: true,
            t1: { buff: 'vt_s_bencao', crit: 's_fe', dano: 's_luz', extra: ['vt_s_cura'],
                  tec: [['vt_s_raio', 1, 51], ['vt_s_castigo', 10, 23], ['vt_s_nova', 15, 16], ['vt_s_purifica', 20, 27], ['vt_s_fonte', 25, 14],
                        ['vt_s_danca', 35, 21], ['vt_s_milagre', 45, 27], ['vt_s_julgamento', 55, 33], ['vt_s_ira', 65, 50]] },
            t2: { buff: 'vt2_s_aurora', crit: 's2_fe', dano: 's2_luz',
                  tec: [['vt2_s_lanca', 1, 69], ['vt2_s_prisao', 10, 41], ['vt2_s_florescer', 20, 45], ['vt2_s_revoada', 45, 41], ['vt2_s_juizo', 60, 65]] } },
        magico: { nome: 'Mágico', magico: true,
            t1: { buff: 'vt_m_manto', crit: 'mg_foco', dano: 'mg_poder_arcano', extra: ['mg_fluxo_mana'],
                  tec: [['vt_m_lanca', 1, 43], ['vt_m_dreno', 5, 26], ['vt_m_inverno', 10, 16], ['vt_m_meteoros', 15, 55], ['vt_m_singular', 25, 28],
                        ['vt_m_portas', 35, 67], ['vt_m_sol', 55, 54]] },
            t2: { buff: 'vt2_m_coroa', crit: 'm2_foco', dano: 'm2_arcano', extra: ['m2_mente'],
                  tec: [['vt2_m_cometa', 1, 61], ['vt2_m_nevasca', 10, 57], ['vt2_m_corrente', 20, 90], ['vt2_m_fenda', 45, 64], ['vt2_m_apocalipse', 60, 73]] } },
        cavaleiro: { nome: 'Cavaleiro', magico: false,
            t1: { buff: 'vt_egide', crit: null, dano: 'c_fe_sagrada',
                  tec: [['vt_corte', 1, 52], ['vt_estocada', 5, 50], ['vt_tormenta', 10, 63], ['vt_lua', 15, 29], ['vt_anel', 20, 32], ['vt_prisao', 25, 38],
                        ['vt_juizo', 35, 40], ['vt_ciclone', 45, 54], ['vt_cortes', 55, 44], ['vt_orbita', 65, 51], ['vt_iai', 75, 50]] },
            t2: { buff: 'vt2_c_bastiao', crit: 'c2_ira', dano: 'c2_fe',
                  tec: [['vt2_c_ruptura', 1, 78], ['vt2_c_vendaval', 10, 77], ['vt2_c_martelo', 20, 56], ['vt2_c_espectral', 45, 79], ['vt2_c_cataclismo', 60, 75]] } },
    };
    // ordem de compra de um Tier: rank 1 em tudo (na ordem que libera) → crítico e as de maior dano/s
    function planoTier(T) {
        if (!T) return [];
        const L = [];
        for (const [id] of T.tec) L.push([id, 1]);
        L.push([T.buff, 1]);
        for (const x of (T.extra || [])) L.push([x, 1]);
        const top = T.tec.slice().sort((a, b) => b[2] - a[2]).map((x) => x[0]);
        const c = T.crit || T.dano;
        L.push([c, 1], [top[0], 2], [top[1], 2], [c, 2], [top[2], 2], [top[0], 3], [top[1], 3], [T.dano, 1], [c, 3],
               [top[2], 3], [top[3], 2], [top[4], 2], [T.buff, 2], [top[0], 4], [top[1], 4], [c, 4], [top[2], 4], [T.dano, 2], [top[3], 3]);
        return L.filter((x) => x[0]);
    }
    // v0.21: no Tier 2+ NÃO gasta ponto em técnica fraca do Tier 1. Do Tier 1 só entra o que vai pra barra
    // (as 8 melhores somando os dois Tiers: reforço + as de maior dano/s) e o crítico do Tier 1 (barato).
    // Ordem: rank 1 nas técnicas do Tier 2 → rank 1 nas do Tier 1 que vão pra barra → críticos → ranks das
    // de maior dano/s (dos dois Tiers juntos). Foi o que fiz na Arqueira em 16/12 (Nv 57, 30 pontos).
    function planoTier2(P) {
        const T1 = P.t1, T2 = P.t2;
        const barra = prioridadeBarraTier(P, 2).slice(0, 8);
        const t1Barra = barra.filter((id) => T1.tec.some((x) => x[0] === id) || id === T1.buff);
        const dps = {}; for (const x of T1.tec.concat(T2.tec)) dps[x[0]] = x[2];
        const top = barra.filter((id) => dps[id]).sort((a, b) => dps[b] - dps[a]);
        const c2 = T2.crit || T2.dano, c1 = T1.crit || T1.dano;
        const L = [];
        for (const [id] of T2.tec) L.push([id, 1]);
        L.push([T2.buff, 1]);
        for (const id of t1Barra) L.push([id, 1]);
        for (const x of (T2.extra || [])) L.push([x, 1]);
        L.push([c2, 1], [c1, 1], [top[0], 2], [top[1], 2], [top[2], 2], [c2, 2], [top[3], 2], [c1, 2], [top[0], 3], [top[1], 3],
               [T2.dano, 1], [c2, 3], [top[2], 3], [top[4], 2], [top[5], 2], [T2.buff, 2], [top[0], 4], [top[1], 4], [c2, 4], [T2.dano, 2], [top[2], 4]);
        return L.filter((x) => x[0]);
    }
    const ehDoTier2 = (P, id) => /^vt2_/.test(id) || [P.t2.crit, P.t2.dano, P.t2.buff].concat(P.t2.extra || []).includes(id);
    function prioridadeBarraTier(P, tr) {
        const ts = [P.t1].concat(tr >= 2 ? [P.t2] : []);
        const buffs = ts.map((t) => t.buff).reverse();
        const tec = ts.flatMap((t) => t.tec).sort((a, b) => b[2] - a[2]).map((x) => x[0]);
        return buffs.concat(tec);
    }
    let classeCache = '';
    function classe() {
        if (classeCache) return classeCache;
        const ids = Array.from(document.querySelectorAll('.rhb-sk[data-rhbid^="vt"], button.rcb-sk img'))
            .map((e) => e.dataset && e.dataset.rhbid ? e.dataset.rhbid : (e.getAttribute('src') || '').split('/').pop());
        for (const id of ids) {
            const m = String(id).match(/^vt\d?_([alfsm])_/);
            if (m) { classeCache = { a: 'arqueira', l: 'lutador', f: 'heroifoice', s: 'sacerdotisa', m: 'magico' }[m[1]]; break; }
            if (/^vt2?_?c?_?(corte|estocada|tormenta|ruptura|vendaval)/.test(id)) { classeCache = 'cavaleiro'; break; }
        }
        if (classeCache) log(`classe: ${PERFIS[classeCache].nome}`);
        return classeCache || 'arqueira';
    }
    const perfil = () => PERFIS[classe()] || PERFIS.arqueira;
    // barra: reforços primeiro, depois o maior dano/s (Tier atual + anteriores)
    function prioridadeBarra() {
        const P = perfil(), tr = tier();
        const ts = [P.t1].concat(tr >= 2 ? [P.t2] : []);
        const buffs = ts.map((t) => t.buff).reverse();
        const tec = ts.flatMap((t) => t.tec).sort((a, b) => b[2] - a[2]).map((x) => x[0]);
        return buffs.concat(tec);
    }

    // ===================== UTILITÁRIOS =====================
    const visivel = (el) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        if (!(r.width > 0 && r.height > 0) || getComputedStyle(el).visibility === 'hidden') return false;
        // 3.43.106: itens do Menu de Funções novo continuam no DOM quando o menu está fechado
        // (deslocados para fora da tela); exige o centro dentro da janela.
        let vw = 0, vh = 0;
        try { vw = window.innerWidth || 0; vh = window.innerHeight || 0; } catch (_) {}
        if (vw && vh) {
            const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
            if (!(cx > 0 && cy > 0 && cx < vw && cy < vh)) return false;
        }
        return true;
    };
    const txt = (e) => (e ? (e.innerText || e.textContent || '') : '').replace(/\s+/g, ' ').trim();
    const espera = async (ms) => {
        const geracao = geracaoCampo;
        if (RT) await RT.esperar(ms, MODOS); else await new Promise(r => setTimeout(r, ms));
        if (RT && (geracao !== geracaoCampo || !campoPermitido())) throw Object.assign(new Error('Campo interrompido'),{name:'ArcPausa'});
    };
    const ultimo = {};
    const pode = (k, ms) => { const a = Date.now(); if ((ultimo[k] || 0) + ms > a) return false; ultimo[k] = a; return true; };
    function clicar(el) {
        if (RT && (!RT.canAct(MODOS) || !campoPermitido() || (tarefaCampo && tarefaCampo.geracao !== geracaoCampo))) return false;
        return acionar(el);
    }
    function acionar(el) {
        if (!el || typeof globalThis.VTAHK?.clique !== 'function') return false;
        VTAHK.clique(el);
        return true;
    }

    // ===================== LEITURA DO JOGO =====================
    const nivel = () => { const m = txt(document.querySelector('.rpv-par')).match(/Nv\s*(\d+)/); return m ? +m[1] : 0; };
    const mapaAtual = () => txt(document.querySelector('.rmp-mini')).replace(/^[\d,\s]+/, '');
    // 3.43.20: na Praça (cidade), com o Automático ligado, o jogo ataca os bonecos de treino.
    const naCidade = () => /^Praça/i.test(mapaAtual());
    const pctBarra = (sel) => { const i = document.querySelector(sel); const w = i && i.firstElementChild && parseFloat(i.firstElementChild.style.width); return isNaN(w) ? 100 : w; };
    const xpTexto = () => txt(document.querySelector('.hc-xp'));
    const ouro = () => parseInt(txt(document.querySelector('.cw-gold')).replace(/\D/g, ''), 10) || 0;
    // Tier = quantas abas de "Luta" (I, II, III, IV) estão liberadas na janela de habilidades
    const tier = () => Math.max(1, Array.from(document.querySelectorAll('.rhb-aba')).slice(0, 4).filter((a) => !a.classList.contains('is-lock')).length);
    function mapaAlvo(nv) {
        let alvo = MAPAS[0];
        for (const m of MAPAS) if (nv >= m[2]) alvo = m;   // o mapa mais alto que o nível já libera
        return alvo;
    }
    // 3.43.16: mapa do nível para o farm forçado, pulando os bloqueados por chefe ou por nível (acesso().ok === false).
    function mapaFarmDoNivel(nv) {
        const alvo = mapaAlvo(nv);
        for (let i = MAPAS.indexOf(alvo); i >= 0; i--) {
            const m = MAPAS[i], e = acesso(m);
            if (!e || e.ok !== false) return m;
        }
        return alvo;
    }
    // ===================== ATRIBUTOS =====================
    // Tier 1: tudo em Força. Tier 2+: Força até o Dano Físico passar do limite, depois Inteligência até 95, depois Força.
    const LIMITE_FISICO = { 1: 999999, 2: 560, 3: 1100, 4: 1100 };
    function lerStatus() {
        const st = document.getElementById('panelStatus');
        const t = txt(st);
        const n = (re) => { const m = t.match(re); return m ? parseFloat(m[1].replace(',', '.')) : 0; };
        return {
            pontos: n(/Pontos disponíveis:\s*(\d+)/),
            fisico: n(/Dano Físico\s*([\d.,]+)/),
            int: n(/Inteligência\s*(\d+)/),
        };
    }
    // 3.38.0: no Completo quem gasta pontos é o farm (unificado/farm.js). O antigo preset 'original',
    // único caso em que o Upar gastava pontos com o runtime, não existe mais, e os ramos foram removidos.
    function pontosPermitidos() { return !RT; }
    async function distribuirAtributos() {
        if (RT) return false;
        const st = document.getElementById('panelStatus');
        if (!st) return false;
        let s = lerStatus();
        if (s.pontos <= 0) return false;
        const tr = tier();
        let gastos = 0;
        while (s.pontos > 0 && gastos < 50) {
            if (!pontosPermitidos()) break;
            let attr = 'forca';
            if (perfil().magico) attr = 'inteligencia';          // v0.20: Mágico e Sacerdotisa: dano vem da Inteligência
            else if (tr >= 2 && s.fisico >= LIMITE_FISICO[tr] && s.int < 95) attr = 'inteligencia';
            clicar(st.querySelector(`.attr-btn[data-attr="${attr}"]`));
            const antes = s.pontos;
            await espera(150);
            s = lerStatus();
            if (antes <= s.pontos) break;
            gastos += antes - s.pontos;
        }
        if (!gastos) return false;
        await espera(300);
        if (!pontosPermitidos()) return false;
        clicar(document.querySelector('.ric-ok'));          // confirma os pontos
        await espera(500);
        log(`atributos: +${gastos} ponto(s)`);
        return true;
    }

    // ===================== HABILIDADES E MAESTRIAS =====================
    // Os pontos são os mesmos pra técnicas e maestrias. Maestria custa ouro também.
    // Prioridade: rank 1 nas técnicas novas → Ritmo de Caça 5 e Mente Afiada 5 → resto das técnicas.
    const MAESTRIAS = [            // [aba, id, rank desejado] na ordem do guia
        ['Mestre do Up', 'u_ritmo_caca', 5],
        ['Arcanista', 'a_mente_afiada', 5],
        ['Arcanista', 'a_poder_arcano', 5],
        ['Arcanista', 'a_barreira', 2],
        ['Arcanista', 'a_tempestade', 1],
    ];
    const PTS_RANK_MAESTRIA = [1, 1, 2, 2, 3];      // pontos de cada rank (1º ao 5º)
    const OURO_RANK_MAESTRIA = [150, 250, 400, 600, 900];   // ouro de cada rank (1º ao 5º)
    let custoOuroHab = 50;                          // estimativa do ouro de 1 rank de habilidade (vai se ajustando)
    const pontosHab = () => parseInt(txt(document.querySelector('.rhb-pts b')), 10) || 0;
    const rankNo = (el) => { const m = txt(el && el.querySelector('.rhb-lv, .rmm-lv')).match(/(\d+)\s*\/\s*(\d)/); return m ? +m[1] : 0; };
    const custoDoBotao = (b) => { const m = (b && b.title || '').match(/custa\s*(\d+)/); return m ? +m[1] : 1; };
    async function abrirAba(re) {
        // 3.43.119: as últimas abas de Maestria (Arcanista, Gladiador) ficam abaixo da dobra da lista
        // lateral; o clique físico não trocava a aba e o bot reservava os pontos para sempre. O jogo
        // recria os botões a cada troca, então a aba ativa precisa ser relida do DOM depois do clique.
        const achar = () => Array.from(document.querySelectorAll('.rhb-aba')).find((a) => re.test(txt(a)));
        const diag = (m) => { try { localStorage.setItem('vtHabAba', String(m).slice(0, 200)); } catch (_) {} };
        let aba = achar();
        if (!aba || aba.classList.contains('is-lock')) { diag('sem aba ou lock ' + re); return false; }
        if (aba.classList.contains('is-on')) { diag('ja ativa ' + re); return true; }
        try { aba.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (_) {}
        await espera(150);
        clicar(aba);
        await espera(600);
        aba = achar();
        if (aba && !aba.classList.contains('is-on')) {
            try { aba.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (_) {}
            await espera(100);
            clicar(aba);
            await espera(500);
            aba = achar();
        }
        if (aba && !aba.classList.contains('is-on')) {
            try { aba.click(); await espera(400); } catch (_) {}
            aba = achar();
        }
        const ok = !!aba && aba.classList.contains('is-on');
        diag((ok ? 'ok ' : 'falhou ') + re);
        return ok;
    }
    // v0.3.1: só abre a janela de habilidades quando algo mudou (pontos, ouro ou nível) desde a última
    // tentativa sem compra. Antes ela abria a cada 15s à toa quando os pontos estavam guardados p/ maestria.
    let ultimaTentativaHab = '';
    async function distribuirHabilidades() {
        // v0.7.1: com a janela fechada o jogo NÃO mostra os pontos (fica vazio) — antes o bot achava que eram 0
        // e nunca abria a janela. Agora ele abre quando o nível ou o ouro mudam, ou a cada 5 min.
        const chave = `${nivel()}|${Math.floor(ouro() / 200)}`;
        if (chave === ultimaTentativaHab && !pode('hab-forcado', 300000)) return false;
        const ov = document.getElementById('rhbOverlay');
        const abriu = !ov || !visivel(ov);
        if (abriu) {
            const hab = () => [...document.querySelectorAll('.rtp-hab')].find(visivel);
            clicar(hab()); await espera(700);
        }
        let compras = 0;
        try {
            if (pontosHab() <= 0) { ultimaTentativaHab = `${nivel()}|${Math.floor(ouro() / 200)}`; return false; }
            const nv = nivel();
            // PRIORIDADE (v0.7, combinado com o jogador):
            //   1º) rank 1 em toda técnica de dano que liberar
            //   2º) RITMO DE CAÇA até o 5 (Mestre do Up, +10% de XP) — guarda ponto e ouro só pra ele
            //   3º) técnicas "baratas" (rank que custa até 4 pontos), na ordem do guia
            //   4º) Mente Afiada (Arcanista, crítico) — quando o que sobrou nas técnicas é caro (8+ pontos)
            //   5º) técnicas caras (rank 4, 8 pontos)
            //   6º) Poder Arcano, Barreira e Tempestade Arcana
            // Por quê: no começo, 1 rank de técnica dá ~+10% de dano numa magia por 2–4 pontos; o rank de
            // Mente Afiada dá ~+1,5% no dano total. Quando os ranks de técnica passam a custar 8 pontos,
            // a Mente Afiada fica mais vantajosa por ponto.
            const comprarTecnicas = async (filtro, maxCusto, reservaPts, reservaOuro) => {
                let n = 0;
                // v0.20: plano da classe, Tier a Tier — no Tier 2+ as técnicas do Tier 2 (aba II) vêm primeiro
                const P = perfil();
                let abas = [[/^I$/, classe() === 'arqueira' ? HAB_T1 : planoTier(P.t1)]];
                if (tier() >= 2 && P.t2) {
                    const pl = planoTier2(P);
                    abas = [[/^II$/, pl.filter((x) => ehDoTier2(P, x[0]))], [/^I$/, pl.filter((x) => !ehDoTier2(P, x[0]))]];
                }
                for (const [reAba, PLANO] of abas) {
                if (!(await abrirAba(reAba))) continue;
                for (let volta = 0; volta < 40; volta++) {
                    const livre = pontosHab() - reservaPts;
                    if (livre <= 0) break;
                    if (nv >= 20 && ouro() - reservaOuro < custoOuroHab) break;    // habilidade custa ouro a partir do Nv 20
                    const item = PLANO.filter(filtro).find(([id, alvo]) => {
                        const el = document.querySelector(`.rhb-sk[data-rhbid="${id}"]`);
                        if (!el || rankNo(el) >= alvo) return false;
                        const b = el.querySelector('.rhb-mais');
                        const c = custoDoBotao(b);
                        return b && !b.disabled && c <= livre && c <= maxCusto;
                    });
                    if (!item) break;
                    if (!pontosPermitidos()) break;
                    const antes = pontosHab(), ouroAntes = ouro();
                    clicar(document.querySelector(`.rhb-sk[data-rhbid="${item[0]}"] .rhb-mais`));
                    await confirmarCustoOuro();
                    await espera(300);
                    if (pontosHab() >= antes) break;          // não comprou (falta ouro?): para aqui
                    const gasto = ouroAntes - ouro();
                    if (gasto > 0) custoOuroHab = Math.max(custoOuroHab, gasto);
                    n++;
                }
                }
                return n;
            };
            // compra ranks de uma maestria até o alvo; devolve {r, travado}
            const comprarMaestria = async (nomeAba, id, alvo) => {
                if (!(await abrirAba(new RegExp(nomeAba)))) return { r: 0, travado: true };
                let no = document.querySelector(`.rmm-no[data-rhbid="${id}"]`);
                for (let i = 0; i < 5 && no && rankNo(no) < alvo; i++) {
                    const b = no.querySelector('.rhb-mais');
                    if (!b || b.disabled) break;                       // falta nível, ponto ou ouro
                    if (!pontosPermitidos()) break;
                    const antes = pontosHab();
                    clicar(b); await confirmarCustoOuro(); await espera(400);
                    if (pontosHab() >= antes) break;
                    compras++;
                    no = document.querySelector(`.rmm-no[data-rhbid="${id}"]`);
                    log(`maestria: ${txt(no && no.querySelector('.rmm-nm')) || id} → rank ${rankNo(no)}`);
                }
                return { r: rankNo(no), travado: !no || no.classList.contains('is-lock') };
            };
            // 1º
            compras += await comprarTecnicas(([id, alvo]) => /^vt/.test(id) && alvo === 1, 99, 0, 0);
            // 2º Ritmo de Caça
            let reservaPts = 0, reservaOuro = 0;
            if (nv >= 10) {
                const rc = await comprarMaestria('Mestre do Up', 'u_ritmo_caca', 5);
                if (!rc.travado && rc.r < 5) { reservaPts = PTS_RANK_MAESTRIA[rc.r]; reservaOuro = OURO_RANK_MAESTRIA[rc.r]; }
            }
            // 3º técnicas baratas (guardando o próximo rank do Ritmo)
            compras += await comprarTecnicas(() => true, 4, reservaPts, reservaOuro);
            // 4º, 5º e 6º só depois do Ritmo de Caça completo
            if (nv >= 10 && reservaPts === 0) {
                await comprarMaestria('Arcanista', 'a_mente_afiada', 5);
                compras += await comprarTecnicas(() => true, 99, 0, 0);
                for (const [aba, id, alvo] of MAESTRIAS.filter((m) => !['u_ritmo_caca', 'a_mente_afiada'].includes(m[1]))) {
                    await comprarMaestria(aba, id, alvo);
                }
            }
            const reserva = reservaPts;
            if (compras) log(`habilidades/maestrias: ${compras} compra(s)` + (reserva ? ` · guardando ${reserva} ponto(s) e ${reservaOuro} de ouro p/ o Ritmo de Caça` : ''));
            else {
                if (RT && pontosHab() && pode('log-reserva',120000)) log('Pontos · ' + pontosHab() + ' de habilidade livres, sem compra disponível no plano ou saldo insuficiente');
                ultimaTentativaHab = chave;
            }
            return compras > 0;
        } finally {
            try {
                await abrirAba(/^I$/);
                aprendidas = Array.from(document.querySelectorAll('.rhb-sk[data-rhbid^="vt_"]')).filter((el) => rankNo(el) >= 1).map((el) => el.dataset.rhbid);
                if (tier() >= 2 && await abrirAba(/^II$/)) aprendidas = aprendidas.concat(Array.from(document.querySelectorAll('.rhb-sk[data-rhbid^="vt2_"]')).filter((el) => rankNo(el) >= 1).map((el) => el.dataset.rhbid));
            } catch (e) {}
            if (abriu) { clicar(document.querySelector('.rhb-x')); await espera(300); }
        }
    }

    // v0.8: fecha janelas que o bot abriu e que ficavam na tela (Caçada, Achar grupo)
    function fecharJanelasSoltas() {
        for (const id of ['rgpAchar', 'rgpConvite', 'rgpAuto']) {
            const w = document.getElementById(id);
            if (visivel(w)) { const x = w.querySelector('.rgp-win-x'); if (x) VTAHK.clique(x); }
        }
        const cc = document.querySelector('.up-city-close');
        if (visivel(cc) && paineisCacada().some(visivel) && !lerCacada().chefe) VTAHK.clique(cc);   // v0.12: na luta de chefe, não fecha
    }
    // fecha a janela do mapa (M) se ela estiver aberta — v0.4: antes ela às vezes ficava aberta e travava o Automático
    function fecharMapa() {
        const ov = document.getElementById('rmpOverlay');
        if (ov && getComputedStyle(ov).display !== 'none') { const x = ov.querySelector('.rmp-x'); if (x) VTAHK.clique(x); }
    }
    // 3.43.18: janelas do jogo que ficam abertas por engano (Mapa do Mundo, Ranking, menu Esc, ficha, habilidades,
    // missões e conquistas) bloqueiam os cliques do bot e travam o Upar e o farm de poções. Fecha uma por vez.
    function fecharJanelasPresas() {
        // 3.43.149/153: Monitor de FPS (Análise) aberto por engano cobre botões e trava cliques importantes.
        // O X abre a confirmação ".pfm-modal" ("Desligar e apagar"); confirma primeiro para não ficar em loop.
        const pfmModal = [...document.querySelectorAll('.pfm-modal')].find(visivel);
        if (pfmModal) {
            const sim = pfmModal.querySelector('button[data-m="sim"], button[data-m="ok"]') || pfmModal.querySelector('button[data-m]');
            if (visivel(sim)) { sim.click(); return true; }
        }
        const pfm = document.querySelector('.pfm-raiz');
        if (pfm && visivel(pfm)) {
            // 3.43.154: fecha pelo DOM (não depende de clique físico no modal, que ficava preso em loop).
            try { if (globalThis.ARC_PERF?.ligado?.()) { globalThis.ARC_PERF.desligar(true); return true; } } catch (_) {}
            const x = pfm.querySelector('[data-a="fechar"]'); if (visivel(x)) { x.click(); return true; }
        }
        const mundo = document.getElementById('amuTela');
        if (visivel(mundo)) {
            const x = ['.amf-x', '.amut-x'].map(s => document.querySelector(s)).find(visivel);
            if (x) { VTAHK.clique(x); return true; }
        }
        const mapa = document.getElementById('rmpOverlay');
        if (mapa && getComputedStyle(mapa).display !== 'none') { const x = mapa.querySelector('.rmp-x'); if (x) { VTAHK.clique(x); return true; } }
        // 3.44.4: Mapa-Múndi da Caçada (#panelMapa) aberto por engano cobre o mapa e trava o teleporte.
        const mapaCac = document.getElementById('panelMapa');
        if (visivel(mapaCac)) { const voltar = mapaCac.querySelector('#btnHuntBackCity'); if (visivel(voltar)) { VTAHK.clique(voltar); return true; } }
        // 3.44.5: Grimório aberto cobre o jogo inteiro e travava evolução/teleporte/farm.
        const grim = document.getElementById('grimTela');
        if (visivel(grim)) { const x = grim.querySelector('.gr-x'); if (visivel(x)) { VTAHK.clique(x); return true; } }
        const ranking = document.getElementById('rrkOverlay');
        if (ranking && !ranking.hidden) { const x = ranking.querySelector('.rrk-x'); if (x) { VTAHK.clique(x); return true; } }
        const conq = document.getElementById('rcqWin');
        if (conq && !conq.hidden) { const x = conq.querySelector('.rcq-x'); if (x) { VTAHK.clique(x); return true; } }
        const ficha = document.getElementById('ricOverlay');
        if (visivel(ficha)) { const x = ficha.querySelector('.ric-info .ric-x'); if (x) { VTAHK.clique(x); return true; } }
        const hab = document.getElementById('rhbOverlay');
        if (visivel(hab)) { const x = hab.querySelector('.rhb-x'); if (x) { VTAHK.clique(x); return true; } }
        const miss = document.getElementById('lvmOv');
        if (visivel(miss)) { const x = miss.querySelector('.lvm-x'); if (x) { VTAHK.clique(x); return true; } }
        // 3.43.82: com o Menu de Funções aberto, o botão rtp-menu fica coberto pelo próprio painel
        // e o clique físico não fecha nada. O X do painel é #rtpMenu .rml-x.
        const menu = document.querySelector('#rtpMenu .rml-x') || document.querySelector('button.rtp-menu.is-on');
        if (menu && visivel(menu)) { VTAHK.clique(menu); return true; }
        return false;
    }

    // ===================== TELEPORTE (Mapa → Mundo) =====================
    // Abre o mapa (M) → "Mundo" → escolhe o mapa na lista. Funciona sem VIP.
    const navegacao = { clicar, espera };
    async function abrirMundo({ clicar, espera } = navegacao) {
        if (RT?.atividadeAtual() === 'chefesXP' && tarefaCampo) tarefaCampo.mapaAberto = true;
        // 3.43.80: Menu de Funções aberto (ex.: depois de religar a Caçada) cobre o botão Mundo e
        // impedia a lista de mapas de abrir. Fecha antes de navegar.
        const menuAberto = document.querySelector('#rtpMenu .rml-x') || document.querySelector('button.rtp-menu.is-on');
        if (menuAberto && visivel(menuAberto)) { clicar(menuAberto); await espera(450); }
        clicar(document.querySelector('.rmp-ob[title="Mapa (M)"]'));
        await espera(800);
        const mundo = Array.from(document.querySelectorAll('.rmp-at')).find((b) => /Mundo/.test(txt(b) + ' ' + (b.title || '')));
        if (!mundo) throw new Error('não achei o botão "Mundo" no mapa');
        clicar(mundo);
        await espera(900);
        const tela = document.getElementById('amuTela');
        if (!visivel(tela)) throw new Error('a lista de mapas não abriu');
        return tela;
    }
    function fecharMundo(clicar = navegacao.clicar) {
        for (const s of ['.amf-x', '.amut-x']) { const b = document.querySelector(s); if (visivel(b)) clicar(b); }
        fecharMapa();
    }
    async function selecionarNaLista(tela, id, nome, { clicar, espera } = navegacao) {
        let li = tela.querySelector(`.amut-li[data-li="${id}"]`);
        const pags = tela.querySelectorAll('.amu-pags i');
        for (let i = 0; !li && i < pags.length; i++) {
            clicar(tela.querySelector(`.amu-pags i[data-ip="${i}"]`));
            await espera(400);
            li = tela.querySelector(`.amut-li[data-li="${id}"]`);
        }
        // 3.43.101: a lista nova é dividida por faixas/regiões com setas (.amu-seta.esq/.dir) e
        // não tem mais .amu-pags. Depois de evoluir de Tier o personagem volta ao Nv 1 mas continua
        // no mapa antigo, então a lista abre na região errada (ex.: Região 4) e não achava Clareira.
        if (!li) {
            const assinatura = () => Array.from(tela.querySelectorAll('.amut-li')).map(l => l.getAttribute('data-li')).join('|');
            const mover = async (sel) => {
                const b = Array.from(tela.querySelectorAll(sel)).find(visivel) || tela.querySelector(sel);
                if (!b || b.disabled || b.classList.contains('off')) return false;
                const antes = assinatura();
                clicar(b);
                await espera(400);
                return assinatura() !== antes;
            };
            for (let i = 0; i < 25 && !li; i++) {
                if (!(await mover('.amu-seta.esq'))) break;
                li = tela.querySelector(`.amut-li[data-li="${id}"]`);
            }
            for (let i = 0; !li && i < 30; i++) {
                if (!(await mover('.amu-seta.dir'))) break;
                li = tela.querySelector(`.amut-li[data-li="${id}"]`);
            }
        }
        if (!li) throw new Error('não achei ' + nome + ' na lista de mapas');
        // 3.43.21: o mapa abre com a ficha do mapa atual (overlay de tela cheia #amuFicha) por cima
        // da lista e engolia o clique no item. Fecha a ficha antes de escolher o destino.
        const ficha = document.querySelector('.amf-x');
        if (visivel(ficha)) { clicar(ficha); await espera(350); }
        clicar(li);
        await espera(600);
    }
    // devolve: 'ok', 'chefe' (precisa vencer o chefe do mapa anterior) ou lança erro
    async function irParaMapa(m, valido=()=>true, nav=navegacao) {
        const { clicar, espera } = nav;
        const [id, nome] = m;
        if (RT?.atividadeAtual() === 'chefesXP' && tarefaCampo) tarefaCampo.destino = nome;
        log('indo para ' + nome);
        pausaAuto = true;
        setTimeout(() => { pausaAuto = false; }, 12000);
        const tela = await abrirMundo(nav);
        await selecionarNaLista(tela, id, nome, nav);
        const ir = Array.from(document.querySelectorAll('.amf-ir')).find((b) => !b.classList.contains('amf-enf'));
        if (!ir || ir.classList.contains('off')) {
            const motivo = txt(ir);
            fecharMundo(clicar);
            if (/Chefe/i.test(motivo)) return 'chefe';
            if (/Você está aqui/i.test(motivo)) return 'ok';   // 3.43.20: o jogo já está neste mapa
            throw new Error(nome + ' bloqueado: ' + motivo);
        }
        if(!valido()){fecharMundo(clicar);return 'cancelado';}
        clicar(ir);
        if (nav.confirmarViagem) return nav.confirmarViagem(nome);
        await espera(4000);
        if(!valido()){confirmarDialogo(false);return 'cancelado';}
        confirmarDialogo(true);
        await espera(3000);
        return 'ok';
    }

    // ===================== CHEFE DO MAPA =====================
    // Pra liberar o próximo mapa é preciso vencer o chefe do mapa atual (ex.: Krolgar na Clareira).
    const tentativasChefe = new Map();
    async function enfrentarChefe(m) {
        const [id, nome] = m;
        const progressao = RT?.atividadeAtual() !== 'mapa';
        const agora = Date.now();
        const recentes = (tentativasChefe.get(id) || []).filter(t => agora - t < 300000);
        if (progressao && recentes.length >= 3) {
            const segundos = Math.ceil((recentes[0] + 300000 - agora) / 1000);
            log('Chefe de ' + nome + ' · 3 entradas em 5 min · nova tentativa em ' + segundos + ' s');
            return false;
        }
        log('Abrindo chefe de ' + nome);
        pausaAuto = true;
        setTimeout(() => { pausaAuto = false; }, 9000);
        const tela = await abrirMundo();
        await selecionarNaLista(tela, id, nome);
        const aba = Array.from(document.querySelectorAll('.amf-aba')).find((a) => txt(a) === 'Chefe');
        if (aba) { clicar(aba); await espera(500); }
        const enf = document.querySelector('.amf-ir.amf-enf');
        if (!enf || enf.classList.contains('off')) { fecharMundo(); throw new Error('chefe de ' + nome + ' ainda não liberou'); }
        if (enf.disabled || !visivel(enf) || !cfg.ligado || (progressao && !emUp())) {
            fecharMundo();
            return false;
        }
        if (RT?.atividadeAtual() === 'chefesXP') chefeProgressaoMisto = {ate:Date.now()+20000,entrou:false};
        clicar(enf);
        await espera(5000);
        if (!cfg.ligado || (progressao && !emUp())) return false;
        if (!naArenaChefe() && !naLutaPainel()) confirmarDialogo(true);
        if (!progressao) return true;
        for (let i = 0; i < 12 && emUp(); i++) {
            if (naArenaChefe() || naLutaPainel()) {
                recentes.push(Date.now());
                tentativasChefe.set(id, recentes);
                log('Chefe de ' + nome + ' · entrada confirmada');
                return true;
            }
            await espera(250);
        }
        log('Chefe de ' + nome + ' · entrada não confirmada, sem contar derrota');
        if (RT?.atividadeAtual() === 'chefesXP') chefeProgressaoMisto = null;
        return false;
    }
    const naArenaChefe = () => /^Arena/i.test(mapaAtual()) || /(?:Boss|Chefe)\s*[·—]/i.test(mapaAtual());
    // ARC 5.6: na arena nova o chefe pode ficar preso esperando a libertação; não solta skill nem liga o Automático antes.
    const esperandoPreso = () => {
        const raiz = document.documentElement;
        return visivel(document.querySelector('#wbPreso')) ||
            !!(raiz?.classList?.contains('arc-preso') || raiz?.classList?.contains('arc-cena'));
    };
    function emChefeProgressaoMisto() {
        if (!chefeProgressaoMisto) return false;
        if (naArenaChefe() || naLutaPainel()) { chefeProgressaoMisto.entrou = true; chefeProgressaoMisto.saiuEm = 0; return true; }
        // 3.43.66: depois de matar o chefe o minimapa pode deixar de dizer "Chefe —"; segura a fase
        // de progressão por alguns segundos para o laço do baú levar o herói até o baú e teleportar.
        if (chefeProgressaoMisto.entrou && ultimoChefeMapa && !bauChefeChego) {
            if (!chefeProgressaoMisto.saiuEm) chefeProgressaoMisto.saiuEm = Date.now();
            if (Date.now() - chefeProgressaoMisto.saiuEm < 15000) return true;
        }
        if (chefeProgressaoMisto.entrou || Date.now() > chefeProgressaoMisto.ate) { chefeProgressaoMisto = null; return false; }
        return true;
    }
    let ultimoChefeMapa = null, bauChefeSaiuEm = 0, bauChefeChego = false, bauChefeAberto = false;
    function cuidarBauChefeMapa() {
        // A Caixa de Boss nova (.cr-boss-box) é clicada pelo laço do Chefes; o Upar só espera.
        try {
            const docs = [document];
            for (const f of document.querySelectorAll('iframe')) { try { if (f.contentDocument) docs.push(f.contentDocument); } catch (_) {} }
            if (docs.some((d) => [...d.querySelectorAll('.cr-boss-box')].some((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }))) { bauChefeAberto = false; pausaAuto = false; return true; }
        } catch (e) {}
        let W;
        try {
            const pagina = typeof unsafeWindow !== 'undefined' ? unsafeWindow : globalThis;
            W = pagina.ARC_VTCACA?.palcoWin?.() || document.querySelector('iframe')?.contentWindow;
        } catch (e) { return false; }
        const C = W?.VT_CHEFE, V = W?.VT_MP;
        const bruto = C?.mpChefe?.() || C?.estado?.();
        const e = bruto ? { x: bruto.x, y: bruto.y, hp: bruto.stats ? bruto.stats.hp : bruto.hp } : null;
        if (e && Number.isFinite(e.x) && Number.isFinite(e.y)) { ultimoChefeMapa = { x: e.x, y: e.y }; bauChefeSaiuEm = 0; bauChefeChego = false; }
        if (e && e.hp > 0) { bauChefeAberto = false; return false; }
        const heroi = C?.heroi?.();
        if (heroi?.stats?.dead) { ultimoChefeMapa = null; bauChefeSaiuEm = 0; bauChefeChego = false; bauChefeAberto = false; pausaAuto = false; return false; }
        if (!ultimoChefeMapa) { bauChefeAberto = false; pausaAuto = false; return false; }
        const naArena = naLutaPainel() || naArenaChefe();
        const distancia = heroi ? Math.hypot(heroi.x - ultimoChefeMapa.x, heroi.y - ultimoChefeMapa.y) : Infinity;
        if (!naArena) {
            // 3.43.66: se o minimapa já não marca arena mas o herói ainda está longe do baú,
            // continua indo até ele por até 15 s (o baú cai no ponto do chefe e teleporta à cidade).
            if (bauChefeChego || distancia <= 18) { ultimoChefeMapa = null; bauChefeSaiuEm = 0; bauChefeChego = false; bauChefeAberto = false; pausaAuto = false; return false; }
            if (!bauChefeSaiuEm) bauChefeSaiuEm = Date.now();
            if (Date.now() - bauChefeSaiuEm > 15000) { ultimoChefeMapa = null; bauChefeSaiuEm = 0; bauChefeChego = false; bauChefeAberto = false; pausaAuto = false; return false; }
        }
        if (!V || !heroi) return true;
        bauChefeAberto = true;
        pausaAuto = true;
        // 3.44.0: Automatico liga/desliga pela tecla fisica (F via AHK), nao por VT_MP.auto() direto.
        const autoFisico = (ligar) => {
            if (typeof VTAHK !== 'undefined' && typeof VTAHK.auto === 'function') VTAHK.auto(V, !!ligar);
        };
        if (distancia > 18) {
            if (V._dbg?.().auto) autoFisico(false);
            if (pode('bau-chefe-mapa', 1000)) {
                const k = +dadosDoMapa()?.ks || 1.3;
                // 3.44.0: vai ate o bau por clique fisico no chao (ponte AHK), nao por VT_MP.vaiPara() direto.
                if (typeof VTAHK !== 'undefined' && typeof VTAHK.cliqueMundo === 'function') VTAHK.cliqueMundo(W, ultimoChefeMapa.x * k, ultimoChefeMapa.y * k);
            }
            status('indo ao baú do chefe de mapa');
        } else {
            bauChefeChego = true;
            if (!V._dbg?.().auto) autoFisico(true);
            status('pegando o baú do chefe de mapa');
        }
        return true;
    }

    // caixas "Ir para X?": confirma só quando o próprio bot pediu; senão cancela
    function confirmarDialogo(sim) {
        const box = document.getElementById('cfmBox');
        if (!visivel(box)) return false;
        const texto = txt(box);
        // v0.5.1: só mexe nas caixas de "Ir para ...?". As outras (ex.: "Evoluir custa ouro") são tratadas onde o bot pediu.
        // 3.43.67: no Upar avulso também fecha "Próximo mapa liberado" (Agora não); no unificado o Chefes cuida.
        if (!sim && !/Ir para/i.test(texto) && !(!RT && /(?:pr[óo]ximo\s+)?mapa\s+liberado/i.test(texto))) return false;
        // 3.43.80: confirmação "Caçada automática está ligada → Pausar caçada e enfrentar" usa o #cfmYes fixo.
        if (sim && /Pausar caçada e enfrentar|caçada será pausada/i.test(texto)) {
            const simC = box.querySelector('#cfmYes');
            if (simC && visivel(simC)) { clicar(simC); return true; }
        }
        const alvo = Array.from(box.querySelectorAll('button')).find((b) => (sim ? /^Ir$|Sim|Confirmar|Entendi|enfrentar|Ir até o líder/i : /Cancelar|Não/i).test(txt(b)))
            || (!sim ? box.querySelector('#cfmNo') : null);
        if (alvo) clicar(alvo);
        return !!alvo;
    }
    // v0.5.1: a partir do Nv 20 evoluir habilidade custa OURO e o jogo pergunta "Evoluir custa ouro… Entendi, continuar".
    // Quando é o bot que está comprando, ele confirma.
    async function confirmarCustoOuro() {
        await espera(250);
        const box = document.getElementById('cfmBox');
        if (visivel(box) && /custa ouro|Evoluir|rank máximo|Fechar no máximo/i.test(txt(box))) {
            const sim = document.getElementById('cfmYes') || Array.from(box.querySelectorAll('button')).find((b) => /Entendi|continuar|Sim/i.test(txt(b)));
            if (sim && pontosPermitidos()) { clicar(sim); await espera(400); }
        }
    }

    // ===================== ANDAR PELO MAPA =====================
    // clica no chão (no canvas do jogo, que fica num iframe) numa direção aleatória
    let direcao = Math.random() * Math.PI * 2;
    function andarAleatorio() {
        const f = document.querySelector('iframe');
        if (!f || !f.contentDocument) return false;
        const W = f.contentWindow, d = f.contentDocument;
        const w = W.innerWidth, h = W.innerHeight;
        direcao += (Math.random() - 0.5) * 1.6;               // muda um pouco a direção a cada vez
        const raio = Math.min(w, h) * 0.42;
        const x = Math.round(w / 2 + Math.cos(direcao) * raio), y = Math.round(h / 2 + Math.sin(direcao) * raio);
        const alvo = d.elementFromPoint(x, y);
        if (!alvo) return false;
        if (typeof globalThis.VTAHK?.cliquePonto === 'function') VTAHK.cliquePonto(W, x, y);
        return true;
    }

    // ===================== ESCOLHER O SPOT (v0.3) =====================
    // O jogo guarda onde os monstros de cada mapa nascem. O bot acha os pontos com MAIS monstros
    // perto um do outro, longe da entrada, e vai até o melhor pelo campo "Ir até a coordenada" do mapa.
    // Depois mede o XP por minuto: se o spot render pouco (outros jogadores matando, poucos monstros),
    // troca pro próximo spot da lista.
    const TILE = 26;                                    // 1 casa do mapa = 26 pixels
    let spot = { mapa: '', lista: [], i: 0, desde: 0, xp0: 0, melhor: 0 };
    // v0.17: procura em todos os iframes (são 2) o que tem os dados do mapa
    function dadosDoMapa() {
        for (const f of document.querySelectorAll('iframe')) {
            try { const M = f.contentWindow.VT_MAPA; if (M && Array.isArray(M.mobs) && M.mobs.length) return M; } catch (e) {}
        }
        return null;
    }
    function calcularSpots(nomeMapa) {
        const M = dadosDoMapa();
        if (!M || !Array.isArray(M.mobs) || !M.mobs.length) return [];
        // v0.17: logo depois do teleporte o iframe ainda pode ter os dados do mapa ANTERIOR
        if (nomeMapa && M.titulo && !nomeMapa.includes(M.titulo)) return [];
        const mobs = M.mobs.map((m) => [m[1], m[2]]);
        const R = 9 * TILE;
        const ent = Array.isArray(M.spawn) ? M.spawn : [0, 0];
        const notas = mobs.map(([x, y]) => ({ x, y, n: mobs.filter(([a, b]) => Math.hypot(a - x, b - y) <= R).length }))
            .filter((s) => Math.hypot(s.x - ent[0], s.y - ent[1]) > 15 * TILE)      // longe da entrada
            .sort((a, b) => b.n - a.n);
        const lista = [];
        for (const s of notas) {
            if (lista.every((p) => Math.hypot(p.x - s.x, p.y - s.y) > 14 * TILE)) lista.push(s);
        }
        return lista.map((s) => ({ x: Math.round(s.x / TILE), y: Math.round(s.y / TILE), n: s.n }));
    }
    // v0.11: o jogo manda pro mapa a lista dos outros jogadores (nick, x, y em pixels). O bot escuta essa lista.
    let outros = { lista: [], em: 0 };
    function escutarJogadores() {
        try {
            const f = Array.from(document.querySelectorAll('iframe')).find(i => {
                try { return typeof i.contentWindow.VT_MP?.outros === 'function' && i.contentWindow.VT_MAPA?.mobs?.length; }
                catch { return false; }
            });
            const M = f && f.contentWindow && f.contentWindow.VT_MP;
            if (!M || typeof M.outros !== 'function' || M.outros.__arcUp) return;
            const orig = M.outros;
            const novo = function (lista) { try { if (Array.isArray(lista)) outros = { lista, em: Date.now() }; } catch (e) {} return orig.apply(this, arguments); };
            novo.__arcUp = true;
            M.outros = novo;
        } catch (e) {}
    }
    escutarJogadores();
    setInterval(() => { if (!RT || RT.canAct(MODOS) || RT.canAct('chefesXP')) escutarJogadores(); }, 1000);

    // VT_MP.outros fornece os demais personagens, inclusive a PT.
    const listaRecente = () => outros.em > 0 && Date.now() - outros.em <= 10000;
    function jogadoresPerto(x, y, raio = 9) {
        return outros.lista.filter(j => j && j.nick &&
            Math.hypot(j.x / TILE - x, j.y / TILE - y) <= raio).map(j => j.nick);
    }
    // A lista já está em ordem decrescente de densidade.
    function proximoSpotLivre(de = -1) {
        const n = spot.lista.length;
        // 3.43.70: sem lista de jogadores, reveza pelos spots em vez de devolver -1 e ficar preso no mesmo.
        if (!listaRecente()) return n > 1 ? (de < 0 ? 0 : (de + 1) % n) : -1;
        return spot.lista.findIndex((s, i) => i !== de && !jogadoresPerto(s.x, s.y).length);
    }
    function alternativaSpot(de = -1) {
        const livre = proximoSpotLivre(de);
        if (livre >= 0) return livre;
        // 3.43.70: se todos estão ocupados (ou não há lista), escolhe o menos disputado em vez de ficar parado.
        return escolherSpotSemVaga(spot.lista, (s) => jogadoresPerto(s.x, s.y).length, de);
    }
    function escolherSpotSemVaga(lista, ocupacao, de = -1) {
        let melhor = -1, nota = Infinity;
        lista.forEach((s, i) => {
            if (i === de && lista.length > 1) return;
            const valor = ocupacao(s) * 1000 - (s.n || 0);
            if (valor < nota) { nota = valor; melhor = i; }
        });
        return melhor;
    }
    let estranhoDesde = 0;
    const posicao = () => { const m = txt(document.querySelector('.rmp-mini')).match(/(\d+)\s*,\s*(\d+)/); return m ? [+m[1], +m[2]] : null; };
    // "pontos de XP" contínuos: nível*100 + % da barra (pra medir XP/min mesmo quando sobe de nível)
    const xpTotal = () => { const m = xpTexto().match(/\((\d+(?:[.,]\d+)?)%\)/); return nivel() * 100 + (m ? parseFloat(m[1].replace(',', '.')) : 0); };
    async function irAteCoordenada(x, y, { clicar, espera } = navegacao) {
        pausaAuto = true;
        setTimeout(() => { pausaAuto = false; }, 5000);       // depois de andar, o vigia religa o Automático
        const ov = document.getElementById('rmpOverlay');
        if (!ov || getComputedStyle(ov).display === 'none') { clicar(document.querySelector('.rmp-ob[title="Mapa (M)"]')); await espera(700); }
        const ins = Array.from(document.querySelectorAll('#rmpOverlay input.rmp-cin'));
        if (ins.length < 2) throw new Error('não achei o campo de coordenada do mapa');
        // 3.44.0: preenche os campos com clique + digitacao fisica (AHK), sem fallback direto.
        const preencher = async (inp, v) => {
            if (typeof globalThis.VTAHK?.clique !== 'function' || typeof globalThis.VTAHK?.digitar !== 'function') throw new Error('ponte AHK indisponível para digitar coordenadas');
            const okClique = await VTAHK.clique(inp); await espera(120);
            const okTipo = okClique === false ? false : await VTAHK.digitar(String(v));
            await espera(80);
            if (okTipo === false) throw new Error('não consegui digitar a coordenada');
        };
        for (const [inp, v] of [[ins[0], x], [ins[1], y]]) await preencher(inp, v);
        await espera(200);
        clicar(document.querySelector('#rmpOverlay .rmp-ir'));
        await espera(400);
        fecharMapa();
    }
    function spotSalvoNesteMapa(nomeMapa){
        const salvo=RT?.core?.cfg?.farmPocoesSpot;
        if(!salvo||!Number.isFinite(salvo.x)||!Number.isFinite(salvo.y))return null;
        const mapa=MAPAS.find(m=>m[0]===salvo.mapa&&nomeMapa.includes(m[1]));
        return mapa?{mapa:mapa[0],x:salvo.x,y:salvo.y}:null;
    }
    // chamado nas tarefas: escolhe/troca o spot
    async function cuidarDoSpot() {
        const mapa = mapaAtual();
        if (!mapa || naArenaChefe() || /Praça/.test(mapa)) return false;
        const nomeMapa = mapa.replace(/^[\d,\s]+/, '');
        const salvo=spotSalvoNesteMapa(nomeMapa);
        if(salvo){
            const chave=`${salvo.mapa}|${salvo.x},${salvo.y}`;
            if(!spot.salvo||spot.mapa!==nomeMapa||spot.salvoChave!==chave){
                spot={mapa:nomeMapa,lista:[{x:salvo.x,y:salvo.y,n:0}],i:0,desde:0,xp0:xpTotal(),melhor:0,salvo:true,salvoChave:chave};
            }
            const pos=posicao();if(!pos)return false;
            if(Math.hypot(pos[0]-salvo.x,pos[1]-salvo.y)>3){
                if(!pode('spot-salvo:'+chave,10000))return false;
                log(`indo pro spot salvo ${salvo.x},${salvo.y}`);
                await irAteCoordenada(salvo.x,salvo.y);await espera(3000);
                spot.desde=Date.now();spot.xp0=xpTotal();ultimoXpEm=Date.now();return true;
            }
            if(!spot.desde){spot.desde=Date.now();spot.xp0=xpTotal();}
            return false;
        }
        if(spot.salvo)spot={mapa:'',lista:[],i:0,desde:0,xp0:0,melhor:0};
        // v0.17: se a lista veio vazia (mapa ainda carregando quando chegou), tenta de novo. Antes ela ficava
        // vazia pra sempre: o bot marcava o mapa como "já calculado" e o personagem ficava parado na entrada.
        if (spot.mapa !== nomeMapa || !spot.lista.length) {
            spot = { mapa: nomeMapa, lista: calcularSpots(nomeMapa), i: -1, desde: 0, xp0: 0, melhor: 0 };
            estranhoDesde = 0;
        }
        if (!spot.lista.length) return false;
        // 3.43.67: sem a lista de outros jogadores (mapa vazio ou jogo sem enviar), vai mesmo assim
        // para o melhor spot em vez de ficar parado na entrada; quando a lista chegar, volta a desviar de disputados.
        if (!listaRecente()) {
            estranhoDesde = 0;
            if (spot.i < 0) { spot.i = 0; spot.desde = 0; }
            if (pode('sem-lista', 30000)) log('Sem dados recentes de jogadores. Usando o melhor spot disponível.');
        }
        const pos = posicao();
        const alvo = spot.lista[spot.i];
        const longe = pos && alvo && Math.hypot(pos[0] - alvo.x, pos[1] - alvo.y) > 18;
        const perto = alvo ? jogadoresPerto(alvo.x, alvo.y) : [];
        if (pos && !longe && spot.desde) perto.push(...jogadoresPerto(...pos));
        if (!alvo || perto.length) {
            if (alvo && spot.desde && !longe) {
                if (!estranhoDesde) estranhoDesde = Date.now();
                if (Date.now() - estranhoDesde < 5000) return false;
            }
            const livre = proximoSpotLivre(spot.i);
            const alternativa = alternativaSpot(spot.i);
            if (alternativa < 0) {
                if (pode('sem-livre', 30000)) log('Nenhum spot livre. Continuo procurando.');
                return false;
            }
            if (livre < 0) log('Nenhum spot livre; usando o menos disputado mesmo assim.');
            if (alvo) {
                log('Spot disputado por ' + [...new Set(perto)].join(', ') + '. Mudando para o mais cheio livre.');
                rel.trocasSpot = (rel.trocasSpot || 0) + 1;
            }
            spot.i = alternativa;
            spot.desde = 0;
        }
        estranhoDesde = 0;
        // mede o rendimento do spot a cada 3 min
        if (spot.desde && Date.now() - spot.desde > 180000) {
            const porMin = (xpTotal() - spot.xp0) / ((Date.now() - spot.desde) / 60000);
            spot.melhor = Math.max(spot.melhor, porMin);
            if (porMin < spot.melhor * 0.6 || porMin <= 0) {
                const alternativa = alternativaSpot(spot.i);
                if (alternativa < 0) { spot.desde = Date.now(); spot.xp0 = xpTotal(); return false; }
                spot.i = alternativa;
                log(`spot rendendo pouco (${porMin.toFixed(1)}%/min); indo pro próximo`);
                spot.desde = 0;
            } else {
                spot.desde = Date.now(); spot.xp0 = xpTotal();
            }
        }
        if (!spot.desde || longe) {
            const a = spot.lista[spot.i];
            if (longe || !spot.desde) {
                // v0.19: andando até o spot: não manda de novo a cada 5s (antes repetia o "indo pro spot" 4x)
                const chave = `${spot.mapa}|${a.x},${a.y}`;
                if (spot.enviado === chave && Date.now() - spot.enviadoEm < 45000) { if (longe) return false; }
                else {
                spot.enviado = chave; spot.enviadoEm = Date.now();
                log(`indo pro spot ${a.x},${a.y} (${a.n} monstros por perto)`);
                await irAteCoordenada(a.x, a.y);
                await espera(3000);
                }
            }
            spot.desde = Date.now(); spot.xp0 = xpTotal();
            ultimoXpEm = Date.now();
            return true;
        }
        return false;
    }

    // ===================== COMBATE =====================
    const botaoAuto = () => document.querySelector('button.rcb-auto');
    const autoLigado = () => { const b = botaoAuto(); return !!b && b.classList.contains('is-on'); };
    function ligarAuto() { if (!naCidade() && !esperandoPreso() && !RT?.perseguicaoChefes?.aproximando() && !autoLigado() && pode('auto', 2500)) clicar(botaoAuto()); }
    function usarPocoes() {
        if (RT) return; // vigia compartilhada de 50 ms
        const tipos = [['.rpv-hp', '.rcb-pot.rcb-hp', cfg.hp, 'v'], ['.rpv-mp', '.rcb-pot.rcb-mp', cfg.mp, 'm'], ['.rpv-st', '.rcb-pot.rcb-stp', cfg.res, 'r']];
        for (const [barra, botao, lim, k] of tipos) {
            if (pctBarra(barra) >= lim) continue;
            const b = document.querySelector(botao);
            if (!b || b.classList.contains('zero')) continue;
            if (pode('pot' + k, 900)) clicar(b);
        }
    }
    // usa qualquer habilidade da barra que esteja pronta (uma a cada 0,3s)
    // v0.9: a barra só tem 8 teclas. Ordem de prioridade (mais dano primeiro; Foco é o reforço, sempre ligado).
    // Fonte: tabela de técnicas do guia (dano % do Físico ÷ recarga).
    // v0.20: a prioridade vem do perfil da classe (prioridadeBarra)
    const skillDoBotao = (b) => ((b && b.querySelector('img') && b.querySelector('img').getAttribute('src')) || '').split('?')[0].split('/').pop().replace(/\.png$/, '');
    // usa as habilidades na ORDEM DE PRIORIDADE (antes ia na ordem da barra e as das teclas Z/X quase nunca saíam)
    const falhou = {};
    let ultimoCast = null;
    function usarHabilidades() {
        if (esperandoPreso()) return;
        if (RT) return RT.atacar();
        // 3.43.66: parado na cidade ou indo pegar o baú do chefe de mapa não solta skill à toa.
        if (naCidade() || bauChefeAberto) return;
        // confere se o último clique pegou (a tecla entrou em recarga); se não pegou, deixa ela de lado 2s
        if (ultimoCast && Date.now() - ultimoCast.em > 500) {
            if (!ultimoCast.b.classList.contains('rcb-recarga')) falhou[ultimoCast.id] = Date.now();
            ultimoCast = null;
        }
        if (!pode('sk', 450)) return;
        const prontas = Array.from(document.querySelectorAll('button.rcb-sk')).filter((x) =>
            !x.classList.contains('vazio') && !x.classList.contains('rcb-recarga'));
        if (!prontas.length) return;
        const PB = prioridadeBarra(); const ordem = (b) => { const i = PB.indexOf(skillDoBotao(b)); return i < 0 ? 99 : i; };
        prontas.sort((a, b) => ordem(a) - ordem(b));
        const b = prontas.find((x) => Date.now() - (falhou[skillDoBotao(x)] || 0) > 2000);
        if (!b) return;
        clicar(b);
        ultimoCast = { b, id: skillDoBotao(b), em: Date.now() };
    }

    // v0.9: monta a barra com as 8 melhores técnicas aprendidas (troca as fracas pelas fortes que ficaram fora).
    // A lista de aprendidas vem da janela de habilidades (rank 1+), lida em distribuirHabilidades.
    let aprendidas = [];
    async function arrumarBarra() {
        if (!aprendidas.length) return false;
        let trocas = 0;
        for (let volta = 0; volta < 8; volta++) {
            const slots = Array.from(document.querySelectorAll('button.rcb-sk'));
            const naBarra = slots.map((b) => (b.classList.contains('vazio') ? '' : skillDoBotao(b)));
            const PRIORIDADE_BARRA = prioridadeBarra(); const desejadas = PRIORIDADE_BARRA.filter((id) => aprendidas.includes(id)).slice(0, slots.length);
            const falta = desejadas.find((id) => !naBarra.includes(id));
            if (!falta) break;                                       // barra já tem as melhores
            // tecla a trocar: uma vazia, senão a que tem a técnica de menor prioridade que não está nas desejadas
            let alvo = slots.find((b) => b.classList.contains('vazio'));
            if (!alvo) {
                alvo = slots.filter((b) => !desejadas.includes(skillDoBotao(b)))
                    .sort((a, b) => PRIORIDADE_BARRA.indexOf(skillDoBotao(b)) - PRIORIDADE_BARRA.indexOf(skillDoBotao(a)))[0];
                if (!alvo) break;
                VTAHK.menuContexto(alvo);
                await espera(400);
                const tira = document.querySelector('.rcbp-tira');
                if (!tira) break;
                VTAHK.clique(tira); await espera(500);
            }
            const antiga = alvo.classList.contains('vazio') ? '(vazia)' : skillDoBotao(alvo);
            clicar(alvo); await espera(600);                          // tecla vazia abre o seletor
            const ico = Array.from(document.querySelectorAll('.rcbp-ico')).find((b) => skillDoBotao(b) === falta);
            if (!ico) { VTAHK.clique(document.body); break; }
            VTAHK.clique(ico); await espera(500);
            trocas++;
            log(`barra: ${antiga} → ${falta}`.replace(/vt\d?_[a-z]_/g, ''));
        }
        return trocas > 0;
    }

    // ===================== OVOS (V → Fox → Chocar) =====================
    // A cada 5 min: abre o Estábulo, choca os prontos e coloca ovos nos espaços livres. Não usa o botão de acelerar (custa).
    const ovosInfo = { estoque: null, chocando: '', ultimo: '', em: 0 };
    async function cuidarDosOvos() {
        if (!cfg.ovos) return false;
        const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
        const tecla = (k, c) => {
            if (typeof globalThis.VTAHK?.tecla === 'function') VTAHK.tecla(k, c);
        };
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

    // ===================== POÇÕES NO MAGNUS (VIP) =====================
    const qtdBarra = (sel) => { const b = document.querySelector(sel); if (!b) return NaN; if (b.classList.contains('zero')) return 0; const m = txt(b).match(/^(?:[×x]\s*)?(\d[\d.]*)/i); return m ? Number(m[1].replace(/\./g, '')) : NaN; };
    const qtdLoja = (loja, id) => { const row = loja.querySelector(`.lj2-row[data-lj2="${id}"]`); const m = row && txt(row).match(/×\s*([\d.]+)/); return m ? parseInt(m[1].replace(/\./g, ''), 10) : (row ? 0 : NaN); };
    const POCOES = [['pocao_hp', 'vida', '.rcb-pot.rcb-hp', 5], ['pocao_mp', 'mana', '.rcb-pot.rcb-mp', 3], ['pocao_st', 'resistência', '.rcb-pot.rcb-stp', 2]];
    async function reporPocoes() {
        const faltam = POCOES.filter(([, , sel]) => { const q = qtdBarra(sel); return !isNaN(q) && q < POCAO_MIN; });
        if (!faltam.length) return false;
        if (ouro() < 250) return false;                         // sem ouro pra um lote
        log('comprando poções no Magnus');
        try {
            clicar(document.querySelector('.rtp-servicos')); await espera(700);
            const svc = document.querySelector('button.svc-row[data-svc="loja"]');
            if (!svc) throw new Error('Magnus não apareceu em Serviços');
            clicar(svc); await espera(800);
            const loja = document.getElementById('panelLoja');
            if (!visivel(loja)) throw new Error('a loja não abriu');
            clicar(loja.querySelector('.lj2-aba[data-lj2aba="pocoes"]')); await espera(600);
            for (const [id, nome, , preco] of faltam) {
                for (let n = 0; n < MAX_LOTES && cfg.ligado; n++) {
                    const antes = qtdLoja(loja, id);
                    if (isNaN(antes) || (!n && antes >= POCAO_MIN) || antes + 50 > POCAO_ALVO || ouro() < preco * 50) break;
                    clicar(loja.querySelector(`.lj2-row[data-lj2="${id}"]`)); await espera(350);
                    clicar(loja.querySelector('.lj2-atal button[data-lqn="50"]')); await espera(300);
                    if ((loja.querySelector('.lj2-qtd input') || {}).value !== '50') throw new Error('não marcou 50');
                    clicar(loja.querySelector('.lj2-comprar')); await espera(1100);
                    if (!(qtdLoja(loja, id) > antes)) throw new Error('compra de ' + nome + ' não entrou');
                }
            }
        } catch (e) { log('compra parou: ' + e.message); }
        finally { clicar(document.querySelector('.up-city-close')); await espera(400); }
        return true;
    }

    // ===================== PRESENTES E JANELAS DO JOGO =====================
    // Aceita presentes do Ancião Eldrin (tutorial), fecha os "OK" de recompensa e as telas de "novo pet/skin".
    // Fecha o Cupom Relâmpago no X. Nunca clica em compra, resgate, Discord ou doação.
    function janelasDoJogo() {
        const botoes = Array.from(document.querySelectorAll('button')).filter(visivel);
        const aceitar = botoes.find((b) => /^Aceitar os presentes$/.test(txt(b)));
        if (aceitar) { clicar(aceitar); log('aceitei os presentes do Ancião'); return true; }
        const ok = botoes.find((b) => b.classList.contains('eld-g-ok') || (/^OK$/.test(txt(b)) && b.closest('[class*="eld"]')));
        if (ok) { clicar(ok); return true; }
        // v0.5.1: falas do Ancião só com informação (ex.: "Nível 20! Chefes do Mundo…") → fecha no X
        const eldX = document.querySelector('.eld-box .eld-x');
        if (visivel(eldX)) { clicar(eldX); return true; }
        const un = document.querySelector('.elo-unlock');
        if (visivel(un)) { clicar(un.querySelector('.elo-unlock-card') || un); return true; }
        return false;
    }

    // ===================== CAÇADA (v0.6) =====================
    // A Caçada é a luta em ondas que roda em paralelo (painel "Caçada"), sem tirar o herói do mapa.
    // Ela dá Presa e conta pra evolução de Tier ("Mapas da Caçada"). Dificuldades: Normal → Veterano →
    // Elite → Pesadelo → Calamidade → Apocalipse; cada uma abre vencendo 30 ondas na anterior.
    // O bot deixa a Caçada sempre ligada, sempre na MAIOR dificuldade liberada. Quando passa da onda 30
    // (o que libera a próxima), ele para e recomeça na nova dificuldade.
    const DIFS = ['Normal', 'Veterano', 'Elite', 'Pesadelo', 'Calamidade', 'Apocalipse'];
    let cacada = { ativa: false, dif: '', onda: 0, falhas: {}, tetoAte: 0, teto: 6, semSubir: {} };
    // v0.8: a tela da Caçada às vezes fica no #panelHunt e às vezes no #panelMapa — olha os dois
    const paineisCacada = () => ['panelHunt', 'panelMapa'].map((id) => document.getElementById(id)).filter(Boolean);
    function lerCacada() {
        const ps = paineisCacada();
        const t = ps.map((p) => txt(p)).join(' ');
        const bts = ps.flatMap((p) => Array.from(p.querySelectorAll('button')));
        const parar = bts.find((b) => /Parar caçada/.test(txt(b)));
        const desistir = bts.find((b) => /^Desistir$/.test(txt(b)));
        const m = t.match(/·\s*(Normal|Veterano|Elite|Pesadelo|Calamidade|Apocalipse)\s*·\s*Onda\s*(\d+)/);
        // v0.7.1: o mesmo painel às vezes mostra uma luta de chefe ("Chefe — Nome … Desistir")
        const chefe = /^Chefe\s*—/.test(t) && !!desistir;
        return { ativa: !!parar || chefe, chefe, parar, desistir, texto: t.slice(0, 120), dif: m ? m[1] : '', onda: m ? +m[2] : 0 };
    }
    let cacadaLiberaNv = 0;
    // v0.12: LUTA DE CHEFE NO PAINEL ("Chefe — Nome … Desistir"). Antes o bot seguia fazendo outras coisas
    // (fechava a janela, abria mapa, tentava teleportar) e a luta congelava. Agora, enquanto ela durar:
    // a janela fica aberta, nada de mapa/spot/grupo/missão/ovo, Automático e habilidades ligados.
    // Se o cronômetro e o dano ficarem parados 60s → Desistir. Se nem assim sair, recarrega a página (no máx. 1x a cada 15 min).
    const naLutaPainel = () => lerCacada().chefe || /Chefe\s*—/.test(txt(document.querySelector('.rmp-mini')));
    let lutaPainel = { marca: '', desde: 0, desistiuEm: 0 };
    async function cuidarDoChefePainel() {
        const st = lerCacada();
        if (!st.chefe) { lutaPainel = { marca: '', desde: 0, desistiuEm: 0 }; return false; }
        const p = paineisCacada().find((x) => /Chefe\s*—/.test(txt(x)));
        if (p && !visivel(p)) { clicar(document.querySelector('.rtp-it[data-k="cacada"]')); await espera(800); }
        const nome = (st.texto.match(/Chefe\s*—\s*(\S+)/) || [])[1] || 'chefe';
        const marca = txt(p && p.querySelector('.boss-timer')) + '|' + txt(p && p.querySelector('.boss-hpbar'));
        status(`lutando com ${nome} (painel) · ${marca.replace('|', ' · ')}`);
        if (marca !== lutaPainel.marca) { lutaPainel.marca = marca; lutaPainel.desde = Date.now(); return true; }
        const parado = Date.now() - lutaPainel.desde;
        if (lutaPainel.desistiuEm && Date.now() - lutaPainel.desistiuEm > 15000) {
            const ultimaRec = parseInt(localStorage.getItem('arcUpRecarga') || '0', 10);
            if (Date.now() - ultimaRec > 15 * 60000) {
                localStorage.setItem('arcUpRecarga', String(Date.now()));
                log(`luta com ${nome} continua travada mesmo depois de desistir; recarregando a página`);
                salvarRel(); location.reload(); return true;
            }
        }
        if (parado > 60000 && !lutaPainel.desistiuEm) {
            log(`luta com ${nome} travou (nada mudou em 60s); desisti`);
            clicar(st.desistir); await espera(800);
            const ok = document.getElementById('cfmYes'); if (visivel(document.getElementById('cfmBox')) && ok) clicar(ok);
            lutaPainel.desistiuEm = Date.now();
        }
        return true;
    }
    async function iniciarCacada() {
        // v0.15: quando a Caçada cai, o jogo mostra a tela "Você caiu!" (com "Caçar de novo" / "Voltar ao mapa")
        // no lugar da lista de dificuldades — antes o bot não achava a lista e ficava parado.
        // "Caçar de novo" recomeça na mesma dificuldade, sem precisar escolher de novo.
        const deNovo = document.getElementById('btnHuntAgain');
        if (visivel(deNovo) && Date.now() >= cacada.tetoAte) {
            clicar(deNovo); await espera(1500);
            if (lerCacada().ativa) { log('Caçada caiu; recomecei ("Caçar de novo")'); return; }
        }
        const voltar = document.getElementById('btnBackMap');
        if (visivel(voltar)) { clicar(voltar); await espera(900); }   // sai da tela de resultado e cai na lista
        clicar(document.querySelector('.rtp-it[data-k="cacada"]'));
        await espera(900);
        let cont = null;
        for (const p of paineisCacada()) { cont = cont || p.querySelector(`.world-cont[data-wcont="${tier()}"]`); }
        if (cont && !paineisCacada().some((p) => visivel(p.querySelector('.nv-node')))) { clicar(cont); await espera(800); }
        // o painel que tem os nós de dificuldade visíveis
        const h = paineisCacada().find((p) => Array.from(p.querySelectorAll('.nv-node')).some(visivel)) ||
                  paineisCacada().find((p) => p.querySelector('.nv-node'));
        const nos = h ? Array.from(h.querySelectorAll('.nv-node')).filter((n) => !n.classList.contains('locked')) : [];
        if (!nos.length) { fecharJanelasSoltas(); throw new Error('não achei as dificuldades da Caçada'); }
        // maior dificuldade liberada (respeitando um "teto" temporário se ela estiver perdendo)
        let alvo = nos.filter((n) => +n.dataset.nv <= (Date.now() < cacada.tetoAte ? cacada.teto : 6)).pop() || nos[0];
        clicar(alvo); await espera(400);
        const cacar = Array.from(h.querySelectorAll('button')).find((b) => /^Caçar$/.test(txt(b)));
        if (!cacar) throw new Error('botão "Caçar" não apareceu');
        clicar(cacar); await espera(1500);
        const st = lerCacada();
        log(`Caçada ligada: ${st.dif || DIFS[+alvo.dataset.nv - 1]}`);
        fecharJanelasSoltas();
        return st.ativa;
    }
    async function cuidarDaCacada() {
        if (!cfg.cacada) return false;
        // o jogo avisa "Caçada libera no Nível N": espera chegar nesse nível
        const aviso = Array.from(document.querySelectorAll('.fc-msg.sys')).reverse().map((m) => txt(m)).find((t) => /Caçada libera no Nível\s*\d+/.test(t));
        if (aviso) cacadaLiberaNv = Math.max(cacadaLiberaNv, +aviso.match(/Nível\s*(\d+)/)[1]);
        if (cacadaLiberaNv && nivel() < cacadaLiberaNv) { if (pode('log-cac-nv', 600000)) log(`Caçada só libera no Nv ${cacadaLiberaNv}; espero`); return false; }
        const st = lerCacada();
        if (st.chefe) return false;          // v0.12: luta de chefe no painel é cuidada por cuidarDoChefePainel()
        if (cacada.ativa && !st.ativa) {
            // a Caçada parou sozinha (perdeu?). Se parou cedo 2x na mesma dificuldade, desce 1 por 30 min.
            const d = cacada.dif;
            if (cacada.onda < 5 && d) {
                cacada.falhas[d] = (cacada.falhas[d] || 0) + 1;
                if (cacada.falhas[d] >= 2) { cacada.teto = Math.max(1, DIFS.indexOf(d)); cacada.tetoAte = Date.now() + 30 * 60000; cacada.falhas[d] = 0; log(`Caçada difícil em ${d}; vou numa abaixo por 30 min`); }
            }
            log(`Caçada parou na onda ${cacada.onda} (${d})`);
        }
        cacada.ativa = st.ativa; if (st.ativa) { cacada.dif = st.dif; cacada.onda = st.onda; }
        // v0.18: em grupo, só o líder inicia a Caçada ("Só o líder inicia a caçada") — membro não tenta à toa
        if (!st.ativa && !semGrupo() && !souLider()) return false;
        if (!st.ativa) { await iniciarCacada(); return true; }
        // passou da onda 30 e não está na última dificuldade → recomeça na próxima (que acabou de liberar)
        const idx = DIFS.indexOf(st.dif);
        if (st.onda > 30 && idx >= 0 && idx < 5 && Date.now() >= cacada.tetoAte && !cacada.semSubir[st.dif]) {
            log(`onda ${st.onda} em ${st.dif}: subindo a dificuldade da Caçada`);
            clicar(st.parar); await espera(1500);
            cacada.ativa = false;
            await iniciarCacada();
            // se voltou na mesma dificuldade, a próxima ainda não liberou: não fica parando à toa
            const novo = lerCacada();
            if (novo.dif === st.dif) { cacada.semSubir[st.dif] = true; log(`${DIFS[idx + 1]} ainda não liberou; sigo em ${st.dif}`); }
            return true;
        }
        return false;
    }

    // ===================== ENTREGAR MISSÕES PRONTAS (v0.6) =====================
    // Não vai atrás de missão: só entrega as que ficaram prontas sozinhas durante o farm.
    // Livro de Missões → cada aba (Iniciantes, Diárias, Semanais, Chefes, Jornada) → missão "✔ pronta" → "Entregar".
    async function entregarMissoes() {
        if (!document.querySelector('.rqs-card.is-pronta') && !pode('missao-forcada', 900000)) return false;
        const abrir = document.querySelector('.rqs-abre');
        if (!abrir) return false;
        clicar(abrir); await espera(900);
        const ov = document.getElementById('lvmOv');
        if (!visivel(ov)) return false;
        const ouro0 = ouro(); let n = 0, aceitas = 0;
        try {
            for (const cap of ['inicial', 'diaria', 'semanal', 'boss', 'jornada']) {
                const f = ov.querySelector(`.lvm-fita[data-lvm-cap="${cap}"]`);
                if (!f) continue;
                VTAHK.clique(f); await espera(600);
                // v0.6.1: pega (Aceitar) todas as missões disponíveis — muitas completam sozinhas upando
                for (let k = 0; k < 15; k++) {
                    const q = ov.querySelector('.lvm-q.disp');
                    if (!q) break;
                    const nome = txt(q).slice(0, 30);
                    VTAHK.clique(q); await espera(400);
                    const ac = Array.from(ov.querySelectorAll('.lvm-bt')).find((x) => /^Aceitar$/.test(txt(x)));
                    if (!ac) break;
                    VTAHK.clique(ac); await espera(700);
                    if (Array.from(ov.querySelectorAll('.lvm-q.disp')).some((x) => txt(x).slice(0, 30) === nome)) break;
                    aceitas++;
                }
                for (let k = 0; k < 20; k++) {
                    const q = Array.from(ov.querySelectorAll('.lvm-q')).find((x) => /pronta/.test(txt(x)));
                    if (!q) break;
                    const nome = txt(q);
                    VTAHK.clique(q); await espera(400);
                    const b = Array.from(ov.querySelectorAll('.lvm-bt')).find((x) => /^Entregar$/.test(txt(x)));
                    if (!b) break;
                    VTAHK.clique(b); await espera(900);
                    if (Array.from(ov.querySelectorAll('.lvm-q')).some((x) => txt(x) === nome)) break;   // não saiu: para
                    n++;
                }
            }
        } finally { const x = ov.querySelector('.lvm-x'); if (x) VTAHK.clique(x); await espera(300); }
        if (aceitas) log(`peguei ${aceitas} missão(ões) nova(s)`);
        if (n) { log(`entreguei ${n} missão(ões) · +${fmt(ouro() - ouro0)} de ouro`); rel.missoes = (rel.missoes || 0) + n; salvarRel(); }
        return n > 0 || aceitas > 0;
    }

    // ===================== CONQUISTAS (v3.43.15) =====================
    // Menu → Conquistas do jogo: recebe o que já está pronto em cada categoria ("Coletar tudo") e o baú
    // de nível do rodapé, que paga presa e ouro. Não persegue conquista nem muda o que está em andamento.
    async function resgatarConquistas() {
        const pagina = typeof unsafeWindow !== 'undefined' ? unsafeWindow : (typeof window !== 'undefined' ? window : globalThis);
        const conq = pagina.ARC_CONQ;
        if (!conq) return false;
        if (typeof conq.prontas === 'function') { let n = NaN; try { n = Number(conq.prontas()); } catch (e) {} if (Number.isFinite(n) && n <= 0) return false; }
        const ouro0 = ouro();
        // 3.44.0: abre Conquistas por cliques fisicos (Menu -> Conquistas), sem conq.abrir() direto.
        const btnConq = () => document.querySelector('.rtp-conquistas');
        if (!visivel(btnConq())) {
            const menu = Array.from(document.querySelectorAll('button.rtp-menu')).find(visivel) || document.querySelector('button.rtp-menu');
            if (menu) { clicar(menu); await espera(500); }
        }
        const bc = btnConq();
        if (!bc || !visivel(bc)) { const xm = document.querySelector('#rtpMenu .rml-x'); if (visivel(xm)) clicar(xm); return false; }
        clicar(bc);
        await espera(700);
        const win = document.getElementById('rcqWin');
        if (!win || win.hidden) { const xm = document.querySelector('#rtpMenu .rml-x'); if (visivel(xm)) clicar(xm); return false; }
        // O baú de nível e as conquistas que dão pontos abrem um aviso em tela cheia que precisa de um clique.
        const fecharFx = async () => {
            for (let k = 0; k < 3; k++) {
                const fx = document.querySelector('.elo-unlock');
                if (!fx) break;
                VTAHK.clique(fx); await espera(1100);
            }
        };
        let abas = 0, baus = 0;
        try {
            for (let i = 0; i < 10; i++) {
                await fecharFx();
                const cat = win.querySelectorAll('.rcq-cat')[i];
                if (!cat) break;
                if (!cat.querySelector('.rcq-dot')) continue;
                VTAHK.clique(cat); await espera(600);
                const tudo = win.querySelector('.rcq-lcab .rcq-btn.ouro');
                if (!tudo || tudo.disabled) continue;
                VTAHK.clique(tudo); await espera(800);
                abas++;
            }
            for (let k = 0; k < 3; k++) {
                await fecharFx();
                const bau = win.querySelector('.rcq-bau.tem');
                if (!bau) break;
                VTAHK.clique(bau); await espera(800);
                baus++;
            }
        } finally {
            await fecharFx();
            const x = win.querySelector('.rcq-x');
            if (x) VTAHK.clique(x);
            await espera(300);
            // Se o Menu de Funcoes ficou aberto atras, fecha pelo X do painel.
            const xm = document.querySelector('#rtpMenu .rml-x');
            if (visivel(xm)) VTAHK.clique(xm);
        }
        const ganho = ouro() - ouro0;
        if (abas || baus) log(`conquistas: ${abas} categoria(s) coletada(s) e ${baus} baú(s) de nível` + (ganho > 0 ? ` · +${fmt(ganho)} de ouro` : ''));
        return abas > 0 || baus > 0;
    }

    // ===================== EQUIPAR O MELHOR =====================
    async function equiparMelhores() {
        const b = Array.from(document.querySelectorAll('button')).find((x) => /Equipar os melhores/.test(txt(x)));
        if (!b) return;
        clicar(b);
        await espera(500);
    }

    // ===================== AVISOS (ntfy) =====================
    function avisar(titulo, texto, prioridade = 3) {
        if (!cfg.ntfy) return;
        const url = 'https://ntfy.sh/' + encodeURIComponent(cfg.ntfy) + '?title=' + encodeURIComponent(titulo) + '&priority=' + prioridade;
        try {
            if (typeof GM_xmlhttpRequest === 'function') GM_xmlhttpRequest({ method: 'POST', url, data: texto });
            else fetch(url, { method: 'POST', body: texto });
        } catch (e) {}
    }

    // ===================== RELATÓRIO DA SESSÃO (v0.4) =====================
    const relNovo = () => ({ inicio: Date.now(), nv0: nivel(), xp0: 0, ouro0: ouro(), chefes: [], mapas: [], niveis: [], grupos: 0 });
    let rel = relNovo();
    try { const r = JSON.parse(localStorage.getItem('arcUpRel') || 'null'); if (r && r.inicio) rel = Object.assign(relNovo(), r); } catch (e) {}
    const salvarRel = () => { try { localStorage.setItem('arcUpRel', JSON.stringify(rel)); } catch (e) {} };
    if (!rel.xp0) { rel.xp0 = 0; }
    // registra chefe vencido lendo o chat do sistema ("Krolgar derrotado!")
    const msgsVistas = new Set();
    function lerChat() {
        for (const m of document.querySelectorAll('.fc-msg.sys')) {
            const t = (m.textContent || '').replace(/\s+/g, ' ').trim();
            if (msgsVistas.has(t)) continue;
            msgsVistas.add(t);
            const c = t.match(/(\S+) derrotado! Pegue o baú/);
            if (c) {
                rel.chefes.push({ nome: c[1], hora: Date.now(), mapa: spot.mapa || '' }); if (rel.chefes.length > 400) rel.chefes.shift(); salvarRel(); log('chefe ' + c[1] + ' vencido!');
                if (RT?.atividadeAtual?.() === 'mapa') RT.registrarChefeMapa(c[1]);
                else avisar('ARC ' + perfil().nome + ': chefe vencido', c[1] + ' — próximo mapa liberado.');
            }
        }
        // 3.38.0: depois de limpar, as mensagens ainda na tela continuam vistas (antes recontavam chefes antigos).
        if (msgsVistas.size > 3000) {
            msgsVistas.clear();
            document.querySelectorAll('.fc-msg.sys').forEach((m) => msgsVistas.add((m.textContent || '').replace(/\s+/g, ' ').trim()));
        }
    }
    document.querySelectorAll('.fc-msg.sys').forEach((m) => msgsVistas.add((m.textContent || '').replace(/\s+/g, ' ').trim()));

    // Grupo e progressão em campo. Todas as ações passam pela atividade Upar.
    const jogoUp=()=>typeof unsafeWindow==='undefined'?window:unsafeWindow;
    const emUp=()=>cfg.ligado&&(!RT||['upar','chefesXP','evento','pocoes'].includes(RT.atividadeAtual())&&RT.canAct(RT.atividadeAtual()));
    const opcaoUp=k=>RT?RT.config[k]:cfg[k];
    const buscarPartyMelhor=()=>(RT?RT.core?.cfg?.buscarPartyMelhor:cfg.buscarPartyMelhor)!==false;
    const escolhaCampo=()=>RT?.config.campos?.[RT.atividadeAtual()] || {modo:'automatico',mapa:''};
    const servidorAtual=()=>jogoUp().ARC_SERVIDORES?.nome?.(jogoUp().ARC_SERVIDORES.atual?.())||txt(document.querySelector('.rpv-srv'));
    const G=()=>jogoUp().ARC_PARTY;
    const semGrupo=()=>G()?.inGroup ? !G().inGroup() : !document.querySelector('.rgp-box:not(.sem-grupo)');
    const souLider=()=>G()?.isLeader?.()??!!document.querySelector('.rgp-box .rgp-m.eu .rgp-coroa');
    const campoUp=()=>MAPAS.find(m=>mapaAtual().includes(m[1]));
    const baseSala=r=>r&&(jogoUp().arcSalaBase?.(r)||r);
    const emCampo=m=>!!m&&campoUp()===m&&emUp()&&!naArenaChefe()&&!naLutaPainel()&&!G()?.hunt?.()&&!visivel(document.getElementById('vtMorte'));
    const podeGrupo=m=>(!segueGrupo()||ptFixaAtiva())&&opcaoUp('grupo')&&emCampo(m)&&!visivel(document.getElementById('cfmBox'))&&!jogoUp().ARC_PK?.emLuta?.();
    const quadro=()=>document.getElementById('rgpAchar');
    // 3.44.0: Achar grupo abre/fecha por clique fisico nos botoes do jogo (fallback API so sem botao).
    // 3.44.4: sozinho o painel de grupo nasce recolhido (st.min=true) e o botao visivel e .rgp-a-achar,
    // nao .rgp-bt-achar (que so aparece para o lider com grupo). No HUD novo (html.pmq) o #rgpBox
    // tambem fica display:none ate a aba lateral .pmq-vt2 (Grupo) ser clicada (html.pmq-g).
    // Antes o bot nao abria "Achar grupo" nem achava .rgp-a-criar para convidar.
    async function expandirPainelGrupo(){
        const raiz=document.documentElement;
        const acharVisivel=()=>Array.from(document.querySelectorAll('.rgp-bt-achar, .rgp-a-achar')).find(visivel)||null;
        const criarVisivel=()=>Array.from(document.querySelectorAll('.rgp-a-criar')).some(visivel);
        const abrirAbaGrupo=()=>{
            if(!raiz?.classList?.contains('pmq')||raiz.classList.contains('pmq-g'))return false;
            const tab=Array.from(document.querySelectorAll('.pmq-vt2, .pmq-vt[title="Grupo"], .pmq-tab-g')).find(visivel);
            if(!tab)return false;
            clicar(tab);return true;
        };
        if(!acharVisivel()&&!criarVisivel())abrirAbaGrupo();
        for(let i=0;i<8;i++){
            if(acharVisivel()||criarVisivel())return true;
            if((i===0||i===3)&&!abrirAbaGrupo()){
                const rec=Array.from(document.querySelectorAll('#rgpBox .rgp-rec, #rgpBox .rgp-ico')).find(visivel);
                if(rec&&!acharVisivel()&&!criarVisivel())clicar(rec);
            }
            await espera(160);
        }
        return !!(acharVisivel()||criarVisivel());
    }
    const abrirAchar=async()=>{
        await expandirPainelGrupo();
        const b=Array.from(document.querySelectorAll('.rgp-bt-achar, .rgp-a-achar')).find(visivel);
        if(b){clicar(b);return true;}
        return false;
    };
    const fecharAchar=()=>{
        const x=quadro()?.querySelector('.rgp-win-x');
        if(visivel(x)){clicar(x);return true;}
        return false;
    };
    // 3.44.2: convidar e expulsar pela interface do jogo (clique + digitacao fisica), sem API direta.
    const titBtn=b=>String(b?.title||b?.innerText||'').replace(/\s+/g,' ').trim();
    async function convidarFisico(nick){
        // No ARC 5.6, com grupo formado a ação "Criar Grupo" fica oculta; o líder convida por "Gerenciar grupo".
        if(!semGrupo()){
            let w=document.querySelector('#rgpGerir');
            if(!visivel(w)){
                let gerir=Array.from(document.querySelectorAll('.rgp-bt-gerir')).find(visivel);
                if(!gerir){await expandirPainelGrupo();gerir=Array.from(document.querySelectorAll('.rgp-bt-gerir')).find(visivel);}
                if(!gerir)return false;
                clicar(gerir);await espera(600);
                w=document.querySelector('#rgpGerir');
            }
            if(!visivel(w))return false;
            const inp=Array.from(w.querySelectorAll('input')).find(visivel);
            if(!inp)return false;
            clicar(inp);await espera(150);
            if(typeof globalThis.VTAHK?.digitar==='function')await VTAHK.digitar(nick); else return false;
            await espera(120);
            const busca=inp.closest?.('.rgp-busca')||w;
            const conv=Array.from(busca.querySelectorAll('button')).find(b=>visivel(b)&&/^convidar$/i.test(txt(b)))
                ||Array.from(w.querySelectorAll('button')).find(b=>visivel(b)&&/^convidar$/i.test(txt(b))&&!b.closest('.rgp-win-lista'));
            if(!conv)return false;
            clicar(conv);await espera(500);
            const x=w.querySelector('.rgp-win-x');if(visivel(x))clicar(x);
            return true;
        }
        let w=document.querySelector('#rgpConvite');
        if(!visivel(w)){
            await expandirPainelGrupo();
            const criar=Array.from(document.querySelectorAll('.rgp-a-criar')).find(visivel);
            if(!criar)return false;
            clicar(criar);await espera(600);
            w=document.querySelector('#rgpConvite');
        }
        if(!visivel(w))return false;
        const inp=Array.from(w.querySelectorAll('input')).find(visivel);
        if(!inp)return false;
        clicar(inp);await espera(150);
        if(typeof globalThis.VTAHK?.digitar==='function')await VTAHK.digitar(nick); else return false;
        await espera(120);
        const conv=Array.from(w.querySelectorAll('button')).find(b=>visivel(b)&&/^convidar$/i.test(txt(b))&&!b.closest('.rgp-lista,.rgp-win-lista'));
        if(!conv)return false;
        clicar(conv);await espera(500);
        const x=w.querySelector('.rgp-win-x');if(visivel(x))clicar(x);
        return true;
    }
    async function selecionarOpcaoFisica(sel,valor){
        if(!sel||typeof globalThis.VTAHK?.clique!=='function'||typeof globalThis.VTAHK?.tecla!=='function')return false;
        const opts=Array.from(sel.options||[]);
        const idx=opts.findIndex(o=>o.value===valor);
        if(idx<0)return false;
        if(sel.value===valor)return true;
        await VTAHK.clique(sel);await espera(150);
        await VTAHK.tecla('Home','Home');
        for(let i=0;i<idx;i++)await VTAHK.tecla('ArrowDown','ArrowDown');
        await VTAHK.tecla('Enter','Enter');
        await espera(150);
        return sel.value===valor;
    }
    async function digitarEmFisico(inp,texto){
        if(!inp||typeof globalThis.VTAHK?.clique!=='function'||typeof globalThis.VTAHK?.digitar!=='function')return false;
        const ok=await VTAHK.clique(inp);await espera(120);
        if(ok===false)return false;
        const ok2=await VTAHK.digitar(String(texto));await espera(100);
        return ok2!==false;
    }
    async function expulsarFisico(nick){
        let w=document.querySelector('#rgpGerir');
        if(!visivel(w)){
            let gerir=Array.from(document.querySelectorAll('.rgp-bt-gerir')).find(visivel);
            if(!gerir){await expandirPainelGrupo();gerir=Array.from(document.querySelectorAll('.rgp-bt-gerir')).find(visivel);}
            if(!gerir)return false;
            clicar(gerir);await espera(600);
            w=document.querySelector('#rgpGerir');
        }
        if(!visivel(w))return false;
        const alvoNick=String(nick||'').trim().toLowerCase();
        const btns=Array.from(w.querySelectorAll('button')).filter(visivel);
        const b=btns.find(x=>{const t=titBtn(x).toLowerCase();return t==='expulsar '+alvoNick||(t.startsWith('expulsar')&&t.includes(alvoNick));});
        if(!b){const x=w.querySelector('.rgp-win-x');if(visivel(x))clicar(x);return false;}
        clicar(b);await espera(500);
        const box=document.getElementById('cfmBox');
        const sim=box?.querySelector('#cfmYes');
        if(visivel(sim)&&/expulsar/i.test(txt(box))){clicar(sim);await espera(800);}
        const x=w.querySelector('.rgp-win-x');if(visivel(x))clicar(x);
        return true;
    }
    // 3.44.0: sair do grupo por clique fisico no botao do jogo + confirmacao; null = sem botao (cai na API).
    async function sairDoGrupoFisico(){
        let b=Array.from(document.querySelectorAll('.rgp-bt-sair,#hudGrupoLeave')).find(visivel);
        if(!b){await expandirPainelGrupo();b=Array.from(document.querySelectorAll('.rgp-bt-sair,#hudGrupoLeave')).find(visivel);}
        if(!b)return null;
        clicar(b);await espera(450);
        const box=document.getElementById('cfmBox');
        const sim=box?.querySelector('#cfmYes');
        if(visivel(sim)&&/sair/i.test(txt(box))){clicar(sim);await espera(800);return true;}
        return false;
    }
    const membros=()=>G()?.members?.()||[];
    const perto=()=>jogoUp().ARC_PLAZA?.outros?.()||[];
    const chaveUp=()=>G()?.you?.()||document.querySelector('#vtCampo')?.getAttribute('src')?.match(/[?&]heroi=([^&]+)/)?.[1];
    const GAP_PT=20,PT_FIXA_PADRAO=['Caio','VIRUS','3nvull','Unm4ker'];
    const PT_FIXA_ESPERA_MS=15*60*1000,PT_TERCEIROS_MS=15*60*1000;
    const nivelValido=n=>Number.isFinite(+n)&&+n>0;
    function nomesPtFixa(){
        const valor=opcaoUp('ptFixaNomes');
        if(valor==null)return PT_FIXA_PADRAO.slice();
        const lista=Array.isArray(valor)?valor:String(valor).split(/[,;\n]+/);
        const vistos=new Set(),saida=[];
        for(const item of lista){
            const nome=String(item||'').trim().slice(0,24),chave=nome.toLowerCase();
            if(!nome||vistos.has(chave))continue;
            vistos.add(chave);saida.push(nome);
            if(saida.length>=16)break;
        }
        return saida;
    }
    const ehNomePtFixa=(nick,nomes=nomesPtFixa())=>{
        const alvo=String(nick||'').trim().toLowerCase();
        return !!alvo&&nomes.some(n=>String(n).trim().toLowerCase()===alvo);
    };
    const ptFixaAtiva=()=>!!opcaoUp('ptFixa')&&ehNomePtFixa(chaveUp());
    function membrosPtFixa(){
        if(!ptFixaAtiva()||semGrupo())return [];
        const eu=chaveUp(),nomes=nomesPtFixa();
        return membros().filter(x=>x.nick&&x.nick!==eu&&ehNomePtFixa(x.nick,nomes));
    }
    // Grupo Fixo ativo com qualquer grupo formado fica protegido das regras de troca do grupo comum.
    function protegerGrupoFixo(){return ptFixaAtiva()&&!semGrupo();}
    let terceirosOfflineDesde=new Map(),terceirosPartyId='';
    function sincronizarTerceirosMapa(id){
        if(id===terceirosPartyId)return;
        terceirosPartyId=id;
        terceirosOfflineDesde=new Map();
        try{
            const salvo=JSON.parse(localStorage.getItem('arcUpPtFixaTerceiros')||'null');
            if(salvo&&salvo.id===id&&Array.isArray(salvo.t))for(const par of salvo.t)if(par&&par[0]&&Number.isFinite(+par[1]))terceirosOfflineDesde.set(par[0],+par[1]);
        }catch{}
    }
    function salvarTerceirosMapa(){
        try{localStorage.setItem('arcUpPtFixaTerceiros',JSON.stringify({id:terceirosPartyId,t:[...terceirosOfflineDesde]}));}catch{}
    }
    async function limparTerceirosOffline(){
        if(!ptFixaAtiva()||!souLider()||semGrupo()){terceirosOfflineDesde.clear();return false;}
        if(!document.querySelector('.rgp-bt-gerir'))return false;
        const agora=Date.now(),euNick=chaveUp(),p=G()?.party?.();
        sincronizarTerceirosMapa(String(p?.id??'-'));
        const eu=membros().find(x=>x.nick===euNick);
        const meuServ=servidorMembro(eu?.serv)||servidorAtual();
        const nomes=nomesPtFixa();
        const terceiros=membros().filter(x=>x.nick&&x.nick!==euNick&&!ehNomePtFixa(x.nick,nomes));
        const atuais=new Set(terceiros.map(x=>x.nick));
        let mudou=false;
        for(const nick of [...terceirosOfflineDesde.keys()])if(!atuais.has(nick)){terceirosOfflineDesde.delete(nick);mudou=true;}
        for(const x of terceiros){
            const outroServidor=!!(x.serv&&meuServ&&servidorMembro(x.serv)!==meuServ);
            const ausente=x.online===false||outroServidor;
            if(!ausente){
                if(terceirosOfflineDesde.delete(x.nick))mudou=true;
                continue;
            }
            if(!terceirosOfflineDesde.has(x.nick)){terceirosOfflineDesde.set(x.nick,agora);mudou=true;continue;}
            if(agora-terceirosOfflineDesde.get(x.nick)<PT_TERCEIROS_MS||!pode('kick-fixa:'+x.nick,60000))continue;
            try{
                const ok=await expulsarFisico(x.nick);
                if(!ok){log('PT fixa · não consegui remover '+x.nick+' pela interface');salvarTerceirosMapa();return false;}
                terceirosOfflineDesde.delete(x.nick);mudou=true;salvarTerceirosMapa();
                log('PT fixa · '+x.nick+' removido após 15 min '+(outroServidor?'em outro servidor':'offline'));return true;
            }catch(e){log('PT fixa · erro ao remover '+x.nick+' · '+e.message);salvarTerceirosMapa();return false;}
        }
        if(mudou)salvarTerceirosMapa();
        return false;
    }
    let anuncioFixoEmCurso=false,proximoAnuncioFixo=0;
    async function anunciarPtFixa(nv,m){
        if(anuncioFixoEmCurso)return true;
        if(!emUp()||!ptFixaAtiva()||!souLider()||semGrupo()||!(document.querySelector('.rgp-bt-achar, .rgp-a-achar')||jogoUp().ARC_RGP_ACHAR?.abrir))return false;
        const p=G()?.party?.(),max=+p?.max||6;
        if(!p||Date.now()<proximoAnuncioFixo||visivel(quadro()))return false;
        const id=p?.id;
        const atual=()=>emUp()&&ptFixaAtiva()&&souLider()&&!semGrupo()&&G()?.party?.()?.id===id;
        anuncioFixoEmCurso=true;proximoAnuncioFixo=Date.now()+60000;
        try{
            await abrirAchar();
            let post=null;
            for(let i=0;i<20;i++){
                await espera(200);post=quadro()?.querySelector('.rgp-post');
                if(visivel(post)&&post.querySelector('select')&&post.querySelectorAll('button').length)break;
            }
            if(!visivel(post)||!atual())return false;
            const select=post.querySelector('select'),input=post.querySelector('input');
            const botao=[...post.querySelectorAll('button')].find(b=>/^(Publicar|Atualizar)/.test(txt(b)));
            if(!select||!botao||!atual())return false;
            if(botao.disabled){
                const min=+(txt(botao).match(/\((\d+)\s*min/i)?.[1]||0);
                proximoAnuncioFixo=Date.now()+Math.max(60000,min*60000);
                return false;
            }
            const alvo=m||campoUp();if(!alvo)return false;
            const opcoes=Array.from(select.options||[]);
            const aberto=(jogoUp().ARC_MAPAS_ABERTOS?.()||[]).some(x=>x.key===alvo[0]);
            const nativo=(jogoUp().MAP_LEVELS||[]).find(x=>(x.key===alvo[0]||x.id===alvo[0])||(x.name===alvo[1]&&+x.min===+alvo[2]));
            const chaveNativa=(aberto?alvo[0]:null)||nativo?.key||nativo?.id||null;
            const aceita=valor=>!opcoes.length||opcoes.some(o=>o.value===valor);
            let valor=null;
            if(chaveNativa&&aceita('map:'+chaveNativa))valor='map:'+chaveNativa;
            else if(aceita('map:'+alvo[0]))valor='map:'+alvo[0];
            else if(aceita('campo'))valor='campo';
            if(!valor)return false;
            // 3.44.2: anuncio preenchido com selecao/teclado fisicos (sem value/dispatchEvent direto).
            if(!(await selecionarOpcaoFisica(select,valor)))return false;
            if(input && !(await digitarEmFisico(input,'Grupo Fixo')))return false;
            if(!atual())return false;
            clicar(botao);
            // 10–25 min aleatórios entre atualizações do anúncio; o mapa anunciado é o mapa atual.
            proximoAnuncioFixo=Date.now()+600000+Math.floor(Math.random()*900001);
            log('PT fixa · anúncio solicitado para '+alvo[1]+' · '+membros().length+'/'+max);return true;
        }catch(e){log('PT fixa · anúncio não concluído · '+e.message);return false;}
        finally{fecharAchar();anuncioFixoEmCurso=false;}
    }
    let convocarFixoChave='',convocarFixoDesde=0;
    function convocarPtFixa(m,nv){
        const limpar=()=>{convocarFixoChave='';convocarFixoDesde=0;};
        if(!emUp()||!ptFixaAtiva()||!souLider()||semGrupo()||!m||m!==mapaAlvoPtFixa(nv)){limpar();return false;}
        const p=G()?.party?.(),eu=membros().find(x=>x.nick===chaveUp());
        const ausentes=membrosPtFixa().filter(x=>{
            if(x.online!==true||x.inHunt||eu?.serv&&x.serv&&servidorMembro(x.serv)!==servidorMembro(eu.serv))return false;
            const sala=baseSala(x.room);
            return !!sala&&sala!==m[0]&&MAPAS.some(a=>a[0]===sala);
        });
        if(!ausentes.length){limpar();return false;}
        const chave=[p?.id,m[0],...ausentes.map(x=>x.nick+':'+baseSala(x.room))].join('|'),agora=Date.now();
        if(chave!==convocarFixoChave){convocarFixoChave=chave;convocarFixoDesde=agora;return false;}
        if(agora-convocarFixoDesde<15000)return false;
        const botao=document.querySelector('.rgp-bt-convocar');
        if(!visivel(botao)||botao.disabled||!pode('convocar-pt-fixa',60000))return false;
        clicar(botao);limpar();log('PT fixa · convocação solicitada · '+ausentes.map(x=>x.nick).join(', '));return true;
    }
    function nivelBasePtFixa(nv){
        const presentes=membrosPtFixa();
        if(!presentes.length)return nv;
        const niveis=[nv,...presentes.map(x=>x.level)];
        return niveis.every(nivelValido)?Math.min(...niveis.map(Number)):null;
    }
    function fracoPtFixa(nv){
        const lista=[{nick:chaveUp(),level:+nivel(),self:true},...membrosPtFixa().map(x=>({nick:x.nick,level:+x.level}))]
            .filter(x=>x.nick&&nivelValido(x.level));
        if(!lista.length)return null;
        return lista.reduce((a,b)=>+b.level<+a.level?b:a);
    }
    function mapaMembroPtFixa(x){
        if(!x)return null;
        if(x.self){const c=campoUp();return c?c[0]:null;}
        const m=membros().find(a=>a.nick===x.nick);
        if(!m)return null;
        const r=baseSala(m.room);
        if(r&&MAPAS.some(a=>a[0]===r))return r;
        if(perto().some(u=>u.nick===x.nick)){const c=campoUp();return c?c[0]:null;}
        return null;
    }
    function esquecerEsperaPtFixa(){
        const memo=memoriaUp();
        if(memo?.v?.ptFixaEspera){delete memo.v.ptFixaEspera;memo.salvar();}
    }
    // Se o mais fraco já tem nível para o próximo mapa mas não migrou em 15 min, todos ficam no mapa inferior.
    function mapaFallbackPtFixa(alvo,nv){
        if(!alvo||!ptFixaAtiva()||semGrupo())return alvo;
        const fraco=fracoPtFixa(nv);
        if(!fraco||!nivelValido(fraco.level)||+fraco.level<+alvo[2]){esquecerEsperaPtFixa();return alvo;}
        const mapaFraco=mapaMembroPtFixa(fraco);
        if(mapaFraco===alvo[0]){esquecerEsperaPtFixa();return alvo;}
        const memo=memoriaUp();if(!memo)return alvo;
        const agora=Date.now(),chave=[G()?.party?.()?.id||'-',String(fraco.nick).toLowerCase(),alvo[0]].join('|');
        const espera=memo.v.ptFixaEspera;
        if(!espera||espera.chave!==chave){
            memo.v.ptFixaEspera={chave,desde:agora,mapa:mapaFraco||null};memo.salvar();
            return alvo;
        }
        if(mapaFraco&&!espera.mapa){espera.mapa=mapaFraco;memo.salvar();}
        if(agora-(espera.desde||agora)<PT_FIXA_ESPERA_MS)return alvo;
        const idxAlvo=MAPAS.indexOf(alvo);
        let baixo=null;
        if(mapaFraco){
            const mf=MAPAS.find(x=>x[0]===mapaFraco);
            if(mf&&MAPAS.indexOf(mf)>=0&&MAPAS.indexOf(mf)<idxAlvo)baixo=mf;
        }
        if(!baixo){const ant=anteriorDe(alvo);if(ant)baixo=ant;}
        if(!baixo)return alvo;
        const e=acesso(baixo);
        if(e?.ok===false&&!exigeChefe(e))return alvo;
        if(pode('pt-fixa-espera:'+chave,60000))log('PT fixa · '+fraco.nick+' Nv '+fraco.level+' não migrou para '+alvo[1]+' em 15 min · grupo fica em '+baixo[1]);
        return baixo;
    }
    // No grupo comum, prioriza o mapa onde está a maior parte do grupo (mapa manual/fixo continua mandando).
    function mapaMaioriaGrupo(nv){
        const eu=chaveUp(),atual=campoUp();
        if(!eu||semGrupo())return null;
        if(membros().length<2)return null;
        const meu=membros().find(x=>x.nick===eu),meuServ=servidorMembro(meu?.serv)||servidorAtual();
        const contagem=new Map();
        // 3.43.152: se o nível passou da faixa do mapa atual (ex.: Nv 104 no Santuário 81-100),
        // não conta o mapa atual como maioria; senão o grupo fica preso nele mesmo com o próximo liberado.
        const passou=!!(atual&&nv>atual[3]);
        if(atual&&!passou)contagem.set(atual[0],1);
        for(const x of membros()){
            if(!x?.nick||x.nick===eu||x.online===false||x.inHunt)continue;
            if(x.serv&&meuServ&&servidorMembro(x.serv)!==meuServ)continue;
            const r=baseSala(x.room);
            let local=r?MAPAS.find(a=>a[0]===r):null;
            if(!local&&atual&&perto().some(u=>u.nick===x.nick))local=atual;
            if(!local||local[2]>nv)continue;
            const e=acesso(local);if(e?.ok===false&&!exigeChefe(e))continue;
            if(passou&&local[0]===atual[0])continue;
            contagem.set(local[0],(contagem.get(local[0])||0)+1);
        }
        let melhor=null,qtd=atual&&!passou?1:0;
        for(const [id,n] of contagem){
            if(n<=qtd)continue;
            const m=MAPAS.find(a=>a[0]===id);
            if(m&&m[2]<=nv){melhor=m;qtd=n;}
        }
        return melhor;
    }
    function mapaAlvoPtFixa(nv,individual=false){
        const campo=escolhaCampo();
        if(!individual&&campo.modo==='fixo'){
            const alvo=MAPAS.find(m=>m[0]===campo.mapa&&nv>=m[2])||null;
            return alvo&&ptFixaAtiva()?mapaFallbackPtFixa(alvo,nv):alvo;
        }
        if(!individual&&!ptFixaAtiva())return mapaMaioriaGrupo(nv)||mapaAlvo(nv);
        const base=!individual&&ptFixaAtiva()?nivelBasePtFixa(nv):nv;
        if(!nivelValido(base))return null;
        let alvo=null;
        for(let i=MAPAS.indexOf(mapaAlvo(base));i>=0;i--){
            const m=MAPAS[i],e=acesso(m);
            if(e?.ok!==false||exigeChefe(e)){alvo=m;break;}
        }
        return alvo&&!individual&&ptFixaAtiva()?mapaFallbackPtFixa(alvo,nv):alvo;
    }
    function pendentesPtFixa(dest){
        if(!ptFixaAtiva()||!dest)return [];
        const lista=[{nick:chaveUp(),level:nivel()},...membrosPtFixa()];
        return lista.filter(x=>!nivelValido(x.level)||+x.level<dest[2]);
    }
    function podeMudarMapaPtFixa(dest){
        const pendentes=pendentesPtFixa(dest);
        if(pendentes.length){
            const nomes=pendentes.map(x=>x.nick+' '+(nivelValido(x.level)?x.level:'?')+'/'+dest[2]).join(', ');
            if(pode('pt-fixa:'+dest[0]+':'+nomes,60000))log('PT fixa · aguardando nível para '+dest[1]+' · '+nomes);
            return false;
        }
        if(ptFixaAtiva()&&dest){
            const fraco=fracoPtFixa(nivel());
            if(fraco&&!fraco.self&&nivelValido(fraco.level)&&+fraco.level>=+dest[2]){
                const mapaFraco=mapaMembroPtFixa(fraco);
                if(mapaFraco&&mapaFraco!==dest[0]){
                    const idxFraco=MAPAS.findIndex(m=>m[0]===mapaFraco),idxDest=MAPAS.indexOf(dest);
                    if(idxFraco>=0&&idxDest>idxFraco){
                        if(pode('pt-fixa-migrar:'+fraco.nick+':'+dest[0],60000))log('PT fixa · aguardando '+fraco.nick+' migrar para '+dest[1]);
                        return false;
                    }
                }
            }
        }
        return true;
    }
    function memoriaUp(){
        const id=chaveUp();if(!id)return null;
        const chave='arcCampo40:'+id;
        try{
            const v=JSON.parse(localStorage.getItem(chave)||'{}');
            return {v,salvar(){localStorage.setItem(chave,JSON.stringify(v));}};
        }catch{return null;}
    }
    function chefeFeito(m){
        const j=jogoUp(),d=j.TELEPORT_MAPS?.find(x=>x.key===m?.[0]);
        if(!d?.boss||d.semTrava||!j.MAP_BOSS_DEFS?.[d.boss])return null;
        return j.ArcChar?.bossCleared?.('map_'+d.boss)??null;
    }
    function acesso(m){
        try{return m?jogoUp().arcTpEstado?.(m[0]):null;}catch{return null;}
    }
    const exigeChefe=e=>e?.ok===false&&/chefe/i.test((e.rot||'')+' '+(e.msg||''));
    const anteriorDe=m=>MAPAS[MAPAS.indexOf(m)-1];
    const seguinteDe=m=>MAPAS[MAPAS.indexOf(m)+1];
    const vistos=new Map();
    let identidadeGrupo='';
    function lerMembros(m){
        const eu=G()?.you?.(),lista=membros(),meu=lista.find(x=>x.nick===eu);
        const identidade=[eu,meu?.serv,G()?.party?.()?.leader].join('/');
        if(identidadeGrupo!==identidade){vistos.clear();identidadeGrupo=identidade;}
        for(const k of vistos.keys())if(!lista.some(x=>x.nick===k))vistos.delete(k);
        const sala=new Map(perto().map(x=>[x.nick,x]));
        return lista.filter(x=>x.nick&&x.nick!==eu).map(x=>{
            const u=sala.get(x.nick),r=baseSala(x.room);
            const outro=!!(x.serv&&meu?.serv&&servidorMembro(x.serv)!==servidorMembro(meu.serv));
            const online=!!x.online&&!x.inHunt&&!outro;
            const aqui=online&&(r?r===m[0]:!!u);
            const local=online&&r?MAPAS.find(a=>a[0]===r):aqui?m:null;
            const nv=+x.level,anterior=vistos.get(x.nick);
            const pos=u?[u.tx??u.x,u.ty??u.y,nv].join('/'):null;
            const mudou=pos&&anterior?.pos&&anterior.pos!==pos;
            const jogador=jogoUp().ARC_PORTAL?.state?.()?.players?.[x.nick];
            const mov=u?.moving||u?.remoteMoving||mudou||jogador?.moving||jogador?.attacking;
            const desde=local&&anterior?.local===local?anterior.desde:Date.now();
            const ativo=mov?Date.now():anterior && anterior.local===local?anterior.ativo:0;
            vistos.set(x.nick,{local,desde,pos,ativo});
            return {nick:x.nick,nv,local,aqui,desde,ativo:Date.now()-ativo<45000,online};
        });
    }
    function ajudaCurta(m,nv,ms){
        const dest=seguinteDe(m),memo=memoriaUp();
        if(!memo||!podeGrupo(m)||semGrupo()||nv!==m[3]+1||dest!==mapaAlvo(nv)||acesso(dest)?.ok!==true)return false;
        const {v}=memo;
        if(v.mudou?.id!==m[0]||v.mudou.nv!==nv){
            v.mudou={id:m[0],nv,ate:Date.now()+(ms.some(x=>x.aqui&&x.nv===m[3]&&x.ativo)?45000:0)};
            memo.salvar();
            if(v.mudou.ate>Date.now())log('Grupo · até 45 s de ajuda no último nível de '+m[1]);
        }
        return Date.now()<v.mudou.ate&&ms.some(x=>x.aqui&&x.nv===m[3]&&x.ativo)&&!ms.some(x=>x.local===dest);
    }
    // O jogo não informa sempre o autor da queda. Conta uma vez por tela, inclusive com Ressu.
    function observarQueda(){
        if(!emUp()||!opcaoUp('combateCampo'))return;
        const p=jogoUp().ARC_PK,memo=memoriaUp();if(!memo||!p)return;
        const {v}=memo,morto=visivel(document.getElementById('vtMorte'));
        if(!!v.morto===morto)return;
        v.morto=morto;
        if(morto&&campoUp()&&p.estado?.()?.combate){
            const agora=Date.now();
            v.quedas=(v.quedas||[]).filter(x=>agora-x<300000);v.quedas.push(agora);
            log('Combate · '+v.quedas.length+' queda(s) no campo em 5 min');
            if(v.quedas.length>=2){v.bloqueio=agora+1800000;v.quedas=[];v.desligar=true;}
        }
        memo.salvar();
    }
    async function combateCampo(m,nv){
        const p=jogoUp().ARC_PK,d=p?.estado?.(),memo=memoriaUp();
        if(!memo||!emUp()||!opcaoUp('combateCampo')||!d?.aberto||d.pk||p.emLuta?.()||!p.alternar)return false;
        const {v}=memo,agora=Date.now(),ligar=!d.combate;
        if(ligar&&(v.desligar||v.ligado)){
            if(agora-(v.pedido||0)<8000)return false;
            if(v.ligado&&!v.desligar)v.bloqueio=agora+1800000;
            v.desligar=v.ligado=false;memo.salvar();return false;
        }
        // 3.43.70: o jogo libera o Modo Combate por nível (50+), mesmo em mapa de nível menor.
        if(ligar&&(!emCampo(m)||nv<Math.max(50,+d.nivelMin||50)||agora<v.bloqueio))return false;
        if(!ligar&&!v.desligar&&!(v.ligado&&nv>0&&nv<50))return false;
        if(visivel(document.getElementById('cfmBox'))||agora-(v.pedido||0)<15000)return false;
        v.pedido=agora;memo.salvar();p.alternar();
        if(ligar){
            const caixa=document.getElementById('cfmBox'),sim=caixa?.querySelector('#cfmYes');
            if(!emCampo(m)||!visivel(sim)||!txt(caixa).includes('Ligar o Modo Combate?')||txt(sim)!=='Ligar'||p.estado()?.combate)return false;
            clicar(sim);
        }
        await espera(850);
        if(!!p.estado()?.combate===ligar){
            v.ligado=ligar;v.desligar=false;memo.salvar();
            log(ligar?'Modo Combate ativo no campo':'Modo Combate desligado · proteção após quedas ou reset');
        }else log('Combate · alteração ainda não confirmada pelo jogo');
        return true;
    }
    const bonusGrupo=n=>Number(G()?.bonusPct?.(n))||0;
    const rendimento=(n,pen=0)=>n*(1+bonusGrupo(n)/100)*(1-pen/100);
    let amostra=null;
    function punicao(m,nv){
        const j=jogoUp(),agora=Date.now(),k=m[0]+'/'+nv+'/'+chaveUp();
        const hist=j.arcUI?.chat?.history?.()?.sistema||[],fim=hist.at(-1)?.id||0;
        if(amostra?.k!==k||amostra.id>fim)amostra={k,id:fim,pen:null,xp:[],inicio:agora};
        for(const l of hist){
            if(l.id<=amostra.id)continue;
            const ganho=String(l.text).match(/^\+([\d.]+)\s*XP(?:\s*·\s*PUNIÇÃO|$)/i);
            if(ganho)amostra.xp.push([agora,Number(ganho[1].replace(/\./g,''))]);
            const x=String(l.text).match(/^\+[\d.,]+\s*XP\s*·\s*PUNIÇÃO\s*[-−](\d+)%.*nível do mapa/i);
            if(x&&+x[1]<=99){amostra.pen=+x[1];amostra.em=agora;}
        }
        amostra.id=fim;
        amostra.xp=amostra.xp.filter(([em])=>agora-em<90000);
        if(agora-amostra.em<30000)return amostra.pen;
        const p=j.arcCampoPen?.(m[0]);
        return Number.isFinite(p)&&p>=0&&p<=99?p:null;
    }
    function ritmoCampo(agora){
        if(!amostra||agora-amostra.inicio<90000)return null;
        const soma=[0,0],qtd=[0,0];
        for(const [em,xp] of amostra.xp){
            const i=agora-em<45000?1:0;
            soma[i]+=xp;qtd[i]++;
        }
        if(qtd[0]<4||!soma[0])return null;
        return {queda:soma[1]<soma[0]*.60,forte:qtd[1]>=4&&soma[1]>=soma[0]*1.10,porMin:Math.round(soma[1]*4/3)};
    }
    function lerGrupos(w,nv,m){
        const euNick=chaveUp(),nomes=nomesPtFixa(),p=G()?.party?.(),maxGrupo=+p?.max||6;
        return [...w.querySelectorAll('.rgp-ac-row')].map(r=>{
            const q=s=>r.querySelector(s),nome=txt(q('.rgp-ac-l1 b')),linha=txt(q('.rgp-ac-l2'));
            const faixa=linha.match(/^(.+?) · Nv (\d+)(?:[–-](\d+))?/),tam=txt(q('.rgp-ac-n')).match(/^(\d+)\/(\d+)$/);
            if(!faixa||!tam||r.classList.contains('fora'))return null;
            const lider=faixa[1],prioritario=ptFixaAtiva()&&ehNomePtFixa(lider,nomes)&&lider!==euNick;
            if(ptFixaAtiva()&&!prioritario)return null;
            // ARC 5.6: o anúncio de mapa vem como "Nome do Mapa (Nv X–Y)" (sem o prefixo "Caçada: ").
            const rotulo=nome.replace(/^Caçada:\s*/i,'').trim();
            const mapaAnuncio=MAPAS.find(x=>rotulo===x[1]||rotulo.startsWith(x[1]+' ')||rotulo.startsWith(x[1]+'('))||null;
            const generico=/^(Qualquer objetivo|Campo de Up|Chefe de Mundo|Caçada)$/i.test(rotulo);
            if(!prioritario&&!mapaAnuncio&&!generico)return null;
            const min=+faixa[2],max=+(faixa[3]||min),n=+tam[1],botao=q('button');
            const outroServ=r.classList.contains('outro-serv'),serv=txt(q('.rgp-ac-serv'));
            if(n<1||n>=+(+tam[2]||maxGrupo)||min>max||max-nv>20||nv-min>20||txt(botao)!=='Pedir')return null;
            if(ptFixaAtiva()&&outroServ)return null; // Grupo Fixo nunca troca de servidor
            if(lider===euNick||membros().some(x=>x.nick===lider)||outroServ&&!serv)return null;
            if(semGrupo()&&!outroServ&&botao.disabled)return null;
            const afinidade=(min>=m[2]?1:.8)*(max<=m[3]?1:.9);
            const nota=rendimento(n+1)*afinidade*(outroServ?.8:1);
            return {lider,n,nota,botao,outroServ,serv,prioritario,mapa:mapaAnuncio?.[0]||null};
        }).filter(Boolean).sort((a,b)=>Number(b.prioritario)-Number(a.prioritario)||b.n-a.n||b.nota-a.nota||Number(a.outroServ)-Number(b.outroServ));
    }
    const revisao={};
    const cancelarBuscaParty=()=>{revisao.candidato=revisao.fora=null;revisao.sem=0;return false;};
    function aceitarConvite(){
        const m=campoUp(),sim=document.getElementById('ptyInvAccept');
        if(!podeGrupo(m)||!semGrupo()||!visivel(sim)||sim.disabled)return false;
        const convite=G()?.state?.()?.invite||{},cartao=document.getElementById('partyInviteCard');
        const nomeCartao=txt(cartao).match(/^([^·]+?)\s*·\s*líder\s+Nv\s*\d+\b/i)?.[1].trim();
        const nomes=[convite.from,convite.leader,nomeCartao].filter(n=>n!=null&&n!=='');
        const lider=convite.from||convite.leader||nomeCartao;
        if(!lider||nomes.some(n=>n!==lider))return false;
        const nv=+convite.level||+(txt(cartao).match(/líder Nv\s*(\d+)/)?.[1]||0);
        const prioritario=ptFixaAtiva()&&ehNomePtFixa(lider)&&lider!==chaveUp();
        if(ptFixaAtiva()&&!prioritario)return false;
        const valido=prioritario?nivelValido(nv)&&Math.abs(nivel()-nv)<=GAP_PT:
            nv>=m[2]&&nv<=m[3]&&Math.abs(nivel()-nv)<=20&&perto().some(x=>x.nick===lider);
        if(!valido)return false;
        clicar(sim);log(prioritario?'PT fixa · convite de '+lider+' aceito · diferença de nível dentro de 20':'Grupo · convite de jogador do campo');
        return true;
    }
    function aceitarPedidoGrupo(w,m,nvAtual){
        if(!souLider()||!podeGrupo(m)||!w?.querySelectorAll)return false;
        const p=G()?.party?.(),max=+p?.max||6;
        if(membros().length>=max)return false;
        const niveis=[+nivel(),...membros().map(x=>+x.level)].filter(nivelValido);
        for(const r of w.querySelectorAll('.rgp-ped')){
            const nv=+(txt(r.querySelector('.rgp-nv')).match(/\d+/)?.[0]||0);
            const b=r.querySelector('.rgp-btn-ouro');
            const naFaixa=nivelValido(nv)&&nv>=m[2]&&nv<=m[3];
            const noGap=nivelValido(nv)&&niveis.length>0&&niveis.every(l=>Math.abs(l-nv)<=GAP_PT);
            if((naFaixa||noGap)&&visivel(b)&&!b.disabled&&/^Aceitar$/i.test(txt(b))){
                clicar(b);log('Grupo · pedido compatível com '+m[1]);return true;
            }
        }
        return false;
    }
    async function corrigirLiderFixo(){
        if(!ptFixaAtiva()||semGrupo()||souLider())return false;
        const p=G()?.party?.(),l=membros().find(x=>x.leader||x.nick===p?.leader),nomes=nomesPtFixa();
        if(!l||ehNomePtFixa(l.nick,nomes))return false;
        if(!pode('fixa-lider-fora:'+l.nick,60000))return false;
        try{
            const fisico=await sairDoGrupoFisico();
            if(fisico!==true||!semGrupo())throw new Error('o jogo recusou a saída');
            revisao.id=null;
            log('PT fixa · líder '+l.nick+' não está na lista · saí para formar o grupo fixo');
            return true;
        }catch(e){log('PT fixa · não consegui sair do líder fora da lista · '+e.message);return false;}
    }
    let conviteFixoEmCurso=false;
    async function convidarMesmoMapaFixo(m,nv){
        if(conviteFixoEmCurso)return false;
        if(!emUp()||!ptFixaAtiva()||semGrupo()||!souLider()||!m)return false;
        const p=G()?.party?.(),max=+p?.max||6;
        if(membros().length>=max)return false;
        const noGrupo=new Set(membros().map(x=>String(x.nick||'').toLowerCase()));
        const niveis=[+nv,...membros().map(x=>+x.level)].filter(nivelValido);
        const candidatos=perto().filter(u=>u?.nick&&u.nick!==chaveUp()&&!noGrupo.has(String(u.nick).toLowerCase()))
            .map(u=>({nick:u.nick,level:+(jogoUp().ARC_PLAZA?.unit?.(u.nick)?.p?.level||u.level||0)}))
            .filter(u=>!u.level||!niveis.length||niveis.every(l=>Math.abs(l-u.level)<=GAP_PT))
            .filter(u=>pode('convite-fixa:'+u.nick,180000))
            .sort((a,b)=>Math.abs((a.level||nv)-nv)-Math.abs((b.level||nv)-nv));
        if(!candidatos.length)return false;
        conviteFixoEmCurso=true;
        try{
            const ok=await convidarFisico(candidatos[0].nick);
            if(!ok)return false;
            log('PT fixa · convidei '+candidatos[0].nick+' do mapa '+m[1]);
            return true;
        }catch(e){log('PT fixa · convite não concluído · '+e.message);return false;}
        finally{conviteFixoEmCurso=false;}
    }
    async function aceitarPedidosFixos(m){
        if(!emUp()||!ptFixaAtiva()||semGrupo()||!souLider())return false;
        const p=G()?.party?.(),max=+p?.max||6;
        if(membros().length>=max)return false;
        const botao=Array.from(document.querySelectorAll('.rgp-bt-achar,.rgp-a-achar')).find(visivel);
        const ponto=botao?.querySelector('.rgp-dot');
        const tem=(ponto&&!ponto.hidden&&String(ponto.textContent||'').trim()!=='')||false;
        if(!tem||visivel(quadro()))return false;
        try{
            await abrirAchar();
            for(let i=0;i<20;i++){
                await espera(250);
                if(quadro()?.querySelector('.rgp-win-lista')?.firstChild)break;
            }
            let aceitou=false;
            for(let j=0;j<5;j++){
                const w=quadro();
                if(!visivel(w)||membros().length>=max)break;
                if(!aceitarPedidoGrupo(w,m))break;
                aceitou=true;await espera(700);
            }
            return aceitou;
        }catch(e){if(pode('fixa-pedido-erro',60000))log('PT fixa · pedido não aceito · '+e.message);return false;}
        finally{fecharAchar();}
    }
    async function iniciarGrupoFixo(m,nv,agora){
        const euNick=chaveUp(),nomes=nomesPtFixa();
        const euIdx=Math.max(0,nomes.findIndex(n=>String(n).toLowerCase()===String(euNick).toLowerCase()));
        const chaveSolo=[euNick,m[0],G()?.party?.()?.id||'-'].join('/');
        if(revisao.fixaSoloId!==chaveSolo){revisao.fixaSoloId=chaveSolo;revisao.fixaSoloDesde=agora;}
        // Evita que todos os integrantes criem grupos ao mesmo tempo: o primeiro nome da lista tenta primeiro.
        if(agora-(revisao.fixaSoloDesde||agora)<euIdx*15000)return false;
        if(!pode('fixa-criar',20000))return false;
        const noGrupo=new Set([String(euNick).toLowerCase()]);
        const pertoCandidatos=perto().map(u=>({nick:u.nick,level:+(jogoUp().ARC_PLAZA?.unit?.(u.nick)?.p?.level||u.level||0)}))
            .filter(u=>u.nick&&!noGrupo.has(String(u.nick).toLowerCase()))
            .filter(u=>!u.level||Math.abs(nv-u.level)<=GAP_PT)
            .sort((a,b)=>Math.abs((a.level||nv)-nv)-Math.abs((b.level||nv)-nv));
        const listaCandidatos=nomes.slice().sort((a,b)=>nomes.indexOf(a)-nomes.indexOf(b))
            .filter(n=>!noGrupo.has(String(n).toLowerCase())).map(n=>({nick:n,level:0}));
        const alvo=[...pertoCandidatos,...listaCandidatos].find(u=>pode('fixa-semente:'+u.nick,60000));
        if(!alvo)return false;
        const ok=await convidarFisico(alvo.nick);
        if(ok)log('PT fixa · convite inicial para '+alvo.nick);
        return ok;
    }
    async function revisarGrupo(m,nv,ms){
        if(!podeGrupo(m)||!G()?.you?.()||!(document.querySelector('.rgp-bt-achar, .rgp-a-achar')||jogoUp().ARC_RGP_ACHAR?.abrir)||!document.querySelector('.rgp-box'))return false;
        if(protegerGrupoFixo())return false;
        const agora=Date.now(),solo=semGrupo(),atuais=ms.filter(x=>x.aqui),n=1+atuais.length;
        if(!solo){revisao.fixaSoloDesde=0;revisao.fixaSoloId=null;}
        if(!solo && !buscarPartyMelhor()){
            cancelarBuscaParty();
            if(!souLider())return false;
        }
        const podeBuscar=()=>solo || buscarPartyMelhor() || cancelarBuscaParty();
        const id=[chaveUp(),m[0],G().party?.()?.id||'-',G().party?.()?.leader||'-',servidorAtual()].join('/');
        if(id!==revisao.id)Object.assign(revisao,{id,n:0,proxima:agora,sem:0,candidato:null,fora:null});
        if(n!==revisao.n){
            revisao.n=n;revisao.proxima=Math.min(revisao.proxima,agora+12000);
            log('Grupo · '+n+'/6 no campo · bônus estimado +'+bonusGrupo(n)+'% · '+m[1]);
        }
        if(n>1||solo)revisao.sem=0;else if(!revisao.sem)revisao.sem=agora;
        const ritmo=ritmoCampo(agora);
        if(ritmo?.queda&&pode('xp-fraco:'+id,45000)){
            revisao.proxima=agora;
            log('Grupo · XP do campo caiu mais de 40% · '+ritmo.porMin+' XP/min nos últimos 45 s');
        }
        if(n===6||agora<revisao.proxima||visivel(quadro())||visivel(document.getElementById('cfmBox')))return false;
        revisao.proxima=agora+(solo?30000:n<4?45000:90000);
        const valido=()=>podeGrupo(m)&&nv===nivel()&&solo===semGrupo()&&id===[chaveUp(),m[0],G().party?.()?.id||'-',G().party?.()?.leader||'-',servidorAtual()].join('/');
        let melhor=null;
        try{
            const antiga=quadro()?.querySelector('.rgp-win-lista')?.firstChild;
            await abrirAchar();
            for(let i=0;i<15;i++){
                await espera(160);
                const lista=quadro()?.querySelector('.rgp-win-lista');
                if(lista?.firstChild&&lista.firstChild!==antiga)break;
                // Se o painel acabou de expandir, o clique em "Achar grupo" só foi possível no 1º passo.
                if(i===2&&!visivel(quadro()))await abrirAchar();
            }
            const w=quadro(),nova=w?.querySelector('.rgp-win-lista')?.firstChild;
            if(!visivel(w)||!nova||nova===antiga||!valido()){revisao.fora=revisao.candidato=null;return false;}
            if(!solo&&aceitarPedidoGrupo(w,m,nv))return true;
            if(!podeBuscar())return false;
            const grupos=lerGrupos(w,nv,m);
            const local=grupos.find(g=>!g.outroServ);
            const fora=grupos.find(g=>g.outroServ&&(g.prioritario||g.n>=1));
            // Grupo comum: escolhe primeiro o anúncio com mais jogadores; outro servidor só se compensar e a troca estiver liberada.
            const trocar=!ptFixaAtiva()&&opcaoUp('trocarServidor')&&fora&&
                (fora.prioritario||fora.n>(local?.n||0)||(fora.n===(local?.n||0)&&fora.nota>(local?.nota||0)))&&
                agora-Number(localStorage.getItem('arcUpTrocaSrv')||0)>1200000;
            if(fora?.prioritario&&!trocar&&!local?.prioritario)return false;
            melhor=trocar?fora:local;
            const chave=trocar?[fora.serv,fora.lider].join('/'):null;
            const confirmou=chave&&revisao.fora===chave;
            revisao.fora=chave;
            if(fora&&pode('log-servidores:'+id,90000))log('Grupo · '+n+' no campo · melhor anúncio local '+(local?.n||0)+'/6 · '+fora.serv+' '+fora.n+'/6');
            if(trocar&&!confirmou){
                revisao.proxima=agora+15000;
                return false;
            }
            if(solo&&local&&!trocar){
                if(!valido()||!visivel(local.botao)||local.botao.disabled||!pode('pedido:'+local.lider,90000))return false;
                clicar(local.botao);rel.grupos++;salvarRel();log('Grupo · pedido para '+local.lider+' · '+local.n+'/6 em '+m[1]);return true;
            }
        }finally{fecharAchar();}
        if(!valido()||!podeBuscar())return false;
        if(solo&&melhor?.outroServ)return trocarServidor(melhor,valido);
        if(solo){
            if(ptFixaAtiva()){
                if(!valido())return false;
                return iniciarGrupoFixo(m,nv,agora);
            }
            if(!opcaoUp('criarGrupo')||!pode('convites-perto',180000)||!document.querySelector('.rgp-a-criar'))return false;
            const x=perto().map(u=>({nick:u.nick,level:jogoUp().ARC_PLAZA.unit?.(u.nick)?.p?.level||u.level})).filter(u=>u.nick&&u.nick!==G().you()&&u.level>=m[2]&&u.level<=m[3]&&Math.abs(nv-u.level)<=20)
                .sort((a,b)=>Math.abs(nv-a.level)-Math.abs(nv-b.level)).find(u=>pode('convidado:'+u.nick,1200000));
            if(x&&valido()){
                const ok=await convidarFisico(x.nick);
                if(ok)log('Grupo · convidei '+x.nick+' no campo');
                return ok;
            }
            return false;
        }
        const vazio=revisao.sem&&agora-revisao.sem>=120000;
        const margem=ritmo?.forte?1.8:ritmo?.queda?1.25:1.4;
        const totalAtual=Math.max(1,membros().length),tamanhoMelhor=melhor?(melhor.n+1):0;
        const vantagem=melhor&&(melhor.prioritario||tamanhoMelhor>totalAtual||
            (tamanhoMelhor===totalAtual&&melhor.nota>=rendimento(n)*margem));
        const repetido=vantagem&&(melhor.outroServ||revisao.candidato===melhor.lider);
        revisao.candidato=vantagem?melhor.lider:null;
        // Sem candidato melhor, só procura outra party de novo em 20 min; com candidato novo, confirma na leitura seguinte.
        if(!vantagem||repetido)revisao.proxima=agora+20*60*1000;
        else revisao.proxima=agora+45000;
        if((souLider()&&!vazio&&!melhor?.prioritario)||!valido()||(!vazio&&!repetido)||agora-(revisao.saida||0)<300000)return false;
        const atual=lerMembros(m);
        if(!melhor?.prioritario&&(atual.some(x=>x.online&&x.local===seguinteDe(m))||atual.filter(x=>x.aqui).length!==n-1))return false;
        if(!melhor&&(!vazio||atual.some(x=>x.online&&!x.local)||agora-revisao.sem<300000))return false;
        if(melhor?.outroServ)return trocarServidor(melhor,()=>valido()&&podeBuscar()&&(melhor.prioritario||lerMembros(m).filter(x=>x.aqui).length===n-1));
        if(!Array.from(document.querySelectorAll('.rgp-bt-sair,#hudGrupoLeave')).some(visivel)||!valido()||!podeBuscar()||protegerGrupoFixo())return false;
        revisao.saida=agora;
        try{
            const fisico=await sairDoGrupoFisico();
            if(fisico===null||!fisico||!semGrupo())throw new Error('o jogo recusou a saída');
        }catch(e){revisao.saida=0;log('Grupo · saída não confirmada · '+e.message);return false;}
        log('Grupo · saída confirmada · '+(melhor?.prioritario?'vou procurar a PT fixa':melhor?'alternativa em '+m[1]:'5 min sem parceiros no campo'));
        return true;
    }
    // Compara o XP já creditado. Não reaplica bônus nem penalidade à amostra.
    let faixa=null;
    function compararFaixas(m,alvo,nv,ms,pen){
        const velho=anteriorDe(alvo),agora=Date.now();
        if(!velho||semGrupo()||![alvo,velho].includes(m)||nv<alvo[2]||nv>alvo[3]||acesso(alvo)?.ok!==true)return null;
        const k=[chaveUp(),servidorAtual(),G()?.party?.()?.leader,alvo[0]].join('/');
        const antigos=ms.filter(x=>x.online&&x.local===velho),novos=ms.filter(x=>x.online&&x.local===alvo);
        const predomina=antigos.length>=2&&antigos.length>novos.length;
        if(!faixa||faixa.k!==k)faixa={k,volta:0};
        const f=faixa;
        if(f.nv!==nv){
            f.nv=nv;f.antiga=null;f.mapa=null;f.nova=null;
        }
        const assumir=m===velho;
        if(!predomina){
            f.mapa=null;f.antiga=null;f.nova=null;
            return null;
        }
        const e=acesso(velho),taxa=assumir?pen:jogoUp().arcCampoPen?.(velho[0]);
        if(e?.ok!==true||!Number.isFinite(taxa)||taxa<0||taxa>=100)return null;
        if(!assumir&&agora-f.volta<300000){f.mapa=null;return null;}
        if(f.mapa!==m){
            f.mapa=m;f.desde=agora;f.checado=0;
        }
        // A contagem é só um filtro para iniciar uma medição sem histórico.
        const estimativa=rendimento(1+antigos.length,taxa)/rendimento(1+novos.length);
        if(!f.antiga&&estimativa<1.10&&!f.nova)return null;
        if(agora-f.desde<45000)return 'medir';
        if(!assumir&&agora-f.desde>90000)return null;
        const recente=amostra.xp.filter(([em])=>em>f.desde&&agora-em<45000);
        const xp=Math.round(recente.reduce((a,x)=>a+x[1],0)*4/3);
        if(assumir){
            if(!f.nova){
                if(recente.length>=4)f.antiga={xp,em:agora};
                log('Grupo · '+m[1]+' · '+xp+' XP/min com punição · medindo '+alvo[1]);
                return 'avancar';
            }
            if(agora-f.checado<15000)return 'manter';
            f.checado=agora;
            const ficar=recente.length>=4&&xp>f.nova.xp*1.15&&agora-f.nova.em<300000;
            log('Grupo · '+xp+' XP/min em '+m[1]+' contra '+f.nova.xp+' em '+alvo[1]+(ficar?' · mantendo grupo':' · avançando'));
            if(!ficar){f.volta=agora;f.nova=null;f.antiga=null;}
            return ficar?'manter':'avancar';
        }
        if(f.antiga&&agora-f.antiga.em>150000)f.antiga=null;
        if(f.antiga&&f.antiga.xp<=xp*1.15){
            log('Grupo · '+alvo[1]+' '+xp+' XP/min · anterior '+f.antiga.xp+' · fico aqui');
            f.volta=agora;return null;
        }
        if(!f.antiga&&estimativa<1.25)return null;
        f.nova={xp,em:agora};f.volta=agora;
        log('Grupo · '+xp+' XP/min no destino · '+(f.antiga?f.antiga.xp+' XP/min no anterior':'testando o anterior por 45 s')+' · '+antigos.length+' colegas em '+velho[1]);
        return 'voltar';
    }
    // A ficha da PT pode trazer o nome pronto. ARC_SERVIDORES.nome recebe o ID numérico.
    function servidorMembro(valor){
        const s=String(valor??'').trim();
        return /^\d+$/.test(s)?(jogoUp().ARC_SERVIDORES?.nome?.(+s)||''):s;
    }
    function liderCampo(){
        const p=G()?.party?.(),l=membros().find(x=>x.leader||x.nick===p?.leader);
        return !semGrupo()&&l&&l.nick!==G()?.you?.()?l:null;
    }
    function mapaLider(l){
        if(!l?.online||l.inHunt)return null;
        const r=baseSala(l.room);
        return r?MAPAS.find(m=>m[0]===r):perto().some(u=>u.nick===l.nick)?campoUp():null;
    }
    function alvoLider(l){
        const eu=membros().find(x=>x.nick===G()?.you?.());
        if(!eu||!eu.serv||!l?.serv||servidorMembro(eu.serv)!==servidorMembro(l.serv))return null;
        return mapaLider(l);
    }
    const segueGrupo=()=>!!memoriaUp()?.v.follow;
    // O vínculo é preservado. Nunca substituir uma transferência ou uma reconexão em curso.
    function farmDuranteFollow(f,nv){
        if(!f||!nv||(!f.convocacao&&escolhaCampo().modo==='fixo'))return false;
        if(f.transferencia&&Date.now()-f.transferencia.em<300000)return false;
        const l=liderCampo(),grupo=G()?.party?.()?.id;
        if(!l||l.nick!==f.nick||(f.grupo!=null&&grupo!==f.grupo))return false;
        const eu=membros().find(x=>x.nick===G()?.you?.());
        const origem=servidorMembro(eu?.serv)||servidorAtual(),serv=servidorMembro(l.serv);
        if(!origem||!serv)return !mapaLider(l);
        if(serv!==origem){
            // @vem pode precisar mudar de servidor antes de conhecer a sala.
            return !!(l.online&&(l.inHunt||(l.room&&!mapaLider(l))));
        }
        const dest=alvoLider(l);
        return !dest||dest[2]>nv||acesso(dest)?.ok!==true;
    }
    let ultimoFarmFollow='';
    function follow(acao){
        const memo=memoriaUp();if(!memo)return 'Aguardando identificação do personagem.';
        const {v}=memo,l=liderCampo();
        if(acao==='followOff'){
            delete v.follow;memo.salvar();faixa=null;revisao.id=null;
            log('Follow desligado · decisão automática restaurada');
            return 'Follow desligado. O modo Upar volta a escolher o campo automaticamente.';
        }
        if(acao==='follow'||acao==='vem'){
            if(!l)return 'Entre em uma party como membro. Não há outro líder para seguir.';
            v.follow={nick:l.nick,grupo:G()?.party?.()?.id||null};
            if(acao==='vem')v.follow.convocacao=true;
            memo.salvar();faixa=null;revisao.id=null;
            log('Follow · seguindo o campo de '+l.nick);
        }
        if(!v.follow)return 'Follow desligado. O botão Seguir ativa o acompanhamento do líder.';
        const alvo=alvoLider(l)||mapaLider(l),eu=membros().find(x=>x.nick===G()?.you?.());
        const outroServ=!!(l&&eu&&l.serv&&eu.serv&&servidorMembro(l.serv)!==servidorMembro(eu.serv));
        const temporario=emUp()&&farmDuranteFollow(v.follow,nivel())&&mapaAlvoPtFixa(nivel(),true);
        const estado=!emUp()?'Aguardando o modo Upar ligado.':temporario?'Farm por nível · '+temporario[1]+' · mantendo a party até o líder voltar a um campo acessível.':outroServ?'Líder em '+servidorMembro(l.serv)+' · preparando troca de servidor.':!l||!alvo?'Aguardando o líder em um campo do mesmo servidor.':
            alvo===campoUp()?'Farmando no mesmo campo.':acesso(alvo)?.ok!==true?'Campo bloqueado ou indisponível.':'Aguardando transferência para '+alvo[1]+'.';
        return 'Follow ligado · '+v.follow.nick+' · '+(alvo?.[1]||'campo indisponível')+'\n'+estado;
    }
    function aceitarConviteDoLider(f){
        const sim=document.getElementById('ptyInvAccept');
        if(!semGrupo()||!visivel(sim)||sim.disabled||servidorAtual()!==f.transferencia.serv)return false;
        const convite=G()?.state?.()?.invite||{},cartao=document.getElementById('partyInviteCard');
        const nomeCartao=txt(cartao).match(/^([^·]+?)\s*·\s*líder\s+Nv\s*\d+\b/i)?.[1].trim();
        const nomes=[convite.from,convite.leader,nomeCartao].filter(n=>n!=null&&n!=='');
        if(!nomes.length||nomes.some(n=>n!==f.nick))return false;
        clicar(sim);log('Follow · convite aceito de '+f.nick+' após a troca de servidor');return true;
    }
    async function teleporteDoLider(l,dest,atual){
        const botao=document.querySelector('.rgp-bt-seguir');
        if(!visivel(botao))return false;
        if(!botao.classList.contains('on')){clicar(botao);await espera(1200);}
        if(!atual())return true;
        const box=document.getElementById('cfmBox');
        if(visivel(box)){
            const sim=document.getElementById('cfmYes')||Array.from(box.querySelectorAll('button')).find(b=>/^(Ir|Sim|Confirmar|Teleportar)$/.test(txt(b)));
            if(!visivel(sim)||!/Teleportar|seguir|líder/i.test(txt(box)))return false;
            clicar(sim);
        }
        pausaAuto=true;setTimeout(()=>{pausaAuto=false;},12000);
        await espera(5000);
        if(botao.classList.contains('on'))clicar(botao);
        log('Follow · usei Seguir líder para ir a '+dest[1]);return true;
    }
    async function acompanharLider(m,nv){
        const memo=memoriaUp(),f=memo?.v.follow;
        if(!f)return false;
        const l=liderCampo(), grupo=G()?.party?.()?.id, tr=f.transferencia;
        const transferindo=tr&&tr.nick===f.nick&&Date.now()-tr.em<300000;
        const eu=membros().find(x=>x.nick===G()?.you?.());
        // A party pode ser recriada com outro ID. Só vincular após confirmar o destino e o líder.
        if(transferindo&&servidorAtual()===tr.serv){
            if(!l||l.nick!==f.nick){
                if(!aceitarConviteDoLider(f)&&pode('follow-reencontro',30000))log('Follow · em '+tr.serv+' · aguardando convite de '+f.nick);
                return true;
            }
            if(!eu?.serv||servidorMembro(eu.serv)!==tr.serv||servidorMembro(l.serv)!==tr.serv)return true;
            if(f.grupo!=null&&grupo==null)return true;
            f.grupo=grupo??null;
            delete f.transferencia;delete f.ausente;memo.salvar();
        }
        if(!l||l.nick!==f.nick||f.grupo!=null&&grupo!==f.grupo){
            if(f.transferencia&&transferindo)return true;
            if(f.transferencia){delete f.transferencia;memo.salvar();}
            if(!f.ausente){f.ausente=Date.now();memo.salvar();}
            if(Date.now()-f.ausente>60000){follow('followOff');return false;}
            return true;
        }
        if(f.ausente){delete f.ausente;memo.salvar();}
        const serv=servidorMembro(l.serv),origem=servidorMembro(eu?.serv)||servidorAtual();
        if(!serv||!origem||!l.online){
            if(pode('follow-dados',30000))log('Follow · aguardando líder online e identificação dos servidores');
            return true;
        }
        if(serv!==origem){
            if(ptFixaAtiva())return true; // Grupo Fixo nunca troca de servidor, nem em @vem
            // A sala pode estar ausente fora do servidor. Só resolvê-la após a convocação.
            if(!f.convocacao&&!mapaLider(l))return true;
            if(!pode('follow-servidor:'+serv,30000))return true;
            const valido=()=>{
                const atual=liderCampo(),ordem=memoriaUp()?.v.follow;
                return emUp()&&ordem?.nick===f.nick&&ordem.convocacao===f.convocacao&&
                    grupo===G()?.party?.()?.id&&atual?.nick===f.nick&&atual.online&&
                    servidorMembro(atual.serv)===serv&&!jogoUp().ARC_PK?.emLuta?.()&&!naArenaChefe()&&!naLutaPainel();
            };
            log('Follow · '+origem+' → '+serv+' · líder '+l.nick);
            try{
                const iniciou=await trocarServidor({serv,lider:l.nick,convocacao:f.convocacao,antesDeConfirmar(){
                    const ativo=memoriaUp();
                    ativo.v.follow.transferencia={serv,nick:l.nick,em:Date.now()};ativo.salvar();
                }},valido);
                if(!iniciou)log('Follow · troca para '+serv+' não iniciada · vou verificar novamente');
            }catch(e){log('Follow · '+e.message);}
            return true;
        }
        if(f.transferencia){delete f.transferencia;memo.salvar();}
        const dest=alvoLider(l);
        if(!dest||dest[2]>nv||acesso(dest)?.ok!==true){
            if(pode('follow-espera',60000))log('Follow · aguardando campo acessível de '+l.nick+' no mesmo servidor');
            return true;
        }
        if(!f.convocacao&&protegerGrupoFixo()&&dest!==mapaAlvoPtFixa(nv))return true;
        if(!f.convocacao&&m!==dest&&!podeMudarMapaPtFixa(dest))return true;
        if(m===dest||pausaAuto||!pode('follow:'+dest[0],25000)||visivel(document.getElementById('cfmBox')))return true;
        const atual=()=>emUp()&&memoriaUp()?.v.follow?.nick===l.nick&&alvoLider(liderCampo())===dest&&!jogoUp().ARC_PK?.emLuta?.()&&!naArenaChefe()&&!naLutaPainel();
        if(!atual())return true;
        log('Follow · indo para '+dest[1]+' com '+l.nick);
        try{
            if(await teleporteDoLider(l,dest,atual))ultimoXpEm=Date.now();
            else{await irParaMapa(dest,atual);ultimoXpEm=Date.now();}
        }
        catch(e){fecharMundo();log('Follow · '+e.message);}
        return true;
    }
    let ofertaChefe=null;
    function limparOfertaForaDaFaixa(m,alvo,nv,temporario=false){
        const caixa=document.getElementById('cfmBox');
        if(!m||m===alvo||nv<=m[3]||!visivel(caixa)||(!temporario&&segueGrupo())){ofertaChefe=null;return false;}
        const nao=caixa.querySelector('#cfmNo'),sim=caixa.querySelector('#cfmYes'),t=txt(caixa);
        if(!/^Enfrentar o chefe do mapa .+\?/.test(t)||!t.includes('Tentativas hoje:')||txt(nao)!=='Cancelar'||txt(sim)!=='Enfrentar')return false;
        if(ofertaChefe?.caixa!==caixa||ofertaChefe.t!==t){ofertaChefe={caixa,t,inicio:Date.now()};return true;}
        if(Date.now()-ofertaChefe.inicio<8000)return true;
        if(!emUp()||!visivel(nao)||nivel()!==nv||campoUp()!==m)return true;
        const proximo=seguinteDe(m);
        if(exigeChefe(acesso(proximo))&&chefeFeito(m)!==true){
            log('Chefe pendente para liberar '+proximo[1]+' · retomando pela tela de mapas');
            ultimo['chefe-faixa:'+m[0]]=0;
        }else log('Fechei oferta de chefe fora da faixa · destino '+alvo[1]);
        clicar(nao);ofertaChefe=null;
        return true;
    }
    // 3.43.73: mapa de farm acessível mais alto até alvo (para quando o chefe de progressão trava a entrada).
    async function mapaFallbackFarm(nv,alvo){
        if(!naCidade()) return false;
        const inicio=Math.max(0,MAPAS.indexOf(alvo));
        let fb=null;
        for(const cond of [m=>{const e=acesso(m);return e?.ok===true&&!exigeChefe(e);}, m=>acesso(m)?.ok!==false]){
            for(let i=inicio;i>=0;i--) if(cond(MAPAS[i])){ fb=MAPAS[i]; break; }
            if(fb) break;
        }
        if(!fb) return false;
        // 3.44.0: teleporte so pelo fluxo fisico da janela do mapa (cliques via AHK).
        // ARC_PORTAL.irMapa() direto saiu; a janela do mapa ja fecha o Menu/HUD sozinha (3.43.79+).
        log('Fallback · indo para '+fb[1]);
        try{ const rf=await irParaMapa(fb); if(rf!=='ok') fecharMundo(); return rf==='ok'; }
        catch(e){ fecharMundo(); log('Teleporte · '+e.message); return false; }
    }
    async function rotinaCampo(nv){
        if(!nv||!emUp()||naArenaChefe()||naLutaPainel()||G()?.hunt?.())return false;
        const m=campoUp(),memo=memoriaUp(),ordem=memo?.v.follow;
        const temporario=farmDuranteFollow(ordem,nv);
        const alvo=mapaAlvoPtFixa(nv,temporario),fixo=!temporario&&escolhaCampo().modo==='fixo';
        const valido=()=>{
            const atual=memoriaUp()?.v.follow;
            return emUp()&&nivel()===nv&&atual?.nick===ordem?.nick&&atual?.grupo===ordem?.grupo&&
                atual?.convocacao===ordem?.convocacao&&farmDuranteFollow(atual,nv)&&
                !naArenaChefe()&&!naLutaPainel()&&!G()?.hunt?.()&&!jogoUp().ARC_PK?.emLuta?.()&&!visivel(document.getElementById('vtMorte'));
        };
        if(temporario){
            if(ordem.ausente){delete ordem.ausente;memo.salvar();}
            const chave=ordem.nick+'|'+alvo?.[0];
            if(ultimoFarmFollow!==chave)log('Follow · '+ordem.nick+' sem campo acessível · mantendo a PT · farm por nível em '+(alvo?.[1]||'mapa pendente'));
            ultimoFarmFollow=chave;
        }else if(ultimoFarmFollow){
            ultimoFarmFollow='';
            if(ordem&&alvoLider(liderCampo()))log('Follow · retomando acompanhamento de '+ordem.nick);
        }
        if(!temporario&&ordem?.convocacao){
            if(jogoUp().ARC_PK?.emLuta?.()||visivel(document.getElementById('vtMorte')))return true;
            if(await acompanharLider(m,nv))return false;
        }
        if(fixo&&(!alvo||(acesso(alvo)?.ok===false&&!exigeChefe(acesso(alvo))))){
            RT?.pausar('Mapa fixo indisponível, inválido ou acima do nível; confira Modo → Mapa de caça');return true;
        }
        try{if(await combateCampo(m,nv))return true;}
        catch(e){if(pode('pk-erro',60000))log('Combate · '+e.message);}
        if(!emUp()||jogoUp().ARC_PK?.emLuta?.()||visivel(document.getElementById('vtMorte')))return true;
        if(!alvo||!MAPAS.length){
            if(MAPAS.length&&naCidade()) await mapaFallbackFarm(nv,MAPAS[0]);
            return false;
        }
        if(!temporario&&!fixo&&segueGrupo()&&await acompanharLider(m,nv))return false;
        if(temporario&&!valido())return true;
        if(limparOfertaForaDaFaixa(m,alvo,nv,temporario))return true;
        let ajudar=false;
        if(!temporario&&m&&podeGrupo(m)){
            try{
                if(ptFixaAtiva()){
                    if(await corrigirLiderFixo())return true;
                    if(await limparTerceirosOffline())return true;
                    if(await aceitarPedidosFixos(m))return true;
                    if(await convidarMesmoMapaFixo(m,nv))return true;
                }
                if(convocarPtFixa(m,nv))return true;
                if(await anunciarPtFixa(nv,m))return true;
                const ms=lerMembros(m),pen=punicao(m,nv);
                const decisao=fixo||protegerGrupoFixo()?null:compararFaixas(m,alvo,nv,ms,pen);
                if(decisao==='voltar'&&!pausaAuto&&podeGrupo(m)&&nivel()===nv){
                    if(!podeMudarMapaPtFixa(anteriorDe(alvo)))return false;
                    try{await irParaMapa(anteriorDe(alvo));ultimoXpEm=Date.now();}
                    catch(e){fecharMundo();log('Grupo · retorno indisponível · '+e.message);}
                    return true;
                }
                if(decisao==='medir'||decisao==='manter')return false;
                if(m===alvo&&(fixo||nv<=m[3])&&!( !fixo&&nv===m[3]&&chefeFeito(m)===false&&!ultimo['chefe-faixa:'+m[0]])){
                    if(await revisarGrupo(m,nv,ms))return true;
                }else if(!fixo&&nv>m[3]){
                    const juntos=1+ms.filter(x=>x.aqui&&x.ativo).length;
                    ajudar=decisao!=='avancar'&&ajudaCurta(m,nv,ms)&&pen!==null&&rendimento(juntos,pen)>=1;
                    if(pode('pen:'+m[0]+':'+nv+':'+pen,60000)){
                        const n=1+ms.filter(x=>x.aqui).length;
                        log('Grupo · '+m[1]+' · '+(pen===null?'punição desconhecida':'−'+pen+'% · '+rendimento(n,pen).toFixed(2)+'× solo se todos produzirem igual')+(ajudar?' · ajuda breve':' · avançando'));
                    }
                }
            }catch(e){if(pode('erro-grupo',60000))log('Grupo · '+e.message);}
        }
        // 3.43.72: na Praça (fora de mapa de farm) m/campoUp() são undefined; sem o (m && ...) a condição
        // dava undefined === undefined e retornava true, impedindo o teleporte de volta ao mapa de caça.
        if(!emUp()||nivel()!==nv||(m && campoUp()!==m)||visivel(document.getElementById('cfmBox')))return true;
        if(ajudar||pausaAuto)return false;
        if(m===alvo){
            // 3.43.149: com a PT fixa o alvo pode continuar no mapa atual mesmo com o nível acima
            // da faixa; o chefe de progressão nunca era tentado (nv===m[3] e bossGate ausente).
            if(!fixo&&nv>=m[3]&&seguinteDe(m)&&chefeFeito(m)===false&&pode('chefe-faixa:'+m[0],90000)){
                let c;try{c=JSON.parse(localStorage.getItem('arc_drop_cfg')||'{}');}catch{}
                if(c?.bossGate!==false){
                    try{await enfrentarChefe(m);}catch(e){fecharMundo();log('Chefe · '+e.message);}
                    return true;
                }
            }
            return false;
        }
        if(!temporario&&!podeMudarMapaPtFixa(alvo))return false;
        const e=acesso(alvo),ant=anteriorDe(alvo);
        if(exigeChefe(e)&&m&&nv>m[3]&&m!==ant&&exigeChefe(acesso(seguinteDe(m)))&&chefeFeito(m)!==true){
            if(pode('chefe-faixa:'+m[0],60000)){
                try{await enfrentarChefe(m);}catch(err){fecharMundo();log('Chefe · '+err.message);}
                return true;
            }
            return false;
        }
        if(e?.ok===false&&!exigeChefe(e)){
            // 3.43.76: alvo bloqueado por outro motivo que não chefe: não fica parado na Praça.
            if(naCidade()) await mapaFallbackFarm(nv,alvo);
            return false;
        }
        if(!pode('teleporte:'+alvo[0],20000))return false;
        try{
            const r=exigeChefe(e)?'chefe':await irParaMapa(alvo,temporario?valido:undefined);
            if(r==='cancelado'||(temporario&&!valido()))return true;
            if(r==='chefe'&&ant&&nv>=ant[3]&&emUp()&&chefeFeito(ant)!==true&&pode('chefe-faixa:'+ant[0],60000)){
                try{ await enfrentarChefe(ant); }
                catch(err){
                    log('Chefe · '+err.message); fecharMundo();
                    // 3.43.73: se o chefe de progressão não liberou, vai farmar no mapa acessível mais alto
                    // em vez de ficar parado na Praça tentando de novo a cada minuto.
                    await mapaFallbackFarm(nv,alvo);
                }
            } else if(r==='chefe'&&naCidade()){
                // mapa seguinte trancado mas o chefe já consta feito (ou tentativa agendada): não fica na Praça.
                await mapaFallbackFarm(nv,alvo);
            }
            ultimoXpEm=Date.now();
        }catch(err){log('Teleporte · '+err.message);fecharMundo();}
        return true;
    }
    async function trocarServidor(g,valido){
        const api=jogoUp().ARC_SERVIDORES;
        if(!api||!valido()||visivel(document.querySelector('.srv-win')))return false;
        const ok=()=>valido()&&(g.convocacao||opcaoUp('trocarServidor'))&&!visivel(document.getElementById('cfmBox'));
        if(!ok())return false;
        // 3.44.0: abre a lista de servidores por clique fisico (Menu -> Servidor); API so se o botao faltar.
        const srvBtn=()=>Array.from(document.querySelectorAll('.rtp-servidor')).find(visivel);
        if(!srvBtn()){
            const menu=Array.from(document.querySelectorAll('button.rtp-menu')).find(visivel);
            if(menu){clicar(menu);await espera(450);}
        }
        const sb=srvBtn();
        if(!sb||!visivel(sb)){ log('Grupo · não achei o botão Servidor no Menu'); return false; }
        clicar(sb);
        try{
            for(let i=0;i<20&&!document.querySelector('.srv-it[data-srv]');i++)await espera(150);
            const itens=[...document.querySelectorAll('.srv-it[data-srv]')].filter(b=>api.nome(+b.dataset.srv)===g.serv);
            const item=itens[0];
            if(itens.length!==1||!visivel(item)||item.disabled||item.classList.contains('atual')||!ok()){
                log('Grupo · servidor indisponível, mantive a situação atual');return false;
            }
            const k=+item.dataset.srv;
            clicar(item);await espera(180);
            const selecionado=()=>item.isConnected&&item.classList.contains('sel')&&api.nome(k)===g.serv;
            const entrar=document.querySelector('.srv-win .srv-entrar');
            if(!ok()||!selecionado()||!visivel(entrar)||entrar.disabled)return false;
            clicar(entrar);await espera(200);
            const sim=document.querySelector('#srvConf .srv-sim');
            if(!ok()||!selecionado()||!visivel(sim)||txt(sim)!=='Trocar'||txt(document.querySelector('#srvConf .srv-h'))!=='Trocar de servidor')return false;
            g.antesDeConfirmar?.();
            localStorage.setItem('arcUpTrocaSrv',String(Date.now()));
            log('Grupo · trocando para '+g.serv+' · vou conferir novamente as vagas de '+g.lider);
            clicar(sim);pausaAuto=true;
            try{
                for(let i=0;i<24;i++){
                    await espera(400);
                    if(!emUp())return true;
                    if(+api.atual()===k&&(g.antesDeConfirmar||semGrupo())){
                        revisao.id=null;log('Grupo · '+g.serv+' confirmado');return true;
                    }
                }
                log('Grupo · troca ainda não confirmada, sem novo pedido nesta rodada');
            }finally{pausaAuto=false;}
            return true;
        }finally{if(emUp())fecharServidores();}
    }
    // v0.14: fecha a confirmação "Trocar de servidor" e a lista "Escolha o servidor" se ficaram abertas
    function fecharServidores() {
        const nao = document.querySelector('#srvConf .srv-nao');
        if (visivel(nao)) clicar(nao);
        const x = document.querySelector('.srv-win .srv-x');
        if (visivel(x)) clicar(x);
    }
    // ===================== LAÇO PRINCIPAL =====================
    let ocupado = false;            // true enquanto faz algo demorado (teleporte, loja, pontos)
    let pausaAuto = false;          // true enquanto o bot anda/teleporta (aí o Automático fica desligado de propósito)
    let ultimoXp = '', ultimoXpEm = Date.now(), ultimoNivel = 0;
    async function tarefasPocoes() {
        // 3.43.17: durante a luta com chefe (progressão ou chefe de mapa) só espera; o Automático e a cura seguem.
        if (naArenaChefe() || naLutaPainel()) { ultimoXpEm = Date.now(); return; }
        // Farm automático por falta de ouro: mapa e meta próprios, independente da função Farmar poções.
        let forcado = RT.farmPocoesForcado?.();
        // 3.43.17: se o mapa do nível está preso a um chefe de progressão, derrota o primeiro chefe pendente da cadeia.
        if (forcado) {
            const nv = nivel(), alvoNivel = nv > 0 ? mapaAlvo(nv) : null, indice = alvoNivel ? MAPAS.indexOf(alvoNivel) : -1;
            for (let i = 1; i <= indice; i++) {
                const m = MAPAS[i], e = acesso(m);
                if (!e || e.ok !== false || !exigeChefe(e)) continue;
                const ant = MAPAS[i - 1];
                if (chefeFeito(ant) === true) continue;
                if (pode('chefe-farm:' + ant[0], 60000)) {
                    try { await enfrentarChefe(ant); } catch (err) { fecharMundo(); log('Chefe · ' + err.message); }
                }
                return;
            }
        }
        // 3.43.14: quando o nível passa da faixa do mapa forçado, o farm sobe para o mapa do nível atual.
        // 3.43.16: só escolhe um mapa já liberado; mapa preso a chefe de progressão fica para o Upar normal.
        if (forcado) {
            const nv = nivel(), melhor = nv > 0 ? mapaFarmDoNivel(nv) : null;
            if (melhor && melhor[0] !== forcado.mapa && RT.atualizarFarmPocoesMapa?.(melhor[0], melhor[1])) forcado = RT.farmPocoesForcado?.();
        }
        if (!forcado && !RT.core.cfg.farmarPocoes) { RT.concluirFarmPocoes('Farm de poções desligado; retomando a atividade anterior.'); return; }
        const meta = forcado?.alvo || POCAO_ALVO;
        const quantidades = POCOES.map(([, , sel]) => qtdBarra(sel));
        if (quantidades.every(q => q >= meta)) {
            status(`${meta} poções de cada tipo; retomando a atividade`);
            RT.concluirFarmPocoes(`Farm de poções concluído: ${meta} de vida, mana e resistência. Retomando a atividade anterior.`);
            return;
        }
        const alvo = MAPAS.find(m => m[0] === (forcado?.mapa || RT.core.cfg.farmPocoesMapa));
        if (!alvo || nivel() < alvo[2]) {
            RT.concluirFarmPocoes();
            RT.pausar('Escolha um mapa de farm de poções liberado para o seu nível.');
            return;
        }
        const atual = quantidades.map(q => isNaN(q) ? '?' : q).join(' / ');
        status(`farmando poções em ${alvo[1]} · ${atual}/${meta}`);
        if (!mapaAtual().includes(alvo[1])) {
            if (pode('teleporte-pocoes', 10000)) await irParaMapa(alvo);
            return;
        }
        const salvo = RT.core.cfg.farmPocoesSpot;
        if (salvo?.mapa === alvo[0] && Number.isFinite(salvo.x) && Number.isFinite(salvo.y)) {
            const pos = posicao();
            if (!pos || Math.hypot(pos[0] - salvo.x, pos[1] - salvo.y) > 3) {
                if (pode('spot-pocoes-salvo', 10000)) await irAteCoordenada(salvo.x, salvo.y);
                return;
            }
            ultimoXpEm = Date.now();
            status(`farmando poções no spot salvo ${salvo.x},${salvo.y} · ${atual}/${meta}`);
            return;
        }
        if (pode('spot-pocoes', 5000)) await cuidarDoSpot();
    }
    async function tarefasMapa() {
        if (cuidarBauChefeMapa()) return;
        if (naArenaChefe()) return;
        if (RT.limiteMapaAtingido()) { RT.pausar('Limite diário de chefes de mapa atingido; reinicia à meia-noite de Brasília.'); return; }
        const alvo = RT.selecionarMapa(MAPAS, nivel());
        if (!alvo) { status('aguardando nível ou mapa liberado para o chefe escolhido'); return; }
        status('chefe de ' + alvo[1]);
        if (pode('chefe-mapa', 15000)) await enfrentarChefe(alvo);
    }
    async function tarefasIntegradas() {
        // 3.43.35: no nível máximo do Tier o jogo para de dar XP; evolui sozinho (Menu → Evolução).
        // Fica aqui (com ocupado=true) para o laço do Upar não fechar o menu no meio do caminho.
        if (!naLutaPainel() && RT.core?.evoluirTierSeNecessario && await RT.core.evoluirTierSeNecessario()) return;
        if (RT?.atividadeAtual() === 'pocoes') {
            if (RT.modoBase?.() === 'upar' && globalThis.ARCCompletoFarm?.podeDistribuir(RT) && !naArenaChefe() && pode('hab', 30000) && await distribuirHabilidades()) return;
            // 3.43.15: Upar e Chefes + Upar também entregam missões e conquistas durante o farm de poções.
            const base = RT.modoBase?.();
            if (!naArenaChefe() && (base === 'upar' || base === 'chefesXP')) {
                if (pode('missoes', 120000)) { try { if (await entregarMissoes()) return; } catch (e) { log('missões: ' + e.message); } }
                if (pode('conquistas', 1800000)) { try { if (await resgatarConquistas()) return; } catch (e) { log('conquistas: ' + e.message); } }
            }
            return tarefasPocoes();
        }
        if (naLutaPainel()) {
            ultimoXpEm = Date.now();
            if (RT?.atividadeAtual() === 'mapa' && cuidarBauChefeMapa()) return;
            await cuidarDoChefePainel();
            return;
        }
        if (RT?.atividadeAtual() === 'mapa') return tarefasMapa();
        if (!emUp()) return;
        // coisas demoradas, uma de cada vez
        const nv = nivel();
        // 3.43.78: na cidade em Upar, garante a saída para o mapa acessível mesmo se a rotina retornar cedo.
        if(naCidade()&&RT?.atividadeAtual()==='upar'&&nv&&pode('sair-praca',15000)){
            await mapaFallbackFarm(nv,mapaAlvoPtFixa(nv)||mapaAlvo(nv));
            if(!naCidade()) return;
        }
        if (nv && nv !== ultimoNivel) {
            if (ultimoNivel && nv > ultimoNivel) { log('subiu para o Nv ' + nv); if (nv % 10 === 0) avisar('ARC ' + perfil().nome + ': Nv ' + nv, 'Subiu para o nível ' + nv + ' em ' + mapaAtual()); }
            if (ultimoNivel && nv > ultimoNivel) { rel.niveis.push({ nv, hora: Date.now() }); if (rel.niveis.length > 400) rel.niveis.shift(); salvarRel(); }
            ultimoNivel = nv;
        }
        if(await rotinaCampo(nv)){
            // 3.43.77: rede de segurança: se a rotina retornou mas continuamos na Praça, força a saída
            // para o mapa acessível mais alto em vez de ficar parado na cidade.
            if(naCidade()&&emUp()&&!pausaAuto&&pode('sair-praca',20000)){
                await mapaFallbackFarm(nv,mapaAlvoPtFixa(nv)||mapaAlvo(nv));
            }
            return;
        }
        const m = mapaAtual();
        if (m && !/^Arena|Praça/.test(m) && rel.mapas[rel.mapas.length - 1] !== m) { rel.mapas.push(m); if (rel.mapas.length > 400) rel.mapas.shift(); salvarRel(); }
        if (globalThis.ARCCompletoFarm?.podeDistribuir(RT) && !naArenaChefe() && pode('hab', 30000) && await distribuirHabilidades()) return;
        if (!RT && pode('equip', 300000)) { await equiparMelhores(); }
        if (cfg.ovos && !naArenaChefe() && pode('ovos', 300000)) { await cuidarDosOvos(); }
        if (!RT && !naArenaChefe() && pode('barra', 300000)) { try { if (await arrumarBarra()) return; } catch (e) { log('barra: ' + e.message); } }
        if (!naArenaChefe() && pode('missoes', 120000)) { try { if (await entregarMissoes()) return; } catch (e) { log('missões: ' + e.message); } }
        // 3.43.15: conquistas só no Upar e no Chefes + Upar.
        if (!naArenaChefe() && (RT?.modoBase?.() === 'upar' || RT?.modoBase?.() === 'chefesXP') && pode('conquistas', 1800000)) { try { if (await resgatarConquistas()) return; } catch (e) { log('conquistas: ' + e.message); } }
        if (pode('cacada', 60000)) { try { if (await cuidarDaCacada()) return; } catch (e) { if (pode('log-cac-erro', 600000)) log('Caçada: ' + e.message); } }
        if (naArenaChefe()) return;                          // lutando com chefe: não sai
        if (cfg.comprarPocoes && pode('pocoes', 12000)) { if (await reporPocoes()) return; }
        if (pode('spot', 5000)) { try { await cuidarDoSpot(); } catch (e) { log('spot: ' + e.message); } }
    }
    async function tarefas() {
        if (RT) return tarefasIntegradas();
        if (naLutaPainel()) { ultimoXpEm = Date.now(); await cuidarDoChefePainel(); return; }   // v0.12
        // coisas demoradas, uma de cada vez
        const nv = nivel();
        if (nv && nv !== ultimoNivel) {
            if (ultimoNivel && nv > ultimoNivel) { log('subiu para o Nv ' + nv); if (nv % 10 === 0) avisar('ARC ' + perfil().nome + ': Nv ' + nv, 'Subiu para o nível ' + nv + ' em ' + mapaAtual()); }
            if (ultimoNivel && nv > ultimoNivel) { rel.niveis.push({ nv, hora: Date.now() }); if (rel.niveis.length > 400) rel.niveis.shift(); salvarRel(); }
            ultimoNivel = nv;
        }
        if(await rotinaCampo(nv))return;
        const m = mapaAtual();
        if (m && !/^Arena|Praça/.test(m) && rel.mapas[rel.mapas.length - 1] !== m) { rel.mapas.push(m); if (rel.mapas.length > 400) rel.mapas.shift(); salvarRel(); }
        if (pode('janelas-soltas', 30000)) fecharJanelasSoltas();      // v0.19
        if (lerStatus().pontos > 0) { await distribuirAtributos(); return; }
        if (pode('hab', 15000)) { if (await distribuirHabilidades()) return; }
        if (pode('equip', 300000)) { await equiparMelhores(); }
        if (cfg.ovos && !naArenaChefe() && pode('ovos', 300000)) { await cuidarDosOvos(); }
        if (!naArenaChefe() && pode('barra', 300000)) { try { if (await arrumarBarra()) return; } catch (e) { log('barra: ' + e.message); } }
        if (!naArenaChefe() && pode('missoes', 120000)) { try { if (await entregarMissoes()) return; } catch (e) { log('missões: ' + e.message); } }
        if (!naArenaChefe() && pode('conquistas', 1800000)) { try { if (await resgatarConquistas()) return; } catch (e) { log('conquistas: ' + e.message); } }
        if (pode('cacada', 60000)) { try { if (await cuidarDaCacada()) return; } catch (e) { if (pode('log-cac-erro', 600000)) log('Caçada: ' + e.message); } }
        if (naArenaChefe()) return;                          // lutando com chefe: não sai
        if (cfg.comprarPocoes && pode('pocoes', 12000)) { if (await reporPocoes()) return; }
        if (pode('spot', 5000)) { try { await cuidarDoSpot(); } catch (e) { log('spot: ' + e.message); } }
    }
    let coletandoRara=false;
    async function tick() {
        if (!cfg.ligado || ocupado) return;
        // 3.43.162: o Upar só age nas atividades dele. Antes prepararModo/manutenção/janelas
        // do Upar rodavam também em Pescaria, Dungeon, Mineração e Diárias, abrindo Habilidades,
        // comprando poções e religando a Caçada durante a pesca (o boneco parava de pescar e andava).
        if (RT && !['upar', 'chefesXP', 'evento', 'pocoes', 'mapa'].includes(RT.atividadeAtual?.())) return;
        // 3.43.119: "Pausar caçada e enfrentar?" também aparece no Upar (chefe de mapa com Caçada ligada).
        // Antes só o laço global do Chefes confirmava; no Upar o bot ficava preso no modal.
        { const box = document.getElementById('cfmBox');
          if (visivel(box) && /Pausar caçada e enfrentar|caçada será pausada/i.test(txt(box))) {
            const sim = document.getElementById('cfmYes');
            if (sim && visivel(sim)) { clicar(sim); status('entrando (pausei a Caçada)'); return; }
          } }
        const cicloGeracao = geracaoCampo;
        if (RT && !RT.prepararModo()) return;
        try{observarQueda();}catch(e){if(pode('erro-pk',60000))log('Combate · '+e.message);}
        if (RT?.atividadeAtual()==='upar' && RT.motores.mineracao?.raras && !pausaAuto && !naArenaChefe() && !naLutaPainel()) {
            if(!coletandoRara && RT.core?.manterOndasNaColeta?.())return;
            const raras=RT.motores.mineracao.raras;
            try {
                coletandoRara=raras.tentar(mapaAtual(),pctBarra('.rpv-hp'),()=>{
                    if(!autoLigado())return false;
                    clicar(botaoAuto());return true;
                });
                if(coletandoRara){ultimoXpEm=Date.now();return;}
            } catch(e){coletandoRara=false;raras.parar();if(pode('erro-min',60000))log('Mineração · '+e.message);}
        } else coletandoRara=false;
        // 3.43.18: janela esquecida aberta (Mapa do Mundo, Ranking, menu, ficha...) bloqueia os cliques: fecha antes de seguir.
        if (!pausaAuto && !naArenaChefe() && !naLutaPainel() && pode('janelas-presas', 3000) && fecharJanelasPresas()) return;
        if (RT && !naArenaChefe() && (RT.atividadeAtual() === 'pocoes'
            ? RT.core.checarServicos?.() : RT.manutencao())) return;
        try {
            confirmarDialogo(false);                         // cancela "Ir para ...?" que não foi o bot que pediu
            if (pode('chat', 2000)) lerChat();
            // 3.43.66: chefe de mapa em Upar ou Chefes + Upar (não confundir com chefe mundial no Chefes + Upar).
            const arenaMapa = RT?.atividadeAtual() === 'upar'
                ? (naArenaChefe() || ultimoChefeMapa)
                : (RT?.atividadeAtual() === 'chefesXP' && (chefeProgressaoMisto || ultimoChefeMapa));
            if (arenaMapa && cuidarBauChefeMapa()) return;
            if (pode('convite', 3000)) aceitarConvite();
            if (pode('janelas', 1500) && janelasDoJogo()) return;
            if (!pausaAuto && pode('srv-solta', 5000) && (visivel(document.getElementById('srvConf')) || visivel(document.querySelector('.srv-win')))) {
                fecharServidores(); log('fechei a janela de servidor que ficou aberta'); return;   // v0.14
            }
            usarPocoes();
            if (pode('tarefas', 2000)) {
                const dono = {geracao:geracaoCampo}; tarefaCampo = dono;
                ocupado = true;
                try { await tarefas(); } finally { ocupado = false; if(tarefaCampo===dono)tarefaCampo=null; }
            }
            if (cicloGeracao !== geracaoCampo || !cfg.ligado) return;
            if (RT?.atividadeAtual() === 'mapa' && cuidarBauChefeMapa()) return;
            if (RT?.atividadeAtual() === 'mapa' && !naArenaChefe()) return;
            if (!cfg.ligado) return;
            // caça
            const xp = xpTexto();
            if (xp !== ultimoXp) { ultimoXp = xp; ultimoXpEm = Date.now(); }
            if (naArenaChefe()) ultimoXpEm = Date.now();     // no chefe, não sai andando
            if (pctBarra('.rpv-hp') < 95) ultimoXpEm = Math.max(ultimoXpEm, Date.now() - SEM_XP_MS + 5000);  // apanhando: fica e luta
            if (Date.now() - ultimoXpEm > SEM_XP_MS) {
                // sem XP há um tempo: se tem lista de spots, vai pro próximo; senão anda um pouco
                status('procurando monstros…');
                if (spot.lista.length) {
                    // 3.43.70: sem XP, troca para o próximo spot (ou menos disputado) em vez de ficar preso.
                    const alt = alternativaSpot(spot.i);
                    if (alt >= 0) { spot.i = alt; spot.desde = 0; spot.enviado = ''; if (pode('sem-xp', 60000)) log('sem XP no spot; trocando de spot'); }
                }
                else andarAleatorio();
                ultimoXpEm = Date.now() - SEM_XP_MS + 3500;     // dá 3,5s andando antes de ligar o auto
                return;
            }
            ligarAuto();
            usarHabilidades();
            status('caçando em ' + mapaAtual() + ' · Nv ' + nivel());
        } catch (e) {
            if (e.name === 'ArcPausa') return;
            status('erro: ' + e.message);
            console.error('[ARC upar]', e);
        }
    }
    setInterval(tick, TICK_MS);

    // v0.3.1: VIGIA RÁPIDO — roda sempre, mesmo enquanto o bot faz outra coisa (abrir janela, loja...).
    // Toma poção e religa o Automático se ele desligou sozinho (o jogo desliga ao clicar no chão, ao
    // trocar de mapa etc.). Só não religa enquanto o próprio bot está andando/teleportando.
    function vigiaRapido() {
        if(coletandoRara)return;
        if (!cfg.ligado || (RT?.atividadeAtual() === 'mapa' && !naArenaChefe())) return;
        if (RT && !['upar', 'chefesXP', 'evento', 'pocoes', 'mapa'].includes(RT.atividadeAtual?.())) return;
        try {
            usarPocoes();
            // v0.9: habilidades rodam aqui também, sem depender do loop principal (que fica ocupado com janelas)
            // 3.43.42: antes bastava o elemento existir no DOM (mesmo oculto) para pular as habilidades,
            // deixando-as só no laço de 300 ms do Upar — a skill saía bem depois do fim da recarga.
            if (!pausaAuto && !['#rhbOverlay', '#lvmOv', '#rmpOverlay'].some(s => visivel(document.querySelector(s))) &&
                Date.now() - ultimoXpEm < SEM_XP_MS) usarHabilidades();
            if (!pausaAuto && !esperandoPreso() && !RT?.perseguicaoChefes?.aproximando() && !naCidade() && !autoLigado() && pode('auto-vigia', 1500)) {
                clicar(botaoAuto());
                if (pode('log-auto', 60000)) log('o Automático tinha desligado; liguei de novo');
            } else if (!pausaAuto && !esperandoPreso() && naCidade() && autoLigado() && pode('auto-cidade', 2000)) {
                clicar(botaoAuto());   // 3.43.20: na Praça o Automático fica desligado (sem bater nos bonecos de treino)
            }
        } catch (e) {}
    }
    setInterval(vigiaRapido, RT ? 100 : 500);
    // Os formatadores também são usados pelas tarefas, mesmo sem o painel antigo.
    const fmt = (n) => Number(n || 0).toLocaleString('pt-BR');
    // O modo misto autoriza o mesmo motor de Upar enquanto os favoritos estão indisponíveis.
    // Revogar a autorização invalida os awaits e cliques de uma tarefa de campo antiga.
    function criarEsperaChefes(motor) {
        let livre = null;
        const permitido = () => !!livre && RT.canAct(['chefesXP', 'evento']) &&
            (!ocupado || !tarefaCampo || tarefaCampo.geracao === geracaoCampo) && livre();
        function interromper() {
            if (!livre) return;
            livre = null; geracaoCampo++;
            if (tarefaCampo?.mapaAberto) {
                const box = document.getElementById('cfmBox');
                if (visivel(box) && /Ir para/i.test(txt(box)) && tarefaCampo.destino && txt(box).includes(tarefaCampo.destino))
                    acionar(Array.from(box.querySelectorAll('button')).find(b => /Cancelar|Não/i.test(txt(b))));
                fecharMundo(acionar);
            }
            pausaAuto = false;
            if (!naArenaChefe() && autoLigado()) acionar(botaoAuto());
        }
        return { ...motor, permitido, interromper,
            async aguardar(valido) { livre = valido; if (permitido()) await tick(); },
            navegando: () => !!livre && ocupado,
            emChefeMapa: emChefeProgressaoMisto,
            parar() { interromper(); motor.parar(); },
        };
    }
    if (RT) {
        const motor = {
            mapas: MAPAS, nivel, follow, emEncontro: naArenaChefe,
            diagnostico() {
                const a = spot.lista[spot.i];
                const leitura = listaRecente() ? 'leitura há ' + Math.floor((Date.now()-outros.em)/1000) + ' s' : 'sem dados recentes de jogadores';
                if(spot.salvo&&a)return 'Spot salvo ' + a.x + ',' + a.y + ' · permanência fixa';
                if (!a || spot.mapa !== mapaAtual()) return 'Procurando spot · ' + leitura;
                const perto = listaRecente() ? jogadoresPerto(a.x,a.y).length : null;
                return 'Alvo ' + a.x + ',' + a.y + ' · ' + a.n + ' mobs' + (perto === null ? '' : ' · ' + perto + ' perto') + ' · ' + leitura;
            },
            resumo: () => RT?.atividadeAtual() === 'pocoes'
                ? POCOES.map(([, , sel]) => qtdBarra(sel)).map(q => isNaN(q) ? '?' : q).join(' / ') + ' / 500 poções'
                : 'Nv ' + nivel() + ' · ' + mapaAtual(),
            emBau: () => bauChefeAberto,
            parar() { coletandoRara=false; RT.motores.mineracao?.raras?.parar(); pausaAuto = false; if (autoLigado()) VTAHK.clique(botaoAuto()); },
        };
        campoMisto = criarEsperaChefes(motor);
        RT.registrar('chefesXP', campoMisto); RT.registrar('evento', campoMisto);
        RT.registrar('upar', motor); RT.registrar('mapa', motor); RT.registrar('pocoes', motor);
        return;
    }

    // ===================== PAINEL (v0.4) =====================
    const css = document.createElement('style');
    css.textContent = `
      #arcup{position:fixed;right:10px;bottom:10px;z-index:2147483647;width:300px;font:12px/1.45 'Segoe UI',Arial,sans-serif;color:#e4f2dc;
        background:linear-gradient(180deg,rgba(24,38,26,.96),rgba(12,20,14,.96));border:1px solid #5f9e4c;border-radius:12px;
        box-shadow:0 6px 22px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.06);overflow:hidden}
      #arcup .cab{display:flex;align-items:center;gap:6px;padding:8px 10px;background:rgba(95,158,76,.18);border-bottom:1px solid rgba(95,158,76,.35);cursor:move;user-select:none}
      #arcup .tit{font-weight:700;color:#a8e08f;letter-spacing:.2px}
      #arcup .ver{font-size:10px;opacity:.55;margin-left:2px}
      #arcup .bt{cursor:pointer;border:0;border-radius:7px;padding:4px 8px;font:600 11px/1 'Segoe UI',Arial;background:rgba(255,255,255,.1);color:#e4f2dc}
      #arcup .bt:hover{background:rgba(255,255,255,.2)}
      #arcup .liga{margin-left:auto;padding:5px 10px;color:#fff}
      #arcup .on{background:#3f9b4c}#arcup .off{background:#8a2f2f}
      #arcup .corpo{padding:8px 10px}
      #arcup .st{font-weight:600;margin-bottom:6px;color:#fff}
      #arcup .cards{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:6px}
      #arcup .card{background:rgba(255,255,255,.06);border-radius:8px;padding:5px 6px;text-align:center}
      #arcup .card b{display:block;font-size:14px;color:#c9f0b6}
      #arcup .card span{font-size:10px;opacity:.65}
      #arcup .lin{display:flex;justify-content:space-between;gap:6px;font-size:11px;padding:2px 0;border-bottom:1px dashed rgba(255,255,255,.07)}
      #arcup .lin i{font-style:normal;opacity:.6}
      #arcup .log{margin-top:6px;font-size:10.5px;opacity:.7;max-height:84px;overflow:auto}
      #arcup .rel{display:none;padding:8px 10px;border-top:1px solid rgba(95,158,76,.3);background:rgba(0,0,0,.18);max-height:300px;overflow:auto}
      #arcup .rel h4{margin:6px 0 4px;font-size:11px;color:#a8e08f;text-transform:uppercase;letter-spacing:.5px}
      #arcup table{width:100%;border-collapse:collapse;font-size:11px}#arcup td{padding:2px 3px;border-bottom:1px solid rgba(255,255,255,.06)}
      #arcup.min .corpo,#arcup.min .rel{display:none}`;
    document.head.appendChild(css);
    const painel = document.createElement('div');
    painel.id = 'arcup';
    painel.innerHTML =
        '<div class="cab"><span class="tit">🏹 Bot de Upar</span><span class="ver">v' + VERSAO + '</span>' +
        '<button class="bt liga" id="arcup-liga"></button>' +
        '<button class="bt" id="arcup-rel" title="Relatório">📊</button>' +
        '<button class="bt" id="arcup-cfg" title="Ajustes">⚙</button>' +
        '<button class="bt" id="arcup-min" title="Minimizar">–</button></div>' +
        '<div class="corpo"><div class="st" id="arcup-st"></div>' +
        '<div class="cards"><div class="card"><b id="c-nv">–</b><span>nível</span></div>' +
        '<div class="card"><b id="c-xph">–</b><span>níveis/hora</span></div>' +
        '<div class="card"><b id="c-ouro">–</b><span>ouro</span></div></div>' +
        '<div class="lin"><i>Mapa</i><span id="l-mapa">–</span></div>' +
        '<div class="lin"><i>Spot</i><span id="l-spot">–</span></div>' +
        '<div class="lin"><i>Grupo</i><span id="l-grupo">–</span></div>' +
        '<div class="lin"><i>Caçada</i><span id="l-cacada">–</span></div>' +
        '<div class="lin"><i>Ovos</i><span id="l-ovos">–</span></div>' +
        '<div class="lin"><i>Poções</i><span id="l-pot">–</span></div>' +
        '<div class="log" id="arcup-log"></div></div>' +
        '<div class="rel" id="arcup-relbox"></div>';
    document.body.appendChild(painel);
    const $ = (id) => painel.querySelector('#' + id);
    const elLiga = $('arcup-liga'), elSt = $('arcup-st'), elLog = $('arcup-log'), elRel = $('arcup-relbox');
    function status(m) { if (RT) { RT.status(m); return; } elSt.textContent = m; }
    const linhas = [];
    function log(m) {
        if (RT) { RT.log(m); return; }
        const h = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        linhas.unshift(h + ' · ' + m); linhas.length = Math.min(linhas.length, 30);
        elLog.innerHTML = linhas.map((l) => '<div>' + l.replace(/[<>&]/g, '') + '</div>').join('');
        console.log('[ARC upar]', m);
    }
    const horasSessao = () => Math.max(1 / 60, (Date.now() - rel.inicio) / 3600000);
    const hhmm = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    function desenharRelatorio() {
        const h = horasSessao(), nv = nivel();
        const subiu = Math.max(0, nv - (rel.nv0 || nv));
        const ult = rel.niveis.slice(-10).reverse().map((x) => `<tr><td>Nv ${x.nv}</td><td style="text-align:right">${hhmm(x.hora)}</td></tr>`).join('');
        const chefes = rel.chefes.slice(-8).reverse().map((c) => `<tr><td>${c.nome}</td><td style="text-align:right">${hhmm(c.hora)}</td></tr>`).join('');
        elRel.innerHTML =
            `<h4>Sessão</h4>` +
            `<div class="lin"><i>Desde</i><span>${hhmm(rel.inicio)} (${Math.round(h * 60)} min)</span></div>` +
            `<div class="lin"><i>Níveis</i><span>Nv ${rel.nv0} → ${nv} (+${subiu})</span></div>` +
            `<div class="lin"><i>Ritmo</i><span>${(subiu / h).toFixed(1)} nível/hora</span></div>` +
            `<div class="lin"><i>Ouro</i><span>${fmt(rel.ouro0)} → ${fmt(ouro())}</span></div>` +
            `<div class="lin"><i>Chefes de mapa</i><span>${rel.chefes.length}</span></div>` +
            `<div class="lin"><i>Pedidos de grupo</i><span>${rel.grupos}</span></div>` +
            `<div class="lin"><i>Missões entregues</i><span>${rel.missoes || 0}</span></div>` +
            `<div class="lin"><i>Mapas</i><span style="text-align:right">${rel.mapas.slice(-4).join(' → ') || '–'}</span></div>` +
            (ult ? `<h4>Últimos níveis</h4><table>${ult}</table>` : '') +
            (chefes ? `<h4>Chefes vencidos</h4><table>${chefes}</table>` : '') +
            `<div style="margin-top:8px"><button class="bt" id="arcup-zerar">zerar relatório</button></div>`;
        elRel.querySelector('#arcup-zerar').onclick = () => { if (confirm('Zerar o relatório?')) { rel = relNovo(); salvarRel(); desenharRelatorio(); } };
    }
    let ritmo = { t: 0, xp: 0 };
    function atualizar() {
        elLiga.textContent = cfg.ligado ? 'LIGADO' : 'DESLIGADO';
        elLiga.className = 'bt liga ' + (cfg.ligado ? 'on' : 'off');
        if (!cfg.ligado) status('parado — F9 ou o botão liga');
        const nv = nivel();
        $('c-nv').textContent = nv || '–';
        // v0.17: ritmo medido só enquanto o bot está ligado nesta página (antes contava desde o início do
        // relatório, incluindo o tempo com o PC desligado, e mostrava bem menos do que o real)
        if (cfg.ligado && !ritmo.t) ritmo = { t: Date.now(), xp: xpTotal() };
        if (!cfg.ligado) ritmo = { t: 0, xp: 0 };
        const minRitmo = (Date.now() - ritmo.t) / 60000;
        $('c-xph').textContent = ritmo.t && minRitmo >= 3 ? ((xpTotal() - ritmo.xp) / 100 / (minRitmo / 60)).toFixed(1) : '…';
        $('c-ouro').textContent = fmt(ouro());
        $('l-mapa').textContent = mapaAtual() || '–';
        const a = spot.lista[spot.i];
        $('l-spot').textContent = a ? (spot.salvo?`${a.x},${a.y} · spot salvo`:`${a.x},${a.y} · ${a.n} monstros (${spot.i + 1}/${spot.lista.length})`) : '–';
        const gb = document.querySelector('.rgp-box');
        $('l-grupo').textContent = (!cfg.grupo ? 'desligado' : semGrupo() ? 'procurando…' : (txt(gb).match(/\d\/6/) || ['no grupo'])[0]) + ' · servidor ' + (servidorAtual() || '–');
        { const c = lerCacada(); $('l-cacada').textContent = !cfg.cacada ? 'desligada' : c.chefe ? 'luta de chefe' : c.ativa ? `${c.dif} · onda ${c.onda}` : (cacadaLiberaNv && nivel() < cacadaLiberaNv ? `libera no Nv ${cacadaLiberaNv}` : 'parada'); }
        $('l-ovos').textContent = !cfg.ovos ? 'desligado' : ovosInfo.em ? `${isNaN(ovosInfo.estoque) ? '?' : ovosInfo.estoque} na mochila${ovosInfo.chocando ? ' · chocando ' + ovosInfo.chocando : ''}` : 'confere em até 5 min';
        $('l-pot').textContent = ['.rcb-pot.rcb-hp', '.rcb-pot.rcb-mp', '.rcb-pot.rcb-stp'].map((sel) => { const q = qtdBarra(sel); return isNaN(q) ? '–' : q; }).join(' / ') + '  (vida/mana/resist.)';
        if (elRel.style.display === 'block') desenharRelatorio();
    }
    function alternar() { cfg.ligado = !cfg.ligado; salvar(); atualizar(); if (cfg.ligado) { ultimoXpEm = Date.now(); log('ligado'); } }
    elLiga.addEventListener('click', alternar);
    $('arcup-rel').addEventListener('click', () => { const ab = elRel.style.display !== 'block'; elRel.style.display = ab ? 'block' : 'none'; if (ab) desenharRelatorio(); });
    $('arcup-min').addEventListener('click', () => painel.classList.toggle('min'));
    $('arcup-cfg').addEventListener('click', () => {
        const n = (m, a) => { const v = parseInt(prompt(m, a), 10); return isNaN(v) ? a : Math.max(0, Math.min(100, v)); };
        cfg.hp = n('Poção de VIDA abaixo de quantos %?', cfg.hp);
        cfg.mp = n('Poção de MANA abaixo de quantos %?', cfg.mp);
        cfg.res = n('Poção de RESISTÊNCIA abaixo de quantos %?', cfg.res);
        cfg.grupo = confirm('Procurar grupo sozinho (mesmo mapa)?\nOK = sim · Cancelar = não');
        cfg.buscarPartyMelhor = cfg.grupo && confirm('Trocar automaticamente para uma party melhor quando já estiver em grupo?\nCancelar = manter a party atual.');
        const fixos = prompt('Nomes do Grupo Fixo (separados por vírgula):', Array.isArray(cfg.ptFixaNomes) ? cfg.ptFixaNomes.join(', ') : 'Caio, VIRUS, 3nvull, Unm4ker');
        if (fixos !== null) cfg.ptFixaNomes = fixos.split(/[,;\n]+/).map(x => x.trim()).filter(Boolean);
        cfg.ptFixa = cfg.grupo && confirm('Ativar Grupo Fixo?\nOK = mesma party e servidor, mapa comum pelo menor nível, sem expulsar integrantes da lista');
        cfg.ovos = confirm('Chocar ovos sozinho a cada 5 min (V → Fox → Chocar)?\nOK = sim · Cancelar = não');
        cfg.combateCampo = confirm('Ativar Modo Combate nos campos a partir do Nv 50? Outros jogadores poderão atacar.');
        cfg.trocarServidor = cfg.grupo && confirm('Pode trocar de SERVIDOR se lá tiver um grupo bem melhor (3+ pessoas)?\nOK = sim · Cancelar = não');
        const t = prompt('Tópico do ntfy (vazio = sem aviso):', cfg.ntfy);
        if (t !== null) cfg.ntfy = t.trim().replace(/^https?:\/\/ntfy\.sh\//i, '');
        salvar(); atualizar();
        if (t !== null && cfg.ntfy) avisar('ARC ' + perfil().nome + ': teste', 'Avisos do Bot de Upar funcionando.');
    });
    // arrastar o painel pelo cabeçalho
    (() => { const cab = painel.querySelector('.cab'); let dx = 0, dy = 0, arr = false;
        cab.addEventListener('mousedown', (e) => { if (e.target.tagName === 'BUTTON') return; arr = true; const r = painel.getBoundingClientRect(); dx = e.clientX - r.left; dy = e.clientY - r.top; });
        document.addEventListener('mousemove', (e) => { if (!arr) return; painel.style.left = (e.clientX - dx) + 'px'; painel.style.top = (e.clientY - dy) + 'px'; painel.style.right = 'auto'; painel.style.bottom = 'auto'; });
        document.addEventListener('mouseup', () => { arr = false; }); })();
    document.addEventListener('keydown', (e) => { if (e.key === 'F9' && e.isTrusted) { e.preventDefault(); alternar(); } }, true);
    setInterval(atualizar, 2000);
    setInterval(salvarRel, 15000);
    atualizar();
})();
