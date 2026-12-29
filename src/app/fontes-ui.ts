import { FONTES, type FonteBib } from '../tiragens'; import { h } from './dom';
export const fonte = (id: string): FonteBib | undefined => FONTES.find((f) => f.id === id);
export const ficha = (f: FonteBib) => h('p', { class: 'ref' }, h('b', null, f.autor), '. ', h('i', null, f.titulo), f.ano ? `, ${f.ano}${/^[a-zà-ú]/.test(f.edicao ?? '') ? ', ' : '. '}` : '. ', f.edicao ? f.edicao + '. ' : '', f.url ? h('a', { href: f.url, target: '_blank', rel: 'noopener noreferrer' }, 'Abrir a fonte') : null);
