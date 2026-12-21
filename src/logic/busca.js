// Busca (item 16 do roteiro): procura por assunto, lei/artigo ou palavra em assuntos do edital,
// aulas, resumos de véspera e questões. Tudo no aparelho, sem enviar nada.
export function normalizar(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\*\*/g, '').replace(/(\d)\.(\d)/g, '$1$2').replace(/[º°ª]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}
const VAZIAS = new Set('a o e de da do das dos em no na nos nas um uma para por com que se ou ao aos as os sobre lei'.split(' '));
export function termos(consulta) {
  const n = normalizar(consulta); if (!n) return [];
  const t = n.split(' ').filter((x) => (x.length > 1 || /\d/.test(x)) && !VAZIAS.has(x)).map(raiz);
  // "lei 7014" ou só "lei": mantém a palavra se for o único termo
  return t.length ? t : n.split(' ').filter((x) => x.length > 1);
}
// Raiz simples para singular/plural: licitação e licitações viram "licitac"; números ficam inteiros.
function raiz(t) { return /^\d+$/.test(t) || t.length < 5 ? t : t.replace(/(oes|aes|aos|ao|s)$/, ''); }
const tem = (h, t) => (/^\d+$/.test(t) ? h.includes(` ${t} `) : h.includes(` ${t}`) || h.includes(t));
// Pontua um texto: cada termo precisa aparecer (busca "E"); a frase inteira junta vale mais.
function pontos(texto, ts, frase, peso) {
  if (!texto) return 0;
  const h = ` ${normalizar(texto)} `;
  let p = 0;
  for (const t of ts) { if (!tem(h, t)) return -1; p += h.includes(` ${t}`) ? 2 : 1; }
  if (frase && ts.length > 1 && h.includes(frase)) p += 3;
  return p * peso;
}
// Junta título (peso 3) e corpo (peso 1); todos os termos precisam estar em algum dos dois.
function nota(titulo, corpo, ts, frase) {
  const todos = pontos(`${titulo} ${corpo}`, ts, frase, 1); if (todos < 0) return 0;
  const nt = pontos(titulo, ts, frase, 3);
  return todos + Math.max(0, nt);
}
// Trecho do texto em volta do primeiro termo encontrado.
export function trecho(texto, ts, n = 160) {
  const limpo = String(texto || '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
  const h = normalizar(limpo).length === limpo.length ? normalizar(limpo) : null;
  let i = -1;
  if (h) for (const t of ts) { const k = h.indexOf(t); if (k >= 0 && (i < 0 || k < i)) i = k; }
  const ini = Math.max(0, (i < 0 ? 0 : i) - 50);
  const s = limpo.slice(ini, ini + n);
  return `${ini > 0 ? '…' : ''}${s}${ini + n < limpo.length ? '…' : ''}`;
}

const txtVespera = (r) => Object.values(r || {}).flat().filter((x) => typeof x === 'string').join(' ');
const txtAula = (a) => [a.titulo, a.subtitulo, a.resumo, a.definicao?.titulo, ...(a.definicao?.itens || []), ...(a.errosFrequentes || []).flat(), ...(a.revisao || []).flat()].filter((x) => typeof x === 'string').join(' ');
const txtQuestao = (q) => [q.enunciado, ...(q.alternativas || []).map((a) => a.texto), q.armadilha].filter(Boolean).join(' ');

// fontes: { disciplinas, aulas, vespera(id)->resumo, questoes }
export function buscar(consulta, { disciplinas = [], aulas = [], vespera = () => null, questoes = [] } = {}, limite = 8) {
  const ts = termos(consulta); if (!ts.length) return null;
  const frase = ts.join(' ');
  const ord = (xs) => xs.filter((x) => x.nota > 0).sort((a, b) => b.nota - a.nota);
  const assuntos = []; const resumos = [];
  for (const d of disciplinas) for (const t of d.topicos) {
    assuntos.push({ id: t.id, disciplina: d.id, nomeDisciplina: d.nome, titulo: t.titulo, texto: t.escopo, nota: nota(`${t.titulo} ${t.id}`, `${d.nome} ${t.escopo}`, ts, frase) });
    const r = vespera(t.id);
    if (r) { const corpo = txtVespera(r); resumos.push({ id: t.id, nomeDisciplina: d.nome, titulo: t.titulo, texto: corpo, nota: nota(t.titulo, corpo, ts, frase) }); }
  }
  const as = aulas.map((a) => { const corpo = txtAula(a); return { id: a.id, topico: a.topico, titulo: a.titulo, texto: corpo, nota: nota(a.titulo, corpo, ts, frase) }; });
  const qs = questoes.map((q) => ({ id: q.id, topico: q.topico, disciplina: q.disciplina, texto: q.enunciado, nota: nota('', txtQuestao(q), ts, frase) }));
  const r = { termos: ts, assuntos: ord(assuntos), aulas: ord(as), resumos: ord(resumos), questoes: ord(qs) };
  r.total = r.assuntos.length + r.aulas.length + r.resumos.length + r.questoes.length;
  // questões agrupadas por assunto para "praticar só estas"
  const porTopico = {}; for (const q of r.questoes) porTopico[q.topico] = (porTopico[q.topico] || 0) + 1;
  r.questoesPorTopico = Object.entries(porTopico).sort((a, b) => b[1] - a[1]);
  for (const k of ['assuntos', 'aulas', 'resumos']) r[k] = r[k].slice(0, limite);
  r.totalQuestoes = r.questoes.length; r.questoes = r.questoes.slice(0, limite);
  return r;
}
