// node escrever.mjs <json> <pasta vespera> <comentario-fonte>
import { readFileSync, writeFileSync } from 'node:fs';
const [json, pasta, fonte] = process.argv.slice(2);
const r = JSON.parse(readFileSync(json, 'utf8'));
const porD = {};
for (const [id, x] of Object.entries(r)) (porD[x.disc] ??= {})[id] = Object.fromEntries(['cai', 'numeros', 'pegadinhas', 'base'].filter((k) => x[k]).map((k) => [k, x[k]]));
const nomes = [];
for (const [d, obj] of Object.entries(porD)) {
  const nome = `VESPERA_${d}`; nomes.push([d.toLowerCase(), nome]);
  writeFileSync(`${pasta}/${d.toLowerCase()}.js`, `// Resumo de véspera — ${d}. ${fonte} Em revisão.\nexport const ${nome} = ${JSON.stringify(obj, null, 2)};\n`);
}
const idx = readFileSync(`${pasta}/index.js`, 'utf8');
const imports = nomes.map(([f, n]) => `import { ${n} } from './${f}.js';`).join('\n');
const novo = idx.replace(/^export const VESPERA = \{\};/m, `${imports}\n\nexport const VESPERA = { ${nomes.map(([, n]) => '...' + n).join(', ')} };`);
writeFileSync(`${pasta}/index.js`, novo);
console.log(nomes.length, 'arquivos');
