const test = require('node:test');
const assert = require('node:assert/strict');
global.VTAHK = { clique: (el) => el?.click?.(), cliquePonto: (w, x, y, falha) => falha?.() };
const { criarPesca } = require('../unificado/pesca.js');

function ambiente() {
    let ligado = true, ativo = false, agora = 10000, acao = '', nota = 'Pronto — lance de novo';
    const acoes = [], paradas = [];
    const elementos = new Map();
    const elemento = (texto = '') => ({ textContent: texto, offsetParent: {}, disabled: false, click() { this.clicks = (this.clicks || 0) + 1; } });
    const acaoEl = elemento();
    acaoEl.click = () => { acoes.push({ tipo: 'acao' }); };
    const sairEl = elemento();
    sairEl.click = () => { ativo = false; paradas.push('parou'); };
    elementos.set('#pescaHud .ph-acao', acaoEl); elementos.set('#pescaHud .ph-nota', elemento());
    elementos.set('#pescaHud .ph-sair', sairEl);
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
            if (sel === '#pescaHud .ph-acao') { acaoEl.textContent = acao; return acaoEl; }
            if (sel === '#pescaHud .ph-nota') { const n = elementos.get('#pescaHud .ph-nota'); n.textContent = nota; return n; }
            return elementos.get(sel) || null;
        },
    };
    const mapa = {
        ativa: () => ativo,
        comeca(i, nome) { ativo = true; acoes.push({ tipo: 'comeca', i, nome }); return true; },
        acao() { acoes.push({ tipo: 'stub-acao' }); },
        para(motivo) { ativo = false; paradas.push(motivo); },
    };
    // 3.44.2: o motor inicia clicando fisicamente no alvo do pesqueiro (cliqueMundo); o jogo
    // leva o heroi e chama o comeca interno. A simulacao reproduz isso no mock da ponte.
    const vtaAnterior = global.VTAHK;
    global.VTAHK = { ...vtaAnterior, cliqueMundo(win, x, y) { const i = x === 300 ? 1 : 0; mapa.comeca(i, i ? 'B' : 'A'); return Promise.resolve(true); } };
    const restaurarVTAHK = () => { global.VTAHK = vtaAnterior; };
    const runtime = {
        core: { prepararPesca: () => true }, cfg: {},
        prepararColeta: () => true, prepararModo: () => true, buildNecessaria: () => 2,
        canAct: () => ligado, status() {}, pausar() { ligado = false; }, log() {},
    };
    const motor = criarPesca({ runtime, doc, getMapa: () => mapa, getVT: () => vt,
        getSala: () => ({ pesqueiros: [{ nome: 'A', alvo: [100, 200] }, { nome: 'B', alvo: [300, 400] }] }), now: () => agora });
    return { motor, mapa, vt, acoes, paradas, runtime, isca10, restaurarVTAHK,
        setAcao(v) { acao = v; }, setNota(v) { nota = v; }, avancar(ms) { agora += ms; },
        setIsca10(ativa, disabled = false) { iscaAtiva = ativa; isca10.disabled = disabled; },
        setLigado(v) { ligado = v; }, ativo: () => ativo };
}

test('pesca instala hook, fisga uma vez e só puxa na segunda passagem pela zona', () => {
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
    assert.equal(h.acoes.filter(a => a.tipo === 'acao').length, 1, 'primeira passagem: não puxa');
    h.vt.pesca.barra({ zona: [20, 15], agulha: 60 }); h.motor.tick();
    assert.equal(h.acoes.filter(a => a.tipo === 'acao').length, 1, 'fora do verde não puxa');
    h.vt.pesca.barra({ zona: [20, 15], agulha: 25 }); h.motor.tick();
    assert.equal(h.acoes.filter(a => a.tipo === 'acao').length, 2, 'segunda passagem: puxa');
    // O próximo peixe começa a contagem do zero.
    h.setAcao('…'); h.motor.tick(); h.setAcao('FISGAR! (Espaço)'); h.avancar(3000); h.motor.tick();
    h.setAcao('PUXAR! (Espaço)'); h.avancar(400); h.vt.pesca.barra({ zona: [20, 15], agulha: 25 }); h.motor.tick();
    assert.equal(h.acoes.filter(a => a.tipo === 'acao').length, 3, 'só a fisgada: espera a segunda passagem de novo');
});

test('na mecânica do jogo, a segunda passagem chega antes de qualquer peixe escapar', () => {
    // Valores de fish em /api/drop-config: reelMs 3400, reelPasses 3 e as três espécies.
    const peixes = [{ zona: 40, vel: 1 }, { zona: 25, vel: 1.55 }, { zona: 15, vel: 4.2 }], limite = 11220;
    for (const peixe of peixes) for (let n = 0; n < 200; n++) {
        const h = ambiente(); h.motor.tick();
        h.setAcao('FISGAR! (Espaço)'); h.motor.tick(); h.setAcao('PUXAR! (Espaço)');
        const puxadas = () => h.acoes.filter(a => a.tipo === 'acao').length - 1;
        const zW = peixe.zona, fase = Math.random() * 6.28, onda = 380 + Math.random() * 320;
        let zL = 6 + Math.random() * Math.max(1, 100 - zW - 12), zV = (Math.random() < .5 ? -1 : 1) * (.0035 + Math.random() * .006) * peixe.vel;
        let ag = Math.random() * 14, dir = 1, bordas = 0, t = 0, arranco = 900 + Math.random() * 1400, saidas = 0, dentro = false;
        while (!puxadas()) {
            t += 16; h.avancar(16);
            let p = 1 + .45 * Math.sin(t / onda + fase) + (Math.random() - .5) * .18;
            if (t >= arranco) { p *= 1.5; arranco = t + 900 + Math.random() * 1500; }
            ag += dir * (100 / 3400) * peixe.vel * Math.max(.45, p) * 16;
            if (ag >= 100) { ag = 100; dir = -1; bordas++; } else if (ag <= 0) { ag = 0; dir = 1; bordas++; }
            zL += zV * 16;
            if (zL <= 2) { zL = 2; zV = Math.abs(zV); } else if (zL + zW >= 98) { zL = 98 - zW; zV = -Math.abs(zV); }
            const agora = ag >= zL && ag <= zL + zW;
            if (dentro && !agora) saidas++;
            dentro = agora;
            h.vt.pesca.barra({ zona: [zL, zW], agulha: ag });
            assert.ok(bordas < 3 && t < limite, `peixe de velocidade ${peixe.vel} escapou`);
            if (t % 48 === 0) h.motor.tick();
        }
        assert.ok(dentro, 'puxou dentro da faixa');
        assert.ok(saidas >= 1, 'deixou a primeira passagem ir embora');
    }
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
    assert.deepEqual(h.paradas, ['parou']);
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
