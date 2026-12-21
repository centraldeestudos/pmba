import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ponteSVG, temPonte, quebrarLinhas } from '../src/logic/esquema.js';
import { AULAS } from '../src/data/aulas.js';

test('item 19: quebra linhas sem passar do limite', () => {
  for (const l of quebrarLinhas('Uma frase bem comprida para conferir a quebra de linhas do desenho', 20)) assert.ok(l.length <= 20, l);
  assert.deepEqual(quebrarLinhas('**negrito** curto'), ['negrito curto']);
});

test('item 19: toda aula com comparação ganha a ponte em SVG acessível', () => {
  let n = 0;
  for (const a of AULAS) {
    if (!temPonte(a.analogia)) continue;
    n++;
    for (const svg of [ponteSVG(a.analogia), ponteSVG(a.analogia, { estreito: true })]) {
    assert.match(svg, /^<svg[^>]+role="img"/, a.id);
    assert.match(svg, /<title id="pt-t-[el]">[^<]+<\/title>/, a.id);
    assert.equal((svg.match(/class="pt-par"/g) || []).length, a.analogia.correspondencias.length, a.id);
    assert.ok(!/<script|on\w+=/i.test(svg), a.id);
    }
  }
  assert.ok(n >= 10, `só ${n} aulas com ponte`);
});

test('item 19: sem comparação, não desenha nada', () => {
  assert.equal(ponteSVG(null), '');
  assert.equal(ponteSVG({ correspondencias: [['só um', 'par']] }), '');
});
