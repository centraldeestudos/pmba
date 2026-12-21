import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from '../src/logic/flashcards.js';
import * as st from '../src/logic/state.js';
import * as p2 from '../src/logic/parte2.js';

const Q = { id: 'q-x', disciplina: 'TI', topico: 'TI-01', skill: 'ti-projetos', versao: 1, alternativas: [{ texto: 'a', correta: true }, { texto: 'b' }] };

test('erro cria card para amanhã; acerto não cria', () => {
  const s = st.estadoInicial();
  st.registrarTentativa(s, Q, { escolha: 0, confianca: 'certeza', data: '2026-12-10', quando: 'x', contexto: 'banco' });
  assert.equal(Object.keys(s.flashcards).length, 0);
  st.registrarTentativa(s, Q, { escolha: 1, confianca: 'certeza', data: '2026-12-10', quando: 'x', contexto: 'aula' });
  const c = s.flashcards['q-x'];
  assert.equal(c.vence, '2026-12-11'); assert.equal(c.etapa, 0); assert.equal(c.motivo, null);
  assert.deepEqual(fc.cardsVencidos(s.flashcards, '2026-12-10'), []);
  assert.equal(fc.cardsVencidos(s.flashcards, '2026-12-11').length, 1);
});

test('errar de novo não duplica: reforça e volta ao início', () => {
  const s = st.estadoInicial();
  for (const data of ['2026-12-01', '2026-12-05']) st.registrarTentativa(s, Q, { escolha: 1, data, quando: 'x', contexto: 'simulado' });
  assert.equal(Object.keys(s.flashcards).length, 1);
  assert.equal(s.flashcards['q-x'].erros, 2);
  assert.equal(s.flashcards['q-x'].vence, '2026-12-06');
  assert.equal(s.flashcards['q-x'].criadoEm, '2026-12-01');
});

test('agendamento 1, 3, 7, 15, 30 e dominado sai da fila', () => {
  let c = fc.novoCard({ questao: 'q' }, '2026-01-01');
  const vencs = [];
  let d = c.vence;
  for (let i = 0; i < 5; i += 1) { c = fc.responderCard(c, 'facil', d); vencs.push(c.vence); d = c.vence || d; }
  assert.deepEqual(vencs, ['2026-01-05', '2026-01-12', '2026-01-27', '2026-02-26', null]);
  assert.equal(c.dominado, true);
  assert.deepEqual(fc.cardsVencidos({ q: c }, '2027-01-01'), []);
  assert.equal(fc.resumoCards({ q: c }, '2027-01-01').dominados, 1);
});

test('difícil repete o intervalo; errei volta para amanhã; resposta inválida falha', () => {
  let c = { ...fc.novoCard({ questao: 'q' }, '2026-01-01'), etapa: 2 };
  c = fc.responderCard(c, 'dificil', '2026-02-01');
  assert.equal(c.etapa, 2); assert.equal(c.vence, '2026-02-08');
  c = fc.responderCard(c, 'errei', '2026-02-08');
  assert.equal(c.etapa, 0); assert.equal(c.vence, '2026-02-09'); assert.equal(c.erros, 2);
  assert.throws(() => fc.responderCard(c, 'talvez', '2026-02-09'));
});

test('dominado volta à fila se errar a questão de novo', () => {
  const cards = { q: { ...fc.novoCard({ questao: 'q' }, '2026-01-01'), dominado: true, vence: null } };
  fc.registrarErroCard(cards, { questao: 'q' }, '2026-03-01');
  assert.equal(cards.q.dominado, false); assert.equal(cards.q.vence, '2026-03-02');
});

test('migração: perfil antigo sem flashcards ganha um card por questão errada', () => {
  const antigo = {
    versao: 2,
    tentativas: [{ id: 't1', questao: 'a', disciplina: 'TI', topico: 'TI-01', skill: 's' }, { id: 't2', questao: 'a' }, { id: 't3', questao: 'b', disciplina: 'PORT' }],
    erros: [{ tentativa: 't2', questao: 'a', topico: 'TI-01', data: '2026-11-03' }, { tentativa: 't1', questao: 'a', topico: 'TI-01', data: '2026-11-01' }, { tentativa: 't3', questao: 'b', data: '2026-11-02' }],
  };
  const s = st.migrar(antigo);
  assert.deepEqual(Object.keys(s.flashcards).sort(), ['a', 'b']);
  assert.equal(s.flashcards.a.erros, 2); assert.equal(s.flashcards.a.vence, '2026-11-04'); assert.equal(s.flashcards.a.criadoEm, '2026-11-01');
  assert.equal(s.flashcards.b.disciplina, 'PORT');
  // Já migrado: não recalcula nem perde o que foi revisado.
  const revisado = { ...s, flashcards: { a: { ...s.flashcards.a, etapa: 3 } } };
  assert.equal(st.migrar(revisado).flashcards.a.etapa, 3);
  assert.deepEqual(st.migrar({ versao: 1 }).flashcards, {});
});

test('backup exportado e importado mantém os flashcards', () => {
  const s = st.estadoInicial();
  st.registrarTentativa(s, Q, { escolha: 1, data: '2026-12-10', quando: 'x', contexto: 'banco' });
  const volta = st.migrar(JSON.parse(JSON.stringify({ app: 'cde', estado: s })).estado);
  assert.deepEqual(volta.flashcards, s.flashcards);
});

test('lembrete diário soma flashcards vencidos', () => {
  assert.match(p2.mensagemLembrete({ revisoes: 2, flashcards: 3 }).corpo, /2 revisões e 3 flashcards vencem hoje/);
  assert.match(p2.mensagemLembrete({ flashcards: 1 }).corpo, /1 flashcard vence hoje/);
});
