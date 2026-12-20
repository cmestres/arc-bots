const test = require('node:test');
const assert = require('node:assert/strict');
const { criarPesca } = require('../unificado/pesca.js');

function ambiente() {
    let ligado = true, ativo = false, agora = 10000, acao = '', nota = 'Pronto — lance de novo';
    const acoes = [], paradas = [];
    const elementos = new Map();
    const elemento = (texto = '') => ({ textContent: texto, offsetParent: {}, click() { this.clicks = (this.clicks || 0) + 1; } });
    elementos.set('#pescaHud .ph-acao', elemento()); elementos.set('#pescaHud .ph-nota', elemento());
    const isca10 = elemento('10x');
    let iscaAtiva = true;
    isca10.disabled = false;
    isca10.classList = { contains: (classe) => classe === 'on' && iscaAtiva };
    const clicarIsca = isca10.click;
    isca10.click = () => { clicarIsca.call(isca10); iscaAtiva = true; };
    elementos.set('#pescaHud .ph-isca[data-n="10"]', isca10);
    const vt = { pesca: { barra() {} } };
    const frame = { contentWindow: { VT_MAPA: { nome: 'pescaria' }, VT_MP: vt } };
    const doc = {
        querySelector(sel) {
            if (sel === '#vtCampo') return frame;
            if (sel === '#pescaHud .ph-acao') return { textContent: acao };
            if (sel === '#pescaHud .ph-nota') return { textContent: nota };
            return elementos.get(sel) || null;
        },
    };
    const mapa = {
        ativa: () => ativo,
        comeca(i, nome) { ativo = true; acoes.push({ tipo: 'comeca', i, nome }); return true; },
        acao() { acoes.push({ tipo: 'acao' }); },
        para(motivo) { ativo = false; paradas.push(motivo); },
    };
    const runtime = {
        core: { prepararPesca: () => true }, cfg: {},
        prepararColeta: () => true, prepararModo: () => true, buildNecessaria: () => 2,
        canAct: () => ligado, status() {}, pausar() { ligado = false; }, log() {},
    };
    const motor = criarPesca({ runtime, doc, getMapa: () => mapa, getVT: () => vt,
        getSala: () => ({ pesqueiros: [{ nome: 'A' }, { nome: 'B' }] }), now: () => agora });
    return { motor, mapa, vt, acoes, paradas, runtime, isca10,
        setAcao(v) { acao = v; }, setNota(v) { nota = v; }, avancar(ms) { agora += ms; },
        setIsca10(ativa, disabled = false) { iscaAtiva = ativa; isca10.disabled = disabled; },
        setLigado(v) { ligado = v; }, ativo: () => ativo };
}

test('pesca instala hook, fisga uma vez e só puxa dentro da zona', () => {
    const h = ambiente();
    h.motor.tick();
    assert.equal(h.ativo(), true);
    assert.equal(typeof h.vt.pesca.barra, 'function');
    h.setAcao('FISGAR! (Espaço)'); h.motor.tick();
    assert.equal(h.acoes.filter(a => a.tipo === 'acao').length, 1);
    h.motor.tick();
    assert.equal(h.acoes.filter(a => a.tipo === 'acao').length, 1, 'não repete a fisgada');
    h.setAcao('PUXAR! (Espaço)'); h.avancar(400);
    h.vt.pesca.barra({ zona: [20, 15], agulha: 10 }); h.motor.tick();
    assert.equal(h.acoes.filter(a => a.tipo === 'acao').length, 1, 'fora do verde não puxa');
    h.vt.pesca.barra({ zona: [20, 15], agulha: 25 }); h.motor.tick();
    assert.equal(h.acoes.filter(a => a.tipo === 'acao').length, 2, 'dentro do verde puxa');
});

test('pesca seleciona 10x e não lança enquanto o multiplicador estiver indisponível', () => {
    const h = ambiente(); h.motor.tick();
    h.setAcao('Lançar (Espaço)'); h.setIsca10(false, true); h.avancar(3000); h.motor.tick();
    assert.equal(h.acoes.filter(a => a.tipo === 'acao').length, 0);
    assert.equal(h.isca10.clicks || 0, 0);
    h.setIsca10(false, false); h.motor.tick();
    assert.equal(h.isca10.clicks, 1);
    assert.equal(h.acoes.filter(a => a.tipo === 'acao').length, 0, 'confirma 10x antes de lançar');
    h.motor.tick();
    assert.equal(h.acoes.filter(a => a.tipo === 'acao').length, 1);
    h.avancar(3000); h.motor.tick();
    assert.equal(h.isca10.clicks, 1, 'não clica novamente quando 10x já está ativo');
});

test('pausa interrompe a pesca nativa e impede novas ações', () => {
    const h = ambiente(); h.motor.tick();
    h.setLigado(false); h.motor.tick();
    assert.deepEqual(h.paradas, ['pausado']);
    const antes = h.acoes.length; h.motor.tick();
    assert.equal(h.acoes.length, antes);
});

test('pesca informa a fase no painel para o detector de travamento não recarregar o jogo', () => {
    const h = ambiente(); const status = [];
    h.runtime.status = (m) => status.push(m);
    h.motor.tick();
    h.setAcao('Aguardando mordida…'); h.motor.tick();
    assert.match(status.at(-1), /^Pescaria · [AB] · aguardando mordida$/);
    h.setAcao('FISGAR! (Espaço)'); h.motor.tick();
    assert.match(status.at(-1), /^Pescaria · [AB] · fisgando$/);
    h.setAcao('PUXAR! (Espaço)'); h.motor.tick();
    assert.match(status.at(-1), /^Pescaria · [AB] · puxando$/);
    const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'ARC-Bot-de-Chefes.user.js'), 'utf8');
    const NORMAL = new RegExp(src.match(/const NORMAL = \/(.+)\/;/)[1]);
    for (const st of status.concat(['Aguardando favorito · Golem', 'Favorito nasceu · conferindo entrada', 'Somente World Boss · Sem minhocas']))
        assert.ok(NORMAL.test(st), st);
    assert.ok(!NORMAL.test('abrindo a lista de chefes'), 'continua detectando a lista presa');
});
