# ARC MMO — scripts de automação (Tampermonkey)

| Script | Versão | O que faz |
|---|---|---|
| `ARC-Bot-de-Chefes.user.js` | 2.8.8 | Entra nos chefes favoritos (prioridade total), usa buffs/habilidades/poções, repõe poções no Magnus, mantém a Caçada ligada, choca ovos e, enquanto espera, anuncia no Valtor (Raro/Épico/Lendário, Categoria A/B, por ouro) e vende comuns no Ferreiro — nunca vende item da sua classe melhor que o equipado; exceções configuráveis no painel. Ao detectar CAPTCHA, aguarda sua resolução; com o Observador, respeita os chefes abandonados no ensaio. Painel com abas e chaves liga/desliga. Liga/desliga: **F8**. |
| `ARC-Bot-de-Dungeons.user.js` | 1.2 | **Modo Assistência (F7):** você anda e faz a dungeon na mão; o bot bebe poções e, com inimigo perto, solta as skills e os buffs (teclas configuráveis no painel). **Modo automático (F10):** faz as dungeons sozinho: pega moedas e baús, puxa as alavancas (runas na ordem certa, evita as falsas e o mímico), abre a câmara secreta, mata o chefe e sai com o prêmio a 100%. Entra de novo até acabar as chaves, o limite de runs ou dar pra forjar a relíquia, e avisa no ntfy. Escolha a dungeon no painel. No automático, a lista de dungeons mostra só as já mapeadas (hoje: Fornalha de Brasgor) (as outras, como a Tumba, têm estátuas, selos e câmaras que ele ainda não sabe fazer — nelas, use a Assistência). |
| `ARC-Bot-de-Upar.user.js` | 0.15 | Upa o personagem sozinho: distribui atributos e habilidades (Ritmo de Caça primeiro), troca de mapa, enfrenta o chefe do mapa, escolhe spot cheio e sem outros jogadores, procura grupo do mesmo mapa e nível, mantém a Caçada na maior dificuldade, entrega e aceita missões, choca ovos. Liga/desliga: **F9**. |
| `ARC-Alerta-de-Chat.user.js` | 1.1.0 | Avisa no celular (ntfy), com a conversa inteira de quem falou, quando alguém escreve no chat (Geral, Clã ou Grupo) uma das palavras-chave escolhidas no painel, ou o seu nick. Opções: só palavra inteira, ignorar jogadores, não repetir por N s, destacar no chat, bipe. Já vem dentro do Bot Completo (aba **Chat**); este arquivo separado continua para quem usa outro bot. |

## Instalar
1. Instale a extensão **Tampermonkey** no Chrome.
2. Abra o arquivo `.user.js` aqui no GitHub → botão **Raw** → o Tampermonkey oferece instalar.
3. Abra https://arcmmo.com/jogar e use o botão do painel (ou F8/F9/F10).

## Avisos no celular (ntfy)
No ⚙ do painel (no Bot de Dungeons, no campo "ntfy tópico"), informe um tópico do ntfy próprio (cada pessoa usa o seu).

> Não deixe dois bots ligados ao mesmo tempo: eles disputam o controle do personagem.

> Uso por sua conta e risco: os termos do jogo proíbem bots.

## Configurar o CAPTCHA automático pela primeira vez

Há duas partes: **os dois scripts do Tampermonkey** e **o serviço OCR Python no mesmo computador**. O uso padrão agora funciona **sem chave e sem cota total de imagens no Python**. Não é necessário configurar uma API de IA.

Com as dependências já preparadas, basta dar dois cliques em **[Iniciar-OCR.bat](Iniciar-OCR.bat)**. Ele inicia o OCR em segundo plano e reutiliza o serviço se já estiver aberto. Após confirmar que está pronto, pode fechar a janela do BAT. Os registros ficam em `audit/.runtime/`. Na primeira instalação, prepare o ambiente pelos comandos abaixo.

O [passo a passo completo, com resultados esperados e diagnóstico](audit/README.md#instalação-inicial-no-windows-do-zero) explica desde baixar a branch `codex/audit-demo-20261216` até testar o serviço. Para quem já tem Python 3.12 de 64 bits com o launcher `py`, abra o PowerShell na pasta do projeto, onde está a subpasta `audit`, e execute:

```powershell
py -3.12 -m venv .venv-audit
.\.venv-audit\Scripts\python.exe -m pip install -r .\audit\requirements-lock.txt
.\.venv-audit\Scripts\python.exe .\audit\captcha_solver.py
```

Espere **`OCR pronto em http://127.0.0.1:8765`** e deixe esse terminal aberto. A mensagem seguinte deve dizer **`Modo local sem chave`**. Em outro PowerShell, confirme:

```powershell
Invoke-RestMethod -Uri 'http://127.0.0.1:8765/health' -TimeoutSec 5 | ConvertTo-Json
```

O resultado deve conter `auth_required: false`, `max_images_per_run: null` e `image_storage: none`. No Chrome do jogo, instale o Bot de Chefes **2.8.8** e o Observador **0.3.1**, salve e recarregue. Selecione os chefes favoritos, fique fora da arena e sem desafio antigo aberto e clique em **Iniciar automático** no painel **ARC | Auditoria de CAPTCHA**. Não há chave para copiar no modo padrão. Ligar apenas o Bot de Chefes não inicia o ensaio com OCR.

Em outro computador, prepare o OCR também. Perfis do Chrome no mesmo computador podem compartilhar o serviço local. Veja [como confirmar o serviço sem esperar um CAPTCHA](audit/README.md#5-confirmar-o-serviço-sem-esperar-um-captcha). O botão **Chave do OCR (opcional)** serve somente para quem ativar autenticação ou ainda estiver usando um serviço antigo.

**Atualizar `audit/captcha_solver.py`** significa substituir esse arquivo no disco e reiniciar o processo Python, agora **sem `--reuse-token`**. Não há código ou chave para editar manualmente. Serviços antigos continuam exigindo chave e limitando imagens enquanto não forem reiniciados com o arquivo atualizado. Consulte o [roteiro de atualização](audit/README.md#uso-nos-próximos-dias-e-atualização-de-uma-instalação-existente).


## Versão final a partir do teste local

Esta atualização parte dos dois scripts anexados pelo operador: **Bot de Chefes 2.8.2** e **Observador 0.2.3**. As alterações recentes da main não foram incorporadas.

- **Bot de Chefes 2.8.8**: até 6 ovos prontos e 6 novos por visita, Caçada, poções na espera/sorteio/tarefas de fundo, intervalos de 200 ms, filtro `ALL` no ntfy e seleção que ignora chefes abandonados até encerrar a sessão.
- **Observador 0.3.1**: execução contínua sem prazo/teto de entradas, chave opcional, até 3 tentativas por CAPTCHA e nova entrada para renovar o desafio após três falhas, descarte dos pixels concluídos, relatório final acumulado, espera de 200–1000 ms antes da resposta, Pausar/Retomar e painel móvel/minimizável.
- **OCR Python**: serviço local sem chave no modo padrão, sem cota total de imagens e sem cache de resultados. Remove caracteres que não sejam `0–9`, aceita candidatas com quatro ou mais dígitos e usa uma única candidata válida não ambígua.

### Arquivos necessários para executar

1. [ARC-Bot-de-Chefes.user.js](ARC-Bot-de-Chefes.user.js) — atualizar no Tampermonkey.
2. [ARC-Observador-Captcha.user.js](audit/ARC-Observador-Captcha.user.js) — atualizar no Tampermonkey.
3. [captcha_solver.py](audit/captcha_solver.py) — manter o serviço Python local em execução, com as dependências de [requirements-lock.txt](audit/requirements-lock.txt).

No bot, use **Ajustes → Avisar raridades → ALL** (ou o botão `ALL · qualquer item recebido`) e mantenha o tópico ntfy registrado. `ALL` abrange os prêmios recebidos que o bot detecta nas mensagens de sistema, independentemente da raridade.

O botão principal do Bot de Chefes e **F8** pausam/retomam a sessão em andamento. O Observador também possui **Pausar/Retomar**. Após encerramento, ligar pelo botão principal devolve o controle manual ao bot; outra sessão com OCR começa por **Iniciar automático**. Não há limite de tempo ou de entradas.

Quando uma resposta falha e o jogo renova a imagem, o Observador tenta o novo desafio, até 3 tentativas no mesmo CAPTCHA. Esgotadas as tentativas, fecha o desafio sem ignorar o chefe, zera o ciclo e religa o Bot para clicar em **Entrar** novamente e gerar outro CAPTCHA. Falhas ficam no registro, sem downloads intermediários. **Encerrar** gera um único `arc-captcha-relatorio-final-….json`, com resumo e todos os eventos. Pausar não gera relatório final.

Em cada visita aos ovos, tenta chocar até **6 prontos** e colocar até **6 novos**, relendo a lista e reabrindo a aba se necessário. Respeita estoque, espaços livres, atualização dos controles, pausa e chamado de chefe. As visitas continuam a cada 5 minutos fora do chefe.

Atualize os dois userscripts para **Bot 2.8.8 / Observador 0.3.1** e recarregue o jogo. Sessões antigas ainda ativas perdem os limites sem zerar os contadores. Se a sessão anterior já encerrou, use **Iniciar automático** para começar outra.

Inicie o OCR sem flags para usar o modo sem chave. `--require-token` e `--reuse-token` ativam autenticação opcional; não são necessários no roteiro padrão. Os pixels concluídos são descartados no Observador, preservando hashes e eventos no relatório. **Exportar imagem** serve para o desafio ainda aberto.

Arraste o título do painel de auditoria para movê-lo e use **Minimizar/Expandir** para recolhê-lo. Essas preferências ficam salvas. Minimizá-lo mantém o ensaio ativo.

As poções dependem dos limites de HP/MP/resistência configurados, do estoque e da recarga real do jogo. O intervalo de 200 ms não altera a recarga do servidor.

## Demonstração de CAPTCHA

Consulte o [guia de instalação e execução](audit/README.md) para a demonstração com o Bot de Chefes e OCR local, sem API paga. A execução continua até **Encerrar**, sem limite de horas, entradas ou cota total de imagens. Há até **3 tentativas por CAPTCHA**; depois delas, o Bot entra novamente para renovar o desafio. O [relatório](audit/RELATORIO.md) documenta as rodadas anteriores e distingue a evidência observada dos testes locais.

- [Pacote completo da demonstração](output/arc-captcha-demonstracao.zip)
- [Relatório em PDF](output/pdf/ARC-CAPTCHA-001.pdf)

## Migração para um userscript e um painel

`ARC-Bot-Completo.user.js` é a entrega unificada. O Bot de Chefes e o Observador continuam como módulos separados no código-fonte, e `unificado/integracao.js` adiciona a aba **CAPTCHA** ao painel principal. Não é necessário manter dois painéis abertos.

Na versão 1.1.1, a aba CAPTCHA é somente informativa e mostra o estado do OCR e da sessão. Chave, início automático/manual, pausa, encerramento, exportações e restauração ficam ocultos nessa interface, mas continuam disponíveis no módulo separado para diagnóstico. Ao ligar o Bot principal com o OCR pronto e sem sessão ativa, a integração inicia o modo automático. O botão principal/F8 continua controlando pausa e retomada.

Na versão 1.2.0, o **Alerta de Chat** também vem dentro do Bot Completo, na aba **Chat** do painel principal: palavras-chave, canais, tópico ntfy, opções, jogadores ignorados e últimos avisos, com o mesmo visual das outras abas. Na 1.2.1, o Observador passou a ignorar os campos do próprio painel (abas Chat, Ajustes e Vendas) ao procurar o CAPTCHA; antes, com uma dessas abas aberta, ele podia digitar a resposta no campo errado. Ele tem o próprio botão LIGADO/DESLIGADO, independente do F8, e não muda nada no Bot de Chefes nem no CAPTCHA. Se você usava o `ARC-Alerta-de-Chat.user.js` separado, desabilite-o no Tampermonkey (senão chegam dois avisos) e cadastre de novo as palavras e o tópico na aba Chat: o Tampermonkey guarda a configuração de cada script separada.

### Comandos pelo celular (v1.4.0)

Com o tópico ntfy preenchido em **Ajustes**, o bot também lê o tópico **`<seu tópico>-cmd`** a cada 20 s e responde no seu tópico de avisos. Pode escrever do seu jeito ("tá trabalhando?", "manda o resumo", "desliga", "dá um f5") ou usar os comandos:

- `/status`: diz se o bot está **TRABALHANDO** de verdade, e não só ligado. Ele acompanha onda e estado da Caçada, o que está fazendo, chefes, prêmios, poções, eventos e CAPTCHA. Os outros vereditos são **PARADO** (ligado, mas nada mudou em 10 min), **PRESO NO CAPTCHA** (mais de 3 min na tela), **COM PROBLEMA** (travado/erro) e **DESLIGADO**.
- `/relatorio`, `/chat`, `/ajuda`.
- Ações: `/desligar`, `/ligar` (o mesmo que o botão liga/F8) e `/f5` (recarrega a página e avisa quando voltar). Pergunta com "?" nunca executa ação ("tá desligado?" só consulta). Ordem que chega com mais de 10 min de atraso é ignorada.

Toda resposta traz botões: **Status · Relatório · Chat**; se houver problema, **Status · F5 · Desligar**; se estiver desligado, **Status · Ligar · F5**. Quem souber o tópico `-cmd` pode desligar ou dar F5, então use um tópico difícil de adivinhar. Liga/desliga em **Ajustes → Comandos pelo celular**. Só responde com a aba do jogo aberta.

### Estrutura e build

- `ARC-Bot-de-Chefes.user.js`: módulo de chefes, combate, vendas, ovos e Caçada.
- `audit/ARC-Observador-Captcha.user.js`: módulo de CAPTCHA, OCR e reentradas.
- `ARC-Alerta-de-Chat.user.js`: módulo de alerta de chat (ntfy).
- `unificado/integracao.js`: integração do painel (abas CAPTCHA e Chat) e saúde do OCR.
- `unificado/build.py`: gera `ARC-Bot-Completo.user.js` usando somente a biblioteca padrão do Python.

Gerar ou verificar:

```bash
python3 unificado/build.py
python3 unificado/build.py --check
```

No Windows, use `py -3.12 unificado\build.py`. A versão unificada fica somente em `unificado/integracao.js`, na constante `VERSAO`; o build copia esse valor para o metadado do Tampermonkey.

### Migrar no Tampermonkey

1. Desabilite `ARC - Bot de Chefes`, `ARC - Observador de CAPTCHA (auditoria)`, `ARC - Alerta de Chat` e cópias antigas que disputem o personagem.
2. Instale `ARC-Bot-Completo.user.js`.
3. Recarregue o jogo. Deve existir apenas o painel **ARC Bot Completo**, com as abas **CAPTCHA** e **Chat**.
4. Não deixe o userscript completo e os dois módulos antigos habilitados ao mesmo tempo.

Os arquivos modulares continuam disponíveis para manutenção e rollback, mas a execução normal usa apenas o userscript completo.

### Iniciar o OCR manualmente

Windows, depois de preparar `.venv-audit`:

```bat
Iniciar-OCR.bat --sem-pausa
```

Linux:

```bash
chmod +x Iniciar-OCR.sh
./Iniciar-OCR.sh
```

O launcher reutiliza uma instância saudável e não abre outra cópia. A aba CAPTCHA informa `pronto, sem chave` ou `offline` conforme `http://127.0.0.1:8765/health`.

### Autostart no Windows

O instalador cria a tarefa agendada `ARC-OCR`, executada no logon do usuário atual, sem exigir administrador:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
& .\unificado\Instalar-Autostart-Windows.ps1
```

Verificar:

```powershell
Get-ScheduledTask -TaskName 'ARC-OCR'
Invoke-RestMethod 'http://127.0.0.1:8765/health'
```

Reiniciar após atualizar o Python:

```powershell
Stop-ScheduledTask -TaskName 'ARC-OCR'
Start-ScheduledTask -TaskName 'ARC-OCR'
```

Remover o autostart:

```powershell
Stop-ScheduledTask -TaskName 'ARC-OCR' -ErrorAction SilentlyContinue
Unregister-ScheduledTask -TaskName 'ARC-OCR' -Confirm:$false
```

### Autostart no Linux

O instalador cria e habilita `arc-ocr.service` como serviço de usuário do `systemd`, sem `sudo`:

```bash
chmod +x unificado/instalar-autostart-linux.sh
./unificado/instalar-autostart-linux.sh
```

Verificar:

```bash
systemctl --user status arc-ocr.service
curl http://127.0.0.1:8765/health
```

Reiniciar após atualizar o Python:

```bash
systemctl --user restart arc-ocr.service
```

Remover o autostart:

```bash
systemctl --user disable --now arc-ocr.service
rm "${XDG_CONFIG_HOME:-$HOME/.config}/systemd/user/arc-ocr.service"
systemctl --user daemon-reload
```

O serviço inicia no logon gráfico do usuário. Para iniciar antes do login em um servidor sem sessão gráfica, consulte `loginctl enable-linger` e a política do seu sistema.

### Atualizar a instalação

Na branch usada na instalação:

```bash
git fetch origin
git pull --ff-only
```

Se a versão unificada mudou, incremente `VERSAO` em `unificado/integracao.js`, gere e valide o userscript:

```bash
python3 unificado/build.py
python3 unificado/build.py --check
```

No Windows, use `py -3.12 unificado\build.py`. Abra `ARC-Bot-Completo.user.js` no Tampermonkey e confirme **Update**. Recarregue o jogo e confira a nova versão no painel.

Se `audit/captcha_solver.py`, suas dependências ou `audit/iniciar_ocr.py` mudaram, reinicie o OCR com os comandos de autostart acima. Em uma execução manual, encerre somente o processo anterior do OCR e execute o launcher novamente; trocar o arquivo no disco não altera um processo Python já aberto.

Para validar tudo antes de publicar uma alteração:

```bash
node --test tests/*.test.cjs
python3 -m unittest discover -s tests -p 'test_*.py'
```
