const test = require('node:test');
const assert = require('node:assert/strict');
const { montar, textoEntradaBaixaVida } = require('../unificado/modos.js');
const { criarRuntime, normalizarConfig, CHAVE } = require('../unificado/runtime.js');

// DOM mínimo: exercita os controles e seus eventos sem abrir o Chrome do operador.
class El {
    constructor(tag) {
        this.tag = tag; this.children = []; this.style = {}; this.dataset = {}; this.listeners = {};
        this.className = ''; this.value = ''; this.hidden = false;
        this.classList = { toggle: (name, on) => { const cls = new Set(this.className.split(' ')); on ? cls.add(name) : cls.delete(name); this.className = [...cls].join(' '); } };
    }
    appendChild(el) { this.children.push(el); return el; }
    prepend(el) { this.children.unshift(el); }
    set innerHTML(html) {
        this.children = [];
        for (const match of html.matchAll(/<(\w+)\b[^>]*\bid="([^"]+)"[^>]*>/g)) {
            const el = new El(match[1]); el.id = match[2]; this.appendChild(el);
        }
    }
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
    querySelectorAll(selector) {
        const encontrados = [];
        for (const el of this.children) {
            if (selector.startsWith('#') ? el.id === selector.slice(1) : el.className.split(' ').includes(selector.slice(1))) encontrados.push(el);
            encontrados.push(...el.querySelectorAll(selector));
        }
        return encontrados;
    }
    addEventListener(tipo, fn) { this.listeners[tipo] = fn; }
    click() { this.listeners.click?.({ target: this }); }
}
function painel(valores = new Map()) {
    const runtime = criarRuntime({ storage: { getItem: k => valores.get(k), setItem: (k, v) => valores.set(k, v) } });
    const cfg = { ligado: true };
    runtime.registrarCore({ cfg, pausar() { cfg.ligado = false; }, log() {}, emEncontro: () => false });
    runtime.registrar('dungeon', { dungeons: [{ id: 'fornalha', nome: 'Fornalha de Brasgor' }] });
    runtime.registrar('mapa', { mapas: [['a', 'A', 1], ['b', 'B', 80]], nivel: () => 70 });
    const root = new El('body'), bot = new El('div'); bot.id = 'arcbot'; root.appendChild(bot);
    for (const classe of ['abas', 'corpo']) { const el = new El('div'); el.className = classe; bot.appendChild(el); }
    const doc = { querySelector: s => root.querySelector(s), createElement: tag => new El(tag) };
    const oldInterval = global.setInterval;
    try { global.setInterval = () => {}; montar(doc, runtime); } finally { global.setInterval = oldInterval; }
    return { runtime, cfg, valores, doc, $: id => doc.querySelector('#' + id) };
}
test('painel abre na escolha de modo e mostra opções específicas sem duplicar a tela', () => {
    const h = painel();
    assert.equal(h.$('arc-modos').className, 'pag on');
    assert.equal(h.$('arc-modo-escolha').children.length, 17);
    assert.ok(h.$('arc-modo-escolha').children.some(o => o.value === 'dgGrupo'));
    h.$('arc-modo-escolha').value = 'sobrevivencia';
    h.$('arc-modos').listeners.change({ target: h.$('arc-modo-escolha') });
    assert.equal(h.$('arc-modo-build').disabled, true);
    assert.match(h.$('arc-modo-descricao').textContent, /Usa poções.*choca ovos/);
    assert.equal(h.$('arc-modo-dg').children.length, 1);
    assert.equal(h.$('arc-modo-dungeon').hidden, true);
    assert.equal(h.$('arc-rotina-controles').hidden, true);
    h.$('arc-modo-escolha').value = 'rotina'; h.$('arc-modos').listeners.change({ target: h.$('arc-modo-escolha') });
    assert.equal(h.$('arc-rotina-controles').hidden, false);
    assert.equal(h.$('arc-modo-build').disabled, true);
    h.$('arc-modo-escolha').value = 'dungeon'; h.$('arc-modos').listeners.change({ target: h.$('arc-modo-escolha') });
    assert.equal(h.$('arc-modo-dungeon').hidden, false);
    assert.equal(h.$('arc-modo-mapa').hidden, true);
    h.$('arc-modo-escolha').value = 'dgGrupo'; h.$('arc-modos').listeners.change({ target: h.$('arc-modo-escolha') });
    assert.equal(h.$('arc-modo-dggrupo').hidden, false);
    assert.equal(h.$('arc-modo-dungeon').hidden, true);
    h.$('arc-dgg-lider').checked = true; h.$('arc-modos').listeners.change({ target: h.$('arc-dgg-lider') });
    assert.equal(h.$('arc-dgg-completo').disabled, true);
    h.$('arc-dgg-lider').checked = false; h.$('arc-modos').listeners.change({ target: h.$('arc-dgg-lider') });
    h.$('arc-dgg-completo').checked = true; h.$('arc-modos').listeners.change({ target: h.$('arc-dgg-completo') });
    assert.equal(h.$('arc-dgg-lider').disabled, true);
    montar(h.doc, h.runtime);
    assert.equal(h.doc.querySelector('#arcbot').querySelector('.abas').children.length, 2);
});
test('Chefes + Mineração mostra compra opcional e salva modo e build sem trocar os outros perfis', () => {
    const h = painel(), anterior = global.location;
    let recargas = 0;
    global.location = { reload() { recargas++; } };
    try {
        assert.ok(h.$('arc-modo-escolha').children.some(o => o.value === 'chefesMineracao'));
        h.$('arc-modo-escolha').value = 'chefesMineracao';
        h.$('arc-modos').listeners.change({ target: h.$('arc-modo-escolha') });
        assert.equal(h.$('arc-min-op').hidden, false);
        assert.equal(h.$('arc-min-ferro').checked, false);
        assert.equal(h.$('arc-min-srv-op').hidden,false);
        assert.equal(h.$('arc-min-srv').checked,true);
        h.$('arc-min-srv').checked=false;
        assert.equal(h.$('arc-reparo-op').hidden, false);
        assert.equal(h.$('arc-reparo').checked, false);
        h.$('arc-reparo').checked=true;
        assert.equal(h.$('arc-campo-op').hidden, true);
        assert.equal(h.$('arc-farm-op').hidden, true);
        assert.equal(h.$('arc-modo-build').value, '1');
        assert.match(h.$('arc-modo-descricao').textContent, /continua buscando chefes/);
        h.$('arc-modo-build').value = '2'; h.$('arc-modo-aplicar').click();
        const salvo = JSON.parse(h.valores.get(CHAVE));
        assert.equal(salvo.alternarMina,false);
        assert.equal(salvo.consertarPicareta,true);
        assert.equal('tetoConserto' in salvo,false);
        assert.equal(salvo.modo, 'chefesMineracao'); assert.equal(salvo.builds.chefesMineracao, 2);
        assert.equal(salvo.builds.globais, 1); assert.equal(salvo.builds.mineracao, 2);
        assert.equal(salvo.comprarFerro, false); assert.equal(recargas, 1);
    } finally { global.location = anterior; }
});

test('nível máximo de minério é automático por padrão e aceita apenas inteiros de 0 a 100', () => {
    for (const v of [undefined, null, -1, 101, 2.5, '3.5', Infinity, NaN, true, 'invalido']) {
        assert.equal(normalizarConfig({ nivelMaxMinerio: v }).nivelMaxMinerio, 0);
    }
    for (const v of [0, 1, 7, 100, '3', '100']) {
        assert.equal(normalizarConfig({ nivelMaxMinerio: v }).nivelMaxMinerio, Number(v));
    }
});

test('limite de minério é compartilhado pelos modos que mineram e persiste ao trocar de modo', () => {
    let h = painel();
    const anterior = global.location;
    global.location = { reload() {} };
    try {
        let select = h.$('arc-min-nivel');
        const trocar = modo => {
            h.$('arc-modo-escolha').value = modo;
            h.$('arc-modos').listeners.change({ target: h.$('arc-modo-escolha') });
        };
        assert.equal(select.value, '0');
        assert.equal(select.children.length, 101);
        assert.equal(select.children[0].textContent, 'Automático');
        for(const modo of ['mineracao', 'chefesMineracao', 'upar', 'chefesXP', 'rotina']){
            trocar(modo);
            assert.equal(h.$('arc-min-nivel-op').hidden, false, modo);
        }
        trocar('mineracao');
        select.value = '3';
        h.$('arc-modo-aplicar').click();
        assert.equal(JSON.parse(h.valores.get(CHAVE)).nivelMaxMinerio, 3);
        h=painel(h.valores);
        select=h.$('arc-min-nivel');
        assert.equal(h.runtime.config.nivelMaxMinerio, 3);
        assert.equal(select.value, '3');
        trocar('pesca');
        assert.equal(h.$('arc-min-nivel-op').hidden, true);
        h.$('arc-modo-aplicar').click();
        assert.equal(JSON.parse(h.valores.get(CHAVE)).nivelMaxMinerio, 3);
        h=painel(h.valores);
        select=h.$('arc-min-nivel');
        trocar('chefesMineracao');
        assert.equal(select.value, '3');
        select.value = '0';
        h.$('arc-modo-aplicar').click();
        assert.equal(JSON.parse(h.valores.get(CHAVE)).nivelMaxMinerio, 0);
    } finally { global.location = anterior; }
});

test('PT fixa fica desligada por padrão, exige gerenciar grupo e é salva ao aplicar', () => {
    const h = painel(); let recargas = 0;
    const anterior = global.location; global.location = { reload() { recargas++; } };
    try {
        const fixa = h.$('arc-up-ptFixa'), grupo = h.$('arc-up-grupo');
        assert.equal(fixa.checked, false); assert.equal(h.runtime.config.ptFixa, false);
        fixa.checked = true; h.$('arc-modos').listeners.change({ target: fixa });
        assert.equal(grupo.checked, true);
        grupo.checked = false; h.$('arc-modos').listeners.change({ target: grupo });
        assert.equal(fixa.checked, false);
        fixa.checked = true; h.$('arc-modos').listeners.change({ target: fixa });
        h.$('arc-modo-aplicar').click();
        const salvo = JSON.parse(h.valores.get(CHAVE));
        assert.equal(salvo.ptFixa, true); assert.equal(salvo.grupo, true); assert.equal(recargas, 1);
    } finally { global.location = anterior; }
});
test('3.43.108: agenda dinâmica desativa faixas manuais e opções de madrugada são exclusivas', () => {
    let h = painel(), recargas = 0;
    const anterior = global.location; global.location = { reload() { recargas++; } };
    const trocar = modo => { h.$('arc-modo-escolha').value = modo; h.$('arc-modos').listeners.change({ target: h.$('arc-modo-escolha') }); };
    const mudar = el => h.$('arc-modos').listeners.change({ target: el });
    try {
        trocar('chefesXP');
        const din = h.$('arc-chefesxp-dinamico'), horas = h.$('arc-chefesxp-dinamico-horas');
        const sem = h.$('arc-chefesxp-dinamico-sem-madrugada'), ale = h.$('arc-chefesxp-dinamico-aleatorio');
        const manual = h.$('arc-chefesxp-manual');
        assert.equal(din.checked, false);
        assert.equal(horas.value, '4');
        assert.equal(sem.disabled, false); assert.equal(ale.disabled, false);
        din.checked = true; mudar(din);
        assert.equal(manual.style.opacity, '.45');
        assert.equal(manual.style.pointerEvents, 'none');
        assert.match(h.$('arc-chefesxp-dinamico-resumo').textContent, /^Hoje: /);
        sem.checked = true; mudar(sem);
        assert.equal(ale.checked, false); assert.equal(ale.disabled, true);
        assert.equal(ale.style.opacity, '.45');
        ale.checked = true; mudar(ale);
        assert.equal(sem.checked, false); assert.equal(sem.disabled, true);
        sem.checked = true; mudar(sem);
        assert.equal(ale.checked, false); assert.equal(ale.disabled, true);
        horas.value = '10';
        h.$('arc-modo-aplicar').click();
        assert.equal(recargas, 1);
        const salvo = JSON.parse(h.valores.get(CHAVE));
        assert.equal(salvo.chefesDinamico, true);
        assert.equal(salvo.chefesDinamicoMin, 600);
        assert.equal(salvo.chefesDinamicoDistribuicao, 'semMadrugada');
        h = painel(h.valores);
        trocar('chefesXP');
        assert.equal(h.$('arc-chefesxp-dinamico').checked, true);
        assert.equal(h.$('arc-chefesxp-dinamico-horas').value, '10');
        assert.equal(h.$('arc-chefesxp-dinamico-sem-madrugada').checked, true);
        assert.equal(h.$('arc-chefesxp-dinamico-aleatorio').disabled, true);
        // total inválido não aplica
        h.$('arc-chefesxp-dinamico-horas').value = '0.25';
        h.$('arc-modo-aplicar').click();
        assert.match(h.$('arc-modo-mensagem').textContent, /entre 1 e 15 horas/);
        assert.equal(recargas, 1);
    } finally { global.location = anterior; }
});

test('T3/Evento no Chefes + Upar fica oculto nos outros modos e salva desligado por padrão', () => {
    const h = painel(); let recargas = 0, salvamentos = 0;
    const anterior = global.location; global.location = { reload() { recargas++; } };
    h.runtime.core.salvarConfig = () => { salvamentos++; };
    try {
        h.$('arc-modo-escolha').value = 'upar'; h.$('arc-modos').listeners.change({ target: h.$('arc-modo-escolha') });
        assert.equal(h.$('arc-chefesxp-baixa-vida-op').hidden, true);
        h.$('arc-modo-escolha').value = 'chefesXP'; h.$('arc-modos').listeners.change({ target: h.$('arc-modo-escolha') });
        assert.equal(h.$('arc-chefesxp-baixa-vida-op').hidden, false);
        assert.equal(h.$('arc-chefesxp-baixa-vida').checked, false);
        h.$('arc-chefesxp-baixa-vida').checked = true; h.$('arc-modo-aplicar').click();
        assert.equal(h.runtime.core.cfg.entrarBaixaVida, true); assert.equal(salvamentos, 1); assert.equal(recargas, 1);
        assert.equal(h.$('arc-chefesxp-baixa-vida-resultado').textContent, 'Nenhuma entrada em T3/Evento registrada.');
    } finally { global.location = anterior; }
});

test('3.43.36: horário dos chefes em várias faixas e horário por nome de chefe são validados e salvos', () => {
    let h = painel(), recargas = 0;
    const anterior = global.location; global.location = { reload() { recargas++; } };
    const trocar = modo => { h.$('arc-modo-escolha').value = modo; h.$('arc-modos').listeners.change({ target: h.$('arc-modo-escolha') }); };
    const faixa = i => h.$('arc-chefesxp-faixas').querySelectorAll('.arc-chefesxp-faixa')[i];
    const bossLinha = i => h.$('arc-chefesxp-boss-lista').querySelectorAll('.arc-chefesxp-boss')[i];
    try {
        trocar('upar'); assert.equal(h.$('arc-chefesxp-janela-op').hidden, true);
        trocar('chefesXP'); assert.equal(h.$('arc-chefesxp-janela-op').hidden, false);
        assert.equal(faixa(0).querySelector('.arc-chefesxp-ini').value, ''); assert.equal(faixa(0).querySelector('.arc-chefesxp-fim').value, '');
        faixa(0).querySelector('.arc-chefesxp-ini').value = '22:00'; h.$('arc-modo-aplicar').click();
        assert.match(h.$('arc-modo-mensagem').textContent, /início e fim/); assert.equal(recargas, 0); assert.equal(h.cfg.ligado, true);
        faixa(0).querySelector('.arc-chefesxp-fim').value = '02:00';
        h.$('arc-chefesxp-add-faixa').click();
        assert.equal(h.$('arc-chefesxp-faixas').querySelectorAll('.arc-chefesxp-faixa').length, 2);
        faixa(1).querySelector('.arc-chefesxp-ini').value = '10:00'; faixa(1).querySelector('.arc-chefesxp-fim').value = '11:30';
        // horário por chefe: duas linhas do mesmo chefe viram duas faixas; nome vazio/parcial é recusado
        h.$('arc-chefesxp-add-boss').click(); h.$('arc-chefesxp-add-boss').click(); h.$('arc-chefesxp-add-boss').click();
        bossLinha(0).querySelector('.arc-chefesxp-boss-nome').value = 'Lichmor'; bossLinha(0).querySelector('.arc-chefesxp-boss-ini').value = '20:00'; bossLinha(0).querySelector('.arc-chefesxp-boss-fim').value = '21:00';
        bossLinha(1).querySelector('.arc-chefesxp-boss-nome').value = 'Lichmor'; bossLinha(1).querySelector('.arc-chefesxp-boss-ini').value = '23:00'; bossLinha(1).querySelector('.arc-chefesxp-boss-fim').value = '23:30';
        bossLinha(2).querySelector('.arc-chefesxp-boss-ini').value = '09:00'; bossLinha(2).querySelector('.arc-chefesxp-boss-fim').value = '10:00';
        h.$('arc-modo-aplicar').click(); assert.match(h.$('arc-modo-mensagem').textContent, /nome do chefe/); assert.equal(recargas, 0);
        bossLinha(2).querySelector('.arc-chefesxp-boss-nome').value = 'Vulkaris';
        h.$('arc-modo-aplicar').click(); assert.equal(recargas, 1);
        let salvo = JSON.parse(h.valores.get(CHAVE));
        assert.equal(salvo.modo, 'chefesXP');
        assert.deepEqual(salvo.chefesFaixas, [{ inicio: '22:00', fim: '02:00' }, { inicio: '10:00', fim: '11:30' }]);
        assert.equal(salvo.chefesInicio, '22:00'); assert.equal(salvo.chefesFim, '02:00');
        assert.deepEqual(salvo.chefesPorBoss, [
            { nome: 'Lichmor', faixas: [{ inicio: '20:00', fim: '21:00' }, { inicio: '23:00', fim: '23:30' }] },
            { nome: 'Vulkaris', faixas: [{ inicio: '09:00', fim: '10:00' }] },
        ]);
        h = painel(h.valores);
        trocar('chefesXP');
        assert.equal(h.$('arc-chefesxp-faixas').querySelectorAll('.arc-chefesxp-faixa').length, 2);
        assert.equal(faixa(0).querySelector('.arc-chefesxp-ini').value, '22:00'); assert.equal(faixa(1).querySelector('.arc-chefesxp-fim').value, '11:30');
        assert.equal(h.$('arc-chefesxp-boss-lista').querySelectorAll('.arc-chefesxp-boss').length, 3);
        assert.equal(bossLinha(1).querySelector('.arc-chefesxp-boss-nome').value, 'Lichmor');
        // removendo as faixas fica o dia todo (lista vazia)
        h.$('arc-chefesxp-faixas').querySelectorAll('.arc-chefesxp-remover')[0].click();
        h.$('arc-chefesxp-faixas').querySelectorAll('.arc-chefesxp-remover')[0].click();
        h.$('arc-modo-aplicar').click();
        salvo = JSON.parse(h.valores.get(CHAVE));
        assert.deepEqual(salvo.chefesFaixas, []); assert.equal(salvo.chefesInicio, '');
        assert.equal(salvo.chefesPorBoss.length, 2);
    } finally { global.location = anterior; }
});

test('indicador T3/Evento mostra nome, HP, horário e resultado sem confundir clique com entrada', () => {
    const base = { nome: 'Cristalith', hp: 50, solicitadaEm: Date.UTC(2026, 11, 20, 12, 0, 0) };
    assert.match(textoEntradaBaixaVida({ ...base, estado: 'solicitada' }), /solicitada; aguardando arena: Cristalith · HP 50% · \d{2}:\d{2}:\d{2}/);
    assert.match(textoEntradaBaixaVida({ ...base, estado: 'confirmada', confirmadaEm: Date.UTC(2026, 11, 20, 12, 0, 2) }), /confirmada na arena: Cristalith · HP 50%/);
    assert.match(textoEntradaBaixaVida({ ...base, estado: 'nao_confirmada' }), /não confirmada em 30 s: Cristalith · HP 50% · clique às/);
});
test('Evento aparece no painel com regra própria, sem opções de pontos ou mapa', () => {
    const h = painel(), anterior = global.location; let recargas = 0;
    global.location = { reload() { recargas++; } };
    try {
        h.$('arc-modo-escolha').value = 'evento'; h.$('arc-modos').listeners.change({ target: h.$('arc-modo-escolha') });
        assert.match(h.$('arc-modo-descricao').textContent, /HP < 90%/);
        assert.match(h.$('arc-modo-descricao').textContent, /Automático nativo/);
        assert.equal(h.$('arc-farm-op').hidden, true); assert.equal(h.$('arc-campo-op').hidden, true);
        assert.equal(h.$('arc-chefesxp-baixa-vida-op').hidden, true);
        assert.equal(h.$('arc-modo-build').value, '1');
        h.$('arc-modo-aplicar').click();
        assert.equal(JSON.parse(h.valores.get(CHAVE)).modo, 'evento'); assert.equal(recargas, 1);
    } finally { global.location = anterior; }
});

test('aplicar mapa fixo acima do nível é recusado; um mapa válido pausa, salva e recarrega', () => {
    const h = painel(); let recargas = 0;
    const anterior = global.location; global.location = { reload() { recargas++; } };
    try {
        h.$('arc-modo-escolha').value = 'mapa'; h.$('arc-modo-alvo').value = 'fixo'; h.$('arc-modo-fixo').value = 'b';
        h.$('arc-modo-aplicar').click();
        assert.match(h.$('arc-modo-mensagem').textContent, /nível maior/);
        assert.equal(recargas, 0); assert.equal(h.cfg.ligado, true);
        h.$('arc-modo-fixo').value = 'a'; h.$('arc-modo-aplicar').click();
        assert.equal(recargas, 1); assert.equal(h.cfg.ligado, false);
        assert.equal(JSON.parse(h.valores.get(CHAVE)).mapa, 'a');
        assert.equal(JSON.parse(h.valores.get(CHAVE)).modo, 'mapa');
    } finally { global.location = anterior; }
});
test('encerrar pelo painel pausa e pede o relatório compilado uma vez por clique', () => {
    const h = painel(); let encerramentos = 0;
    h.runtime.encerrarAuditoria = () => { encerramentos++; return true; };
    h.$('arc-modo-encerrar').click();
    assert.equal(h.cfg.ligado, false); assert.equal(encerramentos, 1);
    assert.match(h.$('arc-modo-mensagem').textContent, /Relatório final/);
});
test('Builds, Upar e perfis de compra isolados por slot',()=>{
    global.ARCCompletoFarm=require('../unificado/farm');
    const anterior=global.location;
    global.location={reload(){}};
    try{
        const h=painel(),el=h.$;
        assert(el('arc-builds'));
        assert.equal(el('ab-classe').children.length,6);
        for(const cl of Object.keys(global.ARCCompletoFarm.nomes)){
            for(const tipo of ['farm','dg','pesca','pvp','boss']){
                el('ab-classe').value=cl;el('ab-tipo').value=tipo;el('ab-tier').value='2';el('ab-nv').value='200';
                el('arc-builds').listeners.change();
                assert(!/undefined|NaN/.test(el('ab-resumo').textContent));
                assert.match(el('ab-resumo').textContent,/199 pontos/);
            }
        }
        const change=(id,value)=>{el(id).value=value;el('arc-modos').listeners.change({target:el(id)});};
        change('arc-modo-escolha','upar');
        for(const [b,lista] of [[1,['manual','skills','farm']],[2,['manual','joias']],[3,['manual','pvp']]]){
            change('arc-modo-build',String(b));
            assert.deepEqual(el('arc-farm-plano').children.map(x=>x.value),lista);
            el('arc-farm-plano').value=lista.at(-1);el('arc-modo-aplicar').click();
            const salvo=JSON.parse(h.valores.get(CHAVE));assert.equal(salvo.presetFarm,lista.at(-1));assert.equal(salvo.builds.upar,b);
        }
    }finally{global.location=anterior;delete global.ARCCompletoFarm;}
});


test('3.43.83: aba Builds escolhe build e preset, salva no modo e chama distribuição + ajuste da barra', async () => {
    const farm = require('../unificado/farm');
    const anteriorFarm = global.ARCCompletoFarm, anteriorPrep = global.ARCPrepararBuild;
    global.ARCCompletoFarm = farm;
    let chamada = null;
    global.ARCPrepararBuild = { aplicar: async (o) => { chamada = o; o.notificar('Build 2 ativa · 0 compra(s)'); } };
    const anteriorBarra = farm.conferirBarra, anteriorPrefs = farm.salvarPrefsBarra;
    let barra = null, prefs = null;
    farm.conferirBarra = (o) => { barra = o; return { texto: 'Barra ajustada (dg): 7:Inverno Eterno' }; };
    farm.salvarPrefsBarra = (p) => { prefs = p; return p; };
    try {
        const h = painel();
        h.runtime.config.modo = 'upar';
        const $ = h.$;
        const mudar = (id) => $(id).listeners.change();
        assert.equal($('ab-alvo-build').value, '1');
        assert.deepEqual($('ab-alvo-preset').children.map(o => o.value), ['farm', 'boss', 'skills']);
        assert.equal($('ab-soProf-linha').hidden, true);
        $('ab-alvo-build').value = '2'; mudar('ab-alvo-build');
        assert.deepEqual($('ab-alvo-preset').children.map(o => o.value), ['pesca']);
        assert.equal($('ab-alvo-preset').value, 'pesca');
        assert.equal($('ab-soProf-linha').hidden, false);
        assert.match($('ab-alvo-descricao').textContent, /Pescador/);
        $('ab-salvar-modo').checked = true;
        $('ab-aplicar').click();
        await new Promise(r => setTimeout(r, 0));
        assert.equal(chamada.tipo, 'pesca');
        assert.equal(!!chamada.soProfissao, false);
        const salvo = JSON.parse(h.valores.get(CHAVE));
        assert.equal(salvo.builds.upar, 2);
        assert.equal(salvo.presetFarm, 'joias');
        assert.equal(barra.tipo, 'dg');
        assert.equal(barra.auto, true);
        assert.equal(prefs, null, '3.44.3: o preset aplicado não sobrescreve a preferência global Objetivo da barra');
        assert.match($('ab-status').textContent, /Barra ajustada/);
    } finally {
        farm.conferirBarra = anteriorBarra; farm.salvarPrefsBarra = anteriorPrefs;
        global.ARCCompletoFarm = anteriorFarm; global.ARCPrepararBuild = anteriorPrep;
        if (anteriorFarm === undefined) delete global.ARCCompletoFarm;
        if (anteriorPrep === undefined) delete global.ARCPrepararBuild;
    }
});

test('3.43.87: Pescador focado em ouro gasta só 25 pts (20 exigidos + Mestre das Águas) e pega o capstone no Nv 40', () => {
    const farm = require('../unificado/farm');
    const { rota, resumo } = farm.resumoBuild('magico', 1, 69, 'pesca');
    const ranks = Object.fromEntries(rota.filter(x => x[0] <= 69).map(x => [x[1], x[2]]));
    assert.equal(ranks.p_paciencia, 5);
    assert.equal(ranks.p_linha_forte, 5);
    assert.equal(ranks.p_pesca_farta, 2);
    assert.equal(ranks.p_mestre_aguas, 1);
    assert.equal(ranks.p_isca_certeira || 0, 0);
    assert.equal(ranks.p_faro_raridade || 0, 0);
    assert.equal(resumo.Pescador, 25);
    const cap = rota.find(x => x[1] === 'p_mestre_aguas');
    assert.equal(cap[0], 40, 'Mestre das Águas comprado no Nv 40');
    const antes = rota.filter(x => x[1] !== 'p_mestre_aguas' && x[0] <= 40 && farm.itens[x[1]][1] === 'Pescador')
        .reduce((s, x) => s + x[3], 0);
    assert.ok(antes >= 20, '20 pontos gastos na árvore antes do capstone');
});

test('Manual revoga o plano em execução e persiste sem pausar nem aplicar outros campos', () => {
    const h = painel();
    h.runtime.config.modo = 'upar';
    h.runtime.config.presetFarm = 'farm';
    const plano = h.$('arc-farm-plano');
    plano.value = 'manual';
    plano.listeners.change();
    assert.equal(h.runtime.config.presetFarm, 'manual');
    assert.equal(JSON.parse(h.valores.get(CHAVE)).presetFarm, 'manual');
    assert.equal(h.cfg.ligado, true);
    plano.value = 'original';
    plano.listeners.change();
    assert.equal(h.runtime.config.presetFarm, 'manual');
});

test('mapa de caça aparece nos dois modos e preserva escolhas independentes ao alternar',()=>{
    const h=painel();let recargas=0;
    const anterior=global.location;global.location={reload(){recargas++;}};
    const change=(id,value)=>{h.$(id).value=value;h.$('arc-modos').listeners.change({target:h.$(id)});};
    try{
        change('arc-modo-escolha','upar');
        assert.equal(h.$('arc-campo-op').hidden,false);assert.equal(h.$('arc-campo-modo').value,'automatico');
        assert.equal(h.$('arc-campo-fixo-linha').hidden,true);
        change('arc-campo-modo','fixo');change('arc-campo-fixo','a');
        assert.equal(h.$('arc-campo-fixo-linha').hidden,false);
        change('arc-modo-escolha','chefesXP');
        assert.equal(h.$('arc-campo-op').hidden,false);assert.equal(h.$('arc-farm-op').hidden,false);
        assert.equal(h.$('arc-campo-modo').value,'automatico');
        change('arc-campo-modo','fixo');change('arc-campo-fixo','b');
        change('arc-modo-escolha','upar');
        assert.equal(h.$('arc-campo-modo').value,'fixo');assert.equal(h.$('arc-campo-fixo').value,'a');
        change('arc-modo-escolha','chefesXP');
        h.$('arc-modo-aplicar').click();assert.match(h.$('arc-modo-mensagem').textContent,/nível/);assert.equal(recargas,0);
        change('arc-campo-fixo','a');h.$('arc-modo-aplicar').click();
        const salvo=JSON.parse(h.valores.get(CHAVE));
        assert.equal(recargas,1);assert.equal(salvo.modo,'chefesXP');
        assert.deepEqual(salvo.campos,{upar:{modo:'fixo',mapa:'a'},chefesXP:{modo:'fixo',mapa:'a'}});
        assert.equal(salvo.mapa,'','a escolha de campo não altera o chefe de mapa salvo');
        change('arc-modo-escolha','dungeon');assert.equal(h.$('arc-campo-op').hidden,true);
    }finally{global.location=anterior;}
});

test('Gravação de rotina pausa o bot, recarrega e mantém o modo anterior',()=>{
    const h=painel(), modo=h.runtime.config.modo;
    const {location,sessionStorage}=global;
    let recargas=0;
    const dados=new Map();
    try{
        global.location={reload(){recargas++;}};
        global.sessionStorage={setItem:(k,v)=>dados.set(k,v)};
        h.$('arc-modo-escolha').value='gravacao';
        h.$('arc-modos').listeners.change({target:h.$('arc-modo-escolha')});
        assert.equal(h.$('arc-modo-build').disabled,true);
        h.$('arc-modo-aplicar').click();
        assert.equal(h.cfg.ligado,false);
        assert.equal(h.runtime.config.modo,modo);
        assert.equal(dados.get('arcAprendizadoAtivo'),'rotina');
        assert.equal(recargas,1);
    }finally{global.location=location;global.sessionStorage=sessionStorage;}
});

test('3.43.38: horários digitados como "2", "5:3", "0230" ou "11h45" viram HH:MM ao aplicar (inclusive no horário por chefe)', () => {
    let h = painel(), recargas = 0;
    const anterior = global.location; global.location = { reload() { recargas++; } };
    const trocar = modo => { h.$('arc-modo-escolha').value = modo; h.$('arc-modos').listeners.change({ target: h.$('arc-modo-escolha') }); };
    const faixa = i => h.$('arc-chefesxp-faixas').querySelectorAll('.arc-chefesxp-faixa')[i];
    const boss = i => h.$('arc-chefesxp-boss-lista').querySelectorAll('.arc-chefesxp-boss')[i];
    try {
        trocar('chefesXP');
        faixa(0).querySelector('.arc-chefesxp-ini').value = '2'; faixa(0).querySelector('.arc-chefesxp-fim').value = '5:30';
        h.$('arc-chefesxp-add-faixa').click();
        faixa(1).querySelector('.arc-chefesxp-ini').value = '0230'; faixa(1).querySelector('.arc-chefesxp-fim').value = '11h45';
        h.$('arc-chefesxp-add-boss').click();
        boss(0).querySelector('.arc-chefesxp-boss-nome').value = 'Lichmor';
        boss(0).querySelector('.arc-chefesxp-boss-ini').value = '20'; boss(0).querySelector('.arc-chefesxp-boss-fim').value = '2130';
        h.$('arc-modo-aplicar').click();
        assert.equal(recargas, 1, h.$('arc-modo-mensagem').textContent);
        const salvo = JSON.parse(h.valores.get(CHAVE));
        assert.deepEqual(salvo.chefesFaixas, [{ inicio: '02:00', fim: '05:30' }, { inicio: '02:30', fim: '11:45' }]);
        assert.deepEqual(salvo.chefesPorBoss, [{ nome: 'Lichmor', faixas: [{ inicio: '20:00', fim: '21:30' }] }]);
        assert.equal(salvo.chefesInicio, '02:00'); assert.equal(salvo.chefesFim, '05:30');
        // horário inválido de verdade continua recusado e explica o formato
        faixa(0).querySelector('.arc-chefesxp-ini').value = '99'; h.$('arc-modo-aplicar').click();
        assert.match(h.$('arc-modo-mensagem').textContent, /HH:MM/);
    } finally { global.location = anterior; }
});

test('3.43.102: switch de evolução automática de Tier aparece em Upar e Chefes + Upar e salva na hora', () => {
    const h = painel();
    const trocar = modo => { h.$('arc-modo-escolha').value = modo; h.$('arc-modos').listeners.change({ target: h.$('arc-modo-escolha') }); };
    const caixa = h.$('arc-up-evoluirTier');
    assert.ok(caixa, 'checkbox existe');
    assert.equal(caixa.checked, true, 'padrão ligado');
    assert.equal(h.$('arc-farm-op').hidden, true);
    trocar('upar'); assert.equal(h.$('arc-farm-op').hidden, false);
    trocar('chefesXP'); assert.equal(h.$('arc-farm-op').hidden, false);
    caixa.listeners.change({ target: { checked: false } });
    assert.equal(h.cfg.evoluirTier, false, 'salvo no cfg do Chefes');
    assert.match(h.$('arc-modo-mensagem').textContent, /desligada/i);
    caixa.listeners.change({ target: { checked: true } });
    assert.equal(h.cfg.evoluirTier, true);
    trocar('pesca'); assert.equal(h.$('arc-farm-op').hidden, true, 'não aparece em outros modos');
});
