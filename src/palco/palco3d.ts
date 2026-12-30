import { Ritmo } from './ritmo';
import { cascata, corte, entrega, olhar, quina, relevo, sobremao, virada } from './gestos';
import * as THREE from 'three';
import { ALT, LARG, cruza, assentar, type Base, type CartaPosta, type EventosPalco, type Marca, type Margens, type Palco, type Qualidade, type Realce, type Vista } from './tipos';
import { ESP, acaso, brilho, ambiente, ambientePronto, geometriaCarta, materialCarta, materialMadeira, materialTecido, texturaVersoVazia, unisCarta, type UnisCarta } from './materia';
import { adornos } from './adornos';
import { CLIMA, FILA, Luz, elementoDe } from './luz';
import { Prensa } from '../gravura/prensa';
import type { Cena } from '../gravura/nucleo';
import { FICHAS, montarCarta } from '../cartas';
import { som } from '../som/som';

const cl = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x), mx = (a: number, b: number, t: number) => a + (b - a) * t;
const suave = (t: number) => t * t * (3 - 2 * t), faixa = (a: number, b: number, t: number) => cl((t - a) / (b - a));
interface Tween { t: number; d: number; atraso: number; f: (k: number) => void; fim: () => void }
class Carta {
  malha: THREE.Mesh; u: UnisCarta; base!: Base; y0 = 0; bt: HTMLButtonElement; et: HTMLSpanElement;
  e = { x: 0, y: 0, z: 0, ry: 0, tomba: 0, inc: 0, curva: 0, curvaL: 0, torcao: 0 }; solta = 0; alvoP = new THREE.Vector3(); alvoQ = new THREE.Quaternion(); giro = 0; grande = false; tem = false; nasce = 1; aura = 0; ergue = 0;
  constructor(public d: CartaPosta, g: THREE.BufferGeometry, verso: THREE.Texture, fino: boolean) { this.u = unisCarta(); this.u.uSem.value = d.id.charCodeAt(0) + Number(d.id.slice(1)); this.u.uVerso.value = verso; this.malha = new THREE.Mesh(g, materialCarta(this.u, { fino })); this.malha.castShadow = this.malha.receiveShadow = true; this.malha.matrixAutoUpdate = false; this.bt = document.createElement('button'); this.bt.className = 'carta'; this.bt.type = 'button'; this.bt.dataset.casa = d.casa; this.et = document.createElement('span'); this.et.className = 'etiqueta'; this.bt.append(this.et); }
}
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const _p = V3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _s = V3(1, 1, 1), _m = new THREE.Matrix4(), _e = new THREE.Euler(), _pf = V3(), _qf = new THREE.Quaternion();
const FOV = 30, N_SOMBRA = 90, ACORDADA = 45000; // ms que a mesa segue respirando depois do último gesto da pessoa

export class Palco3D implements Palco {
  readonly tipo = '3d' as const; el: HTMLElement; r: THREE.WebGLRenderer; cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 120); prensa: Prensa;
  private camada = document.createElement('div'); private btMonte = document.createElement('button'); private q: Qualidade = { nivel: 'alta', movimento: true }; private m: Margens = { e: 0, t: 0, d: 0, b: 0 };
  private geo = geometriaCarta(10, 16); private geoB = geometriaCarta(6, 1); private verso: THREE.Texture; private cartas = new Map<string, Carta>(); private tex = new Map<string, Promise<THREE.Texture>>();
  private maco: THREE.InstancedMesh; private curva: THREE.InstancedBufferAttribute; private nMonte = 78; private naMesa = 78; private uMaco = unisCarta(); private onde = { x: 0, z: 0 }; private pose: ((i: number, o: { p: THREE.Vector3; ry: number; rz: number; c: number }) => void) | null = null; private mistura = 0;
  private sombras: THREE.InstancedMesh; private sAlt: THREE.InstancedBufferAttribute; private tecido: THREE.Mesh; private madeira: THREE.Mesh; private luz: THREE.DirectionalLight; private frio: THREE.DirectionalLight; private env?: { dispose(): void }; private mTec = materialTecido(); private mMad = materialMadeira(); private adorno: THREE.Group;
  private ritmo = new Ritmo(); private dprBase = 1; private aproximaMaco = 0;
  private tw: Tween[] = []; private sujo = 2; private raf = 0; private ult = 0; private morto = false; private preso = true; private w = 1; private h = 1;
  private vis: Vista = 'inicio'; private alvo = { c: V3(), d: 6, pit: 0.8, az: 0 }; private cur = { c: V3(), d: 6, pit: 0.8, az: 0, sx: 0, sy: 0 }; private zoom = 1; private pan = V3(); private perto: string | null = null; private caixa = new THREE.Box3(); private lado: 0 | 1 = 0; private penumbra = 0;
  private trazidas: string[] = []; private realces: Realce[] | null = null; private fio?: THREE.Mesh; private ponta = { x: 0, y: 0, ax: 0, ay: 0 };
  private cenas = new Map<string, Cena>(); private montando = new Map<string, Promise<Cena | null>>(); private vivas = new Map<string, { c: Cena; rt: THREE.WebGLRenderTarget; p: number; t: number; toca: boolean; para?: () => void; semente: number; feito: number }>(); private fila = 0;
  private riscos: { m: THREE.InstancedMesh; l: Marca[]; e: HTMLSpanElement[] } | null = null; private podeArrastar = false; private levando: { c: Carta; dx: number; dz: number; moveu: boolean } | null = null;
  readonly luzes = new Luz(); private folego = 0; private toque = 0; private ultAmb = 0; private bal = { x: 0, y: 0 }; private balancava = false; private clima = [1, 1, 1]; private prox: string | null = null; private linhaN = 0; private costurada = ''; private sopros = 0; private solta: (() => void)[] = [];
  private recuo = 0; private noLeque: { total: number; tomadas: Set<number>; i: number | null; linhas: number; dx: number; ergue: Float32Array } | null = null; private obs: ResizeObserver; private arr: { x: number; y: number; px: number; pz: number; dist: number; id: number } | null = null; private dedos = new Map<number, { x: number; y: number }>(); private pinca = 0; private arrastou = false; quadros: number[] = [];

  constructor(pai: HTMLElement, private ev: EventosPalco, q: Qualidade) {
    this.el = document.createElement('div'); this.el.className = 'palco palco3d'; pai.append(this.el); this.q = q;
    this.r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); const r = this.r; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.0; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.domElement.setAttribute('aria-hidden', 'true'); this.el.append(r.domElement); this.camada.className = 'camada'; this.el.append(this.camada);
    r.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (!this.morto) this.ev.perdeu?.(); });
    r.debug.checkShaderErrors = import.meta.env.DEV; this.prensa = new Prensa(r, 768);  this.cena.background = new THREE.Color('#0c0908'); this.cena.fog = new THREE.Fog('#0c0908', 16, 46);
    this.luz = new THREE.DirectionalLight('#ffe2c2', 2.2); this.luz.position.set(4.6, 7.4, -3.2); this.luz.castShadow = true; this.luz.shadow.bias = -0.0006; this.luz.shadow.normalBias = 0.004; this.luz.shadow.radius = 3; this.cena.add(this.luz, this.luz.target); this.frio = new THREE.DirectionalLight('#c9d8f4', 0.9); this.frio.position.set(-5, 6, 2.4); this.cena.add(this.frio);
    this.madeira = new THREE.Mesh(new THREE.PlaneGeometry(90, 70).rotateX(-Math.PI / 2), this.mMad); this.madeira.position.y = -0.03; this.madeira.receiveShadow = true; this.cena.add(this.madeira);
    this.tecido = new THREE.Mesh(new THREE.BufferGeometry(), this.mTec); this.tecido.receiveShadow = this.tecido.castShadow = true; this.cena.add(this.tecido); this.forrar(3.3, 2.5); this.adorno = adornos(); this.cena.add(this.adorno, this.luzes.g); const vivo = () => { this.toque = performance.now(); }; for (const e of ['pointermove', 'pointerdown', 'keydown', 'scroll', 'touchmove']) { window.addEventListener(e, vivo, { passive: true, capture: true }); this.solta.push(() => window.removeEventListener(e, vivo, true)); }
    this.verso = texturaVersoVazia(); void this.textura('verso', true).then((t) => { this.verso = t; this.uMaco.uVerso.value = t; this.cartas.forEach((c) => (c.u.uVerso.value = t)); this.sujo = 2; });
    this.uMaco.uVerso.value = this.verso; this.geoB.setAttribute('sem', new THREE.InstancedBufferAttribute(new Float32Array(78).map((_, i) => i), 1)); this.curva = new THREE.InstancedBufferAttribute(new Float32Array(78 * 3), 3); this.curva.setUsage(THREE.DynamicDrawUsage); this.geoB.setAttribute('curva', this.curva);
    this.maco = new THREE.InstancedMesh(this.geoB, materialCarta(this.uMaco, { instanciado: true, fino: false }), 78); this.maco.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.maco.castShadow = this.maco.receiveShadow = true; this.maco.frustumCulled = false; this.cena.add(this.maco);
    const gs = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); this.sAlt = new THREE.InstancedBufferAttribute(new Float32Array(N_SOMBRA), 1); this.sAlt.setUsage(THREE.DynamicDrawUsage); gs.setAttribute('alt', this.sAlt);
    this.sombras = new THREE.InstancedMesh(gs, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute float alt; varying vec2 v; varying float a; void main(){ v=(uv-.5)*vec2(1.5,2.0); a=alt; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 v; varying float a; void main(){ vec2 d=abs(v)-vec2(${(LARG / 2 - 0.05).toFixed(3)},${(ALT / 2 - 0.05).toFixed(3)}); float s=length(max(d,0.))+min(max(d.x,d.y),0.)-.05; float b=.061+min(.34,a*.58); float k=1.-smoothstep(-b*.6,b,s); gl_FragColor=vec4(.008,.004,.002,k*.68/(1.+a*5.)); }` }), N_SOMBRA); this.sombras.frustumCulled = false; this.sombras.renderOrder = 2; this.sombras.count = 0; this.cena.add(this.sombras);
    this.btMonte.type = 'button'; this.btMonte.className = 'monte'; this.btMonte.addEventListener('click', () => { if (!this.arrastou) this.ev.monte(); }); this.camada.append(this.btMonte);
    this.gestos(); this.obs = new ResizeObserver(() => this.medir()); this.obs.observe(this.el); this.qualidade(q); this.medir(); this.vista('inicio'); Object.assign(this.cur, { c: this.alvo.c.clone(), d: this.alvo.d * 1.12, pit: this.alvo.pit, az: this.alvo.az }); this.raf = requestAnimationFrame(this.laco);
  }
  /** compila os efeitos em segundo plano; a mesa só entra em cena quando desenhar não trava mais o aparelho */
  async preparado(): Promise<this> {
    const am = (await ambientePronto(this.r)) ?? (this.morto ? null : ambiente(this.r)); if (this.morto || !am) { am?.dispose(); return this; } this.env = am; this.cena.environment = am.texture;
    const p = new Carta({ casa: '_', id: 'm00' } as CartaPosta, this.geo, this.verso, this.q.nivel !== 'economica'); p.malha.matrix.makeTranslation(0, -5, 0); this.cena.add(p.malha); this.luzes.mostrarTudo(true); const im = this.quadPrensa(), rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
    try { await this.r.compileAsync(this.cena, this.cam); if (this.q.movimento && !this.morto) { this.r.setRenderTarget(rt); const e = this.r.compileAsync(im.cena, im.cam); this.r.setRenderTarget(null); await Promise.race([e, new Promise((r) => setTimeout(r, 2500))]); } } finally { this.luzes.mostrarTudo(false); this.cena.remove(p.malha); (p.malha.material as THREE.Material).dispose(); rt.dispose(); } this.preso = false; this.sujo = 3; return this;
  }
  private quadPrensa() { return { cena: this.prensa.quadCena, cam: this.prensa.quadCam }; }
  /* ---------- superfície ---------- */
  private forrar(mxx: number, mz: number) { const g = new THREE.PlaneGeometry(mxx * 2, mz * 2, 72, 48).rotateX(-Math.PI / 2), p = g.getAttribute('position') as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), b = Math.min(mxx - Math.abs(x), mz - Math.abs(z)); const q = Math.exp(-Math.max(0, b) * 5); p.setXYZ(i, x + q * 0.035 * Math.sin(z * 3.1 + 1), -0.0015 + q * (0.012 * Math.sin(x * 2.3 + z * 1.7) - 0.012), z + q * 0.03 * Math.sin(x * 2.7)); } g.computeVertexNormals(); this.tecido.geometry.dispose(); this.tecido.geometry = g; (this.mTec.userData.uMeio.value as THREE.Vector2).set(mxx, mz); this.tecido.userData.m = [mxx, mz]; if (this.adorno) this.adorno.userData.ajustar?.(mxx, mz); }
  qualidade(q: Qualidade) { const troca = this.q.nivel !== q.nivel;
    if (troca || this.q.automatica !== q.automatica || !q.movimento) this.ritmo.reiniciar();
    if (!q.movimento && this.q.movimento) {
      this.concluir(); this.parar(); this.folego = this.aproximaMaco = 0;
      this.ponta.x = this.ponta.y = this.bal.x = this.bal.y = 0;
      this.luzes.aquietar();
    }
    this.q = q; this.luzes.nivel(q.nivel); if (!q.movimento) this.luzes.apagarCentelhas(); const dpr = Math.min(window.devicePixelRatio || 1, q.nivel === 'alta' ? 2 : q.nivel === 'media' ? 1.5 : 1); this.dprBase = dpr; this.r.setPixelRatio(dpr); const s = q.nivel === 'alta' ? 2048 : 1024; this.luz.castShadow = q.nivel !== 'economica'; if (this.luz.shadow.mapSize.x !== s) { this.luz.shadow.mapSize.set(s, s); this.luz.shadow.map?.dispose(); this.luz.shadow.map = null as any; } if (troca) this.cartas.forEach((c) => { (c.malha.material as THREE.Material).dispose(); c.malha.material = materialCarta(c.u, { fino: q.nivel !== 'economica' }); }); this.medir(); }
  private medir() { const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1; if (w === this.w && h === this.h && this.sujo) { /* mesmo tamanho */ } this.w = w; this.h = h; this.r.setSize(w, h); this.luzes.tela(h * this.r.getPixelRatio(), FOV); this.cam.aspect = w / h; this.posTrazidas(); this.enquadrar(); if (this.noLeque) this.abrirLeque(); this.sujo = 3; }
  margens(m: Margens) { if (m.e === this.m.e && m.t === this.m.t && m.d === this.m.d && m.b === this.m.b) return; this.m = m; this.posTrazidas(); this.enquadrar(); this.sujo = 3; }
  cadeira(l: 0 | 1) { this.lado = l; this.enquadrar(); }
  /* ---------- câmera ---------- */
  private seguro() { const w = this.w, h = this.h, e = this.m.e, d = w - this.m.d, t = this.m.t, b = h - this.m.b; return { cx: (e + d) / w - 1, cy: 1 - (t + b) / h, hx: Math.max(0.1, (d - e) / w) * 0.95, hy: Math.max(0.1, (b - t) / h) * 0.95 }; }
  vista(v: Vista) { this.vis = v; if (v === 'inicio') { this.zoom = 1; this.pan.set(0, 0, 0); this.perto = null; } this.enquadrar(); }
  aproximar(casa: string | null) { this.perto = casa; this.pan.set(0, 0, 0); this.enquadrar(); }
  ampliar(f: number) { this.zoom = cl(f, 1, 7); if (this.zoom === 1) this.pan.set(0, 0, 0); this.enquadrar(); }
  ampliacao() { return this.zoom; }
  private pontos(): THREE.Vector3[] {
    const P: THREE.Vector3[] = [], q = (x: number, z: number, w: number, h: number) => P.push(V3(x - w, 0, z - h), V3(x + w, 0, z - h), V3(x - w, 0, z + h), V3(x + w, 0, z + h));
    if (this.noLeque) { const { linhas, dx } = this.noLeque, n = Math.ceil(this.noLeque.total / linhas), L = ((n - 1) * dx) / 2 + LARG / 2; q(0, 0, L + 0.1, (linhas * 0.86 + 0.5) / 2 + 0.12); return P; }
    if (this.riscos && !this.cartas.size) { for (const k of this.riscos.l) { const d = Math.abs(((k.rot % 180) + 180) % 180 - 90) < 45; q(k.x * LARG, -k.y * ALT, (d ? ALT : LARG) / 2 + 0.06, (d ? LARG : ALT) / 2 + 0.08); } return P; }
    if (this.vis === 'inicio' || !this.cartas.size) { const est = this.w / this.h < 0.8, { x, z } = this.onde, l = est ? 0.98 : 2.05; q(x, z + 0.05, l, est ? 1.0 : 0.95); P.push(V3(x - l, 0.80, z - 1.42), V3(x + l, 0.80, z - 1.42)); return P; }
    const alvo = this.perto && this.cartas.get(this.perto); if (alvo) { q(alvo.base.x, alvo.base.z, 0.95, 0.95); return P; }
    if (this.nMonte && this.cartas.size < 25 && (this.seguro().hx * this.w) / (this.seguro().hy * this.h) > 1) q(this.onde.x + 0.1, this.onde.z, 0.28, 0.4); this.cartas.forEach((c) => { const d = Math.abs(Math.cos(c.base.ry)) < 0.5; q(c.base.x, c.base.z, (d ? ALT : LARG) / 2 + 0.05, (d ? LARG : ALT) / 2 + 0.07); }); return P;
  }
  private enquadrar() {
    const s = this.seguro(), asp = this.w / this.h, tY = Math.tan((FOV * Math.PI) / 360), tX = tY * asp, reto = (s.hx * asp) / s.hy; const pit = this.noLeque ? 1.12 : this.vis === 'inicio' ? 0.74 : this.vis === 'topo' ? 1.5607 : reto < 0.8 ? 1.24 : 1.02, az = this.lado ? Math.PI : 0;
    const P = this.pontos(), f = V3(-Math.sin(az) * Math.cos(pit), -Math.sin(pit), -Math.cos(az) * Math.cos(pit)), d = V3(Math.cos(az), 0, -Math.sin(az)), u = V3().crossVectors(d, f); const c = V3(); P.forEach((p) => c.add(p)); c.multiplyScalar(1 / P.length); let D = 5;
    for (let k = 0; k < 6; k++) { D = 0.5; let a = 9, b = -9, e = 9, g = -9; for (const p of P) { _p.copy(p).sub(c); const x = _p.dot(d), y = _p.dot(u), w = _p.dot(f); D = Math.max(D, Math.abs(x) / (s.hx * tX) - w, Math.abs(y) / (s.hy * tY) - w); } for (const p of P) { _p.copy(p).sub(c); const w = D + _p.dot(f), x = _p.dot(d) / w, y = _p.dot(u) / w; a = Math.min(a, y); b = Math.max(b, y); e = Math.min(e, x); g = Math.max(g, x); } c.addScaledVector(d, ((e + g) / 2) * D); const n = V3(u.x, 0, u.z); if (n.lengthSq() < 1e-6) n.set(-Math.sin(az), 0, -Math.cos(az)); n.normalize(); c.addScaledVector(n, (((a + b) / 2) * D) / Math.max(0.35, Math.sin(pit))); c.y = 0; }
    this.caixa.setFromPoints(P); if (this.zoom > 1) { c.add(this.pan); c.x = cl(c.x, this.caixa.min.x, this.caixa.max.x); c.z = cl(c.z, this.caixa.min.z, this.caixa.max.z); D /= this.zoom; } D = Math.max(D, 2.1, this.trazidas.length ? this.recuo : 0);
    this.alvo.c.copy(c); this.alvo.d = D; this.alvo.pit = pit; this.alvo.az = az; this.sujo = Math.max(this.sujo, 2);
    const mw = Math.max(3.3, Math.max(Math.abs(this.caixa.min.x), Math.abs(this.caixa.max.x)) + 0.95), mh = Math.max(2.5, Math.max(Math.abs(this.caixa.min.z), Math.abs(this.caixa.max.z)) + 0.95), at = this.tecido.userData.m ?? [0, 0]; if (Math.abs(at[0] - mw) > 0.05 || Math.abs(at[1] - mh) > 0.05) this.forrar(mw, mh);
    this.adorno.visible = mw < 7; this.porVelas(d, u, f, c, D, tX, tY, s.hx / 0.95, s.hy / 0.95);
  }
  /** as velas ficam onde não tapam carta nenhuma: em fila atrás delas, se houver altura; senão, dos dois lados */
  private porVelas(d: THREE.Vector3, u: THREE.Vector3, f: THREE.Vector3, c: THREE.Vector3, D: number, tX: number, tY: number, lx: number, ly: number) {
    const g = this.lado ? -1 : 1, ja = !this.q.movimento; if (this.vis === 'inicio' && !this.noLeque && !this.riscos) { const est = this.w / this.h < 0.8, k = est ? 0.56 : 1; this.luzes.arrumar(FILA.map((x) => [this.onde.x + x * k * g, this.onde.z - 1.42 * g]), est ? 0.8 : 1, ja); return; } if (this.zoom > 1 || this.perto) return;
    const b = this.caixa, x0 = b.min.x, x1 = b.max.x, zt = this.lado ? -b.max.z : b.min.z, zb = this.lado ? -b.min.z : b.max.z, cx = (x0 + x1) / 2, esc = cl(D / 7.2, 0.62, 1.9), pr = (x: number, y: number, z: number) => { _p.set(x, y, z * g).sub(c); const w = D + _p.dot(f); return [_p.dot(d) / (w * tX), _p.dot(u) / (w * tY), w]; };
    let z = zt - 1.6 * esc - 0.4; while (z < zt + 1 && pr(cx, 0.78 * esc, z)[1] > ly * 0.97) z += 0.04; if (z < zt - 0.12 - 0.12 * esc) { z = Math.min(z + 0.05, zt - 0.12 - 0.12 * esc); const meia = (lx * tX * pr(cx, 0, z)[2] - 0.24 * esc) / 1.62, k = cl(meia, 0.30 * esc, esc * 1.15); this.luzes.arrumar(FILA.map((x) => [c.x + x * k, z * g]), Math.min(esc, k * 1.5), ja); return; }
    const dx = 0.24 + 0.16 * esc, h = zb - zt; this.luzes.arrumar(FILA.map((_, i) => { const e = i % 2 ? 1 : -1, n = Math.floor(i / 2); return [e < 0 ? x0 - dx - (n === 1 ? 0.18 * esc : 0) : x1 + dx + (n === 1 ? 0.18 * esc : 0), (zt + h * (0.06 + n * 0.24)) * g]; }), Math.min(esc, 1.25), ja);
  }
  private balancar() { const k = this.q.movimento && !this.noLeque && !this.levando ? 0.06 : 0, x = mx(this.bal.x, this.ponta.ax, k), y = mx(this.bal.y, this.ponta.ay, k), at = Math.abs(x - this.bal.x) + Math.abs(y - this.bal.y) > 0.0004; if (at) { this.bal.x = x; this.bal.y = y; } return at; }
  private porCamera(dt: number) {
    const a = this.alvo, c = this.cur, s = this.seguro(), k = this.q.movimento ? 1 - Math.exp(-dt * 4.2) : 1; let dif = 0; const v = (x: number, y: number) => { const n = Math.abs(y - x) < 1e-4 ? y : mx(x, y, k); dif = Math.max(dif, Math.abs(y - n)); return n; };
    c.c.set(v(c.c.x, a.c.x), 0, v(c.c.z, a.c.z)); c.d = v(c.d, a.d); c.pit = v(c.pit, a.pit); let da = a.az - c.az; while (da > Math.PI + 0.01) da -= 2 * Math.PI; while (da < -Math.PI - 0.01) da += 2 * Math.PI; c.az = v(c.az, c.az + da); c.sx = v(c.sx, s.cx); c.sy = v(c.sy, s.cy);
    const mao = this.q.movimento && !this.noLeque ? this.aproximaMaco : 0;
    const sw = this.vis === 'topo' ? 0 : this.vis === 'inicio' ? 0.055 : 0.016, az = c.az + this.bal.x * sw - mao * .065, pt = c.pit + this.bal.y * sw * 0.5 - mao * .072, cp = Math.cos(pt), sp = Math.sin(pt); const dist = c.d * (1 - mao * .073); this.cam.position.set(c.c.x + Math.sin(az) * cp * dist, sp * dist, c.c.z + Math.cos(az) * cp * dist); this.cam.up.set(-Math.sin(az) * sp, cp, -Math.cos(az) * sp); this.cam.lookAt(c.c); this.cam.near = 0.2; this.cam.far = c.d + 60; (this.cena.fog as THREE.Fog).near = c.d + 5; (this.cena.fog as THREE.Fog).far = c.d + 30; this.cam.updateProjectionMatrix(); this.cam.projectionMatrix.elements[8] = -c.sx; this.cam.projectionMatrix.elements[9] = -c.sy; this.cam.projectionMatrixInverse.copy(this.cam.projectionMatrix).invert(); this.cam.updateMatrixWorld(true);
    return dif > 2e-4;
  }
  /* ---------- tempo ---------- */
  private anima(d: number, f: (k: number) => void, atraso = 0): Promise<void> { if (!this.q.movimento) d = Math.min(d, 0.001), atraso = 0; return new Promise((fim) => { this.tw.push({ t: 0, d: Math.max(0.001, d), atraso, f, fim }); this.sujo = 2; }); }
  /** conclui na hora qualquer movimento em curso; o estado final é sempre o mesmo */
  concluir() { const l = this.tw; this.tw = []; for (const t of l) { t.f(1); t.fim(); } this.sujo = 3; }
  private laco = (agora: number) => {
    if (this.morto) return; this.raf = requestAnimationFrame(this.laco); const cru = (agora - this.ult) / 1000, dt = Math.min(0.085, cru); this.ult = agora; if (document.hidden || this.preso) return; const bal = this.balancar();
    let ativo = false; if (this.tw.length) { ativo = true; const l = this.tw; this.tw = []; const vivos: Tween[] = []; for (const t of l) { if (t.atraso > 0) { t.atraso -= dt; vivos.push(t); continue; } t.t += dt / t.d; const k = Math.min(1, t.t); t.f(k); if (k < 1) vivos.push(t); else t.fim(); } this.tw = vivos.concat(this.tw); }
    const centro = this.mTec.userData.uRoseta;
    const destino = this.vis === 'inicio' && !this.noLeque && !this.riscos ? 1 : .08;
    if (destino !== centro.value) {
      centro.value = this.q.movimento && Math.abs(destino-centro.value) > .005
        ? mx(centro.value, destino, 1-Math.exp(-dt*8)) : destino;
      ativo = true;
    }
    if (this.porCamera(dt)) ativo = true; if (this.q.movimento && this.trazidas.length && !this.vivasTocando()) { const px = this.ponta; const kx = mx(px.x, px.ax, 0.12), ky = mx(px.y, px.ay, 0.12); if (Math.abs(kx - px.x) + Math.abs(ky - px.y) > 0.0006) { px.x = kx; px.y = ky; ativo = true; } }
    if (this.avivar(dt)) ativo = true; const quer = this.q.movimento && this.q.nivel !== 'economica' && agora - this.toque < ACORDADA ? 1 : 0; this.folego = cl(this.folego + (quer ? dt * 1.2 : -dt * 0.5)); const luz = this.luzes.tempo(dt, this.folego); brilho.value = this.luzes.relogio.value;
    if (this.q.automatica && this.q.movimento) {
      this.ritmo.observar(cru * 1000, ativo);
      const dpr = this.ritmo.pixels(this.dprBase);
      if (dpr !== this.r.getPixelRatio()) {
        this.r.setPixelRatio(dpr);
        this.luzes.tela(this.h * dpr, FOV);
        this.sujo = 2;
      }
    }
    if (!ativo && !this.sujo) { // só a luz respira: nada de sombra nem de cartas para recalcular
      if (this.luzes.movendo) { this.desenhar(); return; } if (bal) { this.balancava = true; if (this.trazidas.length) this.desenhar(); else this.desenhar(false); return; } if (this.balancava) { this.balancava = false; this.botoes(); } if (luz) { this.desenhar(false); return; } if (this.folego <= 0.001 || agora - this.ultAmb < 31) return; this.ultAmb = agora; this.desenhar(false); return; }
    if (!ativo) this.sujo--; else this.sujo = 2; if (cru < 1) { this.quadros.push(cru * 1000); if (this.quadros.length > 600) this.quadros.shift(); }
    this.desenhar(); if (!ativo || ++this.fila % 5 === 0) this.botoes();
  };
  private vivasTocando() { for (const v of this.vivas.values()) if (v.toca) return true; return false; }
  private desenhar(tudo = true) {
    if (!tudo) { this.r.shadowMap.needsUpdate = false; this.r.render(this.cena, this.cam); return; }
    // monte
    const o = { p: V3(), ry: 0, rz: 0, c: 0 }; this.maco.count = this.nMonte; for (let i = 0; i < this.nMonte; i++) { o.p.set(this.onde.x + acaso(i, 1) * 0.0045, (i + 0.5) * ESP, this.onde.z + acaso(i, 2) * 0.0045); o.ry = acaso(i, 3) * 0.010; o.rz = 0; o.c = 0; this.pose?.(i, o); _e.set(0, o.ry, Math.PI + o.rz, 'YXZ'); _m.compose(o.p, _q.setFromEuler(_e), _s); // A carta de cima primeiro permite que a GPU descarte as faces cobertas.
      // O leque conserva os índices usados para apontar e escolher.
      const indice = this.noLeque ? i : this.nMonte - i - 1;
      this.maco.setMatrixAt(indice, _m); this.curva.setXYZ(indice, -o.c, 0, 0); } this.maco.instanceMatrix.needsUpdate = true; this.curva.needsUpdate = true;
    // cartas
    let n = 0; const temFio = this.trazidas.length > 0; this.luzes.comecar();
    if (this.nMonte && !this.noLeque && !this.pose && this.maco.visible) { _m.makeTranslation(this.onde.x, 0.001, this.onde.z).multiply(new THREE.Matrix4().makeScale(1.5, 1, 2.0)); this.sombras.setMatrixAt(n, _m); this.sAlt.setX(n++, 0.05); }
    for (const c of this.cartas.values()) { const e = c.e; _e.set(e.inc, e.ry, e.tomba, 'YXZ'); _p.set(e.x, e.y + c.ergue * 0.045, e.z); _q.setFromEuler(_e); if (c.solta > 0.0001) { const k = suave(cl(c.solta)); _pf.copy(c.alvoP).applyMatrix4(this.cam.matrixWorld); const ix = this.trazidas.length > 2 ? 0.4 : 1; _q2.setFromEuler(new THREE.Euler(-this.ponta.y * 0.13 * ix, this.ponta.x * 0.17 * ix, 0)); _qf.copy(this.cam.quaternion).multiply(_q2).multiply(c.alvoQ); if (c.giro) _qf.multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), c.giro)); _p.lerp(_pf, k); _p.y += Math.sin(k * Math.PI) * 0.25; _q.slerp(_qf, k); } c.malha.matrix.compose(_p, _q, _s.setScalar(c.nasce)); _s.setScalar(1); c.malha.matrixWorldNeedsUpdate = true; c.u.uCurva.value.set(e.curva * (Math.cos(e.tomba) < 0 ? -1 : 1), e.curvaL, e.torcao); c.u.uMao.value = c.solta; c.malha.castShadow = c.solta < 0.5; c.malha.renderOrder = c.solta > 0.02 ? 4 : 0; if (c.malha.visible) { const ab = c.d.aberta, k = CLIMA[ab && c.solta > 0.02 ? c.d.id[0] : 'm'].aura, fz = Math.max(c.aura * 0.75, c.solta * 0.42, c.ergue * 0.5, c.d.casa === this.prox && !temFio ? 0.62 : 0); if (fz > 0.004) this.luzes.aura(c.malha.matrix, fz, k, c.solta > 0.02); }
      if (n < N_SOMBRA && c.malha.visible && c.solta < 0.98) { const h = Math.max(0, _p.y - c.y0); _m.makeRotationY(e.ry).setPosition(_p.x - h * .21, Math.max(0.0012, c.y0 - ESP / 2 + 0.0008), _p.z + h * .145).scale(_s.set(1.5 * (.18 + .82 * Math.abs(Math.cos(e.tomba))), 1, 2.0)); _s.setScalar(1); this.sombras.setMatrixAt(n, _m); this.sAlt.setX(n++, h); } }
    this.luzes.fechar(); this.sombras.count = n; this.sombras.instanceMatrix.needsUpdate = true; this.sAlt.needsUpdate = true;

    const pen = 1 - 0.75 * this.penumbra; this.mTec.color.setRGB(pen * this.clima[0], pen * this.clima[1], pen * this.clima[2]); this.mMad.color.setScalar(pen); for (const m of [this.mTec, this.mMad]) (m.userData.uPoca.value as THREE.Vector3).set(this.cur.c.x, this.cur.c.z, cl(this.cur.d * 0.62, 2.6, 16)); this.uMaco.uApaga.value = this.penumbra * 0.8; if (this.fio) this.moverFio();
    const cx = this.cur.c, R = cl(this.cur.d * 0.62, 2.2, 13); this.luz.target.position.copy(cx); this.luz.position.set(cx.x + 4.6, 7.4, cx.z - 3.2); const sc = this.luz.shadow.camera; if (Math.abs(sc.right - R) > 0.2) { sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 0.5; sc.far = 26; sc.updateProjectionMatrix(); } this.r.shadowMap.needsUpdate = this.luz.castShadow; void temFio; this.r.render(this.cena, this.cam);
  }
  /* ---------- botões acessíveis sobre cada carta ---------- */
  private proj(p: THREE.Vector3) { p.project(this.cam); return [(p.x * 0.5 + 0.5) * this.w, (0.5 - p.y * 0.5) * this.h]; }
  private quadro(m: THREE.Matrix4) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const [X, Y] = this.proj(_p.set((x * LARG) / 2, 0, (z * ALT) / 2).applyMatrix4(m)); a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y); } return [a, b, c - a, d - b]; }
  private por(el: HTMLElement, [x, y, w, h]: number[]) { el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; el.style.width = w.toFixed(1) + 'px'; el.style.height = h.toFixed(1) + 'px'; }
  private botoes() { let z = 1; for (const c of this.cartas.values()) { const q = this.quadro(c.malha.matrix); this.por(c.bt, q); c.bt.style.zIndex = String((c.solta > 0.5 ? 200 : 0) + c.base.camada * 20 + (z++ % 20)); c.bt.classList.toggle('mini', q[2] < 58); c.bt.classList.toggle('no-alto', c.solta > 0.5); } if (this.riscos) this.riscos.l.forEach((k, i) => { const [x, y] = this.proj(_p.set((k.x * LARG - (cruza(k, this.riscos!.l) ? ALT * 0.41 : 0)), 0, -k.y * ALT)), a = this.riscos!.e[i]; const [x2] = this.proj(_p.set(k.x * LARG + LARG / 2, 0, -k.y * ALT)); a.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; a.style.maxWidth = Math.max(20, Math.abs(x2 - x) * 1.9) + 'px'; a.classList.toggle('mini', a.classList.contains('cruza') || Math.abs(x2 - x) < 34); }); if (!this.btMonte.hidden) { _m.makeTranslation(this.onde.x, this.nMonte * ESP, this.onde.z); this.por(this.btMonte, this.quadro(_m)); } this.ev.mexeu?.(); }
  /* ---------- texturas ---------- */
  private textura(id: string, grande: boolean) { const k = (grande ? '' : 'mini/') + id; let p = this.tex.get(k); if (!p) { p = (async () => { const b = await (await fetch(`${import.meta.env.BASE_URL}cartas/${k}.webp`)).blob(), bm = await createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), t = new THREE.Texture(bm); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, this.r.capabilities.getMaxAnisotropy()); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; if (!this.morto) this.r.initTexture(t); return t; })(); this.tex.set(k, p); p.catch(() => this.tex.delete(k)); } return p; }
  private async vestir(c: Carta, grande = this.cartas.size <= 24) { if (c.tem && (c.grande || !grande)) return; try { const t = await this.textura(c.d.id, grande); if (c.grande && !grande) return; c.u.uFace.value = t; c.u.uPronta.value = 1; c.tem = true; c.grande = grande; this.sujo = 2; } catch { /* sem rede e sem cópia local: a face fica em papel e o texto continua disponível */ } }
  /* ---------- monte ---------- */
  limpar() { this.costurar(null); this.proxima(null); this.luzes.apagarCentelhas(); this.clima = [1, 1, 1]; this.marcas(null); this.parar(); for (const k of [...this.vivas.keys()]) this.apagarViva(k); this.concluir(); this.trazidas = []; this.el.classList.remove('penumbra'); this.realcar(null); this.penumbra = 0; for (const c of this.cartas.values()) { this.cena.remove(c.malha); (c.malha.material as THREE.Material).dispose(); c.bt.remove(); } this.cartas.clear(); this.noLeque = null; this.pose = null; this.zoom = 1; this.pan.set(0, 0, 0); this.perto = null; for (const [k, p] of this.tex) if (k !== 'verso') { void p.then((t) => t.dispose()); this.tex.delete(k); } this.onde = { x: 0, z: 0 }; this.soltarCenas(0); this.enquadrar(); }
  monte(n: number, rotulo = 'Baralho') { this.nMonte = Math.max(0, Math.min(78, n)); this.naMesa = this.nMonte; this.btMonte.hidden = !n; this.btMonte.setAttribute('aria-label', rotulo); this.noLeque = null; this.pose = null; if (!this.cartas.size) this.onde = { x: 0, z: 0 }; this.enquadrar(); this.sujo = 3; }
  async embaralhar() {
    this.concluir(); const n = this.nMonte, k = this.mistura++ % 3, { x: X, z: Z } = this.onde; if (!this.q.movimento) { som.cascata(20, 0.4); await this.anima(0.12, () => {}); return; }
    if (k === 0) { // cascata: dois montes, polegares soltam as cartas, ponte e acerto
      const L = new Int8Array(n), J = new Uint8Array(n); let a = 0, b = 0, g = 1, s = 1; for (let i = 0; i < n; i++) { if (g-- <= 0) { s = -s; g = Math.floor((acaso(i, 7) + 1) * 1.3); } if (a > n * 0.55) s = 1; if (b > n * 0.55) s = -1; L[i] = s; J[i] = s < 0 ? a++ : b++; } window.setTimeout(() => som.cascata(38, 0.62), 430); som.deslizar(0.6);
      await this.anima(1.75, (t) => {
        this.aproximaMaco = suave(faixa(0, .29, t)) * (1 - suave(faixa(.70, 1, t)));
        this.pose = t >= 1 ? null : (i, o) => {
          const g = cascata(t, i, n, L[i], J[i], a, ESP);
          o.p.set(X + g.x + (o.p.x - X) * g.alinha, g.y, Z + (o.p.z - Z) * g.alinha);
          o.ry *= g.alinha; o.rz = g.inclinacao; o.c = g.curva;
        };
      });
    } else if (k === 1) { // sobremão: blocos passam por cima
      const c = [0, 0.18, 0.36, 0.52, 0.70, 0.86, 1].map((q) => Math.round(q * n)); for (let i = 0; i < 6; i++) window.setTimeout(() => som.deslizar(0.7), 90 + i * 230);
      await this.anima(1.6, (t) => {
        this.aproximaMaco = .72 * suave(faixa(0, .23, t)) * (1 - suave(faixa(.65, 1, t)));
        this.pose = t >= 1 ? null : (i, o) => {
          let b = 0; while (i >= c[b + 1]) b++;
          const g = sobremao(t, b);
          o.p.x += g.x; o.p.y += g.altura; o.p.z += g.z; o.rz = g.inclinacao; o.c = g.curva;
        };
      });
    } else { // lavagem: as cartas giram sobre o tecido
      window.setTimeout(() => som.deslizar(1), 60); for (let i = 0; i < 5; i++) window.setTimeout(() => som.cascata(12, 0.3, 0.6), 200 + i * 220);
      await this.anima(2.0, (t) => { this.pose = t >= 1 ? null : (i, o) => { const ab = suave(faixa(0, 0.26, t)) * (1 - suave(faixa(0.70, 0.95, t))), an = i * 2.399 + t * (4.2 + acaso(i, 4) * 1.6), r = (0.35 + 0.85 * Math.sqrt((i + 0.5) / n)) * ab; o.p.x += Math.cos(an) * r * 1.25; o.p.z += Math.sin(an) * r * 0.72; // Não reduzir o ângulo módulo π a cada quadro: isso fazia o verso saltar.
        o.ry += ab * (acaso(i, 5) * 1.2 + (t - .48) * (4.2 + acaso(i, 4) * 1.6));
        o.p.y = mx((i + 0.5) * ESP, (0.5 + ((i * 7) % 9) + i / n * .85) * ESP, ab);
       }; });
    } this.pose = null; som.pousar(0.8); this.sujo = 2;
  }
  previaCorte(k: number | null) { if (k === null) { this.pose = null; this.sujo = 2; return; } const n = this.nMonte; this.pose = (i, o) => { if (i >= n - k) { o.p.y += 0.16; o.p.x += 0.05; o.rz = -0.05; } }; this.sujo = 2; }
  async cortar(k: number) { this.tw.length && this.concluir(); const n = this.nMonte;
    som.deslizar(0.8);
    let pousou = false;
    await this.anima(1.15, (t) => {
      if (!pousou && t >= .83) { som.pousar(1); pousou = true; }
      const g = corte(t, (n - k) * ESP, k * ESP);
      this.pose = t >= 1 ? null : (i, o) => {
        const cima = i >= n - k;
        o.p.x += cima ? g.xTopo : g.xBase;
        o.p.y += cima ? g.yTopo : g.yBase;
        o.rz = cima ? g.inclinacao : 0;
      };
    });
    this.pose = null; this.sujo = 2;
  }
  /* ---------- leque ---------- */
  leque(total: number | null, tomadas: number[] = []) { if (total === null) { if (!this.noLeque) return; this.noLeque = null; this.pose = null; this.enquadrar(); this.sujo = 3; return; } const novo = !this.noLeque; this.noLeque = { total, tomadas: new Set(tomadas), i: null, linhas: 1, dx: 0.1, ergue: this.noLeque?.ergue ?? new Float32Array(total) }; this.btMonte.hidden = true; this.abrirLeque(); if (novo && this.q.movimento) { const f = this.pose!; som.cascata(44, 0.8); void this.anima(1.0, (t) => { this.pose = t >= 1 ? f : (i, o) => { const a = { p: o.p.clone(), ry: o.ry, rz: 0, c: 0 }; f(i, a); const k = suave(faixa((i / total) * 0.5, (i / total) * 0.5 + 0.5, t)); o.p.lerp(a.p, k); o.p.y += Math.sin(k * Math.PI) * 0.10; o.ry = mx(o.ry, a.ry, k); }; }); } }
  private abrirLeque() { const L = this.noLeque!; const s = this.seguro(), reto = (s.hx * this.w) / (s.hy * this.h); L.linhas = reto > 2.0 ? 2 : reto > 1.1 ? 3 : reto > 0.72 ? 4 : 6; const n = Math.ceil(L.total / L.linhas); L.dx = 0.135; const alto = L.linhas * 0.86; this.nMonte = L.total; this.pose = (i, o) => { const j = L.total - 1 - i, li = Math.floor(j / n), k = j % n, u = (k - (n - 1) / 2) / Math.max(1, (n - 1) / 2); if (L.tomadas.has(j)) { o.p.set(0, -1, 0); return; } const er = L.ergue[j]; o.p.set(u * ((n - 1) / 2) * L.dx, ESP * (0.6 + k * 0.55) + er * 0.07, (li + 0.5) * 0.86 - alto / 2 + u * u * 0.10 - er * 0.20); o.ry = -u * 0.10; o.rz = -0.012; }; this.enquadrar(); this.sujo = 3; }
  apontar(i: number | null) { const L = this.noLeque; if (!L || L.i === i) return; const velho = L.i; L.i = i; void this.anima(0.13, (k) => { if (velho !== null && velho !== L.i) L.ergue[velho] = Math.min(L.ergue[velho], 1 - k); if (i !== null) L.ergue[i] = Math.max(L.ergue[i], L.i === i ? k : 0); }); this.sujo = 2; }
  private sobLeque(e: PointerEvent): number | null { const L = this.noLeque; if (!L) return null; const b = this.el.getBoundingClientRect(), rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), this.cam); this.maco.computeBoundingSphere(); const h = rc.intersectObject(this.maco, false).filter((x) => x.instanceId !== undefined); if (!h.length) return null; const j = L.total - 1 - h[0].instanceId!; return L.tomadas.has(j) ? null : j; }
  /* ---------- casas riscadas no tecido ---------- */
  marcas(l: Marca[] | null) {
    if (this.riscos) { this.cena.remove(this.riscos.m); this.riscos.m.geometry.dispose(); (this.riscos.m.material as THREE.Material).dispose(); this.riscos.m.dispose(); this.riscos.e.forEach((e) => e.remove()); this.riscos = null; } this.sujo = 3; if (!l?.length) { this.maco.visible = true; this.btMonte.hidden = !this.nMonte || this.cartas.size > 0; this.enquadrar(); return; }
    const g = new THREE.PlaneGeometry(LARG + 0.06, ALT + 0.06).rotateX(-Math.PI / 2), op = { value: 0 }, m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { op }, vertexShader: 'varying vec2 v; varying float s; void main(){ v=(uv-.5)*vec2(.76,1.26); s=float(gl_InstanceID); gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; varying float s; uniform float op; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); } void main(){ vec2 w=v+(vec2(n(v*9.+s),n(v*9.+s+5.))-.5)*.012; vec2 d=abs(w)-vec2(.35-.05,.6-.05); float q=length(max(d,0.))+min(max(d.x,d.y),0.)-.05; float a=smoothstep(.011+fwidth(q),.004,abs(q)); a*=.45+.75*n(v*150.+s*3.); float de=step(q,0.)*.05; gl_FragColor=vec4(.93,.87,.74,(a*.85+de)*op); }' }), l.length); m.frustumCulled = false; m.renderOrder = 1;
    l.forEach((k, i) => { _m.makeRotationY((k.rot * Math.PI) / 180).setPosition(k.x * LARG, 0.004 + i * 0.0002, -k.y * ALT); m.setMatrixAt(i, _m); }); this.cena.add(m); const e = l.map((k) => { const x = document.createElement('span'); x.className = 'marca' + (cruza(k, l) ? ' cruza' : ''); const b = document.createElement('b'); b.textContent = k.num; x.append(b, k.nome); this.camada.append(x); return x; }); this.riscos = { m, l, e }; this.maco.visible = false; this.btMonte.hidden = true; void this.anima(0.8, (t) => { op.value = t; }); this.enquadrar();
  }
  arrastavel(sim: boolean) { this.podeArrastar = sim; }
  private noTecido(e: PointerEvent) { const b = this.el.getBoundingClientRect(), rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), this.cam); return rc.ray.intersectPlane(new THREE.Plane(V3(0, 1, 0), 0), V3()); }
  /* ---------- cartas na mesa ---------- */
  async dispor(cs: CartaPosta[], animado: boolean) {
    if (this.riscos) this.marcas(null); const eraLeque = !!this.noLeque; this.noLeque = null; this.pose = null; const bases = assentar(cs), casas = new Set(cs.map((c) => c.casa)); for (const [k, c] of this.cartas) if (!casas.has(k)) { this.cena.remove(c.malha); (c.malha.material as THREE.Material).dispose(); c.bt.remove(); this.cartas.delete(k); }
    if (this.vis === 'inicio') this.vis = 'sentada'; const novas: Carta[] = []; const velho = { ...this.onde };
    cs.forEach((d, i) => { let c = this.cartas.get(d.casa); if (c && c.d.id !== d.id) { this.apagarViva(d.casa); this.cena.remove(c.malha); c.bt.remove(); this.cartas.delete(d.casa); c = undefined; } if (!c) { c = new Carta(d, this.geo, this.verso, this.q.nivel !== 'economica'); this.cartas.set(d.casa, c); this.cena.add(c.malha); this.camada.append(c.bt); const eu = c; c.bt.addEventListener('click', () => { if (!this.arrastou) this.ev.carta(d.casa); }); const er = (v: number) => { const a = eu.ergue; void this.anima(0.16, (k) => { eu.ergue = mx(a, v, suave(k)); }); }; c.bt.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') er(1); }); c.bt.addEventListener('pointerleave', () => { if (eu.ergue > 0) er(0); }); novas.push(c); } else { this.cartas.delete(d.casa); this.cartas.set(d.casa, c); this.camada.append(c.bt); } c.d = d; c.base = bases[i]; c.y0 = ESP / 2 + bases[i].camada * ESP; c.bt.setAttribute('aria-label', d.rotulo); c.et.textContent = d.curto ?? d.num ?? ''; c.bt.classList.toggle('aberta', d.aberta); if (d.aberta) void this.vestir(c); });
    const por = (c: Carta) => { c.e.x = c.base.x; c.e.z = c.base.z; c.e.y = c.y0; c.e.ry = c.base.ry; c.e.tomba = c.d.aberta ? 0 : Math.PI; c.e.inc = 0; c.e.curva = 0; c.e.curvaL = 0; c.e.torcao = 0; };
    // o monte vai para um canto fora da tiragem
    let ax = 0, bx = 0, bz = 0; bases.forEach((b) => { ax = Math.min(ax, b.x); bx = Math.max(bx, b.x); bz = Math.max(bz, b.z); }); const s = this.seguro(), largo = (s.hx * this.w) / (s.hy * this.h) > 1; this.onde = largo ? { x: ax - 1.05, z: bz } : { x: ax + 0.0, z: bz + 1.55 }; this.btMonte.hidden = true; const resto = Math.max(0, this.naMesa - novas.filter((c) => c.d.casa !== 'S').length); this.enquadrar(); this.cartas.forEach((c) => { if (!novas.includes(c)) por(c); });
    if (!animado || !this.q.movimento || !novas.length) { novas.forEach(por); this.nMonte = this.naMesa = resto; if (novas.length && animado) som.cascata(Math.min(12, novas.length), 0.3); this.sujo = 3; return; }
    const passo = Math.min(0.17, 4.2 / novas.length), de = eraLeque ? { x: 0, z: 1.2 } : velho, canto = { ...this.onde }; this.onde = { ...de }; void this.anima(0.6, (k) => { this.onde = { x: mx(de.x, canto.x, suave(k)), z: mx(de.z, canto.z, suave(k)) }; }); let saiu = 0; const total = this.naMesa; this.nMonte = total;
    await Promise.all(novas.map((c, i) => { por(c); const f = { ...c.e }; c.malha.visible = false; const dist = Math.hypot(f.x - canto.x, f.z - canto.z), d = 0.42 + Math.min(0.3, dist * 0.045); let ini = false, caiu = false, topo = 0; return this.anima(d + 0.16, (t) => { if (!ini) { ini = true; c.malha.visible = true; saiu++; this.nMonte = Math.max(resto, total - saiu); topo = (this.nMonte + .5) * ESP; som.deslizar(0.5); }
      const contato = d / (d + .16), k = faixa(0, contato, t);
      const g = entrega(k, faixa(contato, 1, t), dist);
      const origem = Math.max(0, total - i - 1);
      const x = this.onde.x + acaso(origem, 1) * .0045, z = this.onde.z + acaso(origem, 2) * .0045;
      const lado = f.x > canto.x ? -1 : 1;
      const pulso = quina(k, lado);
      // A curva lateral é perpendicular ao caminho, inclusive nos lançamentos verticais.
      const dx = (f.x - canto.x) / Math.max(.5, dist), dz = (f.z - canto.z) / Math.max(.5, dist);
      c.e.x = mx(x, f.x, g.avanco) - dz * pulso.lateral;
      c.e.z = mx(z, f.z, g.avanco) + dx * pulso.lateral;
      c.e.y = mx(topo, f.y, g.queda) + g.altura;
      const angulo = Math.atan2(Math.sin(f.ry), Math.cos(f.ry));
      c.e.ry = mx(acaso(origem, 3) * .010, angulo, suave(k)) + lado * .34 * g.pulso;
      c.e.inc = g.inclinacao; c.e.curva = g.curva;
      const sinal = c.d.aberta ? 1 : -1;
      c.e.torcao = pulso.torcao * sinal; c.e.curvaL = pulso.longitudinal * sinal;
      if (k >= 1 && !caiu) { caiu = true; som.pousar(0.45); if (this.q.nivel !== 'economica') this.luzes.soltar('giz', c.malha.matrix); } if (t >= 1) { c.e.ry = f.ry; c.e.x = f.x; c.e.z = f.z; c.e.y = f.y; c.e.curva = 0; c.e.inc = 0; } }, 0.5 + i * passo); })); this.nMonte = this.naMesa = resto; this.sujo = 2;
  }
  rotular(casa: string, r: string) { const c = this.cartas.get(casa); if (c) { c.bt.setAttribute('aria-label', r); c.d.rotulo = r; } }
  async revelar(casa: string, animado = true) { const c = this.cartas.get(casa); if (!c) return; const era = c.d.aberta; c.d.aberta = true; c.bt.classList.add('aberta'); await this.vestir(c); if (era) return; const y = c.y0; if (!animado || !this.q.movimento) { c.e.tomba = 0; this.sujo = 3; som.virar(0.5); return; } som.virar(0.9); let pousou = false; c.u.uImp.value = 0; void this.anima(1.7, (k) => { c.u.uImp.value = k; }, 0.24); void this.anima(0.01, () => this.luzes.soltar(elementoDe(c.d.id), c.malha.matrix, c.d.inv), 0.62);
    await this.anima(0.78, (t) => {
      const g = virada(t);
      c.e.tomba = g.tomba; c.e.y = y + g.altura; c.e.curva = g.curva; c.e.inc = g.inc;
      if (!pousou && t >= .86) { som.pousar(.7); pousou = true; }
    });
  }
  /* ---------- trazer para perto, realçar e ligar ---------- */
  private posTrazidas() { const l = this.trazidas.map((k) => this.cartas.get(k)!).filter(Boolean), n = l.length; if (!n) { this.recuo = 0; return; } const s = this.seguro(), asp = this.w / this.h, tY = Math.tan((FOV * Math.PI) / 360), tX = tY * asp, reto = (s.hx * asp) / s.hy, gap = 0.12; let cols = n; if (n > 2 && reto < 1.5) cols = Math.ceil(n / 2); if (n === 2 && reto < 0.75) cols = 2; const li = Math.ceil(n / cols), W = cols * LARG + (cols - 1) * gap, H = li * ALT + (li - 1) * gap, d = Math.max(H / (0.90 * 2 * tY * s.hy), W / (0.90 * 2 * tX * s.hx), 1.0); /* a câmera recua o bastante para a carta erguida não atravessar a mesa */ const pit = this.vis === 'topo' ? 1.5607 : this.vis === 'inicio' ? 0.74 : reto < 0.8 ? 1.24 : 1.02; this.recuo = d + ((H / 2) * Math.cos(pit) + 0.18) / Math.sin(pit); l.forEach((c, i) => { const ln = Math.floor(i / cols), nc = ln === li - 1 ? n - ln * cols : cols, cl_ = i % cols; c.alvoP.set((cl_ - (nc - 1) / 2) * (LARG + gap), ((li - 1) / 2 - ln) * (ALT + gap), -d); c.alvoQ.setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)); if (c.d.inv) c.alvoQ.multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), Math.PI)); }); this.sujo = 3; }
  async trazer(casas: string[] | null) {
    const novo = (casas ?? []).filter((k) => this.cartas.has(k)), antes = this.trazidas.filter((k) => !novo.includes(k)); if (novo.join() === this.trazidas.join()) return; antes.forEach((k) => this.apagarViva(k)); if (novo.length) this.costurar(null); this.trazidas = novo; this.ponta.ax = this.ponta.ay = 0; this.realcar(null); if (novo.length) { this.posTrazidas(); novo.forEach((k) => void this.vestir(this.cartas.get(k)!, true)); som.deslizar(0.7); } else this.recuo = 0; this.enquadrar();
    this.el.classList.toggle('penumbra', novo.length > 0); const c0 = this.clima.slice(), c1 = novo.length === 1 && this.cartas.get(novo[0])!.d.aberta ? CLIMA[this.cartas.get(novo[0])!.d.id[0]].tinge : [1, 1, 1], p0 = this.penumbra, p1 = novo.length ? 1 : 0, de = new Map([...this.cartas].map(([k, c]) => [k, [c.solta, c.u.uApaga.value, c.giro]])); await this.anima(novo.length ? 0.62 : 0.5, (t) => { const k = suave(t); this.penumbra = mx(p0, p1, k); for (let i = 0; i < 3; i++) this.clima[i] = mx(c0[i], c1[i], k); for (const [id, c] of this.cartas) { const [s0, a0, g0] = de.get(id) ?? [0, 0, 0], v = novo.includes(id); if (!v && this.trazidas.includes(id)) continue; c.solta = mx(s0, v ? 1 : 0, k); c.u.uApaga.value = mx(a0, v ? 0 : p1 * 0.85, k); if (!v) c.giro = g0 * (1 - k); } });
  }
  girar(casa: string) { const c = this.cartas.get(casa); if (!c) return; const g = c.giro, a = Math.abs(g) > 0.1 ? 0 : Math.PI; void this.anima(0.5, (t) => { c.giro = mx(g, a, suave(t)); }); }
  realcar(r: Realce[] | null, comFio = false) {
    const velho = this.realces; this.realces = r; if (this.fio) { this.cena.remove(this.fio); this.fio.geometry.dispose(); (this.fio.material as THREE.Material).dispose(); this.fio = undefined; } if (velho) for (const k of velho) { const c = this.cartas.get(k.casa); if (c && !r?.some((x) => x.casa === k.casa)) { const w = c.u.uFoco.value.w; void this.anima(0.25, (t) => { if (!this.realces?.some((x) => x.casa === k.casa)) c.u.uFoco.value.w = w * (1 - t); }); } } if (!r) { this.sujo = 2; return; }
    r.forEach((k, i) => { const c = this.cartas.get(k.casa); if (!c) return; const f = c.u.uFoco.value; f.set(k.x, k.y, k.r, 0); void this.anima(0.5, (t) => { if (this.realces === r) f.w = suave(t); }, 0.12 + i * 0.28); });
    if (comFio && r.length > 1) { const g = new THREE.CylinderGeometry(1, 1, 1, 7, 64, true), m = new THREE.ShaderMaterial({ uniforms: { uA: { value: V3() }, uB: { value: V3() }, uC: { value: V3() }, uD: { value: V3() }, uAte: { value: 0 }, uR: { value: 0.0075 } }, vertexShader: 'uniform vec3 uA,uB,uC,uD; uniform float uR; varying float t; varying vec3 n; varying float a_; vec3 c(float t){ float s=1.-t; return s*s*s*uA+3.*s*s*t*uB+3.*s*t*t*uC+t*t*t*uD; } void main(){ t=uv.y; a_=uv.x; vec3 p=c(t), d=normalize(c(min(1.,t+.01))-c(max(0.,t-.01))); vec3 v=normalize(cameraPosition-p), x=normalize(cross(d,v)), y=cross(x,d); vec3 l=normal.x*x+normal.z*y; n=normalize((viewMatrix*vec4(l,0.)).xyz); gl_Position=projectionMatrix*viewMatrix*vec4(p+l*uR,1.); }', fragmentShader: 'varying float t; varying vec3 n; varying float a_; uniform float uAte; void main(){ if(t>uAte) discard; float tor=.5+.5*sin((t*150.+a_*6.2832)); float l=.55+.45*max(0.,dot(n,normalize(vec3(.4,.7,.6)))); vec3 c=mix(vec3(.42,.075,.02),vec3(.86,.24,.06),tor)*l; gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.); }' }); this.fio = new THREE.Mesh(g, m); this.fio.frustumCulled = false; this.fio.renderOrder = 6; this.cena.add(this.fio); const f = this.fio; void this.anima(0.95, (t) => { m.uniforms.uAte.value = suave(t); }, 0.55); window.setTimeout(() => { if (this.fio === f) som.fio(); }, 520); }
    this.sujo = 2;
  }
  private moverFio() { const r = this.realces; if (!r || r.length < 2 || !this.fio) return; const pt = (k: Realce) => { const c = this.cartas.get(k.casa)!; return V3((k.x - 0.5) * LARG, ESP * 2, (k.y - 0.5) * ALT).applyMatrix4(c.malha.matrix); }; const a = pt(r[0]), b = pt(r[1]), u = (this.fio.material as THREE.ShaderMaterial).uniforms, paraCam = V3().copy(this.cam.position).sub(a).normalize(), up = V3(0, 1, 0).applyQuaternion(this.cam.quaternion), L = a.distanceTo(b); u.uA.value.copy(a); u.uD.value.copy(b); u.uB.value.copy(a).lerp(b, 0.25).addScaledVector(paraCam, 0.16 * L).addScaledVector(up, -0.20 * L); u.uC.value.copy(a).lerp(b, 0.75).addScaledVector(paraCam, 0.16 * L).addScaledVector(up, -0.20 * L); }
  /* ---------- luz com função ---------- */
  velas(n: number) { const m = this.luzes.velas(n, !this.q.movimento); if (m > 0) { som.toca('sopro', 6, 0.35, 0.5); window.setTimeout(() => som.toca('brinde', 1, 0.10, 1.2), 160); } this.sujo = 2; }
  proxima(casa: string | null) { if (this.prox === casa) return; this.prox = casa; this.sujo = 2; }
  costurar(casas: string[] | null) {
    const l = (casas ?? []).filter((k, i, a) => this.cartas.has(k) && k !== a[i - 1]), chave = l.join(); if (chave === this.costurada) return; if (l.length && this.trazidas.length) return; this.costurada = chave; const id = ++this.linhaN; this.luzes.costura(null); for (const c of this.cartas.values()) if (c.aura > 0) { const a = c.aura; void this.anima(0.35, (t) => { if (id === this.linhaN) c.aura = a * (1 - t); }); } this.sujo = 2; if (!l.length) return;
    const cs = l.map((k) => this.cartas.get(k)!), s = this.lado ? 1 : -1, pts = cs.map((c) => V3(c.base.x, c.y0 + 0.012, c.base.z + s * (Math.abs(Math.cos(c.base.ry)) < 0.5 ? LARG : ALT) * 0.43)), HOP = 0.72; cs.forEach((c, i) => { void this.anima(0.45, (t) => { if (id === this.linhaN) c.aura = Math.max(c.aura, suave(t)); }, 0.3 + i * HOP); if (this.q.movimento) window.setTimeout(() => { if (id === this.linhaN) som.toca('brinde', i * 2, 0.10, 1.1); }, (0.3 + i * HOP) * 1000); });
    const f = this.luzes.costura(pts), n = pts.length - 1; if (f) void this.anima(n * HOP, (t) => { if (id !== this.linhaN) return; const p = t * n, i = Math.floor(p); f(t >= 1 ? n + 3 : i + suave(p - i)); }, 0.45);
  }
  async respirar(ciclos: number, diz: (fase: 'dentro' | 'fora' | 'fim', i: number) => void) { const id = ++this.sopros, vai = (d: number, a: number, b: number) => this.anima(d, (t) => { if (id === this.sopros) this.luzes.sopro(mx(a, b, suave(t))); }); for (let i = 0; i < ciclos; i++) { diz('dentro', i); await vai(4, 0, 1); if (id !== this.sopros) return; diz('fora', i); await vai(6, 1, 0); if (id !== this.sopros) return; } diz('fim', ciclos); }
  pararRespiro() { this.sopros++; this.luzes.sopro(0); this.sujo = 2; }
  /* ---------- a gravura viva ---------- */
  preparar(id: string) { if (this.cenas.has(id) || this.montando.has(id)) return; /* montar uma cena ocupa o processador por um instante: espera a mesa ficar quieta */ let quieta = 0; const go = () => { if (this.morto || this.cenas.has(id)) return; quieta = this.tw.length || this.vivasTocando() || this.luzes.movendo ? 0 : quieta + 1; if (quieta < 4) { setTimeout(go, 180); return; } void this.cenaDe(id); }; setTimeout(go, 120); }
  private cenaDe(id: string) { const c = this.cenas.get(id); if (c) return Promise.resolve(c); let p = this.montando.get(id); if (!p) { p = montarCarta(id).then(async (c) => { if (!this.morto) await Promise.race([this.r.compileAsync(c.cena, c.cam), new Promise((r) => setTimeout(r, 1500))]).catch(() => {}); this.montando.delete(id); if (this.morto) { c.dispor(); return null; } this.cenas.set(id, c); this.soltarCenas(4); this.aquecer(c); return c; }).catch((e) => { this.montando.delete(id); console.error('cena ' + id, e); return null; }); this.montando.set(id, p); } return p; }
  /** imprime uma vez em miniatura assim que a cena fica pronta: envia malhas e compila antes de a carta virar */
  private aquecer(c: Cena) { if (!this.q.movimento) return; const rt = new THREE.WebGLRenderTarget(63, 104, { depthBuffer: false }); try { c.ir(0, 0); this.prensa.imprimir(c, rt, 63, 104, { ss: 1, semente: 1, vida: 0.5, par: [0, 0] }); } finally { rt.dispose(); } }
  private soltarCenas(max: number) { for (const [id, c] of this.cenas) { if (this.cenas.size <= max) break; if ([...this.vivas.values()].some((v) => v.c === c)) continue; c.dispor(); this.cenas.delete(id); } }
  private tamRT() {
    const limite = this.ritmo.nivel === 2 ? 315 : this.ritmo.nivel === 1 ? 441 : 756;
    const w = Math.min(limite, this.q.nivel === 'alta' ? (this.trazidas.length ? 756 : 504) : this.q.nivel === 'media' ? 504 : 378); return [w, Math.round((w * 104) / 63)]; }
  private async acender(casa: string) { const c = this.cartas.get(casa); if (!c) return null; let v = this.vivas.get(casa); if (v) return v; const cena = await this.cenaDe(c.d.id); if (!cena || this.morto || this.cartas.get(casa) !== c) return null; v = this.vivas.get(casa); if (v) return v; const [w, h] = this.tamRT(), rt = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true }); rt.texture.anisotropy = 4; v = { c: cena, rt, p: 1, t: 0, toca: false, semente: c.d.id.charCodeAt(0) + +c.d.id.slice(1), feito: -1 }; this.vivas.set(casa, v); c.u.uViva.value = rt.texture; return v; }
  private apagarViva(casa: string) { const v = this.vivas.get(casa), c = this.cartas.get(casa); if (!v) return; v.toca = false; v.para?.(); this.vivas.delete(casa); if (c) { c.u.uVida.value = 0; c.u.uViva.value = null; } v.rt.dispose(); this.sujo = 2; }
  async viver(casa: string, reduzido?: { x: number; y: number; r: number }[]) {
    const c = this.cartas.get(casa); if (!c || !c.d.aberta) return; if (!this.q.movimento) { const f = FICHAS[c.d.id]; void f; for (const k of (reduzido ?? []).slice(0, 3)) { c.u.uFoco.value.set(k.x, k.y, k.r, 1); this.sujo = 3; await new Promise((s) => setTimeout(s, 900)); } if (!this.realces) c.u.uFoco.value.w = 0; this.sujo = 3; return; }
    const v = await this.acender(casa); if (!v) return;
    if (!this.q.movimento) { this.apagarViva(casa); return; }
    v.para?.(); v.p = 0; v.t = 0; v.toca = true; v.feito = -1; const f = FICHAS[c.d.id]; if (f) som.carta(f.som, v.c.dur); await new Promise<void>((fim) => { v.para = () => { v.para = undefined; fim(); }; this.sujo = 2; }); if (!this.trazidas.includes(casa)) { const v2 = this.vivas.get(casa); if (v2 === v) { await this.anima(0.35, (t) => { c.u.uVida.value = 1 - t; }); if (!this.trazidas.includes(casa)) this.apagarViva(casa); } }
  }
  parar() { som.calar(); for (const [k, v] of [...this.vivas]) { v.toca = false; v.p = 1; v.feito = -1; v.para?.(); if (!this.trazidas.includes(k)) this.apagarViva(k); } this.sujo = 2; }
  congelar(casa: string, p: number) { void this.acender(casa).then((v) => { if (!v) return; v.toca = false; v.para?.(); v.p = cl(p); v.feito = -1; som.calar(); const c = this.cartas.get(casa); if (c) c.u.uVida.value = 1; this.sujo = 2; }); }
  progresso(casa: string) { return this.vivas.get(casa)?.p ?? 1; }
  private avivar(dt: number) {
    let at = false;
    for (const [k, v] of this.vivas) {
      const c = this.cartas.get(k); if (!c) continue;
      if (v.toca) {
        v.t += dt; v.p = Math.min(1, v.t / v.c.dur); at = true;
        c.u.uVida.value = Math.max(c.u.uVida.value, suave(Math.min(1, v.t / .16)));
        if (v.p >= 1) { v.toca = false; v.feito = -1; }
      }
      const perto = this.trazidas.includes(k), sg = c.d.inv !== (Math.abs(c.giro) > .1) ? -1 : 1;
      const par: [number, number] = perto && this.q.movimento ? [this.ponta.x * .55 * sg, this.ponta.y * .4 * sg] : [0, 0];
      const instante = this.q.movimento ? v.p : 1, sobria = elementoDe(c.d.id) === 'cinza';
      if (instante > 0 && instante < 1) {
        const [x, y] = olhar(instante, sobria);
        par[0] += x; par[1] += y;
      }
      const marca = v.p * 1000 + par[0] * 97 + par[1] * 31;
      if (Math.abs(marca - v.feito) < .02) { if (!v.toca) v.para?.(); continue; }
      if ((this.q.nivel === 'economica' || this.ritmo.nivel === 2) && v.toca && this.fila % 2 && dt < .033) continue;
      v.feito = marca; v.c.ir(v.p, v.toca ? v.t : v.p * v.c.dur);
      this.prensa.imprimir(v.c, v.rt, v.rt.width, v.rt.height, { ss: 1, semente: v.semente, ...relevo(instante, sobria), par });
      if (perto && !v.toca) c.u.uVida.value = 1;
      at = true; if (!v.toca) v.para?.();
    }
    return at;
  }
  /* ---------- gestos ---------- */
  private gestos() {
    const el = this.el; el.addEventListener('pointerdown', (e) => { this.arrastou = false; this.dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (this.dedos.size === 2) { const [a, b] = [...this.dedos.values()]; this.pinca = Math.hypot(a.x - b.x, a.y - b.y); this.arr = null; return; } this.arr = { x: e.clientX, y: e.clientY, px: this.pan.x, pz: this.pan.z, dist: 0, id: e.pointerId }; if (this.podeArrastar && !this.trazidas.length) { const k = (e.target as HTMLElement).closest?.('.carta') as HTMLElement | null, c = k && this.cartas.get(k.dataset.casa!), n = c && this.noTecido(e); if (c && n) { this.levando = { c, dx: c.e.x - n.x, dz: c.e.z - n.z, moveu: false }; el.setPointerCapture(e.pointerId); } } if (this.noLeque && e.pointerType !== 'mouse') this.apontar(this.sobLeque(e)); });
    el.addEventListener('pointermove', (e) => { const b = el.getBoundingClientRect(), nx = ((e.clientX - b.left) / b.width) * 2 - 1, ny = ((e.clientY - b.top) / b.height) * 2 - 1; this.ponta.ax = cl(nx, -1, 1); this.ponta.ay = cl(-ny, -1, 1); if (e.pointerType !== 'mouse') this.ponta.ax = this.ponta.ay = 0; if (this.trazidas.length && this.q.movimento) this.sujo = Math.max(1, this.sujo); if (this.noLeque && (e.pointerType === 'mouse' || this.arr)) { this.apontar(this.sobLeque(e)); el.style.cursor = this.noLeque.i === null ? '' : 'pointer'; return; } const d = this.dedos.get(e.pointerId); if (!d) return; d.x = e.clientX; d.y = e.clientY; if (this.dedos.size === 2) { const [a, c] = [...this.dedos.values()], q = Math.hypot(a.x - c.x, a.y - c.y); if (this.pinca > 0 && this.cartas.size && !this.trazidas.length) { this.ampliar(this.zoom * (q / this.pinca)); this.arrastou = true; } this.pinca = q; return; } const a = this.arr; if (!a) return; const dx = e.clientX - a.x, dy = e.clientY - a.y; a.dist = Math.max(a.dist, Math.hypot(dx, dy)); if (a.dist > 9 && this.levando) { this.arrastou = true; const L = this.levando, n = this.noTecido(e); if (n) { if (!L.moveu) som.deslizar(0.6); L.moveu = true; L.c.e.x = L.c.base.x = n.x + L.dx; L.c.e.z = L.c.base.z = n.z + L.dz; L.c.e.y = L.c.y0 + 0.10; this.sujo = 2; } return; } if (a.dist > 9) { this.arrastou = true; if (this.zoom > 1 && !this.trazidas.length) { const u = (this.cur.d * 2 * Math.tan((FOV * Math.PI) / 360)) / this.h, g = this.lado ? -1 : 1; this.pan.set(a.px - dx * u * g, 0, a.pz - dy * u * g); this.enquadrar(); } } });
    const fim = (e: PointerEvent) => { this.dedos.delete(e.pointerId); const L = this.levando; this.levando = null; if (L?.moveu) { L.c.e.y = L.c.y0; som.pousar(0.6); this.arrastou = true; setTimeout(() => (this.arrastou = false), 30); this.arr = null; this.ev.moveu?.(L.c.d.casa, L.c.e.x / LARG, -L.c.e.z / ALT); return; } if (L && e.type === 'pointerup' && this.arr && this.arr.dist <= 9) { this.arr = null; this.arrastou = true; setTimeout(() => (this.arrastou = false), 30); this.ev.carta(L.c.d.casa); return; } const a = this.arr; this.arr = null; if (this.noLeque && a && a.id === e.pointerId && e.type === 'pointerup') { const i = this.sobLeque(e); if (i !== null) this.ev.leque(i, e.pointerType !== 'mouse'); } else if (e.type === 'pointerup' && a && a.dist <= 9 && e.target === this.r.domElement) this.ev.vazio(); if (this.arrastou) setTimeout(() => (this.arrastou = false), 30); }; el.addEventListener('pointerup', fim); el.addEventListener('pointercancel', fim); el.addEventListener('pointerleave', () => { this.ponta.ax = this.ponta.ay = 0; if (this.noLeque) this.apontar(null); });
    el.addEventListener('wheel', (e) => { if (!this.cartas.size || this.trazidas.length || this.noLeque) return; e.preventDefault(); const b = el.getBoundingClientRect(), z = this.zoom; this.ampliar(z * Math.exp(-e.deltaY * 0.0014)); if (this.zoom > z) { const u = (this.cur.d * Math.tan((FOV * Math.PI) / 360)) * 0.25 * (this.lado ? -1 : 1); this.pan.x += (((e.clientX - b.left) / b.width) * 2 - 1) * u * (this.w / this.h) * 0.6; this.pan.z += (((e.clientY - b.top) / b.height) * 2 - 1) * u * 0.6; this.enquadrar(); } }, { passive: false });
  }
  medidas() { const i = this.r.info; return { dpr: this.r.getPixelRatio(), adaptacao: this.ritmo.nivel, quadros: this.quadros.slice(), geometrias: i.memory.geometries, texturas: i.memory.textures, chamadas: i.render.calls, triangulos: i.render.triangles, programas: i.programs?.length ?? 0, cenas: this.cenas.size, gpu: (() => { const g = this.r.getContext(), d = g.getExtension('WEBGL_debug_renderer_info'); return d ? String(g.getParameter(d.UNMASKED_RENDERER_WEBGL)) : '?'; })() }; }
  descartar() { this.morto = true; cancelAnimationFrame(this.raf); this.obs.disconnect(); som.calar(); const l = this.tw; this.tw = []; l.forEach((t) => t.fim()); for (const v of this.vivas.values()) { v.para?.(); v.rt.dispose(); } this.cenas.forEach((c) => c.dispor()); this.cartas.forEach((c) => (c.malha.material as THREE.Material).dispose()); this.tex.forEach((p) => void p.then((t) => t.dispose()).catch(() => {})); this.prensa.dispor(); this.env?.dispose(); this.geo.dispose(); this.geoB.dispose(); this.tecido.geometry.dispose(); this.madeira.geometry.dispose(); this.mTec.dispose(); this.mMad.dispose(); this.adorno.traverse((o: any) => { o.geometry?.dispose(); o.material?.dispose(); }); this.maco.dispose(); this.sombras.dispose(); this.solta.forEach((x) => x()); this.luzes.dispor(); this.r.dispose(); if (!this.r.getContext().isContextLost()) this.r.forceContextLoss(); this.el.remove(); }
}
