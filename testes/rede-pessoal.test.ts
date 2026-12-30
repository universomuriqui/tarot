import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { comparar } from '../src/leitura/cruzar.ts';
import { BASE, nome } from '../src/leitura/nomes.ts';
import { responder } from '../src/leitura/sintese.ts';
import { OBJETIVOS, type Objetivo, type Retrato } from '../src/leitura/retrato.ts';
import { TIRAGENS } from '../src/tiragens/index.ts';

const F = Object.assign({}, ...['m1', 'm2', 'p', 'c', 'o', 'e'].map(n =>
  JSON.parse(readFileSync(new URL('../src/leitura/fundo/' + n + '.json', import.meta.url), 'utf8'))));
const t = TIRAGENS.find(x => x.id === 'cruz-celta-bunning')!;
const ids = ['m00', 'm09', 'o03', 'm07', 'm10', 'e03', 'c02', 'c11', 'm15', 'e12'];
const mesa = { casas: t.casas, ler: t.ordem.ler, relacoes: t.relacoes,
  postas: t.casas.map((k, i) => ({ casa: k.id, id: ids[i], inv: false })) };
const perfil: Retrato = { area: 'trabalho', assunto: 'busca' };
const pos = mesa.casas.map((k, i) => ({ k, p: mesa.postas[i] }));

test('a rede liga todas as casas restantes, sem par repetido nem passagem por uma recusa', () => {
  for (const marcas of [{}, { '1.area': 'nao' as const, '8.area': 'nao' as const }]) {
    const r = responder(F, mesa, perfil, null, marcas)!;
    const pares = r.cruzamentos.map(t => t.casas), vistas = new Set(pares[0]);
    for (let i = 0; i < pares.length; i++) for (const [a, b] of pares) {
      if (vistas.has(a) || vistas.has(b)) vistas.add(a).add(b);
    }
    assert.deepEqual(vistas, new Set(mesa.ler.filter(id => !r.recusadas.includes(id))));
    assert.equal(pares.length, vistas.size - 1);
    assert.equal(new Set(pares.map(p => p.join('/'))).size, pares.length);
  }
});

test('a síntese e os destaques partem do par selecionado, mesmo longe do início da mesa', () => {
  const relacoes = [{ ...t.relacoes[0], casas: ['7', '8'], peso: 20 }];
  const r = responder(F, { ...mesa, relacoes }, perfil, null)!;
  assert.deepEqual(r.cruzamentos[0].casas, ['7', '8']);
  assert.deepEqual(r.hipotese!.casas.slice(0, 2), ['7', '8']);
  assert.deepEqual(r.partes.slice(0, 2).map(p => p.casas[0]), ['7', '8']);
  for (const i of [6, 7]) {
    assert.ok(r.hipotese!.texto.includes(BASE[ids[i]].nucleo));
    assert.ok(r.hipotese!.texto.includes(nome(ids[i])));
  }
});

test('o mesmo gesto muda de função com a posição, sem trocar o desenho', () => {
  const [a, b] = pos;
  const inicial = comparar([a, b], perfil, null).trechos;
  const outra = comparar([a, { ...b, k: { ...b.k, papel: 'rec' } }], perfil, null).trechos;
  for (const [i, trecho] of inicial.entries()) {
    assert.match(trecho.texto, /quando .* atrapalha/);
    assert.match(outra[i].texto, /um recurso possível/);
    assert.deepEqual(trecho.ancoras, outra[i].ancoras);
  }
});

test('cada objetivo gera um exercício distinto com a pergunta e o fato confirmados, sem promover a suposição', () => {
  const acoes = new Set<string>();
  for (const objetivo of Object.keys(OBJETIVOS) as Objetivo[]) {
    const r = responder(F, mesa, { ...perfil, contexto: { objetivo, detalhe: 'Enviei o portfólio.',
      pergunta: 'Como me preparar?', temas: [], fatos: [{ evento: 'entrevista' }], hipoteses: [{ evento: 'recusa' }] } }, null)!;
    assert.match(r.contexto!.texto, /Enviei o portfólio.*Se /);
    assert.match(r.passo!.texto, /Como me preparar.*entrevista/);
    assert.doesNotMatch(r.passo!.texto, /recusa/);
    assert.ok(r.hipotese!.texto.includes(OBJETIVOS[objetivo]));
    acoes.add(r.passo!.texto);
  }
  assert.equal(acoes.size, Object.keys(OBJETIVOS).length);
});
