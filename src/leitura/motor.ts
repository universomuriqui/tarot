// Motor de leitura: observa, lê a carta na casa, compara gestos na mesa inteira, propõe uma hipótese e outra que a contraria.
// Regras locais, sem rede. Aqui só entram as cartas e as casas; a situação da pessoa entra depois, em explica.ts, e o tema só muda a pergunta final.
import type { Casa, Papel, Relacao } from '../tiragens/tipos.ts';
import type { Eixo, Medida } from './tipos.ts';
import { BASE, Cap, NAIPES, ONome, VALORES, doNome, lista, min, naipe, no, No, nome, oNome, quantas, valor } from './nomes.ts';
import { EIXOS, OBJETOS, PESO_PAPEL, REPETE, type Tema } from './frases.ts';

export type Camada = 've' | 'tradicao' | 'sugere' | 'contou';
export interface Ancora { casa: string; onde: string }
export interface Frase { id: string; texto: string; tipo: Camada; casas: string[]; ancoras: Ancora[]; regra: string; fonte: string }
export interface NaMesa { casa: string; id: string; inv: boolean }
export interface Entrada {
  tiragem: string; casas: Casa[]; postas: NaMesa[]; ler: string[]; relacoes: Relacao[]; tema?: Tema; significadorCasa?: string; veredito?: string; semInterpretar?: boolean;
  recusas?: string[]; resposta?: 'primeira' | 'segunda' | null; contexto?: string; olhares?: Record<string, 'esq' | 'dir' | 'frente'>;
}
export interface LeituraCasa { casa: string; id: string; inv: boolean; titulo: string; pergunta: string; frases: Frase[] }
export interface Grupo { titulo: string; casas: string[]; frases: Frase[] }
export interface Tensao { a: string; b: string; eixo: Eixo; sentido: '+' | '-'; chave: string; forca: number }
export interface Leitura { eixosRecusados?: Eixo[]; semInterpretar?: boolean; observacao: Frase[]; casas: LeituraCasa[]; relacoes: Frase[]; grupos: Grupo[]; sintese: Frase[]; alternativa: Frase | null; distingue: Frase | null; pergunta: Frase | null; experimento: Frase | null; tensao: Tensao | null; aberta: boolean; tentativas: number }

const JOGO = 'inferência do jogo', WAITE = 'waite-pkt', LISTA_EIXOS = Object.keys(EIXOS) as Eixo[];
const PESO_EIXO: Record<Eixo, number> = { gente: 1.12, maos: 1, corpo: 0.92, olhar: 0.98, peso: 0.98, chao: 0.9, rumo: 1, luz: 0.86 };
const FRENTE = new Set<Papel>(['ori', 'des', 'sint', 'prox']), FUNDO = new Set<Papel>(['sit', 'eu', 'tema', 'pas', 'base', 'vinc']);
interface Peca extends NaMesa { k: Casa; ordem: number }
const semente = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h ^ (h >>> 15)) >>> 0; };
const med = (p: Peca, e: Eixo): Medida | undefined => BASE[p.id].ex[e];
const eff = (p: Peca, e: Eixo) => { const m = med(p, e); return m ? m[0] * (p.inv ? 0.6 : 1) : 0; }; // invertida: o mesmo gesto, com menos acesso
const ONDE_PAPEL: Partial<Record<Papel, string>> = { inf: 'como influência', rec: 'como recurso', obs: 'como obstáculo', ori: 'como orientação', des: 'como desfecho provável', pas: 'no que ficou para trás', prox: 'no que se aproxima', base: 'na base', ideal: 'como possibilidade', ent: 'no entorno', eu: 'no lugar de quem consulta', outro: 'no lugar da outra pessoa', dese: 'entre esperança e receio', tema: 'como tema', sint: 'como síntese', vinc: 'no vínculo', sit: 'na situação' };
const emCasa = (p: Peca) => ONDE_PAPEL[p.k.papel] ?? `na casa “${p.k.nome}”`;
const inv = (p: Peca) => (p.inv ? (/^a /.test(oNome(p.id)) ? ', invertida' : ', invertido') : '');

/** para que lado de uma medida o conselho escrito da carta empurra, quando ele diz isso com todas as letras */
const DIZ: Partial<Record<Eixo, [RegExp, RegExp]>> = { gente: [/alguém|outra pessoa|outras pessoas|juntos|convid|mostrar o trabalho|combinar|pedir ajuda|conversa|perguntar a|contar a/, /sem plateia|a sós|em silêncio/], corpo: [/começar|dar o (meio )?passo|plantar|agir|mover|avançar|sair /, /\bparar|descans|pausa|esperar|não fazer/], maos: [/soltar|largar|abrir a mão|oferecer|entregar|repartir|dividir|devolver|afrouxar|servir/, /guardar|proteger|segurar|limite|reservar|recolher/], rumo: [/partir|sair |ir embora|deixar para trás|seguir viagem/, /\bficar |permanecer|continuar no/] };
export function conselho(id: string, e: Eixo): -1 | 0 | 1 { const r = DIZ[e]; if (!r) return 0; const t = BASE[id].ori + ' ', a = r[0].test(t), b = r[1].test(t); return a === b ? 0 : a ? 1 : -1; }

function naCasa(p: Peca, macedo: boolean): Frase[] {
  const t = BASE[p.id], c = [p.casa], f = (tipo: Camada, texto: string, regra: string, fonte = JOGO, onde = ''): Frase => ({ id: `${p.casa}.${tipo}.${regra.slice(0, 6)}`, texto, tipo, casas: c, ancoras: onde ? [{ casa: p.casa, onde }] : [], regra, fonte });
  if (macedo) return [f('ve', t.ve, 'descrição da imagem')];
  const papel: Record<Papel, string> = {
    sig: `Carta escolhida, não sorteada. Fica como ponto de referência: ${t.gesto}.`, sit: Cap(t.sit) + '.', eu: `Quem consulta aparece assim nesta imagem: ${t.sit}.`, outro: `Do modo como a outra pessoa aparece para você: ${t.sit}.`,
    inf: `Como influência, tem dois lados. Ajuda: ${t.rec}. Atrapalha: ${t.obs}.`, rec: `O que ajuda: ${t.rec}.`, obs: `O que atravessa: ${t.obs}.`, ori: `A sugestão: ${t.ori}.`, des: `Para onde tende, se nada mudar: ${t.des}.`, pas: `O que já pesou: ${t.sit}.`, prox: `O que se aproxima: ${t.des}.`,
    base: `O que está por baixo: ${t.sit}.`, ideal: `O melhor que se pode querer daqui: ${t.des}.`, ent: `O que vem de fora: ${t.sit}.`, dese: `Esperança possível: ${t.des}. Receio possível: ${t.obs}.`, tema: `O tema: ${t.nucleo}.`, area: `Nesta área: ${t.sit}.`, tempo: `Este período pergunta: ${min(t.perg)}`, narra: Cap(t.sit) + '.', resp: `A imagem, fora da convenção de sim ou não: ${t.sit}.`,
    vinc: `Entre as duas pessoas: ${t.sit}.`, opA: `Por este caminho: ${t.des}. O cuidado: ${t.obs}.`, opB: `Por este caminho: ${t.des}. O cuidado: ${t.obs}.`, sint: `O que reúne as outras: ${t.nucleo}.` };
  const r: Frase[] = [f('ve', `${Cap(t.gesto)}.`, 'gesto central da imagem', JOGO, 'gesto'), f('sugere', papel[p.k.papel], `leitura da carta na função da casa “${p.k.nome}”`)];
  if (p.inv && p.k.papel !== 'sig') r.push(f('sugere', `Invertida, a cena é a mesma, mas chega com dificuldade: ${t.inv}.`, 'convenção de inversão: acesso dificultado, adiado, excessivo ou voltado para dentro; nunca o contrário automático'));
  if (p.k.rot === 90) r.push(f('ve', 'Está atravessada porque a casa pede. Isso não é inversão.', 'geometria da tiragem', 'definição da tiragem'));
  r.push(f('tradicao', `Waite registra${p.inv ? ', invertida' : ''}: ${min(p.inv ? t.wi : t.w)}`, 'paráfrase do significado divinatório', WAITE)); return r;
}

/** todas as oposições de gesto da mesa, da mais forte para a mais fraca */
export function tensoes(ps: Peca[], rel: Relacao[]): Tensao[] {
  const out: Tensao[] = [], pares = new Map<string, number>(), k = (a: string, b: string) => (a < b ? a + '|' + b : b + '|' + a);
  for (const r of rel) if (r.casas.length === 2) pares.set(k(r.casas[0], r.casas[1]), Math.max(pares.get(k(r.casas[0], r.casas[1])) ?? 0, r.tipo === 'tensao' ? 1.9 : r.peso >= 2 ? 1.4 : 1.2));
  for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
    let a = ps[i], b = ps[j]; if (a.id === b.id) continue; const dito = pares.get(k(a.casa, b.casa)); if (!dito && ps.length > 14 && Math.abs(a.ordem - b.ordem) > 1) continue;
    const pa = PESO_PAPEL[a.k.papel], pb = PESO_PAPEL[b.k.papel]; if (pa > pb || (pa === pb && a.ordem > b.ordem)) [a, b] = [b, a];
    const liga = FUNDO.has(a.k.papel) && FRENTE.has(b.k.papel) ? 1.25 : 0.72, w = Math.max(dito ?? 0, liga);
    for (const e of LISTA_EIXOS) { const va = eff(a, e), vb = eff(b, e); if (!va || !vb || va * vb > 0) continue; const d = Math.abs(vb - va); if (d < 1.8) continue; out.push({ a: a.casa, b: b.casa, eixo: e, sentido: vb > va ? '+' : '-', chave: `${a.casa}:${b.casa}:${e}`, forca: d * w * PESO_EIXO[e] + (b.k.papel === 'ori' ? 0.15 : 0) }); }
  }
  return out.sort((x, y) => y.forca - x.forca || (x.chave < y.chave ? -1 : 1));
}

function observar(ps: Peca[], ent: Entrada): Frase[] {
  const c: { w: number; f: Frase }[] = [], N = ps.length, põe = (w: number, texto: string, casas: string[], regra: string, tipo: Camada = 've', fonte = JOGO, ancoras: Ancora[] = []) => c.push({ w, f: { id: 'obs.' + c.length, texto, tipo, casas, regra, fonte, ancoras } });
  if (N < 2) return [];
  const obj = new Map<string, Peca[]>(); for (const p of ps) for (const o of new Set((BASE[p.id].obj ?? '').split(' ').filter(Boolean))) obj.set(o, [...(obj.get(o) ?? []), p]);
  const raro = (o: string) => Object.values(BASE).filter((t) => (t.obj ?? '').split(' ').includes(o)).length;
  for (const [o, q] of obj) if (q.length > 1 && OBJETOS[o] && new Set(q.map((p) => p.id)).size > 1) { const r = raro(o); if (r > 14 && q.length < 3) continue; põe(3.2 - r * 0.13 + (q.length - 2) * 0.8, q.length > 4 ? `${Cap(OBJETOS[o])} aparece em ${quantas(q.length)} cartas.` : `${Cap(OBJETOS[o])} aparece ${lista(q.map((p) => no(p.id)))}.`, q.map((p) => p.casa), 'objeto partilhado entre imagens', 've', JOGO, q.map((p) => ({ casa: p.casa, onde: o }))); }
  for (const e of LISTA_EIXOS) for (const s of [1, -1]) { const q = ps.filter((p) => eff(p, e) * s > 0.5); if (q.length >= 3 && q.length / N >= 0.6) { const x = EIXOS[e].eco[s > 0 ? '+' : '-']; põe(1.4 + (q.length / N) * 1.6 + q.reduce((a, p) => a + Math.abs(eff(p, e)), 0) / q.length * 0.4, `${q.length === N ? (N === 2 ? 'Nas duas cartas' : `Nas ${quantas(N)} cartas`) : `Em ${quantas(q.length)} das ${quantas(N)} cartas`}, ${x[0]}. ${x[1]}`, q.map((p) => p.casa), `eco de gesto na medida “${EIXOS[e].nome}”`, 'sugere', JOGO, q.slice(0, 5).map((p) => ({ casa: p.casa, onde: med(p, e)![2] }))); } }
  const nv = new Map<number, Peca[]>(); for (const p of ps) if (naipe(p.id) !== 'm') nv.set(valor(p.id), [...(nv.get(valor(p.id)) ?? []), p]);
  for (const [v, q] of nv) if (q.length > 1) { const u = q.filter((p) => !p.inv).length, r = REPETE[v]?.[u ? 0 : 1][4 - Math.min(4, q.length)], misto = u && u < q.length, saude = /doença|enfermidade/.test(r ?? ''); const pl = VALORES[v] + (v === 1 ? 'es' : v === 14 ? 's' : /s$|z$/.test(VALORES[v]) ? '' : 's'), nomes = v === 10 ? 'Dez' : pl;
    põe(1.7 + q.length * 0.5 + (v > 10 || v === 1 ? 0.3 : 0), `Há ${q.length === 2 ? (v === 13 ? 'duas' : 'dois') : quantas(q.length)} cartas de mesmo número (${nomes}). ${saude ? 'O livro de Waite liga essa repetição a doença; o jogo não usa esse sentido.' : misto ? 'Waite lista sentidos separados para repetições direitas e invertidas; aqui elas estão misturadas.' : `Waite anota para essa repetição: ${r}.`}`.replace(/^Há dois cartas/, 'Há duas cartas'), q.map((p) => p.casa), 'recorrência de número (Pictorial Key, Parte III, §5)', 'tradicao', WAITE); }
  const M = ps.filter((p) => naipe(p.id) === 'm'); if (N >= 3 && M.length / N >= 0.5 && ent.postas.some((p) => naipe(p.id) !== 'm')) põe(2 + M.length / N, `${Cap(quantas(M.length))} das ${quantas(N)} cartas são arcanos maiores. Waite os trata como forças mais intensas que as cartas menores.`, M.map((p) => p.casa), 'proporção de maiores (Pictorial Key, Parte III, §8)', 'tradicao', WAITE);
  for (const n of ['p', 'c', 'e', 'o'] as const) { const q = ps.filter((p) => naipe(p.id) === n); if (N >= 3 && q.length >= 3 && q.length / N >= 0.6) põe(1.6 + q.length / N, `${q.length === N ? `As ${quantas(N)} cartas` : `${Cap(quantas(q.length))} das ${quantas(N)} cartas`} são de ${NAIPES[n]}. Papus reserva esse naipe para ${{ p: 'empreendimentos', c: 'afetos', e: 'disputas', o: 'dinheiro' }[n]}, ao escolher o maço de uma pergunta.`, q.map((p) => p.casa), 'naipe dominante (Papus, processo rápido)', 'tradicao', 'papus-1889'); }
  if (N >= 10) { const falta = (['p', 'c', 'e', 'o'] as const).filter((n) => !ps.some((p) => naipe(p.id) === n)); if (falta.length === 1) põe(1.5, `Não saiu nenhuma carta de ${NAIPES[falta[0]]}. É um dado desta mesa, não uma carência na sua vida.`, [], 'naipe ausente em mesa de dez cartas ou mais'); }
  if (ent.olhares && N <= 14) for (const p of ps) { let o = ent.olhares[p.id]; if (!o || o === 'frente' || p.k.rot) continue; if (p.inv) o = o === 'esq' ? 'dir' : 'esq'; const viz = ps.filter((q) => q !== p && !q.k.rot && !q.k.sobre && Math.abs(q.k.y - p.k.y) < 0.3 && (o === 'dir' ? q.k.x > p.k.x : q.k.x < p.k.x)).sort((a, b) => Math.abs(a.k.x - p.k.x) - Math.abs(b.k.x - p.k.x))[0]; if (!viz) continue; let ov = ent.olhares[viz.id]; if (viz.inv && ov !== 'frente') ov = ov === 'esq' ? 'dir' : ov === 'dir' ? 'esq' : ov; const mutuo = ov && ov !== 'frente' && ov !== o; if (mutuo && p.ordem > viz.ordem) continue;
    põe(mutuo ? 2.9 : 2, mutuo ? `Na mesa, as figuras ${doNome(p.id)} e ${doNome(viz.id)} ficam viradas uma para a outra.` : `Na mesa, a figura ${doNome(p.id)} está virada para ${oNome(viz.id)}.`, [p.casa, viz.casa], 'direção do olhar entre cartas vizinhas', 've', JOGO, [{ casa: p.casa, onde: 'olhar' }, { casa: viz.casa, onde: mutuo ? 'olhar' : 'gesto' }]); }
  c.sort((a, b) => b.w - a.w); const r: Frase[] = [], vis = new Map<string, number>(); for (const { f } of c) { const k = f.regra.split(' ')[0]; if ((vis.get(k) ?? 0) >= 1) continue; vis.set(k, 1); r.push({ ...f, id: 'obs.' + r.length }); if (r.length >= (N > 9 ? 4 : 2)) break; } return r;
}

function dois(a: Peca, b: Peca, e: Eixo): string { return `${No(a.id)}${inv(a)}, ${med(a, e)![1]}. ${No(b.id)}${inv(b)}, ${med(b, e)![1]}.`; }
const anc = (ps: Peca[], e: Eixo): Ancora[] => ps.map((p) => ({ casa: p.casa, onde: med(p, e)?.[2] ?? 'gesto' }));

/** A segunda leitura tem de ser exatamente a que foi oferecida, inclusive numa
 * carta só e em casas de mesmo peso, em que o contraponto pode mudar de eixo. */
export function ler(ent: Entrada): Leitura {
  const l = interpretar(ent);
  if (ent.resposta !== 'segunda' || !l.alternativa) return l;
  const relato: Frase = { id: 'escolha', tipo: 'contou', texto: 'Você contou que a segunda leitura descreve melhor o que acontece.',
    casas: [], ancoras: [], regra: 'resposta dada por você', fonte: 'o que você contou' };
  const sintese = [...l.sintese.filter((f) => f.tipo === 'tradicao'), relato, l.alternativa];
  return { ...l, sintese, alternativa: null, distingue: null, pergunta: null, experimento: null };
}

function interpretar(ent: Entrada): Leitura {
  const K = new Map(ent.casas.map((k) => [k.id, k])), ordem = new Map(ent.ler.map((c, i) => [c, i] as const).reverse()); const todas: Peca[] = ent.postas.map((p, i) => ({ ...p, k: K.get(p.casa)!, ordem: ordem.get(p.casa) ?? 100 + i })).sort((a, b) => a.ordem - b.ordem);
  const ps = todas.filter((p) => p.k.papel !== 'sig'), N = ps.length, por = new Map(todas.map((p) => [p.casa, p])), tema = ent.tema ?? 'geral', rec = ent.recusas ?? [], v = semente(ent.tiragem + todas.map((p) => p.casa + p.id + (p.inv ? 'i' : '')).join());
  const casas: LeituraCasa[] = todas.map((p) => ({ casa: p.casa, id: p.id, inv: p.inv, titulo: p.k.nome, pergunta: p.k.pergunta, frases: naCasa(p, !!ent.semInterpretar) }));
  const eixosRecusados = new Set(LISTA_EIXOS.filter((e) => rec.some((chave) => chave.endsWith(':' + e))));
  const vazia: Leitura = { eixosRecusados: [...eixosRecusados], semInterpretar: !!ent.semInterpretar, observacao: [], casas, relacoes: [], grupos: [], sintese: [], alternativa: null, distingue: null, pergunta: null, experimento: null, tensao: null, aberta: false, tentativas: 0 };
  const S: Frase[] = [], diz = (tipo: Camada, texto: string, cs: Peca[], regra: string, ancoras: Ancora[] = [], fonte = JOGO): Frase => ({ id: 's' + S.length, texto, tipo, casas: cs.map((p) => p.casa), ancoras, regra, fonte });
  if (ent.veredito) S.push(diz('tradicao', ent.veredito, ps, 'convenção declarada pela tiragem', [], 'definição da tiragem')); if (ent.semInterpretar || !N) return { ...vazia, sintese: S };
  const observacao = observar(ps, ent), F = (id: string, x: Omit<Frase, 'id'>): Frase => ({ id, ...x });
  if (N === 1) {
    const p = ps[0], t = BASE[p.id]; S.push(diz('ve', `${No(p.id)}${inv(p)}: ${t.gesto}.`, [p], 'gesto central da imagem', [{ casa: p.casa, onde: 'gesto' }])); S.push(diz('sugere', p.k.papel === 'ori' ? `A sugestão é ${t.ori}.` : `O dia pode ser olhado por aqui: ${t.nucleo}. ${Cap(t.sit)}.`, [p], `leitura da carta na função da casa “${p.k.nome}”`)); if (p.inv) S.push(diz('sugere', `Ela está invertida: ${t.inv}.`.replace(/^Ela/, /^a /.test(oNome(p.id)) ? 'Ela' : 'Ele').replace('invertida', /^a /.test(oNome(p.id)) ? 'invertida' : 'invertido'), [p], 'convenção de inversão'));
    S.push(diz('ve', `Um detalhe pede cuidado: ${t.contra}.`, [p], 'detalhe visível que pode contrariar a leitura'));
    const alt = F('alt', { tipo: 'sugere', texto: `Outra leitura possível: ${t.alt}.`, casas: [p.casa], ancoras: [], regra: 'segunda leitura da mesma imagem', fonte: JOGO });
    if (rec.length) { const s2 = S.filter((_, i) => i !== S.length - 2 || p.inv); return { ...vazia, sintese: rec.length > 1 ? [] : [S[0], { ...alt, id: 's1', texto: Cap(t.alt) + '.' }, ...s2.slice(-1)], observacao, alternativa: null, pergunta: null, aberta: rec.length > 1, tentativas: rec.length }; }
    return { ...vazia, sintese: S, alternativa: alt, pergunta: F('perg', { tipo: 'sugere', texto: t.perg, casas: [p.casa], ancoras: [], regra: 'pergunta ligada à carta', fonte: JOGO }), experimento: F('exp', { tipo: 'sugere', texto: t.exp, casas: [p.casa], ancoras: [], regra: 'experiência pequena e reversível ligada à carta', fonte: JOGO }) };
  }
  const T = tensoes(ps, ent.relacoes);
  // relações que o método define
  const relacoes: Frase[] = []; for (const r of ent.relacoes) if (r.casas.length === 2) { const [a, b] = r.casas.map((c) => por.get(c)!); if (!a || !b || a.k.papel === 'sig' || b.k.papel === 'sig') continue; const t = T.find((x) => (x.a === a.casa && x.b === b.casa) || (x.a === b.casa && x.b === a.casa)); const [p, q] = t ? [por.get(t.a)!, por.get(t.b)!] : [a, b];
    let texto: string, e: Eixo | undefined; if (t) { e = t.eixo; texto = `${dois(p, q, e)} O par vai ${EIXOS[e][t.sentido].curta}.`; } else { e = LISTA_EIXOS.filter((x) => eff(a, x) * eff(b, x) > 0).sort((x, y) => Math.abs(eff(a, y) + eff(b, y)) - Math.abs(eff(a, x) + eff(b, x)))[0]; texto = e ? `${dois(a, b, e)} As duas insistem no mesmo gesto.` : `${ONome(a.id)} mostra ${BASE[a.id].gesto}; ${oNome(b.id)}, ${BASE[b.id].gesto}. O jogo não vê aqui um contraste nem um eco claro.`; }
    relacoes.push(F('rel.' + relacoes.length, { tipo: 'sugere', texto: `${Cap(r.leitura)}. ${texto}`, casas: r.casas, ancoras: e ? anc([a, b], e) : [], regra: `par definido ${r.da === 'fonte' ? 'pela fonte da tiragem' : 'pelo jogo para esta tiragem'}${e ? `, comparado na medida “${EIXOS[e].nome}”` : ''}`, fonte: r.da === 'fonte' ? 'definição da tiragem' : JOGO })); }
  const grupos: Grupo[] = []; for (const r of ent.relacoes) if (r.casas.length > 2) { const q = r.casas.map((c) => por.get(c)!).filter((p) => p && p.k.papel !== 'sig'); if (q.length < 3) continue; const g: Frase[] = [], id = 'g' + grupos.length + '.', ini = q[0], fim = q[q.length - 1];
    let melhor: { i: number; e: Eixo; d: number } | null = null; for (let i = 1; i < q.length; i++) for (const e of LISTA_EIXOS) { const a = eff(q[i - 1], e), b = eff(q[i], e); if (a * b < 0 && (!melhor || Math.abs(a - b) * PESO_EIXO[e] > melhor.d)) melhor = { i, e, d: Math.abs(a - b) * PESO_EIXO[e] }; }
    g.push(F(id + 0, { tipo: 'sugere', texto: `Começa em ${BASE[ini.id].nucleo} (${oNome(ini.id)}) e termina em ${BASE[fim.id].nucleo} (${oNome(fim.id)}).`, casas: [ini.casa, fim.casa], ancoras: [], regra: 'primeira e última cartas do grupo', fonte: JOGO }));
    if (melhor) { const a = q[melhor.i - 1], b = q[melhor.i], d = eff(b, melhor.e) > eff(a, melhor.e) ? '+' : '-'; g.push(F(id + 1, { tipo: 'sugere', texto: `A virada está entre ${oNome(a.id)} e ${oNome(b.id)}: ${EIXOS[melhor.e][d].curta}.`, casas: [a.casa, b.casa], ancoras: anc([a, b], melhor.e), regra: `maior mudança de gesto entre cartas vizinhas, na medida “${EIXOS[melhor.e].nome}”`, fonte: JOGO })); }
    for (const e of LISTA_EIXOS) { const m = q.filter((p) => eff(p, e)), s = m.reduce((a, p) => a + Math.sign(eff(p, e)), 0); if (m.length >= 3 && Math.abs(s) === m.length && m.length / q.length >= 0.66) { g.push(F(id + 2, { tipo: 'sugere', texto: `Quase todas mostram ${s > 0 ? EIXOS[e].pos : EIXOS[e].neg}.`, casas: m.map((p) => p.casa), ancoras: anc(m.slice(0, 5), e), regra: `eco de gesto na medida “${EIXOS[e].nome}”`, fonte: JOGO })); break; } }
    grupos.push({ titulo: Cap(r.leitura), casas: q.map((p) => p.casa), frases: g }); }
  // hipótese principal
  const livres = T.filter((t) => !rec.includes(t.chave) && !eixosRecusados.has(t.eixo)); if (rec.length >= 3) return { ...vazia, observacao, relacoes, grupos, aberta: true, tentativas: rec.length };
  const t = livres[0] ?? null;
  if (!t) {
    if (rec.length) return { ...vazia, observacao, relacoes, grupos, aberta: true, tentativas: rec.length };
    const eco = LISTA_EIXOS.flatMap((e) => [1, -1].map((s) => ({ e, s, q: ps.filter((p) => eff(p, e) * s > 0.5) }))).sort((a, b) => b.q.length - a.q.length || PESO_EIXO[b.e] - PESO_EIXO[a.e])[0], fim = ps.filter((p) => FRENTE.has(p.k.papel)).pop() ?? ps[ps.length - 1], tf = BASE[fim.id];
    if (eco.q.length > 1) S.push(diz('ve', eco.q.slice(0, 3).map((p) => `${No(p.id)}${inv(p)}, ${med(p, eco.e)![1]}.`).join(' '), eco.q.slice(0, 3), `eco de gesto na medida “${EIXOS[eco.e].nome}”`, anc(eco.q.slice(0, 3), eco.e)), diz('sugere', `Estas cartas não se opõem com força; elas insistem. ${EIXOS[eco.e].eco[eco.s > 0 ? '+' : '-'][1]}`, eco.q, 'ausência de oposição forte entre os gestos'));
    S.push(diz('sugere', `Quem dá direção é ${oNome(fim.id)}, ${emCasa(fim)}: ${tf.nucleo}.`, [fim], 'carta na casa de direção')); S.push(diz('ve', `Um detalhe pede cuidado: ${tf.contra}.`, [fim], 'detalhe visível que pode contrariar a hipótese')); S.forEach((f, i) => (f.id = 's' + i));
    return { ...vazia, observacao, relacoes, grupos, sintese: S, alternativa: F('alt', { tipo: 'sugere', texto: `Outra leitura possível: ${tf.alt}.`, casas: [fim.casa], ancoras: [], regra: 'segunda leitura da carta que dá direção', fonte: JOGO }), pergunta: F('perg', { tipo: 'sugere', texto: tf.perg, casas: [fim.casa], ancoras: [], regra: 'pergunta ligada à carta que dá direção', fonte: JOGO }), experimento: F('exp', { tipo: 'sugere', texto: tf.exp, casas: [fim.casa], ancoras: [], regra: 'experiência pequena e reversível', fonte: JOGO }) };
  }
  const A = por.get(t.a)!, B = por.get(t.b)!, X = EIXOS[t.eixo], ta = BASE[A.id], tb = BASE[B.id], outras = ps.filter((p) => p !== A && p !== B);
  const DIR = new Set<Papel>(['ori', 'sint', 'des']), lado = (A.k.papel === 'opA' && B.k.papel === 'opB') || (!!A.k.quem && !!B.k.quem && A.k.quem !== B.k.quem) || (A.k.papel === 'eu' && B.k.papel === 'outro'), eB = DIR.has(B.k.papel);
  const dir = outras.filter((p) => DIR.has(p.k.papel)).sort((a, b) => (a.k.papel === 'ori' ? 0 : a.k.papel === 'sint' ? 1 : 2) - (b.k.papel === 'ori' ? 0 : b.k.papel === 'sint' ? 1 : 2))[0] as Peca | undefined;
  // de que lado a mesa pende: a casa de direção decide; um obstáculo aponta para o lado oposto ao dele
  const cs = dir && !eB && dir.k.papel === 'ori' ? conselho(dir.id, t.eixo) : 0, vi = dir && !eB ? eff(dir, t.eixo) : 0, vd = cs || vi, discorda = !!cs && !!vi && Math.sign(vi) !== cs, sentido: '+' | '-' = vd ? (vd > 0 ? '+' : '-') : !eB && B.k.papel === 'obs' ? (t.sentido === '+' ? '-' : '+') : t.sentido, V = X[sentido];
  const push = (f: Frase) => { f.id = 's' + S.length; S.push(f); }, dito = ent.relacoes.some((r) => r.casas.length === 2 && r.casas.includes(A.casa) && r.casas.includes(B.casa));
  push(diz('ve', `${No(A.id)}${inv(A)}, ${emCasa(A)}: ${med(A, t.eixo)![1]}. ${No(B.id)}${inv(B)}, ${emCasa(B)}: ${med(B, t.eixo)![1]}.`, [A, B], `comparação de gestos na medida “${X.nome}” (${X.mede})`, anc([A, B], t.eixo)));
  const TESE = (): Frase => diz('sugere', V.tese[v % 2], [A, B, ...(vd && dir ? [dir] : [])], `tensão principal: maior oposição de gesto entre casas ${dito ? 'que o método põe em par' : 'de fundo e de direção'}${vd ? '; o sentido vem da casa de direção' : ''}`);
  if (lado) push(diz('sugere', `O que mais separa ${A.k.papel === 'opA' ? 'os dois caminhos' : 'as duas casas'} é ${X.lado}. De um lado, ${ta.nucleo}. Do outro, ${tb.nucleo}.`, [A, B], 'casas de mesmo peso comparadas pela maior oposição de gesto'));
    else if (eB) { push(TESE()); push(diz('sugere', `Se for isso, o assunto já não é só ${ta.nucleo}. Inclui ${tb.nucleo}.`, [A, B], 'núcleo da carta de fundo diante do núcleo da carta de direção')); }
    else if (B.k.papel === 'obs') push(diz('sugere', `A questão está em ${ta.nucleo}. O que a atravessa é ${tb.obs}.`, [A, B], 'carta central diante da carta de obstáculo'));
    else push(diz('sugere', `A mesa põe essas duas coisas frente a frente. O que está em jogo é ${X.lado}.`, [A, B], `maior oposição de gesto entre casas ${dito ? 'que o método põe em par' : 'desta mesa'}`));
  // a carta que modifica
  const ligada = (p: Peca) => ent.relacoes.some((r) => r.casas.length === 2 && r.casas.includes(p.casa) && (r.casas.includes(A.casa) || r.casas.includes(B.casa)));
  const mod = outras.map((p) => { const m = eff(p, t.eixo); return { p, m, w: (p === dir && !eB ? 6 : p.k.papel === 'inf' || p.k.papel === 'obs' || p.k.papel === 'eu' ? 1.6 : p.k.papel === 'rec' ? 1.2 : 0.4) + Math.abs(m) * 0.7 + (ligada(p) ? 0.6 : 0) - p.ordem * 0.01 }; }).sort((a, b) => b.w - a.w)[0];
  if (mod) { const { p } = mod, m = p === dir && discorda ? 0 : mod.m, tm = BASE[p.id], doLado = m && Math.sign(m) === Math.sign(eff(B, t.eixo)) ? B : A, cz = med(p, t.eixo), aa = cz ? anc([p], t.eixo) : [{ casa: p.casa, onde: 'gesto' }], R = m ? `carta que modifica a tensão, na mesma medida (“${X.nome}”)` : 'carta que modifica a tensão por outro gesto';
    if (p === dir && !eB) { const pp = p.k.papel, abre = pp === 'ori' ? 'A orientação' : pp === 'des' ? 'O desfecho provável' : 'A síntese', fala = pp === 'ori' ? `A sugestão é ${tm.ori}.` : pp === 'des' ? `Se nada mudar: ${tm.des}.` : `O que reúne a mesa é ${tm.nucleo}.`;
      push(diz('sugere', m ? `${abre} fica mais perto ${doNome(doLado.id)}: ${no(p.id)}${inv(p)}, ${cz![1]}. ${fala}` : `${abre}, ${no(p.id)}${inv(p)}, propõe outro gesto: ${tm.gesto}. ${fala}`, [p, doLado], R, aa)); if (!lado && vd) push(TESE()); }
    else { const pp = p.k.papel, f = pp === 'obs' ? `O que atravessa: ${tm.obs}.` : pp === 'rec' ? `Há com que contar: ${tm.rec}.` : pp === 'inf' ? (doLado === B ? `Empurra na mesma direção: ${tm.rec}.` : `Ajuda: ${tm.rec}. Cobra: ${tm.obs}.`) : pp === 'eu' ? `Quem consulta parte daqui: ${tm.sit}.` : Cap(tm.sit) + '.';
      push(diz('sugere', m ? `${ONome(p.id)}${inv(p)}, ${emCasa(p)}, pesa para o lado ${doNome(doLado.id)}: ${cz![1]}. ${f}` : `${ONome(p.id)}${inv(p)}, ${emCasa(p)}, muda o quadro por outro gesto: ${tm.gesto}. ${f}`, [p, doLado], R, aa)); }
  }
  const travada = [B, A].find((p) => p.inv); if (travada) push(diz('sugere', `${ONome(travada.id)} está ${/^a /.test(oNome(travada.id)) ? 'invertida' : 'invertido'}, e isso pede calma com a hipótese. ${Cap(BASE[travada.id].inv)}.`.replace(/^Os Enamorados está invertido/, 'Os Enamorados estão invertidos'), [travada], 'convenção de inversão: o gesto continua, com acesso dificultado'));
  const cc = tb.contra; push(diz('ve', `Um detalhe pode contrariar isso. ${No(B.id)}, ${cc}.`, [B], 'detalhe visível que pode contrariar a hipótese', [{ casa: B.casa, onde: 'gesto' }]));
  const guia = eB ? B : dir ?? B;
  const outraDiferenca = (): Frase => { const y = T.filter((x) => x.a === t.a && x.b === t.b && x.eixo !== t.eixo && !eixosRecusados.has(x.eixo))[0], e2 = y?.eixo; return e2 ? F('alt', { tipo: 'sugere', texto: `Outra leitura possível: que a diferença importante seja outra: ${EIXOS[e2].lado}. ${dois(A, B, e2)}`, casas: [A.casa, B.casa], ancoras: anc([A, B], e2), regra: `segunda maior oposição entre as mesmas casas (“${EIXOS[e2].nome}”)`, fonte: JOGO }) : F('alt', { tipo: 'sugere', texto: `Outra leitura possível: ${tb.alt}.`, casas: [B.casa], ancoras: [], regra: 'segunda leitura da mesma imagem', fonte: JOGO }); };
  return { ...vazia, observacao, relacoes, grupos, sintese: S, tensao: t, tentativas: rec.length,
    alternativa: lado ? outraDiferenca() : F('alt', { tipo: 'sugere', texto: `Outra leitura possível: que ${V.alt}.`, casas: [A.casa, B.casa], ancoras: anc([A, B], t.eixo), regra: `hipótese contrária na mesma medida (“${X.nome}”)`, fonte: JOGO }),
    distingue: F('dist', { tipo: 'sugere', texto: lado ? (A.k.papel === 'opA' ? 'Para distinguir as duas na vida concreta: passe um dia como se já tivesse escolhido o primeiro caminho e outro como se tivesse escolhido o segundo. Anote qual das duas diferenças incomodou de verdade.' : 'Para distinguir as duas na vida concreta: conte à outra pessoa qual dessas diferenças você nota mais, e pergunte qual ela nota. O jogo não responde por ela.') : `Para distinguir as duas na vida concreta: ${V.dist}.`, casas: [A.casa, B.casa], ancoras: [], regra: 'teste pequeno que separa as duas hipóteses', fonte: JOGO }),
    pergunta: F('perg', { tipo: 'sugere', texto: V.p[tema], casas: [A.casa, B.casa], ancoras: anc([A, B], t.eixo), regra: `pergunta da medida “${X.nome}”${tema === 'geral' ? '' : ', no tema que você escolheu'}`, fonte: JOGO }),
    experimento: F('exp', { tipo: 'sugere', texto: BASE[guia.id].exp, casas: [guia.casa], ancoras: [], regra: 'experiência pequena e reversível ligada à carta de direção', fonte: JOGO }) };
}
/** todas as frases da leitura, para ligar carta → texto */
export const frasesDe = (l: Leitura): Frase[] => [...l.observacao, ...l.casas.flatMap((c) => c.frases), ...l.relacoes, ...l.grupos.flatMap((g) => g.frases), ...l.sintese, ...[l.alternativa, l.distingue, l.pergunta, l.experimento].filter((f): f is Frase => !!f)];
export { nome };
