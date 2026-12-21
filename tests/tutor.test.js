import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CURSO } from '../src/curso.js';
import * as tt from '../src/logic/tutor.js';

const q = { enunciado: 'Qual é o tributo estadual sobre circulação de mercadorias?', alternativas: [{ texto: 'IPI' }, { texto: 'ICMS', correta: true }, { texto: 'ISS' }, { texto: 'IR' }, { texto: 'IOF' }] };

test('tutor: pergunta traz questão, alternativas, resposta do aluno e gabarito', () => {
  const t = tt.perguntaQuestao({ q, escolha: 0, disciplina: 'Direito Tributário', topico: 'ICMS' });
  assert.ok(t.includes(CURSO.sigla) && t.includes(CURSO.cargo)); assert.match(t, /B\) ICMS/); assert.match(t, /Eu marquei A/); assert.match(t, /gabarito é B/);
  assert.ok(t.length <= 3500);
});

test('tutor: só ChatGPT e Claude, nunca Gemini, e a pergunta vai na URL', () => {
  const l = tt.linksTutor('olá mundo');
  assert.deepEqual(l.map((x) => x.id), ['chatgpt', 'claude']);
  assert.ok(l[0].href.startsWith('https://chatgpt.com/?q=ol%C3%A1'));
  assert.ok(l[1].href.startsWith('https://claude.ai/new?q='));
  const src = readFileSync(new URL('../src/logic/tutor.js', import.meta.url), 'utf8') + readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.ok(!/gemini\.google|bard\.google/i.test(src));
});

test('tutor: pergunta longa é cortada para caber na URL', () => {
  const t = tt.perguntaQuestao({ q: { ...q, enunciado: 'x '.repeat(5000) }, escolha: null, disciplina: 'TI', topico: '' });
  assert.ok(t.length <= 3500); assert.match(t, /Deixei em branco/);
});
