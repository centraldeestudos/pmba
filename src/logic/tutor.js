// Tutor (item 14 do roteiro): abre o ChatGPT ou o Claude com a pergunta pronta, em outra aba.
// Nada sai do aparelho sem o aluno tocar no botão, e só vai o texto da questão ou do assunto (nunca nome,
// e-mail ou progresso). Por decisão do dono, o Gemini não é oferecido.
import { CURSO } from '../curso.js';

const LETRAS = ['A', 'B', 'C', 'D', 'E'];
const LIMITE = 3500; // caracteres da pergunta (a URL precisa caber no navegador do celular)

export const TUTORES = [
  { id: 'chatgpt', nome: 'ChatGPT', url: (t) => `https://chatgpt.com/?q=${encodeURIComponent(t)}` },
  { id: 'claude', nome: 'Claude', url: (t) => `https://claude.ai/new?q=${encodeURIComponent(t)}` },
];

const limitar = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const cortar = (s, n) => { const x = String(s || '').replace(/\s+/g, ' ').trim(); return x.length > n ? `${x.slice(0, n - 1)}…` : x; };

const ABERTURA = `Você é um professor particular de concursos públicos. Estou estudando para o concurso ${CURSO.sigla}, cargo ${CURSO.cargo} (banca de referência: ${CURSO.banca}).`;

// Pergunta sobre uma questão já respondida.
export function perguntaQuestao({ q, escolha, disciplina, topico }) {
  const gab = q.alternativas.findIndex((a) => a.correta);
  const alts = q.alternativas.map((a, i) => `${LETRAS[i]}) ${cortar(a.texto, 300)}`).join('\n');
  const marcou = Number.isInteger(escolha) && q.alternativas[escolha] ? `Eu marquei ${LETRAS[escolha]}${escolha === gab ? ' e acertei, mas quero ter certeza do porquê' : ''}.` : 'Deixei em branco.';
  const texto = `${ABERTURA}
Matéria: ${disciplina}${topico ? ` · Assunto: ${topico}` : ''}.

Questão:
${cortar(q.enunciado, 1500)}

${alts}

${marcou} O gabarito é ${LETRAS[gab]}.
Explique de forma simples e passo a passo por que ${LETRAS[gab]} está certa e por que cada uma das outras está errada. Depois me dê uma dica para não errar questões parecidas e um exemplo curto para fixar. Se alguma lei for citada, diga o artigo e avise se ela mudou recentemente.`;
  return limitar(texto, LIMITE);
}

// Pergunta aberta sobre um assunto (aulas, resumos).
export function perguntaAssunto({ disciplina, topico, escopo }) {
  const texto = `${ABERTURA}
Matéria: ${disciplina} · Assunto: ${topico}.${escopo ? `\nO edital cobra: ${cortar(escopo, 600)}` : ''}

Explique este assunto como para um iniciante, com exemplos do dia a dia. Depois mostre como a banca costuma cobrar, as pegadinhas mais comuns e me faça 3 perguntas de múltipla escolha, uma de cada vez, esperando a minha resposta antes de corrigir.`;
  return limitar(texto, LIMITE);
}

export function linksTutor(texto) { return TUTORES.map((t) => ({ id: t.id, nome: t.nome, href: t.url(texto) })); }
