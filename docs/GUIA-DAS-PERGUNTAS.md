# Guia das perguntas por assunto e gesto

O jogo mede, em cada carta, oito gestos desenhados. Quando a pessoa conta o assunto (por exemplo, "procurar emprego"), a carta faz a ela **uma pergunta que só cabe naquele assunto e que nasce daquele gesto**. São 43 assuntos × 8 gestos × 2 lados.

| Chave | Lado `-` (o que a carta mostra) | Lado `+` |
|---|---|---|
| `gente` | figura sem companhia | mais de uma pessoa na cena |
| `maos` | mãos que seguram, cruzam, escondem | mãos que oferecem ou soltam |
| `corpo` | corpo parado, sentado, preso | corpo em ação |
| `olhar` | olhar baixo, vendado ou para dentro | olhar ao longe ou para outra pessoa |
| `peso` | carga, armadura, ferida | corpo solto, sem carga |
| `chao` | falta de apoio, pé no ar, água | chão firme, pedra, assento |
| `rumo` | figura que fica | figura que parte |
| `luz` | cena escura, velada, fechada | cena à plena luz |

Os assuntos e seus nomes estão em `src/leitura/retrato.ts` (`ASSUNTOS`).

## Como aparece

> **A pergunta desta carta** (porque há mãos que seguram, e você trouxe a busca por trabalho)
> *Que parte da sua experiência você tem deixado de fora do currículo por achar que não conta?*

## Como escrever

- A pergunta traduz o gesto para uma cena real do assunto. `maos-` em "procurar emprego" não fala de mãos: fala do que se retém. Não cite o gesto nem a carta.
- Concreta: dá vontade de responder com um nome, um dia, um lugar, um número, uma frase.
- Aberta: nunca se responde só com sim ou não. Comece de formas variadas (que, quem, quando, onde, como, quanto, o que, qual, em que, desde quando, se…).
- Sem acusar, sem supor culpa, sem conselho disfarçado, sem "por que você não…". Em luto e perda, com delicadeza e sem pressa.
- 7 a 24 palavras, português do Brasil falado, sem marcar o gênero de quem lê ("sozinho", "cansada").
- Os dois lados do mesmo gesto fazem perguntas de fato diferentes, e não a mesma pergunta virada do avesso.
- **Teste da troca:** se a pergunta serviria para outro assunto, reescreva.
- Nada de saúde, processo judicial, investimento ou aposta.

Formato: `{ "area": { "assunto": { "gente-": "…?", "gente+": "…?", "maos-": …, "luz+": … } } }`

Conferir: `node ferramentas/valida-perguntas.mjs caminho.json` (0 problemas).
