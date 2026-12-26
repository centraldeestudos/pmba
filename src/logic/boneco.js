// Dá vida à turma na tela só com movimentos reais: animações de vídeo (OpenArt/PixVerse, Dreamina) recortadas sem
// fundo, em WebP (turma/anim/<id>-<movimento>.webp). Cada animação começa e termina na mesma pose, então a
// repetição não tem emenda; quando o personagem tem mais de um movimento, troca de movimento ao fim de cada volta.
// Tocar no personagem pede outro movimento real na hora. Respeita “menos movimento” (mostra a imagem parada).
import { ANIM } from '../data/animacoes-turma.js';

// Gestos feitos para as videoaulas: não entram no sorteio da turma nas outras telas.
const SO_VIDEO = new Set(['ouvir', 'refletir', 'dizer', 'parada']);
export const movimentosDe = (id) => Object.keys(ANIM[id]).filter((m) => !SO_VIDEO.has(m));

const vivos = new Set();
let relogio = null;

const reduzido = () => document.documentElement.dataset.movimento === 'reduzido' || matchMedia('(prefers-reduced-motion: reduce)').matches;

function aplicarMov(b, mov) {
  const m = ANIM[b.id][mov];
  b.img.style.height = `${m.e * 100}%`;
  b.img.style.translate = `${-m.cx * 100}% ${m.b * 100}%`;
  b.img.src = `turma/anim/${b.id}-${mov}.webp#${Date.now()}`; // o fragmento faz recomeçar do 1º quadro
  b.mov = mov;
  return m.ms;
}

// Escolhe o próximo movimento: nunca repete o atual quando há outro.
export function proximoMovimento(movs, atual, sorte = Math.random()) {
  if (movs.length < 2) return movs[0];
  const outros = movs.filter((x) => x !== atual);
  return outros[Math.min(outros.length - 1, Math.floor(sorte * outros.length))];
}

function ciclo(b, pedido = null) {
  clearTimeout(b.relogio);
  if (!b.el.isConnected) { vivos.delete(b); return; }
  if (reduzido()) { b.img.src = `turma/${b.id}.webp`; b.img.style.height = '100%'; b.img.style.translate = ''; b.parado = true; return; }
  const movs = movimentosDe(b.id);
  if (!pedido && movs.length < 2 && !b.parado) return; // um só movimento: o próprio WebP repete sozinho
  b.parado = false;
  const ms = aplicarMov(b, pedido || proximoMovimento(movs, b.mov));
  b.relogio = setTimeout(() => ciclo(b), ms * (Math.random() < 0.5 ? 1 : 2));
}

function ligar(el) {
  if (el.dataset.vivo || !ANIM[el.dataset.id]) return;
  const img = el.querySelector('.corpo img');
  if (!img) return;
  el.dataset.vivo = '1';
  const b = { el, id: el.dataset.id, img, mov: movimentosDe(el.dataset.id)[0], relogio: null, parado: false };
  el._boneco = b; vivos.add(b);
  b.relogio = setTimeout(() => ciclo(b), ANIM[b.id][b.mov].ms);
  if (reduzido()) ciclo(b);
}

// Liga todos os personagens que aparecerem na página (depois de cada render).
export function animarTurma(raiz = document.body) {
  if (relogio) return;
  const varrer = () => raiz.querySelectorAll('.personagem[data-id]:not([data-vivo])').forEach(ligar);
  if (typeof MutationObserver !== 'undefined') new MutationObserver(varrer).observe(raiz, { childList: true, subtree: true });
  varrer();
  raiz.addEventListener('click', (ev) => { const el = ev.target.closest?.('.personagem[data-vivo]'); if (el) acaoJa(el); });
  relogio = true;
}

// Pede um movimento real já (ex.: ao tocar no personagem). Sem nome, sorteia outro diferente do atual.
export function acaoJa(el, nome) {
  const b = el?._boneco;
  if (!b || reduzido()) return;
  const movs = movimentosDe(b.id);
  ciclo(b, movs.includes(nome) ? nome : proximoMovimento(movs, b.mov));
}
