import test from 'node:test';
import assert from 'node:assert/strict';
import * as rel from '../src/logic/relatorio.js';
import { DISCIPLINAS } from './matriz-ficticia.js';

test('simulado completo: segue a matriz do edital e prefere questões novas', () => {
  const qs = DISCIPLINAS.flatMap((d) => Array.from({ length: d.questoes + 3 }, (_, i) => ({ id: `${d.id}-${i}`, disciplina: d.id })));
  const feitas = new Set(['TI-0', 'TI-1']);
  const ids = rel.montarCompleto(qs, DISCIPLINAS, { feitas, sorte: () => 0.5 });
  assert.equal(ids.length, DISCIPLINAS.reduce((a, d) => a + d.questoes, 0));
  for (const d of DISCIPLINAS) assert.equal(ids.filter((x) => x.startsWith(`${d.id}-`)).length, d.questoes);
  assert.ok(!ids.includes('TI-0') && !ids.includes('TI-1'));
});

test('relógio: restante desconta o tempo gasto e o trecho em andamento', () => {
  assert.equal(rel.restanteMs({ limiteMin: 0 }), Infinity);
  assert.equal(rel.restanteMs({ limiteMin: 10, gastoMs: 60000, retomadaEm: 1000 }, 61000), 10 * 60000 - 120000);
});

test('relatório: pontos perdidos por matéria, assunto, causa e tempo', () => {
  const it = (o) => ({ disciplina: 'TI', nome: 'Informática', topico: 'TI-01', topicoNome: 'A', peso: 3, correta: false, confianca: 'certeza', duracaoMs: 60000, ...o });
  const itens = [
    it({}), it({ confianca: 'chute' }), it({ correta: true }), it({ correta: true, confianca: 'duvida' }),
    it({ disciplina: 'PORT', nome: 'Português', topico: 'PORT-01', topicoNome: 'B', peso: 2, branco: true, confianca: 'branco', duracaoMs: 0 }),
    it({ disciplina: 'PORT', nome: 'Português', topico: 'PORT-01', topicoNome: 'B', peso: 2, confianca: 'duvida', duracaoMs: 400000 }),
  ];
  const r = rel.relatorioPerdas(itens);
  assert.equal(r.totalPerdido, 3 + 3 + 2 + 2);
  assert.equal(r.porMateria[0].id, 'TI'); assert.equal(r.porMateria[0].perdidos, 6);
  assert.deepEqual(r.causas, { branco: 1, certeza: 1, duvida: 1, chute: 1 });
  assert.equal(r.sorte, 3);
  assert.equal(r.demoradasErradas, 1);
  assert.equal(r.porAssunto.length, 2);
});

test('simulado completo: edital por bloco (Cebraspe) divide os itens entre as matérias do grupo', async () => {
  const { montarCompleto: mc } = await import('../src/logic/relatorio.js');
  const discs = [{ id: 'A', grupo: 'g1', questoes: null, itensBloco: 4 }, { id: 'B', grupo: 'g1', questoes: null, itensBloco: 4 }, { id: 'C', grupo: 'g2', questoes: 3 }];
  const qs = ['A', 'B', 'C'].flatMap((d) => Array.from({ length: 5 }, (_, i) => ({ id: d + i, disciplina: d })));
  const ids = mc(qs, discs, { sorte: () => 0.5 });
  assert.equal(ids.filter((x) => x[0] === 'A').length, 2); assert.equal(ids.filter((x) => x[0] === 'B').length, 2); assert.equal(ids.filter((x) => x[0] === 'C').length, 3);
});
