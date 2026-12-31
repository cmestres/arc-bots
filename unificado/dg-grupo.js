( function (factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else setTimeout(() => api.iniciar(document, globalThis.ARCCompletoRuntime), 0);
})(function () {
    'use strict';

    // DG em Grupo (As Seis Prisões) — 3.43.165
    // Lições da dungeon real: o Automático nativo só caça no raio curto em volta do spawn;
    // com raio amplo ele persegue as ondas, usa as skills e derrota o chefe. A barreira e a
    // votação da bênção são manuais. As poções daqui são manuais e ficam no HUD do topo.
    const RAIO_AUTO = 8000;
    const TICK_MS = 250;
    const TAMANHOS = [2, 4, 6];
    const CONVITE_RETRY_MS = 6000;
    const SALA_RETRY_MS = 1500;
    const AUTO_RETRY_MS = 1000;
    const PORTAO_RETRY_MS = 800;
    const POCAO_MS = 900;

    function normalizarNomes(valor) {
        const lista = Array.isArray(valor) ? valor : String(valor == null ? '' : valor).split(/[,;\n]+/);
        const vistos = new Set(), saida = [];
        for (const item of lista) {
            const nome = String(item == null ? '' : item).trim().slice(0, 24);
            const chave = nome.toLowerCase();
            if (!nome || vistos.has(chave)) continue;
            vistos.add(chave); saida.push(nome);
            if (saida.length >= 16) break;
        }
        return saida;
    }

    // Decide o próximo passo antes de entrar na dungeon. Em grupo, não mexe em quem já está
    // formado: só completa convites quando o líder pediu uma lista de nomes.
    function planejarGrupo(estado, cfg) {
        const eu = String(estado && estado.eu || '').trim();
        const emGrupo = !!(estado && estado.emGrupo);
        const membros = Array.isArray(estado && estado.membros) ? estado.membros : [];
        const tam = TAMANHOS.includes(Number(cfg && cfg.tam)) ? Number(cfg.tam) : 4;
        const nomes = normalizarNomes(cfg && cfg.nomes).filter(n => n.toLowerCase() !== eu.toLowerCase());
        const noGrupo = new Set(membros.map(m => String(m && m.nick || '').trim().toLowerCase()).filter(Boolean));
        const faltam = nomes.filter(n => !noGrupo.has(n.toLowerCase()));
        if (cfg && cfg.lider) {
            if (!emGrupo || faltam.length) {
                if (faltam.length) return { acao: 'convidar', alvos: faltam };
                return { acao: 'aguardar-grupo', motivo: 'sem nomes para convidar' };
            }
            if (membros.length < tam) return { acao: 'aguardar-grupo', motivo: 'grupo ' + membros.length + '/' + tam };
            return { acao: 'pronto', motivo: 'grupo formado' };
        }
        if (emGrupo) return { acao: 'pronto', motivo: 'já está em grupo' };
        if (estado && estado.convite) {
            return { acao: 'aceitar', de: String(estado.convite.from || estado.convite.leader || ''), motivo: 'convite de grupo' };
        }
        if (cfg && cfg.completo) return { acao: 'aguardar-grupo', motivo: 'aguardando a PT completa' };
        return { acao: 'aguardar-convite', motivo: 'aguardando convite do líder' };
    }

    function alvoDoPortao(etapas, estado, janela) {
        let pontos = [];
        try {
            const room = janela && janela.ARC_PLAZA && janela.ARC_PLAZA.room ? janela.ARC_PLAZA.room() : '';
            pontos = etapas && etapas.pontosMapa ? (etapas.pontosMapa(room) || []) : [];
        } catch (_) {}
        let p = Array.isArray(pontos) ? pontos.find(q => q && q.tipo === 'portao') : null;
        if (!p && etapas && Array.isArray(etapas.mapas) && estado) {
            const m = etapas.mapas[(Number(estado.etapa) || 1) - 1];
            if (m && Array.isArray(m.preso) && Number.isFinite(Number(m.preso[0]))) {
                p = { x: Number(m.preso[0]), y: 549 };
            }
        }
        if (!p || !Number.isFinite(Number(p.x)) || !Number.isFinite(Number(p.y))) return null;
        return { x: Number(p.x), y: Number(p.y) };
    }

    function limitePocao(valor, padrao) {
        const n = Number(valor);
        return valor != null && Number.isFinite(n) ? Math.max(1, Math.min(99, n)) : padrao;
    }

    function maxDoTexto(texto, padrao) {
        const s = String(texto || '').replace(/\u00a0/g, ' ');
        const m = s.match(/(\d[\d\s.,]*)\s*\/\s*(\d[\d\s.,]*)/);
        if (!m) return padrao;
        const n = Number(m[2].replace(/[^\d]/g, ''));
        return n > 0 ? n : padrao;
    }

    function textoEl(el) {
        return String((el && (el.innerText != null ? el.innerText : el.textContent)) || '').replace(/\s+/g, ' ').trim();
    }

    function visivel(el) {
        if (!el) return false;
        try {
            if (el.hidden) return false;
            if (typeof el.getClientRects === 'function') return el.getClientRects().length > 0;
            if (typeof el.getBoundingClientRect === 'function') {
                const r = el.getBoundingClientRect();
                if (r && (r.width || r.height)) return true;
            }
            return true;
        } catch (_) { return true; }
    }

    function escaparRegex(s) {
        return String(s || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    function criar(runtime, janela, doc, opcoes) {
        opcoes = opcoes || {};
        const agora = opcoes.agora || (() => Date.now());
        const log = opcoes.log || (m => { try { runtime.log?.('DG em Grupo · ' + m); } catch (_) {} });
        const status = opcoes.status || (m => { try { runtime.status?.(m); } catch (_) {} });

        let ocupado = false, ultimoStatus = '';
        let ultimaAbertura = 0, ultimaCriacao = 0, ultimaEntrada = 0, ultimaConfirmacao = 0;
        let ultimoConviteGeral = 0, conviteNicks = {}, ultimoRefresh = 0;
        let ultimoAuto = 0, ultimoVaiPara = 0, ultimoVoto = '', ultimoFaseLog = '';
        let ultimaPocao = { hp: 0, mp: 0 };
        let fimModalEm = 0, fimClicadoEm = 0, fimTexto = '', ultimoFimLog = '', fimContado = false;
        let fase = 'fora', estadoDungeon = null;
        const stats = { convites: 0, aceitos: 0, salasCriadas: 0, salasEntradas: 0, corridas: 0, vitorias: 0, pocoesHp: 0, pocoesMp: 0, ultimoFim: '' };

        function setStatus(m) {
            const t = String(m || '');
            if (t === ultimoStatus) return;
            ultimoStatus = t; status(t);
        }

        function nickAtual() {
            try { return String(janela.ARC_PARTY?.you?.() || ''); } catch (_) {}
            try { return String(janela.ArcChar?.get?.()?.nick || ''); } catch (_) {}
            return '';
        }

        function lerParty() {
            const P = janela.ARC_PARTY;
            if (!P) return { disponivel: false, api: null, emGrupo: false, membros: [], eu: '', lider: '', convite: null };
            let membros = [], emGrupo = false, eu = '', lider = '', convite = null;
            try { membros = P.members?.() || []; } catch (_) {}
            try { emGrupo = typeof P.inGroup === 'function' ? !!P.inGroup() : membros.length >= 2; } catch (_) {}
            try { eu = String(P.you?.() || ''); } catch (_) {}
            try { lider = String(P.party?.()?.leader || ''); } catch (_) {}
            try { convite = P.state?.()?.invite || null; } catch (_) {}
            return { disponivel: true, api: P, emGrupo, membros, eu, lider, convite };
        }

        function lerEstado(etapas) {
            try { const e = etapas && etapas.estado ? etapas.estado() : null; return e && typeof e === 'object' ? e : null; } catch (_) { return null; }
        }

        function reiniciarCorrida() {
            ultimoAuto = 0; ultimoVaiPara = 0; ultimoVoto = ''; ultimoFaseLog = '';
            fimModalEm = 0; fimClicadoEm = 0; fimTexto = ''; ultimoFimLog = ''; fimContado = false;
            ultimaPocao = { hp: 0, mp: 0 };
            estadoDungeon = null;
        }

        function aceitarConvite(p) {
            const t = agora();
            if (t - ultimaConfirmacao < 1400) return;
            ultimaConfirmacao = t;
            const botao = doc.getElementById && doc.getElementById('ptyInvAccept');
            if (visivel(botao) && !botao.disabled && typeof botao.click === 'function') {
                try { botao.click(); stats.aceitos++; log('convite aceito'); return; } catch (_) {}
            }
            if (typeof p.api?.respond === 'function') {
                try {
                    const r = p.api.respond(true);
                    if (r && typeof r.catch === 'function') r.catch(() => {});
                    stats.aceitos++; log('convite aceito');
                } catch (_) {}
            }
        }

        function convidarAlvos(p, alvos) {
            const t = agora();
            if (t - ultimoConviteGeral < 700) return;
            const nick = (alvos || []).find(n => !conviteNicks[n.toLowerCase()] || t - conviteNicks[n.toLowerCase()] >= CONVITE_RETRY_MS);
            if (!nick) return;
            if (!p.api?.invite) return;
            ultimoConviteGeral = t; conviteNicks[nick.toLowerCase()] = t;
            try {
                const r = p.api.invite(nick);
                if (r && typeof r.then === 'function') r.then(j => { if (j && j.ok) stats.convites++; }).catch(() => {});
                else if (r && r.ok) stats.convites++;
                log('convite enviado para ' + nick);
            } catch (e) { log('convite para ' + nick + ' falhou: ' + (e && e.message || e)); }
        }

        function atualizarParty(p) {
            const t = agora();
            if (t - ultimoRefresh < 5000 || !p.api?.refresh) return;
            ultimoRefresh = t;
            try { const r = p.api.refresh(); if (r && typeof r.catch === 'function') r.catch(() => {}); } catch (_) {}
        }

        function tickFora(etapas) {
            // 3.43.173: na DG agendada, depois de completar a quantidade pedida, não inicia outra.
            if (runtime.dgGrupoAgendaProntaParaVoltar?.() || runtime.dgGrupoVoltando?.()) {
                setStatus('DG em Grupo agendada · concluída · voltando à função anterior');
                return;
            }
            if (typeof runtime.prepararModo === 'function' && !runtime.prepararModo()) {
                setStatus('preparando a Build ' + (runtime.buildNecessaria?.() || ''));
                return;
            }
            const p = lerParty();
            if (!p.disponivel) { setStatus('aguardando o grupo do jogo carregar…'); return; }
            const cfg = runtime.config || {};
            const plan = planejarGrupo({
                emGrupo: p.emGrupo, membros: p.membros, eu: p.eu || nickAtual(), lider: p.lider, convite: p.convite
            }, { lider: cfg.dgGrupoLider === true, completo: cfg.dgGrupoCompleto === true, nomes: cfg.dgGrupoNomes || [], tam: cfg.dgGrupoTam || 4 });
            if (plan.acao === 'aceitar') { aceitarConvite(p); setStatus('aceitando convite de grupo' + (plan.de ? ' de ' + plan.de : '')); return; }
            if (plan.acao === 'convidar') { convidarAlvos(p, plan.alvos); setStatus('convidando: ' + plan.alvos.join(', ')); return; }
            if (plan.acao === 'aguardar-convite') { atualizarParty(p); setStatus('aguardando convite do líder'); return; }
            if (plan.acao === 'aguardar-grupo') { atualizarParty(p); setStatus(plan.motivo || 'aguardando o grupo'); return; }
            tickSala(etapas, p, cfg);
        }

        function tickSala(etapas, p, cfg) {
            const tam = TAMANHOS.includes(Number(cfg.dgGrupoTam)) ? Number(cfg.dgGrupoTam) : 4;
            let nivel = 'travessia';
            try {
                const n = etapas.regras?.()?.niveis || [];
                nivel = n.includes('travessia') ? 'travessia' : (n[0] || 'travessia');
            } catch (_) {}
            const lobby = doc.getElementById && doc.getElementById('etapasSalas');
            if (!lobby) {
                if (agora() - ultimaAbertura > 1200) {
                    ultimaAbertura = agora();
                    try {
                        if (typeof etapas.salas === 'function') etapas.salas(tam, nivel);
                        else { log('ARC_ETAPAS.salas indisponível'); return; }
                    } catch (e) { log('não abriu a sala: ' + (e && e.message || e)); return; }
                }
                setStatus('abrindo a sala da DG em Grupo…'); return;
            }
            const txt = textoEl(lobby);
            if (!txt) { setStatus('carregando as salas…'); return; }
            const botoes = Array.from(lobby.querySelectorAll ? lobby.querySelectorAll('button') : []);
            const acharBtn = re => botoes.find(b => re.test(textoEl(b)));
            const msg = textoEl(lobby.querySelector ? lobby.querySelector('.es-msg') : null);
            const naSala = /SALA DE/i.test(txt) && !!acharBtn(/Sair da sala/i);
            if (cfg.dgGrupoLider === true) {
                if (naSala) { setStatus('sala criada · aguardando o grupo (' + p.membros.length + '/' + tam + ')'); return; }
                const criar = acharBtn(/Criar sala/i);
                if (criar) {
                    if (agora() - ultimaCriacao > SALA_RETRY_MS) {
                        ultimaCriacao = agora();
                        try { criar.click(); stats.salasCriadas++; } catch (_) {}
                    }
                    setStatus('criando a sala…'); return;
                }
                if (msg && agora() - ultimaCriacao > 4000 && /chave|limite|tier|n[íi]vel|erro|n[ãa]o|sem /i.test(msg)) {
                    ultimoStatus = 'DG em Grupo · ' + msg; status(ultimoStatus);
                    try { runtime.pausar?.('DG em Grupo · ' + msg); } catch (_) {}
                    return;
                }
                setStatus('preparando a sala…'); return;
            }
            if (naSala) { setStatus('na sala · aguardando o grupo encher'); return; }
            const linhas = Array.from(lobby.querySelectorAll ? lobby.querySelectorAll('.es-linha') : []);
            let alvo = null;
            if (p.lider) {
                const re = new RegExp('Sala de ' + escaparRegex(p.lider), 'i');
                alvo = linhas.find(l => re.test(textoEl(l)));
            }
            if (!alvo) alvo = linhas.find(l => /Sala de/i.test(textoEl(l)));
            const entrar = alvo && Array.from(alvo.querySelectorAll ? alvo.querySelectorAll('button') : []).find(b => /^Entrar$/i.test(textoEl(b)));
            if (entrar) {
                if (agora() - ultimaEntrada > SALA_RETRY_MS) {
                    ultimaEntrada = agora();
                    try { entrar.click(); stats.salasEntradas++; } catch (_) {}
                }
                setStatus('entrando na sala…'); return;
            }
            if (msg && /chave|limite|tier|n[íi]vel|erro|n[ãa]o/i.test(msg)) log('sala: ' + msg);
            setStatus('aguardando a sala do líder…');
        }

        function votar(est) {
            if (!est || !est.voto) return;
            const hud = doc.getElementById && doc.getElementById('etapasHud');
            const caixa = (hud && hud.querySelector && hud.querySelector('.eh-voto')) || (doc.querySelector && doc.querySelector('#etapasHud .eh-voto'));
            if (!caixa || caixa.hidden === true) return;
            const bs = Array.from(caixa.querySelectorAll ? caixa.querySelectorAll('button') : []);
            if (!bs.length) return;
            const eu = nickAtual();
            if (eu && est.voto.v && est.voto.v[eu]) return;
            const sig = String(est.etapa || '') + ':' + JSON.stringify(est.voto.ops || {});
            if (ultimoVoto === sig) return;
            // Teste real: Força (+4% de dano por mapa) foi o que deixou as ondas e chefes mais rápidos.
            const alvo = bs.find(b => /for[çc]a/i.test(textoEl(b))) || bs[0];
            try { alvo.click(); ultimoVoto = sig; log('bênção votada: ' + (textoEl(alvo) || 'Força')); } catch (_) {}
        }

        function beberPocao(tipo) {
            const HB = janela.ARC_HUDBAR;
            try {
                if (HB && typeof HB.trigger === 'function') { HB.trigger(tipo === 'hp' ? 1 : 2); return true; }
            } catch (_) {}
            try {
                const P = janela.ARC_PORTAL;
                if (P) {
                    if (tipo === 'hp' && typeof P.drinkPotion === 'function') { P.drinkPotion(); return true; }
                    if (tipo === 'mp' && typeof P.drinkManaPotion === 'function') { P.drinkManaPotion(); return true; }
                }
            } catch (_) {}
            return false;
        }

        function usarPocoes(win, vm) {
            const cfg = runtime.core && runtime.core.cfg ? runtime.core.cfg : {};
            if (cfg.usarPocoes === false) return;
            let d = null;
            try { d = vm._dbg ? vm._dbg() : null; } catch (_) {}
            if (!d || d.morto) return;
            let hpTxt = '', mpTxt = '';
            try {
                hpTxt = win.document?.getElementById?.('hpText')?.textContent || '';
                mpTxt = win.document?.getElementById?.('manaText')?.textContent || '';
            } catch (_) {}
            const maxHp = maxDoTexto(hpTxt, 2000), maxMana = maxDoTexto(mpTxt, 1000);
            const limHp = limitePocao(cfg.hp, 60), limMp = limitePocao(cfg.mp, 35);
            const UI = janela.arcUI, t = agora();
            if (limMp > 0 && Number(d.mana) < maxMana * limMp / 100 && t - ultimaPocao.mp >= POCAO_MS) {
                const n = UI && UI.manaPotionCfg ? UI.manaPotionCfg()?.count : null;
                if (n == null || n > 0) { if (beberPocao('mp')) { ultimaPocao.mp = t; stats.pocoesMp++; } }
            }
            if (limHp > 0 && Number(d.hp) < maxHp * limHp / 100 && t - ultimaPocao.hp >= POCAO_MS) {
                const n = UI && UI.potionCfg ? UI.potionCfg()?.count : null;
                if (n == null || n > 0) { if (beberPocao('hp')) { ultimaPocao.hp = t; stats.pocoesHp++; } }
            }
        }

        function tickDungeon(etapas, est) {
            const etapa = Number(est.etapa) || 1;
            const f = String(est.fase || '');
            const chave = [etapa, f, est.barreira ? 1 : 0].join('|');
            if (chave !== ultimoFaseLog) {
                ultimoFaseLog = chave;
                log('etapa ' + etapa + '/6 · ' + f + (est.barreira ? ' · barreira aberta' : ''));
            }
            if (est.fim) { tickFim(est); return; }
            votar(est);
            const win = (doc.getElementById && doc.getElementById('vtCampo'))?.contentWindow || null;
            const vm = win && win.VT_MP || null;
            if (!vm) { setStatus('DG em Grupo · etapa ' + etapa + '/6 · carregando o mapa…'); return; }
            usarPocoes(win, vm);
            if (est.barreira) {
                try { if (vm.autoLigado && vm.autoLigado()) vm.auto(false); } catch (_) {}
                if (Number(est.contagem) > 0) {
                    setStatus('DG em Grupo · etapa ' + etapa + '/6 · atravessando (' + est.contagem + ' s)'); return;
                }
                const alvo = alvoDoPortao(etapas, est, janela);
                if (!alvo) { setStatus('DG em Grupo · etapa ' + etapa + '/6 · barreira aberta'); return; }
                let d = null; try { d = vm._dbg ? vm._dbg() : null; } catch (_) {}
                const t = agora();
                if (t - ultimoVaiPara > PORTAO_RETRY_MS && (!d || !d.destino || t - ultimoVaiPara > 2400)) {
                    ultimoVaiPara = t;
                    try { vm.vaiPara(alvo.x, alvo.y); } catch (e) { log('ir para a barreira: ' + (e && e.message || e)); }
                }
                setStatus('DG em Grupo · etapa ' + etapa + '/6 · indo para a barreira'); return;
            }
            const t = agora();
            if (!vm.autoLigado || !vm.autoLigado() || t - ultimoAuto > AUTO_RETRY_MS) {
                ultimoAuto = t;
                try { vm.auto(true, RAIO_AUTO); } catch (e) { log('auto: ' + (e && e.message || e)); }
            }
            let extra = '';
            if (f === 'chefe') {
                try {
                    const ch = vm.seisChefe ? vm.seisChefe() : null;
                    if (ch && ch.max) extra = ' · chefe ' + Math.max(0, Math.ceil((ch.hp || 0) / ch.max * 100)) + '%';
                } catch (_) {}
            } else if (f === 'estouro') extra = ' · a prisão está se partindo';
            else if (est.restam != null) extra = ' · onda ' + (est.onda || '?') + ' · restam ' + est.restam;
            setStatus('DG em Grupo · etapa ' + etapa + '/6' + extra);
        }

        function tickFim(est) {
            const res = String(est.fim || '');
            if (!fimContado) {
                fimContado = true;
                stats.ultimoFim = res;
                if (res === 'vitoria') {
                    stats.vitorias++;
                    try { runtime.dgGrupoAgendaVitoria?.(); } catch (_) {}
                }
                log((res === 'vitoria' ? 'vitória' : 'fim: ' + res) + ' na etapa ' + (est.etapa || '?'));
            }
            const modal = doc.getElementById && doc.getElementById('etapasFim');
            if (!modal) {
                setStatus(res === 'vitoria' ? 'DG em Grupo vencida!' : 'DG em Grupo encerrada (' + res + ')');
                return;
            }
            const t = agora();
            if (!fimModalEm) {
                fimModalEm = t; fimTexto = textoEl(modal);
                if (fimTexto && fimTexto !== ultimoFimLog) { ultimoFimLog = fimTexto; log('resultado: ' + fimTexto.slice(0, 240)); }
            }
            setStatus(res === 'vitoria' ? 'DG em Grupo vencida · voltando à cidade' : 'fim da DG em Grupo · voltando à cidade');
            if (t - fimModalEm > 500 && t - fimClicadoEm > 2500) {
                const b = Array.from(modal.querySelectorAll ? modal.querySelectorAll('button') : []).find(x => /Voltar/i.test(textoEl(x)));
                if (b) { fimClicadoEm = t; try { b.click(); } catch (_) {} }
            }
        }

        function tick() {
            if (ocupado) return;
            if (typeof runtime.canAct === 'function' && !runtime.canAct('dgGrupo')) return;
            ocupado = true;
            try {
                const etapas = janela.ARC_ETAPAS || globalThis.ARC_ETAPAS;
                if (!etapas) { setStatus('aguardando o ARC_ETAPAS carregar…'); return; }
                const est = lerEstado(etapas);
                if (est) {
                    if (fase !== 'dungeon') stats.corridas++;
                    fase = 'dungeon'; estadoDungeon = est;
                    tickDungeon(etapas, est);
                } else {
                    if (fase === 'dungeon') { log('voltou à cidade'); reiniciarCorrida(); }
                    fase = 'fora'; estadoDungeon = null;
                    tickFora(etapas);
                }
            } catch (e) { log('erro: ' + (e && e.message || e)); }
            finally { ocupado = false; }
        }

        function parar() {
            try { doc.getElementById('vtCampo')?.contentWindow?.VT_MP?.auto(false); } catch (_) {}
        }

        function resumo() {
            if (estadoDungeon) return 'etapa ' + (estadoDungeon.etapa || '?') + '/6 · ' + (estadoDungeon.fase || '') + (stats.vitorias ? ' · ' + stats.vitorias + ' vitória(s)' : '');
            if (doc.getElementById && doc.getElementById('etapasSalas')) return 'sala de espera';
            return 'formando grupo';
        }

        return {
            tick, parar, resumo,
            emEncontro() { try { return !!janela.ARC_ETAPAS?.estado?.(); } catch (_) { return false; } },
            stats, estado: () => ({ fase, dungeon: estadoDungeon, ultimoStatus, stats }),
        };
    }

    function iniciar(doc, runtime) {
        if (!runtime || !runtime.core || runtime.motores.dgGrupo) return;
        const janela = typeof unsafeWindow !== 'undefined' ? unsafeWindow : (doc.defaultView || globalThis);
        const motor = criar(runtime, janela, doc);
        runtime.registrar('dgGrupo', motor);
        setInterval(motor.tick, TICK_MS);
    }

    return { RAIO_AUTO, TICK_MS, TAMANHOS, normalizarNomes, planejarGrupo, alvoDoPortao, limitePocao, maxDoTexto, criar, iniciar };
});
