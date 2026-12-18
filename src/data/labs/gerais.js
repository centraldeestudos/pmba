// Laboratórios interativos — Conhecimentos Gerais PMBA (PORT-05, HIST, GEOG, MAT, ATUA, INFO).
const cls = (titulo, instrucao, categorias, itens) => [{ tipo: 'classificar', titulo, instrucao, categorias, itens }];

export const LABS_GERAIS = {
  'port-05-ortografia-crase': cls('Crase: certa ou errada?', 'Julgue o emprego do sinal indicativo de crase em cada frase.', [['ok', 'Correta'], ['x', 'Incorreta']], [
    ['A guarnição chegou **à** delegacia.', 'ok', 'Quem chega, chega a + a delegacia (ao batalhão).'],
    ['O plantão começa **à** partir das 7h.', 'x', 'Nunca se usa crase antes de verbo (partir).'],
    ['Fizeram a ronda **à** pé pelo centro.', 'x', '“Pé” é palavra masculina; não ocorre crase.'],
    ['A formatura será **às** 9 horas.', 'ok', 'Crase obrigatória antes de horas exatas.'],
    ['Referiu-se **à** normas antigas.', 'x', '“a” singular antes de palavra feminina plural não leva crase.'],
  ]),

  'hist-01-colonia': cls('Período e marco colonial', 'Relacione cada fato à estrutura ou tratado correspondente.', [['adm', 'Administração'], ['eco', 'Economia'], ['lim', 'Limites']], [
    ['Capitanias Hereditárias (1534)', 'adm', 'Primeiro modelo de divisão administrativa da colônia.'],
    ['Governo-Geral em Salvador (1549)', 'adm', 'Centralizou defesa, justiça e arrecadação.'],
    ['Extrativismo do pau-brasil (1500–1530)', 'eco', 'Atividade predominante no período pré-colonial.'],
    ['Mineração de ouro no século XVIII', 'eco', 'Interiorizou a economia e levou a capital ao Rio (1763).'],
    ['Tratado de Madri (1750 — uti possidetis)', 'lim', 'Reconheceu a posse efetiva além de Tordesilhas.'],
  ]),

  'hist-02-imperio': [{ tipo: 'ordenar', titulo: 'Linha do tempo da abolição e do Império', instrucao: 'Coloque os marcos históricos do Brasil Império em ordem cronológica.', passos: [
    'Dia do Fico e Independência do Brasil (1822)',
    'Constituição outorgada com Poder Moderador (1824)',
    'Lei Eusébio de Queirós — fim do tráfico negreiro (1850)',
    'Lei do Ventre Livre (1871)',
    'Lei Áurea — abolição da escravidão (1888)',
  ] }],

  'hist-03-republica': cls('Qual fase republicana?', 'Associe cada acontecimento ao período da República brasileira.', [['1r', 'Primeira República'], ['ev', 'Era Vargas'], ['nr', 'Nova República']], [
    ['Política dos Governadores e coronelismo', '1r', 'Engrenagem oligárquica da Primeira República (1889–1930).'],
    ['Tenentismo e Coluna Prestes', '1r', 'Movimento de jovens oficiais nos anos 1920.'],
    ['Criação da CLT (1943) no Estado Novo', 'ev', 'Consolidação das leis trabalhistas na Era Vargas.'],
    ['Promulgação da Constituição de 1988', 'nr', 'Marco da redemocratização no governo José Sarney.'],
    ['Lançamento do Plano Real (1994)', 'nr', 'Ocorreu no governo Itamar Franco.'],
  ]),

  'hist-04-bahia': cls('Identifique a revolta baiana', 'Associe cada descrição ao movimento histórico da Bahia.', [['conj', 'Conjuração (1798)'], ['ind', '2 de Julho (1823)'], ['mal', 'Malês (1835)'], ['sab', 'Sabinada (1837)'], ['can', 'Canudos (1896)']], [
    ['Popular (alfaiates, soldados), pedia República e abolição', 'conj', 'Conjuração Baiana ou Revolta dos Alfaiates (1798).'],
    ['Expulsão das tropas de Madeira de Melo de Salvador', 'ind', 'Consolidação da Independência da Bahia em 1823.'],
    ['Levante urbano de africanos muçulmanos em Salvador', 'mal', 'Revolta dos Malês, em janeiro de 1835.'],
    ['República Baiana provisória até a maioridade de D. Pedro II', 'sab', 'Sabinada (1837–1838), liderada por Francisco Sabino.'],
    ['Arraial de Belo Monte liderado por Antônio Conselheiro', 'can', 'Guerra de Canudos, no sertão baiano (1896–1897).'],
  ]),

  'geog-01-fisica': cls('Relevo e clima do Brasil', 'Classifique cada fenômeno geográfico corretamente.', [['rel', 'Relevo'], ['cli', 'Clima'], ['amb', 'Problema ambiental']], [
    ['Planalto: predomínio de erosão', 'rel', 'Na classificação de Jurandyr Ross, planaltos sofrem mais erosão.'],
    ['Planície: predomínio de sedimentação', 'rel', 'Superfícies onde se acumulam sedimentos (ex.: Pantanal).'],
    ['Vento sopra da alta para a baixa pressão', 'cli', 'Princípio básico da circulação atmosférica.'],
    ['Ilha de calor nos centros urbanos', 'amb', 'Asfalto, concreto e pouca vegetação elevam a temperatura.'],
    ['Assoreamento do leito dos rios', 'amb', 'Acúmulo de sedimentos por desmatamento das margens.'],
  ]),

  'geog-02-urb-energia': cls('Urbanização e matriz energética', 'Separe os conceitos urbanos das fontes de energia renováveis.', [['urb', 'Urbanização'], ['ren', 'Energia renovável']], [
    ['Êxodo rural acelerado pós-1950', 'urb', 'Migração em massa do campo para a cidade.'],
    ['Conurbação entre municípios vizinhos', 'urb', 'Encontro físico das malhas urbanas.'],
    ['Energia eólica (força dos ventos)', 'ren', 'Fonte limpa com forte expansão no Nordeste e na Bahia.'],
    ['Biomassa (bagaço de cana e etanol)', 'ren', 'Energia obtida de matéria orgânica renovável.'],
    ['Energia hidráulica (hidrelétricas)', 'ren', 'Principal fonte da matriz elétrica brasileira.'],
  ]),

  'geog-03-bahia': cls('Mapa rápido da Bahia', 'Relacione cada característica à região ou bioma baiano.', [['lit', 'Litoral / RMS / Sul'], ['ser', 'Sertão / Interior'], ['oes', 'Oeste baiano']], [
    ['Mata Atlântica e maior litoral do Brasil', 'lit', 'Faixa úmida costeira e sul do estado.'],
    ['Polo Industrial de Camaçari', 'lit', 'Localizado na Região Metropolitana de Salvador.'],
    ['Caatinga e clima semiárido', 'ser', 'Predomina no interior e norte sertanejo.'],
    ['Chapada Diamantina (Pico do Barbado)', 'ser', 'Ponto culminante da Bahia e do Nordeste (2.033 m).'],
    ['Cerrado e fronteira agrícola do MATOPIBA', 'oes', 'Barreiras e Luís Eduardo Magalhães lideram em grãos.'],
  ]),

  'mat-01-conjuntos-seq': cls('PA, PG ou Conjunto numérico?', 'Identifique a classificação correta de cada expressão.', [['pa', 'PA (soma fixa)'], ['pg', 'PG (multiplica)'], ['conj', 'Conjunto / Complexo']], [
    ['(3, 7, 11, 15, …)', 'pa', 'Razão constante r = +4 (soma).'],
    ['(2, 6, 18, 54, …)', 'pg', 'Razão constante q = 3 (multiplicação).'],
    ['(8, 4, 2, 1, …) converge para 16', 'pg', 'PG infinita com |q| = 1/2 < 1.'],
    ['0,333… pertence aos racionais (ℚ)', 'conj', 'Toda dízima periódica pode ser escrita como fração.'],
    ['i² = -1 e |3 + 4i| = 5', 'conj', 'Propriedades da unidade imaginária e módulo complexo.'],
  ]),

  'mat-02-algebra-funcoes': cls('Qual função está descrita?', 'Associe cada propriedade à função elementar correspondente.', [['af', '1º grau'], ['qd', '2º grau'], ['el', 'Exponencial / Log']], [
    ['Gráfico é uma reta: f(x) = ax + b', 'af', 'Função afim; crescente quando a > 0.'],
    ['Parábola com máximo quando a < 0', 'qd', 'Vértice dado por xᵥ = -b/(2a).'],
    ['log₂ 8 = 3 pois 2³ = 8', 'el', 'Logaritmo e exponencial são funções inversas.'],
    ['log(A·B) = log A + log B', 'el', 'Propriedade do logaritmo do produto.'],
    ['Raízes dadas pela fórmula de Bhaskara', 'qd', 'Usa Δ = b² - 4ac.'],
  ]),

  'mat-03-matrizes-sistemas': cls('Classifique o sistema linear', 'Associe o determinante e a geometria à classificação do sistema.', [['spd', 'SPD (1 solução)'], ['spi', 'SPI (infinitas)'], ['si', 'SI (nenhuma)']], [
    ['Determinante principal D ≠ 0', 'spd', 'Pela Regra de Cramer, garante solução única.'],
    ['Duas retas que se cruzam em um único ponto', 'spd', 'Sistema possível e determinado.'],
    ['Duas retas coincidentes (D = 0)', 'spi', 'Sistema possível e indeterminado.'],
    ['Duas retas paralelas distintas (D = 0)', 'si', 'Sistema impossível, sem interseção.'],
  ]),

  'mat-04-combinatoria-prob': cls('A ordem importa?', 'Decida se cada problema pede Permutação, Arranjo ou Combinação.', [['perm', 'Permutação'], ['arr', 'Arranjo / PFC'], ['comb', 'Combinação']], [
    ['Escolher 3 soldados para ronda sem cargos', 'comb', 'Ordem não importa → Combinação Cₙ,ₚ.'],
    ['Escolher motorista e comandante entre 6 policiais', 'arr', 'Cargos distintos: a ordem importa → Arranjo.'],
    ['Calcular anagramas da palavra BAHIA', 'perm', 'Usa todas as letras (com repetição: 5!/2!).'],
    ['Formar comissão de 2 pessoas entre 10', 'comb', 'Comissão sem hierarquia não depende da ordem.'],
  ]),

  'mat-05-geom-trig': cls('Fórmula de área, volume ou trigonometria', 'Relacione cada expressão ao conceito correto.', [['vol', 'Volume espacial'], ['an', 'Analítica'], ['tr', 'Trigonometria']], [
    ['V = A_base · h (prisma e cilindro)', 'vol', 'Sólidos retos sem ponta.'],
    ['V = (A_base · h) / 3 (pirâmide e cone)', 'vol', 'Sólidos com ponta dividem por 3.'],
    ['d = √[(x₂-x₁)² + (y₂-y₁)²]', 'an', 'Distância entre dois pontos no plano cartesiano.'],
    ['sen²θ + cos²θ = 1', 'tr', 'Relação fundamental da trigonometria.'],
    ['tg 45° = 1 e sen 30° = 1/2', 'tr', 'Valores dos ângulos notáveis.'],
  ]),

  'atua-01-globalizacao': cls('Verdadeiro ou falso sobre globalização?', 'Separe afirmações corretas de mitos comuns em provas.', [['v', 'Correto'], ['f', 'Mito / Incorreto']], [
    ['Integra fluxos de capitais, bens e dados via TICs', 'v', 'Transportes e telecomunicações impulsionam o processo.'],
    ['Produz efeitos assimétricos entre países', 'v', 'A integração convive com desigualdades econômicas.'],
    ['Eliminou completamente os Estados nacionais', 'f', 'Os Estados continuam centrais na política e fronteiras.'],
    ['Acabou com todas as culturas locais', 'f', 'Há tensão entre homogeneização e valorização local.'],
  ]),

  'atua-02-diversidade': cls('Conceitos de diversidade cultural', 'Identifique o conceito descrito em cada frase.', [['etn', 'Etnocentrismo'], ['int', 'Interculturalidade'], ['lim', 'Limite legal']], [
    ['Julgar outras culturas tomando a própria como superior', 'etn', 'Raiz de preconceito, racismo e xenofobia.'],
    ['Diálogo e troca igualitária entre diferentes culturas', 'int', 'Vai além da simples coexistência.'],
    ['Não pode invocar cultura para violar direitos humanos', 'lim', 'Regra do art. 4º da Declaração da UNESCO (2001).'],
    ['Aversão ou hostilidade contra estrangeiros', 'etn', 'Xenofobia, ligada à visão etnocêntrica.'],
  ]),

  'atua-03-tics': cls('TICs, leis digitais e cidadania', 'Classifique cada item corretamente.', [['lei', 'Legislação digital'], ['des', 'Desafio / Risco'], ['op', 'Oportunidade']], [
    ['LGPD (Lei nº 13.709/2018) — proteção de dados', 'lei', 'Regula o tratamento de dados pessoais no Brasil.'],
    ['Marco Civil da Internet (Lei nº 12.965/2014)', 'lei', 'Princípios, direitos e deveres no uso da internet.'],
    ['Exclusão digital e desinformação (fake news)', 'des', 'Exigem infraestrutura equitativa e letramento digital.'],
    ['Governo digital e transparência de serviços', 'op', 'Facilita acesso do cidadão a documentos e informações.'],
  ]),

  'info-01-escritorio': cls('Office e LibreOffice na ponta da língua', 'Associe cada item à categoria correta.', [['ext', 'Extensão LibreOffice'], ['for', 'Fórmula / Referência'], ['ata', 'Atalho']], [
    ['.odt (Writer), .ods (Calc), .odp (Impress)', 'ext', 'Padrão OpenDocument da suíte LibreOffice.'],
    ['=SOMA(A1:A5) soma de A1 até A5', 'for', 'Dois-pontos (:) indica intervalo contínuo.'],
    ['=SOMA(A1;A5) soma apenas A1 e A5', 'for', 'Ponto e vírgula (;) separa células individuais.'],
    ['$B$1 trava coluna e linha ao copiar', 'for', 'Referência absoluta (o cifrão fixa a célula).'],
    ['F5 inicia a apresentação do 1º slide', 'ata', 'Funciona no PowerPoint e no LibreOffice Impress.'],
  ]),

  'info-02-so-arquivos': cls('Windows, Linux e Lixeira', 'Julgue se cada situação acontece no Windows ou no Linux.', [['win', 'Windows'], ['lin', 'Linux']], [
    ['Shift + Delete exclui sem passar pela Lixeira', 'win', 'Exclusão direta no disco local do Windows.'],
    ['Win + L bloqueia a tela; Win + E abre Explorador', 'win', 'Atalhos clássicos do Windows.'],
    ['Estrutura de diretórios parte da raiz “/”', 'lin', 'No Linux não existem letras C: ou D:.'],
    ['Diferencia maiúsculas de minúsculas (case-sensitive)', 'lin', 'No Linux, “Doc.txt” e “doc.txt” são arquivos distintos.'],
  ]),

  'info-03-internet-nuvem': cls('Protocolos de rede, e-mail e nuvem', 'Classifique cada sigla pela sua função.', [['mail', 'E-mail'], ['web', 'Web / Rede'], ['nuv', 'Nuvem']], [
    ['SMTP — envio de mensagens', 'mail', 'Simple Mail Transfer Protocol envia e-mails.'],
    ['IMAP — recebe e sincroniza no servidor', 'mail', 'Mantém a caixa sincronizada entre celular e PC.'],
    ['Cco — cópia oculta', 'mail', 'Esconde os endereços dos demais destinatários.'],
    ['HTTPS — páginas web com criptografia TLS', 'web', 'Protege os dados em trânsito.'],
    ['SaaS — software pronto no navegador', 'nuv', 'Ex.: webmail, editores de texto on-line.'],
  ]),
};
