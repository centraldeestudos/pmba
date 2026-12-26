import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { AULAS } from '../src/data/aulas.js';
import { ANIM } from '../src/data/animacoes-turma.js';
import { AULAS_COM_CENA, cenaDaAula } from '../src/data/videos.js';
import { prepararLinha, perguntaNoCaminho, IDS_DO_PLAYER } from '../src/logic/videoaula.js';

const palco = () => { const els = {}; const $ = (id) => (els[id] ??= { style: {}, classList: { toggle() {} } }); return $; };

test('videoaulas: aula, voz e personagens existem, e a cena monta em todos os instantes', async () => {
  for (const id of AULAS_COM_CENA) {
    const { CENA } = await cenaDaAula(id)();
    assert.ok(AULAS.some((a) => a.id === id), id);
    assert.ok(existsSync(new URL(`../${CENA.voz}`, import.meta.url)), `${id}: voz`);
    for (const c of CENA.personagens) assert.ok(ANIM[c.id]?.falar && ANIM[c.id]?.pensar, c.id);
    const ids = [...CENA.html.matchAll(/\bid="([^"]+)"/g)].map((x) => x[1]);
    assert.equal(new Set(ids).size, ids.length, `${id}: id repetido`); assert.deepEqual(ids.filter((x) => IDS_DO_PLAYER.includes(x)), []);
    const L = prepararLinha(CENA.linha); const pedidos = new Set(); const $ = palco();
    const m = CENA.montar({ $, L, F: L.F, resp: {}, mostrar: (x) => pedidos.add(x) });
    for (let t = 0; t <= L.total; t += 0.5) m.setT(t, null);
    for (const p of m.perguntas) m.setT(p.para, p.id);
    for (const x of pedidos) assert.ok(CENA.html.includes(`id="${x}"`), `${id}: falta #${x}`);
    for (const p of m.perguntas) {
      assert.equal(p.opcoes.filter((o) => o.certo).length, 1, `${id}/${p.id}: uma só certa`);
      assert.ok(p.volta >= p.para && p.para < L.total, `${id}/${p.id}: tempos`);
      for (const o of p.opcoes) assert.ok(CENA.html.includes(`id="${o.el}"`));
    }
    for (const f of L.falas) assert.equal(f.palavras.length, f.texto.split(/\s+/).length, `${id}/${f.id}: legenda`);
  }
});

test('videoaula para na pergunta uma vez só', () => {
  const ps = [{ id: 'a', para: 10 }];
  assert.equal(perguntaNoCaminho(ps, 9.9, 10.1, {})?.id, 'a');
  assert.equal(perguntaNoCaminho(ps, 9.9, 10.1, { a: 'x' }), null);
  assert.equal(perguntaNoCaminho(ps, 11, 11.1, {}), null);
});
