const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { normalizarConfig, decidir } = (() => {
    const rt = require('../unificado/runtime.js');
    const obs = require('../audit/ARC-Observador-Captcha.user.js');
    return { normalizarConfig: rt.normalizarConfig, decidir: obs.decidir };
})();

test('5.6: mapas antigos migram para as 14 salas novas (portal71..portal84)', () => {
    const cfg = normalizarConfig({
        mapa: 'portal24',
        campos: {
            upar: { modo: 'fixo', mapa: 'portal34' },
            chefesXP: { modo: 'fixo', mapa: 'portal99' },
        },
    });
    assert.equal(cfg.mapa, 'portal71');
    assert.equal(cfg.campos.upar.mapa, 'portal73');
    assert.equal(cfg.campos.chefesXP.mapa, 'portal82');
    const novo = normalizarConfig({ mapa: 'portal73', campos: { upar: { modo: 'fixo', mapa: 'portal84' } } });
    assert.equal(novo.mapa, 'portal73');
    assert.equal(novo.campos.upar.mapa, 'portal84');
    assert.equal(normalizarConfig({ campos: { upar: { modo: 'automatico', mapa: '' } } }).campos.upar.mapa, '');
});

test('5.6: lista do Upar tem os 14 mapas novos e as faixas de nível do patch', () => {
    const fonte = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-de-Upar.user.js'), 'utf8');
    const bloco = fonte.match(/const MAPAS = \[([\s\S]*?)\n    \];/)[1];
    const mapas = Function('return [' + bloco + ']')();
    assert.deepEqual(mapas, [
        ['portal71', 'Clareira do Alvorecer', 1, 30],
        ['portal72', 'Mata dos Sussurros', 31, 50],
        ['portal73', 'Catacumbas de Kazan', 51, 80],
        ['portal74', 'Santuário das Trevas', 81, 100],
        ['portal75', 'Picos Gelados', 101, 150],
        ['portal76', 'Cidadela Sombria', 151, 200],
        ['portal77', 'Salinas Malditas', 201, 250],
        ['portal78', 'Geleira Eterna', 251, 300],
        ['portal79', 'Forja do Abismo', 301, 350],
        ['portal80', 'Trono do Caos', 351, 400],
        ['portal81', 'Jardins Celestes', 401, 450],
        ['portal82', 'Floresta de Cristal', 451, 500],
        ['portal83', 'Ossário dos Titãs', 501, 550],
        ['portal84', 'Fenda do Vazio', 551, 600],
    ]);
});

test('5.6: Chefes cobre aviso de atualização, aba descartada, chefe preso e minions da arena nova', () => {
    const fonte = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-de-Chefes.user.js'), 'utf8');
    assert.match(fonte, /patchOverlay/);
    assert.match(fonte, /arcAbaDescartada/);
    assert.match(fonte, /function dispensarAvisosNovos/);
    assert.match(fonte, /#wbPreso/);
    assert.match(fonte, /\.pz-mob\.wb-mob/);
    assert.match(fonte, /#wbHud \.wb-hud-name/);
    assert.match(fonte, /function atacarChefeGlobal/);
    assert.match(fonte, /farmPocoesMapa: 'portal71'/);
    assert.match(fonte, /MAPA14_DE/);
    assert.match(fonte, /LIBERTA_ENTRADA_MS = 10000/);
    assert.match(fonte, /entradaDoChefeLiberada/);
    assert.match(fonte, /esperandoLibertacao/);
    assert.match(fonte, /chefe preso: aguardando libertação/);
});

test('5.6: chefe preso só é atacado depois de liberto e o Upar não gasta skills esperando', () => {
    const chefes = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-de-Chefes.user.js'), 'utf8');
    const upar = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-de-Upar.user.js'), 'utf8');
    assert.match(chefes, /if \(esperandoLibertacao\(\)\) return;\s*\/\/ chefe preso/);
    assert.match(chefes, /data-ends/);
    assert.match(chefes, /wbPreso/);
    assert.match(upar, /esperandoPreso/);
    assert.match(upar, /function ligarAuto\(\) \{ if \(!naCidade\(\) && !esperandoPreso\(\)/);
    assert.match(upar, /function usarHabilidades\(\) \{\s*if \(esperandoPreso\(\)\) return;/);
});

test('5.6: lista de chefes fecha e só reabre perto da libertação/nascimento', () => {
    const chefes = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-de-Chefes.user.js'), 'utf8');
    assert.match(chefes, /let proximaAberturaChefe = 0;/);
    assert.match(chefes, /function proximaOportunidadeChefe\(\)/);
    assert.match(chefes, /oportunidade\.preso\s*\?\s*Math\.max\(Date\.now\(\) \+ 400, oportunidade\.fim - LIBERTA_ENTRADA_MS \+ 250\)/);
    assert.match(chefes, /fecharJanelaChefe\(true\)/);
    assert.match(chefes, /Date\.now\(\) < proximaAberturaChefe/);
    assert.match(chefes, /farmando até lá/);
});

test('5.6: hardening anticheat sem click sintético (real:0) e com atraso humano no CAPTCHA', () => {
    const obs = fs.readFileSync(path.join(__dirname, '..', 'audit', 'ARC-Observador-Captcha.user.js'), 'utf8');
    const integ = fs.readFileSync(path.join(__dirname, '..', 'unificado', 'integracao.js'), 'utf8');
    const bridge = fs.readFileSync(path.join(__dirname, '..', 'unificado', 'ponte-ahk.js'), 'utf8');
    assert.match(obs, /arcCaptchaIniciarAuto/);
    assert.match(obs, /700 \+ Math\.floor\(sortear\(\) \* 1601\)/);
    assert.match(integ, /const iniciarDireto = globalThis\.arcCaptchaIniciarAuto/);
    assert.match(integ, /if \(typeof iniciarDireto === 'function'\) iniciarDireto\(\);/);
    assert.match(bridge, /0\.25 \+ Math\.random\(\) \* 0\.5/);
});

test('5.6: Upar expande o painel de grupo recolhido antes de procurar grupo/convidar', () => {
    const upar = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-de-Upar.user.js'), 'utf8');
    assert.match(upar, /async function expandirPainelGrupo\(\)/);
    assert.match(upar, /#rgpBox \.rgp-rec, #rgpBox \.rgp-ico/);
    assert.match(upar, /\.pmq-vt2, \.pmq-vt\[title="Grupo"\], \.pmq-tab-g/);
    assert.match(upar, /raiz\.classList\.contains\('pmq-g'\)/);
    assert.match(upar, /querySelectorAll\('\.rgp-bt-achar, \.rgp-a-achar'\)/);
    assert.match(upar, /await expandirPainelGrupo\(\);\s*const criar=/);
    assert.match(upar, /await abrirAchar\(\);\s*let post=null;/);
    assert.match(upar, /await abrirAchar\(\);\s*for\(let i=0;i<15;i\+\+\)/);
});

test('5.6: observador conclui CAPTCHA de chefes globais sem exigir arena', () => {
    const run = (atividade) => ({ estado: 'resposta_enviada', transicaoEm: 1000, atividade });
    for (const atividade of ['globais', 'chefesXP', 'chefesMineracao', 'chefesPesca', 'evento', 'mapa', 'upar', 'pesca', 'pocoes']) {
        assert.equal(decidir(run(atividade), { captcha: false, arena: false, agora: 2000 }), 'desafio_concluido', atividade);
    }
    assert.equal(decidir(run('dungeon'), { captcha: false, arena: false, agora: 2000 }), null, 'dungeon continua exigindo entrada');
});
