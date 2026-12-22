// Simulado completo cronometrado e relatório de onde o aluno perde pontos (item 13 do roteiro).

// Sorteia as questões do simulado completo seguindo a matriz do edital (quantidade por matéria),
// com preferência pelas que o aluno ainda não fez. A ordem das matérias é a do edital.
export function montarCompleto(questoes, disciplinas, { feitas = new Set(), sorte = Math.random } = {}) {
  const ids = [];
  // Edital por bloco (ex.: Cebraspe, itens divididos entre as matérias do grupo): a cota vem do bloco.
  const cota = (d) => d.questoes || (d.itensBloco ? Math.round(d.itensBloco / disciplinas.filter((x) => x.grupo === d.grupo).length) : 0);
  for (const d of disciplinas) {
    if (!cota(d)) continue;
    // Matéria de trilha pode juntar assuntos de várias disciplinas: aí a escolha é pelo assunto.
    const tids = d.fontesDisc && new Set(d.topicos.map((t) => t.id));
    const qs = questoes.filter((q) => (tids ? tids.has(q.topico) : q.disciplina === d.id)).map((q) => ({ id: q.id, nova: feitas.has(q.id) ? 1 : 0, r: sorte() }));
    qs.sort((a, b) => a.nova - b.nova || a.r - b.r);
    ids.push(...qs.slice(0, cota(d)).map((x) => x.id));
  }
  return ids;
}

export const TEMPOS_SIMULADO = [
  { min: 0, rotulo: 'Sem limite de tempo' },
  { min: 180, rotulo: '3 horas (ritmo puxado)' },
  { min: 240, rotulo: '4 horas (sobra tempo para a discursiva)' },
  { min: 300, rotulo: '5 horas' },
];

// Tempo restante em ms (Infinity sem limite).
export function restanteMs(sim, agora = Date.now()) {
  if (!sim.limiteMin) return Infinity;
  const gasto = (sim.gastoMs || 0) + (sim.retomadaEm ? agora - sim.retomadaEm : 0);
  return sim.limiteMin * 60000 - gasto;
}

// itens: [{ disciplina, nome, topico, topicoNome, peso, correta, confianca, duracaoMs, branco }]
// Devolve onde os pontos foram perdidos: por matéria, por assunto, por causa e pelo tempo.
export function relatorioPerdas(itens) {
  const perdido = itens.filter((x) => !x.correta);
  const totalPerdido = perdido.reduce((a, x) => a + x.peso, 0);
  const agrupar = (chave, nome) => {
    const m = new Map();
    for (const x of itens) {
      const k = x[chave]; const g = m.get(k) || { id: k, nome: x[nome], disciplina: x.disciplina, total: 0, erros: 0, perdidos: 0, max: 0 };
      g.total++; g.max += x.peso; if (!x.correta) { g.erros++; g.perdidos += x.peso; }
      m.set(k, g);
    }
    return [...m.values()].map((g) => ({ ...g, pctDoPerdido: totalPerdido ? g.perdidos / totalPerdido : 0 })).sort((a, b) => b.perdidos - a.perdidos || b.erros - a.erros);
  };
  const porMateria = agrupar('disciplina', 'nome');
  const porAssunto = agrupar('topico', 'topicoNome').filter((g) => g.erros > 0);
  // Causas: em branco (acabou o tempo), erro com certeza (conceito errado), erro com dúvida, chute errado.
  const causa = (x) => (x.branco ? 'branco' : x.confianca === 'certeza' ? 'certeza' : x.confianca === 'chute' ? 'chute' : 'duvida');
  const causas = { branco: 0, certeza: 0, duvida: 0, chute: 0 };
  const pontosCausa = { branco: 0, certeza: 0, duvida: 0, chute: 0 };
  for (const x of perdido) { causas[causa(x)]++; pontosCausa[causa(x)] += x.peso; }
  // Acertos por chute ou dúvida: pontos que podem escapar na prova real.
  const sorte = itens.filter((x) => x.correta && x.confianca && x.confianca !== 'certeza').reduce((a, x) => a + x.peso, 0);
  // Tempo: média por questão e questões demoradas (mais que o dobro da mediana) que terminaram em erro.
  const tempos = itens.filter((x) => !x.branco && x.duracaoMs > 0).map((x) => x.duracaoMs).sort((a, b) => a - b);
  const mediana = tempos.length ? tempos[Math.floor(tempos.length / 2)] : 0;
  const demoradasErradas = itens.filter((x) => !x.correta && !x.branco && mediana && x.duracaoMs > 2 * mediana).length;
  const tempoMateria = porMateria.map((g) => {
    const ts = itens.filter((x) => x.disciplina === g.id && !x.branco && x.duracaoMs > 0).map((x) => x.duracaoMs);
    return { id: g.id, nome: g.nome, mediaMs: ts.length ? Math.round(ts.reduce((a, b) => a + b, 0) / ts.length) : 0 };
  }).sort((a, b) => b.mediaMs - a.mediaMs);
  // Ganho possível: recuperar metade dos erros das 3 matérias que mais tiraram pontos.
  const foco = porMateria.filter((g) => g.perdidos > 0).slice(0, 3);
  const ganho = foco.reduce((a, g) => a + Math.floor(g.erros / 2) * (g.perdidos / g.erros), 0);
  return { totalPerdido, porMateria, porAssunto, causas, pontosCausa, sorte, mediana, demoradasErradas, tempoMateria, foco, ganho };
}
