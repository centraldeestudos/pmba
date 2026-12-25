import test from 'node:test';
import assert from 'node:assert/strict';
import * as rc from '../src/logic/recompensas.js';
import * as pl from '../src/logic/plano.js';
import * as st from '../src/logic/state.js';
const t = (questao, data, correta = true, extra = {}) => ({ questao, data, correta, nova: true, disciplina: 'TI', confianca: 'certeza', ...extra });
const com = (...dias) => { const s = st.estadoInicial(); dias.forEach((d, i) => s.tentativas.push(t(`q${i}`, d))); return s; };

test('folga: uma falta isolada por semana não quebra; a segunda na mesma semana recomeça', () => {
  // 07/12/2026 é segunda; 09 e 11 são faltas na mesma semana
  const s = com('2026-12-07', '2026-12-08', '2026-12-10', '2026-12-12');
  assert.deepEqual([...pl.diasDeFolga(s)], ['2026-12-09']);
  assert.equal(pl.ofensiva(com('2026-12-07', '2026-12-08', '2026-12-10'), '2026-12-10').dias, 3, 'a folga não soma dia');
  assert.equal(pl.ofensiva(s, '2026-12-12').dias, 1);
  assert.equal(pl.maiorOfensiva(s), 3);
  assert.deepEqual(pl.folgaDaSemana(s, '2026-12-12'), { disponivel: false, usadaEm: '2026-12-09' });
  assert.equal(pl.folgaDaSemana(s, '2026-12-13').disponivel, true, 'semana nova, folga nova');
});

test('patentes: sobem com XP e nunca passam da última', () => {
  assert.equal(rc.patente(0).nome, 'Calouro');
  assert.deepEqual([rc.patente(99).nivel, rc.patente(100).nivel], [1, 2]);
  assert.deepEqual([rc.patente(1e6).nome, rc.patente(1e6).pct, rc.patente(1e6).proxima], ['Lenda', 100, null]);
  assert.ok(rc.PATENTES.every((p, i, a) => !i || p.xp > a[i - 1].xp));
});

const banco = ['A', 'B', 'C', 'D', 'E', 'F'].flatMap((d) => [1, 2, 3].map((n) => ({ id: `${d}${n}`, disciplina: d })));
test('desafio do dia: 5 matérias, só inéditas quando há, retoma no meio e vale em dobro', () => {
  const s = st.estadoInicial(); const d = '2026-12-25';
  s.tentativas.push(...banco.filter((q) => !q.id.endsWith('3')).map((q) => t(q.id, '2026-12-01')));
  s.desafio = rc.desafioDoDia(s, d, banco);
  assert.equal(new Set(s.desafio.ids.map((i) => i[0])).size, 5);
  assert.ok(s.desafio.ids.every((i) => i.endsWith('3')), 'prefere as inéditas');
  const xp = pl.xpTotal(s);
  s.tentativas.push(t(s.desafio.ids[0], d, true, { contexto: 'desafio' }), t(s.desafio.ids[1], d, false, { contexto: 'desafio' }));
  assert.equal(pl.xpTotal(s) - xp, pl.XP.acertoNova * 2, 'acerto em dobro, erro sem XP');
  assert.deepEqual(rc.respostasDoDesafio(s, d), [true, false]);
  assert.deepEqual(rc.desafioDoDia(s, d, banco).ids, s.desafio.ids, 'não troca no meio');
  s.xpDobro = [d]; assert.equal(pl.xpTotal(s) - xp, pl.XP.acertoNova * 2, 'não acumula com o baú');
  assert.equal(rc.concluirDesafio(s, d), null);
  assert.equal(rc.desafioFeito(s, d), false);
  for (const id of s.desafio.ids.slice(2)) s.tentativas.push(t(id, d, false, { contexto: 'desafio' }));
  assert.equal(rc.concluirDesafio(s, d), 1); assert.ok(rc.desafioFeito(s, d));
});

test('missão da semana: rodízio de três, baú uma vez só e ainda disponível na semana seguinte', () => {
  const s = st.estadoInicial();
  assert.equal(new Set([0, 7, 14].map((n) => rc.missaoDaSemana(s, `2026-12-${String(6 + n).padStart(2, '0')}`).tipo)).size, 3);
  const inicio = ['2026-12-06', '2026-12-13', '2026-12-20'].find((x) => rc.missaoDaSemana(s, x).tipo === 'desafios');
  const dia = (n) => new Date(Date.parse(`${inicio}T12:00Z`) + n * 864e5).toISOString().slice(0, 10);
  s.desafios = { [dia(0)]: 1, [dia(2)]: 5 }; assert.equal(rc.bauDaSemana(s, dia(3)), null);
  s.desafios[dia(6)] = 2;
  assert.equal(rc.bauDaSemana(s, dia(9)).inicio, inicio, 'ficou guardado');
  assert.equal(rc.abrirBauDaSemana(s, dia(9)), rc.XP_BAU_SEMANA);
  assert.equal(rc.abrirBauDaSemana(s, dia(9)), 0);
});

test('conquistas: 30, sem repetição, e voltar depois de uma pausa também é conquista', () => {
  const c = st.conquistas(com('2026-12-01', '2026-12-10'), '2026-12-10');
  assert.equal(new Set(c.map((x) => x.id)).size, 30); assert.equal(new Set(c.map((x) => x.nome)).size, 30);
  assert.ok(c.find((x) => x.id === 'retomada').ok);
});

test('retomada traz um erro vencido da trilha e reconhece somente um acerto real', () => {
  const s = st.estadoInicial(); const d = '2026-12-25';
  for (const id of ['fora', 'B1', 'C1', 'D1', 'E1']) s.tentativas.push(t(id, '2026-12-20', false));
  s.flashcards.B1 = { dominado: true };
  s.flashcards.C1 = { vence: '2026-12-26' };
  s.tentativas.push(t('D1', '2026-12-22'), t('F1', d, false));
  s.desafio = rc.desafioDoDia(s, d, banco);
  assert.equal(s.desafio.retomada, 'E1');
  assert.equal(new Set(s.desafio.ids.map((id) => id[0])).size, 5);
  assert.equal(rc.recuperouNoDesafio(s, d), false);
  s.tentativas.push(t('E1', d, true, { contexto: 'desafio' }));
  assert.ok(rc.recuperouNoDesafio(s, d));
  assert.equal(rc.recuperouNoDesafio(s, '2026-12-26'), false);
  assert.equal(rc.desafioDoDia(s, '2026-12-26', banco).retomada, 'C1');
});

test('banco pequeno não repete questões e acerto zero também conclui', () => {
  const s = st.estadoInicial(); const d = '2026-12-25';
  s.tentativas.push(t('A1', '2026-12-20', false));
  s.desafio = rc.desafioDoDia(s, d, banco.slice(0, 3));
  assert.equal(new Set(s.desafio.ids).size, 3);
  for (const id of s.desafio.ids) s.tentativas.push(t(id, d, false, { contexto: 'desafio' }));
  assert.equal(rc.concluirDesafio(s, d), 0);
  assert.equal(rc.recuperouNoDesafio(s, d), false);
  assert.equal(rc.desafioFeito(s, d), true);
});
