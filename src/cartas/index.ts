// Cada família de cartas é carregada sob demanda.
import { CENAS, montar } from './registro';
export * from './registro';
const RECORTE = new Set(['m14', 'm08', 'm16', 'p05', 'o08', 'c02']);
const MOD: Record<string, () => Promise<unknown>> = {
  recorte: () => import('./recorte'), a: () => import('./maiores-a'), b: () => import('./maiores-b'),
  p: () => import('./paus'), c: () => import('./copas'), e: () => import('./espadas'), o: () => import('./ouros'),
};
const feito = new Map<string, Promise<unknown>>();
export async function carregar(id: string) {
  const k = RECORTE.has(id) ? 'recorte' : id[0] === 'm' ? (+id.slice(1) <= 11 ? 'a' : 'b') : id[0];
  if (!feito.has(k)) feito.set(k, MOD[k]()); await feito.get(k); return id in CENAS;
}
export const NAIPES = ['p', 'c', 'e', 'o'] as const;
export const TODAS = [...Array(22).keys()].map((i) => 'm' + String(i).padStart(2, '0')).concat(NAIPES.flatMap((n) => [...Array(14).keys()].map((i) => n + String(i + 1).padStart(2, '0'))));
export async function montarCarta(id: string) { await carregar(id); return montar(id); }
