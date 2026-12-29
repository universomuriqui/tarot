// prova dos animais da biblioteca
import * as THREE from 'three';
import { Prensa } from '../src/gravura/prensa';
import { Cena, T } from '../src/gravura/nucleo';
import { chao } from '../src/gravura/coisas';
import { Cavalo, manta, fera, ave, peixe, coelho, serpente } from '../src/gravura/bichos';
import { maoDaNuvem } from '../src/gravura/mao';
import { bastao, espada, ouro, taca, deitar } from '../src/gravura/coisas';
import { figura } from '../src/gravura/figura';
const W = 460, H = 400, cenas: ((c: Cena) => void)[] = [
  (c) => { c.vista = { cy: 1.05, alt: 2.7, inclina: 4 }; chao(c, { cor: T.folhaClara }); const k = new Cavalo(c, { cor: T.caulim, pose: 'passo', em: [-0.1, 0, 0] }); figura(c, { em: [0, 0, 0], gira: 90, pose: { quadril: [0, 1.60, 0] } }).g.visible = false; void k; },
  (c) => { c.vista = { cy: 1.15, alt: 2.9, inclina: 4 }; chao(c, { cor: T.areia }); const k = new Cavalo(c, { cor: T.barroClaro, pose: 'galope' }); manta(c, k, { cor: T.urucum }); },
  (c) => { c.vista = { cy: 1.25, alt: 3.1, inclina: 4 }; chao(c, { cor: T.areia }); new Cavalo(c, { cor: '#3a3b46', pose: 'empina', gira: 180 }); },
  (c) => { c.vista = { cy: 0.45, alt: 1.25, inclina: 8 }; chao(c, { cor: T.folhaClara }); fera(c, 'cao', { em: [-0.45, 0, 0], pose: 'uiva' }); fera(c, 'lobo', { em: [0.45, 0, 0], gira: 180, pose: 'uiva', cor: T.pedra }); },
  (c) => { c.vista = { cy: 0.45, alt: 1.25, inclina: 8 }; chao(c, { cor: T.folhaClara }); fera(c, 'galgo', { em: [-0.4, 0, 0], pose: 'pe', cor: T.caulim }); fera(c, 'cao', { em: [0.5, 0, 0], gira: 180, pose: 'salta', cor: T.caulim }); },
  (c) => { c.vista = { cy: 0.42, alt: 1.15, inclina: 8 }; chao(c, { cor: T.folhaClara }); fera(c, 'gato', { em: [-0.35, 0, 0], pose: 'senta', cor: '#33323c' }); fera(c, 'leao', { em: [0.42, 0, 0], gira: 200, pose: 'pe', esc: 0.7 }); },
  (c) => { c.vista = { cy: 0.45, alt: 1.0, inclina: 3 }; ave(c, { em: [-0.35, 0.65, 0], pose: 'voa' }); ave(c, { em: [0.32, 0.6, 0], pose: 'pousa', cor: T.anil }); ave(c, { em: [0, 0.25, 0], pose: 'desce' }); peixe(c, { em: [-0.4, 0.2, 0] }); },
  (c) => { c.vista = { cy: 0.2, alt: 0.6, inclina: 8 }; chao(c, { cor: T.folhaClara }); coelho(c, { em: [-0.15, 0, 0] }); serpente(c, [[0.35, 0.3, 0], [0.25, 0.25, 0.05], [0.3, 0.15, 0], [0.2, 0.05, 0.05], [0.35, 0.02, 0]], 0.02); peixe(c, { em: [0.05, 0.42, 0] }); },
  (c) => { c.vista = { cy: 1, alt: 2.2 }; const m = maoDaNuvem(c, { em: [0.35, 1, 0], esc: 3.2 }); const b = bastao(c, 1.8); deitar(b, [m.segura.em[0], 0.2, m.segura.em[2]], [m.segura.em[0], 1, m.segura.em[2]]); },
  (c) => { c.vista = { cy: 1, alt: 2.2 }; const m = maoDaNuvem(c, { em: [0.35, 0.8, 0], esc: 3.2, gesto: 'plana', palma: [0, 1, 0.15] }); const t = taca(c, m.segura.em, 1.6); void t; },
  (c) => { c.vista = { cy: 1, alt: 2.2 }; const m = maoDaNuvem(c, { em: [-0.35, 1, 0], esc: 3.2, de: 'esquerda', pele: T.pele4 }); const b = espada(c, 1.3); b.position.set(...m.segura.em); b.rotation.z = 0; },
  (c) => { c.vista = { cy: 1, alt: 2.2 }; const m = maoDaNuvem(c, { em: [-0.35, 0.8, 0], esc: 3.2, de: 'esquerda', gesto: 'concha', palma: [0, 0.9, 0.4], pele: T.pele3 }); const o = ouro(c, 0.3); o.position.set(m.segura.em[0], m.segura.em[1] + 0.3, m.segura.em[2]); },
];
const cv = document.createElement('canvas'); cv.width = W * 4; cv.height = H * 3; document.body.append(cv); const x = cv.getContext('2d')!; const r = new THREE.WebGLRenderer({ preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W, H); const pr = new Prensa(r);
const so = new URLSearchParams(location.search).get('de'); cenas.forEach((f, i) => { if (so && i < +so) return; const c = new Cena(); try { f(c); c.ir(1); pr.imprimir(c, null, W, H, { ss: 2 }); x.drawImage(r.domElement, (i % 4) * W, Math.floor(i / 4) * H); } catch (e) { console.error(i, String((e as Error).stack).slice(0, 600)); } }); document.title = 'pronto';
