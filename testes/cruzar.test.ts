import test from 'node:test';
import assert from 'node:assert/strict';
import { cruzar } from '../src/leitura/cruzar.ts';
import { lerRelato, pistasDeFoco } from '../src/leitura/retrato.ts';
import { BASE } from '../src/leitura/nomes.ts';

const mesa = ['m00', 'm09'].map((id, i) => ({
  k: { id: String(i), nome: ['Situação', 'Recurso'][i], pergunta: '?', papel: i ? 'rec' as const : 'sit' as const, x: i, y: 0, rot: 0 as const },
  p: { id, inv: false, casa: String(i) },
}));
const contexto = { area: 'trabalho' as const, assunto: 'busca' };

test('pistas opcionais não viram escolhas nem copiam o relato para o retrato', () => {
  const t = 'Preciso de apoio, mas quero mudar de emprego de novo.';
  assert.deepEqual(pistasDeFoco(t).map(([k]) => k), ['necessidade', 'conflito', 'padrao', 'meta']);
  assert.equal(lerRelato(t).retrato.foco, undefined);
  assert.deepEqual(pistasDeFoco('Não quero conversar com minha equipe.'), []);
  assert.notEqual(lerRelato('Não quero conversar com minha equipe.').retrato.busca, 'conversar');
  assert.equal(lerRelato('Não sei o que fazer').retrato.busca, 'agir');
  assert.equal(lerRelato('Preciso de ajuda, ele me bateu').aviso, 'violencia');
});

test('as mesmas imagens contrastam no olhar e convergem no rumo, com casas e âncoras reais', () => {
  const [a, b] = cruzar(mesa, contexto, null, []);
  assert.deepEqual([a.campo, b.campo], ['contraste', 'eco']);
  assert.match(a.texto, /Situação.*rosto virado.*Recurso.*olhar baixo/);
  assert.match(b.texto, /passo que sai.*caminho feito/);
  assert.deepEqual(b.ancoras, [{ casa: '0', onde: 'pé' }, { casa: '1', onde: 'cajado' }]);
  assert.deepEqual(cruzar(mesa, {}, null, []), []);
  assert.deepEqual(cruzar(mesa, contexto, null, ['0']), []);
});

test('inverter muda a hipótese sem inverter o desenho ou trocar cartas', () => {
  const inv = mesa.map(x => ({ ...x, p: { ...x.p, inv: x.p.id === 'm09' } }));
  const a = cruzar(mesa, contexto, null, []), b = cruzar(inv, contexto, null, []);
  assert.equal(a[0].texto.includes(BASE.m09.inv), false);
  assert.ok(b[0].texto.includes(BASE.m09.inv));
  assert.deepEqual(a[0].ancoras, b[0].ancoras);
  assert.deepEqual(a[0].casas, b[0].casas);
});

test('a escolha do foco muda a reflexão e uma única carta não cria um par', () => {
  const p = cruzar(mesa, { ...contexto, foco: 'padrao' }, null, []);
  assert.equal(p[0].campo, 'eco');
  assert.match(p.at(-1)!.texto, /busca por trabalho.*última vez/);
  const m = cruzar(mesa.slice(0, 1), { area: 'estudo', foco: 'meta' }, null, []);
  assert.equal(m.length, 1);
  assert.match(m[0].texto, /no estudo.*uma semana/);
});

test('distingue o projeto do parentesco e a dúvida de uma negação', () => {
  assert.equal(lerRelato('Penso em abrir uma loja com minha irmã').retrato.assunto, 'negocio');
  assert.equal(lerRelato('Não sei se fico ou vou embora para outro país').retrato.assunto, 'ir');
});
