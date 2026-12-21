// Lotes extras do banco de treino (Direito PMBA). Cada sessão cria arquivos lote-direito-NN.js e só importa aqui.
// Autoral, em revisão.
import { LOTE_DADM_01 } from './lote-direito-dadm-01.js';
import { LOTE_DCON_01 } from './lote-direito-dcon-01.js';
import { LOTE_DHUM_01 } from './lote-direito-dhum-01.js';

export const LOTES_DIREITO = [...LOTE_DADM_01, ...LOTE_DCON_01, ...LOTE_DHUM_01];
