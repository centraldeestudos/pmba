// Lotes extras do banco de treino (Português, Inglês, Matemática, Informática PMBA). Cada sessão cria arquivos lote-gerais-NN.js e só importa aqui.
// Autoral, em revisão.
import { LOTE_GERAIS_PORT_01 } from './lote-gerais-port-01.js';
import { LOTE_GERAIS_PORT_02 } from './lote-gerais-port-02.js';
import { LOTE_GERAIS_PORT_03 } from './lote-gerais-port-03.js';
import { LOTE_GERAIS_PORT_04 } from './lote-gerais-port-04.js';
import { LOTE_GERAIS_PORT_05 } from './lote-gerais-port-05.js';
import { LOTE_GERAIS_PORT_06 } from './lote-gerais-port-06.js';
import { LOTE_GERAIS_ING_01 } from './lote-gerais-ing-01.js';
import { LOTE_GERAIS_ING_02 } from './lote-gerais-ing-02.js';
import { LOTE_GERAIS_ING_03 } from './lote-gerais-ing-03.js';
import { LOTE_GERAIS_ING_04 } from './lote-gerais-ing-04.js';
import { LOTE_GERAIS_ING_05 } from './lote-gerais-ing-05.js';
import { LOTE_GERAIS_ING_06 } from './lote-gerais-ing-06.js';
import { LOTE_GERAIS_MAT_01 } from './lote-gerais-mat-01.js';
import { LOTE_GERAIS_MAT_02 } from './lote-gerais-mat-02.js';
import { LOTE_GERAIS_MAT_03 } from './lote-gerais-mat-03.js';
import { LOTE_GERAIS_MAT_04 } from './lote-gerais-mat-04.js';
import { LOTE_GERAIS_MAT_05 } from './lote-gerais-mat-05.js';
import { LOTE_GERAIS_INFO_01 } from './lote-gerais-info-01.js';
import { LOTE_GERAIS_INFO_02 } from './lote-gerais-info-02.js';
import { LOTE_GERAIS_INFO_03 } from './lote-gerais-info-03.js';
import { LOTE_GERAIS_INFO_04 } from './lote-gerais-info-04.js';
import { LOTE_GERAIS_INFO_05 } from './lote-gerais-info-05.js';
import { LOTE_GERAIS_INFO_06 } from './lote-gerais-info-06.js';

export const LOTES_GERAIS = [
  ...LOTE_GERAIS_PORT_01, ...LOTE_GERAIS_PORT_02, ...LOTE_GERAIS_PORT_03,
  ...LOTE_GERAIS_PORT_04, ...LOTE_GERAIS_PORT_05, ...LOTE_GERAIS_PORT_06,
  ...LOTE_GERAIS_ING_01, ...LOTE_GERAIS_ING_02, ...LOTE_GERAIS_ING_03,
  ...LOTE_GERAIS_ING_04, ...LOTE_GERAIS_ING_05, ...LOTE_GERAIS_ING_06,
  ...LOTE_GERAIS_MAT_01, ...LOTE_GERAIS_MAT_02, ...LOTE_GERAIS_MAT_03, ...LOTE_GERAIS_MAT_04,
  ...LOTE_GERAIS_MAT_05,
  ...LOTE_GERAIS_INFO_01,
  ...LOTE_GERAIS_INFO_02,
  ...LOTE_GERAIS_INFO_03,
  ...LOTE_GERAIS_INFO_04,
  ...LOTE_GERAIS_INFO_05,
  ...LOTE_GERAIS_INFO_06,
];
