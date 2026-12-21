import test from 'node:test';
import assert from 'node:assert/strict';
import { contagemProva } from '../src/logic/plano.js';

test('contagem: fases da preparação até a prova', () => {
  assert.equal(contagemProva(null, '2026-12-17'), null);
  assert.equal(contagemProva('2026-12-17', '2026-12-17').fase, 'hoje');
  assert.equal(contagemProva('2026-12-18', '2026-12-17').fase, 'amanha');
  assert.equal(contagemProva('2026-12-24', '2026-12-17').fase, 'semana');
  assert.equal(contagemProva('2027-01-10', '2026-12-17').fase, 'mes');
  assert.equal(contagemProva('2027-03-01', '2026-12-17').fase, 'trimestre');
  const c = contagemProva('2027-06-15', '2026-12-17');
  assert.equal(c.fase, 'longe'); assert.equal(c.semanas, Math.floor(c.dias / 7));
  assert.equal(contagemProva('2026-12-01', '2026-12-17').fase, 'passou');
});

test('contagem: barra do tempo de preparação já usado', () => {
  assert.equal(contagemProva('2027-01-16', '2026-12-17', '2026-11-17').pctTempo, 50);
  assert.equal(contagemProva('2027-01-16', '2026-12-17').pctTempo, null);
});
