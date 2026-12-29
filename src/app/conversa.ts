// A conversa antes das cartas: uma pergunta por vez, toda ela opcional, para a explicação falar da situação da pessoa.
import { h, icone, bt } from './dom'; import type { App, No } from './app';
import { FOCOS, pistasDeFoco, type Foco, AREAS, ASSUNTOS, AVISOS, BUSCAS, MOMENTOS, SENTIRES, lerRelato, resumo, situacao, temRetrato, temaDe, type Area, type Aviso, type Busca, type Momento, type Retrato, type Sentir } from '../leitura/retrato';
import { carregarFundo } from './fundo';
export type Etapa = 'area' | 'relato' | 'confere' | 'assunto' | 'momento' | 'sentir' | 'busca' | 'cuidado';
export interface Conversa { etapa: Etapa; r: Retrato; relato: string; vi: string[]; aviso: Aviso | null; volta: 'escolha' | 'mesa'; pulou: Set<Etapa> }
export const conversaNova = (volta: Conversa['volta'] = 'escolha', r: Retrato = {}, relato = ''): Conversa => ({ etapa: 'area', r: { ...r }, relato, vi: [], aviso: null, volta, pulou: new Set() });
const TRILHA: [Etapa, keyof Retrato][] = [['area', 'area'], ['assunto', 'assunto'], ['momento', 'momento'], ['sentir', 'sentir'], ['busca', 'busca']];
export const acesas = (r: Retrato) => TRILHA.filter(([, k]) => r[k]).length;
const valor = (r: Retrato, k: keyof Retrato) => (k === 'area' ? r.area && AREAS[r.area].rot : k === 'assunto' ? r.area && r.assunto && ASSUNTOS[r.area][r.assunto][0] : k === 'momento' ? r.momento && MOMENTOS[r.momento][0] : k === 'sentir' ? r.sentir && SENTIRES[r.sentir][0] : r.busca && BUSCAS[r.busca][0]) || '';
const ROT: Record<string, string> = { area: 'Assunto', assunto: 'Mais de perto', momento: 'Em que pé está', sentir: 'O que pesa', busca: 'O que você quer' };

export function telaConversa(a: App): No {
  const c = (a.conversa ??= conversaNova()); void carregarFundo();
  const vai = (e: Etapa) => { c.etapa = e; a.palco?.velas?.(acesas(c.r)); a.render(true); }, falta = (): Etapa | null => TRILHA.find(([e, k]) => !c.r[k] && !c.pulou.has(e))?.[0] ?? null, segue = () => { const p = falta(); p ? vai(p) : pronto(); }, pronto = () => a.contei(c);
  const op = (k: string, t: string, on: boolean, f: () => void, sub?: string) => h('button', { type: 'button', class: 'resposta', 'aria-pressed': on ? 'true' : 'false', 'data-k': 'op' + k, onclick: () => { a.somToque(); f(); segue(); } }, h('b', null, t), sub ? h('small', null, sub) : null);
  const pula = (t: string) => bt(t, () => { const item = TRILHA.find(([e]) => e === c.etapa); if (item) delete c.r[item[1]]; c.pulou.add(c.etapa); segue(); }, 'fio');
  const trilha = () => { const f = TRILHA.filter(([, k]) => c.r[k]); return f.length ? h('ul', { class: 'trilha', 'aria-label': 'O que você já contou' }, f.map(([e, k]) => h('li', null, h('button', { type: 'button', class: 'dito', 'aria-label': `${ROT[k]}: ${valor(c.r, k)}. Trocar`, onclick: () => vai(e) }, icone('chama'), valor(c.r, k))))) : null; };
  const pe = () => h('div', { class: 'pe' }, c.volta === 'mesa' ? bt('Voltar à mesa sem mudar', () => { a.conversa = null; a.ir('mesa'); }, 'fio') : bt(temRetrato(c.r) ? 'Já basta, ver as tiragens' : 'Ir direto às cartas', pronto, 'fio'), h('p', { class: 'nota' }, 'Tudo aqui é opcional e fica só neste aparelho.'));
  const cab = (t: string) => a.cab(t, () => { const i = TRILHA.findIndex(([e]) => e === c.etapa); if (c.etapa === 'area') a.volta(); else if (i > 0) vai(TRILHA[i - 1][0]); else vai('area'); });
  const foco = () => {
    const pistas = pistasDeFoco(c.relato);
    return h('label', { class: 'campo' }, h('span', null, 'O que vale examinar? (opcional)'),
      pistas.length ? h('small', null, pistas.map(([k, x]) => '“' + x + '” → ' + FOCOS[k].toLowerCase()).join(' · ')) : null,
      h('select', { onchange: (e: Event) => {
        const v = (e.target as HTMLSelectElement).value as Foco | '';
        if (v) c.r.foco = v;
        else delete c.r.foco;
      } }, h('option', { value: '' }, 'Sem preferência'),
      Object.entries(FOCOS).map(([k, t]) => h('option', { value: k, selected: c.r.foco === k }, t))));
  };
  switch (c.etapa) {
    case 'area': return [cab('O que traz você aqui?'), c.r.area ? foco() : null, h('p', null, 'As cartas são as mesmas para todo mundo. A sua situação é que diz qual parte de cada uma interessa.'), h('div', { class: 'respostas dois' }, (Object.keys(AREAS) as Area[]).map((k) => op(k, AREAS[k].rot, c.r.area === k, () => { if (c.r.area !== k) delete c.r.assunto; c.pulou.delete('assunto'); c.r.area = k; }))),
      h('section', { class: 'conte' }, h('label', { class: 'campo' }, h('span', null, 'Ou conte com as suas palavras'), h('textarea', { rows: 3, maxLength: 600, value: c.relato, 'data-k': 'relato', placeholder: 'Por exemplo: tenho uma entrevista na quinta e estou com medo de travar.', oninput: (e: Event) => { c.relato = (e.target as HTMLTextAreaElement).value; } })), bt('Usar o que escrevi', () => { const l = lerRelato(c.relato); c.vi = l.vi; c.aviso = l.aviso; c.r = { ...l.retrato, ...(c.r.foco ? { foco: c.r.foco } : {}) }; c.pulou.clear(); vai(l.aviso && AVISOS[l.aviso].pede ? 'cuidado' : 'confere'); }, 'cheio')), pe()] as (HTMLElement | null)[];
    case 'cuidado': { const v = AVISOS[c.aviso!]; return [a.cab(v.titulo, () => vai('area')), h('p', { class: 'grande' }, v.texto), h('div', { class: 'acoes coluna' }, c.aviso === 'vida' ? h('a', { class: 'bt cheio', href: 'tel:188' }, 'Ligar para o 188') : h('a', { class: 'bt cheio', href: 'tel:180' }, 'Ligar para o 180'), h('a', { class: 'bt', href: c.aviso === 'vida' ? 'https://cvv.org.br/' : 'https://www.gov.br/mulheres/pt-br/canais_atendimento/ligue-180', target: '_blank', rel: 'noopener noreferrer' }, 'Abrir a página do serviço')), h('p', { class: 'nota' }, 'O jogo reconheceu algumas palavras no que você escreveu e pode ter entendido errado. Nada foi enviado a ninguém.'), h('div', { class: 'pe' }, bt('O jogo entendeu errado, seguir', () => { c.aviso = null; vai('confere'); }, 'fio'), bt('Voltar ao início', () => a.ir('inicio'), 'fio'))] as HTMLElement[]; }
    case 'confere': return [cab(temRetrato(c.r) ? 'Entendi assim' : 'Não reconheci o assunto'), h('p', { class: 'nota', style: 'overflow-wrap:anywhere' }, 'Você escreveu “' + c.relato + '”'), foco(), temRetrato(c.r) ? h('dl', { class: 'confere' }, TRILHA.filter(([, k]) => c.r[k]).map(([e, k]) => [h('dt', null, ROT[k]), h('dd', null, h('b', null, valor(c.r, k)), bt('Trocar', () => vai(e), 'fio', { 'aria-label': `Trocar ${ROT[k].toLowerCase()}` }))])) : h('p', null, 'Escolha na lista o que chega mais perto. O que você escreveu continua anotado ao lado da mesa.'), c.vi.length ? h('p', { class: 'nota' }, `Reconheci ${c.vi.map((x) => `“${x}”`).join(', ')}. O jogo procura palavras, não entende a frase inteira. Corrija o que estiver errado.`) : null, c.aviso ? h('div', { class: 'recado' }, h('b', null, AVISOS[c.aviso].titulo + '. '), AVISOS[c.aviso].texto) : null, h('div', { class: 'acoes coluna' }, bt(temRetrato(c.r) ? 'É isso' : 'Escolher o assunto', segue, 'cheio', { 'data-k': 'eisso' })), pe()] as (HTMLElement | null)[];
    case 'assunto': { const A = c.r.area!; return [cab('Mais de perto, o que é?'), trilha(), h('div', { class: 'respostas' }, Object.entries(ASSUNTOS[A]).map(([k, x]) => op(k, x[0], c.r.assunto === k, () => (c.r.assunto = k)))), pula('Não é nenhum destes'), pe()]; }
    case 'momento': return [cab('Em que pé isso está?'), trilha(), h('div', { class: 'respostas' }, (Object.keys(MOMENTOS) as Momento[]).map((k) => op(k, MOMENTOS[k][0], c.r.momento === k, () => (c.r.momento = k)))), pula('Pular esta'), pe()];
    case 'sentir': return [cab('O que pesa mais agora?'), trilha(), h('div', { class: 'respostas' }, (Object.keys(SENTIRES) as Sentir[]).map((k) => op(k, SENTIRES[k][0], c.r.sentir === k, () => (c.r.sentir = k)))), pula('Prefiro não dizer'), pe()];
    default: return [cab('O que você quer levar desta mesa?'), trilha(), foco(), h('div', { class: 'respostas' }, (Object.keys(BUSCAS) as Busca[]).map((k) => op(k, BUSCAS[k][0], c.r.busca === k, () => (c.r.busca = k)))), pula('Pular esta'), pe()];
  }
}
/** a linha que resume a situação, com atalho para mudar */
export function faixa(a: App, r: Retrato | null | undefined, mudar: () => void) { return temRetrato(r) ? h('div', { class: 'faixa' }, icone('contou'), h('span', null, h('b', null, situacao(r)[0].toUpperCase() + situacao(r).slice(1)), h('small', null, resumo(r).slice(2).join(', ').toLowerCase())), bt('Mudar', mudar, 'fio')) : null; }
export { temaDe };
