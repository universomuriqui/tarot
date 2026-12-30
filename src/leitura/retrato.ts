// O retrato da situação: o que a pessoa conta antes de abrir as cartas. Fica no aparelho.
// Texto livre é lido por uma lista de palavras; o jogo mostra o que reconheceu e a pessoa corrige.
import type { Tema } from './frases.ts';
import { analisarNarrativa, type ContextoNarrativo, type Narrativa } from './narrativa.ts';
export * from './narrativa.ts';
export type Area = 'amor' | 'familia' | 'trabalho' | 'dinheiro' | 'estudo' | 'escolha' | 'perda' | 'eu';
export type Momento = 'comeco' | 'meio' | 'travado' | 'fim';
export type Sentir = 'medo' | 'tristeza' | 'raiva' | 'duvida' | 'esperanca';
export type Busca = 'entender' | 'escolher' | 'agir' | 'conversar' | 'aceitar';
export const FOCOS = {
  necessidade: 'Do que preciso', conflito: 'O que entra em conflito',
  padrao: 'O que se repete', meta: 'O que quero alcançar',
};
export type Foco = keyof typeof FOCOS;
export interface Retrato { contexto?: ContextoNarrativo; foco?: Foco; area?: Area; assunto?: string; momento?: Momento; sentir?: Sentir; busca?: Busca }
interface AreaTxt { rot: string; onde: string; np: string; quem: string; tema: Tema }
export const AREAS: Record<Area, AreaTxt> = {
  amor: { rot: 'Amor', onde: 'No amor', np: 'a vida amorosa', quem: 'a outra pessoa', tema: 'vinculos' }, familia: { rot: 'Família e amigos', onde: 'Entre família e amigos', np: 'a convivência com os seus', quem: 'essa pessoa', tema: 'vinculos' },
  trabalho: { rot: 'Trabalho', onde: 'No trabalho', np: 'o trabalho', quem: 'a outra parte', tema: 'trabalho' }, dinheiro: { rot: 'Dinheiro', onde: 'No dinheiro', np: 'a vida financeira', quem: 'a outra parte', tema: 'trabalho' },
  estudo: { rot: 'Estudo e criação', onde: 'No estudo e na criação', np: 'o estudo', quem: 'quem acompanha isso', tema: 'trabalho' }, escolha: { rot: 'Uma escolha', onde: 'Numa escolha', np: 'essa escolha', quem: 'quem mais participa', tema: 'escolha' },
  perda: { rot: 'Uma perda', onde: 'Diante de uma perda', np: 'essa perda', quem: 'quem está por perto', tema: 'geral' }, eu: { rot: 'Eu comigo', onde: 'Na relação consigo', np: 'o seu momento', quem: 'quem está por perto', tema: 'rotina' },
};
/** rótulo, como a frase chama o assunto, quem mais aparece nele, palavras que o denunciam */
type Assunto = [rot: string, np: string, sinais: RegExp, quem?: string];
export const ASSUNTOS: Record<Area, Record<string, Assunto>> = {
  amor: {
    conhecendo: ['Conhecendo alguém', 'esse começo com alguém', /\b(conhec(i|endo|emos) (alguem|um|uma|ele|ela)|ficando com|ficante|crush|paquer|flert|primeiro encontro|apaixonei|apaixonand|gostando de (alguem|um|uma))/, 'essa pessoa'],
    relacao: ['Relação que já dura', 'a relação de vocês', /\b(meu|minha|nosso|nossa) (marido|esposa|mulher|namorad|noiv|companheir|parceir|casamento|namoro|relacao|relacionamento)|\bcasad[oa]s? (ha|faz)|\bnamoro (ha|faz)\b/, 'a outra pessoa'],
    distancia: ['Briga ou distância', 'a distância entre vocês', /\b(brig(a|as|amos|ando|ou|uei) (com|de casal|todo|sempre|muito|por)|distante|afastad|esfri(ou|ando)|frio comigo|fria comigo|nao (me )?(responde|conversa|fala comigo)|me ignora|parou de falar|sumiu)/, 'a outra pessoa'],
    separacao: ['Separação', 'a separação', /\b(separ(ar|acao|ei|ou|amos|ando|ad[oa])|divorci|termin(ei|ou|amos|ar|o) (com|o namoro|o casamento|tudo|comigo|a relacao|o relacionamento|meu|nosso)|meu ex\b|minha ex\b|ex[- ](marido|mulher|namorad|esposa))/, 'a outra pessoa'],
    confianca: ['Confiança abalada', 'a confiança entre vocês', /\b(trai(u|cao|do|da|ndo)\b|me traiu|ciume|desconfi|mentiu pra mim|mentiu para mim|mente pra mim|infiel|outra mulher|outro homem)/, 'a outra pessoa'],
    encontrar: ['Vontade de encontrar alguém', 'a procura por alguém', /\b(encontrar (alguem|um amor|o amor)|solteir|vida amorosa|um novo amor|namorar (de novo|alguem)|ninguem me quer|achar alguem)/, 'quem ainda não chegou'],
  },
  familia: {
    origem: ['Pai, mãe ou quem criou você', 'a relação com quem criou você', /\b(minha mae|meu pai|meus pais|minha vo\b|meu vo\b|minha avo|meu avo|padrasto|madrasta)/, 'essa pessoa'], filhos: ['Filhos', 'a relação com quem você cria', /\b(meu filho|minha filha|meus filhos|minhas filhas|enteado|enteada|ser (mae|pai)|como (mae|pai)\b)/, 'quem você cria'],
    parente: ['Irmãos ou parentes', 'a relação com essa pessoa da família', /\b(meu irmao|minha irma\b|meus irmaos|minha tia|meu tio|prim[oa]|sogr[oa]|cunhad[oa]|parente|meu sobrinho|minha sobrinha|heranca)/, 'esse parente'], casa: ['Convivência em casa', 'a convivência em casa', /\b((dentro de|em) casa|dividir (a casa|apartamento)|mor(o|ar|ando) com|clima (em|la em) casa|familia)/, 'quem vive com você'],
    amizade: ['Amizade', 'essa amizade', /\b(amig[oa]s?\b|amizade|melhor amig)/, 'essa pessoa'], cuidar: ['Cuidar de alguém', 'o cuidado com essa pessoa', /\b(cuid(o|ar|ando) (da|do|de) (minha|meu|alguem|uma|um|minhas|meus)|acamad|idos[oa] (em|na|aqui))/, 'quem recebe o seu cuidado'],
  },
  trabalho: {
    busca: ['Procurar emprego', 'a busca por trabalho', /\b(desempreg|demitid[oa]s?\b|demitir\b|perder (o|meu) emprego|procur(o|ando|ar) (um )?(emprego|trabalho|vaga)|entrevista|curriculo|vaga\b|processo seletivo|perdi (o|meu) emprego|fui (demitid|mandad))/, 'quem seleciona'],
    mudar: ['Mudar de emprego ou de área', 'a mudança de trabalho', /\b((mudar|trocar|sair) (de|do|deste|desse|no meu)( meu)? (emprego|trabalho|area|carreira|empresa|profissao)|transicao de carreira|pedir (as contas|demissao)|pedir demissao|novo emprego|proposta de (emprego|trabalho))/, 'a outra parte'],
    clima: ['Chefia ou colegas', 'a convivência no trabalho', /\b(chefe|chefia|gerente|colega(s)? (de|do) (trabalho|servico)|equipe|meu time|supervisor|patrao|patroa|reuniao)/, 'essa pessoa do trabalho'],
    carga: ['Trabalho demais', 'o excesso de trabalho', /\b(sobrecarreg|trabalh(o|ando) demais|trabalho demais|muito trabalho|hora extra|sem folga|esgotad[oa] (do|no|com o) (trabalho|servico)|burnout|prazo)/, 'quem divide o trabalho com você'],
    negocio: ['Negócio próprio', 'o negócio', /\b(meu negocio|minha empresa|minha loja|empreend|socio|socia\b|sociedade|clientes?\b|abrir (um|uma|o|a) (negocio|empresa|loja)|autonom|freela)/, 'a outra parte'],
    projeto: ['Um projeto', 'esse projeto', /\b(projeto|lancamento|promocao|cargo|carreira|meu trabalho|meu emprego|servico\b|trabalho\b|emprego\b)/, 'quem participa disso'],
  },
  dinheiro: {
    contas: ['Contas e dívidas', 'a organização das contas', /\b(divida|dividas|devendo|cartao de credito|boleto|emprestimo|nome sujo|contas (atrasadas|a pagar|do mes|para pagar)|pagar as contas|juros|aluguel)/, 'a quem você deve'], renda: ['Falta de dinheiro', 'a falta de dinheiro', /\b(falta(ndo)? (de )?dinheiro|sem dinheiro|dinheiro nao (da|chega|sobra)|ganho pouco|salario|renda|aperto financeiro|situacao financeira)/, 'quem pode ajudar'],
    dividir: ['Dinheiro com outras pessoas', 'o acordo sobre dinheiro', /\b(emprestei|me deve|dividir (as|a) (contas|despesa)|dinheiro (da|com a|com o|do) (minha|meu|familia|casal))/, 'a outra parte'], guardar: ['Guardar ou gastar', 'o uso do dinheiro', /\b(guardar dinheiro|economizar|poupar|gast(o|ando|ei) (demais|muito|tudo)|poupanca|dinheiro\b|financeir)/, 'quem divide isso com você'],
    compra: ['Uma compra grande', 'essa compra', /\b(comprar (um|uma|a|o) (casa|apartamento|carro|terreno|moto|imovel)|financiamento|reforma (da casa|do ap))/, 'a outra parte'],
  },
  estudo: {
    prova: ['Prova ou concurso', 'a preparação para a prova', /\b(provas?\b|concurso|vestibular|enem\b|oab\b|exame da ordem|banca|tcc\b|dissertacao|tese\b)/, 'quem avalia'], curso: ['Curso ou faculdade', 'o curso', /\b(faculdade|curso|universidade|mestrado|doutorado|escola|matricula|estud(o|ar|ando|os)\b|aula)/, 'quem ensina você'],
    criar: ['Um trabalho criativo', 'esse trabalho criativo', /\b(escrev(er|endo|o) (um|meu|uma|livro)|livro|musica|compor|pint(ar|ura|ando)|desenh|fotograf|artista|minha arte|criativ|podcast|canal\b|teatro|danc(a|ar))/, 'quem vai ver o que você faz'], bloqueio: ['Bloqueio', 'o bloqueio', /\b(bloqueio|procrastin|nao consigo (escrever|criar|estudar|me concentrar|comecar a estudar)|travei (no|na)|falta de inspiracao)/, 'quem acompanha isso'],
    aprender: ['Aprender algo novo', 'esse aprendizado', /\b(aprender|aprendendo|idioma|ingles|instrumento|violao|programar)/, 'quem ensina você'],
  },
  escolha: {
    ir: ['Ir ou ficar', 'a escolha entre ir e ficar', /\b(ir ou ficar|fico ou (vou|saio)( embora)?|ficar ou (ir|sair)|mudar de (cidade|pais|casa|estado)|me mudar|ir embora|morar (fora|em outr|sozinh)|sair do pais)/], caminhos: ['Dois caminhos', 'a escolha entre os dois caminhos', /\b(entre (dois|duas|um|uma|o|a) .{2,40} (e|ou) |duas (opcoes|propostas)|dois (caminhos|empregos|cursos)|qual (dos dois|das duas|caminho|escolher)|dividid[oa])/],
    proposta: ['Aceitar ou recusar', 'a resposta a essa proposta', /\b(aceit(ar|o) (ou nao|ou recus|a proposta|o convite|a vaga|o emprego)|proposta|convite|recusar|dizer (sim|nao))/], mudanca: ['Uma mudança grande', 'essa mudança', /\b(grande mudanca|mudanca (grande|de vida)|mudar (de vida|tudo|minha vida)|virar a vida|largar tudo)/],
    adiada: ['Algo que vivo adiando', 'a decisão adiada', /\b(adiando|adio|empurrando (com a barriga|isso)|decid(ir|o)|decisao|escolh(a|er)\b|nao sei (se|o que (fazer|escolher)))/],
  },
  perda: {
    luto: ['Morte de alguém', 'a falta dessa pessoa', /\b(morreu|faleceu|falecimento|morte d[aeo]|luto|enterro|velorio|partiu (ha|faz|ontem|semana)|perdi (meu|minha|um|uma) (pai|mae|avo|vo|filh|irma|irmao|amig|tio|tia|marido|esposa|cachorr|gat|companheir))/], relacao: ['Fim de uma relação', 'o fim dessa relação', /\b(superar|esquecer (ele|ela|meu ex|minha ex)|fim d[aeo] (namoro|casamento|relacao|relacionamento)|acabou (o|a|meu|nosso|entre))/, 'quem saiu da sua vida'],
    fase: ['Fim de uma fase', 'o fim dessa fase', /\b(fim de (uma fase|um ciclo|uma etapa)|aposent|ultim[oa] (dia|semana) (de|do|da)|sai(u|ram) de casa|ninho vazio|despedida)/], saudade: ['Saudade', 'a saudade', /\b(saudade|sinto (muita )?falta|falta (dele|dela|de voce))/], plano: ['Um plano que não deu certo', 'a perda desse plano', /\b(nao deu certo|fracass|deu (tudo )?errado|desist(i|ir) d|plano (que )?(caiu|falhou)|reprov(ei|ad))/],
  },
  eu: {
    cansaco: ['Cansaço', 'o cansaço', /\b(cansad|cansac|exaust|esgotad|sem forcas|sem animo|desanimad|desanim)/], rumo: ['Falta de rumo', 'a falta de rumo', /\b(perdid[oa]|sem rumo|sem direcao|o que (eu )?quero (da|para|pra) (minha )?vida|sentido (da|na) (vida|minha)|proposito|vazi[oa])/], cobranca: ['Cobrança', 'a cobrança sobre si', /\b(me cobr|cobranca|perfeccion|autoestima|auto estima|nao (sou|me sinto) (boa|bom|capaz|suficiente)|me compar|me sinto (inferior|incapaz|menos)|inseguranca|insegur)/],
    habito: ['Um hábito', 'esse hábito', /\b(habito|parar de (fumar|beber|comer|gastar|usar)|vicio|celular demais|dormir|sono|rotina|exercicio|dieta)/], recomeco: ['Recomeçar', 'o recomeço', /\b(recome[cç]|comecar de novo|nova fase|novo ciclo|virar a pagina|voltar a (viver|sair|ser))/], solidao: ['Solidão', 'a solidão', /\b(solidao|sozinh[oa]|solitari|ninguem (me entende|liga|para conversar)|isolad)/],
  },
};
export const MOMENTOS: Record<Momento, [string, string]> = { comeco: ['Está começando', 'está no começo'], meio: ['Está no meio', 'está em andamento'], travado: ['Está travado', 'está travado'], fim: ['Está acabando', 'está chegando ao fim'] };
export const SENTIRES: Record<Sentir, [string, string]> = { medo: ['Medo ou aperto', 'o medo'], tristeza: ['Tristeza ou cansaço', 'a tristeza'], raiva: ['Raiva ou mágoa', 'a raiva'], duvida: ['Dúvida ou confusão', 'a dúvida'], esperanca: ['Esperança ou vontade', 'a esperança'] };
export const BUSCAS: Record<Busca, [string, string]> = { entender: ['Entender o que acontece', 'entender'], escolher: ['Escolher um caminho', 'escolher'], agir: ['Saber o que fazer', 'agir'], conversar: ['Preparar uma conversa', 'conversar'], aceitar: ['Fazer as pazes com isso', 'aceitar'] };

/* ---------- a língua ---------- */
const JUNTA: Record<string, Record<string, string>> = { de: { o: 'do', a: 'da', os: 'dos', as: 'das', esse: 'desse', essa: 'dessa', um: 'de um', uma: 'de uma' }, em: { o: 'no', a: 'na', os: 'nos', as: 'nas', esse: 'nesse', essa: 'nessa', um: 'em um', uma: 'em uma' }, a: { o: 'ao', a: 'à', os: 'aos', as: 'às' } };
export const com = (prep: 'de' | 'em' | 'a', np: string) => { const [p, ...r] = np.split(' '), j = JUNTA[prep][p]; return j ? [j, ...r].join(' ') : `${prep} ${np}`; };
export const assuntoDe = (r?: Retrato | null): Assunto | undefined => (r?.area && r.assunto ? ASSUNTOS[r.area][r.assunto] : undefined);
/** como as frases chamam a situação: “a busca por trabalho” */
export const situacao = (r?: Retrato | null) => assuntoDe(r)?.[1] ?? (r?.area ? AREAS[r.area].np : 'essa situação');
export const quem = (r?: Retrato | null) => assuntoDe(r)?.[3] ?? (r?.area ? AREAS[r.area].quem : 'a outra pessoa');
export const temRetrato = (r?: Retrato | null): r is Retrato & { area: Area } => !!r?.area;
export const temaDe = (r?: Retrato | null): Tema => (r?.area ? AREAS[r.area].tema : 'geral');
export function resumo(r?: Retrato | null): string[] { if (!r) return []; return [r.area && AREAS[r.area].rot, assuntoDe(r)?.[0], r.momento && MOMENTOS[r.momento][0], r.sentir && SENTIRES[r.sentir][0], r.busca && BUSCAS[r.busca][0]].filter(Boolean) as string[]; }
/** “Você trouxe a busca por trabalho, que está travada…” sem marcar gênero de quem lê */
export function devolve(r: Retrato): string { const p = [`Você trouxe ${situacao(r)}`]; if (r.momento) p.push(`contou que isso ${MOMENTOS[r.momento][1]}`); if (r.sentir) p.push(`marcou ${SENTIRES[r.sentir][1]}`); const c = p.length > 1 ? p.slice(0, -1).join(', ') + ' e ' + p.at(-1) : p[0]; return c + (r.busca ? `. O que você quer é ${{ entender: 'entender o que acontece', escolher: 'escolher um caminho', agir: 'saber o que fazer', conversar: 'preparar uma conversa', aceitar: 'fazer as pazes com isso' }[r.busca]}.` : '.'); }

/* ---------- ler o que foi escrito ---------- */
export const limpo = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9ç,.;?! -]/g, ' ').replace(/\s+/g, ' ').trim();
const GERAIS: [Area, RegExp][] = [['amor', /\b(amor|namor|casal|casament|marido|esposa|relacionament)/], ['familia', /\b(famili|mae\b|pai\b|filh|irma\b|irmao)/], ['trabalho', /\b(trabalh|empreg|empresa|profiss|carreira|servico\b)/], ['dinheiro', /\b(dinheiro|financ|divida|pagar)/], ['estudo', /\b(estud|faculdade|prova\b|curso)/], ['perda', /\b(perd(i|a|er|eu)\b|luto|saudade)/], ['escolha', /\b(escolh|decid|decis|duvida entre)/]];
const S_MOM: [Momento, RegExp][] = [['travado', /\b(travad|parad[oa]\b|empacad|estagnad|nao (anda|sai do lugar|avanca|consigo (sair|avancar|decidir))|mesma coisa|sem saida|adiando|bloque)/], ['fim', /\b(acab(ou|ando|ar)\b|termin(ou|ando|ei|amos)|chegando ao fim|fim d[aeo]|ultim[oa]s? (dia|semana|mes)|despedid|encerr)/], ['comeco', /\b(comec(o|ando|ei|ou|ar)\b|inici(o|ando|ei|ar)|recem|acabei de|nov[oa] (emprego|trabalho|relacao|fase|curso|casa)|conheci|primeir[oa]|planejando|pensando em)/], ['meio', /\b(ha (\w+ ){0,2}(meses|anos|semanas)|faz (\w+ ){0,2}(meses|anos|semanas|tempo)|no meio d|em andamento|continu)/]];
const S_SEN: [Sentir, RegExp][] = [['medo', /\b(medo|receio|ansios|ansiedade|angustia|preocupad|preocupacao|insegur|aperto no peito|pavor|panico|apavorad|tensa\b|tenso\b|nervos)/], ['raiva', /\b(raiva|odio|magoad|magoa|injust|revoltad|irritad|furios|ressentid|ressentiment|indignad)/], ['tristeza', /\b(trist|chor(o|ando|ei|ar)|saudade|desanimad|cansad|cansac|exaust|deprimid|sem animo|vazi[oa]|solidao|sozinh)/], ['duvida', /\b(duvida|nao sei|confus|dividid|incert|indecis|sera que|perdid[oa])/], ['esperanca', /\b(esperanc|animad|empolgad|feliz|vontade|sonh|quero muito|content|apaixonad|otimis)/]];
const S_BUS: [Busca, RegExp][] = [['conversar', /\b(conversar com|falar com|dizer (a|para|pra) (ele|ela|meu|minha)|como (falo|conto|digo)|pedir desculpa|contar (a|para|pra) )/], ['escolher', /\b(escolh|decid|decis| ou (nao|fico|vou|saio|continuo|ficar|ir|sair|aceit)|qual (dos|das|caminho)|devo\b)/], ['aceitar', /\b(aceitar (que|isso|o fim|a perda)|superar|seguir em frente|deixar (ir|para tras|pra tras)|esquecer|me perdoar|perdoar|fazer as pazes|conviver com)/], ['agir', /\b(o que (eu )?(faco|fazer|devo fazer)|como (eu )?(faco|consigo|posso|sair|resolver|lidar|comecar)|proximo passo|resolver|preciso (de )?(fazer|agir|sair|resolver))/], ['entender', /\b(entender|por ?que\b|porque sera|o que (esta acontecendo|significa|ele|ela)|compreender|saber (se|o que))/]];
/** o sinal não vale quando vem logo depois de “não”, “sem” ou “nem”: “não tenho medo” */
const nega = (t: string, i: number) => {
  const antes = t.slice(Math.max(0, i - 55), i);
  const local = antes.split(/\b(?:mas|porem|agora|hoje)\b/).at(-1)!;
  return !/\bnao sei se $/.test(local) && /\b(nao|sem|nem|nunca)( mais| estou mais)?( \w+){0,2} $/.test(local);
};
const acha = (t: string, re: RegExp, comNega = true): string | null => { const g = new RegExp(re.source, 'g'); for (let m = g.exec(t); m; m = g.exec(t)) { if (!m[0].trim()) { g.lastIndex++; continue; } if (/^(nao|sem|ninguem)/.test(m[0].trim()) || !comNega || !nega(t, m.index)) return m[0].trim(); } return null; };
export interface Leu { narrativa: Narrativa; retrato: Retrato; vi: string[]; aviso: Aviso | null }
export type Aviso = 'vida' | 'violencia' | 'saude' | 'justica' | 'aposta';
const S_AVISO: [Aviso, RegExp][] = [
  ['vida', /\b(me matar|suicid|tirar (a )?minha (propria )?vida|(nao|sem) (quero|querer|aguento|vontade de|consigo) (mais )?viver|(quero|queria|vontade de|pensando em|prefiro) (morrer|sumir de vez|desaparecer de vez)|acabar com (a )?minha vida|dar (um )?fim (na|a) minha vida|me (machucar|cortar|ferir)|nao ver(ia|ei)? (mais )?sentido em viver|melhor (morrer|morta|morto|sem mim))/],
  ['violencia', /\b(me (bate|bateu|agride|agrediu|espanca|empurrou|enforc|estupr)|apanh(o|ei|ando) (d[aeo]|em casa|dele|dela)|me ameac|(ele|ela) (me )?ameacou|sofr(o|i|endo) (abuso|agress|violencia)|abus(ou|a) (sexualmente )?de mim|medidas? protetiva)/],
  ['saude', /\b(cancer|tumor|cirurgia|gravid|quimio|exame (de|deu|medico)|doenca|diagnostic|remedio|medicament|internad|depressao|bipolar|hospital|biopsia)/], ['justica', /\b(processo (judicial|na justica|trabalhista|contra)|advogad|juiz|audiencia|guarda (d[ao]s? (crianca|filh|meu|minha)|compartilhada)|pensao aliment|intimacao|sentenca)/], ['aposta', /\b(apost(a|ar|as|ei|ando)\b|bet\b|bets\b|tigrinho|cassino|cripto|bitcoin|day ?trade|investir|loteria|mega ?sena)/]];
/** devolve o trecho como a pessoa escreveu, com acento */
const comoEscrito = (txt: string, x: string) => { const w = txt.split(/\s+/).map((y) => y.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, '')).filter(Boolean), n = w.map(limpo), k = x.split(' ').length; for (let i = 0; i + k <= w.length; i++) if (n.slice(i, i + k).join(' ').startsWith(x)) return w.slice(i, i + k).join(' ').toLowerCase(); return x; };
export function lerRelato(txt: string): Leu {
  const t = limpo(txt), r: Retrato = {}, vi: string[] = [];
  // Os avisos continuam independentes das sugestões e dos limites da revisão.
  const aviso = S_AVISO.find(([, re]) => re.test(t))?.[0] ?? null;
  const viu = (x: string) => {
    const o = comoEscrito(txt, x);
    if (o && !vi.includes(o)) vi.push(o);
  };
  const candidatos: { p: number; a: Area; k: string; x: string }[] = [];
  for (const a of Object.keys(ASSUNTOS) as Area[]) {
    const geral = GERAIS.find((g) => g[0] === a);
    const bonus = geral && acha(t, geral[1]) ? 1.5 : 0;
    Object.keys(ASSUNTOS[a]).forEach((k, i) => {
      const x = acha(t, ASSUNTOS[a][k][2]);
      if (!x) return;
      const generico = /^(trabalho|emprego|servico|familia|estud|dinheiro|amig|projeto|escolh|decid|decis|curso|perdid|cansa|proposta|nao sei)/.test(x);
      const p = 3 + Math.min(4, x.length / 6) + bonus - (generico ? 2.2 : 0) - i * 0.05
        - (a === 'escolha' || a === 'eu' ? 1.2 : 0) + (a === 'perda' && k === 'luto' ? 3 : 0)
        + (k === 'negocio' && x.startsWith('abrir ') ? 2 : 0);
      if (p > 0) candidatos.push({ p, a, k, x });
    });
  }
  candidatos.sort((a, b) => b.p - a.p);
  const m = candidatos[0];
  if (m) { r.area = m.a; r.assunto = m.k; viu(m.x); } else for (const [a, re] of GERAIS) { const x = acha(t, re); if (x) { r.area = a; viu(x); break; } }
  // A dúvida não nega o pedido em “não sei o que fazer”.
  const busca = t.replace(/\bnao sei (?=(?:o que|como|se) )/g, 'sei ');
  // Uma mudança expressa no presente tem precedência sobre o que se sentia antes.
  const atual = t.split(/\b(?:agora|hoje|atualmente|neste momento)\b/).at(-1)!;
  for (const parte of atual === t ? [t] : [atual, t]) {
    if (!r.momento) for (const [k, re] of S_MOM) { const x = acha(parte, re); if (x) { r.momento = k; viu(x); break; } }
    if (!r.sentir) {
      const pessoal = parte.replace(/\b(?:ele|ela|meu \w+|minha \w+) (?:tem|sente|esta|anda|ficou) [^,.;?!]*?(?=\b(?:eu|mas|porem)\b|[,.;?!]|$)/g, ' ');
      for (const [k, re] of S_SEN) { const x = acha(pessoal, re); if (x) { r.sentir = k; viu(x); break; } }
    }
  }
  for (const [k, re] of S_BUS) { const x = acha(busca, re); if (x) { r.busca = k; viu(x); break; } }
  // Uma pista por tema. Não sugerir "projeto" só porque já se leu "proposta de trabalho".
  const temas: Narrativa['temas'] = [];
  for (const { a, k, x } of candidatos) {
    if (a === r.area && k === r.assunto) continue;
    if (a === 'escolha' && k === 'adiada' && /^(nao sei|decid|escolh)/.test(x)) continue;
    if (a === 'amor' && k === 'distancia' && /^(brig|nao )/.test(x) && !acha(t, GERAIS[0][1])) continue;
    if (a === 'trabalho' && k === 'projeto' && a === r.area && /^(meu )?(emprego|trabalho|servico)$/.test(x)) continue;
    if (a === r.area || temas.some(u => u.valor.area === a)) {
      if (/^(trabalho|emprego|familia|dinheiro|estud|curso|projeto)/.test(x)) continue;
      if (temas.some(u => u.valor.area === a)) continue;
    }
    if (m.x.includes(x) || temas.some(u => u.trecho && limpo(u.trecho).includes(x))) continue;
    temas.push({ valor: { area: a, assunto: k }, trecho: comoEscrito(txt, x) });
    if (temas.length === 3) break;
  }
  const narrativa = analisarNarrativa(txt, temas, limpo);
  return { retrato: r, vi, aviso, narrativa };
}
export const AVISOS: Record<Aviso, { titulo: string; texto: string; pede: boolean }> = {
  vida: { titulo: 'Antes das cartas, você', texto: 'Se está difícil continuar, fale com alguém agora. No Brasil, o CVV atende de graça, a qualquer hora, pelo telefone 188 e pelo site cvv.org.br. Em risco imediato, ligue 192 ou 190. Se houver uma pessoa de confiança por perto, peça que ela fique com você. O tarô não serve para esta hora.', pede: true },
  violencia: { titulo: 'Antes das cartas, a sua segurança', texto: 'O que você descreveu pode ser violência, e isso não se resolve com cartas. No Brasil, o Ligue 180 orienta mulheres de graça, a qualquer hora, e o Disque 100 recebe denúncias. Em perigo imediato, ligue 190.', pede: true },
  saude: { titulo: 'Sobre saúde', texto: 'As cartas não dizem nada sobre doença, exame ou tratamento. A leitura pode ajudar a pensar em como você está vivendo isso. O resto é conversa para quem cuida da sua saúde.', pede: false },
  justica: { titulo: 'Sobre justiça', texto: 'As cartas não dizem o que vai acontecer num processo nem o que fazer nele. Para isso, procure advogado ou a Defensoria Pública. A leitura pode ajudar a pensar no que você quer dessa situação.', pede: false },
  aposta: { titulo: 'Sobre dinheiro em risco', texto: 'As cartas não apontam número, aposta nem investimento. A leitura pode ajudar a pensar na sua relação com o dinheiro.', pede: false },
};

// Pistas para a conversa. Nenhum trecho livre é copiado para o retrato ou para as versões.
export function pistasDeFoco(txt: string): [Foco, string][] {
  const sinais: [Foco, RegExp][] = [
    ['necessidade', /\b(preciso de|sinto falta de|me falta|necessito de)\b/],
    ['conflito', /\b(mas|porem|ao mesmo tempo|por outro lado|em conflito)\b/],
    ['padrao', /\b(de novo|outra vez|sempre|toda vez|todo dia|vivo adiando|se repete)\b/],
    ['meta', /\b(quero|gostaria de|pretendo|meu objetivo|minha meta)\b/],
  ];
  const t = limpo(txt), pistas: [Foco, string][] = [];
  for (const [foco, re] of sinais) {
    const x = acha(t, re, foco !== 'conflito');
    if (x) pistas.push([foco, comoEscrito(txt, x)]);
  }
  return pistas;
}
