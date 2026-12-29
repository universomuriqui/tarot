// Matéria da mesa: geometria da carta com espessura e flexão, papel com verniz localizado, madeira, tecido e luz de fim de tarde.
import * as THREE from 'three';
import { ALT, LARG } from './tipos';
export const ESP = 0.0042, RAIO = 0.042; // 0,42 mm; canto de 4,2 mm
/** uma só malha: face (lado 0), verso (1) e borda (2) */
export function geometriaCarta(nx = 10, ny = 16) {
  const p: number[] = [], n: number[] = [], uv: number[] = [], l: number[] = [], ix: number[] = []; const w = LARG / 2, h = ALT / 2, ys: number[] = [];
  for (let i = 0; i <= 4; i++) ys.push(-h + RAIO * (1 - Math.cos((i / 4) * Math.PI * 0.5))); for (let i = 1; i < ny; i++) ys.push(-h + RAIO + (2 * h - 2 * RAIO) * (i / ny)); for (let i = 4; i >= 0; i--) ys.push(h - RAIO * (1 - Math.cos((i / 4) * Math.PI * 0.5)));
  const meia = (y: number) => { const d = Math.abs(y) - (h - RAIO); return d <= 0 ? w : w - RAIO + Math.sqrt(Math.max(0, RAIO * RAIO - d * d)); };
  for (const s of [1, -1]) { const b = p.length / 3; for (const y of ys) { const m = meia(y); for (let i = 0; i <= nx; i++) { const x = -m + (2 * m * i) / nx; p.push(x, (s * ESP) / 2, -y); n.push(0, s, 0); uv.push(s > 0 ? x / LARG + 0.5 : 0.5 - x / LARG, y / ALT + 0.5); l.push(s > 0 ? 0 : 1); } }
    for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < nx; i++) { const a = b + j * (nx + 1) + i, c = a + nx + 1; if (s > 0) ix.push(a, a + 1, c, a + 1, c + 1, c); else ix.push(a, c, a + 1, a + 1, c, c + 1); } }
  const volta: [number, number][] = []; for (const y of ys) volta.push([meia(y), y]); for (let j = ys.length - 1; j >= 0; j--) volta.push([-meia(ys[j]), ys[j]]); const b = p.length / 3;
  volta.forEach(([x, y], i) => { const [xa, ya] = volta[(i + volta.length - 1) % volta.length], [xb, yb] = volta[(i + 1) % volta.length], tx = xb - xa, ty = yb - ya, q = Math.hypot(tx, ty) || 1; for (const s of [1, -1]) { p.push(x, (s * ESP) / 2, -y); n.push(ty / q, 0, tx / q); uv.push(i / volta.length, s * 0.5 + 0.5); l.push(2); } });
  for (let i = 0; i < volta.length; i++) { const a = b + i * 2, c = b + ((i + 1) % volta.length) * 2; ix.push(a, a + 1, c, a + 1, c + 1, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('lado', new THREE.Float32BufferAttribute(l, 1)); g.setIndex(ix); g.computeBoundingSphere(); return g;
}
export interface UnisCarta { uFace: { value: THREE.Texture | null }; uVerso: { value: THREE.Texture | null }; uViva: { value: THREE.Texture | null }; uVida: { value: number }; uCurva: { value: THREE.Vector3 }; uFoco: { value: THREE.Vector4 }; uApaga: { value: number }; uSem: { value: number }; uPronta: { value: number }; uMao: { value: number }; uImp: { value: number }; uBrilho: { value: number } }
/** relógio do ouro do verso: o mesmo para todas as cartas */
export const brilho = { value: 0 };
export const unisCarta = (): UnisCarta => ({ uFace: { value: null }, uVerso: { value: null }, uViva: { value: null }, uVida: { value: 0 }, uCurva: { value: new THREE.Vector3() }, uFoco: { value: new THREE.Vector4(0, 0, 0.2, 0) }, uApaga: { value: 0 }, uSem: { value: 0 }, uPronta: { value: 0 }, uMao: { value: 0 }, uImp: { value: 1 }, uBrilho: brilho });
const VERT_P = /* glsl */`attribute float lado; varying float vLado; varying vec2 vUvc; varying vec2 vMm;
#ifdef USE_INSTANCING
attribute vec3 curva; attribute float sem;
#endif
uniform vec3 uCurva; uniform float uSem; varying float vSem;
vec3 dobra(vec3 p, vec3 c){ float x=p.x/${(LARG / 2).toFixed(3)}, z=p.z/${(ALT / 2).toFixed(3)}; p.y += c.x*(x*x) + c.y*(z*z) + c.z*x*z; return p; }`;
const FRAG_P = /* glsl */`varying float vLado; varying vec2 vUvc; varying vec2 vMm; varying float vSem; uniform sampler2D uFace,uVerso,uViva; uniform float uVida,uApaga,uPronta,uMao,uImp,uBrilho; uniform vec4 uFoco;
float hc(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float nc(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hc(i),hc(i+vec2(1,0)),f.x),mix(hc(i+vec2(0,1)),hc(i+vec2(1,1)),f.x),f.y); }
float tinta_=0., ouro_=0.;`;
export function materialCarta(u: UnisCarta, o: { instanciado?: boolean; fino?: boolean } = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0, envMapIntensity: 0.75 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_P)
      .replace('#include <beginnormal_vertex>', `vec3 cv=uCurva; vSem=uSem;\n#ifdef USE_INSTANCING\ncv+=curva; vSem=sem;\n#endif\nvec3 objectNormal=normal; { float e=.01; vec3 q0=dobra(position,cv), q1=dobra(position+vec3(e,0,0),cv), q2=dobra(position+vec3(0,0,e),cv); vec3 nn=normalize(cross(q2-q0,q1-q0)); if(lado<.5) objectNormal=nn; else if(lado<1.5) objectNormal=-nn; }\n#ifdef USE_TANGENT\nvec3 objectTangent=vec3(tangent.xyz);\n#endif`)
      .replace('#include <begin_vertex>', 'vec3 transformed=dobra(position,cv); vLado=lado; vUvc=uv; vMm=vec2(position.x,-position.z)*100.;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG_P)
      .replace('#include <map_fragment>', `vec3 pap=vec3(.80,.74,.62); vec3 kc=pap;
      if(vLado<.5){ ${o.instanciado ? 'kc=pap;' : `kc=mix(pap,texture2D(uFace,vUvc).rgb,uPronta); if(uVida>.001){ vec2 a=(vec2(vUvc.x,1.-vUvc.y)*vec2(70.,120.)-3.5)/vec2(63.,104.); if(a.x>.006&&a.x<.994&&a.y>.004&&a.y<.996){ vec3 vv=texture2D(uViva,vec2(a.x,1.-a.y)).rgb; vv=mix(vv/12.92,pow((vv+.055)/1.055,vec3(2.4)),step(.04045,vv)); kc=mix(kc,vv,uVida); } }`} }
      else if(vLado<1.5){ kc=texture2D(uVerso,vUvc).rgb; float ou=smoothstep(.10,.34,kc.r-kc.b)*smoothstep(.16,.40,kc.g); ouro_=ou;
        float reflexo=dot(normalize(vViewPosition),normalize(vNormal));
        float fx=pow(.5+.5*sin(vMm.x*.085+vMm.y*.050-uBrilho*1.15+3.*reflexo),18.);
        kc+=vec3(1.,.74,.30)*ou*fx*.40; }
      else { // Miolo do papel e duas lâminas prensadas, filtradas à distância.
        float fibra=nc(vec2(vMm.x*.9+vMm.y*.63,vSem*17.));
        float lamina=smoothstep(.20,.48,abs(vUvc.y-.5));
        kc=mix(vec3(.48,.31,.16),pap,lamina)*(.79+.30*fibra);
       }
      tinta_ = vLado<1.5 ? 1.-smoothstep(.02,.30,dot(kc,vec3(.3,.59,.11))) : 0.;
      ${o.instanciado ? '' : `if(vLado<.5&&uFoco.w>.001){ vec2 d=(vec2(vUvc.x,1.-vUvc.y)-uFoco.xy)*vec2(${(LARG / ALT).toFixed(4)},1.); float q=length(d); float den=1.-smoothstep(uFoco.z*.75,uFoco.z*1.35,q); float anel=smoothstep(.012,.0,abs(q-uFoco.z*1.05)); kc=mix(kc,kc*(.66+.62*den),uFoco.w*.85); kc+=vec3(.95,.38,.10)*anel*uFoco.w*.6; }`}
      ${o.instanciado ? '' : `if(vLado<.5&&uImp<.999){ float lu=dot(kc,vec3(.3,.59,.11)), tr=1.-smoothstep(.035,.11,lu), qt=smoothstep(-.03,.05,kc.r-kc.b); float y=1.-vUvc.y+(nc(vMm*vec2(.10,.35))-.5)*.16+(nc(vMm*vec2(1.6,.5))-.5)*.05, fz=uImp*3.; float a1=smoothstep(0.,.07,fz*1.22-y-.04), a2=smoothstep(0.,.10,(fz-.85)*1.10-y-.04), a3=smoothstep(0.,.10,(fz-1.75)*1.10-y-.04); float gr=step(.12,nc(vMm*vec2(5.,2.3))+a2*.5); vec3 pr=mix(pap,kc,(1.-tr)*mix(a3,a2*gr,qt)); pr=mix(pr,kc,tr*a1); float rolo=exp(-pow((fz*1.22-y-.04)*16.,2.))+.7*exp(-pow(((fz-.85)*1.10-y-.04)*16.,2.))+.7*exp(-pow(((fz-1.75)*1.10-y-.04)*16.,2.)); kc=pr*(1.+.22*rolo); tinta_=max(tinta_*a1,rolo*.8); }`}
      kc*=1.-uApaga*.62; diffuseColor.rgb*=kc;`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*uMao*.34;').replace('#include <roughnessmap_fragment>', `float roughnessFactor=roughness; roughnessFactor=mix(mix(roughnessFactor,.27,tinta_*.85),.32,ouro_); ${o.fino === false ? '' : 'roughnessFactor+=.10*(nc(vMm*2.6)-.5);'}`)
      .replace('#include <normal_fragment_maps>', o.fino === false ? '' : `{ vec2 g=vMm*vec2(9.,5.5); float a=nc(g), bx=nc(g+vec2(.6,0.)), bz=nc(g+vec2(0.,.6)); vec3 t1=normalize(dFdx(-vViewPosition)); vec3 t2=normalize(cross(normal,t1)); normal=normalize(normal+((a-bx)*t1+(a-bz)*t2)*.05*(1.-tinta_*.7)); }`);
  };
  m.customProgramCacheKey = () => 'carta' + (o.instanciado ? 'i' : 'u') + (o.fino === false ? 'b' : 'f'); return m;
}
const h2 = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
/** a luz de cada vela no pano e na madeira: x, z e força */
export const pocas = { value: Array.from({ length: 6 }, () => new THREE.Vector3()) };
// Uma mesma luz atravessa a madeira e o tecido, mais quente perto do foco.
const luzDaMesa = /* glsl */ `uniform vec3 uPoca;
vec3 poca(vec2 p){
  vec2 d=(p-uPoca.xy)/max(.01,uPoca.z)-vec2(.19,-.12);
  vec2 eixo=vec2(.84,-.54);
  vec2 v=vec2(dot(d,eixo)*.87,dot(d,vec2(-eixo.y,eixo.x))*1.17);
  float foco=exp(-dot(v,v)*1.15);
  return mix(vec3(.135,.18,.245),vec3(1.39,1.26,1.13),foco);
}`;
/** tecido tingido, trama visível só de perto, barra bordada */
export function materialTecido() {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.94, metalness: 0, envMapIntensity: 0.35 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvT=position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 uVelas[6]; vec3 velas(vec2 p){ vec3 a=vec3(0.); for(int i=0;i<6;i++){ vec2 d=p-uVelas[i].xy; float q=dot(d,d); a+=uVelas[i].z*(exp(-q*3.6)*1.5+exp(-q*.55)*.55); } return vec3(1.)+a*vec3(1.75,.92,.36); } ${luzDaMesa} varying vec2 vT; uniform vec2 uMeio; float hc(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float nc(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hc(i),hc(i+vec2(1,0)),f.x),mix(hc(i+vec2(0,1)),hc(i+vec2(1,1)),f.x),f.y); }`)
      .replace('#include <map_fragment>', `float n=nc(vT*1.1)*.6+nc(vT*4.3)*.4; vec3 k=mix(vec3(.013,.030,.050),vec3(.024,.054,.080),n); vec2 tr=vT*vec2(64.,64.); float per=clamp(1.-length(fwidth(tr))*2.6,0.,1.); float fio=mix(.5,abs(sin(tr.x*3.1416))*step(.5,fract(tr.y*.5+floor(tr.x)*.5))+abs(sin(tr.y*3.1416))*step(.5,1.-fract(tr.y*.5+floor(tr.x)*.5)),per); k*=.78+.44*fio;
      vec2 d=uMeio-abs(vT); float b=min(d.x,d.y); float al=d.x<d.y?vT.y:vT.x; float aa=fwidth(b)*1.2; float l1=smoothstep(aa,0.,abs(b-.34)-.012)+smoothstep(aa,0.,abs(b-.62)-.012); float zz=abs(fract(al*2.6)-.5)*2.; float l2=smoothstep(aa,0.,abs(b-.48-(zz-.5)*.16)-.013); float pt=.72+.28*step(.35,fract(al*26.)); k=mix(k,vec3(.50,.135,.045),clamp(l1,0.,1.)*pt*.85); k=mix(k,vec3(.55,.33,.075),clamp(l2,0.,1.)*pt*.85); diffuseColor.rgb*=k*poca(vT)*velas(vT);`)
      .replace('#include <normal_fragment_maps>', `{ vec2 g=vT*vec2(64.,64.)*3.1416; float per2=clamp(1.-length(fwidth(vT*64.))*2.6,0.,1.); vec3 t1=normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz), t2=normalize((viewMatrix*vec4(0.,0.,1.,0.)).xyz); normal=normalize(normal+(t1*cos(g.x)+t2*cos(g.y))*.16*per2+(t1*(nc(vT*2.)-.5)+t2*(nc(vT*2.+7.)-.5))*.10); }`);
    s.uniforms.uMeio = m.userData.uMeio; s.uniforms.uPoca = m.userData.uPoca; s.uniforms.uVelas = pocas;
  }; m.userData.uMeio = { value: new THREE.Vector2(5, 3.4) }; m.userData.uPoca = { value: new THREE.Vector3(0, 0, 5) }; return m;
}
/** jacarandá encerado */
export function materialMadeira() {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0, envMapIntensity: 0.8 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvT=(modelMatrix*vec4(position,1.)).xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 uVelas[6]; vec3 velas(vec2 p){ vec3 a=vec3(0.); for(int i=0;i<6;i++){ vec2 d=p-uVelas[i].xy; float q=dot(d,d); a+=uVelas[i].z*(exp(-q*3.6)*1.5+exp(-q*.55)*.55); } return vec3(1.)+a*vec3(1.75,.92,.36); } ${luzDaMesa} varying vec2 vT; float hc(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float nc(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hc(i),hc(i+vec2(1,0)),f.x),mix(hc(i+vec2(0,1)),hc(i+vec2(1,1)),f.x),f.y); } float gv=0.;`)
      .replace('#include <map_fragment>', `float tab=floor(vT.y/1.9+.35); vec2 q=vec2(vT.x*.55+hc(vec2(tab,2.))*9.,vT.y*2.1); float o=nc(vec2(q.x*.8,q.y*.55+tab*7.))*5.+nc(vec2(q.x*2.2,q.y*3.))*.9; float an=abs(fract(q.y*1.9+o)-.5)*2.; gv=smoothstep(.15,.95,an); float po=nc(vec2(vT.x*3.,vT.y*85.))*nc(vec2(vT.x*1.3,vT.y*22.)); vec3 k=mix(vec3(.030,.011,.006),vec3(.135,.052,.024),gv*.75+.25*po); k*=.75+.5*hc(vec2(tab,5.)); float jt=smoothstep(.012,.0,abs(fract(vT.y/1.9+.35)-.0)*1.9); k*=1.-.75*jt; diffuseColor.rgb*=k*poca(vT)*velas(vT);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=roughness+.18*(nc(vec2(vT.x*4.,vT.y*60.))-.5)+.12*(1.-gv);'); s.uniforms.uPoca = m.userData.uPoca; s.uniforms.uVelas = pocas;
  }; m.userData.uPoca = { value: new THREE.Vector3(0, 0, 5) }; return m;
}
/** luz do ateliê: janela fria de um lado, lamparina quente do outro */
export function ambiente(r: THREE.WebGLRenderer) {
  const s = new THREE.Scene(); const cx = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 14), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 v; void main(){ v=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 v; void main(){ float h=v.y; vec3 c=mix(vec3(.018,.014,.013),vec3(.055,.042,.040),smoothstep(-.3,.9,h)); vec2 j=vec2(atan(v.x,-v.z)+1.05,h-.42); float jan=smoothstep(.42,.36,abs(j.x))*smoothstep(.30,.25,abs(j.y)); float cai=step(.02,abs(j.x))*step(.018,abs(j.y+.02)); c+=vec3(1.25,.98,1.35)*jan*cai*mix(1.,2.1,smoothstep(-.3,.3,-j.y)); vec3 L=normalize(vec3(.72,.52,-.45)); c+=vec3(9.,4.3,1.5)*smoothstep(.975,.995,dot(v,L)); c+=vec3(.55,.24,.09)*smoothstep(.55,1.,dot(v,L)); gl_FragColor=vec4(c,1.); }` })); s.add(cx);
  const p = new THREE.PMREMGenerator(r), t = p.fromScene(s, 0.02); p.dispose(); cx.geometry.dispose(); (cx.material as THREE.Material).dispose(); return t;
}
/** A mesma luz, já calculada por ferramentas/ambiente.mjs: poupa segundos na primeira visita. O arquivo traz as seis faces do cubo em cada nível, em RGBE, em planos, comprimido. */
export async function ambientePronto(r: THREE.WebGLRenderer): Promise<THREE.WebGLCubeRenderTarget | null> {
  try {
    const q = await fetch(import.meta.env.BASE_URL + 'ambiente.dat'); if (!q.ok || !q.body) return null; const b = new Uint8Array(await new Response(q.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), lado = b[0] * 256 + b[1], niveis = b[2], w = lado * 6; let h = 0; for (let k = 0; k < niveis; k++) h += lado >> k; const n = w * h; if (b[3] !== 188 || b.length !== 4 + n * 4 || +THREE.REVISION !== b[3]) return null;
    const d = new Uint8Array(n * 4); for (let c = 0; c < 4; c++) for (let i = 0, k = 4 + c * n; i < n; i++) d[i * 4 + c] = b[k + i]; const folha = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.UnsignedByteType); folha.needsUpdate = true;
    const alvo = new THREE.WebGLCubeRenderTarget(lado, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, colorSpace: THREE.LinearSRGBColorSpace, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: false, depthBuffer: false }), t = alvo.texture as THREE.CubeTexture & { isPMREMTexture: boolean; mipmaps: unknown[] }; for (let k = 0; k < niveis; k++) t.mipmaps.push({ width: lado >> k, height: lado >> k }); t.isPMREMTexture = true;
    const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { f: { value: folha }, o: { value: new THREE.Vector2() } }, vertexShader: 'in vec3 position; void main(){ gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'precision highp float; precision highp int; uniform highp sampler2D f; uniform vec2 o; out vec4 c; void main(){ vec4 t=texelFetch(f,ivec2(o)+ivec2(gl_FragCoord.xy),0)*255.; c=vec4(t.a<.5?vec3(0.):(t.rgb+.5)*exp2(t.a-136.),1.); }' }), g = new THREE.PlaneGeometry(2, 2), cena = new THREE.Scene(), cam = new THREE.Camera(), mh = new THREE.Mesh(g, m); mh.frustumCulled = false; cena.add(mh);
    const tm = r.toneMapping; r.toneMapping = THREE.NoToneMapping; for (let k = 0, y = 0; k < niveis; y += lado >> k++) for (let c = 0; c < 6; c++) { m.uniforms.o.value.set(c * (lado >> k), y); r.setRenderTarget(alvo, c, k); r.render(cena, cam); } r.setRenderTarget(null); r.toneMapping = tm; m.dispose(); g.dispose(); folha.dispose(); return alvo;
  } catch { return null; }
}
export function texturaVersoVazia() { const c = document.createElement('canvas'); c.width = 8; c.height = 14; const x = c.getContext('2d')!; x.fillStyle = '#1d2f4c'; x.fillRect(0, 0, 8, 14); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export const acaso = (i: number, k = 1) => h2(i * 1.37 + 0.11, k * 2.71 + 0.3) * 2 - 1; // desalinho visual fixo por índice; não participa do sorteio
