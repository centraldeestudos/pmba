// Toda função usada como modulo.nome() no app precisa existir no arquivo de onde ela vem.
// Evita publicar o app.js sem o arquivo novo que ele usa (aconteceu na v131).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const raiz = new URL('../src/', import.meta.url);

test('app.js só usa funções que existem nos módulos importados', async () => {
  const app = readFileSync(new URL('app.js', raiz), 'utf8');
  const faltam = []; let modulos = 0;
  for (const [, nome, caminho] of app.matchAll(/^import \* as (\w+) from '\.\/([^']+)'/gm)) {
    modulos += 1;
    const m = await import(new URL(caminho, raiz));
    // Nome reaproveitado como variável dentro de uma função: aquelas linhas indentadas são ignoradas até o fim da função.
    const linhas = []; let fora = 0;
    for (const l of app.split('\n')) {
      if (/^\S/.test(l)) fora = 0;
      if (new RegExp(`(?:const|let|var) ${nome}\\b|\\(${nome}\\) =>`).test(l)) fora = 1;
      if (!fora) linhas.push(l);
    }
    const texto = linhas.join('\n');
    for (const [, f] of texto.matchAll(new RegExp(`(?<![\\w.$'])${nome}\\.(\\w+)`, 'g'))) if (!(f in m)) faltam.push(`${nome}.${f}`);
  }
  assert.ok(modulos > 0);
  assert.deepEqual([...new Set(faltam)], []);
});
