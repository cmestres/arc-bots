# ARC · Ensaio de detecção temporal

Abra `index.html` com `laboratorio.js` e `avaliacao.js` na mesma pasta. Não exige instalação, conta ou conexão. Para os testes, execute `node --test laboratorio.test.cjs regressao.test.cjs revisoes.test.cjs` nesta pasta com Node.js 22 ou superior.

Consulte o [relatório para a banca](RELATORIO.md), a [saída reproduzível](resultado.json) e as [referências do ARC](referencia.json). Execute `node evidencias.cjs` para reproduzir as contagens e os limites dos casos inconclusivos.

## Auditoria prática de revisões administrativas

Abra [revisoes.html](revisoes.html) localmente. Teste com **Ver exemplo fictício** e use **Limpar** antes de preencher dados próprios. No [modelo CSV](modelo-revisoes.csv), preencha a segunda linha com quatro totais de uma mesma população na mesma data de corte. Não use logs individuais. Se uma decisão tiver vários recursos, conte somente o último estado da decisão original. Uma revisão concluída deve estar em apenas uma das duas categorias finais.

Importe o CSV ou digite as contagens. Salve o resultado em JSON ou use a impressão do navegador. A soma das categorias é validada, mas a origem das contagens não pode ser confirmada pelo formulário. Reversões não identificam automaticamente falsos positivos. Os registros de dungeons e o histórico de chefes não contêm os resultados administrativos necessários.

## Roteiro para a apresentação

1. Compare as duas primeiras linhas. Uma rotina programada e um exercício humano idealizado recebem os mesmos horários. Como o detector vê a mesma sequência, encaminha ambos à revisão. A origem é um rótulo definido no experimento.
2. Observe a tarefa programada. Ela recebe atenção, mas não chega à revisão. Para a pergunta “foi encaminhada à revisão?”, é um falso negativo.
3. Compare os dois últimos exemplos. Um tem poucas decisões. No outro, a repetição de uma tecla não representa novas decisões. Em ambos faltam dados para concluir.
4. Mova o controle de tempo. O mesmo texto no relatório admite diferentes durações. Não sabemos como foi medido o intervalo citado no relato.

## Método e limites

O cálculo de minutos reproduz a expressão de [ARC-Bot-Completo.user.js, linha 3360](https://github.com/cmestres/arc-bots/blob/5e4ddd8f185fda451ed5fdc2b1e10c9e6c198740/ARC-Bot-Completo.user.js#L3360), também usada na linha 13939. O relógio é virtual. O laboratório não executa o userscript.

A triagem adapta as seções 3 e 5 do guia Detecção de scripts (21/12/2026). Analisa uma janela de dez minutos por sessão, com pelo menos 100 decisões e primeira decisão há pelo menos nove minutos. Soma 60 pontos por coeficiente de variação dos intervalos inferior a 0,1 e 40 se todos os intervalos forem inferiores a cinco segundos. Os níveis de atenção e revisão começam em 40 e 100 pontos. Sem intervalo médio positivo, o resultado é inconclusivo.

A análise considera apenas o tempo entre decisões. Não há coleta de dados, pontuação acumulada entre sessões, CAPTCHA, bloqueio ou comunicação com serviços externos. O detector é um modelo hipotético. Os casos foram construídos para ilustrar limites, sem representar uma população real. O ensaio não demonstra uma falha no servidor do ARC MMO.

## Compatibilidade e reprodução

Na raiz do repositório, rode `node pesquisa/arc-offline/verificar-fonte.cjs`. O verificador lê o código-fonte, sem executá-lo. Confere a versão, o limite do histórico, a fórmula e os trechos de contagem e exibição. O ZIP independente não inclui o userscript. O verificador requer a estrutura do repositório.

O painel usa o total acumulado e lista até 50 registros recentes. O resumo textual usa a extensão dessa lista. Veja as linhas 1963–1968, 1996–1998, 3375 e 13927–13943 da versão 3.42.3. A função resumirARC reproduz um subconjunto do relatório arcBotRel para entradas válidas. Não acessa o armazenamento de nenhum navegador. O exemplo de 80 chefes é sintético. As gravações de dungeons não participam do ensaio.

## Controles independentes

A projeção usa taxas hipotéticas fixas. Com 1% de automação em 10.000 sessões, a hipótese produz 90 verdadeiros positivos e 99 falsos positivos. Não se deve extrapolar esse resultado para o jogo. O intervalo de Wilson é uma ilustração matemática de amostragem binomial e não valida as hipóteses. A cobertura é a fração com decisão. As demais métricas usam somente casos conclusivos.

A simulação de saldo ilustra a seção 4 do guia. A operação aceita tem identificador único, horário do servidor e custo ou crédito definido pelo servidor. Pedidos rejeitados não alteram saldo nem o horário da última aceitação. Esta demonstração não implementa persistência nem concorrência.
