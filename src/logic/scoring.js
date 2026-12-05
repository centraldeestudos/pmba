// Pontuação ponderada conforme a matriz da versão de edital selecionada.

export function maxObjetiva(disciplinas) {
  return disciplinas.reduce((s, d) => s + d.questoes * d.peso, 0);
}

export function totalQuestoes(disciplinas) {
  return disciplinas.reduce((s, d) => s + d.questoes, 0);
}

// respostas: [{ disciplina: 'TI', correta: true }]
// modo 'integral' exige exatamente a quantidade da matriz por disciplina.
export function pontuar(disciplinas, respostas, { modo = 'parcial' } = {}) {
  const por = {};
  for (const d of disciplinas) por[d.id] = { nome: d.nome, peso: d.peso, acertos: 0, total: 0, pontos: 0, max: 0 };
  for (const r of respostas) {
    const p = por[r.disciplina];
    if (!p) throw new Error(`Disciplina fora da matriz: ${r.disciplina}`);
    p.total += 1; p.max += p.peso;
    if (r.correta) { p.acertos += 1; p.pontos += p.peso; }
  }
  if (modo === 'integral') {
    for (const d of disciplinas) {
      if (por[d.id].total !== d.questoes) throw new Error(`${d.nome}: esperado ${d.questoes} questões, recebido ${por[d.id].total}`);
    }
  }
  const pontos = Object.values(por).reduce((s, p) => s + p.pontos, 0);
  const max = Object.values(por).reduce((s, p) => s + p.max, 0);
  return { porDisciplina: por, pontos, max };
}

export function totalComDiscursiva(pontosObjetiva, pontosDiscursiva, maxDiscursiva = 25) {
  const d = Math.max(0, Math.min(maxDiscursiva, Number(pontosDiscursiva) || 0));
  return pontosObjetiva + d;
}
