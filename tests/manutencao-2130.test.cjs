const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { criarRuntime } = require('../unificado/runtime.js');

const src = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-de-Chefes.user.js'), 'utf8');
function trecho(a, b) {
    const i = src.indexOf(a), j = src.indexOf(b, i);
    assert.ok(i >= 0 && j > i, a);
    return src.slice(i, j);
}
const ctx = {};
vm.runInNewContext(trecho('    function numeroBR(texto)', '    function lerBanca(p)') +
    trecho('    function planejarBanca(', '    function mochilaQuaseCheia()') +
    ';this.numeroBR=numeroBR;this.planejarBanca=planejarBanca;', ctx);
const { numeroBR, planejarBanca } = ctx;

test('números do Valtor em vários formatos', () => {
    assert.equal(numeroBR('2740.29'), 2740.29);
    assert.equal(numeroBR('12539.5'), 12539.5);
    assert.equal(numeroBR('2.740'), 2740);
    assert.equal(numeroBR('2.740,29'), 2740.29);
    assert.equal(numeroBR('3057'), 3057);
    assert.ok(Number.isNaN(numeroBR('')));
});

const item = (nome, preco, pct, anunciadoH = 6) => ({ el: { nome }, nome, preco, pct, anunciadoH, restaH: 168 - anunciadoH });

test('banca reprecifica só preço errado (muito abaixo da média), mais baratos primeiro; acima da média fica', () => {
    const itens = [item('Talismã', 158, -99), item('Lâmina', 3057, -5), item('Lança cara', 3446, 6), item('Arco', 94, -97), item('Sem ref', 1500, NaN), item('Escudo caro', 4000, 68)];
    const plano = planejarBanca(itens, { max: 20, limite: 5 });
    assert.deepEqual([...plano.cancelar].map(x => x.nome), ['Arco', 'Talismã']);
    assert.equal(plano.renovar.length, 0);
});

test('banca cheia libera encalhados do menor valor, respeitando dias e limite', () => {
    const itens = Array.from({ length: 20 }, (_, i) => item('I' + i, 1000 + i * 100, -5, i < 4 ? 72 : 10));
    const plano = planejarBanca(itens, { max: 20, dias: 2, limite: 3 });
    assert.deepEqual([...plano.cancelar].map(x => x.nome), ['I0', 'I1', 'I2']);
    assert.match(plano.cancelar[0].motivo, /3 dias sem vender/);
    assert.equal(planejarBanca(itens.slice(0, 19), { max: 20, dias: 2, limite: 3 }).cancelar.length, 0, 'com vaga não mexe nos encalhados');
    assert.equal(planejarBanca(itens, { max: 20, dias: 2, limite: 0 }).cancelar.length, 0, 'limite zero não cancela');
});

test('renova perto de expirar quando o preço é competitivo e nada cancela com a mochila cheia', () => {
    const perto = { ...item('Perto', 2000, -5), restaH: 10 };
    const caro = { ...item('Caro', 2000, 8), restaH: 10 };
    const plano = planejarBanca([perto, caro], { max: 20 });
    assert.deepEqual([...plano.renovar].map(x => x.nome), ['Perto']);
    assert.deepEqual([...plano.cancelar].map(x => x.nome), [], 'acima da média não é cancelado nem renovado');
    const cheia = planejarBanca([item('Errado', 90, -97), perto], { max: 2, mochilaCheia: true });
    assert.equal(cheia.cancelar.length, 0);
    assert.deepEqual([...cheia.renovar].map(x => x.nome), ['Perto']);
});

test('anúncio confere a moeda Ouro antes de ler a média e tem trava de 30% da tabela', () => {
    const anunciar = trecho('    async function anunciarNoValtor()', '    // v2.2: antes de vender');
    assert.match(anunciar, /classList\.contains\('is-on'\)/);
    assert.match(anunciar, /if \(!ouroOk\)/);
    assert.match(anunciar, /preco < precoTabela\(it\) \* 0\.3/);
    assert.ok(anunciar.indexOf('cuidarDaBanca(p)') < anunciar.indexOf('for (const rar of'));
});

test('modos combinados param para manutenção sem cortar a linha de pesca', () => {
    const mista = trecho('    function manutencaoMista()', '    function procurarChefe()');
    assert.match(mista, /xp\?\.ocupado\?\.\(\)\) return false/);
    assert.match(mista, /rodarVendas\(\)/);
    assert.match(mista, /rodarOvos\(\)/);
    assert.match(mista, /reporPocoes\(lista\)/);
    assert.match(src, /if \(manutencaoMista\(\)\) return;\s*procurarChefe\(\);/);
});

function runtimeCom(modo, farmar = false) {
    const banco = new Map([['arcCompletoModosV1', JSON.stringify({ modo })]]);
    const storage = { getItem: k => banco.get(k) ?? null, setItem: (k, v) => banco.set(k, v), removeItem: k => banco.delete(k) };
    const rt = criarRuntime({ storage });
    rt.registrarCore({ cfg: { ligado: true, farmarPocoes: farmar }, bloqueado: () => false, log() {}, pausar() {}, status() {} });
    return { rt, storage, banco };
}

test('farm sem ouro liga mesmo em modo combinado e com a função desligada, e sobrevive à recarga', () => {
    const { rt, storage, banco } = runtimeCom('chefesPesca');
    assert.equal(rt.iniciarFarmPocoes(), false, 'farm comum continua bloqueado no misto');
    assert.equal(rt.iniciarFarmPocoes({ forcado: true, mapa: 'portal71', nome: 'Clareira do Alvorecer', alvo: 250 }), true);
    assert.equal(rt.atividadeAtual(), 'pocoes');
    assert.deepEqual(rt.farmPocoesForcado(), { mapa: 'portal71', nome: 'Clareira do Alvorecer', alvo: 250 });
    const depois = criarRuntime({ storage });
    assert.equal(depois.farmPocoesAtiva(), true, 'recarga mantém o farm forçado');
    assert.equal(depois.farmPocoesForcado().mapa, 'portal71');
    rt.concluirFarmPocoes();
    assert.equal(rt.atividadeAtual(), 'chefesPesca');
    assert.equal(rt.farmPocoesForcado(), null);
    assert.equal(banco.has('arcCompletoFarmPocoesV1'), false);
});

test('farm sem ouro não roda em Sobrevivência nem sem mapa', () => {
    assert.equal(runtimeCom('sobrevivencia').rt.iniciarFarmPocoes({ forcado: true, mapa: 'portal4' }), false);
    assert.equal(runtimeCom('globais').rt.iniciarFarmPocoes({ forcado: true, mapa: '' }), false);
});

test('Upar usa mapa e meta do farm forçado', () => {
    const upar = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-de-Upar.user.js'), 'utf8');
    assert.match(upar, /let forcado = RT\.farmPocoesForcado\?\.\(\);/);
    assert.match(upar, /RT\.atualizarFarmPocoesMapa\?\.\(melhor\[0\], melhor\[1\]\)/);
    assert.match(upar, /forcado\?\.mapa \|\| RT\.core\.cfg\.farmPocoesMapa/);
    assert.match(upar, /quantidades\.every\(q => q >= meta\)/);
});

test('farm forçado sobe de mapa pelo nível mantendo a meta e a persistência', () => {
    const { rt, storage } = runtimeCom('upar');
    assert.equal(rt.atualizarFarmPocoesMapa('portal72', 'Mata dos Sussurros'), false, 'sem farm forçado não muda');
    rt.iniciarFarmPocoes({ forcado: true, mapa: 'portal71', nome: 'Clareira do Alvorecer', alvo: 250 });
    assert.equal(rt.atualizarFarmPocoesMapa('portal71', 'Clareira do Alvorecer'), false, 'mesmo mapa não grava');
    assert.equal(rt.atualizarFarmPocoesMapa('portal72', 'Mata dos Sussurros'), true);
    assert.deepEqual(rt.farmPocoesForcado(), { mapa: 'portal72', nome: 'Mata dos Sussurros', alvo: 250 });
    const depois = criarRuntime({ storage });
    assert.deepEqual(depois.farmPocoesForcado(), { mapa: 'portal72', nome: 'Mata dos Sussurros', alvo: 250 }, 'recarga mantém o mapa novo');
});

test('3.43.14: vendas também na manutenção do Upar, do farm de poções e da Dungeon', () => {
    const checar = trecho('    function checarVendas()', '    function checarServicos()');
    assert.match(checar, /cfg\.vendaLeilao \|\| cfg\.vendaFerreiro/);
    assert.match(checar, /pode\('vendas', Math\.max\(3, \+cfg\.vendaIntervalo \|\| 10\) \* 60000\)/);
    assert.match(checar, /rodarVendas\(\)/);
    const servicos = trecho('    function checarServicos()', '    async function rodarOvos()');
    assert.match(servicos, /RT\?\.atividadeAtual\?\.\(\) === 'pocoes' && checarVendas\(\)/);
    const manut = trecho('        manutencao() {', '    });');
    assert.match(manut, /checarVendas\(\)/);
});

test('pesca combinada retoma com minhocas e expõe linha ocupada', () => {
    const pesca = fs.readFileSync(path.join(__dirname, '..', 'unificado', 'pesca.js'), 'utf8');
    assert.match(pesca, /ocupado: \(\) =>/);
    assert.match(pesca, /MINHOCAS_RETOMAR = 200/);
});

test('3.38.1: item cancelado na banca é reconhecido na mochila e volta à venda antes dos outros', () => {
    const c = { RAR_NOME: { RARO: 'Raro', 'ÉPICO': 'Épico', 'LENDÁRIO': 'Lendário' } };
    vm.runInNewContext(trecho('    function ehCancelado(', '    // Decide o que fazer com cada anúncio.') + ';this.ehCancelado=ehCancelado;', c);
    const nomes = ['Cajado Sombrio Épico', 'Foice Adunca Raro'];
    assert.equal(c.ehCancelado(nomes, { nome: 'Cajado Sombrio', rar: 'ÉPICO' }), true);
    assert.equal(c.ehCancelado(nomes, { nome: 'Foice Adunca', rar: 'RARO' }), true);
    assert.equal(c.ehCancelado(nomes, { nome: 'Cajado Sombrio', rar: 'RARO' }), false, 'outra raridade do mesmo item não conta');
    assert.equal(c.ehCancelado(nomes, { nome: 'Talismã Celeste', rar: 'ÉPICO' }), false);
    const anunciar = trecho('    async function anunciarNoValtor()', '    // v2.2: antes de vender');
    assert.match(anunciar, /canceladosAgora\.splice\(0\)/);
    assert.ok(anunciar.indexOf('so: prioritarios') < anunciar.indexOf('so: null'), 'passada dos cancelados vem antes');
    assert.match(src, /canceladosAgora\.push\(x\.nome\)/);
});
