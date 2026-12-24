# Click Lab: relatório comparativo de eventos de entrada

Data: 24/12/2026. Base auditada: `b51793f`, branch `hardening`.

**Estado: parcial.** As séries JavaScript (Linux e Windows) e AutoHotkey (Windows) foram medidas. A de mouse físico não foi executada, e nenhum valor dela aparece aqui como medido.

## 1. O que foi executado

| Fonte | Cliques | Ambiente | Situação |
|---|---|---|---|
| JavaScript `element.click()` | 35 | Chrome for Testing 159.0.8154.112, Linux, headless | Medido |
| JavaScript `dispatchEvent` | 35 | Mesmo | Medido |
| JavaScript `element.click()` | 35 | Chrome 159.0.8154.113, Windows 11, com interface | Medido |
| JavaScript `dispatchEvent` | 35 | Mesmo | Medido |
| AutoHotkey 2.0.34 (`SendInput`) | 35 | Mesmo | Medido |
| Mouse físico | 0 | Windows, Chrome do usuário | Pendente: exige uma pessoa no mouse |

Dados brutos: `resultados/javascript-chrome-linux.json` e `resultados/windows-chrome.json`. Resumo: `node analisar.cjs resultados/<arquivo>.json`.

Condições da série do Windows, executada pelo Claude sem uma pessoa no computador:

- A página foi servida sem alteração em `http://127.0.0.1`, e não aberta por `file://`, porque a ferramenta de controle do navegador só aceita `http`.
- As três séries estão na mesma sessão, em uma janela própria do Chrome. Os botões JavaScript, o seletor de origem e a exportação foram acionados por script.
- Um script auxiliar, fora do repositório, pôs o cursor sobre o alvo e enviou F8. Os 35 cliques foram feitos por `serie-autohotkey.ahk`, que passou na validação de sintaxe sem correção.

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

## 3. Resultados medidos

### 3.1 JavaScript, Linux headless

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

### 3.2 JavaScript, Windows

Construtores, `isTrusted`, sequência, `pointerType`, `button`, `buttons` e `pressure` foram iguais aos do Linux em todos os eventos.

| Propriedade | `element.click()` (n=35) | `dispatchEvent` (n=35) |
|---|---|---|
| `holdMs` | não existe | mediana 0,0; máximo 0,2 |
| Intervalo | mediana 101,2 ms (100,2 a 102,2) | mediana 101,0 ms (100,5 a 103,6) |

### 3.3 AutoHotkey (`SendInput "{Click}"`), Windows

| Propriedade | Medido (n=35) |
|---|---|
| `isTrusted` | `true` em todos os 175 eventos |
| Sequência | `pointerdown > mousedown > pointerup > mouseup > click` em 35/35 |
| Construtor do `click` | `PointerEvent` |
| `pointerType` | `mouse` nos PointerEvent; ausente nos MouseEvent |
| `button` / `buttons` | 0 / 1 nos `down`; 0 / 0 nos demais |
| `pressure` | 0,5 no `pointerdown`; 0 no `pointerup` e no `click` |
| `detail` do `click` | 1 em 22, 2 em 10, 3 em 3 |
| Coordenadas de tela | (424, 492) em todos |
| Coordenadas na página | (216, 310) em 32 cliques; (216, 366) nos 3 últimos |
| `holdMs` | mediana 0,3 ms (0,1 a 0,7) |
| Intervalo | mediana 502,9 ms (489,0 a 582,9), desvio padrão 32,5 |

- **`detail` 2 e 3** indicam duplo e triplo clique. O limite de duplo clique deste Windows é 500 ms, próximo do `Sleep 500` do script. Dos 34 intervalos, 31 seguem a regra "até 500 ms conta como múltiplo"; os 3 restantes ficam entre 500,1 e 500,7 ms. É efeito do intervalo escolhido, não marca do AutoHotkey.
- **`clientY`** mudou 56 px a partir do clique 33 com o cursor parado na tela. A área da página se deslocou dentro da janela. A causa não foi determinada.

## 4. Hipóteses

### 4.1 AutoHotkey: hipótese e medição

| Hipótese anterior | Resultado |
|---|---|
| `isTrusted: true` | Confirmada |
| Sequência completa | Confirmada |
| `click` como `PointerEvent` | Confirmada |
| `pointerType: mouse` | Confirmada |
| `button` / `buttons` 0 / 1 no `down` | Confirmada |
| `pressure` 0,5 pressionado e 0 solto | Confirmada |
| Coordenadas fixadas pelo script | **Confirmada só na tela.** Na página houve dois valores de `clientY`. O script não define posição: usa a do cursor |
| Duração fixada pelo script | **Não confirmada.** O script não define duração; ela variou de 0,1 a 0,7 ms |
| Intervalo fixado pelo script | **Não confirmada.** O valor nominal é 500 ms, mas o medido variou de 489,0 a 582,9 ms |

### 4.2 Mouse físico: ainda não medido

**Nada nesta tabela foi medido.** São expectativas da especificação e do funcionamento do sistema, a confirmar.

| Propriedade | Mouse físico |
|---|---|
| `isTrusted` | `true` |
| Sequência | completa |
| Construtor do `click` | `PointerEvent` |
| `pointerType` | `mouse` |
| `button` / `buttons` no `down` | 0 / 1 |
| `pressure` | 0,5 pressionado; 0 solto |
| Coordenadas, duração, intervalo | variáveis |

A pressão de 0,5 é um valor convencional para mouse pressionado. Não é leitura de força.

## 5. Limitações do `isTrusted`

1. **Ele descreve quem criou o evento, não quem agiu.** `true` significa que o navegador gerou o evento. `false`, que ele veio de `dispatchEvent()` ou `click()`. (Documentado pela MDN; o `false` foi medido aqui.)
2. **`false` não prova má-fé.** Bibliotecas de interface, testes e recursos de acessibilidade usam eventos sintéticos legítimos.
3. **`true` não prova presença humana.** No teste do instrumento, cliques gerados por protocolo de automação do navegador saíram com `isTrusted: true`. O AutoHotkey teve o mesmo resultado: `true` em 175/175 eventos, sem nenhuma pessoa clicando.
4. **O valor só é avaliado no cliente.** Um servidor não pode tratá-lo como prova de origem.
5. **Tempo e coordenadas também não identificam a fonte.** Uma pessoa pode ser regular, e acesso remoto ou tecnologia assistiva altera os padrões.

Conclusão: `isTrusted` separa eventos criados por script na página dos criados pelo navegador. Não separa pessoa de automação e não serve sozinho para acusar nem para inocentar.

## 6. Limitações deste estudo

- Falta a série de mouse físico. Sem ela, este estudo não compara AutoHotkey com uma pessoa.
- A série AutoHotkey é uma só, com cursor parado, um método de envio e um intervalo. Não representa outros scripts.
- A extensão de controle do navegador estava ativa durante a série do Windows. O efeito dela sobre os tempos não foi medido.
- RustDesk e Duet Display estavam abertos no computador. Um clique feito por acesso remoto **não é mouse físico**: é entrada injetada pelo programa. A série física precisa do mouse ligado ao computador.
- Uma pessoa, um mouse e uma máquina não permitem generalizar.
- O navegador reduz a precisão dos tempos. Diferenças próximas de 0,1 ms não têm significado.
- `pointermove` não é registrado.

## 7. Como completar

Falta apenas a série de mouse físico, com uma pessoa no computador e sem acesso remoto.

1. Abra `index.html` no Chrome do Windows, selecione **Mouse físico** e clique 35 vezes no alvo com o mouse ligado ao computador.
2. Clique em **Exportar JSON** e salve como `resultados/windows-chrome-mouse.json`, sem sobrescrever `windows-chrome.json`.
3. Rode `node analisar.cjs resultados/windows-chrome.json resultados/windows-chrome-mouse.json` e atualize as seções 1, 3 e 4.2.

Para repetir a série AutoHotkey, abra `serie-autohotkey.ahk` (v2), selecione **AutoHotkey** e, com o cursor sobre o alvo, aperte F8. F9 interrompe.

## Fontes

- MDN, `Event.isTrusted`: https://developer.mozilla.org/en-US/docs/Web/API/Event/isTrusted
- W3C, Pointer Events: https://www.w3.org/TR/pointerevents/
- W3C, asserções de teste sobre `pressure`: https://www.w3.org/wiki/PointerEvents/TestAssertions
