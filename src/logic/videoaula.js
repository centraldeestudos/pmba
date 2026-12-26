// Videoaula interativa: a cena é desenhada pelo próprio app (nada de arquivo de vídeo pesado), em pé, 1080 × 1920,
// e encolhe para caber na tela. Tudo é função do tempo t da narração; nas perguntas, o vídeo para e espera o toque.
// Cada aula tem uma cena em src/videoaulas/<id>.js: { voz, linha, personagens, css, html, perguntas, montar(ctx) }.
import { ANIM } from '../data/animacoes-turma.js';

export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const suave = (x) => 1 - (1 - lim(x)) ** 3;
const mola = (x) => { x = lim(x); return x === 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(9 * x); };
const so = (p) => p.toLowerCase().replace(/[^\p{L}\d]/gu, '');

// Prepara a narração: acha o instante de cada palavra e divide a legenda em blocos curtos.
export function prepararLinha(bruta) {
  const falas = bruta.falas.map((f) => {
    const partes = f.texto.split(/\s+/);
    const palavras = f.palavras.map(([a, b, w], i) => ({ a, b, w: partes.length === f.palavras.length ? partes[i] : w }));
    const quando = (p, n = 1) => { const x = palavras.filter((k) => so(k.w) === p)[n - 1]; if (!x) throw new Error(`${f.id}: não achei “${p}”`); return x.a; };
    const blocos = []; let b = [];
    for (const p of palavras) { b.push(p); if ((/[.!?:,]$/.test(p.w) && b.length >= 2) || b.length >= 6) { blocos.push(b); b = []; } }
    if (b.length === 1 && blocos.length) blocos.at(-1).push(...b); else if (b.length) blocos.push(b);
    return { ...f, palavras, quando, blocos };
  });
  return { ...bruta, falas, F: Object.fromEntries(falas.map((f) => [f.id, f])) };
}

// Pergunta que o tempo acabou de cruzar e ainda não foi respondida (null quando não há).
export function perguntaNoCaminho(perguntas, antes, agora, respondidas) {
  return perguntas.find((p) => !respondidas[p.id] && antes < p.para && agora >= p.para) || null;
}
// Nomes que o player usa; as cenas não podem repetir estes ids.
export const IDS_DO_PLAYER = ['p', 'chao', 'topo', 'folha', 'leg', 'capa', 'toca', 'volta', 'posicao', 'tempo', 'fala'];
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const CSS = `
:host{display:block}*{box-sizing:border-box;margin:0}
.moldura{position:relative;margin:.5rem auto 0;width:min(100%,calc(78vh * 9 / 16),460px);aspect-ratio:9/16;border-radius:14px;overflow:hidden;background:#dfeaf3}
#p{position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;overflow:hidden;color:#1d2733;font-family:Barlow,system-ui,sans-serif;--azul:#084880;--deb:#1a7db0;--cre:#ba3f4b;--ok:#0e7a5f}
#chao{position:absolute;left:0;right:0;top:1640px;bottom:0;background:#c3d6e4}
#topo{position:absolute;left:60px;right:60px;top:112px;display:flex;justify-content:space-between;align-items:baseline;font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:700;color:var(--azul)}
#topo b{font-size:74px;font-weight:800;letter-spacing:-.5px}#topo span{font-size:40px}
#folha{position:absolute;left:60px;top:232px;width:960px;height:800px;background:#fff;border-radius:20px;overflow:hidden}
#leg{position:absolute;left:70px;right:70px;top:1052px;height:150px;display:flex;flex-wrap:wrap;gap:0 15px;justify-content:center;align-content:center;font-weight:700;font-size:58px;line-height:1.16;color:var(--azul)}
#leg span.on{color:#fff;background:var(--azul);border-radius:10px;box-shadow:0 0 0 8px var(--azul)}
#leg.q1{color:#9a2f3b}#leg.q1 span.on{background:var(--cre);box-shadow:0 0 0 8px var(--cre)}
.boneco{position:absolute;bottom:60px;width:0}.boneco img{position:absolute;left:0;bottom:0;width:auto;max-width:none;height:100%;transform:translateX(-50%)}
#capa{position:absolute;inset:0;display:grid;place-items:center;border:0;padding:0;background:rgba(8,40,72,.28);cursor:pointer;width:100%}
#capa span{display:grid;place-items:center;width:84px;height:84px;border-radius:50%;background:#084880;color:#fff}
#capa[hidden]{display:none}
.painel{display:flex;align-items:center;gap:.5rem;margin:.5rem auto 0;width:min(100%,460px);font-family:Barlow,system-ui,sans-serif}
.painel button{min-width:44px;min-height:44px;border-radius:10px;border:1px solid currentColor;background:transparent;color:inherit;font:600 .95rem Barlow,system-ui,sans-serif;cursor:pointer;padding:0 .6rem}
.painel input{flex:1;min-width:60px;height:44px;accent-color:#1a7db0}.painel output{font-size:.85rem;font-variant-numeric:tabular-nums;min-width:5.2rem;text-align:right}
button:focus-visible,input:focus-visible{outline:3px solid #f0a020;outline-offset:2px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}`;
const ICO = { toca: '<svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>', pausa: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>', tocaP: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>' };

// Cria o vídeo dentro de `lugar`. opcoes: velocidade(), reduzido(), aoTocar(), aoResponder(certo), aoTerminar(), aoErro().
export function criarVideoaula(cena, opcoes = {}) {
  const el = document.createElement('div'); el.className = 'videoaula';
  const raiz = el.attachShadow({ mode: 'open' });
  const L = prepararLinha(cena.linha); const $ = (id) => raiz.getElementById(id);
  raiz.innerHTML = `<style>${CSS}${cena.css}</style>
  <div class="moldura"><div id="p"><div id="chao"></div><div id="topo"><b>${L.titulo}</b><span>${L.materia}</span></div>
    <div id="folha">${cena.html}</div><div id="leg" aria-hidden="true"></div>
    ${cena.personagens.map((c) => `<div class="boneco" data-p="${c.id}" style="left:${c.x}px;height:${c.altura}px" aria-hidden="true"><img alt=""></div>`).join('')}</div>
    <button id="capa" type="button" aria-label="Tocar a videoaula"><span>${ICO.toca}</span></button></div>
  <div class="painel"><button id="toca" type="button" aria-label="Tocar">${ICO.tocaP}</button><button id="volta" type="button" aria-label="Voltar 5 segundos">−5 s</button>
    <input id="posicao" type="range" min="0" max="${L.total}" step="0.1" value="0" aria-label="Posição da videoaula"><output id="tempo"></output></div>
  <p class="sr" id="fala" role="status"></p>`;

  let t = 0;
  // A voz vai inteira para a memória: assim dá para pular em qualquer servidor e também sem internet (cache do app).
  const audio = new Audio(); audio.preload = 'auto'; let baixando = null;
  const baixar = () => (baixando ??= fetch(cena.voz).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then((b) => { audio.src = URL.createObjectURL(b); audio.currentTime = t; }).catch((e) => { baixando = null; throw e; }));
  const resp = {}; let quadro = 0; let espera = null; let tocando = false;

  function mostrar(id, agora, de, ate = 1e9, { dx = 0, dy = 40, pop = false, dur = 0.45 } = {}) {
    const x = $(id); const e = suave((agora - de) / dur); const o = agora < de ? 0 : e * (1 - suave((agora - ate) / 0.25));
    x.style.opacity = o; x.style.visibility = o > 0.001 ? 'visible' : 'hidden';
    x.style.transform = `translate(${dx * (1 - e)}px, ${dy * (1 - e)}px) scale(${pop ? 0.6 + 0.4 * mola((agora - de) / (dur * 1.6)) : 1})`;
  }
  const cenaPronta = cena.montar({ $, L, F: L.F, mostrar, resp });
  const perguntas = cenaPronta.perguntas;

  // Personagens: falando ou acenando = animação real, que recomeça a cada trecho. Quem não fala ouve:
  // vira-se para quem fala e olha para a câmera de vez em quando. Ninguém fica imóvel com a aula tocando.
  const bonecos = cena.personagens.map((c) => ({ ...c, img: raiz.querySelector(`[data-p="${c.id}"] img`), mov: null, trechos: [...L.falas.filter((f) => f.quem === c.id).map((f) => ({ m: 'falar', ini: f.ini, fim: f.fim })), ...(cenaPronta.gestos?.[c.id] || [])] }));
  function moverBoneco(b) {
    const A = ANIM[b.id] || {}; const parado = opcoes.reduzido?.() || !(tocando || espera);
    const x = parado ? null : espera ? { m: 'pensar', ini: -1 } : b.trechos.find((k) => t >= k.ini && t < k.fim + 0.15);
    let nome = parado ? 'parada' : x?.m || 'ouvir';
    if (nome === 'falar' && A.dizer) nome = 'dizer';
    if (nome === 'pensar' && A.refletir) nome = 'refletir';
    const chave = nome === 'ouvir' || !x ? nome : `${nome}${x.ini}`; // ouvir é contínuo: não recomeça entre uma fala e outra
    if (b.mov === chave) return;
    b.mov = chave; const m = A[nome];
    b.img.src = m ? `turma/anim/${b.id}-${nome}.webp${x && nome !== 'ouvir' ? `#${x.ini}` : ''}` : `turma/${b.id}.webp`;
    b.img.style.height = m ? `${m.e * 100}%` : '100%';
    b.img.style.transform = m ? `translate(${-m.cx * 100}%, ${m.b * 100}%)` : 'translateX(-50%)';
  }
  let legAtual = null; let assistido = 0; // segundos realmente tocados (pular para o fim não conta como visto)
  function legenda() {
    let bloco = null; let quem = '';
    if (!espera) for (const f of L.falas) f.blocos.forEach((b, i) => { if (t >= b[0].a - 0.05 && t < (f.blocos[i + 1]?.[0].a ?? f.fim + 0.25)) { bloco = b; quem = f.quem; } });
    const leg = $('leg');
    if (bloco !== legAtual) { legAtual = bloco; leg.className = quem && quem !== cena.personagens.at(-1).id ? 'q1' : ''; leg.innerHTML = bloco ? bloco.map((p) => `<span>${p.w}</span>`).join(' ') : ''; }
    if (bloco) [...leg.children].forEach((s, i) => s.classList.toggle('on', t >= bloco[i].a - 0.03 && t < bloco[i].b + 0.05));
  }
  function pintar() {
    cenaPronta.setT(t, espera?.id || null); legenda(); bonecos.forEach(moverBoneco);
    if (raiz.activeElement !== $('posicao') || tocando) $('posicao').value = t;
    $('posicao').setAttribute('aria-valuetext', `${mmss(t)} de ${mmss(L.total)}`); $('tempo').textContent = `${mmss(t)} / ${mmss(L.total)}`;
    for (const p of perguntas) for (const o of p.opcoes) $(o.el).disabled = espera !== p;
  }
  function estado(v) {
    tocando = v; const b = $('toca'); b.innerHTML = v ? ICO.pausa : ICO.tocaP; b.setAttribute('aria-label', v ? 'Pausar' : 'Tocar');
    $('capa').hidden = v || !!espera; cancelAnimationFrame(quadro); if (v) quadro = requestAnimationFrame(passo); pintar();
  }
  function passo() {
    if (!tocando) return;
    if (!el.isConnected) { api.pausar(); return; }
    const antes = t; t = Math.min(L.total, audio.currentTime); assistido += Math.max(0, t - antes);
    const p = perguntaNoCaminho(perguntas, antes, t, resp);
    if (p) { t = p.para; espera = p; audio.pause(); estado(false); $('fala').textContent = p.texto; $(p.opcoes[0].el).focus({ preventScroll: true }); return; }
    if (audio.ended || t >= L.total) { t = L.total; estado(false); if (assistido >= L.total * 0.7) { assistido = 0; opcoes.aoTerminar?.(); } return; }
    pintar(); quadro = requestAnimationFrame(passo);
  }
  const ir = (s) => { t = lim(s, 0, L.total); audio.currentTime = t; if (espera && t < espera.para) espera = null; for (const p of perguntas) if (t < p.para) delete resp[p.id]; pintar(); };
  const api = {
    el, get tocando() { return tocando; },
    tocar() {
      if (espera) return;
      if (t >= L.total - 0.05) ir(0);
      opcoes.aoTocar?.();
      const tocarJa = () => { audio.playbackRate = opcoes.velocidade?.() || 1; return audio.play(); };
      (audio.src ? tocarJa() : baixar().then(tocarJa)).then(() => estado(true)).catch(() => { estado(false); opcoes.aoErro?.(); });
    },
    pausar() { audio.pause(); if (tocando) estado(false); },
    ir,
  };
  for (const p of perguntas) for (const o of p.opcoes) $(o.el).addEventListener('click', () => {
    if (espera !== p) return;
    resp[p.id] = o.el; espera = null; $('fala').textContent = o.certo ? 'Certo!' : 'Ainda não. Veja a explicação.';
    opcoes.aoResponder?.(!!o.certo); t = p.volta; audio.currentTime = t; api.tocar(); $('toca').focus({ preventScroll: true });
  });
  $('capa').onclick = () => api.tocar(); $('toca').onclick = () => (tocando ? api.pausar() : api.tocar());
  $('volta').onclick = () => { ir(t - 5); }; $('posicao').oninput = (e) => ir(Number(e.target.value));
  const caber = () => { const w = raiz.querySelector('.moldura').clientWidth; if (w) $('p').style.transform = `scale(${w / 1080})`; };
  new ResizeObserver(caber).observe(raiz.querySelector('.moldura'));
  // capa: um quadro bonito do meio do vídeo, com o relógio em zero
  if (cena.capa) { t = cena.capa; pintar(); $('leg').innerHTML = ''; legAtual = null; t = 0; $('posicao').value = 0; $('tempo').textContent = `${mmss(0)} / ${mmss(L.total)}`; } else pintar();
  baixar().catch(() => {}); // sem rede agora: tenta de novo quando o aluno tocar
  return api;
}
