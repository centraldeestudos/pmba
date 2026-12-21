// Questões de múltipla escolha (5 alternativas) no estilo FCC. Uma linha por questão:
//   [tópico, enunciado, explicação, correta, errada1, errada2, errada3, errada4]
// Cada errada pode ser 'texto' ou ['texto', 'por que está errada']. A correta muda de letra pela rotação de base.js.
// Autoral, em revisão (sem validação humana).
import { criarTreino } from './base.js';

export function questoesFCC(disciplina, prefixo, linhas) {
  const t = criarTreino(disciplina);
  return linhas.map(([topico, enunciado, explicacao, correta, ...erradas], i) => t(
    `tr-${prefixo}-${String(i + 1).padStart(3, '0')}`, topico, enunciado, explicacao,
    [[correta, `Correta. ${explicacao}`], ...erradas.map((e) => (Array.isArray(e) ? [e[0], `Incorreta. ${e[1]}`] : [e, `Incorreta. ${explicacao}`]))],
  ));
}
