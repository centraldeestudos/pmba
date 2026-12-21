import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { proximoMovimento } from '../src/logic/boneco.js';

test('turma só usa movimentos reais: nada de poses paradas nem gestos feitos por código', () => {
  const js = readFileSync(new URL('../src/logic/boneco.js', import.meta.url), 'utf8');
  assert.doesNotMatch(js, /POSES|GESTOS|\.animate\(/);
  assert.ok(!existsSync(new URL('../turma/poses', import.meta.url)), 'pasta de poses paradas ainda existe');
});

test('próximo movimento nunca repete o atual quando há outro', () => {
  assert.equal(proximoMovimento(['falar'], 'falar'), 'falar');
  for (const s of [0, 0.5, 0.99]) assert.notEqual(proximoMovimento(['falar', 'acenar', 'pensar'], 'acenar', s), 'acenar');
});

test('"Por que errei?" mantém as 5 causas detalhadas (opcional) junto da pergunta rápida', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /function causaDetalheHTML\(t\)/);
  assert.match(app, /causaDetalheHTML\(t\)\}<\/div>`/);
  assert.match(app, /data-causa-t=/);
});
