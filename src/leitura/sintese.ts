// A mesa pessoal. As referências históricas aparecem ao lado da interpretação,
// nunca como prova de um acontecimento ou de um conselho dado pelo jogo.
import { lugarDe } from '../cartas/ancoras.ts';
import type { Casa, Papel, Relacao } from '../tiragens/tipos.ts';
import { comparar, funcao, sentido, type Posicao } from './cruzar.ts';
import type { Fundo, Marca, Perguntas, Trecho } from './explica.ts';
import { EIXOS } from './frases.ts';
import type { Leitura, NaMesa } from './motor.ts';
import { BASE, Cap, No, nome } from './nomes.ts';
import { AREAS, ASSUNTOS, BUSCAS, MOMENTOS, SENTIRES, NECESSIDADES, OBJETIVOS, VINCULOS, TEMPOS, EVENTOS, com,
  descreverMarco, devolve, situacao, temRetrato, type Retrato, type Area, type Marco, type Objetivo } from './retrato.ts';
import type { Eixo } from './tipos.ts';
import { limparPalavras } from './narrativa.ts';

export interface Evidencia {
  leitura: Trecho;
  detalhe: Trecho;
  fontes: Trecho[];
  acordo: string;
}
export interface Resposta {
  trouxe: string;
  hipotese: Trecho | null;
  contraponto: Trecho | null;
  contexto: Trecho | null;
  partes: Trecho[];
  cruzamentos: Trecho[];
  evidencias: Evidencia[];
  passo: Trecho | null;
  reconhecidas: string[];
  recusadas: string[];
}
type Mesa = { casas: Casa[]; postas: NaMesa[]; ler: string[]; relacoes?: Relacao[] };
type Perfil = Retrato & { area: Area };
const JOGO = 'inferência do jogo';
const titulo = ({ k, p }: Posicao) => k.nome + ' · ' + nome(p.id) + (p.inv ? ' (invertida)' : '');
const ligado = (a: Posicao, campo: string, titulo: string, texto: string, regra: string, porque?: string): Trecho => ({
  id: 'resp.' + campo + '.' + a.k.id, campo, titulo, texto, tipo: 'sugere', regra, porque,
  fonte: JOGO, casas: [a.k.id], ancoras: [],
});
const detalheDe = (a: Posicao, texto: string) => {
  const onde = lugarDe(a.p.id, texto);
  return onde ? [{ casa: a.k.id, onde }] : [];
};

// O papel da posição escolhe o recorte da base. Tempo e desfecho são cenários a examinar.
function naSituacao(a: Posicao, d: Fundo, r: Perfil): Trecho {
  const { k, p } = a, [como, cuidado] = d.ar[r.area], area = AREAS[r.area].rot.toLowerCase();
  const monta = (campo: string, texto: string, porque: string) => {
    const t = ligado(a, campo, titulo(a), texto, 'função da casa “' + k.nome + '” aplicada à base da carta. ' + porque, porque);
    t.ancoras = detalheDe(a, texto);
    return t;
  };
  if (k.papel === 'obs') return monta('cuidado', 'O risco a conferir é ' + cuidado + '.', 'Você escolheu ' + area);
  if (k.papel === 'outro') return monta('area', 'A imagem pode lembrar ' + d.pes + '. Só a outra pessoa pode dizer como se sente.', 'Você escolheu ' + area);
  if (r.busca && ['ori', 'rec', 'sint'].includes(k.papel))
    return monta('busca', Cap(d.bu[r.busca]) + '.', 'Você quer ' + BUSCAS[r.busca][1]);
  if (r.sentir && ['inf', 'dese'].includes(k.papel))
    return monta('sentir', Cap(d.se[r.sentir]) + '.', 'Você marcou ' + SENTIRES[r.sentir][1]);
  if (r.momento && ['base', 'tempo'].includes(k.papel))
    return monta('momento', Cap(d.mo[r.momento]) + '.', 'Você contou que isso ' + MOMENTOS[r.momento][1]);
  const abre: Partial<Record<Papel, string>> = {
    pas: 'Vale lembrar se já houve ', base: 'Por trás da situação pode haver ', rec: 'Um apoio possível seria reconhecer ',
    ori: 'Uma pista a examinar é ', des: 'Um cenário a testar na imaginação é ', prox: 'Uma possibilidade a considerar é ',
    ideal: 'Talvez o que você imagine seja ', dese: 'Vale perguntar se você espera ou teme ',
    opA: 'Neste caminho, imagine ', opB: 'Neste caminho, imagine ', vinc: 'Entre vocês, a imagem pode lembrar ',
    ent: 'O ambiente pode lembrar ', sint: 'As imagens convidam a pensar em ', inf: 'Uma influência possível é ',
  };
  return monta('area', (abre[k.papel] ?? 'A cena pode lembrar ') + como + '.', 'Você escolheu ' + area);
}

function documentar(a: Posicao, d: Fundo, r: Perfil, eixo: Eixo): Evidencia {
  const { k, p } = a, b = BASE[p.id], m = b.ex[eixo]!;
  const detalhe = ligado(a, 'detalhe', 'Na gravura', Cap(m[1]) + '.', 'detalhe visível usado para comparar ' + EIXOS[eixo].mede);
  detalhe.tipo = 've';
  detalhe.ancoras = [{ casa: k.id, onde: m[2] }];
  const fonte = (id: string, obra: string, sentido: string): Trecho => ({
    ...ligado(a, id, obra, Cap(sentido).replace(/\.?$/, '.'), 'paráfrase do registro para esta carta ' + (p.inv ? 'invertida' : 'direita')),
    tipo: 'tradicao', fonte: id,
  });
  const fontes = [fonte('waite-pkt', 'Waite, 1910', p.inv ? b.wi : b.w), fonte('mathers-1888', 'Mathers, 1888', p.inv ? d.liv.mi : d.liv.m)];
  const leitura = naSituacao(a, d, r);
  if (p.inv) {
    leitura.texto += ' Com a inversão, vale considerar outra possibilidade. ' + Cap(b.inv) + '.';
    leitura.regra += '. A inversão pode dificultar ou acentuar o gesto';
  }
  return { leitura, detalhe, fontes, acordo: d.ac };
}

// Sem deduzir intenções de terceiros. As duas leituras precisam poder perder para um fato.
const perguntas: Record<Eixo, [string, string]> = {
  gente: ['talvez faça diferença separar a sua parte da que precisa de companhia', 'Quando outra pessoa participou, o que mudou no resultado?'],
  maos: ['talvez o ponto seja escolher o que preservar e o que dividir', 'Na última vez que você abriu mão de algo, o que ficou mais fácil e o que ficou sem proteção?'],
  corpo: ['talvez o momento de agir importe tanto quanto a ação', 'Na última pausa, você obteve algo de que precisava ou apenas adiou o mesmo impasse?'],
  olhar: ['talvez uma impressão sua esteja pedindo uma segunda perspectiva', 'O que alguém que viu a mesma cena poderia descrever de outro jeito?'],
  peso: ['talvez uma parte da carga possa ser reduzida sem perder o que importa', 'Quando uma tarefa saiu da lista, houve alívio ou outra ocupou o lugar?'],
  chao: ['talvez haja uma diferença entre o apoio esperado e o que está disponível', 'Qual apoio funcionou na prática e qual ainda depende de uma confirmação?'],
  rumo: ['talvez a questão seja o que levar consigo se mudar de direção', 'O que já melhorou sem mudar de caminho e o que continuou igual mesmo depois de uma mudança?'],
  luz: ['talvez uma informação em aberto esteja pesando na sua avaliação', 'Que dado concreto faria você mudar de ideia? O que continuaria incerto mesmo assim?'],
};
// A cena dominante é a do par realmente selecionado, não a das duas primeiras
// cartas da mesa que por acaso tenham o mesmo eixo.
function panorama(pos: Posicao[], r: Perfil, eixo: Eixo, par?: Trecho): Trecho {
  const grupo = pos.filter(({ p }) => BASE[p.id].ex[eixo]);
  const medida = (a: Posicao) => BASE[a.p.id].ex[eixo]!;
  const e = EIXOS[eixo], mais = grupo.filter(a => medida(a)[0] > 0).length;
  const n = grupo.length, menos = n - mais;
  const nota = ({ k }: Posicao) => k.id === par?.casas[0] ? 0 : k.id === par?.casas[1] ? 1 : 2;
  const ordem = [...grupo].sort((a, b) => nota(a) - nota(b));
  const [primeira, outra] = ordem;
  const mostra = ({ k, p }: Posicao) => '“' + k.nome + '” (' + nome(p.id) + ') — ' + funcao(k, BASE[p.id].nucleo) + '.';
  const inicio = mostra(primeira) + (outra ? ' ' + mostra(outra) : '');
  const gesto = (a: Posicao) => sentido(eixo, medida(a));
  const contraste = outra && medida(primeira)[0] * medida(outra)[0] < 0;
  const ponte = outra ? contraste
    ? 'Uma imagem sugere ' + gesto(primeira) + ', a outra, ' + gesto(outra) + '.'
    : 'As duas imagens se encontram na ideia de ' + gesto(primeira) + '.'
    : No(primeira.p.id) + ', observe ' + medida(primeira)[1] + '.';
  const o = r.contexto?.objetivo;
  const alvo = o && Object.hasOwn(OBJETIVOS, o) ? 'Para ' + OBJETIVOS[o] : 'Ao pensar ' + com('em', situacao(r));
  const leitura = alvo + ', ' + perguntas[eixo][0] + '.';
  const distribuicao = menos && mais ? Cap(e.neg) + ' (' + menos + ') e ' + e.pos + ' (' + mais + ').'
    : 'Todas apontam na mesma direção nesse detalhe.';
  return {
    id: 'resp.hipotese', campo: 'hipotese', tipo: 'sugere', fonte: JOGO, titulo: 'Uma hipótese para conferir',
    texto: inicio + ' ' + ponte + ' ' + leitura, casas: ordem.map(({ k }) => k.id),
    ancoras: ordem.map(({ k, p }) => ({ casa: k.id, onde: BASE[p.id].ex[eixo]![2] })),
    regra: 'sentido central de cada carta na função da casa e comparação de ' + e.mede +
      '. A inversão muda o peso da comparação, sem trocar os lados da imagem',
    porque: n > 1 ? 'Em ' + n + ' de ' + pos.length + ' casas, comparamos ' + e.mede + '. ' + distribuicao : undefined,
  };
}
function outraLeitura(a: Posicao, eixo: Eixo, segunda: boolean): Trecho {
  const b = BASE[a.p.id];
  const texto = No(a.p.id) + ', ' + b.contra + '. ' + (segunda ? b.perg : perguntas[eixo][1]);
  const t = ligado(a, 'contraponto', 'O que pode contrariar a leitura', texto,
    'detalhe que admite mais de um sentido em “' + a.k.nome + '”, com uma pergunta para testar a hipótese');
  t.ancoras = detalheDe(a, b.contra);
  return t;
}

const valido = (m?: Marco) => m && Object.hasOwn(EVENTOS, m.evento) &&
  (!m.tempo || Object.hasOwn(TEMPOS, m.tempo)) && (!m.vinculo || Object.hasOwn(VINCULOS, m.vinculo)) ? m : undefined;
const fatosDe = (r: Perfil) => (Array.isArray(r.contexto?.fatos) ? r.contexto.fatos : [])
  .map(valido).filter((m): m is Marco => !!m).slice(0, 3);

// Uma condição observável em vez de deduzir uma resposta pela carta.
const condicao: Record<Eixo, string> = {
  gente: 'Se o próximo passo depender de outra pessoa, identifique o que precisa ser combinado. Se depender só de você, delimite a sua parte.',
  maos: 'Se abrir mão de algo comprometer um limite seu, nomeie esse limite. Se houver margem, identifique uma parte que poderia dividir.',
  corpo: 'Se uma pausa já trouxe informação nova, anote o que ainda vale esperar. Se a dúvida continua igual, imagine um teste que possa desfazer.',
  olhar: 'Se outra perspectiva mudar a sua leitura do episódio, anote o detalhe que faltava. Se nada mudar, procure o que você já percebeu por conta própria.',
  peso: 'Se reduzir uma tarefa aliviou a carga, identifique o que pôde ficar de fora. Se outra tomou seu lugar, veja quem definiu essa prioridade.',
  chao: 'Se já houve apoio concreto, lembre em que condições funcionou. Se houve apenas uma promessa, deixe em aberto o que depende dela.',
  rumo: 'Se a mesma dificuldade já apareceu em caminhos diferentes, procure o que se repetiu. Se ficou restrita a um deles, identifique o que mudou.',
  luz: 'Se houver um dado verificável, veja o que ele esclarece. Se houver apenas uma impressão, registre a dúvida que ainda precisa de resposta.',
};
const exercicio: Record<Objetivo, string> = {
  conversar: 'Esboce uma frase sobre o que aconteceu e uma pergunta que deixe espaço para a resposta.',
  entender: 'Separe em duas linhas o que observou e a explicação que imaginou. Que dado mudaria essa explicação?',
  decidir: 'Escolha um critério e compare as opções por ele. Marque o que ainda falta saber em cada uma.',
  mudar: 'Descreva uma mudança que possa desfazer e como perceberia se ela ajudou.',
  recomecar: 'Escolha uma parte pequena para retomar e anote o que faria de outro jeito desta vez.',
  reparar: 'Escreva, sem enviar, o que reconhece como sua parte e o que gostaria de perguntar à outra pessoa.',
  encerrar: 'Faça duas listas curtas com o que já ficou resolvido e o que ainda precisa de cuidado.',
  organizar: 'Desenhe um dia possível com espaço para um imprevisto. O que precisou mudar de horário?',
  dividir: 'Liste uma tarefa e as etapas que ela exige. Qual delas precisaria de um acordo com alguém?',
  trabalhar: 'Escolha uma habilidade e escreva um exemplo concreto de quando ela fez diferença no seu trabalho.',
  estudar: 'Tente explicar uma ideia sem consultar as notas e marque o primeiro ponto em que faltou clareza.',
  descansar: 'Marque no papel um intervalo possível e identifique o que costuma ocupar esse tempo.',
  poupar: 'Registre uma semana de gastos sem mudar nada. Que despesa foi diferente do que você imaginava?',
  limites: 'Ensaie uma frase com o que você pode oferecer e até onde consegue ir. Leia em voz alta e ajuste.',
};

/** Só usa as categorias e palavras que passaram pela revisão da pessoa. */
function conferirRelato(r: Perfil, ref: Trecho, eixo: Eixo): Trecho | null {
  const c = r.contexto;
  if (!c) return null;
  const fatos = fatosDe(r);
  const hipoteses = (Array.isArray(c.hipoteses) ? c.hipoteses : []).map(valido).filter((m): m is Marco => !!m).slice(0, 2);
  const temas = (Array.isArray(c.temas) ? c.temas : []).filter(t => t && Object.hasOwn(AREAS, t.area) &&
    (!t.assunto || Object.hasOwn(ASSUNTOS[t.area], t.assunto))).slice(0, 2);
  const necessidade = c.necessidade && Object.hasOwn(NECESSIDADES, c.necessidade) && NECESSIDADES[c.necessidade];
  const objetivo = c.objetivo && Object.hasOwn(OBJETIVOS, c.objetivo) && OBJETIVOS[c.objetivo];
  const detalhe = limparPalavras(c.detalhe), pergunta = limparPalavras(c.pergunta);
  const frases: string[] = [];
  const citar = (s: string) => '“' + s + '”' + (/[.!?]$/.test(s) ? '' : '.');
  if (detalhe) frases.push('Você destacou ' + citar(detalhe));
  if (pergunta && pergunta !== detalhe) frases.push('Sua pergunta é ' + citar(pergunta));
  if (fatos.length) frases.push('Você registrou ' + fatos.map(f => '“' + descreverMarco(f) + '”').join('; ') + ' como fato' + (fatos.length > 1 ? 's' : '') + '.');
  if (hipoteses.length) frases.push(hipoteses.map(f => '“' + descreverMarco(f) + '”').join('; ') + ' ficou' + (hipoteses.length > 1 ? 'ram' : '') + ' como hipótese' + (hipoteses.length > 1 ? 's' : '') + '. O que seria preciso observar para descartá-la' + (hipoteses.length > 1 ? 's' : '') + '?');
  if (necessidade && objetivo) frases.push('Como ' + objetivo + ' sem deixar de lado sua necessidade de ' + necessidade + '?');
  else if (necessidade) frases.push('Em que momento você percebeu que precisava de ' + necessidade + '?');
  else if (objetivo) frases.push('Que sinal pequeno indicaria progresso no objetivo de ' + objetivo + '?');
  if (temas.length) frases.push('O que muda quando você pensa ' + temas.map(t => com('em', situacao(t))).join(' e ') + ' junto com ' + situacao(r) + '?');
  if (c.vinculo && Object.hasOwn(VINCULOS, c.vinculo)) frases.push('No vínculo com ' + VINCULOS[c.vinculo] + ', que parte só a outra pessoa pode confirmar?');
  if (detalhe || pergunta || fatos.length) frases.push(condicao[eixo]);
  if (!frases.length) return null;
  return { id: 'resp.contexto', campo: 'contexto', titulo: 'Sua história nesta mesa', texto: frases.join(' '), casas: ref.casas.slice(0, 2),
    ancoras: ref.ancoras.filter(a => ref.casas.slice(0, 2).includes(a.casa)), tipo: 'sugere', fonte: JOGO,
    regra: 'relato confirmado na conversa, lido à luz de ' + EIXOS[eixo].nome + '. As cartas não confirmam fatos nem suposições' };
}

const papeis: Papel[][] = [
  ['sit', 'tema', 'eu', 'vinc', 'opA', 'pas', 'base'],
  ['obs', 'inf', 'outro', 'opB', 'ent', 'dese'],
  ['ori', 'rec', 'sint', 'des', 'prox', 'ideal', 'resp'],
];
const ordenar = (pos: Posicao[], pesos: Papel[]) => {
  const nota = ({ k }: Posicao) => pesos.includes(k.papel) ? pesos.indexOf(k.papel) : 100;
  return [...pos].sort((a, b) => nota(a) - nota(b));
};
export function responder(F: Record<string, Fundo>, m: Mesa, r: Retrato, l: Leitura | null,
                          marcas: Record<string, Marca> = {}, Q?: Perguntas): Resposta | null {
  if (!temRetrato(r) || !Object.hasOwn(AREAS, r.area) || l?.aberta || l?.semInterpretar) return null;
  const perfil: Perfil = { ...r, area: r.area };
  if (perfil.assunto && !Object.hasOwn(ASSUNTOS[perfil.area], perfil.assunto)) delete perfil.assunto;
  if (perfil.busca && !Object.hasOwn(BUSCAS, perfil.busca)) delete perfil.busca;
  if (perfil.sentir && !Object.hasOwn(SENTIRES, perfil.sentir)) delete perfil.sentir;
  if (perfil.momento && !Object.hasOwn(MOMENTOS, perfil.momento)) delete perfil.momento;
  const casas = new Map(m.casas.map((c) => [c.id, c])), postas = new Map(m.postas.map((p) => [p.casa, p]));
  const ordem: Posicao[] = [];
  for (const id of new Set([...m.ler, ...casas.keys()])) {
    const k = casas.get(id), p = postas.get(id);
    if (k && p && k.papel !== 'sig' && F[p.id] && BASE[p.id]) ordem.push({ k, p });
  }
  if (!ordem.length) return null;
  const marcadas = (v: Marca) => ordem.filter(({ k }) =>
    Object.entries(marcas).some(([id, marca]) => id.startsWith(k.id + '.') && marca === v)).map(({ k }) => k.id);
  const recusadas = marcadas('nao'), reconhecidas = marcadas('sim').filter((id) => !recusadas.includes(id));
  const pos = ordem.filter(({ k }) => !recusadas.includes(k.id));
  const base = { trouxe: devolve(perfil), reconhecidas, recusadas };
  if (!pos.length) return { ...base, partes: [], passo: null, cruzamentos: [], hipotese: null, contraponto: null, contexto: null, evidencias: [] };
  const rede = comparar(pos, perfil, l, m.relacoes);
  const eixoDe = (a: Posicao) => {
    const ex = BASE[a.p.id].ex;
    return rede.porCasa.get(a.k.id) ?? (Object.keys(ex) as Eixo[]).filter((e) => !l?.eixosRecusados?.includes(e))
      .sort((x, y) => Math.abs(ex[y]![0]) - Math.abs(ex[x]![0]))[0];
  };
  const principal = rede.principal ?? eixoDe(pos[0]);
  if (!principal || pos.some((a) => !eixoDe(a))) return null;
  const segunda = !!l?.sintese.some((f) => f.tipo === 'contou') || (!!l?.tentativas && ordem.length === 1);
  const alternativa = segunda ? l?.sintese.find((f) => f.tipo === 'sugere' && f.casas.every((id) => !recusadas.includes(id))) : undefined;
  const hipotese: Trecho = alternativa
    ? { ...alternativa, id: 'resp.hipotese', campo: 'hipotese', titulo: 'Outra leitura da mesa' }
    : panorama(pos, perfil, principal, rede.trechos[0]);
  const evidencias = pos.map((a) => documentar(a, F[a.p.id], perfil, eixoDe(a)));
  if (segunda && ordem.length === 1) {
    const a = ordem[0];
    evidencias[0].leitura = ligado(a, 'outra', titulo(a), BASE[a.p.id].perg, 'pergunta da carta após a recusa da leitura inicial');
  }
  const porCasa = new Map(evidencias.map((e) => [e.leitura.casas[0], e.leitura]));
  const destaques = new Set<string>(reconhecidas.slice(0, 3));
  for (const id of hipotese.casas.slice(0, 2)) if (porCasa.has(id)) destaques.add(id);
  const orientacao = ordenar(pos, ['ori', 'rec', 'sint', 'resp', 'des']).find(({ k }) =>
    ['ori', 'rec', 'sint', 'resp', 'des'].includes(k.papel) && !destaques.has(k.id));
  if (orientacao) destaques.add(orientacao.k.id);
  for (const lista of papeis) {
    const a = ordenar(pos, lista).find(({ k }) => lista.includes(k.papel) && !destaques.has(k.id));
    if (a) destaques.add(a.k.id);
  }
  for (const { k } of pos) destaques.add(k.id);
  const partes = [...destaques].slice(0, 3).map((id) => porCasa.get(id)!);
  const guia = ordenar(pos, ['ori', 'rec', 'sint', 'sit', 'eu', 'tema', 'vinc'])[0];
  const passo = ligado(guia, 'passo', 'Um passo possível', Cap(F[guia.p.id].ar[r.area][2]) + '.',
    'passo pequeno da base desta carta para a área escolhida', 'Vem de “' + guia.k.nome + '” · ' + nome(guia.p.id));
  const eixo = eixoDe(guia), medida = BASE[guia.p.id].ex[eixo]!;
  const pergunta = perfil.assunto && Q?.[perfil.area]?.[perfil.assunto]?.[eixo + (medida[0] > 0 ? '+' : '-')];
  if (pergunta) {
    passo.texto = 'Reserve cinco minutos para responder por escrito. ' + pergunta + ' Anote um fato que sustente sua resposta e uma dúvida que ainda ficou.';
    passo.porque = 'Em “' + guia.k.nome + '”, ' + medida[1] + '. A pergunta vem do assunto que você escolheu';
    passo.regra = 'o gesto em “' + guia.k.nome + '” escolhe uma pergunta sobre ' + situacao(perfil) + ' para um exercício de escrita';
    passo.ancoras = [{ casa: guia.k.id, onde: medida[2] }];
  } else passo.ancoras = detalheDe(guia, passo.texto);
  const pedido = limparPalavras(perfil.contexto?.pergunta), objetivoP = perfil.contexto?.objetivo;
  const meta = objetivoP && Object.hasOwn(OBJETIVOS, objetivoP) ? objetivoP : undefined;
  const fato = fatosDe(perfil)[0], detalhe = limparPalavras(perfil.contexto?.detalhe);
  if (pedido || meta || fato || detalhe) {
    const inicio = pedido ? '“' + pedido + '” ' : '';
    const referencia = fato ? 'Considere o registro “' + descreverMarco(fato) + '”. ' :
      detalhe ? 'Parta do detalhe que você destacou. ' : '';
    const acao = meta ? exercicio[meta] : 'Anote o que sustenta a sua resposta e qual fato faria você revê-la.';
    passo.texto = inicio + referencia + (pergunta ? pergunta + ' ' : meta ? '' : passo.texto + ' ') + acao;
    passo.regra += '. Exercício a partir do relato confirmado' + (meta ? ' para ' + OBJETIVOS[meta] : '');
    if (!pergunta && meta) {
      passo.porque = 'Em “' + guia.k.nome + '”, ' + medida[1] + '. Seu objetivo é ' + OBJETIVOS[meta];
      passo.ancoras = [{ casa: guia.k.id, onde: medida[2] }];
    }
  }
  const contra = ordenar(pos.filter(({ k }) => hipotese.casas.includes(k.id)), ['obs', 'inf', 'dese', 'ori', 'rec'])[0] ?? guia;
  return { ...base, partes, passo, evidencias, hipotese, contraponto: outraLeitura(contra, principal, segunda),
    contexto: conferirRelato(perfil, hipotese, principal), cruzamentos: rede.trechos };
}
