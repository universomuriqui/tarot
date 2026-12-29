import * as THREE from 'three';
import { Cena, T, V } from '../src/gravura/nucleo';
import { Prensa } from '../src/gravura/prensa';
import { figura, coroa } from '../src/gravura/figura';
const W = 504, H = 832, n = 3;
const r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W * n, H); document.body.append(r.domElement);
const pr = new Prensa(r);
const rt = new THREE.WebGLRenderTarget(W, H);
const cenas: Cena[] = [];
{ const c = new Cena(); c.vista = { cy: 0.95, alt: 2.15 }; c.fundo = { a: T.acafraoClaro, b: T.caulim };
  figura(c, { pele: T.pele2, sexo: 'm', cabelo: { cor: T.barro }, rosto: { olhar: [0, 0], boca: 0.3 }, traje: { calca: { cor: T.anilClaro }, bota: { cor: T.barro } }, pose: { D: { em: [-0.45, 1.3, 0.25], gesto: 'aberta', dir: [-0.2, 1, 0.1], palma: [0, 0, 1] }, E: { em: [0.35, 1.0, 0.3], eixo: [0, 1, 0] } } }); cenas.push(c); }
{ const c = new Cena(); c.vista = { cy: 0.95, alt: 2.15 }; c.fundo = { a: T.ceu, b: T.caulim, tipo: 'faixas', c: '#ffffff' };
  const f = figura(c, { gira: 25, pele: T.pele3, sexo: 'f', cabelo: { cor: T.jenipapo, tipo: 'longo' }, rosto: { olhar: [0.4, 0] }, traje: { tunica: { cor: T.brasil }, mangaTipo: 'larga', saia: { cor: T.brasil, comp: 0.98, roda: 0.16, barra: [0.93, 0.98, T.ouro] }, cinto: { cor: T.ouro }, capa: { cor: T.anil } }, pose: { D: { em: [-0.3, 1.25, 0.35] }, cabeca: [-20, 5, 0] } }); coroa(f); cenas.push(c); }
{ const c = new Cena(); c.vista = { cy: 0.95, alt: 2.15 }; c.fundo = { a: T.noite, b: T.anil, tipo: 'noite' };
  figura(c, { pele: T.pele4, sexo: 'm', idade: 'velho', cabelo: { cor: T.pedraClara, tipo: 'ralo' }, rosto: { idade: 1, sobr: 0.4 }, traje: { tunica: { cor: T.urucum }, mangaTipo: 'larga', saia: { cor: T.urucum, comp: 1, roda: 0.12 }, capa: { cor: T.pedra }, barba: { cor: T.caulim, comp: 0.2 } }, pose: { quadril: [0, 0.62, 0], pes: { D: [-0.16, 0.075, 0.44], E: [0.16, 0.075, 0.44] }, D: { em: [-0.26, 0.85, 0.35] }, E: { em: [0.3, 0.9, 0.3], eixo: [0, 1, 0] } } }); cenas.push(c); }
const cp = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); r.autoClear = false;
cenas.forEach((c, i) => { c.ir(1); r.setViewport(0, 0, W * n, H); pr.imprimir(c, rt, W, H, { ss: 2 }); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { t: { value: rt.texture } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D t;varying vec2 v;void main(){gl_FragColor=texture2D(t,v);}' })); cp.add(q); r.setRenderTarget(null); r.setViewport(i * W, 0, W, H); r.render(cp, cam); cp.remove(q); });
document.title = 'pronto';
