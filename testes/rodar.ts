// Percorre uma tiragem inteira com a fonte reproduzível dos testes.
import { cortar, inteiro, misturar } from '../src/jogo/sorteio.ts';
import { maco, macoDaEtapa, montar, totalDeEtapas, type Mesa, type Opcoes, type Tiragem } from '../src/tiragens/index.ts';
import { fonteFixa } from './fonte-fixa.ts';
const CORTE = [...'pceo'].flatMap((n) => [11, 12, 13, 14].map((i) => n + i));
export function rodar(t: Tiragem, semente: number, op: Partial<Opcoes> = {}) {
  const f = fonteFixa(semente), o: Opcoes = { inversoes: true, ...(t.significador === 'antes' || t.significador === 'depois' || t.significador === 'escolhida' ? { significador: t.id === 'papus-elaborado' ? 'm0' + (semente % 10) : CORTE[semente % 16] } : {}), ...op };
  const mesas: Mesa[] = []; let m = maco(t, o); m = cortar(misturar(m, o.inversoes, f), inteiro(m.length - 1, f) + 1);
  for (let e = 0; e < totalDeEtapas(t); e++) { if (e) { const r = macoDaEtapa(t, e, mesas[e - 1], o); m = r.mistura ? cortar(misturar(r.cartas, o.inversoes, f), inteiro(r.cartas.length - 1, f) + 1) : r.cartas; } mesas.push(montar(t, e, m, o, f)); }
  return { mesas, o };
}
