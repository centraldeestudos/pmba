import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';

// Vale para a SEFAZ (app em sefaz/) e para os cursos com o app na raiz.
const base = existsSync(new URL('../sefaz/sw.js', import.meta.url)) ? '../sefaz/' : '../';
const ler = (f) => readFileSync(new URL(base + f, import.meta.url), 'utf8');

function pedir(status, guardado) {
  const ouvintes = {}; let saida;
  const caches = { open: async () => ({ put() {}, addAll() {} }), keys: async () => [], match: async () => guardado };
  const self = { addEventListener: (n, f) => { ouvintes[n] = f; }, registration: { scope: 'https://x/' }, clients: {} };
  const resp = { status, clone: () => ({}), origem: 'rede' };
  vm.runInNewContext(ler('sw.js'), { self, caches, URL, location: { origin: 'https://x' }, fetch: async () => { if (status === 0) throw new Error('sem rede'); return resp; } });
  ouvintes.fetch({ request: { method: 'GET', url: 'https://x/src/app.js' }, respondWith: (p) => { saida = p; } });
  return saida;
}

test('servidor com erro: usa a cópia guardada; sem cópia, devolve a resposta da rede', async () => {
  const copia = { status: 200, origem: 'cópia' };
  for (const s of [503, 500, 429, 0]) assert.equal((await pedir(s, copia)).origem, 'cópia', `status ${s}`);
  for (const s of [200, 206, 404]) assert.equal((await pedir(s, copia)).origem, 'rede', `status ${s}`);
  assert.equal((await pedir(503, undefined)).status, 503);
});

test('app que não abriu: recarrega sozinho uma vez e depois avisa', () => {
  const js = /<script>\s*(\/\/ Se o app não abrir[\s\S]*?)<\/script>/.exec(ler('index.html'))[1];
  const guarda = new Map(); let recargas = 0;
  const abrir = () => {
    const main = { innerHTML: 'x', querySelector: () => ({}) }; let erro; const fila = [];
    vm.runInNewContext(js, { document: { getElementById: () => main, querySelector: () => ({}) }, addEventListener: (n, f) => { erro = f; }, setTimeout: (f, ms) => fila.push([f, ms]), location: { reload: () => { recargas += 1; } }, sessionStorage: { getItem: (k) => guarda.get(k) ?? null, setItem: (k, v) => guarda.set(k, v), removeItem: (k) => guarda.delete(k) } });
    erro({ target: { src: 'https://x/src/app.js?v=1' } }); fila.filter(([, ms]) => ms < 20000).forEach(([f]) => f()); return main.innerHTML;
  };
  assert.equal(abrir(), 'x'); assert.equal(recargas, 1);
  assert.match(abrir(), /O app não abriu/); assert.equal(recargas, 1);
});
