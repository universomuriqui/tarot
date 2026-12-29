# Continuidade

## Estado em 27/12/2026

Jogo completo e no ar em https://felipepiscinasibipora-hue.github.io/tarot/, repositório público `felipepiscinasibipora-hue/tarot`, com a versão pronta no ramo `main` e o código-fonte completo no ramo `source`. Instruções exatas em [AGENTS.md](../AGENTS.md).

## Decisões

| Decisão | Motivo |
|---|---|
| Nome Entrecartas (provisório) | o jogo trata do que acontece entre as cartas. Falta conferir registro de marca |
| Gravura em madeira | entre os três conceitos em `direcao-de-arte/tres-conceitos-celular.png` (gravura, papel recortado e esmalte noturno), o contorno preto é o que mantém gestos, moedas e rostos legíveis no celular |
| Three.js com TypeScript, sem servidor | medições no relatório de testes |
| Cartas em 3D impressas como gravura | a mesma cena gera a imagem parada e a viva, então as duas nunca divergem |
| O palco nunca decide cartas | o sorteio acontece uma vez, em `src/jogo/sorteio.ts`; 3D e imagens só mostram |
| Leitura por regras, sem modelo de linguagem | funciona sem internet, sem chave e sem custo, e cada frase aponta a carta e a fonte |
| O relato da pessoa é lido por lista de palavras, no aparelho | personaliza sem enviar nada a ninguém. O jogo mostra o que reconheceu, e a pessoa corrige |
| Uma linha só: imagem de 1909 e tronco inglês | está em [METODO.md](METODO.md), com os cinco livros e as seis perguntas por carta |
| Toda luz explica alguma coisa | a tabela está em [METODO.md](METODO.md). Efeito sem função ficou de fora |
| Figuras nuas do original aparecem vestidas | registrado em `divergencia`, em `src/cartas/fichas.json` |
| Luz ambiente gravada em `public/ambiente.dat` | poupa cerca de 1 s na primeira visita. Ao trocar a versão do Three.js, rode `node ferramentas/ambiente.mjs`; enquanto isso não for feito, o jogo calcula a luz sozinho |

## Onde está cada coisa

- `src/cartas`: as 78 cenas, fichas e pontos de luz. `src/gravura`: a técnica de impressão.
- `src/leitura`: motor. `retrato.ts` lê a situação, `explica.ts` monta a explicação e `fundo/` guarda a base (78 cartas, cerca de 59 mil palavras, e 704 perguntas). Para mudar textos, siga [GUIA-DA-BASE.md](GUIA-DA-BASE.md) e [GUIA-DAS-PERGUNTAS.md](GUIA-DAS-PERGUNTAS.md) e rode `node ferramentas/valida-fundo.mjs`. `src/tiragens`: catálogo e fontes. `src/jogo`: sorteio e sessão.
- `src/palco`: mesa 3D e mesa em imagens. `luz.ts` cuida de velas, brilho, partículas e da faísca da Síntese. `src/app`: telas. `src/som`: sons sintetizados.
- `docs/pesquisa`: corpus de 109 variantes, 62 fontes, psicologia e referências de mesa.

## Progresso das cartas

78 de 78 com imagem, verso, animação, reação, repouso, versão reduzida, descrição, símbolos e fonte. Acabamentos de desenho que ainda dá para melhorar: Quatro, Seis, Dez, Doze e Treze de Paus; Imperatriz, Carro, Eremita e Justiça; Ás, Sete, Nove, Dez, Doze e Quatorze de Copas; Nove, Doze e Quatorze de Espadas; Cinco, Seis, Dez e Doze de Ouros.

## Próxima tarefa concreta

Abrir o link num celular físico, fazer uma leitura de dez cartas e anotar se embaralhar e virar cartas é fluido em "Automático". Se não for, baixar o padrão de aparelhos com toque de "média" para "econômica" em `qualidade()`, em `src/app/app.ts`.
