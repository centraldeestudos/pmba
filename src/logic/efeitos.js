// Sons de jogo e comemorações (confetes, papel picado brilhante, estrela que explode).
// Tudo é gerado no próprio navegador (Web Audio e canvas): funciona sem internet e não usa arquivos de terceiros.
// Respeita os ajustes do aluno (sons e animações) e a preferência do sistema por menos movimento.

// sons: comemorações (passar de nível, conquista, estrela que explode, meta). sonsBotoes: cliques, whoosh, acerto/erro (desligados até o aluno ligar).
const cfg = { sons: true, sonsBotoes: false, animacoes: true, reduzido: false };
const SONS_DE_BOTAO = new Set(['hover', 'clique', 'acerto', 'erro']);
export function configurarEfeitos(c) { Object.assign(cfg, c); }
export const efeitosLigados = () => ({ ...cfg });

let ctx = null;
function audio() {
  if (!cfg.sons || typeof window === 'undefined') return null;
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return null;
  if (!ctx) ctx = new C();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// Uma nota com envelope suave. tipo: sine, triangle, square, sawtooth.
function nota(a, freq, ini, dur, { tipo = 'triangle', vol = 0.08, ate = null } = {}) {
  const t0 = a.currentTime + ini;
  const o = a.createOscillator(); const g = a.createGain();
  o.type = tipo; o.frequency.setValueAtTime(freq, t0);
  if (ate) o.frequency.exponentialRampToValueAtTime(ate, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

// Ruído filtrado com varredura de frequência: o “whoosh”.
function sopro(a, ini, dur, de, ate, vol) {
  const t0 = a.currentTime + ini;
  const n = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, n, a.sampleRate); const d = buf.getChannelData(0);
  for (let i = 0; i < n; i += 1) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
  f.frequency.setValueAtTime(de, t0); f.frequency.exponentialRampToValueAtTime(ate, t0 + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f).connect(g).connect(a.destination); src.start(t0); src.stop(t0 + dur + 0.02);
}

const SONS = {
  hover: (a) => sopro(a, 0, 0.16, 500, 2600, 0.035),
  clique: (a) => { nota(a, 520, 0, 0.07, { tipo: 'sine', vol: 0.05, ate: 880 }); },
  acerto: (a) => { nota(a, 784, 0, 0.12, { vol: 0.07 }); nota(a, 1175, 0.09, 0.2, { vol: 0.07 }); },
  erro: (a) => { nota(a, 330, 0, 0.14, { tipo: 'sine', vol: 0.06 }); nota(a, 247, 0.12, 0.22, { tipo: 'sine', vol: 0.06 }); },
  estrela: (a) => { [1319, 1568, 2093, 2637].forEach((f, i) => nota(a, f, i * 0.06, 0.16, { tipo: 'sine', vol: 0.05 })); },
  conquista: (a) => {
    [523, 659, 784, 1047].forEach((f, i) => nota(a, f, i * 0.11, 0.18, { tipo: 'square', vol: 0.045 }));
    [1047, 1319, 1568].forEach((f) => nota(a, f, 0.48, 0.55, { tipo: 'triangle', vol: 0.04 }));
    sopro(a, 0.42, 0.5, 1500, 7000, 0.02);
  },
  nivel: (a) => {
    const seq = [392, 523, 659, 784, 659, 784, 1047];
    seq.forEach((f, i) => nota(a, f, i * 0.09, 0.16, { tipo: 'square', vol: 0.04 }));
    [523, 659, 784, 1047].forEach((f) => nota(a, f, 0.66, 0.8, { tipo: 'triangle', vol: 0.035 }));
    [2093, 2637, 3136].forEach((f, i) => nota(a, f, 0.7 + i * 0.07, 0.25, { tipo: 'sine', vol: 0.025 }));
  },
  meta: (a) => { [659, 784, 988, 1319].forEach((f, i) => nota(a, f, i * 0.08, 0.2, { tipo: 'triangle', vol: 0.06 })); },
};

let ultimoSom = 0;
export function som(nome) {
  if (SONS_DE_BOTAO.has(nome) && !cfg.sonsBotoes) return;
  const a = audio();
  if (!a || !SONS[nome]) return;
  const agora = performance.now();
  if (nome === 'hover' && agora - ultimoSom < 90) return;
  ultimoSom = agora;
  try { SONS[nome](a); } catch { /* áudio indisponível: segue sem som */ }
}

// ---------- confetes ----------
const CORES = ['#1A7DB0', '#FFC800', '#58CC02', '#FF4B4B', '#CE82FF', '#FF9600', '#1CB0F6', '#FFFFFF'];
let canvas = null; let particulas = []; let rodando = false;

function prepararCanvas() {
  if (canvas) return canvas;
  canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.className = 'confete-canvas';
  document.body.appendChild(canvas);
  const ajustar = () => { const r = window.devicePixelRatio || 1; canvas.width = innerWidth * r; canvas.height = innerHeight * r; canvas.getContext('2d').setTransform(r, 0, 0, r, 0, 0); };
  ajustar(); addEventListener('resize', ajustar);
  return canvas;
}

function criar(x, y, n, forca, espalhar) {
  for (let i = 0; i < n; i += 1) {
    const ang = espalhar ? Math.random() * Math.PI * 2 : -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
    const v = forca * (0.45 + Math.random() * 0.75);
    const tipo = Math.random();
    particulas.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, g: 0.16 + Math.random() * 0.08, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.35,
      cor: CORES[Math.floor(Math.random() * CORES.length)], forma: tipo < 0.45 ? 'papel' : tipo < 0.7 ? 'tira' : tipo < 0.88 ? 'bola' : 'brilho',
      t: Math.random() * 6.28, w: 6 + Math.random() * 6, h: 9 + Math.random() * 8, vida: 0, max: 130 + Math.random() * 70 });
  }
}

function desenhar() {
  const c = canvas.getContext('2d');
  c.clearRect(0, 0, innerWidth, innerHeight);
  particulas = particulas.filter((p) => p.vida < p.max && p.y < innerHeight + 40);
  for (const p of particulas) {
    p.vida += 1; p.vx *= 0.985; p.vy = p.vy * 0.985 + p.g; p.x += p.vx + Math.sin(p.t) * 0.6; p.y += p.vy; p.rot += p.vr; p.t += 0.12;
    const alfa = p.vida > p.max - 30 ? (p.max - p.vida) / 30 : 1;
    c.save(); c.globalAlpha = alfa; c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.cor;
    if (p.forma === 'papel') { c.scale(1, Math.cos(p.t)); c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
    else if (p.forma === 'tira') { c.scale(Math.cos(p.t), 1); c.fillRect(-1.5, -p.h, 3, p.h * 2); }
    else if (p.forma === 'bola') { c.beginPath(); c.arc(0, 0, p.w / 2.4, 0, 6.28); c.fill(); }
    else { const s = (Math.sin(p.t * 2) + 1.3) * 2.6; c.fillStyle = '#FFF6C9'; c.beginPath(); for (let k = 0; k < 8; k += 1) { const r = k % 2 ? s * 0.35 : s * 1.6; c.lineTo(Math.cos(k * 0.785) * r, Math.sin(k * 0.785) * r); } c.fill(); }
    c.restore();
  }
  if (particulas.length) requestAnimationFrame(desenhar); else { rodando = false; c.clearRect(0, 0, innerWidth, innerHeight); }
}

export function confetes({ x = innerWidth / 2, y = innerHeight * 0.35, quantidade = 140, forca = 13, espalhar = false } = {}) {
  if (!cfg.animacoes || cfg.reduzido || typeof document === 'undefined') return;
  prepararCanvas();
  criar(x, y, quantidade, forca, espalhar);
  if (!rodando) { rodando = true; requestAnimationFrame(desenhar); }
}

// Estrela (ou qualquer elemento) que “explode” soltando papel picado e brilhos.
export function explodir(el, { quantidade = 70 } = {}) {
  if (!el) return;
  el.classList.remove('explodiu'); void el.offsetWidth; el.classList.add('explodiu');
  const r = el.getBoundingClientRect();
  confetes({ x: r.left + r.width / 2, y: r.top + r.height / 2, quantidade, forca: 9, espalhar: true });
}

// Comemorações prontas: som + efeito visual.
export function celebrar(tipo, el = null) {
  if (tipo === 'acerto') { som('acerto'); if (el) explodir(el, { quantidade: 18 }); return; }
  if (tipo === 'erro') { som('erro'); return; }
  if (tipo === 'estrela') { som('estrela'); if (el) explodir(el, { quantidade: 40 }); return; }
  if (tipo === 'meta') { som('meta'); confetes({ quantidade: 110 }); return; }
  if (tipo === 'conquista') { som('conquista'); confetes({ quantidade: 170, forca: 15 }); setTimeout(() => confetes({ x: innerWidth * 0.2, quantidade: 70 }), 250); setTimeout(() => confetes({ x: innerWidth * 0.8, quantidade: 70 }), 420); return; }
  if (tipo === 'nivel') { som('nivel'); confetes({ quantidade: 200, forca: 16 }); setTimeout(() => confetes({ x: innerWidth * 0.15, y: innerHeight * 0.6, quantidade: 80 }), 300); setTimeout(() => confetes({ x: innerWidth * 0.85, y: innerHeight * 0.6, quantidade: 80 }), 500); }
}

// Som suave ao passar o cursor (só com mouse; no toque não existe “passar por cima”) e clique leve.
export function ligarSonsDeInterface(raiz = document) {
  const ALVO = '.btn, .opt, .caminho a, .nav a, .icon-btn, .chips button';
  let ultimo = null;
  raiz.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest(ALVO);
    if (!el || el === ultimo || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    ultimo = el; som('hover');
  });
  raiz.addEventListener('pointerout', (e) => { const el = e.target.closest(ALVO); if (el && !el.contains(e.relatedTarget)) ultimo = null; });
  raiz.addEventListener('pointerdown', (e) => { const el = e.target.closest(ALVO); if (el && !el.disabled) som('clique'); });
}
