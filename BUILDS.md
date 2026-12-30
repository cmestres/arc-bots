# Builds por classe e tier

Os planos começam no nível 1 de cada tier. Cada nível seguinte acrescenta um ponto de habilidade e um de atributo. Os três orçamentos de habilidades são independentes. Os atributos são comuns às builds.

| Objetivo | T1 • 100 Nv | T2 • 200 Nv | T3 • 400 Nv | T4 • 600 Nv |
|---|---|---|---|---|
| 1 • Farm e World Boss | Mestre do Up 25 e Arcanista 27–29 | Mestre do Up 25 e Arcanista 29 | Mestre do Up 29 e Arcanista 29 | Mestre do Up 29 e Arcanista 29 (até 593 pts em técnicas/passivas) |
| 2 • DG/Pescaria (ouro) | Pescador para ouro (~41) + Delver 25 + Arcanista 10 (sem Joalheiro) | Joalheiro 50 + Pescador para ouro + Delver 31 + Arcanista 25 | Joalheiro 50 + Pescador para ouro + Delver 40 + Arcanista 31 | Joalheiro 50 + Pescador para ouro + Delver 40 + Arcanista 31 (até 302 pts em Luta) |
| 3 • PvP VIP | Gladiador 25 e Arcanista 25 | Gladiador 32 e Arcanista 31 | Gladiador 42 e Arcanista 34 | Gladiador 42 e Arcanista 34 (até 308 pts em Luta) |

Desde a 3.43.44, o otimizador vale para os quatro Tiers (níveis máximos 100, 200, 400 e 600) e inclui as técnicas e passivas T4 das seis classes. O T3 estende a rota de Build 1 até o Nv 400 e o T4 é gerado pelo mesmo planejador.

**Revisão de presets e barra (T1–T4, 3.43.44):** os 72 planos (6 classes × 4 Tiers × 3 builds) passam na validação: 23.400 estados de nível, 1.138.944 vetores enumerados e 7.620 compras simuladas. A distribuição de ranks dos ataques é ótima por programação dinâmica **dentro da barra de referência**; os presets de maestrias continuam heurísticos (documentado abaixo): Build 1 prioriza Farm/World Boss (Mestre do Up + Arcanista), Build 2 DG (Profissão + Delver + Arcanista) e Build 3 PvP (Gladiador + Arcanista). Com apenas 3 builds, Farm e World Boss compartilham a Build 1; para DPS puro de World Boss, os 25 pontos de Mestre do Up não somam dano, mas seguem necessários para o farm/XP da mesma build. A ordem da barra passou a ser prioridade de uso: buff/reforço em 1º; Farm com área primeiro; World Boss por DPS puro; DG com no máximo 2 de área e maioria alvo único (chefe); PvP com controle/PvP primeiro. O painel Builds permite conferir e ajustar a barra automaticamente pelo jogo (`setVtBarra`).

Cada célula mostra pontos investidos. No T2 em diante a Build 2 sobe **Joalheiro primeiro**, com a árvore completa (50 pontos), depois **Pescador** para ouro (~25 pontos), depois **Delver + Arcanista**. No T1 não compra Joalheiro. Com saldo suficiente, Joalheiro fecha Mãos de Ourives no nível 10, Olho Clínico no 19 e Pechincha no 28. Obra-Prima entra no 40. Joalheiro custa 13.500 de ouro até o nível 51; Pescador custa 7.000 de ouro (Mestre das Águas incluso). Delver e Arcanista entram depois das duas profissões. No T3, seis dos 31 pontos de Arcanista vão para Barreira, por defesa.

## Quando Arcanista compensa na Build 2

Mantive a profissão, Delver e a barra final. Comparei cada preset com uma alternativa sem Arcanista que pode realocar o orçamento livre entre ataques e passivas de crítico até o rank 5. A tabela mostra a variação do índice do preset aplicado sobre essa alternativa, entre seis classes e pesos de área 1 e 2. Foram usados 90 INT e dano crítico inicial de 150%.

| Tier | 10% de crítico inicial | 40% de crítico inicial |
|---|---|---|
| T1 | −4,24% a +0,53% | +0,05% a +4,86% |
| T2 | +20,63% a +24,31% | +24,58% a +28,54% |
| T3 | +26,74% a +30,50% | +27,40% a +31,72% |

Uma segunda comparação também otimiza os ranks ao variar Mente, Fluxo, Poder, Barreira e Tempestade. Nesse cenário, no T1 com 10% de crítico venceram combinações de 2, 4 ou 10 pontos. Com 40%, venceram 10. O preset fixo usa Mente 4, Fluxo 2 e Poder 2. A opção de comprar só a profissão preserva o restante para decisão manual. No T2 e T3 todos os cenários favoreceram 25 pontos ofensivos. O modelo não atribui dano a Barreira. O bônus de velocidade é limitado a 3×. Com 90 INT, Fluxo 2 e Tempestade chegam ao teto modelado. Fluxo 5 custaria mais sete pontos sem reduzir a recarga nesse cenário.

O custo de oportunidade de Joalheiro depende de quantas vezes você fabrica. Pechincha 5 reduz em 25% o custo elegível. A preços constantes, 100 unidades de recurso compram o equivalente a 133,3 unidades de produção antes do desconto, ignorando arredondamento e demais restrições. Se faltarem materiais sem desconto, a produção pode continuar igual.

## Teste de alvo único

No final de cada tier, a primeira build recebeu índice 100. Os índices relativos abaixo usam as sete técnicas de maior coeficiente por recarga que já foram compradas em cada build, mais um reforço. O cenário é o mesmo para as três builds. Sem bônus exclusivos de Dungeon, de duelo ou de XP.

| Classe | T1 B2 / B3 | T2 B2 / B3 | T3 B2 / B3 |
|---|---|---|---|
| Arqueira | 66,5 / 95,5 | 83,1 / 85,3 | 95,1 / 85,1 |
| Cavaleiro | 68,5 / 96,5 | 86,0 / 83,7 | 96,0 / 76,3 |
| Ceifador | 66,7 / 94,9 | 82,7 / 84,7 | 94,8 / 89,0 |
| Lutador | 67,3 / 95,6 | 83,8 / 84,2 | 95,1 / 85,7 |
| Mágico | 62,7 / 94,8 | 85,4 / 82,3 | 94,7 / 83,4 |
| Sacerdotisa | 63,0 / 95,5 | 84,5 / 80,6 | 95,1 / 85,9 |

Hipóteses comparativas de 90 INT, 40% de crítico e 150% de dano crítico antes das passivas e maestrias. O cálculo mantém o dano base igual, ignora o adicional fixo de passivas, assume todos os impactos e reforço ativo, soma os bônus percentuais de Arcanista e usa crítico esperado e divisor de recarga. O resultado favorece ataques que conseguem acertar todas as ondas. Não mede DPS real, tempo de execução, mana, chance de vitória ou XP por hora.

## O que foi otimizado

1. Em cada classe e tier, a rota inicial escolhe compras, passivas, reforços e maestrias por prioridade. A DG combina ataques de área com golpes repetíveis no chefe. O PvP reserva espaço para controle e sobrevivência. Essas escolhas são heurísticas.
2. Fixados os ataques da barra de referência e as demais compras, o planejador redistribui os pontos de ranks extras dos ataques dessa barra. Usa programação dinâmica para maximizar a soma dos coeficientes de dano por recarga. Para um rank r, o fator relativo é (1 + 0,10 × (r − 1)) / (1 − 0,05 × (r − 1)). Cada ataque fica entre os ranks 1 e 4. O rank 5 fica de fora pelo custo e bloqueio de redistribuição.
3. Golpes de área recebem peso 1,5 no farm, 2 na DG e 1 no PvP. São hipóteses de alvos efetivos. Os demais recebem peso 1. A barra sugerida pode mudar ao longo do plano. O painel de World Boss apenas reordena as técnicas disponíveis por alvo único.
4. A validação independente enumera todos os vetores de ranks sobre as barras de referência fixas. São 595.968 vetores, 365.756 dentro do orçamento. O melhor valor de cada caso foi reproduzido. Isso não prova ótimo global entre todas as barras, atributos, árvores e ordens possíveis.

## Reproduzir a verificação

Na raiz do repositório, execute `node test-builds.js` para validar os 54 planos, os 10.800 estados de nível, as 4.513 compras simuladas e as proteções de build. Execute `node test-preparo.js` para 72 preparações e 72 comparações de dano. Use `node comparar-arcanista.js` para gerar arcanista.json com o cenário de referência. O campo preset mede a rota efetiva e melhor mede o resultado da redistribuição. Execute `node comparar.js` para gerar a tabela de índices, `node --test tests/modos-painel.test.cjs tests/multimodos.test.cjs` para os testes de interface e `python unificado/build.py --check` para conferir o userscript. Os testes usam dados locais e interface simulada, sem conexão ao personagem.

Fontes de dados consultadas • [Habilidades do ARC](https://arcmmo.com/game/js/data_skills.js?v=70) e [maestrias do ARC](https://arcmmo.com/game/js/data_maestria.js?v=9).
