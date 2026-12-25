// Parte 2 do pacote: lembretes (notificação do navegador), contagem de visitas (GoatCounter) e o botão "Avaliar"
// (envio para o Formulário Google do dono). Funções puras aqui; o app só liga as peças.
import { CURSO } from '../curso.js';

// ---------- AVALIAR ----------
export const FORM_AVALIAR = 'https://docs.google.com/forms/d/e/1FAIpQLSd_X30cuizqwBYbtOykZjC7_tvJ3UllfR2fLbq7q1PLpnd08w/formResponse';
export const CAMPOS_AVALIAR = { nota: 'entry.1226918484', nome: 'entry.1209073468', email: 'entry.2005304838', comentario: 'entry.369943963', origem: 'entry.2034838407' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Devolve { ok, erros: { campo: mensagem }, dados } com os textos já limpos.
export function validarAvaliacao({ nota, nome, email = '', comentario = '' } = {}) {
  const n = Number(nota);
  const dados = { nota: n, nome: String(nome || '').trim().slice(0, 60), email: String(email || '').trim().slice(0, 120), comentario: String(comentario || '').trim().slice(0, 2000) };
  const erros = {};
  if (!Number.isInteger(n) || n < 1 || n > 5) erros.nota = 'Escolha de 1 a 5 estrelas.';
  if (!dados.nome) erros.nome = 'Diga como podemos te chamar (pode ser apelido).';
  if (dados.email && !EMAIL_RE.test(dados.email)) erros.email = 'Confira o e-mail ou deixe em branco.';
  return { ok: Object.keys(erros).length === 0, erros, dados };
}

export function corpoAvaliacao(dados, origem = '') {
  const b = new URLSearchParams();
  b.set(CAMPOS_AVALIAR.nota, String(dados.nota));
  b.set(CAMPOS_AVALIAR.nome, dados.nome);
  if (dados.email) b.set(CAMPOS_AVALIAR.email, dados.email);
  if (dados.comentario) b.set(CAMPOS_AVALIAR.comentario, dados.comentario);
  if (origem) b.set(CAMPOS_AVALIAR.origem, String(origem).slice(0, 120));
  return b;
}

// O Google não devolve CORS: com no-cors a resposta é opaca, então "chegou à rede" é o máximo que dá para saber.
export async function enviarAvaliacao(dados, origem, f = globalThis.fetch) {
  await f(FORM_AVALIAR, { method: 'POST', mode: 'no-cors', body: corpoAvaliacao(dados, origem), signal: AbortSignal.timeout?.(20000) });
  return true;
}

// ---------- REPORTAR ERRO ----------
// Usa o mesmo formulário do "Avaliar". Nota e nome são obrigatórios lá: vão "3" e "ERRO NA QUESTÃO", só para separar do resto.
export const TIPOS_ERRO = {
  gabarito: 'A resposta certa parece errada',
  lei: 'Lei ou informação desatualizada',
  texto: 'Pergunta ou alternativa confusa',
  escrita: 'Erro de português ou de digitação',
  audio: 'Problema no áudio',
  outro: 'Outro problema',
};
export function validarReporte({ tipo, texto = '' } = {}) {
  const dados = { tipo: Object.hasOwn(TIPOS_ERRO, tipo || '') ? tipo : null, texto: String(texto || '').trim().slice(0, 1200) };
  const erros = {};
  if (!dados.tipo) erros.tipo = 'Escolha o tipo de problema.';
  if (dados.tipo === 'outro' && !dados.texto) erros.texto = 'Conte em poucas palavras o que aconteceu.';
  return { ok: Object.keys(erros).length === 0, erros, dados };
}
export function dadosDoReporte(q, { tipo, texto }, curso) {
  const linhas = [`[ERRO] ${curso} · ${q.id} · versão ${q.versao || 1} · ${q.topico || q.disciplina}`, `Problema: ${TIPOS_ERRO[tipo]}`];
  if (texto) linhas.push(`Aluno: ${texto}`);
  linhas.push(`Questão: ${String(q.enunciado || '').replace(/\s+/g, ' ').slice(0, 240)}`);
  return { nota: 3, nome: 'ERRO NA QUESTÃO', email: '', comentario: linhas.join('\n').slice(0, 2000) };
}
export function jaReportou(s, q) { const r = s?.reportes?.[q.id]; return Boolean(r && r.versao === (q.versao || 1)); }

// Falha numa tela: conta só o nome da tela, para o responsável saber onde corrigir.
export function caminhoFalha(caminho) { return caminho.replace(/^(\/[^/]+\/)(?:#\/)?/, '$1falha/').replace(/\/$/, '/inicio'); }

// ---------- CONTAGEM (GoatCounter) ----------
// Só a primeira parte da rota vai para a contagem (#/aula, #/simulados...). Nunca ids, respostas ou o #migrar= (que leva o progresso).
export function caminhoContagem(hash = '', base = `/${CURSO.id}/`) {
  const seg = String(hash).replace(/^#\/?/, '').split(/[/?=&]/)[0].toLowerCase();
  if (!seg || seg.startsWith('migrar') || !/^[a-z-]{1,24}$/.test(seg)) return base;
  return `${base}#/${seg}`;
}

// ---------- LEMBRETES ----------
export const LEMBRETE_PADRAO = { ligado: false, hora: '19:00' };

export function horaValida(h) { return /^([01]\d|2[0-3]):[0-5]\d$/.test(String(h)); }

// Milissegundos até o próximo horário "HH:MM" (hoje, se ainda não passou; senão amanhã).
export function msAteProximo(hora, agora = new Date()) {
  const [hh, mm] = (horaValida(hora) ? hora : LEMBRETE_PADRAO.hora).split(':').map(Number);
  const alvo = new Date(agora); alvo.setHours(hh, mm, 0, 0);
  if (alvo <= agora) alvo.setDate(alvo.getDate() + 1);
  return alvo - agora;
}

// Texto da notificação. Sem culpa nem falsa urgência: só o que há para fazer hoje.
export function mensagemLembrete({ revisoes = 0, flashcards = 0, estudouHoje = false } = {}) {
  const total = revisoes + flashcards;
  if (total > 0) {
    const partes = [revisoes ? (revisoes === 1 ? '1 revisão' : `${revisoes} revisões`) : '', flashcards ? (flashcards === 1 ? '1 flashcard' : `${flashcards} flashcards`) : ''].filter(Boolean).join(' e ');
    return { titulo: 'Revisões de hoje', corpo: `${partes} ${total === 1 ? 'vence' : 'vencem'} hoje. Leva poucos minutos.` };
  }
  if (estudouHoje) return null; // já estudou e não há revisão: não incomoda
  return { titulo: 'Hora de estudar', corpo: 'Que tal algumas questões agora? Seu plano está esperando na tela Hoje.' };
}
