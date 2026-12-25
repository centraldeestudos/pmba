// Banco de treino da PMBA: questões de 5 alternativas no estilo FCC (formato em fcc.js). Autorais, em revisão.
import { TREINO_DCON, TREINO_DHUM, TREINO_DADM, TREINO_DPEN, TREINO_DPM, TREINO_IGUA } from './direito.js';
import { TREINO_PORT, TREINO_ING, TREINO_MAT, TREINO_INFO, TREINO_HIST, TREINO_GEOG, TREINO_ATUA, TREINO_CNAT, TREINO_CGMED, TREINO_LSAU } from './gerais.js';
import { LOTES_DIREITO } from './lotes-direito.js';
import { LOTES_GERAIS } from './lotes-gerais.js';
import { LOTES_CIENCIAS } from './lotes-ciencias.js';
import { TREINO_SAUDE } from '../saude/index.js';
import { LOTE_CFOA_01 } from './lote-cfoa-01.js';
import { LOTE_CFOA_02 } from './lote-cfoa-02.js';

export const QUESTOES_TREINO = [
  ...TREINO_PORT, ...TREINO_ING, ...TREINO_MAT, ...TREINO_INFO, ...TREINO_HIST, ...TREINO_GEOG, ...TREINO_ATUA, ...TREINO_CNAT,
  ...TREINO_DCON, ...TREINO_DHUM, ...TREINO_DADM, ...TREINO_DPEN, ...TREINO_DPM, ...TREINO_IGUA, ...TREINO_CGMED, ...TREINO_LSAU,
  ...LOTES_DIREITO, ...LOTES_GERAIS, ...LOTES_CIENCIAS, ...TREINO_SAUDE,
  ...LOTE_CFOA_01, ...LOTE_CFOA_02,
];
