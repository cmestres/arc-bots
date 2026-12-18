# Builds por classe e tier

Os planos começam no nível 1 de cada tier. Cada nível seguinte acrescenta um ponto de habilidade e um de atributo. Os três orçamentos de habilidades são independentes. Os atributos são comuns às builds.

| Objetivo | T1 • 99 pontos | T2 • 199 pontos | T3 • 299 pontos |
|---|---|---|---|
| 1 • Farm e World Boss | Mestre do Up 25 e Arcanista 27–29 | Mestre do Up 25 e Arcanista 29 | Mestre do Up 25–29 e Arcanista 29 |
| 2 • DG e Forja | Delver 25 e Mente Afiada 5 por 9 pontos | Delver 31, Arcanista 29 e Joalheiro 25 | Delver 40, Arcanista 31 e Joalheiro 29 |
| 3 • PvP VIP | Gladiador 25 e Arcanista 25 | Gladiador 32 e Arcanista 31 | Gladiador 42 e Arcanista 34 |

Os números são pontos por árvore no final de cada tier, não ranks. O restante cobre técnicas, passivas e reserva. No T1 o plano de DG deixa 65 pontos para luta e reserva. Subtrair mais 25 para Joalheiro deixaria 40. Por isso o plano começa Forja no T2. No PvP T1, 25 + 25 ainda deixam 49 para luta e reserva. O caminho de Gladiador leva Golpe Sujo e Pele Dura a 5, Vigor de Campeão a 2 e libera Campeão do Coliseu. O de Arcanista fecha Mente Afiada 5, Fluxo 2, Poder 5 e Tempestade. Nos tiers seguintes há mais investimento em defesa, vida e mobilidade.

## Teste de alvo único

No final de cada tier, a primeira build recebeu índice 100. Os índices relativos abaixo usam as sete técnicas de maior coeficiente por recarga que já foram compradas em cada build, mais um reforço. O cenário é o mesmo para as três builds. Sem bônus exclusivos de Dungeon, de duelo ou de XP.

| Classe | T1 B2 / B3 | T2 B2 / B3 | T3 B2 / B3 |
|---|---|---|---|
| Arqueira | 83,6 / 95,5 | 87,6 / 85,3 | 96,0 / 85,1 |
| Cavaleiro | 83,4 / 96,5 | 90,9 / 83,7 | 97,2 / 76,3 |
| Ceifador | 82,6 / 94,9 | 87,7 / 84,7 | 95,7 / 89,0 |
| Lutador | 83,0 / 95,6 | 85,7 / 84,2 | 96,3 / 85,7 |
| Mágico | 83,4 / 94,8 | 89,4 / 82,3 | 95,9 / 83,4 |
| Sacerdotisa | 83,1 / 95,5 | 90,1 / 80,6 | 96,0 / 85,9 |

Hipóteses comparativas de 90 INT, 40% de crítico e 150% de dano crítico antes das passivas e maestrias. O cálculo mantém o dano base igual, ignora o adicional fixo de passivas, assume todos os impactos e reforço ativo, soma os bônus percentuais de Arcanista e usa crítico esperado e divisor de recarga. O resultado favorece ataques que conseguem acertar todas as ondas. Não mede DPS real, tempo de execução, mana, chance de vitória ou XP por hora.

## O que foi otimizado

1. Em cada classe e tier, a rota inicial escolhe compras, passivas, reforços e maestrias por prioridade. A DG combina ataques de área com golpes repetíveis no chefe. O PvP reserva espaço para controle e sobrevivência. Essas escolhas são heurísticas.
2. Fixados os ataques da barra de referência e as demais compras, o planejador redistribui os pontos de ranks extras dos ataques dessa barra. Usa programação dinâmica para maximizar a soma dos coeficientes de dano por recarga. Para um rank r, o fator relativo é (1 + 0,10 × (r − 1)) / (1 − 0,05 × (r − 1)). Cada ataque fica entre os ranks 1 e 4. O rank 5 fica de fora pelo custo e bloqueio de redistribuição.
3. Golpes de área recebem peso 1,5 no farm, 2 na DG e 1 no PvP. São hipóteses de alvos efetivos. Os demais recebem peso 1. A barra sugerida pode mudar ao longo do plano. O painel de World Boss apenas reordena as técnicas disponíveis por alvo único.
4. A validação independente enumera todos os vetores de ranks sobre as barras de referência fixas. São 595.968 vetores, 407.921 dentro do orçamento. O melhor valor de cada caso foi reproduzido. Isso não prova ótimo global entre todas as barras, atributos, árvores e ordens possíveis.

## Reproduzir a verificação

Na raiz do repositório, execute `node test-builds.js` para validar os 54 planos, os 10.800 estados de nível, as 4.411 compras simuladas e as proteções de build. Execute `node comparar.js` para gerar a tabela de índices, `node --test tests/modos-painel.test.cjs tests/multimodos.test.cjs` para os testes de interface e `python unificado/build.py --check` para conferir o userscript. Os testes usam dados locais e interface simulada, sem conexão ao personagem.

Fontes de dados consultadas • [Habilidades do ARC](https://arcmmo.com/game/js/data_skills.js?v=70) e [maestrias do ARC](https://arcmmo.com/game/js/data_maestria.js?v=9).
