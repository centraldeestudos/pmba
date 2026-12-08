// Auxiliar dos lotes econômicos (texto + questões, sem visual). Mantém o padrão exigido pelos testes de aulas.
export const CONSULTA_LOTE = '2026-12-08';
export const autoria = (topico) => ({ tipo: 'autoral', autor: 'Antigravity (assistente de IA)', revisaoTecnica: 'Autor, conferido contra as fontes em 08/12/2026', validacaoHumana: null, edital: 'edital-pmba', topico, versao: 1 });
export const alt = (texto, comentario, correta = false) => (correta ? { texto, comentario, correta: true } : { texto, comentario });
// o: { id, disciplina, topico, skill, aula: {...campos da aula}, qs: [[enunciado, pistas[], simples, alternativas[]], ...] }
export function mk(o) {
  const slug = o.topico.toLowerCase().replace('-', '');
  const questoes = o.qs.map((x, i) => ({ skill: o.skill, disciplina: o.disciplina, topico: o.topico, versao: 1, autoria: autoria(o.topico), id: `aula-${slug}-q${i + 1}`, enunciado: x[0], pistas: x[1], simples: x[2], alternativas: x[3] }));
  const aula = { ...o.aula, id: o.id, disciplina: o.disciplina, topico: o.topico, skill: o.skill, visual: null, estado: 'em_revisao', autoria: autoria(o.topico), exercicioAcompanhado: questoes[0].id, exercicioIndependente: questoes[1].id, exercicioExtra: questoes[2].id };
  return { aula, questoes };
}
export const juntar = (lista) => ({ aulas: lista.map((x) => x.aula), questoes: lista.flatMap((x) => x.questoes) });
