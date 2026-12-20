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
    function chaveEssencia(texto) {
        const t = String(texto || '').replace(/\s+/g, ' ').trim();
        const minuto = t.match(/\b\d{1,2}:\d{2}\b/)?.[0] || '';
        const item = t.match(/Ess[eê]ncia\s+(?:d[aeo]s?\s+)?(.+?)(?=\s+(?:no\s+sorteio|na\s+mochila)|\s+x\d+\b|[.!,]|$)/i);
        if (!item) return null;
        const nome = item[1].trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const quantidade = t.match(/Ess[eê]ncia\b[^\n.!]*?\bx(\d+)\b/i)?.[1] || '1';
        return minuto + '|' + nome + '|' + quantidade;
    }
    function iniciar(doc, runtime) {
        if (!runtime?.core || doc.querySelector('#arc-notificacoes-ativas')) return;
        const marca = doc.createElement('span'); marca.id = 'arc-notificacoes-ativas'; marca.hidden = true; doc.body.appendChild(marca);
        const vistas = new WeakSet();
        const essenciasRecentes = new Map();
        const conteineres = new WeakSet();
        let aquecendo = true;
        function varrer() {
            const msgs = Array.from(doc.querySelectorAll('.fc-msg.sys'));
            // 3.38.0: uma caixa de chat nova que já chega com várias mensagens é histórico (troca de aba,
            // histórico carregado depois do início ou caixa redesenhada) e não gera aviso no celular.
            const novos = new Map();
            for (const m of msgs) {
                const pai = m.parentElement;
                if (!pai || conteineres.has(pai)) continue;
                novos.set(pai, (novos.get(pai) || 0) + (vistas.has(m) ? 0 : 1));
            }
            for (const [pai, n] of novos) {
                conteineres.add(pai);
                if (n >= 2 && !aquecendo) for (const m of pai.querySelectorAll('.fc-msg.sys')) vistas.add(m);
            }
            for (const m of msgs) {
                if (vistas.has(m)) continue;
                vistas.add(m);
                const evento = processarTexto(m.textContent, runtime.core.cfg, doc.querySelector('.rpv-nome')?.textContent || '');
                if (!evento) continue;
                if (!aquecendo) {
                    const agora = Date.now();
                    for (const [chave, em] of essenciasRecentes) if (agora - em > 120000) essenciasRecentes.delete(chave);
                    const chave = evento.tipo === 'essencia' ? chaveEssencia(evento.corpo) : null;
                    if (chave && essenciasRecentes.has(chave)) continue;
                    if (chave) essenciasRecentes.set(chave, agora);
                    runtime.log(evento.corpo);
                    runtime.core.notificar?.(evento.titulo, evento.corpo, evento.tags, evento.prioridade);
                }
            }
            aquecendo = false;
        }
        varrer(); setInterval(varrer, 1000);
    }
    return { processarTexto, chaveEssencia, iniciar };
});
