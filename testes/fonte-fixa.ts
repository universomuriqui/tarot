// Fonte reproduzível SÓ para testes. Nunca é importada por src/ (há um teste que confere isso).
import type { Fonte } from '../src/jogo/sorteio.ts';
export const fonteFixa = (s: number): Fonte => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) >>> 0; };
