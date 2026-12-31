(function (factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else globalThis.ARCCompletoRuntime = api.criarRuntime({ storage: localStorage });
})(function () {
    'use strict';
    const CHAVE = 'arcCompletoModosV1';
    const DIA_KEY = 'arcCompletoDiarioV1';
    const FARM_KEY = 'arcCompletoFarmPocoesV1';
    const DG_KEY = 'arcChefesDungeonV1';
    const PP_KEY = 'arcPepitaFaseV1';
    const DIARIAS_KEY = 'arcDiariasDiaV1';
    const DIARIAS_AGENDA_KEY = 'arcDiariasAgendaDiaV1';
    const DIARIAS_ANTES_KEY = 'arcDiariasAgendaAntesV1';
    const DIARIAS_RETOMAR_KEY = 'arcDiariasAgendaRetomar';
    const DG_GRUPO_AGENDA_KEY = 'arcDgGrupoAgendaDiaV1';
    const DG_GRUPO_ANTES_KEY = 'arcDgGrupoAntesV1';
    const DG_GRUPO_EXEC_KEY = 'arcDgGrupoExecV1';
    const DG_GRUPO_RETOMAR_KEY = 'arcDgGrupoAgendaRetomar';
    const CHEFES_PEPITA_ANTES_KEY = 'arcChefesPepitaAntesV1';
    const CHEFES_PEPITA_RETOMAR_KEY = 'arcChefesPepitaRetomar';
    const MODOS = { globais: 'Chefes globais', chefesXP: 'Chefes + Upar', chefesMineracao: 'Chefes + Mineração', chefesPesca: 'Chefes + Pescaria', chefesDungeon: 'Chefes + Dungeon', upar: 'Upar', evento: 'Evento', sobrevivencia: 'Sobrevivência', pocoes: 'Farmar poções', dungeon: 'Dungeon', dgGrupo: 'DG em Grupo', mapa: 'Chefes de mapa', pesca: 'Pescaria', mineracao: 'Mineração', pepita: 'Minerar (pepita)', diarias: 'Diárias (pesca → dungeon → pepitas)' };
    function diaBrasilia(data = new Date()) {
        const partes = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(data);
        const valor = Object.fromEntries(partes.filter(p => p.type !== 'literal').map(p => [p.type, p.value]));
        return `${valor.year}-${valor.month}-${valor.day}`;
    }
    function minutosBrasilia(data = new Date()) {
        const partes = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(data);
        const hora = +(partes.find(p => p.type === 'hour')?.value || 0), minuto = +(partes.find(p => p.type === 'minute')?.value || 0);
        return hora * 60 + minuto;
    }
    function minuto(hora) { const [h, m] = hora.split(':').map(Number); return h * 60 + m; }
    const HORA_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
    // ARC 5.6: os 38 mapas antigos viraram 14 salas novas (portal71..portal84).
    // Configurações salvas com portal antigo continuam válidas apontando para a sala nova.
    const MAPAS14_ANTIGOS = {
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
    function mapa14(id) {
        const valor = String(id || '');
        return Object.prototype.hasOwnProperty.call(MAPAS14_ANTIGOS, valor) ? MAPAS14_ANTIGOS[valor] : valor;
    }
    function normalizarFaixasChefes(lista) {
        if (!Array.isArray(lista)) return [];
        const saida = [];
        for (const f of lista) {
            const inicio = String(f?.inicio || '').trim(), fim = String(f?.fim || '').trim();
            if (!HORA_RE.test(inicio) || !HORA_RE.test(fim)) continue;
            saida.push({ inicio, fim });
            if (saida.length >= 12) break;
        }
        return saida;
    }
    function nomeChefeNormal(s) {
        return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
            .replace(/★/g, '').replace(/\s+/g, ' ').trim();
    }
    function normalizarChefesPorBoss(valor) {
        if (!Array.isArray(valor)) return [];
        const saida = [], pos = new Map();
        for (const item of valor) {
            const nome = String(item?.nome || '').replace(/\s+/g, ' ').trim().slice(0, 60);
            if (!nome) continue;
            const faixas = normalizarFaixasChefes(item.faixas || (item.inicio && item.fim ? [{ inicio: item.inicio, fim: item.fim }] : []));
            if (!faixas.length) continue;
            const chave = nomeChefeNormal(nome);
            if (pos.has(chave)) {
                const alvo = saida[pos.get(chave)];
                for (const f of faixas) if (alvo.faixas.length < 12 && !alvo.faixas.some(x => x.inicio === f.inicio && x.fim === f.fim)) alvo.faixas.push(f);
            } else {
                pos.set(chave, saida.length);
                saida.push({ nome, faixas: faixas.slice(0, 12) });
            }
            if (saida.length >= 40) break;
        }
        return saida;
    }
    function dentroFaixasChefes(faixas, data = new Date()) {
        if (!Array.isArray(faixas) || !faixas.length) return true;
        const agora = minutosBrasilia(data);
        return faixas.some(({ inicio, fim }) => {
            const i = minuto(inicio), f = minuto(fim);
            return i === f || (i < f ? agora >= i && agora < f : agora >= i || agora < f);
        });
    }
    // 3.43.108: agenda dinâmica de Chefes + Upar. Sorteia blocos diários de 1h a 3h
    // (múltiplos de 30 min) somando o total configurado, separados por pausas de 30 min a 3h.
    // O sorteio é determinístico por dia/configuração: recarregar a página não muda os horários do dia.
    function gerarFaixasChefesDinamicas(config = {}, data = new Date(), rng) {
        const minutos = Math.max(60, Math.min(900, Math.round((Number(config.chefesDinamicoMin) || 240) / 30) * 30));
        const total = Math.round(minutos / 30);
        const modo = ['semMadrugada', 'aleatorio'].includes(config.chefesDinamicoDistribuicao)
            ? config.chefesDinamicoDistribuicao : 'padrao';
        const texto = `${diaBrasilia(data)}|${total}|${modo}|${String(config.chefesDinamicoSemente || '').toLowerCase()}`;
        let semente = 2166136261 >>> 0;
        for (let i = 0; i < texto.length; i++) {
            semente ^= texto.charCodeAt(i);
            semente = Math.imul(semente, 16777619);
        }
        const sorte = typeof rng === 'function' ? rng : (() => {
            let a = semente >>> 0;
            return () => {
                a = (a + 0x6D2B79F5) >>> 0;
                let t = a;
                t = Math.imul(t ^ (t >>> 15), t | 1);
                t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
                return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
            };
        })();
        const inteiro = (minimo, maximo) => minimo + Math.floor(sorte() * (maximo - minimo + 1));
        const pausas = (k, maxTotal) => {
            const saida = [];
            let restante = Math.max(0, maxTotal);
            for (let i = 0; i < k - 1; i++) {
                const restantes = k - 1 - i - 1;
                const maxAgora = Math.max(1, Math.min(6, restante - restantes));
                const g = inteiro(1, maxAgora);
                saida.push(g); restante -= g;
            }
            return saida;
        };
        const duracoes = (totalUnidades, k) => {
            const saida = Array(k).fill(2);
            let restante = totalUnidades - 2 * k;
            while (restante > 0) {
                const livres = [];
                for (let i = 0; i < k; i++) if (saida[i] < 6) livres.push(i);
                if (!livres.length) break;
                saida[livres[inteiro(0, livres.length - 1)]]++;
                restante--;
            }
            return saida;
        };
        const sequencia = (totalUnidades, janelaUnidades) => {
            if (!totalUnidades) return { duracoes: [], pausas: [] };
            const kMin = Math.ceil(totalUnidades / 6);
            const kMax = Math.max(kMin, Math.min(Math.floor(totalUnidades / 2), janelaUnidades - totalUnidades + 1));
            const k = inteiro(kMin, kMax);
            return { duracoes: duracoes(totalUnidades, k), pausas: pausas(k, janelaUnidades - totalUnidades) };
        };
        const soma = lista => lista.reduce((a, b) => a + b, 0);
        const posicionar = (seq, inicio, offset = 0) => {
            const blocos = [];
            let t = inicio + offset;
            for (let i = 0; i < seq.duracoes.length; i++) {
                blocos.push([t, t + seq.duracoes[i]]);
                t += seq.duracoes[i] + (seq.pausas[i] || 0);
            }
            return blocos;
        };
        const blocos = [];
        if (modo === 'aleatorio') {
            const seq = sequencia(total, 48);
            const sobra = 48 - total - soma(seq.pausas);
            blocos.push(...posicionar(seq, 0, inteiro(0, Math.max(0, sobra))));
        } else if (modo === 'semMadrugada') {
            const seq = sequencia(total, 38);
            const sobra = 38 - total - soma(seq.pausas);
            blocos.push(...posicionar(seq, 10, inteiro(0, Math.max(0, sobra))));
        } else {
            let madrugada = Math.round(total * 0.3);
            if (madrugada === 1) madrugada = 0;
            madrugada = Math.min(Math.max(0, madrugada), 9, Math.max(0, total - 2));
            const dia = total - madrugada;
            if (!madrugada) {
                const seq = sequencia(dia, 38);
                const sobra = 38 - dia - soma(seq.pausas);
                blocos.push(...posicionar(seq, 10, inteiro(0, Math.max(0, sobra))));
            } else {
                const kMinMad = Math.ceil(madrugada / 6);
                const kMaxMad = Math.max(kMinMad, Math.min(Math.floor(madrugada / 2), 10 - madrugada + 1));
                const kMad = inteiro(kMinMad, kMaxMad);
                const kMinDia = Math.ceil(dia / 6);
                const kMaxDia = Math.max(kMinDia, Math.min(Math.floor(dia / 2), 38 - dia + 1));
                const kDia = inteiro(kMinDia, kMaxDia);
                const dMad = duracoes(madrugada, kMad), dDia = duracoes(dia, kDia);
                const minGm = kMad - 1, minGd = kDia - 1;
                const orcamento = 47 - total;
                const gMad = pausas(kMad, Math.min(6 * minGm, 10 - madrugada, orcamento - minGd));
                const sMad = soma(gMad);
                const gDia = pausas(kDia, Math.min(6 * minGd, 38 - dia, orcamento - sMad));
                const sDia = soma(gDia);
                const pausaEntre = inteiro(1, Math.max(1, Math.min(6, 48 - total - sMad - sDia)));
                const folgaMad = 10 - (madrugada + sMad);
                const livre = 48 - total - sMad - sDia - pausaEntre;
                const menorInicio = Math.max(0, folgaMad - pausaEntre);
                const maiorInicio = Math.max(menorInicio, Math.min(folgaMad, livre));
                const inicioMad = inteiro(menorInicio, maiorInicio);
                let t = inicioMad;
                for (let i = 0; i < dMad.length; i++) {
                    blocos.push([t, t + dMad[i]]);
                    t += dMad[i] + (gMad[i] || 0);
                }
                t = inicioMad + madrugada + sMad + pausaEntre;
                for (let i = 0; i < dDia.length; i++) {
                    blocos.push([t, t + dDia[i]]);
                    t += dDia[i] + (gDia[i] || 0);
                }
            }
        }
        const hora = u => {
            const m = ((u * 30) % 1440 + 1440) % 1440;
            return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
        };
        return blocos.sort((a, b) => a[0] - b[0]).map(([i, f]) => ({ inicio: hora(i), fim: hora(f) }));
    }
    // Chefes + Upar: horário diário em que os chefes são procurados. Sem faixas, vale o dia todo.
    // Fórmula antiga (chefesInicio/chefesFim) continua valendo quando não há chefesFaixas.
    function dentroJanelaChefes(config, data = new Date()) {
        if (config.chefesDinamico) return dentroFaixasChefes(gerarFaixasChefesDinamicas(config, data), data);
        const faixas = Array.isArray(config.chefesFaixas) && config.chefesFaixas.length
            ? config.chefesFaixas
            : (config.chefesInicio && config.chefesFim ? [{ inicio: config.chefesInicio, fim: config.chefesFim }] : []);
        return dentroFaixasChefes(faixas, data);
    }
    // 3.43.37: horário por nome do chefe. Quando há qualquer horário por chefe, SÓ os chefes
    // assinalados são procurados — cada um dentro das suas faixas. Chefe não assinalado fica de
    // fora (mesmo na janela geral) e, fora de todas as faixas deles, o bot só farma. Sem horário
    // por chefe, valem as faixas gerais (vazio = dia todo).
    function chefeNaJanelaChefes(config, nome, data = new Date()) {
        // 3.43.108: a agenda dinâmica substitui as faixas manuais e o horário por nome do chefe.
        if (config.chefesDinamico) return dentroJanelaChefes(config, data);
        const lista = config.chefesPorBoss || [];
        if (lista.length) {
            const chave = nomeChefeNormal(nome);
            const proprio = chave && lista.find(b => nomeChefeNormal(b.nome) === chave);
            return proprio ? dentroFaixasChefes(proprio.faixas, data) : false;
        }
        return dentroJanelaChefes(config, data);
    }
    // Abre a lista se há algum chefe assinalado na faixa dele agora (ou, sem horário por chefe,
    // se a janela geral está aberta).
    function procurarChefesAgoraEm(config, data = new Date()) {
        if (config.chefesDinamico) return dentroJanelaChefes(config, data);
        const lista = config.chefesPorBoss || [];
        if (lista.length) return lista.some(b => dentroFaixasChefes(b.faixas, data));
        return dentroJanelaChefes(config, data);
    }
    function normalizarNomesPtFixa(valor) {
        if (valor == null) return ['Caio', 'VIRUS', '3nvull', 'Unm4ker'];
        const lista = Array.isArray(valor) ? valor : String(valor).split(/[,;\n]+/);
        const vistos = new Set(), nomes = [];
        for (const item of lista) {
            const nome = String(item ?? '').trim().slice(0, 24), chave = nome.toLowerCase();
            if (!nome || vistos.has(chave)) continue;
            vistos.add(chave); nomes.push(nome);
            if (nomes.length >= 16) break;
        }
        return nomes;
    }

    function normalizarConfig(valor = {}) {
        const bruto = valor.nivelMaxMinerio;
        const maxMinerio = (typeof bruto === 'number' || (typeof bruto === 'string' && /^\d+$/.test(bruto))) ? Number(bruto) : 0;
        let chefesFaixas, chefesInicio, chefesFim;
        if (Array.isArray(valor.chefesFaixas)) {
            chefesFaixas = normalizarFaixasChefes(valor.chefesFaixas);
            chefesInicio = chefesFaixas[0]?.inicio || '';
            chefesFim = chefesFaixas[0]?.fim || '';
        } else {
            chefesInicio = HORA_RE.test(valor.chefesInicio || '') ? valor.chefesInicio : '';
            chefesFim = HORA_RE.test(valor.chefesFim || '') ? valor.chefesFim : '';
            chefesFaixas = (chefesInicio && chefesFim) ? [{ inicio: chefesInicio, fim: chefesFim }] : [];
        }
        const dinMin = Math.round(Number(valor.chefesDinamicoMin) / 30) * 30;
        const modoSalvo = valor.modo === 'rotina' && Object.hasOwn(MODOS, valor.rotinaAtividade) ? valor.rotinaAtividade : valor.modo;
        return {
            modo: modoSalvo !== 'pocoes' && Object.hasOwn(MODOS, modoSalvo) ? modoSalvo : 'globais',
            dungeon: String(valor.dungeon || 'fornalha'),
            dgGrupoLider: valor.dgGrupoLider === true,
            dgGrupoCompleto: valor.dgGrupoLider !== true && valor.dgGrupoCompleto === true,
            dgGrupoNomes: normalizarNomesPtFixa(valor.dgGrupoNomes == null ? '' : valor.dgGrupoNomes),
            dgGrupoTam: [2, 4, 6].includes(Number(valor.dgGrupoTam)) ? Number(valor.dgGrupoTam) : 4,
            mapa: mapa14(valor.mapa),
            campos: Object.fromEntries(['upar','chefesXP'].map(modo => [modo, {
                modo: valor.campos?.[modo]?.modo === 'fixo' ? 'fixo' : 'automatico',
                mapa: mapa14(valor.campos?.[modo]?.mapa),
            }])),
            anteriores: Math.max(0, Math.min(99, Math.trunc(Number(valor.anteriores) || 0))),
            pararReliquia: valor.pararReliquia !== false,
            limiteMapa: Math.max(0, Math.min(9999, Math.trunc(Number(valor.limiteMapa) || 0))),
            presetFarm: ['farm','skills','manual','joias','pvp'].includes(valor.presetFarm) ? valor.presetFarm : 'manual',
            grupo: valor.grupo !== false,
            ptFixa: valor.ptFixa === true,
            ptFixaNomes: normalizarNomesPtFixa(valor.ptFixaNomes),
            criarGrupo: valor.criarGrupo !== false,
            trocarServidor: valor.trocarServidor !== false,
            combateCampo: valor.combateCampo !== false,
            consertarPicareta: valor.consertarPicareta === true,
            alternarMina: valor.alternarMina !== false,
            servidorMineracaoDiferente: valor.servidorMineracaoDiferente !== false,
            comprarFerro: valor.comprarFerro === true,
            nivelMaxMinerio: Number.isInteger(maxMinerio) && maxMinerio >= 0 && maxMinerio <= 100 ? maxMinerio : 0,
            chefesInicio, chefesFim, chefesFaixas,
            chefesPorBoss: normalizarChefesPorBoss(valor.chefesPorBoss),
            chefesDinamico: valor.chefesDinamico === true,
            chefesXPForaPepita: valor.chefesXPForaPepita !== false,
            chefesDinamicoSemente: String(valor.chefesDinamicoSemente || '').trim().toLowerCase().slice(0, 64),
            chefesDinamicoMin: Number.isFinite(dinMin) && dinMin >= 60 && dinMin <= 900 ? dinMin : 240,
            chefesDinamicoDistribuicao: ['padrao', 'semMadrugada', 'aleatorio'].includes(valor.chefesDinamicoDistribuicao)
                ? valor.chefesDinamicoDistribuicao : 'padrao',
            // 3.43.161: horário diário para rodar Diárias e voltar à função anterior.
            diariasAgendaAtiva: valor.diariasAgendaAtiva === true,
            diariasAgendaHora: HORA_RE.test(valor.diariasAgendaHora || '') ? valor.diariasAgendaHora : '08:00',
            // 3.43.173: horário diário para rodar DG em Grupo completa e voltar à função anterior.
            dgGrupoAgendaAtiva: valor.dgGrupoAgendaAtiva === true,
            dgGrupoAgendaHora: HORA_RE.test(valor.dgGrupoAgendaHora || '') ? valor.dgGrupoAgendaHora : '20:00',
            dgGrupoAgendaVezes: Math.max(1, Math.min(20, Math.trunc(Number(valor.dgGrupoAgendaVezes) || 1))),
            builds: Object.fromEntries(Object.keys(MODOS).map(modo => {
                const padrao = ['dungeon', 'pesca', 'mineracao', 'pepita', 'diarias'].includes(modo) ? 2 : 1;
                const escolhida = Math.trunc(Number(valor.builds?.[modo]) || padrao);
                return [modo, Math.max(1, Math.min(3, escolhida))];
            })),
        };
    }
    function selecionarMapa(mapas, nivel, config) {
        if (!(nivel > 0)) return null;
        const liberados = mapas.filter(m => m[2] <= nivel);
        if (config.mapa) return liberados.find(m => m[0] === config.mapa) || null;
        return liberados[Math.max(0, liberados.length - 1 - config.anteriores)] || null;
    }
    function criarRuntime({ storage, timer = setTimeout } = {}) {
        let salvo = {};
        try { salvo = JSON.parse(storage.getItem(CHAVE) || '{}') || {}; } catch (_) {}
        const config = normalizarConfig(salvo);
        // 3.43.179: semente estável por personagem/navegador para o sorteio da agenda dos chefes.
        // Sem ela, contas com a mesma configuração sorteavam exatamente as mesmas faixas.
        if (!config.chefesDinamicoSemente) {
            let semente = '';
            try { semente = String(globalThis.ArcChar?.get?.()?.nick || '').trim().toLowerCase(); } catch (_) {}
            if (!semente) {
                try {
                    semente = String(storage.getItem('arcChefesDinamicoSementeLocal') || '').trim();
                    if (!semente) {
                        semente = 'vm-' + Math.random().toString(36).slice(2, 10);
                        storage.setItem('arcChefesDinamicoSementeLocal', semente);
                    }
                } catch (_) { semente = 'vm'; }
            }
            config.chefesDinamicoSemente = semente.slice(0, 64);
            try { storage.setItem(CHAVE, JSON.stringify(config)); } catch (_) {}
        }
        let diario = { dia: diaBrasilia(), chefesMapa: 0 };
        try { diario = { ...diario, ...(JSON.parse(storage.getItem(DIA_KEY) || '{}')) }; } catch (_) {}
        function sincronizarDia() {
            const dia = diaBrasilia();
            if (diario.dia !== dia) diario = { dia, chefesMapa: 0 };
            return diario;
        }
        function salvarDia() { storage.setItem(DIA_KEY, JSON.stringify(sincronizarDia())); }
        const motores = {};
        let core = null, geracao = 0, ligadoAnterior = false, farmPocoes = false, farmForcado = null;
        let buildFallback1 = false, ultimaAtividadeBuild = '';
        try {
            const salvoFarm = JSON.parse(storage.getItem(FARM_KEY) || 'null');
            farmPocoes = salvoFarm?.ativo === true;
            farmForcado = farmPocoes && salvoFarm?.forcado?.mapa
                ? { ...salvoFarm.forcado, mapa: mapa14(salvoFarm.forcado.mapa) } : null;
        } catch (_) {}
        // O farm automático por falta de ouro sobrevive à recarga também nos modos combinados.
        if (['sobrevivencia', 'evento'].includes(config.modo) || (!farmForcado && ['chefesXP', 'chefesMineracao', 'chefesPesca', 'chefesDungeon'].includes(config.modo))) { farmPocoes = false; farmForcado = null; }
        const modoBase = () => config.modo;
        // Chefes + Dungeon alterna entre as fases 'globais' e 'dungeon'. A fase sobrevive à recarga.
        let dg = { fase: 'globais', semChaves: '', bloqueioAte: 0 };
        try { dg = { ...dg, ...(JSON.parse(storage.getItem(DG_KEY) || '{}') || {}) }; } catch (_) {}
        if (dg.fase !== 'dungeon') dg.fase = 'globais';
        const salvarDg = () => { try { storage.setItem(DG_KEY, JSON.stringify(dg)); } catch (_) {} };
        // 3.42.0: Minerar (pepita) pesca quando falta ouro para o conserto e volta a minerar.
        let pp = { fase: 'mina', fimPesca: 0 };
        try { pp = { ...pp, ...(JSON.parse(storage.getItem(PP_KEY) || '{}') || {}) }; } catch (_) {}
        if (pp.fase !== 'pesca') pp.fase = 'mina';
        const salvarPp = () => { try { storage.setItem(PP_KEY, JSON.stringify(pp)); } catch (_) {} };
        // 3.43.135: Diárias — pesca na Praça, dungeon selecionada e pepitas até o limite diário.
        // A fase fica salva por dia de Brasília para não repetir a rotina após um F5.
        let di = { dia: diaBrasilia(), fase: 'pesca' };
        try {
            const salvoDi = JSON.parse(storage.getItem(DIARIAS_KEY) || '{}') || {};
            if (salvoDi.dia === di.dia && ['pesca', 'dungeon', 'pepita', 'fim'].includes(salvoDi.fase)) di = { dia: di.dia, fase: salvoDi.fase };
        } catch (_) {}
        const salvarDi = () => { try { storage.setItem(DIARIAS_KEY, JSON.stringify(di)); } catch (_) {} };
        let diPronto = '', diariasVoltando = false, dgGrupoVoltando = false;
        const lerDgGrupoExec = () => {
            try {
                const x = JSON.parse(storage.getItem(DG_GRUPO_EXEC_KEY) || 'null');
                return x && typeof x === 'object' && x.dia === diaBrasilia() ? x : null;
            } catch (_) { return null; }
        };
        const DIARIAS_FASES = ['pesca', 'dungeon', 'pepita'];
        const DIARIAS_NOMES = { pesca: 'Pescaria', dungeon: 'Dungeon', pepita: 'Pepitas' };
        function sincronizarDi() {
            const hoje = diaBrasilia();
            if (di.dia !== hoje) { di = { dia: hoje, fase: 'pesca' }; diPronto = ''; salvarDi(); }
            return di;
        }
        const PESCA_DE_NOVO_MS = 15 * 60000;
        const atividade = () => {
            if (farmPocoes) return 'pocoes';
            if (modoBase() === 'diarias') { const fase = sincronizarDi().fase; return fase === 'fim' ? 'diarias' : fase; }
            return modoBase() === 'chefesDungeon' ? dg.fase
                : modoBase() === 'pepita' && pp.fase === 'pesca' ? 'pesca' : modoBase();
        };
        const api = {
            config, MODOS, motores, atividadeAtual: atividade, modoBase, diaBrasilia,
            // Só limita Chefes + Upar; nos outros modos os chefes seguem sem horário.
            procurarChefesAgora: (data = new Date()) => atividade() !== 'chefesXP' || procurarChefesAgoraEm(config, data),
            // Horário por nome do chefe (3.43.36): a faixa própria manda; sem ela, vale a janela geral.
            // 3.43.97: só limita Chefes + Upar; nos demais modos (globais, mineração, pesca, evento)
            // o chefe favorito vivo é sempre procurado, mesmo fora das faixas configuradas.
            chefeNaJanela: (nome, data = new Date()) => atividade() !== 'chefesXP' || chefeNaJanelaChefes(config, nome, data),
            // Agenda dinâmica: usada também nas prévias do painel.
            gerarFaixasChefesDinamicas: (extra = {}, data = new Date()) => gerarFaixasChefesDinamicas({ ...config, ...extra }, data),
            // ---------- Chefes + Dungeon ----------
            dgFase: () => dg.fase,
            decidirChefesDungeon: (agenda, t) => decidirChefesDungeon(agenda, t),
            dgDisponivel(agora = Date.now()) {
                return modoBase() === 'chefesDungeon' && dg.semChaves !== diaBrasilia() && agora >= (dg.bloqueioAte || 0);
            },
            dgIniciar(motivo = '') {
                if (modoBase() !== 'chefesDungeon' || dg.fase === 'dungeon' || !api.dgDisponivel()) return false;
                dg.fase = 'dungeon'; geracao++; salvarDg();
                api.log('Chefes + Dungeon · indo para a Dungeon' + (motivo ? ' · ' + motivo : ''));
                return true;
            },
            // semChaves: só chefes até a virada do dia de Brasília. bloqueioMs: pausa a Dungeon por um tempo.
            dgConcluir({ semChaves = false, bloqueioMs = 0, motivo = '' } = {}) {
                if (modoBase() !== 'chefesDungeon') return false;
                if (semChaves) dg.semChaves = diaBrasilia();
                if (bloqueioMs > 0) dg.bloqueioAte = Date.now() + bloqueioMs;
                const mudou = dg.fase !== 'globais';
                dg.fase = 'globais'; if (mudou) geracao++; salvarDg();
                api.log('Chefes + Dungeon · conferindo os chefes' + (motivo ? ' · ' + motivo : ''));
                return true;
            },
            // ---------- Minerar (pepita) ----------
            pepitaFase: () => pp.fase,
            // Recusa se a última pescaria terminou há menos de 15 min: evita ir e voltar sem ouro novo.
            pepitaPescar(motivo = '', agora = Date.now()) {
                if (modoBase() !== 'pepita' || pp.fase === 'pesca' || (pp.fimPesca && agora - pp.fimPesca < PESCA_DE_NOVO_MS)) return false;
                pp.fase = 'pesca'; geracao++; salvarPp();
                api.log('Minerar (pepita) · indo pescar' + (motivo ? ' · ' + motivo : ''));
                return true;
            },
            pepitaVoltar(motivo = '', agora = Date.now()) {
                if (pp.fase !== 'pesca') return false;
                pp.fase = 'mina'; pp.fimPesca = agora; geracao++; salvarPp();
                api.log('Minerar (pepita) · voltando à mineração' + (motivo ? ' · ' + motivo : ''));
                return true;
            },
            // ---------- Diárias ----------
            diariasFase: () => modoBase() === 'diarias' ? sincronizarDi().fase : '',
            // A fase só age depois que a integração leva o personagem à Praça.
            diariasPronta(fase) {
                if (modoBase() !== 'diarias') return true;
                return di.fase !== fase || diPronto === fase;
            },
            diariasMarcarPronta(fase) {
                if (modoBase() !== 'diarias' || di.fase !== fase || !DIARIAS_FASES.includes(fase)) return false;
                if (diPronto !== fase) {
                    diPronto = fase;
                    api.log('Diárias · na Praça · iniciando ' + (DIARIAS_NOMES[fase] || fase));
                }
                return true;
            },
            diariasConcluir(fase, motivo = '') {
                if (modoBase() !== 'diarias' || di.fase !== fase || !DIARIAS_FASES.includes(fase)) return false;
                const proxima = fase === 'pesca' ? 'dungeon' : fase === 'dungeon' ? 'pepita' : 'fim';
                const limpo = String(motivo || '').trim().replace(/[.]$/, '');
                di.fase = proxima; diPronto = ''; salvarDi(); geracao++;
                api.log('Diárias · ' + DIARIAS_NOMES[fase] + ' concluída' + (limpo ? ' · ' + limpo : '') +
                    (proxima === 'fim' ? '' : ' · próxima: ' + DIARIAS_NOMES[proxima]));
                if (proxima === 'fim') {
                    const detalhe = 'Pescaria, Dungeon e pepitas do dia concluídas.' + (limpo ? '\n' + limpo : '');
                    try { core?.notificar?.('ARC: rotina diária encerrada', detalhe, 'white_check_mark', 4); } catch (_) {}
                    try { storage.setItem(DIARIAS_AGENDA_KEY, JSON.stringify({ dia: diaBrasilia() })); } catch (_) {}
                    const anterior = api.restaurarDiariasAgendadas();
                    if (anterior) {
                        const nome = MODOS[anterior.modo] || anterior.modo;
                        api.status('Diárias concluídas · voltando para ' + nome);
                    } else {
                        api.status('Diárias concluídas');
                        api.pausar();
                    }
                } else {
                    api.status('Diárias · próxima: ' + DIARIAS_NOMES[proxima]);
                }
                return true;
            },
            diariasAgendaHoje() {
                try { return (JSON.parse(storage.getItem(DIARIAS_AGENDA_KEY) || '{}') || {}).dia === diaBrasilia(); } catch (_) { return false; }
            },
            diariasAgendaEmCurso() {
                try { return !!storage.getItem(DIARIAS_ANTES_KEY); } catch (_) { return false; }
            },
            diariasVoltando: () => diariasVoltando,
            iniciarDiariasAgendadas(hora = '') {
                if (modoBase() === 'diarias') return false;
                const dia = diaBrasilia();
                try {
                    storage.setItem(DIARIAS_ANTES_KEY, JSON.stringify(config));
                    storage.setItem(DIARIAS_AGENDA_KEY, JSON.stringify({ dia }));
                    storage.setItem(DIARIAS_KEY, JSON.stringify({ dia, fase: 'pesca' }));
                    storage.setItem(DIARIAS_RETOMAR_KEY, '1');
                    storage.setItem(CHAVE, JSON.stringify(normalizarConfig({ ...config, modo: 'diarias' })));
                } catch (_) { return false; }
                const anterior = MODOS[config.modo] || config.modo;
                api.log('Diárias agendadas' + (hora ? ' (' + hora + ')' : '') + ' · pausando ' + anterior + ' para rodar pesca, dungeon e pepitas');
                return true;
            },
            restaurarDiariasAgendadas() {
                let antes = null;
                try { antes = JSON.parse(storage.getItem(DIARIAS_ANTES_KEY) || 'null'); } catch (_) {}
                if (!antes || typeof antes !== 'object') return null;
                try {
                    storage.removeItem?.(DIARIAS_ANTES_KEY);
                    storage.removeItem?.(DIARIAS_KEY);
                    const restaurado = normalizarConfig({
                        ...antes,
                        diariasAgendaAtiva: config.diariasAgendaAtiva,
                        diariasAgendaHora: config.diariasAgendaHora,
                    });
                    storage.setItem(CHAVE, JSON.stringify(restaurado));
                    storage.setItem(DIARIAS_RETOMAR_KEY, '1');
                    diariasVoltando = true;
                    const nome = MODOS[restaurado.modo] || restaurado.modo;
                    api.log('Diárias · rotina encerrada; voltando à função anterior (' + nome + ')');
                    timer(() => { try { api.aoVoltarDiarias?.(); } catch (_) {} }, 700);
                    return restaurado;
                } catch (_) { return null; }
            },
            tickDiariasAgenda(agora = new Date()) {
                if (!config.diariasAgendaAtiva || !HORA_RE.test(config.diariasAgendaHora || '')) return false;
                if (modoBase() === 'diarias') return false;
                if (modoBase() === 'dgGrupo' && api.dgGrupoAgendaEmCurso?.()) return false;
                if (api.diariasAgendaHoje()) return false;
                if (!core?.cfg?.ligado) return false;
                if (minutosBrasilia(agora) < minuto(config.diariasAgendaHora)) return false;
                if (api.emEncontro() || core.bloqueado()) {
                    api.status('Diárias agendadas · aguardando um ponto seguro');
                    return false;
                }
                return api.iniciarDiariasAgendadas(config.diariasAgendaHora);
            },
            dgGrupoAgendaHoje() {
                try { return (JSON.parse(storage.getItem(DG_GRUPO_AGENDA_KEY) || '{}') || {}).dia === diaBrasilia(); } catch (_) { return false; }
            },
            dgGrupoAgendaEmCurso() {
                const x = lerDgGrupoExec();
                return !!(x && Number(x.feitas || 0) < Number(x.meta || 0));
            },
            dgGrupoAgendaProntaParaVoltar() {
                const x = lerDgGrupoExec();
                return !!(x && Number(x.feitas || 0) >= Number(x.meta || 0));
            },
            dgGrupoAgendaFeitas() { const x = lerDgGrupoExec(); return x ? Number(x.feitas || 0) : 0; },
            dgGrupoAgendaMeta() { const x = lerDgGrupoExec(); return x ? Number(x.meta || 0) : 0; },
            dgGrupoVoltando: () => dgGrupoVoltando,
            iniciarDgGrupoAgendada(hora = '') {
                if (modoBase() === 'dgGrupo') return false;
                const dia = diaBrasilia();
                const vezes = Math.max(1, Math.min(20, Math.trunc(Number(config.dgGrupoAgendaVezes) || 1)));
                try {
                    storage.setItem(DG_GRUPO_ANTES_KEY, JSON.stringify(config));
                    storage.setItem(DG_GRUPO_AGENDA_KEY, JSON.stringify({ dia }));
                    storage.setItem(DG_GRUPO_EXEC_KEY, JSON.stringify({ dia, meta: vezes, feitas: 0 }));
                    storage.setItem(DG_GRUPO_RETOMAR_KEY, '1');
                    storage.setItem(CHAVE, JSON.stringify(normalizarConfig({ ...config, modo: 'dgGrupo' })));
                } catch (_) { return false; }
                const anterior = MODOS[config.modo] || config.modo;
                api.log('DG em Grupo agendada' + (hora ? ' (' + hora + ')' : '') + ' · pausando ' + anterior + ' para rodar ' + vezes + ' DG(s) completa(s)');
                return true;
            },
            dgGrupoAgendaVitoria() {
                const x = lerDgGrupoExec();
                if (!x || Number(x.feitas || 0) >= Number(x.meta || 0)) return false;
                x.feitas = Number(x.feitas || 0) + 1;
                try { storage.setItem(DG_GRUPO_EXEC_KEY, JSON.stringify(x)); } catch (_) {}
                if (x.feitas >= Number(x.meta || 0)) {
                    api.log('DG em Grupo agendada · ' + x.feitas + '/' + x.meta + ' completa(s)');
                    api.status('DG em Grupo agendada · concluída · voltando à função anterior');
                } else {
                    api.log('DG em Grupo agendada · ' + x.feitas + '/' + x.meta + ' completa(s)');
                }
                return true;
            },
            restaurarDgGrupoAgendada() {
                let antes = null;
                try { antes = JSON.parse(storage.getItem(DG_GRUPO_ANTES_KEY) || 'null'); } catch (_) {}
                if (!antes || typeof antes !== 'object') return null;
                try {
                    storage.removeItem?.(DG_GRUPO_ANTES_KEY);
                    storage.removeItem?.(DG_GRUPO_EXEC_KEY);
                    const restaurado = normalizarConfig({
                        ...antes,
                        dgGrupoAgendaAtiva: config.dgGrupoAgendaAtiva,
                        dgGrupoAgendaHora: config.dgGrupoAgendaHora,
                        dgGrupoAgendaVezes: config.dgGrupoAgendaVezes,
                    });
                    storage.setItem(CHAVE, JSON.stringify(restaurado));
                    storage.setItem(DG_GRUPO_RETOMAR_KEY, '1');
                    dgGrupoVoltando = true;
                    const nome = MODOS[restaurado.modo] || restaurado.modo;
                    api.log('DG em Grupo agendada encerrada; voltando à função anterior (' + nome + ')');
                    timer(() => { try { api.aoVoltarDgGrupo?.(); } catch (_) {} }, 700);
                    return restaurado;
                } catch (_) { return null; }
            },
            tickDgGrupoAgenda(agora = new Date()) {
                if (!config.dgGrupoAgendaAtiva || !HORA_RE.test(config.dgGrupoAgendaHora || '')) return false;
                if (modoBase() === 'dgGrupo') return false;
                if (modoBase() === 'diarias' && api.diariasAgendaEmCurso?.()) return false;
                if (api.dgGrupoAgendaHoje()) return false;
                if (!core?.cfg?.ligado) return false;
                if (minutosBrasilia(agora) < minuto(config.dgGrupoAgendaHora)) return false;
                if (api.emEncontro() || core.bloqueado()) {
                    api.status('DG em Grupo agendada · aguardando um ponto seguro');
                    return false;
                }
                return api.iniciarDgGrupoAgendada(config.dgGrupoAgendaHora);
            },
            pepitasHoje() {
                try {
                    const nick = String(globalThis.ArcChar?.get?.()?.nick || globalThis.ARC_PLAZA?.me?.()?.nick || '').trim().toLowerCase() || '?';
                    const v = JSON.parse(storage.getItem('arc_pepitas_dia') || '{}') || {};
                    const r = v[nick], d = diaBrasilia();
                    return r && r.dia === d ? { n: Math.max(0, Math.trunc(+r.n || 0)), cheio: r.cheio === true } : { n: 0, cheio: false };
                } catch (_) { return { n: 0, cheio: false }; }
            },
            chefesXPForaPepitaEmCurso() { try { return !!storage.getItem(CHEFES_PEPITA_ANTES_KEY); } catch (_) { return false; } },
            iniciarChefesXPPepita() {
                if (modoBase() !== 'chefesXP') return false;
                try {
                    storage.setItem(CHEFES_PEPITA_ANTES_KEY, JSON.stringify(config));
                    storage.setItem(CHEFES_PEPITA_RETOMAR_KEY, '1');
                    pp.fase = 'mina'; pp.fimPesca = 0; salvarPp();
                    storage.setItem(CHAVE, JSON.stringify(normalizarConfig({ ...config, modo: 'pepita' })));
                } catch (_) { return false; }
                api.log('Chefes + Upar · fora do horário dos chefes · indo minerar pepitas (limite diário ainda não concluído)');
                return true;
            },
            restaurarChefesXPPepita(motivo = '') {
                let antes = null;
                try { antes = JSON.parse(storage.getItem(CHEFES_PEPITA_ANTES_KEY) || 'null'); } catch (_) {}
                if (!antes || typeof antes !== 'object') return null;
                try {
                    storage.removeItem?.(CHEFES_PEPITA_ANTES_KEY);
                    const restaurado = normalizarConfig(antes);
                    storage.setItem(CHAVE, JSON.stringify(restaurado));
                    storage.setItem(CHEFES_PEPITA_RETOMAR_KEY, '1');
                    api.log('Chefes + Upar · voltando para os chefes' + (motivo ? ' · ' + motivo : ''));
                    return restaurado;
                } catch (_) { return null; }
            },
            tickChefesXPPepita(agora = new Date()) {
                try {
                    if (modoBase() === 'chefesXP') {
                        if (!config.chefesXPForaPepita || !core?.cfg?.ligado) return '';
                        if (procurarChefesAgoraEm(config, agora)) return '';
                        if (api.emEncontro() || core.bloqueado?.()) return '';
                        const p = api.pepitasHoje();
                        if (p.n >= 10 || p.cheio) return '';
                        return api.iniciarChefesXPPepita() ? 'iniciar' : '';
                    }
                    if (modoBase() === 'pepita' && api.chefesXPForaPepitaEmCurso()) {
                        const janelaAberta = procurarChefesAgoraEm(config, agora);
                        const p = api.pepitasHoje();
                        const concluiu = p.n >= 10 || p.cheio;
                        if (janelaAberta || concluiu) {
                            const motivo = janelaAberta ? 'janela dos chefes aberta' : 'pepitas do dia concluídas';
                            return api.restaurarChefesXPPepita(motivo) ? 'restaurar' : '';
                        }
                    }
                } catch (_) {}
                return '';
            },
            diariasReiniciar() {
                if (modoBase() !== 'diarias') return false;
                di = { dia: diaBrasilia(), fase: 'pesca' }; diPronto = ''; salvarDi(); geracao++;
                api.log('Diárias · reiniciando a rotina do dia pela Pescaria');
                return true;
            },
            farmPocoesAtiva: () => farmPocoes,
            farmPocoesForcado: () => farmForcado,
            // 3.43.14: o farm forçado sobe para o mapa do nível atual quando o personagem passa da faixa; a meta continua.
            atualizarFarmPocoesMapa(mapa, nome) {
                if (!farmForcado || !mapa || String(mapa) === farmForcado.mapa) return false;
                farmForcado = { ...farmForcado, mapa: String(mapa), nome: String(nome || mapa) };
                try { storage.setItem(FARM_KEY, JSON.stringify({ ativo: true, forcado: farmForcado })); } catch (_) {}
                api.log(`Farm de poções: mapa do farm atualizado para ${farmForcado.nome}`);
                return true;
            },
            // forcado: {mapa, nome, alvo}. Usado quando falta ouro para comprar poções.
            // Vale em qualquer modo exceto Sobrevivência, mesmo com a função Farmar poções desligada.
            iniciarFarmPocoes(opcoes = {}) {
                const forcado = opcoes.forcado ? { mapa: String(opcoes.mapa || ''), nome: String(opcoes.nome || opcoes.mapa || ''), alvo: Math.max(50, Math.min(500, Math.trunc(Number(opcoes.alvo) || 250))) } : null;
                if (config.modo === 'sobrevivencia' || !core?.cfg.ligado) return false;
                if (atividade() === 'evento' || (forcado ? !forcado.mapa : (['chefesXP', 'chefesMineracao', 'chefesPesca'].includes(atividade()) || modoBase() === 'chefesDungeon' || modoBase() === 'diarias' || !core.cfg.farmarPocoes))) return false;
                if (farmPocoes) return true;
                farmPocoes = true; farmForcado = forcado; geracao++;
                storage.setItem(FARM_KEY, JSON.stringify({ ativo: true, forcado }));
                api.log(forcado
                    ? `Sem ouro para poções: farm automático em ${forcado.nome} até ${forcado.alvo} de cada. Chefes pausados até lá.`
                    : 'Farm de poções iniciado; a atividade anterior será retomada em 500/500/500.');
                return true;
            },
            concluirFarmPocoes(motivo = 'Farm de poções concluído; retomando a atividade anterior.') {
                if (!farmPocoes) return false;
                farmPocoes = false; farmForcado = null; geracao++;
                storage.removeItem?.(FARM_KEY);
                api.log(motivo);
                return true;
            },
            registrarCore(valor) { core = valor; ligadoAnterior = !!core.cfg.ligado; },
            registrar(modo, motor) { motores[modo] = motor; },
            get core() { return core; },
            enabled(modos) {
                return !!core?.cfg.ligado && (Array.isArray(modos) ? modos : [modos]).includes(atividade());
            },
            canAct(modos) { return api.enabled(modos) && !core.bloqueado(); },
            sync() {
                const ligado = !!core?.cfg.ligado;
                if (ligado !== ligadoAnterior) {
                    ligadoAnterior = ligado; geracao++;
                    if (!ligado) motores[atividade()]?.parar?.();
                    else api.aoLigar?.();
                }
            },
            esperar(ms, modos, permitirOcupado = false) {
                const inicio = geracao;
                return new Promise((resolve, reject) => timer(() => {
                    if (inicio !== geracao || !(permitirOcupado ? api.enabled(modos) : api.canAct(modos))) {
                        const erro = new Error('Modo pausado'); erro.name = 'ArcPausa'; reject(erro);
                    } else resolve();
                }, ms));
            },
            pausar(motivo) { core?.pausar(); api.sync(); if (motivo) api.log(motivo); },
            status(mensagem) { core?.status(mensagem); },
            log(mensagem) { core?.log(mensagem); },
            // 3.43.33: skills também no Evento; a escolha de quais atalhos usar vem da barra do jogo.
            atacar() { if (core?.cfg.usarSkills && core.cfg.ligado && !core.bloqueado()) core.atacar(); },
            manutencao() { return atividade() !== 'evento' && !!core?.manutencao(); },
            emEncontro() { return ['globais', 'chefesXP', 'chefesMineracao', 'chefesPesca', 'evento'].includes(atividade()) ? !!core?.emEncontro() : !!motores[atividade()]?.emEncontro?.(); },
            ativarPontosManuais() {
                // Revoga o gasto inclusive para rotinas que já passaram por um await.
                config.presetFarm = 'manual';
                storage.setItem(CHAVE, JSON.stringify(config));
            },
            salvar(valor) {
                const bruto = { ...config, ...valor };
                // Compatibilidade: quem salva só chefesInicio/chefesFim (sem a lista nova) reescreve a faixa única.
                if (!('chefesFaixas' in valor) && ('chefesInicio' in valor || 'chefesFim' in valor)) delete bruto.chefesFaixas;
                const proxima = normalizarConfig(bruto);
                if (['dungeon', 'diarias'].includes(proxima.modo) && !motores.dungeon?.dungeons?.some(d => d.id === proxima.dungeon)) {
                    throw new Error('Escolha uma dungeon já mapeada. Aguarde o jogo carregar.');
                }
                if (api.emEncontro()) throw new Error('Saia da luta antes de trocar o modo.');
                api.pausar();
                farmPocoes = false; farmForcado = null; storage.removeItem?.(FARM_KEY);
                dg.fase = 'globais'; salvarDg();
                pp.fase = 'mina'; pp.fimPesca = 0; salvarPp();
                di = { dia: diaBrasilia(), fase: 'pesca' }; diPronto = ''; salvarDi();
                buildFallback1 = false; ultimaAtividadeBuild = '';
                if ('modo' in valor) { try { storage.removeItem?.(DIARIAS_ANTES_KEY); } catch (_) {} }
                // O recarregamento descarta rotas e tarefas pendentes do modo anterior.
                storage.setItem(CHAVE, JSON.stringify(proxima));
                return proxima;
            },
            selecionarMapa(mapas, nivel) { return selecionarMapa(mapas, nivel, config); },
            chefesMapaHoje() { return sincronizarDia().chefesMapa || 0; },
            limiteMapaAtingido() { return config.limiteMapa > 0 && api.chefesMapaHoje() >= config.limiteMapa; },
            registrarChefeMapa(nome) {
                sincronizarDia(); diario.chefesMapa = (diario.chefesMapa || 0) + 1; salvarDia();
                api.log(`Chefe de mapa ${nome || ''}: ${diario.chefesMapa}/${config.limiteMapa || '∞'} hoje`);
                if (api.limiteMapaAtingido()) api.pausar('Limite diário de chefes de mapa atingido; reinicia à meia-noite de Brasília.');
            },
            buildNecessaria(modo = atividade()) {
                if (modoBase() === 'chefesDungeon' && ['globais', 'dungeon'].includes(modo)) return config.builds.chefesDungeon || 1;
                return config.builds[modo] || 1;
            },
            prepararModo() {
                if (atividade() === 'sobrevivencia' || !core?.garantirBuild) return true;
                const at = atividade();
                if (at !== ultimaAtividadeBuild) { ultimaAtividadeBuild = at; buildFallback1 = false; }
                let necessaria = api.buildNecessaria();
                if (['dungeon', 'dgGrupo'].includes(at) && buildFallback1) necessaria = 1;
                const atual = core.buildAtiva?.();
                // 3.43.163: Build 2 (DG + Pescaria) pode estar sem habilidades ativas enquanto os
                // pontos foram todos para Joalheiro/Pescador. Na Dungeon isso deixava o herói parado
                // em "lutando" por falta de dano; usa a Build 1 de combate até a Build 2 ter skills.
                if (['dungeon', 'dgGrupo'].includes(at) && !buildFallback1 && necessaria !== 1 && atual === necessaria) {
                    let temSkill = true;
                    try { temSkill = document.querySelectorAll('button.rcb-sk:not(.vazio)').length > 0; } catch (_) {}
                    if (!temSkill) {
                        buildFallback1 = true; necessaria = 1;
                        api.log((at === 'dgGrupo' ? 'DG em Grupo' : 'Dungeon') + ' · Build ' + api.buildNecessaria() + ' sem habilidades na barra; usando Build 1.');
                    }
                }
                if (atual === necessaria) return true;
                // 3.43.41: recarregar a página (F5) apaga a build lida (null). Se já estiver na
                // arena/luta, não dá para abrir Habilidades para confirmar: segue com a build atual
                // em vez de pausar o bot com "Troque para Build N" e deixá-lo desligado.
                if (atual == null && api.emEncontro()) return true;
                if (api.emEncontro()) {
                    api.pausar(`Troque para Build ${necessaria} antes de continuar.`);
                    return false;
                }
                return core.garantirBuild(necessaria);
            },
            prepararColeta() { return core?.prepararPesca ? core.prepararPesca() : true; },
        };
        return api;
    }
    // Chefes + Dungeon: 'chefe' espera favorito vivo ou que nasce em até 3 min; senão 'dungeon'.
    const JANELA_CHEFE_MS = 180000;
    function decidirChefesDungeon(agenda, t = Date.now()) {
        if (!agenda?.pronta) return { acao: 'consultar' };
        const chefes = Array.isArray(agenda.chefes) ? agenda.chefes : [];
        const vivo = chefes.find(c => c.vivo);
        if (vivo) return { acao: 'chefe', chefe: vivo, motivo: vivo.nome + ' está vivo' };
        const proximos = chefes.filter(c => Number.isFinite(c.proximoEm)).sort((a, b) => a.proximoEm - b.proximoEm);
        const p = proximos[0];
        if (p && p.proximoEm - t <= JANELA_CHEFE_MS) return { acao: 'chefe', chefe: p, motivo: p.nome + ' nasce em ' + Math.max(0, Math.ceil((p.proximoEm - t) / 60000)) + ' min' };
        return { acao: 'dungeon', chefe: p || null, motivo: p ? 'próximo favorito ' + p.nome + ' em ' + Math.ceil((p.proximoEm - t) / 60000) + ' min' : 'nenhum favorito com horário' };
    }
    return { criarRuntime, normalizarConfig, selecionarMapa, diaBrasilia, minutosBrasilia, dentroJanelaChefes, chefeNaJanelaChefes, procurarChefesAgoraEm, gerarFaixasChefesDinamicas, dentroFaixasChefes, normalizarFaixasChefes, normalizarChefesPorBoss, nomeChefeNormal, decidirChefesDungeon, JANELA_CHEFE_MS, CHAVE, DIA_KEY, FARM_KEY, DG_KEY, DIARIAS_KEY, MODOS };
});
