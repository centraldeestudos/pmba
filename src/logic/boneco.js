// Dá vida à turma na tela: cada personagem visível, de tempos em tempos, faz uma ação sozinho
// (vira e fica de costas, olha para os lados e para cima, se abaixa, tenta correr, fala, pula),
// trocando entre as poses desenhadas (turma/poses/) com uma transição de “mola”.
// Respeita “menos movimento” (do sistema ou de Ajustes) e só anima o que está na tela.
import { POSES } from '../data/poses-turma.js';
import { ANIM } from '../data/animacoes-turma.js';

const ESPERA = (ms) => new Promise((r) => setTimeout(r, ms));
const sorteio = (a, b) => a + Math.random() * (b - a);
const vivos = new Set();
let visiveis = null;
let relogio = null;

const reduzido = () => document.documentElement.dataset.movimento === 'reduzido' || matchMedia('(prefers-reduced-motion: reduce)').matches;
const srcPose = (id, pose) => (pose === 'frente' ? `turma/${id}.webp` : `turma/poses/${id}-${pose}.webp`);

function prepararPoses(b) {
  if (b.carregando) return b.carregando;
  const lista = Object.keys(POSES[b.id] || {});
  b.carregando = Promise.all(lista.map((p) => new Promise((ok) => { const i = new Image(); i.onload = i.onerror = ok; i.src = srcPose(b.id, p); })));
  return b.carregando;
}

// Troca a pose. olhar: 'd' (direita) ou 'e' (esquerda) espelha a imagem quando preciso.
async function pose(b, nome, olhar = null) {
  const dados = nome === 'frente' ? null : POSES[b.id]?.[nome];
  if (nome !== 'frente' && !dados) return false;
  const esp = dados && olhar && dados.o !== 'f' && dados.o !== olhar ? -1 : 1;
  b.img.src = srcPose(b.id, nome);
  b.img.style.height = `${(dados?.e || 1) * 100}%`;
  b.esp = esp; b.pose = nome;
  b.el.classList.toggle('fora-frente', nome !== 'frente');
  b.img.animate([{ transform: `scale(${esp * 0.82}, 1.06)` }, { transform: `scale(${esp * 1.04}, .97)` }, { transform: `scale(${esp}, 1)` }],
    { duration: 220, easing: 'cubic-bezier(.3,1.5,.5,1)' });
  b.img.style.transform = `scaleX(${esp})`;
  return true;
}

const tem = (b, p) => !!POSES[b.id]?.[p];

// Animação de verdade (vídeo da OpenArt sem fundo, em WebP): o personagem animado mostra SÓ ela, repetindo.
// Cada animação começa e termina na mesma pose, então a repetição não tem emenda; quando há mais de um
// movimento, troca de movimento ao fim de cada volta.
function aplicarMov(b, mov) {
  const m = ANIM[b.id][mov];
  b.img.style.height = `${m.e * 100}%`;
  b.img.style.translate = `${-m.cx * 100}% ${m.b * 100}%`;
  b.img.src = `turma/anim/${b.id}-${mov}.webp#${Date.now()}`; // o fragmento faz recomeçar do 1º quadro
  return m.ms;
}
function cicloAnim(b) {
  clearTimeout(b.relogio);
  if (!b.el.isConnected) return;
  if (reduzido()) { b.img.src = srcPose(b.id, 'frente'); b.img.style.height = '100%'; b.img.style.translate = ''; b.parado = true; return; }
  const movs = Object.keys(ANIM[b.id]);
  if (movs.length < 2 && !b.parado) return; // um só movimento: o próprio WebP repete sozinho
  b.parado = false;
  const mov = movs.length < 2 ? movs[0] : movs.filter((x) => x !== b.mov)[Math.floor(Math.random() * (movs.length - 1))];
  b.mov = mov;
  const ms = aplicarMov(b, mov);
  b.relogio = setTimeout(() => cicloAnim(b), ms * (Math.random() < 0.5 ? 1 : 2));
}

const ACOES = {
  async virar(b) { // de frente → de lado → de costas → do outro lado → de frente
    if (!tem(b, 'costas')) return;
    if (tem(b, 'lado')) { await pose(b, 'lado', 'd'); await ESPERA(260); }
    await pose(b, 'costas'); await ESPERA(sorteio(1300, 2200));
    if (tem(b, 'lado')) { await pose(b, 'lado', 'e'); await ESPERA(260); }
  },
  async olharLados(b) {
    if (!tem(b, 'lado')) return;
    const primeiro = Math.random() < 0.5 ? 'd' : 'e';
    await pose(b, 'lado', primeiro); await ESPERA(sorteio(900, 1400));
    await pose(b, 'lado', primeiro === 'd' ? 'e' : 'd'); await ESPERA(sorteio(900, 1400));
  },
  async olharCima(b) {
    await pose(b, 'frente');
    const esp = b.esp;
    await b.img.animate([{ transform: `scaleX(${esp})` }, { transform: `translateY(-5%) rotate(-3deg) scale(${esp}, 1.03)`, offset: 0.25 },
      { transform: `translateY(-5%) rotate(2deg) scale(${esp}, 1.03)`, offset: 0.7 }, { transform: `scaleX(${esp})` }], { duration: 2000, easing: 'ease-in-out' }).finished.catch(() => {});
  },
  async abaixar(b) {
    if (!tem(b, 'abaixado')) return;
    await pose(b, 'abaixado', Math.random() < 0.5 ? 'd' : 'e');
    await b.img.animate([{ transform: `scaleX(${b.esp})` }, { transform: `translateY(2%) scale(${b.esp}, .98)` }, { transform: `scaleX(${b.esp})` }],
      { duration: 900, iterations: 2, easing: 'ease-in-out' }).finished.catch(() => {});
  },
  async correr(b) { // corre para um lado, vira e volta para o lugar
    if (!tem(b, 'correndo')) return;
    const dist = Math.min(46, b.el.offsetWidth * 0.7) * (Math.random() < 0.5 ? 1 : -1);
    for (const [de, ate] of [[0, dist], [dist, 0]]) {
      await pose(b, 'correndo', ate > de ? 'd' : 'e');
      const passos = b.img.animate([{ transform: `scaleX(${b.esp})` }, { transform: `translateY(-7%) scale(${b.esp}, 1.02)` }, { transform: `scaleX(${b.esp})` }],
        { duration: 300, iterations: 4, easing: 'ease-in-out' });
      await b.el.animate([{ translate: `${de}px 0` }, { translate: `${ate}px 0` }], { duration: 1200, easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => {});
      passos.cancel();
    }
    b.el.getAnimations().forEach((a) => a.cancel());
  },
  async falar(b) { // boca aberta, com a cabeça e o corpo acompanhando a fala
    const comBoca = await pose(b, tem(b, 'boca') ? 'boca' : 'frente');
    const esp = b.esp;
    await b.img.animate([{ transform: `scaleX(${esp})` }, { transform: `translateY(-1.5%) scale(${esp}, 1.015)` }, { transform: `scaleX(${esp})` }, { transform: `rotate(-1.5deg) scaleX(${esp})` }, { transform: `scaleX(${esp})` }],
      { duration: 520, iterations: comBoca ? 3 : 2, easing: 'ease-in-out' }).finished.catch(() => {});
  },
  async pular(b) {
    await pose(b, 'frente');
    await b.img.animate([{ transform: 'none' }, { transform: 'scale(1.06,.92)', offset: 0.2 }, { transform: 'translateY(-16%) scale(.96,1.05)', offset: 0.5 }, { transform: 'scale(1.04,.95)', offset: 0.8 }, { transform: 'none' }],
      { duration: 700, easing: 'ease-out' }).finished.catch(() => {});
  },
};
const PESOS = [['virar', 3], ['olharLados', 3], ['olharCima', 2], ['abaixar', 2], ['correr', 2], ['falar', 3], ['pular', 1]];
function sortearAcao(b) {
  const ok = PESOS.filter(([n]) => n !== b.ultima);
  let t = Math.random() * ok.reduce((s, [, p]) => s + p, 0);
  for (const [n, p] of ok) { t -= p; if (t <= 0) return n; }
  return ok[0][0];
}

async function agir(b, nome = sortearAcao(b)) {
  if (b.ocupado) return;
  b.ocupado = true; b.ultima = nome;
  try {
    await prepararPoses(b);
    if (b.el.isConnected && !reduzido()) { await ACOES[nome](b); await ESPERA(200); }
    if (b.el.isConnected) await pose(b, 'frente');
  } finally { b.ocupado = false; b.proxima = performance.now() + sorteio(2500, 6500); }
}

function tique() {
  if (document.hidden || reduzido()) return;
  const agora = performance.now();
  for (const b of vivos) {
    if (!b.el.isConnected) { vivos.delete(b); visiveis?.unobserve(b.el); continue; }
    if (b.anim) continue; // animado: o ciclo próprio cuida dele
    if (!b.visivel || b.ocupado || agora < b.proxima) continue;
    if (b.el.classList.contains('comemora') || b.el.classList.contains('triste')) continue;
    agir(b);
  }
}

function ligar(el) {
  if (el.dataset.vivo || !(POSES[el.dataset.id] || ANIM[el.dataset.id])) return;
  el.dataset.vivo = '1';
  const b = { el, id: el.dataset.id, img: el.querySelector('.corpo img'), pose: 'frente', esp: 1, visivel: false, ocupado: false,
    proxima: performance.now() + sorteio(1200, 5000), ultima: null, carregando: null };
  if (!b.img) return;
  el._boneco = b; vivos.add(b); visiveis?.observe(el);
  if (ANIM[b.id]) { b.anim = true; b.mov = Object.keys(ANIM[b.id])[0]; b.relogio = setTimeout(() => cicloAnim(b), ANIM[b.id][b.mov].ms); if (reduzido()) cicloAnim(b); }
}

// Liga todos os personagens que aparecerem na página (depois de cada render).
export function animarTurma(raiz = document.body) {
  if (typeof IntersectionObserver === 'undefined' || relogio) return;
  visiveis = new IntersectionObserver((es) => { for (const e of es) if (e.target._boneco) e.target._boneco.visivel = e.isIntersecting; }, { threshold: 0.2 });
  const varrer = () => raiz.querySelectorAll('.personagem[data-id]:not([data-vivo])').forEach(ligar);
  new MutationObserver(varrer).observe(raiz, { childList: true, subtree: true });
  varrer();
  relogio = setInterval(tique, 400);
}

// Pede uma ação já (ex.: ao tocar no personagem).
export function acaoJa(el, nome) { const b = el?._boneco; if (b && !b.anim && ACOES[nome]) agir(b, nome); }
