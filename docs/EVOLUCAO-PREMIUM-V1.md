# Evolução premium — 29/12/2026

Base: `evolution/premium-v1`, commit `c7aee971a20d66a85ae14aa7f52a6b6923afbeee`, sobre `source`. Não é a versão publicada. Nunca fazer merge com `main`, que contém somente os arquivos compilados.

## Mudanças

- Palco: refinamento dos gestos de embaralhar por cascata e sobremão, distribuição com arco e deslizamento final, textura procedural do papel e sombra de contato, materialidade e iluminação. Mantidas as correções anteriores do corte e da virada.
- Leitura: detecção de pistas opcionais de necessidade, conflito, padrão e meta, confirmadas pela pessoa. A síntese compara convergências e contrastes entre posições, com âncoras nas gravuras, orientação e perguntas para conferir a leitura na vida real. Rejeições são consideradas. Sem nova coleta remota ou modelo de linguagem.
- **Preservação:** baralho, gravuras, catálogos, sorteio, arquivos de sessão e os textos dos livros/base interpretativa não foram alterados. Sem novas dependências.

## Verificação

- TypeScript, build de produção e de prova: passaram.
- Testes automatizados: 165 de 165; antes eram 157.
- Validação da base: 78 cartas, 59.710 palavras, 704 perguntas, zero problemas relatados pelos validadores.
- Navegador virtual, conversa 2D: 25 de 25 verificações, sem falhas.
- Navegador virtual, conversa 3D: 25 de 25 verificações funcionais; a suíte marcou um aviso do renderizador (KHR_parallel_shader_compile indisponível no SwiftShader). Não equivale a validação em aparelho físico.
- Integridade: 18 de 18 verificações funcionais; o mesmo aviso gráfico foi registrado.
- A primeira prova de telas encontrou uma colisão de navegação com os novos cruzamentos. A correção reaproveitou o componente de trechos, incluindo o botão que mostra a origem. Após a correção, build, 165 testes e prova de 38 telas a 390×844 passaram sem falhas. Os testes 3D acima foram feitos antes dessa correção exclusivamente de apresentação.

## Limites e próximos passos

Não foram realizadas avaliações com cartomantes ou usuários; as metas qualitativas (história pessoal de 5,5 para pelo menos 8; relações de 8 para 9+) não são notas medidas. O reconhecimento do relato permanece heurístico e explícito. Os cruzamentos são inferências editoriais para reflexão, não evidência de previsão. As trajetórias visuais não são uma simulação física geral. Ainda falta comparar o acabamento em dispositivos reais, incluindo GPU integrada e Safari, medir FPS de todas as animações e validar a profundidade de leitura com pessoas. O endereço público continua sendo https://universomuriqui.github.io/tarot/; publicação somente com autorização do dono.
