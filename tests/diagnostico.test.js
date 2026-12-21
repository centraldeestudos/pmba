import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as dg from '../src/logic/diagnostico.js';
import * as st from '../src/logic/state.js';
import * as pl from '../src/logic/plano.js';
import { DISCIPLINAS } from './matriz-ficticia.js';
import { QUESTOES as QUESTOES_TREINO } from './matriz-ficticia.js';

test('10 questões distribuídas pelas matérias de maior peso, sem LTBA', () => {
  const cotas = dg.distribuirQuestoes(DISCIPLINAS);
  assert.equal(Object.values(cotas).reduce((a, b) => a + b, 0), 10);
  assert.equal(cotas.TI, 3); assert.ok(cotas.GEST >= 1 && cotas.RLM >= 1);
  assert.equal(cotas.LTBA, undefined);
});

test('escolha mistura assuntos, é estável pela semente e prefere questões novas', () => {
  const ids = dg.escolherQuestoesDiagnostico(QUESTOES_TREINO, DISCIPLINAS, { semente: 42 });
  assert.equal(ids.length, 10); assert.equal(new Set(ids).size, 10);
  assert.deepEqual(dg.escolherQuestoesDiagnostico(QUESTOES_TREINO, DISCIPLINAS, { semente: 42 }), ids);
  const qs = ids.map((id) => QUESTOES_TREINO.find((q) => q.id === id));
  const ti = qs.filter((q) => q.disciplina === 'TI');
  assert.equal(new Set(ti.map((q) => q.topico)).size, ti.length, 'assuntos diferentes dentro da matéria');
  const outra = dg.escolherQuestoesDiagnostico(QUESTOES_TREINO, DISCIPLINAS, { semente: 42, feitas: new Set(ids) });
  assert.equal(outra.filter((id) => ids.includes(id)).length, 0);
});

test('grade: soma 100%, ordem e motivo pela experiência e pelo desempenho', () => {
  const base = dg.montarGrade(DISCIPLINAS);
  assert.ok(Math.abs(base.reduce((a, g) => a + g.fatia, 0) - 1) < 1e-9);
  assert.equal(base[0].id, 'TI'); assert.equal(base[0].ordem, 1);
  const g = dg.montarGrade(DISCIPLINAS, { estudou: { TI: 'bem', PORT: 'nunca' } }, { PORT: { feitas: 1, certas: 0 }, GEST: { feitas: 1, certas: 1 } });
  const f = (id) => g.find((x) => x.id === id).fatia;
  const fb = (id) => base.find((x) => x.id === id).fatia;
  assert.ok(f('PORT') > fb('PORT')); assert.ok(f('TI') < fb('TI'));
  assert.match(g.find((x) => x.id === 'PORT').motivo, /nunca estudou; errou a questão/);
  assert.match(g.find((x) => x.id === 'GEST').motivo, /acertou a questão/);
});

test('questionário: validação, meta sugerida e horas por semana', () => {
  assert.deepEqual(dg.validarQuestionario({ horasDia: 2, dias: [1, 3] }), []);
  assert.equal(dg.validarQuestionario({ horasDia: 7, dias: [] }).length, 2);
  assert.equal(dg.metaSugerida(0.5), 5); assert.equal(dg.metaSugerida(2), 20); assert.equal(dg.metaSugerida(4), 30);
  const g = dg.montarGrade(DISCIPLINAS);
  const h = dg.horasPorSemana(g, { horasDia: 2, dias: [1, 2, 3, 4, 5] });
  assert.ok(Math.abs(h.reduce((a, x) => a + x.horas, 0) - 10) <= 2.5);
  assert.equal(dg.semanasAteProva('2026-12-17', '2027-01-14'), 4);
  assert.equal(dg.semanasAteProva('2026-12-17', '2026-01-01'), null);
});

test('ciclo usa a grade só quando aplicada; perfil antigo segue o padrão', () => {
  const s = st.estadoInicial();
  const padrao = pl.proximaDoCiclo(s, DISCIPLINAS, '2026-12-17');
  assert.equal(padrao.grade, false); assert.equal(padrao.proxima.id, 'TI');
  const qs = [{ id: 'x', disciplina: 'PORT', alternativas: [{ correta: true }, {}] }];
  s.diagnostico = dg.criarDiagnostico({ respostas: { horasDia: 1, dias: [1], estudou: { TI: 'bem', GEST: 'bem', RLM: 'bem', PORT: 'nunca' } }, questoes: qs, escolhas: { x: 1 }, disciplinas: DISCIPLINAS, data: '2026-12-17' });
  assert.equal(pl.proximaDoCiclo(s, DISCIPLINAS, '2026-12-17').grade, false);
  s.diagnostico.aplicado = true;
  const c = pl.proximaDoCiclo(s, DISCIPLINAS, '2026-12-17');
  assert.equal(c.grade, true);
  assert.equal(c.linhas.find((l) => l.id === 'PORT').alvo, s.diagnostico.grade.find((g) => g.id === 'PORT').fatia);
  assert.equal(c.linhas.find((l) => l.id === 'LTBA').alvo, 0);
  assert.equal(dg.alvosDaGrade(s.diagnostico).PORT, c.linhas.find((l) => l.id === 'PORT').alvo);
  // backup e perfil antigo
  assert.deepEqual(st.migrar(JSON.parse(JSON.stringify(s))).diagnostico, s.diagnostico);
  assert.equal(st.migrar({ versao: 1 }).diagnostico, null);
});
