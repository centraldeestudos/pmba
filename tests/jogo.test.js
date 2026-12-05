import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { AULAS } from '../src/data/aulas.js';
import { estadoInicial } from '../src/logic/state.js';
import { xpTotal } from '../src/logic/plano.js';
import * as jg from '../src/logic/jogo.js';
import { TURMA, personagemSVG } from '../src/logic/turma.js';

test('todas as aulas têm pares suficientes e curtos para o “Combine os pares”', () => {
  for (const a of AULAS) {
    const p = jg.paresDaAula(a);
    assert.ok(p.length >= 4, `${a.id}: ${p.length} pares`);
    assert.equal(new Set(p.map(([, d]) => d.toLowerCase())).size, p.length, `${a.id}: respostas repetidas`);
    for (const [e, d] of p) assert.ok(e.length <= 95 && d.length <= 70, `${a.id}: par longo`);
  }
});

test('pergunta relâmpago tem 3 alternativas distintas e a certa entre elas', () => {
  let feitas = 0;
  AULAS.forEach((a, i) => {
    const q = jg.perguntaRelampago(a, AULAS.filter((x) => x.disciplina === a.disciplina && x !== a), 100 + i);
    if (!q) return; feitas += 1;
    assert.equal(q.opcoes.length, 3); assert.equal(new Set(q.opcoes).size, 3); assert.ok(q.opcoes.includes(q.certa));
  });
  assert.ok(feitas >= Math.min(3, AULAS.length), `só ${feitas} aulas com pergunta relâmpago`);
});

test('bônus somam no XP; pares dão XP só na primeira vitória e estrelas sobem', () => {
  const s = estadoInicial(); const id = AULAS[0].id;
  const base = xpTotal(s);
  jg.registrarBonus(s, 'bau', 'RLM-bau-4', jg.XP_BONUS.bau, '2026-12-04');
  assert.equal(xpTotal(s), base + jg.XP_BONUS.bau);
  assert.ok(jg.jaGanhou(s, 'bau', 'RLM-bau-4'));
  assert.equal(jg.registrarPares(s, id, { tempo: 120, erros: 0, completou: true }, 'd').venceu, false, 'passou do tempo');
  const r1 = jg.registrarPares(s, id, { tempo: 60, erros: 2, completou: true }, 'd');
  assert.deepEqual([r1.venceu, r1.perfeito, r1.xp], [true, false, jg.XP_BONUS.pares]);
  assert.equal(jg.estrelasAula(s, id), 1);
  const r2 = jg.registrarPares(s, id, { tempo: 50, erros: 0, completou: true }, 'd');
  assert.equal(r2.xp, jg.XP_BONUS.perfeito, 'só a estrela nova vale XP');
  assert.equal(jg.registrarPares(s, id, { tempo: 40, erros: 0, completou: true }, 'd').xp, 0);
  s.licoes[id] = { concluidaEm: '2026-12-04T10:00' };
  assert.equal(jg.estrelasAula(s, id), 3);
  assert.equal(s.pares[id].melhorTempo, 40);
});

test('embaralhar é estável e não perde itens', () => {
  const l = [1, 2, 3, 4, 5, 6];
  assert.deepEqual(jg.embaralhar(l, 7), jg.embaralhar(l, 7));
  assert.deepEqual([...jg.embaralhar(l, 7)].sort(), l);
});

test('turma: cada personagem tem nome acessível, imagem própria e uma tarefa animada', () => {
  for (const id of Object.keys(TURMA)) {
    const html = personagemSVG(id);
    assert.match(html, new RegExp(`aria-label="${TURMA[id].nome}"`));
    assert.match(html, new RegExp(`src="turma/(${id}|anim/${id}-[a-z]+)\\.webp"`)); // animado mostra só a animação
    assert.ok(existsSync(new URL(`../turma/${id}.webp`, import.meta.url)), `${id}.webp ausente`);
    assert.match(html, /class="acc acc-/);
  }
});

test('poses da turma: cada pose do mapa tem arquivo, e todo personagem tem ao menos costas e correndo', async () => {
  const { POSES } = await import('../src/data/poses-turma.js');
  for (const id of Object.keys(TURMA)) {
    assert.ok(POSES[id], `${id} sem poses`);
    for (const p of ['costas', 'correndo']) assert.ok(POSES[id][p], `${id} sem ${p}`);
    for (const [p, d] of Object.entries(POSES[id])) {
      assert.ok(existsSync(new URL(`../turma/poses/${id}-${p}.webp`, import.meta.url)), `${id}-${p}.webp ausente`);
      assert.ok(d.e > 0.5 && d.e < 1.3 && ['d', 'e', 'f'].includes(d.o), `${id}-${p} com dados estranhos`);
    }
  }
});

test('animações da turma: cada uma tem arquivo e dados de alinhamento coerentes', async () => {
  const { ANIM } = await import('../src/data/animacoes-turma.js');
  for (const [id, movs] of Object.entries(ANIM)) {
    assert.ok(TURMA[id], `${id} não está na turma`);
    for (const [m, d] of Object.entries(movs)) {
      assert.ok(existsSync(new URL(`../turma/anim/${id}-${m}.webp`, import.meta.url)), `${id}-${m}.webp ausente`);
      assert.ok(d.e >= 0.95 && d.e < 1.6 && d.cx > 0.15 && d.cx < 0.85 && d.ms >= 2000, `${id}-${m} com dados estranhos`);
    }
  }
});
