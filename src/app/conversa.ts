// A conversa antes das cartas: uma pergunta por vez, toda ela opcional, para a explicação falar da situação da pessoa.
import { h, icone, bt } from './dom'; import type { App, No } from './app';
import { FOCOS, pistasDeFoco, type Foco, AREAS, ASSUNTOS, AVISOS, BUSCAS, MOMENTOS, SENTIRES, lerRelato, resumo, situacao, temRetrato, temaDe, type Area, type Aviso, type Busca, type Momento, type Retrato, type Sentir } from '../leitura/retrato';
import { confirmar, revisar, descreverMarco, limparPalavras, EVENTOS, NECESSIDADES, OBJETIVOS, TEMPOS, VINCULOS,
  type Classe, type Narrativa, type Pista, type Revisao, type TemaNarrativo } from '../leitura/narrativa';
import { carregarFundo } from './fundo';
export type Etapa = 'area' | 'relato' | 'confere' | 'assunto' | 'momento' | 'sentir' | 'busca' | 'cuidado';
export interface Conversa {
  narrativa?: Narrativa; revisao?: Revisao; editou?: boolean; guardarTexto: boolean;
  etapa: Etapa; r: Retrato; relato: string; vi: string[]; aviso: Aviso | null; volta: 'escolha' | 'mesa'; pulou: Set<Etapa> }
export const conversaNova = (volta: Conversa['volta'] = 'escolha', r: Retrato = {}, relato = ''): Conversa => ({ etapa: 'area', r: { ...r }, guardarTexto: !!relato && !!r.area, relato, vi: [], aviso: null, volta, pulou: new Set() });
const TRILHA: [Etapa, keyof Retrato][] = [['area', 'area'], ['assunto', 'assunto'], ['momento', 'momento'], ['sentir', 'sentir'], ['busca', 'busca']];
export const acesas = (r: Retrato) => TRILHA.filter(([, k]) => r[k]).length;
const valor = (r: Retrato, k: keyof Retrato) => (k === 'area' ? r.area && AREAS[r.area].rot : k === 'assunto' ? r.area && r.assunto && ASSUNTOS[r.area][r.assunto][0] : k === 'momento' ? r.momento && MOMENTOS[r.momento][0] : k === 'sentir' ? r.sentir && SENTIRES[r.sentir][0] : r.busca && BUSCAS[r.busca][0]) || '';
const ROT: Record<string, string> = { area: 'Assunto', assunto: 'Mais de perto', momento: 'Em que pé está', sentir: 'O que pesa', busca: 'O que você quer' };

const rotuloTema = (t: TemaNarrativo) => t.assunto ? ASSUNTOS[t.area][t.assunto][0] : AREAS[t.area].rot;
const mesmoTema = (a: TemaNarrativo, b: TemaNarrativo) => a.area === b.area && a.assunto === b.assunto;
const aspa = (s: string) => '“' + (s.length > 128 ? s.slice(0, 125) + '…' : s) + '”';

function lista<K extends string>(nome: string, opcoes: Record<K, string>, atual: K | undefined,
  mudar: (v: K | undefined) => void, pistas: Pista<K>[] = [], vazio = 'Deixar de fora') {
  const chaves = [...new Set([...pistas.map(x => x.valor), ...Object.keys(opcoes) as K[]])];
  return h('label', { class: 'campo', style: 'min-width:0' },
    h('span', null, nome), pistas.map(x => x.trecho ? h('small', null, aspa(x.trecho) + ' → ' + opcoes[x.valor]) : null),
    h('select', { style: 'min-width:0', onchange: (e: Event) => mudar((e.target as HTMLSelectElement).value as K || undefined) },
      vazio ? h('option', { value: '' }, vazio) : null,
      chaves.map(k => h('option', { value: k, selected: k === atual }, opcoes[k]))));
}

function detalhesDoRelato(c: Conversa, render: () => void) {
  const n = c.narrativa!, r = c.revisao!;
  const classes: Record<Classe, string> = { fatos: 'Fato que relato', hipoteses: 'Hipótese ou dúvida', ignorar: 'Deixar de fora' };
  const trocaTema = (t: TemaNarrativo) => {
    const principal = { area: c.r.area!, assunto: c.r.assunto };
    n.temas = n.temas.map(p => mesmoTema(p.valor, t) ? { valor: principal } : p);
    r.temas = [principal, ...r.temas.filter(p => !mesmoTema(p, t))];
    c.r.area = t.area;
    c.r.assunto = t.assunto;
    render();
  };
  const outros = n.temas.filter(p => !c.r.area || !mesmoTema(p.valor, { area: c.r.area, assunto: c.r.assunto }));
  const campos = [
    lista('Do que preciso', NECESSIDADES, r.necessidade, v => r.necessidade = v, n.necessidades),
    lista('O que quero alcançar', OBJETIVOS, r.objetivo, v => r.objetivo = v, n.objetivos),
    lista('Quem tem mais relação com isso', VINCULOS, r.vinculo, v => r.vinculo = v, n.vinculos),
  ];
  // Só oferecer passagens realmente escritas, sem completar palavras ou guardar nada por conta própria.
  const frases = (c.relato.match(/[^.!?;\n]+[.!?;]?/gu) ?? []).map(limparPalavras).filter(Boolean);
  const pergunta = frases.find(f => f.endsWith('?'));
  const detalhe = frases.find(f => !f.endsWith('?') && /\b(?:meu problema|minha dificuldade|me preocupa|me incomoda|não consigo|preciso|quero|tenho medo)\b/iu.test(f));
  const palavra = (rot: string, chave: 'detalhe' | 'pergunta', exemplo: string) => {
    const sugestao = chave === 'pergunta' ? pergunta : detalhe;
    const entrada = h('textarea', { rows: 2, maxLength: 300, value: r[chave] ?? '', placeholder: exemplo,
      oninput: (e: Event) => { r[chave] = (e.target as HTMLTextAreaElement).value; } }) as HTMLTextAreaElement;
    return h('div', { class: 'pilha', style: 'min-width:0' }, h('label', { class: 'campo', style: 'min-width:0' }, h('span', null, rot), entrada),
      sugestao && !r[chave] ? h('div', { class: 'pilha' }, h('small', null, aspa(sugestao)), bt(chave === 'pergunta' ? 'Usar minha pergunta' : 'Usar este trecho', () => {
        r[chave] = sugestao; entrada.value = sugestao; entrada.focus();
      }, 'fio')) : null);
  };
  return h('section', { style: 'min-width:0;overflow-wrap:anywhere' },
    h('h2', null, 'O coração da sua história'),
    h('p', { class: 'nota' }, 'Opcional: use suas próprias palavras. Apenas estes dois campos, se preenchidos, ficam guardados junto às escolhas neste aparelho. Não precisa incluir nomes.'),
    palavra('O detalhe que não quero que a leitura ignore', 'detalhe', 'Ex.: Crio muito, mas quase nunca consigo viver do que faço.'),
    palavra('A pergunta que gostaria de levar às cartas', 'pergunta', 'Ex.: O que posso mudar sem abandonar o que valorizo?'),
    outros.length ? h('h2', null, 'O que mais entra na história?') : null,
    outros.map(({ valor: t, trecho }) => h('div', { class: 'acoes' },
      h('label', { style: 'display:flex;gap:.5rem;align-items:center;min-height:44px;flex:1 1 10rem' },
        h('input', { type: 'checkbox', checked: r.temas.some(p => mesmoTema(p, t)),
          onchange: (e: Event) => {
            r.temas = r.temas.filter(p => !mesmoTema(p, t));
            if ((e.target as HTMLInputElement).checked) r.temas.push(t);
          } }),
        h('span', null, rotuloTema(t), trecho ? h('small', null, aspa(trecho)) : null)),
      c.r.area ? bt('Pôr em primeiro', () => trocaTema(t), 'fio', { 'aria-label': 'Pôr em primeiro · ' + rotuloTema(t) }) : null)),
    r.marcos.length ? h('h2', null, 'O que aconteceu e o que é dúvida?') : null,
    r.marcos.length ? h('p', { class: 'nota' }, 'Veja até seis trechos. Toque no resumo de cada um para corrigir o momento ou o vínculo.') : null,
    r.marcos.map((m, i) => {
      const titulo = h('summary', null, descreverMarco(m.valor));
      const atualiza = () => { titulo.textContent = descreverMarco(m.valor); };
      return h('div', { class: 'pilha recado', style: 'min-width:0' },
        m.trecho ? h('small', null, aspa(m.trecho)) : null,
        h('details', null, titulo, h('div', { class: 'pilha' },
          lista('Acontecimento', EVENTOS, m.valor.evento, v => { if (v) m.valor.evento = v; atualiza(); }, [], ''),
          lista('Quando', TEMPOS, m.valor.tempo, v => { m.valor.tempo = v; atualiza(); }),
          lista('Quem aparece', VINCULOS, m.valor.vinculo, v => { m.valor.vinculo = v; atualiza(); }))),
        lista('Trecho ' + (i + 1), classes, m.classe, v => m.classe = v ?? 'ignorar', [], ''));
    }),
    n.necessidades.length || n.objetivos.length || n.vinculos.length || r.necessidade || r.objetivo || r.vinculo
      ? [h('h2', null, 'O que importa para você?'), ...campos]
      : h('details', null, h('summary', null, 'Indicar uma necessidade, meta ou vínculo'), h('div', { class: 'pilha' }, campos)));
}

export function telaConversa(a: App): No {
  const c = (a.conversa ??= conversaNova()); void carregarFundo();
  const vai = (e: Etapa) => { c.etapa = e; a.palco?.velas?.(acesas(c.r)); a.render(true); };
  const analisar = (anterior = false) => {
    if (c.editou) c.guardarTexto = false;
    anterior = !!c.r.area && (!c.editou || !c.relato.trim()) && (anterior || !c.relato.trim());
    const { retrato, vi, aviso, narrativa } = lerRelato(c.relato);
    c.vi = vi;
    c.aviso = aviso;
    c.narrativa = narrativa;
    c.revisao = revisar(narrativa, anterior ? c.r.contexto : undefined);
    if (anterior && c.r.contexto) narrativa.temas = c.r.contexto.temas.map(valor => ({ valor }));
    if (!anterior) c.r = { ...(!retrato.area && c.r.area ? { area: c.r.area, assunto: c.r.assunto } : {}), ...retrato, ...(c.r.foco ? { foco: c.r.foco } : {}) };
    c.editou = false;
    c.pulou.clear();
    vai(aviso && AVISOS[aviso].pede ? 'cuidado' : 'confere');
  };
  const pronto = () => {
    if (c.editou && c.relato.trim()) return analisar();
    if (c.revisao) return vai('confere');
    if (!c.guardarTexto) c.relato = '';
    c.vi = [];
    delete c.narrativa;
    a.contei(c);
  };
  const segue = () => {
    if (c.revisao) return vai('confere');
    const falta = TRILHA.find(([e, k]) => !c.r[k] && !c.pulou.has(e))?.[0];
    falta ? vai(falta) : pronto();
  };
  const confirma = (direto = false) => {
    if (!c.r.area) return vai('area');
    const contexto = confirmar(c.revisao!, c.r);
    if (contexto) c.r.contexto = contexto;
    else delete c.r.contexto;
    delete c.revisao;
    delete c.narrativa;
    direto ? pronto() : segue();
  };
  const op = (k: string, t: string, on: boolean, f: () => void, sub?: string) => h('button', { type: 'button', class: 'resposta', 'aria-pressed': on ? 'true' : 'false', 'data-k': 'op' + k, onclick: () => { a.somToque(); if (c.editou && c.relato.trim()) return analisar(); f(); segue(); } }, h('b', null, t), sub ? h('small', null, sub) : null);
  const pula = (t: string) => bt(t, () => { const item = TRILHA.find(([e]) => e === c.etapa); if (item) delete c.r[item[1]]; c.pulou.add(c.etapa); segue(); }, 'fio');
  const trilha = () => { const f = TRILHA.filter(([, k]) => c.r[k]); return f.length ? h('ul', { class: 'trilha', 'aria-label': 'O que você já contou' }, f.map(([e, k]) => h('li', null, h('button', { type: 'button', class: 'dito', 'aria-label': `${ROT[k]}: ${valor(c.r, k)}. Trocar`, onclick: () => vai(e) }, icone('chama'), valor(c.r, k))))) : null; };
  const pe = () => h('div', { class: 'pe' }, c.volta === 'mesa' ? bt('Voltar à mesa sem mudar', () => { a.conversa = null; a.ir('mesa'); }, 'fio') : bt(temRetrato(c.r) ? 'Já basta, ver as tiragens' : 'Ir direto às cartas', pronto, 'fio'), h('p', { class: 'nota' }, 'Tudo aqui é opcional e fica só neste aparelho.'));
  const cab = (t: string) => a.cab(t, () => { const i = TRILHA.findIndex(([e]) => e === c.etapa); if (c.editou && c.revisao) analisar(); else if (c.revisao && c.etapa !== 'confere') vai('confere'); else if (c.etapa === 'area') a.volta(); else if (i > 0) vai(TRILHA[i - 1][0]); else vai('area'); });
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
    case 'area': {
      const contagem = h('small', null, c.relato.length + ' / 6.000');
      return [cab('O que traz você aqui?'), c.r.area ? foco() : null,
        c.r.contexto && !c.revisao ? bt('Rever os detalhes da história', () => analisar(true)) : null,
        h('p', null, 'Escolha um assunto ou escreva abaixo. Sua história ajuda a orientar a leitura, sem mudar as cartas.'),
        h('div', { class: 'respostas dois' }, (Object.keys(AREAS) as Area[]).map((k) => op(k, AREAS[k].rot, c.r.area === k, () => {
          if (c.r.area !== k) { delete c.r.assunto; delete c.r.contexto; }
          c.pulou.delete('assunto');
          c.r.area = k;
        }))),
        h('section', { class: 'conte' }, h('label', { class: 'campo' }, h('span', null, 'Ou conte com as suas palavras'),
          h('small', null, 'Se quiser, inclua o que aconteceu, o que ainda é dúvida e o que você precisa. Pode omitir nomes.'),
          h('textarea', { rows: 4, maxLength: 6000, value: c.relato, 'data-k': 'relato', autocomplete: 'off', spellcheck: 'false', autocorrect: 'off',
            placeholder: 'Ontem conversei com minha chefe. Acho que vou mudar de equipe. Preciso de tempo para decidir.',
            oninput: (e: Event) => {
              c.relato = (e.target as HTMLTextAreaElement).value;
              c.editou = true;
              c.guardarTexto = false;
              contagem.textContent = c.relato.length + ' / 6.000';
            } }), contagem),
          bt('Usar o que escrevi', () => analisar(!!c.r.contexto), 'cheio')), pe()];
    }
    case 'cuidado': { const v = AVISOS[c.aviso!]; return [a.cab(v.titulo, () => { delete c.revisao; c.editou = true; vai('area'); }), h('p', { class: 'grande' }, v.texto), h('div', { class: 'acoes coluna' }, c.aviso === 'vida' ? h('a', { class: 'bt cheio', href: 'tel:188' }, 'Ligar para o 188') : h('a', { class: 'bt cheio', href: 'tel:180' }, 'Ligar para o 180'), h('a', { class: 'bt', href: c.aviso === 'vida' ? 'https://cvv.org.br/' : 'https://www.gov.br/mulheres/pt-br/canais_atendimento/ligue-180', target: '_blank', rel: 'noopener noreferrer' }, 'Abrir a página do serviço')), h('p', { class: 'nota' }, 'O jogo reconheceu algumas palavras no que você escreveu e pode ter entendido errado. Nada foi enviado a ninguém.'), h('div', { class: 'pe' }, bt('O jogo entendeu errado, seguir', () => { c.aviso = null; vai('confere'); }, 'fio'), bt('Voltar ao início', () => a.ir('inicio'), 'fio'))] as HTMLElement[]; }
    case 'confere': return [
      cab(temRetrato(c.r) ? 'É assim que você vê a situação?' : 'Qual é o assunto principal?'),
      c.aviso ? h('div', { class: 'recado' }, h('b', null, AVISOS[c.aviso].titulo + '. '), AVISOS[c.aviso].texto) : null,
      h('p', { class: 'nota' }, (c.vi.length ? 'Reconheci ' + c.vi.map(aspa).join(', ') + '. ' : '') +
        'O jogo procura palavras, não entende a frase inteira. Corrija ou retire o que não combinar.'),
      c.relato ? h('details', null, h('summary', null, 'Reler o que escrevi'), h('p', { style: 'overflow-wrap:anywhere;white-space:pre-wrap' }, c.relato),
        bt('Editar o relato', () => vai('area'), 'fio')) : null,
      temRetrato(c.r) ? h('dl', { class: 'confere' }, TRILHA.filter(([, k]) => c.r[k]).map(([e, k]) =>
        [h('dt', null, ROT[k]), h('dd', null, h('b', null, valor(c.r, k)), bt('Trocar', () => vai(e), 'fio', { 'aria-label': 'Trocar ' + ROT[k].toLowerCase() }))]))
        : h('p', null, 'Não encontrei um assunto claro. Escolha o mais próximo para usar os detalhes que você confirmar.'),
      detalhesDoRelato(c, () => vai('confere')), foco(),
      c.relato ? h('label', { class: 'recado', style: 'display:flex;align-items:center;gap:.7rem;min-height:44px' },
        h('input', { type: 'checkbox', checked: c.guardarTexto, 'data-k': 'guardar-relato',
          onchange: (e: Event) => c.guardarTexto = (e.target as HTMLInputElement).checked }),
        h('span', null, 'Manter também o texto na mesa', h('small', null,
          'Desmarcado, só suas escolhas ficam na leitura e nas versões deste aparelho.'))) : null,
      h('div', { class: 'acoes coluna' }, bt(temRetrato(c.r) ? 'Confirmar e continuar' : 'Escolher o assunto', () => confirma(), 'cheio', { 'data-k': 'eisso' }),
        c.r.area ? bt('Confirmar e pular as outras perguntas', () => confirma(true), 'fio') : null,
        bt('Descartar os detalhes', () => {
          delete c.r.contexto; delete c.revisao; delete c.narrativa;
          c.guardarTexto = false;
          c.relato = '';
          c.vi = [];
          segue();
        }, 'fio')),
      c.volta === 'mesa' ? pe() : null,
    ];
    case 'assunto': { const A = c.r.area!; return [cab('Mais de perto, o que é?'), trilha(), h('div', { class: 'respostas' }, Object.entries(ASSUNTOS[A]).map(([k, x]) => op(k, x[0], c.r.assunto === k, () => (c.r.assunto = k)))), pula('Não é nenhum destes'), pe()]; }
    case 'momento': return [cab('Em que pé isso está?'), trilha(), h('div', { class: 'respostas' }, (Object.keys(MOMENTOS) as Momento[]).map((k) => op(k, MOMENTOS[k][0], c.r.momento === k, () => (c.r.momento = k)))), pula('Pular esta'), pe()];
    case 'sentir': return [cab('O que pesa mais agora?'), trilha(), h('div', { class: 'respostas' }, (Object.keys(SENTIRES) as Sentir[]).map((k) => op(k, SENTIRES[k][0], c.r.sentir === k, () => (c.r.sentir = k)))), pula('Prefiro não dizer'), pe()];
    default: return [cab('O que você quer levar desta mesa?'), trilha(), foco(), h('div', { class: 'respostas' }, (Object.keys(BUSCAS) as Busca[]).map((k) => op(k, BUSCAS[k][0], c.r.busca === k, () => (c.r.busca = k)))), pula('Pular esta'), pe()];
  }
}
/** a linha que resume a situação, com atalho para mudar */
export function faixa(a: App, r: Retrato | null | undefined, mudar: () => void) { return temRetrato(r) ? h('div', { class: 'faixa' }, icone('contou'), h('span', null, h('b', null, situacao(r)[0].toUpperCase() + situacao(r).slice(1)), h('small', null, resumo(r).slice(2).join(', ').toLowerCase())), bt('Mudar', mudar, 'fio')) : null; }
export { temaDe };
