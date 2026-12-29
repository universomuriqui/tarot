// Sorteio: a ordem real do monte. Nada aqui conhece pergunta, perfil, horário ou histórico.

/** Fonte de inteiros de 32 bits. A pública usa o gerador criptográfico do sistema. */
export type Fonte = () => number;
let lote = new Uint32Array(0), pos = 0;
export const fonteDoSistema: Fonte = () => { if (pos >= lote.length) { lote = new Uint32Array(256); globalThis.crypto.getRandomValues(lote); pos = 0; } const v = lote[pos]; lote[pos++] = 0; return v; };

/** inteiro uniforme em [0, n), por rejeição: sem viés de módulo */
export function inteiro(n: number, f: Fonte = fonteDoSistema) {
  if (!Number.isInteger(n) || n < 1 || n > 0x100000000) throw new RangeError('n inválido: ' + n);
  const limite = 0x100000000 - (0x100000000 % n); let v: number; do { v = f() >>> 0; } while (v >= limite); return v % n;
}
/** Fisher–Yates; devolve uma cópia */
export function embaralhar<A>(xs: readonly A[], f: Fonte = fonteDoSistema): A[] { const a = xs.slice(); for (let i = a.length - 1; i > 0; i--) { const j = inteiro(i + 1, f); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

export interface CartaNoMonte { id: string; inv: boolean }
export const MAIORES = [...Array(22).keys()].map((i) => 'm' + String(i).padStart(2, '0'));
export const MENORES = ['p', 'c', 'e', 'o'].flatMap((n) => [...Array(14).keys()].map((i) => n + String(i + 1).padStart(2, '0')));
export const BARALHO: readonly string[] = [...MAIORES, ...MENORES];
export type Subconjunto = 'todas' | 'maiores' | 'menores';
export const cartasDo = (s: Subconjunto): readonly string[] => (s === 'maiores' ? MAIORES : s === 'menores' ? MENORES : BARALHO);

/** baralho novo, na ordem de fábrica, sem inversões */
export const montarMonte = (s: Subconjunto = 'todas', fora: readonly string[] = []): CartaNoMonte[] => cartasDo(s).filter((id) => !fora.includes(id)).map((id) => ({ id, inv: false }));
/** mistura completa: nova ordem uniforme e, se o protocolo usa inversões, orientação uniforme por carta */
export function misturar(m: readonly CartaNoMonte[], inversoes: boolean, f: Fonte = fonteDoSistema): CartaNoMonte[] { return embaralhar(m, f).map((c) => ({ id: c.id, inv: inversoes ? (f() & 0x80) !== 0 : false })); }
/** corte: as n primeiras cartas (de cima) vão para baixo, sem mudar mais nada */
export function cortar(m: readonly CartaNoMonte[], n: number): CartaNoMonte[] { if (!Number.isInteger(n) || n < 1 || n >= m.length) return m.slice(); return [...m.slice(n), ...m.slice(0, n)]; }

/** confere que nada sumiu nem se repetiu */
export function integro(m: readonly { id: string }[], esperado: readonly string[]) { if (m.length !== esperado.length) return false; const s = new Set(m.map((c) => c.id)); return s.size === esperado.length && esperado.every((id) => s.has(id)); }
