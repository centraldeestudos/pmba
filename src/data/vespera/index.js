// Resumo de véspera: uma página por assunto. Formato de cada arquivo (ex.: port.js):
//   export const VESPERA_PORT = { 'PORT-01': { cai: ['...'], numeros: ['...'], pegadinhas: ['...'], base: ['...'] } };
// Só cite artigo que esteja nas aulas ou questões da matéria. Tudo "em revisão" até haver revisor humano.
import { VESPERA_PORT } from './port.js';
import { VESPERA_HIST } from './hist.js';
import { VESPERA_GEOG } from './geog.js';
import { VESPERA_MAT } from './mat.js';
import { VESPERA_ATUA } from './atua.js';
import { VESPERA_INFO } from './info.js';
import { VESPERA_DCON } from './dcon.js';
import { VESPERA_DHUM } from './dhum.js';
import { VESPERA_DADM } from './dadm.js';
import { VESPERA_DPEN } from './dpen.js';
import { VESPERA_IGUA } from './igua.js';
import { VESPERA_DPM } from './dpm.js';
import { VESPERA_ING } from './ing.js';
import { VESPERA_CNAT } from './cnat.js';
import { VESPERA_LSAU } from './lsau.js';
import { VESPERA_CGMED } from './cgmed.js';
import { VESPERA_ODG } from './odg.js';
import { VESPERA_CLIN } from './clin.js';
import { VESPERA_UROL } from './urol.js';
import { VESPERA_GINE } from './gine.js';
import { VESPERA_GAST } from './gast.js';
import { VESPERA_DERM } from './derm.js';
import { VESPERA_PSIQ } from './psiq.js';
import { VESPERA_ENDC } from './endc.js';
import { VESPERA_OFTA } from './ofta.js';
import { VESPERA_CDEN } from './cden.js';
import { VESPERA_EMER } from './emer.js';
import { VESPERA_ODPE } from './odpe.js';
import { VESPERA_ENDT } from './endt.js';
import { VESPERA_CGMED2 } from './cgmed2.js';
import { VESPERA_LSAU2 } from './lsau2.js';
import { VESPERA_CFOA } from './cfoa.js';

export const VESPERA = { ...VESPERA_PORT, ...VESPERA_HIST, ...VESPERA_GEOG, ...VESPERA_MAT, ...VESPERA_ATUA, ...VESPERA_INFO, ...VESPERA_DCON, ...VESPERA_DHUM, ...VESPERA_DADM, ...VESPERA_DPEN, ...VESPERA_IGUA, ...VESPERA_DPM, ...VESPERA_ING, ...VESPERA_CNAT, ...VESPERA_LSAU, ...VESPERA_CGMED,
  ...VESPERA_ODG, ...VESPERA_CLIN, ...VESPERA_UROL, ...VESPERA_GINE, ...VESPERA_GAST, ...VESPERA_DERM, ...VESPERA_PSIQ, ...VESPERA_ENDC, ...VESPERA_OFTA, ...VESPERA_CDEN, ...VESPERA_EMER, ...VESPERA_ODPE, ...VESPERA_ENDT, ...VESPERA_CGMED2, ...VESPERA_LSAU2, ...VESPERA_CFOA };
export const SECOES_VESPERA = [['cai', 'O que mais cai'], ['numeros', 'Números, prazos e listas'], ['pegadinhas', 'Pegadinhas de prova'], ['base', 'Base legal e referências']];
export const vespera = (topicoId) => VESPERA[topicoId] || null;
export const tamanhoVespera = (r) => SECOES_VESPERA.reduce((t, [k]) => t + (r[k] || []).join('').length, 0);
