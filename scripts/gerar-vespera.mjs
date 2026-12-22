// Monta rascunhos de resumo de véspera a partir das aulas e questões já publicadas no app.
// uso: node gerar-vespera.mjs <raiz-do-app> <saida.json>
import { writeFileSync } from 'node:fs';
const raiz = process.argv[2];
const ed = await import(raiz + '/src/data/edital.js');
let EXTRAS_D = [];
try { EXTRAS_D = (await import(raiz + '/src/data/trilhas.js')).DISCIPLINAS_OFICIAL_EXTRAS || []; } catch {}
let EXTRA = {};
if (process.argv[4]) EXTRA = (await import(process.argv[4])).EXTRA;
const { AULAS, QUESTOES_AULAS } = await import(raiz + '/src/data/aulas.js');
const { QUESTOES_TREINO } = await import(raiz + '/src/data/treino/index.js');

const MAX = 2150, MAX_ITENS = 18, MAX_ITEM = 380;
const limpa = (s) => String(s || '').replace(/\s+/g, ' ').replace(/^Julgue o item a seguir\.?\s*/i, '').trim();
function corta(s) {
  s = limpa(s);
  if (s.length <= MAX_ITEM) return s;
  const frases = s.split(/(?<=[.!?])\s+/); let out = '';
  for (const f of frases) { if ((out + ' ' + f).trim().length > MAX_ITEM) break; out = (out + ' ' + f).trim(); }
  return out || s.slice(0, MAX_ITEM).replace(/\s+\S*$/, '') + '…';
}
const chave = (s) => limpa(s).replace(/^\*\*(Erro comum|Item errado):\*\*\s*/, '').toLowerCase().replace(/[*"“”().,;:!?—–-]/g, '').slice(0, 70);
const temNumero = (s) => /\d/.test(s.replace(/\*\*/g, '')) && !/^\*\*[^*]*\d/.test(s) === false || /\d+\s*(dias?|anos?|meses|%|horas?)/.test(s);
const semPrefixo = (c) => limpa(c).replace(/^(Incorreta|Correta|Isso|Reveja o julgamento|Reveja|Você acertou|Errado|Certo)\.\s*/i, '');
// Explicação do item: quando o "jeito simples" é uma pergunta de dica ou frase genérica, usa o comentário da alternativa certa.
const explica = (q, ok) => { const s = limpa(q.simples); return s && !s.endsWith('?') && !/^Julgue a afirmação/.test(s) ? s : semPrefixo(ok?.comentario); };
// Alterna conceito e dica de prova, para o resumo não começar só por exceções.
const alterna = (a, b) => { const out = []; for (let i = 0; i < Math.max(a.length, b.length); i++) { if (a[i]) out.push(a[i]); if (i % 2 && b[(i - 1) / 2]) out.push(b[(i - 1) / 2]); } return out; };

const all = [...QUESTOES_AULAS, ...QUESTOES_TREINO];
const res = {};
for (const d of [...ed.DISCIPLINAS, ...EXTRAS_D]) for (const t of d.topicos) {
  const x = EXTRA[t.id] || {};
  const aulas = AULAS.filter((a) => a.topico === t.id);
  const qs = all.filter((q) => q.topico === t.id);
  const cai = [...(x.cai || [])], num = [...(x.numeros || [])], peg = [...(x.pegadinhas || [])], base = [...(x.base || [])];
  for (const a of aulas) {
    const c = a.camadas || {};
    cai.push(...alterna([...(c.zero || []), ...(c.melhor || [])], c.prova || []));
    num.push(...(a.definicao?.itens || []));
    for (const e of a.errosFrequentes || []) peg.push(Array.isArray(e) ? `**Erro comum:** ${((t) => t.charAt(0).toLowerCase() + t.slice(1))(limpa(e[0]).replace(/\.$/, ''))}. **Certo:** ${limpa(e[1])}` : limpa(e));
    for (const r of a.referencias || []) base.push(r.trechos ? `${limpa(r.titulo)} — ${limpa(r.trechos)}` : limpa(r.titulo));
  }
  for (const q of qs) {
    const alts = q.alternativas || [];
    const ok = alts.find((x) => x.correta);
    if (alts.length === 2) { // certo/errado
      const afirm = limpa(q.enunciado);
      if (ok?.texto === 'Certo') cai.push(afirm);
      else peg.push(`**Item errado:** "${afirm}" **Certo:** ${explica(q, ok)}`);
    } else if (ok) {
      const enun = limpa(q.enunciado).replace(/[:.]\s*$/, '');
      if (enun.length < 230) cai.push(`${enun}: **${limpa(ok.texto).replace(/\.$/, '')}**.`);
      else if (q.simples && limpa(q.simples).length > 60) cai.push(limpa(q.simples));
      const errs = alts.filter((x) => !x.correta && x.comentario && semPrefixo(x.comentario).length > 25 && limpa(x.texto).length >= 14 && !/^[\d\s.,%R$²³/()-]+$/.test(x.texto));
      for (const x of errs.slice(0, 1)) peg.push(`**Alternativa errada:** "${limpa(x.texto).replace(/\.$/, '')}". ${semPrefixo(x.comentario)}`);
    }
  }
  // monta respeitando o tamanho de uma página
  const usados = new Set(); const r = { cai: [], numeros: [], pegadinhas: [], base: [] };
  let tam = 0, n = 0;
  const add = (k, s) => { s = corta(s); const ch = chave(s); if (!s || usados.has(ch) || tam + s.length > MAX || n >= MAX_ITENS) return false; usados.add(ch); r[k].push(s); tam += s.length; n++; return true; };
  const filas = { cai: [...cai], numeros: [...num], pegadinhas: [...peg], base: [...new Set(base)].slice(0, 2) };
  const tira = (k) => { while (filas[k].length) if (add(k, filas[k].shift())) return true; return false; };
  tira('base');
  for (let i = 0; i < 3; i++) tira('cai');
  for (let i = 0; i < 2; i++) tira('pegadinhas');
  tira('numeros');
  let mexeu = true;
  while (mexeu) { mexeu = false; for (const k of ['cai', 'pegadinhas', 'numeros', 'cai', 'base']) if (tira(k)) mexeu = true; }
  for (const k of Object.keys(r)) if (!r[k].length) delete r[k];
  res[t.id] = { disc: d.id, titulo: t.titulo, escopo: t.escopo || '', tam, ...r };
}
writeFileSync(process.argv[3], JSON.stringify(res, null, 1));
const fracos = Object.entries(res).filter(([, r]) => r.tam < 700 || (r.cai?.length || 0) < 3 || (r.pegadinhas?.length || 0) < 2 || !r.base);
console.log('assuntos', Object.keys(res).length, 'fracos', fracos.map(([id, r]) => `${id}(${r.tam},c${r.cai?.length || 0},p${r.pegadinhas?.length || 0},b${r.base?.length || 0})`).join(' '));
