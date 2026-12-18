const test = require('node:test');
const assert = require('node:assert/strict');
const { montar } = require('../unificado/modos.js');
const { criarRuntime, CHAVE } = require('../unificado/runtime.js');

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
function painel() {
    const valores = new Map();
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
    assert.equal(h.$('arc-modo-escolha').children.length, 8);
    h.$('arc-modo-escolha').value = 'sobrevivencia';
    h.$('arc-modos').listeners.change({ target: h.$('arc-modo-escolha') });
    assert.equal(h.$('arc-modo-build').disabled, true);
    assert.match(h.$('arc-modo-descricao').textContent, /Só usa poções/);
    assert.equal(h.$('arc-modo-dg').children.length, 1);
    assert.equal(h.$('arc-modo-dungeon').hidden, true);
    assert.equal(h.$('arc-rotina-controles').hidden, true);
    h.$('arc-modo-escolha').value = 'rotina'; h.$('arc-modos').listeners.change({ target: h.$('arc-modo-escolha') });
    assert.equal(h.$('arc-rotina-controles').hidden, false);
    assert.equal(h.$('arc-modo-build').disabled, true);
    h.$('arc-modo-escolha').value = 'dungeon'; h.$('arc-modos').listeners.change({ target: h.$('arc-modo-escolha') });
    assert.equal(h.$('arc-modo-dungeon').hidden, false);
    assert.equal(h.$('arc-modo-mapa').hidden, true);
    montar(h.doc, h.runtime);
    assert.equal(h.doc.querySelector('#arcbot').querySelector('.abas').children.length, 1);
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
