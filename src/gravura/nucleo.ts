// Núcleo do gravador: geometria paramétrica, tinta (material) e cena.
// Cada carta é uma cena 3D pequena. O material escreve cor chapada, traço de goiva,
// normal e identidade; a prensa (prensa.ts) entinta contornos e papel.
import * as THREE from 'three';

export type P3 = [number, number, number];
export const V = (x: number | P3 = 0, y = 0, z = 0) =>
  Array.isArray(x) ? new THREE.Vector3(x[0], x[1], x[2]) : new THREE.Vector3(x, y, z);

/* ---------- pigmentos: a paleta nasce de tintas da terra ---------- */
export const T = {
  jenipapo: '#191c2a', // chave: azul-negro do jenipapo
  anil: '#2c5a8a', anilClaro: '#7ba6bd', ceu: '#a8c6c6', noite: '#1f3350',
  urucum: '#d3512a', urucumClaro: '#e58a55',
  brasil: '#9c2236', rosa: '#d58c84',
  acafrao: '#e2a52e', acafraoClaro: '#f0d07a', ouro: '#d9a327',
  folha: '#5e7a3b', folhaEscura: '#33523c', folhaClara: '#a2b069',
  barro: '#8b5732', barroClaro: '#c59a68', areia: '#dcc391',
  caulim: '#f3ecdd', pedra: '#989e9b', pedraClara: '#c8cac0', ferro: '#5d6a78', aco: '#b9c7cf',
  roxo: '#6c4a6e', preto: '#22222b',
  pele1: '#e9b993', pele2: '#cd9366', pele3: '#9f6643', pele4: '#70452f',
} as const;

/* ---------- números ---------- */
export const TAU = Math.PI * 2;
export const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const suave = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const entra = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const mola = (x: number, f = 3, d = 4) => x >= 1 ? 0 : Math.exp(-d * x) * Math.cos(f * TAU * x) * (1 - x); // oscilação que morre em x=1
export const vai = (x: number) => Math.sin(clamp(x) * Math.PI); // sai de 0, chega a 1, volta a 0
export const lerp3 = (a: P3, b: P3, t: number): P3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const som3 = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export function semente(s: number) { let a = s >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const h2 = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const ruido = (x: number, y = 0) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return mix(mix(h2(i, j), h2(i + 1, j), u), mix(h2(i, j + 1), h2(i + 1, j + 1), u), v) * 2 - 1; };

/* ---------- grade: toda superfície é uma malha nu × nv recalculável ---------- */
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();
export class Grade extends THREE.BufferGeometry {
  pos: Float32Array; nor: Float32Array; uvm: Float32Array; uvn: Float32Array; val: Float32Array;
  constructor(public nu: number, public nv: number, public fechada = false) {
    super();
    const n = (nu + 1) * (nv + 1);
    this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3);
    this.uvm = new Float32Array(n * 2); this.uvn = new Float32Array(n * 2); this.val = new Float32Array(n);
    this.setAttribute('val', new THREE.BufferAttribute(this.val, 1));
    this.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3));
    this.setAttribute('uv', new THREE.BufferAttribute(this.uvn, 2));
    this.setAttribute('uvm', new THREE.BufferAttribute(this.uvm, 2));
    const idx = new Uint32Array(nu * nv * 6); let k = 0;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
      idx[k++] = a; idx[k++] = b; idx[k++] = c; idx[k++] = b; idx[k++] = d; idx[k++] = c;
    }
    this.setIndex(new THREE.BufferAttribute(idx, 1));
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = (j * (nu + 1) + i) * 2; this.uvn[q] = i / nu; this.uvn[q + 1] = j / nv; }
  }
  preencher(fn: (u: number, v: number, o: THREE.Vector3, i: number, j: number) => void) {
    const { nu, nv, pos, nor, uvm } = this, w = nu + 1, p = new THREE.Vector3();
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      if (this.fechada && i === nu) { const s = j * w * 3, d = (j * w + nu) * 3; pos[d] = pos[s]; pos[d + 1] = pos[s + 1]; pos[d + 2] = pos[s + 2]; this.val[j * w + nu] = this.val[j * w]; continue; }
      fn(i / nu, j / nv, p, i, j); const q = (j * w + i) * 3; pos[q] = p.x; pos[q + 1] = p.y; pos[q + 2] = p.z;
    }
    const at = (i: number, j: number, o: THREE.Vector3) => { const q = (j * w + i) * 3; return o.set(pos[q], pos[q + 1], pos[q + 2]); };
    for (let j = 0; j <= nv; j++) {
      let acc = 0;
      for (let i = 0; i <= nu; i++) {
        const il = i > 0 ? i - 1 : this.fechada ? nu - 1 : 0, ir = i < nu ? i + 1 : this.fechada ? 1 : nu;
        const jl = j > 0 ? j - 1 : 0, jr = j < nv ? j + 1 : nv;
        at(ir, j, _a).sub(at(il, j, _c)); at(i, jr, _b).sub(at(i, jl, _c)); _c.crossVectors(_a, _b);
        const l = _c.length(), q = (j * w + i) * 3;
        if (l > 1e-12) { nor[q] = _c.x / l; nor[q + 1] = _c.y / l; nor[q + 2] = _c.z / l; }
        else { // polo: usa vizinho
          const jj = j === 0 ? 1 : j === nv ? nv - 1 : j; at(i, jj, _a); at(nu >> 1, j, _b); _a.sub(_b);
          const m = _a.length() || 1; nor[q] = nor[q] || _a.x / m; nor[q + 1] = nor[q + 1] || _a.y / m; nor[q + 2] = nor[q + 2] || _a.z / m;
        }
        const t = (j * w + i) * 2;
        if (i > 0) { at(i, j, _a).sub(at(i - 1, j, _b)); acc += _a.length(); }
        uvm[t] = acc;
        if (j === 0) uvm[t + 1] = 0; else { at(i, j, _a).sub(at(i, j - 1, _b)); uvm[t + 1] = uvm[((j - 1) * w + i) * 2 + 1] + _a.length(); }
      }
      // centra o comprimento do anel para que as estrias não cisalhem
      const half = acc / 2; for (let i = 0; i <= nu; i++) uvm[(j * w + i) * 2] -= half;
    }
    for (const k of ['position', 'normal', 'uvm', 'val']) (this.getAttribute(k) as THREE.BufferAttribute).needsUpdate = true;
    this.computeBoundingSphere();
    return this;
  }
}

/* ---------- caminho com cantos arredondados ---------- */
export function caminho(P: THREE.Vector3[], canto = 0.22) {
  const seg: number[] = []; let L = 0; for (let i = 1; i < P.length; i++) { const d = P[i].distanceTo(P[i - 1]) || 1e-6; seg.push(d); L += d; }
  const cum = [0]; seg.forEach((d) => cum.push(cum[cum.length - 1] + d));
  return (t: number, o = new THREE.Vector3()) => {
    let s = clamp(t) * L, k = 0; while (k < seg.length - 1 && s > cum[k + 1]) k++;
    const f = (s - cum[k]) / seg[k];
    for (const c of [k, k + 1]) if (c > 0 && c < P.length - 1) {
      const r = canto * Math.min(seg[c - 1], seg[c]), ds = s - cum[c];
      if (Math.abs(ds) < r) {
        const q = (ds + r) / (2 * r), A = _a.copy(P[c]).lerp(P[c - 1], r / seg[c - 1]), C = _b.copy(P[c]).lerp(P[c + 1], r / seg[c]);
        return o.set(0, 0, 0).addScaledVector(A, (1 - q) * (1 - q)).addScaledVector(P[c], 2 * q * (1 - q)).addScaledVector(C, q * q);
      }
    }
    return o.copy(P[k]).lerp(P[k + 1], f);
  };
}

/* perfil: lista de raios interpolada em t */
export type Raio = number | [number, number];
export function perfil(R: (Raio | [number, Raio])[], ts?: number[]) {
  const n = R.length;
  return (t: number): [number, number] => {
    let i = 0, f = 0;
    if (ts) { while (i < n - 2 && t > ts[i + 1]) i++; f = clamp((t - ts[i]) / (ts[i + 1] - ts[i] || 1)); }
    else { const x = clamp(t) * (n - 1); i = Math.min(n - 2, Math.floor(x)); f = x - i; }
    f = f * f * (3 - 2 * f);
    const g = (r: any): [number, number] => typeof r === 'number' ? [r, r] : r;
    const a = g(R[i]), b = g(R[i + 1]); return [mix(a[0], b[0], f), mix(a[1], b[1], f)];
  };
}

export interface LoftOp {
  rad?: number; seg?: number; frente?: THREE.Vector3; canto?: number; arco?: [number, number];
  prof?: (a: number, t: number) => number; desl?: (a: number, t: number, o: THREE.Vector3) => void; pontas?: [number, number]; ts?: number[];
}
/* loft: superfície ao longo de um caminho; serve a membros, mangas, saias, animais */
export function loftar(g: Grade, P: THREE.Vector3[], R: (Raio)[] | ((t: number) => [number, number]), o: LoftOp = {}) {
  const c = caminho(P, o.canto ?? 0.22), rf = typeof R === 'function' ? R : perfil(R, o.ts);
  const nv = g.nv, F: { p: THREE.Vector3; b: THREE.Vector3; n: THREE.Vector3; r: [number, number] }[] = [];
  const [pa, pb] = o.pontas ?? [0, 0]; // arredondamento das pontas
  let ref = (o.frente ?? V(0, 0, 1)).clone(), T0: THREE.Vector3 | null = null;
  for (let j = 0; j <= nv; j++) {
    const t = j / nv, p = c(t), q = c(Math.min(1, t + 0.02)), m = c(Math.max(0, t - 0.02)), T = q.sub(m); if (T.lengthSq() < 1e-12) T.set(0, 1, 0); T.normalize();
    if (T0) { const ax = new THREE.Vector3().crossVectors(T0, T), s = ax.length(); if (s > 1e-6) ref.applyAxisAngle(ax.divideScalar(s), Math.atan2(s, T0.dot(T))); }
    T0 = T.clone(); const n = ref.clone().addScaledVector(T, -ref.dot(T)); if (n.lengthSq() < 1e-6) n.set(T.y, -T.x, 0.01); n.normalize(); ref = n.clone();
    const b = new THREE.Vector3().crossVectors(T, n), r = rf(t).slice() as [number, number]; let k = 1;
    if (pa && t < pa) k = Math.sqrt(1 - (1 - t / pa) ** 2); if (pb && t > 1 - pb) k = Math.sqrt(Math.max(0, 1 - ((t - 1 + pb) / pb) ** 2));
    r[0] *= k; r[1] *= k; F.push({ p, b, n, r });
  }
  const [a0, a1] = o.arco ?? [0, TAU];
  g.preencher((u, v, out, _i, j) => {
    const f = F[j], a = a0 + (a1 - a0) * u, k = o.prof ? o.prof(a, v) : 1;
    out.copy(f.p).addScaledVector(f.b, Math.sin(a) * f.r[0] * k).addScaledVector(f.n, Math.cos(a) * f.r[1] * k);
    o.desl?.(a, v, out);
  });
  return g;
}

/* ---------- tinta ---------- */
export interface TintaOp {
  cor: string; sombra?: string; claro?: string;
  traco?: 'u' | 'v' | 'x' | 'y' | 'z' | 'd' | 'n'; // direção da goiva: pelo anel, pelo comprimento, por eixo do mundo, diagonal, nenhuma
  forca?: number; passo?: number; chapado?: boolean; // chapado: sem luz (céu, brilho)
  padrao?: string; cor2?: string; cor3?: string; esc?: [number, number]; pinta?: number;
  barra?: [number, number, string]; // faixa em v normalizado
  mapa?: THREE.Texture; semLinha?: boolean; id?: number; opaco?: number; pele?: boolean; meio?: number; fresco?: boolean;
}
const PADROES: Record<string, number> = { nada: 0, bolas: 1, flores: 2, losangos: 3, listras: 4, xadrez: 5, pentagrama: 6, tijolos: 7, madeira: 8, agua: 9, escamas: 10, relva: 11, raios: 12, cruzes: 13, estrelas: 14, veios: 15, folhas: 16, malha: 17, romas: 18, uvas: 19, ondas: 20, sol: 21, nuvem: 22, noite: 23, faixas: 24, salamandras: 25, arminho: 26, chuva: 27, neve: 28, espiral: 29 };

export const comum = {
  uLuz: { value: new THREE.Vector3(-0.45, 0.62, 0.64).normalize() },
  uSombra: { value: null as THREE.Texture | null }, uMatSombra: { value: new THREE.Matrix4() }, uTemSombra: { value: 0 },
  uPx: { value: 1 }, uTempo: { value: 0 }, uEstilo: { value: 0 }, uVida: { value: 0 },
};

const VERT = /* glsl */`
in vec2 uvm; in float val; out float vVal; out vec2 vUv; out vec2 vUm; out vec3 vN; out vec3 vW; out float vInst;
void main(){
  vec4 p = vec4(position,1.); vec3 n = normal; vInst = 0.;
  #ifdef USE_INSTANCING
    p = instanceMatrix * p; n = mat3(instanceMatrix) * n; vInst = float(gl_InstanceID + 1);
  #endif
  vUv = uv; vUm = uvm; vVal = val; vec4 w = modelMatrix * p; vW = w.xyz; vN = normalize(mat3(modelMatrix) * n);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAG = /* glsl */`
precision highp float; precision highp int;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
in vec2 vUv; in vec2 vUm; in vec3 vN; in vec3 vW; in float vInst; in float vVal;
uniform vec3 uCor,uCorS,uCorC,uCor2,uCor3,uBarraCor,uLuz; uniform vec2 uEsc,uBarra; uniform float uForca,uPasso,uChapado,uPinta,uId,uPx,uTemSombra,uTempo,uVida,uTemMapa,uMeio,uFresco;
uniform int uTraco,uPad,uEstilo; uniform sampler2D uMapa; uniform sampler2D uSombra; uniform mat4 uMatSombra; uniform mat4 viewMatrix; uniform vec3 cameraPosition;
float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return ns(p)*.5+ns(p*2.03)*.25+ns(p*4.1)*.125+.06; }
float aa(float d){ return clamp(.5-d/max(fwidth(d),1e-6),0.,1.); } // d<0 dentro
// linhas de goiva com densidade constante na tela; espessura cresce com o tom
float goiva(float c, float tom, float passo){
  float fw=max(length(vec2(dFdx(c),dFdy(c))),1e-7); float alvo=passo*uPx; float lod=log2(fw*alvo); float l0=floor(lod), f=lod-l0; float s0=exp2(l0+1.);
  float x=c/s0; float d1=abs(fract(x+.5)-.5)*s0/fw, d2=abs(fract(x)-.5)*s0/fw; float w=tom*alvo*.62;
  float a=1.-smoothstep(w-.6,w+.6,d1), b=1.-smoothstep(w*(1.-f)-.6,w*(1.-f)+.6,d2);
  return (tom<.02?0.:max(a, f>.97?0.:b));
}
float sdSeg(vec2 p, vec2 a, vec2 b){ vec2 q=p-a,r=b-a; return length(q-r*clamp(dot(q,r)/dot(r,r),0.,1.)); }
float sombraEm(vec3 w, vec3 n){
  if(uTemSombra<.5) return 0.; vec4 q=uMatSombra*vec4(w+n*.012,1.); vec3 c=q.xyz/q.w*.5+.5; if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.) return 0.;
  float s=0.; vec2 t=1.1/vec2(textureSize(uSombra,0)); for(int i=0;i<4;i++){ vec2 o=(vec2(i&1,i>>1)*2.-1.)*t; s+=step(textureLod(uSombra,c.xy+o,0.).r+.0012,c.z); } return s*.25;
}
void main(){
  vec3 N=normalize(vN); vec3 Vw=normalize(cameraPosition-vW); if(!gl_FrontFacing) N=-N;
  vec3 cor=uCor; float tinta=0.; vec2 q=vUv; vec2 um=vUm;
  float seed=vInst*.371;
  // ---- padrões ----
  if(uPad==1){ vec2 g=um*uEsc; g.x+=.5*mod(floor(g.y),2.); vec2 c=fract(g)-.5; float d=length(c)-.27; cor=mix(cor,uCor2,aa(d)); tinta=max(tinta,aa(abs(d)-.035)*uPinta); }
  else if(uPad==2){ vec2 g=um*uEsc; g.x+=.5*mod(floor(g.y),2.); vec2 id=floor(g); vec2 c=fract(g)-.5; float an=atan(c.y,c.x)+h1(id)*6.; float r=length(c); float d=r-.24-.09*cos(an*5.); cor=mix(cor,uCor2,aa(d)); cor=mix(cor,uCor3,aa(r-.10)); tinta=max(tinta,max(aa(abs(d)-.03),aa(abs(r-.10)-.025))*uPinta); }
  else if(uPad==3){ vec2 g=um*uEsc; vec2 c=abs(fract(g)-.5); float d=c.x+c.y-.34; cor=mix(cor,uCor2,aa(d)); tinta=max(tinta,aa(abs(d)-.03)*uPinta); }
  else if(uPad==4){ float c=abs(fract(um.x*uEsc.x)-.5)-.25; cor=mix(cor,uCor2,aa(c)); tinta=max(tinta,aa(abs(c)-.03)*uPinta); }
  else if(uPad==5){ vec2 g=floor(um*uEsc); float k=mod(g.x+g.y,2.); cor=mix(cor,uCor2,k); vec2 c=fract(um*uEsc)-.5; float r=length(c); if(k>.5){ float d=r-.26-.07*cos(atan(c.y,c.x)*4.); cor=mix(cor,uCor3,aa(d)); tinta=max(tinta,aa(abs(d)-.03)*uPinta);} vec2 e=.5-abs(c); tinta=max(tinta,aa(min(e.x,e.y)-.03)*uPinta); }
  else if(uPad==6){ vec2 c=(q-.5)*2.; float r=length(c); float d=9.; for(int i=0;i<5;i++){ float a=1.5708+float(i)*2.51327, b=a+2.51327; d=min(d,sdSeg(c,vec2(cos(a),sin(a))*.66,vec2(cos(b),sin(b))*.66)); } tinta=max(tinta,aa(d-.034)); tinta=max(tinta,aa(abs(r-.80)-.026)); cor=mix(cor,uCor2,aa(.84-r)*.9); }
  else if(uPad==7){ vec2 g=um*uEsc; g.x+=.5*mod(floor(g.y),2.); vec2 id=floor(g); vec2 c=fract(g); vec2 e=min(c,1.-c)/uEsc; float d=min(e.x,e.y); float w=.006+.004*ns(um*30.); tinta=max(tinta,aa(d-w)*uPinta); cor=mix(cor,uCor2,step(.62,h1(id))*.55); }
  else if(uPad==8){ float p=um.x*uEsc.x; float id=floor(p); float c=fract(p); tinta=max(tinta,aa(min(c,1.-c)/uEsc.x-.004)*uPinta); float gr=fbm(vec2(um.x*uEsc.x*6.+id*7.,um.y*2.5)); cor=mix(cor,uCor2,smoothstep(.45,.6,gr)*.6); }
  else if(uPad==9){ float y=um.y*uEsc.y, x=um.x*uEsc.x; float w=ns(vec2(x*.6+uTempo*.35,y*.35))*1.6+sin(x*1.7+y*.9-uTempo*1.2)*.22; float l=abs(fract(y+w)-.5); float br=smoothstep(.35,.62,ns(vec2(x*1.1-uTempo*.2,floor(y+w)*3.7))); tinta=max(tinta,(1.-smoothstep(.05,.05+fwidth(y+w)*1.4,l))*br*uPinta); cor=mix(cor,uCor2,smoothstep(.28,.3,l)*.55*smoothstep(.4,.6,ns(vec2(x*.7,floor(y+w)*1.3)))); }
  else if(uPad==10){ vec2 g=um*uEsc; g.x+=.5*mod(floor(g.y),2.); vec2 c=fract(g)-vec2(.5,.0); float d=length(c*vec2(1.,.62))-.5; tinta=max(tinta,aa(abs(d)-.045)*uPinta); cor=mix(cor,uCor2,step(d,-.18)*.45); }
  else if(uPad==11){ vec2 g=um*uEsc; vec2 id=floor(g); vec2 c=fract(g)-.5; vec2 o=(vec2(h1(id),h1(id+7.))-.5)*.5; c-=o; float k=step(.35,h1(id+3.)); float d=min(sdSeg(c,vec2(0.,-.22),vec2(-.13,.12)),min(sdSeg(c,vec2(0.,-.22),vec2(0.,.2)),sdSeg(c,vec2(0.,-.22),vec2(.14,.1)))); tinta=max(tinta,k*aa(d-.028)*uPinta); cor=mix(cor,uCor2,smoothstep(.5,.62,fbm(um*uEsc*.35))*.6); }
  else if(uPad==13){ vec2 g=um*uEsc; vec2 c=abs(fract(g)-.5); float d=min(max(c.x-.05,c.y-.24),max(c.y-.05,c.x-.24)); cor=mix(cor,uCor2,aa(d)); tinta=max(tinta,aa(abs(d)-.02)*uPinta); }
  else if(uPad==14){ vec2 g=um*uEsc; vec2 id=floor(g); vec2 c=fract(g)-.5; float an=atan(c.y,c.x); float r=length(c); float d=r-(.12+.12*pow(abs(cos(an*3.)),3.)); cor=mix(cor,uCor2,aa(d)*step(.3,h1(id))); }
  else if(uPad==15){ float n=fbm(vec2(um.x*uEsc.x,um.y*uEsc.y)); float l=abs(fract(n*7.)-.5); tinta=max(tinta,(1.-smoothstep(.04,.09,l))*uPinta); cor=mix(cor,uCor2,smoothstep(.5,.56,n)*.5); }
  else if(uPad==16){ vec2 g=um*uEsc; g.x+=.5*mod(floor(g.y),2.); vec2 id=floor(g); vec2 c=fract(g)-.5; float a=h1(id)*6.28; c=mat2(cos(a),sin(a),-sin(a),cos(a))*c; float d=length(vec2(c.x,abs(c.y)+.22))-.42; cor=mix(cor,h1(id+5.)>.5?uCor2:uCor3,aa(d)); tinta=max(tinta,max(aa(abs(d)-.03),aa(max(abs(c.y)-.015,abs(c.x)-.3)))*uPinta); }
  else if(uPad==17){ vec2 g=um*uEsc; g.x+=.5*mod(floor(g.y),2.); vec2 c=fract(g)-.5; float d=abs(length(c)-.36)-.06; tinta=max(tinta,aa(d)*uPinta); }
  else if(uPad==18){ vec2 g=um*uEsc; g.x+=.5*mod(floor(g.y),2.); vec2 c=fract(g)-.5; float d=length(c*vec2(1.,.9))-.3; cor=mix(cor,uCor2,aa(d)); float e=length(c*vec2(1.6,.9))-.17; cor=mix(cor,uCor3,aa(e)); tinta=max(tinta,max(aa(abs(d)-.035),aa(abs(e)-.02))*uPinta); vec2 f=abs(fract(g+vec2(.5,0.))-.5); float p=max(abs(f.x-.12*sin(f.y*9.))-.02,f.y-.42); tinta=max(tinta,aa(p)*uPinta); }
  else if(uPad==19){ vec2 g=um*uEsc; g.x+=.5*mod(floor(g.y),2.); vec2 id=floor(g); vec2 c=fract(g)-.5; vec2 k=c*4.; k.x+=.5*mod(floor(k.y),2.); float in_=step(abs(c.x)+max(0.,-c.y)*.8,.3)*step(abs(c.y),.36)*step(.45,h1(id)); float d=length(fract(k)-.5)-.42; cor=mix(cor,uCor2,in_*aa(d)); tinta=max(tinta,in_*aa(abs(d)-.06)*uPinta); float lf=length(vec2(c.x,abs(c.y)+.2))-.4; float nl=step(h1(id),.45); cor=mix(cor,uCor3,nl*aa(lf)); tinta=max(tinta,nl*aa(abs(lf)-.03)*uPinta); }
  else if(uPad==20){ float y=um.y*uEsc.y+sin(um.x*uEsc.x*6.283-uTempo*1.4)*.22; float l=abs(fract(y)-.5); tinta=max(tinta,(1.-smoothstep(.06,.06+fwidth(y)*1.4,l))*uPinta); cor=mix(cor,uCor2,step(.5,fract(y))*.5); }
  else if(uPad==21){ vec2 c=(q-.5)*2.; float an=atan(c.y,c.x), r=length(c); float n=uEsc.x; float w=fract(an/6.28318*n+.5)-.5; float reto=mod(floor(an/6.28318*n+.5),2.); float ond=sin(r*18.-uTempo*2.)*.10*reto; float larg=.30*(1.-smoothstep(.5,1.,r)); float d=abs(w+ond)-larg; if(r<.5||d>0.) discard; }
  else if(uPad==24){ float k=step(.5,fract(um.y*uEsc.y)); cor=mix(cor,uCor2,k); float e=abs(fract(um.y*uEsc.y*2.+.0)-.5); tinta=max(tinta,(1.-smoothstep(.0,.09,.5-e))*uPinta); }
  else if(uPad==25){ vec2 g=um*uEsc; g.x+=.5*mod(floor(g.y),2.); vec2 c=fract(g)-.5; float r=length(c), an=atan(c.y,c.x); float d=abs(r-.24-.02*sin(an*8.))-.055*smoothstep(-3.1,-1.2,an); d=max(d,-an-2.8); float cab=length(c-vec2(-.2,-.1))-.09; d=min(d,cab); cor=mix(cor,uCor2,aa(d)); tinta=max(tinta,aa(abs(d)-.02)*uPinta); }
  else if(uPad==26){ vec2 g=um*uEsc; g.x+=.5*mod(floor(g.y),2.); vec2 c=fract(g)-.5; float d=max(abs(c.x)-(.09-.18*(c.y)),abs(c.y)-.2); cor=mix(cor,uCor2,aa(d)); }
  else if(uPad==29){ vec2 c=(q-.5)*2.; float r=length(c),an=atan(c.y,c.x); float l=abs(fract(r*uEsc.x-an/6.283)-.5); tinta=max(tinta,(1.-smoothstep(.07,.07+fwidth(r*uEsc.x)*1.4,l))*uPinta*smoothstep(1.,.86,r)); }
  if(uBarra.y>uBarra.x){ float k=step(uBarra.x,q.y)*step(q.y,uBarra.y); cor=mix(cor,uBarraCor,k); float e=min(abs(q.y-uBarra.x),abs(q.y-uBarra.y)); tinta=max(tinta,(1.-smoothstep(.6,1.6,e/max(fwidth(q.y),1e-6)))*.9); }
  if(uTemMapa>.5){ vec4 m=texture(uMapa,q); cor=mix(cor,m.rgb/max(m.a,.001),clamp(m.a,0.,1.)); float lu=dot(m.rgb,vec3(.33))/max(m.a,.001); tinta=max(tinta,smoothstep(.5,.9,m.a)*smoothstep(.22,.12,lu)); }
  // ---- luz ----
  float tom=0.;
  if(uChapado<.5){
    float d=dot(N,uLuz)*.55+.45; float s=sombraEm(vW,N); float lit=clamp(d,0.,1.)*mix(1.,.40,s); tom=clamp(1.-lit+vVal,0.,1.);
    float passo1=smoothstep(uMeio-.03,uMeio+.03,tom+(ns(vW.xy*22.)-.5)*.06); vec3 base=cor;
    vec3 sm=cor*uCorS; cor=mix(cor,sm,passo1*.85); cor=mix(cor,min(vec3(1.),cor*1.03+uCorC*.07),smoothstep(.2,.1,tom)*.8);
    float c = uTraco==0?um.x: uTraco==1?um.y: uTraco==2?vW.x: uTraco==3?vW.y: uTraco==4?vW.z: (vW.x+vW.y)*.7071;
    if(uTraco<6){ c+=(ns(vW.xy*9.+seed)-.5)*.012+(ns(vW.xy*42.)-.5)*.0018; float q2=smoothstep(uMeio-.04,1.02,tom)*uForca; q2*=.55+.9*ns(vec2(c*40.,(uTraco==0?um.y:um.x)*9.)); tinta=max(tinta,goiva(c,clamp(q2,0.,.93),uPasso)); }
    if(uVida>0.){ float rim=pow(1.-max(dot(N,Vw),0.),3.); cor=mix(cor,cor*(.72+.55*lit)+vec3(1.,.82,.55)*rim*.16*lit,uVida*.65); }
  }
  o0=vec4(cor,clamp(tinta,0.,1.));
  vec3 nv=normalize(mat3(viewMatrix)*N); float idv=uId+(uFresco>.5?mod(vInst,97.):0.);
  o1=vec4(nv.xy*.5+.5, floor(idv/256.)/255., mod(idv,256.)/255.);
}`;

const TRACOS: Record<string, number> = { u: 0, v: 1, x: 2, y: 3, z: 4, d: 5, n: 9 };
let proxId = 10;
export const novoId = () => { proxId = proxId > 60000 ? 10 : proxId + 1; return proxId; };
const cor3 = (h: string) => { const c = new THREE.Color(); c.setStyle(h, THREE.LinearSRGBColorSpace); return new THREE.Vector3(c.r, c.g, c.b); };

export function tinta(o: TintaOp) {
  const s = o.sombra ? cor3(o.sombra) : new THREE.Vector3(0.70, 0.68, 0.80); // sombra fria multiplicada
  if (o.sombra) { const b = cor3(o.cor); s.set(s.x / Math.max(b.x, 0.02), s.y / Math.max(b.y, 0.02), s.z / Math.max(b.z, 0.02)); }
  const m = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, side: THREE.DoubleSide,
    vertexShader: '#define GRAVURA\nprecision highp float; in vec3 position; in vec3 normal; in vec2 uv; uniform mat4 modelMatrix,viewMatrix,projectionMatrix;\n#ifdef USE_INSTANCING\nin mat4 instanceMatrix;\n#endif\n' + VERT,
    fragmentShader: FRAG,
    uniforms: {
      uCor: { value: cor3(o.cor) }, uCorS: { value: s }, uCorC: { value: cor3(o.claro ?? '#fff3d8') }, uCor2: { value: cor3(o.cor2 ?? o.cor) }, uCor3: { value: cor3(o.cor3 ?? o.cor2 ?? o.cor) },
      uEsc: { value: new THREE.Vector2(...(o.esc ?? [10, 10])) }, uBarra: { value: new THREE.Vector2(o.barra?.[0] ?? 0, o.barra?.[1] ?? 0) }, uBarraCor: { value: cor3(o.barra?.[2] ?? '#000000') },
      uForca: { value: o.forca ?? 0.8 }, uPasso: { value: o.passo ?? 7 }, uChapado: { value: o.chapado ? 1 : 0 }, uPinta: { value: o.pinta ?? 1 }, uMeio: { value: o.meio ?? 0.5 }, uFresco: { value: o.fresco ? 1 : 0 },
      uId: { value: o.id ?? (o.semLinha ? 0 : novoId()) }, uTraco: { value: TRACOS[o.traco ?? 'v'] }, uPad: { value: PADROES[o.padrao ?? 'nada'] ?? 0 },
      uMapa: { value: o.mapa ?? null }, uTemMapa: { value: o.mapa ? 1 : 0 }, ...comum,
    },
  });
  (m as any).gravura = true;
  return m;
}

/* ---------- cena ---------- */
export interface Vista { cx?: number; cy: number; alt: number; fov?: number; inclina?: number; gira?: number; perto?: number; longe?: number }
export interface Ancora { nome: string; obj: THREE.Object3D; p: THREE.Vector3; r: number; dir?: () => THREE.Vector3 }
export class Cena {
  raiz = new THREE.Group(); cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(22, 0.6058, 0.1, 200);
  vista: Vista = { cy: 1, alt: 2.4 }; ancoras: Ancora[] = []; conta: Record<string, THREE.Object3D[]> = {};
  luz = new THREE.Vector3(-0.45, 0.62, 0.64).normalize(); semSombra = false; alvoSombra = new THREE.Vector3(0, 1, 0); raioSombra = 3.2;
  fundo: CeuOp = { a: T.ceu, b: T.caulim };
  quadro: ((p: number, t: number) => void)[] = []; dur = 5;
  sorte = semente(7);
  constructor() { this.cena.add(this.raiz); this.cam.layers.enable(1); }
  add<O extends THREE.Object3D>(o: O, pai?: THREE.Object3D) { (pai ?? this.raiz).add(o); return o; }
  malha(g: THREE.BufferGeometry, m: TintaOp | THREE.Material, pai?: THREE.Object3D) {
    if (!g.getAttribute('uvm')) metrar(g);
    const me = new THREE.Mesh(g, (m as any).isMaterial ? (m as THREE.Material) : tinta(m as TintaOp)); me.frustumCulled = false; return this.add(me, pai);
  }
  loft(P: P3[] | THREE.Vector3[], R: Raio[] | ((t: number) => [number, number]), m: TintaOp | THREE.Material, o: LoftOp = {}, pai?: THREE.Object3D) {
    const g = new Grade(o.rad ?? 14, o.seg ?? Math.max(6, P.length * 5), !o.arco);
    const vs = (P as any[]).map((p) => Array.isArray(p) ? V(p as P3) : p); loftar(g, vs, R, o);
    const me = this.malha(g, m, pai) as THREE.Mesh & { refazer: (P: P3[], R?: any) => void };
    me.refazer = (P2, R2) => { loftar(g, P2.map((p) => V(p)), R2 ?? R, o); }; return me;
  }
  folha(nu: number, nv: number, fn: (u: number, v: number, o: THREE.Vector3) => void, m: TintaOp | THREE.Material, pai?: THREE.Object3D, fechada = false) {
    const g = new Grade(nu, nv, fechada).preencher(fn); const me = this.malha(g, m, pai) as THREE.Mesh & { refazer: (f: typeof fn) => void }; me.refazer = (f) => { g.preencher(f); }; return me;
  }
  grupo(p: P3 = [0, 0, 0], ry = 0, s = 1, pai?: THREE.Object3D) { const g = new THREE.Group(); g.position.set(...p); g.rotation.y = ry; g.scale.setScalar(s); return this.add(g, pai); }
  /** ponto que a leitura pode iluminar: gesto, objeto ou olhar */
  ancora(nome: string, obj: THREE.Object3D, p: P3 = [0, 0, 0], r = 0.2, dir?: () => THREE.Vector3) { this.ancoras.push({ nome, obj, p: V(p), r, dir }); }
  contar(nome: string, ...o: THREE.Object3D[]) { (this.conta[nome] ??= []).push(...o); }
  /** p = 0..1 do acontecimento; em p=1 a cena está em repouso. t = segundos */
  anima(f: (p: number, t: number) => void) { this.quadro.push(f); }
  ir(p: number, t = p * this.dur) { comum.uTempo.value = t; for (const f of this.quadro) f(clamp(p), t); }
  enquadrar(par: [number, number] = [0, 0], aspecto = 0.6058) {
    const v = this.vista, fov = v.fov ?? 20, d = (v.alt / 2) / Math.tan((fov * Math.PI) / 360), inc = ((v.inclina ?? 0) * Math.PI) / 180, gi = ((v.gira ?? 0) * Math.PI) / 180;
    const alvo = V(v.cx ?? 0, v.cy, 0), dir = V(Math.sin(gi) * Math.cos(inc), Math.sin(inc), Math.cos(gi) * Math.cos(inc)), c = this.cam;
    c.fov = fov; c.aspect = aspecto; c.near = Math.max(0.05, d - 8); c.far = d + 60; c.position.copy(alvo).addScaledVector(dir, d); c.up.set(0, 1, 0); c.lookAt(alvo); c.updateMatrixWorld(true);
    // deslocamento fora do eixo: a moldura vira janela, o plano do assunto fica parado
    const dx = par[0] * d * 0.16, dy = par[1] * d * 0.16, e = c.matrixWorld.elements; c.position.x += e[0] * dx + e[4] * dy; c.position.y += e[1] * dx + e[5] * dy; c.position.z += e[2] * dx + e[6] * dy; c.updateMatrixWorld(true);
    c.updateProjectionMatrix(); const h = v.alt / 2, w = h * aspecto; c.projectionMatrix.elements[8] = -dx / w; c.projectionMatrix.elements[9] = -dy / h; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    return c;
  }
  dispor() { this.cena.traverse((o: any) => { o.geometry?.dispose?.(); if (o.material) { o.material.uniforms?.uMapa?.value?.dispose?.(); o.material.dispose?.(); } }); }
}
export interface CeuOp { a: string; b: string; tipo?: 'liso' | 'raios' | 'faixas' | 'noite' | 'chuva' | 'neve' | 'vento'; c?: string; centro?: [number, number]; n?: number; forca?: number }

/** coordenadas métricas aproximadas para geometrias prontas do three */
export function metrar(g: THREE.BufferGeometry, k?: [number, number]) {
  g.computeBoundingBox(); const s = g.boundingBox!.getSize(new THREE.Vector3()), uv = g.getAttribute('uv') as THREE.BufferAttribute, n = g.getAttribute('position').count, a = new Float32Array(n * 2);
  const [ku, kv] = k ?? [Math.max(s.x, s.z) * 2, Math.max(s.y, 0.02)]; for (let i = 0; i < n; i++) { a[i * 2] = (uv ? uv.getX(i) - 0.5 : 0) * ku; a[i * 2 + 1] = (uv ? uv.getY(i) : 0) * kv; }
  g.setAttribute('uvm', new THREE.BufferAttribute(a, 2)); if (!uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); return g;
}
export function desenhar(w: number, h: number, f: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d')!; f(x, w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.premultiplyAlpha = true; t.colorSpace = THREE.NoColorSpace; (t as any).ctx = x; return t;
}
