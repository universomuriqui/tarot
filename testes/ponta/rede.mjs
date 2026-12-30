// Prova em modo 2D. Usa o navegador e o alvo de testes configurados em passeio.mjs.
import { abrir } from '../../ferramentas/passeio.mjs';
const o = await abrir({ w: 320, h: 780, toque: true, caminho: '?semente=7',
  ajustes: { palco: '2d', movimento: 'nao', mudo: true, texto: 1.25 } });
const { p } = o, falhas = [];
let ok = 0;
const conferir = (nome, valor) => valor ? ok++ : falhas.push(nome);
const tocar = async (rotulo) => { await o.toca(rotulo, 100); await o.livre(); };
const acesa = () => window.app.palco.ligados?.f && window.app.palco.ligados.r.length === 2;
try {
  await o.ate(() => !!window.app?.palco);
  for (const passo of ['Começar uma leitura', 'Trabalho', 'Procurar emprego', 'Já basta']) await tocar(passo);
  await p.evaluate(() => { location.hash = '#/tiragem/cruz-celta-bunning'; });
  await o.ate(() => location.hash.includes('cruz-celta') && document.querySelector('#folha')?.innerText.includes('Usar esta'));
  for (const passo of ['Usar esta', 'Pegar o baralho', 'Embaralhar', 'Dispor', 'Abrir todas', 'Síntese']) await tocar(passo);
  await p.waitForSelector('.rede-par', { timeout: 7000 });
  const postas = await p.evaluate(() => JSON.stringify(window.app.s.mesas[0].postas));
  conferir('um único par visível e detalhe recolhido', await p.evaluate(() =>
    document.querySelectorAll('.rede-face img').length === 2 && document.querySelector('#rede-detalhe').hidden));
  await p.focus('.rede-par');
  await p.keyboard.press('Enter');
  conferir('Enter abre e acende o par', await o.ate(acesa, 2000));
  const tipo = await p.$eval('.rede', (e) => e.dataset.tipo);
  await p.$eval('.rede-tipos [aria-pressed=false]', (e) => e.scrollIntoView({ block: 'center' }));
  await p.tap('.rede-tipos [aria-pressed=false]');
  conferir('toque alterna convergência e contraste', await o.ate((antes) =>
    document.querySelector('.rede').dataset.tipo !== antes, 1500, tipo));
  const total = await p.$eval('.rede-nav small', (e) => Number(e.textContent.split(' de ')[1]));
  conferir('há comparações suficientes para ligar as dez casas', total >= 9);
  for (const width of [320, 390, 1200]) {
    await p.setViewport({ width, height: 780, isMobile: true, hasTouch: true });
    const vistas = new Set();
    for (let i = 0; i < total; i++) {
      await p.focus('.rede-nav .vira');
      await p.keyboard.press('Enter');
      await o.ate(acesa, 1500);
      const estado = await p.evaluate(async () => {
        const r = document.querySelector('.rede'), a = window.app;
        const imagens = [...r.querySelectorAll('.rede-face img')];
        await Promise.all(imagens.map((img) => img.decode()));
        const ligadas = a.palco.ligados?.r ?? [];
        return { id: a.acesa, foco: document.activeElement.dataset.k,
          cabe: r.scrollWidth <= r.clientWidth + 1 && r.getBoundingClientRect().right <= innerWidth + 1,
          par: imagens.length === 2 && r.querySelectorAll('.rede-ponto').length === 2 &&
            !r.querySelector('#rede-detalhe').hidden && a.palco.ligados?.f && ligadas.length === 2 &&
            imagens.every((img, j) => {
              const carta = a.s.mesas[0].postas.find((x) => x.casa === ligadas[j].casa);
              return img.src.endsWith('/' + carta.id + '.webp') && img.parentElement.classList.contains('inv') === !!carta.inv;
            }) };
      });
      vistas.add(estado.id);
      conferir(width + ' px, par ' + i, estado.foco === 'rede-nav1' && estado.cabe && estado.par);
    }
    conferir(width + ' px percorre todos os pares', vistas.size === total);
  }
  await p.click('#rede-detalhe .voto');
  conferir('origem abre', await o.ate(() => !!document.querySelector('dialog[open]'), 1500));
  await p.keyboard.press('Escape');
  await tocar('Casas, símbolos e fontes');
  await p.$eval('.para-voce details[open] details summary', (x) => x.click());
  await p.waitForSelector('.para-voce details [aria-label="Não é isso"]', { visible: true, timeout: 2000 });
  await p.click('.para-voce details [aria-label="Não é isso"]');
  conferir('recusa atualiza a síntese e limpa o fio anterior', await o.ate(() =>
    !window.app.acesa && !window.app.palco.ligados && document.querySelector('.para-voce').textContent.includes('Reintegrar'), 1800));
  conferir('cartas preservadas', postas === await p.evaluate(() => JSON.stringify(window.app.s.mesas[0].postas)));
} catch (e) { falhas.push(String(e.stack ?? e).slice(0, 850)); }
falhas.push(...o.erros.slice(0, 3));
console.log(JSON.stringify({ prova: 'relações visuais', ok, falhas }));
await o.fim();
process.exitCode = falhas.length ? 1 : 0;
