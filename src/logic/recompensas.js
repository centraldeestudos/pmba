// Recompensas que dão vontade de voltar (item 44 do roteiro): patentes por XP, desafio do dia e missão da semana.
// Tudo nasce de estudo registrado. Sem culpa, sem falsa urgência e sem castigo: nada é perdido por faltar.
import { addDays, diffDays } from './dates.js';
import { xpTotal, semana, diasAtivos, planoPadrao } from './plano.js';
import { embaralhar, sementeDe, jaGanhou, registrarBonus } from './jogo.js';

// ---------- patentes ----------
export const PATENTES = [
  { nome: 'Calouro', xp: 0 }, { nome: 'Aprendiz', xp: 100 }, { nome: 'Estudioso', xp: 300 }, { nome: 'Analista', xp: 700 },
  { nome: 'Estrategista', xp: 1500 }, { nome: 'Especialista', xp: 3000 }, { nome: 'Veterano', xp: 6000 }, { nome: 'Mestre', xp: 10000 },
  { nome: 'Elite', xp: 16000 }, { nome: 'Lenda', xp: 25000 },
];
export function patente(xp) {
  let i = 0;
  while (i + 1 < PATENTES.length && xp >= PATENTES[i + 1].xp) i += 1;
  const atual = PATENTES[i]; const prox = PATENTES[i + 1] || null;
  return { nivel: i + 1, nome: atual.nome, proxima: prox?.nome || null, falta: prox ? prox.xp - xp : 0,
    pct: prox ? Math.floor(((xp - atual.xp) / (prox.xp - atual.xp)) * 100) : 100 };
}

// ---------- desafio do dia ----------
// 5 questões de matérias diferentes, uma vez por dia, com XP em dobro (contexto 'desafio' em plano.xpTotal).
// A lista fica guardada: quem sair no meio continua de onde parou.
export const QUESTOES_DESAFIO = 5;
export function desafioDoDia(s, hoje, questoes) {
  if (s.desafio?.data === hoje && s.desafio.ids?.length) return s.desafio;
  const feitas = new Set((s.tentativas || []).map((t) => t.questao));
  const porDisc = new Map();
  for (const q of questoes) { if (!porDisc.has(q.disciplina)) porDisc.set(q.disciplina, []); porDisc.get(q.disciplina).push(q); }
  const semente = sementeDe(`desafio-${hoje}`);
  const filas = embaralhar([...porDisc.keys()], semente).map((d) => embaralhar(porDisc.get(d), semente).sort((a, b) => Number(feitas.has(a.id)) - Number(feitas.has(b.id))));
  // Uma questão errada em dia anterior volta para uma nova tentativa.
  // Exclui cartões já dominados, ainda no intervalo ou fora da trilha atual.
  const ultima = new Map((s.tentativas || []).map((t) => [t.questao, t]));
  const retomada = questoes.filter((q) => {
    const t = ultima.get(q.id);
    const card = s.flashcards?.[q.id];
    return t?.correta === false && t.data < hoje && !card?.dominado && (!card?.vence || card.vence <= hoje);
  }).sort((a, b) => ultima.get(a.id).data.localeCompare(ultima.get(b.id).data))[0];
  const ids = [];
  if (retomada) {
    const fila = filas.find((f) => f[0].disciplina === retomada.disciplina);
    fila.splice(fila.indexOf(retomada), 1);
    fila.unshift(retomada);
    filas.unshift(...filas.splice(filas.indexOf(fila), 1));
  }
  for (let volta = 0; ids.length < QUESTOES_DESAFIO && filas.some((f) => f.length > volta); volta += 1) {
    for (const f of filas) if (f[volta] && ids.length < QUESTOES_DESAFIO) ids.push(f[volta].id);
  }
  return { data: hoje, ids, retomada: retomada?.id || null };
}

// Só conta a primeira resposta de cada questão no desafio, mesmo ao reabrir a tela.
export function recuperouNoDesafio(s, hoje) {
  const desafio = s.desafio;
  if (!desafio?.retomada || desafio.data !== hoje) return false;
  const i = desafio.ids.indexOf(desafio.retomada);
  return i >= 0 && respostasDoDesafio(s, hoje)[i] === true;
}
// Respostas já dadas no desafio de hoje, na ordem das questões (true/false).
export function respostasDoDesafio(s, hoje) {
  if (s.desafio?.data !== hoje) return [];
  const r = [];
  for (const id of s.desafio.ids) {
    const t = (s.tentativas || []).find((x) => x.contexto === 'desafio' && x.data === hoje && x.questao === id);
    if (!t) break;
    r.push(t.correta);
  }
  return r;
}
export function desafioFeito(s, hoje) { return (s.desafios || {})[hoje] !== undefined; }
export function concluirDesafio(s, hoje) {
  s.desafios = s.desafios || {};
  if (s.desafios[hoje] !== undefined) return s.desafios[hoje];
  const respostas = respostasDoDesafio(s, hoje);
  if (!respostas.length || respostas.length !== s.desafio.ids.length) return null;
  s.desafios[hoje] = respostas.filter(Boolean).length;
  return s.desafios[hoje];
}

// ---------- missão da semana ----------
// Uma meta maior por semana (domingo a sábado), em rodízio. O baú especial continua disponível na semana seguinte.
export const XP_BAU_SEMANA = 50;
export function missaoDaSemana(s, hoje) {
  const sem = semana(s, hoje);
  const daSemana = (d) => d >= sem.inicio && d <= sem.fim;
  const plano = s.plano || planoPadrao();
  const vez = ((Math.floor(diffDays('2026-01-04', sem.inicio) / 7) % 3) + 3) % 3;
  let m;
  if (vez === 0) {
    m = { tipo: 'acertos', total: Math.max(10, Math.round(sem.metaSemana * 0.6)), feito: (s.tentativas || []).filter((t) => t.correta && daSemana(t.data)).length };
    m.titulo = `Acertar ${m.total} questões nesta semana`;
  } else if (vez === 1) {
    m = { tipo: 'dias', total: Math.min(5, Math.max(3, plano.dias.length)), feito: [...diasAtivos(s)].filter(daSemana).length };
    m.titulo = `Estudar em ${m.total} dias desta semana`;
  } else {
    m = { tipo: 'desafios', total: 3, feito: Object.keys(s.desafios || {}).filter(daSemana).length };
    m.titulo = 'Fazer 3 desafios do dia nesta semana';
  }
  const ok = m.feito >= m.total;
  return { ...m, feito: Math.min(m.feito, m.total), ok, inicio: sem.inicio, fim: sem.fim, aberta: jaGanhou(s, 'semana', sem.inicio) };
}
// Baú pronto para abrir: o da semana passada (se ficou fechado) ou o desta.
export function bauDaSemana(s, hoje) {
  for (const dia of [addDays(hoje, -7), hoje]) { const m = missaoDaSemana(s, dia); if (m.ok && !m.aberta) return m; }
  return null;
}
export function abrirBauDaSemana(s, hoje) {
  const m = bauDaSemana(s, hoje);
  return m ? registrarBonus(s, 'semana', m.inicio, XP_BAU_SEMANA, hoje) : 0;
}

// ---------- cartão para compartilhar ----------
export function dadosDoCartao(s, hoje, { ofensiva, conquistas, dominadas }) {
  const xp = xpTotal(s);
  return { patente: patente(xp), xp, ofensiva, conquistas, dominadas, questoes: (s.tentativas || []).length, data: hoje };
}
export function textoDoCartao(d, curso, link) {
  const dias = d.ofensiva ? `, com ${d.ofensiva} ${d.ofensiva === 1 ? 'dia seguido' : 'dias seguidos'} de estudo` : '';
  return `Estou estudando para ${curso === 'INSS' ? 'o' : 'a'} ${curso} na Central de Estudos: patente ${d.patente.nome}, ${d.questoes} ${d.questoes === 1 ? 'questão respondida' : 'questões respondidas'}${dias}. Vem estudar também: ${link}`;
}
