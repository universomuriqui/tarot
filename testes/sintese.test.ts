import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BASE } from '../src/leitura/nomes.ts';
import { EIXOS } from '../src/leitura/frases.ts';
import { responder, type Fundo, type Perguntas, type Resposta } from '../src/leitura/explica.ts';
import { ler, type Entrada } from '../src/leitura/motor.ts';
import type { Retrato } from '../src/leitura/retrato.ts';
import { FONTES, TIRAGENS } from '../src/tiragens/index.ts';
import { resolver } from '../src/cartas/ancoras.ts';

const base = (n: string) => JSON.parse(readFileSync(new URL('../src/leitura/fundo/' + n + '.json', import.meta.url), 'utf8'));
const F: Record<string, Fundo> = Object.assign({}, ...['m1', 'm2', 'p', 'c', 'o', 'e'].map(base));
const Q: Perguntas = { ...base('pa'), ...base('pb') };
const perfil: Retrato = { area: 'trabalho', assunto: 'busca', busca: 'agir' };
function mesa(n: 1 | 3 | 10, ids = ['m00', 'm09', 'o03', 'm07', 'm10', 'e03', 'c02', 'c11', 'm15', 'e12']): Entrada {
  const t = TIRAGENS.find((t) => t.id === ({ 1: 'uma-carta-bunning', 3: 'tres-quick-insight', 10: 'cruz-celta-bunning' })[n])!;
  return { tiragem: t.id, casas: t.casas, ler: t.ordem.ler, relacoes: t.relacoes,
    postas: t.casas.map((k, i) => ({ casa: k.id, id: ids[i], inv: i === 1 })) };
}
const montar = (e: Entrada, p = perfil) => responder(F, e, p, ler(e), {}, Q)!;
const frases = (r: Resposta) => [r.hipotese, r.contexto, r.contraponto, ...r.partes, ...r.cruzamentos, r.passo,
  ...r.evidencias.flatMap((e) => [e.leitura, e.detalhe, ...e.fontes])].filter((t) => t != null);

test('uma carta nas duas orientações mantém o desenho e distingue imagem, hipótese e referências', () => {
  for (const id of Object.keys(BASE)) for (const inv of [true, false]) {
    const e = mesa(1, [id]);
    e.postas[0].inv = inv;
    const r = montar(e), [ev] = r.evidencias;
    assert.equal(r.cruzamentos.length, 0);
    assert.equal(r.partes.length, 1);
    assert.equal(ev.detalhe.tipo, 've');
    assert.equal(r.hipotese?.tipo, 'sugere');
    assert.equal(ev.leitura.texto.includes(BASE[id].inv[0].toUpperCase() + BASE[id].inv.slice(1)), inv);
    assert.ok(r.contraponto?.texto.includes(BASE[id].contra));
    assert.deepEqual(ev.fontes.map((f) => f.fonte), ['waite-pkt', 'mathers-1888']);
    assert.ok(ev.fontes.every((f) => f.tipo === 'tradicao' && FONTES.some((x) => x.id === f.fonte)));
    assert.equal(ev.fontes[0].texto, inv ? BASE[id].wi : BASE[id].w);
    assert.equal(ev.fontes[1].texto.toLowerCase(), (inv ? F[id].liv.mi : F[id].liv.m).toLowerCase().replace(/\.?$/, '.'));
    assert.ok(resolver(id, ev.detalhe.ancoras[0].onde).exata);
  }
});

test('três e dez posições entram na rede sem exigir a leitura de dez blocos de texto', () => {
  for (const n of [3, 10] as const) {
    const e = mesa(n), antes = structuredClone(e), r = montar(e);
    assert.equal(r.partes.length, 3);
    assert.equal(r.evidencias.length, n);
    assert.ok(r.cruzamentos.length >= Math.ceil(n / 2));
    assert.deepEqual(new Set(r.cruzamentos.flatMap((p) => p.casas)), new Set(e.casas.map((k) => k.id)));
    assert.ok(r.cruzamentos.some((x) => x.campo === 'contraste') && r.cruzamentos.some((x) => x.campo === 'eco'));
    if (n === 10) assert.ok(r.cruzamentos.some((x) => x.regra.includes('fonte da tiragem')));
    for (const t of frases(r)) {
      assert.doesNotMatch(t.texto, /undefined|NaN|null|\[object Object\]|\s{2,}/);
      for (const a of t.ancoras) {
        assert.ok(t.casas.includes(a.casa));
        assert.ok(resolver(e.postas.find((p) => p.casa === a.casa)!.id, a.onde).exata);
      }
    }
    assert.deepEqual(montar(e), r);
    assert.deepEqual(e, antes);
  }
});

test('uma recusa prevalece sobre um sim, elimina a posição em todas as camadas e permite deixar em aberto', () => {
  const e = mesa(10), l = ler(e);
  const r = responder(F, e, perfil, l, { '1.area': 'nao', '1.busca': 'sim', '9.passo': 'nao', '7.area': 'sim' })!;
  assert.deepEqual(r.recusadas, ['1', '9']);
  assert.deepEqual(r.reconhecidas, ['7']);
  assert.equal(r.partes[0].casas[0], '7');
  for (const t of frases(r)) assert.ok(t.casas.every((id) => !r.recusadas.includes(id)));
  const tudo = responder(F, e, perfil, l, Object.fromEntries(e.casas.map((k) => [k.id + '.area', 'nao'])))!;
  assert.deepEqual(frases(tudo), []);
  assert.equal(responder(F, e, perfil, ler({ ...e, recusas: ['a', 'b', 'c'] })), null);
  assert.equal(responder(F, e, perfil, ler({ ...e, semInterpretar: true })), null);
  assert.equal(responder(F, e, perfil, { ...l, eixosRecusados: Object.keys(EIXOS) as any }), null);
  const nova = montar({ ...e, recusas: [l.tensao!.chave] });
  assert.ok(nova.cruzamentos.every((t) => !t.regra.includes(EIXOS[l.tensao!.eixo].mede)));
});

test('categorias confirmadas separam relato de suposição e escolhem pergunta do assunto sem alterar as cartas', () => {
  const e = mesa(3), antes = structuredClone(e);
  const r = montar(e, { ...perfil, contexto: { temas: [], fatos: [{ evento: 'entrevista', tempo: 'ontem' }], hipoteses: [{ evento: 'recusa' }] } });
  assert.match(r.contexto!.texto, /entrevista · ontem.*como fato.*recusa.*hipótese/);
  assert.ok(Object.values(Q.trabalho.busca).some((q) => r.passo!.texto.includes(q)));
  const x = montar(e, { ...perfil, contexto: { temas: [], fatos: [], hipoteses: [], necessidade: 'apoio', objetivo: 'conversar' } });
  assert.match(x.contexto!.texto, /preparar uma conversa.*apoio/);
  assert.equal(montar(e, { ...perfil, contexto: {} as any }).contexto, null);
  assert.equal(montar(e, { ...perfil, contexto: { fatos: [{ evento: '__proto__' }] } as any }).contexto, null);
  assert.deepEqual(e, antes);
});

test('as 78 cartas variam a leitura e trocar uma posição fora dos destaques muda as evidências', () => {
  const ids = Object.keys(BASE), textos = new Set<string>();
  for (let i = 0; i < ids.length; i++) {
    const e = mesa(10, ids.slice(i).concat(ids.slice(0, i))), r = montar(e);
    textos.add(r.hipotese!.texto);
    const fora = e.postas.find((p) => !r.partes.some((t) => t.casas.includes(p.casa)))!;
    fora.id = ids[(i + 12) % ids.length];
    const nova = montar(e);
    assert.notDeepEqual(nova.evidencias, r.evidencias);
    assert.notDeepEqual(nova.cruzamentos, r.cruzamentos);
  }
  assert.ok(textos.size >= 60);
});

test('preferir a alternativa preserva a frase oferecida, mesmo sem tensão ou com uma única carta', () => {
  for (const e of [mesa(1), mesa(3), mesa(3, ['m00', 'm10', 'm19']), mesa(10)]) {
    const l = ler(e), aceita = ler({ ...e, resposta: 'segunda' });
    assert.ok(l.alternativa);
    assert.equal(aceita.alternativa, null);
    assert.ok(aceita.sintese.some((t) => t.tipo === 'contou'));
    assert.equal(responder(F, e, perfil, aceita)?.hipotese?.texto, l.alternativa.texto);
  }
});

test('duas histórias do mesmo assunto levam a questões e ações distintas, sem alterar as cartas', () => {
  const e = mesa(3), antes = structuredClone(e);
  const a = montar(e, { ...perfil, contexto: { temas: [{ area: 'dinheiro' }], fatos: [{ evento: 'proposta' }, { evento: 'atraso' }], hipoteses: [{ evento: 'recusa' }], necessidade: 'estabilidade', objetivo: 'limites', detalhe: 'Crio projetos mas não consigo cobrar', pergunta: 'Como valorizar meu trabalho?' } });
  const b = montar(e, { ...perfil, contexto: { temas: [], fatos: [{ evento: 'entrevista' }], hipoteses: [], necessidade: 'descanso', objetivo: 'trabalhar', pergunta: 'Como lidar com a próxima entrevista?' } });
  assert.match(a.contexto!.texto, /não consigo cobrar.*valorizar meu trabalho.*proposta recebida.*conta em atraso.*recusa.*estabilidade/);
  assert.match(a.passo!.texto, /valorizar meu trabalho/);
  assert.doesNotMatch(b.contexto!.texto, /não consigo cobrar|recusa|estabilidade/);
  assert.match(b.passo!.texto, /próxima entrevista/);
  assert.notEqual(a.passo!.texto, b.passo!.texto);
  assert.deepEqual(e, antes);
});
