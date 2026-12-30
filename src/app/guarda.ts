// Tudo fica neste aparelho. Nada é enviado.
import { valida, type Passo, type Sessao } from '../jogo/sessao'; import { acrescentarRetorno, normalizarRetornos, type Retorno } from '../jogo/jornada'; import type { Tiragem } from '../tiragens';
const K = 'entrecartas.'; const le = <T>(k: string, d: T): T => { try { const v = localStorage.getItem(K + k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } }; const poe = (k: string, v: unknown) => { try { localStorage.setItem(K + k, JSON.stringify(v)); return true; } catch { return false; } };
export interface Ajustes { palco: 'auto' | '3d' | '2d'; qualidade: 'auto' | 'alta' | 'media' | 'economica'; movimento: 'sistema' | 'sim' | 'nao'; volume: number; mudo: boolean; texto: 1 | 1.2 | 1.45; contraste: boolean; animar: boolean; nomes: boolean }
export const PADRAO: Ajustes = { palco: 'auto', qualidade: 'auto', movimento: 'sistema', volume: 0.55, mudo: false, texto: 1, contraste: false, animar: true, nomes: true };
export const ajustes = (): Ajustes => ({ ...PADRAO, ...le('ajustes', {}) }); export const guardaAjustes = (a: Ajustes) => poe('ajustes', a);
export const mesaGuardada = (): Sessao | null => { const s = le<unknown>('mesa', null); return valida(s) ? s : null; }; export const guardaMesa = (s: Sessao | null) => (s ? poe('mesa', !s.guardaPergunta ? { ...s, pergunta: '' } : s) : (localStorage.removeItem(K + 'mesa'), true));
export interface Registro { id: string; quando: string; nome: string; s: Sessao; retornos?: Retorno[] }
export const diario = (): Registro[] => { const l = le<Registro[]>('diario', []); return Array.isArray(l) ? l.filter((r) => r && valida(r.s)).map(r=>({...r, ...(r.retornos ? { retornos: normalizarRetornos(r.retornos) } : {})})) : []; };
/** o registro do diário não precisa do resto do monte */
export function registrar(s: Sessao, nome: string) { const m = { ...s, pergunta: s.guardaPergunta ? s.pergunta : '', monte: [], mesas: s.mesas.map((x) => ({ ...x, resto: [], montes: undefined, retorno: undefined, passos: x.passos.map((p) => ({ texto: p.texto })) })) }; const anteriores = diario(), anterior = anteriores.find(r=>r.id===s.id), l = anteriores.filter((r) => r.id !== s.id); l.unshift({ id: s.id, quando: new Date().toISOString(), nome, s: m, ...(anterior?.retornos ? { retornos: anterior.retornos } : {}) }); return poe('diario', l); }
/** A linha do tempo pertence ao registro, não à tiragem nem ao motor de leitura. */
export function registrarRetorno(id: string, retorno: Retorno): boolean {
  const l = diario(), r = l.find(x=>x.id===id); if (!r) return false;
  const retornos = acrescentarRetorno(r.retornos, retorno); if (!retornos) return false;
  return poe('diario', l.map(x=>x.id===id ? {...x,retornos} : x));
}
export function apagarRetorno(id: string, retorno: string): boolean {
  return poe('diario', diario().map(r=>r.id===id ? {...r, retornos: normalizarRetornos(r.retornos).filter(x=>x.id!==retorno)} : r));
}
const troca = (id: string, f: (s: Sessao) => Sessao) => poe('diario', diario().map((r) => (r.id === id ? { ...r, s: f(r.s) } : r)));
/** passos combinados que já chegaram ao dia de voltar */
export const passosDeVolta = (hoje = new Date()): Registro[] => diario().filter((r) => r.s.passo && !r.s.passo.estado && r.s.passo.volta && r.s.passo.volta <= hoje.toISOString()); export const fechaPasso = (id: string, p: Partial<Passo>) => troca(id, (s) => ({ ...s, passo: { ...s.passo!, ...p } }));
/** em que leituras guardadas esta carta já saiu */
export const aparicoes = (id: string, fora?: string) => diario().filter((r) => r.id !== fora).flatMap((r) => r.s.mesas.flatMap((m) => m.postas.filter((p) => p.id === id).map((p) => ({ quando: r.s.criada, casa: m.casas.find((c) => c.id === p.casa)?.nome ?? '', nome: r.nome }))));
/** o que cada carta quer dizer para esta pessoa, escrito por ela */
export const significado = (id: string) => le<Record<string, string>>('significados', {})[id] ?? ''; export const guardaSignificado = (id: string, t: string) => { const m = le<Record<string, string>>('significados', {}); if (t.trim()) m[id] = t; else delete m[id]; return poe('significados', m); };
export const apagar = (id: string) => poe('diario', diario().filter((r) => r.id !== id)); export const apagarTudo = () => { for (const k of Object.keys(localStorage)) if (k.startsWith(K)) localStorage.removeItem(k); };
export const pessoais = () => le<Tiragem[]>('disposicoes', []); export const guardaPessoal = (t: Tiragem) => poe('disposicoes', [t, ...pessoais().filter((x) => x.id !== t.id)]); export const apagaPessoal = (id: string) => poe('disposicoes', pessoais().filter((x) => x.id !== id));
/** junta registros exportados aos que já existem, conferindo cada um; nunca sobrescreve um registro igual */
export function importar(x: unknown): number { const l = (x as { formato?: string; registros?: Registro[] }); if (l?.formato !== 'entrecartas-diario' || !Array.isArray(l.registros)) throw new Error('formato'); const ja = diario(), ids = new Set(ja.map((r) => r.id)); const novos = l.registros.filter((r) => r && typeof r.id === 'string' && typeof r.nome === 'string' && typeof r.quando === 'string' && !ids.has(r.id) && valida(r.s)).map(r=>({...r, ...(r.retornos ? {retornos:normalizarRetornos(r.retornos)} : {})})); if (novos.length && !poe('diario', [...novos, ...ja].sort((a, b) => (a.quando < b.quando ? 1 : -1)))) throw new Error('espaço'); return novos.length; }
/** teste da outra mesa: só a contagem, sem conteúdo */
export const placar = () => le<{ n: number; minha: number }>('outramesa', { n: 0, minha: 0 }); export const guardaPlacar = (p: { n: number; minha: number }) => poe('outramesa', p);
