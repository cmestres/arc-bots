(function (factory) {
    'use strict';
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else api.montar(typeof unsafeWindow === 'undefined' ? window : unsafeWindow, document, sessionStorage);
})(function () {
    'use strict';
    const CHAVE = 'arcAprendizadoDadosV1';
    const ATIVO = 'arcAprendizadoAtivo';
    const campos = 'id t tipo kind nome x y w h r grupo ordem ativa ativo aberta aberto acesa aceso fechado fechada bloqueada liberada selada resolvida completa usada coletado estado valor alvo indice cor simbolo sentido direcao orientacao'.split(' ');
    function selecionar(obj, chaves = campos) {
        const saida = {};
        for (const k of chaves) {
            const v = obj?.[k];
            if (typeof v === 'boolean' || Number.isFinite(v)) saida[k] = v;
            if (typeof v === 'string') saida[k] = v.slice(0, 96);
        }
        return saida;
    }
    // Copia apenas regras de mapa conhecidas. Nunca serializa o iframe ou o estado completo do jogador.
    function regra(v, nivel = 0) {
        if (nivel > 5) return null;
        if (Array.isArray(v)) return v.slice(0, 300).map(x => regra(x, nivel + 1));
        if (v && typeof v === 'object') {
            const entradas = Object.entries(v).filter(([k]) =>
                /^[\w-]{1,60}$/.test(k) && !/token|senha|user|player|chat|email|cookie|session|secretKey/i.test(k));
            return Object.fromEntries(entradas.slice(0, 150).map(([k, x]) => [k, regra(x, nivel + 1)]));
        }
        return typeof v === 'string' ? v.slice(0, 96) : v;
    }
    const lista = v => Array.isArray(v) ? v : [];
    function lerRegras(M) {
        const dg = M.dg || {};
        const regras = {};
        for (const k of ['seq','seqGrupo','alavancas','abre','mimico','falsas','estatuas','selos','runas',
            'portas','portoes','pilares','placas','camaras','ordem','barreiras','chaves','puzzle','altares']) {
            if (dg[k] != null) regras[k] = regra(dg[k]);
        }
        return regras;
    }
    function mapa(M) {
        const dg = M.dg || {};
        return { ...selecionar(M, ['id','nome','dungeon','w','h','ks','andar']),
            chefePos: regra(M.chefePos), blocos: lista(M.blocks).map(b => selecionar(b)),
            armadilhas: lista(M.armadilhas).map(a => selecionar(a)), regras: lerRegras(M),
            camposDg: Object.keys(dg).filter(k => !k.startsWith('_')).slice(0, 100) };
    }
    function campo(root) {
        for (let i = 0; i < root.length; i++) {
            try {
                const f = root.frames[i];
                if (f.frameElement?.offsetParent !== null && f.VT_MAPA?.dungeon && f.VT_MP) return f;
            } catch (_) { /* outro domínio */ }
        }
        return null;
    }
    function ler(f, doc) {
        const V = f.VT_MP, M = f.VT_MAPA, d = V._dbg();
        const escala = +M.ks || 1.3;
        if (!Number.isFinite(d?.x) || !Number.isFinite(d?.y)) throw new Error('posição indisponível');
        const painel = doc.querySelector('.vt-chefe-hud');
        const hud = (painel?.innerText || painel?.textContent || '').replace(/\s+/g, ' ').trim()
            .split(/\bVocê/i)[0].replace(/\b\d+:\d\d\b/g, '').slice(0, 450);
        const objetos = lista(V._arm()).map(a => selecionar(a));
        const portas = lista(M.armadilhas).filter(a => a.aberta != null || a.bloqueada != null || a.t === 'barreira')
            .map(a => selecionar(a));
        const passagens = lista(M.blocks).filter(b => b.grupo != null)
            .map(b => selecionar(b, ['grupo','x','y','aberta','ativa','bloqueada']));
        const inimigos = lista(V._inim?.()).filter(m => !m.morto && !m.stats?.dead && m.stats?.hp !== 0);
        const chefe = inimigos.filter(m => m.boss || m.chefe || m.stats?.base?.maxHP >= 50000)
            .map(m => ({ ...selecionar(m, ['id','kind','name']), maxHP: m.stats?.base?.maxHP }));
        return { M, escala, x: Math.round(d.x * escala), y: Math.round(d.y * escala),
            estado: { hud, objetos, portas, passagens, regras: lerRegras(M), morto: !!d.morto, automatico: !!d.auto, inimigos: inimigos.length, chefe } };
    }
    function criar(dados, agora = Date.now) {
        const run = dados || { formato: 'arc-dungeon-v1', inicio: agora(), ativo: true, mapas: [],
            colunasRota: ['ms', 'mapa', 'x', 'y'], rota: [], eventos: [] };
        let atual = null, referencia, ultimo = {}, assinaturas = {};
        const tempo = () => agora() - run.inicio;
        function evento(tipo, dados = {}) {
            const ponto = atual ? { mapa: atual.indice, x: atual.x, y: atual.y } : {};
            run.eventos.push({ ms: tempo(), tipo, ...ponto, ...dados });
        }
        function sair() {
            if (atual) evento('campo_ausente');
            atual = null; referencia = null; ultimo = {}; assinaturas = {};
        }
        function registrar(amostra) {
            if (!run.ativo) return;
            if (!amostra) { sair(); return; }
            const { M, escala, x, y, estado } = amostra;
            const chave = [M.id, M.nome, M.andar, M.w, M.h].join('|');
            if (!atual || atual.chave !== chave || referencia !== M) {
                const dados = { ...mapa(M), escala };
                const assinatura = JSON.stringify(dados);
                let indice = run.mapas.findIndex(m => JSON.stringify(m) === assinatura);
                if (indice < 0) indice = run.mapas.push(dados) - 1;
                atual = { chave, indice, x, y };
                referencia = M; ultimo = {}; assinaturas = {};
                evento('entrada');
            }
            const anterior = run.rota.at(-1);
            if (!anterior || anterior[1] !== atual.indice || anterior[2] !== x || anterior[3] !== y || !ultimo.objetos) {
                run.rota.push([tempo(), atual.indice, x, y]);
            }
            atual.x = x; atual.y = y;
            const mudancas = {};
            for (const [k, valor] of Object.entries(estado)) {
                const sig = JSON.stringify(valor);
                if (sig === assinaturas[k]) continue;
                if ((k === 'objetos' || k === 'portas') && ultimo[k]?.length === valor.length) {
                    const itens = [];
                    valor.forEach((item, i) => {
                        if (JSON.stringify(item) !== JSON.stringify(ultimo[k][i])) itens.push([i, item]);
                    });
                    mudancas[k + 'Alterados'] = itens;
                } else mudancas[k] = valor;
                assinaturas[k] = sig;
                ultimo[k] = valor;
            }
            if (Object.keys(mudancas).length) evento('estado', mudancas);
        }
        function marcar(tipo, detalhe) {
            if (run.ativo && atual) evento(tipo, detalhe);
        }
        function alternar() {
            run.ativo = !run.ativo;
            evento(run.ativo ? 'retomada' : 'pausa');
            atual = null;
        }
        if (dados?.ativo) evento('recarga');
        return { run, registrar, marcar, alternar, emCampo: () => !!atual,
            nome: () => atual && (run.mapas[atual.indice].nome || 'Dungeon') };
    }
    function montar(root, doc, storage) {
        let dados, aviso = '', erro = '', anterior, ultimoSalvo = 0;
        try { dados = JSON.parse(storage.getItem(CHAVE)); } catch (_) { aviso = 'Não consegui recuperar a gravação anterior.'; }
        let gravador = criar(dados?.formato === 'arc-dungeon-v1' ? dados : null);
        const painel = doc.createElement('div');
        painel.id = 'arc-aprendizado';
        painel.style.cssText = 'position:fixed;top:12px;right:12px;z-index:2147483647;width:265px;max-width:92vw';
        const ui = painel.attachShadow({ mode: 'open' });
        ui.innerHTML = `<style>
          section{background:#111b29;color:#f4f8ff;border:1px solid #426077;border-radius:12px;padding:12px;font:13px/1.45 system-ui;box-shadow:0 6px 24px #0006}
          header,nav{display:flex;align-items:center;justify-content:space-between;gap:6px}
          header{font-weight:700}small{color:#adc5d8}p{margin:6px 0}strong{color:#60e8c9}
          button{font:inherit;background:#263a50;color:inherit;border:0;border-radius:6px;padding:5px 8px;cursor:pointer}
          button:hover{background:#395578}button:disabled{opacity:.5;cursor:default}
          #exportar{background:#69e3c4;color:#082127;font-weight:700;width:100%;margin:8px 0}
          #modelo{background:#f0c870;color:#2a1d04;font-weight:700;width:100%;margin:0 0 8px}
          #erro{color:#ffd486}#estado{overflow-wrap:anywhere}nav button{flex:1}
        </style>
        <section><header>ARC · Aprendizado <button id="min" title="Recolher ou expandir">−</button></header>
          <strong id="estado"></strong><div id="detalhes"><small id="contagem"></small>
          <p>Jogue manualmente. Marque um momento se quiser destacar uma interação.</p>
          <nav><button id="pausa">Pausar</button><button id="marcar">Marcar</button></nav>
          <button id="exportar">Finalizar e baixar JSON</button>
          <button id="modelo" title="O bot de Dungeon passa a repetir esta rota">Salvar como modelo da Dungeon</button>
          <nav><button id="novo">Nova gravação</button><button id="voltar">Voltar ao bot</button></nav>
          <small>Gravação local nesta aba. Baixe antes de fechar.</small></div>
          <div id="erro" role="status"></div></section>`;
        doc.body.appendChild(painel);
        const $ = id => ui.getElementById(id);
        function mostrar() {
            const { run } = gravador;
            $('estado').textContent = !run.ativo ? 'Pausado' : gravador.emCampo() ? '● Gravando · ' + gravador.nome()
                : run.mapas.length ? 'Fora da Dungeon · dados mantidos' : 'Aguardando entrada na Dungeon';
            $('contagem').textContent = run.rota.length + ' posições · ' + run.eventos.length + ' eventos';
            $('pausa').textContent = run.ativo ? 'Pausar' : 'Retomar';
            $('marcar').disabled = !gravador.emCampo();
            $('exportar').disabled = !run.rota.length;
            $('modelo').disabled = !run.rota.length;
            $('exportar').textContent = run.ativo ? 'Finalizar e baixar JSON' : 'Baixar JSON';
            $('erro').textContent = erro || aviso;
        }
        function salvar() {
            ultimoSalvo = Date.now();
            try {
                const json = JSON.stringify(gravador.run);
                if (json.length > 3500000) throw new Error('limite');
                storage.setItem(CHAVE, json);
            } catch (_) {
                if (gravador.run.ativo) gravador.alternar();
                aviso = 'Sem espaço. Baixe o JSON agora, antes de recarregar.';
            }
        }
        function clique(e) {
            if (!e.isTrusted || !gravador.emCampo() || !gravador.run.ativo) return;
            const alvo = e.target;
            if (alvo?.matches?.('canvas')) {
                const r = alvo.getBoundingClientRect();
                if (r.width && r.height) gravador.marcar('clique_canvas', {
                    u: Math.round(1000 * (e.clientX - r.left) / r.width) / 1000,
                    v: Math.round(1000 * (e.clientY - r.top) / r.height) / 1000 });
            } else {
                const b = alvo?.closest?.('.vt-chefe-hud button');
                if (b) gravador.marcar('botao_hud', { acao: b.textContent.trim().slice(0, 60) });
            }
        }
        doc.addEventListener('pointerdown', clique, true);
        function tick() {
            if (!gravador.run.ativo) return;
            try {
                const f = campo(root);
                if (anterior !== f?.document) {
                    anterior?.removeEventListener('pointerdown', clique, true);
                    anterior = f?.document;
                    anterior?.addEventListener('pointerdown', clique, true);
                }
                gravador.registrar(f ? ler(f, doc) : null);
                erro = !f && doc.querySelector('.vt-chefe-hud')?.offsetParent ? 'Mapa ainda sem leitura. Aguarde antes de avançar.' : '';
            } catch (_) { erro = 'Leitura indisponível. Tentando novamente…'; }
            if (Date.now() - ultimoSalvo >= 2000) salvar();
            mostrar();
        }
        $('min').onclick = () => {
            $('detalhes').hidden = !$('detalhes').hidden;
            $('min').textContent = $('detalhes').hidden ? '+' : '−';
        };
        $('marcar').onclick = () => {
            gravador.marcar('marcador'); salvar(); mostrar();
            $('marcar').textContent = 'Marcado ✓';
            setTimeout(() => { $('marcar').textContent = 'Marcar'; }, 1000);
        };
        $('pausa').onclick = () => { gravador.alternar(); salvar(); tick(); mostrar(); };
        $('exportar').onclick = () => {
            tick();
            const { run } = gravador;
            if (!run.rota.length) return;
            if (run.ativo) gravador.alternar();
            salvar();
            const blob = new Blob([JSON.stringify(run)], { type: 'application/json' });
            const a = doc.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'ARC-Dungeon-' + new Date(run.inicio).toISOString().replace(/[:.]/g, '-') + '.json';
            doc.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 30000);
            mostrar();
        };
        // Converte a gravação em modelo e guarda neste navegador. O bot de Dungeon passa a segui-lo.
        $('modelo').onclick = () => {
            tick();
            const MOD = globalThis.ARCDungeonModelo;
            if (!MOD) { erro = 'Módulo de modelos indisponível nesta versão.'; mostrar(); return; }
            try {
                if (gravador.run.ativo) gravador.alternar();
                salvar();
                const modelo = MOD.criarModelo(gravador.run, { lista: root.ARC_DUNGEON?.lista || {} });
                const armazem = MOD.armazem(root.localStorage);
                const antigo = armazem.obter(modelo.chave);
                if (antigo?.origem === 'local' && !root.confirm('Substituir o modelo salvo de ' + antigo.nome + '?')) return;
                armazem.salvar(modelo);
                aviso = 'Modelo de ' + modelo.nome + ' salvo (' + modelo.passos.length + ' passos). Use Voltar ao bot e escolha a Dungeon no modo Dungeon.';
                erro = '';
            } catch (e) { erro = e.message; }
            mostrar();
        };
        $('novo').onclick = () => {
            if (gravador.run.rota.length && !root.confirm('Substituir a gravação desta aba? Baixe o JSON anterior antes de continuar.')) return;
            gravador = criar(); aviso = ''; salvar(); tick(); mostrar();
        };
        $('voltar').onclick = () => {
            if (gravador.run.ativo && gravador.run.rota.length && !root.confirm('Pausar a gravação e recarregar o jogo? Os dados ficam nesta aba.')) return;
            if (gravador.run.ativo) gravador.alternar();
            salvar();
            if (aviso && gravador.run.rota.length && !root.confirm('A cópia local pode estar incompleta. Já baixou o JSON e deseja sair?')) return;
            storage.removeItem(ATIVO);
            root.location.reload();
        };
        window.addEventListener('pagehide', salvar);
        mostrar(); tick(); setInterval(tick, 200);
    }
    return { criar, montar, campo, ler, mapa };
});
