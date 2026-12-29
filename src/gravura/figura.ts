// Figura humana articulada. Convenções: a figura olha para +z; o lado direito DELA é −x (esquerda de quem vê).
// "D" = lado direito da figura, "E" = lado esquerdo da figura.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Cena, Grade, loftar, V, P3, TintaOp, tinta, T, TAU, clamp, mix, suave, ruido, desenhar, novoId, Raio } from './nucleo';

const R = Math.PI / 180;
export type Gesto = 'punho' | 'aberta' | 'relax' | 'bencao' | 'aponta' | 'concha' | 'prece' | 'pinca' | 'plana';
export interface Mao { em?: P3; eixo?: P3; dir?: P3; palma?: P3; gesto?: Gesto; polo?: P3; solta?: boolean }
export interface Pose {
  quadril?: P3; inclina?: [number, number]; curva?: number; gira?: number; cabeca?: [number, number, number]; pescoco?: P3;
  D?: Mao; E?: Mao; pes?: { D?: P3; E?: P3; gD?: number; gE?: number; pD?: number; pE?: number }; joelhos?: { D?: P3; E?: P3 };
}
export interface Rosto { olhar?: [number, number]; palpebra?: number; sobr?: number; boca?: number; aberta?: number; idade?: number; labio?: string; venda?: boolean; olho?: string; forca?: number; tinta?: string; bochecha?: number }
export interface Cabelo { cor: string; tipo?: 'curto' | 'longo' | 'cacheado' | 'preso' | 'ralo' | 'solto' | 'nenhum'; testa?: number; lado?: number; baixo?: number; nuca?: number; vol?: number; mechas?: number; comp?: number; vento?: number }
export interface Traje {
  tunica?: TintaOp; manga?: TintaOp | null; mangaTipo?: 'justa' | 'larga' | 'bufante' | 'curta' | 'sino'; punho?: TintaOp; gola?: TintaOp | null; saia?: TintaOp & { comp?: number; roda?: number; pregas?: number; fundo?: number };
  sobre?: TintaOp & { comp?: number; roda?: number; arco?: [number, number]; pregas?: number }; calca?: TintaOp; bota?: TintaOp | null; botaAlt?: number; cinto?: TintaOp | null; capa?: TintaOp & { comp?: number; larg?: [number, number]; arco?: [number, number]; tras?: number; pregas?: number; sobe?: number }; forro?: string;
  ombreira?: TintaOp; armadura?: boolean; luva?: TintaOp; busto?: number; barba?: { cor: string; comp?: number; larg?: number; bigode?: boolean }; faixa?: TintaOp;
}
export interface FigOp { em?: P3; gira?: number; esc?: number; pele?: string; sexo?: 'f' | 'm'; idade?: 'crianca' | 'adulto' | 'velho'; corpo?: number; cab?: number; traje?: Traje; rosto?: Rosto; cabelo?: Cabelo | null; pose?: Pose; maos?: number; deitada?: boolean }

/* ---------- rosto ---------- */
const FA = 1.5;
const azim = (u: number) => { const s = u * 2 - 1; return Math.PI * Math.sign(s) * Math.pow(Math.abs(s), FA); };
const gau = (x: number, s: number) => Math.exp(-(x * x) / (s * s));
/** superfície da cabeça: a = azimute (0 = frente), y = −1..1 */
export function cranio(a: number, y: number, o: THREE.Vector3, f = 0.5) {
  const s = Math.sqrt(Math.max(0, 1 - y * y)), sa = Math.sin(a), ca = Math.cos(a), k = clamp((-y - 0.05) / 0.95), q = Math.pow(s, 0.86);
  let x = 0.075 * sa * q * (1 - (0.30 + 0.08 * f) * k * k * 1.15), z = (ca > 0 ? 0.088 : 0.1) * ca * q; if (ca < 0) z *= 1 - 0.45 * k; else z += 0.012 * k * ca;
  if (ca > 0) {
    const px = x, fr = ca * ca;
    z += 0.004 * gau(y - 0.17, 0.09) * gau(Math.abs(px) - 0.028, 0.026) * fr; z -= 0.0085 * gau(y - 0.03, 0.10) * gau(Math.abs(px) - 0.031, 0.017) * fr;
    const t = (0.10 - y) / 0.36; if (t > 0 && t < 1.12) z += 0.026 * (t < 0.92 ? Math.pow(t / 0.92, 1.25) : Math.max(0, 1 - (t - 0.92) / 0.2)) * gau(px, 0.0085 + 0.006 * clamp(t)) * fr;
    z += 0.005 * gau(y + 0.47, 0.07) * gau(px, 0.022) * fr; z -= 0.004 * gau(y + 0.60, 0.05) * gau(px, 0.03) * fr; z += 0.007 * gau(y + 0.82, 0.12) * gau(px, 0.03) * fr;
  }
  return o.set(x, 0.113 * y, z);
}
export function pintarRosto(c: CanvasRenderingContext2D, W: number, H: number, r: Rosto, pele: string) {
  c.clearRect(0, 0, W, H); const s = W / 512, tk = (r.forca ?? 1) * s, ink = r.tinta ?? T.jenipapo; c.lineCap = 'round'; c.lineJoin = 'round';
  const X = (m: number) => (256 + m) * s, Y = (y: number) => (256 - y * 256) * s; const L = (w: number, col = ink) => { c.strokeStyle = col; c.lineWidth = w * tk; };
  const id = r.idade ?? 0.2, ol = r.olhar ?? [0, 0], pa = r.palpebra ?? 0.8, sb = r.sobr ?? 0, bo = r.boca ?? 0.1, ab = r.aberta ?? 0;
  if ((r.bochecha ?? 0.6) > 0) for (const k of [-1, 1]) { const g = c.createRadialGradient(X(k * 92), Y(-0.2), 0, X(k * 92), Y(-0.2), 50 * s); g.addColorStop(0, `rgba(196,70,50,${0.34 * (r.bochecha ?? 0.6)})`); g.addColorStop(1, 'rgba(196,70,50,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  // nariz
  L(8); c.beginPath(); c.moveTo(X(20), Y(0.12)); c.quadraticCurveTo(X(13), Y(-0.02), X(24), Y(-0.17)); c.quadraticCurveTo(X(26), Y(-0.235), X(6), Y(-0.235)); c.stroke(); L(9); c.beginPath(); c.moveTo(X(-18), Y(-0.215)); c.lineTo(X(-9), Y(-0.225)); c.stroke();
  // boca
  c.fillStyle = r.labio ?? '#a63a35'; const my = -0.46, cu = bo * 0.055; c.beginPath(); c.moveTo(X(-46), Y(my + cu)); c.quadraticCurveTo(X(-16), Y(my + 0.045), X(0), Y(my + 0.02)); c.quadraticCurveTo(X(16), Y(my + 0.045), X(46), Y(my + cu)); c.quadraticCurveTo(X(0), Y(my - 0.10 - ab * 0.16), X(-46), Y(my + cu)); c.fill();
  if (ab > 0.05) { c.fillStyle = ink; c.beginPath(); c.ellipse(X(0), Y(my - 0.03 - ab * 0.03), 26 * s, (6 + 20 * ab) * s, 0, 0, TAU); c.fill(); }
  L(8.5); c.beginPath(); c.moveTo(X(-50), Y(my + cu * 1.1)); c.quadraticCurveTo(X(0), Y(my - 0.02 - cu * 0.9), X(50), Y(my + cu * 1.1)); c.stroke(); L(5.5); c.beginPath(); c.moveTo(X(-16), Y(my - 0.13 - ab * 0.15)); c.quadraticCurveTo(X(0), Y(my - 0.15 - ab * 0.15), X(16), Y(my - 0.13 - ab * 0.15)); c.stroke();
  for (const k of [-1, 1]) {
    const ex = k * 74, ey = 0.05, w = 38;
    // sobrancelha: sb>0 severa (desce ao centro), sb<0 aflita (sobe ao centro)
    L(11 + 3 * (r.sobr ? Math.abs(sb) : 0)); c.beginPath(); c.moveTo(X(k * 30), Y(0.215 - sb * 0.055)); c.quadraticCurveTo(X(k * 70), Y(0.30 - sb * 0.01), X(k * 118), Y(0.205 + sb * 0.03)); c.stroke();
    if (r.venda) continue;
    const top = 0.115 * pa, bot = 0.062 * Math.min(1, pa * 1.3);
    if (pa > 0.12) {
      const olho = new Path2D(); olho.moveTo(X(ex - w * 1), Y(ey)); olho.quadraticCurveTo(X(ex - k * 4), Y(ey + top * 1.25), X(ex + w), Y(ey)); olho.quadraticCurveTo(X(ex), Y(ey - bot * 1.25), X(ex - w), Y(ey)); c.fillStyle = '#f6efe2'; c.fill(olho);
      c.save(); c.clip(olho); c.fillStyle = r.olho ?? ink; const ix = ex + ol[0] * 22, iy = ey + 0.022 * pa + ol[1] * 0.05; c.beginPath(); c.ellipse(X(ix), Y(iy), 15.5 * s, 17 * s, 0, 0, TAU); c.fill(); c.fillStyle = ink; c.beginPath(); c.arc(X(ix), Y(iy), 10 * s, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(X(ix - 5), Y(iy + 0.026), 4 * s, 0, TAU); c.fill(); c.restore();
      L(11.5); c.beginPath(); c.moveTo(X(ex - w - (k < 0 ? 7 : 0)), Y(ey - (k < 0 ? 0.02 : 0.005))); c.quadraticCurveTo(X(ex - k * 4), Y(ey + top * 1.3), X(ex + w + (k > 0 ? 7 : 0)), Y(ey - (k > 0 ? 0.02 : 0.005))); c.stroke();
      L(4.5); c.beginPath(); c.moveTo(X(ex - w * 0.6), Y(ey - bot * 0.8)); c.quadraticCurveTo(X(ex), Y(ey - bot * 1.35), X(ex + w * 0.7), Y(ey - bot * 0.7)); c.stroke();
    } else { L(11); c.beginPath(); c.moveTo(X(ex - w), Y(ey - 0.01)); c.quadraticCurveTo(X(ex), Y(ey - 0.075), X(ex + w), Y(ey - 0.01)); c.stroke(); L(4.5); for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(X(ex + i * 16), Y(ey - 0.045)); c.lineTo(X(ex + i * 21), Y(ey - 0.085)); c.stroke(); } }
    if (id > 0.45) { L(5); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(X(k * 118), Y(0.05 - i * 0.035)); c.lineTo(X(k * 142), Y(0.085 - i * 0.075)); c.stroke(); } c.beginPath(); c.moveTo(X(k * 34), Y(-0.2)); c.quadraticCurveTo(X(k * 62), Y(-0.31), X(k * 62), Y(-0.45)); c.stroke(); c.beginPath(); c.moveTo(X(k * 44), Y(-0.05)); c.quadraticCurveTo(X(k * 74), Y(-0.10), X(k * 104), Y(-0.05)); c.stroke(); }
  }
  if (id > 0.45) { L(5); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(X(-60 + i * 7), Y(0.40 + i * 0.07)); c.quadraticCurveTo(X(0), Y(0.43 + i * 0.07), X(60 - i * 7), Y(0.40 + i * 0.07)); c.stroke(); } }
}

/* ---------- mãos ---------- */
const G: Record<Gesto, { f: number[][]; p: [number, number, number]; ab: number }> = {
  punho: { f: [[78, 88, 55], [80, 90, 55], [82, 90, 55], [84, 90, 55]], p: [62, 48, 40], ab: 0 }, aberta: { f: [[4, 6, 4], [2, 5, 4], [4, 6, 4], [7, 8, 5]], p: [-8, 6, 6], ab: 9 }, relax: { f: [[16, 20, 12], [22, 26, 14], [28, 30, 16], [34, 34, 18]], p: [14, 14, 10], ab: 3 },
  bencao: { f: [[4, 4, 2], [3, 4, 2], [78, 92, 50], [82, 92, 50]], p: [38, 30, 20], ab: 2 }, aponta: { f: [[3, 4, 2], [76, 88, 50], [80, 90, 50], [84, 90, 50]], p: [44, 40, 30], ab: 0 }, concha: { f: [[34, 44, 24], [38, 46, 24], [42, 48, 24], [46, 50, 24]], p: [30, 26, 16], ab: 6 },
  prece: { f: [[2, 2, 2], [1, 2, 2], [2, 2, 2], [4, 3, 2]], p: [2, 4, 4], ab: 0 }, pinca: { f: [[46, 52, 24], [44, 50, 22], [40, 42, 20], [36, 38, 18]], p: [42, 26, 10], ab: 3 }, plana: { f: [[10, 8, 4], [8, 8, 4], [10, 8, 4], [14, 10, 6]], p: [-4, 10, 8], ab: 5 },
};
const cacheMao = new Map<string, THREE.BufferGeometry>();
export function maoGeo(g: Gesto, lado: 1 | -1, fino = 7) { // lado: +1 mão direita da figura (polegar em +X)
  const key = g + lado + fino; const c0 = cacheMao.get(key); if (c0) return c0.clone(); const d = G[g], gs: THREE.BufferGeometry[] = [];
  const pal = new Grade(12, 8, true); loftar(pal, [V(0, -0.012, 0), V(0, 0.03, 0.002), V(0, 0.066, 0), V(0, 0.094, 0)], [[0.021, 0.017], [0.034, 0.018], [0.041, 0.0155], [0.036, 0.011]], { pontas: [0, 0.12], frente: V(0, 0, 1) }); gs.push(pal);
  const comp = [0.076, 0.084, 0.078, 0.061], bx = [0.029, 0.0098, -0.0098, -0.028], by = [0.084, 0.088, 0.085, 0.078], ra = [0.0098, 0.0102, 0.0096, 0.0084];
  for (let i = 0; i < 4; i++) { let a = 0; const p = V(bx[i] * lado, by[i], 0.001), P = [p.clone()], sp = Math.sin((1.5 - i) * d.ab * R) * lado; const s = [0.46, 0.31, 0.25]; for (let k = 0; k < 3; k++) { a += d.f[i][k] * R; p.add(V(sp * Math.cos(a), Math.cos(a), Math.sin(a)).multiplyScalar(comp[i] * s[k])); P.push(p.clone()); }
    const gg = new Grade(fino, 9, true); loftar(gg, P, [ra[i] * 1.06, ra[i], ra[i] * 0.98, ra[i] * 0.86], { pontas: [0, 0.14], frente: V(0, 0, 1), canto: 0.3 }); gs.push(gg); }
  { let a = 0; const p = V(0.024 * lado, 0.02, 0.006), P = [p.clone()], s = [0.034, 0.032, 0.026]; const abre = clamp(1 - d.p[0] / 70, 0.12, 1); for (let k = 0; k < 3; k++) { a += d.p[k] * R; p.add(V((Math.sin(0.82 * abre) - (k ? 0.45 * (1 - abre) * k : 0)) * lado, Math.cos(0.72 * abre), Math.max(0, Math.sin(a)) * 0.95 + (1 - abre) * 0.35).normalize().multiplyScalar(s[k])); P.push(p.clone()); }
    const gg = new Grade(fino, 8, true); loftar(gg, P, [0.0145, 0.0125, 0.0112, 0.0094], { pontas: [0, 0.16], frente: V(0, 0, 1), canto: 0.3 }); gs.push(gg); }
  const m = mergeGeometries(gs.map((x) => { const y = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'uv', 'uvm']) y.setAttribute(n, x.getAttribute(n)); y.setIndex(x.getIndex()); return y; }))!; cacheMao.set(key, m); return m.clone();
}

/* ---------- figura ---------- */
export class Figura {
  g: THREE.Group; cab: THREE.Group; j: Record<string, THREE.Vector3> = {}; p: Pose = {}; maos: Record<string, THREE.Group> = {}; gestos: Record<string, string> = {}; m: Record<string, THREE.Mesh> = {}; gr: Record<string, Grade> = {}; rosto: Rosto; texR?: THREE.CanvasTexture; k: number; f: boolean; idade: string; tr: Traje; pele: TintaOp; idPele = novoId(); vento = 0; fase = 0; matPele: THREE.Material; mechas: { m: any; a: number; L: number; on: number; i: number; ve: number }[] = [];
  constructor(public c: Cena, public o: FigOp = {}) {
    this.f = o.sexo === 'f'; this.idade = o.idade ?? 'adulto'; this.k = o.corpo ?? 1; this.tr = o.traje ?? {}; this.rosto = o.rosto ?? {};
    this.g = c.grupo(o.em ?? [0, 0, 0], (o.gira ?? 0) * R, (o.esc ?? 1)); this.pele = { cor: o.pele ?? T.pele1, id: this.idPele, forca: 0.55, meio: 0.56 }; this.matPele = tinta(this.pele);
    this.cab = new THREE.Group(); this.g.add(this.cab); this.montarCabeca(); this.pose(o.pose ?? {});
  }
  private mesh(n: string, nu: number, nv: number, t: TintaOp | THREE.Material, fechada = true) { if (!this.gr[n]) { this.gr[n] = new Grade(nu, nv, fechada); this.m[n] = this.c.malha(this.gr[n], t, this.g); } return this.gr[n]; }
  private montarCabeca() {
    const o = this.o, ck = (o.cab ?? 1.12) * (this.idade === 'crianca' ? 1.16 : 1); this.cab.scale.setScalar(ck);
    const g = new Grade(44, 34, true); const f = this.f ? 0.9 : 0.2; g.preencher((u, v, q) => { cranio(azim(u), -Math.cos(v * Math.PI), q, f); });
    for (let j = 0; j <= g.nv; j++) for (let i = 0; i <= g.nu; i++) { const q = (j * (g.nu + 1) + i) * 2; g.uvn[q] = 0.5 + azim(i / g.nu) / Math.PI; g.uvn[q + 1] = (1 - Math.cos((j / g.nv) * Math.PI)) / 2; }
    this.texR = desenhar(512, 512, (x, w, h) => pintarRosto(x, w, h, this.rosto, o.pele ?? T.pele1)); this.m.cabeca = this.c.malha(g, { ...this.pele, mapa: this.texR, meio: 0.62, forca: 0.4 }, this.cab);
    for (const s of [-1, 1]) { const e = new THREE.SphereGeometry(0.02, 10, 8); const me = this.c.malha(e, this.matPele, this.cab); me.scale.set(0.42, 1.05, 0.72); me.position.set(s * 0.0745, -0.004, -0.008); me.rotation.y = s * 0.35; }
    if (o.cabelo !== null) this.montarCabelo(o.cabelo ?? { cor: T.barro }); const b = this.tr.barba; if (b) this.montarBarba(b);
  }
  expressar(r: Partial<Rosto>) { const n = { ...this.rosto, ...r }; if (JSON.stringify(n) === JSON.stringify(this.rosto)) return; this.rosto = n; const x = (this.texR as any).ctx as CanvasRenderingContext2D; pintarRosto(x, 512, 512, n, this.o.pele ?? T.pele1); this.texR!.needsUpdate = true; }
  private montarCabelo(h: Cabelo) {
    if (h.tipo === 'nenhum') return; const tp = h.tipo ?? 'curto', testa = h.testa ?? 0.56, lado = h.lado ?? (tp === 'curto' ? 1.12 : 1.0), baixo = h.baixo ?? (tp === 'curto' || tp === 'cacheado' ? -0.12 : -0.7), nuca = h.nuca ?? -0.62, vol = h.vol ?? (tp === 'cacheado' ? 0.026 : 0.014), cac = tp === 'cacheado' ? 1 : 0;
    const mat = tinta({ cor: h.cor, traco: 'u', forca: 1, meio: 0.36, passo: 6, id: novoId() }); const g = new Grade(56, 30, true);
    g.preencher((u, v, q) => { const a = azim(u), y = -Math.cos(v * Math.PI), aa = Math.abs(a); cranio(a, y, q, 0.4); const lim = lado + 0.25 * suave(0.1, -0.6, y) * (baixo > -0.4 ? 2.4 : 0) - 0.55 * suave(testa - 0.35, testa + 0.02, y); let k = Math.max(suave(testa - 0.05, testa + 0.09, y + 0.05 * Math.sin(a * 9)), suave(lim, lim + 0.16, aa)); const bx = mix(baixo, nuca, suave(1.3, 2.2, aa)); k *= suave(bx - 0.12, bx + 0.04, y + 0.05 * Math.sin(a * 13)); const n = cac ? 0.012 * (Math.abs(Math.sin(a * 7 + y * 4)) + Math.abs(Math.sin(y * 13 + a * 3))) : 0.0035 * Math.sin(a * 17 + y * 3); const l = q.length() || 1; q.multiplyScalar(1 + (mix(-0.012, vol + n, k)) / l); if (tp === 'ralo') q.multiplyScalar(y > 0.55 ? 0.93 : 1); });
    this.c.malha(g, mat, this.cab);
    if (tp === 'longo' || tp === 'solto') { const n = h.mechas ?? 9, L = h.comp ?? 0.34; for (let i = 0; i < n; i++) { const a = mix(1.02, TAU - 1.02, i / (n - 1)), sa = Math.sin(a), ca = Math.cos(a), r = 0.082, on = 0.018 * Math.sin(i * 2.3), ve = (h.vento ?? 0); const m = this.c.loft([[0, 0, 0], [0, -0.1, 0], [0, -0.2, 0], [0, -0.3, 0]], [[0.024, 0.014], [0.028, 0.017], [0.024, 0.014], [0.006, 0.004]], mat, { rad: 8, seg: 14, frente: V(sa, 0, ca) }, this.cab); this.mechas.push({ m, a, L, on, i, ve }); void r; } }
    if (tp === 'cacheado') for (let i = 0; i < 26; i++) { const a = mix(0.95, TAU - 0.95, (i % 13) / 12), y = i < 13 ? 0.28 : -0.12, q = cranio(a, y, V(), 0.4); if (y < 0 && Math.abs(Math.sin(a)) > 0.8 && Math.cos(a) > -0.2) continue; const s = this.c.malha(new THREE.SphereGeometry(0.026, 8, 7), mat, this.cab); s.position.copy(q).multiplyScalar(1.16); }
    if (tp === 'preso') { const s = this.c.malha(new THREE.SphereGeometry(0.044, 14, 12), mat, this.cab); s.position.set(0, 0.03, -0.125); s.scale.set(1, 1, 0.9); }
  }
  private montarBarba(b: NonNullable<Traje['barba']>) {
    const L = b.comp ?? 0.16, w = b.larg ?? 1, mat = tinta({ cor: b.cor, traco: 'u', forca: 1, meio: 0.36, passo: 6 }); const g = new Grade(30, 14, false);
    g.preencher((u, v, q) => { const a = mix(-1.35, 1.35, u) * (1 - 0.35 * v), top = mix(-0.55, 0.02, Math.pow(Math.abs(u * 2 - 1), 1.6)); cranio(a, mix(top, -0.9, Math.min(1, v * 1.5)), q, 0.3); const e = suave(0, 0.25, v); q.z += 0.012 * e; q.x *= mix(1.03, 1.1 * w, e); const d = suave(0.45, 1, v); q.y -= L * d * (1 - 0.35 * Math.pow(Math.abs(u * 2 - 1), 2)); q.x *= 1 - 0.55 * d * d; q.z += 0.02 * d - 0.012 + 0.003 * Math.sin(u * 40) * e; });
    this.c.malha(g, mat, this.cab); if (b.bigode !== false) for (const s of [-1, 1]) this.c.loft([[0.002 * s, -0.037, 0.106], [0.02 * s, -0.045, 0.103], [0.043 * s, -0.066 - L * 0.12, 0.088]], [[0.007, 0.006], [0.008, 0.007], [0.002, 0.002]], mat, { rad: 7, seg: 8 }, this.cab);
  }
  /** mechas longas pendem na vertical, qualquer que seja a inclinação da cabeça; vento desloca as pontas */
  pender() { if (!this.mechas.length) return; const q = this.cab.quaternion.clone().invert(), dn = V(0, -1, 0).applyQuaternion(q), gx = V(1, 0, 0).applyQuaternion(q), fr = V(0, 0, 1); for (const { m, a, L, on, i, ve } of this.mechas) { const sa = Math.sin(a), ca = Math.cos(a), r = 0.082, w = ve + this.vento * 0.6, B = V(sa * r * 0.86, 0.02, ca * r - 0.004), N = V(sa, 0, ca), P1 = V(sa * (r + 0.014), -0.05, ca * (r + 0.012) - 0.01).addScaledVector(dn, 0.03), P2 = P1.clone().addScaledVector(dn, L * 0.5).addScaledVector(N, 0.008 + on * 0.5).addScaledVector(gx, w * 0.10), P3_ = P1.clone().addScaledVector(dn, L * (1 - Math.abs(w) * 0.25) + 0.02 * Math.sin(i * 5)).addScaledVector(N, 0.012 - on * 0.5).addScaledVector(gx, w * 0.30); void fr; m.refazer([B, P1, P2, P3_].map((v) => [v.x, v.y, v.z])); } }
  mundo(p: P3 | THREE.Vector3) { this.g.updateMatrixWorld(true); return this.g.localToWorld(Array.isArray(p) ? V(p) : p.clone()); }
  local(p: P3 | THREE.Vector3): P3 { this.g.updateMatrixWorld(true); const v = this.g.worldToLocal(Array.isArray(p) ? V(p) : p.clone()); return [v.x, v.y, v.z]; }
  private ik(S: THREE.Vector3, A: THREE.Vector3, a: number, b: number, polo: THREE.Vector3) {
    const d = A.clone().sub(S); let L = d.length(); const mx = (a + b) * 0.998; if (L > mx) { const e = Math.min(L / mx, 1.16); a *= e; b *= e; L = Math.min(L, (a + b) * 0.999); } const dir = d.normalize(), x = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - x * x)); const po = polo.clone().addScaledVector(dir, -polo.dot(dir)); if (po.lengthSq() < 1e-8) po.set(0, 0, 1).addScaledVector(dir, -dir.z); po.normalize();
    return { m: S.clone().addScaledVector(dir, x).addScaledVector(po, h), f: S.clone().addScaledVector(dir, L) };
  }
  pose(n: Pose) {
    const p = (this.p = { ...this.p, ...n, D: { ...this.p.D, ...n.D }, E: { ...this.p.E, ...n.E }, pes: { ...this.p.pes, ...n.pes }, joelhos: { ...this.p.joelhos, ...n.joelhos } }), f = this.f, cr = this.idade === 'crianca', k = this.k, t = this.tr;
    const H = p.quadril ? V(p.quadril) : V(0, 0.925, 0), [ifr, ila] = p.inclina ?? [0, 0], cv = (p.curva ?? 0) * R, u1 = V(Math.sin(ila * R), Math.cos(ifr * R) * Math.cos(ila * R), Math.sin(ifr * R)).normalize(), ifr2 = ifr * R + cv, u2 = V(Math.sin(ila * R * 1.15), Math.cos(ifr2), Math.sin(ifr2)).normalize(), u3 = V(Math.sin(ila * R), Math.cos(ifr2 + cv * 0.6), Math.sin(ifr2 + cv * 0.6)).normalize();
    const gy = (p.gira ?? 0) * R, X = V(Math.cos(gy), 0, -Math.sin(gy)); X.addScaledVector(u2, -X.dot(u2)).normalize(); const F = new THREE.Vector3().crossVectors(X, u2).normalize(), X0 = V(1, 0, 0), J = this.j; const oq = cr ? 0.115 : 0.098, om = (f ? 0.158 : 0.182) * (cr ? 0.86 : 1) * mix(1, k, 0.5), tr = cr ? 0.86 : 1;
    J.quadril = H; J.cintura = H.clone().addScaledVector(u1, 0.155 * tr); J.peito = J.cintura.clone().addScaledVector(u2, 0.20 * tr); J.nuca = J.peito.clone().addScaledVector(u2, 0.155 * tr); J.ombD = J.nuca.clone().addScaledVector(u2, -0.045).addScaledVector(X, -om); J.ombE = J.nuca.clone().addScaledVector(u2, -0.045).addScaledVector(X, om);
    const [cy, cp, crl] = p.cabeca ?? [0, 0, 0]; const ck = this.cab.scale.x; J.cab = J.nuca.clone().addScaledVector(u3, 0.075 * tr + 0.108 * ck).addScaledVector(F, 0.018); if (p.pescoco) J.cab.add(V(p.pescoco));
    const mb = new THREE.Matrix4().makeBasis(X, u3.clone().addScaledVector(X, -u3.dot(X)).normalize(), new THREE.Vector3().crossVectors(X, u3).normalize()); this.cab.quaternion.setFromRotationMatrix(mb).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(cp * R, cy * R, crl * R, 'YXZ'))); this.cab.position.copy(J.cab); this.pender();
    // tronco
    const bu = (t.busto ?? (f ? 1 : 0)) * 0.030, gt = this.mesh('tronco', 26, 22, t.tunica ?? this.matPele); const w = f ? [0.142, 0.108, 0.132, 0.128] : [0.128, 0.122, 0.160, 0.150]; const folga = t.tunica ? 0.010 : 0;
    loftar(gt, [H.clone().addScaledVector(u1, -0.06), J.quadril, J.cintura, J.peito, J.nuca.clone().addScaledVector(u2, -0.03), J.nuca.clone().addScaledVector(u2, 0.012)], [[(w[0] * 0.9) * k + folga, 0.098 * k + folga], [w[0] * k + folga, 0.105 * k + folga], [w[1] * k + folga, 0.085 * k + folga], [w[2] * mix(1, k, 0.6) + folga, 0.105 * mix(1, k, 0.6) + folga], [om * 0.80, 0.068], [0.052, 0.050]], { ts: [0, 0.12, 0.38, 0.70, 0.93, 1], frente: F, canto: 0.45, prof: bu ? (a, q) => 1 + (bu / 0.105) * gau(q - 0.68, 0.10) * (gau(a - 0.62, 0.42) + gau(a - TAU + 0.62, 0.42)) : (a, q) => 1 + 0.05 * gau(q - 0.72, 0.1) * (gau(a - 0.5, 0.5) + gau(a - TAU + 0.5, 0.5)) });
    const gp = this.mesh('pescoco', 14, 7, this.matPele); loftar(gp, [J.nuca.clone().addScaledVector(u2, -0.035), J.nuca.clone().addScaledVector(u3, 0.05), J.cab.clone().add(V(0, -0.055 * ck, -0.012).applyQuaternion(this.cab.quaternion))], [[0.062, 0.054], f || cr ? 0.040 : 0.050, f || cr ? 0.041 : 0.052], { frente: F });
    if (t.gola) { const g = this.mesh('gola', 24, 7, t.gola); loftar(g, [J.nuca.clone().addScaledVector(u2, -0.075), J.nuca.clone().addScaledVector(u2, -0.03), J.nuca.clone().addScaledVector(u3, 0.028)], [[om * 0.98, 0.112], [om * 0.72, 0.085], [0.058, 0.056]], { frente: F }); }
    // braços
    for (const s of ['D', 'E'] as const) {
      const sg = s === 'D' ? -1 : 1, m = (p[s] ?? {}) as Mao, S = J['omb' + s], a = 0.285 * tr, b = 0.25 * tr, hs = (this.o.maos ?? 1.14) * (cr ? 0.9 : 1), solto = !m.em; let alvo = m.em ? V(m.em) : S.clone().add(V(sg * 0.075, -0.50 * tr, 0.05));
      const y0 = alvo.clone().sub(S).normalize(); let Y: THREE.Vector3, Z: THREE.Vector3; const orienta = (fd: THREE.Vector3) => {
        if (m.eixo) { const XX = V(m.eixo).normalize().multiplyScalar(-sg); Y = (m.dir ? V(m.dir) : fd.clone()); Y.addScaledVector(XX, -Y.dot(XX)); if (Y.lengthSq() < 1e-4) Y = V(0, 0, 1).addScaledVector(XX, -XX.z); Y.normalize(); Z = new THREE.Vector3().crossVectors(XX, Y); }
        else { Y = m.dir ? V(m.dir).normalize() : fd.clone(); Z = m.palma ? V(m.palma) : V(-sg, 0, 0.15); Z.addScaledVector(Y, -Z.dot(Y)); if (Z.lengthSq() < 1e-4) Z = V(0, 0, 1).addScaledVector(Y, -Y.z); Z.normalize(); } return { Y, Z };
      };
      const ges = m.gesto ?? (m.eixo ? 'punho' : 'relax'); const pega = m.eixo || ges === 'concha' || ges === 'pinca' ? [0.070, 0.024] : ges === 'punho' ? [0.05, 0.0] : [0.07, 0.012]; const polo = m.polo ? V(m.polo) : V(sg * 0.55, -0.75, -0.55).applyAxisAngle(V(0, 1, 0), gy);
      let or = orienta(y0), W = alvo.clone(), r = { m: S, f: S }; for (let i = 0; i < 3; i++) { W = solto || m.solta ? alvo.clone() : alvo.clone().addScaledVector(or.Y, -pega[0] * hs).addScaledVector(or.Z, -pega[1] * hs); r = this.ik(S, W, a, b, polo); or = orienta(r.f.clone().sub(r.m).normalize()); }
      J['cot' + s] = r.m; J['pul' + s] = r.f; if (this.gestos[s] !== ges) { this.maos[s]?.removeFromParent(); const gm = new THREE.Group(), me = this.c.malha(maoGeo(ges, (-sg) as 1 | -1), t.luva ?? this.matPele, gm); me.scale.setScalar(hs); this.g.add(gm); this.maos[s] = gm; this.gestos[s] = ges; }
      const hg = this.maos[s]; hg.position.copy(r.f); hg.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(or.Y, or.Z), or.Y, or.Z));
      const kk = cr ? 0.8 : mix(1, k, 0.5) * (f ? 0.86 : 1), nu = t.manga === undefined ? t.tunica : t.manga, tp = t.mangaTipo ?? 'justa', S0 = S.clone().addScaledVector(X, -sg * 0.075).addScaledVector(u2, -0.012);
      if (!nu || tp === 'curta' || tp === 'larga' || tp === 'sino') { const g = this.mesh('braco' + s, 14, 18, this.matPele); loftar(g, [S0, S, r.m, r.f.clone().addScaledVector(or.Y, 0.012)], [0.040 * kk, 0.051 * kk, 0.047 * kk, 0.037 * kk, 0.042 * kk, 0.028 * kk], { ts: [0, 0.13, 0.30, 0.54, 0.65, 1], frente: F, canto: 0.45, pontas: [0.10, 0] }); }
      if (nu) {
        const cur = tp === 'curta', fi = cur ? S.clone().lerp(r.m, 0.72) : r.f.clone(); const P = cur ? [S0, S, fi] : [S0, S, r.m, fi]; const Rr: Raio[] = tp === 'justa' ? [0.046 * kk, 0.060 * kk, 0.056 * kk, 0.045 * kk, 0.048 * kk, 0.035 * kk] : tp === 'bufante' ? [0.05, 0.075, 0.10, 0.085, 0.09, 0.035] : cur ? [0.048, 0.064, 0.07, 0.074] : [0.05, 0.064, 0.062, 0.066, 0.086, tp === 'sino' ? 0.15 : 0.112];
        const g = this.mesh('manga' + s, 20, 24, { traco: tp === 'justa' ? 'v' : 'u', ...nu }); const la = tp === 'larga' || tp === 'sino'; loftar(g, P, Rr, { ts: cur ? [0, 0.18, 0.6, 1] : [0, 0.13, 0.30, 0.54, 0.74, 1], frente: F, canto: 0.45, pontas: [0.10, 0], prof: (q, v) => 1 + (la ? 0.10 : tp === 'bufante' ? 0.09 : 0.03) * suave(0.1, 0.6, v) * Math.sin(q * (la ? 5 : 7) + v * 5 + sg), desl: la ? (_q, v, o) => { o.y -= suave(0.42, 1, v) * (tp === 'sino' ? 0.105 : 0.070); } : undefined });
        if (t.punho && !la && !cur) { const g2 = this.mesh('punho' + s, 14, 4, t.punho); loftar(g2, [r.f.clone().lerp(r.m, 0.22), r.f.clone().addScaledVector(or.Y, 0.004)], [0.047 * kk, 0.044 * kk], { frente: F }); }
      }
    }
    // pernas
    const pe = p.pes ?? {}, jo = p.joelhos ?? {}; const cx = cr ? 0.36 : 0.44, cn = cr ? 0.34 : 0.415;
    for (const s of ['D', 'E'] as const) {
      const sg = s === 'D' ? -1 : 1, Q = H.clone().add(V(sg * oq * mix(1, k, 0.4), -0.045, 0)), A = pe[s] ? V(pe[s]!) : V(sg * 0.10, 0.075, sg * 0.0), gi = ((pe as any)['g' + s] ?? sg * 16) * R, pi = ((pe as any)['p' + s] ?? 0) * R; const r = this.ik(Q, A, cx, cn, jo[s] ? V(jo[s]!) : V(sg * 0.18, 0, 1)); J['qua' + s] = Q; J['joe' + s] = r.m; J['tor' + s] = r.f; const kk = (cr ? 0.8 : f ? 0.94 : 1) * mix(1, k, 0.6), z = t.calca;
      const g = this.mesh('perna' + s, 16, 22, z ?? this.matPele); loftar(g, [Q.clone().add(V(0, 0.05, 0)), Q, r.m, r.f], t.saia ? [0.05 * kk, 0.066 * kk, 0.066 * kk, 0.053 * kk, 0.056 * kk, 0.034 * kk] : [0.082 * kk, 0.088 * kk, 0.071 * kk, 0.053 * kk, 0.056 * kk, 0.034 * kk], { ts: [0, 0.06, 0.32, 0.53, 0.68, 1], frente: V(0, 0, 1), canto: 0.24, pontas: [0.08, 0] });
      const d = V(Math.sin(gi) * Math.cos(pi), -Math.sin(pi), Math.cos(gi) * Math.cos(pi)), up = V(0, 1, 0).addScaledVector(d, -d.y).normalize(), bt = t.bota, fg = this.mesh('pe' + s, 14, 16, bt ?? (bt === null ? this.matPele : z ?? this.matPele)), fk = cr ? 0.76 : f ? 0.92 : 1; const AA = r.f;
      loftar(fg, [AA.clone().addScaledVector(up, 0.03), AA.clone().addScaledVector(up, -0.02).addScaledVector(d, -0.012), AA.clone().addScaledVector(up, -0.044).addScaledVector(d, 0.05 * fk), AA.clone().addScaledVector(up, -0.055).addScaledVector(d, 0.12 * fk), AA.clone().addScaledVector(up, -0.062).addScaledVector(d, 0.195 * fk)], [[0.036, 0.036], [0.038, 0.046], [0.041 * fk, 0.036], [0.044 * fk, 0.024], [0.018, 0.012]], { frente: d, canto: 0.35, pontas: [0, 0.08] });
      if (bt && (t.botaAlt ?? 0.4) > 0.05) { const al = t.botaAlt ?? 0.4, g2 = this.mesh('bota' + s, 16, 12, bt); const tp = r.f.clone().lerp(r.m, al); loftar(g2, [tp, tp.clone().lerp(r.f, 0.35), r.f.clone().add(V(0, -0.01, 0))], [0.070 * kk, 0.066 * kk, 0.046 * kk], { frente: V(0, 0, 1), canto: 0.4, prof: (a, v) => 1 + 0.03 * Math.sin(v * 30) }); }
    }
    if (t.calca && !t.saia) { const g = this.mesh('bacia', 24, 8, t.calca); loftar(g, [J.cintura.clone().addScaledVector(u1, -0.02), J.quadril, H.clone().addScaledVector(u1, -0.115)], [[0.128 * k + 0.016, 0.092 * k + 0.014], [0.146 * k + 0.012, 0.112 * k + 0.012], [0.09 * k, 0.07 * k]], { frente: V(0, 0, 1), pontas: [0, 0.3] }); }
    // saia ou túnica: acompanha as duas pernas, em pé, andando ou sentada
    const anelPernas = (s: number) => { const P = (l: string) => s < 0.5 ? J['qua' + l].clone().lerp(J['joe' + l], s * 2) : J['joe' + l].clone().lerp(J['tor' + l], (s - 0.5) * 2); const D = P('D'), E = P('E'); return { c: D.clone().add(E).multiplyScalar(0.5), d: E.clone().sub(D) }; };
    const panejar = (nome: string, o: { comp?: number; roda?: number; pregas?: number; arco?: [number, number]; fundo?: number; val?: number }, mt: TintaOp, ex: number) => {
      const N = 26, comp = o.comp ?? 1, g = this.mesh(nome, 60, N, { traco: 'u', forca: 0.95, ...mt }, !o.arco), roda = o.roda ?? 0.12, np = o.pregas ?? 9; const an: { c: THREE.Vector3; s: THREE.Vector3; n: THREE.Vector3; rx: number; rz: number }[] = []; const cs: THREE.Vector3[] = [], ds: THREE.Vector3[] = [];
      for (let i = 0; i <= N; i++) { const q = i / N; if (q < 0.12) { cs.push(J.cintura.clone().addScaledVector(u1, 0.012).lerp(J.quadril, q / 0.12)); ds.push(X0.clone().multiplyScalar(0.001)); } else { const s = ((q - 0.12) / 0.88) * comp, r = anelPernas(Math.min(1, s)); const h = suave(0.12, 0.26, q); cs.push(J.quadril.clone().lerp(r.c, h)); if (s > 1) cs[i].y -= (s - 1) * 0.3; ds.push(r.d.multiplyScalar(h)); } }
      for (let i = 0; i <= N; i++) { const q = i / N, Tn = cs[Math.min(N, i + 1)].clone().sub(cs[Math.max(0, i - 1)]).normalize(), sd = ds[i].clone(); let hw = sd.length() / 2; if (hw < 0.02) sd.copy(X0); sd.addScaledVector(Tn, -sd.dot(Tn)).normalize(); if (!isFinite(sd.x) || sd.lengthSq() < 0.5) sd.copy(X0); const nn = new THREE.Vector3().crossVectors(sd, Tn).negate().normalize(); if (nn.z < -0.2 && Math.abs(Tn.y) > 0.6) nn.negate(); const base = mix((f ? 0.112 : 0.126) * k, 0.09 * k, suave(0, 0.4, q)); const fl = roda * suave(0.1, 1, q); an.push({ c: cs[i], s: sd, n: nn, rx: Math.max(base + hw, mix((f ? 0.112 : 0.126) * k + 0.014, (f ? 0.150 : 0.136) * k + 0.014, suave(0, 0.13, q))) + ex + fl, rz: mix(0.092 * k + 0.012, 0.112 * k + 0.012, suave(0, 0.13, q)) + ex + fl * 0.75 }); }
      const [a0, a1] = o.arco ?? [0, TAU], fs = this.fase, ve = this.vento, ch = o.fundo ?? -9, sentada = Math.abs(J.joeD.y - J.quaD.y) < 0.24 || Math.abs(J.joeE.y - J.quaE.y) < 0.24;
      g.preencher((u, v, out, _i, jn) => { const A = an[jn], a = a0 + (a1 - a0) * u, am = (0.06 + 0.15 * Math.min(1, roda * 5)) * suave(0.06, 0.8, v), s1 = Math.sin(a * np + 1.1 + 0.8 * Math.sin(v * 2.4 + fs)), s2 = Math.sin(a * (np * 2 + 1) + v * 2 + fs * 1.3), k1 = 1 + am * (0.62 * s1 + 0.38 * s2); g.val[jn * 61 + _i] = (o.val ?? 1) * (suave(-0.25, -0.95, 0.62 * s1 + 0.38 * s2) * 0.62 * suave(0.10, 0.45, v) + (sentada ? 0.55 * gau(a > Math.PI ? a - TAU : a, 0.42) * suave(0.45, 0.62, v) : 0) - 0.05); out.copy(A.c).addScaledVector(A.s, Math.sin(a) * A.rx * k1).addScaledVector(A.n, Math.cos(a) * A.rz * k1); if (ve) { const e = v * v; out.x += ve * 0.22 * e * (1 + 0.35 * Math.sin(v * 7 - fs * 2 + a)); } if (out.y < ch) out.y = ch; });
    };
    if (t.saia) panejar('saia', t.saia, t.saia, 0); if (t.sobre) panejar('sobre', { arco: [0.42, TAU - 0.42], ...t.sobre }, t.sobre, 0.022);
    if (t.cinto) { const g = this.mesh('cinto', 28, 5, t.cinto); const e = t.saia || t.tunica ? 0.022 : 0.006; loftar(g, [J.cintura.clone().addScaledVector(u1, -0.022), J.cintura.clone().addScaledVector(u1, 0.026)], [[(w[1]) * k + e + 0.004, 0.085 * k + e + 0.004], [w[1] * k + e, 0.085 * k + e]], { frente: F, prof: (_a, q) => 1 + 0.03 * Math.sin(q * Math.PI) }); }
    if (t.faixa) { const g = this.mesh('faixa', 10, 26, t.faixa, false); g.preencher((u, v, o) => { const a = v * TAU, l = (u - 0.5) * 0.055; const y = mix(0, 1, (1 - Math.cos(a)) / 2); const cA = J.quadril.clone().addScaledVector(u1, 0.05).lerp(J.nuca.clone().addScaledVector(u2, -0.02), y); const rx = mix(0.15, om * 0.72, y) * k, rz = mix(0.12, 0.092, suave(0.75, 1, y)) * k + 0.012; o.copy(cA).addScaledVector(X, (Math.cos(a) * -0.75) * rx).addScaledVector(F, Math.sin(a) * rz).addScaledVector(u2, l); }); }
    if (t.capa) {
      const o = t.capa, L = o.comp ?? 1.32, [l0, l1] = o.larg ?? [om + 0.055, 0.36], [a0, a1] = o.arco ?? [0.95, TAU - 0.95], tz = o.tras ?? 0.10, np = o.pregas ?? 8, g = this.mesh('capa', 56, 26, { traco: 'u', forca: 0.95, ...o }, false), fs = this.fase, ve = this.vento, Bn = J.nuca.clone().addScaledVector(u2, 0.02 + (o.sobe ?? 0));
      g.preencher((u, v, q, _i, jn) => { const a = a0 + (a1 - a0) * u, e = suave(0, 0.16, v), rx = mix(0.075, l0, e) + (l1 - l0) * suave(0.14, 1, v), rz = mix(0.068, 0.125 * k, e) + 0.10 * suave(0.14, 1, v), am = 0.13 * suave(0.12, 0.8, v), sf = 0.6 * Math.sin(a * np + 0.7 * Math.sin(v * 3 + fs)) + 0.4 * Math.sin(a * (2 * np - 1) + v * 2.2 + fs), k1 = 1 + am * sf; g.val[jn * 57 + _i] = suave(-0.2, -0.9, sf) * 0.55 * suave(0.08, 0.4, v); const top = Bn.clone().addScaledVector(u2, -0.085 * suave(0, 0.13, v)); const dn = Math.max(0, v - 0.12) / 0.88 * L; q.copy(top).addScaledVector(X, Math.sin(a) * rx * k1).addScaledVector(F, Math.cos(a) * rz * k1 - tz * suave(0.1, 1, v)); const seg = J.nuca.clone().sub(J.quadril), lt = seg.length(); const along = Math.min(dn, lt * 0.8); q.addScaledVector(seg.normalize(), -along); q.y -= dn - along; if (ve) { const e2 = Math.pow(v, 1.5); q.x += ve * 0.55 * e2 * (1 + 0.25 * Math.sin(v * 6 - fs * 2 + a * 1.4)); q.y += Math.abs(ve) * 0.22 * e2; q.z -= 0.10 * e2 * Math.sin(v * 5 - fs * 2 + a) * Math.abs(ve); } });
    }
    if (t.ombreira) for (const s of ['D', 'E']) { const sg = s === 'D' ? -1 : 1, g = this.mesh('ombro' + s, 16, 9, t.ombreira); const S = J['omb' + s], c = J['cot' + s]; loftar(g, [S.clone().addScaledVector(X, -sg * 0.035).addScaledVector(u2, 0.035), S.clone().addScaledVector(X, sg * 0.012).addScaledVector(u2, 0.012), S.clone().lerp(c, 0.42)], [0.04, 0.083, 0.076], { frente: F, pontas: [0.25, 0] }); }
    return this;
  }
}
export const figura = (c: Cena, o: FigOp) => new Figura(c, o);

/* ---------- adornos de cabeça (espaço da cabeça) ---------- */
export function coroa(f: Figura, o: { cor?: string; pontas?: number; alt?: number; y?: number; r?: number; cor2?: string; base?: boolean } = {}) {
  const n = o.pontas ?? 8, h = o.alt ?? 0.075, r = o.r ?? 0.092, y0 = o.y ?? 0.062, m: TintaOp = { cor: o.cor ?? T.ouro, traco: 'u', forca: 0.7, padrao: 'bolas', cor2: o.cor2 ?? T.brasil, esc: [22, 30], pinta: 0.8 };
  const mk = f.c.folha(n * 8, 5, (u, v, q) => { const a = u * TAU, w = Math.abs(((u * n) % 1) - 0.5) * 2, top = 0.42 + 0.58 * Math.pow(1 - w, 1.2), rr = r * (1 + 0.12 * v); q.set(Math.sin(a) * rr, y0 + h * v * top, Math.cos(a) * rr * 1.08); }, m, f.cab, true);
  f.c.folha(n * 8, 2, (u, v, q) => { const a = -u * TAU, w = Math.abs((((1 - u) * n) % 1) - 0.5) * 2, top = 0.42 + 0.58 * Math.pow(1 - w, 1.2), rr = r * (0.955 + 0.12 * v); q.set(Math.sin(a) * rr, y0 + h * v * top * 0.97, Math.cos(a) * rr * 1.08); }, { cor: '#7a4a16', sombra: '#4a2a0e', traco: 'u', forca: 0.9 }, f.cab, true); // forro
  const an = f.c.malha(new THREE.TorusGeometry(r, 0.0075, 7, 36), { cor: o.cor ?? T.ouro, forca: 0.6 }, f.cab); an.rotation.x = Math.PI / 2; an.position.y = y0 + 0.004; an.scale.y = 1.08; for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * TAU, s = f.c.malha(new THREE.SphereGeometry(0.0095, 8, 6), { cor: o.cor ?? T.ouro }, f.cab); s.position.set(Math.sin(a) * r * 1.12, y0 + h * 1.04, Math.cos(a) * r * 1.21); } return mk;
}
export function capuz(f: Figura, m: TintaOp, o: { ponta?: number; fundo?: number } = {}) {
  return f.c.folha(40, 24, (u, v, q) => { const a = mix(0.78, TAU - 0.78, u), y = mix(-1.25, 0.99, v), yy = clamp(y, -0.95, 0.99); cranio(a, yy, q, 0.3); const n = Math.sqrt(Math.max(0.02, 1 - Math.min(1, Math.abs(yy)) ** 2)); q.multiplyScalar(1.22); q.x *= 1.08; if (y < -0.4) { const e = suave(-0.4, -1.25, y); q.x = mix(q.x, Math.sin(a) * 0.17, e); q.z = mix(q.z, Math.cos(a) * 0.13 - 0.01, e); q.y = 0.113 * y * 1.22; } const fr = Math.max(0, Math.cos(a)); q.z += 0.02 * fr * n; q.y += (o.ponta ?? 0.03) * suave(0.5, 1, v) * (0.5 - 0.5 * Math.cos(a)); q.z -= (o.ponta ?? 0.03) * suave(0.6, 1, v) * 0.8; const topo = suave(0.9, 1, v); if (topo > 0) { q.x *= 1 - topo * 0.6; } }, { traco: 'u', forca: 0.95, ...m }, f.cab);
}
export function veu(f: Figura, m: TintaOp, o: { comp?: number; larg?: number; testa?: number } = {}) {
  const L = o.comp ?? 0.4; return f.c.folha(44, 24, (u, v, q) => { const a = mix(0.95, TAU - 0.95, u), t = 1 - v; if (t < 0.4) { const y = mix(0.985, 0.1, t / 0.4); cranio(a * 1, y, q, 0.3); const s = 1.17; q.multiplyScalar(s); const e = suave(0.05, 0.4, t); q.x += Math.sin(a) * 0.012 * e; if (Math.cos(a) > 0) q.z = Math.min(q.z, 0.075); } else { const e = (t - 0.4) / 0.6; cranio(a, 0.1, q, 0.3); q.multiplyScalar(1.17); const w = (o.larg ?? 0.2) / 0.088; q.x = Math.sin(a) * mix(0.1, 0.088 * w, suave(0, 1, e)) * (1 + 0.06 * Math.sin(a * 11 + e * 3)); q.z = Math.cos(a) * mix(0.1, 0.13, e) * (1 + 0.06 * Math.sin(a * 11 + e * 3)) - 0.02 * e; if (Math.cos(a) > 0.2) q.z = Math.min(q.z, 0.075); q.y = 0.013 - L * e; } }, { traco: 'u', forca: 0.9, ...m }, f.cab);
}
export function elmo(f: Figura, o: { cor?: string; viseira?: number; pluma?: string; asas?: string } = {}) {
  const m: TintaOp = { cor: o.cor ?? T.aco, traco: 'v', forca: 0.9, meio: 0.42 }; const g = f.c.folha(40, 22, (u, v, q) => { const a = mix(0.72, TAU - 0.72, u), y = mix(-0.98, 0.99, v); cranio(a, y, q, 0.3); q.multiplyScalar(1.17); if (y < -0.5) { q.x *= 1.14; q.z *= 1.05; } }, m, f.cab);
  f.c.folha(26, 8, (u, v, q) => { const a = mix(-0.95, 0.95, u), y = mix(0.42, 0.86, v); cranio(a, y, q, 0.3); q.multiplyScalar(1.24); q.z += 0.02 * Math.cos(a) * (1 - v); }, { ...m, cor2: T.ferro, padrao: 'listras', esc: [40, 1], pinta: 0.6 }, f.cab).rotation.x = -(o.viseira ?? 0.12);
  if (o.asas) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const w = f.c.loft([[s * 0.088, 0.03 + i * 0.006, -0.01], [s * (0.115 + i * 0.004), 0.085 + i * 0.012, -0.05 - i * 0.012], [s * (0.10 + i * 0.006), 0.13 + i * 0.018, -0.12 - i * 0.02]], [[0.006, 0.012], [0.005, 0.016], [0.002, 0.004]], { cor: o.asas, traco: 'u', forca: 0.8 }, { rad: 8, seg: 9 }, f.cab); w.renderOrder = i; }
  return g;
}
export function pluma(f: { c: Cena }, pai: THREE.Object3D, P: P3[], cor: string, larg = 0.03) { return f.c.loft(P, [[larg * 0.3, 0.004], [larg, 0.007], [larg * 0.9, 0.006], [larg * 0.25, 0.003]], { cor, traco: 'd', forca: 1, meio: 0.35, passo: 5 }, { rad: 10, seg: 18, prof: (a, t) => 1 + 0.12 * Math.sin(t * 70) * Math.abs(Math.sin(a)) }, pai); }
export function grinalda(f: Figura, o: { cor?: string; flor?: string; n?: number; y?: number; r?: number } = {}) {
  const n = o.n ?? 16; const lf = { cor: o.cor ?? T.folha, traco: 'n' as const, meio: 0.45 }; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, r = o.r ?? 0.098; const fl = o.flor && i % 3 === 1; const s = f.c.malha(fl ? new THREE.SphereGeometry(0.017, 8, 7) : folhaGeo(0.055, 0.02), fl ? { cor: o.flor!, traco: 'n' } : lf, f.cab); s.position.set(Math.sin(a) * r, (o.y ?? 0.07) + 0.006 * Math.sin(i * 2.1), Math.cos(a) * r * 1.05); if (!fl) { s.rotation.set(0, a + Math.PI / 2, 0); s.rotateZ(i % 2 ? 0.5 : -0.1); s.rotateX(0.5); } }
}
export function folhaGeo(L = 0.06, w = 0.022, seg = 6) { const g = new Grade(4, seg, false); g.preencher((u, v, q) => { const h = Math.sin(Math.pow(v, 0.8) * Math.PI) * w; q.set((u - 0.5) * 2 * h, v * L, -Math.abs(u - 0.5) * h * 0.7 + v * v * L * 0.15); }); return g; }
