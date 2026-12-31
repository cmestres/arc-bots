(function (factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else setTimeout(() => api.iniciar(document, globalThis.ARCCompletoRuntime), 0);
})(function () {
    'use strict';
    function dentroDaZona(leitura) {
        return !!leitura && Array.isArray(leitura.zona) && leitura.agulha >= leitura.zona[0] && leitura.agulha <= leitura.zona[0] + leitura.zona[1];
    }
    function diarioPesca(runtime, doc, storage) {
        const memoria = new Map();
        function registro() {
            const nome = doc.querySelector('.rpv-nome, .hud-nome, #pNome')?.textContent?.trim() || '';
            const chave = 'arcPescaDia:' + (nome || 'local');
            const dia = runtime.diaBrasilia();
            let dados = memoria.get(chave);
            try { dados = JSON.parse(storage?.getItem(chave) || 'null') || dados; } catch {}
            if (dados?.dia !== dia) dados = { dia };
            return { nome, chave, dados };
        }
        function gravar(chave, dados) {
            memoria.set(chave, dados);
            try { storage?.setItem(chave, JSON.stringify(dados)); } catch {}
        }
        function marcar(fim, motivo) {
            const { nome, chave, dados } = registro();
            if (dados.fim || (fim ? !dados.inicio : dados.inicio)) return;
            if (fim) dados.fim = motivo;
            else dados.inicio = true;
            gravar(chave, dados);
            // Depois de uma retomada, o novo encerramento não repete o aviso do dia.
            if (fim && dados.fimAvisado) { runtime.log('Pescaria pausada de novo · ' + motivo); return; }
            if (fim) { dados.fimAvisado = true; gravar(chave, dados); }
            const titulo = fim ? 'Pescaria do dia concluída' : 'Pescaria iniciada';
            const detalhe = (nome ? nome + ' · ' : '') + motivo;
            runtime.log(titulo + ' · ' + detalhe);
            runtime.core.notificar?.('ARC: ' + titulo, detalhe, 'fishing_pole_and_fish', 3);
        }
        return {
            dia: () => runtime.diaBrasilia(),
            inicio: motivo => marcar(false, motivo),
            fim: motivo => marcar(true, motivo),
            concluida: () => registro().dados.fim || '',
            // 3.28.7: reabre o dia quando o motivo foi falta de minhocas e elas voltaram.
            reabrir() {
                const { chave, dados } = registro();
                // 3.38.0: sem fim gravado (o bot começou o dia sem minhocas) não há o que reabrir, mas pode retomar.
                if (!dados.fim) return true;
                delete dados.fim; gravar(chave, dados);
                return true;
            },
        };
    }

    // O motor de chefes concede uma janela de pesca e a renova a cada consulta.
    const MINHOCAS_RETOMAR = 200;
    const semIscas = (motivo) => /minhoca|isca/i.test(motivo || '') && !/limite/i.test(motivo || '');
    function criarEsperaPesca(runtime, motor, diario, now = Date.now, contarIscas = () => undefined) {
        let livre = null, consulta = 0, controle = 0, limite = 0, conferirIscas = 0;
        let favoritos = new Set(), preferencia = null, suspensa = '', dia = '', revisar = 0;
        let consultando = false, proximo = '', nasceuAte = 0, errosSeguidos = 0;
        function interromper() {
            const ativa = !!livre;
            livre = null; consulta = controle = limite = 0; consultando = false;
            if (ativa) {
                try { motor.parar(); } catch (e) { runtime.log('Erro ao parar a pesca: ' + e.message); }
            }
        }
        function suspender(motivo) {
            interromper();
            suspensa = motivo;
            dia = diario.dia();
            runtime.log('Somente World Boss · ' + motivo);
            runtime.status('Somente World Boss · ' + motivo);
        }
        function somenteChefes() {
            if (now() >= revisar) {
                revisar = now() + 1000;
                if (dia !== diario.dia()) { dia = diario.dia(); suspensa = ''; motor.reiniciar(); }
                // As minhocas caem na Caçada. Com estoque de novo, volta a pescar no mesmo dia.
                if (suspensa && semIscas(suspensa) && now() >= conferirIscas) {
                    conferirIscas = now() + 60000;
                    let qtd; try { qtd = contarIscas(); } catch (_) {}
                    if (Number.isFinite(qtd) && qtd >= MINHOCAS_RETOMAR && diario.reabrir?.() !== false) {
                        suspensa = ''; motor.reiniciar();
                        runtime.log('Pescaria retomada · ' + qtd + ' minhocas na mochila');
                    }
                }
                if (!suspensa) {
                    const fim = diario.concluida();
                    if (fim) suspender(fim);
                }
            }
            return !!suspensa;
        }
        function acompanhar() {
            const atuais = runtime.agendaFavoritos?.atuais();
            if (Array.isArray(atuais)) {
                const valor = JSON.stringify(atuais);
                if (preferencia !== null && preferencia !== valor) interromper();
                preferencia = valor;
                favoritos = new Set(atuais);
            }
            controle = now() + 3500;
        }
        function tick() {
            if (!livre) return;
            const t = now();
            if (t >= controle || t >= limite || !runtime.canAct('chefesPesca') || runtime.emEncontro()) {
                interromper(); return;
            }
            if (consultando && t > consulta + 3500) { interromper(); return; }
            if (consultando || t >= consulta || !livre()) return;
            // 3.38.0: um erro isolado (HUD redesenhando) só interrompe; três seguidos suspendem a pescaria.
            try { motor.tick(); errosSeguidos = 0; } catch (e) {
                if (++errosSeguidos >= 3) { errosSeguidos = 0; suspender('Erro na pescaria · ' + e.message); }
                else { runtime.log('Pescaria · erro passageiro: ' + e.message); interromper(); }
            }
        }
        return {
            tick, interromper, acompanhar, somenteChefes, suspender,
            navegando: () => false,
            // Linha na água: a manutenção espera para não perder a isca.
            ocupado: () => { try { return !!livre && !!motor.emEncontro?.(); } catch (_) { return false; } },
            podeConsultar: aberta => aberta || consultando || now() >= consulta,
            consultar() { if (!consultando) consulta = now(); consultando = true; },
            avisarNascimento(key) {
                if (!livre || (key && favoritos.size && !favoritos.has(key))) return;
                nasceuAte = now() + 5000;
                interromper();
                runtime.status('Favorito nasceu · conferindo entrada');
            },
            aguardar(valido) {
                const t = now(), api = runtime.agendaFavoritos;
                if (!api || somenteChefes()) return;
                const agenda = api.ler();
                if (!agenda.pronta || t < nasceuAte) { interromper(); return; }
                favoritos = new Set(agenda.chefes.map(c => c.key).filter(Boolean));
                const plano = api.planejar(agenda, t);
                proximo = plano.proximo?.nome || '';
                if (plano.janela) {
                    interromper(); runtime.status('Aguardando favorito · ' + proximo); return;
                }
                if (!api.fechar()) { suspender('Feche a lista de chefes e pause/ligue para tentar novamente.'); return; }
                // A reconsulta de segurança só suspende os cliques, sem descartar a linha.
                limite = plano.proximo ? plano.proximo.proximoEm - 10000 : Infinity;
                consulta = Math.min(plano.consultarEm, t + (agenda.chefes.some(c => !c.proximoEm) ? 5000 : 30000));
                controle = t + 3500;
                consultando = false;
                livre = valido;
                tick();
            },
            parar() { interromper(); suspensa = ''; revisar = nasceuAte = 0; motor.reiniciar(); },
            resumo() {
                if (suspensa) return 'Somente World Boss · ' + suspensa;
                if (!livre) return 'Prioridade World Boss';
                return 'Pesca · ' + motor.resumo() + (proximo ? ' · próximo: ' + proximo : '');
            },
        };
    }
    function criarPesca({ runtime, doc, diario, modo = 'pesca', aoParar, getMapa, getVT, getSala, getMinhocas = () => undefined, now = () => Date.now() }) {
        let leitura = null, indice = 1, preparado = false, ultimaEntrada = 0, ultimaAcao = 0, ultimaTrocaIsca = 0, fisgouEm = 0, faseAnterior = '';
        const vazios = new Set();
        let ultimoLance = 0, ultimoCliquePesca = 0;
        let ultimoProgresso = null, ultimaFase = '', zeroDesde = null, checarIscas = 0, quantidade;
        let lancou = false;
        // Deixa a agulha cruzar a faixa inteira uma vez e só puxa a partir da segunda passagem.
        let passagens = 0, naFaixa = false;
        function contarPassagem() {
            const dentro = dentroDaZona(leitura);
            if (naFaixa && !dentro) passagens++;
            naFaixa = dentro;
        }
        function concluir(motivo, fim = false) {
            if (fim) diario?.fim(motivo);
            // 3.43.135: Diárias — ao acabar a pescaria, segue para a Dungeon sem pausar o bot.
            if (modo === 'pesca' && runtime.modoBase?.() === 'diarias' && runtime.diariasConcluir?.('pesca', motivo)) { parar(); return; }
            if (aoParar) aoParar(motivo);
            // 3.42.0: a pescaria de Minerar (pepita) termina voltando à mineração, sem desligar o bot.
            else if (modo === 'pesca' && runtime.modoBase?.() === 'pepita' && runtime.pepitaVoltar?.(motivo)) parar();
            else { runtime.pausar(motivo); parar(); }
        }
        const mapa = () => getMapa();
        const vt = () => getVT();
        const nota = () => doc.querySelector('#pescaHud .ph-nota')?.textContent || '';
        const acaoTexto = () => doc.querySelector('#pescaHud .ph-acao')?.textContent || '';
        function garantirIsca() {
            const botoes = [10, 5, 1].filter(n => quantidade == null || n <= quantidade)
                .map(n => doc.querySelector('#pescaHud .ph-isca[data-n="' + n + '"]'));
            const botao = botoes.find(b => b && (!b.disabled || b.classList.contains('on')));
            if (!botao) return false;
            if (botao.classList.contains('on')) return true;
            const agora = now();
            if (!botao.disabled && agora - ultimaTrocaIsca >= 500) { ultimaTrocaIsca = agora; VTAHK.clique(botao); }
            return false;
        }
        function instalarHook() {
            const p = vt()?.pesca;
            if (!p || p.__arcCompletoHook) return;
            const original = p.barra;
            p.__arcCompletoHook = true;
            p.barra = function (valor) { leitura = valor; contarPassagem(); return original.call(this, valor); };
        }
        function entrar() {
            const sim = doc.querySelector('#cfmYes');
            if (sim?.offsetParent && /Enseada dos Pescadores/i.test(doc.querySelector('.mkt-confirm-txt')?.textContent || '')) { VTAHK.clique(sim); return; }
            const menu = doc.querySelector('.rtp-menu'), pesca = doc.querySelector('.rtp-pesca');
            if (pesca && !pesca.offsetParent) VTAHK.clique(menu);
            else VTAHK.clique(pesca);
        }
        function sairFisico() {
            const s = doc.querySelector('#pescaHud .ph-sair');
            if (s && s.offsetParent && typeof globalThis.VTAHK?.clique === 'function') { VTAHK.clique(s); return true; }
            return false;
        }
        function parar() {
            if (modo === 'chefesPesca' && doc.querySelector('#cfmNo')?.offsetParent &&
                /Enseada dos Pescadores/i.test(doc.querySelector('.mkt-confirm-txt')?.textContent || '')) VTAHK.clique(doc.querySelector('#cfmNo'));
            // 3.44.2: parar somente pelo botao "Parar" da HUD (clique fisico via AHK); sem API direta.
            if (mapa()?.ativa()) sairFisico();
            if (modo === 'pesca') vazios.clear();
            ultimoProgresso = zeroDesde = null; lancou = false; checarIscas = 0; ultimaFase = '';
            preparado = false; faseAnterior = ''; leitura = null;
        }
        function tick() {
            if (!runtime.canAct(modo)) { if (mapa()?.ativa()) parar(); return; }
            // 3.43.135: Diárias esperam a ida à Praça antes de abrir a Enseada.
            if (modo === 'pesca' && runtime.modoBase?.() === 'diarias' && !runtime.diariasPronta?.('pesca')) {
                runtime.status('Diárias · indo para a Praça');
                return;
            }
            const t = now();
            if (ultimoProgresso === null) ultimoProgresso = t;
            if (modo === 'chefesPesca' && t - ultimoProgresso > 90000) {
                concluir('Sem progresso por 90 s. Pause e ligue para tentar outra vez.'); return;
            }
            const sala = getSala(), vtAtual = vt();
            if (!vtAtual) return;
            const naEnseada = doc.querySelector('#vtCampo')?.contentWindow?.VT_MAPA?.nome === 'pescaria';
            const aviso = naEnseada ? nota() : '';
            const acao = naEnseada ? acaoTexto() : '';
            if (t >= checarIscas || (acao !== ultimaFase && acao.includes('Lançar'))) {
                checarIscas = t + 500;
                try { quantidade = getMinhocas(); } catch { quantidade = undefined; }
                if (!Number.isFinite(quantidade)) quantidade = undefined;
            }
            if (acao !== ultimaFase) {
                if (/FISGAR|PUXAR|Lançar/.test(acao)) ultimoProgresso = t;
                ultimaFase = acao;
            }
            const emCurso = naEnseada && mapa()?.ativa() &&
                (/FISGAR|PUXAR/.test(acao) || (lancou && /aguard|esper|mord|…|\.\.\./i.test(acao)));
            if (/mochila cheia|pesca foi bloqueada/i.test(aviso)) { concluir(aviso); return; }
            if (lancou && !/FISGAR|PUXAR/.test(acao) && t - ultimoLance < 1800 && quantidade === 0) return;
            if (!/FISGAR|PUXAR/.test(acao) && /sem (?:minhocas|iscas)|limite (?:diário|de (?:iscas|pescaria|pesca))|(?:minhocas|iscas) (?:acabaram|esgotadas)/i.test(aviso)) {
                concluir(aviso, true); return;
            }
            // O jogo pode debitar a última isca ao lançar. Termine a fisgada antes de sair.
            if (!emCurso && quantidade !== undefined && quantidade <= 0) {
                if (zeroDesde === null) zeroDesde = t;
                if (t - zeroDesde >= 1500) concluir('Sem minhocas para pescar.', true);
                return;
            }
            zeroDesde = null;
            if (modo === 'pesca' && !emCurso && runtime.core?.checarServicos?.()) return;
            // 3.43.81: o resultado "Caçada encerrada" agora vive em #panelHunt.hunt-solto com botão .hs-x
            // (o antigo #cupBox .cup-x não existe mais e a janela ficava aberta cobrindo a tela).
            const xResultado = doc.querySelector('#panelHunt.hunt-solto .hs-x') || doc.querySelector('#cupBox .cup-x');
            if (xResultado && xResultado.offsetParent) VTAHK.clique(xResultado);
            if (!preparado) {
                if (!runtime.prepararColeta()) { runtime.status('Confirmando que a Caçada parou'); return; }
                if (!runtime.prepararModo()) { runtime.status(`Trocando para Build ${runtime.buildNecessaria()}`); return; }
                preparado = true;
            }
            if (!naEnseada) {
                const agora = now();
                if (agora - ultimaEntrada > 2000) { ultimaEntrada = agora; runtime.status('Abrindo Menu → Pescaria'); entrar(); }
                return;
            }
            if (!sala) { runtime.status('Carregando os pesqueiros da Enseada'); return; }
            instalarHook();
            const pesqueiros = sala.pesqueiros || [];
            if (!pesqueiros.length) {
                if (modo === 'pesca') concluir('Nenhum pesqueiro disponível.');
                return;
            }
            indice = ((indice % pesqueiros.length) + pesqueiros.length) % pesqueiros.length;
            if (!mapa()?.ativa()) {
                const alvo = pesqueiros[indice];
                // 3.44.2: inicia fisicamente clicando no alvo do pesqueiro no canvas do campo;
                // o proprio jogo leva o heroi ate o pe e chama ARC_VTC.pesca (sem comeca direto).
                const q = alvo && alvo.alvo;
                const win = doc.querySelector('#vtCampo')?.contentWindow;
                if (!q || typeof globalThis.VTAHK?.cliqueMundo !== 'function') return;
                const t = now();
                if (t - ultimoCliquePesca >= 2500) {
                    ultimoCliquePesca = t;
                    const enviado = VTAHK.cliqueMundo(win, q[0], q[1]);
                    // 3.43.166: ao entrar na Enseada o alvo pode nascer um pouco fora da camera
                    // (sobretudo acima/abaixo do canvas). O cliqueMundo devolve false e o heroi ficava
                    // parado para sempre. Clica num ponto visivel na mesma direcao para andar e a
                    // camera acompanhar ate o pesqueiro entrar na tela; o proximo tick clica no alvo.
                    if (enviado === false) {
                        try {
                            const V = win?.VT_MP, M = win?.VT_MAPA;
                            const cam = V?._cam?.(), ks = +(M?.ks) || 1;
                            const cv = [...(win.document?.querySelectorAll('canvas') || [])]
                                .filter(c => c.getClientRects().length)
                                .sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
                            const r = cv?.getBoundingClientRect?.();
                            const fr = win.frameElement?.getBoundingClientRect?.();
                            if (cam && r && cam.zoom > 0) {
                                const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
                                // 3.43.174: mira no pé do píer (terra) e procura um ponto visível que
                                // não esteja coberto pela HUD do jogo. O ponto antigo, colado na borda,
                                // caía embaixo dos botões de poção: o clique ia para a HUD e o herói
                                // ficava parado no mesmo lugar (VM02 no Píer do Rochedo).
                                const nav = Array.isArray(alvo.pe) && alvo.pe.length === 2 ? alvo.pe : q;
                                const tx = nav[0] / ks, ty = nav[1] / ks;
                                const vx = (tx - cam.x) * cam.zoom, vy = (ty - cam.y) * cam.zoom;
                                const maxdx = Math.max(0, Math.min(cx - r.left, r.right - cx) - 24);
                                const maxdy = Math.max(0, Math.min(cy - r.top, r.bottom - cy) - 24);
                                const livre = (sx, sy) => {
                                    try {
                                        if (!fr || !doc.elementFromPoint) return true;
                                        const iw = win.innerWidth || fr.width, ih = win.innerHeight || fr.height;
                                        const topx = fr.left + sx * (fr.width / iw), topy = fr.top + sy * (fr.height / ih);
                                        const hit = doc.elementFromPoint(topx, topy);
                                        if (!hit) return true;
                                        if (hit === win.frameElement || hit.closest?.('#vtCampo')) return true;
                                        return !!(hit.closest && hit.closest('#vtbox, #arcbot, #vtLatBox'));
                                    } catch (_) { return true; }
                                };
                                for (const fator of [0.9, 0.75, 0.6, 0.45, 0.3, 0.15]) {
                                    const sx = cx + Math.max(-maxdx, Math.min(maxdx, vx)) * fator;
                                    const sy = cy + Math.max(-maxdy, Math.min(maxdy, vy)) * fator;
                                    if (!livre(sx, sy)) continue;
                                    const ix = cam.x + (sx - cx) / cam.zoom;
                                    const iy = cam.y + (sy - cy) / cam.zoom;
                                    VTAHK.cliqueMundo(win, ix * ks, iy * ks);
                                    break;
                                }
                            }
                        } catch (_) {}
                    }
                }
                runtime.status('Pescaria: indo ao ' + (alvo.nome || 'pesqueiro'));
                return;
            }
            if (/Você já pescou os peixes daqui/i.test(aviso)) {
                vazios.add(indice);
                sairFisico();
                if (vazios.size >= pesqueiros.length) { concluir('Todos os pesqueiros esgotados.', true); return; }
                do { indice = (indice + 1) % pesqueiros.length; } while (vazios.has(indice));
                preparado = true; return;
            }
            const agora = now();
            // 3.28.6: informa a fase no painel. Sem isso o status ficava parado no último texto do motor
            // de chefes ("abrindo a lista de chefes") e o detector de travamento recarregava o jogo.
            const nomePesqueiro = pesqueiros[indice]?.nome || 'Enseada';
            runtime.status('Pescaria · ' + nomePesqueiro + ' · ' + (/FISGAR/.test(acao) ? 'fisgando' : /PUXAR/.test(acao) ? 'puxando'
                : acao.includes('Lançar') ? 'lançando' : 'aguardando mordida'));
            if (acao.includes('Lançar') && !garantirIsca()) { runtime.status('Pescaria: selecionando iscas'); return; }
            // 3.44.2: Lançar/FISGAR/PUXAR somente pelo botao .ph-acao da HUD (clique fisico via AHK),
            // sem fallback para ARC_PESCA_MAPA.acao().
            const acaoFisica = () => {
                const b = doc.querySelector('#pescaHud .ph-acao');
                if (b && b.offsetParent && !b.disabled && typeof globalThis.VTAHK?.clique === 'function') { VTAHK.clique(b); return true; }
                return false;
            };
            if (acao.includes('FISGAR')) {
                if (faseAnterior !== 'mordida') { passagens = 0; naFaixa = false; acaoFisica(); fisgouEm = agora; faseAnterior = 'mordida'; }
                return;
            }
            if (acao.includes('PUXAR')) {
                faseAnterior = 'puxar';
                if (agora - fisgouEm >= 360 && passagens >= 1 && dentroDaZona(leitura) && agora - ultimaAcao > 250) {
                    ultimaAcao = agora; acaoFisica();
                }
                return;
            }
            const esperaRetry = /Calma/i.test(aviso) ? 30000 : 2500;
            if (acao.includes('Lançar') && agora - ultimaAcao > esperaRetry) {
                ultimaAcao = ultimoLance = agora; faseAnterior = ''; lancou = true;
                if (acaoFisica()) diario?.inicio('Primeiro lançamento · ' + pesqueiros[indice].nome);
                else lancou = false;
                return;
            }
            faseAnterior = acao.includes('…') ? faseAnterior : '';
        }
        return {
            tick, parar,
            reiniciar() { vazios.clear(); },
            emEncontro() { return !!mapa()?.ativa() && !acaoTexto().includes('Lançar'); },
            resumo() { return doc.querySelector('#pescaHud .ph-tally')?.textContent || nota() || 'aguardando'; },
        };
    }
    function iniciar(doc, runtime) {
        if (!runtime?.core || runtime.motores.pesca) return;
        const jogo = typeof unsafeWindow !== 'undefined' ? unsafeWindow : globalThis;
        const diario = diarioPesca(runtime, doc, jogo.localStorage);
        const opcoes = { runtime, doc, diario,
            getMapa: () => jogo.ARC_PESCA_MAPA,
            getVT: () => doc.querySelector('#vtCampo')?.contentWindow?.VT_MP,
            getSala: () => jogo.ARC_PESCARIA,
            getMinhocas: () => jogo.ArcChar?.countItems?.('minhoca'),
        };
        const motor = criarPesca(opcoes);
        const combinado = criarPesca({ ...opcoes, modo: 'chefesPesca', aoParar: motivo => misto.suspender(motivo) });
        const misto = criarEsperaPesca(runtime, combinado, diario, Date.now, opcoes.getMinhocas);
        runtime.registrar('pesca', motor);
        runtime.registrar('chefesPesca', misto);
        setInterval(() => {
            if (runtime.atividadeAtual() === 'chefesPesca') misto.tick();
            else if (runtime.atividadeAtual() === 'pesca') motor.tick();
        }, 40);
    }
    return { MINHOCAS_RETOMAR, diarioPesca, criarEsperaPesca, criarPesca, dentroDaZona, iniciar };
});
