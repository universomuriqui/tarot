// A explicação pessoal de cada carta e a resposta da mesa.
// Junta quatro coisas: a carta (base detalhada), a função da casa, a situação contada e as marcas que a pessoa fez.
// A situação escolhe qual sentido da carta interessa; nunca troca a carta nem cria sentido novo. Método: docs/METODO.md.
import { cruzar } from './cruzar.ts';
import { lugarDe } from '../cartas/ancoras.ts';
import type { Casa, Papel } from '../tiragens/tipos.ts';
import type { Frase, Camada, NaMesa, Leitura } from './motor.ts';
import { EIXOS } from './frases.ts';
import type { Eixo } from './tipos.ts';
import { BASE, Cap, NAIPES, min, naipe, nome, oNome } from './nomes.ts';
import { AREAS, BUSCAS, MOMENTOS, SENTIRES, com, devolve, quem, situacao, temRetrato, type Area, type Busca, type Momento, type Retrato, type Sentir } from './retrato.ts';

export interface Fundo { ess: string; sim: [string, string][]; liv: { m: string; mi: string; t?: [string, string]; c?: string; b: string }; ac: string; ar: Record<Area, [string, string, string]>; mo: Record<Momento, string>; se: Record<Sentir, string>; bu: Record<Busca, string>; pes: string; iv: string }
export interface Eco { titulo: string; cultura: string; texto: string; liga: string; fonte: string; url: string }
export type Marca = 'sim' | 'nao';
/** pergunta por área, assunto e gesto (“maos-”, “luz+”) */
export type Perguntas = Record<Area, Record<string, Record<string, string>>>;
/** um trecho da explicação: é uma Frase comum, com o motivo de estar ali */
export interface Trecho extends Frase { campo: string; porque?: string; titulo?: string }
export interface Explicacao { pergunta: string | null; essencia: string; invertida: string | null; trechos: Trecho[]; mais: Trecho[]; passo: Trecho | null; vizinhas: Trecho[]; livros: [string, string][]; acordo: string; simbolos: [string, string][]; eco: Eco | null; outra: string }

type Grupo = 'agora' | 'antes' | 'contra' | 'ajuda' | 'orienta' | 'adiante' | 'caminho' | 'outro';
const GRUPO: Record<Papel, Grupo> = { sig: 'agora', sit: 'agora', eu: 'agora', tema: 'agora', area: 'agora', narra: 'agora', resp: 'agora', vinc: 'agora', tempo: 'agora', ent: 'agora', inf: 'agora', pas: 'antes', base: 'antes', obs: 'contra', rec: 'ajuda', ori: 'orienta', des: 'adiante', prox: 'adiante', ideal: 'adiante', dese: 'adiante', sint: 'adiante', opA: 'caminho', opB: 'caminho', outro: 'outro' };
/** a pergunta da casa, trazida para a situação */
export function perguntaDaCasa(p: Papel, r: Retrato, casa = ''): string | null {
  const s = situacao(r), q: Partial<Record<Papel, string>> = { sit: `Como está ${s} agora?`, eu: `Como você aparece ${com('em', s)}?`, outro: `Como ${quem(r)} aparece para você ${com('em', s)}?`, inf: `O que influencia ${s}?`, ent: `O que vem de fora e mexe com ${s}?`, rec: `Com o que você pode contar ${com('em', s)}?`, obs: `O que torna mais difícil lidar com ${s}?`, ori: `Que atitude ajuda a lidar com ${s}?`, des: `Para onde caminha ${s}, se nada mudar?`, pas: `O que veio antes ${com('de', s)}?`, prox: `O que vem a seguir, quando se pensa ${com('em', s)}?`, base: `O que está por baixo ${com('de', s)}?`, ideal: `O que você gostaria que acontecesse com ${s}?`, dese: `O que você espera e teme quanto ${com('a', s)}?`, tema: `Qual é o centro ${com('de', s)}?`, resp: `O que a imagem mostra sobre ${s}?`, vinc: `O que existe entre as pessoas ${com('em', s)}?`, opA: `Por este caminho, o que muda ${com('em', s)}?`, opB: `Por este outro caminho, o que muda ${com('em', s)}?`, sint: `O que reúne tudo, quando se pensa ${com('em', s)}?` };
  void casa; return q[p] ?? null;
}
const EL = { p: 'fogo', c: 'água', e: 'ar', o: 'terra' } as const; type N4 = keyof typeof EL;
/** Livro T, “Of the Dignities”: mesmo naipe reforça; fogo e água, ar e terra enfraquecem; as outras convivem */
export function dignidade(a: string, b: string): 'reforça' | 'enfraquece' | 'convive' | null { const x = naipe(a) as N4 | 'm', y = naipe(b) as N4 | 'm'; if (x === 'm' || y === 'm') return null; if (x === y) return 'reforça'; const p = [x, y].sort().join(''); return p === 'cp' || p === 'eo' ? 'enfraquece' : 'convive'; }
function aoLado(casas: Casa[], c: Casa): Casa[] { const l = casas.filter((k) => k.id !== c.id && k.rot === c.rot && Math.abs(k.y - c.y) < 0.15 && Math.abs(k.x - c.x) < 1.7 && Math.abs(k.x - c.x) > 0.5); const e = l.filter((k) => k.x < c.x).sort((a, b) => b.x - a.x)[0], d = l.filter((k) => k.x > c.x).sort((a, b) => a.x - b.x)[0]; return [e, d].filter(Boolean); }

const REGRA = 'a situação que você contou escolhe, na base da carta, o trecho da área, do momento, do sentimento ou da busca';
interface Alvo { casa: Casa; posta: NaMesa; ordem: number; total: number }
/** qual dimensão pessoal cabe a cada função, para uma mesa grande não repetir tudo em toda casa */
const DIM: Record<Grupo, ('momento' | 'sentir' | 'busca')[]> = { agora: ['momento', 'sentir', 'busca'], antes: ['sentir', 'momento', 'busca'], contra: ['sentir', 'momento', 'busca'], ajuda: ['busca', 'momento', 'sentir'], orienta: ['busca', 'momento', 'sentir'], adiante: ['momento', 'busca', 'sentir'], caminho: ['busca', 'sentir', 'momento'], outro: ['busca', 'sentir', 'momento'] };

/** a luz só vai a um ponto da carta quando a frase fala dele */
const naImagem = (id: string, casa: string, texto: string) => { const o = lugarDe(id, texto); return o ? [{ casa, onde: o }] : []; };

export function explicar(d: Fundo, a: Alvo, r: Retrato | null | undefined, x: { casas?: Casa[]; postas?: NaMesa[]; eco?: Eco | null; marcas?: Record<string, Marca> } = {}): Explicacao {
  const { casa, posta: p } = a, t = BASE[p.id], G = GRUPO[casa.papel], marcas = x.marcas ?? {};
  const tr = (campo: string, texto: string, regra: string, o: { porque?: string; titulo?: string; tipo?: Camada; fonte?: string; casas?: string[] } = {}): Trecho => ({ id: `${casa.id}.x.${campo}`, campo, texto, tipo: o.tipo ?? 'sugere', casas: o.casas ?? [casa.id], ancoras: naImagem(p.id, casa.id, texto), regra, fonte: o.fonte ?? 'inferência do jogo', porque: o.porque, titulo: o.titulo });
  const trechos: Trecho[] = [], mais: Trecho[] = []; let passo: Trecho | null = null;
  if (temRetrato(r)) {
    const [como, cuidado, fazer] = d.ar[r.area], s = situacao(r), A = AREAS[r.area], v = a.ordem % 3, pq = `Você escolheu ${A.rot.toLowerCase()}`;
    const area: Record<Grupo, string> = {
      agora: [`${A.onde}, ${oNome(p.id)} pode ser ${como}.`, `Trazida para ${s}, a cena lembra ${como}.`, `${A.onde}, esta carta costuma descrever ${como}.`][v], antes: [`Olhando para trás, pode ter sido ${como}.`, `Por baixo ${com('de', s)} talvez haja ${como}.`, `O que já pesava pode ser ${como}.`][v],
      contra: `${A.onde}, o que atravessa pode ser ${como}.`, ajuda: `${A.onde}, o apoio pode estar em reconhecer ${como}.`, orienta: `${A.onde}, a carta pede atenção a um ponto: ${como}.`, adiante: [`Se nada mudar, pode surgir ${como}.`, `O que se desenha adiante lembra ${como}.`, `Mais à frente, pode aparecer ${como}.`][v], caminho: `Por este caminho, pode surgir ${como}.`, outro: `${Cap(quem(r))} pode aparecer aqui como ${d.pes}. É o modo como você vê, e só a própria pessoa pode confirmar.` };
    if (marcas['area'] === 'nao') trechos.push(tr('outra', `Então pode ser outra coisa: ${min(t.alt)}`.replace(/\.?$/, '.'), 'outra leitura da mesma carta, mostrada porque a primeira foi recusada', { porque: 'Você disse que a anterior não era isso', titulo: 'Outra leitura' }));
    else trechos.push(tr('area', area[G], REGRA, { porque: pq, titulo: 'Na sua situação' }));
    if (G === 'outro') mais.push(tr('area2', `${A.onde}, ${oNome(p.id)} pode ser ${como}.`, REGRA, { porque: pq }));
    trechos.push(tr('cuidado', `${G === 'contra' ? 'Nesta casa, o risco pesa mais: ' : 'O risco é '}${cuidado}.`, REGRA, { porque: pq, titulo: 'O cuidado' }));
    const dims: Record<'momento' | 'sentir' | 'busca', Trecho | null> = {
      momento: r.momento ? tr('momento', Cap(d.mo[r.momento]) + '.', REGRA, { porque: `Você contou que isso ${MOMENTOS[r.momento][1]}`, titulo: { comeco: 'No começo', meio: 'No meio do caminho', travado: 'Quando trava', fim: 'Perto do fim' }[r.momento] }) : null, sentir: r.sentir ? tr('sentir', Cap(d.se[r.sentir]) + '.', REGRA, { porque: `Você marcou ${SENTIRES[r.sentir][1]}`, titulo: `Sobre ${SENTIRES[r.sentir][1]}` }) : null, busca: r.busca ? tr('busca', Cap(d.bu[r.busca]) + '.', REGRA, { porque: `Você quer ${BUSCAS[r.busca][1]}`, titulo: `Para ${BUSCAS[r.busca][1]}` }) : null };
    const cheia = a.total <= 3 ? 3 : a.total <= 12 ? 1 : 0; DIM[G].filter((k) => dims[k]).forEach((k, i) => (i < cheia ? trechos : mais).push(dims[k]!));
    passo = tr('passo', Cap(fazer) + '.', 'passo pequeno e reversível, da base da carta para a área escolhida', { porque: pq, titulo: 'Um passo possível' });
  }
  const viz = x.casas && x.postas ? aoLado(x.casas, casa).map((k) => ({ k, q: x.postas!.find((y) => y.casa === k.id) })).filter((y) => y.q).map(({ k, q }) => ({ k, q: q!, g: dignidade(p.id, q!.id) })).filter((y) => y.g) : [];
  const vizinhas = viz.map(({ k, q, g }) => tr('viz' + k.id, `Ao lado está ${oNome(q.id)}. ${g === 'reforça' ? `Mesmo naipe: as duas cartas de ${NAIPES[naipe(p.id) as N4]} se reforçam.` : g === 'enfraquece' ? `${Cap(EL[naipe(p.id) as N4])} e ${EL[naipe(q.id) as N4]} se contrariam, e nenhuma das duas fala com força total.` : `${Cap(EL[naipe(p.id) as N4])} e ${EL[naipe(q.id) as N4]} convivem bem, sem uma apagar a outra.`}`, 'regra das vizinhas do Livro T: cartas ao lado reforçam ou enfraquecem conforme o naipe', { tipo: 'tradicao', fonte: 'book-t', casas: [casa.id, k.id] }));
  const livros: [string, string][] = [['Waite, 1910', p.inv ? t.wi : t.w], ['Mathers, 1888', p.inv ? d.liv.mi : d.liv.m]]; if (d.liv.t) livros.push(['Livro T, c. 1888', `${d.liv.t[0]}: ${d.liv.t[1]}`]); if (d.liv.c) livros.push(['Case, 1933', d.liv.c]); livros.push(['Bunning, 1995', d.liv.b]);
  return { pergunta: temRetrato(r) ? perguntaDaCasa(casa.papel, r) : null, essencia: d.ess, invertida: p.inv ? d.iv : null, trechos, mais, passo, vizinhas, livros: livros.map(([k, y]) => [k, y.replace(/\.$/, '')]), acordo: d.ac, simbolos: d.sim, eco: x.eco ?? null, outra: t.alt };
}

/** uma pergunta por casa: nasce do gesto mais forte da carta, lido no assunto contado; duas casas não repetem o mesmo gesto enquanto houver outro */
export function perguntasDaMesa(postas: NaMesa[], ordem: string[], r: Retrato | null | undefined, Q: Perguntas | null): Record<string, Trecho> {
  const o: Record<string, Trecho> = {}, usados = new Set<string>(); if (!temRetrato(r) || !Q) return o; const k = r.assunto && Q[r.area]?.[r.assunto] ? r.assunto : null, q = k ? Q[r.area][k] : null; if (!q) return o;
  for (const c of ordem) { const p = postas.find((x) => x.casa === c); if (!p) continue; const ex = BASE[p.id].ex, l = (Object.keys(ex) as Eixo[]).map((e) => ({ e, m: ex[e]! })).filter((x) => x.m[0] && q[x.e + (x.m[0] > 0 ? '+' : '-')]).sort((a, b) => Math.abs(b.m[0]) - Math.abs(a.m[0])); const x = l.find((y) => !usados.has(y.e + Math.sign(y.m[0]))); if (!x) continue; usados.add(x.e + Math.sign(x.m[0])); const s = x.m[0] > 0 ? '+' : '-';
    o[c] = { id: c + '.x.pergunta', campo: 'pergunta', titulo: 'A pergunta desta carta', texto: q[x.e + s], tipo: 'sugere', casas: [c], ancoras: [{ casa: c, onde: x.m[2] }], regra: `o gesto mais forte da carta (${EIXOS[x.e].nome}) escolhe a pergunta dentro do assunto que você contou`, fonte: 'inferência do jogo', porque: `Porque a imagem mostra ${x.m[1]}` }; }
  return o;
}

/** a pergunta que fecha a mesa: a maior diferença entre as cartas, lida no assunto contado; não repete pergunta já feita numa carta */
export function perguntaFinal(l: Leitura, feitas: Record<string, Trecho>, r: Retrato | null | undefined, Q: Perguntas | null): Frase | null {
  const p = l.pergunta, e = l.tensao?.eixo, q = temRetrato(r) && r.assunto && Q?.[r.area]?.[r.assunto]; if (!p || !e || !q) return p; const ja = new Set(Object.values(feitas).map((x) => x.texto)), x = [q[e + '+'], q[e + '-']].find((y) => y && !ja.has(y)); return x ? { ...p, texto: x, regra: `a maior diferença desta mesa (${EIXOS[e].nome}), lida no assunto que você contou` } : p;
}

/* ---------- a resposta da mesa inteira ---------- */
export interface Resposta { cruzamentos: Trecho[]; trouxe: string; partes: Trecho[]; passo: Trecho | null; reconhecidas: string[]; recusadas: string[] }
const ORDEM: Record<'centro' | 'contra' | 'ajuda' | 'direcao', Papel[]> = { centro: ['sit', 'eu', 'tema', 'vinc', 'resp', 'narra', 'area', 'tempo', 'inf', 'ent', 'base', 'pas', 'sig'], contra: ['obs', 'dese', 'inf', 'outro', 'ent'], ajuda: ['ori', 'rec', 'ideal', 'base'], direcao: ['des', 'prox', 'sint', 'resp', 'opB'] };
/** monta a resposta com as cartas da mesa; o que a pessoa recusou não entra, o que reconheceu vem primeiro */
export function responder(F: Record<string, Fundo>, m: { casas: Casa[]; postas: NaMesa[]; ler: string[] }, r: Retrato, l: Leitura | null, marcas: Record<string, Marca> = {}): Resposta | null {
  if (!temRetrato(r)) return null; const de = (id: string) => ({ k: m.casas.find((c) => c.id === id)!, p: m.postas.find((c) => c.casa === id)! }), ordem = [...new Set([...m.ler, ...m.casas.map((c) => c.id)])].map(de).filter((y) => y.k && y.p && F[y.p.id]); if (!ordem.length) return null;
  const val = (c: string, campo: string) => marcas[`${c}.${campo}`], usados = new Set<string>(), A = AREAS[r.area];
  const pega = (ps: Papel[], campo: string, reserva?: string | null) => { const nota = (y: (typeof ordem)[number]) => { const i = ps.indexOf(y.k.papel); return (i < 0 ? 20 : i) - (val(y.k.id, campo) === 'sim' ? 4 : 0) - (reserva === y.k.id ? 9 : 0); }; const l = ordem.filter((y) => !usados.has(y.k.id) && val(y.k.id, campo) !== 'nao' && y.k.papel !== 'sig').sort((a, b) => nota(a) - nota(b)); const e = l[0]; if (!e || (nota(e) >= 16 && m.casas.length > 3 && !reserva)) return null; usados.add(e.k.id); return e; };
  const tr = (campo: string, titulo: string, texto: string, casa: string, regra: string): Trecho => ({ id: 'resp.' + campo, campo, titulo, texto, tipo: 'sugere', casas: [casa], ancoras: naImagem(de(casa).p.id, casa, texto), regra, fonte: 'inferência do jogo' });
  const nm = (y: (typeof ordem)[number]) => `${Cap(oNome(y.p.id))}${m.casas.length > 1 ? `, ${com('em', 'a casa')} “${y.k.nome}”,` : ''}`, partes: Trecho[] = [], ar = (y: (typeof ordem)[number]) => F[y.p.id].ar[r.area];
  const so = m.casas.filter((c) => c.papel !== 'sig').length === 1; const centro = pega(ORDEM.centro, 'area'); if (centro) partes.push(tr('centro', 'O centro', `${nm(centro)} mostra ${ar(centro)[0]}.`, centro.k.id, 'carta da situação, lida na área que você contou'));
  if (so && centro) usados.clear(); const contra = pega(ORDEM.contra, 'cuidado', l?.tensao && !so ? (usados.has(l.tensao.a) ? l.tensao.b : l.tensao.a) : null); if (contra) partes.push(tr('contra', 'O que complica', `${so ? 'A mesma carta avisa' : nm(contra) + ' avisa'}: o risco é ${ar(contra)[1]}.`, contra.k.id, so ? 'o cuidado da mesma carta' : l?.tensao && [l.tensao.a, l.tensao.b].includes(contra.k.id) ? 'carta que mais contraria a primeira nesta mesa' : 'carta do obstáculo ou a mais próxima dessa função'));
  if (so) usados.clear(); const ajuda = pega(ORDEM.ajuda, 'busca'); const b = r.busca ?? 'entender'; if (ajuda) partes.push(tr('ajuda', `Para ${BUSCAS[b][1]}`, `${so ? '' : nm(ajuda) + ' sugere: '}${so ? Cap(F[ajuda.p.id].bu[b]) : F[ajuda.p.id].bu[b]}.`, ajuda.k.id, 'carta de orientação ou recurso, lida pelo que você busca'));
  const dir = so ? null : pega(ORDEM.direcao, 'area'); if (dir) { const tende = ['des', 'prox', 'sint'].includes(dir.k.papel); partes.push(tr('direcao', tende ? 'Para onde tende' : 'O que ainda conta', `${nm(dir)} ${tende ? 'aponta para' : 'lembra'} ${ar(dir)[0]}.${tende ? ' É uma tendência da imagem, não uma previsão.' : ''}`, dir.k.id, 'carta do desfecho ou do que se aproxima')); }
  const dono = [ajuda, dir, centro, contra].find((y) => y && val(y.k.id, 'passo') !== 'nao'); const passo = dono ? { ...tr('passo', 'Um passo possível', Cap(ar(dono)[2]) + '.', dono.k.id, `passo ${/^a /.test(oNome(dono.p.id)) ? 'da' : 'do'} ${nome(dono.p.id)} para ${A.rot.toLowerCase()}`), porque: `Vem ${/^a /.test(oNome(dono.p.id)) ? 'da carta' : 'da carta'} ${nome(dono.p.id)}` } : null;
  const lista = (v: Marca) => [...new Set(Object.entries(marcas).filter(([, x]) => x === v).map(([k]) => k.split('.')[0]))].filter((c) => m.postas.some((p) => p.casa === c)); return { cruzamentos: cruzar(ordem, r, l, lista('nao')), trouxe: devolve(r), partes, passo, reconhecidas: lista('sim'), recusadas: lista('nao') };
}
