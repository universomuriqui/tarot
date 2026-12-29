# Entrecartas

Um baralho de 78 gravuras vivas e uma mesa de leitura completa, em 3D, no navegador.

**Jogar agora:** https://felipepiscinasibipora-hue.github.io/tarot/ (celular ou computador, sem cadastro)

- **Instalar no aparelho:** no menu do navegador, "Instalar" ou "Adicionar à tela inicial". Depois da primeira visita, abre sem internet.
- **Abrir neste computador:** dois cliques em `Abrir Entrecartas.cmd` (precisa do Node.js).

## Como jogar

Toque em "Começar uma leitura" e conte a situação, escolhendo as respostas ou escrevendo. Cada resposta acende uma vela, e todas são opcionais. Depois escolha uma tiragem, embaralhe, distribua e abra as cartas.

Cada carta mostra o que ela representa e o que pode dizer na sua situação. Em **Explicação completa** estão o cuidado, um passo possível, uma pergunta e o que cinco livros dizem dela. Marque o que faz sentido e recuse o que não é: a resposta da aba **Síntese** se refaz sem a frase recusada.

Outros caminhos na tela inicial: **Mesa livre** (sem interpretação), **A dois** (um aparelho, duas pessoas), **Estudar as cartas** e **Diário** (só neste aparelho).

## Para desenvolver

| Comando | O que faz |
|---|---|
| `npm install` | instala as dependências |
| `npm run dev` | servidor de desenvolvimento, em http://127.0.0.1:5317 |
| `npm run build` | versão pública, em `dist` |
| `npm run build:prova` | versão de prova, em `dist-prova`, com sorteio reproduzível (`?semente=5`) e piloto (`?piloto`) |
| `npm test` | testes de lógica |
| `npm run test:ponta` | testes de tela (o cabeçalho de `testes/ponta/todas.mjs` diz o que ligar antes) |

A galeria interna das 78 animações abre em http://127.0.0.1:5317/audit/galeria.html com o servidor de desenvolvimento ligado. Ela não vai para a versão pública.

**Atualizar o que está no ar:** rode os testes e `npm run build`, copie o conteúdo de `dist` para um clone de `felipepiscinasibipora-hue/tarot` e envie para o ramo `main`. O GitHub atualiza a página em cerca de um minuto, e quem já joga recebe o aviso de versão nova.

## Documentos

[O método](docs/METODO.md) · [Continuidade e decisões](docs/CONTINUIDADE.md) · [Relatório de testes e limites](docs/RELATORIO-DE-TESTES.md) · [Catálogo de tiragens](docs/CATALOGO-DE-TIRAGENS.md) · [Matriz de famílias e obras](docs/pesquisa/matriz-familias-obras.md) · [Licenças](public/licencas.txt)
