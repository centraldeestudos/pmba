import { CURSO } from '../curso.js';
// Estado de estudo de um perfil e operações puras sobre ele.
// Nada aqui inventa estudo: tudo nasce de ações registradas pelo aluno.
import { planoPadrao, dominadas, ofensiva, maiorOfensiva, algumDiaBateuMeta } from './plano.js';
import { novoItem, aplicarRevisao } from './srs.js';
import { registrarErroCard, cardsDosErros } from './flashcards.js';

export const VERSAO_ESTADO = 2;
export const CAUSAS = {
  desconhecimento: 'Desconhecimento',
  confusao: 'Confusão de regra',
  interpretacao: 'Interpretação',
  calculo: 'Cálculo',
  tempo: 'Falta de tempo',
};
export const CONFIANCAS = { certeza: 'Tenho certeza', duvida: 'Fiquei em dúvida', chute: 'Chutei' };

export function estadoInicial() {
  return {
    versao: VERSAO_ESTADO,
    editalSelecionado: `edital-${CURSO.id}`,
    trilhaAtiva: 'soldado', // 'soldado' | 'cfo-pm' | 'cfo-bm' | 'cfoa' | 'cfo-saude'
    cargoSaude: '401', // cargo escolhido na trilha CFO-Saúde (código do edital)
    bonusOficial: null, // lembrança local: { data, nota } (não é cupom válido)
    ultimoDesafioOficial: null, // { data, nota, acertos, total, passou }
    ajustes: { fonte: 18, tema: 'horario', movimento: 'sistema', vozVelocidade: 1 },
    perfil: { tipo: null, objetivo: null, dataProva: null, foto: null, cidade: '', bio: '' },
    plano: planoPadrao(),
    onboarding: { concluidoEm: null },
    licoes: {}, // id → { status, etapa, visitas, iniciadaEm, concluidaEm, duvida, respostas }
    tentativas: [], // { id, questao, versaoQuestao, skill, disciplina, escolha, correta, confianca, causa, duracaoMs, data, quando, contexto, nova }
    revisoes: {}, // skill → item SRS
    erros: [], // { id, tentativa, questao, causa, correcao, data }
    notas: [], // { id, topico, explicacao, exemplo, regra, excecao, pergunta, criadaEm, atualizadaEm }
    sessoes: [], // { inicio, fim, minutos, tipo, data }
    discursivas: [], // { id, discursiva, texto, enviadaEm, autoavaliacao, pontos }
    rascunhos: {},
    simulados: [], // { id, tipo, data, questoes, respostas, resultado }
    bonus: [], // { tipo: personagem|bau|pares|perfeito, id, xp, data }
    pares: {}, // aulaId → { venceu, perfeito, melhorTempo, jogadas }
    flashcards: {}, // questão → card de revisão espaçada (ver flashcards.js)
    diagnostico: null, // último diagnóstico de entrada e grade (ver diagnostico.js)
    cicloEstudo: null, // ciclo de estudos em fila de sessões (ver ciclo.js)
  };
}

export function migrar(s) {
  if (!s || typeof s !== 'object') return estadoInicial();
  const base = estadoInicial();
  // v1 → v2: a escala de trabalho saiu do app. Perfis antigos já usavam o app: não reabrem as boas-vindas.
  const { escala, ...resto } = s;
  const antigo = (s.versao || 1) < 2;
  return {
    ...base, ...resto, versao: VERSAO_ESTADO,
    ajustes: { ...base.ajustes, ...(s.ajustes || {}) },
    perfil: { ...base.perfil, ...(s.perfil || {}) },
    plano: { ...base.plano, ...(s.plano || {}) },
    onboarding: s.onboarding || (antigo ? { concluidoEm: 'migrado' } : base.onboarding),
    // Perfis de antes dos flashcards: os erros já registrados viram cards (um por questão).
    flashcards: s.flashcards && typeof s.flashcards === 'object' ? s.flashcards : cardsDosErros(s.erros || [], s.tentativas || []),
  };
}

let seq = 0;
export function uid(prefix = 'x') { seq += 1; return `${prefix}${Date.now().toString(36)}${seq.toString(36)}`; }

export function abrirLicao(s, id, quando) {
  const l = s.licoes[id] || { status: 'visitada', etapa: 0, visitas: 0, iniciadaEm: quando, respostas: {} };
  s.licoes[id] = { ...l, visitas: l.visitas + 1, ultimaVisita: quando };
  return s.licoes[id];
}

export function salvarEtapa(s, id, etapa) {
  const l = s.licoes[id];
  if (!l) return;
  l.etapa = etapa;
  if (l.status === 'visitada' && etapa > 0) l.status = 'em_andamento';
}

// "Questão nova" = primeira tentativa do aluno naquela questão.
export function registrarTentativa(s, q, { escolha, confianca, duracaoMs, data, quando, contexto }) {
  const correta = Boolean(q.alternativas[escolha]?.correta);
  const nova = !s.tentativas.some((t) => t.questao === q.id);
  const t = { id: uid('t'), questao: q.id, versaoQuestao: q.versao, skill: q.skill, disciplina: q.disciplina, topico: q.topico, escolha, correta, confianca, causa: null, duracaoMs, data, quando, contexto, nova };
  s.tentativas.push(t);
  if (!correta) {
    s.erros.push({ id: uid('e'), tentativa: t.id, questao: q.id, topico: q.topico, causa: null, correcao: '', data });
    registrarErroCard(s.flashcards || (s.flashcards = {}), { questao: q.id, disciplina: q.disciplina, topico: q.topico, skill: q.skill }, data);
  }
  return t;
}

export function classificarErro(s, tentativaId, causa) {
  if (!CAUSAS[causa]) throw new Error('Causa inválida');
  const t = s.tentativas.find((x) => x.id === tentativaId);
  if (t) t.causa = causa;
  const e = s.erros.find((x) => x.tentativa === tentativaId);
  if (e) e.causa = causa;
}

export function concluirLicao(s, licao, data, quando) {
  const l = s.licoes[licao.id];
  l.status = 'concluida';
  l.concluidaEm = quando;
  l.etapa = 0;
  // Revisão só nasce de estudo concluído e registrado.
  if (!s.revisoes[licao.skill]) s.revisoes[licao.skill] = novoItem(licao.skill, data);
  return s.revisoes[licao.skill];
}

export function registrarRevisao(s, skill, resultado, data) {
  const item = s.revisoes[skill];
  if (!item) throw new Error('Revisão sem estudo registrado');
  s.revisoes[skill] = aplicarRevisao(item, resultado, data);
  return s.revisoes[skill];
}

export function registrarSessao(s, { inicio, fim, tipo, data }) {
  const minutos = Math.max(0, Math.min(90, Math.round((fim - inicio) / 60000)));
  if (minutos < 1) return null;
  const r = { inicio, fim, minutos, tipo, data };
  s.sessoes.push(r);
  return r;
}

export function minutosEntre(s, inicio, fim) {
  return s.sessoes.filter((x) => x.data >= inicio && x.data <= fim).reduce((a, x) => a + x.minutos, 0);
}

// Métricas com tamanho de amostra explícito.
export function metricasSkill(s, skill) {
  const ts = s.tentativas.filter((t) => t.skill === skill);
  const novas = ts.filter((t) => t.nova);
  const acertosNovas = novas.filter((t) => t.correta).length;
  const baixaConf = ts.filter((t) => t.correta && t.confianca !== 'certeza').length;
  const causas = {};
  for (const t of ts) if (t.causa) causas[t.causa] = (causas[t.causa] || 0) + 1;
  return { tentativas: ts.length, novas: novas.length, acertosNovas, acertosBaixaConfianca: baixaConf, causas };
}

// 12 conquistas, todas ligadas a ações registradas. `hoje` só é usado para a ofensiva atual.
export function conquistas(s, hoje = null) {
  const dom = dominadas(s).size;
  const melhor = Math.max(maiorOfensiva(s), hoje ? ofensiva(s, hoje).dias : 0);
  const simPerfeito = (s.simulados || []).some((x) => x.resultado && x.resultado.acertos === x.questoes.length && x.questoes.length >= 5);
  return [
    { id: 'primeiro-passo', nome: 'Primeiro passo', criterio: 'Acerte 1 questão', ok: s.tentativas.some((t) => t.correta) },
    { id: 'primeira-licao', nome: 'Primeira lição', criterio: 'Conclua uma lição', ok: Object.values(s.licoes).some((l) => l.status === 'concluida' || l.concluidaEm) },
    { id: 'ritmo', nome: 'Pegou o ritmo', criterio: '50 questões dominadas', ok: dom >= 50 },
    { id: 'centuriao', nome: 'Centurião', criterio: '100 questões dominadas', ok: dom >= 100 },
    { id: 'meta-dia', nome: 'Meta do dia', criterio: 'Bata sua meta diária', ok: algumDiaBateuMeta(s) },
    { id: 'chamas', nome: 'Em chamas', criterio: '3 dias seguidos', ok: melhor >= 3 },
    { id: 'ferro', nome: 'Disciplina de ferro', criterio: '7 dias seguidos', ok: melhor >= 7 },
    { id: 'primeira-retencao', nome: 'Memória firme', criterio: 'Acerte com certeza uma revisão feita 7+ dias depois', ok: Object.values(s.revisoes).some((r) => r.retencaoDemonstrada) },
    { id: 'erro-classificado', nome: 'Detetive de erros', criterio: 'Classifique um erro e escreva a correção', ok: s.erros.some((e) => e.causa && e.correcao.trim()) },
    { id: 'caderno', nome: 'Caderno ativo', criterio: '3 notas com suas palavras', ok: s.notas.length >= 3 },
    { id: 'discursiva', nome: 'Mão na caneta', criterio: 'Entregue e avalie uma discursiva', ok: s.discursivas.some((d) => d.autoavaliacao) },
    { id: 'nota10', nome: 'Nota 10', criterio: 'Gabarite um simulado (5+ questões)', ok: simPerfeito },
  ];
}
