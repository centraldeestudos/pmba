// A turma da Central: os personagens do curso (imagens em turma/*.webp, recortadas por scripts/preparar-turma.py).
// Cada um fica “vivo” na tela mesmo com a página parada: respira, balança, dá um pulinho de vez em quando
// e faz a sua tarefa (fumaça, pena escrevendo, engrenagem girando…), sempre de frente para o aluno.

import { PROPORCAO } from '../data/proporcao-turma.js';
import { ANIM } from '../data/animacoes-turma.js';

export const TURMA = {
  draco: { nome: 'Draco', fala: 'Grrr… essa é das boas!', tarefa: 'fumaca', acc: [74, 22] },
  helena: { nome: 'Helena', fala: 'Bora revisar?', tarefa: 'pena', acc: [92, 36] },
  bolota: { nome: 'Bolota', fala: 'Hora da pergunta!', tarefa: 'brilho', acc: [26, 2] },
  pietra: { nome: 'Pietra', fala: 'Vamos consertar essa dúvida!', tarefa: 'engrenagem', acc: [8, 46] },
  beto: { nome: 'Prof. Beto', fala: 'Olha esse detalhe!', tarefa: 'ideia', acc: [50, -14] },
  kai: { nome: 'Kai', fala: 'Ajusta aqui comigo!', tarefa: 'faisca', acc: [92, 46] },
  maya: { nome: 'Maya', fala: 'Uau, olha isso!', tarefa: 'ideia', acc: [50, -12] },
  pingo: { nome: 'Pingo', fala: 'Bora que bora!', tarefa: 'brilho', acc: [70, 4] },
  lara: { nome: 'Lara', fala: 'Eu sabia que você conseguia!', tarefa: 'pena', acc: [90, 40] },
  rafa: { nome: 'Rafa', fala: 'Calma, a gente resolve juntos!', tarefa: 'ideia', acc: [40, -10] },
  nino: { nome: 'Nino', fala: 'De novo! De novo!', tarefa: 'brilho', acc: [50, -6] },
  clara: { nome: 'Clara', fala: 'Que orgulho de você!', tarefa: 'brilho', acc: [60, -4] },
  davi: { nome: 'Davi', fala: 'Partiu mais uma?', tarefa: 'ideia', acc: [50, -10] },
};

export const NOMES_TURMA = Object.keys(TURMA);

const TAREFAS = {
  fumaca: '<svg viewBox="0 0 30 40" width="30" height="40"><circle class="f1" cx="12" cy="34" r="4" fill="#cbd5e1"/><circle class="f2" cx="16" cy="34" r="5" fill="#e2e8f0"/><circle class="f3" cx="10" cy="34" r="3.5" fill="#94a3b8"/></svg>',
  pena: '<svg viewBox="0 0 40 40" width="40" height="40"><rect x="4" y="12" width="26" height="24" rx="3" fill="#fff" stroke="#cbd5e1"/><path class="linha l1" d="M8 19 h18" stroke="#1e3a8a" stroke-width="2" stroke-linecap="round"/><path class="linha l2" d="M8 25 h14" stroke="#1e3a8a" stroke-width="2" stroke-linecap="round"/><path class="linha l3" d="M8 31 h16" stroke="#1e3a8a" stroke-width="2" stroke-linecap="round"/><path class="quill" d="M30 4 q8 2 4 12 l-8 14 l-1 -2 l6 -14 z" fill="#f8fafc" stroke="#94a3b8"/></svg>',
  brilho: '<svg viewBox="0 0 40 30" width="40" height="30"><path class="b1" d="M8 4 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#fde047"/><path class="b2" d="M28 2 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5z" fill="#fef08a"/><path class="b3" d="M22 18 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2z" fill="#facc15"/></svg>',
  engrenagem: '<svg viewBox="0 0 30 30" width="28" height="28"><g class="gira"><path d="M15 3 l2.2 3.4 4-.9 .6 4 3.8 1.6 -1.6 3.8 2 3.5 -3.6 1.8 -.4 4.1 -4 -.3 -2.6 3.2 -2.8 -3 -4 .7 -.8 -4 -3.7 -1.9 1.8 -3.7 -1.7 -3.7 3.8 -1.6 .7 -4 4 .9z" fill="#d97706"/><circle cx="15" cy="15" r="4.5" fill="#78350f"/></g></svg>',
  ideia: '<svg viewBox="0 0 40 40" width="38" height="38"><g class="raios" stroke="#fde047" stroke-width="2.4" stroke-linecap="round"><path d="M20 2 v4M6 8 l3 3M34 8 l-3 3M3 21 h4M33 21 h4"/></g><circle class="lamp" cx="20" cy="20" r="9" fill="#fde047"/><rect x="16" y="28" width="8" height="6" rx="1.5" fill="#94a3b8"/></svg>',
  faisca: '<svg viewBox="0 0 34 34" width="32" height="32"><g stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round"><path class="s1" d="M17 4 v6"/><path class="s2" d="M28 9 l-4 4"/><path class="s3" d="M30 20 h-6"/><path class="s4" d="M6 9 l4 4"/></g><circle class="s5" cx="17" cy="18" r="3" fill="#fef3c7"/></svg>',
};

// Mantém o nome usado pelo app: devolve o personagem pronto (imagem + tarefa animada).
// `tamanho` segue a escala antiga (largura do desenho); a altura final é tamanho × 1,45.
export function personagemSVG(id, { tamanho = 56, classe = '', rotulo = true, mov: pedido = null } = {}) {
  if (!TURMA[id]) id = 'helena';
  const p = TURMA[id];
  const h = Math.round(tamanho * 1.45);
  const w = Math.round(h * (PROPORCAO[id] || 0.45));
  // Quem tem animação de verdade aparece só com ela (repete sem emenda); os outros usam a imagem parada + poses.
  // `mov` pede um movimento (ex.: 'pensar'); sem ele, ou se o personagem não tiver, usa o primeiro.
  const mov = ANIM[id] && (pedido && ANIM[id][pedido] ? pedido : Object.keys(ANIM[id])[0]);
  const m = mov && ANIM[id][mov];
  const img = m ? `<img src="turma/anim/${id}-${mov}.webp" style="height:${m.e * 100}%;translate:${-m.cx * 100}% ${m.b * 100}%" alt="" draggable="false" decoding="async">`
    : `<img src="turma/${id}.webp" alt="" draggable="false" decoding="async">`;
  return `<span class="personagem p-${id} ${m ? 'animado' : ''} ${classe}" data-id="${id}" style="height:${h}px;width:${w}px" ${rotulo ? `role="img" aria-label="${p.nome}"` : 'aria-hidden="true"'}>
    <span class="sombra"></span><span class="corpo">${img}</span>
    <span class="acc acc-${p.tarefa}" style="left:${p.acc[0]}%;top:${p.acc[1]}%">${TAREFAS[p.tarefa]}</span></span>`;
}

// Escolhe o personagem de uma posição da trilha (sempre o mesmo para a mesma posição).
export const personagemDaPosicao = (i) => NOMES_TURMA[((i % NOMES_TURMA.length) + NOMES_TURMA.length) % NOMES_TURMA.length];
