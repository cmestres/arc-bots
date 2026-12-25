# Demonstração de CAPTCHA com o ARC Bot Completo

A entrega atual reúne **Upar, Chefes globais, Dungeon e Chefes de mapa**. Instale apenas o userscript completo; escolha o modo e inicie por botão/F8. Use **Modo → Encerrar sessão e salvar relatório** para finalizar. O [roteiro principal](../README.md#instalar-e-começar) é a referência de uso atual. As instruções dos dois userscripts separados abaixo servem para diagnóstico/rollback.

## Desempenho

O Bot Completo 3.5.10 contém Bot 2.9.4 e Observador 0.4.1. O chat é lido uma vez por segundo e não reconstrói repetidamente históricos grandes. O Observador procura desafios uma vez por segundo enquanto está esperando; com CAPTCHA ou resultado pendente, mantém os 250 ms. Skills continuam nos 200 ms e a vigia de vida/poções do Bot Completo roda a cada 100 ms, e pausas não regravam continuamente a mesma configuração.

Perfis do Chrome podem ter extensões, páginas e tempo de sessão diferentes. Para comparar consumo, use manualmente o Gerenciador de tarefas do Chrome e as [orientações oficiais](https://support.google.com/chrome/answer/1385029?hl=pt-BR). Use somente Bot Completo ou os dois módulos separados na guia, para evitar duas cópias disputando a página.

O uso padrão para novas instalações é **ARC Bot Completo**, com um único userscript e uma aba CAPTCHA no painel principal. O OCR pode ser iniciado pelo launcher ou pelo autostart descrito no [README principal](../README.md#migração-para-um-userscript-e-um-painel). Não precisa gerar, copiar ou colar chave. O Python não tem cota total de imagens e não acumula imagens ou resultados anteriores.

A execução é **contínua, sem limite de horas nem de entradas**. Você pode pausar/retomar e usar **Encerrar** para finalizar e salvar o relatório. Continuam as **3 tentativas por CAPTCHA**: se falharem, o Observador fecha o desafio sem ignorar o chefe, zera o ciclo e religa o Bot para clicar em **Entrar** novamente e gerar um CAPTCHA novo.

## Leia primeiro: são duas partes separadas

| Arquivo | Onde executa | Responsabilidade |
|---|---|---|
| `ARC-Bot-Completo.user.js` 3.5.10 | Tampermonkey, no Chrome do jogo | Entrega recomendada: Bot e Observador em um único painel. |
| `ARC-Bot-de-Chefes.user.js` 2.9.4 | Módulo-fonte; uso separado apenas para rollback | Favoritos, entrada, combate, habilidades, poções, ovos, Caçada e avisos ntfy. |
| `audit/ARC-Observador-Captcha.user.js` 0.4.1 | Módulo-fonte; uso separado apenas para rollback | Detecta o CAPTCHA, pede a leitura local, responde, controla tentativas e gera o relatório. |
| `audit/captcha_solver.py` | Python no mesmo computador | Processa cada imagem com dois modelos ddddocr, devolve o resultado e descarta os dados do pedido. |
| `Iniciar-OCR.bat`, `Iniciar-OCR.sh` e `audit/iniciar_ocr.py` | Windows e Linux | Iniciam o OCR em segundo plano ou reutilizam a instância já pronta, sem abrir outra cópia. |

Não é necessário ChatGPT, API paga ou chave de IA. As dependências/modelos são baixados na instalação; as imagens são processadas no próprio computador, em CPU. O navegador e o processo Python precisam continuar abertos.

**O bot lutar sem CAPTCHA não comprova que o OCR funciona.** O teste de saúde abaixo confirma o serviço. Uma entrada liberada após CAPTCHA, com a arena visível e o contador atualizado, confirma o fluxo no jogo.

## Instalação inicial no Windows, do zero

### 1. Baixar a versão certa e abrir a pasta

Use a branch **`main`**. Baixe o [pacote completo](https://github.com/cmestres/arc-bots/blob/main/output/arc-captcha-demonstracao.zip) pelo botão de download do arquivo no GitHub e extraia o ZIP. Se já está lendo o `LEIA-ME.md` do pacote extraído, continue com essa pasta.

Se preferir Git e ainda não tiver uma cópia:

```powershell
git clone --branch main --single-branch https://github.com/cmestres/arc-bots.git ARC-Bot
Set-Location .\ARC-Bot
```

Para uma pasta já baixada/clonada: abra no Explorador a pasta que contém `ARC-Bot-de-Chefes.user.js` e a subpasta `audit`. Na barra de endereço, digite `powershell` e pressione Enter. Confirme:

```powershell
Get-Location
Test-Path .\audit\captcha_solver.py
Test-Path .\audit\requirements-lock.txt
```

Os dois `Test-Path` devem retornar **`True`**. Todos os comandos seguintes partem dessa pasta; não execute a instalação dentro do ZIP aberto.

### 2. Preparar o Python, somente na primeira instalação

O ambiente verificado usa **Python 3.12 de 64 bits**. Confira:

```powershell
py -3.12 --version
```

O resultado deve começar com `Python 3.12`. Se `py` não existir ou a versão não for encontrada, instale Python 3.12 de 64 bits com o launcher para Windows e abra outro PowerShell. Se usa o caminho completo de um `python.exe` 3.12, substitua apenas `py -3.12` pelo executável correto no comando de criação do ambiente abaixo.

```powershell
py -3.12 -m venv .venv-audit
.\.venv-audit\Scripts\python.exe -m pip install -r .\audit\requirements-lock.txt
```

Espere a instalação terminar sem erro. Não é preciso executar `Activate.ps1` ou mudar a política de execução do PowerShell. Se `.venv-audit` e suas dependências já estão preparados nessa cópia do projeto, passe à etapa 3.

### 3. Iniciar o OCR sem chave

Com a etapa 2 já preparada, dê dois cliques em **`Iniciar-OCR.bat`**, na raiz da pasta extraída/clonada. Ele usa o Python de `.venv-audit` dessa mesma pasta, verifica a porta 8765 e inicia o serviço em segundo plano. Se já estiver pronto, apenas confirma que está rodando. Dois cliques repetidos no atalho não abrem outra instância.

Depois da mensagem de confirmação, pode fechar a janela do BAT: o OCR continua aberto em segundo plano. Os registros ficam em `audit/.runtime/solver-out.log` e `solver-err.log`. O BAT não instala dependências; faça a etapa 2 na primeira instalação.

Se preferir acompanhar o OCR diretamente no terminal, use:

```powershell
.\.venv-audit\Scripts\python.exe .\audit\captcha_solver.py
```

Espere estas mensagens e mantenha o PowerShell aberto:

```text
OCR pronto em http://127.0.0.1:8765
Modo local sem chave: no Observador, use Iniciar automático.
Sem cota total de imagens. Imagens processadas são descartadas; Ctrl+C encerra.
```

Nessa execução direta, é normal o terminal ficar ocupado: o serviço está esperando pedidos do navegador, e esse terminal precisa continuar aberto. **Não existe etapa de copiar chave no modo padrão.** Inicie sem `--require-token` e sem `--reuse-token`. Se aparecer erro de porta em uso, já existe uma instância na porta 8765; consulte o diagnóstico abaixo.

### 4. Instalar os scripts e iniciar no jogo

1. No perfil do Chrome em que vai jogar, abra o Tampermonkey.
2. Execute `py -3.12 unificado\build.py` no Windows ou `python3 unificado/build.py` no Linux para garantir que o arquivo unificado está atualizado.
3. Instale **ARC Bot Completo 3.5.10**. Desabilite o Bot de Chefes separado, o Observador separado e cópias antigas que disputem o personagem.
4. Entre no jogo e recarregue a página. Deve aparecer um único painel **ARC Bot Completo**, contendo a aba **CAPTCHA**.
5. Abra a lista de chefes e selecione favoritos compatíveis com o nível da conta.
6. Fique fora da arena e sem CAPTCHA antigo aberto. Na aba **CAPTCHA**, clique em **Iniciar automático**. A página recarrega para carregar a configuração.

Ligar somente o Bot de Chefes não inicia o ensaio com OCR. O botão **Chave do OCR (opcional)** pode ser ignorado no uso padrão. Uma chave antiga salva também não impede o uso do novo serviço sem chave.

Perfis do Chrome no mesmo computador podem usar o mesmo OCR local. Em outro computador, instale e inicie o Python lá: `127.0.0.1` sempre aponta para o próprio computador.

### 5. Confirmar o serviço sem esperar um CAPTCHA

Abra outro PowerShell, mantendo o OCR aberto, e execute:

```powershell
Invoke-RestMethod -Uri 'http://127.0.0.1:8765/health' -TimeoutSec 5 | ConvertTo-Json
```

Uma instância recém-iniciada deve responder:

```json
{
  "status": "ready",
  "engine": "ddddocr-1.6.1-sanitized-pngfix",
  "auth_required": false,
  "max_images_per_run": null,
  "image_storage": "none",
  "processed_images": 0
}
```

`processed_images` aumenta conforme o serviço processa pedidos. `auth_required: false` confirma que não exige chave. `max_images_per_run: null` confirma ausência de cota total. `image_storage: none` informa que o Python não arquiva imagens. A consulta não responde nenhum CAPTCHA no jogo.

## Uso nos próximos dias e atualização de uma instalação existente

Com as dependências já instaladas, dê dois cliques em **`Iniciar-OCR.bat`**. Ele funciona mesmo se você o abrir a partir de outra pasta, pois usa a localização do próprio arquivo. Para execução por outra ferramenta, `Iniciar-OCR.bat --sem-pausa` termina sem esperar uma tecla.

Também continua disponível a execução direta em um terminal:

```powershell
.\.venv-audit\Scripts\python.exe .\audit\captcha_solver.py
```

Depois, abra o jogo e use **Iniciar automático**. Se esse mesmo serviço já estiver aberto e saudável, não abra outro. Não há troca de chave a cada sessão no modo padrão.

**Para atualizar da versão anterior:**

1. Entre ensaios, use **Encerrar** na auditoria e salve o relatório final.
2. Encerre o OCR antigo com `Ctrl+C` no terminal que o iniciou. Se foi aberto em segundo plano por outra ferramenta, encerre a instância correspondente por essa ferramenta.
3. Substitua `audit/captcha_solver.py` pela versão desta entrega, na **cópia do projeto usada para executá-lo**. Atualizar o arquivo pelo Git/ZIP já faz essa substituição; não precisa editar código manualmente. As dependências não mudaram.
4. Inicie com o comando acima, **sem `--reuse-token`**. Um processo já aberto continua executando o código antigo até ser reiniciado.
5. Confira `/health`: deve mostrar `auth_required: false` e `max_images_per_run: null`.
6. Atualize o Observador para **0.4.1**, salve, recarregue o jogo e inicie um novo ensaio. O Bot de Chefes continua na versão **2.9.4**.

Para esta atualização, substitua **os dois userscripts**: o Bot de Chefes 2.9.4 reconhece bloqueios legados, e o Observador 0.4.1 mantém a execução contínua e reinicia o ciclo por uma nova entrada após três falhas. Ensaios antigos que ainda estavam ativos são migrados sem reiniciar seus contadores. Se a versão anterior já encerrou por um limite, use **Iniciar automático** para abrir uma nova sessão.

Os serviços anteriores limitavam o OCR a 12 ou 36 imagens e exigiam chave. Se aparecer `run_limit`, `service_run_limit` ou faltarem os novos campos de saúde, confira se está usando o arquivo atualizado e se o processo foi realmente reiniciado.

## A chave ainda serve para alguma coisa?

Sim: a chave autentica o cliente que chama o OCR. **Agora ela é opcional**, para simplificar a instalação local. O serviço padrão continua escutando somente em `127.0.0.1`, verifica o Host local e, quando o navegador informa Origin, aceita `https://arcmmo.com`, `https://www.arcmmo.com` e o do service worker da extensão (`chrome-extension://<32 letras>`), que é quem envia os POSTs pela ponte. Pedidos de leitura precisam usar JSON; formulários e `text/plain` são rejeitados. Essa verificação de formato e origem segue as medidas descritas pela [OWASP para APIs e requisições entre sites](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html#disallowing-simple-requests).

Sem chave, outros programas nesse computador também podem chamar o serviço. Quem quiser autenticação pode ativá-la explicitamente:

```powershell
.\.venv-audit\Scripts\python.exe .\audit\captcha_solver.py --require-token
```

Nesse modo opcional, o programa gera uma chave e imprime o caminho completo de `audit/.runtime/solver-token.txt`. Em outro PowerShell na mesma pasta, copie:

```powershell
(Get-Content -LiteralPath .\audit\.runtime\solver-token.txt -Raw).Trim() | Set-Clipboard
```

No Observador, use **Chave do OCR (opcional)** e cole o conteúdo. Esse procedimento também permite usar um serviço antigo autenticado. A chave não é uma API paga e não deve ir para o Git ou relatórios.

`--reuse-token` é uma opção de compatibilidade que **ativa a exigência de chave** e só funciona se o arquivo anterior ainda existir. Encerrar um serviço autenticado com `Ctrl+C` remove esse arquivo. Para o uso simples sem chave, não use nenhuma dessas opções.

## Imagens, memória e relatório final

- **Python:** processa um pedido por vez, sem cota total de imagens/ensaios, sem cache de resultados e sem gravar imagens no disco. Mantém os modelos e um contador; os dados de cada pedido são descartados ao terminar. A quantidade de imagens processadas não vira um histórico em memória.
- **Observador:** guarda pixels somente do desafio em andamento. Ao trocar de tentativa, observar a entrada, concluir a desistência ou encerrar o ensaio, descarta os pixels anteriores. Os hashes e eventos continuam disponíveis para o relatório.
- **Exportar imagem:** serve para o desafio ainda aberto. As imagens concluídas já descartadas não podem ser recuperadas pelo hash. Para evidência visual posterior, exporte durante o desafio ou grave a tela.
- **Relatório final:** **Encerrar** gera um único `arc-captcha-relatorio-final-….json`, com resumo, todas as falhas e eventos, hashes, respostas enviadas e entradas observadas. Não há encerramento por duração ou contagem nem download automático a cada erro. Pausar não exporta.

Os limites de tamanho do pedido, resolução e tamanho de cada imagem continuam existindo para controlar o consumo de memória de uma única leitura. Eles não limitam a quantidade total processada. O histórico textual do Observador é mantido durante o ensaio para compor o relatório.

## Comportamento do ensaio

- Execução contínua, **sem teto de horas ou entradas**. Há até **3 tentativas por CAPTCHA**; esse limite fecha e renova o desafio, sem encerrar a sessão nem ignorar o chefe.
- Uma resposta por imagem. Cada leitura é sanitizada para conter apenas `0–9`; candidatas com quatro ou mais dígitos são válidas. O serviço envia uma única candidata válida não ambígua, mesmo que apenas um modelo a produza, e se abstém se houver candidatas válidas divergentes. Isso não garante acerto.
- Após uma leitura concordante, espera **200–1000 ms** e confere se o ensaio continua ativo, sem pausa e com o mesmo desafio.
- Se o jogo renovar a imagem após uma resposta recusada, tenta a nova imagem. Pode usar um botão visível de renovação. Sem imagem renovada, não reenvia uma resposta já usada.
- Esgotadas as tentativas, fecha o CAPTCHA sem adicionar o chefe aos ignorados, zera os contadores do desafio e religa o Bot para uma nova entrada. Se a janela não fechar, aguarda o fechamento sem clicar fora do desafio.
- Ao observar a arena e o desafio fechado, registra a entrada e retoma o combate. Erros de OCR ficam acumulados no registro.
- Compras/vendas ficam desligadas na configuração do ensaio; ovos, Caçada e avisos ficam ligados, preservando tópico ntfy e filtro de raridades.
- **Ovos:** a cada 5 minutos, fora do chefe, tenta chocar até **6 prontos** e colocar até **6 novos na mesma visita**, conforme estoque e espaços livres. Relê a lista entre as ações, espera controles que estejam atualizando e reabre a aba se o jogo fechá-la. Pausa, CAPTCHA ou chamado de chefe interrompem o lote. Não usa aceleração paga.
- **Pausar/Retomar**, o botão principal do bot e **F8** pausam/retomam a mesma sessão, inclusive após uma pausa longa. Minimizar não pausa. O painel pode ser movido pelo título.
- Após encerramento, o botão principal pode devolver controle manual ao bot; outro ensaio com OCR começa por **Iniciar automático**. **Restaurar configuração anterior** encerra, gera o relatório e recupera as preferências, mantendo o bot desligado.

## Diagnóstico

| Sintoma | O que conferir/fazer |
|---|---|
| `Test-Path` retorna `False` | Abra o PowerShell na pasta extraída/clonada que contém `audit`. |
| `py` não reconhecido ou Python 3.12 ausente | Prepare Python 3.12 de 64 bits com o launcher, ou use o caminho completo do executável correto para criar o ambiente. |
| `.venv-audit\Scripts\python.exe` não encontrado | Faça a etapa 2 nessa cópia do projeto. |
| BAT informa porta ocupada por outro serviço ou OCR antigo | O atalho não encerra processos. Identifique a instância anterior e encerre-a antes de abrir a versão nova; um OCR já saudável é reutilizado. |
| BAT informa falha ao iniciar | Confira `audit/.runtime/solver-err.log`, a instalação das dependências e o resultado de `/health`. |
| `No module named ddddocr` ou `PIL` | Instale `requirements-lock.txt` com o Python de `.venv-audit`. |
| Ainda não apareceu `OCR pronto` | Aguarde a carga dos modelos e confira o erro no terminal, se houver. |
| `WinError 10048` / porta em uso | Já existe uma instância em 8765. Identifique e encerre a anterior antes de abrir a versão nova, ou use a existente se o teste de saúde confirmar a configuração desejada. |
| `/health` dá conexão recusada ou demora até expirar | Confira se o Python está aberto nesse computador e escutando na porta 8765. |
| `/health` sem chave dá HTTP 403 | O processo ainda exige autenticação. Reinicie a versão nova sem flags ou configure a chave opcional, se quiser manter autenticação. |
| `run_limit`, `service_run_limit` ou campos novos ausentes em `/health` | Há um processo antigo rodando. Trocar o arquivo no disco não atualiza um processo já aberto; reinicie-o. |
| Observador ainda exige configurar chave para iniciar | Confira se atualizou, salvou e habilitou a versão 0.4.1 no perfil certo e recarregou o jogo. |
| HTTP 415 / `json_required` | O pedido ao `/solve` precisa ter `Content-Type: application/json`; o Observador desta entrega já envia esse cabeçalho. |
| Serviço saudável, mas apenas combate sem CAPTCHA | Inicie pelo painel da auditoria e confirme uma liberação após desafio real. Combate sem desafio não testa o OCR. |
| `imagem_indisponivel` | A captura falhou antes da leitura: carregamento, dimensão ou restrição de origem podem impedir copiar os pixels. A falha entra no teto de tentativas e no relatório. |

Para outra pessoa ou IA ajudar, informe a etapa, `Get-Location`, versão do Python, erro completo e resultado de `/health`. No modo padrão não existe chave para pedir ou configurar.

## Verificação local e evidências

```powershell
node --test tests/bot-chefes-farm.test.cjs tests/captcha-auditoria.test.cjs tests/captcha-imagem.test.cjs tests/captcha-diagnostico.test.cjs tests/captcha-controles.test.cjs tests/captcha-retentativas.test.cjs
.\.venv-audit\Scripts\python.exe -m unittest discover -s tests -p test_captcha_solver.py -v
.\.venv-audit\Scripts\python.exe audit/smoke_ocr.py
```

O último comando usa imagem **sintética**, não captura do jogo. O resultado em `tmp/ocr/` é diagnóstico do OCR.

A observação inicial registrou um desafio e entrada no Krumdar com visão. Em outra rodada, o painel registrou entrada após CAPTCHA no Thalzor e retomada do bot. Isso não mede taxa geral, ganhos ou farm prolongado. O [relatório](https://github.com/cmestres/arc-bots/blob/main/audit/RELATORIO.md), o [registro inicial](https://github.com/cmestres/arc-bots/blob/main/audit/evidencia-observada.json) e o PDF do pacote documentam as rodadas anteriores; este guia descreve a configuração atual. Não apresente uma amostra como garantia de 100%.

## Preparação do Python no Linux

O ambiente verificado usa Python 3.12 de 64 bits. Na raiz do clone:

```bash
python3.12 --version
python3.12 -m venv .venv-audit
.venv-audit/bin/python -m pip install -r audit/requirements-lock.txt
chmod +x Iniciar-OCR.sh
./Iniciar-OCR.sh
```

Se o executável 3.12 tiver outro nome, substitua `python3.12` apenas na criação do ambiente. Para autostart, reinício após atualização e remoção do serviço, siga a [seção de autostart do README principal](../README.md#autostart-no-linux).

## Atualização

O procedimento completo de `git pull`, rebuild, atualização do userscript único e reinício do OCR está no [README principal](../README.md#atualizar-a-instalação). Sempre execute `python3 unificado/build.py --check` depois do build; no Windows, use `py -3.12 unificado\build.py --check`.
