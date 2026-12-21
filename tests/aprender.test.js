import test from 'node:test';
import assert from 'node:assert/strict';
import * as ap from '../src/logic/aprender.js';

test('continuar: guarda o último ponto, some depois de 14 dias ou quando conclui', () => {
  const s = {};
  assert.equal(ap.marcarPonto(s, { tipo: 'outro', href: '#/x', titulo: 'x', data: '2026-12-20' }), null);
  ap.marcarPonto(s, { tipo: 'aula', id: 'a1', href: '#/aula/a1', titulo: 'Aula: Tributos', data: '2026-12-10' });
  assert.equal(ap.pontoParaContinuar(s, '2026-12-20').href, '#/aula/a1');
  assert.equal(ap.pontoParaContinuar(s, '2026-12-25'), null);
  assert.equal(ap.pontoParaContinuar(s, '2026-12-20', (p) => p.id === 'a1'), null);
});

const qs = ['TI', 'PORT', 'RLM'].flatMap((d) => Array.from({ length: 6 }, (_, i) => ({ id: `${d}-${i}`, disciplina: d, topico: `${d}-0${i % 2 + 1}` })));
const tent = (questao, correta, data = '2026-12-18') => ({ questao, disciplina: questao.split('-')[0], correta, data, quando: `${data}T10:00` });

test('mistura: 10 questões de matérias já estudadas, sem duas seguidas da mesma quando há outra', () => {
  const ids = ap.filaMisturada(qs, [tent('TI-0', true), tent('PORT-0', false)], { semente: 3 });
  assert.equal(ids.length, 10); assert.equal(new Set(ids).size, 10);
  assert.ok(ids.every((id) => !id.startsWith('RLM')));
  for (let i = 1; i < ids.length; i++) assert.notEqual(ids[i].split('-')[0], ids[i - 1].split('-')[0]);
});

test('domínio: cores pelas últimas respostas; menos de 3 é cinza', () => {
  const top = (id) => qs.find((q) => q.id === id)?.topico;
  const d = ap.dominioTopicos([tent('TI-0', true), tent('TI-2', true), tent('TI-4', true), tent('PORT-0', false), tent('PORT-2', false), tent('PORT-4', true), tent('RLM-0', true)], top);
  assert.equal(d['TI-01'].nivel, 'verde'); assert.equal(d['PORT-01'].nivel, 'vermelho'); assert.equal(d['RLM-01'].nivel, 'cinza');
  assert.equal(ap.nivelDominio(3, 5), 'amarelo');
});

test('semana: compara com a anterior e aponta o que estudar', () => {
  const t = [...['TI-0', 'TI-1', 'TI-2'].map((q) => tent(q, false, '2026-12-10')), ...['TI-0', 'TI-1', 'TI-2'].map((q) => tent(q, true, '2026-12-19')), ...['PORT-0', 'PORT-1', 'PORT-2'].map((q) => tent(q, false, '2026-12-19'))];
  const r = ap.resumoSemana(t, [{ data: '2026-12-19', minutos: 30 }], '2026-12-20');
  assert.equal(r.atual.questoes, 6); assert.equal(r.anterior.questoes, 3); assert.equal(r.atual.pct, 50);
  assert.equal(r.melhorou.id, 'TI'); assert.equal(r.estudarAgora, 'PORT'); assert.equal(r.atual.minutos, 30); assert.equal(r.atual.dias, 1);
});

test('retorno: depois de 3 dias, 5 questões começando pelas já acertadas', () => {
  assert.equal(ap.precisaRetorno('2026-12-17', '2026-12-20'), true);
  assert.equal(ap.precisaRetorno('2026-12-18', '2026-12-20'), false);
  assert.equal(ap.precisaRetorno(null, '2026-12-20'), false);
  const ids = ap.filaRetorno(qs, [tent('TI-0', true), tent('PORT-3', true)]);
  assert.equal(ids.length, 5); assert.deepEqual(new Set(ids.slice(0, 2)), new Set(['TI-0', 'PORT-3']));
});

test('explique: termos-chave sem acento e conferência do texto', () => {
  const termos = ap.termosChave(['**Tributo** é prestação pecuniária compulsória', 'Tributo não é sanção de ato ilícito; prestação compulsória.']);
  assert.ok(termos.includes('tributo') && termos.includes('compulsoria'));
  const c = ap.conferirExplicacao('Tributo é uma prestação compulsória que se paga ao Estado.', termos);
  assert.ok(c.usados.includes('tributo') && c.usados.includes('compulsoria')); assert.ok(c.faltam.length > 0);
  const s = {}; ap.salvarExplicacao(s, 'a1', { texto: 'x', autoavaliacao: 'bem', data: '2026-12-20' });
  assert.equal(s.explicacoes.a1.autoavaliacao, 'bem');
});
