// Sessão: a máquina de estados de uma consulta. Tudo o que é acaso acontece aqui, uma vez, antes da animação.
// O palco só mostra; se ele falhar, for girado, pausado ou recarregado, a mesa é a mesma.
import { cortar, fonteDoSistema, misturar, type CartaNoMonte, type Fonte } from './sorteio.ts';
import { maco, macoDaEtapa, montar, tiragem as doCatalogo, totalDeEtapas, type Mesa, type Opcoes, type Tiragem } from '../tiragens/index.ts';
import type { Tema } from '../leitura/frases.ts'; import type { Retrato } from '../leitura/retrato.ts';

export type Modo = 'guiado' | 'livre' | 'dois' | 'estudo';
export type Fase = 'preparar' | 'embaralhar' | 'distribuir' | 'revelar' | 'ler' | 'fim';
export interface Versao { quando: string; recusas: string[]; resposta: 'primeira' | 'segunda' | null; contexto: string; tema?: Tema; retrato?: Retrato | null; passo?: Passo | null }
/** o que a pessoa decidiu fazer, com hora ou lugar, e quando quer voltar a isso */
export interface Passo { texto: string; quando: string; volta: string | null; casa?: string; estado?: 'feito' | 'parte' | 'nao'; nota?: string }
export interface Sessao {
  v: 1; id: string; criada: string; modo: Modo; tiragem: string; versaoTiragem: number; propria?: Tiragem; // propria: disposição pessoal ou reconstrução
  op: Opcoes; tema: Tema; pergunta: string; guardaPergunta: boolean; reservada: boolean; maneira: 'contemplativa' | 'analitica'; interpreta: boolean;
  fase: Fase; etapa: number; misturas: number; cortes: number; monte: CartaNoMonte[]; mesas: Mesa[]; abertas: string[][];
  leitura: { recusas: string[]; resposta: 'primeira' | 'segunda' | null; contexto: string }; versoes: Versao[]; minha: string; notas: Record<string, string>; parada?: boolean; manual?: boolean; dois?: 'lider' | 'passar' | 'consulente' | 'devolver';
  retrato?: Retrato | null; marcas?: Record<string, 'sim' | 'nao'>; reflexao?: Record<string, string>; passo?: Passo | null;
}
export const definicao = (s: Sessao): Tiragem => s.propria ?? doCatalogo(s.tiragem);
const novoId = () => { const a = new Uint32Array(2); globalThis.crypto.getRandomValues(a); return a[0].toString(36) + a[1].toString(36); };
export function abrirSessao(p: { modo: Modo; tiragem: string; propria?: Tiragem; op?: Partial<Opcoes>; tema?: Tema; pergunta?: string; guardaPergunta?: boolean; reservada?: boolean; maneira?: Sessao['maneira']; interpreta?: boolean; quando?: string; retrato?: Retrato | null }): Sessao {
  const t = p.propria ?? doCatalogo(p.tiragem);
  return { v: 1, id: novoId(), criada: p.quando ?? new Date().toISOString(), modo: p.modo, tiragem: t.id, versaoTiragem: t.versao, ...(p.propria ? { propria: p.propria } : {}), op: { inversoes: t.inversoes.padrao, ...p.op }, tema: p.tema ?? 'geral', pergunta: p.pergunta ?? '', guardaPergunta: p.guardaPergunta ?? true, reservada: p.reservada ?? false, maneira: p.maneira ?? 'analitica', interpreta: p.interpreta ?? true,
    fase: 'preparar', etapa: 0, misturas: 0, cortes: 0, monte: [], mesas: [], abertas: [], leitura: { recusas: [], resposta: null, contexto: '' }, versoes: [], minha: '', notas: {}, ...(p.retrato?.area ? { retrato: p.retrato } : {}) };
}
export const pedeSignificador = (t: Tiragem) => t.significador === 'antes' || t.significador === 'depois' || t.significador === 'escolhida';
export const mesaAtual = (s: Sessao): Mesa | undefined => s.mesas[s.etapa];
export const maiorTotal = (s: Sessao) => totalDeEtapas(definicao(s));
/** depois da primeira carta posta nesta etapa, o monte não é mais tocado */
export const podeMisturar = (s: Sessao) => (s.fase === 'preparar' || s.fase === 'embaralhar') && !s.mesas[s.etapa];

export function comecar(s: Sessao): Sessao { // recolhe o maço que o método usa, em ordem de fábrica
  if (s.fase !== 'preparar') return s; const t = definicao(s); if (pedeSignificador(t) && !s.op.significador) throw new Error('falta o Significador');
  const m = s.etapa === 0 ? { cartas: maco(t, s.op), mistura: true } : macoDaEtapa(t, s.etapa, s.mesas[s.etapa - 1], s.op);
  return { ...s, monte: m.cartas, misturas: 0, cortes: 0, fase: m.mistura ? 'embaralhar' : 'distribuir' };
}
export function embaralhar(s: Sessao, f: Fonte = fonteDoSistema): Sessao { if (s.fase !== 'embaralhar' || !podeMisturar(s)) return s; return { ...s, monte: misturar(s.monte, s.op.inversoes, f), misturas: s.misturas + 1, cortes: 0 }; }
export function cortarMonte(s: Sessao, n: number): Sessao { if (s.fase !== 'embaralhar' || !podeMisturar(s) || s.misturas < 1) return s; return { ...s, monte: cortar(s.monte, n), cortes: s.cortes + 1 }; }
export const prontoParaDistribuir = (s: Sessao) => s.fase === 'distribuir' || (s.fase === 'embaralhar' && s.misturas > 0);
/** fixa a mesa inteira. Chamar de novo não muda nada. */
export function distribuir(s: Sessao, extra: Partial<Opcoes> = {}, f: Fonte = fonteDoSistema): Sessao {
  if (s.mesas[s.etapa] || !prontoParaDistribuir(s)) return s; const op = { ...s.op, ...extra }, t = definicao(s), mesa = montar(t, s.etapa, s.monte, op, f), mesas = s.mesas.slice(); mesas[s.etapa] = mesa;
  const abertas = s.abertas.slice(); abertas[s.etapa] = mesa.casas.filter((k) => k.papel === 'sig' && (t.significador === 'antes' || t.significador === 'escolhida')).map((k) => k.id).concat(t.significador === 'escolhida' && t.significadorCasa ? [t.significadorCasa] : []);
  return { ...s, op, mesas, abertas, fase: 'revelar' };
}
export const ordemDeAbrir = (m: Mesa) => { const v = new Set<string>(), r: string[] = []; for (const c of [...m.ler, ...m.por]) if (!v.has(c)) { v.add(c); r.push(c); } return r; };
export const proximaCasa = (s: Sessao): string | null => { const m = mesaAtual(s); if (!m) return null; const a = new Set(s.abertas[s.etapa]); return ordemDeAbrir(m).find((c) => !a.has(c)) ?? null; };
export function abrir(s: Sessao, casa: string): Sessao { const m = mesaAtual(s); if (!m || (s.fase !== 'revelar' && s.fase !== 'ler') || !m.casas.some((k) => k.id === casa) || s.abertas[s.etapa].includes(casa)) return s; const abertas = s.abertas.slice(); abertas[s.etapa] = [...abertas[s.etapa], casa]; const tudo = abertas[s.etapa].length >= m.casas.length; return { ...s, abertas, fase: tudo ? 'ler' : 'revelar' }; }
export const abrirTudo = (s: Sessao) => { let r = s; for (let c = proximaCasa(r); c; c = proximaCasa(r)) r = abrir(r, c); return r; };
export const temProximaEtapa = (s: Sessao) => s.fase === 'ler' && !s.parada && s.etapa + 1 < maiorTotal(s);
export function proximaEtapa(s: Sessao): Sessao { if (!temProximaEtapa(s)) return s; return comecar({ ...s, etapa: s.etapa + 1, fase: 'preparar', leitura: { recusas: [], resposta: null, contexto: s.leitura.contexto } }); }
export const irParaEtapa = (s: Sessao, e: number): Sessao => (s.mesas[e] ? { ...s, etapa: e, fase: s.abertas[e].length >= s.mesas[e].casas.length ? 'ler' : 'revelar' } : s);

/** troca de hipótese ou de contexto: a leitura anterior fica guardada */
export function reler(s: Sessao, l: Partial<Sessao['leitura']>, quando = new Date().toISOString(), tema: Tema = s.tema): Sessao { return { ...s, tema, versoes: [...s.versoes, { quando, ...s.leitura, recusas: s.leitura.recusas.slice(), tema: s.tema, retrato: s.retrato ?? null, ...(s.passo ? { passo: { ...s.passo } } : {}) }], leitura: { ...s.leitura, ...l } }; }
/** a situação mudou ou foi contada agora: as cartas ficam, a versão anterior também */
export const contar = (s: Sessao, r: Retrato, tema: Tema, quando?: string): Sessao => {
  const mudou = JSON.stringify(s.retrato ?? {}) !== JSON.stringify(r);
  // Uma ação combinada para o contexto anterior continua nas versões, não na nova resposta.
  return { ...reler(s, mudou ? { recusas: [], resposta: null, contexto: '' } : {}, quando, tema), retrato: r, marcas: {}, ...(mudou ? { passo: null } : {}) };
};
export const encerrar = (s: Sessao): Sessao => ({ ...s, fase: 'fim' });

/** Cruz Celta de Waite: repetir com a décima carta como Significador, quando ela é dúbia ou figura da corte */
export const podeRepetirComDecima = (s: Sessao) => s.tiragem === 'cruz-celta-waite-1910' && s.fase === 'ler';
export function repetirComDecima(s: Sessao): Sessao { const d = s.mesas[0].postas.find((p) => p.casa === '10')!; return abrirSessao({ modo: s.modo, tiragem: s.tiragem, op: { inversoes: s.op.inversoes, significador: d.id }, tema: s.tema, pergunta: s.pergunta, guardaPergunta: s.guardaPergunta, reservada: s.reservada, maneira: s.maneira, interpreta: s.interpreta }); }

/** reconstrução de uma tiragem física: a pessoa diz que carta está em cada casa */
export function reconstruir(t: Tiragem, postas: { casa: string; id: string; inv: boolean }[], extra: Partial<Sessao> = {}): Sessao {
  if (new Set(postas.map((p) => p.id)).size !== postas.length && !['wirth', 'soma-sem-devolver', 'meg'].includes(t.processo)) throw new Error('a mesma carta aparece em duas casas'); const s = abrirSessao({ modo: 'estudo', tiragem: t.id, op: { inversoes: postas.some((p) => p.inv), significador: postas.find((p) => p.casa === t.significadorCasa)?.id } });
  const usadas = new Set(postas.map((p) => p.id)), mesa: Mesa = { etapa: 0, titulo: t.nome, casas: t.casas, postas, por: t.ordem.por, ler: t.ordem.ler, relacoes: t.relacoes, passos: [], avisos: [], ultima: true, resto: maco(t, { inversoes: false }).filter((k) => !usadas.has(k.id)) };
  return { ...s, ...extra, manual: true, mesas: [mesa], abertas: [t.casas.map((k) => k.id)], fase: 'ler' };
}
/** confere um registro lido do disco antes de confiar nele */
export function valida(x: unknown): x is Sessao { const s = x as Sessao; try { if (!s || s.v !== 1 || !Array.isArray(s.mesas) || !Array.isArray(s.abertas) || typeof s.etapa !== 'number') return false; definicao(s); for (const m of s.mesas) if (m && (!m.casas.length !== !m.postas.length || m.postas.some((p) => !/^[mpceo]\d\d$/.test(p.id) || !m.casas.some((k) => k.id === p.casa)))) return false; return true; } catch { return false; } }
