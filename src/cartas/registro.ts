import { Cena } from '../gravura/nucleo';
export type Montar = (c: Cena) => void;
export const CENAS: Record<string, Montar> = {};
/** registra a cena de uma carta: m00..m21, p01..p14 (paus), c.. (copas), e.. (espadas), o.. (ouros) */
export const carta = (id: string, f: Montar) => { CENAS[id] = f; };
export function montar(id: string) { const c = new Cena(); CENAS[id](c); c.ir(1); return c; }

/** eventos sonoros sintetizados, em fração p do acontecimento */
export type Som = [p: number, tipo: 'agua' | 'gota' | 'mar' | 'vento' | 'sopro' | 'metal' | 'lamina' | 'madeira' | 'estalo' | 'casco' | 'passo' | 'sino' | 'moeda' | 'corda' | 'tecido' | 'pena' | 'fogo' | 'trovao' | 'pedra' | 'ave' | 'rosnado' | 'latido' | 'miado' | 'uivo' | 'grilo' | 'folha' | 'neve' | 'trompa' | 'coro' | 'riso' | 'papel' | 'corrente' | 'brinde' | 'remo', nota?: number, forca?: number, dur?: number];
export interface FichaVisual {
  descricao: string; // texto acessível: o que está na imagem em repouso
  acao: string; reacao: string; repouso: string; reduzido: string; // versão sem movimento contínuo
  simbolos: string[]; // inventário verificável
  conta?: Record<string, number>; // ex.: { taça: 5 }
  divergencia?: string; // diferença assumida em relação à edição de 1909
  som: Som[];
}
export const FICHAS: Record<string, FichaVisual> = {};
export const ficha = (id: string, f: FichaVisual) => { FICHAS[id] = f; };
