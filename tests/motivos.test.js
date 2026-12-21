import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as mt from '../src/logic/motivos.js';
import * as st from '../src/logic/state.js';

const Q = (id, disciplina = 'TRIB') => ({ id, disciplina, topico: 'TRIB-01', skill: 's', versao: 1, alternativas: [{ texto: 'a', correta: true }, { texto: 'b' }] });
const errar = (s, q, data = '2026-12-10') => st.registrarTentativa(s, q, { escolha: 1, data, quando: 'x', contexto: 'banco' });

test('motivo vai para a tentativa, o erro e o flashcard; null limpa', () => {
  const s = st.estadoInicial();
  const t = errar(s, Q('q1'));
  mt.registrarMotivo(s, t.id, 'pegadinha');
  assert.equal(t.motivo, 'pegadinha');
  assert.equal(s.erros[0].motivo, 'pegadinha');
  assert.equal(s.flashcards.q1.motivo, 'pegadinha');
  mt.registrarMotivo(s, t.id, null);
  assert.equal(s.flashcards.q1.motivo, null);
  assert.throws(() => mt.registrarMotivo(s, t.id, 'preguica'));
});

test('acerto não recebe motivo; motivo direto no card', () => {
  const s = st.estadoInicial();
  const t = st.registrarTentativa(s, Q('q2'), { escolha: 0, data: '2026-12-10', quando: 'x', contexto: 'banco' });
  assert.equal(mt.registrarMotivo(s, t.id, 'atencao'), null);
  errar(s, Q('q3'));
  assert.equal(mt.registrarMotivoCard(s, 'q3', 'nao_sabia').motivo, 'nao_sabia');
  assert.equal(mt.registrarMotivoCard(s, 'nada', 'nao_sabia'), null);
});

test('dica: pegadinha usa a armadilha da questão; não sabia não tem dica', () => {
  assert.deepEqual(mt.dicaDoMotivo('pegadinha', { armadilha: 'prazo de 30, não 60' }), { texto: 'prazo de 30, não 60', especifica: true });
  assert.equal(mt.dicaDoMotivo('pegadinha', {}).especifica, false);
  assert.ok(mt.dicaDoMotivo('atencao').texto.length > 20);
  assert.equal(mt.dicaDoMotivo('nao_sabia', {}), null);
});

test('padrão dos erros por matéria com porcentagem e amostra mínima', () => {
  const s = st.estadoInicial();
  const motivos = ['pegadinha', 'pegadinha', 'pegadinha', 'atencao', 'nao_sabia'];
  motivos.forEach((m, i) => mt.registrarMotivo(s, errar(s, Q(`t${i}`)).id, m));
  errar(s, Q('sem-motivo'));
  mt.registrarMotivo(s, errar(s, Q('p1', 'PORT')).id, 'atencao');
  const [trib, port] = mt.padraoErros(s.tentativas);
  assert.equal(trib.disciplina, 'TRIB'); assert.equal(trib.erros, 6); assert.equal(trib.classificados, 5);
  assert.equal(trib.pct.pegadinha, 60); assert.equal(trib.predominante, 'pegadinha');
  assert.equal(mt.fraseDoPadrao(trib), 'Em TRIB, 60% dos erros são pegadinhas.');
  assert.equal(port.predominante, null); // só 1 com motivo
  assert.match(mt.fraseDoPadrao(port), /poucos erros/);
});

test('empate não aponta padrão; backup e perfil antigo continuam válidos', () => {
  const ts = [{ disciplina: 'X', motivo: 'atencao' }, { disciplina: 'X', motivo: 'atencao' }, { disciplina: 'X', motivo: 'pegadinha' }, { disciplina: 'X', motivo: 'pegadinha' }];
  assert.equal(mt.padraoErros(ts)[0].predominante, null);
  const s = st.estadoInicial();
  mt.registrarMotivo(s, errar(s, Q('q9')).id, 'nao_sabia');
  const volta = st.migrar(JSON.parse(JSON.stringify(s)));
  assert.equal(volta.tentativas[0].motivo, 'nao_sabia'); assert.equal(volta.flashcards.q9.motivo, 'nao_sabia');
  assert.deepEqual(mt.padraoErros(st.migrar({ versao: 1 }).tentativas), []);
});
