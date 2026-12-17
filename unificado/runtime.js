(function (factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else globalThis.ARCCompletoRuntime = api.criarRuntime({ storage: localStorage });
})(function () {
    'use strict';
    const CHAVE = 'arcCompletoModosV1';
    const MODOS = { globais: 'Chefes globais', upar: 'Upar', dungeon: 'Dungeon', mapa: 'Chefes de mapa' };
    function normalizarConfig(valor = {}) {
        return {
            modo: Object.hasOwn(MODOS, valor.modo) ? valor.modo : 'globais',
            dungeon: String(valor.dungeon || 'fornalha'),
            mapa: String(valor.mapa || ''),
            anteriores: Math.max(0, Math.min(99, Math.trunc(Number(valor.anteriores) || 0))),
            pararReliquia: valor.pararReliquia !== false,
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
        const motores = {};
        let core = null, geracao = 0, ligadoAnterior = false;
        const api = {
            config, MODOS, motores,
            registrarCore(valor) { core = valor; ligadoAnterior = !!core.cfg.ligado; },
            registrar(modo, motor) { motores[modo] = motor; },
            get core() { return core; },
            enabled(modos) {
                return !!core?.cfg.ligado && (Array.isArray(modos) ? modos : [modos]).includes(config.modo);
            },
            canAct(modos) { return api.enabled(modos) && !core.bloqueado(); },
            sync() {
                const ligado = !!core?.cfg.ligado;
                if (ligado !== ligadoAnterior) {
                    ligadoAnterior = ligado; geracao++;
                    if (!ligado) motores[config.modo]?.parar?.();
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
            emEncontro() { return config.modo === 'globais' ? !!core?.emEncontro() : !!motores[config.modo]?.emEncontro?.(); },
            salvar(valor) {
                const proxima = normalizarConfig(valor);
                if (proxima.modo === 'dungeon' && !motores.dungeon?.dungeons?.some(d => d.id === proxima.dungeon)) {
                    throw new Error('Escolha uma dungeon já mapeada. Aguarde o jogo carregar.');
                }
                if (api.emEncontro()) throw new Error('Saia da luta antes de trocar o modo.');
                api.pausar();
                // O recarregamento descarta rotas e tarefas pendentes do modo anterior.
                storage.setItem(CHAVE, JSON.stringify(proxima));
                return proxima;
            },
            selecionarMapa(mapas, nivel) { return selecionarMapa(mapas, nivel, config); },
        };
        return api;
    }
    return { criarRuntime, normalizarConfig, selecionarMapa, CHAVE, MODOS };
});
