# Guia de cenas — como gravar uma carta

Cada carta é uma cena 3D pequena, impressa como xilogravura colorida. A imagem parada, a animação e a janela em
profundidade saem da mesma cena. Leia `src/gravura/nucleo.ts`, `figura.ts`, `coisas.ts`, `bichos.ts` e os seis exemplos
de `src/cartas/recorte.ts` antes de escrever.

## Contrato de cada carta

```ts
import { carta, ficha } from './registro';
carta('c03', (c) => { /* monta a cena; registra c.anima((p, t) => {...}) */ });
ficha('c03', { descricao, acao, reacao, repouso, reduzido, simbolos: [...], conta: { taça: 3 }, som: [[0.1, 'brinde', 1, 0.6], ...], divergencia });
```

- `p` vai de 0 a 1. **Em p = 1 a cena está em repouso e é a imagem da carta.** Nada pode depender de `t` quando p = 1
  (multiplique oscilações por `(1 - p)` ou use `p >= 1 ? 0 : ...`). A animação chega ao repouso com suavidade.
- `c.dur` em segundos (4 a 7). `c.vista = { cx, cy, alt, inclina, fov }`: `alt` é a altura do quadro em metros no plano z = 0.
  Proporção do quadro 63 × 104 (retrato). Uma pessoa mede 1,70. Quadro com uma figura em pé: cy ≈ 1.0, alt ≈ 2.4, inclina 3 a 6.
- A composição de 1909 manda: posição, lado, direção do olhar, contagem e gesto. Desenhe com identidade própria
  (paleta, trajes e rostos nossos), sem copiar a imagem.
- Ação principal exclusiva da carta + reação secundária. Se a animação servisse a outra carta, redesenhe.
- `c.ancora(nome, obj, [x,y,z] local, raio, () => V(dx, dy, 0))` marca **gestos** que a leitura vai iluminar. Mínimo 3 por
  carta, com nomes curtos em português dizendo o gesto ("mãos que oferecem", "taças tombadas"). Todo olhar de figura recebe
  âncora `olhar...` com direção **em tela** (x para a direita de quem vê, y para cima). Também marque direção de quem anda.
- `taca/bastao/espada/ouro` já entram na contagem. Use `{ conta: false }` para objetos que não são o símbolo do naipe.
- Sem nudez: use panejamento leve, cabelo, folhagem ou túnica e registre em `divergencia`. Crianças sempre vestidas.
  Sem sangue nem violência gráfica. Tons de pele variados (`T.pele1..4`) sem relacionar pele a caráter ou naipe.

## Convenções

- Eixos da cena: x direita de quem vê, y cima, z para quem vê. Chão em y = 0. Fundo em z negativo (−5 a −9).
- `figura(c, { em, gira, ... })`: gira 0 = de frente; **90 = olha para a direita de quem vê**; −90 esquerda; 180 costas.
- Lado `D` = direita DA FIGURA = −x local (à esquerda de quem vê quando está de frente). `E` = +x local.
- Alvos de mão/pé são locais da figura. Converta com `f.local([x,y,z] do mundo)`; objetos vão em `c.raiz` ou no grupo da figura.
- Segurar haste: `{ em: ponto, eixo: direção da haste para onde aponta o polegar }` fecha o punho. Outras: `gesto: 'aberta' |
  'relax' | 'bencao' | 'aponta' | 'concha' | 'pinca' | 'plana' | 'prece'` com `dir` (dedos) e `palma` (normal da palma). `polo` = para onde vai o cotovelo.
- Pose em pé: quadril y 0.925, tornozelos y 0.075. Sentada: `quadril [0, 0.60, 0]`, `pes { D: [-0.14, 0.075, 0.42], E: [0.14, 0.075, 0.42] }`.
  Ajoelhada: quadril y 0.45, pés para trás com `pD: 60`, joelhos com polo para baixo/frente.
- `cabeca: [guinada, inclinação, rolamento]` em graus; guinada + = para +x local; inclinação + = para baixo.
- `rosto`: olhar [x, y] −1..1, palpebra 0..1 (0 fechada), sobr −1 aflita..1 severa, boca −1..1, aberta 0..1, idade 0..1, venda.
- Traje: `tunica, manga, mangaTipo, saia {comp 0..1, roda, pregas, barra:[v0,v1,cor]}, sobre, calca, bota (null = descalço), botaAlt, cinto, capa, ombreira, gola, faixa, barba`.
- Bichos olham para +x; `gira: 180` vira para a esquerda. `Cavalo` tem poses parado/passo/galope/empina, `cabecar`, `pernas`, `rabo`, `redea`; cavaleiro senta com quadril em y ≈ 1.60 (escala 1).
- Tecido: `f.vento` (−1..1) e `f.fase` animam capa, saia e mechas (chame `f.pose({})` depois de mudar).
- `TintaOp.traco`: direção da goiva. `u` = linhas ao longo do comprimento (tecido, cabelo), `v` = anéis (membros), x/y/z = eixos, `n` = sem hachura.
- Padrões: bolas, flores, losangos, listras, xadrez, pentagrama, tijolos, madeira, agua, escamas, relva, cruzes, estrelas, veios, folhas, malha, romas, uvas, ondas, faixas, salamandras, arminho, espiral.
  `esc` = repetições por metro (tecido de figura: 9 a 16; pedra: 3 a 6).
- Céu: `c.fundo = { a: topo, b: horizonte, tipo: 'liso'|'raios'|'faixas'|'noite'|'chuva'|'neve'|'vento', c: cor do entalhe, n, forca, centro }`.
  O amarelo intenso de 1909 vira açafrão; varie céus entre cartas vizinhas do naipe.
- Para textos (TORA, letras da roda) use `desenhar(...)` + `mapa`.
- Prefira silhueta clara: rosto e mãos nunca cobertos por objeto; objetos do naipe inteiros dentro do quadro; diferença de valor entre figura e fundo.
- Orçamento: até ~200 mil triângulos e ~250 malhas por carta. Nada de `Math.random` (use `semente`).

## Verificar (obrigatório)

Servidor em http://127.0.0.1:5317 e navegador de provas já rodando. Não os reinicie.

```
node ferramentas/foto.mjs "audit/folha.html?ids=c03,c04&w=440&cols=4&p=0.3,1&conta=1" <saida.png no scratchpad> 1784 730
npx tsc --noEmit -p .
```

`w` = largura de cada carta, `p` aceita lista, `conta=1` confere quantos símbolos continuam visíveis em cada quadro.
Leia a imagem gerada e compare com a referência de 1909. Itere até ficar bom em três tamanhos: detalhe (w=700), mesa (w=220) e miniatura (w=110).

Procure: membros atravessando roupa ou objeto, mão que não toca o que segura, objeto flutuando, corte pelo quadro,
olhar na direção errada, contagem errada, símbolo espelhado, rosto encoberto, figura pequena demais, composição vazia.

## Mão da nuvem

`import { maoDaNuvem } from '../gravura/mao'` → `const m = maoDaNuvem(c, { em: pulso, de: 'direita'|'esquerda', esc: 3 a 5, gesto: 'punho'|'plana'|'concha', palma, pele, manga, barra })`.
`m.segura.em` é o ponto onde encaixa a haste (punho) ou a base (palma); `m.segura.desloca` é esse ponto relativo ao pulso, para animar `m.position`.
Prova dos animais e das mãos: `audit/bichos.html` (código em `audit/bichos.ts`).

## Animais

- `ave` com `pose: 'desce'` e `gira: 90` mostra as asas abertas para quem vê. `pousa` fica com as asas fechadas.
- `manta(c, cavalo, { cor }, { x: [ini, fim], comp })`: `comp` 0.45 a 0.72.
- Leão: a cabeça é um referencial próprio (`le.cg`), `le.boca(0..1)`, `le.juba.scale`, `le.cabecar(nuca, focinho)` em coordenadas do animal.

## Referências visuais (folhas do baralho de 1909, domínio público nos EUA; só para conferir iconografia)

As folhas usadas na conferência, o texto de Waite (*The Pictorial Key to the Tarot*, 1910) e o pedido original do projeto ficaram fora do
repositório. Nada disso é necessário para compilar ou testar.

## Regras de convivência

- Escreva somente no seu arquivo de cartas. Não altere `src/gravura/*`, `registro.ts`, `index.ts` nem `audit/*`. Se a biblioteca tiver
  um defeito que impeça a carta, crie um ajudante local no seu arquivo e relate no fim.
- Disco C: quase cheio: grave as provas sempre no MESMO nome de arquivo do scratchpad (`prova-<grupo>.png`), sobrescrevendo. Não instale nada.
- Uma prova por vez, até ~8 quadros por chamada, para concluir em poucos segundos.
