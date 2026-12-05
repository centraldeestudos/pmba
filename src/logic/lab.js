// Motor genérico de exercícios interativos das aulas ("laboratório").
// Cada aula com visual 'lab' traz a.lab = [parte, ...]. Tipos de parte:
//  - classificar: { tipo, titulo, instrucao, categorias: [[k, nome]], itens: [[texto, k, porque]] }
//  - ordenar:     { tipo, titulo, instrucao, passos: [[texto, porque]] }  (passos já na ordem certa)
//  - calcular:    { tipo, titulo, instrucao, campos: [[k, rotulo, valor, min, max, passo]], calc: (v) => [linhas], desafios: [[texto, (v) => bool]] }
// Funciona offline: só HTML gerado aqui e estado em memória.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const negrito = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

export const TIPOS_LAB = ['classificar', 'ordenar', 'calcular'];

export function estadoLab(lab) {
  return { resp: {}, seq: {}, vals: Object.fromEntries((lab || []).map((p, i) => [i, p.tipo === 'calcular' ? Object.fromEntries(p.campos.map(([k, , v]) => [k, v])) : null])) };
}

// Ordem embaralhada, mas estável (a mesma a cada abertura), para os passos de "ordenar".
export function embaralhar(n, semente = '') {
  const idx = [...Array(n).keys()];
  let h = 2166136261;
  for (const ch of semente) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  for (let i = n - 1; i > 0; i -= 1) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; const j = h % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  if (n > 1 && idx.every((x, i) => x === i)) idx.reverse();
  return idx;
}

export function acertosParte(p, est, i) {
  if (p.tipo === 'classificar') { const r = est.resp[i] || {}; return { feitos: p.itens.filter((it, j) => r[j] === it[1]).length, total: p.itens.length }; }
  if (p.tipo === 'ordenar') { const s = est.seq[i] || []; return { feitos: s.length === p.passos.length && s.every((x, j) => x === j) ? 1 : 0, total: 1 }; }
  const v = est.vals[i] || {}; return { feitos: (p.desafios || []).filter(([, f]) => f(v)).length, total: (p.desafios || []).length };
}

function classificarHTML(p, est, i) {
  const r = est.resp[i] || {};
  const { feitos, total } = acertosParte(p, est, i);
  return `<p class="small muted num">${feitos} de ${total} certos</p><ol class="clean casos">${p.itens.map(([texto, certo, porque], j) => {
    const x = r[j]; const ok = x === certo;
    return `<li id="lab-${i}-${j}" tabindex="-1"><p style="margin:0 0 .35rem"><b>${negrito(texto)}</b></p>
      <div class="chips siglas papeis-op" role="group" aria-label="Classifique: ${esc(texto.replace(/\*\*/g, ''))}">${p.categorias.map(([k, nome]) => `<button class="opt sigla" data-act="labClass" data-p="${i}" data-j="${j}" data-k="${esc(k)}" aria-pressed="${x === k}" style="--c:var(--accent)">${esc(nome)}</button>`).join('')}</div>
      ${x ? `<p class="small ${ok ? 'ok-txt' : 'bad-txt'}" role="status" style="margin:.35rem 0 0">${ok ? '✓ Certo.' : `✗ É “${esc(p.categorias.find(([k]) => k === certo)[1])}”.`} ${negrito(porque)}</p>` : ''}</li>`;
  }).join('')}</ol>`;
}

function ordenarHTML(p, est, i, semente) {
  const s = est.seq[i] || [];
  const ordem = embaralhar(p.passos.length, semente);
  const completo = s.length === p.passos.length;
  const certo = completo && s.every((x, j) => x === j);
  return `<div id="lab-${i}-seq" tabindex="-1">
    <p class="small"><b>Sua sequência:</b></p>
    <ol class="passos">${s.length ? s.map((x, j) => `<li><p>${negrito(p.passos[x][0])}${completo ? (x === j ? ' <span class="ok-txt">✓</span>' : ` <span class="bad-txt">✗ (posição certa: ${x + 1}º)</span>`) : ''}</p></li>`).join('') : '<li><p class="muted">Toque nos cartões abaixo, na ordem.</p></li>'}</ol>
    ${!completo ? `<div class="chips" role="group" aria-label="Cartões para ordenar">${ordem.filter((x) => !s.includes(x)).map((x) => `<button class="opt" data-act="labSeq" data-p="${i}" data-x="${x}">${negrito(p.passos[x][0])}</button>`).join('')}</div>` : ''}
    <button class="btn small ghost" data-act="labSeqLimpar" data-p="${i}" style="margin-top:.5rem">Recomeçar</button>
    ${completo ? `<div class="fb ${certo ? 'ok' : 'bad'}" role="status"><div><b>${certo ? 'Sequência certa!' : 'Ainda não. Veja a ordem correta:'}</b>${certo ? '' : `<ol>${p.passos.map(([t]) => `<li>${negrito(t)}</li>`).join('')}</ol>`}${p.passos.some(([, pq]) => pq) ? `<ul class="small">${p.passos.filter(([, pq]) => pq).map(([t, pq]) => `<li>${negrito(t)}: ${negrito(pq)}</li>`).join('')}</ul>` : ''}</div></div>` : ''}
  </div>`;
}

function calcularHTML(p, est, i) {
  const v = est.vals[i];
  let linhas;
  try { linhas = p.calc(v); } catch { linhas = ['Confira os valores digitados.']; }
  const des = p.desafios || [];
  return `<div class="itc-form">${p.campos.map(([k, rot, , min, max, passo]) => (min === 0 && max === 1 && passo === 1
      ? `<label class="gw-cond"><input id="lab-${i}-${k}" type="checkbox" ${v[k] ? 'checked' : ''} data-change="labVal" data-p="${i}" data-k="${k}"> ${esc(rot)}</label>`
      : `<div><label class="field" for="lab-${i}-${k}">${esc(rot)}</label><input id="lab-${i}-${k}" type="number" inputmode="decimal" value="${v[k]}" min="${min}" max="${max}" step="${passo}" data-change="labVal" data-p="${i}" data-k="${k}" style="width:8rem"></div>`)).join('')}</div>
    <div class="pm-saidas" aria-live="polite" id="lab-${i}-res">${linhas.map((l) => `<div>${negrito(l)}</div>`).join('')}</div>
    ${des.length ? `<h3 style="margin-top:1rem">Desafios <span class="small muted num">(${des.filter(([, f]) => f(v)).length} de ${des.length})</span></h3>
    <ul class="clean desafios-cubo">${des.map(([t, f]) => { const ok = f(v); return `<li class="${ok ? 'ok' : ''}"><span class="bolinha" aria-hidden="true">${ok ? '✓' : ''}</span><span>${negrito(t)}</span><span class="sr-only">${ok ? ' (feito)' : ' (a fazer)'}</span></li>`; }).join('')}</ul>` : ''}`;
}

export function labHTML(a, est) {
  return a.lab.map((p, i) => `<section class="card visual" aria-labelledby="lab-t-${i}">
    <div class="kicker">Exercício interativo${a.lab.length > 1 ? ` · parte ${i + 1} de ${a.lab.length}` : ''}</div>
    <h2 id="lab-t-${i}" style="margin:.2rem 0 .4rem;font-size:1.35rem">${esc(p.titulo)}</h2>
    <p class="small">${negrito(p.instrucao)}</p>
    ${p.tipo === 'classificar' ? classificarHTML(p, est, i) : p.tipo === 'ordenar' ? ordenarHTML(p, est, i, a.id + i) : calcularHTML(p, est, i)}
  </section>`).join('');
}

// Reducers usados pela tela (mantidos aqui para serem testáveis).
export function labClassificar(est, i, j, k) { est.resp[i] = { ...(est.resp[i] || {}), [j]: k }; }
export function labSequenciar(est, i, x, n) { const s = est.seq[i] || []; if (!s.includes(x) && s.length < n) est.seq[i] = [...s, x]; }
export function labLimpar(est, i) { est.seq[i] = []; }
export function labValor(est, p, i, k, bruto) {
  const campo = p.campos.find(([c]) => c === k); const n = Number(String(bruto).replace(',', '.'));
  if (!campo || !Number.isFinite(n)) return false;
  est.vals[i] = { ...est.vals[i], [k]: Math.min(campo[4], Math.max(campo[3], n)) }; return true;
}
