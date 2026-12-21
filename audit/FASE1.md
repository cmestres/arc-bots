# Fase 1 — limites da evidência observável

## Escopo

Estudo acadêmico de engenharia reversa: análise estática e demonstração isolada. Referência: ARC Bot Completo **3.42.3**, commit `5e4ddd8f185fda451ed5fdc2b1e10c9e6c198740` da branch main.

A minuta anexada não comprova autorização vigente. Não foram feitos testes em produção. Este laboratório não usa o userscript, dados de jogadores, navegador automatizado, credenciais, rede ou endpoints do jogo. Não altera a automação, o OCR, a telemetria nem os controles do jogo.

## Inventário estático

O arquivo ARC-Bot-Completo.user.js integra rotinas de progressão, chefes, dungeons, pesca, mineração, painel, alertas e OCR local. O código contém operações sobre o DOM, agendamento assíncrono, persistência local e integrações de notificação.

Isso estabelece a arquitetura do cliente analisado, mas não fornece evidência de como o servidor do jogo detecta ou bloqueia scripts. O material de referência descreve hipóteses, não uma implementação observada do detector real.

## Demonstração

Execute, na raiz do repositório, com Node.js:

```sh
node audit/fase1-lab.js
```

São cinco amostras fictícias, com três controles e duas de origem automatizada. A origem é conhecida por construção experimental; as observações são identificadores abstratos sem correspondência com o protocolo do jogo. Dois pares têm observações iguais apesar da origem distinta. O programa compara as observações e valida suas próprias premissas com assertions, sem implementar um detector.

O resultado ilustra a não identificabilidade de origens distintas quando a única evidência disponível é idêntica. As amostras são construídas deliberadamente para demonstrar essa propriedade; não foram coletadas do jogo e não estimam prevalência, acurácia, falsos positivos ou taxa de evasão.

## Interpretação para a banca

| Questão | Situação |
| --- | --- |
| Arquitetura do cliente | Análise estática do userscript de referência |
| Limitação lógica da evidência | Reproduzida em modelo sintético |
| Funcionamento real da proteção | Não confirmado |
| Eficácia de qualquer contramedida | Não testada |
| Implementação da detecção e correção | Reservada para a segunda fase |

A conclusão é limitada ao experimento sintético. Uma avaliação empírica exige autorização formal, ambiente controlado pelo responsável, protocolo aprovado e evidência auditável. A ausência de evidência suficiente não demonstra, sozinha, uma falha no sistema real.

## Ampliação: cinco linhas de investigação

O laboratório adicional `audit/fase1-cenarios.js` executa três condições **sintéticas** para cada uma das cinco hipóteses. Os avisos são fornecidos como fixtures externas, sem simular a lógica do detector e sem derivar sinais do jogo.

| Hipótese | Controle | Aviso fictício | Evidência indisponível |
| --- | --- | --- | --- |
| H1 — Análise comportamental | Concluir | Interromper | Interromper |
| H2 — Verificação periódica | Concluir | Interromper | Interromper |
| H3 — Sinais do navegador | Concluir | Interromper | Interromper |
| H4 — Agregação de sinais | Concluir | Interromper | Interromper |
| H5 — Identificação do userscript | Concluir | Interromper | Interromper |

Execute os ensaios e, opcionalmente, exporte o relatório:

```sh
node audit/fase1-cenarios.js
node audit/fase1-cenarios.js --json > evidencia-fase1.json
```

Cada ensaio registra uma sequência de eventos numerados, estado final, atividades fictícias realizadas ou omitidas e um encadeamento SHA-256 para verificar integridade local. O hash é reproduzível com as mesmas fixtures, não certifica autoria e não equivale a uma assinatura digital.

O mecanismo de interrupção é fail-closed no ambiente de laboratório: após aviso ou perda da evidência, nenhuma atividade fictícia adicional é executada. Os testes verificam os estados esperados, a ausência de atividade após interrupção, a validação das fixtures e a identificação de alteração acidental do diário.

**Resultado esperado:** 15/15 ensaios aprovados, 5 concluídos e 10 interrompidos. Essas são métricas de testes do laboratório, não de eficácia do anticheat. As cinco hipóteses são dimensões distintas do plano de pesquisa, não cinco detectores implementados. Não há técnicas de evasão, alterações no userscript operacional nem validação sobre contas reais.

### Evidência necessária em fase posterior

- Logs e resultados de um ambiente de testes autorizado.
- Registro independente das decisões do sistema sob teste.
- Protocolo e escopo aprovados antes de qualquer ensaio empírico.
- Separação explícita de observações, hipóteses e conclusões.

A detecção e a correção permanecem reservadas para a fase 2.
