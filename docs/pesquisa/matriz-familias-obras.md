# Tiragens: famílias, obras e o que cada fonte sustenta

Consulta feita em 27/12/2026. Os dados completos estão em `tiragens-corpus.json` (109 variantes) e as fontes em `fontes.json` (62 registros).

## Como a contagem foi feita

- Uma obra só conta quando li nela, ou na página do próprio autor, as posições e a ordem de uso. Resenha, sumário e memória não contam.
- Tradução, reimpressão ou outro texto do mesmo autor contam como uma obra. Por isso `Waite` inclui o livro assinado como Grand Orient, e `Papus` inclui o original francês e a tradução inglesa.
- Páginas sem autoria identificável ficam no corpus com `conta_na_matriz: false`. São três: Astrocentro, The Willow Path e o folheto Livre du Destin, lido só em segunda mão. O lance de doze de Etteilla (1770) também fica fora, porque é para baralho comum e o texto está em parte ilegível.
- "Aninhada" quer dizer que a obra descreve aquilo dentro de outro método, como as 12 casas na segunda operação da Abertura da Chave. Não entra no total.
- Duas obras independentes não provam consenso. A coluna de observação diz quando elas têm a mesma origem ou só compartilham o nome.

Nas coordenadas do corpus, `x` é medido em larguras de carta, `y` em alturas, `y` cresce para cima e `rot: 90` é a carta atravessada. Quando o desenho não foi conferido, o campo `lacunas` avisa.

## Famílias

| Família | Código | Variantes | Obras independentes | Quais | Observação |
|---|---|---:|---:|---|---|
| Uma carta | 1C | 3 | 3 | Bunning, Gomes, Personare (aninhada também em Macedo) |  |
| Duas cartas (pares) | 2C | 3 | 3 | Muchery, Wen, Macedo (aninhada também em Gong) |  |
| Três cartas | 3C | 10 | 10 | Case, Foli, Bunning, Wen, Greer, Gong, Dias, Gomes, Macedo, Personare |  |
| Cruz simples (4 ou 5) | CZ | 13 | 10 | Minetta, Wirth, Muchery, Wen, Louis, Dias, Gomes, Macedo, Angel Paths, Greer | Wirth, Wen, Louis, Dias, Gomes, Macedo e Greer descrevem a cruz de Péladan; as demais são cruzes diferentes |
| Cruz Celta | CC | 8 | 6 | Waite, Bunning, Wen, Esselmont, Personare, Angel Paths | 6 obras e 6 arranjos distintos (Wen reproduz dois); todos derivam da cruz de Waite |
| Ferradura de sete | FE | 7 | 7 | Wen, Moore, Reed, Kenner, Personare, Angel Paths, Ní Dhuinn | Moore, Kenner e Reed dão quase a mesma lista de posições e devem ter origem impressa comum; contando-as como uma, são 5 linhagens |
| Formação em V | VF | 1 | 1 | Wen |  |
| Decisão e dois caminhos | DE | 7 | 7 | Minetta, Gong, Dias, Eddy, Macedo, Personare, Gina (Incandescent) (aninhada também em Greer) |  |
| Relacionamento | RE | 7 | 7 | Wen, Greer, Gomes, Dias, Gong, Macedo, Angel Paths |  |
| Espelho e autoimagem | ES | 4 | 4 | Angel Paths, Landis, Moore, Macedo | quatro desenhos diferentes; não existe um "espelho" canônico |
| Quadrado de nove | Q9 | 2 | 2 | Wen, Ellershaw | dois princípios diferentes: níveis e tempos (Wen), áreas da vida (Ellershaw) |
| Mês, ano e outros ciclos | AN | 9 | 7 | Muchery, Vance, meg (Autostraddle), Esselmont, Gong, Moore, Wen (aninhada também em Case) | roda de 12 meses: 2 obras assinadas (meg e Vance); as outras são semana, período, estação ou plano do ano |
| Zodíaco e casas astrológicas | CA | 6 | 6 | Minetta, Muchery, Kurtzahn, Moore, Gomes, Wen (aninhada também em Book T/Crowley e Case) |  |
| Árvore da Vida | AV | 2 | 2 | Wen, Greer (aninhada também em Book T/Crowley e Case) | os sentidos das posições mudam por inteiro |
| Sim ou não | SN | 5 | 4 | Foli, Greer, Wen, Macedo (aninhada também em Gomes e Minetta) | cada obra usa uma convenção diferente |
| Abertura da Chave (Golden Dawn) | OK | 3 | 3 | Book T/Crowley, Case, Cicero | 3 obras, 1 linhagem; Cicero só descreve a primeira operação |
| Grande Figura (Etteilla) | GF | 2 | 2 | Mathers, Papus | 2 obras, 1 linhagem |
| Método das 42 cartas (Etteilla/Orsini/Waite) | 42 | 3 | 2 | Waite, Etteilla/Orsini | 2 obras, 1 linhagem: Waite adapta o texto francês |
| Métodos longos de 1888 (Mathers) | MA | 2 | 1 | Mathers |  |
| Método rápido de Papus | PR | 1 | 1 | Papus |  |
| Método elaborado de Papus | PE | 1 | 1 | Papus |  |
| Métodos antigos de contagem | AC | 2 | 1 | Mellet |  |
| Estrelas e figuras em torno do Significador | ET | 2 | 2 | Foli, Minetta | dois desenhos diferentes |
| Só arcanos maiores | AM | 2 | 2 | Waite, Pollack | dois métodos diferentes, não um consenso |
| Transição e mudança | TR | 2 | 2 | Thalassa/Moore, Graham | dois desenhos diferentes |
| Quadrados e colunas | QC | 1 | 1 | Muchery |  |
| Naipes e mundos | NM | 1 | 1 | Pollack |  |

São 27 famílias, das quais 20 aparecem em duas obras ou mais. Elas se dividem assim:

| Situação | Famílias |
|---|---|
| Duas obras ou mais, com desenho ou princípio reconhecível | uma carta, três cartas, cruz simples, Cruz Celta, ferradura, decisão, relacionamento, ano e ciclos, casas astrológicas |
| Duas obras ou mais, mas cada uma com desenho próprio | duas cartas, espelho, quadrado de nove, Árvore da Vida, sim ou não, estrelas, só arcanos maiores, transição |
| Duas obras ou mais, de uma só linhagem | Abertura da Chave, Grande Figura, método das 42 cartas |
| Uma obra só | formação em V, métodos longos de Mathers, rápido de Papus, elaborado de Papus, contagem antiga, quadrados e colunas, naipes e mundos |

## Matriz família × obra

X = lido na fonte. p = leitura parcial ou em segunda mão. a = aninhada em outro método. (x) = lido, mas fora da contagem.

| Obra | 1C | 2C | 3C | CZ | CC | FE | VF | DE | RE | ES | Q9 | AN | CA | AV | SN | OK | GF | 42 | MA | PR | PE | AC | ET | AM | TR | QC | NM |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Wen |  | X | X | X | p | X | X |  | X |  | X | X | X | X | p |  |  |  |  |  |  |  |  |  |  |  |  |
| Macedo | a | X | X | X |  |  |  | X | X | X |  |  |  |  | X |  |  |  |  |  |  |  |  |  |  |  |  |
| Gomes | X |  | X | X |  |  |  |  | X |  |  |  | X |  | a |  |  |  |  |  |  |  |  |  |  |  |  |
| Greer |  |  | X | X |  |  |  | a | X |  |  |  |  | X | X |  |  |  |  |  |  |  |  |  |  |  |  |
| Angel Paths |  |  |  | X | X | X |  |  | X | X |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Case |  |  | X |  |  |  |  |  |  |  |  | a | a | a |  | X |  |  |  |  |  |  |  |  |  |  |  |
| Gong |  | a | X |  |  |  |  | X | X |  |  | X |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Minetta |  |  |  | X |  |  |  | X |  |  |  |  | p |  | a |  |  |  |  |  |  |  | X |  |  |  |  |
| Muchery |  | X |  | X |  |  |  |  |  |  |  | p | X |  |  |  |  |  |  |  |  |  |  |  |  | X |  |
| Personare | X |  | X |  | X | X |  | X |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Dias |  |  | X | X |  |  |  | X | X |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Moore |  |  |  |  |  | X |  |  |  | X |  | X | X |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Book T/Crowley |  |  |  |  |  |  |  |  |  |  |  |  | a | a |  | X |  |  |  |  |  |  |  |  |  |  |  |
| Bunning | X |  | X |  | X |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Foli |  |  | p |  |  |  |  |  |  |  |  |  |  |  | X |  |  |  |  |  |  |  | p |  |  |  |  |
| Papus |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | p |  |  | X | X |  |  |  |  |  |  |
| Waite |  |  |  |  | X |  |  |  |  |  |  |  |  |  |  |  |  | X |  |  |  |  |  | p |  |  |  |
| Esselmont |  |  |  |  | X |  |  |  |  |  |  | X |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Etteilla/Orsini |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | X |  |  |  | (x) |  |  |  |  |  |
| Mathers |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | X |  | X |  |  |  |  |  |  |  |  |
| Pollack |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | X |  |  | X |
| Astrocentro (sem autor) |  |  |  | (x) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Cicero |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | p |  |  |  |  |  |  |  |  |  |  |  |
| Eddy |  |  |  |  |  |  |  | X |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Ellershaw |  |  |  |  |  |  |  |  |  |  | X |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Gina (Incandescent) |  |  |  |  |  |  |  | X |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Graham |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | X |  |  |
| Kenner |  |  |  |  |  | X |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Kurtzahn |  |  |  |  |  |  |  |  |  |  |  |  | X |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Landis |  |  |  |  |  |  |  |  |  | X |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Livre du Destin |  |  |  |  | (x) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Louis |  |  |  | X |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| meg (Autostraddle) |  |  |  |  |  |  |  |  |  |  |  | X |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Mellet |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | X |  |  |  |  |  |
| Ní Dhuinn |  |  |  |  |  | X |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Reed |  |  |  |  |  | X |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Thalassa/Moore |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | X |  |  |
| Vance |  |  |  |  |  |  |  |  |  |  |  | X |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Willow Path (autoria não identificada) |  |  |  |  |  |  |  |  |  |  |  | (x) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Wirth |  |  |  | X |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |

## Métodos históricos de fonte única que vale manter

Entram pelo valor histórico, com a fonte declarada, sem apresentar como prática comum.

- **Waite, 42 e 35 cartas (1910).** Descritos passo a passo no corpus. A origem é o Grand Etteilla atribuído a Julia Orsini (c. 1850), que também foi lido.
- **Mathers, três métodos (1888).** O terceiro é a Grande Figura de Etteilla.
- **Papus, rápido (7) e elaborado (19), de 1889.** O rápido é curto e cabe bem no jogo.
- **Mellet, contagem até catorze (1781).** É a consulta de tarô mais antiga que li, e junta sempre um trunfo a uma carta de naipe.
- **Abertura da Chave.** Uma linhagem só, a Golden Dawn, mas com três textos lidos.
- **Muchery, dez tiragens e as doze casas (1927).** Conferir direitos antes de reproduzir trechos.
- **Minetta, doze cartas para tarô (c. 1913).** O diagrama foi conferido na página.

## Variantes que mudam o procedimento ou a leitura

### Cruz Celta

| Fonte | 3 | 4 | 5 | 6 | Significador |
|---|---|---|---|---|---|
| Waite, 1910 | acima | abaixo | às costas da figura | à frente do olhar | sim |
| Personare | acima | abaixo | esquerda, passado | direita, futuro | não |
| Bunning; Gray segundo Wen | abaixo | esquerda, passado | acima | direita, futuro | Bunning não; Gray sim |
| Esselmont (Biddy Tarot) | esquerda, passado | direita, futuro | acima | abaixo | não |
| Folheto do Thoth, segundo Wen | acima | direita, futuro | abaixo | esquerda, passado | sim |
| Angel Paths | direita, passado distante | abaixo, passado recente | acima | esquerda, futuro | não |

- No diagrama de Waite o Significador olha para a esquerda. O futuro fica à esquerda e o passado à direita. Se a figura olhar para o outro lado, os lados se invertem.
- A folha de Benebell Wen chamada "Waite" troca os rótulos de 5 e 6 em relação ao livro. O jogo deve seguir o livro.
- A posição 9 é esperanças ou temores em Waite, orientação em Bunning e conselho no Personare. A posição 7 é a própria pessoa em Waite e conselho em Esselmont.
- Waite prevê continuação: se a décima carta for dúbia, ela vira o Significador de uma nova cruz.

### Ferradura e V

- Wen coloca a partir do vértice (1 a 7) e lê 6, 4, 2, 3, 5, 7, 1.
- Reed coloca tudo com a face para baixo e vira a carta 4 primeiro.
- O Personare começa pelo presente e troca o obstáculo por conselho; as outras começam pelo passado.
- O jogo precisa guardar três ordens separadas: colocar, virar e ler.

### Cruz de Péladan e Wirth

- Em Wirth a carta volta ao baralho a cada sorteio, então pode se repetir, e a quinta é calculada pela soma.
- Louis descreve a versão sem devolução. Gomes aceita sortear a quinta. O Astrocentro lê a segunda sempre como invertida.
- O Louco vale 22 em Wirth, Louis e Dias. Greer o soma como zero.

### Métodos longos

- **42 cartas:** Orsini tenta formar frase linha a linha e só avança se não conseguir. Waite lê as seis linhas inteiras.
- **35 cartas:** Waite manda ler da esquerda para a direita. O texto francês manda ler como na primeira série, da direita para a esquerda.
- **Papus:** a lista põe o apogeu na carta 2 e a queda na 4, mas a figura mostra o contrário. No método elaborado, os grupos 1–4, 4–7 e 7–12 se sobrepõem; Kurtzahn corrige para 1–4, 5–8 e 9–12.
- **Mathers, primeiro método:** o texto diz 11 e 24 cartas nos últimos montes, mas a distribuição descrita dá 12 e 23.
- **Abertura da Chave:** o Ás conta 11 em Book T, Crowley e Case, e 5 em Cicero.

### Sim ou não

Não há convenção comum. Cada fonte tem a sua:

| Fonte | Regra |
|---|---|
| Foli | quatro ases em até três tentativas de 13 cartas |
| Eden Gray, segundo Wen | três montes de até 13 cartas, parando no ás; direito ou invertido |
| Greer | três cartas; direita é sim, invertida é não, centro vale dois; empate fica indefinido |
| Vorel, publicada por Greer | o lugar onde cai a Roda da Fortuna: sim, em breve, demora ou não |
| Macedo | lista fixa de arcanos: sim, não ou duvidoso |
| Gomes | triângulo; a carta central responde |
| Minetta | nove de Copas é sim e nove de Espadas é decepção, em baralho comum |

### Outras diferenças que afetam o jogo

- **Idade do Significador:** em Waite o Cavaleiro é o homem de 40 anos ou mais e o Rei é o mais novo. Minetta faz o inverso, com corte em 35 anos.
- **Decisão:** Gong, Dias, Eddy, Macedo e Gina comparam os caminhos; não escolhem pela pessoa. Minetta decide pela carta do desejo. O Personare avalia um caminho só.
- **Ano:** Vance usa uma carta de tema no centro e meses em círculo. Meg usa duas cartas de tema, uma dos maiores e uma dos menores. Esselmont e Gong não fazem mês a mês.
- **Casas:** Muchery soma o número da carta ao da casa. Kurtzahn usa quatro cartas por casa e lê em trígonos. Gomes acrescenta uma carta central opcional.
- **Quadrado de nove:** em Wen as linhas são níveis e as colunas são tempos. No Lo Shu de Ellershaw cada lugar é uma área da vida, e a autora desaconselha usar tempos.

## Obras não consultadas

| Obra ou site | O que tentei |
|---|---|
| Clube do Tarô (Constantino K. Riemma) | página recusou acesso (403) e pediu verificação humana; não contornei e não achei cópia arquivada |
| sacred-texts.com | não acessei, por orientação; usei Wikisource e archive.org |
| hermetic.com, astrosofa.com, corax.com | recusaram acesso (403); de corax.com li só uma página, sem posições completas |
| Nei Naiff | o site do autor não traz instruções de tiragem; um resumo em segunda mão está em Louis |
| Giancarlo Kind Schmid, Johann Heyss, Veet Pramad | buscas sem página própria com instruções |
| Carlos Godo, *O Tarô de Marselha* | livro sem cópia legal on-line; só citado por Macedo |
| Colette Silvestre, *ABC do Tarot* | idem; só citado por Dias |
| Eden Gray, *Mastering the Tarot* | idem; só pelas folhas de Wen |
| Rachel Pollack, *Seventy-Eight Degrees of Wisdom* | idem; o site da autora está vazio, mas li dois textos dela na Llewellyn |
| Mary K. Greer, *21 Ways to Read a Tarot Card* | idem; li o blog da autora |
| Sasha Graham, *365 Tarot Spreads* | site sem tiragens; li uma, divulgada pela editora |
| *Classic Tarot Spreads* | provável fonte da ferradura de Reed; não achei cópia legal |
| Hajo Banzhaf, Alain Cousté | sem cópia legal on-line; Cousté só por compilação |
| Etteilla, cadernos sobre o tarô (1785) | não li; usei o livro de 1770 e o Grand Etteilla de c. 1850 |
| *Square of Sevens*, Paul Christian, número da Voile d'Isis (1928) | baixados e só percorridos por busca de termos; nada foi atribuído a eles |

Paul Foster Case, 1922, foi verificado: não há método de tiragem no texto.

## Lacunas reais

1. **Autores brasileiros de referência.** Dias, Gomes e Macedo são blogs. Clube do Tarô, Naiff, Godo, Pramad, Heyss e Schmid continuam sem leitura direta. Quem tiver os livros pode resolver isso rápido.
2. **Templo de Afrodite.** A forma foi lida em Gomes, com apoio do Astrocentro. O livro de Naiff sobre o método não foi lido.
3. **Roda de doze meses.** São duas fontes assinadas, ambas de internet e recentes. A assinatura de Vance só foi conferida no próprio site, uma plataforma comercial. Não achei fonte antiga.
4. **Espelho.** Não há desenho comum. Se entrar no jogo, deve citar o autor escolhido.
5. **Formação em V.** Só Wen usa esse nome. A Elipse do Angel Paths tem a mesma forma, mas outra ordem.
6. **Origem da Cruz Celta.** Greer sugere que o Livre du Destin (c. 1890) inspirou o núcleo. É hipótese, não fato.
7. **Diagramas não vistos.** Moore, Kenner, Esselmont (ano), Gong (ano), a Grande Estrela de Foli e outros estão marcados em `lacunas`.
8. **Grande Figura.** As coordenadas são aproximadas e falta a versão original de Etteilla.
