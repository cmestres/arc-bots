const assert = require('node:assert/strict');
const src = require('node:fs').readFileSync('ARC-Bot-de-Upar.user.js','utf8');
assert.match(src,/if \(globalThis\.ARCCompletoFarm\?\.podeDistribuir.*await distribuirHabilidades/);
// 3.38.0: o Upar só gasta pontos sozinho (sem o Completo). No Completo quem gasta é o farm.
const guard = src.slice(src.indexOf('function pontosPermitidos()'), src.indexOf('async function distribuirAtributos'));
const permitido = (RT) => Function('RT', guard + ';return pontosPermitidos()')(RT);
assert.equal(permitido(undefined), true);
assert.equal(permitido({ config: { presetFarm: 'farm' } }), false);
assert.match(src, /async function distribuirAtributos\(\) \{\s*if \(RT\) return false;/);
console.log('Pontos: 3 cenários OK');
