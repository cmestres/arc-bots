const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// Extrai acharJanelaCaptcha do Bot de Chefes e roda com um DOM falso.
const src = fs.readFileSync(path.join(__dirname, '..', 'ARC-Bot-de-Chefes.user.js'), 'utf8');
const ini = src.indexOf('    const CAP_TITULO');
const fim = src.indexOf('    function bannerCaptcha');
const corpo = src.slice(ini, fim).replace('    let captchaDesde = 0;\n', '');
const fabricar = (document) => Function('document', 'painel', 'ehChat', 'visivel', corpo + '; return acharJanelaCaptcha;')(
    document, { contains: () => false }, () => false, () => true);

function doc(texto, comCaptcha) {
    let varreduras = 0;
    const inp = {}, img = {};
    const jan = { querySelector: (s) => s.startsWith('img') ? img : inp, parentElement: null };
    const titulo = { children: [], textContent: 'Confirme que você é humano', parentElement: jan, querySelector: () => null };
    const d = { body: { textContent: texto }, querySelectorAll: (s) => {
        if (s === 'iframe') return [];
        varreduras++;
        return comCaptcha ? [titulo] : [];
    } };
    jan.parentElement = d.body;
    return { d, varreduras: () => varreduras, jan };
}

test('3.38.0: sem as frases do captcha na página, não varre elemento por elemento', () => {
    const h = doc('Caçada · onda 12 · chat: alguém escreveu algo', false);
    assert.equal(fabricar(h.d)(), null);
    assert.equal(h.varreduras(), 0);
});

test('3.38.0: com o captcha na página, continua achando a janela', () => {
    const h = doc('xx Confirme que\n  você é humano · Digite os números yy', true);
    const r = fabricar(h.d)();
    assert.ok(r);
    assert.equal(r.jan, h.jan);
    assert.equal(h.varreduras(), 1);
});
