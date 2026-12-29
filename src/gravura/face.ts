// A carta impressa: papel, moldura entalhada, título. Medidas em milímetros; carta de 70 × 120.
import { MAIORES_NOMES, ROMANOS, VALORES, NAIPES } from '../leitura/nomes';
export const CARTA = { w: 70, h: 120, raio: 4.2, arte: { x: 3.5, y: 3.5, w: 63, h: 104 } };
const PAPEL = '#ece4d0', TINTA = '#1b1d2a';
function prng(s: number) { return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
type X = CanvasRenderingContext2D;
export function papel(x: X, W: number, H: number, semente = 1, cor = PAPEL) {
  const r = prng(semente), k = W / 700; x.fillStyle = cor; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 520; i++) { const a = r() * 6.28, l = (6 + r() * 22) * k, px = r() * W, py = r() * H; x.strokeStyle = r() < 0.6 ? 'rgba(120,96,60,.055)' : 'rgba(255,252,240,.16)'; x.lineWidth = (0.6 + r()) * k; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * l * 0.5 + (r() - 0.5) * 8 * k, py + Math.sin(a) * l * 0.5, px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
}
/** linha cortada à mão */
function talho(x: X, x0: number, y0: number, x1: number, y1: number, e: number, r: () => number) { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / (e * 9))), nx = -(y1 - y0), ny = x1 - x0, d = Math.hypot(nx, ny); const a: [number, number][] = [], b: [number, number][] = []; for (let i = 0; i <= n; i++) { const t = i / n, w = e * (0.42 + r() * 0.2), o = (r() - 0.5) * e * 0.22, px = x0 + (x1 - x0) * t + (nx / d) * o, py = y0 + (y1 - y0) * t + (ny / d) * o; a.push([px + (nx / d) * w, py + (ny / d) * w]); b.push([px - (nx / d) * w, py - (ny / d) * w]); } x.beginPath(); a.forEach(([p, q], i) => (i ? x.lineTo(p, q) : x.moveTo(p, q))); b.reverse().forEach(([p, q]) => x.lineTo(p, q)); x.closePath(); x.fill(); }
function moldura(x: X, l: number, t: number, w: number, h: number, e: number, r: () => number) { talho(x, l - e / 2, t, l + w + e / 2, t, e, r); talho(x, l - e / 2, t + h, l + w + e / 2, t + h, e, r); talho(x, l, t - e / 2, l, t + h + e / 2, e, r); talho(x, l + w, t - e / 2, l + w, t + h + e / 2, e, r); }
function sinal(x: X, n: string, cx: number, cy: number, s: number) { // pequeno sinal de naipe, entalhado
  x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = TINTA; x.strokeStyle = TINTA; x.lineWidth = 0.26; x.lineJoin = 'round'; x.lineCap = 'round';
  if (n === 'p') { x.rotate(0.5); x.beginPath(); x.moveTo(-0.2, 1.1); x.lineTo(0.2, 1.1); x.lineTo(0.26, -0.9); x.lineTo(-0.26, -0.9); x.closePath(); x.fill(); x.beginPath(); x.ellipse(0.55, -0.35, 0.42, 0.18, -0.7, 0, 7); x.ellipse(-0.5, 0.15, 0.36, 0.16, 0.8, 0, 7); x.fill(); }
  else if (n === 'c') { x.beginPath(); x.moveTo(-0.85, -0.95); x.lineTo(0.85, -0.95); x.quadraticCurveTo(0.8, 0.2, 0.14, 0.3); x.lineTo(0.14, 0.7); x.lineTo(0.6, 1.05); x.lineTo(-0.6, 1.05); x.lineTo(-0.14, 0.7); x.lineTo(-0.14, 0.3); x.quadraticCurveTo(-0.8, 0.2, -0.85, -0.95); x.fill(); }
  else if (n === 'e') { x.beginPath(); x.moveTo(0, -1.25); x.lineTo(0.2, -0.95); x.lineTo(0.17, 0.42); x.lineTo(0.62, 0.42); x.lineTo(0.62, 0.62); x.lineTo(0.13, 0.62); x.lineTo(0.13, 1.1); x.lineTo(-0.13, 1.1); x.lineTo(-0.13, 0.62); x.lineTo(-0.62, 0.62); x.lineTo(-0.62, 0.42); x.lineTo(-0.17, 0.42); x.lineTo(-0.2, -0.95); x.closePath(); x.fill(); }
  else { x.beginPath(); x.arc(0, 0, 0.98, 0, 7); x.lineWidth = 0.2; x.stroke(); x.beginPath(); for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5; i ? x.lineTo(Math.cos(a) * 0.8, Math.sin(a) * 0.8) : x.moveTo(Math.cos(a) * 0.8, Math.sin(a) * 0.8); } x.lineWidth = 0.17; x.stroke(); }
  x.restore();
}
export function face(x: X, W: number, id: string, arte: CanvasImageSource) {
  const k = W / CARTA.w, H = CARTA.h * k, A = CARTA.arte, sem = id.charCodeAt(0) * 31 + +id.slice(1), r = prng(sem); papel(x, W, H, sem); x.drawImage(arte, A.x * k, A.y * k, A.w * k, A.h * k);
  x.fillStyle = TINTA; moldura(x, A.x * k, A.y * k, A.w * k, A.h * k, 0.62 * k, r);
  const yb = (A.y + A.h + 5.0) * k, M = id[0] === 'm', t = M ? MAIORES_NOMES[+id.slice(1)] : `${VALORES[+id.slice(1)]} de ${NAIPES[id[0] as 'p']}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = TINTA; x.font = `600 ${6.3 * k}px "Grenze Gotisch"`; x.fillText(t, W / 2, yb);
  const larg = x.measureText(t).width / 2 + 3 * k; if (M) { x.font = `500 ${4.1 * k}px "Grenze"`; x.fillText(ROMANOS[+id.slice(1)], (A.x + 4.6) * k, yb + 0.15 * k); x.fillText(ROMANOS[+id.slice(1)], W - (A.x + 4.6) * k, yb + 0.15 * k); } else { sinal(x, id[0], (A.x + 3.6) * k, yb - 0.1 * k, 1.75 * k); sinal(x, id[0], W - (A.x + 3.6) * k, yb - 0.1 * k, 1.75 * k); }
  const li = (A.x + (M ? 9.4 : 7)) * k; if (W / 2 - larg > li + 2 * k) { talho(x, li, yb, W / 2 - larg, yb, 0.24 * k, r); talho(x, W / 2 + larg, yb, W - li, yb, 0.24 * k, r); }
}
export function costas(x: X, W: number, arte: CanvasImageSource) {
  const k = W / CARTA.w, H = CARTA.h * k; papel(x, W, H, 99); const r = prng(5), m = 3.4 * k;
  x.fillStyle = '#7f1d2d'; x.fillRect(m, m, W - 2 * m, H - 2 * m); // friso de goiva
  const passo = 3.05 * k, d = 3.6 * k; x.fillStyle = '#e2a83a'; for (const [n, L, f] of [[0, W, 0], [1, H, 1]] as const) { const q = Math.round((L - 2 * m - d) / passo); for (let i = 0; i < q; i++) for (const s of [0, 1]) { const c = m + d / 2 + ((L - 2 * m - d) * (i + 0.5)) / q, b = s ? (f ? W : H) - m - 0.5 * k : m + 0.5 * k, p = s ? b - d * 0.72 : b + d * 0.72, w = passo * 0.36; x.beginPath(); if (f) { x.moveTo(b, c - w); x.lineTo(p, c); x.lineTo(b, c + w); } else { x.moveTo(c - w, b); x.lineTo(c, p); x.lineTo(c + w, b); } x.fill(); } void n; }
  const i = m + d; x.save(); x.beginPath(); x.rect(i, i, W - 2 * i, H - 2 * i); x.clip(); x.drawImage(arte, i, i, W - 2 * i, H - 2 * i); x.restore();
  x.fillStyle = TINTA; moldura(x, m, m, W - 2 * m, H - 2 * m, 0.55 * k, r); moldura(x, i, i, W - 2 * i, H - 2 * i, 0.75 * k, r);
  // metade de baixo = metade de cima girada: simetria exata
  const c = document.createElement('canvas'); c.width = W; c.height = Math.ceil(H / 2); c.getContext('2d')!.drawImage(x.canvas, 0, 0); x.save(); x.translate(W, H); x.rotate(Math.PI); x.drawImage(c, 0, 0, W, Math.floor(H / 2), 0, 0, W, Math.floor(H / 2)); x.restore();
}
