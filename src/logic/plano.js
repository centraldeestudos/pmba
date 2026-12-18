// Rotina de estudo do aluno: meta diária, ofensiva, XP, ciclo semanal e domínio por disciplina.
// Tudo é calculado a partir do que o aluno registrou (tentativas, lições, sessões). Nada é presumido.
import { addDays, diffDays } from './dates.js';

export const METAS = [
  { questoes: 5, nome: 'Leve' },
  { questoes: 10, nome: 'Regular' },
  { questoes: 20, nome: 'Puxada' },
  { questoes: 30, nome: 'Intensa' },
];
export const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function planoPadrao() {
  return { questoesDia: 10, dias: [1, 2, 3, 4, 5] }; // dias: 0 = domingo … 6 = sábado
}

const dow = (iso) => new Date(`${iso}T12:00:00Z`).getUTCDay();

// Dias em que houve estudo registrado (questão respondida, lição concluída ou sessão medida).
export function diasAtivos(s) {
  const d = new Set();
  for (const t of s.tentativas || []) if (t.data) d.add(t.data);
  for (const x of s.sessoes || []) if (x.data) d.add(x.data);
  for (const l of Object.values(s.licoes || {})) if (l.concluidaEm) d.add(String(l.concluidaEm).slice(0, 10));
  return d;
}

// Ofensiva: dias seguidos com estudo. Não “quebra” antes do fim do dia de hoje.
export function ofensiva(s, hoje) {
  const d = diasAtivos(s);
  let dia = d.has(hoje) ? hoje : addDays(hoje, -1);
  let n = 0;
  while (d.has(dia)) { n += 1; dia = addDays(dia, -1); }
  return { dias: n, estudouHoje: d.has(hoje) };
}

export function maiorOfensiva(s) {
  const dias = [...diasAtivos(s)].sort();
  let melhor = 0; let atual = 0; let ant = null;
  for (const d of dias) { atual = ant && diffDays(ant, d) === 1 ? atual + 1 : 1; melhor = Math.max(melhor, atual); ant = d; }
  return melhor;
}

// XP premia prática e acerto demonstrado, não tempo de tela.
export const XP = { acertoNova: 10, acertoRepetida: 5, tentativa: 1, licao: 20, revisao: 5 };
export function xpTotal(s) {
  let xp = 0;
  for (const t of s.tentativas || []) xp += t.correta ? (t.nova ? XP.acertoNova : XP.acertoRepetida) : XP.tentativa;
  xp += Object.values(s.licoes || {}).filter((l) => l.concluidaEm).length * XP.licao;
  for (const r of Object.values(s.revisoes || {})) xp += (r.historico || []).filter((h) => h.tipo === 'revisao').length * XP.revisao;
  for (const b of s.bonus || []) xp += b.xp || 0; // baús, perguntas relâmpago e desafios de pares
  return xp;
}

export function questoesNoDia(s, dia) { return (s.tentativas || []).filter((t) => t.data === dia); }

export function metaDoDia(s, hoje) {
  const meta = s.plano?.questoesDia || planoPadrao().questoesDia;
  const feitas = questoesNoDia(s, hoje).length;
  return { meta, feitas, ok: feitas >= meta, pct: Math.min(100, Math.round((feitas / meta) * 100)) };
}

export function algumDiaBateuMeta(s) {
  const meta = s.plano?.questoesDia || planoPadrao().questoesDia;
  const cont = {};
  for (const t of s.tentativas || []) cont[t.data] = (cont[t.data] || 0) + 1;
  return Object.values(cont).some((n) => n >= meta);
}

// Missões do dia: três metas pequenas e verificáveis.
export function missoes(s, hoje) {
  const qs = questoesNoDia(s, hoje);
  const m = metaDoDia(s, hoje);
  const acertos = qs.filter((t) => t.correta).length;
  const licaoHoje = Object.values(s.licoes || {}).some((l) => String(l.concluidaEm || '').slice(0, 10) === hoje);
  const revHoje = Object.values(s.revisoes || {}).some((r) => (r.historico || []).some((h) => h.data === hoje && h.tipo === 'revisao'));
  return [
    { id: 'meta', titulo: `Responder ${m.meta} questões`, feito: Math.min(m.feitas, m.meta), total: m.meta },
    { id: 'acertos', titulo: 'Acertar 5 questões', feito: Math.min(acertos, 5), total: 5 },
    { id: 'aula', titulo: 'Concluir uma lição ou uma revisão', feito: licaoHoje || revHoje ? 1 : 0, total: 1 },
  ];
}

// Semana (domingo a sábado) que contém `hoje`.
export function semana(s, hoje) {
  const inicio = addDays(hoje, -dow(hoje));
  const plano = s.plano || planoPadrao();
  const ativos = diasAtivos(s);
  const dias = Array.from({ length: 7 }, (_, i) => {
    const data = addDays(inicio, i);
    const q = questoesNoDia(s, data).length;
    const min = (s.sessoes || []).filter((x) => x.data === data).reduce((a, x) => a + x.minutos, 0);
    return { data, rotulo: DIAS_SEMANA[i], planejado: plano.dias.includes(i), questoes: q, minutos: min, estudou: ativos.has(data), hoje: data === hoje, futuro: data > hoje };
  });
  const metaSemana = plano.questoesDia * Math.max(1, plano.dias.length);
  const feitas = dias.reduce((a, d) => a + d.questoes, 0);
  return { inicio, fim: addDays(inicio, 6), dias, metaSemana, feitas, minutos: dias.reduce((a, d) => a + d.minutos, 0) };
}

// Questão dominada: a última tentativa foi correta e não foi chute.
export function dominadas(s) {
  const ult = new Map();
  for (const t of s.tentativas || []) ult.set(t.questao, t);
  const ok = new Set();
  for (const [id, t] of ult) if (t.correta && t.confianca !== 'chute') ok.add(id);
  return ok;
}

const pertenceDisc = (d, item) => {
  if (!d) return false;
  if (d.topicos?.length && item.topico) return d.topicos.some((t) => t.id === item.topico);
  if (d.fontesDisc?.length) return d.fontesDisc.includes(item.disciplina);
  return item.disciplina === d.id;
};

export function progressoPorDisciplina(s, disciplinas, questoes) {
  const dom = dominadas(s);
  return disciplinas.map((d) => {
    const qs = questoes.filter((q) => pertenceDisc(d, q));
    const feitas = qs.filter((q) => (s.tentativas || []).some((t) => t.questao === q.id)).length;
    const n = qs.filter((q) => dom.has(q.id)).length;
    return { id: d.id, nome: d.nome, total: qs.length, dominadas: n, feitas, pct: qs.length ? Math.round((n / qs.length) * 100) : 0 };
  });
}

// Ciclo de matérias: cada disciplina tem uma fatia proporcional ao seu valor na prova (questões × peso).
// A próxima do ciclo é a que está mais abaixo da sua fatia nas últimas 4 semanas.
export function proximaDoCiclo(s, disciplinas, hoje) {
  const desde = addDays(hoje, -27);
  const total = Math.max(1, disciplinas.reduce((a, d) => a + d.questoes * d.peso, 0));
  const recentes = (s.tentativas || []).filter((t) => t.data >= desde);
  const n = recentes.length;
  const linhas = disciplinas.map((d) => {
    const alvo = (d.questoes * d.peso) / total;
    const feitas = recentes.filter((t) => pertenceDisc(d, t)).length;
    const real = n ? feitas / n : 0;
    return { id: d.id, nome: d.nome, alvo, real, feitas, falta: alvo - real };
  });
  const ordem = [...linhas].sort((a, b) => b.falta - a.falta || b.alvo - a.alvo);
  return { proxima: ordem[0], linhas, amostra: n };
}
