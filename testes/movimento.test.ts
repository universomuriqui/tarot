import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cascata, entrega, sobremao } from '../src/palco/gestos.ts';
import { ALT, LARG } from '../src/palco/tipos.ts';

test('cascata separa metades contíguas e recompõe todas as camadas sem afundar as bordas', () => {
  for (const n of [2, 39, 77, 78]) {
    const esquerda = Math.ceil(n / 2), esp = .0042;
    for (let i = 0; i < n; i++) {
      const lado = i % 2 ? 1 : -1, fila = Math.floor(i / 2);
      for (let j = 0; j <= 500; j++) {
        const g = cascata(j / 500, i, n, lado, fila, esquerda, esp);
        const baixo = g.y - LARG / 2 * Math.abs(Math.sin(g.inclinacao)) + Math.min(0, g.curva);
        assert.ok(baixo >= esp / 2 - 1e-10);
        if (j === 0) assert.equal(g.y, (fila + (lado > 0 ? esquerda : 0) + .5) * esp);
        if (j === 500) {
          assert.equal(g.y, (i + .5) * esp);
          assert.ok(Math.abs(g.x) < 1e-10);
        }
      }
    }
  }
});

test('sobremão retém os blocos de cima até liberar os de baixo', () => {
  for (let j = 0; j <= 500; j++) {
    let h = 0;
    for (let i = 0; i < 6; i++) {
      const g = sobremao(j / 500, i);
      assert.ok(g.altura >= h && g.altura >= Math.abs(Math.sin(g.inclinacao)) * LARG / 2);
      if (!j || j === 500) assert.equal(g.altura, 0);
      h = g.altura;
    }
  }
});

test('entrega termina rente ao pano com deslizamento máximo de 3,8 mm', () => {
  for (const dist of [0, .2, 1, 5, 12]) {
    let x = 0;
    for (let j = 0; j <= 200; j++) {
      const g = entrega(Math.min(j / 100, 1), Math.max(0, j / 100 - 1), dist);
      assert.ok(g.avanco >= x && g.curva >= 0);
      assert.ok(g.altura >= ALT / 2 * Math.abs(Math.sin(g.inclinacao)));
      if (j >= 100) assert.ok((1 - g.avanco) * dist <= .038001 && g.altura === 0);
      x = g.avanco;
    }
    assert.equal(x, 1);
    assert.equal(entrega(1, 1, dist).curva, 0);
  }
});
