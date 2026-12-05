// Narração neural das aulas (arquivos de áudio gerados com a voz pt-BR-AntonioNeural).
// O texto lido é o mesmo da tela, preparado para a fala; o hash garante que o áudio corresponde ao texto atual.
import { prepararTexto } from './voz.js';
import { NARRACAO } from '../data/narracao.js';

const ABERTURA = { zero: 'Começando do zero.', melhor: 'Entendendo melhor.', prova: 'Como aparece na prova.' };

export function textosNarracao(a, camada) {
  const blocos = camada === 'zero' ? [`Situação inicial. ${a.situacao}`, ABERTURA.zero, ...a.camadas.zero] : [ABERTURA[camada], ...a.camadas[camada]];
  return blocos.map((b) => prepararTexto(b));
}

// Hash curto (FNV-1a) do texto narrado; scripts/textos-narracao.mjs grava o mesmo hash no mapa da narração.
export function hashTexto(t) {
  let h = 2166136261;
  for (let i = 0; i < t.length; i += 1) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(16);
}

// Devolve o caminho do áudio se existir e estiver atualizado; senão, null (o app usa a voz do aparelho).
export function audioDaCamada(a, camada, mapa = NARRACAO) {
  const id = `${a.id}-${camada}`;
  const reg = mapa[id];
  if (!reg) return null;
  return reg.h === hashTexto(textosNarracao(a, camada).join('\n\n')) ? { src: `audio/${id}.mp3`, dur: reg.d } : null;
}
