// Som sintetizado na hora: ruído filtrado, cordas e metais simples. Nenhuma gravação.
import type { Som } from '../cartas/registro';
type Tipo = Som[1];
const ESCALA = [0, 2, 3, 5, 7, 9, 10]; const grau = (i: number) => Math.floor(i / 7) * 12 + ESCALA[((i % 7) + 7) % 7]; /** graus fracionários ficam entre duas notas da escala */ export const hz = (n: number, base = 196) => { const i = Math.floor(n), k = n - i; return base * Math.pow(2, (grau(i) * (1 - k) + (k ? grau(i + 1) * k : 0)) / 12); };
export class Sonoro {
  private x?: AudioContext; private saida?: GainNode; private sala?: ConvolverNode; private molha?: GainNode; private ruido?: AudioBuffer; volume = 0.6; mudo = false; private fila: number[] = [];
  /** só depois de um gesto da pessoa; nada toca sozinho ao abrir */
  acordar() { if (this.mudo) return; if (!this.x) { const A = window.AudioContext ?? (window as any).webkitAudioContext; if (!A) return; const x = (this.x = new A()); this.saida = x.createGain(); this.saida.gain.value = this.volume; const lim = x.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 5; this.saida.connect(lim).connect(x.destination);
      const n = x.sampleRate * 2, b = (this.ruido = x.createBuffer(1, n, x.sampleRate)), d = b.getChannelData(0); let a = 0; for (let i = 0; i < n; i++) { const w = ((i * 16807 * 48271) % 2147483647) / 1073741823.5 - 1; a = Math.sin(i * 12.9898 + a) * 43758.5453; a -= Math.floor(a); d[i] = (a * 2 - 1) * 0.9 + w * 0.0; }
      const L = Math.floor(x.sampleRate * 1.1), ir = x.createBuffer(2, L, x.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); for (let i = 0; i < L; i++) q[i] = d[(i * 3 + c * 977) % n] * Math.pow(1 - i / L, 3.4) * 0.5; } this.sala = x.createConvolver(); this.sala.buffer = ir; this.molha = x.createGain(); this.molha.gain.value = 0.22; this.sala.connect(this.molha).connect(this.saida); }
    if (this.x.state === 'suspended') void this.x.resume(); }
  ajustar(v: number, mudo: boolean) { this.volume = v; this.mudo = mudo; if (this.saida && this.x) this.saida.gain.setTargetAtTime(mudo ? 0 : v, this.x.currentTime, 0.03); if (mudo) this.calar(); }
  calar() { this.fila.forEach(clearTimeout); this.fila = []; }
  dormir() { this.calar(); void this.x?.suspend(); }
  /** toca a assinatura de uma carta; dur = segundos do acontecimento */
  carta(s: Som[], dur: number, de = 0) { this.calar(); for (const e of s) if (e[0] >= de) this.fila.push(window.setTimeout(() => this.toca(e[1], e[2] ?? 3, e[3] ?? 0.4, e[4]), (e[0] - de) * dur * 1000)); }
  private env(g: GainNode, t: number, a: number, pico: number, d: number) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(pico, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  private sopro(t: number, f: number, q: number, pico: number, a: number, d: number, tipo: BiquadFilterType = 'bandpass', ate?: number) { const x = this.x!, s = x.createBufferSource(), b = x.createBiquadFilter(), g = x.createGain(); s.buffer = this.ruido!; s.loop = true; b.type = tipo; b.frequency.setValueAtTime(f, t); if (ate) b.frequency.exponentialRampToValueAtTime(ate, t + a + d); b.Q.value = q; this.env(g, t, a, pico, d); s.connect(b).connect(g); g.connect(this.saida!); g.connect(this.sala!); s.start(t, (f * 7) % 1.5); s.stop(t + a + d + 0.05); }
  private tom(t: number, f: number, pico: number, a: number, d: number, tipo: OscillatorType = 'sine', ate?: number, vib = 0) { const x = this.x!, o = x.createOscillator(), g = x.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + a + d); if (vib) { const l = x.createOscillator(), lg = x.createGain(); l.frequency.value = 5.2; lg.gain.value = f * vib; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + a + d); } this.env(g, t, a, pico, d); o.connect(g); g.connect(this.saida!); g.connect(this.sala!); o.start(t); o.stop(t + a + d + 0.05); }
  private parciais(t: number, f: number, r: number[], pico: number, d: number) { r.forEach((k, i) => this.tom(t, f * k, pico / (1 + i * 1.3), 0.002, d / (1 + i * 0.6))); }
  toca(tipo: Tipo, n = 3, v = 0.4, dur?: number) {
    if (this.mudo || !this.x || this.x.state !== 'running') return; const t = this.x.currentTime + 0.01, f = hz(n); v *= 0.5;
    switch (tipo) {
      case 'agua': { const D = dur ?? 2; this.sopro(t, 700, 0.8, v * 0.35, 0.25, D, 'bandpass', 520); for (let i = 0; i < D * 7; i++) this.tom(t + i * 0.14 + ((i * 37) % 10) * 0.009, 500 + ((i * 173) % 700) + n * 30, v * 0.10, 0.004, 0.07, 'sine', 900 + ((i * 97) % 600)); break; }
      case 'gota': this.tom(t, f * 3, v * 0.5, 0.003, 0.12, 'sine', f * 5); this.tom(t + 0.09, f * 3.6, v * 0.25, 0.003, 0.10, 'sine', f * 5.6); break;
      case 'mar': { const D = dur ?? 3; this.sopro(t, 380, 0.5, v * 0.6, D * 0.45, D * 0.55, 'lowpass', 900); this.sopro(t + D * 0.4, 2400, 0.4, v * 0.12, D * 0.25, D * 0.35); break; }
      case 'vento': { const D = dur ?? 2.4; this.sopro(t, 260 + n * 40, 3.5, v * 0.7, D * 0.4, D * 0.6, 'bandpass', 420 + n * 60); break; }
      case 'sopro': this.sopro(t, 900 + n * 60, 0.9, v * 0.4, (dur ?? 0.8) * 0.4, (dur ?? 0.8) * 0.6, 'bandpass', 500); break;
      case 'metal': this.parciais(t, f * 2.2, [1, 2.76, 5.4, 8.9], v * 0.5, dur ?? 0.55); this.sopro(t, 4200, 1, v * 0.2, 0.001, 0.03); break;
      case 'lamina': this.sopro(t, 3200, 5, v * 0.35, 0.05, dur ?? 0.5, 'bandpass', 6800); this.parciais(t + 0.04, f * 4, [1, 1.503, 2.41], v * 0.14, 1.1); break;
      case 'madeira': this.tom(t, 150 + n * 22, v * 0.9, 0.001, 0.09, 'triangle', 90 + n * 14); this.sopro(t, 900 + n * 90, 3, v * 0.5, 0.001, 0.05); break;
      case 'estalo': this.sopro(t, 2600 + n * 120, 2, v * 0.6, 0.001, 0.03); this.sopro(t + 0.05, 1900, 2, v * 0.3, 0.001, 0.03); break;
      case 'casco': for (const [k, g] of [[0, 1], [0.13, 0.7]]) { this.tom(t + k, 170 + n * 12, v * 0.7 * g, 0.001, 0.07, 'triangle', 80); this.sopro(t + k, 520, 2, v * 0.35 * g, 0.001, 0.05); } break;
      case 'passo': this.tom(t, 95 + n * 6, v * 0.7, 0.002, 0.08, 'sine', 60); this.sopro(t, 700, 0.8, v * 0.22, 0.004, 0.09); break;
      case 'sino': this.parciais(t, f * 1.5, [1, 2, 2.4, 3, 4.5, 5.33], v * 0.4, dur ?? 2.6); break;
      case 'moeda': this.parciais(t, f * 6, [1, 1.47, 2.09], v * 0.32, 0.35); this.parciais(t + 0.07, f * 6.4, [1, 1.47], v * 0.18, 0.28); break;
      case 'corda': this.sopro(t, 340 + n * 20, 9, v * 0.8, 0.06, dur ?? 0.5, 'bandpass', 250); break;
      case 'tecido': this.sopro(t, 1500, 0.6, v * 0.35, 0.08, dur ?? 0.35, 'bandpass', 800); break;
      case 'pena': for (let i = 0; i < 4; i++) this.sopro(t + i * 0.09, 1100 - i * 90, 0.9, v * 0.22, 0.03, 0.09); break;
      case 'fogo': { const D = dur ?? 2; this.sopro(t, 240, 0.7, v * 0.45, 0.2, D, 'lowpass'); for (let i = 0; i < D * 9; i++) this.sopro(t + ((i * 0.618) % 1) * D, 2000 + ((i * 701) % 2600), 3, v * 0.22, 0.001, 0.02); break; }
      case 'trovao': { const D = dur ?? 2.4; this.sopro(t, 2200, 0.4, v * 0.6, 0.002, 0.16, 'lowpass', 200); this.sopro(t + 0.05, 130, 0.6, v * 1.6, 0.06, D, 'lowpass', 55); break; }
      case 'pedra': this.sopro(t, 380 + n * 40, 1.6, v * 0.8, 0.002, 0.12); this.sopro(t + 0.07, 260, 1.6, v * 0.4, 0.002, 0.14); this.tom(t, 1100 + n * 90, v * 0.12, 0.001, 0.05); break;
      case 'ave': for (let i = 0; i < 3; i++) this.tom(t + i * 0.13, f * 8, v * 0.16, 0.01, 0.09, 'sine', f * (i % 2 ? 9.6 : 6.8)); break;
      case 'rosnado': { const D = dur ?? 1.2; this.tom(t, 52 + n * 5, v * 0.55, D * 0.3, D * 0.7, 'sawtooth', 44 + n * 4, 0.05); this.sopro(t, 210, 1.2, v * 0.7, D * 0.3, D * 0.7, 'lowpass'); break; }
      case 'latido': for (const k of [0, 0.2]) { this.tom(t + k, 420 + n * 20, v * 0.3, 0.008, 0.10, 'sawtooth', 210); this.sopro(t + k, 900, 1.4, v * 0.4, 0.004, 0.08); } break;
      case 'miado': this.tom(t, 520 + n * 20, v * 0.18, 0.12, 0.45, 'triangle', 380 + n * 15, 0.01); break;
      case 'uivo': { const D = dur ?? 1.8; this.tom(t, 300 + n * 14, v * 0.26, D * 0.4, D * 0.6, 'triangle', 440 + n * 18, 0.008); break; }
      case 'grilo': for (let i = 0; i < 6; i++) this.tom(t + i * 0.09 + (i > 2 ? 0.3 : 0), 4300 + n * 60, v * 0.05, 0.01, 0.05, 'triangle'); break;
      case 'folha': for (let i = 0; i < 5; i++) this.sopro(t + i * 0.06, 3200 + ((i * 577) % 1800), 1.2, v * 0.18, 0.01, 0.05); break;
      case 'neve': this.sopro(t, 1700, 0.8, v * 0.4, 0.02, 0.14, 'highpass'); this.sopro(t + 0.05, 600, 1, v * 0.2, 0.01, 0.1); break;
      case 'trompa': { const D = dur ?? 1.2; for (const k of [1, 2, 3]) this.tom(t, f * k, (v * 0.3) / k, 0.09, D, 'sawtooth', undefined, 0.003); break; }
      case 'coro': { const D = dur ?? 2; for (const k of [0, 2, 4]) for (const de of [0.997, 1.004]) this.tom(t, hz(n + k) * de, v * 0.10, D * 0.35, D * 0.65, 'triangle', undefined, 0.004); break; }
      case 'riso': for (let i = 0; i < 4; i++) this.tom(t + i * 0.12, f * 2.6 * (1 - i * 0.05), v * 0.10, 0.02, 0.06, 'triangle', f * 2.2); break;
      case 'papel': this.sopro(t, 2600, 0.7, v * 0.35, 0.05, dur ?? 0.3, 'bandpass', 1500); break;
      case 'corrente': for (let i = 0; i < 6; i++) this.parciais(t + i * 0.055 + ((i * 7) % 3) * 0.01, f * 5 + i * 60, [1, 1.7], v * 0.16, 0.12); break;
      case 'brinde': this.parciais(t, f * 5, [1, 2.32, 4.25], v * 0.36, dur ?? 1.4); break;
      case 'remo': this.sopro(t, 420, 0.9, v * 0.6, 0.12, 0.5, 'lowpass', 900); for (let i = 0; i < 4; i++) this.tom(t + 0.5 + i * 0.08, 700 + i * 130, v * 0.08, 0.003, 0.06, 'sine', 1100); break;
    }
  }
  // sons físicos do baralho
  deslizar(v = 0.5) { this.gera((t) => { this.sopro(t, 1900, 0.7, v * 0.16, 0.03, 0.16, 'bandpass', 1100); }); }
  pousar(v = 0.5) { this.gera((t) => { this.tom(t, 120, v * 0.16, 0.001, 0.05, 'sine', 70); this.sopro(t, 1400, 0.8, v * 0.14, 0.001, 0.035); }); }
  virar(v = 0.5) { this.gera((t) => { this.sopro(t, 1200, 0.8, v * 0.16, 0.04, 0.12, 'bandpass', 2600); this.sopro(t + 0.17, 2400, 1.4, v * 0.20, 0.001, 0.025); }); }
  cascata(n = 26, dur = 0.7, v = 0.5) { this.gera((t) => { for (let i = 0; i < n; i++) this.sopro(t + (i / n) * dur + ((i * 7) % 5) * 0.003, 1700 + ((i * 331) % 1500), 1.6, v * 0.14, 0.001, 0.018); }); }
  fio() { this.gera((t) => { this.tom(t, hz(4), 0.05, 0.02, 0.9, 'triangle'); this.tom(t + 0.16, hz(8), 0.04, 0.02, 1.1, 'triangle'); }); }
  private gera(f: (t: number) => void) { if (this.mudo || !this.x || this.x.state !== 'running') return; f(this.x.currentTime + 0.005); }
}
export const som = new Sonoro();
