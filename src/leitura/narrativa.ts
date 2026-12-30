// O rascunho só vive na conversa. O retrato recebe categorias revistas, nunca frases.
import type { Area, Retrato } from './retrato.ts';

export const NECESSIDADES = {
  apoio: 'apoio', descanso: 'descanso', tempo: 'tempo', espaco: 'espaço',
  clareza: 'clareza', respeito: 'respeito', seguranca: 'segurança', autonomia: 'autonomia',
  estabilidade: 'estabilidade', escuta: 'escuta', limites: 'limites', dinheiro: 'recursos financeiros',
};
export const OBJETIVOS = {
  conversar: 'preparar uma conversa', entender: 'entender o que aconteceu',
  decidir: 'tomar uma decisão', mudar: 'fazer uma mudança', recomecar: 'recomeçar',
  reparar: 'reparar um vínculo', encerrar: 'encerrar uma etapa', organizar: 'organizar a rotina',
  dividir: 'dividir responsabilidades', trabalhar: 'encontrar trabalho', estudar: 'avançar nos estudos',
  descansar: 'reservar tempo para descansar', poupar: 'guardar dinheiro', limites: 'estabelecer limites',
};
export const VINCULOS = {
  mae: 'mãe', pai: 'pai', pais: 'pais', filhos: 'filhos', irmaos: 'irmã ou irmão',
  avos: 'avó ou avô', familia: 'família', par: 'parceira ou parceiro', ex: 'ex-parceira ou ex-parceiro',
  amizade: 'amizade', chefia: 'chefia', equipe: 'equipe', sociedade: 'sócia ou sócio',
};
export const TEMPOS = {
  antes: 'antes', recente: 'há pouco tempo', ontem: 'ontem', hoje: 'hoje',
  agora: 'agora', depois: 'depois', amanha: 'amanhã', futuro: 'mais adiante', recorrente: 'com frequência',
};
export const EVENTOS = {
  conversa: 'conversa', silencio: 'falta de resposta', conflito: 'desentendimento',
  afastamento: 'afastamento', termino: 'fim de relação', reaproximacao: 'reaproximação',
  acordo: 'acordo', recusa: 'recusa', pedido: 'pedido de ajuda', cuidados: 'cuidado com alguém',
  proposta: 'proposta recebida', entrevista: 'entrevista', demissao: 'saída do emprego',
  mudanca: 'mudança', inicio: 'início de uma etapa', adiamento: 'adiamento', atraso: 'conta em atraso',
  prova: 'prova', perda: 'perda', sobrecarga: 'sobrecarga', desconfianca: 'quebra de confiança',
};
export type Necessidade = keyof typeof NECESSIDADES;
export type Objetivo = keyof typeof OBJETIVOS;
export type Vinculo = keyof typeof VINCULOS;
export type Tempo = keyof typeof TEMPOS;
export type Evento = keyof typeof EVENTOS;
export interface Marco { evento: Evento; tempo?: Tempo; vinculo?: Vinculo }
export interface TemaNarrativo { area: Area; assunto?: string }
export interface ContextoNarrativo {
  temas: TemaNarrativo[];
  /** Palavras escolhidas expressamente pela pessoa para manter nesta leitura local. */
  detalhe?: string;
  pergunta?: string;
  necessidade?: Necessidade;
  objetivo?: Objetivo;
  vinculo?: Vinculo;
  fatos: Marco[];
  hipoteses: Marco[];
}
export const descreverMarco = (m: Marco): string => [EVENTOS[m.evento], m.vinculo && VINCULOS[m.vinculo], m.tempo && TEMPOS[m.tempo]].filter(Boolean).join(' · ');

export interface Pista<T> { valor: T; trecho?: string }
export type Classe = 'fatos' | 'hipoteses' | 'ignorar';
export interface Narrativa {
  temas: Pista<TemaNarrativo>[];
  necessidades: Pista<Necessidade>[];
  objetivos: Pista<Objetivo>[];
  vinculos: Pista<Vinculo>[];
  marcos: (Pista<Marco> & { classe: Classe })[];
}

type Regras<K extends string> = Record<K, RegExp>;
const necessidades: Regras<Necessidade> = {
  apoio: /\b(ajuda|apoio|acolhimento|companhia|colaboracao)\b/,
  descanso: /\b(descansar|descanso|pausa|folga|dormir|respirar)\b/,
  tempo: /\btempo\b/, espaco: /\b(espaco|privacidade)\b/,
  clareza: /\b(clareza|respostas?|explicacao|certeza)\b/,
  respeito: /\b(respeito|ser respeitad[oa]|reconhecimento)\b/,
  seguranca: /\b(seguranca|protecao)\b/, autonomia: /\b(autonomia|liberdade|independencia)\b/,
  estabilidade: /\b(estabilidade|previsibilidade)\b/, escuta: /\b(escuta|ser ouvid[oa]|ser escutad[oa]|me escute|me ouca)\b/,
  limites: /\blimites?\b/, dinheiro: /\b(dinheiro|renda|recursos)\b/,
};
const objetivos: Regras<Objetivo> = {
  conversar: /\b(conversar|falar|dialogar|ter uma conversa|pedir desculpas|contar para)\b/,
  entender: /\b(entender|compreender|esclarecer)\b/, decidir: /\b(escolher|decidir|tomar uma decisao)\b/,
  mudar: /\b(mudar|trocar)\b/, recomecar: /\b(recomecar|comecar de novo|tentar de novo)\b/,
  reparar: /\b(fazer as pazes|me reconciliar|voltar a falar|reconstruir a confianca|me reaproximar)\b/,
  encerrar: /\b(encerrar|terminar o namoro|me separar|seguir em frente|fechar o ciclo)\b/,
  organizar: /\b(organizar|reorganizar|equilibrar) (minha |a |meu |o )?(rotina|tempo|horarios|semana)\b/,
  dividir: /\b(dividir|repartir|compartilhar) (as? |os? )?(tarefas|carga|cuidados?|responsabilidades|trabalho)\b/,
  trabalhar: /\b(arrumar|achar|encontrar|conseguir|procurar) (um |uma )?(novo |nova )?(emprego|trabalho|vaga)\b/,
  estudar: /\b(estudar|concluir (o |a )?(curso|faculdade)|passar n[ao] (prova|concurso))\b/,
  descansar: /\b(descansar|tirar uma folga|dormir melhor)\b/, poupar: /\b(poupar|economizar|guardar dinheiro)\b/,
  limites: /\b(dizer nao|impor limites|colocar limites|estabelecer limites|por limites)\b/,
};
const vinculos: Regras<Vinculo> = {
  mae: /\b(minha|nossa) mae\b/, pai: /\b(meu|nosso) pai\b/, pais: /\b(meus|nossos) pais\b/,
  filhos: /\b(meu|minha|meus|minhas|noss[oa]s?) (filh[oa]s?|entead[oa]s?)\b/,
  irmaos: /\b(meu|minha|meus|minhas) (irmaos?|irmas?)\b/, avos: /\b(meu|minha|meus|minhas) (a?vo|a?vos)\b/,
  familia: /\b(minha familia|meus parentes)\b/, par: /\b(meu|minha) (marido|esposa|mulher|namorad[oa]|companheir[oa]|noiv[oa]|parceir[oa])\b/,
  ex: /\b(meu|minha) ex\b/, amizade: /\b(meu|minha) (melhor )?amig[oa]\b/,
  chefia: /\b(chef[ea]|chefia|gerente|supervisor[ae]?|patrao|patroa)\b/,
  equipe: /\b(equipe|meu time|colegas? de trabalho)\b/, sociedade: /\b(meu|minha) soci[oa]\b/,
};
const tempos: Regras<Tempo> = {
  antes: /\b(antes|antigamente|ha \w+ (anos?|mes|meses|semanas?)|(?:ano|mes|semana) passad[oa])\b/,
  recente: /\b(recentemente|acabei de|ultimamente|ha \w+ dias?)\b/,
  ontem: /\bontem\b/, hoje: /\bhoje\b/, agora: /\b(agora|atualmente|neste momento)\b/,
  depois: /\b(depois|em seguida|desde entao)\b/, amanha: /\bamanha\b/,
  futuro: /\b(no futuro|semana que vem|proxim[oa] (ano|semana|mes)|daqui a)\b/,
  recorrente: /\b(sempre|todo dia|todos os dias|toda (vez|semana)|de novo|outra vez)\b/,
};
const eventos: Regras<Evento> = {
  conversa: /\b(conversei|conversamos|conversou|falei com|falamos com|tive uma conversa|conversar|conversa)\b/,
  silencio: /\b(nao (me )?(respondeu|responde|retornou)|sem resposta|parou de (falar|responder)|silencio)\b/,
  conflito: /\b(briguei|brigamos|discuti|discutimos|briga|discussao|discutir|brigou)\b/,
  afastamento: /\b(afastou|afastamos|afastei|afastar|distanciou|distante|afastamento)\b/,
  termino: /\b(terminamos|termin(ei|ou|ar) (com|o namoro|o casamento|a relacao|o relacionamento)|separamos|separei|separar|separacao|divorcio)\b/,
  reaproximacao: /\b(voltamos a (falar|conversar)|fizemos as pazes|nos reaproximamos)\b/,
  acordo: /\b(combinamos|acordamos que|fizemos um acordo|chegamos a um acordo)\b/,
  recusa: /\b(recusei|recusou|recusaram|rejeitou|rejeitar|recusar|disse nao|negou o pedido)\b/,
  pedido: /\b(pedi|pediu|pedimos|pedir) (sua |minha )?ajuda\b/,
  cuidados: /\b(cuido|cuidei|cuidamos|cuidando|cuidar) d[aoe]s?\b/,
  proposta: /\b(recebi|recebemos|receber|chegou|ganhei|me fez|me fizeram) (uma |a )?(nova )?proposta\b/,
  entrevista: /\bentrevista\b/, demissao: /\b(demitid[oa]|demitam|demitir|pedi demissao|perdi (meu|o) emprego|perder (meu|o) emprego|demissao)\b/,
  mudanca: /\b(me mudei|mudei de|mudamos de|mudar de|mudar para)\b/,
  inicio: /\b(comecei|comecamos|iniciei|entrei n[ao])\b/,
  adiamento: /\b(adiei|adiamos|adiou|adiando|adiar)\b/,
  atraso: /\b(contas? atrasadas?|aluguel atrasado|atrasei (a|o|as|os) (contas?|aluguel|pagamento))\b/,
  prova: /\b(fiz|fizemos|tenho|farei) (a |uma )?(prova|concurso)\b/,
  perda: /\b(morreu|faleceu|falecimento|perdi (meu|minha) (pai|mae|avo|irmao|irma|amig[ao]))\b/,
  sobrecarga: /\b(sobrecarregad[oa]|trabalho demais|trabalhando demais|sem folga)\b/,
  desconfianca: /\b(me traiu|traiu|mentiu|mentindo|traicao)\b/,
};

const pedido = /\b(quero (?:ter )?mais|preciso|necessito|sinto falta|me falta|estou precisando|tenho necessidade)\b/;
const desejo = /\b(quero|queria|gostaria de|pretendo|desejo|minha meta (e )?|meu objetivo (e )?|planejo)\b/;
const incerto = /\b(entender se|saber se|descobrir se|acho|talvez|suponho|imagino|desconfio|sera|receio|temo|medo|preocupad[oa]|pode|possa|podem|poderia|provavelmente|parece|duvido|suspeito|ouvi dizer|disseram|me contou que|disse que|nao sei|nao tenho certeza|e se|se (eu|ele|ela|nos|meu|minha|for|acontecer)|penso em|possibilidade|aposto que)\b/;
const nega = (antes: string) => /\b(nao|nem|nunca|jamais|sem)(?: \w+){0,3} $/.test(antes) && !/\bnao (sei|tenho certeza) se /.test(antes);
const passado = /\b(conversei|conversamos|conversou|falei|falamos|tive|houve|tivemos|fiz|fez|fizemos|foram|fui|foi|brigamos|briguei|discutimos|discuti|brigou|afastou|afastei|afastamos|distanciou|terminou|terminamos|terminei|separamos|separei|voltamos|reaproximamos|combinamos|acordamos|recusei|recusou|recusaram|rejeitou|negou|disse|pedi|pediu|pedimos|cuidei|recebi|recebemos|chegou|ganhei|fizeram|perdi|mudei|mudamos|comecei|comecamos|iniciei|entrei|adiei|adiamos|adiou|atrasei|morreu|faleceu|traiu|mentiu)\b/;
const presente = /\b(estou|esta|estamos|tenho|cuido|cuidamos|ando|trabalho demais|sem folga|nao (me )?(respondeu|responde|retornou)|parou de|contas? atrasadas?|aluguel atrasado)\b/;

function sinais<K extends string>(t: string, regras: Regras<K>) {
  return (Object.keys(regras) as K[]).flatMap((valor) => {
    const m = regras[valor].exec(t);
    return m ? [{ valor, i: m.index, sinal: m[0] }] : [];
  }).sort((a, b) => a.i - b.i);
}
function inclui<T>(lista: Pista<T>[], valor: T, trecho: string) {
  if (!lista.some(p => p.valor === valor)) lista.push({ valor, trecho });
}
function procuraPedido<T extends string>(t: string, chave: RegExp, regras: Regras<T>, lista: Pista<T>[], trecho: string) {
  const m = chave.exec(t);
  if (!m || nega(t.slice(0, m.index))) return;
  // Uma declaração atribuída a terceiros não é um pedido de quem escreve.
  if (/\b(ele|ela|meu \w+|minha \w+) (?:me )?(?:disse|falou|escreveu|contou)(?: que)? $/.test(t.slice(0, m.index))) return;
  const resto = t.slice(m.index + m[0].length, m.index + m[0].length + 80).trimStart();
  for (const s of sinais(resto, regras)) {
    const antes = resto.slice(0, s.i);
    if (nega(antes) || /\b(para|pra|porque|se|que (ele|ela)|sem|mas|nao)\b/.test(antes)) continue;
    inclui(lista, s.valor, trecho);
  }
}
export function analisarNarrativa(txt: string, temas: Narrativa['temas'], normalizar: (s: string) => string): Narrativa {
  const n: Narrativa = { temas, necessidades: [], objetivos: [], vinculos: [], marcos: [] };
  // Não transfira o sujeito nem o tempo de uma oração para a próxima.
  const frases = txt.match(/[^.!?;\n]+[.!?;]*/gu) ?? [];
  for (const frase of frases) {
    const partes = frase.split(/\s+(?:mas|porém|contudo|só que|enquanto|e (?=(?:eu |vou |estou |hoje|agora|ontem|amanhã|depois|talvez|acho|quero|preciso|estou com medo|tenho medo|minha |meu |ele |ela |não |fui |pedi |recebi |briguei |conversei )))\s*|,\s*(?=(?:agora|hoje|ontem|amanhã|depois|talvez|acho|quero|preciso|tenho medo|mas)\b)/iu);
    const pergunta = frase.includes('?');
    for (const parte of partes) {
      const t = normalizar(parte);
      if (!t) continue;
      const trecho = parte.trim();
      const pessoas = sinais(t, vinculos).filter(s => !/\b(nao (e|era)|nao tenho|nem) $/.test(t.slice(0, s.i)));
      for (const p of pessoas) inclui(n.vinculos, p.valor, trecho);
      procuraPedido(t, pedido, necessidades, n.necessidades, trecho);
      procuraPedido(t, desejo, objetivos, n.objetivos, trecho);
      const quando = sinais(t, tempos);
      for (const s of sinais(t, eventos)) {
        const antes = t.slice(0, s.i);
        if (nega(antes)) continue;
        const perguntaIndireta = /\b(entender|saber|descobrir) se\b/.test(antes);
        if (!perguntaIndireta && (desejo.test(antes) || pedido.test(antes))) continue;
        const tempo = quando.length === 1 ? quando[0].valor :
          !quando.length && passado.test(s.sinal) && /\bem (?:19|20)\d\d\b/.test(t) ? 'antes' : undefined;
        const vinculo = pessoas.length === 1 ? pessoas[0].valor : undefined;
        const valor: Marco = { evento: s.valor, ...(tempo && { tempo }), ...(vinculo && { vinculo }) };
        const hipotese = pergunta || incerto.test(t) || tempo === 'amanha' || tempo === 'futuro' ||
          /\b(vai|vao|vou|vamos|iriam?|deve|devo|poderia|seja|fosse|caso)\b/.test(antes);
        if (!hipotese && /\b(evitar|posso|possa|evitei|impedi|decidi|pensando em|para|tentando|consegui) $/.test(antes)) continue;
        // Sem ação relatada nem sinal de dúvida, uma simples menção não vira acontecimento.
        if (!hipotese && !passado.test(s.sinal) && !presente.test(s.sinal) &&
            !/\b(estou|esta|estamos|tenho|tive|tivemos|fiz|houve|foi|fui|ando|marquei|aconteceu)( \w+){0,3} $/.test(antes)) continue;
        const classe = hipotese ? 'hipoteses' : 'fatos';
        if (n.marcos.some(m => m.classe === classe && m.valor.evento === s.valor && m.valor.tempo === tempo && m.valor.vinculo === vinculo)) continue;
        n.marcos.push({ valor, classe, trecho });
      }
    }
  }
  // Limitar a revisão sem deixar que o começo de um relato longo esconda o fim.
  if (n.marcos.length > 6) n.marcos = [...n.marcos.slice(0, 3), ...n.marcos.slice(-3)];
  return n;
}

// A edição acontece numa cópia, sem alterar versões antigas ou o relato de origem.
export interface Revisao {
  temas: TemaNarrativo[];
  /** Palavras escolhidas expressamente pela pessoa para manter nesta leitura local. */
  detalhe?: string;
  pergunta?: string;
  necessidade?: Necessidade;
  objetivo?: Objetivo;
  vinculo?: Vinculo;
  marcos: Narrativa['marcos'];
}
export function revisar(n: Narrativa, anterior?: ContextoNarrativo): Revisao {
  const unico = <K>(itens: Pista<K>[]) => itens.length === 1 ? itens[0].valor : undefined;
  if (anterior) return {
    temas: (anterior.temas ?? []).map(t => ({ ...t })), detalhe: anterior.detalhe, pergunta: anterior.pergunta, necessidade: anterior.necessidade, objetivo: anterior.objetivo, vinculo: anterior.vinculo,
    marcos: (['fatos', 'hipoteses'] as const).flatMap(classe => (anterior[classe] ?? []).map(valor => ({ classe, valor: { ...valor } }))),
  };
  return {
    temas: n.temas.map(t => ({ ...t.valor })), necessidade: unico(n.necessidades),
    objetivo: unico(n.objetivos), vinculo: unico(n.vinculos),
    marcos: n.marcos.map(m => ({ ...m, valor: { ...m.valor } })),
  };
}

export const limparPalavras = (v: unknown): string => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, 300) : '';
export function confirmar(revisao: Revisao, principal: Retrato): ContextoNarrativo | undefined {
  const { necessidade, objetivo, vinculo } = revisao;
  const detalhe = limparPalavras(revisao.detalhe), pergunta = limparPalavras(revisao.pergunta);
  const temas = revisao.temas.filter(t => t.area !== principal.area || (t.assunto && t.assunto !== principal.assunto))
    .map(({ area, assunto }) => ({ area, ...(assunto && { assunto }) }));
  const contexto: ContextoNarrativo = {
    temas, ...(detalhe && { detalhe }), ...(pergunta && { pergunta }), ...(necessidade && { necessidade }), ...(objetivo && { objetivo }), ...(vinculo && { vinculo }),
    fatos: [], hipoteses: [],
  };
  for (const { classe, valor } of revisao.marcos) {
    if (classe === 'ignorar') continue;
    const { evento, tempo, vinculo } = valor;
    contexto[classe].push({ evento, ...(tempo && { tempo }), ...(vinculo && { vinculo }) });
  }
  return temas.length || detalhe || pergunta || necessidade || objetivo || vinculo || contexto.fatos.length || contexto.hipoteses.length ? contexto : undefined;
}
