(function (factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else setTimeout(() => api.iniciar(document, globalThis.ARCCompletoRuntime,
        typeof unsafeWindow !== 'undefined' ? unsafeWindow : window), 0);
})(function () {
    'use strict';
    // 3.40.0: o Chrome limita uma aba escondida a um passo por minuto e o jogo praticamente para
    // (VIRUS passou a noite de 20/12 sem upar atrás de outra aba). Abas que tocam som não são limitadas,
    // então o bot toca um tom de 30 Hz quase sem volume enquanto está ligado. Testado no jogo: 7 min
    // com a aba escondida, timers a cada 1 s e o personagem upando normalmente.
    const VOLUME = 0.0005, FREQUENCIA = 30;
    const LIMITADO_MS = 10000;          // um passo de 1 s que demora mais que isso: a aba foi limitada
    const AVISO_INTERVALO_MS = 30 * 60000;

    function criar({ runtime, doc, win, agora = () => Date.now() }) {
        let ctx = null, ultimoPasso = agora(), avisadoEm = -Infinity, esperandoGesto = false, logAudio = '';
        const ligado = () => !!runtime?.core?.cfg?.ligado;
        function registrar(msg) {
            if (msg === logAudio) return;
            logAudio = msg;
            runtime?.log?.('Segundo plano · ' + msg);
        }
        function montarAudio() {
            if (ctx) return ctx;
            const AC = win?.AudioContext || win?.webkitAudioContext;
            if (!AC) { registrar('este navegador não tem áudio; a aba pode ser limitada quando ficar escondida.'); return null; }
            try {
                ctx = new AC();
                const osc = ctx.createOscillator(), ganho = ctx.createGain();
                osc.frequency.value = FREQUENCIA; ganho.gain.value = VOLUME;
                osc.connect(ganho); ganho.connect(ctx.destination); osc.start();
            } catch (e) { ctx = null; registrar('não consegui criar o áudio mudo: ' + e.message); }
            return ctx;
        }
        // Sem um clique ou tecla na página, o Chrome pode não deixar o áudio começar.
        function aoGesto() {
            esperandoGesto = false;
            for (const tipo of ['pointerdown', 'keydown']) doc.removeEventListener(tipo, aoGesto, true);
            if (ligado()) ctx?.resume?.().catch(() => {});
        }
        function pedirGesto() {
            if (esperandoGesto) return;
            esperandoGesto = true;
            for (const tipo of ['pointerdown', 'keydown']) doc.addEventListener(tipo, aoGesto, true);
            registrar('clique uma vez na página do jogo para ligar o áudio mudo que mantém a aba rodando escondida.');
        }
        function sincronizarAudio() {
            if (!ligado()) {
                if (ctx?.state === 'running') ctx.suspend?.().catch(() => {});
                return;
            }
            const c = montarAudio();
            if (!c) return;
            if (c.state === 'running') { registrar('áudio mudo ligado; a aba continua rodando mesmo escondida.'); return; }
            const r = c.resume?.();
            if (r?.then) r.then(() => { if (c.state !== 'running') pedirGesto(); else registrar('áudio mudo ligado; a aba continua rodando mesmo escondida.'); }, pedirGesto);
            else if (c.state !== 'running') pedirGesto();
        }
        function tick() {
            const t = agora(), passo = t - ultimoPasso;
            ultimoPasso = t;
            sincronizarAudio();
            if (!ligado() || passo < LIMITADO_MS || t - avisadoEm < AVISO_INTERVALO_MS) return;
            avisadoEm = t;
            const seg = Math.round(passo / 1000);
            const msg = 'O Chrome está limitando a aba do jogo (um passo levou ' + seg + ' s). Deixe a aba do jogo à frente ou clique nela uma vez para ligar o áudio mudo.';
            runtime?.log?.('Segundo plano · ' + msg);
            runtime?.core?.notificar?.('ARC: aba do jogo limitada', msg, 'warning', 4);
        }
        return { tick, sincronizarAudio, estado: () => ctx?.state || 'sem áudio' };
    }
    function iniciar(doc, runtime, win) {
        if (!runtime?.core || runtime.segundoPlano) return;
        const motor = criar({ runtime, doc, win });
        runtime.segundoPlano = motor;
        setInterval(motor.tick, 1000);
    }
    return { criar, iniciar, VOLUME, FREQUENCIA, LIMITADO_MS };
});
