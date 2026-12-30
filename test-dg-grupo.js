const assert = require('node:assert/strict'), test = require('node:test'), fs = require('node:fs'), vm = require('node:vm');
const DG = require('./unificado/dg-grupo');
const RT = require('./unificado/runtime');

function clicarBtn(texto, fn) {
  return { innerText: texto, textContent: texto, hidden: false, disabled: false, click: fn || (() => {}), getClientRects: () => [1], classList: { contains: () => false } };
}
function palco(opcoes = {}) {
  let agora = opcoes.agora || 1000000;
  const estado = opcoes.estado !== undefined ? opcoes.estado : { etapa: 1, fase: 'ondas', onda: 1, restam: 5, barreira: false, contagem: 0, voto: null, fim: null };
  const logs = [], status = [], acoes = [], triggers = [];
  const vm = {
    ligado: false, autoCalls: [], vaiParaCalls: [], dbg: opcoes.dbg || { hp: 1500, mana: 120, morto: false, destino: null },
    auto(on, raio) { this.ligado = !!on; this.autoCalls.push([on, raio]); acoes.push(['auto', on, raio]); },
    autoLigado() { return this.ligado; },
    _dbg() { return this.dbg; },
    vaiPara(x, y) { this.vaiParaCalls.push([x, y]); acoes.push(['vaiPara', x, y]); },
    seisChefe() { return null; },
  };
  const janela = {
    ARC_ETAPAS: Object.assign({
      estado: () => estado,
      pontosMapa: () => opcoes.portoes || [],
      mapas: opcoes.mapas || [{ preso: [2613, 988] }],
      regras: () => ({ niveis: ['travessia'] }),
      salas(tam, nivel) { acoes.push(['salas', tam, nivel]); if (opcoes.aoAbrirSala) opcoes.aoAbrirSala(); }
    }, opcoes.etapas || {}),
    ARC_PARTY: opcoes.party || null,
    ARC_PLAZA: { room: () => 'seis_teste' },
    ARC_HUDBAR: { trigger: n => { triggers.push(n); } },
    arcUI: { potionCfg: () => ({ count: 10 }), manaPotionCfg: () => ({ count: 10 }) },
    ArcChar: { get: () => ({ nick: 'Scytherin' }) },
  };
  const iframe = { contentWindow: { VT_MP: vm, document: { getElementById: id => id === 'hpText' ? { textContent: '1500 / 2000' } : id === 'manaText' ? { textContent: 'MANA 120 / 1000' } : null } } };
  const elementos = { vtCampo: iframe };
  const doc = {
    getElementById: id => elementos[id] || null,
    querySelector: sel => sel === '#etapasHud .eh-voto' ? (opcoes.votoBox || null) : null,
  };
  if (opcoes.hud) elementos.etapasHud = opcoes.hud;
  if (opcoes.fim) elementos.etapasFim = opcoes.fim;
  if (opcoes.sala) elementos.etapasSalas = opcoes.sala;
  const runtime = {
    config: Object.assign({ dgGrupoLider: false, dgGrupoCompleto: false, dgGrupoNomes: [], dgGrupoTam: 4 }, opcoes.config || {}),
    core: { cfg: Object.assign({ hp: 70, mp: 50, usarPocoes: true }, opcoes.coreCfg || {}) },
    log: m => logs.push(m), status: m => status.push(m), pausar: m => logs.push('PAUSA ' + m),
    canAct: m => m === 'dgGrupo', prepararModo: () => true, buildNecessaria: () => 1, motores: {},
  };
  const motor = DG.criar(runtime, janela, doc, { agora: () => agora, log: m => logs.push(m), status: m => status.push(m) });
  return { estado, logs, status, acoes, triggers, vm, janela, doc, elementos, runtime, motor, avanca: ms => { agora += ms; }, get agora(){ return agora; } };
}

test('normaliza nomes com deduplicação sem diferenciar maiúsculas', () => {
  assert.deepEqual(DG.normalizarNomes(' Vis, veridius; SLYTHERIN\nvis , Aetherion '), ['Vis', 'veridius', 'SLYTHERIN', 'Aetherion']);
  assert.deepEqual(DG.normalizarNomes(null), []);
});

test('planeja o grupo: já em grupo, convite, líder e PT desconhecida', () => {
  const base = { emGrupo: false, membros: [], eu: 'Aetherion', lider: '', convite: null };
  assert.deepEqual(DG.planejarGrupo({ ...base, emGrupo: true, membros: [{ nick: 'Aetherion' }, { nick: 'Vis' }] }, { lider: false }), { acao: 'pronto', motivo: 'já está em grupo' });
  assert.deepEqual(DG.planejarGrupo({ ...base, convite: { from: 'Aetherion' } }, { lider: false }), { acao: 'aceitar', de: 'Aetherion', motivo: 'convite de grupo' });
  assert.equal(DG.planejarGrupo(base, { lider: false }).acao, 'aguardar-convite');
  assert.equal(DG.planejarGrupo(base, { lider: false, completo: true }).acao, 'aguardar-grupo');
  assert.deepEqual(DG.planejarGrupo({ ...base, emGrupo: true, membros: [{ nick: 'Aetherion' }] }, { lider: true, nomes: ['Vis', 'Veridius', 'Slytherin'], tam: 4 }), { acao: 'convidar', alvos: ['Vis', 'Veridius', 'Slytherin'] });
  assert.deepEqual(DG.planejarGrupo({ ...base, emGrupo: true, membros: [{ nick: 'Aetherion' }, { nick: 'Vis' }, { nick: 'Veridius' }, { nick: 'Slytherin' }] }, { lider: true, nomes: ['Vis', 'Veridius', 'Slytherin'], tam: 4 }), { acao: 'pronto', motivo: 'grupo formado' });
  assert.equal(DG.planejarGrupo({ ...base, emGrupo: true, membros: [{ nick: 'Aetherion' }, { nick: 'Vis' }] }, { lider: true, tam: 4 }).acao, 'aguardar-grupo');
});

test('configuração preserva opções mutuamente exclusivas da DG em Grupo', () => {
  const a = RT.normalizarConfig({ modo: 'dgGrupo', dgGrupoLider: true, dgGrupoCompleto: true, dgGrupoNomes: 'Vis, Vis, Slytherin', dgGrupoTam: 6 });
  assert.equal(a.modo, 'dgGrupo'); assert.equal(a.dgGrupoLider, true); assert.equal(a.dgGrupoCompleto, false);
  assert.deepEqual(a.dgGrupoNomes, ['Vis', 'Slytherin']); assert.equal(a.dgGrupoTam, 6);
  const b = RT.normalizarConfig({ dgGrupoCompleto: true, dgGrupoTam: 99 });
  assert.equal(b.dgGrupoLider, false); assert.equal(b.dgGrupoCompleto, true); assert.equal(b.dgGrupoTam, 4);
  assert.equal(Object.hasOwn(RT.MODOS, 'dgGrupo'), true);
});

test('acha o portão pela API e pelo mapa de emergência', () => {
  const janela = { ARC_PLAZA: { room: () => 'seis_x' } };
  assert.deepEqual(DG.alvoDoPortao({ pontosMapa: () => [{ tipo: 'bau', x: 1, y: 2 }, { tipo: 'portao', x: 2613, y: 549 }] }, { etapa: 1 }, janela), { x: 2613, y: 549 });
  assert.deepEqual(DG.alvoDoPortao({ mapas: [{ preso: [2613, 988] }] }, { etapa: 1 }, janela), { x: 2613, y: 549 });
  assert.equal(DG.alvoDoPortao({ mapas: [] }, { etapa: 1 }, janela), null);
});

test('limites de poção e leitura de vida/mana máximas', () => {
  assert.equal(DG.limitePocao(undefined, 60), 60); assert.equal(DG.limitePocao(0, 60), 1); assert.equal(DG.limitePocao(150, 60), 99);
  assert.equal(DG.maxDoTexto('1367 / 1756', 2000), 1756); assert.equal(DG.maxDoTexto('MANA 16 / 1000', 1000), 1000); assert.equal(DG.maxDoTexto('', 1000), 1000);
});

test('combate: amplia o Automático e usa poção de mana e depois de vida', () => {
  const p = palco();
  p.motor.tick();
  assert.deepEqual(p.vm.autoCalls[0], [true, 8000]);
  assert.deepEqual(p.triggers, [2]);
  p.vm.dbg = { hp: 1000, mana: 600, morto: false, destino: null }; p.avanca(1000); p.motor.tick();
  assert.deepEqual(p.triggers, [2, 1]);
  const res = p.motor.estado(); assert.equal(res.stats.pocoesHp, 1); assert.equal(res.stats.pocoesMp, 1);
});

test('barreira: desliga o Automático, vai ao portão e para quando a contagem começa', () => {
  const p = palco({ estado: { etapa: 1, fase: 'aberta', barreira: true, contagem: 0, voto: null, fim: null }, portoes: [{ tipo: 'portao', x: 2613, y: 549 }] });
  p.vm.ligado = true; p.motor.tick();
  assert.deepEqual(p.acoes.filter(a => a[0] === 'auto'), [['auto', false, undefined]]);
  assert.deepEqual(p.vm.vaiParaCalls, [[2613, 549]]);
  p.avanca(900); p.estado.contagem = 4; p.motor.tick();
  assert.equal(p.vm.vaiParaCalls.length, 1);
});

test('votação: clica Força uma vez por mapa e não repete no mesmo mapa', () => {
  let forca = 0, vigor = 0;
  const bs = [clicarBtn('Força\n+4% de dano', () => forca++), clicarBtn('Vigor\n+5% de vida', () => vigor++)];
  const caixa = { hidden: false, querySelectorAll: () => bs };
  const p = palco({ estado: { etapa: 1, fase: 'ondas', barreira: false, voto: { ops: { forca: 4, vigor: 5 }, v: {}, seg: 15 } }, votoBox: caixa });
  p.motor.tick(); p.motor.tick();
  assert.equal(forca, 1); assert.equal(vigor, 0);
  p.estado.etapa = 2; p.motor.tick();
  assert.equal(forca, 2);
});

test('fim: registra o resultado e clica em Voltar à cidade', () => {
  let voltou = 0;
  const modal = { innerText: 'AS SEIS PRISÕES VENCIDAS Total da equipe: 10.170', querySelectorAll: () => [clicarBtn('Voltar à cidade', () => voltou++)] };
  const p = palco({ estado: { etapa: 6, fase: 'vitoria', barreira: false, fim: 'vitoria' }, fim: modal });
  p.motor.tick(); assert.equal(voltou, 0);
  p.avanca(600); p.motor.tick(); assert.equal(voltou, 1);
  assert.equal(p.motor.estado().stats.vitorias, 1);
});

test('líder fora do grupo envia os convites registrados, um por vez', () => {
  const convidados = [];
  const party = {
    you: () => 'Aetherion', inGroup: () => false, members: () => [], party: () => null, state: () => ({}),
    invite: nick => { convidados.push(nick); return Promise.resolve({ ok: true }); }
  };
  const p = palco({ estado: null, party, config: { dgGrupoLider: true, dgGrupoCompleto: false, dgGrupoNomes: ['Vis', 'Veridius', 'Slytherin'], dgGrupoTam: 4 } });
  p.motor.tick(); p.avanca(800); p.motor.tick(); p.avanca(800); p.motor.tick();
  assert.deepEqual(convidados, ['Vis', 'Veridius', 'Slytherin']);
});

test('sem opção marcada aceita o convite do líder', () => {
  const respostas = [];
  const party = {
    you: () => 'Vis', inGroup: () => false, members: () => [], party: () => null, state: () => ({ invite: { from: 'Aetherion' } }),
    respond: ok => { respostas.push(ok); return Promise.resolve({ ok: true }); }
  };
  const p = palco({ estado: null, party, config: { dgGrupoLider: false, dgGrupoCompleto: false } });
  p.motor.tick();
  assert.deepEqual(respostas, [true]);
});

test('sala: líder clica Criar sala uma vez; membro entra na sala do líder', () => {
  let criou = 0;
  const criar = clicarBtn('Criar sala', () => criou++);
  const sala = { innerText: 'AS SEIS PRISÕES Jogadores 2 4 6 Criar sala Ranking das equipes Nenhuma sala aberta.', querySelectorAll: sel => sel === 'button' ? [criar] : [], querySelector: () => null };
  const party = { you: () => 'Aetherion', inGroup: () => true, members: () => [{ nick: 'Aetherion' }, { nick: 'Vis' }, { nick: 'Veridius' }, { nick: 'Slytherin' }], party: () => ({ leader: 'Aetherion' }), state: () => ({}) };
  const p = palco({ estado: null, party, sala, config: { dgGrupoLider: true, dgGrupoNomes: ['Vis', 'Veridius', 'Slytherin'], dgGrupoTam: 4 } });
  p.motor.tick(); assert.equal(criou, 1);
  p.motor.tick(); assert.equal(criou, 1);

  let entrou = 0;
  const entrar = clicarBtn('Entrar', () => entrou++);
  const linha = { innerText: 'Sala de Aetherion Travessia · Tier 2 · 1/4 jogadores Entrar', querySelectorAll: sel => sel === 'button' ? [entrar] : [] };
  const sala2 = { innerText: 'AS SEIS PRISÕES Sala de Aetherion Travessia · Tier 2 · 1/4 jogadores Entrar', querySelectorAll: sel => sel === 'button' ? [entrar] : sel === '.es-linha' ? [linha] : [], querySelector: () => null };
  const party2 = { you: () => 'Vis', inGroup: () => true, members: () => [{ nick: 'Aetherion' }, { nick: 'Vis' }], party: () => ({ leader: 'Aetherion' }), state: () => ({}) };
  const q = palco({ estado: null, party: party2, sala: sala2, config: { dgGrupoLider: false, dgGrupoCompleto: false } });
  q.motor.tick(); assert.equal(entrou, 1);
});
