# Relatório de testes e limites

Medido em 27/12/2026, num Acer Nitro AN515-54 (Core i5-9300H, 32 GB, GeForce GTX 1650, Windows 11), com o Microsoft Edge sem janela.

## Resultado

| Prova | O que verifica | Resultado |
|---|---|---|
| Lógica (`npm test`) | 78 cartas, sorteio, catálogo, base de textos, explicação pessoal, frases de risco, vazamento de ferramentas de teste | 155 de 155 |
| Conversa | contar com as próprias palavras, corrigir, recusar uma frase, combinar um passo, recarregar, trocar de situação com as mesmas cartas, jogar sem contar nada; nenhum pedido sai do aparelho | 25 de 25, com e sem 3D |
| Todas as tiragens | cada uma jogada do começo ao fim, com toque duplo e recarga | 80 tiragens, 94 etapas, 0 falhas |
| Integridade do sorteio | toque duplo, rotação, recarga no meio, troca de qualidade, voltar, aba oculta, queda do 3D, 260 toques ao acaso: nada sorteia de novo | 18 de 18 |
| Modos | livre, a dois, estudo, diário, discordância e versões, com e sem 3D | 31 de 31 em cada |
| Teclado | leitura inteira sem mouse, com e sem 3D | sem falhas |
| Telas | 38 telas em 320×640, 360×740 com letra 1,45 e alto contraste, 390×844, 844×390 e 1440×860: texto cortado, contraste, alvos, rolagem lateral | sem falhas |
| Sem internet | servidor derrubado, recarga e leitura completa | sem falhas |
| No ar | leitura completa no endereço público e reabertura desconectada | funciona; as 78 gravuras se guardam em cerca de 14 s |
| Animações | as 78 rodam e mudam a imagem (`auditoria-animacoes.json`) | 78 de 78; a mais discreta é o Quatro de Espadas, com 3,5% da imagem |

## Desempenho medido

| Situação | Mediana por quadro | 95% abaixo de |
|---|---:|---:|
| Alta, 1920×1080, embaralhar e distribuir, com velas e partículas | 16,7 ms (60 por segundo) | 16,8 ms |
| Alta, 1920×1080, carta virando com a gravura viva | 16,7 ms | 16,8 ms |
| Média, 390×844 com densidade 2 | 16,7 ms | 16,8 ms |

- **Um quadro pesado por carta:** de 70 a 220 ms, quando a gravura viva é montada. Acontece com a carta já parada, e não acontece se a pessoa lê alguns segundos antes de abrir a próxima, porque a seguinte se monta no descanso.
- **Parada**, a mesa anima só as velas, a cerca de 30 a 40 desenhos por segundo, e deixa de desenhar 45 segundos depois do último gesto: 0 quadros.
- **Memória** depois de quatro leituras seguidas: entre 11 e 14 MB de JavaScript, sem crescer; as texturas ficam em 18.
- **Primeira visita**, com navegador novo: a mesa em imagens aparece logo e a 3D entra entre 4,4 e 5 s (eram 3,4 s antes das velas). O maior travamento, de 1,4 a 2 s, é quase todo o navegador ligando a placa de vídeo. A primeira carta trava no máximo 89 ms.

## Motores, com a mesma cena de 78 cartas, sombra e 12 gravuras em 1920×1080

| Motor | Tamanho (gzip) | Quadro, em duas medições | Pronto em |
|---|---:|---:|---:|
| Three.js | 130 kB | 4,8 e 6,0 ms | 1,5 e 0,8 s |
| Babylon.js | 472 kB | 7,9 e 7,3 ms | 2,0 e 1,3 s |

Escolhi o Three.js: mais leve para abrir por link no celular e mais rápido nesta cena. A luz das duas cenas não é idêntica, então a imagem não serve para comparar beleza. O Godot ficou fora da medição: só o motor para web tem perto de 10 MB, valor de documentação e não medido aqui.

## O que não foi verificado

- **Nenhum celular físico.** As telas de celular são emulação neste computador, com a placa de vídeo dele. A meta de 30 quadros em aparelho simples é meta, não medida.
- **Placa integrada.** Tentei forçar a Intel UHD 630 e o navegador continuou na GeForce.
- **Safari, iPhone e Firefox.** Só testei no Edge, que usa o mesmo motor do Chrome.
- **Leitor de tela real.** Nomes, papéis e avisos existem e a navegação por teclado passa, mas ninguém ouviu com NVDA, VoiceOver ou TalkBack.
- **Gravação em vídeo.** Não há vídeo de uma consulta: falta um gravador neste computador. Há capturas em `capturas/`, e a versão de prova joga sozinha com `?piloto`.
- **Pessoas.** Nenhum cartomante, cético ou jogador avaliou. As estimativas de tempo e as escolhas de uso são hipóteses. O exercício "Outra mesa" permite o teste cego, mas ainda não há respostas.
- **Qualidade da leitura.** Trocar carta, casa, orientação, área ou situação muda a explicação, e cada frase diz o que a trouxe. Isso foi testado automaticamente e não prova que a leitura seja boa.
- **Efeito como reflexão.** Ninguém mediu se o jogo ajuda alguém a pensar melhor. O que a pesquisa permite dizer está em [METODO.md](METODO.md).
- **Texto escrito pela pessoa.** O jogo reconhece palavras de uma lista. Ironia, erro de escrita e assunto incomum escapam; por isso ele mostra o que entendeu e pede correção.
