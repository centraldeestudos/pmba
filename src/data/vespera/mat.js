// Resumo de véspera — MAT. Montado a partir das aulas e questões do app. Em revisão.
export const VESPERA_MAT = {
  "MAT-01": {
    "cai": [
      "Em PA, erro clássico é esquecer o \"(n - 1)\" e multiplicar r por n.",
      "Dízima periódica (0,333…) é **racional (ℚ)**; raiz quadrada de número não quadrado perfeito (√2) é **irracional**.",
      "Para achar iⁿ, divida n por 4 e use o resto como expoente de i.",
      "**Conjuntos numéricos:** Naturais (ℕ = {0, 1, 2…}), Inteiros (ℤ), Racionais (ℚ = frações p/q com q ≠ 0), Irracionais (ex.: √2, π), Reais (ℝ = ℚ ∪ Irracionais) e **Complexos** (ℂ: z = a + bi, com i² = -1).",
      "**PA (Progressão Aritmética):** cada termo soma uma razão constante r. Termo geral: **aₙ = a₁ + (n - 1)·r**. Soma dos n termos: **Sₙ = (a₁ + aₙ)·n / 2**.",
      "**PG (Progressão Geométrica):** cada termo multiplica por uma razão constante q. Termo geral: **aₙ = a₁ · q^(n-1)**. Soma finita (q ≠ 1): **Sₙ = a₁·(qⁿ - 1)/(q - 1)**.",
      "**Números Complexos:** forma algébrica z = a + bi (parte real a, imaginária b); módulo |z| = √(a² + b²); forma trigonométrica z = |z|·(cos θ + i·sen θ). Potências de i repetem a cada 4: i⁰=1, i¹=i, i²=-1, i³=-i.",
      "**PA na prática:** se a razão r > 0 é crescente; r < 0 é decrescente; r = 0 é constante. A média aritmética de três termos consecutivos é o termo do meio."
    ],
    "numeros": [
      "PA: aₙ = a₁ + (n - 1)·r; Sₙ = (a₁ + aₙ)·n / 2.",
      "PG: aₙ = a₁ · q^(n-1); S∞ = a₁ / (1 - q) para |q| < 1.",
      "Complexos: i² = -1; |a + bi| = √(a² + b²).",
      "Inclusão: ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ ⊂ ℂ."
    ],
    "pegadinhas": [
      "**Erro comum:** usar n em vez de (n - 1) no termo geral. **Certo:** Do 1º ao 10º termo há 9 intervalos, não 10.",
      "**Erro comum:** classificar dízima periódica como irracional. **Certo:** Toda dízima periódica pode ser escrita como fração (racional).",
      "**Erro comum:** confundir i² = -1 com i = -1. **Certo:** A unidade imaginária satisfaz i² = -1.",
      "**Alternativa errada:** \"infinita (não converge)\". Como |q| = 1/2 < 1, a soma converge."
    ],
    "base": [
      "Portal da Matemática OBMEP – Ensino Médio — Conjuntos numéricos, PA/PG, funções, matrizes, análise combinatória, probabilidade, geometria e trigonometria.",
      "Wikipédia em português — “Progressão aritmética” — Termo geral e soma dos n primeiros termos."
    ]
  },
  "MAT-02": {
    "cai": [
      "Em problemas de máximo ou mínimo de função quadrática, leia se a pergunta pede **xᵥ** (qual quantidade) ou **yᵥ** (qual o valor máximo).",
      "Na exponencial aˣ, se a > 1 é crescente; se 0 < a < 1 é decrescente.",
      "Nunca esqueça a condição de existência do logaritmo: logaritmando > 0.",
      "**Função do 1º grau (afim):** f(x) = ax + b (reta). Se a > 0, crescente; se a < 0, decrescente; b é onde corta o eixo y.",
      "**Função do 2º grau (quadrática):** f(x) = ax² + bx + c (parábola). Concavidade para cima se a > 0 (tem mínimo); para baixo se a < 0 (tem máximo). Vértice: **xᵥ = -b/(2a)** e **yᵥ = -Δ/(4a)**.",
      "**Exponencial e Logarítmica:** são inversas entre si. Exponencial: f(x) = aˣ (a > 0, a ≠ 1). Logaritmo: **logₐ(b) = x ⇔ aˣ = b** (com b > 0, a > 0, a ≠ 1).",
      "**Polinômios e equações:** o grau é o maior expoente de x. Pelo **Teorema do Resto**, o resto da divisão de P(x) por (x - r) é P(r). Se P(r) = 0, r é raiz.",
      "**Função modular:** f(x) = |x| devolve sempre valor não negativo (|x| = x se x ≥ 0; -x se x < 0).",
      "**Propriedades de logaritmos:** log(A·B) = log A + log B; log(A/B) = log A - log B; log(Aⁿ) = n·log A."
    ],
    "numeros": [
      "Bhaskara: Δ = b² - 4ac; x = (-b ± √Δ)/(2a).",
      "Vértice: xᵥ = -b/(2a); yᵥ = -Δ/(4a).",
      "Logaritmo: logₐ b = x ⇔ aˣ = b (b > 0, a > 0, a ≠ 1).",
      "Teorema do Resto: resto de P(x) ÷ (x - r) é P(r)."
    ],
    "pegadinhas": [
      "**Erro comum:** esquecer de inverter o sinal da inequação ao multiplicar por negativo. **Certo:** -x > 5 vira x < -5.",
      "**Erro comum:** trocar xᵥ por yᵥ na resposta final. **Certo:** Confira se o enunciado pede a entrada (x) ou o valor máximo (y).",
      "**Erro comum:** achar que log(A + B) = log A + log B. **Certo:** A soma de logs equivale ao log do PRODUTO: log(A·B)."
    ],
    "base": [
      "Portal da Matemática OBMEP – Ensino Médio — Conjuntos numéricos, PA/PG, funções, matrizes, análise combinatória, probabilidade, geometria e trigonometria.",
      "Wikipédia em português — “Função quadrática” — Parábola, concavidade, raízes e coordenadas do vértice."
    ]
  },
  "MAT-03": {
    "cai": [
      "Na multiplicação de matrizes, em geral **A·B ≠ B·A** (não é comutativa).",
      "Em determinante 2×2, atenção ao sinal negativo da diagonal secundária: se b·c for negativo, menos com menos vira mais.",
      "D ≠ 0 garante solução única (SPD); D = 0 significa que NÃO há solução única (pode ser SPI ou SI).",
      "**Matriz** é uma tabela de números organizada em m linhas e n colunas (ordem m×n). Soma e subtração só existem para matrizes da **mesma ordem**; multiplicação Aₘₓₚ · Bₚₓₙ exige que o nº de colunas de A seja igual ao nº de linhas de B.",
      "**Determinante** é um número associado a uma matriz **quadrada**. Ordem 2: **det = a·d - b·c** (diagonal principal menos secundária). Ordem 3: **Regra de Sarrus**.",
      "**Sistemas lineares:** podem ser **SPD** (Sistema Possível e Determinado — solução única), **SPI** (Possível e Indeterminado — infinitas soluções) ou **SI** (Impossível — nenhuma solução).",
      "**Regra de Cramer:** para sistema n×n, se o determinante da matriz dos coeficientes **D ≠ 0**, o sistema é **SPD** (solução única: xᵢ = Dᵢ / D). Se **D = 0**, o sistema é SPI ou SI (nunca SPD).",
      "**Escalonamento (eliminação de Gauss):** método geral que funciona para qualquer sistema linear, transformando-o em formato triangular equivalente."
    ],
    "numeros": [
      "Produto Aₘₓₚ · Bₚₓₙ gera matriz m×n.",
      "det 2×2 = (produto diag. principal) - (produto diag. secundária).",
      "SPD: solução única (D ≠ 0).",
      "SPI: infinitas soluções; SI: sem solução (ambos com D = 0)."
    ],
    "pegadinhas": [
      "**Erro comum:** achar que A·B = B·A para quaisquer matrizes. **Certo:** A multiplicação de matrizes em geral não é comutativa.",
      "**Erro comum:** dizer que D = 0 sempre significa sistema impossível. **Certo:** Pode ser impossível (SI) OU indeterminado (SPI).",
      "**Erro comum:** somar matrizes de ordens diferentes. **Certo:** Só se somam matrizes com mesmo nº de linhas e colunas.",
      "**Alternativa errada:** \"possui obrigatoriamente uma única solução\". Solução única exige D ≠ 0."
    ],
    "base": [
      "Portal da Matemática OBMEP – Ensino Médio — Conjuntos numéricos, PA/PG, funções, matrizes, análise combinatória, probabilidade, geometria e trigonometria.",
      "Wikipédia em português — “Matriz (matemática)” — Definição, operações e não comutatividade do produto."
    ]
  },
  "MAT-04": {
    "cai": [
      "Pergunte sempre: \"se eu trocar Ana e Bruno de lugar, forma uma nova opção?\" Sim → Arranjo/PFC; Não → Combinação.",
      "Em probabilidade com \"pelo menos um\", calcule 1 - P(nenhum): costuma ser muito mais rápido.",
      "0! = 1 (nunca zero).",
      "**Princípio Fundamental da Contagem (PFC):** se uma escolha tem m modos e a seguinte tem n modos, juntas têm **m × n** modos.",
      "**A ordem importa?** Se trocar a ordem muda o resultado (pódio, senha, cargos distintos), é **Arranjo** (Aₙ,ₚ = n!/(n-p)!) ou **Permutação** (quando usa todos: Pₙ = n!). Se a ordem NÃO importa (comissão, equipe sem cargos), é **Combinação**: **Cₙ,ₚ = n! / [p!(n-p)!]**.",
      "**Probabilidade:** em espaço equiprovável, **P(A) = casos favoráveis / casos possíveis**, sempre entre 0 e 1 (ou 0% a 100%).",
      "**Permutação com repetição:** se há elementos repetidos (anagramas de \"BAHIA\", com dois As), divide-se pelos fatoriais das repetições: P = 5! / 2! = 60.",
      "**Binômio de Newton:** (a + b)ⁿ = Σ Cₙ,ₖ · aⁿ⁻ᵏ · bᵏ. Os coeficientes binomiais formam o Triângulo de Pascal.",
      "**Regras de probabilidade:** evento complementar **P(Aᶜ) = 1 - P(A)**; união **P(A ∪ B) = P(A) + P(B) - P(A ∩ B)**; eventos independentes **P(A ∩ B) = P(A)·P(B)**."
    ],
    "numeros": [
      "Permutação simples: Pₙ = n!.",
      "Arranjo simples: Aₙ,ₚ = n! / (n - p)!.",
      "Combinação simples: Cₙ,ₚ = n! / [p!(n - p)!].",
      "Probabilidade: P(A) = n(A) / n(Ω), com 0 ≤ P(A) ≤ 1."
    ],
    "pegadinhas": [
      "**Erro comum:** usar Arranjo quando o enunciado pede comissão/dupla sem cargos. **Certo:** Se a ordem não muda o grupo, divida por p! (Combinação).",
      "**Erro comum:** esquecer de subtrair a interseção em P(A ∪ B). **Certo:** Se A e B podem ocorrer juntos, subtraia P(A ∩ B).",
      "**Erro comum:** calcular 0! = 0. **Certo:** Por definição, 0! = 1."
    ],
    "base": [
      "Portal da Matemática OBMEP – Ensino Médio — Conjuntos numéricos, PA/PG, funções, matrizes, análise combinatória, probabilidade, geometria e trigonometria.",
      "Wikipédia em português — “Análise combinatória” — PFC, permutações, arranjos, combinações e Binômio de Newton."
    ]
  },
  "MAT-05": {
    "cai": [
      "Todo sólido \"com ponta\" (pirâmide e cone) divide o volume por 3.",
      "Na equação da circunferência (x - a)² + (y - b)² = r², o número à direita é **r²**, não r (lembre de tirar a raiz!).",
      "Memorize os ângulos notáveis 30°, 45° e 60°: caem constantemente.",
      "**Geometria Plana:** área do retângulo = b·h; triângulo = (b·h)/2; trapézio = (B+b)·h/2; círculo = **πr²** (comprimento = **2πr**).",
      "**Geometria Espacial:** volume de prisma e cilindro = **A_base · h**; volume de pirâmide e cone = **(A_base · h) / 3**; esfera: **V = (4/3)πr³**.",
      "**Trigonometria no triângulo retângulo:** sen θ = cateto oposto / hipotenusa; cos θ = cateto adjacente / hipotenusa; tg θ = oposto / adjacente. Relação fundamental: **sen²θ + cos²θ = 1**.",
      "**Geometria Analítica:** distância entre A(x₁, y₁) e B(x₂, y₂): **d = √[(x₂-x₁)² + (y₂-y₁)²]**. Equação reduzida da reta: **y = mx + n** (m = coeficiente angular). Circunferência de centro (a, b) e raio r: **(x - a)² + (y - b)² = r²**.",
      "**Ângulos notáveis:** 30° (sen = 1/2, cos = √3/2, tg = √3/3); 45° (sen = √2/2, cos = √2/2, tg = 1); 60° (sen = √3/2, cos = 1/2, tg = √3).",
      "**Semelhança:** se dois triângulos são semelhantes na razão k, perímetros variam por k, áreas por **k²** e volumes por **k³**."
    ],
    "numeros": [
      "Pitágoras: a² = b² + c².",
      "Sólidos: V_prisma/cilindro = A_b·h; V_pirâmide/cone = A_b·h/3; V_esfera = (4/3)πr³.",
      "Analítica: d = √[(Δx)² + (Δy)²]; circunferência (x-a)² + (y-b)² = r².",
      "Trigonometria: sen²θ + cos²θ = 1; sen 30° = 1/2."
    ],
    "pegadinhas": [
      "**Erro comum:** esquecer de dividir por 3 no volume de cone e pirâmide. **Certo:** Sólidos com ponta sempre têm fator 1/3.",
      "**Erro comum:** ler r² como se fosse o raio na equação da circunferência. **Certo:** Em (x-1)² + (y-2)² = 25, o raio é √25 = 5.",
      "**Erro comum:** trocar seno (oposto) por cosseno (adjacente). **Certo:** Use \"SOH-CAH-TOA\": Seno = Oposto/Hipotenusa."
    ],
    "base": [
      "Portal da Matemática OBMEP – Ensino Médio — Conjuntos numéricos, PA/PG, funções, matrizes, análise combinatória, probabilidade, geometria e trigonometria.",
      "Wikipédia em português — “Geometria plana” — Áreas de polígonos e círculos; semelhança de triângulos."
    ]
  }
};
