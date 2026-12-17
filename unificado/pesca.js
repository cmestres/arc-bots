(function (factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else setTimeout(() => api.iniciar(document, globalThis.ARCCompletoRuntime), 0);
})(function () {
    'use strict';
    function dentroDaZona(leitura) {
        return !!leitura && Array.isArray(leitura.zona) && leitura.agulha >= leitura.zona[0] && leitura.agulha <= leitura.zona[0] + leitura.zona[1];
    }
    function criarPesca({ runtime, doc, getMapa, getVT, getSala, getMinhocas = () => undefined, now = () => Date.now() }) {
        let leitura = null, indice = 1, preparado = false, ultimaEntrada = 0, ultimaAcao = 0, ultimaTrocaIsca = 0, fisgouEm = 0, faseAnterior = '';
        const mapa = () => getMapa();
        const vt = () => getVT();
        const hud = () => doc.querySelector('#pescaHud');
        const nota = () => doc.querySelector('#pescaHud .ph-nota')?.textContent || '';
        const acaoTexto = () => doc.querySelector('#pescaHud .ph-acao')?.textContent || '';
        function garantirIsca10x() {
            const botao = doc.querySelector('#pescaHud .ph-isca[data-n="10"]');
            if (!botao) return false;
            if (botao.classList.contains('on')) return true;
            const agora = now();
            if (!botao.disabled && agora - ultimaTrocaIsca >= 500) { ultimaTrocaIsca = agora; botao.click(); }
            return false;
        }
        function instalarHook() {
            const p = vt()?.pesca;
            if (!p || p.__arcCompletoHook) return;
            const original = p.barra;
            p.__arcCompletoHook = true;
            p.barra = function (valor) { leitura = valor; return original(valor); };
        }
        function entrar() {
            const sim = doc.querySelector('#cfmYes');
            if (sim?.offsetParent && /Enseada dos Pescadores/i.test(doc.querySelector('.mkt-confirm-txt')?.textContent || '')) { sim.click(); return; }
            const menu = doc.querySelector('.rtp-menu'), pesca = doc.querySelector('.rtp-pesca');
            if (pesca && !pesca.offsetParent) menu?.click();
            else pesca?.click();
        }
        function parar() {
            if (mapa()?.ativa()) mapa().para('pausado');
            preparado = false; faseAnterior = ''; leitura = null;
        }
        function tick() {
            if (!runtime.canAct('pesca')) { if (mapa()?.ativa()) parar(); return; }
            const sala = getSala(), vtAtual = vt();
            if (!vtAtual) return;
            const aviso = nota();
            if (/mochila cheia|sem minhocas|pesca foi bloqueada/i.test(aviso)) {
                runtime.pausar(aviso); parar(); return;
            }
            doc.querySelector('#cupBox .cup-x')?.click();
            if (!preparado) {
                if (!runtime.prepararColeta()) { runtime.status('Confirmando que a Caçada parou'); return; }
                if (!runtime.prepararModo()) { runtime.status(`Trocando para Build ${runtime.buildNecessaria()}`); return; }
                preparado = true;
            }
            if (doc.querySelector('#vtCampo')?.contentWindow?.VT_MAPA?.nome !== 'pescaria') {
                const agora = now();
                if (agora - ultimaEntrada > 2000) { ultimaEntrada = agora; runtime.status('Abrindo Menu → Pescaria'); entrar(); }
                return;
            }
            if (!sala) { runtime.status('Carregando os pesqueiros da Enseada'); return; }
            try {
                const minhocas = getMinhocas();
                if (typeof minhocas === 'number' && minhocas <= 0) { runtime.pausar('Sem minhocas para pescar.'); parar(); return; }
            } catch (_) {}
            instalarHook();
            const pesqueiros = sala.pesqueiros || [];
            if (!pesqueiros.length) { runtime.pausar('Nenhum pesqueiro disponível.'); return; }
            indice = ((indice % pesqueiros.length) + pesqueiros.length) % pesqueiros.length;
            if (!mapa()?.ativa()) {
                const alvo = pesqueiros[indice];
                if (!mapa()?.comeca(indice, alvo.nome)) return;
                leitura = null; faseAnterior = ''; ultimaAcao = now();
                runtime.status('Pescaria: ' + alvo.nome); return;
            }
            if (/Você já pescou os peixes daqui/i.test(aviso)) {
                mapa().para('ponto_vazio'); indice = (indice + 1) % pesqueiros.length; preparado = true; return;
            }
            const acao = acaoTexto(), agora = now();
            if (acao.includes('Lançar') && !garantirIsca10x()) { runtime.status('Pescaria: selecionando isca 10x'); return; }
            if (acao.includes('FISGAR')) {
                if (faseAnterior !== 'mordida') { mapa().acao(); fisgouEm = agora; faseAnterior = 'mordida'; }
                return;
            }
            if (acao.includes('PUXAR')) {
                faseAnterior = 'puxar';
                if (agora - fisgouEm >= 360 && dentroDaZona(leitura) && agora - ultimaAcao > 250) {
                    ultimaAcao = agora; mapa().acao();
                }
                return;
            }
            const esperaRetry = /Calma/i.test(aviso) ? 30000 : 2500;
            if (acao.includes('Lançar') && agora - ultimaAcao > esperaRetry) {
                ultimaAcao = agora; faseAnterior = ''; mapa().acao(); return;
            }
            faseAnterior = acao.includes('…') ? faseAnterior : '';
        }
        return {
            tick, parar,
            emEncontro() { return !!mapa()?.ativa() && !acaoTexto().includes('Lançar'); },
            resumo() { return doc.querySelector('#pescaHud .ph-tally')?.textContent || nota() || 'aguardando'; },
        };
    }
    function iniciar(doc, runtime) {
        if (!runtime?.core || runtime.motores.pesca) return;
        const jogo = typeof unsafeWindow !== 'undefined' ? unsafeWindow : globalThis;
        const motor = criarPesca({ runtime, doc,
            getMapa: () => jogo.ARC_PESCA_MAPA,
            getVT: () => doc.querySelector('#vtCampo')?.contentWindow?.VT_MP,
            getSala: () => jogo.ARC_PESCARIA,
            getMinhocas: () => jogo.ArcChar?.countItems?.('minhoca'),
        });
        runtime.registrar('pesca', motor);
        setInterval(motor.tick, 40);
    }
    return { criarPesca, dentroDaZona, iniciar };
});
