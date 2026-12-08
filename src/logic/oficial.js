// Lógica do caminho Soldado → Trilhas de Oficial e do Desafio Oficial.
// Regras:
// - 50% do conteúdo de Soldado concluído de verdade (concluidaEm) libera o Desafio Oficial.
// - Desafio Oficial: 20 questões das disciplinas em comum; >= 70% (14/20) registra lembrança local bonusOficial.
// - Pode refazer depois de 3 dias. Sem cobrança, sem preço e sem bloqueio das trilhas.
import { diffDays, addDays } from './dates.js';

export const MIN_PCT_SOLDADO = 50;
export const QUESTOES_DESAFIO = 20;
export const MIN_PCT_DESAFIO = 70;
export const ESPERA_REFAZER_DIAS = 3;

export function progressoSoldado(s, aulasSoldado) {
  const total = aulasSoldado.length;
  const concluidas = aulasSoldado.filter((a) => Boolean(s.licoes?.[a.id]?.concluidaEm)).length;
  const pct = total ? Math.round((concluidas / total) * 100) : 0;
  return { concluidas, total, pct, liberado: pct >= MIN_PCT_SOLDADO };
}

export function statusDesafioOficial(s, aulasSoldado, hoje) {
  const prog = progressoSoldado(s, aulasSoldado);
  const bonus = s.bonusOficial || null;
  const ultimo = s.ultimoDesafioOficial || null;
  if (bonus) return { ...prog, podeFazer: false, jaConquistou: true, bonus, esperaDias: 0, proximaData: null };
  if (!prog.liberado) return { ...prog, podeFazer: false, jaConquistou: false, bonus: null, esperaDias: 0, proximaData: null };
  if (ultimo?.data) {
    const passados = diffDays(ultimo.data, hoje);
    if (passados < ESPERA_REFAZER_DIAS) {
      return { ...prog, podeFazer: false, jaConquistou: false, bonus: null, esperaDias: ESPERA_REFAZER_DIAS - passados, proximaData: addDays(ultimo.data, ESPERA_REFAZER_DIAS) };
    }
  }
  return { ...prog, podeFazer: true, jaConquistou: false, bonus: null, esperaDias: 0, proximaData: null };
}

// Disciplinas em comum entre Soldado e Oficial (Português, Direito, História, Geografia, Atualidades, Matemática, Informática).
const COMUNS = new Set(['PORT', 'DCON', 'DHUM', 'DADM', 'DPEN', 'IGUA', 'DPM', 'HIST', 'GEOG', 'ATUA', 'MAT', 'INFO']);

export function sortearQuestoesDesafio(questoes, s) {
  const pool = questoes.filter((q) => COMUNS.has(q.disciplina));
  const cont = (id) => (s.tentativas || []).filter((t) => t.questao === id).length;
  // Prioriza questões menos vistas e distribui por disciplina.
  return pool
    .map((q) => ({ q, n: cont(q.id), r: Math.random() }))
    .sort((a, b) => (a.n - b.n) || (a.r - b.r))
    .slice(0, QUESTOES_DESAFIO)
    .map((x) => x.q.id);
}

export function registrarResultadoDesafio(s, acertos, total, data) {
  const nota = total ? Math.round((acertos / total) * 100) : 0;
  const passou = nota >= MIN_PCT_DESAFIO;
  s.ultimoDesafioOficial = { data, nota, acertos, total, passou };
  if (passou && !s.bonusOficial) {
    s.bonusOficial = { data, nota };
  }
  return { nota, passou, bonusOficial: s.bonusOficial };
}
