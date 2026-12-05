import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VIDEOS, ID_YOUTUBE, videoDaAula } from '../src/data/videos.js';
import { AULAS } from '../src/data/aulas.js';

test('vídeos: cada vídeo pertence a uma aula e tem código do YouTube válido', () => {
  for (const [id, v] of Object.entries(VIDEOS)) {
    assert.ok(AULAS.some((a) => a.id === id), `${id}: aula inexistente`);
    assert.match(v.youtube, ID_YOUTUBE, `${id}: código do YouTube inválido`);
  }
  assert.equal(videoDaAula('aula-que-nao-existe'), null);
});
