// Uma comparação por vez. A ordem e os pontos da imagem vêm da própria leitura.
import { resolver } from '../cartas/ancoras';
import type { Trecho } from '../leitura/explica';
import { nome } from '../leitura/nomes';
import type { Mesa } from '../tiragens/index';
import { bt, h, icone, url } from './dom';

const ultima = new WeakMap<Mesa, string>();
const chave = (t: Trecho) => JSON.stringify([t.casas, t.campo, t.titulo]);

function carta(m: Mesa, t: Trecho, casa: string, aberta: boolean) {
  const p = m.postas.find((x) => x.casa === casa)!;
  const posicao = m.casas.find((k) => k.id === casa)!.nome;
  const onde = t.ancoras.find((x) => x.casa === casa)?.onde;
  const ponto = aberta && onde ? resolver(p.id, onde) : null;
  // O círculo gira junto com a gravura, inclusive nas cartas invertidas.
  const face = h('span', { class: 'rede-face' + (p.inv ? ' inv' : '') },
    h('img', { src: url(p.id), width: 224, height: 384, alt: '' }),
    ponto?.exata ? h('span', { class: 'rede-ponto', 'aria-hidden': 'true',
      style: 'left:' + ponto.x * 100 + '%;top:' + ponto.y * 100 + '%' }) : null);
  const legenda = h('span', { class: 'rede-legenda' },
    h('b', null, nome(p.id)), p.inv ? h('small', null, 'Invertida') : null, h('span', null, posicao));
  return { face, legenda };
}

export function redeVisual(m: Mesa, pares: Trecho[], acesa: string | null,
  acender: (t: Trecho) => void, detalhe: (t: Trecho) => HTMLElement) {
  if (!pares.length) return null;
  const t = pares.find((x) => x.id === acesa) ?? pares.find((x) => chave(x) === ultima.get(m)) ?? pares[0];
  const aberta = acesa === t.id;
  const i = pares.indexOf(t);
  const mostrar = (x: Trecho) => { ultima.set(m, chave(x)); acender(x); };
  const navegar = (d: number) => bt(icone('volta'), () => mostrar(pares[(i + d + pares.length) % pares.length]),
    'quad' + (d > 0 ? ' vira' : ''), { 'data-k': 'rede-nav' + d, 'aria-label': d > 0 ? 'Próxima relação' : 'Relação anterior' });
  const tipos = [...new Set(pares.map((x) => x.campo))];
  const tipo = (campo: string) => campo === 'eco' ? 'Convergência' : campo === 'contraste' ? 'Contraste' : 'Relação';
  const grupos = tipos.length > 1 ? h('div', { class: 'rede-tipos', role: 'group', 'aria-label': 'Tipo de relação' },
    tipos.map((campo) => {
      const grupo = pares.filter((x) => x.campo === campo);
      return h('button', { type: 'button', 'data-k': 'rede-' + campo, 'aria-pressed': String(t.campo === campo),
        onclick: () => { if (campo !== t.campo) mostrar(grupo[0]); } }, tipo(campo) + ' (' + grupo.length + ')');
    })) : null;
  const [a, b] = t.casas.map((c) => carta(m, t, c, aberta));
  const par = h('button', { type: 'button', class: 'rede-par', 'data-k': 'rede-par',
    'aria-expanded': String(aberta), 'aria-controls': 'rede-detalhe', onclick: () => mostrar(t) },
    a.face, h('span', { class: 'rede-fio', 'aria-hidden': 'true' }, h('i'), h('i')), b.face,
    a.legenda, b.legenda,
    h('span', { class: 'rede-abrir' }, aberta ? 'Fechar comparação' : 'Ver na mesa e comparar', icone('dobra')));
  return h('section', { class: 'rede', 'data-tipo': t.campo, 'aria-label': 'Relações entre as cartas' },
    h('h3', null, 'Relações entre as cartas'),
    grupos,
    h('div', { class: 'rede-nav' }, pares.length > 1 ? navegar(-1) : null,
      h('span', { role: 'status', 'aria-atomic': 'true' },
        pares.length > 1 ? h('small', null, (i + 1) + ' de ' + pares.length) : null,
        tipos.length === 1 ? h('small', null, tipo(t.campo)) : null, h('b', null, t.titulo)),
      pares.length > 1 ? navegar(1) : null),
    par,
    h('div', { id: 'rede-detalhe', hidden: !aberta }, aberta ? detalhe({ ...t, titulo: undefined }) : null));
}
