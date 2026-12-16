# Demonstração de CAPTCHA com o Bot de Chefes

Esta entrega contém a PoC e o relatório da observação inicial. A correção do jogo não está incluída.

**Já observado:** um desafio, uma resposta (`6213`) e entrada liberada na arena do Krumdar.
**Preparado na PoC:** continuidade automática com o Bot de Chefes e OCR local, por até uma hora e até 3 tentativas de CAPTCHA por chefe.
**Validação adicional:** o painel registrou uma entrada após CAPTCHA no Thalzor, com o bot retomando o ciclo. A taxa geral e uma sessão completa de uma hora continuam não medidas.

**Limites atuais da branch:** o commit `1792f44` aumentou o teto do Observador de 12 para **1.200 entradas**. O serviço OCR continua com seu teto independente de **36 imagens distintas por ensaio**. Aumentar o primeiro número não aumenta o segundo; uma sessão com muitos desafios pode esgotar o OCR antes do teto de entradas. A documentação abaixo explica ambos.

## Leia primeiro: são duas partes separadas

O combate roda no Chrome. A leitura dos números do CAPTCHA roda em um programa Python, no mesmo computador. Para resolver CAPTCHAs automaticamente, as duas partes precisam estar funcionando.

| Parte | Onde fica | O que instalar/configurar |
|---|---|---|
| Bot de Chefes 2.8.4 | Tampermonkey do Chrome | Conteúdo de `ARC-Bot-de-Chefes.user.js`. |
| Observador de CAPTCHA 0.2.6 | Tampermonkey, no mesmo perfil do jogo | Conteúdo de `audit/ARC-Observador-Captcha.user.js` e a chave do OCR local. |
| OCR local | Processo Python no computador | Executar `audit/captcha_solver.py` com as dependências instaladas. |

**Por que trocar só os dois scripts pode funcionar em um computador já preparado?** O OCR pode continuar aberto em segundo plano e a chave pode já estar salva no Observador. Trocar os scripts não exige reinstalar tudo a cada vez. Em outro computador, o estagiário precisa preparar e iniciar seu próprio OCR; copiar somente os userscripts não instala esse serviço.

O bot estar lutando ou entrando em chefes sem CAPTCHA não confirma a leitura automática. O teste de saúde abaixo confirma o serviço local; o contador de entradas liberadas após CAPTCHA e a transição para a arena confirmam o fluxo no jogo.

## O que é a key e quem a gera

**Key, chave e token são a mesma coisa neste projeto:** uma senha aleatória gerada automaticamente pelo `captcha_solver.py` quando o serviço inicia com sucesso. Não é chave do ChatGPT, OpenAI ou GitHub. Você não precisa inventar a chave nem editar código para gerá-la.

O arquivo da chave é `audit/.runtime/solver-token.txt`, dentro da pasta da cópia do projeto que executou o OCR. O programa imprime o caminho completo desse arquivo ao iniciar. Se houver duas cópias do repositório, use o arquivo indicado pelo processo que está rodando.

O reconhecimento usa os dois modelos ddddocr locais, em CPU. Não exige API paga nem cobrança por imagem. As dependências e os modelos são baixados na instalação; as imagens do ensaio são processadas localmente. A chave não deve ser publicada no Git ou incluída em relatórios.

## Arquivos

- `ARC-Bot-de-Chefes.user.js`: bot existente, atualizado para reconhecer os controles PT/EN.
- `audit/ARC-Observador-Captcha.user.js`: detecção, OCR local, pausa/retomada e exportação do ensaio.
- `audit/captcha_solver.py`: serviço OCR em loopback; recebe somente a imagem do desafio.
- `audit/requirements-lock.txt`: versões do ambiente usado para verificação.
- `audit/RELATORIO.md` e `output/pdf/ARC-CAPTCHA-001.pdf`: relatório para o cliente.
- `audit/evidencia-observada.json`: registro estruturado da demonstração inicial.

O PDF e o relatório registram as observações e configurações das rodadas anteriores. Para instalar e conferir os limites da branch atual, use este guia.

## Quem controla cada parte

| Arquivo | Responsabilidade |
|---|---|
| `ARC-Bot-de-Chefes.user.js` | Escolhe chefes favoritos, entra, combate, usa habilidades e poções, aguarda o sorteio e procura outra entrada. |
| `audit/ARC-Observador-Captcha.user.js` | Coordena o ensaio: configura limites, pausa o bot, detecta e captura o CAPTCHA, pede a leitura ao serviço local, preenche uma resposta e retoma o bot após observar a arena. Também gera evidências. Não é apenas um relatório. |
| `audit/captcha_solver.py` | Lê a imagem com dois modelos ddddocr locais. Trata transparência do PNG e só devolve candidato quando ambos concordam em quatro dígitos. Não controla combate nem preenche a página. |

Fluxo: **Observador → Bot de Chefes → CAPTCHA → Observador → OCR Python → Observador → retomada do Bot de Chefes**.

Depois de iniciar, esse fluxo não depende do chat nem de uma API de IA. O Chrome e o serviço Python precisam continuar abertos. O token é a senha do serviço local, não créditos de IA.

O Bot 2.8.4 e o Observador 0.2.6 partem dos scripts 2.8.2 e 0.2.3 fornecidos no teste local. O Observador acumula eventos e imagens em memória, com uma cópia de recuperação no armazenamento local. Falhas não abrem a janela de salvar arquivo. Ao encerrar, é gerado um único relatório JSON com resumo, todos os eventos e hashes das imagens; as imagens podem ser exportadas separadamente. O token não é incluído. Esse registro não é log do servidor do jogo.

## Instalação inicial no Windows, do zero

### 1. Obter a versão certa e abrir a pasta

Esta entrega está na branch **`codex/audit-demo-20261216`**. Use os arquivos dessa branch juntos.

Você pode baixar o [pacote completo](https://github.com/cmestres/arc-bots/blob/codex/audit-demo-20261216/output/arc-captcha-demonstracao.zip) pelo GitHub e extrair o ZIP em uma pasta. Na página do ZIP, use o botão de download do arquivo. Não execute a instalação dentro do ZIP aberto no Explorador. Se já está lendo o `LEIA-ME.md` do pacote extraído, continue com essa pasta.

Se preferir Git e ainda não tiver essa cópia local, execute no PowerShell:

```powershell
git clone --branch codex/audit-demo-20261216 --single-branch https://github.com/cmestres/arc-bots.git ARC-Bot
Set-Location .\ARC-Bot
```

Se já baixou ou clonou, abra a pasta que contém `ARC-Bot-de-Chefes.user.js` e a subpasta `audit`. No Explorador do Windows, clique na barra de endereço, digite `powershell` e pressione Enter. Isso abre o terminal nessa pasta.

Confirme antes de continuar:

```powershell
Get-Location
Test-Path .\audit\captcha_solver.py
Test-Path .\audit\requirements-lock.txt
```

Os dois `Test-Path` devem retornar **`True`**. Todos os comandos seguintes partem dessa mesma pasta. Um resultado `False` indica pasta errada ou pacote incompleto.

### 2. Preparar o Python, somente na primeira instalação

O ambiente verificado usa **Python 3.12 de 64 bits**. Confirme que o launcher `py` encontra essa instalação:

```powershell
py -3.12 --version
```

O resultado deve começar com `Python 3.12`. Se `py` não existir ou a versão não for encontrada, instale Python 3.12 de 64 bits com o launcher para Windows e abra outro PowerShell antes de continuar. Uma instalação que usa somente o executável `python.exe` também pode ser usada: confirme sua versão e substitua apenas `py -3.12` pelo caminho completo desse executável no comando de criação do ambiente abaixo.

Crie o ambiente e instale as dependências:

```powershell
py -3.12 -m venv .venv-audit
.\.venv-audit\Scripts\python.exe -m pip install -r .\audit\requirements-lock.txt
```

Espere a instalação terminar sem erro. Não é necessário executar `Activate.ps1` nem mudar a política de execução do PowerShell: os comandos usam diretamente o Python do ambiente.

Se `.venv-audit` já existe e suas dependências já foram instaladas nessa cópia do projeto, passe à etapa 3.

### 3. Iniciar o OCR e gerar a chave

No mesmo PowerShell, execute:

```powershell
.\.venv-audit\Scripts\python.exe .\audit\captcha_solver.py
```

Espere aparecerem as mensagens:

```text
OCR pronto em http://127.0.0.1:8765
Token local salvo em: CAMINHO_COMPLETO_DA_SUA_PASTA\audit\.runtime\solver-token.txt
No painel de auditoria, use Configurar OCR local e cole o token. Ctrl+C encerra.
```

O caminho acima é ilustrativo; use o caminho completo mostrado no seu terminal. **É essa inicialização que gera a chave.** Não crie `solver-token.txt` manualmente.

Deixe esse PowerShell aberto. É normal ele ficar ocupado, sem devolver o prompt: o OCR está esperando pedidos do navegador. `Ctrl+C` encerra o serviço. Não inicie outra cópia se já houver um OCR usando a porta 8765; veja o diagnóstico abaixo.

### 4. Copiar a chave, em outro PowerShell

Abra **um segundo PowerShell na mesma pasta do projeto**, mantendo o primeiro aberto com o OCR. Execute:

```powershell
Test-Path .\audit\.runtime\solver-token.txt
(Get-Content -LiteralPath .\audit\.runtime\solver-token.txt -Raw).Trim() | Set-Clipboard
```

O primeiro comando deve retornar `True`. O segundo copia a chave inteira para a área de transferência, sem imprimi-la. Se quiser visualizar o arquivo, abra o caminho indicado pelo OCR no Bloco de Notas; copie somente o conteúdo, sem o nome do arquivo, espaços extras ou aspas.

### 5. Instalar os dois scripts e colar a chave no jogo

1. Abra o Chrome **no perfil em que vai jogar** e o painel do Tampermonkey desse perfil.
2. Instale `ARC-Bot-de-Chefes.user.js` e `audit/ARC-Observador-Captcha.user.js`. Se já existem, edite cada script, substitua todo o conteúdo pelo arquivo atualizado e salve. Confira as versões **2.8.4** e **0.2.6**. Não mantenha uma cópia antiga habilitada junto.
3. Entre no jogo e recarregue a página. Os dois painéis devem aparecer. Se não aparecerem, confira se o Tampermonkey permite executar esses scripts nesse perfil e em `arcmmo.com`.
4. No painel **ARC | Auditoria de CAPTCHA**, clique em **Configurar OCR local**.
5. Cole a chave copiada na etapa 4 e confirme a caixa de diálogo. A chave fica salva pelo Observador nesse perfil; ela não vai nos ajustes de ntfy e não precisa ser colada no código.
6. Abra a lista de chefes e selecione os favoritos compatíveis com o nível da conta. Desative outros bots de chefes/up que disputem o personagem.
7. Fique fora da arena e sem CAPTCHA antigo aberto. No painel de auditoria, clique em **Iniciar automático**. A página recarrega para carregar a configuração do ensaio.

Instalar os arquivos não inicia a demonstração. **Ligar somente o Bot de Chefes não equivale a iniciar o ensaio automático com OCR.** Use **Iniciar automático** no painel da auditoria.

Em outro perfil do Chrome ou em uma instalação nova do Observador, configure a chave novamente. Perfis no mesmo computador podem usar o mesmo serviço local em execução. Em outro computador, `127.0.0.1` aponta para aquele outro computador: o OCR também precisa estar instalado e iniciado lá.

### 6. Confirmar o serviço sem esperar aparecer um CAPTCHA

No segundo PowerShell, na mesma pasta usada para iniciar o OCR, execute:

```powershell
$chaveLocalARC = (Get-Content -LiteralPath .\audit\.runtime\solver-token.txt -Raw).Trim()
Invoke-RestMethod -Uri 'http://127.0.0.1:8765/health' -Headers @{ 'X-ARC-Audit-Token' = $chaveLocalARC } -TimeoutSec 5 | ConvertTo-Json
```

O resultado esperado é:

```json
{
  "status": "ready",
  "engine": "ddddocr-1.6.1-consensus-pngfix"
}
```

Esse comando consulta a saúde e a autenticação do serviço; não lê um CAPTCHA nem envia resposta ao jogo. A chave não aparece na saída.

Depois, no ensaio do jogo, uma resposta aceita deve ser seguida pela arena visível e pelo aumento do contador de entradas liberadas após CAPTCHA. Só o estado `rodando` não comprova esse resultado.

## Uso nos próximos dias

Não é preciso instalar as dependências de novo a cada sessão. Abra o PowerShell na pasta do projeto e execute:

```powershell
.\.venv-audit\Scripts\python.exe .\audit\captcha_solver.py
```

Uma inicialização normal gera uma chave nova. Copie a chave atual e use **Configurar OCR local** antes do novo ensaio. Se o mesmo serviço ainda estiver aberto e a chave do Observador continuar válida, não precisa iniciar outro processo nem trocar a chave.

## O que significa atualizar `audit/captcha_solver.py`

É **substituir o arquivo Python no disco pela versão desta entrega e reiniciar o processo que o executa**. Não significa editar a chave dentro do arquivo, reinstalar o Tampermonkey ou colocar Python no editor de userscripts.

Trocar os dois `.user.js` atualiza o que roda no Chrome. O `captcha_solver.py` é outro programa: trocar seu arquivo no disco não modifica uma instância Python que já está aberta.

Nesta atualização, a interface entre Observador e OCR continua compatível. O serviço anterior permitia **12 imagens distintas por ensaio**; o atual permite **36**. Esse teto foi dimensionado quando o Observador tinha 12 entradas, com até 3 tentativas por chefe. A alteração remota posterior para **1.200 entradas** mudou apenas o Observador: **não elevou o limite de imagens do Python**. Por isso o OCR antigo pode continuar resolvendo os primeiros desafios depois de você trocar só os scripts, mas atingir o limite antigo caso sejam necessárias mais imagens. O Bot de Chefes também pode lutar normalmente sem chamar o OCR quando nenhum CAPTCHA aparece.

Para atualizar a instalação existente, em um intervalo entre ensaios:

1. Use **Encerrar** no painel de auditoria e salve o relatório final.
2. Encerre o OCR no PowerShell que o iniciou, com `Ctrl+C`. Se foi iniciado em segundo plano por outra ferramenta, encerre a instância correspondente por essa ferramenta.
3. Na **mesma cópia do projeto usada para executar o OCR**, substitua `audit/captcha_solver.py` pelo arquivo atualizado da branch `codex/audit-demo-20261216`. Se atualizou essa cópia inteira pelo Git/ZIP, o arquivo já foi substituído; não precisa editá-lo manualmente. As dependências não mudaram nesta atualização.
4. Inicie com `.\.venv-audit\Scripts\python.exe .\audit\captcha_solver.py`.
5. Copie a chave gerada, use **Configurar OCR local**, recarregue o jogo e inicie um novo ensaio.

**Sobre `--reuse-token`:** é uma opção avançada que só funciona se `audit/.runtime/solver-token.txt` ainda existir com uma chave válida. No código atual, encerrar normalmente com `Ctrl+C` remove esse arquivo. Portanto, **não use `--reuse-token` na instalação inicial nem suponha que ele funcione depois de todo encerramento**. Se aparecer `Token local inexistente`, inicie sem a opção e configure a nova chave no Observador. O roteiro acima usa esse caminho simples.

## Diagnóstico: encontre a etapa que falhou

| Sintoma | O que conferir/fazer |
|---|---|
| `Test-Path` do `.py` retorna `False` | Abra o PowerShell na pasta extraída/clonada que contém a subpasta `audit`. |
| `py` não reconhecido ou Python 3.12 não encontrado | Prepare Python 3.12 de 64 bits com o launcher, ou use o caminho do executável correto para criar o ambiente. Abra outro terminal após instalar. |
| `.venv-audit\Scripts\python.exe` não encontrado | Faça a etapa 2 nessa cópia do projeto. Um ambiente de outra pasta não aparece automaticamente nesta. |
| `No module named ddddocr` ou `PIL` | Instale `requirements-lock.txt` usando o Python de `.venv-audit`, conforme a etapa 2. |
| Ainda não apareceu `OCR pronto` | Aguarde a carga dos modelos e confira se o terminal mostrou algum erro. O arquivo da chave só é gravado após o serviço abrir a porta. |
| `solver-token.txt` não existe | Confirme que o OCR iniciou com sucesso e use a pasta/caminho completo que ele imprimiu. O arquivo não vem do Git e pode ter sido apagado ao encerrar o serviço. |
| `WinError 10048` / porta em uso | Já há um processo usando 8765. Use o OCR existente e a chave da pasta dele, ou encerre a instância anterior identificada antes de iniciar a nova. Não execute duas cópias na mesma porta. |
| `/health` dá conexão recusada ou tempo esgotado | O OCR não está acessível nesse computador/porta. Confira a janela do serviço e a mensagem `OCR pronto`. |
| `/health` dá HTTP 403 / `unauthorized` | O servidor respondeu, mas a chave desse arquivo não corresponde ao processo ativo. Use o arquivo indicado por ele; depois cole a mesma chave no Observador. |
| `Token local inexistente` com `--reuse-token` | Inicie sem `--reuse-token` e copie a chave nova. |
| **Iniciar automático** pede configuração do OCR | Cole a chave em **Configurar OCR local** no Observador do mesmo perfil do jogo. |
| `/health` funciona, mas o bot só combate e nunca resolveu CAPTCHA | Confirme que iniciou pelo painel da auditoria. Aguarde um desafio real e verifique o contador de liberações; o combate sozinho não comprova o OCR. |
| Mais de 12 imagens começam a falhar com `run_limit` | Confira se o processo foi reiniciado depois de substituir o `.py`. O `/health` atual informa o motor, mas não informa o limite carregado por essa instância. |
| OCR atualizado retorna `run_limit` depois de 36 imagens distintas | Esse é o teto atual do Python por ensaio. O teto de 1.200 entradas do Observador não amplia essa cota; não é falha na chave. |

Para outra pessoa ou IA ajudar, informe: a etapa em que parou, a pasta mostrada por `Get-Location`, a versão do Python, a mensagem de erro e o resultado do teste de saúde. Não é necessário enviar a chave. Preserve o erro completo de instalação em vez de apenas dizer que o bot está `rodando`.

## Comportamento do ensaio

- Duração máxima: **60 minutos**.
- Teto do Observador na branch atual: **1.200 tentativas de entrada**; cópias anteriores usavam 12.
- Teto independente do serviço OCR atualizado: **36 imagens distintas por ensaio**, mesmo que ainda restem entradas no Observador.
- Até **3 tentativas de CAPTCHA por chefe**, contadas desde a captura/leitura. Uma resposta por imagem; sem tentativa de combinações.
- Dois modelos OCR precisam concordar em quatro dígitos. Se a leitura falhar, há outra tentativa dentro desse teto.
- Quando o desafio desaparece e a arena fica visível, o evento é registrado e o bot retoma o combate.
- Se o jogo recusar a resposta e renovar a imagem, o Observador lê a nova imagem e tenta novamente. Pode usar um botão visível de renovar imagem, quando disponível. Erros transitórios de captura/serviço podem repetir a leitura sem reenviar uma resposta anterior.
- Depois de 3 falhas, fecha o CAPTCHA e ignora aquele chefe pelo restante do ensaio; o bot volta a aguardar outro favorito. Se não houver nova imagem após uma resposta, desiste antes de repetir a mesma resposta.
- Falhas ficam acumuladas no registro. Se a janela não fechar, o ensaio aguarda o fechamento; não clica em controles fora do desafio nem conta isso como entrada liberada.
- Compras e vendas continuam desligadas na configuração do ensaio. Ovos, Caçada e avisos ficam ligados; o tópico ntfy registrado e o filtro de raridades são preservados.
- O envio após a leitura concordante aguarda um intervalo aleatório de **200–1000 ms**. Antes de preencher, o Observador confirma que o ensaio está ativo, dentro do prazo, sem pausa e com o mesmo desafio.
- **Pausar/Retomar**, o botão principal do Bot de Chefes e **F8** controlam uma pausa temporária sem criar outro ensaio ou reiniciar seu prazo. Durante a pausa, uma resposta pendente aguarda a retomada.
- Após encerramento ou expiração, o botão principal pode ligar o bot sob controle manual; para reativar o OCR em outro ensaio, use **Iniciar automático**.
- O painel pode ser arrastado pelo título e minimizado. A posição e a preferência ficam salvas, e minimizar não pausa o ensaio.
- **Encerrar** para o bot e salva um único relatório final JSON. Os limites de tempo/entradas também geram esse relatório. **Pausar** não encerra nem exporta. **Restaurar configuração anterior** encerra, gera o relatório e recupera as preferências, mantendo o bot desligado.

O limite controla o bot de chefes; recursos nativos do jogo que já estavam ativos podem continuar.

## Evidência para entrega

Grave a tela desde a configuração até a entrada após a resposta. Mostre o painel e a transição para a arena.

1. Ao terminar, use **Encerrar** e salve `arc-captcha-relatorio-final-….json`. **Exportar JSON** permite salvar outra cópia manualmente.
2. Clique em **Exportar imagem** e permita os downloads das imagens do ensaio.
3. Preserve os arquivos juntos. O JSON contém os hashes SHA-256 das imagens.
4. O campo `resumo` compila leituras OCR, respostas, entradas liberadas, desistências, falhas por motivo e duração efetiva. Os eventos detalhados ficam no mesmo arquivo.

“1 acerto em 1 desafio” não deve ser apresentado como “100% de garantia”. Uma sessão de uma hora sem falha demonstra aquele período e aquela amostra.

## Se aparecer `imagem_indisponivel`

Essa tentativa falhou antes da chamada ao OCR. O Observador copia para PNG os pixels de imagens já carregadas por URL, blob ou SVG e espera até dois segundos pelo carregamento. Uma restrição de origem do navegador pode impedir a captura. A falha entra no relatório e respeita o teto de 3 tentativas; não encerra todo o ensaio.

Ao atualizar de uma versão anterior, siga o roteiro de atualização do serviço nesta página, recarregue o jogo e inicie um novo ensaio fora da arena e sem CAPTCHA antigo. Um ensaio encerrado não retoma sozinho depois da atualização. **Exportar imagem** também pode preservar um desafio ainda visível, sem enviar resposta.

A captura foi validada no Chrome. Uma abstenção posterior foi reproduzida em uma imagem com transparência; o serviço agora usa png_fix=True. Na rodada seguinte, o painel registrou a primeira entrada após CAPTCHA. Isso não constitui garantia geral de acerto.

## Verificação local

```powershell
node --test tests/bot-chefes-farm.test.cjs tests/captcha-auditoria.test.cjs tests/captcha-imagem.test.cjs tests/captcha-diagnostico.test.cjs tests/captcha-controles.test.cjs tests/captcha-retentativas.test.cjs
.\.venv-audit\Scripts\python.exe -m unittest discover -s tests -p test_captcha_solver.py -v
.\.venv-audit\Scripts\python.exe audit/smoke_ocr.py
```

O último comando usa **imagem sintética**, não captura do jogo. O resultado em `tmp/ocr/` serve para diagnóstico do OCR.

O serviço local exige token, restringe Origin quando presente e aplica limites de imagem e casos. Não recebe cookies, senha ou sessão do jogo.
