// CFO-Saúde: conteúdo específico de cada especialidade (edital SAEB nº 03/2026, Instituto AOCP).
import { SAUDE } from './base.js';
import './odg.js';
import './med.js';
import './clin.js';
import './emer.js';
import './cden.js';
import './odpe-endt.js';
import './uro-gine-gast.js';
import './derm-psiq.js';
import './endo-ofta.js';

export const AULAS_SAUDE = SAUDE.map((x) => x.aula);
export const QUESTOES_AULAS_SAUDE = SAUDE.flatMap((x) => x.naAula);
export const TREINO_SAUDE = SAUDE.flatMap((x) => x.treino);
export const LABS_SAUDE = Object.fromEntries(SAUDE.map((x) => [x.aula.id, x.lab]));
