// Exercícios interativos das aulas que só o CFOA cobra. Autoral, em revisão.
const cl = (titulo, instrucao, categorias, itens) => ({ tipo: 'classificar', titulo, instrucao, categorias, itens });
const ord = (titulo, instrucao, passos) => ({ tipo: 'ordenar', titulo, instrucao, passos });

export const LABS_CFOA = {
  'cfoa-dpm-parte-geral': [cl('Tempo, lugar ou excludente?', 'Diga a qual assunto da parte geral do CPM cada frase pertence.', [['t', 'Tempo do crime'], ['l', 'Lugar do crime'], ['e', 'Excludente de ilicitude']], [
    ['Vale o momento da ação, mesmo que o resultado venha depois.', 't', 'É a regra do art. 5º.'],
    ['Considera-se tanto onde houve a ação quanto onde se deu o resultado.', 'l', 'É a regra do art. 6º para os crimes comissivos.'],
    ['O militar repele agressão injusta e atual, com meios moderados.', 'e', 'É legítima defesa, do art. 44.'],
    ['O agente cumpre o que a lei manda, dentro dos limites.', 'e', 'É estrito cumprimento do dever legal, do art. 42.'],
    ['O tiro foi no dia 10 e a morte no dia 20: o crime é do dia 10.', 't', 'Vale o dia da ação.']])],
  'cfoa-dcon-defesa-estado': [cl('Estado de defesa ou estado de sítio?', 'Leia a característica e escolha a medida certa.', [['d', 'Estado de defesa'], ['s', 'Estado de sítio']], [
    ['O Presidente decreta primeiro e envia ao Congresso em 24 horas.', 'd', 'O Congresso analisa depois do decreto.'],
    ['O Presidente pede autorização antes de decretar.', 's', 'A autorização do Congresso vem antes.'],
    ['Vale em locais restritos e determinados.', 'd', 'É a marca do art. 136.'],
    ['Pode ser decretado em caso de guerra.', 's', 'É hipótese do art. 137, inciso II.'],
    ['Calamidade de grandes proporções na natureza.', 'd', 'É hipótese do estado de defesa.'],
    ['Comoção grave de repercussão nacional.', 's', 'É hipótese do art. 137, inciso I.']])],
  'cfoa-dadm-atos': [cl('Anular, revogar ou convalidar?', 'Escolha o que a Administração deve fazer em cada caso.', [['a', 'Anular'], ['r', 'Revogar'], ['c', 'Convalidar']], [
    ['O ato é legal, mas deixou de ser conveniente.', 'r', 'Conveniência leva à revogação.'],
    ['O ato tem objeto proibido por lei.', 'a', 'Há ilegalidade que não se corrige.'],
    ['O ato foi assinado por autoridade incompetente, sem competência exclusiva.', 'c', 'Esse vício pode ser corrigido pela autoridade competente.'],
    ['O motivo declarado é falso.', 'a', 'Pela teoria dos motivos determinantes, o ato é inválido.'],
    ['A autorização de uso de uma praça não interessa mais ao município.', 'r', 'É ato discricionário, e o interesse mudou.']])],
  'cfoa-dadm-lob-pmba': [cl('Quem faz o quê na PMBA?', 'Ligue a função ao órgão previsto na Lei nº 13.201/2014.', [['cor', 'Corregedoria'], ['cfap', 'Centro de Formação de Praças'], ['chq', 'Batalhão de Choque'], ['ac', 'Alto Comando']], [
    ['Realiza a atividade correicional.', 'cor', 'É a finalidade do art. 25.'],
    ['Forma e aperfeiçoa os quadros de praças.', 'cfap', 'É a finalidade do art. 39.'],
    ['É tropa de reação do Comando-Geral.', 'chq', 'A lei dá essa qualidade ao Choque e também ao BOPE.'],
    ['É presidido pelo Comandante-Geral.', 'ac', 'Está no art. 7º, inciso I.']])],
  'cfoa-dadm-lgpd': [cl('Dado pessoal comum ou sensível?', 'Classifique cada dado conforme a LGPD.', [['p', 'Dado pessoal comum'], ['s', 'Dado sensível']], [
    ['Número de telefone', 'p', 'Identifica a pessoa, mas não está na lista dos sensíveis.'],
    ['Impressão digital', 's', 'É dado biométrico.'],
    ['Religião', 's', 'Convicção religiosa é dado sensível.'],
    ['Endereço residencial', 'p', 'É dado pessoal comum.'],
    ['Resultado de exame médico', 's', 'É dado referente à saúde.'],
    ['Filiação a sindicato', 's', 'A lei inclui a filiação a sindicato entre os sensíveis.']])],
  'cfoa-dadm-lei-14751': [cl('Oficial superior, intermediário ou subalterno?', 'Coloque cada posto no grupo certo.', [['s', 'Superior'], ['i', 'Intermediário'], ['b', 'Subalterno']], [
    ['Coronel', 's', 'É o último posto.'], ['Major', 's', 'É o primeiro posto de oficial superior.'], ['Capitão', 'i', 'É o único posto intermediário.'], ['Primeiro-tenente', 'b', 'É oficial subalterno.'], ['Tenente-coronel', 's', 'É oficial superior.']])],
  'cfoa-dadm-estatuto-2': [cl('Qual é o prazo?', 'Ligue cada situação ao prazo do Estatuto da PMBA.', [['15', '15 dias'], ['30', '30 dias'], ['60', '60 dias'], ['2a', '2 anos']], [
    ['Conclusão do processo administrativo disciplinar', '60', 'E pode ser prorrogado por mais 60.'],
    ['Conclusão da sindicância', '30', 'E pode ser prorrogada pela metade.'],
    ['Pedido de reconsideração', '15', 'São dias corridos.'],
    ['Cancelamento do registro de advertência', '2a', 'Para a detenção, são quatro anos.'],
    ['Limite máximo da detenção', '30', 'Ela é cumprida em área livre do quartel.']])],
  'cfoa-dhum-teoria': [
    ord('Linha do tempo dos direitos humanos', 'Toque nos marcos, do mais antigo para o mais novo.', [['Magna Carta', '1215, na Inglaterra.'], ['Declaração francesa dos Direitos do Homem e do Cidadão', '1789.'], ['Constituição do México', '1917, com direitos sociais.'], ['Constituição de Weimar', '1919, na Alemanha.'], ['Declaração Universal dos Direitos Humanos', '1948, na ONU.']]),
    cl('Primeira, segunda ou terceira dimensão?', 'Diga a qual dimensão pertence cada direito.', [['1', 'Primeira: liberdade'], ['2', 'Segunda: igualdade'], ['3', 'Terceira: fraternidade']], [
      ['Direito de voto', '1', 'É direito político.'], ['Direito à educação', '2', 'É direito social.'], ['Direito ao meio ambiente equilibrado', '3', 'Pertence a todos, de forma coletiva.'], ['Liberdade de ir e vir', '1', 'É direito civil.'], ['Direito ao trabalho', '2', 'É direito social.']])],
  'cfoa-dhum-estatuto-ba': [cl('Está ou não está no Estatuto da Bahia?', 'Marque se a frase está de acordo com a Lei nº 13.182/2014.', [['s', 'Está de acordo'], ['n', 'Está errada']], [
    ['A população negra é definida por autodeclaração.', 's', 'É a regra do art. 2º.'],
    ['A delegacia especializada fica na Polícia Militar.', 'n', 'O art. 79 prevê a estrutura da Polícia Civil.'],
    ['A reserva de vagas é de, no mínimo, 30%.', 's', 'É a regra do art. 49.'],
    ['A reserva não alcança a contratação temporária.', 'n', 'Os processos seletivos temporários também são alcançados.'],
    ['As abordagens policiais devem ter registro e monitoramento.', 's', 'É a regra do art. 77.']])],
  'cfoa-dpen-adm-publica': [cl('Qual é o crime?', 'Leia a conduta e escolha o crime contra a Administração.', [['pe', 'Peculato'], ['cc', 'Concussão'], ['cp', 'Corrupção passiva'], ['pv', 'Prevaricação']], [
    ['O servidor exige dinheiro para liberar um alvará.', 'cc', 'O verbo é exigir.'],
    ['O servidor solicita um presente para acelerar o processo.', 'cp', 'O verbo é solicitar.'],
    ['O servidor desvia o dinheiro que guardava por causa do cargo.', 'pe', 'Ele tinha a posse em razão do cargo.'],
    ['O servidor atrasa o ato para prejudicar um desafeto.', 'pv', 'Ele age por sentimento pessoal.'],
    ['O servidor aceita promessa de vantagem indevida.', 'cp', 'Aceitar promessa já basta.']])],
  'cfoa-dpen-abuso': [cl('Há abuso de autoridade?', 'Considere que, nos casos de abuso, existe a finalidade específica que a lei exige.', [['s', 'Pode ser abuso'], ['n', 'Não é abuso']], [
    ['Entrar em casa para socorrer vítima de incêndio.', 'n', 'A lei afasta o crime quando há socorro.'],
    ['Não se identificar ao preso no momento da captura.', 's', 'É a conduta do art. 16.'],
    ['Interpretar a lei de forma diferente de outro agente.', 'n', 'Divergência de interpretação não configura abuso.'],
    ['Manter homens e mulheres presos na mesma cela.', 's', 'É a conduta do art. 21.'],
    ['Cumprir mandado judicial dentro do horário legal.', 'n', 'É cumprimento regular da ordem.']])],
  'cfoa-dpen-eca': [cl('Qual é o prazo no ECA?', 'Ligue cada situação ao limite de tempo.', [['45', '45 dias'], ['3m', '3 meses'], ['6m', '6 meses'], ['3a', '3 anos']], [
    ['Internação antes da sentença', '45', 'É o limite do art. 108.'],
    ['Período máximo da internação', '3a', 'É o limite do art. 121.'],
    ['Prestação de serviços à comunidade', '6m', 'É o limite do art. 117.'],
    ['Internação por descumprir medida anterior', '3m', 'É o limite do art. 122.'],
    ['Reavaliação da internação, no máximo a cada', '6m', 'A decisão precisa ser fundamentada.']])],
  'cfoa-port-funcoes-figuras': [cl('Qual é a função da linguagem?', 'Encontre o foco principal de cada frase.', [['r', 'Referencial'], ['e', 'Emotiva'], ['c', 'Conativa'], ['f', 'Fática'], ['m', 'Metalinguística']], [
    ['Beba água todos os dias!', 'c', 'O foco é convencer quem lê.'], ['Alô? Está me ouvindo?', 'f', 'O foco é testar o contato.'], ['Verbo é a palavra que indica ação, estado ou fenômeno.', 'm', 'A língua explica a língua.'], ['Que saudade eu sinto da minha terra!', 'e', 'O foco está em quem fala.'], ['O posto abre às oito horas.', 'r', 'O foco é informar.']])],
  'cfoa-port-redacao': [
    ord('Monte a redação', 'Toque nas partes, na ordem em que devem aparecer no texto.', [['Introdução com a tese', 'Diz o que você defende.'], ['Primeiro argumento', 'Afirma, explica e prova.'], ['Segundo argumento', 'Traz outra razão para a tese.'], ['Conclusão', 'Retoma a tese e fecha o texto.']]),
    cl('Zera, perde ponto ou está certo?', 'Use as regras do edital do CFOA de 2026.', [['z', 'Nota zero'], ['d', 'Perde 1 ponto'], ['o', 'Está certo']], [
      ['Texto com 13 linhas', 'z', 'O mínimo é de 15 linhas.'], ['Texto com 27 linhas', 'd', 'O máximo é de 25 linhas.'], ['Texto sem título', 'o', 'O título é opcional.'], ['Texto assinado no fim', 'z', 'Nenhuma marca pode identificar o candidato.'], ['Texto com caneta preta', 'o', 'O edital aceita azul ou preta.']])],
  'cfoa-hist-completa': [ord('Do ouro à Abertura', 'Toque nos fatos, do mais antigo para o mais novo.', [['Revolta de Beckman', '1684, no Maranhão.'], ['Guerra dos Mascates', '1710 a 1711, em Pernambuco.'], ['Chegada da Corte portuguesa', '1808.'], ['Revolução Pernambucana', '1817.'], ['Fundação de Brasília', '1960, no governo JK.'], ['Ato Institucional nº 5', '1968.'], ['Lei da Anistia', '1979.']])],
  'cfoa-geog-completa': [cl('Qual é o domínio morfoclimático?', 'Leia a pista e escolha o domínio.', [['am', 'Amazônico'], ['ce', 'Cerrado'], ['ca', 'Caatinga'], ['mm', 'Mares de Morros'], ['pr', 'Pradarias']], [
    ['Terras baixas, com floresta densa e muita chuva', 'am', 'É o domínio equatorial.'], ['Chapadões e árvores de galhos retorcidos', 'ce', 'Fica, principalmente, no Brasil central.'], ['Clima semiárido e rios que secam em parte do ano', 'ca', 'É o domínio do sertão nordestino.'], ['Morros arredondados e Mata Atlântica', 'mm', 'Acompanha boa parte do litoral.'], ['Coxilhas cobertas por campos', 'pr', 'Fica no sul do Rio Grande do Sul.']])],
  'cfoa-atua-2024-2026': [
    ord('Coloque os fatos em ordem', 'Toque nos fatos, do mais antigo para o mais novo.', [['Enchentes no Rio Grande do Sul', 'Maio de 2024.'], ['Cúpula do G20 no Rio de Janeiro', 'Novembro de 2024.'], ['COP30 em Belém', 'Novembro de 2025.'], ['Captura de Nicolás Maduro', 'Janeiro de 2026.'], ['Final da Copa do Mundo de 48 seleções', 'Julho de 2026.']]),
    cl('Qual lei é?', 'Ligue cada tema à lei de 2025.', [['100', 'Lei nº 15.100'], ['211', 'Lei nº 15.211'], ['270', 'Lei nº 15.270']], [
      ['Celular na escola', '100', 'Vale para a educação básica.'], ['Imposto de renda zerado até R$ 5 mil por mês', '270', 'Vale desde janeiro de 2026.'], ['Proteção de crianças na internet', '211', 'É o ECA Digital.'], ['Tributação mínima para altas rendas', '270', 'Está na mesma lei do imposto de renda.']])],
};
