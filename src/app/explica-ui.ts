// A explicação completa de uma carta, a resposta da mesa e o passo combinado.
import { redeVisual } from './rede-ui';
import { h, icone, bt, dialogo, url } from './dom'; import * as G from './guarda'; import * as S from '../jogo/sessao'; import type { App } from './app'; import { fundo } from './fundo';
import { explicar, perguntaFinal, perguntasDaMesa, responder, type Explicacao, type Resposta, type Trecho } from '../leitura/explica'; import { nome } from '../leitura/nomes'; import { BUSCAS, temRetrato } from '../leitura/retrato'; import { origem, frase } from './leitura-ui';
const chave = (s: S.Sessao, t: Trecho) => `${s.etapa}:${t.casas[0]}.${t.campo}`;
/** as marcas desta etapa, sem o prefixo da etapa */
export const marcasDa = (s: S.Sessao) => Object.fromEntries(Object.entries(s.marcas ?? {}).filter(([k]) => k.startsWith(s.etapa + ':')).map(([k, v]) => [k.slice(k.indexOf(':') + 1), v]));
export function explicacao(a: App, casa: string): (Explicacao & { pergunta2: Trecho | null }) | null {
  const s = a.s, m = s && S.mesaAtual(s), d = fundo(); if (!s || !m || !d) return null; const k = m.casas.find((x) => x.id === casa), p = m.postas.find((x) => x.casa === casa); if (!k || !p || !d.F[p.id]) return null; const ordem = S.ordemDeAbrir(m), ab = s.abertas[s.etapa] ?? [], mk = marcasDa(s), da = Object.fromEntries(Object.entries(mk).filter(([x]) => x.startsWith(casa + '.')).map(([x, v]) => [x.slice(casa.length + 1), v]));
  return { ...explicar(d.F[p.id], { casa: k, posta: p, ordem: ordem.indexOf(casa), total: m.casas.length }, s.retrato, { casas: m.casas, postas: m.postas.filter((x) => ab.includes(x.casa)), eco: d.ecos[p.id] ?? null, marcas: da }), pergunta2: perguntasDaMesa(m.postas, ordem, s.retrato, d.Q)[casa] ?? null };
}
// Uma recusa pode mudar o par associado ao mesmo número de comparação.
function aplicarMarcas(a: App, marcas: S.Sessao['marcas']) {
  a.por({ ...a.s!, marcas });
  if (a.acesa?.startsWith('resp.')) a.soltar();
  else a.render();
}
/** um trecho pessoal: texto, por que está ali, e o direito de dizer “não é isso” */
export function trecho(a: App, t: Trecho, reage = true) {
  const s = a.s!, m = S.mesaAtual(s)!, k = chave(s, t), v = s.marcas?.[k]; const marca = (x: 'sim' | 'nao') => { const n = { ...(a.s!.marcas ?? {}) }; if (n[k] === x) delete n[k]; else n[k] = x; aplicarMarcas(a, n); };
  const sel = (x: 'sim' | 'nao', r: string, i: string) => h('button', { type: 'button', class: 'voto', 'aria-pressed': v === x ? 'true' : 'false', 'aria-label': r, title: r, 'data-k': k + x, onclick: () => marca(x) }, icone(i));
  return h('div', { class: 'trecho' + (a.acesa === t.id ? ' acesa' : ''), 'data-voto': v ?? '', 'data-le': t.id, 'data-onde': t.ancoras[0]?.onde ?? '' }, t.titulo ? h('h3', null, t.titulo) : null, h('p', null, h('button', { type: 'button', class: 'tx', 'data-frase': t.id, title: t.ancoras.length ? 'Ver na carta' : 'Ver a carta', onclick: () => void a.acender(t) }, t.texto)), h('div', { class: 'motivo' }, t.porque ? h('span', null, t.porque) : h('span'), h('span', { class: 'votos' }, reage ? [sel('sim', 'Faz sentido', 'certo'), sel('nao', 'Não é isso', 'fecha')] : null, h('button', { type: 'button', class: 'voto', 'aria-label': 'De onde veio isso?', title: 'De onde veio isso?', onclick: () => origem(t, m) }, icone('fonte')))));
}
export const curto = (a: App, casa: string) => { const e = explicacao(a, casa); return e ? [h('p', { class: 'essencia' }, (e.essencia.match(/[^.?!]+[.?!]+/g) ?? [e.essencia]).slice(0, 2).join('').trim()), e.trechos[0] ? h('div', { class: 'pessoal' }, trecho(a, { ...e.trechos[0], titulo: undefined })) : null] : null; };
/** a pergunta que fica com a pessoa no fim da mesa */
export const final = (a: App) => { const l = a.leitura(), m = a.s && S.mesaAtual(a.s), d = fundo(); return l && m ? perguntaFinal(l, d ? perguntasDaMesa(m.postas, S.ordemDeAbrir(m), a.s!.retrato, d.Q) : {}, a.s!.retrato, d?.Q ?? null) : null; };
/** a explicação inteira, em seções na ordem do método */
export function inteira(a: App, casa: string, nesta: HTMLElement[]): (HTMLElement | null)[] {
  const s = a.s!, m = S.mesaAtual(s)!, p = m.postas.find((x) => x.casa === casa)!, e = explicacao(a, casa); if (!e) return [h('div', { class: 'frases' }, nesta), h('p', { class: 'nota', role: 'status' }, 'Carregando a explicação completa.')]; const ap = G.aparicoes(p.id, s.id), pess = temRetrato(s.retrato);
  return [h('section', { class: 'parte' }, h('h3', null, 'O que ela representa'), h('p', null, e.essencia), e.invertida ? h('p', { class: 'invertida' }, h('b', null, 'Invertida. '), e.invertida) : null),
    h('section', { class: 'parte' }, h('h3', null, 'Três lugares para olhar'), h('ul', { class: 'simbolos-luz' }, e.simbolos.map(([k, x], i) => { const id = `${casa}.sim${i}`; return h('li', { class: 'trecho', 'data-le': id, 'data-onde': k }, h('button', { type: 'button', class: 'frase c-ve', 'data-frase': id, 'aria-pressed': a.acesa === id ? 'true' : 'false', onclick: () => void a.acender({ id, texto: x, tipo: 've', casas: [casa], ancoras: [{ casa, onde: k }], regra: 'símbolo da gravura', fonte: 'inferência do jogo' }) }, icone('ve'), h('span', null, h('b', null, k[0].toUpperCase() + k.slice(1) + ': '), x))); }))),
    nesta.length ? h('section', { class: 'parte' }, h('h3', null, 'Nesta casa'), h('div', { class: 'frases' }, nesta)) : null,
    pess ? h('section', { class: 'parte pessoal' }, ...e.trechos.map((t) => trecho(a, t))) : bt('Contar a minha situação para ver a carta nela', () => a.contarDaMesa(), 'larga'),
    e.passo ? h('section', { class: 'parte passo' }, trecho(a, e.passo), s.passo ? null : bt('Combinar este passo', () => combinar(a, e.passo!.texto, casa))) : null,
    e.pergunta2 ? h('section', { class: 'parte', 'data-le': e.pergunta2.id, 'data-onde': e.pergunta2.ancoras[0]?.onde ?? '' }, h('h3', null, 'A pergunta desta carta'), h('p', { class: 'pergunta grande' }, h('button', { type: 'button', class: 'tx', 'data-frase': e.pergunta2.id, onclick: () => void a.acender(e.pergunta2!) }, e.pergunta2.texto)), h('p', { class: 'nota' }, e.pergunta2.porque + '.')) : null,
    h('label', { class: 'campo' }, h('span', null, e.pergunta2 ? 'Sua resposta' : 'Anotação sobre esta casa'), h('textarea', { rows: 2, value: s.notas[casa] ?? '', oninput: (x: Event) => a.por({ ...a.s!, notas: { ...a.s!.notas, [casa]: (x.target as HTMLTextAreaElement).value } }) })),
    h('details', null, h('summary', null, 'O que dizem os livros'), h('dl', { class: 'livros' }, e.livros.map(([k, x]) => [h('dt', null, k), h('dd', null, x[0].toUpperCase() + x.slice(1) + '.')])), h('p', null, h('b', null, 'Onde concordam. '), e.acordo)),
    e.eco ? h('details', null, h('summary', null, 'Um eco em outra cultura'), h('div', { class: 'eco' }, h('h4', null, e.eco.titulo), h('p', { class: 'sub' }, e.eco.cultura), h('p', null, e.eco.texto), h('p', null, e.eco.liga), h('p', { class: 'nota' }, 'É comparação, não origem da carta. ', h('a', { href: e.eco.url, target: '_blank', rel: 'noopener noreferrer' }, e.eco.fonte)))) : null,
    e.mais.length || e.vizinhas.length ? h('details', null, h('summary', null, 'Mais sobre você e esta carta'), e.vizinhas.map((t) => trecho(a, t, false)), e.mais.map((t) => trecho(a, t))) : null,
    h('details', null, h('summary', null, 'E se for outra coisa?'), h('p', null, e.outra[0].toUpperCase() + e.outra.slice(1).replace(/\.?$/, '.')), h('p', { class: 'nota' }, 'A mesma imagem admite as duas leituras. Você decide qual descreve melhor.')),
    h('details', { open: !!G.significado(p.id) }, h('summary', null, 'O que esta carta é para você'), ap.length ? h('p', { class: 'nota' }, `${nome(p.id)} já saiu em ${ap.length === 1 ? 'uma leitura guardada' : ap.length + ' leituras guardadas'}: ${ap.slice(0, 3).map((x) => `${new Date(x.quando).toLocaleDateString('pt-BR')}, casa “${x.casa}”`).join('; ')}. A repetição é do acaso; o que muda é o que você vê nela.`) : null, h('label', { class: 'campo' }, h('span', null, 'Seu significado'), h('textarea', { rows: 2, value: G.significado(p.id), oninput: (x: Event) => G.guardaSignificado(p.id, (x.target as HTMLTextAreaElement).value) }), h('small', null, 'Volta a aparecer sempre que esta carta sair.')))];
}
/* ---------- resposta da mesa ---------- */
/** a resposta entra no mesmo passo da luz que anda na mesa, e só na primeira vez que aparece */
const quando = new Map<string, number>(); const passada = (k: string) => { const n = performance.now(); if (!quando.has(k)) quando.set(k, n); return n - quando.get(k)!; };
export function resposta(a: App): Resposta | null { const s = a.s, m = s && S.mesaAtual(s), d = fundo(); return s && m && d && temRetrato(s.retrato) && s.fase === 'ler' ? responder(d.F, m, s.retrato, a.leitura(), marcasDa(s), d.Q) : null; }
/** Preserva a seção aberta ao acender um detalhe. Em mesas longas, só cria os controles quando abertos. */
function painel(a: App, titulo: string, itens: Trecho[], montar: () => HTMLElement[]) {
  const painel = h('details', { open: itens.some((t) => a.acesa === t.id) }, h('summary', null, titulo));
  const abrir = () => { if (painel.open && painel.childElementCount === 1) painel.append(...montar()); };
  painel.ontoggle = abrir;
  abrir();
  return painel;
}

export function blocoResposta(a: App): HTMLElement | null {
  const s = a.s!, r = resposta(a);
  if (!r) return null;
  const m = S.mesaAtual(s)!, nm = (c: string) => nome(m.postas.find((p) => p.casa === c)!.id);
  const ja = passada(s.id + ':' + s.etapa), novo = ja < 6000;
  const pares = r.cruzamentos.filter((t) => t.campo !== 'foco');
  const foco = r.cruzamentos.find((t) => t.campo === 'foco');
  const destaques = r.partes.map((item, i) => {
    const t = { ...item, id: 'destaque.' + item.id };
    const p = m.postas.find((x) => x.casa === t.casas[0])!;
    return h('button', {
      type: 'button', class: 'parte-r', style: '--i:' + i, 'data-frase': t.id, 'aria-pressed': a.acesa === t.id ? 'true' : 'false',
      onclick: () => void a.acender(t),
    }, h('img', { src: url(p.id), alt: '', class: p.inv ? 'inv' : '', width: 224, height: 384 }),
    h('span', null, h('b', null, (i ? '' : 'O centro · ') + t.titulo), h('span', null, t.texto), h('small', { class: 'sub' }, t.porque)));
  });
  const itens = r.evidencias.map((e) => [e.leitura, e.detalhe, ...e.fontes]);
  const rastros = r.evidencias.length ? painel(a, 'Casas, símbolos e fontes (' + itens.length + ')', itens.flat(), () => [
    h('p', { class: 'nota' }, 'Toque na gravura descrita para localizar o detalhe. Os livros registram sentidos históricos. A aplicação à sua história é uma sugestão do jogo.'),
    ...r.evidencias.map((e, i) => painel(a, e.leitura.titulo!, itens[i], () => [
      trecho(a, e.detalhe, false), trecho(a, { ...e.leitura, titulo: 'Nesta casa' }),
      ...e.fontes.map((t) => trecho(a, t, false)),
      h('p', { class: 'nota' }, h('b', null, 'Como o jogo leu a imagem. '), e.acordo),
      bt('Abrir a carta completa', () => void a.focarCasa(e.leitura.casas[0]), 'fio'),
    ])),
  ]) : null;
  const sugestao = (t: Trecho) => h('section', { class: 'frases sintese' },
    h('h3', null, t.titulo), frase(t, a.liga()), t.porque ? h('p', { class: 'nota' }, t.porque) : null);
  const restaurar = (c: string) => {
    const marcas = { ...a.s!.marcas };
    for (const k of Object.keys(marcas)) if (k.startsWith(s.etapa + ':' + c + '.') && marcas[k] === 'nao') delete marcas[k];
    aplicarMarcas(a, marcas);
  };
  return h('section', { class: 'para-voce' + (novo ? ' entra' : ''), style: novo ? '--ja:' + Math.round(ja) + 'ms' : '' },
    h('h2', null, 'Resposta para você'), h('p', { class: 'trouxe' }, r.trouxe),
    s.pergunta && s.guardaPergunta ? h('details', null, h('summary', null, 'Nas suas palavras'), h('p', { style: 'overflow-wrap:anywhere' }, s.pergunta)) : null,
    h('div', null, bt('Mudar o que contei', () => a.contarDaMesa(), 'fio', { 'data-k': 'mudar-contei' })),
    r.contexto ? h('section', { class: 'contexto-pessoal' }, trecho(a, r.contexto, false)) : null,
    r.hipotese ? sugestao(r.hipotese) : h('p', { role: 'status' }, 'Você deixou todas as casas de fora. A leitura fica em aberto.'),
    redeVisual(m, pares, a.acesa, (t) => void a.acender(t), (t) => trecho(a, t, false)),
    ...destaques,
    r.contraponto ? sugestao(r.contraponto) : null,
    foco ? trecho(a, foco, false) : null,
    rastros,
    r.passo ? h('div', { class: 'parte passo', style: '--i:' + r.partes.length }, trecho(a, r.passo),
      s.passo ? h('p', { class: 'c-contou combinado' }, icone('certo'), h('span', null, 'Combinado: ' + (s.passo.quando ? s.passo.quando + ', ' : '') + s.passo.texto))
        : bt('Combinar este passo', () => combinar(a, r.passo!.texto, r.passo!.casas[0]), 'cheio')) : null,
    r.reconhecidas.length ? h('p', { class: 'nota' }, 'Você se reconheceu em ' + r.reconhecidas.map(nm).join(', ') + '.') : null,
    r.recusadas.length ? h('details', null, h('summary', null, 'Casas que ficaram de fora (' + r.recusadas.length + ')'),
      h('p', { class: 'nota' }, 'Uma recusa retira a casa inteira da resposta pessoal. Reintegrar uma casa desfaz as recusas dela.'),
      ...r.recusadas.map((c) => bt('Reintegrar ' + nm(c), () => restaurar(c), 'fio')))
      : h('p', { class: 'nota' }, 'Use “Faz sentido” ou “Não é isso” nas casas para refazer a resposta com as mesmas cartas.'));
}
/* ---------- passo combinado ---------- */
export function combinar(a: App, texto: string, casa: string) {
  let t = texto.replace(/\.$/, ''), q = '', dias = 3; const seg = h('div', { class: 'seg' }, h('span', { class: 'rot' }, 'Voltar a isto'), h('div', null, ([[1, 'Amanhã'], [3, 'Em 3 dias'], [7, 'Em uma semana'], [0, 'Não lembrar']] as [number, string][]).map(([n, r]) => { const b = h('button', { type: 'button', 'aria-pressed': n === dias ? 'true' : 'false', onclick: () => { dias = n; seg.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); } }, r); return b; })));
  const d = dialogo('Combinar um passo', h('p', null, 'Escreva do seu jeito. Dizer quando e onde ajuda um plano a sair do papel.'), h('label', { class: 'campo' }, h('span', null, 'O que você vai fazer'), h('textarea', { rows: 3, value: t, oninput: (e: Event) => (t = (e.target as HTMLTextAreaElement).value) })), h('label', { class: 'campo' }, h('span', null, 'Quando ou onde'), h('input', { type: 'text', maxLength: 80, placeholder: 'Quinta, depois do almoço', oninput: (e: Event) => (q = (e.target as HTMLInputElement).value) })), seg, h('p', { class: 'nota' }, 'A mesa vai para o diário deste aparelho. O jogo não manda aviso: a pergunta aparece quando você abrir de novo.'),
    h('div', { class: 'acoes' }, bt('Combinar', () => { if (!t.trim()) return; const v = new Date(); v.setDate(v.getDate() + dias); v.setHours(0, 0, 0, 0); a.por({ ...a.s!, passo: { texto: t.trim(), quando: q.trim(), volta: dias ? v.toISOString() : null, casa } }); d.close(); a.guardarNoDiario('Combinado. A mesa ficou guardada no diário.'); a.render(); }, 'cheio'), bt('Agora não', () => d.close(), 'fio')));
}
export function comoFoi(a: App, r: G.Registro) {
  let nota = ''; const p = r.s.passo!; const fim = (estado: 'feito' | 'parte' | 'nao') => { G.fechaPasso(r.id, { estado, nota: nota.trim() }); d.close(); a.aviso(estado === 'nao' ? 'Anotado. O que atrapalhou também conta.' : 'Anotado no diário.'); a.render(); };
  const d = dialogo('Como foi?', h('p', null, `Em ${new Date(r.s.criada).toLocaleDateString('pt-BR')}, você combinou:`), h('blockquote', { class: 'c-contou' }, icone('contou'), h('span', null, `${p.quando ? p.quando + ', ' : ''}${p.texto}`)), h('label', { class: 'campo' }, h('span', null, 'O que você percebeu?'), h('textarea', { rows: 3, oninput: (e: Event) => (nota = (e.target as HTMLTextAreaElement).value) })), h('div', { class: 'acoes' }, bt('Fiz', () => fim('feito'), 'cheio'), bt('Fiz uma parte', () => fim('parte')), bt('Não fiz', () => fim('nao'))));
}
/* ---------- reflexão escrita ---------- */
export const PROMPTS: [string, string][] = [['sabia', 'O que nesta mesa você já sabia antes de abrir as cartas?'], ['contra', 'O que aqui não combina com a sua experiência?'], ['amigo', 'Se uma pessoa querida trouxesse esta mesma mesa, o que você diria a ela?']];
export const reflexao = (a: App) => h('div', { class: 'reflexao' }, PROMPTS.map(([k, t]) => h('label', { class: 'campo' }, h('span', null, t), h('textarea', { rows: 2, value: a.s!.reflexao?.[k] ?? '', oninput: (e: Event) => a.por({ ...a.s!, reflexao: { ...(a.s!.reflexao ?? {}), [k]: (e.target as HTMLTextAreaElement).value } }) }))));
/** a mesa inteira em texto simples, para guardar fora do jogo */
export function emTexto(a: App): string {
  const s = a.s!, m = S.mesaAtual(s)!, t = S.definicao(s), r = resposta(a);
  const l = [t.nome + ', ' + new Date(s.criada).toLocaleDateString('pt-BR'), ''];
  if (s.pergunta && s.guardaPergunta) l.push('Você escreveu: ' + s.pergunta, '');
  if (r) {
    l.push('RESPOSTA PARA VOCÊ', r.trouxe);
    for (const item of [r.hipotese, ...r.partes, r.contraponto, r.contexto, ...r.cruzamentos, r.passo])
      if (item) l.push(item.titulo + ' — ' + item.texto);
    if (!r.hipotese) l.push('A leitura ficou em aberto.');
    l.push('');
  }
  for (const c of S.ordemDeAbrir(m)) {
    const p = m.postas.find((x) => x.casa === c)!, k = m.casas.find((x) => x.id === c)!;
    const e = s.interpreta && !a.leitura()?.aberta && !r?.recusadas.includes(c) ? explicacao(a, c) : null;
    l.push(k.nome.toUpperCase() + ' — ' + nome(p.id) + (p.inv ? ' (invertida)' : ''));
    const ev = r?.evidencias.find((x) => x.leitura.casas[0] === c);
    if (ev) {
      l.push('Na imagem — ' + ev.detalhe.texto);
      if (!r!.partes.includes(ev.leitura)) l.push('Nesta casa — ' + ev.leitura.texto);
      l.push(...ev.fontes.map((f) => f.titulo + ' (paráfrase) — ' + f.texto));
    }
    if (e) {
      l.push(e.essencia, ...e.trechos.filter((x) => x.campo !== ev?.leitura.campo).map((x) => x.texto));
      if (e.pergunta2) l.push('Pergunta: ' + e.pergunta2.texto);
    }
    if (s.notas[c]) l.push('Você anotou: ' + s.notas[c]);
    l.push('');
  }
  const fim = r && !r.recusadas.length ? final(a) : null;
  if (fim) l.push('Para levar: ' + fim.texto, '');
  for (const [k, q] of PROMPTS) if (s.reflexao?.[k]) l.push(q, s.reflexao[k], ''); if (s.minha) l.push('Sua leitura: ' + s.minha, ''); if (s.passo) l.push(`Combinado: ${s.passo.quando ? s.passo.quando + ', ' : ''}${s.passo.texto}`, ''); l.push('Entrecartas. As cartas não preveem nada; ajudam a olhar.'); return l.join('\n');
}
export const chamaBusca = (b: keyof typeof BUSCAS) => BUSCAS[b][1];
