const test = require('node:test');
const assert = require('node:assert/strict');
const observador = require('./helpers/observador-harness.cjs');
const { identificarChefe, fecharCaptcha } = require('../audit/ARC-Observador-Captcha.user.js');

async function esgotar(h, tipo = 'offline', antesUltima = () => {}) {
    for (let i = 0; i < 3; i++) {
        const req = await h.request(i);
        if (i === 2) antesUltima();
        if (tipo === 'offline') req.onerror();
        else if (tipo === 'timeout') req.ontimeout();
        else await req.onload({ status: tipo === 'http' ? 500 : 200, responseText: JSON.stringify({ status: 'abstain' }) });
        assert.equal(h.s.downloads.length, 0, 'falhas não abrem downloads');
        if (i < 2) {
            assert.equal(h.s.cancelClicks, 0);
            assert.equal(h.hooks.getRun().estado, 'aguardando_novo_captcha');
            h.s.now += 3000; h.hooks.observar();
        }
    }
}

test('três falhas fecham o desafio e liberam nova entrada com contadores zerados', { timeout: 3000 }, async () => {
    for (const tipo of ['absteve', 'http', 'offline', 'timeout']) {
        const h = observador({ captcha: true });
        await esgotar(h, tipo);
        assert.equal(h.s.value, '', tipo);
        assert.equal(h.s.requests.length, 3);
        assert.equal(h.s.cancelClicks, 1, tipo);
        h.hooks.observar();
        assert.equal(h.hooks.getRun().estado, 'rodando');
        assert.equal(h.hooks.getRun().tentativasChefe, 0);
        assert.equal(h.s.botLigado, true);
        assert.equal(h.hooks.getRun().entradasLiberadas, 0);
        assert.equal(h.hooks.getRun().desistencias, 1);
        const ignorados = JSON.parse(h.storage.get('arcBotChefesIgnorados') || '{}');
        assert.equal(ignorados['nome:krumdar'], undefined);
        h.s.captcha = true;
        h.hooks.observar();
        await h.request(3);
        assert.equal(h.hooks.getRun().tentativasChefe, 1);
    }
});

test('duas respostas recusadas e terceira aceita retomam o combate sem fechar a janela', { timeout: 3000 }, async () => {
    const h = observador({ captcha: true, rejeicoes: 2 });
    for (let i = 0; i < 3; i++) {
        const { promise } = await h.candidato(i);
        await h.timer(); await promise;
        h.hooks.observar();
    }
    assert.equal(h.s.requests.length, 3);
    assert.equal(h.s.respostas, 3);
    assert.equal(h.s.cancelClicks, 0);
    assert.equal(h.hooks.getRun().estado, 'rodando');
    assert.equal(h.s.botLigado, true);
    assert.equal(h.hooks.getRun().entradasLiberadas, 1);
    assert.equal(h.hooks.getRun().imagens.some((i) => i.dataUrl), false);
    assert.equal(h.s.downloads.length, 0);
    h.button('Encerrar').click(); h.hooks.observar(); h.button('Encerrar').click();
    assert.equal(h.s.downloads.length, 1);
    assert.match(h.s.downloads[0].nome, /^arc-captcha-relatorio-final-/);
    const report = JSON.parse(await h.s.downloads[0].blob.text());
    assert.equal(report.resumo.respostasEnviadas, 3);
    assert.equal(report.resumo.falhas, 2);
    assert.equal(report.resumo.entradasLiberadas, 1);
    assert.equal(report.imagens.length, 3);
    assert.equal(report.imagens.some((i) => i.dataUrl), false);
    assert.equal(JSON.stringify(report).includes('token-apenas-local'), false);
});

test('três respostas recusadas fecham o desafio sem bloquear uma nova entrada', { timeout: 3000 }, async () => {
    const h = observador({ captcha: true, rejeicoes: 3 });
    for (let i = 0; i < 3; i++) {
        const { promise } = await h.candidato(i);
        await h.timer(); await promise; h.hooks.observar();
    }
    h.hooks.observar();
    assert.equal(h.s.requests.length, 3);
    assert.equal(h.s.respostas, 3);
    assert.equal(h.s.cancelClicks, 1);
    assert.equal(h.hooks.getRun().estado, 'rodando');
    assert.equal(h.s.botLigado, true);
    assert.equal(h.hooks.getRun().tentativasChefe, 0);
    assert.equal(JSON.parse(h.storage.get('arcBotChefesIgnorados') || '{}')['nome:krumdar'], undefined);
    assert.equal(h.s.downloads.length, 0);
    assert.equal(h.hooks.getRun().imagens.some((i) => i.dataUrl), false);
});

test('cancelamento dentro de Dungeon não conta entrada liberada', { timeout: 3000 }, async () => {
    const runtime = { config: { modo: 'dungeon' }, emEncontro: () => true, core: { cfg: {}, liberarCaptcha() {} } };
    const h = observador({ captcha: true, runtime });
    await esgotar(h); h.hooks.observar();
    assert.equal(h.hooks.getRun().estado, 'rodando');
    assert.equal(h.hooks.getRun().entradasLiberadas, 0);
    assert.equal(h.hooks.getRun().desistencias, 1);
});

test('o botão Nova imagem pode renovar um desafio sem candidato do OCR', { timeout: 3000 }, async () => {
    const h = observador({ captcha: true, renovarDisponivel: true });
    const req = await h.request(0);
    await req.onload({ status: 200, responseText: JSON.stringify({ status: 'abstain' }) });
    h.hooks.observar(); h.hooks.observar();
    await h.request(1);
    assert.equal(h.s.refreshClicks, 1);
    assert.notEqual(JSON.parse(h.s.requests[0].data).sha256, JSON.parse(h.s.requests[1].data).sha256);
    assert.equal(h.hooks.getRun().imagens.filter((i) => i.dataUrl).length, 1);
});

test('OCR funciona sem chave salva e ainda reconhece a entrada liberada', { timeout: 3000 }, async () => {
    const h = observador({ captcha: true, token: '' });
    const { promise, req } = await h.candidato();
    assert.equal(req.headers['X-ARC-Audit-Token'], undefined);
    await h.timer(); await promise; h.hooks.observar();
    assert.equal(h.hooks.getRun().entradasLiberadas, 1);
    assert.equal(h.s.botLigado, true);
    assert.equal(h.hooks.getRun().imagens.some((i) => i.dataUrl), false);
});

test('sem chave configurada é possível iniciar o ensaio pelo painel', () => {
    const h = observador({ token: '', registro: false });
    h.button('Iniciar automático').click();
    assert.equal(h.hooks.getRun().modo, 'automatico');
    assert.equal(h.hooks.getRun().estado, 'rodando');
});

test('uma entrada aceita continua o bot depois de horas e de milhares de entradas', { timeout: 3000 }, async () => {
    const h = observador({ captcha: true });
    h.hooks.getRun().entradas = 100000;
    const { promise } = await h.candidato();
    h.s.now += 24 * 3600000;
    await h.timer(); await promise; h.hooks.observar();
    assert.equal(h.hooks.getRun().estado, 'rodando');
    assert.equal(h.hooks.getRun().entradasLiberadas, 1);
    assert.equal(h.s.botLigado, true);
    assert.equal(h.s.downloads.length, 0);
});

test('sem confirmação de fechamento mantém o ensaio aguardando sem repetir o clique', { timeout: 3000 }, async () => {
    const h = observador({ captcha: true, cancelFecha: false });
    await esgotar(h); h.s.now += 3000;
    h.hooks.observar(); h.hooks.observar();
    assert.equal(h.hooks.getRun().estado, 'cancelando_chefe');
    assert.equal(h.s.cancelClicks, 1);
    assert.equal(h.s.downloads.length, 0);
    h.s.captcha = false; h.hooks.observar();
    assert.equal(h.s.botLigado, true);
});

test('sem botão de fechar não clica fora do desafio nem encerra o ensaio', { timeout: 3000 }, async () => {
    const h = observador({ captcha: true, cancelarDisponivel: false });
    await esgotar(h); h.hooks.observar();
    assert.equal(h.hooks.getRun().estado, 'cancelando_chefe');
    assert.equal(h.s.cancelClicks, 0);
    assert.equal(h.s.downloads.length, 0);
});

test('chefe não identificado também pode gerar nova entrada sem bloqueio', { timeout: 3000 }, async () => {
    const h = observador({ captcha: true, chefe: null });
    await esgotar(h); h.hooks.observar();
    assert.equal(h.s.cancelClicks, 1);
    assert.equal(h.hooks.getRun().estado, 'rodando');
    assert.equal(h.s.botLigado, true);
    assert.equal(JSON.parse(h.storage.get('arcBotChefesIgnorados') || '{}').nao_identificado, undefined);
});

test('o cancelamento na terceira falha respeita a pausa do operador', { timeout: 3000 }, async () => {
    const h = observador({ captcha: true });
    await esgotar(h, 'offline', () => h.hooks.definirPausa(true));
    assert.equal(h.s.cancelClicks, 0);
    h.hooks.definirPausa(false); h.hooks.observar(); h.hooks.observar();
    assert.equal(h.s.cancelClicks, 1);
    assert.equal(h.s.botLigado, true);
});

test('milhares de entradas e desistências não encerram nem exportam automaticamente', { timeout: 3000 }, async () => {
    const h = observador({ captcha: true });
    h.hooks.getRun().entradas = 100000;
    h.s.now += 2 * 3600000;
    await esgotar(h); h.hooks.observar(); h.hooks.observar();
    assert.equal(h.hooks.getRun().estado, 'rodando');
    assert.equal(h.s.botLigado, true);
    assert.equal(h.s.downloads.length, 0);
    h.button('Encerrar').click();
    assert.equal(h.s.downloads.length, 1);
    const report = JSON.parse(await h.s.downloads[0].blob.text());
    assert.equal(report.resumo.falhas, 3);
    assert.equal(report.resumo.chefesDesistidos, 1);
});

test('erro do OCR depois de horas aguarda outra tentativa em vez de encerrar', { timeout: 3000 }, async () => {
    const h = observador({ captcha: true });
    const req = await h.requestReady;
    h.s.now += 10 * 3600000; req.onerror();
    assert.equal(h.hooks.getRun().estado, 'aguardando_novo_captcha');
    assert.equal(h.s.cancelClicks, 0);
    assert.equal(h.s.botLigado, false);
    assert.equal(h.s.downloads.length, 0);
});

test('respostas antigas não interferem na tentativa seguinte', { timeout: 3000 }, async () => {
    const h = observador({ captcha: true });
    const primeira = await h.request(0);
    primeira.onerror(); h.s.now += 3000; h.hooks.observar();
    await h.request(1);
    primeira.onerror(); await primeira.onload({ status: 200, responseText: '{}' });
    assert.equal(h.hooks.getRun().estado, 'ocr_em_andamento');
    assert.equal(h.hooks.getRun().tentativasChefe, 2);
});

test('pausar não exporta; o relatório final preserva mais de cem eventos', async () => {
    const h = observador();
    for (let i = 0; i < 110; i++) h.hooks.getRun().eventos.push({ tipo: 'falha_captcha', motivo: 'teste', tentativa: i });
    h.hooks.definirPausa(true); h.hooks.definirPausa(false);
    assert.equal(h.s.downloads.length, 0);
    h.button('Encerrar').click();
    const report = JSON.parse(await h.s.downloads[0].blob.text());
    assert.equal(report.resumo.falhas, 110);
    assert.equal(report.resumo.falhasPorMotivo.teste, 110);
    assert.ok(report.eventos.length > 110);
});

test('sem imagem renovada não repete uma resposta já enviada', { timeout: 3000 }, async () => {
    const h = observador({ captcha: true });
    const { promise } = await h.candidato();
    await h.timer(); await promise;
    h.s.captcha = true; h.s.arena = false; h.s.now += 20000;
    h.hooks.observar(); h.s.now += 3000; h.hooks.observar(); h.hooks.observar();
    assert.equal(h.s.requests.length, 1);
    assert.equal(h.s.respostas, 1);
    assert.equal(h.s.cancelClicks, 1);
    assert.equal(h.hooks.getRun().estado, 'rodando');
});

test('o clique de entrada registra o chefe e reinicia só o contador por chefe', () => {
    const h = observador();
    h.hooks.getRun().tentativasChefe = 3;
    const linha = { getAttribute: () => null, querySelector: () => ({ textContent: 'Thálzor ★' }) };
    const b = { textContent: 'Entrar', closest: (sel) => sel.includes('.wb-row') ? linha : {} };
    h.emit('click', { target: { closest: (sel) => sel === 'button' ? b : null }, isTrusted: false });
    assert.equal(h.hooks.getRun().chefeAtual.chave, 'nome:thalzor');
    assert.equal(h.hooks.getRun().entradas, 2);
    assert.equal(h.hooks.getRun().tentativasChefe, 0);
});

test('identificação usa o id estável; X com rótulo Cancelar fecha dentro do desafio', () => {
    const linha = { getAttribute: (k) => k === 'data-boss-id' ? 'BOSS-4' : null, querySelector: () => ({ textContent: 'Thálzor ★' }) };
    assert.equal(identificarChefe({ closest: () => linha }).chave, 'id:boss-4');
    let clicks = 0;
    const b = { disabled: false, textContent: '×', getAttribute: () => 'Cancelar', click: () => clicks++, getBoundingClientRect: () => ({ width: 20, height: 20 }) };
    const body = {}, doc = { body, defaultView: { getComputedStyle: () => ({ visibility: 'visible', display: 'block' }) } };
    assert.equal(fecharCaptcha({ container: { parentElement: body, querySelectorAll: () => [b] } }, doc), true);
    assert.equal(clicks, 1);
});
