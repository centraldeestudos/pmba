// Camada de jogo da trilha: recompensas por toque (sempre ligadas a um pouco de estudo),
// baús, estrelas por aula e o desafio “Combine os pares” com tempo.
// Nada aqui inventa desempenho: cada ponto vem de uma resposta certa ou de uma etapa concluída.

export const XP_BONUS = { personagem: 5, bau: 15, pares: 10, perfeito: 10 };
export const TEMPO_PARES = 90; // segundos
export const PARES_POR_TELA = 5;

const limpar = (t) => String(t).replace(/\*\*/g, '').replace(/\s+/g, ' ').trim().replace(/\.$/, '');

// Embaralhamento estável a partir de uma semente (o mesmo sorteio para o mesmo dia e a mesma aula).
export function sementeDe(texto) { let h = 2166136261; for (const c of String(texto)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h || 1; }
export function embaralhar(lista, semente = 1) {
  const a = [...lista]; let s = semente >>> 0 || 1;
  for (let i = a.length - 1; i > 0; i -= 1) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Pares para combinar: perguntas da revisão → respostas, comparações da analogia e erro → correção.
export function paresDaAula(a) {
  const brutos = [
    ...(a.revisao || []).map(([p, r]) => [p, r]),
    ...(a.analogia?.correspondencias || []).map(([x, y]) => [x, y]),
    ...(a.errosFrequentes || []).map(([e, c]) => [`Erro: ${e}`, c]),
  ];
  const vistos = new Set(); const out = [];
  for (const [e, d] of brutos) {
    const esq = limpar(e); const dir = limpar(d);
    if (!esq || !dir || esq.length > 95 || dir.length > 70 || vistos.has(dir.toLowerCase()) || vistos.has(esq.toLowerCase())) continue;
    vistos.add(dir.toLowerCase()); vistos.add(esq.toLowerCase());
    out.push([esq, dir]);
  }
  return out;
}
export const temPares = (a) => paresDaAula(a).length >= 4;

// Pergunta relâmpago (tocar num personagem): uma pergunta da revisão com 3 alternativas.
export function perguntaRelampago(aula, outras = [], semente = 1) {
  const itens = (aula.revisao || []).filter(([p, r]) => p && r && limpar(r).length <= 80);
  if (!itens.length) return null;
  const [p, r] = embaralhar(itens, semente)[0];
  const certa = limpar(r);
  const candidatas = [...(aula.revisao || []), ...outras.flatMap((o) => o.revisao || [])].map(([, x]) => limpar(x))
    .filter((x) => x && x.toLowerCase() !== certa.toLowerCase() && x.length <= 80);
  const erradas = [...new Set(embaralhar(candidatas, semente + 7))].slice(0, 2);
  if (erradas.length < 2) return null;
  return { pergunta: limpar(p), opcoes: embaralhar([certa, ...erradas], semente + 13), certa };
}

// Registro de bônus no estado (somado ao XP em plano.xpTotal).
export function jaGanhou(s, tipo, id, data = null) {
  return (s.bonus || []).some((b) => b.tipo === tipo && b.id === id && (data === null || b.data === data));
}
export function registrarBonus(s, tipo, id, xp, data) {
  s.bonus = s.bonus || [];
  s.bonus.push({ tipo, id, xp, data });
  return xp;
}
export const xpDeBonus = (s) => (s.bonus || []).reduce((t, b) => t + (b.xp || 0), 0);

// Resultado do “Combine os pares”: venceu = terminou no tempo; perfeito = no tempo e sem erros.
export function registrarPares(s, aulaId, { tempo, erros, completou }, data) {
  s.pares = s.pares || {};
  const ant = s.pares[aulaId] || { venceu: false, perfeito: false, melhorTempo: null, jogadas: 0 };
  const venceu = completou && tempo <= TEMPO_PARES;
  const perfeito = venceu && erros === 0;
  let xp = 0;
  if (venceu && !ant.venceu) xp += registrarBonus(s, 'pares', aulaId, XP_BONUS.pares, data);
  if (perfeito && !ant.perfeito) xp += registrarBonus(s, 'perfeito', aulaId, XP_BONUS.perfeito, data);
  s.pares[aulaId] = { venceu: ant.venceu || venceu, perfeito: ant.perfeito || perfeito, jogadas: ant.jogadas + 1,
    melhorTempo: venceu ? Math.min(tempo, ant.melhorTempo ?? Infinity) : ant.melhorTempo };
  return { venceu, perfeito, xp };
}

// Estrelas da aula: 1 concluir a aula, 2 vencer os pares no tempo, 3 vencer sem errar.
export function estrelasAula(s, aulaId) {
  const p = s.pares?.[aulaId];
  return (s.licoes?.[aulaId]?.concluidaEm ? 1 : 0) + (p?.venceu ? 1 : 0) + (p?.perfeito ? 1 : 0);
}

// ---------- Rodada da turma (5 questões) e desafio do baú (3 questões) ----------
// Tocar num personagem abre 5 questões do trecho da trilha onde ele está. As respostas entram
// como tentativas reais (contexto 'personagem'); o XP vem só dos acertos (ver plano.xpTotal).
export const QUESTOES_RODADA = 5;
export const QUESTOES_BAU = 3;
export const CONTEXTOS_SO_ACERTO = ['personagem', 'bau', 'desafio'];

// Tópicos do trecho: o tópico do personagem/baú e os vizinhos indicados.
export function topicosDoTrecho(topicos, inicio, fim) {
  return topicos.slice(Math.max(0, inicio), Math.min(topicos.length, fim + 1)).map((t) => t.id || t);
}

// Escolhe n questões: primeiro as do trecho (as ainda não feitas antes), depois o resto da matéria.
export function escolherQuestoes(questoes, topicosTrecho, { n = QUESTOES_RODADA, semente = 1, feitas = new Set(), disciplina = null } = {}) {
  const ordenar = (lista) => embaralhar(lista, semente).sort((a, b) => Number(feitas.has(a.id)) - Number(feitas.has(b.id)));
  const doTrecho = ordenar(questoes.filter((q) => topicosTrecho.includes(q.topico)));
  const daMateria = disciplina ? ordenar(questoes.filter((q) => q.disciplina === disciplina && !topicosTrecho.includes(q.topico))) : [];
  return [...doTrecho, ...daMateria].slice(0, n).map((q) => q.id);
}

// Guarda a última rodada do personagem: true = acerto (estrela amarela), false = erro ou sem resposta (branca).
export function registrarRodada(s, id, resultados, data, n = QUESTOES_RODADA) {
  const estrelas = Array.from({ length: n }, (_, i) => resultados[i] === true);
  s.rodadas = s.rodadas || {};
  s.rodadas[id] = { estrelas, data };
  return estrelas.filter(Boolean).length;
}
export function estrelasPersonagem(s, id, n = QUESTOES_RODADA) {
  const r = s.rodadas?.[id];
  return Array.from({ length: n }, (_, i) => Boolean(r?.estrelas?.[i]));
}
export const rodadaFeitaHoje = (s, id, data) => s.rodadas?.[id]?.data === data;

// Baú: depois do desafio de 3 questões ele abre e o XP do dia conta em dobro.
export function ativarXPDobro(s, data) {
  s.xpDobro = s.xpDobro || [];
  if (!s.xpDobro.includes(data)) s.xpDobro.push(data);
}
export const xpDobroHoje = (s, data) => (s.xpDobro || []).includes(data);

// ---------- Modo Pegadinha ----------
export const questoesPegadinha = (questoes) => questoes.filter((q) => q.pegadinha === true);
