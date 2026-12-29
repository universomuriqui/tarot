# Guia para escrever a base detalhada de uma carta

Leia antes: `docs/METODO.md` e o modelo pronto em `src/leitura/fundo/m2.json` (A Torre). Escreva no mesmo padrão, com imagens próprias de cada carta.

## O que cada campo é e onde aparece no jogo

| Campo | Conteúdo | Como o jogo usa |
|---|---|---|
| `ess` | 32 a 70 palavras. O que a carta representa, partindo do que se vê. Diz o centro e o limite dela. | parágrafo sob "O que ela representa" |
| `sim` | 3 pares `[lugar, sentido]`. O lugar vem **copiado letra por letra** de [LUGARES QUE A LUZ SABE ACHAR]. | toca-se no item e a luz vai ao ponto da gravura |
| `liv.m`, `liv.mi` | Mathers 1888, direita e invertida, traduzido e curto | "Mathers, 1888: …" |
| `liv.t` | só nas cartas de 2 a 10: `["Senhor do/da …", paráfrase curta]` do Livro T | "Livro T: Senhor da Tristeza; …" |
| `liv.c` | só se [CASE 1933] existir e disser algo próprio | "Case, 1933: …" |
| `liv.b` | Bunning 1995, em palavras suas, 3 a 20 palavras | "Bunning, 1995: …" |
| `ac` | 18 a 55 palavras. Onde esses livros concordam, onde discordam e que caminho seguimos, com o motivo na imagem | parágrafo sob "Onde os livros concordam" |
| `ar` | 8 áreas × `[como, cuidado, passo]` | "No trabalho, pode aparecer como **{como}**. O risco é **{cuidado}**. Um passo possível: **{passo}**." |
| `mo` | 4 momentos: `comeco`, `meio`, `travado`, `fim` | "Você contou que está travado: **{…}**." (oração) |
| `se` | 5 sentimentos: `medo`, `tristeza`, `raiva`, `duvida`, `esperanca` | "Para o medo que você marcou: **{…}**." (oração) |
| `bu` | 5 buscas: `entender`, `escolher`, `agir`, `conversar`, `aceitar` | "Para agir: **{…}**." (oração, pode ser no imperativo com "você") |
| `pes` | "alguém que…": como a carta descreve uma pessoa pela atitude, nunca por aparência, gênero ou idade | casa do outro |
| `iv` | 22 a 55 palavras. A carta invertida: mesmo gesto com menos acesso, atrasado, em excesso ou para dentro. Nunca o simples contrário | parágrafo quando invertida |

Áreas: `amor` (casal, paquera, separação), `familia`, `trabalho`, `dinheiro`, `estudo` (estudo e criação), `escolha` (uma decisão qualquer), `perda` (luto, fim, saudade), `eu` (relação consigo).

`ess`, `iv` e `ac` são frases inteiras com maiúscula e ponto. Os demais começam em minúscula e não levam ponto final.

## Como escrever

- Português do Brasil, concreto, falado por gente culta e simples. Uma pessoa sem estudo de tarô entende de primeira.
- **Teste da troca:** se a frase serviria para outra carta, reescreva. Cada frase nasce de um detalhe da imagem ou de um sentido dos livros daquela carta.
- **Teste do dia seguinte:** o `passo` cabe em até uma semana, custa pouco, dá para desfazer e se sabe quando foi feito. Nada de "refletir sobre", "buscar equilíbrio", "confiar no processo".
- `como` descreve uma situação reconhecível daquela área, e não um conceito.
- `cuidado` é o excesso ou o engano próprio **daquela** carta.
- Cartas boas têm limite; cartas duras têm saída que não apaga a dureza. Morte, Diabo, Torre, Três, Nove e Dez de Espadas: sóbrias, sem susto e sem consolo fácil.
- Em `perda` nunca apresse, nunca diga que foi para o bem.
- Em `dinheiro`, nada de investir, apostar ou prometer ganho. Organizar, conversar, medir, adiar, pedir ajuda a quem entende.
- Sem adjetivo que marque o gênero de quem lê: não "você está sozinho/cansada/pronto", e sim "sem companhia", "com cansaço". Pessoas da cena seguem o que a gravura mostra; na dúvida, "a figura".
- Sem previsão: "pode", "talvez", "costuma", sem repetir a mesma muleta em toda frase.
- Proibido: destino, energia, vibração, universo, cura, jornada, ressignificar, empoderar, gratidão, positivo/negativo, garantia, travessões, reticências, "não é X, é Y" em série, listas de três em toda frase.
- Nada de conselho médico, jurídico ou de investimento.
- Não copie frases dos livros nem de Bunning (obra protegida). Paráfrase curta, com palavras suas. Não atribua a um livro o que não está no dossiê.
- Aspas dentro do texto: use “ ”.

## Conferir

```
node ferramentas/valida-fundo.mjs caminho/do/arquivo.json
```

Só está pronto com 0 problemas. Depois releia três cartas em voz alta, com o texto encaixado nas frases da tabela acima, e corrija o que soar torto.
