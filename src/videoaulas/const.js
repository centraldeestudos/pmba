// Cenas das videoaulas de Direito Constitucional (molde em logic/cena-kit.js; falas em scripts/videoaula/roteiros.json).
const beto = [{ id: 'lara', x: 280, altura: 540 }, { id: 'beto', x: 750, altura: 620 }];
const davi = [{ id: 'maya', x: 270, altura: 500 }, { id: 'davi', x: 750, altura: 610 }];
const abre = (a, b, resposta, cor = 'cre', tam = 170) => ({ de: 'gancho', itens: [['t', 130, 84, 'azul', a, 'gancho'], ['t', 270, 84, 'cre', b, 'gancho'], ['t', 450, tam, cor, resposta, 'nao']] });
const resumo = (a, b, c) => ({ de: 'ufa', itens: [['f', 100, 70, 760, 'deb', a, 'ufa'], ['f', 100, 230, 760, 'cre', b, 'ufa:agora'], ['f', 100, 390, 760, 'ok', c, 'ufa:entendi']] });

export const ATOS = {
  'const-01-direitos': { personagens: beto, atos: [
    abre('Ordem judicial', 'vale à noite?', 'Não!', 'cre', 210),
    { de: 'nao:a', itens: [['f', 60, 60, 840, 'cre', 'Ordem judicial', 'nao:ordem'], ['t', 175, 62, 'cre', 'só durante o dia', 'nao:durante'], ['f', 60, 340, 840, 'ok', 'Flagrante', 'exc:flagrante'], ['f', 60, 465, 840, 'ok', 'Desastre', 'exc:desastre'], ['f', 60, 590, 840, 'ok', 'Prestar socorro', 'exc:prestar'], ['t', 265, 54, 'ok', 'A qualquer hora', 'exc']] },
    { de: 'reu', itens: [['f', 60, 110, 840, 'deb', 'Reunião pacífica, sem armas', 'reu'], ['t', 290, 80, 'cre', 'autorização: não precisa', 'reu:autorização'], ['t', 430, 80, 'ok', 'aviso prévio: precisa', 'reu:avisar']] },
    { de: 'ex', itens: [['t', 180, 90, 'azul', 'E se o morador', 'ex:morador'], ['t', 320, 90, 'ok', 'deixar entrar?', 'ex:deixar']] },
    { de: 'q1', pergunta: { id: 'con', texto: 'Com o consentimento do morador, a polícia pode entrar à noite?', tela: 'O morador deixou.<br>Pode entrar à noite?', opcoes: ['Pode', 'Não pode'], certa: 0, resposta: 'r1', explica: 'A proteção é do morador<br>(CF, art. 5º, XI)', quando: 'r1:proteção' } },
    { de: 'q2', pergunta: { id: 'tor', texto: 'A tortura é um crime imprescritível?', tela: 'A tortura é crime<br>imprescritível?', opcoes: ['É', 'Não é'], certa: 1, resposta: 'r2', explica: 'É inafiançável, mas prescreve.<br>O racismo não prescreve', quando: 'r2:inafiançável' } },
    resumo('Ordem judicial: só de dia', 'Reunião: aviso, sem licença', 'Tortura prescreve'),
  ] },
  'const-02-remedios': { personagens: davi, atos: [
    abre('Meus dados errados', 'num cadastro público', 'Habeas data!', 'ok', 150),
    { de: 'nao:ele', itens: [['f', 60, 40, 840, 'ok', 'Habeas data: meus dados', 'nao:ele'], ['f', 60, 185, 840, 'deb', 'Habeas corpus: ir e vir', 'hc:habeas'], ['f', 60, 330, 840, 'deb', 'Injunção: falta uma lei', 'hc:injunção'], ['f', 60, 475, 840, 'cre', 'Ação popular: bem público', 'pop:ação'], ['f', 60, 620, 840, 'azul', 'Mandado de segurança: o resto', 'ms:mandado']] },
    { de: 'ex', itens: [['t', 180, 90, 'azul', 'Posso ir direto', 'ex'], ['t', 320, 90, 'cre', 'ao juiz?', 'ex:juiz']] },
    { de: 'q1', pergunta: { id: 'rec', texto: 'No habeas data, é preciso provar que o órgão recusou o pedido?', tela: 'Habeas data: precisa provar<br>que o órgão recusou?', opcoes: ['Não precisa', 'Precisa'], certa: 1, resposta: 'r1', explica: 'Vale a recusa ou a demora<br>(Lei 9.507/1997)', quando: 'r1:vale' } },
    { de: 'q2', pergunta: { id: 'aso', texto: 'Uma associação com seis meses pode pedir mandado de segurança coletivo?', tela: 'Associação com 6 meses: cabe<br>mandado de segurança coletivo?', opcoes: ['Não cabe', 'Cabe'], certa: 0, resposta: 'r2', explica: 'Precisa de um ano<br>(CF, art. 5º, LXX)', quando: 'r2:um' } },
    resumo('Meus dados: habeas data', 'Bem público: ação popular', 'Associação: um ano'),
  ] },
  'const-03-politicos': { personagens: beto, atos: [
    abre('Naturalizado', 'pode ser senador?', 'Pode!', 'ok', 210),
    { de: 'nato', itens: [['t', 35, 74, 'azul', 'Só para natos', 'nato'], ['f', 60, 130, 840, 'cre', 'Presidente e vice', 'nato:presidente'], ['f', 60, 255, 840, 'cre', 'Presidir a Câmara ou o Senado', 'nato:câmara'], ['f', 60, 380, 840, 'cre', 'Ministro do Supremo', 'nato:ministro'], ['f', 60, 505, 840, 'deb', 'Diplomata e oficial militar', 'nato2:diplomata'], ['f', 60, 630, 840, 'deb', 'Ministro da Defesa', 'nato2:ministro']] },
    { de: 'voto', itens: [['t', 60, 80, 'azul', 'Voto facultativo', 'voto'], ['f', 60, 190, 840, 'ok', '16 e 17 anos', 'voto:dezesseis'], ['f', 60, 340, 840, 'ok', 'Maiores de 70 anos', 'voto:setenta'], ['f', 60, 490, 840, 'ok', 'Analfabetos', 'voto:analfabetos']] },
    { de: 'ex', itens: [['t', 180, 90, 'azul', 'Quem vota', 'ex:vota'], ['t', 320, 90, 'cre', 'pode se candidatar?', 'ex:candidatar']] },
    { de: 'q1', pergunta: { id: 'ana', texto: 'O analfabeto pode votar. Ele pode ser eleito?', tela: 'O analfabeto pode votar.<br>Pode ser eleito?', opcoes: ['Pode', 'Não pode'], certa: 1, resposta: 'r1', explica: 'Vota, mas é inelegível<br>(CF, art. 14, § 4º)', quando: 'r1:vota' } },
    { de: 'q2', pergunta: { id: 'cas', texto: 'A Constituição permite cassar direitos políticos?', tela: 'A Constituição permite cassar<br>direitos políticos?', opcoes: ['Não', 'Sim'], certa: 0, resposta: 'r2', explica: 'Só perda ou suspensão<br>(CF, art. 15)', quando: 'r2:só' } },
    resumo('Senador: pode naturalizado', 'Presidir o Senado: só nato', 'Cassação é proibida'),
  ] },
  'const-04-estado': { personagens: davi, atos: [
    abre('Sem lei federal,', 'o Estado legisla?', 'Pode!', 'ok', 210),
    { de: 'conc', itens: [['f', 60, 40, 840, 'cre', 'Concorrente: fazer leis', 'conc:concorrente'], ['t', 160, 54, 'cre', 'União: normas gerais<br>Estado: completa', 'conc:união'], ['f', 60, 310, 840, 'ok', 'Comum: agir', 'com:comum'], ['t', 430, 54, 'ok', 'saúde e meio ambiente', 'com:saúde'], ['f', 60, 540, 840, 'deb', 'Privativa da União', 'priv'], ['t', 660, 54, 'deb', 'direito civil e direito penal', 'priv:civil']] },
    { de: 'ex', itens: [['t', 180, 90, 'azul', 'E se a lei federal', 'ex:lei'], ['t', 320, 90, 'cre', 'chegar depois?', 'ex:chegar']] },
    { de: 'q1', pergunta: { id: 'rev', texto: 'A lei federal nova revoga a lei estadual contrária?', tela: 'A lei federal nova revoga<br>a lei estadual contrária?', opcoes: ['Revoga', 'Não revoga'], certa: 1, resposta: 'r1', explica: 'Só suspende a eficácia<br>(CF, art. 24, § 4º)', quando: 'r1:suspende' } },
    { de: 'q2', pergunta: { id: 'tri', texto: 'Direito tributário é privativo da União?', tela: 'Direito tributário<br>é privativo da União?', opcoes: ['Não', 'Sim'], certa: 0, resposta: 'r2', explica: 'É concorrente (CF, art. 24, I)', quando: 'r2:concorrente' } },
    resumo('Concorrente: fazer leis', 'Comum: agir juntos', 'Lei nova suspende, não revoga'),
  ] },
  'const-05-adm-publica': { personagens: beto, atos: [
    abre('Concurso de 2 anos', 'pode ganhar mais 3?', 'Não!', 'cre', 210),
    { de: 'val', itens: [['t', 40, 76, 'azul', 'Validade: até 2 anos', 'val'], ['l', 150, 'Edital: 1 ano', '+ 1 ano', 'ok', 'val:um'], ['l', 270, 'Edital: 2 anos', '+ 2 anos', 'ok', 'val:prorroga'], ['f', 60, 430, 840, 'deb', 'Estabilidade', 'est:estabilidade'], ['t', 550, 60, 'deb', '3 anos de exercício', 'est:três'], ['t', 635, 60, 'deb', 'e avaliação de desempenho', 'est:avaliação']] },
    { de: 'ex', itens: [['t', 180, 90, 'azul', 'Servidor estável,', 'ex:servidor'], ['t', 320, 90, 'cre', 'cargo extinto', 'ex:extinto']] },
    { de: 'q1', pergunta: { id: 'dis', texto: 'Em disponibilidade, ele recebe o valor integral ou proporcional?', tela: 'Em disponibilidade,<br>quanto ele recebe?', opcoes: ['Integral', 'Proporcional'], certa: 1, resposta: 'r1', explica: 'Ao tempo de serviço<br>(CF, art. 41, § 3º)', quando: 'r1:tempo' } },
    { de: 'q2', pergunta: { id: 'fot', texto: 'O cartaz da obra pública pode ter a foto do prefeito?', tela: 'O cartaz da obra pública pode<br>ter a foto do prefeito?', opcoes: ['Não pode', 'Pode'], certa: 0, resposta: 'r2', explica: 'Sem promoção pessoal<br>(CF, art. 37, § 1º)', quando: 'r2:promoção' } },
    resumo('Prorroga uma vez, igual prazo', 'Estável: 3 anos e avaliação', 'Cartaz sem foto do prefeito'),
  ] },
  'const-06-executivo': { personagens: davi, atos: [
    abre('48% dos válidos', 'elegem o presidente?', 'No 1º turno, não!', 'cre', 125),
    { de: 'nao:é', itens: [['t', 40, 76, 'azul', 'Para vencer no 1º turno', 'nao:é'], ['f', 60, 150, 840, 'ok', 'Mais da metade dos válidos', 'nao:metade'], ['f', 60, 330, 840, 'cre', 'Brancos e nulos: fora da conta', 'bra:brancos'], ['f', 60, 510, 840, 'deb', '2º turno: os dois mais votados', 'bra:dois']] },
    { de: 'fila', itens: [['t', 50, 76, 'azul', 'Sem presidente e sem vice', 'fila'], ['f', 60, 180, 840, 'deb', '1. Presidente da Câmara', 'fila:câmara'], ['f', 60, 340, 840, 'deb', '2. Presidente do Senado', 'fila:senado'], ['f', 60, 500, 840, 'deb', '3. Presidente do Supremo', 'fila:supremo']] },
    { de: 'ex', itens: [['t', 180, 90, 'azul', 'Quem leva o crime', 'ex:crime'], ['t', 320, 90, 'cre', 'ao juiz?', 'ex:juiz']] },
    { de: 'q1', pergunta: { id: 'pen', texto: 'Quem promove a ação penal pública: o delegado ou o Ministério Público?', tela: 'Quem promove<br>a ação penal pública?', opcoes: ['Delegado', 'Ministério Público'], certa: 1, resposta: 'r1', explica: 'É função privativa<br>(CF, art. 129, I)', quando: 'r1:função' } },
    { de: 'q2', pergunta: { id: 'jud', texto: 'O Ministério Público faz parte do Poder Judiciário?', tela: 'O Ministério Público faz parte<br>do Poder Judiciário?', opcoes: ['Não faz', 'Faz'], certa: 0, resposta: 'r2', explica: 'Instituição permanente, essencial<br>à Justiça (CF, art. 127)', quando: 'r2:instituição' } },
    resumo('Vence com mais da metade', 'Fila: Câmara, Senado, Supremo', 'MP não é do Judiciário'),
  ] },
  'const-07-seguranca': { personagens: beto, atos: [
    abre('A Polícia Militar', 'investiga o furto?', 'Não!', 'cre', 210),
    { de: 'nao:quem', itens: [['f', 60, 50, 840, 'cre', 'Polícia Civil: investiga', 'nao:civil'], ['f', 60, 220, 840, 'deb', 'Polícia Militar: patrulha', 'pm:patrulha'], ['f', 60, 390, 840, 'azul', 'Polícia Penal: presídios', 'pen:presídios'], ['f', 60, 560, 840, 'ok', 'Bombeiros: defesa civil', 'pen:bombeiros']] },
    { de: 'ex', itens: [['t', 180, 90, 'azul', 'Segurança: problema', 'ex:segurança'], ['t', 320, 90, 'cre', 'só do Estado?', 'ex:só']] },
    { de: 'q1', pergunta: { id: 'tod', texto: 'A segurança pública é responsabilidade só do Estado ou de todos?', tela: 'Segurança pública:<br>responsabilidade de quem?', opcoes: ['Só do Estado', 'De todos'], certa: 1, resposta: 'r1', explica: 'Dever do Estado, direito e<br>responsabilidade de todos (art. 144)', quando: 'r1:dever' } },
    { de: 'q2', pergunta: { id: 'mil', texto: 'A Polícia Civil apura crime militar?', tela: 'A Polícia Civil apura<br>crime militar?', opcoes: ['Não apura', 'Apura'], certa: 0, resposta: 'r2', explica: 'Infração militar fica de fora<br>(CF, art. 144, § 4º)', quando: 'r2:infrações' } },
    resumo('Civil investiga', 'Militar patrulha', 'Segurança: tarefa de todos'),
  ] },
  'const-08-ordem-social': { personagens: davi, atos: [
    abre('Nunca contribuiu:', 'recebe benefício?', 'Pode!', 'ok', 210),
    { de: 'tres', itens: [['t', 30, 72, 'azul', 'Seguridade social', 'tres'], ['f', 60, 120, 840, 'deb', 'Saúde: para todos', 'tres:saúde'], ['f', 60, 250, 840, 'cre', 'Previdência: quem contribui', 'tres:previdência'], ['f', 60, 380, 840, 'ok', 'Assistência: quem precisa', 'tres:assistência'], ['t', 520, 56, 'ok', 'idoso ou pessoa com deficiência,<br>sem meios de se manter', 'val:idoso'], ['t', 680, 76, 'ok', '1 salário mínimo', 'val:salário']] },
    { de: 'ex', itens: [['t', 180, 90, 'azul', 'E o ônibus', 'ex:ônibus'], ['t', 320, 90, 'cre', 'de graça?', 'ex:graça']] },
    { de: 'q1', pergunta: { id: 'oni', texto: 'Na Constituição, a gratuidade no ônibus urbano vale depois dos 60 ou dos 65 anos?', tela: 'Na Constituição, ônibus urbano<br>grátis depois de que idade?', opcoes: ['60 anos', '65 anos'], certa: 1, resposta: 'r1', explica: 'Maiores de 65 anos<br>(CF, art. 230, § 2º)', quando: 'r1:está' } },
    { de: 'q2', pergunta: { id: 'edu', texto: 'A educação é dever só do Estado?', tela: 'A educação é dever<br>só do Estado?', opcoes: ['Não', 'Sim'], certa: 0, resposta: 'r2', explica: 'Do Estado e da família<br>(CF, art. 205)', quando: 'r2:dever' } },
    resumo('Assistência: sem contribuir', 'Previdência: contribuindo', 'Ônibus: maiores de 65'),
  ] },
};
