// Gera src/tiragens/catalogo.json a partir do corpus e da camada de papéis.
import { readFileSync, writeFileSync } from 'node:fs';
import { CAMADAS, FAMILIAS, FORA } from '../src/tiragens/papeis.ts';
const corpus = JSON.parse(readFileSync('docs/pesquisa/tiragens-corpus.json', 'utf8')), fontes = JSON.parse(readFileSync('docs/pesquisa/fontes.json', 'utf8'));
const por = new Map(corpus.map((v) => [v.id, v])), usados = new Set(), r2 = (n) => Math.round(n * 100) / 100, sai = [];
const vago = (s) => !s || /não detalha|não trata/.test(s);
for (const [id, c] of Object.entries(CAMADAS)) {
  const v = por.get(c.de ?? id); if (!v) throw new Error('sem corpus: ' + id); usados.add(v.id);
  const base = (c.casas ? c.casas.map(([n, nome, pergunta], i) => ({ n, nome, pergunta, x: 0, y: 0, rot: 0, ...(v.posicoes[i] ? { x: v.posicoes[i].x, y: v.posicoes[i].y, rot: v.posicoes[i].rot } : {}), n, nome, pergunta })) : v.posicoes ?? []);
  const pp = c.pp ? c.pp.split(' ') : [], quem = c.quem?.split(' ');
  if (pp.length && pp.length !== base.length) throw new Error(`${id}: ${pp.length} papéis para ${base.length} casas`);
  const casas = base.map((p, i) => { const k = { id: String(p.n), nome: p.nome, pergunta: p.pergunta, x: r2(c.xy ? c.xy[i][0] : p.x), y: r2(c.xy ? c.xy[i][1] : p.y), rot: p.rot || 0, papel: pp[i] ?? (String(p.n) === 'S' ? 'sig' : 'narra') }; if (quem && quem[i] !== '-') k.quem = quem[i]; return k; });
  for (const k of casas) { const sob = casas.find((o) => o !== k && o.x === k.x && o.y === k.y && casas.indexOf(o) < casas.indexOf(k) && o.papel !== undefined); if (sob) { const topo = casas.filter((o) => casas.indexOf(o) < casas.indexOf(k) && o.x === k.x && o.y === k.y).pop(); k[k.rot ? 'cruza' : 'sobre'] = topo.id; } }
  const ids = new Set(casas.map((k) => k.id)), rel = [];
  const tensoes = (c.t ?? '').split(' ').filter(Boolean).map((s) => s.split('-'));
  for (const q of v.relacoes ?? []) { const cs = q.cartas.map(String); if (!cs.every((x) => ids.has(x)) || cs.length < 2) continue; const ten = tensoes.findIndex((t) => t.length === cs.length && t.every((x) => cs.includes(x))); if (ten >= 0) tensoes.splice(ten, 1); rel.push({ casas: cs, tipo: ten >= 0 ? 'tensao' : cs.length === 2 ? 'par' : 'grupo', leitura: q.leitura, da: 'fonte', peso: ten >= 0 ? 3 : cs.length === 2 ? 2 : 1 }); }
  for (const t of tensoes) { if (!t.every((x) => ids.has(x))) throw new Error(id + ': tensão com casa inexistente ' + t); const n = (x) => casas.find((k) => k.id === x).nome.toLowerCase(); rel.push({ casas: t, tipo: 'tensao', leitura: `${n(t[0])} diante de ${n(t[1])}`, da: 'jogo', peso: 3 }); }
  const lista = (o) => (Array.isArray(o) ? o.map(String).filter((x) => ids.has(x)) : []);
  let puser = lista(v.ordem_distribuicao), ler = c.ler ?? lista(v.ordem_leitura); if (puser.length !== casas.length) puser = casas.map((k) => k.id); if (new Set(ler).size < casas.length - (ids.has('S') ? 1 : 0)) ler = puser.slice();
  const n = c.n ?? v.n_cartas, sig = c.sig ?? (/^não usa|^Opcional/.test(v.significador ?? 'não usa') ? 'nao' : 'antes');
  const total = casas.length || n, m = total <= 1 ? [2, 4] : total <= 3 ? [5, 10] : total <= 7 ? [10, 20] : total <= 14 ? [20, 40] : total <= 26 ? [30, 60] : [60, 120];
  const nosso = c.xy || (v.lacunas ?? []).some((l) => /aproximad|nossa|não visto|não carregou|não descreve|não dá o desenho|não indicada|não transcritas/i.test(l));
  const invTxt = vago(v.inversoes) ? 'A fonte não trata de cartas invertidas nesta tiragem.' : v.inversoes;
  sai.push({ id, versao: 1, familia: FAMILIAS[c.cod], cod: c.cod, nome: c.nome ?? v.nome, resumo: c.r, autor: v.autor, obra: v.obra, ano: String(v.ano), fonte: v.fonte_id, localizador: v.localizador, escola: v.escola ?? '', linhagem: v.linhagem ?? '', historica: !!c.hist,
    finalidade: vago(v.finalidade) ? '' : v.finalidade, limites: vago(v.limitacoes) ? '' : v.limitacoes, intencoes: c.in, nivel: c.nv, minutos: m,
    cartas: n, subconjunto: c.sub ?? (/22 arcanos maiores/.test(v.subconjunto) ? 'maiores' : 'todas'), processo: c.proc ?? 'simples', etapas: c.et ?? [],
    preparacao: vago(v.preparacao) ? '' : v.preparacao, corte: vago(v.corte) ? '' : v.corte, cortes: /três vezes/.test(v.corte ?? '') ? 3 : 1, inversoes: { fonte: invTxt, padrao: c.inv ?? /^Usadas|invertida|mesma energia/i.test(v.inversoes ?? '') },
    significador: sig, significadorTexto: sig === 'nao' ? '' : v.significador ?? '', ...(c.sigCasa ? { significadorCasa: c.sigCasa } : {}),
    casas, ordem: { por: puser, virar: vago(v.ordem_revelacao) ? '' : v.ordem_revelacao, ler }, relacoes: rel, procedimento: v.procedimento ?? [], regras: v.regras_especiais ?? [], encerramento: vago(v.encerramento) ? '' : v.encerramento,
    divergencias: v.divergencias ?? [], adaptacoes: c.ad ?? [], lacunas: v.lacunas ?? [], desenho: nosso ? 'nosso' : 'fonte' });
}
const sobra = corpus.filter((v) => !usados.has(v.id) && !(v.id in FORA)).map((v) => v.id); if (sobra.length) console.log('sem destino:', sobra.join(' '));
for (const id in FORA) if (!por.has(id)) console.log('fora sem corpus:', id);
const usadas = new Set(sai.map((t) => t.fonte));
writeFileSync('src/tiragens/catalogo.json', JSON.stringify(sai)); writeFileSync('src/tiragens/fontes.json', JSON.stringify(fontes.map(({ id, autor, titulo, ano, edicao, url, acesso, data_consulta, o_que_foi_lido, licenca }) => ({ id, autor, titulo, ano: String(ano), edicao, url, acesso, data: data_consulta, lido: o_que_foi_lido, licenca, usada: usadas.has(id) }))));
console.log(sai.length, 'tiragens,', new Set(sai.map((t) => t.cod)).size, 'famílias,', readFileSync('src/tiragens/catalogo.json').length >> 10, 'kB');
