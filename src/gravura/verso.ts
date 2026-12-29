// Verso: duas mãos que saem de nuvens opostas e seguram o mesmo fio. A metade de cima, girada 180°, é a de baixo.
import * as THREE from 'three';
import { Cena, P3, T, V } from './nucleo';
import { disco, estrela, prisma } from './coisas';
import { maoDaNuvem } from './mao';
export function verso() {
  const c = new Cena(); c.vista = { cy: 0, alt: 2.36, fov: 7 }; c.fundo = { a: '#1d2f4c', b: '#1d2f4c', tipo: 'raios', c: '#35568a', centro: [0.5, 0.5], n: 34, forca: 0.75 }; c.alvoSombra.set(0, 0, 0); c.raioSombra = 1.6; c.luz.set(-0.35, 0.55, 0.76).normalize();
  const el = c.grupo([0, 0, -0.32]); // astro central
  estrela(c, [0, 0, -0.04], 0.56, 16, T.acafrao, el, 0.62); estrela(c, [0, 0, 0], 0.40, 8, T.urucum, el, 0.52); disco(c, 0.205, { cor: T.caulim, traco: 'n' }, [0, 0, 0.05], el); disco(c, 0.165, { cor: '#1d2f4c', traco: 'n' }, [0, 0, 0.065], el);
  for (const s of [0, 1]) {
    const g = c.grupo([0, 0, 0]); g.rotation.z = s * Math.PI; const m = maoDaNuvem(c, { em: [-0.225, 0.80, 0.1], de: 'esquerda', esc: 2.35, gesto: 'punho', dir: [0.74, -0.67, 0.02], palma: [0.1, 0.1, 1], pele: s ? T.pele4 : T.pele2, manga: { cor: T.brasil, sombra: '#5d1222' }, barra: T.acafrao, braco: 0.20, nuvem: { esc: 1.05, seed: 5, cor: T.caulim, sombra: '#93a3b8' } }, g);
    void m; for (const [x, y, r] of [[0.40, 0.92, 0.060], [0.18, 1.02, 0.035], [-0.50, 0.33, 0.052], [0.50, 0.42, 0.038], [-0.34, 0.50, 0.026], [0.36, 0.62, 0.024]] as P3[]) estrela(c, [x, y, -0.3], r, r > 0.04 ? 8 : 4, T.acafraoClaro, g, 0.36);
  }
  // o fio: sai de uma mão, dá um nó de quatro voltas no centro e chega à outra
  const P: P3[] = [], N = 120; const ini: P3 = [-0.105, 0.655, 0.16]; for (let i = 0; i <= N; i++) { const t = i / N, a = t * Math.PI * 2; P.push([Math.sin(a * 2) * 0.33, Math.cos(a) * 0.33 * (1 - 0.18 * Math.cos(a * 2)), 0.16 + 0.07 * Math.sin(a * 3)]); }
  c.loft(P, () => [0.0235, 0.0235], { cor: T.urucum, sombra: '#7a2413', traco: 'v', meio: 0.55 }, { rad: 8, seg: 150 });
  for (const s of [1, -1]) c.loft([[ini[0] * s, ini[1] * s, ini[2]], [-0.03 * s, 0.56 * s, 0.17], [0.07 * s, 0.46 * s, 0.16], [0.03 * s, 0.35 * s, 0.17], [0, 0.27 * s, 0.17]], () => [0.0235, 0.0235], { cor: T.urucum, sombra: '#7a2413', traco: 'v', meio: 0.55 }, { rad: 8, seg: 26 });
  void V; void prisma; void THREE; return c;
}
