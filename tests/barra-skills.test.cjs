const test = require('node:test');
const assert = require('node:assert/strict');
const f = require('../unificado/farm.js');

const CAPS = { 1: 100, 2: 200, 3: 400, 4: 600 };
const info = new Map();
for (const lista of Object.values(f.catalogo)) for (const x of lista) info.set(x[0], x);
const area = id => !!(info.get(id)?.[6] & 1);
const papel = id => info.get(id)?.[4];

test('3.43.44: builds T1-T4 existem para todas as classes, objetivos e três builds', () => {
    for (const cl of Object.keys(f.nomes)) for (let t = 1; t <= 4; t++) for (const b of [1, 2, 3]) {
        const rota = f.rotaBuild(cl, t, b);
        assert.ok(rota.length > 0, cl + ' T' + t + ' B' + b);
        assert.ok(rota.every(x => x[0] <= CAPS[t]), 'nível acima do teto');
        assert.ok(f.resumoBuild(cl, t, CAPS[t], 'farm').ouro >= 0);
        assert.ok(f.resumoBuild(cl, t, CAPS[t], 'pvp').ouro >= 0);
    }
});

test('3.43.44: barra T4 usa T4, começa pelo buff e a DG fica com no máximo 2 de área e maioria alvo único', () => {
    for (const cl of Object.keys(f.nomes)) {
        const farm = f.barraIds(cl, 4, 600, 'farm');
        const dg = f.barraIds(cl, 4, 600, 'dg');
        const boss = f.barraIds(cl, 4, 600, 'boss');
        const pvp = f.barraIds(cl, 4, 600, 'pvp');
        for (const [id, tipo] of [[farm, 'farm'], [dg, 'dg'], [boss, 'boss'], [pvp, 'pvp']]) {
            assert.ok(id.length > 0 && id.length <= 8, cl + ' ' + tipo);
            assert.equal(new Set(id).size, id.length, 'sem repetidas');
            assert.ok(id.every(x => info.has(x)), 'id conhecido');
        }
        const temBuff = id => papel(id) === 'reforço';
        if (farm.some(temBuff)) assert.ok(temBuff(farm[0]), cl + ' farm buff primeiro');
        if (dg.some(temBuff)) assert.ok(temBuff(dg[0]), cl + ' dg buff primeiro');
        if (boss.some(temBuff)) assert.ok(temBuff(boss[0]), cl + ' boss buff primeiro');
        if (pvp.some(temBuff)) assert.ok(temBuff(pvp[0]), cl + ' pvp buff primeiro');
        const areasDg = dg.filter(area).length;
        assert.ok(areasDg <= 2, cl + ' DG tem no máximo 2 de área: ' + dg.filter(area).join(','));
        assert.ok(dg.length - areasDg >= areasDg, cl + ' DG maioria alvo único');
        assert.ok(farm.some(id => info.get(id)[2] === 4), cl + ' barra T4 deve incluir técnica/passiva T4');
    }
});

test('3.43.44: conferirBarra lê a barra do jogo, informa a ordem com atalhos e ajusta via setVtBarra', async () => {
    const orig = { document: global.document, localStorage: global.localStorage, ArcChar: global.ArcChar };
    const banco = new Map();
    global.localStorage = { getItem: k => banco.get(k) ?? null, setItem: (k, v) => banco.set(k, String(v)) };
    global.document = { querySelectorAll: () => [] };
    const t4 = f.catalogo.magico.filter(x => x[2] === 4).map(x => x[0]);
    const aprendidas = new Set(['vt4_m_relogio', 'vt4_m_bigbang', 'vt4_m_estrela', 'vt4_m_raios', 'vt4_m_gravidade', 'vt4_m_sinfonia', 'vt3_m_tufao', 'vt3_m_onda', 'vt3_m_maremoto', 'vt3_m_diluvio']);
    let barra = [null, null, null, null, null, null, null, null];
    global.ArcChar = {
        activeKey: () => 'magico',
        heroTier: () => 4,
        get: () => ({ level: 600 }),
        vtTecnicas: () => [...t4, 'vt3_m_tufao', 'vt3_m_onda', 'vt3_m_maremoto', 'vt3_m_diluvio', 'vt3_m_veu', 'vt2_m_cometa'].map(id => ({ id })),
        skillLevelOf: id => (aprendidas.has(id) ? 1 : 0),
        vtBarraOf: () => barra.slice(),
        setVtBarra(i, id) {
            if (id) { const j = barra.indexOf(id); if (j >= 0) barra[j] = barra[i]; }
            barra[i] = id || null;
            return barra.slice();
        },
    };
    try {
        const recomendada = f.barraIds('magico', 4, 600, 'dg').filter(id => aprendidas.has(id));
        const logs = [];
        const r = await f.conferirBarra({ cl: 'magico', t: 4, nv: 600, tipo: 'dg', auto: true, log: m => logs.push(m) });
        assert.equal(r.aplicada, true);
        assert.equal(r.ok, true);
        // ordem interna do jogo bO [Q,E,4,5,6,7,Z,X]; ordem visual das teclas [4,5,6,7,Q,E,Z,X]
        assert.equal(barra[2], 'vt4_m_relogio');
        const visual = [barra[2], barra[3], barra[4], barra[5], barra[0], barra[1], barra[6], barra[7]].filter(Boolean);
        assert.deepEqual(visual, recomendada);
        assert.match(logs.at(-1), /Barra ajustada \(dg\): 4:Relógio Cósmico/);
        // agora já está OK e não mexe de novo
        const r2 = await f.conferirBarra({ cl: 'magico', t: 4, nv: 600, tipo: 'dg', auto: true });
        assert.equal(r2.ok, true); assert.equal(r2.aplicada, false);
        assert.match(r2.texto, /Barra de skills OK/);
        // sem auto: relata a ordem recomendada com atalhos sem alterar a barra
        barra = [null, null, null, null, null, null, null, null];
        const r3 = await f.conferirBarra({ cl: 'magico', t: 4, nv: 600, tipo: 'dg', auto: false });
        assert.equal(r3.ok, false); assert.equal(r3.aplicada, false);
        assert.deepEqual(barra, [null, null, null, null, null, null, null, null]);
        assert.match(r3.texto, /Ordem recomendada: 4:Relógio Cósmico · 5:/);
        // preferências
        f.salvarPrefsBarra({ auto: false, ligar: true, objetivo: 'boss' });
        assert.deepEqual(f.lerPrefsBarra(), { auto: false, ligar: true, objetivo: 'boss' });
    } finally { global.document = orig.document; global.localStorage = orig.localStorage; global.ArcChar = orig.ArcChar; }
});
