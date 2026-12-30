# HistÃƒÆ’Ã‚Â³rico de mudanÃƒÆ’Ã‚Â§as do ARC Bot Completo

[Guia do modo Upar](README.md#pontos-no-modo-upar)

## vtbox.js 3.43.153

- **Builds ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œUsar esta build agoraÃƒÂ¢Ã¢â€šÂ¬Ã‚Â: clique no item Habilidades do Menu:** alÃƒÆ’Ã‚Â©m de fechar painÃƒÆ’Ã‚Â©is da cidade que cobrem o botÃƒÆ’Ã‚Â£o Menu, o bot espera a animaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o do Menu terminar antes do clique fÃƒÆ’Ã‚Â­sico em **Habilidades**; antes o clique caÃƒÆ’Ã‚Â­a no meio da animaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e a preparaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o falhava com ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œNÃƒÆ’Ã‚Â£o encontrei Habilidades ou o slot da buildÃƒÂ¢Ã¢â€šÂ¬Ã‚Â. Continua funcionando com o bot pausado.
- **Compra automÃƒÆ’Ã‚Â¡tica de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes no Magnus (VIP):** usa primeiro o atalho **V** (lista de NPCs VIP), que abre o Magnus direto do mapa de caÃƒÆ’Ã‚Â§a; se o V falhar, vai ÃƒÆ’Ã‚Â  PraÃƒÆ’Ã‚Â§a e fala com o Magnus por Menu ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ ServiÃƒÆ’Ã‚Â§os. Assim o bot nÃƒÆ’Ã‚Â£o fica mais preso em ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œnÃƒÆ’Ã‚Â£o achei o Magnus em ServiÃƒÆ’Ã‚Â§osÃƒÂ¢Ã¢â€šÂ¬Ã‚Â no mapa de caÃƒÆ’Ã‚Â§a e nÃƒÆ’Ã‚Â£o sai/volta da PraÃƒÆ’Ã‚Â§a em loop. Na Enseada da Pescaria a manutenÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o continua sendo pulada.
- **Upar ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â chefe de progressÃƒÆ’Ã‚Â£o com PT fixa/nÃƒÆ’Ã‚Â­vel acima da faixa:** o bot sÃƒÆ’Ã‚Â³ tentava o chefe quando `nv === nÃƒÆ’Ã‚Â­vel mÃƒÆ’Ã‚Â¡ximo do mapa` e `arc_drop_cfg.bossGate === true`; com PT fixa (ou nÃƒÆ’Ã‚Â­vel jÃƒÆ’Ã‚Â¡ acima da faixa) ficava farmando o mesmo mapa sem tentar o chefe. Agora tenta quando `nv >= nÃƒÆ’Ã‚Â­vel mÃƒÆ’Ã‚Â¡ximo`, hÃƒÆ’Ã‚Â¡ prÃƒÆ’Ã‚Â³ximo mapa e o chefe ainda nÃƒÆ’Ã‚Â£o foi feito (`bossGate` sÃƒÆ’Ã‚Â³ bloqueia se explicitamente `false`).
- **Builds Ã¢â‚¬â€ abas/linhas abaixo da dobra:** a aba Arcanista e linhas da ÃƒÂ¡rvore podiam ficar fora da janela; o clique fÃƒÂ­sico caÃƒÂ­a fora e a preparaÃƒÂ§ÃƒÂ£o parava em Ã¢â‚¬Å“NÃƒÂ£o consegui abrir a aba ArcanistaÃ¢â‚¬Â. Agora o bot rola o elemento para dentro da tela antes do clique fÃƒÂ­sico em abas e compras.
- **Caixa de Boss no mapa (baÃƒÂº):** a busca de `.cr-boss-box` agora olha tambÃƒÂ©m os iframes do jogo e nÃƒÂ£o exige o centro dentro da janela; antes o baÃƒÂº ficava 60 s na arena atÃƒÂ© o timeout e o bot saÃƒÂ­a sem clicar.
- **Monitor de FPS acidental:** o botÃƒÆ’Ã‚Â£o ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œAnÃƒÆ’Ã‚Â¡liseÃƒÂ¢Ã¢â€šÂ¬Ã‚Â do monitor de FPS ficava no canto superior direito e cliques fÃƒÆ’Ã‚Â­sicos do bot podiam abrir o painel ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œMonitor de FPSÃƒÂ¢Ã¢â€šÂ¬Ã‚Â, que cobre botÃƒÆ’Ã‚Âµes importantes. O botÃƒÆ’Ã‚Â£o fica sem clique e o painel `.pfm-raiz` ÃƒÆ’Ã‚Â© fechado automaticamente em Upar/Chefes se abrir.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.153) em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§a em builds, pontos, ouro, barra ou tiers.

## vtbox.js 3.43.148

- **Builds ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œUsar esta build agoraÃƒÂ¢Ã¢â€šÂ¬Ã‚Â com painel da cidade aberto:** se ClÃƒÆ’Ã‚Â£/loja/estÃƒÆ’Ã‚Â¡bulo (`.up-city-close`) cobria o botÃƒÆ’Ã‚Â£o Menu, o clique fÃƒÆ’Ã‚Â­sico acertava o painel e a preparaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o falhava com ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œNÃƒÆ’Ã‚Â£o encontrei Habilidades ou o slot da buildÃƒÂ¢Ã¢â€šÂ¬Ã‚Â. Agora o bot fecha esses painÃƒÆ’Ã‚Â©is antes de abrir o Menu e espera o botÃƒÆ’Ã‚Â£o **Habilidades** aparecer de verdade; a troca de build e a distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de pontos seguem normalmente mesmo com o bot pausado.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.148) em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§a em builds, pontos, ouro, barra ou tiers.

## vtbox.js 3.43.147

- **Build 2 (DG/Pescaria/Ouro) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â prioridade do T2 em diante:** agora sobe **Joalheiro primeiro**, com a ÃƒÆ’Ã‚Â¡rvore completa (**50 pts / 13.500 de ouro**: MÃƒÆ’Ã‚Â£os de Ourives, Olho ClÃƒÆ’Ã‚Â­nico, Pechincha, Obra-Prima, MÃƒÆ’Ã‚Â£o de Aldric e Afinidade Natural), depois **Pescador** para ouro (**25 pts / 7.000 de ouro**), depois **Delver + Arcanista**. Antes o Pescador vinha antes do Joalheiro no T2+. O **T1 continua sem Joalheiro** (Pescador ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Delver ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Arcanista). Sem mudanÃƒÆ’Ã‚Â§a de atributos, ouro de outras compras, barra ou tiers.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.147) em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo.

## vtbox.js 3.43.145

- **Pescaria ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â manutenÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o (Magnus/poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes) nÃƒÆ’Ã‚Â£o interrompe mais a Enseada:** depois de fisgar e recolher o peixe, o bot abria ServiÃƒÆ’Ã‚Â§os para repor poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes; na Enseada o menu nÃƒÆ’Ã‚Â£o tem o Magnus, a compra falhava (ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œnÃƒÆ’Ã‚Â£o achei o Magnus em ServiÃƒÆ’Ã‚Â§osÃƒÂ¢Ã¢â€šÂ¬Ã‚Â) e o personagem saÃƒÆ’Ã‚Â­a/voltava ao pesqueiro, parecendo ficar se mexendo. Agora compras/ovos/vendas sÃƒÆ’Ã‚Â£o pulados enquanto estiver na Enseada dos Pescadores; a pescaria segue recastando no ponto.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.145) em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.144

- **Builds ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œConferir / ajustar barra agoraÃƒÂ¢Ã¢â€šÂ¬Ã‚Â sempre ajusta:** antes o botÃƒÆ’Ã‚Â£o respeitava a caixa ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œAjustar a barra automaticamente pelo botÃƒÂ¢Ã¢â€šÂ¬Ã‚Â; com ela desmarcada, sÃƒÆ’Ã‚Â³ mostrava ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œBarra fora do presetÃƒÂ¢Ã¢â€šÂ¬Ã‚Â e nÃƒÆ’Ã‚Â£o reorganizava. Agora o botÃƒÆ’Ã‚Â£o sempre aplica a ordem recomendada (a caixa continua valendo para o ajuste automÃƒÆ’Ã‚Â¡tico ao ligar o bot). Na VM01 a barra do Ceifador foi reorganizada para as 8 habilidades do preset Farm.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.144) em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.143

- **Modal de cookies (`#arcConsent`) aceito automaticamente:** quando o jogo exibe ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œUsamos cookies...ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â (ex.: perfil novo, dados limpos ou troca de conta), o bot clica em **Aceitar**, grava `localStorage.arc_consent` e continua vigiando o modal a cada 1,5 s; ele nÃƒÆ’Ã‚Â£o cobre mais o canto inferior esquerdo do jogo nem bloqueia cliques. Na VM01 o modal jÃƒÆ’Ã‚Â¡ foi aceito e o consentimento ficou salvo no perfil.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.143) em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.142

- **ProteÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o contra o Discord do jogo:** com o bot ligado, cliques no botÃƒÆ’Ã‚Â£o flutuante/menu **Discord** do jogo (ou links `discord.gg`/`discord.com` e `window.open` para o Discord) sÃƒÆ’Ã‚Â£o bloqueados. Antes, um clique fÃƒÆ’Ã‚Â­sico no inÃƒÆ’Ã‚Â­cio da rotina podia abrir o convite do Discord em outra aba, deixando a aba do jogo oculta e parando os cliques/teclas do bot. Ctrl+clique continua abrindo o Discord manualmente.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.142) em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.141

- **Cliques fÃƒÆ’Ã‚Â­sicos com barra de endereÃƒÆ’Ã‚Â§o selecionada / foco fora da pÃƒÆ’Ã‚Â¡gina:** o AHK podia recusar o comando (HTTP 400) porque o tÃƒÆ’Ã‚Â­tulo da janela do Chrome nÃƒÆ’Ã‚Â£o casava com `document.title` ou porque a pÃƒÆ’Ã‚Â¡gina estava sem foco (omnibox/outra janela). Agora a ponte tenta uma vez com o nome do navegador (ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œGoogle ChromeÃƒÂ¢Ã¢â€šÂ¬Ã‚Â/ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œMicrosoft EdgeÃƒÂ¢Ã¢â€šÂ¬Ã‚Â/ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œOperaÃƒÂ¢Ã¢â€šÂ¬Ã‚Â/ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œMozilla FirefoxÃƒÂ¢Ã¢â€šÂ¬Ã‚Â) quando o AHK recusa, e aceita aba visÃƒÆ’Ã‚Â­vel mesmo sem `document.hasFocus()`; o AHK ativa a janela e o clique devolve o foco ao jogo. Isso tambÃƒÆ’Ã‚Â©m destrava o bot quando a barra de endereÃƒÆ’Ã‚Â§o ÃƒÆ’Ã‚Â© selecionada.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.141) em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.140

- **MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o/Pepitas ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â busca do menu rolada:** quando o `#rtpMenu` abre rolado (`scrollTop > 0`), o campo de busca ficava acima da tela e o clique fÃƒÆ’Ã‚Â­sico nÃƒÆ’Ã‚Â£o focava a busca; o bot ficava em ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œSem resposta em Menu ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ ProfissÃƒÆ’Ã‚Âµes (filtrando ProfissÃƒÆ’Ã‚Âµes na busca do menu)ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â. Agora o bot volta o menu ao topo/rola atÃƒÆ’Ã‚Â© a busca antes de clicar e digitar ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œProfÃƒÂ¢Ã¢â€šÂ¬Ã‚Â.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.140) em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.139

- **MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o/Pepitas ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â XP oculto com espaÃƒÆ’Ã‚Â§os entre os spans:** o `.xp-t` escondido guarda ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œ60 / 300 XPÃƒÂ¢Ã¢â€šÂ¬Ã‚Â e ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œ20%ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â em spans colados (`60 / 300 XP20%`), o que impedia a regex de XP de casar. Agora o texto oculto ÃƒÆ’Ã‚Â© lido com espaÃƒÆ’Ã‚Â§o entre os spans (`60 / 300 XP 20%`) e a ficha volta a validar Nv, XP, durabilidade e meta.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.139) em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.138

- **MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o/Pepitas ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â leitura do XP no ARC 5.6:** o jogo esconde a linha de XP da profissÃƒÆ’Ã‚Â£o em `.xp-t` (`display:none`), entÃƒÆ’Ã‚Â£o `innerText` nÃƒÆ’Ã‚Â£o trazia ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œ60 / 300 XPÃƒÂ¢Ã¢â€šÂ¬Ã‚Â e o bot pausava em ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œSem resposta em conferindo nÃƒÆ’Ã‚Â­vel da MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, ferramenta e XPÃƒÂ¢Ã¢â€šÂ¬Ã‚Â. Agora a ficha inclui o XP oculto ao lado do cabeÃƒÆ’Ã‚Â§alho de MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o; vale para MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, Pepita e DiÃƒÆ’Ã‚Â¡rias.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.138) em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.137

- **DiÃƒÆ’Ã‚Â¡rias ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â saÃƒÆ’Ã‚Â­da da Dungeon:** no ARC 5.6 o botÃƒÆ’Ã‚Â£o **Sair da fornalha** abre a janela `#dgSairBox` (Ficar/Sair), que o motor de Dungeon nÃƒÆ’Ã‚Â£o reconhecia; por isso a rotina ficava parada em ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œDiÃƒÆ’Ã‚Â¡rias Ãƒâ€šÃ‚Â· indo para a PraÃƒÆ’Ã‚Â§aÃƒÂ¢Ã¢â€šÂ¬Ã‚Â quando precisava sair da Dungeon. Agora o bot confirma em `.dgs-sim` (e tambÃƒÆ’Ã‚Â©m aceita `#cfmBox`), e nas DiÃƒÆ’Ã‚Â¡rias clica em sair da Dungeon antes de tentar viajar para a PraÃƒÆ’Ã‚Â§a. Os cliques em janelas fixas (como `#cfmBox`) passaram a usar `getClientRects`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.137) em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.136

- **DiÃƒÆ’Ã‚Â¡rias ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â fase Dungeon corrigida:** o motor de Dungeon nÃƒÆ’Ã‚Â£o iniciava o ciclo quando o modo era DiÃƒÆ’Ã‚Â¡rias (ele sÃƒÆ’Ã‚Â³ ligava em Dungeon e Chefes + Dungeon), entÃƒÆ’Ã‚Â£o o bot ficava parado na PraÃƒÆ’Ã‚Â§a em ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œDiÃƒÆ’Ã‚Â¡rias Ãƒâ€šÃ‚Â· DungeonÃƒÂ¢Ã¢â€šÂ¬Ã‚Â. Agora o ciclo do motor de Dungeon tambÃƒÆ’Ã‚Â©m roda nas DiÃƒÆ’Ã‚Â¡rias, entra na dungeon selecionada e, ao terminar, segue para as pepitas.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.136) em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.135

- **Novo modo DiÃƒÆ’Ã‚Â¡rias:** em **Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ DiÃƒÆ’Ã‚Â¡rias**, o bot vai para a PraÃƒÆ’Ã‚Â§a, pesca atÃƒÆ’Ã‚Â© esgotar as minhocas (se houver botÃƒÆ’Ã‚Â£o de compra de vara e faltar vara, compra), entra na Dungeon selecionada no seletor e, ao terminar, minera pepitas atÃƒÆ’Ã‚Â© o limite diÃƒÆ’Ã‚Â¡rio (10). Ao concluir a ÃƒÆ’Ã‚Âºltima etapa, pausa o bot e envia o ntfy **ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œARC: rotina diÃƒÆ’Ã‚Â¡ria encerradaÃƒÂ¢Ã¢â€šÂ¬Ã‚Â**.
- A fase da rotina (pesca ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ dungeon ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ pepitas) fica salva por dia de BrasÃƒÆ’Ã‚Â­lia (`vtDiariasDiaV1`), sobrevive a F5 e reinicia ÃƒÆ’Ã‚Â  meia-noite; ligar o bot de novo depois de encerrada reinicia a rotina do dia. Builds seguem as configuraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes de Pescaria, Dungeon e MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o/pepitas.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.135) em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.134

- **Janela do Morvo (Montarias/Skins) fechada automaticamente:** o painel `#panelSkins` aberto no modal da cidade (Morvo, o Mascarado, aba Montarias) ficava sobre o campo e prendia os cliques. Agora `fecharPopups` clica no `.up-city-close` do slot `panelSkins` e registra ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œFechei o Morvo (montaria/skins)ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â.
- **Aviso de montaria:** o diÃƒÆ’Ã‚Â¡logo ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œEscolha a sua montariaÃƒÂ¢Ã¢â€šÂ¬Ã‚Â / ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œVocÃƒÆ’Ã‚Âª precisa ter uma montariaÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â© cancelado em **Agora nÃƒÆ’Ã‚Â£o** para nÃƒÆ’Ã‚Â£o abrir o Morvo no meio do farm.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.134) em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.133

- **Janela SobrevivÃƒÆ’Ã‚Âªncia fechada automaticamente:** o painel `#sobWin` da SobrevivÃƒÆ’Ã‚Âªncia (Rhea) podia ficar aberto sobre o campo e prender os cliques do bot. Agora `fecharPopups` clica em `.sob-x` e registra ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œFechei a janela SobrevivÃƒÆ’Ã‚ÂªnciaÃƒÂ¢Ã¢â€šÂ¬Ã‚Â. Vale para Upar, Chefes e demais modos; em SobrevivÃƒÆ’Ã‚Âªncia a janela do evento tambÃƒÆ’Ã‚Â©m pode ser fechada sem sair da partida.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.133) em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.132

- **EvoluÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de Tier mais confiÃƒÆ’Ã‚Â¡vel:** se o clique fÃƒÆ’Ã‚Â­sico em **Menu ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ EvoluÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o** nÃƒÆ’Ã‚Â£o abrir a janela (foco/modal/anim aÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o), o bot agora usa tambÃƒÆ’Ã‚Â©m `ARC_EVO.abrir()` do jogo e aguarda o botÃƒÆ’Ã‚Â£o `.rev-btn`; depois confere os requisitos e clica em **Evoluir** como antes. No host/VM03 a evoluÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o T1 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ T2 jÃƒÆ’Ã‚Â¡ foi confirmada; nos personagens em que o bot estava desligado (ex.: VM02 com requisitos completos) basta religar.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.132) em `chrome://extensions`, dÃƒÆ’Ã‚Âª F5 no jogo e ligue o bot. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.131

- **CaÃƒÆ’Ã‚Â§ada ARC 5.6 presa no mesmo mapa:** cada mapa/nÃƒÆ’Ã‚Â­vel da CaÃƒÆ’Ã‚Â§ada (Normal, Veterano, EliteÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦) conclui ao atingir o meta de ondas (`ARC_CACA_NV.meta()`, 30 por padrÃƒÆ’Ã‚Â£o) e libera o prÃƒÆ’Ã‚Â³ximo. O bot sÃƒÆ’Ã‚Â³ trocava com `>30` ondas, repetia a mesma dificuldade ao clicar em ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œCaÃƒÆ’Ã‚Â§ada novamenteÃƒÂ¢Ã¢â€šÂ¬Ã‚Â, nÃƒÆ’Ã‚Â£o recarregava os nÃƒÆ’Ã‚Â­veis e marcava `semSubir` para sempre quando o prÃƒÆ’Ã‚Â³ximo ainda nÃƒÆ’Ã‚Â£o aparecia ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â por isso ficava preso (ex.: Elite com 114 ondas) e os personagens nÃƒÆ’Ã‚Â£o completavam **Mapas da CaÃƒÆ’Ã‚Â§ada 3/3** para evoluir ao Tier 2. Agora ele confirma o meta, para a CaÃƒÆ’Ã‚Â§ada, recarrega `ARC_CACA_NV`, volta ao mapa-mÃƒÆ’Ã‚Âºndi para escolher o prÃƒÆ’Ã‚Â³ximo nÃƒÆ’Ã‚Â­vel aberto, registra cada mapa no `huntMapRecord` (contando para a evoluÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o) e tenta o prÃƒÆ’Ã‚Â³ximo em 1 min se ainda nÃƒÆ’Ã‚Â£o abriu.
- **CaÃƒÆ’Ã‚Â§ada na janela flutuante:** o bot tambÃƒÆ’Ã‚Â©m encontra o botÃƒÆ’Ã‚Â£o **Parar caÃƒÆ’Ã‚Â§ada** em `#huntSolto` quando o painel principal estÃƒÆ’Ã‚Â¡ oculto/recolhido, e confirma eventual diÃƒÆ’Ã‚Â¡logo de parada.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.131) em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo; ligue o bot em **Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Upar/Chefes + Upar**. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.130

- **Grupo Fixo x troca de servidor:** ao marcar **Grupo Fixo**, a opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o **Comparar servidores e trocar se compensar** fica cinza e bloqueada no painel, pois Grupo Fixo nunca troca de servidor. Ao desmarcar o Grupo Fixo, a opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o volta ao estado normal. O valor salvo ÃƒÆ’Ã‚Â© preservado para quando o modo comum for reativado; no Grupo Fixo o bot jÃƒÆ’Ã‚Â¡ ignora a troca.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.130) em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.129

- **Teto diÃƒÆ’Ã‚Â¡rio de Presa fechado automaticamente:** o aviso `#presaCapBox` (ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œEntendiÃƒÂ¢Ã¢â€šÂ¬Ã‚Â) da CaÃƒÆ’Ã‚Â§ada nÃƒÆ’Ã‚Â£o fica mais cobrindo a tela e travando cliques; o bot clica em `#presaCapOk` e registra no log.
- **Avisos de atualizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o do servidor fechados automaticamente:** os modais `.arcUpdAvBox` do ARC 5.6 (contagem ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œAtualizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o em 10 minutosÃƒÂ¢Ã¢â€šÂ¬Ã‚Â, ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œAtualizando agoraÃƒÂ¢Ã¢â€šÂ¬Ã‚Â com **Agora nÃƒÆ’Ã‚Â£o** / **Entrar mesmo assim**) sÃƒÆ’Ã‚Â£o dispensados para nÃƒÆ’Ã‚Â£o bloquearem a lista de chefes, o campo ou o grupo.
- **Chefes globais validados no host:** com o bot ligado, foco na aba do jogo e esses modais fora do caminho, o modo **Chefes globais** abriu **Combate ao Chefe**, entrou no chefe vivo (Ignotoh) e lutou normalmente. Se o bot estiver parado/minimizado ou a confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de Build estiver presa por um modal, ele nÃƒÆ’Ã‚Â£o abre a lista; agora o modal ÃƒÆ’Ã‚Â© fechado antes.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.129) em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo (ou recarregue as VMs). Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.128

- **Grupo Fixo remodelado (Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Upar / Chefes + Upar):** a opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o **Grupo Fixo** agora tem uma lista editÃƒÆ’Ã‚Â¡vel de jogadores (separados por vÃƒÆ’Ã‚Â­rgula, padrÃƒÆ’Ã‚Â£o Caio, VIRUS, 3nvull, Unm4ker). Quem estÃƒÆ’Ã‚Â¡ na lista fica sempre no mesmo grupo e servidor: o bot nÃƒÆ’Ã‚Â£o troca de servidor, nÃƒÆ’Ã‚Â£o expulsa nenhum nome da lista, corrige lÃƒÆ’Ã‚Â­der fora da lista e forma/convida o grupo aos poucos para a lista convergir.
- **Mapa comum pelo mais fraco:** todos farmam no mesmo mapa atÃƒÆ’Ã‚Â© o integrante mais fraco da lista ter nÃƒÆ’Ã‚Â­vel para o prÃƒÆ’Ã‚Â³ximo. Se ele ganhar o nÃƒÆ’Ã‚Â­vel mas nÃƒÆ’Ã‚Â£o migrar em 15 min, o grupo inteiro permanece no mapa inferior em vez de dividir. O lÃƒÆ’Ã‚Â­der tambÃƒÆ’Ã‚Â©m aguarda o mais fraco migrar antes de puxar os demais.
- **LÃƒÆ’Ã‚Â­der, anÃƒÆ’Ã‚Âºncio e convites:** o lÃƒÆ’Ã‚Â­der (sempre um nome da lista) anuncia o mapa em que o grupo estÃƒÆ’Ã‚Â¡ a cada 10ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“25 min aleatÃƒÆ’Ã‚Â³rios (antes era o mapa futuro a cada 10 min fixos), aceita pedidos compatÃƒÆ’Ã‚Â­veis e convida sempre jogadores do mesmo mapa, inclusive com o grupo jÃƒÆ’Ã‚Â¡ formado pelo novo botÃƒÆ’Ã‚Â£o **Gerenciar grupo** do ARC 5.6. Integrantes fora da lista sÃƒÆ’Ã‚Â£o removidos apÃƒÆ’Ã‚Â³s 15 min contÃƒÆ’Ã‚Â­nuos offline ou em outro servidor (o prazo ÃƒÆ’Ã‚Â© preservado ao recarregar); jogadores online em outro mapa nÃƒÆ’Ã‚Â£o sÃƒÆ’Ã‚Â£o removidos.
- **Grupo comum (sem Grupo Fixo):** procura primeiro o anÃƒÆ’Ã‚Âºncio com o maior nÃƒÆ’Ã‚Âºmero de jogadores, inclusive em outro servidor; revisa a procura a cada 20 min; prioriza farmar no mapa onde estÃƒÆ’Ã‚Â¡ a maior parte do grupo (mapa manual/fixo continua mandando); aceita pedidos por compatibilidade de nÃƒÆ’Ã‚Â­vel; usa o limite real de vagas da party. Corrigido o layout do ARC 5.6: anÃƒÆ’Ã‚Âºncios de mapa vÃƒÆ’Ã‚Âªm sem o prefixo ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œCaÃƒÆ’Ã‚Â§ada:ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â, o anÃƒÆ’Ã‚Âºncio fixo usa `ARC_MAPAS_ABERTOS`/chave `map:portalXX`, e o painel compacto ÃƒÆ’Ã‚Â© aberto antes de gerenciar/expulsar/sair.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.128) em `chrome://extensions` e recarregue a aba do jogo; no painel **Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Upar**, confira os nomes em **Grupo Fixo**. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.127

- **Caixa de Boss do chefe de mapa (ARC 5.6) nÃƒÆ’Ã‚Â£o ficava mais para trÃƒÆ’Ã‚Â¡s:** ao derrotar o chefe de mapa, o jogo abre a arena com a caixa `.cr-boss-box` (ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œclique p/ pegar!ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â) e o botÃƒÆ’Ã‚Â£o ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œVoltar ao mapaÃƒÂ¢Ã¢â€šÂ¬Ã‚Â; o bot antigo sÃƒÆ’Ã‚Â³ caminhava atÃƒÆ’Ã‚Â© o ponto do chefe e saÃƒÆ’Ã‚Â­a sem clicar na caixa, atrasando a volta ao farm. Agora o laÃƒÆ’Ã‚Â§o do Chefes clica na caixa (repetindo atÃƒÆ’Ã‚Â© confirmar) e depois em `#btnMbLootBack` para voltar; o Upar aguarda enquanto a caixa estiver aberta.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.127) em `chrome://extensions` (ou copie para `C:\BOT\arc-hardening` e recarregue a extensÃƒÆ’Ã‚Â£o/aba); o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.44.3 e o OCR ÃƒÆ’Ã‚Â© o mesmo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos ou ouro.
## vtbox.js 3.43.126

- **Habilidades: pontos nÃƒÆ’Ã‚Â£o ficam mais parados em 50+ nas Maestrias:** as ÃƒÆ’Ã‚Âºltimas abas de Maestria (Arcanista/Gladiador) ficavam abaixo da dobra da lista lateral; o clique fÃƒÆ’Ã‚Â­sico nÃƒÆ’Ã‚Â£o trocava a aba e o bot parava de comprar logo apÃƒÆ’Ã‚Â³s o **Mestre do Up**, reservando todos os pontos seguintes. Agora `abrirAba` rola a aba atÃƒÆ’Ã‚Â© a ÃƒÆ’Ã‚Â¡rea visÃƒÆ’Ã‚Â­vel, relÃƒÆ’Ã‚Âª o DOM depois do clique (o jogo recria os botÃƒÆ’Ã‚Âµes a cada troca) e confere se ela ficou ativa antes de desistir; o plano volta a comprar Mente Afiada, Fluxo Arcano, Poder Arcano, Tempestade Arcana, Barreira Arcana e as skills seguintes conforme o nÃƒÆ’Ã‚Â­vel e o ouro.
- **Modal ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œPausar caÃƒÆ’Ã‚Â§ada e enfrentar?ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â no Upar:** com a CaÃƒÆ’Ã‚Â§ada automÃƒÆ’Ã‚Â¡tica ligada, o jogo abre essa confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ao entrar no chefe de mapa. SÃƒÆ’Ã‚Â³ o laÃƒÆ’Ã‚Â§o global do Chefes confirmava, entÃƒÆ’Ã‚Â£o Upar/Chefes + Upar podiam ficar presos no modal atÃƒÆ’Ã‚Â© clicar na mÃƒÆ’Ã‚Â£o. Agora o `tick` do Upar tambÃƒÆ’Ã‚Â©m confirma `#cfmYes` e registra ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œentrando (pausei a CaÃƒÆ’Ã‚Â§ada)ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â.
- **Menu de FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes obstruÃƒÆ’Ã‚Â­do (Monitor de FPS / busca):** o overlay Monitor de FPS por cima do botÃƒÆ’Ã‚Â£o Habilidades interceptava o clique fÃƒÆ’Ã‚Â­sico e travava a confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o da Build 1 (todos os pontos ficavam parados); agora o bot desliga o `pointer-events` do elemento que cobre o botÃƒÆ’Ã‚Â£o por instantes antes do clique. TambÃƒÆ’Ã‚Â©m limpa texto esquecido na busca do Menu de FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes (ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œNada encontradoÃƒÂ¢Ã¢â€šÂ¬Ã‚Â) que escondia os botÃƒÆ’Ã‚Âµes.
- **Idioma do jogo:** se o jogo abrir em outro idioma (ex.: tela de servidor em inglÃƒÆ’Ã‚Âªs), o bot forÃƒÆ’Ã‚Â§a `arc_lang_jogo=pt` e recarrega uma vez; senÃƒÆ’Ã‚Â£o ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œNvÃƒÂ¢Ã¢â€šÂ¬Ã‚Â, ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œPts. rest.ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â e mapas nÃƒÆ’Ã‚Â£o sÃƒÆ’Ã‚Â£o lidos.
- **PoÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de HP/Mana/ResistÃƒÆ’Ã‚Âªncia mais eficaz:** em vez de clicar no botÃƒÆ’Ã‚Â£o da barra (que em chefe/dungeon manual falhava ou atrasava), o bot dispara a tecla fÃƒÆ’Ã‚Â­sica mostrada no slot (`.rcb-k`, ex.: 1/2/3), mantendo o clique como reserva. Em chefe/dungeon a poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© manual; com `Comprar poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes no Magnus` desligado o estoque acaba.
- **DiagnÃƒÆ’Ã‚Â³stico:** o log recente tambÃƒÆ’Ã‚Â©m ÃƒÆ’Ã‚Â© espelhado em `localStorage.vtUltLogs` e a versÃƒÆ’Ã‚Â£o carregada em `vtVersaoLive`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.126) em `chrome://extensions` (ou copie para `C:\BOT\arc-hardening` e reinicie o Chrome/recarregue a aba; extensÃƒÆ’Ã‚Â£o sem compactaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o fica em cache atÃƒÆ’Ã‚Â© recarregar/religar); o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.44.3 e o OCR ÃƒÆ’Ã‚Â© o mesmo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos ou ouro.
## vtbox.js 3.43.118

- **Tumba: bot vai ÃƒÆ’Ã‚Â  cÃƒÆ’Ã‚Â¢mara do chefe mesmo antes de ele nascer:** depois de coletar tudo (79%: Moedas 8/8, BaÃƒÆ’Ã‚Âºs 9/10, SequÃƒÆ’Ã‚Âªncia ÃƒÂ¢Ã…â€œÃ¢â‚¬Å“, sem ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œFaltaÃƒÂ¢Ã¢â€šÂ¬Ã‚Â), o chefe Sekhar ainda nÃƒÆ’Ã‚Â£o estÃƒÆ’Ã‚Â¡ em `_inim` porque sÃƒÆ’Ã‚Â³ nasce ao entrar na cÃƒÆ’Ã‚Â¢mara; o planejador ficava em **ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œsem alvo alcanÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â¡velÃƒÂ¢Ã¢â€šÂ¬Ã‚Â** e pausava por 90 s sem ir enfrentÃƒÆ’Ã‚Â¡-lo. Agora, sem outros objetivos (e sem objetivos em pausa curta), o bot caminha atÃƒÆ’Ã‚Â© `chefePos`; ao entrar na cÃƒÆ’Ã‚Â¢mara o chefe aparece e o combate segue. O baÃƒÆ’Ã‚Âº de vitÃƒÆ’Ã‚Â³ria `B7` continua bloqueado atÃƒÆ’Ã‚Â© `Chefe ÃƒÂ¢Ã…â€œÃ¢â‚¬Å“`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.118) em `chrome://extensions`; o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.44.3 e o OCR ÃƒÆ’Ã‚Â© o mesmo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos ou ouro.

## vtbox.js 3.43.117

- **Tumba: estÃƒÆ’Ã‚Â¡tua fora do trajeto volta para a placa:** quando uma partida anterior deixa uma estÃƒÆ’Ã‚Â¡tua no meio do caminho (ex.: `E1` em `893,2966` em vez de `1040,2960`), `segmentoPeso` nÃƒÆ’Ã‚Â£o achava o trecho gravado e o bot abandonava `W1` para sempre ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â a placa nÃƒÆ’Ã‚Â£o ativava, a porta `p2` ficava fechada e a partida terminava em **ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œsem alvo alcanÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â¡velÃƒÂ¢Ã¢â€šÂ¬Ã‚Â** com 29%. Agora `rotaPesoAjustada` entra no trecho mapeado mais prÃƒÆ’Ã‚Â³ximo por uma linha livre, continuando a rota original atÃƒÆ’Ã‚Â© a placa.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.117) em `chrome://extensions`; o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.44.3 e o OCR ÃƒÆ’Ã‚Â© o mesmo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos ou ouro.

## vtbox.js 3.43.116

- **Tumba: vasos canopo nÃƒÆ’Ã‚Â£o sÃƒÆ’Ã‚Â£o mais perseguidos antes da hora:** os vasos `Q6`ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“`Q9` aparecem na lista de quebrÃƒÆ’Ã‚Â¡veis do mapa, mas **nÃƒÆ’Ã‚Â£o** entram no contador **ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œFalta: N quebrÃƒÆ’Ã‚Â¡veisÃƒÂ¢Ã¢â€šÂ¬Ã‚Â** do HUD e ficam dentro da cÃƒÆ’Ã‚Â¢mara do chefe. O bot ia atÃƒÆ’Ã‚Â© lÃƒÆ’Ã‚Â¡ quebrÃƒÆ’Ã‚Â¡-los com a Build 1, iniciando o chefe cedo (Sekhar jÃƒÆ’Ã‚Â¡ em 46% de vida) e morrendo para mÃƒÆ’Ã‚Âºmias/chefe antes de terminar. Agora sÃƒÆ’Ã‚Â³ quebrÃƒÆ’Ã‚Â¡veis que sÃƒÆ’Ã‚Â£o paredes (blocos que bloqueiam passagem, `Q1`ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“`Q5`) entram na fila enquanto houver parede pendente; os vasos sÃƒÆ’Ã‚Â³ viram alvo se o HUD ainda pedir quebrÃƒÆ’Ã‚Â¡veis sem paredes restantes.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.116) em `chrome://extensions`; o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.44.3 e o OCR ÃƒÆ’Ã‚Â© o mesmo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos ou ouro.

## vtbox.js 3.43.115

- **Entrar na Dungeon depois de um FIM:** quando a entrada falhava 4 vezes e o bot encerrava com ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œNÃƒÆ’Ã‚Â£o consegui entrar na dungeonÃƒÂ¢Ã¢â€šÂ¬Ã‚Â, religar o bot mantinha o contador de erros em 4 e a primeira falha nova encerrava na hora. Agora o contador zera ao pausar e ao terminar, recuperando as 4 tentativas de entrada.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.115) em `chrome://extensions`; o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.44.3 e o OCR ÃƒÆ’Ã‚Â© o mesmo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos ou ouro.

## vtbox.js 3.43.114

- **Tumba: quebrÃƒÆ’Ã‚Â¡veis nÃƒÆ’Ã‚Â£o sÃƒÆ’Ã‚Â£o mais abandonados antes da skill voltar (Build 1):** o bot trocava de posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o apÃƒÆ’Ã‚Â³s **7 s** sem dano, mas a Build 1 (Farm/Upar) tem skills com recarga de **~12ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“13 s**; paredes e selos ficavam com pouca vida (ex.: `Parede de Tijolo` 3/60, `Selo de AnÃƒÆ’Ã‚Âºbis` 12/160) e saÃƒÆ’Ã‚Â­am da fila, terminando em **ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œDungeon sem rota por 90 sÃƒÂ¢Ã¢â€šÂ¬Ã‚Â**. Agora ele segura a posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o por **16 s** (e reinicia o relÃƒÆ’Ã‚Â³gio a cada dano) antes de reposicionar.
- **Apoios alternativos na Tumba:** a exclusÃƒÆ’Ã‚Â£o de posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes jÃƒÆ’Ã‚Â¡ usadas caiu de **20 px** para **12 px**; os apoios da `Q1` ficam num bloco de ~32 px e antes uma ÃƒÆ’Ã‚Âºnica posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o eliminava todas as outras, causando ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œSem acesso para destruir Q1ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â.
- **Retentativa de quebrÃƒÆ’Ã‚Â¡vel:** falha em uma parede agora espera **15 s** antes de voltar ÃƒÆ’Ã‚Â  fila, com atÃƒÆ’Ã‚Â© **4 tentativas** antes de sair de vez (alavanca ou parede nova reinicia as tentativas). O resto da partida continua sem travar; sem nenhum alvo alcanÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â¡vel ainda pausa em 90 s.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.114) em `chrome://extensions`; o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.44.3 e o OCR ÃƒÆ’Ã‚Â© o mesmo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos ou ouro.

## vtbox.js 3.43.113

- **Grupo no HUD compacto novo (`pmq`):** no ARC 5.6 o `#rgpBox` fica `display:none` enquanto a aba lateral **Grupo** (`.pmq-vt2`, `html.pmq-g`) nÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© aberta; mesmo expandido, sozinho o botÃƒÆ’Ã‚Â£o **Achar grupo** ÃƒÆ’Ã‚Â© `.rgp-a-achar` (nÃƒÆ’Ã‚Â£o `.rgp-bt-achar`, que sÃƒÆ’Ã‚Â³ aparece para o lÃƒÆ’Ã‚Â­der com grupo). `expandirPainelGrupo()` agora clica em `.pmq-vt2`/`.pmq-tab-g` quando `html.pmq` estÃƒÆ’Ã‚Â¡ sem `pmq-g`, depois expande pelo `.rgp-rec`/`.rgp-ico` se preciso, e sÃƒÆ’Ã‚Â³ entÃƒÆ’Ã‚Â£o abre **Achar grupo** ou **Criar Grupo**. Assim a busca de grupo, pedidos e convites de jogadores do mesmo mapa voltam a funcionar.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.113) em `chrome://extensions`; o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.44.3. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos ou ouro.

## vtbox.js 3.43.112

- **Grupo voltou a procurar e convidar no campo:** o painel de grupo do jogo nasce recolhido quando o herÃƒÆ’Ã‚Â³i estÃƒÆ’Ã‚Â¡ sozinho (`st.min=true`); nesse estado o botÃƒÆ’Ã‚Â£o **Achar grupo** ÃƒÆ’Ã‚Â© `.rgp-a-achar` (nÃƒÆ’Ã‚Â£o `.rgp-bt-achar`, que sÃƒÆ’Ã‚Â³ aparece para o lÃƒÆ’Ã‚Â­der com grupo) e **Criar Grupo** fica oculto. O bot tentava clicar no botÃƒÆ’Ã‚Â£o errado/oculto e nunca abria a busca nem o convite. Agora `expandirPainelGrupo()` clica em `.rgp-rec`/`.rgp-ico` quando o painel estÃƒÆ’Ã‚Â¡ recolhido, depois abre `.rgp-a-achar` ou `.rgp-bt-achar` e sÃƒÆ’Ã‚Â³ entÃƒÆ’Ã‚Â£o pede grupo, aceita pedidos ou convida jogadores do mesmo mapa com `.rgp-a-criar`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.112) em `chrome://extensions`; o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.44.3. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos ou ouro.

## vtbox.js 3.43.111

- **Chefe preso nÃƒÆ’Ã‚Â£o prende mais o farm:** em Chefes + Upar, quando a lista de chefes estÃƒÆ’Ã‚Â¡ aberta e nenhum chefe pode ser enfrentado nos prÃƒÆ’Ã‚Â³ximos 10 s, o bot lÃƒÆ’Ã‚Âª os contadores `data-ends`/`mm:ss` das linhas dos favoritos, fecha a janela, guarda um timer interno e volta a farmar. A lista sÃƒÆ’Ã‚Â³ ÃƒÆ’Ã‚Â© reaberta perto da libertaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o (cerca de 10 s antes) ou do prÃƒÆ’Ã‚Â³ximo nascimento; sem nenhum horÃƒÆ’Ã‚Â¡rio ÃƒÆ’Ã‚Âºtil, confere de novo em ~30 s em vez de abrir a tela a cada 2 s. Ao entrar ou sair para a arena o timer ÃƒÆ’Ã‚Â© zerado.
- **Anticheat ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â sem `real:0` no CAPTCHA:** iniciar o OCR automÃƒÆ’Ã‚Â¡tico deixa de usar `botao.click()` sintÃƒÆ’Ã‚Â©tico (`isTrusted=false`, que o `acoes_log.js` do jogo registrava como `real:0`); o observador expÃƒÆ’Ã‚Âµe `arcCaptchaIniciarAuto` e o bot chama a funÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o direto. A resposta do CAPTCHA agora espera **0,7ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“2,3 s** apÃƒÆ’Ã‚Â³s o OCR e o clique no campo tem pausa aleatÃƒÆ’Ã‚Â³ria de 90ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“270 ms.
- **Cliques mais humanos:** a ponte AHK varia o ponto do clique dentro do botÃƒÆ’Ã‚Â£o (25%ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“75% do elemento, em vez do centro exato) e o `arc-cliques.ahk` usa pausa e duraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de clique aleatÃƒÆ’Ã‚Â³rias (4ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“18 ms antes, 45ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“115 ms pressionado, em vez de 4/8 ms fixos). **Recarregue/religue o `arc-cliques.ahk` para aplicar a mudanÃƒÆ’Ã‚Â§a do AHK.**
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.111) em `chrome://extensions` e reinicie o `arc-cliques.ahk`; o OCR ÃƒÆ’Ã‚Â© o mesmo. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos ou ouro.

## vtbox.js 3.43.110

- **Chefe global preso entra sÃƒÆ’Ã‚Â³ nos ÃƒÆ’Ã‚Âºltimos 10 s:** a arena nova aceita entrar antes pela lista, mas o bot clicava em **Entrar** assim que o chefe aparecia como **Preso** (ÃƒÆ’Ã‚Â s vezes faltando 2 min). Agora `entradaDoChefeLiberada` consulta o contador `data-ends`/`mm:ss` da linha `.wb-row.preso` e sÃƒÆ’Ã‚Â³ entra quando faltam 10 s ou menos, evitando ficar preso na arena sem alvo.
- **Sem skills enquanto espera a libertaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o:** com `#wbPreso` visÃƒÆ’Ã‚Â­vel ou nas classes `arc-preso`/`arc-cena`, o bot nÃƒÆ’Ã‚Â£o dispara habilidades nem religa o AutomÃƒÆ’Ã‚Â¡tico (Chefes e Upar); mostra **chefe preso: aguardando libertaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o** atÃƒÆ’Ã‚Â© o contador zerar. Depois volta a atacar o chefe/lacaio normalmente.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.110) em `chrome://extensions`; o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.43.92. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos ou ouro.

## vtbox.js 3.43.109

- **ARC 5.6 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â 14 mapas de caÃƒÆ’Ã‚Â§a novos:** a lista do Upar passou a usar as salas **portal71 a portal84** (Clareira do Alvorecer 1ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“30 Ãƒâ€šÃ‚Â· Mata dos Sussurros 31ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“50 Ãƒâ€šÃ‚Â· Catacumbas de Kazan 51ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“80 Ãƒâ€šÃ‚Â· SantuÃƒÆ’Ã‚Â¡rio das Trevas 81ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“100 Ãƒâ€šÃ‚Â· Picos Gelados 101ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“150 Ãƒâ€šÃ‚Â· Cidadela Sombria 151ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“200 Ãƒâ€šÃ‚Â· Salinas Malditas 201ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“250 Ãƒâ€šÃ‚Â· Geleira Eterna 251ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“300 Ãƒâ€šÃ‚Â· Forja do Abismo 301ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“350 Ãƒâ€šÃ‚Â· Trono do Caos 351ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“400 Ãƒâ€šÃ‚Â· Jardins Celestes 401ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“450 Ãƒâ€šÃ‚Â· Floresta de Cristal 451ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“500 Ãƒâ€šÃ‚Â· OssÃƒÆ’Ã‚Â¡rio dos TitÃƒÆ’Ã‚Â£s 501ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“550 Ãƒâ€šÃ‚Â· Fenda do Vazio 551ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“600). ConfiguraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes salvas com mapa fixo antigo (`portal4`ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦`portal99`) migram para a sala nova; `farmPocoesMapa` padrÃƒÆ’Ã‚Â£o vira `portal71` e spot salvo de mapa antigo ÃƒÆ’Ã‚Â© descartado.
- **Arena nova de chefe global (worldboss.js):** o ataque agora ÃƒÆ’Ã‚Â© por clique no chefe/lacaio (`#world .pz-boss`, `.pz-mob.wb-mob`). O bot clica no lacaio enquanto o chefe estÃƒÆ’Ã‚Â¡ imune e no chefe quando estÃƒÆ’Ã‚Â¡ livre, espera o estado **Preso** (`#wbPreso`/cena) e reconhece o nome pelo HUD novo `#wbHud .wb-hud-name`. Entrar antes pelo botÃƒÆ’Ã‚Â£o **Entrar** da lista (`wb-row.preso`) continua funcionando; a participaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o na roleta ÃƒÆ’Ã‚Â© mantida atacando ao longo da luta.
- **Novos avisos que cobriam o jogo:** o bot fecha o aviso de atualizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o `#patchOverlay` (**Entendi**, uma vez por versÃƒÆ’Ã‚Â£o), o aviso de aba descartada `#arcAbaDescartada` e o painel de perfil `#arcPerfil` antes de continuar.
- **CAPTCHA/desafio de entrada de chefe:** o observador conclui o desafio tambÃƒÆ’Ã‚Â©m em Chefes globais, Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o/Pescaria, Evento e Chefes de mapa sem exigir arena, e uma falha da ponte AHK passa a ser retentÃƒÆ’Ã‚Â¡vel em vez de encerrar a sessÃƒÆ’Ã‚Â£o. O desafio numÃƒÆ’Ã‚Â©rico **ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œConfirme que ÃƒÆ’Ã‚Â© vocÃƒÆ’Ã‚ÂªÃƒÂ¢Ã¢â€šÂ¬Ã‚Â** do `desafio_chefe.js` usa o mesmo fluxo de OCR.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.109) em `chrome://extensions`; o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.43.92. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos ou ouro.

## vtbox.js 3.43.108

- **Agenda dinÃƒÆ’Ã‚Â¢mica de chefes em Chefes + Upar:** nova opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o **Agenda dinÃƒÆ’Ã‚Â¢mica de chefes (sortear blocos de tempo)** em **Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Chefes + Upar**. Informe o tempo total diÃƒÆ’Ã‚Â¡rio (1h a 15h, em mÃƒÆ’Ã‚Âºltiplos de 30 min) e o bot sorteia blocos de 1h a 3h, separados por pausas de 30 min a 3h, somando exatamente o total. Fora dos blocos volta ao farm e nÃƒÆ’Ã‚Â£o abre a lista de chefes. O sorteio ÃƒÆ’Ã‚Â© determinÃƒÆ’Ã‚Â­stico por dia e configuraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o (sobrevive a F5), fica salvo em `chefesDinamico`, `chefesDinamicoMin` e `chefesDinamicoDistribuicao`, e aparece no painel como **Hoje: ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦**.
- **DistribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o padrÃƒÆ’Ã‚Â£o 70/30:** por padrÃƒÆ’Ã‚Â£o 70% do tempo fica entre 05:00 e 00:00 e 30% na madrugada (00:00ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“05:00). A subopÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o **NÃƒÆ’Ã‚Â£o realizar pela madrugada** concentra 100% entre 05:00 e 00:00; **Sortear aleatoriamente durante todo o dia** libera qualquer horÃƒÆ’Ã‚Â¡rio. Marcar uma deixa a outra cinza e desmarcada; com a agenda dinÃƒÆ’Ã‚Â¢mica ligada, as faixas manuais e o horÃƒÆ’Ã‚Â¡rio por nome do chefe ficam cinza e nÃƒÆ’Ã‚Â£o clicÃƒÆ’Ã‚Â¡veis (o sorteio dinÃƒÆ’Ã‚Â¢mico tem prioridade).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.108) em `chrome://extensions`; o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.43.92. Sem mudanÃƒÆ’Ã‚Â§as em builds, pontos ou ouro.

## vtbox.js 3.43.107

- **CAPTCHA automÃƒÆ’Ã‚Â¡tico volta a iniciar sozinho:** o botÃƒÆ’Ã‚Â£o **Iniciar automÃƒÆ’Ã‚Â¡tico** da aba CAPTCHA fica oculto (`display:none`) e o clique fÃƒÆ’Ã‚Â­sico do AHK nÃƒÆ’Ã‚Â£o encontrava retÃƒÆ’Ã‚Â¢ngulo nele; o monitoramento achava que tinha iniciado, mas a sessÃƒÆ’Ã‚Â£o continuava encerrada e o CAPTCHA pausava o bot para sempre. Agora o prÃƒÆ’Ã‚Â³prio DOM aciona o botÃƒÆ’Ã‚Â£o oculto ao ligar o bot ou a cada verificaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de OCR.
- **CAPTCHA preso hÃƒÆ’Ã‚Â¡ mais de 10 min recarrega a pÃƒÆ’Ã‚Â¡gina:** antes o bot ficava em ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œCAPTCHA na tela: aguardando vocÃƒÆ’Ã‚ÂªÃƒÂ¢Ã¢â€šÂ¬Ã‚Â indefinidamente e o mecanismo de recarga era ignorado com CAPTCHA na tela. Agora, se o desafio continuar aberto por 10 min, a pÃƒÆ’Ã‚Â¡gina ÃƒÆ’Ã‚Â© recarregada para o OCR automÃƒÆ’Ã‚Â¡tico tentar de novo (respeitando os limites de recarga existentes).
- **Chefes + Upar conclui o CAPTCHA sem exigir arena de chefe:** o observador passou a considerar o CAPTCHA resolvido tambÃƒÆ’Ã‚Â©m nesse modo quando ele aparece no campo, em vez de esperar uma entrada de arena que nÃƒÆ’Ã‚Â£o vai acontecer.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.107) em `chrome://extensions`; o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.43.92.

## vtbox.js 3.43.106

- **Clique no chÃƒÆ’Ã‚Â£o (Minas/PraÃƒÆ’Ã‚Â§a) com o painel aberto:** `cliqueMundo` e `cliquePonto` agora desligam `pointer-events` do painel do bot por 320 ms quando o ponto projetado cai debaixo dele, como jÃƒÆ’Ã‚Â¡ fazia nos cliques de botÃƒÆ’Ã‚Â£o. Antes o clique fÃƒÆ’Ã‚Â­sico acertava o painel em vez do canvas: o herÃƒÆ’Ã‚Â³i nÃƒÆ’Ã‚Â£o andava atÃƒÆ’Ã‚Â© a entrada da mina (ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œfalha de deslocamentoÃƒÂ¢Ã¢â€šÂ¬Ã‚Â), nÃƒÆ’Ã‚Â£o minerava o Ferro e o pepita ficava em 0 lotes/0 pepitas.
- **Clique atravessa o painel mesmo com filhos interativos:** `desligarPainel` desliga `pointer-events` da raiz e de todos os descendentes do painel por 320 ms (antes sÃƒÆ’Ã‚Â³ a raiz era desligada; filhos com `pointer-events:auto`, como o cabeÃƒÆ’Ã‚Â§alho do painel, continuavam engolindo o clique em itens do menu como ProfissÃƒÆ’Ã‚Âµes).
- **Jazida do radar recusada sob o painel:** `campo` exigia que o `elementFromPoint` da pÃƒÆ’Ã‚Â¡gina devolvesse o iframe; com o painel do bot aberto o topo ÃƒÆ’Ã‚Â© o painel, entÃƒÆ’Ã‚Â£o retornava `false` sem clicar, bloqueava a rocha por 10 s e o pepita ficava em ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œFerro na tela ocupadoÃƒÂ¢Ã¢â€šÂ¬Ã‚Â com 0 lotes. Agora aceita a cobertura do painel (que ÃƒÆ’Ã‚Â© desligado por 320 ms em `cliquePonto`/`liberarPonto`) e clica no pixel da rocha normalmente.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.106) em `chrome://extensions`; o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.43.92.

## vtbox.js 3.43.105

- **Menu fechado nÃƒÆ’Ã‚Â£o conta mais como aberto:** `visivel` agora exige o centro do elemento dentro da janela. Antes os itens `.rtp-*` fora da tela (Menu de FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes fechado) passavam como visÃƒÆ’Ã‚Â­veis e `garantirBuild` clicava em Habilidades sem abrir o Menu, deixando o pepita em ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œligadoÃƒÂ¢Ã¢â€šÂ¬Ã‚Â sem agir depois do F5.
- **Menu novo: ProfissÃƒÆ’Ã‚Âµes fora da tela:** o Menu de FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes novo mantÃƒÆ’Ã‚Â©m os itens fora do viewport no DOM (ex.: `ProfissÃƒÆ’Ã‚Âµes` em x=1969 com a janela em 1920 px). O bot sÃƒÆ’Ã‚Â³ clica em item realmente dentro da tela e, se precisar, filtra pela busca do menu com digitaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o fÃƒÆ’Ã‚Â­sica (`Prof`), trazendo o item para o topo; antes clicava fora da tela e o pepita/MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o pausava em ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œSem resposta em Menu ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ ProfissÃƒÆ’Ã‚ÂµesÃƒÂ¢Ã¢â€šÂ¬Ã‚Â.
- **Minerar (pepita) sem picareta:** quando a ficha diz ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œSem picaretaÃƒÂ¢Ã¢â€šÂ¬Ã‚Â, o bot agora abre **Menu ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ ServiÃƒÆ’Ã‚Â§os ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Grumbar** pela interface (com busca se necessÃƒÆ’Ã‚Â¡rio) e clica em **Comprar picareta**; antes fechava a ficha, andava atÃƒÆ’Ã‚Â© a PraÃƒÆ’Ã‚Â§a e parava com ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œAbra ProfissÃƒÆ’Ã‚Âµes com o Grumbar na PraÃƒÆ’Ã‚Â§a (114,42)ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.105) em `chrome://extensions`; o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.43.92.

## vtbox.js 3.43.103

- **OpÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o duplicada removida de FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes:** **Evoluir de Tier sozinho** saiu da aba **FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes**; o controle ÃƒÆ’Ã‚Âºnico agora ÃƒÆ’Ã‚Â© o switch **Evoluir de Tier automaticamente** em **Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Upar** e **Chefes + Upar**. A preferÃƒÆ’Ã‚Âªncia continua a mesma em `vtCfg.evoluirTier`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.103) em `chrome://extensions`; o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.43.92.

## vtbox.js 3.43.102

- **Switch de evoluÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de Tier na tela do modo:** em **Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Upar** e **Chefes + Upar** aparece **Evoluir de Tier automaticamente (Nv 100/200/400/600)**. Ligado, o bot evolui sozinho ao chegar ao nÃƒÆ’Ã‚Â­vel mÃƒÆ’Ã‚Â¡ximo; desligado, fica no nÃƒÆ’Ã‚Â­vel mÃƒÆ’Ã‚Â¡ximo atÃƒÆ’Ã‚Â© vocÃƒÆ’Ã‚Âª evoluir manualmente. A mudanÃƒÆ’Ã‚Â§a ÃƒÆ’Ã‚Â© salva na hora em `vtCfg` (`evoluirTier`), sem pausar nem recarregar, e ÃƒÆ’Ã‚Â© a mesma preferÃƒÆ’Ã‚Âªncia de **FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Evoluir de Tier sozinho**.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.102) em `chrome://extensions`; o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.43.92.

## vtbox.js 3.43.101

- **Teleporte entre regiÃƒÆ’Ã‚Âµes apÃƒÆ’Ã‚Â³s evoluir de Tier:** a lista de mapas do jogo agora ÃƒÆ’Ã‚Â© por regiÃƒÆ’Ã‚Âµes com setas `.amu-seta.esq/.dir` (nÃƒÆ’Ã‚Â£o tem mais `.amu-pags`). Depois de evoluir para T2 o personagem volta ao Nv 1 mas continua no mapa antigo (ex.: SantuÃƒÆ’Ã‚Â¡rio das Trevas, RegiÃƒÆ’Ã‚Â£o 4); a lista abria na RegiÃƒÆ’Ã‚Â£o 4 e `selecionarNaLista` nÃƒÆ’Ã‚Â£o achava Clareira do Alvorecer, entÃƒÆ’Ã‚Â£o o Upar ficava preso no mapa de Nv 98ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“100 caÃƒÆ’Ã‚Â§ando com Nv 1. Agora ele navega as setas atÃƒÆ’Ã‚Â© a regiÃƒÆ’Ã‚Â£o do mapa destino e teleporta.
- **EvoluÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de Tier destravada (Nv 100/200/400/600):** o GrimÃƒÆ’Ã‚Â³rio aberto (`#grimTela`) cobre o jogo inteiro e nÃƒÆ’Ã‚Â£o era fechado pelo bot; agora `fecharPopups` e `fecharJanelasPresas` fecham pelo `.gr-x` antes de qualquer menu. `evoluirTier` tambÃƒÆ’Ã‚Â©m fecha o GrimÃƒÆ’Ã‚Â³rio, espera o Menu abrir (atÃƒÆ’Ã‚Â© 3,7 s) e tenta clicar em EvoluÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o duas vezes, verificando a janela antes de desistir; antes ficava repetindo ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œa janela de EvoluÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o nÃƒÆ’Ã‚Â£o abriuÃƒÂ¢Ã¢â€šÂ¬Ã‚Â e o personagem passava minutos no nÃƒÆ’Ã‚Â­vel mÃƒÆ’Ã‚Â¡ximo sem XP.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.101) em `chrome://extensions`; o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.43.92.

## vtbox.js 3.43.99

- **HorÃƒÆ’Ã‚Â¡rio dos chefes sÃƒÆ’Ã‚Â³ limita Chefes + Upar:** em Chefes globais, MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o/Pescaria com chefes e Evento, o favorito vivo ÃƒÆ’Ã‚Â© sempre procurado mesmo fora das faixas configuradas; antes `chefeNaJanela` aplicava as faixas em todos os modos e o bot ficava em ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œaguardando um chefe favorito nascerÃƒÂ¢Ã¢â€šÂ¬Ã‚Â com o botÃƒÆ’Ã‚Â£o Entrar disponÃƒÆ’Ã‚Â­vel.
- **Observador de CAPTCHA com proteÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ao montar:** falha ao montar o painel agora fica registrada em `__obsErr` e no console, sem interromper o restante da extensÃƒÆ’Ã‚Â£o.
- **CAPTCHA resolvido nÃƒÆ’Ã‚Â£o fica mais pausado pelo prÃƒÆ’Ã‚Â³prio Observador:** o clique fÃƒÆ’Ã‚Â­sico que o Observador dÃƒÆ’Ã‚Â¡ no botÃƒÆ’Ã‚Â£o do bot para pausÃƒÆ’Ã‚Â¡-lo durante o desafio era confundido com pausa do operador (`pausa_pelo_operador`) e o ensaio ficava parado mesmo apÃƒÆ’Ã‚Â³s o jogo aceitar a resposta; agora, nos estados de CAPTCHA, desligar o bot nÃƒÆ’Ã‚Â£o marca pausa do operador (sÃƒÆ’Ã‚Â³ marca quando o estado ÃƒÆ’Ã‚Â© `rodando`). Depois de entrar na arena o Observador libera o bot e retoma sozinho.
- **Janela de Equipamento aberta nÃƒÆ’Ã‚Â£o bloqueia mais a entrada no chefe:** se `#rivOverlay` ficar aberta por cima da lista (por exemplo, a venda perdeu o foco no meio), `procurarChefe` fecha pelo `.riv-x` antes de clicar ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œEntrarÃƒÂ¢Ã¢â€šÂ¬Ã‚Â; antes o clique batia no cabeÃƒÆ’Ã‚Â§alho do Equipamento e o status ficava repetindo ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œchefe favorito no campo: entrandoÃƒÂ¢Ã¢â€šÂ¬Ã‚Â.

- **Cliques fÃƒÆ’Ã‚Â­sicos com painel lateral/DevTools ancorado ÃƒÆ’Ã‚Â  direita:** `paraTela` nÃƒÆ’Ã‚Â£o soma mais meia sobra horizontal inexistente quando `innerWidth` ÃƒÆ’Ã‚Â© menor que `outerWidth` (painel lateral aberto), nem perde o deslocamento da barra do Chrome; antes o clique do AHK caÃƒÆ’Ã‚Â­a ~193 px ÃƒÆ’Ã‚Â  direita e ~95 px acima do alvo, e botÃƒÆ’Ã‚Âµes como o Menu do jogo nÃƒÆ’Ã‚Â£o abriam.
- **Chefes globais volta a abrir a lista:** o bot sÃƒÆ’Ã‚Â³ clica no botÃƒÆ’Ã‚Â£o ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œAbrirÃƒÂ¢Ã¢â€šÂ¬Ã‚Â do painel HUD de Chefes de Mundo quando ele estÃƒÆ’Ã‚Â¡ visÃƒÆ’Ã‚Â­vel; com o painel recolhido, abre o Menu ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Chefes (ou clica numa linha/`#wbxStage` do painel) para abrir o Combate ao Chefe, em vez de clicar para sempre no `#btnWorldBoss` oculto.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.99) em `chrome://extensions`; o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.43.92.

## vtbox.js 3.43.96

- **Mapa-MÃƒÆ’Ã‚Âºndi da CaÃƒÆ’Ã‚Â§ada preso nÃƒÆ’Ã‚Â£o bloqueia mais o Upar:** `fecharJanelasPresas` agora fecha `#panelMapa` pelo botÃƒÆ’Ã‚Â£o ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œVoltar ÃƒÆ’Ã‚Â  cidadeÃƒÂ¢Ã¢â€šÂ¬Ã‚Â (`#btnHuntBackCity`) quando ele fica aberto cobrindo o mapa; antes o Upar registrava ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œTeleporte Ãƒâ€šÃ‚Â· a lista de mapas nÃƒÆ’Ã‚Â£o abriuÃƒÂ¢Ã¢â€šÂ¬Ã‚Â e ficava parado na Pescaria/Enseada.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.96) em `chrome://extensions`; o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.43.92.

## vtbox.js 3.43.95

- **Pescaria destravada apÃƒÆ’Ã‚Â³s ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œCaÃƒÆ’Ã‚Â§ada encerradaÃƒÂ¢Ã¢â€šÂ¬Ã‚Â:** quando o resultado da CaÃƒÆ’Ã‚Â§ada (`#btnHuntAgain` / `#panelHunt.hunt-solto`) estÃƒÆ’Ã‚Â¡ aberto, `pararOndasParaAtividade` fecha a janela pelo `.hs-x` (ou ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œVoltar ao mapaÃƒÂ¢Ã¢â€šÂ¬Ã‚Â) e considera a CaÃƒÆ’Ã‚Â§ada parada, em vez de clicar ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œPararÃƒÂ¢Ã¢â€šÂ¬Ã‚Â da HUD compacta para sempre e ficar em ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œConfirmando que a CaÃƒÆ’Ã‚Â§ada parouÃƒÂ¢Ã¢â€šÂ¬Ã‚Â.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.95) em `chrome://extensions`; o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.43.92.

## vtbox.js 3.43.94

- **Barra nÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© mais reorganizada para o preset errado ao iniciar:** aplicar um preset na aba Builds nÃƒÆ’Ã‚Â£o sobrescreve mais a preferÃƒÆ’Ã‚Âªncia global ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œObjetivo da barraÃƒÂ¢Ã¢â€šÂ¬Ã‚Â (fica **AutomÃƒÆ’Ã‚Â¡tico**, seguindo o modo/build ativo). Antes, aplicar Build 2 na Pescaria deixava o objetivo salvo como `dg`, e no prÃƒÆ’Ã‚Â³ximo F5 o Upar reorganizava a barra para DG durante a inicializaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o (podendo perder skills). A preferÃƒÆ’Ã‚Âªncia global existente volta para `auto` ao atualizar esta versÃƒÆ’Ã‚Â£o.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.94) em `chrome://extensions`; o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.43.92.

## vtbox.js 3.43.93

- **Conquistas pelo Menu sem erro:** corrigido `todos is not defined` em `resgatarConquistas` (Upar usava helper do Chefes); agora usa `Array.from(document.querySelectorAll('button.rtp-menu'))` e abre pelo botÃƒÆ’Ã‚Â£o `.rtp-conquistas`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.93); o AHK ÃƒÆ’Ã‚Â© o mesmo da 3.43.92.

## vtbox.js 3.43.92

- **Teclas pendentes preservadas atÃƒÆ’Ã‚Â© o AHK confirmar a liberaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o:** `teclaUp` sÃƒÆ’Ã‚Â³ remove a tecla de `presas` apÃƒÆ’Ã‚Â³s resposta 2xx; `liberarTeclas` sÃƒÆ’Ã‚Â³ limpa depois do `L` confirmado, mantÃƒÆ’Ã‚Â©m as pendÃƒÆ’Ã‚Âªncias em falha/timeout e o watchdog tenta de novo. No AHK, `L` sÃƒÆ’Ã‚Â³ tira da lista a tecla cujo `SendInput` de soltura deu certo e um `K` com keyup falho registra a tecla para soltar depois.
- **Sem fallbacks diretos nas aÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes do jogo:** removidos `setVtBarra` (barra sÃƒÆ’Ã‚Â³ pela HUD fÃƒÆ’Ã‚Â­sica), `VT_MP.auto`, `VT_MP.vaiPara`, `ARC_PESCA_MAPA.comeca/acao/para` (Pescaria inicia clicando no alvo do pesqueiro no canvas, lanÃƒÆ’Ã‚Â§a/fisga/puxa/puxa por `.ph-acao` e para por `.ph-sair`), `ARC_PARTY.kick/invite/leave` (expulsar pelo Gerenciar grupo, convidar pelo Criar Grupo/Convite, sair por Sair do grupo), `ARC_RGP_ACHAR.abrir/fechar`, `ARC_SERVIDORES.abrir`, `ARC_PROF.abrir`, `ARC_CONQ.abrir`, `conq.fechar` e setter direto de input (preÃƒÆ’Ã‚Â§o do Valtor, coordenadas do mapa, anÃƒÆ’Ã‚Âºncio da PT e CAPTCHA usam clique + teclado fÃƒÆ’Ã‚Â­sico).
- **Servidor, profissÃƒÆ’Ã‚Âµes e anÃƒÆ’Ã‚Âºncio de PT:** abertura pelo Menu ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Servidor/ProfissÃƒÆ’Ã‚Âµes via clique; seleÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o do mapa e recado do anÃƒÆ’Ã‚Âºncio por seleÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o/teclado fÃƒÆ’Ã‚Â­sicos.
- **`cliqueMundo` corrigido:** converte a coordenada de `vaiPara` (dados = interno ÃƒÆ’Ã¢â‚¬â€ ks) para a cÃƒÆ’Ã‚Â¢mera interna antes de projetar no canvas; antes o clique fÃƒÆ’Ã‚Â­sico caÃƒÆ’Ã‚Â­a 1,3ÃƒÆ’Ã¢â‚¬â€ longe do alvo.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.92) em `chrome://extensions` e reinicie o `arc-cliques.ahk` (mudou a soltura de teclas pendentes).

## arc-cliques.ahk (sem mudanÃƒÆ’Ã‚Â§a no vtbox.js)

- **Campo de coordenada do mapa nÃƒÆ’Ã‚Â£o concatena mais:** o comando `T` (digitar) agora limpa o campo focado com `End` + 12 `Backspace` fÃƒÆ’Ã‚Â­sicos antes de `SendText`, em vez de `Ctrl+A` por `SendInput` (que nÃƒÆ’Ã‚Â£o selecionava o texto nos inputs do jogo e fazia `114` + `50` virar `11504`, deixando o bot parado na entrada do mapa soltando buffs). Afeta tambÃƒÆ’Ã‚Â©m preÃƒÆ’Ã‚Â§o do Valtor, CAPTCHA e chat, que passam a substituir o conteÃƒÆ’Ã‚Âºdo do campo.
- **Para atualizar:** reinicie o `arc-cliques.ahk` (ou o `Iniciar-Bot.bat`); nÃƒÆ’Ã‚Â£o precisa recarregar a extensÃƒÆ’Ã‚Â£o.

## vtbox.js 3.43.91

- **Ajuste fÃƒÆ’Ã‚Â­sico da barra com retentativa e espera do seletor:** cada remoÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o/atribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o confere o slot, tenta de novo uma vez se o seletor ou o menu de contexto nÃƒÆ’Ã‚Â£o responder, e espera o seletor `.rcbp-ico` fechar antes de ir ao prÃƒÆ’Ã‚Â³ximo slot; evita perder uma skill (ex.: Portas do Infinito) quando o clique seguinte caÃƒÆ’Ã‚Â­a no seletor ainda aberto.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.91) em `chrome://extensions`.

## vtbox.js 3.43.90

- **Barra na ordem real do jogo:** a HUD usa as teclas `[4,5,6,7,Q,E,Z,X]`, mas `ArcChar.vtBarraOf()` devolve os slots na ordem interna `[Q,E,4,5,6,7,Z,X]`. A conferÃƒÆ’Ã‚Âªncia e o ajuste agora convertem entre as duas ordens; antes o buff podia ir para a tecla errada e o bot dizia ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œOKÃƒÂ¢Ã¢â€šÂ¬Ã‚Â numa barra fora do preset.
- **Clique direito sob o painel:** `menuContexto` usa a mesma liberaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de cobertura do clique esquerdo (painel do bot/HUD da CaÃƒÆ’Ã‚Â§ada) por um instante; antes o botÃƒÆ’Ã‚Â£o direito na barra podia acertar o painel aberto.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.90) em `chrome://extensions`.

## vtbox.js 3.43.89

- **Ajuste fÃƒÆ’Ã‚Â­sico da barra mais seguro:** antes de mexer na barra, fecha a janela de Equipamento/InventÃƒÆ’Ã‚Â¡rio (`#rivOverlay`) pelo X fÃƒÆ’Ã‚Â­sico, que podia cobrir os slots Z/X e fazer o clique cair no Cofre; se nÃƒÆ’Ã‚Â£o houver X, libera o `pointer-events` do overlay por alguns segundos.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.89) em `chrome://extensions` (e reinicie o `arc-cliques.ahk` se ainda nÃƒÆ’Ã‚Â£o reiniciou desde a 3.43.88).

## vtbox.js 3.43.88 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â auditoria de aÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes, foco e ponte AHK

- **Teclas presas:** tecla segurada agora ÃƒÆ’Ã‚Â© solta ao pausar, perder o foco, trocar de aba, fechar/recarregar a pÃƒÆ’Ã‚Â¡gina, no watchdog de foco e no encerramento do AutoHotkey. O `keyup` nÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© mais descartado sem foco; a ponte tem `liberarTeclas()` (comando `L` no AHK) que solta todas sem ativar janela.
- **Pausa temporÃƒÆ’Ã‚Â¡ria do humanizador:** nÃƒÆ’Ã‚Â£o grava mais `ligado=false` em `cfg`; usa portÃƒÆ’Ã‚Â£o temporÃƒÆ’Ã‚Â¡rio em `canAct/enabled`. Uma parada manual (F8/botÃƒÆ’Ã‚Â£o) nÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© desfeita nem religada pelo timeout.
- **Limites de cura preservados:** o humanizador deixou de trocar os limites efetivos de HP/MP pelos aleatÃƒÆ’Ã‚Â³rios 58ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“76 / 40ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“62; usa exatamente os valores configurados pelo jogador.
- **Ponte AHK mais rÃƒÆ’Ã‚Â­gida:** `SendInput` ÃƒÆ’Ã‚Â© verificado (HTTP 200 sÃƒÆ’Ã‚Â³ quando o Windows aceitou o evento); coordenadas fora da tela e comandos atrasados (timestamp > 600 ms) sÃƒÆ’Ã‚Â£o recusados; `keyup` e liberaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o nÃƒÆ’Ã‚Â£o dependem de foco; novo comando `T` digita texto com Ctrl+A + `SendText`; o AHK registra teclas seguradas e as solta no encerramento. Sem fallback sintÃƒÆ’Ã‚Â©tico algum.
- **AÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes do jogo centralizadas na ponte:** Automatico do jogo (F fÃƒÆ’Ã‚Â­sico) em Dungeons, PerseguiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, Aprendizado e baÃƒÆ’Ã‚Âº de chefe; movimento no chÃƒÆ’Ã‚Â£o/clique no mundo via cÃƒÆ’Ã‚Â¢mera (PerseguiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, baÃƒÆ’Ã‚Âº de chefe e mineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o); Pescaria lanÃƒÆ’Ã‚Â§a/fisga/puxa pelo botÃƒÆ’Ã‚Â£o `.ph-acao` e para por `.ph-sair` (iniciar no pesqueiro ainda usa `ARC_PESCA_MAPA.comeca`); barra de skills organizada por cliques fÃƒÆ’Ã‚Â­sicos na HUD em vez de `setVtBarra` direto; coordenadas do mapa e preÃƒÆ’Ã‚Â§o no Valtor digitados por teclado fÃƒÆ’Ã‚Â­sico; CAPTCHA respondido digitando no campo; chat de Grupo enviado pela janela de chat; Mochila/Equipamentos abertos e fechados por clique, Conquistas pelo Menu, Achar grupo por `.rgp-bt-achar`, servidor por Menu ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Servidor, saÃƒÆ’Ã‚Â­da do grupo por `.rgp-bt-sair` + confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o; fallback de teleporte nÃƒÆ’Ã‚Â£o usa mais `ARC_PORTAL.irMapa()` direto.
- **DocumentaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o:** Windows descrito como **entrada do Windows via AutoHotkey** (`SendInput`), sem prometer entrada fÃƒÆ’Ã‚Â­sica de hardware nem indetectabilidade.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.88) em `chrome://extensions` ou no Tampermonkey, reinicie o `arc-cliques.ahk` (novos comandos `T`/`L`) e dÃƒÆ’Ã‚Âª F5 no jogo.

## vtbox.js 3.43.87

- **Pescador do preset de ouro (Build 2) mais enxuto:** o ouro da pescaria vem sÃƒÆ’Ã‚Â³ do **Mestre das ÃƒÆ’Ã‚Âguas** (6% por pescaria de 100 + 15ÃƒÆ’Ã¢â‚¬â€nÃƒÆ’Ã‚Â­vel; peixe, Siri e CamarÃƒÆ’Ã‚Â£o sÃƒÆ’Ã‚Â£o trofÃƒÆ’Ã‚Â©us sem valor de ouro). O plano agora compra **PaciÃƒÆ’Ã‚Âªncia 5** (9 pts, ÃƒÂ¢Ã‹â€ Ã¢â‚¬â„¢25% de espera ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ mais lanÃƒÆ’Ã‚Â§amentos/hora), **Linha Forte 5** (9 pts, faixa verde maior) e **Pesca Farta 2** (2 pts) = os **20 pts** exigidos pela ÃƒÆ’Ã‚Â¡rvore, e **Mestre das ÃƒÆ’Ã‚Âguas** (5 pts) no Nv 40 = **25 pts** no Pescador (antes eram 41). **Isca Certeira** sai (o bot fisga em milissegundos) e **Faro de Raridade** continua fora (sÃƒÆ’Ã‚Â³ trofÃƒÆ’Ã‚Â©u). Os 16 pontos liberados vÃƒÆ’Ã‚Â£o para Delver/Arcanista e para o T2.
- **AtenÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o:** o bot nÃƒÆ’Ã‚Â£o remove pontos jÃƒÆ’Ã‚Â¡ gastos. Se a Build 2 jÃƒÆ’Ã‚Â¡ tiver Pescador cheio (41 pts), resete a ÃƒÆ’Ã‚Â¡rvore do Pescador manualmente no jogo e use **Builds ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Usar esta build agora** para comprar os 25 pts otimizados.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.87) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Gasta pontos/ouro sÃƒÆ’Ã‚Â³ ao clicar em ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œUsar esta build agoraÃƒÂ¢Ã¢â€šÂ¬Ã‚Â.

## vtbox.js 3.43.86

- **Salvar a build de Pescaria/Dungeon nÃƒÆ’Ã‚Â£o mexe mais no preset do Upar:** o preset global de pontos (Farm, DG, PvP) sÃƒÆ’Ã‚Â³ ÃƒÆ’Ã‚Â© gravado quando o modo atual ÃƒÆ’Ã‚Â© Upar ou Chefes + Upar; nos demais modos a aba Builds salva apenas a build do modo. Antes, aplicar a Build 2 estando na Pescaria trocava o preset do Upar de Farm para DG.
- **Status e ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œSalvo agoraÃƒÂ¢Ã¢â€šÂ¬Ã‚Â atualizam ao fim:** depois de ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œUsar esta build agoraÃƒÂ¢Ã¢â€šÂ¬Ã‚Â, a aba Builds redesenha a configuraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o salva e o resultado final (pontos, ouro e barra).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.86) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.85

- **PrÃƒÆ’Ã‚Â©via da aba Builds acompanha a escolha:** ao trocar ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œBuild do jogoÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ou ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œPreset de pontosÃƒÂ¢Ã¢â€šÂ¬Ã‚Â, a seÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œConferir o planoÃƒÂ¢Ã¢â€šÂ¬Ã‚Â passa a mostrar o mesmo plano (Build 2 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ DG + Pescaria, Build 3 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ PvP, Build 1 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Farm/World Boss) e a classe real do herÃƒÆ’Ã‚Â³i, sem precisar mexer no seletor de baixo.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.85) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.84

- **Classe correta no plano e na distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o:** o campo do jogo usa `classe=mago`, que nÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© o nome interno `magico`; a aba Builds caÃƒÆ’Ã‚Â­a em Sacerdotisa e calculava o plano errado para o MÃƒÆ’Ã‚Â¡gico. Agora a classe ÃƒÆ’Ã‚Â© lida de `ArcChar.activeKey()` (com apelidos `mago ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ magico` e `ceifador ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ heroifoice`) tanto na conferÃƒÆ’Ã‚Âªncia quanto na preparaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o da build.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.84) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro alÃƒÆ’Ã‚Â©m do clique em ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œUsar esta build agoraÃƒÂ¢Ã¢â€šÂ¬Ã‚Â.

## vtbox.js 3.43.83

- **Aba Builds mais simples e explicativa:** reorganizada em trÃƒÆ’Ã‚Âªs partes numeradas ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â **Como o bot usa as builds** (explica Build 1/2/3 e que o bot nÃƒÆ’Ã‚Â£o reseta ÃƒÆ’Ã‚Â¡rvore), **1 Ãƒâ€šÃ‚Â· Escolher build e preset** (seletores ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œBuild do jogoÃƒÂ¢Ã¢â€šÂ¬Ã‚Â e ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œPreset de pontosÃƒÂ¢Ã¢â€šÂ¬Ã‚Â, com descriÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o do preset, opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de salvar no modo atual) e **2 Ãƒâ€šÃ‚Â· Conferir o plano** / **3 Ãƒâ€šÃ‚Â· Barra de skills**. O botÃƒÆ’Ã‚Â£o **Usar esta build agora** pausa, troca para a build escolhida, compra apenas os ranks pendentes do preset e depois reorganiza a barra na ordem calculada de maior DPS.
- **Preset de pontos no Modo:** rÃƒÆ’Ã‚Â³tulo ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œPreset de pontos automÃƒÆ’Ã‚Â¡ticosÃƒÂ¢Ã¢â€šÂ¬Ã‚Â, textos explicativos e opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes renomeadas (Build 1 Farm/Upar, Build 1 sÃƒÆ’Ã‚Â³ habilidades, Build 2 DG + Pescaria focado em ouro, Build 3 PvP VIP).
- **Sem bloqueio por pontos antigos:** a preparaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o da Build 2 nÃƒÆ’Ã‚Â£o recusa mais quando jÃƒÆ’Ã‚Â¡ existe ponto na outra profissÃƒÆ’Ã‚Â£o; o bot sÃƒÆ’Ã‚Â³ compra o que falta do preset e mantÃƒÆ’Ã‚Â©m o que jÃƒÆ’Ã‚Â¡ estÃƒÆ’Ã‚Â¡ na ÃƒÆ’Ã‚Â¡rvore. O reset continua manual.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.83) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Gasta pontos/ouro sÃƒÆ’Ã‚Â³ quando vocÃƒÆ’Ã‚Âª clicar em ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œUsar esta build agoraÃƒÂ¢Ã¢â€šÂ¬Ã‚Â; conferir o plano nÃƒÆ’Ã‚Â£o gasta nada.

## vtbox.js 3.43.82

- **Fechar o Menu de FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes de verdade:** com o painel do menu aberto, o botÃƒÆ’Ã‚Â£o `button.rtp-menu` fica coberto pelo prÃƒÆ’Ã‚Â³prio painel e o clique fÃƒÆ’Ã‚Â­sico nÃƒÆ’Ã‚Â£o fechava nada (o menu ficava preso cobrindo o mapa e as janelas, causando ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œa lista de mapas nÃƒÆ’Ã‚Â£o abriuÃƒÂ¢Ã¢â€šÂ¬Ã‚Â e ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œjanela, tier ou build nÃƒÆ’Ã‚Â£o confirmadosÃƒÂ¢Ã¢â€šÂ¬Ã‚Â). Agora o bot clica no X do painel (`#rtpMenu .rml-x`) em `fecharJanelasPresas`, `abrirMundo`, `ligarCac` e `fecharJanelaEvolucao`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.82) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.81

- **Janela ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œCaÃƒÆ’Ã‚Â§ada encerradaÃƒÂ¢Ã¢â€šÂ¬Ã‚Â fechando sozinha:** o painel de resultado da CaÃƒÆ’Ã‚Â§ada passou a usar `#panelHunt.hunt-solto .hs-x`; o fechamento antigo (`#cupBox .cup-x` / `.up-city-close`) nÃƒÆ’Ã‚Â£o achava mais o botÃƒÆ’Ã‚Â£o e a janela ficava aberta cobrindo a tela, inclusive durante a Pescaria. Corrigido no motor de Pescaria e no fecharCac.
- **Teste real do modo Pescaria:** na Enseada dos Pescadores o bot lanÃƒÆ’Ã‚Â§a, fisga e puxa na faixa verde, troca de isca (1x/5x/10x) e recolhe os peixes para a mochila.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.81) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.80

- **Menu de FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes nÃƒÆ’Ã‚Â£o fica mais preso:** ao religar a CaÃƒÆ’Ã‚Â§ada pelo Menu de FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes, o bot agora fecha o menu depois de clicar em CaÃƒÆ’Ã‚Â§ada; antes ele ficava aberto cobrindo o mapa e o bot registrava ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œa lista de mapas nÃƒÆ’Ã‚Â£o abriuÃƒÂ¢Ã¢â€šÂ¬Ã‚Â, ficando preso no mesmo mapa. `abrirMundo` tambÃƒÆ’Ã‚Â©m fecha o Menu de FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes antes de abrir o mapa.
- **ConfirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de chefe com CaÃƒÆ’Ã‚Â§ada ligada:** o diÃƒÆ’Ã‚Â¡logo ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œCaÃƒÆ’Ã‚Â§ada automÃƒÆ’Ã‚Â¡tica estÃƒÆ’Ã‚Â¡ ligada ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Pausar caÃƒÆ’Ã‚Â§ada e enfrentarÃƒÂ¢Ã¢â€šÂ¬Ã‚Â agora clica direto no `#cfmYes` quando o texto corresponde, sem depender da lista genÃƒÆ’Ã‚Â©rica de botÃƒÆ’Ã‚Âµes.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.80) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.79

- **Clique no Mapa do Mundo e no chefe de mapa:** o HUD lateral da CaÃƒÆ’Ã‚Â§ada (`#vtLatBox`, iframe fixo ÃƒÆ’Ã‚Â  esquerda) cobria os itens da lista de mapas (como Vilarejo Soterrado) e engolia o clique fÃƒÆ’Ã‚Â­sico; o bot achava que o mapa/chefe ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œnÃƒÆ’Ã‚Â£o liberouÃƒÂ¢Ã¢â€šÂ¬Ã‚Â e ficava preso no mesmo mapa com XP reduzido. A ponte AHK agora detecta quando o alvo estÃƒÆ’Ã‚Â¡ coberto por esse HUD (ou pelo painel do bot) e libera o `pointer-events` por um instante para o clique atravessar.
- **Troca de mapa apÃƒÆ’Ã‚Â³s passar do nÃƒÆ’Ã‚Â­vel:** com o clique funcionando, o bot abre o Chefe, encontra o botÃƒÆ’Ã‚Â£o ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œEnfrentarÃƒÂ¢Ã¢â€šÂ¬Ã‚Â habilitado (Nekropos em Vilarejo Soterrado) e segue a progressÃƒÆ’Ã‚Â£o para Enseada de Kazan ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Ermo Rachado.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.79) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.78

- **SaÃƒÆ’Ã‚Â­da garantida da PraÃƒÆ’Ã‚Â§a:** o fallback de farm agora usa primeiro `ARC_PORTAL.irMapa()` do prÃƒÆ’Ã‚Â³prio jogo (sem depender da janela do mapa/cliques) e, se falhar, o fluxo normal; alÃƒÆ’Ã‚Â©m disso o laÃƒÆ’Ã‚Â§o do Upar tenta sair da cidade a cada 15 s antes de rodar as tarefas. Corrige o caso em que a rotina retornava cedo e o bot ficava em ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œcaÃƒÆ’Ã‚Â§ando em PraÃƒÆ’Ã‚Â§aÃƒÂ¢Ã¢â€šÂ¬Ã‚Â sem farmar.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.78) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.77

- **Rede de seguranÃƒÆ’Ã‚Â§a contra ficar na PraÃƒÆ’Ã‚Â§a:** se `rotinaCampo` retornar mas o personagem continuar na cidade, o bot forÃƒÆ’Ã‚Â§a a saÃƒÆ’Ã‚Â­da para o mapa acessÃƒÆ’Ã‚Â­vel mais alto a cada 20 s. Evita qualquer retorno antecipado deixar o farm parado na PraÃƒÆ’Ã‚Â§a.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.77) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.76

- **Fallback tambÃƒÆ’Ã‚Â©m quando o alvo estÃƒÆ’Ã‚Â¡ bloqueado por outro motivo:** se o mapa do nÃƒÆ’Ã‚Â­vel estÃƒÆ’Ã‚Â¡ inacessÃƒÆ’Ã‚Â­vel e o motivo nÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œchefeÃƒÂ¢Ã¢â€šÂ¬Ã‚Â (ou `mapaAlvo` retorna vazio), o bot agora procura o mapa acessÃƒÆ’Ã‚Â­vel mais alto e teleporta, em vez de retornar cedo e continuar na PraÃƒÆ’Ã‚Â§a.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.76) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.75

- **ManutenÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ocupada segura o laÃƒÆ’Ã‚Â§o do Upar:** com `comprando=true` (vendas, ovos ou CaÃƒÆ’Ã‚Â§ada em andamento), `manutencao()` agora retorna `true` em vez de `false`; antes o Upar comeÃƒÆ’Ã‚Â§ava tarefas e teleportes no meio da venda e abortava com ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œTeleporte Ãƒâ€šÃ‚Â· Modo pausadoÃƒÂ¢Ã¢â€šÂ¬Ã‚Â.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.75) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.74

- **Fallback de farm mais seguro:** quando o chefe do mapa seguinte nÃƒÆ’Ã‚Â£o libera (ou jÃƒÆ’Ã‚Â¡ consta feito), o bot procura o mapa acessÃƒÆ’Ã‚Â­vel mais alto abaixo do alvo e teleporta para lÃƒÆ’Ã‚Â¡; tambÃƒÆ’Ã‚Â©m dispara o fallback se o mapa anterior tambÃƒÆ’Ã‚Â©m estiver trancado, em vez de condicionar sÃƒÆ’Ã‚Â³ a `acesso(ant)?.ok !== false`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.74) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.73

- **NÃƒÆ’Ã‚Â£o fica mais parado na PraÃƒÆ’Ã‚Â§a quando o chefe de progressÃƒÆ’Ã‚Â£o ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œainda nÃƒÆ’Ã‚Â£o liberouÃƒÂ¢Ã¢â€šÂ¬Ã‚Â:** se o mapa seguinte exige o chefe do mapa anterior e o jogo recusa a entrada, o bot agora vai farmar no mapa anterior acessÃƒÆ’Ã‚Â­vel em vez de ficar na PraÃƒÆ’Ã‚Â§a repetindo a tentativa de chefe a cada minuto (era isso que travava XP, pontos e Modo Combate).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.73) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.72

- **CorreÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o do teleporte a partir da PraÃƒÆ’Ã‚Â§a:** a checagem `campoUp() !== m` foi trocada por `m && campoUp() !== m`; antes a condiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o `undefined === undefined` continuava retornando cedo em `rotinaCampo` e o bot ficava andando/clicando na PraÃƒÆ’Ã‚Â§a (atÃƒÆ’Ã‚Â© abrindo NPCs como o Cubo de SÃƒÆ’Ã‚Â­ntese) sem ir para o mapa de caÃƒÆ’Ã‚Â§a. Agora escolhe o mapa do nÃƒÆ’Ã‚Â­vel e teleporta.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.72) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.71

- **Sai da PraÃƒÆ’Ã‚Â§a para o mapa de caÃƒÆ’Ã‚Â§a:** corrigido `rotinaCampo` retornando cedo quando `campoUp()` era `undefined` na PraÃƒÆ’Ã‚Â§a; o bot ficava ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œcaÃƒÆ’Ã‚Â§ando em PraÃƒÆ’Ã‚Â§aÃƒÂ¢Ã¢â€šÂ¬Ã‚Â sem teleportar, sem subir XP, sem modo combate e sem distribuir pontos (dependem do laÃƒÆ’Ã‚Â§o de campo).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.71) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.70

- **Sem ficar preso em spot ruim:** quando o spot nÃƒÆ’Ã‚Â£o dÃƒÆ’Ã‚Â¡ XP ou todos estÃƒÆ’Ã‚Â£o ocupados (ou a lista de jogadores nÃƒÆ’Ã‚Â£o chega), o bot troca para o prÃƒÆ’Ã‚Â³ximo/menos disputado em vez de devolver ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œnenhum livreÃƒÂ¢Ã¢â€šÂ¬Ã‚Â e congelar no mesmo ponto. TambÃƒÆ’Ã‚Â©m zera o bloqueio de reenvio ao trocar de spot.
- **Modo Combate a partir do Nv 50 em qualquer mapa:** removida a exigÃƒÆ’Ã‚Âªncia de o nÃƒÆ’Ã‚Â­vel estar na faixa do mapa; com 50+ o bot liga o Modo Combate no campo mesmo farmando mapa de nÃƒÆ’Ã‚Â­vel menor (ex.: Nv 53 no Bambuzal).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.70) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.69

- **Sem rajada de skills na entrada do mapa:** ao chegar num mapa de farm, o bot espera atÃƒÆ’Ã‚Â© 8 s (tempo do spot) antes de soltar habilidades. Antes ele disparava todas as skills na entrada, sem alvo, deixando-as em recarga antes de chegar ao spot.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.69) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.68

- **ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œPrÃƒÆ’Ã‚Â³ximo mapa liberadoÃƒÂ¢Ã¢â€šÂ¬Ã‚Â mais robusto:** alÃƒÆ’Ã‚Â©m do texto, o bot reconhece o botÃƒÆ’Ã‚Â£o fixo `#cfmNo` do modal do jogo (Agora nÃƒÆ’Ã‚Â£o) e variaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes de texto (`mapa liberado`, com ou sem acento). Funciona em qualquer mapa/tier e em qualquer modo, enquanto o bot estiver ligado e a aba do jogo em foco.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.68) no Tampermonkey ou em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.67

- **Aviso ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œPrÃƒÆ’Ã‚Â³ximo mapa liberadoÃƒÂ¢Ã¢â€šÂ¬Ã‚Â fecha sozinho:** o modal do jogo (`Ir agora` / `Agora nÃƒÆ’Ã‚Â£o`) ficava por cima do mapa e impedia o clique/deslocamento atÃƒÆ’Ã‚Â© o spot, deixando o personagem parado soltando skills. O bot clica em **Agora nÃƒÆ’Ã‚Â£o** e segue o prÃƒÆ’Ã‚Â³prio mapa.
- **Spot sem lista de jogadores:** quando o jogo nÃƒÆ’Ã‚Â£o envia a lista de outros jogadores (ou o mapa estÃƒÆ’Ã‚Â¡ vazio), o bot agora vai para o melhor spot mesmo assim, em vez de ficar parado na entrada; quando a lista chega, volta a evitar spots disputados.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.67) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.66

- **Skills paradas na PraÃƒÆ’Ã‚Â§a ou no baÃƒÆ’Ã‚Âº:** o bot nÃƒÆ’Ã‚Â£o solta mais habilidades na cidade (PraÃƒÆ’Ã‚Â§a, onde o AutomÃƒÆ’Ã‚Â¡tico fica desligado de propÃƒÆ’Ã‚Â³sito) nem enquanto estÃƒÆ’Ã‚Â¡ indo pegar o baÃƒÆ’Ã‚Âº de um chefe de mapa morto. As skills continuam saindo normalmente no campo e nas lutas.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.66) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.65

- **Janela de Equipamento/Mochila fecha ao terminar:** o bot usava cliques nos `ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¢` das duas janelas sem esperar a animaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o/redesenho e, se a janela jÃƒÆ’Ã‚Â¡ estivesse aberta de outra rotina, nÃƒÆ’Ã‚Â£o fechava mais. Agora usa `ARC_RIV.abrir()` para abrir e `ARC_RIV.fechar()` para fechar de verdade (com fechamento pelos `ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¢` um a um como reserva) depois de ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œEquipar os melhoresÃƒÂ¢Ã¢â€šÂ¬Ã‚Â. Sem clique sintÃƒÆ’Ã‚Â©tico.
- **BaÃƒÆ’Ã‚Âº do chefe de mapa (prÃƒÆ’Ã‚Â³ximo mapa):** depois de matar o chefe de mapa, o bot volta a andar atÃƒÆ’Ã‚Â© o baÃƒÆ’Ã‚Âº que cai no ponto do chefe para ser teleportado ÃƒÆ’Ã‚Â  cidade, em Upar e Chefes + Upar. Antes o minimapa podia deixar de mostrar ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œChefe ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬ÂÃƒÂ¢Ã¢â€šÂ¬Ã‚Â logo apÃƒÆ’Ã‚Â³s a morte e o bot limpava o ponto do baÃƒÆ’Ã‚Âº antes de chegar, ficando parado; agora hÃƒÆ’Ã‚Â¡ uma janela de 15 s para concluir o caminho e pegar o baÃƒÆ’Ã‚Âº.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.65) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.64

- **Zero clique sintÃƒÆ’Ã‚Â©tico de fallback:** removido o ÃƒÆ’Ã‚Âºltimo fallback `isTrusted=false` da ponte AHK. Agora clique/tecla sÃƒÆ’Ã‚Â³ saem como evento fÃƒÆ’Ã‚Â­sico confiÃƒÆ’Ã‚Â¡vel; se o AHK recusar, falhar ou o jogo perder o foco, a aÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© simplesmente pulada (sem `el.click()`/evento sintÃƒÆ’Ã‚Â©tico e sem `real:0` no log do jogo). A ÃƒÆ’Ã‚Âºnica exceÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© o link de download do prÃƒÆ’Ã‚Â³prio painel, que nÃƒÆ’Ã‚Â£o tem rÃƒÆ’Ã‚Â³tulo e nÃƒÆ’Ã‚Â£o entra no `acoes_log`.
- **Auditoria dos demais pontos:** aplicar modo pendente, retomar apÃƒÆ’Ã‚Â³s CAPTCHA e atalho coberto pela janela de chefe tambÃƒÆ’Ã‚Â©m passam a usar clique fÃƒÆ’Ã‚Â­sico; com o jogo em foco ou AHK online nÃƒÆ’Ã‚Â£o hÃƒÆ’Ã‚Â¡ mais clique sintÃƒÆ’Ã‚Â©tico no fluxo normal.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.64) no Tampermonkey ou em `chrome://extensions`, dÃƒÆ’Ã‚Âª F5 no jogo e mantenha a aba do jogo em foco. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.63

- **Auditoria de cliques sintÃƒÆ’Ã‚Â©ticos (`real:0`):** alÃƒÆ’Ã‚Â©m do fallback em segundo plano da 3.43.62, os pontos restantes que ainda podiam gerar clique com `isTrusted=false` passam a usar clique fÃƒÆ’Ã‚Â­sico quando o jogo estÃƒÆ’Ã‚Â¡ em foco: aplicar modo pendente, retomar o bot apÃƒÆ’Ã‚Â³s CAPTCHA e atalhos cobertos pela janela de chefe. Com o AHK online, o uso normal nÃƒÆ’Ã‚Â£o gera mais clique sintÃƒÆ’Ã‚Â©tico.
- **CaÃƒÆ’Ã‚Â§ada sem cliques repetidos:** se a CaÃƒÆ’Ã‚Â§ada estÃƒÆ’Ã‚Â¡ rodando em janela flutuante/recolhida (`#panelHunt` com `.char-arena/.boss-hud/.fish-hud`), o bot reconhece que ela estÃƒÆ’Ã‚Â¡ ativa e nÃƒÆ’Ã‚Â£o fica clicando em CaÃƒÆ’Ã‚Â§ada de novo a cada tentativa ("VocÃƒÆ’Ã‚Âª jÃƒÆ’Ã‚Â¡ estÃƒÆ’Ã‚Â¡ numa caÃƒÆ’Ã‚Â§ada").
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.63) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.62

- **Sem cliques sintÃƒÆ’Ã‚Â©ticos em segundo plano (`real:0`):** o jogo registra cada clique no log de aÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes com `real: 1` (evento confiÃƒÆ’Ã‚Â¡vel) ou `real: 0` (`isTrusted=false`). Desde a 3.43.60, ao sair da aba do jogo, o bot continuava clicando pelo fallback sintÃƒÆ’Ã‚Â©tico e enchia o log de `real: 0`; isso ÃƒÆ’Ã‚Â© uma assinatura forte de automaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o. Agora, sem a aba do jogo visÃƒÆ’Ã‚Â­vel e focada, a ponte nÃƒÆ’Ã‚Â£o clica nem tecla nada (nem sintÃƒÆ’Ã‚Â©tico) e espera o foco voltar para mandar evento fÃƒÆ’Ã‚Â­sico confiÃƒÆ’Ã‚Â¡vel.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.62) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Mantenha a aba do jogo em foco enquanto o bot roda. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.61

- **CaÃƒÆ’Ã‚Â§ada retomada em Chefes + Upar:** quando o jogo mostra "VocÃƒÆ’Ã‚Âª caiu!" (botÃƒÆ’Ã‚Â£o **CaÃƒÆ’Ã‚Â§ar de novo**) no modo Chefes + Upar, o bot agora clica e retoma a CaÃƒÆ’Ã‚Â§ada; antes sÃƒÆ’Ã‚Â³ Upar, Chefes globais e Chefes de mapa faziam isso e o painel ficava em "CaÃƒÆ’Ã‚Â§ada encerrada". A mesma retomada vale para Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, Chefes + Pescaria e Chefes + Dungeon. Se a CaÃƒÆ’Ã‚Â§ada estiver parada (ex.: depois de F5), Chefes + Upar tambÃƒÆ’Ã‚Â©m inicia a CaÃƒÆ’Ã‚Â§ada sozinho quando a opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o CaÃƒÆ’Ã‚Â§ada estÃƒÆ’Ã‚Â¡ ligada, abrindo o Menu de FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes quando o botÃƒÆ’Ã‚Â£o CaÃƒÆ’Ã‚Â§ada estÃƒÆ’Ã‚Â¡ recolhido.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.61) no Tampermonkey ou em `chrome://extensions` e dÃƒÆ’Ã‚Âª F5 no jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.60

- **Cliques e teclas sÃƒÆ’Ã‚Â³ na tela do jogo:** com o bot ligado em outra aba ou janela, o AHK continuava mandando cliques e atalhos de skills (4, 5, 6, 7, Q, E, Z, X) para a tela errada, digitando lixo no terminal/navegador e mudando opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes sem querer. Agora a ponte confere se a aba do jogo estÃƒÆ’Ã‚Â¡ visÃƒÆ’Ã‚Â­vel e focada; sem foco, usa o fallback sintÃƒÆ’Ã‚Â©tico (ou nÃƒÆ’Ã‚Â£o envia) e o AHK tambÃƒÆ’Ã‚Â©m se recusa a clicar/digitar se a janela do jogo nÃƒÆ’Ã‚Â£o estiver ativa.
- **FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o pendente visÃƒÆ’Ã‚Â­vel no painel:** quando a FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o escolhida na lista ÃƒÆ’Ã‚Â© diferente do modo salvo (ex.: lista em Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e barra lateral em Chefes + Upar), o painel avisa "Selecionado: ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â clique em Aplicar modo e recarregar" e destaca o botÃƒÆ’Ã‚Â£o Aplicar.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.60) no Tampermonkey ou em `chrome://extensions`, e reinicie `arc-cliques.ahk` para aplicar a verificaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de janela ativa. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.59

- **Clique fÃƒÆ’Ã‚Â­sico atravÃƒÆ’Ã‚Â©s do painel:** quando o painel cobre um botÃƒÆ’Ã‚Â£o do jogo (ex.: **Mundo** no mapa com o layout largo), o clique do bot atravessa o painel por um instante em vez de acertar o prÃƒÆ’Ã‚Â³prio painel; corrige o erro recorrente `Teleporte Ãƒâ€šÃ‚Â· a lista de mapas nÃƒÆ’Ã‚Â£o abriu`.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.59) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`.

## vtbox.js 3.43.58

- **Minimizado com um ÃƒÆ’Ã‚Âºnico ÃƒÆ’Ã‚Â­cone:** no Bot Completo, o modo minimizado escondia sÃƒÆ’Ã‚Â³ parte do painel e deixava o logo antigo aparecer junto do orb; agora aparece sÃƒÆ’Ã‚Â³ o ÃƒÆ’Ã‚Â­cone/orb unificado, e clicar nele restaura o painel sem acionar funÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.58) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`.

## vtbox.js 3.43.57

- **CorreÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o efetiva do minimizar:** o listener de restaurar do cabeÃƒÆ’Ã‚Â§alho ignorava o clique no botÃƒÆ’Ã‚Â£o minimizar (antes o mesmo clique ligava e desligava o modo minimizado na hora).
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.57) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`.

## vtbox.js 3.43.56

- **Minimizar com o bot ligado:** o clique no botÃƒÆ’Ã‚Â£o de minimizar nÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© mais desfeito pelo clique de restaurar do cabeÃƒÆ’Ã‚Â§alho; o painel minimiza para o ÃƒÆ’Ã‚Â­cone normalmente.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.56) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.55

- **Switch menor e layout simÃƒÆ’Ã‚Â©trico:** o interruptor vertical ficou 20ÃƒÆ’Ã¢â‚¬â€36 (bolinha 14px) e os espaÃƒÆ’Ã‚Â§amentos/raios/paddings da lateral, cartÃƒÆ’Ã‚Âµes, abas e ÃƒÆ’Ã‚Â¡rea de trabalho foram equalizados.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.55) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.54

- **TÃƒÆ’Ã‚Â­tulo ARCBOT SUPREME + switch vertical:** o painel passou a se chamar **ARCBOT SUPREME**; o interruptor de ligar/desligar ficou vertical, ao lado do tÃƒÆ’Ã‚Â­tulo sem sobrepor, com o sÃƒÆ’Ã‚Â­mbolo de power (ÃƒÂ¢Ã‚ÂÃ‚Â») desenhado na bolinha, que desce e fica verde quando ligado.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.54) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.53

- **Switch ligado/desligado sem texto:** o botÃƒÆ’Ã‚Â£o de ligar do painel agora ÃƒÆ’Ã‚Â© sÃƒÆ’Ã‚Â³ um interruptor verde/cinza (knob deslizante), sem a palavra LIGADO/DESLIGADO.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.53) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.52

- **CorreÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de largura no Bot Completo:** o estilo do painel unificado era inserido depois e prendia a largura em 406px; os ajustes de largura/lateral/ÃƒÆ’Ã‚Â¡rea de leitura agora vencem com prioridade.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.52) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.51

- **Layout largo tambÃƒÆ’Ã‚Â©m no Bot Completo:** as regras rc-ui do painel unificado prendiam a largura em 406px; agora valem 920px com lateral de 236px e leitura confortÃƒÆ’Ã‚Â¡vel (fontes/espaÃƒÆ’Ã‚Â§amentos maiores). Minimizado mantÃƒÆ’Ã‚Â©m o ÃƒÆ’Ã‚Â­cone/orb ÃƒÆ’Ã‚Âºnico.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.51) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.50

- **Painel mais legÃƒÆ’Ã‚Â­vel:** largura maior (atÃƒÆ’Ã‚Â© 920px), lateral de 236px, fontes/espaÃƒÆ’Ã‚Â§amentos maiores, inputs/selects/botÃƒÆ’Ã‚Âµes mais altos, linhas e textos sem cortes e ÃƒÆ’Ã‚Â¡rea de pÃƒÆ’Ã‚Â¡ginas com mais altura (atÃƒÆ’Ã‚Â© 66vh). Minimizado agora mostra **sÃƒÆ’Ã‚Â³ o ÃƒÆ’Ã‚Â­cone** (clique no ÃƒÆ’Ã‚Â­cone restaura o painel), como antes.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.50) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.49

- **Layout profissional do painel:** novo shell com barra lateral fixa (marca, estado agora, cartÃƒÆ’Ã‚Âµes da sessÃƒÆ’Ã‚Â£o e navegaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o vertical), ÃƒÆ’Ã‚Â¡rea de trabalho com topo (seÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o atual + status), cartÃƒÆ’Ã‚Âµes de sessÃƒÆ’Ã‚Â£o 2ÃƒÆ’Ã¢â‚¬â€2, abas com indicador dourado, log em cartÃƒÆ’Ã‚Â£o escuro, botÃƒÆ’Ã‚Âµes/inputs/selects e scrollbar redesenhados. Em telas estreitas vira topo empilhado; minimizado mostra sÃƒÆ’Ã‚Â³ a barra de marca. Todos os ids/funÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes preservados.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.49) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.48

- **Build 2 por Tier (Pescador sempre focado em ouro):** no **T1**, Pescador para ouro (~41 pts: PaciÃƒÆ’Ã‚Âªncia, Isca Certeira, Pesca Farta, Mestre das ÃƒÆ’Ã‚Âguas, Linha Forte) + **Delver + Arcanista**, **sem Joalheiro**. Do **T2 em diante**: Pescador + **Joalheiro 50** + Delver + Arcanista. **Faro de Raridade** saiu da Build 2 (Siri/CamarÃƒÆ’Ã‚Â£o sÃƒÆ’Ã‚Â£o trofÃƒÆ’Ã‚Â©u, nÃƒÆ’Ã‚Â£o dÃƒÆ’Ã‚Â£o ouro).
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.48) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds do T1/T3/T4, tiers, pontos de atributo ou no AHK/Linux.

## vtbox.js 3.43.47

- **Build 2: Pescador primeiro, depois Joalheiro.** A Build 2 (DG/Pescaria para ouro) sobe **Pescador 50** primeiro (PaciÃƒÆ’Ã‚Âªncia, Isca Certeira, Linha Forte, Pesca Farta, Faro de Raridade e Mestre das ÃƒÆ’Ã‚Âguas) e sÃƒÆ’Ã‚Â³ entÃƒÆ’Ã‚Â£o Joalheiro; no T1 (99 pontos) Pescador fecha em 50 e Joalheiro fica em ~47ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“49, sem Delver; do T2 em diante ambos fecham em 50 e entram Delver e Arcanista.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.47) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds do T1/T3/T4, tiers, pontos de atributo ou no AHK/Linux.

## vtbox.js 3.43.46

- **Novo layout do painel:** o painel deixou de ser um cartÃƒÆ’Ã‚Â£o estreito e passou a usar navegaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o lateral (abas em coluna), conteÃƒÆ’Ã‚Âºdo em duas colunas, cartÃƒÆ’Ã‚Âµes e barra de estado redesenhados, paleta neutra escura com dourado para aÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes e verde para "ligado". Em telas estreitas (<560px) as abas viram barra horizontal no topo e o conteÃƒÆ’Ã‚Âºdo ocupa uma coluna. Nenhum identificador ou funÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o do painel mudou; Modo, Builds, CAPTCHA e demais abas continuam nos mesmos controles.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.46) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.45

- **Build 2 (DG/Pescaria para ouro): Joalheiro + Pescador primeiro:** a Build 2 passa a subir **as duas profissÃƒÆ’Ã‚Âµes** antes de Delver/Arcanista ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Joalheiro (Pechincha reduz custos) e Pescador (Mestre das ÃƒÆ’Ã‚Âguas rende ouro na pesca). No T1 (99 pontos) Joalheiro fecha em 50 e Pescador fica em ~47ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“49, sem Delver; do T2 em diante ambos fecham em 50 e entram Delver e Arcanista. O antigo bloqueio ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œPescador jÃƒÆ’Ã‚Â¡ iniciado suspende JoalheiroÃƒÂ¢Ã¢â€šÂ¬Ã‚Â foi removido.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.45) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds do T1/T3/T4, tiers, pontos de atributo ou no AHK/Linux.

## vtbox.js 3.43.44

- **Builds T1ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“T4 (Farm, World Boss, DG e PvP) e barra de skills:** o planejador agora cobre os quatro Tiers (nÃƒÆ’Ã‚Â­veis 100/200/400/600), inclui as tÃƒÆ’Ã‚Â©cnicas e passivas T4 das seis classes e valida 72 planos (6 classes ÃƒÆ’Ã¢â‚¬â€ 4 Tiers ÃƒÆ’Ã¢â‚¬â€ 3 builds). No T3 a rota de Build 1 foi estendida atÃƒÆ’Ã‚Â© 400 e o T4 foi gerado (Build 1: Mestre do Up/Arcanista; Build 2: profissÃƒÆ’Ã‚Â£o/Delver/Arcanista; Build 3: Gladiador/Arcanista); o otimizador de ranks de ataque acompanha o teto de cada Tier.
- **Barra pensada para DPS:** a ordem ÃƒÆ’Ã‚Â© prioridade de uso (o bot dispara pela ordem da barra). Buff/reforÃƒÆ’Ã‚Â§o sempre em 1Ãƒâ€šÃ‚Âº; Farm: ÃƒÆ’Ã‚Â¡rea primeiro e depois alvo ÃƒÆ’Ã‚Âºnico; World Boss: dano puro em ordem de DPS; DG: no mÃƒÆ’Ã‚Â¡ximo 2 habilidades de ÃƒÆ’Ã‚Â¡rea e o restante alvo ÃƒÆ’Ã‚Âºnico, priorizando o chefe; PvP: controle/PvP primeiro. O painel Builds mostra a ordem numerada e ganhou **Objetivo**, **Ajustar a barra automaticamente**, **Conferir ao ligar o bot** e o botÃƒÆ’Ã‚Â£o **Conferir barra de skills**, que lÃƒÆ’Ã‚Âª a barra real, mostra a ordem recomendada com os atalhos (`4:ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ Ãƒâ€šÃ‚Â· 5:ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦`) e, com o ajuste automÃƒÆ’Ã‚Â¡tico ligado, aplica pelo prÃƒÆ’Ã‚Â³prio jogo (`ArcChar.setVtBarra`). A conferÃƒÆ’Ã‚Âªncia roda uma vez por ativaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o do bot (nÃƒÆ’Ã‚Â£o fica checando a cada ciclo).
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.44) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. As preferÃƒÆ’Ã‚Âªncias de barra ficam salvas no navegador; o AHK/Linux nÃƒÆ’Ã‚Â£o mudam.

## vtbox.js 3.43.43

- **Atraso das skills compensado:** o teto interno do sorteio depois do fim da recarga foi ajustado para **0,5ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“1,0 s** para compensar a checagem a cada 100 ms e o intervalo entre teclas; do fim da recarga atÃƒÆ’Ã‚Â© a tecla fÃƒÆ’Ã‚Â­sica, o tempo observado fica dentro de **0,5ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“1,2 s**.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.43) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.42

- **Skills no campo voltam a respeitar o tempo da recarga:** o vigia rÃƒÆ’Ã‚Â¡pido de 100 ms do Upar pulava as habilidades sempre que `#rhbOverlay`, `#lvmOv` ou `#rmpOverlay` existiam no DOM (mesmo ocultos); com isso as skills no campo sÃƒÆ’Ã‚Â³ saÃƒÆ’Ã‚Â­am no laÃƒÆ’Ã‚Â§o de 300 ms do Upar, somando atraso de atÃƒÆ’Ã‚Â© ~0,3 s por tecla e parecendo muito depois do fim da recarga. Agora ele sÃƒÆ’Ã‚Â³ pula quando a janela estÃƒÆ’Ã‚Â¡ de fato visÃƒÆ’Ã‚Â­vel. As skills tambÃƒÆ’Ã‚Â©m voltam a sair estritamente com o atraso adaptativo de **0,5ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“1,2 s** depois do fim da recarga (removido o bÃƒÆ’Ã‚Â´nus extra de 10% que esticava para atÃƒÆ’Ã‚Â© 2,4 s), mantendo o intervalo de 80ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“200 ms entre teclas.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.42) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.41

- **Recarregar a pÃƒÆ’Ã‚Â¡gina na arena nÃƒÆ’Ã‚Â£o desliga mais o bot:** ao apertar F5 dentro da luta/arena, o bot ainda nÃƒÆ’Ã‚Â£o tinha lido a build ativa e pausava com **ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œTroque para Build N antes de continuar.ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â**, ficando desligado. Agora, quando a build ainda ÃƒÆ’Ã‚Â© desconhecida e o personagem jÃƒÆ’Ã‚Â¡ estÃƒÆ’Ã‚Â¡ em encontro/arena, o bot segue jogando com a build atual; fora da arena ele continua confirmando a build normalmente. Se a build lida for diferente da configurada na arena, mantÃƒÆ’Ã‚Â©m o aviso de troca.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.41) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.40

- **Mercador de Skins (roleta) fecha sozinho:** a janela **ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œMercador de Skins Ãƒâ€šÃ‚Â· RoletaÃƒÂ¢Ã¢â€šÂ¬Ã‚Â** (`#rskBox`) aparece de vez em quando por cima do jogo e o bot ficava travado porque nÃƒÆ’Ã‚Â£o a fechava. Agora, em qualquer modo, o bot clica no **ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¢** dela assim que aparece (e tenta de novo se a roleta ainda estiver girando, quando o jogo ignora o fechar). Registra ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œFechei o Mercador de SkinsÃƒÂ¢Ã¢â€šÂ¬Ã‚Â no log ao fechar.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.40) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.39

- **CAPTCHA: bot volta a ligar depois de resolver:** o observador de CAPTCHA automÃƒÆ’Ã‚Â¡tico pausava o bot ao detectar o desafio e tentava religar com um clique fÃƒÆ’Ã‚Â­sico ÃƒÆ’Ã‚Âºnico no botÃƒÆ’Ã‚Â£o LIGADO; se esse clique fosse perdido (janela sem foco/transiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de arena), o bot ficava desligado apÃƒÆ’Ã‚Â³s o CAPTCHA. Agora ele confere o estado do botÃƒÆ’Ã‚Â£o e, se o clique fÃƒÆ’Ã‚Â­sico nÃƒÆ’Ã‚Â£o ligar em 0,9 s, usa o clique direto no botÃƒÆ’Ã‚Â£o.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.39) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.38

- **HorÃƒÆ’Ã‚Â¡rios dos chefes aceitam digitaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o simples:** os campos de hora das faixas e do horÃƒÆ’Ã‚Â¡rio por chefe viraram texto com leitura flexÃƒÆ’Ã‚Â­vel: `2` ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ `02:00`, `5` ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ `05:00`, `0230` ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ `02:30`, `11h45` ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ `11:45`, `20:30` ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ `20:30`. Antes o campo nativo podia ficar em `02:--` (sem os minutos), o valor chegava vazio ao bot e a faixa era recusada como incompleta.
- **LIGADO/Play com alteraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o pendente agora inicia o bot:** ao clicar em ligar com um modo ou horÃƒÆ’Ã‚Â¡rio ainda nÃƒÆ’Ã‚Â£o aplicado, o bot aplica a configuraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, recarrega e **retoma ligado** sozinho (antes ficava desligado apÃƒÆ’Ã‚Â³s o recarregamento, pedindo outro clique). Se a configuraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o pendente for invÃƒÆ’Ã‚Â¡lida, o erro aparece tambÃƒÆ’Ã‚Â©m no log alÃƒÆ’Ã‚Â©m da mensagem do painel, em vez de o bot ficar desligado sem explicaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.38) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.37

- **Chefes + Upar Ãƒâ€šÃ‚Â· horÃƒÆ’Ã‚Â¡rio por nome de chefe agora ÃƒÆ’Ã‚Â© exclusivo:** se houver pelo menos um chefe na lista **HorÃƒÆ’Ã‚Â¡rio por nome do chefe**, o bot procura **sÃƒÆ’Ã‚Â³ os chefes assinalados**, cada um dentro das suas faixas. Na faixa dele, sÃƒÆ’Ã‚Â³ entra nos assinalados que estÃƒÆ’Ã‚Â£o na hora; fora de todas as faixas, sÃƒÆ’Ã‚Â³ farma e nÃƒÆ’Ã‚Â£o abre a lista de chefes. Favoritos nÃƒÆ’Ã‚Â£o assinalados ficam de fora e as faixas gerais nÃƒÆ’Ã‚Â£o sÃƒÆ’Ã‚Â£o usadas enquanto a lista por chefe existir. Sem horÃƒÆ’Ã‚Â¡rio por chefe, as faixas gerais continuam valendo (vazio = dia todo).
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.37) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.36

- **Chefes + Upar: vÃƒÆ’Ã‚Â¡rias faixas de horÃƒÆ’Ã‚Â¡rio:** em **Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Chefes + Upar**, o horÃƒÆ’Ã‚Â¡rio dos chefes agora aceita **vÃƒÆ’Ã‚Â¡rias faixas por dia** (adicionar/remover linhas), cada uma aceitando virar a meia-noite; sem faixas, vale o dia todo. ConfiguraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes antigas (inÃƒÆ’Ã‚Â­cio/fim simples) continuam valendo e sÃƒÆ’Ã‚Â£o lidas como uma faixa.
- **Chefes + Upar: horÃƒÆ’Ã‚Â¡rio por nome de chefe:** nova lista **HorÃƒÆ’Ã‚Â¡rio por nome do chefe** com o nome do chefe + faixa. O chefe com horÃƒÆ’Ã‚Â¡rio prÃƒÆ’Ã‚Â³prio sÃƒÆ’Ã‚Â³ ÃƒÆ’Ã‚Â© procurado dentro das faixas dele (mesmo fora da janela geral); os demais seguem a janela geral. VÃƒÆ’Ã‚Â¡rias linhas com o mesmo chefe viram vÃƒÆ’Ã‚Â¡rias faixas (nome comparado sem acento, caixa ou ÃƒÂ¢Ã‹Å“Ã¢â‚¬Â¦). A lista de chefes sÃƒÆ’Ã‚Â³ abre se existir alguma janela aberta (geral ou de chefe especÃƒÆ’Ã‚Â­fico). Vale tambÃƒÆ’Ã‚Â©m na Rotina executando Chefes + Upar.
- **CorreÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o do modo que voltava para Upar/recarregava em loop:** ao escolher um modo ou horÃƒÆ’Ã‚Â¡rio pendente e clicar em **LIGADO/Play**, o bot pausava e clicava em **Aplicar modo e recarregar** por clique fÃƒÆ’Ã‚Â­sico (AHK); se o botÃƒÆ’Ã‚Â£o estivesse fora da ÃƒÆ’Ã‚Â¡rea visÃƒÆ’Ã‚Â­vel do painel ou o AHK falhasse, a configuraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o nÃƒÆ’Ã‚Â£o era salva e cada F5/LIGADO repetia o ciclo, voltando ao modo salvo. Agora o Aplicar pendente usa o clique direto no botÃƒÆ’Ã‚Â£o (sem depender do AHK/posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o) e confere tambÃƒÆ’Ã‚Â©m as novas faixas/horÃƒÆ’Ã‚Â¡rios por chefe antes de considerar pendente.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.36) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.35

- **EvoluÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de Tier sozinha (T2, T3 e T4):** o jogo para de dar XP quando o herÃƒÆ’Ã‚Â³i chega ao nÃƒÆ’Ã‚Â­vel mÃƒÆ’Ã‚Â¡ximo do Tier (T1 Nv 100, T2 Nv 200, T3 Nv 400, T4 Nv 600) e a evoluÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o sÃƒÆ’Ã‚Â³ acontece no **Menu ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ EvoluÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Evoluir ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ confirmar** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â o bot nÃƒÆ’Ã‚Â£o fazia isso e ficava caÃƒÆ’Ã‚Â§ando com 0 XP. Agora, ao atingir o nÃƒÆ’Ã‚Â­vel mÃƒÆ’Ã‚Â¡ximo, o bot abre o menu, entra em **EvoluÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o**, confere se o botÃƒÆ’Ã‚Â£o **Evoluir** estÃƒÆ’Ã‚Â¡ liberado (requisitos concluÃƒÆ’Ã‚Â­dos) e confirma a evoluÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o sozinho; a pÃƒÆ’Ã‚Â¡gina recarrega, o herÃƒÆ’Ã‚Â³i volta ao Nv 1 no Tier seguinte e o bot retoma o farm (refazendo a build configurada). Se faltar algum requisito (ex.: **Mapas da CaÃƒÆ’Ã‚Â§ada 6/10**, **RelÃƒÆ’Ã‚Â­quias 0/2** para o T3), registra os pendentes no log e tenta de novo a cada minuto. Funciona nos modos de campo (Upar, Chefes + Upar, Chefes, Chefe de mapa e Farm de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes) e fica de fora de Evento, Dungeon, Pescaria, MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, Pepita, SobrevivÃƒÆ’Ã‚Âªncia e chefes de coleta/mistura.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.35) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Em **FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes** hÃƒÆ’Ã‚Â¡ a chave nova **Evoluir de Tier sozinho** (ligada por padrÃƒÆ’Ã‚Â£o). A evoluÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o em si ÃƒÆ’Ã‚Â© do jogo e zera nÃƒÆ’Ã‚Â­vel (volta ao 1), atributos, habilidades, maestrias e builds ao subir de Tier ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â itens e atributos dos itens ficam; o bot refaz a Build configurada em Modo depois do recarregamento. Sem custo em ouro pelos testes feitos nesta versÃƒÆ’Ã‚Â£o; o AHK/Linux nÃƒÆ’Ã‚Â£o mudam.

## vtbox.js 3.43.34

- **Cooldown mapeado por atalho + atraso adaptativo:** antes havia um intervalo global fixo de 0,7ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“1,2 s entre qualquer skill, e uma skill podia sair exatamente no instante em que a recarga acabava (quando a janela jÃƒÆ’Ã‚Â¡ estava livre). Agora o bot acompanha o estado `rcb-recarga` de cada botÃƒÆ’Ã‚Â£o da barra ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â inclusive skills usadas pelo AutomÃƒÆ’Ã‚Â¡tico do jogo (F) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â e, quando a recarga daquele atalho termina, espera um atraso sorteado de **0,5ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“1,2 s** (com **10%** de chance de somar mais 0,4ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“1,2 s) antes de teclÃƒÆ’Ã‚Â¡-lo de novo. Entre duas teclas quaisquer hÃƒÆ’Ã‚Â¡ um intervalo mÃƒÆ’Ã‚Â­nimo aleatÃƒÆ’Ã‚Â³rio de **80ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“200 ms**, entÃƒÆ’Ã‚Â£o duas skills prontas ao mesmo tempo saem em sequÃƒÆ’Ã‚Âªncia (como um combo humano), nunca no mesmo milissegundo. Skill que nÃƒÆ’Ã‚Â£o mostra recarga (ou tecla recusada) tambÃƒÆ’Ã‚Â©m espera o atraso a partir da tecla.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.34) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro; o AHK/Linux nÃƒÆ’Ã‚Â£o mudam.

## vtbox.js 3.43.33

- **Skills e buffs em todos os modos, por tecla fÃƒÆ’Ã‚Â­sica:** o Bot Completo agora usa **todos os atalhos da barra que tenham skill alocada** (ordem da barra), e nÃƒÆ’Ã‚Â£o sÃƒÆ’Ã‚Â³ a lista de buffs/skills de Ajustes, disparando a **tecla fÃƒÆ’Ã‚Â­sica** do atalho (`VTAHK.tecla` ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ AHK `K|vk`, `isTrusted: true` como teclado real); o clique no botÃƒÆ’Ã‚Â£o da barra fica sÃƒÆ’Ã‚Â³ como reserva quando o rÃƒÆ’Ã‚Â³tulo nÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© uma tecla conhecida ou o AHK falha. Antes as skills eram acionadas por clique no botÃƒÆ’Ã‚Â£o.
- **Upar e Chefes + Upar no campo:** durante o farm, as skills/buffs ficam com o bot (uma a cada 0,7ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“1,2 s, pulando as em recarga) e o AutomÃƒÆ’Ã‚Â¡tico do jogo (F) continua ligado; as poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes seguem com o AutomÃƒÆ’Ã‚Â¡tico. O **Evento** tambÃƒÆ’Ã‚Â©m passa a usar as skills/buffs da barra pelo bot (poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes, cartas, vendas, ovos e pontos continuam sem aÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o do bot).
- **Tempo de tecla aleatÃƒÆ’Ã‚Â³rio:** `arc-cliques.ahk` e `arc-cliques-linux.py` agora seguram a tecla por um tempo sorteado entre **35 e 95 ms** (antes 18 ms fixos), mais parecido com um toque humano.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.33) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Para o tempo de tecla novo, substitua tambÃƒÆ’Ã‚Â©m `arc-hardening/arc-cliques.ahk` (Windows) e reinicie o AutoHotkey, ou `arc-hardening/arc-cliques-linux.py` (Linux) e reinicie o serviÃƒÆ’Ã‚Â§o. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.32

- **Dungeon: fim das chaves:** quando as chaves do dia acabam, a carta da Dungeon troca **Entrar** por **Sem chaves**; o bot entendia isso como "dungeon bloqueada" e terminava com a mensagem errada. Agora reconhece **Sem chaves** (ou 0 chaves restantes) e termina com **"Acabaram as chaves de hoje."**, como descrito no README.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.32) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.31

- **Dungeon: poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de vida 10% mais cedo no chefe (Bot Completo):** o limiar extra de +10% ao enfrentar o chefe sÃƒÆ’Ã‚Â³ valia no bot avulso; no Bot Completo a poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o esperava o limite normal (65%) e o chefe da Fornalha tirava o resto da vida entre uma poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e outra. Agora o limiar do chefe vale tambÃƒÆ’Ã‚Â©m no Bot Completo (limitado a 95%), usando as mesmas poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes e os mesmos intervalos de 0,7ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“1,2 s.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.31) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.30

- **Compra de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes no Magnus falhava com "nÃƒÆ’Ã‚Â£o achei o Magnus em ServiÃƒÆ’Ã‚Â§os":** o bot abria o menu e clicava em ServiÃƒÆ’Ã‚Â§os depois de um tempo fixo (450 ms) e procurava a linha do Magnus com outro tempo fixo (700 ms). Se o menu ainda estava animando, o clique caÃƒÆ’Ã‚Â­a no lugar errado e a compra nÃƒÆ’Ã‚Â£o acontecia ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â na Dungeon ficava sem poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes de vida e morria nas ondas e no chefe. Agora espera o item ServiÃƒÆ’Ã‚Â§os e a linha do Magnus ficarem visÃƒÆ’Ã‚Â­veis de verdade (atÃƒÆ’Ã‚Â© ~1,2 s e ~2,4 s). Encontrado ao vivo na Fornalha com "Comprar poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes no Magnus" ligado.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.30) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.29

- **Build 2/3 vazia copia a build atual:** na confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o **"Build vazia ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â ComeÃƒÆ’Ã‚Â§ar do zero ou copiar a atual?"**, o bot escolhia **ComeÃƒÆ’Ã‚Â§ar do zero**: na Dungeon (que usa a Build 2) o personagem ficava sem habilidades e morria nas ondas e no chefe. Agora escolhe **Copiar a Build atual** (ex.: Build 1 de combate); se a cÃƒÆ’Ã‚Â³pia nÃƒÆ’Ã‚Â£o estiver disponÃƒÆ’Ã‚Â­vel, volta a **ComeÃƒÆ’Ã‚Â§ar do zero**. Encontrado ao vivo na Fornalha de Brasgor.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.29) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em tiers, pontos ou ouro.

## vtbox.js 3.43.28

- **Dungeon: setas iam para o mapa antigo.** Ao entrar na Dungeon, o iframe do campo (`#vtCampo`, mapa da mina/campo anterior) continua na pÃƒÆ’Ã‚Â¡gina, sobreposto pelo iframe da Dungeon. `focarFrameJogo` (ponte AHK) focava `#vtCampo` primeiro: o teclado fÃƒÆ’Ã‚Â­sico ia para o mapa antigo e o herÃƒÆ’Ã‚Â³i **nÃƒÆ’Ã‚Â£o andava** na Dungeon ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â o bot ficava em "indo: alavanca A1" atÃƒÆ’Ã‚Â© pausar por 150 s sem progresso. Agora o iframe visÃƒÆ’Ã‚Â­vel com `VT_MAPA.dungeon` tem prioridade no foco; o resto (campo, mina, Upar) continua igual.
- **Dungeon: entrada com confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e Destravar.** Na entrada, se o jogo pedir confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ("Entrar na FornalhaÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦?"), o bot confirma em **Ir** em vez de esperar 20 s e tentar de novo. E o relÃƒÆ’Ã‚Â³gio de "parado" do `andaAte` agora sÃƒÆ’Ã‚Â³ reinicia com deslocamento real (3 px): antes, ficar a menos de 26 px do alvo sem conseguir chegar aos 10 px (parede/obstÃƒÆ’Ã‚Â¡culo) zerava o relÃƒÆ’Ã‚Â³gio e o **Destravar** nunca era clicado.
- **Testes de Dungeon:** `dungeon-tumba` (41/41), `dungeon-galeria` (7/7) e `dg-modelo` (13/13) voltaram a passar (VTAHK de teste e chamadas `await` nas funÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes assÃƒÆ’Ã‚Â­ncronas).
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.28) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.27

- **DiÃƒÆ’Ã‚Â¡logo pendente travava a coleta ("preparando CaÃƒÆ’Ã‚Â§ada para a coleta"):** qualquer confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o aberta na tela (ex.: "Ir para PraÃƒÆ’Ã‚Â§a?") fazia `pararOndasParaAtividade` retornar `false` para sempre, e Minerar (pepita)/MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o pausavam com `Sem resposta em preparando CaÃƒÆ’Ã‚Â§ada para a coleta`. Agora, se o diÃƒÆ’Ã‚Â¡logo nÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© o de parar a CaÃƒÆ’Ã‚Â§ada, o bot clica em **Cancelar** e libera a coleta no tique seguinte; o de parar a CaÃƒÆ’Ã‚Â§ada continua sendo confirmado em **Ir**.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.27) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.26

- **Minerar (pepita)/MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o travados em "preparando CaÃƒÆ’Ã‚Â§ada para a coleta":** o painel da CaÃƒÆ’Ã‚Â§ada fechado continua no DOM com o botÃƒÆ’Ã‚Â£o **Parar caÃƒÆ’Ã‚Â§ada** escondido; `lerCac()` contava esse botÃƒÆ’Ã‚Â£o oculto como CaÃƒÆ’Ã‚Â§ada ativa e `prepararColeta` reabria o painel para sempre atÃƒÆ’Ã‚Â© pausar com `Sem resposta em preparando CaÃƒÆ’Ã‚Â§ada para a coleta`. Agora sÃƒÆ’Ã‚Â³ painÃƒÆ’Ã‚Â©is visÃƒÆ’Ã‚Â­veis contam; com a CaÃƒÆ’Ã‚Â§ada fechada, a coleta ÃƒÆ’Ã‚Â© liberada na hora. (Encontrado ao vivo na 3.43.25, que passou a parar a CaÃƒÆ’Ã‚Â§ada no Minerar (pepita).)
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.26) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.25

- **Minerar (pepita) e a CaÃƒÆ’Ã‚Â§ada:** com **Manter a CaÃƒÆ’Ã‚Â§ada ligada** marcado (opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o que vem do Upar/Chefes), o bot iniciava/retomava a CaÃƒÆ’Ã‚Â§ada (ex.: em Vales Primaveris) enquanto minerava no salÃƒÆ’Ã‚Â£o da mina. Depois de uma troca de servidor, o jogo passou a responder **"VocÃƒÆ’Ã‚Âª precisa de uma picareta: fale com o Grumbar, na PraÃƒÆ’Ã‚Â§a."** a cada clique no Ferro, mesmo com a Picareta de Ferro na ficha, e o bot ficava em "sem XP Ãƒâ€šÃ‚Â· aguardando as jazidas renascerem" atÃƒÆ’Ã‚Â© pausar. AlÃƒÆ’Ã‚Â©m disso, ao tentar parar a CaÃƒÆ’Ã‚Â§ada pelo salÃƒÆ’Ã‚Â£o, sÃƒÆ’Ã‚Â³ encontrava o botÃƒÆ’Ã‚Â£o compacto **Parar** (`.vlb-parar`) na Pescaria e pausava em `Sem resposta em preparando CaÃƒÆ’Ã‚Â§ada para a coleta`. Agora o Minerar (pepita) para a CaÃƒÆ’Ã‚Â§ada antes de minerar, usa o botÃƒÆ’Ã‚Â£o compacto Parar em qualquer atividade e nÃƒÆ’Ã‚Â£o religa a CaÃƒÆ’Ã‚Â§ada durante a coleta; a preferÃƒÆ’Ã‚Âªncia salva continua valendo em MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e Upar.
- **Pepita creditada na troca de servidor:** o ouro ÃƒÆ’Ã‚Â© o mesmo da conta entre servidores; a ÃƒÆ’Ã‚Âºltima leitura da carteira ÃƒÆ’Ã‚Â© mantida na troca do Minerar (pepita), entÃƒÆ’Ã‚Â£o uma pepita creditada enquanto o HUD ainda estÃƒÆ’Ã‚Â¡ carregando nÃƒÆ’Ã‚Â£o se perde mais na contagem.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.25) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.24

- **Build vazia (Build 2/3) na troca de build:** ao ativar uma Build 2/3 ainda vazia, o jogo pergunta **"Build vazia ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â ComeÃƒÆ’Ã‚Â§ar do zero ou copiar a atual?"** antes de trocar. O bot nÃƒÆ’Ã‚Â£o respondia esse aviso e pausava com `Sem resposta em preparando build. Confira o jogo.` em Pescaria, MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, Minerar (pepita) e Dungeon. Agora ele escolhe **ComeÃƒÆ’Ã‚Â§ar do zero** (o mesmo critÃƒÆ’Ã‚Â©rio da preparaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de build jÃƒÆ’Ã‚Â¡ existente) e conclui a troca. Encontrado ao vivo no Minerar (pepita) com a Build 2 vazia.
- **Testes do Bot de Chefes:** o harness de `bot-chefes-farm.test.cjs` agora fornece o `VTAHK` de teste; o arquivo passa inteiro (49/49, antes 16/32) e ganhou o caso da Build vazia.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.24) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds jÃƒÆ’Ã‚Â¡ montadas, tiers, pontos ou ouro.

## vtbox.js 3.43.23

- **Minerar (pepita) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â contagem de pepitas:** antes uma pepita registrada bloqueava qualquer outra por 10 s e um ÃƒÆ’Ã‚Âºnico crÃƒÆ’Ã‚Â©dito na carteira sÃƒÆ’Ã‚Â³ era aceito se fosse exatamente 8, 11, 14 ou 25 mil; dois prÃƒÆ’Ã‚Âªmios prÃƒÆ’Ã‚Â³ximos (ou somados no mesmo crÃƒÆ’Ã‚Â©dito, ex.: 33.000 = 25.000 + 8.000) podiam passar batido e o bot ia alÃƒÆ’Ã‚Â©m do limite diÃƒÆ’Ã‚Â¡rio. Agora cada pepita conta, inclusive quando o crÃƒÆ’Ã‚Â©dito soma duas ou trÃƒÆ’Ã‚Âªs e quando chegam em sequÃƒÆ’Ã‚Âªncia; no fallback pelo chat, cada valor da mensagem conta. Outros ganhos de ouro e o conserto continuam fora da conta.
- **Minerar (pepita) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â menos tempo parado apÃƒÆ’Ã‚Â³s troca de servidor:** a ficha de profissÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© do personagem, nÃƒÆ’Ã‚Â£o do servidor. O bot deixa de reabrir **ProfissÃƒÆ’Ã‚Âµes** sÃƒÆ’Ã‚Â³ porque trocou de servidor (inclusive quando a troca estava indisponÃƒÆ’Ã‚Â­vel) e volta a mirar o Ferro da tela nova cerca de 2 s mais cedo; XP e durabilidade continuam sendo medidos a partir da ÃƒÆ’Ã‚Âºltima ficha real e a releitura de 30 s segue valendo.
- **Testes de MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o/Pescaria:** os testes de `mineracao-ouro`, `mineracao-interface`, `mina-percurso`, `conserto-osric`, `chefes-mineracao`, `chefes-mineracao-janelas` e `pesca` agora definem o `VTAHK` de teste (como `farm-janelas`/`unificado` jÃƒÆ’Ã‚Â¡ faziam) e voltam a passar; novos testes cobrem a contagem de pepitas e a ficha apÃƒÆ’Ã‚Â³s troca.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.23) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro; o OCR local nÃƒÆ’Ã‚Â£o muda.

## vtbox.js 3.43.22

- **CAPTCHA pausava o prÃƒÆ’Ã‚Â³prio observador:** ao detectar o desafio, o observador desliga o bot com um clique fÃƒÆ’Ã‚Â­sico no botÃƒÆ’Ã‚Â£o de ligar; esse clique era lido como clique do operador (`pausa_pelo_operador`), o ensaio congelava em "Pausado pelo operador" e o OCR sÃƒÆ’Ã‚Â³ era usado se alguÃƒÆ’Ã‚Â©m clicasse **Retomar**. Agora o clique que o prÃƒÆ’Ã‚Â³prio observador dÃƒÆ’Ã‚Â¡ no botÃƒÆ’Ã‚Â£o nÃƒÆ’Ã‚Â£o conta como pausa do operador; cliques manuais no botÃƒÆ’Ã‚Â£o (e F8) continuam pausando o ensaio como antes. `definirPausa` tambÃƒÆ’Ã‚Â©m nÃƒÆ’Ã‚Â£o registra retomada quando o ensaio jÃƒÆ’Ã‚Â¡ nÃƒÆ’Ã‚Â£o estava pausado.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.22) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions` (mantenha o modo do desenvolvedor ligado). Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro; o OCR local nÃƒÆ’Ã‚Â£o precisa de nova alteraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o alÃƒÆ’Ã‚Â©m do `captcha_solver.py` da 3.43.21.

## vtbox.js 3.43.21

- **CAPTCHA nÃƒÆ’Ã‚Â£o resolvido na extensÃƒÆ’Ã‚Â£o:** o OCR respondia **403 `unauthorized`** a todo `/solve` enviado pela ponte da extensÃƒÆ’Ã‚Â£o, porque o service worker manda `Origin: chrome-extension://<id>` e o servidor local sÃƒÆ’Ã‚Â³ aceitava `https://arcmmo.com` e `https://www.arcmmo.com`. O painel mostrava "OCR local pronto, sem chave", mas cada leitura caÃƒÆ’Ã‚Â­a em `erro_no_servico_ocr` e o bot pausava no CAPTCHA. `audit/captcha_solver.py` agora aceita tambÃƒÆ’Ã‚Â©m a origem `chrome-extension://<32 letras>`; pedidos de outras origens continuam recusados.
- **Mapa do Mundo ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â ficha "VocÃƒÆ’Ã‚Âª estÃƒÆ’Ã‚Â¡ aqui":** ao abrir o Mapa do Mundo, o jogo mostra a ficha do mapa atual (`#amuFicha`) como uma camada de tela cheia por cima da lista de mapas; o clique no item de destino caÃƒÆ’Ã‚Â­a nessa camada e o mapa continuava em "VocÃƒÆ’Ã‚Âª estÃƒÆ’Ã‚Â¡ aqui". O bot agora fecha a ficha (`.amf-x`) antes de escolher o mapa na lista. Antes ele repetia `indo para <mapa> ÃƒÆ’Ã¢â‚¬â€N` sem sair da PraÃƒÆ’Ã‚Â§a.
- **Para atualizar:** substitua `audit/captcha_solver.py` na cÃƒÆ’Ã‚Â³pia em uso (ex.: `audit/` do seu BOT) e reinicie o OCR local (feche o processo antigo e rode `iniciar_ocr.py`/`Iniciar-OCR.bat`); a correÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o sÃƒÆ’Ã‚Â³ vale no processo novo. Atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.21) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.20

- **AutomÃƒÆ’Ã‚Â¡tico na cidade:** com o personagem na **PraÃƒÆ’Ã‚Â§a** (cidade), o bot deixava o AutomÃƒÆ’Ã‚Â¡tico (F) ligado e o jogo ficava atacando os **bonecos de treino** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â por exemplo, ao voltar de chefe ou arena. Agora, na PraÃƒÆ’Ã‚Â§a, o bot desliga o AutomÃƒÆ’Ã‚Â¡tico e nÃƒÆ’Ã‚Â£o religa enquanto estiver na cidade; ao entrar em campo ou arena ele volta normalmente.
- **Mapa "VocÃƒÆ’Ã‚Âª estÃƒÆ’Ã‚Â¡ aqui":** se a tela do Mapa do Mundo jÃƒÆ’Ã‚Â¡ mostrar o destino como "VocÃƒÆ’Ã‚Âª estÃƒÆ’Ã‚Â¡ aqui" (ex.: logo apÃƒÆ’Ã‚Â³s vencer um chefe de progressÃƒÆ’Ã‚Â£o, que leva ao mapa novo), o bot considera que jÃƒÆ’Ã‚Â¡ chegou, em vez de registrar `Teleporte Ãƒâ€šÃ‚Â· <mapa> bloqueado: VocÃƒÆ’Ã‚Âª estÃƒÆ’Ã‚Â¡ aqui` e tentar de novo.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.20) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds ou tiers.

## vtbox.js 3.43.19

- **Pontos em Chefes + Upar:** com a janela **Combate ao Chefe** aberta no campo (esperando favorito), ela fica por cima dos atalhos **Pts. de atributo livres** e **Pts. de hab. livres**: o clique fÃƒÆ’Ã‚Â­sico caÃƒÆ’Ã‚Â­a na janela e a distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o repetia `janela indisponÃƒÆ’Ã‚Â­vel ou ediÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o pendente` a cada 30 s, deixando pontos parados. Agora, quando o atalho estÃƒÆ’Ã‚Â¡ coberto, o bot dispara o clique direto no atalho; a ficha e a janela de Habilidades abrem por cima da janela de chefes e compram normalmente. Sem mudanÃƒÆ’Ã‚Â§a no clique fÃƒÆ’Ã‚Â­sico quando o atalho estÃƒÆ’Ã‚Â¡ livre.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.19) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds ou tiers.

## vtbox.js 3.43.18

- **Janelas esquecidas abertas:** quando o **Mapa do Mundo**, o **Ranking**, o **menu (Esc)**, a ficha de **Atributos**, **Habilidades**, o livro de **MissÃƒÆ’Ã‚Âµes** ou **Conquistas** ficam abertos sobre o jogo, o bot fecha a janela sozinho antes de continuar (no ciclo do Upar e do farm de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes). Antes, uma janela aberta por engano bloqueava os atalhos de pontos: a distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o repetia "janela indisponÃƒÆ’Ã‚Â­vel" / "prÃƒÆ’Ã‚Â©via divergente", os pontos ficavam parados e o bot parecia travado. NÃƒÆ’Ã‚Â£o fecha nada durante luta, viagem ou arena.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.18) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds ou tiers.

## vtbox.js 3.43.17

- **Farm de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes sem ouro avanÃƒÆ’Ã‚Â§a a progressÃƒÆ’Ã‚Â£o do mapa:** quando o mapa do nÃƒÆ’Ã‚Â­vel estÃƒÆ’Ã‚Â¡ preso a um chefe de progressÃƒÆ’Ã‚Â£o (ex.: Vale Sereno exige derrotar Thornmaw, em Bosque das Miragens), o farm forÃƒÆ’Ã‚Â§ado enfrenta os chefes pendentes em ordem (Krolgar ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Skarwing ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Thornmaw) e sÃƒÆ’Ã‚Â³ entÃƒÆ’Ã‚Â£o sobe para o mapa do nÃƒÆ’Ã‚Â­vel. Antes ficava no mapa liberado mais baixo (Clareira do Alvorecer) com puniÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de XP. Durante a luta o bot espera, com AutomÃƒÆ’Ã‚Â¡tico e cura ligados, e retoma o farm depois.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.17) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds ou tiers.

## vtbox.js 3.43.16

- **Farm de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes sem ouro sÃƒÆ’Ã‚Â³ muda para mapa liberado:** a subida de mapa pelo nÃƒÆ’Ã‚Â­vel (3.43.14) agora sÃƒÆ’Ã‚Â³ escolhe mapas jÃƒÆ’Ã‚Â¡ abertos no jogo. Se o mapa do nÃƒÆ’Ã‚Â­vel estiver preso a um chefe de progressÃƒÆ’Ã‚Â£o (ex.: Bosque das Miragens pede derrotar Skarwing), o farm segue no melhor mapa liberado em vez de repetir "indo paraÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦" sem sair do lugar. Os chefes de progressÃƒÆ’Ã‚Â£o continuam com o Upar normal quando o farm termina.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.16) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds ou tiers.

## vtbox.js 3.43.15

- **MissÃƒÆ’Ã‚Âµes e conquistas no Upar e no Chefes + Upar:** ao iniciar nesses modos, o bot entrega as missÃƒÆ’Ã‚Âµes prontas (inclusive durante o farm automÃƒÆ’Ã‚Â¡tico de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes, quando antes elas ficavam para depois) e abre **Menu ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Conquistas** para receber o que jÃƒÆ’Ã‚Â¡ estÃƒÆ’Ã‚Â¡ pronto em cada categoria (**Coletar tudo**) e o **baÃƒÆ’Ã‚Âº de nÃƒÆ’Ã‚Â­vel** do rodapÃƒÆ’Ã‚Â©, que paga presa e ouro. A verificaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o das conquistas se repete a cada **30 minutos** e sÃƒÆ’Ã‚Â³ abre a janela quando o jogo informa que hÃƒÆ’Ã‚Â¡ algo pronto. NÃƒÆ’Ã‚Â£o persegue conquista nova, nÃƒÆ’Ã‚Â£o muda os pontos escolhidos e fecha a janela e os avisos do jogo no fim. Evento e os demais modos nÃƒÆ’Ã‚Â£o mudam.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.15) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds ou tiers; os baÃƒÆ’Ã‚Âºs de conquista creditam ouro e presa conforme as regras do jogo.

## vtbox.js 3.43.14

- **Vendas tambÃƒÆ’Ã‚Â©m no Upar, no farm de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes e na Dungeon:** a rodada de vendas (**Anunciar no Valtor** e **Vender no Ferreiro**, conforme **Vendas ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Perfil deste personagem** e **Vender a cada**, mÃƒÆ’Ã‚Â­nimo de 3 min) agora tambÃƒÆ’Ã‚Â©m roda na manutenÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o desses modos, fora das lutas. Antes sÃƒÆ’Ã‚Â³ rodava nos modos de Chefes: em Upar e no farm de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes a mochila acumulava itens e o ouro ficava em 0. Por isso as habilidades que custam ouro (Ritmo de CaÃƒÆ’Ã‚Â§a R1, 150 ouro, e as seguintes) ficavam sem compra, com pontos parados, e as poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes "acabando e sem ouro" mantinham o farm forÃƒÆ’Ã‚Â§ado. Chefes globais, Chefes + Upar, Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, Chefes + Pescaria e Chefes + Dungeon continuam iguais; SobrevivÃƒÆ’Ã‚Âªncia, Pescaria e MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o seguem sem vendas automÃƒÆ’Ã‚Â¡ticas.
- **Farm de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes sem ouro acompanha o nÃƒÆ’Ã‚Â­vel:** o farm forÃƒÆ’Ã‚Â§ado por falta de ouro escolhia o mapa na largada e ficava nele. Agora ele sobe para o mapa do nÃƒÆ’Ã‚Â­vel atual quando o personagem passa da faixa (ex.: Clareira do Alvorecer 1ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“10 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Trilha dos Ventos 11ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“16 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Bosque das Miragens 17ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“23 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦), mantendo a meta de 250 poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes de cada tipo. O mapa novo fica salvo e sobrevive ÃƒÆ’Ã‚Â  recarga.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.14) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds ou tiers. O ouro das vendas passa a ser gasto nas regras atuais de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes e habilidades/maestrias (a partir de 150 ouro por maestria na Build 1, e compra de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes quando **Comprar poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes** estiver ligado).

## Sem versÃƒÆ’Ã‚Â£o

- **Cliques fÃƒÆ’Ã‚Â­sicos no Linux:** [arc-hardening/arc-cliques-linux.py](arc-hardening/arc-cliques-linux.py) ÃƒÆ’Ã‚Â© o equivalente do `arc-cliques.ahk` no Linux: escuta `127.0.0.1:8766` com o mesmo protocolo (`GET /ping`, `POST /acao` para clique esquerdo/direito e tecla/tecla segurada) usando `xdotool` (X11/XWayland, com ativaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o da janela pelo tÃƒÆ’Ã‚Â­tulo) ou `ydotool` (Wayland nativo). O bot nÃƒÆ’Ã‚Â£o mudou: continua testando a porta 8766 e usa o serviÃƒÆ’Ã‚Â§o que responder, sem detectar sistema operacional. [Iniciar-Bot.sh](Iniciar-Bot.sh) sobe cliques fÃƒÆ’Ã‚Â­sicos e OCR juntos; sem `xdotool`/`ydotool` o bot segue no fallback sintÃƒÆ’Ã‚Â©tico. InstruÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes e calibraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de escala em **Cliques fÃƒÆ’Ã‚Â­sicos no Linux** no README. Sem mudanÃƒÆ’Ã‚Â§a na versÃƒÆ’Ã‚Â£o do userscript.
- **`Iniciar-Bot.bat` (Windows):** inicia o `arc-hardening/arc-cliques.ahk` com AutoHotkey v2 e reutiliza ou sobe o OCR local (`Iniciar-OCR.bat`) em um ÃƒÆ’Ã‚Âºnico duplo clique. Se o `.venv-audit` nÃƒÆ’Ã‚Â£o existir, mostra os comandos de preparaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o. **`Instalar-Autostart-Bot.bat`** cria o atalho `ARC Bot.lnk` em `shell:startup` para subir AHK + OCR junto com o Windows. Sem mudanÃƒÆ’Ã‚Â§a na versÃƒÆ’Ã‚Â£o do userscript.

## vtbox.js 3.43.13

- **Cliques fÃƒÆ’Ã‚Â­sicos no Chrome de verdade:** na extensÃƒÆ’Ã‚Â£o, todas as chamadas `GM_xmlhttpRequest` passam a ir pelo `bridge.js` + `background.js` (service worker), inclusive o ping/aÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o do AHK (`127.0.0.1:8766`), o `/solve` do OCR e o `ntfy.sh`. Antes o XHR da pÃƒÆ’Ã‚Â¡gina era bloqueado pela CSP do `/jogar`; o AHK ficava offline e todo clique saÃƒÆ’Ã‚Â­a sintÃƒÆ’Ã‚Â©tico (`isTrusted:false`), que o jogo registra como `real:0` no `/api/log`. O manifest da extensÃƒÆ’Ã‚Â£o sobe para **1.2.0** com permissÃƒÆ’Ã‚Âµes para `8766`, `localhost` e `ntfy.sh`. Mantenha `arc-cliques.ahk` rodando; `VTAHK._estado().online` deve ficar `true`.
- **Humanizador:** agora tambÃƒÆ’Ã‚Â©m faz as pausas humanas curtas durante a atividade `pocoes` (farm automÃƒÆ’Ã‚Â¡tico de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes), fora de arena/chefe.
- **Farm sem ouro:** o farm automÃƒÆ’Ã‚Â¡tico de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes escolhe o mapa mais prÃƒÆ’Ã‚Â³ximo do nÃƒÆ’Ã‚Â­vel atual em vez de sempre a Clareira do Alvorecer; evita um personagem de Nv 20+ preso em mapa Nv 1ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“10.
- **Menos assinaturas na pÃƒÆ’Ã‚Â¡gina:** os globais do bot (`VTAHK`, `VTRuntime`, `ARCCompleto*`, `GM_*`, `unsafeWindow`) deixam de aparecer em `Object.keys(window)`.
- **Grupo:** comparaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de servidor de membros agora normaliza nome/id com `servidorMembro` em `lerMembros` e `convocarPtFixa`.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.13) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions` (manifest **1.2.0**). Mantenha o `arc-cliques.ahk` aberto para cliques `isTrusted`. Sem mudanÃƒÆ’Ã‚Â§as em builds ou tiers; gastos de pontos/ouro seguem as regras atuais.

## vtbox.js 3.43.12

- **Pontos durante o farm de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes no Upar:** quando o modo base ÃƒÆ’Ã‚Â© Upar e o farm automÃƒÆ’Ã‚Â¡tico de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes assume a atividade (`pocoes`), o bot continua distribuindo pontos de atributo e habilidade conforme o preset escolhido. Antes a distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o parava enquanto o farm de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes estava ativo e os pontos acumulavam.
- A regra continua restrita ao Upar (`modoBase === 'upar'`); Evento, Dungeon, MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, Pescaria, SobrevivÃƒÆ’Ã‚Âªncia, o preset Manual e build divergente permanecem sem distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.
- Em Upar, atributos e habilidades podem ser gastos durante o farm de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes; **Farm Ãƒâ€šÃ‚Â· INT ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ VIT + habilidades** continua sendo o ÃƒÆ’Ã‚Âºnico preset que altera atributos.
- **Para atualizar:** instale ou atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.12) no Tampermonkey, ou rode `python renomear.py` para regenerar o bundle da extensÃƒÆ’Ã‚Â£o e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em tiers ou receitas.

## vtbox.js 3.43.11

- **Humanizador mais seguro:** o fallback sintÃƒÆ’Ã‚Â©tico sÃƒÆ’Ã‚Â³ humaniza os eventos criados pelo prÃƒÆ’Ã‚Â³prio bot, preserva as coordenadas informadas (`clientX/clientY`), usa `pointerId: 1` e o init completo de `MouseEvent`/`PointerEvent`. O patch global de `EventTarget.prototype.dispatchEvent` deixa de ficar ativo depois do fallback.
- **Pausa do humanizador:** sÃƒÆ’Ã‚Â³ acontece em espera/upar fora de chefe, dungeon, pesca, mineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e SobrevivÃƒÆ’Ã‚Âªncia; nÃƒÆ’Ã‚Â£o grava mais `ligado=false` em `vtCfg` (uma recarga durante a pausa nÃƒÆ’Ã‚Â£o desliga o bot). Vida e Mana voltam a usar o valor salvo em `vtCfg` como base: o humanizador varia o limite efetivo sem alterar o objeto de configuraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.
- **CAPTCHA:** o observador reconhece o desafio tambÃƒÆ’Ã‚Â©m em iframe e com o texto do bot legado, nÃƒÆ’Ã‚Â£o fica mais preso em `aguardando_novo_captcha` em Upar/Pescaria/Farm de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes, dÃƒÆ’Ã‚Â¡ 20 s de espera quando o desafio ainda estÃƒÆ’Ã‚Â¡ aberto e zera as tentativas/flags apÃƒÆ’Ã‚Â³s o sucesso.
- **Ponte da extensÃƒÆ’Ã‚Â£o:** o fallback de `GM_xmlhttpRequest` passa a expor `responseHeaders`, e a leitura de comandos usa o relÃƒÆ’Ã‚Â³gio local quando o cabeÃƒÆ’Ã‚Â§alho `Date` nÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© exposto; os comandos antigos do ntfy (mais de 10 min) voltam a ser ignorados na extensÃƒÆ’Ã‚Â£o.
- **Build:** a ponte AHK virou `unificado/ponte-ahk.js` e ÃƒÆ’Ã‚Â© incluÃƒÆ’Ã‚Â­da por `unificado/build.py`; as alteraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes de clique fÃƒÆ’Ã‚Â­sico foram portadas para os mÃƒÆ’Ã‚Â³dulos de origem, e `python unificado/build.py --check` volta a passar.
- **Para atualizar:** instale ou atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.11) no Tampermonkey, ou rode `python renomear.py` para regenerar o bundle da extensÃƒÆ’Ã‚Â£o e recarregue a vtbox em `chrome://extensions`. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.10

- **Cliques e teclas fÃƒÆ’Ã‚Â­sicos via AutoHotkey:** a `arc-hardening/vtbox.js` agora envia os cliques, cliques direitos e teclas para `arc-hardening/arc-cliques.ahk` em `http://127.0.0.1:8766`, e o AHK executa o clique/tecla fÃƒÆ’Ã‚Â­sico (`isTrusted`). Se o AHK nÃƒÆ’Ã‚Â£o estiver rodando ou nÃƒÆ’Ã‚Â£o responder em 500 ms, o bot usa o evento sintÃƒÆ’Ã‚Â©tico antigo como fallback. Downloads, importaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de arquivo e `document.body.click()` continuam sintÃƒÆ’Ã‚Â©ticos. Para usar, execute `arc-cliques.ahk` junto do jogo; sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou gastos de ouro.
- **Ponte AHK ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â espera curta e foco do frame:** depois do clique fÃƒÆ’Ã‚Â­sico, `pararBot`, `botaoHud` e `entrar` agora fazem polling do estado esperado por atÃƒÆ’Ã‚Â© 300 ms, sem travar se nÃƒÆ’Ã‚Â£o chegar. As teclas fÃƒÆ’Ã‚Â­sicas confirmam o foco no iframe do jogo (`#vtCampo` ou frame com `VT_MP`/`VT_MAPA`) antes de enviar e tiram o foco de campos do painel, para a tecla nÃƒÆ’Ã‚Â£o se perder no frame errado. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou gastos de ouro.
- **Para atualizar:** instale ou atualize `arc-hardening/vtbox.js` (versÃƒÆ’Ã‚Â£o 3.43.10) no Tampermonkey e recarregue o jogo. Se for usar os cliques fÃƒÆ’Ã‚Â­sicos, mantenha `arc-cliques.ahk` rodando.

## vtbox.js 3.43.9

- **Pescaria na segunda passagem:** depois de fisgar, o bot deixa a agulha cruzar a faixa verde uma vez inteira e puxa quando ela volta. Antes, puxava assim que ela entrava na faixa. Se perder a segunda passagem, tenta a terceira, que ÃƒÆ’Ã‚Â© a ÃƒÆ’Ã‚Âºltima antes de o peixe escapar.
- Vale em todos os modos que pescam: Pescaria, Chefes + Pescaria e Minerar (pepita). Cada peixe demora alguns segundos a mais. O clique em FISGAR continua imediato, porque o jogo sÃƒÆ’Ã‚Â³ dÃƒÆ’Ã‚Â¡ uma chance.
- Para usar, atualize o `vtbox.js` e recarregue o jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.8

- **Farm sÃƒÆ’Ã‚Â³ com o AutomÃƒÆ’Ã‚Â¡tico do jogo:** em Upar e Chefes + Upar, enquanto o personagem farma, o bot nÃƒÆ’Ã‚Â£o clica mais em habilidades, buffs, cartas do GrimÃƒÆ’Ã‚Â³rio nem poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes. Tudo fica com o AutomÃƒÆ’Ã‚Â¡tico do jogo (F), no tempo normal dele. O bot continua ligando o F quando ele desliga.
- **Luta com chefe:** em chefe global ou de mapa, o bot volta a usar habilidades e poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes, com o intervalo sorteado de 0,7 s a 1,2 s. Ali o jogo deixa a poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o manual.
- **Configure antes de usar:** no farm, valem os limites de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o do **RobÃƒÆ’Ã‚Â´ do jogo**, e nÃƒÆ’Ã‚Â£o os de **Ajustes ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ PoÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes**. Confira se a poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o automÃƒÆ’Ã‚Â¡tica estÃƒÆ’Ã‚Â¡ ligada lÃƒÆ’Ã‚Â¡.
- Os demais modos nÃƒÆ’Ã‚Â£o mudam. Para usar, atualize o `vtbox.js` e recarregue o jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers ou pontos. O consumo de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes no farm passa a depender do RobÃƒÆ’Ã‚Â´.

## vtbox.js 3.43.7

- **PoÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes sem repetiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o rÃƒÆ’Ã‚Â¡pida:** depois de cada poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, o bot espera um intervalo sorteado entre 0,7 s e 1,2 s antes de beber outra do mesmo tipo. Vida, mana e resistÃƒÆ’Ã‚Âªncia contam separadas. Vale em todos os modos, inclusive na Dungeon. Antes, o mÃƒÆ’Ã‚Â­nimo era de 100 ms, ou 50 ms para vida em chefes T3+.
- **AtenÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o em lutas pesadas:** a cura fica mais lenta, principalmente em chefes T3+. Se o personagem morrer mais nesses chefes, aumente **Vida T3** em **Ajustes ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ PoÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes** para beber mais cedo. No `vtbox.js`, o humanizador ajusta **Vida** e **Mana** sozinho, entÃƒÆ’Ã‚Â£o mudar esses dois campos nÃƒÆ’Ã‚Â£o tem efeito duradouro.
- **GravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de Dungeon:** a ajuda durante a gravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o passa a usar o mesmo intervalo em poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes e habilidades. Ela tinha ficado de fora da 3.43.6.
- Para usar, atualize o `vtbox.js` e recarregue o jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers ou pontos. O consumo de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes, e o ouro gasto na reposiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, pode diminuir.

## vtbox.js 3.43.6

- **Habilidades sem repetiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o rÃƒÆ’Ã‚Â¡pida:** em todos os modos, inclusive Upar, o bot espera um intervalo sorteado entre 0,7 s e 1,2 s depois de cada buff ou habilidade. Antes, tentava a cada 100 ms. Ele continua usando sÃƒÆ’Ã‚Â³ o que estÃƒÆ’Ã‚Â¡ fora de recarga na barra. O texto do painel, em **Modo**, mostra o novo intervalo.
- As cartas do GrimÃƒÆ’Ã‚Â³rio e as poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes nÃƒÆ’Ã‚Â£o mudam. No Evento, o bot continua sem usar habilidades.
- Para usar, atualize o `vtbox.js` e recarregue o jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.5

- **AtualizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o pelo Tampermonkey:** o cabeÃƒÆ’Ã‚Â§alho do `vtbox.js` agora informa o endereÃƒÆ’Ã‚Â§o de atualizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o (`@updateURL` e `@downloadURL`), na branch `hardening`. O Tampermonkey passa a buscar as prÃƒÆ’Ã‚Â³ximas versÃƒÆ’Ã‚Âµes por ele, conforme o intervalo de verificaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o configurado.
- Quem usa uma versÃƒÆ’Ã‚Â£o anterior precisa instalar a 3.43.5 uma ÃƒÆ’Ã‚Âºltima vez: **Tampermonkey ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ UtilitÃƒÆ’Ã‚Â¡rios ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Importar da URL**, com o RAW de `arc-hardening/vtbox.js`. Depois, recarregue o jogo. O bot nÃƒÆ’Ã‚Â£o muda. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.4

- **HorÃƒÆ’Ã‚Â¡rio dos chefes em Chefes + Upar:** dois campos novos, inÃƒÆ’Ã‚Â­cio e fim, em **Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Chefes + Upar**. Dentro do horÃƒÆ’Ã‚Â¡rio, o modo funciona como antes. Fora dele, sÃƒÆ’Ã‚Â³ faz farm e nÃƒÆ’Ã‚Â£o procura chefes, nem T3/Evento. Vale todo dia, no horÃƒÆ’Ã‚Â¡rio de BrasÃƒÆ’Ã‚Â­lia, e aceita virar a meia-noite.
- Com os campos vazios (padrÃƒÆ’Ã‚Â£o), nada muda. O modo Upar e os demais modos nÃƒÆ’Ã‚Â£o mudam.
- Para usar, atualize o `vtbox.js`, preencha os dois campos e clique em **Aplicar modo e recarregar**. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.3

- **OCR local em subdomÃƒÆ’Ã‚Â­nios:** a consulta de saÃƒÆ’Ã‚Âºde do OCR passa pela ponte da extensÃƒÆ’Ã‚Â£o tambÃƒÆ’Ã‚Â©m em `www.arcmmo.com` e nos demais subdomÃƒÆ’Ã‚Â­nios. Antes, sÃƒÆ’Ã‚Â³ funcionava em `https://arcmmo.com`. A ponte exige HTTPS. Em HTTP, a consulta segue direta, como antes, e o console mostra um aviso.
- `GM_info.script.version` da extensÃƒÆ’Ã‚Â£o passa a mostrar a mesma versÃƒÆ’Ã‚Â£o do cabeÃƒÆ’Ã‚Â§alho e do painel, em vez de 1.0.0 fixo.
- ExtensÃƒÆ’Ã‚Â£o vtbox 1.1.0. Para atualizar, recarregue a vtbox em `chrome://extensions` e atualize a aba do jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.2

- O painel e o cabeÃƒÆ’Ã‚Â§alho do Tampermonkey passam a usar a mesma versÃƒÆ’Ã‚Â£o definida em `renomear.py`. Atualize pelo RAW de `arc-hardening/vtbox.js` e recarregue o jogo.

## vtbox.js 3.43.1

- O arquivo gerado por `renomear.py` agora comeÃƒÆ’Ã‚Â§a com os metadados do userscript, seguidos pelo shim, pelo bot e pelo humanizador. Para atualizar no Tampermonkey, use `arc-hardening/vtbox.js` e confira a versÃƒÆ’Ã‚Â£o 3.43.1 no painel. O script fonte permanece na versÃƒÆ’Ã‚Â£o 3.43.0.

## Sem versÃƒÆ’Ã‚Â£o

- **Limite conhecido do OCR:** a leitura de imagem (`/solve`) nÃƒÆ’Ã‚Â£o passa pela ponte da extensÃƒÆ’Ã‚Â£o, e o servidor local sÃƒÆ’Ã‚Â³ aceita `https://arcmmo.com` e `https://www.arcmmo.com`. Em outro subdomÃƒÆ’Ã‚Â­nio, o painel pode mostrar **pronto, sem chave** e a leitura falhar. Use um desses dois endereÃƒÆ’Ã‚Â§os. O limite ÃƒÆ’Ã‚Â© do servidor local, nÃƒÆ’Ã‚Â£o do script: a lista de origens fica em `audit/captcha_solver.py`, linha 23 (`origin_allowed`). Uma correÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o futura deve ser feita no servidor, nÃƒÆ’Ã‚Â£o no `vtbox.js`.
- Em conflito de merge em `vtbox.version` ou `arc-hardening/vtbox.js`, mantenha o maior nÃƒÆ’Ã‚Âºmero em `vtbox.version` e reconstrua com `python renomear.py`. Nunca resolva o bundle na mÃƒÆ’Ã‚Â£o.
- A versÃƒÆ’Ã‚Â£o do `manifest.json` fica em paralelo ÃƒÆ’Ã‚Â  do build e sÃƒÆ’Ã‚Â³ sobe, ÃƒÆ’Ã‚Â  mÃƒÆ’Ã‚Â£o, quando mudam `manifest.json`, `bridge.js` ou `background.js`.
- Sem `vtbox.version`, `renomear.py` avisa e recria o contador a partir da versÃƒÆ’Ã‚Â£o do ÃƒÆ’Ã‚Âºltimo bundle ou, na falta dele, do userscript original.
- Cada execuÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o bem-sucedida de `python renomear.py` incrementa o ÃƒÆ’Ã‚Âºltimo nÃƒÆ’Ã‚Âºmero de `vtbox.version` e usa a mesma versÃƒÆ’Ã‚Â£o no cabeÃƒÆ’Ã‚Â§alho e no painel. Ao publicar um build, inclua o contador e `arc-hardening/vtbox.js` no mesmo commit.
- O shim de `vtbox.js` agora preserva as APIs GM e `unsafeWindow` do Tampermonkey. Reinstale o arquivo atualizado para aplicar a correÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o na versÃƒÆ’Ã‚Â£o 3.43.1.
- Removida a regra do `.gitignore` para `arc-hardening/vtbox.js`. O arquivo jÃƒÆ’Ã‚Â¡ estava versionado e permanece na versÃƒÆ’Ã‚Â£o 3.43.1.
- O painel do OCR agora distingue permissÃƒÆ’Ã‚Âµes locais pendentes ou bloqueadas de falhas de conexÃƒÆ’Ã‚Â£o. A indicaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de serviÃƒÆ’Ã‚Â§o pronto continua exigindo uma resposta vÃƒÆ’Ã‚Â¡lida de `/health`.
- Na vtbox, a consulta local `GET /health` passa pela ponte e pelo service worker. O painel recebe a resposta completa, incluindo `auth_required`. Os POSTs e as demais chamadas continuam no XHR original.
- O gerador incorpora a correÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o a cada execuÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e verifica os arquivos da ponte antes de substituir o bundle. Para atualizar, rode `python renomear.py`, recarregue a vtbox em `chrome://extensions` e atualize a aba do jogo.

## 3.43.0

- **Novo modo Evento:** upa no campo com o mesmo motor do Upar e o AutomÃƒÆ’Ã‚Â¡tico nativo. NÃƒÆ’Ã‚Â£o usa poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes, skills, buffs, cartas, vendas, ovos nem distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de pontos pelo bot, mesmo com essas opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes ligadas globalmente.
- A busca ÃƒÆ’Ã‚Â© exclusiva da aba **Evento**, sem prioridade de Favoritos ou T3. O bot entra somente com **HP < 90%**: 89% entra, 90% nÃƒÆ’Ã‚Â£o. Entre os bosses, o campo continua farmando.
- O modo tem build prÃƒÆ’Ã‚Â³pria (padrÃƒÆ’Ã‚Â£o Build 1) e nÃƒÆ’Ã‚Â£o oferece pontos ou mapa fixo. CAPTCHA, conexÃƒÆ’Ã‚Â£o e as regras normais de grupo do Upar permanecem ativos.
- Atualize o Completo, escolha **Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Evento**, aplique e ligue. Chefes 2.17.0 e Upar 0.34.0 incluÃƒÆ’Ã‚Â­dos. Testes cobrem o painel, entrada no limite, ausÃƒÆ’Ã‚Âªncia de aÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes automÃƒÆ’Ã‚Â¡ticas e uso do AutomÃƒÆ’Ã‚Â¡tico nativo. A entrada real ainda precisa de um Evento disponÃƒÆ’Ã‚Â­vel no jogo.

## 3.42.3

- **Minerar (pepita) troca de servidor sÃƒÆ’Ã‚Â³ com a tela vazia:** antes, um Ferro que estava sendo minerado por outro jogador, recÃƒÆ’Ã‚Â©m-minerado ou com o clique recusado contava como "acabou", e o bot trocava de servidor com Ferro ainda na tela. Agora espera enquanto houver Ferro na tela e sÃƒÆ’Ã‚Â³ troca depois de 4 s sem nenhum. Se o Ferro da tela ficar indisponÃƒÆ’Ã‚Â­vel por 90 s seguidos, troca mesmo assim.
- Atualize o Bot Completo e recarregue. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou gastos de ouro.

## 3.42.2

- **Minerar (pepita) fica na entrada da mina, no Ferro:** o modo minera sÃƒÆ’Ã‚Â³ o Ferro Nv 1 que aparece na tela da entrada, perto do Osric, em vez de atravessar a mina atrÃƒÆ’Ã‚Â¡s de Prata e outras jazidas maiores. O Ferro ÃƒÆ’Ã‚Â© o mais rÃƒÆ’Ã‚Â¡pido e o mais comum, e cada jazida terminada ÃƒÆ’Ã‚Â© uma chance de pepita.
- Quando o Ferro da tela acaba, o bot troca de servidor e recomeÃƒÆ’Ã‚Â§a na entrada, em loop, mesmo com **Trocar servidor apÃƒÆ’Ã‚Â³s varrer a regiÃƒÆ’Ã‚Â£o** desmarcado (sÃƒÆ’Ã‚Â³ neste modo). Fica ao menos 20 s em cada servidor. Se a troca nÃƒÆ’Ã‚Â£o estiver disponÃƒÆ’Ã‚Â­vel (por exemplo, em grupo), volta ÃƒÆ’Ã‚Â  entrada e espera o Ferro reaparecer.
- Os modos MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o continuam como estavam.
- Atualize o Bot Completo e recarregue. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou gastos de ouro.

## 3.42.1

- **Conserto com Osric no visual HD2D:** com o visual novo do jogo (cÃƒÆ’Ã‚Â¢mera 3D) e janelas grandes, o clique gravado do visual antigo caÃƒÆ’Ã‚Â­a fora do Osric, e o bot pausava com "O painel do Osric nÃƒÆ’Ã‚Â£o abriu apÃƒÆ’Ã‚Â³s 5 tentativas". Agora o ponto do Osric ÃƒÆ’Ã‚Â© calculado pela cÃƒÆ’Ã‚Â¢mera do prÃƒÆ’Ã‚Â³prio jogo. Testado no jogo de duas posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes diferentes, com o painel do Ferreiro abrindo nas duas.
- Atualize o Bot Completo e recarregue. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou gastos de ouro.

## 3.42.0

- **Minerar (pepita) sem ouro:** quando a picareta quebra e falta ouro para o conserto, o bot confere as minhocas. Com mais de 100, pesca atÃƒÆ’Ã‚Â© acabar e volta a minerar sozinho (o painel mostra **Minerar (pepita) ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Pescaria**). Sem minhocas, ou se depois da pescaria ainda faltar ouro, desliga e manda aviso no celular. Uma nova ida ÃƒÆ’Ã‚Â  pescaria sÃƒÆ’Ã‚Â³ acontece 15 minutos depois da anterior.
- Atualize o Bot Completo e recarregue. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou gastos de ouro.

## 3.41.0

- **Novo modo Minerar (pepita):** minera para ganhar pepitas de ouro (8, 11, 14 ou 25 mil cada, atÃƒÆ’Ã‚Â© 10 por dia no jogo). O bot conta cada pepita pelo ouro que entra na carteira, prioriza a pepita que nasce no chÃƒÆ’Ã‚Â£o e, ao completar as 10 do dia ou quando o jogo avisar que acabaram, desliga e manda aviso no celular. O painel mostra **pepitas hoje N/10**. A contagem ÃƒÆ’Ã‚Â© por personagem e volta a zero ÃƒÆ’Ã‚Â  meia-noite de BrasÃƒÆ’Ã‚Â­lia.
- MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o tambÃƒÆ’Ã‚Â©m registra no log cada pepita reconhecida pela carteira.
- Chefes 2.16.8: a CaÃƒÆ’Ã‚Â§ada ÃƒÆ’Ã‚Â© tratada no novo modo como na MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.
- Atualize o Bot Completo, escolha **Minerar (pepita)** em Modo e clique em **Aplicar modo e recarregar**. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou gastos de ouro.

## 3.40.3

- **Conserto com Osric:** antes de clicar em **Consertar**, o bot compara o preÃƒÆ’Ã‚Â§o com o ouro da carteira. Sem saldo, nÃƒÆ’Ã‚Â£o clica, nÃƒÆ’Ã‚Â£o volta ao Osric a cada ciclo e avisa quanto falta (antes clicava, o jogo recusava e o bot ficava preso esperando a confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o).
- **MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o:** sem XP no campo, o bot refaz a leitura e espera 2 minutos para as jazidas renascerem, atÃƒÆ’Ã‚Â© trÃƒÆ’Ã‚Âªs vezes, antes de pausar. As tentativas em que o jogo avisa "essa jazida nÃƒÆ’Ã‚Â£o estÃƒÆ’Ã‚Â¡ cedendo" nÃƒÆ’Ã‚Â£o contam como campo esgotado, e a rocha que falhou fica de lado por 1 minuto. O aviso aparece atÃƒÆ’Ã‚Â© no Ferro Nv 1, entÃƒÆ’Ã‚Â£o nenhum tipo de minÃƒÆ’Ã‚Â©rio ÃƒÆ’Ã‚Â© descartado.
- **Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o:** uma suspensÃƒÆ’Ã‚Â£o da mineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o nÃƒÆ’Ã‚Â£o dura mais atÃƒÆ’Ã‚Â© vocÃƒÆ’Ã‚Âª pausar e ligar. Os chefes seguem, e a mineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o tenta de novo depois de 10 minutos. Sem ouro para o conserto, a nova tentativa espera a carteira cobrir o preÃƒÆ’Ã‚Â§o.
- **Pepitas de ouro:** uma pepita no chÃƒÆ’Ã‚Â£o tem prioridade sobre qualquer jazida, e as pepitas que caem ao terminar uma jazida aparecem no registro e no resumo da MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.
- Atualize o Bot Completo e recarregue. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou outros gastos de ouro.

## 3.40.2

- **MinÃƒÆ’Ã‚Â©rio Ãƒâ€šÃ‚Â· nÃƒÆ’Ã‚Â­vel mÃƒÆ’Ã‚Â¡ximo** em Modo. Escolha AutomÃƒÆ’Ã‚Â¡tico (padrÃƒÆ’Ã‚Â£o, usa a profissÃƒÆ’Ã‚Â£o) ou um Nv de 1 a 100. O limite selecionado restringe as jazidas e a regiÃƒÆ’Ã‚Â£o de busca, e tambÃƒÆ’Ã‚Â©m vale para coletas oportunistas no Upar. A autorizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o continua limitada pelo nÃƒÆ’Ã‚Â­vel real da profissÃƒÆ’Ã‚Â£o.
- **MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o:** uma jazida sem movimento, barra ou recompensa libera a tentativa em cerca de 2,2 s e fica temporariamente bloqueada para procurar outra. Se o deslocamento ou a leitura do campo falhar, o bot refaz o percurso ou reconecta o radar. Um aviso antigo de coleta sem barra deixa de bloquear a busca apÃƒÆ’Ã‚Â³s 20 s.
- Depois de uma troca de servidor indisponÃƒÆ’Ã‚Â­vel, o bot volta a varrer o servidor atual enquanto aguarda a prÃƒÆ’Ã‚Â³xima oportunidade. A coleta com barra ativa, os reparos e a prioridade dos favoritos continuam protegidos. A coleta oportunista tambÃƒÆ’Ã‚Â©m encerra antes uma tentativa sem resposta.
- Atualize o Bot Completo, selecione o limite em Modo e clique em Aplicar modo e recarregar. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de pontos ou gastos de ouro.

## 3.40.1

- **MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o:** a autorizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o para coletar depende do nÃƒÆ’Ã‚Â­vel e do XP da ficha de MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o do personagem atual. A ficha ÃƒÆ’Ã‚Â© relida a cada 30 segundos entre aÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes, e a troca de personagem invalida a leitura anterior.
- NÃƒÆ’Ã‚Â­veis 1 e 2 buscam apenas o salÃƒÆ’Ã‚Â£o inicial e confirmam Ferro (Nv 1), Jade e Granada (Nv 2) pelo nome e pelo nÃƒÆ’Ã‚Â­vel. NÃƒÆ’Ã‚Â­veis mais altos usam as regiÃƒÆ’Ã‚Âµes jÃƒÆ’Ã‚Â¡ mapeadas. O OCR rejeita leituras ambÃƒÆ’Ã‚Â­guas de nomes e dÃƒÆ’Ã‚Â­gitos. A busca caminha pela funÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o nativa do mapa sem converter uma falha de movimento em clique de coleta.
- A coleta oportunista no modo Upar tambÃƒÆ’Ã‚Â©m verifica a aba e o nÃƒÆ’Ã‚Â­vel da profissÃƒÆ’Ã‚Â£o antes de selecionar uma jazida.
- Atualize o Bot Completo e recarregue. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou gastos de ouro.

## 3.40.0

- **O bot continua rodando com a aba do jogo escondida.** O Chrome limita uma aba em segundo plano a um passo por minuto, e o jogo praticamente para: o VIRUS passou a noite de 20 para 21/12 sem upar porque outra aba ficou na frente. Agora, com o bot ligado, a pÃƒÆ’Ã‚Â¡gina toca um tom de 30 Hz quase sem volume, que vocÃƒÆ’Ã‚Âª nÃƒÆ’Ã‚Â£o ouve, e o Chrome deixa de limitar a aba. Testado no jogo: 7 min com a aba escondida, o bot seguiu caÃƒÆ’Ã‚Â§ando e o personagem subiu de nÃƒÆ’Ã‚Â­vel. A aba mostra o ÃƒÆ’Ã‚Â­cone de som enquanto o bot estÃƒÆ’Ã‚Â¡ ligado; desligado, o ÃƒÆ’Ã‚Â¡udio para.
- Se o Chrome nÃƒÆ’Ã‚Â£o deixar o ÃƒÆ’Ã‚Â¡udio comeÃƒÆ’Ã‚Â§ar sozinho, o log pede um clique na pÃƒÆ’Ã‚Â¡gina do jogo. Se a aba mesmo assim for limitada, o bot avisa no celular (no mÃƒÆ’Ã‚Â¡ximo uma vez a cada 30 min).
- Atualize o Bot Completo e recarregue. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou vendas.

## 3.39.3

- **MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o:** acrescentam os salÃƒÆ’Ã‚Âµes avanÃƒÆ’Ã‚Â§ados demonstrados com MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o Nv 7, incluindo a regiÃƒÆ’Ã‚Â£o leste atÃƒÆ’Ã‚Â© (196,97) e a regiÃƒÆ’Ã‚Â£o sul atÃƒÆ’Ã‚Â© (110,149). A varredura adicional fica disponÃƒÆ’Ã‚Â­vel a partir do Nv 6 e se adapta ao tamanho da tela e ÃƒÆ’Ã‚Â  posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o atual.
- Ao subir de nÃƒÆ’Ã‚Â­vel e reler a profissÃƒÆ’Ã‚Â£o, o bot refaz a cobertura para buscar tambÃƒÆ’Ã‚Â©m as jazidas recÃƒÆ’Ã‚Â©m-liberadas. Compra/conserto de ferramenta e margem de 60 s para troca de servidor no modo combinado continuam com as regras existentes.
- Atualize o Bot Completo e recarregue. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou gastos de ouro.

## 3.39.2

- **MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o:** o leitor visual reconhece jazidas atÃƒÆ’Ã‚Â© Nv 9 e tÃƒÆ’Ã‚Â­tulos maiores, como Ouro RÃƒÆ’Ã‚Âºnico. A coleta respeita o nÃƒÆ’Ã‚Â­vel real da profissÃƒÆ’Ã‚Â£o e a regiÃƒÆ’Ã‚Â£o mapeada. Um personagem com MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o Nv 7 pode coletar jazidas reconhecidas atÃƒÆ’Ã‚Â© Nv 7.
- Atualize o Bot Completo e recarregue. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou gastos de ouro.

## 3.39.1

- **Upar e Chefes + Upar** com Follow ou `@vem` mantÃƒÆ’Ã‚Âªm o grupo e farmam na faixa de nÃƒÆ’Ã‚Â­vel do personagem quando o lÃƒÆ’Ã‚Â­der estÃƒÆ’Ã‚Â¡ fora de um campo de XP ou o destino dele estÃƒÆ’Ã‚Â¡ inacessÃƒÆ’Ã‚Â­vel. O bot volta a seguir quando o campo fica disponÃƒÆ’Ã‚Â­vel. O mapa fixo manual continua prioritÃƒÆ’Ã‚Â¡rio no Follow comum.
- O log e `/follow status` indicam o farm temporÃƒÆ’Ã‚Â¡rio. O bot confere de novo o lÃƒÆ’Ã‚Â­der antes de confirmar a viagem e mantÃƒÆ’Ã‚Â©m as regras de acesso por chefe e de reencontro apÃƒÆ’Ã‚Â³s troca de servidor.
- Atualize o Bot Completo e recarregue a aba. Upar 0.33.1. Sem alteraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes nos presets, tiers, pontos, compras ou configuraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o padrÃƒÆ’Ã‚Â£o.

## 3.39.0

- **Upar e Chefes + Upar:** nova opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o em **Ajustes ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Grupo ao upar ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Trocar automaticamente para uma party melhor**, inclusive para essas atividades na Rotina. ComeÃƒÆ’Ã‚Â§a marcada para preservar a configuraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o anterior; desmarque para manter a party atual, mesmo com XP baixo ou parceiros ausentes. A preferÃƒÆ’Ã‚Âªncia ÃƒÆ’Ã‚Â© salva imediatamente, sem pausa ou recarga, e impede a confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de uma troca automÃƒÆ’Ã‚Â¡tica ainda pendente.
- A busca solo continua obedecendo a **Gerenciar grupo**. O lÃƒÆ’Ã‚Â­der ainda pode aceitar pedidos compatÃƒÆ’Ã‚Â­veis, e a PT fixa formada permanece protegida. Follow e ordens explÃƒÆ’Ã‚Â­citas mantÃƒÆ’Ã‚Âªm suas regras. No Upar separado, a preferÃƒÆ’Ã‚Âªncia estÃƒÆ’Ã‚Â¡ no botÃƒÆ’Ã‚Â£o de configuraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.
- Atualize o **Completo 3.39.0** no Tampermonkey e recarregue. Fontes: Chefes **2.16.7**, Upar **0.33.0**. NÃƒÆ’Ã‚Â£o hÃƒÆ’Ã‚Â¡ atualizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o do solver Python, alteraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de builds/tiers, distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de pontos ou gastos de ouro.
- VerificaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o: **414 testes JavaScript passaram**, com build e sintaxe conferidos. As simulaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes cobrem preferÃƒÆ’Ã‚Âªncia salva/restaurada pelo painel, busca solo, manutenÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o da party inativa, duas leituras com a opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ligada, cancelamento durante consulta e antes da confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de servidor, pedidos ao lÃƒÆ’Ã‚Â­der e proteÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o da PT fixa nos dois modos. Sem execuÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o desta versÃƒÆ’Ã‚Â£o no jogo.

## 3.38.4

- **MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o:** a confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de durabilidade encerra o reparo, mesmo com o aviso de quebra ainda na tela. A ficha de profissÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© atualizada se ainda exibir a durabilidade anterior.
- Aguarda a chegada ao Osric e a resposta do NPC antes de clicar novamente. O pagamento pendente continua em verificaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o apÃƒÆ’Ã‚Â³s chefes, pausas e captcha, sem enviar outro clique de pagamento.
- Uma consulta periÃƒÆ’Ã‚Â³dica de favoritos sem horÃƒÆ’Ã‚Â¡rio imediato pode esperar atÃƒÆ’Ã‚Â© 30 s pelo conserto. O nascimento de um favorito e a janela de 10 s antes de um horÃƒÆ’Ã‚Â¡rio conhecido continuam prioritÃƒÆ’Ã‚Â¡rios.
- Atualize o Bot Completo e recarregue. O gasto continua autorizado apenas com a opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de conserto ligada e a ferramenta quebrada. Sem alteraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes em builds, tiers ou distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de pontos.

## 3.38.3

- **A regra por tier virou um perfil reutilizÃƒÆ’Ã‚Â¡vel por qualquer personagem.** Em **Vendas ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Perfil deste personagem**, escolha **Tradicional** ou **Tiers**. A escolha ÃƒÆ’Ã‚Â© salva separadamente pelo nick e vale apÃƒÆ’Ã‚Â³s recarregar, sem alterar os outros personagens.
- **Tiers:** Valtor aceita somente T2 ÃƒÆ’Ã¢â‚¬Â°pico/LendÃƒÆ’Ã‚Â¡rio A/B e T3 ÃƒÆ’Ã¢â‚¬Â°pico A/B; T3 LendÃƒÆ’Ã‚Â¡rio A/B fica guardado; o restante vai ao Ferreiro. **Tradicional:** preserva o comportamento anterior, com Raro/ÃƒÆ’Ã¢â‚¬Â°pico/LendÃƒÆ’Ã‚Â¡rio A/B no Valtor e somente comuns no Ferreiro.
- O Caio ÃƒÆ’Ã‚Â© migrado para Tiers. Os demais comeÃƒÆ’Ã‚Â§am em Tradicional, inclusive quando o nick nÃƒÆ’Ã‚Â£o pode ser lido e nÃƒÆ’Ã‚Â£o existe escolha salva. NÃƒÆ’Ã‚Â£o hÃƒÆ’Ã‚Â¡ necessidade de editar o cÃƒÆ’Ã‚Â³digo nem recarregar ao trocar o perfil.
- Atualize o Completo e recarregue. Chefes 2.16.6 incluÃƒÆ’Ã‚Â­do. Testes cobrem a matriz de itens, troca pelo painel, isolamento entre nicks e persistÃƒÆ’Ã‚Âªncia. Vendas sÃƒÆ’Ã‚Â£o irreversÃƒÆ’Ã‚Â­veis; confira o perfil antes de ligar.

## 3.38.2

- **Nova separaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o das vendas por tier, raridade e categoria**, lendo `ITEM_DATA.tier` do jogo. O Valtor aceita somente **T2 ÃƒÆ’Ã¢â‚¬Â°pico/LendÃƒÆ’Ã‚Â¡rio A ou B** e **T3 ÃƒÆ’Ã¢â‚¬Â°pico A ou B**. Raros nÃƒÆ’Ã‚Â£o sÃƒÆ’Ã‚Â£o mais anunciados.
- **T3 LendÃƒÆ’Ã‚Â¡rio A ou B fica guardado** e nÃƒÆ’Ã‚Â£o vai ao Valtor nem ao Ferreiro. Todo equipamento fora dessas regras vai ao Ferreiro, inclusive T1, outras categorias e demais raridades.
- Itens melhores que o equipado, exceÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes e bloqueados pelo jogo continuam protegidos; refinados nÃƒÆ’Ã‚Â£o sÃƒÆ’Ã‚Â£o vendidos no Ferreiro. Itens elegÃƒÆ’Ã‚Â­veis ao Valtor nÃƒÆ’Ã‚Â£o sÃƒÆ’Ã‚Â£o desviados ao Ferreiro por banca cheia ou falha de anÃƒÆ’Ã‚Âºncio.
- Atualize o Completo e recarregue. Chefes 2.16.5 incluÃƒÆ’Ã‚Â­do. Vendas sÃƒÆ’Ã‚Â£o aÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes irreversÃƒÆ’Ã‚Â­veis; revise os itens guardados antes de ligar. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers de personagem, pontos ou preÃƒÆ’Ã‚Â§os configurados.

## 3.38.1

- **Banca do Valtor:** o item que a manutenÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o da banca cancela volta ÃƒÆ’Ã‚Â  venda antes dos outros itens da mochila, pela mÃƒÆ’Ã‚Â©dia menos 5%. Antes, a vaga liberada era ocupada pelo primeiro item da mochila e o item cancelado ficava esperando outra vaga. Visto no jogo com a 3.38.0: o Cajado Sombrio foi cancelado e o TalismÃƒÆ’Ã‚Â£ Celeste ocupou a vaga.
- Chefes 2.16.4. Atualize o Bot Completo e recarregue. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou na regra de quais anÃƒÆ’Ã‚Âºncios sÃƒÆ’Ã‚Â£o cancelados.

## 3.38.0

- **RevisÃƒÆ’Ã‚Â£o geral do Bot Completo.** Corrige as falhas abaixo, encontradas lendo todos os mÃƒÆ’Ã‚Â³dulos. Atualize o Bot Completo e recarregue o jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, rotas de pontos ou padrÃƒÆ’Ã‚Âµes de gasto de ouro.
- **Banca do Valtor:** **Liberar banca sozinho** nunca agia. Duas funÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes tinham o mesmo nome e a leitura do contador do painel apagava a leitura dos anÃƒÆ’Ã‚Âºncios. Agora funciona, com uma regra mais calma: o bot cancela e reanuncia pela mÃƒÆ’Ã‚Â©dia menos 5% sÃƒÆ’Ã‚Â³ os anÃƒÆ’Ã‚Âºncios 30% ou mais abaixo da mÃƒÆ’Ã‚Â©dia. Os que estÃƒÆ’Ã‚Â£o acima da mÃƒÆ’Ã‚Â©dia ficam, e sÃƒÆ’Ã‚Â³ saem como encalhados quando a banca enche (2 dias parados, por padrÃƒÆ’Ã‚Â£o). TambÃƒÆ’Ã‚Â©m renova os que estÃƒÆ’Ã‚Â£o para voltar pelo Correio. **AtenÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o:** a opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o vem ligada, entÃƒÆ’Ã‚Â£o a partir desta versÃƒÆ’Ã‚Â£o o bot passa de fato a cancelar anÃƒÆ’Ã‚Âºncios baratos demais (atÃƒÆ’Ã‚Â© **Banca Ãƒâ€šÃ‚Â· cancelar por rodada**, padrÃƒÆ’Ã‚Â£o 3). Se nÃƒÆ’Ã‚Â£o quiser, desligue **FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Liberar banca sozinho**.
- **Farm de pontos:** nos presets sÃƒÆ’Ã‚Â³ habilidades, joias e PvP, o aviso de ouro e o de rank mÃƒÆ’Ã‚Â¡ximo de maestria ficavam abertos e travavam a distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, as skills e a perseguiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o. Agora o bot confirma esses dois avisos conhecidos em todos os presets e cancela qualquer outro. Um captcha ou pausa no meio da compra nÃƒÆ’Ã‚Â£o deixa mais a ficha ou a janela de habilidades aberta. Com falta de ouro, o bot nÃƒÆ’Ã‚Â£o reabre a janela a cada 30 s.
- **Perseguir chefes:** depois de captcha, sorteio ou morte no meio da aproximaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, o automÃƒÆ’Ã‚Â¡tico do jogo volta mesmo com o herÃƒÆ’Ã‚Â³i jÃƒÆ’Ã‚Â¡ perto do chefe. Antes ele ficava parado atÃƒÆ’Ã‚Â© o fim da luta.
- **/ligar do celular e @vem:** o bot religado assim nÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© mais desligado de novo em 250 ms por uma pausa antiga do observador de captcha.
- **Chefes + Pescaria:** volta a pescar quando as minhocas chegam a 200 tambÃƒÆ’Ã‚Â©m quando o dia comeÃƒÆ’Ã‚Â§ou sem minhocas. Um erro isolado da HUD nÃƒÆ’Ã‚Â£o suspende mais a pescaria do dia; trÃƒÆ’Ã‚Âªs seguidos suspendem.
- **MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o:** duas leituras vazias do mapa com mais de 45 s entre elas nÃƒÆ’Ã‚Â£o pausam mais a coleta.
- **Avisos no celular:** caixa de chat redesenhada (troca de aba, histÃƒÆ’Ã‚Â³rico carregado depois) nÃƒÆ’Ã‚Â£o repete avisos de venda e essÃƒÆ’Ã‚Âªncia. O Alerta de Chat tambÃƒÆ’Ã‚Â©m ignora mensagens antigas redesenhadas.
- **Agenda e vigia:** com o bot pausado, a agenda nÃƒÆ’Ã‚Â£o recarrega a pÃƒÆ’Ã‚Â¡gina; troca de modo quando vocÃƒÆ’Ã‚Âª ligar. O vigia nÃƒÆ’Ã‚Â£o recarrega mais em SobrevivÃƒÆ’Ã‚Âªncia.
- **Dungeon Ãƒâ€šÃ‚Â· mapear:** um salto de mais de 400 px na gravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o (teleporte, morte) nÃƒÆ’Ã‚Â£o quebra mais o modelo. Salvo o modelo, fechar a aba nÃƒÆ’Ã‚Â£o deixa as outras abas presas no gravador. Um erro no salvamento automÃƒÆ’Ã‚Â¡tico fica visÃƒÆ’Ã‚Â­vel.
- **Painel:** a Dungeon salva continua escolhida enquanto a lista do jogo nÃƒÆ’Ã‚Â£o carrega, e Aplicar nÃƒÆ’Ã‚Â£o a troca mais pela primeira da lista. **Manter a CaÃƒÆ’Ã‚Â§ada ligada** aparece travada nos modos em que o bot a religa sozinho.
- **Menores:** botÃƒÆ’Ã‚Âµes de fechar funcionam com o bot desligado, para Magnus, Fox e Valtor nÃƒÆ’Ã‚Â£o ficarem abertos. **Vender a cada** respeita o mÃƒÆ’Ã‚Â­nimo de 3 min em todos os caminhos. RelatÃƒÆ’Ã‚Â³rios e o registro do observador de captcha tÃƒÆ’Ã‚Âªm teto para nÃƒÆ’Ã‚Â£o lotar o armazenamento do navegador. A confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de compra em Preparar build espera atÃƒÆ’Ã‚Â© 1,2 s. Um erro 5xx do OCR conta como erro do serviÃƒÆ’Ã‚Â§o.
- **Mais leve:** a busca por captcha (a cada 1 s) e por queda de conexÃƒÆ’Ã‚Â£o (a cada 5 s) sÃƒÆ’Ã‚Â³ varre a pÃƒÆ’Ã‚Â¡gina elemento por elemento quando a frase aparece em algum lugar dela. A perseguiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de chefes lÃƒÆ’Ã‚Âª o minimapa a cada 500 ms fora da arena, em vez de 100 ms. Sem mudanÃƒÆ’Ã‚Â§a no que o bot detecta.
- **CÃƒÆ’Ã‚Â³digo morto removido:** os ramos antigos de pontos do Upar, que nÃƒÆ’Ã‚Â£o rodavam no Completo (quem gasta pontos ÃƒÆ’Ã‚Â© o farm), e variÃƒÆ’Ã‚Â¡veis sem uso.
- Inclui as versÃƒÆ’Ã‚Âµes 3.37.1 a 3.37.3. Chefes 2.16.3, Upar 0.32.2, Observador de captcha 0.4.2, Alerta de Chat 1.1.1. Testes: 331 em tests/ e os test-*.js passam, com testes novos para cada falha corrigida. Validado sÃƒÆ’Ã‚Â³ em simulaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o: confira no jogo a banca, o farm de pontos com os presets e a perseguiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.
## 3.37.3

- **O extrato de chefes passa de 200 para 50 lutas.** RelatÃƒÆ’Ã‚Â³rios antigos sÃƒÆ’Ã‚Â£o reduzidos ao carregar, sem alterar o total acumulado. A tabela pode mostrar os 50 registros; antes exibia apenas 10.
- O botÃƒÆ’Ã‚Â£o grande **Zerar relatÃƒÆ’Ã‚Â³rio** foi substituÃƒÆ’Ã‚Â­do por um botÃƒÆ’Ã‚Â£o pequeno **Zerar** ao lado de **ÃƒÆ’Ã…Â¡ltimos chefes**. Com confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, ele zera todas as informaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes do relatÃƒÆ’Ã‚Â³rio e atualiza o cartÃƒÆ’Ã‚Â£o imediatamente.
- **Chefes + Upar:** a entrada opcional em T3/Evento sem favorito agora exige **HP < 80%**. Com 79% entra; com 80% nÃƒÆ’Ã‚Â£o entra. Favoritos continuam primeiro, a opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o continua desmarcada por padrÃƒÆ’Ã‚Â£o e o indicador de confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o permanece.
- Atualize o Completo, recarregue e ligue o bot. Inclui os ajustes da Tumba da 3.37.2 e Chefes 2.16.2. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou ouro.

## 3.37.2

- **Tumba testada no jogo com a 3.37.0 (20/12, HITMAKER):** 100% em 9,5 min. O bot fez a sequÃƒÆ’Ã‚Âªncia de alavancas em 35 s, empurrou as 3 estÃƒÆ’Ã‚Â¡tuas, derrotou o chefe e pegou todas as moedas e baÃƒÆ’Ã‚Âºs. Antes, a Tumba ficava parada em 29% por 35 min. Este ajuste corrige as duas falhas que apareceram nessa partida.
- **QuebrÃƒÆ’Ã‚Â¡vel que sÃƒÆ’Ã‚Â³ fica ao alcance mais tarde:** a Q1 fica no meio de uma coluna, e no comeÃƒÆ’Ã‚Â§o da partida o bot desistiu dela em 25 s. Agora, quando uma passagem nova abre (alavanca, placa ou parede), quebrÃƒÆ’Ã‚Â¡veis e estÃƒÆ’Ã‚Â¡tuas abandonados voltam ÃƒÆ’Ã‚Â  fila, assim como baÃƒÆ’Ã‚Âºs e moedas. A posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de ataque passa a ser o ponto livre alcanÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â¡vel mais perto do quebrÃƒÆ’Ã‚Â¡vel, atÃƒÆ’Ã‚Â© 112 px. No jogo, a Q1 quebrou com o personagem a cerca de 96 px dela.
- **CÃƒÆ’Ã‚Â¢mara secreta feita de passagem:** quando o nÃƒÆ’Ã‚Âºmero de cÃƒÆ’Ã‚Â¢maras no HUD cai, o bot marca a cÃƒÆ’Ã‚Â¢mara em que o personagem estÃƒÆ’Ã‚Â¡. Antes, ele tentou 4 vezes, por 80 s, confirmar uma cÃƒÆ’Ã‚Â¢mara jÃƒÆ’Ã‚Â¡ feita, enquanto a que faltava era outra.
- Dungeons 1.9.1. Atualize o Bot Completo e recarregue. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou configuraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.

## 3.37.1

- **O cartÃƒÆ’Ã‚Â£o Chefes nÃƒÆ’Ã‚Â£o fica mais travado em 200.** O painel e o monitor de atividade usam um total acumulado separado; a aba RelatÃƒÆ’Ã‚Â³rio continua guardando somente as ÃƒÆ’Ã‚Âºltimas 200 lutas detalhadas para limitar o armazenamento.
- RelatÃƒÆ’Ã‚Â³rios antigos migram a partir da quantidade de lutas ainda presente no histÃƒÆ’Ã‚Â³rico. Lutas que jÃƒÆ’Ã‚Â¡ foram descartadas antes desta versÃƒÆ’Ã‚Â£o nÃƒÆ’Ã‚Â£o podem ser recuperadas. **Zerar relatÃƒÆ’Ã‚Â³rio** reinicia tambÃƒÆ’Ã‚Â©m o total.
- Atualize o Completo e recarregue. Inclui as melhorias de Dungeons da 3.37.0 e Chefes 2.16.1. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou na entrada de chefes.

## 3.37.0

- **Dungeon e Chefes + Dungeon: planejador de objetivos na Tumba, Galeria e Fornalha.** A rota gravada deixa de conduzir essas Dungeons e vira dica: a posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de onde vocÃƒÆ’Ã‚Âª quebrou cada parede passa a ser o primeiro ponto de ataque. As outras Dungeons continuam seguindo a rota gravada. Essa troca corrige trÃƒÆ’Ã‚Âªs falhas. O bot pulava alavancas porque seguia o trajeto gravado e desistia em 4 s. Ignorava quebrÃƒÆ’Ã‚Â¡veis fora do trajeto. E ficava em loop atrÃƒÆ’Ã‚Â¡s de recompensas: a Tumba ficou 35 min parada em 29%.
- **Alavancas:** o bot pisa no centro, sai e entra de novo atÃƒÆ’Ã‚Â© o jogo confirmar, atÃƒÆ’Ã‚Â© 3 vezes por tentativa. O caminho desvia do gatilho das alavancas falsas e das alavancas da sequÃƒÆ’Ã‚Âªncia fora de ordem. Na rota gravada, uma alavanca falsa acionada na gravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o nÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© mais objetivo.
- **QuebrÃƒÆ’Ã‚Â¡veis:** o bot ataca colado e alinhado ao quebrÃƒÆ’Ã‚Â¡vel, e nÃƒÆ’Ã‚Â£o mais de pontos diagonais a 64ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“128 px. Mira de novo a cada 2,5 s sem dano e troca de lado. Depois de 3 posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes sem dano, desiste sÃƒÆ’Ã‚Â³ daquele quebrÃƒÆ’Ã‚Â¡vel, em vez de pausar o bot.
- **Fim dos loops:** cada baÃƒÆ’Ã‚Âº, moeda ou cÃƒÆ’Ã‚Â¢mara tem atÃƒÆ’Ã‚Â© 4 tentativas. O objetivo sÃƒÆ’Ã‚Â³ volta ÃƒÆ’Ã‚Â  fila depois de um marco real, e uma sala que abre e fecha nÃƒÆ’Ã‚Â£o conta. O contador de baÃƒÆ’Ã‚Âºs sÃƒÆ’Ã‚Â³ confirma o baÃƒÆ’Ã‚Âº ao lado do personagem. Quebrar uma parede nÃƒÆ’Ã‚Â£o devolve ÃƒÆ’Ã‚Â  fila baÃƒÆ’Ã‚Âºs jÃƒÆ’Ã‚Â¡ confirmados.
- **Vigia e limite da partida:** 150 s sem avanÃƒÆ’Ã‚Â§o de objetivo ou 20 min de partida encerram a Dungeon. Dano em monstro comum nÃƒÆ’Ã‚Â£o conta mais como progresso. Em **Chefes + Dungeon**, o bot sai da Dungeon, volta aos chefes e sÃƒÆ’Ã‚Â³ tenta outra Dungeon depois de 30 min, sem ficar pausado lÃƒÆ’Ã‚Â¡ dentro. No modo **Dungeon**, continua pausando dentro da partida.
- **Rota gravada:** depois do apoio, o bot retoma no ponto mais prÃƒÆ’Ã‚Â³ximo, sem passar por cima de alavanca, quebrÃƒÆ’Ã‚Â¡vel ou botÃƒÆ’Ã‚Â£o pendente. Na entrada da cÃƒÆ’Ã‚Â¢mara do chefe, a caminhada jÃƒÆ’Ã‚Â¡ comeÃƒÆ’Ã‚Â§ada nÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© mais interrompida.
- **Testes:** corrige os 11 testes que falhavam desde a 3.35.0, 10 deles das proteÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes da 3.34.0 e 1 da parada da CaÃƒÆ’Ã‚Â§ada na Pescaria (3.33.1). Inclui testes novos para cada falha relatada.
- Dungeons 1.9.0. Atualize o Bot Completo e recarregue. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou configuraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o. Validado em simulaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o: a Tumba completa com este planejador ainda precisa ser conferida no jogo, em especial o ataque ÃƒÆ’Ã‚Â s paredes com a mira e a saÃƒÆ’Ã‚Â­da pelo botÃƒÆ’Ã‚Â£o **Sair da tumba**.

## 3.36.0

- **Chefes + Upar mostra o resultado da entrada opcional em T3/Evento** ao lado do checkbox. O indicador persistente informa nome, HP e horÃƒÆ’Ã‚Â¡rio e diferencia **entrada solicitada**, **confirmada na arena correta** e **nÃƒÆ’Ã‚Â£o confirmada em 30 segundos**. Um clique nÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© mais apresentado como confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.
- A confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o compara o nome do chefe com o minimapa, sem aceitar outra arena. Ao confirmar, envia aviso ntfy se os avisos estiverem habilitados. O histÃƒÆ’Ã‚Â³rico fica no navegador e continua disponÃƒÆ’Ã‚Â­vel apÃƒÆ’Ã‚Â³s recarregar.
- A regra de 70% e a prioridade dos favoritos nÃƒÆ’Ã‚Â£o mudaram. ValidaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o real: a varredura percorreu T3 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Evento ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Favoritos e, quando Abyssor chegou a 50% sem favorito, clicou em Entrar e iniciou o combate. Testes cobrem solicitaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, arena errada e timeout.
- Atualize o Completo e recarregue. Chefes 2.16.0 incluÃƒÆ’Ã‚Â­do. Se marcar a opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, clique em **Aplicar modo e recarregar** ou use Play/F8 para aplicar antes de esperar as entradas.

## 3.35.0

- Atualize o Completo e recarregue. Inclui as novidades da main atÃƒÆ’Ã‚Â© 3.34.0. Em **Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Chefes + Upar**, o novo checkbox **Entrar em T3/Evento com HP ÃƒÂ¢Ã¢â‚¬Â°Ã‚Â¤ 70%** permite entrar em chefes de T3 e da aba Evento com 70% ou menos de vida **mesmo sem favorito**. Fica **desmarcado (false) por padrÃƒÆ’Ã‚Â£o**.
- Favoritos continuam em primeiro lugar. Sem favorito disponÃƒÆ’Ã‚Â­vel, o bot consulta T3 e depois Evento; respeita chefes ignorados, HP ausente, botÃƒÆ’Ã‚Â£o desabilitado e as validaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes do jogo. ApÃƒÆ’Ã‚Â³s uma varredura sem candidato, volta a Favoritos e aguarda 5 segundos antes de repetir, sem alternar abas em loop.
- Chefes 2.15.0 incluÃƒÆ’Ã‚Â­do no Completo e preserva as correÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes da 2.13.2. O teste de `procurarChefe` cobre prioridade de favorito, T3, Evento, HP exatamente 70%, HP acima, ignorado, desabilitado, retorno e pausa da varredura.

## 3.34.0

- **Dungeon e Chefes + Dungeon** retomam o mesmo passo apÃƒÆ’Ã‚Â³s um bloqueio. Novas gravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes preservam retornos em linha reta e registram alavancas ativadas e quebrÃƒÆ’Ã‚Â¡veis destruÃƒÆ’Ã‚Â­dos quando o jogo informa a mudanÃƒÆ’Ã‚Â§a. Rotas antigas continuam disponÃƒÆ’Ã‚Â­veis.
- **Tumba do FaraÃƒÆ’Ã‚Â³ Esquecido** reconhece alavancas no trajeto e verifica as placas das estÃƒÆ’Ã‚Â¡tuas. O bot se vira para o quebrÃƒÆ’Ã‚Â¡vel e tenta atÃƒÆ’Ã‚Â© trÃƒÆ’Ã‚Âªs posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes se nÃƒÆ’Ã‚Â£o causar dano. Para uma parede, exige a abertura da passagem.
- BaÃƒÆ’Ã‚Âºs, moedas e cÃƒÆ’Ã‚Â¢maras sem confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o saem da fila apÃƒÆ’Ã‚Â³s duas tentativas atÃƒÆ’Ã‚Â© uma abertura no mapa. Travamentos persistentes pausam o bot dentro da partida. Andar em cÃƒÆ’Ã‚Â­rculos nÃƒÆ’Ã‚Â£o reinicia o limite de 120 segundos sem progresso. Consulte o log antes de retomar.
- Atualize o Bot Completo e recarregue. Dungeons 1.8.0. Sem mudanÃƒÆ’Ã‚Â§as nas builds, tiers, pontos ou compras. ValidaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o simulada com 12 testes e reproduÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de uma rota de 466 passos em quatro velocidades. A conclusÃƒÆ’Ã‚Â£o da Tumba no jogo ainda precisa de validaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.

## 3.33.1

- **Chefes + Pescaria e Pescaria** reconhecem o botÃƒÆ’Ã‚Â£o Parar na barra compacta da CaÃƒÆ’Ã‚Â§ada. O bot aguarda o fim das ondas antes de entrar na Enseada e evita repetir o clique a cada 40 ms. A prioridade dos chefes e o limite de 200 minhocas para retomar apÃƒÆ’Ã‚Â³s esgotar as iscas continuam iguais.
- Atualize o Bot Completo e recarregue o jogo. O mÃƒÆ’Ã‚Â³dulo Chefes passa para 2.13.2. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, ouro ou configuraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.

## 3.33.0

- Chefes 2.13.1 e Upar 0.32.1 passam a repor cada tipo de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o abaixo de 200, com a compra habilitada. Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o confere o estoque entre coletas. Uma leitura com estoque cheio nÃƒÆ’Ã‚Â£o adia a prÃƒÆ’Ã‚Â³xima compra por um minuto.
- Chocar ovos na Fox tambÃƒÆ’Ã‚Â©m funciona em MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, Pescaria, SobrevivÃƒÆ’Ã‚Âªncia e durante o farm de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes, respeitando o intervalo de cinco minutos.
- O conserto opcional com Osric aceita qualquer preÃƒÆ’Ã‚Â§o positivo legÃƒÆ’Ã‚Â­vel com durabilidade zero. Quem jÃƒÆ’Ã‚Â¡ ativou a opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o continua com ela ligada, mesmo se tinha um teto salvo. A reposiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o antecipada e o conserto podem gastar mais ouro. Pontos, builds, tiers e a reserva de cura T3+ permanecem iguais.
- Atualize o script no Tampermonkey e recarregue o jogo. Confira as opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes de compra e ovos em FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes e o conserto no modo de mineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.

## 3.32.1

- A mineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o volta a clicar no Osric depois da aproximaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, alterna o alvo visual com a posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o gravada e espera o comando Consertar carregar no painel do Ferreiro. Quando o preÃƒÆ’Ã‚Â§o ultrapassa o teto, informa os dois valores. O teto e a exigÃƒÆ’Ã‚Âªncia de durabilidade zero permanecem iguais.
- Atualize o Bot Completo e recarregue o jogo. Em Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, a troca sÃƒÆ’Ã‚Â³ comeÃƒÆ’Ã‚Â§a e sÃƒÆ’Ã‚Â³ ÃƒÆ’Ã‚Â© confirmada se faltarem mais de 60 segundos para o prÃƒÆ’Ã‚Â³ximo favorito. Com horÃƒÆ’Ã‚Â¡rio desconhecido ou favorito vivo, o bot permanece no servidor. A pausa de 10 segundos antes do chefe continua igual.
- A regra de troca de servidor da MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o avulsa continua igual. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou limites de gastos de ouro.

## 3.32.0

- **Novo modo Chefes + Dungeon** (Modo e Rotina). Confere os chefes favoritos: se algum estiver vivo ou nascer em atÃƒÆ’Ã‚Â© 3 min, espera e entra, como em Chefes globais. Se nÃƒÆ’Ã‚Â£o, fecha a lista e faz uma Dungeon inteira (a escolhida em Modo, com rota gravada ou automÃƒÆ’Ã‚Â¡tico). Ao sair, confere os favoritos de novo e repete. Quando acabam as chaves, fica sÃƒÆ’Ã‚Â³ nos chefes globais atÃƒÆ’Ã‚Â© a virada do dia de BrasÃƒÆ’Ã‚Â­lia e entÃƒÆ’Ã‚Â£o volta a alternar. Erro para entrar na Dungeon pausa sÃƒÆ’Ã‚Â³ a parte da Dungeon por 30 min.
- A Dungeon nÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© interrompida por um chefe que nasÃƒÆ’Ã‚Â§a no meio dela, para nÃƒÆ’Ã‚Â£o perder a chave. Favoritos sem horÃƒÆ’Ã‚Â¡rio conhecido nÃƒÆ’Ã‚Â£o impedem a Dungeon. A build do modo vale para as duas atividades (padrÃƒÆ’Ã‚Â£o Build 1). O farm de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes comum nÃƒÆ’Ã‚Â£o interrompe o ciclo; o farm automÃƒÆ’Ã‚Â¡tico por falta de ouro continua valendo.
- Chefes 2.13.0, Dungeons 1.7.0. Atualize o Bot Completo, recarregue, escolha **Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Chefes + Dungeon**, selecione a Dungeon e aplique. Testado em simulaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o; ainda nÃƒÆ’Ã‚Â£o validado numa sessÃƒÆ’Ã‚Â£o real.

## 3.31.2

- **Modo automÃƒÆ’Ã‚Â¡tico de Dungeon pega o que estÃƒÆ’Ã‚Â¡ perto antes de ir longe.** Moedas, baÃƒÆ’Ã‚Âºs e cÃƒÆ’Ã‚Â¢maras a atÃƒÆ’Ã‚Â© ~250 px de caminho sÃƒÆ’Ã‚Â£o coletados na hora. Antes, alavancas, quebrÃƒÆ’Ã‚Â¡veis e estÃƒÆ’Ã‚Â¡tuas tinham prioridade fixa, e o bot largava uma moeda ao lado para atravessar o mapa e voltar depois. A ordem obrigatÃƒÆ’Ã‚Â³ria das alavancas da sequÃƒÆ’Ã‚Âªncia continua respeitada.
- Dungeons 1.6.2. Atualize o Bot Completo e recarregue.

## 3.31.1

- **Rota gravada nÃƒÆ’Ã‚Â£o abandona mais o trajeto quando o caminho estÃƒÆ’Ã‚Â¡ fechado.** Antes, sem caminho atÃƒÆ’Ã‚Â© o prÃƒÆ’Ã‚Â³ximo ponto (quebrÃƒÆ’Ã‚Â¡vel ou porta ainda fechados), o bot pulava pontos e, apÃƒÆ’Ã‚Â³s nove pulos, largava a rota de vez. Na Tumba isso aconteceu logo apÃƒÆ’Ã‚Â³s o primeiro minuto. Agora caminho fechado aciona o apoio do automÃƒÆ’Ã‚Â¡tico (atÃƒÆ’Ã‚Â© 20 s) e a rota ÃƒÆ’Ã‚Â© retomada no ponto mais prÃƒÆ’Ã‚Â³ximo. SÃƒÆ’Ã‚Â³ desiste depois de 3 travas no mesmo ponto.
- Dungeons 1.6.1. Atualize o Bot Completo e recarregue.

## 3.31.0

- **Rota gravada com apoio do automÃƒÆ’Ã‚Â¡tico.** A gravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o guarda o trajeto, mas nÃƒÆ’Ã‚Â£o o ataque a quebrÃƒÆ’Ã‚Â¡veis, alavancas e estÃƒÆ’Ã‚Â¡tuas. Antes, o bot ficava parado diante do obstÃƒÆ’Ã‚Â¡culo por atÃƒÆ’Ã‚Â© 45 s e pulava o ponto. Agora, parado 5 s longe do prÃƒÆ’Ã‚Â³ximo ponto, ele passa a vez ao modo automÃƒÆ’Ã‚Â¡tico por atÃƒÆ’Ã‚Â© 20 s para resolver o obstÃƒÆ’Ã‚Â¡culo e depois retoma a rota no ponto mais prÃƒÆ’Ã‚Â³ximo. Se travar mais de 3 vezes no mesmo ponto, o automÃƒÆ’Ã‚Â¡tico termina a partida.
- Dungeons 1.6.0. Validado no jogo: na Tumba, a rota gravada parou no primeiro quebrÃƒÆ’Ã‚Â¡vel e o automÃƒÆ’Ã‚Â¡tico abriu a passagem. A retomada da rota apÃƒÆ’Ã‚Â³s o apoio foi testada em simulaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o. Atualize o Bot Completo e recarregue.

## 3.30.6

- **A gravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de Dungeon nÃƒÆ’Ã‚Â£o se perde mais ao trocar ou recarregar a aba.** Antes ela ficava sÃƒÆ’Ã‚Â³ na aba atual: fechar, reabrir ou abrir o jogo em outra aba apagava a partida gravada. Agora fica salva no navegador, e o modo de gravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o continua ativo atÃƒÆ’Ã‚Â© vocÃƒÆ’Ã‚Âª clicar em **Voltar ao bot**.
- **O modelo ÃƒÆ’Ã‚Â© salvo sozinho** ao sair da Dungeon depois que o HUD mostra 100%. A gravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o para nesse momento, entÃƒÆ’Ã‚Â£o uma segunda entrada nÃƒÆ’Ã‚Â£o se mistura com a primeira. **Salvar como modelo da Dungeon** continua disponÃƒÆ’Ã‚Â­vel para salvar antes.
- **Mapear esta Dungeon** sempre comeÃƒÆ’Ã‚Â§a uma gravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o nova. **Voltar ao bot** avisa se a gravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ainda nÃƒÆ’Ã‚Â£o virou modelo. Atualize o Bot Completo e recarregue.

## 3.30.5

- **Todas as Dungeons do jogo** aparecem em **Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Dungeon**, lidas da lista do prÃƒÆ’Ã‚Â³prio jogo (Cripta, Galeria, Castelo, Fornalha, MarÃƒÆ’Ã‚Â©s, Tumba, Gruta, NecrÃƒÆ’Ã‚Â³pole, RaÃƒÆ’Ã‚Â­zes e Bosque). Cada uma mostra a situaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o: **rota gravada**, **automÃƒÆ’Ã‚Â¡tico** ou **sem rota Ãƒâ€šÃ‚Â· mapeie**.
- Para mapear nÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© preciso selecionar a Dungeon: o gravador identifica em qual vocÃƒÆ’Ã‚Âª entrou e salva o modelo para ela. Escolher uma Dungeon sem rota e ligar o modo Dungeon nÃƒÆ’Ã‚Â£o troca mais para a Fornalha sem avisar: o bot para e pede o mapeamento.
- Dungeons 1.5.1. Atualize o Bot Completo e recarregue.

## 3.30.4

- Passo a passo de mapeamento no painel. Em **Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Dungeon ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Como mapear**: clique em **Mapear esta Dungeon** fora da Dungeon, entre nela (a gravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o comeÃƒÆ’Ã‚Â§a sozinha), faÃƒÆ’Ã‚Â§a a partida inteira atÃƒÆ’Ã‚Â© os 100% e o baÃƒÆ’Ã‚Âº, saia e clique em **Salvar como modelo da Dungeon** e em **Voltar ao bot**. O painel de gravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o mostra em que etapa vocÃƒÆ’Ã‚Âª estÃƒÆ’Ã‚Â¡. Grave uma partida sÃƒÆ’Ã‚Â³ por modelo. Atualize o Bot Completo e recarregue.

## 3.30.3

- **Aprendizado de Dungeon** saiu do menu de Modo. A gravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o fica em **Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Dungeon ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Mapear esta Dungeon** (ou **Apagar e remapear**), que abre o mesmo gravador com a ajuda de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes, skills e AutomÃƒÆ’Ã‚Â¡tico. GravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de rotina continua no menu. Atualize o Bot Completo e recarregue.

## 3.30.2

- As opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes de **Ajuda ao mapear** (PoÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes, Skills e buffs, AutomÃƒÆ’Ã‚Â¡tico) agora tambÃƒÆ’Ã‚Â©m aparecem em **Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Dungeon**, logo abaixo dos botÃƒÆ’Ã‚Âµes de modelo. Antes sÃƒÆ’Ã‚Â³ existiam dentro do painel do Aprendizado. ÃƒÆ’Ã¢â‚¬Â° a mesma configuraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o nos dois lugares. Atualize o Bot Completo e recarregue.

## 3.30.1

- **Ajuda durante a gravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o** no painel do Aprendizado de Dungeon, com trÃƒÆ’Ã‚Âªs opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes independentes, todas ligadas por padrÃƒÆ’Ã‚Â£o: **PoÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes (sobrevivÃƒÆ’Ã‚Âªncia)**, **Skills e buffs com inimigo perto** e **AutomÃƒÆ’Ã‚Â¡tico do jogo nas lutas**. Usa os limites de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e as teclas de skills e buffs de Ajustes. VocÃƒÆ’Ã‚Âª continua escolhendo o caminho. Os cliques do bot nÃƒÆ’Ã‚Â£o viram aÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes gravadas, mas o deslocamento feito pelo AutomÃƒÆ’Ã‚Â¡tico entra no trajeto. A ajuda segue ativa com a gravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o pausada e sÃƒÆ’Ã‚Â³ desliga o AutomÃƒÆ’Ã‚Â¡tico que ela mesma ligou.
- Atualize o Bot Completo e recarregue. Sem mudanÃƒÆ’Ã‚Â§as em gastos, builds, tiers ou pontos.

## 3.30.0

- **Dungeon com rota gravada.** Em **Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Dungeon ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Mapear esta Dungeon** (ou **Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Aprendizado de Dungeon**), entre na Dungeon e faÃƒÆ’Ã‚Â§a uma partida completa manualmente. No painel do Aprendizado, clique em **Salvar como modelo da Dungeon** e depois em **Voltar ao bot**. A partir daÃƒÆ’Ã‚Â­ o modo Dungeon refaz o seu trajeto, aperta os mesmos botÃƒÆ’Ã‚Âµes do HUD e repete os cliques no campo. Quando aparece monstro perto, luta como antes e depois retoma a rota. Se a rota travar ou terminar antes dos 100%, o modo automÃƒÆ’Ã‚Â¡tico assume o que faltar.
- **Dungeons novas**: uma Dungeon que o bot ainda nÃƒÆ’Ã‚Â£o sabia fazer passa a aparecer no seletor como **rota gravada** quando houver modelo dela.
- **Exportar e importar** em Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Dungeon. Importa um modelo exportado por outro jogador ou o JSON bruto do Aprendizado. Arquivos fora do formato sÃƒÆ’Ã‚Â£o recusados.
- **Apagar e remapear** remove a rota gravada local e abre o Aprendizado para gravar de novo. **Seguir a rota gravada quando houver** pode ser desmarcado para voltar ao automÃƒÆ’Ã‚Â¡tico.
- **Modelos compartilhados**: arquivos colocados em `modelos-dg/` entram embutidos no script e aparecem para todos que atualizarem. Um modelo local tem prioridade sobre o embutido. Veja `modelos-dg/README.md`.
- Dungeons 1.5.0. A rota ÃƒÆ’Ã‚Â© simplificada sem se afastar mais de 28 px do trajeto gravado (Tumba real: 1.663 amostras em 781 pontos, 22 px de desvio mÃƒÆ’Ã‚Â¡ximo). A reproduÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o foi testada com a gravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o real da Tumba e em simulaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o; ainda nÃƒÆ’Ã‚Â£o foi observada numa partida completa no jogo. Sem gastos novos; cada partida usa uma chave, como antes. Atualize o Bot Completo e recarregue.

## 3.29.1

- **Chefes + Pescaria** sÃƒÆ’Ã‚Â³ volta a pescar no mesmo dia depois de juntar **200 minhocas** na CaÃƒÆ’Ã‚Â§ada (antes 20). Atualize o Bot Completo e recarregue o jogo. Sem outras mudanÃƒÆ’Ã‚Â§as.

## 3.29.0

- **Valtor anunciava itens pelo preÃƒÆ’Ã‚Â§o em DenÃƒÆ’Ã‚Â¡rio.** O formulÃƒÆ’Ã‚Â¡rio de venda abre em DenÃƒÆ’Ã‚Â¡rio e o bot lia a mÃƒÆ’Ã‚Â©dia antes de a troca para Ouro valer. Resultado: anÃƒÆ’Ã‚Âºncios como Arco Veloz ÃƒÆ’Ã¢â‚¬Â°pico por 94 de ouro (mÃƒÆ’Ã‚Â©dia 2.740) e TalismÃƒÆ’Ã‚Â£ Celeste por 158 (mÃƒÆ’Ã‚Â©dia 12.539). Agora o bot confere que Ouro estÃƒÆ’Ã‚Â¡ marcado e que a mÃƒÆ’Ã‚Â©dia foi atualizada antes de ler; se nÃƒÆ’Ã‚Â£o confirmar, pula o item. TambÃƒÆ’Ã‚Â©m nunca anuncia abaixo de 30% da tabela da categoria.
- **FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Liberar banca sozinho** (ligada por padrÃƒÆ’Ã‚Â£o). Em cada rodada de vendas, antes de anunciar: cancela e reanuncia anÃƒÆ’Ã‚Âºncios 30% ou mais abaixo da mÃƒÆ’Ã‚Â©dia do jogo (preÃƒÆ’Ã‚Â§o errado) e 5% ou mais acima (alguÃƒÆ’Ã‚Â©m vendeu mais barato); com a banca cheia, libera os parados hÃƒÆ’Ã‚Â¡ mais de **Ajustes ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Banca Ãƒâ€šÃ‚Â· dias sem vender** (padrÃƒÆ’Ã‚Â£o 2), dos mais baratos para os mais caros; renova o que volta pelo Correio em menos de 24 h. No mÃƒÆ’Ã‚Â¡ximo **Banca Ãƒâ€šÃ‚Â· cancelar por rodada** (padrÃƒÆ’Ã‚Â£o 3), nunca com a mochila 95% cheia e nunca o mesmo item duas vezes em 24 h.
- **Modos combinados** (Chefes + Upar, Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, Chefes + Pescaria) agora param a espera para vendas, ovos e reposiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes, do mesmo jeito que param pelo chefe. Antes nada disso rodava e a mochila, a banca e o estoque de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes se esgotavam. Na Pescaria, espera a linha terminar para nÃƒÆ’Ã‚Â£o perder a isca.
- **Sem ouro para poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes**: liga sozinho o farm de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes no mapa mais fÃƒÆ’Ã‚Â¡cil atÃƒÆ’Ã‚Â© 250 de cada tipo, mesmo com a funÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o Farmar poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes desligada e nos modos combinados. Os chefes ficam pausados durante o farm e voltam ao terminar. Aviso no ntfy.
- **PoÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes nos chefes T3+**: a antecipaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de **Vida T3+** (padrÃƒÆ’Ã‚Â£o 85%) passa a valer para todos os chefes globais T3 ou acima (Vulkaris, Lichmor, Sangrael, Cristalith, Asurak, Abyssor, Muralthor e os T4), nÃƒÆ’Ã‚Â£o sÃƒÆ’Ã‚Â³ Lichmor e Vulkaris. Nessas arenas a vida pode beber a cada 50 ms em vez de 100 ms. O jogo nÃƒÆ’Ã‚Â£o tem recarga de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o fora do PvP. Consumo maior nessas lutas; a reserva de 50 poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes continua.
- **Chefes + Pescaria** volta a pescar no mesmo dia quando junta 20 minhocas na CaÃƒÆ’Ã‚Â§ada, sem repetir o aviso de fim do dia. Limite diÃƒÆ’Ã‚Â¡rio e pesqueiros esgotados continuam encerrando o dia.
- Chefes 2.13.0 e Upar 0.32.0. Gastos: ouro em poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes (jÃƒÆ’Ã‚Â¡ existia), possÃƒÆ’Ã‚Â­veis taxas de anÃƒÆ’Ã‚Âºncio ao reanunciar no Valtor. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers ou pontos. Atualize o Bot Completo, recarregue o jogo e religue **Anunciar no Valtor** em FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes se tiver desligado.
- ValidaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o: 274 testes JavaScript e todos os `test-*.js` passaram. Leitura da banca conferida no jogo; o ciclo completo de cancelar e reanunciar ainda nÃƒÆ’Ã‚Â£o foi observado em partida.

## 3.28.6

- **Chefes + Pescaria parou de recarregar o jogo ÃƒÆ’Ã‚Â  toa.** Durante a pesca, o painel continuava mostrando "abrindo a lista de chefes". O detector de travamento entendia isso como 2 min parado, tentava destravar e, na terceira vez em 10 min, recarregava a pÃƒÆ’Ã‚Â¡gina no meio da pesca (aviso "ARC: recarregando o jogo Ãƒâ€šÃ‚Â· travou 3 vezes em 10 min"). Agora a pesca mostra a fase atual (lanÃƒÆ’Ã‚Â§ando, aguardando mordida, fisgando, puxando), e Pescaria, Aguardando favorito, Favorito nasceu e Somente World Boss contam como estados normais. Uma lista de chefes realmente presa continua sendo detectada.
- Chefes 2.12.1. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos, gastos de ouro ou iscas. Atualize o Bot Completo e recarregue o jogo.

## 3.28.5

- **O painel nÃƒÆ’Ã‚Â£o depende mais da aba CAPTCHA para abrir.** Antes, se o Observador demorasse mais de 10 s ou falhasse, Modo, Rotina, comandos pelo celular e Chat nÃƒÆ’Ã‚Â£o eram montados. Agora o painel espera atÃƒÆ’Ã‚Â© 60 s e a aba CAPTCHA entra quando ficar pronta.
- **Nova opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o Ajustes ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Recarregar sozinho se parar** (ligada por padrÃƒÆ’Ã‚Â£o). Com o bot ligado e sem nenhuma mudanÃƒÆ’Ã‚Â§a no painel por 15 min, recarrega a pÃƒÆ’Ã‚Â¡gina uma vez e o bot volta ligado. NÃƒÆ’Ã‚Â£o age com CAPTCHA na tela, em luta, dungeon, sorteio ou esperas por chefe. No mÃƒÆ’Ã‚Â¡ximo uma recarga a cada 30 min e trÃƒÆ’Ã‚Âªs a cada 6 h; depois sÃƒÆ’Ã‚Â³ avisa no ntfy. Desligue em Ajustes se preferir controlar manualmente.
- **Agenda da Rotina**: uma falha ao trocar de atividade (ex.: dungeon ainda nÃƒÆ’Ã‚Â£o carregada) passa a aparecer no log em vez de interromper a agenda em silÃƒÆ’Ã‚Âªncio.
- **Grupo**: marcas de ordens `@vem`/`@f5` com mais de um dia sÃƒÆ’Ã‚Â£o apagadas ao carregar, e uma marca corrompida nÃƒÆ’Ã‚Â£o gera mais erro a cada 500 ms.
- Testes desatualizados ajustados ao comportamento atual (13 funÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes no seletor, Pontos visÃƒÆ’Ã‚Â­vel em Chefes + Upar, `/f5` e `/vem` no Grupo e `/reload` local). ValidaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o: **263 de 263 testes JavaScript** e todos os `test-*.js` passaram; build reproduzÃƒÆ’Ã‚Â­vel conferido.
- Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de pontos, gastos de ouro ou no solver. Atualize o Bot Completo e recarregue.

## 3.28.4

- **Lichmor e Vulkaris** ganham um limite prÃƒÆ’Ã‚Â³prio de vida de 85% nos quatro modos de chefes globais e na Rotina. Ajuste em **Ajustes ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ PoÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Vida T3**. Zero desativa a antecipaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o. O ajuste nunca reduz um limite normal mais alto.
- **Economia**. Com 50 poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes de vida ou menos, estoque desconhecido ou fora dessas arenas, vale o limite normal. T1, T2, outros chefes, mana, resistÃƒÆ’Ã‚Âªncia, recargas e regras de compra permanecem iguais. O consumo extra nas duas arenas pode aumentar o custo de reposiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o. Sem mudanÃƒÆ’Ã‚Â§as em builds ou pontos.
- Atualize o Bot Completo e recarregue o jogo. O ajuste jÃƒÆ’Ã‚Â¡ vem configurado.

## 3.28.3

- **World Boss + Pescaria** agora aparece como **Chefes + Pescaria** no painel e na Rotina. As configuraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes salvas, a prioridade dos favoritos e os avisos ntfy continuam iguais.
- Atualize o Bot Completo e recarregue o jogo. NÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© preciso selecionar o modo novamente.

## 3.28.2

- Corrigida a primeira leitura de um membro em sala desconhecida, como uma arena. A revisÃƒÆ’Ã‚Â£o do grupo continua para os demais jogadores e reconhece o retorno ao campo. Vale em Upar, Chefes + Upar e nas atividades equivalentes da Rotina.
- Atualize o Completo e recarregue. Sem mudanÃƒÆ’Ã‚Â§as no painel, nos presets, nos tiers ou nos gastos de pontos e ouro.

## 3.28.1

- **Chefes + Upar** herda o preset de pontos salvo no Upar quando as builds coincidem. Vale para as duas atividades na Rotina. O controle Pontos fica visÃƒÆ’Ã‚Â­vel nos dois modos. Manual interrompe os gastos nos dois. Builds divergentes suspendem a distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o no misto sem apagar o plano.
- **AtenÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ao atualizar**. Um plano jÃƒÆ’Ã‚Â¡ ativo passa a gastar pontos e, em maestrias, ouro no campo entre chefes. SÃƒÆ’Ã‚Â³ Farm com atributos da Build 1 altera INT e VIT compartilhadas. Os planos e custos dos tiers 1 a 3 foram preservados. A entrada em chefe interrompe novas compras. Os outros modos nÃƒÆ’Ã‚Â£o ganharam autorizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o para distribuir.
- **Painel** com abas ilustradas e botÃƒÆ’Ã‚Â£o flutuante de 46 px. Verde com ÃƒÂ¢Ã¢â‚¬â€œÃ‚Â¶ indica ligado e ÃƒÆ’Ã‚Â¢mbar com ÃƒÂ¢Ã¢â‚¬Â¦Ã‚Â¡ indica pausa. Clique para abrir, arraste para mover. Ajustes permite escolher a opacidade de 25% a 100% (padrÃƒÆ’Ã‚Â£o 85%). A posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o do botÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© independente da posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o do painel.
- Atualize apenas o Bot Completo e recarregue. Para evitar gastos automÃƒÆ’Ã‚Â¡ticos, pause antes da atualizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e escolha Manual em Pontos.

## 3.28.0

- **World Boss + Pescaria** chega ÃƒÆ’Ã‚Â  aba Modo e ÃƒÆ’Ã‚Â  Rotina. O bot verifica os favoritos antes de pescar, interrompe a pesca 10 segundos antes de um nascimento previsto ou ao receber o aviso de nascimento de um favorito e sÃƒÆ’Ã‚Â³ volta apÃƒÆ’Ã‚Â³s conferir a lista novamente. A build do modo vale para as duas atividades, com Build 1 por padrÃƒÆ’Ã‚Â£o.
- **Pescaria e modo combinado** usam lotes menores quando restam poucas iscas. O modo combinado mantÃƒÆ’Ã‚Â©m os chefes ativos ao esgotar as minhocas, atingir o limite ou acabar os pesqueiros. Mochila cheia, bloqueio ou 90 segundos sem progresso suspendem a pesca sem anunciar uma conclusÃƒÆ’Ã‚Â£o.
- **ntfy** avisa no primeiro lanÃƒÆ’Ã‚Â§amento e no encerramento por personagem e dia de BrasÃƒÆ’Ã‚Â­lia. Pausas para chefes nÃƒÆ’Ã‚Â£o repetem os avisos. Use o tÃƒÆ’Ã‚Â³pico existente e habilite Avisos no celular.
- Atualize o Completo e recarregue. Em FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes, habilite a entrada nos favoritos. NÃƒÆ’Ã‚Â£o hÃƒÆ’Ã‚Â¡ compra de iscas, redistribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de pontos ou mudanÃƒÆ’Ã‚Â§a de tier.

## 3.27.0

- Em **FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Manter a CaÃƒÆ’Ã‚Â§ada ligada**, a preferÃƒÆ’Ã‚Âªncia passa a valer durante a MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e a coleta no Upar, inclusive na Rotina. O bot inicia as ondas e tenta retomÃƒÆ’Ã‚Â¡-las apÃƒÆ’Ã‚Â³s uma queda quando a opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o estÃƒÆ’Ã‚Â¡ ligada. Upar deixa de reativar a preferÃƒÆ’Ã‚Âªncia desligada. Dungeon e Pescaria continuam interrompendo as ondas.
- Atualize o Bot Completo e recarregue o jogo. MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o escolhem setores ainda nÃƒÆ’Ã‚Â£o examinados entre 20,22 e 185,116 conforme a posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e a tela, sem seguir cliques gravados. A troca de servidor ao final vem ligada para personagens solo. Desmarque em Modo para permanecer no servidor atual.
- O retorno ao Osric em 20,12 ocorre sÃƒÆ’Ã‚Â³ apÃƒÆ’Ã‚Â³s a quebra. Mesmo com 1 de durabilidade restante ÃƒÆ’Ã‚Â© possÃƒÆ’Ã‚Â­vel continuar minerando. Inclui leitura visual de jazidas de nÃƒÆ’Ã‚Â­veis 3 a 5. O conserto opcional, antes restrito a Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, usa a mesma preferÃƒÆ’Ã‚Âªncia nos dois modos. Confira o limite por pagamento. NÃƒÆ’Ã‚Â£o hÃƒÆ’Ã‚Â¡ mudanÃƒÆ’Ã‚Â§a no teto, builds, tiers ou pontos.
- Os extremos da regiÃƒÆ’Ã‚Â£o vieram de uma gravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o manual. A coleta, o retorno e a troca de servidor foram simulados, ainda sem validaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o automÃƒÆ’Ã‚Â¡tica no jogo.

## 3.26.0

- Atualize o Bot Completo e recarregue a aba. Em **Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ GravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de rotina**, aplique o modo para gravar uma demonstraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o manual com as automaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes pausadas. Use **Marcar etapa** para notas opcionais e **Finalizar e baixar JSON** antes de fechar a aba.
- A gravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o local inclui trajeto, cliques, menus reconhecidos, Esc e setas. Pode ser pausada e retomada na mesma aba. O aprendizado de Dungeon mantÃƒÆ’Ã‚Â©m seus dados separados. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou gastos de ouro.

## 3.25.0

- Atualize o Bot Completo e recarregue. Em Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, o conserto com Osric ÃƒÆ’Ã‚Â© opcional e vem desligado. Se ativado, procura o Ferreiro com atÃƒÆ’Ã‚Â© 5% de durabilidade e permite gastos repetidos de atÃƒÆ’Ã‚Â© 3.200 de ouro por conserto por padrÃƒÆ’Ã‚Â£o. O teto ÃƒÆ’Ã‚Â© configurÃƒÆ’Ã‚Â¡vel.
- Verifica a recuperaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o da ferramenta antes de voltar ÃƒÆ’Ã‚Â  coleta e mantÃƒÆ’Ã‚Â©m a prioridade dos chefes. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de pontos ou mineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o avulsa. Testado com simulaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes e captura do jogo, ainda sem validaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o em partida.

## DocumentaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o sem alteraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de versÃƒÆ’Ã‚Â£o

- **OCR no Windows** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â [Como verificar a tarefa ARC-OCR apÃƒÆ’Ã‚Â³s o login](README.md#ocr-encerrado-apÃƒÆ’Ã‚Â³s-o-login). Documentado o ajuste local para executar a tarefa sem console usando `pythonw.exe` quando houver interrupÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o com `0xC000013A`. O instalador ainda registra `python.exe`. Cada PC afetado precisa conferir a aÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o no Agendador. Nenhuma mudanÃƒÆ’Ã‚Â§a no userscript, no leitor OCR ou no Linux.

## 3.24.1

- O Bot Completo verifica o OCR local a cada 10 segundos. Se o serviÃƒÆ’Ã‚Â§o voltar ou a sessÃƒÆ’Ã‚Â£o estiver encerrada com o bot ligado, ele inicia uma sessÃƒÆ’Ã‚Â£o automÃƒÆ’Ã‚Â¡tica sem precisar desligar e ligar o bot.
- A verificaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o preserva sessÃƒÆ’Ã‚Âµes ativas e pausadas, respeita o botÃƒÆ’Ã‚Â£o Desligado e nÃƒÆ’Ã‚Â£o inicia em SobrevivÃƒÆ’Ã‚Âªncia. O serviÃƒÆ’Ã‚Â§o do Windows continua separado.
- Atualize o Completo no Tampermonkey e recarregue o jogo. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, pontos ou gastos de ouro.

## 3.24.0

- Atualize somente o Completo, recarregue e ligue Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o. A agenda em memÃƒÆ’Ã‚Â³ria registra os prazos absolutos exibidos pelo jogo para cada favorito e interrompe a coleta **dez segundos antes do prÃƒÆ’Ã‚Â³ximo**. MantÃƒÆ’Ã‚Â©m a lista aberta na espera final e relembra os horÃƒÆ’Ã‚Â¡rios apÃƒÆ’Ã‚Â³s luta/sorteio. PrÃƒÆ’Ã‚Â³ximo favorito e horÃƒÆ’Ã‚Â¡rio aparecem no painel/log. Chefes 2.12.0 mantÃƒÆ’Ã‚Â©m o controlador ativo sem abrir janelas a cada segundo e aguarda a lista ainda carregando sem reabri-la.
- Avisos nativos de nascimento de favoritos antecipam a consulta, inclusive de eventos aleatÃƒÆ’Ã‚Â³rios. MudanÃƒÆ’Ã‚Â§as nos favoritos, relÃƒÆ’Ã‚Â³gio voltando e retorno apÃƒÆ’Ã‚Â³s longa interrupÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o invalidam os horÃƒÆ’Ã‚Â¡rios. Dados ausentes/vencidos usam reconsulta em atÃƒÆ’Ã‚Â© um minuto; carregamento e chefe vivo sem entrada disponÃƒÆ’Ã‚Â­vel usam 15 segundos. NÃƒÆ’Ã‚Â£o confunde o prazo de desaparecimento de um chefe vivo com seu prÃƒÆ’Ã‚Â³ximo nascimento.
- Corrige abertura de Menu/ProfissÃƒÆ’Ã‚Âµes: seleciona o botÃƒÆ’Ã‚Â£o visÃƒÆ’Ã‚Â­vel correto em vez do contÃƒÆ’Ã‚Âªiner `.rtp-menu`, com alternativa pela aÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o nativa de abrir ProfissÃƒÆ’Ã‚Âµes. Reconhece `#profBox` durante Carregando, sem repetir a abertura, e volta a MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o/InÃƒÆ’Ã‚Â­cio quando necessÃƒÆ’Ã‚Â¡rio. DÃƒÆ’Ã‚Â¡ tempo para os dados de XP/durabilidade chegarem e inclui o diagnÃƒÆ’Ã‚Â³stico da abertura no erro final.
- Reconhece Minas Profundas pelo mapa ativo e mantÃƒÆ’Ã‚Â©m a coleta no local sem pedir outra viagem. Fora das Minas, usa o botÃƒÆ’Ã‚Â£o nativo de viagem apÃƒÆ’Ã‚Â³s conferir a ferramenta. Reconhece o texto atual de picareta quebrada mesmo sem contador de durabilidade.
- MantÃƒÆ’Ã‚Â©m a perseguiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o opcional da 3.23.0, builds, tiers, skills/buffs, pontos e gastos de ouro. Compra inicial de picareta continua opcional, desligada por padrÃƒÆ’Ã‚Â£o, por 5.000 de ouro. Solver Python sem alteraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes. ValidaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o por simulaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, sem sessÃƒÆ’Ã‚Â£o real no jogo nesta entrega.
- ValidaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o: **244 de 247 testes JavaScript passaram**, com as mesmas trÃƒÆ’Ã‚Âªs falhas antigas de comandos remotos `/f5`/`/reload`. Testes novos usam os seletores atuais do painel e cobrem abertura nativa/fallback, Carregando por cinco segundos, jÃƒÆ’Ã‚Â¡ nas Minas sem viagem, troca para InÃƒÆ’Ã‚Â­cio, agenda longa sem abrir janelas, interrupÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o dez segundos antes, evento aleatÃƒÆ’Ã‚Â³rio, favoritos alterados e controlador parado. Sintaxe e build reproduzÃƒÆ’Ã‚Â­vel conferidos.

## 3.23.0

- Atualize somente o Completo e recarregue. Nova opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o **FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Aproximar e perseguir chefes**, desligada por padrÃƒÆ’Ã‚Â£o, com preferÃƒÆ’Ã‚Âªncia salva e alteraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o imediata. Aproxima da posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o atual do chefe e acompanha novos deslocamentos em Chefes globais, Chefes de mapa, Upar, Chefes + Upar e Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, inclusive pela Rotina. NÃƒÆ’Ã‚Â£o persegue mobs comuns nem muda a navegaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de Dungeon.
- Chefes 2.11.0 e Upar 0.31.1 nÃƒÆ’Ã‚Â£o religam o AutomÃƒÆ’Ã‚Â¡tico enquanto o novo motor estÃƒÆ’Ã‚Â¡ aproximando. Ao chegar perto, libera o combate normal. Pausa, morte, sorteio, alvo indisponÃƒÆ’Ã‚Â­vel e troca de iframe encerram a rota prÃƒÆ’Ã‚Â³pria; apÃƒÆ’Ã‚Â³s cinco segundos sem avanÃƒÆ’Ã‚Â§o, retoma o combate e espera cinco segundos para tentar outra aproximaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o. Usa o caminho nativo do jogo; a coleta do baÃƒÆ’Ã‚Âº mantÃƒÆ’Ã‚Â©m seu fluxo anterior.
- Corrige o loop de Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o que podia reabrir a lista a cada segundo e interromper Menu ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ ProfissÃƒÆ’Ã‚Âµes antes de viajar ÃƒÆ’Ã‚Â s Minas. Fecha pelo controle do contÃƒÆ’Ã‚Âªiner de Favoritos, reserva cinco segundos para a coleta apÃƒÆ’Ã‚Â³s cada consulta sem favorito e suspende cliques de mineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o durante as consultas. AutorizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o sem renovaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o expira em atÃƒÆ’Ã‚Â© oito segundos; falha de fechamento fica explÃƒÆ’Ã‚Â­cita no painel/log.
- O novo teste com janelas que se substituem e carregam em etapas falhou na versÃƒÆ’Ã‚Â£o anterior por nÃƒÆ’Ã‚Â£o concluir a viagem; com a correÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o chega ÃƒÆ’Ã‚Â s Minas, inicia a coleta e entra no favorito na consulta seguinte. Testes tambÃƒÆ’Ã‚Â©m cobrem controle de fechamento fora da janela de combate, preferÃƒÆ’Ã‚Âªncia no menu, movimento do chefe, escala, distÃƒÆ’Ã‚Â¢ncia, pausa, morte, sorteio, iframe substituÃƒÆ’Ã‚Â­do, travamento e convivÃƒÆ’Ã‚Âªncia com o AutomÃƒÆ’Ã‚Â¡tico. Sem sessÃƒÆ’Ã‚Â£o real no jogo nesta entrega.
- Preserva padrÃƒÆ’Ã‚Âµes de skills/buffs, builds e tiers, distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de pontos e gastos de ouro. No modo misto, a compra inicial de picareta continua opcional, desligada por padrÃƒÆ’Ã‚Â£o, por 5.000 de ouro. Solver Python sem alteraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes.
- ValidaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o: build reproduzÃƒÆ’Ã‚Â­vel e sintaxe conferidos; **229 de 232 testes JavaScript passaram**. Permanecem as mesmas trÃƒÆ’Ã‚Âªs falhas antigas dos comandos remotos `/f5`/`/reload`, sem alteraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o nesta entrega.

## 3.22.0

- Novo **Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o**: atualize o Completo, recarregue, escolha o modo e aplique. Usa os favoritos globais existentes; na espera, compartilha o motor de MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o no primeiro andar das Minas Profundas. Chefes 2.10.0 interrompe a rota antes de entrar e durante luta/sorteio; o coletor sÃƒÆ’Ã‚Â³ age com autorizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o recente da busca dos favoritos e relÃƒÆ’Ã‚Âª a profissÃƒÆ’Ã‚Â£o apÃƒÆ’Ã‚Â³s cada interrupÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.
- Problemas de ferramenta, lotaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, limite horÃƒÆ’Ã‚Â¡rio ou coleta suspendem somente a mineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, mantendo os chefes ativos. O painel/log informa o motivo. Corrija e pause/ligue para tentar novamente. O modo separado MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o mantÃƒÆ’Ã‚Â©m sua parada completa nesses casos. A CaÃƒÆ’Ã‚Â§ada nÃƒÆ’Ã‚Â£o religa no modo misto.
- Corrige jazidas detectadas por imagem sem horÃƒÆ’Ã‚Â¡rio de leitura: agora sÃƒÆ’Ã‚Â£o reconhecidas como recentes e podem interromper uma busca em movimento. Impede usar um rÃƒÆ’Ã‚Â³tulo de canvas substituÃƒÆ’Ã‚Â­do para clicar no mapa seguinte, mesmo com dimensÃƒÆ’Ã‚Âµes iguais.
- Build prÃƒÆ’Ã‚Â³pria com padrÃƒÆ’Ã‚Â£o **1** nas duas atividades; as escolhas antigas de outras builds sÃƒÆ’Ã‚Â£o preservadas. Sem distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de pontos, compra de maestrias ou farm de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes na espera. Compra inicial de Picareta de Ferro continua desligada por padrÃƒÆ’Ã‚Â£o; quando autorizada, pode gastar **5.000 de ouro**, sem repetir a solicitaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o na mesma sessÃƒÆ’Ã‚Â£o. Tiers, requisitos de nÃƒÆ’Ã‚Â­vel e solver Python permanecem iguais.
- Testes simulam favoritos, cancelamento da coleta, luta/sorteio, retorno ÃƒÆ’Ã‚Â s Minas, pausa, lotaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, picareta, limite horÃƒÆ’Ã‚Â¡rio, configuraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o/agenda, autorizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o expirada, leitura visual durante deslocamento e troca de canvas. Nenhuma sessÃƒÆ’Ã‚Â£o real no jogo foi executada nesta entrega.
- Build reproduzÃƒÆ’Ã‚Â­vel e sintaxe do Completo conferidos. **215 de 218 testes JavaScript passaram**; as trÃƒÆ’Ã‚Âªs falhas de comandos remotos `/f5`/`/reload` tambÃƒÆ’Ã‚Â©m foram reproduzidas na main anterior. Os 12 cenÃƒÆ’Ã‚Â¡rios do novo teste de Chefes + MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o passaram.

## 3.21.1

- O padrÃƒÆ’Ã‚Â£o de combate passa a ser **buffs: X** e **habilidades: 4,5,6,7,Q,E,Z**, compartilhado pelos modos do Completo. Inclui Chefes 2.9.14 e Dungeon 1.4.3, com os mesmos padrÃƒÆ’Ã‚Âµes nos scripts separados.
- Atualize o Completo e recarregue. ConfiguraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes salvas sÃƒÆ’Ã‚Â£o preservadas: para aplicar tambÃƒÆ’Ã‚Â©m num perfil jÃƒÆ’Ã‚Â¡ configurado, ajuste as duas listas em **Ajustes**. Novas configuraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes recebem o padrÃƒÆ’Ã‚Â£o automaticamente.
- Sem alteraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o na seleÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de builds, tiers, distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de pontos ou gastos de ouro. O solver Python nÃƒÆ’Ã‚Â£o precisa ser atualizado.
- Build reproduzÃƒÆ’Ã‚Â­vel e sintaxe dos scripts conferidos. Dos 101 testes JavaScript executados, 98 passaram; as mesmas trÃƒÆ’Ã‚Âªs falhas de comandos `/f5`/`/reload` foram reproduzidas na main anterior. Sem teste ao vivo nesta alteraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.

## 3.21.0

- Atualize o Completo e recarregue. Inclui as correÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes de servidor do `@vem` da 3.20.1 e as cartas de chefe da 3.20.2. O **spot atual salvo** em Ajustes agora tambÃƒÆ’Ã‚Â©m ÃƒÆ’Ã‚Â© usado por **Upar e Chefes + Upar** quando o personagem estÃƒÆ’Ã‚Â¡ no mesmo mapa: o bot vai ÃƒÆ’Ã‚Â s coordenadas salvas e permanece farmando ali.
- Nesse mapa, o ponto salvo tem prioridade sobre densidade, disputa, baixo XP e ausÃƒÆ’Ã‚Âªncia da lista recente de jogadores. Salvar outra coordenada atualiza o destino. Nos demais mapas, ao apagar o spot ou com coordenadas invÃƒÆ’Ã‚Â¡lidas, a escolha automÃƒÆ’Ã‚Â¡tica continua normalmente; o bot nÃƒÆ’Ã‚Â£o viaja atÃƒÆ’Ã‚Â© o mapa salvo apenas por causa dessa regra.
- O diagnÃƒÆ’Ã‚Â³stico e o painel identificam **spot salvo**. O farm de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes mantÃƒÆ’Ã‚Â©m o comportamento existente. O teste `test-spot-salvo.js` executa a funÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o real de navegaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de spot e cobre permanÃƒÆ’Ã‚Âªncia, disputa, falta de dados, mudanÃƒÆ’Ã‚Â§a de mapa e retomada automÃƒÆ’Ã‚Â¡tica.

## 3.20.2

- Atualize o Completo e recarregue. Inclui o motor de Chefes 2.9.13. Em **Usar buffs e habilidades**, o bot tambÃƒÆ’Ã‚Â©m usa as cartas de chefe equipadas no GrimÃƒÆ’Ã‚Â³rio, nas vagas de teclas padrÃƒÆ’Ã‚Â£o `0`, `-` e `=`.
- Em Upar, Chefes + Upar, chefes de mapa e globais, verifica as cartas na rotina de combate. Alterna as vagas prontas quando termina a invocaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o anterior. Ignora vagas vazias, desativadas ou em recarga, com intervalo mÃƒÆ’Ã‚Â­nimo de trÃƒÆ’Ã‚Âªs segundos entre tentativas. NÃƒÆ’Ã‚Â£o equipa cartas nem muda as teclas.
- Testes simulados cobrem as trÃƒÆ’Ã‚Âªs vagas, bloqueios, rotaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e continuidade das habilidades. Na verificaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ao vivo as vagas estavam vazias.

## 3.20.1

- Atualize o Completo em cada cliente, principalmente nos que ficaram em outro servidor, recarregue e envie uma nova ordem. O mÃƒÆ’Ã‚Â³dulo Upar 0.30.1 estÃƒÆ’Ã‚Â¡ incluÃƒÆ’Ã‚Â­do.
- `/vem` pelo ntfy e `@vem` no Grupo aceitam o servidor do lÃƒÆ’Ã‚Â­der por nome ou nÃƒÆ’Ã‚Âºmero. A convocaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o pode iniciar a troca antes de conhecer o mapa. O bot confere lÃƒÆ’Ã‚Â­der, grupo e servidor novamente antes de confirmar, registra a tentativa e procura o campo acessÃƒÆ’Ã‚Â­vel apÃƒÆ’Ã‚Â³s o reencontro.
- Se o jogo desfizer a PT, o cliente aguarda atÃƒÆ’Ã‚Â© cinco minutos por convite do mesmo lÃƒÆ’Ã‚Â­der no servidor de destino. NÃƒÆ’Ã‚Â£o envia convites automaticamente.
- Testes simulados cobrem Gama ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ ÃƒÆ’Ã¢â‚¬Âmega com e sem mapa, servidor numÃƒÆ’Ã‚Â©rico, lÃƒÆ’Ã‚Â­der offline e mudanÃƒÆ’Ã‚Â§a de destino durante a seleÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o. A transferÃƒÆ’Ã‚Âªncia real entre clientes ainda precisa de validaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.

## 3.20.0

- Atualize o Completo somente apÃƒÆ’Ã‚Â³s validar e recarregue. Inclui `@vem`, `@f5`, `/reload` e o Farm sem ouro da 3.19.0. Na PT fixa, **somente o lÃƒÆ’Ã‚Â­der** convoca o grupo automaticamente quando um ou mais integrantes fixos online permanecem **15 segundos** marcados em outro campo de Up, inclusive quando esse estado estiver incorreto e o jogador estiver visÃƒÆ’Ã‚Â­vel por perto.
- A convocaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o sÃƒÆ’Ã‚Â³ ocorre com o lÃƒÆ’Ã‚Â­der no mapa comum/fixo e usa o botÃƒÆ’Ã‚Â£o nativo **Convocar o grupo**. Se o estado corrigir antes do prazo, nenhuma aÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© feita. Offline, CaÃƒÆ’Ã‚Â§ada, outro servidor, arena, terceiros fora dos quatro nicks e Hitmaker nÃƒÆ’Ã‚Â£o disparam a regra.
- HÃƒÆ’Ã‚Â¡ no mÃƒÆ’Ã‚Â¡ximo uma tentativa automÃƒÆ’Ã‚Â¡tica por minuto, alÃƒÆ’Ã‚Â©m do cooldown nativo do jogo. O objetivo ÃƒÆ’Ã‚Â© ressincronizar a PT sem convocaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o em rajada. Testes cobrem divergÃƒÆ’Ã‚Âªncia estÃƒÆ’Ã‚Â¡vel, correÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o antes do prazo, lideranÃƒÆ’Ã‚Â§a, arena, CaÃƒÆ’Ã‚Â§ada, servidor, terceiros e cooldown; nenhuma convocaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o real ÃƒÆ’Ã‚Â© enviada pela suÃƒÆ’Ã‚Â­te. No jogo, todos no mesmo mapa geraram zero chamadas em 20 segundos. A main 3.19.0 jÃƒÆ’Ã‚Â¡ apresentava trÃƒÆ’Ã‚Âªs falhas antigas de teste sobre `/f5`/`/reload`; nÃƒÆ’Ã‚Â£o foram alteradas nesta entrega.

## 3.19.0

- Atualize o Bot Completo em cada navegador e recarregue o jogo. O mÃƒÆ’Ã‚Â³dulo Upar 0.29.1 jÃƒÆ’Ã‚Â¡ estÃƒÆ’Ã‚Â¡ incluÃƒÆ’Ã‚Â­do.
- Qualquer membro do Grupo pode enviar `@vem` para ligar Upar e seguir o lÃƒÆ’Ã‚Â­der, mesmo com o bot desligado. Desativa a agenda e prioriza o lÃƒÆ’Ã‚Â­der sobre mapa fixo, PT fixa e a preferÃƒÆ’Ã‚Âªncia de troca automÃƒÆ’Ã‚Â¡tica de servidor. MantÃƒÆ’Ã‚Â©m os requisitos do jogo. `/follow off` encerra o acompanhamento.
- `@f5` recarrega os clientes do grupo. Ignora histÃƒÆ’Ã‚Â³rico e repetiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes em dez segundos. Use apenas em grupos de confianÃƒÆ’Ã‚Â§a.
- **MudanÃƒÆ’Ã‚Â§a no ntfy** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â `/vem` e `/f5` enviam as ordens ao Grupo. Para F5 individual use `/reload` ou o novo botÃƒÆ’Ã‚Â£o **F5 local**. BotÃƒÆ’Ã‚Âµes F5 de notificaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes antigas podem enviar a ordem coletiva.
- Upar, Build 1, Farm INT ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ VIT, T1ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“T3 de todas as classes. Quando o jogo indica ouro insuficiente, reserva os pontos das compras pendentes anteriores e adianta apenas habilidades do preset com custo zero em ouro confirmado. Na prÃƒÆ’Ã‚Â³xima verificaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o retoma a primeira prioridade pendente. MantÃƒÆ’Ã‚Â©m o gasto normal de ouro quando disponÃƒÆ’Ã‚Â­vel.

## 3.18.0

- Atualize o Completo e recarregue. Na PT fixa formada, **somente o lÃƒÆ’Ã‚Â­der** publica/atualiza o anÃƒÆ’Ã‚Âºncio nativo enquanto houver vaga. O objetivo acompanha o mapa comum ou o mapa fixo configurado e o recado ÃƒÆ’Ã‚Â© **PT fixa**. Vale no Upar e no Chefes + Upar com o motor compartilhado da 3.17.0.
- A renovaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o respeita o limite nativo de **uma publicaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o/atualizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o a cada 10 minutos**. PT 6/6, perda da lideranÃƒÆ’Ã‚Â§a, bot pausado, outro modo, Hitmaker ou party sem outro integrante fixo nÃƒÆ’Ã‚Â£o anunciam. Se o quadro jÃƒÆ’Ã‚Â¡ estiver aberto manualmente ou o botÃƒÆ’Ã‚Â£o estiver em recarga, o bot aguarda.
- O bot usa o controle Publicar/Atualizar do jogo, sem `sendChat` e sem chamada direta ao endpoint. O prÃƒÆ’Ã‚Â³prio servidor pode divulgar o anÃƒÆ’Ã‚Âºncio no chat Geral conforme a regra nativa.
- Testes simulam publicaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, renovaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o apÃƒÆ’Ã‚Â³s dez minutos, prevenÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de duplicidade, PT cheia, lideranÃƒÆ’Ã‚Â§a, pausa, Hitmaker e recarga. Na instalaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o real antes da integraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o da 3.17.0, com Caio lÃƒÆ’Ã‚Â­der e vaga, o anÃƒÆ’Ã‚Âºncio ficou com recado **PT fixa**, objetivo Picos Gelados e recarga de 9 minutos; nÃƒÆ’Ã‚Â£o houve repetiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o em rajada.

## 3.17.0

- Atualize o Bot Completo pela main, recarregue e escolha **Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Upar ou Chefes + Upar ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Mapa de caÃƒÆ’Ã‚Â§a**. Cada modo guarda **AutomÃƒÆ’Ã‚Â¡tico** ou **Mapa fixo** e seu prÃƒÆ’Ã‚Â³prio destino. AutomÃƒÆ’Ã‚Â¡tico mantÃƒÆ’Ã‚Â©m a progressÃƒÆ’Ã‚Â£o atual e ÃƒÆ’Ã‚Â© o padrÃƒÆ’Ã‚Â£o na migraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o; mapa fixo nÃƒÆ’Ã‚Â£o muda por nÃƒÆ’Ã‚Â­vel, Follow ou comparaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de XP e ÃƒÆ’Ã‚Â© retomado apÃƒÆ’Ã‚Â³s voltar ÃƒÆ’Ã‚Â  cidade/chefes. O seletor de Chefes de mapa permanece independente. Aplicar e Play/F8 reconhecem as novas escolhas.
- Upar 0.28.0 remove a rotina de caÃƒÆ’Ã‚Â§a separada do modo misto: Chefes + Upar passa pelo mesmo motor de progressÃƒÆ’Ã‚Â£o, PT fixa, grupo, spots, missÃƒÆ’Ã‚Âµes e combate. MantÃƒÆ’Ã‚Â©m a lÃƒÆ’Ã‚Â³gica da 3.15.0 pelo menor nÃƒÆ’Ã‚Â­vel da PT e a limpeza de terceiros offline da 3.16.0, tambÃƒÆ’Ã‚Â©m durante a espera do modo misto. Destino fixo respeita nÃƒÆ’Ã‚Â­vel e acesso; indisponibilidade pausa com o motivo, sem trocar para outro mapa. No automÃƒÆ’Ã‚Â¡tico, indisponibilidade sem requisito de chefe permite usar um mapa anterior acessÃƒÆ’Ã‚Â­vel.
- Chefes 2.9.12 revoga a tarefa de campo antes de entrar num favorito, inclusive se uma nova autorizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o jÃƒÆ’Ã‚Â¡ tiver chegado enquanto um await antigo termina. Chefe de progressÃƒÆ’Ã‚Â£o jÃƒÆ’Ã‚Â¡ iniciado e seu baÃƒÆ’Ã‚Âº sÃƒÆ’Ã‚Â£o concluÃƒÆ’Ã‚Â­dos antes de retomar favoritos. Luta/sorteio global e pausa suspendem o campo; depois retoma a escolha salva do modo misto.
- Grupo, PT fixa, troca de servidor e Modo Combate passam a ficar disponÃƒÆ’Ã‚Â­veis tambÃƒÆ’Ã‚Â©m no painel do modo misto e usam as preferÃƒÆ’Ã‚Âªncias existentes. Revise PvP automÃƒÆ’Ã‚Â¡tico no Nv 50+. ManutenÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e compras de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes usam as opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes salvas em FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes; compras habilitadas podem gastar ouro. A distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de atributos/habilidades/maestrias continua exclusiva de Upar. Builds (Build 1 padrÃƒÆ’Ã‚Â£o em Upar/misto), tiers e custos das aÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes permanecem iguais. Solver Python sem alteraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes.
- Preserva nas fontes as correÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes de classe nas notificaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes da 3.15.1; a versÃƒÆ’Ã‚Â£o do painel e do metadado passa a vir novamente da fonte ÃƒÆ’Ã‚Âºnica do build, incluindo a correÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o da 3.15.2. Os 200 testes JavaScript passaram: simulam preferÃƒÆ’Ã‚Âªncias independentes, mapas fixos, retorno ÃƒÆ’Ã‚Â  cidade, menor nÃƒÆ’Ã‚Â­vel da PT em ambos os modos, cancelamento de viagem, favorito/CAPTCHA e baÃƒÆ’Ã‚Âº de progressÃƒÆ’Ã‚Â£o. Sem rodada real no jogo nesta entrega.

## 3.16.0

- Atualize o Completo e recarregue. Inclui as correÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes da main atÃƒÆ’Ã‚Â© 3.15.2. Em uma PT fixa jÃƒÆ’Ã‚Â¡ formada, o personagem atual que for lÃƒÆ’Ã‚Â­der pode remover automaticamente **somente terceiros fora de Caio, VIRUS, 3nvull e Unm4ker** depois de 30 segundos offline contÃƒÆ’Ã‚Â­nuos.
- ReconexÃƒÆ’Ã‚Â£o antes do prazo zera a contagem. Integrantes fixos offline nunca sÃƒÆ’Ã‚Â£o removidos; terceiros online permanecem. Membros nÃƒÆ’Ã‚Â£o lÃƒÆ’Ã‚Â­deres nÃƒÆ’Ã‚Â£o executam kick, e Hitmaker/outros usuÃƒÆ’Ã‚Â¡rios fora da equipe ignoram a regra mesmo com PT fixa marcada.
- O kick usa o nick exato e aguarda a resposta do jogo; recusa nÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© registrada como remoÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o. Os testes simulam prazo, reconexÃƒÆ’Ã‚Â£o, lideranÃƒÆ’Ã‚Â§a, integrante fixo offline, terceiro online e Hitmaker. Nenhum kick real foi executado na validaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.
- Sem mudanÃƒÆ’Ã‚Â§a de builds, tiers, pontos ou ouro.

## 3.15.0

- Atualize o Completo e recarregue. PT fixa agora funciona por **integrantes, nÃƒÆ’Ã‚Â£o por lideranÃƒÆ’Ã‚Â§a**: Caio pode ser membro ou lÃƒÆ’Ã‚Â­der, e qualquer party contendo outro integrante fixo ÃƒÆ’Ã‚Â© preservada. O prÃƒÆ’Ã‚Â³prio Caio tambÃƒÆ’Ã‚Â©m fica protegido quando estÃƒÆ’Ã‚Â¡ com VIRUS, 3nvull ou Unm4ker.
- A regra sÃƒÆ’Ã‚Â³ atua quando o personagem atual ÃƒÆ’Ã‚Â© Caio, VIRUS, 3nvull ou Unm4ker. Hitmaker e outros terceiros ignoram PT fixa mesmo com o checkbox salvo. Com a opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ativa, os quatro nÃƒÆ’Ã‚Â£o aceitam convites nem anÃƒÆ’Ã‚Âºncios de grupos comuns; convites de qualquer integrante fixo sÃƒÆ’Ã‚Â£o aceitos dentro do limite de 20 nÃƒÆ’Ã‚Â­veis.
- O mapa do Upar passa a ser o melhor liberado pelo **menor nÃƒÆ’Ã‚Â­vel vÃƒÆ’Ã‚Â¡lido entre os integrantes fixos presentes**. Os mais altos podem voltar de mapa e ficam com a puniÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de XP do campo inferior, ajudando os menores a alcanÃƒÆ’Ã‚Â§ar o grupo e evitando que a diferenÃƒÆ’Ã‚Â§a ultrapasse 20. NÃƒÆ’Ã‚Â­vel desconhecido segura a navegaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o; integrante ausente e terceiros nÃƒÆ’Ã‚Â£o bloqueiam.
- Follow nÃƒÆ’Ã‚Â£o pode desfazer uma PT fixa ao trocar de servidor nem levÃƒÆ’Ã‚Â¡-la a um mapa diferente do destino comum. Trocar de uma party comum para uma fixa exige duas leituras do anÃƒÆ’Ã‚Âºncio. Play/F8 agora detecta PT fixa e todas as opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes de grupo pendentes.
- A matriz de testes percorre os quatro personagens como usuÃƒÆ’Ã‚Â¡rio e como outro integrante/lÃƒÆ’Ã‚Â­der, Hitmaker com a opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ligada, diferenÃƒÆ’Ã‚Â§a de 20/21 nos convites, mapa comum subindo de 35 para 36/40, retorno do mais alto e Follow. Sem mudanÃƒÆ’Ã‚Â§a de builds, tiers, pontos ou ouro.

## 3.14.1

- Atualize o Bot Completo pela main e recarregue. O motor Dungeon 1.4.2 mantÃƒÆ’Ã‚Â©m quebrÃƒÆ’Ã‚Â¡veis da Tumba pendentes atÃƒÆ’Ã‚Â© confirmar a morte do objeto; nas paredes, exige tambÃƒÆ’Ã‚Â©m a abertura real da passagem no mapa. Aproxima pelo lado acessÃƒÆ’Ã‚Â­vel e nÃƒÆ’Ã‚Â£o aplica o prazo genÃƒÆ’Ã‚Â©rico de 40 segundos nem conclui o alvo apenas por proximidade ou desaparecimento do ator.
- Sem dano por 15 segundos, tenta outra posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de ataque. ApÃƒÆ’Ã‚Â³s trÃƒÆ’Ã‚Âªs tentativas sem avanÃƒÆ’Ã‚Â§o, pausa sem registrar conclusÃƒÆ’Ã‚Â£o; se a parede morreu e a passagem nÃƒÆ’Ã‚Â£o abriu em 10 segundos, pausa com esse motivo. Pausar e retomar reinicia o prazo da tentativa. A busca de pontos junto ÃƒÆ’Ã‚Â  parede reutiliza ÃƒÆ’Ã‚Â¡reas conectadas do mapa para evitar repetir caminhos impossÃƒÆ’Ã‚Â­veis.
- Confirmar a abertura recoloca moedas e baÃƒÆ’Ã‚Âºs ignorados na busca. BaÃƒÆ’Ã‚Âºs sem confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o continuam pendentes apÃƒÆ’Ã‚Â³s duas tentativas; na Tumba, a coleta ÃƒÆ’Ã‚Â© conferida pelo estado individual do minimapa, evitando considerar outro aumento do contador como prova de abertura daquele baÃƒÆ’Ã‚Âº.
- Os 189 testes JavaScript passaram. RegressÃƒÆ’Ã‚Âµes simuladas cobrem a parede inicial, o primeiro ataque insuficiente, alvo com mais de 40 segundos, abertura atrasada, ator desaparecido, tentativas por posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes diferentes, coleta de moeda/baÃƒÆ’Ã‚Âº e retomada apÃƒÆ’Ã‚Â³s pausa. A rodada real desta versÃƒÆ’Ã‚Â£o ainda precisa ser conferida.
- Nenhuma configuraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o nova; solver Python, builds, tiers, pontos, ouro e consumo de chaves permanecem iguais. Preserva PT fixa e progressÃƒÆ’Ã‚Â£o por nÃƒÆ’Ã‚Â­vel da 3.14.0.

## 3.14.0

- Atualize o Completo e recarregue. Em **Upar ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Grupo e combate em campo**, o novo checkbox **PT fixa Ãƒâ€šÃ‚Â· Caio, VIRUS, 3nvull e Unm4ker** fica desmarcado por padrÃƒÆ’Ã‚Â£o. Sem ele, o modo solo nÃƒÆ’Ã‚Â£o usa a prioridade nem a proteÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o da PT do Caio.
- Com PT fixa ativa, as regras da 3.13.0 passam a valer: prioridade para convites/anÃƒÆ’Ã‚Âºncios do Caio, proteÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o contra saÃƒÆ’Ã‚Â­da automÃƒÆ’Ã‚Â¡tica quando a diferenÃƒÆ’Ã‚Â§a ÃƒÆ’Ã‚Â© de atÃƒÆ’Ã‚Â© 20 nÃƒÆ’Ã‚Â­veis e validaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes de nick, vaga, faixa e party.
- A troca de mapa no Upar sÃƒÆ’Ã‚Â³ ocorre depois que todos os integrantes fixos presentes na PT ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Caio, VIRUS, 3nvull e Unm4ker, exceto o prÃƒÆ’Ã‚Â³prio personagem ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â tÃƒÆ’Ã‚Âªm o nÃƒÆ’Ã‚Â­vel mÃƒÆ’Ã‚Â­nimo do destino. NÃƒÆ’Ã‚Â­vel desconhecido aguarda; quem nÃƒÆ’Ã‚Â£o estÃƒÆ’Ã‚Â¡ na PT e jogadores fora dessa equipe nÃƒÆ’Ã‚Â£o bloqueiam. O Follow respeita a mesma condiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.
- Marcar PT fixa ativa Gerenciar grupo; desmarcar Gerenciar grupo desativa PT fixa. Sem mudanÃƒÆ’Ã‚Â§a de builds, tiers, pontos ou ouro. Inclui as correÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes da Tumba 3.13.1. Testes cobrem o limite exato do nÃƒÆ’Ã‚Â­vel, integrantes presentes/ausentes, solo, Follow e persistÃƒÆ’Ã‚Âªncia do checkbox.

## 3.13.1

- Atualize o Bot Completo pela main e recarregue a aba. O motor Dungeon 1.4.1 entra na cÃƒÆ’Ã‚Â¢mara antes de ligar o AutomÃƒÆ’Ã‚Â¡tico e usar skills contra o chefe. A posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o atual de um chefe que veio atÃƒÆ’Ã‚Â© a ponte nÃƒÆ’Ã‚Â£o substitui o destino fixo da sala. Se o personagem sair da cÃƒÆ’Ã‚Â¢mara durante a luta, volta para dentro antes de retomar os ataques. MantÃƒÆ’Ã‚Â©m a verificaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes a cada 100 ms e pausa se nÃƒÆ’Ã‚Â£o conseguir entrar ou avanÃƒÆ’Ã‚Â§ar por 12 segundos.
- Corrige a ÃƒÆ’Ã‚Âºltima estÃƒÆ’Ã‚Â¡tua da Tumba: empurra primeiro para a esquerda, usando a faixa lateral, e depois desce ÃƒÆ’Ã‚Â  placa. Escolhe posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes de apoio que respeitam as paredes e o tamanho do personagem, aproxima com movimentos curtos e ajusta o alinhamento lateral para alcanÃƒÆ’Ã‚Â§ar o empurrÃƒÆ’Ã‚Â£o. Continua exigindo confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o da placa pelo jogo e mantendo as pausas por posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o invÃƒÆ’Ã‚Â¡lida ou falta de avanÃƒÆ’Ã‚Â§o.
- Os 177 testes JavaScript passaram. RegressÃƒÆ’Ã‚Âµes simuladas cobrem a aproximaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o da ÃƒÆ’Ã‚Âºltima estÃƒÆ’Ã‚Â¡tua por trÃƒÆ’Ã‚Âªs lados, as trÃƒÆ’Ã‚Âªs placas com colisÃƒÆ’Ã‚Â£o do corpo/estÃƒÆ’Ã‚Â¡tua, entrada na cÃƒÆ’Ã‚Â¢mara nas trÃƒÆ’Ã‚Âªs dungeons, retorno apÃƒÆ’Ã‚Â³s cair na ponte, chefe fora da sala e passagem bloqueada. NÃƒÆ’Ã‚Â£o foi realizada uma rodada automÃƒÆ’Ã‚Â¡tica no jogo nesta versÃƒÆ’Ã‚Â£o.
- Nenhuma configuraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o nova; solver Python, builds (Dungeon mantÃƒÆ’Ã‚Â©m Build 2 configurÃƒÆ’Ã‚Â¡vel), tiers, pontos, ouro e consumo de chaves permanecem iguais.

## 3.13.0

- Atualize o Completo e recarregue a aba. Upar 0.24.0 prioriza a party cujo lÃƒÆ’Ã‚Â­der ÃƒÆ’Ã‚Â© exatamente **Caio** quando a diferenÃƒÆ’Ã‚Â§a entre os nÃƒÆ’Ã‚Â­veis ÃƒÆ’Ã‚Â© de atÃƒÆ’Ã‚Â© 20, inclusive 20. Estando nessa PT, a decisÃƒÆ’Ã‚Â£o automÃƒÆ’Ã‚Â¡tica nÃƒÆ’Ã‚Â£o sai por XP, inatividade, outra sala, CaÃƒÆ’Ã‚Â§ada, lÃƒÆ’Ã‚Â­der offline ou outro servidor. NÃƒÆ’Ã‚Â­vel temporariamente desconhecido mantÃƒÆ’Ã‚Â©m a PT por seguranÃƒÆ’Ã‚Â§a; 21 nÃƒÆ’Ã‚Â­veis confirmados restauram a regra normal.
- Solo, o bot aceita convite identificado do Caio sem exigir proximidade ou mesmo mapa. O quadro prioriza anÃƒÆ’Ã‚Âºncios vÃƒÆ’Ã‚Â¡lidos do Caio em qualquer mapa, mesmo com uma vaga em outro servidor. PT cheia, faixa incompatÃƒÆ’Ã‚Â­vel, nick parecido e dados divergentes sÃƒÆ’Ã‚Â£o ignorados. Para sair de outra PT, exige um anÃƒÆ’Ã‚Âºncio vÃƒÆ’Ã‚Â¡lido do Caio; a troca remota mantÃƒÆ’Ã‚Â©m duas leituras e as opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes de grupo/servidor.
- As decisÃƒÆ’Ã‚Âµes agora incluem o ID da party para invalidar uma leitura antiga se o grupo mudar. A saÃƒÆ’Ã‚Â­da automÃƒÆ’Ã‚Â¡tica aguarda a resposta do jogo e nÃƒÆ’Ã‚Â£o registra sucesso quando ÃƒÆ’Ã‚Â© recusada.
- Sem alteraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de builds, tiers, pontos ou ouro. Inclui as dungeons Galeria e Tumba da 3.12.6. Os cenÃƒÆ’Ã‚Â¡rios estÃƒÆ’Ã‚Â£o em `test-grupo.js`; a conta disponÃƒÆ’Ã‚Â­vel ÃƒÆ’Ã‚Â© do prÃƒÆ’Ã‚Â³prio Caio, portanto a proteÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o entre dois personagens foi validada por simulaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.

## 3.12.6

- Publicado na main: atualize o Bot Completo, recarregue e selecione **Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Dungeon ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Tumba do FaraÃƒÆ’Ã‚Â³ Esquecido**. O motor Dungeon 1.4.0 adiciona a Tumba, preservando Galeria e Fornalha. O README passa a orientar a atualizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o pela main; o cÃƒÆ’Ã‚Â³digo validado e a versÃƒÆ’Ã‚Â£o 3.12.6 permanecem iguais.
- Empurra as trÃƒÆ’Ã‚Âªs estÃƒÆ’Ã‚Â¡tuas pelas rotas mapeadas, usando as setas e a posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o atual dos objetos; a segunda usa uma faixa lateral junto ÃƒÆ’Ã‚Â  parede. SÃƒÆ’Ã‚Â³ conclui cada empurrÃƒÆ’Ã‚Â£o quando a placa correspondente ÃƒÆ’Ã‚Â© ativada pelo jogo. Faz a sequÃƒÆ’Ã‚Âªncia A5 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ A3 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ A7 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ A6 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ A4, busca quebrÃƒÆ’Ã‚Â¡veis vivos e cÃƒÆ’Ã‚Â¢maras secretas, evita alavancas falsas e mÃƒÆ’Ã‚Â­micos e guarda o baÃƒÆ’Ã‚Âº de vitÃƒÆ’Ã‚Â³ria para depois do chefe.
- A Tumba lÃƒÆ’Ã‚Âª os blocos atuais pelo minimapa nativo para planejar portas e passagens. Pausa se essa leitura falhar, se uma estÃƒÆ’Ã‚Â¡tua sair do trajeto, nÃƒÆ’Ã‚Â£o avanÃƒÆ’Ã‚Â§ar ou nÃƒÆ’Ã‚Â£o houver objetivo alcanÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â¡vel por 90 segundos. NÃƒÆ’Ã‚Â£o altera a posiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de objetos nem solicita abertura de portas ao motor. A saÃƒÆ’Ã‚Â­da continua condicionada aos 100% do HUD.
- Corrige a identificaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de inimigos da onda da Galeria para aceitar `cacaId`, alÃƒÆ’Ã‚Â©m de `mpId` e `id`.
- A nova gravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o comprova conclusÃƒÆ’Ã‚Â£o manual em 100% com 8 moedas e 10 baÃƒÆ’Ã‚Âºs. Os 169 testes JavaScript passaram; os testes com o mapa gravado cobrem as trÃƒÆ’Ã‚Âªs placas, sequÃƒÆ’Ã‚Âªncia, portas, quebrÃƒÆ’Ã‚Â¡veis, cÃƒÆ’Ã‚Â¢maras, baÃƒÆ’Ã‚Âº de vitÃƒÆ’Ã‚Â³ria, saÃƒÆ’Ã‚Â­da e pausa. A rodada automÃƒÆ’Ã‚Â¡tica completa ainda precisa ser validada no jogo.
- Solver Python e configuraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de OCR permanecem iguais. Sem mudanÃƒÆ’Ã‚Â§a nos padrÃƒÆ’Ã‚Âµes de build (Dungeon mantÃƒÆ’Ã‚Â©m Build 2, configurÃƒÆ’Ã‚Â¡vel), tiers, distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de pontos ou ouro. Entradas e repetiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o continuam gastando chaves pelo fluxo existente, com a CaÃƒÆ’Ã‚Â§ada em ondas bloqueada nesse modo.

## 3.12.5

- Atualize o Bot Completo, recarregue e selecione **Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Dungeon ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Galeria Esquecida**. O motor Dungeon 1.3.0 adiciona a Galeria ÃƒÆ’Ã‚Â  lista, preservando a Fornalha e mantendo dungeons nÃƒÆ’Ã‚Â£o mapeadas bloqueadas.
- A gravaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o manual enviada confirma 100%: 5 moedas, 8 baÃƒÆ’Ã‚Âºs, 4 alavancas, cÃƒÆ’Ã‚Â¢mara secreta e Terrogar. A automaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o usa objetivos e estado atual do jogo; entra pela Entrada B somente quando o botÃƒÆ’Ã‚Â£o ÃƒÆ’Ã‚Â© liberado, busca os inimigos da onda e consulta a colisÃƒÆ’Ã‚Â£o real antes de considerar a barreira aberta. NÃƒÆ’Ã‚Â£o solicita abertura de portas ao motor.
- Testes com o mapa e as transiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes gravados cobrem cÃƒÆ’Ã‚Â¢mara secreta, Entrada B, barreira, alavancas, baÃƒÆ’Ã‚Âº de vitÃƒÆ’Ã‚Â³ria, saÃƒÆ’Ã‚Â­da em 100% e pausa. A rodada automÃƒÆ’Ã‚Â¡tica completa ainda precisa ser validada no jogo.
- Sem mudanÃƒÆ’Ã‚Â§a nos padrÃƒÆ’Ã‚Âµes de build, tiers ou distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de pontos/ouro. A entrada e a repetiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o continuam consumindo as chaves da Dungeon pelo fluxo existente, com a CaÃƒÆ’Ã‚Â§ada em ondas bloqueada durante esse modo.

## 3.12.4

- Atualize o Bot Completo e recarregue a aba. A Dungeon bloqueia a opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o Manter a CaÃƒÆ’Ã‚Â§ada ligada, inclusive na Rotina completa. O bot confirma a parada das ondas antes da entrada e impede que a manutenÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o religue a CaÃƒÆ’Ã‚Â§ada entre partidas.
- A preferÃƒÆ’Ã‚Âªncia salva para os demais modos ÃƒÆ’Ã‚Â© preservada. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers, gastos de pontos ou ouro.

## 3.12.3

- Atualize o Completo e recarregue. Em Upar, Build 1, o perfil Farm com INT e VIT verifica a prÃƒÆ’Ã‚Â©via separada dos atributos e o saldo apÃƒÆ’Ã‚Â³s confirmar cada lote de atÃƒÆ’Ã‚Â© 25 pontos. A distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o funciona mesmo com habilidades em reserva.
- A identificaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o usa a classe, os ranks e o tier do herÃƒÆ’Ã‚Â³i ativo quando disponÃƒÆ’Ã‚Â­veis. MantÃƒÆ’Ã‚Â©m os presets de T1 a T3 e a ordem das compras. Com Farm completo selecionado, avisos reconhecidos de ouro e rank mÃƒÆ’Ã‚Â¡ximo de maestria podem ser confirmados automaticamente. Esses gastos podem exigir Pedra para reverter. Manual nÃƒÆ’Ã‚Â£o gasta pontos.
- Testes simulados em `test-farm-atributos.js` com 87 pontos, as seis classes, pausa, Manual e troca de build.

## 3.12.2

- O ntfy filtra os ÃƒÆ’Ã‚Âºltimos dez minutos pelo servidor. A verificaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o usa o horÃƒÆ’Ã‚Â¡rio da resposta HTTP e deixa de depender do relÃƒÆ’Ã‚Â³gio do computador. A primeira consulta apÃƒÆ’Ã‚Â³s atualizar ou reativar registra o histÃƒÆ’Ã‚Â³rico sem executar ordens anteriores. Aguarde a primeira consulta antes de reenviar o comando.
- No Upar automÃƒÆ’Ã‚Â¡tico, uma oferta de chefe de mapa fora da faixa que permanecer aberta por oito segundos pode ser cancelada para retomar a progressÃƒÆ’Ã‚Â£o. O Follow tem prioridade. Se o caminho estiver bloqueado pelo chefe local, o bot volta a procurÃƒÆ’Ã‚Â¡-lo pelo mapa.

- Atualize o Completo e recarregue a aba. O Upar 0.23.3 conta apenas entradas confirmadas na luta do chefe de progressÃƒÆ’Ã‚Â£o. Falhas de abertura e botÃƒÆ’Ã‚Âµes bloqueados deixam de consumir tentativas.
- ApÃƒÆ’Ã‚Â³s trÃƒÆ’Ã‚Âªs entradas confirmadas em cinco minutos, o log indica o tempo restante atÃƒÆ’Ã‚Â© a prÃƒÆ’Ã‚Â³xima tentativa. A espera termina pelo relÃƒÆ’Ã‚Â³gio. Sem mudanÃƒÆ’Ã‚Â§as de builds, gastos ou chat.

## 3.12.1

- Atualize o Bot Completo e recarregue todas as abas do jogo. O Upar 0.23.2 remove o envio de mensagens no grupo e a publicaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de anÃƒÆ’Ã‚Âºncios de lÃƒÆ’Ã‚Â­der que podiam aparecer no Geral. As opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes antigas deixam de aparecer e sÃƒÆ’Ã‚Â£o ignoradas mesmo em perfis jÃƒÆ’Ã‚Â¡ salvos.
- Convites, pedidos de entrada, Follow e leitura do chat do sistema continuam disponÃƒÆ’Ã‚Â­veis. Sem alteraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de builds, tiers ou gastos.

## 3.12.0

- Atualize o Bot Completo, recarregue o jogo e selecione **Chefes + Upar**. Marque favoritos no jogo e mantenha a entrada em chefes habilitada. O novo modo usa o AutomÃƒÆ’Ã‚Â¡tico em um ponto de caÃƒÆ’Ã‚Â§a entre chefes globais e volta ao campo apÃƒÆ’Ã‚Â³s a luta e o sorteio.
- A SobrevivÃƒÆ’Ã‚Âªncia fica ligada durante esse modo, sem alterar as preferÃƒÆ’Ã‚Âªncias dos demais. Ajuste os limites das poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes, usando zero para desativar cada tipo. Uma ÃƒÆ’Ã‚Âºnica build para campo e arena, por padrÃƒÆ’Ã‚Â£o Build 1. Sem compra automÃƒÆ’Ã‚Â¡tica, distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de pontos ou restriÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o nova de tier.

## 3.11.2

- Atualize o Bot Completo e recarregue a aba. No Follow, apÃƒÆ’Ã‚Â³s trocar de servidor, o convite exige o nome exato do lÃƒÆ’Ã‚Â­der. Convites sem identificaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o ou com informaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes divergentes ficam para confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o manual.
- Quando o grupo ÃƒÆ’Ã‚Â© recriado no destino, o Follow confirma o lÃƒÆ’Ã‚Â­der e o servidor antes de salvar o novo ID e retomar a navegaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o. A janela continua em cinco minutos. Motor Upar 0.23.1. Sem mudanÃƒÆ’Ã‚Â§as em builds, tiers ou gastos.

## 3.11.1

- Atualize o Bot Completo e recarregue a pÃƒÆ’Ã‚Â¡gina. Para registrar uma partida manual, aplique **Aprendizado de Dungeon** antes de entrar. Os mÃƒÆ’Ã‚Â³dulos automÃƒÆ’Ã‚Â¡ticos ficam desligados. Baixe o JSON na mesma aba antes de fechÃƒÆ’Ã‚Â¡-la. A Tumba ainda nÃƒÆ’Ã‚Â£o tem rota automÃƒÆ’Ã‚Â¡tica.
- Em Upar, selecionar Manual salva a escolha imediatamente e interrompe novos gastos automÃƒÆ’Ã‚Â¡ticos com atributos, habilidades e maestrias. Play e F8 verificam mudanÃƒÆ’Ã‚Â§as no plano. As compras jÃƒÆ’Ã‚Â¡ enviadas ao jogo nÃƒÆ’Ã‚Â£o sÃƒÆ’Ã‚Â£o revertidas. Os padrÃƒÆ’Ã‚Âµes, builds e tiers da 3.11.0 permanecem disponÃƒÆ’Ã‚Â­veis.
- Dungeon 1.2.1 reaplica as setas apÃƒÆ’Ã‚Â³s 1,2 s de imobilidade longe do alvo. Recalcular a rota nÃƒÆ’Ã‚Â£o reinicia o contador do botÃƒÆ’Ã‚Â£o Destravar, acionado apÃƒÆ’Ã‚Â³s 9 s sem avanÃƒÆ’Ã‚Â§ar e com pelo menos 30 s entre cliques.

## 3.11.0

- Atualize o Completo e recarregue a aba. Corrigido o loop que abria e fechava Menu ao preparar a Build: a sequÃƒÆ’Ã‚Âªncia Menu ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Habilidades agora espera a interface, nÃƒÆ’Ã‚Â£o clica para fechar um Menu jÃƒÆ’Ã‚Â¡ aberto e escolhe o botÃƒÆ’Ã‚Â£o Habilidades visÃƒÆ’Ã‚Â­vel dentro dele.
- `/follow` prioriza o botÃƒÆ’Ã‚Â£o nativo **Seguir lÃƒÆ’Ã‚Â­der** para ir ao campo dele, com fallback para a navegaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o por mapa. No campo, procura spot livre e, se nÃƒÆ’Ã‚Â£o houver, usa o menos disputado em vez de esperar indefinidamente.
- Se o lÃƒÆ’Ã‚Â­der estiver em outro servidor e a troca estiver permitida em Upar, o bot usa o seletor e a confirmaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de servidor. Se a party se desfizer, mantÃƒÆ’Ã‚Â©m a transferÃƒÆ’Ã‚Âªncia pendente por cinco minutos e sÃƒÆ’Ã‚Â³ aceita convite identificado do mesmo lÃƒÆ’Ã‚Â­der.
- Avisos de essÃƒÆ’Ã‚Âªncia no ntfy agora reconhecem como um ÃƒÆ’Ã‚Âºnico drop as mensagens **VocÃƒÆ’Ã‚Âª ganhouÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ no sorteio** e **RodadaÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦: seu personagem ganhouÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦**. A deduplicaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o usa minuto, nome e quantidade; outros drops e outros jogadores nÃƒÆ’Ã‚Â£o sÃƒÆ’Ã‚Â£o afetados.
- Upar 0.23.0. Sem alteraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de planos de Build, gastos de pontos ou ouro. Passaram 132 testes JavaScript, 9 testes Python e todos os scripts adicionais. A rodada real no Chrome confirmou uma ÃƒÆ’Ã‚Âºnica sequÃƒÆ’Ã‚Âªncia Menu ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Habilidades ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Build 1, sem loop. NÃƒÆ’Ã‚Â£o havia party/lÃƒÆ’Ã‚Â­der na conta: os fluxos de Follow foram validados em simulaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o.

## 3.10.2

- Atualize o Completo e recarregue a aba. Com comandos ntfy ativos, envie `/follow` para priorizar o campo do lÃƒÆ’Ã‚Â­der no modo Upar. Todas as respostas de Follow trazem **Seguir**, **Status** e **Parar de seguir**.
- Adicionados `/follow status` e `/follow off`. Follow inicia desativado, mantÃƒÆ’Ã‚Â©m spot independente, respeita servidor e acesso ao campo e suspende as mudanÃƒÆ’Ã‚Â§as automÃƒÆ’Ã‚Â¡ticas de grupo. Sem alteraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de builds ou compra de pontos. Motor Upar 0.22.2.
- Testes locais de comandos e botÃƒÆ’Ã‚Âµes sem publicar no ntfy.

## 3.10.1

- Atualize o Completo e recarregue a aba. O Upar 0.22.1 compara duas amostras de 45 s de XP do Sistema quando a maioria entre os dois campos estÃƒÆ’Ã‚Â¡ no anterior, com pelo menos dois colegas confirmados lÃƒÆ’Ã‚Â¡. Pode retornar se a vantagem medida passar de 15% ou testar o anterior se nÃƒÆ’Ã‚Â£o houver histÃƒÆ’Ã‚Â³rico e a projeÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o indicar pelo menos 25% de vantagem.
- RevisÃƒÆ’Ã‚Â£o de presenÃƒÆ’Ã‚Â§a e proteÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o contra trocas repetidas. Sem mudanÃƒÆ’Ã‚Â§a nos presets ou nos gastos de pontos. Testes simulam vantagem, desvantagem e migraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o dos colegas.

## 3.10.0

- Bot Completo 3.10.0 e mÃƒÆ’Ã‚Â³dulo Upar 0.22.0. Atualize o Completo e recarregue o jogo. Em Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Upar ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Grupo e combate em campo, revise os novos padrÃƒÆ’Ã‚Âµes antes de ligar. NÃƒÆ’Ã‚Â£o ative o Upar avulso junto com o Completo.
- GestÃƒÆ’Ã‚Â£o de grupo, convites locais, chat de grupo, comparaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e troca entre servidores ficam ligados no Upar. AnÃƒÆ’Ã‚Âºncio opcional de lÃƒÆ’Ã‚Â­der desligado. O algoritmo considera a presenÃƒÆ’Ã‚Â§a no campo, bÃƒÆ’Ã‚Â´nus de grupo, anÃƒÆ’Ã‚Âºncios e evoluÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o do XP no Sistema.
- ProgressÃƒÆ’Ã‚Â£o por chefe registrado e destino liberado, ajuda breve com puniÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e limite de repetiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o dos avisos. Sem alteraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de gastos de builds ou atributos.
- Modo Combate automÃƒÆ’Ã‚Â¡tico ligado por padrÃƒÆ’Ã‚Â£o no campo a partir do nÃƒÆ’Ã‚Â­vel 50, sujeito ao mÃƒÆ’Ã‚Â­nimo do jogo. HÃƒÆ’Ã‚Â¡ risco de PvP. Duas quedas em cinco minutos suspendem por 30 minutos quando o jogo permite. Desmarcar o controle deixa o PvP atual sob responsabilidade do jogador.
- ValidaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o local em interface simulada com `node test-grupo.js`. Sem rodada real no personagem.

## 3.9.0

- PreparaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o pela aba Builds para as seis classes nos tiers 1 a 3, com pausa, inÃƒÆ’Ã‚Â­cio sem cÃƒÆ’Ã‚Â³pia, registro de compras, interrupÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e retorno ÃƒÆ’Ã‚Â  Build 1.
- Build 2 prioriza Joalheiro ou Pescador atÃƒÆ’Ã‚Â© o nÃƒÆ’Ã‚Â­vel 51. ÃƒÆ’Ã¢â‚¬Â° possÃƒÆ’Ã‚Â­vel comprar sÃƒÆ’Ã‚Â³ a profissÃƒÆ’Ã‚Â£o. O perfil antigo de DG no Upar migra para Manual.
- ComparaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de Arcanista com ranks de ataques e crÃƒÆ’Ã‚Â­tico e revisÃƒÆ’Ã‚Â£o dos ÃƒÆ’Ã‚Â­ndices de alvo ÃƒÆ’Ã‚Âºnico em [Builds](BUILDS.md).
- PreparaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o validada em interface simulada. Falta validaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o no jogo real.

## 3.8.0

- Nova aba **Builds** com 54 planos de evoluÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o, cobrindo seis classes, trÃƒÆ’Ã‚Âªs tiers e trÃƒÆ’Ã‚Âªs builds. Barra de World Boss baseada nas compras da Build 1.
- Upar pode investir em habilidades e maestrias da Build 2 de DG e Forja ou da Build 3 VIP de PvP quando o perfil correspondente estiver selecionado. Essas duas opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes nÃƒÆ’Ã‚Â£o alteram atributos. Maestrias usam ouro.
- Removidas as opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes Original e Simular. Ambas migram para Manual. Para ativar compras, escolha a build e o plano em Modo ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Upar, aplique e recarregue.
- Ajustada a abertura de Habilidades para o botÃƒÆ’Ã‚Â£o atual do jogo. Corrigida a seleÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de pontos quando a build muda.
- IncluÃƒÆ’Ã‚Â­dos [critÃƒÆ’Ã‚Â©rios de otimizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o e testes controlados](BUILDS.md). A barra continua manual. NÃƒÆ’Ã‚Â£o houve mediÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o em partidas reais.

## DocumentaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o Ãƒâ€šÃ‚Â· 18/12/2026

- Explicadas as cinco opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes de distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de pontos de Upar, incluindo o comportamento de Original e Simular no Tier 3.
- Corrigida a indicaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o antiga de que toda distribuiÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o era manual.
- Criado este histÃƒÆ’Ã‚Â³rico com as versÃƒÆ’Ã‚Âµes recentes. As prÃƒÆ’Ã‚Â³ximas mudanÃƒÆ’Ã‚Â§as devem atualizar este arquivo no mesmo commit.

## [3.7.1.1](https://github.com/cmestres/arc-bots/commit/0dea53719bc02adfcd1c9b4a304c9a08ca64153f)

- Novo modo **SobrevivÃƒÆ’Ã‚Âªncia** para usar apenas poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes, sem trocar a build. Ative **Tomar poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes** em FunÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes e configure os limites em Ajustes.
- VerificaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o de poÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes a cada 50 ms e de habilidades e reforÃƒÆ’Ã‚Â§os em Upar a cada 100 ms. Recargas e limitaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes do navegador continuam valendo.

## [3.7.1](https://github.com/cmestres/arc-bots/commit/35c1b4619c836693deca3da58d8de870b1dffa3c)

- O bot ligado tenta fechar o Cupom RelÃƒÆ’Ã‚Â¢mpago pelo X em todos os modos, inclusive em quadros internos acessÃƒÆ’Ã‚Â­veis. NÃƒÆ’Ã‚Â£o depende do botÃƒÆ’Ã‚Â£o Resgatar. Com o bot desligado, a janela fica aberta.

## [3.7.0](https://github.com/cmestres/arc-bots/commit/5ec28b0603ea584b5bfa8b8d08197f53fd80616b)

- Adicionados 18 planos para seis classes nos Tiers 1 a 3, com Ritmo de CaÃƒÆ’Ã‚Â§a 5 e Fluxo Arcano 2.
- Novo seletor **Pontos Ãƒâ€šÃ‚Â· Build 1** em Upar. A opÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o Original continua limitada aos Tiers 1 e 2. Para usar o novo plano, selecione Farm ou SÃƒÆ’Ã‚Â³ habilidades e maestrias. Simular permite conferir a prÃƒÆ’Ã‚Â³xima compra.
- Farm distribui INT e depois VIT. Atributos sÃƒÆ’Ã‚Â£o compartilhados entre builds. Maestrias gastam ouro.

## [3.6.15](https://github.com/cmestres/arc-bots/commit/e2b8b1623c391658d7696a718a71c20d91bdfe44)

- A busca visual de jazidas deixou de pausar apenas por ultrapassar o limite de coordenadas do salÃƒÆ’Ã‚Â£o inicial.

## [3.6.14](https://github.com/cmestres/arc-bots/commit/f74a630af70af250f26d06df40fd2b7153c6c74b)

- MineraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o com deslocamentos de atÃƒÆ’Ã‚Â© 20, 25 e 30 casas e leitura visual em movimento. O bot interrompe a exploraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o se o personagem ficar imÃƒÆ’Ã‚Â³vel apÃƒÆ’Ã‚Â³s cinco tentativas.
