// Microlições adicionais e propostas discursivas da Central PMBA.
// Os exemplos de banco de dados do kit inicial foram removidos por não constarem no edital PMBA.
// O conteúdo principal de aulas e questões fica em src/data/aulas.js (aulas-*-lote.js).

export const LICOES = [];
export const QUESTOES = [];
export const DISCURSIVAS = [
  {
    id: 'disc-pmba-01',
    topico: 'PORT-01',
    skill: 'redacao-pmba',
    titulo: 'Segurança pública, cidadania e tecnologia no policiamento comunitário',
    status: 'disponivel',
    autoria: {
      tipo: 'autoral',
      autor: 'Antigravity (assistente de IA)',
      revisaoTecnica: 'Autor, conferido contra o Cap. 10 do Edital SAEB/05/2022 em 08/12/2026',
      validacaoHumana: null,
      edital: 'edital-pmba',
      topico: 'PORT-01',
      versao: 1,
    },
    enunciado: 'A partir das transformações tecnológicas e dos desafios urbanos contemporâneos, redija um texto dissertativo-argumentativo (entre 20 e 30 linhas) sobre o tema: "O equilíbrio entre o uso de tecnologias de monitoramento e o respeito aos direitos fundamentais na segurança pública".',
    limiteLinhas: 30,
    rubrica: [
      { id: 'conteudo', nome: 'Conteúdo', max: 40, itens: [
        'Tese clara articulando eficiência policial e limites constitucionais.',
        'Argumentação consistente com base em direitos fundamentais e segurança pública (arts. 5º e 144 da CF/88).',
        'Ausência de tangenciamento ou fuga ao tema.',
      ] },
      { id: 'estrutura', nome: 'Estrutura', max: 30, itens: [
        'Respeito ao texto dissertativo-argumentativo (introdução, desenvolvimento e conclusão).',
        'Progressão textual clara e uso adequado de elementos de coesão entre parágrafos.',
        'Respeito ao limite de 20 a 30 linhas.',
      ] },
      { id: 'expressao', nome: 'Expressão', max: 30, itens: [
        'Domínio da norma culta formal, concordância e regência.',
        'Pontuação, acentuação e ortografia conforme o Acordo Ortográfico vigente.',
      ] },
    ],
    modelo: 'A incorporação de tecnologias de monitoramento, como câmeras corporais e sistemas inteligentes de videovigilância, tem transformado a segurança pública contemporânea. Embora esses recursos ampliem a capacidade preventiva do Estado, seu uso legítimo exige equilíbrio rigoroso com os direitos fundamentais assegurados pela Constituição Federal.\n\nPor um lado, a tecnologia fortalece o policiamento ostensivo e a transparência institucional. Câmeras operacionais e análises georreferenciadas auxiliam na alocação eficiente das guarnições, reduzem conflitos e produzem registros objetivos que protegem tanto o cidadão quanto o próprio policial militar no exercício do dever legal.\n\nPor outro lado, a coleta irrestrita de imagens e dados biométricos sem controle legal pode ameaçar a privacidade, a presunção de inocência e a igualdade. Por isso, a atuação estatal deve observar a Lei Geral de Proteção de Dados, a finalidade pública estrita e a fiscalização independente, evitando vieses discriminatórios ou vigilância arbitrária.\n\nConclui-se que a modernização da segurança pública não se opõe aos direitos humanos; ao contrário, consolida-se quando ferramentas tecnológicas operam sob legalidade, transparência e respeito à dignidade da pessoa humana.',
  },
  {
    id: 'disc-pmba-02',
    topico: 'IGUA-01',
    skill: 'redacao-pmba',
    titulo: 'Igualdade racial, respeito à diversidade e atuação das instituições públicas',
    status: 'disponivel',
    autoria: {
      tipo: 'autoral',
      autor: 'Antigravity (assistente de IA)',
      revisaoTecnica: 'Autor, conferido contra o Cap. 10 do Edital SAEB/05/2022 em 18/12/2026',
      validacaoHumana: null,
      edital: 'edital-pmba',
      topico: 'IGUA-01',
      versao: 1,
    },
    enunciado: 'Considerando a formação plural da sociedade brasileira e o papel do Estado democrático de direito, redija um texto dissertativo-argumentativo (20 a 30 linhas) sobre o tema: "O enfrentamento ao racismo e a valorização da diversidade como dever das instituições públicas".',
    limiteLinhas: 30,
    rubrica: [
      { id: 'conteudo', nome: 'Conteúdo', max: 40, itens: [
        'Posicionamento claro sobre igualdade racial e papel das instituições públicas.',
        'Fundamentação coerente (CF/88, Estatuto da Igualdade Racial, Constituição da Bahia ou Lei 7.716/89).',
        'Ausência de tangenciamento ou fuga ao tema.',
      ] },
      { id: 'estrutura', nome: 'Estrutura', max: 30, itens: [
        'Estrutura dissertativo-argumentativa equilibrada (introdução, desenvolvimento, conclusão).',
        'Coesão e progressão lógica entre parágrafos.',
        'Extensão entre 20 e 30 linhas.',
      ] },
      { id: 'expressao', nome: 'Expressão', max: 30, itens: [
        'Domínio da norma culta formal, concordância, regência e precisão vocabular.',
        'Pontuação e ortografia adequadas ao Acordo Ortográfico.',
      ] },
    ],
    modelo: 'Embora a Constituição Federal de 1988 estabeleça a igualdade sem preconceitos como objetivo fundamental da República, o racismo estrutural ainda produz desigualdades concretas no Brasil. Nesse cenário, o combate à discriminação racial e a valorização da diversidade não constituem escolhas opcionais, mas deveres permanentes das instituições públicas.\n\nNo plano normativo, o Estado brasileiro dispõe de instrumentos sólidos, como a criminalização imprescritível do racismo (art. 5º, XLII, da CF/88) e o Estatuto da Igualdade Racial. Na Bahia, a Constituição Estadual reforça esse compromisso ao reconhecer a sociedade plurirracial e prever o ensino da história africana e afro-brasileira.\n\nContudo, a efetividade dessas leis depende da prática cotidiana dos agentes públicos. Na educação, na saúde e na segurança pública, a formação continuada, o atendimento impessoal e a responsabilização de condutas discriminatórias são essenciais para garantir confiança social e cidadania plena a todas as pessoas.\n\nPortanto, enfrentar o racismo exige alinhar legislação rigorosa, políticas públicas de igualdade de oportunidades e postura ética inegociável do Estado, consolidando uma sociedade efetivamente justa e democrática.',
  },
  {
    id: 'disc-pmba-03',
    topico: 'ATUA-03',
    skill: 'redacao-pmba',
    titulo: 'Desinformação digital e impactos na convivência democrática',
    status: 'disponivel',
    autoria: {
      tipo: 'autoral',
      autor: 'Antigravity (assistente de IA)',
      revisaoTecnica: 'Autor, conferido contra o Cap. 10 do Edital SAEB/05/2022 em 18/12/2026',
      validacaoHumana: null,
      edital: 'edital-pmba',
      topico: 'ATUA-03',
      versao: 1,
    },
    enunciado: 'Com a expansão das redes sociais e dos aplicativos de mensagens, notícias falsas circulam em velocidade inédita. Redija um texto dissertativo-argumentativo (20 a 30 linhas) sobre o tema: "Desafios para combater a desinformação na era digital sem restringir a liberdade de expressão".',
    limiteLinhas: 30,
    rubrica: [
      { id: 'conteudo', nome: 'Conteúdo', max: 40, itens: [
        'Tese equilibrada entre combate à desinformação e preservação da liberdade de expressão.',
        'Argumentos consistentes sobre educação midiática, responsabilidade civil/penal e transparência.',
        'Abordagem completa e crítica do tema.',
      ] },
      { id: 'estrutura', nome: 'Estrutura', max: 30, itens: [
        'Gênero dissertativo-argumentativo respeitado.',
        'Encadeamento claro de ideias e conectivos adequados.',
        'Respeito ao limite de 20 a 30 linhas.',
      ] },
      { id: 'expressao', nome: 'Expressão', max: 30, itens: [
        'Clareza, concisão e domínio da norma culta formal.',
        'Correção gramatical, pontuação e acentuação.',
      ] },
    ],
    modelo: 'As tecnologias de informação e comunicação democratizaram o acesso à palavra pública, mas também ampliaram o alcance da desinformação. Enfrentar a circulação deliberada de conteúdos falsos sem comprometer a liberdade de expressão representa um dos maiores desafios das democracias contemporâneas.\n\nA disseminação de boatos prejudica a ordem pública, alimenta golpes virtuais, compromete campanhas de saúde e pode até gerar episódios de violência física contra inocentes. Nesse contexto, a liberdade de expressão não se confunde com salvo-conduto para crimes contra a honra ou fraudes, já que o ordenamento jurídico prevê responsabilização posterior por abusos.\n\nPara lidar com o problema de forma proporcional, medidas de censura prévia são inadequadas. O caminho mais eficaz combina educação midiática desde a escola — formando cidadãos capazes de checar fontes —, transparência das plataformas digitais e comunicação oficial ágil e confiável pelos órgãos públicos.\n\nAssim, combater a desinformação de maneira legítima fortalece, em vez de enfraquecer, o debate público livre, assegurando que as decisões individuais e coletivas se apoiem em fatos verificáveis.',
  },
];

export function licao(id) { return LICOES.find((l) => l.id === id); }

// Lições sem microetapas próprias viram "uma ideia por tela" automaticamente.
export function etapasDa(l) {
  if (l.etapas) return l.etapas;
  return [
    ...l.explicacao.map((p, i) => ({ tipo: 'conceito', eyebrow: `Ideia ${i + 1} de ${l.explicacao.length}`, titulo: l.titulosIdeias?.[i], texto: [p] })),
    { tipo: 'analogia' }, { tipo: 'exemplo' },
    { tipo: 'questao', papel: 'tentativa' }, { tipo: 'questao', papel: 'aplicacao' },
  ];
}
export function questao(id) { return QUESTOES.find((q) => q.id === id); }
export function questoesDaSkill(skill) { return QUESTOES.filter((q) => q.skill === skill); }
export function discursiva(id) { return DISCURSIVAS.find((d) => d.id === id); }
