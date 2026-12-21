// Resumo de véspera (item 7 do roteiro): todo assunto das matérias publicadas tem resumo de uma página,
// marcado "em revisão", e todo artigo citado já aparece nas aulas ou nas questões da mesma matéria (nada inventado).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VESPERA, SECOES_VESPERA, tamanhoVespera } from '../src/data/vespera/index.js';
import { DISCIPLINAS as BASE } from '../src/data/edital.js';
import { DISCIPLINAS_OFICIAL_EXTRAS } from '../src/data/trilhas.js';
const DISCIPLINAS = [...BASE, ...DISCIPLINAS_OFICIAL_EXTRAS];
import { AULAS, QUESTOES_AULAS } from '../src/data/aulas.js';
import { QUESTOES_TREINO } from '../src/data/treino/index.js';

// Desde a v98, todas as matérias (inclusive a complementar LTBA) têm resumo em todos os assuntos.
const PRONTAS = DISCIPLINAS.map((d) => d.id);
const MAX_CARACTERES = 2300; // cabe em uma folha A4 com a impressão de styles.css
const MAX_ITENS = 22;

// Números de artigo citados num texto: "art. 150", "arts. 125 a 129", "arts. 15, 16 e 16-A".
export function artigos(texto) {
  const out = new Set();
  for (const m of texto.matchAll(/\barts?\.\s*((?:\d[\d.]*(?:º|°)?(?:-[A-Z])?)(?:(?:,\s*|\s+e\s+|\s+a\s+)\d[\d.]*(?:º|°)?(?:-[A-Z])?)*)/g))
    for (const n of m[1].split(/,\s*|\s+e\s+|\s+a\s+/)) out.add(n.replace(/[º°]/g, '').replace(/\.$/, ''));
  return out;
}

test('todo assunto das matérias prontas tem resumo de véspera', () => {
  for (const d of DISCIPLINAS.filter((x) => PRONTAS.includes(x.id))) for (const t of d.topicos) assert.ok(VESPERA[t.id], `${t.id} sem resumo`);
  const ids = new Set(DISCIPLINAS.flatMap((d) => d.topicos.map((t) => t.id)));
  for (const id of Object.keys(VESPERA)) assert.ok(ids.has(id), `${id}: assunto inexistente`);
});

test('resumo de véspera cabe em uma página e tem o essencial', () => {
  for (const [id, r] of Object.entries(VESPERA)) {
    const chaves = SECOES_VESPERA.map(([k]) => k);
    for (const k of Object.keys(r)) assert.ok(chaves.includes(k), `${id}: seção desconhecida ${k}`);
    assert.ok(r.cai?.length >= 3, `${id}: poucos pontos em "o que mais cai"`);
    assert.ok(r.pegadinhas?.length >= 2, `${id}: poucas pegadinhas`);
    const itens = chaves.reduce((t, k) => t + (r[k]?.length || 0), 0);
    assert.ok(itens <= MAX_ITENS, `${id}: ${itens} itens (máx. ${MAX_ITENS})`);
    const n = tamanhoVespera(r);
    assert.ok(n <= MAX_CARACTERES && n >= 700, `${id}: ${n} caracteres`);
    for (const k of chaves) for (const x of r[k] || []) assert.ok(!/\bvalidad[oa]s?\b/i.test(x), `${id}: não pode dizer "validado"`);
  }
});

test('resumo de véspera só cita artigos que já estão nas aulas ou questões da matéria', () => {
  const corpus = {};
  for (const d of DISCIPLINAS) {
    const txt = JSON.stringify([AULAS, QUESTOES_AULAS, QUESTOES_TREINO].map((l) => l.filter((x) => x.disciplina === d.id)));
    corpus[d.id] = artigos(txt);
  }
  for (const [id, r] of Object.entries(VESPERA)) {
    const disc = DISCIPLINAS.find((d) => d.topicos.some((t) => t.id === id)).id;
    for (const k of SECOES_VESPERA.map(([c]) => c)) for (const x of r[k] || [])
      for (const a of artigos(x)) assert.ok(corpus[disc].has(a), `${id}: art. ${a} não aparece no material de ${disc} ("${x.slice(0, 60)}…")`);
  }
});
