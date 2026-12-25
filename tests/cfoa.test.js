// Os assuntos que só o CFOA cobra aparecem na trilha CFOA e não vazam para o Soldado nem para as outras trilhas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOPICOS_CFOA, TRILHAS, disciplinasDaTrilha } from '../src/data/trilhas.js';
import { AULAS_SOLDADO, QUESTOES_AULAS, aulasDoTopico } from '../src/data/aulas.js';
import { QUESTOES_TREINO } from '../src/data/treino/index.js';
import { topico, disciplina } from '../src/data/edital.js';
import { montarCompleto } from '../src/logic/relatorio.js';

const NOVOS = Object.values(TOPICOS_CFOA).flat().map(([id]) => id);
const dos = (t) => new Set(disciplinasDaTrilha(t).flatMap((d) => d.topicos.map((x) => x.id)));

test('CFOA: assuntos novos com aula, treino e só na trilha CFOA', () => {
  const cfoa = dos('cfoa');
  for (const id of NOVOS) {
    assert.ok(cfoa.has(id), `${id} fora da trilha CFOA`);
    assert.equal(aulasDoTopico(id).length, 1, id);
    assert.ok(topico(id), id);
    const n = [...QUESTOES_AULAS, ...QUESTOES_TREINO].filter((q) => q.topico === id).length;
    assert.ok(n >= 9, `${id}: só ${n} questões`);
    for (const t of ['soldado', ...TRILHAS.map((x) => x.id).filter((x) => x !== 'cfoa')]) assert.ok(!dos(t).has(id), `${id} vazou para ${t}`);
    assert.ok(!AULAS_SOLDADO.some((a) => a.topico === id), id);
  }
  assert.equal(disciplina('DPM').topicos.length, 3);
});

test('CFOA: simulado completo tem 80 questões, todas do edital', () => {
  const ds = disciplinasDaTrilha('cfoa'); const tids = dos('cfoa');
  const banco = [...QUESTOES_AULAS, ...QUESTOES_TREINO]; const por = new Map(banco.map((q) => [q.id, q]));
  const ids = montarCompleto(banco, ds);
  assert.equal(ids.length, 80); assert.equal(new Set(ids).size, 80);
  for (const id of ids) assert.ok(tids.has(por.get(id).topico), id);
});
