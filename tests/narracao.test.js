import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { AULAS } from '../src/data/aulas.js';
import { NARRACAO } from '../src/data/narracao.js';
import { VESPERA } from '../src/data/vespera/index.js';
import { textosNarracao, hashTexto, audioDaCamada } from '../src/logic/narracao.js';

const a = AULAS.find((x) => x.id === 'rlm-02-conjuntos') || AULAS[0];

test('texto da narração: situação inicial e aberturas de cada camada, já preparado para a fala', () => {
  const zero = textosNarracao(a, 'zero');
  assert.match(zero[0], /^Situação inicial\./);
  assert.equal(zero[1], 'Começando do zero.');
  assert.equal(textosNarracao(a, 'melhor')[0], 'Entendendo melhor.');
  assert.equal(textosNarracao(a, 'prova')[0], 'Como aparece na prova.');
  for (const c of ['zero', 'melhor', 'prova']) assert.ok(!textosNarracao(a, c).join(' ').match(/[∪∩→§]/), c);
});

test('áudio só é usado quando corresponde ao texto atual da aula', () => {
  const h = hashTexto(textosNarracao(a, 'melhor').join('\n\n'));
  assert.deepEqual(audioDaCamada(a, 'melhor', { [`${a.id}-melhor`]: { h, d: 90 } }), { src: `audio/${a.id}-melhor.mp3`, dur: 90 });
  assert.equal(audioDaCamada(a, 'melhor', { [`${a.id}-melhor`]: { h: 'antigo', d: 90 } }), null, 'texto mudou: volta para a voz do aparelho');
  assert.equal(audioDaCamada(a, 'prova', {}), null);
});

test('mapa da narração: cada áudio aponta para uma aula ou resumo existente e o arquivo existe', () => {
  const ids = new Set([...AULAS.flatMap((x) => ['zero', 'melhor', 'prova'].map((c) => `${x.id}-${c}`)), ...Object.keys(VESPERA).map((k) => `v-${k}`)]);
  for (const [id, reg] of Object.entries(NARRACAO)) {
    assert.ok(ids.has(id), `${id} não é aula/camada nem resumo`);
    assert.ok(reg.d > 5, `${id} curto demais`);
    assert.ok(existsSync(new URL(`../audio/${id}.mp3`, import.meta.url)), `${id}.mp3 ausente`);
  }
});
