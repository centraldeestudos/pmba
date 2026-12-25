// Conteúdo que só entra na trilha CFOA (nunca no edital de Soldado nem nas outras trilhas).
import { A1 } from './aulas-1.js';
import { A2 } from './aulas-2.js';
import { A3 } from './aulas-3.js';
import { A4 } from './aulas-4.js';
import { A5 } from './aulas-5.js';

const TUDO = [...A1, ...A2, ...A3, ...A4, ...A5];
export const AULAS_CFOA = TUDO.map((x) => x.aula);
export const QUESTOES_CFOA = TUDO.flatMap((x) => x.questoes);
