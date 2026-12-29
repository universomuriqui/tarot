import dados from './catalogo.json' with { type: 'json' };
import fontes from './fontes.json' with { type: 'json' };
import type { Intencao, Tiragem } from './tipos.ts';
export * from './tipos.ts';
export * from './processos.ts';
export { FAMILIAS, FORA } from './papeis.ts';
export const TIRAGENS = dados as unknown as Tiragem[];
export interface FonteBib { id: string; autor: string; titulo: string; ano: string; edicao: string; url: string; acesso: string; data: string; lido: string; licenca: string; usada: boolean }
export const FONTES = fontes as unknown as FonteBib[];
const M = new Map(TIRAGENS.map((t) => [t.id, t])); export const tiragem = (id: string) => { const t = M.get(id); if (!t) throw new Error('tiragem desconhecida: ' + id); return t; };
export const INTENCOES: Record<Intencao, string> = { geral: 'Entender uma situação', escolha: 'Escolher entre caminhos', vinculos: 'Olhar para uma relação', tempo: 'Situar no tempo', si: 'Olhar para mim', simnao: 'Sim ou não', panorama: 'Sem pergunta: um panorama', dia: 'Um tema para hoje', mudanca: 'Atravessar uma mudança', historico: 'Um método antigo' };
const normal = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export interface Busca { texto?: string; intencao?: Intencao | null; minutos?: number; nivel?: number; cod?: string | null; historicas?: boolean }
export function buscar(b: Busca) { const q = normal(b.texto ?? '').split(/\s+/).filter(Boolean); return TIRAGENS.filter((t) => (!b.intencao || t.intencoes.includes(b.intencao)) && (!b.minutos || t.minutos[0] <= b.minutos) && (!b.nivel || t.nivel <= b.nivel) && (!b.cod || t.cod === b.cod) && (!b.historicas || t.historica) && (!q.length || (() => { const a = normal([t.nome, t.resumo, t.autor, t.obra, t.familia, t.escola, t.ano, ...t.casas.map((c) => c.nome)].join(' ')); return q.every((p) => a.includes(p)); })())); }
