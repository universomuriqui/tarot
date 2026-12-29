// Tipos da base interpretativa e da leitura.

/** Oito medidas de gesto, sempre apoiadas num detalhe visível da imagem. De -2 a 2. */
export type Eixo = 'gente' | 'maos' | 'corpo' | 'olhar' | 'peso' | 'chao' | 'rumo' | 'luz';
/** valor, detalhe visível (sintagma), palavra que localiza o gesto na gravura */
export type Medida = [v: -2 | -1 | 1 | 2, ve: string, onde: string];
export interface Texto {
  ve: string; gesto: string; nucleo: string; // o que se vê; gesto central; assunto da carta (infinitivo)
  sit: string; rec: string; obs: string; ori: string; des: string; // a mesma carta em funções diferentes
  inv: string; contra: string; alt: string; perg: string; exp: string;
  w: string; wi: string; // paráfrase do que Waite registra, direita e invertida
  ex: Partial<Record<Eixo, Medida>>; obj?: string; // objetos visíveis, para ecos: 'mar navio'
}
export type Naipe = 'm' | 'p' | 'c' | 'e' | 'o';
