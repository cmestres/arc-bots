# Click Lab: relatório comparativo de eventos de entrada

Data: 24/12/2026. Base auditada: `b51793f`, branch `hardening`.

**Estado: parcial.** A série JavaScript foi medida. As séries de mouse físico e AutoHotkey não foram executadas, e nenhum valor delas aparece aqui como medido.

## 1. O que foi executado

| Fonte | Cliques | Ambiente | Situação |
|---|---|---|---|
| JavaScript `element.click()` | 35 | Chrome for Testing 159.0.8154.112, Linux, headless | Medido |
| JavaScript `dispatchEvent` | 35 | Mesmo | Medido |
| Mouse físico | 0 | Windows, Chrome do usuário | Pendente: exige uma pessoa no mouse |
| AutoHotkey | 0 | Windows, Chrome do usuário | Pendente: script pronto, não executado nem testado |

Dados brutos: `resultados/javascript-chrome-linux.json`. Resumo: `node analisar.cjs resultados/javascript-chrome-linux.json`.

A série JavaScript não foi feita no Chrome do Windows. Para comparar as três fontes no mesmo ambiente, repita-a lá pelos dois botões da página.

## 2. Auditoria do código original (`b51793f`)

"Reproduzido" indica falha provocada em teste. "Leitura" indica conclusão tirada do código.

| # | Falha | Evidência | Correção |
|---|---|---|---|
| 1 | O botão JavaScript mudava o seletor para "JavaScript" e o deixava assim. Um clique real seguinte era gravado como JavaScript com `isTrusted: true`. | Reproduzido | O rótulo JavaScript só vale durante o disparo feito pela página |
| 2 | Pressionar no alvo e soltar fora deixava `down` pendente. O `click()` seguinte recebeu duração falsa de 534 ms. | Reproduzido | Soltar fora ou cancelar descarta o pressionamento |
| 3 | O tempo era `performance.now()` no handler, não `event.timeStamp`. Atraso no `pointerdown` em 30 cliques: mediana 0,6 ms, máximo 3,1 ms. | Reproduzido | Grava os dois tempos; os cálculos usam `event.timeStamp` |
| 4 | O log era redesenhado dentro do handler, entre um evento e o próximo. | Leitura | Desenho adiado |
| 5 | A duração ia de `pointerdown` a `click`, não a `pointerup`. | Leitura | `holdMs` mede `pointerdown` a `pointerup` |
| 6 | O construtor não era gravado, o que impedia comparar MouseEvent e PointerEvent. | Leitura | Campo `constructor` |
| 7 | Faltavam `detail`, `pointerId`, `isPrimary`, coordenadas de tela, dimensões, série e ambiente. | Leitura | Campos adicionados, schema 3 |
| 8 | Enter no alvo gera `click` confiável, sem `pointerdown`, sob o rótulo de mouse. | Reproduzido | Não bloqueado; aparece na sequência como `click` isolado |

A página não fez requisição de rede além do próprio arquivo, na versão original e na nova.

A origem manual continua sendo **declarada, não verificada**. A página não tem como confirmá-la.

## 3. Resultados medidos: JavaScript

| Propriedade | `element.click()` (n=35) | `dispatchEvent` (n=35) |
|---|---|---|
| `isTrusted` | `false` em 35/35 cliques | `false` em todos os 175 eventos |
| Sequência | só `click` | `pointerdown > mousedown > pointerup > mouseup > click` |
| Construtor do `click` | `PointerEvent` | `MouseEvent`, escolhido pelo script |
| `pointerType` | `""` | `""` nos PointerEvent; ausente nos MouseEvent |
| `button` / `buttons` | 0 / 0 | 0 / 0 em todos, inclusive nos `down` |
| `pressure` | 0 | 0 nos PointerEvent; ausente nos MouseEvent |
| Coordenadas | (0, 0) | centro do alvo, definido pelo script |
| `holdMs` | não existe: não há `pointerdown` | mediana 0,1; máximo 0,3 |
| Intervalo | mediana 100,4 ms (100,3 a 100,6) | mediana 100,5 ms (100,4 a 100,7) |

No `dispatchEvent`, os campos refletem o que o script informou e os padrões da API. A sequência, as coordenadas e o construtor são escolhas do teste, não características do JavaScript. O intervalo vem do `setTimeout` de 100 ms do laboratório.

## 4. Hipóteses: mouse físico e AutoHotkey

**Nada nesta seção foi medido.** São expectativas da especificação e do funcionamento do sistema, a confirmar.

| Propriedade | Mouse físico | AutoHotkey (`SendInput`) |
|---|---|---|
| `isTrusted` | `true` | `true`: o navegador recebe a entrada do Windows e cria o evento |
| Sequência | completa | completa |
| Construtor do `click` | `PointerEvent` | `PointerEvent` |
| `pointerType` | `mouse` | `mouse` |
| `button` / `buttons` no `down` | 0 / 1 | 0 / 1 |
| `pressure` | 0,5 pressionado; 0 solto | igual |
| Coordenadas, duração, intervalo | variáveis | fixados pelo script de teste |

A pressão de 0,5 é um valor convencional para mouse pressionado. Não é leitura de força.

## 5. Limitações do `isTrusted`

1. **Ele descreve quem criou o evento, não quem agiu.** `true` significa que o navegador gerou o evento. `false`, que ele veio de `dispatchEvent()` ou `click()`. (Documentado pela MDN; o `false` foi medido aqui.)
2. **`false` não prova má-fé.** Bibliotecas de interface, testes e recursos de acessibilidade usam eventos sintéticos legítimos.
3. **`true` não prova presença humana.** No teste do instrumento, cliques gerados por protocolo de automação do navegador saíram com `isTrusted: true`. Para o AutoHotkey, o mesmo resultado é hipótese.
4. **O valor só é avaliado no cliente.** Um servidor não pode tratá-lo como prova de origem.
5. **Tempo e coordenadas também não identificam a fonte.** Uma pessoa pode ser regular, e acesso remoto ou tecnologia assistiva altera os padrões.

Conclusão: `isTrusted` separa eventos criados por script na página dos criados pelo navegador. Não separa pessoa de automação e não serve sozinho para acusar nem para inocentar.

## 6. Limitações deste estudo

- Faltam duas das três fontes, e a série JavaScript é de outro sistema e em modo headless.
- RustDesk e Duet Display estavam abertos no computador. Um clique feito por acesso remoto **não é mouse físico**: é entrada injetada pelo programa. A série física precisa do mouse ligado ao computador.
- Uma pessoa, um mouse e uma máquina não permitem generalizar.
- O navegador reduz a precisão dos tempos. Diferenças próximas de 0,1 ms não têm significado.
- `pointermove` não é registrado.

## 7. Como completar

1. Abra `index.html` no Chrome do Windows. Clique nos dois botões JavaScript e aguarde o fim de cada série.
2. Selecione **Mouse físico** e clique 35 vezes no alvo com o mouse ligado ao computador.
3. Abra `serie-autohotkey.ahk` (AutoHotkey v2) e selecione **AutoHotkey**. Com o cursor sobre o alvo, aperte F8. F9 interrompe.
4. Clique em **Exportar JSON**, salve em `resultados/` e rode `node analisar.cjs resultados/click-lab.json`.

## Fontes

- MDN, `Event.isTrusted`: https://developer.mozilla.org/en-US/docs/Web/API/Event/isTrusted
- W3C, Pointer Events: https://www.w3.org/TR/pointerevents/
- W3C, asserções de teste sobre `pressure`: https://www.w3.org/wiki/PointerEvents/TestAssertions
