(function (factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else globalThis.ARCCompletoRuntime = api.criarRuntime({ storage: localStorage });
})(function () {
    'use strict';
    const CHAVE = 'arcCompletoModosV1';
    const DIA_KEY = 'arcCompletoDiarioV1';
    const FARM_KEY = 'arcCompletoFarmPocoesV1';
    const MODOS = { globais: 'Chefes globais', chefesXP: 'Chefes + Upar', chefesMineracao: 'Chefes + Mineração', chefesPesca: 'Chefes + Pescaria', upar: 'Upar', sobrevivencia: 'Sobrevivência', pocoes: 'Farmar poções', dungeon: 'Dungeon', mapa: 'Chefes de mapa', pesca: 'Pescaria', mineracao: 'Mineração', rotina: 'Rotina completa' };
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
    function modoAgenda(config, data = new Date()) {
        if (!config.agendaAtiva) return config.modo === 'rotina' ? config.rotinaAtividade : config.modo;
        const agora = minutosBrasilia(data), inicio = minuto(config.agendaInicio), fim = minuto(config.agendaFim);
        const dentro = inicio === fim || (inicio < fim ? agora >= inicio && agora < fim : agora >= inicio || agora < fim);
        return dentro ? config.agendaModo : config.agendaFora;
    }
    function normalizarConfig(valor = {}) {
        return {
            modo: valor.modo !== 'pocoes' && Object.hasOwn(MODOS, valor.modo) ? valor.modo : 'globais',
            rotinaAtividade: Object.hasOwn(MODOS, valor.rotinaAtividade) && !['rotina', 'pocoes', 'sobrevivencia'].includes(valor.rotinaAtividade) ? valor.rotinaAtividade : 'globais',
            dungeon: String(valor.dungeon || 'fornalha'),
            mapa: String(valor.mapa || ''),
            campos: Object.fromEntries(['upar','chefesXP'].map(modo => [modo, {
                modo: valor.campos?.[modo]?.modo === 'fixo' ? 'fixo' : 'automatico',
                mapa: String(valor.campos?.[modo]?.mapa || ''),
            }])),
            anteriores: Math.max(0, Math.min(99, Math.trunc(Number(valor.anteriores) || 0))),
            pararReliquia: valor.pararReliquia !== false,
            limiteMapa: Math.max(0, Math.min(9999, Math.trunc(Number(valor.limiteMapa) || 0))),
            presetFarm: ['farm','skills','manual','joias','pvp'].includes(valor.presetFarm) ? valor.presetFarm : 'manual',
            grupo: valor.grupo !== false,
            ptFixa: valor.ptFixa === true,
            criarGrupo: valor.criarGrupo !== false,
            trocarServidor: valor.trocarServidor !== false,
            combateCampo: valor.combateCampo !== false,
            consertarPicareta: valor.consertarPicareta === true && Number.isSafeInteger(valor.tetoConserto) && valor.tetoConserto>0,
            tetoConserto: Number.isSafeInteger(valor.tetoConserto) && valor.tetoConserto>0 ? valor.tetoConserto : 3200,
            alternarMina: valor.alternarMina !== false,
            comprarFerro: valor.comprarFerro === true,
            agendaAtiva: valor.agendaAtiva === true,
            agendaInicio: /^([01]\d|2[0-3]):[0-5]\d$/.test(valor.agendaInicio || '') ? valor.agendaInicio : '12:00',
            agendaFim: /^([01]\d|2[0-3]):[0-5]\d$/.test(valor.agendaFim || '') ? valor.agendaFim : '20:00',
            agendaModo: Object.hasOwn(MODOS, valor.agendaModo) && !['rotina', 'pocoes', 'sobrevivencia'].includes(valor.agendaModo) ? valor.agendaModo : 'globais',
            agendaFora: Object.hasOwn(MODOS, valor.agendaFora) && !['rotina', 'pocoes', 'sobrevivencia'].includes(valor.agendaFora) ? valor.agendaFora : 'upar',
            builds: Object.fromEntries(Object.keys(MODOS).map(modo => {
                const padrao = ['dungeon', 'pesca', 'mineracao'].includes(modo) ? 2 : 1;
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
        try {
            const salvoFarm = JSON.parse(storage.getItem(FARM_KEY) || 'null');
            farmPocoes = salvoFarm?.ativo === true;
            farmForcado = farmPocoes && salvoFarm?.forcado?.mapa ? salvoFarm.forcado : null;
        } catch (_) {}
        // O farm automático por falta de ouro sobrevive à recarga também nos modos combinados.
        if (config.modo === 'sobrevivencia' || (!farmForcado && ['chefesXP', 'chefesMineracao', 'chefesPesca'].includes(config.modo === 'rotina' ? config.rotinaAtividade : config.modo))) { farmPocoes = false; farmForcado = null; }
        const atividade = () => farmPocoes ? 'pocoes' : (config.modo === 'rotina' ? config.rotinaAtividade : config.modo);
        const api = {
            config, MODOS, motores, atividadeAtual: atividade, diaBrasilia,
            farmPocoesAtiva: () => farmPocoes,
            farmPocoesForcado: () => farmForcado,
            // forcado: {mapa, nome, alvo}. Usado quando falta ouro para comprar poções.
            // Vale em qualquer modo exceto Sobrevivência, mesmo com a função Farmar poções desligada.
            iniciarFarmPocoes(opcoes = {}) {
                const forcado = opcoes.forcado ? { mapa: String(opcoes.mapa || ''), nome: String(opcoes.nome || opcoes.mapa || ''), alvo: Math.max(50, Math.min(500, Math.trunc(Number(opcoes.alvo) || 250))) } : null;
                if (config.modo === 'sobrevivencia' || !core?.cfg.ligado) return false;
                if (forcado ? !forcado.mapa : (['chefesXP', 'chefesMineracao', 'chefesPesca'].includes(atividade()) || !core.cfg.farmarPocoes)) return false;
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
            atacar() { if (core?.cfg.usarSkills && core.cfg.ligado && !core.bloqueado()) core.atacar(); },
            manutencao() { return !!core?.manutencao(); },
            emEncontro() { return ['globais', 'chefesXP', 'chefesMineracao', 'chefesPesca'].includes(atividade()) ? !!core?.emEncontro() : !!motores[atividade()]?.emEncontro?.(); },
            ativarPontosManuais() {
                // Revoga o gasto inclusive para rotinas que já passaram por um await.
                config.presetFarm = 'manual';
                storage.setItem(CHAVE, JSON.stringify(config));
            },
            salvar(valor) {
                const proxima = normalizarConfig({ ...config, ...valor });
                if (proxima.modo === 'dungeon' && !motores.dungeon?.dungeons?.some(d => d.id === proxima.dungeon)) {
                    throw new Error('Escolha uma dungeon já mapeada. Aguarde o jogo carregar.');
                }
                if (api.emEncontro()) throw new Error('Saia da luta antes de trocar o modo.');
                api.pausar();
                farmPocoes = false; farmForcado = null; storage.removeItem?.(FARM_KEY);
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
            buildNecessaria(modo = atividade()) { return config.builds[modo] || 1; },
            prepararModo() {
                if (atividade() === 'sobrevivencia' || !core?.garantirBuild) return true;
                if (core.buildAtiva?.() === api.buildNecessaria()) return true;
                if (api.emEncontro()) {
                    api.pausar(`Troque para Build ${api.buildNecessaria()} antes de continuar.`);
                    return false;
                }
                return core.garantirBuild(api.buildNecessaria());
            },
            prepararColeta() { return core?.prepararPesca ? core.prepararPesca() : true; },
            resumoAgenda(data = new Date()) {
                if (config.modo !== 'rotina') return 'disponível apenas na Rotina completa';
                return config.agendaAtiva ? `${config.rotinaAtividade} · ${config.agendaInicio}–${config.agendaFim}` : 'agenda desligada';
            },
            tickAgenda(data = new Date()) {
                if (config.modo !== 'rotina' || !config.agendaAtiva || !core) return false;
                const desejado = modoAgenda(config, data);
                if (desejado === config.rotinaAtividade) return false;
                if (api.emEncontro() || core.bloqueado()) { api.status('Agenda aguardando um ponto seguro para trocar de modo'); return false; }
                return api.aoTrocarAgenda ? api.aoTrocarAgenda(desejado) : false;
            },
        };
        return api;
    }
    return { criarRuntime, normalizarConfig, selecionarMapa, diaBrasilia, minutosBrasilia, modoAgenda, CHAVE, DIA_KEY, FARM_KEY, MODOS };
});
