// Mede o banco por disciplina: total, % em que a correta é a alternativa mais longa (o acaso seria 20%), repetidas.
// Uso: node scripts/medir-questoes.mjs [trecho-do-id]   ex.: node scripts/medir-questoes.mjs pmba-dpm-l03
import { QUESTOES_TREINO } from '../src/data/treino/index.js';
import { QUESTOES_AULAS } from '../src/data/aulas.js';
const filtro = process.argv[2] || '';
const m = {}, vistas = {};
for (const q of [...QUESTOES_TREINO, ...QUESTOES_AULAS]) {
  const certa = q.alternativas.find((a) => a.correta).texto;
  (vistas[`${q.enunciado}|${certa}`] ??= []).push(q.id);
  if (!q.id.includes(filtro)) continue;
  const r = (m[q.disciplina] ??= { total: 0, longa: 0, bemMaisLonga: 0 });
  const maior = Math.max(...q.alternativas.filter((a) => !a.correta).map((a) => a.texto.length));
  r.total++; if (certa.length > maior) r.longa++; if (certa.length > maior * 1.3) r.bemMaisLonga++;
}
console.table(Object.fromEntries(Object.entries(m).map(([d, r]) => [d, { total: r.total, 'correta mais longa %': Math.round(100 * r.longa / r.total), 'mais de 30% maior %': Math.round(100 * r.bemMaisLonga / r.total) }])));
console.log('Repetidas:', Object.values(vistas).filter((x) => x.length > 1));
