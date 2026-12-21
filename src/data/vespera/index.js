// Resumo de véspera: uma página por assunto. Formato de cada arquivo (ex.: port.js):
//   export const VESPERA_PORT = { 'PORT-01': { cai: ['...'], numeros: ['...'], pegadinhas: ['...'], base: ['...'] } };
// Só cite artigo que esteja nas aulas ou questões da matéria. Tudo "em revisão" até haver revisor humano.
export const VESPERA = {};
export const SECOES_VESPERA = [['cai', 'O que mais cai'], ['numeros', 'Números, prazos e listas'], ['pegadinhas', 'Pegadinhas de prova'], ['base', 'Base legal e referências']];
export const vespera = (topicoId) => VESPERA[topicoId] || null;
export const tamanhoVespera = (r) => SECOES_VESPERA.reduce((t, [k]) => t + (r[k] || []).join('').length, 0);
