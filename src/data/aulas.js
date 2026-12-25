// Aulas completas da Central PMBA: três camadas (zero, melhor, prova), analogia com limites,
// exemplo resolvido, exercícios com pistas, erros frequentes, revisão e referências rastreáveis.
// Estado editorial: "em_revisao" = conferido pelo autor contra a fonte; revisão humana PENDENTE.
// Nunca marque "validado" sem o registro de um revisor humano (validacaoHumana: { revisor, data }).
import { LABS } from './labs/index.js';
import { AULAS_PORT_L, QUESTOES_PORT_L } from './aulas-port-lote.js';
import { AULAS_HIST_L, QUESTOES_HIST_L } from './aulas-hist-lote.js';
import { AULAS_GEOG_L, QUESTOES_GEOG_L } from './aulas-geog-lote.js';
import { AULAS_MAT_L, QUESTOES_MAT_L } from './aulas-mat-lote.js';
import { AULAS_ATUA_L, QUESTOES_ATUA_L } from './aulas-atua-lote.js';
import { AULAS_INFO_L, QUESTOES_INFO_L } from './aulas-info-lote.js';
import { AULAS_DCON_L, QUESTOES_DCON_L } from './aulas-dcon-lote.js';
import { AULAS_DHUM_L, QUESTOES_DHUM_L } from './aulas-dhum-lote.js';
import { AULAS_DADM_L, QUESTOES_DADM_L } from './aulas-dadm-lote.js';
import { AULAS_DPEN_L, QUESTOES_DPEN_L } from './aulas-dpen-lote.js';
import { AULAS_IGUA_L, QUESTOES_IGUA_L } from './aulas-igua-lote.js';
import { AULAS_DPM_L, QUESTOES_DPM_L } from './aulas-dpm-lote.js';
import './trilhas.js';
import { AULAS_OFICIAL_L, QUESTOES_OFICIAL_L } from './aulas-oficial-lote.js';
import { AULAS_SAUDE, QUESTOES_AULAS_SAUDE } from './saude/index.js';
import { AULAS_CFOA, QUESTOES_CFOA } from './cfoa/index.js';

export const QUESTOES_AULAS = [
  ...QUESTOES_PORT_L,
  ...QUESTOES_HIST_L,
  ...QUESTOES_GEOG_L,
  ...QUESTOES_MAT_L,
  ...QUESTOES_ATUA_L,
  ...QUESTOES_INFO_L,
  ...QUESTOES_DCON_L,
  ...QUESTOES_DHUM_L,
  ...QUESTOES_DADM_L,
  ...QUESTOES_DPEN_L,
  ...QUESTOES_IGUA_L,
  ...QUESTOES_DPM_L,
  ...QUESTOES_OFICIAL_L,
  ...QUESTOES_AULAS_SAUDE,
  ...QUESTOES_CFOA,
];

export const AULAS_SOLDADO = [
  ...AULAS_PORT_L,
  ...AULAS_HIST_L,
  ...AULAS_GEOG_L,
  ...AULAS_MAT_L,
  ...AULAS_ATUA_L,
  ...AULAS_INFO_L,
  ...AULAS_DCON_L,
  ...AULAS_DHUM_L,
  ...AULAS_DADM_L,
  ...AULAS_DPEN_L,
  ...AULAS_IGUA_L,
  ...AULAS_DPM_L,
];

export const AULAS = [
  ...AULAS_SOLDADO,
  ...AULAS_OFICIAL_L,
  ...AULAS_SAUDE,
  ...AULAS_CFOA,
];

// Liga os laboratórios genéricos às aulas que não têm visual próprio.
for (const a of AULAS) if (!a.visual && LABS[a.id]) { a.visual = 'lab'; a.lab = LABS[a.id]; }

export function aula(id) { return AULAS.find((a) => a.id === id); }
export function aulasDoTopico(topico) { return AULAS.filter((a) => a.topico === topico); }
