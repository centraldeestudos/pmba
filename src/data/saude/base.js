// CFO-Saúde: monta aula completa, exercício interativo e questões de 5 alternativas a partir de um texto curto.
// Questão: [enunciado, explicação, correta, errada1, errada2, errada3, errada4]. As 3 primeiras viram exercícios da aula; as demais, treino.
// Conteúdo autoral, EM REVISÃO: precisa de revisor da área da saúde antes de ser marcado como validado.
import { EXTRA } from './extra/index.js';
const CONSULTA = '2026-12-22';
const autoria = (topico, tipo = 'autoral') => ({ tipo, autor: 'Claude (assistente de IA)', revisaoTecnica: 'Revisão por profissional de saúde pendente', validacaoHumana: null, edital: 'edital-pmba', topico, versao: 1 });
const ref = (titulo, autor, url, publicacao, trechos) => ({ titulo, autor, url, publicacao, consulta: CONSULTA, trechos });
export const F = {
  MSD: (t) => ref('Manual MSD — versão para profissionais de saúde', 'MSD Manuals', 'https://www.msdmanuals.com/pt/profissional', 'obra on-line', t),
  PCDT: (t) => ref('Protocolos Clínicos e Diretrizes Terapêuticas', 'Ministério da Saúde', 'https://www.gov.br/saude/pt-br/assuntos/pcdt', 'página oficial', t),
  SBD: (t) => ref('Diretriz da Sociedade Brasileira de Diabetes', 'SBD', 'https://diretriz.diabetes.org.br/', 'edição 2026', t),
  HAS: (t) => ref('Diretriz Brasileira de Hipertensão Arterial 2025', 'SBC, SBH e SBN', 'https://www.scielo.br/j/abc/a/BXT7Vk4B9VKQnJFsJhgJ4Hn/', '2025', t),
  HPV: (t) => ref('Diretrizes Brasileiras para o Rastreamento do Câncer do Colo do Útero — Parte I', 'INCA / Ministério da Saúde', 'https://www.gov.br/conitec/pt-br/midias/relatorios/2025/relatorio-de-recomendacao-no-977-diretrizes-rastreamento-colo-de-utero', '2025', t),
  P2048: (t) => ref('Portaria GM/MS nº 2.048/2002', 'Ministério da Saúde', 'https://bvsms.saude.gov.br/bvs/saudelegis/gm/2002/prt2048_05_11_2002.html', '05/11/2002', t),
  P1863: (t) => ref('Portaria GM/MS nº 1.863/2003 — Política Nacional de Atenção às Urgências', 'Ministério da Saúde', 'https://bvsms.saude.gov.br/bvs/saudelegis/gm/2003/prt1863_26_09_2003.html', '29/09/2003', t),
  P9262: (t) => ref('Portaria GM/MS nº 9.262/2025 — Política Nacional de Regulação em Saúde', 'Ministério da Saúde', 'https://bvsms.saude.gov.br/bvs/saudelegis/gm/2025/prt9262_31_12_2025.html', '30/12/2025', t),
  LOB: (t) => ref('Lei estadual nº 14.572/2023 — Organização Básica do CBMBA', 'Estado da Bahia', 'https://bancodeleis.unale.org.br/Arquivo/Documents/legislacao/image/BA/L/L145722023.pdf', '25/05/2023', t),
  CEM: (t) => ref('Código de Ética Médica — Resolução CFM nº 2.217/2018', 'Conselho Federal de Medicina', 'https://sistemas.cfm.org.br/normas/visualizar/resolucoes/BR/2018/2217', '2018', t),
  CEO: (t) => ref('Código de Ética Odontológica', 'Conselho Federal de Odontologia', 'https://website.cfo.org.br/codigos/', 'página oficial', t),
  BUCAL: (t) => ref('Cadernos de Atenção Básica — Saúde Bucal', 'Ministério da Saúde', 'https://bvsms.saude.gov.br/bvs/publicacoes/saude_bucal.pdf', '2008', t),
  SAV: (t) => ref('Protocolo de Suporte Avançado de Vida — SAMU 192', 'Ministério da Saúde', 'https://bvsms.saude.gov.br/bvs/publicacoes/protocolo_suporte_avancado_vida.pdf', '2016', t),
  IADT: (t) => ref('Associação Internacional de Traumatologia Dentária', 'IADT', 'https://www.iadt-dentaltrauma.org/', 'página oficial', t),
  L12845: (t) => ref('Lei nº 12.845/2013 — atendimento a vítimas de violência sexual', 'Presidência da República', 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/lei/l12845.htm', '01/08/2013', t),
  L10216: (t) => ref('Lei nº 10.216/2001 — direitos das pessoas com transtornos mentais', 'Presidência da República', 'https://www.planalto.gov.br/ccivil_03/leis/leis_2001/l10216.htm', '06/04/2001', t),
};
function girar(id, alts) { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; const k = h % alts.length; return [...alts.slice(k), ...alts.slice(0, k)]; }
export const LAB = (titulo, instrucao, categorias, itens) => [{ tipo: 'classificar', titulo, instrucao, categorias, itens }];
export const ORDEM = (titulo, instrucao, passos) => [{ tipo: 'ordenar', titulo, instrucao, passos }];
const alvo = [];
export const SAUDE = alvo;
export function topico(id, slug, o) {
  const disciplina = id.split('-')[0]; const skill = `saude-${id.toLowerCase()}`; const curto = id.toLowerCase().replace('-', '');
  const questoes = [...o.qs, ...(EXTRA[id] || [])].map(([enunciado, explicacao, correta, ...erradas], i) => {
    const naAula = i < 3; const qid = naAula ? `aula-${curto}-q${i + 1}` : `tr-pmba-${curto}-${String(i - 2).padStart(3, '0')}`;
    const alts = [{ texto: correta, comentario: `Correta. ${explicacao}`, correta: true }, ...erradas.map((e) => (Array.isArray(e) ? { texto: e[0], comentario: `Incorreta. ${e[1]}` } : { texto: e, comentario: `Incorreta. ${explicacao}` }))];
    return { id: qid, disciplina, topico: id, versao: 1, skill, autoria: autoria(id, naAula ? 'autoral' : 'autoral-treino'), enunciado, simples: explicacao, alternativas: girar(qid, alts), ...(naAula ? { pistas: [o.prova[i % o.prova.length], o.outra[i % o.outra.length]].map((x) => x.replace(/\*\*/g, '')) } : {}) };
  });
  alvo.push({
    aula: {
      id: `${id.toLowerCase()}-${slug}`, disciplina, topico: id, skill, estado: 'em_revisao', autoria: autoria(id),
      aviso: 'Material de estudo para concurso, em revisão. Falta a conferência de um profissional de saúde. Não use para tratar pacientes.',
      titulo: o.titulo, subtitulo: o.sub, duracaoMin: 14, desafioTitulo: o.desafio || o.titulo, objetivo: o.obj,
      preRequisitos: [{ titulo: 'Base da graduação', texto: 'Aula de revisão para quem já é da área. Ela resume o que o edital pede e o que costuma virar questão.' }],
      situacao: o.sit, camadas: { zero: o.zero, melhor: o.melhor, prova: o.prova }, explicacoesAlternativas: o.outra, exemplos: o.ex,
      analogia: { situacao: o.ana[0], conceito: o.ana[1], correspondencias: o.ana[2], limites: o.ana[3] },
      definicao: { titulo: 'Números e listas para guardar', itens: o.def }, exemploResolvido: { enunciado: o.res[0], passos: o.res[1] },
      errosFrequentes: o.err, explique: o.exp, revisao: o.rev, referencias: o.refs,
      exercicioAcompanhado: questoes[0].id, exercicioIndependente: questoes[1].id, exercicioExtra: questoes[2].id,
    }, lab: o.lab, naAula: questoes.slice(0, 3), treino: questoes.slice(3),
  });
}
