// Diagnóstico de entrada (item 11): questionário curto + 10 questões → grade inicial de estudo.
// A grade é uma fatia por matéria (soma 1) que o ciclo de matérias (plano.proximaDoCiclo) passa a usar
// quando o aluno a aplica. Sem diagnóstico aplicado, o ciclo segue o valor da prova, como antes.
// Tudo puro e explicável: cada matéria leva o motivo da sua posição.
import { sementeDe, embaralhar } from './jogo.js';
import { diffDays } from './dates.js';

export const N_QUESTOES = 10;
export const EXPERIENCIA = { nunca: 'Nunca estudei', pouco: 'Estudei um pouco', bem: 'Já domino bem' };
const FATOR_EXP = { nunca: 1.3, pouco: 1, bem: 0.7 };
export const HORAS = [0.5, 1, 2, 3, 4];

const valorNaProva = (d) => d.questoes * d.peso;
const daProva = (disciplinas) => disciplinas.filter((d) => !d.complementar && d.questoes > 0);

// Quantas questões cada matéria recebe: proporcional ao valor na prova (maiores restos).
export function distribuirQuestoes(disciplinas, n = N_QUESTOES) {
  const ds = daProva(disciplinas);
  const total = ds.reduce((a, d) => a + valorNaProva(d), 0);
  const cotas = ds.map((d, i) => { const exato = (valorNaProva(d) / total) * n; return { id: d.id, i, n: Math.floor(exato), resto: exato - Math.floor(exato) }; });
  let falta = n - cotas.reduce((a, c) => a + c.n, 0);
  for (const c of [...cotas].sort((a, b) => b.resto - a.resto || a.i - b.i)) { if (falta <= 0) break; c.n += 1; falta -= 1; }
  return Object.fromEntries(cotas.filter((c) => c.n > 0).map((c) => [c.id, c.n]));
}

// Escolhe as questões: por matéria, assuntos diferentes, preferindo as que o aluno ainda não fez.
export function escolherQuestoesDiagnostico(questoes, disciplinas, { semente = 1, feitas = new Set(), n = N_QUESTOES } = {}) {
  const cotas = distribuirQuestoes(disciplinas, n);
  const ids = [];
  for (const [disc, k] of Object.entries(cotas)) {
    const pool = embaralhar(questoes.filter((q) => q.disciplina === disc && q.alternativas?.filter((a) => a.correta).length === 1), semente ^ sementeDe(disc));
    const ordenado = [...pool.filter((q) => !feitas.has(q.id)), ...pool.filter((q) => feitas.has(q.id))];
    const usados = new Set();
    for (const q of ordenado) { if (ids.filter((x) => x.disc === disc).length >= k) break; if (usados.has(q.topico)) continue; usados.add(q.topico); ids.push({ id: q.id, disc }); }
    for (const q of ordenado) { if (ids.filter((x) => x.disc === disc).length >= k) break; if (!ids.some((x) => x.id === q.id)) ids.push({ id: q.id, disc }); }
  }
  return embaralhar(ids, semente).map((x) => x.id); // mistura as matérias
}

export function validarQuestionario(r = {}) {
  const erros = [];
  if (!HORAS.includes(Number(r.horasDia))) erros.push('Escolha quantas horas por dia.');
  if (!Array.isArray(r.dias) || !r.dias.length || r.dias.some((x) => !Number.isInteger(x) || x < 0 || x > 6)) erros.push('Escolha pelo menos um dia da semana.');
  if (r.dataProva && !/^\d{4}-\d{2}-\d{2}$/.test(r.dataProva)) erros.push('Data da prova inválida.');
  return erros;
}

// resultado: { [disc]: { feitas, certas } }
export function resultadoPorMateria(questoes, escolhas) {
  const r = {};
  for (const q of questoes) {
    const x = r[q.disciplina] || (r[q.disciplina] = { feitas: 0, certas: 0 });
    if (escolhas[q.id] == null) continue;
    x.feitas += 1;
    if (q.alternativas[escolhas[q.id]]?.correta) x.certas += 1;
  }
  return r;
}

function fatorDesempenho(r) {
  if (!r || !r.feitas) return 1;
  const pct = r.certas / r.feitas;
  return pct >= 0.99 ? 0.85 : pct <= 0.01 ? 1.25 : 1;
}

// Grade: fatia de cada matéria = valor na prova × experiência × desempenho no diagnóstico, normalizada.
export function montarGrade(disciplinas, { estudou = {} } = {}, resultado = {}) {
  const ds = daProva(disciplinas);
  const brutos = ds.map((d) => {
    const exp = FATOR_EXP[estudou[d.id]] ?? 1;
    const des = fatorDesempenho(resultado[d.id]);
    return { d, exp, des, bruto: valorNaProva(d) * exp * des };
  });
  const soma = brutos.reduce((a, b) => a + b.bruto, 0);
  return brutos.map(({ d, exp, des, bruto }) => {
    const r = resultado[d.id];
    const partes = [`vale ${d.questoes} questões com peso ${d.peso}`];
    if (exp > 1) partes.push('você nunca estudou'); else if (exp < 1) partes.push('você já domina bem');
    if (des > 1) partes.push(`errou ${r.feitas === 1 ? 'a questão' : `as ${r.feitas} questões`} do diagnóstico`);
    else if (des < 1) partes.push(`acertou ${r.feitas === 1 ? 'a questão' : `as ${r.feitas} questões`} do diagnóstico`);
    return { id: d.id, nome: d.nome, peso: d.peso, questoes: d.questoes, fatia: bruto / soma, motivo: partes.join('; ') };
  }).sort((a, b) => b.fatia - a.fatia || b.peso - a.peso).map((g, i) => ({ ...g, ordem: i + 1 }));
}

// Meta diária de questões a partir das horas por dia (≈ 1 questão a cada 4–6 minutos de estudo).
export function metaSugerida(horasDia) {
  const h = Number(horasDia) || 1;
  return h <= 0.5 ? 5 : h <= 1 ? 10 : h <= 2 ? 20 : 30;
}

export function horasPorSemana(grade, { horasDia, dias }) {
  const total = (Number(horasDia) || 0) * (dias?.length || 0);
  return grade.map((g) => ({ id: g.id, horas: Math.round(total * g.fatia * 2) / 2 }));
}

export function semanasAteProva(hoje, dataProva) {
  if (!dataProva || dataProva < hoje) return null;
  return Math.max(0, Math.ceil(diffDays(hoje, dataProva) / 7));
}

export function criarDiagnostico({ respostas, questoes, escolhas, disciplinas, data }) {
  const resultado = resultadoPorMateria(questoes, escolhas);
  const grade = montarGrade(disciplinas, respostas, resultado);
  const acertos = Object.values(resultado).reduce((a, r) => a + r.certas, 0);
  return { feitoEm: data, respostas, questoes: questoes.map((q) => q.id), acertos, total: questoes.length, resultado, grade, aplicado: false };
}

// Alvos do ciclo: a grade aplicada, senão nada (o ciclo usa o valor da prova).
export function alvosDaGrade(diag) {
  if (!diag?.aplicado || !Array.isArray(diag.grade)) return null;
  return Object.fromEntries(diag.grade.map((g) => [g.id, g.fatia]));
}
