// Conferência em fonte oficial: que questões já foram comparadas com a lei ou o órgão, quando e onde.
// Só entre aqui depois de conferir a questão inteira (resposta, explicação e alternativas erradas).
// Se a lei mudar, retire a linha: as questões voltam a aparecer como "em revisão".
export const CONFERENCIAS = [
  { disciplina: 'DPM', prefixo: 'tr-pmba-dpm-', data: '2026-12-25',
    fontes: [{ nome: 'Código Penal Militar (Planalto)', url: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del1001.htm' }] },
];

export function conferenciaDe(q) {
  return CONFERENCIAS.find((c) => (!c.disciplina || c.disciplina === q.disciplina) && (!c.prefixo || q.id.startsWith(c.prefixo))) || null;
}
