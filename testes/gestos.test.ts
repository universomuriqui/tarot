import { test } from 'node:test';
import assert from 'node:assert/strict';
import { corte, virada } from '../src/palco/gestos.ts';
import { LARG, ALT } from '../src/palco/tipos.ts';

test('corte mantém as pilhas apartadas, inclusive ao retirar uma única carta', () => {
  for (const n of [2, 39, 77, 78]) for (let k = 1; k < n; k++) {
    const base = (n - k) * .0042, topo = k * .0042;
    for (let i = 0; i <= 1000; i++) {
      const g = corte(i / 1000, base, topo);
      // Margem lateral para o desalinhamento das cartas no maço.
      if (g.xTopo - g.xBase > LARG + .025) continue;
      const fundo = base + g.yTopo;
      assert.ok(fundo - Math.abs(g.inclinacao) * LARG / 2 >= base + g.yBase ||
        fundo + topo <= g.yBase + 1e-12);
    }
    const fim = corte(1, base, topo);
    assert.equal(fim.xTopo, 0);
    assert.equal(fim.xBase, 0);
    assert.ok(Math.abs(fim.yTopo + base) < 1e-12 && Math.abs(fim.yBase - topo) < 1e-12);
  }
});

test('virada mantém folga para os cantos e flexão contínua ao trocar de face', () => {
  let anterior = 0;
  for (let i = 0; i <= 1000; i++) {
    const g = virada(i / 1000);
    const queda = LARG / 2 * Math.abs(Math.sin(g.tomba)) + ALT / 2 * Math.sin(g.inc);
    assert.ok(g.altura + 1e-12 >= queda);
    const flexao = Math.sign(Math.cos(g.tomba)) * g.curva;
    assert.ok(Math.abs(flexao - anterior) < .001);
    anterior = flexao;
  }
  assert.equal(virada(0).tomba, Math.PI);
  assert.deepEqual(virada(1), { tomba: 0, altura: 0, curva: 0, inc: 0 });
});
