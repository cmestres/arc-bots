# HistÃƒÂ³rico de mudanÃƒÂ§as do ARC Bot Completo

[Guia do modo Upar](README.md#pontos-no-modo-upar)

## vtbox.js 3.43.152

- **Builds Ã¢â€ â€™ Ã¢â‚¬Å“Usar esta build agoraÃ¢â‚¬Â: clique no item Habilidades do Menu:** alÃƒÂ©m de fechar painÃƒÂ©is da cidade que cobrem o botÃƒÂ£o Menu, o bot espera a animaÃƒÂ§ÃƒÂ£o do Menu terminar antes do clique fÃƒÂ­sico em **Habilidades**; antes o clique caÃƒÂ­a no meio da animaÃƒÂ§ÃƒÂ£o e a preparaÃƒÂ§ÃƒÂ£o falhava com Ã¢â‚¬Å“NÃƒÂ£o encontrei Habilidades ou o slot da buildÃ¢â‚¬Â. Continua funcionando com o bot pausado.
- **Compra automÃƒÂ¡tica de poÃƒÂ§ÃƒÂµes no Magnus (VIP):** usa primeiro o atalho **V** (lista de NPCs VIP), que abre o Magnus direto do mapa de caÃƒÂ§a; se o V falhar, vai ÃƒÂ  PraÃƒÂ§a e fala com o Magnus por Menu Ã¢â€ â€™ ServiÃƒÂ§os. Assim o bot nÃƒÂ£o fica mais preso em Ã¢â‚¬Å“nÃƒÂ£o achei o Magnus em ServiÃƒÂ§osÃ¢â‚¬Â no mapa de caÃƒÂ§a e nÃƒÂ£o sai/volta da PraÃƒÂ§a em loop. Na Enseada da Pescaria a manutenÃƒÂ§ÃƒÂ£o continua sendo pulada.
- **Upar Ã¢â‚¬â€ chefe de progressÃƒÂ£o com PT fixa/nÃƒÂ­vel acima da faixa:** o bot sÃƒÂ³ tentava o chefe quando `nv === nÃƒÂ­vel mÃƒÂ¡ximo do mapa` e `arc_drop_cfg.bossGate === true`; com PT fixa (ou nÃƒÂ­vel jÃƒÂ¡ acima da faixa) ficava farmando o mesmo mapa sem tentar o chefe. Agora tenta quando `nv >= nÃƒÂ­vel mÃƒÂ¡ximo`, hÃƒÂ¡ prÃƒÂ³ximo mapa e o chefe ainda nÃƒÂ£o foi feito (`bossGate` sÃƒÂ³ bloqueia se explicitamente `false`).
- **Builds â€” abas/linhas abaixo da dobra:** a aba Arcanista e linhas da Ã¡rvore podiam ficar fora da janela; o clique fÃ­sico caÃ­a fora e a preparaÃ§Ã£o parava em â€œNÃ£o consegui abrir a aba Arcanistaâ€. Agora o bot rola o elemento para dentro da tela antes do clique fÃ­sico em abas e compras.
- **Caixa de Boss no mapa (baÃº):** a busca de `.cr-boss-box` agora olha tambÃ©m os iframes do jogo e nÃ£o exige o centro dentro da janela; antes o baÃº ficava 60 s na arena atÃ© o timeout e o bot saÃ­a sem clicar.
- **Monitor de FPS acidental:** o botÃƒÂ£o Ã¢â‚¬Å“AnÃƒÂ¡liseÃ¢â‚¬Â do monitor de FPS ficava no canto superior direito e cliques fÃƒÂ­sicos do bot podiam abrir o painel Ã¢â‚¬Å“Monitor de FPSÃ¢â‚¬Â, que cobre botÃƒÂµes importantes. O botÃƒÂ£o fica sem clique e o painel `.pfm-raiz` ÃƒÂ© fechado automaticamente em Upar/Chefes se abrir.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.152) em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§a em builds, pontos, ouro, barra ou tiers.

## vtbox.js 3.43.148

- **Builds Ã¢â€ â€™ Ã¢â‚¬Å“Usar esta build agoraÃ¢â‚¬Â com painel da cidade aberto:** se ClÃƒÂ£/loja/estÃƒÂ¡bulo (`.up-city-close`) cobria o botÃƒÂ£o Menu, o clique fÃƒÂ­sico acertava o painel e a preparaÃƒÂ§ÃƒÂ£o falhava com Ã¢â‚¬Å“NÃƒÂ£o encontrei Habilidades ou o slot da buildÃ¢â‚¬Â. Agora o bot fecha esses painÃƒÂ©is antes de abrir o Menu e espera o botÃƒÂ£o **Habilidades** aparecer de verdade; a troca de build e a distribuiÃƒÂ§ÃƒÂ£o de pontos seguem normalmente mesmo com o bot pausado.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.148) em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§a em builds, pontos, ouro, barra ou tiers.

## vtbox.js 3.43.147

- **Build 2 (DG/Pescaria/Ouro) Ã¢â‚¬â€ prioridade do T2 em diante:** agora sobe **Joalheiro primeiro**, com a ÃƒÂ¡rvore completa (**50 pts / 13.500 de ouro**: MÃƒÂ£os de Ourives, Olho ClÃƒÂ­nico, Pechincha, Obra-Prima, MÃƒÂ£o de Aldric e Afinidade Natural), depois **Pescador** para ouro (**25 pts / 7.000 de ouro**), depois **Delver + Arcanista**. Antes o Pescador vinha antes do Joalheiro no T2+. O **T1 continua sem Joalheiro** (Pescador Ã¢â€ â€™ Delver Ã¢â€ â€™ Arcanista). Sem mudanÃƒÂ§a de atributos, ouro de outras compras, barra ou tiers.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.147) em `chrome://extensions` e dÃƒÂª F5 no jogo.

## vtbox.js 3.43.145

- **Pescaria Ã¢â‚¬â€ manutenÃƒÂ§ÃƒÂ£o (Magnus/poÃƒÂ§ÃƒÂµes) nÃƒÂ£o interrompe mais a Enseada:** depois de fisgar e recolher o peixe, o bot abria ServiÃƒÂ§os para repor poÃƒÂ§ÃƒÂµes; na Enseada o menu nÃƒÂ£o tem o Magnus, a compra falhava (Ã¢â‚¬Å“nÃƒÂ£o achei o Magnus em ServiÃƒÂ§osÃ¢â‚¬Â) e o personagem saÃƒÂ­a/voltava ao pesqueiro, parecendo ficar se mexendo. Agora compras/ovos/vendas sÃƒÂ£o pulados enquanto estiver na Enseada dos Pescadores; a pescaria segue recastando no ponto.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.145) em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.144

- **Builds Ã¢â€ â€™ Ã¢â‚¬Å“Conferir / ajustar barra agoraÃ¢â‚¬Â sempre ajusta:** antes o botÃƒÂ£o respeitava a caixa Ã¢â‚¬Å“Ajustar a barra automaticamente pelo botÃ¢â‚¬Â; com ela desmarcada, sÃƒÂ³ mostrava Ã¢â‚¬Å“Barra fora do presetÃ¢â‚¬Â e nÃƒÂ£o reorganizava. Agora o botÃƒÂ£o sempre aplica a ordem recomendada (a caixa continua valendo para o ajuste automÃƒÂ¡tico ao ligar o bot). Na VM01 a barra do Ceifador foi reorganizada para as 8 habilidades do preset Farm.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.144) em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.143

- **Modal de cookies (`#arcConsent`) aceito automaticamente:** quando o jogo exibe Ã¢â‚¬Å“Usamos cookies...Ã¢â‚¬Â (ex.: perfil novo, dados limpos ou troca de conta), o bot clica em **Aceitar**, grava `localStorage.arc_consent` e continua vigiando o modal a cada 1,5 s; ele nÃƒÂ£o cobre mais o canto inferior esquerdo do jogo nem bloqueia cliques. Na VM01 o modal jÃƒÂ¡ foi aceito e o consentimento ficou salvo no perfil.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.143) em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.142

- **ProteÃƒÂ§ÃƒÂ£o contra o Discord do jogo:** com o bot ligado, cliques no botÃƒÂ£o flutuante/menu **Discord** do jogo (ou links `discord.gg`/`discord.com` e `window.open` para o Discord) sÃƒÂ£o bloqueados. Antes, um clique fÃƒÂ­sico no inÃƒÂ­cio da rotina podia abrir o convite do Discord em outra aba, deixando a aba do jogo oculta e parando os cliques/teclas do bot. Ctrl+clique continua abrindo o Discord manualmente.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.142) em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.141

- **Cliques fÃƒÂ­sicos com barra de endereÃƒÂ§o selecionada / foco fora da pÃƒÂ¡gina:** o AHK podia recusar o comando (HTTP 400) porque o tÃƒÂ­tulo da janela do Chrome nÃƒÂ£o casava com `document.title` ou porque a pÃƒÂ¡gina estava sem foco (omnibox/outra janela). Agora a ponte tenta uma vez com o nome do navegador (Ã¢â‚¬Å“Google ChromeÃ¢â‚¬Â/Ã¢â‚¬Å“Microsoft EdgeÃ¢â‚¬Â/Ã¢â‚¬Å“OperaÃ¢â‚¬Â/Ã¢â‚¬Å“Mozilla FirefoxÃ¢â‚¬Â) quando o AHK recusa, e aceita aba visÃƒÂ­vel mesmo sem `document.hasFocus()`; o AHK ativa a janela e o clique devolve o foco ao jogo. Isso tambÃƒÂ©m destrava o bot quando a barra de endereÃƒÂ§o ÃƒÂ© selecionada.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.141) em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.140

- **MineraÃƒÂ§ÃƒÂ£o/Pepitas Ã¢â‚¬â€ busca do menu rolada:** quando o `#rtpMenu` abre rolado (`scrollTop > 0`), o campo de busca ficava acima da tela e o clique fÃƒÂ­sico nÃƒÂ£o focava a busca; o bot ficava em Ã¢â‚¬Å“Sem resposta em Menu Ã¢â€ â€™ ProfissÃƒÂµes (filtrando ProfissÃƒÂµes na busca do menu)Ã¢â‚¬Â. Agora o bot volta o menu ao topo/rola atÃƒÂ© a busca antes de clicar e digitar Ã¢â‚¬Å“ProfÃ¢â‚¬Â.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.140) em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.139

- **MineraÃƒÂ§ÃƒÂ£o/Pepitas Ã¢â‚¬â€ XP oculto com espaÃƒÂ§os entre os spans:** o `.xp-t` escondido guarda Ã¢â‚¬Å“60 / 300 XPÃ¢â‚¬Â e Ã¢â‚¬Å“20%Ã¢â‚¬Â em spans colados (`60 / 300 XP20%`), o que impedia a regex de XP de casar. Agora o texto oculto ÃƒÂ© lido com espaÃƒÂ§o entre os spans (`60 / 300 XP 20%`) e a ficha volta a validar Nv, XP, durabilidade e meta.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.139) em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.138

- **MineraÃƒÂ§ÃƒÂ£o/Pepitas Ã¢â‚¬â€ leitura do XP no ARC 5.6:** o jogo esconde a linha de XP da profissÃƒÂ£o em `.xp-t` (`display:none`), entÃƒÂ£o `innerText` nÃƒÂ£o trazia Ã¢â‚¬Å“60 / 300 XPÃ¢â‚¬Â e o bot pausava em Ã¢â‚¬Å“Sem resposta em conferindo nÃƒÂ­vel da MineraÃƒÂ§ÃƒÂ£o, ferramenta e XPÃ¢â‚¬Â. Agora a ficha inclui o XP oculto ao lado do cabeÃƒÂ§alho de MineraÃƒÂ§ÃƒÂ£o; vale para MineraÃƒÂ§ÃƒÂ£o, Chefes + MineraÃƒÂ§ÃƒÂ£o, Pepita e DiÃƒÂ¡rias.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.138) em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.137

- **DiÃƒÂ¡rias Ã¢â‚¬â€ saÃƒÂ­da da Dungeon:** no ARC 5.6 o botÃƒÂ£o **Sair da fornalha** abre a janela `#dgSairBox` (Ficar/Sair), que o motor de Dungeon nÃƒÂ£o reconhecia; por isso a rotina ficava parada em Ã¢â‚¬Å“DiÃƒÂ¡rias Ã‚Â· indo para a PraÃƒÂ§aÃ¢â‚¬Â quando precisava sair da Dungeon. Agora o bot confirma em `.dgs-sim` (e tambÃƒÂ©m aceita `#cfmBox`), e nas DiÃƒÂ¡rias clica em sair da Dungeon antes de tentar viajar para a PraÃƒÂ§a. Os cliques em janelas fixas (como `#cfmBox`) passaram a usar `getClientRects`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.137) em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.136

- **DiÃƒÂ¡rias Ã¢â‚¬â€ fase Dungeon corrigida:** o motor de Dungeon nÃƒÂ£o iniciava o ciclo quando o modo era DiÃƒÂ¡rias (ele sÃƒÂ³ ligava em Dungeon e Chefes + Dungeon), entÃƒÂ£o o bot ficava parado na PraÃƒÂ§a em Ã¢â‚¬Å“DiÃƒÂ¡rias Ã‚Â· DungeonÃ¢â‚¬Â. Agora o ciclo do motor de Dungeon tambÃƒÂ©m roda nas DiÃƒÂ¡rias, entra na dungeon selecionada e, ao terminar, segue para as pepitas.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.136) em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.135

- **Novo modo DiÃƒÂ¡rias:** em **Modo Ã¢â€ â€™ FunÃƒÂ§ÃƒÂ£o Ã¢â€ â€™ DiÃƒÂ¡rias**, o bot vai para a PraÃƒÂ§a, pesca atÃƒÂ© esgotar as minhocas (se houver botÃƒÂ£o de compra de vara e faltar vara, compra), entra na Dungeon selecionada no seletor e, ao terminar, minera pepitas atÃƒÂ© o limite diÃƒÂ¡rio (10). Ao concluir a ÃƒÂºltima etapa, pausa o bot e envia o ntfy **Ã¢â‚¬Å“ARC: rotina diÃƒÂ¡ria encerradaÃ¢â‚¬Â**.
- A fase da rotina (pesca Ã¢â€ â€™ dungeon Ã¢â€ â€™ pepitas) fica salva por dia de BrasÃƒÂ­lia (`vtDiariasDiaV1`), sobrevive a F5 e reinicia ÃƒÂ  meia-noite; ligar o bot de novo depois de encerrada reinicia a rotina do dia. Builds seguem as configuraÃƒÂ§ÃƒÂµes de Pescaria, Dungeon e MineraÃƒÂ§ÃƒÂ£o/pepitas.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.135) em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.134

- **Janela do Morvo (Montarias/Skins) fechada automaticamente:** o painel `#panelSkins` aberto no modal da cidade (Morvo, o Mascarado, aba Montarias) ficava sobre o campo e prendia os cliques. Agora `fecharPopups` clica no `.up-city-close` do slot `panelSkins` e registra Ã¢â‚¬Å“Fechei o Morvo (montaria/skins)Ã¢â‚¬Â.
- **Aviso de montaria:** o diÃƒÂ¡logo Ã¢â‚¬Å“Escolha a sua montariaÃ¢â‚¬Â / Ã¢â‚¬Å“VocÃƒÂª precisa ter uma montariaÃ¢â‚¬Â ÃƒÂ© cancelado em **Agora nÃƒÂ£o** para nÃƒÂ£o abrir o Morvo no meio do farm.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.134) em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.133

- **Janela SobrevivÃƒÂªncia fechada automaticamente:** o painel `#sobWin` da SobrevivÃƒÂªncia (Rhea) podia ficar aberto sobre o campo e prender os cliques do bot. Agora `fecharPopups` clica em `.sob-x` e registra Ã¢â‚¬Å“Fechei a janela SobrevivÃƒÂªnciaÃ¢â‚¬Â. Vale para Upar, Chefes e demais modos; em SobrevivÃƒÂªncia a janela do evento tambÃƒÂ©m pode ser fechada sem sair da partida.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.133) em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.132

- **EvoluÃƒÂ§ÃƒÂ£o de Tier mais confiÃƒÂ¡vel:** se o clique fÃƒÂ­sico em **Menu Ã¢â€ â€™ EvoluÃƒÂ§ÃƒÂ£o** nÃƒÂ£o abrir a janela (foco/modal/anim aÃƒÂ§ÃƒÂ£o), o bot agora usa tambÃƒÂ©m `ARC_EVO.abrir()` do jogo e aguarda o botÃƒÂ£o `.rev-btn`; depois confere os requisitos e clica em **Evoluir** como antes. No host/VM03 a evoluÃƒÂ§ÃƒÂ£o T1 Ã¢â€ â€™ T2 jÃƒÂ¡ foi confirmada; nos personagens em que o bot estava desligado (ex.: VM02 com requisitos completos) basta religar.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.132) em `chrome://extensions`, dÃƒÂª F5 no jogo e ligue o bot. Sem mudanÃƒÂ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.131

- **CaÃƒÂ§ada ARC 5.6 presa no mesmo mapa:** cada mapa/nÃƒÂ­vel da CaÃƒÂ§ada (Normal, Veterano, EliteÃ¢â‚¬Â¦) conclui ao atingir o meta de ondas (`ARC_CACA_NV.meta()`, 30 por padrÃƒÂ£o) e libera o prÃƒÂ³ximo. O bot sÃƒÂ³ trocava com `>30` ondas, repetia a mesma dificuldade ao clicar em Ã¢â‚¬Å“CaÃƒÂ§ada novamenteÃ¢â‚¬Â, nÃƒÂ£o recarregava os nÃƒÂ­veis e marcava `semSubir` para sempre quando o prÃƒÂ³ximo ainda nÃƒÂ£o aparecia Ã¢â‚¬â€ por isso ficava preso (ex.: Elite com 114 ondas) e os personagens nÃƒÂ£o completavam **Mapas da CaÃƒÂ§ada 3/3** para evoluir ao Tier 2. Agora ele confirma o meta, para a CaÃƒÂ§ada, recarrega `ARC_CACA_NV`, volta ao mapa-mÃƒÂºndi para escolher o prÃƒÂ³ximo nÃƒÂ­vel aberto, registra cada mapa no `huntMapRecord` (contando para a evoluÃƒÂ§ÃƒÂ£o) e tenta o prÃƒÂ³ximo em 1 min se ainda nÃƒÂ£o abriu.
- **CaÃƒÂ§ada na janela flutuante:** o bot tambÃƒÂ©m encontra o botÃƒÂ£o **Parar caÃƒÂ§ada** em `#huntSolto` quando o painel principal estÃƒÂ¡ oculto/recolhido, e confirma eventual diÃƒÂ¡logo de parada.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.131) em `chrome://extensions` e dÃƒÂª F5 no jogo; ligue o bot em **Modo Ã¢â€ â€™ Upar/Chefes + Upar**. Sem mudanÃƒÂ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.130

- **Grupo Fixo x troca de servidor:** ao marcar **Grupo Fixo**, a opÃƒÂ§ÃƒÂ£o **Comparar servidores e trocar se compensar** fica cinza e bloqueada no painel, pois Grupo Fixo nunca troca de servidor. Ao desmarcar o Grupo Fixo, a opÃƒÂ§ÃƒÂ£o volta ao estado normal. O valor salvo ÃƒÂ© preservado para quando o modo comum for reativado; no Grupo Fixo o bot jÃƒÂ¡ ignora a troca.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.130) em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.129

- **Teto diÃƒÂ¡rio de Presa fechado automaticamente:** o aviso `#presaCapBox` (Ã¢â‚¬Å“EntendiÃ¢â‚¬Â) da CaÃƒÂ§ada nÃƒÂ£o fica mais cobrindo a tela e travando cliques; o bot clica em `#presaCapOk` e registra no log.
- **Avisos de atualizaÃƒÂ§ÃƒÂ£o do servidor fechados automaticamente:** os modais `.arcUpdAvBox` do ARC 5.6 (contagem Ã¢â‚¬Å“AtualizaÃƒÂ§ÃƒÂ£o em 10 minutosÃ¢â‚¬Â, Ã¢â‚¬Å“Atualizando agoraÃ¢â‚¬Â com **Agora nÃƒÂ£o** / **Entrar mesmo assim**) sÃƒÂ£o dispensados para nÃƒÂ£o bloquearem a lista de chefes, o campo ou o grupo.
- **Chefes globais validados no host:** com o bot ligado, foco na aba do jogo e esses modais fora do caminho, o modo **Chefes globais** abriu **Combate ao Chefe**, entrou no chefe vivo (Ignotoh) e lutou normalmente. Se o bot estiver parado/minimizado ou a confirmaÃƒÂ§ÃƒÂ£o de Build estiver presa por um modal, ele nÃƒÂ£o abre a lista; agora o modal ÃƒÂ© fechado antes.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.129) em `chrome://extensions` e dÃƒÂª F5 no jogo (ou recarregue as VMs). Sem mudanÃƒÂ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.128

- **Grupo Fixo remodelado (Modo Ã¢â€ â€™ Upar / Chefes + Upar):** a opÃƒÂ§ÃƒÂ£o **Grupo Fixo** agora tem uma lista editÃƒÂ¡vel de jogadores (separados por vÃƒÂ­rgula, padrÃƒÂ£o Caio, VIRUS, 3nvull, Unm4ker). Quem estÃƒÂ¡ na lista fica sempre no mesmo grupo e servidor: o bot nÃƒÂ£o troca de servidor, nÃƒÂ£o expulsa nenhum nome da lista, corrige lÃƒÂ­der fora da lista e forma/convida o grupo aos poucos para a lista convergir.
- **Mapa comum pelo mais fraco:** todos farmam no mesmo mapa atÃƒÂ© o integrante mais fraco da lista ter nÃƒÂ­vel para o prÃƒÂ³ximo. Se ele ganhar o nÃƒÂ­vel mas nÃƒÂ£o migrar em 15 min, o grupo inteiro permanece no mapa inferior em vez de dividir. O lÃƒÂ­der tambÃƒÂ©m aguarda o mais fraco migrar antes de puxar os demais.
- **LÃƒÂ­der, anÃƒÂºncio e convites:** o lÃƒÂ­der (sempre um nome da lista) anuncia o mapa em que o grupo estÃƒÂ¡ a cada 10Ã¢â‚¬â€œ25 min aleatÃƒÂ³rios (antes era o mapa futuro a cada 10 min fixos), aceita pedidos compatÃƒÂ­veis e convida sempre jogadores do mesmo mapa, inclusive com o grupo jÃƒÂ¡ formado pelo novo botÃƒÂ£o **Gerenciar grupo** do ARC 5.6. Integrantes fora da lista sÃƒÂ£o removidos apÃƒÂ³s 15 min contÃƒÂ­nuos offline ou em outro servidor (o prazo ÃƒÂ© preservado ao recarregar); jogadores online em outro mapa nÃƒÂ£o sÃƒÂ£o removidos.
- **Grupo comum (sem Grupo Fixo):** procura primeiro o anÃƒÂºncio com o maior nÃƒÂºmero de jogadores, inclusive em outro servidor; revisa a procura a cada 20 min; prioriza farmar no mapa onde estÃƒÂ¡ a maior parte do grupo (mapa manual/fixo continua mandando); aceita pedidos por compatibilidade de nÃƒÂ­vel; usa o limite real de vagas da party. Corrigido o layout do ARC 5.6: anÃƒÂºncios de mapa vÃƒÂªm sem o prefixo Ã¢â‚¬Å“CaÃƒÂ§ada:Ã¢â‚¬Â, o anÃƒÂºncio fixo usa `ARC_MAPAS_ABERTOS`/chave `map:portalXX`, e o painel compacto ÃƒÂ© aberto antes de gerenciar/expulsar/sair.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.128) em `chrome://extensions` e recarregue a aba do jogo; no painel **Modo Ã¢â€ â€™ Upar**, confira os nomes em **Grupo Fixo**. Sem mudanÃƒÂ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.127

- **Caixa de Boss do chefe de mapa (ARC 5.6) nÃƒÂ£o ficava mais para trÃƒÂ¡s:** ao derrotar o chefe de mapa, o jogo abre a arena com a caixa `.cr-boss-box` (Ã¢â‚¬Å“clique p/ pegar!Ã¢â‚¬Â) e o botÃƒÂ£o Ã¢â‚¬Å“Voltar ao mapaÃ¢â‚¬Â; o bot antigo sÃƒÂ³ caminhava atÃƒÂ© o ponto do chefe e saÃƒÂ­a sem clicar na caixa, atrasando a volta ao farm. Agora o laÃƒÂ§o do Chefes clica na caixa (repetindo atÃƒÂ© confirmar) e depois em `#btnMbLootBack` para voltar; o Upar aguarda enquanto a caixa estiver aberta.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.127) em `chrome://extensions` (ou copie para `C:\BOT\arc-hardening` e recarregue a extensÃƒÂ£o/aba); o AHK ÃƒÂ© o mesmo da 3.44.3 e o OCR ÃƒÂ© o mesmo. Sem mudanÃƒÂ§as em builds, pontos ou ouro.
## vtbox.js 3.43.126

- **Habilidades: pontos nÃƒÂ£o ficam mais parados em 50+ nas Maestrias:** as ÃƒÂºltimas abas de Maestria (Arcanista/Gladiador) ficavam abaixo da dobra da lista lateral; o clique fÃƒÂ­sico nÃƒÂ£o trocava a aba e o bot parava de comprar logo apÃƒÂ³s o **Mestre do Up**, reservando todos os pontos seguintes. Agora `abrirAba` rola a aba atÃƒÂ© a ÃƒÂ¡rea visÃƒÂ­vel, relÃƒÂª o DOM depois do clique (o jogo recria os botÃƒÂµes a cada troca) e confere se ela ficou ativa antes de desistir; o plano volta a comprar Mente Afiada, Fluxo Arcano, Poder Arcano, Tempestade Arcana, Barreira Arcana e as skills seguintes conforme o nÃƒÂ­vel e o ouro.
- **Modal Ã¢â‚¬Å“Pausar caÃƒÂ§ada e enfrentar?Ã¢â‚¬Â no Upar:** com a CaÃƒÂ§ada automÃƒÂ¡tica ligada, o jogo abre essa confirmaÃƒÂ§ÃƒÂ£o ao entrar no chefe de mapa. SÃƒÂ³ o laÃƒÂ§o global do Chefes confirmava, entÃƒÂ£o Upar/Chefes + Upar podiam ficar presos no modal atÃƒÂ© clicar na mÃƒÂ£o. Agora o `tick` do Upar tambÃƒÂ©m confirma `#cfmYes` e registra Ã¢â‚¬Å“entrando (pausei a CaÃƒÂ§ada)Ã¢â‚¬Â.
- **Menu de FunÃƒÂ§ÃƒÂµes obstruÃƒÂ­do (Monitor de FPS / busca):** o overlay Monitor de FPS por cima do botÃƒÂ£o Habilidades interceptava o clique fÃƒÂ­sico e travava a confirmaÃƒÂ§ÃƒÂ£o da Build 1 (todos os pontos ficavam parados); agora o bot desliga o `pointer-events` do elemento que cobre o botÃƒÂ£o por instantes antes do clique. TambÃƒÂ©m limpa texto esquecido na busca do Menu de FunÃƒÂ§ÃƒÂµes (Ã¢â‚¬Å“Nada encontradoÃ¢â‚¬Â) que escondia os botÃƒÂµes.
- **Idioma do jogo:** se o jogo abrir em outro idioma (ex.: tela de servidor em inglÃƒÂªs), o bot forÃƒÂ§a `arc_lang_jogo=pt` e recarrega uma vez; senÃƒÂ£o Ã¢â‚¬Å“NvÃ¢â‚¬Â, Ã¢â‚¬Å“Pts. rest.Ã¢â‚¬Â e mapas nÃƒÂ£o sÃƒÂ£o lidos.
- **PoÃƒÂ§ÃƒÂ£o de HP/Mana/ResistÃƒÂªncia mais eficaz:** em vez de clicar no botÃƒÂ£o da barra (que em chefe/dungeon manual falhava ou atrasava), o bot dispara a tecla fÃƒÂ­sica mostrada no slot (`.rcb-k`, ex.: 1/2/3), mantendo o clique como reserva. Em chefe/dungeon a poÃƒÂ§ÃƒÂ£o ÃƒÂ© manual; com `Comprar poÃƒÂ§ÃƒÂµes no Magnus` desligado o estoque acaba.
- **DiagnÃƒÂ³stico:** o log recente tambÃƒÂ©m ÃƒÂ© espelhado em `localStorage.vtUltLogs` e a versÃƒÂ£o carregada em `vtVersaoLive`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.126) em `chrome://extensions` (ou copie para `C:\BOT\arc-hardening` e reinicie o Chrome/recarregue a aba; extensÃƒÂ£o sem compactaÃƒÂ§ÃƒÂ£o fica em cache atÃƒÂ© recarregar/religar); o AHK ÃƒÂ© o mesmo da 3.44.3 e o OCR ÃƒÂ© o mesmo. Sem mudanÃƒÂ§as em builds, pontos ou ouro.
## vtbox.js 3.43.118

- **Tumba: bot vai ÃƒÂ  cÃƒÂ¢mara do chefe mesmo antes de ele nascer:** depois de coletar tudo (79%: Moedas 8/8, BaÃƒÂºs 9/10, SequÃƒÂªncia Ã¢Å“â€œ, sem Ã¢â‚¬Å“FaltaÃ¢â‚¬Â), o chefe Sekhar ainda nÃƒÂ£o estÃƒÂ¡ em `_inim` porque sÃƒÂ³ nasce ao entrar na cÃƒÂ¢mara; o planejador ficava em **Ã¢â‚¬Å“sem alvo alcanÃƒÂ§ÃƒÂ¡velÃ¢â‚¬Â** e pausava por 90 s sem ir enfrentÃƒÂ¡-lo. Agora, sem outros objetivos (e sem objetivos em pausa curta), o bot caminha atÃƒÂ© `chefePos`; ao entrar na cÃƒÂ¢mara o chefe aparece e o combate segue. O baÃƒÂº de vitÃƒÂ³ria `B7` continua bloqueado atÃƒÂ© `Chefe Ã¢Å“â€œ`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.118) em `chrome://extensions`; o AHK ÃƒÂ© o mesmo da 3.44.3 e o OCR ÃƒÂ© o mesmo. Sem mudanÃƒÂ§as em builds, pontos ou ouro.

## vtbox.js 3.43.117

- **Tumba: estÃƒÂ¡tua fora do trajeto volta para a placa:** quando uma partida anterior deixa uma estÃƒÂ¡tua no meio do caminho (ex.: `E1` em `893,2966` em vez de `1040,2960`), `segmentoPeso` nÃƒÂ£o achava o trecho gravado e o bot abandonava `W1` para sempre Ã¢â‚¬â€ a placa nÃƒÂ£o ativava, a porta `p2` ficava fechada e a partida terminava em **Ã¢â‚¬Å“sem alvo alcanÃƒÂ§ÃƒÂ¡velÃ¢â‚¬Â** com 29%. Agora `rotaPesoAjustada` entra no trecho mapeado mais prÃƒÂ³ximo por uma linha livre, continuando a rota original atÃƒÂ© a placa.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.117) em `chrome://extensions`; o AHK ÃƒÂ© o mesmo da 3.44.3 e o OCR ÃƒÂ© o mesmo. Sem mudanÃƒÂ§as em builds, pontos ou ouro.

## vtbox.js 3.43.116

- **Tumba: vasos canopo nÃƒÂ£o sÃƒÂ£o mais perseguidos antes da hora:** os vasos `Q6`Ã¢â‚¬â€œ`Q9` aparecem na lista de quebrÃƒÂ¡veis do mapa, mas **nÃƒÂ£o** entram no contador **Ã¢â‚¬Å“Falta: N quebrÃƒÂ¡veisÃ¢â‚¬Â** do HUD e ficam dentro da cÃƒÂ¢mara do chefe. O bot ia atÃƒÂ© lÃƒÂ¡ quebrÃƒÂ¡-los com a Build 1, iniciando o chefe cedo (Sekhar jÃƒÂ¡ em 46% de vida) e morrendo para mÃƒÂºmias/chefe antes de terminar. Agora sÃƒÂ³ quebrÃƒÂ¡veis que sÃƒÂ£o paredes (blocos que bloqueiam passagem, `Q1`Ã¢â‚¬â€œ`Q5`) entram na fila enquanto houver parede pendente; os vasos sÃƒÂ³ viram alvo se o HUD ainda pedir quebrÃƒÂ¡veis sem paredes restantes.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.116) em `chrome://extensions`; o AHK ÃƒÂ© o mesmo da 3.44.3 e o OCR ÃƒÂ© o mesmo. Sem mudanÃƒÂ§as em builds, pontos ou ouro.

## vtbox.js 3.43.115

- **Entrar na Dungeon depois de um FIM:** quando a entrada falhava 4 vezes e o bot encerrava com Ã¢â‚¬Å“NÃƒÂ£o consegui entrar na dungeonÃ¢â‚¬Â, religar o bot mantinha o contador de erros em 4 e a primeira falha nova encerrava na hora. Agora o contador zera ao pausar e ao terminar, recuperando as 4 tentativas de entrada.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.115) em `chrome://extensions`; o AHK ÃƒÂ© o mesmo da 3.44.3 e o OCR ÃƒÂ© o mesmo. Sem mudanÃƒÂ§as em builds, pontos ou ouro.

## vtbox.js 3.43.114

- **Tumba: quebrÃƒÂ¡veis nÃƒÂ£o sÃƒÂ£o mais abandonados antes da skill voltar (Build 1):** o bot trocava de posiÃƒÂ§ÃƒÂ£o apÃƒÂ³s **7 s** sem dano, mas a Build 1 (Farm/Upar) tem skills com recarga de **~12Ã¢â‚¬â€œ13 s**; paredes e selos ficavam com pouca vida (ex.: `Parede de Tijolo` 3/60, `Selo de AnÃƒÂºbis` 12/160) e saÃƒÂ­am da fila, terminando em **Ã¢â‚¬Å“Dungeon sem rota por 90 sÃ¢â‚¬Â**. Agora ele segura a posiÃƒÂ§ÃƒÂ£o por **16 s** (e reinicia o relÃƒÂ³gio a cada dano) antes de reposicionar.
- **Apoios alternativos na Tumba:** a exclusÃƒÂ£o de posiÃƒÂ§ÃƒÂµes jÃƒÂ¡ usadas caiu de **20 px** para **12 px**; os apoios da `Q1` ficam num bloco de ~32 px e antes uma ÃƒÂºnica posiÃƒÂ§ÃƒÂ£o eliminava todas as outras, causando Ã¢â‚¬Å“Sem acesso para destruir Q1Ã¢â‚¬Â.
- **Retentativa de quebrÃƒÂ¡vel:** falha em uma parede agora espera **15 s** antes de voltar ÃƒÂ  fila, com atÃƒÂ© **4 tentativas** antes de sair de vez (alavanca ou parede nova reinicia as tentativas). O resto da partida continua sem travar; sem nenhum alvo alcanÃƒÂ§ÃƒÂ¡vel ainda pausa em 90 s.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.114) em `chrome://extensions`; o AHK ÃƒÂ© o mesmo da 3.44.3 e o OCR ÃƒÂ© o mesmo. Sem mudanÃƒÂ§as em builds, pontos ou ouro.

## vtbox.js 3.43.113

- **Grupo no HUD compacto novo (`pmq`):** no ARC 5.6 o `#rgpBox` fica `display:none` enquanto a aba lateral **Grupo** (`.pmq-vt2`, `html.pmq-g`) nÃƒÂ£o ÃƒÂ© aberta; mesmo expandido, sozinho o botÃƒÂ£o **Achar grupo** ÃƒÂ© `.rgp-a-achar` (nÃƒÂ£o `.rgp-bt-achar`, que sÃƒÂ³ aparece para o lÃƒÂ­der com grupo). `expandirPainelGrupo()` agora clica em `.pmq-vt2`/`.pmq-tab-g` quando `html.pmq` estÃƒÂ¡ sem `pmq-g`, depois expande pelo `.rgp-rec`/`.rgp-ico` se preciso, e sÃƒÂ³ entÃƒÂ£o abre **Achar grupo** ou **Criar Grupo**. Assim a busca de grupo, pedidos e convites de jogadores do mesmo mapa voltam a funcionar.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.113) em `chrome://extensions`; o AHK ÃƒÂ© o mesmo da 3.44.3. Sem mudanÃƒÂ§as em builds, pontos ou ouro.

## vtbox.js 3.43.112

- **Grupo voltou a procurar e convidar no campo:** o painel de grupo do jogo nasce recolhido quando o herÃƒÂ³i estÃƒÂ¡ sozinho (`st.min=true`); nesse estado o botÃƒÂ£o **Achar grupo** ÃƒÂ© `.rgp-a-achar` (nÃƒÂ£o `.rgp-bt-achar`, que sÃƒÂ³ aparece para o lÃƒÂ­der com grupo) e **Criar Grupo** fica oculto. O bot tentava clicar no botÃƒÂ£o errado/oculto e nunca abria a busca nem o convite. Agora `expandirPainelGrupo()` clica em `.rgp-rec`/`.rgp-ico` quando o painel estÃƒÂ¡ recolhido, depois abre `.rgp-a-achar` ou `.rgp-bt-achar` e sÃƒÂ³ entÃƒÂ£o pede grupo, aceita pedidos ou convida jogadores do mesmo mapa com `.rgp-a-criar`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.112) em `chrome://extensions`; o AHK ÃƒÂ© o mesmo da 3.44.3. Sem mudanÃƒÂ§as em builds, pontos ou ouro.

## vtbox.js 3.43.111

- **Chefe preso nÃƒÂ£o prende mais o farm:** em Chefes + Upar, quando a lista de chefes estÃƒÂ¡ aberta e nenhum chefe pode ser enfrentado nos prÃƒÂ³ximos 10 s, o bot lÃƒÂª os contadores `data-ends`/`mm:ss` das linhas dos favoritos, fecha a janela, guarda um timer interno e volta a farmar. A lista sÃƒÂ³ ÃƒÂ© reaberta perto da libertaÃƒÂ§ÃƒÂ£o (cerca de 10 s antes) ou do prÃƒÂ³ximo nascimento; sem nenhum horÃƒÂ¡rio ÃƒÂºtil, confere de novo em ~30 s em vez de abrir a tela a cada 2 s. Ao entrar ou sair para a arena o timer ÃƒÂ© zerado.
- **Anticheat Ã¢â‚¬â€ sem `real:0` no CAPTCHA:** iniciar o OCR automÃƒÂ¡tico deixa de usar `botao.click()` sintÃƒÂ©tico (`isTrusted=false`, que o `acoes_log.js` do jogo registrava como `real:0`); o observador expÃƒÂµe `arcCaptchaIniciarAuto` e o bot chama a funÃƒÂ§ÃƒÂ£o direto. A resposta do CAPTCHA agora espera **0,7Ã¢â‚¬â€œ2,3 s** apÃƒÂ³s o OCR e o clique no campo tem pausa aleatÃƒÂ³ria de 90Ã¢â‚¬â€œ270 ms.
- **Cliques mais humanos:** a ponte AHK varia o ponto do clique dentro do botÃƒÂ£o (25%Ã¢â‚¬â€œ75% do elemento, em vez do centro exato) e o `arc-cliques.ahk` usa pausa e duraÃƒÂ§ÃƒÂ£o de clique aleatÃƒÂ³rias (4Ã¢â‚¬â€œ18 ms antes, 45Ã¢â‚¬â€œ115 ms pressionado, em vez de 4/8 ms fixos). **Recarregue/religue o `arc-cliques.ahk` para aplicar a mudanÃƒÂ§a do AHK.**
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.111) em `chrome://extensions` e reinicie o `arc-cliques.ahk`; o OCR ÃƒÂ© o mesmo. Sem mudanÃƒÂ§as em builds, pontos ou ouro.

## vtbox.js 3.43.110

- **Chefe global preso entra sÃƒÂ³ nos ÃƒÂºltimos 10 s:** a arena nova aceita entrar antes pela lista, mas o bot clicava em **Entrar** assim que o chefe aparecia como **Preso** (ÃƒÂ s vezes faltando 2 min). Agora `entradaDoChefeLiberada` consulta o contador `data-ends`/`mm:ss` da linha `.wb-row.preso` e sÃƒÂ³ entra quando faltam 10 s ou menos, evitando ficar preso na arena sem alvo.
- **Sem skills enquanto espera a libertaÃƒÂ§ÃƒÂ£o:** com `#wbPreso` visÃƒÂ­vel ou nas classes `arc-preso`/`arc-cena`, o bot nÃƒÂ£o dispara habilidades nem religa o AutomÃƒÂ¡tico (Chefes e Upar); mostra **chefe preso: aguardando libertaÃƒÂ§ÃƒÂ£o** atÃƒÂ© o contador zerar. Depois volta a atacar o chefe/lacaio normalmente.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.110) em `chrome://extensions`; o AHK ÃƒÂ© o mesmo da 3.43.92. Sem mudanÃƒÂ§as em builds, pontos ou ouro.

## vtbox.js 3.43.109

- **ARC 5.6 Ã¢â‚¬â€ 14 mapas de caÃƒÂ§a novos:** a lista do Upar passou a usar as salas **portal71 a portal84** (Clareira do Alvorecer 1Ã¢â‚¬â€œ30 Ã‚Â· Mata dos Sussurros 31Ã¢â‚¬â€œ50 Ã‚Â· Catacumbas de Kazan 51Ã¢â‚¬â€œ80 Ã‚Â· SantuÃƒÂ¡rio das Trevas 81Ã¢â‚¬â€œ100 Ã‚Â· Picos Gelados 101Ã¢â‚¬â€œ150 Ã‚Â· Cidadela Sombria 151Ã¢â‚¬â€œ200 Ã‚Â· Salinas Malditas 201Ã¢â‚¬â€œ250 Ã‚Â· Geleira Eterna 251Ã¢â‚¬â€œ300 Ã‚Â· Forja do Abismo 301Ã¢â‚¬â€œ350 Ã‚Â· Trono do Caos 351Ã¢â‚¬â€œ400 Ã‚Â· Jardins Celestes 401Ã¢â‚¬â€œ450 Ã‚Â· Floresta de Cristal 451Ã¢â‚¬â€œ500 Ã‚Â· OssÃƒÂ¡rio dos TitÃƒÂ£s 501Ã¢â‚¬â€œ550 Ã‚Â· Fenda do Vazio 551Ã¢â‚¬â€œ600). ConfiguraÃƒÂ§ÃƒÂµes salvas com mapa fixo antigo (`portal4`Ã¢â‚¬Â¦`portal99`) migram para a sala nova; `farmPocoesMapa` padrÃƒÂ£o vira `portal71` e spot salvo de mapa antigo ÃƒÂ© descartado.
- **Arena nova de chefe global (worldboss.js):** o ataque agora ÃƒÂ© por clique no chefe/lacaio (`#world .pz-boss`, `.pz-mob.wb-mob`). O bot clica no lacaio enquanto o chefe estÃƒÂ¡ imune e no chefe quando estÃƒÂ¡ livre, espera o estado **Preso** (`#wbPreso`/cena) e reconhece o nome pelo HUD novo `#wbHud .wb-hud-name`. Entrar antes pelo botÃƒÂ£o **Entrar** da lista (`wb-row.preso`) continua funcionando; a participaÃƒÂ§ÃƒÂ£o na roleta ÃƒÂ© mantida atacando ao longo da luta.
- **Novos avisos que cobriam o jogo:** o bot fecha o aviso de atualizaÃƒÂ§ÃƒÂ£o `#patchOverlay` (**Entendi**, uma vez por versÃƒÂ£o), o aviso de aba descartada `#arcAbaDescartada` e o painel de perfil `#arcPerfil` antes de continuar.
- **CAPTCHA/desafio de entrada de chefe:** o observador conclui o desafio tambÃƒÂ©m em Chefes globais, Chefes + MineraÃƒÂ§ÃƒÂ£o/Pescaria, Evento e Chefes de mapa sem exigir arena, e uma falha da ponte AHK passa a ser retentÃƒÂ¡vel em vez de encerrar a sessÃƒÂ£o. O desafio numÃƒÂ©rico **Ã¢â‚¬Å“Confirme que ÃƒÂ© vocÃƒÂªÃ¢â‚¬Â** do `desafio_chefe.js` usa o mesmo fluxo de OCR.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.109) em `chrome://extensions`; o AHK ÃƒÂ© o mesmo da 3.43.92. Sem mudanÃƒÂ§as em builds, pontos ou ouro.

## vtbox.js 3.43.108

- **Agenda dinÃƒÂ¢mica de chefes em Chefes + Upar:** nova opÃƒÂ§ÃƒÂ£o **Agenda dinÃƒÂ¢mica de chefes (sortear blocos de tempo)** em **Modo Ã¢â€ â€™ Chefes + Upar**. Informe o tempo total diÃƒÂ¡rio (1h a 15h, em mÃƒÂºltiplos de 30 min) e o bot sorteia blocos de 1h a 3h, separados por pausas de 30 min a 3h, somando exatamente o total. Fora dos blocos volta ao farm e nÃƒÂ£o abre a lista de chefes. O sorteio ÃƒÂ© determinÃƒÂ­stico por dia e configuraÃƒÂ§ÃƒÂ£o (sobrevive a F5), fica salvo em `chefesDinamico`, `chefesDinamicoMin` e `chefesDinamicoDistribuicao`, e aparece no painel como **Hoje: Ã¢â‚¬Â¦**.
- **DistribuiÃƒÂ§ÃƒÂ£o padrÃƒÂ£o 70/30:** por padrÃƒÂ£o 70% do tempo fica entre 05:00 e 00:00 e 30% na madrugada (00:00Ã¢â‚¬â€œ05:00). A subopÃƒÂ§ÃƒÂ£o **NÃƒÂ£o realizar pela madrugada** concentra 100% entre 05:00 e 00:00; **Sortear aleatoriamente durante todo o dia** libera qualquer horÃƒÂ¡rio. Marcar uma deixa a outra cinza e desmarcada; com a agenda dinÃƒÂ¢mica ligada, as faixas manuais e o horÃƒÂ¡rio por nome do chefe ficam cinza e nÃƒÂ£o clicÃƒÂ¡veis (o sorteio dinÃƒÂ¢mico tem prioridade).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.108) em `chrome://extensions`; o AHK ÃƒÂ© o mesmo da 3.43.92. Sem mudanÃƒÂ§as em builds, pontos ou ouro.

## vtbox.js 3.43.107

- **CAPTCHA automÃƒÂ¡tico volta a iniciar sozinho:** o botÃƒÂ£o **Iniciar automÃƒÂ¡tico** da aba CAPTCHA fica oculto (`display:none`) e o clique fÃƒÂ­sico do AHK nÃƒÂ£o encontrava retÃƒÂ¢ngulo nele; o monitoramento achava que tinha iniciado, mas a sessÃƒÂ£o continuava encerrada e o CAPTCHA pausava o bot para sempre. Agora o prÃƒÂ³prio DOM aciona o botÃƒÂ£o oculto ao ligar o bot ou a cada verificaÃƒÂ§ÃƒÂ£o de OCR.
- **CAPTCHA preso hÃƒÂ¡ mais de 10 min recarrega a pÃƒÂ¡gina:** antes o bot ficava em Ã¢â‚¬Å“CAPTCHA na tela: aguardando vocÃƒÂªÃ¢â‚¬Â indefinidamente e o mecanismo de recarga era ignorado com CAPTCHA na tela. Agora, se o desafio continuar aberto por 10 min, a pÃƒÂ¡gina ÃƒÂ© recarregada para o OCR automÃƒÂ¡tico tentar de novo (respeitando os limites de recarga existentes).
- **Chefes + Upar conclui o CAPTCHA sem exigir arena de chefe:** o observador passou a considerar o CAPTCHA resolvido tambÃƒÂ©m nesse modo quando ele aparece no campo, em vez de esperar uma entrada de arena que nÃƒÂ£o vai acontecer.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.107) em `chrome://extensions`; o AHK ÃƒÂ© o mesmo da 3.43.92.

## vtbox.js 3.43.106

- **Clique no chÃƒÂ£o (Minas/PraÃƒÂ§a) com o painel aberto:** `cliqueMundo` e `cliquePonto` agora desligam `pointer-events` do painel do bot por 320 ms quando o ponto projetado cai debaixo dele, como jÃƒÂ¡ fazia nos cliques de botÃƒÂ£o. Antes o clique fÃƒÂ­sico acertava o painel em vez do canvas: o herÃƒÂ³i nÃƒÂ£o andava atÃƒÂ© a entrada da mina (Ã¢â‚¬Å“falha de deslocamentoÃ¢â‚¬Â), nÃƒÂ£o minerava o Ferro e o pepita ficava em 0 lotes/0 pepitas.
- **Clique atravessa o painel mesmo com filhos interativos:** `desligarPainel` desliga `pointer-events` da raiz e de todos os descendentes do painel por 320 ms (antes sÃƒÂ³ a raiz era desligada; filhos com `pointer-events:auto`, como o cabeÃƒÂ§alho do painel, continuavam engolindo o clique em itens do menu como ProfissÃƒÂµes).
- **Jazida do radar recusada sob o painel:** `campo` exigia que o `elementFromPoint` da pÃƒÂ¡gina devolvesse o iframe; com o painel do bot aberto o topo ÃƒÂ© o painel, entÃƒÂ£o retornava `false` sem clicar, bloqueava a rocha por 10 s e o pepita ficava em Ã¢â‚¬Å“Ferro na tela ocupadoÃ¢â‚¬Â com 0 lotes. Agora aceita a cobertura do painel (que ÃƒÂ© desligado por 320 ms em `cliquePonto`/`liberarPonto`) e clica no pixel da rocha normalmente.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.106) em `chrome://extensions`; o AHK ÃƒÂ© o mesmo da 3.43.92.

## vtbox.js 3.43.105

- **Menu fechado nÃƒÂ£o conta mais como aberto:** `visivel` agora exige o centro do elemento dentro da janela. Antes os itens `.rtp-*` fora da tela (Menu de FunÃƒÂ§ÃƒÂµes fechado) passavam como visÃƒÂ­veis e `garantirBuild` clicava em Habilidades sem abrir o Menu, deixando o pepita em Ã¢â‚¬Å“ligadoÃ¢â‚¬Â sem agir depois do F5.
- **Menu novo: ProfissÃƒÂµes fora da tela:** o Menu de FunÃƒÂ§ÃƒÂµes novo mantÃƒÂ©m os itens fora do viewport no DOM (ex.: `ProfissÃƒÂµes` em x=1969 com a janela em 1920 px). O bot sÃƒÂ³ clica em item realmente dentro da tela e, se precisar, filtra pela busca do menu com digitaÃƒÂ§ÃƒÂ£o fÃƒÂ­sica (`Prof`), trazendo o item para o topo; antes clicava fora da tela e o pepita/MineraÃƒÂ§ÃƒÂ£o pausava em Ã¢â‚¬Å“Sem resposta em Menu Ã¢â€ â€™ ProfissÃƒÂµesÃ¢â‚¬Â.
- **Minerar (pepita) sem picareta:** quando a ficha diz Ã¢â‚¬Å“Sem picaretaÃ¢â‚¬Â, o bot agora abre **Menu Ã¢â€ â€™ ServiÃƒÂ§os Ã¢â€ â€™ Grumbar** pela interface (com busca se necessÃƒÂ¡rio) e clica em **Comprar picareta**; antes fechava a ficha, andava atÃƒÂ© a PraÃƒÂ§a e parava com Ã¢â‚¬Å“Abra ProfissÃƒÂµes com o Grumbar na PraÃƒÂ§a (114,42)Ã¢â‚¬Â.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.105) em `chrome://extensions`; o AHK ÃƒÂ© o mesmo da 3.43.92.

## vtbox.js 3.43.103

- **OpÃƒÂ§ÃƒÂ£o duplicada removida de FunÃƒÂ§ÃƒÂµes:** **Evoluir de Tier sozinho** saiu da aba **FunÃƒÂ§ÃƒÂµes**; o controle ÃƒÂºnico agora ÃƒÂ© o switch **Evoluir de Tier automaticamente** em **Modo Ã¢â€ â€™ FunÃƒÂ§ÃƒÂ£o Ã¢â€ â€™ Upar** e **Chefes + Upar**. A preferÃƒÂªncia continua a mesma em `vtCfg.evoluirTier`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.103) em `chrome://extensions`; o AHK ÃƒÂ© o mesmo da 3.43.92.

## vtbox.js 3.43.102

- **Switch de evoluÃƒÂ§ÃƒÂ£o de Tier na tela do modo:** em **Modo Ã¢â€ â€™ FunÃƒÂ§ÃƒÂ£o Ã¢â€ â€™ Upar** e **Chefes + Upar** aparece **Evoluir de Tier automaticamente (Nv 100/200/400/600)**. Ligado, o bot evolui sozinho ao chegar ao nÃƒÂ­vel mÃƒÂ¡ximo; desligado, fica no nÃƒÂ­vel mÃƒÂ¡ximo atÃƒÂ© vocÃƒÂª evoluir manualmente. A mudanÃƒÂ§a ÃƒÂ© salva na hora em `vtCfg` (`evoluirTier`), sem pausar nem recarregar, e ÃƒÂ© a mesma preferÃƒÂªncia de **FunÃƒÂ§ÃƒÂµes Ã¢â€ â€™ Evoluir de Tier sozinho**.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.102) em `chrome://extensions`; o AHK ÃƒÂ© o mesmo da 3.43.92.

## vtbox.js 3.43.101

- **Teleporte entre regiÃƒÂµes apÃƒÂ³s evoluir de Tier:** a lista de mapas do jogo agora ÃƒÂ© por regiÃƒÂµes com setas `.amu-seta.esq/.dir` (nÃƒÂ£o tem mais `.amu-pags`). Depois de evoluir para T2 o personagem volta ao Nv 1 mas continua no mapa antigo (ex.: SantuÃƒÂ¡rio das Trevas, RegiÃƒÂ£o 4); a lista abria na RegiÃƒÂ£o 4 e `selecionarNaLista` nÃƒÂ£o achava Clareira do Alvorecer, entÃƒÂ£o o Upar ficava preso no mapa de Nv 98Ã¢â‚¬â€œ100 caÃƒÂ§ando com Nv 1. Agora ele navega as setas atÃƒÂ© a regiÃƒÂ£o do mapa destino e teleporta.
- **EvoluÃƒÂ§ÃƒÂ£o de Tier destravada (Nv 100/200/400/600):** o GrimÃƒÂ³rio aberto (`#grimTela`) cobre o jogo inteiro e nÃƒÂ£o era fechado pelo bot; agora `fecharPopups` e `fecharJanelasPresas` fecham pelo `.gr-x` antes de qualquer menu. `evoluirTier` tambÃƒÂ©m fecha o GrimÃƒÂ³rio, espera o Menu abrir (atÃƒÂ© 3,7 s) e tenta clicar em EvoluÃƒÂ§ÃƒÂ£o duas vezes, verificando a janela antes de desistir; antes ficava repetindo Ã¢â‚¬Å“a janela de EvoluÃƒÂ§ÃƒÂ£o nÃƒÂ£o abriuÃ¢â‚¬Â e o personagem passava minutos no nÃƒÂ­vel mÃƒÂ¡ximo sem XP.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.101) em `chrome://extensions`; o AHK ÃƒÂ© o mesmo da 3.43.92.

## vtbox.js 3.43.99

- **HorÃƒÂ¡rio dos chefes sÃƒÂ³ limita Chefes + Upar:** em Chefes globais, MineraÃƒÂ§ÃƒÂ£o/Pescaria com chefes e Evento, o favorito vivo ÃƒÂ© sempre procurado mesmo fora das faixas configuradas; antes `chefeNaJanela` aplicava as faixas em todos os modos e o bot ficava em Ã¢â‚¬Å“aguardando um chefe favorito nascerÃ¢â‚¬Â com o botÃƒÂ£o Entrar disponÃƒÂ­vel.
- **Observador de CAPTCHA com proteÃƒÂ§ÃƒÂ£o ao montar:** falha ao montar o painel agora fica registrada em `__obsErr` e no console, sem interromper o restante da extensÃƒÂ£o.
- **CAPTCHA resolvido nÃƒÂ£o fica mais pausado pelo prÃƒÂ³prio Observador:** o clique fÃƒÂ­sico que o Observador dÃƒÂ¡ no botÃƒÂ£o do bot para pausÃƒÂ¡-lo durante o desafio era confundido com pausa do operador (`pausa_pelo_operador`) e o ensaio ficava parado mesmo apÃƒÂ³s o jogo aceitar a resposta; agora, nos estados de CAPTCHA, desligar o bot nÃƒÂ£o marca pausa do operador (sÃƒÂ³ marca quando o estado ÃƒÂ© `rodando`). Depois de entrar na arena o Observador libera o bot e retoma sozinho.
- **Janela de Equipamento aberta nÃƒÂ£o bloqueia mais a entrada no chefe:** se `#rivOverlay` ficar aberta por cima da lista (por exemplo, a venda perdeu o foco no meio), `procurarChefe` fecha pelo `.riv-x` antes de clicar Ã¢â‚¬Å“EntrarÃ¢â‚¬Â; antes o clique batia no cabeÃƒÂ§alho do Equipamento e o status ficava repetindo Ã¢â‚¬Å“chefe favorito no campo: entrandoÃ¢â‚¬Â.

- **Cliques fÃƒÂ­sicos com painel lateral/DevTools ancorado ÃƒÂ  direita:** `paraTela` nÃƒÂ£o soma mais meia sobra horizontal inexistente quando `innerWidth` ÃƒÂ© menor que `outerWidth` (painel lateral aberto), nem perde o deslocamento da barra do Chrome; antes o clique do AHK caÃƒÂ­a ~193 px ÃƒÂ  direita e ~95 px acima do alvo, e botÃƒÂµes como o Menu do jogo nÃƒÂ£o abriam.
- **Chefes globais volta a abrir a lista:** o bot sÃƒÂ³ clica no botÃƒÂ£o Ã¢â‚¬Å“AbrirÃ¢â‚¬Â do painel HUD de Chefes de Mundo quando ele estÃƒÂ¡ visÃƒÂ­vel; com o painel recolhido, abre o Menu Ã¢â€ â€™ Chefes (ou clica numa linha/`#wbxStage` do painel) para abrir o Combate ao Chefe, em vez de clicar para sempre no `#btnWorldBoss` oculto.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.99) em `chrome://extensions`; o AHK ÃƒÂ© o mesmo da 3.43.92.

## vtbox.js 3.43.96

- **Mapa-MÃƒÂºndi da CaÃƒÂ§ada preso nÃƒÂ£o bloqueia mais o Upar:** `fecharJanelasPresas` agora fecha `#panelMapa` pelo botÃƒÂ£o Ã¢â‚¬Å“Voltar ÃƒÂ  cidadeÃ¢â‚¬Â (`#btnHuntBackCity`) quando ele fica aberto cobrindo o mapa; antes o Upar registrava Ã¢â‚¬Å“Teleporte Ã‚Â· a lista de mapas nÃƒÂ£o abriuÃ¢â‚¬Â e ficava parado na Pescaria/Enseada.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.96) em `chrome://extensions`; o AHK ÃƒÂ© o mesmo da 3.43.92.

## vtbox.js 3.43.95

- **Pescaria destravada apÃƒÂ³s Ã¢â‚¬Å“CaÃƒÂ§ada encerradaÃ¢â‚¬Â:** quando o resultado da CaÃƒÂ§ada (`#btnHuntAgain` / `#panelHunt.hunt-solto`) estÃƒÂ¡ aberto, `pararOndasParaAtividade` fecha a janela pelo `.hs-x` (ou Ã¢â‚¬Å“Voltar ao mapaÃ¢â‚¬Â) e considera a CaÃƒÂ§ada parada, em vez de clicar Ã¢â‚¬Å“PararÃ¢â‚¬Â da HUD compacta para sempre e ficar em Ã¢â‚¬Å“Confirmando que a CaÃƒÂ§ada parouÃ¢â‚¬Â.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.95) em `chrome://extensions`; o AHK ÃƒÂ© o mesmo da 3.43.92.

## vtbox.js 3.43.94

- **Barra nÃƒÂ£o ÃƒÂ© mais reorganizada para o preset errado ao iniciar:** aplicar um preset na aba Builds nÃƒÂ£o sobrescreve mais a preferÃƒÂªncia global Ã¢â‚¬Å“Objetivo da barraÃ¢â‚¬Â (fica **AutomÃƒÂ¡tico**, seguindo o modo/build ativo). Antes, aplicar Build 2 na Pescaria deixava o objetivo salvo como `dg`, e no prÃƒÂ³ximo F5 o Upar reorganizava a barra para DG durante a inicializaÃƒÂ§ÃƒÂ£o (podendo perder skills). A preferÃƒÂªncia global existente volta para `auto` ao atualizar esta versÃƒÂ£o.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.94) em `chrome://extensions`; o AHK ÃƒÂ© o mesmo da 3.43.92.

## vtbox.js 3.43.93

- **Conquistas pelo Menu sem erro:** corrigido `todos is not defined` em `resgatarConquistas` (Upar usava helper do Chefes); agora usa `Array.from(document.querySelectorAll('button.rtp-menu'))` e abre pelo botÃƒÂ£o `.rtp-conquistas`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.93); o AHK ÃƒÂ© o mesmo da 3.43.92.

## vtbox.js 3.43.92

- **Teclas pendentes preservadas atÃƒÂ© o AHK confirmar a liberaÃƒÂ§ÃƒÂ£o:** `teclaUp` sÃƒÂ³ remove a tecla de `presas` apÃƒÂ³s resposta 2xx; `liberarTeclas` sÃƒÂ³ limpa depois do `L` confirmado, mantÃƒÂ©m as pendÃƒÂªncias em falha/timeout e o watchdog tenta de novo. No AHK, `L` sÃƒÂ³ tira da lista a tecla cujo `SendInput` de soltura deu certo e um `K` com keyup falho registra a tecla para soltar depois.
- **Sem fallbacks diretos nas aÃƒÂ§ÃƒÂµes do jogo:** removidos `setVtBarra` (barra sÃƒÂ³ pela HUD fÃƒÂ­sica), `VT_MP.auto`, `VT_MP.vaiPara`, `ARC_PESCA_MAPA.comeca/acao/para` (Pescaria inicia clicando no alvo do pesqueiro no canvas, lanÃƒÂ§a/fisga/puxa/puxa por `.ph-acao` e para por `.ph-sair`), `ARC_PARTY.kick/invite/leave` (expulsar pelo Gerenciar grupo, convidar pelo Criar Grupo/Convite, sair por Sair do grupo), `ARC_RGP_ACHAR.abrir/fechar`, `ARC_SERVIDORES.abrir`, `ARC_PROF.abrir`, `ARC_CONQ.abrir`, `conq.fechar` e setter direto de input (preÃƒÂ§o do Valtor, coordenadas do mapa, anÃƒÂºncio da PT e CAPTCHA usam clique + teclado fÃƒÂ­sico).
- **Servidor, profissÃƒÂµes e anÃƒÂºncio de PT:** abertura pelo Menu Ã¢â€ â€™ Servidor/ProfissÃƒÂµes via clique; seleÃƒÂ§ÃƒÂ£o do mapa e recado do anÃƒÂºncio por seleÃƒÂ§ÃƒÂ£o/teclado fÃƒÂ­sicos.
- **`cliqueMundo` corrigido:** converte a coordenada de `vaiPara` (dados = interno Ãƒâ€” ks) para a cÃƒÂ¢mera interna antes de projetar no canvas; antes o clique fÃƒÂ­sico caÃƒÂ­a 1,3Ãƒâ€” longe do alvo.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.92) em `chrome://extensions` e reinicie o `arc-cliques.ahk` (mudou a soltura de teclas pendentes).

## arc-cliques.ahk (sem mudanÃƒÂ§a no vtbox.js)

- **Campo de coordenada do mapa nÃƒÂ£o concatena mais:** o comando `T` (digitar) agora limpa o campo focado com `End` + 12 `Backspace` fÃƒÂ­sicos antes de `SendText`, em vez de `Ctrl+A` por `SendInput` (que nÃƒÂ£o selecionava o texto nos inputs do jogo e fazia `114` + `50` virar `11504`, deixando o bot parado na entrada do mapa soltando buffs). Afeta tambÃƒÂ©m preÃƒÂ§o do Valtor, CAPTCHA e chat, que passam a substituir o conteÃƒÂºdo do campo.
- **Para atualizar:** reinicie o `arc-cliques.ahk` (ou o `Iniciar-Bot.bat`); nÃƒÂ£o precisa recarregar a extensÃƒÂ£o.

## vtbox.js 3.43.91

- **Ajuste fÃƒÂ­sico da barra com retentativa e espera do seletor:** cada remoÃƒÂ§ÃƒÂ£o/atribuiÃƒÂ§ÃƒÂ£o confere o slot, tenta de novo uma vez se o seletor ou o menu de contexto nÃƒÂ£o responder, e espera o seletor `.rcbp-ico` fechar antes de ir ao prÃƒÂ³ximo slot; evita perder uma skill (ex.: Portas do Infinito) quando o clique seguinte caÃƒÂ­a no seletor ainda aberto.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.91) em `chrome://extensions`.

## vtbox.js 3.43.90

- **Barra na ordem real do jogo:** a HUD usa as teclas `[4,5,6,7,Q,E,Z,X]`, mas `ArcChar.vtBarraOf()` devolve os slots na ordem interna `[Q,E,4,5,6,7,Z,X]`. A conferÃƒÂªncia e o ajuste agora convertem entre as duas ordens; antes o buff podia ir para a tecla errada e o bot dizia Ã¢â‚¬Å“OKÃ¢â‚¬Â numa barra fora do preset.
- **Clique direito sob o painel:** `menuContexto` usa a mesma liberaÃƒÂ§ÃƒÂ£o de cobertura do clique esquerdo (painel do bot/HUD da CaÃƒÂ§ada) por um instante; antes o botÃƒÂ£o direito na barra podia acertar o painel aberto.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.90) em `chrome://extensions`.

## vtbox.js 3.43.89

- **Ajuste fÃƒÂ­sico da barra mais seguro:** antes de mexer na barra, fecha a janela de Equipamento/InventÃƒÂ¡rio (`#rivOverlay`) pelo X fÃƒÂ­sico, que podia cobrir os slots Z/X e fazer o clique cair no Cofre; se nÃƒÂ£o houver X, libera o `pointer-events` do overlay por alguns segundos.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.89) em `chrome://extensions` (e reinicie o `arc-cliques.ahk` se ainda nÃƒÂ£o reiniciou desde a 3.43.88).

## vtbox.js 3.43.88 Ã¢â‚¬â€ auditoria de aÃƒÂ§ÃƒÂµes, foco e ponte AHK

- **Teclas presas:** tecla segurada agora ÃƒÂ© solta ao pausar, perder o foco, trocar de aba, fechar/recarregar a pÃƒÂ¡gina, no watchdog de foco e no encerramento do AutoHotkey. O `keyup` nÃƒÂ£o ÃƒÂ© mais descartado sem foco; a ponte tem `liberarTeclas()` (comando `L` no AHK) que solta todas sem ativar janela.
- **Pausa temporÃƒÂ¡ria do humanizador:** nÃƒÂ£o grava mais `ligado=false` em `cfg`; usa portÃƒÂ£o temporÃƒÂ¡rio em `canAct/enabled`. Uma parada manual (F8/botÃƒÂ£o) nÃƒÂ£o ÃƒÂ© desfeita nem religada pelo timeout.
- **Limites de cura preservados:** o humanizador deixou de trocar os limites efetivos de HP/MP pelos aleatÃƒÂ³rios 58Ã¢â‚¬â€œ76 / 40Ã¢â‚¬â€œ62; usa exatamente os valores configurados pelo jogador.
- **Ponte AHK mais rÃƒÂ­gida:** `SendInput` ÃƒÂ© verificado (HTTP 200 sÃƒÂ³ quando o Windows aceitou o evento); coordenadas fora da tela e comandos atrasados (timestamp > 600 ms) sÃƒÂ£o recusados; `keyup` e liberaÃƒÂ§ÃƒÂ£o nÃƒÂ£o dependem de foco; novo comando `T` digita texto com Ctrl+A + `SendText`; o AHK registra teclas seguradas e as solta no encerramento. Sem fallback sintÃƒÂ©tico algum.
- **AÃƒÂ§ÃƒÂµes do jogo centralizadas na ponte:** Automatico do jogo (F fÃƒÂ­sico) em Dungeons, PerseguiÃƒÂ§ÃƒÂ£o, Aprendizado e baÃƒÂº de chefe; movimento no chÃƒÂ£o/clique no mundo via cÃƒÂ¢mera (PerseguiÃƒÂ§ÃƒÂ£o, baÃƒÂº de chefe e mineraÃƒÂ§ÃƒÂ£o); Pescaria lanÃƒÂ§a/fisga/puxa pelo botÃƒÂ£o `.ph-acao` e para por `.ph-sair` (iniciar no pesqueiro ainda usa `ARC_PESCA_MAPA.comeca`); barra de skills organizada por cliques fÃƒÂ­sicos na HUD em vez de `setVtBarra` direto; coordenadas do mapa e preÃƒÂ§o no Valtor digitados por teclado fÃƒÂ­sico; CAPTCHA respondido digitando no campo; chat de Grupo enviado pela janela de chat; Mochila/Equipamentos abertos e fechados por clique, Conquistas pelo Menu, Achar grupo por `.rgp-bt-achar`, servidor por Menu Ã¢â€ â€™ Servidor, saÃƒÂ­da do grupo por `.rgp-bt-sair` + confirmaÃƒÂ§ÃƒÂ£o; fallback de teleporte nÃƒÂ£o usa mais `ARC_PORTAL.irMapa()` direto.
- **DocumentaÃƒÂ§ÃƒÂ£o:** Windows descrito como **entrada do Windows via AutoHotkey** (`SendInput`), sem prometer entrada fÃƒÂ­sica de hardware nem indetectabilidade.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.88) em `chrome://extensions` ou no Tampermonkey, reinicie o `arc-cliques.ahk` (novos comandos `T`/`L`) e dÃƒÂª F5 no jogo.

## vtbox.js 3.43.87

- **Pescador do preset de ouro (Build 2) mais enxuto:** o ouro da pescaria vem sÃƒÂ³ do **Mestre das ÃƒÂguas** (6% por pescaria de 100 + 15Ãƒâ€”nÃƒÂ­vel; peixe, Siri e CamarÃƒÂ£o sÃƒÂ£o trofÃƒÂ©us sem valor de ouro). O plano agora compra **PaciÃƒÂªncia 5** (9 pts, Ã¢Ë†â€™25% de espera Ã¢â€ â€™ mais lanÃƒÂ§amentos/hora), **Linha Forte 5** (9 pts, faixa verde maior) e **Pesca Farta 2** (2 pts) = os **20 pts** exigidos pela ÃƒÂ¡rvore, e **Mestre das ÃƒÂguas** (5 pts) no Nv 40 = **25 pts** no Pescador (antes eram 41). **Isca Certeira** sai (o bot fisga em milissegundos) e **Faro de Raridade** continua fora (sÃƒÂ³ trofÃƒÂ©u). Os 16 pontos liberados vÃƒÂ£o para Delver/Arcanista e para o T2.
- **AtenÃƒÂ§ÃƒÂ£o:** o bot nÃƒÂ£o remove pontos jÃƒÂ¡ gastos. Se a Build 2 jÃƒÂ¡ tiver Pescador cheio (41 pts), resete a ÃƒÂ¡rvore do Pescador manualmente no jogo e use **Builds Ã¢â€ â€™ Usar esta build agora** para comprar os 25 pts otimizados.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.87) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Gasta pontos/ouro sÃƒÂ³ ao clicar em Ã¢â‚¬Å“Usar esta build agoraÃ¢â‚¬Â.

## vtbox.js 3.43.86

- **Salvar a build de Pescaria/Dungeon nÃƒÂ£o mexe mais no preset do Upar:** o preset global de pontos (Farm, DG, PvP) sÃƒÂ³ ÃƒÂ© gravado quando o modo atual ÃƒÂ© Upar ou Chefes + Upar; nos demais modos a aba Builds salva apenas a build do modo. Antes, aplicar a Build 2 estando na Pescaria trocava o preset do Upar de Farm para DG.
- **Status e Ã¢â‚¬Å“Salvo agoraÃ¢â‚¬Â atualizam ao fim:** depois de Ã¢â‚¬Å“Usar esta build agoraÃ¢â‚¬Â, a aba Builds redesenha a configuraÃƒÂ§ÃƒÂ£o salva e o resultado final (pontos, ouro e barra).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.86) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.85

- **PrÃƒÂ©via da aba Builds acompanha a escolha:** ao trocar Ã¢â‚¬Å“Build do jogoÃ¢â‚¬Â ou Ã¢â‚¬Å“Preset de pontosÃ¢â‚¬Â, a seÃƒÂ§ÃƒÂ£o Ã¢â‚¬Å“Conferir o planoÃ¢â‚¬Â passa a mostrar o mesmo plano (Build 2 Ã¢â€ â€™ DG + Pescaria, Build 3 Ã¢â€ â€™ PvP, Build 1 Ã¢â€ â€™ Farm/World Boss) e a classe real do herÃƒÂ³i, sem precisar mexer no seletor de baixo.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.85) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.84

- **Classe correta no plano e na distribuiÃƒÂ§ÃƒÂ£o:** o campo do jogo usa `classe=mago`, que nÃƒÂ£o ÃƒÂ© o nome interno `magico`; a aba Builds caÃƒÂ­a em Sacerdotisa e calculava o plano errado para o MÃƒÂ¡gico. Agora a classe ÃƒÂ© lida de `ArcChar.activeKey()` (com apelidos `mago Ã¢â€ â€™ magico` e `ceifador Ã¢â€ â€™ heroifoice`) tanto na conferÃƒÂªncia quanto na preparaÃƒÂ§ÃƒÂ£o da build.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.84) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro alÃƒÂ©m do clique em Ã¢â‚¬Å“Usar esta build agoraÃ¢â‚¬Â.

## vtbox.js 3.43.83

- **Aba Builds mais simples e explicativa:** reorganizada em trÃƒÂªs partes numeradas Ã¢â‚¬â€ **Como o bot usa as builds** (explica Build 1/2/3 e que o bot nÃƒÂ£o reseta ÃƒÂ¡rvore), **1 Ã‚Â· Escolher build e preset** (seletores Ã¢â‚¬Å“Build do jogoÃ¢â‚¬Â e Ã¢â‚¬Å“Preset de pontosÃ¢â‚¬Â, com descriÃƒÂ§ÃƒÂ£o do preset, opÃƒÂ§ÃƒÂ£o de salvar no modo atual) e **2 Ã‚Â· Conferir o plano** / **3 Ã‚Â· Barra de skills**. O botÃƒÂ£o **Usar esta build agora** pausa, troca para a build escolhida, compra apenas os ranks pendentes do preset e depois reorganiza a barra na ordem calculada de maior DPS.
- **Preset de pontos no Modo:** rÃƒÂ³tulo Ã¢â‚¬Å“Preset de pontos automÃƒÂ¡ticosÃ¢â‚¬Â, textos explicativos e opÃƒÂ§ÃƒÂµes renomeadas (Build 1 Farm/Upar, Build 1 sÃƒÂ³ habilidades, Build 2 DG + Pescaria focado em ouro, Build 3 PvP VIP).
- **Sem bloqueio por pontos antigos:** a preparaÃƒÂ§ÃƒÂ£o da Build 2 nÃƒÂ£o recusa mais quando jÃƒÂ¡ existe ponto na outra profissÃƒÂ£o; o bot sÃƒÂ³ compra o que falta do preset e mantÃƒÂ©m o que jÃƒÂ¡ estÃƒÂ¡ na ÃƒÂ¡rvore. O reset continua manual.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.83) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Gasta pontos/ouro sÃƒÂ³ quando vocÃƒÂª clicar em Ã¢â‚¬Å“Usar esta build agoraÃ¢â‚¬Â; conferir o plano nÃƒÂ£o gasta nada.

## vtbox.js 3.43.82

- **Fechar o Menu de FunÃƒÂ§ÃƒÂµes de verdade:** com o painel do menu aberto, o botÃƒÂ£o `button.rtp-menu` fica coberto pelo prÃƒÂ³prio painel e o clique fÃƒÂ­sico nÃƒÂ£o fechava nada (o menu ficava preso cobrindo o mapa e as janelas, causando Ã¢â‚¬Å“a lista de mapas nÃƒÂ£o abriuÃ¢â‚¬Â e Ã¢â‚¬Å“janela, tier ou build nÃƒÂ£o confirmadosÃ¢â‚¬Â). Agora o bot clica no X do painel (`#rtpMenu .rml-x`) em `fecharJanelasPresas`, `abrirMundo`, `ligarCac` e `fecharJanelaEvolucao`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.82) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.81

- **Janela Ã¢â‚¬Å“CaÃƒÂ§ada encerradaÃ¢â‚¬Â fechando sozinha:** o painel de resultado da CaÃƒÂ§ada passou a usar `#panelHunt.hunt-solto .hs-x`; o fechamento antigo (`#cupBox .cup-x` / `.up-city-close`) nÃƒÂ£o achava mais o botÃƒÂ£o e a janela ficava aberta cobrindo a tela, inclusive durante a Pescaria. Corrigido no motor de Pescaria e no fecharCac.
- **Teste real do modo Pescaria:** na Enseada dos Pescadores o bot lanÃƒÂ§a, fisga e puxa na faixa verde, troca de isca (1x/5x/10x) e recolhe os peixes para a mochila.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.81) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.80

- **Menu de FunÃƒÂ§ÃƒÂµes nÃƒÂ£o fica mais preso:** ao religar a CaÃƒÂ§ada pelo Menu de FunÃƒÂ§ÃƒÂµes, o bot agora fecha o menu depois de clicar em CaÃƒÂ§ada; antes ele ficava aberto cobrindo o mapa e o bot registrava Ã¢â‚¬Å“a lista de mapas nÃƒÂ£o abriuÃ¢â‚¬Â, ficando preso no mesmo mapa. `abrirMundo` tambÃƒÂ©m fecha o Menu de FunÃƒÂ§ÃƒÂµes antes de abrir o mapa.
- **ConfirmaÃƒÂ§ÃƒÂ£o de chefe com CaÃƒÂ§ada ligada:** o diÃƒÂ¡logo Ã¢â‚¬Å“CaÃƒÂ§ada automÃƒÂ¡tica estÃƒÂ¡ ligada Ã¢â€ â€™ Pausar caÃƒÂ§ada e enfrentarÃ¢â‚¬Â agora clica direto no `#cfmYes` quando o texto corresponde, sem depender da lista genÃƒÂ©rica de botÃƒÂµes.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.80) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.79

- **Clique no Mapa do Mundo e no chefe de mapa:** o HUD lateral da CaÃƒÂ§ada (`#vtLatBox`, iframe fixo ÃƒÂ  esquerda) cobria os itens da lista de mapas (como Vilarejo Soterrado) e engolia o clique fÃƒÂ­sico; o bot achava que o mapa/chefe Ã¢â‚¬Å“nÃƒÂ£o liberouÃ¢â‚¬Â e ficava preso no mesmo mapa com XP reduzido. A ponte AHK agora detecta quando o alvo estÃƒÂ¡ coberto por esse HUD (ou pelo painel do bot) e libera o `pointer-events` por um instante para o clique atravessar.
- **Troca de mapa apÃƒÂ³s passar do nÃƒÂ­vel:** com o clique funcionando, o bot abre o Chefe, encontra o botÃƒÂ£o Ã¢â‚¬Å“EnfrentarÃ¢â‚¬Â habilitado (Nekropos em Vilarejo Soterrado) e segue a progressÃƒÂ£o para Enseada de Kazan Ã¢â€ â€™ Ermo Rachado.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.79) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.78

- **SaÃƒÂ­da garantida da PraÃƒÂ§a:** o fallback de farm agora usa primeiro `ARC_PORTAL.irMapa()` do prÃƒÂ³prio jogo (sem depender da janela do mapa/cliques) e, se falhar, o fluxo normal; alÃƒÂ©m disso o laÃƒÂ§o do Upar tenta sair da cidade a cada 15 s antes de rodar as tarefas. Corrige o caso em que a rotina retornava cedo e o bot ficava em Ã¢â‚¬Å“caÃƒÂ§ando em PraÃƒÂ§aÃ¢â‚¬Â sem farmar.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.78) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.77

- **Rede de seguranÃƒÂ§a contra ficar na PraÃƒÂ§a:** se `rotinaCampo` retornar mas o personagem continuar na cidade, o bot forÃƒÂ§a a saÃƒÂ­da para o mapa acessÃƒÂ­vel mais alto a cada 20 s. Evita qualquer retorno antecipado deixar o farm parado na PraÃƒÂ§a.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.77) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.76

- **Fallback tambÃƒÂ©m quando o alvo estÃƒÂ¡ bloqueado por outro motivo:** se o mapa do nÃƒÂ­vel estÃƒÂ¡ inacessÃƒÂ­vel e o motivo nÃƒÂ£o ÃƒÂ© Ã¢â‚¬Å“chefeÃ¢â‚¬Â (ou `mapaAlvo` retorna vazio), o bot agora procura o mapa acessÃƒÂ­vel mais alto e teleporta, em vez de retornar cedo e continuar na PraÃƒÂ§a.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.76) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.75

- **ManutenÃƒÂ§ÃƒÂ£o ocupada segura o laÃƒÂ§o do Upar:** com `comprando=true` (vendas, ovos ou CaÃƒÂ§ada em andamento), `manutencao()` agora retorna `true` em vez de `false`; antes o Upar comeÃƒÂ§ava tarefas e teleportes no meio da venda e abortava com Ã¢â‚¬Å“Teleporte Ã‚Â· Modo pausadoÃ¢â‚¬Â.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.75) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.74

- **Fallback de farm mais seguro:** quando o chefe do mapa seguinte nÃƒÂ£o libera (ou jÃƒÂ¡ consta feito), o bot procura o mapa acessÃƒÂ­vel mais alto abaixo do alvo e teleporta para lÃƒÂ¡; tambÃƒÂ©m dispara o fallback se o mapa anterior tambÃƒÂ©m estiver trancado, em vez de condicionar sÃƒÂ³ a `acesso(ant)?.ok !== false`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.74) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.73

- **NÃƒÂ£o fica mais parado na PraÃƒÂ§a quando o chefe de progressÃƒÂ£o Ã¢â‚¬Å“ainda nÃƒÂ£o liberouÃ¢â‚¬Â:** se o mapa seguinte exige o chefe do mapa anterior e o jogo recusa a entrada, o bot agora vai farmar no mapa anterior acessÃƒÂ­vel em vez de ficar na PraÃƒÂ§a repetindo a tentativa de chefe a cada minuto (era isso que travava XP, pontos e Modo Combate).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.73) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.72

- **CorreÃƒÂ§ÃƒÂ£o do teleporte a partir da PraÃƒÂ§a:** a checagem `campoUp() !== m` foi trocada por `m && campoUp() !== m`; antes a condiÃƒÂ§ÃƒÂ£o `undefined === undefined` continuava retornando cedo em `rotinaCampo` e o bot ficava andando/clicando na PraÃƒÂ§a (atÃƒÂ© abrindo NPCs como o Cubo de SÃƒÂ­ntese) sem ir para o mapa de caÃƒÂ§a. Agora escolhe o mapa do nÃƒÂ­vel e teleporta.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.72) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.71

- **Sai da PraÃƒÂ§a para o mapa de caÃƒÂ§a:** corrigido `rotinaCampo` retornando cedo quando `campoUp()` era `undefined` na PraÃƒÂ§a; o bot ficava Ã¢â‚¬Å“caÃƒÂ§ando em PraÃƒÂ§aÃ¢â‚¬Â sem teleportar, sem subir XP, sem modo combate e sem distribuir pontos (dependem do laÃƒÂ§o de campo).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.71) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.70

- **Sem ficar preso em spot ruim:** quando o spot nÃƒÂ£o dÃƒÂ¡ XP ou todos estÃƒÂ£o ocupados (ou a lista de jogadores nÃƒÂ£o chega), o bot troca para o prÃƒÂ³ximo/menos disputado em vez de devolver Ã¢â‚¬Å“nenhum livreÃ¢â‚¬Â e congelar no mesmo ponto. TambÃƒÂ©m zera o bloqueio de reenvio ao trocar de spot.
- **Modo Combate a partir do Nv 50 em qualquer mapa:** removida a exigÃƒÂªncia de o nÃƒÂ­vel estar na faixa do mapa; com 50+ o bot liga o Modo Combate no campo mesmo farmando mapa de nÃƒÂ­vel menor (ex.: Nv 53 no Bambuzal).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.70) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.69

- **Sem rajada de skills na entrada do mapa:** ao chegar num mapa de farm, o bot espera atÃƒÂ© 8 s (tempo do spot) antes de soltar habilidades. Antes ele disparava todas as skills na entrada, sem alvo, deixando-as em recarga antes de chegar ao spot.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.69) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.68

- **Ã¢â‚¬Å“PrÃƒÂ³ximo mapa liberadoÃ¢â‚¬Â mais robusto:** alÃƒÂ©m do texto, o bot reconhece o botÃƒÂ£o fixo `#cfmNo` do modal do jogo (Agora nÃƒÂ£o) e variaÃƒÂ§ÃƒÂµes de texto (`mapa liberado`, com ou sem acento). Funciona em qualquer mapa/tier e em qualquer modo, enquanto o bot estiver ligado e a aba do jogo em foco.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.68) no Tampermonkey ou em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.67

- **Aviso Ã¢â‚¬Å“PrÃƒÂ³ximo mapa liberadoÃ¢â‚¬Â fecha sozinho:** o modal do jogo (`Ir agora` / `Agora nÃƒÂ£o`) ficava por cima do mapa e impedia o clique/deslocamento atÃƒÂ© o spot, deixando o personagem parado soltando skills. O bot clica em **Agora nÃƒÂ£o** e segue o prÃƒÂ³prio mapa.
- **Spot sem lista de jogadores:** quando o jogo nÃƒÂ£o envia a lista de outros jogadores (ou o mapa estÃƒÂ¡ vazio), o bot agora vai para o melhor spot mesmo assim, em vez de ficar parado na entrada; quando a lista chega, volta a evitar spots disputados.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.67) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.66

- **Skills paradas na PraÃƒÂ§a ou no baÃƒÂº:** o bot nÃƒÂ£o solta mais habilidades na cidade (PraÃƒÂ§a, onde o AutomÃƒÂ¡tico fica desligado de propÃƒÂ³sito) nem enquanto estÃƒÂ¡ indo pegar o baÃƒÂº de um chefe de mapa morto. As skills continuam saindo normalmente no campo e nas lutas.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.66) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.65

- **Janela de Equipamento/Mochila fecha ao terminar:** o bot usava cliques nos `Ã¢Å“â€¢` das duas janelas sem esperar a animaÃƒÂ§ÃƒÂ£o/redesenho e, se a janela jÃƒÂ¡ estivesse aberta de outra rotina, nÃƒÂ£o fechava mais. Agora usa `ARC_RIV.abrir()` para abrir e `ARC_RIV.fechar()` para fechar de verdade (com fechamento pelos `Ã¢Å“â€¢` um a um como reserva) depois de Ã¢â‚¬Å“Equipar os melhoresÃ¢â‚¬Â. Sem clique sintÃƒÂ©tico.
- **BaÃƒÂº do chefe de mapa (prÃƒÂ³ximo mapa):** depois de matar o chefe de mapa, o bot volta a andar atÃƒÂ© o baÃƒÂº que cai no ponto do chefe para ser teleportado ÃƒÂ  cidade, em Upar e Chefes + Upar. Antes o minimapa podia deixar de mostrar Ã¢â‚¬Å“Chefe Ã¢â‚¬â€Ã¢â‚¬Â logo apÃƒÂ³s a morte e o bot limpava o ponto do baÃƒÂº antes de chegar, ficando parado; agora hÃƒÂ¡ uma janela de 15 s para concluir o caminho e pegar o baÃƒÂº.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.65) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.64

- **Zero clique sintÃƒÂ©tico de fallback:** removido o ÃƒÂºltimo fallback `isTrusted=false` da ponte AHK. Agora clique/tecla sÃƒÂ³ saem como evento fÃƒÂ­sico confiÃƒÂ¡vel; se o AHK recusar, falhar ou o jogo perder o foco, a aÃƒÂ§ÃƒÂ£o ÃƒÂ© simplesmente pulada (sem `el.click()`/evento sintÃƒÂ©tico e sem `real:0` no log do jogo). A ÃƒÂºnica exceÃƒÂ§ÃƒÂ£o ÃƒÂ© o link de download do prÃƒÂ³prio painel, que nÃƒÂ£o tem rÃƒÂ³tulo e nÃƒÂ£o entra no `acoes_log`.
- **Auditoria dos demais pontos:** aplicar modo pendente, retomar apÃƒÂ³s CAPTCHA e atalho coberto pela janela de chefe tambÃƒÂ©m passam a usar clique fÃƒÂ­sico; com o jogo em foco ou AHK online nÃƒÂ£o hÃƒÂ¡ mais clique sintÃƒÂ©tico no fluxo normal.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.64) no Tampermonkey ou em `chrome://extensions`, dÃƒÂª F5 no jogo e mantenha a aba do jogo em foco. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.63

- **Auditoria de cliques sintÃƒÂ©ticos (`real:0`):** alÃƒÂ©m do fallback em segundo plano da 3.43.62, os pontos restantes que ainda podiam gerar clique com `isTrusted=false` passam a usar clique fÃƒÂ­sico quando o jogo estÃƒÂ¡ em foco: aplicar modo pendente, retomar o bot apÃƒÂ³s CAPTCHA e atalhos cobertos pela janela de chefe. Com o AHK online, o uso normal nÃƒÂ£o gera mais clique sintÃƒÂ©tico.
- **CaÃƒÂ§ada sem cliques repetidos:** se a CaÃƒÂ§ada estÃƒÂ¡ rodando em janela flutuante/recolhida (`#panelHunt` com `.char-arena/.boss-hud/.fish-hud`), o bot reconhece que ela estÃƒÂ¡ ativa e nÃƒÂ£o fica clicando em CaÃƒÂ§ada de novo a cada tentativa ("VocÃƒÂª jÃƒÂ¡ estÃƒÂ¡ numa caÃƒÂ§ada").
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.63) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.62

- **Sem cliques sintÃƒÂ©ticos em segundo plano (`real:0`):** o jogo registra cada clique no log de aÃƒÂ§ÃƒÂµes com `real: 1` (evento confiÃƒÂ¡vel) ou `real: 0` (`isTrusted=false`). Desde a 3.43.60, ao sair da aba do jogo, o bot continuava clicando pelo fallback sintÃƒÂ©tico e enchia o log de `real: 0`; isso ÃƒÂ© uma assinatura forte de automaÃƒÂ§ÃƒÂ£o. Agora, sem a aba do jogo visÃƒÂ­vel e focada, a ponte nÃƒÂ£o clica nem tecla nada (nem sintÃƒÂ©tico) e espera o foco voltar para mandar evento fÃƒÂ­sico confiÃƒÂ¡vel.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.62) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Mantenha a aba do jogo em foco enquanto o bot roda. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.61

- **CaÃƒÂ§ada retomada em Chefes + Upar:** quando o jogo mostra "VocÃƒÂª caiu!" (botÃƒÂ£o **CaÃƒÂ§ar de novo**) no modo Chefes + Upar, o bot agora clica e retoma a CaÃƒÂ§ada; antes sÃƒÂ³ Upar, Chefes globais e Chefes de mapa faziam isso e o painel ficava em "CaÃƒÂ§ada encerrada". A mesma retomada vale para Chefes + MineraÃƒÂ§ÃƒÂ£o, Chefes + Pescaria e Chefes + Dungeon. Se a CaÃƒÂ§ada estiver parada (ex.: depois de F5), Chefes + Upar tambÃƒÂ©m inicia a CaÃƒÂ§ada sozinho quando a opÃƒÂ§ÃƒÂ£o CaÃƒÂ§ada estÃƒÂ¡ ligada, abrindo o Menu de FunÃƒÂ§ÃƒÂµes quando o botÃƒÂ£o CaÃƒÂ§ada estÃƒÂ¡ recolhido.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.61) no Tampermonkey ou em `chrome://extensions` e dÃƒÂª F5 no jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.60

- **Cliques e teclas sÃƒÂ³ na tela do jogo:** com o bot ligado em outra aba ou janela, o AHK continuava mandando cliques e atalhos de skills (4, 5, 6, 7, Q, E, Z, X) para a tela errada, digitando lixo no terminal/navegador e mudando opÃƒÂ§ÃƒÂµes sem querer. Agora a ponte confere se a aba do jogo estÃƒÂ¡ visÃƒÂ­vel e focada; sem foco, usa o fallback sintÃƒÂ©tico (ou nÃƒÂ£o envia) e o AHK tambÃƒÂ©m se recusa a clicar/digitar se a janela do jogo nÃƒÂ£o estiver ativa.
- **FunÃƒÂ§ÃƒÂ£o pendente visÃƒÂ­vel no painel:** quando a FunÃƒÂ§ÃƒÂ£o escolhida na lista ÃƒÂ© diferente do modo salvo (ex.: lista em Chefes + MineraÃƒÂ§ÃƒÂ£o e barra lateral em Chefes + Upar), o painel avisa "Selecionado: Ã¢â‚¬Â¦ Ã¢â‚¬â€ clique em Aplicar modo e recarregar" e destaca o botÃƒÂ£o Aplicar.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.60) no Tampermonkey ou em `chrome://extensions`, e reinicie `arc-cliques.ahk` para aplicar a verificaÃƒÂ§ÃƒÂ£o de janela ativa. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.59

- **Clique fÃƒÂ­sico atravÃƒÂ©s do painel:** quando o painel cobre um botÃƒÂ£o do jogo (ex.: **Mundo** no mapa com o layout largo), o clique do bot atravessa o painel por um instante em vez de acertar o prÃƒÂ³prio painel; corrige o erro recorrente `Teleporte Ã‚Â· a lista de mapas nÃƒÂ£o abriu`.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.59) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`.

## vtbox.js 3.43.58

- **Minimizado com um ÃƒÂºnico ÃƒÂ­cone:** no Bot Completo, o modo minimizado escondia sÃƒÂ³ parte do painel e deixava o logo antigo aparecer junto do orb; agora aparece sÃƒÂ³ o ÃƒÂ­cone/orb unificado, e clicar nele restaura o painel sem acionar funÃƒÂ§ÃƒÂµes.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.58) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`.

## vtbox.js 3.43.57

- **CorreÃƒÂ§ÃƒÂ£o efetiva do minimizar:** o listener de restaurar do cabeÃƒÂ§alho ignorava o clique no botÃƒÂ£o minimizar (antes o mesmo clique ligava e desligava o modo minimizado na hora).
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.57) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`.

## vtbox.js 3.43.56

- **Minimizar com o bot ligado:** o clique no botÃƒÂ£o de minimizar nÃƒÂ£o ÃƒÂ© mais desfeito pelo clique de restaurar do cabeÃƒÂ§alho; o painel minimiza para o ÃƒÂ­cone normalmente.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.56) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.55

- **Switch menor e layout simÃƒÂ©trico:** o interruptor vertical ficou 20Ãƒâ€”36 (bolinha 14px) e os espaÃƒÂ§amentos/raios/paddings da lateral, cartÃƒÂµes, abas e ÃƒÂ¡rea de trabalho foram equalizados.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.55) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.54

- **TÃƒÂ­tulo ARCBOT SUPREME + switch vertical:** o painel passou a se chamar **ARCBOT SUPREME**; o interruptor de ligar/desligar ficou vertical, ao lado do tÃƒÂ­tulo sem sobrepor, com o sÃƒÂ­mbolo de power (Ã¢ÂÂ») desenhado na bolinha, que desce e fica verde quando ligado.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.54) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.53

- **Switch ligado/desligado sem texto:** o botÃƒÂ£o de ligar do painel agora ÃƒÂ© sÃƒÂ³ um interruptor verde/cinza (knob deslizante), sem a palavra LIGADO/DESLIGADO.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.53) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.52

- **CorreÃƒÂ§ÃƒÂ£o de largura no Bot Completo:** o estilo do painel unificado era inserido depois e prendia a largura em 406px; os ajustes de largura/lateral/ÃƒÂ¡rea de leitura agora vencem com prioridade.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.52) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.51

- **Layout largo tambÃƒÂ©m no Bot Completo:** as regras rc-ui do painel unificado prendiam a largura em 406px; agora valem 920px com lateral de 236px e leitura confortÃƒÂ¡vel (fontes/espaÃƒÂ§amentos maiores). Minimizado mantÃƒÂ©m o ÃƒÂ­cone/orb ÃƒÂºnico.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.51) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.50

- **Painel mais legÃƒÂ­vel:** largura maior (atÃƒÂ© 920px), lateral de 236px, fontes/espaÃƒÂ§amentos maiores, inputs/selects/botÃƒÂµes mais altos, linhas e textos sem cortes e ÃƒÂ¡rea de pÃƒÂ¡ginas com mais altura (atÃƒÂ© 66vh). Minimizado agora mostra **sÃƒÂ³ o ÃƒÂ­cone** (clique no ÃƒÂ­cone restaura o painel), como antes.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.50) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.49

- **Layout profissional do painel:** novo shell com barra lateral fixa (marca, estado agora, cartÃƒÂµes da sessÃƒÂ£o e navegaÃƒÂ§ÃƒÂ£o vertical), ÃƒÂ¡rea de trabalho com topo (seÃƒÂ§ÃƒÂ£o atual + status), cartÃƒÂµes de sessÃƒÂ£o 2Ãƒâ€”2, abas com indicador dourado, log em cartÃƒÂ£o escuro, botÃƒÂµes/inputs/selects e scrollbar redesenhados. Em telas estreitas vira topo empilhado; minimizado mostra sÃƒÂ³ a barra de marca. Todos os ids/funÃƒÂ§ÃƒÂµes preservados.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.49) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.48

- **Build 2 por Tier (Pescador sempre focado em ouro):** no **T1**, Pescador para ouro (~41 pts: PaciÃƒÂªncia, Isca Certeira, Pesca Farta, Mestre das ÃƒÂguas, Linha Forte) + **Delver + Arcanista**, **sem Joalheiro**. Do **T2 em diante**: Pescador + **Joalheiro 50** + Delver + Arcanista. **Faro de Raridade** saiu da Build 2 (Siri/CamarÃƒÂ£o sÃƒÂ£o trofÃƒÂ©u, nÃƒÂ£o dÃƒÂ£o ouro).
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.48) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds do T1/T3/T4, tiers, pontos de atributo ou no AHK/Linux.

## vtbox.js 3.43.47

- **Build 2: Pescador primeiro, depois Joalheiro.** A Build 2 (DG/Pescaria para ouro) sobe **Pescador 50** primeiro (PaciÃƒÂªncia, Isca Certeira, Linha Forte, Pesca Farta, Faro de Raridade e Mestre das ÃƒÂguas) e sÃƒÂ³ entÃƒÂ£o Joalheiro; no T1 (99 pontos) Pescador fecha em 50 e Joalheiro fica em ~47Ã¢â‚¬â€œ49, sem Delver; do T2 em diante ambos fecham em 50 e entram Delver e Arcanista.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.47) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds do T1/T3/T4, tiers, pontos de atributo ou no AHK/Linux.

## vtbox.js 3.43.46

- **Novo layout do painel:** o painel deixou de ser um cartÃƒÂ£o estreito e passou a usar navegaÃƒÂ§ÃƒÂ£o lateral (abas em coluna), conteÃƒÂºdo em duas colunas, cartÃƒÂµes e barra de estado redesenhados, paleta neutra escura com dourado para aÃƒÂ§ÃƒÂµes e verde para "ligado". Em telas estreitas (<560px) as abas viram barra horizontal no topo e o conteÃƒÂºdo ocupa uma coluna. Nenhum identificador ou funÃƒÂ§ÃƒÂ£o do painel mudou; Modo, Builds, CAPTCHA e demais abas continuam nos mesmos controles.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.46) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.45

- **Build 2 (DG/Pescaria para ouro): Joalheiro + Pescador primeiro:** a Build 2 passa a subir **as duas profissÃƒÂµes** antes de Delver/Arcanista Ã¢â‚¬â€ Joalheiro (Pechincha reduz custos) e Pescador (Mestre das ÃƒÂguas rende ouro na pesca). No T1 (99 pontos) Joalheiro fecha em 50 e Pescador fica em ~47Ã¢â‚¬â€œ49, sem Delver; do T2 em diante ambos fecham em 50 e entram Delver e Arcanista. O antigo bloqueio Ã¢â‚¬Å“Pescador jÃƒÂ¡ iniciado suspende JoalheiroÃ¢â‚¬Â foi removido.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.45) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds do T1/T3/T4, tiers, pontos de atributo ou no AHK/Linux.

## vtbox.js 3.43.44

- **Builds T1Ã¢â‚¬â€œT4 (Farm, World Boss, DG e PvP) e barra de skills:** o planejador agora cobre os quatro Tiers (nÃƒÂ­veis 100/200/400/600), inclui as tÃƒÂ©cnicas e passivas T4 das seis classes e valida 72 planos (6 classes Ãƒâ€” 4 Tiers Ãƒâ€” 3 builds). No T3 a rota de Build 1 foi estendida atÃƒÂ© 400 e o T4 foi gerado (Build 1: Mestre do Up/Arcanista; Build 2: profissÃƒÂ£o/Delver/Arcanista; Build 3: Gladiador/Arcanista); o otimizador de ranks de ataque acompanha o teto de cada Tier.
- **Barra pensada para DPS:** a ordem ÃƒÂ© prioridade de uso (o bot dispara pela ordem da barra). Buff/reforÃƒÂ§o sempre em 1Ã‚Âº; Farm: ÃƒÂ¡rea primeiro e depois alvo ÃƒÂºnico; World Boss: dano puro em ordem de DPS; DG: no mÃƒÂ¡ximo 2 habilidades de ÃƒÂ¡rea e o restante alvo ÃƒÂºnico, priorizando o chefe; PvP: controle/PvP primeiro. O painel Builds mostra a ordem numerada e ganhou **Objetivo**, **Ajustar a barra automaticamente**, **Conferir ao ligar o bot** e o botÃƒÂ£o **Conferir barra de skills**, que lÃƒÂª a barra real, mostra a ordem recomendada com os atalhos (`4:Ã¢â‚¬Â¦ Ã‚Â· 5:Ã¢â‚¬Â¦`) e, com o ajuste automÃƒÂ¡tico ligado, aplica pelo prÃƒÂ³prio jogo (`ArcChar.setVtBarra`). A conferÃƒÂªncia roda uma vez por ativaÃƒÂ§ÃƒÂ£o do bot (nÃƒÂ£o fica checando a cada ciclo).
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.44) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. As preferÃƒÂªncias de barra ficam salvas no navegador; o AHK/Linux nÃƒÂ£o mudam.

## vtbox.js 3.43.43

- **Atraso das skills compensado:** o teto interno do sorteio depois do fim da recarga foi ajustado para **0,5Ã¢â‚¬â€œ1,0 s** para compensar a checagem a cada 100 ms e o intervalo entre teclas; do fim da recarga atÃƒÂ© a tecla fÃƒÂ­sica, o tempo observado fica dentro de **0,5Ã¢â‚¬â€œ1,2 s**.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.43) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.42

- **Skills no campo voltam a respeitar o tempo da recarga:** o vigia rÃƒÂ¡pido de 100 ms do Upar pulava as habilidades sempre que `#rhbOverlay`, `#lvmOv` ou `#rmpOverlay` existiam no DOM (mesmo ocultos); com isso as skills no campo sÃƒÂ³ saÃƒÂ­am no laÃƒÂ§o de 300 ms do Upar, somando atraso de atÃƒÂ© ~0,3 s por tecla e parecendo muito depois do fim da recarga. Agora ele sÃƒÂ³ pula quando a janela estÃƒÂ¡ de fato visÃƒÂ­vel. As skills tambÃƒÂ©m voltam a sair estritamente com o atraso adaptativo de **0,5Ã¢â‚¬â€œ1,2 s** depois do fim da recarga (removido o bÃƒÂ´nus extra de 10% que esticava para atÃƒÂ© 2,4 s), mantendo o intervalo de 80Ã¢â‚¬â€œ200 ms entre teclas.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.42) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.41

- **Recarregar a pÃƒÂ¡gina na arena nÃƒÂ£o desliga mais o bot:** ao apertar F5 dentro da luta/arena, o bot ainda nÃƒÂ£o tinha lido a build ativa e pausava com **Ã¢â‚¬Å“Troque para Build N antes de continuar.Ã¢â‚¬Â**, ficando desligado. Agora, quando a build ainda ÃƒÂ© desconhecida e o personagem jÃƒÂ¡ estÃƒÂ¡ em encontro/arena, o bot segue jogando com a build atual; fora da arena ele continua confirmando a build normalmente. Se a build lida for diferente da configurada na arena, mantÃƒÂ©m o aviso de troca.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.41) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.40

- **Mercador de Skins (roleta) fecha sozinho:** a janela **Ã¢â‚¬Å“Mercador de Skins Ã‚Â· RoletaÃ¢â‚¬Â** (`#rskBox`) aparece de vez em quando por cima do jogo e o bot ficava travado porque nÃƒÂ£o a fechava. Agora, em qualquer modo, o bot clica no **Ã¢Å“â€¢** dela assim que aparece (e tenta de novo se a roleta ainda estiver girando, quando o jogo ignora o fechar). Registra Ã¢â‚¬Å“Fechei o Mercador de SkinsÃ¢â‚¬Â no log ao fechar.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.40) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.39

- **CAPTCHA: bot volta a ligar depois de resolver:** o observador de CAPTCHA automÃƒÂ¡tico pausava o bot ao detectar o desafio e tentava religar com um clique fÃƒÂ­sico ÃƒÂºnico no botÃƒÂ£o LIGADO; se esse clique fosse perdido (janela sem foco/transiÃƒÂ§ÃƒÂ£o de arena), o bot ficava desligado apÃƒÂ³s o CAPTCHA. Agora ele confere o estado do botÃƒÂ£o e, se o clique fÃƒÂ­sico nÃƒÂ£o ligar em 0,9 s, usa o clique direto no botÃƒÂ£o.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.39) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.38

- **HorÃƒÂ¡rios dos chefes aceitam digitaÃƒÂ§ÃƒÂ£o simples:** os campos de hora das faixas e do horÃƒÂ¡rio por chefe viraram texto com leitura flexÃƒÂ­vel: `2` Ã¢â€ â€™ `02:00`, `5` Ã¢â€ â€™ `05:00`, `0230` Ã¢â€ â€™ `02:30`, `11h45` Ã¢â€ â€™ `11:45`, `20:30` Ã¢â€ â€™ `20:30`. Antes o campo nativo podia ficar em `02:--` (sem os minutos), o valor chegava vazio ao bot e a faixa era recusada como incompleta.
- **LIGADO/Play com alteraÃƒÂ§ÃƒÂ£o pendente agora inicia o bot:** ao clicar em ligar com um modo ou horÃƒÂ¡rio ainda nÃƒÂ£o aplicado, o bot aplica a configuraÃƒÂ§ÃƒÂ£o, recarrega e **retoma ligado** sozinho (antes ficava desligado apÃƒÂ³s o recarregamento, pedindo outro clique). Se a configuraÃƒÂ§ÃƒÂ£o pendente for invÃƒÂ¡lida, o erro aparece tambÃƒÂ©m no log alÃƒÂ©m da mensagem do painel, em vez de o bot ficar desligado sem explicaÃƒÂ§ÃƒÂ£o.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.38) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.37

- **Chefes + Upar Ã‚Â· horÃƒÂ¡rio por nome de chefe agora ÃƒÂ© exclusivo:** se houver pelo menos um chefe na lista **HorÃƒÂ¡rio por nome do chefe**, o bot procura **sÃƒÂ³ os chefes assinalados**, cada um dentro das suas faixas. Na faixa dele, sÃƒÂ³ entra nos assinalados que estÃƒÂ£o na hora; fora de todas as faixas, sÃƒÂ³ farma e nÃƒÂ£o abre a lista de chefes. Favoritos nÃƒÂ£o assinalados ficam de fora e as faixas gerais nÃƒÂ£o sÃƒÂ£o usadas enquanto a lista por chefe existir. Sem horÃƒÂ¡rio por chefe, as faixas gerais continuam valendo (vazio = dia todo).
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.37) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.36

- **Chefes + Upar: vÃƒÂ¡rias faixas de horÃƒÂ¡rio:** em **Modo Ã¢â€ â€™ FunÃƒÂ§ÃƒÂ£o Ã¢â€ â€™ Chefes + Upar**, o horÃƒÂ¡rio dos chefes agora aceita **vÃƒÂ¡rias faixas por dia** (adicionar/remover linhas), cada uma aceitando virar a meia-noite; sem faixas, vale o dia todo. ConfiguraÃƒÂ§ÃƒÂµes antigas (inÃƒÂ­cio/fim simples) continuam valendo e sÃƒÂ£o lidas como uma faixa.
- **Chefes + Upar: horÃƒÂ¡rio por nome de chefe:** nova lista **HorÃƒÂ¡rio por nome do chefe** com o nome do chefe + faixa. O chefe com horÃƒÂ¡rio prÃƒÂ³prio sÃƒÂ³ ÃƒÂ© procurado dentro das faixas dele (mesmo fora da janela geral); os demais seguem a janela geral. VÃƒÂ¡rias linhas com o mesmo chefe viram vÃƒÂ¡rias faixas (nome comparado sem acento, caixa ou Ã¢Ëœâ€¦). A lista de chefes sÃƒÂ³ abre se existir alguma janela aberta (geral ou de chefe especÃƒÂ­fico). Vale tambÃƒÂ©m na Rotina executando Chefes + Upar.
- **CorreÃƒÂ§ÃƒÂ£o do modo que voltava para Upar/recarregava em loop:** ao escolher um modo ou horÃƒÂ¡rio pendente e clicar em **LIGADO/Play**, o bot pausava e clicava em **Aplicar modo e recarregar** por clique fÃƒÂ­sico (AHK); se o botÃƒÂ£o estivesse fora da ÃƒÂ¡rea visÃƒÂ­vel do painel ou o AHK falhasse, a configuraÃƒÂ§ÃƒÂ£o nÃƒÂ£o era salva e cada F5/LIGADO repetia o ciclo, voltando ao modo salvo. Agora o Aplicar pendente usa o clique direto no botÃƒÂ£o (sem depender do AHK/posiÃƒÂ§ÃƒÂ£o) e confere tambÃƒÂ©m as novas faixas/horÃƒÂ¡rios por chefe antes de considerar pendente.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.36) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.35

- **EvoluÃƒÂ§ÃƒÂ£o de Tier sozinha (T2, T3 e T4):** o jogo para de dar XP quando o herÃƒÂ³i chega ao nÃƒÂ­vel mÃƒÂ¡ximo do Tier (T1 Nv 100, T2 Nv 200, T3 Nv 400, T4 Nv 600) e a evoluÃƒÂ§ÃƒÂ£o sÃƒÂ³ acontece no **Menu Ã¢â€ â€™ EvoluÃƒÂ§ÃƒÂ£o Ã¢â€ â€™ Evoluir Ã¢â€ â€™ confirmar** Ã¢â‚¬â€ o bot nÃƒÂ£o fazia isso e ficava caÃƒÂ§ando com 0 XP. Agora, ao atingir o nÃƒÂ­vel mÃƒÂ¡ximo, o bot abre o menu, entra em **EvoluÃƒÂ§ÃƒÂ£o**, confere se o botÃƒÂ£o **Evoluir** estÃƒÂ¡ liberado (requisitos concluÃƒÂ­dos) e confirma a evoluÃƒÂ§ÃƒÂ£o sozinho; a pÃƒÂ¡gina recarrega, o herÃƒÂ³i volta ao Nv 1 no Tier seguinte e o bot retoma o farm (refazendo a build configurada). Se faltar algum requisito (ex.: **Mapas da CaÃƒÂ§ada 6/10**, **RelÃƒÂ­quias 0/2** para o T3), registra os pendentes no log e tenta de novo a cada minuto. Funciona nos modos de campo (Upar, Chefes + Upar, Chefes, Chefe de mapa e Farm de poÃƒÂ§ÃƒÂµes) e fica de fora de Evento, Dungeon, Pescaria, MineraÃƒÂ§ÃƒÂ£o, Pepita, SobrevivÃƒÂªncia e chefes de coleta/mistura.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.35) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Em **FunÃƒÂ§ÃƒÂµes** hÃƒÂ¡ a chave nova **Evoluir de Tier sozinho** (ligada por padrÃƒÂ£o). A evoluÃƒÂ§ÃƒÂ£o em si ÃƒÂ© do jogo e zera nÃƒÂ­vel (volta ao 1), atributos, habilidades, maestrias e builds ao subir de Tier Ã¢â‚¬â€ itens e atributos dos itens ficam; o bot refaz a Build configurada em Modo depois do recarregamento. Sem custo em ouro pelos testes feitos nesta versÃƒÂ£o; o AHK/Linux nÃƒÂ£o mudam.

## vtbox.js 3.43.34

- **Cooldown mapeado por atalho + atraso adaptativo:** antes havia um intervalo global fixo de 0,7Ã¢â‚¬â€œ1,2 s entre qualquer skill, e uma skill podia sair exatamente no instante em que a recarga acabava (quando a janela jÃƒÂ¡ estava livre). Agora o bot acompanha o estado `rcb-recarga` de cada botÃƒÂ£o da barra Ã¢â‚¬â€ inclusive skills usadas pelo AutomÃƒÂ¡tico do jogo (F) Ã¢â‚¬â€ e, quando a recarga daquele atalho termina, espera um atraso sorteado de **0,5Ã¢â‚¬â€œ1,2 s** (com **10%** de chance de somar mais 0,4Ã¢â‚¬â€œ1,2 s) antes de teclÃƒÂ¡-lo de novo. Entre duas teclas quaisquer hÃƒÂ¡ um intervalo mÃƒÂ­nimo aleatÃƒÂ³rio de **80Ã¢â‚¬â€œ200 ms**, entÃƒÂ£o duas skills prontas ao mesmo tempo saem em sequÃƒÂªncia (como um combo humano), nunca no mesmo milissegundo. Skill que nÃƒÂ£o mostra recarga (ou tecla recusada) tambÃƒÂ©m espera o atraso a partir da tecla.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.34) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro; o AHK/Linux nÃƒÂ£o mudam.

## vtbox.js 3.43.33

- **Skills e buffs em todos os modos, por tecla fÃƒÂ­sica:** o Bot Completo agora usa **todos os atalhos da barra que tenham skill alocada** (ordem da barra), e nÃƒÂ£o sÃƒÂ³ a lista de buffs/skills de Ajustes, disparando a **tecla fÃƒÂ­sica** do atalho (`VTAHK.tecla` Ã¢â€ â€™ AHK `K|vk`, `isTrusted: true` como teclado real); o clique no botÃƒÂ£o da barra fica sÃƒÂ³ como reserva quando o rÃƒÂ³tulo nÃƒÂ£o ÃƒÂ© uma tecla conhecida ou o AHK falha. Antes as skills eram acionadas por clique no botÃƒÂ£o.
- **Upar e Chefes + Upar no campo:** durante o farm, as skills/buffs ficam com o bot (uma a cada 0,7Ã¢â‚¬â€œ1,2 s, pulando as em recarga) e o AutomÃƒÂ¡tico do jogo (F) continua ligado; as poÃƒÂ§ÃƒÂµes seguem com o AutomÃƒÂ¡tico. O **Evento** tambÃƒÂ©m passa a usar as skills/buffs da barra pelo bot (poÃƒÂ§ÃƒÂµes, cartas, vendas, ovos e pontos continuam sem aÃƒÂ§ÃƒÂ£o do bot).
- **Tempo de tecla aleatÃƒÂ³rio:** `arc-cliques.ahk` e `arc-cliques-linux.py` agora seguram a tecla por um tempo sorteado entre **35 e 95 ms** (antes 18 ms fixos), mais parecido com um toque humano.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.33) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Para o tempo de tecla novo, substitua tambÃƒÂ©m `arc-hardening/arc-cliques.ahk` (Windows) e reinicie o AutoHotkey, ou `arc-hardening/arc-cliques-linux.py` (Linux) e reinicie o serviÃƒÂ§o. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.32

- **Dungeon: fim das chaves:** quando as chaves do dia acabam, a carta da Dungeon troca **Entrar** por **Sem chaves**; o bot entendia isso como "dungeon bloqueada" e terminava com a mensagem errada. Agora reconhece **Sem chaves** (ou 0 chaves restantes) e termina com **"Acabaram as chaves de hoje."**, como descrito no README.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.32) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.31

- **Dungeon: poÃƒÂ§ÃƒÂ£o de vida 10% mais cedo no chefe (Bot Completo):** o limiar extra de +10% ao enfrentar o chefe sÃƒÂ³ valia no bot avulso; no Bot Completo a poÃƒÂ§ÃƒÂ£o esperava o limite normal (65%) e o chefe da Fornalha tirava o resto da vida entre uma poÃƒÂ§ÃƒÂ£o e outra. Agora o limiar do chefe vale tambÃƒÂ©m no Bot Completo (limitado a 95%), usando as mesmas poÃƒÂ§ÃƒÂµes e os mesmos intervalos de 0,7Ã¢â‚¬â€œ1,2 s.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.31) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.30

- **Compra de poÃƒÂ§ÃƒÂµes no Magnus falhava com "nÃƒÂ£o achei o Magnus em ServiÃƒÂ§os":** o bot abria o menu e clicava em ServiÃƒÂ§os depois de um tempo fixo (450 ms) e procurava a linha do Magnus com outro tempo fixo (700 ms). Se o menu ainda estava animando, o clique caÃƒÂ­a no lugar errado e a compra nÃƒÂ£o acontecia Ã¢â‚¬â€ na Dungeon ficava sem poÃƒÂ§ÃƒÂµes de vida e morria nas ondas e no chefe. Agora espera o item ServiÃƒÂ§os e a linha do Magnus ficarem visÃƒÂ­veis de verdade (atÃƒÂ© ~1,2 s e ~2,4 s). Encontrado ao vivo na Fornalha com "Comprar poÃƒÂ§ÃƒÂµes no Magnus" ligado.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.30) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.29

- **Build 2/3 vazia copia a build atual:** na confirmaÃƒÂ§ÃƒÂ£o **"Build vazia Ã¢â‚¬â€ ComeÃƒÂ§ar do zero ou copiar a atual?"**, o bot escolhia **ComeÃƒÂ§ar do zero**: na Dungeon (que usa a Build 2) o personagem ficava sem habilidades e morria nas ondas e no chefe. Agora escolhe **Copiar a Build atual** (ex.: Build 1 de combate); se a cÃƒÂ³pia nÃƒÂ£o estiver disponÃƒÂ­vel, volta a **ComeÃƒÂ§ar do zero**. Encontrado ao vivo na Fornalha de Brasgor.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.29) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em tiers, pontos ou ouro.

## vtbox.js 3.43.28

- **Dungeon: setas iam para o mapa antigo.** Ao entrar na Dungeon, o iframe do campo (`#vtCampo`, mapa da mina/campo anterior) continua na pÃƒÂ¡gina, sobreposto pelo iframe da Dungeon. `focarFrameJogo` (ponte AHK) focava `#vtCampo` primeiro: o teclado fÃƒÂ­sico ia para o mapa antigo e o herÃƒÂ³i **nÃƒÂ£o andava** na Dungeon Ã¢â‚¬â€ o bot ficava em "indo: alavanca A1" atÃƒÂ© pausar por 150 s sem progresso. Agora o iframe visÃƒÂ­vel com `VT_MAPA.dungeon` tem prioridade no foco; o resto (campo, mina, Upar) continua igual.
- **Dungeon: entrada com confirmaÃƒÂ§ÃƒÂ£o e Destravar.** Na entrada, se o jogo pedir confirmaÃƒÂ§ÃƒÂ£o ("Entrar na FornalhaÃ¢â‚¬Â¦?"), o bot confirma em **Ir** em vez de esperar 20 s e tentar de novo. E o relÃƒÂ³gio de "parado" do `andaAte` agora sÃƒÂ³ reinicia com deslocamento real (3 px): antes, ficar a menos de 26 px do alvo sem conseguir chegar aos 10 px (parede/obstÃƒÂ¡culo) zerava o relÃƒÂ³gio e o **Destravar** nunca era clicado.
- **Testes de Dungeon:** `dungeon-tumba` (41/41), `dungeon-galeria` (7/7) e `dg-modelo` (13/13) voltaram a passar (VTAHK de teste e chamadas `await` nas funÃƒÂ§ÃƒÂµes assÃƒÂ­ncronas).
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.28) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.27

- **DiÃƒÂ¡logo pendente travava a coleta ("preparando CaÃƒÂ§ada para a coleta"):** qualquer confirmaÃƒÂ§ÃƒÂ£o aberta na tela (ex.: "Ir para PraÃƒÂ§a?") fazia `pararOndasParaAtividade` retornar `false` para sempre, e Minerar (pepita)/MineraÃƒÂ§ÃƒÂ£o pausavam com `Sem resposta em preparando CaÃƒÂ§ada para a coleta`. Agora, se o diÃƒÂ¡logo nÃƒÂ£o ÃƒÂ© o de parar a CaÃƒÂ§ada, o bot clica em **Cancelar** e libera a coleta no tique seguinte; o de parar a CaÃƒÂ§ada continua sendo confirmado em **Ir**.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.27) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.26

- **Minerar (pepita)/MineraÃƒÂ§ÃƒÂ£o travados em "preparando CaÃƒÂ§ada para a coleta":** o painel da CaÃƒÂ§ada fechado continua no DOM com o botÃƒÂ£o **Parar caÃƒÂ§ada** escondido; `lerCac()` contava esse botÃƒÂ£o oculto como CaÃƒÂ§ada ativa e `prepararColeta` reabria o painel para sempre atÃƒÂ© pausar com `Sem resposta em preparando CaÃƒÂ§ada para a coleta`. Agora sÃƒÂ³ painÃƒÂ©is visÃƒÂ­veis contam; com a CaÃƒÂ§ada fechada, a coleta ÃƒÂ© liberada na hora. (Encontrado ao vivo na 3.43.25, que passou a parar a CaÃƒÂ§ada no Minerar (pepita).)
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.26) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.25

- **Minerar (pepita) e a CaÃƒÂ§ada:** com **Manter a CaÃƒÂ§ada ligada** marcado (opÃƒÂ§ÃƒÂ£o que vem do Upar/Chefes), o bot iniciava/retomava a CaÃƒÂ§ada (ex.: em Vales Primaveris) enquanto minerava no salÃƒÂ£o da mina. Depois de uma troca de servidor, o jogo passou a responder **"VocÃƒÂª precisa de uma picareta: fale com o Grumbar, na PraÃƒÂ§a."** a cada clique no Ferro, mesmo com a Picareta de Ferro na ficha, e o bot ficava em "sem XP Ã‚Â· aguardando as jazidas renascerem" atÃƒÂ© pausar. AlÃƒÂ©m disso, ao tentar parar a CaÃƒÂ§ada pelo salÃƒÂ£o, sÃƒÂ³ encontrava o botÃƒÂ£o compacto **Parar** (`.vlb-parar`) na Pescaria e pausava em `Sem resposta em preparando CaÃƒÂ§ada para a coleta`. Agora o Minerar (pepita) para a CaÃƒÂ§ada antes de minerar, usa o botÃƒÂ£o compacto Parar em qualquer atividade e nÃƒÂ£o religa a CaÃƒÂ§ada durante a coleta; a preferÃƒÂªncia salva continua valendo em MineraÃƒÂ§ÃƒÂ£o, Chefes + MineraÃƒÂ§ÃƒÂ£o e Upar.
- **Pepita creditada na troca de servidor:** o ouro ÃƒÂ© o mesmo da conta entre servidores; a ÃƒÂºltima leitura da carteira ÃƒÂ© mantida na troca do Minerar (pepita), entÃƒÂ£o uma pepita creditada enquanto o HUD ainda estÃƒÂ¡ carregando nÃƒÂ£o se perde mais na contagem.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.25) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.24

- **Build vazia (Build 2/3) na troca de build:** ao ativar uma Build 2/3 ainda vazia, o jogo pergunta **"Build vazia Ã¢â‚¬â€ ComeÃƒÂ§ar do zero ou copiar a atual?"** antes de trocar. O bot nÃƒÂ£o respondia esse aviso e pausava com `Sem resposta em preparando build. Confira o jogo.` em Pescaria, MineraÃƒÂ§ÃƒÂ£o, Minerar (pepita) e Dungeon. Agora ele escolhe **ComeÃƒÂ§ar do zero** (o mesmo critÃƒÂ©rio da preparaÃƒÂ§ÃƒÂ£o de build jÃƒÂ¡ existente) e conclui a troca. Encontrado ao vivo no Minerar (pepita) com a Build 2 vazia.
- **Testes do Bot de Chefes:** o harness de `bot-chefes-farm.test.cjs` agora fornece o `VTAHK` de teste; o arquivo passa inteiro (49/49, antes 16/32) e ganhou o caso da Build vazia.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.24) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds jÃƒÂ¡ montadas, tiers, pontos ou ouro.

## vtbox.js 3.43.23

- **Minerar (pepita) Ã¢â‚¬â€ contagem de pepitas:** antes uma pepita registrada bloqueava qualquer outra por 10 s e um ÃƒÂºnico crÃƒÂ©dito na carteira sÃƒÂ³ era aceito se fosse exatamente 8, 11, 14 ou 25 mil; dois prÃƒÂªmios prÃƒÂ³ximos (ou somados no mesmo crÃƒÂ©dito, ex.: 33.000 = 25.000 + 8.000) podiam passar batido e o bot ia alÃƒÂ©m do limite diÃƒÂ¡rio. Agora cada pepita conta, inclusive quando o crÃƒÂ©dito soma duas ou trÃƒÂªs e quando chegam em sequÃƒÂªncia; no fallback pelo chat, cada valor da mensagem conta. Outros ganhos de ouro e o conserto continuam fora da conta.
- **Minerar (pepita) Ã¢â‚¬â€ menos tempo parado apÃƒÂ³s troca de servidor:** a ficha de profissÃƒÂ£o ÃƒÂ© do personagem, nÃƒÂ£o do servidor. O bot deixa de reabrir **ProfissÃƒÂµes** sÃƒÂ³ porque trocou de servidor (inclusive quando a troca estava indisponÃƒÂ­vel) e volta a mirar o Ferro da tela nova cerca de 2 s mais cedo; XP e durabilidade continuam sendo medidos a partir da ÃƒÂºltima ficha real e a releitura de 30 s segue valendo.
- **Testes de MineraÃƒÂ§ÃƒÂ£o/Pescaria:** os testes de `mineracao-ouro`, `mineracao-interface`, `mina-percurso`, `conserto-osric`, `chefes-mineracao`, `chefes-mineracao-janelas` e `pesca` agora definem o `VTAHK` de teste (como `farm-janelas`/`unificado` jÃƒÂ¡ faziam) e voltam a passar; novos testes cobrem a contagem de pepitas e a ficha apÃƒÂ³s troca.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.23) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro; o OCR local nÃƒÂ£o muda.

## vtbox.js 3.43.22

- **CAPTCHA pausava o prÃƒÂ³prio observador:** ao detectar o desafio, o observador desliga o bot com um clique fÃƒÂ­sico no botÃƒÂ£o de ligar; esse clique era lido como clique do operador (`pausa_pelo_operador`), o ensaio congelava em "Pausado pelo operador" e o OCR sÃƒÂ³ era usado se alguÃƒÂ©m clicasse **Retomar**. Agora o clique que o prÃƒÂ³prio observador dÃƒÂ¡ no botÃƒÂ£o nÃƒÂ£o conta como pausa do operador; cliques manuais no botÃƒÂ£o (e F8) continuam pausando o ensaio como antes. `definirPausa` tambÃƒÂ©m nÃƒÂ£o registra retomada quando o ensaio jÃƒÂ¡ nÃƒÂ£o estava pausado.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.22) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions` (mantenha o modo do desenvolvedor ligado). Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro; o OCR local nÃƒÂ£o precisa de nova alteraÃƒÂ§ÃƒÂ£o alÃƒÂ©m do `captcha_solver.py` da 3.43.21.

## vtbox.js 3.43.21

- **CAPTCHA nÃƒÂ£o resolvido na extensÃƒÂ£o:** o OCR respondia **403 `unauthorized`** a todo `/solve` enviado pela ponte da extensÃƒÂ£o, porque o service worker manda `Origin: chrome-extension://<id>` e o servidor local sÃƒÂ³ aceitava `https://arcmmo.com` e `https://www.arcmmo.com`. O painel mostrava "OCR local pronto, sem chave", mas cada leitura caÃƒÂ­a em `erro_no_servico_ocr` e o bot pausava no CAPTCHA. `audit/captcha_solver.py` agora aceita tambÃƒÂ©m a origem `chrome-extension://<32 letras>`; pedidos de outras origens continuam recusados.
- **Mapa do Mundo Ã¢â‚¬â€ ficha "VocÃƒÂª estÃƒÂ¡ aqui":** ao abrir o Mapa do Mundo, o jogo mostra a ficha do mapa atual (`#amuFicha`) como uma camada de tela cheia por cima da lista de mapas; o clique no item de destino caÃƒÂ­a nessa camada e o mapa continuava em "VocÃƒÂª estÃƒÂ¡ aqui". O bot agora fecha a ficha (`.amf-x`) antes de escolher o mapa na lista. Antes ele repetia `indo para <mapa> Ãƒâ€”N` sem sair da PraÃƒÂ§a.
- **Para atualizar:** substitua `audit/captcha_solver.py` na cÃƒÂ³pia em uso (ex.: `audit/` do seu BOT) e reinicie o OCR local (feche o processo antigo e rode `iniciar_ocr.py`/`Iniciar-OCR.bat`); a correÃƒÂ§ÃƒÂ£o sÃƒÂ³ vale no processo novo. Atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.21) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.20

- **AutomÃƒÂ¡tico na cidade:** com o personagem na **PraÃƒÂ§a** (cidade), o bot deixava o AutomÃƒÂ¡tico (F) ligado e o jogo ficava atacando os **bonecos de treino** Ã¢â‚¬â€ por exemplo, ao voltar de chefe ou arena. Agora, na PraÃƒÂ§a, o bot desliga o AutomÃƒÂ¡tico e nÃƒÂ£o religa enquanto estiver na cidade; ao entrar em campo ou arena ele volta normalmente.
- **Mapa "VocÃƒÂª estÃƒÂ¡ aqui":** se a tela do Mapa do Mundo jÃƒÂ¡ mostrar o destino como "VocÃƒÂª estÃƒÂ¡ aqui" (ex.: logo apÃƒÂ³s vencer um chefe de progressÃƒÂ£o, que leva ao mapa novo), o bot considera que jÃƒÂ¡ chegou, em vez de registrar `Teleporte Ã‚Â· <mapa> bloqueado: VocÃƒÂª estÃƒÂ¡ aqui` e tentar de novo.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.20) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds ou tiers.

## vtbox.js 3.43.19

- **Pontos em Chefes + Upar:** com a janela **Combate ao Chefe** aberta no campo (esperando favorito), ela fica por cima dos atalhos **Pts. de atributo livres** e **Pts. de hab. livres**: o clique fÃƒÂ­sico caÃƒÂ­a na janela e a distribuiÃƒÂ§ÃƒÂ£o repetia `janela indisponÃƒÂ­vel ou ediÃƒÂ§ÃƒÂ£o pendente` a cada 30 s, deixando pontos parados. Agora, quando o atalho estÃƒÂ¡ coberto, o bot dispara o clique direto no atalho; a ficha e a janela de Habilidades abrem por cima da janela de chefes e compram normalmente. Sem mudanÃƒÂ§a no clique fÃƒÂ­sico quando o atalho estÃƒÂ¡ livre.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.19) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds ou tiers.

## vtbox.js 3.43.18

- **Janelas esquecidas abertas:** quando o **Mapa do Mundo**, o **Ranking**, o **menu (Esc)**, a ficha de **Atributos**, **Habilidades**, o livro de **MissÃƒÂµes** ou **Conquistas** ficam abertos sobre o jogo, o bot fecha a janela sozinho antes de continuar (no ciclo do Upar e do farm de poÃƒÂ§ÃƒÂµes). Antes, uma janela aberta por engano bloqueava os atalhos de pontos: a distribuiÃƒÂ§ÃƒÂ£o repetia "janela indisponÃƒÂ­vel" / "prÃƒÂ©via divergente", os pontos ficavam parados e o bot parecia travado. NÃƒÂ£o fecha nada durante luta, viagem ou arena.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.18) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds ou tiers.

## vtbox.js 3.43.17

- **Farm de poÃƒÂ§ÃƒÂµes sem ouro avanÃƒÂ§a a progressÃƒÂ£o do mapa:** quando o mapa do nÃƒÂ­vel estÃƒÂ¡ preso a um chefe de progressÃƒÂ£o (ex.: Vale Sereno exige derrotar Thornmaw, em Bosque das Miragens), o farm forÃƒÂ§ado enfrenta os chefes pendentes em ordem (Krolgar Ã¢â€ â€™ Skarwing Ã¢â€ â€™ Thornmaw) e sÃƒÂ³ entÃƒÂ£o sobe para o mapa do nÃƒÂ­vel. Antes ficava no mapa liberado mais baixo (Clareira do Alvorecer) com puniÃƒÂ§ÃƒÂ£o de XP. Durante a luta o bot espera, com AutomÃƒÂ¡tico e cura ligados, e retoma o farm depois.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.17) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds ou tiers.

## vtbox.js 3.43.16

- **Farm de poÃƒÂ§ÃƒÂµes sem ouro sÃƒÂ³ muda para mapa liberado:** a subida de mapa pelo nÃƒÂ­vel (3.43.14) agora sÃƒÂ³ escolhe mapas jÃƒÂ¡ abertos no jogo. Se o mapa do nÃƒÂ­vel estiver preso a um chefe de progressÃƒÂ£o (ex.: Bosque das Miragens pede derrotar Skarwing), o farm segue no melhor mapa liberado em vez de repetir "indo paraÃ¢â‚¬Â¦" sem sair do lugar. Os chefes de progressÃƒÂ£o continuam com o Upar normal quando o farm termina.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.16) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds ou tiers.

## vtbox.js 3.43.15

- **MissÃƒÂµes e conquistas no Upar e no Chefes + Upar:** ao iniciar nesses modos, o bot entrega as missÃƒÂµes prontas (inclusive durante o farm automÃƒÂ¡tico de poÃƒÂ§ÃƒÂµes, quando antes elas ficavam para depois) e abre **Menu Ã¢â€ â€™ Conquistas** para receber o que jÃƒÂ¡ estÃƒÂ¡ pronto em cada categoria (**Coletar tudo**) e o **baÃƒÂº de nÃƒÂ­vel** do rodapÃƒÂ©, que paga presa e ouro. A verificaÃƒÂ§ÃƒÂ£o das conquistas se repete a cada **30 minutos** e sÃƒÂ³ abre a janela quando o jogo informa que hÃƒÂ¡ algo pronto. NÃƒÂ£o persegue conquista nova, nÃƒÂ£o muda os pontos escolhidos e fecha a janela e os avisos do jogo no fim. Evento e os demais modos nÃƒÂ£o mudam.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.15) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds ou tiers; os baÃƒÂºs de conquista creditam ouro e presa conforme as regras do jogo.

## vtbox.js 3.43.14

- **Vendas tambÃƒÂ©m no Upar, no farm de poÃƒÂ§ÃƒÂµes e na Dungeon:** a rodada de vendas (**Anunciar no Valtor** e **Vender no Ferreiro**, conforme **Vendas Ã¢â€ â€™ Perfil deste personagem** e **Vender a cada**, mÃƒÂ­nimo de 3 min) agora tambÃƒÂ©m roda na manutenÃƒÂ§ÃƒÂ£o desses modos, fora das lutas. Antes sÃƒÂ³ rodava nos modos de Chefes: em Upar e no farm de poÃƒÂ§ÃƒÂµes a mochila acumulava itens e o ouro ficava em 0. Por isso as habilidades que custam ouro (Ritmo de CaÃƒÂ§a R1, 150 ouro, e as seguintes) ficavam sem compra, com pontos parados, e as poÃƒÂ§ÃƒÂµes "acabando e sem ouro" mantinham o farm forÃƒÂ§ado. Chefes globais, Chefes + Upar, Chefes + MineraÃƒÂ§ÃƒÂ£o, Chefes + Pescaria e Chefes + Dungeon continuam iguais; SobrevivÃƒÂªncia, Pescaria e MineraÃƒÂ§ÃƒÂ£o seguem sem vendas automÃƒÂ¡ticas.
- **Farm de poÃƒÂ§ÃƒÂµes sem ouro acompanha o nÃƒÂ­vel:** o farm forÃƒÂ§ado por falta de ouro escolhia o mapa na largada e ficava nele. Agora ele sobe para o mapa do nÃƒÂ­vel atual quando o personagem passa da faixa (ex.: Clareira do Alvorecer 1Ã¢â‚¬â€œ10 Ã¢â€ â€™ Trilha dos Ventos 11Ã¢â‚¬â€œ16 Ã¢â€ â€™ Bosque das Miragens 17Ã¢â‚¬â€œ23 Ã¢â€ â€™ Ã¢â‚¬Â¦), mantendo a meta de 250 poÃƒÂ§ÃƒÂµes de cada tipo. O mapa novo fica salvo e sobrevive ÃƒÂ  recarga.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.14) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds ou tiers. O ouro das vendas passa a ser gasto nas regras atuais de poÃƒÂ§ÃƒÂµes e habilidades/maestrias (a partir de 150 ouro por maestria na Build 1, e compra de poÃƒÂ§ÃƒÂµes quando **Comprar poÃƒÂ§ÃƒÂµes** estiver ligado).

## Sem versÃƒÂ£o

- **Cliques fÃƒÂ­sicos no Linux:** [arc-hardening/arc-cliques-linux.py](arc-hardening/arc-cliques-linux.py) ÃƒÂ© o equivalente do `arc-cliques.ahk` no Linux: escuta `127.0.0.1:8766` com o mesmo protocolo (`GET /ping`, `POST /acao` para clique esquerdo/direito e tecla/tecla segurada) usando `xdotool` (X11/XWayland, com ativaÃƒÂ§ÃƒÂ£o da janela pelo tÃƒÂ­tulo) ou `ydotool` (Wayland nativo). O bot nÃƒÂ£o mudou: continua testando a porta 8766 e usa o serviÃƒÂ§o que responder, sem detectar sistema operacional. [Iniciar-Bot.sh](Iniciar-Bot.sh) sobe cliques fÃƒÂ­sicos e OCR juntos; sem `xdotool`/`ydotool` o bot segue no fallback sintÃƒÂ©tico. InstruÃƒÂ§ÃƒÂµes e calibraÃƒÂ§ÃƒÂ£o de escala em **Cliques fÃƒÂ­sicos no Linux** no README. Sem mudanÃƒÂ§a na versÃƒÂ£o do userscript.
- **`Iniciar-Bot.bat` (Windows):** inicia o `arc-hardening/arc-cliques.ahk` com AutoHotkey v2 e reutiliza ou sobe o OCR local (`Iniciar-OCR.bat`) em um ÃƒÂºnico duplo clique. Se o `.venv-audit` nÃƒÂ£o existir, mostra os comandos de preparaÃƒÂ§ÃƒÂ£o. **`Instalar-Autostart-Bot.bat`** cria o atalho `ARC Bot.lnk` em `shell:startup` para subir AHK + OCR junto com o Windows. Sem mudanÃƒÂ§a na versÃƒÂ£o do userscript.

## vtbox.js 3.43.13

- **Cliques fÃƒÂ­sicos no Chrome de verdade:** na extensÃƒÂ£o, todas as chamadas `GM_xmlhttpRequest` passam a ir pelo `bridge.js` + `background.js` (service worker), inclusive o ping/aÃƒÂ§ÃƒÂ£o do AHK (`127.0.0.1:8766`), o `/solve` do OCR e o `ntfy.sh`. Antes o XHR da pÃƒÂ¡gina era bloqueado pela CSP do `/jogar`; o AHK ficava offline e todo clique saÃƒÂ­a sintÃƒÂ©tico (`isTrusted:false`), que o jogo registra como `real:0` no `/api/log`. O manifest da extensÃƒÂ£o sobe para **1.2.0** com permissÃƒÂµes para `8766`, `localhost` e `ntfy.sh`. Mantenha `arc-cliques.ahk` rodando; `VTAHK._estado().online` deve ficar `true`.
- **Humanizador:** agora tambÃƒÂ©m faz as pausas humanas curtas durante a atividade `pocoes` (farm automÃƒÂ¡tico de poÃƒÂ§ÃƒÂµes), fora de arena/chefe.
- **Farm sem ouro:** o farm automÃƒÂ¡tico de poÃƒÂ§ÃƒÂµes escolhe o mapa mais prÃƒÂ³ximo do nÃƒÂ­vel atual em vez de sempre a Clareira do Alvorecer; evita um personagem de Nv 20+ preso em mapa Nv 1Ã¢â‚¬â€œ10.
- **Menos assinaturas na pÃƒÂ¡gina:** os globais do bot (`VTAHK`, `VTRuntime`, `ARCCompleto*`, `GM_*`, `unsafeWindow`) deixam de aparecer em `Object.keys(window)`.
- **Grupo:** comparaÃƒÂ§ÃƒÂ£o de servidor de membros agora normaliza nome/id com `servidorMembro` em `lerMembros` e `convocarPtFixa`.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.13) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions` (manifest **1.2.0**). Mantenha o `arc-cliques.ahk` aberto para cliques `isTrusted`. Sem mudanÃƒÂ§as em builds ou tiers; gastos de pontos/ouro seguem as regras atuais.

## vtbox.js 3.43.12

- **Pontos durante o farm de poÃƒÂ§ÃƒÂµes no Upar:** quando o modo base ÃƒÂ© Upar e o farm automÃƒÂ¡tico de poÃƒÂ§ÃƒÂµes assume a atividade (`pocoes`), o bot continua distribuindo pontos de atributo e habilidade conforme o preset escolhido. Antes a distribuiÃƒÂ§ÃƒÂ£o parava enquanto o farm de poÃƒÂ§ÃƒÂµes estava ativo e os pontos acumulavam.
- A regra continua restrita ao Upar (`modoBase === 'upar'`); Evento, Dungeon, MineraÃƒÂ§ÃƒÂ£o, Pescaria, SobrevivÃƒÂªncia, o preset Manual e build divergente permanecem sem distribuiÃƒÂ§ÃƒÂ£o.
- Em Upar, atributos e habilidades podem ser gastos durante o farm de poÃƒÂ§ÃƒÂµes; **Farm Ã‚Â· INT Ã¢â€ â€™ VIT + habilidades** continua sendo o ÃƒÂºnico preset que altera atributos.
- **Para atualizar:** instale ou atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.12) no Tampermonkey, ou rode `python renomear.py` para regenerar o bundle da extensÃƒÂ£o e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em tiers ou receitas.

## vtbox.js 3.43.11

- **Humanizador mais seguro:** o fallback sintÃƒÂ©tico sÃƒÂ³ humaniza os eventos criados pelo prÃƒÂ³prio bot, preserva as coordenadas informadas (`clientX/clientY`), usa `pointerId: 1` e o init completo de `MouseEvent`/`PointerEvent`. O patch global de `EventTarget.prototype.dispatchEvent` deixa de ficar ativo depois do fallback.
- **Pausa do humanizador:** sÃƒÂ³ acontece em espera/upar fora de chefe, dungeon, pesca, mineraÃƒÂ§ÃƒÂ£o e SobrevivÃƒÂªncia; nÃƒÂ£o grava mais `ligado=false` em `vtCfg` (uma recarga durante a pausa nÃƒÂ£o desliga o bot). Vida e Mana voltam a usar o valor salvo em `vtCfg` como base: o humanizador varia o limite efetivo sem alterar o objeto de configuraÃƒÂ§ÃƒÂ£o.
- **CAPTCHA:** o observador reconhece o desafio tambÃƒÂ©m em iframe e com o texto do bot legado, nÃƒÂ£o fica mais preso em `aguardando_novo_captcha` em Upar/Pescaria/Farm de poÃƒÂ§ÃƒÂµes, dÃƒÂ¡ 20 s de espera quando o desafio ainda estÃƒÂ¡ aberto e zera as tentativas/flags apÃƒÂ³s o sucesso.
- **Ponte da extensÃƒÂ£o:** o fallback de `GM_xmlhttpRequest` passa a expor `responseHeaders`, e a leitura de comandos usa o relÃƒÂ³gio local quando o cabeÃƒÂ§alho `Date` nÃƒÂ£o ÃƒÂ© exposto; os comandos antigos do ntfy (mais de 10 min) voltam a ser ignorados na extensÃƒÂ£o.
- **Build:** a ponte AHK virou `unificado/ponte-ahk.js` e ÃƒÂ© incluÃƒÂ­da por `unificado/build.py`; as alteraÃƒÂ§ÃƒÂµes de clique fÃƒÂ­sico foram portadas para os mÃƒÂ³dulos de origem, e `python unificado/build.py --check` volta a passar.
- **Para atualizar:** instale ou atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.11) no Tampermonkey, ou rode `python renomear.py` para regenerar o bundle da extensÃƒÂ£o e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÂ§as em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.10

- **Cliques e teclas fÃƒÂ­sicos via AutoHotkey:** a `arc-hardening/vtbox.js` agora envia os cliques, cliques direitos e teclas para `arc-hardening/arc-cliques.ahk` em `http://127.0.0.1:8766`, e o AHK executa o clique/tecla fÃƒÂ­sico (`isTrusted`). Se o AHK nÃƒÂ£o estiver rodando ou nÃƒÂ£o responder em 500 ms, o bot usa o evento sintÃƒÂ©tico antigo como fallback. Downloads, importaÃƒÂ§ÃƒÂ£o de arquivo e `document.body.click()` continuam sintÃƒÂ©ticos. Para usar, execute `arc-cliques.ahk` junto do jogo; sem mudanÃƒÂ§as em builds, tiers, pontos ou gastos de ouro.
- **Ponte AHK Ã¢â‚¬â€ espera curta e foco do frame:** depois do clique fÃƒÂ­sico, `pararBot`, `botaoHud` e `entrar` agora fazem polling do estado esperado por atÃƒÂ© 300 ms, sem travar se nÃƒÂ£o chegar. As teclas fÃƒÂ­sicas confirmam o foco no iframe do jogo (`#vtCampo` ou frame com `VT_MP`/`VT_MAPA`) antes de enviar e tiram o foco de campos do painel, para a tecla nÃƒÂ£o se perder no frame errado. Sem mudanÃƒÂ§as em builds, tiers, pontos ou gastos de ouro.
- **Para atualizar:** instale ou atualize `arc-hardening/vtbox.js` (versÃƒÂ£o 3.43.10) no Tampermonkey e recarregue o jogo. Se for usar os cliques fÃƒÂ­sicos, mantenha `arc-cliques.ahk` rodando.

## vtbox.js 3.43.9

- **Pescaria na segunda passagem:** depois de fisgar, o bot deixa a agulha cruzar a faixa verde uma vez inteira e puxa quando ela volta. Antes, puxava assim que ela entrava na faixa. Se perder a segunda passagem, tenta a terceira, que ÃƒÂ© a ÃƒÂºltima antes de o peixe escapar.
- Vale em todos os modos que pescam: Pescaria, Chefes + Pescaria e Minerar (pepita). Cada peixe demora alguns segundos a mais. O clique em FISGAR continua imediato, porque o jogo sÃƒÂ³ dÃƒÂ¡ uma chance.
- Para usar, atualize o `vtbox.js` e recarregue o jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.8

- **Farm sÃƒÂ³ com o AutomÃƒÂ¡tico do jogo:** em Upar e Chefes + Upar, enquanto o personagem farma, o bot nÃƒÂ£o clica mais em habilidades, buffs, cartas do GrimÃƒÂ³rio nem poÃƒÂ§ÃƒÂµes. Tudo fica com o AutomÃƒÂ¡tico do jogo (F), no tempo normal dele. O bot continua ligando o F quando ele desliga.
- **Luta com chefe:** em chefe global ou de mapa, o bot volta a usar habilidades e poÃƒÂ§ÃƒÂµes, com o intervalo sorteado de 0,7 s a 1,2 s. Ali o jogo deixa a poÃƒÂ§ÃƒÂ£o manual.
- **Configure antes de usar:** no farm, valem os limites de poÃƒÂ§ÃƒÂ£o do **RobÃƒÂ´ do jogo**, e nÃƒÂ£o os de **Ajustes Ã¢â€ â€™ PoÃƒÂ§ÃƒÂµes**. Confira se a poÃƒÂ§ÃƒÂ£o automÃƒÂ¡tica estÃƒÂ¡ ligada lÃƒÂ¡.
- Os demais modos nÃƒÂ£o mudam. Para usar, atualize o `vtbox.js` e recarregue o jogo. Sem mudanÃƒÂ§as em builds, tiers ou pontos. O consumo de poÃƒÂ§ÃƒÂµes no farm passa a depender do RobÃƒÂ´.

## vtbox.js 3.43.7

- **PoÃƒÂ§ÃƒÂµes sem repetiÃƒÂ§ÃƒÂ£o rÃƒÂ¡pida:** depois de cada poÃƒÂ§ÃƒÂ£o, o bot espera um intervalo sorteado entre 0,7 s e 1,2 s antes de beber outra do mesmo tipo. Vida, mana e resistÃƒÂªncia contam separadas. Vale em todos os modos, inclusive na Dungeon. Antes, o mÃƒÂ­nimo era de 100 ms, ou 50 ms para vida em chefes T3+.
- **AtenÃƒÂ§ÃƒÂ£o em lutas pesadas:** a cura fica mais lenta, principalmente em chefes T3+. Se o personagem morrer mais nesses chefes, aumente **Vida T3** em **Ajustes Ã¢â€ â€™ PoÃƒÂ§ÃƒÂµes** para beber mais cedo. No `vtbox.js`, o humanizador ajusta **Vida** e **Mana** sozinho, entÃƒÂ£o mudar esses dois campos nÃƒÂ£o tem efeito duradouro.
- **GravaÃƒÂ§ÃƒÂ£o de Dungeon:** a ajuda durante a gravaÃƒÂ§ÃƒÂ£o passa a usar o mesmo intervalo em poÃƒÂ§ÃƒÂµes e habilidades. Ela tinha ficado de fora da 3.43.6.
- Para usar, atualize o `vtbox.js` e recarregue o jogo. Sem mudanÃƒÂ§as em builds, tiers ou pontos. O consumo de poÃƒÂ§ÃƒÂµes, e o ouro gasto na reposiÃƒÂ§ÃƒÂ£o, pode diminuir.

## vtbox.js 3.43.6

- **Habilidades sem repetiÃƒÂ§ÃƒÂ£o rÃƒÂ¡pida:** em todos os modos, inclusive Upar, o bot espera um intervalo sorteado entre 0,7 s e 1,2 s depois de cada buff ou habilidade. Antes, tentava a cada 100 ms. Ele continua usando sÃƒÂ³ o que estÃƒÂ¡ fora de recarga na barra. O texto do painel, em **Modo**, mostra o novo intervalo.
- As cartas do GrimÃƒÂ³rio e as poÃƒÂ§ÃƒÂµes nÃƒÂ£o mudam. No Evento, o bot continua sem usar habilidades.
- Para usar, atualize o `vtbox.js` e recarregue o jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.5

- **AtualizaÃƒÂ§ÃƒÂ£o pelo Tampermonkey:** o cabeÃƒÂ§alho do `vtbox.js` agora informa o endereÃƒÂ§o de atualizaÃƒÂ§ÃƒÂ£o (`@updateURL` e `@downloadURL`), na branch `hardening`. O Tampermonkey passa a buscar as prÃƒÂ³ximas versÃƒÂµes por ele, conforme o intervalo de verificaÃƒÂ§ÃƒÂ£o configurado.
- Quem usa uma versÃƒÂ£o anterior precisa instalar a 3.43.5 uma ÃƒÂºltima vez: **Tampermonkey Ã¢â€ â€™ UtilitÃƒÂ¡rios Ã¢â€ â€™ Importar da URL**, com o RAW de `arc-hardening/vtbox.js`. Depois, recarregue o jogo. O bot nÃƒÂ£o muda. Sem mudanÃƒÂ§as em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.4

- **HorÃƒÂ¡rio dos chefes em Chefes + Upar:** dois campos novos, inÃƒÂ­cio e fim, em **Modo Ã¢â€ â€™ Chefes + Upar**. Dentro do horÃƒÂ¡rio, o modo funciona como antes. Fora dele, sÃƒÂ³ faz farm e nÃƒÂ£o procura chefes, nem T3/Evento. Vale todo dia, no horÃƒÂ¡rio de BrasÃƒÂ­lia, e aceita virar a meia-noite.
- Com os campos vazios (padrÃƒÂ£o), nada muda. O modo Upar e os demais modos nÃƒÂ£o mudam.
- Para usar, atualize o `vtbox.js`, preencha os dois campos e clique em **Aplicar modo e recarregar**. Sem mudanÃƒÂ§as em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.3

- **OCR local em subdomÃƒÂ­nios:** a consulta de saÃƒÂºde do OCR passa pela ponte da extensÃƒÂ£o tambÃƒÂ©m em `www.arcmmo.com` e nos demais subdomÃƒÂ­nios. Antes, sÃƒÂ³ funcionava em `https://arcmmo.com`. A ponte exige HTTPS. Em HTTP, a consulta segue direta, como antes, e o console mostra um aviso.
- `GM_info.script.version` da extensÃƒÂ£o passa a mostrar a mesma versÃƒÂ£o do cabeÃƒÂ§alho e do painel, em vez de 1.0.0 fixo.
- ExtensÃƒÂ£o vtbox 1.1.0. Para atualizar, recarregue a vtbox em `chrome://extensions` e atualize a aba do jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.2

- O painel e o cabeÃƒÂ§alho do Tampermonkey passam a usar a mesma versÃƒÂ£o definida em `renomear.py`. Atualize pelo RAW de `arc-hardening/vtbox.js` e recarregue o jogo.

## vtbox.js 3.43.1

- O arquivo gerado por `renomear.py` agora comeÃƒÂ§a com os metadados do userscript, seguidos pelo shim, pelo bot e pelo humanizador. Para atualizar no Tampermonkey, use `arc-hardening/vtbox.js` e confira a versÃƒÂ£o 3.43.1 no painel. O script fonte permanece na versÃƒÂ£o 3.43.0.

## Sem versÃƒÂ£o

- **Limite conhecido do OCR:** a leitura de imagem (`/solve`) nÃƒÂ£o passa pela ponte da extensÃƒÂ£o, e o servidor local sÃƒÂ³ aceita `https://arcmmo.com` e `https://www.arcmmo.com`. Em outro subdomÃƒÂ­nio, o painel pode mostrar **pronto, sem chave** e a leitura falhar. Use um desses dois endereÃƒÂ§os. O limite ÃƒÂ© do servidor local, nÃƒÂ£o do script: a lista de origens fica em `audit/captcha_solver.py`, linha 23 (`origin_allowed`). Uma correÃƒÂ§ÃƒÂ£o futura deve ser feita no servidor, nÃƒÂ£o no `vtbox.js`.
- Em conflito de merge em `vtbox.version` ou `arc-hardening/vtbox.js`, mantenha o maior nÃƒÂºmero em `vtbox.version` e reconstrua com `python renomear.py`. Nunca resolva o bundle na mÃƒÂ£o.
- A versÃƒÂ£o do `manifest.json` fica em paralelo ÃƒÂ  do build e sÃƒÂ³ sobe, ÃƒÂ  mÃƒÂ£o, quando mudam `manifest.json`, `bridge.js` ou `background.js`.
- Sem `vtbox.version`, `renomear.py` avisa e recria o contador a partir da versÃƒÂ£o do ÃƒÂºltimo bundle ou, na falta dele, do userscript original.
- Cada execuÃƒÂ§ÃƒÂ£o bem-sucedida de `python renomear.py` incrementa o ÃƒÂºltimo nÃƒÂºmero de `vtbox.version` e usa a mesma versÃƒÂ£o no cabeÃƒÂ§alho e no painel. Ao publicar um build, inclua o contador e `arc-hardening/vtbox.js` no mesmo commit.
- O shim de `vtbox.js` agora preserva as APIs GM e `unsafeWindow` do Tampermonkey. Reinstale o arquivo atualizado para aplicar a correÃƒÂ§ÃƒÂ£o na versÃƒÂ£o 3.43.1.
- Removida a regra do `.gitignore` para `arc-hardening/vtbox.js`. O arquivo jÃƒÂ¡ estava versionado e permanece na versÃƒÂ£o 3.43.1.
- O painel do OCR agora distingue permissÃƒÂµes locais pendentes ou bloqueadas de falhas de conexÃƒÂ£o. A indicaÃƒÂ§ÃƒÂ£o de serviÃƒÂ§o pronto continua exigindo uma resposta vÃƒÂ¡lida de `/health`.
- Na vtbox, a consulta local `GET /health` passa pela ponte e pelo service worker. O painel recebe a resposta completa, incluindo `auth_required`. Os POSTs e as demais chamadas continuam no XHR original.
- O gerador incorpora a correÃƒÂ§ÃƒÂ£o a cada execuÃƒÂ§ÃƒÂ£o e verifica os arquivos da ponte antes de substituir o bundle. Para atualizar, rode `python renomear.py`, recarregue a vtbox em `chrome://extensions` e atualize a aba do jogo.

## 3.43.0

- **Novo modo Evento:** upa no campo com o mesmo motor do Upar e o AutomÃƒÂ¡tico nativo. NÃƒÂ£o usa poÃƒÂ§ÃƒÂµes, skills, buffs, cartas, vendas, ovos nem distribuiÃƒÂ§ÃƒÂ£o de pontos pelo bot, mesmo com essas opÃƒÂ§ÃƒÂµes ligadas globalmente.
- A busca ÃƒÂ© exclusiva da aba **Evento**, sem prioridade de Favoritos ou T3. O bot entra somente com **HP < 90%**: 89% entra, 90% nÃƒÂ£o. Entre os bosses, o campo continua farmando.
- O modo tem build prÃƒÂ³pria (padrÃƒÂ£o Build 1) e nÃƒÂ£o oferece pontos ou mapa fixo. CAPTCHA, conexÃƒÂ£o e as regras normais de grupo do Upar permanecem ativos.
- Atualize o Completo, escolha **Modo Ã¢â€ â€™ Evento**, aplique e ligue. Chefes 2.17.0 e Upar 0.34.0 incluÃƒÂ­dos. Testes cobrem o painel, entrada no limite, ausÃƒÂªncia de aÃƒÂ§ÃƒÂµes automÃƒÂ¡ticas e uso do AutomÃƒÂ¡tico nativo. A entrada real ainda precisa de um Evento disponÃƒÂ­vel no jogo.

## 3.42.3

- **Minerar (pepita) troca de servidor sÃƒÂ³ com a tela vazia:** antes, um Ferro que estava sendo minerado por outro jogador, recÃƒÂ©m-minerado ou com o clique recusado contava como "acabou", e o bot trocava de servidor com Ferro ainda na tela. Agora espera enquanto houver Ferro na tela e sÃƒÂ³ troca depois de 4 s sem nenhum. Se o Ferro da tela ficar indisponÃƒÂ­vel por 90 s seguidos, troca mesmo assim.
- Atualize o Bot Completo e recarregue. Sem mudanÃƒÂ§as em builds, tiers, pontos ou gastos de ouro.

## 3.42.2

- **Minerar (pepita) fica na entrada da mina, no Ferro:** o modo minera sÃƒÂ³ o Ferro Nv 1 que aparece na tela da entrada, perto do Osric, em vez de atravessar a mina atrÃƒÂ¡s de Prata e outras jazidas maiores. O Ferro ÃƒÂ© o mais rÃƒÂ¡pido e o mais comum, e cada jazida terminada ÃƒÂ© uma chance de pepita.
- Quando o Ferro da tela acaba, o bot troca de servidor e recomeÃƒÂ§a na entrada, em loop, mesmo com **Trocar servidor apÃƒÂ³s varrer a regiÃƒÂ£o** desmarcado (sÃƒÂ³ neste modo). Fica ao menos 20 s em cada servidor. Se a troca nÃƒÂ£o estiver disponÃƒÂ­vel (por exemplo, em grupo), volta ÃƒÂ  entrada e espera o Ferro reaparecer.
- Os modos MineraÃƒÂ§ÃƒÂ£o e Chefes + MineraÃƒÂ§ÃƒÂ£o continuam como estavam.
- Atualize o Bot Completo e recarregue. Sem mudanÃƒÂ§as em builds, tiers, pontos ou gastos de ouro.

## 3.42.1

- **Conserto com Osric no visual HD2D:** com o visual novo do jogo (cÃƒÂ¢mera 3D) e janelas grandes, o clique gravado do visual antigo caÃƒÂ­a fora do Osric, e o bot pausava com "O painel do Osric nÃƒÂ£o abriu apÃƒÂ³s 5 tentativas". Agora o ponto do Osric ÃƒÂ© calculado pela cÃƒÂ¢mera do prÃƒÂ³prio jogo. Testado no jogo de duas posiÃƒÂ§ÃƒÂµes diferentes, com o painel do Ferreiro abrindo nas duas.
- Atualize o Bot Completo e recarregue. Sem mudanÃƒÂ§as em builds, tiers, pontos ou gastos de ouro.

## 3.42.0

- **Minerar (pepita) sem ouro:** quando a picareta quebra e falta ouro para o conserto, o bot confere as minhocas. Com mais de 100, pesca atÃƒÂ© acabar e volta a minerar sozinho (o painel mostra **Minerar (pepita) Ã¢â€ â€™ Pescaria**). Sem minhocas, ou se depois da pescaria ainda faltar ouro, desliga e manda aviso no celular. Uma nova ida ÃƒÂ  pescaria sÃƒÂ³ acontece 15 minutos depois da anterior.
- Atualize o Bot Completo e recarregue. Sem mudanÃƒÂ§as em builds, tiers, pontos ou gastos de ouro.

## 3.41.0

- **Novo modo Minerar (pepita):** minera para ganhar pepitas de ouro (8, 11, 14 ou 25 mil cada, atÃƒÂ© 10 por dia no jogo). O bot conta cada pepita pelo ouro que entra na carteira, prioriza a pepita que nasce no chÃƒÂ£o e, ao completar as 10 do dia ou quando o jogo avisar que acabaram, desliga e manda aviso no celular. O painel mostra **pepitas hoje N/10**. A contagem ÃƒÂ© por personagem e volta a zero ÃƒÂ  meia-noite de BrasÃƒÂ­lia.
- MineraÃƒÂ§ÃƒÂ£o tambÃƒÂ©m registra no log cada pepita reconhecida pela carteira.
- Chefes 2.16.8: a CaÃƒÂ§ada ÃƒÂ© tratada no novo modo como na MineraÃƒÂ§ÃƒÂ£o.
- Atualize o Bot Completo, escolha **Minerar (pepita)** em Modo e clique em **Aplicar modo e recarregar**. Sem mudanÃƒÂ§as em builds, tiers, pontos ou gastos de ouro.

## 3.40.3

- **Conserto com Osric:** antes de clicar em **Consertar**, o bot compara o preÃƒÂ§o com o ouro da carteira. Sem saldo, nÃƒÂ£o clica, nÃƒÂ£o volta ao Osric a cada ciclo e avisa quanto falta (antes clicava, o jogo recusava e o bot ficava preso esperando a confirmaÃƒÂ§ÃƒÂ£o).
- **MineraÃƒÂ§ÃƒÂ£o e Chefes + MineraÃƒÂ§ÃƒÂ£o:** sem XP no campo, o bot refaz a leitura e espera 2 minutos para as jazidas renascerem, atÃƒÂ© trÃƒÂªs vezes, antes de pausar. As tentativas em que o jogo avisa "essa jazida nÃƒÂ£o estÃƒÂ¡ cedendo" nÃƒÂ£o contam como campo esgotado, e a rocha que falhou fica de lado por 1 minuto. O aviso aparece atÃƒÂ© no Ferro Nv 1, entÃƒÂ£o nenhum tipo de minÃƒÂ©rio ÃƒÂ© descartado.
- **Chefes + MineraÃƒÂ§ÃƒÂ£o:** uma suspensÃƒÂ£o da mineraÃƒÂ§ÃƒÂ£o nÃƒÂ£o dura mais atÃƒÂ© vocÃƒÂª pausar e ligar. Os chefes seguem, e a mineraÃƒÂ§ÃƒÂ£o tenta de novo depois de 10 minutos. Sem ouro para o conserto, a nova tentativa espera a carteira cobrir o preÃƒÂ§o.
- **Pepitas de ouro:** uma pepita no chÃƒÂ£o tem prioridade sobre qualquer jazida, e as pepitas que caem ao terminar uma jazida aparecem no registro e no resumo da MineraÃƒÂ§ÃƒÂ£o.
- Atualize o Bot Completo e recarregue. Sem mudanÃƒÂ§as em builds, tiers, pontos ou outros gastos de ouro.

## 3.40.2

- **MinÃƒÂ©rio Ã‚Â· nÃƒÂ­vel mÃƒÂ¡ximo** em Modo. Escolha AutomÃƒÂ¡tico (padrÃƒÂ£o, usa a profissÃƒÂ£o) ou um Nv de 1 a 100. O limite selecionado restringe as jazidas e a regiÃƒÂ£o de busca, e tambÃƒÂ©m vale para coletas oportunistas no Upar. A autorizaÃƒÂ§ÃƒÂ£o continua limitada pelo nÃƒÂ­vel real da profissÃƒÂ£o.
- **MineraÃƒÂ§ÃƒÂ£o e Chefes + MineraÃƒÂ§ÃƒÂ£o:** uma jazida sem movimento, barra ou recompensa libera a tentativa em cerca de 2,2 s e fica temporariamente bloqueada para procurar outra. Se o deslocamento ou a leitura do campo falhar, o bot refaz o percurso ou reconecta o radar. Um aviso antigo de coleta sem barra deixa de bloquear a busca apÃƒÂ³s 20 s.
- Depois de uma troca de servidor indisponÃƒÂ­vel, o bot volta a varrer o servidor atual enquanto aguarda a prÃƒÂ³xima oportunidade. A coleta com barra ativa, os reparos e a prioridade dos favoritos continuam protegidos. A coleta oportunista tambÃƒÂ©m encerra antes uma tentativa sem resposta.
- Atualize o Bot Completo, selecione o limite em Modo e clique em Aplicar modo e recarregar. Sem mudanÃƒÂ§as em builds, tiers, distribuiÃƒÂ§ÃƒÂ£o de pontos ou gastos de ouro.

## 3.40.1

- **MineraÃƒÂ§ÃƒÂ£o e Chefes + MineraÃƒÂ§ÃƒÂ£o:** a autorizaÃƒÂ§ÃƒÂ£o para coletar depende do nÃƒÂ­vel e do XP da ficha de MineraÃƒÂ§ÃƒÂ£o do personagem atual. A ficha ÃƒÂ© relida a cada 30 segundos entre aÃƒÂ§ÃƒÂµes, e a troca de personagem invalida a leitura anterior.
- NÃƒÂ­veis 1 e 2 buscam apenas o salÃƒÂ£o inicial e confirmam Ferro (Nv 1), Jade e Granada (Nv 2) pelo nome e pelo nÃƒÂ­vel. NÃƒÂ­veis mais altos usam as regiÃƒÂµes jÃƒÂ¡ mapeadas. O OCR rejeita leituras ambÃƒÂ­guas de nomes e dÃƒÂ­gitos. A busca caminha pela funÃƒÂ§ÃƒÂ£o nativa do mapa sem converter uma falha de movimento em clique de coleta.
- A coleta oportunista no modo Upar tambÃƒÂ©m verifica a aba e o nÃƒÂ­vel da profissÃƒÂ£o antes de selecionar uma jazida.
- Atualize o Bot Completo e recarregue. Sem mudanÃƒÂ§as em builds, tiers, pontos ou gastos de ouro.

## 3.40.0

- **O bot continua rodando com a aba do jogo escondida.** O Chrome limita uma aba em segundo plano a um passo por minuto, e o jogo praticamente para: o VIRUS passou a noite de 20 para 21/12 sem upar porque outra aba ficou na frente. Agora, com o bot ligado, a pÃƒÂ¡gina toca um tom de 30 Hz quase sem volume, que vocÃƒÂª nÃƒÂ£o ouve, e o Chrome deixa de limitar a aba. Testado no jogo: 7 min com a aba escondida, o bot seguiu caÃƒÂ§ando e o personagem subiu de nÃƒÂ­vel. A aba mostra o ÃƒÂ­cone de som enquanto o bot estÃƒÂ¡ ligado; desligado, o ÃƒÂ¡udio para.
- Se o Chrome nÃƒÂ£o deixar o ÃƒÂ¡udio comeÃƒÂ§ar sozinho, o log pede um clique na pÃƒÂ¡gina do jogo. Se a aba mesmo assim for limitada, o bot avisa no celular (no mÃƒÂ¡ximo uma vez a cada 30 min).
- Atualize o Bot Completo e recarregue. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou vendas.

## 3.39.3

- **MineraÃƒÂ§ÃƒÂ£o e Chefes + MineraÃƒÂ§ÃƒÂ£o:** acrescentam os salÃƒÂµes avanÃƒÂ§ados demonstrados com MineraÃƒÂ§ÃƒÂ£o Nv 7, incluindo a regiÃƒÂ£o leste atÃƒÂ© (196,97) e a regiÃƒÂ£o sul atÃƒÂ© (110,149). A varredura adicional fica disponÃƒÂ­vel a partir do Nv 6 e se adapta ao tamanho da tela e ÃƒÂ  posiÃƒÂ§ÃƒÂ£o atual.
- Ao subir de nÃƒÂ­vel e reler a profissÃƒÂ£o, o bot refaz a cobertura para buscar tambÃƒÂ©m as jazidas recÃƒÂ©m-liberadas. Compra/conserto de ferramenta e margem de 60 s para troca de servidor no modo combinado continuam com as regras existentes.
- Atualize o Bot Completo e recarregue. Sem mudanÃƒÂ§as em builds, tiers, pontos ou gastos de ouro.

## 3.39.2

- **MineraÃƒÂ§ÃƒÂ£o e Chefes + MineraÃƒÂ§ÃƒÂ£o:** o leitor visual reconhece jazidas atÃƒÂ© Nv 9 e tÃƒÂ­tulos maiores, como Ouro RÃƒÂºnico. A coleta respeita o nÃƒÂ­vel real da profissÃƒÂ£o e a regiÃƒÂ£o mapeada. Um personagem com MineraÃƒÂ§ÃƒÂ£o Nv 7 pode coletar jazidas reconhecidas atÃƒÂ© Nv 7.
- Atualize o Bot Completo e recarregue. Sem mudanÃƒÂ§as em builds, tiers, pontos ou gastos de ouro.

## 3.39.1

- **Upar e Chefes + Upar** com Follow ou `@vem` mantÃƒÂªm o grupo e farmam na faixa de nÃƒÂ­vel do personagem quando o lÃƒÂ­der estÃƒÂ¡ fora de um campo de XP ou o destino dele estÃƒÂ¡ inacessÃƒÂ­vel. O bot volta a seguir quando o campo fica disponÃƒÂ­vel. O mapa fixo manual continua prioritÃƒÂ¡rio no Follow comum.
- O log e `/follow status` indicam o farm temporÃƒÂ¡rio. O bot confere de novo o lÃƒÂ­der antes de confirmar a viagem e mantÃƒÂ©m as regras de acesso por chefe e de reencontro apÃƒÂ³s troca de servidor.
- Atualize o Bot Completo e recarregue a aba. Upar 0.33.1. Sem alteraÃƒÂ§ÃƒÂµes nos presets, tiers, pontos, compras ou configuraÃƒÂ§ÃƒÂ£o padrÃƒÂ£o.

## 3.39.0

- **Upar e Chefes + Upar:** nova opÃƒÂ§ÃƒÂ£o em **Ajustes Ã¢â€ â€™ Grupo ao upar Ã¢â€ â€™ Trocar automaticamente para uma party melhor**, inclusive para essas atividades na Rotina. ComeÃƒÂ§a marcada para preservar a configuraÃƒÂ§ÃƒÂ£o anterior; desmarque para manter a party atual, mesmo com XP baixo ou parceiros ausentes. A preferÃƒÂªncia ÃƒÂ© salva imediatamente, sem pausa ou recarga, e impede a confirmaÃƒÂ§ÃƒÂ£o de uma troca automÃƒÂ¡tica ainda pendente.
- A busca solo continua obedecendo a **Gerenciar grupo**. O lÃƒÂ­der ainda pode aceitar pedidos compatÃƒÂ­veis, e a PT fixa formada permanece protegida. Follow e ordens explÃƒÂ­citas mantÃƒÂªm suas regras. No Upar separado, a preferÃƒÂªncia estÃƒÂ¡ no botÃƒÂ£o de configuraÃƒÂ§ÃƒÂ£o.
- Atualize o **Completo 3.39.0** no Tampermonkey e recarregue. Fontes: Chefes **2.16.7**, Upar **0.33.0**. NÃƒÂ£o hÃƒÂ¡ atualizaÃƒÂ§ÃƒÂ£o do solver Python, alteraÃƒÂ§ÃƒÂ£o de builds/tiers, distribuiÃƒÂ§ÃƒÂ£o de pontos ou gastos de ouro.
- VerificaÃƒÂ§ÃƒÂ£o: **414 testes JavaScript passaram**, com build e sintaxe conferidos. As simulaÃƒÂ§ÃƒÂµes cobrem preferÃƒÂªncia salva/restaurada pelo painel, busca solo, manutenÃƒÂ§ÃƒÂ£o da party inativa, duas leituras com a opÃƒÂ§ÃƒÂ£o ligada, cancelamento durante consulta e antes da confirmaÃƒÂ§ÃƒÂ£o de servidor, pedidos ao lÃƒÂ­der e proteÃƒÂ§ÃƒÂ£o da PT fixa nos dois modos. Sem execuÃƒÂ§ÃƒÂ£o desta versÃƒÂ£o no jogo.

## 3.38.4

- **MineraÃƒÂ§ÃƒÂ£o e Chefes + MineraÃƒÂ§ÃƒÂ£o:** a confirmaÃƒÂ§ÃƒÂ£o de durabilidade encerra o reparo, mesmo com o aviso de quebra ainda na tela. A ficha de profissÃƒÂ£o ÃƒÂ© atualizada se ainda exibir a durabilidade anterior.
- Aguarda a chegada ao Osric e a resposta do NPC antes de clicar novamente. O pagamento pendente continua em verificaÃƒÂ§ÃƒÂ£o apÃƒÂ³s chefes, pausas e captcha, sem enviar outro clique de pagamento.
- Uma consulta periÃƒÂ³dica de favoritos sem horÃƒÂ¡rio imediato pode esperar atÃƒÂ© 30 s pelo conserto. O nascimento de um favorito e a janela de 10 s antes de um horÃƒÂ¡rio conhecido continuam prioritÃƒÂ¡rios.
- Atualize o Bot Completo e recarregue. O gasto continua autorizado apenas com a opÃƒÂ§ÃƒÂ£o de conserto ligada e a ferramenta quebrada. Sem alteraÃƒÂ§ÃƒÂµes em builds, tiers ou distribuiÃƒÂ§ÃƒÂ£o de pontos.

## 3.38.3

- **A regra por tier virou um perfil reutilizÃƒÂ¡vel por qualquer personagem.** Em **Vendas Ã¢â€ â€™ Perfil deste personagem**, escolha **Tradicional** ou **Tiers**. A escolha ÃƒÂ© salva separadamente pelo nick e vale apÃƒÂ³s recarregar, sem alterar os outros personagens.
- **Tiers:** Valtor aceita somente T2 Ãƒâ€°pico/LendÃƒÂ¡rio A/B e T3 Ãƒâ€°pico A/B; T3 LendÃƒÂ¡rio A/B fica guardado; o restante vai ao Ferreiro. **Tradicional:** preserva o comportamento anterior, com Raro/Ãƒâ€°pico/LendÃƒÂ¡rio A/B no Valtor e somente comuns no Ferreiro.
- O Caio ÃƒÂ© migrado para Tiers. Os demais comeÃƒÂ§am em Tradicional, inclusive quando o nick nÃƒÂ£o pode ser lido e nÃƒÂ£o existe escolha salva. NÃƒÂ£o hÃƒÂ¡ necessidade de editar o cÃƒÂ³digo nem recarregar ao trocar o perfil.
- Atualize o Completo e recarregue. Chefes 2.16.6 incluÃƒÂ­do. Testes cobrem a matriz de itens, troca pelo painel, isolamento entre nicks e persistÃƒÂªncia. Vendas sÃƒÂ£o irreversÃƒÂ­veis; confira o perfil antes de ligar.

## 3.38.2

- **Nova separaÃƒÂ§ÃƒÂ£o das vendas por tier, raridade e categoria**, lendo `ITEM_DATA.tier` do jogo. O Valtor aceita somente **T2 Ãƒâ€°pico/LendÃƒÂ¡rio A ou B** e **T3 Ãƒâ€°pico A ou B**. Raros nÃƒÂ£o sÃƒÂ£o mais anunciados.
- **T3 LendÃƒÂ¡rio A ou B fica guardado** e nÃƒÂ£o vai ao Valtor nem ao Ferreiro. Todo equipamento fora dessas regras vai ao Ferreiro, inclusive T1, outras categorias e demais raridades.
- Itens melhores que o equipado, exceÃƒÂ§ÃƒÂµes e bloqueados pelo jogo continuam protegidos; refinados nÃƒÂ£o sÃƒÂ£o vendidos no Ferreiro. Itens elegÃƒÂ­veis ao Valtor nÃƒÂ£o sÃƒÂ£o desviados ao Ferreiro por banca cheia ou falha de anÃƒÂºncio.
- Atualize o Completo e recarregue. Chefes 2.16.5 incluÃƒÂ­do. Vendas sÃƒÂ£o aÃƒÂ§ÃƒÂµes irreversÃƒÂ­veis; revise os itens guardados antes de ligar. Sem mudanÃƒÂ§as em builds, tiers de personagem, pontos ou preÃƒÂ§os configurados.

## 3.38.1

- **Banca do Valtor:** o item que a manutenÃƒÂ§ÃƒÂ£o da banca cancela volta ÃƒÂ  venda antes dos outros itens da mochila, pela mÃƒÂ©dia menos 5%. Antes, a vaga liberada era ocupada pelo primeiro item da mochila e o item cancelado ficava esperando outra vaga. Visto no jogo com a 3.38.0: o Cajado Sombrio foi cancelado e o TalismÃƒÂ£ Celeste ocupou a vaga.
- Chefes 2.16.4. Atualize o Bot Completo e recarregue. Sem mudanÃƒÂ§as em builds, tiers, pontos ou na regra de quais anÃƒÂºncios sÃƒÂ£o cancelados.

## 3.38.0

- **RevisÃƒÂ£o geral do Bot Completo.** Corrige as falhas abaixo, encontradas lendo todos os mÃƒÂ³dulos. Atualize o Bot Completo e recarregue o jogo. Sem mudanÃƒÂ§as em builds, tiers, rotas de pontos ou padrÃƒÂµes de gasto de ouro.
- **Banca do Valtor:** **Liberar banca sozinho** nunca agia. Duas funÃƒÂ§ÃƒÂµes tinham o mesmo nome e a leitura do contador do painel apagava a leitura dos anÃƒÂºncios. Agora funciona, com uma regra mais calma: o bot cancela e reanuncia pela mÃƒÂ©dia menos 5% sÃƒÂ³ os anÃƒÂºncios 30% ou mais abaixo da mÃƒÂ©dia. Os que estÃƒÂ£o acima da mÃƒÂ©dia ficam, e sÃƒÂ³ saem como encalhados quando a banca enche (2 dias parados, por padrÃƒÂ£o). TambÃƒÂ©m renova os que estÃƒÂ£o para voltar pelo Correio. **AtenÃƒÂ§ÃƒÂ£o:** a opÃƒÂ§ÃƒÂ£o vem ligada, entÃƒÂ£o a partir desta versÃƒÂ£o o bot passa de fato a cancelar anÃƒÂºncios baratos demais (atÃƒÂ© **Banca Ã‚Â· cancelar por rodada**, padrÃƒÂ£o 3). Se nÃƒÂ£o quiser, desligue **FunÃƒÂ§ÃƒÂµes Ã¢â€ â€™ Liberar banca sozinho**.
- **Farm de pontos:** nos presets sÃƒÂ³ habilidades, joias e PvP, o aviso de ouro e o de rank mÃƒÂ¡ximo de maestria ficavam abertos e travavam a distribuiÃƒÂ§ÃƒÂ£o, as skills e a perseguiÃƒÂ§ÃƒÂ£o. Agora o bot confirma esses dois avisos conhecidos em todos os presets e cancela qualquer outro. Um captcha ou pausa no meio da compra nÃƒÂ£o deixa mais a ficha ou a janela de habilidades aberta. Com falta de ouro, o bot nÃƒÂ£o reabre a janela a cada 30 s.
- **Perseguir chefes:** depois de captcha, sorteio ou morte no meio da aproximaÃƒÂ§ÃƒÂ£o, o automÃƒÂ¡tico do jogo volta mesmo com o herÃƒÂ³i jÃƒÂ¡ perto do chefe. Antes ele ficava parado atÃƒÂ© o fim da luta.
- **/ligar do celular e @vem:** o bot religado assim nÃƒÂ£o ÃƒÂ© mais desligado de novo em 250 ms por uma pausa antiga do observador de captcha.
- **Chefes + Pescaria:** volta a pescar quando as minhocas chegam a 200 tambÃƒÂ©m quando o dia comeÃƒÂ§ou sem minhocas. Um erro isolado da HUD nÃƒÂ£o suspende mais a pescaria do dia; trÃƒÂªs seguidos suspendem.
- **MineraÃƒÂ§ÃƒÂ£o:** duas leituras vazias do mapa com mais de 45 s entre elas nÃƒÂ£o pausam mais a coleta.
- **Avisos no celular:** caixa de chat redesenhada (troca de aba, histÃƒÂ³rico carregado depois) nÃƒÂ£o repete avisos de venda e essÃƒÂªncia. O Alerta de Chat tambÃƒÂ©m ignora mensagens antigas redesenhadas.
- **Agenda e vigia:** com o bot pausado, a agenda nÃƒÂ£o recarrega a pÃƒÂ¡gina; troca de modo quando vocÃƒÂª ligar. O vigia nÃƒÂ£o recarrega mais em SobrevivÃƒÂªncia.
- **Dungeon Ã‚Â· mapear:** um salto de mais de 400 px na gravaÃƒÂ§ÃƒÂ£o (teleporte, morte) nÃƒÂ£o quebra mais o modelo. Salvo o modelo, fechar a aba nÃƒÂ£o deixa as outras abas presas no gravador. Um erro no salvamento automÃƒÂ¡tico fica visÃƒÂ­vel.
- **Painel:** a Dungeon salva continua escolhida enquanto a lista do jogo nÃƒÂ£o carrega, e Aplicar nÃƒÂ£o a troca mais pela primeira da lista. **Manter a CaÃƒÂ§ada ligada** aparece travada nos modos em que o bot a religa sozinho.
- **Menores:** botÃƒÂµes de fechar funcionam com o bot desligado, para Magnus, Fox e Valtor nÃƒÂ£o ficarem abertos. **Vender a cada** respeita o mÃƒÂ­nimo de 3 min em todos os caminhos. RelatÃƒÂ³rios e o registro do observador de captcha tÃƒÂªm teto para nÃƒÂ£o lotar o armazenamento do navegador. A confirmaÃƒÂ§ÃƒÂ£o de compra em Preparar build espera atÃƒÂ© 1,2 s. Um erro 5xx do OCR conta como erro do serviÃƒÂ§o.
- **Mais leve:** a busca por captcha (a cada 1 s) e por queda de conexÃƒÂ£o (a cada 5 s) sÃƒÂ³ varre a pÃƒÂ¡gina elemento por elemento quando a frase aparece em algum lugar dela. A perseguiÃƒÂ§ÃƒÂ£o de chefes lÃƒÂª o minimapa a cada 500 ms fora da arena, em vez de 100 ms. Sem mudanÃƒÂ§a no que o bot detecta.
- **CÃƒÂ³digo morto removido:** os ramos antigos de pontos do Upar, que nÃƒÂ£o rodavam no Completo (quem gasta pontos ÃƒÂ© o farm), e variÃƒÂ¡veis sem uso.
- Inclui as versÃƒÂµes 3.37.1 a 3.37.3. Chefes 2.16.3, Upar 0.32.2, Observador de captcha 0.4.2, Alerta de Chat 1.1.1. Testes: 331 em tests/ e os test-*.js passam, com testes novos para cada falha corrigida. Validado sÃƒÂ³ em simulaÃƒÂ§ÃƒÂ£o: confira no jogo a banca, o farm de pontos com os presets e a perseguiÃƒÂ§ÃƒÂ£o.
## 3.37.3

- **O extrato de chefes passa de 200 para 50 lutas.** RelatÃƒÂ³rios antigos sÃƒÂ£o reduzidos ao carregar, sem alterar o total acumulado. A tabela pode mostrar os 50 registros; antes exibia apenas 10.
- O botÃƒÂ£o grande **Zerar relatÃƒÂ³rio** foi substituÃƒÂ­do por um botÃƒÂ£o pequeno **Zerar** ao lado de **ÃƒÅ¡ltimos chefes**. Com confirmaÃƒÂ§ÃƒÂ£o, ele zera todas as informaÃƒÂ§ÃƒÂµes do relatÃƒÂ³rio e atualiza o cartÃƒÂ£o imediatamente.
- **Chefes + Upar:** a entrada opcional em T3/Evento sem favorito agora exige **HP < 80%**. Com 79% entra; com 80% nÃƒÂ£o entra. Favoritos continuam primeiro, a opÃƒÂ§ÃƒÂ£o continua desmarcada por padrÃƒÂ£o e o indicador de confirmaÃƒÂ§ÃƒÂ£o permanece.
- Atualize o Completo, recarregue e ligue o bot. Inclui os ajustes da Tumba da 3.37.2 e Chefes 2.16.2. Sem mudanÃƒÂ§as em builds, tiers, pontos ou ouro.

## 3.37.2

- **Tumba testada no jogo com a 3.37.0 (20/12, HITMAKER):** 100% em 9,5 min. O bot fez a sequÃƒÂªncia de alavancas em 35 s, empurrou as 3 estÃƒÂ¡tuas, derrotou o chefe e pegou todas as moedas e baÃƒÂºs. Antes, a Tumba ficava parada em 29% por 35 min. Este ajuste corrige as duas falhas que apareceram nessa partida.
- **QuebrÃƒÂ¡vel que sÃƒÂ³ fica ao alcance mais tarde:** a Q1 fica no meio de uma coluna, e no comeÃƒÂ§o da partida o bot desistiu dela em 25 s. Agora, quando uma passagem nova abre (alavanca, placa ou parede), quebrÃƒÂ¡veis e estÃƒÂ¡tuas abandonados voltam ÃƒÂ  fila, assim como baÃƒÂºs e moedas. A posiÃƒÂ§ÃƒÂ£o de ataque passa a ser o ponto livre alcanÃƒÂ§ÃƒÂ¡vel mais perto do quebrÃƒÂ¡vel, atÃƒÂ© 112 px. No jogo, a Q1 quebrou com o personagem a cerca de 96 px dela.
- **CÃƒÂ¢mara secreta feita de passagem:** quando o nÃƒÂºmero de cÃƒÂ¢maras no HUD cai, o bot marca a cÃƒÂ¢mara em que o personagem estÃƒÂ¡. Antes, ele tentou 4 vezes, por 80 s, confirmar uma cÃƒÂ¢mara jÃƒÂ¡ feita, enquanto a que faltava era outra.
- Dungeons 1.9.1. Atualize o Bot Completo e recarregue. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou configuraÃƒÂ§ÃƒÂ£o.

## 3.37.1

- **O cartÃƒÂ£o Chefes nÃƒÂ£o fica mais travado em 200.** O painel e o monitor de atividade usam um total acumulado separado; a aba RelatÃƒÂ³rio continua guardando somente as ÃƒÂºltimas 200 lutas detalhadas para limitar o armazenamento.
- RelatÃƒÂ³rios antigos migram a partir da quantidade de lutas ainda presente no histÃƒÂ³rico. Lutas que jÃƒÂ¡ foram descartadas antes desta versÃƒÂ£o nÃƒÂ£o podem ser recuperadas. **Zerar relatÃƒÂ³rio** reinicia tambÃƒÂ©m o total.
- Atualize o Completo e recarregue. Inclui as melhorias de Dungeons da 3.37.0 e Chefes 2.16.1. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou na entrada de chefes.

## 3.37.0

- **Dungeon e Chefes + Dungeon: planejador de objetivos na Tumba, Galeria e Fornalha.** A rota gravada deixa de conduzir essas Dungeons e vira dica: a posiÃƒÂ§ÃƒÂ£o de onde vocÃƒÂª quebrou cada parede passa a ser o primeiro ponto de ataque. As outras Dungeons continuam seguindo a rota gravada. Essa troca corrige trÃƒÂªs falhas. O bot pulava alavancas porque seguia o trajeto gravado e desistia em 4 s. Ignorava quebrÃƒÂ¡veis fora do trajeto. E ficava em loop atrÃƒÂ¡s de recompensas: a Tumba ficou 35 min parada em 29%.
- **Alavancas:** o bot pisa no centro, sai e entra de novo atÃƒÂ© o jogo confirmar, atÃƒÂ© 3 vezes por tentativa. O caminho desvia do gatilho das alavancas falsas e das alavancas da sequÃƒÂªncia fora de ordem. Na rota gravada, uma alavanca falsa acionada na gravaÃƒÂ§ÃƒÂ£o nÃƒÂ£o ÃƒÂ© mais objetivo.
- **QuebrÃƒÂ¡veis:** o bot ataca colado e alinhado ao quebrÃƒÂ¡vel, e nÃƒÂ£o mais de pontos diagonais a 64Ã¢â‚¬â€œ128 px. Mira de novo a cada 2,5 s sem dano e troca de lado. Depois de 3 posiÃƒÂ§ÃƒÂµes sem dano, desiste sÃƒÂ³ daquele quebrÃƒÂ¡vel, em vez de pausar o bot.
- **Fim dos loops:** cada baÃƒÂº, moeda ou cÃƒÂ¢mara tem atÃƒÂ© 4 tentativas. O objetivo sÃƒÂ³ volta ÃƒÂ  fila depois de um marco real, e uma sala que abre e fecha nÃƒÂ£o conta. O contador de baÃƒÂºs sÃƒÂ³ confirma o baÃƒÂº ao lado do personagem. Quebrar uma parede nÃƒÂ£o devolve ÃƒÂ  fila baÃƒÂºs jÃƒÂ¡ confirmados.
- **Vigia e limite da partida:** 150 s sem avanÃƒÂ§o de objetivo ou 20 min de partida encerram a Dungeon. Dano em monstro comum nÃƒÂ£o conta mais como progresso. Em **Chefes + Dungeon**, o bot sai da Dungeon, volta aos chefes e sÃƒÂ³ tenta outra Dungeon depois de 30 min, sem ficar pausado lÃƒÂ¡ dentro. No modo **Dungeon**, continua pausando dentro da partida.
- **Rota gravada:** depois do apoio, o bot retoma no ponto mais prÃƒÂ³ximo, sem passar por cima de alavanca, quebrÃƒÂ¡vel ou botÃƒÂ£o pendente. Na entrada da cÃƒÂ¢mara do chefe, a caminhada jÃƒÂ¡ comeÃƒÂ§ada nÃƒÂ£o ÃƒÂ© mais interrompida.
- **Testes:** corrige os 11 testes que falhavam desde a 3.35.0, 10 deles das proteÃƒÂ§ÃƒÂµes da 3.34.0 e 1 da parada da CaÃƒÂ§ada na Pescaria (3.33.1). Inclui testes novos para cada falha relatada.
- Dungeons 1.9.0. Atualize o Bot Completo e recarregue. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou configuraÃƒÂ§ÃƒÂ£o. Validado em simulaÃƒÂ§ÃƒÂ£o: a Tumba completa com este planejador ainda precisa ser conferida no jogo, em especial o ataque ÃƒÂ s paredes com a mira e a saÃƒÂ­da pelo botÃƒÂ£o **Sair da tumba**.

## 3.36.0

- **Chefes + Upar mostra o resultado da entrada opcional em T3/Evento** ao lado do checkbox. O indicador persistente informa nome, HP e horÃƒÂ¡rio e diferencia **entrada solicitada**, **confirmada na arena correta** e **nÃƒÂ£o confirmada em 30 segundos**. Um clique nÃƒÂ£o ÃƒÂ© mais apresentado como confirmaÃƒÂ§ÃƒÂ£o.
- A confirmaÃƒÂ§ÃƒÂ£o compara o nome do chefe com o minimapa, sem aceitar outra arena. Ao confirmar, envia aviso ntfy se os avisos estiverem habilitados. O histÃƒÂ³rico fica no navegador e continua disponÃƒÂ­vel apÃƒÂ³s recarregar.
- A regra de 70% e a prioridade dos favoritos nÃƒÂ£o mudaram. ValidaÃƒÂ§ÃƒÂ£o real: a varredura percorreu T3 Ã¢â€ â€™ Evento Ã¢â€ â€™ Favoritos e, quando Abyssor chegou a 50% sem favorito, clicou em Entrar e iniciou o combate. Testes cobrem solicitaÃƒÂ§ÃƒÂ£o, confirmaÃƒÂ§ÃƒÂ£o, arena errada e timeout.
- Atualize o Completo e recarregue. Chefes 2.16.0 incluÃƒÂ­do. Se marcar a opÃƒÂ§ÃƒÂ£o, clique em **Aplicar modo e recarregar** ou use Play/F8 para aplicar antes de esperar as entradas.

## 3.35.0

- Atualize o Completo e recarregue. Inclui as novidades da main atÃƒÂ© 3.34.0. Em **Modo Ã¢â€ â€™ Chefes + Upar**, o novo checkbox **Entrar em T3/Evento com HP Ã¢â€°Â¤ 70%** permite entrar em chefes de T3 e da aba Evento com 70% ou menos de vida **mesmo sem favorito**. Fica **desmarcado (false) por padrÃƒÂ£o**.
- Favoritos continuam em primeiro lugar. Sem favorito disponÃƒÂ­vel, o bot consulta T3 e depois Evento; respeita chefes ignorados, HP ausente, botÃƒÂ£o desabilitado e as validaÃƒÂ§ÃƒÂµes do jogo. ApÃƒÂ³s uma varredura sem candidato, volta a Favoritos e aguarda 5 segundos antes de repetir, sem alternar abas em loop.
- Chefes 2.15.0 incluÃƒÂ­do no Completo e preserva as correÃƒÂ§ÃƒÂµes da 2.13.2. O teste de `procurarChefe` cobre prioridade de favorito, T3, Evento, HP exatamente 70%, HP acima, ignorado, desabilitado, retorno e pausa da varredura.

## 3.34.0

- **Dungeon e Chefes + Dungeon** retomam o mesmo passo apÃƒÂ³s um bloqueio. Novas gravaÃƒÂ§ÃƒÂµes preservam retornos em linha reta e registram alavancas ativadas e quebrÃƒÂ¡veis destruÃƒÂ­dos quando o jogo informa a mudanÃƒÂ§a. Rotas antigas continuam disponÃƒÂ­veis.
- **Tumba do FaraÃƒÂ³ Esquecido** reconhece alavancas no trajeto e verifica as placas das estÃƒÂ¡tuas. O bot se vira para o quebrÃƒÂ¡vel e tenta atÃƒÂ© trÃƒÂªs posiÃƒÂ§ÃƒÂµes se nÃƒÂ£o causar dano. Para uma parede, exige a abertura da passagem.
- BaÃƒÂºs, moedas e cÃƒÂ¢maras sem confirmaÃƒÂ§ÃƒÂ£o saem da fila apÃƒÂ³s duas tentativas atÃƒÂ© uma abertura no mapa. Travamentos persistentes pausam o bot dentro da partida. Andar em cÃƒÂ­rculos nÃƒÂ£o reinicia o limite de 120 segundos sem progresso. Consulte o log antes de retomar.
- Atualize o Bot Completo e recarregue. Dungeons 1.8.0. Sem mudanÃƒÂ§as nas builds, tiers, pontos ou compras. ValidaÃƒÂ§ÃƒÂ£o simulada com 12 testes e reproduÃƒÂ§ÃƒÂ£o de uma rota de 466 passos em quatro velocidades. A conclusÃƒÂ£o da Tumba no jogo ainda precisa de validaÃƒÂ§ÃƒÂ£o.

## 3.33.1

- **Chefes + Pescaria e Pescaria** reconhecem o botÃƒÂ£o Parar na barra compacta da CaÃƒÂ§ada. O bot aguarda o fim das ondas antes de entrar na Enseada e evita repetir o clique a cada 40 ms. A prioridade dos chefes e o limite de 200 minhocas para retomar apÃƒÂ³s esgotar as iscas continuam iguais.
- Atualize o Bot Completo e recarregue o jogo. O mÃƒÂ³dulo Chefes passa para 2.13.2. Sem mudanÃƒÂ§as em builds, tiers, pontos, ouro ou configuraÃƒÂ§ÃƒÂ£o.

## 3.33.0

- Chefes 2.13.1 e Upar 0.32.1 passam a repor cada tipo de poÃƒÂ§ÃƒÂ£o abaixo de 200, com a compra habilitada. Chefes + MineraÃƒÂ§ÃƒÂ£o confere o estoque entre coletas. Uma leitura com estoque cheio nÃƒÂ£o adia a prÃƒÂ³xima compra por um minuto.
- Chocar ovos na Fox tambÃƒÂ©m funciona em MineraÃƒÂ§ÃƒÂ£o, Pescaria, SobrevivÃƒÂªncia e durante o farm de poÃƒÂ§ÃƒÂµes, respeitando o intervalo de cinco minutos.
- O conserto opcional com Osric aceita qualquer preÃƒÂ§o positivo legÃƒÂ­vel com durabilidade zero. Quem jÃƒÂ¡ ativou a opÃƒÂ§ÃƒÂ£o continua com ela ligada, mesmo se tinha um teto salvo. A reposiÃƒÂ§ÃƒÂ£o antecipada e o conserto podem gastar mais ouro. Pontos, builds, tiers e a reserva de cura T3+ permanecem iguais.
- Atualize o script no Tampermonkey e recarregue o jogo. Confira as opÃƒÂ§ÃƒÂµes de compra e ovos em FunÃƒÂ§ÃƒÂµes e o conserto no modo de mineraÃƒÂ§ÃƒÂ£o.

## 3.32.1

- A mineraÃƒÂ§ÃƒÂ£o volta a clicar no Osric depois da aproximaÃƒÂ§ÃƒÂ£o, alterna o alvo visual com a posiÃƒÂ§ÃƒÂ£o gravada e espera o comando Consertar carregar no painel do Ferreiro. Quando o preÃƒÂ§o ultrapassa o teto, informa os dois valores. O teto e a exigÃƒÂªncia de durabilidade zero permanecem iguais.
- Atualize o Bot Completo e recarregue o jogo. Em Chefes + MineraÃƒÂ§ÃƒÂ£o, a troca sÃƒÂ³ comeÃƒÂ§a e sÃƒÂ³ ÃƒÂ© confirmada se faltarem mais de 60 segundos para o prÃƒÂ³ximo favorito. Com horÃƒÂ¡rio desconhecido ou favorito vivo, o bot permanece no servidor. A pausa de 10 segundos antes do chefe continua igual.
- A regra de troca de servidor da MineraÃƒÂ§ÃƒÂ£o avulsa continua igual. Sem mudanÃƒÂ§as em builds, tiers, pontos ou limites de gastos de ouro.

## 3.32.0

- **Novo modo Chefes + Dungeon** (Modo e Rotina). Confere os chefes favoritos: se algum estiver vivo ou nascer em atÃƒÂ© 3 min, espera e entra, como em Chefes globais. Se nÃƒÂ£o, fecha a lista e faz uma Dungeon inteira (a escolhida em Modo, com rota gravada ou automÃƒÂ¡tico). Ao sair, confere os favoritos de novo e repete. Quando acabam as chaves, fica sÃƒÂ³ nos chefes globais atÃƒÂ© a virada do dia de BrasÃƒÂ­lia e entÃƒÂ£o volta a alternar. Erro para entrar na Dungeon pausa sÃƒÂ³ a parte da Dungeon por 30 min.
- A Dungeon nÃƒÂ£o ÃƒÂ© interrompida por um chefe que nasÃƒÂ§a no meio dela, para nÃƒÂ£o perder a chave. Favoritos sem horÃƒÂ¡rio conhecido nÃƒÂ£o impedem a Dungeon. A build do modo vale para as duas atividades (padrÃƒÂ£o Build 1). O farm de poÃƒÂ§ÃƒÂµes comum nÃƒÂ£o interrompe o ciclo; o farm automÃƒÂ¡tico por falta de ouro continua valendo.
- Chefes 2.13.0, Dungeons 1.7.0. Atualize o Bot Completo, recarregue, escolha **Modo Ã¢â€ â€™ Chefes + Dungeon**, selecione a Dungeon e aplique. Testado em simulaÃƒÂ§ÃƒÂ£o; ainda nÃƒÂ£o validado numa sessÃƒÂ£o real.

## 3.31.2

- **Modo automÃƒÂ¡tico de Dungeon pega o que estÃƒÂ¡ perto antes de ir longe.** Moedas, baÃƒÂºs e cÃƒÂ¢maras a atÃƒÂ© ~250 px de caminho sÃƒÂ£o coletados na hora. Antes, alavancas, quebrÃƒÂ¡veis e estÃƒÂ¡tuas tinham prioridade fixa, e o bot largava uma moeda ao lado para atravessar o mapa e voltar depois. A ordem obrigatÃƒÂ³ria das alavancas da sequÃƒÂªncia continua respeitada.
- Dungeons 1.6.2. Atualize o Bot Completo e recarregue.

## 3.31.1

- **Rota gravada nÃƒÂ£o abandona mais o trajeto quando o caminho estÃƒÂ¡ fechado.** Antes, sem caminho atÃƒÂ© o prÃƒÂ³ximo ponto (quebrÃƒÂ¡vel ou porta ainda fechados), o bot pulava pontos e, apÃƒÂ³s nove pulos, largava a rota de vez. Na Tumba isso aconteceu logo apÃƒÂ³s o primeiro minuto. Agora caminho fechado aciona o apoio do automÃƒÂ¡tico (atÃƒÂ© 20 s) e a rota ÃƒÂ© retomada no ponto mais prÃƒÂ³ximo. SÃƒÂ³ desiste depois de 3 travas no mesmo ponto.
- Dungeons 1.6.1. Atualize o Bot Completo e recarregue.

## 3.31.0

- **Rota gravada com apoio do automÃƒÂ¡tico.** A gravaÃƒÂ§ÃƒÂ£o guarda o trajeto, mas nÃƒÂ£o o ataque a quebrÃƒÂ¡veis, alavancas e estÃƒÂ¡tuas. Antes, o bot ficava parado diante do obstÃƒÂ¡culo por atÃƒÂ© 45 s e pulava o ponto. Agora, parado 5 s longe do prÃƒÂ³ximo ponto, ele passa a vez ao modo automÃƒÂ¡tico por atÃƒÂ© 20 s para resolver o obstÃƒÂ¡culo e depois retoma a rota no ponto mais prÃƒÂ³ximo. Se travar mais de 3 vezes no mesmo ponto, o automÃƒÂ¡tico termina a partida.
- Dungeons 1.6.0. Validado no jogo: na Tumba, a rota gravada parou no primeiro quebrÃƒÂ¡vel e o automÃƒÂ¡tico abriu a passagem. A retomada da rota apÃƒÂ³s o apoio foi testada em simulaÃƒÂ§ÃƒÂ£o. Atualize o Bot Completo e recarregue.

## 3.30.6

- **A gravaÃƒÂ§ÃƒÂ£o de Dungeon nÃƒÂ£o se perde mais ao trocar ou recarregar a aba.** Antes ela ficava sÃƒÂ³ na aba atual: fechar, reabrir ou abrir o jogo em outra aba apagava a partida gravada. Agora fica salva no navegador, e o modo de gravaÃƒÂ§ÃƒÂ£o continua ativo atÃƒÂ© vocÃƒÂª clicar em **Voltar ao bot**.
- **O modelo ÃƒÂ© salvo sozinho** ao sair da Dungeon depois que o HUD mostra 100%. A gravaÃƒÂ§ÃƒÂ£o para nesse momento, entÃƒÂ£o uma segunda entrada nÃƒÂ£o se mistura com a primeira. **Salvar como modelo da Dungeon** continua disponÃƒÂ­vel para salvar antes.
- **Mapear esta Dungeon** sempre comeÃƒÂ§a uma gravaÃƒÂ§ÃƒÂ£o nova. **Voltar ao bot** avisa se a gravaÃƒÂ§ÃƒÂ£o ainda nÃƒÂ£o virou modelo. Atualize o Bot Completo e recarregue.

## 3.30.5

- **Todas as Dungeons do jogo** aparecem em **Modo Ã¢â€ â€™ Dungeon**, lidas da lista do prÃƒÂ³prio jogo (Cripta, Galeria, Castelo, Fornalha, MarÃƒÂ©s, Tumba, Gruta, NecrÃƒÂ³pole, RaÃƒÂ­zes e Bosque). Cada uma mostra a situaÃƒÂ§ÃƒÂ£o: **rota gravada**, **automÃƒÂ¡tico** ou **sem rota Ã‚Â· mapeie**.
- Para mapear nÃƒÂ£o ÃƒÂ© preciso selecionar a Dungeon: o gravador identifica em qual vocÃƒÂª entrou e salva o modelo para ela. Escolher uma Dungeon sem rota e ligar o modo Dungeon nÃƒÂ£o troca mais para a Fornalha sem avisar: o bot para e pede o mapeamento.
- Dungeons 1.5.1. Atualize o Bot Completo e recarregue.

## 3.30.4

- Passo a passo de mapeamento no painel. Em **Modo Ã¢â€ â€™ Dungeon Ã¢â€ â€™ Como mapear**: clique em **Mapear esta Dungeon** fora da Dungeon, entre nela (a gravaÃƒÂ§ÃƒÂ£o comeÃƒÂ§a sozinha), faÃƒÂ§a a partida inteira atÃƒÂ© os 100% e o baÃƒÂº, saia e clique em **Salvar como modelo da Dungeon** e em **Voltar ao bot**. O painel de gravaÃƒÂ§ÃƒÂ£o mostra em que etapa vocÃƒÂª estÃƒÂ¡. Grave uma partida sÃƒÂ³ por modelo. Atualize o Bot Completo e recarregue.

## 3.30.3

- **Aprendizado de Dungeon** saiu do menu de Modo. A gravaÃƒÂ§ÃƒÂ£o fica em **Modo Ã¢â€ â€™ Dungeon Ã¢â€ â€™ Mapear esta Dungeon** (ou **Apagar e remapear**), que abre o mesmo gravador com a ajuda de poÃƒÂ§ÃƒÂµes, skills e AutomÃƒÂ¡tico. GravaÃƒÂ§ÃƒÂ£o de rotina continua no menu. Atualize o Bot Completo e recarregue.

## 3.30.2

- As opÃƒÂ§ÃƒÂµes de **Ajuda ao mapear** (PoÃƒÂ§ÃƒÂµes, Skills e buffs, AutomÃƒÂ¡tico) agora tambÃƒÂ©m aparecem em **Modo Ã¢â€ â€™ Dungeon**, logo abaixo dos botÃƒÂµes de modelo. Antes sÃƒÂ³ existiam dentro do painel do Aprendizado. Ãƒâ€° a mesma configuraÃƒÂ§ÃƒÂ£o nos dois lugares. Atualize o Bot Completo e recarregue.

## 3.30.1

- **Ajuda durante a gravaÃƒÂ§ÃƒÂ£o** no painel do Aprendizado de Dungeon, com trÃƒÂªs opÃƒÂ§ÃƒÂµes independentes, todas ligadas por padrÃƒÂ£o: **PoÃƒÂ§ÃƒÂµes (sobrevivÃƒÂªncia)**, **Skills e buffs com inimigo perto** e **AutomÃƒÂ¡tico do jogo nas lutas**. Usa os limites de poÃƒÂ§ÃƒÂ£o e as teclas de skills e buffs de Ajustes. VocÃƒÂª continua escolhendo o caminho. Os cliques do bot nÃƒÂ£o viram aÃƒÂ§ÃƒÂµes gravadas, mas o deslocamento feito pelo AutomÃƒÂ¡tico entra no trajeto. A ajuda segue ativa com a gravaÃƒÂ§ÃƒÂ£o pausada e sÃƒÂ³ desliga o AutomÃƒÂ¡tico que ela mesma ligou.
- Atualize o Bot Completo e recarregue. Sem mudanÃƒÂ§as em gastos, builds, tiers ou pontos.

## 3.30.0

- **Dungeon com rota gravada.** Em **Modo Ã¢â€ â€™ Dungeon Ã¢â€ â€™ Mapear esta Dungeon** (ou **Modo Ã¢â€ â€™ Aprendizado de Dungeon**), entre na Dungeon e faÃƒÂ§a uma partida completa manualmente. No painel do Aprendizado, clique em **Salvar como modelo da Dungeon** e depois em **Voltar ao bot**. A partir daÃƒÂ­ o modo Dungeon refaz o seu trajeto, aperta os mesmos botÃƒÂµes do HUD e repete os cliques no campo. Quando aparece monstro perto, luta como antes e depois retoma a rota. Se a rota travar ou terminar antes dos 100%, o modo automÃƒÂ¡tico assume o que faltar.
- **Dungeons novas**: uma Dungeon que o bot ainda nÃƒÂ£o sabia fazer passa a aparecer no seletor como **rota gravada** quando houver modelo dela.
- **Exportar e importar** em Modo Ã¢â€ â€™ Dungeon. Importa um modelo exportado por outro jogador ou o JSON bruto do Aprendizado. Arquivos fora do formato sÃƒÂ£o recusados.
- **Apagar e remapear** remove a rota gravada local e abre o Aprendizado para gravar de novo. **Seguir a rota gravada quando houver** pode ser desmarcado para voltar ao automÃƒÂ¡tico.
- **Modelos compartilhados**: arquivos colocados em `modelos-dg/` entram embutidos no script e aparecem para todos que atualizarem. Um modelo local tem prioridade sobre o embutido. Veja `modelos-dg/README.md`.
- Dungeons 1.5.0. A rota ÃƒÂ© simplificada sem se afastar mais de 28 px do trajeto gravado (Tumba real: 1.663 amostras em 781 pontos, 22 px de desvio mÃƒÂ¡ximo). A reproduÃƒÂ§ÃƒÂ£o foi testada com a gravaÃƒÂ§ÃƒÂ£o real da Tumba e em simulaÃƒÂ§ÃƒÂ£o; ainda nÃƒÂ£o foi observada numa partida completa no jogo. Sem gastos novos; cada partida usa uma chave, como antes. Atualize o Bot Completo e recarregue.

## 3.29.1

- **Chefes + Pescaria** sÃƒÂ³ volta a pescar no mesmo dia depois de juntar **200 minhocas** na CaÃƒÂ§ada (antes 20). Atualize o Bot Completo e recarregue o jogo. Sem outras mudanÃƒÂ§as.

## 3.29.0

- **Valtor anunciava itens pelo preÃƒÂ§o em DenÃƒÂ¡rio.** O formulÃƒÂ¡rio de venda abre em DenÃƒÂ¡rio e o bot lia a mÃƒÂ©dia antes de a troca para Ouro valer. Resultado: anÃƒÂºncios como Arco Veloz Ãƒâ€°pico por 94 de ouro (mÃƒÂ©dia 2.740) e TalismÃƒÂ£ Celeste por 158 (mÃƒÂ©dia 12.539). Agora o bot confere que Ouro estÃƒÂ¡ marcado e que a mÃƒÂ©dia foi atualizada antes de ler; se nÃƒÂ£o confirmar, pula o item. TambÃƒÂ©m nunca anuncia abaixo de 30% da tabela da categoria.
- **FunÃƒÂ§ÃƒÂµes Ã¢â€ â€™ Liberar banca sozinho** (ligada por padrÃƒÂ£o). Em cada rodada de vendas, antes de anunciar: cancela e reanuncia anÃƒÂºncios 30% ou mais abaixo da mÃƒÂ©dia do jogo (preÃƒÂ§o errado) e 5% ou mais acima (alguÃƒÂ©m vendeu mais barato); com a banca cheia, libera os parados hÃƒÂ¡ mais de **Ajustes Ã¢â€ â€™ Banca Ã‚Â· dias sem vender** (padrÃƒÂ£o 2), dos mais baratos para os mais caros; renova o que volta pelo Correio em menos de 24 h. No mÃƒÂ¡ximo **Banca Ã‚Â· cancelar por rodada** (padrÃƒÂ£o 3), nunca com a mochila 95% cheia e nunca o mesmo item duas vezes em 24 h.
- **Modos combinados** (Chefes + Upar, Chefes + MineraÃƒÂ§ÃƒÂ£o, Chefes + Pescaria) agora param a espera para vendas, ovos e reposiÃƒÂ§ÃƒÂ£o de poÃƒÂ§ÃƒÂµes, do mesmo jeito que param pelo chefe. Antes nada disso rodava e a mochila, a banca e o estoque de poÃƒÂ§ÃƒÂµes se esgotavam. Na Pescaria, espera a linha terminar para nÃƒÂ£o perder a isca.
- **Sem ouro para poÃƒÂ§ÃƒÂµes**: liga sozinho o farm de poÃƒÂ§ÃƒÂµes no mapa mais fÃƒÂ¡cil atÃƒÂ© 250 de cada tipo, mesmo com a funÃƒÂ§ÃƒÂ£o Farmar poÃƒÂ§ÃƒÂµes desligada e nos modos combinados. Os chefes ficam pausados durante o farm e voltam ao terminar. Aviso no ntfy.
- **PoÃƒÂ§ÃƒÂµes nos chefes T3+**: a antecipaÃƒÂ§ÃƒÂ£o de **Vida T3+** (padrÃƒÂ£o 85%) passa a valer para todos os chefes globais T3 ou acima (Vulkaris, Lichmor, Sangrael, Cristalith, Asurak, Abyssor, Muralthor e os T4), nÃƒÂ£o sÃƒÂ³ Lichmor e Vulkaris. Nessas arenas a vida pode beber a cada 50 ms em vez de 100 ms. O jogo nÃƒÂ£o tem recarga de poÃƒÂ§ÃƒÂ£o fora do PvP. Consumo maior nessas lutas; a reserva de 50 poÃƒÂ§ÃƒÂµes continua.
- **Chefes + Pescaria** volta a pescar no mesmo dia quando junta 20 minhocas na CaÃƒÂ§ada, sem repetir o aviso de fim do dia. Limite diÃƒÂ¡rio e pesqueiros esgotados continuam encerrando o dia.
- Chefes 2.13.0 e Upar 0.32.0. Gastos: ouro em poÃƒÂ§ÃƒÂµes (jÃƒÂ¡ existia), possÃƒÂ­veis taxas de anÃƒÂºncio ao reanunciar no Valtor. Sem mudanÃƒÂ§as em builds, tiers ou pontos. Atualize o Bot Completo, recarregue o jogo e religue **Anunciar no Valtor** em FunÃƒÂ§ÃƒÂµes se tiver desligado.
- ValidaÃƒÂ§ÃƒÂ£o: 274 testes JavaScript e todos os `test-*.js` passaram. Leitura da banca conferida no jogo; o ciclo completo de cancelar e reanunciar ainda nÃƒÂ£o foi observado em partida.

## 3.28.6

- **Chefes + Pescaria parou de recarregar o jogo ÃƒÂ  toa.** Durante a pesca, o painel continuava mostrando "abrindo a lista de chefes". O detector de travamento entendia isso como 2 min parado, tentava destravar e, na terceira vez em 10 min, recarregava a pÃƒÂ¡gina no meio da pesca (aviso "ARC: recarregando o jogo Ã‚Â· travou 3 vezes em 10 min"). Agora a pesca mostra a fase atual (lanÃƒÂ§ando, aguardando mordida, fisgando, puxando), e Pescaria, Aguardando favorito, Favorito nasceu e Somente World Boss contam como estados normais. Uma lista de chefes realmente presa continua sendo detectada.
- Chefes 2.12.1. Sem mudanÃƒÂ§as em builds, tiers, pontos, gastos de ouro ou iscas. Atualize o Bot Completo e recarregue o jogo.

## 3.28.5

- **O painel nÃƒÂ£o depende mais da aba CAPTCHA para abrir.** Antes, se o Observador demorasse mais de 10 s ou falhasse, Modo, Rotina, comandos pelo celular e Chat nÃƒÂ£o eram montados. Agora o painel espera atÃƒÂ© 60 s e a aba CAPTCHA entra quando ficar pronta.
- **Nova opÃƒÂ§ÃƒÂ£o Ajustes Ã¢â€ â€™ Recarregar sozinho se parar** (ligada por padrÃƒÂ£o). Com o bot ligado e sem nenhuma mudanÃƒÂ§a no painel por 15 min, recarrega a pÃƒÂ¡gina uma vez e o bot volta ligado. NÃƒÂ£o age com CAPTCHA na tela, em luta, dungeon, sorteio ou esperas por chefe. No mÃƒÂ¡ximo uma recarga a cada 30 min e trÃƒÂªs a cada 6 h; depois sÃƒÂ³ avisa no ntfy. Desligue em Ajustes se preferir controlar manualmente.
- **Agenda da Rotina**: uma falha ao trocar de atividade (ex.: dungeon ainda nÃƒÂ£o carregada) passa a aparecer no log em vez de interromper a agenda em silÃƒÂªncio.
- **Grupo**: marcas de ordens `@vem`/`@f5` com mais de um dia sÃƒÂ£o apagadas ao carregar, e uma marca corrompida nÃƒÂ£o gera mais erro a cada 500 ms.
- Testes desatualizados ajustados ao comportamento atual (13 funÃƒÂ§ÃƒÂµes no seletor, Pontos visÃƒÂ­vel em Chefes + Upar, `/f5` e `/vem` no Grupo e `/reload` local). ValidaÃƒÂ§ÃƒÂ£o: **263 de 263 testes JavaScript** e todos os `test-*.js` passaram; build reproduzÃƒÂ­vel conferido.
- Sem mudanÃƒÂ§as em builds, tiers, distribuiÃƒÂ§ÃƒÂ£o de pontos, gastos de ouro ou no solver. Atualize o Bot Completo e recarregue.

## 3.28.4

- **Lichmor e Vulkaris** ganham um limite prÃƒÂ³prio de vida de 85% nos quatro modos de chefes globais e na Rotina. Ajuste em **Ajustes Ã¢â€ â€™ PoÃƒÂ§ÃƒÂµes Ã¢â€ â€™ Vida T3**. Zero desativa a antecipaÃƒÂ§ÃƒÂ£o. O ajuste nunca reduz um limite normal mais alto.
- **Economia**. Com 50 poÃƒÂ§ÃƒÂµes de vida ou menos, estoque desconhecido ou fora dessas arenas, vale o limite normal. T1, T2, outros chefes, mana, resistÃƒÂªncia, recargas e regras de compra permanecem iguais. O consumo extra nas duas arenas pode aumentar o custo de reposiÃƒÂ§ÃƒÂ£o. Sem mudanÃƒÂ§as em builds ou pontos.
- Atualize o Bot Completo e recarregue o jogo. O ajuste jÃƒÂ¡ vem configurado.

## 3.28.3

- **World Boss + Pescaria** agora aparece como **Chefes + Pescaria** no painel e na Rotina. As configuraÃƒÂ§ÃƒÂµes salvas, a prioridade dos favoritos e os avisos ntfy continuam iguais.
- Atualize o Bot Completo e recarregue o jogo. NÃƒÂ£o ÃƒÂ© preciso selecionar o modo novamente.

## 3.28.2

- Corrigida a primeira leitura de um membro em sala desconhecida, como uma arena. A revisÃƒÂ£o do grupo continua para os demais jogadores e reconhece o retorno ao campo. Vale em Upar, Chefes + Upar e nas atividades equivalentes da Rotina.
- Atualize o Completo e recarregue. Sem mudanÃƒÂ§as no painel, nos presets, nos tiers ou nos gastos de pontos e ouro.

## 3.28.1

- **Chefes + Upar** herda o preset de pontos salvo no Upar quando as builds coincidem. Vale para as duas atividades na Rotina. O controle Pontos fica visÃƒÂ­vel nos dois modos. Manual interrompe os gastos nos dois. Builds divergentes suspendem a distribuiÃƒÂ§ÃƒÂ£o no misto sem apagar o plano.
- **AtenÃƒÂ§ÃƒÂ£o ao atualizar**. Um plano jÃƒÂ¡ ativo passa a gastar pontos e, em maestrias, ouro no campo entre chefes. SÃƒÂ³ Farm com atributos da Build 1 altera INT e VIT compartilhadas. Os planos e custos dos tiers 1 a 3 foram preservados. A entrada em chefe interrompe novas compras. Os outros modos nÃƒÂ£o ganharam autorizaÃƒÂ§ÃƒÂ£o para distribuir.
- **Painel** com abas ilustradas e botÃƒÂ£o flutuante de 46 px. Verde com Ã¢â€“Â¶ indica ligado e ÃƒÂ¢mbar com Ã¢â€¦Â¡ indica pausa. Clique para abrir, arraste para mover. Ajustes permite escolher a opacidade de 25% a 100% (padrÃƒÂ£o 85%). A posiÃƒÂ§ÃƒÂ£o do botÃƒÂ£o ÃƒÂ© independente da posiÃƒÂ§ÃƒÂ£o do painel.
- Atualize apenas o Bot Completo e recarregue. Para evitar gastos automÃƒÂ¡ticos, pause antes da atualizaÃƒÂ§ÃƒÂ£o e escolha Manual em Pontos.

## 3.28.0

- **World Boss + Pescaria** chega ÃƒÂ  aba Modo e ÃƒÂ  Rotina. O bot verifica os favoritos antes de pescar, interrompe a pesca 10 segundos antes de um nascimento previsto ou ao receber o aviso de nascimento de um favorito e sÃƒÂ³ volta apÃƒÂ³s conferir a lista novamente. A build do modo vale para as duas atividades, com Build 1 por padrÃƒÂ£o.
- **Pescaria e modo combinado** usam lotes menores quando restam poucas iscas. O modo combinado mantÃƒÂ©m os chefes ativos ao esgotar as minhocas, atingir o limite ou acabar os pesqueiros. Mochila cheia, bloqueio ou 90 segundos sem progresso suspendem a pesca sem anunciar uma conclusÃƒÂ£o.
- **ntfy** avisa no primeiro lanÃƒÂ§amento e no encerramento por personagem e dia de BrasÃƒÂ­lia. Pausas para chefes nÃƒÂ£o repetem os avisos. Use o tÃƒÂ³pico existente e habilite Avisos no celular.
- Atualize o Completo e recarregue. Em FunÃƒÂ§ÃƒÂµes, habilite a entrada nos favoritos. NÃƒÂ£o hÃƒÂ¡ compra de iscas, redistribuiÃƒÂ§ÃƒÂ£o de pontos ou mudanÃƒÂ§a de tier.

## 3.27.0

- Em **FunÃƒÂ§ÃƒÂµes Ã¢â€ â€™ Manter a CaÃƒÂ§ada ligada**, a preferÃƒÂªncia passa a valer durante a MineraÃƒÂ§ÃƒÂ£o, Chefes + MineraÃƒÂ§ÃƒÂ£o e a coleta no Upar, inclusive na Rotina. O bot inicia as ondas e tenta retomÃƒÂ¡-las apÃƒÂ³s uma queda quando a opÃƒÂ§ÃƒÂ£o estÃƒÂ¡ ligada. Upar deixa de reativar a preferÃƒÂªncia desligada. Dungeon e Pescaria continuam interrompendo as ondas.
- Atualize o Bot Completo e recarregue o jogo. MineraÃƒÂ§ÃƒÂ£o e Chefes + MineraÃƒÂ§ÃƒÂ£o escolhem setores ainda nÃƒÂ£o examinados entre 20,22 e 185,116 conforme a posiÃƒÂ§ÃƒÂ£o e a tela, sem seguir cliques gravados. A troca de servidor ao final vem ligada para personagens solo. Desmarque em Modo para permanecer no servidor atual.
- O retorno ao Osric em 20,12 ocorre sÃƒÂ³ apÃƒÂ³s a quebra. Mesmo com 1 de durabilidade restante ÃƒÂ© possÃƒÂ­vel continuar minerando. Inclui leitura visual de jazidas de nÃƒÂ­veis 3 a 5. O conserto opcional, antes restrito a Chefes + MineraÃƒÂ§ÃƒÂ£o, usa a mesma preferÃƒÂªncia nos dois modos. Confira o limite por pagamento. NÃƒÂ£o hÃƒÂ¡ mudanÃƒÂ§a no teto, builds, tiers ou pontos.
- Os extremos da regiÃƒÂ£o vieram de uma gravaÃƒÂ§ÃƒÂ£o manual. A coleta, o retorno e a troca de servidor foram simulados, ainda sem validaÃƒÂ§ÃƒÂ£o automÃƒÂ¡tica no jogo.

## 3.26.0

- Atualize o Bot Completo e recarregue a aba. Em **Modo Ã¢â€ â€™ GravaÃƒÂ§ÃƒÂ£o de rotina**, aplique o modo para gravar uma demonstraÃƒÂ§ÃƒÂ£o manual com as automaÃƒÂ§ÃƒÂµes pausadas. Use **Marcar etapa** para notas opcionais e **Finalizar e baixar JSON** antes de fechar a aba.
- A gravaÃƒÂ§ÃƒÂ£o local inclui trajeto, cliques, menus reconhecidos, Esc e setas. Pode ser pausada e retomada na mesma aba. O aprendizado de Dungeon mantÃƒÂ©m seus dados separados. Sem mudanÃƒÂ§as em builds, tiers, pontos ou gastos de ouro.

## 3.25.0

- Atualize o Bot Completo e recarregue. Em Chefes + MineraÃƒÂ§ÃƒÂ£o, o conserto com Osric ÃƒÂ© opcional e vem desligado. Se ativado, procura o Ferreiro com atÃƒÂ© 5% de durabilidade e permite gastos repetidos de atÃƒÂ© 3.200 de ouro por conserto por padrÃƒÂ£o. O teto ÃƒÂ© configurÃƒÂ¡vel.
- Verifica a recuperaÃƒÂ§ÃƒÂ£o da ferramenta antes de voltar ÃƒÂ  coleta e mantÃƒÂ©m a prioridade dos chefes. Sem mudanÃƒÂ§as em builds, tiers, distribuiÃƒÂ§ÃƒÂ£o de pontos ou mineraÃƒÂ§ÃƒÂ£o avulsa. Testado com simulaÃƒÂ§ÃƒÂµes e captura do jogo, ainda sem validaÃƒÂ§ÃƒÂ£o em partida.

## DocumentaÃƒÂ§ÃƒÂ£o sem alteraÃƒÂ§ÃƒÂ£o de versÃƒÂ£o

- **OCR no Windows** Ã¢â‚¬â€ [Como verificar a tarefa ARC-OCR apÃƒÂ³s o login](README.md#ocr-encerrado-apÃƒÂ³s-o-login). Documentado o ajuste local para executar a tarefa sem console usando `pythonw.exe` quando houver interrupÃƒÂ§ÃƒÂ£o com `0xC000013A`. O instalador ainda registra `python.exe`. Cada PC afetado precisa conferir a aÃƒÂ§ÃƒÂ£o no Agendador. Nenhuma mudanÃƒÂ§a no userscript, no leitor OCR ou no Linux.

## 3.24.1

- O Bot Completo verifica o OCR local a cada 10 segundos. Se o serviÃƒÂ§o voltar ou a sessÃƒÂ£o estiver encerrada com o bot ligado, ele inicia uma sessÃƒÂ£o automÃƒÂ¡tica sem precisar desligar e ligar o bot.
- A verificaÃƒÂ§ÃƒÂ£o preserva sessÃƒÂµes ativas e pausadas, respeita o botÃƒÂ£o Desligado e nÃƒÂ£o inicia em SobrevivÃƒÂªncia. O serviÃƒÂ§o do Windows continua separado.
- Atualize o Completo no Tampermonkey e recarregue o jogo. Sem mudanÃƒÂ§as em builds, tiers, pontos ou gastos de ouro.

## 3.24.0

- Atualize somente o Completo, recarregue e ligue Chefes + MineraÃƒÂ§ÃƒÂ£o. A agenda em memÃƒÂ³ria registra os prazos absolutos exibidos pelo jogo para cada favorito e interrompe a coleta **dez segundos antes do prÃƒÂ³ximo**. MantÃƒÂ©m a lista aberta na espera final e relembra os horÃƒÂ¡rios apÃƒÂ³s luta/sorteio. PrÃƒÂ³ximo favorito e horÃƒÂ¡rio aparecem no painel/log. Chefes 2.12.0 mantÃƒÂ©m o controlador ativo sem abrir janelas a cada segundo e aguarda a lista ainda carregando sem reabri-la.
- Avisos nativos de nascimento de favoritos antecipam a consulta, inclusive de eventos aleatÃƒÂ³rios. MudanÃƒÂ§as nos favoritos, relÃƒÂ³gio voltando e retorno apÃƒÂ³s longa interrupÃƒÂ§ÃƒÂ£o invalidam os horÃƒÂ¡rios. Dados ausentes/vencidos usam reconsulta em atÃƒÂ© um minuto; carregamento e chefe vivo sem entrada disponÃƒÂ­vel usam 15 segundos. NÃƒÂ£o confunde o prazo de desaparecimento de um chefe vivo com seu prÃƒÂ³ximo nascimento.
- Corrige abertura de Menu/ProfissÃƒÂµes: seleciona o botÃƒÂ£o visÃƒÂ­vel correto em vez do contÃƒÂªiner `.rtp-menu`, com alternativa pela aÃƒÂ§ÃƒÂ£o nativa de abrir ProfissÃƒÂµes. Reconhece `#profBox` durante Carregando, sem repetir a abertura, e volta a MineraÃƒÂ§ÃƒÂ£o/InÃƒÂ­cio quando necessÃƒÂ¡rio. DÃƒÂ¡ tempo para os dados de XP/durabilidade chegarem e inclui o diagnÃƒÂ³stico da abertura no erro final.
- Reconhece Minas Profundas pelo mapa ativo e mantÃƒÂ©m a coleta no local sem pedir outra viagem. Fora das Minas, usa o botÃƒÂ£o nativo de viagem apÃƒÂ³s conferir a ferramenta. Reconhece o texto atual de picareta quebrada mesmo sem contador de durabilidade.
- MantÃƒÂ©m a perseguiÃƒÂ§ÃƒÂ£o opcional da 3.23.0, builds, tiers, skills/buffs, pontos e gastos de ouro. Compra inicial de picareta continua opcional, desligada por padrÃƒÂ£o, por 5.000 de ouro. Solver Python sem alteraÃƒÂ§ÃƒÂµes. ValidaÃƒÂ§ÃƒÂ£o por simulaÃƒÂ§ÃƒÂ£o, sem sessÃƒÂ£o real no jogo nesta entrega.
- ValidaÃƒÂ§ÃƒÂ£o: **244 de 247 testes JavaScript passaram**, com as mesmas trÃƒÂªs falhas antigas de comandos remotos `/f5`/`/reload`. Testes novos usam os seletores atuais do painel e cobrem abertura nativa/fallback, Carregando por cinco segundos, jÃƒÂ¡ nas Minas sem viagem, troca para InÃƒÂ­cio, agenda longa sem abrir janelas, interrupÃƒÂ§ÃƒÂ£o dez segundos antes, evento aleatÃƒÂ³rio, favoritos alterados e controlador parado. Sintaxe e build reproduzÃƒÂ­vel conferidos.

## 3.23.0

- Atualize somente o Completo e recarregue. Nova opÃƒÂ§ÃƒÂ£o **FunÃƒÂ§ÃƒÂµes Ã¢â€ â€™ Aproximar e perseguir chefes**, desligada por padrÃƒÂ£o, com preferÃƒÂªncia salva e alteraÃƒÂ§ÃƒÂ£o imediata. Aproxima da posiÃƒÂ§ÃƒÂ£o atual do chefe e acompanha novos deslocamentos em Chefes globais, Chefes de mapa, Upar, Chefes + Upar e Chefes + MineraÃƒÂ§ÃƒÂ£o, inclusive pela Rotina. NÃƒÂ£o persegue mobs comuns nem muda a navegaÃƒÂ§ÃƒÂ£o de Dungeon.
- Chefes 2.11.0 e Upar 0.31.1 nÃƒÂ£o religam o AutomÃƒÂ¡tico enquanto o novo motor estÃƒÂ¡ aproximando. Ao chegar perto, libera o combate normal. Pausa, morte, sorteio, alvo indisponÃƒÂ­vel e troca de iframe encerram a rota prÃƒÂ³pria; apÃƒÂ³s cinco segundos sem avanÃƒÂ§o, retoma o combate e espera cinco segundos para tentar outra aproximaÃƒÂ§ÃƒÂ£o. Usa o caminho nativo do jogo; a coleta do baÃƒÂº mantÃƒÂ©m seu fluxo anterior.
- Corrige o loop de Chefes + MineraÃƒÂ§ÃƒÂ£o que podia reabrir a lista a cada segundo e interromper Menu Ã¢â€ â€™ ProfissÃƒÂµes antes de viajar ÃƒÂ s Minas. Fecha pelo controle do contÃƒÂªiner de Favoritos, reserva cinco segundos para a coleta apÃƒÂ³s cada consulta sem favorito e suspende cliques de mineraÃƒÂ§ÃƒÂ£o durante as consultas. AutorizaÃƒÂ§ÃƒÂ£o sem renovaÃƒÂ§ÃƒÂ£o expira em atÃƒÂ© oito segundos; falha de fechamento fica explÃƒÂ­cita no painel/log.
- O novo teste com janelas que se substituem e carregam em etapas falhou na versÃƒÂ£o anterior por nÃƒÂ£o concluir a viagem; com a correÃƒÂ§ÃƒÂ£o chega ÃƒÂ s Minas, inicia a coleta e entra no favorito na consulta seguinte. Testes tambÃƒÂ©m cobrem controle de fechamento fora da janela de combate, preferÃƒÂªncia no menu, movimento do chefe, escala, distÃƒÂ¢ncia, pausa, morte, sorteio, iframe substituÃƒÂ­do, travamento e convivÃƒÂªncia com o AutomÃƒÂ¡tico. Sem sessÃƒÂ£o real no jogo nesta entrega.
- Preserva padrÃƒÂµes de skills/buffs, builds e tiers, distribuiÃƒÂ§ÃƒÂ£o de pontos e gastos de ouro. No modo misto, a compra inicial de picareta continua opcional, desligada por padrÃƒÂ£o, por 5.000 de ouro. Solver Python sem alteraÃƒÂ§ÃƒÂµes.
- ValidaÃƒÂ§ÃƒÂ£o: build reproduzÃƒÂ­vel e sintaxe conferidos; **229 de 232 testes JavaScript passaram**. Permanecem as mesmas trÃƒÂªs falhas antigas dos comandos remotos `/f5`/`/reload`, sem alteraÃƒÂ§ÃƒÂ£o nesta entrega.

## 3.22.0

- Novo **Chefes + MineraÃƒÂ§ÃƒÂ£o**: atualize o Completo, recarregue, escolha o modo e aplique. Usa os favoritos globais existentes; na espera, compartilha o motor de MineraÃƒÂ§ÃƒÂ£o no primeiro andar das Minas Profundas. Chefes 2.10.0 interrompe a rota antes de entrar e durante luta/sorteio; o coletor sÃƒÂ³ age com autorizaÃƒÂ§ÃƒÂ£o recente da busca dos favoritos e relÃƒÂª a profissÃƒÂ£o apÃƒÂ³s cada interrupÃƒÂ§ÃƒÂ£o.
- Problemas de ferramenta, lotaÃƒÂ§ÃƒÂ£o, limite horÃƒÂ¡rio ou coleta suspendem somente a mineraÃƒÂ§ÃƒÂ£o, mantendo os chefes ativos. O painel/log informa o motivo. Corrija e pause/ligue para tentar novamente. O modo separado MineraÃƒÂ§ÃƒÂ£o mantÃƒÂ©m sua parada completa nesses casos. A CaÃƒÂ§ada nÃƒÂ£o religa no modo misto.
- Corrige jazidas detectadas por imagem sem horÃƒÂ¡rio de leitura: agora sÃƒÂ£o reconhecidas como recentes e podem interromper uma busca em movimento. Impede usar um rÃƒÂ³tulo de canvas substituÃƒÂ­do para clicar no mapa seguinte, mesmo com dimensÃƒÂµes iguais.
- Build prÃƒÂ³pria com padrÃƒÂ£o **1** nas duas atividades; as escolhas antigas de outras builds sÃƒÂ£o preservadas. Sem distribuiÃƒÂ§ÃƒÂ£o de pontos, compra de maestrias ou farm de poÃƒÂ§ÃƒÂµes na espera. Compra inicial de Picareta de Ferro continua desligada por padrÃƒÂ£o; quando autorizada, pode gastar **5.000 de ouro**, sem repetir a solicitaÃƒÂ§ÃƒÂ£o na mesma sessÃƒÂ£o. Tiers, requisitos de nÃƒÂ­vel e solver Python permanecem iguais.
- Testes simulam favoritos, cancelamento da coleta, luta/sorteio, retorno ÃƒÂ s Minas, pausa, lotaÃƒÂ§ÃƒÂ£o, picareta, limite horÃƒÂ¡rio, configuraÃƒÂ§ÃƒÂ£o/agenda, autorizaÃƒÂ§ÃƒÂ£o expirada, leitura visual durante deslocamento e troca de canvas. Nenhuma sessÃƒÂ£o real no jogo foi executada nesta entrega.
- Build reproduzÃƒÂ­vel e sintaxe do Completo conferidos. **215 de 218 testes JavaScript passaram**; as trÃƒÂªs falhas de comandos remotos `/f5`/`/reload` tambÃƒÂ©m foram reproduzidas na main anterior. Os 12 cenÃƒÂ¡rios do novo teste de Chefes + MineraÃƒÂ§ÃƒÂ£o passaram.

## 3.21.1

- O padrÃƒÂ£o de combate passa a ser **buffs: X** e **habilidades: 4,5,6,7,Q,E,Z**, compartilhado pelos modos do Completo. Inclui Chefes 2.9.14 e Dungeon 1.4.3, com os mesmos padrÃƒÂµes nos scripts separados.
- Atualize o Completo e recarregue. ConfiguraÃƒÂ§ÃƒÂµes salvas sÃƒÂ£o preservadas: para aplicar tambÃƒÂ©m num perfil jÃƒÂ¡ configurado, ajuste as duas listas em **Ajustes**. Novas configuraÃƒÂ§ÃƒÂµes recebem o padrÃƒÂ£o automaticamente.
- Sem alteraÃƒÂ§ÃƒÂ£o na seleÃƒÂ§ÃƒÂ£o de builds, tiers, distribuiÃƒÂ§ÃƒÂ£o de pontos ou gastos de ouro. O solver Python nÃƒÂ£o precisa ser atualizado.
- Build reproduzÃƒÂ­vel e sintaxe dos scripts conferidos. Dos 101 testes JavaScript executados, 98 passaram; as mesmas trÃƒÂªs falhas de comandos `/f5`/`/reload` foram reproduzidas na main anterior. Sem teste ao vivo nesta alteraÃƒÂ§ÃƒÂ£o.

## 3.21.0

- Atualize o Completo e recarregue. Inclui as correÃƒÂ§ÃƒÂµes de servidor do `@vem` da 3.20.1 e as cartas de chefe da 3.20.2. O **spot atual salvo** em Ajustes agora tambÃƒÂ©m ÃƒÂ© usado por **Upar e Chefes + Upar** quando o personagem estÃƒÂ¡ no mesmo mapa: o bot vai ÃƒÂ s coordenadas salvas e permanece farmando ali.
- Nesse mapa, o ponto salvo tem prioridade sobre densidade, disputa, baixo XP e ausÃƒÂªncia da lista recente de jogadores. Salvar outra coordenada atualiza o destino. Nos demais mapas, ao apagar o spot ou com coordenadas invÃƒÂ¡lidas, a escolha automÃƒÂ¡tica continua normalmente; o bot nÃƒÂ£o viaja atÃƒÂ© o mapa salvo apenas por causa dessa regra.
- O diagnÃƒÂ³stico e o painel identificam **spot salvo**. O farm de poÃƒÂ§ÃƒÂµes mantÃƒÂ©m o comportamento existente. O teste `test-spot-salvo.js` executa a funÃƒÂ§ÃƒÂ£o real de navegaÃƒÂ§ÃƒÂ£o de spot e cobre permanÃƒÂªncia, disputa, falta de dados, mudanÃƒÂ§a de mapa e retomada automÃƒÂ¡tica.

## 3.20.2

- Atualize o Completo e recarregue. Inclui o motor de Chefes 2.9.13. Em **Usar buffs e habilidades**, o bot tambÃƒÂ©m usa as cartas de chefe equipadas no GrimÃƒÂ³rio, nas vagas de teclas padrÃƒÂ£o `0`, `-` e `=`.
- Em Upar, Chefes + Upar, chefes de mapa e globais, verifica as cartas na rotina de combate. Alterna as vagas prontas quando termina a invocaÃƒÂ§ÃƒÂ£o anterior. Ignora vagas vazias, desativadas ou em recarga, com intervalo mÃƒÂ­nimo de trÃƒÂªs segundos entre tentativas. NÃƒÂ£o equipa cartas nem muda as teclas.
- Testes simulados cobrem as trÃƒÂªs vagas, bloqueios, rotaÃƒÂ§ÃƒÂ£o e continuidade das habilidades. Na verificaÃƒÂ§ÃƒÂ£o ao vivo as vagas estavam vazias.

## 3.20.1

- Atualize o Completo em cada cliente, principalmente nos que ficaram em outro servidor, recarregue e envie uma nova ordem. O mÃƒÂ³dulo Upar 0.30.1 estÃƒÂ¡ incluÃƒÂ­do.
- `/vem` pelo ntfy e `@vem` no Grupo aceitam o servidor do lÃƒÂ­der por nome ou nÃƒÂºmero. A convocaÃƒÂ§ÃƒÂ£o pode iniciar a troca antes de conhecer o mapa. O bot confere lÃƒÂ­der, grupo e servidor novamente antes de confirmar, registra a tentativa e procura o campo acessÃƒÂ­vel apÃƒÂ³s o reencontro.
- Se o jogo desfizer a PT, o cliente aguarda atÃƒÂ© cinco minutos por convite do mesmo lÃƒÂ­der no servidor de destino. NÃƒÂ£o envia convites automaticamente.
- Testes simulados cobrem Gama Ã¢â€ â€™ Ãƒâ€mega com e sem mapa, servidor numÃƒÂ©rico, lÃƒÂ­der offline e mudanÃƒÂ§a de destino durante a seleÃƒÂ§ÃƒÂ£o. A transferÃƒÂªncia real entre clientes ainda precisa de validaÃƒÂ§ÃƒÂ£o.

## 3.20.0

- Atualize o Completo somente apÃƒÂ³s validar e recarregue. Inclui `@vem`, `@f5`, `/reload` e o Farm sem ouro da 3.19.0. Na PT fixa, **somente o lÃƒÂ­der** convoca o grupo automaticamente quando um ou mais integrantes fixos online permanecem **15 segundos** marcados em outro campo de Up, inclusive quando esse estado estiver incorreto e o jogador estiver visÃƒÂ­vel por perto.
- A convocaÃƒÂ§ÃƒÂ£o sÃƒÂ³ ocorre com o lÃƒÂ­der no mapa comum/fixo e usa o botÃƒÂ£o nativo **Convocar o grupo**. Se o estado corrigir antes do prazo, nenhuma aÃƒÂ§ÃƒÂ£o ÃƒÂ© feita. Offline, CaÃƒÂ§ada, outro servidor, arena, terceiros fora dos quatro nicks e Hitmaker nÃƒÂ£o disparam a regra.
- HÃƒÂ¡ no mÃƒÂ¡ximo uma tentativa automÃƒÂ¡tica por minuto, alÃƒÂ©m do cooldown nativo do jogo. O objetivo ÃƒÂ© ressincronizar a PT sem convocaÃƒÂ§ÃƒÂ£o em rajada. Testes cobrem divergÃƒÂªncia estÃƒÂ¡vel, correÃƒÂ§ÃƒÂ£o antes do prazo, lideranÃƒÂ§a, arena, CaÃƒÂ§ada, servidor, terceiros e cooldown; nenhuma convocaÃƒÂ§ÃƒÂ£o real ÃƒÂ© enviada pela suÃƒÂ­te. No jogo, todos no mesmo mapa geraram zero chamadas em 20 segundos. A main 3.19.0 jÃƒÂ¡ apresentava trÃƒÂªs falhas antigas de teste sobre `/f5`/`/reload`; nÃƒÂ£o foram alteradas nesta entrega.

## 3.19.0

- Atualize o Bot Completo em cada navegador e recarregue o jogo. O mÃƒÂ³dulo Upar 0.29.1 jÃƒÂ¡ estÃƒÂ¡ incluÃƒÂ­do.
- Qualquer membro do Grupo pode enviar `@vem` para ligar Upar e seguir o lÃƒÂ­der, mesmo com o bot desligado. Desativa a agenda e prioriza o lÃƒÂ­der sobre mapa fixo, PT fixa e a preferÃƒÂªncia de troca automÃƒÂ¡tica de servidor. MantÃƒÂ©m os requisitos do jogo. `/follow off` encerra o acompanhamento.
- `@f5` recarrega os clientes do grupo. Ignora histÃƒÂ³rico e repetiÃƒÂ§ÃƒÂµes em dez segundos. Use apenas em grupos de confianÃƒÂ§a.
- **MudanÃƒÂ§a no ntfy** Ã¢â‚¬â€ `/vem` e `/f5` enviam as ordens ao Grupo. Para F5 individual use `/reload` ou o novo botÃƒÂ£o **F5 local**. BotÃƒÂµes F5 de notificaÃƒÂ§ÃƒÂµes antigas podem enviar a ordem coletiva.
- Upar, Build 1, Farm INT Ã¢â€ â€™ VIT, T1Ã¢â‚¬â€œT3 de todas as classes. Quando o jogo indica ouro insuficiente, reserva os pontos das compras pendentes anteriores e adianta apenas habilidades do preset com custo zero em ouro confirmado. Na prÃƒÂ³xima verificaÃƒÂ§ÃƒÂ£o retoma a primeira prioridade pendente. MantÃƒÂ©m o gasto normal de ouro quando disponÃƒÂ­vel.

## 3.18.0

- Atualize o Completo e recarregue. Na PT fixa formada, **somente o lÃƒÂ­der** publica/atualiza o anÃƒÂºncio nativo enquanto houver vaga. O objetivo acompanha o mapa comum ou o mapa fixo configurado e o recado ÃƒÂ© **PT fixa**. Vale no Upar e no Chefes + Upar com o motor compartilhado da 3.17.0.
- A renovaÃƒÂ§ÃƒÂ£o respeita o limite nativo de **uma publicaÃƒÂ§ÃƒÂ£o/atualizaÃƒÂ§ÃƒÂ£o a cada 10 minutos**. PT 6/6, perda da lideranÃƒÂ§a, bot pausado, outro modo, Hitmaker ou party sem outro integrante fixo nÃƒÂ£o anunciam. Se o quadro jÃƒÂ¡ estiver aberto manualmente ou o botÃƒÂ£o estiver em recarga, o bot aguarda.
- O bot usa o controle Publicar/Atualizar do jogo, sem `sendChat` e sem chamada direta ao endpoint. O prÃƒÂ³prio servidor pode divulgar o anÃƒÂºncio no chat Geral conforme a regra nativa.
- Testes simulam publicaÃƒÂ§ÃƒÂ£o, renovaÃƒÂ§ÃƒÂ£o apÃƒÂ³s dez minutos, prevenÃƒÂ§ÃƒÂ£o de duplicidade, PT cheia, lideranÃƒÂ§a, pausa, Hitmaker e recarga. Na instalaÃƒÂ§ÃƒÂ£o real antes da integraÃƒÂ§ÃƒÂ£o da 3.17.0, com Caio lÃƒÂ­der e vaga, o anÃƒÂºncio ficou com recado **PT fixa**, objetivo Picos Gelados e recarga de 9 minutos; nÃƒÂ£o houve repetiÃƒÂ§ÃƒÂ£o em rajada.

## 3.17.0

- Atualize o Bot Completo pela main, recarregue e escolha **Modo Ã¢â€ â€™ Upar ou Chefes + Upar Ã¢â€ â€™ Mapa de caÃƒÂ§a**. Cada modo guarda **AutomÃƒÂ¡tico** ou **Mapa fixo** e seu prÃƒÂ³prio destino. AutomÃƒÂ¡tico mantÃƒÂ©m a progressÃƒÂ£o atual e ÃƒÂ© o padrÃƒÂ£o na migraÃƒÂ§ÃƒÂ£o; mapa fixo nÃƒÂ£o muda por nÃƒÂ­vel, Follow ou comparaÃƒÂ§ÃƒÂ£o de XP e ÃƒÂ© retomado apÃƒÂ³s voltar ÃƒÂ  cidade/chefes. O seletor de Chefes de mapa permanece independente. Aplicar e Play/F8 reconhecem as novas escolhas.
- Upar 0.28.0 remove a rotina de caÃƒÂ§a separada do modo misto: Chefes + Upar passa pelo mesmo motor de progressÃƒÂ£o, PT fixa, grupo, spots, missÃƒÂµes e combate. MantÃƒÂ©m a lÃƒÂ³gica da 3.15.0 pelo menor nÃƒÂ­vel da PT e a limpeza de terceiros offline da 3.16.0, tambÃƒÂ©m durante a espera do modo misto. Destino fixo respeita nÃƒÂ­vel e acesso; indisponibilidade pausa com o motivo, sem trocar para outro mapa. No automÃƒÂ¡tico, indisponibilidade sem requisito de chefe permite usar um mapa anterior acessÃƒÂ­vel.
- Chefes 2.9.12 revoga a tarefa de campo antes de entrar num favorito, inclusive se uma nova autorizaÃƒÂ§ÃƒÂ£o jÃƒÂ¡ tiver chegado enquanto um await antigo termina. Chefe de progressÃƒÂ£o jÃƒÂ¡ iniciado e seu baÃƒÂº sÃƒÂ£o concluÃƒÂ­dos antes de retomar favoritos. Luta/sorteio global e pausa suspendem o campo; depois retoma a escolha salva do modo misto.
- Grupo, PT fixa, troca de servidor e Modo Combate passam a ficar disponÃƒÂ­veis tambÃƒÂ©m no painel do modo misto e usam as preferÃƒÂªncias existentes. Revise PvP automÃƒÂ¡tico no Nv 50+. ManutenÃƒÂ§ÃƒÂ£o e compras de poÃƒÂ§ÃƒÂµes usam as opÃƒÂ§ÃƒÂµes salvas em FunÃƒÂ§ÃƒÂµes; compras habilitadas podem gastar ouro. A distribuiÃƒÂ§ÃƒÂ£o de atributos/habilidades/maestrias continua exclusiva de Upar. Builds (Build 1 padrÃƒÂ£o em Upar/misto), tiers e custos das aÃƒÂ§ÃƒÂµes permanecem iguais. Solver Python sem alteraÃƒÂ§ÃƒÂµes.
- Preserva nas fontes as correÃƒÂ§ÃƒÂµes de classe nas notificaÃƒÂ§ÃƒÂµes da 3.15.1; a versÃƒÂ£o do painel e do metadado passa a vir novamente da fonte ÃƒÂºnica do build, incluindo a correÃƒÂ§ÃƒÂ£o da 3.15.2. Os 200 testes JavaScript passaram: simulam preferÃƒÂªncias independentes, mapas fixos, retorno ÃƒÂ  cidade, menor nÃƒÂ­vel da PT em ambos os modos, cancelamento de viagem, favorito/CAPTCHA e baÃƒÂº de progressÃƒÂ£o. Sem rodada real no jogo nesta entrega.

## 3.16.0

- Atualize o Completo e recarregue. Inclui as correÃƒÂ§ÃƒÂµes da main atÃƒÂ© 3.15.2. Em uma PT fixa jÃƒÂ¡ formada, o personagem atual que for lÃƒÂ­der pode remover automaticamente **somente terceiros fora de Caio, VIRUS, 3nvull e Unm4ker** depois de 30 segundos offline contÃƒÂ­nuos.
- ReconexÃƒÂ£o antes do prazo zera a contagem. Integrantes fixos offline nunca sÃƒÂ£o removidos; terceiros online permanecem. Membros nÃƒÂ£o lÃƒÂ­deres nÃƒÂ£o executam kick, e Hitmaker/outros usuÃƒÂ¡rios fora da equipe ignoram a regra mesmo com PT fixa marcada.
- O kick usa o nick exato e aguarda a resposta do jogo; recusa nÃƒÂ£o ÃƒÂ© registrada como remoÃƒÂ§ÃƒÂ£o. Os testes simulam prazo, reconexÃƒÂ£o, lideranÃƒÂ§a, integrante fixo offline, terceiro online e Hitmaker. Nenhum kick real foi executado na validaÃƒÂ§ÃƒÂ£o.
- Sem mudanÃƒÂ§a de builds, tiers, pontos ou ouro.

## 3.15.0

- Atualize o Completo e recarregue. PT fixa agora funciona por **integrantes, nÃƒÂ£o por lideranÃƒÂ§a**: Caio pode ser membro ou lÃƒÂ­der, e qualquer party contendo outro integrante fixo ÃƒÂ© preservada. O prÃƒÂ³prio Caio tambÃƒÂ©m fica protegido quando estÃƒÂ¡ com VIRUS, 3nvull ou Unm4ker.
- A regra sÃƒÂ³ atua quando o personagem atual ÃƒÂ© Caio, VIRUS, 3nvull ou Unm4ker. Hitmaker e outros terceiros ignoram PT fixa mesmo com o checkbox salvo. Com a opÃƒÂ§ÃƒÂ£o ativa, os quatro nÃƒÂ£o aceitam convites nem anÃƒÂºncios de grupos comuns; convites de qualquer integrante fixo sÃƒÂ£o aceitos dentro do limite de 20 nÃƒÂ­veis.
- O mapa do Upar passa a ser o melhor liberado pelo **menor nÃƒÂ­vel vÃƒÂ¡lido entre os integrantes fixos presentes**. Os mais altos podem voltar de mapa e ficam com a puniÃƒÂ§ÃƒÂ£o de XP do campo inferior, ajudando os menores a alcanÃƒÂ§ar o grupo e evitando que a diferenÃƒÂ§a ultrapasse 20. NÃƒÂ­vel desconhecido segura a navegaÃƒÂ§ÃƒÂ£o; integrante ausente e terceiros nÃƒÂ£o bloqueiam.
- Follow nÃƒÂ£o pode desfazer uma PT fixa ao trocar de servidor nem levÃƒÂ¡-la a um mapa diferente do destino comum. Trocar de uma party comum para uma fixa exige duas leituras do anÃƒÂºncio. Play/F8 agora detecta PT fixa e todas as opÃƒÂ§ÃƒÂµes de grupo pendentes.
- A matriz de testes percorre os quatro personagens como usuÃƒÂ¡rio e como outro integrante/lÃƒÂ­der, Hitmaker com a opÃƒÂ§ÃƒÂ£o ligada, diferenÃƒÂ§a de 20/21 nos convites, mapa comum subindo de 35 para 36/40, retorno do mais alto e Follow. Sem mudanÃƒÂ§a de builds, tiers, pontos ou ouro.

## 3.14.1

- Atualize o Bot Completo pela main e recarregue. O motor Dungeon 1.4.2 mantÃƒÂ©m quebrÃƒÂ¡veis da Tumba pendentes atÃƒÂ© confirmar a morte do objeto; nas paredes, exige tambÃƒÂ©m a abertura real da passagem no mapa. Aproxima pelo lado acessÃƒÂ­vel e nÃƒÂ£o aplica o prazo genÃƒÂ©rico de 40 segundos nem conclui o alvo apenas por proximidade ou desaparecimento do ator.
- Sem dano por 15 segundos, tenta outra posiÃƒÂ§ÃƒÂ£o de ataque. ApÃƒÂ³s trÃƒÂªs tentativas sem avanÃƒÂ§o, pausa sem registrar conclusÃƒÂ£o; se a parede morreu e a passagem nÃƒÂ£o abriu em 10 segundos, pausa com esse motivo. Pausar e retomar reinicia o prazo da tentativa. A busca de pontos junto ÃƒÂ  parede reutiliza ÃƒÂ¡reas conectadas do mapa para evitar repetir caminhos impossÃƒÂ­veis.
- Confirmar a abertura recoloca moedas e baÃƒÂºs ignorados na busca. BaÃƒÂºs sem confirmaÃƒÂ§ÃƒÂ£o continuam pendentes apÃƒÂ³s duas tentativas; na Tumba, a coleta ÃƒÂ© conferida pelo estado individual do minimapa, evitando considerar outro aumento do contador como prova de abertura daquele baÃƒÂº.
- Os 189 testes JavaScript passaram. RegressÃƒÂµes simuladas cobrem a parede inicial, o primeiro ataque insuficiente, alvo com mais de 40 segundos, abertura atrasada, ator desaparecido, tentativas por posiÃƒÂ§ÃƒÂµes diferentes, coleta de moeda/baÃƒÂº e retomada apÃƒÂ³s pausa. A rodada real desta versÃƒÂ£o ainda precisa ser conferida.
- Nenhuma configuraÃƒÂ§ÃƒÂ£o nova; solver Python, builds, tiers, pontos, ouro e consumo de chaves permanecem iguais. Preserva PT fixa e progressÃƒÂ£o por nÃƒÂ­vel da 3.14.0.

## 3.14.0

- Atualize o Completo e recarregue. Em **Upar Ã¢â€ â€™ Grupo e combate em campo**, o novo checkbox **PT fixa Ã‚Â· Caio, VIRUS, 3nvull e Unm4ker** fica desmarcado por padrÃƒÂ£o. Sem ele, o modo solo nÃƒÂ£o usa a prioridade nem a proteÃƒÂ§ÃƒÂ£o da PT do Caio.
- Com PT fixa ativa, as regras da 3.13.0 passam a valer: prioridade para convites/anÃƒÂºncios do Caio, proteÃƒÂ§ÃƒÂ£o contra saÃƒÂ­da automÃƒÂ¡tica quando a diferenÃƒÂ§a ÃƒÂ© de atÃƒÂ© 20 nÃƒÂ­veis e validaÃƒÂ§ÃƒÂµes de nick, vaga, faixa e party.
- A troca de mapa no Upar sÃƒÂ³ ocorre depois que todos os integrantes fixos presentes na PT Ã¢â‚¬â€ Caio, VIRUS, 3nvull e Unm4ker, exceto o prÃƒÂ³prio personagem Ã¢â‚¬â€ tÃƒÂªm o nÃƒÂ­vel mÃƒÂ­nimo do destino. NÃƒÂ­vel desconhecido aguarda; quem nÃƒÂ£o estÃƒÂ¡ na PT e jogadores fora dessa equipe nÃƒÂ£o bloqueiam. O Follow respeita a mesma condiÃƒÂ§ÃƒÂ£o.
- Marcar PT fixa ativa Gerenciar grupo; desmarcar Gerenciar grupo desativa PT fixa. Sem mudanÃƒÂ§a de builds, tiers, pontos ou ouro. Inclui as correÃƒÂ§ÃƒÂµes da Tumba 3.13.1. Testes cobrem o limite exato do nÃƒÂ­vel, integrantes presentes/ausentes, solo, Follow e persistÃƒÂªncia do checkbox.

## 3.13.1

- Atualize o Bot Completo pela main e recarregue a aba. O motor Dungeon 1.4.1 entra na cÃƒÂ¢mara antes de ligar o AutomÃƒÂ¡tico e usar skills contra o chefe. A posiÃƒÂ§ÃƒÂ£o atual de um chefe que veio atÃƒÂ© a ponte nÃƒÂ£o substitui o destino fixo da sala. Se o personagem sair da cÃƒÂ¢mara durante a luta, volta para dentro antes de retomar os ataques. MantÃƒÂ©m a verificaÃƒÂ§ÃƒÂ£o de poÃƒÂ§ÃƒÂµes a cada 100 ms e pausa se nÃƒÂ£o conseguir entrar ou avanÃƒÂ§ar por 12 segundos.
- Corrige a ÃƒÂºltima estÃƒÂ¡tua da Tumba: empurra primeiro para a esquerda, usando a faixa lateral, e depois desce ÃƒÂ  placa. Escolhe posiÃƒÂ§ÃƒÂµes de apoio que respeitam as paredes e o tamanho do personagem, aproxima com movimentos curtos e ajusta o alinhamento lateral para alcanÃƒÂ§ar o empurrÃƒÂ£o. Continua exigindo confirmaÃƒÂ§ÃƒÂ£o da placa pelo jogo e mantendo as pausas por posiÃƒÂ§ÃƒÂ£o invÃƒÂ¡lida ou falta de avanÃƒÂ§o.
- Os 177 testes JavaScript passaram. RegressÃƒÂµes simuladas cobrem a aproximaÃƒÂ§ÃƒÂ£o da ÃƒÂºltima estÃƒÂ¡tua por trÃƒÂªs lados, as trÃƒÂªs placas com colisÃƒÂ£o do corpo/estÃƒÂ¡tua, entrada na cÃƒÂ¢mara nas trÃƒÂªs dungeons, retorno apÃƒÂ³s cair na ponte, chefe fora da sala e passagem bloqueada. NÃƒÂ£o foi realizada uma rodada automÃƒÂ¡tica no jogo nesta versÃƒÂ£o.
- Nenhuma configuraÃƒÂ§ÃƒÂ£o nova; solver Python, builds (Dungeon mantÃƒÂ©m Build 2 configurÃƒÂ¡vel), tiers, pontos, ouro e consumo de chaves permanecem iguais.

## 3.13.0

- Atualize o Completo e recarregue a aba. Upar 0.24.0 prioriza a party cujo lÃƒÂ­der ÃƒÂ© exatamente **Caio** quando a diferenÃƒÂ§a entre os nÃƒÂ­veis ÃƒÂ© de atÃƒÂ© 20, inclusive 20. Estando nessa PT, a decisÃƒÂ£o automÃƒÂ¡tica nÃƒÂ£o sai por XP, inatividade, outra sala, CaÃƒÂ§ada, lÃƒÂ­der offline ou outro servidor. NÃƒÂ­vel temporariamente desconhecido mantÃƒÂ©m a PT por seguranÃƒÂ§a; 21 nÃƒÂ­veis confirmados restauram a regra normal.
- Solo, o bot aceita convite identificado do Caio sem exigir proximidade ou mesmo mapa. O quadro prioriza anÃƒÂºncios vÃƒÂ¡lidos do Caio em qualquer mapa, mesmo com uma vaga em outro servidor. PT cheia, faixa incompatÃƒÂ­vel, nick parecido e dados divergentes sÃƒÂ£o ignorados. Para sair de outra PT, exige um anÃƒÂºncio vÃƒÂ¡lido do Caio; a troca remota mantÃƒÂ©m duas leituras e as opÃƒÂ§ÃƒÂµes de grupo/servidor.
- As decisÃƒÂµes agora incluem o ID da party para invalidar uma leitura antiga se o grupo mudar. A saÃƒÂ­da automÃƒÂ¡tica aguarda a resposta do jogo e nÃƒÂ£o registra sucesso quando ÃƒÂ© recusada.
- Sem alteraÃƒÂ§ÃƒÂ£o de builds, tiers, pontos ou ouro. Inclui as dungeons Galeria e Tumba da 3.12.6. Os cenÃƒÂ¡rios estÃƒÂ£o em `test-grupo.js`; a conta disponÃƒÂ­vel ÃƒÂ© do prÃƒÂ³prio Caio, portanto a proteÃƒÂ§ÃƒÂ£o entre dois personagens foi validada por simulaÃƒÂ§ÃƒÂ£o.

## 3.12.6

- Publicado na main: atualize o Bot Completo, recarregue e selecione **Modo Ã¢â€ â€™ Dungeon Ã¢â€ â€™ Tumba do FaraÃƒÂ³ Esquecido**. O motor Dungeon 1.4.0 adiciona a Tumba, preservando Galeria e Fornalha. O README passa a orientar a atualizaÃƒÂ§ÃƒÂ£o pela main; o cÃƒÂ³digo validado e a versÃƒÂ£o 3.12.6 permanecem iguais.
- Empurra as trÃƒÂªs estÃƒÂ¡tuas pelas rotas mapeadas, usando as setas e a posiÃƒÂ§ÃƒÂ£o atual dos objetos; a segunda usa uma faixa lateral junto ÃƒÂ  parede. SÃƒÂ³ conclui cada empurrÃƒÂ£o quando a placa correspondente ÃƒÂ© ativada pelo jogo. Faz a sequÃƒÂªncia A5 Ã¢â€ â€™ A3 Ã¢â€ â€™ A7 Ã¢â€ â€™ A6 Ã¢â€ â€™ A4, busca quebrÃƒÂ¡veis vivos e cÃƒÂ¢maras secretas, evita alavancas falsas e mÃƒÂ­micos e guarda o baÃƒÂº de vitÃƒÂ³ria para depois do chefe.
- A Tumba lÃƒÂª os blocos atuais pelo minimapa nativo para planejar portas e passagens. Pausa se essa leitura falhar, se uma estÃƒÂ¡tua sair do trajeto, nÃƒÂ£o avanÃƒÂ§ar ou nÃƒÂ£o houver objetivo alcanÃƒÂ§ÃƒÂ¡vel por 90 segundos. NÃƒÂ£o altera a posiÃƒÂ§ÃƒÂ£o de objetos nem solicita abertura de portas ao motor. A saÃƒÂ­da continua condicionada aos 100% do HUD.
- Corrige a identificaÃƒÂ§ÃƒÂ£o de inimigos da onda da Galeria para aceitar `cacaId`, alÃƒÂ©m de `mpId` e `id`.
- A nova gravaÃƒÂ§ÃƒÂ£o comprova conclusÃƒÂ£o manual em 100% com 8 moedas e 10 baÃƒÂºs. Os 169 testes JavaScript passaram; os testes com o mapa gravado cobrem as trÃƒÂªs placas, sequÃƒÂªncia, portas, quebrÃƒÂ¡veis, cÃƒÂ¢maras, baÃƒÂº de vitÃƒÂ³ria, saÃƒÂ­da e pausa. A rodada automÃƒÂ¡tica completa ainda precisa ser validada no jogo.
- Solver Python e configuraÃƒÂ§ÃƒÂ£o de OCR permanecem iguais. Sem mudanÃƒÂ§a nos padrÃƒÂµes de build (Dungeon mantÃƒÂ©m Build 2, configurÃƒÂ¡vel), tiers, distribuiÃƒÂ§ÃƒÂ£o de pontos ou ouro. Entradas e repetiÃƒÂ§ÃƒÂ£o continuam gastando chaves pelo fluxo existente, com a CaÃƒÂ§ada em ondas bloqueada nesse modo.

## 3.12.5

- Atualize o Bot Completo, recarregue e selecione **Modo Ã¢â€ â€™ Dungeon Ã¢â€ â€™ Galeria Esquecida**. O motor Dungeon 1.3.0 adiciona a Galeria ÃƒÂ  lista, preservando a Fornalha e mantendo dungeons nÃƒÂ£o mapeadas bloqueadas.
- A gravaÃƒÂ§ÃƒÂ£o manual enviada confirma 100%: 5 moedas, 8 baÃƒÂºs, 4 alavancas, cÃƒÂ¢mara secreta e Terrogar. A automaÃƒÂ§ÃƒÂ£o usa objetivos e estado atual do jogo; entra pela Entrada B somente quando o botÃƒÂ£o ÃƒÂ© liberado, busca os inimigos da onda e consulta a colisÃƒÂ£o real antes de considerar a barreira aberta. NÃƒÂ£o solicita abertura de portas ao motor.
- Testes com o mapa e as transiÃƒÂ§ÃƒÂµes gravados cobrem cÃƒÂ¢mara secreta, Entrada B, barreira, alavancas, baÃƒÂº de vitÃƒÂ³ria, saÃƒÂ­da em 100% e pausa. A rodada automÃƒÂ¡tica completa ainda precisa ser validada no jogo.
- Sem mudanÃƒÂ§a nos padrÃƒÂµes de build, tiers ou distribuiÃƒÂ§ÃƒÂ£o de pontos/ouro. A entrada e a repetiÃƒÂ§ÃƒÂ£o continuam consumindo as chaves da Dungeon pelo fluxo existente, com a CaÃƒÂ§ada em ondas bloqueada durante esse modo.

## 3.12.4

- Atualize o Bot Completo e recarregue a aba. A Dungeon bloqueia a opÃƒÂ§ÃƒÂ£o Manter a CaÃƒÂ§ada ligada, inclusive na Rotina completa. O bot confirma a parada das ondas antes da entrada e impede que a manutenÃƒÂ§ÃƒÂ£o religue a CaÃƒÂ§ada entre partidas.
- A preferÃƒÂªncia salva para os demais modos ÃƒÂ© preservada. Sem mudanÃƒÂ§as em builds, tiers, gastos de pontos ou ouro.

## 3.12.3

- Atualize o Completo e recarregue. Em Upar, Build 1, o perfil Farm com INT e VIT verifica a prÃƒÂ©via separada dos atributos e o saldo apÃƒÂ³s confirmar cada lote de atÃƒÂ© 25 pontos. A distribuiÃƒÂ§ÃƒÂ£o funciona mesmo com habilidades em reserva.
- A identificaÃƒÂ§ÃƒÂ£o usa a classe, os ranks e o tier do herÃƒÂ³i ativo quando disponÃƒÂ­veis. MantÃƒÂ©m os presets de T1 a T3 e a ordem das compras. Com Farm completo selecionado, avisos reconhecidos de ouro e rank mÃƒÂ¡ximo de maestria podem ser confirmados automaticamente. Esses gastos podem exigir Pedra para reverter. Manual nÃƒÂ£o gasta pontos.
- Testes simulados em `test-farm-atributos.js` com 87 pontos, as seis classes, pausa, Manual e troca de build.

## 3.12.2

- O ntfy filtra os ÃƒÂºltimos dez minutos pelo servidor. A verificaÃƒÂ§ÃƒÂ£o usa o horÃƒÂ¡rio da resposta HTTP e deixa de depender do relÃƒÂ³gio do computador. A primeira consulta apÃƒÂ³s atualizar ou reativar registra o histÃƒÂ³rico sem executar ordens anteriores. Aguarde a primeira consulta antes de reenviar o comando.
- No Upar automÃƒÂ¡tico, uma oferta de chefe de mapa fora da faixa que permanecer aberta por oito segundos pode ser cancelada para retomar a progressÃƒÂ£o. O Follow tem prioridade. Se o caminho estiver bloqueado pelo chefe local, o bot volta a procurÃƒÂ¡-lo pelo mapa.

- Atualize o Completo e recarregue a aba. O Upar 0.23.3 conta apenas entradas confirmadas na luta do chefe de progressÃƒÂ£o. Falhas de abertura e botÃƒÂµes bloqueados deixam de consumir tentativas.
- ApÃƒÂ³s trÃƒÂªs entradas confirmadas em cinco minutos, o log indica o tempo restante atÃƒÂ© a prÃƒÂ³xima tentativa. A espera termina pelo relÃƒÂ³gio. Sem mudanÃƒÂ§as de builds, gastos ou chat.

## 3.12.1

- Atualize o Bot Completo e recarregue todas as abas do jogo. O Upar 0.23.2 remove o envio de mensagens no grupo e a publicaÃƒÂ§ÃƒÂ£o de anÃƒÂºncios de lÃƒÂ­der que podiam aparecer no Geral. As opÃƒÂ§ÃƒÂµes antigas deixam de aparecer e sÃƒÂ£o ignoradas mesmo em perfis jÃƒÂ¡ salvos.
- Convites, pedidos de entrada, Follow e leitura do chat do sistema continuam disponÃƒÂ­veis. Sem alteraÃƒÂ§ÃƒÂ£o de builds, tiers ou gastos.

## 3.12.0

- Atualize o Bot Completo, recarregue o jogo e selecione **Chefes + Upar**. Marque favoritos no jogo e mantenha a entrada em chefes habilitada. O novo modo usa o AutomÃƒÂ¡tico em um ponto de caÃƒÂ§a entre chefes globais e volta ao campo apÃƒÂ³s a luta e o sorteio.
- A SobrevivÃƒÂªncia fica ligada durante esse modo, sem alterar as preferÃƒÂªncias dos demais. Ajuste os limites das poÃƒÂ§ÃƒÂµes, usando zero para desativar cada tipo. Uma ÃƒÂºnica build para campo e arena, por padrÃƒÂ£o Build 1. Sem compra automÃƒÂ¡tica, distribuiÃƒÂ§ÃƒÂ£o de pontos ou restriÃƒÂ§ÃƒÂ£o nova de tier.

## 3.11.2

- Atualize o Bot Completo e recarregue a aba. No Follow, apÃƒÂ³s trocar de servidor, o convite exige o nome exato do lÃƒÂ­der. Convites sem identificaÃƒÂ§ÃƒÂ£o ou com informaÃƒÂ§ÃƒÂµes divergentes ficam para confirmaÃƒÂ§ÃƒÂ£o manual.
- Quando o grupo ÃƒÂ© recriado no destino, o Follow confirma o lÃƒÂ­der e o servidor antes de salvar o novo ID e retomar a navegaÃƒÂ§ÃƒÂ£o. A janela continua em cinco minutos. Motor Upar 0.23.1. Sem mudanÃƒÂ§as em builds, tiers ou gastos.

## 3.11.1

- Atualize o Bot Completo e recarregue a pÃƒÂ¡gina. Para registrar uma partida manual, aplique **Aprendizado de Dungeon** antes de entrar. Os mÃƒÂ³dulos automÃƒÂ¡ticos ficam desligados. Baixe o JSON na mesma aba antes de fechÃƒÂ¡-la. A Tumba ainda nÃƒÂ£o tem rota automÃƒÂ¡tica.
- Em Upar, selecionar Manual salva a escolha imediatamente e interrompe novos gastos automÃƒÂ¡ticos com atributos, habilidades e maestrias. Play e F8 verificam mudanÃƒÂ§as no plano. As compras jÃƒÂ¡ enviadas ao jogo nÃƒÂ£o sÃƒÂ£o revertidas. Os padrÃƒÂµes, builds e tiers da 3.11.0 permanecem disponÃƒÂ­veis.
- Dungeon 1.2.1 reaplica as setas apÃƒÂ³s 1,2 s de imobilidade longe do alvo. Recalcular a rota nÃƒÂ£o reinicia o contador do botÃƒÂ£o Destravar, acionado apÃƒÂ³s 9 s sem avanÃƒÂ§ar e com pelo menos 30 s entre cliques.

## 3.11.0

- Atualize o Completo e recarregue a aba. Corrigido o loop que abria e fechava Menu ao preparar a Build: a sequÃƒÂªncia Menu Ã¢â€ â€™ Habilidades agora espera a interface, nÃƒÂ£o clica para fechar um Menu jÃƒÂ¡ aberto e escolhe o botÃƒÂ£o Habilidades visÃƒÂ­vel dentro dele.
- `/follow` prioriza o botÃƒÂ£o nativo **Seguir lÃƒÂ­der** para ir ao campo dele, com fallback para a navegaÃƒÂ§ÃƒÂ£o por mapa. No campo, procura spot livre e, se nÃƒÂ£o houver, usa o menos disputado em vez de esperar indefinidamente.
- Se o lÃƒÂ­der estiver em outro servidor e a troca estiver permitida em Upar, o bot usa o seletor e a confirmaÃƒÂ§ÃƒÂ£o de servidor. Se a party se desfizer, mantÃƒÂ©m a transferÃƒÂªncia pendente por cinco minutos e sÃƒÂ³ aceita convite identificado do mesmo lÃƒÂ­der.
- Avisos de essÃƒÂªncia no ntfy agora reconhecem como um ÃƒÂºnico drop as mensagens **VocÃƒÂª ganhouÃ¢â‚¬Â¦ no sorteio** e **RodadaÃ¢â‚¬Â¦: seu personagem ganhouÃ¢â‚¬Â¦**. A deduplicaÃƒÂ§ÃƒÂ£o usa minuto, nome e quantidade; outros drops e outros jogadores nÃƒÂ£o sÃƒÂ£o afetados.
- Upar 0.23.0. Sem alteraÃƒÂ§ÃƒÂ£o de planos de Build, gastos de pontos ou ouro. Passaram 132 testes JavaScript, 9 testes Python e todos os scripts adicionais. A rodada real no Chrome confirmou uma ÃƒÂºnica sequÃƒÂªncia Menu Ã¢â€ â€™ Habilidades Ã¢â€ â€™ Build 1, sem loop. NÃƒÂ£o havia party/lÃƒÂ­der na conta: os fluxos de Follow foram validados em simulaÃƒÂ§ÃƒÂ£o.

## 3.10.2

- Atualize o Completo e recarregue a aba. Com comandos ntfy ativos, envie `/follow` para priorizar o campo do lÃƒÂ­der no modo Upar. Todas as respostas de Follow trazem **Seguir**, **Status** e **Parar de seguir**.
- Adicionados `/follow status` e `/follow off`. Follow inicia desativado, mantÃƒÂ©m spot independente, respeita servidor e acesso ao campo e suspende as mudanÃƒÂ§as automÃƒÂ¡ticas de grupo. Sem alteraÃƒÂ§ÃƒÂ£o de builds ou compra de pontos. Motor Upar 0.22.2.
- Testes locais de comandos e botÃƒÂµes sem publicar no ntfy.

## 3.10.1

- Atualize o Completo e recarregue a aba. O Upar 0.22.1 compara duas amostras de 45 s de XP do Sistema quando a maioria entre os dois campos estÃƒÂ¡ no anterior, com pelo menos dois colegas confirmados lÃƒÂ¡. Pode retornar se a vantagem medida passar de 15% ou testar o anterior se nÃƒÂ£o houver histÃƒÂ³rico e a projeÃƒÂ§ÃƒÂ£o indicar pelo menos 25% de vantagem.
- RevisÃƒÂ£o de presenÃƒÂ§a e proteÃƒÂ§ÃƒÂ£o contra trocas repetidas. Sem mudanÃƒÂ§a nos presets ou nos gastos de pontos. Testes simulam vantagem, desvantagem e migraÃƒÂ§ÃƒÂ£o dos colegas.

## 3.10.0

- Bot Completo 3.10.0 e mÃƒÂ³dulo Upar 0.22.0. Atualize o Completo e recarregue o jogo. Em Modo Ã¢â€ â€™ Upar Ã¢â€ â€™ Grupo e combate em campo, revise os novos padrÃƒÂµes antes de ligar. NÃƒÂ£o ative o Upar avulso junto com o Completo.
- GestÃƒÂ£o de grupo, convites locais, chat de grupo, comparaÃƒÂ§ÃƒÂ£o e troca entre servidores ficam ligados no Upar. AnÃƒÂºncio opcional de lÃƒÂ­der desligado. O algoritmo considera a presenÃƒÂ§a no campo, bÃƒÂ´nus de grupo, anÃƒÂºncios e evoluÃƒÂ§ÃƒÂ£o do XP no Sistema.
- ProgressÃƒÂ£o por chefe registrado e destino liberado, ajuda breve com puniÃƒÂ§ÃƒÂ£o e limite de repetiÃƒÂ§ÃƒÂ£o dos avisos. Sem alteraÃƒÂ§ÃƒÂ£o de gastos de builds ou atributos.
- Modo Combate automÃƒÂ¡tico ligado por padrÃƒÂ£o no campo a partir do nÃƒÂ­vel 50, sujeito ao mÃƒÂ­nimo do jogo. HÃƒÂ¡ risco de PvP. Duas quedas em cinco minutos suspendem por 30 minutos quando o jogo permite. Desmarcar o controle deixa o PvP atual sob responsabilidade do jogador.
- ValidaÃƒÂ§ÃƒÂ£o local em interface simulada com `node test-grupo.js`. Sem rodada real no personagem.

## 3.9.0

- PreparaÃƒÂ§ÃƒÂ£o pela aba Builds para as seis classes nos tiers 1 a 3, com pausa, inÃƒÂ­cio sem cÃƒÂ³pia, registro de compras, interrupÃƒÂ§ÃƒÂ£o e retorno ÃƒÂ  Build 1.
- Build 2 prioriza Joalheiro ou Pescador atÃƒÂ© o nÃƒÂ­vel 51. Ãƒâ€° possÃƒÂ­vel comprar sÃƒÂ³ a profissÃƒÂ£o. O perfil antigo de DG no Upar migra para Manual.
- ComparaÃƒÂ§ÃƒÂ£o de Arcanista com ranks de ataques e crÃƒÂ­tico e revisÃƒÂ£o dos ÃƒÂ­ndices de alvo ÃƒÂºnico em [Builds](BUILDS.md).
- PreparaÃƒÂ§ÃƒÂ£o validada em interface simulada. Falta validaÃƒÂ§ÃƒÂ£o no jogo real.

## 3.8.0

- Nova aba **Builds** com 54 planos de evoluÃƒÂ§ÃƒÂ£o, cobrindo seis classes, trÃƒÂªs tiers e trÃƒÂªs builds. Barra de World Boss baseada nas compras da Build 1.
- Upar pode investir em habilidades e maestrias da Build 2 de DG e Forja ou da Build 3 VIP de PvP quando o perfil correspondente estiver selecionado. Essas duas opÃƒÂ§ÃƒÂµes nÃƒÂ£o alteram atributos. Maestrias usam ouro.
- Removidas as opÃƒÂ§ÃƒÂµes Original e Simular. Ambas migram para Manual. Para ativar compras, escolha a build e o plano em Modo Ã¢â€ â€™ Upar, aplique e recarregue.
- Ajustada a abertura de Habilidades para o botÃƒÂ£o atual do jogo. Corrigida a seleÃƒÂ§ÃƒÂ£o de pontos quando a build muda.
- IncluÃƒÂ­dos [critÃƒÂ©rios de otimizaÃƒÂ§ÃƒÂ£o e testes controlados](BUILDS.md). A barra continua manual. NÃƒÂ£o houve mediÃƒÂ§ÃƒÂ£o em partidas reais.

## DocumentaÃƒÂ§ÃƒÂ£o Ã‚Â· 18/12/2026

- Explicadas as cinco opÃƒÂ§ÃƒÂµes de distribuiÃƒÂ§ÃƒÂ£o de pontos de Upar, incluindo o comportamento de Original e Simular no Tier 3.
- Corrigida a indicaÃƒÂ§ÃƒÂ£o antiga de que toda distribuiÃƒÂ§ÃƒÂ£o era manual.
- Criado este histÃƒÂ³rico com as versÃƒÂµes recentes. As prÃƒÂ³ximas mudanÃƒÂ§as devem atualizar este arquivo no mesmo commit.

## [3.7.1.1](https://github.com/cmestres/arc-bots/commit/0dea53719bc02adfcd1c9b4a304c9a08ca64153f)

- Novo modo **SobrevivÃƒÂªncia** para usar apenas poÃƒÂ§ÃƒÂµes, sem trocar a build. Ative **Tomar poÃƒÂ§ÃƒÂµes** em FunÃƒÂ§ÃƒÂµes e configure os limites em Ajustes.
- VerificaÃƒÂ§ÃƒÂ£o de poÃƒÂ§ÃƒÂµes a cada 50 ms e de habilidades e reforÃƒÂ§os em Upar a cada 100 ms. Recargas e limitaÃƒÂ§ÃƒÂµes do navegador continuam valendo.

## [3.7.1](https://github.com/cmestres/arc-bots/commit/35c1b4619c836693deca3da58d8de870b1dffa3c)

- O bot ligado tenta fechar o Cupom RelÃƒÂ¢mpago pelo X em todos os modos, inclusive em quadros internos acessÃƒÂ­veis. NÃƒÂ£o depende do botÃƒÂ£o Resgatar. Com o bot desligado, a janela fica aberta.

## [3.7.0](https://github.com/cmestres/arc-bots/commit/5ec28b0603ea584b5bfa8b8d08197f53fd80616b)

- Adicionados 18 planos para seis classes nos Tiers 1 a 3, com Ritmo de CaÃƒÂ§a 5 e Fluxo Arcano 2.
- Novo seletor **Pontos Ã‚Â· Build 1** em Upar. A opÃƒÂ§ÃƒÂ£o Original continua limitada aos Tiers 1 e 2. Para usar o novo plano, selecione Farm ou SÃƒÂ³ habilidades e maestrias. Simular permite conferir a prÃƒÂ³xima compra.
- Farm distribui INT e depois VIT. Atributos sÃƒÂ£o compartilhados entre builds. Maestrias gastam ouro.

## [3.6.15](https://github.com/cmestres/arc-bots/commit/e2b8b1623c391658d7696a718a71c20d91bdfe44)

- A busca visual de jazidas deixou de pausar apenas por ultrapassar o limite de coordenadas do salÃƒÂ£o inicial.

## [3.6.14](https://github.com/cmestres/arc-bots/commit/f74a630af70af250f26d06df40fd2b7153c6c74b)

- MineraÃƒÂ§ÃƒÂ£o com deslocamentos de atÃƒÂ© 20, 25 e 30 casas e leitura visual em movimento. O bot interrompe a exploraÃƒÂ§ÃƒÂ£o se o personagem ficar imÃƒÂ³vel apÃƒÂ³s cinco tentativas.
