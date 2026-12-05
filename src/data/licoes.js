// Microlições de exemplo (Informática · banco de dados). Troque pelo conteúdo do seu edital.
// Estado editorial: "disponivel" = publicado no app, com revisão técnica do autor;
// validação humana (professor/revisor) PENDENTE. Não marcar "validado" sem registro de revisor.

const AUTORIA = {
  tipo: 'autoral',
  autor: 'Claude (assistente de IA)',
  revisaoTecnica: 'Autor, 30/11/2026',
  validacaoHumana: null, // { revisor, data } quando houver
  edital: 'edital-pmba',
  topico: 'INFO-01',
  escopoEdital: '“desenvolvimento em bancos de dados relacionais; modelagem de dados relacional” (Anexo I, TI)',
  versao: 1,
};

export const LICOES = [
  {
    id: 'bd-01',
    ordem: 1,
    titulo: 'Chave primária e chave estrangeira',
    topico: 'INFO-01',
    skill: 'bd-pk-fk',
    preRequisitos: [],
    duracaoMin: 10,
    status: 'disponivel',
    autoria: AUTORIA,
    objetivo: 'Distinguir chave primária de chave estrangeira e reconhecer o que cada uma garante.',
    explicacao: [
      'Em um banco relacional, os dados ficam em tabelas (relações). Cada linha é um registro; cada coluna é um atributo.',
      '**Chave primária (PK)** é a coluna, ou o menor conjunto de colunas, escolhida para identificar cada linha de forma única. Ela não pode repetir e nenhuma de suas colunas pode ficar nula. Essa regra se chama **integridade de entidade**. Cada tabela tem no máximo uma chave primária, que pode ser composta por mais de uma coluna.',
      'Às vezes mais de uma coluna serve como identificador. Todas elas são **chaves candidatas**; uma vira a primária e as outras são **chaves alternativas** (normalmente declaradas como UNIQUE).',
      '**Chave estrangeira (FK)** é a coluna, ou conjunto de colunas, de uma tabela que aponta para a chave primária (ou outra chave única) de uma tabela referenciada, que pode até ser a própria tabela. O valor da FK precisa existir na tabela referenciada, ou ser nulo quando a coluna permitir. Essa regra se chama **integridade referencial**.',
      'Diferente da PK, a FK pode repetir: vários pedidos podem apontar para o mesmo cliente. Uma tabela pode ter várias FKs.',
    ],
    analogia: {
      texto: 'Pense no cadastro de contribuintes: cada pessoa é identificada pelo CPF (como uma chave primária). Quando uma nota fiscal registra o CPF do comprador, esse campo na nota funciona como uma chave estrangeira: aponta para alguém que deve existir no cadastro, e o mesmo CPF pode aparecer em muitas notas.',
      limites: 'Limites da analogia: em bancos de dados é comum a PK ser um código interno sem significado (id numérico), e não um documento como o CPF. A analogia também não mostra que uma FK pode ser nula, nem que pode referenciar a própria tabela, nem chaves compostas.',
    },
    exemplo: {
      enunciado: 'Modelo didático com duas tabelas:\nCONTRIBUINTE(id_contribuinte, inscricao_estadual, razao_social)\nNOTA_FISCAL(id_emitente, serie, numero, data_emissao, valor_total)\nIdentifique as chaves.',
      passos: [
        'Em CONTRIBUINTE, id_contribuinte identifica cada linha: é a **chave primária**. Se inscricao_estadual também for única e obrigatória, ela é **chave candidata** não escolhida, ou seja, **chave alternativa**.',
        'Em NOTA_FISCAL, o número sozinho repete entre emitentes e séries. Neste modelo, a nota é identificada pelo conjunto (id_emitente, serie, numero): **chave primária composta**.',
        'NOTA_FISCAL.id_emitente aponta para CONTRIBUINTE.id_contribuinte: é **chave estrangeira**. Repare que a mesma coluna integra a PK e é FK, o que é permitido.',
        'Se alguém tentar inserir uma nota com id_emitente = 999 e não houver contribuinte 999, o SGBD rejeita a operação por **integridade referencial**.',
      ],
      codigo: 'CREATE TABLE contribuinte (\n  id_contribuinte    INTEGER PRIMARY KEY,\n  inscricao_estadual VARCHAR(20) NOT NULL UNIQUE,\n  razao_social       VARCHAR(150) NOT NULL\n);\n\nCREATE TABLE nota_fiscal (\n  id_emitente  INTEGER NOT NULL,\n  serie        INTEGER NOT NULL,\n  numero       INTEGER NOT NULL,\n  data_emissao DATE NOT NULL,\n  valor_total  DECIMAL(12,2) NOT NULL,\n  PRIMARY KEY (id_emitente, serie, numero),\n  FOREIGN KEY (id_emitente) REFERENCES contribuinte (id_contribuinte)\n);',
      notaCodigo: 'O SQL é um desdobramento pedagógico de “desenvolvimento em bancos relacionais”; o edital de TI de 2022 não cita SQL expressamente.',
    },
    // Microetapas: primeiro o concreto (tabela), depois o nome técnico; uma ideia por tela.
    etapas: [
      {
        tipo: 'toque', eyebrow: 'Chave primária',
        pergunta: 'Qual coluna identifica cada contribuinte sem nunca se repetir?',
        dica: 'Toque no nome da coluna.',
        tabela: { nome: 'CONTRIBUINTE', colunas: ['id', 'nome', 'município'], linhas: [['101', 'Ana Souza', 'Salvador'], ['102', 'Bruno Lima', 'Feira de Santana'], ['103', 'Ana Souza', 'Salvador'], ['104', 'Carla Reis', 'Feira de Santana']] },
        correta: 0,
        erros: {
          1: ['Quase. Repare: “Ana Souza” aparece duas vezes.', 'Pessoas diferentes podem ter o mesmo nome; o nome não identifica ninguém com segurança.'],
          2: ['Ainda não. “Salvador” e “Feira de Santana” se repetem.', 'Muitos contribuintes moram no mesmo município.'],
        },
        acerto: ['Isso mesmo.', 'Cada id aparece uma única vez e nenhum está vazio.'],
        conceito: { titulo: 'Isso é a chave primária (PK)', texto: 'É a coluna escolhida para identificar cada linha da tabela.', regras: ['Nunca se repete', 'Nunca fica vazia'], pegadinha: '“Toda chave em um banco é única.” Falso: a chave estrangeira, que vem a seguir, pode repetir.' },
      },
      {
        tipo: 'checagem', eyebrow: 'Verificação rápida',
        pergunta: 'Um contribuinte novo foi cadastrado sem id. O banco deve aceitar?',
        opcoes: [
          { texto: 'Não', correta: true, feedback: 'Certo. Nenhuma coluna da chave primária pode ficar vazia (nula). Essa regra se chama integridade de entidade.' },
          { texto: 'Sim', feedback: 'Não deve. Sem id, a linha não pode ser identificada. Nenhuma coluna da PK pode ser nula: é a integridade de entidade.' },
        ],
      },
      {
        tipo: 'toque', eyebrow: 'Chave estrangeira',
        pergunta: 'Na tabela de notas, qual coluna aponta para um contribuinte?',
        dica: 'A tabela de contribuintes está acima, como referência.',
        contexto: { nome: 'CONTRIBUINTE', colunas: ['id', 'nome'], linhas: [['101', 'Ana Souza'], ['102', 'Bruno Lima'], ['103', 'Ana Souza']] },
        tabela: { nome: 'NOTA_FISCAL', colunas: ['numero', 'id_contribuinte', 'valor'], linhas: [['5001', '101', '1.200,00'], ['5002', '103', '850,50'], ['5003', '101', '300,00']] },
        correta: 1,
        erros: {
          0: ['Ainda não. Esse é o número da própria nota.', 'Ele identifica a nota, mas não aponta para outra tabela.'],
          2: ['Não. O valor é um dado da nota.', 'Ele não faz referência a nenhum contribuinte.'],
        },
        acerto: ['Exato.', 'Os valores 101 e 103 existem na tabela CONTRIBUINTE. Repare que 101 aparece duas vezes: Ana emitiu duas notas.'],
        conceito: { titulo: 'Isso é a chave estrangeira (FK)', texto: 'É a coluna que aponta para a chave primária de outra tabela.', regras: ['Pode se repetir', 'Precisa existir na outra tabela'], pegadinha: '“A FK precisa ter o mesmo nome da coluna referenciada.” Falso: os nomes podem ser diferentes; o tipo precisa ser compatível.' },
      },
      {
        tipo: 'checagem', eyebrow: 'Verificação rápida',
        pergunta: 'Tentaram gravar uma nota com id_contribuinte = 999, mas não existe contribuinte 999. O banco aceita?',
        opcoes: [
          { texto: 'Não, rejeita', correta: true, feedback: 'Certo. A FK só aceita valores que existem na tabela referenciada (ou vazio, se a coluna permitir). Essa regra se chama integridade referencial.' },
          { texto: 'Sim, aceita', feedback: 'Não aceita. A FK precisa apontar para algo que existe. Essa regra se chama integridade referencial.' },
        ],
      },
      {
        tipo: 'conceito', eyebrow: 'Quando há mais de um identificador',
        titulo: 'Chave candidata e chave alternativa',
        tabela: { nome: 'CONTRIBUINTE', colunas: ['id', 'inscricao_estadual', 'nome'], linhas: [['101', '12.345.678', 'Ana Souza'], ['102', '98.765.432', 'Bruno Lima']] },
        destaque: [0, 1],
        texto: ['Aqui, id e inscrição estadual são únicos e obrigatórios. As duas servem para identificar: são **chaves candidatas**.', 'Uma delas é escolhida como PK. A outra passa a se chamar **chave alternativa**.'],
        pegadinha: '“(id, nome) é chave candidata.” Falso: id sozinho já identifica, então o par não é mínimo. Isso é uma superchave.',
      },
      { tipo: 'analogia' },
      { tipo: 'exemplo' },
      { tipo: 'questao', papel: 'tentativa' },
      { tipo: 'questao', papel: 'aplicacao' },
    ],
    questaoTentativa: 'bd-pkfk-q1',
    questaoAplicacao: 'bd-pkfk-q2',
  },
  {
    id: 'bd-02',
    ordem: 2,
    titulo: 'Cardinalidade: onde fica a chave estrangeira',
    topico: 'INFO-01',
    skill: 'bd-cardinalidade',
    preRequisitos: ['bd-01'],
    duracaoMin: 12,
    status: 'disponivel',
    autoria: AUTORIA,
    objetivo: 'Decidir onde colocar a chave estrangeira ao transformar relacionamentos 1:1, 1:N e N:N em tabelas.',
    titulosIdeias: ['O que é cardinalidade', 'Um para muitos (1:N)', 'Muitos para muitos (N:N)', 'Um para um (1:1)', 'Obrigatório ou opcional'],
    explicacao: [
      'A **cardinalidade máxima** diz quantas ocorrências de um lado podem se ligar a uma ocorrência do outro: 1:1, 1:N (um para muitos) ou N:N (muitos para muitos).',
      '**1:N** — a FK fica no lado N e aponta para a PK do lado 1. Exemplo: um contribuinte emite muitas notas; cada nota tem um emitente. A FK id_emitente fica em NOTA_FISCAL.',
      '**N:N** — o modelo relacional não guarda uma lista dentro de uma célula. Cria-se uma **tabela associativa** com uma FK para cada lado. Atributos que dependem do par (quantidade, data de designação) ficam nessa tabela. A PK costuma ser composta pelas FKs, ou por um id próprio acompanhado de restrição UNIQUE quando for necessário.',
      '**1:1** — a FK fica em um dos lados, com restrição **UNIQUE** para impedir que vire 1:N. Também é possível fundir as tabelas; a escolha depende do caso.',
      'A **cardinalidade mínima** (0 ou 1) indica obrigatoriedade. Se toda nota precisa de emitente, a FK em NOTA_FISCAL recebe **NOT NULL**.',
    ],
    analogia: {
      texto: 'Cartas e remetente: cada carta tem um único remetente, e um remetente envia muitas cartas. O nome do remetente vai escrito em cada carta (o lado N), e não uma lista de cartas guardada com o remetente.',
      limites: 'Limites da analogia: na carta pode-se escrever qualquer nome; no banco, a FK só aceita valor que exista na tabela referenciada. A analogia também não cobre N:N, que exige uma terceira tabela.',
    },
    exemplo: {
      enunciado: 'Regras de negócio:\n• Um contribuinte emite várias notas; cada nota tem um único emitente.\n• Uma nota contém vários produtos; um produto aparece em várias notas, com quantidade e valor unitário próprios em cada nota.\nMonte as tabelas.',
      passos: [
        'Contribuinte–Nota é **1:N**: a FK id_emitente fica em NOTA_FISCAL, com NOT NULL porque toda nota tem emitente.',
        'Nota–Produto é **N:N**: cria-se ITEM_NOTA com FK para a nota e FK para o produto.',
        'Quantidade e valor unitário dependem do par nota + produto, então ficam em ITEM_NOTA, e não em PRODUTO.',
        'PK de ITEM_NOTA: a nota mais um número de item (num_item). Usar (nota, produto) também funcionaria se o mesmo produto nunca aparecesse duas vezes na mesma nota; num_item evita essa suposição.',
      ],
      codigo: 'CREATE TABLE item_nota (\n  id_emitente    INTEGER NOT NULL,\n  serie          INTEGER NOT NULL,\n  numero         INTEGER NOT NULL,\n  num_item       INTEGER NOT NULL,\n  codigo_produto VARCHAR(20) NOT NULL,\n  quantidade     DECIMAL(12,3) NOT NULL,\n  valor_unitario DECIMAL(12,2) NOT NULL,\n  PRIMARY KEY (id_emitente, serie, numero, num_item),\n  FOREIGN KEY (id_emitente, serie, numero)\n    REFERENCES nota_fiscal (id_emitente, serie, numero),\n  FOREIGN KEY (codigo_produto) REFERENCES produto (codigo)\n);',
      notaCodigo: 'Repare na FK composta: ela referencia as três colunas da PK de NOTA_FISCAL, na mesma ordem.',
    },
    etapas: [
      {
        tipo: 'toque', eyebrow: 'Um para muitos (1:N)',
        pergunta: 'Ana (id 101) emitiu duas notas. Qual coluna mostra essa ligação, repetindo o 101?',
        dica: 'A tabela de contribuintes está acima, como referência.',
        contexto: { nome: 'CONTRIBUINTE', colunas: ['id', 'nome'], linhas: [['101', 'Ana Souza'], ['102', 'Bruno Lima']] },
        tabela: { nome: 'NOTA_FISCAL', colunas: ['numero', 'id_emitente', 'data'], linhas: [['5001', '101', '03/11'], ['5002', '102', '03/11'], ['5003', '101', '05/11']] },
        correta: 1,
        erros: {
          0: ['Ainda não. O número identifica a própria nota.', 'Ele não diz quem emitiu.'],
          2: ['Não. A data é um dado da nota.', 'Repare que 03/11 até se repete, mas não aponta para ninguém.'],
        },
        acerto: ['Isso.', 'Cada nota guarda quem a emitiu. Um contribuinte (lado 1) aparece em várias notas (lado N).'],
        conceito: { titulo: 'Relacionamento 1:N', texto: 'Um registro de um lado se liga a vários do outro. A chave estrangeira fica no lado N e aponta para o lado 1.', regras: ['FK no lado N', 'Aponta para o lado 1'], pegadinha: '“Em 1:N, a FK pode ficar em qualquer um dos lados.” Falso: só no lado N cada linha aponta para exatamente uma do lado 1.' },
      },
      {
        tipo: 'checagem', eyebrow: 'Verificação rápida',
        pergunta: 'E se, em vez disso, colocássemos uma coluna id_nota dentro de CONTRIBUINTE?',
        opcoes: [
          { texto: 'Só caberia uma nota por contribuinte', correta: true, feedback: 'Certo. Uma célula guarda um valor só. Para registrar várias notas, seria preciso repetir o contribuinte, o que gera redundância.' },
          { texto: 'Funcionaria do mesmo jeito', feedback: 'Não funcionaria. Cada linha de CONTRIBUINTE só comporta um id_nota, então o contribuinte ficaria limitado a uma nota.' },
        ],
      },
      {
        tipo: 'toque', eyebrow: 'Muitos para muitos (N:N)',
        pergunta: 'Uma nota tem vários produtos, e um produto aparece em várias notas. Qual coluna depende do par nota + produto?',
        dica: 'Pense no que muda a cada combinação.',
        tabela: { nome: 'ITEM_NOTA', colunas: ['id_nota', 'codigo_produto', 'quantidade'], linhas: [['5001', 'P10', '2'], ['5001', 'P22', '1'], ['5002', 'P10', '5']] },
        correta: 2,
        erros: {
          0: ['Quase. id_nota aponta para a nota.', 'A nota 5001 aparece em dois itens: é a FK para NOTA_FISCAL.'],
          1: ['Quase. codigo_produto aponta para o produto.', 'O P10 aparece em duas notas: é a FK para PRODUTO.'],
        },
        acerto: ['Exato.', 'A quantidade só faz sentido para uma nota e um produto juntos: 2 unidades de P10 na nota 5001.'],
        conceito: { titulo: 'Tabela associativa (N:N)', texto: 'Quando os dois lados são “muitos”, cria-se uma terceira tabela com uma chave estrangeira para cada lado. O que depende do par fica nela.', regras: ['Uma FK para cada lado', 'Atributos do par ficam aqui'], pegadinha: '“N:N não pode ser representado no modelo relacional.” Falso: pode, por meio da tabela associativa.' },
      },
      {
        tipo: 'checagem', eyebrow: 'Um para um (1:1)',
        pergunta: 'Cada servidor tem no máximo um crachá. A FK id_servidor está em CRACHA. O que impede dois crachás para o mesmo servidor?',
        opcoes: [
          { texto: 'UNIQUE em id_servidor', correta: true, feedback: 'Certo. Sem repetição na FK, cada servidor aparece em no máximo um crachá: isso transforma o 1:N em 1:1.' },
          { texto: 'A própria FK já impede', feedback: 'A FK sozinha aceita repetição; ela só exige que o servidor exista. Quem impede a repetição é UNIQUE.' },
          { texto: 'NOT NULL em id_servidor', feedback: 'NOT NULL só obriga a preencher. Valores iguais continuariam permitidos. Quem impede a repetição é UNIQUE.' },
        ],
      },
      {
        tipo: 'checagem', eyebrow: 'Obrigatório ou opcional',
        pergunta: 'Toda nota precisa ter um emitente. Que restrição vai na FK id_emitente?',
        opcoes: [
          { texto: 'NOT NULL', correta: true, feedback: 'Certo. A participação da nota é obrigatória (mínimo 1), então a FK não pode ficar vazia.' },
          { texto: 'UNIQUE', feedback: 'UNIQUE limitaria cada contribuinte a uma única nota. O que garante emitente em toda nota é NOT NULL.' },
          { texto: 'Nenhuma', feedback: 'Sem restrição, uma nota poderia ficar sem emitente. Para obrigar, usa-se NOT NULL.' },
        ],
      },
      {
        tipo: 'conceito', eyebrow: 'Para guardar',
        titulo: 'Onde fica a chave estrangeira',
        tabela: { nome: 'RESUMO', colunas: ['relação', 'onde fica a FK', 'restrição extra'], linhas: [['1:N', 'no lado N', '—'], ['N:N', 'tabela associativa', 'uma FK para cada lado'], ['1:1', 'em um dos lados', 'UNIQUE'], ['obrigatória', 'na tabela que depende', 'NOT NULL']] },
        destaque: [1],
        texto: ['A **cardinalidade máxima** (1 ou N) decide onde a FK fica. A **cardinalidade mínima** (0 ou 1) decide se ela pode ficar vazia.'],
        pegadinha: 'Banca costuma inverter os lados: “o cliente pode não ter pedidos, então a FK do pedido aceita nulo”. A opcionalidade do cliente não afeta a FK que fica no pedido.',
      },
      { tipo: 'analogia' },
      { tipo: 'exemplo' },
      { tipo: 'questao', papel: 'tentativa' },
      { tipo: 'questao', papel: 'aplicacao' },
    ],
    questaoTentativa: 'bd-card-q1',
    questaoAplicacao: 'bd-card-q2',
  },
];

// Questões autorais. Gabarito e comentário de TODAS as alternativas.
export const QUESTOES = [
  {
    id: 'bd-pkfk-q1', skill: 'bd-pk-fk', disciplina: 'TI', topico: 'INFO-01', versao: 1, autoria: AUTORIA,
    enunciado: 'Considere as tabelas SERVIDOR(matricula, cpf, nome, id_setor) e SETOR(id_setor, nome_setor). A chave primária de SERVIDOR é matricula; a de SETOR é id_setor. Sobre a coluna SERVIDOR.id_setor, é correto afirmar que',
    alternativas: [
      { texto: 'é chave estrangeira que referencia SETOR, e o mesmo valor pode aparecer em várias linhas de SERVIDOR.', correta: true, comentario: 'Correta. id_setor em SERVIDOR aponta para a PK de SETOR. Como vários servidores trabalham no mesmo setor, o valor se repete, e isso é normal em uma FK.' },
      { texto: 'é chave primária de SERVIDOR, pois identifica o setor de cada servidor.', comentario: 'Incorreta. Ela identifica o setor, não o servidor. Vários servidores têm o mesmo id_setor, então ela não identifica as linhas de SERVIDOR de forma única.' },
      { texto: 'não pode se repetir, porque toda chave em um banco relacional deve ser única.', comentario: 'Incorreta. Unicidade é exigência da PK e das chaves candidatas. FK pode repetir. Pegadinha comum: tratar “chave” como sinônimo de “único”.' },
      { texto: 'precisa ter o mesmo nome da coluna referenciada para que a restrição funcione.', comentario: 'Incorreta. Os nomes podem ser diferentes (por exemplo, id_emitente referenciando id_contribuinte). O que se exige é compatibilidade de tipo/domínio.' },
      { texto: 'torna dispensável a chave primária de SETOR, já que a referência fica em SERVIDOR.', comentario: 'Incorreta. A FK depende de uma PK ou chave única na tabela referenciada. Sem ela, não haveria o que referenciar.' },
    ],
  },
  {
    id: 'bd-pkfk-q2', skill: 'bd-pk-fk', disciplina: 'TI', topico: 'INFO-01', versao: 1, autoria: AUTORIA,
    enunciado: 'A tabela ITEM_NOTA(id_nota, num_item, codigo_produto, quantidade) tem chave primária composta (id_nota, num_item). A coluna id_nota referencia NOTA(id_nota) e codigo_produto referencia PRODUTO(codigo). Assinale a alternativa correta.',
    alternativas: [
      { texto: 'Uma tabela com chave primária composta não pode ter chaves estrangeiras.', comentario: 'Incorreta. Não há essa restrição. Tabelas associativas, por exemplo, quase sempre têm PK composta e FKs.' },
      { texto: 'id_nota pode, ao mesmo tempo, fazer parte da chave primária de ITEM_NOTA e ser chave estrangeira para NOTA.', correta: true, comentario: 'Correta. Uma coluna pode ter os dois papéis: ajuda a identificar o item (PK) e aponta para a nota existente (FK).' },
      { texto: 'Como há duas chaves estrangeiras, ITEM_NOTA possui duas chaves primárias.', comentario: 'Incorreta. Cada tabela tem no máximo uma PK. A quantidade de FKs não altera isso; aqui a PK é única e composta.' },
      { texto: 'num_item, sozinho, garante a unicidade de cada linha de ITEM_NOTA.', comentario: 'Incorreta. O item 1 existe em praticamente todas as notas. Só o par (id_nota, num_item) é único.' },
      { texto: 'codigo_produto pode receber um código inexistente em PRODUTO, desde que não seja nulo.', comentario: 'Incorreta. É o contrário: a integridade referencial exige que um valor não nulo da FK exista na tabela referenciada.' },
    ],
  },
  {
    id: 'bd-pkfk-q3', skill: 'bd-pk-fk', disciplina: 'TI', topico: 'INFO-01', versao: 1, autoria: AUTORIA,
    enunciado: 'Ao tentar inserir em PEDIDO uma linha com id_cliente = 50, o SGBD rejeitou a operação. Sabendo que PEDIDO.id_cliente é chave estrangeira para CLIENTE(id_cliente) e que não há outras restrições sobre essa coluna, a causa mais provável é que',
    alternativas: [
      { texto: 'não existe, em CLIENTE, linha com id_cliente = 50.', correta: true, comentario: 'Correta. A integridade referencial impede que a FK aponte para um valor inexistente na tabela referenciada.' },
      { texto: 'já existe outro pedido com id_cliente = 50.', comentario: 'Incorreta. FK pode repetir. Um cliente pode ter vários pedidos; só uma restrição UNIQUE, que o enunciado descarta, impediria isso.' },
      { texto: 'a coluna id_cliente de PEDIDO deveria ser a chave primária de PEDIDO.', comentario: 'Incorreta. Isso limitaria cada cliente a um pedido e não explica a rejeição descrita.' },
      { texto: 'chaves estrangeiras não aceitam valores numéricos.', comentario: 'Incorreta. FK aceita qualquer tipo compatível com a coluna referenciada, inclusive numérico.' },
      { texto: 'a integridade de entidade exige que id_cliente seja nulo em PEDIDO.', comentario: 'Incorreta. Integridade de entidade trata da PK (que não pode ser nula). A alternativa mistura os dois conceitos.' },
    ],
  },
  {
    id: 'bd-pkfk-q4', skill: 'bd-pk-fk', disciplina: 'TI', topico: 'INFO-01', versao: 1, autoria: AUTORIA,
    enunciado: 'Considerando as regras de integridade do modelo relacional, assinale a alternativa correta.',
    alternativas: [
      { texto: 'A chave primária pode conter valor nulo quando a tabela tem poucos registros.', comentario: 'Incorreta. O tamanho da tabela não importa: nenhum atributo da PK pode ser nulo.' },
      { texto: 'Pela integridade de entidade, nenhum atributo que compõe a chave primária pode ser nulo.', correta: true, comentario: 'Correta. É a definição da integridade de entidade, válida inclusive para cada coluna de uma PK composta.' },
      { texto: 'Uma chave estrangeira nunca pode ser nula.', comentario: 'Incorreta. Pode ser nula quando a coluna permite, o que representa um relacionamento opcional. Para impedir, declara-se NOT NULL.' },
      { texto: 'A integridade referencial exige que a chave estrangeira seja única na tabela em que está.', comentario: 'Incorreta. Integridade referencial exige que o valor exista na tabela referenciada, não que seja único.' },
      { texto: 'Em uma chave primária composta, um dos atributos pode ser nulo desde que o outro esteja preenchido.', comentario: 'Incorreta. A proibição vale para todos os atributos da PK composta.' },
    ],
  },
  {
    id: 'bd-pkfk-q5', skill: 'bd-pk-fk', disciplina: 'TI', topico: 'INFO-01', versao: 1, autoria: AUTORIA,
    enunciado: 'Na tabela CONTRIBUINTE(id_contribuinte, cnpj, inscricao_estadual, razao_social), as colunas id_contribuinte, cnpj e inscricao_estadual são, cada uma, únicas e obrigatórias. id_contribuinte foi escolhida como chave primária. É correto afirmar que',
    alternativas: [
      { texto: 'cnpj e inscricao_estadual são chaves candidatas não escolhidas, isto é, chaves alternativas.', correta: true, comentario: 'Correta. Cada uma identifica unicamente a linha sozinha (é mínima) e não é nula. Como não foram escolhidas como PK, são chaves alternativas.' },
      { texto: 'cnpj passa a ser chave estrangeira por ser único.', comentario: 'Incorreta. Ser FK depende de referenciar outra tabela, não de ser único.' },
      { texto: 'a tabela possui três chaves primárias.', comentario: 'Incorreta. Há três chaves candidatas, mas só uma PK.' },
      { texto: 'razao_social é chave candidata, pois descreve o contribuinte.', comentario: 'Incorreta. Nada garante que a razão social seja única. Descrever não é identificar.' },
      { texto: '(id_contribuinte, cnpj) é chave candidata, pois combina dois identificadores.', comentario: 'Incorreta. O conjunto identifica, mas não é mínimo: cada coluna já identifica sozinha. É uma superchave, não chave candidata.' },
    ],
  },
  {
    id: 'bd-pkfk-q6', skill: 'bd-pk-fk', disciplina: 'TI', topico: 'INFO-01', versao: 1, autoria: AUTORIA,
    enunciado: 'Na tabela FUNCIONARIO(matricula, nome, matricula_chefe), matricula é a chave primária e matricula_chefe referencia FUNCIONARIO(matricula). Assinale a alternativa correta.',
    alternativas: [
      { texto: 'O modelo é inválido, pois uma chave estrangeira não pode referenciar a própria tabela.', comentario: 'Incorreta. Autorrelacionamento é permitido e comum, por exemplo em hierarquias.' },
      { texto: 'Trata-se de autorrelacionamento; matricula_chefe pode ficar nula para quem não tem chefe, se a coluna permitir nulos.', correta: true, comentario: 'Correta. A FK aponta para a própria tabela. O dirigente máximo não tem chefe, então a FK pode ser nula se não houver NOT NULL.' },
      { texto: 'matricula_chefe também precisa ser chave primária.', comentario: 'Incorreta. A tabela já tem PK (matricula). A FK não precisa ser PK.' },
      { texto: 'Cada chefe só pode ter um subordinado, porque a chave estrangeira precisa ser única.', comentario: 'Incorreta. FK pode repetir: a mesma matrícula de chefe aparece em várias linhas.' },
      { texto: 'A chave estrangeira deveria referenciar a coluna nome.', comentario: 'Incorreta. A FK referencia a PK ou outra chave única; nome não é garantidamente único.' },
    ],
  },
  {
    id: 'bd-card-q1', skill: 'bd-cardinalidade', disciplina: 'TI', topico: 'INFO-01', versao: 1, autoria: AUTORIA,
    enunciado: 'Um departamento tem vários servidores, e cada servidor está lotado em exatamente um departamento. No mapeamento para tabelas, a solução adequada é',
    alternativas: [
      { texto: 'colocar em SERVIDOR uma chave estrangeira id_departamento, que referencia DEPARTAMENTO.', correta: true, comentario: 'Correta. Em 1:N a FK fica no lado N (SERVIDOR). Como a lotação é obrigatória, a coluna deve ser NOT NULL.' },
      { texto: 'colocar em DEPARTAMENTO uma chave estrangeira matricula, que referencia SERVIDOR.', comentario: 'Incorreta. Cada departamento teria de guardar vários servidores em uma única coluna, o que o modelo relacional não permite.' },
      { texto: 'criar obrigatoriamente uma tabela associativa entre DEPARTAMENTO e SERVIDOR.', comentario: 'Incorreta. Tabela associativa é necessária em N:N. Em 1:N é dispensável.' },
      { texto: 'manter uma única tabela com colunas servidor1, servidor2, servidor3 e assim por diante.', comentario: 'Incorreta. Grupos repetidos violam a primeira forma normal e limitam artificialmente a quantidade.' },
      { texto: 'colocar chaves estrangeiras nas duas tabelas, uma apontando para a outra.', comentario: 'Incorreta. Seria redundante e permitiria dados contraditórios. Basta a FK no lado N.' },
    ],
  },
  {
    id: 'bd-card-q2', skill: 'bd-cardinalidade', disciplina: 'TI', topico: 'INFO-01', versao: 1, autoria: AUTORIA,
    enunciado: 'Um auditor atua em vários processos fiscais, e cada processo pode ter vários auditores. É preciso registrar a data em que cada auditor foi designado para cada processo. A modelagem adequada é',
    alternativas: [
      { texto: 'criar uma tabela associativa com chaves estrangeiras para AUDITOR e PROCESSO, contendo data_designacao.', correta: true, comentario: 'Correta. N:N exige tabela associativa. A data depende do par auditor + processo, por isso fica nela.' },
      { texto: 'colocar em AUDITOR uma chave estrangeira id_processo.', comentario: 'Incorreta. Cada auditor ficaria limitado a um processo, transformando N:N em 1:N.' },
      { texto: 'colocar data_designacao em AUDITOR.', comentario: 'Incorreta. A data não é do auditor, é de cada designação. Ficaria um único valor por auditor.' },
      { texto: 'reconhecer que N:N não pode ser representado no modelo relacional.', comentario: 'Incorreta. Pode, por meio de tabela associativa.' },
      { texto: 'definir a chave primária da tabela associativa apenas como id_auditor.', comentario: 'Incorreta. O mesmo auditor aparece em vários processos; sozinho, id_auditor repetiria.' },
    ],
  },
  {
    id: 'bd-card-q3', skill: 'bd-cardinalidade', disciplina: 'TI', topico: 'INFO-01', versao: 1, autoria: AUTORIA,
    enunciado: 'Regra de negócio: todo pedido pertence a um cliente; um cliente pode não ter nenhum pedido. Sobre a coluna PEDIDO.id_cliente, a definição adequada é',
    alternativas: [
      { texto: 'chave estrangeira com restrição NOT NULL.', correta: true, comentario: 'Correta. A participação do pedido é obrigatória (mínimo 1), então a FK não pode ser nula.' },
      { texto: 'chave estrangeira que admite nulo, já que o cliente pode não ter pedidos.', comentario: 'Incorreta. A opcionalidade está do lado do cliente, não do pedido. Pegadinha de interpretação: inverter os lados.' },
      { texto: 'chave estrangeira colocada em CLIENTE, com NOT NULL.', comentario: 'Incorreta. Em 1:N a FK fica no lado N (PEDIDO). Além disso, NOT NULL em CLIENTE obrigaria todo cliente a ter pedido.' },
      { texto: 'chave primária de PEDIDO.', comentario: 'Incorreta. Cada cliente poderia ter só um pedido.' },
      { texto: 'coluna com restrição UNIQUE.', comentario: 'Incorreta. UNIQUE limitaria cada cliente a um pedido, transformando o relacionamento em 1:1.' },
    ],
  },
  {
    id: 'bd-card-q4', skill: 'bd-cardinalidade', disciplina: 'TI', topico: 'INFO-01', versao: 1, autoria: AUTORIA,
    enunciado: 'Cada servidor tem no máximo um crachá, e cada crachá pertence a exatamente um servidor. A FK id_servidor foi colocada em CRACHA. Para que o banco garanta essa cardinalidade, deve-se',
    alternativas: [
      { texto: 'declarar CRACHA.id_servidor como UNIQUE e NOT NULL.', correta: true, comentario: 'Correta. UNIQUE impede dois crachás para o mesmo servidor; NOT NULL garante que todo crachá tenha dono.' },
      { texto: 'não declarar restrição adicional, porque a FK já garante 1:1.', comentario: 'Incorreta. A FK sozinha permite repetição, ou seja, 1:N.' },
      { texto: 'criar uma tabela associativa entre SERVIDOR e CRACHA.', comentario: 'Incorreta. É desnecessária e, sem restrições extras, permitiria até N:N.' },
      { texto: 'colocar chaves estrangeiras nas duas tabelas, sem outras restrições.', comentario: 'Incorreta. Cria redundância e ainda não impede repetição.' },
      { texto: 'fundir obrigatoriamente as duas tabelas, pois 1:1 não admite tabelas separadas.', comentario: 'Incorreta. Fundir é uma opção válida, não uma obrigação.' },
    ],
  },
  {
    id: 'bd-card-q5', skill: 'bd-cardinalidade', disciplina: 'TI', topico: 'INFO-01', versao: 1, autoria: AUTORIA,
    enunciado: 'Considere PROFESSOR(id_prof, nome), DISCIPLINA(id_disc, nome) e OFERTA(id_prof, id_disc, semestre), em que id_prof e id_disc são chaves estrangeiras e a chave primária de OFERTA é (id_prof, id_disc, semestre). Sobre o relacionamento entre professor e disciplina, é correto afirmar que',
    alternativas: [
      { texto: 'é N:N, resolvido pela tabela associativa OFERTA.', correta: true, comentario: 'Correta. Um professor pode ministrar várias disciplinas e uma disciplina pode ter vários professores; OFERTA faz a associação.' },
      { texto: 'é 1:1, pois cada oferta liga um professor a uma disciplina.', comentario: 'Incorreta. Cada linha liga um par, mas o mesmo professor aparece em várias linhas, e a mesma disciplina também.' },
      { texto: 'é 1:N, pois cada professor ministra uma única disciplina.', comentario: 'Incorreta. Nada no modelo restringe o professor a uma disciplina.' },
      { texto: 'não há relacionamento, pois OFERTA não tem chaves estrangeiras.', comentario: 'Incorreta. O enunciado informa que id_prof e id_disc são FKs.' },
      { texto: 'a presença de semestre na chave primária impede que o professor ministre a mesma disciplina em dois semestres.', comentario: 'Incorreta. É o contrário: incluir semestre na PK permite repetir o par professor–disciplina em semestres diferentes.' },
    ],
  },
  {
    id: 'bd-card-q6', skill: 'bd-cardinalidade', disciplina: 'TI', topico: 'INFO-01', versao: 1, autoria: AUTORIA,
    enunciado: 'Um contribuinte pode ter vários estabelecimentos, e cada estabelecimento pertence a um único contribuinte. Um analista propôs incluir em CONTRIBUINTE a coluna id_estabelecimento, como chave estrangeira para ESTABELECIMENTO. O principal problema dessa proposta é que',
    alternativas: [
      { texto: 'só seria possível associar um estabelecimento a cada contribuinte, ou seria preciso repetir os dados do contribuinte.', correta: true, comentario: 'Correta. A FK está no lado errado. Em 1:N ela fica no lado N (ESTABELECIMENTO, com id_contribuinte).' },
      { texto: 'não há problema, pois em 1:N a chave estrangeira pode ficar em qualquer dos lados.', comentario: 'Incorreta. Em 1:N o lado importa: só no lado N cada linha aponta para exatamente uma do lado 1.' },
      { texto: 'chaves estrangeiras não podem ter nomes iniciados por “id”.', comentario: 'Incorreta. Não há regra de nomenclatura dessa natureza no modelo relacional.' },
      { texto: 'violaria a integridade de entidade de ESTABELECIMENTO.', comentario: 'Incorreta. Integridade de entidade trata da PK de ESTABELECIMENTO, que a proposta não altera.' },
      { texto: 'obrigaria ESTABELECIMENTO a ter chave primária composta.', comentario: 'Incorreta. A proposta não afeta a PK de ESTABELECIMENTO.' },
    ],
  },
];

export const DISCURSIVAS = [
  {
    id: 'bd-disc-01',
    topico: 'INFO-01',
    autoria: AUTORIA,
    status: 'disponivel',
    tipo: 'treino', // treino = rubrica pedagógica; simulacao_oficial = critérios do edital selecionado
    enunciado: 'A Secretaria precisa registrar contribuintes, as notas fiscais que eles emitem e os produtos de cada nota, com quantidade e valor unitário. Proponha um modelo relacional mínimo (tabelas, chaves primárias e chaves estrangeiras) e explique como as restrições escolhidas garantem a integridade dos dados. Limite: 20 linhas.',
    limiteLinhas: 20,
    rubrica: [
      { id: 'comando', nome: 'Atendimento ao comando', max: 6, itens: [
        'Apresentei as tabelas de contribuinte, nota e item/produto.',
        'Indiquei a chave primária de cada tabela.',
        'Indiquei as chaves estrangeiras e o que elas referenciam.',
        'Expliquei como as restrições garantem a integridade.',
      ] },
      { id: 'precisao', nome: 'Precisão técnica', max: 10, itens: [
        'Contribuinte–Nota tratado como 1:N, com a FK na nota.',
        'Nota–Produto tratado como N:N, com tabela associativa.',
        'Quantidade e valor unitário na tabela associativa.',
        'Distingui integridade de entidade (PK) de integridade referencial (FK).',
        'Usei NOT NULL/UNIQUE onde a regra de negócio exige.',
      ] },
      { id: 'organizacao', nome: 'Organização', max: 5, itens: [
        'Texto em sequência lógica (tabelas → chaves → integridade).',
        'Sem repetições ou trechos contraditórios.',
      ] },
      { id: 'linguagem', nome: 'Linguagem', max: 4, itens: [
        'Norma culta, frases claras e termos técnicos corretos.',
      ] },
    ],
    modelo: 'CONTRIBUINTE(id_contribuinte PK, inscricao_estadual UNIQUE NOT NULL, razao_social). NOTA_FISCAL(id_emitente, serie, numero, data_emissao), com PK composta (id_emitente, serie, numero) e id_emitente como FK para CONTRIBUINTE, NOT NULL. PRODUTO(codigo PK, descricao). ITEM_NOTA(id_emitente, serie, numero, num_item, codigo_produto, quantidade, valor_unitario), com PK (id_emitente, serie, numero, num_item), FK composta para NOTA_FISCAL e FK codigo_produto para PRODUTO.\n\nA relação entre contribuinte e nota é 1:N; por isso a chave estrangeira fica na nota. A relação entre nota e produto é N:N e é resolvida pela tabela associativa ITEM_NOTA, que guarda os atributos do par: quantidade e valor unitário.\n\nAs chaves primárias asseguram a integridade de entidade: cada linha é identificada de forma única e nenhuma coluna da PK aceita nulo. As chaves estrangeiras asseguram a integridade referencial: não é possível registrar nota de contribuinte inexistente nem item de produto não cadastrado. NOT NULL nas FKs torna obrigatórios o emitente da nota e o produto do item; UNIQUE na inscrição estadual impede cadastro duplicado.',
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
