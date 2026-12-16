# ARC MMO — scripts de automação (Tampermonkey)

| Script | Versão | O que faz |
|---|---|---|
| `ARC-Bot-de-Chefes.user.js` | 2.8.4 | Entra nos chefes favoritos (prioridade total), usa buffs/habilidades/poções, repõe poções no Magnus, mantém a Caçada ligada, choca ovos e, enquanto espera, anuncia no Valtor (Raro/Épico/Lendário, Categoria A/B, por ouro) e vende comuns no Ferreiro — nunca vende item da sua classe melhor que o equipado; exceções configuráveis no painel. Ao detectar CAPTCHA, aguarda sua resolução; com o Observador, respeita os chefes abandonados no ensaio. Painel com abas e chaves liga/desliga. Liga/desliga: **F8**. |
| `ARC-Bot-de-Dungeons.user.js` | 1.2 | **Modo Assistência (F7):** você anda e faz a dungeon na mão; o bot bebe poções e, com inimigo perto, solta as skills e os buffs (teclas configuráveis no painel). **Modo automático (F10):** faz as dungeons sozinho: pega moedas e baús, puxa as alavancas (runas na ordem certa, evita as falsas e o mímico), abre a câmara secreta, mata o chefe e sai com o prêmio a 100%. Entra de novo até acabar as chaves, o limite de runs ou dar pra forjar a relíquia, e avisa no ntfy. Escolha a dungeon no painel. No automático, a lista de dungeons mostra só as já mapeadas (hoje: Fornalha de Brasgor) (as outras, como a Tumba, têm estátuas, selos e câmaras que ele ainda não sabe fazer — nelas, use a Assistência). |
| `ARC-Bot-de-Upar.user.js` | 0.15 | Upa o personagem sozinho: distribui atributos e habilidades (Ritmo de Caça primeiro), troca de mapa, enfrenta o chefe do mapa, escolhe spot cheio e sem outros jogadores, procura grupo do mesmo mapa e nível, mantém a Caçada na maior dificuldade, entrega e aceita missões, choca ovos. Liga/desliga: **F9**. |

## Instalar
1. Instale a extensão **Tampermonkey** no Chrome.
2. Abra o arquivo `.user.js` aqui no GitHub → botão **Raw** → o Tampermonkey oferece instalar.
3. Abra https://arcmmo.com/jogar e use o botão do painel (ou F8/F9/F10).

## Avisos no celular (ntfy)
No ⚙ do painel (no Bot de Dungeons, no campo "ntfy tópico"), informe um tópico do ntfy próprio (cada pessoa usa o seu).

> Não deixe dois bots ligados ao mesmo tempo: eles disputam o controle do personagem.

> Uso por sua conta e risco: os termos do jogo proíbem bots.


## Versão final a partir do teste local

Esta atualização parte dos dois scripts anexados pelo operador: **Bot de Chefes 2.8.2** e **Observador 0.2.3**. As alterações recentes da main não foram incorporadas.

- **Bot de Chefes 2.8.4**: ovos, reposição de ovos, Caçada, poções na espera/sorteio/tarefas de fundo, intervalos de 200 ms, filtro `ALL` no ntfy e seleção que ignora chefes abandonados pelo Observador.
- **Observador 0.2.6**: até 3 tentativas de CAPTCHA por chefe, relatório final acumulado, espera de 200–1000 ms antes da resposta, Pausar/Retomar e painel móvel/minimizável.
- **OCR Python**: serviço local com tratamento da transparência do PNG; permite até 36 imagens por ensaio (12 entradas × 3 tentativas).

### Arquivos necessários para executar

1. [ARC-Bot-de-Chefes.user.js](ARC-Bot-de-Chefes.user.js) — atualizar no Tampermonkey.
2. [ARC-Observador-Captcha.user.js](audit/ARC-Observador-Captcha.user.js) — atualizar no Tampermonkey.
3. [captcha_solver.py](audit/captcha_solver.py) — manter o serviço Python local em execução, com as dependências de [requirements-lock.txt](audit/requirements-lock.txt).

No bot, use **Ajustes → Avisar raridades → ALL** (ou o botão `ALL · qualquer item recebido`) e mantenha o tópico ntfy registrado. `ALL` abrange os prêmios recebidos que o bot detecta nas mensagens de sistema, independentemente da raridade.

O botão principal do Bot de Chefes e **F8** pausam/retomam o ensaio em andamento. O Observador também possui **Pausar/Retomar**. Após um ensaio encerrado, ligar pelo botão principal devolve o controle manual ao bot; um novo ensaio com OCR é iniciado por **Iniciar automático**. A pausa não reinicia o limite de tempo.

Quando uma resposta falha e o jogo renova a imagem, o Observador tenta o novo desafio, até 3 tentativas no mesmo chefe. Esgotado o limite, fecha o CAPTCHA, ignora aquele chefe pelo restante do ensaio e volta a aguardar outro favorito. Falhas ficam no registro, sem downloads intermediários. **Encerrar**, o limite de uma hora ou o teto de entradas geram um único `arc-captcha-relatorio-final-….json`, com resumo e todos os eventos. Pausar não gera relatório final.

Atualize os dois userscripts e o serviço Python. Reinicie o serviço com `--reuse-token` para manter a chave atual; recarregue o jogo e inicie um novo ensaio.

Arraste o título do painel de auditoria para movê-lo e use **Minimizar/Expandir** para recolhê-lo. Essas preferências ficam salvas. Minimizá-lo mantém o ensaio ativo.

As poções dependem dos limites de HP/MP/resistência configurados, do estoque e da recarga real do jogo. O intervalo de 200 ms não altera a recarga do servidor.

## Demonstração de CAPTCHA

Consulte o [guia de instalação e execução](audit/README.md) para a demonstração com o Bot de Chefes e OCR local, sem API paga. O ensaio é limitado a uma hora e até 12 entradas. O [relatório](audit/RELATORIO.md) distingue a evidência observada dos testes locais.

- [Pacote completo da demonstração](output/arc-captcha-demonstracao.zip)
- [Relatório em PDF](output/pdf/ARC-CAPTCHA-001.pdf)
