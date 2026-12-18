// Laboratórios interativos — Aulas específicas das Trilhas de Oficial (ING, CNAT, LSAU, CGMED).
const cls = (titulo, instrucao, categorias, itens) => [{ tipo: 'classificar', titulo, instrucao, categorias, itens }];

export const LABS_OFICIAL = {
  'ing-01-leitura-nomes': cls('A / AN e falsos cognatos', 'Classifique cada expressão em inglês como correta ou incorreta.', [['ok', 'Correta'], ['x', 'Incorreta']], [
    ['an hour (h mudo, som de vogal)', 'ok', 'O artigo segue o som inicial, não a grafia.'],
    ['a university (som inicial /juː/)', 'ok', 'Som consonantal pede o artigo “a”.'],
    ['many informations', 'x', '“Information” é incontável: use “much information”.'],
    ['“actually” significa “atualmente”', 'x', 'Falso cognato: “actually” significa “na verdade”.'],
  ]),

  'ing-02-verbos-condicionais': cls('Modais, passiva e condicionais', 'Associe cada frase à estrutura gramatical em inglês.', [['mod', 'Modal verb'], ['pas', 'Voz passiva'], ['if', 'Condicional']], [
    ['You must follow the safety rules.', 'mod', '“Must” indica obrigação forte (sem “to”).'],
    ['The case was solved by the team.', 'pas', 'To be no passado + past participle.'],
    ['If it rains, we will stay inside.', 'if', 'First Conditional: If + Present, will + verbo.'],
    ['You will not pass unless you study.', 'if', '“Unless” equivale a “if … not” (a menos que).'],
  ]),

  'cnat-01-fisica': cls('Transferência de calor e eletricidade', 'Classifique cada fenômeno físico corretamente.', [['cal', 'Calor'], ['mec', 'Mecânica'], ['ele', 'Eletricidade']], [
    ['Ar quente e fumaça sobem em um incêndio', 'cal', 'Convecção térmica (ocorre em fluidos).'],
    ['Calor do Sol chega à Terra pelo vácuo', 'cal', 'Irradiação térmica (ondas eletromagnéticas).'],
    ['72 km/h = 20 m/s', 'mec', 'Divide por 3,6 para converter km/h em m/s.'],
    ['U = R · i e P = U · i', 'ele', '1ª Lei de Ohm e potência elétrica.'],
  ]),

  'cnat-02-quimica': cls('pH, ligações e combustão', 'Separe os conceitos químicos corretamente.', [['ph', 'Escala de pH'], ['lig', 'Ligações'], ['comb', 'Combustão']], [
    ['pH = 2 (a 25 °C) → meio ácido', 'ph', 'Abaixo de 7 é ácido; quanto menor, mais ácido.'],
    ['pH = 11 (a 25 °C) → meio básico', 'ph', 'Acima de 7 é básico/alcalino.'],
    ['NaCl: transferência de elétrons (metal + ametal)', 'lig', 'Ligação iônica.'],
    ['Falta de O₂ gera monóxido de carbono (CO)', 'comb', 'Combustão incompleta em ambiente confinado.'],
  ]),

  'cnat-03-biologia': cls('Vacina × Soro e Epidemiologia', 'Classifique cada situação de saúde e ecologia.', [['vac', 'Vacina'], ['sor', 'Soro'], ['epi', 'Epidemiologia']], [
    ['Contém antígenos e gera memória (ativa)', 'vac', 'Imunização preventiva.'],
    ['Contém anticorpos prontos (passiva)', 'sor', 'Uso emergencial/curativo (ex.: antiofídico).'],
    ['Endemia: ocorrência habitual e esperada', 'epi', 'Mantém-se constante dentro do padrão da região.'],
    ['Pandemia: epidemia em escala mundial', 'epi', 'Atinge múltiplos continentes.'],
  ]),

  'lsau-01-legislacao-saude': cls('SPSM-BA e Portaria MS 2.048/2002', 'Associe cada conceito à norma correspondente.', [['spsm', 'Lei Est. 14.265/2020'], ['port', 'Portaria 2.048/2002']], [
    ['Reserva remunerada, reforma e pensão militar', 'spsm', 'Pilares do Sistema de Proteção Social dos Militares.'],
    ['Regulação Médica das Urgências (médico regulador)', 'port', 'Elemento ordenador da rede estadual de urgências.'],
    ['SBV (básico) × SAV (avançado com médico)', 'port', 'Modalidades do atendimento pré-hospitalar móvel.'],
    ['Simetria às normas gerais da Lei 13.954/2019', 'spsm', 'Adequação estadual do custeio e inatividade militar.'],
  ]),

  'cgmed-01-emergencias': cls('Classifique a emergência clínica', 'Identifique o tipo de choque ou crise hipertensiva.', [['ch', 'Tipo de choque'], ['ha', 'Crise hipertensiva']], [
    ['Pneumotórax hipertensivo → choque obstrutivo', 'ch', 'Obstáculo mecânico ao retorno venoso.'],
    ['Anafilaxia → adrenalina IM imediata', 'ch', 'Choque distributivo; adrenalina é 1ª linha.'],
    ['PA ≥ 180×120 com LOA aguda → emergência (IV)', 'ha', 'Lesão de órgão-alvo define emergência hipertensiva.'],
    ['PA ≥ 180×120 sem LOA aguda → urgência (VO)', 'ha', 'Redução gradual por via oral.'],
  ]),

  'cgmed-02-cirurgia-saude': cls('Cirurgia segura, IRAS e SUS', 'Julgue cada conduta como correta ou incorreta.', [['ok', 'Correta'], ['x', 'Incorreta']], [
    ['Antibioticoprofilaxia: 30–60 min antes da incisão', 'ok', 'Garante concentração tecidual no momento do corte.'],
    ['Higienização das mãos é a medida isolada mais eficaz contra IRAS', 'ok', '5 momentos preconizados pela OMS/ANVISA.'],
    ['SUS doutrinários: Universalidade, Integralidade e Equidade', 'ok', 'Três pilares doutrinários clássicos do SUS.'],
    ['Na REMIT há queda brusca de cortisol e adrenalina', 'x', 'Na REMIT ocorre ELEVAÇÃO de cortisol, catecolaminas e ADH.'],
  ]),
};
