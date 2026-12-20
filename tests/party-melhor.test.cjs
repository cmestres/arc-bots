const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Reutiliza o cenário de grupo e carrega as funções reais do Upar, sem rodar
// a suíte antiga de novo. Nenhum serviço ou cliente do jogo é acessado.
const helper = fs.readFileSync(path.join(__dirname, '..', 'test-grupo.js'), 'utf8');
const contexto = { require, __dirname: path.resolve(__dirname, '..'), console };
vm.runInNewContext(helper.slice(0, helper.indexOf('(async()=>{')) + '\nglobalThis.criarCenario = setup;', contexto);

function cenario(modo, preferencia = false) {
    const x = contexto.criarCenario();
    x.modo = modo;
    x.nv = 35;
    x.RT.core = { cfg: { buscarPartyMelhor: preferencia } };
    x.aberturas = 0;
    const abrir = x.window.ARC_RGP_ACHAR.abrir;
    x.window.ARC_RGP_ACHAR.abrir = () => { x.aberturas++; abrir(); };
    return x;
}

for (const modo of ['upar', 'chefesXP']) {
    test(`${modo}: desmarcar mantém a party e dispensa a busca por anúncios`, async () => {
        const x = cenario(modo);
        x.rows = [x.anuncio('melhor', 5), x.anuncio('distante', 5, 'S2')];
        for (let i = 0; i < 5; i++) { await x.ver(); x.avanca(100); }
        assert.equal(x.aberturas, 0);
        assert.deepEqual(Array.from(x.acoes), []);
    });

    test(`${modo}: mantém a party após cinco minutos sem parceiros no campo`, async () => {
        for (const lider of [false, true]) {
            const x = cenario(modo);
            x.lider = lider;
            x.a.online = false;
            for (let i = 0; i < 9; i++) { await x.ver(); x.avanca(60); }
            assert.deepEqual(Array.from(x.acoes), []);
            assert.equal(x.revisao.sem, 0);
        }
    });

    test(`${modo}: sozinho ainda pede entrada com a troca de party desligada`, async () => {
        const x = cenario(modo);
        x.lista = [x.eu];
        x.rows = [x.anuncio('melhor', 4)];
        await x.ver();
        assert.deepEqual(Array.from(x.acoes), ['pedir melhor']);
        assert.equal(x.aberturas, 1);
    });

    test(`${modo}: Gerenciar grupo desligado continua impedindo a busca solo`, async () => {
        const x = cenario(modo);
        x.lista = [x.eu];
        x.RT.config.grupo = false;
        x.rows = [x.anuncio('melhor', 4)];
        await x.ver();
        assert.equal(x.aberturas, 0);
        assert.deepEqual(Array.from(x.acoes), []);
    });

    test(`${modo}: ligado ou ainda sem preferência mantém a comparação em duas leituras`, async () => {
        for (const preferencia of [true, undefined]) {
            const x = cenario(modo, true);
            x.RT.core.cfg.buscarPartyMelhor = preferencia;
            x.rows = [x.anuncio('melhor', 5)];
            await x.ver();
            assert.deepEqual(Array.from(x.acoes), []);
            x.avanca(46); await x.ver();
            assert.deepEqual(Array.from(x.acoes), ['sair']);
        }
    });

    test(`${modo}: desmarcar durante a consulta cancela a saída e exige nova comparação ao religar`, async () => {
        const x = cenario(modo, true);
        x.rows = [x.anuncio('melhor', 5)];
        await x.ver();
        assert.equal(x.revisao.candidato, 'melhor');
        x.avanca(46);
        x.espera = async () => { x.RT.core.cfg.buscarPartyMelhor = false; };
        await x.ver();
        assert.deepEqual(Array.from(x.acoes), []);
        assert.equal(x.revisao.candidato, null);
        assert.equal(x.ids.rgpAchar, undefined);
        x.RT.core.cfg.buscarPartyMelhor = true;
        x.espera = async () => {};
        x.avanca(46); await x.ver();
        assert.deepEqual(Array.from(x.acoes), []);
        x.avanca(46); await x.ver();
        assert.deepEqual(Array.from(x.acoes), ['sair']);
    });

    test(`${modo}: desmarcar antes da confirmação impede trocar de servidor`, async () => {
        const x = cenario(modo, true);
        x.rows = [x.anuncio('distante', 5, 'S2')];
        await x.ver();
        x.avanca(16);
        let cancelamentos = 0;
        x.espera = async ms => {
            if (ms === 200) { x.RT.core.cfg.buscarPartyMelhor = false; cancelamentos++; }
        };
        await x.ver();
        assert.equal(cancelamentos, 1, 'chegou à espera da confirmação de servidor');
        assert.deepEqual(Array.from(x.acoes), []);
        assert.equal(x.revisao.fora, null);
        assert.equal(x.window.ARC_SERVIDORES.atual(), 1);
    });

    test(`${modo}: líder continua aceitando pedidos sem comparar outras parties`, async () => {
        const x = cenario(modo);
        x.lider = true;
        x.revisao.candidato = 'antigo';
        const aceitar = x.el('Aceitar', () => x.acoes.push('aceitar'));
        const pedido = { querySelector: sel => sel === '.rgp-nv' ? x.el('Nv 35') : aceitar };
        x.window.ARC_RGP_ACHAR.abrir = () => {
            x.aberturas++;
            x.ids.rgpAchar = {
                querySelector: () => ({ firstChild: {} }),
                querySelectorAll: sel => {
                    assert.equal(sel, '.rgp-ped', 'não consulta anúncios de outras parties');
                    return [pedido];
                },
            };
        };
        await x.ver();
        assert.deepEqual(Array.from(x.acoes), ['aceitar']);
        assert.equal(x.revisao.candidato, null);
        assert.equal(x.ids.rgpAchar, undefined);
    });

    test(`${modo}: PT fixa formada continua protegida com ambas as preferências`, async () => {
        for (const preferencia of [false, true]) {
            const x = cenario(modo, preferencia);
            x.RT.config.ptFixa = true;
            x.eu.nick = '3nvull';
            x.a.nick = 'VIRUS';
            x.rows = [x.anuncio('melhor', 5)];
            await x.ver(); x.avanca(100); await x.ver();
            assert.equal(x.aberturas, 0);
            assert.deepEqual(Array.from(x.acoes), []);
        }
    });
}
