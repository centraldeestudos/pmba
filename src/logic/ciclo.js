// Ciclo de estudos inspirado no método de Alexandre Meirelles (item 12 do roteiro).
// Ideia: em vez de prender cada matéria a um dia da semana, o aluno segue uma fila de sessões.
// Terminou uma sessão, passa para a próxima; terminou a fila, começa uma nova volta. Um dia perdido não
// desmonta o plano: a fila só para e continua de onde estava.
// O tempo de cada matéria nasce de duas coisas: quanto ela vale na prova (ou a fatia da grade do diagnóstico)
// e quanto ela é difícil para o aluno. Toda matéria da prova entra com pelo menos uma sessão por volta.

export const DIFICULDADE = { facil: { rotulo: 'Fácil para mim', fator: 0.7 }, media: { rotulo: 'Média', fator: 1 }, dificil: { rotulo: 'Difícil para mim', fator: 1.4 } };
export const HORAS_OPCOES = [6, 10, 15, 20, 25, 30, 40];
export const SESSAO_OPCOES = [30, 45, 60, 90];

// Dificuldade sugerida pelo diagnóstico: acerto abaixo de 50% → difícil; 80% ou mais → fácil.
export function dificuldadeSugerida(diag, id) {
  const r = diag?.resultado?.[id];
  if (!r || !r.feitas) return 'media';
  const pct = r.certas / r.feitas;
  return pct < 0.5 ? 'dificil' : pct >= 0.8 ? 'facil' : 'media';
}

// Fatia de cada matéria: grade do diagnóstico, se aplicada; senão o valor na prova (questões × peso).
export function fatias(disciplinas, diag) {
  const grade = diag?.aplicado && Array.isArray(diag.grade) ? new Map(diag.grade.map((g) => [g.id, g.fatia])) : null;
  const total = disciplinas.reduce((a, d) => a + d.questoes * d.peso, 0) || 1;
  return Object.fromEntries(disciplinas.map((d) => [d.id, grade ? (grade.get(d.id) ?? 0) : (d.questoes * d.peso) / total]));
}

// Monta a fila de sessões de uma volta.
export function montarCiclo({ disciplinas, fatia, dificuldade = {}, horas, sessaoMin }) {
  const ativos = disciplinas.filter((d) => (fatia[d.id] || 0) > 0);
  const peso = Object.fromEntries(ativos.map((d) => [d.id, fatia[d.id] * (DIFICULDADE[dificuldade[d.id]] || DIFICULDADE.media).fator]));
  const soma = Object.values(peso).reduce((a, b) => a + b, 0) || 1;
  const totalSessoes = Math.max(ativos.length, Math.round((horas * 60) / sessaoMin));
  // Cada matéria ganha 1 sessão; as demais vão pelo maior resto (método de Hamilton).
  const extra = totalSessoes - ativos.length;
  const ideal = ativos.map((d) => ({ id: d.id, q: (peso[d.id] / soma) * extra }));
  const n = Object.fromEntries(ideal.map((x) => [x.id, 1 + Math.floor(x.q)]));
  let sobra = totalSessoes - Object.values(n).reduce((a, b) => a + b, 0);
  for (const x of [...ideal].sort((a, b) => (b.q % 1) - (a.q % 1) || peso[b.id] - peso[a.id])) { if (sobra <= 0) break; n[x.id]++; sobra--; }
  // Intercala: sempre a matéria com mais sessões restantes que não seja a anterior.
  const resta = { ...n }; const fila = []; let ultima = null;
  for (let i = 0; i < totalSessoes; i++) {
    const cand = Object.keys(resta).filter((id) => resta[id] > 0).sort((a, b) => resta[b] - resta[a] || peso[b] - peso[a]);
    const id = cand.find((x) => x !== ultima) || cand[0];
    fila.push({ disciplina: id, minutos: sessaoMin }); resta[id]--; ultima = id;
  }
  return fila;
}

export function novoCiclo({ disciplinas, diag, horas, sessaoMin, dificuldade, data }) {
  const fila = montarCiclo({ disciplinas, fatia: fatias(disciplinas, diag), dificuldade, horas, sessaoMin });
  return { criadoEm: data, horas, sessaoMin, dificuldade: { ...dificuldade }, fila, pos: 0, voltas: 0, historico: [], usaGrade: Boolean(diag?.aplicado) };
}

export function sessaoAtual(c) { return c?.fila?.length ? c.fila[c.pos % c.fila.length] : null; }

// Concluir: registra os minutos e anda uma casa. Ao fim da fila, conta uma volta e recomeça.
export function concluirSessao(c, data, minutos) {
  const s = sessaoAtual(c); if (!s) return c;
  c.historico.push({ data, disciplina: s.disciplina, minutos: Math.max(1, Math.round(minutos ?? s.minutos)), volta: c.voltas });
  c.pos++;
  if (c.pos >= c.fila.length) { c.pos = 0; c.voltas++; }
  return c;
}

// Pular: troca a sessão atual com a seguinte (ela não some, só vem depois).
export function pularSessao(c) {
  if (!c?.fila || c.fila.length < 2) return c;
  const i = c.pos; const j = (i + 1) % c.fila.length;
  if (j === 0) return c; // última da volta: nada para trocar dentro da volta
  [c.fila[i], c.fila[j]] = [c.fila[j], c.fila[i]];
  return c;
}

// Resumo por matéria: minutos planejados na volta e já feitos na volta atual.
export function resumoVolta(c) {
  const plan = {}; for (const s of c.fila) plan[s.disciplina] = (plan[s.disciplina] || 0) + s.minutos;
  const feito = {}; for (const h of c.historico) if (h.volta === c.voltas) feito[h.disciplina] = (feito[h.disciplina] || 0) + h.minutos;
  const totalPlan = Object.values(plan).reduce((a, b) => a + b, 0);
  const totalFeito = c.fila.slice(0, c.pos).reduce((a, s) => a + s.minutos, 0);
  return { linhas: Object.keys(plan).map((id) => ({ id, planejado: plan[id], feito: feito[id] || 0 })).sort((a, b) => b.planejado - a.planejado), totalPlan, totalFeito, pct: totalPlan ? Math.round((totalFeito / totalPlan) * 100) : 0 };
}

// Minutos estudados no ciclo nos últimos 7 dias (para mostrar o ritmo).
export function minutosSemana(c, desde) { return (c?.historico || []).filter((h) => h.data >= desde).reduce((a, h) => a + h.minutos, 0); }
