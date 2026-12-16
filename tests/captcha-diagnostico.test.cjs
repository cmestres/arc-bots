const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../audit/ARC-Observador-Captcha.user.js'), 'utf8');
function montar(estado = 'ocr_absteve', armazenamento, entradasLiberadas = 0) {
    const imagem = { sha256: 'hash-do-desafio', dataUrl: 'data:image/png;base64,cGl4ZWxz' };
    const registro = { id: 'ensaio-local', estado, expiraEm: Date.now() + 3600000, entradas: 1, entradasLiberadas, eventos: [], imagens: [imagem] };
    const storage = armazenamento || new Map([['arcAuditoriaCaptchaRun', JSON.stringify(registro)]]);
    const arquivos = [];
    let blobAtual;
    const el = (tag) => ({
        style: {}, textContent: '', children: [], listeners: new Map(),
        appendChild(child) { this.children.push(child); }, addEventListener(name, fn) { this.listeners.set(name, fn); }, remove() {},
        click() { if (tag === 'a') arquivos.push({ nome: this.download, blob: blobAtual }); else this.listeners.get('click')?.(); },
    });
    const document = {
        readyState: 'complete', body: el('body'), createElement: el, addEventListener() {},
        getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
    };
    const window = {}; window.top = window.self = window;
    vm.runInNewContext(source, {
        document, window, Date, Blob, location: { pathname: '/jogar' }, setInterval() {}, setTimeout() {},
        localStorage: { getItem: (k) => storage.get(k) || null, setItem: (k, v) => storage.set(k, v) },
        URL: { createObjectURL: (blob) => { blobAtual = blob; return 'blob:arquivo-local'; }, revokeObjectURL() {} },
        GM_getValue() { throw new Error('O diagnóstico não deve acessar o token.'); },
        GM_xmlhttpRequest() { throw new Error('O diagnóstico não deve enviar requisições.'); },
    });
    const painel = document.body.children[0];
    const button = (nome) => painel.children[1].children.find((b) => b.textContent === nome);
    return { arquivos, storage, imagem, button };
}

test('exportação manual preserva o estado e hash sem incluir token', async () => {
    const { arquivos, imagem, button } = montar();
    assert.equal(arquivos.length, 0);
    button('Exportar JSON').click();
    assert.equal(arquivos.length, 1);
    assert.equal(arquivos[0].nome, 'arc-captcha-ensaio-local.json');
    const registro = JSON.parse(await arquivos[0].blob.text());
    assert.equal(registro.estado, 'ocr_absteve');
    assert.deepEqual(registro.imagens, [{ sha256: imagem.sha256 }]);
    assert.equal('token' in registro, false);
});

test('recarregar uma falha não abre a janela de salvar diagnóstico', () => {
    const primeira = montar();
    assert.equal(primeira.arquivos.length, 0);
    assert.equal(montar('ocr_absteve', primeira.storage).arquivos.length, 0);
});

test('o diagnóstico automático não altera nem exporta um ensaio em andamento', () => {
    const { arquivos, storage } = montar('rodando');
    assert.equal(arquivos.length, 0);
    assert.equal(JSON.parse(storage.get('arcAuditoriaCaptchaRun')).estado, 'rodando');
});
