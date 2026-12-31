const assert = require('node:assert/strict');
const test = require('node:test');
const api = require('./unificado/integracao.js');

test('saúde do OCR distingue permissão, falha de rede e resposta válida', async (t) => {
    const el = { style: {} };
    const doc = { querySelector: () => el };
    const anterior = Object.getOwnPropertyDescriptor(globalThis, 'GM_xmlhttpRequest');
    t.after(() => anterior ? Object.defineProperty(globalThis, 'GM_xmlhttpRequest', anterior) : delete globalThis.GM_xmlhttpRequest);
    globalThis.GM_xmlhttpRequest = req => req.onerror();
    for (const [state, esperado] of [
        ['denied', 'acesso local bloqueado pelo navegador'],
        ['prompt', 'acesso local pendente de permissão'],
        ['granted', 'sem conexão com o serviço local'],
        [null, 'sem conexão com o serviço local']
    ]) {
        doc.defaultView = { navigator: { permissions: { async query({ name }) {
            if (!state || name === 'loopback-network') throw new TypeError();
            return { state };
        } } } };
        assert.equal(await api.verificarOCR(doc), false);
        assert.equal(el.textContent, esperado);
    }
    globalThis.GM_xmlhttpRequest = req => req.onload({ status: 200, responseText: '{"status":"ready","auth_required":false}' });
    assert.equal(await api.verificarOCR(doc), true);
    assert.equal(el.textContent, 'pronto, sem chave');
});

test('monitor do Completo recupera a sessão e respeita o controle do jogador', async (t) => {
    let run = null, ligado = true, cliques = 0, ciclo, requisicao;
    const runtime = { config: { modo: 'globais' }, core: { cfg: { ligado: true } }, atividadeAtual: () => 'globais' };
    const doc = {
        querySelector: s => s === '#arcbot-liga' ? { classList: { contains: () => ligado } } : null,
        querySelectorAll: () => [{ textContent: 'Iniciar automático', click() {
            cliques++;
            run = { estado: 'rodando' };
        } }]
    };
    for (const [nome, valor] of Object.entries({
        localStorage: { getItem: () => JSON.stringify(run) },
        GM_xmlhttpRequest: req => { requisicao = req; },
        setInterval: (fn, ms) => { assert.equal(ms, 10000); ciclo = fn; }
    })) {
        const anterior = Object.getOwnPropertyDescriptor(globalThis, nome);
        t.after(() => anterior ? Object.defineProperty(globalThis, nome, anterior) : delete globalThis[nome]);
        Object.defineProperty(globalThis, nome, { configurable: true, value: valor });
    }
    const pronto = () => requisicao.onload({ status: 200, responseText: '{"status":"ready","auth_required":false}' });
    async function verificar(esperado) {
        const promessa = ciclo();
        pronto();
        assert.equal(await promessa, esperado);
    }
    api.monitorarOCR(doc, runtime);
    requisicao.onerror();
    const offline = ciclo();
    requisicao.ontimeout();
    assert.equal(await offline, false);
    await verificar(true);
    await verificar(false);
    for (const estado of ['rodando','captcha_detectado','ocr_em_andamento','resposta_enviada','aguardando_resultado','aguardando_novo_captcha','cancelando_chefe']) {
        run = { estado };
        await verificar(false);
    }
    run = { estado: 'rodando', pausado: true };
    await verificar(false);
    run = { estado: 'encerrado_pelo_operador', restaurado: true };
    const pendente = ciclo();
    ligado = false;
    pronto();
    assert.equal(await pendente, false);
    ligado = true;
    runtime.core.cfg.ligado = false;
    await verificar(false);
    runtime.core.cfg.ligado = true;
    runtime.config.modo = 'sobrevivencia';
    await verificar(false);
    runtime.config.modo = 'diarias';
    runtime.atividadeAtual = () => 'sobrevivencia';
    await verificar(false);
    runtime.atividadeAtual = () => 'globais';
    await verificar(true);
    await verificar(false);
    assert.equal(cliques, 2);
});
