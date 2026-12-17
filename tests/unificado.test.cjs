const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { integrarPainel, VERSAO } = require('../unificado/integracao.js');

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
        createElement(tag) { return new El(tag, doc); },
    };
    const bot = new El('div', doc); bot.id = 'arcbot'; doc.ids.set(bot.id, bot);
    const auditoria = new El('section', doc); auditoria.id = 'arc-audit-captcha'; doc.ids.set(auditoria.id, auditoria);
    for (const [selector, tag] of [['.tit', 'span'], ['.ver', 'span'], ['.abas', 'div'], ['.corpo', 'div'], ['#arcbot-liga', 'button']]) {
        const el = new El(tag, doc); bot.local.set(selector, el);
    }
    const cabecalho = new El('div', doc);
    const strong = new El('strong', doc); strong.textContent = 'ARC | Auditoria de CAPTCHA v0.3.0';
    auditoria.local.set('strong', strong);
    const conteudo = new El('div', doc);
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
});

test('build é reproduzível e contém um único cabeçalho userscript', () => {
    const resultado = spawnSync('python3', ['unificado/build.py', '--check'], {
        cwd: path.join(__dirname, '..'), encoding: 'utf8',
    });
    assert.equal(resultado.status, 0, resultado.stderr);
    const gerado = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-Completo.user.js'), 'utf8');
    assert.equal((gerado.match(/\/\/ ==UserScript==/g) || []).length, 1);
    assert.match(gerado, new RegExp(`@version\\s+${VERSAO.replaceAll('.', '\\.')}`));
    assert.match(gerado, /ARC-Bot-Completo|ARC Bot Completo/);
});
