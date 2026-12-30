// Todas as histórias são fictícias. A classificação é uma sugestão editável.
import test from 'node:test';
import assert from 'node:assert/strict';
import { lerRelato, revisar, confirmar, descreverMarco, situacao, type Retrato } from '../src/leitura/retrato.ts';
import { contar, abrirSessao } from '../src/jogo/sessao.ts';

const exemplo = 'Ontem briguei com minha mãe. Hoje recebi uma proposta de trabalho. Acho que meu pai vai se afastar. Preciso de apoio e quero dividir as tarefas.';
const contexto = (txt: string) => {
  const l = lerRelato(txt);
  return confirmar(revisar(l.narrativa), l.retrato);
};

test('tema principal e assunto secundário não apagam pessoas ou acontecimentos diferentes', () => {
  const { narrativa: n, retrato } = lerRelato(exemplo);
  assert.equal(retrato.contexto, undefined);
  assert.equal(retrato.area, 'familia');
  assert.deepEqual(n.temas.map(t => t.valor), [{ area: 'trabalho', assunto: 'mudar' }]);
  assert.deepEqual(n.vinculos.map(p => p.valor), ['mae', 'pai']);
  assert.deepEqual(n.marcos.map(m => [m.classe, m.valor]), [
    ['fatos', { evento: 'conflito', tempo: 'ontem', vinculo: 'mae' }],
    ['fatos', { evento: 'proposta', tempo: 'hoje' }],
    ['hipoteses', { evento: 'afastamento', vinculo: 'pai' }],
  ]);
  assert.equal(n.marcos[0].trecho, 'Ontem briguei com minha mãe.');
  assert.equal(descreverMarco(n.marcos[0].valor), 'desentendimento · mãe · ontem');
  assert.equal(revisar(n).vinculo, undefined);
  assert.equal(revisar(n).necessidade, 'apoio');
  assert.equal(revisar(n).objetivo, 'dividir');
});

test('dúvida, medo, pergunta, relato indireto e futuro não viram fatos', () => {
  for (const frase of ['Talvez ele tenha mentido e me traiu.', 'Tenho medo de perder o emprego.',
    'Minha chefe mentiu?', 'Disseram que meu pai se afastou.', 'Amanhã vou conversar com minha equipe.',
    'Não sei se minha amiga mentiu.', 'Acho que foi uma briga.']) {
    const c = contexto(frase);
    assert.equal(c?.fatos.length, 0, frase);
    assert.ok(c?.hipoteses.length, frase);
  }
  const c = contexto('Falei com minha chefe ontem, mas acho que ela mentiu.');
  assert.equal(c?.fatos[0].vinculo, 'chefia');
  assert.equal(c?.hipoteses[0].vinculo, undefined);
});

test('negações e intenções não são acontecimentos', () => {
  for (const frase of ['Não briguei com meu pai.', 'Não conversei com minha chefe.',
    'Nunca recebi uma proposta.', 'Não fui demitida.', 'Quero conversar com minha mãe.',
    'Não preciso de apoio. Não quero conversar.']) {
    const n = lerRelato(frase).narrativa;
    assert.deepEqual(n.marcos, [], frase);
  }
  assert.equal(contexto('Não preciso de apoio. Não quero conversar.'), undefined);
  assert.equal(contexto('Minha mãe não me respondeu ontem.')?.fatos[0].evento, 'silencio');
});

test('tempo e vínculo ficam na oração local, sem adivinhar referentes de pronomes', () => {
  const c = contexto('No mês passado conversei com minha chefe. Hoje briguei com minha irmã e amanhã vou conversar com ele.');
  assert.equal(c?.fatos[0].tempo, 'antes');
  assert.equal(c?.fatos[1].tempo, 'hoje');
  assert.equal(c?.fatos[1].vinculo, 'irmaos');
  assert.deepEqual(c?.hipoteses[0], { evento: 'conversa', tempo: 'amanha' });
  assert.equal(lerRelato('Antes eu tinha medo. Agora tenho esperança.').retrato.sentir, 'esperanca');
});

test('pistas concorrentes exigem escolha, sem atribuir o desejo implícito no pedido', () => {
  const n = lerRelato('Preciso de tempo e apoio. Quero estudar e quero conversar.').narrativa;
  assert.deepEqual(n.necessidades.map(p => p.valor), ['tempo', 'apoio']);
  assert.deepEqual(n.objetivos.map(p => p.valor), ['estudar', 'conversar']);
  assert.equal(revisar(n).necessidade, undefined);
  assert.equal(revisar(n).objetivo, undefined);
  assert.deepEqual(lerRelato('Quero decidir se devo mudar de área.').narrativa.objetivos.map(p => p.valor), ['decidir']);
});

test('correções, reclassificação e exclusões só se aplicam depois da confirmação', () => {
  const l = lerRelato(exemplo);
  const r = revisar(l.narrativa);
  r.temas = [];
  r.marcos[0].classe = 'ignorar';
  r.marcos[1].classe = 'hipoteses';
  r.marcos[2].valor.tempo = 'depois';
  r.marcos[2].valor.vinculo = 'mae';
  r.necessidade = 'descanso';
  r.objetivo = undefined;
  const c = confirmar(r, l.retrato);
  assert.deepEqual(c, { temas: [], fatos: [], necessidade: 'descanso', hipoteses: [
    { evento: 'proposta', tempo: 'hoje' }, { evento: 'afastamento', tempo: 'depois', vinculo: 'mae' },
  ] });
  assert.equal(l.narrativa.marcos[2].valor.vinculo, 'pai');
  assert.equal(l.retrato.contexto, undefined);
  r.marcos[2].valor.vinculo = 'pai';
  assert.equal(c?.hipoteses[1].vinculo, 'mae');
});

test('privacidade, compatibilidade e histórico sem nomes, datas precisas ou trechos livres', () => {
  const c = contexto('Em 2017 conversei com minha chefe AmoraFicticia, no escritório QXYZ. Preciso de respeito.')!;
  const anterior: Retrato = { area: 'trabalho', assunto: 'clima' };
  const s = abrirSessao({ modo: 'guiado', tiragem: 'tres-quick-insight', retrato: anterior });
  const com = contar(s, { ...anterior, contexto: c }, 'trabalho');
  const edicao = revisar(lerRelato('').narrativa, c);
  edicao.marcos[0].valor.tempo = 'ontem';
  const mudou = contar(com, { ...anterior, contexto: confirmar(edicao, anterior) }, 'trabalho');
  assert.equal(mudou.versoes[1].retrato?.contexto?.fatos[0].tempo, 'antes');
  assert.equal(mudou.retrato?.contexto?.fatos[0].tempo, 'ontem');
  assert.equal(situacao(mudou.versoes[0].retrato), 'a convivência no trabalho');
  assert.doesNotMatch(JSON.stringify([mudou.retrato, mudou.versoes]), /2017|AmoraFicticia|QXYZ|trecho|escritório/);
  assert.equal(mudou.mesas, s.mesas);
});

test('a revisão limitada não corta o aviso nem as pistas no fim de texto longo', () => {
  const inicio = 'Ontem briguei com minha mãe. Conversei com meu pai. Fui demitido. Hoje recebi uma proposta. Pedi ajuda. Adiei a reunião. Meu pai faleceu. ';
  const t = inicio + 'Palavras fictícias. '.repeat(275) + 'Hoje fiz uma prova. Quero estudar. Ele me ameaçou ontem.';
  const l = lerRelato(t);
  assert.ok(t.length > 5500 && t.length <= 6000);
  assert.equal(l.aviso, 'violencia');
  assert.equal(l.narrativa.objetivos[0].valor, 'estudar');
  assert.equal(l.narrativa.marcos.length, 6);
  assert.equal(l.narrativa.marcos.at(-1)?.valor.evento, 'prova');
  assert.equal(lerRelato(t + ' Não quero mais viver.').aviso, 'vida');
});

test('sem sinais, sem inferências e sem contexto vazio', () => {
  for (const t of ['', 'É terça, choveu em toda a cidade.', 'asdf qwer', '🎨', 'Montanhas.']) {
    assert.equal(contexto(t), undefined, t);
    assert.deepEqual(lerRelato(t).retrato, {}, t);
  }
});

test('atribuição de sentimento, negação no presente e pergunta indireta', () => {
  assert.equal(lerRelato('Minha mãe tem medo. Eu quero conversar com ela.').retrato.sentir, undefined);
  assert.equal(lerRelato('Não estou mais com medo, mas triste.').retrato.sentir, 'tristeza');
  assert.equal(contexto('Eu queria entender se meu marido me traiu.')?.hipoteses[0].evento, 'desconfianca');
  assert.equal(lerRelato('Não consigo superar o fim do namoro').retrato.assunto, 'relacao');
});

test('palavras escolhidas explicitamente ficam separadas do relato bruto e podem ser apagadas', () => {
  const n = lerRelato('Ontem conversei com minha mãe. Quero entender.').narrativa;
  const r = revisar(n);
  r.detalhe = '  Não quero deixar de me priorizar.  ';
  r.pergunta = 'Como manter meus limites?';
  const c = confirmar(r, { area: 'familia' });
  assert.equal(c?.detalhe, 'Não quero deixar de me priorizar.');
  assert.equal(c?.pergunta, 'Como manter meus limites?');
  const ed = revisar(n, c);
  ed.detalhe = ''; ed.pergunta = '';
  const novo = confirmar(ed, { area: 'familia' });
  assert.equal(novo?.detalhe, undefined);
  assert.equal(novo?.pergunta, undefined);
  assert.equal(c?.pergunta, 'Como manter meus limites?');
});

test('trocar o assunto arquiva o passo anterior, libera o novo e preserva as mesmas cartas', () => {
  const s = abrirSessao({ modo: 'guiado', tiragem: 'tres-quick-insight', retrato: { area: 'trabalho', assunto: 'busca' } });
  s.passo = { texto: 'Preparar entrevista', quando: '', volta: null };
  s.leitura.contexto = 'Entrevista';
  const novo = contar(s, { area: 'perda', assunto: 'luto' }, 'geral');
  assert.equal(novo.passo, null);
  assert.equal(novo.leitura.contexto, '');
  assert.equal(novo.versoes[0].contexto, 'Entrevista');
  assert.equal(novo.versoes[0].passo?.texto, 'Preparar entrevista');
  assert.equal(novo.mesas, s.mesas);
  assert.equal(s.passo.texto, 'Preparar entrevista');
});
