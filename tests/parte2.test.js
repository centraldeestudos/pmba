import { CURSO } from '../src/curso.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as p2 from '../src/logic/parte2.js';

test('avaliar: estrelas e nome são obrigatórios; e-mail e comentário opcionais', () => {
  assert.equal(p2.validarAvaliacao({}).ok, false);
  const semNome = p2.validarAvaliacao({ nota: 4, nome: '   ' });
  assert.ok(semNome.erros.nome && !semNome.erros.nota);
  assert.ok(p2.validarAvaliacao({ nota: 0, nome: 'Bia' }).erros.nota);
  assert.ok(p2.validarAvaliacao({ nota: 6, nome: 'Bia' }).erros.nota);
  assert.ok(p2.validarAvaliacao({ nota: 3, nome: 'Bia', email: 'bia@' }).erros.email);
  const ok = p2.validarAvaliacao({ nota: '5', nome: '  Bia ', email: '', comentario: ' ótimo ' });
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.dados, { nota: 5, nome: 'Bia', email: '', comentario: 'ótimo' });
});

test('avaliar: corpo do POST usa os campos do formulário e omite os vazios', () => {
  const b = p2.corpoAvaliacao({ nota: 5, nome: 'Bia', email: '', comentario: '' }, 'SEFAZ hoje · v71');
  assert.equal(b.get(p2.CAMPOS_AVALIAR.nota), '5');
  assert.equal(b.get(p2.CAMPOS_AVALIAR.nome), 'Bia');
  assert.equal(b.has(p2.CAMPOS_AVALIAR.email), false);
  assert.equal(b.has(p2.CAMPOS_AVALIAR.comentario), false);
  assert.equal(b.get(p2.CAMPOS_AVALIAR.origem), 'SEFAZ hoje · v71');
  assert.match(p2.FORM_AVALIAR, /^https:\/\/docs\.google\.com\/forms\/d\/e\/[\w-]+\/formResponse$/);
});

test('avaliar: envia por POST no-cors para o formResponse', async () => {
  let chamada;
  await p2.enviarAvaliacao({ nota: 4, nome: 'Léo', email: 'leo@x.com', comentario: 'oi' }, 'o', async (url, op) => { chamada = { url, op }; });
  assert.equal(chamada.url, p2.FORM_AVALIAR);
  assert.equal(chamada.op.method, 'POST');
  assert.equal(chamada.op.mode, 'no-cors');
  assert.equal(chamada.op.body.get(p2.CAMPOS_AVALIAR.email), 'leo@x.com');
});

test('contagem: só a primeira parte da rota, nunca ids nem o #migrar=', () => {
  assert.equal(p2.caminhoContagem(''), `/${CURSO.id}/`);
  assert.equal(p2.caminhoContagem('#/hoje'), `/${CURSO.id}/#/hoje`);
  assert.equal(p2.caminhoContagem('#/aula/rlm-01-conjuntos'), `/${CURSO.id}/#/aula`);
  assert.equal(p2.caminhoContagem('#migrar=eyJhIjoxfQ'), `/${CURSO.id}/`);
  assert.equal(p2.caminhoContagem('#/<script>'), `/${CURSO.id}/`);
});

test('lembretes: próximo horário e mensagens sem culpa', () => {
  const agora = new Date(2026, 11, 8, 18, 30);
  assert.equal(p2.msAteProximo('19:00', agora), 30 * 60e3);
  assert.equal(p2.msAteProximo('18:00', agora), 23.5 * 3600e3);
  assert.equal(p2.msAteProximo('xx', agora), 30 * 60e3); // inválido cai no padrão 19:00
  assert.equal(p2.horaValida('07:05'), true);
  assert.equal(p2.horaValida('24:00'), false);
  assert.match(p2.mensagemLembrete({ revisoes: 3 }).corpo, /3 revisões vencem hoje/);
  assert.match(p2.mensagemLembrete({ revisoes: 1 }).corpo, /1 revisão vence hoje/);
  assert.equal(p2.mensagemLembrete({ revisoes: 0, estudouHoje: true }), null);
  assert.equal(p2.mensagemLembrete({}).titulo, 'Hora de estudar');
  assert.equal(p2.LEMBRETE_PADRAO.ligado, false);
});

test('GoatCounter nas páginas, sem contagem automática (rotas por hash)', () => {
  const pagina = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(pagina, /data-goatcounter="https:\/\/centraldeestudos\.goatcounter\.com\/count"/);
  assert.match(pagina, /"no_onload": true/);
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(sw, /["'](?:\.\/)?src\/logic\/parte2\.js["']/);
});
