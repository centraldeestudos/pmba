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
