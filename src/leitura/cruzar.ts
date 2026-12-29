// Comparação editorial de gestos visíveis. Não altera os sinais da gravura por inversão.
import { BASE, nome } from './nomes.ts';
import { EIXOS } from './frases.ts';
import { FOCOS, situacao, com, type Retrato, type Foco } from './retrato.ts';
import type { Casa } from '../tiragens/tipos.ts';
import type { NaMesa, Leitura } from './motor.ts';
import type { Eixo, Medida } from './tipos.ts';
import type { Trecho } from './explica.ts';

const focoEm: Record<Foco, Eixo[]> = {
  necessidade: ['chao', 'peso', 'gente'], conflito: ['maos', 'rumo', 'olhar'],
  padrao: ['corpo', 'rumo', 'maos'], meta: ['rumo', 'luz', 'corpo'],
};
const conferir: Record<Foco, string> = {
  necessidade: 'Complete “Preciso de ___ para conseguir ___”. Como perceberia que teve apoio suficiente?',
  conflito: 'Escreva o que cada lado tenta preservar. Em que ponto atender a um deles prejudicaria o outro?',
  padrao: 'Compare a última vez com uma ocasião em que foi diferente. O que mudou logo antes?',
  meta: 'Qual mudança visível em uma semana contaria como avanço? Defina um sinal que faria você rever a meta.',
};
const pergunta: Record<Eixo, string> = {
  gente: 'Que parte depende só de você e qual exige a participação de alguém?',
  maos: 'O que precisa continuar nas suas mãos e o que poderia ser dividido?',
  corpo: 'Qual ação pequena serviria de teste e o que justificaria esperar?',
  olhar: 'O que você percebeu por conta própria e o que ainda precisaria perguntar?',
  peso: 'Qual tarefa pesa mais? O que mudaria se ela fosse menor?',
  chao: 'Com que apoio você já contou na prática e qual ainda é só uma possibilidade?',
  rumo: 'O que gostaria de manter mesmo se mudasse de direção?',
  luz: 'Qual detalhe você consegue verificar e qual está preenchendo por suposição?',
};

type Posicao = { k: Casa; p: NaMesa };
type Par = { a: Posicao; b: Posicao; x: Medida; y: Medida; eixo: Eixo; nota: number };
export function cruzar(ordem: Posicao[], r: Retrato, l: Leitura | null, recusadas: string[]): Trecho[] {
  const pos = ordem.filter(({ k }) => k.papel !== 'sig' && !recusadas.includes(k.id));
  if (!r.area || !pos.length) return [];
  const melhores = new Map<boolean, Par>();
  const prioridade = r.foco && Object.hasOwn(focoEm, r.foco) ? focoEm[r.foco] : [];
  for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) {
    const a = pos[i], b = pos[j], t = l?.tensao;
    for (const eixo of Object.keys(BASE[a.p.id].ex) as Eixo[]) {
      const x = BASE[a.p.id].ex[eixo], y = BASE[b.p.id].ex[eixo];
      if (!x || !y) continue;
      const igual = x[0] * y[0] > 0;
      const principal = t && t.eixo === eixo && [t.a, t.b].includes(a.k.id) && [t.a, t.b].includes(b.k.id);
      const nota = Math.abs(x[0]) + Math.abs(y[0]) + (principal ? 3 : 0) + (prioridade.includes(eixo) ? 2 : 0);
      if (nota > (melhores.get(igual)?.nota ?? 0)) melhores.set(igual, { a, b, x, y, eixo, nota });
    }
  }
  const textos: Trecho[] = [];
  const cena = ({ k, p }: Posicao, m: Medida) => 'Em “' + k.nome + '”, ' + nome(p.id) + ' — ' + m[1] + '.' +
    (p.inv ? ' Com a carta invertida, vale testar outra hipótese: ' + BASE[p.id].inv + '.' : '');
  for (const igual of r.foco === 'padrao' ? [true, false] : [false, true]) {
    const par = melhores.get(igual);
    if (!par) continue;
    const { a, b, x, y, eixo } = par, e = EIXOS[eixo];
    const campo = igual ? 'eco' : 'contraste';
    const leitura = igual ? 'As duas cenas mostram ' + (x[0] > 0 ? e.pos : e.neg) : 'O contraste está em ' + e.lado;
    textos.push({
      id: 'resp.' + campo, campo, tipo: 'sugere', titulo: (igual ? 'O que se repete' : 'O que muda') + ' · ' + e.nome,
      casas: [a.k.id, b.k.id], ancoras: [{ casa: a.k.id, onde: x[2] }, { casa: b.k.id, onde: y[2] }],
      texto: cena(a, x) + ' ' + cena(b, y) + ' ' + leitura + '. ' + pergunta[eixo],
      regra: 'comparação de ' + e.mede + ' nas duas gravuras', fonte: 'inferência do jogo',
    });
  }
  if (r.foco && Object.hasOwn(conferir, r.foco)) {
    const { k, p } = pos[0];
    const referencia = textos[0];
    textos.push({
      id: 'resp.foco', campo: 'foco', tipo: 'sugere', titulo: 'Você escolheu “' + FOCOS[r.foco] + '”',
      texto: 'Pense em um episódio concreto ' + com('em', situacao(r)) + '. ' + conferir[r.foco] +
        (referencia ? ' Que fato desse episódio contraria a comparação acima?' : ' ' + BASE[p.id].perg),
      casas: referencia?.casas ?? [k.id], ancoras: referencia?.ancoras ?? [{ casa: k.id, onde: 'gesto' }],
      regra: 'pergunta pelo foco escolhido na conversa', fonte: 'inferência do jogo',
    });
  }
  return textos;
}
