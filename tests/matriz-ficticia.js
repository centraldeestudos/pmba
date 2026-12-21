// Matriz fictícia: os testes do motor não dependem do edital de cada curso.
const mt = (id, questoes, peso, extra = {}) => ({ id, nome: id, sigla: id.slice(0, 2), questoes, peso, topicos: [{ id: `${id}-01` }, { id: `${id}-02` }, { id: `${id}-03` }], ...extra });
export const DISCIPLINAS = [mt('TI', 20, 3), mt('GEST', 10, 3), mt('RLM', 10, 3), mt('PORT', 30, 2), mt('EST', 10, 2), mt('LTBA', 0, 0, { complementar: true })];
export const QUESTOES = DISCIPLINAS.flatMap((d) => d.topicos.flatMap((t) => Array.from({ length: 8 }, (_, i) => ({ id: `${t.id}-q${i}`, disciplina: d.id, topico: t.id, alternativas: [{ texto: 'a', correta: true }, { texto: 'b' }] }))));
