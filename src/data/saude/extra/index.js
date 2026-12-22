// Banco ampliado do CFO-Saúde. Cada arquivo traz só texto; a montagem é feita em ../base.js.
import UROL from './urol.js';
import GINE from './gine.js';
import GAST from './gast.js';
import DERM from './derm.js';
import PSIQ from './psiq.js';
import ENDC from './endc.js';
import OFTA from './ofta.js';
import CLIN from './clin.js';
import EMER from './emer.js';
import ODG from './odg.js';
import CDEN from './cden.js';
import ODPE from './odpe.js';
import ENDT from './endt.js';

export const EXTRA = Object.fromEntries([UROL, GINE, GAST, DERM, PSIQ, ENDC, OFTA, CLIN, EMER, ODG, CDEN, ODPE, ENDT]
  .flatMap(Object.entries).map(([id, t]) => [id, t.trim().split('\n').map((l) => l.split(' | ').map((x) => x.trim()))]));
