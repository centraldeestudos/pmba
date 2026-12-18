// Laboratórios interativos — Conhecimentos Específicos PMBA (DCON, DHUM, DADM, DPEN, IGUA, DPM).
const cls = (titulo, instrucao, categorias, itens) => [{ tipo: 'classificar', titulo, instrucao, categorias, itens }];

export const LABS_ESPECIFICOS = {
  'dcon-01-principios-direitos': cls('Fundamento (art. 1º) ou Objetivo (art. 3º)?', 'Separe os fundamentos da República dos objetivos fundamentais na CF/88.', [['f', 'Fundamento (art. 1º)'], ['o', 'Objetivo (art. 3º)'], ['r', 'Rel. Internacionais (art. 4º)']], [
    ['Dignidade da pessoa humana', 'f', 'Art. 1º, III — substantivo (SO-CI-DI-VA-PLU).'],
    ['Soberania e cidadania', 'f', 'Art. 1º, I e II — bases da República.'],
    ['Erradicar a pobreza e a marginalização', 'o', 'Art. 3º, III — verbo no infinitivo (objetivo).'],
    ['Garantir o desenvolvimento nacional', 'o', 'Art. 3º, II — verbo no infinitivo (objetivo).'],
    ['Repúdio ao terrorismo e ao racismo', 'r', 'Art. 4º, VIII — relações internacionais.'],
  ]),

  'dcon-02-estado-adm': cls('Regras do art. 37 da CF/88', 'Classifique cada regra constitucional como certa ou errada.', [['ok', 'Correta (CF/88)'], ['x', 'Incorreta']], [
    ['Validade do concurso: até 2 anos, prorrogável 1 vez por igual período', 'ok', 'Texto expresso do art. 37, III, da CF/88.'],
    ['Responsabilidade do Estado perante terceiros é objetiva', 'ok', 'Art. 37, § 6º — independe de prova de culpa.'],
    ['Ação de regresso contra o agente exige dolo ou culpa', 'ok', 'Responsabilidade subjetiva do agente público.'],
    ['Estados e Municípios possuem soberania própria', 'x', 'Entes federados têm autonomia; soberania é da República.'],
  ]),

  'dcon-03-militares-seguranca': cls('Qual órgão do art. 144 da CF/88?', 'Associe cada atribuição constitucional ao órgão correto.', [['pm', 'Polícia Militar'], ['pc', 'Polícia Civil'], ['pp', 'Polícia Penal'], ['pf', 'Polícia Federal']], [
    ['Polícia ostensiva e preservação da ordem pública', 'pm', 'Art. 144, § 5º — competência da PM.'],
    ['Polícia judiciária estadual (exceto infrações militares)', 'pc', 'Art. 144, § 4º — apura crimes comuns no Estado.'],
    ['Segurança dos estabelecimentos penais', 'pp', 'Art. 144, § 5º-A (incluída pela EC 104/2019).'],
    ['Polícia marítima, aeroportuária e de fronteiras', 'pf', 'Art. 144, § 1º — competência da Polícia Federal.'],
  ]),

  'dhum-01-dudh': cls('DUDH/1948: verdadeiro ou falso?', 'Julgue as afirmações sobre a Declaração Universal dos Direitos Humanos.', [['v', 'Verdadeiro'], ['f', 'Falso']], [
    ['Adotada em 10/12/1948 como resolução da Assembleia Geral da ONU', 'v', 'Resolução 217 A, com 30 artigos.'],
    ['Reúne direitos civis/políticos e econômicos/sociais/culturais', 'v', 'Indivisibilidade entre direitos de 1ª e 2ª gerações.'],
    ['Proíbe a tortura de forma absoluta (art. 5º)', 'v', 'Ninguém será submetido a tortura nem tratamento cruel.'],
    ['Garante asilo inclusive para crimes de direito comum', 'f', 'Art. 14.2 exclui expressamente crimes de direito comum.'],
  ]),

  'dhum-02-pacto-pidesc': cls('Pacto de São José (CADH) ou PIDESC?', 'Associe cada regra ao tratado internacional correspondente.', [['cadh', 'Pacto de São José (OEA)'], ['pid', 'PIDESC (ONU)']], [
    ['Direitos civis e políticos no Sistema Interamericano', 'cadh', 'Convenção Americana de 1969 (Decreto 678/1992).'],
    ['Pessoa detida deve ser levada sem demora a um juiz', 'cadh', 'Art. 7º, 5 — base da audiência de custódia.'],
    ['Prisão por dívida só por obrigação alimentar', 'cadh', 'Art. 7º, 7 — vedada prisão civil do depositário infiel.'],
    ['Realização progressiva até o máximo de recursos disponíveis', 'pid', 'Art. 2º do PIDESC (direitos sociais, Decreto 591/1992).'],
  ]),

  'dhum-03-pequim': cls('Declaração de Pequim (1995)', 'Separe o que faz parte dos compromissos de Pequim do que contraria o texto.', [['s', 'Está em Pequim'], ['n', 'Contraria o texto']], [
    ['“Os direitos das mulheres são direitos humanos”', 's', 'Princípio central do item 14 da Declaração.'],
    ['Lema: Igualdade, Desenvolvimento e Paz', 's', 'Quarta Conferência Mundial sobre as Mulheres (1995).'],
    ['Prevenir e eliminar toda violência contra mulheres e meninas', 's', 'Compromisso expresso do item 29.'],
    ['Tratar a violência doméstica como tema estritamente privado', 'n', 'Pequim exige ação pública estatal para prevenir e eliminar.'],
  ]),

  'dadm-01-adm-principios': cls('Autotutela e vínculos públicos', 'Classifique cada conceito do Direito Administrativo.', [['anu', 'Anulação'], ['rev', 'Revogação'], ['vin', 'Vínculo funcional']], [
    ['Retira ato ilegal do ordenamento (efeito retroativo)', 'anu', 'Súmula 473/STF: ato eivado de ilegalidade.'],
    ['Retira ato válido por conveniência ou oportunidade', 'rev', 'Só a própria Administração pode revogar.'],
    ['Função de confiança: exclusiva de servidor efetivo', 'vin', 'Regra expressa do art. 37, V, da CF/88.'],
    ['Emprego público: regido pela CLT', 'vin', 'Exige concurso, comum em empresas estatais.'],
  ]),

  'dadm-02-poderes-deveres': cls('Qual poder administrativo?', 'Identifique o poder ou abuso exercido em cada situação.', [['pol', 'Poder de Polícia'], ['disc', 'Poder Disciplinar'], ['abu', 'Abuso de Poder']], [
    ['Multa de trânsito a motorista particular', 'pol', 'Não há vínculo funcional; protege o interesse coletivo.'],
    ['Interdição de restaurante pela vigilância sanitária', 'pol', 'Restringe atividade privada (autoexecutoriedade).'],
    ['Advertência a servidor após processo administrativo', 'disc', 'Punição interna a quem tem vínculo específico.'],
    ['Remover subordinado apenas por vingança pessoal', 'abu', 'Desvio de finalidade (vício no objetivo do ato).'],
  ]),

  'dadm-03-estatuto-pmba': cls('Posto ou Graduação? (Lei nº 7.990/2001)', 'Classifique segundo o Estatuto dos Policiais Militares da Bahia.', [['pos', 'Posto (Oficial)'], ['grad', 'Graduação (Praça)'], ['pil', 'Princípio']], [
    ['Conferido por ato do Governador do Estado', 'pos', 'Grau hierárquico dos Oficiais (Tenente a Coronel).'],
    ['Conferido pelo Comandante-Geral da PMBA', 'grad', 'Grau hierárquico das Praças (Soldado a Subtenente).'],
    ['Soldado, Cabo, Sargento e Subtenente', 'grad', 'Círculos das Praças da PMBA.'],
    ['Hierarquia: ordenação da autoridade em níveis', 'pil', 'Pilar constitucional e estatutário da PMBA.'],
  ]),

  'dpen-01-teoria-crime': cls('Qual instituto da Teoria do Crime?', 'Associe o exemplo ao artigo do Código Penal.', [['tent', 'Tentativa (art. 14)'], ['des', 'Desistência (art. 15)'], ['pos', 'Arrep. posterior (art. 16)'], ['imp', 'Crime impossível (art. 17)']], [
    ['Interrompido por alarme ou chegada da polícia', 'tent', 'Não consumou por circunstância alheia à vontade.'],
    ['Desiste voluntariamente antes de subtrair nada', 'des', 'Responde apenas pelos atos já praticados.'],
    ['Devolve o bem furtado antes do recebimento da denúncia', 'pos', 'Sem violência/grave ameaça; reduz pena de 1/3 a 2/3.'],
    ['Atirar em cadáver achando que dorme', 'imp', 'Impropriedade absoluta do objeto; não se pune.'],
  ]),

  'dpen-02-vida-liberdade': cls('Tipifique o crime contra a pessoa', 'Associe cada conduta ao crime previsto no Código Penal.', [['rix', 'Rixa'], ['am', 'Ameaça'], ['st', 'Perseguição (147-A)'], ['car', 'Cárcere privado']], [
    ['Briga generalizada entre 3 ou mais pessoas', 'rix', 'Art. 137 do CP exige no mínimo 3 participantes.'],
    ['Prometer causar mal injusto e grave', 'am', 'Art. 147 do CP (palavra, escrito ou gesto).'],
    ['Seguir reiteradamente e invadir a privacidade', 'st', 'Art. 147-A exige conduta reiterada (habitual).'],
    ['Trancar alguém em recinto fechado contra a vontade', 'car', 'Art. 148 do CP — privação de liberdade em local fechado.'],
  ]),

  'dpen-03-patrimonio-sexual': cls('Patrimônio e dignidade sexual', 'Escolha o tipo penal correto para cada conduta.', [['pat', 'Patrimônio'], ['sex', 'Dignidade sexual']], [
    ['Subtrair sem violência = Furto (art. 155)', 'pat', 'Se houver violência ou grave ameaça, é roubo (art. 157).'],
    ['Ficar com bem já emprestado = Apropriação indébita', 'pat', 'Art. 168: pressupõe posse lícita anterior.'],
    ['Ato libidinoso sem anuência e sem violência = Importunação', 'sex', 'Art. 215-A do CP; se houver violência, é estupro.'],
    ['Exigir superioridade hierárquica = Assédio sexual', 'sex', 'Art. 216-A do CP (emprego, cargo ou função).'],
  ]),

  'dpen-04-corrupcao-tortura': cls('Corrupção Ativa, Passiva ou Tortura?', 'Associe o verbo nuclear ou regra à infração correta.', [['at', 'Corrupção Ativa'], ['pa', 'Corrupção Passiva'], ['tor', 'Lei de Tortura']], [
    ['Particular OFERECE ou PROMETE vantagem (art. 333)', 'at', 'Consuma-se mesmo que o policial recuse.'],
    ['Servidor SOLICITA ou RECEBE vantagem (art. 317)', 'pa', 'Crime próprio de funcionário público.'],
    ['Agente público aumenta pena de 1/6 a 1/3', 'tor', 'Lei nº 9.455/1997, art. 1º, § 4º, I.'],
    ['Perda do cargo + interdição pelo dobro da pena', 'tor', 'Efeito da condenação (art. 1º, § 5º, Lei 9.455/97).'],
  ]),

  'igua-01-estatuto-const': cls('Igualdade Racial: qual norma?', 'Relacione cada regra à norma que a estabelece.', [['cf', 'CF/88'], ['ce', 'CE/BA (Cap. XXIII)'], ['eir', 'Lei 12.288/2010']], [
    ['Racismo: inafiançável, imprescritível, pena de reclusão', 'cf', 'Art. 5º, XLII, da Constituição Federal.'],
    ['Sociedade baiana plurirracial e ensino de História da África', 'ce', 'Capítulo XXIII (“Do Negro”) da Constituição da Bahia.'],
    ['População negra = pretas e pardas (critério IBGE)', 'eir', 'Art. 1º, parágrafo único, IV, do Estatuto.'],
    ['Ações afirmativas: Estado e iniciativa privada', 'eir', 'Art. 1º, parágrafo único, VI, do Estatuto.'],
  ]),

  'igua-02-racismo-convencoes': cls('Legislação antidiscriminatória', 'Classifique cada afirmação como verdadeira ou falsa.', [['v', 'Verdadeiro'], ['f', 'Falso']], [
    ['Lei 7.716/89 abrange raça, cor, etnia, religião e procedência nacional', 'v', 'Ampliada pela Lei nº 9.459/1997.'],
    ['Medidas especiais temporárias não são discriminação (Dec. 65.810/69)', 'v', 'Art. 1º, § 4º da Convenção da ONU.'],
    ['Violência com sofrimento por racismo é tortura (Lei 9.455/97)', 'v', 'Art. 1º, I, “c”, da Lei de Tortura.'],
    ['Lei 7.716/89 só pune atos praticados por agentes públicos', 'f', 'Qualquer pessoa pode praticar os crimes da Lei 7.716/89.'],
  ]),

  'igua-03-genero-maria-penha': cls('Qual forma de violência? (Lei Maria da Penha)', 'Classifique cada conduta conforme o art. 7º da Lei nº 11.340/2006.', [['fis', 'Física'], ['psi', 'Psicológica'], ['pat', 'Patrimonial'], ['mor', 'Moral']], [
    ['Ofensa à integridade ou saúde corporal', 'fis', 'Art. 7º, I — violência física.'],
    ['Humilhação, controle e isolamento que causam dano emocional', 'psi', 'Art. 7º, II — violência psicológica.'],
    ['Reter ou destruir documentos, celular ou dinheiro', 'pat', 'Art. 7º, IV — violência patrimonial.'],
    ['Calúnia, difamação ou injúria contra a mulher', 'mor', 'Art. 7º, V — violência moral.'],
  ]),

  'dpm-01-autoridade-disciplina': cls('Motim, Revolta, Conspiração ou Desrespeito?', 'Associe cada situação ao crime do Código Penal Militar.', [['mot', 'Motim (149)'], ['rev', 'Revolta (149 §ú)'], ['con', 'Conspiração (152)'], ['des', 'Desrespeito (160)']], [
    ['Militares reunidos desarmados ocupam quartel', 'mot', 'Sem armas → motim (art. 149, caput).'],
    ['Mesma conduta, mas com os agentes ARMADOS', 'rev', 'Estar armado transforma motim em revolta.'],
    ['Militares ajustam previamente a prática do motim', 'con', 'Art. 152 (isento se denunciar antes da execução).'],
    ['Desrespeitar superior diante de outro militar', 'des', 'Art. 160 exige a presença de outro militar.'],
  ]),

  'dpm-02-servico-dever': cls('Crimes contra o serviço e dever militar', 'Identifique o tipo penal do CPM em cada caso.', [['des', 'Deserção (187)'], ['aba', 'Abandono (195)'], ['mis', 'Missão (196)'], ['emb', 'Embriaguez (202)']], [
    ['Ausência sem licença por mais de 8 dias', 'des', 'Consuma-se no 9º dia (art. 187).'],
    ['Sair do posto antes do término sem ordem superior', 'aba', 'Crime instantâneo e só doloso (art. 195).'],
    ['Único deste bloco que admite modalidade culposa', 'mis', 'Descumprimento de missão (art. 196, § 3º).'],
    ['Apresentar-se embriagado para prestar serviço', 'emb', 'Também pune quem se embriaga durante o serviço.'],
  ]),

  'dpm-03-adm-militar': cls('Peculato, Concussão ou Prevaricação? (CPM)', 'Associe a conduta ao artigo correto do CPM.', [['pec', 'Peculato (303)'], ['conc', 'Concussão (305)'], ['prev', 'Prevaricação (319)']], [
    ['Desviar bem sob sua guarda em razão do cargo', 'pec', 'Peculato próprio (art. 303, caput).'],
    ['Subtrair bem sem ter posse, usando facilidade do cargo', 'pec', 'Peculato-furto (art. 303, § 2º).'],
    ['EXIGIR vantagem indevida em razão da função', 'conc', 'Verbo nuclear “exigir” (art. 305).'],
    ['Omitir ato de ofício por interesse ou sentimento pessoal', 'prev', 'Sem pedido de propina (art. 319).'],
  ]),
};
