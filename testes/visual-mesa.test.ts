import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Ritmo } from '../src/palco/ritmo.ts';
import { cascata, entrega, olhar, quina } from '../src/palco/gestos.ts';
import { ALT } from '../src/palco/tipos.ts';

test('automático descarta picos isolados, alivia movimento sustentado e repõe nitidez ao parar', () => {
  const r = new Ritmo();
  for (let i = 0; i < 240; i++) r.observar(i % 5 === 0 ? 85 : 16.7, true);
  assert.equal(r.nivel, 0);
  for (let i = 0; i < 20; i++) r.observar(50, true);
  assert.equal(r.nivel, 2);
  assert.ok(r.pixels(1.5) < 1);
  assert.ok(r.pixels(.75) <= .75);
  r.observar(350, false);
  assert.equal(r.pixels(1.5), 1.5);
  r.observar(1700, true);
  assert.equal(r.nivel, 2);
  for (let i = 0; i < 100; i++) r.observar(16.7, true);
  assert.equal(r.nivel, 1);
  r.reiniciar();
  assert.equal(r.pixels(1.5), 1.5);
});

test('a quina muda a torção no ar e não atravessa o pano ao pousar', () => {
  for (const lado of [-1, 1]) {
    for (let i = 0; i <= 400; i++) {
      const t = i / 400, q = quina(t, lado), g = entrega(t, 0, 0);
      assert.ok(g.altura + 1e-12 >= Math.abs(q.torcao) + ALT/2 * Math.abs(Math.sin(g.inclinacao)));
      if (i === 0 || i === 400) assert.ok(!q.torcao && !q.lateral && !q.longitudinal);
    }
    assert.ok(quina(.25, lado).torcao * quina(.75, lado).torcao < 0);
  }
});

test('cada camada da ponte relaxa após a de baixo, sem saltos ao fim', () => {
  const n = 78, esp = .0042;
  for (let j = 820; j <= 1000; j++) {
    let y = 0;
    for (let i = 0; i < n; i++) {
      const g = cascata(j/1000, i, n, i%2 ? 1 : -1, i >> 1, n/2, esp);
      assert.ok(g.y >= y - 1e-10);
      assert.ok(Math.abs(g.y + g.curva - (i + .5) * esp) < 1e-10);
      y = g.y + esp;
    }
  }
});

test('a câmera da gravura retorna ao desenho original e se move menos nas cartas sóbrias', () => {
  for (const p of [0, 1]) for (const sobria of [true, false]) assert.deepEqual(olhar(p, sobria), [0, 0]);
  for (let i = 1; i < 100; i++) {
    const amplo = Math.hypot(...olhar(i/100, false)), discreto = Math.hypot(...olhar(i/100, true));
    assert.ok(amplo < .18 && discreto < amplo/2);
  }
});
