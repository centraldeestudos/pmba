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
    criterios: [
      'Conteúdo (até 40 pts): clareza da tese, análise crítica, consistência dos argumentos e coerência.',
      'Estrutura (até 30 pts): respeito ao texto dissertativo-argumentativo, progressão textual e coesão entre parágrafos.',
      'Expressão (até 30 pts): domínio da norma culta formal, concordância, regência, pontuação e acentuação (Acordo Ortográfico).',
    ],
    pontosEsperados: [
      'Tese clara articulando eficiência policial (câmeras, dados, prevenção) e limites constitucionais (privacidade, dignidade humana).',
      'Desenvolvimento com ao menos dois argumentos bem fundamentados (ex.: art. 144 da CF/88, direitos fundamentais do art. 5º).',
      'Conclusão coerente que retome a tese sem fugir do tema e respeite o limite de 20 a 30 linhas.',
    ],
  },
];
