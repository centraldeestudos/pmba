// Matriz oficial do edital de Soldado PMBA (conferida a partir de edital-pmba.pdf).
// Regras: títulos, quantidades e pesos conferidos no edital oficial, com fontes citadas.
// Os identificadores de tópico (PORT-01, HIST-01...) são editoriais, não números oficiais.
// status: aguardando_conferencia | atual_conferida | historico | substituido

export const EDITAL = {
  id: 'edital-pmba',
  status: 'atual_conferida',
  titulo: 'Edital de Abertura de Inscrições – SAEB/05/2022 (Soldado PMBA)',
  publicacao: '2022-09-27',
  consolidacao: '2022-09-27',
  banca: 'Fundação Carlos Chagas (FCC)',
  fontes: [
    { titulo: 'Edital SAEB/05/2022 – Disposições Preliminares e Vagas (Soldado PMBA)', url: 'https://www.concursosfcc.com.br', local: 'Cap. 1 e 2, p. 1–2' },
    { titulo: 'Edital SAEB/05/2022 – Das Provas e Julgamento das Provas Objetivas', url: 'https://www.concursosfcc.com.br', local: 'Cap. 7 (p. 11) e Cap. 9 (p. 14)' },
    { titulo: 'Edital SAEB/05/2022 – Prova Discursiva (Redação)', url: 'https://www.concursosfcc.com.br', local: 'Cap. 10, p. 14–16' },
    { titulo: 'Edital SAEB/05/2022 – Anexo II: Conteúdos Programáticos (PMBA)', url: 'https://www.concursosfcc.com.br', local: 'Anexo II, p. 24–25' },
  ],
  verificacao: {
    consultaEm: '2026-12-08',
    resultado: 'Matriz conferida integralmente contra o PDF oficial (SAEB/05/2022, PMBA Soldado).',
    fontes: [{ titulo: 'Edital SAEB/05/2022 (PMBA Soldado — Cap. 1, 7, 9, 10 e Anexo II)', url: 'https://www.concursosfcc.com.br' }],
  },
  discursiva: {
    questoes: 1,
    maxPontos: 100,
    descricao: 'Redação dissertativo-argumentativa (1 tema escolhido dentre 3 propostos), de 20 a 30 linhas. Escala de 0 a 100 pontos (mínimo 60): Conteúdo (até 40), Estrutura (até 30) e Expressão (até 30).',
  },
  alternativasPorQuestao: 5,
};

const NOTA_GERAIS = 'No edital, Conhecimentos Gerais soma 50 questões no total (1,25 ponto cada), sem divisão fixa por disciplina; a quantidade aqui é cota proporcional de estudo.';
const NOTA_ESPEC = 'No edital, Conhecimentos Específicos soma 30 questões no total (1,25 ponto cada), sem divisão fixa por disciplina; a quantidade aqui é cota proporcional de estudo.';

// questoes e peso: 50 questões de Conhecimentos Gerais + 30 de Conhecimentos Específicos = 80 questões × 1,25 pt = 100 pontos.
// topicos: [id, título, escopo (texto do edital), 'normativo' quando depende de lei que muda].
export const DISCIPLINAS = [
  { id: 'PORT', sigla: 'PT', nome: 'Língua Portuguesa', grupo: 'Gerais', questoes: 15, peso: 1.25, topicos: [
    ['PORT-01', 'Compreensão e tipologia textual', '1. Compreensão e interpretação de textos. 2. Tipologia textual e gêneros textuais.'],
    ['PORT-02', 'Significação das palavras', '11. Significação das palavras (sinonímia, antonímia, sentido no contexto e modos verbais).'],
    ['PORT-03', 'Classes de palavras', '5. Classes de palavras (variáveis, invariáveis e formação).'],
    ['PORT-04', 'Sintaxe, concordância e regência', '7. Sintaxe da oração e do período. 9. Concordância nominal e verbal. 10. Regência nominal e verbal.'],
    ['PORT-05', 'Ortografia, acentuação, crase e pontuação', '3. Ortografia oficial. 4. Acentuação gráfica. 6. Uso do sinal indicativo de crase. 8. Pontuação.'],
    ['PORT-06', 'Reescrita e coesão textual', 'Reescrita de frases e parágrafos, paralelismo sintático, coesão e variação linguística.'],
  ], notas: [NOTA_GERAIS] },

  { id: 'HIST', sigla: 'HI', nome: 'História do Brasil', grupo: 'Gerais', questoes: 7, peso: 1.25, topicos: [
    ['HIST-01', 'Descobrimento e Brasil Colônia', '1. Descobrimento do Brasil (1500). 2. Brasil Colônia (1530–1815): Capitanias Hereditárias, Economia, Extrativismo Vegetal e Mineral, Pecuária, Escravidão, Organização Político-Administrativa, Expansão Territorial.'],
    ['HIST-02', 'Independência e Império', '3. Independência do Brasil (1822): Príncipe Regente D. Pedro I, Dia do Fico, Reconhecimento. 4. Primeiro Reinado (1822–1831). 5. Segundo Reinado.'],
    ['HIST-03', 'República: 1889 à atualidade', '6. Primeira República (1889–1930): Governo Provisório, Constituinte, Deodoro, Política dos Governadores, Coronelismo, Tenentismo, Coluna Prestes, Revolta da Armada. 7. Revolução de 1930. 8. Era Vargas (1930–1945). 9. Presidentes do Brasil de 1964 à atualidade.'],
    ['HIST-04', 'História da Bahia e revoltas baianas', '10. História da Bahia. 11. Independência da Bahia. 12. Revolta de Canudos. 13. Revolta dos Malês. 14. Conjuração Baiana. 15. Sabinada.'],
  ], notas: [NOTA_GERAIS] },

  { id: 'GEOG', sigla: 'GE', nome: 'Geografia do Brasil', grupo: 'Gerais', questoes: 6, peso: 1.25, topicos: [
    ['GEOG-01', 'Relevo, clima e meio ambiente', '1. Relevo brasileiro. 4. Problemas Ambientais. 5. Clima: pressão atmosférica, umidade, temperatura, fatores climáticos, mudanças climáticas e consequências.'],
    ['GEOG-02', 'Urbanização e matriz energética', '2. Urbanização: crescimento urbano, problemas estruturais, contingente populacional brasileiro. 3. Fontes de energia na matriz brasileira: eólica, hidráulica, biomassa, solar e marés.'],
    ['GEOG-03', 'Geografia da Bahia', '6. Geografia da Bahia: aspectos políticos, físicos, econômicos, sociais e culturais.'],
  ], notas: [NOTA_GERAIS] },

  { id: 'MAT', sigla: 'MT', nome: 'Matemática', grupo: 'Gerais', questoes: 10, peso: 1.25, topicos: [
    ['MAT-01', 'Conjuntos numéricos e sequências', '1. Conjuntos numéricos: Naturais, Inteiros, Racionais, Reais e Complexos (formas algébrica e trigonométrica). Operações, propriedades e aplicações. Sequências numéricas, PA e PG.'],
    ['MAT-02', 'Álgebra, polinômios e funções', '2. Álgebra: expressões algébricas, polinômios, equações polinomiais e inequações. 3. Funções: generalidades, 1º grau, 2º grau, modular, exponencial e logarítmica, gráficos e propriedades.'],
    ['MAT-03', 'Sistemas lineares, matrizes e determinantes', '4. Sistemas lineares, Matrizes e Determinantes: propriedades e aplicações.'],
    ['MAT-04', 'Análise combinatória e probabilidade', '5. Análise Combinatória: Arranjos, Permutações e Combinações simples, Binômio de Newton e Probabilidade em espaços amostrais finitos.'],
    ['MAT-05', 'Geometria e trigonometria', '6. Geometria e Medidas: plana (congruência, semelhança, perímetro, área), espacial (prisma, pirâmide, cilindro, cone, esfera) e analítica (retas, circunferência, distâncias). 7. Trigonometria: razões, funções, transformações e equações.'],
  ], notas: [NOTA_GERAIS] },

  { id: 'ATUA', sigla: 'AT', nome: 'Atualidades', grupo: 'Gerais', questoes: 6, peso: 1.25, topicos: [
    ['ATUA-01', 'Globalização e seus efeitos', '1. Globalização: conceitos, efeitos e implicações sociais, econômicas, políticas e culturais.'],
    ['ATUA-02', 'Multiculturalidade e diversidade', '2. Multiculturalidade, Pluralidade e Diversidade Cultural.'],
    ['ATUA-03', 'Tecnologias de Informação e Comunicação', '3. Tecnologias de Informação e Comunicação: conceitos, efeitos e implicações sociais, econômicas, políticas e culturais.'],
  ], notas: [NOTA_GERAIS] },

  { id: 'INFO', sigla: 'IN', nome: 'Informática', grupo: 'Gerais', questoes: 6, peso: 1.25, topicos: [
    ['INFO-01', 'Suítes de escritório (Office e LibreOffice)', '1. Aplicativos para edição de textos (Word, Writer), planilhas (Excel, Calc) e apresentações (PowerPoint, Impress); Microsoft Office e LibreOffice.'],
    ['INFO-02', 'Sistemas operacionais, arquivos e atalhos', '2. Windows 7, Windows 10 e Linux. 3. Organização e gerenciamento de informações, arquivos, pastas e programas. 4. Atalhos de teclado, ícones, área de trabalho e lixeira.'],
    ['INFO-03', 'Internet, intranet, e-mail e nuvem', '5. Conceitos, ferramentas e procedimentos associados à Internet e intranet. 6. Correio eletrônico. 7. Computação em nuvem.'],
  ], notas: [NOTA_GERAIS] },

  { id: 'DCON', sigla: 'DC', nome: 'Direito Constitucional', grupo: 'Específicos', questoes: 5, peso: 1.25, topicos: [
    ['DCON-01', 'Princípios e direitos fundamentais', '1.1 Dos princípios fundamentais e 1.2 Dos Direitos e garantias fundamentais (CF/88). 2.1 e 2.2 Constituição do Estado da Bahia.', 'normativo'],
    ['DCON-02', 'Organização do Estado e Administração Pública', '1.3 Da organização do Estado e 1.4 Da Administração Pública (CF/88).', 'normativo'],
    ['DCON-03', 'Militares dos Estados e Segurança Pública', '1.5 Dos militares dos Estados, do DF e dos Territórios e 1.6 Da Segurança Pública (CF/88). 2.3 Dos Servidores Públicos Militares e 2.4 Da Segurança Pública (CE/BA).', 'normativo'],
  ], notas: [NOTA_ESPEC] },

  { id: 'DHUM', sigla: 'DH', nome: 'Direitos Humanos', grupo: 'Específicos', questoes: 5, peso: 1.25, topicos: [
    ['DHUM-01', 'Declaração Universal dos Direitos Humanos', '1. A Declaração Universal dos Direitos Humanos/1948.', 'normativo'],
    ['DHUM-02', 'Pacto de São José e PIDESC', '2. Convenção Americana sobre Direitos Humanos/1969 (Pacto de São José da Costa Rica, arts. 1º ao 32). 3. Pacto Internacional dos Direitos Econômicos, Sociais e Culturais (arts. 1º ao 15).', 'normativo'],
    ['DHUM-03', 'Declaração de Pequim sobre as Mulheres', '4. Declaração de Pequim adotada pela Quarta Conferência Mundial sobre as Mulheres: Ação para Igualdade, Desenvolvimento e Paz.', 'normativo'],
  ], notas: [NOTA_ESPEC] },

  { id: 'DADM', sigla: 'DA', nome: 'Direito Administrativo', grupo: 'Específicos', questoes: 5, peso: 1.25, topicos: [
    ['DADM-01', 'Administração Pública, princípios e servidores', '1. Administração Pública. 2. Princípios fundamentais da administração pública. 4. Servidores públicos: cargo, emprego e função públicos.', 'normativo'],
    ['DADM-02', 'Poderes e deveres administrativos', '3. Poderes e deveres dos administradores públicos: uso e abuso do poder, poderes vinculado, discricionário, hierárquico, disciplinar, regulamentar e poder de polícia.', 'normativo'],
    ['DADM-03', 'Estatuto dos Policiais Militares da Bahia', '5. Regime jurídico do militar estadual: Estatuto dos Policiais Militares do Estado da Bahia (Lei estadual nº 7.990/2001 — arts. 1º ao 59).', 'normativo'],
  ], notas: [NOTA_ESPEC] },

  { id: 'DPEN', sigla: 'DP', nome: 'Direito Penal', grupo: 'Específicos', questoes: 5, peso: 1.25, topicos: [
    ['DPEN-01', 'Teoria do crime e contravenção', '1 e 2. Do crime: elementos, consumação e tentativa, desistência voluntária, arrependimento eficaz e posterior, crime impossível, excludentes de ilicitude e culpabilidade. 3. Contravenção.', 'normativo'],
    ['DPEN-02', 'Crimes contra a vida e a liberdade pessoal', '4. Crimes contra a vida (homicídio, lesão corporal, rixa). 5. Crimes contra a liberdade pessoal (constrangimento ilegal, ameaça, perseguição, sequestro e cárcere privado).', 'normativo'],
    ['DPEN-03', 'Crimes contra o patrimônio e dignidade sexual', '6. Crimes contra o patrimônio (furto, roubo, extorsão, apropriação indébita, receptação). 7. Crimes contra a dignidade sexual (estupro, importunação sexual, assédio sexual).', 'normativo'],
    ['DPEN-04', 'Corrupção e Crimes de Tortura', '8. Corrupção ativa. 9. Corrupção passiva. 10. Lei nº 9.455/1997 (Crimes de tortura).', 'normativo'],
  ], notas: [NOTA_ESPEC] },

  { id: 'IGUA', sigla: 'IG', nome: 'Igualdade Racial e de Gênero', grupo: 'Específicos', questoes: 5, peso: 1.25, topicos: [
    ['IGUA-01', 'Igualdade constitucional e Estatuto da Igualdade Racial', '1. CF/88 (arts. 1º, 3º, 4º e 5º). 2. Constituição da Bahia (Cap. XXIII "Do Negro"). 3. Lei nº 12.288/2010 (Estatuto da Igualdade Racial). 12. Lei Est. nº 10.549/2006 (SEPROMI). 13. Lei nº 10.678/2003 (SEPPIR).', 'normativo'],
    ['IGUA-02', 'Crimes de racismo, injúria e convenções', '4. Lei nº 7.716/1989 e Lei nº 9.459/1997. 5. Decreto nº 65.810/1969 (Convenção contra discriminação racial). 8. Código Penal (art. 140). 9. Lei nº 9.455/1997. 11. Lei Caó (Lei nº 7.437/1985).', 'normativo'],
    ['IGUA-03', 'Igualdade de gênero e Lei Maria da Penha', '6. Decreto nº 4.377/2002 (Convenção sobre eliminação de discriminação contra a mulher – CEDAW). 7. Lei nº 11.340/2006 (Lei Maria da Penha).', 'normativo'],
  ], notas: [NOTA_ESPEC] },

  { id: 'DPM', sigla: 'PM', nome: 'Direito Penal Militar', grupo: 'Específicos', questoes: 5, peso: 1.25, topicos: [
    ['DPM-01', 'Crimes contra a autoridade ou disciplina militar', '1. Motim, revolta, conspiração, aliciação. 2. Violência contra superior ou militar de serviço. 3. Desrespeito a superior. 4. Recusa de obediência. 5. Reunião ilícita. 6. Publicação ou crítica indevida. 7. Resistência.', 'normativo'],
    ['DPM-02', 'Crimes contra o serviço e o dever militar', '8. Deserção, abandono de posto, descumprimento de missão, embriaguez em serviço, dormir em serviço.', 'normativo'],
    ['DPM-03', 'Crimes contra a Administração Militar e prevaricação', '9. Desacato a superior, desacato a militar, desobediência, peculato, peculato-furto, concussão. 10. Prevaricação.', 'normativo'],
  ], notas: [NOTA_ESPEC] },
].map((d) => ({
  ...d,
  topicos: d.topicos.map(([id, titulo, escopo, flag]) => ({ id, titulo, escopo, alertaNormativo: flag === 'normativo' })),
}));

const EXTRAS = [];
export function registrarDisciplinasExtras(lista) {
  for (const d of lista) if (!EXTRAS.some((x) => x.id === d.id)) EXTRAS.push(d);
}
export function disciplina(id) { return DISCIPLINAS.find((d) => d.id === id) || EXTRAS.find((d) => d.id === id); }
export function topico(id) {
  for (const d of [...DISCIPLINAS, ...EXTRAS]) { const t = d.topicos.find((x) => x.id === id); if (t) return { ...t, disciplina: d }; }
  return null;
}

// Ordem sugerida para começar (pedagógica, não é previsão de incidência).
export const SEQUENCIA_INICIAL = [
  ['PORT-01', 'DCON-01', 'MAT-01'],
  ['PORT-02', 'DADM-01', 'HIST-01'],
  ['PORT-03', 'DPEN-01', 'INFO-01'],
  ['PORT-04', 'DPM-01', 'DHUM-01'],
  ['PORT-05', 'IGUA-01', 'GEOG-01'],
  ['PORT-06', 'DADM-03', 'ATUA-01'],
];
