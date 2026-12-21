# Evidências e roteiro de defesa

**Pergunta de pesquisa.** O que os relatórios do ARC Bot Completo permitem concluir sobre uma classificação temporal de sessões?

**Resposta.** O código documenta como o cliente resume a sessão. Nos exemplos construídos, duas origens diferentes produzem observações temporais idênticas. Uma regra determinística que recebe a mesma entrada produz a mesma classificação. Se as origens diferem, pelo menos uma das duas classificações binárias estará errada. Esse contraexemplo demonstra ambiguidade na representação escolhida. Não estabelece como o ARC MMO identifica automação.

## 1. Evidências e alcance

| Evidência | O que sustenta | Limitação |
|---|---|---|
| [ARC 3.42.3, código fixado](https://github.com/cmestres/arc-bots/blob/5e4ddd8f185fda451ed5fdc2b1e10c9e6c198740/ARC-Bot-Completo.user.js#L1963-L1968) | Histórico limitado e total acumulado | A lista recente não contém a sessão completa |
| [Painel](https://github.com/cmestres/arc-bots/blob/5e4ddd8f185fda451ed5fdc2b1e10c9e6c198740/ARC-Bot-Completo.user.js#L3359-L3375) e [resumo](https://github.com/cmestres/arc-bots/blob/5e4ddd8f185fda451ed5fdc2b1e10c9e6c198740/ARC-Bot-Completo.user.js#L13927-L13943) | Dois cálculos de duração e duas formas de contar chefes | Não fornecem o instante de uma decisão do servidor |
| Guia *Detecção de scripts*, p. 1, 21/12/2026 | Relato de um bloqueio após cerca de dez minutos | Um relato sem grupo de comparação ou registros sincronizados não identifica causa |
| [Seis casos construídos](resultado.json) | Conferência da classificação e da contabilização de erros | Seleção intencional, sem amostragem de jogadores |
| [Testes](regressao.test.cjs) | Consistência matemática e compatibilidade parcial | Não validam um mecanismo real de proteção |

O código foi lido como texto. Nenhuma execução do bot, conta de jogador, gravação de dungeon ou conexão com o jogo participa deste estudo. As verificações de linhas são sensíveis a mudanças de formatação e precisam de revisão quando a versão muda.

## 2. O que acontece com sessões sem conclusão?

A unidade é uma sessão. A origem é estipulada antes de calcular o resultado e fica fora da classificação. Considera-se positivo o encaminhamento para revisão. Uma sessão em atenção segue abaixo desse desfecho. Essa definição responde à pergunta sobre encaminhamento, não sobre bloqueio.

| Origem estipulada | Revisão | Conclusiva sem revisão | Inconclusiva | Total |
|---|---:|---:|---:|---:|
| Humana | 1 | 1 | 1 | 3 |
| Script | 1 | 1 | 1 | 3 |
| Total | 2 | 2 | 2 | 6 |

Há um verdadeiro positivo, um verdadeiro negativo, um falso positivo e um falso negativo. A cobertura é 4/6 no conjunto e 2/3 em cada origem. Entre os quatro casos conclusivos, a acurácia é 2/4. A precisão dos encaminhamentos é 1/2. Sensibilidade, especificidade e taxa de falsos positivos também valem 1/2, cada uma com seu próprio denominador. A coincidência desses valores decorre da composição dos cenários.

| Destino posterior da humana pendente | Destino posterior do script pendente | Acertos em seis |
|---|---|---:|
| Revisão | Sem revisão | 2 |
| Revisão | Revisão | 3 |
| Sem revisão | Sem revisão | 3 |
| Sem revisão | Revisão | 4 |

Assim, se ambas fossem resolvidas, a acurácia final estaria entre 33,3% e 66,7%. São limites aritméticos exatos para estes dados. Não são probabilidades de ocorrência nem intervalos de confiança. Enquanto o resultado for desconhecido, mantenha as duas linhas como inconclusivas.

## 3. Confiabilidade estatística

**Frequência na população.** Na projeção independente de 10.000 sessões, supõem-se 90% de sensibilidade e 1% de falsos positivos. Se 100 sessões forem de scripts, haverá 90 alertas corretos e 99 incorretos. Dos 189 encaminhamentos, apenas 47,6% serão verdadeiros positivos. Com 1.000 sessões de scripts haverá 900 corretos e 90 incorretos, ou 90,9% de precisão. As taxas condicionais são as mesmas. A população explica a mudança de interpretação.

**Incerteza.** O arquivo de resultados inclui o cálculo ilustrativo de Wilson de 95%. Em duas observações com um acerto, o cálculo produz aproximadamente 9,45% a 90,55%. Os exemplos foram escolhidos, alguns compartilham os mesmos horários, e as projeções usam taxas fixadas. Não existe justificativa para interpretar esses intervalos como cobertura estatística do jogo. Mais testes de software não aumentam a amostra empírica.

**Qualidade dos registros.** A duração de sessão não mede necessariamente o tempo entre ativação e bloqueio. No limite de 50 entradas, o painel pode mostrar 80 no total e o resumo contar 50. Não se deve inferir perda de eventos do servidor a partir dessa divergência. O histórico de chefes também não substitui uma sequência de decisões humanas.

## 4. Validação futura e critérios de revisão

1. Fixar publicamente o desfecho, a população, a unidade e o plano analítico antes de examinar os resultados. Distinguir encaminhamento, confirmação humana e bloqueio.
2. Usar uma base consentida, independente e rotulada por origem conhecida. Reservar participantes inteiros para a avaliação final. Não repartir sessões de uma pessoa entre desenvolvimento e avaliação.
3. Fazer revisão cega com dois avaliadores, documentar discordâncias e auditar também uma amostra sem alertas. Registrar o motivo de exclusões e manter uma categoria para origem desconhecida.
4. Publicar contagens e denominadores por grupo, cobertura e limites dos pendentes. Se houver repetições, estimar incerteza agrupando por participante. Não tratar sessões correlacionadas como ensaios independentes.
5. Definir com a banca o custo tolerável de falsos positivos e a precisão desejada antes de dimensionar uma amostra. Evitar conclusões sobre grupos com poucos exemplos. Preservar apenas dados necessários e separar identificadores da análise.

## 5. Reprodução e apresentação

Na pasta pesquisa/arc-offline, use Node.js 22 ou superior. A conferência da fonte depende da cópia completa do repositório.

~~~sh
node verificar-fonte.cjs
node --test laboratorio.test.cjs regressao.test.cjs
node evidencias.cjs
~~~

O último comando imprime o equivalente a [resultado.json](resultado.json). A suíte verifica sua reprodução, inclusive a ordem e os rótulos. A saída é determinística, sem relógio de parede, rede ou dependências externas. No ambiente de validação com Node.js 24.22.3, os 25 testes passaram. A interface foi exercitada com um DOM simulado.

| Verificação | Abrangência |
|---|---|
| Compatibilidade | Nove referências da versão 3.42.3 e alteração simulada de cada uma |
| Duração | Três instantes em torno de cada uma de 1.440 transições |
| Histórico | 151 tamanhos de lista e oito entradas de total por tamanho |
| Métricas | Todas as 3.125 combinações de cinco contagens de 0 a 4 |
| Prevalência | 101 projeções inteiras, de 0% a 100% |
| Contabilidade fictícia | 1.000 operações enviadas duas vezes |

**Roteiro de três minutos.** No primeiro minuto, apresente a divergência entre acumulado e histórico e mova o controle de duração. No segundo, mostre as duas linhas de origem diferente com os mesmos horários e conte os inconclusivos. No terceiro, compare as projeções de 1% e 10% e explique por que uma triagem exige revisão. Encerre distinguindo a verificação do software da validação empírica.

**Pergunta provável da banca.** “Qual é a chance de o ARC Bot Completo ser detectado?” Os dados disponíveis não permitem estimá-la. Este estudo identifica limitações de medição e contabiliza erros em um modelo didático. Não houve observações de resultados do mecanismo real.
