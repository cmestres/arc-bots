const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { criarRuntime, normalizarConfig, dentroJanelaChefes, CHAVE } = require('../unificado/runtime.js');
const { aplicarModoPendente } = require('../unificado/integracao.js');

// Brasília = UTC-3, sem horário de verão.
const hora = (h, m = 0) => new Date(Date.UTC(2026, 11, 23, h + 3, m));
const janela = (chefesInicio, chefesFim) => ({ chefesInicio, chefesFim });

test('janela comum inclui o início e exclui o fim', () => {
    const j = janela('07:00', '13:00');
    for (const [h, m, esperado] of [[6, 59, false], [7, 0, true], [12, 59, true], [13, 0, false], [23, 0, false]])
        assert.equal(dentroJanelaChefes(j, hora(h, m)), esperado, h + ':' + m);
});

test('janela que atravessa a meia-noite', () => {
    const j = janela('22:00', '02:00');
    for (const [h, m, esperado] of [[21, 59, false], [22, 0, true], [23, 59, true], [0, 0, true], [1, 59, true], [2, 0, false], [12, 0, false]])
        assert.equal(dentroJanelaChefes(j, hora(h, m)), esperado, h + ':' + m);
});

test('vazia, incompleta ou inválida mantém os chefes o dia todo; início igual ao fim também', () => {
    for (const j of [{}, janela('', ''), janela('07:00', ''), janela('', '13:00'), janela('25:00', '13:00'), janela('7:00', '13:00'), janela('07:00', '07:00')])
        assert.equal(dentroJanelaChefes(normalizarConfig(j), hora(3)), true, JSON.stringify(j));
});

function rt(modo, extra = {}) {
    const banco = new Map([[CHAVE, JSON.stringify({ modo, ...janela('07:00', '13:00'), ...extra })]]);
    const storage = { getItem: k => banco.get(k) ?? null, setItem: (k, v) => banco.set(k, String(v)), removeItem: k => banco.delete(k) };
    return { r: criarRuntime({ storage }), storage };
}

test('o horário sobrevive à recarga e só limita Chefes + Upar, inclusive pela Rotina', () => {
    const { r, storage } = rt('chefesXP');
    r.registrarCore({ cfg: { ligado: true }, bloqueado: () => false, pausar() {}, log() {}, status() {}, emEncontro: () => false });
    r.salvar({ chefesInicio: '08:30' });
    const recarregado = criarRuntime({ storage });
    assert.equal(recarregado.config.chefesInicio, '08:30'); assert.equal(recarregado.config.chefesFim, '13:00');
    assert.equal(recarregado.procurarChefesAgora(hora(8, 29)), false);
    assert.equal(recarregado.procurarChefesAgora(hora(8, 30)), true);
    assert.equal(rt('rotina', { rotinaAtividade: 'chefesXP' }).r.procurarChefesAgora(hora(20)), false);
    for (const modo of ['globais', 'upar', 'evento', 'chefesMineracao', 'chefesPesca', 'chefesDungeon'])
        assert.equal(rt(modo).r.procurarChefesAgora(hora(20)), true, modo);
});

const source = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-de-Chefes.user.js'), 'utf8');
const inicio = source.indexOf('    function concluirProgressaoCampo()'), fim = source.indexOf('    // ===================== v1.4:', inicio);
function busca() {
    const acoes = []; let dentro = false, arena = false, sorteio = false, liberado;
    const s = { entradaXPAte: 0, captchaDesde: 0, entradas: 0, cfg: { entrarChefes: true, entrarBaixaVida: true }, BUSCA_MS: 1000,
        localStorage: { getItem: () => null, setItem() {} }, document: { querySelector: () => ({ click() {} }) }, todos: () => [], visivel: () => false,
        Date: { now: () => 20000 }, pode: () => true, listaAberta: () => false,
        RT: { atividadeAtual: () => 'chefesXP', procurarChefesAgora: () => dentro },
        campoXP: () => ({ navegando: () => false, interromper() { acoes.push('interromper'); }, aguardar(fn) { acoes.push('farm'); liberado = fn; } }),
        naArena: () => arena, sorteioAberto: () => sorteio, status() {}, clicar() { acoes.push('clique'); }, fecharJanelaChefe() { acoes.push('fechar'); } };
    vm.runInNewContext(source.slice(inicio, fim) + ';globalThis.api={procurarChefe};', s);
    return { s, acoes, procurar: s.api.procurarChefe, livre: () => liberado(), dentro(v) { dentro = v; }, arena(v) { arena = v; }, sorteio(v) { sorteio = v; } };
}

test('fora do horário faz farm sem abrir a lista; ao abrir a janela volta a procurar chefe no ciclo seguinte', () => {
    const h = busca(); h.procurar();
    assert.deepEqual(h.acoes, ['fechar', 'farm']); assert.equal(h.livre(), true);
    h.dentro(true); assert.equal(h.livre(), false, 'a permissão do farm cai quando a janela abre');
    h.procurar(); assert.equal(h.acoes.at(-1), 'clique', 'abre a lista de chefes');
    h.dentro(false); h.procurar(); assert.equal(h.acoes.at(-1), 'farm', 'a janela fechou: volta ao farm');
});

test('fora do horário o farm respeita luta, sorteio, CAPTCHA e uma entrada recém-pedida', () => {
    const h = busca(); h.procurar();
    h.arena(true); assert.equal(h.livre(), false); h.arena(false);
    h.sorteio(true); assert.equal(h.livre(), false); h.sorteio(false);
    h.s.captchaDesde = 1; assert.equal(h.livre(), false); h.s.captchaDesde = 0;
    const antes = h.acoes.length; h.s.entradaXPAte = 27000; h.procurar();
    assert.equal(h.acoes.length, antes, 'espera a entrada já clicada terminar');
});

test('Play aplica o horário pendente só em Chefes + Upar', () => {
    for (const [modo, esperado] of [['chefesXP', true], ['upar', false]]) {
        const acoes = [], ids = { '#arc-modo-escolha': { value: modo }, '#arc-chefesxp-inicio': { value: '07:00' }, '#arc-chefesxp-fim': { value: '13:00' },
            '#arc-modo-aplicar': { click: () => acoes.push('aplicar') } };
        const cfg = { modo }, doc = { querySelector: sel => ids[sel] || null };
        const r = { config: cfg, core: { cfg: {} }, pausar: () => acoes.push('pausar') };
        assert.equal(aplicarModoPendente(doc, r), esperado, modo);
        Object.assign(cfg, janela('07:00', '13:00'));
        assert.equal(aplicarModoPendente(doc, r), false, modo + ' já salvo');
    }
});
