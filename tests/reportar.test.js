import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as p2 from '../src/logic/parte2.js';
import { CONFERENCIAS, conferenciaDe } from '../src/data/conferencias.js';

test('reportar erro: exige o tipo; "outro" exige explicação', () => {
  assert.ok(p2.validarReporte({}).erros.tipo);
  assert.ok(p2.validarReporte({ tipo: 'constructor' }).erros.tipo);
  assert.ok(p2.validarReporte({ tipo: 'outro', texto: ' ' }).erros.texto);
  assert.equal(p2.validarReporte({ tipo: 'lei' }).ok, true);
});
test('reportar erro: leva código e versão da questão, sem dado do aluno, e cabe no formulário', () => {
  const d = p2.dadosDoReporte({ id: 'tr-1', versao: 2, topico: 'PORT-01', enunciado: 'x'.repeat(999) }, { tipo: 'gabarito', texto: 'y'.repeat(1200) }, 'CURSO');
  assert.match(d.comentario, /^\[ERRO\] CURSO · tr-1 · versão 2 · PORT-01/);
  assert.equal(d.nome, 'ERRO NA QUESTÃO'); assert.equal(d.email, ''); assert.ok(d.comentario.length <= 2000);
  assert.equal(p2.validarAvaliacao(d).ok, true); // o formulário aceita
});
test('reportar erro: questão corrigida (versão nova) pode ser reportada de novo', () => {
  const s = { reportes: { a: { versao: 1 } } };
  assert.equal(p2.jaReportou(s, { id: 'a' }), true);
  assert.equal(p2.jaReportou(s, { id: 'a', versao: 2 }), false);
  assert.equal(p2.jaReportou({}, { id: 'a' }), false);
});
test('falha de tela: conta só o nome da tela', () => {
  assert.equal(p2.caminhoFalha('/sefaz/#/hoje'), '/sefaz/falha/hoje');
  assert.equal(p2.caminhoFalha('/sefaz/'), '/sefaz/falha/inicio');
});
test('conferência: toda data vem com fonte oficial; sem registro, a questão fica em revisão', () => {
  for (const c of CONFERENCIAS) { assert.match(c.data, /^\d{4}-\d\d-\d\d$/); assert.ok(c.fontes.length); for (const f of c.fontes) assert.match(f.url, /^https:\/\/([\w-]+\.)*(gov|jus|leg|mp|def)\.br\//); }
  assert.equal(conferenciaDe({ id: 'nao-existe', disciplina: 'XYZ' }), null);
});
