# Histórico de mudanças do ARC Bot Completo

[Guia do modo Upar](README.md#pontos-no-modo-upar)

## vtbox.js 3.43.181

- **Servidor individual fixo na mineração:** ao esgotar o Ferro do servidor escolhido para o personagem, o bot agora espera a jazida renascer nesse mesmo servidor em vez de pular para o próximo ID e cair no servidor de outra VM. Mantém as contas minerando em servidores diferentes.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.181) no Chrome e dê F5 no jogo. Sem mudanças em builds, atributos, pontos ou tiers.

## vtbox.js 3.43.180

- **Pepitas fora do horário dos chefes — troca de servidor em grupo:** ao entrar em Minerar (pepita) pelo modo Chefes + Upar, o bot agora sai do grupo antes de trocar de servidor (o jogo recusa troca em grupo). Assim a opção de servidor diferente por personagem funciona de verdade também nesse caminho, em vez de manter as VMs todas no mesmo servidor.
- **Nova tentativa de troca:** enquanto ainda não chegou ao servidor diferente escolhido, a nova tentativa ocorre em 5 s (antes esperava 60 s após uma falha).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.180) no Chrome e dê F5 no jogo. Sem mudanças em builds, atributos, pontos ou tiers.

## vtbox.js 3.43.179

- **Agenda dinâmica diferente por personagem:** o sorteio dos blocos de chefes agora inclui uma semente estável por conta (o nick do herói, ou um identificador persistente do navegador). Assim duas VMs com a mesma configuração não sorteiam mais exatamente as mesmas faixas.
- **Quadro somente leitura dos horários sorteados:** no modo Chefes + Upar, quando a agenda dinâmica está ativa, o painel mostra uma caixa com o letreiro `HORÁRIOS SORTEADOS DE HOJE — SOMENTE VISUALIZAÇÃO (não é possível editar)` e a lista das faixas do dia. Os campos manuais continuam desabilitados enquanto a agenda dinâmica estiver ligada.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.179) no Chrome e dê F5 no jogo. Sem mudanças em builds, atributos, pontos ou tiers.

## vtbox.js 3.43.178

- **Chefes + Upar — minerar pepitas fora do horário:** nova opção (marcada por padrão) para, quando a agenda dos chefes estiver fora da janela — inclusive nos blocos dinâmicos/aleatórios — trocar para **Minerar (pepita)** se o limite diário de 10 pepitas ainda não tiver sido atingido. O bot volta sozinho para **Chefes + Upar** assim que as pepitas do dia terminam ou a janela dos chefes abre. Usa o contador diário de pepitas já existente e a opção de servidor diferente por personagem.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.178) no Chrome e dê F5 no jogo. Sem mudanças em builds, atributos, pontos ou tiers.

## vtbox.js 3.43.177

- **Mineração — entrar em servidor diferente por personagem:** nova opção nas configurações de Mineração/Diárias (marcada por padrão). Antes de procurar jazidas, o bot escolhe um servidor pelo hash estável do nick e troca para ele; assim contas diferentes que estavam no mesmo grupo/servidor se espalham. Na lista atual de 6 servidores: Slytherin → Ômega, Veridius → Sigma, Vis → Delta e Aetherion → Gama.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.177) no Chrome e dê F5 no jogo. Sem mudanças em builds, atributos, pontos ou tiers.

## vtbox.js 3.43.176

- **Mineração — contador diário persistente:** o bot agora grava por dia, no navegador de cada conta, quantos **lotes com XP confirmado** e quantas **tentativas** de mineração foram feitos. A contagem sobrevive a F5/recarga e zera automaticamente na virada do dia de Brasília. O resumo do motor de Mineração/pepitas e o painel passam a mostrar `hoje N lotes · M tentativas`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.176) no Chrome e dê F5 no jogo. Sem mudanças em builds, atributos, pontos ou tiers.

## vtbox.js 3.43.175

- **Diárias — Pepitas depois da Dungeon:** se a janela de Dungeons ficasse aberta sobre o botão Menu ao sair da fase Dungeon, a Mineração não conseguia abrir Menu → Profissões e alternava liga/desliga para sempre. Agora a mineração fecha essa janela antes de abrir o menu.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.175) no Chrome e dê F5 no jogo. Sem mudanças em builds, atributos, pontos ou tiers.

## vtbox.js 3.43.174

- **Pescaria — clique de caminhada não cai mais na HUD:** quando o pesqueiro estava fora da câmera, o ponto de aproximação podia ficar embaixo dos botões de poção; o clique ia para a HUD e o herói ficava parado. Agora a ponte detecta HUD sobre o iframe e a Pescaria escolhe um ponto visível livre, mirando no pé do píer (terra) até o pesqueiro entrar na câmera.
- **AHK/clique no mundo:** `VTAHK.cliqueMundo` devolve `false` quando o alvo projetado está coberto pela HUD do jogo, permitindo ao chamador tentar outro ponto em vez de gastar o clique na HUD.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.174) no Chrome e dê F5 no jogo. Sem mudanças em builds, atributos, pontos ou tiers.

## vtbox.js 3.43.173

- **DG em Grupo agendada nos modos de chefes:** nova opção acima de Diárias automáticas, com horário e quantidade de DGs completas. No horário, o bot guarda o modo atual (ex.: Chefes globais/Chefes + Upar), roda o modo DG em Grupo usando líder, nomes, tamanho e build já salvos no painel DG em Grupo, e volta ao modo anterior ao terminar.
- **Prioridade das agendas:** Diárias e DG em Grupo agendadas têm prioridade sobre o World Boss, inclusive com agenda dinâmica/aleatória; se as duas coincidirem, Diárias roda primeiro e a DG em seguida. Cada agenda vale uma vez por dia.
- **Contagem de DGs:** o motor de DG em Grupo agora registra vitórias a cada corrida concluída (antes a contagem podia ficar presa na primeira).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.173) no Chrome e dê F5 no jogo. Sem mudanças em builds, atributos, pontos ou tiers.

## vtbox.js 3.43.172

- **Modo “Rotina completa” removido:** a opção antiga saiu do painel; a rotina diária fica concentrada em **Diárias (pesca → dungeon → pepitas)**. O controle “Chefes de mapa/dia” foi movido para o modo **Chefes de mapa**.
- **Diárias automáticas:** continua disponível para todos os modos (ex.: Dungeon e Chefes + Upar). No horário escolhido, o bot guarda a função atual, executa o modo **Diárias** completo e depois volta sozinho à função anterior, uma vez por dia.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.172) no Chrome e dê F5 no jogo. Sem mudanças em builds, atributos, pontos ou tiers.

## vtbox.js 3.43.171

- **Observador de CAPTCHA — retomada realmente definitiva (0.4.4):** o observador agora aguarda cada clique físico confirmar, mantém uma fila de cliques próprios para não confundir um evento atrasado com pausa do operador e reconcilia o estado: se a sessão automática estiver rodando e o bot ficar desligado, religa sozinho (inclusive com fallback `core.retomar()`). Corrige o caso da VM04, em que o bot continuou desligado depois do CAPTCHA mesmo com a 3.43.170.
- **AHK — foco do jogo:** antes de desistir de ativar o Chrome, a ponte fecha overlays conhecidos em primeiro plano (notificação do Windows / balão “Restore pages?”) e tenta novamente. Corrige o travamento da VM01 depois de recargas do Chrome.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.171); o script do AHK (`arc-hardening/arc-cliques.ahk`) também deve ser atualizado/reiniciado nas VMs. Sem mudanças em builds, atributos, pontos ou tiers.

## vtbox.js 3.43.170

- **Observador de CAPTCHA — retomada definitiva:** depois de resolver o CAPTCHA, o clique físico que o observador dava no botão de ligar era confundido com uma pausa manual, gravando `pausado:true` e desligando o bot em seguida (aconteceu na VM04 no modo Chefes + Upar). Agora o observador marca o próprio clique, evita a pausa falsa e usa `core.retomar()` como reforço se o clique físico falhar. Observador 0.4.3.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.170) no Chrome e dê F5 no jogo. Sem mudanças em builds, atributos, pontos ou tiers.

## vtbox.js 3.43.169

- **Troca de servidor — fallback confiável:** se o menu em grade esconder a opção Servidor ou o clique físico não abrir o painel em 2,5 s, o bot chama a abertura oficial de `ARC_SERVIDORES` e continua selecionando/confirmando pelo clique normal. Evita os “troca indisponível” repetidos que atrasavam as Pepitas.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.169) no Chrome e dê F5 no jogo. Sem mudanças em builds, atributos, pontos ou tiers.

## vtbox.js 3.43.168

- **Troca de servidor nas Pepitas:** o Menu de Funções guardava o filtro “Prof” (ou “Hab”) depois de abrir Profissões/Builds. Ao abrir Servidor, a opção ficava escondida e o bot registrava “troca indisponível” repetidamente, chegando a ficar 15 min sem atividade. Agora a busca do menu é limpa antes de abrir Servidor, ao abrir Profissões e ao concluir a troca de build.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.168) no Chrome e dê F5 no jogo. Sem mudanças em builds, atributos, pontos ou tiers.

## vtbox.js 3.43.167

- **Pepitas — contagem correta:** nas Minas o HUD de ouro (`.rhb-ouro`) fica oculto e congelado; o bot lia esse valor antigo, não detectava o prêmio e ficava em “pepitas hoje 0/10”. Agora usa o saldo vivo do `ArcChar` (com o HUD só como fallback), registra as pepitas na hora e consegue atingir as 10 do dia para encerrar as Diárias.
- **Pepitas — texto flutuante:** o aviso “PEPITA! +8.000 de ouro” deixou de ser confundido com uma pepita clicável no chão; evita a espera de 15 s e o log falso “sem resposta da jazida PEPITA”.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.167) no Chrome e dê F5 no jogo. Sem mudanças em builds, atributos, pontos ou tiers.

## vtbox.js 3.43.166

- **Diárias — travamento na Pescaria:** quando o pesqueiro ficava um pouco fora da câmera (ex.: Píer Raso ao entrar na Enseada), o clique no alvo era recusado e o bot ficava parado em “Pescaria: indo ao Píer Raso”. Agora ele clica num ponto visível na direção do alvo para a câmera acompanhar e tenta o pesqueiro novamente.
- **Diárias — Pepitas:** corrige o clique nas jazidas que ficava abaixo da pedra e gerava “sem resposta da jazida”/“sem ganho de XP” (o rótulo capturado por texto agora usa 35 px abaixo da linha do nome, em vez de 45 px); o OCR mantém o ajuste próprio.
- **Mineração — busca de Profissões:** evita redigitar “Prof” a cada segundo e formar “ProfProf” quando a lista demora para filtrar; antes isso escondia Profissões e pausava o bot em “Menu → Profissões”.
- **Builds — menu em grade:** quando o menu abre com a categoria Herói recolhida e esconde Habilidades, o bot filtra por “Hab” na busca para abrir a janela e concluir a troca de build.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.166) no Chrome e dê F5 no jogo. Sem mudanças em builds, atributos, pontos, ouro ou tiers.

## vtbox.js 3.43.165

- **Nova função DG em Grupo (As Seis Prisões):** em **Modo → Função → DG em Grupo**, com as opções mutuamente exclusivas **Sou líder do grupo** (com campo de nomes dos jogadores) e **Grupo completo (PT desconhecida)**. Marcar uma deixa a outra cinza; sem nenhuma marcada, o bot aguarda o convite do líder. Também escolhe o tamanho da sala (**2, 4 ou 6 jogadores**).
- **Grupo e sala automáticos:** o bot confere `ARC_PARTY`; quando o líder ainda não está em grupo (ou falta alguém da lista), envia os convites de grupo para os nomes registrados. Quem está aguardando aceita o convite sozinho. Com o grupo pronto, o líder cria a sala e os demais entram na sala do líder; o bot aguarda o grupo encher.
- **Execução otimizada na dungeon:** amplia o Automático nativo para perseguir todas as ondas e o chefe (antes ficava parado no raio curto do spawn), deixa o jogo usar as skills, aciona poções de Vida/Mana conforme **Ajustes → Poções** (poções manuais nesta dungeon), vota **Força** em cada mapa, conduz o grupo até a barreira de luz e clica em **Voltar à cidade** ao final. A Build padrão é a 1; se a Build 2 estiver sem habilidades na barra, cai para a Build 1 como na Dungeon solo.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.165) em `chrome://extensions` e dê F5. Sem mudança em pontos, ouro, barra ou tiers.

## Documentação · 30/12/2026

- **Histórico corrigido:** o CHANGELOG.md voltou à codificação UTF-8 legível depois de reencodificações sucessivas que inflaram o arquivo para 26 MB; o conteúdo das versões foi preservado (sem mudança de versão do script).

## vtbox.js 3.43.164

- **Diarias / pepitas em grupo:** antes de minerar pepitas o bot sai do grupo, porque o jogo recusa trocar de servidor enquanto esta em party; sem isso ficava preso em 'sem Ferro na tela / troca indisponivel'.

## vtbox.js 3.43.163

- **Diarias / Dungeon com Build 2 incompleta:** se a Build 2 estiver sem habilidades ativas na barra, a Dungeon usa a Build 1 de combate ate a Build 2 ter skills. Evita o heroi ficar parado em 'lutando' e a Dungeon ser abandonada por falta de progresso.

## vtbox.js 3.43.162

- **Pescaria sem interferencia do Upar:** o Upar nao abre mais Habilidades, manutencao ou janelas enquanto a Pescaria, Dungeon, Mineracao ou Diarias estao ativas. Era isso que fazia o personagem fechar a linha e andar de um lado para o outro depois de fisgar o peixe.
- **Cacada compacta:** o botao Parar da janela flutuante agora tem fallback de clique direto se o clique fisico falhar, evitando ficar minutos em 'Confirmando que a Cacada parou'.

## vtbox.js 3.43.161

- **Diarias automaticas:** em Modo -> Diarias automaticas (Brasilia), marque a opcao, escolha o horario e clique em Aplicar modo e recarregar. No horario, o bot guarda a funcao atual, para o que esta fazendo, roda Diarias (pesca, dungeon e pepitas) e volta sozinho para a mesma funcao. Vale uma vez por dia; o modo Diarias manual continua pausando e avisando no ntfy ao final.

## vtbox.js 3.43.160

- **Builds → “Usar esta build agora”: clique no item Habilidades do Menu:** além de fechar painéis da cidade que cobrem o botão Menu, o bot espera a animação do Menu terminar antes do clique físico em **Habilidades**; antes o clique caía no meio da animação e a preparação falhava com “Não encontrei Habilidades ou o slot da build”. Continua funcionando com o bot pausado.
- **Compra automática de poções no Magnus (VIP):** usa primeiro o atalho **V** (lista de NPCs VIP), que abre o Magnus direto do mapa de caça; se o V falhar, vai à Praça e fala com o Magnus por Menu → Serviços. Assim o bot não fica mais preso em “não achei o Magnus em Serviços” no mapa de caça e não sai/volta da Praça em loop. Na Enseada da Pescaria a manutenção continua sendo pulada.
- **Upar — chefe de progressão com PT fixa/nível acima da faixa:** o bot só tentava o chefe quando `nv === nível máximo do mapa` e `arc_drop_cfg.bossGate === true`; com PT fixa (ou nível já acima da faixa) ficava farmando o mesmo mapa sem tentar o chefe. Agora tenta quando `nv >= nível máximo`, há próximo mapa e o chefe ainda não foi feito (`bossGate` só bloqueia se explicitamente `false`).
- **Builds — abas/linhas abaixo da dobra:** a aba Arcanista e linhas da árvore podiam ficar fora da janela; o clique físico caía fora e a preparação parava em “Não consegui abrir a aba Arcanista”. Agora o bot rola o elemento para dentro da tela antes do clique físico em abas e compras.
- **Caixa de Boss no mapa (baú):** a busca de `.cr-boss-box` agora olha também os iframes do jogo e não exige o centro dentro da janela; antes o baú ficava 60 s na arena até o timeout e o bot saía sem clicar.
- **Monitor de FPS acidental:** o botão “Análise” do monitor de FPS ficava no canto superior direito e cliques físicos do bot podiam abrir o painel “Monitor de FPS”, que cobre botões importantes. O botão fica sem clique e o painel `.pfm-raiz` é fechado automaticamente em Upar/Chefes se abrir.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.160) em `chrome://extensions` e dê F5 no jogo. Sem mudança em builds, pontos, ouro, barra ou tiers.

## vtbox.js 3.43.148

- **Builds → “Usar esta build agora” com painel da cidade aberto:** se Clã/loja/estábulo (`.up-city-close`) cobria o botão Menu, o clique físico acertava o painel e a preparação falhava com “Não encontrei Habilidades ou o slot da build”. Agora o bot fecha esses painéis antes de abrir o Menu e espera o botão **Habilidades** aparecer de verdade; a troca de build e a distribuição de pontos seguem normalmente mesmo com o bot pausado.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.148) em `chrome://extensions` e dê F5 no jogo. Sem mudança em builds, pontos, ouro, barra ou tiers.

## vtbox.js 3.43.147

- **Build 2 (DG/Pescaria/Ouro) — prioridade do T2 em diante:** agora sobe **Joalheiro primeiro**, com a árvore completa (**50 pts / 13.500 de ouro**: Mãos de Ourives, Olho Clínico, Pechincha, Obra-Prima, Mão de Aldric e Afinidade Natural), depois **Pescador** para ouro (**25 pts / 7.000 de ouro**), depois **Delver + Arcanista**. Antes o Pescador vinha antes do Joalheiro no T2+. O **T1 continua sem Joalheiro** (Pescador → Delver → Arcanista). Sem mudança de atributos, ouro de outras compras, barra ou tiers.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.147) em `chrome://extensions` e dê F5 no jogo.

## vtbox.js 3.43.145

- **Pescaria — manutenção (Magnus/poções) não interrompe mais a Enseada:** depois de fisgar e recolher o peixe, o bot abria Serviços para repor poções; na Enseada o menu não tem o Magnus, a compra falhava (“não achei o Magnus em Serviços”) e o personagem saía/voltava ao pesqueiro, parecendo ficar se mexendo. Agora compras/ovos/vendas são pulados enquanto estiver na Enseada dos Pescadores; a pescaria segue recastando no ponto.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.145) em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.144

- **Builds → “Conferir / ajustar barra agora” sempre ajusta:** antes o botão respeitava a caixa “Ajustar a barra automaticamente pelo bot”; com ela desmarcada, só mostrava “Barra fora do preset” e não reorganizava. Agora o botão sempre aplica a ordem recomendada (a caixa continua valendo para o ajuste automático ao ligar o bot). Na VM01 a barra do Ceifador foi reorganizada para as 8 habilidades do preset Farm.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.144) em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.143

- **Modal de cookies (`#arcConsent`) aceito automaticamente:** quando o jogo exibe “Usamos cookies...” (ex.: perfil novo, dados limpos ou troca de conta), o bot clica em **Aceitar**, grava `localStorage.arc_consent` e continua vigiando o modal a cada 1,5 s; ele não cobre mais o canto inferior esquerdo do jogo nem bloqueia cliques. Na VM01 o modal já foi aceito e o consentimento ficou salvo no perfil.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.143) em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.142

- **Proteção contra o Discord do jogo:** com o bot ligado, cliques no botão flutuante/menu **Discord** do jogo (ou links `discord.gg`/`discord.com` e `window.open` para o Discord) são bloqueados. Antes, um clique físico no início da rotina podia abrir o convite do Discord em outra aba, deixando a aba do jogo oculta e parando os cliques/teclas do bot. Ctrl+clique continua abrindo o Discord manualmente.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.142) em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.141

- **Cliques físicos com barra de endereço selecionada / foco fora da página:** o AHK podia recusar o comando (HTTP 400) porque o título da janela do Chrome não casava com `document.title` ou porque a página estava sem foco (omnibox/outra janela). Agora a ponte tenta uma vez com o nome do navegador (“Google Chrome”/“Microsoft Edge”/“Opera”/“Mozilla Firefox”) quando o AHK recusa, e aceita aba visível mesmo sem `document.hasFocus()`; o AHK ativa a janela e o clique devolve o foco ao jogo. Isso também destrava o bot quando a barra de endereço é selecionada.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.141) em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.140

- **Mineração/Pepitas — busca do menu rolada:** quando o `#rtpMenu` abre rolado (`scrollTop > 0`), o campo de busca ficava acima da tela e o clique físico não focava a busca; o bot ficava em “Sem resposta em Menu → Profissões (filtrando Profissões na busca do menu)”. Agora o bot volta o menu ao topo/rola até a busca antes de clicar e digitar “Prof”.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.140) em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.139

- **Mineração/Pepitas — XP oculto com espaços entre os spans:** o `.xp-t` escondido guarda “60 / 300 XP” e “20%” em spans colados (`60 / 300 XP20%`), o que impedia a regex de XP de casar. Agora o texto oculto é lido com espaço entre os spans (`60 / 300 XP 20%`) e a ficha volta a validar Nv, XP, durabilidade e meta.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.139) em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.138

- **Mineração/Pepitas — leitura do XP no ARC 5.6:** o jogo esconde a linha de XP da profissão em `.xp-t` (`display:none`), então `innerText` não trazia “60 / 300 XP” e o bot pausava em “Sem resposta em conferindo nível da Mineração, ferramenta e XP”. Agora a ficha inclui o XP oculto ao lado do cabeçalho de Mineração; vale para Mineração, Chefes + Mineração, Pepita e Diárias.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.138) em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.137

- **Diárias — saída da Dungeon:** no ARC 5.6 o botão **Sair da fornalha** abre a janela `#dgSairBox` (Ficar/Sair), que o motor de Dungeon não reconhecia; por isso a rotina ficava parada em “Diárias · indo para a Praça” quando precisava sair da Dungeon. Agora o bot confirma em `.dgs-sim` (e também aceita `#cfmBox`), e nas Diárias clica em sair da Dungeon antes de tentar viajar para a Praça. Os cliques em janelas fixas (como `#cfmBox`) passaram a usar `getClientRects`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.137) em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.136

- **Diárias — fase Dungeon corrigida:** o motor de Dungeon não iniciava o ciclo quando o modo era Diárias (ele só ligava em Dungeon e Chefes + Dungeon), então o bot ficava parado na Praça em “Diárias · Dungeon”. Agora o ciclo do motor de Dungeon também roda nas Diárias, entra na dungeon selecionada e, ao terminar, segue para as pepitas.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.136) em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.135

- **Novo modo Diárias:** em **Modo → Função → Diárias**, o bot vai para a Praça, pesca até esgotar as minhocas (se houver botão de compra de vara e faltar vara, compra), entra na Dungeon selecionada no seletor e, ao terminar, minera pepitas até o limite diário (10). Ao concluir a última etapa, pausa o bot e envia o ntfy **“ARC: rotina diária encerrada”**.
- A fase da rotina (pesca → dungeon → pepitas) fica salva por dia de Brasília (`vtDiariasDiaV1`), sobrevive a F5 e reinicia à meia-noite; ligar o bot de novo depois de encerrada reinicia a rotina do dia. Builds seguem as configurações de Pescaria, Dungeon e Mineração/pepitas.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.135) em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.134

- **Janela do Morvo (Montarias/Skins) fechada automaticamente:** o painel `#panelSkins` aberto no modal da cidade (Morvo, o Mascarado, aba Montarias) ficava sobre o campo e prendia os cliques. Agora `fecharPopups` clica no `.up-city-close` do slot `panelSkins` e registra “Fechei o Morvo (montaria/skins)”.
- **Aviso de montaria:** o diálogo “Escolha a sua montaria” / “Você precisa ter uma montaria” é cancelado em **Agora não** para não abrir o Morvo no meio do farm.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.134) em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.133

- **Janela Sobrevivência fechada automaticamente:** o painel `#sobWin` da Sobrevivência (Rhea) podia ficar aberto sobre o campo e prender os cliques do bot. Agora `fecharPopups` clica em `.sob-x` e registra “Fechei a janela Sobrevivência”. Vale para Upar, Chefes e demais modos; em Sobrevivência a janela do evento também pode ser fechada sem sair da partida.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.133) em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.132

- **Evolução de Tier mais confiável:** se o clique físico em **Menu → Evolução** não abrir a janela (foco/modal/anim ação), o bot agora usa também `ARC_EVO.abrir()` do jogo e aguarda o botão `.rev-btn`; depois confere os requisitos e clica em **Evoluir** como antes. No host/VM03 a evolução T1 → T2 já foi confirmada; nos personagens em que o bot estava desligado (ex.: VM02 com requisitos completos) basta religar.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.132) em `chrome://extensions`, dê F5 no jogo e ligue o bot. Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.131

- **Caçada ARC 5.6 presa no mesmo mapa:** cada mapa/nível da Caçada (Normal, Veterano, Elite…) conclui ao atingir o meta de ondas (`ARC_CACA_NV.meta()`, 30 por padrão) e libera o próximo. O bot só trocava com `>30` ondas, repetia a mesma dificuldade ao clicar em “Caçada novamente”, não recarregava os níveis e marcava `semSubir` para sempre quando o próximo ainda não aparecia — por isso ficava preso (ex.: Elite com 114 ondas) e os personagens não completavam **Mapas da Caçada 3/3** para evoluir ao Tier 2. Agora ele confirma o meta, para a Caçada, recarrega `ARC_CACA_NV`, volta ao mapa-múndi para escolher o próximo nível aberto, registra cada mapa no `huntMapRecord` (contando para a evolução) e tenta o próximo em 1 min se ainda não abriu.
- **Caçada na janela flutuante:** o bot também encontra o botão **Parar caçada** em `#huntSolto` quando o painel principal está oculto/recolhido, e confirma eventual diálogo de parada.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.131) em `chrome://extensions` e dê F5 no jogo; ligue o bot em **Modo → Upar/Chefes + Upar**. Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.130

- **Grupo Fixo x troca de servidor:** ao marcar **Grupo Fixo**, a opção **Comparar servidores e trocar se compensar** fica cinza e bloqueada no painel, pois Grupo Fixo nunca troca de servidor. Ao desmarcar o Grupo Fixo, a opção volta ao estado normal. O valor salvo é preservado para quando o modo comum for reativado; no Grupo Fixo o bot já ignora a troca.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.130) em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.129

- **Teto diário de Presa fechado automaticamente:** o aviso `#presaCapBox` (“Entendi”) da Caçada não fica mais cobrindo a tela e travando cliques; o bot clica em `#presaCapOk` e registra no log.
- **Avisos de atualização do servidor fechados automaticamente:** os modais `.arcUpdAvBox` do ARC 5.6 (contagem “Atualização em 10 minutos”, “Atualizando agora” com **Agora não** / **Entrar mesmo assim**) são dispensados para não bloquearem a lista de chefes, o campo ou o grupo.
- **Chefes globais validados no host:** com o bot ligado, foco na aba do jogo e esses modais fora do caminho, o modo **Chefes globais** abriu **Combate ao Chefe**, entrou no chefe vivo (Ignotoh) e lutou normalmente. Se o bot estiver parado/minimizado ou a confirmação de Build estiver presa por um modal, ele não abre a lista; agora o modal é fechado antes.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.129) em `chrome://extensions` e dê F5 no jogo (ou recarregue as VMs). Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.128

- **Grupo Fixo remodelado (Modo → Upar / Chefes + Upar):** a opção **Grupo Fixo** agora tem uma lista editável de jogadores (separados por vírgula, padrão Caio, VIRUS, 3nvull, Unm4ker). Quem está na lista fica sempre no mesmo grupo e servidor: o bot não troca de servidor, não expulsa nenhum nome da lista, corrige líder fora da lista e forma/convida o grupo aos poucos para a lista convergir.
- **Mapa comum pelo mais fraco:** todos farmam no mesmo mapa até o integrante mais fraco da lista ter nível para o próximo. Se ele ganhar o nível mas não migrar em 15 min, o grupo inteiro permanece no mapa inferior em vez de dividir. O líder também aguarda o mais fraco migrar antes de puxar os demais.
- **Líder, anúncio e convites:** o líder (sempre um nome da lista) anuncia o mapa em que o grupo está a cada 10–25 min aleatórios (antes era o mapa futuro a cada 10 min fixos), aceita pedidos compatíveis e convida sempre jogadores do mesmo mapa, inclusive com o grupo já formado pelo novo botão **Gerenciar grupo** do ARC 5.6. Integrantes fora da lista são removidos após 15 min contínuos offline ou em outro servidor (o prazo é preservado ao recarregar); jogadores online em outro mapa não são removidos.
- **Grupo comum (sem Grupo Fixo):** procura primeiro o anúncio com o maior número de jogadores, inclusive em outro servidor; revisa a procura a cada 20 min; prioriza farmar no mapa onde está a maior parte do grupo (mapa manual/fixo continua mandando); aceita pedidos por compatibilidade de nível; usa o limite real de vagas da party. Corrigido o layout do ARC 5.6: anúncios de mapa vêm sem o prefixo “Caçada:”, o anúncio fixo usa `ARC_MAPAS_ABERTOS`/chave `map:portalXX`, e o painel compacto é aberto antes de gerenciar/expulsar/sair.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.128) em `chrome://extensions` e recarregue a aba do jogo; no painel **Modo → Upar**, confira os nomes em **Grupo Fixo**. Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.127

- **Caixa de Boss do chefe de mapa (ARC 5.6) não ficava mais para trás:** ao derrotar o chefe de mapa, o jogo abre a arena com a caixa `.cr-boss-box` (“clique p/ pegar!”) e o botão “Voltar ao mapa”; o bot antigo só caminhava até o ponto do chefe e saía sem clicar na caixa, atrasando a volta ao farm. Agora o laço do Chefes clica na caixa (repetindo até confirmar) e depois em `#btnMbLootBack` para voltar; o Upar aguarda enquanto a caixa estiver aberta.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.127) em `chrome://extensions` (ou copie para `C:\BOT\arc-hardening` e recarregue a extensão/aba); o AHK é o mesmo da 3.44.3 e o OCR é o mesmo. Sem mudanças em builds, pontos ou ouro.
## vtbox.js 3.43.126

- **Habilidades: pontos não ficam mais parados em 50+ nas Maestrias:** as últimas abas de Maestria (Arcanista/Gladiador) ficavam abaixo da dobra da lista lateral; o clique físico não trocava a aba e o bot parava de comprar logo após o **Mestre do Up**, reservando todos os pontos seguintes. Agora `abrirAba` rola a aba até a área visível, relê o DOM depois do clique (o jogo recria os botões a cada troca) e confere se ela ficou ativa antes de desistir; o plano volta a comprar Mente Afiada, Fluxo Arcano, Poder Arcano, Tempestade Arcana, Barreira Arcana e as skills seguintes conforme o nível e o ouro.
- **Modal “Pausar caçada e enfrentar?” no Upar:** com a Caçada automática ligada, o jogo abre essa confirmação ao entrar no chefe de mapa. Só o laço global do Chefes confirmava, então Upar/Chefes + Upar podiam ficar presos no modal até clicar na mão. Agora o `tick` do Upar também confirma `#cfmYes` e registra “entrando (pausei a Caçada)”.
- **Menu de Funções obstruído (Monitor de FPS / busca):** o overlay Monitor de FPS por cima do botão Habilidades interceptava o clique físico e travava a confirmação da Build 1 (todos os pontos ficavam parados); agora o bot desliga o `pointer-events` do elemento que cobre o botão por instantes antes do clique. Também limpa texto esquecido na busca do Menu de Funções (“Nada encontrado”) que escondia os botões.
- **Idioma do jogo:** se o jogo abrir em outro idioma (ex.: tela de servidor em inglês), o bot força `arc_lang_jogo=pt` e recarrega uma vez; senão “Nv”, “Pts. rest.” e mapas não são lidos.
- **Poção de HP/Mana/Resistência mais eficaz:** em vez de clicar no botão da barra (que em chefe/dungeon manual falhava ou atrasava), o bot dispara a tecla física mostrada no slot (`.rcb-k`, ex.: 1/2/3), mantendo o clique como reserva. Em chefe/dungeon a poção é manual; com `Comprar poções no Magnus` desligado o estoque acaba.
- **Diagnóstico:** o log recente também é espelhado em `localStorage.vtUltLogs` e a versão carregada em `vtVersaoLive`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.126) em `chrome://extensions` (ou copie para `C:\BOT\arc-hardening` e reinicie o Chrome/recarregue a aba; extensão sem compactação fica em cache até recarregar/religar); o AHK é o mesmo da 3.44.3 e o OCR é o mesmo. Sem mudanças em builds, pontos ou ouro.
## vtbox.js 3.43.118

- **Tumba: bot vai à câmara do chefe mesmo antes de ele nascer:** depois de coletar tudo (79%: Moedas 8/8, Baús 9/10, Sequência ✓, sem “Falta”), o chefe Sekhar ainda não está em `_inim` porque só nasce ao entrar na câmara; o planejador ficava em **“sem alvo alcançável”** e pausava por 90 s sem ir enfrentá-lo. Agora, sem outros objetivos (e sem objetivos em pausa curta), o bot caminha até `chefePos`; ao entrar na câmara o chefe aparece e o combate segue. O baú de vitória `B7` continua bloqueado até `Chefe ✓`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.118) em `chrome://extensions`; o AHK é o mesmo da 3.44.3 e o OCR é o mesmo. Sem mudanças em builds, pontos ou ouro.

## vtbox.js 3.43.117

- **Tumba: estátua fora do trajeto volta para a placa:** quando uma partida anterior deixa uma estátua no meio do caminho (ex.: `E1` em `893,2966` em vez de `1040,2960`), `segmentoPeso` não achava o trecho gravado e o bot abandonava `W1` para sempre — a placa não ativava, a porta `p2` ficava fechada e a partida terminava em **“sem alvo alcançável”** com 29%. Agora `rotaPesoAjustada` entra no trecho mapeado mais próximo por uma linha livre, continuando a rota original até a placa.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.117) em `chrome://extensions`; o AHK é o mesmo da 3.44.3 e o OCR é o mesmo. Sem mudanças em builds, pontos ou ouro.

## vtbox.js 3.43.116

- **Tumba: vasos canopo não são mais perseguidos antes da hora:** os vasos `Q6`–`Q9` aparecem na lista de quebráveis do mapa, mas **não** entram no contador **“Falta: N quebráveis”** do HUD e ficam dentro da câmara do chefe. O bot ia até lá quebrá-los com a Build 1, iniciando o chefe cedo (Sekhar já em 46% de vida) e morrendo para múmias/chefe antes de terminar. Agora só quebráveis que são paredes (blocos que bloqueiam passagem, `Q1`–`Q5`) entram na fila enquanto houver parede pendente; os vasos só viram alvo se o HUD ainda pedir quebráveis sem paredes restantes.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.116) em `chrome://extensions`; o AHK é o mesmo da 3.44.3 e o OCR é o mesmo. Sem mudanças em builds, pontos ou ouro.

## vtbox.js 3.43.115

- **Entrar na Dungeon depois de um FIM:** quando a entrada falhava 4 vezes e o bot encerrava com “Não consegui entrar na dungeon”, religar o bot mantinha o contador de erros em 4 e a primeira falha nova encerrava na hora. Agora o contador zera ao pausar e ao terminar, recuperando as 4 tentativas de entrada.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.115) em `chrome://extensions`; o AHK é o mesmo da 3.44.3 e o OCR é o mesmo. Sem mudanças em builds, pontos ou ouro.

## vtbox.js 3.43.114

- **Tumba: quebráveis não são mais abandonados antes da skill voltar (Build 1):** o bot trocava de posição após **7 s** sem dano, mas a Build 1 (Farm/Upar) tem skills com recarga de **~12–13 s**; paredes e selos ficavam com pouca vida (ex.: `Parede de Tijolo` 3/60, `Selo de Anúbis` 12/160) e saíam da fila, terminando em **“Dungeon sem rota por 90 s”**. Agora ele segura a posição por **16 s** (e reinicia o relógio a cada dano) antes de reposicionar.
- **Apoios alternativos na Tumba:** a exclusão de posições já usadas caiu de **20 px** para **12 px**; os apoios da `Q1` ficam num bloco de ~32 px e antes uma única posição eliminava todas as outras, causando “Sem acesso para destruir Q1”.
- **Retentativa de quebrável:** falha em uma parede agora espera **15 s** antes de voltar à fila, com até **4 tentativas** antes de sair de vez (alavanca ou parede nova reinicia as tentativas). O resto da partida continua sem travar; sem nenhum alvo alcançável ainda pausa em 90 s.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.114) em `chrome://extensions`; o AHK é o mesmo da 3.44.3 e o OCR é o mesmo. Sem mudanças em builds, pontos ou ouro.

## vtbox.js 3.43.113

- **Grupo no HUD compacto novo (`pmq`):** no ARC 5.6 o `#rgpBox` fica `display:none` enquanto a aba lateral **Grupo** (`.pmq-vt2`, `html.pmq-g`) não é aberta; mesmo expandido, sozinho o botão **Achar grupo** é `.rgp-a-achar` (não `.rgp-bt-achar`, que só aparece para o líder com grupo). `expandirPainelGrupo()` agora clica em `.pmq-vt2`/`.pmq-tab-g` quando `html.pmq` está sem `pmq-g`, depois expande pelo `.rgp-rec`/`.rgp-ico` se preciso, e só então abre **Achar grupo** ou **Criar Grupo**. Assim a busca de grupo, pedidos e convites de jogadores do mesmo mapa voltam a funcionar.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.113) em `chrome://extensions`; o AHK é o mesmo da 3.44.3. Sem mudanças em builds, pontos ou ouro.

## vtbox.js 3.43.112

- **Grupo voltou a procurar e convidar no campo:** o painel de grupo do jogo nasce recolhido quando o herói está sozinho (`st.min=true`); nesse estado o botão **Achar grupo** é `.rgp-a-achar` (não `.rgp-bt-achar`, que só aparece para o líder com grupo) e **Criar Grupo** fica oculto. O bot tentava clicar no botão errado/oculto e nunca abria a busca nem o convite. Agora `expandirPainelGrupo()` clica em `.rgp-rec`/`.rgp-ico` quando o painel está recolhido, depois abre `.rgp-a-achar` ou `.rgp-bt-achar` e só então pede grupo, aceita pedidos ou convida jogadores do mesmo mapa com `.rgp-a-criar`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.112) em `chrome://extensions`; o AHK é o mesmo da 3.44.3. Sem mudanças em builds, pontos ou ouro.

## vtbox.js 3.43.111

- **Chefe preso não prende mais o farm:** em Chefes + Upar, quando a lista de chefes está aberta e nenhum chefe pode ser enfrentado nos próximos 10 s, o bot lê os contadores `data-ends`/`mm:ss` das linhas dos favoritos, fecha a janela, guarda um timer interno e volta a farmar. A lista só é reaberta perto da libertação (cerca de 10 s antes) ou do próximo nascimento; sem nenhum horário útil, confere de novo em ~30 s em vez de abrir a tela a cada 2 s. Ao entrar ou sair para a arena o timer é zerado.
- **Anticheat — sem `real:0` no CAPTCHA:** iniciar o OCR automático deixa de usar `botao.click()` sintético (`isTrusted=false`, que o `acoes_log.js` do jogo registrava como `real:0`); o observador expõe `arcCaptchaIniciarAuto` e o bot chama a função direto. A resposta do CAPTCHA agora espera **0,7–2,3 s** após o OCR e o clique no campo tem pausa aleatória de 90–270 ms.
- **Cliques mais humanos:** a ponte AHK varia o ponto do clique dentro do botão (25%–75% do elemento, em vez do centro exato) e o `arc-cliques.ahk` usa pausa e duração de clique aleatórias (4–18 ms antes, 45–115 ms pressionado, em vez de 4/8 ms fixos). **Recarregue/religue o `arc-cliques.ahk` para aplicar a mudança do AHK.**
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.111) em `chrome://extensions` e reinicie o `arc-cliques.ahk`; o OCR é o mesmo. Sem mudanças em builds, pontos ou ouro.

## vtbox.js 3.43.110

- **Chefe global preso entra só nos últimos 10 s:** a arena nova aceita entrar antes pela lista, mas o bot clicava em **Entrar** assim que o chefe aparecia como **Preso** (às vezes faltando 2 min). Agora `entradaDoChefeLiberada` consulta o contador `data-ends`/`mm:ss` da linha `.wb-row.preso` e só entra quando faltam 10 s ou menos, evitando ficar preso na arena sem alvo.
- **Sem skills enquanto espera a libertação:** com `#wbPreso` visível ou nas classes `arc-preso`/`arc-cena`, o bot não dispara habilidades nem religa o Automático (Chefes e Upar); mostra **chefe preso: aguardando libertação** até o contador zerar. Depois volta a atacar o chefe/lacaio normalmente.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.110) em `chrome://extensions`; o AHK é o mesmo da 3.43.92. Sem mudanças em builds, pontos ou ouro.

## vtbox.js 3.43.109

- **ARC 5.6 — 14 mapas de caça novos:** a lista do Upar passou a usar as salas **portal71 a portal84** (Clareira do Alvorecer 1–30 · Mata dos Sussurros 31–50 · Catacumbas de Kazan 51–80 · Santuário das Trevas 81–100 · Picos Gelados 101–150 · Cidadela Sombria 151–200 · Salinas Malditas 201–250 · Geleira Eterna 251–300 · Forja do Abismo 301–350 · Trono do Caos 351–400 · Jardins Celestes 401–450 · Floresta de Cristal 451–500 · Ossário dos Titãs 501–550 · Fenda do Vazio 551–600). Configurações salvas com mapa fixo antigo (`portal4`…`portal99`) migram para a sala nova; `farmPocoesMapa` padrão vira `portal71` e spot salvo de mapa antigo é descartado.
- **Arena nova de chefe global (worldboss.js):** o ataque agora é por clique no chefe/lacaio (`#world .pz-boss`, `.pz-mob.wb-mob`). O bot clica no lacaio enquanto o chefe está imune e no chefe quando está livre, espera o estado **Preso** (`#wbPreso`/cena) e reconhece o nome pelo HUD novo `#wbHud .wb-hud-name`. Entrar antes pelo botão **Entrar** da lista (`wb-row.preso`) continua funcionando; a participação na roleta é mantida atacando ao longo da luta.
- **Novos avisos que cobriam o jogo:** o bot fecha o aviso de atualização `#patchOverlay` (**Entendi**, uma vez por versão), o aviso de aba descartada `#arcAbaDescartada` e o painel de perfil `#arcPerfil` antes de continuar.
- **CAPTCHA/desafio de entrada de chefe:** o observador conclui o desafio também em Chefes globais, Chefes + Mineração/Pescaria, Evento e Chefes de mapa sem exigir arena, e uma falha da ponte AHK passa a ser retentável em vez de encerrar a sessão. O desafio numérico **“Confirme que é você”** do `desafio_chefe.js` usa o mesmo fluxo de OCR.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.109) em `chrome://extensions`; o AHK é o mesmo da 3.43.92. Sem mudanças em builds, pontos ou ouro.

## vtbox.js 3.43.108

- **Agenda dinâmica de chefes em Chefes + Upar:** nova opção **Agenda dinâmica de chefes (sortear blocos de tempo)** em **Modo → Chefes + Upar**. Informe o tempo total diário (1h a 15h, em múltiplos de 30 min) e o bot sorteia blocos de 1h a 3h, separados por pausas de 30 min a 3h, somando exatamente o total. Fora dos blocos volta ao farm e não abre a lista de chefes. O sorteio é determinístico por dia e configuração (sobrevive a F5), fica salvo em `chefesDinamico`, `chefesDinamicoMin` e `chefesDinamicoDistribuicao`, e aparece no painel como **Hoje: …**.
- **Distribuição padrão 70/30:** por padrão 70% do tempo fica entre 05:00 e 00:00 e 30% na madrugada (00:00–05:00). A subopção **Não realizar pela madrugada** concentra 100% entre 05:00 e 00:00; **Sortear aleatoriamente durante todo o dia** libera qualquer horário. Marcar uma deixa a outra cinza e desmarcada; com a agenda dinâmica ligada, as faixas manuais e o horário por nome do chefe ficam cinza e não clicáveis (o sorteio dinâmico tem prioridade).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.108) em `chrome://extensions`; o AHK é o mesmo da 3.43.92. Sem mudanças em builds, pontos ou ouro.

## vtbox.js 3.43.107

- **CAPTCHA automático volta a iniciar sozinho:** o botão **Iniciar automático** da aba CAPTCHA fica oculto (`display:none`) e o clique físico do AHK não encontrava retângulo nele; o monitoramento achava que tinha iniciado, mas a sessão continuava encerrada e o CAPTCHA pausava o bot para sempre. Agora o próprio DOM aciona o botão oculto ao ligar o bot ou a cada verificação de OCR.
- **CAPTCHA preso há mais de 10 min recarrega a página:** antes o bot ficava em “CAPTCHA na tela: aguardando você” indefinidamente e o mecanismo de recarga era ignorado com CAPTCHA na tela. Agora, se o desafio continuar aberto por 10 min, a página é recarregada para o OCR automático tentar de novo (respeitando os limites de recarga existentes).
- **Chefes + Upar conclui o CAPTCHA sem exigir arena de chefe:** o observador passou a considerar o CAPTCHA resolvido também nesse modo quando ele aparece no campo, em vez de esperar uma entrada de arena que não vai acontecer.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.107) em `chrome://extensions`; o AHK é o mesmo da 3.43.92.

## vtbox.js 3.43.106

- **Clique no chão (Minas/Praça) com o painel aberto:** `cliqueMundo` e `cliquePonto` agora desligam `pointer-events` do painel do bot por 320 ms quando o ponto projetado cai debaixo dele, como já fazia nos cliques de botão. Antes o clique físico acertava o painel em vez do canvas: o herói não andava até a entrada da mina (“falha de deslocamento”), não minerava o Ferro e o pepita ficava em 0 lotes/0 pepitas.
- **Clique atravessa o painel mesmo com filhos interativos:** `desligarPainel` desliga `pointer-events` da raiz e de todos os descendentes do painel por 320 ms (antes só a raiz era desligada; filhos com `pointer-events:auto`, como o cabeçalho do painel, continuavam engolindo o clique em itens do menu como Profissões).
- **Jazida do radar recusada sob o painel:** `campo` exigia que o `elementFromPoint` da página devolvesse o iframe; com o painel do bot aberto o topo é o painel, então retornava `false` sem clicar, bloqueava a rocha por 10 s e o pepita ficava em “Ferro na tela ocupado” com 0 lotes. Agora aceita a cobertura do painel (que é desligado por 320 ms em `cliquePonto`/`liberarPonto`) e clica no pixel da rocha normalmente.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.106) em `chrome://extensions`; o AHK é o mesmo da 3.43.92.

## vtbox.js 3.43.105

- **Menu fechado não conta mais como aberto:** `visivel` agora exige o centro do elemento dentro da janela. Antes os itens `.rtp-*` fora da tela (Menu de Funções fechado) passavam como visíveis e `garantirBuild` clicava em Habilidades sem abrir o Menu, deixando o pepita em “ligado” sem agir depois do F5.
- **Menu novo: Profissões fora da tela:** o Menu de Funções novo mantém os itens fora do viewport no DOM (ex.: `Profissões` em x=1969 com a janela em 1920 px). O bot só clica em item realmente dentro da tela e, se precisar, filtra pela busca do menu com digitação física (`Prof`), trazendo o item para o topo; antes clicava fora da tela e o pepita/Mineração pausava em “Sem resposta em Menu → Profissões”.
- **Minerar (pepita) sem picareta:** quando a ficha diz “Sem picareta”, o bot agora abre **Menu → Serviços → Grumbar** pela interface (com busca se necessário) e clica em **Comprar picareta**; antes fechava a ficha, andava até a Praça e parava com “Abra Profissões com o Grumbar na Praça (114,42)”.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.105) em `chrome://extensions`; o AHK é o mesmo da 3.43.92.

## vtbox.js 3.43.103

- **Opção duplicada removida de Funções:** **Evoluir de Tier sozinho** saiu da aba **Funções**; o controle único agora é o switch **Evoluir de Tier automaticamente** em **Modo → Função → Upar** e **Chefes + Upar**. A preferência continua a mesma em `vtCfg.evoluirTier`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.103) em `chrome://extensions`; o AHK é o mesmo da 3.43.92.

## vtbox.js 3.43.102

- **Switch de evolução de Tier na tela do modo:** em **Modo → Função → Upar** e **Chefes + Upar** aparece **Evoluir de Tier automaticamente (Nv 100/200/400/600)**. Ligado, o bot evolui sozinho ao chegar ao nível máximo; desligado, fica no nível máximo até você evoluir manualmente. A mudança é salva na hora em `vtCfg` (`evoluirTier`), sem pausar nem recarregar, e é a mesma preferência de **Funções → Evoluir de Tier sozinho**.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.102) em `chrome://extensions`; o AHK é o mesmo da 3.43.92.

## vtbox.js 3.43.101

- **Teleporte entre regiões após evoluir de Tier:** a lista de mapas do jogo agora é por regiões com setas `.amu-seta.esq/.dir` (não tem mais `.amu-pags`). Depois de evoluir para T2 o personagem volta ao Nv 1 mas continua no mapa antigo (ex.: Santuário das Trevas, Região 4); a lista abria na Região 4 e `selecionarNaLista` não achava Clareira do Alvorecer, então o Upar ficava preso no mapa de Nv 98–100 caçando com Nv 1. Agora ele navega as setas até a região do mapa destino e teleporta.
- **Evolução de Tier destravada (Nv 100/200/400/600):** o Grimório aberto (`#grimTela`) cobre o jogo inteiro e não era fechado pelo bot; agora `fecharPopups` e `fecharJanelasPresas` fecham pelo `.gr-x` antes de qualquer menu. `evoluirTier` também fecha o Grimório, espera o Menu abrir (até 3,7 s) e tenta clicar em Evolução duas vezes, verificando a janela antes de desistir; antes ficava repetindo “a janela de Evolução não abriu” e o personagem passava minutos no nível máximo sem XP.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.101) em `chrome://extensions`; o AHK é o mesmo da 3.43.92.

## vtbox.js 3.43.99

- **Horário dos chefes só limita Chefes + Upar:** em Chefes globais, Mineração/Pescaria com chefes e Evento, o favorito vivo é sempre procurado mesmo fora das faixas configuradas; antes `chefeNaJanela` aplicava as faixas em todos os modos e o bot ficava em “aguardando um chefe favorito nascer” com o botão Entrar disponível.
- **Observador de CAPTCHA com proteção ao montar:** falha ao montar o painel agora fica registrada em `__obsErr` e no console, sem interromper o restante da extensão.
- **CAPTCHA resolvido não fica mais pausado pelo próprio Observador:** o clique físico que o Observador dá no botão do bot para pausá-lo durante o desafio era confundido com pausa do operador (`pausa_pelo_operador`) e o ensaio ficava parado mesmo após o jogo aceitar a resposta; agora, nos estados de CAPTCHA, desligar o bot não marca pausa do operador (só marca quando o estado é `rodando`). Depois de entrar na arena o Observador libera o bot e retoma sozinho.
- **Janela de Equipamento aberta não bloqueia mais a entrada no chefe:** se `#rivOverlay` ficar aberta por cima da lista (por exemplo, a venda perdeu o foco no meio), `procurarChefe` fecha pelo `.riv-x` antes de clicar “Entrar”; antes o clique batia no cabeçalho do Equipamento e o status ficava repetindo “chefe favorito no campo: entrando”.

- **Cliques físicos com painel lateral/DevTools ancorado à direita:** `paraTela` não soma mais meia sobra horizontal inexistente quando `innerWidth` é menor que `outerWidth` (painel lateral aberto), nem perde o deslocamento da barra do Chrome; antes o clique do AHK caía ~193 px à direita e ~95 px acima do alvo, e botões como o Menu do jogo não abriam.
- **Chefes globais volta a abrir a lista:** o bot só clica no botão “Abrir” do painel HUD de Chefes de Mundo quando ele está visível; com o painel recolhido, abre o Menu → Chefes (ou clica numa linha/`#wbxStage` do painel) para abrir o Combate ao Chefe, em vez de clicar para sempre no `#btnWorldBoss` oculto.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.99) em `chrome://extensions`; o AHK é o mesmo da 3.43.92.

## vtbox.js 3.43.96

- **Mapa-Múndi da Caçada preso não bloqueia mais o Upar:** `fecharJanelasPresas` agora fecha `#panelMapa` pelo botão “Voltar à cidade” (`#btnHuntBackCity`) quando ele fica aberto cobrindo o mapa; antes o Upar registrava “Teleporte · a lista de mapas não abriu” e ficava parado na Pescaria/Enseada.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.96) em `chrome://extensions`; o AHK é o mesmo da 3.43.92.

## vtbox.js 3.43.95

- **Pescaria destravada após “Caçada encerrada”:** quando o resultado da Caçada (`#btnHuntAgain` / `#panelHunt.hunt-solto`) está aberto, `pararOndasParaAtividade` fecha a janela pelo `.hs-x` (ou “Voltar ao mapa”) e considera a Caçada parada, em vez de clicar “Parar” da HUD compacta para sempre e ficar em “Confirmando que a Caçada parou”.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.95) em `chrome://extensions`; o AHK é o mesmo da 3.43.92.

## vtbox.js 3.43.94

- **Barra não é mais reorganizada para o preset errado ao iniciar:** aplicar um preset na aba Builds não sobrescreve mais a preferência global “Objetivo da barra” (fica **Automático**, seguindo o modo/build ativo). Antes, aplicar Build 2 na Pescaria deixava o objetivo salvo como `dg`, e no próximo F5 o Upar reorganizava a barra para DG durante a inicialização (podendo perder skills). A preferência global existente volta para `auto` ao atualizar esta versão.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.94) em `chrome://extensions`; o AHK é o mesmo da 3.43.92.

## vtbox.js 3.43.93

- **Conquistas pelo Menu sem erro:** corrigido `todos is not defined` em `resgatarConquistas` (Upar usava helper do Chefes); agora usa `Array.from(document.querySelectorAll('button.rtp-menu'))` e abre pelo botão `.rtp-conquistas`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.93); o AHK é o mesmo da 3.43.92.

## vtbox.js 3.43.92

- **Teclas pendentes preservadas até o AHK confirmar a liberação:** `teclaUp` só remove a tecla de `presas` após resposta 2xx; `liberarTeclas` só limpa depois do `L` confirmado, mantém as pendências em falha/timeout e o watchdog tenta de novo. No AHK, `L` só tira da lista a tecla cujo `SendInput` de soltura deu certo e um `K` com keyup falho registra a tecla para soltar depois.
- **Sem fallbacks diretos nas ações do jogo:** removidos `setVtBarra` (barra só pela HUD física), `VT_MP.auto`, `VT_MP.vaiPara`, `ARC_PESCA_MAPA.comeca/acao/para` (Pescaria inicia clicando no alvo do pesqueiro no canvas, lança/fisga/puxa/puxa por `.ph-acao` e para por `.ph-sair`), `ARC_PARTY.kick/invite/leave` (expulsar pelo Gerenciar grupo, convidar pelo Criar Grupo/Convite, sair por Sair do grupo), `ARC_RGP_ACHAR.abrir/fechar`, `ARC_SERVIDORES.abrir`, `ARC_PROF.abrir`, `ARC_CONQ.abrir`, `conq.fechar` e setter direto de input (preço do Valtor, coordenadas do mapa, anúncio da PT e CAPTCHA usam clique + teclado físico).
- **Servidor, profissões e anúncio de PT:** abertura pelo Menu → Servidor/Profissões via clique; seleção do mapa e recado do anúncio por seleção/teclado físicos.
- **`cliqueMundo` corrigido:** converte a coordenada de `vaiPara` (dados = interno × ks) para a câmera interna antes de projetar no canvas; antes o clique físico caía 1,3× longe do alvo.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.92) em `chrome://extensions` e reinicie o `arc-cliques.ahk` (mudou a soltura de teclas pendentes).

## arc-cliques.ahk (sem mudança no vtbox.js)

- **Campo de coordenada do mapa não concatena mais:** o comando `T` (digitar) agora limpa o campo focado com `End` + 12 `Backspace` físicos antes de `SendText`, em vez de `Ctrl+A` por `SendInput` (que não selecionava o texto nos inputs do jogo e fazia `114` + `50` virar `11504`, deixando o bot parado na entrada do mapa soltando buffs). Afeta também preço do Valtor, CAPTCHA e chat, que passam a substituir o conteúdo do campo.
- **Para atualizar:** reinicie o `arc-cliques.ahk` (ou o `Iniciar-Bot.bat`); não precisa recarregar a extensão.

## vtbox.js 3.43.91

- **Ajuste físico da barra com retentativa e espera do seletor:** cada remoção/atribuição confere o slot, tenta de novo uma vez se o seletor ou o menu de contexto não responder, e espera o seletor `.rcbp-ico` fechar antes de ir ao próximo slot; evita perder uma skill (ex.: Portas do Infinito) quando o clique seguinte caía no seletor ainda aberto.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.91) em `chrome://extensions`.

## vtbox.js 3.43.90

- **Barra na ordem real do jogo:** a HUD usa as teclas `[4,5,6,7,Q,E,Z,X]`, mas `ArcChar.vtBarraOf()` devolve os slots na ordem interna `[Q,E,4,5,6,7,Z,X]`. A conferência e o ajuste agora convertem entre as duas ordens; antes o buff podia ir para a tecla errada e o bot dizia “OK” numa barra fora do preset.
- **Clique direito sob o painel:** `menuContexto` usa a mesma liberação de cobertura do clique esquerdo (painel do bot/HUD da Caçada) por um instante; antes o botão direito na barra podia acertar o painel aberto.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.90) em `chrome://extensions`.

## vtbox.js 3.43.89

- **Ajuste físico da barra mais seguro:** antes de mexer na barra, fecha a janela de Equipamento/Inventário (`#rivOverlay`) pelo X físico, que podia cobrir os slots Z/X e fazer o clique cair no Cofre; se não houver X, libera o `pointer-events` do overlay por alguns segundos.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.89) em `chrome://extensions` (e reinicie o `arc-cliques.ahk` se ainda não reiniciou desde a 3.43.88).

## vtbox.js 3.43.88 — auditoria de ações, foco e ponte AHK

- **Teclas presas:** tecla segurada agora é solta ao pausar, perder o foco, trocar de aba, fechar/recarregar a página, no watchdog de foco e no encerramento do AutoHotkey. O `keyup` não é mais descartado sem foco; a ponte tem `liberarTeclas()` (comando `L` no AHK) que solta todas sem ativar janela.
- **Pausa temporária do humanizador:** não grava mais `ligado=false` em `cfg`; usa portão temporário em `canAct/enabled`. Uma parada manual (F8/botão) não é desfeita nem religada pelo timeout.
- **Limites de cura preservados:** o humanizador deixou de trocar os limites efetivos de HP/MP pelos aleatórios 58–76 / 40–62; usa exatamente os valores configurados pelo jogador.
- **Ponte AHK mais rígida:** `SendInput` é verificado (HTTP 200 só quando o Windows aceitou o evento); coordenadas fora da tela e comandos atrasados (timestamp > 600 ms) são recusados; `keyup` e liberação não dependem de foco; novo comando `T` digita texto com Ctrl+A + `SendText`; o AHK registra teclas seguradas e as solta no encerramento. Sem fallback sintético algum.
- **Ações do jogo centralizadas na ponte:** Automatico do jogo (F físico) em Dungeons, Perseguição, Aprendizado e baú de chefe; movimento no chão/clique no mundo via câmera (Perseguição, baú de chefe e mineração); Pescaria lança/fisga/puxa pelo botão `.ph-acao` e para por `.ph-sair` (iniciar no pesqueiro ainda usa `ARC_PESCA_MAPA.comeca`); barra de skills organizada por cliques físicos na HUD em vez de `setVtBarra` direto; coordenadas do mapa e preço no Valtor digitados por teclado físico; CAPTCHA respondido digitando no campo; chat de Grupo enviado pela janela de chat; Mochila/Equipamentos abertos e fechados por clique, Conquistas pelo Menu, Achar grupo por `.rgp-bt-achar`, servidor por Menu → Servidor, saída do grupo por `.rgp-bt-sair` + confirmação; fallback de teleporte não usa mais `ARC_PORTAL.irMapa()` direto.
- **Documentação:** Windows descrito como **entrada do Windows via AutoHotkey** (`SendInput`), sem prometer entrada física de hardware nem indetectabilidade.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.88) em `chrome://extensions` ou no Tampermonkey, reinicie o `arc-cliques.ahk` (novos comandos `T`/`L`) e dê F5 no jogo.

## vtbox.js 3.43.87

- **Pescador do preset de ouro (Build 2) mais enxuto:** o ouro da pescaria vem só do **Mestre das Águas** (6% por pescaria de 100 + 15×nível; peixe, Siri e Camarão são troféus sem valor de ouro). O plano agora compra **Paciência 5** (9 pts, −25% de espera → mais lançamentos/hora), **Linha Forte 5** (9 pts, faixa verde maior) e **Pesca Farta 2** (2 pts) = os **20 pts** exigidos pela árvore, e **Mestre das Águas** (5 pts) no Nv 40 = **25 pts** no Pescador (antes eram 41). **Isca Certeira** sai (o bot fisga em milissegundos) e **Faro de Raridade** continua fora (só troféu). Os 16 pontos liberados vão para Delver/Arcanista e para o T2.
- **Atenção:** o bot não remove pontos já gastos. Se a Build 2 já tiver Pescador cheio (41 pts), resete a árvore do Pescador manualmente no jogo e use **Builds → Usar esta build agora** para comprar os 25 pts otimizados.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.87) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Gasta pontos/ouro só ao clicar em “Usar esta build agora”.

## vtbox.js 3.43.86

- **Salvar a build de Pescaria/Dungeon não mexe mais no preset do Upar:** o preset global de pontos (Farm, DG, PvP) só é gravado quando o modo atual é Upar ou Chefes + Upar; nos demais modos a aba Builds salva apenas a build do modo. Antes, aplicar a Build 2 estando na Pescaria trocava o preset do Upar de Farm para DG.
- **Status e “Salvo agora” atualizam ao fim:** depois de “Usar esta build agora”, a aba Builds redesenha a configuração salva e o resultado final (pontos, ouro e barra).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.86) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.85

- **Prévia da aba Builds acompanha a escolha:** ao trocar “Build do jogo” ou “Preset de pontos”, a seção “Conferir o plano” passa a mostrar o mesmo plano (Build 2 → DG + Pescaria, Build 3 → PvP, Build 1 → Farm/World Boss) e a classe real do herói, sem precisar mexer no seletor de baixo.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.85) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.84

- **Classe correta no plano e na distribuição:** o campo do jogo usa `classe=mago`, que não é o nome interno `magico`; a aba Builds caía em Sacerdotisa e calculava o plano errado para o Mágico. Agora a classe é lida de `ArcChar.activeKey()` (com apelidos `mago → magico` e `ceifador → heroifoice`) tanto na conferência quanto na preparação da build.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.84) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro além do clique em “Usar esta build agora”.

## vtbox.js 3.43.83

- **Aba Builds mais simples e explicativa:** reorganizada em três partes numeradas — **Como o bot usa as builds** (explica Build 1/2/3 e que o bot não reseta árvore), **1 · Escolher build e preset** (seletores “Build do jogo” e “Preset de pontos”, com descrição do preset, opção de salvar no modo atual) e **2 · Conferir o plano** / **3 · Barra de skills**. O botão **Usar esta build agora** pausa, troca para a build escolhida, compra apenas os ranks pendentes do preset e depois reorganiza a barra na ordem calculada de maior DPS.
- **Preset de pontos no Modo:** rótulo “Preset de pontos automáticos”, textos explicativos e opções renomeadas (Build 1 Farm/Upar, Build 1 só habilidades, Build 2 DG + Pescaria focado em ouro, Build 3 PvP VIP).
- **Sem bloqueio por pontos antigos:** a preparação da Build 2 não recusa mais quando já existe ponto na outra profissão; o bot só compra o que falta do preset e mantém o que já está na árvore. O reset continua manual.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.83) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Gasta pontos/ouro só quando você clicar em “Usar esta build agora”; conferir o plano não gasta nada.

## vtbox.js 3.43.82

- **Fechar o Menu de Funções de verdade:** com o painel do menu aberto, o botão `button.rtp-menu` fica coberto pelo próprio painel e o clique físico não fechava nada (o menu ficava preso cobrindo o mapa e as janelas, causando “a lista de mapas não abriu” e “janela, tier ou build não confirmados”). Agora o bot clica no X do painel (`#rtpMenu .rml-x`) em `fecharJanelasPresas`, `abrirMundo`, `ligarCac` e `fecharJanelaEvolucao`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.82) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.81

- **Janela “Caçada encerrada” fechando sozinha:** o painel de resultado da Caçada passou a usar `#panelHunt.hunt-solto .hs-x`; o fechamento antigo (`#cupBox .cup-x` / `.up-city-close`) não achava mais o botão e a janela ficava aberta cobrindo a tela, inclusive durante a Pescaria. Corrigido no motor de Pescaria e no fecharCac.
- **Teste real do modo Pescaria:** na Enseada dos Pescadores o bot lança, fisga e puxa na faixa verde, troca de isca (1x/5x/10x) e recolhe os peixes para a mochila.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.81) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.80

- **Menu de Funções não fica mais preso:** ao religar a Caçada pelo Menu de Funções, o bot agora fecha o menu depois de clicar em Caçada; antes ele ficava aberto cobrindo o mapa e o bot registrava “a lista de mapas não abriu”, ficando preso no mesmo mapa. `abrirMundo` também fecha o Menu de Funções antes de abrir o mapa.
- **Confirmação de chefe com Caçada ligada:** o diálogo “Caçada automática está ligada → Pausar caçada e enfrentar” agora clica direto no `#cfmYes` quando o texto corresponde, sem depender da lista genérica de botões.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.80) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.79

- **Clique no Mapa do Mundo e no chefe de mapa:** o HUD lateral da Caçada (`#vtLatBox`, iframe fixo à esquerda) cobria os itens da lista de mapas (como Vilarejo Soterrado) e engolia o clique físico; o bot achava que o mapa/chefe “não liberou” e ficava preso no mesmo mapa com XP reduzido. A ponte AHK agora detecta quando o alvo está coberto por esse HUD (ou pelo painel do bot) e libera o `pointer-events` por um instante para o clique atravessar.
- **Troca de mapa após passar do nível:** com o clique funcionando, o bot abre o Chefe, encontra o botão “Enfrentar” habilitado (Nekropos em Vilarejo Soterrado) e segue a progressão para Enseada de Kazan → Ermo Rachado.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.79) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.78

- **Saída garantida da Praça:** o fallback de farm agora usa primeiro `ARC_PORTAL.irMapa()` do próprio jogo (sem depender da janela do mapa/cliques) e, se falhar, o fluxo normal; além disso o laço do Upar tenta sair da cidade a cada 15 s antes de rodar as tarefas. Corrige o caso em que a rotina retornava cedo e o bot ficava em “caçando em Praça” sem farmar.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.78) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.77

- **Rede de segurança contra ficar na Praça:** se `rotinaCampo` retornar mas o personagem continuar na cidade, o bot força a saída para o mapa acessível mais alto a cada 20 s. Evita qualquer retorno antecipado deixar o farm parado na Praça.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.77) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.76

- **Fallback também quando o alvo está bloqueado por outro motivo:** se o mapa do nível está inacessível e o motivo não é “chefe” (ou `mapaAlvo` retorna vazio), o bot agora procura o mapa acessível mais alto e teleporta, em vez de retornar cedo e continuar na Praça.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.76) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.75

- **Manutenção ocupada segura o laço do Upar:** com `comprando=true` (vendas, ovos ou Caçada em andamento), `manutencao()` agora retorna `true` em vez de `false`; antes o Upar começava tarefas e teleportes no meio da venda e abortava com “Teleporte · Modo pausado”.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.75) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.74

- **Fallback de farm mais seguro:** quando o chefe do mapa seguinte não libera (ou já consta feito), o bot procura o mapa acessível mais alto abaixo do alvo e teleporta para lá; também dispara o fallback se o mapa anterior também estiver trancado, em vez de condicionar só a `acesso(ant)?.ok !== false`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.74) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.73

- **Não fica mais parado na Praça quando o chefe de progressão “ainda não liberou”:** se o mapa seguinte exige o chefe do mapa anterior e o jogo recusa a entrada, o bot agora vai farmar no mapa anterior acessível em vez de ficar na Praça repetindo a tentativa de chefe a cada minuto (era isso que travava XP, pontos e Modo Combate).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.73) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.72

- **Correção do teleporte a partir da Praça:** a checagem `campoUp() !== m` foi trocada por `m && campoUp() !== m`; antes a condição `undefined === undefined` continuava retornando cedo em `rotinaCampo` e o bot ficava andando/clicando na Praça (até abrindo NPCs como o Cubo de Síntese) sem ir para o mapa de caça. Agora escolhe o mapa do nível e teleporta.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.72) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.71

- **Sai da Praça para o mapa de caça:** corrigido `rotinaCampo` retornando cedo quando `campoUp()` era `undefined` na Praça; o bot ficava “caçando em Praça” sem teleportar, sem subir XP, sem modo combate e sem distribuir pontos (dependem do laço de campo).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.71) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.70

- **Sem ficar preso em spot ruim:** quando o spot não dá XP ou todos estão ocupados (ou a lista de jogadores não chega), o bot troca para o próximo/menos disputado em vez de devolver “nenhum livre” e congelar no mesmo ponto. Também zera o bloqueio de reenvio ao trocar de spot.
- **Modo Combate a partir do Nv 50 em qualquer mapa:** removida a exigência de o nível estar na faixa do mapa; com 50+ o bot liga o Modo Combate no campo mesmo farmando mapa de nível menor (ex.: Nv 53 no Bambuzal).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.70) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.69

- **Sem rajada de skills na entrada do mapa:** ao chegar num mapa de farm, o bot espera até 8 s (tempo do spot) antes de soltar habilidades. Antes ele disparava todas as skills na entrada, sem alvo, deixando-as em recarga antes de chegar ao spot.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.69) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.68

- **“Próximo mapa liberado” mais robusto:** além do texto, o bot reconhece o botão fixo `#cfmNo` do modal do jogo (Agora não) e variações de texto (`mapa liberado`, com ou sem acento). Funciona em qualquer mapa/tier e em qualquer modo, enquanto o bot estiver ligado e a aba do jogo em foco.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.68) no Tampermonkey ou em `chrome://extensions`. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.67

- **Aviso “Próximo mapa liberado” fecha sozinho:** o modal do jogo (`Ir agora` / `Agora não`) ficava por cima do mapa e impedia o clique/deslocamento até o spot, deixando o personagem parado soltando skills. O bot clica em **Agora não** e segue o próprio mapa.
- **Spot sem lista de jogadores:** quando o jogo não envia a lista de outros jogadores (ou o mapa está vazio), o bot agora vai para o melhor spot mesmo assim, em vez de ficar parado na entrada; quando a lista chega, volta a evitar spots disputados.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.67) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.66

- **Skills paradas na Praça ou no baú:** o bot não solta mais habilidades na cidade (Praça, onde o Automático fica desligado de propósito) nem enquanto está indo pegar o baú de um chefe de mapa morto. As skills continuam saindo normalmente no campo e nas lutas.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.66) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.65

- **Janela de Equipamento/Mochila fecha ao terminar:** o bot usava cliques nos `✕` das duas janelas sem esperar a animação/redesenho e, se a janela já estivesse aberta de outra rotina, não fechava mais. Agora usa `ARC_RIV.abrir()` para abrir e `ARC_RIV.fechar()` para fechar de verdade (com fechamento pelos `✕` um a um como reserva) depois de “Equipar os melhores”. Sem clique sintético.
- **Baú do chefe de mapa (próximo mapa):** depois de matar o chefe de mapa, o bot volta a andar até o baú que cai no ponto do chefe para ser teleportado à cidade, em Upar e Chefes + Upar. Antes o minimapa podia deixar de mostrar “Chefe —” logo após a morte e o bot limpava o ponto do baú antes de chegar, ficando parado; agora há uma janela de 15 s para concluir o caminho e pegar o baú.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.65) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.64

- **Zero clique sintético de fallback:** removido o último fallback `isTrusted=false` da ponte AHK. Agora clique/tecla só saem como evento físico confiável; se o AHK recusar, falhar ou o jogo perder o foco, a ação é simplesmente pulada (sem `el.click()`/evento sintético e sem `real:0` no log do jogo). A única exceção é o link de download do próprio painel, que não tem rótulo e não entra no `acoes_log`.
- **Auditoria dos demais pontos:** aplicar modo pendente, retomar após CAPTCHA e atalho coberto pela janela de chefe também passam a usar clique físico; com o jogo em foco ou AHK online não há mais clique sintético no fluxo normal.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.64) no Tampermonkey ou em `chrome://extensions`, dê F5 no jogo e mantenha a aba do jogo em foco. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.63

- **Auditoria de cliques sintéticos (`real:0`):** além do fallback em segundo plano da 3.43.62, os pontos restantes que ainda podiam gerar clique com `isTrusted=false` passam a usar clique físico quando o jogo está em foco: aplicar modo pendente, retomar o bot após CAPTCHA e atalhos cobertos pela janela de chefe. Com o AHK online, o uso normal não gera mais clique sintético.
- **Caçada sem cliques repetidos:** se a Caçada está rodando em janela flutuante/recolhida (`#panelHunt` com `.char-arena/.boss-hud/.fish-hud`), o bot reconhece que ela está ativa e não fica clicando em Caçada de novo a cada tentativa ("Você já está numa caçada").
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.63) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.62

- **Sem cliques sintéticos em segundo plano (`real:0`):** o jogo registra cada clique no log de ações com `real: 1` (evento confiável) ou `real: 0` (`isTrusted=false`). Desde a 3.43.60, ao sair da aba do jogo, o bot continuava clicando pelo fallback sintético e enchia o log de `real: 0`; isso é uma assinatura forte de automação. Agora, sem a aba do jogo visível e focada, a ponte não clica nem tecla nada (nem sintético) e espera o foco voltar para mandar evento físico confiável.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.62) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Mantenha a aba do jogo em foco enquanto o bot roda. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.61

- **Caçada retomada em Chefes + Upar:** quando o jogo mostra "Você caiu!" (botão **Caçar de novo**) no modo Chefes + Upar, o bot agora clica e retoma a Caçada; antes só Upar, Chefes globais e Chefes de mapa faziam isso e o painel ficava em "Caçada encerrada". A mesma retomada vale para Chefes + Mineração, Chefes + Pescaria e Chefes + Dungeon. Se a Caçada estiver parada (ex.: depois de F5), Chefes + Upar também inicia a Caçada sozinho quando a opção Caçada está ligada, abrindo o Menu de Funções quando o botão Caçada está recolhido.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.61) no Tampermonkey ou em `chrome://extensions` e dê F5 no jogo. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.60

- **Cliques e teclas só na tela do jogo:** com o bot ligado em outra aba ou janela, o AHK continuava mandando cliques e atalhos de skills (4, 5, 6, 7, Q, E, Z, X) para a tela errada, digitando lixo no terminal/navegador e mudando opções sem querer. Agora a ponte confere se a aba do jogo está visível e focada; sem foco, usa o fallback sintético (ou não envia) e o AHK também se recusa a clicar/digitar se a janela do jogo não estiver ativa.
- **Função pendente visível no painel:** quando a Função escolhida na lista é diferente do modo salvo (ex.: lista em Chefes + Mineração e barra lateral em Chefes + Upar), o painel avisa "Selecionado: … — clique em Aplicar modo e recarregar" e destaca o botão Aplicar.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versão 3.43.60) no Tampermonkey ou em `chrome://extensions`, e reinicie `arc-cliques.ahk` para aplicar a verificação de janela ativa. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.59

- **Clique físico através do painel:** quando o painel cobre um botão do jogo (ex.: **Mundo** no mapa com o layout largo), o clique do bot atravessa o painel por um instante em vez de acertar o próprio painel; corrige o erro recorrente `Teleporte · a lista de mapas não abriu`.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.59) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`.

## vtbox.js 3.43.58

- **Minimizado com um único ícone:** no Bot Completo, o modo minimizado escondia só parte do painel e deixava o logo antigo aparecer junto do orb; agora aparece só o ícone/orb unificado, e clicar nele restaura o painel sem acionar funções.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.58) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`.

## vtbox.js 3.43.57

- **Correção efetiva do minimizar:** o listener de restaurar do cabeçalho ignorava o clique no botão minimizar (antes o mesmo clique ligava e desligava o modo minimizado na hora).
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.57) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`.

## vtbox.js 3.43.56

- **Minimizar com o bot ligado:** o clique no botão de minimizar não é mais desfeito pelo clique de restaurar do cabeçalho; o painel minimiza para o ícone normalmente.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.56) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.55

- **Switch menor e layout simétrico:** o interruptor vertical ficou 20×36 (bolinha 14px) e os espaçamentos/raios/paddings da lateral, cartões, abas e área de trabalho foram equalizados.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.55) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.54

- **Título ARCBOT SUPREME + switch vertical:** o painel passou a se chamar **ARCBOT SUPREME**; o interruptor de ligar/desligar ficou vertical, ao lado do título sem sobrepor, com o símbolo de power (⏻) desenhado na bolinha, que desce e fica verde quando ligado.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.54) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.53

- **Switch ligado/desligado sem texto:** o botão de ligar do painel agora é só um interruptor verde/cinza (knob deslizante), sem a palavra LIGADO/DESLIGADO.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.53) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.52

- **Correção de largura no Bot Completo:** o estilo do painel unificado era inserido depois e prendia a largura em 406px; os ajustes de largura/lateral/área de leitura agora vencem com prioridade.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.52) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.51

- **Layout largo também no Bot Completo:** as regras rc-ui do painel unificado prendiam a largura em 406px; agora valem 920px com lateral de 236px e leitura confortável (fontes/espaçamentos maiores). Minimizado mantém o ícone/orb único.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.51) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.50

- **Painel mais legível:** largura maior (até 920px), lateral de 236px, fontes/espaçamentos maiores, inputs/selects/botões mais altos, linhas e textos sem cortes e área de páginas com mais altura (até 66vh). Minimizado agora mostra **só o ícone** (clique no ícone restaura o painel), como antes.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.50) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.49

- **Layout profissional do painel:** novo shell com barra lateral fixa (marca, estado agora, cartões da sessão e navegação vertical), área de trabalho com topo (seção atual + status), cartões de sessão 2×2, abas com indicador dourado, log em cartão escuro, botões/inputs/selects e scrollbar redesenhados. Em telas estreitas vira topo empilhado; minimizado mostra só a barra de marca. Todos os ids/funções preservados.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.49) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.48

- **Build 2 por Tier (Pescador sempre focado em ouro):** no **T1**, Pescador para ouro (~41 pts: Paciência, Isca Certeira, Pesca Farta, Mestre das Águas, Linha Forte) + **Delver + Arcanista**, **sem Joalheiro**. Do **T2 em diante**: Pescador + **Joalheiro 50** + Delver + Arcanista. **Faro de Raridade** saiu da Build 2 (Siri/Camarão são troféu, não dão ouro).
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.48) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds do T1/T3/T4, tiers, pontos de atributo ou no AHK/Linux.

## vtbox.js 3.43.47

- **Build 2: Pescador primeiro, depois Joalheiro.** A Build 2 (DG/Pescaria para ouro) sobe **Pescador 50** primeiro (Paciência, Isca Certeira, Linha Forte, Pesca Farta, Faro de Raridade e Mestre das Águas) e só então Joalheiro; no T1 (99 pontos) Pescador fecha em 50 e Joalheiro fica em ~47–49, sem Delver; do T2 em diante ambos fecham em 50 e entram Delver e Arcanista.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.47) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds do T1/T3/T4, tiers, pontos de atributo ou no AHK/Linux.

## vtbox.js 3.43.46

- **Novo layout do painel:** o painel deixou de ser um cartão estreito e passou a usar navegação lateral (abas em coluna), conteúdo em duas colunas, cartões e barra de estado redesenhados, paleta neutra escura com dourado para ações e verde para "ligado". Em telas estreitas (<560px) as abas viram barra horizontal no topo e o conteúdo ocupa uma coluna. Nenhum identificador ou função do painel mudou; Modo, Builds, CAPTCHA e demais abas continuam nos mesmos controles.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.46) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.45

- **Build 2 (DG/Pescaria para ouro): Joalheiro + Pescador primeiro:** a Build 2 passa a subir **as duas profissões** antes de Delver/Arcanista — Joalheiro (Pechincha reduz custos) e Pescador (Mestre das Águas rende ouro na pesca). No T1 (99 pontos) Joalheiro fecha em 50 e Pescador fica em ~47–49, sem Delver; do T2 em diante ambos fecham em 50 e entram Delver e Arcanista. O antigo bloqueio “Pescador já iniciado suspende Joalheiro” foi removido.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.45) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds do T1/T3/T4, tiers, pontos de atributo ou no AHK/Linux.

## vtbox.js 3.43.44

- **Builds T1–T4 (Farm, World Boss, DG e PvP) e barra de skills:** o planejador agora cobre os quatro Tiers (níveis 100/200/400/600), inclui as técnicas e passivas T4 das seis classes e valida 72 planos (6 classes × 4 Tiers × 3 builds). No T3 a rota de Build 1 foi estendida até 400 e o T4 foi gerado (Build 1: Mestre do Up/Arcanista; Build 2: profissão/Delver/Arcanista; Build 3: Gladiador/Arcanista); o otimizador de ranks de ataque acompanha o teto de cada Tier.
- **Barra pensada para DPS:** a ordem é prioridade de uso (o bot dispara pela ordem da barra). Buff/reforço sempre em 1º; Farm: área primeiro e depois alvo único; World Boss: dano puro em ordem de DPS; DG: no máximo 2 habilidades de área e o restante alvo único, priorizando o chefe; PvP: controle/PvP primeiro. O painel Builds mostra a ordem numerada e ganhou **Objetivo**, **Ajustar a barra automaticamente**, **Conferir ao ligar o bot** e o botão **Conferir barra de skills**, que lê a barra real, mostra a ordem recomendada com os atalhos (`4:… · 5:…`) e, com o ajuste automático ligado, aplica pelo próprio jogo (`ArcChar.setVtBarra`). A conferência roda uma vez por ativação do bot (não fica checando a cada ciclo).
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.44) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. As preferências de barra ficam salvas no navegador; o AHK/Linux não mudam.

## vtbox.js 3.43.43

- **Atraso das skills compensado:** o teto interno do sorteio depois do fim da recarga foi ajustado para **0,5–1,0 s** para compensar a checagem a cada 100 ms e o intervalo entre teclas; do fim da recarga até a tecla física, o tempo observado fica dentro de **0,5–1,2 s**.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.43) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.42

- **Skills no campo voltam a respeitar o tempo da recarga:** o vigia rápido de 100 ms do Upar pulava as habilidades sempre que `#rhbOverlay`, `#lvmOv` ou `#rmpOverlay` existiam no DOM (mesmo ocultos); com isso as skills no campo só saíam no laço de 300 ms do Upar, somando atraso de até ~0,3 s por tecla e parecendo muito depois do fim da recarga. Agora ele só pula quando a janela está de fato visível. As skills também voltam a sair estritamente com o atraso adaptativo de **0,5–1,2 s** depois do fim da recarga (removido o bônus extra de 10% que esticava para até 2,4 s), mantendo o intervalo de 80–200 ms entre teclas.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.42) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.41

- **Recarregar a página na arena não desliga mais o bot:** ao apertar F5 dentro da luta/arena, o bot ainda não tinha lido a build ativa e pausava com **“Troque para Build N antes de continuar.”**, ficando desligado. Agora, quando a build ainda é desconhecida e o personagem já está em encontro/arena, o bot segue jogando com a build atual; fora da arena ele continua confirmando a build normalmente. Se a build lida for diferente da configurada na arena, mantém o aviso de troca.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.41) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.40

- **Mercador de Skins (roleta) fecha sozinho:** a janela **“Mercador de Skins · Roleta”** (`#rskBox`) aparece de vez em quando por cima do jogo e o bot ficava travado porque não a fechava. Agora, em qualquer modo, o bot clica no **✕** dela assim que aparece (e tenta de novo se a roleta ainda estiver girando, quando o jogo ignora o fechar). Registra “Fechei o Mercador de Skins” no log ao fechar.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.40) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.39

- **CAPTCHA: bot volta a ligar depois de resolver:** o observador de CAPTCHA automático pausava o bot ao detectar o desafio e tentava religar com um clique físico único no botão LIGADO; se esse clique fosse perdido (janela sem foco/transição de arena), o bot ficava desligado após o CAPTCHA. Agora ele confere o estado do botão e, se o clique físico não ligar em 0,9 s, usa o clique direto no botão.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.39) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.38

- **Horários dos chefes aceitam digitação simples:** os campos de hora das faixas e do horário por chefe viraram texto com leitura flexível: `2` → `02:00`, `5` → `05:00`, `0230` → `02:30`, `11h45` → `11:45`, `20:30` → `20:30`. Antes o campo nativo podia ficar em `02:--` (sem os minutos), o valor chegava vazio ao bot e a faixa era recusada como incompleta.
- **LIGADO/Play com alteração pendente agora inicia o bot:** ao clicar em ligar com um modo ou horário ainda não aplicado, o bot aplica a configuração, recarrega e **retoma ligado** sozinho (antes ficava desligado após o recarregamento, pedindo outro clique). Se a configuração pendente for inválida, o erro aparece também no log além da mensagem do painel, em vez de o bot ficar desligado sem explicação.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.38) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.37

- **Chefes + Upar · horário por nome de chefe agora é exclusivo:** se houver pelo menos um chefe na lista **Horário por nome do chefe**, o bot procura **só os chefes assinalados**, cada um dentro das suas faixas. Na faixa dele, só entra nos assinalados que estão na hora; fora de todas as faixas, só farma e não abre a lista de chefes. Favoritos não assinalados ficam de fora e as faixas gerais não são usadas enquanto a lista por chefe existir. Sem horário por chefe, as faixas gerais continuam valendo (vazio = dia todo).
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.37) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.36

- **Chefes + Upar: várias faixas de horário:** em **Modo → Função → Chefes + Upar**, o horário dos chefes agora aceita **várias faixas por dia** (adicionar/remover linhas), cada uma aceitando virar a meia-noite; sem faixas, vale o dia todo. Configurações antigas (início/fim simples) continuam valendo e são lidas como uma faixa.
- **Chefes + Upar: horário por nome de chefe:** nova lista **Horário por nome do chefe** com o nome do chefe + faixa. O chefe com horário próprio só é procurado dentro das faixas dele (mesmo fora da janela geral); os demais seguem a janela geral. Várias linhas com o mesmo chefe viram várias faixas (nome comparado sem acento, caixa ou ★). A lista de chefes só abre se existir alguma janela aberta (geral ou de chefe específico). Vale também na Rotina executando Chefes + Upar.
- **Correção do modo que voltava para Upar/recarregava em loop:** ao escolher um modo ou horário pendente e clicar em **LIGADO/Play**, o bot pausava e clicava em **Aplicar modo e recarregar** por clique físico (AHK); se o botão estivesse fora da área visível do painel ou o AHK falhasse, a configuração não era salva e cada F5/LIGADO repetia o ciclo, voltando ao modo salvo. Agora o Aplicar pendente usa o clique direto no botão (sem depender do AHK/posição) e confere também as novas faixas/horários por chefe antes de considerar pendente.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.36) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.35

- **Evolução de Tier sozinha (T2, T3 e T4):** o jogo para de dar XP quando o herói chega ao nível máximo do Tier (T1 Nv 100, T2 Nv 200, T3 Nv 400, T4 Nv 600) e a evolução só acontece no **Menu → Evolução → Evoluir → confirmar** — o bot não fazia isso e ficava caçando com 0 XP. Agora, ao atingir o nível máximo, o bot abre o menu, entra em **Evolução**, confere se o botão **Evoluir** está liberado (requisitos concluídos) e confirma a evolução sozinho; a página recarrega, o herói volta ao Nv 1 no Tier seguinte e o bot retoma o farm (refazendo a build configurada). Se faltar algum requisito (ex.: **Mapas da Caçada 6/10**, **Relíquias 0/2** para o T3), registra os pendentes no log e tenta de novo a cada minuto. Funciona nos modos de campo (Upar, Chefes + Upar, Chefes, Chefe de mapa e Farm de poções) e fica de fora de Evento, Dungeon, Pescaria, Mineração, Pepita, Sobrevivência e chefes de coleta/mistura.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.35) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Em **Funções** há a chave nova **Evoluir de Tier sozinho** (ligada por padrão). A evolução em si é do jogo e zera nível (volta ao 1), atributos, habilidades, maestrias e builds ao subir de Tier — itens e atributos dos itens ficam; o bot refaz a Build configurada em Modo depois do recarregamento. Sem custo em ouro pelos testes feitos nesta versão; o AHK/Linux não mudam.

## vtbox.js 3.43.34

- **Cooldown mapeado por atalho + atraso adaptativo:** antes havia um intervalo global fixo de 0,7–1,2 s entre qualquer skill, e uma skill podia sair exatamente no instante em que a recarga acabava (quando a janela já estava livre). Agora o bot acompanha o estado `rcb-recarga` de cada botão da barra — inclusive skills usadas pelo Automático do jogo (F) — e, quando a recarga daquele atalho termina, espera um atraso sorteado de **0,5–1,2 s** (com **10%** de chance de somar mais 0,4–1,2 s) antes de teclá-lo de novo. Entre duas teclas quaisquer há um intervalo mínimo aleatório de **80–200 ms**, então duas skills prontas ao mesmo tempo saem em sequência (como um combo humano), nunca no mesmo milissegundo. Skill que não mostra recarga (ou tecla recusada) também espera o atraso a partir da tecla.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.34) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos ou ouro; o AHK/Linux não mudam.

## vtbox.js 3.43.33

- **Skills e buffs em todos os modos, por tecla física:** o Bot Completo agora usa **todos os atalhos da barra que tenham skill alocada** (ordem da barra), e não só a lista de buffs/skills de Ajustes, disparando a **tecla física** do atalho (`VTAHK.tecla` → AHK `K|vk`, `isTrusted: true` como teclado real); o clique no botão da barra fica só como reserva quando o rótulo não é uma tecla conhecida ou o AHK falha. Antes as skills eram acionadas por clique no botão.
- **Upar e Chefes + Upar no campo:** durante o farm, as skills/buffs ficam com o bot (uma a cada 0,7–1,2 s, pulando as em recarga) e o Automático do jogo (F) continua ligado; as poções seguem com o Automático. O **Evento** também passa a usar as skills/buffs da barra pelo bot (poções, cartas, vendas, ovos e pontos continuam sem ação do bot).
- **Tempo de tecla aleatório:** `arc-cliques.ahk` e `arc-cliques-linux.py` agora seguram a tecla por um tempo sorteado entre **35 e 95 ms** (antes 18 ms fixos), mais parecido com um toque humano.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.33) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Para o tempo de tecla novo, substitua também `arc-hardening/arc-cliques.ahk` (Windows) e reinicie o AutoHotkey, ou `arc-hardening/arc-cliques-linux.py` (Linux) e reinicie o serviço. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.32

- **Dungeon: fim das chaves:** quando as chaves do dia acabam, a carta da Dungeon troca **Entrar** por **Sem chaves**; o bot entendia isso como "dungeon bloqueada" e terminava com a mensagem errada. Agora reconhece **Sem chaves** (ou 0 chaves restantes) e termina com **"Acabaram as chaves de hoje."**, como descrito no README.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.32) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.31

- **Dungeon: poção de vida 10% mais cedo no chefe (Bot Completo):** o limiar extra de +10% ao enfrentar o chefe só valia no bot avulso; no Bot Completo a poção esperava o limite normal (65%) e o chefe da Fornalha tirava o resto da vida entre uma poção e outra. Agora o limiar do chefe vale também no Bot Completo (limitado a 95%), usando as mesmas poções e os mesmos intervalos de 0,7–1,2 s.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.31) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.30

- **Compra de poções no Magnus falhava com "não achei o Magnus em Serviços":** o bot abria o menu e clicava em Serviços depois de um tempo fixo (450 ms) e procurava a linha do Magnus com outro tempo fixo (700 ms). Se o menu ainda estava animando, o clique caía no lugar errado e a compra não acontecia — na Dungeon ficava sem poções de vida e morria nas ondas e no chefe. Agora espera o item Serviços e a linha do Magnus ficarem visíveis de verdade (até ~1,2 s e ~2,4 s). Encontrado ao vivo na Fornalha com "Comprar poções no Magnus" ligado.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.30) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.29

- **Build 2/3 vazia copia a build atual:** na confirmação **"Build vazia — Começar do zero ou copiar a atual?"**, o bot escolhia **Começar do zero**: na Dungeon (que usa a Build 2) o personagem ficava sem habilidades e morria nas ondas e no chefe. Agora escolhe **Copiar a Build atual** (ex.: Build 1 de combate); se a cópia não estiver disponível, volta a **Começar do zero**. Encontrado ao vivo na Fornalha de Brasgor.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.29) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em tiers, pontos ou ouro.

## vtbox.js 3.43.28

- **Dungeon: setas iam para o mapa antigo.** Ao entrar na Dungeon, o iframe do campo (`#vtCampo`, mapa da mina/campo anterior) continua na página, sobreposto pelo iframe da Dungeon. `focarFrameJogo` (ponte AHK) focava `#vtCampo` primeiro: o teclado físico ia para o mapa antigo e o herói **não andava** na Dungeon — o bot ficava em "indo: alavanca A1" até pausar por 150 s sem progresso. Agora o iframe visível com `VT_MAPA.dungeon` tem prioridade no foco; o resto (campo, mina, Upar) continua igual.
- **Dungeon: entrada com confirmação e Destravar.** Na entrada, se o jogo pedir confirmação ("Entrar na Fornalha…?"), o bot confirma em **Ir** em vez de esperar 20 s e tentar de novo. E o relógio de "parado" do `andaAte` agora só reinicia com deslocamento real (3 px): antes, ficar a menos de 26 px do alvo sem conseguir chegar aos 10 px (parede/obstáculo) zerava o relógio e o **Destravar** nunca era clicado.
- **Testes de Dungeon:** `dungeon-tumba` (41/41), `dungeon-galeria` (7/7) e `dg-modelo` (13/13) voltaram a passar (VTAHK de teste e chamadas `await` nas funções assíncronas).
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.28) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.27

- **Diálogo pendente travava a coleta ("preparando Caçada para a coleta"):** qualquer confirmação aberta na tela (ex.: "Ir para Praça?") fazia `pararOndasParaAtividade` retornar `false` para sempre, e Minerar (pepita)/Mineração pausavam com `Sem resposta em preparando Caçada para a coleta`. Agora, se o diálogo não é o de parar a Caçada, o bot clica em **Cancelar** e libera a coleta no tique seguinte; o de parar a Caçada continua sendo confirmado em **Ir**.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.27) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.26

- **Minerar (pepita)/Mineração travados em "preparando Caçada para a coleta":** o painel da Caçada fechado continua no DOM com o botão **Parar caçada** escondido; `lerCac()` contava esse botão oculto como Caçada ativa e `prepararColeta` reabria o painel para sempre até pausar com `Sem resposta em preparando Caçada para a coleta`. Agora só painéis visíveis contam; com a Caçada fechada, a coleta é liberada na hora. (Encontrado ao vivo na 3.43.25, que passou a parar a Caçada no Minerar (pepita).)
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.26) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.25

- **Minerar (pepita) e a Caçada:** com **Manter a Caçada ligada** marcado (opção que vem do Upar/Chefes), o bot iniciava/retomava a Caçada (ex.: em Vales Primaveris) enquanto minerava no salão da mina. Depois de uma troca de servidor, o jogo passou a responder **"Você precisa de uma picareta: fale com o Grumbar, na Praça."** a cada clique no Ferro, mesmo com a Picareta de Ferro na ficha, e o bot ficava em "sem XP · aguardando as jazidas renascerem" até pausar. Além disso, ao tentar parar a Caçada pelo salão, só encontrava o botão compacto **Parar** (`.vlb-parar`) na Pescaria e pausava em `Sem resposta em preparando Caçada para a coleta`. Agora o Minerar (pepita) para a Caçada antes de minerar, usa o botão compacto Parar em qualquer atividade e não religa a Caçada durante a coleta; a preferência salva continua valendo em Mineração, Chefes + Mineração e Upar.
- **Pepita creditada na troca de servidor:** o ouro é o mesmo da conta entre servidores; a última leitura da carteira é mantida na troca do Minerar (pepita), então uma pepita creditada enquanto o HUD ainda está carregando não se perde mais na contagem.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.25) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.24

- **Build vazia (Build 2/3) na troca de build:** ao ativar uma Build 2/3 ainda vazia, o jogo pergunta **"Build vazia — Começar do zero ou copiar a atual?"** antes de trocar. O bot não respondia esse aviso e pausava com `Sem resposta em preparando build. Confira o jogo.` em Pescaria, Mineração, Minerar (pepita) e Dungeon. Agora ele escolhe **Começar do zero** (o mesmo critério da preparação de build já existente) e conclui a troca. Encontrado ao vivo no Minerar (pepita) com a Build 2 vazia.
- **Testes do Bot de Chefes:** o harness de `bot-chefes-farm.test.cjs` agora fornece o `VTAHK` de teste; o arquivo passa inteiro (49/49, antes 16/32) e ganhou o caso da Build vazia.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.24) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds já montadas, tiers, pontos ou ouro.

## vtbox.js 3.43.23

- **Minerar (pepita) — contagem de pepitas:** antes uma pepita registrada bloqueava qualquer outra por 10 s e um único crédito na carteira só era aceito se fosse exatamente 8, 11, 14 ou 25 mil; dois prêmios próximos (ou somados no mesmo crédito, ex.: 33.000 = 25.000 + 8.000) podiam passar batido e o bot ia além do limite diário. Agora cada pepita conta, inclusive quando o crédito soma duas ou três e quando chegam em sequência; no fallback pelo chat, cada valor da mensagem conta. Outros ganhos de ouro e o conserto continuam fora da conta.
- **Minerar (pepita) — menos tempo parado após troca de servidor:** a ficha de profissão é do personagem, não do servidor. O bot deixa de reabrir **Profissões** só porque trocou de servidor (inclusive quando a troca estava indisponível) e volta a mirar o Ferro da tela nova cerca de 2 s mais cedo; XP e durabilidade continuam sendo medidos a partir da última ficha real e a releitura de 30 s segue valendo.
- **Testes de Mineração/Pescaria:** os testes de `mineracao-ouro`, `mineracao-interface`, `mina-percurso`, `conserto-osric`, `chefes-mineracao`, `chefes-mineracao-janelas` e `pesca` agora definem o `VTAHK` de teste (como `farm-janelas`/`unificado` já faziam) e voltam a passar; novos testes cobrem a contagem de pepitas e a ficha após troca.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.23) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos ou ouro; o OCR local não muda.

## vtbox.js 3.43.22

- **CAPTCHA pausava o próprio observador:** ao detectar o desafio, o observador desliga o bot com um clique físico no botão de ligar; esse clique era lido como clique do operador (`pausa_pelo_operador`), o ensaio congelava em "Pausado pelo operador" e o OCR só era usado se alguém clicasse **Retomar**. Agora o clique que o próprio observador dá no botão não conta como pausa do operador; cliques manuais no botão (e F8) continuam pausando o ensaio como antes. `definirPausa` também não registra retomada quando o ensaio já não estava pausado.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.22) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions` (mantenha o modo do desenvolvedor ligado). Sem mudanças em builds, tiers, pontos ou ouro; o OCR local não precisa de nova alteração além do `captcha_solver.py` da 3.43.21.

## vtbox.js 3.43.21

- **CAPTCHA não resolvido na extensão:** o OCR respondia **403 `unauthorized`** a todo `/solve` enviado pela ponte da extensão, porque o service worker manda `Origin: chrome-extension://<id>` e o servidor local só aceitava `https://arcmmo.com` e `https://www.arcmmo.com`. O painel mostrava "OCR local pronto, sem chave", mas cada leitura caía em `erro_no_servico_ocr` e o bot pausava no CAPTCHA. `audit/captcha_solver.py` agora aceita também a origem `chrome-extension://<32 letras>`; pedidos de outras origens continuam recusados.
- **Mapa do Mundo — ficha "Você está aqui":** ao abrir o Mapa do Mundo, o jogo mostra a ficha do mapa atual (`#amuFicha`) como uma camada de tela cheia por cima da lista de mapas; o clique no item de destino caía nessa camada e o mapa continuava em "Você está aqui". O bot agora fecha a ficha (`.amf-x`) antes de escolher o mapa na lista. Antes ele repetia `indo para <mapa> ×N` sem sair da Praça.
- **Para atualizar:** substitua `audit/captcha_solver.py` na cópia em uso (ex.: `audit/` do seu BOT) e reinicie o OCR local (feche o processo antigo e rode `iniciar_ocr.py`/`Iniciar-OCR.bat`); a correção só vale no processo novo. Atualize `arc-hardening/vtbox.js` (versão 3.43.21) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.20

- **Automático na cidade:** com o personagem na **Praça** (cidade), o bot deixava o Automático (F) ligado e o jogo ficava atacando os **bonecos de treino** — por exemplo, ao voltar de chefe ou arena. Agora, na Praça, o bot desliga o Automático e não religa enquanto estiver na cidade; ao entrar em campo ou arena ele volta normalmente.
- **Mapa "Você está aqui":** se a tela do Mapa do Mundo já mostrar o destino como "Você está aqui" (ex.: logo após vencer um chefe de progressão, que leva ao mapa novo), o bot considera que já chegou, em vez de registrar `Teleporte · <mapa> bloqueado: Você está aqui` e tentar de novo.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.20) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds ou tiers.

## vtbox.js 3.43.19

- **Pontos em Chefes + Upar:** com a janela **Combate ao Chefe** aberta no campo (esperando favorito), ela fica por cima dos atalhos **Pts. de atributo livres** e **Pts. de hab. livres**: o clique físico caía na janela e a distribuição repetia `janela indisponível ou edição pendente` a cada 30 s, deixando pontos parados. Agora, quando o atalho está coberto, o bot dispara o clique direto no atalho; a ficha e a janela de Habilidades abrem por cima da janela de chefes e compram normalmente. Sem mudança no clique físico quando o atalho está livre.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.19) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds ou tiers.

## vtbox.js 3.43.18

- **Janelas esquecidas abertas:** quando o **Mapa do Mundo**, o **Ranking**, o **menu (Esc)**, a ficha de **Atributos**, **Habilidades**, o livro de **Missões** ou **Conquistas** ficam abertos sobre o jogo, o bot fecha a janela sozinho antes de continuar (no ciclo do Upar e do farm de poções). Antes, uma janela aberta por engano bloqueava os atalhos de pontos: a distribuição repetia "janela indisponível" / "prévia divergente", os pontos ficavam parados e o bot parecia travado. Não fecha nada durante luta, viagem ou arena.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.18) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds ou tiers.

## vtbox.js 3.43.17

- **Farm de poções sem ouro avança a progressão do mapa:** quando o mapa do nível está preso a um chefe de progressão (ex.: Vale Sereno exige derrotar Thornmaw, em Bosque das Miragens), o farm forçado enfrenta os chefes pendentes em ordem (Krolgar → Skarwing → Thornmaw) e só então sobe para o mapa do nível. Antes ficava no mapa liberado mais baixo (Clareira do Alvorecer) com punição de XP. Durante a luta o bot espera, com Automático e cura ligados, e retoma o farm depois.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.17) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds ou tiers.

## vtbox.js 3.43.16

- **Farm de poções sem ouro só muda para mapa liberado:** a subida de mapa pelo nível (3.43.14) agora só escolhe mapas já abertos no jogo. Se o mapa do nível estiver preso a um chefe de progressão (ex.: Bosque das Miragens pede derrotar Skarwing), o farm segue no melhor mapa liberado em vez de repetir "indo para…" sem sair do lugar. Os chefes de progressão continuam com o Upar normal quando o farm termina.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.16) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds ou tiers.

## vtbox.js 3.43.15

- **Missões e conquistas no Upar e no Chefes + Upar:** ao iniciar nesses modos, o bot entrega as missões prontas (inclusive durante o farm automático de poções, quando antes elas ficavam para depois) e abre **Menu → Conquistas** para receber o que já está pronto em cada categoria (**Coletar tudo**) e o **baú de nível** do rodapé, que paga presa e ouro. A verificação das conquistas se repete a cada **30 minutos** e só abre a janela quando o jogo informa que há algo pronto. Não persegue conquista nova, não muda os pontos escolhidos e fecha a janela e os avisos do jogo no fim. Evento e os demais modos não mudam.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.15) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds ou tiers; os baús de conquista creditam ouro e presa conforme as regras do jogo.

## vtbox.js 3.43.14

- **Vendas também no Upar, no farm de poções e na Dungeon:** a rodada de vendas (**Anunciar no Valtor** e **Vender no Ferreiro**, conforme **Vendas → Perfil deste personagem** e **Vender a cada**, mínimo de 3 min) agora também roda na manutenção desses modos, fora das lutas. Antes só rodava nos modos de Chefes: em Upar e no farm de poções a mochila acumulava itens e o ouro ficava em 0. Por isso as habilidades que custam ouro (Ritmo de Caça R1, 150 ouro, e as seguintes) ficavam sem compra, com pontos parados, e as poções "acabando e sem ouro" mantinham o farm forçado. Chefes globais, Chefes + Upar, Chefes + Mineração, Chefes + Pescaria e Chefes + Dungeon continuam iguais; Sobrevivência, Pescaria e Mineração seguem sem vendas automáticas.
- **Farm de poções sem ouro acompanha o nível:** o farm forçado por falta de ouro escolhia o mapa na largada e ficava nele. Agora ele sobe para o mapa do nível atual quando o personagem passa da faixa (ex.: Clareira do Alvorecer 1–10 → Trilha dos Ventos 11–16 → Bosque das Miragens 17–23 → …), mantendo a meta de 250 poções de cada tipo. O mapa novo fica salvo e sobrevive à recarga.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.14) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds ou tiers. O ouro das vendas passa a ser gasto nas regras atuais de poções e habilidades/maestrias (a partir de 150 ouro por maestria na Build 1, e compra de poções quando **Comprar poções** estiver ligado).

## Sem versão

- **Cliques físicos no Linux:** [arc-hardening/arc-cliques-linux.py](arc-hardening/arc-cliques-linux.py) é o equivalente do `arc-cliques.ahk` no Linux: escuta `127.0.0.1:8766` com o mesmo protocolo (`GET /ping`, `POST /acao` para clique esquerdo/direito e tecla/tecla segurada) usando `xdotool` (X11/XWayland, com ativação da janela pelo título) ou `ydotool` (Wayland nativo). O bot não mudou: continua testando a porta 8766 e usa o serviço que responder, sem detectar sistema operacional. [Iniciar-Bot.sh](Iniciar-Bot.sh) sobe cliques físicos e OCR juntos; sem `xdotool`/`ydotool` o bot segue no fallback sintético. Instruções e calibração de escala em **Cliques físicos no Linux** no README. Sem mudança na versão do userscript.
- **`Iniciar-Bot.bat` (Windows):** inicia o `arc-hardening/arc-cliques.ahk` com AutoHotkey v2 e reutiliza ou sobe o OCR local (`Iniciar-OCR.bat`) em um único duplo clique. Se o `.venv-audit` não existir, mostra os comandos de preparação. **`Instalar-Autostart-Bot.bat`** cria o atalho `ARC Bot.lnk` em `shell:startup` para subir AHK + OCR junto com o Windows. Sem mudança na versão do userscript.

## vtbox.js 3.43.13

- **Cliques físicos no Chrome de verdade:** na extensão, todas as chamadas `GM_xmlhttpRequest` passam a ir pelo `bridge.js` + `background.js` (service worker), inclusive o ping/ação do AHK (`127.0.0.1:8766`), o `/solve` do OCR e o `ntfy.sh`. Antes o XHR da página era bloqueado pela CSP do `/jogar`; o AHK ficava offline e todo clique saía sintético (`isTrusted:false`), que o jogo registra como `real:0` no `/api/log`. O manifest da extensão sobe para **1.2.0** com permissões para `8766`, `localhost` e `ntfy.sh`. Mantenha `arc-cliques.ahk` rodando; `VTAHK._estado().online` deve ficar `true`.
- **Humanizador:** agora também faz as pausas humanas curtas durante a atividade `pocoes` (farm automático de poções), fora de arena/chefe.
- **Farm sem ouro:** o farm automático de poções escolhe o mapa mais próximo do nível atual em vez de sempre a Clareira do Alvorecer; evita um personagem de Nv 20+ preso em mapa Nv 1–10.
- **Menos assinaturas na página:** os globais do bot (`VTAHK`, `VTRuntime`, `ARCCompleto*`, `GM_*`, `unsafeWindow`) deixam de aparecer em `Object.keys(window)`.
- **Grupo:** comparação de servidor de membros agora normaliza nome/id com `servidorMembro` em `lerMembros` e `convocarPtFixa`.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versão 3.43.13) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions` (manifest **1.2.0**). Mantenha o `arc-cliques.ahk` aberto para cliques `isTrusted`. Sem mudanças em builds ou tiers; gastos de pontos/ouro seguem as regras atuais.

## vtbox.js 3.43.12

- **Pontos durante o farm de poções no Upar:** quando o modo base é Upar e o farm automático de poções assume a atividade (`pocoes`), o bot continua distribuindo pontos de atributo e habilidade conforme o preset escolhido. Antes a distribuição parava enquanto o farm de poções estava ativo e os pontos acumulavam.
- A regra continua restrita ao Upar (`modoBase === 'upar'`); Evento, Dungeon, Mineração, Pescaria, Sobrevivência, o preset Manual e build divergente permanecem sem distribuição.
- Em Upar, atributos e habilidades podem ser gastos durante o farm de poções; **Farm · INT → VIT + habilidades** continua sendo o único preset que altera atributos.
- **Para atualizar:** instale ou atualize `arc-hardening/vtbox.js` (versão 3.43.12) no Tampermonkey, ou rode `python renomear.py` para regenerar o bundle da extensão e recarregue a vtbox em `chrome://extensions`. Sem mudanças em tiers ou receitas.

## vtbox.js 3.43.11

- **Humanizador mais seguro:** o fallback sintético só humaniza os eventos criados pelo próprio bot, preserva as coordenadas informadas (`clientX/clientY`), usa `pointerId: 1` e o init completo de `MouseEvent`/`PointerEvent`. O patch global de `EventTarget.prototype.dispatchEvent` deixa de ficar ativo depois do fallback.
- **Pausa do humanizador:** só acontece em espera/upar fora de chefe, dungeon, pesca, mineração e Sobrevivência; não grava mais `ligado=false` em `vtCfg` (uma recarga durante a pausa não desliga o bot). Vida e Mana voltam a usar o valor salvo em `vtCfg` como base: o humanizador varia o limite efetivo sem alterar o objeto de configuração.
- **CAPTCHA:** o observador reconhece o desafio também em iframe e com o texto do bot legado, não fica mais preso em `aguardando_novo_captcha` em Upar/Pescaria/Farm de poções, dá 20 s de espera quando o desafio ainda está aberto e zera as tentativas/flags após o sucesso.
- **Ponte da extensão:** o fallback de `GM_xmlhttpRequest` passa a expor `responseHeaders`, e a leitura de comandos usa o relógio local quando o cabeçalho `Date` não é exposto; os comandos antigos do ntfy (mais de 10 min) voltam a ser ignorados na extensão.
- **Build:** a ponte AHK virou `unificado/ponte-ahk.js` e é incluída por `unificado/build.py`; as alterações de clique físico foram portadas para os módulos de origem, e `python unificado/build.py --check` volta a passar.
- **Para atualizar:** instale ou atualize `arc-hardening/vtbox.js` (versão 3.43.11) no Tampermonkey, ou rode `python renomear.py` para regenerar o bundle da extensão e recarregue a vtbox em `chrome://extensions`. Sem mudanças em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.10

- **Cliques e teclas físicos via AutoHotkey:** a `arc-hardening/vtbox.js` agora envia os cliques, cliques direitos e teclas para `arc-hardening/arc-cliques.ahk` em `http://127.0.0.1:8766`, e o AHK executa o clique/tecla físico (`isTrusted`). Se o AHK não estiver rodando ou não responder em 500 ms, o bot usa o evento sintético antigo como fallback. Downloads, importação de arquivo e `document.body.click()` continuam sintéticos. Para usar, execute `arc-cliques.ahk` junto do jogo; sem mudanças em builds, tiers, pontos ou gastos de ouro.
- **Ponte AHK — espera curta e foco do frame:** depois do clique físico, `pararBot`, `botaoHud` e `entrar` agora fazem polling do estado esperado por até 300 ms, sem travar se não chegar. As teclas físicas confirmam o foco no iframe do jogo (`#vtCampo` ou frame com `VT_MP`/`VT_MAPA`) antes de enviar e tiram o foco de campos do painel, para a tecla não se perder no frame errado. Sem mudanças em builds, tiers, pontos ou gastos de ouro.
- **Para atualizar:** instale ou atualize `arc-hardening/vtbox.js` (versão 3.43.10) no Tampermonkey e recarregue o jogo. Se for usar os cliques físicos, mantenha `arc-cliques.ahk` rodando.

## vtbox.js 3.43.9

- **Pescaria na segunda passagem:** depois de fisgar, o bot deixa a agulha cruzar a faixa verde uma vez inteira e puxa quando ela volta. Antes, puxava assim que ela entrava na faixa. Se perder a segunda passagem, tenta a terceira, que é a última antes de o peixe escapar.
- Vale em todos os modos que pescam: Pescaria, Chefes + Pescaria e Minerar (pepita). Cada peixe demora alguns segundos a mais. O clique em FISGAR continua imediato, porque o jogo só dá uma chance.
- Para usar, atualize o `vtbox.js` e recarregue o jogo. Sem mudanças em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.8

- **Farm só com o Automático do jogo:** em Upar e Chefes + Upar, enquanto o personagem farma, o bot não clica mais em habilidades, buffs, cartas do Grimório nem poções. Tudo fica com o Automático do jogo (F), no tempo normal dele. O bot continua ligando o F quando ele desliga.
- **Luta com chefe:** em chefe global ou de mapa, o bot volta a usar habilidades e poções, com o intervalo sorteado de 0,7 s a 1,2 s. Ali o jogo deixa a poção manual.
- **Configure antes de usar:** no farm, valem os limites de poção do **Robô do jogo**, e não os de **Ajustes → Poções**. Confira se a poção automática está ligada lá.
- Os demais modos não mudam. Para usar, atualize o `vtbox.js` e recarregue o jogo. Sem mudanças em builds, tiers ou pontos. O consumo de poções no farm passa a depender do Robô.

## vtbox.js 3.43.7

- **Poções sem repetição rápida:** depois de cada poção, o bot espera um intervalo sorteado entre 0,7 s e 1,2 s antes de beber outra do mesmo tipo. Vida, mana e resistência contam separadas. Vale em todos os modos, inclusive na Dungeon. Antes, o mínimo era de 100 ms, ou 50 ms para vida em chefes T3+.
- **Atenção em lutas pesadas:** a cura fica mais lenta, principalmente em chefes T3+. Se o personagem morrer mais nesses chefes, aumente **Vida T3** em **Ajustes → Poções** para beber mais cedo. No `vtbox.js`, o humanizador ajusta **Vida** e **Mana** sozinho, então mudar esses dois campos não tem efeito duradouro.
- **Gravação de Dungeon:** a ajuda durante a gravação passa a usar o mesmo intervalo em poções e habilidades. Ela tinha ficado de fora da 3.43.6.
- Para usar, atualize o `vtbox.js` e recarregue o jogo. Sem mudanças em builds, tiers ou pontos. O consumo de poções, e o ouro gasto na reposição, pode diminuir.

## vtbox.js 3.43.6

- **Habilidades sem repetição rápida:** em todos os modos, inclusive Upar, o bot espera um intervalo sorteado entre 0,7 s e 1,2 s depois de cada buff ou habilidade. Antes, tentava a cada 100 ms. Ele continua usando só o que está fora de recarga na barra. O texto do painel, em **Modo**, mostra o novo intervalo.
- As cartas do Grimório e as poções não mudam. No Evento, o bot continua sem usar habilidades.
- Para usar, atualize o `vtbox.js` e recarregue o jogo. Sem mudanças em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.5

- **Atualização pelo Tampermonkey:** o cabeçalho do `vtbox.js` agora informa o endereço de atualização (`@updateURL` e `@downloadURL`), na branch `hardening`. O Tampermonkey passa a buscar as próximas versões por ele, conforme o intervalo de verificação configurado.
- Quem usa uma versão anterior precisa instalar a 3.43.5 uma última vez: **Tampermonkey → Utilitários → Importar da URL**, com o RAW de `arc-hardening/vtbox.js`. Depois, recarregue o jogo. O bot não muda. Sem mudanças em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.4

- **Horário dos chefes em Chefes + Upar:** dois campos novos, início e fim, em **Modo → Chefes + Upar**. Dentro do horário, o modo funciona como antes. Fora dele, só faz farm e não procura chefes, nem T3/Evento. Vale todo dia, no horário de Brasília, e aceita virar a meia-noite.
- Com os campos vazios (padrão), nada muda. O modo Upar e os demais modos não mudam.
- Para usar, atualize o `vtbox.js`, preencha os dois campos e clique em **Aplicar modo e recarregar**. Sem mudanças em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.3

- **OCR local em subdomínios:** a consulta de saúde do OCR passa pela ponte da extensão também em `www.arcmmo.com` e nos demais subdomínios. Antes, só funcionava em `https://arcmmo.com`. A ponte exige HTTPS. Em HTTP, a consulta segue direta, como antes, e o console mostra um aviso.
- `GM_info.script.version` da extensão passa a mostrar a mesma versão do cabeçalho e do painel, em vez de 1.0.0 fixo.
- Extensão vtbox 1.1.0. Para atualizar, recarregue a vtbox em `chrome://extensions` e atualize a aba do jogo. Sem mudanças em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.2

- O painel e o cabeçalho do Tampermonkey passam a usar a mesma versão definida em `renomear.py`. Atualize pelo RAW de `arc-hardening/vtbox.js` e recarregue o jogo.

## vtbox.js 3.43.1

- O arquivo gerado por `renomear.py` agora começa com os metadados do userscript, seguidos pelo shim, pelo bot e pelo humanizador. Para atualizar no Tampermonkey, use `arc-hardening/vtbox.js` e confira a versão 3.43.1 no painel. O script fonte permanece na versão 3.43.0.

## Sem versão

- **Limite conhecido do OCR:** a leitura de imagem (`/solve`) não passa pela ponte da extensão, e o servidor local só aceita `https://arcmmo.com` e `https://www.arcmmo.com`. Em outro subdomínio, o painel pode mostrar **pronto, sem chave** e a leitura falhar. Use um desses dois endereços. O limite é do servidor local, não do script: a lista de origens fica em `audit/captcha_solver.py`, linha 23 (`origin_allowed`). Uma correção futura deve ser feita no servidor, não no `vtbox.js`.
- Em conflito de merge em `vtbox.version` ou `arc-hardening/vtbox.js`, mantenha o maior número em `vtbox.version` e reconstrua com `python renomear.py`. Nunca resolva o bundle na mão.
- A versão do `manifest.json` fica em paralelo à do build e só sobe, à mão, quando mudam `manifest.json`, `bridge.js` ou `background.js`.
- Sem `vtbox.version`, `renomear.py` avisa e recria o contador a partir da versão do último bundle ou, na falta dele, do userscript original.
- Cada execução bem-sucedida de `python renomear.py` incrementa o último número de `vtbox.version` e usa a mesma versão no cabeçalho e no painel. Ao publicar um build, inclua o contador e `arc-hardening/vtbox.js` no mesmo commit.
- O shim de `vtbox.js` agora preserva as APIs GM e `unsafeWindow` do Tampermonkey. Reinstale o arquivo atualizado para aplicar a correção na versão 3.43.1.
- Removida a regra do `.gitignore` para `arc-hardening/vtbox.js`. O arquivo já estava versionado e permanece na versão 3.43.1.
- O painel do OCR agora distingue permissões locais pendentes ou bloqueadas de falhas de conexão. A indicação de serviço pronto continua exigindo uma resposta válida de `/health`.
- Na vtbox, a consulta local `GET /health` passa pela ponte e pelo service worker. O painel recebe a resposta completa, incluindo `auth_required`. Os POSTs e as demais chamadas continuam no XHR original.
- O gerador incorpora a correção a cada execução e verifica os arquivos da ponte antes de substituir o bundle. Para atualizar, rode `python renomear.py`, recarregue a vtbox em `chrome://extensions` e atualize a aba do jogo.

## 3.43.0

- **Novo modo Evento:** upa no campo com o mesmo motor do Upar e o Automático nativo. Não usa poções, skills, buffs, cartas, vendas, ovos nem distribuição de pontos pelo bot, mesmo com essas opções ligadas globalmente.
- A busca é exclusiva da aba **Evento**, sem prioridade de Favoritos ou T3. O bot entra somente com **HP < 90%**: 89% entra, 90% não. Entre os bosses, o campo continua farmando.
- O modo tem build própria (padrão Build 1) e não oferece pontos ou mapa fixo. CAPTCHA, conexão e as regras normais de grupo do Upar permanecem ativos.
- Atualize o Completo, escolha **Modo → Evento**, aplique e ligue. Chefes 2.17.0 e Upar 0.34.0 incluídos. Testes cobrem o painel, entrada no limite, ausência de ações automáticas e uso do Automático nativo. A entrada real ainda precisa de um Evento disponível no jogo.

## 3.42.3

- **Minerar (pepita) troca de servidor só com a tela vazia:** antes, um Ferro que estava sendo minerado por outro jogador, recém-minerado ou com o clique recusado contava como "acabou", e o bot trocava de servidor com Ferro ainda na tela. Agora espera enquanto houver Ferro na tela e só troca depois de 4 s sem nenhum. Se o Ferro da tela ficar indisponível por 90 s seguidos, troca mesmo assim.
- Atualize o Bot Completo e recarregue. Sem mudanças em builds, tiers, pontos ou gastos de ouro.

## 3.42.2

- **Minerar (pepita) fica na entrada da mina, no Ferro:** o modo minera só o Ferro Nv 1 que aparece na tela da entrada, perto do Osric, em vez de atravessar a mina atrás de Prata e outras jazidas maiores. O Ferro é o mais rápido e o mais comum, e cada jazida terminada é uma chance de pepita.
- Quando o Ferro da tela acaba, o bot troca de servidor e recomeça na entrada, em loop, mesmo com **Trocar servidor após varrer a região** desmarcado (só neste modo). Fica ao menos 20 s em cada servidor. Se a troca não estiver disponível (por exemplo, em grupo), volta à entrada e espera o Ferro reaparecer.
- Os modos Mineração e Chefes + Mineração continuam como estavam.
- Atualize o Bot Completo e recarregue. Sem mudanças em builds, tiers, pontos ou gastos de ouro.

## 3.42.1

- **Conserto com Osric no visual HD2D:** com o visual novo do jogo (câmera 3D) e janelas grandes, o clique gravado do visual antigo caía fora do Osric, e o bot pausava com "O painel do Osric não abriu após 5 tentativas". Agora o ponto do Osric é calculado pela câmera do próprio jogo. Testado no jogo de duas posições diferentes, com o painel do Ferreiro abrindo nas duas.
- Atualize o Bot Completo e recarregue. Sem mudanças em builds, tiers, pontos ou gastos de ouro.

## 3.42.0

- **Minerar (pepita) sem ouro:** quando a picareta quebra e falta ouro para o conserto, o bot confere as minhocas. Com mais de 100, pesca até acabar e volta a minerar sozinho (o painel mostra **Minerar (pepita) → Pescaria**). Sem minhocas, ou se depois da pescaria ainda faltar ouro, desliga e manda aviso no celular. Uma nova ida à pescaria só acontece 15 minutos depois da anterior.
- Atualize o Bot Completo e recarregue. Sem mudanças em builds, tiers, pontos ou gastos de ouro.

## 3.41.0

- **Novo modo Minerar (pepita):** minera para ganhar pepitas de ouro (8, 11, 14 ou 25 mil cada, até 10 por dia no jogo). O bot conta cada pepita pelo ouro que entra na carteira, prioriza a pepita que nasce no chão e, ao completar as 10 do dia ou quando o jogo avisar que acabaram, desliga e manda aviso no celular. O painel mostra **pepitas hoje N/10**. A contagem é por personagem e volta a zero à meia-noite de Brasília.
- Mineração também registra no log cada pepita reconhecida pela carteira.
- Chefes 2.16.8: a Caçada é tratada no novo modo como na Mineração.
- Atualize o Bot Completo, escolha **Minerar (pepita)** em Modo e clique em **Aplicar modo e recarregar**. Sem mudanças em builds, tiers, pontos ou gastos de ouro.

## 3.40.3

- **Conserto com Osric:** antes de clicar em **Consertar**, o bot compara o preço com o ouro da carteira. Sem saldo, não clica, não volta ao Osric a cada ciclo e avisa quanto falta (antes clicava, o jogo recusava e o bot ficava preso esperando a confirmação).
- **Mineração e Chefes + Mineração:** sem XP no campo, o bot refaz a leitura e espera 2 minutos para as jazidas renascerem, até três vezes, antes de pausar. As tentativas em que o jogo avisa "essa jazida não está cedendo" não contam como campo esgotado, e a rocha que falhou fica de lado por 1 minuto. O aviso aparece até no Ferro Nv 1, então nenhum tipo de minério é descartado.
- **Chefes + Mineração:** uma suspensão da mineração não dura mais até você pausar e ligar. Os chefes seguem, e a mineração tenta de novo depois de 10 minutos. Sem ouro para o conserto, a nova tentativa espera a carteira cobrir o preço.
- **Pepitas de ouro:** uma pepita no chão tem prioridade sobre qualquer jazida, e as pepitas que caem ao terminar uma jazida aparecem no registro e no resumo da Mineração.
- Atualize o Bot Completo e recarregue. Sem mudanças em builds, tiers, pontos ou outros gastos de ouro.

## 3.40.2

- **Minério · nível máximo** em Modo. Escolha Automático (padrão, usa a profissão) ou um Nv de 1 a 100. O limite selecionado restringe as jazidas e a região de busca, e também vale para coletas oportunistas no Upar. A autorização continua limitada pelo nível real da profissão.
- **Mineração e Chefes + Mineração:** uma jazida sem movimento, barra ou recompensa libera a tentativa em cerca de 2,2 s e fica temporariamente bloqueada para procurar outra. Se o deslocamento ou a leitura do campo falhar, o bot refaz o percurso ou reconecta o radar. Um aviso antigo de coleta sem barra deixa de bloquear a busca após 20 s.
- Depois de uma troca de servidor indisponível, o bot volta a varrer o servidor atual enquanto aguarda a próxima oportunidade. A coleta com barra ativa, os reparos e a prioridade dos favoritos continuam protegidos. A coleta oportunista também encerra antes uma tentativa sem resposta.
- Atualize o Bot Completo, selecione o limite em Modo e clique em Aplicar modo e recarregar. Sem mudanças em builds, tiers, distribuição de pontos ou gastos de ouro.

## 3.40.1

- **Mineração e Chefes + Mineração:** a autorização para coletar depende do nível e do XP da ficha de Mineração do personagem atual. A ficha é relida a cada 30 segundos entre ações, e a troca de personagem invalida a leitura anterior.
- Níveis 1 e 2 buscam apenas o salão inicial e confirmam Ferro (Nv 1), Jade e Granada (Nv 2) pelo nome e pelo nível. Níveis mais altos usam as regiões já mapeadas. O OCR rejeita leituras ambíguas de nomes e dígitos. A busca caminha pela função nativa do mapa sem converter uma falha de movimento em clique de coleta.
- A coleta oportunista no modo Upar também verifica a aba e o nível da profissão antes de selecionar uma jazida.
- Atualize o Bot Completo e recarregue. Sem mudanças em builds, tiers, pontos ou gastos de ouro.

## 3.40.0

- **O bot continua rodando com a aba do jogo escondida.** O Chrome limita uma aba em segundo plano a um passo por minuto, e o jogo praticamente para: o VIRUS passou a noite de 20 para 21/12 sem upar porque outra aba ficou na frente. Agora, com o bot ligado, a página toca um tom de 30 Hz quase sem volume, que você não ouve, e o Chrome deixa de limitar a aba. Testado no jogo: 7 min com a aba escondida, o bot seguiu caçando e o personagem subiu de nível. A aba mostra o ícone de som enquanto o bot está ligado; desligado, o áudio para.
- Se o Chrome não deixar o áudio começar sozinho, o log pede um clique na página do jogo. Se a aba mesmo assim for limitada, o bot avisa no celular (no máximo uma vez a cada 30 min).
- Atualize o Bot Completo e recarregue. Sem mudanças em builds, tiers, pontos, ouro ou vendas.

## 3.39.3

- **Mineração e Chefes + Mineração:** acrescentam os salões avançados demonstrados com Mineração Nv 7, incluindo a região leste até (196,97) e a região sul até (110,149). A varredura adicional fica disponível a partir do Nv 6 e se adapta ao tamanho da tela e à posição atual.
- Ao subir de nível e reler a profissão, o bot refaz a cobertura para buscar também as jazidas recém-liberadas. Compra/conserto de ferramenta e margem de 60 s para troca de servidor no modo combinado continuam com as regras existentes.
- Atualize o Bot Completo e recarregue. Sem mudanças em builds, tiers, pontos ou gastos de ouro.

## 3.39.2

- **Mineração e Chefes + Mineração:** o leitor visual reconhece jazidas até Nv 9 e títulos maiores, como Ouro Rúnico. A coleta respeita o nível real da profissão e a região mapeada. Um personagem com Mineração Nv 7 pode coletar jazidas reconhecidas até Nv 7.
- Atualize o Bot Completo e recarregue. Sem mudanças em builds, tiers, pontos ou gastos de ouro.

## 3.39.1

- **Upar e Chefes + Upar** com Follow ou `@vem` mantêm o grupo e farmam na faixa de nível do personagem quando o líder está fora de um campo de XP ou o destino dele está inacessível. O bot volta a seguir quando o campo fica disponível. O mapa fixo manual continua prioritário no Follow comum.
- O log e `/follow status` indicam o farm temporário. O bot confere de novo o líder antes de confirmar a viagem e mantém as regras de acesso por chefe e de reencontro após troca de servidor.
- Atualize o Bot Completo e recarregue a aba. Upar 0.33.1. Sem alterações nos presets, tiers, pontos, compras ou configuração padrão.

## 3.39.0

- **Upar e Chefes + Upar:** nova opção em **Ajustes → Grupo ao upar → Trocar automaticamente para uma party melhor**, inclusive para essas atividades na Rotina. Começa marcada para preservar a configuração anterior; desmarque para manter a party atual, mesmo com XP baixo ou parceiros ausentes. A preferência é salva imediatamente, sem pausa ou recarga, e impede a confirmação de uma troca automática ainda pendente.
- A busca solo continua obedecendo a **Gerenciar grupo**. O líder ainda pode aceitar pedidos compatíveis, e a PT fixa formada permanece protegida. Follow e ordens explícitas mantêm suas regras. No Upar separado, a preferência está no botão de configuração.
- Atualize o **Completo 3.39.0** no Tampermonkey e recarregue. Fontes: Chefes **2.16.7**, Upar **0.33.0**. Não há atualização do solver Python, alteração de builds/tiers, distribuição de pontos ou gastos de ouro.
- Verificação: **414 testes JavaScript passaram**, com build e sintaxe conferidos. As simulações cobrem preferência salva/restaurada pelo painel, busca solo, manutenção da party inativa, duas leituras com a opção ligada, cancelamento durante consulta e antes da confirmação de servidor, pedidos ao líder e proteção da PT fixa nos dois modos. Sem execução desta versão no jogo.

## 3.38.4

- **Mineração e Chefes + Mineração:** a confirmação de durabilidade encerra o reparo, mesmo com o aviso de quebra ainda na tela. A ficha de profissão é atualizada se ainda exibir a durabilidade anterior.
- Aguarda a chegada ao Osric e a resposta do NPC antes de clicar novamente. O pagamento pendente continua em verificação após chefes, pausas e captcha, sem enviar outro clique de pagamento.
- Uma consulta periódica de favoritos sem horário imediato pode esperar até 30 s pelo conserto. O nascimento de um favorito e a janela de 10 s antes de um horário conhecido continuam prioritários.
- Atualize o Bot Completo e recarregue. O gasto continua autorizado apenas com a opção de conserto ligada e a ferramenta quebrada. Sem alterações em builds, tiers ou distribuição de pontos.

## 3.38.3

- **A regra por tier virou um perfil reutilizável por qualquer personagem.** Em **Vendas → Perfil deste personagem**, escolha **Tradicional** ou **Tiers**. A escolha é salva separadamente pelo nick e vale após recarregar, sem alterar os outros personagens.
- **Tiers:** Valtor aceita somente T2 Épico/Lendário A/B e T3 Épico A/B; T3 Lendário A/B fica guardado; o restante vai ao Ferreiro. **Tradicional:** preserva o comportamento anterior, com Raro/Épico/Lendário A/B no Valtor e somente comuns no Ferreiro.
- O Caio é migrado para Tiers. Os demais começam em Tradicional, inclusive quando o nick não pode ser lido e não existe escolha salva. Não há necessidade de editar o código nem recarregar ao trocar o perfil.
- Atualize o Completo e recarregue. Chefes 2.16.6 incluído. Testes cobrem a matriz de itens, troca pelo painel, isolamento entre nicks e persistência. Vendas são irreversíveis; confira o perfil antes de ligar.

## 3.38.2

- **Nova separação das vendas por tier, raridade e categoria**, lendo `ITEM_DATA.tier` do jogo. O Valtor aceita somente **T2 Épico/Lendário A ou B** e **T3 Épico A ou B**. Raros não são mais anunciados.
- **T3 Lendário A ou B fica guardado** e não vai ao Valtor nem ao Ferreiro. Todo equipamento fora dessas regras vai ao Ferreiro, inclusive T1, outras categorias e demais raridades.
- Itens melhores que o equipado, exceções e bloqueados pelo jogo continuam protegidos; refinados não são vendidos no Ferreiro. Itens elegíveis ao Valtor não são desviados ao Ferreiro por banca cheia ou falha de anúncio.
- Atualize o Completo e recarregue. Chefes 2.16.5 incluído. Vendas são ações irreversíveis; revise os itens guardados antes de ligar. Sem mudanças em builds, tiers de personagem, pontos ou preços configurados.

## 3.38.1

- **Banca do Valtor:** o item que a manutenção da banca cancela volta à venda antes dos outros itens da mochila, pela média menos 5%. Antes, a vaga liberada era ocupada pelo primeiro item da mochila e o item cancelado ficava esperando outra vaga. Visto no jogo com a 3.38.0: o Cajado Sombrio foi cancelado e o Talismã Celeste ocupou a vaga.
- Chefes 2.16.4. Atualize o Bot Completo e recarregue. Sem mudanças em builds, tiers, pontos ou na regra de quais anúncios são cancelados.

## 3.38.0

- **Revisão geral do Bot Completo.** Corrige as falhas abaixo, encontradas lendo todos os módulos. Atualize o Bot Completo e recarregue o jogo. Sem mudanças em builds, tiers, rotas de pontos ou padrões de gasto de ouro.
- **Banca do Valtor:** **Liberar banca sozinho** nunca agia. Duas funções tinham o mesmo nome e a leitura do contador do painel apagava a leitura dos anúncios. Agora funciona, com uma regra mais calma: o bot cancela e reanuncia pela média menos 5% só os anúncios 30% ou mais abaixo da média. Os que estão acima da média ficam, e só saem como encalhados quando a banca enche (2 dias parados, por padrão). Também renova os que estão para voltar pelo Correio. **Atenção:** a opção vem ligada, então a partir desta versão o bot passa de fato a cancelar anúncios baratos demais (até **Banca · cancelar por rodada**, padrão 3). Se não quiser, desligue **Funções → Liberar banca sozinho**.
- **Farm de pontos:** nos presets só habilidades, joias e PvP, o aviso de ouro e o de rank máximo de maestria ficavam abertos e travavam a distribuição, as skills e a perseguição. Agora o bot confirma esses dois avisos conhecidos em todos os presets e cancela qualquer outro. Um captcha ou pausa no meio da compra não deixa mais a ficha ou a janela de habilidades aberta. Com falta de ouro, o bot não reabre a janela a cada 30 s.
- **Perseguir chefes:** depois de captcha, sorteio ou morte no meio da aproximação, o automático do jogo volta mesmo com o herói já perto do chefe. Antes ele ficava parado até o fim da luta.
- **/ligar do celular e @vem:** o bot religado assim não é mais desligado de novo em 250 ms por uma pausa antiga do observador de captcha.
- **Chefes + Pescaria:** volta a pescar quando as minhocas chegam a 200 também quando o dia começou sem minhocas. Um erro isolado da HUD não suspende mais a pescaria do dia; três seguidos suspendem.
- **Mineração:** duas leituras vazias do mapa com mais de 45 s entre elas não pausam mais a coleta.
- **Avisos no celular:** caixa de chat redesenhada (troca de aba, histórico carregado depois) não repete avisos de venda e essência. O Alerta de Chat também ignora mensagens antigas redesenhadas.
- **Agenda e vigia:** com o bot pausado, a agenda não recarrega a página; troca de modo quando você ligar. O vigia não recarrega mais em Sobrevivência.
- **Dungeon · mapear:** um salto de mais de 400 px na gravação (teleporte, morte) não quebra mais o modelo. Salvo o modelo, fechar a aba não deixa as outras abas presas no gravador. Um erro no salvamento automático fica visível.
- **Painel:** a Dungeon salva continua escolhida enquanto a lista do jogo não carrega, e Aplicar não a troca mais pela primeira da lista. **Manter a Caçada ligada** aparece travada nos modos em que o bot a religa sozinho.
- **Menores:** botões de fechar funcionam com o bot desligado, para Magnus, Fox e Valtor não ficarem abertos. **Vender a cada** respeita o mínimo de 3 min em todos os caminhos. Relatórios e o registro do observador de captcha têm teto para não lotar o armazenamento do navegador. A confirmação de compra em Preparar build espera até 1,2 s. Um erro 5xx do OCR conta como erro do serviço.
- **Mais leve:** a busca por captcha (a cada 1 s) e por queda de conexão (a cada 5 s) só varre a página elemento por elemento quando a frase aparece em algum lugar dela. A perseguição de chefes lê o minimapa a cada 500 ms fora da arena, em vez de 100 ms. Sem mudança no que o bot detecta.
- **Código morto removido:** os ramos antigos de pontos do Upar, que não rodavam no Completo (quem gasta pontos é o farm), e variáveis sem uso.
- Inclui as versões 3.37.1 a 3.37.3. Chefes 2.16.3, Upar 0.32.2, Observador de captcha 0.4.2, Alerta de Chat 1.1.1. Testes: 331 em tests/ e os test-*.js passam, com testes novos para cada falha corrigida. Validado só em simulação: confira no jogo a banca, o farm de pontos com os presets e a perseguição.
## 3.37.3

- **O extrato de chefes passa de 200 para 50 lutas.** Relatórios antigos são reduzidos ao carregar, sem alterar o total acumulado. A tabela pode mostrar os 50 registros; antes exibia apenas 10.
- O botão grande **Zerar relatório** foi substituído por um botão pequeno **Zerar** ao lado de **Últimos chefes**. Com confirmação, ele zera todas as informações do relatório e atualiza o cartão imediatamente.
- **Chefes + Upar:** a entrada opcional em T3/Evento sem favorito agora exige **HP < 80%**. Com 79% entra; com 80% não entra. Favoritos continuam primeiro, a opção continua desmarcada por padrão e o indicador de confirmação permanece.
- Atualize o Completo, recarregue e ligue o bot. Inclui os ajustes da Tumba da 3.37.2 e Chefes 2.16.2. Sem mudanças em builds, tiers, pontos ou ouro.

## 3.37.2

- **Tumba testada no jogo com a 3.37.0 (20/12, HITMAKER):** 100% em 9,5 min. O bot fez a sequência de alavancas em 35 s, empurrou as 3 estátuas, derrotou o chefe e pegou todas as moedas e baús. Antes, a Tumba ficava parada em 29% por 35 min. Este ajuste corrige as duas falhas que apareceram nessa partida.
- **Quebrável que só fica ao alcance mais tarde:** a Q1 fica no meio de uma coluna, e no começo da partida o bot desistiu dela em 25 s. Agora, quando uma passagem nova abre (alavanca, placa ou parede), quebráveis e estátuas abandonados voltam à fila, assim como baús e moedas. A posição de ataque passa a ser o ponto livre alcançável mais perto do quebrável, até 112 px. No jogo, a Q1 quebrou com o personagem a cerca de 96 px dela.
- **Câmara secreta feita de passagem:** quando o número de câmaras no HUD cai, o bot marca a câmara em que o personagem está. Antes, ele tentou 4 vezes, por 80 s, confirmar uma câmara já feita, enquanto a que faltava era outra.
- Dungeons 1.9.1. Atualize o Bot Completo e recarregue. Sem mudanças em builds, tiers, pontos, ouro ou configuração.

## 3.37.1

- **O cartão Chefes não fica mais travado em 200.** O painel e o monitor de atividade usam um total acumulado separado; a aba Relatório continua guardando somente as últimas 200 lutas detalhadas para limitar o armazenamento.
- Relatórios antigos migram a partir da quantidade de lutas ainda presente no histórico. Lutas que já foram descartadas antes desta versão não podem ser recuperadas. **Zerar relatório** reinicia também o total.
- Atualize o Completo e recarregue. Inclui as melhorias de Dungeons da 3.37.0 e Chefes 2.16.1. Sem mudanças em builds, tiers, pontos, ouro ou na entrada de chefes.

## 3.37.0

- **Dungeon e Chefes + Dungeon: planejador de objetivos na Tumba, Galeria e Fornalha.** A rota gravada deixa de conduzir essas Dungeons e vira dica: a posição de onde você quebrou cada parede passa a ser o primeiro ponto de ataque. As outras Dungeons continuam seguindo a rota gravada. Essa troca corrige três falhas. O bot pulava alavancas porque seguia o trajeto gravado e desistia em 4 s. Ignorava quebráveis fora do trajeto. E ficava em loop atrás de recompensas: a Tumba ficou 35 min parada em 29%.
- **Alavancas:** o bot pisa no centro, sai e entra de novo até o jogo confirmar, até 3 vezes por tentativa. O caminho desvia do gatilho das alavancas falsas e das alavancas da sequência fora de ordem. Na rota gravada, uma alavanca falsa acionada na gravação não é mais objetivo.
- **Quebráveis:** o bot ataca colado e alinhado ao quebrável, e não mais de pontos diagonais a 64–128 px. Mira de novo a cada 2,5 s sem dano e troca de lado. Depois de 3 posições sem dano, desiste só daquele quebrável, em vez de pausar o bot.
- **Fim dos loops:** cada baú, moeda ou câmara tem até 4 tentativas. O objetivo só volta à fila depois de um marco real, e uma sala que abre e fecha não conta. O contador de baús só confirma o baú ao lado do personagem. Quebrar uma parede não devolve à fila baús já confirmados.
- **Vigia e limite da partida:** 150 s sem avanço de objetivo ou 20 min de partida encerram a Dungeon. Dano em monstro comum não conta mais como progresso. Em **Chefes + Dungeon**, o bot sai da Dungeon, volta aos chefes e só tenta outra Dungeon depois de 30 min, sem ficar pausado lá dentro. No modo **Dungeon**, continua pausando dentro da partida.
- **Rota gravada:** depois do apoio, o bot retoma no ponto mais próximo, sem passar por cima de alavanca, quebrável ou botão pendente. Na entrada da câmara do chefe, a caminhada já começada não é mais interrompida.
- **Testes:** corrige os 11 testes que falhavam desde a 3.35.0, 10 deles das proteções da 3.34.0 e 1 da parada da Caçada na Pescaria (3.33.1). Inclui testes novos para cada falha relatada.
- Dungeons 1.9.0. Atualize o Bot Completo e recarregue. Sem mudanças em builds, tiers, pontos, ouro ou configuração. Validado em simulação: a Tumba completa com este planejador ainda precisa ser conferida no jogo, em especial o ataque às paredes com a mira e a saída pelo botão **Sair da tumba**.

## 3.36.0

- **Chefes + Upar mostra o resultado da entrada opcional em T3/Evento** ao lado do checkbox. O indicador persistente informa nome, HP e horário e diferencia **entrada solicitada**, **confirmada na arena correta** e **não confirmada em 30 segundos**. Um clique não é mais apresentado como confirmação.
- A confirmação compara o nome do chefe com o minimapa, sem aceitar outra arena. Ao confirmar, envia aviso ntfy se os avisos estiverem habilitados. O histórico fica no navegador e continua disponível após recarregar.
- A regra de 70% e a prioridade dos favoritos não mudaram. Validação real: a varredura percorreu T3 → Evento → Favoritos e, quando Abyssor chegou a 50% sem favorito, clicou em Entrar e iniciou o combate. Testes cobrem solicitação, confirmação, arena errada e timeout.
- Atualize o Completo e recarregue. Chefes 2.16.0 incluído. Se marcar a opção, clique em **Aplicar modo e recarregar** ou use Play/F8 para aplicar antes de esperar as entradas.

## 3.35.0

- Atualize o Completo e recarregue. Inclui as novidades da main até 3.34.0. Em **Modo → Chefes + Upar**, o novo checkbox **Entrar em T3/Evento com HP ≤ 70%** permite entrar em chefes de T3 e da aba Evento com 70% ou menos de vida **mesmo sem favorito**. Fica **desmarcado (false) por padrão**.
- Favoritos continuam em primeiro lugar. Sem favorito disponível, o bot consulta T3 e depois Evento; respeita chefes ignorados, HP ausente, botão desabilitado e as validações do jogo. Após uma varredura sem candidato, volta a Favoritos e aguarda 5 segundos antes de repetir, sem alternar abas em loop.
- Chefes 2.15.0 incluído no Completo e preserva as correções da 2.13.2. O teste de `procurarChefe` cobre prioridade de favorito, T3, Evento, HP exatamente 70%, HP acima, ignorado, desabilitado, retorno e pausa da varredura.

## 3.34.0

- **Dungeon e Chefes + Dungeon** retomam o mesmo passo após um bloqueio. Novas gravações preservam retornos em linha reta e registram alavancas ativadas e quebráveis destruídos quando o jogo informa a mudança. Rotas antigas continuam disponíveis.
- **Tumba do Faraó Esquecido** reconhece alavancas no trajeto e verifica as placas das estátuas. O bot se vira para o quebrável e tenta até três posições se não causar dano. Para uma parede, exige a abertura da passagem.
- Baús, moedas e câmaras sem confirmação saem da fila após duas tentativas até uma abertura no mapa. Travamentos persistentes pausam o bot dentro da partida. Andar em círculos não reinicia o limite de 120 segundos sem progresso. Consulte o log antes de retomar.
- Atualize o Bot Completo e recarregue. Dungeons 1.8.0. Sem mudanças nas builds, tiers, pontos ou compras. Validação simulada com 12 testes e reprodução de uma rota de 466 passos em quatro velocidades. A conclusão da Tumba no jogo ainda precisa de validação.

## 3.33.1

- **Chefes + Pescaria e Pescaria** reconhecem o botão Parar na barra compacta da Caçada. O bot aguarda o fim das ondas antes de entrar na Enseada e evita repetir o clique a cada 40 ms. A prioridade dos chefes e o limite de 200 minhocas para retomar após esgotar as iscas continuam iguais.
- Atualize o Bot Completo e recarregue o jogo. O módulo Chefes passa para 2.13.2. Sem mudanças em builds, tiers, pontos, ouro ou configuração.

## 3.33.0

- Chefes 2.13.1 e Upar 0.32.1 passam a repor cada tipo de poção abaixo de 200, com a compra habilitada. Chefes + Mineração confere o estoque entre coletas. Uma leitura com estoque cheio não adia a próxima compra por um minuto.
- Chocar ovos na Fox também funciona em Mineração, Pescaria, Sobrevivência e durante o farm de poções, respeitando o intervalo de cinco minutos.
- O conserto opcional com Osric aceita qualquer preço positivo legível com durabilidade zero. Quem já ativou a opção continua com ela ligada, mesmo se tinha um teto salvo. A reposição antecipada e o conserto podem gastar mais ouro. Pontos, builds, tiers e a reserva de cura T3+ permanecem iguais.
- Atualize o script no Tampermonkey e recarregue o jogo. Confira as opções de compra e ovos em Funções e o conserto no modo de mineração.

## 3.32.1

- A mineração volta a clicar no Osric depois da aproximação, alterna o alvo visual com a posição gravada e espera o comando Consertar carregar no painel do Ferreiro. Quando o preço ultrapassa o teto, informa os dois valores. O teto e a exigência de durabilidade zero permanecem iguais.
- Atualize o Bot Completo e recarregue o jogo. Em Chefes + Mineração, a troca só começa e só é confirmada se faltarem mais de 60 segundos para o próximo favorito. Com horário desconhecido ou favorito vivo, o bot permanece no servidor. A pausa de 10 segundos antes do chefe continua igual.
- A regra de troca de servidor da Mineração avulsa continua igual. Sem mudanças em builds, tiers, pontos ou limites de gastos de ouro.

## 3.32.0

- **Novo modo Chefes + Dungeon** (Modo e Rotina). Confere os chefes favoritos: se algum estiver vivo ou nascer em até 3 min, espera e entra, como em Chefes globais. Se não, fecha a lista e faz uma Dungeon inteira (a escolhida em Modo, com rota gravada ou automático). Ao sair, confere os favoritos de novo e repete. Quando acabam as chaves, fica só nos chefes globais até a virada do dia de Brasília e então volta a alternar. Erro para entrar na Dungeon pausa só a parte da Dungeon por 30 min.
- A Dungeon não é interrompida por um chefe que nasça no meio dela, para não perder a chave. Favoritos sem horário conhecido não impedem a Dungeon. A build do modo vale para as duas atividades (padrão Build 1). O farm de poções comum não interrompe o ciclo; o farm automático por falta de ouro continua valendo.
- Chefes 2.13.0, Dungeons 1.7.0. Atualize o Bot Completo, recarregue, escolha **Modo → Chefes + Dungeon**, selecione a Dungeon e aplique. Testado em simulação; ainda não validado numa sessão real.

## 3.31.2

- **Modo automático de Dungeon pega o que está perto antes de ir longe.** Moedas, baús e câmaras a até ~250 px de caminho são coletados na hora. Antes, alavancas, quebráveis e estátuas tinham prioridade fixa, e o bot largava uma moeda ao lado para atravessar o mapa e voltar depois. A ordem obrigatória das alavancas da sequência continua respeitada.
- Dungeons 1.6.2. Atualize o Bot Completo e recarregue.

## 3.31.1

- **Rota gravada não abandona mais o trajeto quando o caminho está fechado.** Antes, sem caminho até o próximo ponto (quebrável ou porta ainda fechados), o bot pulava pontos e, após nove pulos, largava a rota de vez. Na Tumba isso aconteceu logo após o primeiro minuto. Agora caminho fechado aciona o apoio do automático (até 20 s) e a rota é retomada no ponto mais próximo. Só desiste depois de 3 travas no mesmo ponto.
- Dungeons 1.6.1. Atualize o Bot Completo e recarregue.

## 3.31.0

- **Rota gravada com apoio do automático.** A gravação guarda o trajeto, mas não o ataque a quebráveis, alavancas e estátuas. Antes, o bot ficava parado diante do obstáculo por até 45 s e pulava o ponto. Agora, parado 5 s longe do próximo ponto, ele passa a vez ao modo automático por até 20 s para resolver o obstáculo e depois retoma a rota no ponto mais próximo. Se travar mais de 3 vezes no mesmo ponto, o automático termina a partida.
- Dungeons 1.6.0. Validado no jogo: na Tumba, a rota gravada parou no primeiro quebrável e o automático abriu a passagem. A retomada da rota após o apoio foi testada em simulação. Atualize o Bot Completo e recarregue.

## 3.30.6

- **A gravação de Dungeon não se perde mais ao trocar ou recarregar a aba.** Antes ela ficava só na aba atual: fechar, reabrir ou abrir o jogo em outra aba apagava a partida gravada. Agora fica salva no navegador, e o modo de gravação continua ativo até você clicar em **Voltar ao bot**.
- **O modelo é salvo sozinho** ao sair da Dungeon depois que o HUD mostra 100%. A gravação para nesse momento, então uma segunda entrada não se mistura com a primeira. **Salvar como modelo da Dungeon** continua disponível para salvar antes.
- **Mapear esta Dungeon** sempre começa uma gravação nova. **Voltar ao bot** avisa se a gravação ainda não virou modelo. Atualize o Bot Completo e recarregue.

## 3.30.5

- **Todas as Dungeons do jogo** aparecem em **Modo → Dungeon**, lidas da lista do próprio jogo (Cripta, Galeria, Castelo, Fornalha, Marés, Tumba, Gruta, Necrópole, Raízes e Bosque). Cada uma mostra a situação: **rota gravada**, **automático** ou **sem rota · mapeie**.
- Para mapear não é preciso selecionar a Dungeon: o gravador identifica em qual você entrou e salva o modelo para ela. Escolher uma Dungeon sem rota e ligar o modo Dungeon não troca mais para a Fornalha sem avisar: o bot para e pede o mapeamento.
- Dungeons 1.5.1. Atualize o Bot Completo e recarregue.

## 3.30.4

- Passo a passo de mapeamento no painel. Em **Modo → Dungeon → Como mapear**: clique em **Mapear esta Dungeon** fora da Dungeon, entre nela (a gravação começa sozinha), faça a partida inteira até os 100% e o baú, saia e clique em **Salvar como modelo da Dungeon** e em **Voltar ao bot**. O painel de gravação mostra em que etapa você está. Grave uma partida só por modelo. Atualize o Bot Completo e recarregue.

## 3.30.3

- **Aprendizado de Dungeon** saiu do menu de Modo. A gravação fica em **Modo → Dungeon → Mapear esta Dungeon** (ou **Apagar e remapear**), que abre o mesmo gravador com a ajuda de poções, skills e Automático. Gravação de rotina continua no menu. Atualize o Bot Completo e recarregue.

## 3.30.2

- As opções de **Ajuda ao mapear** (Poções, Skills e buffs, Automático) agora também aparecem em **Modo → Dungeon**, logo abaixo dos botões de modelo. Antes só existiam dentro do painel do Aprendizado. É a mesma configuração nos dois lugares. Atualize o Bot Completo e recarregue.

## 3.30.1

- **Ajuda durante a gravação** no painel do Aprendizado de Dungeon, com três opções independentes, todas ligadas por padrão: **Poções (sobrevivência)**, **Skills e buffs com inimigo perto** e **Automático do jogo nas lutas**. Usa os limites de poção e as teclas de skills e buffs de Ajustes. Você continua escolhendo o caminho. Os cliques do bot não viram ações gravadas, mas o deslocamento feito pelo Automático entra no trajeto. A ajuda segue ativa com a gravação pausada e só desliga o Automático que ela mesma ligou.
- Atualize o Bot Completo e recarregue. Sem mudanças em gastos, builds, tiers ou pontos.

## 3.30.0

- **Dungeon com rota gravada.** Em **Modo → Dungeon → Mapear esta Dungeon** (ou **Modo → Aprendizado de Dungeon**), entre na Dungeon e faça uma partida completa manualmente. No painel do Aprendizado, clique em **Salvar como modelo da Dungeon** e depois em **Voltar ao bot**. A partir daí o modo Dungeon refaz o seu trajeto, aperta os mesmos botões do HUD e repete os cliques no campo. Quando aparece monstro perto, luta como antes e depois retoma a rota. Se a rota travar ou terminar antes dos 100%, o modo automático assume o que faltar.
- **Dungeons novas**: uma Dungeon que o bot ainda não sabia fazer passa a aparecer no seletor como **rota gravada** quando houver modelo dela.
- **Exportar e importar** em Modo → Dungeon. Importa um modelo exportado por outro jogador ou o JSON bruto do Aprendizado. Arquivos fora do formato são recusados.
- **Apagar e remapear** remove a rota gravada local e abre o Aprendizado para gravar de novo. **Seguir a rota gravada quando houver** pode ser desmarcado para voltar ao automático.
- **Modelos compartilhados**: arquivos colocados em `modelos-dg/` entram embutidos no script e aparecem para todos que atualizarem. Um modelo local tem prioridade sobre o embutido. Veja `modelos-dg/README.md`.
- Dungeons 1.5.0. A rota é simplificada sem se afastar mais de 28 px do trajeto gravado (Tumba real: 1.663 amostras em 781 pontos, 22 px de desvio máximo). A reprodução foi testada com a gravação real da Tumba e em simulação; ainda não foi observada numa partida completa no jogo. Sem gastos novos; cada partida usa uma chave, como antes. Atualize o Bot Completo e recarregue.

## 3.29.1

- **Chefes + Pescaria** só volta a pescar no mesmo dia depois de juntar **200 minhocas** na Caçada (antes 20). Atualize o Bot Completo e recarregue o jogo. Sem outras mudanças.

## 3.29.0

- **Valtor anunciava itens pelo preço em Denário.** O formulário de venda abre em Denário e o bot lia a média antes de a troca para Ouro valer. Resultado: anúncios como Arco Veloz Épico por 94 de ouro (média 2.740) e Talismã Celeste por 158 (média 12.539). Agora o bot confere que Ouro está marcado e que a média foi atualizada antes de ler; se não confirmar, pula o item. Também nunca anuncia abaixo de 30% da tabela da categoria.
- **Funções → Liberar banca sozinho** (ligada por padrão). Em cada rodada de vendas, antes de anunciar: cancela e reanuncia anúncios 30% ou mais abaixo da média do jogo (preço errado) e 5% ou mais acima (alguém vendeu mais barato); com a banca cheia, libera os parados há mais de **Ajustes → Banca · dias sem vender** (padrão 2), dos mais baratos para os mais caros; renova o que volta pelo Correio em menos de 24 h. No máximo **Banca · cancelar por rodada** (padrão 3), nunca com a mochila 95% cheia e nunca o mesmo item duas vezes em 24 h.
- **Modos combinados** (Chefes + Upar, Chefes + Mineração, Chefes + Pescaria) agora param a espera para vendas, ovos e reposição de poções, do mesmo jeito que param pelo chefe. Antes nada disso rodava e a mochila, a banca e o estoque de poções se esgotavam. Na Pescaria, espera a linha terminar para não perder a isca.
- **Sem ouro para poções**: liga sozinho o farm de poções no mapa mais fácil até 250 de cada tipo, mesmo com a função Farmar poções desligada e nos modos combinados. Os chefes ficam pausados durante o farm e voltam ao terminar. Aviso no ntfy.
- **Poções nos chefes T3+**: a antecipação de **Vida T3+** (padrão 85%) passa a valer para todos os chefes globais T3 ou acima (Vulkaris, Lichmor, Sangrael, Cristalith, Asurak, Abyssor, Muralthor e os T4), não só Lichmor e Vulkaris. Nessas arenas a vida pode beber a cada 50 ms em vez de 100 ms. O jogo não tem recarga de poção fora do PvP. Consumo maior nessas lutas; a reserva de 50 poções continua.
- **Chefes + Pescaria** volta a pescar no mesmo dia quando junta 20 minhocas na Caçada, sem repetir o aviso de fim do dia. Limite diário e pesqueiros esgotados continuam encerrando o dia.
- Chefes 2.13.0 e Upar 0.32.0. Gastos: ouro em poções (já existia), possíveis taxas de anúncio ao reanunciar no Valtor. Sem mudanças em builds, tiers ou pontos. Atualize o Bot Completo, recarregue o jogo e religue **Anunciar no Valtor** em Funções se tiver desligado.
- Validação: 274 testes JavaScript e todos os `test-*.js` passaram. Leitura da banca conferida no jogo; o ciclo completo de cancelar e reanunciar ainda não foi observado em partida.

## 3.28.6

- **Chefes + Pescaria parou de recarregar o jogo à toa.** Durante a pesca, o painel continuava mostrando "abrindo a lista de chefes". O detector de travamento entendia isso como 2 min parado, tentava destravar e, na terceira vez em 10 min, recarregava a página no meio da pesca (aviso "ARC: recarregando o jogo · travou 3 vezes em 10 min"). Agora a pesca mostra a fase atual (lançando, aguardando mordida, fisgando, puxando), e Pescaria, Aguardando favorito, Favorito nasceu e Somente World Boss contam como estados normais. Uma lista de chefes realmente presa continua sendo detectada.
- Chefes 2.12.1. Sem mudanças em builds, tiers, pontos, gastos de ouro ou iscas. Atualize o Bot Completo e recarregue o jogo.

## 3.28.5

- **O painel não depende mais da aba CAPTCHA para abrir.** Antes, se o Observador demorasse mais de 10 s ou falhasse, Modo, Rotina, comandos pelo celular e Chat não eram montados. Agora o painel espera até 60 s e a aba CAPTCHA entra quando ficar pronta.
- **Nova opção Ajustes → Recarregar sozinho se parar** (ligada por padrão). Com o bot ligado e sem nenhuma mudança no painel por 15 min, recarrega a página uma vez e o bot volta ligado. Não age com CAPTCHA na tela, em luta, dungeon, sorteio ou esperas por chefe. No máximo uma recarga a cada 30 min e três a cada 6 h; depois só avisa no ntfy. Desligue em Ajustes se preferir controlar manualmente.
- **Agenda da Rotina**: uma falha ao trocar de atividade (ex.: dungeon ainda não carregada) passa a aparecer no log em vez de interromper a agenda em silêncio.
- **Grupo**: marcas de ordens `@vem`/`@f5` com mais de um dia são apagadas ao carregar, e uma marca corrompida não gera mais erro a cada 500 ms.
- Testes desatualizados ajustados ao comportamento atual (13 funções no seletor, Pontos visível em Chefes + Upar, `/f5` e `/vem` no Grupo e `/reload` local). Validação: **263 de 263 testes JavaScript** e todos os `test-*.js` passaram; build reproduzível conferido.
- Sem mudanças em builds, tiers, distribuição de pontos, gastos de ouro ou no solver. Atualize o Bot Completo e recarregue.

## 3.28.4

- **Lichmor e Vulkaris** ganham um limite próprio de vida de 85% nos quatro modos de chefes globais e na Rotina. Ajuste em **Ajustes → Poções → Vida T3**. Zero desativa a antecipação. O ajuste nunca reduz um limite normal mais alto.
- **Economia**. Com 50 poções de vida ou menos, estoque desconhecido ou fora dessas arenas, vale o limite normal. T1, T2, outros chefes, mana, resistência, recargas e regras de compra permanecem iguais. O consumo extra nas duas arenas pode aumentar o custo de reposição. Sem mudanças em builds ou pontos.
- Atualize o Bot Completo e recarregue o jogo. O ajuste já vem configurado.

## 3.28.3

- **World Boss + Pescaria** agora aparece como **Chefes + Pescaria** no painel e na Rotina. As configurações salvas, a prioridade dos favoritos e os avisos ntfy continuam iguais.
- Atualize o Bot Completo e recarregue o jogo. Não é preciso selecionar o modo novamente.

## 3.28.2

- Corrigida a primeira leitura de um membro em sala desconhecida, como uma arena. A revisão do grupo continua para os demais jogadores e reconhece o retorno ao campo. Vale em Upar, Chefes + Upar e nas atividades equivalentes da Rotina.
- Atualize o Completo e recarregue. Sem mudanças no painel, nos presets, nos tiers ou nos gastos de pontos e ouro.

## 3.28.1

- **Chefes + Upar** herda o preset de pontos salvo no Upar quando as builds coincidem. Vale para as duas atividades na Rotina. O controle Pontos fica visível nos dois modos. Manual interrompe os gastos nos dois. Builds divergentes suspendem a distribuição no misto sem apagar o plano.
- **Atenção ao atualizar**. Um plano já ativo passa a gastar pontos e, em maestrias, ouro no campo entre chefes. Só Farm com atributos da Build 1 altera INT e VIT compartilhadas. Os planos e custos dos tiers 1 a 3 foram preservados. A entrada em chefe interrompe novas compras. Os outros modos não ganharam autorização para distribuir.
- **Painel** com abas ilustradas e botão flutuante de 46 px. Verde com ▶ indica ligado e âmbar com Ⅱ indica pausa. Clique para abrir, arraste para mover. Ajustes permite escolher a opacidade de 25% a 100% (padrão 85%). A posição do botão é independente da posição do painel.
- Atualize apenas o Bot Completo e recarregue. Para evitar gastos automáticos, pause antes da atualização e escolha Manual em Pontos.

## 3.28.0

- **World Boss + Pescaria** chega à aba Modo e à Rotina. O bot verifica os favoritos antes de pescar, interrompe a pesca 10 segundos antes de um nascimento previsto ou ao receber o aviso de nascimento de um favorito e só volta após conferir a lista novamente. A build do modo vale para as duas atividades, com Build 1 por padrão.
- **Pescaria e modo combinado** usam lotes menores quando restam poucas iscas. O modo combinado mantém os chefes ativos ao esgotar as minhocas, atingir o limite ou acabar os pesqueiros. Mochila cheia, bloqueio ou 90 segundos sem progresso suspendem a pesca sem anunciar uma conclusão.
- **ntfy** avisa no primeiro lançamento e no encerramento por personagem e dia de Brasília. Pausas para chefes não repetem os avisos. Use o tópico existente e habilite Avisos no celular.
- Atualize o Completo e recarregue. Em Funções, habilite a entrada nos favoritos. Não há compra de iscas, redistribuição de pontos ou mudança de tier.

## 3.27.0

- Em **Funções → Manter a Caçada ligada**, a preferência passa a valer durante a Mineração, Chefes + Mineração e a coleta no Upar, inclusive na Rotina. O bot inicia as ondas e tenta retomá-las após uma queda quando a opção está ligada. Upar deixa de reativar a preferência desligada. Dungeon e Pescaria continuam interrompendo as ondas.
- Atualize o Bot Completo e recarregue o jogo. Mineração e Chefes + Mineração escolhem setores ainda não examinados entre 20,22 e 185,116 conforme a posição e a tela, sem seguir cliques gravados. A troca de servidor ao final vem ligada para personagens solo. Desmarque em Modo para permanecer no servidor atual.
- O retorno ao Osric em 20,12 ocorre só após a quebra. Mesmo com 1 de durabilidade restante é possível continuar minerando. Inclui leitura visual de jazidas de níveis 3 a 5. O conserto opcional, antes restrito a Chefes + Mineração, usa a mesma preferência nos dois modos. Confira o limite por pagamento. Não há mudança no teto, builds, tiers ou pontos.
- Os extremos da região vieram de uma gravação manual. A coleta, o retorno e a troca de servidor foram simulados, ainda sem validação automática no jogo.

## 3.26.0

- Atualize o Bot Completo e recarregue a aba. Em **Modo → Gravação de rotina**, aplique o modo para gravar uma demonstração manual com as automações pausadas. Use **Marcar etapa** para notas opcionais e **Finalizar e baixar JSON** antes de fechar a aba.
- A gravação local inclui trajeto, cliques, menus reconhecidos, Esc e setas. Pode ser pausada e retomada na mesma aba. O aprendizado de Dungeon mantém seus dados separados. Sem mudanças em builds, tiers, pontos ou gastos de ouro.

## 3.25.0

- Atualize o Bot Completo e recarregue. Em Chefes + Mineração, o conserto com Osric é opcional e vem desligado. Se ativado, procura o Ferreiro com até 5% de durabilidade e permite gastos repetidos de até 3.200 de ouro por conserto por padrão. O teto é configurável.
- Verifica a recuperação da ferramenta antes de voltar à coleta e mantém a prioridade dos chefes. Sem mudanças em builds, tiers, distribuição de pontos ou mineração avulsa. Testado com simulações e captura do jogo, ainda sem validação em partida.

## Documentação sem alteração de versão

- **OCR no Windows** — [Como verificar a tarefa ARC-OCR após o login](README.md#ocr-encerrado-após-o-login). Documentado o ajuste local para executar a tarefa sem console usando `pythonw.exe` quando houver interrupção com `0xC000013A`. O instalador ainda registra `python.exe`. Cada PC afetado precisa conferir a ação no Agendador. Nenhuma mudança no userscript, no leitor OCR ou no Linux.

## 3.24.1

- O Bot Completo verifica o OCR local a cada 10 segundos. Se o serviço voltar ou a sessão estiver encerrada com o bot ligado, ele inicia uma sessão automática sem precisar desligar e ligar o bot.
- A verificação preserva sessões ativas e pausadas, respeita o botão Desligado e não inicia em Sobrevivência. O serviço do Windows continua separado.
- Atualize o Completo no Tampermonkey e recarregue o jogo. Sem mudanças em builds, tiers, pontos ou gastos de ouro.

## 3.24.0

- Atualize somente o Completo, recarregue e ligue Chefes + Mineração. A agenda em memória registra os prazos absolutos exibidos pelo jogo para cada favorito e interrompe a coleta **dez segundos antes do próximo**. Mantém a lista aberta na espera final e relembra os horários após luta/sorteio. Próximo favorito e horário aparecem no painel/log. Chefes 2.12.0 mantém o controlador ativo sem abrir janelas a cada segundo e aguarda a lista ainda carregando sem reabri-la.
- Avisos nativos de nascimento de favoritos antecipam a consulta, inclusive de eventos aleatórios. Mudanças nos favoritos, relógio voltando e retorno após longa interrupção invalidam os horários. Dados ausentes/vencidos usam reconsulta em até um minuto; carregamento e chefe vivo sem entrada disponível usam 15 segundos. Não confunde o prazo de desaparecimento de um chefe vivo com seu próximo nascimento.
- Corrige abertura de Menu/Profissões: seleciona o botão visível correto em vez do contêiner `.rtp-menu`, com alternativa pela ação nativa de abrir Profissões. Reconhece `#profBox` durante Carregando, sem repetir a abertura, e volta a Mineração/Início quando necessário. Dá tempo para os dados de XP/durabilidade chegarem e inclui o diagnóstico da abertura no erro final.
- Reconhece Minas Profundas pelo mapa ativo e mantém a coleta no local sem pedir outra viagem. Fora das Minas, usa o botão nativo de viagem após conferir a ferramenta. Reconhece o texto atual de picareta quebrada mesmo sem contador de durabilidade.
- Mantém a perseguição opcional da 3.23.0, builds, tiers, skills/buffs, pontos e gastos de ouro. Compra inicial de picareta continua opcional, desligada por padrão, por 5.000 de ouro. Solver Python sem alterações. Validação por simulação, sem sessão real no jogo nesta entrega.
- Validação: **244 de 247 testes JavaScript passaram**, com as mesmas três falhas antigas de comandos remotos `/f5`/`/reload`. Testes novos usam os seletores atuais do painel e cobrem abertura nativa/fallback, Carregando por cinco segundos, já nas Minas sem viagem, troca para Início, agenda longa sem abrir janelas, interrupção dez segundos antes, evento aleatório, favoritos alterados e controlador parado. Sintaxe e build reproduzível conferidos.

## 3.23.0

- Atualize somente o Completo e recarregue. Nova opção **Funções → Aproximar e perseguir chefes**, desligada por padrão, com preferência salva e alteração imediata. Aproxima da posição atual do chefe e acompanha novos deslocamentos em Chefes globais, Chefes de mapa, Upar, Chefes + Upar e Chefes + Mineração, inclusive pela Rotina. Não persegue mobs comuns nem muda a navegação de Dungeon.
- Chefes 2.11.0 e Upar 0.31.1 não religam o Automático enquanto o novo motor está aproximando. Ao chegar perto, libera o combate normal. Pausa, morte, sorteio, alvo indisponível e troca de iframe encerram a rota própria; após cinco segundos sem avanço, retoma o combate e espera cinco segundos para tentar outra aproximação. Usa o caminho nativo do jogo; a coleta do baú mantém seu fluxo anterior.
- Corrige o loop de Chefes + Mineração que podia reabrir a lista a cada segundo e interromper Menu → Profissões antes de viajar às Minas. Fecha pelo controle do contêiner de Favoritos, reserva cinco segundos para a coleta após cada consulta sem favorito e suspende cliques de mineração durante as consultas. Autorização sem renovação expira em até oito segundos; falha de fechamento fica explícita no painel/log.
- O novo teste com janelas que se substituem e carregam em etapas falhou na versão anterior por não concluir a viagem; com a correção chega às Minas, inicia a coleta e entra no favorito na consulta seguinte. Testes também cobrem controle de fechamento fora da janela de combate, preferência no menu, movimento do chefe, escala, distância, pausa, morte, sorteio, iframe substituído, travamento e convivência com o Automático. Sem sessão real no jogo nesta entrega.
- Preserva padrões de skills/buffs, builds e tiers, distribuição de pontos e gastos de ouro. No modo misto, a compra inicial de picareta continua opcional, desligada por padrão, por 5.000 de ouro. Solver Python sem alterações.
- Validação: build reproduzível e sintaxe conferidos; **229 de 232 testes JavaScript passaram**. Permanecem as mesmas três falhas antigas dos comandos remotos `/f5`/`/reload`, sem alteração nesta entrega.

## 3.22.0

- Novo **Chefes + Mineração**: atualize o Completo, recarregue, escolha o modo e aplique. Usa os favoritos globais existentes; na espera, compartilha o motor de Mineração no primeiro andar das Minas Profundas. Chefes 2.10.0 interrompe a rota antes de entrar e durante luta/sorteio; o coletor só age com autorização recente da busca dos favoritos e relê a profissão após cada interrupção.
- Problemas de ferramenta, lotação, limite horário ou coleta suspendem somente a mineração, mantendo os chefes ativos. O painel/log informa o motivo. Corrija e pause/ligue para tentar novamente. O modo separado Mineração mantém sua parada completa nesses casos. A Caçada não religa no modo misto.
- Corrige jazidas detectadas por imagem sem horário de leitura: agora são reconhecidas como recentes e podem interromper uma busca em movimento. Impede usar um rótulo de canvas substituído para clicar no mapa seguinte, mesmo com dimensões iguais.
- Build própria com padrão **1** nas duas atividades; as escolhas antigas de outras builds são preservadas. Sem distribuição de pontos, compra de maestrias ou farm de poções na espera. Compra inicial de Picareta de Ferro continua desligada por padrão; quando autorizada, pode gastar **5.000 de ouro**, sem repetir a solicitação na mesma sessão. Tiers, requisitos de nível e solver Python permanecem iguais.
- Testes simulam favoritos, cancelamento da coleta, luta/sorteio, retorno às Minas, pausa, lotação, picareta, limite horário, configuração/agenda, autorização expirada, leitura visual durante deslocamento e troca de canvas. Nenhuma sessão real no jogo foi executada nesta entrega.
- Build reproduzível e sintaxe do Completo conferidos. **215 de 218 testes JavaScript passaram**; as três falhas de comandos remotos `/f5`/`/reload` também foram reproduzidas na main anterior. Os 12 cenários do novo teste de Chefes + Mineração passaram.

## 3.21.1

- O padrão de combate passa a ser **buffs: X** e **habilidades: 4,5,6,7,Q,E,Z**, compartilhado pelos modos do Completo. Inclui Chefes 2.9.14 e Dungeon 1.4.3, com os mesmos padrões nos scripts separados.
- Atualize o Completo e recarregue. Configurações salvas são preservadas: para aplicar também num perfil já configurado, ajuste as duas listas em **Ajustes**. Novas configurações recebem o padrão automaticamente.
- Sem alteração na seleção de builds, tiers, distribuição de pontos ou gastos de ouro. O solver Python não precisa ser atualizado.
- Build reproduzível e sintaxe dos scripts conferidos. Dos 101 testes JavaScript executados, 98 passaram; as mesmas três falhas de comandos `/f5`/`/reload` foram reproduzidas na main anterior. Sem teste ao vivo nesta alteração.

## 3.21.0

- Atualize o Completo e recarregue. Inclui as correções de servidor do `@vem` da 3.20.1 e as cartas de chefe da 3.20.2. O **spot atual salvo** em Ajustes agora também é usado por **Upar e Chefes + Upar** quando o personagem está no mesmo mapa: o bot vai às coordenadas salvas e permanece farmando ali.
- Nesse mapa, o ponto salvo tem prioridade sobre densidade, disputa, baixo XP e ausência da lista recente de jogadores. Salvar outra coordenada atualiza o destino. Nos demais mapas, ao apagar o spot ou com coordenadas inválidas, a escolha automática continua normalmente; o bot não viaja até o mapa salvo apenas por causa dessa regra.
- O diagnóstico e o painel identificam **spot salvo**. O farm de poções mantém o comportamento existente. O teste `test-spot-salvo.js` executa a função real de navegação de spot e cobre permanência, disputa, falta de dados, mudança de mapa e retomada automática.

## 3.20.2

- Atualize o Completo e recarregue. Inclui o motor de Chefes 2.9.13. Em **Usar buffs e habilidades**, o bot também usa as cartas de chefe equipadas no Grimório, nas vagas de teclas padrão `0`, `-` e `=`.
- Em Upar, Chefes + Upar, chefes de mapa e globais, verifica as cartas na rotina de combate. Alterna as vagas prontas quando termina a invocação anterior. Ignora vagas vazias, desativadas ou em recarga, com intervalo mínimo de três segundos entre tentativas. Não equipa cartas nem muda as teclas.
- Testes simulados cobrem as três vagas, bloqueios, rotação e continuidade das habilidades. Na verificação ao vivo as vagas estavam vazias.

## 3.20.1

- Atualize o Completo em cada cliente, principalmente nos que ficaram em outro servidor, recarregue e envie uma nova ordem. O módulo Upar 0.30.1 está incluído.
- `/vem` pelo ntfy e `@vem` no Grupo aceitam o servidor do líder por nome ou número. A convocação pode iniciar a troca antes de conhecer o mapa. O bot confere líder, grupo e servidor novamente antes de confirmar, registra a tentativa e procura o campo acessível após o reencontro.
- Se o jogo desfizer a PT, o cliente aguarda até cinco minutos por convite do mesmo líder no servidor de destino. Não envia convites automaticamente.
- Testes simulados cobrem Gama → Ômega com e sem mapa, servidor numérico, líder offline e mudança de destino durante a seleção. A transferência real entre clientes ainda precisa de validação.

## 3.20.0

- Atualize o Completo somente após validar e recarregue. Inclui `@vem`, `@f5`, `/reload` e o Farm sem ouro da 3.19.0. Na PT fixa, **somente o líder** convoca o grupo automaticamente quando um ou mais integrantes fixos online permanecem **15 segundos** marcados em outro campo de Up, inclusive quando esse estado estiver incorreto e o jogador estiver visível por perto.
- A convocação só ocorre com o líder no mapa comum/fixo e usa o botão nativo **Convocar o grupo**. Se o estado corrigir antes do prazo, nenhuma ação é feita. Offline, Caçada, outro servidor, arena, terceiros fora dos quatro nicks e Hitmaker não disparam a regra.
- Há no máximo uma tentativa automática por minuto, além do cooldown nativo do jogo. O objetivo é ressincronizar a PT sem convocação em rajada. Testes cobrem divergência estável, correção antes do prazo, liderança, arena, Caçada, servidor, terceiros e cooldown; nenhuma convocação real é enviada pela suíte. No jogo, todos no mesmo mapa geraram zero chamadas em 20 segundos. A main 3.19.0 já apresentava três falhas antigas de teste sobre `/f5`/`/reload`; não foram alteradas nesta entrega.

## 3.19.0

- Atualize o Bot Completo em cada navegador e recarregue o jogo. O módulo Upar 0.29.1 já está incluído.
- Qualquer membro do Grupo pode enviar `@vem` para ligar Upar e seguir o líder, mesmo com o bot desligado. Desativa a agenda e prioriza o líder sobre mapa fixo, PT fixa e a preferência de troca automática de servidor. Mantém os requisitos do jogo. `/follow off` encerra o acompanhamento.
- `@f5` recarrega os clientes do grupo. Ignora histórico e repetições em dez segundos. Use apenas em grupos de confiança.
- **Mudança no ntfy** — `/vem` e `/f5` enviam as ordens ao Grupo. Para F5 individual use `/reload` ou o novo botão **F5 local**. Botões F5 de notificações antigas podem enviar a ordem coletiva.
- Upar, Build 1, Farm INT → VIT, T1–T3 de todas as classes. Quando o jogo indica ouro insuficiente, reserva os pontos das compras pendentes anteriores e adianta apenas habilidades do preset com custo zero em ouro confirmado. Na próxima verificação retoma a primeira prioridade pendente. Mantém o gasto normal de ouro quando disponível.

## 3.18.0

- Atualize o Completo e recarregue. Na PT fixa formada, **somente o líder** publica/atualiza o anúncio nativo enquanto houver vaga. O objetivo acompanha o mapa comum ou o mapa fixo configurado e o recado é **PT fixa**. Vale no Upar e no Chefes + Upar com o motor compartilhado da 3.17.0.
- A renovação respeita o limite nativo de **uma publicação/atualização a cada 10 minutos**. PT 6/6, perda da liderança, bot pausado, outro modo, Hitmaker ou party sem outro integrante fixo não anunciam. Se o quadro já estiver aberto manualmente ou o botão estiver em recarga, o bot aguarda.
- O bot usa o controle Publicar/Atualizar do jogo, sem `sendChat` e sem chamada direta ao endpoint. O próprio servidor pode divulgar o anúncio no chat Geral conforme a regra nativa.
- Testes simulam publicação, renovação após dez minutos, prevenção de duplicidade, PT cheia, liderança, pausa, Hitmaker e recarga. Na instalação real antes da integração da 3.17.0, com Caio líder e vaga, o anúncio ficou com recado **PT fixa**, objetivo Picos Gelados e recarga de 9 minutos; não houve repetição em rajada.

## 3.17.0

- Atualize o Bot Completo pela main, recarregue e escolha **Modo → Upar ou Chefes + Upar → Mapa de caça**. Cada modo guarda **Automático** ou **Mapa fixo** e seu próprio destino. Automático mantém a progressão atual e é o padrão na migração; mapa fixo não muda por nível, Follow ou comparação de XP e é retomado após voltar à cidade/chefes. O seletor de Chefes de mapa permanece independente. Aplicar e Play/F8 reconhecem as novas escolhas.
- Upar 0.28.0 remove a rotina de caça separada do modo misto: Chefes + Upar passa pelo mesmo motor de progressão, PT fixa, grupo, spots, missões e combate. Mantém a lógica da 3.15.0 pelo menor nível da PT e a limpeza de terceiros offline da 3.16.0, também durante a espera do modo misto. Destino fixo respeita nível e acesso; indisponibilidade pausa com o motivo, sem trocar para outro mapa. No automático, indisponibilidade sem requisito de chefe permite usar um mapa anterior acessível.
- Chefes 2.9.12 revoga a tarefa de campo antes de entrar num favorito, inclusive se uma nova autorização já tiver chegado enquanto um await antigo termina. Chefe de progressão já iniciado e seu baú são concluídos antes de retomar favoritos. Luta/sorteio global e pausa suspendem o campo; depois retoma a escolha salva do modo misto.
- Grupo, PT fixa, troca de servidor e Modo Combate passam a ficar disponíveis também no painel do modo misto e usam as preferências existentes. Revise PvP automático no Nv 50+. Manutenção e compras de poções usam as opções salvas em Funções; compras habilitadas podem gastar ouro. A distribuição de atributos/habilidades/maestrias continua exclusiva de Upar. Builds (Build 1 padrão em Upar/misto), tiers e custos das ações permanecem iguais. Solver Python sem alterações.
- Preserva nas fontes as correções de classe nas notificações da 3.15.1; a versão do painel e do metadado passa a vir novamente da fonte única do build, incluindo a correção da 3.15.2. Os 200 testes JavaScript passaram: simulam preferências independentes, mapas fixos, retorno à cidade, menor nível da PT em ambos os modos, cancelamento de viagem, favorito/CAPTCHA e baú de progressão. Sem rodada real no jogo nesta entrega.

## 3.16.0

- Atualize o Completo e recarregue. Inclui as correções da main até 3.15.2. Em uma PT fixa já formada, o personagem atual que for líder pode remover automaticamente **somente terceiros fora de Caio, VIRUS, 3nvull e Unm4ker** depois de 30 segundos offline contínuos.
- Reconexão antes do prazo zera a contagem. Integrantes fixos offline nunca são removidos; terceiros online permanecem. Membros não líderes não executam kick, e Hitmaker/outros usuários fora da equipe ignoram a regra mesmo com PT fixa marcada.
- O kick usa o nick exato e aguarda a resposta do jogo; recusa não é registrada como remoção. Os testes simulam prazo, reconexão, liderança, integrante fixo offline, terceiro online e Hitmaker. Nenhum kick real foi executado na validação.
- Sem mudança de builds, tiers, pontos ou ouro.

## 3.15.0

- Atualize o Completo e recarregue. PT fixa agora funciona por **integrantes, não por liderança**: Caio pode ser membro ou líder, e qualquer party contendo outro integrante fixo é preservada. O próprio Caio também fica protegido quando está com VIRUS, 3nvull ou Unm4ker.
- A regra só atua quando o personagem atual é Caio, VIRUS, 3nvull ou Unm4ker. Hitmaker e outros terceiros ignoram PT fixa mesmo com o checkbox salvo. Com a opção ativa, os quatro não aceitam convites nem anúncios de grupos comuns; convites de qualquer integrante fixo são aceitos dentro do limite de 20 níveis.
- O mapa do Upar passa a ser o melhor liberado pelo **menor nível válido entre os integrantes fixos presentes**. Os mais altos podem voltar de mapa e ficam com a punição de XP do campo inferior, ajudando os menores a alcançar o grupo e evitando que a diferença ultrapasse 20. Nível desconhecido segura a navegação; integrante ausente e terceiros não bloqueiam.
- Follow não pode desfazer uma PT fixa ao trocar de servidor nem levá-la a um mapa diferente do destino comum. Trocar de uma party comum para uma fixa exige duas leituras do anúncio. Play/F8 agora detecta PT fixa e todas as opções de grupo pendentes.
- A matriz de testes percorre os quatro personagens como usuário e como outro integrante/líder, Hitmaker com a opção ligada, diferença de 20/21 nos convites, mapa comum subindo de 35 para 36/40, retorno do mais alto e Follow. Sem mudança de builds, tiers, pontos ou ouro.

## 3.14.1

- Atualize o Bot Completo pela main e recarregue. O motor Dungeon 1.4.2 mantém quebráveis da Tumba pendentes até confirmar a morte do objeto; nas paredes, exige também a abertura real da passagem no mapa. Aproxima pelo lado acessível e não aplica o prazo genérico de 40 segundos nem conclui o alvo apenas por proximidade ou desaparecimento do ator.
- Sem dano por 15 segundos, tenta outra posição de ataque. Após três tentativas sem avanço, pausa sem registrar conclusão; se a parede morreu e a passagem não abriu em 10 segundos, pausa com esse motivo. Pausar e retomar reinicia o prazo da tentativa. A busca de pontos junto à parede reutiliza áreas conectadas do mapa para evitar repetir caminhos impossíveis.
- Confirmar a abertura recoloca moedas e baús ignorados na busca. Baús sem confirmação continuam pendentes após duas tentativas; na Tumba, a coleta é conferida pelo estado individual do minimapa, evitando considerar outro aumento do contador como prova de abertura daquele baú.
- Os 189 testes JavaScript passaram. Regressões simuladas cobrem a parede inicial, o primeiro ataque insuficiente, alvo com mais de 40 segundos, abertura atrasada, ator desaparecido, tentativas por posições diferentes, coleta de moeda/baú e retomada após pausa. A rodada real desta versão ainda precisa ser conferida.
- Nenhuma configuração nova; solver Python, builds, tiers, pontos, ouro e consumo de chaves permanecem iguais. Preserva PT fixa e progressão por nível da 3.14.0.

## 3.14.0

- Atualize o Completo e recarregue. Em **Upar → Grupo e combate em campo**, o novo checkbox **PT fixa · Caio, VIRUS, 3nvull e Unm4ker** fica desmarcado por padrão. Sem ele, o modo solo não usa a prioridade nem a proteção da PT do Caio.
- Com PT fixa ativa, as regras da 3.13.0 passam a valer: prioridade para convites/anúncios do Caio, proteção contra saída automática quando a diferença é de até 20 níveis e validações de nick, vaga, faixa e party.
- A troca de mapa no Upar só ocorre depois que todos os integrantes fixos presentes na PT — Caio, VIRUS, 3nvull e Unm4ker, exceto o próprio personagem — têm o nível mínimo do destino. Nível desconhecido aguarda; quem não está na PT e jogadores fora dessa equipe não bloqueiam. O Follow respeita a mesma condição.
- Marcar PT fixa ativa Gerenciar grupo; desmarcar Gerenciar grupo desativa PT fixa. Sem mudança de builds, tiers, pontos ou ouro. Inclui as correções da Tumba 3.13.1. Testes cobrem o limite exato do nível, integrantes presentes/ausentes, solo, Follow e persistência do checkbox.

## 3.13.1

- Atualize o Bot Completo pela main e recarregue a aba. O motor Dungeon 1.4.1 entra na câmara antes de ligar o Automático e usar skills contra o chefe. A posição atual de um chefe que veio até a ponte não substitui o destino fixo da sala. Se o personagem sair da câmara durante a luta, volta para dentro antes de retomar os ataques. Mantém a verificação de poções a cada 100 ms e pausa se não conseguir entrar ou avançar por 12 segundos.
- Corrige a última estátua da Tumba: empurra primeiro para a esquerda, usando a faixa lateral, e depois desce à placa. Escolhe posições de apoio que respeitam as paredes e o tamanho do personagem, aproxima com movimentos curtos e ajusta o alinhamento lateral para alcançar o empurrão. Continua exigindo confirmação da placa pelo jogo e mantendo as pausas por posição inválida ou falta de avanço.
- Os 177 testes JavaScript passaram. Regressões simuladas cobrem a aproximação da última estátua por três lados, as três placas com colisão do corpo/estátua, entrada na câmara nas três dungeons, retorno após cair na ponte, chefe fora da sala e passagem bloqueada. Não foi realizada uma rodada automática no jogo nesta versão.
- Nenhuma configuração nova; solver Python, builds (Dungeon mantém Build 2 configurável), tiers, pontos, ouro e consumo de chaves permanecem iguais.

## 3.13.0

- Atualize o Completo e recarregue a aba. Upar 0.24.0 prioriza a party cujo líder é exatamente **Caio** quando a diferença entre os níveis é de até 20, inclusive 20. Estando nessa PT, a decisão automática não sai por XP, inatividade, outra sala, Caçada, líder offline ou outro servidor. Nível temporariamente desconhecido mantém a PT por segurança; 21 níveis confirmados restauram a regra normal.
- Solo, o bot aceita convite identificado do Caio sem exigir proximidade ou mesmo mapa. O quadro prioriza anúncios válidos do Caio em qualquer mapa, mesmo com uma vaga em outro servidor. PT cheia, faixa incompatível, nick parecido e dados divergentes são ignorados. Para sair de outra PT, exige um anúncio válido do Caio; a troca remota mantém duas leituras e as opções de grupo/servidor.
- As decisões agora incluem o ID da party para invalidar uma leitura antiga se o grupo mudar. A saída automática aguarda a resposta do jogo e não registra sucesso quando é recusada.
- Sem alteração de builds, tiers, pontos ou ouro. Inclui as dungeons Galeria e Tumba da 3.12.6. Os cenários estão em `test-grupo.js`; a conta disponível é do próprio Caio, portanto a proteção entre dois personagens foi validada por simulação.

## 3.12.6

- Publicado na main: atualize o Bot Completo, recarregue e selecione **Modo → Dungeon → Tumba do Faraó Esquecido**. O motor Dungeon 1.4.0 adiciona a Tumba, preservando Galeria e Fornalha. O README passa a orientar a atualização pela main; o código validado e a versão 3.12.6 permanecem iguais.
- Empurra as três estátuas pelas rotas mapeadas, usando as setas e a posição atual dos objetos; a segunda usa uma faixa lateral junto à parede. Só conclui cada empurrão quando a placa correspondente é ativada pelo jogo. Faz a sequência A5 → A3 → A7 → A6 → A4, busca quebráveis vivos e câmaras secretas, evita alavancas falsas e mímicos e guarda o baú de vitória para depois do chefe.
- A Tumba lê os blocos atuais pelo minimapa nativo para planejar portas e passagens. Pausa se essa leitura falhar, se uma estátua sair do trajeto, não avançar ou não houver objetivo alcançável por 90 segundos. Não altera a posição de objetos nem solicita abertura de portas ao motor. A saída continua condicionada aos 100% do HUD.
- Corrige a identificação de inimigos da onda da Galeria para aceitar `cacaId`, além de `mpId` e `id`.
- A nova gravação comprova conclusão manual em 100% com 8 moedas e 10 baús. Os 169 testes JavaScript passaram; os testes com o mapa gravado cobrem as três placas, sequência, portas, quebráveis, câmaras, baú de vitória, saída e pausa. A rodada automática completa ainda precisa ser validada no jogo.
- Solver Python e configuração de OCR permanecem iguais. Sem mudança nos padrões de build (Dungeon mantém Build 2, configurável), tiers, distribuição de pontos ou ouro. Entradas e repetição continuam gastando chaves pelo fluxo existente, com a Caçada em ondas bloqueada nesse modo.

## 3.12.5

- Atualize o Bot Completo, recarregue e selecione **Modo → Dungeon → Galeria Esquecida**. O motor Dungeon 1.3.0 adiciona a Galeria à lista, preservando a Fornalha e mantendo dungeons não mapeadas bloqueadas.
- A gravação manual enviada confirma 100%: 5 moedas, 8 baús, 4 alavancas, câmara secreta e Terrogar. A automação usa objetivos e estado atual do jogo; entra pela Entrada B somente quando o botão é liberado, busca os inimigos da onda e consulta a colisão real antes de considerar a barreira aberta. Não solicita abertura de portas ao motor.
- Testes com o mapa e as transições gravados cobrem câmara secreta, Entrada B, barreira, alavancas, baú de vitória, saída em 100% e pausa. A rodada automática completa ainda precisa ser validada no jogo.
- Sem mudança nos padrões de build, tiers ou distribuição de pontos/ouro. A entrada e a repetição continuam consumindo as chaves da Dungeon pelo fluxo existente, com a Caçada em ondas bloqueada durante esse modo.

## 3.12.4

- Atualize o Bot Completo e recarregue a aba. A Dungeon bloqueia a opção Manter a Caçada ligada, inclusive na Rotina completa. O bot confirma a parada das ondas antes da entrada e impede que a manutenção religue a Caçada entre partidas.
- A preferência salva para os demais modos é preservada. Sem mudanças em builds, tiers, gastos de pontos ou ouro.

## 3.12.3

- Atualize o Completo e recarregue. Em Upar, Build 1, o perfil Farm com INT e VIT verifica a prévia separada dos atributos e o saldo após confirmar cada lote de até 25 pontos. A distribuição funciona mesmo com habilidades em reserva.
- A identificação usa a classe, os ranks e o tier do herói ativo quando disponíveis. Mantém os presets de T1 a T3 e a ordem das compras. Com Farm completo selecionado, avisos reconhecidos de ouro e rank máximo de maestria podem ser confirmados automaticamente. Esses gastos podem exigir Pedra para reverter. Manual não gasta pontos.
- Testes simulados em `test-farm-atributos.js` com 87 pontos, as seis classes, pausa, Manual e troca de build.

## 3.12.2

- O ntfy filtra os últimos dez minutos pelo servidor. A verificação usa o horário da resposta HTTP e deixa de depender do relógio do computador. A primeira consulta após atualizar ou reativar registra o histórico sem executar ordens anteriores. Aguarde a primeira consulta antes de reenviar o comando.
- No Upar automático, uma oferta de chefe de mapa fora da faixa que permanecer aberta por oito segundos pode ser cancelada para retomar a progressão. O Follow tem prioridade. Se o caminho estiver bloqueado pelo chefe local, o bot volta a procurá-lo pelo mapa.

- Atualize o Completo e recarregue a aba. O Upar 0.23.3 conta apenas entradas confirmadas na luta do chefe de progressão. Falhas de abertura e botões bloqueados deixam de consumir tentativas.
- Após três entradas confirmadas em cinco minutos, o log indica o tempo restante até a próxima tentativa. A espera termina pelo relógio. Sem mudanças de builds, gastos ou chat.

## 3.12.1

- Atualize o Bot Completo e recarregue todas as abas do jogo. O Upar 0.23.2 remove o envio de mensagens no grupo e a publicação de anúncios de líder que podiam aparecer no Geral. As opções antigas deixam de aparecer e são ignoradas mesmo em perfis já salvos.
- Convites, pedidos de entrada, Follow e leitura do chat do sistema continuam disponíveis. Sem alteração de builds, tiers ou gastos.

## 3.12.0

- Atualize o Bot Completo, recarregue o jogo e selecione **Chefes + Upar**. Marque favoritos no jogo e mantenha a entrada em chefes habilitada. O novo modo usa o Automático em um ponto de caça entre chefes globais e volta ao campo após a luta e o sorteio.
- A Sobrevivência fica ligada durante esse modo, sem alterar as preferências dos demais. Ajuste os limites das poções, usando zero para desativar cada tipo. Uma única build para campo e arena, por padrão Build 1. Sem compra automática, distribuição de pontos ou restrição nova de tier.

## 3.11.2

- Atualize o Bot Completo e recarregue a aba. No Follow, após trocar de servidor, o convite exige o nome exato do líder. Convites sem identificação ou com informações divergentes ficam para confirmação manual.
- Quando o grupo é recriado no destino, o Follow confirma o líder e o servidor antes de salvar o novo ID e retomar a navegação. A janela continua em cinco minutos. Motor Upar 0.23.1. Sem mudanças em builds, tiers ou gastos.

## 3.11.1

- Atualize o Bot Completo e recarregue a página. Para registrar uma partida manual, aplique **Aprendizado de Dungeon** antes de entrar. Os módulos automáticos ficam desligados. Baixe o JSON na mesma aba antes de fechá-la. A Tumba ainda não tem rota automática.
- Em Upar, selecionar Manual salva a escolha imediatamente e interrompe novos gastos automáticos com atributos, habilidades e maestrias. Play e F8 verificam mudanças no plano. As compras já enviadas ao jogo não são revertidas. Os padrões, builds e tiers da 3.11.0 permanecem disponíveis.
- Dungeon 1.2.1 reaplica as setas após 1,2 s de imobilidade longe do alvo. Recalcular a rota não reinicia o contador do botão Destravar, acionado após 9 s sem avançar e com pelo menos 30 s entre cliques.

## 3.11.0

- Atualize o Completo e recarregue a aba. Corrigido o loop que abria e fechava Menu ao preparar a Build: a sequência Menu → Habilidades agora espera a interface, não clica para fechar um Menu já aberto e escolhe o botão Habilidades visível dentro dele.
- `/follow` prioriza o botão nativo **Seguir líder** para ir ao campo dele, com fallback para a navegação por mapa. No campo, procura spot livre e, se não houver, usa o menos disputado em vez de esperar indefinidamente.
- Se o líder estiver em outro servidor e a troca estiver permitida em Upar, o bot usa o seletor e a confirmação de servidor. Se a party se desfizer, mantém a transferência pendente por cinco minutos e só aceita convite identificado do mesmo líder.
- Avisos de essência no ntfy agora reconhecem como um único drop as mensagens **Você ganhou… no sorteio** e **Rodada…: seu personagem ganhou…**. A deduplicação usa minuto, nome e quantidade; outros drops e outros jogadores não são afetados.
- Upar 0.23.0. Sem alteração de planos de Build, gastos de pontos ou ouro. Passaram 132 testes JavaScript, 9 testes Python e todos os scripts adicionais. A rodada real no Chrome confirmou uma única sequência Menu → Habilidades → Build 1, sem loop. Não havia party/líder na conta: os fluxos de Follow foram validados em simulação.

## 3.10.2

- Atualize o Completo e recarregue a aba. Com comandos ntfy ativos, envie `/follow` para priorizar o campo do líder no modo Upar. Todas as respostas de Follow trazem **Seguir**, **Status** e **Parar de seguir**.
- Adicionados `/follow status` e `/follow off`. Follow inicia desativado, mantém spot independente, respeita servidor e acesso ao campo e suspende as mudanças automáticas de grupo. Sem alteração de builds ou compra de pontos. Motor Upar 0.22.2.
- Testes locais de comandos e botões sem publicar no ntfy.

## 3.10.1

- Atualize o Completo e recarregue a aba. O Upar 0.22.1 compara duas amostras de 45 s de XP do Sistema quando a maioria entre os dois campos está no anterior, com pelo menos dois colegas confirmados lá. Pode retornar se a vantagem medida passar de 15% ou testar o anterior se não houver histórico e a projeção indicar pelo menos 25% de vantagem.
- Revisão de presença e proteção contra trocas repetidas. Sem mudança nos presets ou nos gastos de pontos. Testes simulam vantagem, desvantagem e migração dos colegas.

## 3.10.0

- Bot Completo 3.10.0 e módulo Upar 0.22.0. Atualize o Completo e recarregue o jogo. Em Modo → Upar → Grupo e combate em campo, revise os novos padrões antes de ligar. Não ative o Upar avulso junto com o Completo.
- Gestão de grupo, convites locais, chat de grupo, comparação e troca entre servidores ficam ligados no Upar. Anúncio opcional de líder desligado. O algoritmo considera a presença no campo, bônus de grupo, anúncios e evolução do XP no Sistema.
- Progressão por chefe registrado e destino liberado, ajuda breve com punição e limite de repetição dos avisos. Sem alteração de gastos de builds ou atributos.
- Modo Combate automático ligado por padrão no campo a partir do nível 50, sujeito ao mínimo do jogo. Há risco de PvP. Duas quedas em cinco minutos suspendem por 30 minutos quando o jogo permite. Desmarcar o controle deixa o PvP atual sob responsabilidade do jogador.
- Validação local em interface simulada com `node test-grupo.js`. Sem rodada real no personagem.

## 3.9.0

- Preparação pela aba Builds para as seis classes nos tiers 1 a 3, com pausa, início sem cópia, registro de compras, interrupção e retorno à Build 1.
- Build 2 prioriza Joalheiro ou Pescador até o nível 51. É possível comprar só a profissão. O perfil antigo de DG no Upar migra para Manual.
- Comparação de Arcanista com ranks de ataques e crítico e revisão dos índices de alvo único em [Builds](BUILDS.md).
- Preparação validada em interface simulada. Falta validação no jogo real.

## 3.8.0

- Nova aba **Builds** com 54 planos de evolução, cobrindo seis classes, três tiers e três builds. Barra de World Boss baseada nas compras da Build 1.
- Upar pode investir em habilidades e maestrias da Build 2 de DG e Forja ou da Build 3 VIP de PvP quando o perfil correspondente estiver selecionado. Essas duas opções não alteram atributos. Maestrias usam ouro.
- Removidas as opções Original e Simular. Ambas migram para Manual. Para ativar compras, escolha a build e o plano em Modo → Upar, aplique e recarregue.
- Ajustada a abertura de Habilidades para o botão atual do jogo. Corrigida a seleção de pontos quando a build muda.
- Incluídos [critérios de otimização e testes controlados](BUILDS.md). A barra continua manual. Não houve medição em partidas reais.

## Documentação · 18/12/2026

- Explicadas as cinco opções de distribuição de pontos de Upar, incluindo o comportamento de Original e Simular no Tier 3.
- Corrigida a indicação antiga de que toda distribuição era manual.
- Criado este histórico com as versões recentes. As próximas mudanças devem atualizar este arquivo no mesmo commit.

## [3.7.1.1](https://github.com/cmestres/arc-bots/commit/0dea53719bc02adfcd1c9b4a304c9a08ca64153f)

- Novo modo **Sobrevivência** para usar apenas poções, sem trocar a build. Ative **Tomar poções** em Funções e configure os limites em Ajustes.
- Verificação de poções a cada 50 ms e de habilidades e reforços em Upar a cada 100 ms. Recargas e limitações do navegador continuam valendo.

## [3.7.1](https://github.com/cmestres/arc-bots/commit/35c1b4619c836693deca3da58d8de870b1dffa3c)

- O bot ligado tenta fechar o Cupom Relâmpago pelo X em todos os modos, inclusive em quadros internos acessíveis. Não depende do botão Resgatar. Com o bot desligado, a janela fica aberta.

## [3.7.0](https://github.com/cmestres/arc-bots/commit/5ec28b0603ea584b5bfa8b8d08197f53fd80616b)

- Adicionados 18 planos para seis classes nos Tiers 1 a 3, com Ritmo de Caça 5 e Fluxo Arcano 2.
- Novo seletor **Pontos · Build 1** em Upar. A opção Original continua limitada aos Tiers 1 e 2. Para usar o novo plano, selecione Farm ou Só habilidades e maestrias. Simular permite conferir a próxima compra.
- Farm distribui INT e depois VIT. Atributos são compartilhados entre builds. Maestrias gastam ouro.

## [3.6.15](https://github.com/cmestres/arc-bots/commit/e2b8b1623c391658d7696a718a71c20d91bdfe44)

- A busca visual de jazidas deixou de pausar apenas por ultrapassar o limite de coordenadas do salão inicial.

## [3.6.14](https://github.com/cmestres/arc-bots/commit/f74a630af70af250f26d06df40fd2b7153c6c74b)

- Mineração com deslocamentos de até 20, 25 e 30 casas e leitura visual em movimento. O bot interrompe a exploração se o personagem ficar imóvel após cinco tentativas.
