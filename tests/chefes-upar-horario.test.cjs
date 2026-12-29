const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { criarRuntime, normalizarConfig, dentroJanelaChefes, chefeNaJanelaChefes, procurarChefesAgoraEm, gerarFaixasChefesDinamicas, CHAVE } = require('../unificado/runtime.js');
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

test('Play aplica o horário pendente só em Chefes + Upar (faixas novas, cachê do painel)', () => {
    const faixas = JSON.stringify([{ inicio: '07:00', fim: '13:00' }]);
    for (const [modo, esperado] of [['chefesXP', true], ['upar', false]]) {
        const acoes = [], ids = { '#arc-modo-escolha': { value: modo },
            '#arc-chefesxp-faixas-json': { value: faixas }, '#arc-chefesxp-boss-json': { value: '[]' },
            '#arc-modo-aplicar': { click: () => acoes.push('aplicar') } };
        const cfg = { modo, chefesFaixas: [], chefesPorBoss: [] };
        const doc = { querySelector: sel => ids[sel] || null };
        const r = { config: cfg, core: { cfg: {} }, pausar: () => acoes.push('pausar') };
        assert.equal(aplicarModoPendente(doc, r), esperado, modo);
        if (esperado) {
            assert.deepEqual(acoes, ['pausar', 'aplicar'], 'aplica sem clique físico (DOM click)');
            cfg.chefesFaixas = [{ inicio: '07:00', fim: '13:00' }];
        }
        assert.equal(aplicarModoPendente(doc, r), false, modo + ' já salvo');
    }
    // Mudou o horário de um chefe pelo painel → pendente.
    const ids = { '#arc-modo-escolha': { value: 'chefesXP' }, '#arc-chefesxp-faixas-json': { value: faixas },
        '#arc-chefesxp-boss-json': { value: JSON.stringify([{ nome: 'Lichmor', inicio: '20:00', fim: '21:00' }]) },
        '#arc-modo-aplicar': { click() {} } };
    const cfg = { modo: 'chefesXP', chefesFaixas: [{ inicio: '07:00', fim: '13:00' }], chefesPorBoss: [] };
    const r = { config: cfg, core: { cfg: {} }, pausar() {} };
    const doc = { querySelector: sel => ids[sel] || null };
    assert.equal(aplicarModoPendente(doc, r), true);
    cfg.chefesPorBoss = [{ nome: 'Lichmor', faixas: [{ inicio: '20:00', fim: '21:00' }] }];
    assert.equal(aplicarModoPendente(doc, r), false);
});

test('3.43.36: várias faixas por dia (com virada da meia-noite) e faixa igual ao fim', () => {
    const cfg = normalizarConfig({ chefesFaixas: [{ inicio: '07:00', fim: '09:00' }, { inicio: '22:00', fim: '02:00' }] });
    assert.deepEqual(cfg.chefesFaixas, [{ inicio: '07:00', fim: '09:00' }, { inicio: '22:00', fim: '02:00' }]);
    assert.equal(cfg.chefesInicio, '07:00'); assert.equal(cfg.chefesFim, '09:00');
    for (const [h, m, ok] of [[6, 59, false], [7, 0, true], [8, 30, true], [9, 0, false], [12, 0, false], [21, 59, false],
        [22, 0, true], [23, 30, true], [0, 15, true], [1, 59, true], [2, 0, false]])
        assert.equal(dentroJanelaChefes(cfg, hora(h, m)), ok, h + ':' + m);
    // faixas inválidas são descartadas, mas as válidas continuam valendo
    assert.deepEqual(normalizarConfig({ chefesFaixas: [{ inicio: '07:00', fim: '25:99' }, { inicio: '10:00', fim: '11:00' }] }).chefesFaixas,
        [{ inicio: '10:00', fim: '11:00' }]);
    assert.deepEqual(normalizarConfig({ chefesFaixas: [] }).chefesFaixas, []);
    assert.equal(dentroJanelaChefes(normalizarConfig({ chefesFaixas: [] }), hora(3)), true);
});

test('3.43.37: com horário por nome de chefe, só os assinalados entram — na faixa deles; fora, só farm', () => {
    const cfg = normalizarConfig({ chefesFaixas: [{ inicio: '10:00', fim: '12:00' }], chefesPorBoss: [
        { nome: 'Lichmor', faixas: [{ inicio: '20:00', fim: '21:00' }, { inicio: '23:00', fim: '23:30' }] },
        { nome: 'Vulkaris', faixas: [{ inicio: '11:00', fim: '13:00' }] },
        { nome: 'lichmór★', faixas: [{ inicio: '08:00', fim: '08:30' }] },
    ] });
    // nomes normalizados (acento/caixa/★) caem no mesmo chefe e juntam as faixas
    assert.equal(cfg.chefesPorBoss.length, 2);
    assert.deepEqual(cfg.chefesPorBoss[0].faixas, [{ inicio: '20:00', fim: '21:00' }, { inicio: '23:00', fim: '23:30' }, { inicio: '08:00', fim: '08:30' }]);
    assert.equal(chefeNaJanelaChefes(cfg, 'Lichmor', hora(10, 30)), false, 'fora da faixa dele, mesmo na janela geral');
    assert.equal(chefeNaJanelaChefes(cfg, 'LICHMOR', hora(20, 15)), true);
    assert.equal(chefeNaJanelaChefes(cfg, 'Lichmór', hora(8, 10)), true);
    assert.equal(chefeNaJanelaChefes(cfg, 'Vulkaris', hora(11, 30)), true);
    assert.equal(chefeNaJanelaChefes(cfg, 'Vulkaris', hora(12, 30)), true, 'a faixa própria pode passar da janela geral');
    assert.equal(chefeNaJanelaChefes(cfg, 'Vulkaris', hora(10, 30)), false, 'antes da faixa dele fica só farm');
    assert.equal(chefeNaJanelaChefes(cfg, 'Outro Chefe', hora(10, 30)), false, 'não assinalado fica de fora mesmo na janela geral');
    assert.equal(chefeNaJanelaChefes(cfg, 'Outro Chefe', hora(20, 15)), false);
    // a lista só abre se algum chefe assinalado está na faixa dele agora (a janela geral é ignorada)
    assert.equal(procurarChefesAgoraEm(cfg, hora(10, 30)), false);
    assert.equal(procurarChefesAgoraEm(cfg, hora(11, 30)), true);
    assert.equal(procurarChefesAgoraEm(cfg, hora(15)), false);
    assert.equal(procurarChefesAgoraEm(cfg, hora(20, 15)), true);
    assert.equal(procurarChefesAgoraEm(cfg, hora(8, 10)), true);
    // apenas um chefe assinalado: os demais favoritos não são procurados
    const soBoss = normalizarConfig({ chefesPorBoss: [{ nome: 'Lichmor', faixas: [{ inicio: '20:00', fim: '21:00' }] }] });
    assert.equal(chefeNaJanelaChefes(soBoss, 'Outro', hora(15)), false);
    assert.equal(chefeNaJanelaChefes(soBoss, 'Lichmor', hora(15)), false);
    assert.equal(chefeNaJanelaChefes(soBoss, 'Lichmor', hora(20, 30)), true);
    assert.equal(procurarChefesAgoraEm(soBoss, hora(15)), false);
    assert.equal(procurarChefesAgoraEm(soBoss, hora(20, 30)), true);
    // sem horário por chefe, as faixas gerais continuam valendo (vazio = dia todo)
    const geral = normalizarConfig({ chefesFaixas: [{ inicio: '07:00', fim: '09:00' }] });
    assert.equal(chefeNaJanelaChefes(geral, 'Outro', hora(8)), true);
    assert.equal(chefeNaJanelaChefes(geral, 'Outro', hora(10)), false);
    assert.equal(chefeNaJanelaChefes(normalizarConfig({}), 'Outro', hora(3)), true);
});

test('3.43.36: runtime expõe chefeNaJanela e mantém o comportamento antigo de chefesInicio/Fim', () => {
    const { r } = rt('chefesXP', { chefesFaixas: [{ inicio: '07:00', fim: '09:00' }, { inicio: '22:00', fim: '02:00' }],
        chefesPorBoss: [{ nome: 'Lichmor', faixas: [{ inicio: '20:00', fim: '21:00' }] }] });
    assert.equal(r.config.modo, 'chefesXP');
    assert.equal(r.chefeNaJanela('Lichmor', hora(10)), false);
    assert.equal(r.chefeNaJanela('Lichmor', hora(20, 30)), true);
    assert.equal(r.chefeNaJanela('Outro', hora(10)), false);
    assert.equal(r.chefeNaJanela('Outro', hora(8)), false, 'com horário por chefe, não assinalado não entra');
    assert.equal(r.procurarChefesAgora(hora(20, 30)), true);
    assert.equal(r.procurarChefesAgora(hora(10)), false);
    assert.equal(r.procurarChefesAgora(hora(8)), false, 'janela geral ignorada quando há horário por chefe');
    // salvar só o par antigo reescreve a faixa única
    r.registrarCore({ cfg: { ligado: true }, bloqueado: () => false, pausar() {}, log() {}, status() {}, emEncontro: () => false });
    r.salvar({ chefesInicio: '08:30', chefesFim: '13:00' });
    const recarregado = criarRuntime({ storage: rt('chefesXP', { chefesInicio: '08:30', chefesFim: '13:00' }).storage });
    assert.deepEqual(recarregado.config.chefesFaixas, [{ inicio: '08:30', fim: '13:00' }]);
    assert.equal(recarregado.config.chefesInicio, '08:30'); assert.equal(recarregado.config.chefesFim, '13:00');
});

test('3.43.97: horário configurado só limita Chefes + Upar; em Chefes globais o favorito entra sempre', () => {
    const cfg = { chefesFaixas: [{ inicio: '07:00', fim: '09:00' }], chefesPorBoss: [{ nome: 'Lichmor', faixas: [{ inicio: '20:00', fim: '21:00' }] }] };
    const globais = rt('globais', cfg).r;
    assert.equal(globais.chefeNaJanela('Lichmor', hora(10)), true);
    assert.equal(globais.chefeNaJanela('Outro', hora(10)), true);
    const upar = rt('chefesXP', cfg).r;
    assert.equal(upar.chefeNaJanela('Lichmor', hora(10)), false);
    assert.equal(upar.chefeNaJanela('Outro', hora(10)), false);
});

test('3.43.36: Chefes + Upar pula o chefe fora do horário dele e escolhe o próximo liberado', () => {
    const src = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-de-Chefes.user.js'), 'utf8');
    const ini = src.indexOf('    function identificarChefe('), fim = src.indexOf('    function mapearHabilidades()', ini);
    const s = { RT: { chefeNaJanela: (nome) => nome !== 'Lichmor' }, localStorage: { getItem: () => null }, Date };
    vm.runInNewContext(src.slice(ini, fim) + ';globalThis.api={chefeForaDoHorario};', s);
    const linha = (nome) => ({ getAttribute: () => null, querySelector: sel => /wb-name|wb-nome|strong|data-boss-name/.test(sel) ? { innerText: nome + '★' } : null });
    const botao = (nome) => ({ closest: () => linha(nome) });
    assert.equal(s.api.chefeForaDoHorario(botao('Lichmor')), true);
    assert.equal(s.api.chefeForaDoHorario(botao('Vulkaris')), false);
});

test('3.43.41: recarregar a página na arena não pausa o bot por build ainda não lida', () => {
    const banco = new Map([[CHAVE, JSON.stringify({ modo: 'chefesXP', builds: { chefesXP: 1 } })]]);
    const storage = { getItem: k => banco.get(k) ?? null, setItem: (k, v) => banco.set(k, String(v)), removeItem: k => banco.delete(k) };
    const r = criarRuntime({ storage });
    const acoes = [];
    const core = (arena) => ({ cfg: { ligado: true }, bloqueado: () => false, pausar: () => acoes.push('pausar'), log: m => acoes.push('log:' + m), status() {},
        emEncontro: () => arena, buildAtiva: () => null, garantirBuild: () => { acoes.push('garantir'); return false; } });
    r.registrarCore(core(true));
    assert.equal(r.prepararModo(), true, 'na arena, build desconhecida após F5: segue');
    assert.deepEqual(acoes, []);
    r.registrarCore(core(false));
    assert.equal(r.prepararModo(), false, 'no campo, confirma a build normalmente');
    assert.deepEqual(acoes, ['garantir']);
    // build lida e diferente na arena: continua pedindo a troca
    acoes.length = 0;
    r.registrarCore({ ...core(true), buildAtiva: () => 2 });
    assert.equal(r.prepararModo(), false);
    assert.deepEqual(acoes, ['pausar', 'log:Troque para Build 1 antes de continuar.']);
});

const minFaixa = f => {
    const [h, m] = f.inicio.split(':').map(Number);
    return h * 60 + m;
};
const intervaloFaixa = f => {
    const i = minFaixa(f);
    let fim = f.fim.split(':').map(Number).reduce((h, m) => h * 60 + m, 0);
    if (fim <= i) fim += 1440;
    return [i, fim];
};
const validarAgendaDinamica = (faixas, totalMin) => {
    assert.ok(faixas.length >= 1);
    let soma = 0;
    faixas.forEach((f, idx) => {
        const [i, fim] = intervaloFaixa(f);
        const dur = fim - i;
        assert.ok(i >= 0 && fim <= 1440, f.inicio + '–' + f.fim + ' fora do dia');
        assert.ok(dur >= 60 && dur <= 180, 'bloco de 1h a 3h');
        assert.equal(dur % 30, 0, 'bloco múltiplo de 30 min');
        assert.equal(i % 30, 0, 'início múltiplo de 30 min');
        soma += dur;
        if (idx) {
            const pausa = i - intervaloFaixa(faixas[idx - 1])[1];
            assert.ok(pausa >= 30 && pausa <= 180, 'pausa de 30 min a 3h: ' + pausa);
        }
    });
    assert.equal(soma, totalMin, 'soma diária igual ao total configurado');
};

test('3.43.108: agenda dinâmica sorteia blocos, pausas e 70/30 de forma determinística por dia', () => {
    const cfg = normalizarConfig({ chefesDinamico: true, chefesDinamicoMin: 600 });
    assert.equal(cfg.chefesDinamico, true);
    assert.equal(cfg.chefesDinamicoMin, 600);
    assert.equal(cfg.chefesDinamicoDistribuicao, 'padrao');
    assert.equal(normalizarConfig({ chefesDinamicoMin: 30 }).chefesDinamicoMin, 240);
    assert.equal(normalizarConfig({ chefesDinamicoMin: 1200 }).chefesDinamicoMin, 240);
    const dia = hora(12);
    const a = gerarFaixasChefesDinamicas(cfg, dia);
    assert.deepEqual(gerarFaixasChefesDinamicas(cfg, dia), a, 'mesmo dia: mesmo sorteio');
    assert.notDeepEqual(gerarFaixasChefesDinamicas(cfg, new Date(dia.getTime() + 86400000)), a, 'outro dia: novo sorteio');
    validarAgendaDinamica(a, 600);
    const mad = a.filter(f => { const [i, fim] = intervaloFaixa(f); return i < 300 && fim <= 300; });
    const madMin = mad.reduce((s, f) => { const [i, fim] = intervaloFaixa(f); return s + fim - i; }, 0);
    assert.equal(madMin, 180, '30% do total na madrugada em 10h');
    const diaMin = a.reduce((s, f) => { const [i, fim] = intervaloFaixa(f); return s + fim - i; }, 0) - madMin;
    assert.equal(diaMin, 420, '70% do total entre 05:00 e 00:00 em 10h');
    // máximos: 15h continua válido nos três planos
    for (const distribuicao of ['padrao', 'semMadrugada', 'aleatorio']) {
        const max = normalizarConfig({ chefesDinamico: true, chefesDinamicoMin: 900, chefesDinamicoDistribuicao: distribuicao });
        validarAgendaDinamica(gerarFaixasChefesDinamicas(max, dia), 900);
    }
});

test('3.43.108: opções sem madrugada e sorteio livre respeitam janelas e horários', () => {
    const dia = hora(12);
    const semMad = normalizarConfig({ chefesDinamico: true, chefesDinamicoMin: 600, chefesDinamicoDistribuicao: 'semMadrugada' });
    const fSem = gerarFaixasChefesDinamicas(semMad, dia);
    validarAgendaDinamica(fSem, 600);
    assert.ok(fSem.every(f => intervaloFaixa(f)[0] >= 300), 'nenhum bloco antes de 05:00');
    const livre = normalizarConfig({ chefesDinamico: true, chefesDinamicoMin: 600, chefesDinamicoDistribuicao: 'aleatorio' });
    validarAgendaDinamica(gerarFaixasChefesDinamicas(livre, dia), 600);
    // dentroJanela/procurar usam exatamente os blocos sorteados; agenda dinâmica ignora faixas manuais
    const comManual = normalizarConfig({ ...semMad, chefesFaixas: [{ inicio: '20:00', fim: '21:00' }],
        chefesPorBoss: [{ nome: 'Lichmor', faixas: [{ inicio: '20:00', fim: '21:00' }] }] });
    const emMin = m => new Date(Date.UTC(2026, 11, 23, 3, 0) + m * 60000);
    const f0 = fSem[0]; const [ini, fim] = intervaloFaixa(f0);
    assert.equal(dentroJanelaChefes(comManual, emMin(ini)), true);
    assert.equal(procurarChefesAgoraEm(comManual, emMin(ini)), true);
    assert.equal(chefeNaJanelaChefes(comManual, 'Lichmor', emMin(ini)), true);
    assert.equal(dentroJanelaChefes(comManual, emMin(fim)), false, 'fim do bloco é exclusivo');
    assert.equal(procurarChefesAgoraEm(comManual, emMin(20 * 60 + 30)), false, 'faixa manual ignorada');
});

test('3.43.108: Play detecta agenda dinâmica pendente em Chefes + Upar', () => {
    const ids = {
        '#arc-modo-escolha': { value: 'chefesXP' },
        '#arc-chefesxp-faixas-json': { value: '[]' },
        '#arc-chefesxp-boss-json': { value: '[]' },
        '#arc-chefesxp-dinamico': { checked: true },
        '#arc-chefesxp-dinamico-horas': { value: '10' },
        '#arc-chefesxp-dinamico-sem-madrugada': { checked: false },
        '#arc-chefesxp-dinamico-aleatorio': { checked: false },
        '#arc-modo-aplicar': { click() {} },
    };
    const doc = { querySelector: sel => ids[sel] || null };
    const cfg = { modo: 'chefesXP', chefesFaixas: [], chefesPorBoss: [], chefesDinamico: false, chefesDinamicoMin: 240,
        chefesDinamicoDistribuicao: 'padrao' };
    const r = { config: cfg, core: { cfg: {} }, pausar() {} };
    assert.equal(aplicarModoPendente(doc, r), true);
    Object.assign(cfg, { chefesDinamico: true, chefesDinamicoMin: 600 });
    assert.equal(aplicarModoPendente(doc, r), false);
    ids['#arc-chefesxp-dinamico-aleatorio'].checked = true;
    assert.equal(aplicarModoPendente(doc, r), true);
});
