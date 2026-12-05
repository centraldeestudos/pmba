// Matriz do edital. Troque pelos dados oficiais assim que o edital for conferido.
// Regras: copie títulos, quantidades e pesos do edital oficial e cite a fonte (página/capítulo).
// Os identificadores de tópico (PORT-01, INFO-01...) são editoriais, não números oficiais.
// status: aguardando_conferencia | atual_conferida | historico | substituido

export const EDITAL = {
  id: 'edital-pmba',
  status: 'aguardando_conferencia',
  titulo: 'Edital ainda não cadastrado',
  publicacao: null,     // 'AAAA-MM-DD'
  consolidacao: null,   // 'AAAA-MM-DD' (última retificação)
  banca: 'a definir',
  fontes: [],           // [{ titulo, url, local: 'cap. X, p. Y' }]
  verificacao: { consultaEm: null, resultado: 'Edital ainda não conferido.', fontes: [] },
  discursiva: { questoes: 0, maxPontos: 0, descricao: 'Sem discursiva cadastrada.' },
  alternativasPorQuestao: 5,
};

// questoes e peso: tabela de provas do edital (por enquanto são valores de exemplo, marque-os quando conferir).
// topicos: [id, título, escopo (texto do edital), 'normativo' quando depende de lei que muda].
export const DISCIPLINAS = [
  { id: 'PORT', sigla: 'PT', nome: 'Língua Portuguesa', grupo: 'Gerais', questoes: 10, peso: 1, topicos: [
    ['PORT-01', 'Compreensão e tipologia textual', 'Tipos e gêneros textuais; coesão e coerência.'],
    ['PORT-02', 'Semântica', 'Sinonímia, antonímia, polissemia; sentido das palavras no contexto.'],
    ['PORT-03', 'Morfologia', 'Classes de palavras e seus empregos.'],
    ['PORT-04', 'Sintaxe', 'Termos da oração; concordância e regência.'],
    ['PORT-06', 'Reescrita', 'Reescrita de frases e parágrafos; substituição de palavras e trechos.'],
  ], notas: ['Exemplo: a matriz real vem do edital do concurso.'] },
  { id: 'INFO', sigla: 'IN', nome: 'Informática', grupo: 'Específicos', questoes: 10, peso: 1, topicos: [
    ['INFO-01', 'Banco de dados', 'Modelagem relacional; chaves primária e estrangeira.'],
  ], notas: ['Exemplo: troque pelos assuntos do edital.'] },
].map((d) => ({
  ...d,
  topicos: d.topicos.map(([id, titulo, escopo, flag]) => ({ id, titulo, escopo, alertaNormativo: flag === 'normativo' })),
}));

export function disciplina(id) { return DISCIPLINAS.find((d) => d.id === id); }
export function topico(id) {
  for (const d of DISCIPLINAS) { const t = d.topicos.find((x) => x.id === id); if (t) return { ...t, disciplina: d }; }
  return null;
}

// Ordem sugerida para começar (pedagógica, não é previsão de incidência).
export const SEQUENCIA_INICIAL = [['PORT-01', 'INFO-01'], ['PORT-02', 'PORT-03'], ['PORT-04', 'PORT-06']];
