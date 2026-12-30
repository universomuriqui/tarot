// Comparação editorial de gestos visíveis. Não altera os sinais da gravura por inversão.
import { BASE, nome } from './nomes.ts';
import { EIXOS } from './frases.ts';
import { FOCOS, situacao, com, type Retrato, type Foco, type Necessidade, type Objetivo } from './retrato.ts';
import type { Casa, Papel, Relacao } from '../tiragens/tipos.ts';
import type { NaMesa, Leitura } from './motor.ts';
import type { Eixo, Medida } from './tipos.ts';
import type { Trecho } from './explica.ts';

const focoEm: Record<Foco, Eixo[]> = {
  necessidade: ['chao', 'peso', 'gente'], conflito: ['maos', 'rumo', 'olhar'],
  padrao: ['corpo', 'rumo', 'maos'], meta: ['rumo', 'luz', 'corpo'],
};
// Os campos confirmados influem na escolha entre gestos já presentes.
const necessidadeEm: Record<Necessidade, Eixo> = {
  apoio: 'chao', descanso: 'corpo', tempo: 'corpo', espaco: 'gente', clareza: 'luz',
  respeito: 'maos', seguranca: 'chao', autonomia: 'gente', estabilidade: 'chao',
  escuta: 'olhar', limites: 'maos', dinheiro: 'peso',
};
const objetivoEm: Record<Objetivo, Eixo> = {
  conversar: 'gente', entender: 'luz', decidir: 'rumo', mudar: 'rumo', recomecar: 'corpo',
  reparar: 'maos', encerrar: 'rumo', organizar: 'peso', dividir: 'peso', trabalhar: 'chao',
  estudar: 'olhar', descansar: 'corpo', poupar: 'maos', limites: 'maos',
};
const conferir: Record<Foco, string> = {
  necessidade: 'Complete “Preciso de ___ para conseguir ___”. Como perceberia que teve apoio suficiente?',
  conflito: 'Escreva o que cada lado tenta preservar. Em que ponto atender a um deles prejudicaria o outro?',
  padrao: 'Compare a última vez com uma ocasião em que foi diferente. O que mudou logo antes?',
  meta: 'Qual mudança visível em uma semana contaria como avanço? Defina um sinal que faria você rever a meta.',
};
// Cada sentido corresponde à ponta já marcada na gravura (negativa, positiva).
// Os infinitivos permitem mostrar como o MESMO gesto muda de função entre casas.
const gestos: Record<Eixo, [string, string]> = {
  gente: ['agir por conta própria', 'contar com outra pessoa'],
  maos: ['guardar algo para si', 'abrir mão de algo'],
  corpo: ['fazer uma pausa', 'entrar em ação'],
  olhar: ['voltar a atenção para dentro', 'buscar uma perspectiva de fora'],
  peso: ['assumir mais uma responsabilidade', 'reduzir a carga'],
  chao: ['seguir sem apoio garantido', 'contar com uma base firme'],
  rumo: ['permanecer no caminho atual', 'mudar de direção'],
  luz: ['conviver com uma dúvida', 'tornar algo explícito'],
};
const papel: Record<Papel, (gesto: string) => string> = {
  sit: g => 'o ponto de partida pode ser ' + g,
  inf: g => 'uma influência a considerar é a vontade de ' + g,
  rec: g => 'um recurso possível seria ' + g,
  obs: g => 'vale perguntar quando ' + g + ' atrapalha',
  ori: g => 'a sugestão é avaliar o que mudaria ao ' + g,
  des: g => 'imagine a consequência de ' + g,
  pas: g => 'lembre se já precisou ' + g,
  prox: g => 'imagine como seria ' + g + ' daqui em diante',
  base: g => 'na raiz da questão pode estar a necessidade de ' + g,
  ideal: g => 'compare a expectativa de ' + g + ' com o que é possível hoje',
  eu: g => 'considere o que depende de você para ' + g,
  outro: g => 'só a outra pessoa pode dizer se deseja ' + g,
  ent: g => 'observe se as condições à sua volta permitem ' + g,
  dese: g => 'perceba se a ideia de ' + g + ' desperta vontade ou receio',
  tema: g => 'o tema a explorar é o que significa ' + g,
  area: g => 'considere o que seria ' + g + ' nessa área',
  tempo: g => 'use esse período para imaginar o efeito de ' + g,
  narra: g => 'neste ponto da história, imagine o que muda ao ' + g,
  resp: g => 'uma resposta a testar seria ' + g,
  vinc: g => 'imagine o efeito de ' + g + ' no vínculo',
  opA: g => 'considere se o primeiro caminho permite ' + g,
  opB: g => 'considere se o segundo caminho permite ' + g,
  sint: g => 'a questão que fica é se faz sentido ' + g,
  sig: g => 'a referência é ' + g,
};
export const sentido = (eixo: Eixo, m: Medida) => gestos[eixo][m[0] > 0 ? 1 : 0];
export const funcao = (k: Casa, gesto: string) => papel[k.papel](gesto);
export type Posicao = { k: Casa; p: NaMesa };
type Par = { a: Posicao; b: Posicao; x: Medida; y: Medida; eixo: Eixo; nota: number; vinculo?: string };
export interface Rede {
  trechos: Trecho[];
  principal?: Eixo;
  porCasa: Map<string, Eixo>;
}
const chave = (a: string, b: string) => JSON.stringify(a < b ? [a, b] : [b, a]);
const cena = ({ k, p }: Posicao, m: Medida) => 'Em “' + k.nome + '”, ' + nome(p.id) + ' — ' + m[1] + '.' +
  (p.inv ? ' Com a carta invertida, considere também esta possibilidade — ' + BASE[p.id].inv + '.' : '');

/** Todas as casas entram na comparação. Uma inversão atenua o peso, sem mudar o gesto que está desenhado. */
export function comparar(pos: Posicao[], r: Retrato, l: Leitura | null, relacoes: Relacao[] = []): Rede {
  const rede: Rede = { trechos: [], porCasa: new Map() };
  if (!r.area || !pos.length || l?.aberta || l?.semInterpretar) return rede;
  const prioridade = r.foco && Object.hasOwn(focoEm, r.foco) ? focoEm[r.foco] : [];
  const n = r.contexto?.necessidade, o = r.contexto?.objetivo;
  const necessidade = n && Object.hasOwn(necessidadeEm, n) && necessidadeEm[n];
  const objetivo = o && Object.hasOwn(objetivoEm, o) && objetivoEm[o];
  const pesos = new Map<string, { peso: number; leitura: string }>();
  for (const rel of relacoes) {
    // Em um grupo com mais de duas posições só a vizinhança na ordem do grupo recebe peso.
    for (let i = 1; i < rel.casas.length; i++) {
      const k = chave(rel.casas[i - 1], rel.casas[i]);
      const peso = rel.casas.length === 2 ? 2 + rel.peso : 1;
      const de = rel.da === 'fonte' ? 'a fonte da tiragem' : 'o jogo';
      if (peso > (pesos.get(k)?.peso ?? 0)) pesos.set(k, { peso, leitura: '“' + rel.leitura + '” (' + de + ')' });
    }
  }
  const todos: Par[] = [];
  for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) {
    const a = pos[i], b = pos[j], t = l?.tensao;
    if (a.p.id === b.p.id) continue;
    const vinculo = pesos.get(chave(a.k.id, b.k.id));
    for (const eixo of Object.keys(BASE[a.p.id].ex) as Eixo[]) {
      const x = BASE[a.p.id].ex[eixo], y = BASE[b.p.id].ex[eixo];
      if (!x || !y || l?.eixosRecusados?.includes(eixo)) continue;
      const principal = t && t.eixo === eixo && chave(t.a, t.b) === chave(a.k.id, b.k.id);
      const nota = Math.abs(x[0]) * (a.p.inv ? 0.6 : 1) + Math.abs(y[0]) * (b.p.inv ? 0.6 : 1)
        + (eixo === necessidade ? 2 : 0) + (eixo === objetivo ? 2 : 0)
        + (principal ? 3 : 0) + (prioridade.includes(eixo) ? 2 : 0) + (vinculo?.peso ?? 0);
      todos.push({ a, b, x, y, eixo, nota, vinculo: vinculo?.leitura });
    }
  }
  todos.sort((a, b) => b.nota - a.nota);
  const usados = new Set<string>();
  // Unir grupos também quando as casas já apareceram em pares isolados.
  const grupo = new Map(pos.map(({ k }) => [k.id, k.id]));
  const raiz = (p: Posicao) => grupo.get(p.k.id)!;
  function acrescentar({ a, b, x, y, eixo, vinculo }: Par) {
    const e = EIXOS[eixo], igual = x[0] * y[0] > 0;
    const campo = igual ? 'eco' : 'contraste';
    const leitura = igual ? 'Nas duas cenas há ' + (x[0] > 0 ? e.pos : e.neg) + '.' : 'O contraste está em ' + e.lado + '.';
    const antes = funcao(a.k, sentido(eixo, x)), depois = funcao(b.k, sentido(eixo, y));
    const ponte = antes === depois ? 'Nas duas casas, ' + antes + '.'
      : 'Na primeira casa, ' + antes + '. Na segunda, ' + depois + '.';
    const numero = rede.trechos.length;
    const motivo = [prioridade.includes(eixo) && 'foco', eixo === necessidade && 'necessidade', eixo === objetivo && 'objetivo'].filter(Boolean);
    const de = raiz(b), para = raiz(a);
    if (de !== para) for (const [id, atual] of grupo) if (atual === de) grupo.set(id, para);
    rede.principal ??= eixo;
    usados.add(chave(a.k.id, b.k.id));
    for (const c of [a, b]) if (!rede.porCasa.has(c.k.id)) rede.porCasa.set(c.k.id, eixo);
    rede.trechos.push({
      id: 'resp.' + campo + '.' + numero, campo, tipo: 'sugere',
      titulo: (igual ? 'O que se repete' : 'O que muda') + ' · ' + e.nome,
      casas: [a.k.id, b.k.id], ancoras: [{ casa: a.k.id, onde: x[2] }, { casa: b.k.id, onde: y[2] }],
      texto: cena(a, x) + ' ' + cena(b, y) + ' ' + leitura + ' ' + ponte,
      porque: motivo.length ? 'O jogo deu peso ao que você marcou na conversa (' + motivo.join(', ') + ')' : undefined,
      regra: 'comparação de ' + e.mede + ' nas duas gravuras' + (vinculo ? ', no vínculo ' + vinculo : ', proposta pelo jogo'),
      fonte: 'inferência do jogo',
    });
  }
  const livre = (p: Posicao) => !rede.porCasa.has(p.k.id);
  const novo = ({ a, b }: Par) => !usados.has(chave(a.k.id, b.k.id));
  // Um contraste e um eco, quando existem. Em seguida, uma cobertura sem repetir pares.
  for (const igual of r.foco === 'padrao' ? [true, false] : [false, true]) {
    const candidatos = todos.filter((p) => (p.x[0] * p.y[0] > 0) === igual);
    const par = candidatos.find((p) => livre(p.a) && livre(p.b))
      ?? candidatos.find(novo) ?? (pos.length === 2 ? candidatos[0] : undefined);
    if (par) acrescentar(par);
  }
  for (const par of todos) if (livre(par.a) && livre(par.b)) acrescentar(par);
  for (const par of todos) if (raiz(par.a) !== raiz(par.b)) acrescentar(par);
  if (r.foco && Object.hasOwn(conferir, r.foco)) {
    const { k, p } = pos[0], referencia = rede.trechos[0];
    rede.trechos.push({
      id: 'resp.foco', campo: 'foco', tipo: 'sugere', titulo: 'Você escolheu “' + FOCOS[r.foco] + '”',
      texto: 'Pense em um episódio concreto ' + com('em', situacao(r)) + '. ' + conferir[r.foco] +
        (referencia ? ' Que fato desse episódio contraria essa comparação?' : ' ' + BASE[p.id].perg),
      casas: referencia?.casas ?? [k.id], ancoras: [],
      regra: 'pergunta pelo foco escolhido na conversa', fonte: 'inferência do jogo',
    });
  }
  return rede;
}
export function cruzar(ordem: Posicao[], r: Retrato, l: Leitura | null, recusadas: string[]): Trecho[] {
  return comparar(ordem.filter(({ k }) => k.papel !== 'sig' && !recusadas.includes(k.id)), r, l).trechos;
}
