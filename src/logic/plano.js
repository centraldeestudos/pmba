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
// Dia de folga: uma falta isolada por semana (domingo a sábado) não quebra a ofensiva. É automático;
// o dia de folga não soma. Duas faltas seguidas, ou a segunda falta na mesma semana, recomeçam a contagem.
export function diasDeFolga(s, hoje = null) {
  const ativos = diasAtivos(s); if (hoje) ativos.add(hoje);
  const dias = [...ativos].sort(); const folgas = new Set(); const semanas = new Set();
  for (let i = 1; i < dias.length; i += 1) {
    if (diffDays(dias[i - 1], dias[i]) !== 2) continue;
    const falta = addDays(dias[i], -1); const sem = addDays(falta, -dow(falta));
    if (!semanas.has(sem)) { semanas.add(sem); folgas.add(falta); }
  }
  return folgas;
}
export function folgaDaSemana(s, hoje) {
  const inicio = addDays(hoje, -dow(hoje));
  const usada = [...diasDeFolga(s, hoje)].find((d) => d >= inicio && d <= hoje) || null;
  return { disponivel: !usada, usadaEm: usada };
}

// Ofensiva: dias seguidos com estudo. Não “quebra” antes do fim do dia de hoje.
export function ofensiva(s, hoje) {
  const d = diasAtivos(s); const folgas = diasDeFolga(s, hoje);
  let dia = d.has(hoje) ? hoje : addDays(hoje, -1);
  let n = 0;
  while (d.has(dia) || folgas.has(dia)) { if (d.has(dia)) n += 1; dia = addDays(dia, -1); }
  return { dias: n, estudouHoje: d.has(hoje) };
}

export function maiorOfensiva(s) {
  const dias = [...diasAtivos(s)].sort(); const folgas = diasDeFolga(s);
  let melhor = 0; let atual = 0; let ant = null;
  for (const d of dias) { atual = ant && (diffDays(ant, d) === 1 || (diffDays(ant, d) === 2 && folgas.has(addDays(d, -1)))) ? atual + 1 : 1; melhor = Math.max(melhor, atual); ant = d; }
  return melhor;
}

// XP premia prática e acerto demonstrado, não tempo de tela.
const SO_ACERTO = ['personagem', 'bau', 'desafio'];
export const XP = { acertoNova: 10, acertoRepetida: 5, tentativa: 1, licao: 20, revisao: 5 };
export function xpTotal(s) {
  // XP em dobro nos dias em que o aluno abriu um baú (s.xpDobro); vale só para o que foi ganho naquele dia.
  const dobro = new Set(s.xpDobro || []);
  const m = (d) => (d && dobro.has(String(d).slice(0, 10)) ? 2 : 1);
  let xp = 0;
  for (const t of s.tentativas || []) {
    const so = SO_ACERTO.includes(t.contexto); // rodadas da turma e desafio do baú: XP só dos acertos
    xp += (t.correta ? (t.nova ? XP.acertoNova : XP.acertoRepetida) : so ? 0 : XP.tentativa) * (t.contexto === 'desafio' ? 2 : m(t.data)); // desafio do dia: sempre em dobro (não acumula)
  }
  for (const l of Object.values(s.licoes || {})) if (l.concluidaEm) xp += XP.licao * m(l.concluidaEm);
  for (const r of Object.values(s.revisoes || {})) for (const h of r.historico || []) if (h.tipo === 'revisao') xp += XP.revisao * m(h.data);
  for (const b of s.bonus || []) xp += (b.xp || 0) * m(b.data); // baús, desafios de pares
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
// Com o diagnóstico aplicado, a fatia vem da grade do aluno (diagnostico.js).
export function proximaDoCiclo(s, disciplinas, hoje) {
  const desde = addDays(hoje, -27);
  const total = Math.max(1, disciplinas.reduce((a, d) => a + d.questoes * d.peso, 0));
  const recentes = (s.tentativas || []).filter((t) => t.data >= desde);
  const n = recentes.length;
  // Grade do diagnóstico (item 11), quando aplicada, substitui o valor da prova como fatia ideal.
  const grade = s.diagnostico?.aplicado && Array.isArray(s.diagnostico.grade) ? new Map(s.diagnostico.grade.map((g) => [g.id, g.fatia])) : null;
  const linhas = disciplinas.map((d) => {
    const alvo = grade ? (grade.get(d.id) ?? 0) : (d.questoes * d.peso) / total;
    const feitas = recentes.filter((t) => pertenceDisc(d, t)).length;
    const real = n ? feitas / n : 0;
    return { id: d.id, nome: d.nome, alvo, real, feitas, falta: alvo - real };
  });
  const ordem = [...linhas].sort((a, b) => b.falta - a.falta || b.alvo - a.alvo);
  return { proxima: ordem[0], linhas, amostra: n, grade: Boolean(grade) };
}

// Contagem regressiva da prova (item 15): dias, semanas, fase da preparação e o que priorizar.
// inicio: primeiro dia de estudo registrado (para a barra "tempo de preparação já usado").
export function contagemProva(dataProva, hoje, inicio = null) {
  if (!dataProva) return null;
  const dias = diffDays(hoje, dataProva);
  if (dias < 0) return { dias, fase: 'passou', titulo: 'A data da prova já passou', dica: 'Atualize a data quando sair o novo edital.' };
  const fase = dias === 0 ? 'hoje' : dias === 1 ? 'amanha' : dias <= 7 ? 'semana' : dias <= 30 ? 'mes' : dias <= 90 ? 'trimestre' : 'longe';
  const DICAS = {
    hoje: 'Boa prova! Nada de conteúdo novo: leia só os resumos de véspera que já conhece, coma bem e chegue cedo.',
    amanha: 'Véspera: revise os resumos de véspera, separe documentos e caneta e durma cedo. Sem maratona de questões.',
    semana: 'Reta final: resumos de véspera, flashcards e revisões. Um simulado curto no máximo; nada de assunto novo.',
    mes: 'Último mês: um simulado completo por semana, revise os erros e reforce as matérias que mais tiram pontos.',
    trimestre: 'Fase de consolidação: siga o ciclo, faça questões todos os dias e um simulado completo a cada 15 dias.',
    longe: 'Fase de base: siga o ciclo de estudos, aprenda a teoria e resolva questões de cada assunto estudado.',
  };
  const total = inicio && inicio < dataProva ? diffDays(inicio, dataProva) : null;
  const pct = total ? Math.max(0, Math.min(100, Math.round(((total - dias) / total) * 100))) : null;
  return { dias, semanas: Math.floor(dias / 7), fase, dica: DICAS[fase], pctTempo: pct };
}
