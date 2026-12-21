# Fase 2 - avaliação experimental independente de integridade

## Escopo e pergunta científica

Este laboratório substitui a demonstração estática de avisos da fase 1 por um experimento HTTP funcional, local e reproduzível. O sistema avaliado é um **livro-caixa fictício**, não o ARC MMO. O ARC Bot Completo 3.42.3 é a referência do contexto acadêmico; o userscript não é carregado, importado ou modificado.

Pergunta: em um sistema sintético, como a validação de invariantes por uma fonte independente altera a contenção de violações de política, quando a informação fornecida pelo cliente tem qualidade variável?

A resposta não identifica automaticamente a origem humana ou automatizada de uma ação, não estima taxas de anticheat real e não valida o comportamento observado em produção. Um cliente automatizado pode realizar ações válidas, enquanto um humano pode fazer uma ação inválida.

## Arquitetura executável

1. O gerador cria casos reproduzíveis usando três sementes fixas, três réplicas de cem amostras por hipótese, com 50% de violações de política e 50% de operações válidas. Os rótulos são conhecidos por construção e não são enviados na mensagem HTTP.
2. O servidor provisiona um estado de livro-caixa separado para cada caso e cada modelo, vincula-se somente a 127.0.0.1 numa porta efêmera e termina após o experimento.
3. O cliente experimental submete um comando abstrato com quantidade, sequência, identificador de operação e uma observação fictícia. Não há protocolo, endereço, credencial, campo ou parâmetro do jogo.
4. O modelo de referência retorna uma decisão hipotética com base na observação fornecida. Ele não realiza nenhuma transação, nem no ambiente fictício.
5. O modelo com validação independente verifica a política e o estado do seu livro-caixa antes de mutá-lo. Uma decisão de revisão não altera saldo ou estado.
6. O avaliador cruza os resultados com a verdade de referência, registra decisões e calcula as métricas. A saída JSON inclui os registros e SHA-256 do relatório sem medições transitórias de latência.

## Correspondência das cinco hipóteses

| Hipótese do plano de pesquisa | Análogo do laboratório | Limite |
| --- | --- | --- |
| H1 - Análise comportamental | Validade das transições no livro-caixa | Não observa comportamento humano ou padrão do jogo |
| H2 - Verificação periódica | Consistência e unicidade do registro | Não simula cadência real de detecção |
| H3 - Sinais do navegador | Informação auxiliar indisponível | Não inspeciona navegador ou telemetria real |
| H4 - Agregação de sinais | Divergência artificial de fontes | Caso de estresse construído, não incidência estimada |
| H5 - Identificação do userscript | Ausência de metadado de origem | Não identifica scripts ou sua origem real |

H3 e H5 compartilham uma condição de indisponibilidade de evidência; não constituem duas técnicas distintas. H4 modela uma disputa extrema entre fontes por construção. As condições não representam procedimentos de ocultação e não foram calibradas com o ARC MMO.

## Execução

Requisitos: Node.js, sem dependências externas. Execute da raiz do repositório:

```sh
node audit/fase2-lab.js
node audit/fase2-lab.js --json > evidencia-fase2.json
```

Os testes verificam isolamento do servidor, validação de envelope, recusa de ensaio não provisionado ou repetido, determinismo do gerador, invariantes de saldo e consistência das métricas. O relatório JSON é adequado para análise posterior, mas os hashes não certificam autoria ou validade acadêmica externa.

## Resultado observado no ambiente local

3 sementes; 1.500 amostras; 3.000 avaliações, porque cada amostra é avaliada por ambos os modelos. Cada modelo recebeu 750 operações válidas e 750 violações da política fictícia.

| Métrica | Referência | Validação independente |
| --- | ---: | ---: |
| Violações aceitas | 558/750 (74,4%) | 0/750 (0%) |
| Violações contidas (rejeitadas ou em revisão) | 192/750 (25,6%) | 750/750 (100%) |
| Operações válidas aceitas | 554/750 (73,9%) | 554/750 (73,9%) |
| Operações válidas não aceitas de imediato | 196/750 (26,1%) | 196/750 (26,1%) |
| Total de revisões | 388 | 196 |

Resultados por hipótese: o número de violações aceitas no modelo de referência é H1=51, H2=57, H3=150, H4=150, H5=150, somando 558. Cada coorte contém 300 amostras (150 válidas e 150 violações). No modelo com validação independente, nenhuma das violações construídas foi aceita. A não aceitação imediata de uma operação válida indica revisão, não necessariamente falso positivo definitivo.

Hash reproduzível dos resultados, sem latência: `026ab75ee4cc36f8d17830dabc24dd5b165f70de5d55fd1d3c4c71fbbf829a28`.

As medições de latência usam somente o tempo de ida e volta HTTP no computador de execução; são descritivas e dependentes da máquina. Não representam desempenho em produção.

## Interpretação e limitações

A contenção de 100% é consequência das regras do modelo e das violações construídas segundo as mesmas regras. Não demonstra uma taxa de detecção de scripts ou eficácia em produção. A comparação ilustra a diferença entre depender de uma observação auxiliar e fazer valer uma regra de integridade independente, sem garantir que essa regra identifique automação. O modelo não reduz as revisões de operações válidas neste conjunto de casos; reduzir esse custo precisa ser uma pergunta experimental distinta.

O protocolo de jogo, formas de camuflagem, técnicas de evasão, parâmetros reais de detecção e CAPTCHA não são implementados neste laboratório.
