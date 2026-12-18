// Pontuação ponderada conforme a matriz da versão de edital selecionada.

export function maxObjetiva(disciplinas) {
  return disciplinas.reduce((s, d) => s + d.questoes * d.peso, 0);
}

export function totalQuestoes(disciplinas) {
  return disciplinas.reduce((s, d) => s + d.questoes, 0);
}

// respostas: [{ disciplina: 'PORT', topico?: 'PORT-01', correta: true }]
// modo 'integral' exige exatamente a quantidade da matriz por disciplina.
export function pontuar(disciplinas, respostas, { modo = 'parcial' } = {}) {
  const por = {};
  for (const d of disciplinas) por[d.id] = { nome: d.nome, peso: d.peso, acertos: 0, total: 0, pontos: 0, max: 0 };
  const achar = (r) => {
    if (r.topico) {
      const porTop = disciplinas.find((d) => d.topicos?.some((t) => t.id === r.topico));
      if (porTop) return por[porTop.id];
    }
    if (por[r.disciplina]) return por[r.disciplina];
    const porFonte = disciplinas.find((d) => d.fontesDisc?.includes(r.disciplina));
    return porFonte ? por[porFonte.id] : null;
  };
  for (const r of respostas) {
    let p = achar(r);
    if (!p && modo === 'parcial') {
      p = { nome: r.disciplina, peso: 1, acertos: 0, total: 0, pontos: 0, max: 0 };
      por[r.disciplina] = p;
    }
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
