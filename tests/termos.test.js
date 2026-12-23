// Termos de Uso: página pública, completa e sem cláusula que tire direitos do consumidor.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TERMOS } from '../src/data/termos.js';
const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');

test('termos: rota pública, link no rodapé e Cancelamento ainda desligado', () => {
  assert.match(app, /termos: viewTermos/);
  assert.match(app, /<a href="#\/termos">Termos<\/a>/);
  assert.match(app, /off\('Cancelamento'\)/);
});

test('termos: versão, data, seções essenciais e ressalva dos direitos do consumidor', () => {
  assert.match(TERMOS.versao, /^\d+\.\d+$/); assert.match(TERMOS.vigencia, /^\d{2}\/\d{2}\/\d{4}$/);
  const ids = TERMOS.secoes.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ['independencia', 'limites', 'gratuidade', 'menores', 'autoral', 'dados', 'responsabilidade', 'mudancas', 'lei', 'contato']) assert.ok(ids.includes(id), id);
  const texto = JSON.stringify(TERMOS);
  assert.match(texto, /Código de Defesa do Consumidor/); assert.match(texto, /inteligência artificial/);
  assert.doesNotMatch(texto, /não nos responsabilizamos|renuncia/i);
});
