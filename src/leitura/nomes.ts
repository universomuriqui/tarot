// Nomes das cartas e concordância.
import type { Naipe, Texto } from './tipos.ts';
import { MAIORES_TXT } from './maiores.ts'; import { PAUS_TXT } from './paus.ts'; import { COPAS_TXT } from './copas.ts'; import { ESPADAS_TXT } from './espadas.ts'; import { OUROS_TXT } from './ouros.ts';
export const BASE: Record<string, Texto> = { ...MAIORES_TXT, ...PAUS_TXT, ...COPAS_TXT, ...ESPADAS_TXT, ...OUROS_TXT };
export const MAIORES_NOMES = ['O Louco', 'O Mago', 'A Sacerdotisa', 'A Imperatriz', 'O Imperador', 'O Hierofante', 'Os Enamorados', 'O Carro', 'A Força', 'O Eremita', 'A Roda da Fortuna', 'A Justiça', 'O Enforcado', 'A Morte', 'A Temperança', 'O Diabo', 'A Torre', 'A Estrela', 'A Lua', 'O Sol', 'O Julgamento', 'O Mundo'];
export const ROMANOS = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
export const NAIPES: Record<Naipe, string> = { m: 'Arcanos maiores', p: 'Paus', c: 'Copas', e: 'Espadas', o: 'Ouros' };
export const VALORES = ['', 'Ás', 'Dois', 'Três', 'Quatro', 'Cinco', 'Seis', 'Sete', 'Oito', 'Nove', 'Dez', 'Pajem', 'Cavaleiro', 'Rainha', 'Rei'];
export const naipe = (id: string) => id[0] as Naipe; export const valor = (id: string) => +id.slice(1);
export const nome = (id: string) => (id[0] === 'm' ? MAIORES_NOMES[valor(id)] : `${VALORES[valor(id)]} de ${NAIPES[naipe(id)]}`);
/** nome sem artigo e artigo certo */
const partes = (id: string): ['o' | 'a' | 'os', string] => { if (id[0] !== 'm') return [valor(id) === 13 ? 'a' : 'o', nome(id)]; const [a, ...r] = nome(id).split(' '); return [a.toLowerCase() as 'o' | 'a' | 'os', r.join(' ')]; };
export const oNome = (id: string) => { const [a, n] = partes(id); return `${a} ${n}`; };
export const ONome = (id: string) => { const s = oNome(id); return s[0].toUpperCase() + s.slice(1); };
export const no = (id: string) => { const [a, n] = partes(id); return `n${a} ${n}`; };
export const No = (id: string) => { const s = no(id); return s[0].toUpperCase() + s.slice(1); };
export const doNome = (id: string) => { const [a, n] = partes(id); return `d${a} ${n}`; };
export const ao = (id: string) => { const [a, n] = partes(id); return a === 'a' ? `à ${n}` : `${a === 'os' ? 'aos' : 'ao'} ${n}`; };
export const plural = (id: string) => partes(id)[0] === 'os';
export const Cap = (s: string) => s && s[0].toUpperCase() + s.slice(1); export const min = (s: string) => s && s[0].toLowerCase() + s.slice(1);
export const lista = (xs: string[]) => (xs.length < 2 ? xs[0] ?? '' : xs.slice(0, -1).join(', ') + ' e ' + xs[xs.length - 1]);
export const NUMERAL = ['zero', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze']; export const quantas = (n: number) => NUMERAL[n] ?? String(n);
