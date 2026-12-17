(function (factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else setTimeout(() => api.iniciar(document, globalThis.ARCCompletoRuntime), 0);
})(function () {
    'use strict';
    function processarTexto(texto, cfg = {}, nick = '') {
        const t = String(texto || '').replace(/\s+/g, ' ').trim();
        if (!t) return null;
        const escapado = String(nick || '').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const proprio = /\bVocê\s+(?:ganhou|recebeu|coletou|obteve|pegou|adquiriu|vendeu)/i.test(t) ||
            (escapado && new RegExp('(?:^|\\s)' + escapado + '\\s+(?:ganhou|recebeu|coletou|obteve|pegou|adquiriu|vendeu)', 'i').test(t));
        if (!proprio) return null;
        const leilao = /leil[aã]o|valtor/i.test(t), venda = /vend(?:eu|ido|ida|a conclu)/i.test(t), anuncio = /anunci/i.test(t);
        if (cfg.avisarVendaLeilao !== false && leilao && venda && !anuncio) {
            return { tipo: 'venda', titulo: 'ARC: venda no leilão', corpo: t, tags: 'moneybag', prioridade: 4 };
        }
        const ganho = /ganhou|recebeu|coletou|obteve|pegou|adquiriu/i.test(t);
        if (cfg.avisarEssencia !== false && /ess[eê]ncia/i.test(t) && ganho) {
            return { tipo: 'essencia', titulo: 'ARC: essência coletada', corpo: t, tags: 'gem', prioridade: 4 };
        }
        return null;
    }
    function iniciar(doc, runtime) {
        if (!runtime?.core || doc.querySelector('#arc-notificacoes-ativas')) return;
        const marca = doc.createElement('span'); marca.id = 'arc-notificacoes-ativas'; marca.hidden = true; doc.body.appendChild(marca);
        const vistas = new WeakSet();
        let aquecendo = true;
        function varrer() {
            for (const m of doc.querySelectorAll('.fc-msg.sys')) {
                if (vistas.has(m)) continue;
                vistas.add(m);
                const evento = processarTexto(m.textContent, runtime.core.cfg, doc.querySelector('.rpv-nome')?.textContent || '');
                if (!evento) continue;
                if (!aquecendo) {
                    runtime.log(evento.corpo);
                    runtime.core.notificar?.(evento.titulo, evento.corpo, evento.tags, evento.prioridade);
                }
            }
            aquecendo = false;
        }
        varrer(); setInterval(varrer, 1000);
    }
    return { processarTexto, iniciar };
});
