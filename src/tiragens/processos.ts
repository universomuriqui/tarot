// Cada processo transforma a ordem real do monte em uma mesa. Todo acaso extra (misturas internas que o método manda fazer)
// sai da mesma fonte, de uma vez, antes de qualquer carta ser mostrada. Interromper a animação não muda nada.
import { cortar, embaralhar, inteiro, misturar, montarMonte, type CartaNoMonte, type Fonte } from '../jogo/sorteio.ts';
import type { Casa, Papel, Relacao, Tiragem } from './tipos.ts';

export interface Posta { casa: string; id: string; inv: boolean }
export interface Monte { nome: string; cartas: CartaNoMonte[]; face?: boolean; marca?: string }
/** passo de um procedimento em montes: o que a mão faz, com as cartas que existem naquele momento */
export interface Passo { texto: string; montes?: Monte[] }
export interface Mesa {
  etapa: number; titulo: string; casas: Casa[]; postas: Posta[]; por: string[]; ler: string[]; relacoes: Relacao[];
  passos: Passo[]; resto: CartaNoMonte[]; avisos: string[]; veredito?: string; parou?: string; ultima: boolean;
  montes?: Monte[]; escolhido?: number; caminho?: string[]; retorno?: CartaNoMonte[]; // retorno: montes que a próxima etapa precisa
}
export interface Opcoes {
  significador?: string; frente?: 'esq' | 'dir'; naipe?: 'p' | 'c' | 'e' | 'o'; escolhidas?: number[]; // índices no leque
  cortes?: number[]; palpites?: number[]; inversoes: boolean; numeros?: number[];
}
const casa = (id: string, nome: string, pergunta: string, x: number, y: number, papel: Papel = 'narra', extra: Partial<Casa> = {}): Casa => ({ id, nome, pergunta, x, y, rot: 0, papel, ...extra });
const posta = (c: string, k: CartaNoMonte): Posta => ({ casa: c, id: k.id, inv: k.inv });
const nova = (p: Partial<Mesa> & Pick<Mesa, 'casas' | 'postas' | 'resto'>): Mesa => ({ etapa: 0, titulo: '', por: p.casas.map((k) => k.id), ler: p.casas.map((k) => k.id), relacoes: [], passos: [], avisos: [], ultima: true, ...p });
const par = (a: string, b: string, leitura: string, peso = 1): Relacao => ({ casas: [a, b], tipo: 'par', leitura, da: 'fonte', peso });
const grupo = (casas: string[], leitura: string): Relacao => ({ casas, tipo: 'grupo', leitura, da: 'fonte', peso: 1 });
const direita = (id: string): CartaNoMonte => ({ id, inv: false });
export const numero = (id: string) => (id[0] === 'm' ? +id.slice(1) : 0);

/** olhar das figuras nas nossas gravuras, visto por quem lê */
export const OLHAR: Record<string, 'esq' | 'dir' | 'frente'> = { p11: 'dir', p12: 'esq', p13: 'frente', p14: 'esq', c11: 'esq', c12: 'dir', c13: 'esq', c14: 'frente', e11: 'esq', e12: 'esq', e13: 'dir', e14: 'frente', o11: 'dir', o12: 'dir', o13: 'esq', o14: 'frente' };

/** Cruz de Waite: a casa 6 fica diante do olhar do Significador e a 5 às costas */
export function casasPara(t: Tiragem, op: Opcoes): Casa[] {
  if (t.id !== 'cruz-celta-waite-1910') return t.casas;
  const olha = op.frente ?? (OLHAR[op.significador ?? ''] === 'dir' ? 'dir' : 'esq'), s = olha === 'esq' ? 1 : -1;
  return t.casas.map((k) => (k.id === '5' ? { ...k, x: Math.abs(k.x) * s } : k.id === '6' ? { ...k, x: -Math.abs(k.x) * s } : k));
}

function simples(t: Tiragem, m: CartaNoMonte[], op: Opcoes): Mesa {
  const casas = casasPara(t, op), por = t.ordem.por, sig = t.significadorCasa, postas: Posta[] = [], usadas = new Set<number>(), avisos: string[] = [];
  if (t.id === 'cruz-celta-waite-1910' && !['esq', 'dir'].includes(OLHAR[op.significador ?? ''] ?? '') ) avisos.push(`O Significador não olha para um lado: antes de começar, ficou decidido que a frente é a ${op.frente === 'dir' ? 'direita' : 'esquerda'}.`);
  let topo = 0, pick = 0; const vira = (i: number) => { usadas.add(i); return m[i]; };
  for (const id of por) {
    if (id === sig && op.significador) { postas.push(posta(id, direita(op.significador))); continue; }
    let i: number; if (op.escolhidas?.length) i = op.escolhidas[pick++]; else { while (usadas.has(topo)) topo++; i = topo; }
    if (i === undefined || !m[i] || usadas.has(i)) throw new Error('escolha inválida no leque'); postas.push(posta(id, vira(i)));
  }
  return nova({ titulo: t.nome, casas, postas, por, ler: t.ordem.ler, relacoes: t.relacoes, resto: m.filter((_, i) => !usadas.has(i)), avisos, veredito: veredito(t, postas) });
}

export const SIM_NAO_MACEDO: Record<string, 'sim' | 'não' | 'duvidoso'> = Object.fromEntries([...['m19', 'm03', 'm04', 'm21', 'm01', 'm14', 'm17', 'm07', 'm20', 'm08'].map((i) => [i, 'sim']), ...['m16', 'm18', 'm12', 'm15'].map((i) => [i, 'não']), ...['m06', 'm13', 'm09', 'm00', 'm11', 'm05', 'm02', 'm10'].map((i) => [i, 'duvidoso'])]) as any;
function veredito(t: Tiragem, ps: Posta[]): string | undefined {
  if (t.id === 'sim-nao-greer') { const s = ps.reduce((a, p) => a + (p.inv ? -1 : 1) * (p.casa === '2' ? 2 : 1), 0); return s > 0 ? 'Por esta convenção: sim.' : s < 0 ? 'Por esta convenção: não.' : 'Por esta convenção: indefinido. As laterais anulam o centro.'; }
  if (t.id === 'sim-nao-macedo') { const v = SIM_NAO_MACEDO[ps[0].id]; return v === 'duvidoso' ? 'Pela lista da autora: duvidoso. Ela manda tirar outra carta.' : `Pela lista da autora: ${v}. Ela pede que a carta não seja interpretada.`; }
}

/** reduz a soma ao intervalo dos maiores, somando os algarismos; 22 é o Louco */
export const reduz = (n: number) => { while (n > 22) n = String(n).split('').reduce((a, d) => a + +d, 0); return n; };
const comoCarta = (n: number) => 'm' + String(n === 22 ? 0 : n).padStart(2, '0');
function wirth(t: Tiragem, m: CartaNoMonte[], op: Opcoes, f: Fonte, devolve: boolean): Mesa {
  let monte = m.slice(); const ps: Posta[] = [], passos: Passo[] = [], ns: number[] = [];
  for (let i = 0; i < 4; i++) {
    const max = monte.length, n = Math.min(max, Math.max(1, op.numeros?.[i] ?? inteiro(max, f) + 1)), c = monte[n - 1]; ps.push(posta(String(i + 1), c)); ns.push(numero(c.id) || 22);
    passos.push({ texto: `Número dito: ${n}. Contadas ${n} cartas, cai a casa ${i + 1}.${devolve ? ' A carta volta ao maço, que é embaralhado de novo.' : ' A carta fica na mesa.'}` });
    if (devolve) monte = misturar(monte, op.inversoes, f); else monte.splice(n - 1, 1);
  }
  const soma = ns.reduce((a, b) => a + b, 0), r = reduz(soma), id = comoCarta(r); ps.push({ casa: '5', id, inv: false });
  passos.push({ texto: `${ns.join(' + ')} = ${soma}${soma > 22 ? `, reduzido a ${r}` : ''}. A síntese é calculada, não sorteada.` });
  const rep = new Set(ps.map((p) => p.id)).size < 5;
  return nova({ titulo: t.nome, casas: t.casas, postas: ps, ler: t.ordem.ler, relacoes: t.relacoes, passos, resto: monte, avisos: rep ? [devolve ? 'Um arcano aparece mais de uma vez: neste método a carta volta ao maço a cada tirada.' : 'A síntese repete uma carta da mesa: ela vem da soma, não do maço.'] : [] });
}

const LINHA = (n: number) => `linha ${n}`;
function linhas(tams: number[], sentido: 'de' | 'ed', nomes: string[], perguntas: string[], papeis: Papel[] = []): { casas: Casa[]; porLinha: string[][] } {
  const casas: Casa[] = [], porLinha: string[][] = []; let n = 0; const larg = Math.max(...tams);
  tams.forEach((q, l) => { const ids: string[] = []; for (let i = 0; i < q; i++) { n++; const id = String(n); ids.push(id); casas.push(casa(id, `${nomes[l] ?? LINHA(l + 1)}, carta ${i + 1}`, perguntas[l] ?? perguntas[0], sentido === 'de' ? larg - 1 - i : i, (tams.length - 1 - l) * 1.1, papeis[l] ?? 'narra')); } porLinha.push(ids); });
  return { casas, porLinha };
}
const seis = (k: CartaNoMonte[], tam: number) => Array.from({ length: Math.ceil(k.length / tam) }, (_, i) => k.slice(i * tam, (i + 1) * tam));

/** as 42 cartas: Waite §8 e Orsini. A carta de quem consulta só é procurada no fim. */
function quarentaEDuas(t: Tiragem, m: CartaNoMonte[], op: Opcoes, f: Fonte, waite: boolean): Mesa {
  const passos: Passo[] = [], a = seis(m.slice(0, 42), 7); let resto = m.slice(42);
  passos.push({ texto: `As 42 primeiras cartas formam seis montes de sete, da direita para a esquerda, com a face ${waite ? 'para cima' : 'para baixo'}. Trinta e seis ficam de lado.`, montes: a.map((cartas, i) => ({ nome: `monte ${i + 1}`, cartas, face: waite })) });
  const b = Array.from({ length: 7 }, (_, j) => a.map((p) => p[j]));
  passos.push({ texto: 'O primeiro monte é estendido em sete lugares; os outros cobrem os mesmos lugares. Ficam sete montes de seis.', montes: b.map((cartas, i) => ({ nome: `${i + 1}`, cartas, face: waite })) });
  const topo = (n: number) => b.flatMap((p) => p.splice(p.length - n, n)); // de cima
  const l1 = embaralhar(topo(1), f), l23 = embaralhar(topo(2), f), l456 = embaralhar(topo(3), f);
  passos.push({ texto: 'A carta de cima de cada monte: sete cartas, misturadas, formam a linha 1.', montes: [{ nome: 'linha 1', cartas: l1, face: waite }] });
  passos.push({ texto: 'As duas seguintes de cada monte: catorze cartas, misturadas, formam as linhas 2 e 3.', montes: [{ nome: 'linhas 2 e 3', cartas: l23, face: waite }] });
  passos.push({ texto: 'As vinte e uma restantes, misturadas, formam as linhas 4, 5 e 6.', montes: [{ nome: 'linhas 4 a 6', cartas: l456, face: waite }] });
  const todas = [...l1, ...l23, ...l456], { casas, porLinha } = linhas([7, 7, 7, 7, 7, 7], 'de', [], ['Como este ponto continua a narrativa?']);
  casas[0].pergunta = 'Por onde começa a história?'; const ps = todas.map((k, i) => posta(String(i + 1), k)), s = op.significador!; let texto: string;
  const ja = ps.findIndex((p) => p.id === s); let cartaS: CartaNoMonte;
  if (ja >= 0) { const j = inteiro(resto.length, f), sub = resto[j]; cartaS = { id: s, inv: ps[ja].inv }; ps[ja] = posta(ps[ja].casa, sub); resto = resto.filter((_, i) => i !== j); texto = `A carta de quem consulta estava na casa ${ja + 1}. Ela sai dali, vai para a direita da primeira linha, e o vazio é preenchido por uma carta tirada ao acaso das trinta e seis.`; }
  else { cartaS = resto.find((k) => k.id === s)!; resto = resto.filter((k) => k.id !== s); texto = 'A carta de quem consulta não estava na mesa. Ela é procurada entre as trinta e seis e posta à direita da primeira linha, sem mexer nas outras.'; }
  passos.push({ texto }); casas.push(casa('S', 'Quem consulta', 'Quem está no centro desta história?', 7.3, 5.5, 'sig')); ps.push(posta('S', cartaS));
  return nova({ titulo: 'As quarenta e duas cartas', casas, postas: ps, ler: ps.filter((p) => p.casa !== 'S').map((p) => p.casa), relacoes: porLinha.map((ids, i) => grupo(ids, `linha ${i + 1}, lida em sucessão`)), passos, resto,
    avisos: ['Primeiro corra todas as cartas depressa, para a impressão geral. Depois volte e leia uma a uma, da direita para a esquerda.', 'Restam 35 cartas para a segunda parte.'] });
}
const L35: [string, string, Papel][] = [['Casa e ambiente', 'Como estão a casa e o entorno?', 'ent'], ['A pessoa ou o assunto', 'Como está quem consulta, ou o tema?', 'eu'], ['O que se passa fora', 'Que fatos e pessoas de fora interferem?', 'ent'], ['A surpresa', 'O que é inesperado?', 'inf'], ['O consolo', 'O que ameniza o que houver de difícil acima?', 'rec'], ['Esclarecimento', 'O que ajuda a explicar as outras linhas?', 'inf']];
function trintaECinco(m: CartaNoMonte[], op: Opcoes, sentido: 'de' | 'ed'): Mesa {
  if (m.length !== 35) throw new Error('a segunda parte precisa das 35 cartas que sobraram, não de ' + m.length);
  const T = [7, 6, 5, 4, 2, 11], { casas, porLinha } = linhas(T, sentido, L35.map((l) => l[0]), L35.map((l) => l[1]), L35.map((l) => l[2])); let i = 0;
  const montes = T.map((q, l) => { const cartas = m.slice(i, i + q); i += q; return { nome: L35[l][0], cartas }; });
  return nova({ titulo: 'As trinta e cinco restantes', casas, postas: m.map((k, j) => posta(String(j + 1), k)), resto: [],
    relacoes: [...porLinha.map((ids, l) => grupo(ids, L35[l][0].toLowerCase())), { casas: [porLinha[4][0], porLinha[0][0]], tipo: 'par', leitura: 'a linha do consolo pode moderar o que houver de difícil acima', da: 'fonte', peso: 1 }],
    passos: [{ texto: 'As 42 cartas ficam de lado num monte só, com a de quem consulta por cima, face para cima.' }, { texto: 'As 35 restantes são embaralhadas, cortadas e repartidas em montes de 7, 6, 5, 4, 2 e 11.', montes }, { texto: 'Cada monte vira uma linha.' }],
    avisos: [sentido === 'ed' ? 'Esta parte se lê da esquerda para a direita, o contrário da primeira. O texto de Waite diz isso com clareza.' : 'O texto francês manda ler como a primeira série, da direita para a esquerda.', 'A sexta linha só serve para esclarecer as outras.'] });
}

function arco(n: number, r: number, de: number, ate: number, cx = 0, cy = 0) { return Array.from({ length: n }, (_, i) => { const a = ((de + (ate - de) * (n === 1 ? 0.5 : i / (n - 1))) * Math.PI) / 180; return [Math.round((cx + Math.cos(a) * r) * 100) / 100, Math.round((cy + Math.sin(a) * r * 0.8) * 100) / 100] as [number, number]; }); }
function roda(n: number, r: number, de = 90, sent = -1) { return Array.from({ length: n }, (_, i) => { const a = ((de + (sent * 360 * i) / n) * Math.PI) / 180; return [Math.round(Math.cos(a) * r * 100) / 100, Math.round(Math.sin(a) * r * 0.62 * 100) / 100] as [number, number]; }); }

/** Mathers 1: repartição 1-1-2-1-2-1… até sobrarem três arcos */
export function repartir(m: CartaNoMonte[]) { const a: CartaNoMonte[] = [], b: CartaNoMonte[] = [...m.slice(0, 1)]; if (m[1]) a.push(m[1]); let i = 2, k = 0; while (i < m.length) { (k % 3 === 2 ? a : b).push(m[i]); i++; k++; } return { a: a.reverse(), b: b.reverse() }; } // carta de cima = a última posta
function mathers1(m: CartaNoMonte[], etapa: number): Mesa {
  let r = repartir(m); const tr = [r.a]; r = repartir(r.b); tr.push(r.a); r = repartir(r.b); tr.push(r.a); const ks = tr[etapa], n = ks.length, xy = arco(n, n > 20 ? 6 : n > 14 ? 4.6 : 3.6, 0, 180);
  const casas = ks.map((_, i) => casa(String(i + 1), `Carta ${i + 1} do arco`, 'O que esta carta acrescenta à narrativa?', xy[i][0], xy[i][1])), rel: Relacao[] = [];
  for (let i = 0; i < Math.floor(n / 2); i++) rel.push(par(String(i + 1), String(n - i), 'par das pontas para o centro', i === Math.floor(n / 2) - 1 ? 2 : 1));
  return nova({ etapa, titulo: ['Primeiro arco', 'Segundo arco', 'Terceiro arco'][etapa] + `: ${n} cartas`, casas, postas: ks.map((k, i) => posta(String(i + 1), k)), relacoes: rel, ultima: etapa === 2, resto: r.b,
    passos: [{ texto: 'Uma carta no monte da direita, uma no da esquerda; depois, sempre duas e uma. Ficam 26 e 52.', montes: [{ nome: 'A', cartas: tr[0] }] }, { texto: 'As 52 repartidas do mesmo modo deixam 17 e 35.', montes: [{ nome: 'C', cartas: tr[1] }] }, { texto: `As 35 deixam ${tr[2].length} e ${r.b.length}. Este último monte não entra na leitura.`, montes: [{ nome: 'E', cartas: tr[2] }] }],
    avisos: etapa === 2 ? ['O livro diz 11 e 24 neste passo, mas a repartição que ele mesmo manda fazer dá 12 e 23. O jogo segue a repartição.'] : [] });
}
function mathers2(t: Tiragem, m: CartaNoMonte[], op: Opcoes): Mesa {
  const roda = m.slice(), saiu: CartaNoMonte[] = [roda.shift()!]; let p = 0; while (saiu.length < 21) { p = (p + 6) % roda.length; saiu.push(roda.splice(p, 1)[0]); }
  const rel: Relacao[] = [grupo(['1', '2', '3', '4', '5', '6', '7'], 'primeira linha'), grupo(['8', '9', '10', '11', '12', '13', '14'], 'segunda linha'), grupo(['15', '16', '17', '18', '19', '20', '21'], 'terceira linha')];
  for (let i = 1; i <= 10; i++) rel.push(par(String(i), String(22 - i), 'par oposto', i === 10 ? 2 : 1));
  return nova({ titulo: t.nome, casas: t.casas, postas: [posta('S', direita(op.significador!)), ...saiu.map((k, i) => posta(String(i + 1), k))], por: t.ordem.por, ler: t.ordem.ler, relacoes: rel, resto: roda, passos: [{ texto: 'A carta de cima entra; depois, cada sétima carta, dando a volta no maço, até completar vinte e uma.', montes: [{ nome: 'separadas', cartas: saiu }] }], avisos: ['A carta 11 fica sem par: é consequência da conta, o livro não comenta.'] });
}
function mathers3(t: Tiragem, m: CartaNoMonte[], op: Opcoes, f: Fonte, etapa: number): Mesa {
  if (etapa === 1) { // m = 66 em ordem + 11 de lado
    const ult = m[64], lado = embaralhar(m.slice(66), f).slice(0, 2);
    return nova({ etapa, titulo: 'A surpresa', casas: [casa('1', 'Surpresa, direita', 'O que chega por um lado?', 1.2, 0, 'inf'), casa('2', 'A última carta', 'O que ficou quando tudo se combinou?', 0, 0, 'sint'), casa('3', 'Surpresa, esquerda', 'O que chega pelo outro?', -1.2, 0, 'inf')], postas: [posta('1', lado[0]), posta('2', ult), posta('3', lado[1])], resto: [],
      passos: [{ texto: 'As 66 cartas formam uma roda com o Significador e são recolhidas aos pares: Significador e 66, 33 e 1, 34 e 2, até sobrar uma: a 65.' }, { texto: 'Duas das onze cartas que ficaram de lado entram, uma de cada lado. Lê-se da direita para a esquerda.' }], avisos: [] });
  }
  const s = (i: number) => String(i), rel: Relacao[] = [];
  const tri = (o: number, i: number, nome: string) => { rel.push(grupo(Array.from({ length: 11 }, (_, k) => s(o + k)), nome + ', arco de fora'), grupo(Array.from({ length: 11 }, (_, k) => s(i + k)), nome + ', linha de dentro')); for (let k = 0; k < 11; k++) rel.push(par(s(i + k), s(o + k), `${nome}: com o Significador`, k === 5 ? 2 : 1)); };
  tri(1, 34, 'passado'); tri(23, 56, 'presente'); tri(12, 45, 'futuro');
  return nova({ etapa, titulo: 'A figura de sessenta e seis cartas', casas: t.casas.map((k) => ({ ...k, papel: k.id === 'S' ? 'sig' : (+k.id <= 11 || (+k.id >= 34 && +k.id <= 44) ? 'pas' : (+k.id >= 23 && +k.id <= 33) || +k.id >= 56 ? 'sit' : 'prox') as Papel })), postas: [posta('S', direita(op.significador!)), ...m.slice(0, 66).map((k, i) => posta(s(i + 1), k))], por: t.ordem.por, ler: t.ordem.ler, relacoes: rel, resto: m.slice(66), retorno: m.slice(), ultima: false, avisos: ['As distâncias entre as cartas são aproximação do diagrama do livro.'] });
}
function papusRapido(t: Tiragem, m: CartaNoMonte[], op: Opcoes, f: Fonte): Mesa {
  const nai = op.naipe ?? 'p', men = m.filter((k) => k.id[0] === nai), mai = m.filter((k) => k.id[0] === 'm'), sete = misturar(mai.slice(0, 7), false, f).map((k) => ({ ...k, inv: mai.find((x) => x.id === k.id)!.inv }));
  const ps = [...men.slice(0, 4).map((k, i) => posta(String(i + 1), k)), ...sete.slice(0, 3).map((k, i) => posta(['I', 'II', 'III'][i], k))];
  return nova({ titulo: t.nome, casas: t.casas, postas: ps, por: t.ordem.por, ler: t.ordem.ler, relacoes: t.relacoes, resto: [...men.slice(4), ...mai.filter((k) => !ps.some((p) => p.id === k.id))], passos: [{ texto: 'As catorze cartas do naipe são embaralhadas e cortadas; as quatro primeiras formam a cruz, sem que ninguém olhe.' }, { texto: 'Dos vinte e dois maiores saem sete, sem ver. Essas sete são embaralhadas e cortadas de novo.', montes: [{ nome: 'sete maiores', cartas: sete }] }, { texto: 'As três primeiras formam o triângulo dentro da cruz.' }], avisos: ['Texto e figura do original trocam os lugares do apogeu e da queda. Aqui vale o texto.'] });
}
function papusElaborado(t: Tiragem, m: CartaNoMonte[], op: Opcoes): Mesa {
  const men = m.filter((k) => k.id[0] !== 'm'), mai = m.filter((k) => k.id[0] === 'm'), s = op.significador!; const sete = mai.slice(0, 7), ja = sete.findIndex((k) => k.id === s), av: string[] = []; let prox = 7;
  if (ja >= 0) { sete[ja] = mai[prox++]; av.push('A carta de quem consulta tinha saído entre os sete maiores: ela foi para o centro e outra entrou no lugar.'); }
  const R = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'], ps = [...men.slice(0, 12).map((k, i) => posta(String(i + 1), k)), ...sete.map((k, i) => posta(R[i], k)), posta('S', direita(s))];
  const papel = (id: string): Papel => (id === 'S' ? 'sig' : ({ I: 'pas', II: 'ideal', III: 'obs', IV: 'des', V: 'pas', VI: 'sit', VII: 'prox' } as Record<string, Papel>)[id] ?? (+id <= 4 ? 'pas' : +id <= 7 ? 'sit' : 'prox'));
  return nova({ titulo: t.nome, casas: t.casas.map((k) => ({ ...k, papel: papel(k.id) })), postas: ps, por: t.ordem.por, ler: t.ordem.ler, relacoes: [...t.relacoes, par('I', 'III', 'começo e obstáculo', 2), par('V', 'VII', 'força do passado e força do futuro', 2)].map((r) => ({ ...r })), resto: m.filter((k) => !ps.some((p) => p.id === k.id)), avisos: av });
}
const VALOR = (id: string) => +id.slice(1);
const CONTA = ['ás', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'valete', 'cavaleiro', 'rainha', 'rei'];
function mellet(t: Tiragem, m: CartaNoMonte[], op: Opcoes, f: Fonte): Mesa {
  let men = m.filter((k) => k.id[0] !== 'm'), mai = m.filter((k) => k.id[0] === 'm'); const pares: { c: CartaNoMonte; t: CartaNoMonte }[] = [], passos: Passo[] = []; let j = 0;
  for (let v = 0; v < 3; v++) {
    if (v) men = cortar(misturar(men, op.inversoes, f), inteiro(men.length - 1, f) + 1); const fica: CartaNoMonte[] = []; let q = 0;
    men.forEach((k, i) => { if (j >= mai.length) { j = 0; } const tr = mai[j++]; if (VALOR(k.id) === (i % 14) + 1) { pares.push({ c: k, t: tr }); q++; mai = misturar(mai, op.inversoes, f); j = 0; } else fica.push(k); });
    passos.push({ texto: `${['Primeira', 'Segunda', 'Terceira'][v]} passagem: contando de um a catorze, ${q === 0 ? 'nenhuma carta coincidiu' : q === 1 ? 'uma carta coincidiu' : `${q} cartas coincidiram`} com o próprio número.` }); men = fica;
  }
  const casas: Casa[] = [], ps: Posta[] = [], rel: Relacao[] = [], col = Math.min(6, Math.max(3, Math.ceil(Math.sqrt(pares.length * 1.4))));
  pares.forEach((p, i) => { const x = ((i % col) - (col - 1) / 2) * 1.25, y = -Math.floor(i / col) * 1.75, a = `${i + 1}`, b = `${i + 1}t`; casas.push(casa(a, `Assunto ${i + 1}: contou-se “${CONTA[VALOR(p.c.id) - 1]}”`, 'De que assunto se trata?', x, y, 'sit'), casa(b, `Sorte ${i + 1}`, 'Que sorte acompanha esse assunto?', x + 0.16, y + 0.42, 'inf', { sobre: a })); ps.push(posta(a, p.c), posta(b, p.t)); rel.push({ casas: [a, b], tipo: 'par', leitura: 'a carta do naipe dá o assunto; o trunfo, a sua sorte', da: 'fonte', peso: 2 }); });
  return nova({ titulo: t.nome, casas, postas: ps, relacoes: rel, resto: men, passos, avisos: pares.length ? ['O trunfo volta ao maço depois de cada coincidência; por isso pode se repetir.', 'O texto de 1781 mede a força do par multiplicando os números, e o Louco vale zero. O jogo registra a regra, mas não calcula força.'] : ['Nenhuma carta coincidiu com a contagem nas três passagens. O método não manda insistir: a consulta termina sem resposta.'], ...(pares.length ? {} : { parou: 'Sem coincidências' }) });
}
function vorel(t: Tiragem, m: CartaNoMonte[], op: Opcoes, f: Fonte): Mesa {
  const sete = m.filter((k) => k.id !== 'm10').slice(0, 7), oito = misturar([direita('m10'), ...sete], op.inversoes, f), i = oito.findIndex((k) => k.id === 'm10'), lugar = i % 4, comp = oito[(i + 4) % 8];
  return nova({ titulo: t.nome, casas: t.casas, postas: oito.map((k, j) => posta(String(j + 1), k)), por: t.casas.map((k) => k.id), ler: [String(i + 1), String(((i + 4) % 8) + 1)], relacoes: [par(String(i + 1), String(((i + 4) % 8) + 1), 'a companheira comenta a resposta', 2)], resto: m.filter((k) => !oito.some((o) => o.id === k.id)), passos: [{ texto: 'A Roda da Fortuna se junta a sete cartas ao acaso, e as oito são embaralhadas.' }], avisos: [], veredito: `Por esta convenção: ${['sim', 'em breve', 'demora', 'não'][lugar]}. A Roda caiu ali.` , ...(comp ? {} : {}) });
}
function landis(t: Tiragem, m: CartaNoMonte[]): Mesa {
  const corte = m.filter((k) => k.id[0] !== 'm' && VALOR(k.id) > 10), resto = m.filter((k) => !corte.includes(k)), ps = [...resto.slice(0, 6).map((k, i) => posta(String(i + 1), k)), posta('0', corte[0])];
  return nova({ titulo: t.nome, casas: t.casas, postas: ps, por: t.ordem.por, ler: t.ordem.ler, relacoes: t.relacoes, resto: [...corte.slice(1), ...resto.slice(6)], passos: [{ texto: 'As dezesseis figuras da corte ficam à parte. Das outras saem seis.' }, { texto: 'No fim, uma figura é tirada às cegas e vai para o centro.' }], avisos: ['Se a figura do centro não fizer sentido para você, a autora permite sortear outra até reconhecer uma.'] });
}
function meg(t: Tiragem, m: CartaNoMonte[], op: Opcoes, f: Fonte): Mesa {
  const tema = m.find((k) => k.id[0] === 'm')!, esc = m.find((k) => k.id[0] !== 'm')!, junto = misturar(m, op.inversoes, f), ps = [posta('1', tema), posta('2', esc), ...junto.slice(0, 12).map((k, i) => posta(String(i + 3), k))], rep = ps.slice(2).filter((p) => p.id === tema.id || p.id === esc.id).length;
  return nova({ titulo: t.nome, casas: t.casas, postas: ps, por: t.ordem.por, ler: t.ordem.ler, relacoes: t.relacoes, resto: junto.slice(12), passos: [{ texto: 'Dos maiores sai o tema; dos menores, o esclarecimento.' }, { texto: 'As duas voltam ao baralho, que é embaralhado inteiro. Saem doze cartas, uma por mês.' }], avisos: rep ? ['Uma carta do tema reapareceu num mês: a fonte devolve as duas ao baralho antes de tirar os meses.'] : [] });
}
function casal(t: Tiragem, m: CartaNoMonte[], op: Opcoes, f: Fonte, etapa: number): Mesa {
  const aviso = 'As casas de cada pessoa são para ela falar de si. O jogo não diz a uma o que a outra pensa.';
  if (etapa === 0) {
    const A = misturar(m.slice(0, 39), op.inversoes, f), B = misturar(m.slice(39), op.inversoes, f), N: [string, string, Papel][] = [['presente', 'Qual é a sua situação e o seu estado de espírito?', 'sit'], ['passado', 'O que ainda pesa?', 'pas'], ['aspirações', 'O que espera ou teme?', 'dese']];
    const casas = [...N.map(([n, q, p], i) => casa('A' + (i + 1), `Pessoa A, ${n}`, q, -3.4 + i * 1.1, 0, p, { quem: 'A' as const })), ...N.map(([n, q, p], i) => casa('B' + (i + 1), `Pessoa B, ${n}`, q, 1.2 + i * 1.1, 0, p, { quem: 'B' as const }))];
    return nova({ etapa, titulo: 'As três cartas de cada pessoa', casas, postas: [...A.slice(0, 3).map((k, i) => posta('A' + (i + 1), k)), ...B.slice(0, 3).map((k, i) => posta('B' + (i + 1), k))], relacoes: [par('A1', 'B1', 'os dois presentes', 2), par('A3', 'B3', 'as duas aspirações', 2)], resto: [...A.slice(3), ...B.slice(3)], passos: [{ texto: 'O baralho é dividido: trinta e nove cartas para cada pessoa. Cada uma embaralha a sua metade.', montes: [{ nome: 'pessoa A', cartas: A }, { nome: 'pessoa B', cartas: B }] }], avisos: [aviso], ultima: false });
  }
  const ks = t.casas.filter((k) => /^[123][AB]$/.test(k.id)).map((k) => ({ ...k, papel: ({ 1: 'pas', 2: 'sit', 3: 'dese' } as any)[k.id[0]] as Papel, quem: k.id[1] as 'A' | 'B' }));
  return nova({ etapa, titulo: 'As seis cartas em comum', casas: ks, postas: ks.map((k, i) => posta(k.id, m[i])), relacoes: t.relacoes.filter((r) => r.casas.every((c) => ks.some((k) => k.id === c))), resto: m.slice(6), passos: [{ texto: 'As duas metades voltam a ser um baralho só, embaralhado de novo.' }], avisos: [aviso] });
}
function pilhas(t: Tiragem, m: CartaNoMonte[], op: Opcoes, f: Fonte): Mesa { // cinco montes; as de cima, misturadas
  const n = t.cartas, cs = [...(op.cortes ?? [])]; const cortes = new Set<number>([0]); for (const c of cs) if (c > 0 && c < m.length) cortes.add(c); while (cortes.size < n) cortes.add(1 + inteiro(m.length - 1, f));
  const p = [...cortes].sort((a, b) => a - b), montes = p.map((i, k) => m.slice(i, p[k + 1] ?? m.length)), topo = embaralhar(montes.map((x) => x[0]), f);
  return nova({ titulo: t.nome, casas: t.casas, postas: topo.map((k, i) => posta(String(i + 1), k)), por: t.ordem.por, ler: t.ordem.ler, relacoes: t.relacoes, resto: m.filter((k) => !topo.includes(k)), passos: [{ texto: 'O maço é cortado em cinco montes.', montes: montes.map((cartas, i) => ({ nome: String(i + 1), cartas })) }, { texto: 'As cartas de cima se juntam, são misturadas e formam a cruz.' }], avisos: [] });
}

// ---- Abertura da Chave ----
const ELEM = new Set([0, 12, 20]), PLAN = new Set([1, 2, 3, 10, 16, 19, 21]);
/** quanto a carta conta: Book T e Case usam os mesmos valores para o Waite–Smith */
export function conta(id: string) { const n = VALOR(id); if (id[0] === 'm') return ELEM.has(n) ? 3 : PLAN.has(n) ? 9 : 12; return n === 1 ? 11 : n <= 10 ? n : n === 11 ? 7 : 4; }
export function contagem(ks: { id: string }[], ini: number, dir: 1 | -1) { const visto = new Set<number>(), via: number[] = []; let i = ini; while (!visto.has(i)) { visto.add(i); via.push(i); i = (((i + dir * (conta(ks[i].id) - 1)) % ks.length) + ks.length) % ks.length; } return { via, fecha: i }; }
const MONTES4: [string, string][] = [['Yod', 'Trabalho e negócios: o que se inicia'], ['Heh', 'Amor e prazer: o que se deseja'], ['Vav', 'Conflito e perda: o que se disputa'], ['Heh final', 'Dinheiro e bens: o que é material']];
const CASAS12 = ['Como você se apresenta', 'Recursos', 'Entorno e conversas', 'Casa e base', 'Criação e prazer', 'Rotina e trabalho diário', 'Parcerias', 'O que é partilhado', 'Horizonte e estudo', 'Lugar no mundo', 'Amizades e projetos', 'O que acontece sem plateia'];
const SIGNOS = ['Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem', 'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes'];
const SEFIROT = ['Kether, a origem', 'Chokmah, o impulso', 'Binah, a forma', 'Chesed, a expansão', 'Geburah, o corte', 'Tiphereth, o centro', 'Netzach, o desejo', 'Hod, o pensamento', 'Yesod, a base', 'Malkuth, o mundo'];
/** casas próximas, para a segunda tentativa da segunda operação */
function ootk(t: Tiragem, m: CartaNoMonte[], op: Opcoes, f: Fonte, etapa: number): Mesa {
  const s = op.significador!, caso = t.id === 'ootk-case', passos: Passo[] = [], avisos: string[] = []; let montes: Monte[] = [], parou: string | undefined;
  if (etapa === 0) {
    const N = m.length, perto = (n: number) => { const q = Math.max(1, Math.floor(n / 4)); return q + inteiro(Math.max(1, n - 2 * q), f); }, c0 = op.cortes?.[0] ?? perto(N), c1 = Math.min(N - c0 - 1, op.cortes?.[1] ?? perto(N - c0)), c2 = Math.min(c0 - 1, op.cortes?.[2] ?? perto(c0)), cima = m.slice(0, c0), baixo = m.slice(c0);
    montes = [baixo.slice(c1), baixo.slice(0, c1), cima.slice(c2), cima.slice(0, c2)].map((cartas, i) => ({ nome: MONTES4[i][0], marca: MONTES4[i][1], cartas }));
    passos.push({ texto: 'O maço é cortado e a metade de cima vai para a esquerda. Cada metade é cortada de novo, também para a esquerda. São quatro montes, lidos da direita para a esquerda.', montes });
  } else if (etapa === 1 || etapa === 2 || etapa === 4) {
    const q = etapa === 4 ? 10 : 12, nomes = etapa === 1 ? CASAS12.map((c, i) => `Casa ${i + 1}`) : etapa === 2 ? SIGNOS : SEFIROT; montes = nomes.map((nome, i) => ({ nome, marca: etapa === 1 ? CASAS12[i] : '', cartas: m.filter((_, j) => j % q === i) }));
    passos.push({ texto: `O maço, embaralhado e cortado de novo, é repartido carta a carta em ${q === 10 ? 'dez' : 'doze'} montes.`, montes });
  } else {
    const i = m.findIndex((k) => k.id === s), v = [...m.slice(i + 1), ...m.slice(0, i)].slice(0, 36), xy = roda(36, 8, 90, -1), casas = [casa('S', 'Significador', 'Quem consulta?', 0, 0, 'sig'), ...v.map((_, j) => casa(String(j + 1), `Decano ${j + 1}`, `Que nuance traz o decano ${(j % 3) + 1} de ${SIGNOS[Math.floor(j / 3)]}?`, xy[j][0], xy[j][1]))];
    const an = [m[i], ...v], dir = olhaDir(s, op, caso), { via } = contagem(an, 0, dir), cam = via.map((x) => (x === 0 ? 'S' : String(x)));
    const rel: Relacao[] = Array.from({ length: 18 }, (_, k) => (caso ? par(String(k + 1), String(k + 19), 'par oposto na roda', k === 0 ? 2 : 1) : par(String(k + 1), String(36 - k), 'par dos dois lados do Significador', k === 0 ? 2 : 1)));
    return nova({ etapa, titulo: 'Os trinta e seis decanos', casas, postas: [posta('S', m[i]), ...v.map((k, j) => posta(String(j + 1), k))], ler: cam, caminho: cam, relacoes: [grupo(cam, 'a história contada pela contagem'), ...rel], resto: m.filter((k) => k.id !== s && !v.includes(k)), passos: [{ texto: 'O Significador é procurado sem mudar a ordem do maço. Ele vai para o centro e as trinta e seis cartas seguintes formam a roda.' }], avisos, ultima: false });
  }
  const escolhido = montes.findIndex((p) => p.cartas.some((k) => k.id === s)), p = montes[escolhido], n = p.cartas.length, i = p.cartas.findIndex((k) => k.id === s), dir = olhaDir(s, op, caso);
  passos.push({ texto: `O Significador está ${etapa === 0 ? 'no monte' : 'em'} ${p.nome}${p.marca ? ` (${p.marca.toLowerCase()})` : ''}. Só esse monte é aberto, sem mudar a ordem.`, montes: [p] });
  const xy = caso ? roda(n, Math.max(2.2, n * 0.29), 90, 1) : arco(n, Math.max(2.4, n * 0.3), 180, 0), ord = caso ? [...p.cartas.slice(i), ...p.cartas.slice(0, i)] : p.cartas, k0 = caso ? 0 : i; // Case põe o Significador no alto
  const casas = ord.map((k, j) => casa(j === k0 ? 'S' : String(j + 1), j === k0 ? 'Significador' : `Carta ${j + 1} do monte`, j === k0 ? 'Quem consulta?' : 'O que esta carta acrescenta à história?', xy[j][0], xy[j][1], j === k0 ? 'sig' : 'narra')), id = (j: number) => casas[((j % n) + n) % n].id;
  const { via, fecha } = contagem(ord, k0, dir), cam = via.map(id), rel: Relacao[] = [grupo(cam, 'a história contada pela contagem')];
  for (let k = 1; k <= Math.floor((n - 1) / 2); k++) rel.push(par(id(k0 - k), id(k0 + k), caso ? 'futuro à esquerda, passado à direita' : 'par dos dois lados do Significador', k === 1 ? 2 : 1));
  avisos.push(`A contagem anda para a ${dir === 1 ? 'direita' : 'esquerda'} e termina ao cair de novo ${id(fecha) === 'S' ? 'no Significador' : `na carta ${id(fecha)}`}.${caso ? ' Para Case, a carta em que se cai duas vezes é a mais importante.' : ''}`);
  if (etapa === 0) avisos.push('Diga em voz alta que assunto este monte aponta. O método manda parar se a pessoa não se reconhecer nele.');
  if (etapa === 1 && op.palpites?.length) { const g = op.palpites.indexOf(escolhido + 1); if (g === 0) avisos.push('O Significador estava na casa esperada.'); else if (g === 1) avisos.push('O Significador não estava na primeira casa esperada, mas estava na segunda, que é uma casa afim.'); else parou = `O Significador caiu na casa ${escolhido + 1}, e você tinha apontado ${op.palpites.join(' e ')}. O método manda encerrar aqui.`; }
  if (etapa === 4) avisos.push('Nesta última operação, um resultado fora do esperado não invalida a consulta.');
  return nova({ etapa, titulo: t.etapas[etapa], casas, postas: ord.map((k, j) => posta(id(j), k)), ler: cam, caminho: cam, relacoes: rel, resto: m.filter((k) => !p.cartas.includes(k)), passos, avisos, montes, escolhido, ultima: etapa === 4, ...(parou ? { parou } : {}) });
}
function olhaDir(s: string, op: Opcoes, caso: boolean): 1 | -1 { const o = op.frente ?? OLHAR[s]; return caso ? (o === 'dir' ? 1 : -1) : o === 'esq' ? -1 : 1; }

/** cartas que ficam de fora do maço antes de embaralhar */
export const foraDoMaco = (t: Tiragem, op: Opcoes): string[] => ((t.significador === 'antes' || t.significador === 'escolhida') && op.significador ? [op.significador] : []);
export const maco = (t: Tiragem, op: Opcoes) => montarMonte(t.subconjunto === 'maiores' ? 'maiores' : 'todas', foraDoMaco(t, op)).filter((k) => t.subconjunto !== 'naipe+maiores' || k.id[0] === 'm' || k.id[0] === (op.naipe ?? 'p'));
export const totalDeEtapas = (t: Tiragem) => Math.max(1, t.etapas.length);
/** maço da etapa seguinte; null quando o método continua com as mesmas cartas na mesma ordem */
export function macoDaEtapa(t: Tiragem, etapa: number, antes: Mesa, op: Opcoes): { cartas: CartaNoMonte[]; mistura: boolean } {
  if (t.processo === 'mathers1' || t.processo === 'mathers3') return { cartas: antes.retorno!, mistura: false };
  if (t.processo === 'waite35' || t.processo === 'orsini') return { cartas: antes.resto, mistura: true };
  return { cartas: maco(t, op), mistura: true };
}
export function montar(t: Tiragem, etapa: number, m: CartaNoMonte[], op: Opcoes, f: Fonte): Mesa {
  const pede = t.significador === 'antes' || t.significador === 'depois' || t.significador === 'escolhida'; if (pede && !op.significador) throw new Error('falta escolher o Significador');
  const mesa = ((): Mesa => { switch (t.processo) {
    case 'wirth': return wirth(t, m, op, f, true); case 'soma-sem-devolver': return wirth(t, m, op, f, false); case 'pilhas': return pilhas(t, m, op, f);
    case 'waite42': return quarentaEDuas(t, m, op, f, true);
    case 'waite35': return etapa === 0 ? quarentaEDuas(t, m, op, f, true) : trintaECinco(m, op, 'ed'); case 'orsini': return etapa === 0 ? quarentaEDuas(t, m, op, f, false) : trintaECinco(m, op, 'de');
    case 'mathers1': return { ...mathers1(m, etapa), retorno: m.slice() }; case 'mathers2': return mathers2(t, m, op); case 'mathers3': return mathers3(t, m, op, f, etapa);
    case 'papus-rapido': return papusRapido(t, m, op, f); case 'papus-elaborado': return papusElaborado(t, m, op); case 'mellet': return mellet(t, m, op, f); case 'vorel': return vorel(t, m, op, f);
    case 'landis': return landis(t, m); case 'meg': return meg(t, m, op, f); case 'casal': return casal(t, m, op, f, etapa); case 'ootk': return ootk(t, m, op, f, etapa); default: return simples(t, m, op);
  } })();
  mesa.etapa = etapa; mesa.ultima = etapa >= totalDeEtapas(t) - 1; return mesa;
}
