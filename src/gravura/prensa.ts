// A prensa: recebe a cena, separa chapas (cor, normal, identidade, profundidade),
// entinta os contornos e imprime sobre papel. Um único caminho para imagem parada e viva.
import * as THREE from 'three';
import { Cena, comum, T } from './nucleo';

const vertical = new THREE.Vector3(0, 1, 0);
const quad = /* glsl */`precision highp float; in vec3 position; out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
const FRAG = /* glsl */`
precision highp float; precision highp int; in vec2 vUv; out vec4 cor;
uniform sampler2D t0,t1,tz; uniform vec2 uRes; uniform float uLinha,uSemente,uTempo,uVida,uNear,uFar,uGrao; uniform int uEstilo;
uniform vec3 uTinta,uCeuA,uCeuB,uCeuC,uPapel; uniform int uCeu; uniform vec2 uCentro; uniform float uN,uCeuF; uniform vec2 uPar;
float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float zl(vec2 u){ float z=textureLod(tz,u,0.).r*2.-1.; return 2.*uNear*uFar/(uFar+uNear-z*(uFar-uNear)); }
float idd(vec4 s){ return floor(s.b*255.+.5)*256.+floor(s.a*255.+.5); }
vec3 ceu(vec2 u, out float ink){
  ink=0.; vec2 q=u; q.x+=uPar.x*.02; q.y+=uPar.y*.02; // As faixas mais altas correm à frente do horizonte, sem mover as figuras.
  if(uCeu==2||uCeu==3) q.x-=uVida*(.035+.135*smoothstep(.3,1.,q.y));
  float g=smoothstep(.12,.98,q.y+(ns(vec2(q.x*3.,q.y*2.)+uSemente)-.5)*.10); vec3 c=mix(uCeuB,uCeuA,g);
  vec2 p=(q-uCentro)*vec2(uRes.x/uRes.y,1.); float an=atan(p.y,p.x), r=length(p); float px=1./uRes.y;
  if(uCeu==1){ float a=an/6.28318*uN-uVida*.48; float w=abs(fract(a)-.5); float larg=.10+.05*ns(vec2(floor(a)*3.1,r*7.)); float d=(w-larg)*6.28318*r/uN; float k=(1.-smoothstep(-px,px,d))*smoothstep(.02,.10,r)*step(.18,ns(vec2(floor(a)*5.3,r*9.+uSemente))); c=mix(c,uCeuC,k*uCeuF); }
  else if(uCeu==2){ float y=q.y*uN+(ns(vec2(q.x*5.,q.y*9.)+uSemente)-.5)*1.3; float w=abs(fract(y)-.5); float k=(1.-smoothstep(.10,.10+fwidth(y)*1.5,w*(1.2-ns(vec2(q.x*7.,floor(y)*2.7))*.9)))*step(.35,ns(vec2(q.x*4.+floor(y)*1.9,floor(y)))); c=mix(c,uCeuC,k*uCeuF); }
  else if(uCeu==3){ float y=(q.y*1.0+q.x*.18)*uN+(ns(q*vec2(6.,9.)+uSemente)-.5)*1.5; float w=abs(fract(y)-.5); float k=(1.-smoothstep(.05,.05+fwidth(y)*1.5,w))*smoothstep(.45,.62,ns(vec2(q.x*13.+floor(y)*3.3,floor(y)*1.7+uSemente))); c=mix(c,uCeuC,k*uCeuF); }
  else if(uCeu==4||uCeu==6){ float inc=uCeu==4?.24:2.6; vec2 e=uCeu==4?vec2(q.x+q.y*inc,q.y):vec2(q.y+q.x*.42,q.x); float x=e.x*uN; float id=floor(x); float yy=e.y*(uCeu==4?5.:3.4)+h1(vec2(id,3.))*9.+uTempo*(uCeu==4?2.2:-1.1); float seg=step(uCeu==4?.45:.52,fract(yy)*(.6+.6*h1(vec2(id,floor(yy))))); float w=abs(fract(x)-.5); ink=(1.-smoothstep(.05,.05+fwidth(x)*1.6,w))*seg*uCeuF*step(.3,h1(vec2(id,9.))); }
  else if(uCeu==5){ float fy=fwidth(q.y); for(int i=0;i<3;i++){ float s=uN*(1.+float(i)*.55); vec2 g=q*vec2(uRes.x/uRes.y,1.)*s; g.y+=uTempo*(.55+.2*float(i)); g.x+=sin(uTempo*.6+floor(g.y)*2.)*.15; vec2 id=floor(g), f=fract(g)-.5-(vec2(h1(id+float(i)*7.),h1(id+3.))-.5)*.6; float d=length(f)-(.09+.05*h1(id+5.)); c=mix(c,uCeuC,(1.-smoothstep(0.,fy*s*1.5,d))*uCeuF); } }
  return c;
}
void main(){
  vec2 px=1./uRes; vec2 u=vUv; float e=uRes.x/756.;
  // a mão treme: desloca a leitura do contorno por ruído de baixa frequência
  vec2 tr=(vec2(ns(u*vec2(38.,62.)+uSemente),ns(u*vec2(41.,57.)+uSemente+9.))-.5)*px*e*2.2; vec2 w=u+tr;
  vec4 c0=texture(t0,w), n0=texture(t1,w); float id0=idd(n0); float z0=zl(w); bool vazio=texture(tz,w).r>=.99999;
  vec2 reg=vec2(1.1,-.9)*px*e*(1.-uVida*.7); // registro imperfeito entre chapas
  vec4 cc=texture(t0,w+reg); bool vz2=texture(tz,w+reg).r>=.99999; float inkc; vec3 sky=ceu(u,inkc); vec3 col=vz2?sky:cc.rgb; float ink=vazio?inkc:c0.a;
  // contornos
  float larg=uLinha*e*(.82+.5*ns(u*vec2(17.,23.)+uSemente*3.)); float borda=0., vinco=0.;
  for(int k=0;k<2;k++){ float R=larg*(k==0?.5:1.); for(int i=0;i<8;i++){ float a=float(i)*.785398+float(k)*.3927; vec2 o=vec2(cos(a),sin(a))*R*px; vec4 n1=textureLod(t1,w+o,0.); float id1=idd(n1); float z1=zl(w+o); bool v1=textureLod(tz,w+o,0.).r>=.99999;
      float dz=(z0-z1); // só desenha do lado de trás: a linha não engorda para dentro da forma
      if(id0!=id1||vazio!=v1){ if(id0>.5||id1>.5) borda+= (k==0?1.:.62)*(dz>0.?1.:.8); }
      else if(!vazio){ float dn=length(n1.rg-n0.rg); float t=.022*z0; vinco+=(k==0?.8:.35)*smoothstep(t*.6,t*1.6,abs(dz)-dn*.05); vinco+=(k==0?.35:.12)*smoothstep(.22,.42,dn); }
  } }
  float linha=clamp(smoothstep(.9,4.2,borda),0.,1.); linha=max(linha,clamp(smoothstep(1.0,3.6,vinco),0.,1.)*.95);
  vec2 mm=u*vec2(63.,104.);
  // veio da matriz de madeira aparece nos chapados
  float veio=ns(vec2(mm.x*3.1+ns(mm*vec2(.08,.03)+uSemente)*9.,mm.y*.16+uSemente)); float fibra=ns(mm*vec2(9.,.55)+uSemente); float gr=(smoothstep(.60,.78,veio)*.55+smoothstep(.66,.86,fibra)*.45)*uGrao;
  float sal=smoothstep(.80,.97,ns(mm*vec2(13.,15.)))*ns(mm*2.3+uSemente);
  col*=vec3(.985,.955,.90);
  if(uEstilo==0){
    col=mix(col,uPapel,gr*.20*(1.-uVida*.6)); col=mix(col,uPapel,sal*.30*(1.-uVida*.5)); float T=max(ink,linha); T*=1.-sal*.22*(1.-uVida*.6)-gr*.05; col=mix(col,uTinta,T);
  } else if(uEstilo==1){ // papel recortado
    float s=0.; for(int i=0;i<6;i++){ vec2 o=vec2(-2.-float(i)*1.6,2.4+float(i)*1.9)*px*e; float z1=zl(w+o); s+=smoothstep(.02,.25,z0-z1); } col*=1.-s*.085; float hi=0.; { float z1=zl(w+vec2(1.4,-1.6)*px*e); hi=smoothstep(.02,.1,z1-z0); } col=mix(col,vec3(1.),hi*.35); col*=.95+.1*ns(mm*vec2(7.)); col=mix(col,uTinta,ink*.10);
  } else { // esmalte noturno
    float l=dot(col,vec3(.3,.55,.15)); col=mix(vec3(.03,.06,.11),col*vec3(.72,.82,.95),.35+.55*l); col*=.8+.35*u.y; vec3 au=mix(vec3(.62,.42,.14),vec3(1.,.86,.5),ns(mm*1.3)); col=mix(col,vec3(.02,.03,.06),ink*.45); col=mix(col,au,linha);
  }
  cor=vec4(col,1.);
}`;

const CEUS = { liso: 0, raios: 1, faixas: 2, noite: 3, chuva: 4, neve: 5, vento: 6 } as Record<string, number>;
const lin = (h: string) => { const c = new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace); return new THREE.Vector3(c.r, c.g, c.b); };

export class Prensa {
  mrt?: THREE.WebGLRenderTarget; sombra: THREE.WebGLRenderTarget; quadCena = new THREE.Scene(); quadCam = new THREE.Camera(); mat: THREE.RawShaderMaterial; matSombra: THREE.RawShaderMaterial; matSombraI: THREE.RawShaderMaterial; camL = new THREE.OrthographicCamera(-3, 3, 3, -3, 0.1, 30);
  constructor(public r: THREE.WebGLRenderer, tamSombra = 1024) {
    this.sombra = new THREE.WebGLRenderTarget(tamSombra, tamSombra, { depthTexture: new THREE.DepthTexture(tamSombra, tamSombra, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    const U = (v: any) => ({ value: v });
    this.mat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: quad, fragmentShader: FRAG, depthTest: false, depthWrite: false, uniforms: { t0: U(null), t1: U(null), tz: U(null), uRes: U(new THREE.Vector2()), uLinha: U(3.1), uSemente: U(1), uTempo: comum.uTempo, uVida: comum.uVida, uNear: U(1), uFar: U(10), uGrao: U(1), uEstilo: comum.uEstilo, uTinta: U(lin(T.jenipapo)), uPapel: U(lin('#ece5d3')), uCeuA: U(lin(T.ceu)), uCeuB: U(lin(T.caulim)), uCeuC: U(lin('#ffffff')), uCeu: U(0), uCentro: U(new THREE.Vector2(0.5, 0.8)), uN: U(40), uCeuF: U(1), uPar: U(new THREE.Vector2()) } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const m = new THREE.Mesh(g, this.mat); m.frustumCulled = false; this.quadCena.add(m);
    this.matSombra = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: `precision highp float; in vec3 position; uniform mat4 modelViewMatrix,projectionMatrix;\n#ifdef USE_INSTANCING\nin mat4 instanceMatrix;\n#endif\nvoid main(){ vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\n p=instanceMatrix*p;\n#endif\n gl_Position=projectionMatrix*modelViewMatrix*p; }`, fragmentShader: `precision mediump float; out vec4 c; void main(){ c=vec4(1.); }` });
    this.matSombraI = this.matSombra.clone(); this.matSombraI.defines = { USE_INSTANCING: '' };
  }
  tamanho(w: number, h: number) {
    if (this.mrt && this.mrt.width === w && this.mrt.height === h) return; this.mrt?.dispose();
    this.mrt = new THREE.WebGLRenderTarget(w, h, { count: 2, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
  }
  /** imprime a cena. ss = superamostragem interna */
  imprimir(c: Cena, alvo: THREE.WebGLRenderTarget | null, w: number, h: number, o: { ss?: number; par?: [number, number]; vida?: number; rumo?: number; estilo?: number; semente?: number; linha?: number } = {}) {
    const r = this.r, ss = o.ss ?? 1, W = Math.round(w * ss), H = Math.round(h * ss); this.tamanho(W, H);
    const antigo = r.getRenderTarget(), auto = r.autoClear, cs = new THREE.Color(); r.getClearColor(cs); const ca = r.getClearAlpha(), tm = r.toneMapping, sh = r.shadowMap.enabled; r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = false; r.autoClear = true;
    comum.uPx.value = W / 756; comum.uVida.value = o.vida ?? 0; comum.uEstilo.value = o.estilo ?? 0; const luz = comum.uLuz.value.copy(c.luz);
    // A mesma direção governa as hachuras e a sombra projetada. Preserva a luz original da cena.
    if (o.rumo) luz.applyAxisAngle(vertical, o.rumo);
    const cam = c.enquadrar(o.par ?? [0, 0], w / h); c.cena.updateMatrixWorld(true);
    if (!c.semSombra) {
      const L = this.camL, R = c.raioSombra; L.left = -R; L.right = R; L.top = R; L.bottom = -R; L.near = 0.1; L.far = R * 6; L.position.copy(c.alvoSombra).addScaledVector(luz, R * 3); L.up.set(0, 1, 0); L.lookAt(c.alvoSombra); L.updateProjectionMatrix(); L.updateMatrixWorld(true);
      comum.uTemSombra.value = 0; comum.uSombra.value = null; c.cena.overrideMaterial = this.matSombra; r.setRenderTarget(this.sombra); r.setClearColor(0xffffff, 1); L.layers.set(0); r.render(c.cena, L); c.cena.overrideMaterial = this.matSombraI; L.layers.set(1); r.autoClear = false; r.render(c.cena, L); r.autoClear = true; c.cena.overrideMaterial = null;
      comum.uMatSombra.value.multiplyMatrices(L.projectionMatrix, L.matrixWorldInverse); comum.uSombra.value = this.sombra.depthTexture; comum.uTemSombra.value = 1;
    } else comum.uTemSombra.value = 0;
    r.setRenderTarget(this.mrt!); r.setClearColor(0x000000, 0); r.render(c.cena, cam);
    const u = this.mat.uniforms, f = c.fundo; u.t0.value = this.mrt!.textures[0]; u.t1.value = this.mrt!.textures[1]; u.tz.value = this.mrt!.depthTexture; u.uRes.value.set(W, H); u.uSemente.value = o.semente ?? 1; u.uNear.value = cam.near; u.uFar.value = cam.far; u.uLinha.value = o.linha ?? 3.1; u.uPar.value.set(...(o.par ?? [0, 0]));
    u.uCeuA.value.copy(lin(f.a)); u.uCeuB.value.copy(lin(f.b)); u.uCeuC.value.copy(lin(f.c ?? T.caulim)); u.uCeu.value = CEUS[f.tipo ?? 'liso']; u.uCentro.value.set(...(f.centro ?? [0.5, 0.8])); u.uN.value = f.n ?? 40; u.uCeuF.value = f.forca ?? 1;
    r.setRenderTarget(alvo); r.render(this.quadCena, this.quadCam);
    r.setRenderTarget(antigo); r.setClearColor(cs, ca); r.autoClear = auto; r.toneMapping = tm; r.shadowMap.enabled = sh;
  }
  dispor() { this.mrt?.dispose(); this.sombra.dispose(); this.mat.dispose(); this.matSombra.dispose(); this.matSombraI.dispose(); }
}
