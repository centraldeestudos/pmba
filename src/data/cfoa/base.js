// Aulas que só o edital do CFOA cobra (Edital nº IEP 014/CPCP/2026, Anexo II). Autoral, em revisão.
// Fontes oficiais lidas em 25/12/2026. Questões: [enunciado, [3 pistas], jeito simples, correta, [errada, por quê] x4].
const C = '2026-12-25';
export const autoria = (topico) => ({ tipo: 'autoral', autor: 'Claude (assistente de IA)', revisaoTecnica: 'Autor, conferido contra as fontes em 25/12/2026', validacaoHumana: null, edital: 'edital-cfoa', topico, versao: 1 });
export const ref = (titulo, autor, url, publicacao, trechos) => ({ titulo, autor, url, publicacao, consulta: C, trechos });
export function cfoa(o) {
  const disciplina = o.topico.split('-')[0]; const slug = o.topico.toLowerCase().replace('-', '');
  const base = { skill: o.id, disciplina, topico: o.topico, versao: 1, autoria: autoria(o.topico) };
  const questoes = o.q.map(([enunciado, pistas, simples, certa, ...erradas], i) => {
    const alts = [{ texto: certa, comentario: `Correta. ${simples}`, correta: true }, ...erradas.map(([texto, porque]) => ({ texto, comentario: `Incorreta. ${porque}` }))];
    const k = (i * 2 + Number(o.topico.slice(-1)) + disciplina.length + disciplina.charCodeAt(1)) % 5;
    return { ...base, id: `aula-${slug}-q${i + 1}`, enunciado, pistas: pistas.map((p, n) => `Pista ${n + 1}: ${p}`), simples, alternativas: [...alts.slice(k), ...alts.slice(0, k)] };
  });
  const aula = {
    id: o.id, ...base, titulo: o.titulo, subtitulo: o.sub, duracaoMin: o.min || 15, desafioTitulo: o.desafio, objetivo: o.objetivo,
    preRequisitos: o.pre.map(([titulo, texto]) => ({ titulo, texto })), situacao: o.situacao,
    camadas: { zero: o.zero, melhor: o.melhor, prova: o.prova }, explicacoesAlternativas: o.outro, exemplos: o.exemplos,
    analogia: { situacao: o.ana[0], conceito: o.ana[1], correspondencias: o.ana[2], limites: o.ana[3] },
    definicao: { titulo: o.def[0], itens: o.def[1] }, exemploResolvido: { enunciado: o.res[0], passos: o.res[1] },
    errosFrequentes: o.erros, explique: o.explique, revisao: o.revisao, referencias: o.refs, visual: null, estado: 'em_revisao',
    exercicioAcompanhado: questoes[0].id, exercicioIndependente: questoes[1].id, exercicioExtra: questoes[2].id,
  };
  return { aula, questoes };
}
