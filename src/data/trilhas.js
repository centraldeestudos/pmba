// Trilhas de Oficial dentro da Central PMBA (mesmo app /pmba/, mesma chave cde-pmba).
// Reaproveita as aulas e questões da base de Soldado e soma apenas as aulas novas de Oficial.
// Os títulos oficiais com ano ficam aqui apenas para a tela "Sobre e fontes" (nunca nas telas de estudo).
import { DISCIPLINAS, registrarDisciplinasExtras } from './edital.js';
import { AULAS_SAUDE } from './saude/index.js';

const discSoldado = (id) => DISCIPLINAS.find((d) => d.id === id);
const topicosDe = (...ids) => ids.flatMap((id) => discSoldado(id)?.topicos || []);

// Tópicos das especialidades do CFO-Saúde: título e escopo saem da própria aula.
const topicosSaude = (disc) => AULAS_SAUDE.filter((a) => a.disciplina === disc).map((a) => [a.topico, a.titulo, a.objetivo]);
const especialidade = (id, sigla, nome) => ({ id, sigla, nome, grupo: 'Específicos', questoes: 30, peso: 2, topicos: topicosSaude(id), notas: ['Conhecimentos Específicos do CFO-Saúde (30 questões, peso 2). Conteúdo em revisão: falta a conferência de um profissional de saúde.'] });

// Disciplinas exclusivas das trilhas de Oficial (cujos tópicos também são reconhecidos por topico() em edital.js).
export const DISCIPLINAS_OFICIAL_EXTRAS = [
  { id: 'ING', sigla: 'EN', nome: 'Língua Inglesa', grupo: 'Gerais', questoes: 5, peso: 1.25, topicos: [
    ['ING-01', 'Leitura, substantivos, artigos e pronomes', 'Compreensão de textos, falsos cognatos, plural, contáveis/incontáveis, artigos, pronomes e comparativos.'],
    ['ING-02', 'Verbos, modais, voz passiva e condicionais', 'Tempos verbais, modal verbs, voz passiva, conjunções e sentenças condicionais (If-clauses).'],
  ], notas: ['Conteúdo específico para as trilhas CFO-PM e CFO-BM.'] },
  { id: 'CNAT', sigla: 'CN', nome: 'Ciências Naturais', grupo: 'Gerais', questoes: 10, peso: 1.25, topicos: [
    ['CNAT-01', 'Física aplicada (mecânica, calor e eletricidade)', 'Leis de Newton, energia, transferência de calor, hidrostática e circuitos elétricos.'],
    ['CNAT-02', 'Química aplicada (ligações, pH e combustão)', 'Estrutura da matéria, ligações químicas, funções inorgânicas, pH e reações de combustão.'],
    ['CNAT-03', 'Biologia, ecologia e saúde', 'Organização celular, cadeias alimentares, impactos ambientais, vacinas/soros e epidemias/endemias.'],
  ], notas: ['Integra Ciências Humanas e Naturais na trilha CFO-BM.'] },
  { id: 'LSAU', sigla: 'LS', nome: 'Legislação (Saúde Militar)', grupo: 'Gerais', questoes: 10, peso: 1, topicos: [
    ['LSAU-01', 'Proteção Social Militar (BA) e Urgência/Emergência', 'Lei Estadual nº 14.265/2020 (SPSM-BA) e Portaria MS nº 2.048/2002 (Urgência e Emergência).', 'normativo'],
    ['LSAU-02', 'Organização do Corpo de Bombeiros (BA)', 'Lei Estadual nº 14.572/2023: finalidade, competências, estrutura e quadros do CBMBA. Só para os cargos do Corpo de Bombeiros.', 'normativo'],
  ], notas: ['Complementa Estatuto PMBA e CF/88-CE/BA na trilha CFO-Saúde.'] },
  { id: 'CGMED', sigla: 'CM', nome: 'Conhecimentos Gerais da Área Médica', grupo: 'Específicos', questoes: 15, peso: 1, topicos: [
    ['CGMED-01', 'Emergências clínicas e choque', 'Classificação do choque, crise hipertensiva, síndrome coronariana aguda e insuficiência cardíaca.'],
    ['CGMED-02', 'Cirurgia geral, IRAS e saúde pública', 'Resposta ao trauma (REMIT), antibioticoprofilaxia cirúrgica, prevenção de IRAS e princípios do SUS.'],
    ...topicosSaude('CGMED'),
  ], notas: ['Parte comum da área médica no CFO-Saúde.'] },
  { id: 'ODG', sigla: 'OG', nome: 'Conhecimentos Gerais da Área Odontológica', grupo: 'Específicos', questoes: 15, peso: 1, topicos: topicosSaude('ODG'), notas: ['Parte comum da área odontológica no CFO-Saúde.'] },
  especialidade('CLIN', 'CL', 'Clínica Geral'),
  especialidade('UROL', 'UR', 'Urologia'),
  especialidade('GINE', 'GI', 'Ginecologia'),
  especialidade('GAST', 'GA', 'Gastroenterologia'),
  especialidade('DERM', 'DE', 'Dermatologia'),
  especialidade('PSIQ', 'PQ', 'Psiquiatria'),
  especialidade('ENDC', 'EN', 'Endocrinologia'),
  especialidade('OFTA', 'OF', 'Oftalmologia'),
  especialidade('CDEN', 'CD', 'Cirurgião-Dentista'),
  especialidade('EMER', 'ME', 'Medicina de Emergência'),
  especialidade('ODPE', 'OP', 'Odontopediatria'),
  especialidade('ENDT', 'ET', 'Endodontia'),
].map((d) => ({
  ...d,
  topicos: d.topicos.map(([id, titulo, escopo, flag]) => ({ id, titulo, escopo, alertaNormativo: flag === 'normativo' })),
}));

const discExtra = (id) => DISCIPLINAS_OFICIAL_EXTRAS.find((d) => d.id === id);
registrarDisciplinasExtras(DISCIPLINAS_OFICIAL_EXTRAS);

// Cargos do CFO-Saúde (edital SAEB nº 03/2026): cada um tem a sua matéria específica.
export const CARGOS_SAUDE = [
  ['401', 'Clínico Geral', 'PMBA', 5, 'CLIN'], ['402', 'Urologista', 'PMBA', 1, 'UROL'], ['403', 'Ginecologista', 'PMBA', 1, 'GINE'],
  ['404', 'Gastroenterologista', 'PMBA', 1, 'GAST'], ['405', 'Dermatologista', 'PMBA', 1, 'DERM'], ['406', 'Psiquiatra', 'PMBA', 1, 'PSIQ'],
  ['407', 'Endocrinologista', 'PMBA', 1, 'ENDC'], ['408', 'Oftalmologista', 'PMBA', 1, 'OFTA'], ['409', 'Cirurgião-Dentista', 'PMBA', 4, 'CDEN'],
  ['410', 'Medicina de Emergência', 'Bombeiros', 16, 'EMER'], ['411', 'Odontopediatra', 'Bombeiros', 1, 'ODPE'], ['412', 'Endodontista', 'Bombeiros', 1, 'ENDT'],
  ['413', 'Cirurgião-Dentista', 'Bombeiros', 6, 'CDEN'],
].map(([codigo, nome, corporacao, vagas, disc]) => ({ codigo, nome, corporacao, vagas, disc, area: ['CDEN', 'ODPE', 'ENDT'].includes(disc) ? 'ODG' : 'CGMED' }));
export const cargoSaude = (codigo) => CARGOS_SAUDE.find((c) => c.codigo === codigo) || CARGOS_SAUDE[0];

function disciplinasSaude(codigo) {
  const c = cargoSaude(codigo);
  return [
    { ...discSoldado('PORT'), questoes: 15, peso: 1, fontesDisc: ['PORT'] },
    { id: 'LSAU', sigla: 'LS', nome: 'Legislação', grupo: 'Gerais', questoes: 10, peso: 1,
      topicos: [
        ...discSoldado('DADM').topicos.filter((t) => t.id === 'DADM-03'),
        ...discSoldado('DCON').topicos.filter((t) => t.id === 'DCON-03'),
        ...discExtra('LSAU').topicos.filter((t) => t.id !== 'LSAU-02' || c.corporacao === 'Bombeiros'),
      ],
      fontesDisc: ['DADM', 'DCON', 'LSAU'],
      notas: ['Reúne Estatuto PMBA (Lei 7.990/2001), Militares/Segurança Pública (CF/88 e CE/BA), SPSM-BA (Lei 14.265/2020) e Portaria MS 2.048/2002. Nos cargos do Corpo de Bombeiros, soma a Lei 14.572/2023.'] },
    { ...discSoldado('IGUA'), questoes: 10, peso: 1, fontesDisc: ['IGUA'] },
    { ...discExtra(c.area), questoes: 15, peso: 1, fontesDisc: [c.area] },
    { ...discExtra(c.disc), fontesDisc: [c.disc] },
  ];
}

// Mapeia disciplinas virtuais compostas (ex.: CHUM, CHN, DIR) para as disciplinas reais cujas questões/aulas cobrem o assunto.
export const TRILHAS = [
  {
    id: 'cfo-pm',
    nome: 'CFO-PM',
    cargo: 'Oficial PM',
    subtitulo: 'Curso de Formação de Oficiais da Polícia Militar',
    publico: 'Ensino médio · concurso aberto',
    avisoEntrada: null,
    avisoCobertura: null,
    edital: {
      titulo: 'Edital PM/BM nº 001-CG/2024 — Quadro 03 (CFO-PM)',
      banca: 'Universidade do Estado da Bahia (UNEB)',
      publicacao: '2024-11-29',
      resumoProva: '80 questões objetivas (peso 1,25 = 100 pontos) + Redação. Mínimo de 60 pontos e nenhuma disciplina zerada.',
      fonte: 'edital-cfo-pm-bm.pdf (Quadro 03, p. 17; Anexo II)',
    },
    disciplinas: [
      { ...discSoldado('PORT'), questoes: 20, peso: 1.25, fontesDisc: ['PORT'] },
      { ...discExtra('ING'), questoes: 5, peso: 1.25, fontesDisc: ['ING'] },
      { id: 'CHUM', sigla: 'CH', nome: 'Ciências Humanas', grupo: 'Gerais', questoes: 20, peso: 1.25,
        topicos: topicosDe('HIST', 'GEOG', 'ATUA'), fontesDisc: ['HIST', 'GEOG', 'ATUA'],
        notas: ['Reaproveita História do Brasil e da Bahia, Geografia e Atualidades da base de Soldado.'] },
      { ...discSoldado('MAT'), questoes: 10, peso: 1.25, fontesDisc: ['MAT'] },
      { ...discSoldado('INFO'), questoes: 5, peso: 1.25, fontesDisc: ['INFO'] },
      { id: 'DIR', sigla: 'DR', nome: 'Direito', grupo: 'Específicos', questoes: 20, peso: 1.25,
        topicos: topicosDe('DCON', 'DHUM', 'DADM', 'DPEN', 'IGUA', 'DPM'), fontesDisc: ['DCON', 'DHUM', 'DADM', 'DPEN', 'IGUA', 'DPM'],
        notas: ['Reaproveita todas as disciplinas jurídicas da base de Soldado.'] },
    ],
  },
  {
    id: 'cfo-bm',
    nome: 'CFO-BM',
    cargo: 'Oficial Bombeiro',
    subtitulo: 'Curso de Formação de Oficiais do Corpo de Bombeiros Militar',
    publico: 'Ensino médio · concurso aberto',
    avisoEntrada: null,
    avisoCobertura: null,
    edital: {
      titulo: 'Edital PM/BM nº 001-CG/2024 — Quadro 04 (CFO-BM)',
      banca: 'Universidade do Estado da Bahia (UNEB)',
      publicacao: '2024-11-29',
      resumoProva: '80 questões objetivas (peso 1,25 = 100 pontos) + Redação. Mínimo de 60 pontos e nenhuma disciplina zerada.',
      fonte: 'edital-cfo-pm-bm.pdf (Quadro 04, p. 17; Anexo III)',
    },
    disciplinas: [
      { ...discSoldado('PORT'), questoes: 20, peso: 1.25, fontesDisc: ['PORT'] },
      { ...discExtra('ING'), questoes: 5, peso: 1.25, fontesDisc: ['ING'] },
      { id: 'CHN', sigla: 'HN', nome: 'Ciências Humanas e Naturais', grupo: 'Gerais', questoes: 25, peso: 1.25,
        topicos: [...topicosDe('HIST', 'GEOG', 'ATUA'), ...discExtra('CNAT').topicos],
        fontesDisc: ['HIST', 'GEOG', 'ATUA', 'CNAT'],
        notas: ['Combina Humanas (base de Soldado) com Física, Química e Biologia (aulas novas de Ciências Naturais).'] },
      { ...discSoldado('MAT'), questoes: 15, peso: 1.25, fontesDisc: ['MAT'] },
      { ...discSoldado('INFO'), questoes: 5, peso: 1.25, fontesDisc: ['INFO'] },
      { id: 'DIR', sigla: 'DR', nome: 'Direito', grupo: 'Específicos', questoes: 10, peso: 1.25,
        topicos: topicosDe('DCON', 'DHUM', 'DADM', 'DPM', 'IGUA'), fontesDisc: ['DCON', 'DHUM', 'DADM', 'DPM', 'IGUA'],
        notas: ['Reaproveita Constitucional, Direitos Humanos, Administrativo, Penal Militar e Igualdade da base de Soldado.'] },
    ],
  },
  {
    id: 'cfoa',
    nome: 'CFOA',
    cargo: 'Oficial Auxiliar',
    subtitulo: 'Curso de Formação de Oficiais Auxiliares Policiais Militares',
    publico: 'Exclusivo para praças da PMBA',
    avisoEntrada: 'Este processo é só para quem já é praça da PMBA.',
    avisoCobertura: null,
    edital: {
      titulo: 'Edital nº IEP 014/CPCP/2026 (CFOAPM)',
      banca: 'Instituto de Ensino e Pesquisa (IEP / PMBA)',
      publicacao: '2026-03-19',
      resumoProva: '80 questões objetivas (peso 1 = 80 pontos; mínimo 40) + Redação (20 pontos; mínimo 10).',
      fonte: 'edital-cfoa.pdf (Item 4.2–4.8, p. 6–7; Anexo II)',
    },
    disciplinas: [
      { ...discSoldado('PORT'), questoes: 15, peso: 1, fontesDisc: ['PORT'] },
      { ...discSoldado('DCON'), questoes: 10, peso: 1, fontesDisc: ['DCON'] },
      { ...discSoldado('DHUM'), questoes: 10, peso: 1, fontesDisc: ['DHUM'] },
      { ...discSoldado('DADM'), questoes: 10, peso: 1, fontesDisc: ['DADM'] },
      { ...discSoldado('DPEN'), questoes: 10, peso: 1, fontesDisc: ['DPEN'] },
      { ...discSoldado('DPM'), questoes: 10, peso: 1, fontesDisc: ['DPM'] },
      { ...discSoldado('HIST'), questoes: 5, peso: 1, fontesDisc: ['HIST'] },
      { ...discSoldado('GEOG'), questoes: 5, peso: 1, fontesDisc: ['GEOG'] },
      { ...discSoldado('ATUA'), questoes: 5, peso: 1, fontesDisc: ['ATUA'] },
    ],
  },
  {
    id: 'cfo-saude',
    nome: 'CFO-Saúde',
    cargo: '1º Tenente Saúde',
    subtitulo: 'Quadro de Oficiais de Saúde (Médico e Odontólogo)',
    publico: 'Médicos e odontólogos (nível superior)',
    avisoEntrada: null,
    avisoCobertura: 'Escolha o seu cargo. A trilha junta a parte comum do edital (Português, Legislação, Igualdade e Conhecimentos Gerais da área) com os Conhecimentos Específicos da especialidade (30 questões, peso 2). O conteúdo de saúde está em revisão: falta a conferência de um profissional da área.',
    edital: {
      titulo: 'Edital SAEB nº 03/2026 (1º Tenente QOSPM / QOSBM — Saúde)',
      banca: 'Instituto AOCP',
      publicacao: '2026-08-21',
      resumoProva: '80 questões objetivas (50 comuns peso 1 + 30 específicas peso 2; mínimo 70 pontos) + Discursiva.',
      fonte: 'edital-cfo-saude.pdf (Anexo I — Conteúdo Programático)',
    },
    disciplinas: disciplinasSaude('401'),
  },
];

export function trilhaPorId(id) {
  return TRILHAS.find((t) => t.id === id) || null;
}

export function disciplinasDaTrilha(trilhaId, cargo) {
  if (trilhaId === 'cfo-saude' && cargo) return disciplinasSaude(cargo);
  const t = trilhaPorId(trilhaId);
  return t ? t.disciplinas : DISCIPLINAS;
}
