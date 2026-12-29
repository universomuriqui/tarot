// Mão que sai da nuvem (quatro Ases e o Quatro de Copas).
import * as THREE from 'three';
import { Cena, P3, T, TintaOp, V, novoId } from './nucleo';
import { maoGeo, Gesto } from './figura';
import { nuvem } from './coisas';

export interface MaoNuvemOp {
  em: P3; de?: 'direita' | 'esquerda'; esc?: number; gesto?: Gesto; dir?: P3; palma?: P3; canhota?: boolean; pele?: string; manga?: TintaOp; barra?: string; braco?: number; nuvem?: { esc?: number; seed?: number; cor?: string; sombra?: string } | null;
}
/** `em` é o punho (pulso). `segura` devolve o ponto e o eixo onde encaixa uma haste (gesto punho) ou a palma (plana/concha). */
export function maoDaNuvem(c: Cena, o: MaoNuvemOp, pai?: THREE.Object3D) {
  const sx = o.de === 'esquerda' ? 1 : -1, g = c.grupo(o.em, 0, o.esc ?? 3, pai), ges = o.gesto ?? 'punho', lado = (o.canhota ?? o.de === 'esquerda') ? -1 : 1;
  const Y = V(o.dir ?? [sx, 0, 0]).normalize(), Z = V(o.palma ?? [0, 0, 1]); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); const X = new THREE.Vector3().crossVectors(Y, Z);
  const m = c.malha(maoGeo(ges, lado as 1 | -1, 10), { cor: o.pele ?? T.pele1, id: novoId(), forca: 0.6, meio: 0.5, traco: 'n' }, g); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
  const L = o.braco ?? 0.34, p = (k: number, q = 0): P3 => [Y.x * k + (k < 0 ? -sx * 0 : 0), Y.y * k + q, Y.z * k], mg = o.manga ?? { cor: T.caulim, sombra: '#a9b1bd' };
  c.loft([p(0.012), p(-0.05), p(-L)], [[0.026, 0.022], [0.031, 0.027], [0.044, 0.040]], { cor: o.pele ?? T.pele1, forca: 0.6, meio: 0.5, traco: 'v' }, { rad: 16, seg: 14 }, g);
  c.loft([p(-0.062), p(-0.07), p(-L * 0.6, -0.012), p(-L * 1.15, -0.02)], [[0.050, 0.046], [0.058, 0.054], [0.072, 0.074], [0.094, 0.10]], { traco: 'u', ...mg }, { rad: 26, seg: 20, prof: (a: number, v: number) => 1 + 0.05 * v * Math.sin(a * 7) } as any, g);
  c.loft([p(-0.060), p(-0.082)], [[0.060, 0.056], [0.061, 0.057]], { cor: o.barra ?? T.acafrao, traco: 'n' }, { rad: 26, seg: 3 }, g);
  const nv = o.nuvem === null ? null : nuvem(c, [Y.x * -L * 1.02, Y.y * -L - 0.02, 0.02], (o.nuvem?.esc ?? 1) * 0.30, { seed: o.nuvem?.seed ?? 3, cor: o.nuvem?.cor ?? T.pedraClara, m: { sombra: o.nuvem?.sombra ?? '#8494a4' } } as any, g);
  const k = ges === 'punho' ? [0.070, 0.024] : [0.066, 0.016]; const ponto = Y.clone().multiplyScalar(k[0]).addScaledVector(Z, k[1]).multiplyScalar(o.esc ?? 3);
  return Object.assign(g, { mao: m, nuvem: nv, segura: { em: [o.em[0] + ponto.x, o.em[1] + ponto.y, o.em[2] + ponto.z] as P3, desloca: [ponto.x, ponto.y, ponto.z] as P3, eixo: [X.x * lado, X.y * lado, X.z * lado] as P3 } });
}
