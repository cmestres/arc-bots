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

