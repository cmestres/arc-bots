const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
global.VTAHK = { clique: (el) => el?.click?.() };
const { integrarPainel, integrarChat, integrarFarmPocoes, aplicarModoPendente, iniciarAutomaticoSeNecessario, fotoAtividade, VERSAO } = require('../unificado/integracao.js');

class El {
    constructor(tag, doc) {
        this.tag = tag;
        this.doc = doc;
        this.children = [];
        this.style = {};
        this.dataset = {};
        this.local = new Map();
        this.hidden = false;
        this.removed = false;
    }
    appendChild(el) {
        this.children.push(el);
        el.parentElement = this;
        if (el.id) this.doc.ids.set(el.id, el);
        return el;
    }
    querySelector(selector) {
        return this.local.get(selector) || null;
    }
    querySelectorAll(selector) {
        const encontrados = [];
        const visitar = (el) => {
            for (const filho of el.children) {
                if (selector === 'button' && filho.tag === 'button') encontrados.push(filho);
                visitar(filho);
            }
        };
        visitar(this);
        return encontrados;
    }
    remove() {
        this.removed = true;
        if (this.parentElement) this.parentElement.children = this.parentElement.children.filter((el) => el !== this);
    }
}

function documento() {
    const doc = {
        ids: new Map(),
        querySelector(selector) {
            if (selector.startsWith('#')) return doc.ids.get(selector.slice(1)) || null;
            return null;
        },
        querySelectorAll(selector) {
            if (selector === '#arc-captcha-unificado button') return doc.ids.get('arc-captcha-unificado')?.querySelectorAll('button') || [];
            return [];
        },
        createElement(tag) { return new El(tag, doc); },
    };
    const bot = new El('div', doc); bot.id = 'arcbot'; doc.ids.set(bot.id, bot);
    const auditoria = new El('section', doc); auditoria.id = 'arc-audit-captcha'; doc.ids.set(auditoria.id, auditoria);
    for (const [selector, tag] of [['.tit', 'span'], ['.ver', 'span'], ['.abas', 'div'], ['.corpo', 'div'], ['#arcbot-liga', 'button']]) {
        const el = new El(tag, doc); bot.local.set(selector, el);
    }
    const cabecalho = new El('div', doc);
    const strong = new El('strong', doc); strong.textContent = 'ARC | Auditoria de CAPTCHA v0.3.1';
    auditoria.local.set('strong', strong);
    const conteudo = new El('div', doc);
    for (const label of ['Chave do OCR (opcional)', 'Iniciar automático', 'Iniciar com resposta manual', 'Pausar', 'Retomar', 'Encerrar', 'Exportar JSON', 'Exportar imagem', 'Restaurar configuração anterior']) {
        const botao = new El('button', doc);
        botao.textContent = label;
        botao.clicks = 0;
        botao.click = () => { botao.clicks++; };
        conteudo.appendChild(botao);
    }
    auditoria.appendChild(cabecalho); auditoria.appendChild(conteudo);
    return { doc, bot, auditoria, conteudo };
}

test('integração cria uma aba CAPTCHA e remove o segundo painel uma única vez', () => {
    const { doc, bot, auditoria, conteudo } = documento();
    assert.equal(integrarPainel(doc), true, JSON.stringify({ bot: !!doc.querySelector('#arcbot'), auditoria: !!doc.querySelector('#arc-audit-captcha'), filhos: doc.querySelector('#arc-audit-captcha')?.children.length, abas: !!bot.querySelector('.abas'), corpo: !!bot.querySelector('.corpo') }));
    const abas = bot.querySelector('.abas');
    const corpo = bot.querySelector('.corpo');
    assert.equal(abas.children.length, 1);
    assert.equal(abas.children[0].dataset.p, 'captcha');
    const pagina = doc.ids.get('arc-captcha-unificado');
    assert.equal(pagina.parentElement, corpo);
    assert.equal(conteudo.parentElement, pagina);
    assert.equal(auditoria.removed, true);
    assert.equal(bot.querySelector('.tit').textContent, 'ARC Bot Completo');
    assert.equal(bot.querySelector('.ver').textContent, 'v' + VERSAO);
    assert.equal(integrarPainel(doc), true);
    assert.equal(abas.children.length, 1);
    const botoes = Object.fromEntries(conteudo.querySelectorAll('button').map((botao) => [botao.textContent, botao]));
    for (const label of ['Chave do OCR (opcional)', 'Iniciar automático', 'Iniciar com resposta manual', 'Pausar', 'Retomar', 'Encerrar', 'Exportar JSON', 'Exportar imagem', 'Restaurar configuração anterior']) {
        assert.equal(botoes[label].style.display, 'none', label);
    }
});

test('Ajustes salvam o mapa e o spot atual para o farm de poções', () => {
    const { doc } = documento();
    for (const [id, tag] of [['arc-farm-pocoes-mapa', 'select'], ['arc-farm-pocoes-salvar', 'button'], ['arc-farm-pocoes-spot', 'p']]) {
        const el = new El(tag, doc); el.id = id; doc.ids.set(id, el);
    }
    const baseQuery = doc.querySelector;
    doc.querySelector = sel => sel === '.rmp-mini' ? { textContent: '120,131Clareira do Alvorecer' } : baseQuery(sel);
    let salvamentos = 0;
    const cfg = { farmPocoesMapa: 'portal4', farmPocoesSpot: null };
    const runtime = { core: { cfg, salvarConfig() { salvamentos++; } }, motores: { mapa: { mapas: [['portal4', 'Clareira do Alvorecer', 1]] } }, log() {} };
    assert.equal(integrarFarmPocoes(doc, runtime), true);
    doc.ids.get('arc-farm-pocoes-salvar').onclick();
    assert.deepEqual(cfg.farmPocoesSpot, { mapa: 'portal4', x: 120, y: 131 });
    assert.equal(salvamentos, 1);
    assert.match(doc.ids.get('arc-farm-pocoes-spot').textContent, /120,131/);
});

test('Play aplica a função pendente em vez de ligar o modo salvo', () => {
    const { doc } = documento();
    const escolha = new El('select', doc); escolha.id = 'arc-modo-escolha'; escolha.value = 'dungeon'; doc.ids.set(escolha.id, escolha);
    const aplicar = new El('button', doc); aplicar.id = 'arc-modo-aplicar'; aplicar.clicks = 0; aplicar.click = () => { aplicar.clicks++; }; doc.ids.set(aplicar.id, aplicar);
    let pausas = 0;
    const runtime = { config: { modo: 'globais' }, pausar() { pausas++; } };
    assert.equal(aplicarModoPendente(doc, runtime), true);
    assert.equal(pausas, 1);
    assert.equal(aplicar.clicks, 1);
    escolha.value = 'globais';
    assert.equal(aplicarModoPendente(doc, runtime), false);
    assert.equal(pausas, 1);
    assert.equal(aplicar.clicks, 1);
});

test('Play aplica mapa fixo pendente mesmo quando a função já é Chefes de mapa', () => {
    const { doc } = documento();
    for (const [id, value] of [['arc-modo-escolha', 'mapa'], ['arc-modo-alvo', 'fixo'], ['arc-modo-fixo', 'portal49'], ['arc-modo-offset', '0']]) {
        const el = new El('select', doc); el.id = id; el.value = value; doc.ids.set(id, el);
    }
    const aplicar = new El('button', doc); aplicar.id = 'arc-modo-aplicar'; aplicar.clicks = 0; aplicar.click = () => { aplicar.clicks++; }; doc.ids.set(aplicar.id, aplicar);
    let pausas = 0;
    const runtime = { config: { modo: 'mapa', mapa: '', anteriores: 0 }, pausar() { pausas++; } };
    assert.equal(aplicarModoPendente(doc, runtime), true);
    assert.equal(pausas, 1);
    assert.equal(aplicar.clicks, 1);
    runtime.config.mapa = 'portal49';
    assert.equal(aplicarModoPendente(doc, runtime), false);
    assert.equal(aplicar.clicks, 1);
});

test('botão principal pode iniciar uma sessão automática somente quando não há sessão ativa', () => {
    const { doc, conteudo } = documento();
    integrarPainel(doc);
    const iniciar = conteudo.querySelectorAll('button').find((botao) => botao.textContent === 'Iniciar automático');
    const vazio = { getItem: () => null };
    assert.equal(iniciarAutomaticoSeNecessario(doc, vazio), true);
    assert.equal(iniciar.clicks, 1);
    const ativo = { getItem: () => JSON.stringify({ estado: 'rodando' }) };
    assert.equal(iniciarAutomaticoSeNecessario(doc, ativo), false);
    assert.equal(iniciar.clicks, 1);
});

test('iniciar automático funciona com o botão oculto mesmo sem clique físico do AHK', () => {
    const { doc, conteudo } = documento();
    integrarPainel(doc);
    const iniciar = conteudo.querySelectorAll('button').find((botao) => botao.textContent === 'Iniciar automático');
    assert.equal(iniciar.style.display, 'none');
    const anterior = global.VTAHK;
    global.VTAHK = { clique: () => false }; // display:none não tem retângulo para o clique físico
    try {
        assert.equal(iniciarAutomaticoSeNecessario(doc, { getItem: () => null }), true);
    } finally {
        global.VTAHK = anterior;
    }
    assert.equal(iniciar.clicks, 1);
});

test('integração leva o Alerta de Chat para uma aba Chat, sem painel solto, uma única vez', () => {
    const { doc, bot } = documento();
    assert.equal(integrarChat(doc), false, 'sem o painel do chat ainda não integra');
    const chat = new El('div', doc); chat.id = 'arcchat'; doc.ids.set(chat.id, chat);
    assert.equal(integrarChat(doc), true);
    const abas = bot.querySelector('.abas');
    assert.equal(abas.children.length, 1);
    assert.equal(abas.children[0].dataset.p, 'chat');
    assert.equal(abas.children[0].textContent, 'Chat');
    const pagina = doc.ids.get('arc-chat-unificado');
    assert.equal(pagina.parentElement, bot.querySelector('.corpo'));
    assert.equal(chat.parentElement, pagina);
    assert.equal(integrarChat(doc), true);
    assert.equal(abas.children.length, 1);
});

test('build inclui o Alerta de Chat no userscript completo', () => {
    const gerado = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-Completo.user.js'), 'utf8');
    assert.match(gerado, /id = 'arcchat'/);
    assert.ok(gerado.indexOf("id = 'arcchat'") < gerado.indexOf('function integrarChat'));
});

test('build é reproduzível e contém um único cabeçalho userscript', () => {
    const python = process.env.ARC_PYTHON_EXE || (process.platform === 'win32' ? 'py' : 'python3');
    const prefixo = process.platform === 'win32' && !process.env.ARC_PYTHON_EXE ? ['-3'] : [];
    const resultado = spawnSync(python, [...prefixo, 'unificado/build.py', '--check'], {
        cwd: path.join(__dirname, '..'), encoding: 'utf8',
    });
    assert.equal(resultado.status, 0, resultado.stderr);
    const gerado = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-Completo.user.js'), 'utf8');
    assert.equal((gerado.match(/\/\/ ==UserScript==/g) || []).length, 1);
    assert.match(gerado, new RegExp(`@version\\s+${VERSAO.replaceAll('.', '\\.')}`));
    assert.match(gerado, /ARC-Bot-Completo|ARC Bot Completo/);
});

test('comandos pelo ntfy: status, relatório, chat e ajuda, só leitura', () => {
    const { responderComando, montarRelatorio } = require('../unificado/integracao.js');
    const rel = { inicio: Date.now() - 90 * 60000, chefes: [{ hora: Date.now(), nome: 'Krumdar', pct: 12.5, pos: 1, premio: 'Arco' }],
        premios: [{ rar: 'ÉPICO' }], pocoes: { vida: 3, mana: 2, resistencia: 1 }, ouro: 500, lotes: 2, vendas: { leilao: 4, ferreiro: 1 } };
    const storage = { getItem: (k) => (k === 'arcBotRel' ? JSON.stringify(rel) : null) };
    const r = responderComando('/Relatório', null, storage);
    assert.equal(r.titulo, 'ARC · relatório');
    assert.match(r.corpo, /Chefes: 1 · dano médio 12\.5% · 1x em 1º/);
    assert.match(r.corpo, /Prêmios: 1 \(1 épico\)/);
    assert.match(r.corpo, /1h30/);
    assert.match(r.corpo, /Krumdar — 12\.5%, 1º, Arco/);
    assert.equal(montarRelatorio({ getItem: () => null }), 'Nenhum relatório ainda.');
    const doc = { querySelector: () => null };
    assert.match(responderComando('status', doc, { getItem: () => null }).corpo, /DESLIGADO — o botão liga/);
    assert.match(responderComando('/xyz', doc, storage).corpo, /Não entendi[\s\S]*\/status/);
    assert.doesNotMatch(responderComando('/ajuda', doc, storage).corpo, /Não entendi/);
});

test('comandos entendem frases soltas e trazem botões', () => {
    const { entenderComando, botoes } = require('../unificado/integracao.js');
    const casos = {
        '/status': 'status', 'tá on?': 'status', 'o bot caiu': 'status', 'Como tá?': 'status', 'tá desligado?': 'status', 'parou?': 'status',
        '/desligar': 'desligar', 'desliga': 'desligar', 'desliga o bot': 'desligar', 'pare': 'desligar',
        '/ligar': 'ligar', 'liga ai': 'ligar', '/f5': 'grupoF5', '/vem': 'grupoVem', '/reload': 'f5', 'da um f5': 'f5', 'recarrega a pagina': 'f5',
        'manda o resumo para mim': 'relatorio',
        '/rel': 'relatorio', 'manda o resumo': 'relatorio', 'quanto ganhei hoje': 'relatorio', 'dropou algo?': 'relatorio',
        '/chat': 'chat', 'alguém falou de mim?': 'chat', 'teve mensagem': 'chat',
        '/ajuda': 'ajuda', 'comandos': 'ajuda', 'banana': null,
    };
    for (const [frase, esperado] of Object.entries(casos)) assert.equal(entenderComando(frase), esperado, frase);
    const b = botoes('arc-x-cmd');
    assert.equal(b.length, 3);
    assert.deepEqual(b.map((x) => x.body), ['/status', '/relatorio', '/chat']);
    assert.equal(b[0].url, 'https://ntfy.sh/arc-x-cmd');
});

test('status: consultas e controle remoto separados em grupos de três', () => {
    const { botoes } = require('../unificado/integracao.js');
    for (const alerta of [false, true, 'desligado']) {
        const consultas = botoes('arc-x-cmd', alerta, 'consultas');
        const controle = botoes('arc-x-cmd', alerta, 'controle');
        assert.deepEqual(consultas.map((x) => x.body), ['/status', '/relatorio', '/chat']);
        assert.deepEqual(controle.map((x) => x.body), ['/ligar', '/desligar', '/reload']);
        assert.ok(controle.every((x) => x.method === 'POST' && x.url === 'https://ntfy.sh/arc-x-cmd' && x.clear === false));
    }
    assert.deepEqual(botoes('arc-x-cmd', true).map((x) => x.body), ['/status', '/reload', '/desligar']);
    assert.deepEqual(botoes('arc-x-cmd', 'desligado').map((x) => x.body), ['/status', '/ligar', '/reload']);
});

test('saúde: diferencia ligado de trabalhando', () => {
    const { avaliarSaude } = require('../unificado/integracao.js');
    const agora = 100 * 60000;
    const ativo = { ultimaMudanca: agora - 30000, oQue: 'Caçada: onda 24', capDesde: 0, carregadoEm: 0 };
    assert.equal(avaliarSaude(true, 'lutando', ativo, agora).rotulo, 'TRABALHANDO');
    assert.equal(avaliarSaude(false, 'parado', ativo, agora).rotulo, 'DESLIGADO');
    assert.equal(avaliarSaude(true, 'aguardando', { ...ativo, ultimaMudanca: agora - 11 * 60000 }, agora).rotulo, 'PARADO');
    assert.equal(avaliarSaude(true, 'aguardando', { ...ativo, ultimaMudanca: agora - 11 * 60000, carregadoEm: agora - 60000 }, agora).rotulo, 'TRABALHANDO');
    assert.equal(avaliarSaude(true, 'lutando', { ...ativo, capDesde: agora - 4 * 60000 }, agora).rotulo, 'PRESO NO CAPTCHA');
    assert.equal(avaliarSaude(true, 'travado: sem botão', ativo, agora).rotulo, 'COM PROBLEMA');
});

test('monitor de atividade usa o total de chefes mesmo com o histórico limitado a 200', () => {
    const { doc } = documento();
    const storage = { getItem: k => k === 'arcBotRel' ? JSON.stringify({ chefesTotal: 203, chefes: Array(200).fill({}) }) : null };
    assert.equal(fotoAtividade(doc, storage).chefes, '203');
    const antigo = { getItem: k => k === 'arcBotRel' ? JSON.stringify({ chefes: Array(200).fill({}) }) : null };
    assert.equal(fotoAtividade(doc, antigo).chefes, '200');
});

test('desligar/ligar clicam o botão liga só quando precisa', () => {
    const { responderComando } = require('../unificado/integracao.js');
    let cliques = 0; const classes = new Set(['mestre', 'on']);
    const botao = { classList: { contains: (c) => classes.has(c) }, click: () => { cliques++; classes.has('on') ? classes.delete('on') : classes.add('on'); } };
    const doc = { querySelector: (sel) => (sel === '#arcbot-liga' ? botao : null) };
    const st = { getItem: () => null };
    assert.equal(responderComando('desliga', doc, st).titulo, 'ARC · desliguei o bot');
    assert.equal(cliques, 1);
    assert.match(responderComando('/desligar', doc, st).titulo, /já estava desligado/);
    assert.equal(cliques, 1);
    assert.equal(responderComando('/ligar', doc, st).titulo, 'ARC · liguei o bot');
    assert.equal(cliques, 2);
    assert.equal(responderComando('/reload', doc, st).recarregar, true);
});

test('Play aplica a opção T3/Evento pendente no Chefes + Upar', () => {
    const { doc } = documento(), acoes = [];
    doc.ids.set('arc-modo-escolha', { value: 'chefesXP' });
    doc.ids.set('arc-chefesxp-baixa-vida', { checked: true });
    doc.ids.set('arc-modo-aplicar', { click: () => acoes.push('aplicar') });
    const rt = { config: { modo: 'chefesXP' }, core: { cfg: { entrarBaixaVida: false } }, pausar: () => acoes.push('pausar') };
    assert.equal(aplicarModoPendente(doc, rt), true); assert.deepEqual(acoes, ['pausar', 'aplicar']);
    rt.core.cfg.entrarBaixaVida = true;
    assert.equal(aplicarModoPendente(doc, rt), false);
});

test('Play detecta quando apenas o plano de pontos mudou no Upar', () => {
    const { doc } = documento();
    const cfg = { modo: 'upar', presetFarm: 'original' };
    const acoes = [];
    doc.ids.set('arc-modo-escolha', { value: 'upar' });
    doc.ids.set('arc-farm-plano', { value: 'manual' });
    doc.ids.set('arc-modo-aplicar', { click: () => acoes.push('aplicar') });
    const rt = { config: cfg, pausar: () => acoes.push('pausar') };
    assert.equal(aplicarModoPendente(doc, rt), true);
    assert.deepEqual(acoes, ['pausar', 'aplicar']);
    cfg.presetFarm = 'manual';
    assert.equal(aplicarModoPendente(doc, rt), false);
});

test('Play aplica PT fixa e cada opção de grupo alterada isoladamente', () => {
    for (const [id, chave] of [['arc-up-grupo','grupo'],['arc-up-ptFixa','ptFixa'],['arc-up-criarGrupo','criarGrupo'],['arc-up-trocarServidor','trocarServidor'],['arc-up-combateCampo','combateCampo']]) {
        const { doc } = documento(), acoes = [];
        const cfg = { modo: 'upar', [chave]: false };
        doc.ids.set('arc-modo-escolha', { value: 'upar' });
        doc.ids.set(id, { checked: true });
        doc.ids.set('arc-modo-aplicar', { click: () => acoes.push('aplicar') });
        const rt = { config: cfg, pausar: () => acoes.push('pausar') };
        assert.equal(aplicarModoPendente(doc, rt), true, id);
        assert.deepEqual(acoes, ['pausar', 'aplicar'], id);
        cfg[chave] = true;
        assert.equal(aplicarModoPendente(doc, rt), false, id);
    }
});

for(const modo of ['upar','chefesXP'])test('Play aplica escolha de campo pendente em '+modo,()=>{
    const {doc}=documento(),acoes=[];
    const cfg={modo,campos:{[modo]:{modo:'automatico',mapa:'portal34'}}};
    doc.ids.set('arc-modo-escolha',{value:modo});
    doc.ids.set('arc-campo-modo',{value:'fixo'});
    doc.ids.set('arc-campo-fixo',{value:'portal34'});
    doc.ids.set('arc-modo-aplicar',{click:()=>acoes.push('aplicar')});
    const rt={config:cfg,pausar:()=>acoes.push('pausar')};
    assert.equal(aplicarModoPendente(doc,rt),true);assert.deepEqual(acoes,['pausar','aplicar']);
    cfg.campos[modo].modo='fixo';assert.equal(aplicarModoPendente(doc,rt),false);
    doc.ids.get('arc-campo-fixo').value='portal35';assert.equal(aplicarModoPendente(doc,rt),true);
});
