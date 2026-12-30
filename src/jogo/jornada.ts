/** Reflexões voluntárias no diário. Não consultam o sorteio, não diagnosticam, não são enviadas. */
export const ESTADOS = { mudou: 'Algo mudou', igual: 'Continua parecido', incerto: 'Ainda não sei' } as const;
export type EstadoRetorno = keyof typeof ESTADOS;
export interface Retorno { id: string; quando: string; estado: EstadoRetorno; fatos: string; reflexao: string; proximo: string }
export const LIMITE_RETORNOS = 100;
export const LIMITE_TEXTO = 1200;
const limpo = (x: unknown): string => typeof x === 'string' ? x.trim().slice(0, LIMITE_TEXTO) : '';
export function normalizarRetorno(x: unknown): Retorno | null {
  if (!x || typeof x !== 'object') return null;
  const r = x as Partial<Retorno>;
  if (typeof r.id !== 'string' || !/^[\w-]{1,80}$/.test(r.id) || typeof r.quando !== 'string' || !Number.isFinite(Date.parse(r.quando)) || typeof r.estado !== 'string' || !Object.hasOwn(ESTADOS, r.estado)) return null;
  return { id: r.id, quando: new Date(r.quando).toISOString(), estado: r.estado, fatos: limpo(r.fatos), reflexao: limpo(r.reflexao), proximo: limpo(r.proximo) };
}
export function normalizarRetornos(x: unknown): Retorno[] {
  if (!Array.isArray(x)) return [];
  const vistos = new Set<string>();
  return x.flatMap(v => { const r = normalizarRetorno(v); if (!r || vistos.has(r.id)) return []; vistos.add(r.id); return [r]; }).sort((a,b) => b.quando.localeCompare(a.quando)).slice(0,LIMITE_RETORNOS);
}
export function acrescentarRetorno(anteriores: unknown, novo: unknown): Retorno[] | null {
  const r = normalizarRetorno(novo), lista = normalizarRetornos(anteriores);
  if (!r || lista.length >= LIMITE_RETORNOS || lista.some(v=>v.id===r.id)) return null;
  return normalizarRetornos([...lista,r]);
}
