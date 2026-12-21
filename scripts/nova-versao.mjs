// Publica uma versão nova: sobe o número em sw.js e index.html (?v=N) e refaz a lista SHELL do modo offline
// com todos os arquivos do app. Rode antes de cada commit que muda o app: npm run versao
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const listar = (dir, filtro) => readdirSync(join(RAIZ, dir)).flatMap((f) => {
  const rel = join(dir, f); const st = statSync(join(RAIZ, rel));
  return st.isDirectory() ? listar(rel, filtro) : (filtro(rel) ? [rel] : []);
});
const arquivos = [
  './', './index.html', './styles.css', './manifest.webmanifest', './fundo-estudo.svg',
  ...listar('src', (f) => f.endsWith('.js')),
  ...listar('turma', (f) => f.endsWith('.webp') && !f.includes('/anim/')), // animações entram no cache quando usadas
  ...['icone-192.png', 'icone-512.png', 'apple-touch-icon.png', 'favicon-32.png'].map((f) => `icones/${f}`),
].map((f) => (f.startsWith('./') ? f : `./${relative('.', f)}`));

let sw = readFileSync(join(RAIZ, 'sw.js'), 'utf8');
const atual = Number(/-v(\d+)`/.exec(sw)[1]); const n = atual + 1;
sw = sw.replace(/-v\d+`;/, `-v${n}\`;`).replace(/const SHELL = \[[\s\S]*?\];/, `const SHELL = ${JSON.stringify(arquivos, null, 0).replace(/","/g, '", "')};`);
writeFileSync(join(RAIZ, 'sw.js'), sw);
const idx = readFileSync(join(RAIZ, 'index.html'), 'utf8').replace(/\?v=\d+/g, `?v=${n}`);
writeFileSync(join(RAIZ, 'index.html'), idx);
const app = readFileSync(join(RAIZ, 'src/app.js'), 'utf8').replace(/const VERSAO_APP = 'v\d+'/, `const VERSAO_APP = 'v${n}'`);
writeFileSync(join(RAIZ, 'src/app.js'), app);
console.log(`Versão ${n}: ${arquivos.length} arquivos no modo offline.`);
