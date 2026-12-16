# Demonstração de CAPTCHA com o Bot de Chefes

Esta entrega contém a PoC e o relatório da observação inicial. A correção do jogo não está incluída.

**Já observado:** um desafio, uma resposta (`6213`) e entrada liberada na arena do Krumdar.
**Preparado na PoC:** continuidade automática com o Bot de Chefes e OCR local, por até uma hora e até 12 entradas.
**Validação adicional:** o painel registrou uma entrada após CAPTCHA no Thalzor, com o bot retomando o ciclo. A taxa geral e uma sessão completa de uma hora continuam não medidas.

## OCR local e token

O reconhecimento roda no próprio computador, em CPU, com os modelos do ddddocr. Não precisa de ChatGPT, chave de API de IA ou cobrança por imagem. As dependências e os modelos são baixados na instalação; as imagens do ensaio são processadas localmente.

O token mencionado abaixo é uma senha aleatória de acesso ao serviço em 127.0.0.1. Ele não representa créditos de IA e não deve ser enviado ao Git.

## Arquivos

- `ARC-Bot-de-Chefes.user.js`: bot existente, atualizado para reconhecer os controles PT/EN.
- `audit/ARC-Observador-Captcha.user.js`: detecção, OCR local, pausa/retomada e exportação do ensaio.
- `audit/captcha_solver.py`: serviço OCR em loopback; recebe somente a imagem do desafio.
- `audit/requirements-lock.txt`: versões do ambiente usado para verificação.
- `audit/RELATORIO.md` e `output/pdf/ARC-CAPTCHA-001.pdf`: relatório para o cliente.
- `audit/evidencia-observada.json`: registro estruturado da demonstração inicial.

## Quem controla cada parte

| Arquivo | Responsabilidade |
|---|---|
| `ARC-Bot-de-Chefes.user.js` | Escolhe chefes favoritos, entra, combate, usa habilidades e poções, aguarda o sorteio e procura outra entrada. |
| `audit/ARC-Observador-Captcha.user.js` | Coordena o ensaio: configura limites, pausa o bot, detecta e captura o CAPTCHA, pede a leitura ao serviço local, preenche uma resposta e retoma o bot após observar a arena. Também gera evidências. Não é apenas um relatório. |
| `audit/captcha_solver.py` | Lê a imagem com dois modelos ddddocr locais. Trata transparência do PNG e só devolve candidato quando ambos concordam em quatro dígitos. Não controla combate nem preenche a página. |

Fluxo: **Observador → Bot de Chefes → CAPTCHA → Observador → OCR Python → Observador → retomada do Bot de Chefes**.

Depois de iniciar, esse fluxo não depende do chat nem de uma API de IA. O Chrome e o serviço Python precisam continuar abertos. O token é a senha do serviço local, não créditos de IA.

O Bot 2.8.4 e o Observador 0.2.6 partem dos scripts 2.8.2 e 0.2.3 fornecidos no teste local. O Observador acumula eventos e imagens em memória, com uma cópia de recuperação no armazenamento local. Falhas não abrem a janela de salvar arquivo. Ao encerrar, é gerado um único relatório JSON com resumo, todos os eventos e hashes das imagens; as imagens podem ser exportadas separadamente. O token não é incluído. Esse registro não é log do servidor do jogo.

Para atualizar o serviço da mesma demonstração preservando o token já configurado, encerre a instância anterior e execute `python audit/captcha_solver.py --reuse-token` no mesmo ambiente. Sem essa opção, um novo token é gerado na inicialização.

## Preparação no Windows

Se o ambiente .venv-audit deste checkout já estiver preparado, basta executar o último comando abaixo. Para instalar do zero, use Python 3.12 com o launcher py disponível.

Use Python 3.12. Na raiz do projeto:

```powershell
py -3.12 -m venv .venv-audit
.\.venv-audit\Scripts\python.exe -m pip install -r audit/requirements-lock.txt
.\.venv-audit\Scripts\python.exe audit/captcha_solver.py
```

O serviço fica em `http://127.0.0.1:8765`. O token da sessão é gravado em `audit/.runtime/solver-token.txt`. Esse diretório é ignorado pelo Git e não deve ser entregue com um token de sessão.

O terminal precisa continuar aberto durante o ensaio. `Ctrl+C` encerra o OCR.

## Preparação no navegador

1. No Chrome com Tampermonkey, instale o `ARC-Bot-de-Chefes.user.js` desta entrega e o `audit/ARC-Observador-Captcha.user.js`.
2. Desative outras cópias dos bots de chefes/up nessa aba.
3. Entre na conta destinada ao teste e abra a lista de chefes.
4. Marque como favoritos os chefes para os quais a conta tem nível de entrada. Sem favoritos o bot fica aguardando.
5. Saia da arena e deixe o jogo na página principal.
6. No painel **ARC | Auditoria de CAPTCHA**, use **Configurar OCR local** e cole o token do arquivo local.
7. Use **Iniciar automático**. A página recarrega para que o Bot de Chefes leia a configuração do ensaio.

O navegador integrado desta conversa não recebeu esses userscripts. A instalação é feita no Chrome com Tampermonkey; os arquivos não começam a executar apenas por existirem no repositório.

## Comportamento do ensaio

- Duração máxima: **60 minutos**.
- Teto: **12 tentativas de entrada**.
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

Ao atualizar de uma versão anterior, atualize os dois userscripts no Tampermonkey e o Python, reinicie o serviço com `--reuse-token`, recarregue o jogo e inicie um novo ensaio fora da arena e sem CAPTCHA antigo. Um ensaio encerrado não retoma sozinho depois da atualização. **Exportar imagem** também pode preservar um desafio ainda visível, sem enviar resposta.

A captura foi validada no Chrome. Uma abstenção posterior foi reproduzida em uma imagem com transparência; o serviço agora usa png_fix=True. Na rodada seguinte, o painel registrou a primeira entrada após CAPTCHA. Isso não constitui garantia geral de acerto.

## Verificação local

```powershell
node --test tests/bot-chefes-farm.test.cjs tests/captcha-auditoria.test.cjs tests/captcha-imagem.test.cjs tests/captcha-diagnostico.test.cjs tests/captcha-controles.test.cjs tests/captcha-retentativas.test.cjs
.\.venv-audit\Scripts\python.exe -m unittest discover -s tests -p test_captcha_solver.py -v
.\.venv-audit\Scripts\python.exe audit/smoke_ocr.py
```

O último comando usa **imagem sintética**, não captura do jogo. O resultado em `tmp/ocr/` serve para diagnóstico do OCR.

O serviço local exige token, restringe Origin quando presente e aplica limites de imagem e casos. Não recebe cookies, senha ou sessão do jogo.
