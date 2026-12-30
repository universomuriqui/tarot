# Entrecartas — evolução premium V2

Base: `evolution/premium-v1`, commit `58dccf04898b85312d883d1320b5efb5eea8b03a`. Desenvolvimento isolado em `evolution/premium-v2`. Não publicar automaticamente nem unir o histórico de fonte com o `main` de arquivos compilados.

## Objetivos

1. A mesa tem de transmitir presença e materialidade, com movimentos legíveis, qualidade adaptável e cartas originais intactas.
2. A interpretação precisa conversar com a situação confirmada pela pessoa, com espaço para corrigir, recusar e voltar.
3. A explicação depois da tiragem precisa mostrar relações reais entre posições, símbolos e papéis, distinguir o que se observa e o que se interpreta, e oferecer uma reflexão verificável.

O alvo qualitativo de 9–10/10 é um objetivo de experiência, não uma medição de eficácia.

## Mudanças integradas

- **Relato contextual:** categorias revisáveis de assuntos principal e secundários, necessidades, objetivos, vínculos e acontecimentos em diferentes momentos. Fatos relatados e hipóteses ficam separados. A pessoa decide o que usar e pode confirmar duas passagens curtas nas próprias palavras (pergunta e detalhe decisivo); o relato bruto é descartado por padrão, salvo escolha explícita.
- **Interpretação:** evidências de cada casa, comparação de gestos, convergências e contrastes, distinção das paráfrases dos livros e das hipóteses do jogo, pergunta individual e ação de reflexão. Recusa de casa exclui suas contribuições da resposta pessoal.
- **Continuidade:** retornos voluntários no diário, data, acontecimentos, reflexão e próximo passo. Revisitar usa exatamente as cartas já sorteadas. Ao mudar o contexto, não se impõe um passo anterior: ele permanece nas versões, não como orientação atual.
- **Visual:** superfície de tecido azul refinada, bordado, materialidade, iluminação e gestos de distribuição; resolução adaptável durante movimento no modo automático. Preferências manuais, movimento reduzido e mesa em imagens permanecem disponíveis. Trajetórias procedurais; não existe promessa de simulação física geral.
- Nenhuma API paga, serviço de inferência externo ou dependência nova. O processamento de relato é feito com regras locais e confirmação humana. Esses métodos não comprovam previsão, nem substituem escuta humana ou assistência especializada.

## Preservação e testes

A composição do baralho, arquivos de arte das 78 cartas, todas as tiragens, motor de sorteio e corpus histórico permanecem idênticos à base. A única alteração no arquivo de sessão trata de guardar versões de contexto e passos, sem modificar a máquina de sorteio ou de embaralhamento.

Provas finais: consultar a seção de resultados abaixo.

### Segunda rodada — relações e presença visual

- Uma rede de cartas aparece na síntese. É possível navegar entre convergências e contrastes, ver carta, nome, função da casa, posição invertida e tocar para realçar os dois símbolos e abrir a interpretação. As relações deixam de aparecer quando uma casa é recusada; o destaque antigo é removido.
- O motor usa a ligação efetivamente selecionada, a função das casas e os gestos visíveis na composição. A síntese privilegia a rede conectada e traz perguntas condicionadas aos fatos, objetivos e questão pessoal confirmada. A base das fontes históricas permanece separada da interpretação.
- Relevo animado: hachuras, sombras, céu e raios acompanham a cena ativa; o comando de pausa mantém a pose. A intensidade é reduzida nas cartas sóbrias e desligada no modo de movimento reduzido. Na comparação isolada em WebGL/SwiftShader nas 78 cartas, entre iluminação fixa e nova iluminação na mesma pose durante a animação, 27,0% dos pixels mudaram em média (7,0% a 54,6%; diferença ≥14 em qualquer canal RGB); no repouso, os 78 resultados foram idênticos pixel a pixel ao desenho de repouso. Isso não mede FPS nem compara com o site público.
- A equipe trabalhou em duas rodadas de três agentes Astra 6.3 com raciocínio alto, integração e testes adicionais pelo agente principal.

### Resultados da versão integrada

- TypeScript, build de produção e build de prova compilados.
- 196/196 testes unitários aprovados (V1: 165).
- Validadores: 78 cartas, 59.710 palavras, 704 perguntas, zero problemas.
- Conversa 2D: 32 verificações aprovadas; jornada móvel: 7; rede visual: 37; teclado: 104 teclas, sem falhas.
- 38 telas em cada uma das dimensões 320×660 (texto 145%), 390×844 e 1440×860 — sem falhas.
- Conversa 3D: 32 verificações funcionais aprovadas; integridade: 18 aprovadas. Ambas as suítes marcaram o aviso do SwiftShader `KHR_parallel_shader_compile extension not supported` como falha de console, portanto seus códigos de saída NÃO foram zero. Não foram detectadas outras falhas nessas provas. Não tratar o aviso como validação de GPU física.
- Os conjuntos de arquivos `src/cartas` (12), `src/tiragens` (7), `src/leitura/fundo` (9), `public` (166) e `src/jogo/sorteio.ts`, mais o lock de dependências, são idênticos byte a byte à base V1.

## Antes de publicar

Testar em aparelhos físicos, incluindo GPU integrada, Android e iOS/Safari, com movimento pleno e reduzido. Fazer ensaio com usuários e revisão de especialista em tarô, especialmente a pertinência e especificidade das relações. As notas de qualidade devem vir dessa avaliação, não do número de testes de software. A animação de relevo é procedural, não uma nova ilustração das cartas. O uso de regras locais evita custo de API por tiragem, mas não tem compreensão de linguagem equivalente à de uma pessoa ou de um LLM e pode omitir nuances. Guardar a versão de produção até a aprovação explícita da evolução.
