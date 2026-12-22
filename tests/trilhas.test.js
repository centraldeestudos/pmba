import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TRILHAS, trilhaPorId, disciplinasDaTrilha, CARGOS_SAUDE } from '../src/data/trilhas.js';
import { AULAS_SOLDADO, QUESTOES_AULAS, aulasDoTopico } from '../src/data/aulas.js';
import { estadoInicial } from '../src/logic/state.js';
import { statusDesafioOficial, sortearQuestoesDesafio, registrarResultadoDesafio, QUESTOES_DESAFIO } from '../src/logic/oficial.js';
import { pontuar } from '../src/logic/scoring.js';
import { recomendar } from '../src/logic/recommend.js';
import { montarCompleto } from '../src/logic/relatorio.js';
import { QUESTOES_TREINO } from '../src/data/treino/index.js';

test('trilhas de Oficial: 4 trilhas configuradas com tópicos cobertos por aulas', () => {
  assert.deepEqual(TRILHAS.map((t) => t.id), ['cfo-pm', 'cfo-bm', 'cfoa', 'cfo-saude']);
  assert.match(trilhaPorId('cfoa').avisoEntrada, /praça da PMBA/i);
  assert.match(trilhaPorId('cfo-saude').avisoCobertura, /parte comum/i);
  for (const t of TRILHAS) {
    assert.ok(t.disciplinas.length >= 4, t.id);
    for (const d of t.disciplinas) {
      assert.ok(d.topicos.length >= 1, `${t.id}:${d.id}`);
      for (const top of d.topicos) {
        assert.ok(aulasDoTopico(top.id).length >= 1, `${t.id}:${top.id} sem aula`);
      }
    }
  }
  assert.equal(disciplinasDaTrilha('soldado').length, 12);
});

test('Desafio Oficial: exige 50% concluído de verdade, 20 questões, 70% para bônus e 3 dias de espera', () => {
  const s = estadoInicial();
  // Apenas visualizar não conta para os 50%
  for (const a of AULAS_SOLDADO) s.licoes[a.id] = { status: 'visitada', visitas: 1 };
  assert.equal(statusDesafioOficial(s, AULAS_SOLDADO, '2026-12-08').liberado, false);

  // Concluir metade das aulas de Soldado libera o Desafio
  const metade = Math.ceil(AULAS_SOLDADO.length / 2);
  for (let i = 0; i < metade; i += 1) s.licoes[AULAS_SOLDADO[i].id].concluidaEm = '2026-12-08T10:00';
  const st1 = statusDesafioOficial(s, AULAS_SOLDADO, '2026-12-08');
  assert.equal(st1.liberado, true);
  assert.equal(st1.podeFazer, true);

  const qs = sortearQuestoesDesafio(QUESTOES_AULAS, s);
  assert.equal(qs.length, QUESTOES_DESAFIO);

  // Reprovou com 65% (13/20): sem bônus e espera de 3 dias
  const r1 = registrarResultadoDesafio(s, 13, 20, '2026-12-08');
  assert.equal(r1.passou, false);
  assert.equal(s.bonusOficial, null);
  assert.equal(statusDesafioOficial(s, AULAS_SOLDADO, '2026-12-10').podeFazer, false);
  assert.equal(statusDesafioOficial(s, AULAS_SOLDADO, '2026-12-11').podeFazer, true);

  // Passou com 75% (15/20): registra lembrança local bonusOficial
  const r2 = registrarResultadoDesafio(s, 15, 20, '2026-12-11');
  assert.equal(r2.passou, true);
  assert.deepEqual(s.bonusOficial, { data: '2026-12-11', nota: 75 });
  assert.equal(statusDesafioOficial(s, AULAS_SOLDADO, '2026-12-11').jaConquistou, true);
});

test('pontuar e recomendar funcionam nas trilhas de Oficial e com LICOES vazio', () => {
  const s = estadoInicial();
  const discsCfoPm = disciplinasDaTrilha('cfo-pm');
  const p = pontuar(discsCfoPm, [
    { disciplina: 'ING', topico: 'ING-01', correta: true },
    { disciplina: 'HIST', topico: 'HIST-01', correta: true },
    { disciplina: 'DCON', topico: 'DCON-01', correta: false },
  ]);
  assert.equal(p.porDisciplina.ING.acertos, 1);
  assert.equal(p.porDisciplina.CHUM.acertos, 1);
  assert.equal(p.porDisciplina.DIR.total, 1);

  const rec = recomendar({ estado: s, licoes: [], aulas: AULAS_SOLDADO, discursivas: [], hoje: '2026-12-18', fase: { minutos: 60 } });
  assert.equal(rec.principal.tipo, 'licao');
  assert.equal(rec.principal.href, `#/aula/${AULAS_SOLDADO[0].id}`);
});

test('CFO-Saúde: os 13 cargos têm aulas, 80 questões no simulado e 110 pontos', () => {
  assert.equal(CARGOS_SAUDE.length, 13);
  const qs = [...QUESTOES_AULAS, ...QUESTOES_TREINO];
  for (const c of CARGOS_SAUDE) {
    const ds = disciplinasDaTrilha('cfo-saude', c.codigo);
    assert.equal(ds.reduce((t, d) => t + d.questoes, 0), 80, c.codigo);
    assert.equal(ds.reduce((t, d) => t + d.questoes * d.peso, 0), 110, c.codigo);
    const tids = ds.flatMap((d) => d.topicos.map((t) => t.id));
    assert.equal(tids.includes('LSAU-02'), c.corporacao === 'Bombeiros', c.codigo);
    for (const id of tids) assert.ok(aulasDoTopico(id).length, `${c.codigo}: ${id} sem aula`);
    const ids = montarCompleto(qs, ds);
    assert.equal(new Set(ids).size, 80, `${c.codigo}: simulado com ${ids.length}`);
  }
});

test('CFO-Saúde: três simulados completos por cargo sem repetir questão', async () => {
  const { montarCompleto } = await import('../src/logic/relatorio.js');
  const { CARGOS_SAUDE, disciplinasDaTrilha } = await import('../src/data/trilhas.js');
  const { QUESTOES_AULAS } = await import('../src/data/aulas.js');
  const { QUESTOES_TREINO } = await import('../src/data/treino/index.js');
  const qs = [...QUESTOES_AULAS, ...QUESTOES_TREINO];
  for (const c of CARGOS_SAUDE) {
    const feitas = new Set();
    for (let i = 0; i < 3; i++) for (const id of montarCompleto(qs, disciplinasDaTrilha('cfo-saude', c.codigo), { feitas: new Set(feitas) })) feitas.add(id);
    assert.equal(feitas.size, 240, c.codigo);
  }
});
