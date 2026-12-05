import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AULAS } from '../src/data/aulas.js';
import { LABS } from '../src/data/labs/index.js';
import { TIPOS_LAB, estadoLab, labHTML, labClassificar, labSequenciar, labValor, acertosParte, embaralhar } from '../src/logic/lab.js';

test('laboratórios: cada um pertence a uma aula existente e substitui só o aviso "em produção"', () => {
  for (const id of Object.keys(LABS)) {
    const a = AULAS.find((x) => x.id === id);
    assert.ok(a, `${id}: aula inexistente`);
    assert.equal(a.visual, 'lab', `${id}: a aula já tinha visual próprio`);
  }
});

test('laboratórios: estrutura de cada parte e explicação em toda resposta', () => {
  for (const [id, partes] of Object.entries(LABS)) {
    assert.ok(partes.length >= 1);
    partes.forEach((p, i) => {
      const nome = `${id}#${i}`;
      assert.ok(TIPOS_LAB.includes(p.tipo), `${nome}: tipo`);
      assert.ok(p.titulo.length > 5 && p.instrucao.length > 15, `${nome}: título/instrução`);
      if (p.tipo === 'classificar') {
        const ks = p.categorias.map(([k]) => k);
        assert.ok(ks.length >= 2 && p.itens.length >= 4, `${nome}: categorias/itens`);
        for (const [t, k, pq] of p.itens) { assert.ok(ks.includes(k), `${nome}: ${t}`); assert.ok(pq.length > 8, `${nome}: porquê de ${t}`); }
        assert.ok(new Set(p.itens.map(([, k]) => k)).size >= 2, `${nome}: todas as respostas na mesma categoria`);
      } else if (p.tipo === 'ordenar') {
        assert.ok(p.passos.length >= 3, `${nome}: passos`);
      } else {
        const est = estadoLab(partes);
        const linhas = p.calc(est.vals[i]);
        assert.ok(Array.isArray(linhas) && linhas.length >= 2 && linhas.every((l) => typeof l === 'string' && !/NaN|undefined|Infinity/.test(l)), `${nome}: cálculo inicial`);
        for (const c of p.campos) { assert.equal(c.length, 6, `${nome}: campo ${c[0]}`); assert.ok(c[2] >= c[3] && c[2] <= c[4], `${nome}: valor inicial fora do intervalo em ${c[0]}`); }
        if (p.desafios?.length) assert.ok(p.desafios.some(([, f]) => !f(est.vals[i])), `${nome}: todos os desafios já cumpridos no início`);
      }
    });
  }
});

test('laboratórios: renderização e interações básicas', () => {
  for (const a of AULAS.filter((x) => x.visual === 'lab')) {
    const est = estadoLab(a.lab);
    const html = labHTML(a, est);
    assert.ok(html.includes('Exercício interativo') && !/undefined|NaN/.test(html), `${a.id}: render`);
    a.lab.forEach((p, i) => {
      if (p.tipo === 'classificar') { p.itens.forEach(([, k], j) => labClassificar(est, i, j, k)); assert.equal(acertosParte(p, est, i).feitos, p.itens.length); }
      if (p.tipo === 'ordenar') { p.passos.forEach((_, x) => labSequenciar(est, i, x, p.passos.length)); assert.equal(acertosParte(p, est, i).feitos, 1); }
      if (p.tipo === 'calcular') { const [k, , , min] = p.campos[0]; assert.ok(labValor(est, p, i, k, String(min - 1000))); assert.equal(est.vals[i][k], min, 'valor limitado ao mínimo'); assert.equal(labValor(est, p, i, k, 'abc'), false); }
    });
  }
  assert.notDeepEqual(embaralhar(4, 'x'), [0, 1, 2, 3]);
});
