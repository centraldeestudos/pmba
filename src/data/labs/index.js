// Laboratórios genéricos por aula: { '<id da aula>': { tipo, ... } }. Tipos em src/logic/lab.js (TIPOS_LAB).
import { LABS_PORT } from './port.js';
import { LABS_GERAIS } from './gerais.js';
import { LABS_ESPECIFICOS } from './especificos.js';
import { LABS_OFICIAL } from './oficial.js';
import { LABS_CFOA } from './cfoa.js';
import { LABS_SAUDE } from '../saude/index.js';

export const LABS = { ...LABS_PORT, ...LABS_GERAIS, ...LABS_ESPECIFICOS, ...LABS_OFICIAL, ...LABS_SAUDE, ...LABS_CFOA };
