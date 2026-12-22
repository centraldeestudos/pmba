// Mede o banco por disciplina: a alternativa correta não pode ser reconhecida pelo tamanho (acaso = 20%).
// Uso: node scripts/medir-questoes.mjs [trecho-do-id] [--lista]
//   node scripts/medir-questoes.mjs pmba-hist            mede só História
//   node scripts/medir-questoes.mjs pmba-hist-l01 --lista mostra as questões em que a correta é a mais longa
import { QUESTOES_TREINO } from '../src/data/treino/index.js';
import { QUESTOES_AULAS } from '../src/data/aulas.js';
const args = process.argv.slice(2); const lista = args.includes('--lista'); const filtro = args.find((a) => !a.startsWith('--')) || '';
const m = {}, vistas = {}, alvo = [];
for (const q of [...QUESTOES_TREINO, ...QUESTOES_AULAS]) {
  const certa = q.alternativas.find((a) => a.correta).texto;
  (vistas[`${q.enunciado}|${certa}`] ??= []).push(q.id);
  if (!q.id.includes(filtro)) continue;
  const r = (m[q.disciplina] ??= { total: 0, longa: 0, bem: 0, curta: 0 });
  const outras = q.alternativas.filter((a) => !a.correta).map((a) => a.texto.length);
  const maior = Math.max(...outras);
  r.total++;
  if (certa.length > maior) { r.longa++; alvo.push(`${q.id}  certa ${certa.length} x ${maior}`); }
  if (certa.length > maior * 1.3) r.bem++;
  if (certa.length < Math.min(...outras)) r.curta++;
}
const pct = (n, t) => Math.round(100 * n / t);
console.table(Object.fromEntries(Object.entries(m).map(([d, r]) => [d, { total: r.total, 'correta mais longa %': pct(r.longa, r.total), 'mais de 30% maior %': pct(r.bem, r.total), 'correta mais curta %': pct(r.curta, r.total) }])));
if (lista) console.log(alvo.join('\n'));
console.log('Repetidas:', Object.values(vistas).filter((x) => x.length > 1));
