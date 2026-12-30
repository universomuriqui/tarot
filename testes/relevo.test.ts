import { test } from 'node:test';
import assert from 'node:assert/strict';
import { relevo } from '../src/palco/gestos.ts';

test('a luz da gravura volta ao repouso sem salto e respeita o tom da carta', () => {
  for (const p of [-1, 0, 1, 2]) for (const sobria of [true, false])
    assert.deepEqual(relevo(p, sobria), { vida: 0, rumo: 0 });
  for (let i = 1; i <= 1000; i++) {
    const p = i / 1000, a = relevo(p, false), b = relevo(p, true), anterior = relevo(p - .001, false);
    assert.ok(a.vida >= 0 && a.vida <= .85 && Math.abs(a.rumo) <= .39);
    assert.ok(b.vida <= .4 * a.vida && Math.abs(b.rumo) <= .4 * Math.abs(a.rumo));
    assert.ok(Math.abs(a.vida - anterior.vida) < .003 && Math.abs(a.rumo - anterior.rumo) < .002);
  }
  assert.ok(relevo(.4, false).rumo > .35 && relevo(.81, false).rumo < -.1);
});
