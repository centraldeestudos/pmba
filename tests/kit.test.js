// Conferências da central: configuração preenchida, dados coerentes com o edital e modo offline completo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { CURSO, CHAVE } from '../src/curso.js';
import { DISCIPLINAS, EDITAL, topico } from '../src/data/edital.js';
import { LICOES, QUESTOES, DISCURSIVAS } from '../src/data/licoes.js';
import { AULAS, QUESTOES_AULAS } from '../src/data/aulas.js';
import { QUESTOES_ESPELHO } from '../src/data/espelho/index.js';
import { PROVAS } from '../src/data/provas.js';

test('curso configurado (sem marcadores __ sobrando)', () => {
  assert.match(CURSO.id, /^[a-z0-9-]{2,30}$/);
  for (const v of Object.values(CURSO)) assert.doesNotMatch(String(v), /__[A-Z]+__/);
  assert.equal(CHAVE, `cde-${CURSO.id}`);
  assert.notEqual(CURSO.id, 'sefaz'); // a SEFAZ usa a chave antiga "cde:"; ids precisam ser únicos no site
});

test('o modo offline usa cache próprio do curso e só apaga os próprios caches', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(sw, new RegExp(`const CURSO = '${CURSO.id}'`));
  assert.match(sw, /k\.startsWith\(`cde-\$\{CURSO\}-v`\)/);
  const shell = JSON.parse(/const SHELL = (\[[\s\S]*?\]);/.exec(sw)[1]);
  for (const f of shell) if (f !== './') assert.ok(existsSync(new URL(`../${f.slice(2)}`, import.meta.url)), `SHELL aponta para arquivo inexistente: ${f}`);
});

test('todo conteúdo aponta para tópicos que existem no edital', () => {
  for (const x of [...LICOES, ...QUESTOES, ...DISCURSIVAS, ...AULAS, ...QUESTOES_AULAS, ...QUESTOES_ESPELHO]) assert.ok(topico(x.topico), `${x.id}: tópico ${x.topico} não está em edital.js`);
  for (const d of DISCIPLINAS) { assert.ok(d.questoes >= 0 && d.peso >= 0); assert.ok(d.topicos.length); }
});

test('nada marcado como validado sem revisor humano registrado', () => {
  for (const x of [...LICOES, ...QUESTOES, ...AULAS, ...QUESTOES_AULAS, ...QUESTOES_ESPELHO]) {
    const v = x.autoria?.validacaoHumana;
    if (x.estado === 'validado' || x.status === 'validado') assert.ok(v?.revisor && v?.data, `${x.id} está validado sem revisor`);
  }
});

test('questões: 1 correta, comentário em todas as alternativas', () => {
  for (const q of [...QUESTOES, ...QUESTOES_AULAS, ...QUESTOES_ESPELHO]) {
    assert.equal(q.alternativas.filter((a) => a.correta).length, 1, q.id);
    for (const a of q.alternativas) assert.ok(a.comentario?.length > 10, `${q.id}: alternativa sem comentário`);
  }
  assert.equal(new Set([...QUESTOES, ...QUESTOES_AULAS, ...QUESTOES_ESPELHO].map((q) => q.id)).size, QUESTOES.length + QUESTOES_AULAS.length + QUESTOES_ESPELHO.length, 'ids repetidos');
});

test('provas e espelho coerentes', () => {
  for (const q of QUESTOES_ESPELHO) assert.ok(PROVAS.some((p) => p.id === q.origem?.prova), `${q.id}: prova de origem não cadastrada`);
  assert.ok(['aguardando_conferencia', 'atual_conferida', 'historico', 'substituido'].includes(EDITAL.status));
});

test('todos os imports nomeados de src/app.js existem nos módulos importados', async () => {
  const src = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const re = /import\s+\{([^}]+)\}\s+from\s+'([^']+)'/g;
  let m;
  while ((m = re.exec(src))) {
    const mod = await import(new URL(m[2], new URL('../src/app.js', import.meta.url)).href);
    const nomes = m[1].split(',').map((s) => s.trim()).filter(Boolean).map((s) => s.split(/\s+as\s+/)[0].trim());
    for (const n of nomes) assert.ok(n in mod, `export ausente: ${n} em ${m[2]}`);
  }
});
