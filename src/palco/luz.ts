// Luz com função. Cada efeito diz alguma coisa: uma vela por resposta da conversa, o elemento do naipe quando a carta abre,
// o brilho em volta da carta de que se fala e a costura que leva a luz de carta em carta na ordem da resposta.
// Nada aqui conhece nem altera o sorteio.
import * as THREE from 'three';
import { ALT, LARG } from './tipos';
import { acaso, pocas } from './materia';

export type Elemento = 'brasa' | 'gota' | 'vento' | 'ouro' | 'estrela' | 'giz' | 'cinza';
const TIPOS: Elemento[] = ['brasa', 'gota', 'vento', 'ouro', 'estrela', 'giz', 'cinza'];
/** cartas que pedem sobriedade: cinza lenta no lugar do elemento */
const SOBRIAS = new Set(['m12', 'm13', 'm15', 'm16', 'e03', 'e08', 'e09', 'e10', 'c05', 'o05', 'p10']);
export const elementoDe = (id: string): Elemento => SOBRIAS.has(id) ? 'cinza' : (({ p: 'brasa', c: 'gota', e: 'vento', o: 'ouro' }) as Record<string, Elemento>)[id[0]] ?? 'estrela';
/** cor do brilho e tinta do tecido enquanto a carta está de pé */
export const CLIMA: Record<string, { aura: [number, number, number]; tinge: [number, number, number] }> = {
  m: { aura: [0.98, 0.72, 0.36], tinge: [1.25, 0.86, 1.5] }, p: { aura: [1.0, 0.50, 0.16], tinge: [1.75, 0.82, 0.5] }, c: { aura: [0.42, 0.62, 0.76], tinge: [0.62, 1.12, 1.5] }, e: { aura: [0.66, 0.72, 0.84], tinge: [0.95, 1.05, 1.35] }, o: { aura: [0.96, 0.78, 0.28], tinge: [1.4, 1.2, 0.55] },
};
const N_VELAS = 6, PILOTO = 2, ORDEM = [2, 3, 1, 4, 0, 5], X = [-1.62, -1.0, -0.36, 0.34, 0.98, 1.58], H = [0.36, 0.52, 0.64, 0.40, 0.56, 0.32];
const soma = (o: THREE.ShaderMaterialParameters): THREE.ShaderMaterialParameters => Object.assign(o, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, premultipliedAlpha: true, transparent: true, depthWrite: false });
export const FILA = X;
const R_VELA = 0.078, MAX_AURA = 40, PONTOS = 150;

interface Emissor { p: THREE.Points; u: Record<string, { value: any }>; t: number; dur: number; m: THREE.Matrix4 | null }
export class Luz {
  readonly g = new THREE.Group(); private velasG = new THREE.Group(); private f = new Float32Array(N_VELAS); private alvo = new Float32Array(N_VELAS); private fa: THREE.InstancedBufferAttribute; private fb: THREE.InstancedBufferAttribute; private lampada = new THREE.PointLight('#ffb067', 0, 11, 2);
  private uT = { value: 0 }; private uSopro = { value: 0 }; private uAr = { value: 0 }; private uPx = { value: 900 }; private chamas: THREE.InstancedMesh; private emis: Emissor[] = []; private vez = 0;
  readonly auras: THREE.InstancedMesh; private aF: THREE.InstancedBufferAttribute; private aC: THREE.InstancedBufferAttribute; private n = 0; private pontos = PONTOS;
  private linha: { m: THREE.Mesh[]; u: { value: number }; cab: THREE.Points } | null = null; private poeira: THREE.Points; private lixo: { dispose(): void }[] = [];
  constructor() {
    const G = this.velasG, L = <T extends { dispose(): void }>(x: T) => (this.lixo.push(x), x);
    // cera, com escorridos, e pires de latão
    const pf = [[0, 0], [1.08, 0], [1.0, 0.05], [0.98, 0.31], [0.97, 0.48], [.98,.65], [.98,.76], [1.0, 0.9], [0.98, 0.965], [0.82, 1.0], [0.4, 0.965], [0, 0.955]].map(([r, y]) => new THREE.Vector2(r * R_VELA, y)), cera = L(new THREE.LatheGeometry(pf, 22)); { const p = cera.getAttribute('position') as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), y = p.getY(i), k = 1 + 0.07 * Math.max(0, Math.sin(a * 3 + 1.3)) * y * y + 0.05 * Math.sin(a * 5) * y; const gota = Math.max(0,Math.cos(4*a+.9)) ** 6;
      const cume = .48 + .25 * Math.sin(a * 3 + .4), escorre = gota * THREE.MathUtils.smoothstep(y, cume - .06, cume + .08);
      p.setXYZ(i, p.getX(i) * (k + .13 * escorre), y - .033 * gota * (y ** 5), p.getZ(i) * (k + .13 * escorre)); } cera.computeVertexNormals(); }
    this.fa = new THREE.InstancedBufferAttribute(new Float32Array(N_VELAS), 1); this.fa.setUsage(THREE.DynamicDrawUsage); cera.setAttribute('fa', this.fa);
    const mc = L(new THREE.MeshStandardMaterial({ color: '#d9c7a2', roughness: 0.55, envMapIntensity: 0.6 })); mc.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float fa; varying float vF; varying float vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=fa; vY=position.y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vF; varying float vY;')
      .replace('#include <map_fragment>', 'diffuseColor.rgb*=.65+.35*smoothstep(.0,.18,vY);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vec3(1.,.30,.05)*vF*(.025+1.5*pow(smoothstep(.45,1.,vY),2.7));'); };
    const velas = new THREE.InstancedMesh(cera, mc, N_VELAS), pires = new THREE.InstancedMesh(L(new THREE.LatheGeometry([[0, 0], [.134, 0], [.17,.016], [.185, .031], [.18,.042], [.173,.04], [.16,.025], [.145,.022], [.14,.018], [.115,.018], [.11,.031], [.1,.03], [.094,.014], [0,.012]].map(([a, b]) => new THREE.Vector2(a, b)), 26)), L(new THREE.MeshStandardMaterial({ color: '#c19558', roughness: 0.29, metalness: .92, envMapIntensity: 1.1 })), N_VELAS), pavio = new THREE.InstancedMesh(L(new THREE.CylinderGeometry(0.004, 0.005, 0.045, 6)), L(new THREE.MeshStandardMaterial({ color: '#15100e', roughness: 1 })), N_VELAS);
    // chama: gota recortada como na xilogravura, com halo em volta
    const q = L(new THREE.PlaneGeometry(1, 1)); this.fb = new THREE.InstancedBufferAttribute(new Float32Array(N_VELAS), 1); this.fb.setUsage(THREE.DynamicDrawUsage); q.setAttribute('fa', this.fb);
    this.chamas = new THREE.InstancedMesh(q, L(new THREE.ShaderMaterial(soma({ uniforms: { uT: this.uT, uS: this.uSopro }, vertexShader: `attribute float fa; uniform float uS; varying vec2 v; varying float f; varying float s; void main(){ v=position.xy*2.; f=fa; s=float(gl_InstanceID); vec4 c=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.); float es=instanceMatrix[0][0]; vec3 d=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u=normalize(vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])+vec3(0.,.9,0.)); float k=1.5*es*(1.+.22*uS); vec3 p=c.xyz+(d*position.x+u*position.y)*k+u*.055*es; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`, fragmentShader: `uniform float uT,uS; varying vec2 v; varying float f; varying float s; float h(float n){ return fract(sin(n)*43758.5453); } float n1(float x){ float i=floor(x), g=fract(x); g=g*g*(3.-2.*g); return mix(h(i),h(i+1.),g); }
      void main(){ if(f<.004) discard; vec2 p=v*vec2(8.2,5.6)/(1.+.25*uS); p.y+=.52; float t=uT*1.; float y=clamp(p.y,0.,1.4)/(.92+.16*(n1(t*5.1+s*9.)-.5)+.1*f); float bal=(n1(t*2.3+s*17.)-.5)*.55+sin(t*7.+s*2.)*.05; float x=p.x-bal*y*y*.42; float w=.40*pow(max(0.,sin(pow(clamp(y,0.,1.),.62)*3.14159)),.85)*f; float d=abs(x)-w, aa=fwidth(d)+.01; float corpo=smoothstep(aa,-aa,d)*step(0.,p.y)*step(y,1.); float mi=smoothstep(aa,-aa,abs(x)-w*.62+max(0.,y-.62)*.5)*corpo; float al=smoothstep(aa,-aa,abs(x)-w*.32+max(0.,y-.40)*.6)*corpo; vec3 c=mix(vec3(.90,.30,.07),vec3(1.,.66,.16),mi); c=mix(c,vec3(1.,.95,.76),al); c=mix(c,vec3(.20,.30,.62),corpo*(1.-smoothstep(.0,.16,y))*.7); vec2 q=v*vec2(1.,1.)-vec2(0.,-.02); float r=length(q); float ha=(exp(-r*r*16.)*.42+exp(-r*r*4.2)*.15)*smoothstep(1.,.62,r)*f*(1.+.5*uS)*(.93+.14*n1(t*6.+s*5.)); vec3 hc=vec3(1.,.50,.16)*ha; gl_FragColor=vec4(mix(hc,c,corpo),corpo); }` }))), N_VELAS);
    this.chamas.frustumCulled = velas.frustumCulled = pires.frustumCulled = pavio.frustumCulled = false; this.chamas.renderOrder = 3; velas.castShadow = velas.receiveShadow = pires.receiveShadow = true;
    this.corpos = [velas, pires, pavio]; this.assentarVelas();
    G.add(velas, pires, pavio, this.chamas, this.lampada); this.g.add(G);
    // poeira parada no ar, visível só onde a luz bate
    const np = 110, pp = new Float32Array(np * 3), ps = new Float32Array(np * 4); for (let i = 0; i < np; i++) { pp[i * 3] = acaso(i, 11) * 3.0; pp[i * 3 + 1] = 0.12 + (acaso(i, 12) + 1) * 0.75; pp[i * 3 + 2] = acaso(i, 13) * 2.2 - 0.3; for (let k = 0; k < 4; k++) ps[i * 4 + k] = (acaso(i, 14 + k) + 1) / 2; } const gp = L(new THREE.BufferGeometry()); gp.setAttribute('position', new THREE.BufferAttribute(pp, 3)); gp.setAttribute('s', new THREE.BufferAttribute(ps, 4));
    this.poeira = new THREE.Points(gp, L(new THREE.ShaderMaterial(soma({ uniforms: { uT: this.uT, uA: this.uAr, uPx: this.uPx }, vertexShader: 'attribute vec4 s; uniform float uT,uA,uPx; varying float a; void main(){ vec3 p=position; float t=uT*.16; p.x+=sin(t*(.6+s.x)+s.y*6.28)*.34; p.y+=sin(t*(.5+s.z)+s.w*6.28)*.22; p.z+=cos(t*(.4+s.y)+s.x*6.28)*.30; vec4 q=viewMatrix*modelMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; gl_PointSize=max(1.,uPx*mix(.006,.014,s.z)/-q.z); a=uA*(.10+.34*pow(.5+.5*sin(t*3.*(1.+s.w)+s.x*20.),2.)); }', fragmentShader: 'varying float a; void main(){ float d=length(gl_PointCoord-.5)*2.; float k=smoothstep(1.,.2,d)*a; gl_FragColor=vec4(vec3(1.,.80,.52)*k,0.); }' })))); this.poeira.frustumCulled = false; this.poeira.renderOrder = 5; this.g.add(this.poeira);
    // centelhas: cada naipe com o seu elemento
    const ge = L(new THREE.BufferGeometry()), es = new Float32Array(PONTOS * 4); for (let i = 0; i < PONTOS; i++) for (let k = 0; k < 4; k++) es[i * 4 + k] = (acaso(i, 41 + k) + 1) / 2; ge.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PONTOS * 3), 3)); ge.setAttribute('s', new THREE.BufferAttribute(es, 4));
    const vs = /* glsl */`attribute vec4 s; uniform float uT,uPx,uInv; uniform int uK; uniform mat4 uM; varying float k; varying vec4 z; varying float a;
      void main(){ z=s; float vida=uK==5?mix(.35,.8,s.y):mix(.9,1.9,s.y), at=uK==5?s.x*.06:s.x*1.15; k=(uT-at)/vida; if(k<0.||k>1.){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; return; }
        float per=s.z*3.8; vec2 b=per<.7?vec2(per-.35,.6):per<1.9?vec2(.35,.6-(per-.7)):per<2.6?vec2(.35-(per-1.9),-.6):vec2(-.35,-.6+(per-2.6)); float e=1.-(1.-k)*(1.-k); vec3 p=vec3(b.x,.012,b.y); float tam=.02; vec2 fora=normalize(b/vec2(.35,.6));
        if(uK==0){ p.x=(s.z-.5)*.86+sin(k*7.+s.w*9.)*.045; p.z=-.62+k*(.75+.85*s.w); p.y=.02+.12*s.w; tam=mix(.034,.008,k)*(.6+.8*s.y); }
        else if(uK==1){ float l=sign(s.z-.5); p.x=(s.z-.5)*.72+l*k*(.10+.22*s.w); p.z=-.60+k*(1.15+.5*s.w)-k*k*(1.35+.4*s.w); p.y=-.04+.05*s.w*k; tam=s.x>.62?0.:.030*(.55+.7*s.y); }
        else if(uK==2){ p.x=-.78+k*1.62; p.z=(s.z-.5)*1.40+sin(k*5.+s.w*6.)*.07; p.y=-.03-.06*s.w; tam=s.x>.42?0.:.15*(.5+.7*s.y); }
        else if(uK==3){ p.x=(s.z-.5)*.98+sin(k*4.+s.w*9.)*.05; p.z=.72-k*(.7+.7*s.w); p.y=.02+.12*s.w; tam=.030*(.55+.9*s.y); }
        else if(uK==4){ p.xz=b+fora*e*(.07+.26*s.w); p.y=.01+.08*s.w; tam=s.x>.46?0.:.034*(.45+.9*s.y)*sin(k*3.14159); }
        else if(uK==6){ p.x=(s.z-.5)*1.25+sin(k*3.+s.w*9.)*.10; p.z=.78-k*(.35+.5*s.w); p.y=-.03+.16*s.w; tam=s.x>.5?0.:.020*(.5+.9*s.y); }
        else { p.xz=b+fora*e*(.03+.13*s.w); p.y=.01+.05*sin(k*3.14159)*s.w; tam=.030*(.6+k*1.3); }
        vec3 l=vec3(p.x*uInv,p.y,-p.z*uInv); vec4 q=viewMatrix*uM*vec4(l,1.); gl_Position=projectionMatrix*q; gl_PointSize=tam<=0.?0.:clamp(uPx*tam*2./-q.z,1.,90.); a=smoothstep(0.,.10,k)*smoothstep(1.,uK==5?.1:.6,k); }`;
    const fs = /* glsl */`uniform int uK; uniform float uT; varying float k; varying vec4 z; varying float a; void main(){ vec2 p=gl_PointCoord*2.-1.; p.y=-p.y; float aa=.16, m=0., ad=0.; vec3 c=vec3(1.);
        if(uK==0){ float d=length(p); m=smoothstep(.62,.62-aa,d); c=mix(vec3(1.,.80,.34),vec3(.86,.22,.05),clamp(k*1.3,0.,1.)); ad=.75; m+=exp(-d*d*5.)*.25; }
        else if(uK==1){ float w=.52*sqrt(max(0.,1.-p.y*p.y))*(p.y>0.?1.-p.y*.85:1.); m=smoothstep(aa,-aa,abs(p.x)-w); c=mix(vec3(.20,.47,.70),vec3(.82,.93,.97),step(.5,z.y+p.x*.4)); ad=.15; }
        else if(uK==2){ float y=p.y-.16*sin(p.x*2.6+z.w*6.); m=smoothstep(.05,.0,abs(y)-.017*(1.-p.x*p.x))*smoothstep(1.,.55,abs(p.x)); c=vec3(.88,.92,.97); ad=.2; m*=.62; }
        else if(uK==3){ float g=z.w*6.28+uT*(1.5+z.y*3.), co=cos(g), se=sin(g); vec2 q=mat2(co,-se,se,co)*p; q.x/=.35+.65*abs(cos(uT*4.*(.6+z.y)+z.x*9.)); m=smoothstep(.60,.60-aa,max(abs(q.x),abs(q.y))); float br=pow(abs(cos(uT*4.*(.6+z.y)+z.x*9.)),6.); c=mix(vec3(.72,.46,.10),vec3(1.,.91,.58),br); ad=.35+.5*br; }
        else if(uK==4){ float r=length(p), g=atan(p.y,p.x)+z.w*.8; float e=mix(.20,.92,pow(abs(cos(g*2.)),14.)); e=max(e,mix(.18,.50,pow(abs(sin(g*2.)),14.))); m=smoothstep(aa,-aa*.5,r-e); c=mix(vec3(1.,.82,.44),vec3(1.,.97,.86),step(.5,z.y)); ad=.7; m+=exp(-r*r*6.)*.18; }
        else if(uK==6){ float g=z.w*6.28+uT*.7, co=cos(g), se=sin(g); vec2 q=mat2(co,-se,se,co)*p; m=smoothstep(.72,.45,length(q*vec2(1.,1.7))); c=mix(vec3(.42,.40,.40),vec3(.70,.67,.63),z.y); ad=0.; m*=.7; }
        else { float d=length(p); m=smoothstep(1.,.1,d)*.34; c=vec3(.93,.88,.76); ad=.1; }
        m*=a; gl_FragColor=vec4(c*m,m*(1.-ad)); }`;
    for (let i = 0; i < 7; i++) { const u = { uT: { value: 0 }, uPx: this.uPx, uInv: { value: 1 }, uK: { value: 0 }, uM: { value: new THREE.Matrix4() } }, p = new THREE.Points(ge, L(new THREE.ShaderMaterial(soma({ uniforms: u, vertexShader: vs, fragmentShader: fs })))); p.frustumCulled = false; p.renderOrder = 7; p.visible = false; this.emis.push({ p, u, t: 0, dur: 0, m: null }); this.g.add(p); }
    // brilho em volta da carta
    const ga = L(new THREE.PlaneGeometry(LARG + 1.0, ALT + 1.0).rotateX(-Math.PI / 2)); this.aF = new THREE.InstancedBufferAttribute(new Float32Array(MAX_AURA), 1); this.aC = new THREE.InstancedBufferAttribute(new Float32Array(MAX_AURA * 3), 3); this.aF.setUsage(THREE.DynamicDrawUsage); this.aC.setUsage(THREE.DynamicDrawUsage); ga.setAttribute('af', this.aF); ga.setAttribute('ac', this.aC);
    this.auras = new THREE.InstancedMesh(ga, L(new THREE.ShaderMaterial(soma({ uniforms: { uT: this.uT }, vertexShader: 'attribute float af; attribute vec3 ac; varying vec2 v; varying float f; varying vec3 c; void main(){ v=position.xz; f=af; c=ac; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: `uniform float uT; varying vec2 v; varying float f; varying vec3 c; void main(){ vec2 d=abs(v)-vec2(${(LARG / 2 - 0.05).toFixed(3)},${(ALT / 2 - 0.05).toFixed(3)}); float q=length(max(d,0.))+min(max(d.x,d.y),0.)-.05; if(q<-.02) discard; float b=1.-smoothstep(.17,.35,q);
      float borda=1.-smoothstep(.002,.009+fwidth(q),abs(q-.017));
      float a=(exp(-max(q,0.)*30.)*.47+exp(-max(q,0.)*9.5)*.23+.58*borda)*b*f*(1.+.065*sin(uT*1.8)); gl_FragColor=vec4(c*a,a*.12); }` }))), MAX_AURA); // A carta fechada gira o plano luminoso em 180°. Desenhar também seu verso.
    (this.auras.material as THREE.ShaderMaterial).side = THREE.DoubleSide;
    (this.auras.material as THREE.ShaderMaterial).forceSinglePass = true;
    this.auras.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.auras.frustumCulled = false; this.auras.renderOrder = 2; this.auras.count = 0; this.g.add(this.auras);
    this.f[PILOTO] = this.alvo[PILOTO] = 1; this.por();
  }
  /** detalhe por aparelho */
  nivel(n: 'alta' | 'media' | 'economica') { this.pontos = n === 'alta' ? PONTOS : n === 'media' ? 84 : 36; for (const e of this.emis) e.p.geometry.setDrawRange(0, this.pontos); this.poeira.visible = n !== 'economica'; }
  tela(alturaPx: number, fov: number) { this.uPx.value = alturaPx / (2 * Math.tan((fov * Math.PI) / 360)); }
  /** leva as velas para onde há espaço na mesa; elas deslizam até lá */
  arrumar(l: [number, number][], esc: number, ja: boolean) { l.forEach(([x, z], i) => { this.vai[i].set(x + acaso(i, 30) * 0.05 * esc, esc, z + acaso(i, 31) * 0.06 * esc); }); if (ja || !this.posta) { this.posta = true; this.esta.forEach((p, i) => p.copy(this.vai[i])); this.assentarVelas(); this.por(); } }
  private vai = X.map((x) => new THREE.Vector3(x, 1, -2)); private esta = X.map((x) => new THREE.Vector3(x, 1, -2)); private posta = false; movendo = false; private corpos: THREE.InstancedMesh[] = [];
  private assentarVelas() { const m = new THREE.Matrix4(), [velas, pires, pavio] = this.corpos; this.esta.forEach((p, i) => { const e = p.y, g = 1 + 0.12 * acaso(i, 8); velas.setMatrixAt(i, m.makeRotationY(i * 1.7).scale(new THREE.Vector3(g * e, H[i] * e, g * e)).setPosition(p.x, 0.012, p.z)); pires.setMatrixAt(i, m.makeRotationY(i).scale(new THREE.Vector3(e, e, e)).setPosition(p.x, 0.001, p.z)); pavio.setMatrixAt(i, m.makeRotationZ(0.12 * acaso(i, 4)).setPosition(p.x, H[i] * e + 0.026, p.z)); this.chamas.setMatrixAt(i, m.makeScale(e, e, e).setPosition(p.x, H[i] * e + 0.10 * e, p.z)); }); for (const o of [...this.corpos, this.chamas]) o.instanceMatrix.needsUpdate = true; }
  get acesas() { return this.alvo.reduce((a, x) => a + x, 0); }
  /** acende uma vela por resposta, além da primeira, que nunca se apaga; devolve quantas mudaram */
  velas(n: number, ja = false): number { let m = 0; ORDEM.forEach((i, k) => { const v = k <= n ? 1 : 0; if (this.alvo[i] !== v) { this.alvo[i] = v; m += v ? 1 : -1; } if (ja) this.f[i] = v; }); if (ja) this.por(); return m; }
  sopro(x: number) { this.uSopro.value = x; this.por(); }
  private por() { let s = 0, x = 0, z = 0; for (let i = 0; i < N_VELAS; i++) { const p = this.esta[i], tt = this.uT.value; pocas.value[i].set(p.x, p.z, this.f[i] * (1 + 0.08 * Math.sin(tt * (6 + i) + i * 2) + 0.05 * Math.sin(tt * 13.1 + i * 5)) * (1 + 0.7 * this.uSopro.value)); z += p.z * this.f[i]; this.fa.setX(i, this.f[i]); this.fb.setX(i, this.f[i]); s += this.f[i]; x += p.x * this.f[i]; } this.fa.needsUpdate = this.fb.needsUpdate = true; const t = this.uT.value, tr = 1 + 0.045 * Math.sin(t * 7.3) + 0.035 * Math.sin(t * 11.9 + 1.7) + 0.03 * Math.sin(t * 3.1); this.lampada.intensity = (0.45 + s * 0.42) * tr * (1 + 0.55 * this.uSopro.value) * (s > 0 ? 1 : 0); if (s) this.lampada.position.set((x / s) * 0.7, 1.25, z / s + 0.3 * Math.sign(-z || 1)); }
  /** centelhas do elemento, presas à carta: sobem, caem ou giram na direção de quem lê */
  soltar(k: Elemento, m: THREE.Matrix4, inv = false) { const e = this.emis[this.vez++ % this.emis.length]; e.m = m; e.t = 0; e.dur = k === 'giz' ? 0.9 : 3.1; e.u.uK.value = TIPOS.indexOf(k); e.u.uInv.value = inv ? -1 : 1; e.u.uT.value = 0; e.p.visible = true; }
  comecar() { this.n = 0; }
  aura(m: THREE.Matrix4, forca: number, c: [number, number, number], alta: boolean) { if (this.n >= MAX_AURA || forca < 0.004) return; _b.copy(m).multiply(alta ? _baixo : _rente); // Com o verso para cima, o eixo Y local aponta para baixo do tecido.
    if (!alta) _b.elements[13] = Math.max(.002, _b.elements[13]);
    this.auras.setMatrixAt(this.n, _b); this.aF.setX(this.n, forca); this.aC.setXYZ(this.n++, c[0], c[1], c[2]); }
  fechar() { this.auras.count = this.n; this.auras.instanceMatrix.needsUpdate = this.aF.needsUpdate = this.aC.needsUpdate = true; }
  /** um arco de luz de carta em carta; p vai de 0 ao número de saltos */
  costura(pts: THREE.Vector3[] | null) {
    if (this.linha) { this.linha.m.forEach((m) => { this.g.remove(m); m.geometry.dispose(); (m.material as THREE.Material).dispose(); }); this.g.remove(this.linha.cab); this.linha.cab.geometry.dispose(); (this.linha.cab.material as THREE.Material).dispose(); this.linha = null; } if (!pts || pts.length < 2) return null; const u = { value: 0 }, ms: THREE.Mesh[] = [], cs: THREE.CubicBezierCurve3[] = [];
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], d = a.distanceTo(b), alt = 0.16 + d * 0.22, c = new THREE.CubicBezierCurve3(a, a.clone().lerp(b, 0.22).add(new THREE.Vector3(0, alt, -d * 0.10)), a.clone().lerp(b, 0.78).add(new THREE.Vector3(0, alt, -d * 0.10)), b); cs.push(c); const g = new THREE.TubeGeometry(c, 56, 0.0085, 6), m = new THREE.Mesh(g, new THREE.ShaderMaterial(soma({ uniforms: { uP: u, uI: { value: i } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }', fragmentShader: 'uniform float uP,uI; varying vec2 v; void main(){ float q=uP-uI; if(v.x>q) discard; float l=clamp(q-v.x,0.,9.); float cab=exp(-l*5.); float tor=.72+.28*sin(v.x*95.+v.y*6.283); vec3 c=mix(vec3(.84,.33,.12)*tor,vec3(1.,.88,.56),cab); float a=mix(.62,1.,cab)*smoothstep(0.,.05,v.x)*smoothstep(1.,.95,v.x*step(1.,q)+(1.-step(1.,q))*.9); gl_FragColor=vec4(c*a,a*(1.-.6*cab)); }' }))); m.renderOrder = 8; m.frustumCulled = false; ms.push(m); this.g.add(m); }
    const gc = new THREE.BufferGeometry(); gc.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3)); const cab = new THREE.Points(gc, new THREE.ShaderMaterial(soma({ uniforms: { uPx: this.uPx, uT: this.uT, uF: { value: 1 } }, vertexShader: 'uniform float uPx; void main(){ vec4 q=viewMatrix*modelMatrix*vec4(position,1.); gl_Position=projectionMatrix*q; gl_PointSize=clamp(uPx*.34/-q.z,8.,160.); }', fragmentShader: 'uniform float uT,uF; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=length(p), g=atan(p.y,p.x)+uT*.9; float e=mix(.10,.55,pow(abs(cos(g*2.)),18.)); float m=smoothstep(.06,-.03,r-e); float h=exp(-r*r*7.)*.55*smoothstep(1.,.7,r); vec3 c=vec3(1.,.96,.80)*m+vec3(1.,.58,.20)*h; gl_FragColor=vec4(c*uF,m*.4*uF); }' }))); cab.frustumCulled = false; cab.renderOrder = 9; this.g.add(cab); this.linha = { m: ms, u, cab };
    return (p: number) => { u.value = p; const i = Math.min(cs.length - 1, Math.floor(p)), k = Math.min(1, p - i), v = cs[i].getPoint(k), a = gc.getAttribute('position') as THREE.BufferAttribute; a.setXYZ(0, v.x, v.y, v.z); a.needsUpdate = true; (cab.material as THREE.ShaderMaterial).uniforms.uF.value = p >= cs.length ? 0 : 1; };
  }
  /** avança o tempo; ar = quanto a cena respira (0 = parada). Devolve se algo com começo e fim ainda está em curso */
  tempo(dt: number, ar: number): boolean {
    let at = false; this.uAr.value = ar; if (ar > 0.001) this.uT.value += dt; for (let i = 0; i < N_VELAS; i++) { const d = this.alvo[i] - this.f[i]; if (Math.abs(d) > 0.002) { this.f[i] += d * Math.min(1, dt * (d > 0 ? 3.2 : 5)); at = true; } else this.f[i] = this.alvo[i]; } this.movendo = false; this.esta.forEach((p, i) => { const q = this.vai[i]; if (p.distanceToSquared(q) > 1e-6) { p.lerp(q, Math.min(1, dt * 4)); this.movendo = at = true; } }); if (this.movendo) this.assentarVelas(); if (at && ar <= 0.001) this.uT.value += dt;
    for (const e of this.emis) if (e.p.visible) { e.t += dt; if (e.t > e.dur || !e.m) { e.p.visible = false; e.m = null; continue; } e.u.uT.value = e.t; e.u.uM.value.copy(e.m); at = true; } if (at || ar > 0.001) this.por(); return at;
  }
  get relogio() { return this.uT; }
  aquietar() {
    this.f.set(this.alvo); this.uAr.value = 0; this.movendo = false;
    this.esta.forEach((p, i) => p.copy(this.vai[i]));
    this.assentarVelas(); this.apagarCentelhas(); this.por();
  }
  apagarCentelhas() { for (const e of this.emis) { e.p.visible = false; e.m = null; } }
  /** compila tudo de uma vez, antes de a mesa entrar em cena */
  mostrarTudo(s: boolean) { for (const e of this.emis) e.p.visible = s; if (s) { this.auras.count = 1; } else this.auras.count = this.n; }
  dispor() { this.costura(null); this.lixo.forEach((x) => x.dispose()); this.g.traverse((o) => { if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose(); }); }
}
const _b = new THREE.Matrix4(), _baixo = new THREE.Matrix4().makeTranslation(0, -0.009, 0), _rente = new THREE.Matrix4().makeTranslation(0, 0, 0);
