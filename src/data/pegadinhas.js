// Modo Pegadinha: questões com armadilha clássica de banca. Duas formas de marcar:
// (1) `pegadinha: true` e `armadilha: '...'` direto na questão; (2) uma entrada aqui { idDaQuestao: 'explicação da armadilha' }.
// Só marque questões em que a armadilha é real, e explique-a. Conteúdo em revisão (sem validação humana).
export const PEGADINHAS = {};

export function marcarPegadinhas(questoes) {
  for (const q of questoes) {
    if (PEGADINHAS[q.id]) { q.pegadinha = true; q.armadilha = q.armadilha || PEGADINHAS[q.id]; }
  }
  return questoes;
}
