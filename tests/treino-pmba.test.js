import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTOES_TREINO } from '../src/data/treino/index.js';
import { QUESTOES_AULAS } from '../src/data/aulas.js';

test('banco de treino da PMBA: 5 alternativas, um gabarito, assunto conhecido, ids únicos, letra variada', () => {
  const tops = new Set(QUESTOES_AULAS.map((q) => q.topico));
  assert.ok(QUESTOES_TREINO.length >= 60);
  assert.equal(new Set(QUESTOES_TREINO.map((q) => q.id)).size, QUESTOES_TREINO.length);
  const letras = new Set();
  for (const q of QUESTOES_TREINO) {
    assert.equal(q.alternativas.length, 5, q.id);
    assert.equal(new Set(q.alternativas.map((a) => a.texto)).size, 5, q.id);
    assert.equal(q.alternativas.filter((a) => a.correta).length, 1, q.id);
    assert.ok(tops.has(q.topico), q.id);
    assert.ok(q.simples && q.autoria.validacaoHumana === null, q.id);
    letras.add(q.alternativas.findIndex((a) => a.correta));
  }
  assert.equal(letras.size, 5);
});
