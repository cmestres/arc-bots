const test = require('node:test');
const assert = require('node:assert/strict');
const { imagemDoDesafio, aguardarImagem } = require('../audit/ARC-Observador-Captcha.user.js');

const png = 'data:image/png;base64,cGl4ZWxz';
function desafioImagem(src, ajustes = {}) {
    const copias = [];
    const listeners = new Map();
    const canvas = {
        getContext: () => ({ drawImage: (...args) => copias.push(args) }),
        toDataURL: (mime) => { assert.equal(mime, 'image/png'); return png; },
    };
    const img = {
        src, currentSrc: src, complete: true, naturalWidth: 280, naturalHeight: 100,
        ownerDocument: { createElement: (tag) => { assert.equal(tag, 'canvas'); return canvas; } },
        addEventListener: (nome, callback) => listeners.set(nome, callback),
        removeEventListener: (nome) => listeners.delete(nome),
        ...ajustes,
    };
    return {
        challenge: { container: { querySelector: (sel) => sel === 'img' ? img : null } },
        img, canvas, copias, listeners,
    };
}

test('imagens SVG, blob e URL carregadas são copiadas como PNG para o OCR', () => {
    for (const src of ['data:image/svg+xml,%3Csvg%3E%3C/svg%3E', 'blob:https://arcmmo.com/imagem', 'https://arcmmo.com/desafio.png']) {
        const { challenge, img, canvas, copias } = desafioImagem(src);
        assert.equal(imagemDoDesafio(challenge), png);
        assert.deepEqual(copias, [[img, 0, 0]]);
        assert.equal(canvas.width, 280);
        assert.equal(canvas.height, 100);
    }
});

test('imagem PNG em base64 conserva os bytes originais', () => {
    const { challenge, copias } = desafioImagem(png);
    assert.equal(imagemDoDesafio(challenge), png);
    assert.equal(copias.length, 0);
});

test('aguarda o carregamento e remove os listeners antes da captura', async () => {
    const { challenge, img, listeners } = desafioImagem('blob:https://arcmmo.com/imagem', { complete: false, naturalWidth: 0 });
    const espera = aguardarImagem(challenge);
    assert.equal(listeners.size, 2);
    img.complete = true; img.naturalWidth = 280;
    listeners.get('load')();
    await espera;
    assert.equal(listeners.size, 0);
    assert.equal(imagemDoDesafio(challenge), png);
});

test('falha de carregamento rejeita a captura sem inventar uma imagem', async () => {
    const { challenge, listeners } = desafioImagem('https://arcmmo.com/desafio.png', { complete: false });
    const espera = aguardarImagem(challenge);
    listeners.get('error')();
    await assert.rejects(espera, /imagem_nao_carregada/);
    assert.equal(listeners.size, 0);
});

test('imagem incompleta ou grande demais não é enviada ao canvas', () => {
    for (const ajustes of [{ complete: false }, { naturalWidth: 0 }, { naturalWidth: 1025 }]) {
        const { challenge, copias } = desafioImagem('blob:https://arcmmo.com/imagem', ajustes);
        assert.throws(() => imagemDoDesafio(challenge), /imagem_nao_carregada|dimensoes_invalidas/);
        assert.equal(copias.length, 0);
    }
});

test('a cópia respeita a restrição de origem do navegador', () => {
    const { challenge, canvas } = desafioImagem('https://outra-origem.example/imagem');
    canvas.toDataURL = () => { const erro = new Error(); erro.name = 'SecurityError'; throw erro; };
    assert.throws(() => imagemDoDesafio(challenge), { name: 'SecurityError' });
});

test('um desafio desenhado em canvas continua capturável', async () => {
    const challenge = { container: { querySelector: (sel) => sel === 'canvas' ? { toDataURL: () => png } : null } };
    await aguardarImagem(challenge);
    assert.equal(imagemDoDesafio(challenge), png);
});
