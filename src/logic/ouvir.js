// Textos lidos em voz alta fora das aulas: questão, explicação da questão e resumo de véspera.
// Mesma regra da narração das aulas: se houver gravação com o mesmo hash do texto, toca o arquivo; senão, o botão Ouvir não aparece.
import { prepararTexto } from './voz.js';
import { hashTexto } from './narracao.js';
import { NARRACAO } from '../data/narracao.js';

const LETRAS = ['A', 'B', 'C', 'D', 'E'];
const lacunas = (t) => String(t).replace(/_{2,}/g, ' lacuna ').replace(/\(\s*\)/g, ' ');
const ponto = (t) => (/[.!?:;]["”’)]*$/.test(t.trim()) ? t.trim() : `${t.trim()}.`);
const preparar = (blocos) => blocos.filter(Boolean).map((b) => prepararTexto(ponto(lacunas(b))));
export const ehCertoErrado = (q) => q.alternativas.length === 2 && q.alternativas.every((a) => /^(certo|errado)$/i.test(a.texto.trim()));

export function blocosQuestao(q) {
  if (ehCertoErrado(q)) return preparar([/julgue/i.test(q.enunciado.slice(0, 200)) ? q.enunciado : `Julgue o item. ${q.enunciado}`, 'Certo ou errado?']);
  return preparar([q.enunciado, ...q.alternativas.map((a, i) => `Alternativa ${LETRAS[i]}. ${a.texto}`)]);
}
// A explicação lida é a mesma para todo aluno (não depende do que ele marcou), para caber em uma gravação só.
export function blocosExplicacao(q) {
  const i = q.alternativas.findIndex((a) => a.correta); const certa = q.alternativas[i];
  return preparar([ehCertoErrado(q) ? `O item está ${certa.texto.trim().toLowerCase()}.` : `A resposta é a alternativa ${LETRAS[i]}. ${certa.texto}`, certa.comentario.replace(/^(isso|exato|correto|certo|perfeito)[.!]\s*/i, ''), q.armadilha && `A pegadinha. ${q.armadilha}`]);
}
// A abertura é uma frase bem brasileira de propósito: a voz gravada escolhe o idioma pelas primeiras palavras, e um
// título solto (“Cálculos, infecções…”) saía em espanhol, italiano ou inglês.
export function blocosVespera(titulo, resumo, secoes) {
  return preparar([`Vamos à revisão de hoje. O assunto é: ${titulo}`, ...secoes.filter(([k]) => k !== 'base' && resumo[k]?.length).flatMap(([k, nome]) => [nome, ...resumo[k]])]);
}
export function audioDoTexto(id, blocos, mapa = NARRACAO) {
  const reg = mapa[id];
  return reg && reg.h === hashTexto(blocos.join('\n\n')) ? { src: `audio/${id}.mp3`, dur: reg.d } : null;
}
