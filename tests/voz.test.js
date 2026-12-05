import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prepararTexto, frasesComPausas, escolherVoz, pontuarVoz } from '../src/logic/voz.js';

test('voz: escolhe voz masculina natural em português antes das outras', () => {
  const vozes = [
    { name: 'Google português do Brasil', lang: 'pt-BR', localService: false },
    { name: 'Microsoft Francisca Online (Natural) - Portuguese (Brazil)', lang: 'pt-BR', localService: false },
    { name: 'Microsoft Antonio Online (Natural) - Portuguese (Brazil)', lang: 'pt-BR', localService: false },
    { name: 'Daniel', lang: 'en-GB', localService: true },
  ];
  assert.match(escolherVoz(vozes).name, /Antonio/);
  assert.equal(pontuarVoz(vozes[3]), -1, 'voz em inglês fica de fora');
  assert.equal(escolherVoz(vozes, 'Google português do Brasil').name, 'Google português do Brasil', 'respeita a escolha do aluno');
  assert.equal(escolherVoz([]), null);
});

test('voz: texto preparado para ser falado (abreviações, símbolos e incisos por extenso)', () => {
  assert.equal(prepararTexto('**CF, art. 5º, XI**'), 'CF, artigo 5º, inciso 11');
  assert.equal(prepararTexto('§ 2º, IV'), 'parágrafo 2º, inciso 4');
  assert.equal(prepararTexto('custa R$ 1.000 → lucro'), 'custa 1.000 reais, então, lucro');
  assert.equal(prepararTexto('50 × 2 = 100'), '50 vezes 2 igual a 100');
  assert.equal(prepararTexto('Ex.: 10 − 4'), 'Por exemplo: 10 menos 4');
  assert.equal(prepararTexto('n(A ∪ B) = n(A) + n(B) − n(A ∩ B)'), 'n de A união B igual a n de A + n de B menos n de A interseção B');
  assert.equal(prepararTexto('a₁₀ = 39; √9 = 3; x²'), 'a 10 igual a 39; raiz de 9 igual a 3; x ao quadrado');
});

test('voz: divide em frases com pausas maiores no ponto e no fim do parágrafo', () => {
  const f = frasesComPausas(['Primeira ideia, com vírgula. Segunda ideia; e mais.', 'Outro parágrafo?']);
  assert.equal(f.length, 4);
  assert.equal(f[0].texto, 'Primeira ideia, com vírgula.');
  assert.equal(f[0].pausa, 480);
  assert.equal(f[1].pausa, 320);
  assert.equal(f[2].pausa, 750, 'fim de parágrafo');
  assert.equal(f[3].pausa, 750);
});
