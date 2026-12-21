// "Por que errei?" (item 10): motivo curto e opcional depois de cada erro.
// O motivo fica na tentativa, no registro de erro e no flashcard da questão.
// `padraoErros` resume os motivos por matéria; o diagnóstico (item 11) pode reaproveitar.

export const MOTIVOS = { atencao: 'Falta de atenção', nao_sabia: 'Não sabia', pegadinha: 'Caí na pegadinha' };
export const MOTIVOS_CURTOS = { atencao: 'atenção', nao_sabia: 'não sabia', pegadinha: 'pegadinha' };
export const MIN_PADRAO = 3; // abaixo disso, não aponta padrão (amostra pequena demais)

const DICA_ATENCAO = 'Antes de marcar, sublinhe o comando: “incorreta”, “exceto”, “não”, “sempre” e “somente” mudam a resposta. Releia a alternativa escolhida contra o enunciado.';
const DICA_PEGADINHA = 'A banca troca um detalhe numa frase quase certa (pode/deve, prazo, quem é competente, exceção da regra). Compare a alternativa com a regra palavra por palavra.';

// Dica do verso do card conforme o motivo. "Não sabia" não tem dica: o caminho é a aula.
export function dicaDoMotivo(motivo, q = {}) {
  if (motivo === 'pegadinha') return q.armadilha ? { texto: q.armadilha, especifica: true } : { texto: DICA_PEGADINHA, especifica: false };
  if (motivo === 'atencao') return { texto: DICA_ATENCAO, especifica: false };
  return null;
}

// Grava (ou limpa, com null) o motivo de uma tentativa errada, no erro e no card da questão.
export function registrarMotivo(s, tentativaId, motivo) {
  if (motivo !== null && !MOTIVOS[motivo]) throw new Error('Motivo inválido');
  const t = (s.tentativas || []).find((x) => x.id === tentativaId);
  if (!t || t.correta) return null;
  t.motivo = motivo;
  const e = (s.erros || []).find((x) => x.tentativa === tentativaId);
  if (e) e.motivo = motivo;
  const c = s.flashcards?.[t.questao];
  if (c) c.motivo = motivo;
  return t;
}

// Motivo direto no card (quando o erro antigo não tinha motivo).
export function registrarMotivoCard(s, questaoId, motivo) {
  if (motivo !== null && !MOTIVOS[motivo]) throw new Error('Motivo inválido');
  const c = s.flashcards?.[questaoId];
  if (!c) return null;
  c.motivo = motivo;
  return c;
}

// Padrão por matéria a partir das tentativas erradas com motivo.
export function padraoErros(tentativas = []) {
  const por = {};
  for (const t of tentativas) {
    if (t.correta || !t.disciplina) continue;
    const p = por[t.disciplina] || (por[t.disciplina] = { disciplina: t.disciplina, erros: 0, classificados: 0, contagem: { atencao: 0, nao_sabia: 0, pegadinha: 0 } });
    p.erros += 1;
    if (MOTIVOS[t.motivo]) { p.classificados += 1; p.contagem[t.motivo] += 1; }
  }
  return Object.values(por).map((p) => {
    const pct = {};
    for (const k of Object.keys(MOTIVOS)) pct[k] = p.classificados ? Math.round((p.contagem[k] / p.classificados) * 100) : 0;
    const ordem = Object.keys(MOTIVOS).sort((a, b) => p.contagem[b] - p.contagem[a]);
    const predominante = p.classificados >= MIN_PADRAO && p.contagem[ordem[0]] > p.contagem[ordem[1]] ? ordem[0] : null;
    return { ...p, pct, predominante };
  }).sort((a, b) => b.classificados - a.classificados || b.erros - a.erros || a.disciplina.localeCompare(b.disciplina));
}

export function fraseDoPadrao(p, sigla = p.disciplina) {
  if (!p.predominante) return p.classificados ? `Em ${sigla}, ainda poucos erros com motivo (${p.classificados}).` : `Em ${sigla}, nenhum erro com motivo ainda.`;
  const nome = { atencao: 'falta de atenção', nao_sabia: 'conteúdo que você não sabia', pegadinha: 'pegadinhas' }[p.predominante];
  return `Em ${sigla}, ${p.pct[p.predominante]}% dos erros são ${nome}.`;
}
