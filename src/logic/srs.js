// Revisão espaçada por habilidade (objetivo de lição), a partir da data EFETIVA de estudo.
// Intervalos: D+1, D+7, D+30; depois manutenção a cada 90 dias.
// Regras:
//  - erro, ou acerto por chute → volta para D+1 (continua em revisão)
//  - acerto com dúvida        → repete o mesmo intervalo
//  - acerto com certeza       → avança para o próximo intervalo
// Reagendar (adiar) muda só a data; não conta como revisão feita.
import { addDays, diffDays } from './dates.js';

export const INTERVALOS = [1, 7, 30, 90];

export function novoItem(skill, dataEstudo) {
  return { skill, estagio: 0, vence: addDays(dataEstudo, INTERVALOS[0]), ultimoEstudo: dataEstudo, lapsos: 0, retencaoDemonstrada: false, historico: [{ data: dataEstudo, tipo: 'estudo' }] };
}

export function aplicarRevisao(item, { correta, confianca }, dataRevisao) {
  const intervaloReal = diffDays(item.ultimoEstudo, dataRevisao);
  let estagio = item.estagio;
  let lapsos = item.lapsos;
  let retencao = item.retencaoDemonstrada;
  let resultado;
  if (!correta || confianca === 'chute') {
    estagio = 0; lapsos += 1; resultado = correta ? 'chute' : 'erro';
  } else if (confianca === 'duvida') {
    resultado = 'duvida';
  } else {
    // Retenção demonstrada: acerto com certeza após intervalo real de pelo menos 7 dias.
    if (intervaloReal >= 7) retencao = true;
    estagio = Math.min(estagio + 1, INTERVALOS.length - 1);
    resultado = 'certeza';
  }
  return {
    ...item, estagio, lapsos, retencaoDemonstrada: retencao,
    vence: addDays(dataRevisao, INTERVALOS[estagio]),
    ultimoEstudo: dataRevisao,
    ultimoResultado: resultado,
    historico: [...item.historico, { data: dataRevisao, tipo: 'revisao', resultado, intervaloReal }],
  };
}

export function adiar(item, novaData) {
  return { ...item, vence: novaData, historico: [...item.historico, { data: novaData, tipo: 'adiamento' }] };
}

export function vencidos(itens, hoje) {
  return Object.values(itens)
    .filter((i) => i.vence <= hoje)
    .sort((a, b) => (b.lapsos - a.lapsos) || a.vence.localeCompare(b.vence));
}
