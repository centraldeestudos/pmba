import { CURSO } from './curso.js';
import { TERMOS } from './data/termos.js';
import { EDITAL, DISCIPLINAS, disciplina, topico } from './data/edital.js';
import { LICOES, QUESTOES, DISCURSIVAS, licao, questao as questaoLicao, questoesDaSkill, discursiva, etapasDa } from './data/licoes.js';
import { QUESTOES_ESPELHO, LOTES_EXTRA } from './data/espelho/index.js';
import { QUESTOES_TREINO } from './data/treino/index.js';
import { PROVAS } from './data/provas.js';
import { COMERCIAL } from './data/planos.js';
import { localDate, addDays, diffDays, fmtDate, relativeLabel } from './logic/dates.js';
import * as rc from './logic/recompensas.js';
import { desenharCartao } from './logic/cartao.js';
import * as pl from './logic/plano.js';
import { videoDaAula, cenaDaAula } from './data/videos.js';
import { criarVideoaula } from './logic/videoaula.js';
import { configurarEfeitos, som, celebrar, explodir, ligarSonsDeInterface } from './logic/efeitos.js';
import { criarLeitor, escolherVoz, vozesPortugues } from './logic/voz.js';
import { audioDaCamada } from './logic/narracao.js';
import { blocosQuestao, blocosExplicacao, blocosVespera, audioDoTexto } from './logic/ouvir.js';
import { VOZ } from './data/voz.js';
import { personagemSVG, personagemDaPosicao, TURMA } from './logic/turma.js';
import { animarTurma } from './logic/boneco.js';
import * as jg from './logic/jogo.js';
import { ponteSVG, temPonte } from './logic/esquema.js';
import { labHTML, estadoLab, labClassificar, labSequenciar, labLimpar, labValor } from './logic/lab.js';
import { marcarPegadinhas } from './data/pegadinhas.js';
import { AULAS, AULAS_SOLDADO, QUESTOES_AULAS, aula as aulaPorId, aulasDoTopico } from './data/aulas.js';
import { TRILHAS, trilhaPorId, disciplinasDaTrilha, CARGOS_SAUDE, cargoSaude } from './data/trilhas.js';
import { statusDesafioOficial, sortearQuestoesDesafio, registrarResultadoDesafio, QUESTOES_DESAFIO, MIN_PCT_DESAFIO, MIN_PCT_SOLDADO } from './logic/oficial.js';
import { REMEDIOS, TRIAGEM, CASOS, FRASES_CRASE, CHAVES, RESULTADO_CHAVE, OBJETIVOS_CRIPTO, DOMINIOS, ATIVIDADES, PROGRAMAS, CAMADAS, PROTOCOLOS,
  ANATOMIA, CASOS_OBRIG, CASOS_CAPAC, TRIBUTOS_ANT, dataMinima, fmtBR, octal, deOctal, lsString, simbolico, DESAFIOS_PERM, ESTADOS_UF, estadoITCMD,
  QUEM_COBRA, ENTES, TRANSICAO_ICMS, EVENTOS, ORDEM_EVENTOS, PAPEIS, RESPONSABILIDADES, SAIDAS_SIM, rotear as rotearGateway, GATEWAYS, SIMBOLOS,
  FATOS, MESES, TRIMESTRE_DO_MES, REGIOES, DESAFIOS_CUBO } from './data/interativos.js';
import { INTERVALOS, vencidos, adiar } from './logic/srs.js';
import * as fc from './logic/flashcards.js';
import * as mt from './logic/motivos.js';
import * as dg from './logic/diagnostico.js';
import * as cc from './logic/ciclo.js';
import * as rel from './logic/relatorio.js';
import * as tt from './logic/tutor.js';
import * as bs from './logic/busca.js';
import { TUTOR_URL } from './data/tutor-config.js';
import { pontuar, maxObjetiva, totalQuestoes } from './logic/scoring.js';
import { createStore, localStorageBackend } from './logic/store.js';
import * as st from './logic/state.js';
import { recomendar } from './logic/recommend.js';
import * as p2 from './logic/parte2.js';
import { conferenciaDe } from './data/conferencias.js';
import * as ap from './logic/aprender.js';
import { SECOES_VESPERA, vespera } from './data/vespera/index.js';

// ---------- infraestrutura ----------
const store = createStore(localStorageBackend());
let P = null; // API do perfil atual
let S = null; // estado do perfil atual
let ctl = {}; // handlers da tela atual
let sessao = null; // { inicio, tipo }
let licaoAberta = null; // lição aberta nesta navegação (conta visita uma vez)
const simulada = new URLSearchParams(location.search).get('hoje');
const hoje = () => (simulada && /^\d{4}-\d{2}-\d{2}$/.test(simulada) ? simulada : localDate());
const $main = document.getElementById('main');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>');
const LETRAS = 'ABCDE';
const ESPELHO_ID = new Map([...QUESTOES_ESPELHO, ...LOTES_EXTRA, ...QUESTOES_AULAS, ...QUESTOES_TREINO].map((q) => [q.id, q]));
function questao(id) { return questaoLicao(id) || ESPELHO_ID.get(id); }
function todasQuestoes() { return [...QUESTOES, ...QUESTOES_AULAS, ...QUESTOES_ESPELHO, ...LOTES_EXTRA, ...QUESTOES_TREINO]; }
marcarPegadinhas(todasQuestoes());
function trilhaAtual() { return trilhaPorId(S?.trilhaAtiva); }
function disciplinasAtivas() { return disciplinasDaTrilha(S?.trilhaAtiva, S?.cargoSaude); }
// Questões da trilha em estudo: quem estuda para Soldado não recebe questão de especialidade médica, e vice-versa.
function questoesAtivas() { const tids = new Set(disciplinasAtivas().flatMap((d) => d.topicos.map((t) => t.id))); return todasQuestoes().filter((q) => tids.has(q.topico)); }
// Escolha do cargo na trilha CFO-Saúde (cada cargo tem a sua especialidade).
function seletorCargoHTML() {
  const atual = cargoSaude(S.cargoSaude);
  const op = (corp) => CARGOS_SAUDE.filter((c) => c.corporacao === corp).map((c) => `<option value="${c.codigo}" ${c.codigo === atual.codigo ? 'selected' : ''}>${c.codigo} · ${esc(c.nome)} (${c.vagas} ${c.vagas === 1 ? 'vaga' : 'vagas'})</option>`).join('');
  return `<label class="small" for="cargo-saude"><b>Seu cargo no CFO-Saúde</b></label>
    <select id="cargo-saude" data-change="cargoSaude" style="display:block;width:100%;margin:.3rem 0 .8rem"><optgroup label="Polícia Militar">${op('PMBA')}</optgroup><optgroup label="Corpo de Bombeiros">${op('Bombeiros')}</optgroup></select>`;
}
function trocarCargo(el) { S.cargoSaude = el.value; filaBanco = null; salvar(`Cargo: ${cargoSaude(el.value).nome} (${cargoSaude(el.value).corporacao}).`); render(); }
function disciplinaAtiva(id) { return disciplinasAtivas().find((d) => d.id === id) || disciplina(id) || TRILHAS.flatMap((t) => t.disciplinas).find((d) => d.id === id); }
// Matéria do edital em estudo a que a questão pertence (nas trilhas de Oficial, uma matéria pode juntar várias).
function disciplinaDaQuestao(q) { return disciplinasAtivas().find((d) => d.topicos.some((t) => t.id === q.topico)) || disciplina(q.disciplina); }
const naMateriaAtiva = (q) => ({ ...q, disciplina: disciplinaDaQuestao(q).id });
// O diagnóstico só orienta o ciclo da trilha em que foi feito.
function diagDaTrilha() { const g = S.diagnostico; return g?.grade && disciplinasAtivas().filter((x) => !x.complementar && x.questoes > 0).every((x) => g.grade.some((y) => y.id === x.id)) ? g : null; }
function questoesDaDiscAtiva(d) {
  if (!d) return [];
  const tids = new Set((d.topicos || []).map((t) => t.id));
  return todasQuestoes().filter((q) => tids.has(q.topico));
}
function aulasAtivas() {
  const tids = new Set(disciplinasAtivas().flatMap((d) => d.topicos.map((t) => t.id)));
  const ordenadas = [];
  for (const d of disciplinasAtivas()) for (const t of d.topicos) for (const a of aulasDoTopico(t.id)) ordenadas.push(a);
  return ordenadas.length ? ordenadas : AULAS.filter((a) => tids.has(a.topico));
}
function rotuloProva(id) { const pp = PROVAS.find((x) => x.id === id); return pp ? (pp.rotulo || `${pp.orgao} ${pp.ano}`) : ''; }

function carregar() {
  const id = store.atual();
  if (id && store.perfis().some((p) => p.id === id)) { P = store.perfil(id); S = st.migrar(P.get('estado')); }
  else { P = null; S = null; }
  marcos = fotoMarcos();
}
function salvar(msg) {
  try { P.set('estado', S); if (msg) toast(msg); comemorarMarcos(); return true; }
  catch (e) { toast('Não foi possível salvar neste aparelho. Exporte um backup em Ajustes.'); console.error(e); return false; }
}
let toastT;
function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200); }

const TITULO_BASE = document.title;
function aplicarAjustes() {
  const a = S?.ajustes || { fonte: 18, tema: 'horario', movimento: 'sistema' };
  document.documentElement.style.setProperty('--fs', `${a.fonte}px`);
  document.documentElement.dataset.tema = temaEfetivo(a.tema);
  document.documentElement.dataset.movimento = a.movimento;
  document.documentElement.dataset.contraste = a.contraste || 'normal';
  document.documentElement.dataset.espaco = a.espaco || 'normal';
  document.documentElement.dataset.letra = a.letra || 'padrao';
  configurarEfeitos({ sons: a.sons !== false, sonsBotoes: a.sonsBotoes === true, animacoes: a.comemoracoes !== false, reduzido: a.movimento === 'reduzido' || matchMedia('(prefers-reduced-motion: reduce)').matches });
}

// ---------- marcos de progresso: sons e comemorações ----------
let marcos = null;
function fotoMarcos() {
  if (!S) return null;
  const d = hoje();
  const tent = S.tentativas || [];
  return { tent: tent.length, ultima: tent[tent.length - 1]?.correta, licoes: Object.values(S.licoes || {}).filter((l) => l.concluidaEm).length,
    conq: new Set(st.conquistas(S, d).filter((c) => c.ok).map((c) => c.nome)), meta: pl.metaDoDia(S, d).ok, patente: rc.patente(pl.xpTotal(S)), bau: Boolean(rc.bauDaSemana(S, d)),
    missoes: pl.missoes(S, d).every((m) => m.feito >= m.total) };
}
function comemorarMarcos() {
  const antes = marcos; const agora = fotoMarcos(); marcos = agora;
  if (!antes || !agora) return;
  const novas = [...agora.conq].filter((c) => !antes.conq.has(c));
  if (novas.length) { celebrar('conquista'); setTimeout(() => toast(`🏆 Conquista desbloqueada: ${novas.join(', ')}`), 150); return; }
  if (agora.patente.nivel > antes.patente.nivel) { celebrar('nivel'); setTimeout(() => toast(`Nova patente: ${agora.patente.nome}!`), 150); return; }
  if (agora.bau && !antes.bau) { celebrar('nivel'); setTimeout(() => toast('Missão da semana cumprida! O baú especial está na tela Hoje.'), 150); return; }
  if (agora.licoes > antes.licoes) { celebrar('nivel'); return; }
  if (agora.missoes && !antes.missoes) { celebrar('nivel'); setTimeout(() => toast('Missões do dia completas!'), 150); return; }
  if (agora.meta && !antes.meta) { celebrar('meta'); setTimeout(() => toast('Meta do dia batida!'), 150); return; }
  if (agora.tent > antes.tent) celebrar(agora.ultima ? 'acerto' : 'erro');
}

const ICON = {
  busca: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  hoje: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  trilha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="6" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="M8 6h6a4 4 0 0 1 0 8h-4a4 4 0 0 0 0 8"/></svg>',
  revisoes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>',
  simulados: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  caderno: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 4v16"/></svg>',
  ajustes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
};

// ---------- sessões de estudo (tempo real medido) ----------
const ROTAS_SESSAO = { licao: 'licao', aula: 'aula', revisao: 'revisao', 'simulados/mini': 'mini', 'simulados/espelho': 'espelho', 'simulados/desafio-oficial': 'desafio-oficial', 'simulados/completo': 'completo', 'simulados/pegadinha': 'pegadinha', 'simulados/discursiva': 'discursiva', 'questoes/praticar': 'banco', pares: 'pares', flashcards: 'flashcards', diagnostico: 'diagnostico' };
function tipoSessao(partes) {
  const chave2 = partes.slice(0, 2).join('/');
  return ROTAS_SESSAO[chave2] || ROTAS_SESSAO[partes[0]] || null;
}
function encerrarSessao() {
  if (!sessao || !S) return;
  const r = st.registrarSessao(S, { inicio: sessao.inicio, fim: Date.now(), tipo: sessao.tipo, data: hoje() });
  sessao = null;
  if (r) salvar();
}
window.addEventListener('pagehide', encerrarSessao);

// ---------- roteamento ----------
function rota() {
  const raw = location.hash.replace(/^#\/?/, '') || 'hoje';
  const [path, qs] = raw.split('?');
  return { partes: path.split('/').filter(Boolean), query: new URLSearchParams(qs || '') };
}

function render() {
  leitor?.parar(); pararAudio(); LEITURAS.clear(); fecharFolha(); pararRelogioPares();
  carregar();
  aplicarAjustes();
  const { partes, query } = rota();
  const tipo = P ? tipoSessao(partes) : null;
  if (sessao && sessao.tipo !== tipo) encerrarSessao();
  if (tipo && !sessao) sessao = { inicio: Date.now(), tipo };

  ctl = {};
  let html;
  try {
    if (partes[0] !== 'licao' && partes[0] !== 'aula') licaoAberta = null;
    if (partes[0] !== 'revisao') filaRevisao = null;
    if (partes[0] !== 'flashcards') filaCards = null;
    if (partes[0] !== 'diagnostico') diagFluxo = null;
    if (partes[0] !== 'ciclo') { pararRelogioCiclo(); editandoCiclo = false; }
    if (partes[0] !== 'simulados' || !['completo', 'espelho'].includes(partes[1])) pausarRelogioSim();
    if (partes[1] !== 'praticar') filaBanco = null;
    const publica = { opiniao: viewOpiniao, privacidade: viewPrivacidade, termos: viewTermos }[partes[0]];
    if (P && !S.onboarding?.concluidoEm && partes[0] !== 'boas-vindas' && !publica) { location.replace('#/boas-vindas'); return; }
    html = publica ? publica() : P ? rotear(partes, query) : viewPerfis(true);
  } catch (e) {
    console.error(e); contarFalha();
    html = `<h1 tabindex="-1">Algo deu errado</h1><p>Esta tela não pôde ser exibida. Seu progresso salvo não foi alterado.</p><p class="small muted">${esc(e.message)}</p><p><button class="btn primary" onclick="location.reload()">Tentar de novo</button> <a class="btn" href="#/trilha">Ir para as matérias</a></p>`;
  }
  const foco = Boolean(tipo) || partes[0] === 'boas-vindas';
  document.querySelector('.app').classList.toggle('foco', foco);
  renderChrome(partes[0]);
  contarVisita();
  $main.innerHTML = (simulada ? `<p class="aviso">Data simulada para teste: ${fmtDate(hoje())}. Remova “?hoje=” do endereço para usar a data real.</p>` : '') + html;
  aplicarModoFoco(P && partes[0] === 'aula' && S?.ajustes?.modoFoco);
  const alvo = focarApos && document.getElementById(focarApos);
  focarApos = null;
  if (alvo) {
    alvo.setAttribute('tabindex', '-1'); alvo.focus({ preventScroll: true });
    alvo.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches || S?.ajustes.movimento === 'reduzido' ? 'auto' : 'smooth' });
  } else {
    const h1 = $main.querySelector('h1');
    if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
    window.scrollTo(0, 0);
  }
  const tituloTela = $main.querySelector('h1')?.textContent.trim();
  lerSozinho(); ligarVideoaula();
  document.title = tituloTela ? `${tituloTela} · ${TITULO_BASE}` : TITULO_BASE;
  ctl.depois?.();
  if (P && S?.onboarding?.concluidoEm) { marcarPontoDaRota(partes); if (partes[0] === 'hoje' && S.ajustes.passeioPendente) setTimeout(iniciarPasseio, 400); }
  let explodirId = null; try { explodirId = sessionStorage.getItem('cde:explodir'); } catch { /* */ }
  const noExplodir = explodirId && $main.querySelector('.caminho li.recem .no');
  if (noExplodir) { sessionStorage.removeItem('cde:explodir'); setTimeout(() => { noExplodir.scrollIntoView({ block: 'center' }); setTimeout(() => { som('estrela'); explodir(noExplodir, { quantidade: 90 }); }, 350); }, 200); }
}

function rotear(p, q) {
  switch (p[0]) {
    case 'hoje': return viewHoje();
    case 'trilha': return p[1] ? viewDisciplina(p[1]) : viewTrilha();
    case 'oficial': return viewOficial();
    case 'licao': return viewLicao(p[1]);
    case 'aula': return viewAula(p[1]);
    case 'vespera': return p[1] ? viewVespera(p[1]) : viewVesperaLista(q.get('d'));
    case 'perfil': return viewPerfil();
    case 'boas-vindas': return viewBoasVindas(Number(q.get('passo') || 0));
    case 'cobertura': return viewCobertura();
    case 'revisoes': return viewRevisoes();
    case 'flashcards': return viewFlashcards();
    case 'diagnostico': return viewDiagnostico();
    case 'ciclo': return viewCiclo();
    case 'revisao': return viewSessaoRevisao(q.get('reduzida') === '1');
    case 'simulados':
      if (p[1] === 'mini') return q.get('resultado') ? viewResultadoSimulado(q.get('resultado')) : viewSimulado('mini');
      if (p[1] === 'espelho') return viewSimulado('espelho');
      if (p[1] === 'desafio-oficial') return viewSimulado('desafio-oficial');
      if (p[1] === 'completo') return viewSimulado('completo');
      if (p[1] === 'pegadinha') return viewSimulado('pegadinha');
      if (p[1] === 'resultado') return viewResultadoSimulado(p[2]);
      if (p[1] === 'historico') return viewHistorico();
      if (p[1] === 'discursiva') return viewDiscursiva(p[2]);
      return viewSimulados();
    case 'caderno': return viewCaderno(q.get('aba') || 'notas');
    case 'questoes': return p[1] === 'praticar' ? viewPraticar(q.get('p') ? `prova:${q.get('p')}` : q.get('t') ? `topico:${q.get('t')}` : (q.get('d') || 'todas')) : viewQuestoes();
    case 'provas': return viewProvas();
    case 'ajustes': return viewAjustes();
    case 'perfis': return viewPerfis(false);
    case 'encerrado': return viewEncerrado();
    case 'busca': return viewBusca(q.get('q') || '');
    case 'dominio': return viewDominio();
    case 'sobre': return viewSobre();
    case 'capa': return viewCapa();
    case 'pares': return viewPares(p[1]);
    default: return viewHoje();
  }
}

// ---------- eventos delegados ----------
document.addEventListener('click', async (e) => {
  const cop = e.target.closest('[data-copiar-tutor]');
  if (cop) { e.preventDefault(); try { await navigator.clipboard.writeText(cop.dataset.copiarTutor); toast('Pergunta copiada. Cole na IA que preferir.'); } catch { toast('Não deu para copiar neste navegador.'); } return; }
  const el = e.target.closest('[data-act]');
  if (el?.dataset.act === 'trocarTema' && S) { e.preventDefault(); trocarTema(); return; }
  if (!el || !ctl[el.dataset.act]) return;
  e.preventDefault();
  ctl[el.dataset.act](el, e);
});
document.addEventListener('submit', (e) => {
  const f = e.target.closest('form[data-form]');
  if (!f || !ctl[f.dataset.form]) return;
  e.preventDefault();
  ctl[f.dataset.form](f, e);
});
document.addEventListener('change', (e) => {
  const el = e.target.closest('[data-change]');
  if (el && ctl[el.dataset.change]) ctl[el.dataset.change](el, e);
});
document.addEventListener('input', (e) => {
  const el = e.target.closest('[data-input]');
  if (el && ctl[el.dataset.input]) ctl[el.dataset.input](el, e);
});
window.addEventListener('hashchange', render);

// ---------- componentes ----------
function statusTag(status) {
  const m = {
    disponivel: ['ok', 'Disponível · validação humana pendente'],
    validado: ['ok', 'Validado'],
    em_revisao: ['warn', 'Em revisão'],
    planejado: ['', 'Planejado'],
  };
  const [cls, txt] = m[status] || m.planejado;
  return `<span class="tag ${cls}">${txt}</span>`;
}

function autoriaNota(a) {
  return `<p class="small muted">Conteúdo autoral (${esc(a.autor)}). Revisão técnica: ${esc(a.revisaoTecnica)}. Validação humana: ${a.validacaoHumana ? esc(`${a.validacaoHumana.revisor}, ${a.validacaoHumana.data}`) : 'pendente'}. Tópico ${esc(a.topico)}.</p>`;
}

// Questão: estado "aberta" (formulário) ou "respondida" (comentários de todas as alternativas).
const inicioQuestao = {};
function questaoHTML(q, { chave, tentativa, rotuloBotao = 'Confirmar resposta', semFeedback = false, numero }) {
  if (!tentativa) {
    inicioQuestao[chave] = performance.now();
    return `<form data-form="responder" data-chave="${esc(chave)}" data-q="${esc(q.id)}" class="card">
      <p class="eyebrow" style="margin-bottom:.6rem">${numero ? `Questão ${numero} · ` : ''}${esc(q.topico)} · ${q.origem ? `espelho da Q${q.origem.questao} · ${esc(rotuloProva(q.origem.prova))}` : 'autoral'}</p>
      ${VOZ.semVoz.includes(q.disciplina) ? '' : ouvirHTML(`q-${q.id}`, blocosQuestao(q), 'Ouvir a questão')}
      <fieldset><legend>${esc(q.enunciado)}</legend>
      ${q.alternativas.map((a, i) => `<label class="opt"><input type="radio" name="alt" value="${i}" required><span class="letra" aria-hidden="true">${LETRAS[i]}</span><span><span class="sr-only">${LETRAS[i]}) </span>${esc(a.texto)}</span></label>`).join('')}
      </fieldset>
      <fieldset><legend>Quão seguro você está?</legend><div class="chips">
      ${Object.entries(st.CONFIANCAS).map(([k, v]) => `<label class="opt"><input type="radio" name="conf" value="${k}" required><span>${v}</span></label>`).join('')}
      </div><p class="hint">Acerto por chute continua em revisão.</p></fieldset>
      <button class="btn primary block" type="submit">${rotuloBotao}</button>
      ${reportarHTML(q)}
    </form>`;
  }
  if (semFeedback) return '';
  return feedbackHTML(q, tentativa);
}

function feedbackHTML(q, t) {
  const gab = q.alternativas.findIndex((a) => a.correta);
  const fb = t.correta
    ? `<div class="fb ok" role="status"><span aria-hidden="true">✓</span><span>Correta. Você marcou ${LETRAS[t.escolha]}.</span></div>`
    : `<div class="fb bad" role="status"><span aria-hidden="true">✗</span><span>Incorreta. Você marcou ${LETRAS[t.escolha]}; o gabarito é ${LETRAS[gab]}.</span></div>`;
  const chute = t.correta && t.confianca !== 'certeza'
    ? `<p class="info-box">${t.confianca === 'chute' ? 'Acerto por chute: este conceito continua em revisão.' : 'Acerto com dúvida: a revisão repete o mesmo intervalo até você responder com segurança.'}</p>` : '';
  return `<section aria-label="Correção" id="correcao">
    <p class="small muted">${esc(q.enunciado)}</p>
    ${fb}${chute}${porqueHTML(t, q)}
    ${q.armadilha ? `<div class="info-box"><strong>A pegadinha:</strong> ${esc(q.armadilha)}</div>` : ''}
    ${q.simples ? `<div class="info-box"><strong>Jeito simples de entender:</strong> ${esc(q.simples)}</div>` : ''}
    ${VOZ.semVoz.includes(q.disciplina) ? '' : ouvirHTML(`x-${q.id}`, blocosExplicacao(q), 'Ouvir a explicação')}
    <h3>Comentário de todas as alternativas</h3>
    <ol class="clean alts-review">${q.alternativas.map((a, i) => `<li class="${a.correta ? 'gab' : ''} ${i === t.escolha ? 'marcada' : ''}">
      <div class="split"><strong>${LETRAS[i]}) ${esc(a.texto)}</strong><span>${a.correta ? '<span class="tag ok">Gabarito</span>' : ''} ${i === t.escolha ? '<span class="tag info">Sua resposta</span>' : ''}</span></div>
      <p class="coment">${esc(a.comentario)}</p></li>`).join('')}</ol>
    ${tutorHTML(tt.perguntaQuestao({ q, escolha: t.escolha, disciplina: disciplina(q.disciplina)?.nome || '', topico: topico(q.topico)?.titulo || '' }), 'Ainda com dúvida nesta questão?', { tipo: 'questao', id: `${q.id}@${q.versao || 1}`, enunciado: q.enunciado, alternativas: q.alternativas.map((a) => ({ texto: a.texto, correta: Boolean(a.correta), comentario: a.comentario })), escolha: t.escolha, armadilha: q.armadilha || '', disciplina: disciplina(q.disciplina)?.nome || '', topico: topico(q.topico)?.titulo || '' })}
    ${conferidaHTML(q)}${reportarHTML(q)}
  </section>`;
}

// ---------- REPORTAR ERRO ----------
// Botão em toda questão. Abre por cima da tela (dialog), sem perder a resposta nem o relógio do simulado.
function reportarHTML(q) {
  const ja = p2.jaReportou(S, q);
  return `<p class="reportar no-print"><button type="button" class="btn ghost small" data-reportar="${esc(q.id)}" ${ja ? 'disabled' : ''}>${ja ? '✓ Erro reportado. Obrigado!' : '<span aria-hidden="true">⚑</span> Reportar erro'}</button></p>`;
}
function abrirReportar(q) {
  document.getElementById('reportar')?.remove();
  const d = document.createElement('dialog'); d.id = 'reportar'; d.className = 'reportar-janela'; d.setAttribute('aria-labelledby', 'rep-t');
  d.innerHTML = `<form class="av-form" novalidate>
    <div class="split"><h2 id="rep-t" style="margin:0">Reportar erro</h2><button type="button" class="btn ghost small" data-sair aria-label="Fechar">✕</button></div>
    <p class="small muted" style="margin:.3rem 0 .8rem">Questão ${esc(q.id)}. Achou algo errado? Conte para a gente conferir.</p>
    <fieldset><legend>Qual é o problema?</legend>${Object.entries(p2.TIPOS_ERRO).map(([k, v]) => `<label class="opt"><input type="radio" name="tipo" value="${k}"><span>${v}</span></label>`).join('')}<p class="av-erro" data-erro="tipo" role="alert"></p></fieldset>
    <label class="field" for="rep-texto">Quer explicar melhor? (opcional)</label><textarea id="rep-texto" name="texto" rows="3" maxlength="1200" placeholder="Se souber, diga a lei ou a página onde conferir."></textarea><p class="av-erro" data-erro="texto" role="alert"></p>
    <p class="small muted">Vão o código e o começo da questão e o que você escrever. Seu nome e suas respostas não vão.</p>
    <button class="btn primary block" type="submit">Enviar</button></form>`;
  const sair = () => { if (d.open) d.close(); d.remove(); };
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', (ev) => { if (ev.target === d || ev.target.closest('[data-sair]')) sair(); });
  const form = d.querySelector('form');
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const v = p2.validarReporte({ tipo: form.elements.tipo.value, texto: form.elements.texto.value });
    form.querySelectorAll('[data-erro]').forEach((x) => { x.textContent = v.erros[x.dataset.erro] || ''; });
    if (!v.ok) { form.querySelector(v.erros.tipo ? '[name=tipo]' : '#rep-texto').focus(); return; }
    const btn = form.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Enviando…';
    try {
      await p2.enviarAvaliacao(p2.dadosDoReporte(q, v.dados, CURSO.sigla), `ERRO · ${CURSO.sigla} · ${q.id} · ${VERSAO_APP}`);
      if (S) { S.reportes = { ...(S.reportes || {}), [q.id]: { versao: q.versao || 1, data: hoje() } }; salvar(); }
      document.querySelectorAll('[data-reportar]').forEach((b) => { if (b.dataset.reportar === q.id) { b.disabled = true; b.textContent = '✓ Erro reportado. Obrigado!'; } });
      d.innerHTML = '<div style="text-align:center;padding:.5rem 0" role="status"><h2 style="margin-top:0">Obrigado!</h2><p>Seu aviso foi enviado. Vamos conferir esta questão.</p><button type="button" class="btn primary block" data-sair>Voltar ao estudo</button></div>';
      d.querySelector('[data-sair]').focus();
    } catch { btn.disabled = false; btn.textContent = 'Tentar de novo'; form.querySelector('[data-erro=texto]').textContent = 'Sem conexão agora. O que você escreveu continua aqui.'; }
  });
  document.body.appendChild(d); d.showModal();
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-reportar]'); const q = b && !b.disabled && questao(b.dataset.reportar); if (q) { e.preventDefault(); abrirReportar(q); } });

// Só aparece data de conferência quando ela aconteceu de verdade (ver data/conferencias.js).
function conferidaHTML(q) {
  const c = conferenciaDe(q);
  return c ? `<p class="small muted conferida">✓ Conferida em ${fmtDate(c.data)} com a fonte oficial: ${c.fontes.map((f) => `<a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${esc(f.nome)}</a>`).join(', ')}.</p>`
    : '<p class="small muted conferida">Questão em revisão: a conferência em fonte oficial ainda será feita.</p>';
}

// Tutor (item 14): abre o ChatGPT ou o Claude com a pergunta pronta, em outra aba. Nunca o Gemini.
// Tutor dentro do app (item 14b): quando TUTOR_URL está ligado, a explicação aparece aqui mesmo.
const TUTOR_PEDIDOS = new Map();
function aparelhoId() { let id = localStorage.getItem('cde-aparelho'); if (!id) { id = crypto.randomUUID?.() || String(Math.random()).slice(2); localStorage.setItem('cde-aparelho', id); } return id; }
function mdTutor(t) { return esc(t).replace(/^#{1,4}\s+(.+)$/gm, '**$1**').replace(/^\s*-{3,}\s*$/gm, '').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split(/\n{2,}/).map((bl) => /^\s*[-•*] /m.test(bl) ? `<ul>${bl.split('\n').filter((l) => l.trim()).map((l) => `<li>${l.replace(/^\s*[-•*]\s+/, '')}</li>`).join('')}</ul>` : `<p>${bl.replace(/\n/g, '<br>')}</p>`).join(''); }
async function perguntarTutor(box, pergunta = '') {
  const chave = box.dataset.tutor; const ped = TUTOR_PEDIDOS.get(chave); if (!ped) return;
  const conv = box.querySelector('.tutor-conversa'); const status = box.querySelector('.tutor-status');
  ped.hist = ped.hist || [];
  if (pergunta) conv.insertAdjacentHTML('beforeend', `<div class="tutor-msg aluno">${esc(pergunta)}</div>`);
  status.textContent = 'O tutor está pensando…'; box.querySelectorAll('button, input').forEach((x) => { x.disabled = true; });
  try {
    const r = await fetch(TUTOR_URL, { method: 'POST', headers: { 'content-type': 'application/json', 'x-aparelho': aparelhoId() }, body: JSON.stringify({ ...ped.dados, historico: ped.hist, pergunta }) });
    const j = await r.json().catch(() => ({}));
    if (!j.resposta) throw new Error(j.erro || 'O tutor não respondeu agora.');
    if (ped.hist.length === 0 && !pergunta) ped.hist.push({ role: 'assistant', content: j.resposta });
    else { if (pergunta) ped.hist.push({ role: 'user', content: pergunta }); ped.hist.push({ role: 'assistant', content: j.resposta }); }
    conv.insertAdjacentHTML('beforeend', `<div class="tutor-msg ia">${mdTutor(j.resposta)}</div>`);
    box.querySelector('.tutor-iniciar')?.remove();
    box.querySelector('.tutor-seguir').hidden = false;
    status.textContent = typeof j.restantes === 'number' ? `${j.cache ? 'Explicação já pronta, não gastou pergunta. ' : ''}Você ainda tem ${j.restantes} de ${j.limite} perguntas hoje.` : '';
  } catch (e) { status.textContent = e.message; }
  box.querySelectorAll('button, input').forEach((x) => { x.disabled = false; });
}
document.addEventListener('click', (e) => { const b = e.target.closest('.tutor-iniciar'); if (b) { e.preventDefault(); perguntarTutor(b.closest('[data-tutor]')); } });
document.addEventListener('submit', (e) => { const f = e.target.closest('form.tutor-seguir'); if (!f) return; e.preventDefault(); const i = f.querySelector('input'); const v = i.value.trim(); if (v) { i.value = ''; perguntarTutor(f.closest('[data-tutor]'), v); } });

function tutorHTML(texto, titulo = 'Quer uma explicação diferente?', dados = null) {
  if (TUTOR_URL && dados) {
    const chave = `${dados.tipo}:${dados.id}`; if (!TUTOR_PEDIDOS.has(chave)) TUTOR_PEDIDOS.set(chave, { dados });
    return `<div class="tutor-box" data-tutor="${esc(chave)}"><p class="small" style="margin:0 0 .4rem"><b>${esc(titulo)}</b> O tutor explica aqui mesmo, com base no gabarito e nos comentários desta questão.</p>
      <div class="tutor-conversa" aria-live="polite"></div>
      <button class="btn small primary tutor-iniciar" type="button">Perguntar ao tutor</button>
      <form class="tutor-seguir" hidden><label class="sr-only" for="ts-${esc(chave)}">Outra dúvida</label><input id="ts-${esc(chave)}" type="text" maxlength="600" placeholder="Ainda com dúvida? Pergunte aqui" autocomplete="off"><button class="btn small" type="submit">Enviar</button></form>
      <p class="small muted tutor-status" role="status" style="margin:.35rem 0 0"></p>
      <p class="small muted" style="margin:.35rem 0 0">Resposta de IA (Claude): pode errar; o gabarito da questão é o que vale. Só vai o texto da questão, nada do seu perfil.</p></div>`;
  }
  return `<div class="tutor-box"><p class="small" style="margin:0 0 .4rem"><b>${esc(titulo)}</b> Pergunte ao tutor: a pergunta já vai pronta, com a questão e o gabarito.</p>
    <p class="fc-links" style="margin:0">${tt.linksTutor(texto).map((l) => `<a class="btn small" href="${esc(l.href)}" target="_blank" rel="noopener noreferrer">Abrir no ${esc(l.nome)}</a>`).join('')}<button class="btn small ghost" data-copiar-tutor="${esc(texto)}">Copiar pergunta</button></p>
    <p class="small muted" style="margin:.35rem 0 0">Abre em outra aba e precisa de conta no serviço escolhido. Só vai o texto da pergunta: nada do seu perfil ou progresso. A resposta vem de uma IA e pode errar; confira com a aula.</p></div>`;
}

// "Por que errei?" (item 10): opcional, não bloqueia; grava na tentativa, no erro e no flashcard.
function linksEstudo(q, destaque = false) {
  const aula = q?.topico ? aulasDoTopico(q.topico)[0] : null;
  const cls = destaque ? 'btn small primary' : 'btn small';
  return [aula ? `<a class="${cls}" href="#/aula/${esc(aula.id)}">Ver a aula</a>` : '', q?.topico && vespera(q.topico) ? `<a class="${cls}" href="#/vespera/${esc(q.topico)}">Resumo de véspera</a>` : ''].join('');
}
function dicaMotivoHTML(motivo, q) {
  if (motivo === 'nao_sabia') { const l = linksEstudo(q, true); return l ? `<div class="porque-dica"><p class="small" style="margin:0 0 .4rem">Comece pela base deste assunto:</p><p class="fc-links" style="margin:0">${l}</p></div>` : ''; }
  const d = mt.dicaDoMotivo(motivo, q);
  return d ? `<p class="porque-dica info-box"><b>${d.especifica ? 'A armadilha desta questão' : motivo === 'atencao' ? 'Dica de atenção' : 'Como a pegadinha costuma vir'}:</b> ${esc(d.texto)}</p>` : '';
}
function porqueHTML(t, q, { card = null } = {}) {
  if (!card && (!t || t.correta)) return '';
  const atual = card ? card.motivo : t.motivo;
  const alvo = card ? `data-q="${esc(card.questao)}"` : `data-t="${esc(t.id)}"`;
  return `<div class="porque" role="group" aria-label="Por que errei? Opcional">
    <span class="porque-t">Por que errei? <span class="small muted">(opcional)</span></span>
    <span class="porque-ops">${Object.entries(mt.MOTIVOS).map(([k, v]) => `<button type="button" class="btn small" data-motivo="${k}" ${alvo} aria-pressed="${atual === k}">${v}</button>`).join('')}</span>
    <div class="porque-saida">${card ? '' : dicaMotivoHTML(atual, q)}</div>${card ? '' : causaDetalheHTML(t)}</div>`;
}
// As 5 causas detalhadas continuam à mão, junto da pergunta rápida (opcional, para quem quer ir mais fundo).
function causaDetalheHTML(t) {
  return `<details class="porque-causa" ${t.causa ? 'open' : ''}><summary class="small">Detalhar a causa <span class="muted">(opcional, vai para o Caderno de erros)</span></summary>
    <span class="porque-ops" role="group" aria-label="Causa detalhada">${Object.entries(st.CAUSAS).map(([k, v]) => `<button type="button" class="btn small" data-causa-t="${esc(t.id)}" data-causa="${k}" aria-pressed="${t.causa === k}">${v}</button>`).join('')}</span></details>`;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-causa-t]');
  if (!b || !S) return;
  e.preventDefault();
  st.classificarErro(S, b.dataset.causaT, b.dataset.causa);
  salvar(`Causa registrada no Caderno de erros: ${st.CAUSAS[b.dataset.causa]}.`);
  b.closest('.porque-ops').querySelectorAll('[data-causa]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-motivo]');
  if (!b || !S) return;
  e.preventDefault();
  const grupo = b.closest('.porque');
  const novo = b.getAttribute('aria-pressed') === 'true' ? null : b.dataset.motivo;
  if (b.dataset.q) {
    mt.registrarMotivoCard(S, b.dataset.q, novo);
    salvar(novo ? `Motivo anotado: ${mt.MOTIVOS[novo]}.` : 'Motivo removido.');
    if (filaCards) render();
    return;
  }
  const t = mt.registrarMotivo(S, b.dataset.t, novo);
  if (!t) return;
  salvar(novo ? `Motivo anotado: ${mt.MOTIVOS[novo]}.` : 'Motivo removido.');
  grupo.querySelectorAll('[data-motivo]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.motivo === novo)));
  grupo.querySelector('.porque-saida').innerHTML = dicaMotivoHTML(novo, questao(t.questao));
});

// Painel "padrão dos seus erros" por matéria (base para o diagnóstico do item 11).
function painelPadraoHTML() {
  const pads = mt.padraoErros(S.tentativas).filter((p) => p.erros);
  if (!pads.length) return '';
  const barra = (p) => `<span class="padrao-barra" role="img" aria-label="${Object.entries(mt.MOTIVOS_CURTOS).map(([k, v]) => `${v} ${p.pct[k]}%`).join(', ')}">${Object.keys(mt.MOTIVOS).map((k) => `<i class="pm-${k}" style="width:${p.pct[k]}%"></i>`).join('')}</span>`;
  return `<section class="card padrao-erros" aria-labelledby="pe-t"><h2 id="pe-t" style="margin-top:0;font-size:1.2rem">Padrão dos seus erros</h2>
    <p class="small muted" style="margin:.2rem 0 .6rem">Pelo “Por que errei?” que você marca. <span class="pm-leg pm-atencao">atenção</span> <span class="pm-leg pm-nao_sabia">não sabia</span> <span class="pm-leg pm-pegadinha">pegadinha</span></p>
    <ul class="clean">${pads.map((p) => `<li class="padrao-linha"><div class="split small"><b>${esc(disciplina(p.disciplina)?.nome || p.disciplina)}</b><span class="muted">${p.erros} ${p.erros === 1 ? 'erro' : 'erros'} · ${p.classificados} com motivo</span></div>
      ${p.classificados ? barra(p) : ''}<p class="small" style="margin:.2rem 0 0">${esc(mt.fraseDoPadrao(p, p.disciplina))}</p></li>`).join('')}</ul></section>`;
}

function ligarCausa(onChange) {
  ctl.causa = (el) => {
    st.classificarErro(S, el.dataset.t, el.value);
    salvar('Causa registrada no caderno de erros');
    onChange?.();
  };
}

function liberarContinuar() {
  document.querySelectorAll('[data-act=avancar],[data-act=proxima]').forEach((b) => { b.disabled = false; b.removeAttribute('aria-disabled'); });
  document.querySelectorAll('.hint-causa').forEach((h) => h.remove());
}

function lerResposta(form) {
  const fd = new FormData(form);
  const escolha = Number(fd.get('alt'));
  const confianca = fd.get('conf');
  const chave = form.dataset.chave;
  return { escolha, confianca, duracaoMs: Math.round(performance.now() - (inicioQuestao[chave] || performance.now())), chave, q: questao(form.dataset.q) };
}

// Leitura em voz alta (opcional). Todo áudio tem o texto na tela. Voz do professor: ver logic/voz.js.
const leitor = 'speechSynthesis' in window ? criarLeitor() : null;
let vozes = [];
function carregarVozes() { vozes = window.speechSynthesis?.getVoices() || []; }
if (leitor) { carregarVozes(); window.speechSynthesis.onvoiceschanged = () => { carregarVozes(); if (location.hash.startsWith('#/ajustes')) render(); }; }
const vozAtual = () => escolherVoz(vozes, S?.ajustes?.voz);
// Narração neural gravada (voz Brian): quando a aula tem áudio atualizado, toca o arquivo; senão, usa a voz do aparelho.
let audioEl = null;
// Videoaula interativa: o player sobrevive às novas renderizações da mesma aula e se cala quando o aluno sai dela.
let videoVivo = null; // { id, api }
function ligarVideoaula() {
  const lugar = document.getElementById('videoaula');
  if (!lugar) { videoVivo?.api.pausar(); videoVivo = null; return; }
  const id = lugar.dataset.aula;
  if (videoVivo?.id === id) { lugar.replaceChildren(videoVivo.api.el); return; }
  videoVivo?.api.pausar(); videoVivo = null;
  cenaDaAula(id)().then(({ CENA }) => {
    if (!lugar.isConnected || videoVivo?.id === id) return;
    const api = criarVideoaula(CENA, {
      velocidade: () => S.ajustes.vozVelocidade || 1,
      reduzido: () => document.documentElement.dataset.movimento === 'reduzido' || matchMedia('(prefers-reduced-motion: reduce)').matches,
      aoTocar: () => { leitor?.parar(); pararAudio(); soltarBotao(); },
      aoResponder: (certo) => som(certo ? 'acerto' : 'erro'),
      aoTerminar: () => { S.videos = S.videos || {}; if (!S.videos[id]) { S.videos[id] = hoje(); salvar(); } },
      aoErro: () => toast('A voz do vídeo não carregou. Confira a internet e toque de novo.'),
    });
    videoVivo = { id, api }; lugar.replaceChildren(api.el);
  }).catch(() => { lugar.innerHTML = '<p class="info-box small">O vídeo não carregou. Confira a internet e abra a aula de novo; o resto funciona normalmente.</p>'; });
}
function pararAudio() { videoVivo?.api.pausar(); if (audioEl) { audioEl.pause(); audioEl.removeAttribute('src'); audioEl = null; } }
const nomeVoz = (v) => v.name.replace(/^Microsoft\s+/, '').replace(/\s*-\s*Portuguese.*$/i, '');
function ttsHTML(temAudio = false) {
  if (!temAudio && !leitor) return '';
  const rotulo = temAudio ? 'Voz: Brian (narração gravada)' : vozAtual() ? `Voz: ${nomeVoz(vozAtual())}` : '';
  return `<div class="tts" aria-label="Leitura em voz alta"><button class="btn small" data-act="ouvir">▶ Ouvir</button><button class="btn small" data-act="pausarVoz">Pausar</button><button class="btn small" data-act="continuarVoz">Retomar</button><button class="btn small" data-act="pararVoz">Parar</button>${rotulo ? `<span class="small muted voz-nome">${esc(rotulo)}</span>` : ''}</div>`;
}
function ligarTTS(textoFn, audioFn = null) {
  const falar = () => { if (!leitor) return; const t = textoFn(); leitor.ler(Array.isArray(t) ? t : [t], { voz: vozAtual(), velocidade: S.ajustes.vozVelocidade || 1 }); };
  ctl.ouvir = () => {
    leitor?.parar(); pararAudio();
    const au = audioFn?.();
    if (!au) { falar(); return; }
    const el = new Audio(au.src); audioEl = el;
    el.playbackRate = S.ajustes.vozVelocidade || 1;
    el.onended = () => { if (audioEl === el) audioEl = null; };
    el.play().catch(() => { if (audioEl === el) { audioEl = null; falar(); } }); // sem rede ou sem arquivo: voz do aparelho
  };
  ctl.pausarVoz = () => (audioEl ? audioEl.pause() : leitor?.pausar());
  ctl.continuarVoz = () => (audioEl ? audioEl.play().catch(() => {}) : leitor?.continuar());
  ctl.pararVoz = () => { pararAudio(); leitor?.parar(); };
}

// Botão “Ouvir” das questões, explicações e resumos (textos em logic/ouvir.js). Um toque lê, outro toque para.
const LEITURAS = new Map(); const lidasSozinhas = new Set(); let botaoLendo = null;
function ouvirHTML(id, blocos, rotulo) {
  const au = audioDoTexto(id, blocos);
  if (!au) return ''; // só com voz gravada: a voz do aparelho soava mal nas questões (pedido do dono, 26/12/2026)
  LEITURAS.set(id, { blocos, au });
  return `<div class="tts no-print"><button type="button" class="btn small" data-ler="${esc(id)}" data-rotulo="${esc(rotulo)}" aria-pressed="false">▶ ${esc(rotulo)}</button></div>`;
}
function soltarBotao() { if (botaoLendo) { botaoLendo.textContent = `▶ ${botaoLendo.dataset.rotulo}`; botaoLendo.setAttribute('aria-pressed', 'false'); botaoLendo = null; } }
function lerBotao(b) {
  const l = LEITURAS.get(b.dataset.ler); const parar = botaoLendo === b;
  leitor?.parar(); pararAudio(); soltarBotao();
  if (!l || parar) return;
  botaoLendo = b; b.textContent = '■ Parar a leitura'; b.setAttribute('aria-pressed', 'true');
  const fim = () => { if (botaoLendo === b) soltarBotao(); };
  const velocidade = S.ajustes.vozVelocidade || 1;
  const falar = () => (leitor ? leitor.ler(l.blocos, { voz: vozAtual(), velocidade, onFim: fim }) : fim());
  if (!l.au) { falar(); return; }
  const el = new Audio(l.au.src); audioEl = el; el.playbackRate = velocidade;
  el.onended = () => { if (audioEl === el) audioEl = null; fim(); };
  el.play().catch(() => { if (audioEl === el) { audioEl = null; falar(); } });
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-ler]'); if (b) { e.preventDefault(); lerBotao(b); } else if (e.target.closest('[data-act="ouvir"]')) soltarBotao(); });
// Leitura automática (Ajustes): lê o que acabou de aparecer na tela; com várias questões juntas, espera o aluno escolher.
function lerSozinho() {
  soltarBotao();
  if (!S?.ajustes?.vozAuto) return;
  const novos = [...$main.querySelectorAll('[data-ler]')].filter((b) => !lidasSozinhas.has(b.dataset.ler));
  novos.forEach((b) => lidasSozinhas.add(b.dataset.ler));
  if (novos.length === 1) lerBotao(novos[0]);
}

// ---------- HOJE ----------
const ICO = {
  relogio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  banco: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>',
  ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
  alerta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M12 3 2 21h20zM12 10v5M12 18h.01"/></svg>',
  tabela: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/></svg>',
  fechar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  alvo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>',
  cerebro: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 8v4l3 2"/></svg>',
  lapis: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></svg>',
  caderno: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 4v16"/></svg>',
  trofeu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 3M17 6h3a3 3 0 0 1-3 3"/></svg>',
  chama: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2c1 3.5 5 5.6 5 10.5A5 5 0 0 1 12 18a5 5 0 0 1-5-5.5c0-2 1-3.4 2-4.5.2 1.6 1 2.6 2 3 0-3 .5-6 1-9z"/><path d="M12 22c-3.9 0-7-2.6-7-6.3 0-.9.2-1.8.5-2.6A6.9 6.9 0 0 0 12 20a6.9 6.9 0 0 0 6.5-6.9c.3.8.5 1.7.5 2.6 0 3.7-3.1 6.3-7 6.3z" opacity=".55"/></svg>',
  raio: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
  pegada: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 19l4-4M9 15l2-6 4-4 4 4-4 4-6 2"/><circle cx="17" cy="7" r="1"/></svg>',
  livro: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 5c3-1.5 7-1.5 10 1 3-2.5 7-2.5 10-1v14c-3-1.5-7-1.5-10 1-3-2.5-7-2.5-10-1z"/><path d="M12 6v14"/></svg>',
  cem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 8l2-1v10M10 12a2.5 4.5 0 1 0 5 0 2.5 4.5 0 1 0-5 0M17 12a2 4.5 0 1 0 4 0 2 4.5 0 1 0-4 0"/></svg>',
  medalha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 2l3 6M17 2l-3 6"/><circle cx="12" cy="15" r="6"/><path d="M12 12v6M10 13l2-1"/></svg>',
  escudo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M9 12l2 2 4-4"/></svg>',
  lupa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/></svg>',
  calendario: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 15l2 2 4-4"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  cadeado: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  estrela: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
};
const ICO_CONQ = { 'primeiro-passo': 'pegada', 'primeira-licao': 'livro', ritmo: 'raio', centuriao: 'cem', 'meta-dia': 'calendario', chamas: 'chama', ferro: 'escudo', 'primeira-retencao': 'cerebro', 'erro-classificado': 'lupa', caderno: 'caderno', discursiva: 'lapis', nota10: 'medalha',
  'dez-aulas': 'livro', 'cinquenta-aulas': 'livro', quinhentas: 'raio', mil: 'raio', quinzena: 'chama', mes: 'calendario', 'cem-dias': 'cem', retomada: 'pegada', 'primeira-revisao-card': 'cerebro', 'dez-revisoes-card': 'cerebro', 'vinte-revisoes-card': 'cerebro',
  desafio: 'alvo', 'desafio-10': 'alvo', 'desafio-perfeito': 'medalha', semana: 'calendario', 'semana-4': 'trofeu', pares: 'estrela', generalista: 'cerebro' };
function conquistasHTML() {
  const conq = st.conquistas(S, hoje());
  return `<ul class="clean conquistas">${conq.map((c) => `<li class="conq ${c.ok ? 'on' : ''}"><span class="ic">${ICO[ICO_CONQ[c.id]] || ICO.trofeu}</span><b>${esc(c.nome)}</b><span>${esc(c.criterio)}</span>${!c.ok && c.total > 1 ? `<span class="num">${c.feito} de ${c.total}</span>` : ''}<span class="sr-only">${c.ok ? 'Alcançada' : 'Ainda não'}</span></li>`).join('')}</ul>`;
}
// Patente, desafio do dia, missão da semana e cartão (logic/recompensas.js).
function patenteHTML() {
  const p = rc.patente(pl.xpTotal(S));
  return `<div class="patente"><span class="medalha" aria-hidden="true">${ICO.estrela}</span><div>
    <div class="split"><b>${esc(p.nome)}</b><span class="small muted">Patente ${p.nivel} de ${rc.PATENTES.length}</span></div>
    <span class="bar grossa" role="img" aria-label="${p.pct}% do caminho até a próxima patente"><i style="width:${p.pct}%"></i></span>
    <span class="small muted">${p.proxima ? `Faltam ${p.falta.toLocaleString('pt-BR')} XP para ${esc(p.proxima)}` : 'Você chegou à patente mais alta!'}</span></div></div>`;
}
function recompensasHTML() {
  const d = hoje(); const m = rc.missaoDaSemana(S, d); const bau = rc.bauDaSemana(S, d);
  const feito = rc.desafioFeito(S, d); const resp = rc.respostasDoDesafio(S, d).length; const folga = pl.folgaDaSemana(S, d);
  const total = S.desafio?.data === d ? S.desafio.ids.length : rc.QUESTOES_DESAFIO;
  const recuperou = rc.recuperouNoDesafio(S, d);
  ctl.desafio = abrirDesafio; ctl.cartao = abrirCartao;
  ctl.bauSemana = () => {
    const xp = rc.abrirBauDaSemana(S, d); if (!xp) return;
    salvar(); celebrar('conquista');
    folha(`<div style="text-align:center">${bauSVG(true, 150)}<h2 style="margin:.4rem 0">Baú da semana aberto!</h2><p>Você cumpriu a missão da semana e ganhou <b>${xp} XP</b>.</p><button class="btn primary block" data-fechar>Continuar</button></div>`, render);
  };
  return `<section class="card recompensas" aria-labelledby="rec-t"><h2 id="rec-t">Suas recompensas</h2>
    ${patenteHTML()}
    <div class="recomp"><span class="ic" aria-hidden="true">${feito ? ICO.check : ICO.alvo}</span><div><b>Desafio do dia</b>
      <span class="small muted">${feito ? `Hoje você acertou ${S.desafios[d]} de ${total}. ${recuperou ? 'Uma questão que você tinha errado agora virou acerto!' : 'Amanhã tem outro desafio.'}` : '5 questões com XP em dobro por acerto. Uma delas pode ser um erro anterior para revisar.'}</span>
      ${feito ? '' : `<button class="btn primary small" data-act="desafio">${resp ? `Continuar (${resp} de ${total})` : 'Fazer o desafio'}</button>`}</div></div>
    <div class="recomp"><span class="ic" aria-hidden="true">${m.ok ? ICO.check : ICO.trofeu}</span><div><b>Missão da semana</b>
      <span class="split small"><span>${esc(m.titulo)}</span><span class="num">${m.feito}/${m.total}</span></span>
      <span class="bar grossa" aria-hidden="true"><i style="width:${Math.round((m.feito / m.total) * 100)}%"></i></span>
      ${bau ? `<button class="btn ouro small" data-act="bauSemana">Abrir o baú especial (+${rc.XP_BAU_SEMANA} XP)</button>` : `<span class="small muted">${m.aberta ? 'Baú aberto. No domingo começa outra missão.' : `Quem completa abre um baú de ${rc.XP_BAU_SEMANA} XP.`}</span>`}</div></div>
    <div class="recomp"><span class="ic" aria-hidden="true">${ICO.escudo}</span><div><b>Dia de folga</b>
      <span class="small muted">${folga.disponivel ? 'Você tem 1 folga nesta semana. Se faltar um dia, seus dias seguidos continuam.' : `Folga usada em ${fmtDate(folga.usadaEm).slice(0, 5)}. No domingo você ganha outra.`}</span></div></div>
    <button class="btn block" data-act="cartao">Compartilhar meu progresso</button></section>`;
}
function abrirDesafio() {
  const d = hoje();
  S.desafio = rc.desafioDoDia(S, d, questoesAtivas()); salvar();
  const total = S.desafio.ids.length;
  if (!total || S.desafio.ids.some((id) => !questao(id))) {
    toast('Não há questões disponíveis para este desafio.'); return;
  }
  const antes = rc.respostasDoDesafio(S, d);
  const f = quizFolha({ pid: personagemDaPosicao(jg.sementeDe(d)), ids: S.desafio.ids, contexto: 'desafio', respostas: antes, cabeca: S.desafio.retomada ? 'Uma questão que você errou voltou para revisão. Cada acerto vale XP em dobro.' : 'Desafio do dia • XP em dobro por acerto.',
    aoTerminar: (res, estrelas) => {
      const ac = rc.concluirDesafio(S, d);
      if (ac === null) return '<p>O dia mudou. Abra o desafio de hoje.</p><button class="btn block" data-fechar>Voltar</button>';
      salvar(); celebrar(ac === total ? 'conquista' : 'meta');
      return `<div style="text-align:center"><h2 style="margin:.4rem 0">${ac} de ${total} acertos</h2>${estrelas}
        ${rc.recuperouNoDesafio(S, d) ? '<p class="info-box"><b>De erro a acerto!</b> Você resolveu uma questão que tinha errado em outro dia.</p>' : ''}
        <p>${ac === total ? 'Desafio perfeito!' : 'Desafio concluído. O que você errou já virou flashcard para revisar.'} Amanhã tem outro.</p>
        <button class="btn primary block" data-fechar>Continuar</button></div>`;
    } });
  f.addEventListener('click', (ev) => { if (ev.target === f || ev.target.closest('[data-fechar]')) render(); });
}
function abrirCartao() {
  const d = hoje(); const link = `${location.origin}${location.pathname}`;
  const dados = rc.dadosDoCartao(S, d, { ofensiva: pl.ofensiva(S, d).dias, conquistas: st.conquistas(S, d).filter((c) => c.ok).length, dominadas: pl.dominadas(S).size });
  const texto = rc.textoDoCartao(dados, CURSO.sigla, link);
  const f = folha(`<button class="icon-btn folha-x" data-fechar aria-label="Fechar">✕</button><h2 style="margin:.2rem 0 .6rem">Seu cartão de progresso</h2>
    <img class="cartao-img" alt="Cartão com sua patente, dias seguidos, XP, questões e conquistas">
    <label class="cfg-linha cfg-on" style="margin:.6rem 0;position:relative"><span><b>Mostrar meu nome no cartão</b></span><input type="checkbox" role="switch" id="cartao-nome"><span class="switch" aria-hidden="true"><i></i></span></label>
    <div class="stack"><button class="btn primary block" id="cartao-enviar">Compartilhar</button>
    <a class="btn block" id="cartao-zap" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(texto)}">Enviar só o texto no WhatsApp</a>
    <a class="btn ghost block" id="cartao-baixar" download="meu-progresso.png">Salvar a imagem</a></div>
    <p class="small muted">A imagem é feita no seu aparelho. Só sai daqui se você enviar.</p>`);
  let url = ''; let arquivo = null;
  const desenhar = () => {
    const c = desenharCartao(dados, { nome: f.querySelector('#cartao-nome').checked ? nomePerfil() : '', curso: CURSO.sigla + " · " + (trilhaAtual()?.nome || CURSO.cargo), endereco: link.replace(/^https?:\/\//, '').replace(/\/$/, '') });
    url = c.toDataURL('image/png'); f.querySelector('.cartao-img').src = url; f.querySelector('#cartao-baixar').href = url;
    arquivo = null; c.toBlob((b) => { if (b) arquivo = new File([b], 'meu-progresso.png', { type: 'image/png' }); }, 'image/png');
  };
  desenhar(); f.querySelector('#cartao-nome').addEventListener('change', desenhar);
  f.querySelector('#cartao-enviar').addEventListener('click', async () => {
    try {
      if (arquivo && navigator.canShare?.({ files: [arquivo] })) await navigator.share({ files: [arquivo], text: texto });
      else if (navigator.share) await navigator.share({ text: texto });
      else { f.querySelector('#cartao-baixar').click(); toast('Imagem salva. Agora é só anexar na conversa.'); }
    } catch (e) { if (e.name !== 'AbortError') toast('Não deu para compartilhar por aqui. Salve a imagem e envie.'); }
  });
}
function progressoDiscHTML() {
  const linhas = pl.progressoPorDisciplina(S, disciplinasAtivas(), todasQuestoes());
  return `<ul class="clean prog-disc">${linhas.map((l) => `<li><a href="#/trilha/${l.id}">
    <span class="split"><b>${esc(l.nome)}</b><b class="num">${l.pct}%</b></span>
    <span class="bar fina" role="img" aria-label="${l.pct}% dominado"><i style="width:${l.pct}%;background:var(--ok)"></i></span>
    <span class="small muted">${l.dominadas} de ${l.total} questões dominadas · ${l.feitas} respondidas</span></a></li>`).join('')}</ul>`;
}

function saudacao() {
  const h = Number(new Intl.DateTimeFormat('pt-BR', { timeZone: CURSO.fuso, hour: 'numeric', hour12: false }).format(new Date()));
  return h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}
function dataLonga(iso) {
  return new Intl.DateTimeFormat('pt-BR', { timeZone: CURSO.fuso, weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${iso}T12:00:00-03:00`));
}
function anel(valor, max, rotulo) {
  const r = 36; const c = 2 * Math.PI * r; const p = max ? Math.min(1, valor / max) : 0;
  return `<svg class="ring" viewBox="0 0 86 86" role="img" aria-label="${esc(rotulo)}"><circle class="trilho" cx="43" cy="43" r="${r}" fill="none" stroke-width="10"/><circle class="valor" cx="43" cy="43" r="${r}" fill="none" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - p)).toFixed(1)}" transform="rotate(-90 43 43)"/><text x="43" y="48" text-anchor="middle">${Math.round(p * 100)}%</text></svg>`;
}

const ILUSTRA = `<svg class="ilustra" viewBox="0 0 240 260" aria-hidden="true">
  <g transform="rotate(-10 120 130)">
    <rect x="30" y="40" width="190" height="170" rx="14" fill="rgba(255,255,255,.55)" stroke="rgba(11,42,48,.35)" stroke-width="2"/>
    <rect x="30" y="40" width="190" height="34" rx="14" fill="rgba(255,255,255,.75)"/>
    <rect x="30" y="74" width="62" height="136" fill="#e2131a" opacity=".9"/>
    ${[74, 108, 142, 176].map((y) => `<line x1="30" y1="${y}" x2="220" y2="${y}" stroke="rgba(11,42,48,.25)" stroke-width="2"/>`).join('')}
    <line x1="92" y1="40" x2="92" y2="210" stroke="rgba(11,42,48,.25)" stroke-width="2"/>
    <line x1="156" y1="40" x2="156" y2="210" stroke="rgba(11,42,48,.25)" stroke-width="2"/>
    ${[91, 125, 159, 193].map((y) => `<rect x="44" y="${y - 5}" width="34" height="9" rx="4" fill="#ffffff" opacity=".9"/><rect x="104" y="${y - 5}" width="40" height="9" rx="4" fill="rgba(11,42,48,.35)"/><rect x="168" y="${y - 5}" width="38" height="9" rx="4" fill="rgba(11,42,48,.25)"/>`).join('')}
  </g>
  <path d="M8 252 L232 228" stroke="#e2131a" stroke-width="6" stroke-dasharray="20 12" stroke-linecap="round"/>
</svg>`;

function nomePerfil() { return store.perfis().find((p) => p.id === P?.id)?.nome || ''; }
function avatarHTML(cls = 'avatar') {
  const nome = nomePerfil(); const foto = S?.perfil?.foto;
  return foto ? `<img class="${cls} foto" src="${foto}" alt="">` : `<span class="${cls}" aria-hidden="true">${esc((nome[0] || '?').toUpperCase())}</span>`;
}
function renderChrome(atual) {
  const top = document.getElementById('topbar');
  const nav = document.getElementById('nav');
  const rod = document.getElementById('rodape');
  const tr = trilhaAtual();
  const cargoAtual = tr ? tr.nome : 'Soldado e CFO';
  const marca = `<span class="mark"><img src="icones/icone-192.png" alt="" width="48" height="48"></span><span class="brand-txt"><span class="brand-k">Curso: ${esc(CURSO.sigla)} · ${esc(cargoAtual)}</span><span class="brand-t">Central de Estudos</span></span>`;
  if (rod) rod.innerHTML = rodapeHTML();
  if (!P || !S.onboarding?.concluidoEm) { top.innerHTML = `<span class="brand">${marca}</span>`; nav.innerHTML = ''; return; }
  const of = pl.ofensiva(S, hoje()); const xp = pl.xpTotal(S);
  top.innerHTML = `<a class="brand" href="#/hoje" aria-label="Central de Estudos. Ir para Hoje">${marca}</a>
    <div class="acts">
      <a class="pill-stat ${of.estudouHoje ? 'on' : ''}" href="#/perfil" title="Ofensiva: dias seguidos com estudo"><span aria-hidden="true">${ICO.chama}</span><b class="num">${of.dias}</b><span class="sr-only"> ${of.dias === 1 ? 'dia' : 'dias'} de ofensiva</span></a>
      <a class="pill-stat xp" href="#/perfil" title="XP: pontos de prática"><span aria-hidden="true">${ICO.raio}</span><b class="num">${xp}</b><span class="sr-only"> XP</span></a>
      <a class="icon-btn" href="#/busca" aria-label="Buscar assunto, lei ou palavra" title="Buscar" ${atual === 'busca' ? 'aria-current="page"' : ''}>${ICON.busca}</a>
      ${botaoTema()}
      <a class="icon-btn" href="#/ajustes" aria-label="Ajustes" ${atual === 'ajustes' ? 'aria-current="page"' : ''}>${ICON.ajustes}</a>
      <a class="avatar-link" href="#/perfil" aria-label="Seu perfil: ${esc(nomePerfil())}" ${atual === 'perfil' ? 'aria-current="page"' : ''}>${avatarHTML()}</a></div>`;
  const due = vencidos(S.revisoes, hoje()).length + fc.cardsVencidos(S.flashcards, hoje()).length;
  const itens = [['hoje', 'Hoje'], ['trilha', 'Trilha'], ['revisoes', 'Revisões'], ['simulados', 'Simulados'], ['caderno', 'Caderno']];
  nav.innerHTML = itens.map(([id, n]) => `<a href="#/${id}" ${atual === id ? 'aria-current="page"' : ''}>${ICON[id]}<span>${n}</span>${id === 'revisoes' && due ? `<span class="count"><span class="sr-only">, </span>${due}<span class="sr-only"> para hoje</span></span>` : ''}</a>`).join('');
}

// Tema "horario" (padrão): escuro das 18h às 6h pelo relógio do aparelho, claro no resto do dia.
function temaEfetivo(t) {
  if (t !== 'horario') return t || 'horario';
  const h = new Date().getHours(); return h >= 18 || h < 6 ? 'escuro' : 'claro';
}
setInterval(() => { if ((S?.ajustes?.tema || 'horario') === 'horario') aplicarAjustes(); }, 5 * 60 * 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) aplicarAjustes(); });

// Botão de tema no topo: alterna Automático (pelo horário) → Claro → Escuro.
const ICONE_AUTO = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>';
const TEMAS = { horario: ['Automático', ICONE_AUTO], sistema: ['Do aparelho', '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/></svg>'],
  claro: ['Claro', '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>'],
  escuro: ['Escuro', '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'] };
const PROX_TEMA = { horario: 'claro', claro: 'escuro', escuro: 'horario', sistema: 'horario' };
function trocarTema() {
  const t = PROX_TEMA[S.ajustes.tema] || 'claro'; S.ajustes.tema = t;
  salvar(`Tema: ${TEMAS[t][0]}${t === 'horario' ? ' (escuro das 18h às 6h)' : ''}.`); aplicarAjustes(); render();
}
function botaoTema() {
  const t = TEMAS[S?.ajustes?.tema] ? S.ajustes.tema : 'horario';
  return `<button type="button" class="icon-btn btn-tema" data-act="trocarTema" aria-label="Tema: ${TEMAS[t][0]}. Tocar muda para ${TEMAS[PROX_TEMA[t]][0]}" title="Tema: ${TEMAS[t][0]}">${TEMAS[t][1]}</button>`;
}

// Rodapé: Cancelamento fica desligado enquanto o app não tem cobrança.
function rodapeHTML() {
  const off = (t) => `<span class="link-off" aria-disabled="true" title="Em breve">${t}<span class="sr-only"> (em breve)</span></span>`;
  return `<div class="rodape-in"><span class="empresa">Copyright © ${hoje().slice(0, 4)}. by Klogan Labs.</span>
    <nav aria-label="Links institucionais"><a href="#/termos">Termos</a><span aria-hidden="true">·</span><a href="#/privacidade">Privacidade</a><span aria-hidden="true">·</span>${off('Cancelamento')}<span aria-hidden="true">·</span><a href="#/opiniao">Contato</a></nav></div>`;
}

function capaHTML({ comBotao = true } = {}) {
  const nLic = LICOES.length; const nQ = todasQuestoes().length;
  return `<section class="capa" aria-labelledby="capa-t">
    ${ILUSTRA}
    <div class="k">Curso atual: ${esc(CURSO.sigla)} · ${esc(CURSO.cargo)}</div>
    <h1 id="capa-t">Central de <span>Estudos</span></h1>
    <div class="tracos" aria-hidden="true"></div>
    <p>Entenda de verdade, pratique e lembre: lições curtas, questões comentadas, revisão no dia certo e simulados.</p>
    <div class="chips-row">
      <span class="chip"><b>${DISCIPLINAS.length}</b>&nbsp;disciplinas</span><span class="chip"><b>${maxObjetiva(DISCIPLINAS)}</b>&nbsp;pontos na objetiva</span>
      <span class="chip"><b>${nQ}</b>&nbsp;questões comentadas</span><span class="chip">Revisão espaçada</span><span class="chip">Caderno de erros</span>
    </div>
    <div class="row" style="gap:.5rem">${comBotao ? '<a class="btn primary" href="#/hoje">Entrar na Central →</a>' : ''}<a class="btn" href="#/opiniao" style="background:transparent;color:#ffffff;border-color:rgba(255,255,255,.6)">Dar opinião</a></div>
    <div class="rodape">${esc(CURSO.edital)} · ${nLic + AULAS.length} lições disponíveis</div>
    <div class="rodape" style="margin-top:.3rem;text-transform:none;letter-spacing:0;font-family:var(--body)">Serve para concurseiros, estudantes do ensino médio e superior e professores. Projeto independente, sem vínculo com ${esc(CURSO.orgao)}.</div>
  </section>
  <section class="card">
    <div class="kicker">Como usar, em 5 passos</div>
    <ol class="passos-uso">
      <li><strong>Abra Hoje.</strong> O primeiro cartão mostra o próximo passo e por que ele foi escolhido.</li>
      <li><strong>Estude uma lição curta.</strong> Você descobre a ideia na prática antes de ver o nome técnico.</li>
      <li><strong>Revise quando vencer.</strong> As revisões voltam em 1, 7 e 30 dias, a partir do dia em que você estudou.</li>
      <li><strong>Mantenha a ofensiva.</strong> Uma folga por semana protege seus dias seguidos. Você escolhe a meta diária.</li>
      <li><strong>Teste como na prova.</strong> Minissimulado ponderado e discursiva com critérios explícitos.</li>
    </ol>
    <p class="small muted" style="margin:.6rem 0 0">O progresso fica salvo neste aparelho. A capa volta pelo botão “Capa e guia” em Hoje.</p>
  </section>
  ${instalarHTML()}`;
}

function viewCapa() { return capaHTML(); }

// ---------- instalar como app (PWA) ----------
let pedidoInstalacao = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); pedidoInstalacao = e; document.querySelectorAll('[data-act=instalar]').forEach((b) => { b.hidden = false; }); });
window.addEventListener('appinstalled', () => { pedidoInstalacao = null; toast('Central instalada. Abra pelo ícone no seu aparelho.'); });
function instalarHTML() {
  const instalado = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (instalado) return '';
  // iPhone e iPad não têm instalação por botão (a Apple não oferece o aviso de instalar): o botão abre o passo a passo do aparelho.
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  ctl.instalar = async () => {
    if (!pedidoInstalacao) { const d = document.getElementById('inst-passos'); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'center' }); } return; }
    pedidoInstalacao.prompt(); await pedidoInstalacao.userChoice; pedidoInstalacao = null; render();
  };
  const passosIOS = `<li><strong>iPhone ou iPad, no Safari:</strong> toque em ··· (ou no botão Compartilhar, o quadrado com a seta), depois em Compartilhar e em “Adicionar à Tela de Início”. Confirme em “Adicionar”.</li>
        <li><strong>iPhone ou iPad, no Chrome:</strong> toque no botão Compartilhar, ao lado do endereço, e depois em “Adicionar à Tela de Início”.</li>
        <li>Digite o endereço <strong>centraldeestudos.github.io</strong> na barra de endereço, não na busca do Google: o site ainda não aparece nas buscas.</li>`;
  return `<section class="card" aria-labelledby="inst-t">
    <div class="row" style="gap:.9rem;align-items:center;flex-wrap:nowrap"><img src="icones/icone-192.png" alt="" width="64" height="64" style="border-radius:16px;flex:none">
      <div><div class="kicker" id="inst-t">Instalar como app</div><div class="small muted">Abra a Central pelo ícone, em tela cheia, como um aplicativo.</div></div></div>
    <button class="btn primary block" data-act="instalar" style="margin-top:.9rem" ${pedidoInstalacao || ios ? '' : 'hidden'}>${ios ? 'Como instalar no iPhone' : 'Instalar agora'}</button>
    <details id="inst-passos" style="margin-top:.4rem"><summary>Como instalar no seu aparelho</summary>
      <ul class="small" style="padding-left:1.1rem;margin:.2rem 0 0">
        ${passosIOS}
        <li><strong>Android (Chrome):</strong> toque no menu ⋮ e em “Instalar app” ou “Adicionar à tela inicial”.</li>
        <li><strong>Mac (Safari):</strong> menu Arquivo → “Adicionar ao Dock”.</li>
        <li><strong>Computador (Chrome ou Edge):</strong> clique no ícone de instalar, no fim da barra de endereço.</li>
      </ul></details>
  </section>`;
}

function primeirosPassos() {
  const listaAulas = aulasAtivas();
  const a1 = listaAulas[0] || AULAS[0];
  const a2 = listaAulas.find((a) => a.disciplina === 'DCON' || a.disciplina === 'DPM' || a.disciplina === 'ING') || listaAulas[1] || a1;
  const concluidas = listaAulas.filter((a) => S.licoes[a.id]?.concluidaEm).length;
  return [
    { ok: Boolean(S.perfil.foto || S.perfil.bio || S.perfil.cidade), titulo: 'Personalize seu perfil', detalhe: 'Coloque uma foto e conte um pouco sobre você.', href: '#/perfil' },
    { ok: Boolean(a1 && S.licoes[a1.id]?.concluidaEm), titulo: `Conclua sua 1ª aula: ${a1?.titulo || 'Língua Portuguesa'}`, detalhe: 'Explicação em três camadas, exercício interativo e questões comentadas.', href: `#/aula/${a1.id}` },
    { ok: concluidas >= 2 || Boolean(a2 && a2.id !== a1.id && S.licoes[a2.id]?.concluidaEm), titulo: `Explore outra matéria: ${a2?.titulo || 'Direito Constitucional'}`, detalhe: `Você já concluiu ${concluidas} de ${listaAulas.length} aulas da sua trilha.`, href: `#/aula/${a2.id}` },
    { ok: S.tentativas.length >= 10, titulo: 'Responda 10 questões', detalhe: `Você já respondeu ${Math.min(S.tentativas.length, 10)} de 10.`, href: '#/questoes' },
    { ok: S.notas.length >= 1, titulo: 'Escreva sua primeira nota', detalhe: 'Explicar com suas palavras ajuda a fixar.', href: '#/caderno?aba=notas' },
  ];
}

function viewHoje() {
  const d = hoje();
  const rec = recomendar({ estado: S, licoes: LICOES, aulas: aulasAtivas(), discursivas: DISCURSIVAS, hoje: d, fase: { minutos: 60 } });
  const due = vencidos(S.revisoes, d);
  const cardsHoje = fc.cardsVencidos(S.flashcards, d).length;
  const ultimaAtividade = [S.sessoes.at(-1)?.data, S.tentativas.at(-1)?.data].filter(Boolean).sort().at(-1);
  const ausencia = ultimaAtividade ? diffDays(ultimaAtividade, d) : 0;
  const nome = nomePerfil();
  const of = pl.ofensiva(S, d); const xp = pl.xpTotal(S); const meta = pl.metaDoDia(S, d);
  const discs = disciplinasAtivas();
  const tr = trilhaAtual();
  const desOf = statusDesafioOficial(S, AULAS_SOLDADO, d);
  const sem = pl.semana(S, d); const ciclo = pl.proximaDoCiclo(S, discs, d);
  const conq = st.conquistas(S, d); const miss = pl.missoes(S, d);
  const passos = primeirosPassos(); const faltam = passos.filter((x) => !x.ok).length;
  const prova = S.perfil.dataProva && S.perfil.dataProva >= d ? diffDays(d, S.perfil.dataProva) : null;
  const inicioEstudo = [S.tentativas[0]?.data, S.sessoes[0]?.data, S.onboarding?.concluidoEm?.slice(0, 10)].filter(Boolean).sort()[0] || null;
  const cont = pl.contagemProva(S.perfil.dataProva, d, inicioEstudo);
  ctl.dataProvaHoje = (el) => { if (!el.value) return; S.perfil.dataProva = el.value; salvar('Data da prova salva. A contagem regressiva começou.'); render(); };
  const novas = S.tentativas.filter((t) => t.nova);
  const pctNovas = novas.length ? Math.round((novas.filter((t) => t.correta).length / novas.length) * 100) : null;

  ctl.dispensarDiag = () => { S.ajustes.diagnosticoDispensado = true; salvar('Tudo bem. O diagnóstico fica em Ajustes, quando quiser.'); render(); };
  ctl.trocar = (el) => { const box = document.getElementById('alternativas'); box.hidden = !box.hidden; el.setAttribute('aria-expanded', String(!box.hidden)); };
  const p = rec.principal;
  const verbo = p ? ({ licao: p.titulo.startsWith('Continuar') ? '' : 'Começar: ', revisao: 'Fazer ', discursiva: 'Treinar: ', mini: 'Fazer: ' }[p.tipo] ?? '') : '';
  const prox = ciclo.proxima; const dProx = disciplinaAtiva(prox.id);
  const nProx = questoesDaDiscAtiva(dProx).length;

  const ponto = ap.pontoParaContinuar(S, d, pontoConcluido);
  const voltar = ap.precisaRetorno(ultimaAtividade, d);
  const semana = ap.resumoSemana(S.tentativas, S.sessoes, d);
  const discVistas = new Set(S.tentativas.map((t) => t.disciplina)).size;
  return `<p class="estado-salvo"><i aria-hidden="true"></i>Progresso salvo neste aparelho</p>
  ${ponto ? `<a class="card continuar" href="${ponto.href}"><span class="kicker">Continuar de onde parei</span><span class="cont-t">${esc(ponto.titulo)}</span><span class="small muted">${ponto.data === d ? 'Hoje' : ponto.data === addDays(d, -1) ? 'Ontem' : `Em ${fmtDate(ponto.data).slice(0, 5)}`} · toque para voltar ao mesmo ponto</span><span class="seta" aria-hidden="true">→</span></a>` : ''}
  ${voltar ? `<section class="card destaque retorno" aria-labelledby="ret-t"><div class="kicker" id="ret-t">Plano de volta · ${ausencia} dias sem estudar</div>
    <p style="margin:.3rem 0 .6rem">Que bom ver você de novo! Nada do que você aprendeu foi perdido. Recomece leve: 5 questões fáceis (≈5 min), de assuntos que você já acertou. Depois, se quiser, as revisões.</p>
    <div class="row" style="gap:.5rem;flex-wrap:wrap"><a class="btn primary" href="#/questoes/praticar?d=volta">Começar 5 minutos</a>${due.length || cardsHoje ? '<a class="btn ghost small" href="#/revisoes">Ver revisões</a>' : ''}</div></section>` : ''}

  <section class="card missao" aria-labelledby="missao-t">
    <div class="kicker">Missão de hoje</div>
    <span class="hoje-turma" aria-hidden="true">${personagemSVG(personagemDaPosicao(Number(d.slice(8, 10))), { tamanho: 64, rotulo: false })}</span>
    <h1 id="missao-t">${saudacao()}${nome ? `, <span class="destaque-nome">${esc(nome)}</span>` : ''}!</h1>
    ${contagemHTML(cont)}
    <div class="stats">
      <a class="stat chama ${of.estudouHoje ? 'on' : ''}" href="#/perfil"><b class="num">${ICO.chama}${of.dias}</b><span>${of.dias === 1 ? 'dia de ofensiva' : 'dias de ofensiva'}${of.dias && !of.estudouHoje ? ' · estude hoje para manter' : ''}</span></a>
      <a class="stat xp" href="#/perfil"><b class="num">${ICO.raio}${xp}</b><span>XP de prática${pctNovas !== null ? ` · ${pctNovas}% de acerto em questões novas` : ''}</span></a>
      <a class="stat" href="#/revisoes"><b class="num">${due.length}</b><span>${due.length === 1 ? 'revisão para hoje' : 'revisões para hoje'}</span></a>
      <a class="stat" href="#/flashcards"><b class="num">${cardsHoje}</b><span>${cardsHoje === 1 ? 'flashcard para hoje' : 'flashcards para hoje'}</span></a>
    </div>
    <div class="meta-dia">
      <div class="split small"><b>Meta do dia</b><span class="num">${meta.feitas}/${meta.meta} questões${meta.ok ? ' · batida!' : ''}</span></div>
      <span class="bar grossa" role="img" aria-label="Meta do dia: ${meta.feitas} de ${meta.meta} questões"><i style="width:${meta.pct}%"></i></span>
    </div>
    <div class="kicker tarefa-principal">Tarefa principal de hoje</div>
    ${p ? `<a class="btn primary block grande" href="${p.href}"><span>${esc(verbo + p.titulo)}</span><span aria-hidden="true">→</span></a>
      <p class="motivo">${esc(p.motivo)} <span class="num">≈${p.minutos} min.</span></p>
      <div class="hero-alt">
        ${rec.alternativas.length ? '<button class="btn ghost small" data-act="trocar" aria-expanded="false" aria-controls="alternativas">Trocar atividade</button>' : ''}
        ${rec.metaReduzida ? `<a class="btn ghost small" href="${rec.metaReduzida.href}">Só ${rec.metaReduzida.minutos} min hoje</a>` : ''}
      </div>
      <ul id="alternativas" class="clean list alternativas" hidden>${rec.alternativas.map((a) => `<li><a href="${a.href}">${esc(a.titulo)}</a> <span class="muted small">≈${a.minutos} min</span><br><span class="small muted">${esc(a.motivo)}</span></li>`).join('')}</ul>`
    : `<a class="btn primary block grande" href="#/questoes/praticar?d=${prox.id}"><span>Praticar ${esc(dProx.nome)}</span><span aria-hidden="true">→</span></a><p class="motivo">Você concluiu as lições disponíveis. Siga o ciclo de matérias abaixo.</p>`}
  </section>

  ${recompensasHTML()}

  ${semanaHTML(semana)}

  ${S.tentativas.length >= 10 && discVistas >= 2 ? `<section class="card mistura" aria-labelledby="mix-t"><div class="kicker" id="mix-t">Revisão misturada</div>
    <p style="margin:.3rem 0 .6rem">10 questões de matérias diferentes, uma depois da outra. Misturar dá mais trabalho, mas faz o conteúdo durar mais e treina reconhecer o assunto, como na prova.</p>
    <div class="row" style="gap:.5rem;flex-wrap:wrap"><a class="btn primary" href="#/questoes/praticar?d=mistura">Fazer 10 misturadas</a><a class="btn ghost small" href="#/dominio">Ver meu mapa de domínio</a></div></section>` : ''}

  ${!S.diagnostico && !S.ajustes.diagnosticoDispensado ? `<section class="card destaque diag-convite" aria-labelledby="dg-t">
    <div class="kicker" id="dg-t">Diagnóstico de entrada · opcional</div>
    <p style="margin:.3rem 0 .7rem">Responda 4 perguntas e 10 questões (≈10 min) e a Central monta sua grade: a ordem e o peso de cada matéria no seu ciclo.</p>
    <div class="row" style="gap:.5rem;flex-wrap:wrap"><a class="btn primary" href="#/diagnostico">Fazer o diagnóstico</a><button class="btn ghost small" data-act="dispensarDiag">Agora não</button></div></section>` : ''}

  ${faltam ? `<section class="card primeiros" aria-labelledby="pp-t">
    <div class="split"><h2 id="pp-t" style="margin:0;font-size:1.3rem">Primeiros passos</h2><span class="tag info">${passos.length - faltam} de ${passos.length}</span></div>
    <p class="small muted" style="margin:.3rem 0 .7rem">Um roteiro curto para conhecer tudo o que a Central oferece.</p>
    <ol class="clean passos-check">${passos.map((x) => `<li class="${x.ok ? 'ok' : ''}"><a href="${x.href}"><span class="bolinha" aria-hidden="true">${x.ok ? ICO.check : ''}</span><span><b>${esc(x.titulo)}</b><span class="small muted">${esc(x.detalhe)}</span></span><span class="sr-only">${x.ok ? ' (feito)' : ' (a fazer)'}</span></a></li>`).join('')}</ol>
  </section>` : ''}

  ${due.length && p?.tipo !== 'revisao' ? `<section class="card destaque revisao-hoje" aria-labelledby="rev-t">
    <div class="kicker" id="rev-t">Revisão de hoje</div>
    <div class="big num">${due.length}<small>${due.length === 1 ? 'conceito' : 'conceitos'}</small></div>
    <p class="small muted" style="margin:.4rem 0 .8rem">Recuperar da memória no dia certo é o que fixa o conteúdo. Leva poucos minutos.</p>
    <a class="btn primary" href="#/revisao">Começar revisão</a></section>` : ''}

  ${cardsHoje ? `<section class="card destaque revisao-hoje" aria-labelledby="fc-t">
    <div class="kicker" id="fc-t">Flashcards dos seus erros</div>
    <div class="big num">${cardsHoje}<small>${cardsHoje === 1 ? 'card' : 'cards'}</small></div>
    <p class="small muted" style="margin:.4rem 0 .8rem">Cada questão que você errou volta como flashcard no dia certo, até ficar fácil.</p>
    <a class="btn primary" href="#/flashcards">Revisar flashcards</a></section>` : ''}

  <div class="section-t"><h2>Missões do dia</h2><span>${miss.filter((m) => m.feito >= m.total).length} de ${miss.length}</span></div>
  <ul class="clean card missoes">${miss.map((m) => `<li class="${m.feito >= m.total ? 'ok' : ''}"><span class="ic" aria-hidden="true">${m.feito >= m.total ? ICO.check : ICO.alvo}</span>
    <div><div class="split small"><b>${esc(m.titulo)}</b><span class="num">${m.feito}/${m.total}</span></div><span class="bar grossa" aria-hidden="true"><i style="width:${Math.round((m.feito / m.total) * 100)}%"></i></span></div></li>`).join('')}</ul>

  <section class="card" aria-labelledby="of-hoje-t">
    <div class="split"><h2 id="of-hoje-t" style="margin:0;font-size:1.15rem">Trilhas de Oficial</h2><span class="tag info">${tr ? esc(tr.nome) : 'Soldado (base)'}</span></div>
    <p class="small muted" style="margin:.35rem 0 .6rem">${desOf.jaConquistou
      ? 'Você conquistou o bônus de Oficial. Ele vale quando os planos pagos começarem.'
      : desOf.liberado
        ? 'Você já concluiu 50% ou mais de Soldado: o Desafio Oficial (20 questões) está liberado!'
        : `Base de Soldado: ${desOf.concluidas} de ${desOf.total} aulas concluídas (${desOf.pct}%). Ao chegar a ${MIN_PCT_SOLDADO}%, abre o Desafio Oficial.`}</p>
    <div class="row" style="gap:.5rem">
      <a class="btn small" href="#/oficial">Abrir Trilhas de Oficial</a>
      ${desOf.podeFazer ? '<a class="btn primary small" href="#/simulados/desafio-oficial">Fazer Desafio Oficial</a>' : ''}
    </div>
  </section>

  <div class="row" style="justify-content:flex-end;gap:.4rem"><a class="tag" href="#/opiniao">Dar opinião</a><a class="tag" href="#/capa">Capa e guia</a></div>

  <div class="section-t"><h2>Seu ciclo</h2><a href="#/ajustes">Ajustar meta</a></div>
  <section class="card" aria-label="Ciclo semanal de estudos">
    <div class="ring-row">${anel(sem.feitas, sem.metaSemana, `${sem.feitas} de ${sem.metaSemana} questões na semana`)}
      <div><div class="display" style="font-size:1.35rem;margin:0">${sem.feitas} de ${sem.metaSemana} questões</div>
      <div class="muted small">Semana de ${fmtDate(sem.inicio).slice(0, 5)} a ${fmtDate(sem.fim).slice(0, 5)} · ${sem.minutos} min em lições, revisões e simulados. Meta: ${S.plano.questoesDia} por dia, ${S.plano.dias.length} ${S.plano.dias.length === 1 ? 'dia' : 'dias'} na semana.</div></div></div>
    <ol class="clean dias sete" aria-label="Dias desta semana">${sem.dias.map((x) => `<li class="${x.hoje ? 'hoje' : ''} ${x.estudou ? 'feito' : ''} ${x.planejado ? 'plan' : ''}"><b>${x.rotulo}</b><span class="dot" aria-hidden="true">${x.estudou ? ICO.check : ''}</span><span class="sr-only">${x.planejado ? 'dia planejado' : 'dia livre'}${x.estudou ? ', com estudo' : ''}: </span><span class="num">${x.questoes ? `${x.questoes} q` : x.futuro ? '·' : '—'}</span></li>`).join('')}</ol>
    <p class="small muted" style="margin:.5rem 0 0">Dias com contorno azul são os que você planejou estudar. O ✓ aparece quando há estudo registrado.</p>
    <div class="ciclo-prox">
      <div class="row" style="gap:.8rem;flex-wrap:nowrap">${dicon(dProx)}<div style="min-width:0"><div class="kicker">Próxima matéria do ciclo</div><div style="font-weight:700">${esc(prox.nome)}</div>
      <div class="small muted">${ciclo.grade ? `Tem ${Math.round(prox.alvo * 100)}% da sua grade (diagnóstico) e recebeu ${Math.round(prox.real * 100)}% das suas questões nas últimas 4 semanas.` : ciclo.amostra ? `Vale ${Math.round(prox.alvo * 100)}% da prova e recebeu ${Math.round(prox.real * 100)}% das suas questões nas últimas 4 semanas.` : `É a matéria que mais vale na prova (${Math.round(prox.alvo * 100)}% dos pontos). O ciclo começa por ela.`}</div></div></div>
      <a class="btn primary block" style="margin-top:.7rem" href="#/questoes/praticar?d=${prox.id}">Praticar ${nProx} questões de ${esc(dProx.nome)}</a>
      ${cicloCardHTML()}
      <details style="margin-top:.6rem"><summary class="small">Como o ciclo divide as matérias</summary>
        <p class="small muted">${ciclo.grade ? 'As fatias vêm da sua grade do diagnóstico: valor na prova, o que você já estudou e o que acertou. <a href="#/diagnostico">Ver a grade</a>.' : 'Cada matéria ganha uma fatia proporcional ao que vale na prova (questões × peso).'} A próxima do ciclo é a que está mais abaixo da sua fatia.</p>
        <ul class="clean ciclo-lista">${[...ciclo.linhas].sort((a, b) => b.alvo - a.alvo).map((l) => `<li><span class="small">${esc(l.nome)}</span><span class="bar fina dupla" role="img" aria-label="Fatia ideal ${Math.round(l.alvo * 100)}%, feito ${Math.round(l.real * 100)}%"><i class="alvo" style="width:${Math.round(l.alvo * 100)}%"></i><i class="real" style="width:${Math.round(l.real * 100)}%"></i></span><span class="small num muted">${Math.round(l.real * 100)}/${Math.round(l.alvo * 100)}%</span></li>`).join('')}</ul>
        <p class="small muted" style="margin:0">Barra clara: fatia ideal. Barra escura: o que você fez.</p></details>
    </div>
  </section>

  <details class="card dobra"><summary><span>Progresso por disciplina</span></summary>${progressoDiscHTML()}</details>
  <details class="card dobra" open><summary><span>Conquistas: ${conq.filter((c) => c.ok).length} de ${conq.length}</span></summary>${conquistasHTML()}</details>
  <p class="nota-rodape">${ICO.info}<span>${esc(CURSO.edital)} · conteúdo autoral em validação · <a href="#/sobre">sobre</a> · <a href="#/cobertura">mapa de cobertura</a></span></p>`;
}

// ---------- TRILHA ----------
const CORES_DISC = {
  PORT: ['#fff1e6', '#9a3412'], HIST: ['#fef3c7', '#854d0e'], GEOG: ['#ecfdf5', '#065f46'], MAT: ['#e6f7f3', '#0f766e'],
  ATUA: ['#eff6ff', '#1d4ed8'], INFO: ['#e8efff', '#1e3a8a'], DCON: ['#fdeef3', '#9d174d'], DHUM: ['#fdf2f8', '#86198f'],
  DADM: ['#eef2f7', '#334155'], DPEN: ['#fee2e2', '#991b1b'], IGUA: ['#f5f3ff', '#6d28d9'], DPM: ['#f1ecff', '#5b21b6'],
  ING: ['#e0f2fe', '#075985'], CNAT: ['#dcfce7', '#166534'], CHUM: ['#fef3c7', '#854d0e'], CHN: ['#dcfce7', '#166534'],
  DIR: ['#fdeef3', '#9d174d'], LSAU: ['#eef2f7', '#334155'], CGMED: ['#fee2e2', '#991b1b'], ODG: ['#e0f2fe', '#075985'],
  CLIN: ['#e6f7f3', '#0f766e'], UROL: ['#fef3c7', '#854d0e'], GINE: ['#fdf2f8', '#86198f'], GAST: ['#fff1e6', '#9a3412'], DERM: ['#fdeef3', '#9d174d'], PSIQ: ['#f5f3ff', '#6d28d9'],
  ENDC: ['#ecfdf5', '#065f46'], OFTA: ['#eff6ff', '#1d4ed8'], CDEN: ['#e0f2fe', '#075985'], EMER: ['#fee2e2', '#991b1b'], ODPE: ['#dcfce7', '#166534'], ENDT: ['#f1ecff', '#5b21b6'],
};
const corDisc = (id) => CORES_DISC[id] || ['#eef2f7', '#334155'];
let filtroTrilha = 'todas';
let confirmarCfoa = false;
function licoesDoTopico(tid) { return LICOES.filter((l) => l.topico === tid); }
function itensDoTopico(tid) { return [...aulasDoTopico(tid), ...licoesDoTopico(tid)]; }
function progressoDisc(d) {
  const n = Math.max(1, d.topicos.length);
  const praticados = d.topicos.filter((t) => itensDoTopico(t.id).some((l) => S.licoes[l.id]?.concluidaEm)).length;
  const retidos = d.topicos.filter((t) => itensDoTopico(t.id).some((l) => S.revisoes[l.skill]?.retencaoDemonstrada)).length;
  return { praticado: (praticados - retidos) / n * 100, retido: retidos / n * 100 };
}
// Contagem regressiva da prova (item 15). Sem data, convida a informar ali mesmo.
function contagemHTML(c) {
  if (!c) return `<div class="contagem vazia"><label class="small" for="hoje-prova"><b>Quando é a sua prova?</b> Com a data, a Central mostra a contagem regressiva e o que priorizar em cada fase.</label>
    <input id="hoje-prova" type="date" min="${hoje()}" data-change="dataProvaHoje"></div>`;
  if (c.fase === 'passou') return `<div class="contagem"><p class="small" style="margin:0"><b>${esc(c.titulo)}.</b> ${esc(c.dica)} <a href="#/perfil">Mudar a data</a></p></div>`;
  const vesp = ['semana', 'amanha', 'hoje'].includes(c.fase);
  return `<div class="contagem fase-${c.fase}" role="group" aria-label="Contagem regressiva da prova">
    <div class="contagem-num"><b class="num">${c.dias === 0 ? 'Hoje' : c.dias}</b><span>${c.dias === 0 ? 'é o dia da prova' : c.dias === 1 ? 'dia para a prova' : `dias para a prova${c.semanas >= 2 ? ` · ${c.semanas} semanas` : ''}`}</span></div>
    ${c.pctTempo !== null ? `<span class="bar fina" role="img" aria-label="${c.pctTempo}% do tempo de preparação já passou"><i style="width:${c.pctTempo}%"></i></span>` : ''}
    <p class="small" style="margin:.45rem 0 0">${esc(c.dica)}${vesp ? ' <a href="#/vespera">Abrir os resumos de véspera</a>.' : c.fase === 'mes' ? ' <a href="#/simulados/completo">Fazer um simulado completo</a>.' : ''}</p>
    <p class="small muted" style="margin:.2rem 0 0">Prova em ${fmtDate(S.perfil.dataProva)} · <a href="#/perfil">mudar a data</a></p></div>`;
}
function cicloCardHTML() {
  const c = S.cicloEstudo; const s = cc.sessaoAtual(c);
  if (!s) return `<div class="info-box small" style="margin-top:.7rem"><b>Novo: ciclo de estudos.</b> Uma fila de sessões com o tempo de cada matéria, inspirada no método de Alexandre Meirelles. <a href="#/ciclo">Montar meu ciclo</a></div>`;
  const ds = disciplinaAtiva(s.disciplina);
  return `<a class="btn block" style="margin-top:.5rem" href="#/ciclo">Ciclo de estudos: sessão ${c.pos + 1} de ${c.fila.length} · ${esc(ds.nome)} (${s.minutos} min)</a>`;
}
function dicon(d) { const [bg, fg] = corDisc(d.id); const sg = d.sigla || d.id.slice(0, 2); return `<span class="dicon" style="background:${bg};color:${fg}" aria-hidden="true">${esc(sg)}</span>`; }

function viewTrilha() {
  ctl.cargoSaude = trocarCargo;
  ctl.filtro = (el) => { filtroTrilha = el.dataset.f; render(); };
  const tr = trilhaAtual();
  const discs = disciplinasAtivas();
  const lista = discs.filter((d) => filtroTrilha === 'todas' || (filtroTrilha === 'esp' ? d.grupo === 'Específicos' : d.grupo === 'Gerais'));
  return `<div class="section-t" style="margin-top:.4rem"><h1 style="margin:0">Matérias${tr ? ` · ${esc(tr.nome)}` : ''}</h1><span>${discs.length} disciplinas · ${maxObjetiva(discs)} pontos</span></div>
  <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:.6rem;gap:.5rem">
    <span class="small muted">Trilha atual: <strong>${tr ? esc(`${tr.nome} (${tr.cargo})`) : 'Soldado PMBA (base)'}</strong></span>
    <a class="btn small" href="#/oficial">Trilhas de Oficial</a>
  </div>
  ${tr?.id === 'cfo-saude' ? seletorCargoHTML() : ''}
  ${tr?.avisoCobertura ? `<p class="info-box">${esc(tr.avisoCobertura)}</p>` : ''}
  <div class="seg" role="group" aria-label="Filtrar disciplinas">
    ${[['todas', 'Todas'], ['esp', 'Específicas'], ['ger', 'Gerais']].map(([f, t]) => `<button data-act="filtro" data-f="${f}" aria-pressed="${filtroTrilha === f}">${t}</button>`).join('')}
  </div>
  <div class="legend" aria-hidden="true"><span><i style="background:var(--ok)"></i>Retido</span><span><i style="background:var(--brand)"></i>Praticado</span><span><i style="background:var(--surface-2);border:1px solid var(--line)"></i>A estudar</span></div>
  ${lista.map((d) => {
    const nLic = d.topicos.reduce((s, t) => s + itensDoTopico(t.id).length, 0);
    const pr = progressoDisc(d);
    const due = Object.values(S.revisoes).filter((r) => r.vence <= hoje() && d.topicos.some((t) => itensDoTopico(t.id).some((l) => l.skill === r.skill))).length;
    const nBanco = questoesDaDiscAtiva(d).length;
    return `<a class="card materia ${nLic ? 'destaque' : ''}" href="#/trilha/${d.id}">
      <span class="topo"><span class="kicker">Disciplina · ${d.complementar ? 'complementar · fora da matriz de TI' : `${d.grupo === 'Específicos' ? 'específica' : 'geral'} · peso ${d.peso}`}</span><span class="pct num">${Math.round(pr.retido)}% retido</span></span>
      <span class="nome">${esc(d.nome)}</span>
      <span class="bar" role="img" aria-label="Retido ${Math.round(pr.retido)}%, praticado ${Math.round(pr.praticado)}% dos tópicos"><i style="width:${pr.retido}%;background:var(--ok)"></i><i style="width:${pr.praticado}%;background:var(--brand)"></i></span>
      <span class="chips-row">
        <span class="chip">${due} para revisar</span><span class="chip">${d.questoes} questões · ${d.questoes * d.peso} pts</span><span class="chip">${d.topicos.length} tópicos</span>
        <span class="chip">${nLic ? `${nLic} ${nLic === 1 ? 'aula' : 'aulas'}` : 'Aulas em produção'}</span>
        <span class="chip">${nBanco} no banco</span>
      </span></a>`;
  }).join('')}
  <p class="nota-rodape">${ICO.info}<span>Conteúdo autoral em validação · <a href="#/sobre">o que isso significa</a></span></p>`;
}

function viewOficial() {
  ctl.cargoSaude = trocarCargo;
  const d = hoje();
  const des = statusDesafioOficial(S, AULAS_SOLDADO, d);
  const ativa = S.trilhaAtiva || 'soldado';
  ctl.escolherTrilha = (el) => {
    const id = el.dataset.id;
    if (id === 'cfoa' && !confirmarCfoa) { confirmarCfoa = true; render(); return; }
    confirmarCfoa = false;
    S.trilhaAtiva = id;
    const tr = trilhaPorId(id);
    salvar(`Trilha ativa: ${tr ? `${tr.nome} (${tr.cargo})` : 'Soldado PMBA'}.`);
    location.hash = '#/trilha';
  };
  ctl.cancelarCfoa = () => { confirmarCfoa = false; render(); };

  const blocoDesafio = des.jaConquistou
    ? `<div class="info-box"><strong>Você conquistou o bônus de Oficial.</strong> Ele vale quando os planos pagos começarem.<br><span class="small muted">Registro local neste aparelho: ${des.bonus.nota}% de acertos em ${fmtDate(des.bonus.data)} (lembrança local, não é um cupom válido de servidor).</span></div>`
    : des.podeFazer
      ? `<p>Você concluiu <strong>${des.concluidas} de ${des.total} aulas de Soldado (${des.pct}%)</strong>. O Desafio Oficial está liberado: ${QUESTOES_DESAFIO} questões das disciplinas em comum. Acertando ${MIN_PCT_DESAFIO}% ou mais, você conquista o bônus de Oficial.</p>
         <a class="btn primary" href="#/simulados/desafio-oficial">Iniciar Desafio Oficial (${QUESTOES_DESAFIO} questões)</a>`
      : des.liberado && des.esperaDias > 0
        ? `<p>Na última tentativa do Desafio Oficial você fez <strong>${S.ultimoDesafioOficial?.nota || 0}%</strong> (mínimo ${MIN_PCT_DESAFIO}%). Você poderá refazer o desafio em <strong>${fmtDate(des.proximaData)}</strong> (${des.esperaDias} ${des.esperaDias === 1 ? 'dia' : 'dias'}).</p>`
        : `<p>Conclua <strong>${MIN_PCT_SOLDADO}% das aulas de Soldado</strong> (etapas concluídas de verdade, sem contar visualização) para liberar o Desafio Oficial de ${QUESTOES_DESAFIO} questões.</p>
           <div class="split small"><span>Progresso na base de Soldado</span><b class="num">${des.concluidas}/${des.total} (${des.pct}%)</b></div>
           <span class="bar grossa" role="img" aria-label="${des.pct}% concluído"><i style="width:${des.pct}%"></i></span>`;

  return `<p><a href="#/trilha">← Voltar para Matérias</a></p>
  <h1>Trilhas de Oficial</h1>
  <p class="muted">As quatro trilhas de Oficial funcionam dentro da mesma Central PMBA, reaproveitando tudo que você já estudou na base de Soldado e somando as aulas específicas de cada edital. Sem cobrança e sem bloqueio.</p>

  <section class="card destaque" aria-labelledby="des-of-t">
    <div class="kicker">Caminho do Soldado (com bônus)</div>
    <h2 id="des-of-t" style="margin:.2rem 0 .5rem">Desafio Oficial</h2>
    ${blocoDesafio}
  </section>

  ${confirmarCfoa ? `<section class="card destaque" role="alertdialog" aria-labelledby="cfoa-av-t">
    <h2 id="cfoa-av-t" style="margin-top:0">Atenção antes de entrar no CFOA</h2>
    <p><strong>Este processo é só para quem já é praça da PMBA.</strong></p>
    <p class="small muted">O Curso de Formação de Oficiais Auxiliares é um processo seletivo interno da PMBA. Deseja ativar a trilha CFOA mesmo assim?</p>
    <div class="row" style="gap:.5rem"><button class="btn primary" data-act="escolherTrilha" data-id="cfoa">Sim, entrar na trilha CFOA</button><button class="btn" data-act="cancelarCfoa">Cancelar</button></div>
  </section>` : ''}

  <div class="section-t"><h2>Escolher trilha diretamente</h2><span>sem bloqueio</span></div>
  <section class="card ${ativa === 'soldado' ? 'destaque' : ''}">
    <div class="split"><strong>Soldado PMBA (curso base)</strong>${ativa === 'soldado' ? '<span class="tag ok">Ativa</span>' : ''}</div>
    <p class="small muted" style="margin:.3rem 0 .6rem">Ensino médio · 12 disciplinas · 80 questões objetivas + Redação.</p>
    ${ativa === 'soldado' ? '' : '<button class="btn small" data-act="escolherTrilha" data-id="soldado">Voltar para Soldado</button>'}
  </section>

  ${TRILHAS.map((t) => `<section class="card ${ativa === t.id ? 'destaque' : ''}">
    <div class="split"><strong>${esc(t.nome)} — ${esc(t.cargo)}</strong>${ativa === t.id ? '<span class="tag ok">Ativa</span>' : ''}</div>
    <p class="small" style="margin:.25rem 0">${esc(t.subtitulo)} · <span class="muted">${esc(t.publico)}</span></p>
    <p class="small muted" style="margin:.2rem 0 .5rem">${esc(t.edital.resumoProva)}</p>
    ${t.avisoEntrada ? `<p class="small"><strong>Aviso:</strong> ${esc(t.avisoEntrada)}</p>` : ''}
    ${t.avisoCobertura ? `<p class="small muted">${esc(t.avisoCobertura)}</p>` : ''}
    ${t.id === 'cfo-saude' ? seletorCargoHTML() : ''}
    <div class="chips-row" style="margin-bottom:.6rem">${disciplinasDaTrilha(t.id, S.cargoSaude).map((dd) => `<span class="chip">${esc(dd.nome)} (${dd.questoes}q)</span>`).join('')}</div>
    ${ativa === t.id ? '<a class="btn small primary" href="#/trilha">Estudar esta trilha</a>' : `<button class="btn small" data-act="escolherTrilha" data-id="${t.id}">Entrar direto em ${esc(t.nome)} (sem bônus)</button>`}
  </section>`).join('')}
  <p class="nota-rodape">${ICO.info}<span>Os títulos oficiais e detalhes dos editais ficam em <a href="#/sobre">Sobre e fontes</a>.</span></p>`;
}

function estadoTopico(t) {
  const aulas = aulasDoTopico(t.id); const ls = licoesDoTopico(t.id);
  const nQ = todasQuestoes().filter((q) => q.topico === t.id).length;
  const itens = [...aulas.map((a) => ({ id: a.id, href: `#/aula/${a.id}` })), ...ls.map((l) => ({ id: l.id, href: `#/licao/${l.id}` }))];
  const pend = itens.find((x) => !S.licoes[x.id]?.concluidaEm);
  if (itens.length && !pend) return { cls: 'feito', href: itens[0].href, rot: 'Concluído', nQ };
  if (itens.length) return { cls: 'aula', href: pend.href, rot: aulas.length ? (aulas.some((x) => x.visual) ? 'Aula interativa' : 'Aula (exercício interativo em produção)') : 'Microlição', nQ };
  if (nQ) return { cls: 'questoes', href: `#/questoes/praticar?t=${t.id}`, rot: `${nQ} ${nQ === 1 ? 'questão' : 'questões'}`, nQ };
  return { cls: 'vazio', href: null, rot: 'Aula em produção', nQ };
}

// Ícones dos botões da trilha, com volume (degradê, brilho e contorno).
const ESTRELA_NO = '<svg viewBox="0 0 48 48" class="ico-3d" aria-hidden="true"><defs><linearGradient id="g-est" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#f3f7fb"/><stop offset="1" stop-color="#cfdbe6"/></linearGradient></defs><path d="M24 4.5l5.9 12 13.2 1.9-9.6 9.3 2.3 13.2L24 34.7l-11.8 6.2 2.3-13.2-9.6-9.3 13.2-1.9z" fill="rgba(0,0,0,.22)" transform="translate(0 2.2)"/><path d="M24 4.5l5.9 12 13.2 1.9-9.6 9.3 2.3 13.2L24 34.7l-11.8 6.2 2.3-13.2-9.6-9.3 13.2-1.9z" fill="url(#g-est)" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/><path d="M24 9.5l4.3 8.8 7.2 1.1" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".9"/></svg>';
const CHECK_NO = '<svg viewBox="0 0 48 48" class="ico-3d" aria-hidden="true"><path d="M11 25l9 9 17-19" fill="none" stroke="rgba(120,80,0,.45)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 2.5)"/><path d="M11 25l9 9 17-19" fill="none" stroke="#fff" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ESTRELA_MINI = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="g-mini" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3a6"/><stop offset=".45" stop-color="#ffd02a"/><stop offset="1" stop-color="#f29d00"/></linearGradient></defs><path class="m-base" d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"/><path class="m-luz" d="M12 5.2l1.9 4.2" /></svg>';

function viewDisciplina(id) {
  const d = disciplinaAtiva(id);
  if (!d) return '<h1>Disciplina não encontrada</h1><a class="btn" href="#/trilha">Voltar à trilha</a>';
  const ZIG = [0, 1, 2, 1, 0, -1, -2, -1];
  const [bg, fg] = corDisc(d.id);
  const estados = d.topicos.map((t) => estadoTopico(t));
  const aulasDisc = d.topicos.flatMap((t) => aulasDoTopico(t.id));
  ctl.abrirNo = (el) => { noAberto = noAberto === Number(el.dataset.i) ? null : Number(el.dataset.i); som('clique'); render(); };
  ctl.tocarPersonagem = (el) => tocarPersonagem(el, d, Number(el.dataset.pos), aulasDisc);
  ctl.abrirBau = (el) => abrirBau(el, el.dataset.id, el.dataset.livre === '1');
  const linhas = [];
  let k = 0;
  d.topicos.forEach((t, i) => {
    const e = estados[i]; const x = ZIG[k % ZIG.length]; k += 1;
    const aula = aulasDoTopico(t.id)[0];
    const est = aula ? jg.estrelasAula(S, aula.id) : (e.cls === 'feito' ? 1 : 0);
    const icone = e.cls === 'feito' ? CHECK_NO : e.cls === 'aula' ? ESTRELA_NO : e.cls === 'questoes' ? ICO.play : ICO.cadeado;
    const estrelas = `<span class="estrelas-no" aria-label="${est} de 3 estrelas">${[0, 1, 2].map((n) => `<i class="${n < est ? 'on' : ''}">${ESTRELA_MINI}</i>`).join('')}</span>`;
    // Balões: “COMEÇAR AQUI” no primeiro botão da matéria; “PULAR PRA CÁ?” no primeiro botão depois de cada baú.
    const depoisDoBau = i > 0 && (i - 1) % 5 === 4;
    const balao = !e.href || e.cls === 'feito' ? '' : i === 0 ? 'COMEÇAR AQUI' : depoisDoBau && estados.slice(0, i).some((x2) => x2.cls !== 'feito') ? 'PULAR PRA CÁ?' : '';
    const atual = i === estados.findIndex((x2) => x2.href && x2.cls !== 'feito');
    const no = `${balao ? `<span class="balao-no ${i === 0 ? 'comecar' : 'pular'}">${balao}</span>` : ''}<span class="no ${e.cls}${atual ? ' atual' : ''}" style="--bg:${bg};--fg:${fg}" aria-hidden="true">${icone}</span>${estrelas}<span class="rot"><b>${esc(t.titulo)}</b><span>${esc(e.rot)}</span></span>`;
    const aberto = noAberto === i;
    const recem = aula && (() => { try { return sessionStorage.getItem('cde:explodir') === aula.id; } catch { return false; } })();
    linhas.push(`<li style="--x:${x}" class="${aberto ? 'aberto' : ''}${recem ? ' recem' : ''}${balao ? ' com-balao' : ''}">${e.href ? `<button class="no-btn" data-act="abrirNo" data-i="${i}" aria-expanded="${aberto}">${no}</button>` : `<span class="sem-link">${no}</span>`}
      ${aberto ? popoverNo(t, e, aula, est, fg) : ''}</li>`);
    if (i % 3 === 1) { // um personagem da turma ao lado da trilha
      const pid = personagemDaPosicao(Math.floor(i / 3) + d.id.length); const ganhou = jg.jaGanhou(S, 'personagem', `${d.id}-${i}`, hoje());
      linhas.push(`<li class="turma-li" style="--x:${x > 0 ? -2 : x < 0 ? 2 : 2.7}"><button class="turma ${ganhou ? 'feito' : 'novo'}" data-act="tocarPersonagem" data-pos="${i}" aria-label="${TURMA[pid].nome}: pergunta relâmpago${ganhou ? ' (já respondida hoje)' : `, vale ${jg.XP_BONUS.personagem} XP`}">
        ${ganhou ? '' : `<span class="balao-mini">+${jg.XP_BONUS.personagem} XP</span>`}${personagemSVG(pid, { tamanho: 74, rotulo: false })}</button></li>`);
    }
    if (i % 5 === 4) { // baú: abre quando as aulas anteriores estão concluídas
      const bid = `${d.id}-bau-${i}`; const aberto2 = jg.jaGanhou(S, 'bau', bid); const livre = estados.slice(0, i + 1).every((x2) => x2.cls === 'feito');
      linhas.push(`<li class="bau-li" style="--x:${ZIG[k % ZIG.length]}"><button class="bau ${aberto2 ? 'aberto' : livre ? 'livre' : 'trancado'}" data-act="abrirBau" data-id="${bid}" data-livre="${livre ? 1 : 0}" aria-label="Baú ${aberto2 ? 'já aberto' : livre ? `pronto para abrir: ${jg.XP_BONUS.bau} XP` : 'trancado: conclua as aulas anteriores'}">${bauSVG(aberto2)}</button></li>`);
      k += 1;
    }
  });
  return `<p style="margin:0 0 .6rem"><a href="#/trilha" class="btn ghost small" style="padding-left:0">← Trilha</a></p>
  <section class="unidade" style="--u-bg:${fg}">
    <div><div class="kicker" style="color:#fff;opacity:.9">${d.complementar ? 'Complementar · fora da matriz de TI do edital' : `${d.grupo} · ${d.questoes} questões · peso ${d.peso}`}</div><h1 style="margin:.2rem 0 0;color:#fff">${esc(d.nome)}</h1></div>
    <a class="btn white-out" href="#/questoes/praticar?d=${d.id}">Praticar</a>
  </section>
  ${d.topicos.some((t) => vespera(t.id)) ? `<p style="margin:.6rem 0 0;text-align:center"><a class="btn ghost small" href="#/vespera?d=${d.id}">📄 Resumos de véspera (1 página por assunto)</a></p>` : ''}
  <div class="trilha-stats" aria-label="Seu progresso"><span>${ICO.chama}<b>${pl.ofensiva(S, hoje()).dias}</b></span><span>${ICO.raio}<b>${pl.xpTotal(S)}</b> XP</span><span>${ICO.estrela}<b>${aulasDisc.reduce((t, a) => t + jg.estrelasAula(S, a.id), 0)}</b>/${aulasDisc.length * 3}</span></div>
  <ol class="clean caminho" aria-label="Caminho de tópicos de ${esc(d.nome)}">${linhas.join('')}</ol>
  <p class="small muted" style="text-align:center">Toque nas bolinhas para começar · toque na turma para uma pergunta relâmpago · baús abrem quando você conclui as aulas antes deles</p>
  ${d.notas.length ? `<details class="card"><summary>Notas sobre o edital (${d.notas.length})</summary><ul class="small">${d.notas.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></details>` : ''}
  <details class="card"><summary>Detalhes dos tópicos</summary><ul class="clean">${d.topicos.map((t) => {
    const ls = licoesDoTopico(t.id); const as = aulasDoTopico(t.id);
    return `<li class="topico">
      <div class="split"><h2 style="margin:0;font-size:1rem">${esc(t.titulo)}</h2>${as.length ? '<span class="tag warn">Aula em revisão</span>' : ls.length ? '<span class="tag ok">Disponível</span>' : '<span class="tag">Planejado</span>'}</div>
      <p class="small muted" style="margin:.25rem 0 0">${esc(t.id)} · ${esc(t.escopo)}</p>
      ${t.alertaNormativo ? '<p class="small" style="margin:.4rem 0 0"><span class="tag warn">Norma: conferir antes do novo certame</span></p>' : ''}
      ${as.map((a) => `<p style="margin:.5rem 0 0"><a href="#/aula/${a.id}">Aula: ${esc(a.titulo)}</a></p>`).join('')}
      ${vespera(t.id) ? `<p style="margin:.3rem 0 0"><a href="#/vespera/${t.id}">Resumo de véspera</a></p>` : ''}
      ${ls.map((l) => licaoResumo(l)).join('')}
    </li>`;
  }).join('')}</ul></details>
  <p class="nota-rodape">${ICO.info}<span>“Disponível” = publicado, validação humana pendente. <a href="#/cobertura">Mapa de cobertura</a></span></p>`;
}

// ---------- RESUMO DE VÉSPERA (item 7): uma página por assunto, com impressão/PDF em uma folha ----------
const negrito = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
function viewVespera(id) {
  const r = vespera(id); const t = topico(id);
  if (!r || !t) return '<h1>Resumo não encontrado</h1><a class="btn" href="#/trilha">Voltar à trilha</a>';
  const d = t.disciplina;
  const irmaos = d.topicos.filter((x) => vespera(x.id)); const i = irmaos.findIndex((x) => x.id === id);
  ctl.imprimir = () => window.print();
  const aula = aulasDoTopico(id)[0];
  return `<div class="no-print vespera-nav"><a href="#/vespera?d=${d.id}" class="btn ghost small" style="padding-left:0">← Resumos de ${esc(d.nome)}</a>
    <button class="btn primary small" data-act="imprimir">Imprimir / salvar PDF</button></div>
  ${VOZ.semVoz.includes(d.id) ? '' : ouvirHTML(`v-${id}`, blocosVespera(t.titulo, r, SECOES_VESPERA), 'Ouvir o resumo')}
  <article class="vespera" aria-labelledby="vesp-h">
    <header class="vespera-cab"><div class="eyebrow">Resumo de véspera · ${esc(d.nome)} · ${esc(id)}</div>
      <h1 id="vesp-h">${esc(t.titulo)}</h1><p class="small muted" style="margin:.1rem 0 0">${esc(t.escopo)}</p></header>
    ${SECOES_VESPERA.filter(([k]) => r[k]?.length).map(([k, nome]) => `<section class="vesp-sec vesp-${k}"><h2>${nome}</h2><ul>${r[k].map((x) => `<li>${negrito(x)}</li>`).join('')}</ul></section>`).join('')}
    <p class="vespera-rodape">Em revisão: escrito a partir das aulas e do texto oficial vigente; revisão humana pendente. Confira a lei atualizada antes da prova. · Central de Estudos · Copyright © 2026. by Klogan Labs.</p>
  </article>
  <div class="no-print vespera-nav" style="margin-top:1rem">
    ${i > 0 ? `<a class="btn ghost small" href="#/vespera/${irmaos[i - 1].id}">← ${esc(irmaos[i - 1].titulo)}</a>` : '<span></span>'}
    ${aula ? `<a class="btn ghost small" href="#/aula/${aula.id}">Abrir a aula</a>` : ''}
    ${i < irmaos.length - 1 ? `<a class="btn ghost small" href="#/vespera/${irmaos[i + 1].id}">${esc(irmaos[i + 1].titulo)} →</a>` : '<span></span>'}
  </div>`;
}
// Modo foco nas aulas (item 17): leitura limpa, barra de progresso da leitura e ciclos de 25 min (técnica Pomodoro).
const FOCO_MIN = 25;
let focoInicio = null, focoTimer = null, focoAvisado = 0;
function aplicarModoFoco(ligado) {
  document.body.classList.toggle('modo-foco', Boolean(ligado));
  let barra = document.getElementById('foco-barra');
  if (!ligado) { clearInterval(focoTimer); focoTimer = null; focoInicio = null; focoAvisado = 0; barra?.remove(); return; }
  if (!barra) { barra = document.createElement('div'); barra.id = 'foco-barra'; barra.setAttribute('aria-hidden', 'true'); barra.innerHTML = '<i></i>'; document.body.prepend(barra); }
  if (!focoInicio) focoInicio = Date.now();
  const tique = () => {
    const min = Math.floor((Date.now() - focoInicio) / 60000);
    const el = document.getElementById('foco-relogio');
    if (el) el.textContent = `⏱ ${min} min${min >= FOCO_MIN ? ' · pausa?' : ''}`;
    const ciclos = Math.floor(min / FOCO_MIN);
    if (ciclos > focoAvisado) { focoAvisado = ciclos; toast(`${ciclos * FOCO_MIN} minutos de foco. Que tal 5 minutos de pausa? Levante, beba água e volte.`); }
  };
  clearInterval(focoTimer); tique(); focoTimer = setInterval(tique, 20000);
  progressoLeitura();
}
function progressoLeitura() {
  const i = document.querySelector('#foco-barra i'); if (!i) return;
  const max = document.documentElement.scrollHeight - innerHeight;
  i.style.width = `${max > 0 ? Math.min(100, Math.round((scrollY / max) * 100)) : 100}%`;
}
addEventListener('scroll', progressoLeitura, { passive: true });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('modo-foco') && S) { S.ajustes.modoFoco = false; salvar('Modo foco desligado.'); render(); } });

// Busca (item 16): assunto, lei/artigo ou palavra em assuntos, aulas, resumos de véspera e questões.
const EXEMPLOS_BUSCA = ['ICMS', 'Lei 7.014', 'art. 3º CTN', 'crase', 'SQL', 'licitação', 'princípio da legalidade', 'Scrum'];
function viewBusca(consulta) {
  ctl.buscar = (f) => { const v = new FormData(f).get('q')?.toString().trim() || ''; location.hash = v ? `#/busca?q=${encodeURIComponent(v)}` : '#/busca'; };
  const r = consulta ? bs.buscar(consulta, { disciplinas: disciplinasAtivas(), aulas: aulasAtivas(), vespera, questoes: questoesAtivas() }) : null;
  const nomeT = (id) => topico(id)?.titulo || id;
  const bloco = (titulo, itens, html) => itens.length ? `<section class="card busca-grupo"><h2>${titulo} <span class="chip">${itens.length}</span></h2><ul class="clean busca-lista">${itens.map(html).join('')}</ul></section>` : '';
  let res = '';
  if (r && !r.total) res = `<div class="card"><p style="margin:0"><b>Nada encontrado para “${esc(consulta)}”.</b></p><p class="small muted" style="margin:.3rem 0 0">Tente uma palavra só, sem abreviar, ou o número da lei sem o ano (ex.: 7.014).</p></div>`;
  else if (r) res = `<p class="small muted" role="status">${r.total} resultado${r.total === 1 ? '' : 's'} para “${esc(consulta)}”.</p>
    ${bloco('Assuntos do edital', r.assuntos, (x) => `<li><a href="#/trilha/${esc(x.disciplina)}"><b>${esc(x.titulo)}</b></a> <span class="small muted">${esc(x.nomeDisciplina)} · ${esc(x.id)}</span><br><span class="small">${esc(bs.trecho(x.texto, r.termos))}</span>
      <p class="fc-links" style="margin:.3rem 0 0">${aulasDoTopico(x.id)[0] ? `<a class="btn small" href="#/aula/${esc(aulasDoTopico(x.id)[0].id)}">Aula</a>` : ''}${vespera(x.id) ? `<a class="btn small" href="#/vespera/${esc(x.id)}">Resumo</a>` : ''}<a class="btn small" href="#/questoes/praticar?t=${esc(x.id)}">Questões</a></p></li>`)}
    ${bloco('Aulas', r.aulas, (x) => `<li><a href="#/aula/${esc(x.id)}"><b>${esc(x.titulo)}</b></a> <span class="small muted">${esc(nomeT(x.topico))}</span><br><span class="small">${esc(bs.trecho(x.texto, r.termos))}</span></li>`)}
    ${bloco('Resumos de véspera', r.resumos, (x) => `<li><a href="#/vespera/${esc(x.id)}"><b>${esc(x.titulo)}</b></a> <span class="small muted">${esc(x.nomeDisciplina)}</span><br><span class="small">${esc(bs.trecho(x.texto, r.termos))}</span></li>`)}
    ${r.totalQuestoes ? `<section class="card busca-grupo"><h2>Questões <span class="chip">${r.totalQuestoes}</span></h2>
      <p class="small muted" style="margin:0 0 .5rem">Praticar as questões dos assuntos onde a busca apareceu:</p>
      <p class="fc-links" style="margin:0 0 .6rem">${r.questoesPorTopico.slice(0, 6).map(([t, n]) => `<a class="btn small" href="#/questoes/praticar?t=${esc(t)}">${esc(nomeT(t))} (${n})</a>`).join('')}</p>
      <ul class="clean busca-lista">${r.questoes.map((x) => `<li><span class="small">${esc(bs.trecho(x.texto, r.termos, 200))}</span><br><span class="small muted">${esc(nomeT(x.topico))}</span></li>`).join('')}</ul></section>` : ''}`;
  return `<h1>Buscar</h1>
  <p class="sub">Procure por assunto, lei, artigo ou palavra nas aulas, nos resumos de véspera e no banco de questões.</p>
  <form data-form="buscar" class="busca-form" role="search">
    <label class="sr-only" for="busca-q">O que você procura?</label>
    <input id="busca-q" name="q" type="search" value="${esc(consulta)}" placeholder="Ex.: ICMS, Lei 7.014, crase" autocomplete="off" enterkeyhint="search" ${consulta ? '' : 'autofocus'}>
    <button class="btn primary" type="submit">Buscar</button></form>
  ${r ? res : `<p class="small muted" style="margin:.8rem 0 .3rem">Experimente:</p><p class="fc-links">${EXEMPLOS_BUSCA.map((x) => `<a class="btn small ghost" href="#/busca?q=${encodeURIComponent(x)}">${esc(x)}</a>`).join('')}</p>`}`;
}

function viewVesperaLista(discId) {
  const ds = (discId ? [disciplinaAtiva(discId)].filter(Boolean) : disciplinasAtivas()).filter((d) => d.topicos.some((t) => vespera(t.id)));
  return `<p style="margin:0 0 .6rem"><a href="${discId ? `#/trilha/${discId}` : '#/trilha'}" class="btn ghost small" style="padding-left:0">← Voltar</a></p>
  <h1>Resumos de véspera</h1>
  <p class="sub">Uma página por assunto com o que mais cai, números, pegadinhas e artigos-chave. Abra um e toque em “Imprimir / salvar PDF” para levar no papel.</p>
  <p class="aviso small">Em revisão: revisão humana pendente.</p>
  ${ds.map((d) => `<section class="card"><h2 style="margin:0 0 .4rem;font-size:1.05rem">${esc(d.nome)}</h2><ol class="vesp-lista">${d.topicos.filter((t) => vespera(t.id)).map((t) => `<li><a href="#/vespera/${t.id}">${esc(t.titulo)}</a> <span class="small muted">${esc(t.id)}</span></li>`).join('')}</ol></section>`).join('') || '<p>Nenhum resumo publicado ainda.</p>'}
  ${discId ? '<p><a href="#/vespera">Ver os resumos de todas as matérias</a></p>' : ''}`;
}

// ---------- CAMADA DE JOGO: popover do nó, turma, baús e “Combine os pares” ----------
let noAberto = null;
function popoverNo(t, e, aula, est, cor) {
  const pares = aula && jg.temPares(aula);
  const feita = aula && S.licoes[aula.id]?.concluidaEm;
  return `<div class="pop-no" style="--pc:${cor}" role="dialog" aria-label="${esc(t.titulo)}">
    <b>${esc(t.titulo)}</b><span class="small">${esc(e.rot)}${aula ? ` · ${est} de 3 estrelas` : ''}</span>
    <a class="btn white block" href="${e.href}">${feita ? 'Rever a aula' : e.cls === 'questoes' ? 'Praticar questões' : 'Começar'}${feita ? '' : ` <small>+${pl.XP.licao} XP</small>`}</a>
    ${pares ? `<a class="btn ouro block" href="#/pares/${aula.id}">Combine os pares <small>até +${jg.XP_BONUS.pares + jg.XP_BONUS.perfeito} XP</small></a>` : ''}
    ${aula && !feita && pares ? '<span class="small">Estrela 1: concluir a aula · 2: vencer os pares no tempo · 3: sem errar</span>' : ''}
  </div>`;
}
// Baú desenhado com volume (madeira com veios, ferragens douradas com rebites, fechadura e brilho).
// Aberto: tampa para trás, luz dourada saindo, moedas e pedras preciosas.
const bauSVG = (aberto, tam = 88) => `<svg viewBox="0 0 120 108" width="${tam}" height="${Math.round(tam * 0.9)}" aria-hidden="true" class="bau-svg">
  <defs>
    <linearGradient id="bz-mad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c26a2b"/><stop offset=".55" stop-color="#9a4d1c"/><stop offset="1" stop-color="#6e3311"/></linearGradient>
    <linearGradient id="bz-mad2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a3a15"/><stop offset="1" stop-color="#4f230b"/></linearGradient>
    <linearGradient id="bz-tampa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9823a"/><stop offset=".6" stop-color="#a9561f"/><stop offset="1" stop-color="#7c3a14"/></linearGradient>
    <linearGradient id="bz-ouro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".35" stop-color="#ffd23f"/><stop offset=".7" stop-color="#e09a00"/><stop offset="1" stop-color="#a86a00"/></linearGradient>
    <linearGradient id="bz-ourov" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b87700"/><stop offset=".3" stop-color="#ffe066"/><stop offset=".6" stop-color="#f2b300"/><stop offset="1" stop-color="#a86a00"/></linearGradient>
    <radialGradient id="bz-luz" cx=".5" cy=".75" r=".7"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffe066" stop-opacity=".9"/><stop offset="1" stop-color="#ffc800" stop-opacity="0"/></radialGradient>
    <radialGradient id="bz-moeda" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff6c2"/><stop offset=".5" stop-color="#ffcc1f"/><stop offset="1" stop-color="#c98a00"/></radialGradient>
  </defs>
  <ellipse cx="60" cy="101" rx="48" ry="5.5" fill="#000" opacity=".22"/>
  ${aberto ? `<path d="M14 50 L22 12 Q60 2 98 12 L106 50 Z" fill="url(#bz-tampa)" stroke="#5a2a0c" stroke-width="1.5"/>
    <path d="M24 46 L30 18 Q60 10 90 18 L96 46 Z" fill="#3b1a07"/>
    <path d="M22 12 Q60 2 98 12" fill="none" stroke="url(#bz-ouro)" stroke-width="4"/>
    <ellipse cx="60" cy="40" rx="62" ry="40" fill="url(#bz-luz)" class="bau-luz"/>
    <g stroke="#fff3b0" stroke-width="2.4" stroke-linecap="round" opacity=".9" class="bau-raios"><path d="M60 4v10M34 10l5 8M86 10l-5 8M18 26l8 4M102 26l-8 4"/></g>` : ''}
  <path d="M10 52 h100 v40 a8 8 0 0 1 -8 8 h-84 a8 8 0 0 1 -8 -8z" fill="url(#bz-mad)" stroke="#4a210a" stroke-width="1.6"/>
  <g stroke="#5c2a0d" stroke-width="1" opacity=".55" fill="none"><path d="M10 65 h100M10 79 h100"/><path d="M18 58 q14 2 26 -1M66 71 q14 3 30 0M20 86 q18 2 30 -1M72 92 q12 1 22 -1" stroke="#e39a5a" opacity=".5"/></g>
  ${aberto ? `<g class="bau-tesouro"><circle cx="40" cy="50" r="7" fill="url(#bz-moeda)" stroke="#a86a00"/><circle cx="54" cy="46" r="8" fill="url(#bz-moeda)" stroke="#a86a00"/><circle cx="70" cy="48" r="7.5" fill="url(#bz-moeda)" stroke="#a86a00"/><circle cx="83" cy="51" r="6.5" fill="url(#bz-moeda)" stroke="#a86a00"/><circle cx="62" cy="52" r="6" fill="url(#bz-moeda)" stroke="#a86a00"/>
    <path d="M45 41 l5 -6 5 6 -5 7z" fill="#e0245e" stroke="#8c0f36"/><path d="M75 39 l4 -5 4 5 -4 6z" fill="#1e88e5" stroke="#0d47a1"/><path d="M49 37 l1.5 -2" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/></g>
    <path d="M10 52 h100" stroke="url(#bz-ouro)" stroke-width="6"/>`
  : `<path d="M10 54 Q10 18 60 16 Q110 18 110 54 Z" fill="url(#bz-tampa)" stroke="#4a210a" stroke-width="1.6"/>
    <g stroke="#5c2a0d" stroke-width="1" opacity=".5" fill="none"><path d="M14 40 Q60 26 106 40M12 48 Q60 36 108 48"/></g>
    <path d="M24 26 Q42 19 58 19" stroke="#ffd9a8" stroke-width="3" stroke-linecap="round" opacity=".45" fill="none"/>
    <path d="M10 54 h100" stroke="url(#bz-ouro)" stroke-width="7"/>
    <path d="M26 54 V23 M94 54 V23" stroke="url(#bz-ourov)" stroke-width="8"/>`}
  <path d="M26 52 V99 M94 52 V99" stroke="url(#bz-ourov)" stroke-width="8"/>
  <g fill="#fff4c4" stroke="#9a6200" stroke-width=".8">${[60, 74, 88].map((y) => `<circle cx="26" cy="${y}" r="2"/><circle cx="94" cy="${y}" r="2"/>`).join('')}</g>
  ${aberto ? '' : `<g class="bau-tranca"><path d="M50 50 h20 v16 q0 9 -10 12 q-10 -3 -10 -12z" fill="url(#bz-ouro)" stroke="#8a5800" stroke-width="1.4"/>
    <circle cx="60" cy="60" r="3.2" fill="#3b1a07"/><path d="M58.6 61 h2.8 l1 7 h-4.8z" fill="#3b1a07"/><path d="M53 53 h6" stroke="#fffbe0" stroke-width="1.6" stroke-linecap="round" opacity=".8"/></g>`}
  <path d="M16 58 q-2 14 0 30" stroke="#ffb877" stroke-width="2" stroke-linecap="round" opacity=".35" fill="none"/>
</svg>`;

// Folha (janela que sobe de baixo), usada pela turma, pelos baús e para sair do jogo.
function folha(html, aoFechar) {
  fecharFolha();
  const f = document.createElement('div'); f.className = 'folha-fundo'; f.id = 'folha';
  f.innerHTML = `<div class="folha" role="dialog" aria-modal="true">${html}</div>`;
  f.addEventListener('click', (ev) => { if (ev.target === f || ev.target.closest('[data-fechar]')) { fecharFolha(); aoFechar?.(); } });
  document.body.appendChild(f); requestAnimationFrame(() => f.classList.add('on'));
  f.querySelector('button, a')?.focus({ preventScroll: true });
  return f;
}
function fecharFolha() { document.getElementById('folha')?.remove(); }

// “+5 XP” que sobe do ponto tocado.
function ganhoXP(el, xp) {
  const r = el.getBoundingClientRect(); const s2 = document.createElement('span');
  s2.className = 'xp-voa'; s2.textContent = `+${xp} XP`;
  s2.style.left = `${r.left + r.width / 2}px`; s2.style.top = `${r.top}px`;
  document.body.appendChild(s2); setTimeout(() => s2.remove(), 1300);
  som('estrela'); explodir(el, { quantidade: 45 });
}

// Quiz curto numa folha (rodada da turma e desafio do baú). Cada resposta vira tentativa real.
function quizFolha({ pid, cabeca, ids, contexto, aoTerminar, respostas = [] }) {
  const p = TURMA[pid]; const res = [...respostas]; let i = res.length; // respostas: o que já foi feito antes (desafio do dia)
  const f = folha('<div id="quiz"></div>');
  const caixa = f.querySelector('#quiz');
  const estrelas = () => `<span class="estrelas-turma grande" aria-label="${res.filter(Boolean).length} acertos">${ids.map((_, n) => `<i class="${res[n] ? 'on' : ''}">${ESTRELA_MINI}</i>`).join('')}</span>`;
  const passo = () => {
    if (i >= ids.length) { caixa.innerHTML = aoTerminar(res, estrelas()); return; }
    const q = questao(ids[i]);
    caixa.innerHTML = `<button class="icon-btn folha-x" data-fechar aria-label="Fechar">✕</button>
      <div class="fala-linha">${personagemSVG(pid, { tamanho: 64, mov: 'pensar' })}<div class="balao">${esc(p.fala)} <span class="small muted">${cabeca}</span></div></div>
      <div class="split" style="margin:.5rem 0"><span class="kicker">Questão ${i + 1} de ${ids.length} · ${esc(q.topico)}</span>${estrelas()}</div>
      <p class="prompt" style="font-size:1.05rem;margin:.3rem 0 .6rem">${esc(q.enunciado)}</p>
      <div class="relampago">${q.alternativas.map((o, n) => `<button class="opt" data-op="${n}"><b>${LETRAS[n]})</b> ${esc(o.texto)}</button>`).join('')}</div>
      <div id="quiz-fb" role="status"></div>`;
    caixa.querySelectorAll('.relampago .opt').forEach((btn) => btn.addEventListener('click', () => {
      const escolha = Number(btn.dataset.op); const t = st.registrarTentativa(S, q, { escolha, confianca: 'duvida', duracaoMs: 0, data: hoje(), quando: new Date().toISOString(), contexto });
      res[i] = t.correta;
      // A última resposta já vale, mesmo se o aluno sair antes de ver o resultado.
      if (contexto === 'desafio' && i + 1 === ids.length) rc.concluirDesafio(S, hoje());
      salvar();
      caixa.querySelectorAll('.relampago .opt').forEach((x) => { x.disabled = true; if (q.alternativas[Number(x.dataset.op)].correta) x.classList.add('certa'); });
      if (t.correta) { som('acerto'); caixa.querySelector('.fala-linha .personagem')?.classList.add('comemora'); } else { btn.classList.add('errada', 'treme'); som('erro'); }
      const gab = q.alternativas.find((x) => x.correta);
      caixa.querySelector('#quiz-fb').innerHTML = `<div class="fb ${t.correta ? 'ok' : 'bad'}"><span aria-hidden="true">${t.correta ? '✓' : '✗'}</span><span>${t.correta ? 'Isso!' : `A resposta é ${LETRAS[q.alternativas.indexOf(gab)]}.`} ${esc(q.alternativas[escolha].comentario || '')}</span></div>
        ${q.armadilha ? `<p class="info-box"><b>A pegadinha:</b> ${esc(q.armadilha)}</p>` : ''}
        ${porqueHTML(t, q)}
        ${reportarHTML(q)}
        <button class="btn primary block" id="quiz-prox">${i + 1 < ids.length ? 'Próxima' : 'Ver resultado'}</button>`;
      caixa.querySelector('#quiz-prox').addEventListener('click', () => { i += 1; passo(); });
    }));
  };
  passo();
  return f;
}
const questoesFeitas = () => new Set(S.tentativas.map((t) => t.questao));
function tocarPersonagem(el, d, pos, aulasDisc) {
  const pid = personagemDaPosicao(Math.floor(pos / 3) + d.id.length); const p = TURMA[pid];
  const id = `${d.id}-${pos}`; const ja = jg.jaGanhou(S, 'personagem', id, hoje());
  const estudadas = aulasDisc.filter((a) => S.licoes[a.id]?.concluidaEm);
  const perto = aulasDisc[Math.min(aulasDisc.length - 1, Math.floor(pos / 1))] || aulasDisc[0];
  const base = estudadas.length ? estudadas[jg.sementeDe(id + hoje()) % estudadas.length] : perto;
  const q = base && jg.perguntaRelampago(base, aulasDisc.filter((a) => a !== base), jg.sementeDe(id + hoje()));
  som('clique');
  el.querySelector('.personagem')?.classList.add('pula'); setTimeout(() => el.querySelector('.personagem')?.classList.remove('pula'), 600);
  if (!q) { toast(`${p.nome}: ${p.fala}`); return; }
  const intro = estudadas.length ? 'Pergunta relâmpago para fixar' : 'Vamos ver o que você já sabe? (vale mesmo antes da aula)';
  const f = folha(`<button class="icon-btn folha-x" data-fechar aria-label="Fechar">✕</button>
    <div class="fala-linha">${personagemSVG(pid, { tamanho: 74 })}<div class="balao">${esc(p.fala)} <span class="small muted">${esc(intro)} · ${esc(base.titulo)}</span></div></div>
    <p class="prompt" style="font-size:1.1rem;margin:.6rem 0">${esc(q.pergunta)}</p>
    <div class="relampago">${q.opcoes.map((o, n) => `<button class="opt" data-op="${n}">${esc(o)}</button>`).join('')}</div>
    <p class="small muted" id="rel-fb" role="status">${ja ? 'Você já ganhou o XP desta pergunta hoje. Responder ainda ajuda a fixar.' : `Acerte e ganhe ${jg.XP_BONUS.personagem} XP.`}</p>`);
  f.querySelectorAll('.relampago .opt').forEach((b) => b.addEventListener('click', () => {
    const certa = q.opcoes[Number(b.dataset.op)] === q.certa;
    f.querySelectorAll('.relampago .opt').forEach((x) => { x.disabled = true; if (q.opcoes[Number(x.dataset.op)] === q.certa) x.classList.add('certa'); });
    if (!certa) { b.classList.add('errada', 'treme'); som('erro'); f.querySelector('#rel-fb').innerHTML = `Quase! A resposta é: <b>${esc(q.certa)}</b>. Na revisão da aula “${esc(base.titulo)}” isso aparece de novo.`; return; }
    som('acerto'); f.querySelector('.fala-linha .personagem')?.classList.add('comemora');
    if (!ja) { jg.registrarBonus(S, 'personagem', id, jg.XP_BONUS.personagem, hoje()); salvar(); ganhoXP(b, jg.XP_BONUS.personagem); }
    f.querySelector('#rel-fb').innerHTML = `<b>Isso!</b> ${ja ? '' : `+${jg.XP_BONUS.personagem} XP. `}<button class="btn small" data-fechar>Continuar</button>`;
  }));
  // ao fechar, a trilha mostra que este personagem já foi respondido hoje
  f.addEventListener('click', (ev) => { if (ev.target === f || ev.target.closest('[data-fechar]')) render(); });
}

function abrirBau(el, id, livre) {
  if (jg.jaGanhou(S, 'bau', id)) { toast('Este baú já foi aberto. Siga a trilha: tem outro mais à frente!'); return; }
  if (!livre) { som('erro'); el.classList.add('treme'); setTimeout(() => el.classList.remove('treme'), 500); toast('Conclua as aulas antes do baú para abrir.'); return; }
  jg.registrarBonus(S, 'bau', id, jg.XP_BONUS.bau, hoje()); salvar();
  el.innerHTML = bauSVG(true); el.classList.add('abrindo'); ganhoXP(el, jg.XP_BONUS.bau); celebrar('conquista', el);
  setTimeout(() => folha(`<div style="text-align:center">${bauSVG(true, 150)}<h2 style="margin:.4rem 0">Baú aberto!</h2><p>Você ganhou <b>${jg.XP_BONUS.bau} XP</b> por concluir esse trecho da trilha.</p><button class="btn primary block" data-fechar>Continuar</button></div>`, render), 700);
}

// “Combine os pares”: tempo, pares que somem e são trocados, estrelas no fim.
let jogoPares = null; let relogioPares = null;
function pararRelogioPares() { clearInterval(relogioPares); relogioPares = null; }
const fmtTempo = (s2) => `${Math.floor(s2 / 60)}:${String(Math.max(0, s2) % 60).padStart(2, '0')}`;

function viewPares(aulaId) {
  const a = aulaPorId(aulaId);
  if (!a || !jg.temPares(a)) return '<h1>Desafio não encontrado</h1><a class="btn" href="#/trilha">Voltar à trilha</a>';
  const pid = personagemDaPosicao(jg.sementeDe(a.id)); const p = TURMA[pid];
  if (!jogoPares || jogoPares.aula !== a.id) jogoPares = { aula: a.id, fase: 'intro' };
  const est = jg.estrelasAula(S, a.id); const reg = S.pares?.[a.id];
  const sair = () => folha(`<div style="text-align:center">${personagemSVG(pid, { tamanho: 90, classe: 'triste' })}<h2 style="margin:.4rem 0 1rem">Se você sair agora, vai perder o progresso desta partida!</h2>
    <button class="btn primary block" data-fechar>Voltar ao jogo</button><button class="btn ghost block perigo" data-sair>Sair da partida</button></div>`)
    .querySelector('[data-sair]').addEventListener('click', () => { jogoPares = null; pararRelogioPares(); location.hash = `#/trilha/${a.disciplina}`; });
  ctl.sairPares = () => (jogoPares.fase === 'jogo' ? sair() : (jogoPares = null, location.hash = `#/trilha/${a.disciplina}`));
  ctl.comecarPares = () => {
    const todos = jg.embaralhar(jg.paresDaAula(a), jg.sementeDe(a.id + Date.now()));
    const total = Math.min(todos.length, 10);
    jogoPares = { aula: a.id, fase: 'jogo', fila: todos.slice(0, total), total, feitos: 0, erros: 0, inicio: Date.now(), sel: null, esq: [], dir: [] };
    const ativos = jogoPares.fila.splice(0, jg.PARES_POR_TELA);
    jogoPares.esq = jg.embaralhar(ativos, 3).map((x) => ({ par: x, t: x[0] }));
    jogoPares.dir = jg.embaralhar(ativos, 11).map((x) => ({ par: x, t: x[1] }));
    som('nivel'); render();
  };
  const cabeca = `<div class="pares-topo"><button class="icon-btn" data-act="sairPares" aria-label="Sair">✕</button>
    <span class="bar grossa pares-prog" role="img" aria-label="Progresso"><i id="pares-barra" style="width:${jogoPares.fase === 'intro' ? 0 : Math.round(jogoPares.feitos / jogoPares.total * 100)}%"></i></span>
    <span class="relogio" id="pares-tempo">⏱ ${fmtTempo(jogoPares.fase === 'jogo' ? jg.TEMPO_PARES - Math.floor((Date.now() - jogoPares.inicio) / 1000) : jogoPares.fase === 'fim' ? Math.max(0, jg.TEMPO_PARES - jogoPares.res.tempo) : jg.TEMPO_PARES)}</span></div>`;
  const estrelasHTML = (n, grande) => `<div class="estrelas-grandes ${grande ? 'g' : ''}">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}">${ICO.estrela}</i>`).join('')}</div>`;

  if (jogoPares.fase === 'intro') {
    return `${cabeca}<section class="pares-intro">
      ${estrelasHTML(est, true)}
      ${personagemSVG(pid, { tamanho: 130 })}
      <h1 class="prompt">Combine todos os pares antes que o tempo acabe para ganhar ${est >= 2 ? 'a terceira estrela' : est === 1 ? 'a segunda estrela' : 'estrelas'}!</h1>
      <p class="muted">${esc(a.titulo)}</p>
      <div class="pares-info"><span><small>NÍVEL</small><b>${Math.min(3, est + 1)} de 3</b></span><span><small>GANHE ATÉ</small><b>${(reg?.venceu ? 0 : jg.XP_BONUS.pares) + (reg?.perfeito ? 0 : jg.XP_BONUS.perfeito)} XP</b></span><span><small>TEMPO</small><b>${fmtTempo(jg.TEMPO_PARES)}</b></span></div>
      ${!S.licoes[a.id]?.concluidaEm ? '<p class="small muted">Dica: a primeira estrela vem de concluir a aula. O desafio vale mesmo antes, como aquecimento.</p>' : ''}
      <button class="btn primary block grande" data-act="comecarPares">Jogar</button></section>`;
  }
  if (jogoPares.fase === 'fim') {
    const r = jogoPares.res; const novo = jg.estrelasAula(S, a.id);
    return `${cabeca}<section class="pares-intro">
      ${estrelasHTML(novo, true)}
      ${personagemSVG(pid, { tamanho: 130, classe: r.venceu ? 'comemora' : 'triste' })}
      <h1 class="prompt">${r.venceu ? (r.perfeito ? 'Perfeito! Nenhum erro.' : 'Você venceu o tempo!') : 'O tempo acabou!'}</h1>
      <p>${r.venceu ? `Pares em ${fmtTempo(r.tempo)}${r.erros ? `, com ${r.erros} ${r.erros === 1 ? 'erro' : 'erros'}` : ''}.` : `Você fez ${jogoPares.feitos} de ${jogoPares.total} pares. Tente de novo: na segunda vez fica mais fácil.`}</p>
      ${r.xp ? `<p class="ganho-xp">+${r.xp} XP</p>` : r.venceu ? '<p class="small muted">Você já tinha ganhado o XP deste desafio. Jogar de novo continua ajudando a fixar.</p>' : ''}
      <button class="btn primary block grande" data-act="comecarPares">Jogar de novo</button>
      <a class="btn ghost block" href="#/trilha/${a.disciplina}">Voltar à trilha</a></section>`;
  }
  // fase jogo
  const g = jogoPares;
  ctl.parTocar = (el) => {
    const lado = el.dataset.lado; const i = Number(el.dataset.i);
    const item = g[lado][i]; if (!item || item.ok) return;
    if (!g.sel || g.sel.lado === lado) { g.sel = { lado, i }; som('clique'); desenharPares(); return; }
    const outro = g[g.sel.lado][g.sel.i];
    if (outro.par === item.par) {
      outro.ok = item.ok = true; g.feitos += 1; g.sel = null; som('acerto'); desenharPares();
      setTimeout(() => {
        const prox = g.fila.shift();
        [['esq', 0], ['dir', 1]].forEach(([l, n]) => { const j = g[l].findIndex((x) => x.par === item.par); if (j >= 0) g[l][j] = prox ? { par: prox, t: prox[n], novo: true } : { vazio: true }; });
        if (g.feitos >= g.total) terminarPares(true); else desenharPares();
      }, 380);
    } else {
      g.erros += 1; const a2 = g.sel; g.sel = null; som('erro');
      desenharPares({ erro: [a2, { lado, i }] });
    }
  };
  ctl.depois = () => {
    const balao = document.getElementById('pares-balao');
    setTimeout(() => balao?.remove(), 1900);
    pararRelogioPares();
    relogioPares = setInterval(() => {
      if (!jogoPares || jogoPares.fase !== 'jogo') { pararRelogioPares(); return; }
      const resta = jg.TEMPO_PARES - Math.floor((Date.now() - g.inicio) / 1000);
      const t = document.getElementById('pares-tempo'); if (t) { t.textContent = `⏱ ${fmtTempo(resta)}`; t.classList.toggle('urgente', resta <= 15); }
      if (resta <= 0) terminarPares(false);
    }, 250);
  };
  return `${cabeca}<h1 class="prompt pares-t">Combine os pares:</h1>
    <div class="pares-tabuleiro" id="pares-tab">${tabuleiroPares()}</div>
    <div class="fala-linha flutua" id="pares-balao">${personagemSVG(pid, { tamanho: 64 })}<div class="balao">Você tem <b>${fmtTempo(jg.TEMPO_PARES)}</b>. Preparar, apontar, já!</div></div>`;
}
function tabuleiroPares(marcas = {}) {
  const g = jogoPares; const errado = (l, i) => (marcas.erro || []).some((m) => m.lado === l && m.i === i);
  const cel = (l, i) => { const x = g[l][i]; return !x || x.vazio ? '<span class="par vazio" aria-hidden="true"></span>'
    : `<button class="par ${x.ok ? 'ok' : ''} ${g.sel?.lado === l && g.sel.i === i ? 'sel' : ''} ${errado(l, i) ? 'errado' : ''} ${x.novo ? 'novo' : ''}" data-act="parTocar" data-lado="${l}" data-i="${i}" ${x.ok ? 'disabled' : ''}>${esc(x.t)}</button>`; };
  const html = g.esq.map((_, i) => cel('esq', i) + cel('dir', i)).join('');
  g.esq.forEach((x) => { x.novo = false; }); g.dir.forEach((x) => { x.novo = false; });
  return html;
}
function desenharPares(marcas) {
  const tab = document.getElementById('pares-tab'); if (!tab) return;
  tab.innerHTML = tabuleiroPares(marcas);
  const b = document.getElementById('pares-barra'); if (b) b.style.width = `${Math.round(jogoPares.feitos / jogoPares.total * 100)}%`;
}
function terminarPares(completou) {
  const g = jogoPares; if (!g || g.fase !== 'jogo') return;
  pararRelogioPares();
  const tempo = Math.round((Date.now() - g.inicio) / 1000);
  const r = jg.registrarPares(S, g.aula, { tempo, erros: g.erros, completou }, hoje());
  g.fase = 'fim'; g.res = { ...r, tempo, erros: g.erros };
  salvar(); render();
  if (r.venceu) setTimeout(() => { celebrar(r.perfeito ? 'conquista' : 'nivel'); const x = document.querySelector('.ganho-xp'); if (x && r.xp) ganhoXP(x, r.xp); }, 250);
  else som('erro');
}

// ---------- AULA COMPLETA (três camadas + visual interativo) ----------
const OPS = {
  e: { nome: 'E', simb: '∧', f: (p, q) => p && q, leitura: 'p e q' },
  ou: { nome: 'OU', simb: '∨', f: (p, q) => p || q, leitura: 'p ou q' },
  xou: { nome: 'OU… OU…', simb: '⊕', f: (p, q) => p !== q, leitura: 'ou p, ou q' },
  se: { nome: 'SE… ENTÃO', simb: '→', f: (p, q) => !p || q, leitura: 'se p, então q' },
  sse: { nome: 'SE E SOMENTE SE', simb: '↔', f: (p, q) => p === q, leitura: 'p se e somente se q' },
};
let labEst = null;
let visualAula = { op: 'se', p: true, q: false, previsao: null, comparar: false };
const VF = (b) => (b ? 'V' : 'F');

function tabelaVerdadeHTML() {
  const v = visualAula; const op = OPS[v.op];
  const res = op.f(v.p, v.q);
  const linhas = [[true, true], [true, false], [false, true], [false, false]];
  const contra = (p, q) => q || !p; // ¬q → ¬p  ≡  q ∨ ¬p
  return `<section class="card visual" aria-labelledby="vis-t">
    <div class="kicker" id="vis-t">Recurso visual interativo</div>
    <h2 style="margin:.2rem 0 .4rem;font-size:1.35rem">Laboratório da tabela-verdade</h2>
    <p class="small"><b>O que está representado:</b> duas proposições, p e q, ligadas por um conectivo. <b>Onde começar:</b> escolha o conectivo, depois toque em p e q para trocar entre V (verdadeiro) e F (falso).</p>
    <div class="chips" role="group" aria-label="Conectivo">${Object.entries(OPS).map(([k, o]) => `<button class="opt" data-act="visOp" data-op="${k}" aria-pressed="${v.op === k}">${o.simb} ${o.nome}</button>`).join('')}</div>
    <div class="lab">
      <button class="lab-v ${v.p ? 'v' : 'f'}" data-act="visToggle" data-k="p" aria-label="p está ${v.p ? 'verdadeira' : 'falsa'}. Tocar para trocar">p<b>${VF(v.p)}</b></button>
      <span class="lab-op" aria-hidden="true">${op.simb}</span>
      <button class="lab-v ${v.q ? 'v' : 'f'}" data-act="visToggle" data-k="q" aria-label="q está ${v.q ? 'verdadeira' : 'falsa'}. Tocar para trocar">q<b>${VF(v.q)}</b></button>
      <span class="lab-op" aria-hidden="true">=</span>
      ${v.previsao === null ? '<span class="lab-v pergunta" aria-hidden="true">?<b>…</b></span>' : `<span class="lab-v ${res ? 'v' : 'f'}">resultado<b>${VF(res)}</b></span>`}
    </div>
    ${v.previsao === null ? `<p style="margin:.6rem 0 .4rem"><b>Preveja antes de ver:</b> com p = ${VF(v.p)} e q = ${VF(v.q)}, “${esc(op.leitura)}” dá V ou F?</p>
      <div class="row" style="gap:.5rem"><button class="btn" data-act="visPrever" data-r="1">Acho que V</button><button class="btn" data-act="visPrever" data-r="0">Acho que F</button></div>`
    : `<div class="fb ${v.previsao === res ? 'ok' : 'bad'}" role="status">${v.previsao === res ? ICO.ok : ICO.x}<div><b>${v.previsao === res ? 'Previsão certa.' : 'Não foi dessa vez.'}</b> ${esc(explicarOp(v.op, v.p, v.q))}</div></div>
      <button class="btn small ghost" data-act="visReset">Prever outra combinação</button>`}
    <div class="table-wrap" style="margin-top:.8rem"><table class="tv"><caption class="small muted" style="caption-side:top;text-align:left">Tabela completa de “${esc(op.leitura)}”. A linha da sua combinação fica destacada.</caption>
      <thead><tr><th scope="col">p</th><th scope="col">q</th><th scope="col">p ${op.simb} q</th>${v.comparar && v.op === 'se' ? '<th scope="col">¬q → ¬p</th><th scope="col">q → p</th>' : ''}</tr></thead>
      <tbody>${linhas.map(([p, q]) => `<tr class="${p === v.p && q === v.q ? 'atual' : ''}"><td>${VF(p)}</td><td>${VF(q)}</td><td class="${op.f(p, q) ? 'v' : 'f'}">${VF(op.f(p, q))}</td>${v.comparar && v.op === 'se' ? `<td class="${contra(p, q) ? 'v' : 'f'}">${VF(contra(p, q))}</td><td class="${(!q || p) ? 'v' : 'f'}">${VF(!q || p)}</td>` : ''}</tr>`).join('')}</tbody></table></div>
    ${v.op === 'se' ? `<button class="btn small" data-act="visComparar" aria-pressed="${v.comparar}">${v.comparar ? 'Esconder comparação' : 'Comparar com a contrapositiva e a conversa'}</button>
      ${v.comparar ? '<p class="small" style="margin:.5rem 0 0"><b>O que aconteceu:</b> a coluna da contrapositiva (¬q → ¬p) é idêntica à de p → q, por isso elas são equivalentes. A da conversa (q → p) difere em duas linhas: não é equivalente.</p>' : ''}` : ''}
    <p class="small muted" style="margin:.7rem 0 0"><b>Relação com o conceito técnico:</b> cada linha é uma combinação de valores; o conectivo é uma regra fixa que leva cada combinação a V ou F. Simplificação: aqui há só duas proposições; com três, a tabela teria 8 linhas.</p>
  </section>`;
}
function explicarOp(op, p, q) {
  const r = OPS[op].f(p, q);
  const base = { e: 'No “e”, só dá V quando as duas são V.', ou: 'No “ou”, basta uma ser V; só dá F quando as duas são F.', xou: 'No “ou… ou…”, dá V quando exatamente uma é V.', se: 'No “se… então”, só dá F quando p é V e q é F.', sse: 'No “se e somente se”, dá V quando as duas têm o mesmo valor.' }[op];
  return `${base} Com p = ${VF(p)} e q = ${VF(q)}, o resultado é ${VF(r)}.`;
}

let remedio = { passo: 0, resultado: null, caminho: [], casos: {} };
function qualRemedioHTML() {
  const r = remedio; const res = r.resultado && REMEDIOS[r.resultado];
  const acertos = CASOS.filter((c, i) => r.casos[i] === c.certo).length; const feitos = Object.keys(r.casos).length;
  return `<section class="card visual" aria-labelledby="tri-t" id="tri-sec">
    <div class="kicker">Recurso visual interativo</div>
    <h2 id="tri-t" tabindex="-1" style="margin:.2rem 0 .4rem;font-size:1.35rem">Qual remédio usar?</h2>
    <p class="small"><b>O que está representado:</b> a ordem de perguntas que um profissional faz para escolher o remédio. <b>Onde começar:</b> pense num caso (por exemplo, o da situação inicial) e responda sim ou não. Repare que o mandado de segurança vem por último: ele é residual.</p>
    <ol class="clean triagem" aria-label="Perguntas da triagem">${TRIAGEM.map((t, i) => {
      const resp = r.caminho.find(([k]) => k === i);
      const atual = !r.resultado && i === r.passo;
      const est = resp ? (resp[1] ? 'sim' : 'nao') : atual ? 'atual' : 'futuro';
      return `<li class="tri-item ${est}"><span class="tri-n" aria-hidden="true">${i + 1}</span><div><p style="margin:0">${esc(t.pergunta)}</p>
        ${resp ? `<span class="small"><b>${resp[1] ? 'Sim' : 'Não'}</b>${resp[1] ? ` → ${esc(REMEDIOS[t.sim].nome)}` : ' → próxima pergunta'}</span>` : ''}
        ${atual ? '<div class="row" style="gap:.5rem;margin-top:.5rem"><button class="btn small primary" data-act="triSim">Sim</button><button class="btn small" data-act="triNao">Não</button></div>' : ''}</div></li>`;
    }).join('')}</ol>
    ${r.resultado ? `<div class="fb ${res ? 'ok' : 'bad'}" role="status">${res ? ICO.ok : ICO.info}<div>${res ? `<b>${esc(res.nome)}</b> ${esc(res.protege)} <span class="small">(${esc(res.base)})</span>` : '<b>Nenhum remédio constitucional se encaixa.</b> O caso vai por uma ação comum. Remédio constitucional não serve para tudo: cada um tem requisitos próprios.'}</div></div>
      <button class="btn small ghost" data-act="triReset">Recomeçar com outro caso</button>` : ''}

    <h3 style="margin-top:1.2rem">Classifique os casos <span class="small muted num">(${acertos} de ${CASOS.length} certos)</span></h3>
    <p class="small muted">Preveja: qual remédio cada pessoa deve usar? Toque em uma sigla.</p>
    <ol class="clean casos">${CASOS.map((c, i) => {
      const esc8 = r.casos[i]; const ok = esc8 === c.certo;
      return `<li id="caso-${i}" tabindex="-1"><p style="margin:0 0 .4rem">${esc(c.texto)}</p>
        <div class="chips siglas" role="group" aria-label="Remédio para o caso ${i + 1}">${Object.entries(REMEDIOS).map(([k, m]) => `<button class="opt sigla" data-act="caso" data-i="${i}" data-r="${k}" aria-pressed="${esc8 === k}" style="--c:${m.cor}" title="${esc(m.nome)}">${m.sigla}<span class="sr-only"> (${esc(m.nome)})</span></button>`).join('')}</div>
        ${esc8 ? `<p class="small ${ok ? 'ok-txt' : 'bad-txt'}" role="status" style="margin:.4rem 0 0">${ok ? '✓ Certo.' : `✗ Não: é ${esc(REMEDIOS[c.certo].nome)}.`} ${esc(c.porque)}</p>` : ''}</li>`;
    }).join('')}</ol>
    ${feitos === CASOS.length ? `<p class="info-box small">${acertos === CASOS.length ? 'Todos certos! A lógica da triagem está firme.' : `Você acertou ${acertos} de ${CASOS.length}. Releia os casos marcados com ✗ e refaça a triagem com eles.`}</p>` : ''}

    <details style="margin-top:1rem"><summary><b>Quadro comparativo dos cinco remédios</b></summary>
      <div class="quadro">${Object.values(REMEDIOS).map((m) => `<div class="quadro-item" style="--c:${m.cor}"><div class="quadro-t"><span class="sigla-bola">${m.sigla}</span><b>${esc(m.nome)}</b></div>
        <p class="small"><b>Protege:</b> ${esc(m.protege)}</p><p class="small"><b>Quem usa:</b> ${esc(m.quem)}</p><p class="small"><b>Custos e prazo:</b> ${esc(m.custo)}</p><p class="small muted" style="margin:0">${esc(m.base)}</p></div>`).join('')}</div></details>
    <p class="small muted" style="margin:.7rem 0 0"><b>Relação com o conceito técnico:</b> as perguntas seguem os incisos LXVIII a LXXIII do art. 5º. Simplificação: a triagem mostra só o essencial; requisitos como competência do juízo, prazo e legitimidade estão no quadro e no texto da aula.</p>
  </section>`;
}

let labCrase = { resp: {}, teste: {} };
function craseHTML() {
  const L = labCrase; const acertos = FRASES_CRASE.filter((f, i) => L.resp[i] === f.certo).length;
  return `<section class="card visual" aria-labelledby="cr-t">
    <div class="kicker">Recurso visual interativo</div>
    <h2 id="cr-t" style="margin:.2rem 0 .4rem;font-size:1.35rem">Laboratório da crase</h2>
    <div class="fusao" aria-label="preposição a mais artigo a é igual a crase">
      <span class="peca prep">a<small>preposição</small></span><span class="op" aria-hidden="true">+</span><span class="peca art">a<small>artigo</small></span><span class="op" aria-hidden="true">=</span><span class="peca cr">à<small>crase</small></span>
    </div>
    <p class="small"><b>O que está representado:</b> a preposição “a” (pedida pela palavra anterior) e o artigo “a” (que vem com a palavra seguinte) se juntam em “à”. <b>Onde começar:</b> em cada frase, preveja a resposta. Se ficar em dúvida, toque em “Fazer o teste”, que troca a palavra pelo masculino ou usa “para”.</p>
    <ol class="clean frases-crase">${FRASES_CRASE.map((f, i) => {
      const r = L.resp[i]; const ok = r === f.certo;
      return `<li id="fr-${i}" tabindex="-1"><p class="frase">${esc(f.antes)} <span class="lacuna ${r ? (ok ? 'ok' : 'bad') : ''}">${r ? esc(r) : '___'}</span> ${esc(f.depois)}</p>
        <div class="row" style="gap:.4rem;flex-wrap:wrap">${f.opcoes.map((o) => `<button class="opt" data-act="craseResp" data-i="${i}" data-v="${esc(o)}" aria-pressed="${r === o}">${esc(o)}</button>`).join('')}
        ${L.teste[i] ? '' : `<button class="btn small ghost" data-act="craseTeste" data-i="${i}">Fazer o teste</button>`}</div>
        ${L.teste[i] ? `<p class="small teste-crase">${ICO.lupa}<span>${esc(f.teste)}</span></p>` : ''}
        ${r ? `<p class="small ${ok ? 'ok-txt' : 'bad-txt'}" role="status" style="margin:.35rem 0 0">${ok ? '✓ Certo.' : `✗ O certo é “${esc(f.certo)}”.`} ${esc(f.regra)}</p>` : ''}</li>`;
    }).join('')}</ol>
    <p class="small"><b>Placar:</b> ${acertos} de ${FRASES_CRASE.length} certas.${Object.keys(L.resp).length === FRASES_CRASE.length ? (acertos === FRASES_CRASE.length ? ' Excelente: você aplicou os testes em todos os casos.' : ' Refaça as frases marcadas com ✗ usando “Fazer o teste”.') : ''}</p>
    <p class="small muted" style="margin:.5rem 0 0"><b>Relação com o conceito técnico:</b> os testes revelam se existe o artigo “a” na posição. Simplificação: os casos facultativos (nome próprio feminino, possessivo, depois de “até”) e as locuções usadas por clareza (“à noite”, “à mão”) não entram no laboratório e estão explicados no texto da aula.</p>
  </section>`;
}

let labChaves = { obj: 'sigilo', chave: null, acertos: {} };
const HASH_BASE = 'Pague R$ 100,00 ao fornecedor.';
let hashBaseHex = null;
async function sha256(txt) {
  if (!globalThis.crypto?.subtle) return null;
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function calcHash(txt) {
  const out = document.getElementById('hash-out'); const cmp = document.getElementById('hash-cmp');
  if (!out) return;
  hashBaseHex = hashBaseHex || await sha256(HASH_BASE);
  const h = await sha256(txt);
  if (!h) { out.textContent = 'Este navegador não permite calcular o hash aqui.'; return; }
  const dif = [...h].filter((c, i) => c !== hashBaseHex[i]).length;
  out.innerHTML = [...h].map((c, i) => `<span class="${c !== hashBaseHex[i] ? 'dif' : ''}">${c}</span>`).join('');
  cmp.textContent = txt === HASH_BASE ? 'Texto original: este é o hash de referência.' : `${dif} de 64 caracteres do hash mudaram (destacados). O tamanho continua o mesmo: 64 caracteres hexadecimais (256 bits).`;
}
function chavesHTML() {
  const L = labChaves; const obj = OBJETIVOS_CRIPTO[L.obj]; const r = L.chave && RESULTADO_CHAVE[L.chave];
  const ok = L.chave === obj.certo; const ch = CHAVES.find((c) => c.id === L.chave);
  return `<section class="card visual" aria-labelledby="ch-t">
    <div class="kicker">Recurso visual interativo</div>
    <h2 id="ch-t" tabindex="-1" style="margin:.2rem 0 .4rem;font-size:1.35rem">Laboratório das chaves</h2>
    <p class="small"><b>O que está representado:</b> Ana envia uma mensagem a Beto. Cada um tem um par de chaves (pública e privada). <b>Onde começar:</b> escolha o objetivo, preveja qual chave Ana deve usar e toque nela.</p>
    <div class="seg" role="group" aria-label="Objetivo">${Object.entries(OBJETIVOS_CRIPTO).map(([k, o]) => `<button data-act="chObj" data-o="${k}" aria-pressed="${L.obj === k}">${L.acertos[k] ? '✓ ' : ''}${esc(o.titulo.split(' (')[0])}</button>`).join('')}</div>
    <div class="cenario" aria-hidden="true">
      <div class="pessoa"><span class="av">A</span><b>Ana</b><span class="kp pub">pública A</span><span class="kp priv">privada A</span></div>
      <div class="envio"><span class="msg ${r ? (r.sigilo ? 'trancada' : 'aberta') : ''}">${r ? (r.sigilo ? ICO.cadeado : ICO.lapis) : '✉'}</span><span class="seta">→</span><span class="small muted">${ch ? esc(ch.rotulo) : 'escolha uma chave'}</span></div>
      <div class="pessoa"><span class="av b">B</span><b>Beto</b><span class="kp pub">pública B</span><span class="kp priv">privada B</span></div>
    </div>
    <p style="margin:.5rem 0"><b>${esc(obj.pergunta)}</b></p>
    <div class="chaves-grid">${CHAVES.map((c) => `<button class="chave ${c.tipo === 'privada' ? 'priv' : 'pub'}" data-act="chChave" data-k="${c.id}" aria-pressed="${L.chave === c.id}"><span aria-hidden="true">🔑</span> ${esc(c.rotulo)}</button>`).join('')}</div>
    ${r ? `<div class="fb ${ok ? 'ok' : 'bad'}" role="status">${ok ? ICO.ok : ICO.x}<div><b>${ok ? 'Isso mesmo.' : 'Não atende a este objetivo.'}</b> ${esc(r.abre)} ${esc(r.nota)}</div></div>
      <table class="tv" style="margin-top:.5rem"><caption class="small muted" style="caption-side:top;text-align:left">O que essa escolha garante</caption><tbody><tr><th scope="row">Sigilo</th><td class="${r.sigilo ? 'v' : 'f'}">${r.sigilo ? 'Sim' : 'Não'}</td></tr><tr><th scope="row">Prova de que foi Ana</th><td class="${r.assinatura ? 'v' : 'f'}">${r.assinatura ? 'Sim' : 'Não'}</td></tr></tbody></table>` : ''}
    ${L.acertos.sigilo && L.acertos.assinatura ? '<p class="info-box small">Você resolveu os dois objetivos. Resumo: sigilo usa a chave pública de quem recebe; assinatura usa a chave privada de quem envia.</p>' : ''}

    <h3 style="margin-top:1.3rem">Calculador de hash (SHA-256 real)</h3>
    <p class="small muted">Preveja: se você mudar só uma letra ou um número do texto, quanto do hash muda? Edite e veja. O cálculo é feito no seu aparelho; nada é enviado.</p>
    <label class="field" for="hash-txt">Texto</label>
    <textarea id="hash-txt" rows="2" data-input="hashIn">${esc(L.texto ?? HASH_BASE)}</textarea>
    <button class="btn small ghost" data-act="hashReset" style="padding-left:0">Voltar ao texto original</button>
    <p class="small" style="margin:.4rem 0 .2rem"><b>Hash:</b></p>
    <code class="hash-out" id="hash-out" aria-live="polite">calculando…</code>
    <p class="small" id="hash-cmp" style="margin:.4rem 0 0"></p>
    <p class="small muted" style="margin:.7rem 0 0"><b>Relação com o conceito técnico:</b> o laboratório mostra a regra “o que uma chave do par fecha, só a outra abre”. O calculador mostra que o hash tem tamanho fixo e muda por inteiro com qualquer alteração. Simplificação: na prática, a assinatura é feita sobre o hash e o sigilo usa uma chave de sessão simétrica.</p>
  </section>`;
}

let perm = { bits: deOctal('777'), tipo: '-', feitos: {}, erro: '' };
function marcarDesafios() { const o = octal(perm.bits); for (const d of DESAFIOS_PERM) if (o === d.alvo) perm.feitos[d.alvo] = true; }
function permissoesHTML() {
  const P8 = perm; const b = P8.bits; const o = octal(b);
  const cel = (k, rot) => `<label class="pm-cel ${b[k] ? 'on' : ''}" id="pm-${k}"><input type="checkbox" data-change="pmBit" data-b="${k}" ${b[k] ? 'checked' : ''}><span>${rot}</span></label>`;
  const linha = (nome, pre, val) => `<tr><th scope="row">${nome}</th>${cel(pre + 'r', 'r').replace(/^/, '<td>').replace(/$/, '</td>')}${cel(pre + 'w', 'w').replace(/^/, '<td>').replace(/$/, '</td>')}${cel(pre + 'x', 'x').replace(/^/, '<td>').replace(/$/, '</td>')}<td class="num pm-dig">${val}</td></tr>`;
  const d = (r, w, x) => (r ? 4 : 0) + (w ? 2 : 0) + (x ? 1 : 0);
  const feitos = DESAFIOS_PERM.filter((x) => P8.feitos[x.alvo]).length;
  return `<section class="card visual" aria-labelledby="pm-t">
    <div class="kicker">Recurso visual interativo</div>
    <h2 id="pm-t" style="margin:.2rem 0 .4rem;font-size:1.35rem">Calculadora de permissões</h2>
    <p class="small"><b>O que está representado:</b> os três trios de permissões (dono, grupo, outros), os bits especiais e as três formas de escrever a mesma coisa: ls -l, octal e simbólico. <b>Onde começar:</b> está em 777, como na situação inicial. Desmarque o que não deveria existir, ou digite um número.</p>
    <div class="table-wrap"><table class="tv pm-grade"><thead><tr><th scope="col"></th><th scope="col">ler<br><small>r = 4</small></th><th scope="col">escrever<br><small>w = 2</small></th><th scope="col">executar<br><small>x = 1</small></th><th scope="col">dígito</th></tr></thead>
      <tbody>${linha('Dono<br><small>u</small>', 'u', d(b.ur, b.uw, b.ux))}${linha('Grupo<br><small>g</small>', 'g', d(b.gr, b.gw, b.gx))}${linha('Outros<br><small>o</small>', 'o', d(b.or, b.ow, b.ox))}</tbody></table></div>
    <fieldset class="pm-esp"><legend class="small"><b>Bits especiais</b></legend>${cel('suid', 'setuid · 4000')}${cel('sgid', 'setgid · 2000')}${cel('sticky', 'sticky · 1000')}</fieldset>
    <div class="row" style="gap:.6rem;align-items:end;flex-wrap:wrap;margin-top:.5rem">
      <div><label class="field" for="pm-oct">Digite o modo numérico</label><input id="pm-oct" inputmode="numeric" maxlength="4" value="${o}" data-change="pmOct" style="width:7rem"></div>
      <div><label class="field" for="pm-tipo">Tipo</label><select id="pm-tipo" data-change="pmTipo"><option value="-" ${P8.tipo === '-' ? 'selected' : ''}>- arquivo comum</option><option value="d" ${P8.tipo === 'd' ? 'selected' : ''}>d diretório</option></select></div>
    </div>
    ${P8.erro ? `<p class="small bad-txt" role="alert">${esc(P8.erro)}</p>` : ''}
    <div class="pm-saidas" aria-live="polite">
      <div><span class="small muted">ls -l</span><code>${esc(lsString(b, P8.tipo))}</code></div>
      <div><span class="small muted">octal (chmod)</span><code>chmod ${o}</code></div>
      <div><span class="small muted">simbólico (chmod)</span><code>chmod ${esc(simbolico(b))}</code></div>
    </div>
    ${o === '777' || o.endsWith('777') ? '<p class="small bad-txt" style="margin:.4rem 0 0">⚠ 777: qualquer usuário lê, altera e executa. Em arquivo sensível, é falha grave.</p>' : ''}
    <h3 style="margin-top:1.1rem">Desafios <span class="small muted num">(${feitos} de ${DESAFIOS_PERM.length})</span></h3>
    <ul class="clean desafios-cubo">${DESAFIOS_PERM.map((x) => `<li class="${P8.feitos[x.alvo] ? 'ok' : ''}"><span class="bolinha" aria-hidden="true">${P8.feitos[x.alvo] ? ICO.check : ''}</span><span>${esc(x.texto)}${P8.feitos[x.alvo] ? ` <b>(${x.alvo})</b>` : ''}</span><span class="sr-only">${P8.feitos[x.alvo] ? ' (feito)' : ' (a fazer)'}</span></li>`).join('')}</ul>
    <p class="small muted" style="margin:.7rem 0 0"><b>Relação com o conceito técnico:</b> a tabela segue os valores do manual GNU (400/200/100, 40/20/10, 4/2/1 e 4000/2000/1000) e a saída do ls usa as letras s/S e t/T. Simplificação: não mostra ACLs nem atributos do sistema de arquivos.</p>
  </section>`;
}

let itc = { tipo: 'imovel', evento: 'heranca', ufBem: 'PE', ufFalecido: 'BA', ufInventario: 'SP', ufDoador: 'MG', exterior: false, prev: null, ver: false, cobra: {} };
function estadosHTML() {
  const I = itc; const r = estadoITCMD(I);
  const sel = (k, rot) => `<label class="field" for="itc-${k}">${rot}</label><select id="itc-${k}" data-change="itcSet" data-k="${k}">${ESTADOS_UF.map((u) => `<option ${I[k] === u ? 'selected' : ''}>${u}</option>`).join('')}</select>`;
  const acertos = QUEM_COBRA.filter((q, i) => I.cobra[i] === q.certo).length;
  return `<section class="card visual" aria-labelledby="itc-t">
    <div class="kicker">Recurso visual interativo</div>
    <h2 id="itc-t" style="margin:.2rem 0 .4rem;font-size:1.35rem">Qual Estado cobra o ITCMD?</h2>
    <p class="small"><b>O que está representado:</b> as regras do art. 155, § 1º (redação atual, EC 132/2023). <b>Onde começar:</b> monte o caso, preveja o Estado e toque em “Ver resposta”.</p>
    <div class="itc-form">
      <div><label class="field" for="itc-tipo">Bem</label><select id="itc-tipo" data-change="itcSet" data-k="tipo"><option value="imovel" ${I.tipo === 'imovel' ? 'selected' : ''}>Imóvel</option><option value="movel" ${I.tipo === 'movel' ? 'selected' : ''}>Móvel (dinheiro, ações, veículo)</option></select></div>
      <div><label class="field" for="itc-evento">Transmissão</label><select id="itc-evento" data-change="itcSet" data-k="evento"><option value="heranca" ${I.evento === 'heranca' ? 'selected' : ''}>Herança</option><option value="doacao" ${I.evento === 'doacao' ? 'selected' : ''}>Doação</option></select></div>
      <div>${sel('ufBem', 'Estado onde está o bem')}</div>
      <div>${I.evento === 'heranca' ? sel('ufFalecido', 'Domicílio do falecido') : sel('ufDoador', 'Domicílio do doador')}</div>
      ${I.evento === 'heranca' ? `<div>${sel('ufInventario', 'Estado do inventário')}</div>` : ''}
      <label class="gw-cond"><input type="checkbox" data-change="itcSet" data-k="exterior" ${I.exterior ? 'checked' : ''}> Doador ou falecido com domicílio, residência, bens ou inventário no exterior</label>
    </div>
    <div id="itc-prev" tabindex="-1" class="row" style="gap:.35rem;flex-wrap:wrap;align-items:center;margin-top:.6rem"><b class="small">Preveja:</b>${[...ESTADOS_UF, 'LC'].map((u) => `<button class="opt" data-act="itcPrev" data-uf="${u}" aria-pressed="${I.prev === u}">${u === 'LC' ? 'Lei complementar' : u}</button>`).join('')}</div>
    <button class="btn primary block" data-act="itcVer" style="margin-top:.6rem">Ver resposta</button>
    <div id="itc-res" tabindex="-1">${I.ver ? (() => { const certo = r.uf || 'LC'; const ok = I.prev === certo; return `<div class="fb ${I.prev == null || ok ? 'ok' : 'bad'}" role="status">${ICO.info}<div><b>${r.uf ? `ITCMD devido a: ${r.uf}` : 'Competência definida por lei complementar'}${I.prev ? (ok ? ' — previsão certa' : ` — você previu ${I.prev === 'LC' ? 'lei complementar' : I.prev}`) : ''}.</b> ${esc(r.regra)}</div></div>`; })() : ''}</div>

    <h3 style="margin-top:1.2rem">Quem cobra? <span class="small muted num">(${acertos} de ${QUEM_COBRA.length})</span></h3>
    <ol class="clean casos">${QUEM_COBRA.map((q, i) => { const x = I.cobra[i]; const ok = x === q.certo; return `<li id="qc-${i}" tabindex="-1"><p style="margin:0 0 .35rem"><b>${esc(q.nome)}</b></p>
      <div class="chips siglas papeis-op" role="group" aria-label="Ente competente: ${esc(q.nome)}">${Object.entries(ENTES).map(([k, n]) => `<button class="opt sigla" data-act="itcCobra" data-i="${i}" data-e="${k}" aria-pressed="${x === k}" style="--c:var(--accent)">${n}</button>`).join('')}</div>
      ${x ? `<p class="small ${ok ? 'ok-txt' : 'bad-txt'}" role="status" style="margin:.35rem 0 0">${ok ? '✓ Certo.' : `✗ É ${ENTES[q.certo]}.`} CF, ${esc(q.base)}.</p>` : ''}</li>`; }).join('')}</ol>

    <h3 style="margin-top:1.2rem">Transição do ICMS (EC 132/2023)</h3>
    <div class="transicao" role="img" aria-label="Alíquota do ICMS em proporção da alíquota legal: 2029 nove décimos, 2030 oito décimos, 2031 sete décimos, 2032 seis décimos, extinto a partir de 2033">${TRANSICAO_ICMS.map((x) => `<div class="tr-col"><div class="tr-barra" style="height:${Math.round(x.fracao * 100)}%"></div><b>${x.ano}</b><span>${x.rotulo}</span></div>`).join('')}</div>
    <p class="small muted" style="margin:.4rem 0 0">ADCT, arts. 128 e 129: proporção das alíquotas fixadas na legislação; o espaço passa ao IBS (art. 156-A), de competência compartilhada.</p>
  </section>`;
}

let ant = { trib: 'icms', pub: '2026-12-20', prev: null, calc: false };
function anterioridadeHTML() {
  const A = ant; const t = TRIBUTOS_ANT.find((x) => x.id === A.trib); const r = dataMinima(t, A.pub);
  const anoSeg = `${Number(A.pub.slice(0, 4)) + 1}-01-01`;
  const janOk = r.data <= anoSeg; // pode valer em 1º de janeiro?
  const prevOk = A.prev && ((A.prev === 'sim') === janOk);
  const linha = (rot, aplica, data, nota) => `<li class="${aplica ? '' : 'nao-aplica'}"><b>${rot}</b><span>${aplica ? `a partir de ${fmtBR(data)}` : 'não se aplica a este tributo'}</span><span class="small muted">${nota}</span></li>`;
  return `<section class="card visual" aria-labelledby="ant-t">
    <div class="kicker">Recurso visual interativo</div>
    <h2 id="ant-t" style="margin:.2rem 0 .4rem;font-size:1.35rem">Calculadora de anterioridade</h2>
    <p class="small"><b>O que está representado:</b> as duas “esperas” da Constituição (ano seguinte e 90 dias) aplicadas a uma lei que cria ou aumenta um tributo. <b>Onde começar:</b> escolha o tributo e a data de publicação, preveja a resposta e toque em “Calcular”.</p>
    <div class="ant-form">
      <label class="field" for="ant-trib">Tributo</label>
      <select id="ant-trib" data-change="antTrib">${TRIBUTOS_ANT.map((x) => `<option value="${x.id}" ${x.id === A.trib ? 'selected' : ''}>${esc(x.nome)}</option>`).join('')}</select>
      <label class="field" for="ant-pub" style="margin-top:.6rem">Data de publicação da lei</label>
      <input id="ant-pub" type="date" value="${A.pub}" data-change="antPub">
    </div>
    <div id="ant-prev" tabindex="-1" style="margin-top:.7rem"><b class="small">Preveja: o aumento pode ser cobrado já em 1º de janeiro de ${anoSeg.slice(0, 4)}?</b>
      <div class="row" style="gap:.4rem;margin-top:.35rem">${[['sim', 'Sim'], ['nao', 'Não']].map(([k, n]) => `<button class="opt" data-act="antPrev" data-p="${k}" aria-pressed="${A.prev === k}">${n}</button>`).join('')}</div></div>
    <button class="btn primary block" data-act="antCalc" style="margin-top:.7rem">Calcular</button>
    <div id="ant-res" tabindex="-1">${A.calc ? `
      <ul class="clean ant-linhas">
        ${linha('Anterioridade anual (art. 150, III, b)', t.anual, r.pelaAnual, 'Não pode no mesmo exercício da publicação.')}
        ${linha('Noventena (art. 150, III, c)', t.noventena, r.pelaNoventena, 'Não pode antes de 90 dias da publicação.')}
      </ul>
      <div class="fb ${A.prev ? (prevOk ? 'ok' : 'bad') : 'ok'}" role="status">${ICO.info}<div><b>Cobrança permitida a partir de ${fmtBR(r.data)}${r.motivo === 'imediata' ? ' (imediata, desde a vigência da lei)' : ''}.</b> ${esc(t.base)}${A.prev ? (prevOk ? ' Sua previsão estava certa.' : ' Sua previsão não bateu: confira qual espera se aplica.') : ''}</div></div>
      <div class="ant-barra" aria-hidden="true"><span class="m pub" style="left:0">publicação<br>${fmtBR(A.pub)}</span><span class="m ok" style="left:100%">cobrança<br>${fmtBR(r.data)}</span></div>` : ''}</div>
    <p class="small muted" style="margin:.7rem 0 0"><b>Convenção da calculadora:</b> exclui-se o dia da publicação e a cobrança é possível no dia seguinte ao 90º dia. Critérios de contagem podem variar; nas provas, o que se cobra é a regra (qual espera se aplica). <b>Relação com o conceito técnico:</b> cada tributo traz a base legal do art. 150, § 1º, ou do art. 195, § 6º.</p>
  </section>`;
}

let obr = { no: 'fg', resp: {}, cap: {} };
function obrigacaoHTML() {
  const O = obr; const no = ANATOMIA.find((x) => x.id === O.no);
  const acertos = CASOS_OBRIG.filter((c, i) => O.resp[i] === c.certo).length;
  return `<section class="card visual" aria-labelledby="ob-t">
    <div class="kicker">Recurso visual interativo</div>
    <h2 id="ob-t" style="margin:.2rem 0 .4rem;font-size:1.35rem">Anatomia da obrigação tributária</h2>
    <p class="small"><b>O que está representado:</b> o caminho da obrigação, da lei até o seu objeto. <b>Onde começar:</b> toque em cada etapa para ver o que o CTN diz. Depois resolva os casos abaixo.</p>
    <ol class="clean anatomia" aria-label="Elementos da obrigação">${ANATOMIA.map((x, i) => `<li><button class="ana-no ${O.no === x.id ? 'sel' : ''}" data-act="obNo" data-n="${x.id}" aria-pressed="${O.no === x.id}"><span class="n">${i + 1}</span>${esc(x.nome)}</button></li>`).join('<li class="seta" aria-hidden="true">→</li>')}</ol>
    <div id="ob-det" tabindex="-1" class="card flat" style="margin-top:.6rem"><div class="kicker">${esc(no.nome)} · CTN, ${esc(no.art)}</div><p style="margin:.3rem 0 0">${esc(no.txt)}</p></div>

    <h3 style="margin-top:1.2rem">Principal ou acessória? <span class="small muted num">(${acertos} de ${CASOS_OBRIG.length})</span></h3>
    <p class="small muted">Preveja pelo verbo: pagar (tributo ou multa) ou fazer, não fazer e tolerar?</p>
    <ol class="clean casos">${CASOS_OBRIG.map((c, i) => { const r = O.resp[i]; const ok = r === c.certo; return `<li id="ob-${i}" tabindex="-1"><p style="margin:0 0 .35rem">${esc(c.texto)}</p>
      <div class="chips siglas duas-op" role="group" aria-label="Tipo da obrigação ${i + 1}">${[['principal', 'Principal'], ['acessoria', 'Acessória']].map(([k, n]) => `<button class="opt sigla" data-act="obResp" data-i="${i}" data-r="${k}" aria-pressed="${r === k}" style="--c:${k === 'principal' ? '#854d0e' : '#0f766e'}">${n}</button>`).join('')}</div>
      ${r ? `<p class="small ${ok ? 'ok-txt' : 'bad-txt'}" role="status" style="margin:.35rem 0 0">${ok ? '✓ Certo.' : `✗ É ${c.certo === 'principal' ? 'principal' : 'acessória'}.`} ${esc(c.porque)}</p>` : ''}</li>`; }).join('')}</ol>

    <h3 style="margin-top:1.2rem">Essa pessoa deve o tributo?</h3>
    <p class="small muted">Capacidade tributária passiva (art. 126): preveja antes de tocar.</p>
    <ol class="clean casos">${CASOS_CAPAC.map((c, i) => { const r = O.cap[i]; return `<li id="cp-${i}" tabindex="-1"><p style="margin:0 0 .35rem">${esc(c.texto)}</p>
      <div class="chips siglas duas-op" role="group" aria-label="Deve o tributo? Caso ${i + 1}">${[['sim', 'Sim, deve'], ['nao', 'Não deve']].map(([k, n]) => `<button class="opt sigla" data-act="obCap" data-i="${i}" data-r="${k}" aria-pressed="${r === k}" style="--c:var(--accent)">${n}</button>`).join('')}</div>
      ${r ? `<p class="small ${r === 'sim' ? 'ok-txt' : 'bad-txt'}" role="status" style="margin:.35rem 0 0">${r === 'sim' ? '✓ Certo: deve.' : '✗ Deve, sim.'} ${esc(c.porque)}</p>` : ''}</li>`; }).join('')}</ol>
    <p class="small muted" style="margin:.7rem 0 0"><b>Relação com o conceito técnico:</b> cada etapa e cada caso remetem ao artigo do CTN correspondente (texto compilado do Planalto). Simplificação: o lançamento e o crédito tributário, que vêm depois da obrigação, não fazem parte desta aula.</p>
  </section>`;
}

let spr = { seq: [], resp: {} };
function sprintHTML() {
  const S8 = spr; const completa = S8.seq.length === 4; const certa = completa && S8.seq.every((e, i) => e === ORDEM_EVENTOS[i]);
  const ev = (id) => EVENTOS.find((e) => e.id === id);
  const acertos = RESPONSABILIDADES.filter((r, i) => S8.resp[i] === r.certo).length;
  return `<section class="card visual" aria-labelledby="spr-t">
    <div class="kicker">Recurso visual interativo</div>
    <h2 id="spr-t" style="margin:.2rem 0 .4rem;font-size:1.35rem">Monte a Sprint</h2>
    <p class="small"><b>O que está representado:</b> uma Sprint de um mês (o contêiner) e os quatro eventos que acontecem dentro dela. <b>Onde começar:</b> toque nos eventos na ordem em que acontecem. Depois confira o timebox de cada um.</p>
    <div class="chips sprint-op" role="group" aria-label="Eventos disponíveis">${EVENTOS.map((e) => `<button class="opt" data-act="sprAdd" data-e="${e.id}" ${S8.seq.includes(e.id) ? 'disabled aria-disabled="true"' : ''}>${esc(e.nome)}</button>`).join('')}</div>
    <div id="spr-linha" tabindex="-1" class="sprint-caixa" aria-label="Sua Sprint">
      <div class="sprint-rot">Sprint · até 1 mês</div>
      <ol class="clean sprint-linha">${[0, 1, 2, 3].map((i) => { const id = S8.seq[i]; const e = id && ev(id); const ok = completa && id === ORDEM_EVENTOS[i];
        return `<li class="${e ? (completa ? (ok ? 'ok' : 'bad') : 'cheio') : ''}"><span class="n">${i + 1}</span>${e ? `<b>${esc(e.nome)}</b>${completa ? `<span class="tb">${esc(e.timebox)}</span>` : ''}` : '<span class="muted small">—</span>'}</li>`; }).join('')}</ol>
      <div class="sprint-refino small">Refinamento do Product Backlog: contínuo, ao longo da Sprint (não é evento)</div>
    </div>
    ${completa ? `<div class="fb ${certa ? 'ok' : 'bad'}" role="status">${certa ? ICO.ok : ICO.x}<div><b>${certa ? 'Ordem certa!' : 'A ordem não é essa.'}</b> ${certa ? 'Planning inicia, Daily acontece todo dia, Review é o penúltimo evento e Retrospective conclui a Sprint.' : 'Dica: a Planning inicia a Sprint, a Review é o penúltimo evento e a Retrospective a conclui.'}</div></div>
      <ul class="clean eventos-det">${ORDEM_EVENTOS.map((id) => { const e = ev(id); return `<li><b>${esc(e.nome)}</b> <span class="tag">${esc(e.timebox)}</span><br><span class="small">${esc(e.resumo)}</span></li>`; }).join('')}</ul>
      <p class="small muted">Timeboxes máximos para uma Sprint de um mês. Em Sprints mais curtas, os eventos geralmente são mais curtos (a Daily continua com 15 min).</p>` : ''}
    <button class="btn small ghost" data-act="sprLimpar">Recomeçar a Sprint</button>

    <h3 style="margin-top:1.2rem">De quem é a responsabilidade? <span class="small muted num">(${acertos} de ${RESPONSABILIDADES.length})</span></h3>
    <ol class="clean casos">${RESPONSABILIDADES.map((r, i) => { const x = S8.resp[i]; const ok = x === r.certo; return `<li id="rs-${i}" tabindex="-1"><p style="margin:0 0 .35rem">${esc(r.texto)}</p>
      <div class="chips siglas papeis-op" role="group" aria-label="Responsável pela atividade ${i + 1}">${Object.entries(PAPEIS).map(([k, n]) => `<button class="opt sigla" data-act="sprResp" data-i="${i}" data-p="${k}" aria-pressed="${x === k}" style="--c:var(--accent)">${esc(n)}</button>`).join('')}</div>
      ${x ? `<p class="small ${ok ? 'ok-txt' : 'bad-txt'}" role="status" style="margin:.35rem 0 0">${ok ? '✓ Certo.' : `✗ É ${esc(PAPEIS[r.certo])}.`} ${esc(r.porque)}</p>` : ''}</li>`; }).join('')}</ol>
    <p class="small muted" style="margin:.7rem 0 0"><b>Relação com o conceito técnico:</b> a linha do tempo segue a ordem e os timeboxes do Guia do Scrum 2020; as responsabilidades vêm das listas do próprio Guia. Simplificação: a Daily aparece uma vez, mas acontece todos os dias da Sprint.</p>
  </section>`;
}

let gw = { tipo: 'xor', v: { aud: true, doc: true, fis: false }, prev: null, res: null, simb: {} };
function iconeBPMN(id, tam = 44) {
  const s = tam; const c = s / 2;
  const losango = (m) => `<polygon points="${c},3 ${s - 3},${c} ${c},${s - 3} 3,${c}" fill="var(--surface)" stroke="currentColor" stroke-width="2"/>${m}`;
  const m = { xor: `<path d="M${c - 7} ${c - 7}l14 14M${c + 7} ${c - 7}l-14 14" stroke="currentColor" stroke-width="3"/>`, and: `<path d="M${c} ${c - 9}v18M${c - 9} ${c}h18" stroke="currentColor" stroke-width="3"/>`, or: `<circle cx="${c}" cy="${c}" r="7" fill="none" stroke="currentColor" stroke-width="3"/>` };
  const corpo = { ini: `<circle cx="${c}" cy="${c}" r="${c - 5}" fill="var(--surface)" stroke="currentColor" stroke-width="1.5"/>`, int: `<circle cx="${c}" cy="${c}" r="${c - 4}" fill="var(--surface)" stroke="currentColor" stroke-width="1.3"/><circle cx="${c}" cy="${c}" r="${c - 8}" fill="none" stroke="currentColor" stroke-width="1.3"/>`, fim: `<circle cx="${c}" cy="${c}" r="${c - 6}" fill="var(--surface)" stroke="currentColor" stroke-width="4.5"/>`, ati: `<rect x="2" y="${c - 13}" width="${s - 4}" height="26" rx="7" fill="var(--surface)" stroke="currentColor" stroke-width="2"/>`, xor: losango(m.xor), and: losango(m.and), or: losango(m.or) }[id];
  return `<svg viewBox="0 0 ${s} ${s}" width="${s}" height="${s}" aria-hidden="true">${corpo}</svg>`;
}
function gatewaysHTML() {
  const G = gw; const g = GATEWAYS[G.tipo]; const ativas = G.res ? new Set(G.res.saidas) : new Set();
  const n = G.res ? G.res.saidas.length : null;
  const ramos = SAIDAS_SIM.map((s, i) => { const y = 8 + i * 58; const on = ativas.has(s.id); const dim = G.res && !on;
    const sub = G.tipo === 'and' ? 'sem condição' : s.cond ? `${i + 1}º · ${s.cond}` : 'fluxo padrão';
    return `<path d="M120 120 L135 ${y + 25} L150 ${y + 25}" fill="none" stroke="${on ? 'var(--ok)' : 'currentColor'}" stroke-width="${on ? 3.5 : 1.5}" opacity="${dim ? .35 : 1}"/>
      <rect x="150" y="${y}" width="176" height="50" rx="8" fill="${on ? 'var(--ok-soft)' : 'var(--surface)'}" stroke="${on ? 'var(--ok)' : 'currentColor'}" stroke-width="${on ? 2.5 : 1.3}" opacity="${dim ? .5 : 1}"/>
      <text x="${on ? 172 : 160}" y="${y + 21}" font-size="12.5" fill="currentColor" font-weight="700" opacity="${dim ? .6 : 1}">${esc(s.rotulo)}</text>
      <text x="${on ? 172 : 160}" y="${y + 38}" font-size="10.5" fill="currentColor" opacity="${dim ? .5 : .8}">${esc(sub)}</text>
      ${on ? `<circle cx="161" cy="${y + 25}" r="6" fill="var(--chama)"/>` : ''}`; }).join('');
  const marca = { xor: '<path d="M88 108l24 24M112 108l-24 24" stroke="currentColor" stroke-width="4"/>', and: '<path d="M100 104v32M84 120h32" stroke="currentColor" stroke-width="4"/>', or: '<circle cx="100" cy="120" r="11" fill="none" stroke="currentColor" stroke-width="4"/>' }[G.tipo];
  const certosSb = SIMBOLOS.filter((sb, i) => G.simb[i] === sb.id).length;
  return `<section class="card visual" aria-labelledby="gw-t">
    <div class="kicker">Recurso visual interativo</div>
    <h2 id="gw-t" tabindex="-1" style="margin:.2rem 0 .4rem;font-size:1.35rem">Simulador de gateways</h2>
    <p class="small"><b>O que está representado:</b> um pedido de restituição que chega a um gateway com três saídas condicionais (avaliadas na ordem 1, 2, 3) e um fluxo padrão. A bolinha laranja é a ficha. <b>Onde começar:</b> escolha o tipo de gateway, marque quais condições são verdadeiras, preveja quantas saídas recebem ficha e toque em “Enviar ficha”.</p>
    <div class="seg" role="group" aria-label="Tipo de gateway">${Object.entries(GATEWAYS).map(([k, x]) => `<button data-act="gwTipo" data-t="${k}" aria-pressed="${G.tipo === k}">${x.marca} · ${esc(x.nome.split(' ')[0])}</button>`).join('')}</div>
    <fieldset class="gw-conds"><legend class="small"><b>Condições deste pedido</b>${G.tipo === 'and' ? ' <span class="muted">(o paralelo ignora condições)</span>' : ''}</legend>
      ${SAIDAS_SIM.filter((s) => s.cond).map((s) => `<label class="gw-cond" id="gwc-${s.id}"><input type="checkbox" data-change="gwCond" data-c="${s.id}" ${G.v[s.id] ? 'checked' : ''}> ${esc(s.cond)}</label>`).join('')}</fieldset>
    <svg class="bpmn" viewBox="0 0 330 240" role="img" aria-label="Diagrama: início, gateway ${esc(g.nome)} e quatro atividades${G.res ? `; ficha em: ${G.res.saidas.map((id) => SAIDAS_SIM.find((s) => s.id === id).rotulo).join(', ')}` : ''}">
      <circle cx="20" cy="120" r="14" fill="var(--surface)" stroke="currentColor" stroke-width="1.5"/><text x="20" y="148" font-size="10" text-anchor="middle" fill="currentColor">início</text>
      <path d="M34 120 H74" stroke="currentColor" stroke-width="1.5"/>
      <polygon points="100,94 126,120 100,146 74,120" fill="var(--surface)" stroke="currentColor" stroke-width="2"/>${marca}${ramos}
    </svg>
    <div id="gw-prev" tabindex="-1" class="row" style="gap:.4rem;flex-wrap:wrap;align-items:center"><span class="small"><b>Preveja:</b> quantas saídas recebem ficha?</span>${[1, 2, 3, 4].map((k) => `<button class="opt" data-act="gwPrev" data-n="${k}" aria-pressed="${G.prev === k}">${k}</button>`).join('')}</div>
    <button class="btn primary block" data-act="gwEnviar" style="margin-top:.6rem">Enviar ficha</button>
    <div id="gw-res" tabindex="-1">${G.res ? `<div class="fb ${G.prev == null || G.prev === n ? 'ok' : 'bad'}" role="status">${ICO.info}<div><b>${n} ${n === 1 ? 'saída recebeu' : 'saídas receberam'} ficha${G.prev != null ? (G.prev === n ? ' — previsão certa' : ` — você previu ${G.prev}`) : ''}.</b> ${esc(g.regra)} ${esc(g.juncao)}</div></div>` : ''}</div>

    <h3 style="margin-top:1.2rem">Reconheça o símbolo <span class="small muted num">(${certosSb} de ${SIMBOLOS.length})</span></h3>
    <ol class="clean simbolos">${SIMBOLOS.map((sb, i) => { const r = G.simb[i]; const ok = r === sb.id; return `<li id="sb-${i}" tabindex="-1"><span class="ic-bpmn">${iconeBPMN(sb.id)}</span><div style="flex:1;min-width:0">
      <div class="chips siglas simb-op">${SIMBOLOS.map((o) => `<button class="opt sigla" data-act="gwSimb" data-i="${i}" data-s="${o.id}" aria-pressed="${r === o.id}" style="--c:var(--accent)">${esc(o.nome.replace('Evento de ', '').replace('Evento ', '').replace('Gateway ', '').replace(' (tarefa)', ''))}</button>`).join('')}</div>
      ${r ? `<p class="small ${ok ? 'ok-txt' : 'bad-txt'}" role="status" style="margin:.3rem 0 0">${ok ? '✓' : `✗ É: ${esc(sb.nome)}.`} ${esc(sb.desc)}</p>` : ''}</div></li>`; }).join('')}</ol>
    <p class="small muted" style="margin:.7rem 0 0"><b>Relação com o conceito técnico:</b> o simulador aplica as regras das Tabelas 13.2 e 13.3 e da seção 10.6.4 da BPMN 2.0.2. Simplificação: aparecem só a divisão e os três gateways mais cobrados; a especificação também tem o gateway complexo e o baseado em eventos.</p>
  </section>`;
}

let enc = { nivel: 0, modo: 'envio', resp: {} };
function camadasHTML() {
  const E = enc; const n = E.nivel; // n = quantas camadas abaixo da aplicação já agiram (0..3)
  const envolve = (k) => { // monta caixas aninhadas: camada k (0 = aplicação) até n
    if (k === 0) return `<div class="env-box" style="--c:${CAMADAS[0].cor}"><span class="env-cab">${esc(CAMADAS[0].cab)}</span><span class="env-uni">dados</span></div>`;
    return `<div class="env-box" style="--c:${CAMADAS[k].cor}"><span class="env-cab">${esc(CAMADAS[k].cab)}</span>${envolve(k - 1)}<span class="env-uni">${esc(CAMADAS[k].unidade)}</span></div>`;
  };
  const atual = CAMADAS[n];
  const acertos = PROTOCOLOS.filter((p, i) => E.resp[i] === p.certo).length;
  const nota = E.modo === 'envio'
    ? (n === 0 ? 'A aplicação criou os dados (uma requisição HTTP). Toque em “Descer” para passar à camada de transporte.' : `A camada de ${atual.nome.toLowerCase()} acrescentou o seu cabeçalho. Agora a unidade se chama: ${atual.unidade}.`)
    : (n === 3 ? 'O quadro chegou ao servidor. Toque em “Subir” para retirar o primeiro cabeçalho.' : n === 0 ? 'Todos os cabeçalhos foram retirados: a aplicação do servidor lê a requisição HTTP.' : `A camada de ${CAMADAS[n + 1].nome.toLowerCase()} retirou o seu cabeçalho e entregou o conteúdo à camada de ${atual.nome.toLowerCase()}.`);
  return `<section class="card visual" aria-labelledby="enc-t">
    <div class="kicker">Recurso visual interativo</div>
    <h2 id="enc-t" tabindex="-1" style="margin:.2rem 0 .4rem;font-size:1.35rem">Encapsulamento camada por camada</h2>
    <p class="small"><b>O que está representado:</b> as quatro camadas do TCP/IP e a unidade de dados que passa entre elas. Cada cor é o cabeçalho de uma camada. <b>Onde começar:</b> no modo Envio, preveja qual cabeçalho entra a seguir e toque em “Descer”. Depois experimente o modo Recebimento.</p>
    <div class="seg" role="group" aria-label="Modo">${[['envio', 'Envio (encapsular)'], ['receb', 'Recebimento (desencapsular)']].map(([m, t]) => `<button data-act="encModo" data-m="${m}" aria-pressed="${E.modo === m}">${t}</button>`).join('')}</div>
    <div class="enc-grid">
      <ol class="clean pilha" aria-label="Camadas">${CAMADAS.map((c, i) => `<li class="${i === n ? 'atual' : ''} ${i <= n ? 'ativa' : ''}" style="--c:${c.cor}"><b>${esc(c.nome)}</b><span class="small">${esc(c.unidade)}</span></li>`).join('')}</ol>
      <div class="envelope" aria-label="Unidade de dados atual">${envolve(n)}</div>
    </div>
    <p class="exe-nota" id="enc-nota" tabindex="-1" role="status"><b>${esc(atual.nome)}:</b> ${esc(nota)}</p>
    <p class="small muted" style="margin:0 0 .5rem">${esc(atual.desc)}</p>
    <div class="row" style="gap:.4rem">${E.modo === 'envio'
      ? `<button class="btn small" data-act="encPasso" data-d="-1" ${n === 0 ? 'disabled' : ''}>← Voltar</button><button class="btn small primary" data-act="encPasso" data-d="1" ${n === 3 ? 'disabled' : ''}>Descer uma camada ↓</button>`
      : `<button class="btn small" data-act="encPasso" data-d="1" ${n === 3 ? 'disabled' : ''}>← Voltar</button><button class="btn small primary" data-act="encPasso" data-d="-1" ${n === 0 ? 'disabled' : ''}>Subir uma camada ↑</button>`}</div>

    <h3 style="margin-top:1.2rem">Em que camada fica? <span class="small muted num">(${acertos} de ${PROTOCOLOS.length} certos)</span></h3>
    <ol class="clean casos">${PROTOCOLOS.map((p, i) => { const r = E.resp[i]; const ok = r === p.certo; return `<li id="pr-${i}" tabindex="-1"><p style="margin:0 0 .35rem"><b>${esc(p.nome)}</b></p>
      <div class="chips siglas camadas-op" role="group" aria-label="Camada do ${esc(p.nome)}">${CAMADAS.map((c) => `<button class="opt sigla" data-act="encResp" data-i="${i}" data-c="${c.id}" aria-pressed="${r === c.id}" style="--c:${c.cor}">${esc(c.nome)}</button>`).join('')}</div>
      ${r ? `<p class="small ${ok ? 'ok-txt' : 'bad-txt'}" role="status" style="margin:.35rem 0 0">${ok ? '✓ Certo.' : `✗ Fica na camada de ${esc(CAMADAS.find((c) => c.id === p.certo).nome.toLowerCase())}.`} ${esc(p.dica)}</p>` : ''}</li>`; }).join('')}</ol>
    <p class="small muted" style="margin:.7rem 0 0"><b>Relação com o conceito técnico:</b> o envelope reproduz a terminologia do RFC 1122 (segmento dentro de datagrama, dentro de quadro). Simplificação: na rede real, dados grandes viram vários segmentos, o quadro é trocado a cada rede atravessada, e os endereços usados aqui são de exemplo.</p>
  </section>`;
}

let exe = { prog: 0, passo: -1, prev: {} };
function executorHTML() {
  const pr = PROGRAMAS[exe.prog]; const p = exe.passo >= 0 ? pr.passos[exe.passo] : null; const prev = exe.prev[exe.prog];
  const nomes = p ? Object.keys(p.vars) : Object.keys(pr.passos[0].vars);
  return `<section class="card visual" aria-labelledby="exe-t">
    <div class="kicker">Recurso visual interativo</div>
    <h2 id="exe-t" tabindex="-1" style="margin:.2rem 0 .4rem;font-size:1.35rem">Executor passo a passo</h2>
    <p class="small"><b>O que está representado:</b> um programa curto, a linha que acabou de rodar (destacada), o valor de cada variável e o que já foi impresso. <b>Onde começar:</b> escolha um programa, responda a previsão e avance um passo de cada vez, conferindo seu teste de mesa.</p>
    <div class="chips progs" role="group" aria-label="Programa">${PROGRAMAS.map((x, i) => `<button class="opt" data-act="exProg" data-p="${i}" aria-pressed="${exe.prog === i}">${esc(x.titulo)}</button>`).join('')}</div>
    <div class="previsao card flat"><b>${esc(pr.previsao.pergunta)}</b>
      <div class="row" style="gap:.4rem;flex-wrap:wrap;margin-top:.4rem">${pr.previsao.opcoes.map((o, i) => `<button class="opt" data-act="exPrev" data-o="${i}" aria-pressed="${prev === i}">${esc(o)}</button>`).join('')}</div>
      ${prev != null ? `<p class="small ${prev === pr.previsao.certa ? 'ok-txt' : 'bad-txt'}" role="status" style="margin:.4rem 0 0">${prev === pr.previsao.certa ? '✓ Boa previsão. Agora confira passo a passo.' : '✗ Não é essa. Execute passo a passo para descobrir por quê.'}</p>` : ''}</div>
    <div class="exec-grid">
      <ol class="codigo" aria-label="Código">${pr.linhas.map((l, i) => `<li class="${p && p.linha === i ? 'atual' : ''}"><span class="ln" aria-hidden="true">${i + 1}</span><code>${esc(l)}</code>${p && p.linha === i ? '<span class="sr-only"> (linha executada)</span>' : ''}</li>`).join('')}</ol>
      <div><table class="tv vars"><caption class="small muted" style="caption-side:top;text-align:left">Variáveis</caption><tbody>${nomes.map((n) => `<tr><th scope="row"><code>${esc(n)}</code></th><td>${p ? esc(String(p.vars[n])) : '—'}</td></tr>`).join('')}</tbody></table>
        <p class="small muted" style="margin:.5rem 0 .2rem">Saída (print)</p><pre class="console" aria-live="polite">${p && p.saida.length ? esc(p.saida.join('\n')) : ' '}</pre></div>
    </div>
    <p class="exe-nota" id="exe-nota" tabindex="-1" role="status">${p ? `<b>Passo ${exe.passo + 1} de ${pr.passos.length}:</b> ${esc(p.nota)}` : 'Toque em “Próximo passo” para executar a primeira linha.'}</p>
    <div class="row" style="gap:.4rem;flex-wrap:wrap"><button class="btn small" data-act="exPasso" data-d="-1" ${exe.passo < 0 ? 'disabled' : ''}>← Voltar</button><button class="btn small primary" data-act="exPasso" data-d="1" ${exe.passo >= pr.passos.length - 1 ? 'disabled' : ''}>Próximo passo →</button><button class="btn small" data-act="exPasso" data-d="fim">Ir ao fim</button><button class="btn small ghost" data-act="exPasso" data-d="ini">Reiniciar</button></div>
    <p class="small muted" style="margin:.7rem 0 0"><b>Relação com o conceito técnico:</b> é exatamente o teste de mesa. Os programas são fixos e simulados pelo app (nada do que você digita é executado). Compare os dois Fibonacci: a única diferença é a atribuição múltipla.</p>
  </section>`;
}

let labCobit = { dom: null, resp: {} };
function cobitHTML() {
  const L = labCobit; const d = L.dom && DOMINIOS[L.dom];
  const acertos = ATIVIDADES.filter((a, i) => L.resp[i] === a.certo).length; const feitos = Object.keys(L.resp).length;
  const caixa = (k) => `<button class="dom-box ${k.toLowerCase()} ${L.dom === k ? 'sel' : ''}" data-act="cobDom" data-d="${k}" aria-pressed="${L.dom === k}" style="--c:${DOMINIOS[k].cor}"><b>${k}</b><span>${esc(DOMINIOS[k].nome)}</span></button>`;
  return `<section class="card visual" aria-labelledby="cob-t">
    <div class="kicker">Recurso visual interativo</div>
    <h2 id="cob-t" style="margin:.2rem 0 .4rem;font-size:1.35rem">Mapa do COBIT 2019</h2>
    <p class="small"><b>O que está representado:</b> os cinco domínios na mesma disposição do modelo da ISACA. A faixa de cima é a governança; o bloco de baixo é a gestão. <b>Onde começar:</b> toque em um domínio para ver o que ele faz e exemplos de objetivos.</p>
    <div class="cobit-mapa">
      <div class="faixa-gov"><span class="rot-camada">Governança</span>${caixa('EDM')}</div>
      <div class="bloco-gest"><span class="rot-camada">Gestão</span>
        <div class="gest-grid"><div class="gest-col">${caixa('APO')}${caixa('BAI')}${caixa('DSS')}</div>${caixa('MEA')}</div></div>
    </div>
    <div id="cob-det" tabindex="-1">${d ? `<div class="card flat" style="border-left:6px solid ${d.cor};margin-top:.7rem"><div class="kicker">${L.dom} · ${esc(d.en)} · ${d.tipo === 'governanca' ? 'GOVERNANÇA' : 'GESTÃO'}</div><p style="margin:.3rem 0">${esc(d.desc)}</p><ul class="small" style="margin:0">${d.ex.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}</div>

    <h3 style="margin-top:1.2rem">Em que domínio fica? <span class="small muted num">(${acertos} de ${ATIVIDADES.length} certas)</span></h3>
    <p class="small muted">Preveja antes de tocar: quem faz a atividade e em que fase do ciclo (planejar, implantar, operar, medir ou decidir rumos)?</p>
    <ol class="clean casos">${ATIVIDADES.map((a, i) => {
      const r = L.resp[i]; const ok = r === a.certo;
      return `<li id="at-${i}" tabindex="-1"><p style="margin:0 0 .4rem">${esc(a.texto)}</p>
        <div class="chips siglas" role="group" aria-label="Domínio da atividade ${i + 1}">${Object.keys(DOMINIOS).map((k) => `<button class="opt sigla" data-act="cobResp" data-i="${i}" data-d="${k}" aria-pressed="${r === k}" style="--c:${DOMINIOS[k].cor}" title="${esc(DOMINIOS[k].nome)}">${k}</button>`).join('')}</div>
        ${r ? `<p class="small ${ok ? 'ok-txt' : 'bad-txt'}" role="status" style="margin:.4rem 0 0">${ok ? '✓ Certo' : `✗ É ${a.certo}`} · ${esc(a.obj)}. ${esc(a.porque)}</p>` : ''}</li>`;
    }).join('')}</ol>
    ${feitos === ATIVIDADES.length ? `<p class="info-box small">${acertos === ATIVIDADES.length ? 'Todas certas! Você separou governança e gestão e encaixou cada atividade no ciclo.' : `Você acertou ${acertos} de ${ATIVIDADES.length}. Revise as marcadas com ✗ tocando no domínio correto no mapa acima.`}</p>` : ''}
    <p class="small muted" style="margin:.7rem 0 0"><b>Relação com o conceito técnico:</b> o mapa reproduz a organização dos 40 objetivos em domínios. Simplificação: aqui aparecem só alguns objetivos de exemplo; numa organização real, várias atividades envolvem mais de um objetivo ao mesmo tempo.</p>
  </section>`;
}

const cuboInicial = () => ({ nivel: 'trimestre', linhas: 'tempo', tributo: null, dice: false, ultima: null, feitos: {} });
let cubo = cuboInicial();
const OPS_CUBO = {
  drill: { nome: 'Drill-down', txt: 'Desceu na hierarquia do tempo (trimestre → mês): mais detalhe, mesmos totais.' },
  rollup: { nome: 'Roll-up', txt: 'Subiu na hierarquia do tempo (mês → trimestre): os meses foram somados em trimestres.' },
  sliceICMS: { nome: 'Slice (ICMS)', txt: 'Fixou Tributo = ICMS. O cubo perdeu a dimensão tributo: sobrou a fatia Tempo × Região.' },
  sliceIPVA: { nome: 'Slice (IPVA)', txt: 'Fixou Tributo = IPVA. Repare como o IPVA se concentra no início do ano.' },
  dice: { nome: 'Dice', txt: 'Filtrou duas dimensões ao mesmo tempo: Tempo = 1º trimestre e Região = Capital. É um subcubo menor.' },
  pivot: { nome: 'Pivot', txt: 'Girou os eixos: o que estava nas linhas foi para as colunas. Os números não mudam.' },
  reset: { nome: 'Recomeçar', txt: 'Voltou à visão inicial: trimestres × regiões, todos os tributos somados.' },
};
function aplicarOpCubo(op) {
  const c = cubo;
  if (op === 'drill') c.nivel = 'mes';
  if (op === 'rollup') c.nivel = 'trimestre';
  if (op === 'sliceICMS') c.tributo = 'ICMS';
  if (op === 'sliceIPVA') c.tributo = 'IPVA';
  if (op === 'dice') c.dice = true;
  if (op === 'pivot') c.linhas = c.linhas === 'tempo' ? 'regiao' : 'tempo';
  if (op === 'reset') { const f = c.feitos; cubo = { ...cuboInicial(), feitos: f, ultima: 'reset' }; return; }
  c.ultima = op;
  if (c.nivel === 'mes') c.feitos.mes = true;
  if (c.tributo === 'ICMS') c.feitos.icms = true;
  if (c.linhas === 'regiao') c.feitos.girar = true;
  if (c.dice) c.feitos.dice = true;
}
function cuboHTML() {
  const c = cubo;
  const tempos = (c.nivel === 'mes' ? MESES : ['1º tri', '2º tri']).filter((t) => !c.dice || (c.nivel === 'mes' ? TRIMESTRE_DO_MES[t] === '1º tri' : t === '1º tri'));
  const regioes = REGIOES.filter((r) => !c.dice || r === 'Capital');
  const soma = (t, r) => FATOS.filter((f) => (c.nivel === 'mes' ? f.mes === t : f.trimestre === t) && f.regiao === r && (!c.tributo || f.tributo === c.tributo)).reduce((a, f) => a + f.valor, 0);
  const [L, C] = c.linhas === 'tempo' ? [tempos, regioes] : [regioes, tempos];
  const cel = (l, co) => (c.linhas === 'tempo' ? soma(l, co) : soma(co, l));
  const fmt = (n) => n.toLocaleString('pt-BR');
  const nomeTempo = c.nivel === 'mes' ? 'mes' : 'trimestre';
  const where = [c.tributo ? `tributo = '${c.tributo}'` : null, c.dice ? "trimestre = '1º tri'" : null, c.dice ? "regiao = 'Capital'" : null].filter(Boolean);
  const sql = `SELECT ${nomeTempo}, regiao, SUM(valor)\nFROM fato_arrecadacao${where.length ? `\nWHERE ${where.join(' AND ')}` : ''}\nGROUP BY ${nomeTempo}, regiao;`;
  const btn = (op, des = false) => `<button class="btn small ${c.ultima === op ? 'primary' : ''}" data-act="cuboOp" data-op="${op}" ${des ? 'disabled' : ''}>${OPS_CUBO[op].nome}</button>`;
  const total = L.reduce((a, l) => a + C.reduce((b, co) => b + cel(l, co), 0), 0);
  return `<section class="card visual" aria-labelledby="cubo-t">
    <div class="kicker">Recurso visual interativo</div>
    <h2 id="cubo-t" tabindex="-1" style="margin:.2rem 0 .4rem;font-size:1.35rem">Cubo de arrecadação</h2>
    <p class="small"><b>O que está representado:</b> um cubo com três dimensões (Tempo, Região e Tributo) e um fato (valor arrecadado, em R$ milhões, <b>dados fictícios</b>). <b>Onde começar:</b> antes de tocar numa operação, preveja como a tabela vai mudar (mais linhas? menos? os números trocam de lugar?).</p>
    <div class="cubo-eixos" aria-label="Dimensões em uso">
      <span class="eixo t">Tempo: ${c.nivel === 'mes' ? 'mês' : 'trimestre'}${c.dice ? ' (só 1º tri)' : ''}</span>
      <span class="eixo r">Região${c.dice ? ': só Capital' : ''}</span>
      <span class="eixo tr">Tributo: ${c.tributo ? `só ${c.tributo} (slice)` : 'todos, somados'}</span>
    </div>
    <div class="table-wrap"><table class="tv cubo"><caption class="small muted" style="caption-side:top;text-align:left">Linhas: ${c.linhas === 'tempo' ? 'tempo' : 'região'} · Colunas: ${c.linhas === 'tempo' ? 'região' : 'tempo'}</caption>
      <thead><tr><th scope="col"></th>${C.map((co) => `<th scope="col">${esc(co)}</th>`).join('')}</tr></thead>
      <tbody>${L.map((l) => `<tr><th scope="row">${esc(l)}</th>${C.map((co) => `<td class="num">${fmt(cel(l, co))}</td>`).join('')}</tr>`).join('')}</tbody>
      <tfoot><tr><th scope="row">Total</th><td class="num" colspan="${C.length}">${fmt(total)}</td></tr></tfoot></table></div>
    <div class="ops-cubo" role="group" aria-label="Operações OLAP">${btn('drill', c.nivel === 'mes')}${btn('rollup', c.nivel === 'trimestre')}${btn('sliceICMS', c.tributo === 'ICMS')}${btn('sliceIPVA', c.tributo === 'IPVA')}${btn('dice', c.dice)}${btn('pivot')}${btn('reset')}</div>
    ${c.ultima ? `<div class="fb ok" role="status">${ICO.info}<div><b>${esc(OPS_CUBO[c.ultima].nome)}.</b> ${esc(OPS_CUBO[c.ultima].txt)}</div></div>` : ''}
    <details style="margin-top:.6rem"><summary class="small"><b>Ver a consulta equivalente em SQL (ROLAP)</b></summary><pre><code>${esc(sql.replace(/\\n/g, '\n'))}</code></pre><p class="small muted" style="margin:0">Roll-up e drill-down mudam o GROUP BY; slice e dice acrescentam condições no WHERE; pivot só muda a apresentação.</p></details>
    <h3 style="margin-top:1rem">Desafios do cubo <span class="small muted num">(${DESAFIOS_CUBO.filter((d) => c.feitos[d.id]).length} de ${DESAFIOS_CUBO.length})</span></h3>
    <ul class="clean desafios-cubo">${DESAFIOS_CUBO.map((d) => `<li class="${c.feitos[d.id] ? 'ok' : ''}"><span class="bolinha" aria-hidden="true">${c.feitos[d.id] ? ICO.check : ''}</span><span>${esc(d.texto)}${c.feitos[d.id] ? '' : ` <span class="small muted">Dica: ${esc(d.dica)}</span>`}</span><span class="sr-only">${c.feitos[d.id] ? ' (feito)' : ' (a fazer)'}</span></li>`).join('')}</ul>
    <p class="small muted" style="margin:.7rem 0 0"><b>Relação com o conceito técnico:</b> cada botão aplica uma operação OLAP ao mesmo conjunto de fatos. Simplificação: o cubo tem só 3 dimensões e 6 meses; cubos reais têm muitas dimensões e hierarquias mais longas.</p>
  </section>`;
}

let estadoAula = {}; // por aula: { expl, ex, pistas: {qid: n}, revelar: {i: true}, camada }
function viewAula(id) {
  const a = aulaPorId(id);
  if (!a) return '<h1>Aula não encontrada</h1><a class="btn" href="#/trilha">Voltar</a>';
  if (licaoAberta !== id) { st.abrirLicao(S, id, new Date().toISOString()); licaoAberta = id; salvar(); visualAula = { op: 'se', p: true, q: false, previsao: null, comparar: false }; remedio = { passo: 0, resultado: null, caminho: [], casos: {} }; labCrase = { resp: {}, teste: {} }; labChaves = { obj: 'sigilo', chave: null, acertos: {} }; cubo = cuboInicial(); labCobit = { dom: null, resp: {} }; exe = { prog: 0, passo: -1, prev: {} }; enc = { nivel: 0, modo: 'envio', resp: {} }; gw = { tipo: 'xor', v: { aud: true, doc: true, fis: false }, prev: null, res: null, simb: {} }; spr = { seq: [], resp: {} }; obr = { no: 'fg', resp: {}, cap: {} }; ant = { trib: 'icms', pub: '2026-12-20', prev: null, calc: false }; itc = { tipo: 'imovel', evento: 'heranca', ufBem: 'PE', ufFalecido: 'BA', ufInventario: 'SP', ufDoador: 'MG', exterior: false, prev: null, ver: false, cobra: {} }; perm = { bits: deOctal('777'), tipo: '-', feitos: {}, erro: '' }; labEst = a.lab ? estadoLab(a.lab) : null; }
  if (a.lab && !labEst) labEst = estadoLab(a.lab);
  const ea = (estadoAula[id] = estadoAula[id] || { expl: -1, ex: -1, pistas: {}, revelar: {}, camada: 'zero' });
  const reg = S.licoes[id];
  const rerender = (alvo) => { focarApos = alvo; render(); };

  const video = videoDaAula(a.id);
  ctl.assistir = () => { ea.video = true; rerender('video-aula'); };
  ctl.camada = (el) => { ea.camada = el.dataset.c; rerender('camadas'); };
  ctl.outroJeito = () => { ea.expl = (ea.expl + 1) % a.explicacoesAlternativas.length; rerender('outro-jeito'); };
  ctl.exemplo = () => { ea.ex = (ea.ex + 1) % a.exemplos.length; rerender('exemplo-extra'); };
  ctl.passoAPasso = () => { document.getElementById('resolvido').open = true; document.getElementById('resolvido').scrollIntoView({ block: 'start' }); };
  ctl.pista = (el) => { const qid = el.dataset.q; ea.pistas[qid] = Math.min((ea.pistas[qid] || 0) + 1, questao(qid).pistas.length); reg.pistas = (reg.pistas || 0) + 1; salvar(); rerender(`pistas-${qid}`); };
  ctl.revelar = (el) => { ea.revelar[el.dataset.i] = true; rerender(`rev-${el.dataset.i}`); };
  ctl.visOp = (el) => { visualAula = { ...visualAula, op: el.dataset.op, previsao: null, comparar: false }; rerender('vis-t'); };
  ctl.visToggle = (el) => { visualAula[el.dataset.k] = !visualAula[el.dataset.k]; visualAula.previsao = null; rerender('vis-t'); };
  ctl.visPrever = (el) => { visualAula.previsao = el.dataset.r === '1'; rerender('vis-t'); };
  ctl.visReset = () => { visualAula.previsao = null; rerender('vis-t'); };
  ctl.visComparar = () => { visualAula.comparar = !visualAula.comparar; rerender('vis-t'); };
  ctl.triSim = () => { const t = TRIAGEM[remedio.passo]; remedio.caminho.push([remedio.passo, true]); remedio.resultado = t.sim; rerender('tri-t'); };
  ctl.triNao = () => { remedio.caminho.push([remedio.passo, false]); if (remedio.passo + 1 >= TRIAGEM.length) remedio.resultado = 'nenhum'; else remedio.passo += 1; rerender('tri-t'); };
  ctl.triReset = () => { remedio.passo = 0; remedio.resultado = null; remedio.caminho = []; rerender('tri-t'); };
  ctl.pmBit = (el) => { perm.bits[el.dataset.b] = el.checked; perm.erro = ''; marcarDesafios(); rerender(`pm-${el.dataset.b}`); };
  ctl.pmOct = (el) => { const b = deOctal(el.value); if (!b) { perm.erro = 'Use de 1 a 4 dígitos de 0 a 7.'; rerender('pm-oct'); return; } perm.bits = b; perm.erro = ''; marcarDesafios(); rerender('pm-oct'); };
  ctl.pmTipo = (el) => { perm.tipo = el.value; rerender('pm-tipo'); };
  ctl.itcSet = (el) => { const k = el.dataset.k; itc[k] = el.type === 'checkbox' ? el.checked : el.value; itc.ver = false; itc.prev = null; rerender('itc-res'); };
  ctl.itcPrev = (el) => { itc.prev = el.dataset.uf; rerender('itc-prev'); };
  ctl.itcVer = () => { itc.ver = true; rerender('itc-res'); };
  ctl.itcCobra = (el) => { itc.cobra[el.dataset.i] = el.dataset.e; rerender(`qc-${el.dataset.i}`); };
  ctl.antTrib = (el) => { ant.trib = el.value; ant.calc = false; ant.prev = null; rerender('ant-res'); };
  ctl.antPub = (el) => { if (/^\d{4}-\d{2}-\d{2}$/.test(el.value)) { ant.pub = el.value; ant.calc = false; ant.prev = null; rerender('ant-res'); } };
  ctl.antPrev = (el) => { ant.prev = el.dataset.p; rerender('ant-prev'); };
  ctl.antCalc = () => { ant.calc = true; rerender('ant-res'); };
  ctl.obNo = (el) => { obr.no = el.dataset.n; rerender('ob-det'); };
  ctl.obResp = (el) => { obr.resp[el.dataset.i] = el.dataset.r; rerender(`ob-${el.dataset.i}`); };
  ctl.obCap = (el) => { obr.cap[el.dataset.i] = el.dataset.r; rerender(`cp-${el.dataset.i}`); };
  ctl.sprAdd = (el) => { if (!spr.seq.includes(el.dataset.e) && spr.seq.length < 4) spr.seq.push(el.dataset.e); rerender('spr-linha'); };
  ctl.sprLimpar = () => { spr.seq = []; rerender('spr-linha'); };
  ctl.sprResp = (el) => { spr.resp[el.dataset.i] = el.dataset.p; rerender(`rs-${el.dataset.i}`); };
  ctl.gwTipo = (el) => { gw.tipo = el.dataset.t; gw.res = null; gw.prev = null; rerender('gw-t'); };
  ctl.gwCond = (el) => { gw.v[el.dataset.c] = el.checked; gw.res = null; gw.prev = null; rerender(`gwc-${el.dataset.c}`); };
  ctl.gwPrev = (el) => { gw.prev = Number(el.dataset.n); rerender('gw-prev'); };
  ctl.gwEnviar = () => { gw.res = rotearGateway(gw.tipo, gw.v); rerender('gw-res'); };
  ctl.gwSimb = (el) => { gw.simb[el.dataset.i] = el.dataset.s; rerender(`sb-${el.dataset.i}`); };
  ctl.encPasso = (el) => { const d = Number(el.dataset.d); enc.nivel = Math.max(0, Math.min(3, enc.nivel + d)); rerender('enc-nota'); };
  ctl.encModo = (el) => { enc.modo = el.dataset.m; enc.nivel = enc.modo === 'envio' ? 0 : 3; rerender('enc-t'); };
  ctl.encResp = (el) => { enc.resp[el.dataset.i] = el.dataset.c; rerender(`pr-${el.dataset.i}`); };
  ctl.exProg = (el) => { exe.prog = Number(el.dataset.p); exe.passo = -1; rerender('exe-t'); };
  ctl.exPrev = (el) => { exe.prev[exe.prog] = Number(el.dataset.o); rerender('exe-t'); };
  ctl.exPasso = (el) => { const n = PROGRAMAS[exe.prog].passos.length; const d = el.dataset.d; exe.passo = d === 'fim' ? n - 1 : d === 'ini' ? -1 : Math.max(-1, Math.min(n - 1, exe.passo + Number(d))); rerender('exe-nota'); };
  ctl.cobDom = (el) => { labCobit.dom = el.dataset.d; rerender('cob-det'); };
  ctl.cobResp = (el) => { labCobit.resp[el.dataset.i] = el.dataset.d; rerender(`at-${el.dataset.i}`); };
  ctl.cuboOp = (el) => { aplicarOpCubo(el.dataset.op); rerender('cubo-t'); };
  ctl.chObj = (el) => { labChaves.obj = el.dataset.o; labChaves.chave = null; rerender('ch-t'); };
  ctl.chChave = (el) => { labChaves.chave = el.dataset.k; if (el.dataset.k === OBJETIVOS_CRIPTO[labChaves.obj].certo) labChaves.acertos[labChaves.obj] = true; rerender('ch-t'); };
  ctl.hashIn = (el) => { labChaves.texto = el.value; calcHash(el.value); };
  ctl.hashReset = () => { const ta = document.getElementById('hash-txt'); ta.value = HASH_BASE; labChaves.texto = HASH_BASE; calcHash(HASH_BASE); };
  ctl.craseTeste = (el) => { labCrase.teste[el.dataset.i] = true; rerender(`fr-${el.dataset.i}`); };
  ctl.craseResp = (el) => { labCrase.resp[el.dataset.i] = el.dataset.v; rerender(`fr-${el.dataset.i}`); };
  ctl.labClass = (el) => { const i = +el.dataset.p; const j = +el.dataset.j; labClassificar(labEst, i, j, el.dataset.k); const ok = a.lab[i].itens[j][1] === el.dataset.k; rerender(`lab-${i}-${j}`); celebrar(ok ? 'acerto' : 'erro', ok ? document.querySelector(`#lab-${i}-${j} [aria-pressed="true"]`) : null); };
  ctl.labSeq = (el) => { const i = +el.dataset.p; labSequenciar(labEst, i, +el.dataset.x, a.lab[i].passos.length); rerender(`lab-${i}-seq`); const s = labEst.seq[i] || []; if (s.length === a.lab[i].passos.length) { if (s.every((x, k) => x === k)) { som('estrela'); explodir(document.getElementById(`lab-${i}-seq`), { quantidade: 60 }); } else som('erro'); } else som('clique'); };
  ctl.labSeqLimpar = (el) => { labLimpar(labEst, +el.dataset.p); rerender(`lab-${el.dataset.p}-seq`); };
  ctl.labVal = (el) => { const i = +el.dataset.p; const des = a.lab[i].desafios || []; const antes = des.filter(([, f]) => f(labEst.vals[i])).length; if (labValor(labEst, a.lab[i], i, el.dataset.k, el.type === 'checkbox' ? (el.checked ? 1 : 0) : el.value)) { rerender(`lab-${i}-${el.dataset.k}`); const depois = des.filter(([, f]) => f(labEst.vals[i])).length; if (depois > antes) { som('estrela'); explodir(document.querySelector(`#lab-t-${i}`)?.closest('section')?.querySelector('.desafios-cubo'), { quantidade: 45 }); } } };
  ctl.caso = (el) => { remedio.casos[el.dataset.i] = el.dataset.r; rerender(`caso-${el.dataset.i}`); };
  ctl.explicacao = (el) => { reg.explicacao = el.value; salvar(); };
  ctl.conferirExpl = () => { const txt = document.getElementById('expl')?.value || ''; if (txt.trim().split(/\s+/).length < 8) { toast('Escreva pelo menos uma ou duas frases antes de comparar.'); return; } ea.conferiu = true; document.getElementById('expl-conf').innerHTML = explicacaoConfHTML(a, txt, true); };
  ctl.autoExpl = (el) => { ap.salvarExplicacao(S, a.id, { texto: document.getElementById('expl')?.value || '', autoavaliacao: el.dataset.v, data: hoje() }); salvar(el.dataset.v === 'bem' ? 'Ótimo! Explicação guardada.' : 'Guardado. Releia a definição e a revisão rápida desta aula.'); document.getElementById('expl-conf').innerHTML = explicacaoConfHTML(a, document.getElementById('expl')?.value || '', true); };
  ctl.salvarNota = () => {
    const txt = (reg.explicacao || '').trim();
    if (txt.length < 15) return toast('Escreva pelo menos uma frase antes de salvar.');
    S.notas.push({ id: st.uid('n'), topico: a.topico, explicacao: txt, exemplo: '', regra: '', excecao: '', pergunta: '', criadaEm: new Date().toISOString(), atualizadaEm: new Date().toISOString() });
    salvar('Explicação salva no seu caderno.');
  };
  ctl.responder = (form) => {
    const r = lerResposta(form);
    const tt = st.registrarTentativa(S, r.q, { escolha: r.escolha, confianca: r.confianca, duracaoMs: r.duracaoMs, data: hoje(), quando: new Date().toISOString(), contexto: 'aula' });
    tt.pistas = ea.pistas[r.q.id] || 0;
    reg.respostas = { ...(reg.respostas || {}), [r.q.id]: tt.id };
    salvar(); rerender(`ex-${r.q.id}`);
  };
  ligarCausa();
  const obrig = [a.exercicioAcompanhado, a.exercicioIndependente];
  const feitas = obrig.filter((qid) => reg.respostas?.[qid]);
  ctl.concluir = () => {
    if (feitas.length < obrig.length) return toast('Responda aos dois exercícios antes de concluir.');
    st.concluirLicao(S, { id, skill: a.skill }, hoje(), new Date().toISOString());
    try { sessionStorage.setItem('cde:explodir', id); } catch { /* sem sessionStorage */ }
    salvar('Aula concluída. A primeira revisão fica para amanhã.'); rerender('concluida');
  };
  if (a.visual === 'chaves') ctl.depois = () => calcHash(document.getElementById('hash-txt')?.value ?? HASH_BASE);
  const narracao = audioDaCamada(a, ea.camada);
  ligarTTS(() => [a.situacao, ...a.camadas[ea.camada]], () => narracao);

  const exercicio = (qid, rotulo, sub) => {
    const q = questao(qid); const tid = reg.respostas?.[qid]; const t = tid && S.tentativas.find((x) => x.id === tid);
    const np = ea.pistas[qid] || 0;
    return `<section class="bloco" aria-labelledby="ex-${qid}"><div class="kicker">${rotulo}</div><h2 id="ex-${qid}" class="bloco-t">${sub}</h2>
      ${!t ? `<div id="pistas-${qid}">${q.pistas.slice(0, np).map((p) => `<p class="info-box small">${esc(p)}</p>`).join('')}
        ${np < q.pistas.length ? `<button class="btn small ghost" data-act="pista" data-q="${qid}">Quero uma pista (${np}/${q.pistas.length})</button>` : '<p class="small muted">Você viu todas as pistas.</p>'}</div>` : ''}
      ${questaoHTML(q, { chave: `aula-${qid}`, tentativa: t })}
      ${t ? `<p class="small muted">Pistas usadas: ${t.pistas ?? 0}.</p>` : ''}</section>`;
  };

  ctl.modoFoco = () => { S.ajustes.modoFoco = !S.ajustes.modoFoco; salvar(S.ajustes.modoFoco ? 'Modo foco ligado. Toque de novo ou aperte Esc para sair.' : 'Modo foco desligado.'); render(); };
  return `<div class="sessao-top"><a class="btn small" href="#/trilha/${a.disciplina}">Pausar e sair</a><span class="etapa">Aula · ${esc(disciplina(a.disciplina).nome)}</span>
    <span class="foco-relogio" id="foco-relogio" aria-live="off"></span>
    <button class="btn small ${S.ajustes.modoFoco ? 'primary' : 'ghost'}" data-act="modoFoco" aria-pressed="${S.ajustes.modoFoco ? 'true' : 'false'}" title="Esconde avisos e enfeites, mostra o progresso da leitura e um cronômetro de 25 min">${S.ajustes.modoFoco ? 'Sair do foco' : 'Modo foco'}</button></div>
  <div class="eyebrow">${esc(a.topico)} · aula completa · ≈${a.duracaoMin} min</div>
  <h1 class="titulo-licao">${esc(a.titulo)}</h1>
  <p class="sub">${esc(a.subtitulo)}</p>
  <p class="aviso small">${esc(a.aviso || 'Rascunho em revisão: conferido pelo autor contra a fonte citada no fim da aula; revisão humana pendente.')}</p>
  ${vespera(a.topico) ? `<p style="margin:0 0 1rem"><a class="btn ghost small" href="#/vespera/${a.topico}">📄 Resumo de véspera</a></p>` : ''}

  <section class="card"><div class="eyebrow">Objetivo</div><p style="margin:.2rem 0 0;font-size:1.05rem">${esc(a.objetivo)}</p></section>
  <details class="card"><summary>Pré-requisito: ${esc(a.preRequisitos.map((x) => x.titulo).join(', '))}</summary>${a.preRequisitos.map((x) => `<p class="small" style="margin:.5rem 0 0">${esc(x.texto)}</p>`).join('')}</details>
  <section class="card destaque"><div class="eyebrow">Situação inicial</div><p style="margin:.2rem 0 0">${esc(a.situacao)}</p></section>
  ${cenaDaAula(a.id) ? `<section class="card" aria-labelledby="videoaula-t"><div class="eyebrow">Videoaula interativa</div><h2 id="videoaula-t" class="bloco-t" style="margin-top:.2rem">Assista e responda</h2><p class="small muted" style="margin:.2rem 0 0">O vídeo para e pergunta. Toque na resposta para continuar.</p><div id="videoaula" data-aula="${a.id}"></div></section>` : ''}
  ${video ? `<section class="card" id="video-aula" tabindex="-1" aria-labelledby="video-t"><div class="eyebrow">Vídeo da aula${video.duracao ? ` · ${esc(video.duracao)}` : ''}</div><h2 id="video-t" class="bloco-t" style="margin-top:.2rem">${esc(video.titulo || a.titulo)}</h2>
    ${ea.video ? (navigator.onLine === false ? '<p class="info-box small">Sem internet agora. O vídeo precisa de conexão; o resto da aula funciona normalmente.</p>' : `<div class="video-quadro"><iframe src="https://www.youtube-nocookie.com/embed/${video.youtube}?rel=0" title="${esc(video.titulo || a.titulo)}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`)
      : `<button class="btn primary" data-act="assistir">▶ Assistir ao vídeo</button><p class="small muted" style="margin:.4rem 0 0">O vídeo vem do YouTube e só carrega quando você toca. Precisa de internet.</p>`}</section>` : ''}

  <section class="bloco" id="camadas" tabindex="-1" aria-labelledby="cam-t"><h2 id="cam-t" class="bloco-t">Explicação em três camadas</h2>
    <div class="seg" role="tablist" aria-label="Camadas da explicação">${[['zero', 'Começando do zero'], ['melhor', 'Entendendo melhor'], ['prova', 'Como aparece na prova']].map(([k, t]) => `<button role="tab" data-act="camada" data-c="${k}" aria-selected="${ea.camada === k}" aria-pressed="${ea.camada === k}">${t}</button>`).join('')}</div>
    ${ttsHTML(!!narracao)}
    <div class="texto-licao" role="tabpanel">${a.camadas[ea.camada].map((t) => `<p>${md(t)}</p>`).join('')}</div>
    <div class="acoes-aula" role="group" aria-label="Ajudas">
      <button class="btn small" data-act="outroJeito">Explique de outro jeito</button>
      <button class="btn small" data-act="exemplo">Mostre um exemplo</button>
      <button class="btn small" data-act="passoAPasso">Ver passo a passo</button>
      <a class="btn small" href="#/questoes/praticar?t=${a.topico}">Praticar este conceito</a>
    </div>
    ${ea.expl >= 0 ? `<div class="card flat" id="outro-jeito" tabindex="-1"><div class="eyebrow">Outro jeito (${ea.expl + 1} de ${a.explicacoesAlternativas.length})</div><p style="margin:.2rem 0 0">${md(a.explicacoesAlternativas[ea.expl])}</p></div>` : ''}
    ${ea.ex >= 0 ? `<div class="card flat" id="exemplo-extra" tabindex="-1"><div class="eyebrow">Exemplo (${ea.ex + 1} de ${a.exemplos.length})</div><p style="margin:.2rem 0 0">${md(a.exemplos[ea.ex])}</p></div>` : ''}
  </section>

  <section class="bloco" aria-labelledby="comp-t"><h2 id="comp-t" class="bloco-t">Comparação do dia a dia</h2>
    <p><b>Situação conhecida:</b> ${esc(a.analogia.situacao)} <b>Representa:</b> ${esc(a.analogia.conceito)}</p>
    ${temPonte(a.analogia) ? `<figure class="ponte">${ponteSVG(a.analogia)}${ponteSVG(a.analogia, { estreito: true })}<figcaption class="small muted">Cada número liga o que você já conhece (no dia a dia) ao conceito da matéria.</figcaption></figure>` : ''}
    <details class="ponte-tab"${temPonte(a.analogia) ? '' : ' open'}><summary>Ver como tabela</summary><div class="table-wrap"><table><thead><tr><th scope="col">Na situação</th><th scope="col">Na lógica</th></tr></thead><tbody>${a.analogia.correspondencias.map(([x, y]) => `<tr><td>${esc(x)}</td><td>${esc(y)}</td></tr>`).join('')}</tbody></table></div></details>
    <div class="limites"><b>Onde a comparação falha</b>${esc(a.analogia.limites)}</div>
  </section>

  ${a.visual === 'lab' ? labHTML(a, labEst) : a.visual === 'qual-remedio' ? qualRemedioHTML() : a.visual === 'crase' ? craseHTML() : a.visual === 'chaves' ? chavesHTML() : a.visual === 'cubo' ? cuboHTML() : a.visual === 'cobit' ? cobitHTML() : a.visual === 'executor' ? executorHTML() : a.visual === 'camadas' ? camadasHTML() : a.visual === 'gateways' ? gatewaysHTML() : a.visual === 'sprint' ? sprintHTML() : a.visual === 'obrigacao' ? obrigacaoHTML() : a.visual === 'anterioridade' ? anterioridadeHTML() : a.visual === 'estados' ? estadosHTML() : a.visual === 'permissoes' ? permissoesHTML() : a.visual === 'tabela-verdade' ? tabelaVerdadeHTML() : '<p class="info-box small">Exercício interativo desta aula em produção. Por enquanto, use as questões com pistas e a revisão rápida abaixo.</p>'}

  <section class="card concept"><span class="term">Termo de prova</span><h3>${esc(a.definicao.titulo)}</h3><ul>${a.definicao.itens.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>

  <details class="card" id="resolvido"><summary><b>Exemplo resolvido, passo a passo</b></summary>
    <pre class="text card" style="margin-top:.6rem">${esc(a.exemploResolvido.enunciado)}</pre>
    <ol class="passos">${a.exemploResolvido.passos.map((p) => `<li><p>${md(p)}</p></li>`).join('')}</ol></details>
  ${a.exemploResolvido2 ? `<details class="card" id="resolvido2"><summary><b>Segundo exemplo resolvido</b></summary>
    <pre class="text card" style="margin-top:.6rem">${esc(a.exemploResolvido2.enunciado)}</pre>
    <ol class="passos">${a.exemploResolvido2.passos.map((p) => `<li><p>${md(p)}</p></li>`).join('')}</ol></details>` : ''}

  ${exercicio(a.exercicioAcompanhado, 'Exercício acompanhado', 'Tente com pistas, se precisar')}
  ${exercicio(a.exercicioIndependente, 'Exercício independente', 'Agora, outra situação')}
  ${exercicio(a.exercicioExtra, 'Desafio (opcional)', esc(a.desafioTitulo || 'Mais um'))}

  <section class="bloco" aria-labelledby="erros-t"><h2 id="erros-t" class="bloco-t">Erros frequentes</h2>
    <ul class="clean erros-freq">${a.errosFrequentes.map(([e, c]) => `<li><span class="x" aria-hidden="true">${ICO.x}</span><div><b>${esc(e)}</b><span class="small">${esc(c)}</span></div></li>`).join('')}</ul></section>

  <section class="bloco" aria-labelledby="expl-t"><h2 id="expl-t" class="bloco-t">Explique com suas palavras</h2>
    <label class="field" for="expl">${esc(a.explique)}</label>
    <p class="small muted" style="margin:.2rem 0 .4rem">Escreva como se ensinasse um colega. Depois compare com a aula: explicar é um dos jeitos mais fortes de fixar.</p>
    <textarea id="expl" rows="4" data-input="explicacao">${esc(reg.explicacao || '')}</textarea>
    <div class="row" style="gap:.5rem;flex-wrap:wrap;margin-top:.5rem"><button class="btn small primary" data-act="conferirExpl">Comparar com a aula</button><button class="btn small" data-act="salvarNota">Salvar no caderno</button></div>
    <div id="expl-conf" aria-live="polite">${explicacaoConfHTML(a, reg.explicacao || '', ea.conferiu)}</div></section>

  <section class="bloco" aria-labelledby="rev-t2"><h2 id="rev-t2" class="bloco-t">Revisão rápida</h2>
    <p class="small muted">Responda de cabeça antes de revelar.</p>
    <ol class="clean revisao-rapida">${a.revisao.map(([pq, r], i) => `<li id="rev-${i}" tabindex="-1"><b>${esc(pq)}</b>${ea.revelar[i] ? `<p class="small" style="margin:.3rem 0 0">${esc(r)}</p>` : `<button class="btn small ghost" data-act="revelar" data-i="${i}">Revelar resposta</button>`}</li>`).join('')}</ol></section>

  ${(() => { const tp = topico(a.topico); return tp ? `<section class="bloco" aria-labelledby="tutor-t"><h2 id="tutor-t" class="bloco-t">Tirar dúvida com o tutor</h2>${tutorHTML(tt.perguntaAssunto({ disciplina: tp.disciplina.nome, topico: tp.titulo, escopo: tp.escopo }), 'Não ficou claro?', { tipo: 'assunto', id: a.topico, disciplina: tp.disciplina.nome, topico: tp.titulo, escopo: tp.escopo })}</section>` : ''; })()}

  <section class="bloco" aria-labelledby="ref-t"><h2 id="ref-t" class="bloco-t">Referências</h2>
    <ul class="small">${a.referencias.map((r) => `<li><a href="${r.url}" target="_blank" rel="noopener">${esc(r.titulo)}</a> — ${esc(r.autor)} (${esc(r.publicacao)}). Consultado em ${fmtDate(r.consulta)}. ${esc(r.trechos)}</li>`).join('')}</ul>
    <p class="small muted">${esc(a.autoria.autor)} · ${esc(a.autoria.revisaoTecnica)} · validação humana pendente.</p></section>

  <div id="concluida" tabindex="-1">${reg.concluidaEm ? `<div class="card destaque" style="text-align:center"><span class="selo-ok">${ICO.ok}</span><h2 style="margin:.6rem 0 .2rem">Aula concluída</h2><p class="small muted" style="margin:0">Próxima revisão: ${S.revisoes[a.skill] ? fmtDate(S.revisoes[a.skill].vence) : '—'}. “Retido” só depois de um acerto seguro 7+ dias depois.</p></div>` : ''}</div>
  <div class="bottom-cta"><div class="inner">${reg.concluidaEm ? `<a class="btn primary" style="flex:1" href="#/hoje">Voltar para Hoje</a>` : `<button class="btn primary" style="flex:1" data-act="concluir" ${feitas.length < obrig.length ? 'aria-disabled="true"' : ''}>Concluir aula (${feitas.length}/${obrig.length} exercícios)</button>`}</div></div>`;
}

function licaoResumo(l) {
  const e = S.licoes[l.id];
  const rev = S.revisoes[l.skill];
  const m = st.metricasSkill(S, l.skill);
  const pre = l.preRequisitos.filter((p) => !S.licoes[p]?.concluidaEm);
  return `<div class="licao-card">
    <div class="split"><strong>${l.ordem}. ${esc(l.titulo)}</strong><span class="small muted">≈${l.duracaoMin} min</span></div>
    <div class="tri" role="list" aria-label="Progresso real">
      <div role="listitem" class="${e ? 'on' : ''}">${e ? '✓ ' : ''}Visitado</div>
      <div role="listitem" class="${e?.concluidaEm ? 'on' : ''}">${e?.concluidaEm ? '✓ ' : ''}Praticado</div>
      <div role="listitem" class="${rev?.retencaoDemonstrada ? 'on' : ''}">${rev?.retencaoDemonstrada ? '✓ ' : ''}Retido</div>
    </div>
    ${m.novas ? `<p class="small" style="margin:0 0 .6rem">Questões novas: ${m.acertosNovas} de ${m.novas} corretas${m.novas < 5 ? ' (amostra pequena)' : ''}.${rev ? ` Próxima revisão: ${fmtDate(rev.vence)}.` : ''}</p>` : ''}
    ${pre.length ? `<p class="small muted" style="margin:0 0 .6rem">Recomendado antes: ${pre.map((p) => esc(licao(p).titulo)).join(', ')}.</p>` : ''}
    <a class="btn ${e?.concluidaEm ? '' : 'primary'} small" href="#/licao/${l.id}">${e?.status === 'em_andamento' ? 'Continuar' : e?.concluidaEm ? 'Rever lição' : 'Começar lição'}</a>
  </div>`;
}

// ---------- LIÇÃO (microetapas) ----------
let focarApos = null; // id de elemento a focar após renderizar (feedback)

function tabelaHTML(t, { interativa = false, ref = false, estado = null, destaque = [] } = {}) {
  // estado: { col, correta } → aplica classes
  const col = estado?.col;
  const acertou = estado && col === estado.correta;
  const cls = estado ? (acertou ? 'col-ok' : 'col-bad') : (destaque.length ? 'col-ok' : '');
  const marcada = (c) => (estado ? c === col : destaque.includes(c));
  const repetidos = (c) => { const cont = {}; t.linhas.forEach((r) => { cont[r[c]] = (cont[r[c]] || 0) + 1; }); return cont; };
  const rep = col != null ? repetidos(col) : {};
  return `<div class="tablebox ${ref ? 'ref' : ''} ${cls}">
    <div class="tname">${ICO.tabela}${esc(t.nome)}${ref ? ' <span class="muted" style="font-weight:600;letter-spacing:0;text-transform:none">· referência</span>' : ''}</div>
    <table><thead><tr>${t.colunas.map((c, i) => `<th scope="col" class="${marcada(i) ? 'c' : ''}">${interativa ? `<button class="cell-h" data-act="tocar" data-c="${i}" aria-pressed="${col === i}">${esc(c)}</button>` : `<span class="h">${esc(c)}</span>`}</th>`).join('')}</tr></thead>
    <tbody>${t.linhas.map((r) => `<tr>${r.map((v, i) => {
      const dup = col === i && rep[v] > 1;
      return `<td class="${marcada(i) ? 'c' : ''} ${dup ? (acertou ? 'rep' : 'dup') : ''}">${esc(v)}${dup ? `<span class="sr-only"> (repetido)</span>` : ''}</td>`;
    }).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function conceitoHTML(c) {
  if (!c) return '';
  return `<div class="concept" id="conceito">
    <span class="term">Termo de prova</span>
    <h3>${esc(c.titulo)}</h3><p>${md(c.texto)}</p>
    ${c.regras?.length ? `<div class="rules">${c.regras.map((r) => `<span class="rule">${ICO.check}${esc(r)}</span>`).join('')}</div>` : ''}
    ${c.pegadinha ? trapHTML(c.pegadinha) : ''}</div>`;
}
const trapHTML = (t) => `<div class="trap"><b>${ICO.alerta}Pegadinha comum</b>${esc(t)}</div>`;

function viewLicao(id) {
  const l = licao(id);
  if (!l) return '<h1>Lição não encontrada</h1><a class="btn" href="#/trilha">Voltar</a>';
  const passos = [{ tipo: 'abertura' }, ...etapasDa(l), { tipo: 'registro' }, { tipo: 'conclusao' }];
  let e = S.licoes[id];
  if (licaoAberta !== id) {
    e = st.abrirLicao(S, id, new Date().toISOString());
    if (e.etapa >= passos.length - 1) e.etapa = 0; // lição já concluída reabre do início
    licaoAberta = id; salvar();
  }
  e.micro = e.micro || {};
  const i = Math.min(e.etapa || 0, passos.length - 1);
  const passo = passos[i];
  const ir = (n) => { st.salvarEtapa(S, id, n); salvar(); render(); };

  ctl.sair = () => { salvar('Progresso salvo. Você continua desta etapa depois.'); location.hash = '#/hoje'; };
  ctl.avancar = () => ir(i + 1);
  ctl.voltar = () => ir(Math.max(0, i - 1));

  const segs = `<div class="segs" style="grid-template-columns:repeat(${passos.length - 1},1fr)" role="progressbar" aria-valuemin="1" aria-valuemax="${passos.length - 1}" aria-valuenow="${Math.min(i + 1, passos.length - 1)}" aria-label="Etapa ${Math.min(i + 1, passos.length - 1)} de ${passos.length - 1}">${passos.slice(0, -1).map((_, k) => `<i class="${k < i ? 'done' : k === i ? 'now' : ''}"></i>`).join('')}</div>`;
  const topo = `<div class="lesson-top"><button class="close" data-act="sair" aria-label="Pausar e sair">${ICO.fechar}</button>${segs}</div>`;
  const eyebrow = (t) => `<div class="eyebrow">${esc(t)} · etapa ${Math.min(i + 1, passos.length - 1)} de ${passos.length - 1}</div>`;
  const cta = (rotulo, { pode = true, voltar = true, act = 'avancar' } = {}) => `<div class="bottom-cta"><div class="inner">
    ${voltar && i > 0 ? '<button class="btn" data-act="voltar" aria-label="Voltar uma etapa">Voltar</button>' : ''}
    <button class="btn primary" style="flex:1" data-act="${act}" ${pode ? '' : 'disabled aria-disabled="true"'}>${rotulo}</button></div></div>`;

  let corpo = '';
  switch (passo.tipo) {
    case 'abertura': {
      const pre = l.preRequisitos.filter((p) => !S.licoes[p]?.concluidaEm);
      ctl.comecar = () => { e.respostas = {}; e.micro = {}; ir(1); };
      corpo = `<div class="eyebrow">${esc(disciplina(topico(l.topico)?.disciplina?.id)?.nome || 'Microlição')} · lição ${l.ordem}</div>
        <h1 class="titulo-licao">${esc(l.titulo)}</h1>
        <div class="row" style="gap:.5rem;margin:.4rem 0 1rem"><span class="chip">${ICO.relogio}≈${l.duracaoMin} min</span><span class="chip">${passos.length - 1} etapas curtas</span></div>
        <div class="card"><div class="eyebrow" style="margin-bottom:.3rem">Ao final, você vai conseguir</div><p style="margin:0;font-size:1.05rem">${esc(l.objetivo)}</p></div>
        <p class="muted small">Uma ideia por vez, com prática logo em seguida. Dá para pausar a qualquer momento pelo X no alto.</p>
        ${pre.length ? `<p class="aviso">Esta lição usa “${pre.map((p) => esc(licao(p).titulo)).join(', ')}”. Recomendo fazer antes, mas a escolha é sua.</p>` : ''}
        <p class="nota-rodape">${ICO.info}<span>Conteúdo autoral · validação humana pendente · tópico ${esc(l.topico)}</span></p>
        ${cta('Começar', { act: 'comecar', voltar: false })}`;
      break;
    }
    case 'toque': {
      const st8 = e.micro[i] || { tentativas: [] };
      const col = st8.tentativas.at(-1);
      const acertou = st8.tentativas.includes(passo.correta);
      ctl.tocar = (el) => {
        const c = Number(el.dataset.c);
        e.micro[i] = { tentativas: [...(e.micro[i]?.tentativas || []), c] };
        focarApos = 'fb-etapa'; salvar(); render();
      };
      const estado = col != null ? { col: acertou ? passo.correta : col, correta: passo.correta } : null;
      const fb = col == null ? '' : acertou
        ? `<div class="fb ok" id="fb-etapa" role="status">${ICO.ok}<div><b>${esc(passo.acerto[0])}</b>${esc(passo.acerto[1])}</div></div>`
        : `<div class="fb bad" id="fb-etapa" role="status">${ICO.x}<div><b>${esc(passo.erros[col][0])}</b>${esc(passo.erros[col][1])} Tente outra coluna.</div></div>`;
      corpo = `${eyebrow(passo.eyebrow)}<h1 class="prompt">${esc(passo.pergunta)}</h1><p class="sub">${esc(passo.dica)}</p>
        ${passo.contexto ? tabelaHTML(passo.contexto, { ref: true }) : ''}
        ${tabelaHTML(passo.tabela, { interativa: !acertou, estado })}
        ${fb}${acertou ? conceitoHTML(passo.conceito) : ''}
        ${cta('Continuar', { pode: acertou })}`;
      break;
    }
    case 'checagem': {
      const esc8 = e.micro[i]?.escolha;
      ctl.checar = (el) => { e.micro[i] = { escolha: Number(el.dataset.o) }; focarApos = 'fb-etapa'; salvar(); render(); };
      const op = esc8 != null ? passo.opcoes[esc8] : null;
      corpo = `${eyebrow(passo.eyebrow)}<h1 class="prompt">${esc(passo.pergunta)}</h1>
        <div class="chips" role="group" aria-label="Opções" style="margin-top:1rem">${passo.opcoes.map((o, k) => `<button class="opt" data-act="checar" data-o="${k}" aria-pressed="${esc8 === k}" style="${esc8 === k ? `box-shadow:inset 0 0 0 2px var(--${o.correta ? 'ok' : 'bad'})` : ''}">${esc(o.texto)}</button>`).join('')}</div>
        ${op ? `<div class="fb ${op.correta ? 'ok' : 'bad'}" id="fb-etapa" role="status">${op.correta ? ICO.ok : ICO.x}<div><b>${op.correta ? 'Certo.' : 'Não é bem assim.'}</b>${esc(op.feedback.replace(/^(Certo\.|Não deve\.|Não aceita\.)\s*/, ''))}</div></div>` : ''}
        ${cta('Continuar', { pode: op != null })}`;
      break;
    }
    case 'conceito': {
      ligarTTS(() => passo.texto || []);
      corpo = `${eyebrow(passo.eyebrow || 'Conceito')}<h1 class="prompt">${esc(passo.titulo || 'Uma ideia de cada vez')}</h1>${ttsHTML()}
        ${passo.tabela ? tabelaHTML(passo.tabela, { destaque: passo.destaque || [] }) : ''}
        <div class="texto-licao">${(passo.texto || []).map((t) => `<p>${md(t)}</p>`).join('')}</div>
        ${passo.pegadinha ? trapHTML(passo.pegadinha) : ''}
        ${cta('Continuar')}`;
      break;
    }
    case 'analogia': {
      ligarTTS(() => [l.analogia.texto, l.analogia.limites]);
      corpo = `${eyebrow('Para lembrar')}<h1 class="prompt">Uma comparação do dia a dia</h1>${ttsHTML()}
        <div class="texto-licao"><p>${esc(l.analogia.texto)}</p></div>
        <div class="limites"><b>Onde a comparação falha</b>${esc(l.analogia.limites.replace(/^Limites da analogia:\s*/, ''))}</div>
        ${cta('Continuar')}`;
      break;
    }
    case 'exemplo': {
      corpo = `${eyebrow('Exemplo resolvido')}<h1 class="prompt">Juntando tudo, passo a passo</h1>
        <pre class="text card">${esc(l.exemplo.enunciado)}</pre>
        <ol class="passos">${l.exemplo.passos.map((p) => `<li><p>${md(p)}</p></li>`).join('')}</ol>
        <details class="card"><summary>Ver em SQL (opcional)</summary><pre><code>${esc(l.exemplo.codigo)}</code></pre><p class="small muted" style="margin:0">${esc(l.exemplo.notaCodigo)}</p></details>
        ${cta('Ir para a prática')}`;
      break;
    }
    case 'questao': {
      const qid = passo.papel === 'tentativa' ? l.questaoTentativa : l.questaoAplicacao;
      const q = questao(qid);
      const tid = e.respostas?.[qid];
      const t = tid && S.tentativas.find((x) => x.id === tid);
      const podeSeguir = Boolean(t);
      ctl.responder = (form) => {
        const r = lerResposta(form);
        const tt = st.registrarTentativa(S, r.q, { escolha: r.escolha, confianca: r.confianca, duracaoMs: r.duracaoMs, data: hoje(), quando: new Date().toISOString(), contexto: 'licao' });
        e.respostas = { ...(e.respostas || {}), [qid]: tt.id };
        focarApos = 'correcao'; salvar(); render();
      };
      ligarCausa(liberarContinuar);
      corpo = `${eyebrow(passo.papel === 'tentativa' ? 'Sem consultar' : 'Cenário diferente')}
        <h1 class="prompt">${passo.papel === 'tentativa' ? 'Agora é com você' : 'Mesma ideia, outra situação'}</h1>
        <p class="sub">${passo.papel === 'tentativa' ? 'Responda com o que lembra. Errar aqui faz parte: o comentário vem logo depois.' : 'Isso verifica se a ideia vale fora do exemplo que você viu.'}</p>
        ${questaoHTML(q, { chave: `${id}-${qid}`, tentativa: t })}
        ${t ? `${cta('Continuar', { pode: podeSeguir })}` : ''}`;
      break;
    }
    case 'registro': {
      const ts = [l.questaoTentativa, l.questaoAplicacao].map((qid) => S.tentativas.find((x) => x.id === e.respostas?.[qid])).filter(Boolean);
      const faltam = ts.length < 2;
      ctl.duvida = (el) => { e.duvida = el.value; salvar(); };
      ctl.concluir = () => {
        if (faltam) return;
        st.concluirLicao(S, l, hoje(), new Date().toISOString());
        e.etapa = passos.length - 1;
        salvar(); render();
      };
      corpo = `${eyebrow('Registro')}<h1 class="prompt">Como foi?</h1>
        <ul class="clean card list">${ts.map((t) => `<li class="row" style="gap:.6rem">${t.correta ? `<span style="color:var(--ok);display:flex">${ICO.ok}</span>` : `<span style="color:var(--bad);display:flex">${ICO.x}</span>`}<span>${t.correta ? 'Correta' : 'Incorreta'} · ${st.CONFIANCAS[t.confianca]}${t.causa ? ` · ${st.CAUSAS[t.causa]}` : ''}</span></li>`).join('')}</ul>
        ${faltam ? '<p class="aviso">Responda às duas questões antes de concluir.</p>' : ''}
        <label class="field" for="duvida">O que ficou em dúvida? (opcional)</label>
        <textarea id="duvida" data-input="duvida" placeholder="Ex.: ainda confundo chave candidata com superchave">${esc(e.duvida || '')}</textarea>
        <p class="info-box" style="margin-top:1rem">Primeira revisão: amanhã (D+1), contada a partir de hoje. Depois D+7 e D+30, se você acertar com segurança.</p>
        ${cta('Concluir lição', { pode: !faltam, act: 'concluir' })}`;
      break;
    }
    default: {
      const rev = S.revisoes[l.skill];
      ctl.encerrar = () => { location.hash = '#/encerrado'; };
      corpo = `<div style="text-align:center;padding-top:1.5rem">
        <span class="selo-ok">${ICO.ok}</span>
        <h1 class="titulo-licao" style="margin-top:1rem">Lição concluída</h1>
        <p class="sub">Você concluiu a sessão planejada.</p></div>
        <div class="card" style="text-align:center"><div class="eyebrow">Próxima revisão</div><div style="font-size:1.3rem;font-weight:700;margin-top:.2rem">${rev ? `${relativeLabel(rev.vence, hoje())} · ${fmtDate(rev.vence).slice(0, 5)}` : '—'}</div></div>
        <p class="small muted" style="text-align:center">“Retido” só aparece depois de um acerto seguro numa revisão feita 7 ou mais dias após o estudo.</p>
        <div class="stack"><a class="btn block" href="#/hoje">Fazer mais uma atividade</a><a class="btn ghost block" href="#/caderno?aba=notas&topico=${l.topico}">Anotar no caderno</a></div>
        <div class="bottom-cta"><div class="inner"><button class="btn primary" style="flex:1" data-act="encerrar">Encerrar por hoje</button></div></div>`;
    }
  }
  return topo + corpo;
}

// ---------- REVISÕES ----------
const NOMES_ESTAGIO = ['D+1', 'D+7', 'D+30', 'manutenção (90 dias)'];
function skillNome(skill) { return LICOES.find((l) => l.skill === skill)?.titulo || AULAS.find((a) => a.skill === skill)?.titulo || skill; }

function viewRevisoes() {
  const d = hoje();
  const itens = Object.values(S.revisoes).sort((a, b) => a.vence.localeCompare(b.vence));
  const due = vencidos(S.revisoes, d);
  ctl.adiar = (el) => { S.revisoes[el.dataset.skill] = adiar(S.revisoes[el.dataset.skill], addDays(d, 1)); salvar('Revisão adiada para amanhã. Adiar não conta como revisão feita.'); render(); };
  const rc = fc.resumoCards(S.flashcards, d);
  return `<h1>Revisões</h1>
  <p class="muted">Recuperar da memória, em intervalos crescentes, a partir da data em que você realmente estudou.</p>
  <a class="card fc-atalho" href="#/flashcards"><span><b>Flashcards dos seus erros</b><span class="small muted">${rc.hoje ? `${rc.hoje} para hoje` : 'Nenhum para hoje'} · ${rc.ativos} em revisão · ${rc.dominados} dominados</span></span><span aria-hidden="true">→</span></a>
  ${itens.length === 0 ? `<div class="card"><h2 style="margin-top:0">Nenhuma revisão ainda</h2><p>As revisões aparecem depois que você conclui uma aula ou microlição. Nada é agendado sem estudo registrado.</p><a class="btn primary" href="#/hoje">Ir para Hoje</a></div>` : `
  ${due.length ? `<a class="btn primary block" href="#/revisao">Começar ${due.length} revisão(ões)</a><p></p>` : `<p class="info-box">Nenhuma revisão vencida hoje. Próxima: ${fmtDate(itens[0].vence)} (${relativeLabel(itens[0].vence, d)}).</p>`}
  <ul class="clean card list">${itens.map((r) => `<li>
    <div class="split"><strong>${esc(skillNome(r.skill))}</strong>${r.vence <= d ? '<span class="tag info">Para hoje</span>' : `<span class="tag">${relativeLabel(r.vence, d)}</span>`}</div>
    <p class="small muted" style="margin:.2rem 0">Vence ${fmtDate(r.vence)} · próximo intervalo ${NOMES_ESTAGIO[r.estagio]} · retornos ao início: ${r.lapsos}${r.retencaoDemonstrada ? ' · <span class="tag ok">Retenção demonstrada</span>' : ''}</p>
    ${r.vence <= d ? `<button class="btn small ghost" data-act="adiar" data-skill="${esc(r.skill)}">Adiar para amanhã</button>` : ''}
  </li>`).join('')}</ul>`}
  <details class="card"><summary>Como as revisões são agendadas</summary>
  <ul><li>Depois do estudo: revisão em D+1.</li><li>Acerto com certeza: avança para D+7, depois D+30, depois manutenção a cada 90 dias.</li><li>Acerto com dúvida: repete o mesmo intervalo.</li><li>Erro ou acerto por chute: volta para D+1.</li><li>A revisão usa, de preferência, uma questão que você ainda não viu. Repetir a mesma questão ajuda, mas não comprova domínio sozinha.</li><li>Atrasos não apagam o que você já demonstrou.</li></ul></details>`;
}

// ---------- FLASHCARDS (erros → revisão espaçada; ver logic/flashcards.js) ----------
const ROTULO_INTERVALO = (n) => (n === 1 ? 'amanhã' : `em ${n} dias`);
let filaCards = null; // { ids, idx, virado, feitos }
function versoCard(q) {
  const certa = q.alternativas.find((a) => a.correta);
  const aula = q.topico ? aulasDoTopico(q.topico)[0] : null;
  return { certa, aula };
}
function viewFlashcards() {
  const d = hoje();
  if (!filaCards) filaCards = { ids: fc.cardsVencidos(S.flashcards, d).map((c) => c.questao).filter((id) => questao(id)), idx: 0, virado: false, feitos: 0 };
  const f = filaCards;
  ctl.sair = () => { filaCards = null; location.hash = '#/revisoes'; };
  const topo = `<div class="sessao-top"><button class="btn small" data-act="sair">Sair</button><span class="etapa">${f.ids.length && f.idx < f.ids.length ? `Card ${f.idx + 1} de ${f.ids.length}` : ''}</span></div>`;
  const rc = fc.resumoCards(S.flashcards, d);
  if (f.idx >= f.ids.length) {
    ctl.denovo = () => { filaCards = null; render(); };
    return `${topo}<h1>Flashcards</h1>
    <div class="card"><p style="margin-top:0">${f.feitos ? `Você revisou ${f.feitos} ${f.feitos === 1 ? 'card' : 'cards'} agora.` : rc.total ? 'Nenhum flashcard vence hoje.' : 'Você ainda não tem flashcards.'}</p>
    <p class="small muted" style="margin:0">${rc.total ? `${rc.ativos} em revisão · ${rc.dominados} dominados${rc.proxima ? ` · próximo ${relativeLabel(rc.proxima, d)} (${fmtDate(rc.proxima)})` : ''}` : 'Cada questão que você errar, no treino, nas aulas ou nos simulados, vira um flashcard automaticamente.'}</p></div>
    ${painelPadraoHTML()}
    <div class="stack"><a class="btn primary block" href="#/hoje">Voltar para Hoje</a>${rc.total ? '' : '<a class="btn block" href="#/questoes">Praticar questões</a>'}</div>
    <details class="card"><summary>Como os flashcards funcionam</summary><ul>
      <li>Toda questão errada vira um card. Errar a mesma questão de novo não cria outro card: ele volta ao começo.</li>
      <li>Fácil: o card volta em 1, 3, 7, 15 e 30 dias. Depois de “Fácil” no intervalo de 30 dias, ele é dominado e sai da fila.</li>
      <li>Difícil: repete o intervalo atual. Errei: volta amanhã.</li>
      <li>No teclado: espaço vira o card; 1, 2 e 3 respondem.</li></ul></details>`;
  }
  const qid = f.ids[f.idx]; const q = questao(qid); const card = S.flashcards[qid];
  const { certa } = versoCard(q);
  const etapa = card.etapa; const ult = etapa >= fc.INTERVALOS_CARD.length - 1;
  const quando = { errei: ROTULO_INTERVALO(1), dificil: ROTULO_INTERVALO(fc.INTERVALOS_CARD[etapa]), facil: ult ? 'dominado' : ROTULO_INTERVALO(fc.INTERVALOS_CARD[etapa + 1]) };
  ctl.virar = () => { f.virado = true; focarApos = 'fc-verso'; render(); };
  ctl.resp = (el) => {
    const r = el.dataset.r; if (!f.virado || !fc.RESPOSTAS_CARD[r]) return;
    S.flashcards[qid] = fc.responderCard(card, r, d);
    f.idx += 1; f.virado = false; f.feitos += 1;
    salvar(S.flashcards[qid].dominado ? 'Card dominado. Ele saiu da fila.' : `Card volta ${quando[r]}.`); render();
  };
  const naoSabia = card.motivo === 'nao_sabia';
  const links = linksEstudo(q, naoSabia);
  return `${topo}<h1 class="sr-only">Flashcards</h1>
  <article class="card fc-card ${f.virado ? 'virado' : ''}" aria-live="polite">
    <div class="kicker">${esc(disciplina(q.disciplina)?.nome || '')}${q.topico ? ` · ${esc(q.topico)}` : ''}${card.erros > 1 ? ` · errada ${card.erros} vezes` : ''}${card.motivo ? ` · ${esc(mt.MOTIVOS_CURTOS[card.motivo])}` : ''}</div>
    <div class="fc-frente"><p class="fc-pergunta">${md(q.enunciado)}</p></div>
    ${f.virado ? `<div class="fc-verso" id="fc-verso">
      ${naoSabia && links ? `<div class="porque-dica fc-base"><p class="small" style="margin:0 0 .4rem"><b>Você marcou que não sabia.</b> Comece pela base:</p><p class="fc-links" style="margin:0">${links}</p></div>` : ''}
      <p class="fc-certa"><b>Resposta certa:</b> ${md(certa?.texto || '')}</p>
      ${certa?.comentario ? `<p>${md(certa.comentario)}</p>` : ''}
      ${q.simples ? `<p class="small muted">${md(q.simples)}</p>` : ''}
      ${card.motivo && !naoSabia ? dicaMotivoHTML(card.motivo, q) : ''}
      ${links && !naoSabia ? `<p class="fc-links">${links}</p>` : ''}
      ${porqueHTML(null, q, { card })}
      ${reportarHTML(q)}
    </div>` : ''}
  </article>
  ${f.virado ? `<div class="fc-botoes" role="group" aria-label="Como foi lembrar?">
      <button class="btn fc-errei" data-act="resp" data-r="errei"><b>Errei</b><span class="small">${quando.errei}<span class="fc-tecla"> · tecla 1</span></span></button>
      <button class="btn fc-dificil" data-act="resp" data-r="dificil"><b>Difícil</b><span class="small">${quando.dificil}<span class="fc-tecla"> · tecla 2</span></span></button>
      <button class="btn primary fc-facil" data-act="resp" data-r="facil"><b>Fácil</b><span class="small">${quando.facil}<span class="fc-tecla"> · tecla 3</span></span></button></div>`
    : `<button class="btn primary block grande" data-act="virar">Virar o card <span class="small">(espaço)</span></button>
      <p class="small muted" style="text-align:center">Tente lembrar a resposta antes de virar.</p>`}`;
}
document.addEventListener('keydown', (e) => {
  if (!filaCards || !location.hash.startsWith('#/flashcards') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
  if ((e.key === ' ' || e.code === 'Space') && !filaCards.virado && ctl.virar) { e.preventDefault(); ctl.virar(); return; }
  const r = { 1: 'errei', 2: 'dificil', 3: 'facil' }[e.key];
  if (r && filaCards.virado && ctl.resp) { e.preventDefault(); ctl.resp({ dataset: { r } }); }
});

// ---------- DIAGNÓSTICO DE ENTRADA (item 11; ver logic/diagnostico.js) ----------
let diagFluxo = null; // { passo, respostas, ids, idx, escolhas }
// Ciclo de estudos (item 12): fila de sessões inspirada no método de Alexandre Meirelles (ver logic/ciclo.js).
let cronoCiclo = null; // { inicio, pausadoMs, pausa } do cronômetro da sessão atual
let relogioCiclo = null;
function pararRelogioCiclo() { clearInterval(relogioCiclo); relogioCiclo = null; }
function viewCiclo() {
  const d = hoje();
  const dps = disciplinasAtivas().filter((x) => !x.complementar);
  const c = S.cicloEstudo;
  const montar = (form) => {
    const fd = new FormData(form);
    const dificuldade = Object.fromEntries(dps.map((x) => [x.id, fd.get(`dif-${x.id}`) || 'media']));
    S.cicloEstudo = cc.novoCiclo({ disciplinas: dps, diag: diagDaTrilha(), horas: Number(fd.get('horas')), sessaoMin: Number(fd.get('sessao')), dificuldade, data: d });
    cronoCiclo = null; pararRelogioCiclo();
    salvar('Ciclo montado. Siga a fila: terminou uma sessão, passe para a próxima.'); render();
  };
  if (!c || editandoCiclo) {
    ctl.montarCiclo = (form) => { editandoCiclo = false; montar(form); };
    ctl.cancelarCiclo = () => { editandoCiclo = false; render(); };
    const horas = c?.horas || (diagDaTrilha()?.respostas ? Math.max(6, Math.round(diagDaTrilha().respostas.horasDia * diagDaTrilha().respostas.dias.length)) : 20);
    const sessao = c?.sessaoMin || 60;
    const fat = cc.fatias(dps, diagDaTrilha());
    return `<h1>Ciclo de estudos</h1>
    <p class="muted">Inspirado no método de Alexandre Meirelles. Em vez de prender cada matéria a um dia da semana, você segue uma fila de sessões: terminou uma, passa para a próxima; terminou a fila, começa outra volta. Se um dia não der para estudar, nada se perde: a fila espera por você.</p>
    <form class="card" data-form="montarCiclo">
      <h2 style="margin-top:0;font-size:1.2rem">1. Quanto tempo por semana?</h2>
      <div class="row" style="gap:.4rem;flex-wrap:wrap">${cc.HORAS_OPCOES.map((h) => `<label class="tag"><input type="radio" name="horas" value="${h}" ${h === horas || (!cc.HORAS_OPCOES.includes(horas) && h === 20) ? 'checked' : ''}> ${h} h</label>`).join('')}</div>
      <h2 style="font-size:1.2rem">2. Duração de cada sessão</h2>
      <div class="row" style="gap:.4rem;flex-wrap:wrap">${cc.SESSAO_OPCOES.map((m) => `<label class="tag"><input type="radio" name="sessao" value="${m}" ${m === sessao ? 'checked' : ''}> ${m} min</label>`).join('')}</div>
      <p class="small muted">Sessões de 60 minutos são um bom começo: dá para ver a teoria e resolver questões. Com pouco tempo no dia, use 30 ou 45.</p>
      <h2 style="font-size:1.2rem">3. Como cada matéria é para você?</h2>
      <p class="small muted" style="margin-top:0">Matéria difícil ganha mais sessões; matéria fácil, menos. Toda matéria da prova entra pelo menos uma vez por volta.${diagDaTrilha() ? ' A sugestão vem do seu diagnóstico.' : ''}</p>
      <ul class="clean ciclo-dif">${dps.filter((x) => fat[x.id] > 0).map((x) => { const atual = c?.dificuldade?.[x.id] || cc.dificuldadeSugerida(diagDaTrilha(), x.id); return `<li><span class="small"><b>${esc(x.nome)}</b> <span class="muted">· ${Math.round(fat[x.id] * 100)}% ${diagDaTrilha()?.aplicado ? 'da sua grade' : 'da prova'}</span></span>
        <select name="dif-${x.id}" aria-label="Dificuldade de ${esc(x.nome)}">${Object.entries(cc.DIFICULDADE).map(([k, v]) => `<option value="${k}" ${k === atual ? 'selected' : ''}>${v.rotulo}</option>`).join('')}</select></li>`; }).join('')}</ul>
      <div class="stack"><button class="btn primary block" type="submit">${c ? 'Remontar o ciclo' : 'Montar meu ciclo'}</button>${c ? '<button class="btn block" type="button" data-act="cancelarCiclo">Cancelar</button>' : ''}</div>
      ${c ? '<p class="small muted">Remontar começa uma fila nova. As horas que você já estudou continuam no histórico.</p>' : ''}
    </form>`;
  }
  const s = cc.sessaoAtual(c); const ds = disciplinaAtiva(s.disciplina);
  const res = cc.resumoVolta(c);
  const semana = cc.minutosSemana(c, addDays(d, -6));
  const fmtMin = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}` : `${m} min`);
  const decorrido = () => (cronoCiclo ? (cronoCiclo.pausa ? cronoCiclo.pausadoMs : cronoCiclo.pausadoMs + Date.now() - cronoCiclo.inicio) : 0);
  const mmss = (ms) => { const t = Math.floor(ms / 1000); return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
  const tique = () => { const el = document.getElementById('crono-ciclo'); if (!el) { pararRelogioCiclo(); return; } const ms = decorrido(); el.textContent = mmss(ms); el.classList.toggle('ok', ms >= s.minutos * 60000); };
  ctl.iniciarCrono = () => { cronoCiclo = { inicio: Date.now(), pausadoMs: 0, pausa: false }; pararRelogioCiclo(); relogioCiclo = setInterval(tique, 1000); render(); };
  ctl.pausarCrono = () => { if (!cronoCiclo) return; if (cronoCiclo.pausa) { cronoCiclo.inicio = Date.now(); cronoCiclo.pausa = false; relogioCiclo = setInterval(tique, 1000); } else { cronoCiclo.pausadoMs = decorrido(); cronoCiclo.pausa = true; pararRelogioCiclo(); } render(); };
  ctl.concluirSessao = () => {
    const min = cronoCiclo ? Math.max(1, Math.round(decorrido() / 60000)) : s.minutos;
    const voltaAntes = c.voltas;
    cc.concluirSessao(c, d, min); cronoCiclo = null; pararRelogioCiclo();
    if (c.voltas > voltaAntes) { celebrar('meta'); salvar(`Volta ${c.voltas} completa! Uma nova volta começa agora.`); } else salvar(`Sessão de ${ds.nome} registrada (${fmtMin(min)}).`);
    render();
  };
  ctl.pularSessao = () => { cc.pularSessao(c); cronoCiclo = null; pararRelogioCiclo(); salvar('Sessão adiada: ela volta logo depois da próxima.'); render(); };
  ctl.editarCiclo = () => { editandoCiclo = true; render(); };
  if (cronoCiclo && !cronoCiclo.pausa && !relogioCiclo) relogioCiclo = setInterval(tique, 1000);
  const proximas = [];
  for (let i = 1; i <= Math.min(6, c.fila.length - 1); i++) proximas.push(c.fila[(c.pos + i) % c.fila.length]);
  const nQ = questoesDaDiscAtiva(ds).length;
  return `<h1>Ciclo de estudos</h1>
  <p class="muted small">Inspirado no método de Alexandre Meirelles · ${c.horas} h por volta · sessões de ${c.sessaoMin} min${c.usaGrade ? ' · fatias da sua grade' : ''}.</p>
  <section class="card missao" aria-labelledby="cs-t">
    <div class="kicker">Sessão ${c.pos + 1} de ${c.fila.length} · volta ${c.voltas + 1}</div>
    <div class="row" style="gap:.8rem;flex-wrap:nowrap;margin:.4rem 0">${dicon(ds)}<div><h2 id="cs-t" style="margin:0;font-size:1.4rem">${esc(ds.nome)}</h2><div class="small muted">${fmtMin(s.minutos)}: comece pela teoria e termine com questões.</div></div></div>
    <div class="crono-ciclo"><b id="crono-ciclo" class="num ${decorrido() >= s.minutos * 60000 ? 'ok' : ''}" aria-live="off">${mmss(decorrido())}</b><span class="small muted"> de ${mmss(s.minutos * 60000)}</span></div>
    <div class="row" style="gap:.5rem;flex-wrap:wrap;margin:.5rem 0">
      ${cronoCiclo ? `<button class="btn" data-act="pausarCrono">${cronoCiclo.pausa ? 'Continuar' : 'Pausar'}</button>` : '<button class="btn" data-act="iniciarCrono">Iniciar cronômetro</button>'}
      <a class="btn" href="#/trilha/${ds.id}">Ver as aulas</a>
      <a class="btn" href="#/questoes/praticar?d=${ds.id}">Resolver questões (${nQ})</a>
    </div>
    <button class="btn primary block grande" data-act="concluirSessao"><span>Concluí esta sessão</span><span aria-hidden="true">→</span></button>
    <p class="small muted" style="margin:.5rem 0 0">${cronoCiclo ? 'Ao concluir, vale o tempo do cronômetro.' : `Sem cronômetro, a sessão conta ${fmtMin(s.minutos)}.`} <button class="btn ghost small" data-act="pularSessao">Deixar para depois</button></p>
  </section>
  <section class="card"><div class="split"><h2 style="margin:0;font-size:1.2rem">Volta atual</h2><span class="tag info">${res.pct}%</span></div>
    <span class="bar grossa" role="img" aria-label="Volta ${res.pct}% concluída"><i style="width:${res.pct}%"></i></span>
    <p class="small muted">${fmtMin(res.totalFeito)} de ${fmtMin(res.totalPlan)} nesta volta · ${c.voltas} ${c.voltas === 1 ? 'volta completa' : 'voltas completas'} · ${fmtMin(semana)} nos últimos 7 dias.</p>
    <h3 class="small" style="margin:.6rem 0 .3rem">Próximas da fila</h3>
    <ol class="clean ciclo-fila">${proximas.map((x) => `<li>${dicon(disciplinaAtiva(x.disciplina))}<span class="small">${esc(disciplinaAtiva(x.disciplina).nome)}</span><span class="small muted num">${x.minutos} min</span></li>`).join('')}</ol>
    <details style="margin-top:.6rem"><summary class="small">Tempo de cada matéria na volta</summary>
      <ul class="clean ciclo-lista">${res.linhas.map((l) => `<li><span class="small">${esc(disciplinaAtiva(l.id).nome)}</span><span class="bar fina dupla" role="img" aria-label="Planejado ${fmtMin(l.planejado)}, feito ${fmtMin(l.feito)}"><i class="alvo" style="width:${Math.round((l.planejado / res.totalPlan) * 100 * 3)}%"></i><i class="real" style="width:${Math.min(100, Math.round((l.feito / res.totalPlan) * 100 * 3))}%"></i></span><span class="small num muted">${fmtMin(l.feito)}/${fmtMin(l.planejado)}</span></li>`).join('')}</ul></details>
  </section>
  <details class="card"><summary>Como funciona o ciclo</summary>
    <ul class="small">
      <li>Cada matéria ganha um tempo que depende do quanto ela vale ${c.usaGrade ? 'na sua grade do diagnóstico' : 'na prova (questões × peso)'} e de como ela é para você (fácil, média ou difícil).</li>
      <li>As sessões se alternam entre as matérias, para não passar horas seguidas na mesma e para revisar tudo a cada volta.</li>
      <li>Você não precisa terminar uma volta por semana. O ritmo é o seu; o que importa é seguir a fila.</li>
      <li>"Deixar para depois" troca a sessão de lugar com a próxima. Ela não some.</li>
    </ul>
    <p class="small muted">Este ciclo é inspirado nas ideias que Alexandre Meirelles divulga sobre estudo para concursos. Não é um material oficial dele.</p>
  </details>
  <p><button class="btn" data-act="editarCiclo">Mudar horas, sessões ou dificuldade</button></p>`;
}
let editandoCiclo = false;

function viewDiagnostico() {
  const d = hoje();
  const dps = disciplinasAtivas().filter((x) => !x.complementar);
  ctl.sair = () => { diagFluxo = null; location.hash = '#/hoje'; };
  ctl.refazer = () => { diagFluxo = { passo: 'questionario' }; render(); };
  const topo = (txt = '') => `<div class="sessao-top"><button class="btn small" data-act="sair">Sair</button><span class="etapa">${txt}</span></div>`;
  if (!diagFluxo && !S.diagnostico) diagFluxo = { passo: 'questionario' };
  if (!diagFluxo) return resultadoDiagnosticoHTML(topo('Diagnóstico'));
  const f = diagFluxo;
  if (f.passo === 'questionario') {
    const ant = S.diagnostico?.respostas || {};
    f.dias = f.dias || ant.dias || [...S.plano.dias];
    ctl.diaDiag = (el) => { const i = Number(el.dataset.d); f.dias = f.dias.includes(i) ? f.dias.filter((x) => x !== i) : [...f.dias, i].sort(); el.setAttribute('aria-pressed', String(f.dias.includes(i))); };
    ctl.diagQuest = (form) => {
      const fd = new FormData(form);
      const respostas = { dataProva: fd.get('dataProva') || null, horasDia: Number(fd.get('horasDia')), dias: f.dias, estudou: Object.fromEntries(dps.map((x) => [x.id, fd.get(`exp-${x.id}`) || 'pouco'])) };
      const erros = dg.validarQuestionario(respostas);
      if (erros.length) { toast(erros[0]); return; }
      const feitas = new Set(S.tentativas.map((t) => t.questao));
      const ids = dg.escolherQuestoesDiagnostico(questoesAtivas().map(naMateriaAtiva), disciplinasAtivas(), { semente: jg.sementeDe(P.id + new Date().toISOString()), feitas });
      diagFluxo = { passo: 'questoes', respostas, ids, idx: 0, escolhas: {} };
      render();
    };
    const horas = ant.horasDia || 1;
    return `${topo('Passo 1 de 2')}<h1>Diagnóstico de entrada</h1>
    <p class="muted">Quatro perguntas rápidas e depois 10 questões das matérias que mais pesam. Com isso, a Central monta sua grade: a ordem e a fatia de cada matéria no seu ciclo. Dá para refazer quando quiser.</p>
    <form class="card" data-form="diagQuest">
      <label class="field" for="dg-prova">1. Data da prova <span class="muted small">(opcional)</span></label>
      <input id="dg-prova" name="dataProva" type="date" min="${d}" value="${esc(ant.dataProva || S.perfil.dataProva || '')}">
      <label class="field" for="dg-horas" style="margin-top:1rem">2. Quantas horas por dia você consegue estudar?</label>
      <select id="dg-horas" name="horasDia">${dg.HORAS.map((h) => `<option value="${h}" ${h === horas ? 'selected' : ''}>${h === 0.5 ? '30 minutos' : `${h} ${h === 1 ? 'hora' : 'horas'}`}</option>`).join('')}</select>
      <p class="field" style="margin-top:1rem">3. Em quais dias da semana?</p>
      <div class="dias-sel" role="group" aria-label="Dias de estudo">${pl.DIAS_SEMANA.map((n, i) => `<button type="button" class="opt" data-act="diaDiag" data-d="${i}" aria-pressed="${f.dias.includes(i)}">${n}</button>`).join('')}</div>
      <fieldset style="margin-top:1rem"><legend>4. Você já estudou cada matéria?</legend>
      <ul class="clean diag-exp">${dps.map((x) => `<li><label for="exp-${x.id}">${esc(x.nome)}</label><select id="exp-${x.id}" name="exp-${x.id}">${Object.entries(dg.EXPERIENCIA).map(([k, v]) => `<option value="${k}" ${(ant.estudou?.[x.id] || 'pouco') === k ? 'selected' : ''}>${v}</option>`).join('')}</select></li>`).join('')}</ul></fieldset>
      <button class="btn primary block" type="submit" style="margin-top:1rem">Seguir para as 10 questões</button>
    </form>`;
  }
  if (f.passo === 'questoes' && f.idx < f.ids.length) {
    const q = questao(f.ids[f.idx]);
    const seguir = () => { f.idx += 1; if (f.idx >= f.ids.length) concluirDiagnostico(); render(); };
    ctl.responder = (form) => {
      const r = lerResposta(form);
      st.registrarTentativa(S, r.q, { escolha: r.escolha, confianca: r.confianca, duracaoMs: r.duracaoMs, data: d, quando: new Date().toISOString(), contexto: 'diagnostico' });
      f.escolhas[r.q.id] = r.escolha; salvar(); seguir();
    };
    ctl.pularDiag = () => seguir();
    return `${topo(`Passo 2 de 2 · questão ${f.idx + 1} de ${f.ids.length}`)}
    <h1 class="sr-only">Diagnóstico: questão ${f.idx + 1}</h1>
    <p class="kicker">${esc(disciplina(q.disciplina)?.nome || '')}</p>
    ${questaoHTML(q, { chave: `diag-${q.id}`, rotuloBotao: f.idx + 1 < f.ids.length ? 'Responder e seguir' : 'Responder e ver minha grade', semFeedback: true, numero: f.idx + 1 })}
    <p style="text-align:center"><button class="btn ghost small" data-act="pularDiag">Não sei, pular</button></p>
    <p class="small muted" style="text-align:center">O comentário de cada questão aparece no fim, junto com a sua grade.</p>`;
  }
  diagFluxo = null;
  return resultadoDiagnosticoHTML(topo('Diagnóstico'));
}
function concluirDiagnostico() {
  const f = diagFluxo;
  const qs = f.ids.map((id) => questao(id));
  const novo = dg.criarDiagnostico({ respostas: f.respostas, questoes: qs.map(naMateriaAtiva), escolhas: f.escolhas, disciplinas: disciplinasAtivas(), data: hoje() });
  S.diagnostico = { ...novo, vezes: (S.diagnostico?.vezes || 0) + 1, tentativas: Object.fromEntries(qs.map((q) => [q.id, S.tentativas.filter((t) => t.questao === q.id && t.contexto === 'diagnostico').at(-1)?.id || null])) };
  diagFluxo = null;
  salvar('Diagnóstico concluído. Veja sua grade.');
}
function resultadoDiagnosticoHTML(topo) {
  const g = S.diagnostico; const d = hoje();
  const r = g.respostas; const horas = dg.horasPorSemana(g.grade, r);
  const sem = dg.semanasAteProva(d, r.dataProva); const meta = dg.metaSugerida(r.horasDia);
  ctl.aplicarGrade = () => {
    S.diagnostico.aplicado = true; S.diagnostico.aplicadoEm = d;
    S.plano.questoesDia = meta; S.plano.dias = [...r.dias];
    if (r.dataProva) S.perfil.dataProva = r.dataProva;
    salvar('Grade aplicada: o ciclo, a meta e os dias seguem o diagnóstico.'); render();
  };
  ctl.cicloPadrao = () => { S.diagnostico.aplicado = false; salvar('Ciclo de volta ao padrão (valor na prova). A grade continua guardada.'); render(); };
  const pct = (x) => `${Math.round(x * 100)}%`;
  return `${topo}<h1>Sua grade de estudo</h1>
  <p class="muted">Diagnóstico de ${fmtDate(g.feitoEm)} · ${g.acertos} de ${g.total} questões certas${sem !== null ? ` · ${sem} ${sem === 1 ? 'semana' : 'semanas'} até a prova` : ''}.</p>
  <section class="card"><h2 style="margin-top:0;font-size:1.2rem">Ordem e fatia das matérias</h2>
    <p class="small muted" style="margin-top:0">Com ${r.horasDia === 0.5 ? '30 minutos' : `${r.horasDia} h`} por dia em ${r.dias.length} ${r.dias.length === 1 ? 'dia' : 'dias'} da semana (${r.dias.map((i) => pl.DIAS_SEMANA[i]).join(', ')}). Meta sugerida: ${meta} questões por dia.</p>
    <ol class="clean diag-grade">${g.grade.map((x) => `<li><div class="split"><b>${x.ordem}. ${esc(x.nome)}</b><span class="num">${pct(x.fatia)} · ≈${horas.find((h) => h.id === x.id)?.horas || 0} h/sem.</span></div>
      <span class="bar fina" role="img" aria-label="Fatia ${pct(x.fatia)}"><i style="width:${pct(x.fatia)}"></i></span>
      <p class="small muted" style="margin:.2rem 0 0">${esc(x.motivo)}${g.resultado[x.id]?.feitas ? ` · diagnóstico: ${g.resultado[x.id].certas}/${g.resultado[x.id].feitas}` : ''}</p></li>`).join('')}</ol>
    ${g.aplicado ? `<p class="info-box">Grade aplicada${g.aplicadoEm ? ` em ${fmtDate(g.aplicadoEm)}` : ''}: o ciclo de matérias da tela Hoje segue estas fatias.</p>
      <div class="stack"><a class="btn primary block" href="#/hoje">Ir para Hoje</a><button class="btn block" data-act="cicloPadrao">Voltar ao ciclo padrão (valor na prova)</button></div>`
    : `<div class="stack"><button class="btn primary block" data-act="aplicarGrade">Usar esta grade no meu plano</button><a class="btn block" href="#/hoje">Agora não</a></div>
      <p class="small muted">Usar a grade muda o ciclo de matérias, a meta diária (${meta} questões) e os dias planejados${r.dataProva ? ' e guarda a data da prova' : ''}. Você pode voltar ao ciclo padrão quando quiser.</p>`}
  </section>
  <details class="card"><summary>Ver as ${g.total} questões com comentário</summary>
    ${g.questoes.map((qid, i) => { const q = questao(qid); const t = S.tentativas.find((x) => x.id === g.tentativas?.[qid]); return q ? `<div class="diag-rev"><p class="kicker">Questão ${i + 1} · ${esc(disciplina(q.disciplina)?.nome || '')}</p>${t ? feedbackHTML(q, t) : `<p class="small muted">Você pulou esta questão.</p><p>${esc(q.enunciado)}</p><p class="small"><b>Gabarito:</b> ${esc(q.alternativas.find((a) => a.correta)?.texto || '')}</p>`}</div>` : ''; }).join('')}
  </details>
  <p><button class="btn" data-act="refazer">Refazer o diagnóstico</button></p>
  <p class="small muted">Como a grade é feita: cada matéria parte do que vale na prova (questões × peso). Sobe 30% se você nunca estudou e desce 30% se já domina; sobe 25% se errou todas as questões dela no diagnóstico e desce 15% se acertou todas. Depois, tudo é ajustado para somar 100%.</p>`;
}

let filaRevisao = null; // { skills, idx, atual: { skill, qid, tid } }
function escolherQuestao(skill) {
  const pool = [...questoesDaSkill(skill), ...QUESTOES_AULAS.filter((q) => q.skill === skill)];
  const ultimo = (qid) => { const ts = S.tentativas.filter((t) => t.questao === qid); return ts.length ? ts.at(-1).quando : ''; };
  return [...pool].sort((a, b) => ultimo(a.id).localeCompare(ultimo(b.id)))[0];
}

function viewSessaoRevisao(reduzida) {
  const d = hoje();
  if (!filaRevisao) {
    const due = vencidos(S.revisoes, d).map((r) => r.skill);
    filaRevisao = { skills: reduzida ? due.slice(0, 1) : due, idx: 0, atual: null };
  }
  const f = filaRevisao;
  ctl.sair = () => { filaRevisao = null; salvar('Progresso salvo.'); location.hash = '#/revisoes'; };
  const topo = `<div class="sessao-top"><button class="btn small" data-act="sair">Pausar e sair</button><span class="etapa">${f.skills.length ? `Revisão ${Math.min(f.idx + 1, f.skills.length)} de ${f.skills.length}` : ''}</span></div>`;

  if (!f.skills.length) { filaRevisao = null; return `${topo}<h1>Nenhuma revisão para hoje</h1><p>Volte quando houver revisões vencidas.</p><a class="btn" href="#/revisoes">Ver agenda</a>`; }
  if (f.idx >= f.skills.length) {
    ctl.encerrar = () => { filaRevisao = null; location.hash = '#/encerrado'; };
    ctl.mais = () => { filaRevisao = null; location.hash = '#/hoje'; };
    const prox = Object.values(S.revisoes).sort((a, b) => a.vence.localeCompare(b.vence))[0];
    return `${topo}<h1>Revisões concluídas</h1><div class="card"><p style="margin:0">Você concluiu a sessão planejada. Próxima revisão: <strong>${prox ? `${relativeLabel(prox.vence, d)} (${fmtDate(prox.vence)})` : '—'}</strong>.</p></div>
      <div class="stack"><button class="btn primary block" data-act="encerrar">Encerrar por hoje</button><button class="btn block" data-act="mais">Fazer mais uma atividade</button></div>`;
  }
  const skill = f.skills[f.idx];
  if (!f.atual || f.atual.skill !== skill) f.atual = { skill, qid: escolherQuestao(skill).id, tid: null };
  const q = questao(f.atual.qid);
  const t = f.atual.tid && S.tentativas.find((x) => x.id === f.atual.tid);
  const jaVista = S.tentativas.some((x) => x.questao === q.id && x.id !== f.atual.tid);
  ctl.responder = (form) => {
    const r = lerResposta(form);
    const tt = st.registrarTentativa(S, q, { escolha: r.escolha, confianca: r.confianca, duracaoMs: r.duracaoMs, data: d, quando: new Date().toISOString(), contexto: 'revisao' });
    st.registrarRevisao(S, skill, { correta: tt.correta, confianca: tt.confianca }, d);
    f.atual.tid = tt.id; focarApos = 'correcao'; salvar(); render();
  };
  ctl.proxima = () => { f.idx += 1; f.atual = null; render(); };
  ligarCausa(liberarContinuar);
  const item = S.revisoes[skill];
  const podeSeguir = Boolean(t);
  return `${topo}<h1>${esc(skillNome(skill))}</h1>
    <p class="small muted">${jaVista ? 'Questão já vista antes: repetir ajuda, mas não comprova domínio sozinha.' : 'Questão nova para você.'}</p>
    ${questaoHTML(q, { chave: `rev-${skill}-${q.id}`, tentativa: t })}
    ${t ? `<p class="info-box">Próxima revisão desta habilidade: ${fmtDate(item.vence)} (${relativeLabel(item.vence, d)}).</p>
      <button class="btn primary block" data-act="proxima" ${podeSeguir ? '' : 'disabled'}>Continuar</button>` : ''}`;
}

// ---------- SIMULADOS ----------
function viewSimulados() {
  const res = (tipo) => S.simulados.filter((x) => x.tipo === tipo && x.resultado);
  const andamento = (tipo) => S.simulados.find((x) => x.tipo === tipo && !x.resultado);
  const linhaRes = (m) => `<li>${fmtDate(m.data)} · ${m.resultado.pontos}/${m.resultado.max} pontos · ${m.resultado.acertos} de ${m.questoes.length} corretas · <a href="#/simulados/resultado/${m.id}">ver correção</a></li>`;
  const esp = andamento('espelho'); const comp = andamento('completo');
  return `<h1>Simulados</h1>
  <section class="card destaque"><div class="kicker">Novo · prova inteira com relógio</div>
    <h2 style="margin:.3rem 0 .4rem">Simulado completo cronometrado</h2>
    <p>${totalQuestoes(disciplinasAtivas())} questões sorteadas do banco na quantidade de cada matéria do edital, com cronômetro. No fim, um relatório mostra onde você perde pontos: matéria, assunto, tipo de erro e tempo.</p>
    <a class="btn primary" href="#/simulados/completo">${comp ? `Continuar (questão ${comp.idx + 1} de ${comp.questoes.length})` : 'Começar simulado completo'}</a>
    ${res('completo').length ? `<ul class="clean list" style="margin-top:.8rem">${res('completo').slice(-3).reverse().map(linhaRes).join('')}</ul>` : ''}
  </section>
  ${QUESTOES_ESPELHO.length ? `<section class="card destaque"><div class="kicker">Formato da prova real</div>
    <h2 style="margin:.3rem 0 .4rem">Simulado espelho</h2>
    <p>${QUESTOES_ESPELHO.length} questões autorais, uma para cada questão de uma prova anterior, no mesmo assunto e na mesma ordem. Pontuação com os pesos do edital: até ${maxObjetiva(DISCIPLINAS)} pontos.</p>
    <a class="btn" href="#/simulados/espelho">${esp ? `Continuar (questão ${esp.idx + 1} de ${QUESTOES_ESPELHO.length})` : 'Começar simulado espelho'}</a>
    ${res('espelho').length ? `<ul class="clean list" style="margin-top:.8rem">${res('espelho').slice(-3).reverse().map(linhaRes).join('')}</ul>` : ''}
  </section>` : ''}
  <section class="card"><h2 style="margin-top:0">Minissimulado · 10 questões</h2>
    <p>Dez questões variadas do banco, sem comentários até o fim, com os pesos do edital.</p>
    <a class="btn" href="#/simulados/mini">${andamento('mini') ? 'Continuar minissimulado' : 'Começar minissimulado'}</a>
    ${res('mini').length ? `<ul class="clean list" style="margin-top:.8rem">${res('mini').slice(-3).reverse().map(linhaRes).join('')}</ul>` : ''}
  </section>
  <section class="card"><h2 style="margin-top:0">Banco de questões</h2>
    <p>${questoesAtivas().length} questões com comentário logo após cada resposta. Escolha a matéria e pratique no seu ritmo.</p>
    <a class="btn" href="#/questoes">Praticar por matéria</a></section>
  ${PROVAS.length ? `<section class="card"><h2 style="margin-top:0">Provas anteriores</h2>
    <p>Catálogo das provas anteriores e o mapa de assuntos que a banca cobrou.</p>
    <a class="btn" href="#/provas">Ver catálogo</a></section>` : ''}
  <section class="card"><h2 style="margin-top:0">Discursiva</h2>
    ${DISCURSIVAS.map((d) => `<p>${esc(d.enunciado.slice(0, 120))}…</p><p class="small muted">Treino com rubrica pedagógica · resposta-modelo separada do enunciado.</p><a class="btn" href="#/simulados/discursiva/${d.id}">Abrir treino</a>`).join('')}
  </section>`;
}

// Simulado em andamento (mini = 10 variadas; espelho = 70 na ordem da prova)
const ROTULO_SIM = { 'desafio-oficial': 'Desafio Oficial', pegadinha: 'Modo Pegadinha', mini: 'Minissimulado', espelho: 'Simulado espelho', completo: 'Simulado completo cronometrado' };
// Relógio dos simulados com tempo (completo e espelho). O tempo só corre com a tela do simulado aberta.
let relogioSim = null;
function pausarRelogioSim() {
  clearInterval(relogioSim); relogioSim = null;
  for (const x of S?.simulados || []) if (!x.resultado && x.retomadaEm) { x.gastoMs = (x.gastoMs || 0) + Date.now() - x.retomadaEm; x.retomadaEm = null; }
}
const fmtRelogio = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); const h = Math.floor(t / 3600); const m = Math.floor((t % 3600) / 60); return `${h}:${String(m).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
// Tempo esgotado: as questões que faltam ficam em branco e o simulado é corrigido.
function esgotarSimulado(sim) {
  pausarRelogioSim();
  for (const qid of sim.questoes) if (!sim.respostas[qid]) sim.respostas[qid] = { escolha: null, confianca: 'branco', duracaoMs: 0, branco: true };
  sim.idx = sim.questoes.length; sim.esgotado = true;
  finalizarSimulado(sim, hoje()); salvar('O tempo acabou. As questões que faltavam ficaram em branco.'); render();
}
function viewSimulado(tipo) {
  const d = hoje();
  S.simulados = S.simulados.filter((x) => x.resultado || x.questoes?.length); // simulado vazio (sem questões) não trava a tela
  if (tipo === 'desafio-oficial') {
    const des = statusDesafioOficial(S, AULAS_SOLDADO, d);
    const emAnd = S.simulados.find((x) => x.tipo === tipo && !x.resultado);
    if (!emAnd && !des.podeFazer) {
      return `<p><a href="#/oficial">← Trilhas de Oficial</a></p><h1>Desafio Oficial</h1>
        <section class="card">${des.jaConquistou
          ? '<p><strong>Você conquistou o bônus de Oficial.</strong> Ele vale quando os planos pagos começarem.</p>'
          : des.liberado && des.esperaDias > 0
            ? `<p>Você poderá refazer o Desafio Oficial a partir de <strong>${fmtDate(des.proximaData)}</strong> (espera de 3 dias entre tentativas).</p>`
            : `<p>Conclua pelo menos <strong>${MIN_PCT_SOLDADO}% das aulas de Soldado</strong> para liberar o Desafio Oficial (atual: ${des.concluidas} de ${des.total}, ${des.pct}%).</p>`}
        <a class="btn" href="#/oficial">Ver Trilhas de Oficial</a></section>`;
    }
  }
  const sim = S.simulados.find((x) => x.tipo === tipo && !x.resultado);
  ctl.sair = () => { salvar('Simulado pausado. Suas respostas foram salvas.'); location.hash = tipo === 'desafio-oficial' ? '#/oficial' : '#/simulados'; };
  if (!sim) {
    ctl.iniciar = () => {
      let ordem;
      const sel = document.getElementById('tempo-sim'); const limiteMin = sel ? Number(sel.value) : 0;
      if (tipo === 'espelho') ordem = QUESTOES_ESPELHO.map((q) => q.id);
      else if (tipo === 'desafio-oficial') { const doSoldado = new Set(DISCIPLINAS.flatMap((d) => d.topicos.map((t) => t.id))); ordem = sortearQuestoesDesafio(todasQuestoes().filter((q) => doSoldado.has(q.topico)), S); }
      else if (tipo === 'completo') ordem = rel.montarCompleto(questoesAtivas(), disciplinasAtivas(), { feitas: new Set(S.tentativas.map((t) => t.questao)) });
      else if (tipo === 'pegadinha') ordem = jg.embaralhar(jg.questoesPegadinha(questoesAtivas()), jg.sementeDe(String(Date.now()))).slice(0, 10).map((q) => q.id);
      else {
        const tids = new Set(disciplinasAtivas().flatMap((dd) => dd.topicos.map((t) => t.id)));
        const pool = todasQuestoes().filter((q) => tids.has(q.topico));
        const base = pool.length >= 10 ? pool : todasQuestoes();
        const cont = (id) => S.tentativas.filter((t) => t.questao === id).length;
        ordem = base.map((q) => ({ q, r: Math.random() })).sort((a, b) => (cont(a.q.id) - cont(b.q.id)) || (a.r - b.r)).slice(0, 10).map((x) => x.q.id);
      }
      if (!ordem.length) { toast('Ainda não há questões suficientes para este simulado.'); return; }
      S.simulados.push({ id: st.uid('s'), tipo, data: d, questoes: ordem, respostas: {}, idx: 0, resultado: null, inicio: new Date().toISOString(), ...(['completo', 'espelho'].includes(tipo) ? { limiteMin, gastoMs: 0, retomadaEm: null } : {}) });
      salvar(); render();
    };
    const escolhaTempo = ['completo', 'espelho'].includes(tipo) ? `<label class="small" for="tempo-sim"><b>Tempo do simulado</b></label>
      <select id="tempo-sim" style="display:block;margin:.3rem 0 1rem">${rel.TEMPOS_SIMULADO.map((t) => `<option value="${t.min}" ${t.min === 240 ? 'selected' : ''}>${t.rotulo}</option>`).join('')}</select>
      <p class="small muted">Confira no edital o tempo da prova. O relógio só corre com o simulado aberto: ao pausar, ele para. Quando o tempo acaba, as questões que faltam ficam em branco, como na prova.</p>` : '';
    const info = tipo === 'completo'
      ? `<ul><li>${totalQuestoes(disciplinasAtivas())} questões sorteadas do banco, na quantidade de cada matéria do edital (as que você ainda não fez vêm primeiro).</li><li>Uma por tela, sem comentário até o fim, como na prova.</li><li>Pontuação com os pesos do edital (máximo ${maxObjetiva(disciplinasAtivas())}).</li><li>No fim: relatório de onde você perde pontos.</li></ul><p class="small muted">Questões autorais, em revisão.</p>`
      : tipo === 'espelho'
      ? `<ul><li>${QUESTOES_ESPELHO.length} questões, na ordem da prova anterior.</li><li>Comentários de todas as alternativas no fim.</li><li>Pontuação com os pesos do edital (máximo ${maxObjetiva(DISCIPLINAS)}).</li><li>Pode pausar e continuar quando quiser.</li></ul>
         <p class="small muted">Questões autorais “espelho”: mesmo assunto da questão original, com texto e situação próprios. A prova original não é reproduzida.</p>`
      : tipo === 'desafio-oficial'
        ? `<ul><li>${QUESTOES_DESAFIO} questões das disciplinas em comum entre Soldado e Oficial.</li><li>Sem comentários até o final.</li><li>Acertou ${MIN_PCT_DESAFIO}% ou mais (14 de 20): conquista o bônus de Oficial.</li><li>Se não atingir ${MIN_PCT_DESAFIO}%, poderá refazer depois de 3 dias.</li></ul>`
      : tipo === 'pegadinha' ? `<ul><li>${Math.min(10, jg.questoesPegadinha(questoesAtivas()).length)} questões com armadilhas clássicas de banca, uma por tela.</li><li>No fim, cada comentário explica qual era a pegadinha.</li><li>Pode pausar e continuar depois.</li></ul><p class="small muted">Questões autorais, em revisão.</p>`
        : '<ul><li>10 questões variadas da trilha ativa, uma por tela.</li><li>Comentários no fim.</li><li>Pontuação pelo peso de cada disciplina.</li><li>Pode pausar e continuar depois.</li></ul>';
    return `<p><a href="${tipo === 'desafio-oficial' ? '#/oficial' : '#/simulados'}">← Voltar</a></p><h1>${ROTULO_SIM[tipo]}</h1>${info}${escolhaTempo}
      <button class="btn primary block" data-act="iniciar">Começar</button>`;
  }
  ctl.sair = () => { pausarRelogioSim(); salvar('Simulado pausado. Suas respostas e o tempo foram salvos.'); location.hash = '#/simulados'; };
  let relogioHTML = '';
  if (sim.limiteMin) {
    if (!sim.retomadaEm) sim.retomadaEm = Date.now();
    if (rel.restanteMs(sim) <= 0) { setTimeout(() => esgotarSimulado(sim), 0); return '<p>O tempo acabou. Corrigindo…</p>'; }
    clearInterval(relogioSim);
    relogioSim = setInterval(() => {
      const el = document.getElementById('relogio-sim'); const r = rel.restanteMs(sim);
      if (r <= 0) { esgotarSimulado(sim); return; }
      if (el) { el.textContent = fmtRelogio(r); el.classList.toggle('alerta', r < 15 * 60000); }
    }, 1000);
    const r = rel.restanteMs(sim);
    relogioHTML = `<span class="relogio-sim ${r < 15 * 60000 ? 'alerta' : ''}" role="timer" aria-label="Tempo restante"><b id="relogio-sim" class="num">${fmtRelogio(r)}</b></span>`;
  }
  const q = questao(sim.questoes[sim.idx]);
  const disc = ['espelho', 'desafio-oficial'].includes(tipo) ? disciplina(q.disciplina) : disciplinaDaQuestao(q);
  const topo = `<div class="sessao-top"><button class="btn small" data-act="sair">Pausar e sair</button>${relogioHTML}<span class="etapa">Questão ${sim.idx + 1} de ${sim.questoes.length}</span></div>
    <div class="progress" aria-hidden="true" style="margin-bottom:1rem"><span style="width:${Math.round((sim.idx / sim.questoes.length) * 100)}%"></span></div>`;
  ctl.responder = (form) => {
    const r = lerResposta(form);
    sim.respostas[q.id] = { escolha: r.escolha, confianca: r.confianca, duracaoMs: r.duracaoMs };
    sim.idx += 1;
    if (sim.idx >= sim.questoes.length) { pausarRelogioSim(); finalizarSimulado(sim, d); }
    salvar(); render();
  };
  return `${topo}<h1 class="sr-only">${ROTULO_SIM[tipo]}</h1><p class="kicker" style="margin:0 0 .4rem">${esc(disc.nome)} · peso ${disc.peso}</p>
    ${questaoHTML(q, { chave: `sim-${sim.id}-${q.id}`, rotuloBotao: sim.idx + 1 === sim.questoes.length ? 'Responder e ver resultado' : 'Responder e avançar', numero: sim.idx + 1 })}`;
}

function finalizarSimulado(sim, d) {
  const tids = {};
  for (const qid of sim.questoes) {
    const q = questao(qid); const r = sim.respostas[qid] || { escolha: null, confianca: 'branco', duracaoMs: 0, branco: true };
    const t = st.registrarTentativa(S, q, { escolha: r.escolha, confianca: r.confianca, duracaoMs: r.duracaoMs, data: d, quando: new Date().toISOString(), contexto: sim.tipo });
    tids[qid] = t.id;
    // Erro em simulado antecipa a revisão da habilidade (se houver estudo registrado). Acerto não avança estágio.
    if (!t.correta && S.revisoes[q.skill]) S.revisoes[q.skill] = { ...S.revisoes[q.skill], estagio: 0, vence: addDays(d, 1), historico: [...S.revisoes[q.skill].historico, { data: d, tipo: 'erro_simulado' }] };
  }
  const resp = sim.questoes.map((qid) => { const qq = questao(qid); return { disciplina: qq.disciplina, topico: qq.topico, correta: S.tentativas.find((t) => t.id === tids[qid]).correta }; });
  const matrizSim = sim.tipo === 'desafio-oficial' || sim.tipo === 'espelho' ? DISCIPLINAS : disciplinasAtivas();
  const p = pontuar(matrizSim, resp, { modo: sim.tipo === 'espelho' ? 'integral' : 'parcial' });
  const acertos = resp.filter((r) => r.correta).length;
  sim.tentativas = tids;
  if (sim.limiteMin !== undefined) sim.tempoGastoMs = sim.limiteMin ? Math.min(sim.gastoMs || 0, sim.limiteMin * 60000) : sim.gastoMs || 0;
  sim.resultado = { pontos: p.pontos, max: p.max, acertos, novas: sim.questoes.filter((qid) => S.tentativas.find((t) => t.id === tids[qid]).nova).length, porDisciplina: p.porDisciplina };
  if (sim.tipo === 'desafio-oficial') {
    const rd = registrarResultadoDesafio(S, acertos, sim.questoes.length, d);
    sim.resultado.desafioOficial = { nota: rd.nota, passou: rd.passou };
  }
  location.hash = `#/simulados/resultado/${sim.id}`;
}

function viewResultadoSimulado(id) {
  const sim = S.simulados.find((x) => x.id === id && x.resultado);
  if (!sim) return '<h1>Resultado não encontrado</h1><a class="btn" href="#/simulados">Voltar</a>';
  ligarCausa(liberarContinuar);
  ctl.encerrar = () => { location.hash = '#/encerrado'; };
  const r = sim.resultado;
  const matrizRes = sim.tipo === 'desafio-oficial' || sim.tipo === 'espelho' ? DISCIPLINAS : disciplinasAtivas();
  const por = r.porDisciplina || pontuar(matrizRes, sim.questoes.map((qid) => { const qq = questao(qid); return { disciplina: qq.disciplina, topico: qq.topico, correta: S.tentativas.find((t) => t.id === sim.tentativas[qid])?.correta }; })).porDisciplina;
  const linhas = Object.entries(por).filter(([, x]) => x?.total).map(([, x]) => `<tr><td>${esc(x.nome)}</td><td class="num">${x.acertos}/${x.total}</td><td class="num">${x.pontos}/${x.max}</td></tr>`).join('');
  return `<div class="sessao-top"><a class="btn small" href="#/simulados">Sair</a><span class="etapa">Resultado</span></div>
    <div class="kicker">${ROTULO_SIM[sim.tipo] || 'Simulado'}</div><h1>Resultado</h1>
    <div class="card destaque"><div class="display" style="font-size:2.4rem;margin:0">${r.pontos} <span class="muted" style="font-size:1.2rem">de ${r.max} pontos</span></div>
    <p style="margin:.3rem 0 0">${r.acertos} de ${sim.questoes.length} corretas · ${r.novas} questões eram novas para você.</p>
    ${r.desafioOficial ? (r.desafioOficial.passou
      ? '<p class="info-box" style="margin:.6rem 0 0"><strong>Você conquistou o bônus de Oficial.</strong> Ele vale quando os planos pagos começarem. <a href="#/oficial">Abrir Trilhas de Oficial</a></p>'
      : `<p class="small" style="margin:.6rem 0 0">Aproveitamento de ${r.desafioOficial.nota}% (mínimo para o bônus: ${MIN_PCT_DESAFIO}%). Você poderá refazer o Desafio Oficial depois de 3 dias.</p>`) : ''}
    <p class="small muted" style="margin:.4rem 0 0">${sim.tipo === 'espelho' ? 'Estimativa com questões autorais no formato do edital. Não é previsão de nota nem de aprovação.' : `Amostra de ${sim.questoes.length} questões: orienta o estudo, mas não estima a nota da prova.`}</p></div>
    ${sim.tempoGastoMs !== undefined ? `<p class="small muted">Tempo usado: ${fmtRelogio(sim.tempoGastoMs)}${sim.limiteMin ? ` de ${fmtRelogio(sim.limiteMin * 60000)}` : ''}${sim.esgotado ? ' · o tempo acabou antes do fim' : ''}.</p>` : ''}
    ${sim.questoes.length >= 10 ? relatorioPerdasHTML(sim) : ''}
    <h2>Por disciplina</h2>
    <div class="card table-wrap"><table><thead><tr><th>Disciplina</th><th class="num">Acertos</th><th class="num">Pontos</th></tr></thead><tbody>${linhas}</tbody></table></div>
    <h2>Correção comentada</h2>
    ${sim.questoes.map((qid, i) => { const t = S.tentativas.find((x) => x.id === sim.tentativas[qid]); const q = questao(qid); return `<details class="card" ${t?.correta ? '' : 'open'}><summary>${t?.correta ? '✓' : '✗'} Questão ${i + 1} · ${esc(disciplina(q.disciplina).nome)}</summary>${feedbackHTML(q, t)}</details>`; }).join('')}
    <div class="stack"><button class="btn primary block" data-act="encerrar">Encerrar por hoje</button><a class="btn block" href="#/hoje">Fazer mais uma atividade</a></div>`;
}

function relatorioPerdasHTML(sim) {
  const itens = sim.questoes.map((qid) => {
    const q = questao(qid); const t = S.tentativas.find((x) => x.id === sim.tentativas[qid]); const dd = ['espelho', 'desafio-oficial'].includes(sim.tipo) ? disciplina(q.disciplina) : disciplinaDaQuestao(q);
    return { disciplina: dd.id, nome: dd.nome, topico: q.topico, topicoNome: topico(q.topico)?.titulo || q.topico, peso: dd.peso, correta: Boolean(t?.correta), confianca: t?.confianca, duracaoMs: t?.duracaoMs || 0, branco: Boolean(sim.respostas[qid]?.branco) };
  });
  const r = rel.relatorioPerdas(itens);
  if (!r.totalPerdido) return '<section class="card destaque"><h2 style="margin-top:0">Onde você perde pontos</h2><p>Você não perdeu nenhum ponto neste simulado. Excelente!</p></section>';
  const pct = (x) => `${Math.round(x * 100)}%`;
  const seg = (ms) => (ms >= 60000 ? `${Math.floor(ms / 60000)} min ${Math.round((ms % 60000) / 1000)} s` : `${Math.round(ms / 1000)} s`);
  const causas = [['certeza', 'Errou com certeza', 'o conceito está errado na sua cabeça: revise a teoria'], ['duvida', 'Errou com dúvida', 'conhece parte do assunto: faça mais questões'], ['chute', 'Chutou e errou', 'assunto não estudado ainda'], ['branco', 'Em branco', 'faltou tempo: treine o ritmo']].filter(([k]) => r.causas[k]);
  return `<section class="card destaque relatorio-perdas" aria-labelledby="rp-t"><h2 id="rp-t" style="margin-top:0">Onde você perde pontos</h2>
    <p>Você deixou <b class="num">${r.totalPerdido}</b> pontos na mesa.${r.ganho ? ` Se recuperar metade dos erros em ${r.foco.map((g) => esc(g.nome)).join(', ')}, ganha cerca de <b class="num">${Math.round(r.ganho)}</b> pontos.` : ''}</p>
    <h3 class="small">Por matéria</h3>
    <ul class="clean ciclo-lista">${r.porMateria.filter((g) => g.perdidos).map((g) => `<li><span class="small">${esc(g.nome)}</span><span class="bar fina" role="img" aria-label="${pct(g.pctDoPerdido)} dos pontos perdidos"><i style="width:${pct(g.pctDoPerdido)}"></i></span><span class="small num muted">−${g.perdidos} (${g.erros}/${g.total})</span></li>`).join('')}</ul>
    <h3 class="small">Assuntos que mais tiraram pontos</h3>
    <ol class="small">${r.porAssunto.slice(0, 6).map((g) => `<li><b>${esc(g.nome)}</b> <span class="muted">(${esc(disciplinaAtiva(g.disciplina)?.nome || g.disciplina)})</span>: ${g.erros} de ${g.total} erradas, −${g.perdidos} pontos · <a href="#/questoes/praticar?t=${g.id}">praticar</a> · <a href="#/vespera/${g.id}">resumo</a></li>`).join('')}</ol>
    <h3 class="small">Tipo de erro</h3>
    <ul class="small">${causas.map(([k, rot, dica]) => `<li><b>${rot}</b>: ${r.causas[k]} ${r.causas[k] === 1 ? 'questão' : 'questões'} (−${r.pontosCausa[k]} pontos), ${dica}.</li>`).join('')}</ul>
    ${r.sorte ? `<p class="small muted">Atenção: ${r.sorte} dos seus pontos vieram de acertos com dúvida ou chute. Na prova, eles podem escapar.</p>` : ''}
    <h3 class="small">Tempo</h3>
    <p class="small">Tempo típico por questão: <b>${seg(r.mediana)}</b>.${r.tempoMateria[0]?.mediaMs ? ` Matéria mais lenta: ${esc(r.tempoMateria[0].nome)} (${seg(r.tempoMateria[0].mediaMs)} por questão).` : ''}${r.demoradasErradas ? ` ${r.demoradasErradas} ${r.demoradasErradas === 1 ? 'questão demorada terminou' : 'questões demoradas terminaram'} em erro: na prova, pule e volte depois.` : ''}</p>
  </section>`;
}

function viewHistorico() { location.hash = '#/simulados/espelho'; return ''; }

// ---------- CONTINUAR, SEMANA, DOMÍNIO, EXPLICAÇÃO E PASSEIO (itens 29 e 30 e sugestões de 20/12/2026) ----------
function marcarPontoDaRota(partes) {
  const d = hoje(); const [r, id] = partes;
  let p = null;
  if (r === 'aula' && id && aulaPorId(id)) p = { tipo: 'aula', id, href: `#/aula/${id}`, titulo: `Aula: ${aulaPorId(id).titulo}` };
  else if (r === 'licao' && id && licao(id)) p = { tipo: 'licao', id, href: `#/licao/${id}`, titulo: `Lição: ${licao(id).titulo}` };
  else if (r === 'simulados' && ROTULO_SIM[id] && S.simulados.some((x) => x.tipo === id && !x.resultado)) p = { tipo: 'simulado', id, href: `#/simulados/${id}`, titulo: ROTULO_SIM[id] };
  else if (r === 'flashcards' && fc.cardsVencidos(S.flashcards, d).length) p = { tipo: 'flashcards', href: '#/flashcards', titulo: 'Flashcards dos seus erros' };
  if (!p) return;
  const antes = S.ultimoPonto;
  if (antes?.href === p.href && antes.data === d) return;
  ap.marcarPonto(S, { ...p, data: d }); P.set('estado', S);
}
function pontoConcluido(p) {
  if (p.tipo === 'aula' || p.tipo === 'licao') return Boolean(S.licoes[p.id]?.concluidaEm);
  if (p.tipo === 'simulado') return !S.simulados.some((x) => x.tipo === p.id && !x.resultado);
  if (p.tipo === 'flashcards') return !fc.cardsVencidos(S.flashcards, hoje()).length;
  return false;
}
function semanaHTML(r) {
  const a = r.atual; const b = r.anterior;
  if (!a.questoes && !b.questoes) return '';
  const nome = (id) => esc(disciplina(id)?.nome || id);
  const seta = (x, y) => (y == null || x == null ? '' : x > y ? ' <span class="sobe">▲</span>' : x < y ? ' <span class="desce">▼</span>' : '');
  return `<section class="card semana-resumo" aria-labelledby="sem-t"><div class="kicker" id="sem-t">Sua semana · ${fmtDate(r.inicio).slice(0, 5)} a ${fmtDate(r.fim).slice(0, 5)}</div>
    <div class="stats" style="margin-top:.5rem">
      <div class="stat"><b class="num">${a.questoes}${seta(a.questoes, b.questoes)}</b><span>questões (semana anterior: ${b.questoes})</span></div>
      <div class="stat"><b class="num">${a.pct == null ? '—' : `${a.pct}%`}${seta(a.pct, b.pct)}</b><span>de acerto${b.pct == null ? '' : ` (antes: ${b.pct}%)`}</span></div>
      <div class="stat"><b class="num">${a.dias}</b><span>${a.dias === 1 ? 'dia de estudo' : 'dias de estudo'} · ${a.minutos} min</span></div></div>
    <ul class="clean small" style="margin:.6rem 0 0">
      ${r.melhorou ? `<li>📈 Melhorou em <b>${nome(r.melhorou.id)}</b>: agora ${Math.round(r.melhorou.pct * 100)}% de acerto.</li>` : ''}
      ${r.piorou ? `<li>📉 Caiu em <b>${nome(r.piorou.id)}</b>. Vale uma revisão.</li>` : ''}
      ${r.estudarAgora ? `<li>🎯 Estude agora: <a href="#/questoes/praticar?d=${r.estudarAgora}">${nome(r.estudarAgora)}</a>, a matéria com menos acertos nesta semana.</li>` : ''}
      ${!r.melhorou && !r.piorou && !r.estudarAgora ? '<li>Responda pelo menos 3 questões por matéria para a Central comparar as semanas.</li>' : ''}
    </ul></section>`;
}
function viewDominio() {
  const qs = todasQuestoes(); const top = new Map(qs.map((q) => [q.id, q.topico]));
  const dom = ap.dominioTopicos(S.tentativas, (id) => top.get(id));
  const ROT = { verde: 'Domina', amarelo: 'Quase lá', vermelho: 'Precisa reforçar', cinza: 'Poucos dados' };
  const tot = { verde: 0, amarelo: 0, vermelho: 0, cinza: 0 };
  const blocos = DISCIPLINAS.map((dd) => {
    const itens = dd.topicos.map((t) => { const x = dom[t.id]; const n = x?.nivel || 'cinza'; tot[n] += 1;
      return `<li><a class="dom-t dom-${n}" href="#/questoes/praticar?t=${t.id}"><span class="dom-bola" aria-hidden="true"></span><span class="dom-nome">${esc(t.titulo)}</span><span class="small muted">${x ? `${x.certas} de ${x.feitas}` : 'sem questões'}</span><span class="sr-only"> · ${ROT[n]}</span></a></li>`; }).join('');
    return `<details class="card" ${dd.topicos.some((t) => dom[t.id]) ? 'open' : ''}><summary><b>${esc(dd.nome)}</b></summary><ul class="clean dom-lista">${itens}</ul></details>`;
  }).join('');
  return `<p style="margin:0 0 .6rem"><a href="#/trilha" class="btn ghost small" style="padding-left:0">← Trilha</a></p>
  <h1>Mapa de domínio</h1>
  <p class="muted">Cada assunto ganha uma cor pelas suas últimas 10 respostas. Toque num assunto para praticar.</p>
  <ul class="clean dom-legenda">${['vermelho', 'amarelo', 'verde', 'cinza'].map((n) => `<li class="dom-${n}"><span class="dom-bola" aria-hidden="true"></span>${ROT[n]} <b class="num">${tot[n]}</b></li>`).join('')}</ul>
  <p class="small muted">Verde: 80% ou mais. Amarelo: de 50% a 79%. Vermelho: abaixo de 50%. Cinza: menos de 3 respostas no assunto.</p>
  ${blocos}`;
}
function explicacaoConfHTML(a, texto, mostrar) {
  if (!mostrar) return '';
  const termos = ap.termosChave([a.definicao?.titulo, ...(a.definicao?.itens || []), ...(a.camadas?.prova || [])].filter(Boolean));
  const c = ap.conferirExplicacao(texto, termos);
  const ja = S.explicacoes?.[a.id]?.autoavaliacao;
  return `<div class="card flat expl-conf" style="margin-top:.7rem">
    <p class="small" style="margin:0 0 .4rem"><b>Palavras-chave da aula que você usou:</b> ${c.usados.length ? c.usados.map((x) => `<span class="tag ok">${esc(x)}</span>`).join(' ') : 'nenhuma ainda'}</p>
    ${c.faltam.length ? `<p class="small" style="margin:0 0 .4rem"><b>Que tal incluir:</b> ${c.faltam.map((x) => `<span class="tag">${esc(x)}</span>`).join(' ')}</p>` : ''}
    <p class="small" style="margin:.5rem 0 .2rem"><b>Compare com a definição da aula:</b></p>
    <ul class="small">${(a.definicao?.itens || []).slice(0, 4).map((x) => `<li>${md(x)}</li>`).join('')}</ul>
    <p class="small muted" style="margin:.3rem 0 .5rem">As palavras-chave são só uma pista: o que vale é a ideia estar certa.</p>
    <div class="row" style="gap:.5rem;flex-wrap:wrap" role="group" aria-label="Como foi sua explicação?"><button class="btn small ${ja === 'bem' ? 'primary' : ''}" data-act="autoExpl" data-v="bem" aria-pressed="${ja === 'bem'}">Expliquei bem</button><button class="btn small ${ja === 'faltou' ? 'primary' : ''}" data-act="autoExpl" data-v="faltou" aria-pressed="${ja === 'faltou'}">Faltou alguma coisa</button></div></div>`;
}
const PASSOS_PASSEIO = [
  ['.missao .btn.grande', 'Sua tarefa do dia', 'Comece sempre por aqui. A Central escolhe o que estudar agora, conforme seu progresso.'],
  ['.continuar', 'Continuar de onde parei', 'Se você parar no meio de uma aula ou simulado, este botão leva de volta ao mesmo ponto.'],
  ['#nav a[href="#/trilha"]', 'Trilha', 'Todas as matérias e assuntos do edital, com aulas, questões e resumos de véspera.'],
  ['#nav a[href="#/revisoes"]', 'Revisões', 'O que você aprendeu volta no dia certo, e cada erro vira um flashcard. O número mostra o que vence hoje.'],
  ['#nav a[href="#/simulados"]', 'Simulados', 'Provas completas com relógio, minissimulados e o Modo Pegadinha.'],
  ['#nav a[href="#/caderno"]', 'Caderno', 'Suas notas e seus erros, com o motivo de cada um.'],
  ['a[href="#/busca"]', 'Buscar', 'Procure qualquer assunto, lei ou palavra.'],
  ['.btn-avaliar', 'Avaliar', 'Conte o que achou. Sua opinião ajuda a melhorar a Central.'],
];
function iniciarPasseio() {
  if (document.querySelector('.passeio')) return;
  S.ajustes.passeioPendente = false; P.set('estado', S);
  const passos = PASSOS_PASSEIO.filter(([sel]) => { const el = document.querySelector(sel); return el && el.getClientRects().length; });
  if (!passos.length) return;
  let i = 0;
  const caixa = document.createElement('div'); caixa.className = 'passeio'; caixa.setAttribute('role', 'dialog'); caixa.setAttribute('aria-modal', 'false'); caixa.setAttribute('aria-labelledby', 'passeio-t');
  const luz = document.createElement('div'); luz.className = 'passeio-luz'; luz.setAttribute('aria-hidden', 'true');
  const fechar = () => { caixa.remove(); luz.remove(); window.removeEventListener('hashchange', fechar); window.removeEventListener('resize', mostrar); document.removeEventListener('keydown', tecla); };
  const tecla = (e) => { if (e.key === 'Escape') fechar(); };
  function mostrar() {
    const [sel, t, txt] = passos[i]; const el = document.querySelector(sel);
    if (!el) { fechar(); return; }
    el.scrollIntoView({ block: 'nearest' });
    const r = el.getBoundingClientRect();
    Object.assign(luz.style, { top: `${r.top - 6}px`, left: `${r.left - 6}px`, width: `${r.width + 12}px`, height: `${r.height + 12}px` });
    caixa.innerHTML = `<div class="small muted">${i + 1} de ${passos.length} · passeio de 1 minuto</div><h2 id="passeio-t">${esc(t)}</h2><p>${esc(txt)}</p>
      <div class="row" style="gap:.5rem;justify-content:space-between"><button class="btn ghost small" data-p="pular">Pular passeio</button><span class="row" style="gap:.4rem">${i ? '<button class="btn small" data-p="voltar">Voltar</button>' : ''}<button class="btn primary small" data-p="seguir">${i === passos.length - 1 ? 'Começar a estudar' : 'Próximo'}</button></span></div>`;
    const alto = r.top > innerHeight / 2;
    caixa.style.top = alto ? 'auto' : `${Math.min(r.bottom + 14, innerHeight - 220)}px`;
    caixa.style.bottom = alto ? `${Math.max(innerHeight - r.top + 14, 12)}px` : 'auto';
    caixa.querySelector('[data-p="seguir"]').focus();
  }
  caixa.addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (!b) return; if (b.dataset.p === 'pular') fechar(); else if (b.dataset.p === 'voltar') { i -= 1; mostrar(); } else if (i >= passos.length - 1) { fechar(); toast('Bons estudos! O passeio fica em Ajustes, se quiser rever.'); } else { i += 1; mostrar(); } });
  document.body.append(luz, caixa); window.addEventListener('hashchange', fechar); window.addEventListener('resize', mostrar); document.addEventListener('keydown', tecla);
  mostrar();
}

// ---------- BANCO DE QUESTÕES ----------
let filaBanco = null; // { disc, ids, idx, tid }
function viewQuestoes() {
  const qs = todasQuestoes();
  const discs = disciplinasAtivas();
  const feitas = (lista) => lista.filter((q) => S.tentativas.some((t) => t.questao === q.id)).length;
  return `<p style="margin:0 0 .6rem"><a href="#/simulados" class="btn ghost small" style="padding-left:0">← Simulados</a></p>
  <h1>Banco de questões</h1>
  <p class="muted">Responda e veja na hora o comentário de cada alternativa, com um jeito simples de entender o assunto.</p>
  <a class="card materia destaque" href="#/questoes/praticar?d=todas"><span class="topo"><span class="kicker">Todas as matérias</span><span class="pct num">${feitas(questoesAtivas())}/${questoesAtivas().length} feitas</span></span><span class="nome">Praticar misturado</span></a>
  ${PROVAS.filter((pp) => pp.espelho === 'disponivel').map((pp) => { const l = qs.filter((q) => q.origem?.prova === pp.id); return `<a class="card materia" href="#/questoes/praticar?p=${pp.id}"><span class="topo"><span class="kicker">Espelho · ${esc(pp.banca)} ${pp.ano}</span><span class="pct num">${feitas(l)}/${l.length} feitas</span></span><span class="nome">${esc(pp.rotulo || pp.orgao)} · ${esc(pp.cargo.split(' — ').length > 1 && !pp.rotulo ? pp.cargo.split(' — ').pop() : pp.cargo.split(' (')[0].replace(' — Prova 1', '').replace(' — Prova 2', ''))}</span></a>`; }).join('')}
  ${discs.map((dd) => { const l = questoesDaDiscAtiva(dd); if (!l.length) return ''; return `<a class="card materia" href="#/questoes/praticar?d=${dd.id}"><span class="topo"><span class="kicker">${dd.grupo === 'Específicos' ? 'Específica' : 'Geral'} · peso ${dd.peso}</span><span class="pct num">${feitas(l)}/${l.length} feitas</span></span><span class="nome">${esc(dd.nome)}</span></a>`; }).join('')}
  <p class="nota-rodape">${ICO.info}<span>Questões autorais. As do tipo “espelho” seguem o assunto de uma questão real e indicam a prova de origem.</span></p>`;
}

function viewPraticar(disc) {
  if ((!filaBanco || filaBanco.disc !== disc) && (disc === 'mistura' || disc === 'volta')) {
    const sem = Date.now() % 100000;
    filaBanco = { disc, ids: disc === 'mistura' ? ap.filaMisturada(questoesAtivas(), S.tentativas, { semente: sem }) : ap.filaRetorno(questoesAtivas(), S.tentativas, { semente: sem }), idx: 0, tid: null };
  }
  if (!filaBanco || filaBanco.disc !== disc) {
    const ultimo = (id) => S.tentativas.filter((t) => t.questao === id).at(-1)?.quando || '';
    const dObj = !disc.startsWith('prova:') && !disc.startsWith('topico:') && disc !== 'todas' ? disciplinaAtiva(disc) : null;
    const lista = (dObj
      ? questoesDaDiscAtiva(dObj)
      : (disc === 'todas' ? questoesAtivas() : todasQuestoes()).filter((q) => disc === 'todas' || (disc.startsWith('prova:') ? q.origem?.prova === disc.slice(6) : q.topico === disc.slice(7)))
    ).sort((a, b) => ultimo(a.id).localeCompare(ultimo(b.id)));
    filaBanco = { disc, ids: lista.slice(0, 10).map((q) => q.id), idx: 0, tid: null };
  }
  const f = filaBanco;
  ctl.sair = () => { filaBanco = null; location.hash = '#/questoes'; };
  const nome = disc === 'mistura' ? 'Revisão misturada' : disc === 'volta' ? 'Plano de volta' : disc === 'todas' ? 'Todas as matérias' : disc.startsWith('prova:') ? rotuloProva(disc.slice(6)) : disc.startsWith('topico:') ? `${topico(disc.slice(7))?.titulo || disc.slice(7)}` : disciplinaAtiva(disc)?.nome || disc;
  const topo = `<div class="sessao-top"><button class="btn small" data-act="sair">Pausar e sair</button><span class="etapa">${esc(nome)} · ${Math.min(f.idx + 1, f.ids.length)} de ${f.ids.length}</span></div>`;
  if (!f.ids.length) return `${topo}<h1>Sem questões</h1><p>Ainda não há questões desta matéria.</p>`;
  if (f.idx >= f.ids.length) {
    ctl.mais = () => { filaBanco = null; render(); };
    const sessao = f.ids.map((id) => S.tentativas.filter((t) => t.questao === id).at(-1)).filter(Boolean);
    return `${topo}<h1>Bloco concluído</h1><div class="card"><p style="margin:0">${sessao.filter((t) => t.correta).length} de ${sessao.length} corretas neste bloco.</p></div>
      <div class="stack">${disc === 'volta' ? '<p class="info-box">Pronto: você voltou. Amanhã, siga a tarefa principal do dia, no seu ritmo.</p><a class="btn primary block" href="#/hoje">Voltar para Hoje</a>' : '<button class="btn primary block" data-act="mais">Fazer mais 10</button>'}<a class="btn block" href="#/questoes">Escolher outra matéria</a><a class="btn ghost block" href="#/encerrado">Encerrar por hoje</a></div>`;
  }
  const q = questao(f.ids[f.idx]);
  const t = f.tid && S.tentativas.find((x) => x.id === f.tid);
  ctl.responder = (form) => {
    const r = lerResposta(form);
    const tt = st.registrarTentativa(S, q, { escolha: r.escolha, confianca: r.confianca, duracaoMs: r.duracaoMs, data: hoje(), quando: new Date().toISOString(), contexto: 'banco' });
    f.tid = tt.id; focarApos = 'correcao'; salvar(); render();
  };
  ctl.proxima = () => { f.idx += 1; f.tid = null; render(); };
  ligarCausa(liberarContinuar);
  const podeSeguir = Boolean(t);
  return `${topo}<h1 class="sr-only">Praticar questões</h1>
    ${questaoHTML(q, { chave: `banco-${q.id}`, tentativa: t })}
    ${t ? `<div class="bottom-cta"><div class="inner"><button class="btn primary" style="flex:1" data-act="proxima" ${podeSeguir ? '' : 'disabled'}>Próxima questão</button></div></div>` : ''}`;
}

// ---------- CATÁLOGO DE PROVAS ----------
function viewProvas() {
  if (!PROVAS.length) return '<p><a href="#/simulados">← Simulados</a></p><h1>Provas anteriores</h1><p class="muted">Nenhuma prova cadastrada ainda.</p>';
  const ba = PROVAS.find((p) => p.principal) || PROVAS[0];
  const porDisc = DISCIPLINAS.map((dd) => ({ dd, itens: QUESTOES_ESPELHO.filter((q) => q.disciplina === dd.id) })).filter((x) => x.itens.length);
  return `<p style="margin:0 0 .6rem"><a href="#/simulados" class="btn ghost small" style="padding-left:0">← Simulados</a></p>
  <h1>Provas anteriores</h1>
  <p class="muted">Provas anteriores. A Central não reproduz os cadernos originais: cada prova vira questões autorais no mesmo assunto, com gabarito e comentário de todas as alternativas.</p>
  ${PROVAS.map((p) => `<section class="card ${p.espelho === 'disponivel' ? 'destaque' : ''}">
    <div class="split"><span class="kicker">${esc(p.banca)} · ${p.ano} · ${esc(p.orgao)}</span>${p.espelho === 'disponivel' ? `<span class="tag ok">${p.parcial ? 'Espelho parcial' : 'Espelho disponível'}</span>` : '<span class="tag">Próximo lote</span>'}</div>
    <h2 style="margin:.3rem 0 .3rem;font-size:1.25rem">${esc(p.cargo)}</h2>
    <p class="small muted" style="margin:0">${esc(p.formato)}${p.anuladas ? ` · anuladas no gabarito definitivo: ${p.anuladas.join(', ')}` : ''}</p>
    ${p.nota ? `<p class="small" style="margin:.4rem 0 0">${esc(p.nota)}</p>` : ''}
    ${p.espelho === 'disponivel' ? (p.principal ? '<a class="btn primary small" style="margin-top:.7rem" href="#/simulados/espelho">Fazer o simulado espelho</a>' : `<a class="btn primary small" style="margin-top:.7rem" href="#/questoes/praticar?p=${p.id}">Praticar as ${todasQuestoes().filter((qq) => qq.origem?.prova === p.id).length} questões</a>`) : ''}
    ${p.fonte ? `<p class="small" style="margin:.6rem 0 0"><a href="${p.fonte}" target="_blank" rel="noopener">Página oficial da banca</a></p>` : ''}
  </section>`).join('')}
  <h2>Mapa de assuntos · ${esc(ba.orgao)} ${ba.ano}</h2>
  <p class="small muted">O que a banca cobrou em cada disciplina, questão a questão. Não há pesos oficiais por subtema: o mapa mostra uma prova, não uma regra.</p>
  ${porDisc.map(({ dd, itens }) => `<details class="card"><summary>${esc(dd.nome)} · ${itens.length} ${itens.length === 1 ? 'questão' : 'questões'}</summary>
    <ul class="clean list">${itens.map((q) => `<li class="small"><strong>Q${q.origem.questao}</strong> · ${esc(q.origem.tema)}${(ba.anuladas || []).includes(q.origem.questao) ? ' <span class="tag warn">anulada</span>' : ''}</li>`).join('')}</ul></details>`).join('')}`;
}

function viewDiscursiva(id) {
  const dq = discursiva(id);
  if (!dq) return '<h1>Discursiva não encontrada</h1>';
  const rasc = S.rascunhos[id] || '';
  const envio = [...S.discursivas].reverse().find((x) => x.discursiva === id && !x.fechada);
  ctl.sair = () => { salvar('Rascunho salvo.'); location.hash = '#/simulados'; };
  const topo = `<div class="sessao-top"><button class="btn small" data-act="sair">Pausar e sair</button><span class="etapa">Treino de discursiva</span></div>`;
  const cab = `<h1>Discursiva · ${esc(topico(dq.topico)?.titulo || 'treino')}</h1><p><span class="tag info">Treino · rubrica pedagógica</span> ${statusTag(dq.status)}</p>
    <div class="card"><h2 style="margin-top:0">Enunciado</h2><p style="margin:0">${esc(dq.enunciado)}</p></div>`;
  if (!envio) {
    ctl.rascunho = (el) => { S.rascunhos[id] = el.value; contar(el.value); clearTimeout(ctl._t); ctl._t = setTimeout(() => salvar(), 600); };
    const contar = (v) => { const el = document.getElementById('cont'); if (el) el.textContent = `${v.length} caracteres · ${v ? v.split('\n').length : 0} linhas digitadas`; };
    ctl.enviar = () => {
      const texto = S.rascunhos[id] || '';
      if (texto.trim().length < 80) { toast('Escreva um pouco mais antes de enviar (mínimo de 80 caracteres).'); return; }
      S.discursivas.push({ id: st.uid('d'), discursiva: id, texto, enviadaEm: new Date().toISOString(), data: hoje(), autoavaliacao: null, pontos: null });
      salvar(); render();
    };
    return `${topo}${cab}
      <label class="field" for="resp">Sua resposta</label>
      <textarea id="resp" data-input="rascunho" rows="14" aria-describedby="cont">${esc(rasc)}</textarea>
      <p class="hint" id="cont">${rasc.length} caracteres · ${rasc ? rasc.split('\n').length : 0} linhas digitadas</p>
      <p class="small muted">${dq.limiteLinhas ? `Limite do enunciado: ${dq.limiteLinhas} linhas manuscritas (aproximação). ` : ''}Salvo automaticamente.</p>
      <button class="btn primary block" data-act="enviar">Enviar para autoavaliação</button>
      <p class="small muted" style="margin-top:.6rem">A resposta-modelo só aparece depois do envio.</p>`;
  }
  const marc = envio.marcados || {}; const total = dq.rubrica.reduce((s, c) => s + c.max, 0);
  const calc = () => dq.rubrica.reduce((s, c) => { const n = c.itens.filter((_, i) => marc[`${c.id}-${i}`]).length; return s + Math.round((c.max * n / c.itens.length) * 2) / 2; }, 0);
  ctl.marcar = (el) => { marc[el.value] = el.checked; envio.marcados = marc; salvar(); const out = document.getElementById('pts'); if (out) out.textContent = `${calc()} de ${total}`; };
  ctl.finalizar = () => { envio.autoavaliacao = { ...marc }; envio.pontos = calc(); salvar('Autoavaliação registrada.'); render(); };
  ctl.novaTentativa = () => { envio.fechada = true; S.rascunhos[id] = ''; salvar(); render(); };
  return `${topo}${cab}
    <h2>Sua resposta</h2><pre class="text card">${esc(envio.texto)}</pre>
    <h2>Autoavaliação</h2>
    <p class="aviso">Rubrica pedagógica deste aplicativo, não os critérios oficiais de correção. A pontuação é uma estimativa para orientar o treino, não uma nota oficial.</p>
    ${dq.rubrica.map((c) => `<fieldset class="card"><legend>${esc(c.nome)} (até ${c.max})</legend>
      ${c.itens.map((it, i) => `<label class="opt"><input type="checkbox" value="${c.id}-${i}" data-change="marcar" ${marc[`${c.id}-${i}`] ? 'checked' : ''} ${envio.autoavaliacao ? 'disabled' : ''}><span>${esc(it)}</span></label>`).join('')}</fieldset>`).join('')}
    <p>Estimativa pedagógica: <strong id="pts">${calc()} de ${total}</strong></p>
    ${envio.autoavaliacao ? `<h2>Resposta-modelo</h2><div class="card"><pre class="text">${esc(dq.modelo)}</pre></div>
      <p class="small muted">A resposta-modelo é uma referência possível, não a única correta.</p>
      <div class="stack"><button class="btn block" data-act="novaTentativa">Reescrever do zero</button><a class="btn primary block" href="#/encerrado">Encerrar por hoje</a></div>`
    : '<button class="btn primary block" data-act="finalizar">Concluir autoavaliação e ver resposta-modelo</button>'}`;
}

// ---------- CADERNO ----------
function viewCaderno(aba) {
  const { query } = rota();
  const topicoPre = query.get('topico') || '';
  const todos = disciplinasAtivas().flatMap((d) => d.topicos.map((t) => ({ ...t, disc: d.nome })));
  const opcoes = (sel) => todos.map((t) => `<option value="${t.id}" ${t.id === sel ? 'selected' : ''}>${esc(t.id)} — ${esc(t.titulo)}</option>`).join('');

  ctl.salvarNota = (f) => {
    const fd = new FormData(f);
    const nota = Object.fromEntries(['topico', 'explicacao', 'exemplo', 'regra', 'excecao', 'pergunta'].map((k) => [k, String(fd.get(k) || '').trim()]));
    if (!nota.explicacao) { toast('Escreva ao menos a explicação com suas palavras.'); return; }
    const editId = f.dataset.edit;
    if (editId) Object.assign(S.notas.find((n) => n.id === editId), nota, { atualizadaEm: new Date().toISOString() });
    else S.notas.push({ id: st.uid('n'), ...nota, criadaEm: new Date().toISOString() });
    salvar('Nota salva.'); location.hash = '#/caderno?aba=notas';
  };
  ctl.removerNota = (el) => { if (!confirm('Remover esta nota? Esta ação não pode ser desfeita.')) return; S.notas = S.notas.filter((n) => n.id !== el.dataset.id); salvar('Nota removida.'); render(); };
  ctl.editarNota = (el) => { ctl._edit = el.dataset.id; renderForm(); };
  ctl.salvarCorrecao = (f) => { const e = S.erros.find((x) => x.id === f.dataset.id); e.correcao = String(new FormData(f).get('correcao') || ''); salvar('Correção salva.'); render(); };
  ctl.causaErro = (el) => { const e = S.erros.find((x) => x.id === el.dataset.id); if (el.value) st.classificarErro(S, e.tentativa, el.value); salvar('Causa atualizada.'); };
  ctl.exportarMd = () => baixar(`caderno-${hoje()}.md`, cadernoMarkdown(), 'text/markdown');
  ctl.novaNota = () => { ctl._edit = null; renderForm(); };

  function renderForm() {
    const n = ctl._edit ? S.notas.find((x) => x.id === ctl._edit) : { topico: topicoPre };
    document.getElementById('form-area').innerHTML = formNota(n);
    document.getElementById('f-topico').focus();
  }
  const formNota = (n) => `<form class="card" data-form="salvarNota" ${n.id ? `data-edit="${n.id}"` : ''}>
    <h2 style="margin-top:0">${n.id ? 'Editar nota' : 'Nova nota'}</h2>
    <label class="field" for="f-topico">Tópico</label><select id="f-topico" name="topico">${opcoes(n.topico)}</select>
    ${[['explicacao', 'Explicação com suas palavras*'], ['exemplo', 'Exemplo'], ['regra', 'Regra ou fundamento'], ['excecao', 'Exceção'], ['pergunta', 'Pergunta de memória (para se testar depois)']].map(([k, lbl]) => `<p><label class="field" for="f-${k}">${lbl}</label><textarea id="f-${k}" name="${k}" rows="3">${esc(n[k] || '')}</textarea></p>`).join('')}
    <p class="hint">Evite cópia extensa: reescrever com suas palavras ajuda a lembrar.</p>
    <button class="btn primary block" type="submit">Salvar nota</button></form>`;

  const tabs = `<div class="tabs" role="group" aria-label="Seções do caderno"><a class="btn small" href="#/caderno?aba=notas" aria-pressed="${aba === 'notas'}">Notas (${S.notas.length})</a><a class="btn small" href="#/caderno?aba=erros" aria-pressed="${aba === 'erros'}">Erros (${S.erros.length})</a></div>`;
  let corpo;
  if (aba === 'erros') {
    corpo = S.erros.length === 0 ? '<div class="card"><p style="margin:0">Nenhum erro registrado. Quando errar uma questão, ela aparece aqui com a causa e espaço para a correção.</p></div>'
      : `<ul class="clean">${[...S.erros].reverse().map((e) => {
        const q = questao(e.questao); const t = S.tentativas.find((x) => x.id === e.tentativa); const gab = q.alternativas.findIndex((a) => a.correta);
        return `<li class="card"><p class="small muted">${fmtDate(e.data)} · ${esc(e.topico)} · ${({ mini: 'minissimulado', licao: 'lição', revisao: 'revisão' })[t?.contexto] || ''}${t?.motivo ? ` · <span class="tag">${esc(mt.MOTIVOS[t.motivo])}</span>` : ''}</p>
          <p>${esc(q.enunciado)}</p>
          <p class="small">Sua resposta: <strong>${LETRAS[t.escolha]})</strong> ${esc(q.alternativas[t.escolha].texto)}<br>Gabarito: <strong>${LETRAS[gab]})</strong> ${esc(q.alternativas[gab].texto)}</p>
          <p class="small muted">${esc(q.alternativas[t.escolha].comentario)}</p>
          <label class="field" for="c-${e.id}">Causa</label><select id="c-${e.id}" data-change="causaErro" data-id="${e.id}"><option value="">Não classificada</option>${Object.entries(st.CAUSAS).map(([k, v]) => `<option value="${k}" ${e.causa === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
          <form data-form="salvarCorrecao" data-id="${e.id}" style="margin-top:.6rem"><label class="field" for="r-${e.id}">Correção com suas palavras</label><textarea id="r-${e.id}" name="correcao" rows="2">${esc(e.correcao)}</textarea><button class="btn small" type="submit" style="margin-top:.4rem">Salvar correção</button></form></li>`;
      }).join('')}</ul>`;
    corpo = painelPadraoHTML() + corpo;
  } else {
    corpo = `<div id="form-area">${topicoPre ? formNota({ topico: topicoPre }) : '<button class="btn primary block" data-act="novaNota">Nova nota</button>'}</div>
      ${S.notas.length === 0 ? '<p class="muted" style="margin-top:1rem">Nenhuma nota ainda.</p>' : `<ul class="clean" style="margin-top:1rem">${[...S.notas].reverse().map((n) => `<li class="card">
        <p class="small muted">${esc(n.topico)} · ${esc(topico(n.topico)?.titulo || '')}</p>
        <p>${esc(n.explicacao)}</p>
        ${n.exemplo ? `<p class="small"><strong>Exemplo:</strong> ${esc(n.exemplo)}</p>` : ''}${n.regra ? `<p class="small"><strong>Regra:</strong> ${esc(n.regra)}</p>` : ''}${n.excecao ? `<p class="small"><strong>Exceção:</strong> ${esc(n.excecao)}</p>` : ''}
        ${n.pergunta ? `<details><summary>Pergunta de memória</summary><p>${esc(n.pergunta)}</p></details>` : ''}
        <div class="row"><button class="btn small" data-act="editarNota" data-id="${n.id}">Editar</button><button class="btn small danger" data-act="removerNota" data-id="${n.id}">Remover</button></div></li>`).join('')}</ul>`}`;
  }
  return `<h1>Meu caderno</h1>${tabs}${corpo}
    <p style="margin-top:1.5rem"><button class="btn" data-act="exportarMd">Exportar caderno (.md)</button></p>`;
}

function cadernoMarkdown() {
  const linhas = [`# Meu caderno — Central de Estudos`, '', `Exportado em ${fmtDate(hoje())}.`, '', '## Notas', ''];
  for (const n of S.notas) {
    linhas.push(`### ${n.topico} — ${topico(n.topico)?.titulo || ''}`, '', n.explicacao, '');
    if (n.exemplo) linhas.push(`**Exemplo:** ${n.exemplo}`, '');
    if (n.regra) linhas.push(`**Regra:** ${n.regra}`, '');
    if (n.excecao) linhas.push(`**Exceção:** ${n.excecao}`, '');
    if (n.pergunta) linhas.push(`**Pergunta de memória:** ${n.pergunta}`, '');
  }
  linhas.push('## Erros', '');
  for (const e of S.erros) {
    const q = questao(e.questao); const t = S.tentativas.find((x) => x.id === e.tentativa); const gab = q.alternativas.findIndex((a) => a.correta);
    linhas.push(`### ${fmtDate(e.data)} — ${e.topico}`, '', q.enunciado, '', `- Minha resposta: ${LETRAS[t.escolha]}) ${q.alternativas[t.escolha].texto}`, `- Gabarito: ${LETRAS[gab]}) ${q.alternativas[gab].texto}`, `- Por que errei: ${mt.MOTIVOS[t?.motivo] || '—'}`, `- Causa: ${st.CAUSAS[e.causa] || 'não classificada'}`, `- Correção: ${e.correcao || '—'}`, '');
  }
  return linhas.join('\n');
}

function baixar(nome, conteudo, tipo) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: `${tipo};charset=utf-8` }));
  const a = document.createElement('a'); a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast(`Arquivo ${nome} gerado.`);
}

// ---------- AJUSTES ----------
function viewAjustes() {
  const a = S.ajustes;
  const opt = (name, val, lbl, atual) => `<label class="opt"><input type="radio" name="${name}" value="${val}" data-change="ajuste" ${String(atual) === String(val) ? 'checked' : ''}><span>${lbl}</span></label>`;
  ctl.ajuste = (el) => { S.ajustes[el.name] = el.name === 'fonte' || el.name === 'vozVelocidade' ? Number(el.value) : el.value; salvar('Ajuste salvo.'); aplicarAjustes(); };
  ctl.efeito = (el) => { S.ajustes[el.name] = el.checked; salvar(el.checked ? 'Ligado.' : 'Desligado.'); aplicarAjustes(); if (el.checked && el.name === 'sons') som('conquista'); if (el.checked && el.name === 'sonsBotoes') som('acerto'); if (el.checked && el.name === 'comemoracoes') celebrar('meta'); render(); };
  ctl.voz = (el) => { S.ajustes.voz = el.value || null; salvar('Voz salva.'); };
  ctl.reverPasseio = () => { S.ajustes.passeioPendente = true; salvar(); location.hash = '#/hoje'; };
  ctl.testarVoz = () => leitor?.ler(['Olá! Eu sou a voz das suas aulas.', 'Vou ler cada explicação com calma, fazendo pausas nas vírgulas e nos pontos, como um professor em sala.'], { voz: vozAtual(), velocidade: S.ajustes.vozVelocidade || 1 });
  const lig = (name, rot, desc, padrao = true) => `<label class="cfg-linha cfg-on"><span><b>${rot}</b><span class="small muted">${desc}</span></span><input type="checkbox" role="switch" name="${name}" data-change="efeito" ${(padrao ? a[name] !== false : a[name] === true) ? 'checked' : ''}><span class="switch" aria-hidden="true"><i></i></span></label>`;
  const listaVozes = vozesPortugues(vozes);
  ctl.meta = (el) => { S.plano.questoesDia = Number(el.value); salvar('Meta diária salva.'); };
  ctl.dia = (el) => { const d = Number(el.dataset.d); const ds = new Set(S.plano.dias); if (ds.has(d) && ds.size === 1) return toast('Mantenha pelo menos um dia planejado.'); ds.has(d) ? ds.delete(d) : ds.add(d); S.plano.dias = [...ds].sort(); salvar('Dias de estudo salvos.'); render(); };
  ctl.backup = () => baixar(`backup-estudos-${hoje()}.json`, JSON.stringify({ app: 'cde', versao: st.VERSAO_ESTADO, exportadoEm: new Date().toISOString(), estado: S }, null, 2), 'application/json');
  ctl.importar = async (el) => {
    const file = el.files?.[0]; if (!file) return;
    try {
      const dados = JSON.parse(await file.text());
      if (dados.app !== 'cde' || !dados.estado) throw new Error('Arquivo não reconhecido');
      if (!confirm('Substituir os dados deste perfil pelo backup? Os dados atuais deste perfil serão sobrescritos.')) return;
      S = st.migrar(dados.estado); salvar('Backup importado.'); render();
    } catch (err) { toast(`Não foi possível importar: ${err.message}`); }
  };
  ctl.apagar = () => { if (!confirm('Apagar todo o progresso deste perfil neste aparelho? Não há como desfazer. Exporte um backup antes, se quiser guardar.')) return; P.clear(); toast('Dados do perfil apagados.'); location.hash = '#/hoje'; render(); };

  // Configurações no estilo de apps de idiomas: visíveis, porém DESLIGADAS até aprovação do responsável.
  const sw = (rot, desc = '') => `<div class="cfg-linha"><span><b>${rot}</b>${desc ? `<span class="small muted">${desc}</span>` : ''}</span><span class="switch" aria-hidden="true"><i></i></span><input type="checkbox" role="switch" class="sr-only" aria-label="${rot}" disabled></div>`;
  const off = '<span class="tag">Desligado · aguardando aprovação</span>';
  const bloco = (titulo, corpo) => `<section class="card cfg-off" aria-label="${titulo} (desligado)"><div class="split"><h3 style="margin:0">${titulo}</h3>${off}</div><fieldset disabled>${corpo}</fieldset></section>`;

  return `<h1>Ajustes</h1>
  <section class="card" id="plano"><h2 style="margin-top:0">Meta e dias de estudo</h2>
    <label class="field" for="meta">Meta diária</label>
    <select id="meta" data-change="meta">${pl.METAS.map((m) => `<option value="${m.questoes}" ${S.plano.questoesDia === m.questoes ? 'selected' : ''}>${m.questoes} questões por dia · ${m.nome}</option>`).join('')}</select>
    <p class="field" style="margin-top:1rem">Dias planejados</p>
    <div class="dias-sel" role="group" aria-label="Dias de estudo">${pl.DIAS_SEMANA.map((n, i) => `<button class="opt" data-act="dia" data-d="${i}" aria-pressed="${S.plano.dias.includes(i)}">${n}</button>`).join('')}</div>
    <p class="hint">A meta semanal é a meta diária vezes os dias planejados. Estudar em outros dias também conta.</p>
    <p style="margin:.8rem 0 0"><button class="btn small" data-act="reverPasseio">Rever o passeio guiado (1 min)</button></p>
    <p style="margin:.8rem 0 0"><a class="btn small" href="#/diagnostico">${S.diagnostico ? 'Ver ou refazer o diagnóstico' : 'Fazer o diagnóstico de entrada'}</a> <span class="hint">${S.diagnostico?.aplicado ? 'Seu ciclo segue a grade do diagnóstico.' : 'O diagnóstico sugere meta, dias e a fatia de cada matéria.'}</span></p></section>

  <section class="card"><h2 style="margin-top:0">Leitura</h2>
    <fieldset><legend>Tamanho do texto</legend><div class="chips">${[16, 18, 20, 22, 24, 28, 32].map((v) => opt('fonte', v, `${v} px`, a.fonte)).join('')}</div></fieldset>
    <fieldset><legend>Contraste</legend><div class="chips">${opt('contraste', 'normal', 'Normal', a.contraste || 'normal')}${opt('contraste', 'alto', 'Alto contraste', a.contraste || 'normal')}</div></fieldset>
    <fieldset><legend>Espaço entre linhas e letras</legend><div class="chips">${opt('espaco', 'normal', 'Normal', a.espaco || 'normal')}${opt('espaco', 'amplo', 'Mais espaçado', a.espaco || 'normal')}</div></fieldset>
    <fieldset><legend>Tipo de letra</legend><div class="chips">${opt('letra', 'padrao', 'Padrão do app', a.letra || 'padrao')}${opt('letra', 'simples', 'Letra simples e larga', a.letra || 'padrao')}</div><p class="hint">A letra simples ajuda quem tem dislexia ou cansa a vista com letra estreita.</p></fieldset>
    <fieldset><legend>Tema</legend><div class="chips">${opt('tema', 'horario', 'Automático (escuro das 18h às 6h)', a.tema)}${opt('tema', 'sistema', 'Do aparelho', a.tema)}${opt('tema', 'claro', 'Claro', a.tema)}${opt('tema', 'escuro', 'Escuro', a.tema)}</div></fieldset>
    <fieldset><legend>Movimento</legend><div class="chips">${opt('movimento', 'sistema', 'Do sistema', a.movimento)}${opt('movimento', 'reduzido', 'Sempre reduzido', a.movimento)}</div></fieldset>
    ${leitor ? `<label class="field" for="voz-sel">Voz do professor</label>
    <select id="voz-sel" data-change="voz">${listaVozes.length ? listaVozes.map((v) => `<option value="${esc(v.name)}" ${vozAtual()?.name === v.name ? 'selected' : ''}>${esc(v.name)}</option>`).join('') : '<option value="">Voz padrão do aparelho</option>'}</select>
    <p class="hint">A melhor voz masculina em português do seu aparelho já vem escolhida. Para uma voz bem natural, use o navegador Microsoft Edge (vozes “Natural”, como Antonio).</p>
    <p><button class="btn small" data-act="testarVoz">▶ Ouvir exemplo</button></p>` : ''}
    <fieldset><legend>Ler os resumos em voz alta</legend><div class="chips">${opt('vozAuto', '', 'Só quando eu tocar em Ouvir', a.vozAuto || '')}${opt('vozAuto', 'sim', 'Ler sozinho ao abrir', a.vozAuto || '')}</div></fieldset>
    <fieldset><legend>Velocidade da leitura em voz alta</legend><div class="chips">${opt('vozVelocidade', 0.8, 'Lenta', a.vozVelocidade)}${opt('vozVelocidade', 1, 'Normal', a.vozVelocidade)}${opt('vozVelocidade', 1.2, 'Rápida', a.vozVelocidade)}</div></fieldset>
  </section>

  <section class="card"><h2 style="margin-top:0">Sons e comemorações</h2>
    ${lig('sons', 'Sons de comemoração', 'Som ao passar de nível, ao ganhar conquistas e quando as estrelas e os confetes explodem.')}
    ${lig('sonsBotoes', 'Sons dos botões', 'Clique, “whoosh” ao passar o cursor e o som de acerto ou erro nas respostas. Começam desligados: ligue se quiser.', false)}
    ${lig('comemoracoes', 'Animações de comemoração', 'Confetes, papel picado brilhante e estrelas que explodem ao avançar. Desligadas automaticamente se você escolher “Sempre reduzido” em Movimento.')}
  </section>

  ${cardLembretes()}

  <section class="card"><h2 style="margin-top:0">Seus dados</h2>
    <p class="small muted">Tudo fica salvo neste aparelho, no navegador, separado por perfil. Seu progresso não é enviado para servidores (veja a Privacidade).</p>
    <div class="stack"><button class="btn block" data-act="backup">Exportar backup completo (.json)</button>
    <label class="btn block" for="imp">Importar backup<input id="imp" type="file" accept="application/json" class="sr-only" data-change="importar"></label>
    <a class="btn block" href="#/perfil">Editar perfil e foto</a>
    <a class="btn block" href="#/perfis">Trocar ou criar perfil</a>
    <button class="btn danger block" data-act="apagar">Apagar dados deste perfil</button></div></section>

  <div class="section-t"><h2>Mais configurações</h2><span>em avaliação</span></div>
  <p class="small muted">Estas opções já estão desenhadas, mas ficam desligadas até serem aprovadas. Nenhuma delas funciona ainda.</p>
  ${bloco('Experiência', sw('Mensagens motivacionais') + sw('Exercícios de escuta', 'Questões lidas em voz alta'))}
  ${bloco('Notificações por e-mail', sw('Novidades e dicas de estudo') + sw('Progresso semanal') + sw('Lembrete para praticar') + '<label class="field" for="cfg-hora">Horário do lembrete</label><select id="cfg-hora"><option>19:00</option></select>')}
  ${bloco('Conta online', '<p class="small muted">Exige servidor e cadastro. Hoje, tudo fica só neste aparelho.</p><label class="field" for="cfg-mail">E-mail</label><input id="cfg-mail" type="email" placeholder="seu@email.com"><label class="field" for="cfg-senha" style="margin-top:.6rem">Senha</label><input id="cfg-senha" type="password">')}
  ${bloco('Contas em redes sociais', sw('Entrar com Google') + sw('Entrar com Facebook'))}
  ${bloco('Privacidade', sw('Perfil público', 'Permitiria que outros encontrassem seu perfil') + sw('Ranking entre amigos'))}
  ${bloco('Assinatura', '<p class="small muted">O app é gratuito e não tem cobrança ativa.</p><button class="btn block" type="button">Escolher um plano</button>')}
  ${bloco('Suporte', '<p class="small muted">Central de Ajuda com perguntas frequentes e formulário de suporte.</p><button class="btn block" type="button">Abrir Central de Ajuda</button>')}

  <p><a href="#/sobre">Sobre, fontes e versão do edital</a> · <a href="#/cobertura">Mapa de cobertura</a> · <a href="#/privacidade">Privacidade</a></p>`;
}

// ---------- PERFIL DO ALUNO ----------
const TIPOS_ALUNO = ['Estudante do ensino médio', 'Estudante do ensino superior', 'Concurseiro(a)', 'Professor(a)', 'Outro'];
const OBJETIVOS = ['Passar em um concurso', 'Ir bem na escola ou na faculdade', 'Preparar aulas e exercícios', 'Aprender por conta própria'];

// Reduz a foto no próprio aparelho (quadrado de 256 px, JPEG) antes de guardar. Nada é enviado.
function lerFoto(file) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\//.test(file.type)) return reject(new Error('Escolha um arquivo de imagem.'));
    if (file.size > 15 * 1024 * 1024) return reject(new Error('Imagem muito grande (máximo 15 MB).'));
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => {
      const lado = Math.min(img.width, img.height); const c = document.createElement('canvas'); c.width = c.height = 256;
      c.getContext('2d').drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, 256, 256);
      URL.revokeObjectURL(url); resolve(c.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Não foi possível ler a imagem.')); };
    img.src = url;
  });
}

function viewPerfil() {
  const d = hoje(); const pf = S.perfil; const nome = nomePerfil();
  const criado = store.perfis().find((x) => x.id === P.id)?.criadoEm;
  const of = pl.ofensiva(S, d); const conq = st.conquistas(S, d);
  const certas = S.tentativas.filter((t) => t.correta).length;
  const minutos = S.sessoes.reduce((a, x) => a + x.minutos, 0);
  ctl.foto = async (el) => {
    try { pf.foto = await lerFoto(el.files?.[0]); salvar('Foto atualizada.'); render(); } catch (e) { toast(e.message); }
  };
  ctl.cartao = abrirCartao;
  ctl.semFoto = () => { pf.foto = null; salvar('Foto removida.'); render(); };
  ctl.campo = (el) => { pf[el.name] = el.value.trim().slice(0, Number(el.maxLength) > 0 ? Number(el.maxLength) : 200) || (el.name === 'dataProva' ? null : ''); salvar('Perfil salvo.'); };
  ctl.escolha = (el) => { pf[el.name] = el.value; salvar('Perfil salvo.'); };
  ctl.nome = (el) => { const n = el.value.trim(); if (!n) return toast('O nome não pode ficar vazio.'); store.renomear(P.id, n); salvar('Nome salvo.'); renderChrome('perfil'); };
  const chips = (name, valores) => `<div class="chips">${valores.map((v) => `<label class="opt"><input type="radio" name="${name}" value="${esc(v)}" data-change="escolha" ${pf[name] === v ? 'checked' : ''}><span>${esc(v)}</span></label>`).join('')}</div>`;
  const stat = (v, r) => `<div class="stat"><b class="num">${v}</b><span>${r}</span></div>`;
  return `<h1 class="sr-only">Seu perfil</h1>
  <section class="perfil-topo">
    <div class="foto-wrap">${avatarHTML('avatar-g')}
      <label class="btn-foto" for="foto-in" title="Trocar foto">${ICO.camera}<span class="sr-only">Trocar foto</span><input id="foto-in" type="file" accept="image/*" class="sr-only" data-change="foto"></label></div>
    <div style="min-width:0"><h2 style="margin:0">${esc(nome)}</h2>
      <p class="small muted" style="margin:.2rem 0 0">${pf.tipo ? esc(pf.tipo) : 'Estudante'}${pf.cidade ? ` · ${esc(pf.cidade)}` : ''}${criado ? ` · na Central desde ${fmtDate(localDate(new Date(criado)))}` : ''}</p>
      ${pf.foto ? '<button class="btn small ghost" data-act="semFoto" style="padding-left:0">Remover foto</button>' : '<p class="small muted" style="margin:.3rem 0 0">Toque na câmera para pôr uma foto. Ela fica só neste aparelho.</p>'}</div>
  </section>

  <section class="card" aria-label="Sua patente">${patenteHTML()}<button class="btn block" style="margin-top:.8rem" data-act="cartao">Compartilhar meu progresso</button></section>

  <div class="section-t"><h2>Estatísticas</h2><span>só o que você registrou</span></div>
  <div class="stats grade">
    ${stat(`${ICO.chama}${of.dias}`, 'dias de ofensiva')}${stat(pl.maiorOfensiva(S), 'maior ofensiva')}${stat(`${ICO.raio}${pl.xpTotal(S)}`, 'XP total')}
    ${stat(S.tentativas.length, 'questões respondidas')}${stat(S.tentativas.length ? `${Math.round((certas / S.tentativas.length) * 100)}%` : '—', S.tentativas.length ? `de acerto (${S.tentativas.length} respostas)` : 'de acerto: sem respostas')}${stat(pl.dominadas(S).size, 'questões dominadas')}
    ${stat(Object.values(S.licoes).filter((l) => l.concluidaEm).length, 'aulas e lições concluídas')}${stat(minutos >= 60 ? `${(minutos / 60).toFixed(1).replace('.', ',')} h` : `${minutos} min`, 'em lições, revisões e simulados')}${stat(`${conq.filter((c) => c.ok).length}/${conq.length}`, 'conquistas')}
  </div>

  <form class="card" onsubmit="return false" aria-labelledby="dados-t"><h2 id="dados-t" style="margin-top:0">Seus dados</h2>
    <p><label class="field" for="pf-nome">Nome</label><input id="pf-nome" type="text" maxlength="40" value="${esc(nome)}" data-change="nome" autocomplete="nickname"></p>
    <fieldset><legend>Você é</legend>${chips('tipo', TIPOS_ALUNO)}</fieldset>
    <fieldset><legend>Seu objetivo</legend>${chips('objetivo', OBJETIVOS)}</fieldset>
    <p><label class="field" for="pf-prova">Data da prova (opcional)</label><input id="pf-prova" name="dataProva" type="date" value="${esc(pf.dataProva || '')}" data-change="campo"><span class="hint">Com a data, a tela Hoje mostra quantos dias faltam.</span></p>
    <p><label class="field" for="pf-cidade">Cidade (opcional)</label><input id="pf-cidade" name="cidade" type="text" maxlength="60" value="${esc(pf.cidade || '')}" data-change="campo" autocomplete="address-level2"></p>
    <p style="margin:0"><label class="field" for="pf-bio">Sobre você (opcional)</label><textarea id="pf-bio" name="bio" rows="2" maxlength="160" data-change="campo" placeholder="Ex.: estudo à noite, depois do trabalho">${esc(pf.bio || '')}</textarea></p>
  </form>

  <details class="card dobra"><summary><span>Progresso por disciplina</span></summary>${progressoDiscHTML()}</details>
  <details class="card dobra" open><summary><span>Conquistas: ${conq.filter((c) => c.ok).length} de ${conq.length}</span></summary>${conquistasHTML()}</details>
  <div class="stack"><a class="btn block" href="#/oficial">Trilhas de Oficial (trilha atual: ${esc(trilhaAtual()?.nome || 'Soldado')})</a><a class="btn block" href="#/ajustes">Meta diária e ajustes</a><a class="btn block" href="#/perfis">Trocar ou criar perfil</a></div>
  <p class="nota-rodape">${ICO.info}<span>Perfil, foto e progresso ficam salvos só neste aparelho. <a href="#/privacidade">Privacidade</a></span></p>`;
}

// ---------- BOAS-VINDAS (novo aluno) ----------
function viewBoasVindas(passo) {
  const pf = S.perfil; const nome = nomePerfil();
  const N = 5; const ir = (n) => { location.hash = `#/boas-vindas?passo=${n}`; };
  ctl.bvEscolha = (el) => { pf[el.dataset.k] = el.dataset.v; salvar(); render(); };
  ctl.cargoSaude = trocarCargo;
  ctl.bvCargo = (el) => { S.trilhaAtiva = el.dataset.id; filaBanco = null; salvar(); render(); };
  ctl.bvMeta = (el) => { S.plano.questoesDia = Number(el.dataset.v); salvar(); render(); };
  ctl.bvDia = (el) => { const d = Number(el.dataset.d); const ds = new Set(S.plano.dias); ds.has(d) ? ds.delete(d) : ds.add(d); S.plano.dias = [...ds].sort(); salvar(); render(); };
  ctl.bvProva = (el) => { pf.dataProva = el.value || null; salvar(); };
  ctl.bvSeguir = () => ir(passo + 1);
  ctl.bvVoltar = () => ir(Math.max(0, passo - 1));
  ctl.bvFim = () => { S.onboarding = { concluidoEm: new Date().toISOString() }; S.ajustes.passeioPendente = true; salvar('Tudo pronto. Bons estudos!'); location.hash = '#/hoje'; };
  const barra = `<div class="lesson-top"><a class="close" href="#/perfis" aria-label="Trocar de perfil">${ICO.fechar}</a><div class="segs" style="grid-template-columns:repeat(${N},1fr)" role="progressbar" aria-valuemin="1" aria-valuemax="${N}" aria-valuenow="${passo + 1}" aria-label="Passo ${passo + 1} de ${N}">${Array.from({ length: N }, (_, k) => `<i class="${k < passo ? 'done' : k === passo ? 'now' : ''}"></i>`).join('')}</div></div>`;
  const opcoes = (k, lista) => `<div class="opcoes-grandes">${lista.map((v) => `<button class="opt-g" data-act="bvEscolha" data-k="${k}" data-v="${esc(v)}" aria-pressed="${pf[k] === v}">${esc(v)}</button>`).join('')}</div>`;
  const cta = (pode = true, ultimo = false) => `<div class="bottom-cta"><div class="inner">${passo > 0 ? '<button class="btn" data-act="bvVoltar">Voltar</button>' : ''}<button class="btn primary" style="flex:1" data-act="${ultimo ? 'bvFim' : 'bvSeguir'}" ${pode ? '' : 'disabled'}>${ultimo ? 'Começar a estudar' : 'Continuar'}</button></div></div>`;
  let corpo;
  switch (passo) {
    case 0: corpo = `<div class="bv-hero"><img src="icones/icone-192.png" alt="" width="96" height="96"><h1>Olá, ${esc(nome)}!</h1><p class="sub">Em menos de um minuto, a Central fica do seu jeito.</p></div>
      <ul class="clean como-funciona">
        <li><span class="ic" aria-hidden="true">${ICO.livro}</span><div><b>Entenda</b><span class="small muted">Explicações curtas, do zero ao nível da prova, com exemplos do dia a dia.</span></div></li>
        <li><span class="ic" aria-hidden="true">${ICO.alvo}</span><div><b>Pratique</b><span class="small muted">Questões com comentário de todas as alternativas.</span></div></li>
        <li><span class="ic" aria-hidden="true">${ICO.cerebro}</span><div><b>Relembre</b><span class="small muted">Revisões no dia certo para o conteúdo não se perder.</span></div></li></ul>
      <h2 style="font-size:1.2rem">Para qual concurso você vai estudar?</h2>
      <div class="opcoes-grandes">${[{ id: 'soldado', nome: 'Soldado', cargo: 'PMBA' }, ...TRILHAS].map((x) => `<button class="opt-g split" data-act="bvCargo" data-id="${x.id}" aria-pressed="${(S.trilhaAtiva || 'soldado') === x.id}"><span>${esc(x.nome)}</span><span class="muted">${esc(x.cargo)}</span></button>`).join('')}</div>
      ${S.trilhaAtiva === 'cfoa' ? '<p class="info-box small"><strong>O CFOA é um processo interno, só para quem já é praça da PMBA.</strong></p>' : ''}${S.trilhaAtiva === 'cfo-saude' ? seletorCargoHTML() : ''}
      <p class="info-box small">Dá para trocar depois em Trilhas de Oficial, sem perder o que já estudou. ${esc(CURSO.edital)}. Português, Raciocínio Lógico, Direito e Informática servem também para ENEM, faculdade e outros concursos.</p>${cta()}`; break;
    case 1: corpo = `<h1 class="prompt">Quem é você?</h1><p class="sub">Isso ajuda a falar a sua língua. Dá para mudar depois no perfil.</p>${opcoes('tipo', TIPOS_ALUNO)}${cta(Boolean(pf.tipo))}`; break;
    case 2: corpo = `<h1 class="prompt">Qual é o seu objetivo?</h1>${opcoes('objetivo', OBJETIVOS)}${cta(Boolean(pf.objetivo))}`; break;
    case 3: corpo = `<h1 class="prompt">Qual é a sua meta diária?</h1><p class="sub">Comece pequeno: constância vale mais que maratona.</p>
      <div class="opcoes-grandes">${pl.METAS.map((m) => `<button class="opt-g split" data-act="bvMeta" data-v="${m.questoes}" aria-pressed="${S.plano.questoesDia === m.questoes}"><span>${m.questoes} questões por dia</span><span class="muted">${m.nome}</span></button>`).join('')}</div>
      <h2 style="font-size:1.2rem">Em quais dias você estuda?</h2>
      <div class="dias-sel" role="group" aria-label="Dias de estudo">${pl.DIAS_SEMANA.map((n, i) => `<button class="opt" data-act="bvDia" data-d="${i}" aria-pressed="${S.plano.dias.includes(i)}">${n}</button>`).join('')}</div>
      <p class="hint">Nos outros dias, estudar é bônus. A ofensiva conta qualquer dia com estudo.</p>${cta(S.plano.dias.length > 0)}`; break;
    default: corpo = `<h1 class="prompt">Tem data de prova?</h1><p class="sub">Opcional. Com ela, a tela Hoje mostra a contagem regressiva.</p>
      <label class="field" for="bv-prova">Data da prova</label><input id="bv-prova" type="date" value="${esc(pf.dataProva || '')}" data-change="bvProva">
      <div class="card destaque" style="margin-top:1.2rem"><div class="kicker">Seu plano</div><p style="margin:.3rem 0 0">${S.plano.questoesDia} questões por dia, ${S.plano.dias.map((i) => pl.DIAS_SEMANA[i]).join(', ')}. Na tela Hoje, o roteiro “Primeiros passos” mostra por onde começar.</p></div>${cta(true, true)}`;
  }
  return barra + corpo;
}

// ---------- MAPA DE COBERTURA DO EDITAL ----------
function viewCobertura() {
  const qs = todasQuestoes();
  const linhas = disciplinasAtivas().map((d) => {
    const tops = d.topicos.map((t) => {
      const nA = aulasDoTopico(t.id).length; const nL = licoesDoTopico(t.id).length; const nQ = qs.filter((q) => q.topico === t.id).length;
      const estado = nA ? ['warn', 'Aula completa em revisão'] : nL ? ['ok', 'Microlição publicada · validação pendente'] : nQ ? ['info', 'Só questões · aula em produção'] : ['', 'Sem conteúdo · em pesquisa'];
      return { t, nA, nL, nQ, estado };
    });
    return { d, tops, comAula: tops.filter((x) => x.nA || x.nL).length, comQ: tops.filter((x) => x.nQ).length, vazios: tops.filter((x) => !x.nA && !x.nL && !x.nQ).length };
  });
  const tot = linhas.reduce((a, l) => ({ t: a.t + l.tops.length, aula: a.aula + l.comAula, q: a.q + l.comQ }), { t: 0, aula: 0, q: 0 });
  return `<p style="margin:0 0 .6rem"><a href="#/trilha" class="btn ghost small" style="padding-left:0">← Trilha</a></p>
  <h1>Mapa de cobertura</h1>
  <p class="muted">O que já existe para cada assunto do edital. Ter questões não significa ter aula: as duas coisas aparecem separadas.</p>
  <div class="stats"><div class="stat"><b class="num">${tot.t}</b><span>assuntos no edital</span></div><div class="stat"><b class="num">${tot.aula}</b><span>com aula ou microlição</span></div><div class="stat"><b class="num">${tot.q}</b><span>com questões comentadas</span></div></div>
  ${linhas.map((l) => `<details class="card"><summary style="display:block"><b>${esc(l.d.nome)}</b><br><span class="small muted">${l.comAula}/${l.tops.length} com aula · ${l.comQ}/${l.tops.length} com questões${l.vazios ? ` · ${l.vazios} sem conteúdo` : ''}</span></summary>
    <div class="table-wrap"><table><thead><tr><th scope="col">Assunto</th><th scope="col" class="num">Aulas</th><th scope="col" class="num">Questões</th><th scope="col">Situação</th></tr></thead>
    <tbody>${l.tops.map((x) => `<tr><td><span class="small muted">${esc(x.t.id)}</span><br>${esc(x.t.titulo)}${x.t.alertaNormativo ? '<br><span class="tag warn">Precisa de atualização normativa</span>' : ''}</td><td class="num">${x.nA + x.nL}</td><td class="num">${x.nQ}</td><td><span class="tag ${x.estado[0]}">${x.estado[1]}</span></td></tr>`).join('')}</tbody></table></div></details>`).join('')}
  <p class="nota-rodape">${ICO.info}<span>Estados: em pesquisa → em produção → em revisão → publicado. Nenhum conteúdo aparece como “validado” sem revisor humano identificado.</span></p>`;
}

// ---------- TERMOS DE USO ----------
function viewTermos() {
  const lista = (itens) => `<ul>${itens.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  return `<p style="margin:0 0 .6rem"><a href="${P ? '#/hoje' : '#/'}" class="btn ghost small" style="padding-left:0">← Voltar</a></p>
  <h1>Termos de Uso</h1>
  <p class="muted">Versão ${esc(TERMOS.versao)}, em vigor desde ${esc(TERMOS.vigencia)}. Veja também a <a href="#/privacidade">Privacidade</a> e o <a href="#/opiniao">Contato</a>.</p>
  <section class="card"><h2 style="margin-top:0">Em poucas palavras</h2>${lista(TERMOS.resumo)}<p class="small muted" style="margin-bottom:0">Este resumo ajuda na leitura. O que vale é o texto completo abaixo.</p></section>
  ${TERMOS.secoes.map((s) => `<section class="card"><h2 style="margin-top:0">${esc(s.titulo)}</h2>${s.destaque ? '<p><b>Atenção: leia esta parte com cuidado.</b></p>' : ''}${lista(s.itens)}</section>`).join('')}`;
}

// ---------- PRIVACIDADE (resumo prático) ----------
function viewPrivacidade() {
  return `<p style="margin:0 0 .6rem"><a href="${P ? '#/hoje' : '#/'}" class="btn ghost small" style="padding-left:0">← Voltar</a></p>
  <h1>Privacidade</h1>
  <p class="muted">Como a Central de Estudos trata seus dados hoje. Leia também os <a href="#/termos">Termos de Uso</a>.</p>
  <section class="card"><h2 style="margin-top:0">O que fica no seu aparelho</h2><ul>
    <li>Perfil (nome, foto, objetivo, data da prova), respostas (com o “Por que errei?”, quando você marca), diagnóstico de entrada e grade de estudo, notas, revisões, flashcards dos erros e simulados ficam no armazenamento do navegador deste aparelho, separados por perfil.</li>
    <li>A foto é reduzida no próprio aparelho antes de ser guardada.</li>
    <li>Tutor: os botões “Abrir no ChatGPT” e “Abrir no Claude” só enviam, quando você toca neles, o texto da questão ou do assunto para o serviço escolhido, que tem a própria política de privacidade. Nenhum dado do seu perfil vai junto.</li>
    <li>A Central não tem servidor próprio, contas online nem anúncios.</li>
    <li><b>Lembretes:</b> começam desligados. Se você ligar em Ajustes, o horário fica salvo aqui e o navegador pede permissão para notificar. Nada é enviado.</li></ul></section>
  <section class="card"><h2 style="margin-top:0">O que sai do aparelho</h2><ul>
    <li><b>Contagem de visitas (GoatCounter):</b> conta quantas pessoas abrem o app e quais telas (só o nome da tela, como “aula” ou “simulados”; nunca respostas, notas ou progresso). Não usa cookies nem identifica você; o GoatCounter recebe dados técnicos da conexão (endereço IP, navegador, tamanho da tela, país) e não guarda o IP. O painel é privado, visto só pelo responsável pela Central.</li>
    <li><b>Botão Avaliar:</b> só quando você envia. Vão a nota (1 a 5), como podemos te chamar (pode ser apelido), o e-mail e o comentário, se você preencher, e a tela e a versão do app. As respostas ficam num Formulário Google do responsável pela Central (Google, conforme a política dele) e servem só para melhorar o app. Para pedir a exclusão de uma avaliação, use o mesmo botão e informe o nome usado.</li>
    <li><b>Reportar erro:</b> só quando você envia. Vão o código e o começo da questão, o tipo de problema, o que você escrever e a versão do app. Seu nome, suas respostas e seu progresso não vão. O aviso fica no mesmo Formulário Google.</li>
    <li><b>Falha numa tela:</b> se uma tela não abrir, a contagem de visitas registra só o nome dela e a versão do app, para a correção ser rápida.</li>
    <li><b>Opinião:</b> só quando você escolhe enviar pelo WhatsApp ou copiar o texto.</li>
    <li><b>Hospedagem e fontes:</b> o app é servido pelo GitHub Pages e carrega as fontes do Google Fonts. Esses serviços recebem dados técnicos da conexão (como o endereço IP), conforme as políticas deles.</li></ul></section>
  <section class="card"><h2 style="margin-top:0">Seu controle</h2><p style="margin:0">Em Ajustes, você exporta um backup, importa e apaga os dados do perfil. Limpar os dados do navegador também apaga tudo.</p></section>`;
}

// ---------- PERFIS ----------
function viewPerfis(primeiraVez) {
  const perfis = store.perfis();
  ctl.criar = (f) => {
    const nome = String(new FormData(f).get('nome') || '').trim();
    if (!nome) return toast('Informe um nome para o perfil.');
    const id = store.criarPerfil(nome); store.selecionar(id);
    location.hash = '#/boas-vindas'; render();
  };
  ctl.usar = (el) => { encerrarSessao(); filaRevisao = null; store.selecionar(el.dataset.id); location.hash = '#/hoje'; render(); };
  ctl.remover = (el) => { if (!confirm('Remover este perfil e todos os seus dados neste aparelho? Não há como desfazer.')) return; store.removerPerfil(el.dataset.id); render(); };
  return `${primeiraVez ? capaHTML({ comBotao: false }) : '<h1>Perfis</h1>'}
  <p class="small muted">Cada perfil guarda seu próprio progresso, separado dos demais, só neste aparelho.</p>
  ${perfis.length ? `<ul class="clean card list">${perfis.map((p) => `<li class="split"><span><strong>${esc(p.nome)}</strong>${P?.id === p.id ? ' <span class="tag info">Em uso</span>' : ''}</span>
    <span class="row">${P?.id === p.id ? '' : `<button class="btn small" data-act="usar" data-id="${p.id}">Usar</button>`}<button class="btn small danger" data-act="remover" data-id="${p.id}">Remover</button></span></li>`).join('')}</ul>` : ''}
  <form class="card" data-form="criar"><label class="field" for="nome">${perfis.length ? 'Novo perfil' : 'Como quer ser chamado?'}</label>
    <input id="nome" name="nome" type="text" maxlength="40" autocomplete="nickname" required>
    <button class="btn primary block" type="submit" style="margin-top:.6rem">${perfis.length ? 'Criar perfil' : 'Começar'}</button></form>`;
}

function viewEncerrado() {
  encerrarSessao();
  const prox = Object.values(S.revisoes).sort((a, b) => a.vence.localeCompare(b.vence))[0];
  return `<h1>Até a próxima</h1><div class="card"><p>Sessão encerrada e progresso salvo.</p>${prox ? `<p style="margin:0">Próxima revisão: <strong>${relativeLabel(prox.vence, hoje())}</strong> (${fmtDate(prox.vence)}).</p>` : ''}</div><a class="btn" href="#/hoje">Voltar para Hoje</a>`;
}

// ---------- OPINIÃO (sem servidor: o texto é montado aqui e o colega escolhe como enviar) ----------
let rascunhoOpiniao = {};
function textoOpiniao(o) {
  return [
    'Opinião sobre a Central de Estudos',
    o.tipo ? `Tipo: ${o.tipo}` : null,
    o.tela ? `Tela: ${o.tela}` : null,
    o.nota ? `Nota geral: ${o.nota}/5` : null,
    o.visual ? `Visual profissional: ${o.visual}` : null,
    o.licao ? `A lição ajudou a entender: ${o.licao}` : null,
    o.gostou ? `O que mais gostei: ${o.gostou}` : null,
    o.melhorar ? `Problema, sugestão ou recurso: ${o.melhorar}` : null,
    o.nome ? `— ${o.nome}` : null,
  ].filter(Boolean).join('\n');
}
function viewOpiniao() {
  const o = rascunhoOpiniao;
  const chips = (name, valores) => `<div class="chips">${valores.map((v) => `<label class="opt"><input type="radio" name="${name}" value="${esc(v)}" data-change="op" ${o[name] === v ? 'checked' : ''}><span>${esc(v)}</span></label>`).join('')}</div>`;
  ctl.op = (el) => { rascunhoOpiniao[el.name] = el.value; };
  ctl.opTxt = (el) => { rascunhoOpiniao[el.name] = el.value.trim(); };
  const pronto = () => {
    const r = rascunhoOpiniao;
    if (!r.tipo) { toast('Escolha o tipo de retorno.'); document.querySelector('input[name=tipo]')?.focus(); return null; }
    if (!r.nota && !r.gostou && !r.melhorar) { toast('Dê uma nota ou escreva um comentário.'); return null; }
    return textoOpiniao(r);
  };
  ctl.whatsapp = () => { const t = pronto(); if (t) window.open(`https://wa.me/?text=${encodeURIComponent(t)}`, '_blank', 'noopener'); };
  ctl.copiar = async () => {
    const t = pronto(); if (!t) return;
    try { await navigator.clipboard.writeText(t); toast('Texto copiado. Cole na conversa com quem te enviou o link.'); }
    catch { const ta = document.getElementById('op-texto'); ta.hidden = false; ta.value = t; ta.select(); toast('Selecione e copie o texto abaixo.'); }
  };
  return `<p style="margin:0 0 .6rem"><a href="${P ? '#/hoje' : '#/'}" class="btn ghost small" style="padding-left:0">← Voltar</a></p>
  <div class="kicker">Central de Estudos</div>
  <h1>Sua opinião</h1>
  <p class="muted">Leva um minuto. Nada é enviado sozinho: no fim, você escolhe mandar pelo WhatsApp ou copiar o texto.</p>
  <form class="card" onsubmit="return false">
    <fieldset><legend>Que tipo de retorno?</legend>${chips('tipo', ['Problema encontrado', 'Sugestão de melhoria', 'Novo recurso', 'Opinião geral'])}</fieldset>
    <fieldset><legend>Em que parte? (opcional)</legend>${chips('tela', ['Hoje', 'Matérias', 'Lição', 'Revisões', 'Simulados', 'Caderno', 'Visual', 'Outra'])}</fieldset>
    <fieldset><legend>Nota geral para o projeto (opcional)</legend>${chips('nota', ['1', '2', '3', '4', '5'])}<p class="hint">1 = precisa de muito trabalho · 5 = excelente</p></fieldset>
    <fieldset><legend>O visual parece de app profissional?</legend>${chips('visual', ['Sim', 'Mais ou menos', 'Não'])}</fieldset>
    <fieldset><legend>A lição ajudou a entender o conteúdo?</legend>${chips('licao', ['Sim', 'Em parte', 'Não', 'Não fiz a lição'])}</fieldset>
    <p><label class="field" for="op-gostou">O que você mais gostou?</label><textarea id="op-gostou" name="gostou" rows="3" data-input="opTxt">${esc(o.gostou || '')}</textarea></p>
    <p><label class="field" for="op-melhorar">Descreva o problema, a sugestão ou o recurso</label><textarea id="op-melhorar" name="melhorar" rows="4" data-input="opTxt" placeholder="Ex.: na lição 2, o botão Continuar ficou escondido no celular">${esc(o.melhorar || '')}</textarea></p>
    <p style="margin:0"><label class="field" for="op-nome">Seu nome (opcional)</label><input id="op-nome" name="nome" type="text" maxlength="60" autocomplete="name" data-input="opTxt" value="${esc(o.nome || '')}"></p>
  </form>
  <div class="stack">
    <button class="btn primary block grande" data-act="whatsapp"><span>Enviar pelo WhatsApp</span><span aria-hidden="true">→</span></button>
    <button class="btn block" data-act="copiar">Copiar texto da opinião</button>
  </div>
  <label class="sr-only" for="op-texto">Texto da opinião</label><textarea id="op-texto" rows="7" hidden readonly style="margin-top:.8rem"></textarea>
  <p class="nota-rodape">${ICO.info}<span>Este formulário não guarda nem envia dados para servidores.</span></p>`;
}

function viewSobre() {
  const v = EDITAL.verificacao;
  return `<h1>Sobre e fontes</h1>
  <section class="card"><h2 style="margin-top:0">Versão do edital em uso</h2>
    <p><strong>${esc(EDITAL.titulo)}</strong></p>
    <p class="small">${EDITAL.publicacao ? `Publicado em ${fmtDate(EDITAL.publicacao)}; ` : ''}${EDITAL.consolidacao ? `consolidado em ${fmtDate(EDITAL.consolidacao)}; ` : ''}banca ${esc(EDITAL.banca)}. Estado: <span class="tag warn">${EDITAL.status === 'aguardando_conferencia' ? 'Aguardando conferência' : 'Em uso'}</span></p>
    <ul>${EDITAL.fontes.map((f) => `<li><a href="${f.url}" rel="noopener" target="_blank">${esc(f.titulo)}</a>${f.local ? ` — ${esc(f.local)}` : ''}</li>`).join('')}</ul>
    <p class="small muted">O próximo concurso pode ter outra banca, outros pesos e outro programa. Quando sair novo edital, as diferenças serão apresentadas para revisão, preservando suas notas e tentativas.</p></section>
  <section class="card"><h2 style="margin-top:0">Editais das Trilhas de Oficial (referência)</h2>
    <ul class="clean list">${TRILHAS.map((t) => `<li><strong>${esc(t.nome)} (${esc(t.cargo)})</strong> — ${esc(t.edital.titulo)} · banca ${esc(t.edital.banca)}. ${esc(t.edital.resumoProva)}</li>`).join('')}</ul>
  </section>
  <section class="card"><h2 style="margin-top:0">Verificação de atualização</h2>
    <p class="small">${v.consultaEm ? `Consulta em ${fmtDate(v.consultaEm)}: ` : ''}${esc(v.resultado)}</p>
    <ul>${v.fontes.map((f) => `<li><a href="${f.url}" rel="noopener" target="_blank">${esc(f.titulo)}</a></li>`).join('')}</ul></section>
  <section class="card"><h2 style="margin-top:0">Sua opinião</h2><p class="small">Conte o que achou do projeto. Leva um minuto.</p><a class="btn primary" href="#/opiniao">Dar opinião</a></section>
  <section class="card"><h2 style="margin-top:0">Conteúdo</h2>
    <p class="small">Questões e lições são autorais e identificadas como tal. Nenhuma questão de prova real foi incluída. A validação humana do conteúdo está pendente.</p>
    <p class="small">Nenhum percentual deste aplicativo é previsão de aprovação.</p>
    <p class="small">Projeto independente de estudos para o concurso, sem vínculo com ${esc(CURSO.orgao)} ou com as bancas.</p></section>
  <section class="card"><h2 style="margin-top:0">Assinatura e cobrança</h2>
    <p class="small">${COMERCIAL.cobrancaAtiva ? '' : 'Sem cobrança, sem publicidade e sem conta remota. '}${esc(COMERCIAL.observacao)}</p></section>`;
}

// ---------- PARTE 2: contagem de visitas, lembretes e botão "Avaliar" ----------
// GoatCounter: sem cookies; só a primeira parte da rota é contada (ver p2.caminhoContagem). Em localhost ele não conta.
const VERSAO_APP = 'v28';
let ultimaContada = null;
function contarVisita() {
  const caminho = p2.caminhoContagem(location.hash, `/${CURSO.id}/`);
  if (caminho === ultimaContada || !window.goatcounter?.count) return;
  ultimaContada = caminho;
  try { window.goatcounter.count({ path: caminho, title: caminho.replace(`/${CURSO.id}/`, `${CURSO.sigla} `) }); } catch { /* bloqueado: tudo bem */ }
}
// Avisa que uma tela falhou: só o nome da tela, uma vez por visita.
const falhasContadas = new Set();
function contarFalha() {
  const caminho = p2.caminhoFalha(p2.caminhoContagem(location.hash));
  if (falhasContadas.has(caminho) || !window.goatcounter?.count) return;
  falhasContadas.add(caminho);
  try { window.goatcounter.count({ path: caminho, title: `Falha: ${VERSAO_APP}`, event: true }); } catch { /* bloqueado: tudo bem */ }
}
window.addEventListener('error', (e) => { if (String(e.filename || '').startsWith(location.origin)) contarFalha(); });
window.addEventListener('unhandledrejection', (e) => { if (String(e.reason?.stack || '').includes(location.origin)) contarFalha(); });
window.addEventListener('gc-pronto', () => { ultimaContada = null; contarVisita(); });

// Lembretes: notificação do navegador no horário escolhido. Sem servidor, só dispara com o app aberto (mesmo em segundo plano).
const temNotificacao = 'Notification' in window;
let lembreteT = null;
function lembreteCfg() { return { ...p2.LEMBRETE_PADRAO, ...(S?.ajustes?.lembrete || {}) }; }
function agendarLembrete() {
  clearTimeout(lembreteT); lembreteT = null;
  const c = lembreteCfg();
  if (!S || !c.ligado || !temNotificacao || Notification.permission !== 'granted') return;
  lembreteT = setTimeout(dispararLembrete, Math.min(p2.msAteProximo(c.hora), 2 ** 31 - 1));
}
async function dispararLembrete() {
  carregar();
  const c = lembreteCfg();
  if (S && c.ligado && c.ultimo !== hoje()) {
    const m = p2.mensagemLembrete({ revisoes: vencidos(S.revisoes, hoje()).length, flashcards: fc.cardsVencidos(S.flashcards, hoje()).length, estudouHoje: pl.ofensiva(S, hoje()).estudouHoje });
    if (m) {
      const op = { body: m.corpo, icon: 'icones/icone-192.png', badge: 'icones/favicon-32.png', tag: 'cde-lembrete', data: { url: './#/hoje' } };
      try { const reg = await navigator.serviceWorker?.getRegistration(); if (reg) await reg.showNotification(m.titulo, op); else new Notification(m.titulo, op); } catch { try { new Notification(m.titulo, op); } catch { /* sem suporte */ } }
    }
    S.ajustes.lembrete = { ...c, ultimo: hoje() }; P.set('estado', S);
  }
  agendarLembrete();
}
function cardLembretes() {
  const c = lembreteCfg();
  const negado = temNotificacao && Notification.permission === 'denied';
  ctl.lembreteLiga = async (el) => {
    if (el.checked) {
      if (!temNotificacao) { el.checked = false; return toast('Este navegador não mostra notificações.'); }
      const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
      if (perm !== 'granted') { el.checked = false; render(); return toast('Sem permissão para notificar. Libere nas configurações do navegador.'); }
    }
    S.ajustes.lembrete = { ...lembreteCfg(), ligado: el.checked }; salvar(el.checked ? `Lembrete ligado às ${lembreteCfg().hora}.` : 'Lembrete desligado.'); agendarLembrete(); render();
  };
  ctl.lembreteHora = (el) => { if (!p2.horaValida(el.value)) return; S.ajustes.lembrete = { ...lembreteCfg(), hora: el.value, ultimo: null }; salvar(`Lembrete às ${el.value}.`); agendarLembrete(); };
  return `<section class="card" id="lembretes"><h2 style="margin-top:0">Lembretes</h2>
    <label class="cfg-linha cfg-on"><span><b>Lembrete de estudo</b><span class="small muted">Uma notificação por dia: “hora de estudar” ou quantas revisões vencem hoje. Se você já estudou e não há revisão, ele não aparece.</span></span><input type="checkbox" role="switch" data-change="lembreteLiga" ${c.ligado ? 'checked' : ''} ${temNotificacao ? '' : 'disabled'}><span class="switch" aria-hidden="true"><i></i></span></label>
    <label class="field" for="lembrete-hora">Horário</label><input id="lembrete-hora" type="time" value="${esc(c.hora)}" data-change="lembreteHora" style="max-width:10rem">
    <p class="hint">${!temNotificacao ? 'Este navegador não mostra notificações.' : negado ? 'As notificações estão bloqueadas para este site. Libere nas configurações do navegador e ligue de novo.' : 'Começa desligado. Sem servidor, o aviso só aparece com o app aberto (pode ser em outra aba ou minimizado). No celular, instale o app na tela inicial.'}</p></section>`;
}

// Botão "Avaliar": fixo em todas as telas; envia ao Formulário Google do responsável (ver Privacidade).
function abrirAvaliar() {
  let nota = 0;
  const estrelas = () => [1, 2, 3, 4, 5].map((n) => `<button type="button" class="av-estrela" data-n="${n}" role="radio" aria-checked="${n === nota}" aria-label="${n} ${n === 1 ? 'estrela' : 'estrelas'}">${n <= nota ? '★' : '☆'}</button>`).join('');
  const f = folha(`<form class="av-form" novalidate>
    <div class="split"><h2 style="margin:0">Avaliar a Central</h2><button type="button" class="btn ghost small" data-fechar aria-label="Fechar">✕</button></div>
    <p class="small muted" style="margin:.3rem 0 .8rem">Sua opinião ajuda a melhorar. Os campos com * são obrigatórios.</p>
    <fieldset><legend>Sua nota *</legend><div class="av-estrelas" role="radiogroup" aria-label="Nota de 1 a 5">${estrelas()}</div><p class="av-erro" data-erro="nota"></p></fieldset>
    <label class="field" for="av-nome">Como podemos te chamar? *</label><input id="av-nome" name="nome" type="text" maxlength="60" autocomplete="nickname" placeholder="Pode ser apelido"><p class="av-erro" data-erro="nome"></p>
    <label class="field" for="av-email">E-mail (opcional)</label><input id="av-email" name="email" type="email" maxlength="120" autocomplete="email" placeholder="Só se quiser resposta"><p class="av-erro" data-erro="email"></p>
    <label class="field" for="av-com">Comentário (opcional)</label><textarea id="av-com" name="comentario" rows="3" maxlength="2000" placeholder="O que está bom? O que podemos melhorar?"></textarea>
    <p class="small muted">Vai para um formulário do Google do responsável pela Central. <a href="#/privacidade">Privacidade</a></p>
    <button class="btn primary block" type="submit">Enviar avaliação</button></form>`);
  const form = f.querySelector('form');
  if (P) form.nome.value = nomePerfil() || '';
  form.querySelector('.av-estrelas').addEventListener('click', (ev) => { const b = ev.target.closest('.av-estrela'); if (!b) return; nota = Number(b.dataset.n); form.querySelector('.av-estrelas').innerHTML = estrelas(); form.querySelector(`[data-n="${nota}"]`).focus(); });
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const v = p2.validarAvaliacao({ nota, nome: form.nome.value, email: form.email.value, comentario: form.comentario.value });
    form.querySelectorAll('[data-erro]').forEach((p) => { p.textContent = v.erros[p.dataset.erro] || ''; });
    if (!v.ok) return form.querySelector(v.erros.nota ? '.av-estrela' : v.erros.nome ? '#av-nome' : '#av-email').focus();
    const btn = form.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Enviando…';
    try {
      await p2.enviarAvaliacao(v.dados, `${CURSO.sigla} ${location.hash.split('/')[1] || 'inicio'} · ${VERSAO_APP}`);
      f.querySelector('.folha').innerHTML = `<div style="text-align:center;padding:1rem 0"><p style="font-size:3rem;margin:0" aria-hidden="true">💙</p><h2>Obrigado, ${esc(v.dados.nome)}!</h2><p>Sua avaliação foi enviada. Ela ajuda a deixar a Central melhor para todo mundo.</p><button class="btn primary block" data-fechar>Fechar</button></div>`;
      f.querySelector('[data-fechar]').focus();
    } catch { btn.disabled = false; btn.textContent = 'Tentar de novo'; toast('Sem conexão agora. Tente de novo em instantes.'); }
  });
}
const btnAvaliar = document.createElement('button');
btnAvaliar.type = 'button'; btnAvaliar.className = 'btn-avaliar'; btnAvaliar.innerHTML = '<span aria-hidden="true">★</span><span class="t">Avaliar</span>';
btnAvaliar.setAttribute('aria-label', 'Avaliar a Central de Estudos');
btnAvaliar.addEventListener('click', abrirAvaliar);
document.body.appendChild(btnAvaliar);

// ---------- início ----------
ligarSonsDeInterface(document);
animarTurma(document.body);
if ('serviceWorker' in navigator && location.protocol !== 'file:' && !simulada) navigator.serviceWorker.register('sw.js').catch(() => {});
render();
agendarLembrete();
