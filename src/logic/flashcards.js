// Flashcards automáticos dos erros (revisão espaçada por questão).
// Complementa as revisões por habilidade (srs.js): aquelas nascem de lição concluída;
// estes nascem de cada questão errada, em qualquer lugar do app (treino, aulas, lições, simulados, revisões).
// Um card por questão (chave = id da questão): errar de novo não duplica, só reforça.
// Intervalos: 1, 3, 7, 15 e 30 dias. Respostas:
//  - errei   → volta ao início (amanhã)
//  - difícil → repete o intervalo atual
//  - fácil   → avança; "fácil" no último intervalo (30 dias) = dominado, sai da fila
// `motivo` fica reservado para o "Por que errei?" (item 10 do roteiro).
import { addDays } from './dates.js';

export const INTERVALOS_CARD = [1, 3, 7, 15, 30];
export const RESPOSTAS_CARD = { errei: 'Errei', dificil: 'Difícil', facil: 'Fácil' };

export function novoCard({ questao, disciplina = null, topico = null, skill = null }, data) {
  return { questao, disciplina, topico, skill, criadoEm: data, etapa: 0, vence: addDays(data, INTERVALOS_CARD[0]), erros: 1, revisoes: 0, dominado: false, dominadoEm: null, ultimaResposta: null, ultimaRevisao: null, motivo: null };
}

// Registra um erro numa questão: cria o card ou, se já existe, volta ao início (e sai de "dominado").
export function registrarErroCard(cards, q, data) {
  const atual = cards[q.questao];
  if (!atual) { cards[q.questao] = novoCard(q, data); return cards[q.questao]; }
  cards[q.questao] = { ...atual, etapa: 0, vence: addDays(data, INTERVALOS_CARD[0]), erros: (atual.erros || 0) + 1, dominado: false, dominadoEm: null };
  return cards[q.questao];
}

export function responderCard(card, resposta, data) {
  if (!RESPOSTAS_CARD[resposta]) throw new Error('Resposta inválida');
  let etapa = card.etapa;
  let dominado = false;
  if (resposta === 'errei') etapa = 0;
  else if (resposta === 'facil') {
    if (etapa >= INTERVALOS_CARD.length - 1) dominado = true;
    else etapa += 1;
  }
  return {
    ...card, etapa, dominado,
    dominadoEm: dominado ? data : null,
    vence: dominado ? null : addDays(data, INTERVALOS_CARD[etapa]),
    revisoes: (card.revisoes || 0) + 1,
    erros: (card.erros || 0) + (resposta === 'errei' ? 1 : 0),
    ultimaResposta: resposta, ultimaRevisao: data,
  };
}

export function cardsVencidos(cards, hoje) {
  return Object.values(cards || {})
    .filter((c) => !c.dominado && c.vence && c.vence <= hoje)
    .sort((a, b) => (b.erros - a.erros) || a.vence.localeCompare(b.vence) || a.questao.localeCompare(b.questao));
}

export function resumoCards(cards, hoje) {
  const todos = Object.values(cards || {});
  const ativos = todos.filter((c) => !c.dominado);
  const prox = ativos.filter((c) => c.vence > hoje).map((c) => c.vence).sort()[0] || null;
  return { total: todos.length, ativos: ativos.length, dominados: todos.length - ativos.length, hoje: cardsVencidos(cards, hoje).length, proxima: prox };
}

// Perfis antigos (sem flashcards): cada questão já errada vira um card, sem duplicar.
// O card vence no dia seguinte ao último erro registrado.
export function cardsDosErros(erros = [], tentativas = []) {
  const porTentativa = new Map(tentativas.map((t) => [t.id, t]));
  const cards = {};
  for (const e of [...erros].sort((a, b) => String(a.data).localeCompare(String(b.data)))) {
    if (!e?.questao || !e.data) continue;
    const t = porTentativa.get(e.tentativa) || {};
    registrarErroCard(cards, { questao: e.questao, disciplina: t.disciplina ?? null, topico: e.topico ?? t.topico ?? null, skill: t.skill ?? null }, e.data);
  }
  return cards;
}
