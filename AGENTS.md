# Guia para agentes de programação

Entrecartas: jogo de tarô em 3D, no navegador, sem servidor. Leia este arquivo e depois [docs/CONTINUIDADE.md](docs/CONTINUIDADE.md) e [docs/METODO.md](docs/METODO.md).

## Ramos

| Ramo | Conteúdo |
|---|---|
| `source` | todo o código-fonte. Trabalhe aqui ou em ramos tirados daqui |
| `main` | só a versão compilada, servida pelo GitHub Pages em https://felipepiscinasibipora-hue.github.io/tarot/. **Enviar para `main` publica na hora** |

Os dois ramos não têm histórico em comum: nunca faça merge entre eles.

## Do zero até rodar

Ambiente em que tudo foi conferido: Windows 11, Node.js 22.18.0, npm 10.9.3.

```
git clone --branch source --single-branch https://github.com/felipepiscinasibipora-hue/tarot.git entrecartas
cd entrecartas
npm ci
npm test
npm run dev
```

`npm run dev` abre em http://127.0.0.1:5317. `npm run build` gera a versão pública em `dist`. Use `npm ci`, não `npm install`: as versões exatas estão em `package-lock.json`. Não há chaves, variáveis de ambiente nem serviços externos.

## Testes

- Lógica: `npm test`, depois de `npm run build`. São 155; sem `dist`, o que examina a versão pública é pulado.
- Base de textos: `node ferramentas/valida-fundo.mjs` e `node ferramentas/valida-perguntas.mjs`.
- Tela: exigem Microsoft Edge no caminho escrito em `ferramentas/navegador.mjs` (fora do Windows, troque o caminho e `--use-angle=d3d11`; `testes/ponta/frio.mjs` também tem o caminho). Em terminais separados:

```
npm run build
npm run build:prova
npm run preview:prova
node ferramentas/navegador.mjs <pasta vazia para o perfil>
npm run test:ponta
```

Portas usadas: 5317 desenvolvimento, 5318 prova, 5319 prévia, 9333 navegador de prova.

## Conferir que o código reproduz o que está no ar

```
npm run build
git clone --depth 1 --branch main https://github.com/felipepiscinasibipora-hue/tarot.git ../no-ar
git diff --no-index --stat dist ../no-ar
```

Só podem aparecer `README.md`, `.nojekyll` e a pasta `.git`. Os dois primeiros não saem da compilação: há cópia em `publicacao/`. O `.gitattributes` desliga a conversão de fim de linha, porque ela mudaria os bytes gerados.

Commit de `main` conferido: `f2ee2bb4e30db6f5ed30b79bd0d8490898082ccd`.

## Publicar

Só com autorização do dono do projeto. Num clone de `main`, troque o conteúdo pelo de `dist` mais o de `publicacao/`, faça o commit e envie.

## Recursos e como são gerados

Não há modelos, texturas nem áudios importados: tudo nasce do código. Os arquivos gerados já estão no ramo; só refaça se mudar a origem.

| Recurso | Origem | Como refazer |
|---|---|---|
| 78 cenas, modelos e animações | `src/cartas`, `src/gravura` | nada a gerar, rodam no jogo |
| Shaders | `src/gravura/prensa.ts`, `src/palco` | nada a gerar |
| Sons | `src/som/som.ts` (sintetizados) | nada a gerar |
| `public/cartas/**`, `ancoras.json`, `fichas.json` | `audit/assar.ts` | com `npm run dev`, abra `/audit/assar.html?ids=todas&salva=1` e espere o título "pronto". Grava por cima; os bytes podem variar com navegador e placa de vídeo |
| `public/ambiente.dat` | `ferramentas/ambiente.mjs` | com `npm run dev` e `navegador.mjs` ligados. Refazer ao trocar o Three.js |
| `public/icones/*.png` | `public/icones/icone.svg` | `ferramentas/icones.mjs`, com `navegador.mjs` ligado |
| `src/tiragens/catalogo.json`, `fontes.json` | `docs/pesquisa/*.json` | `node ferramentas/catalogo.mjs` |

## Onde fica cada parte

- Interpretação: `src/leitura` (`motor.ts`, `retrato.ts`, `explica.ts`, textos em `fundo/`). Regras fixas, sem modelo de linguagem.
- Tiragens: `src/tiragens`, com [catálogo](docs/CATALOGO-DE-TIRAGENS.md).
- Bibliografia: `docs/pesquisa/fontes.json`, `src/tiragens/fontes.json` e `src/app/fontes-ui.ts`.
- Mesa 3D e em imagens: `src/palco`. Telas: `src/app`. Sorteio e sessão: `src/jogo`.
- Galeria das animações: `/audit/galeria.html`, só no desenvolvimento.

## Tecnologias e licenças

| Tecnologia | Versão | Licença | Uso |
|---|---|---|---|
| Three.js | 0.188.0 | MIT | 3D, vai no jogo |
| Alegreya Sans, Grenze, Grenze Gotisch (`@fontsource`) | 6.0.1 | OFL 1.1 | letras, vão no jogo |
| TypeScript | 7.1.2 | Apache 2.0 | desenvolvimento |
| Vite | 8.4.6 | MIT | compilação |
| `@types/three` | 0.188.0 | MIT | desenvolvimento |
| puppeteer-core | 26.3.0 | Apache 2.0 | testes de tela |

Textos completos do que vai no jogo: [public/licencas.txt](public/licencas.txt). O código e a arte próprios estão como `UNLICENSED` no `package.json`: nenhuma licença de uso foi concedida a terceiros.

## Regras que valem para qualquer mudança

- O sorteio acontece uma vez, em `src/jogo/sorteio.ts`. O palco só mostra.
- Nada do que a pessoa escreve sai do aparelho. Sem chaves, contas ou serviços pagos.
- Não invente página, citação, tradição ou consenso. Não copie arte nem texto protegido.
- Morte, Diabo e Torre em tom sóbrio. Nada de medo, dependência ou decisão médica, jurídica ou financeira.
- Testes só com dados fictícios. Ferramentas de `audit/` e o piloto ficam fora da versão pública.
