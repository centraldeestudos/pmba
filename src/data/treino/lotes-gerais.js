// Lotes extras do banco de treino (Português, Inglês, Matemática, Informática PMBA). Cada sessão cria arquivos lote-gerais-NN.js e só importa aqui.
// Autoral, em revisão.
import { LOTE_GERAIS_PORT_01 } from './lote-gerais-port-01.js';
import { LOTE_GERAIS_PORT_02 } from './lote-gerais-port-02.js';
import { LOTE_GERAIS_PORT_03 } from './lote-gerais-port-03.js';

export const LOTES_GERAIS = [
  ...LOTE_GERAIS_PORT_01, ...LOTE_GERAIS_PORT_02, ...LOTE_GERAIS_PORT_03,
];
