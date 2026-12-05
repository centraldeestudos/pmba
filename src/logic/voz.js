// Voz do professor: leitura em voz alta com a melhor voz masculina em português disponível no aparelho,
// texto preparado para soar falado (abreviações e símbolos por extenso) e pausas nas pontuações,
// lendo frase a frase como um professor que respira entre as ideias.
// A qualidade final depende das vozes instaladas: o Microsoft Edge traz vozes “Natural” (como Antonio),
// muito próximas da fala humana; outros navegadores usam a voz do sistema.

const MASCULINAS = ['antonio', 'daniel', 'felipe', 'ricardo', 'fabio', 'fábio', 'humberto', 'donato', 'julio', 'júlio', 'nicolau', 'valerio', 'valério', 'thiago', 'marcos', 'paulo', 'cristiano', 'duarte', 'joaquim', 'macerio', 'reed', 'eddy', 'rocko', 'grandpa', 'male', 'masculin'];
const FEMININAS = ['francisca', 'maria', 'luciana', 'fernanda', 'helena', 'leila', 'thalita', 'brenda', 'manuela', 'elza', 'giovanna', 'leticia', 'letícia', 'yara', 'raquel', 'camila', 'joana', 'vitoria', 'vitória', 'sandy', 'shelley', 'flo', 'grandma', 'female', 'feminin', 'fernanda', 'ines', 'inês'];
const QUALIDADE = ['natural', 'neural', 'online', 'premium', 'enhanced', 'aprimorad'];

const tem = (nome, lista) => lista.some((p) => nome.includes(p));

// Pontua as vozes: português do Brasil, masculina e “natural” primeiro.
export function pontuarVoz(v) {
  const nome = `${v.name} ${v.voiceURI || ''}`.toLowerCase();
  const lang = (v.lang || '').toLowerCase().replace('_', '-');
  if (!lang.startsWith('pt')) return -1;
  let p = lang === 'pt-br' ? 40 : 20;
  if (tem(nome, MASCULINAS)) p += 30;
  if (tem(nome, FEMININAS)) p -= 25;
  if (tem(nome, QUALIDADE)) p += 20;
  if (v.localService === false) p += 3;
  return p;
}

export function vozesPortugues(vozes) {
  return vozes.filter((v) => pontuarVoz(v) >= 0).sort((a, b) => pontuarVoz(b) - pontuarVoz(a));
}
export const ehMasculina = (v) => tem(`${v.name}`.toLowerCase(), MASCULINAS);

export function escolherVoz(vozes, preferida = null) {
  const lista = vozesPortugues(vozes);
  return (preferida && lista.find((v) => v.name === preferida)) || lista[0] || null;
}

const ROMANOS = { I: 1, V: 5, X: 10, L: 50, C: 100 };
function romano(s) { let t = 0; for (let i = 0; i < s.length; i += 1) { const a = ROMANOS[s[i]]; const b = ROMANOS[s[i + 1]] || 0; t += a < b ? -a : a; } return t; }

// Deixa o texto com cara de fala: tira marcações e escreve por extenso o que a voz leria mal.
export function prepararTexto(t) {
  return String(t)
    .replace(/\*\*/g, '').replace(/`/g, '')
    .replace(/\b(arts?)\.\s*(\d+[º°]?(?:-[A-Z])?)\s*,\s*([IVXLC]{1,6})\b/g, (m, a, n, r) => `${a === 'arts' ? 'artigos' : 'artigo'} ${n}, inciso ${romano(r)}`)
    .replace(/(§\s*\d+[º°]?)\s*,\s*([IVXLC]{1,6})\b/g, (m, p, r) => `${p}, inciso ${romano(r)}`)
    .replace(/\barts\.\s*/g, 'artigos ').replace(/\bart\.\s*/g, 'artigo ')
    .replace(/§§\s*/g, 'parágrafos ').replace(/§\s*/g, 'parágrafo ')
    .replace(/\bn[º°]\s*/gi, 'número ').replace(/\bEx\.:\s*/g, 'Por exemplo: ').replace(/\bex\.:\s*/g, 'por exemplo: ')
    .replace(/\betc\./g, 'etcétera').replace(/\bp\.p\./g, 'pontos percentuais')
    .replace(/R\$\s*([\d.]+(?:,\d+)?)/g, '$1 reais')
    .replace(/\s*→\s*/g, ', então, ').replace(/\s*×\s*/g, ' vezes ').replace(/\s*÷\s*/g, ' dividido por ')
    .replace(/(\d)\s*−\s*(\d)/g, '$1 menos $2').replace(/\s*≥\s*/g, ' maior ou igual a ').replace(/\s*≤\s*/g, ' menor ou igual a ')
    .replace(/(\S)\s*=\s*(\S)/g, '$1 igual a $2').replace(/\s*≠\s*/g, ' diferente de ')
    .replace(/\s*\/\s*(?=[A-ZÁÉÍÓÚ])/g, ', ')
    .replace(/\bn\(([^()]+)\)/g, 'n de $1')
    .replace(/\s*∪\s*/g, ' união ').replace(/\s*∩\s*/g, ' interseção ').replace(/\s*⊂\s*/g, ' está contido em ').replace(/\s*∈\s*/g, ' pertence a ').replace(/∅/g, 'conjunto vazio')
    .replace(/([A-Za-z0-9)])\s*−\s*([A-Za-z0-9(])/g, '$1 menos $2').replace(/\s*−\s*/g, ' menos ')
    .replace(/√\s*\(?([^\s)]+)\)?/g, 'raiz de $1').replace(/²/g, ' ao quadrado').replace(/³/g, ' ao cubo').replace(/\s*≈\s*/g, ' aproximadamente ')
    .replace(/x̄/g, 'x barra').replace(/ŷ/g, 'y chapéu').replace(/σ/g, 'sigma').replace(/μ/g, 'mi').replace(/α/g, 'alfa').replace(/β/g, 'beta').replace(/Σ/g, 'soma de')
    .replace(/[₀₁₂₃₄₅₆₇₈₉]+/g, (m) => ' ' + [...m].map((c) => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).join(''))
    .replace(/\s*·\s*/g, ' vezes ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

// Divide em frases e define a pausa depois de cada uma (em milissegundos), como na leitura de um professor.
export function frasesComPausas(blocos) {
  const out = [];
  for (const bloco of blocos) {
    const texto = prepararTexto(bloco);
    if (!texto) continue;
    const partes = texto.match(/[^.!?;:]+[.!?;:]+["”’)]*|[^.!?;:]+$/g) || [texto];
    partes.forEach((p, i) => {
      const f = p.trim(); if (!f) return;
      const fim = f.replace(/["”’)]+$/, '').slice(-1);
      let pausa = fim === '?' || fim === '!' ? 520 : fim === '.' ? 480 : fim === ';' ? 320 : fim === ':' ? 360 : 260;
      if (i === partes.length - 1) pausa = 750; // fim do parágrafo: respiro maior
      out.push({ texto: f, pausa });
    });
  }
  return out;
}

// Leitor com fila própria (evita o corte de falas longas em alguns navegadores e permite pausar entre frases).
export function criarLeitor(synth = globalThis.speechSynthesis, Utter = globalThis.SpeechSynthesisUtterance) {
  let fila = []; let i = 0; let timer = null; let pausado = false; let ativo = false; let opts = {};
  const proxima = () => {
    if (!ativo || pausado) return;
    if (i >= fila.length) { ativo = false; opts.onFim?.(); return; }
    const { texto, pausa } = fila[i];
    const u = new Utter(texto);
    u.lang = 'pt-BR';
    if (opts.voz) { u.voice = opts.voz; u.lang = opts.voz.lang; }
    const natural = opts.voz && tem(opts.voz.name.toLowerCase(), QUALIDADE);
    u.rate = (opts.velocidade || 1) * (natural ? 1 : 0.95);
    u.pitch = opts.voz && !ehMasculina(opts.voz) ? 0.85 : natural ? 1 : 0.95;
    u.onend = () => { i += 1; timer = setTimeout(proxima, pausa / (opts.velocidade || 1)); };
    u.onerror = () => { i += 1; timer = setTimeout(proxima, 100); };
    synth.speak(u);
  };
  return {
    ler(blocos, o = {}) { this.parar(); opts = o; fila = frasesComPausas(blocos); i = 0; ativo = true; pausado = false; proxima(); },
    pausar() { pausado = true; clearTimeout(timer); synth.pause(); },
    continuar() { if (!ativo) return; const estava = pausado; pausado = false; synth.resume(); if (estava && !synth.speaking) proxima(); },
    parar() { ativo = false; pausado = false; clearTimeout(timer); fila = []; i = 0; synth?.cancel(); },
    get ativo() { return ativo; },
  };
}
