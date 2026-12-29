// A base detalhada das cartas é grande; entra à parte, quando a conversa ou a mesa começa.
import type { Eco, Fundo } from '../leitura/explica.ts'; import type { Perguntas } from '../leitura/explica.ts';
export interface Dados { F: Record<string, Fundo>; ecos: Record<string, Eco>; Q: Perguntas }
let d: Dados | null = null, p: Promise<Dados> | null = null; const j = (x: unknown) => ((x as { default?: unknown }).default ?? x) as any;
export const fundo = () => d;
export function carregarFundo(): Promise<Dados> { return (p ??= Promise.all([import('../leitura/fundo/m1.json'), import('../leitura/fundo/m2.json'), import('../leitura/fundo/p.json'), import('../leitura/fundo/c.json'), import('../leitura/fundo/e.json'), import('../leitura/fundo/o.json'), import('../leitura/fundo/ecos.json'), import('../leitura/fundo/pa.json'), import('../leitura/fundo/pb.json')]).then(([a, b, c, e, f, g, ec, qa, qb]) => (d = { F: { ...j(a), ...j(b), ...j(c), ...j(e), ...j(f), ...j(g) }, ecos: j(ec), Q: { ...j(qa), ...j(qb) } })).catch((e) => { p = null; throw e; })); }
