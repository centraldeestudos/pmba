import test from 'node:test';
import assert from 'node:assert/strict';
import { buscar, normalizar, termos } from '../src/logic/busca.js';

const fontes = {
  disciplinas: [{ id: 'TRIB', nome: 'Direito Tributário', topicos: [{ id: 'TRIB-01', titulo: 'Tributo e espécies', escopo: 'Conceito de tributo; impostos, taxas e contribuições.' }, { id: 'TRIB-05', titulo: 'ICMS', escopo: 'Lei 7.014/1996 da Bahia.' }] }],
  aulas: [{ id: 'trib-01-a', topico: 'TRIB-01', titulo: 'O que é tributo', definicao: { titulo: 'Art. 3º do CTN', itens: ['prestação pecuniária compulsória'] } }],
  vespera: (id) => (id === 'TRIB-05' ? { cai: ['A **Lei 7.014/1996** institui o ICMS na Bahia.'] } : null),
  questoes: [{ id: 'q1', topico: 'TRIB-01', disciplina: 'TRIB', enunciado: 'Segundo o art. 3º do CTN, tributo é...', alternativas: [{ texto: 'sanção' }] }],
};

test('busca: normaliza acentos, ordinais e números com ponto', () => {
  assert.equal(normalizar('Art. 3º do CTN'), 'art 3 do ctn');
  assert.equal(normalizar('Lei 7.014/1996'), 'lei 7014 1996');
  assert.deepEqual(termos('a lei'), ['lei']);
});

test('busca: acha por assunto, por lei e por artigo', () => {
  const r1 = buscar('espécies de tributo', fontes);
  assert.equal(r1.assuntos[0].id, 'TRIB-01');
  const r2 = buscar('lei 7.014', fontes);
  assert.equal(r2.assuntos[0].id, 'TRIB-05'); assert.equal(r2.resumos[0].id, 'TRIB-05');
  const r3 = buscar('art. 3º ctn', fontes);
  assert.equal(r3.aulas[0].id, 'trib-01-a'); assert.equal(r3.totalQuestoes, 1);
  assert.equal(buscar('xyzw', fontes).total, 0);
  assert.equal(buscar('   ', fontes), null);
});

test('busca: singular acha plural e número só casa inteiro', () => {
  const f = { disciplinas: [{ id: 'ADM', nome: 'Administração', topicos: [{ id: 'ADM-05', titulo: 'Licitações', escopo: 'Lei 14.133' }, { id: 'ADM-06', titulo: 'Contratos', escopo: 'art. 33 da lei' }] }] };
  assert.equal(buscar('licitação', f).assuntos[0].id, 'ADM-05');
  assert.equal(buscar('art 3', f).total, 0);
});
