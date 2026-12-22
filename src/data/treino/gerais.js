// Matérias gerais (Português, Inglês, Matemática, Informática, Humanas, Natureza, Saúde) — estilo FCC. Autoral, em revisão.
import { questoesFCC } from './fcc.js';

export const TREINO_PORT = questoesFCC('PORT', 'pmba-port', [
  ['PORT-04', 'Está de acordo com a norma-padrão a frase:', 'Haver no sentido de existir é impessoal (singular). Fazer indicando tempo também é impessoal.',
    'Havia muitas viaturas no pátio do batalhão.', ['Haviam muitas viaturas no pátio do batalhão.', 'Haver = existir fica no singular.'], ['Fazem três anos que ele ingressou na corporação.', 'Fazer indicando tempo fica no singular: faz três anos.'], ['Existe muitas razões para a mudança.', 'Existir concorda com o sujeito: existem muitas razões.'], ['Os policiais assistiram o desfile de 2 de julho.', 'Assistir (ver) pede a preposição a: assistiram ao desfile.']],
  ['PORT-05', 'O sinal indicativo de crase está empregado corretamente em:', 'Há crase antes de palavra feminina que admite artigo, quando o termo anterior exige a preposição a, e em locuções como "às vezes" e "à noite".',
    'O patrulhamento foi reforçado à noite.', ['O soldado começou à correr.', 'Não há crase antes de verbo.'], ['Entregou o relatório à ele antes do almoço.', 'Não há crase antes de pronome pessoal.'], ['Fizeram o curso de ponta à ponta.', 'Em expressões de palavras repetidas não há crase.'], ['Chegou à Salvador ontem.', 'Salvador não admite artigo ("venho de Salvador"), então não há crase.']],
  ['PORT-05', 'A palavra acentuada pela mesma regra de "polícia" é:', 'Polícia é paroxítona terminada em ditongo crescente (ia), como "história" e "série".',
    'história.', ['café.', 'Oxítona terminada em e.'], ['lâmpada.', 'Proparoxítona: todas são acentuadas.'], ['possível.', 'Paroxítona terminada em l: outra regra.'], ['saúde.', 'Acento do hiato (u tônico após vogal).']],
  ['PORT-06', 'Na frase "O policial estava cansado; contudo, concluiu a ronda", a conjunção "contudo" pode ser substituída, sem alteração de sentido, por:', 'Contudo é adversativa (oposição), como mas, porém, todavia, entretanto, no entanto.',
    'entretanto.', ['portanto.', 'É conclusiva.'], ['porque.', 'É explicativa ou causal.'], ['por conseguinte.', 'É conclusiva.'], ['conforme.', 'É conformativa.']],
  ['PORT-03', 'Na frase "Os soldados agiram rapidamente", a palavra "rapidamente" é:', 'Advérbio de modo: modifica o verbo "agiram". Palavras terminadas em -mente costumam ser advérbios.',
    'advérbio de modo.', ['adjetivo.', 'Não caracteriza substantivo; modifica o verbo.'], ['substantivo abstrato.', 'Não nomeia nada; indica como agiram.'], ['advérbio de intensidade.', 'Indica o modo da ação, não a intensidade.'], ['pronome indefinido.', 'Não substitui nem acompanha substantivo.']],
  ['PORT-02', 'No contexto "A população ratificou a decisão", o verbo "ratificou" significa:', 'Ratificar = confirmar. Não confunda com retificar = corrigir.',
    'confirmou.', ['corrigiu.', 'Isso é retificar.'], ['rejeitou.', 'É o oposto de ratificar.'], ['suspendeu.', 'Suspender é interromper; ratificar é confirmar.'], ['ignorou.', 'Ratificar é manifestar-se a favor, não ser indiferente.']],
]);

export const TREINO_ING = questoesFCC('ING', 'pmba-ing', [
  ['ING-02', 'Choose the alternative that correctly completes the sentence: "If it rains tomorrow, the parade ____ cancelled."', 'Primeira condicional: if + presente, will + verbo. Na voz passiva: will be + particípio.',
    'will be', ['would be', 'É segunda condicional (hipótese improvável), com if + passado.'], ['was', 'Não combina com tomorrow nem com a estrutura condicional.'], ['is being', 'Presente contínuo não serve para a consequência futura.'], ['had been', 'É terceira condicional (passado).']],
  ['ING-02', 'In the sentence "Officers must wear their uniforms on duty", the modal verb "must" expresses:', 'Must indica obrigação ou necessidade forte.',
    'obligation.', ['ability.', 'Ability é can.'], ['permission in the past.', 'Seria could.'], ['weak suggestion.', 'Seria might ou could.'], ['future plan.', 'Seria will ou going to.']],
  ['ING-01', 'The plural of "policeman" is:', 'Plural irregular: man → men, então policeman → policemen.',
    'policemen.', ['policemans.', 'Man tem plural irregular (men), sem -s.'], ['policemens.', 'Plural duplo: men já está no plural.'], ['policeman.', 'É o singular.'], ['polices men.', 'Forma inexistente: só a parte man vai ao plural.']],
]);

export const TREINO_MAT = questoesFCC('MAT', 'pmba-mat', [
  ['MAT-04', 'Lança-se um dado comum, de seis faces numeradas de 1 a 6. A probabilidade de sair um número par é:', 'Casos favoráveis: 2, 4 e 6 (três casos) em seis possíveis: 3/6 = 1/2.',
    '1/2.', ['1/3.', 'Contou dois números pares; são três (2, 4 e 6).'], ['1/6.', 'Contou um único caso.'], ['2/3.', 'Contou quatro casos favoráveis; são três.'], ['5/6.', 'Contou todos os números menos um.']],
  ['MAT-04', 'De quantas maneiras diferentes 4 policiais podem ser dispostos em fila para uma formatura?', 'Permutação de 4 elementos: 4! = 4 × 3 × 2 × 1 = 24.',
    '24.', ['12.', 'Dividiu 4! por 2 sem motivo.'], ['16.', 'Calculou 4², em vez de 4!.'], ['8.', 'Calculou 4 · 2.'], ['4.', 'Contou só os policiais, sem permutar.']],
  ['MAT-04', 'Um comandante precisa escolher 2 soldados entre 5 para uma missão, sem importar a ordem. O número de escolhas possíveis é:', 'Combinação: C(5,2) = (5 × 4) ÷ 2 = 10. A ordem não importa.',
    '10.', ['20.', 'Esse seria o arranjo, em que a ordem importa.'], ['5.', 'Contou só os soldados.'], ['25.', 'Calculou 5², como se o mesmo soldado pudesse ser escolhido duas vezes.'], ['15.', 'Somou 5 + 4 + 3 + 2 + 1.']],
  ['MAT-01', 'Na progressão aritmética (3, 7, 11, 15, …), o 10º termo é:', 'aₙ = a₁ + (n − 1) · r = 3 + 9 · 4 = 39.',
    '39.', ['43.', 'Usou n em vez de n − 1: 3 + 10 · 4.'], ['40.', 'Calculou 10 · 4, sem o primeiro termo.'], ['35.', 'Usou n − 2: 3 + 8 · 4.'], ['36.', 'Calculou 9 · 4, sem somar o primeiro termo.']],
  ['MAT-02', 'A função f(x) = 2x − 6 tem raiz (zero) igual a:', '2x − 6 = 0 → x = 3.',
    '3.', ['−3.', 'Erro de sinal ao isolar x.'], ['6.', 'Esqueceu de dividir por 2.'], ['−6.', 'É o termo independente.'], ['2.', 'É o coeficiente de x.']],
  ['MAT-03', 'O determinante da matriz [[2, 3], [1, 4]] é:', 'Matriz 2 × 2: ad − bc = 2 · 4 − 3 · 1 = 8 − 3 = 5.',
    '5.', ['11.', 'Somou ad + bc.'], ['−5.', 'Calculou bc − ad.'], ['8.', 'Calculou só ad.'], ['10.', 'Somou todos os elementos.']],
  ['MAT-05', 'Um triângulo retângulo tem catetos de 6 cm e 8 cm. A hipotenusa mede:', 'Pitágoras: h² = 6² + 8² = 36 + 64 = 100, então h = 10 cm.',
    '10 cm.', ['14 cm.', 'Somou os catetos.'], ['12 cm.', 'Dobrou o menor cateto.'], ['48 cm.', 'Multiplicou os catetos.'], ['7 cm.', 'Tirou a média dos catetos.']],
  ['MAT-05', 'A área de um terreno retangular de 12 m por 15 m é:', 'Área do retângulo = base × altura = 12 × 15 = 180 m².',
    '180 m².', ['54 m².', 'Esse é o perímetro, em metros: 2 × (12 + 15).'], ['27 m².', 'Somou os lados, em vez de multiplicar.'], ['150 m².', 'Multiplicou 10 × 15, trocando o 12 por 10.'], ['200 m².', 'Arredondou os lados para 10 e 20.']],
]);

export const TREINO_INFO = questoesFCC('INFO', 'pmba-info', [
  ['INFO-01', 'No LibreOffice Calc e no Microsoft Excel, a fórmula =MÉDIA(A1:A4), com os valores 4, 6, 8 e 10 nas células, retorna:', 'Média = (4 + 6 + 8 + 10) ÷ 4 = 28 ÷ 4 = 7.',
    '7.', ['28.', 'Essa é a soma.'], ['4.', 'É o menor valor, não a média.'], ['10.', 'É o maior valor, não a média.'], ['6.', 'É um dos valores, não a média.']],
  ['INFO-02', 'No Windows, o atalho que copia o item selecionado para a área de transferência é:', 'Ctrl + C copia, Ctrl + X recorta, Ctrl + V cola, Ctrl + Z desfaz.',
    'Ctrl + C.', ['Ctrl + V.', 'Cola.'], ['Ctrl + X.', 'Recorta.'], ['Ctrl + Z.', 'Desfaz.'], ['Ctrl + A.', 'Seleciona tudo.']],
  ['INFO-03', 'O protocolo usado para enviar mensagens de correio eletrônico é o:', 'SMTP envia; POP3 e IMAP recebem.',
    'SMTP.', ['POP3.', 'Recebe mensagens.'], ['IMAP.', 'Recebe e sincroniza mensagens.'], ['FTP.', 'Transfere arquivos.'], ['DNS.', 'Traduz nomes de domínio em IP.']],
  ['INFO-03', 'Mensagem que imita um banco ou órgão público para levar o usuário a informar senhas é exemplo de:', 'Phishing: golpe de engenharia social que se passa por instituição confiável.',
    'phishing.', ['firewall.', 'É proteção que filtra o tráfego.'], ['backup.', 'É cópia de segurança.'], ['spam.', 'Spam é mensagem não solicitada em massa, não necessariamente golpe.'], ['cookie.', 'Pequeno arquivo do navegador.']],
]);

export const TREINO_HIST = questoesFCC('HIST', 'pmba-hist', [
  ['HIST-04', 'A Independência do Brasil na Bahia é comemorada em 2 de julho porque, nessa data, em 1823:', 'Em 2 de julho de 1823 as tropas portuguesas deixaram Salvador, após meses de luta. É a data magna da Bahia.',
    'as tropas portuguesas deixaram Salvador.', ['Dom Pedro I proclamou a Independência às margens do Ipiranga.', 'Isso foi em 7 de setembro de 1822, em São Paulo.'], ['foi assinada a Lei Áurea, que aboliu a escravidão.', 'A Lei Áurea é de 13 de maio de 1888.'], ['foi proclamada a República no Brasil.', 'A República é de 15 de novembro de 1889.'], ['teve início a Revolta dos Malês em Salvador.', 'A Revolta dos Malês foi em 1835.']],
  ['HIST-04', 'A Revolta dos Malês (1835), em Salvador, foi:', 'Levante de africanos escravizados e libertos, muitos muçulmanos (malês), o maior levante urbano de escravizados do Brasil.',
    'um levante de africanos escravizados e libertos, muitos deles muçulmanos.', ['um movimento separatista da elite agrária que proclamou a República Bahiense.', 'Isso foi a Sabinada (1837–1838).'], ['uma revolta de alfaiates inspirada na Revolução Francesa.', 'Isso foi a Conjuração Baiana (1798).'], ['um conflito entre jesuítas e bandeirantes pela posse de indígenas.', 'Esse conflito foi colonial, nos séculos XVII e XVIII.'], ['um levante de soldados contra o recrutamento para a Guerra do Paraguai.', 'A Guerra do Paraguai foi de 1864 a 1870.']],
  ['HIST-01', 'Salvador foi a primeira capital do Brasil, fundada em 1549 por:', 'Tomé de Sousa, primeiro governador-geral, fundou Salvador em 1549. A capital foi transferida para o Rio de Janeiro em 1763.',
    'Tomé de Sousa.', ['Pedro Álvares Cabral.', 'Chegou ao Brasil em 1500.'], ['Martim Afonso de Sousa.', 'Fundou São Vicente (1532).'], ['Mem de Sá.', 'Foi o terceiro governador-geral.'], ['Duarte Coelho.', 'Foi donatário de Pernambuco.']],
  ['HIST-03', 'A Era Vargas teve início com:', 'A Revolução de 1930 levou Getúlio Vargas ao poder e encerrou a Primeira República.',
    'a Revolução de 1930.', ['a Proclamação da República, em 1889.', 'Iniciou a Primeira República.'], ['o golpe militar de 1964.', 'Iniciou a ditadura militar.'], ['a promulgação da Constituição de 1988.', 'Marca a redemocratização, muito depois de Vargas.'], ['a Independência, em 1822.', 'Iniciou o Império.']],
]);

export const TREINO_GEOG = questoesFCC('GEOG', 'pmba-geog', [
  ['GEOG-03', 'O bioma que ocupa a maior parte do território baiano é:', 'A Caatinga cobre a maior parte da Bahia, no semiárido. Há também Cerrado (oeste) e Mata Atlântica (litoral).',
    'a Caatinga.', ['o Cerrado.', 'Ocupa o oeste baiano, mas não a maior parte do estado.'], ['a Amazônia.', 'Fica no Norte e não chega à Bahia.'], ['o Pantanal.', 'Fica em Mato Grosso e Mato Grosso do Sul.'], ['a Mata Atlântica.', 'Ocupa o litoral, faixa menor que a Caatinga.']],
  ['GEOG-03', 'O principal rio que atravessa o território baiano, conhecido como "rio da integração nacional", é o:', 'O São Francisco nasce em Minas Gerais e atravessa a Bahia rumo à foz entre Alagoas e Sergipe.',
    'São Francisco.', ['Paraguaçu.', 'É rio importante, mas nasce e deságua na própria Bahia.'], ['Jequitinhonha.', 'Corta o sul da Bahia, mas não tem esse apelido.'], ['Rio de Contas.', 'É rio baiano, sem esse apelido.'], ['Tocantins.', 'Fica no Centro-Norte e não passa pela Bahia.']],
  ['GEOG-02', 'A principal fonte da matriz elétrica brasileira é a:', 'A energia hidrelétrica ainda é a maior fonte de eletricidade do Brasil, com eólica e solar em forte crescimento (a Bahia é grande produtora eólica).',
    'hidrelétrica.', ['nuclear.', 'Angra 1 e 2 respondem por parcela pequena.'], ['carvão mineral.', 'Participação pequena, concentrada no Sul.'], ['termelétrica a óleo diesel.', 'Usada em sistemas isolados e emergências.'], ['eólica.', 'Cresce rápido, mas ainda fica atrás da hidrelétrica.']],
]);

export const TREINO_ATUA = questoesFCC('ATUA', 'pmba-atua', [
  ['ATUA-01', 'Entre as características da globalização, destaca-se:', 'A globalização integra mercados, informação e culturas, apoiada nas tecnologias de comunicação e transporte.',
    'a intensificação dos fluxos de mercadorias e capitais.', ['o fim do comércio internacional entre os países ricos.', 'Ocorre o contrário: o comércio se intensifica.'], ['o isolamento econômico das nações em blocos fechados.', 'A tendência é a integração entre economias.'], ['a redução do uso da internet e das telecomunicações.', 'A internet é um dos motores da globalização.'], ['a eliminação das empresas multinacionais do mercado.', 'As multinacionais se fortalecem com a globalização.']],
  ['ATUA-03', 'A Lei Geral de Proteção de Dados Pessoais (LGPD) brasileira é a:', 'A LGPD é a Lei nº 13.709/2018, que regula o tratamento de dados pessoais.',
    'Lei nº 13.709/2018.', ['Lei nº 11.340/2006.', 'É a Lei Maria da Penha.'], ['Lei nº 8.112/1990.', 'É o estatuto dos servidores federais.'], ['Lei nº 9.455/1997.', 'É a lei de tortura.'], ['Lei nº 12.288/2010.', 'É o Estatuto da Igualdade Racial.']],
]);

export const TREINO_CNAT = questoesFCC('CNAT', 'pmba-cnat', [
  ['CNAT-01', 'Uma viatura percorre 120 km em 2 horas. Sua velocidade média é:', 'Velocidade média = distância ÷ tempo = 120 ÷ 2 = 60 km/h.',
    '60 km/h.', ['240 km/h.', 'Multiplicou distância por tempo.'], ['120 km/h.', 'Esqueceu de dividir pelo tempo.'], ['30 km/h.', 'Dividiu por 4.'], ['40 km/h.', 'Dividiu por 3, como se fossem 3 horas.']],
  ['CNAT-02', 'Uma solução com pH igual a 3 é classificada como:', 'pH < 7: ácida; pH = 7: neutra; pH > 7: básica (alcalina).',
    'ácida.', ['básica.', 'Básica é pH acima de 7.'], ['neutra.', 'Neutra é pH igual a 7.'], ['salina, sem caráter ácido ou básico.', 'Não existe essa classe na escala de pH; pH 3 é ácido.'], ['alcalina forte.', 'Alcalina é pH acima de 7.']],
  ['CNAT-02', 'O triângulo do fogo, base do combate a incêndios, é formado por:', 'Combustível, comburente (oxigênio) e calor. Tirar um deles apaga o fogo; com a reação em cadeia, forma-se o tetraedro do fogo.',
    'combustível, comburente e calor.', ['água, areia e gás carbônico.', 'São agentes extintores, não elementos do fogo.'], ['oxigênio, nitrogênio e hidrogênio.', 'Nitrogênio não alimenta a combustão; falta o calor.'], ['fumaça, chama, brasa e faísca.', 'São produtos ou sinais do fogo.'], ['calor, pressão e umidade do ar.', 'Pressão e umidade não formam o triângulo.']],
  ['CNAT-03', 'A dengue é transmitida principalmente pela picada do mosquito:', 'Aedes aegypti, que também transmite zika, chikungunya e febre amarela urbana.',
    'Aedes aegypti.', ['Anopheles.', 'Transmite a malária.'], ['Culex.', 'Pernilongo comum; transmite filariose.'], ['barbeiro.', 'Inseto (não mosquito) da doença de Chagas.'], ['flebotomíneo.', 'Mosquito-palha, da leishmaniose.']],
]);

export const TREINO_CGMED = questoesFCC('CGMED', 'pmba-cgmed', [
  ['CGMED-01', 'No atendimento a uma parada cardiorrespiratória em adulto, a compressão torácica de alta qualidade deve ter frequência de:', 'Diretrizes de RCP: 100 a 120 compressões por minuto, profundidade de 5 a 6 cm e retorno completo do tórax.',
    '100 a 120 compressões por minuto.', ['60 a 80 compressões por minuto.', 'Frequência baixa demais.'], ['140 a 160 compressões por minuto.', 'Rápida demais: o coração não se enche entre as compressões.'], ['80 a 100 compressões por minuto.', 'Fica abaixo do mínimo de 100 por minuto.'], ['120 a 140 compressões por minuto.', 'Passa do máximo de 120 por minuto.']],
  ['CGMED-01', 'O choque caracterizado por vasodilatação generalizada após exposição a um alérgeno, cujo tratamento inicial inclui adrenalina, é o:', 'Choque anafilático: reação alérgica grave. A adrenalina intramuscular é a primeira medida.',
    'anafilático.', ['hipovolêmico.', 'Decorre de perda de volume (sangramento, desidratação).'], ['cardiogênico.', 'Decorre da falha da bomba cardíaca.'], ['séptico.', 'Decorre de infecção grave.'], ['neurogênico.', 'Decorre de lesão medular.']],
  ['CGMED-02', 'A medida isolada mais eficaz para prevenir infecções relacionadas à assistência à saúde (IRAS) é:', 'A higiene das mãos é a principal medida de prevenção de IRAS, segundo a OMS.',
    'a higiene das mãos.', ['o uso rotineiro de antibióticos profiláticos em todos os pacientes.', 'Uso rotineiro aumenta a resistência bacteriana.'], ['a restrição total de visitas.', 'Não é a medida mais eficaz segundo a OMS.'], ['o uso de ar-condicionado nas enfermarias.', 'Não previne IRAS.'], ['a troca diária de todos os cateteres.', 'Troca sem indicação não é recomendada e pode aumentar riscos.']],
]);

export const TREINO_LSAU = questoesFCC('LSAU', 'pmba-lsau', [
  ['LSAU-01', 'No atendimento pré-hospitalar ao traumatizado, a sequência de avaliação primária mais difundida (XABCDE) começa por:', 'X = hemorragia exsanguinante (contenção de grandes sangramentos), depois vias aéreas (A), respiração (B), circulação (C), neurológico (D) e exposição (E).',
    'contenção de hemorragias exsanguinantes.', ['avaliação neurológica pela escala de Glasgow.', 'É o D, quarto passo.'], ['exposição completa da vítima.', 'É o E, último passo.'], ['imobilização de membros fraturados.', 'Vem depois da avaliação primária.'], ['abertura das vias aéreas com controle cervical.', 'É o A; vem depois do X.']],
]);
