(function (factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else globalThis.ARCDungeonModelo = api;
})(function () {
    'use strict';
    // Modelos de Dungeon: uma partida manual gravada no Aprendizado vira uma rota que o bot repete.
    // O modelo guarda só o trajeto do personagem, paradas, botões do HUD e cliques no campo.
    const FORMATO = 'arc-dg-modelo-v1';
    const CHAVE = 'arcDgModelosV1';
    const PREF = 'arcDgModeloUsar';
    const MAX_PASSOS = 5000;
    const DIST_MIN = 8;           // px mínimos entre amostras antes da simplificação
    const PARADA_MIN = 1500;      // ms parado que viram espera, quando algo mudou no mapa
    const ESPERA_MAX = 8000;
    const texto = (v, n = 80) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
    const num = (v) => Number.isFinite(+v) ? Math.round(+v) : NaN;

    // Chave da dungeon no jogo a partir do nome do mapa (ex.: dungeon_tumba → tumba).
    function chaveDoMapa(mapa, lista = {}) {
        const m = texto(mapa, 60).toLowerCase();
        const chaves = Object.keys(lista || {});
        for (const k of chaves) {
            const info = lista[k] || {};
            if (Object.values(info).some(v => typeof v === 'string' && v.toLowerCase() === m)) return k;
        }
        return chaves.find(k => m === 'dungeon_' + k.toLowerCase()) || chaves.find(k => m.includes(k.toLowerCase()))
            || m.replace(/^dungeon_/, '') || '';
    }

    // Remove pontos intermediários de trechos quase retos (Douglas-Peucker, 12 px).
    // Pontos com ação, espera, troca de andar e extremos são sempre mantidos.
    function simplificar(passos, tolerancia = 12) {
        const fixo = (p) => p.e || p.b || p.c || p.obj;
        const saida = [];
        let trecho = [];
        const fechar = () => {
            if (trecho.length <= 2) { saida.push(...trecho); trecho = []; return; }
            const manter = new Array(trecho.length).fill(false);
            manter[0] = manter[trecho.length - 1] = true;
            const pilha = [[0, trecho.length - 1]];
            while (pilha.length) {
                const [a, b] = pilha.pop();
                const A = trecho[a], B = trecho[b], L = Math.hypot(B.x - A.x, B.y - A.y) || 1;
                let maior = -1, idx = -1;
                for (let i = a + 1; i < b; i++) {
                    // Distância ao segmento, inclusive em retornos A → B → A.
                    const dx = B.x-A.x, dy = B.y-A.y;
                    const u = Math.max(0, Math.min(1, ((trecho[i].x-A.x)*dx+(trecho[i].y-A.y)*dy)/(L*L)));
                    const d = Math.hypot(trecho[i].x-A.x-u*dx, trecho[i].y-A.y-u*dy);
                    if (d > maior) { maior = d; idx = i; }
                }
                // 3.38.0: com dois pontos vizinhos a mais de 400 px (teleporte, morte) não há ponto intermediário: idx fica -1.
                if (idx > a && (maior > tolerancia || Math.hypot(B.x - A.x, B.y - A.y) > 400)) { manter[idx] = true; pilha.push([a, idx], [idx, b]); }
            }
            trecho.forEach((p, i) => { if (manter[i]) saida.push(p); });
            trecho = [];
        };
        for (const p of passos) {
            if (trecho.length && trecho.at(-1).m !== p.m) fechar();
            if (fixo(p)) { trecho.push(p); fechar(); continue; }
            trecho.push(p);
        }
        fechar();
        return saida.filter((p, i) => i === 0 || fixo(p) || p.m !== saida[i - 1].m || p.x !== saida[i - 1].x || p.y !== saida[i - 1].y);
    }
    // Converte a gravação do Aprendizado (arc-dungeon-v1) em modelo.
    function criarModelo(run, { lista = {}, agora = Date.now, versao = '' } = {}) {
        if (!run || run.formato !== 'arc-dungeon-v1' || !Array.isArray(run.rota) || !Array.isArray(run.mapas))
            throw new Error('Arquivo não é uma gravação do Aprendizado de Dungeon.');
        const ehDg = run.mapas.map(m => !!m?.dungeon);
        const nomes = run.mapas.map(m => texto(m?.nome, 60));
        const rota = run.rota.filter(r => Array.isArray(r) && ehDg[r[1]] && Number.isFinite(r[2]) && Number.isFinite(r[3]));
        if (rota.length < 2) throw new Error('A gravação não tem trajeto dentro da Dungeon.');
        const eventos = (Array.isArray(run.eventos) ? run.eventos : []).filter(e => ehDg[e?.mapa]);
        const passos = [];
        const add = (p) => { passos.push(p); };
        let ultimo = null;
        for (let i = 0; i < rota.length; i++) {
            const [ms, mi, x, y] = rota[i];
            const prox = rota[i + 1];
            const parado = prox && prox[1] === mi ? prox[0] - ms : 0;
            const nesta = eventos.filter(e => e.mapa === mi && e.ms >= ms && (!prox || e.ms < prox[0]));
            const acoes = nesta.filter(e => e.tipo === 'botao_hud' || e.tipo === 'clique_canvas');
            const metas = [];
            for (const e of nesta) {
                if (e.tipo !== 'estado') continue;
                for (const [,a] of e.objetosAlterados || []) {
                    if (a?.t === 'alavanca' && a.ativa && a.id != null) metas.push({t:a.t,id:String(a.id)});
                }
                for (const id of e.quebrasFeitas || []) metas.push({t:'quebra',id:String(id)});
            }
            const mudouMapa = parado >= PARADA_MIN && nesta.some(e => e.tipo === 'estado' &&
                Object.keys(e).some(k => /^(portas|objetos|passagens|regras)/.test(k)));
            const longe = !ultimo || ultimo.m !== nomes[mi] || Math.hypot(x - ultimo.x, y - ultimo.y) >= DIST_MIN;
            const fim = i === rota.length - 1 || !prox || prox[1] !== mi;
            if (!(longe || metas.length || acoes.length || mudouMapa || fim)) continue;
            const p = { m: nomes[mi], x: Math.round(x), y: Math.round(y) };
            if (mudouMapa) p.e = Math.min(ESPERA_MAX, Math.round(parado));
            add(p); ultimo = p;
            for (const a of acoes) {
                if (a.tipo === 'botao_hud' && texto(a.acao)) add({ m: p.m, x: p.x, y: p.y, b: texto(a.acao, 60) });
                if (a.tipo === 'clique_canvas' && Number.isFinite(a.u) && Number.isFinite(a.v))
                    add({ m: p.m, x: p.x, y: p.y, c: [Math.round(a.u * 1000) / 1000, Math.round(a.v * 1000) / 1000] });
            }
            for (const obj of metas) add({m:p.m,x:p.x,y:p.y,obj});
        }
        const mapa = nomes[rota[0][1]];
        const info = run.mapas[rota[0][1]] || {};
        passos.splice(0, passos.length, ...simplificar(passos));
        const chave = chaveDoMapa(mapa, lista);
        return validar({
            formato: FORMATO, mapa, chave, nome: texto(lista?.[chave]?.nome || mapa, 60),
            w: num(info.w), h: num(info.h), criadoEm: agora(), duracaoMs: Math.max(0, rota.at(-1)[0] - rota[0][0]),
            versao: texto(versao, 20), passos,
        });
    }

    // Valida e normaliza um modelo vindo de arquivo. Recusa qualquer coisa fora do formato.
    function validar(obj) {
        if (!obj || obj.formato !== FORMATO) throw new Error('Formato de modelo desconhecido.');
        const mapa = texto(obj.mapa, 60), chave = texto(obj.chave, 40).toLowerCase().replace(/[^\w-]/g, '');
        if (!mapa || !chave) throw new Error('Modelo sem mapa ou dungeon.');
        if (!Array.isArray(obj.passos) || obj.passos.length < 2) throw new Error('Modelo sem rota.');
        if (obj.passos.length > MAX_PASSOS) throw new Error('Modelo grande demais.');
        const passos = obj.passos.map((p, i) => {
            const x = num(p?.x), y = num(p?.y), m = texto(p?.m, 60);
            if (!m || !Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x > 50000 || y > 50000)
                throw new Error('Passo ' + (i + 1) + ' inválido.');
            const s = { m, x, y };
            if (Number.isFinite(+p.e) && +p.e > 0) s.e = Math.min(ESPERA_MAX, Math.round(+p.e));
            if (p.b != null && texto(p.b, 60)) s.b = texto(p.b, 60);
            if (Array.isArray(p.c) && p.c.length === 2 && p.c.every(v => Number.isFinite(+v) && +v >= 0 && +v <= 1)) s.c = p.c.map(v => +v);
            if (p.obj) {
                if (!['alavanca','quebra'].includes(p.obj.t) || !texto(p.obj.id,80)) throw new Error('Objetivo inválido.');
                s.obj = {t:p.obj.t,id:texto(p.obj.id,80)};
            }
            return s;
        });
        return { formato: FORMATO, mapa, chave, nome: texto(obj.nome || chave, 60), w: num(obj.w) || 0, h: num(obj.h) || 0,
            criadoEm: num(obj.criadoEm) || 0, duracaoMs: num(obj.duracaoMs) || 0, versao: texto(obj.versao, 20), passos };
    }
    // Aceita um modelo ou uma gravação bruta do Aprendizado.
    function importar(textoJson, opcoes) {
        if (String(textoJson || '').length > 4000000) throw new Error('Arquivo grande demais.');
        let obj; try { obj = JSON.parse(textoJson); } catch (_) { throw new Error('O arquivo não é JSON válido.'); }
        return obj?.formato === 'arc-dungeon-v1' ? criarModelo(obj, opcoes) : validar(obj);
    }

    // Modelos embutidos vêm da pasta modelos-dg/ do repositório (build.py). Os locais têm prioridade.
    function embutidos(lista = globalThis.ARC_DG_MODELOS_EMBUTIDOS) {
        const saida = {};
        for (const m of Array.isArray(lista) ? lista : []) {
            try { const v = validar(m); saida[v.chave] = { ...v, origem: 'embutido' }; } catch (_) {}
        }
        return saida;
    }
    function armazem(storage, base = embutidos()) {
        const ler = () => { try { const v = JSON.parse(storage.getItem(CHAVE) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (_) { return {}; } };
        const todos = () => {
            const v = { ...base };
            for (const [k, m] of Object.entries(ler())) v[k] = { ...m, origem: 'local' };
            return v;
        };
        return {
            listar: () => Object.values(todos()),
            obter: (chave) => todos()[chave] || null,
            embutido: (chave) => base[chave] || null,
            porMapa: (mapa) => Object.values(todos()).find(m => m.mapa === mapa) || null,
            salvar(modelo) { const v = ler(); v[modelo.chave] = validar(modelo); storage.setItem(CHAVE, JSON.stringify(v)); return v[modelo.chave]; },
            // Apaga só a cópia local. Um modelo embutido continua disponível até outro substituí-lo.
            apagar(chave) { const v = ler(); delete v[chave]; storage.setItem(CHAVE, JSON.stringify(v)); },
            usar: () => storage.getItem(PREF) !== '0',
            definirUso: (on) => storage.setItem(PREF, on ? '1' : '0'),
        };
    }
    function exportar(modelo) { return JSON.stringify(validar(modelo), null, 1); }

    // Segue a rota do modelo. Devolve 'andando', 'acao', 'esperando', 'mapa', 'fim' ou 'falhou'.
    // As lutas ficam com o bot de Dungeon: ele só chama passo() quando não há monstro perto.
    // 3.31.0: parado 5 s longe do ponto devolve 'travado'. O bot de Dungeon passa a vez ao automático,
    // que resolve o obstáculo (quebrável, alavanca, estátua), e depois chama ressincronizar().
    const TRAVADO_MS = 5000;
    function criarReprodutor(modelo, agora = Date.now) {
        const passos = modelo.passos;
        let i = 0, desde = agora(), falhas = 0, esperaAte = 0, feito = false, ultimaPos = null, movidoEm = agora();
        function avancar() { i++; falhas = 0; desde = agora(); esperaAte = 0; feito = false; movidoEm = agora(); }
        // Depois do apoio, retoma no ponto mais próximo do personagem, mas nunca passa por cima de um
        // objetivo ainda não confirmado (alavanca, quebrável) nem de um botão/clique ainda não feito:
        // cruzar um trecho futuro não prova que o objetivo atual foi cumprido.
        function ressincronizar(C, confirmado) {
            desde = movidoEm = agora(); ultimaPos = null;
            if (!C || i >= passos.length) return i;
            const atual = passos[i];
            if ((atual.b || atual.c) && !feito) return i;
            let melhor = i, menor = Infinity;
            for (let j = i; j < passos.length; j++) {
                const p = passos[j];
                if (p.m !== C.M.nome) break;
                const pendente = p.obj ? !confirmado?.(p.obj) : false;
                const d = Math.hypot(p.x - C.px, p.y - C.py);
                if (d < menor) { menor = d; melhor = j; }
                if (pendente || (j > i && (p.b || p.c))) break;
            }
            if (melhor !== i) { i = melhor; falhas = 0; esperaAte = 0; feito = false; }
            return i;
        }
        async function passo(C, api) {
            if (i >= passos.length) return 'fim';
            let p = passos[i];
            if (p.m !== C.M.nome) {
                api.segura([]);
                return agora()-desde >= 8000 ? 'travado' : 'mapa';
            }
            if (p.obj) {
                api.segura([]);
                if (!api.confirmado?.(p.obj)) return 'objetivo';
                avancar(); return i >= passos.length ? 'fim' : 'andando';
            }
            const dist = Math.hypot(p.x - C.px, p.y - C.py);
            if (!ultimaPos || Math.hypot(C.px - ultimaPos.x, C.py - ultimaPos.y) >= 4) { ultimaPos = { x: C.px, y: C.py }; movidoEm = agora(); }
            if (dist > 28 && agora() - movidoEm >= TRAVADO_MS) { movidoEm = agora(); return 'travado'; }
            if (dist > 28) {
                if (!api.andaAte(C, { x: p.x, y: p.y, id: 'rota' + i }, 'rota:' + i)) {
                    // 3.31.1: caminho fechado quase sempre é um obstáculo que você abriu na gravação
                    // (quebrável, porta, estátua). Pede apoio ao automático em vez de pular pontos.
                    movidoEm = agora();
                    return 'travado';
                }
                if (agora()-desde > 20000) return 'travado';
                return 'andando';
            }
            api.segura([]);
            if (!feito) {
                if (p.b || p.c) {
                    if (agora() < esperaAte) return 'esperando';
                    const ok = p.b ? await api.botao(p.b) : api.clique(...p.c);
                    esperaAte = agora() + 700;
                    if (ok === false) {
                        if (++falhas >= 4) return 'travado';
                        return 'esperando';
                    }
                    feito = true; return 'acao';
                }
                feito = true;
                if (p.e) { esperaAte = agora() + p.e; return 'esperando'; }
            }
            if (agora() < esperaAte) return 'esperando';
            avancar();
            return i >= passos.length ? 'fim' : 'andando';
        }
        return { passo, atual: () => passos[i], ressincronizar, indice: () => i, total: passos.length, progresso: () => Math.round(100 * Math.min(i, passos.length) / passos.length) };
    }
    return { FORMATO, CHAVE, PREF, chaveDoMapa, criarModelo, validar, importar, exportar, embutidos, armazem, criarReprodutor };
});
