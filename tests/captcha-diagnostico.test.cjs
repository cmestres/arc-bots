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
        style: {}, textContent: '', appendChild() {}, addEventListener() {}, remove() {},
        click() { if (tag === 'a') arquivos.push({ nome: this.download, blob: blobAtual }); },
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
    return { arquivos, storage, imagem };
}

test('abstenção preserva o diagnóstico local com a imagem e sem acessar token ou OCR', async () => {
    const { arquivos, imagem } = montar();
    assert.equal(arquivos.length, 1);
    assert.equal(arquivos[0].nome, 'arc-captcha-diagnostico-ensaio-local.json');
    const registro = JSON.parse(await arquivos[0].blob.text());
    assert.equal(registro.estado, 'ocr_absteve');
    assert.deepEqual(registro.imagens, [imagem]);
    assert.equal('token' in registro, false);
});

test('recarregar um ensaio já exportado não baixa diagnósticos duplicados', () => {
    const primeira = montar();
    assert.equal(primeira.arquivos.length, 1);
    assert.equal(montar('ocr_absteve', primeira.storage).arquivos.length, 0);
});

test('o diagnóstico automático não altera nem exporta um ensaio em andamento', () => {
    const { arquivos, storage } = montar('rodando');
    assert.equal(arquivos.length, 0);
    assert.equal(JSON.parse(storage.get('arcAuditoriaCaptchaRun')).estado, 'rodando');
});

test('a primeira entrada após CAPTCHA preserva a imagem uma vez e mantém o ensaio ativo', async () => {
    const primeira = montar('rodando', undefined, 1);
    assert.equal(primeira.arquivos.length, 1);
    assert.equal(primeira.arquivos[0].nome, 'arc-captcha-diagnostico-ensaio-local-entrada.json');
    const registro = JSON.parse(await primeira.arquivos[0].blob.text());
    assert.equal(registro.entradasLiberadas, 1);
    assert.equal(registro.estado, 'rodando');
    assert.equal(montar('rodando', primeira.storage, 1).arquivos.length, 0);
    const atual = JSON.parse(primeira.storage.get('arcAuditoriaCaptchaRun'));
    atual.estado = 'ocr_absteve';
    primeira.storage.set('arcAuditoriaCaptchaRun', JSON.stringify(atual));
    assert.equal(montar('ocr_absteve', primeira.storage).arquivos.length, 1);
});
