// Recursos de retenção aprovados em 20/12/2026 (itens 29, 30 e sugestões 1 a 5). Funções puras: o app só liga as peças.
// - continuar: guarda o último ponto aberto (aula, lição, simulado, flashcards) para o botão "Continuar de onde parei";
// - mistura: 10 questões de matérias diferentes, já estudadas (prática intercalada);
// - domínio: cor de cada assunto pelos acertos (vermelho, amarelo, verde; cinza sem dados suficientes);
// - semana: resumo desta semana comparado à anterior;
// - retorno: plano leve de volta depois de dias sem estudar;
// - explicação: o aluno explica com as próprias palavras e compara com o texto da aula.
import { addDays, diffDays } from './dates.js';
import { embaralhar } from './jogo.js';

// ---------- CONTINUAR DE ONDE PAREI ----------
const TIPOS_PONTO = ['aula', 'licao', 'simulado', 'flashcards', 'revisao'];
export const VALIDADE_PONTO = 14; // dias: depois disso o botão some (o aluno recomeça pela tarefa do dia)

export function marcarPonto(s, { tipo, id = null, href, titulo, data }) {
  if (!TIPOS_PONTO.includes(tipo) || !href || !titulo) return null;
  s.ultimoPonto = { tipo, id, href, titulo: String(titulo).slice(0, 90), data };
  return s.ultimoPonto;
}

// concluido(ponto) → true quando a atividade já terminou (aula concluída, simulado corrigido...).
export function pontoParaContinuar(s, hoje, concluido = () => false) {
  const p = s?.ultimoPonto;
  if (!p || !p.data || diffDays(p.data, hoje) > VALIDADE_PONTO || diffDays(p.data, hoje) < 0) return null;
  if (concluido(p)) return null;
  return p;
}

// ---------- PRÁTICA MISTURADA ----------
// Questões de assuntos já vistos (com tentativa), uma matéria por vez em rodízio, preferindo as não feitas há mais tempo.
export function filaMisturada(questoes, tentativas, { n = 10, semente = 1 } = {}) {
  const vistos = new Set(tentativas.map((t) => t.disciplina));
  const ultima = new Map();
  for (const t of tentativas) ultima.set(t.questao, t.quando || t.data || '');
  const porDisc = new Map();
  for (const q of embaralhar(questoes.filter((q) => vistos.size === 0 || vistos.has(q.disciplina)), semente)) {
    if (!porDisc.has(q.disciplina)) porDisc.set(q.disciplina, []);
    porDisc.get(q.disciplina).push(q);
  }
  for (const l of porDisc.values()) l.sort((a, b) => (ultima.get(a.id) || '').localeCompare(ultima.get(b.id) || ''));
  const discs = embaralhar([...porDisc.keys()], semente ^ 7);
  const ids = [];
  for (let i = 0; ids.length < n && discs.some((d) => porDisc.get(d).length); i++) {
    const l = porDisc.get(discs[i % discs.length]);
    if (l.length) ids.push(l.shift().id);
  }
  return ids;
}

// ---------- MAPA DE DOMÍNIO ----------
export const MIN_TENTATIVAS_DOMINIO = 3;
export const FAIXAS_DOMINIO = { verde: 0.8, amarelo: 0.5 };
export function nivelDominio(certas, feitas) {
  if (feitas < MIN_TENTATIVAS_DOMINIO) return 'cinza';
  const p = certas / feitas;
  return p >= FAIXAS_DOMINIO.verde ? 'verde' : p >= FAIXAS_DOMINIO.amarelo ? 'amarelo' : 'vermelho';
}
// Considera só as 10 últimas tentativas de cada assunto: o mapa mostra como o aluno está agora.
export function dominioTopicos(tentativas, topicoDaQuestao, ultimas = 10) {
  const por = {};
  for (const t of tentativas) {
    const tp = topicoDaQuestao(t.questao);
    if (!tp) continue;
    (por[tp] = por[tp] || []).push(t);
  }
  const r = {};
  for (const [tp, l] of Object.entries(por)) {
    const ult = l.slice(-ultimas);
    const certas = ult.filter((t) => t.correta).length;
    r[tp] = { feitas: ult.length, certas, total: l.length, nivel: nivelDominio(certas, ult.length) };
  }
  return r;
}

// ---------- RESUMO DA SEMANA ----------
// Semana = 7 dias terminando hoje, comparada com os 7 anteriores.
export function resumoSemana(tentativas, sessoes, hoje) {
  const ini = addDays(hoje, -6); const iniAnt = addDays(hoje, -13); const fimAnt = addDays(hoje, -7);
  const dentro = (d, a, b) => d >= a && d <= b;
  const bloco = (a, b) => {
    const ts = tentativas.filter((t) => t.data && dentro(t.data, a, b));
    const min = sessoes.filter((x) => x.data && dentro(x.data, a, b)).reduce((s, x) => s + (x.minutos || 0), 0);
    const dias = new Set([...ts.map((t) => t.data), ...sessoes.filter((x) => x.data && dentro(x.data, a, b)).map((x) => x.data)]).size;
    const porDisc = {};
    for (const t of ts) { const x = (porDisc[t.disciplina] = porDisc[t.disciplina] || { feitas: 0, certas: 0 }); x.feitas += 1; if (t.correta) x.certas += 1; }
    return { questoes: ts.length, certas: ts.filter((t) => t.correta).length, pct: ts.length ? Math.round((ts.filter((t) => t.correta).length / ts.length) * 100) : null, minutos: min, dias, porDisc };
  };
  const atual = bloco(ini, hoje); const anterior = bloco(iniAnt, fimAnt);
  const pctD = (d) => (d.feitas ? d.certas / d.feitas : 0);
  const comDados = Object.entries(atual.porDisc).filter(([, d]) => d.feitas >= 3);
  const melhorou = comDados.map(([id, d]) => ({ id, ganho: anterior.porDisc[id]?.feitas >= 3 ? pctD(d) - pctD(anterior.porDisc[id]) : null, pct: pctD(d) }))
    .filter((x) => x.ganho !== null && x.ganho > 0.05).sort((a, b) => b.ganho - a.ganho)[0] || null;
  const piorou = comDados.map(([id, d]) => ({ id, ganho: anterior.porDisc[id]?.feitas >= 3 ? pctD(d) - pctD(anterior.porDisc[id]) : null }))
    .filter((x) => x.ganho !== null && x.ganho < -0.05).sort((a, b) => a.ganho - b.ganho)[0] || null;
  const fraca = comDados.map(([id, d]) => ({ id, pct: pctD(d) })).sort((a, b) => a.pct - b.pct)[0] || null;
  return { inicio: ini, fim: hoje, atual, anterior, melhorou, piorou, estudarAgora: fraca && fraca.pct < 0.7 ? fraca.id : null };
}

// ---------- PLANO DE RETORNO ----------
export const DIAS_PARA_RETORNO = 3;
// Questões fáceis para voltar: as que o aluno já acertou (recuperar dá confiança), depois as de assuntos que ele domina.
export function filaRetorno(questoes, tentativas, { n = 5, semente = 1 } = {}) {
  const acertadas = new Set(tentativas.filter((t) => t.correta).map((t) => t.questao));
  const topicoDe = new Map(questoes.map((q) => [q.id, q.topico]));
  const topBons = new Set(tentativas.filter((t) => t.correta).map((t) => topicoDe.get(t.questao)).filter(Boolean));
  const ja = embaralhar(questoes.filter((q) => acertadas.has(q.id)), semente);
  const perto = embaralhar(questoes.filter((q) => !acertadas.has(q.id) && topBons.has(q.topico)), semente ^ 3);
  const resto = embaralhar(questoes.filter((q) => !acertadas.has(q.id) && !topBons.has(q.topico)), semente ^ 5);
  const ids = [];
  for (const q of [...ja, ...perto, ...resto]) { if (ids.length >= n) break; if (!ids.includes(q.id)) ids.push(q.id); }
  return ids;
}
export function precisaRetorno(ultimaAtividade, hoje) {
  return Boolean(ultimaAtividade) && diffDays(ultimaAtividade, hoje) >= DIAS_PARA_RETORNO;
}

// ---------- EXPLIQUE COM SUAS PALAVRAS ----------
const SEM_ACENTO = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const PARADAS = new Set('para pela pelo como mais quando onde qual quais sobre entre cada esta este essa esse isso isto pode podem deve devem sao sera tem ter uma umas uns dos das nos nas com sem por que nao sim the and'.split(' '));
// Termos-chave da aula: palavras com 5+ letras das definições e da camada "prova", as mais repetidas primeiro.
export function termosChave(textos, max = 6) {
  const cont = new Map();
  for (const t of textos) for (const p of SEM_ACENTO(t).replace(/\*\*|`/g, '').match(/[a-z0-9]{5,}/g) || []) if (!PARADAS.has(p)) cont.set(p, (cont.get(p) || 0) + 1);
  return [...cont.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, max).map(([p]) => p);
}
export function conferirExplicacao(texto, termos) {
  const t = SEM_ACENTO(texto);
  const usados = termos.filter((x) => t.includes(x));
  return { usados, faltam: termos.filter((x) => !usados.includes(x)), palavras: (String(texto).match(/\S+/g) || []).length };
}
export function salvarExplicacao(s, aulaId, { texto, autoavaliacao = null, data }) {
  s.explicacoes = s.explicacoes || {};
  s.explicacoes[aulaId] = { texto: String(texto).slice(0, 3000), autoavaliacao, data };
  return s.explicacoes[aulaId];
}

