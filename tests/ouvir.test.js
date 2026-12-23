// Voz nas questões, explicações e resumos: o que é lido e quando a gravação vale.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blocosQuestao, blocosExplicacao, blocosVespera, audioDoTexto } from '../src/logic/ouvir.js';
import { frasesComPausas } from '../src/logic/voz.js';
import { hashTexto } from '../src/logic/narracao.js';
import { VOZ } from '../src/data/voz.js';
import { DISCIPLINAS } from '../src/data/edital.js';
import { DISCIPLINAS_OFICIAL_EXTRAS } from '../src/data/trilhas.js';

const abcde = { enunciado: 'O prazo do art. 5º é de ____ dias', alternativas: ['10', '20', '30', '40', '50'].map((texto, i) => ({ texto, correta: i === 2, comentario: i === 2 ? 'Isso. São 30 dias.' : 'Não é.' })) };
const ce = { enunciado: 'A sede fica em Brasília.', alternativas: [{ texto: 'Certo', correta: true, comentario: 'Isso. Fica no DF.' }, { texto: 'Errado', correta: false, comentario: 'Reveja.' }] };

test('ouvir: a questão é lida com as alternativas, sem entregar a resposta', () => {
  const b = blocosQuestao(abcde);
  assert.equal(b[0], 'O prazo do artigo 5º é de lacuna dias.');
  assert.equal(b[1], 'Alternativa A. 10.'); assert.equal(b.length, 6);
  assert.doesNotMatch(b.join(' '), /resposta|Isso/);
  assert.deepEqual(blocosQuestao(ce), ['Julgue o item. A sede fica em Brasília.', 'Certo ou errado?']);
});
test('ouvir: a explicação diz o gabarito e o motivo', () => {
  assert.deepEqual(blocosExplicacao(abcde), ['A resposta é a alternativa C. 30.', 'São 30 dias.']);
  assert.deepEqual(blocosExplicacao(ce), ['O item está certo.', 'Fica no DF.']);
});
test('ouvir: o resumo lê o conteúdo e pula as referências', () => {
  const b = blocosVespera('Crase', { cai: ['**Regra**'], base: ['Lei'] }, [['cai', 'O que mais cai'], ['base', 'Base legal']]);
  assert.deepEqual(b, ['Vamos à revisão de hoje. O assunto é: Crase.', 'O que mais cai.', 'Regra.']);
});
test('ouvir: gravação só vale enquanto o texto for o mesmo', () => {
  const b = ['Um texto.']; const mapa = { x: { h: hashTexto('Um texto.'), d: 2 } };
  assert.equal(audioDoTexto('x', b, mapa).src, 'audio/x.mp3');
  assert.equal(audioDoTexto('x', ['Outro.'], mapa), null); assert.equal(audioDoTexto('y', b, mapa), null);
});
test('voz: não quebra números com ponto no meio (1.000, 8.112)', () => {
  assert.deepEqual(frasesComPausas(['Custa 1.000 reais. A Lei 8.112 vale.']).map((f) => f.texto), ['Custa 1.000 reais.', 'A Lei 8.112 vale.']);
});
test('plano de voz: só cita matérias que existem', () => {
  const ids = new Set([...DISCIPLINAS, ...DISCIPLINAS_OFICIAL_EXTRAS].map((d) => d.id));
  for (const id of VOZ.questoesGravadas) assert.ok(ids.has(id), id);
});
