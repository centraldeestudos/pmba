import test from 'node:test';
import assert from 'node:assert/strict';
import * as cc from '../src/logic/ciclo.js';
import { DISCIPLINAS } from './matriz-ficticia.js';

const dps = DISCIPLINAS.filter((d) => !d.complementar);

test('ciclo: toda matéria da prova entra e o total de sessões bate com as horas', () => {
  const c = cc.novoCiclo({ disciplinas: dps, diag: null, horas: 20, sessaoMin: 60, dificuldade: {}, data: '2026-12-17' });
  assert.equal(c.fila.length, 20);
  const ids = new Set(c.fila.map((s) => s.disciplina));
  for (const d of dps.filter((x) => x.questoes * x.peso > 0)) assert.ok(ids.has(d.id), d.id);
});

test('ciclo: nunca repete a mesma matéria em sessões seguidas quando há outra', () => {
  const c = cc.novoCiclo({ disciplinas: dps, diag: null, horas: 30, sessaoMin: 60, dificuldade: { TI: 'dificil' }, data: '2026-12-17' });
  for (let i = 1; i < c.fila.length; i++) assert.notEqual(c.fila[i].disciplina, c.fila[i - 1].disciplina);
});

test('ciclo: matéria difícil ganha mais sessões que a mesma matéria fácil', () => {
  const n = (dif) => cc.montarCiclo({ disciplinas: dps, fatia: cc.fatias(dps, null), dificuldade: { TI: dif }, horas: 30, sessaoMin: 60 }).filter((s) => s.disciplina === 'TI').length;
  assert.ok(n('dificil') > n('facil'));
});

test('ciclo: concluir anda a fila e fecha a volta; pular troca com a próxima', () => {
  const c = cc.novoCiclo({ disciplinas: dps, diag: null, horas: 6, sessaoMin: 30, dificuldade: {}, data: '2026-12-17' });
  const a = c.fila[0].disciplina; const b = c.fila[1].disciplina;
  cc.pularSessao(c);
  assert.equal(c.fila[0].disciplina, b); assert.equal(c.fila[1].disciplina, a);
  const tam = c.fila.length;
  for (let i = 0; i < tam; i++) cc.concluirSessao(c, '2026-12-17');
  assert.equal(c.voltas, 1); assert.equal(c.pos, 0); assert.equal(c.historico.length, tam);
  assert.equal(cc.minutosSemana(c, '2026-12-11'), tam * 30);
});

test('ciclo: dificuldade sugerida pelo diagnóstico', () => {
  const diag = { resultado: { TI: { feitas: 4, certas: 1 }, PORT: { feitas: 5, certas: 5 } } };
  assert.equal(cc.dificuldadeSugerida(diag, 'TI'), 'dificil');
  assert.equal(cc.dificuldadeSugerida(diag, 'PORT'), 'facil');
  assert.equal(cc.dificuldadeSugerida(diag, 'EST'), 'media');
});
