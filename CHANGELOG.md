# HistÃ³rico de mudanÃ§as do ARC Bot Completo

[Guia do modo Upar](README.md#pontos-no-modo-upar)

## vtbox.js 3.43.151

- **Builds â†’ â€œUsar esta build agoraâ€: clique no item Habilidades do Menu:** alÃ©m de fechar painÃ©is da cidade que cobrem o botÃ£o Menu, o bot espera a animaÃ§Ã£o do Menu terminar antes do clique fÃ­sico em **Habilidades**; antes o clique caÃ­a no meio da animaÃ§Ã£o e a preparaÃ§Ã£o falhava com â€œNÃ£o encontrei Habilidades ou o slot da buildâ€. Continua funcionando com o bot pausado.
- **Compra automÃ¡tica de poÃ§Ãµes no Magnus (VIP):** usa primeiro o atalho **V** (lista de NPCs VIP), que abre o Magnus direto do mapa de caÃ§a; se o V falhar, vai Ã  PraÃ§a e fala com o Magnus por Menu â†’ ServiÃ§os. Assim o bot nÃ£o fica mais preso em â€œnÃ£o achei o Magnus em ServiÃ§osâ€ no mapa de caÃ§a e nÃ£o sai/volta da PraÃ§a em loop. Na Enseada da Pescaria a manutenÃ§Ã£o continua sendo pulada.
- **Upar â€” chefe de progressÃ£o com PT fixa/nÃ­vel acima da faixa:** o bot sÃ³ tentava o chefe quando `nv === nÃ­vel mÃ¡ximo do mapa` e `arc_drop_cfg.bossGate === true`; com PT fixa (ou nÃ­vel jÃ¡ acima da faixa) ficava farmando o mesmo mapa sem tentar o chefe. Agora tenta quando `nv >= nÃ­vel mÃ¡ximo`, hÃ¡ prÃ³ximo mapa e o chefe ainda nÃ£o foi feito (`bossGate` sÃ³ bloqueia se explicitamente `false`).
- **Builds — abas/linhas abaixo da dobra:** a aba Arcanista e linhas da árvore podiam ficar fora da janela; o clique físico caía fora e a preparação parava em “Não consegui abrir a aba Arcanista”. Agora o bot rola o elemento para dentro da tela antes do clique físico em abas e compras.
- **Caixa de Boss no mapa (baú):** a busca de `.cr-boss-box` agora olha também os iframes do jogo e não exige o centro dentro da janela; antes o baú ficava 60 s na arena até o timeout e o bot saía sem clicar.
- **Monitor de FPS acidental:** o botÃ£o â€œAnÃ¡liseâ€ do monitor de FPS ficava no canto superior direito e cliques fÃ­sicos do bot podiam abrir o painel â€œMonitor de FPSâ€, que cobre botÃµes importantes. O botÃ£o fica sem clique e o painel `.pfm-raiz` Ã© fechado automaticamente em Upar/Chefes se abrir.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.151) em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§a em builds, pontos, ouro, barra ou tiers.

## vtbox.js 3.43.148

- **Builds â†’ â€œUsar esta build agoraâ€ com painel da cidade aberto:** se ClÃ£/loja/estÃ¡bulo (`.up-city-close`) cobria o botÃ£o Menu, o clique fÃ­sico acertava o painel e a preparaÃ§Ã£o falhava com â€œNÃ£o encontrei Habilidades ou o slot da buildâ€. Agora o bot fecha esses painÃ©is antes de abrir o Menu e espera o botÃ£o **Habilidades** aparecer de verdade; a troca de build e a distribuiÃ§Ã£o de pontos seguem normalmente mesmo com o bot pausado.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.148) em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§a em builds, pontos, ouro, barra ou tiers.

## vtbox.js 3.43.147

- **Build 2 (DG/Pescaria/Ouro) â€” prioridade do T2 em diante:** agora sobe **Joalheiro primeiro**, com a Ã¡rvore completa (**50 pts / 13.500 de ouro**: MÃ£os de Ourives, Olho ClÃ­nico, Pechincha, Obra-Prima, MÃ£o de Aldric e Afinidade Natural), depois **Pescador** para ouro (**25 pts / 7.000 de ouro**), depois **Delver + Arcanista**. Antes o Pescador vinha antes do Joalheiro no T2+. O **T1 continua sem Joalheiro** (Pescador â†’ Delver â†’ Arcanista). Sem mudanÃ§a de atributos, ouro de outras compras, barra ou tiers.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.147) em `chrome://extensions` e dÃª F5 no jogo.

## vtbox.js 3.43.145

- **Pescaria â€” manutenÃ§Ã£o (Magnus/poÃ§Ãµes) nÃ£o interrompe mais a Enseada:** depois de fisgar e recolher o peixe, o bot abria ServiÃ§os para repor poÃ§Ãµes; na Enseada o menu nÃ£o tem o Magnus, a compra falhava (â€œnÃ£o achei o Magnus em ServiÃ§osâ€) e o personagem saÃ­a/voltava ao pesqueiro, parecendo ficar se mexendo. Agora compras/ovos/vendas sÃ£o pulados enquanto estiver na Enseada dos Pescadores; a pescaria segue recastando no ponto.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.145) em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.144

- **Builds â†’ â€œConferir / ajustar barra agoraâ€ sempre ajusta:** antes o botÃ£o respeitava a caixa â€œAjustar a barra automaticamente pelo botâ€; com ela desmarcada, sÃ³ mostrava â€œBarra fora do presetâ€ e nÃ£o reorganizava. Agora o botÃ£o sempre aplica a ordem recomendada (a caixa continua valendo para o ajuste automÃ¡tico ao ligar o bot). Na VM01 a barra do Ceifador foi reorganizada para as 8 habilidades do preset Farm.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.144) em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.143

- **Modal de cookies (`#arcConsent`) aceito automaticamente:** quando o jogo exibe â€œUsamos cookies...â€ (ex.: perfil novo, dados limpos ou troca de conta), o bot clica em **Aceitar**, grava `localStorage.arc_consent` e continua vigiando o modal a cada 1,5 s; ele nÃ£o cobre mais o canto inferior esquerdo do jogo nem bloqueia cliques. Na VM01 o modal jÃ¡ foi aceito e o consentimento ficou salvo no perfil.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.143) em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.142

- **ProteÃ§Ã£o contra o Discord do jogo:** com o bot ligado, cliques no botÃ£o flutuante/menu **Discord** do jogo (ou links `discord.gg`/`discord.com` e `window.open` para o Discord) sÃ£o bloqueados. Antes, um clique fÃ­sico no inÃ­cio da rotina podia abrir o convite do Discord em outra aba, deixando a aba do jogo oculta e parando os cliques/teclas do bot. Ctrl+clique continua abrindo o Discord manualmente.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.142) em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.141

- **Cliques fÃ­sicos com barra de endereÃ§o selecionada / foco fora da pÃ¡gina:** o AHK podia recusar o comando (HTTP 400) porque o tÃ­tulo da janela do Chrome nÃ£o casava com `document.title` ou porque a pÃ¡gina estava sem foco (omnibox/outra janela). Agora a ponte tenta uma vez com o nome do navegador (â€œGoogle Chromeâ€/â€œMicrosoft Edgeâ€/â€œOperaâ€/â€œMozilla Firefoxâ€) quando o AHK recusa, e aceita aba visÃ­vel mesmo sem `document.hasFocus()`; o AHK ativa a janela e o clique devolve o foco ao jogo. Isso tambÃ©m destrava o bot quando a barra de endereÃ§o Ã© selecionada.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.141) em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.140

- **MineraÃ§Ã£o/Pepitas â€” busca do menu rolada:** quando o `#rtpMenu` abre rolado (`scrollTop > 0`), o campo de busca ficava acima da tela e o clique fÃ­sico nÃ£o focava a busca; o bot ficava em â€œSem resposta em Menu â†’ ProfissÃµes (filtrando ProfissÃµes na busca do menu)â€. Agora o bot volta o menu ao topo/rola atÃ© a busca antes de clicar e digitar â€œProfâ€.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.140) em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.139

- **MineraÃ§Ã£o/Pepitas â€” XP oculto com espaÃ§os entre os spans:** o `.xp-t` escondido guarda â€œ60 / 300 XPâ€ e â€œ20%â€ em spans colados (`60 / 300 XP20%`), o que impedia a regex de XP de casar. Agora o texto oculto Ã© lido com espaÃ§o entre os spans (`60 / 300 XP 20%`) e a ficha volta a validar Nv, XP, durabilidade e meta.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.139) em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.138

- **MineraÃ§Ã£o/Pepitas â€” leitura do XP no ARC 5.6:** o jogo esconde a linha de XP da profissÃ£o em `.xp-t` (`display:none`), entÃ£o `innerText` nÃ£o trazia â€œ60 / 300 XPâ€ e o bot pausava em â€œSem resposta em conferindo nÃ­vel da MineraÃ§Ã£o, ferramenta e XPâ€. Agora a ficha inclui o XP oculto ao lado do cabeÃ§alho de MineraÃ§Ã£o; vale para MineraÃ§Ã£o, Chefes + MineraÃ§Ã£o, Pepita e DiÃ¡rias.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.138) em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.137

- **DiÃ¡rias â€” saÃ­da da Dungeon:** no ARC 5.6 o botÃ£o **Sair da fornalha** abre a janela `#dgSairBox` (Ficar/Sair), que o motor de Dungeon nÃ£o reconhecia; por isso a rotina ficava parada em â€œDiÃ¡rias Â· indo para a PraÃ§aâ€ quando precisava sair da Dungeon. Agora o bot confirma em `.dgs-sim` (e tambÃ©m aceita `#cfmBox`), e nas DiÃ¡rias clica em sair da Dungeon antes de tentar viajar para a PraÃ§a. Os cliques em janelas fixas (como `#cfmBox`) passaram a usar `getClientRects`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.137) em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.136

- **DiÃ¡rias â€” fase Dungeon corrigida:** o motor de Dungeon nÃ£o iniciava o ciclo quando o modo era DiÃ¡rias (ele sÃ³ ligava em Dungeon e Chefes + Dungeon), entÃ£o o bot ficava parado na PraÃ§a em â€œDiÃ¡rias Â· Dungeonâ€. Agora o ciclo do motor de Dungeon tambÃ©m roda nas DiÃ¡rias, entra na dungeon selecionada e, ao terminar, segue para as pepitas.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.136) em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.135

- **Novo modo DiÃ¡rias:** em **Modo â†’ FunÃ§Ã£o â†’ DiÃ¡rias**, o bot vai para a PraÃ§a, pesca atÃ© esgotar as minhocas (se houver botÃ£o de compra de vara e faltar vara, compra), entra na Dungeon selecionada no seletor e, ao terminar, minera pepitas atÃ© o limite diÃ¡rio (10). Ao concluir a Ãºltima etapa, pausa o bot e envia o ntfy **â€œARC: rotina diÃ¡ria encerradaâ€**.
- A fase da rotina (pesca â†’ dungeon â†’ pepitas) fica salva por dia de BrasÃ­lia (`vtDiariasDiaV1`), sobrevive a F5 e reinicia Ã  meia-noite; ligar o bot de novo depois de encerrada reinicia a rotina do dia. Builds seguem as configuraÃ§Ãµes de Pescaria, Dungeon e MineraÃ§Ã£o/pepitas.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.135) em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.134

- **Janela do Morvo (Montarias/Skins) fechada automaticamente:** o painel `#panelSkins` aberto no modal da cidade (Morvo, o Mascarado, aba Montarias) ficava sobre o campo e prendia os cliques. Agora `fecharPopups` clica no `.up-city-close` do slot `panelSkins` e registra â€œFechei o Morvo (montaria/skins)â€.
- **Aviso de montaria:** o diÃ¡logo â€œEscolha a sua montariaâ€ / â€œVocÃª precisa ter uma montariaâ€ Ã© cancelado em **Agora nÃ£o** para nÃ£o abrir o Morvo no meio do farm.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.134) em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.133

- **Janela SobrevivÃªncia fechada automaticamente:** o painel `#sobWin` da SobrevivÃªncia (Rhea) podia ficar aberto sobre o campo e prender os cliques do bot. Agora `fecharPopups` clica em `.sob-x` e registra â€œFechei a janela SobrevivÃªnciaâ€. Vale para Upar, Chefes e demais modos; em SobrevivÃªncia a janela do evento tambÃ©m pode ser fechada sem sair da partida.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.133) em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.132

- **EvoluÃ§Ã£o de Tier mais confiÃ¡vel:** se o clique fÃ­sico em **Menu â†’ EvoluÃ§Ã£o** nÃ£o abrir a janela (foco/modal/anim aÃ§Ã£o), o bot agora usa tambÃ©m `ARC_EVO.abrir()` do jogo e aguarda o botÃ£o `.rev-btn`; depois confere os requisitos e clica em **Evoluir** como antes. No host/VM03 a evoluÃ§Ã£o T1 â†’ T2 jÃ¡ foi confirmada; nos personagens em que o bot estava desligado (ex.: VM02 com requisitos completos) basta religar.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.132) em `chrome://extensions`, dÃª F5 no jogo e ligue o bot. Sem mudanÃ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.131

- **CaÃ§ada ARC 5.6 presa no mesmo mapa:** cada mapa/nÃ­vel da CaÃ§ada (Normal, Veterano, Eliteâ€¦) conclui ao atingir o meta de ondas (`ARC_CACA_NV.meta()`, 30 por padrÃ£o) e libera o prÃ³ximo. O bot sÃ³ trocava com `>30` ondas, repetia a mesma dificuldade ao clicar em â€œCaÃ§ada novamenteâ€, nÃ£o recarregava os nÃ­veis e marcava `semSubir` para sempre quando o prÃ³ximo ainda nÃ£o aparecia â€” por isso ficava preso (ex.: Elite com 114 ondas) e os personagens nÃ£o completavam **Mapas da CaÃ§ada 3/3** para evoluir ao Tier 2. Agora ele confirma o meta, para a CaÃ§ada, recarrega `ARC_CACA_NV`, volta ao mapa-mÃºndi para escolher o prÃ³ximo nÃ­vel aberto, registra cada mapa no `huntMapRecord` (contando para a evoluÃ§Ã£o) e tenta o prÃ³ximo em 1 min se ainda nÃ£o abriu.
- **CaÃ§ada na janela flutuante:** o bot tambÃ©m encontra o botÃ£o **Parar caÃ§ada** em `#huntSolto` quando o painel principal estÃ¡ oculto/recolhido, e confirma eventual diÃ¡logo de parada.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.131) em `chrome://extensions` e dÃª F5 no jogo; ligue o bot em **Modo â†’ Upar/Chefes + Upar**. Sem mudanÃ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.130

- **Grupo Fixo x troca de servidor:** ao marcar **Grupo Fixo**, a opÃ§Ã£o **Comparar servidores e trocar se compensar** fica cinza e bloqueada no painel, pois Grupo Fixo nunca troca de servidor. Ao desmarcar o Grupo Fixo, a opÃ§Ã£o volta ao estado normal. O valor salvo Ã© preservado para quando o modo comum for reativado; no Grupo Fixo o bot jÃ¡ ignora a troca.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.130) em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.129

- **Teto diÃ¡rio de Presa fechado automaticamente:** o aviso `#presaCapBox` (â€œEntendiâ€) da CaÃ§ada nÃ£o fica mais cobrindo a tela e travando cliques; o bot clica em `#presaCapOk` e registra no log.
- **Avisos de atualizaÃ§Ã£o do servidor fechados automaticamente:** os modais `.arcUpdAvBox` do ARC 5.6 (contagem â€œAtualizaÃ§Ã£o em 10 minutosâ€, â€œAtualizando agoraâ€ com **Agora nÃ£o** / **Entrar mesmo assim**) sÃ£o dispensados para nÃ£o bloquearem a lista de chefes, o campo ou o grupo.
- **Chefes globais validados no host:** com o bot ligado, foco na aba do jogo e esses modais fora do caminho, o modo **Chefes globais** abriu **Combate ao Chefe**, entrou no chefe vivo (Ignotoh) e lutou normalmente. Se o bot estiver parado/minimizado ou a confirmaÃ§Ã£o de Build estiver presa por um modal, ele nÃ£o abre a lista; agora o modal Ã© fechado antes.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.129) em `chrome://extensions` e dÃª F5 no jogo (ou recarregue as VMs). Sem mudanÃ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.128

- **Grupo Fixo remodelado (Modo â†’ Upar / Chefes + Upar):** a opÃ§Ã£o **Grupo Fixo** agora tem uma lista editÃ¡vel de jogadores (separados por vÃ­rgula, padrÃ£o Caio, VIRUS, 3nvull, Unm4ker). Quem estÃ¡ na lista fica sempre no mesmo grupo e servidor: o bot nÃ£o troca de servidor, nÃ£o expulsa nenhum nome da lista, corrige lÃ­der fora da lista e forma/convida o grupo aos poucos para a lista convergir.
- **Mapa comum pelo mais fraco:** todos farmam no mesmo mapa atÃ© o integrante mais fraco da lista ter nÃ­vel para o prÃ³ximo. Se ele ganhar o nÃ­vel mas nÃ£o migrar em 15 min, o grupo inteiro permanece no mapa inferior em vez de dividir. O lÃ­der tambÃ©m aguarda o mais fraco migrar antes de puxar os demais.
- **LÃ­der, anÃºncio e convites:** o lÃ­der (sempre um nome da lista) anuncia o mapa em que o grupo estÃ¡ a cada 10â€“25 min aleatÃ³rios (antes era o mapa futuro a cada 10 min fixos), aceita pedidos compatÃ­veis e convida sempre jogadores do mesmo mapa, inclusive com o grupo jÃ¡ formado pelo novo botÃ£o **Gerenciar grupo** do ARC 5.6. Integrantes fora da lista sÃ£o removidos apÃ³s 15 min contÃ­nuos offline ou em outro servidor (o prazo Ã© preservado ao recarregar); jogadores online em outro mapa nÃ£o sÃ£o removidos.
- **Grupo comum (sem Grupo Fixo):** procura primeiro o anÃºncio com o maior nÃºmero de jogadores, inclusive em outro servidor; revisa a procura a cada 20 min; prioriza farmar no mapa onde estÃ¡ a maior parte do grupo (mapa manual/fixo continua mandando); aceita pedidos por compatibilidade de nÃ­vel; usa o limite real de vagas da party. Corrigido o layout do ARC 5.6: anÃºncios de mapa vÃªm sem o prefixo â€œCaÃ§ada:â€, o anÃºncio fixo usa `ARC_MAPAS_ABERTOS`/chave `map:portalXX`, e o painel compacto Ã© aberto antes de gerenciar/expulsar/sair.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.128) em `chrome://extensions` e recarregue a aba do jogo; no painel **Modo â†’ Upar**, confira os nomes em **Grupo Fixo**. Sem mudanÃ§as em builds, pontos, ouro, AHK ou OCR.

## vtbox.js 3.43.127

- **Caixa de Boss do chefe de mapa (ARC 5.6) nÃ£o ficava mais para trÃ¡s:** ao derrotar o chefe de mapa, o jogo abre a arena com a caixa `.cr-boss-box` (â€œclique p/ pegar!â€) e o botÃ£o â€œVoltar ao mapaâ€; o bot antigo sÃ³ caminhava atÃ© o ponto do chefe e saÃ­a sem clicar na caixa, atrasando a volta ao farm. Agora o laÃ§o do Chefes clica na caixa (repetindo atÃ© confirmar) e depois em `#btnMbLootBack` para voltar; o Upar aguarda enquanto a caixa estiver aberta.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.127) em `chrome://extensions` (ou copie para `C:\BOT\arc-hardening` e recarregue a extensÃ£o/aba); o AHK Ã© o mesmo da 3.44.3 e o OCR Ã© o mesmo. Sem mudanÃ§as em builds, pontos ou ouro.
## vtbox.js 3.43.126

- **Habilidades: pontos nÃ£o ficam mais parados em 50+ nas Maestrias:** as Ãºltimas abas de Maestria (Arcanista/Gladiador) ficavam abaixo da dobra da lista lateral; o clique fÃ­sico nÃ£o trocava a aba e o bot parava de comprar logo apÃ³s o **Mestre do Up**, reservando todos os pontos seguintes. Agora `abrirAba` rola a aba atÃ© a Ã¡rea visÃ­vel, relÃª o DOM depois do clique (o jogo recria os botÃµes a cada troca) e confere se ela ficou ativa antes de desistir; o plano volta a comprar Mente Afiada, Fluxo Arcano, Poder Arcano, Tempestade Arcana, Barreira Arcana e as skills seguintes conforme o nÃ­vel e o ouro.
- **Modal â€œPausar caÃ§ada e enfrentar?â€ no Upar:** com a CaÃ§ada automÃ¡tica ligada, o jogo abre essa confirmaÃ§Ã£o ao entrar no chefe de mapa. SÃ³ o laÃ§o global do Chefes confirmava, entÃ£o Upar/Chefes + Upar podiam ficar presos no modal atÃ© clicar na mÃ£o. Agora o `tick` do Upar tambÃ©m confirma `#cfmYes` e registra â€œentrando (pausei a CaÃ§ada)â€.
- **Menu de FunÃ§Ãµes obstruÃ­do (Monitor de FPS / busca):** o overlay Monitor de FPS por cima do botÃ£o Habilidades interceptava o clique fÃ­sico e travava a confirmaÃ§Ã£o da Build 1 (todos os pontos ficavam parados); agora o bot desliga o `pointer-events` do elemento que cobre o botÃ£o por instantes antes do clique. TambÃ©m limpa texto esquecido na busca do Menu de FunÃ§Ãµes (â€œNada encontradoâ€) que escondia os botÃµes.
- **Idioma do jogo:** se o jogo abrir em outro idioma (ex.: tela de servidor em inglÃªs), o bot forÃ§a `arc_lang_jogo=pt` e recarrega uma vez; senÃ£o â€œNvâ€, â€œPts. rest.â€ e mapas nÃ£o sÃ£o lidos.
- **PoÃ§Ã£o de HP/Mana/ResistÃªncia mais eficaz:** em vez de clicar no botÃ£o da barra (que em chefe/dungeon manual falhava ou atrasava), o bot dispara a tecla fÃ­sica mostrada no slot (`.rcb-k`, ex.: 1/2/3), mantendo o clique como reserva. Em chefe/dungeon a poÃ§Ã£o Ã© manual; com `Comprar poÃ§Ãµes no Magnus` desligado o estoque acaba.
- **DiagnÃ³stico:** o log recente tambÃ©m Ã© espelhado em `localStorage.vtUltLogs` e a versÃ£o carregada em `vtVersaoLive`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.126) em `chrome://extensions` (ou copie para `C:\BOT\arc-hardening` e reinicie o Chrome/recarregue a aba; extensÃ£o sem compactaÃ§Ã£o fica em cache atÃ© recarregar/religar); o AHK Ã© o mesmo da 3.44.3 e o OCR Ã© o mesmo. Sem mudanÃ§as em builds, pontos ou ouro.
## vtbox.js 3.43.118

- **Tumba: bot vai Ã  cÃ¢mara do chefe mesmo antes de ele nascer:** depois de coletar tudo (79%: Moedas 8/8, BaÃºs 9/10, SequÃªncia âœ“, sem â€œFaltaâ€), o chefe Sekhar ainda nÃ£o estÃ¡ em `_inim` porque sÃ³ nasce ao entrar na cÃ¢mara; o planejador ficava em **â€œsem alvo alcanÃ§Ã¡velâ€** e pausava por 90 s sem ir enfrentÃ¡-lo. Agora, sem outros objetivos (e sem objetivos em pausa curta), o bot caminha atÃ© `chefePos`; ao entrar na cÃ¢mara o chefe aparece e o combate segue. O baÃº de vitÃ³ria `B7` continua bloqueado atÃ© `Chefe âœ“`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.118) em `chrome://extensions`; o AHK Ã© o mesmo da 3.44.3 e o OCR Ã© o mesmo. Sem mudanÃ§as em builds, pontos ou ouro.

## vtbox.js 3.43.117

- **Tumba: estÃ¡tua fora do trajeto volta para a placa:** quando uma partida anterior deixa uma estÃ¡tua no meio do caminho (ex.: `E1` em `893,2966` em vez de `1040,2960`), `segmentoPeso` nÃ£o achava o trecho gravado e o bot abandonava `W1` para sempre â€” a placa nÃ£o ativava, a porta `p2` ficava fechada e a partida terminava em **â€œsem alvo alcanÃ§Ã¡velâ€** com 29%. Agora `rotaPesoAjustada` entra no trecho mapeado mais prÃ³ximo por uma linha livre, continuando a rota original atÃ© a placa.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.117) em `chrome://extensions`; o AHK Ã© o mesmo da 3.44.3 e o OCR Ã© o mesmo. Sem mudanÃ§as em builds, pontos ou ouro.

## vtbox.js 3.43.116

- **Tumba: vasos canopo nÃ£o sÃ£o mais perseguidos antes da hora:** os vasos `Q6`â€“`Q9` aparecem na lista de quebrÃ¡veis do mapa, mas **nÃ£o** entram no contador **â€œFalta: N quebrÃ¡veisâ€** do HUD e ficam dentro da cÃ¢mara do chefe. O bot ia atÃ© lÃ¡ quebrÃ¡-los com a Build 1, iniciando o chefe cedo (Sekhar jÃ¡ em 46% de vida) e morrendo para mÃºmias/chefe antes de terminar. Agora sÃ³ quebrÃ¡veis que sÃ£o paredes (blocos que bloqueiam passagem, `Q1`â€“`Q5`) entram na fila enquanto houver parede pendente; os vasos sÃ³ viram alvo se o HUD ainda pedir quebrÃ¡veis sem paredes restantes.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.116) em `chrome://extensions`; o AHK Ã© o mesmo da 3.44.3 e o OCR Ã© o mesmo. Sem mudanÃ§as em builds, pontos ou ouro.

## vtbox.js 3.43.115

- **Entrar na Dungeon depois de um FIM:** quando a entrada falhava 4 vezes e o bot encerrava com â€œNÃ£o consegui entrar na dungeonâ€, religar o bot mantinha o contador de erros em 4 e a primeira falha nova encerrava na hora. Agora o contador zera ao pausar e ao terminar, recuperando as 4 tentativas de entrada.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.115) em `chrome://extensions`; o AHK Ã© o mesmo da 3.44.3 e o OCR Ã© o mesmo. Sem mudanÃ§as em builds, pontos ou ouro.

## vtbox.js 3.43.114

- **Tumba: quebrÃ¡veis nÃ£o sÃ£o mais abandonados antes da skill voltar (Build 1):** o bot trocava de posiÃ§Ã£o apÃ³s **7 s** sem dano, mas a Build 1 (Farm/Upar) tem skills com recarga de **~12â€“13 s**; paredes e selos ficavam com pouca vida (ex.: `Parede de Tijolo` 3/60, `Selo de AnÃºbis` 12/160) e saÃ­am da fila, terminando em **â€œDungeon sem rota por 90 sâ€**. Agora ele segura a posiÃ§Ã£o por **16 s** (e reinicia o relÃ³gio a cada dano) antes de reposicionar.
- **Apoios alternativos na Tumba:** a exclusÃ£o de posiÃ§Ãµes jÃ¡ usadas caiu de **20 px** para **12 px**; os apoios da `Q1` ficam num bloco de ~32 px e antes uma Ãºnica posiÃ§Ã£o eliminava todas as outras, causando â€œSem acesso para destruir Q1â€.
- **Retentativa de quebrÃ¡vel:** falha em uma parede agora espera **15 s** antes de voltar Ã  fila, com atÃ© **4 tentativas** antes de sair de vez (alavanca ou parede nova reinicia as tentativas). O resto da partida continua sem travar; sem nenhum alvo alcanÃ§Ã¡vel ainda pausa em 90 s.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.114) em `chrome://extensions`; o AHK Ã© o mesmo da 3.44.3 e o OCR Ã© o mesmo. Sem mudanÃ§as em builds, pontos ou ouro.

## vtbox.js 3.43.113

- **Grupo no HUD compacto novo (`pmq`):** no ARC 5.6 o `#rgpBox` fica `display:none` enquanto a aba lateral **Grupo** (`.pmq-vt2`, `html.pmq-g`) nÃ£o Ã© aberta; mesmo expandido, sozinho o botÃ£o **Achar grupo** Ã© `.rgp-a-achar` (nÃ£o `.rgp-bt-achar`, que sÃ³ aparece para o lÃ­der com grupo). `expandirPainelGrupo()` agora clica em `.pmq-vt2`/`.pmq-tab-g` quando `html.pmq` estÃ¡ sem `pmq-g`, depois expande pelo `.rgp-rec`/`.rgp-ico` se preciso, e sÃ³ entÃ£o abre **Achar grupo** ou **Criar Grupo**. Assim a busca de grupo, pedidos e convites de jogadores do mesmo mapa voltam a funcionar.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.113) em `chrome://extensions`; o AHK Ã© o mesmo da 3.44.3. Sem mudanÃ§as em builds, pontos ou ouro.

## vtbox.js 3.43.112

- **Grupo voltou a procurar e convidar no campo:** o painel de grupo do jogo nasce recolhido quando o herÃ³i estÃ¡ sozinho (`st.min=true`); nesse estado o botÃ£o **Achar grupo** Ã© `.rgp-a-achar` (nÃ£o `.rgp-bt-achar`, que sÃ³ aparece para o lÃ­der com grupo) e **Criar Grupo** fica oculto. O bot tentava clicar no botÃ£o errado/oculto e nunca abria a busca nem o convite. Agora `expandirPainelGrupo()` clica em `.rgp-rec`/`.rgp-ico` quando o painel estÃ¡ recolhido, depois abre `.rgp-a-achar` ou `.rgp-bt-achar` e sÃ³ entÃ£o pede grupo, aceita pedidos ou convida jogadores do mesmo mapa com `.rgp-a-criar`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.112) em `chrome://extensions`; o AHK Ã© o mesmo da 3.44.3. Sem mudanÃ§as em builds, pontos ou ouro.

## vtbox.js 3.43.111

- **Chefe preso nÃ£o prende mais o farm:** em Chefes + Upar, quando a lista de chefes estÃ¡ aberta e nenhum chefe pode ser enfrentado nos prÃ³ximos 10 s, o bot lÃª os contadores `data-ends`/`mm:ss` das linhas dos favoritos, fecha a janela, guarda um timer interno e volta a farmar. A lista sÃ³ Ã© reaberta perto da libertaÃ§Ã£o (cerca de 10 s antes) ou do prÃ³ximo nascimento; sem nenhum horÃ¡rio Ãºtil, confere de novo em ~30 s em vez de abrir a tela a cada 2 s. Ao entrar ou sair para a arena o timer Ã© zerado.
- **Anticheat â€” sem `real:0` no CAPTCHA:** iniciar o OCR automÃ¡tico deixa de usar `botao.click()` sintÃ©tico (`isTrusted=false`, que o `acoes_log.js` do jogo registrava como `real:0`); o observador expÃµe `arcCaptchaIniciarAuto` e o bot chama a funÃ§Ã£o direto. A resposta do CAPTCHA agora espera **0,7â€“2,3 s** apÃ³s o OCR e o clique no campo tem pausa aleatÃ³ria de 90â€“270 ms.
- **Cliques mais humanos:** a ponte AHK varia o ponto do clique dentro do botÃ£o (25%â€“75% do elemento, em vez do centro exato) e o `arc-cliques.ahk` usa pausa e duraÃ§Ã£o de clique aleatÃ³rias (4â€“18 ms antes, 45â€“115 ms pressionado, em vez de 4/8 ms fixos). **Recarregue/religue o `arc-cliques.ahk` para aplicar a mudanÃ§a do AHK.**
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.111) em `chrome://extensions` e reinicie o `arc-cliques.ahk`; o OCR Ã© o mesmo. Sem mudanÃ§as em builds, pontos ou ouro.

## vtbox.js 3.43.110

- **Chefe global preso entra sÃ³ nos Ãºltimos 10 s:** a arena nova aceita entrar antes pela lista, mas o bot clicava em **Entrar** assim que o chefe aparecia como **Preso** (Ã s vezes faltando 2 min). Agora `entradaDoChefeLiberada` consulta o contador `data-ends`/`mm:ss` da linha `.wb-row.preso` e sÃ³ entra quando faltam 10 s ou menos, evitando ficar preso na arena sem alvo.
- **Sem skills enquanto espera a libertaÃ§Ã£o:** com `#wbPreso` visÃ­vel ou nas classes `arc-preso`/`arc-cena`, o bot nÃ£o dispara habilidades nem religa o AutomÃ¡tico (Chefes e Upar); mostra **chefe preso: aguardando libertaÃ§Ã£o** atÃ© o contador zerar. Depois volta a atacar o chefe/lacaio normalmente.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.110) em `chrome://extensions`; o AHK Ã© o mesmo da 3.43.92. Sem mudanÃ§as em builds, pontos ou ouro.

## vtbox.js 3.43.109

- **ARC 5.6 â€” 14 mapas de caÃ§a novos:** a lista do Upar passou a usar as salas **portal71 a portal84** (Clareira do Alvorecer 1â€“30 Â· Mata dos Sussurros 31â€“50 Â· Catacumbas de Kazan 51â€“80 Â· SantuÃ¡rio das Trevas 81â€“100 Â· Picos Gelados 101â€“150 Â· Cidadela Sombria 151â€“200 Â· Salinas Malditas 201â€“250 Â· Geleira Eterna 251â€“300 Â· Forja do Abismo 301â€“350 Â· Trono do Caos 351â€“400 Â· Jardins Celestes 401â€“450 Â· Floresta de Cristal 451â€“500 Â· OssÃ¡rio dos TitÃ£s 501â€“550 Â· Fenda do Vazio 551â€“600). ConfiguraÃ§Ãµes salvas com mapa fixo antigo (`portal4`â€¦`portal99`) migram para a sala nova; `farmPocoesMapa` padrÃ£o vira `portal71` e spot salvo de mapa antigo Ã© descartado.
- **Arena nova de chefe global (worldboss.js):** o ataque agora Ã© por clique no chefe/lacaio (`#world .pz-boss`, `.pz-mob.wb-mob`). O bot clica no lacaio enquanto o chefe estÃ¡ imune e no chefe quando estÃ¡ livre, espera o estado **Preso** (`#wbPreso`/cena) e reconhece o nome pelo HUD novo `#wbHud .wb-hud-name`. Entrar antes pelo botÃ£o **Entrar** da lista (`wb-row.preso`) continua funcionando; a participaÃ§Ã£o na roleta Ã© mantida atacando ao longo da luta.
- **Novos avisos que cobriam o jogo:** o bot fecha o aviso de atualizaÃ§Ã£o `#patchOverlay` (**Entendi**, uma vez por versÃ£o), o aviso de aba descartada `#arcAbaDescartada` e o painel de perfil `#arcPerfil` antes de continuar.
- **CAPTCHA/desafio de entrada de chefe:** o observador conclui o desafio tambÃ©m em Chefes globais, Chefes + MineraÃ§Ã£o/Pescaria, Evento e Chefes de mapa sem exigir arena, e uma falha da ponte AHK passa a ser retentÃ¡vel em vez de encerrar a sessÃ£o. O desafio numÃ©rico **â€œConfirme que Ã© vocÃªâ€** do `desafio_chefe.js` usa o mesmo fluxo de OCR.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.109) em `chrome://extensions`; o AHK Ã© o mesmo da 3.43.92. Sem mudanÃ§as em builds, pontos ou ouro.

## vtbox.js 3.43.108

- **Agenda dinÃ¢mica de chefes em Chefes + Upar:** nova opÃ§Ã£o **Agenda dinÃ¢mica de chefes (sortear blocos de tempo)** em **Modo â†’ Chefes + Upar**. Informe o tempo total diÃ¡rio (1h a 15h, em mÃºltiplos de 30 min) e o bot sorteia blocos de 1h a 3h, separados por pausas de 30 min a 3h, somando exatamente o total. Fora dos blocos volta ao farm e nÃ£o abre a lista de chefes. O sorteio Ã© determinÃ­stico por dia e configuraÃ§Ã£o (sobrevive a F5), fica salvo em `chefesDinamico`, `chefesDinamicoMin` e `chefesDinamicoDistribuicao`, e aparece no painel como **Hoje: â€¦**.
- **DistribuiÃ§Ã£o padrÃ£o 70/30:** por padrÃ£o 70% do tempo fica entre 05:00 e 00:00 e 30% na madrugada (00:00â€“05:00). A subopÃ§Ã£o **NÃ£o realizar pela madrugada** concentra 100% entre 05:00 e 00:00; **Sortear aleatoriamente durante todo o dia** libera qualquer horÃ¡rio. Marcar uma deixa a outra cinza e desmarcada; com a agenda dinÃ¢mica ligada, as faixas manuais e o horÃ¡rio por nome do chefe ficam cinza e nÃ£o clicÃ¡veis (o sorteio dinÃ¢mico tem prioridade).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.108) em `chrome://extensions`; o AHK Ã© o mesmo da 3.43.92. Sem mudanÃ§as em builds, pontos ou ouro.

## vtbox.js 3.43.107

- **CAPTCHA automÃ¡tico volta a iniciar sozinho:** o botÃ£o **Iniciar automÃ¡tico** da aba CAPTCHA fica oculto (`display:none`) e o clique fÃ­sico do AHK nÃ£o encontrava retÃ¢ngulo nele; o monitoramento achava que tinha iniciado, mas a sessÃ£o continuava encerrada e o CAPTCHA pausava o bot para sempre. Agora o prÃ³prio DOM aciona o botÃ£o oculto ao ligar o bot ou a cada verificaÃ§Ã£o de OCR.
- **CAPTCHA preso hÃ¡ mais de 10 min recarrega a pÃ¡gina:** antes o bot ficava em â€œCAPTCHA na tela: aguardando vocÃªâ€ indefinidamente e o mecanismo de recarga era ignorado com CAPTCHA na tela. Agora, se o desafio continuar aberto por 10 min, a pÃ¡gina Ã© recarregada para o OCR automÃ¡tico tentar de novo (respeitando os limites de recarga existentes).
- **Chefes + Upar conclui o CAPTCHA sem exigir arena de chefe:** o observador passou a considerar o CAPTCHA resolvido tambÃ©m nesse modo quando ele aparece no campo, em vez de esperar uma entrada de arena que nÃ£o vai acontecer.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.107) em `chrome://extensions`; o AHK Ã© o mesmo da 3.43.92.

## vtbox.js 3.43.106

- **Clique no chÃ£o (Minas/PraÃ§a) com o painel aberto:** `cliqueMundo` e `cliquePonto` agora desligam `pointer-events` do painel do bot por 320 ms quando o ponto projetado cai debaixo dele, como jÃ¡ fazia nos cliques de botÃ£o. Antes o clique fÃ­sico acertava o painel em vez do canvas: o herÃ³i nÃ£o andava atÃ© a entrada da mina (â€œfalha de deslocamentoâ€), nÃ£o minerava o Ferro e o pepita ficava em 0 lotes/0 pepitas.
- **Clique atravessa o painel mesmo com filhos interativos:** `desligarPainel` desliga `pointer-events` da raiz e de todos os descendentes do painel por 320 ms (antes sÃ³ a raiz era desligada; filhos com `pointer-events:auto`, como o cabeÃ§alho do painel, continuavam engolindo o clique em itens do menu como ProfissÃµes).
- **Jazida do radar recusada sob o painel:** `campo` exigia que o `elementFromPoint` da pÃ¡gina devolvesse o iframe; com o painel do bot aberto o topo Ã© o painel, entÃ£o retornava `false` sem clicar, bloqueava a rocha por 10 s e o pepita ficava em â€œFerro na tela ocupadoâ€ com 0 lotes. Agora aceita a cobertura do painel (que Ã© desligado por 320 ms em `cliquePonto`/`liberarPonto`) e clica no pixel da rocha normalmente.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.106) em `chrome://extensions`; o AHK Ã© o mesmo da 3.43.92.

## vtbox.js 3.43.105

- **Menu fechado nÃ£o conta mais como aberto:** `visivel` agora exige o centro do elemento dentro da janela. Antes os itens `.rtp-*` fora da tela (Menu de FunÃ§Ãµes fechado) passavam como visÃ­veis e `garantirBuild` clicava em Habilidades sem abrir o Menu, deixando o pepita em â€œligadoâ€ sem agir depois do F5.
- **Menu novo: ProfissÃµes fora da tela:** o Menu de FunÃ§Ãµes novo mantÃ©m os itens fora do viewport no DOM (ex.: `ProfissÃµes` em x=1969 com a janela em 1920 px). O bot sÃ³ clica em item realmente dentro da tela e, se precisar, filtra pela busca do menu com digitaÃ§Ã£o fÃ­sica (`Prof`), trazendo o item para o topo; antes clicava fora da tela e o pepita/MineraÃ§Ã£o pausava em â€œSem resposta em Menu â†’ ProfissÃµesâ€.
- **Minerar (pepita) sem picareta:** quando a ficha diz â€œSem picaretaâ€, o bot agora abre **Menu â†’ ServiÃ§os â†’ Grumbar** pela interface (com busca se necessÃ¡rio) e clica em **Comprar picareta**; antes fechava a ficha, andava atÃ© a PraÃ§a e parava com â€œAbra ProfissÃµes com o Grumbar na PraÃ§a (114,42)â€.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.105) em `chrome://extensions`; o AHK Ã© o mesmo da 3.43.92.

## vtbox.js 3.43.103

- **OpÃ§Ã£o duplicada removida de FunÃ§Ãµes:** **Evoluir de Tier sozinho** saiu da aba **FunÃ§Ãµes**; o controle Ãºnico agora Ã© o switch **Evoluir de Tier automaticamente** em **Modo â†’ FunÃ§Ã£o â†’ Upar** e **Chefes + Upar**. A preferÃªncia continua a mesma em `vtCfg.evoluirTier`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.103) em `chrome://extensions`; o AHK Ã© o mesmo da 3.43.92.

## vtbox.js 3.43.102

- **Switch de evoluÃ§Ã£o de Tier na tela do modo:** em **Modo â†’ FunÃ§Ã£o â†’ Upar** e **Chefes + Upar** aparece **Evoluir de Tier automaticamente (Nv 100/200/400/600)**. Ligado, o bot evolui sozinho ao chegar ao nÃ­vel mÃ¡ximo; desligado, fica no nÃ­vel mÃ¡ximo atÃ© vocÃª evoluir manualmente. A mudanÃ§a Ã© salva na hora em `vtCfg` (`evoluirTier`), sem pausar nem recarregar, e Ã© a mesma preferÃªncia de **FunÃ§Ãµes â†’ Evoluir de Tier sozinho**.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.102) em `chrome://extensions`; o AHK Ã© o mesmo da 3.43.92.

## vtbox.js 3.43.101

- **Teleporte entre regiÃµes apÃ³s evoluir de Tier:** a lista de mapas do jogo agora Ã© por regiÃµes com setas `.amu-seta.esq/.dir` (nÃ£o tem mais `.amu-pags`). Depois de evoluir para T2 o personagem volta ao Nv 1 mas continua no mapa antigo (ex.: SantuÃ¡rio das Trevas, RegiÃ£o 4); a lista abria na RegiÃ£o 4 e `selecionarNaLista` nÃ£o achava Clareira do Alvorecer, entÃ£o o Upar ficava preso no mapa de Nv 98â€“100 caÃ§ando com Nv 1. Agora ele navega as setas atÃ© a regiÃ£o do mapa destino e teleporta.
- **EvoluÃ§Ã£o de Tier destravada (Nv 100/200/400/600):** o GrimÃ³rio aberto (`#grimTela`) cobre o jogo inteiro e nÃ£o era fechado pelo bot; agora `fecharPopups` e `fecharJanelasPresas` fecham pelo `.gr-x` antes de qualquer menu. `evoluirTier` tambÃ©m fecha o GrimÃ³rio, espera o Menu abrir (atÃ© 3,7 s) e tenta clicar em EvoluÃ§Ã£o duas vezes, verificando a janela antes de desistir; antes ficava repetindo â€œa janela de EvoluÃ§Ã£o nÃ£o abriuâ€ e o personagem passava minutos no nÃ­vel mÃ¡ximo sem XP.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.101) em `chrome://extensions`; o AHK Ã© o mesmo da 3.43.92.

## vtbox.js 3.43.99

- **HorÃ¡rio dos chefes sÃ³ limita Chefes + Upar:** em Chefes globais, MineraÃ§Ã£o/Pescaria com chefes e Evento, o favorito vivo Ã© sempre procurado mesmo fora das faixas configuradas; antes `chefeNaJanela` aplicava as faixas em todos os modos e o bot ficava em â€œaguardando um chefe favorito nascerâ€ com o botÃ£o Entrar disponÃ­vel.
- **Observador de CAPTCHA com proteÃ§Ã£o ao montar:** falha ao montar o painel agora fica registrada em `__obsErr` e no console, sem interromper o restante da extensÃ£o.
- **CAPTCHA resolvido nÃ£o fica mais pausado pelo prÃ³prio Observador:** o clique fÃ­sico que o Observador dÃ¡ no botÃ£o do bot para pausÃ¡-lo durante o desafio era confundido com pausa do operador (`pausa_pelo_operador`) e o ensaio ficava parado mesmo apÃ³s o jogo aceitar a resposta; agora, nos estados de CAPTCHA, desligar o bot nÃ£o marca pausa do operador (sÃ³ marca quando o estado Ã© `rodando`). Depois de entrar na arena o Observador libera o bot e retoma sozinho.
- **Janela de Equipamento aberta nÃ£o bloqueia mais a entrada no chefe:** se `#rivOverlay` ficar aberta por cima da lista (por exemplo, a venda perdeu o foco no meio), `procurarChefe` fecha pelo `.riv-x` antes de clicar â€œEntrarâ€; antes o clique batia no cabeÃ§alho do Equipamento e o status ficava repetindo â€œchefe favorito no campo: entrandoâ€.

- **Cliques fÃ­sicos com painel lateral/DevTools ancorado Ã  direita:** `paraTela` nÃ£o soma mais meia sobra horizontal inexistente quando `innerWidth` Ã© menor que `outerWidth` (painel lateral aberto), nem perde o deslocamento da barra do Chrome; antes o clique do AHK caÃ­a ~193 px Ã  direita e ~95 px acima do alvo, e botÃµes como o Menu do jogo nÃ£o abriam.
- **Chefes globais volta a abrir a lista:** o bot sÃ³ clica no botÃ£o â€œAbrirâ€ do painel HUD de Chefes de Mundo quando ele estÃ¡ visÃ­vel; com o painel recolhido, abre o Menu â†’ Chefes (ou clica numa linha/`#wbxStage` do painel) para abrir o Combate ao Chefe, em vez de clicar para sempre no `#btnWorldBoss` oculto.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.99) em `chrome://extensions`; o AHK Ã© o mesmo da 3.43.92.

## vtbox.js 3.43.96

- **Mapa-MÃºndi da CaÃ§ada preso nÃ£o bloqueia mais o Upar:** `fecharJanelasPresas` agora fecha `#panelMapa` pelo botÃ£o â€œVoltar Ã  cidadeâ€ (`#btnHuntBackCity`) quando ele fica aberto cobrindo o mapa; antes o Upar registrava â€œTeleporte Â· a lista de mapas nÃ£o abriuâ€ e ficava parado na Pescaria/Enseada.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.96) em `chrome://extensions`; o AHK Ã© o mesmo da 3.43.92.

## vtbox.js 3.43.95

- **Pescaria destravada apÃ³s â€œCaÃ§ada encerradaâ€:** quando o resultado da CaÃ§ada (`#btnHuntAgain` / `#panelHunt.hunt-solto`) estÃ¡ aberto, `pararOndasParaAtividade` fecha a janela pelo `.hs-x` (ou â€œVoltar ao mapaâ€) e considera a CaÃ§ada parada, em vez de clicar â€œPararâ€ da HUD compacta para sempre e ficar em â€œConfirmando que a CaÃ§ada parouâ€.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.95) em `chrome://extensions`; o AHK Ã© o mesmo da 3.43.92.

## vtbox.js 3.43.94

- **Barra nÃ£o Ã© mais reorganizada para o preset errado ao iniciar:** aplicar um preset na aba Builds nÃ£o sobrescreve mais a preferÃªncia global â€œObjetivo da barraâ€ (fica **AutomÃ¡tico**, seguindo o modo/build ativo). Antes, aplicar Build 2 na Pescaria deixava o objetivo salvo como `dg`, e no prÃ³ximo F5 o Upar reorganizava a barra para DG durante a inicializaÃ§Ã£o (podendo perder skills). A preferÃªncia global existente volta para `auto` ao atualizar esta versÃ£o.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.94) em `chrome://extensions`; o AHK Ã© o mesmo da 3.43.92.

## vtbox.js 3.43.93

- **Conquistas pelo Menu sem erro:** corrigido `todos is not defined` em `resgatarConquistas` (Upar usava helper do Chefes); agora usa `Array.from(document.querySelectorAll('button.rtp-menu'))` e abre pelo botÃ£o `.rtp-conquistas`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.93); o AHK Ã© o mesmo da 3.43.92.

## vtbox.js 3.43.92

- **Teclas pendentes preservadas atÃ© o AHK confirmar a liberaÃ§Ã£o:** `teclaUp` sÃ³ remove a tecla de `presas` apÃ³s resposta 2xx; `liberarTeclas` sÃ³ limpa depois do `L` confirmado, mantÃ©m as pendÃªncias em falha/timeout e o watchdog tenta de novo. No AHK, `L` sÃ³ tira da lista a tecla cujo `SendInput` de soltura deu certo e um `K` com keyup falho registra a tecla para soltar depois.
- **Sem fallbacks diretos nas aÃ§Ãµes do jogo:** removidos `setVtBarra` (barra sÃ³ pela HUD fÃ­sica), `VT_MP.auto`, `VT_MP.vaiPara`, `ARC_PESCA_MAPA.comeca/acao/para` (Pescaria inicia clicando no alvo do pesqueiro no canvas, lanÃ§a/fisga/puxa/puxa por `.ph-acao` e para por `.ph-sair`), `ARC_PARTY.kick/invite/leave` (expulsar pelo Gerenciar grupo, convidar pelo Criar Grupo/Convite, sair por Sair do grupo), `ARC_RGP_ACHAR.abrir/fechar`, `ARC_SERVIDORES.abrir`, `ARC_PROF.abrir`, `ARC_CONQ.abrir`, `conq.fechar` e setter direto de input (preÃ§o do Valtor, coordenadas do mapa, anÃºncio da PT e CAPTCHA usam clique + teclado fÃ­sico).
- **Servidor, profissÃµes e anÃºncio de PT:** abertura pelo Menu â†’ Servidor/ProfissÃµes via clique; seleÃ§Ã£o do mapa e recado do anÃºncio por seleÃ§Ã£o/teclado fÃ­sicos.
- **`cliqueMundo` corrigido:** converte a coordenada de `vaiPara` (dados = interno Ã— ks) para a cÃ¢mera interna antes de projetar no canvas; antes o clique fÃ­sico caÃ­a 1,3Ã— longe do alvo.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.92) em `chrome://extensions` e reinicie o `arc-cliques.ahk` (mudou a soltura de teclas pendentes).

## arc-cliques.ahk (sem mudanÃ§a no vtbox.js)

- **Campo de coordenada do mapa nÃ£o concatena mais:** o comando `T` (digitar) agora limpa o campo focado com `End` + 12 `Backspace` fÃ­sicos antes de `SendText`, em vez de `Ctrl+A` por `SendInput` (que nÃ£o selecionava o texto nos inputs do jogo e fazia `114` + `50` virar `11504`, deixando o bot parado na entrada do mapa soltando buffs). Afeta tambÃ©m preÃ§o do Valtor, CAPTCHA e chat, que passam a substituir o conteÃºdo do campo.
- **Para atualizar:** reinicie o `arc-cliques.ahk` (ou o `Iniciar-Bot.bat`); nÃ£o precisa recarregar a extensÃ£o.

## vtbox.js 3.43.91

- **Ajuste fÃ­sico da barra com retentativa e espera do seletor:** cada remoÃ§Ã£o/atribuiÃ§Ã£o confere o slot, tenta de novo uma vez se o seletor ou o menu de contexto nÃ£o responder, e espera o seletor `.rcbp-ico` fechar antes de ir ao prÃ³ximo slot; evita perder uma skill (ex.: Portas do Infinito) quando o clique seguinte caÃ­a no seletor ainda aberto.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.91) em `chrome://extensions`.

## vtbox.js 3.43.90

- **Barra na ordem real do jogo:** a HUD usa as teclas `[4,5,6,7,Q,E,Z,X]`, mas `ArcChar.vtBarraOf()` devolve os slots na ordem interna `[Q,E,4,5,6,7,Z,X]`. A conferÃªncia e o ajuste agora convertem entre as duas ordens; antes o buff podia ir para a tecla errada e o bot dizia â€œOKâ€ numa barra fora do preset.
- **Clique direito sob o painel:** `menuContexto` usa a mesma liberaÃ§Ã£o de cobertura do clique esquerdo (painel do bot/HUD da CaÃ§ada) por um instante; antes o botÃ£o direito na barra podia acertar o painel aberto.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.90) em `chrome://extensions`.

## vtbox.js 3.43.89

- **Ajuste fÃ­sico da barra mais seguro:** antes de mexer na barra, fecha a janela de Equipamento/InventÃ¡rio (`#rivOverlay`) pelo X fÃ­sico, que podia cobrir os slots Z/X e fazer o clique cair no Cofre; se nÃ£o houver X, libera o `pointer-events` do overlay por alguns segundos.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.89) em `chrome://extensions` (e reinicie o `arc-cliques.ahk` se ainda nÃ£o reiniciou desde a 3.43.88).

## vtbox.js 3.43.88 â€” auditoria de aÃ§Ãµes, foco e ponte AHK

- **Teclas presas:** tecla segurada agora Ã© solta ao pausar, perder o foco, trocar de aba, fechar/recarregar a pÃ¡gina, no watchdog de foco e no encerramento do AutoHotkey. O `keyup` nÃ£o Ã© mais descartado sem foco; a ponte tem `liberarTeclas()` (comando `L` no AHK) que solta todas sem ativar janela.
- **Pausa temporÃ¡ria do humanizador:** nÃ£o grava mais `ligado=false` em `cfg`; usa portÃ£o temporÃ¡rio em `canAct/enabled`. Uma parada manual (F8/botÃ£o) nÃ£o Ã© desfeita nem religada pelo timeout.
- **Limites de cura preservados:** o humanizador deixou de trocar os limites efetivos de HP/MP pelos aleatÃ³rios 58â€“76 / 40â€“62; usa exatamente os valores configurados pelo jogador.
- **Ponte AHK mais rÃ­gida:** `SendInput` Ã© verificado (HTTP 200 sÃ³ quando o Windows aceitou o evento); coordenadas fora da tela e comandos atrasados (timestamp > 600 ms) sÃ£o recusados; `keyup` e liberaÃ§Ã£o nÃ£o dependem de foco; novo comando `T` digita texto com Ctrl+A + `SendText`; o AHK registra teclas seguradas e as solta no encerramento. Sem fallback sintÃ©tico algum.
- **AÃ§Ãµes do jogo centralizadas na ponte:** Automatico do jogo (F fÃ­sico) em Dungeons, PerseguiÃ§Ã£o, Aprendizado e baÃº de chefe; movimento no chÃ£o/clique no mundo via cÃ¢mera (PerseguiÃ§Ã£o, baÃº de chefe e mineraÃ§Ã£o); Pescaria lanÃ§a/fisga/puxa pelo botÃ£o `.ph-acao` e para por `.ph-sair` (iniciar no pesqueiro ainda usa `ARC_PESCA_MAPA.comeca`); barra de skills organizada por cliques fÃ­sicos na HUD em vez de `setVtBarra` direto; coordenadas do mapa e preÃ§o no Valtor digitados por teclado fÃ­sico; CAPTCHA respondido digitando no campo; chat de Grupo enviado pela janela de chat; Mochila/Equipamentos abertos e fechados por clique, Conquistas pelo Menu, Achar grupo por `.rgp-bt-achar`, servidor por Menu â†’ Servidor, saÃ­da do grupo por `.rgp-bt-sair` + confirmaÃ§Ã£o; fallback de teleporte nÃ£o usa mais `ARC_PORTAL.irMapa()` direto.
- **DocumentaÃ§Ã£o:** Windows descrito como **entrada do Windows via AutoHotkey** (`SendInput`), sem prometer entrada fÃ­sica de hardware nem indetectabilidade.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.88) em `chrome://extensions` ou no Tampermonkey, reinicie o `arc-cliques.ahk` (novos comandos `T`/`L`) e dÃª F5 no jogo.

## vtbox.js 3.43.87

- **Pescador do preset de ouro (Build 2) mais enxuto:** o ouro da pescaria vem sÃ³ do **Mestre das Ãguas** (6% por pescaria de 100 + 15Ã—nÃ­vel; peixe, Siri e CamarÃ£o sÃ£o trofÃ©us sem valor de ouro). O plano agora compra **PaciÃªncia 5** (9 pts, âˆ’25% de espera â†’ mais lanÃ§amentos/hora), **Linha Forte 5** (9 pts, faixa verde maior) e **Pesca Farta 2** (2 pts) = os **20 pts** exigidos pela Ã¡rvore, e **Mestre das Ãguas** (5 pts) no Nv 40 = **25 pts** no Pescador (antes eram 41). **Isca Certeira** sai (o bot fisga em milissegundos) e **Faro de Raridade** continua fora (sÃ³ trofÃ©u). Os 16 pontos liberados vÃ£o para Delver/Arcanista e para o T2.
- **AtenÃ§Ã£o:** o bot nÃ£o remove pontos jÃ¡ gastos. Se a Build 2 jÃ¡ tiver Pescador cheio (41 pts), resete a Ã¡rvore do Pescador manualmente no jogo e use **Builds â†’ Usar esta build agora** para comprar os 25 pts otimizados.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.87) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Gasta pontos/ouro sÃ³ ao clicar em â€œUsar esta build agoraâ€.

## vtbox.js 3.43.86

- **Salvar a build de Pescaria/Dungeon nÃ£o mexe mais no preset do Upar:** o preset global de pontos (Farm, DG, PvP) sÃ³ Ã© gravado quando o modo atual Ã© Upar ou Chefes + Upar; nos demais modos a aba Builds salva apenas a build do modo. Antes, aplicar a Build 2 estando na Pescaria trocava o preset do Upar de Farm para DG.
- **Status e â€œSalvo agoraâ€ atualizam ao fim:** depois de â€œUsar esta build agoraâ€, a aba Builds redesenha a configuraÃ§Ã£o salva e o resultado final (pontos, ouro e barra).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.86) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.85

- **PrÃ©via da aba Builds acompanha a escolha:** ao trocar â€œBuild do jogoâ€ ou â€œPreset de pontosâ€, a seÃ§Ã£o â€œConferir o planoâ€ passa a mostrar o mesmo plano (Build 2 â†’ DG + Pescaria, Build 3 â†’ PvP, Build 1 â†’ Farm/World Boss) e a classe real do herÃ³i, sem precisar mexer no seletor de baixo.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.85) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.84

- **Classe correta no plano e na distribuiÃ§Ã£o:** o campo do jogo usa `classe=mago`, que nÃ£o Ã© o nome interno `magico`; a aba Builds caÃ­a em Sacerdotisa e calculava o plano errado para o MÃ¡gico. Agora a classe Ã© lida de `ArcChar.activeKey()` (com apelidos `mago â†’ magico` e `ceifador â†’ heroifoice`) tanto na conferÃªncia quanto na preparaÃ§Ã£o da build.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.84) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro alÃ©m do clique em â€œUsar esta build agoraâ€.

## vtbox.js 3.43.83

- **Aba Builds mais simples e explicativa:** reorganizada em trÃªs partes numeradas â€” **Como o bot usa as builds** (explica Build 1/2/3 e que o bot nÃ£o reseta Ã¡rvore), **1 Â· Escolher build e preset** (seletores â€œBuild do jogoâ€ e â€œPreset de pontosâ€, com descriÃ§Ã£o do preset, opÃ§Ã£o de salvar no modo atual) e **2 Â· Conferir o plano** / **3 Â· Barra de skills**. O botÃ£o **Usar esta build agora** pausa, troca para a build escolhida, compra apenas os ranks pendentes do preset e depois reorganiza a barra na ordem calculada de maior DPS.
- **Preset de pontos no Modo:** rÃ³tulo â€œPreset de pontos automÃ¡ticosâ€, textos explicativos e opÃ§Ãµes renomeadas (Build 1 Farm/Upar, Build 1 sÃ³ habilidades, Build 2 DG + Pescaria focado em ouro, Build 3 PvP VIP).
- **Sem bloqueio por pontos antigos:** a preparaÃ§Ã£o da Build 2 nÃ£o recusa mais quando jÃ¡ existe ponto na outra profissÃ£o; o bot sÃ³ compra o que falta do preset e mantÃ©m o que jÃ¡ estÃ¡ na Ã¡rvore. O reset continua manual.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.83) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Gasta pontos/ouro sÃ³ quando vocÃª clicar em â€œUsar esta build agoraâ€; conferir o plano nÃ£o gasta nada.

## vtbox.js 3.43.82

- **Fechar o Menu de FunÃ§Ãµes de verdade:** com o painel do menu aberto, o botÃ£o `button.rtp-menu` fica coberto pelo prÃ³prio painel e o clique fÃ­sico nÃ£o fechava nada (o menu ficava preso cobrindo o mapa e as janelas, causando â€œa lista de mapas nÃ£o abriuâ€ e â€œjanela, tier ou build nÃ£o confirmadosâ€). Agora o bot clica no X do painel (`#rtpMenu .rml-x`) em `fecharJanelasPresas`, `abrirMundo`, `ligarCac` e `fecharJanelaEvolucao`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.82) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.81

- **Janela â€œCaÃ§ada encerradaâ€ fechando sozinha:** o painel de resultado da CaÃ§ada passou a usar `#panelHunt.hunt-solto .hs-x`; o fechamento antigo (`#cupBox .cup-x` / `.up-city-close`) nÃ£o achava mais o botÃ£o e a janela ficava aberta cobrindo a tela, inclusive durante a Pescaria. Corrigido no motor de Pescaria e no fecharCac.
- **Teste real do modo Pescaria:** na Enseada dos Pescadores o bot lanÃ§a, fisga e puxa na faixa verde, troca de isca (1x/5x/10x) e recolhe os peixes para a mochila.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.81) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.80

- **Menu de FunÃ§Ãµes nÃ£o fica mais preso:** ao religar a CaÃ§ada pelo Menu de FunÃ§Ãµes, o bot agora fecha o menu depois de clicar em CaÃ§ada; antes ele ficava aberto cobrindo o mapa e o bot registrava â€œa lista de mapas nÃ£o abriuâ€, ficando preso no mesmo mapa. `abrirMundo` tambÃ©m fecha o Menu de FunÃ§Ãµes antes de abrir o mapa.
- **ConfirmaÃ§Ã£o de chefe com CaÃ§ada ligada:** o diÃ¡logo â€œCaÃ§ada automÃ¡tica estÃ¡ ligada â†’ Pausar caÃ§ada e enfrentarâ€ agora clica direto no `#cfmYes` quando o texto corresponde, sem depender da lista genÃ©rica de botÃµes.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.80) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.79

- **Clique no Mapa do Mundo e no chefe de mapa:** o HUD lateral da CaÃ§ada (`#vtLatBox`, iframe fixo Ã  esquerda) cobria os itens da lista de mapas (como Vilarejo Soterrado) e engolia o clique fÃ­sico; o bot achava que o mapa/chefe â€œnÃ£o liberouâ€ e ficava preso no mesmo mapa com XP reduzido. A ponte AHK agora detecta quando o alvo estÃ¡ coberto por esse HUD (ou pelo painel do bot) e libera o `pointer-events` por um instante para o clique atravessar.
- **Troca de mapa apÃ³s passar do nÃ­vel:** com o clique funcionando, o bot abre o Chefe, encontra o botÃ£o â€œEnfrentarâ€ habilitado (Nekropos em Vilarejo Soterrado) e segue a progressÃ£o para Enseada de Kazan â†’ Ermo Rachado.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.79) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.78

- **SaÃ­da garantida da PraÃ§a:** o fallback de farm agora usa primeiro `ARC_PORTAL.irMapa()` do prÃ³prio jogo (sem depender da janela do mapa/cliques) e, se falhar, o fluxo normal; alÃ©m disso o laÃ§o do Upar tenta sair da cidade a cada 15 s antes de rodar as tarefas. Corrige o caso em que a rotina retornava cedo e o bot ficava em â€œcaÃ§ando em PraÃ§aâ€ sem farmar.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.78) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.77

- **Rede de seguranÃ§a contra ficar na PraÃ§a:** se `rotinaCampo` retornar mas o personagem continuar na cidade, o bot forÃ§a a saÃ­da para o mapa acessÃ­vel mais alto a cada 20 s. Evita qualquer retorno antecipado deixar o farm parado na PraÃ§a.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.77) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.76

- **Fallback tambÃ©m quando o alvo estÃ¡ bloqueado por outro motivo:** se o mapa do nÃ­vel estÃ¡ inacessÃ­vel e o motivo nÃ£o Ã© â€œchefeâ€ (ou `mapaAlvo` retorna vazio), o bot agora procura o mapa acessÃ­vel mais alto e teleporta, em vez de retornar cedo e continuar na PraÃ§a.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.76) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.75

- **ManutenÃ§Ã£o ocupada segura o laÃ§o do Upar:** com `comprando=true` (vendas, ovos ou CaÃ§ada em andamento), `manutencao()` agora retorna `true` em vez de `false`; antes o Upar comeÃ§ava tarefas e teleportes no meio da venda e abortava com â€œTeleporte Â· Modo pausadoâ€.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.75) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.74

- **Fallback de farm mais seguro:** quando o chefe do mapa seguinte nÃ£o libera (ou jÃ¡ consta feito), o bot procura o mapa acessÃ­vel mais alto abaixo do alvo e teleporta para lÃ¡; tambÃ©m dispara o fallback se o mapa anterior tambÃ©m estiver trancado, em vez de condicionar sÃ³ a `acesso(ant)?.ok !== false`.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.74) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.73

- **NÃ£o fica mais parado na PraÃ§a quando o chefe de progressÃ£o â€œainda nÃ£o liberouâ€:** se o mapa seguinte exige o chefe do mapa anterior e o jogo recusa a entrada, o bot agora vai farmar no mapa anterior acessÃ­vel em vez de ficar na PraÃ§a repetindo a tentativa de chefe a cada minuto (era isso que travava XP, pontos e Modo Combate).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.73) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.72

- **CorreÃ§Ã£o do teleporte a partir da PraÃ§a:** a checagem `campoUp() !== m` foi trocada por `m && campoUp() !== m`; antes a condiÃ§Ã£o `undefined === undefined` continuava retornando cedo em `rotinaCampo` e o bot ficava andando/clicando na PraÃ§a (atÃ© abrindo NPCs como o Cubo de SÃ­ntese) sem ir para o mapa de caÃ§a. Agora escolhe o mapa do nÃ­vel e teleporta.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.72) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.71

- **Sai da PraÃ§a para o mapa de caÃ§a:** corrigido `rotinaCampo` retornando cedo quando `campoUp()` era `undefined` na PraÃ§a; o bot ficava â€œcaÃ§ando em PraÃ§aâ€ sem teleportar, sem subir XP, sem modo combate e sem distribuir pontos (dependem do laÃ§o de campo).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.71) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.70

- **Sem ficar preso em spot ruim:** quando o spot nÃ£o dÃ¡ XP ou todos estÃ£o ocupados (ou a lista de jogadores nÃ£o chega), o bot troca para o prÃ³ximo/menos disputado em vez de devolver â€œnenhum livreâ€ e congelar no mesmo ponto. TambÃ©m zera o bloqueio de reenvio ao trocar de spot.
- **Modo Combate a partir do Nv 50 em qualquer mapa:** removida a exigÃªncia de o nÃ­vel estar na faixa do mapa; com 50+ o bot liga o Modo Combate no campo mesmo farmando mapa de nÃ­vel menor (ex.: Nv 53 no Bambuzal).
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.70) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.69

- **Sem rajada de skills na entrada do mapa:** ao chegar num mapa de farm, o bot espera atÃ© 8 s (tempo do spot) antes de soltar habilidades. Antes ele disparava todas as skills na entrada, sem alvo, deixando-as em recarga antes de chegar ao spot.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.69) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.68

- **â€œPrÃ³ximo mapa liberadoâ€ mais robusto:** alÃ©m do texto, o bot reconhece o botÃ£o fixo `#cfmNo` do modal do jogo (Agora nÃ£o) e variaÃ§Ãµes de texto (`mapa liberado`, com ou sem acento). Funciona em qualquer mapa/tier e em qualquer modo, enquanto o bot estiver ligado e a aba do jogo em foco.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.68) no Tampermonkey ou em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.67

- **Aviso â€œPrÃ³ximo mapa liberadoâ€ fecha sozinho:** o modal do jogo (`Ir agora` / `Agora nÃ£o`) ficava por cima do mapa e impedia o clique/deslocamento atÃ© o spot, deixando o personagem parado soltando skills. O bot clica em **Agora nÃ£o** e segue o prÃ³prio mapa.
- **Spot sem lista de jogadores:** quando o jogo nÃ£o envia a lista de outros jogadores (ou o mapa estÃ¡ vazio), o bot agora vai para o melhor spot mesmo assim, em vez de ficar parado na entrada; quando a lista chega, volta a evitar spots disputados.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.67) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.66

- **Skills paradas na PraÃ§a ou no baÃº:** o bot nÃ£o solta mais habilidades na cidade (PraÃ§a, onde o AutomÃ¡tico fica desligado de propÃ³sito) nem enquanto estÃ¡ indo pegar o baÃº de um chefe de mapa morto. As skills continuam saindo normalmente no campo e nas lutas.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.66) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.65

- **Janela de Equipamento/Mochila fecha ao terminar:** o bot usava cliques nos `âœ•` das duas janelas sem esperar a animaÃ§Ã£o/redesenho e, se a janela jÃ¡ estivesse aberta de outra rotina, nÃ£o fechava mais. Agora usa `ARC_RIV.abrir()` para abrir e `ARC_RIV.fechar()` para fechar de verdade (com fechamento pelos `âœ•` um a um como reserva) depois de â€œEquipar os melhoresâ€. Sem clique sintÃ©tico.
- **BaÃº do chefe de mapa (prÃ³ximo mapa):** depois de matar o chefe de mapa, o bot volta a andar atÃ© o baÃº que cai no ponto do chefe para ser teleportado Ã  cidade, em Upar e Chefes + Upar. Antes o minimapa podia deixar de mostrar â€œChefe â€”â€ logo apÃ³s a morte e o bot limpava o ponto do baÃº antes de chegar, ficando parado; agora hÃ¡ uma janela de 15 s para concluir o caminho e pegar o baÃº.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.65) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.64

- **Zero clique sintÃ©tico de fallback:** removido o Ãºltimo fallback `isTrusted=false` da ponte AHK. Agora clique/tecla sÃ³ saem como evento fÃ­sico confiÃ¡vel; se o AHK recusar, falhar ou o jogo perder o foco, a aÃ§Ã£o Ã© simplesmente pulada (sem `el.click()`/evento sintÃ©tico e sem `real:0` no log do jogo). A Ãºnica exceÃ§Ã£o Ã© o link de download do prÃ³prio painel, que nÃ£o tem rÃ³tulo e nÃ£o entra no `acoes_log`.
- **Auditoria dos demais pontos:** aplicar modo pendente, retomar apÃ³s CAPTCHA e atalho coberto pela janela de chefe tambÃ©m passam a usar clique fÃ­sico; com o jogo em foco ou AHK online nÃ£o hÃ¡ mais clique sintÃ©tico no fluxo normal.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.64) no Tampermonkey ou em `chrome://extensions`, dÃª F5 no jogo e mantenha a aba do jogo em foco. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.63

- **Auditoria de cliques sintÃ©ticos (`real:0`):** alÃ©m do fallback em segundo plano da 3.43.62, os pontos restantes que ainda podiam gerar clique com `isTrusted=false` passam a usar clique fÃ­sico quando o jogo estÃ¡ em foco: aplicar modo pendente, retomar o bot apÃ³s CAPTCHA e atalhos cobertos pela janela de chefe. Com o AHK online, o uso normal nÃ£o gera mais clique sintÃ©tico.
- **CaÃ§ada sem cliques repetidos:** se a CaÃ§ada estÃ¡ rodando em janela flutuante/recolhida (`#panelHunt` com `.char-arena/.boss-hud/.fish-hud`), o bot reconhece que ela estÃ¡ ativa e nÃ£o fica clicando em CaÃ§ada de novo a cada tentativa ("VocÃª jÃ¡ estÃ¡ numa caÃ§ada").
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.63) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.62

- **Sem cliques sintÃ©ticos em segundo plano (`real:0`):** o jogo registra cada clique no log de aÃ§Ãµes com `real: 1` (evento confiÃ¡vel) ou `real: 0` (`isTrusted=false`). Desde a 3.43.60, ao sair da aba do jogo, o bot continuava clicando pelo fallback sintÃ©tico e enchia o log de `real: 0`; isso Ã© uma assinatura forte de automaÃ§Ã£o. Agora, sem a aba do jogo visÃ­vel e focada, a ponte nÃ£o clica nem tecla nada (nem sintÃ©tico) e espera o foco voltar para mandar evento fÃ­sico confiÃ¡vel.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.62) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Mantenha a aba do jogo em foco enquanto o bot roda. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.61

- **CaÃ§ada retomada em Chefes + Upar:** quando o jogo mostra "VocÃª caiu!" (botÃ£o **CaÃ§ar de novo**) no modo Chefes + Upar, o bot agora clica e retoma a CaÃ§ada; antes sÃ³ Upar, Chefes globais e Chefes de mapa faziam isso e o painel ficava em "CaÃ§ada encerrada". A mesma retomada vale para Chefes + MineraÃ§Ã£o, Chefes + Pescaria e Chefes + Dungeon. Se a CaÃ§ada estiver parada (ex.: depois de F5), Chefes + Upar tambÃ©m inicia a CaÃ§ada sozinho quando a opÃ§Ã£o CaÃ§ada estÃ¡ ligada, abrindo o Menu de FunÃ§Ãµes quando o botÃ£o CaÃ§ada estÃ¡ recolhido.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.61) no Tampermonkey ou em `chrome://extensions` e dÃª F5 no jogo. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.60

- **Cliques e teclas sÃ³ na tela do jogo:** com o bot ligado em outra aba ou janela, o AHK continuava mandando cliques e atalhos de skills (4, 5, 6, 7, Q, E, Z, X) para a tela errada, digitando lixo no terminal/navegador e mudando opÃ§Ãµes sem querer. Agora a ponte confere se a aba do jogo estÃ¡ visÃ­vel e focada; sem foco, usa o fallback sintÃ©tico (ou nÃ£o envia) e o AHK tambÃ©m se recusa a clicar/digitar se a janela do jogo nÃ£o estiver ativa.
- **FunÃ§Ã£o pendente visÃ­vel no painel:** quando a FunÃ§Ã£o escolhida na lista Ã© diferente do modo salvo (ex.: lista em Chefes + MineraÃ§Ã£o e barra lateral em Chefes + Upar), o painel avisa "Selecionado: â€¦ â€” clique em Aplicar modo e recarregar" e destaca o botÃ£o Aplicar.
- **Para atualizar:** recarregue `arc-hardening/vtbox.js` (versÃ£o 3.43.60) no Tampermonkey ou em `chrome://extensions`, e reinicie `arc-cliques.ahk` para aplicar a verificaÃ§Ã£o de janela ativa. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.59

- **Clique fÃ­sico atravÃ©s do painel:** quando o painel cobre um botÃ£o do jogo (ex.: **Mundo** no mapa com o layout largo), o clique do bot atravessa o painel por um instante em vez de acertar o prÃ³prio painel; corrige o erro recorrente `Teleporte Â· a lista de mapas nÃ£o abriu`.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.59) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`.

## vtbox.js 3.43.58

- **Minimizado com um Ãºnico Ã­cone:** no Bot Completo, o modo minimizado escondia sÃ³ parte do painel e deixava o logo antigo aparecer junto do orb; agora aparece sÃ³ o Ã­cone/orb unificado, e clicar nele restaura o painel sem acionar funÃ§Ãµes.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.58) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`.

## vtbox.js 3.43.57

- **CorreÃ§Ã£o efetiva do minimizar:** o listener de restaurar do cabeÃ§alho ignorava o clique no botÃ£o minimizar (antes o mesmo clique ligava e desligava o modo minimizado na hora).
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.57) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`.

## vtbox.js 3.43.56

- **Minimizar com o bot ligado:** o clique no botÃ£o de minimizar nÃ£o Ã© mais desfeito pelo clique de restaurar do cabeÃ§alho; o painel minimiza para o Ã­cone normalmente.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.56) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.55

- **Switch menor e layout simÃ©trico:** o interruptor vertical ficou 20Ã—36 (bolinha 14px) e os espaÃ§amentos/raios/paddings da lateral, cartÃµes, abas e Ã¡rea de trabalho foram equalizados.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.55) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.54

- **TÃ­tulo ARCBOT SUPREME + switch vertical:** o painel passou a se chamar **ARCBOT SUPREME**; o interruptor de ligar/desligar ficou vertical, ao lado do tÃ­tulo sem sobrepor, com o sÃ­mbolo de power (â») desenhado na bolinha, que desce e fica verde quando ligado.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.54) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.53

- **Switch ligado/desligado sem texto:** o botÃ£o de ligar do painel agora Ã© sÃ³ um interruptor verde/cinza (knob deslizante), sem a palavra LIGADO/DESLIGADO.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.53) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.52

- **CorreÃ§Ã£o de largura no Bot Completo:** o estilo do painel unificado era inserido depois e prendia a largura em 406px; os ajustes de largura/lateral/Ã¡rea de leitura agora vencem com prioridade.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.52) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.51

- **Layout largo tambÃ©m no Bot Completo:** as regras rc-ui do painel unificado prendiam a largura em 406px; agora valem 920px com lateral de 236px e leitura confortÃ¡vel (fontes/espaÃ§amentos maiores). Minimizado mantÃ©m o Ã­cone/orb Ãºnico.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.51) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.50

- **Painel mais legÃ­vel:** largura maior (atÃ© 920px), lateral de 236px, fontes/espaÃ§amentos maiores, inputs/selects/botÃµes mais altos, linhas e textos sem cortes e Ã¡rea de pÃ¡ginas com mais altura (atÃ© 66vh). Minimizado agora mostra **sÃ³ o Ã­cone** (clique no Ã­cone restaura o painel), como antes.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.50) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.49

- **Layout profissional do painel:** novo shell com barra lateral fixa (marca, estado agora, cartÃµes da sessÃ£o e navegaÃ§Ã£o vertical), Ã¡rea de trabalho com topo (seÃ§Ã£o atual + status), cartÃµes de sessÃ£o 2Ã—2, abas com indicador dourado, log em cartÃ£o escuro, botÃµes/inputs/selects e scrollbar redesenhados. Em telas estreitas vira topo empilhado; minimizado mostra sÃ³ a barra de marca. Todos os ids/funÃ§Ãµes preservados.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.49) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.48

- **Build 2 por Tier (Pescador sempre focado em ouro):** no **T1**, Pescador para ouro (~41 pts: PaciÃªncia, Isca Certeira, Pesca Farta, Mestre das Ãguas, Linha Forte) + **Delver + Arcanista**, **sem Joalheiro**. Do **T2 em diante**: Pescador + **Joalheiro 50** + Delver + Arcanista. **Faro de Raridade** saiu da Build 2 (Siri/CamarÃ£o sÃ£o trofÃ©u, nÃ£o dÃ£o ouro).
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.48) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds do T1/T3/T4, tiers, pontos de atributo ou no AHK/Linux.

## vtbox.js 3.43.47

- **Build 2: Pescador primeiro, depois Joalheiro.** A Build 2 (DG/Pescaria para ouro) sobe **Pescador 50** primeiro (PaciÃªncia, Isca Certeira, Linha Forte, Pesca Farta, Faro de Raridade e Mestre das Ãguas) e sÃ³ entÃ£o Joalheiro; no T1 (99 pontos) Pescador fecha em 50 e Joalheiro fica em ~47â€“49, sem Delver; do T2 em diante ambos fecham em 50 e entram Delver e Arcanista.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.47) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds do T1/T3/T4, tiers, pontos de atributo ou no AHK/Linux.

## vtbox.js 3.43.46

- **Novo layout do painel:** o painel deixou de ser um cartÃ£o estreito e passou a usar navegaÃ§Ã£o lateral (abas em coluna), conteÃºdo em duas colunas, cartÃµes e barra de estado redesenhados, paleta neutra escura com dourado para aÃ§Ãµes e verde para "ligado". Em telas estreitas (<560px) as abas viram barra horizontal no topo e o conteÃºdo ocupa uma coluna. Nenhum identificador ou funÃ§Ã£o do painel mudou; Modo, Builds, CAPTCHA e demais abas continuam nos mesmos controles.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.46) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.45

- **Build 2 (DG/Pescaria para ouro): Joalheiro + Pescador primeiro:** a Build 2 passa a subir **as duas profissÃµes** antes de Delver/Arcanista â€” Joalheiro (Pechincha reduz custos) e Pescador (Mestre das Ãguas rende ouro na pesca). No T1 (99 pontos) Joalheiro fecha em 50 e Pescador fica em ~47â€“49, sem Delver; do T2 em diante ambos fecham em 50 e entram Delver e Arcanista. O antigo bloqueio â€œPescador jÃ¡ iniciado suspende Joalheiroâ€ foi removido.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.45) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds do T1/T3/T4, tiers, pontos de atributo ou no AHK/Linux.

## vtbox.js 3.43.44

- **Builds T1â€“T4 (Farm, World Boss, DG e PvP) e barra de skills:** o planejador agora cobre os quatro Tiers (nÃ­veis 100/200/400/600), inclui as tÃ©cnicas e passivas T4 das seis classes e valida 72 planos (6 classes Ã— 4 Tiers Ã— 3 builds). No T3 a rota de Build 1 foi estendida atÃ© 400 e o T4 foi gerado (Build 1: Mestre do Up/Arcanista; Build 2: profissÃ£o/Delver/Arcanista; Build 3: Gladiador/Arcanista); o otimizador de ranks de ataque acompanha o teto de cada Tier.
- **Barra pensada para DPS:** a ordem Ã© prioridade de uso (o bot dispara pela ordem da barra). Buff/reforÃ§o sempre em 1Âº; Farm: Ã¡rea primeiro e depois alvo Ãºnico; World Boss: dano puro em ordem de DPS; DG: no mÃ¡ximo 2 habilidades de Ã¡rea e o restante alvo Ãºnico, priorizando o chefe; PvP: controle/PvP primeiro. O painel Builds mostra a ordem numerada e ganhou **Objetivo**, **Ajustar a barra automaticamente**, **Conferir ao ligar o bot** e o botÃ£o **Conferir barra de skills**, que lÃª a barra real, mostra a ordem recomendada com os atalhos (`4:â€¦ Â· 5:â€¦`) e, com o ajuste automÃ¡tico ligado, aplica pelo prÃ³prio jogo (`ArcChar.setVtBarra`). A conferÃªncia roda uma vez por ativaÃ§Ã£o do bot (nÃ£o fica checando a cada ciclo).
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.44) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. As preferÃªncias de barra ficam salvas no navegador; o AHK/Linux nÃ£o mudam.

## vtbox.js 3.43.43

- **Atraso das skills compensado:** o teto interno do sorteio depois do fim da recarga foi ajustado para **0,5â€“1,0 s** para compensar a checagem a cada 100 ms e o intervalo entre teclas; do fim da recarga atÃ© a tecla fÃ­sica, o tempo observado fica dentro de **0,5â€“1,2 s**.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.43) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.42

- **Skills no campo voltam a respeitar o tempo da recarga:** o vigia rÃ¡pido de 100 ms do Upar pulava as habilidades sempre que `#rhbOverlay`, `#lvmOv` ou `#rmpOverlay` existiam no DOM (mesmo ocultos); com isso as skills no campo sÃ³ saÃ­am no laÃ§o de 300 ms do Upar, somando atraso de atÃ© ~0,3 s por tecla e parecendo muito depois do fim da recarga. Agora ele sÃ³ pula quando a janela estÃ¡ de fato visÃ­vel. As skills tambÃ©m voltam a sair estritamente com o atraso adaptativo de **0,5â€“1,2 s** depois do fim da recarga (removido o bÃ´nus extra de 10% que esticava para atÃ© 2,4 s), mantendo o intervalo de 80â€“200 ms entre teclas.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.42) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.41

- **Recarregar a pÃ¡gina na arena nÃ£o desliga mais o bot:** ao apertar F5 dentro da luta/arena, o bot ainda nÃ£o tinha lido a build ativa e pausava com **â€œTroque para Build N antes de continuar.â€**, ficando desligado. Agora, quando a build ainda Ã© desconhecida e o personagem jÃ¡ estÃ¡ em encontro/arena, o bot segue jogando com a build atual; fora da arena ele continua confirmando a build normalmente. Se a build lida for diferente da configurada na arena, mantÃ©m o aviso de troca.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.41) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.40

- **Mercador de Skins (roleta) fecha sozinho:** a janela **â€œMercador de Skins Â· Roletaâ€** (`#rskBox`) aparece de vez em quando por cima do jogo e o bot ficava travado porque nÃ£o a fechava. Agora, em qualquer modo, o bot clica no **âœ•** dela assim que aparece (e tenta de novo se a roleta ainda estiver girando, quando o jogo ignora o fechar). Registra â€œFechei o Mercador de Skinsâ€ no log ao fechar.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.40) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.39

- **CAPTCHA: bot volta a ligar depois de resolver:** o observador de CAPTCHA automÃ¡tico pausava o bot ao detectar o desafio e tentava religar com um clique fÃ­sico Ãºnico no botÃ£o LIGADO; se esse clique fosse perdido (janela sem foco/transiÃ§Ã£o de arena), o bot ficava desligado apÃ³s o CAPTCHA. Agora ele confere o estado do botÃ£o e, se o clique fÃ­sico nÃ£o ligar em 0,9 s, usa o clique direto no botÃ£o.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.39) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.38

- **HorÃ¡rios dos chefes aceitam digitaÃ§Ã£o simples:** os campos de hora das faixas e do horÃ¡rio por chefe viraram texto com leitura flexÃ­vel: `2` â†’ `02:00`, `5` â†’ `05:00`, `0230` â†’ `02:30`, `11h45` â†’ `11:45`, `20:30` â†’ `20:30`. Antes o campo nativo podia ficar em `02:--` (sem os minutos), o valor chegava vazio ao bot e a faixa era recusada como incompleta.
- **LIGADO/Play com alteraÃ§Ã£o pendente agora inicia o bot:** ao clicar em ligar com um modo ou horÃ¡rio ainda nÃ£o aplicado, o bot aplica a configuraÃ§Ã£o, recarrega e **retoma ligado** sozinho (antes ficava desligado apÃ³s o recarregamento, pedindo outro clique). Se a configuraÃ§Ã£o pendente for invÃ¡lida, o erro aparece tambÃ©m no log alÃ©m da mensagem do painel, em vez de o bot ficar desligado sem explicaÃ§Ã£o.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.38) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.37

- **Chefes + Upar Â· horÃ¡rio por nome de chefe agora Ã© exclusivo:** se houver pelo menos um chefe na lista **HorÃ¡rio por nome do chefe**, o bot procura **sÃ³ os chefes assinalados**, cada um dentro das suas faixas. Na faixa dele, sÃ³ entra nos assinalados que estÃ£o na hora; fora de todas as faixas, sÃ³ farma e nÃ£o abre a lista de chefes. Favoritos nÃ£o assinalados ficam de fora e as faixas gerais nÃ£o sÃ£o usadas enquanto a lista por chefe existir. Sem horÃ¡rio por chefe, as faixas gerais continuam valendo (vazio = dia todo).
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.37) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.36

- **Chefes + Upar: vÃ¡rias faixas de horÃ¡rio:** em **Modo â†’ FunÃ§Ã£o â†’ Chefes + Upar**, o horÃ¡rio dos chefes agora aceita **vÃ¡rias faixas por dia** (adicionar/remover linhas), cada uma aceitando virar a meia-noite; sem faixas, vale o dia todo. ConfiguraÃ§Ãµes antigas (inÃ­cio/fim simples) continuam valendo e sÃ£o lidas como uma faixa.
- **Chefes + Upar: horÃ¡rio por nome de chefe:** nova lista **HorÃ¡rio por nome do chefe** com o nome do chefe + faixa. O chefe com horÃ¡rio prÃ³prio sÃ³ Ã© procurado dentro das faixas dele (mesmo fora da janela geral); os demais seguem a janela geral. VÃ¡rias linhas com o mesmo chefe viram vÃ¡rias faixas (nome comparado sem acento, caixa ou â˜…). A lista de chefes sÃ³ abre se existir alguma janela aberta (geral ou de chefe especÃ­fico). Vale tambÃ©m na Rotina executando Chefes + Upar.
- **CorreÃ§Ã£o do modo que voltava para Upar/recarregava em loop:** ao escolher um modo ou horÃ¡rio pendente e clicar em **LIGADO/Play**, o bot pausava e clicava em **Aplicar modo e recarregar** por clique fÃ­sico (AHK); se o botÃ£o estivesse fora da Ã¡rea visÃ­vel do painel ou o AHK falhasse, a configuraÃ§Ã£o nÃ£o era salva e cada F5/LIGADO repetia o ciclo, voltando ao modo salvo. Agora o Aplicar pendente usa o clique direto no botÃ£o (sem depender do AHK/posiÃ§Ã£o) e confere tambÃ©m as novas faixas/horÃ¡rios por chefe antes de considerar pendente.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.36) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos, ouro ou no AHK/Linux.

## vtbox.js 3.43.35

- **EvoluÃ§Ã£o de Tier sozinha (T2, T3 e T4):** o jogo para de dar XP quando o herÃ³i chega ao nÃ­vel mÃ¡ximo do Tier (T1 Nv 100, T2 Nv 200, T3 Nv 400, T4 Nv 600) e a evoluÃ§Ã£o sÃ³ acontece no **Menu â†’ EvoluÃ§Ã£o â†’ Evoluir â†’ confirmar** â€” o bot nÃ£o fazia isso e ficava caÃ§ando com 0 XP. Agora, ao atingir o nÃ­vel mÃ¡ximo, o bot abre o menu, entra em **EvoluÃ§Ã£o**, confere se o botÃ£o **Evoluir** estÃ¡ liberado (requisitos concluÃ­dos) e confirma a evoluÃ§Ã£o sozinho; a pÃ¡gina recarrega, o herÃ³i volta ao Nv 1 no Tier seguinte e o bot retoma o farm (refazendo a build configurada). Se faltar algum requisito (ex.: **Mapas da CaÃ§ada 6/10**, **RelÃ­quias 0/2** para o T3), registra os pendentes no log e tenta de novo a cada minuto. Funciona nos modos de campo (Upar, Chefes + Upar, Chefes, Chefe de mapa e Farm de poÃ§Ãµes) e fica de fora de Evento, Dungeon, Pescaria, MineraÃ§Ã£o, Pepita, SobrevivÃªncia e chefes de coleta/mistura.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.35) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Em **FunÃ§Ãµes** hÃ¡ a chave nova **Evoluir de Tier sozinho** (ligada por padrÃ£o). A evoluÃ§Ã£o em si Ã© do jogo e zera nÃ­vel (volta ao 1), atributos, habilidades, maestrias e builds ao subir de Tier â€” itens e atributos dos itens ficam; o bot refaz a Build configurada em Modo depois do recarregamento. Sem custo em ouro pelos testes feitos nesta versÃ£o; o AHK/Linux nÃ£o mudam.

## vtbox.js 3.43.34

- **Cooldown mapeado por atalho + atraso adaptativo:** antes havia um intervalo global fixo de 0,7â€“1,2 s entre qualquer skill, e uma skill podia sair exatamente no instante em que a recarga acabava (quando a janela jÃ¡ estava livre). Agora o bot acompanha o estado `rcb-recarga` de cada botÃ£o da barra â€” inclusive skills usadas pelo AutomÃ¡tico do jogo (F) â€” e, quando a recarga daquele atalho termina, espera um atraso sorteado de **0,5â€“1,2 s** (com **10%** de chance de somar mais 0,4â€“1,2 s) antes de teclÃ¡-lo de novo. Entre duas teclas quaisquer hÃ¡ um intervalo mÃ­nimo aleatÃ³rio de **80â€“200 ms**, entÃ£o duas skills prontas ao mesmo tempo saem em sequÃªncia (como um combo humano), nunca no mesmo milissegundo. Skill que nÃ£o mostra recarga (ou tecla recusada) tambÃ©m espera o atraso a partir da tecla.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.34) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos ou ouro; o AHK/Linux nÃ£o mudam.

## vtbox.js 3.43.33

- **Skills e buffs em todos os modos, por tecla fÃ­sica:** o Bot Completo agora usa **todos os atalhos da barra que tenham skill alocada** (ordem da barra), e nÃ£o sÃ³ a lista de buffs/skills de Ajustes, disparando a **tecla fÃ­sica** do atalho (`VTAHK.tecla` â†’ AHK `K|vk`, `isTrusted: true` como teclado real); o clique no botÃ£o da barra fica sÃ³ como reserva quando o rÃ³tulo nÃ£o Ã© uma tecla conhecida ou o AHK falha. Antes as skills eram acionadas por clique no botÃ£o.
- **Upar e Chefes + Upar no campo:** durante o farm, as skills/buffs ficam com o bot (uma a cada 0,7â€“1,2 s, pulando as em recarga) e o AutomÃ¡tico do jogo (F) continua ligado; as poÃ§Ãµes seguem com o AutomÃ¡tico. O **Evento** tambÃ©m passa a usar as skills/buffs da barra pelo bot (poÃ§Ãµes, cartas, vendas, ovos e pontos continuam sem aÃ§Ã£o do bot).
- **Tempo de tecla aleatÃ³rio:** `arc-cliques.ahk` e `arc-cliques-linux.py` agora seguram a tecla por um tempo sorteado entre **35 e 95 ms** (antes 18 ms fixos), mais parecido com um toque humano.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.33) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Para o tempo de tecla novo, substitua tambÃ©m `arc-hardening/arc-cliques.ahk` (Windows) e reinicie o AutoHotkey, ou `arc-hardening/arc-cliques-linux.py` (Linux) e reinicie o serviÃ§o. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.32

- **Dungeon: fim das chaves:** quando as chaves do dia acabam, a carta da Dungeon troca **Entrar** por **Sem chaves**; o bot entendia isso como "dungeon bloqueada" e terminava com a mensagem errada. Agora reconhece **Sem chaves** (ou 0 chaves restantes) e termina com **"Acabaram as chaves de hoje."**, como descrito no README.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.32) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.31

- **Dungeon: poÃ§Ã£o de vida 10% mais cedo no chefe (Bot Completo):** o limiar extra de +10% ao enfrentar o chefe sÃ³ valia no bot avulso; no Bot Completo a poÃ§Ã£o esperava o limite normal (65%) e o chefe da Fornalha tirava o resto da vida entre uma poÃ§Ã£o e outra. Agora o limiar do chefe vale tambÃ©m no Bot Completo (limitado a 95%), usando as mesmas poÃ§Ãµes e os mesmos intervalos de 0,7â€“1,2 s.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.31) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.30

- **Compra de poÃ§Ãµes no Magnus falhava com "nÃ£o achei o Magnus em ServiÃ§os":** o bot abria o menu e clicava em ServiÃ§os depois de um tempo fixo (450 ms) e procurava a linha do Magnus com outro tempo fixo (700 ms). Se o menu ainda estava animando, o clique caÃ­a no lugar errado e a compra nÃ£o acontecia â€” na Dungeon ficava sem poÃ§Ãµes de vida e morria nas ondas e no chefe. Agora espera o item ServiÃ§os e a linha do Magnus ficarem visÃ­veis de verdade (atÃ© ~1,2 s e ~2,4 s). Encontrado ao vivo na Fornalha com "Comprar poÃ§Ãµes no Magnus" ligado.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.30) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.29

- **Build 2/3 vazia copia a build atual:** na confirmaÃ§Ã£o **"Build vazia â€” ComeÃ§ar do zero ou copiar a atual?"**, o bot escolhia **ComeÃ§ar do zero**: na Dungeon (que usa a Build 2) o personagem ficava sem habilidades e morria nas ondas e no chefe. Agora escolhe **Copiar a Build atual** (ex.: Build 1 de combate); se a cÃ³pia nÃ£o estiver disponÃ­vel, volta a **ComeÃ§ar do zero**. Encontrado ao vivo na Fornalha de Brasgor.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.29) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em tiers, pontos ou ouro.

## vtbox.js 3.43.28

- **Dungeon: setas iam para o mapa antigo.** Ao entrar na Dungeon, o iframe do campo (`#vtCampo`, mapa da mina/campo anterior) continua na pÃ¡gina, sobreposto pelo iframe da Dungeon. `focarFrameJogo` (ponte AHK) focava `#vtCampo` primeiro: o teclado fÃ­sico ia para o mapa antigo e o herÃ³i **nÃ£o andava** na Dungeon â€” o bot ficava em "indo: alavanca A1" atÃ© pausar por 150 s sem progresso. Agora o iframe visÃ­vel com `VT_MAPA.dungeon` tem prioridade no foco; o resto (campo, mina, Upar) continua igual.
- **Dungeon: entrada com confirmaÃ§Ã£o e Destravar.** Na entrada, se o jogo pedir confirmaÃ§Ã£o ("Entrar na Fornalhaâ€¦?"), o bot confirma em **Ir** em vez de esperar 20 s e tentar de novo. E o relÃ³gio de "parado" do `andaAte` agora sÃ³ reinicia com deslocamento real (3 px): antes, ficar a menos de 26 px do alvo sem conseguir chegar aos 10 px (parede/obstÃ¡culo) zerava o relÃ³gio e o **Destravar** nunca era clicado.
- **Testes de Dungeon:** `dungeon-tumba` (41/41), `dungeon-galeria` (7/7) e `dg-modelo` (13/13) voltaram a passar (VTAHK de teste e chamadas `await` nas funÃ§Ãµes assÃ­ncronas).
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.28) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.27

- **DiÃ¡logo pendente travava a coleta ("preparando CaÃ§ada para a coleta"):** qualquer confirmaÃ§Ã£o aberta na tela (ex.: "Ir para PraÃ§a?") fazia `pararOndasParaAtividade` retornar `false` para sempre, e Minerar (pepita)/MineraÃ§Ã£o pausavam com `Sem resposta em preparando CaÃ§ada para a coleta`. Agora, se o diÃ¡logo nÃ£o Ã© o de parar a CaÃ§ada, o bot clica em **Cancelar** e libera a coleta no tique seguinte; o de parar a CaÃ§ada continua sendo confirmado em **Ir**.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.27) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.26

- **Minerar (pepita)/MineraÃ§Ã£o travados em "preparando CaÃ§ada para a coleta":** o painel da CaÃ§ada fechado continua no DOM com o botÃ£o **Parar caÃ§ada** escondido; `lerCac()` contava esse botÃ£o oculto como CaÃ§ada ativa e `prepararColeta` reabria o painel para sempre atÃ© pausar com `Sem resposta em preparando CaÃ§ada para a coleta`. Agora sÃ³ painÃ©is visÃ­veis contam; com a CaÃ§ada fechada, a coleta Ã© liberada na hora. (Encontrado ao vivo na 3.43.25, que passou a parar a CaÃ§ada no Minerar (pepita).)
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.26) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.25

- **Minerar (pepita) e a CaÃ§ada:** com **Manter a CaÃ§ada ligada** marcado (opÃ§Ã£o que vem do Upar/Chefes), o bot iniciava/retomava a CaÃ§ada (ex.: em Vales Primaveris) enquanto minerava no salÃ£o da mina. Depois de uma troca de servidor, o jogo passou a responder **"VocÃª precisa de uma picareta: fale com o Grumbar, na PraÃ§a."** a cada clique no Ferro, mesmo com a Picareta de Ferro na ficha, e o bot ficava em "sem XP Â· aguardando as jazidas renascerem" atÃ© pausar. AlÃ©m disso, ao tentar parar a CaÃ§ada pelo salÃ£o, sÃ³ encontrava o botÃ£o compacto **Parar** (`.vlb-parar`) na Pescaria e pausava em `Sem resposta em preparando CaÃ§ada para a coleta`. Agora o Minerar (pepita) para a CaÃ§ada antes de minerar, usa o botÃ£o compacto Parar em qualquer atividade e nÃ£o religa a CaÃ§ada durante a coleta; a preferÃªncia salva continua valendo em MineraÃ§Ã£o, Chefes + MineraÃ§Ã£o e Upar.
- **Pepita creditada na troca de servidor:** o ouro Ã© o mesmo da conta entre servidores; a Ãºltima leitura da carteira Ã© mantida na troca do Minerar (pepita), entÃ£o uma pepita creditada enquanto o HUD ainda estÃ¡ carregando nÃ£o se perde mais na contagem.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.25) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.24

- **Build vazia (Build 2/3) na troca de build:** ao ativar uma Build 2/3 ainda vazia, o jogo pergunta **"Build vazia â€” ComeÃ§ar do zero ou copiar a atual?"** antes de trocar. O bot nÃ£o respondia esse aviso e pausava com `Sem resposta em preparando build. Confira o jogo.` em Pescaria, MineraÃ§Ã£o, Minerar (pepita) e Dungeon. Agora ele escolhe **ComeÃ§ar do zero** (o mesmo critÃ©rio da preparaÃ§Ã£o de build jÃ¡ existente) e conclui a troca. Encontrado ao vivo no Minerar (pepita) com a Build 2 vazia.
- **Testes do Bot de Chefes:** o harness de `bot-chefes-farm.test.cjs` agora fornece o `VTAHK` de teste; o arquivo passa inteiro (49/49, antes 16/32) e ganhou o caso da Build vazia.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.24) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds jÃ¡ montadas, tiers, pontos ou ouro.

## vtbox.js 3.43.23

- **Minerar (pepita) â€” contagem de pepitas:** antes uma pepita registrada bloqueava qualquer outra por 10 s e um Ãºnico crÃ©dito na carteira sÃ³ era aceito se fosse exatamente 8, 11, 14 ou 25 mil; dois prÃªmios prÃ³ximos (ou somados no mesmo crÃ©dito, ex.: 33.000 = 25.000 + 8.000) podiam passar batido e o bot ia alÃ©m do limite diÃ¡rio. Agora cada pepita conta, inclusive quando o crÃ©dito soma duas ou trÃªs e quando chegam em sequÃªncia; no fallback pelo chat, cada valor da mensagem conta. Outros ganhos de ouro e o conserto continuam fora da conta.
- **Minerar (pepita) â€” menos tempo parado apÃ³s troca de servidor:** a ficha de profissÃ£o Ã© do personagem, nÃ£o do servidor. O bot deixa de reabrir **ProfissÃµes** sÃ³ porque trocou de servidor (inclusive quando a troca estava indisponÃ­vel) e volta a mirar o Ferro da tela nova cerca de 2 s mais cedo; XP e durabilidade continuam sendo medidos a partir da Ãºltima ficha real e a releitura de 30 s segue valendo.
- **Testes de MineraÃ§Ã£o/Pescaria:** os testes de `mineracao-ouro`, `mineracao-interface`, `mina-percurso`, `conserto-osric`, `chefes-mineracao`, `chefes-mineracao-janelas` e `pesca` agora definem o `VTAHK` de teste (como `farm-janelas`/`unificado` jÃ¡ faziam) e voltam a passar; novos testes cobrem a contagem de pepitas e a ficha apÃ³s troca.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.23) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos ou ouro; o OCR local nÃ£o muda.

## vtbox.js 3.43.22

- **CAPTCHA pausava o prÃ³prio observador:** ao detectar o desafio, o observador desliga o bot com um clique fÃ­sico no botÃ£o de ligar; esse clique era lido como clique do operador (`pausa_pelo_operador`), o ensaio congelava em "Pausado pelo operador" e o OCR sÃ³ era usado se alguÃ©m clicasse **Retomar**. Agora o clique que o prÃ³prio observador dÃ¡ no botÃ£o nÃ£o conta como pausa do operador; cliques manuais no botÃ£o (e F8) continuam pausando o ensaio como antes. `definirPausa` tambÃ©m nÃ£o registra retomada quando o ensaio jÃ¡ nÃ£o estava pausado.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.22) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions` (mantenha o modo do desenvolvedor ligado). Sem mudanÃ§as em builds, tiers, pontos ou ouro; o OCR local nÃ£o precisa de nova alteraÃ§Ã£o alÃ©m do `captcha_solver.py` da 3.43.21.

## vtbox.js 3.43.21

- **CAPTCHA nÃ£o resolvido na extensÃ£o:** o OCR respondia **403 `unauthorized`** a todo `/solve` enviado pela ponte da extensÃ£o, porque o service worker manda `Origin: chrome-extension://<id>` e o servidor local sÃ³ aceitava `https://arcmmo.com` e `https://www.arcmmo.com`. O painel mostrava "OCR local pronto, sem chave", mas cada leitura caÃ­a em `erro_no_servico_ocr` e o bot pausava no CAPTCHA. `audit/captcha_solver.py` agora aceita tambÃ©m a origem `chrome-extension://<32 letras>`; pedidos de outras origens continuam recusados.
- **Mapa do Mundo â€” ficha "VocÃª estÃ¡ aqui":** ao abrir o Mapa do Mundo, o jogo mostra a ficha do mapa atual (`#amuFicha`) como uma camada de tela cheia por cima da lista de mapas; o clique no item de destino caÃ­a nessa camada e o mapa continuava em "VocÃª estÃ¡ aqui". O bot agora fecha a ficha (`.amf-x`) antes de escolher o mapa na lista. Antes ele repetia `indo para <mapa> Ã—N` sem sair da PraÃ§a.
- **Para atualizar:** substitua `audit/captcha_solver.py` na cÃ³pia em uso (ex.: `audit/` do seu BOT) e reinicie o OCR local (feche o processo antigo e rode `iniciar_ocr.py`/`Iniciar-OCR.bat`); a correÃ§Ã£o sÃ³ vale no processo novo. Atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.21) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## vtbox.js 3.43.20

- **AutomÃ¡tico na cidade:** com o personagem na **PraÃ§a** (cidade), o bot deixava o AutomÃ¡tico (F) ligado e o jogo ficava atacando os **bonecos de treino** â€” por exemplo, ao voltar de chefe ou arena. Agora, na PraÃ§a, o bot desliga o AutomÃ¡tico e nÃ£o religa enquanto estiver na cidade; ao entrar em campo ou arena ele volta normalmente.
- **Mapa "VocÃª estÃ¡ aqui":** se a tela do Mapa do Mundo jÃ¡ mostrar o destino como "VocÃª estÃ¡ aqui" (ex.: logo apÃ³s vencer um chefe de progressÃ£o, que leva ao mapa novo), o bot considera que jÃ¡ chegou, em vez de registrar `Teleporte Â· <mapa> bloqueado: VocÃª estÃ¡ aqui` e tentar de novo.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.20) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds ou tiers.

## vtbox.js 3.43.19

- **Pontos em Chefes + Upar:** com a janela **Combate ao Chefe** aberta no campo (esperando favorito), ela fica por cima dos atalhos **Pts. de atributo livres** e **Pts. de hab. livres**: o clique fÃ­sico caÃ­a na janela e a distribuiÃ§Ã£o repetia `janela indisponÃ­vel ou ediÃ§Ã£o pendente` a cada 30 s, deixando pontos parados. Agora, quando o atalho estÃ¡ coberto, o bot dispara o clique direto no atalho; a ficha e a janela de Habilidades abrem por cima da janela de chefes e compram normalmente. Sem mudanÃ§a no clique fÃ­sico quando o atalho estÃ¡ livre.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.19) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds ou tiers.

## vtbox.js 3.43.18

- **Janelas esquecidas abertas:** quando o **Mapa do Mundo**, o **Ranking**, o **menu (Esc)**, a ficha de **Atributos**, **Habilidades**, o livro de **MissÃµes** ou **Conquistas** ficam abertos sobre o jogo, o bot fecha a janela sozinho antes de continuar (no ciclo do Upar e do farm de poÃ§Ãµes). Antes, uma janela aberta por engano bloqueava os atalhos de pontos: a distribuiÃ§Ã£o repetia "janela indisponÃ­vel" / "prÃ©via divergente", os pontos ficavam parados e o bot parecia travado. NÃ£o fecha nada durante luta, viagem ou arena.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.18) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds ou tiers.

## vtbox.js 3.43.17

- **Farm de poÃ§Ãµes sem ouro avanÃ§a a progressÃ£o do mapa:** quando o mapa do nÃ­vel estÃ¡ preso a um chefe de progressÃ£o (ex.: Vale Sereno exige derrotar Thornmaw, em Bosque das Miragens), o farm forÃ§ado enfrenta os chefes pendentes em ordem (Krolgar â†’ Skarwing â†’ Thornmaw) e sÃ³ entÃ£o sobe para o mapa do nÃ­vel. Antes ficava no mapa liberado mais baixo (Clareira do Alvorecer) com puniÃ§Ã£o de XP. Durante a luta o bot espera, com AutomÃ¡tico e cura ligados, e retoma o farm depois.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.17) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds ou tiers.

## vtbox.js 3.43.16

- **Farm de poÃ§Ãµes sem ouro sÃ³ muda para mapa liberado:** a subida de mapa pelo nÃ­vel (3.43.14) agora sÃ³ escolhe mapas jÃ¡ abertos no jogo. Se o mapa do nÃ­vel estiver preso a um chefe de progressÃ£o (ex.: Bosque das Miragens pede derrotar Skarwing), o farm segue no melhor mapa liberado em vez de repetir "indo paraâ€¦" sem sair do lugar. Os chefes de progressÃ£o continuam com o Upar normal quando o farm termina.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.16) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds ou tiers.

## vtbox.js 3.43.15

- **MissÃµes e conquistas no Upar e no Chefes + Upar:** ao iniciar nesses modos, o bot entrega as missÃµes prontas (inclusive durante o farm automÃ¡tico de poÃ§Ãµes, quando antes elas ficavam para depois) e abre **Menu â†’ Conquistas** para receber o que jÃ¡ estÃ¡ pronto em cada categoria (**Coletar tudo**) e o **baÃº de nÃ­vel** do rodapÃ©, que paga presa e ouro. A verificaÃ§Ã£o das conquistas se repete a cada **30 minutos** e sÃ³ abre a janela quando o jogo informa que hÃ¡ algo pronto. NÃ£o persegue conquista nova, nÃ£o muda os pontos escolhidos e fecha a janela e os avisos do jogo no fim. Evento e os demais modos nÃ£o mudam.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.15) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds ou tiers; os baÃºs de conquista creditam ouro e presa conforme as regras do jogo.

## vtbox.js 3.43.14

- **Vendas tambÃ©m no Upar, no farm de poÃ§Ãµes e na Dungeon:** a rodada de vendas (**Anunciar no Valtor** e **Vender no Ferreiro**, conforme **Vendas â†’ Perfil deste personagem** e **Vender a cada**, mÃ­nimo de 3 min) agora tambÃ©m roda na manutenÃ§Ã£o desses modos, fora das lutas. Antes sÃ³ rodava nos modos de Chefes: em Upar e no farm de poÃ§Ãµes a mochila acumulava itens e o ouro ficava em 0. Por isso as habilidades que custam ouro (Ritmo de CaÃ§a R1, 150 ouro, e as seguintes) ficavam sem compra, com pontos parados, e as poÃ§Ãµes "acabando e sem ouro" mantinham o farm forÃ§ado. Chefes globais, Chefes + Upar, Chefes + MineraÃ§Ã£o, Chefes + Pescaria e Chefes + Dungeon continuam iguais; SobrevivÃªncia, Pescaria e MineraÃ§Ã£o seguem sem vendas automÃ¡ticas.
- **Farm de poÃ§Ãµes sem ouro acompanha o nÃ­vel:** o farm forÃ§ado por falta de ouro escolhia o mapa na largada e ficava nele. Agora ele sobe para o mapa do nÃ­vel atual quando o personagem passa da faixa (ex.: Clareira do Alvorecer 1â€“10 â†’ Trilha dos Ventos 11â€“16 â†’ Bosque das Miragens 17â€“23 â†’ â€¦), mantendo a meta de 250 poÃ§Ãµes de cada tipo. O mapa novo fica salvo e sobrevive Ã  recarga.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.14) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds ou tiers. O ouro das vendas passa a ser gasto nas regras atuais de poÃ§Ãµes e habilidades/maestrias (a partir de 150 ouro por maestria na Build 1, e compra de poÃ§Ãµes quando **Comprar poÃ§Ãµes** estiver ligado).

## Sem versÃ£o

- **Cliques fÃ­sicos no Linux:** [arc-hardening/arc-cliques-linux.py](arc-hardening/arc-cliques-linux.py) Ã© o equivalente do `arc-cliques.ahk` no Linux: escuta `127.0.0.1:8766` com o mesmo protocolo (`GET /ping`, `POST /acao` para clique esquerdo/direito e tecla/tecla segurada) usando `xdotool` (X11/XWayland, com ativaÃ§Ã£o da janela pelo tÃ­tulo) ou `ydotool` (Wayland nativo). O bot nÃ£o mudou: continua testando a porta 8766 e usa o serviÃ§o que responder, sem detectar sistema operacional. [Iniciar-Bot.sh](Iniciar-Bot.sh) sobe cliques fÃ­sicos e OCR juntos; sem `xdotool`/`ydotool` o bot segue no fallback sintÃ©tico. InstruÃ§Ãµes e calibraÃ§Ã£o de escala em **Cliques fÃ­sicos no Linux** no README. Sem mudanÃ§a na versÃ£o do userscript.
- **`Iniciar-Bot.bat` (Windows):** inicia o `arc-hardening/arc-cliques.ahk` com AutoHotkey v2 e reutiliza ou sobe o OCR local (`Iniciar-OCR.bat`) em um Ãºnico duplo clique. Se o `.venv-audit` nÃ£o existir, mostra os comandos de preparaÃ§Ã£o. **`Instalar-Autostart-Bot.bat`** cria o atalho `ARC Bot.lnk` em `shell:startup` para subir AHK + OCR junto com o Windows. Sem mudanÃ§a na versÃ£o do userscript.

## vtbox.js 3.43.13

- **Cliques fÃ­sicos no Chrome de verdade:** na extensÃ£o, todas as chamadas `GM_xmlhttpRequest` passam a ir pelo `bridge.js` + `background.js` (service worker), inclusive o ping/aÃ§Ã£o do AHK (`127.0.0.1:8766`), o `/solve` do OCR e o `ntfy.sh`. Antes o XHR da pÃ¡gina era bloqueado pela CSP do `/jogar`; o AHK ficava offline e todo clique saÃ­a sintÃ©tico (`isTrusted:false`), que o jogo registra como `real:0` no `/api/log`. O manifest da extensÃ£o sobe para **1.2.0** com permissÃµes para `8766`, `localhost` e `ntfy.sh`. Mantenha `arc-cliques.ahk` rodando; `VTAHK._estado().online` deve ficar `true`.
- **Humanizador:** agora tambÃ©m faz as pausas humanas curtas durante a atividade `pocoes` (farm automÃ¡tico de poÃ§Ãµes), fora de arena/chefe.
- **Farm sem ouro:** o farm automÃ¡tico de poÃ§Ãµes escolhe o mapa mais prÃ³ximo do nÃ­vel atual em vez de sempre a Clareira do Alvorecer; evita um personagem de Nv 20+ preso em mapa Nv 1â€“10.
- **Menos assinaturas na pÃ¡gina:** os globais do bot (`VTAHK`, `VTRuntime`, `ARCCompleto*`, `GM_*`, `unsafeWindow`) deixam de aparecer em `Object.keys(window)`.
- **Grupo:** comparaÃ§Ã£o de servidor de membros agora normaliza nome/id com `servidorMembro` em `lerMembros` e `convocarPtFixa`.
- **Para atualizar:** atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.13) no Tampermonkey, ou rode `python renomear.py` e recarregue a vtbox em `chrome://extensions` (manifest **1.2.0**). Mantenha o `arc-cliques.ahk` aberto para cliques `isTrusted`. Sem mudanÃ§as em builds ou tiers; gastos de pontos/ouro seguem as regras atuais.

## vtbox.js 3.43.12

- **Pontos durante o farm de poÃ§Ãµes no Upar:** quando o modo base Ã© Upar e o farm automÃ¡tico de poÃ§Ãµes assume a atividade (`pocoes`), o bot continua distribuindo pontos de atributo e habilidade conforme o preset escolhido. Antes a distribuiÃ§Ã£o parava enquanto o farm de poÃ§Ãµes estava ativo e os pontos acumulavam.
- A regra continua restrita ao Upar (`modoBase === 'upar'`); Evento, Dungeon, MineraÃ§Ã£o, Pescaria, SobrevivÃªncia, o preset Manual e build divergente permanecem sem distribuiÃ§Ã£o.
- Em Upar, atributos e habilidades podem ser gastos durante o farm de poÃ§Ãµes; **Farm Â· INT â†’ VIT + habilidades** continua sendo o Ãºnico preset que altera atributos.
- **Para atualizar:** instale ou atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.12) no Tampermonkey, ou rode `python renomear.py` para regenerar o bundle da extensÃ£o e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em tiers ou receitas.

## vtbox.js 3.43.11

- **Humanizador mais seguro:** o fallback sintÃ©tico sÃ³ humaniza os eventos criados pelo prÃ³prio bot, preserva as coordenadas informadas (`clientX/clientY`), usa `pointerId: 1` e o init completo de `MouseEvent`/`PointerEvent`. O patch global de `EventTarget.prototype.dispatchEvent` deixa de ficar ativo depois do fallback.
- **Pausa do humanizador:** sÃ³ acontece em espera/upar fora de chefe, dungeon, pesca, mineraÃ§Ã£o e SobrevivÃªncia; nÃ£o grava mais `ligado=false` em `vtCfg` (uma recarga durante a pausa nÃ£o desliga o bot). Vida e Mana voltam a usar o valor salvo em `vtCfg` como base: o humanizador varia o limite efetivo sem alterar o objeto de configuraÃ§Ã£o.
- **CAPTCHA:** o observador reconhece o desafio tambÃ©m em iframe e com o texto do bot legado, nÃ£o fica mais preso em `aguardando_novo_captcha` em Upar/Pescaria/Farm de poÃ§Ãµes, dÃ¡ 20 s de espera quando o desafio ainda estÃ¡ aberto e zera as tentativas/flags apÃ³s o sucesso.
- **Ponte da extensÃ£o:** o fallback de `GM_xmlhttpRequest` passa a expor `responseHeaders`, e a leitura de comandos usa o relÃ³gio local quando o cabeÃ§alho `Date` nÃ£o Ã© exposto; os comandos antigos do ntfy (mais de 10 min) voltam a ser ignorados na extensÃ£o.
- **Build:** a ponte AHK virou `unificado/ponte-ahk.js` e Ã© incluÃ­da por `unificado/build.py`; as alteraÃ§Ãµes de clique fÃ­sico foram portadas para os mÃ³dulos de origem, e `python unificado/build.py --check` volta a passar.
- **Para atualizar:** instale ou atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.11) no Tampermonkey, ou rode `python renomear.py` para regenerar o bundle da extensÃ£o e recarregue a vtbox em `chrome://extensions`. Sem mudanÃ§as em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.10

- **Cliques e teclas fÃ­sicos via AutoHotkey:** a `arc-hardening/vtbox.js` agora envia os cliques, cliques direitos e teclas para `arc-hardening/arc-cliques.ahk` em `http://127.0.0.1:8766`, e o AHK executa o clique/tecla fÃ­sico (`isTrusted`). Se o AHK nÃ£o estiver rodando ou nÃ£o responder em 500 ms, o bot usa o evento sintÃ©tico antigo como fallback. Downloads, importaÃ§Ã£o de arquivo e `document.body.click()` continuam sintÃ©ticos. Para usar, execute `arc-cliques.ahk` junto do jogo; sem mudanÃ§as em builds, tiers, pontos ou gastos de ouro.
- **Ponte AHK â€” espera curta e foco do frame:** depois do clique fÃ­sico, `pararBot`, `botaoHud` e `entrar` agora fazem polling do estado esperado por atÃ© 300 ms, sem travar se nÃ£o chegar. As teclas fÃ­sicas confirmam o foco no iframe do jogo (`#vtCampo` ou frame com `VT_MP`/`VT_MAPA`) antes de enviar e tiram o foco de campos do painel, para a tecla nÃ£o se perder no frame errado. Sem mudanÃ§as em builds, tiers, pontos ou gastos de ouro.
- **Para atualizar:** instale ou atualize `arc-hardening/vtbox.js` (versÃ£o 3.43.10) no Tampermonkey e recarregue o jogo. Se for usar os cliques fÃ­sicos, mantenha `arc-cliques.ahk` rodando.

## vtbox.js 3.43.9

- **Pescaria na segunda passagem:** depois de fisgar, o bot deixa a agulha cruzar a faixa verde uma vez inteira e puxa quando ela volta. Antes, puxava assim que ela entrava na faixa. Se perder a segunda passagem, tenta a terceira, que Ã© a Ãºltima antes de o peixe escapar.
- Vale em todos os modos que pescam: Pescaria, Chefes + Pescaria e Minerar (pepita). Cada peixe demora alguns segundos a mais. O clique em FISGAR continua imediato, porque o jogo sÃ³ dÃ¡ uma chance.
- Para usar, atualize o `vtbox.js` e recarregue o jogo. Sem mudanÃ§as em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.8

- **Farm sÃ³ com o AutomÃ¡tico do jogo:** em Upar e Chefes + Upar, enquanto o personagem farma, o bot nÃ£o clica mais em habilidades, buffs, cartas do GrimÃ³rio nem poÃ§Ãµes. Tudo fica com o AutomÃ¡tico do jogo (F), no tempo normal dele. O bot continua ligando o F quando ele desliga.
- **Luta com chefe:** em chefe global ou de mapa, o bot volta a usar habilidades e poÃ§Ãµes, com o intervalo sorteado de 0,7 s a 1,2 s. Ali o jogo deixa a poÃ§Ã£o manual.
- **Configure antes de usar:** no farm, valem os limites de poÃ§Ã£o do **RobÃ´ do jogo**, e nÃ£o os de **Ajustes â†’ PoÃ§Ãµes**. Confira se a poÃ§Ã£o automÃ¡tica estÃ¡ ligada lÃ¡.
- Os demais modos nÃ£o mudam. Para usar, atualize o `vtbox.js` e recarregue o jogo. Sem mudanÃ§as em builds, tiers ou pontos. O consumo de poÃ§Ãµes no farm passa a depender do RobÃ´.

## vtbox.js 3.43.7

- **PoÃ§Ãµes sem repetiÃ§Ã£o rÃ¡pida:** depois de cada poÃ§Ã£o, o bot espera um intervalo sorteado entre 0,7 s e 1,2 s antes de beber outra do mesmo tipo. Vida, mana e resistÃªncia contam separadas. Vale em todos os modos, inclusive na Dungeon. Antes, o mÃ­nimo era de 100 ms, ou 50 ms para vida em chefes T3+.
- **AtenÃ§Ã£o em lutas pesadas:** a cura fica mais lenta, principalmente em chefes T3+. Se o personagem morrer mais nesses chefes, aumente **Vida T3** em **Ajustes â†’ PoÃ§Ãµes** para beber mais cedo. No `vtbox.js`, o humanizador ajusta **Vida** e **Mana** sozinho, entÃ£o mudar esses dois campos nÃ£o tem efeito duradouro.
- **GravaÃ§Ã£o de Dungeon:** a ajuda durante a gravaÃ§Ã£o passa a usar o mesmo intervalo em poÃ§Ãµes e habilidades. Ela tinha ficado de fora da 3.43.6.
- Para usar, atualize o `vtbox.js` e recarregue o jogo. Sem mudanÃ§as em builds, tiers ou pontos. O consumo de poÃ§Ãµes, e o ouro gasto na reposiÃ§Ã£o, pode diminuir.

## vtbox.js 3.43.6

- **Habilidades sem repetiÃ§Ã£o rÃ¡pida:** em todos os modos, inclusive Upar, o bot espera um intervalo sorteado entre 0,7 s e 1,2 s depois de cada buff ou habilidade. Antes, tentava a cada 100 ms. Ele continua usando sÃ³ o que estÃ¡ fora de recarga na barra. O texto do painel, em **Modo**, mostra o novo intervalo.
- As cartas do GrimÃ³rio e as poÃ§Ãµes nÃ£o mudam. No Evento, o bot continua sem usar habilidades.
- Para usar, atualize o `vtbox.js` e recarregue o jogo. Sem mudanÃ§as em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.5

- **AtualizaÃ§Ã£o pelo Tampermonkey:** o cabeÃ§alho do `vtbox.js` agora informa o endereÃ§o de atualizaÃ§Ã£o (`@updateURL` e `@downloadURL`), na branch `hardening`. O Tampermonkey passa a buscar as prÃ³ximas versÃµes por ele, conforme o intervalo de verificaÃ§Ã£o configurado.
- Quem usa uma versÃ£o anterior precisa instalar a 3.43.5 uma Ãºltima vez: **Tampermonkey â†’ UtilitÃ¡rios â†’ Importar da URL**, com o RAW de `arc-hardening/vtbox.js`. Depois, recarregue o jogo. O bot nÃ£o muda. Sem mudanÃ§as em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.4

- **HorÃ¡rio dos chefes em Chefes + Upar:** dois campos novos, inÃ­cio e fim, em **Modo â†’ Chefes + Upar**. Dentro do horÃ¡rio, o modo funciona como antes. Fora dele, sÃ³ faz farm e nÃ£o procura chefes, nem T3/Evento. Vale todo dia, no horÃ¡rio de BrasÃ­lia, e aceita virar a meia-noite.
- Com os campos vazios (padrÃ£o), nada muda. O modo Upar e os demais modos nÃ£o mudam.
- Para usar, atualize o `vtbox.js`, preencha os dois campos e clique em **Aplicar modo e recarregar**. Sem mudanÃ§as em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.3

- **OCR local em subdomÃ­nios:** a consulta de saÃºde do OCR passa pela ponte da extensÃ£o tambÃ©m em `www.arcmmo.com` e nos demais subdomÃ­nios. Antes, sÃ³ funcionava em `https://arcmmo.com`. A ponte exige HTTPS. Em HTTP, a consulta segue direta, como antes, e o console mostra um aviso.
- `GM_info.script.version` da extensÃ£o passa a mostrar a mesma versÃ£o do cabeÃ§alho e do painel, em vez de 1.0.0 fixo.
- ExtensÃ£o vtbox 1.1.0. Para atualizar, recarregue a vtbox em `chrome://extensions` e atualize a aba do jogo. Sem mudanÃ§as em builds, tiers, pontos ou gastos de ouro.

## vtbox.js 3.43.2

- O painel e o cabeÃ§alho do Tampermonkey passam a usar a mesma versÃ£o definida em `renomear.py`. Atualize pelo RAW de `arc-hardening/vtbox.js` e recarregue o jogo.

## vtbox.js 3.43.1

- O arquivo gerado por `renomear.py` agora comeÃ§a com os metadados do userscript, seguidos pelo shim, pelo bot e pelo humanizador. Para atualizar no Tampermonkey, use `arc-hardening/vtbox.js` e confira a versÃ£o 3.43.1 no painel. O script fonte permanece na versÃ£o 3.43.0.

## Sem versÃ£o

- **Limite conhecido do OCR:** a leitura de imagem (`/solve`) nÃ£o passa pela ponte da extensÃ£o, e o servidor local sÃ³ aceita `https://arcmmo.com` e `https://www.arcmmo.com`. Em outro subdomÃ­nio, o painel pode mostrar **pronto, sem chave** e a leitura falhar. Use um desses dois endereÃ§os. O limite Ã© do servidor local, nÃ£o do script: a lista de origens fica em `audit/captcha_solver.py`, linha 23 (`origin_allowed`). Uma correÃ§Ã£o futura deve ser feita no servidor, nÃ£o no `vtbox.js`.
- Em conflito de merge em `vtbox.version` ou `arc-hardening/vtbox.js`, mantenha o maior nÃºmero em `vtbox.version` e reconstrua com `python renomear.py`. Nunca resolva o bundle na mÃ£o.
- A versÃ£o do `manifest.json` fica em paralelo Ã  do build e sÃ³ sobe, Ã  mÃ£o, quando mudam `manifest.json`, `bridge.js` ou `background.js`.
- Sem `vtbox.version`, `renomear.py` avisa e recria o contador a partir da versÃ£o do Ãºltimo bundle ou, na falta dele, do userscript original.
- Cada execuÃ§Ã£o bem-sucedida de `python renomear.py` incrementa o Ãºltimo nÃºmero de `vtbox.version` e usa a mesma versÃ£o no cabeÃ§alho e no painel. Ao publicar um build, inclua o contador e `arc-hardening/vtbox.js` no mesmo commit.
- O shim de `vtbox.js` agora preserva as APIs GM e `unsafeWindow` do Tampermonkey. Reinstale o arquivo atualizado para aplicar a correÃ§Ã£o na versÃ£o 3.43.1.
- Removida a regra do `.gitignore` para `arc-hardening/vtbox.js`. O arquivo jÃ¡ estava versionado e permanece na versÃ£o 3.43.1.
- O painel do OCR agora distingue permissÃµes locais pendentes ou bloqueadas de falhas de conexÃ£o. A indicaÃ§Ã£o de serviÃ§o pronto continua exigindo uma resposta vÃ¡lida de `/health`.
- Na vtbox, a consulta local `GET /health` passa pela ponte e pelo service worker. O painel recebe a resposta completa, incluindo `auth_required`. Os POSTs e as demais chamadas continuam no XHR original.
- O gerador incorpora a correÃ§Ã£o a cada execuÃ§Ã£o e verifica os arquivos da ponte antes de substituir o bundle. Para atualizar, rode `python renomear.py`, recarregue a vtbox em `chrome://extensions` e atualize a aba do jogo.

## 3.43.0

- **Novo modo Evento:** upa no campo com o mesmo motor do Upar e o AutomÃ¡tico nativo. NÃ£o usa poÃ§Ãµes, skills, buffs, cartas, vendas, ovos nem distribuiÃ§Ã£o de pontos pelo bot, mesmo com essas opÃ§Ãµes ligadas globalmente.
- A busca Ã© exclusiva da aba **Evento**, sem prioridade de Favoritos ou T3. O bot entra somente com **HP < 90%**: 89% entra, 90% nÃ£o. Entre os bosses, o campo continua farmando.
- O modo tem build prÃ³pria (padrÃ£o Build 1) e nÃ£o oferece pontos ou mapa fixo. CAPTCHA, conexÃ£o e as regras normais de grupo do Upar permanecem ativos.
- Atualize o Completo, escolha **Modo â†’ Evento**, aplique e ligue. Chefes 2.17.0 e Upar 0.34.0 incluÃ­dos. Testes cobrem o painel, entrada no limite, ausÃªncia de aÃ§Ãµes automÃ¡ticas e uso do AutomÃ¡tico nativo. A entrada real ainda precisa de um Evento disponÃ­vel no jogo.

## 3.42.3

- **Minerar (pepita) troca de servidor sÃ³ com a tela vazia:** antes, um Ferro que estava sendo minerado por outro jogador, recÃ©m-minerado ou com o clique recusado contava como "acabou", e o bot trocava de servidor com Ferro ainda na tela. Agora espera enquanto houver Ferro na tela e sÃ³ troca depois de 4 s sem nenhum. Se o Ferro da tela ficar indisponÃ­vel por 90 s seguidos, troca mesmo assim.
- Atualize o Bot Completo e recarregue. Sem mudanÃ§as em builds, tiers, pontos ou gastos de ouro.

## 3.42.2

- **Minerar (pepita) fica na entrada da mina, no Ferro:** o modo minera sÃ³ o Ferro Nv 1 que aparece na tela da entrada, perto do Osric, em vez de atravessar a mina atrÃ¡s de Prata e outras jazidas maiores. O Ferro Ã© o mais rÃ¡pido e o mais comum, e cada jazida terminada Ã© uma chance de pepita.
- Quando o Ferro da tela acaba, o bot troca de servidor e recomeÃ§a na entrada, em loop, mesmo com **Trocar servidor apÃ³s varrer a regiÃ£o** desmarcado (sÃ³ neste modo). Fica ao menos 20 s em cada servidor. Se a troca nÃ£o estiver disponÃ­vel (por exemplo, em grupo), volta Ã  entrada e espera o Ferro reaparecer.
- Os modos MineraÃ§Ã£o e Chefes + MineraÃ§Ã£o continuam como estavam.
- Atualize o Bot Completo e recarregue. Sem mudanÃ§as em builds, tiers, pontos ou gastos de ouro.

## 3.42.1

- **Conserto com Osric no visual HD2D:** com o visual novo do jogo (cÃ¢mera 3D) e janelas grandes, o clique gravado do visual antigo caÃ­a fora do Osric, e o bot pausava com "O painel do Osric nÃ£o abriu apÃ³s 5 tentativas". Agora o ponto do Osric Ã© calculado pela cÃ¢mera do prÃ³prio jogo. Testado no jogo de duas posiÃ§Ãµes diferentes, com o painel do Ferreiro abrindo nas duas.
- Atualize o Bot Completo e recarregue. Sem mudanÃ§as em builds, tiers, pontos ou gastos de ouro.

## 3.42.0

- **Minerar (pepita) sem ouro:** quando a picareta quebra e falta ouro para o conserto, o bot confere as minhocas. Com mais de 100, pesca atÃ© acabar e volta a minerar sozinho (o painel mostra **Minerar (pepita) â†’ Pescaria**). Sem minhocas, ou se depois da pescaria ainda faltar ouro, desliga e manda aviso no celular. Uma nova ida Ã  pescaria sÃ³ acontece 15 minutos depois da anterior.
- Atualize o Bot Completo e recarregue. Sem mudanÃ§as em builds, tiers, pontos ou gastos de ouro.

## 3.41.0

- **Novo modo Minerar (pepita):** minera para ganhar pepitas de ouro (8, 11, 14 ou 25 mil cada, atÃ© 10 por dia no jogo). O bot conta cada pepita pelo ouro que entra na carteira, prioriza a pepita que nasce no chÃ£o e, ao completar as 10 do dia ou quando o jogo avisar que acabaram, desliga e manda aviso no celular. O painel mostra **pepitas hoje N/10**. A contagem Ã© por personagem e volta a zero Ã  meia-noite de BrasÃ­lia.
- MineraÃ§Ã£o tambÃ©m registra no log cada pepita reconhecida pela carteira.
- Chefes 2.16.8: a CaÃ§ada Ã© tratada no novo modo como na MineraÃ§Ã£o.
- Atualize o Bot Completo, escolha **Minerar (pepita)** em Modo e clique em **Aplicar modo e recarregar**. Sem mudanÃ§as em builds, tiers, pontos ou gastos de ouro.

## 3.40.3

- **Conserto com Osric:** antes de clicar em **Consertar**, o bot compara o preÃ§o com o ouro da carteira. Sem saldo, nÃ£o clica, nÃ£o volta ao Osric a cada ciclo e avisa quanto falta (antes clicava, o jogo recusava e o bot ficava preso esperando a confirmaÃ§Ã£o).
- **MineraÃ§Ã£o e Chefes + MineraÃ§Ã£o:** sem XP no campo, o bot refaz a leitura e espera 2 minutos para as jazidas renascerem, atÃ© trÃªs vezes, antes de pausar. As tentativas em que o jogo avisa "essa jazida nÃ£o estÃ¡ cedendo" nÃ£o contam como campo esgotado, e a rocha que falhou fica de lado por 1 minuto. O aviso aparece atÃ© no Ferro Nv 1, entÃ£o nenhum tipo de minÃ©rio Ã© descartado.
- **Chefes + MineraÃ§Ã£o:** uma suspensÃ£o da mineraÃ§Ã£o nÃ£o dura mais atÃ© vocÃª pausar e ligar. Os chefes seguem, e a mineraÃ§Ã£o tenta de novo depois de 10 minutos. Sem ouro para o conserto, a nova tentativa espera a carteira cobrir o preÃ§o.
- **Pepitas de ouro:** uma pepita no chÃ£o tem prioridade sobre qualquer jazida, e as pepitas que caem ao terminar uma jazida aparecem no registro e no resumo da MineraÃ§Ã£o.
- Atualize o Bot Completo e recarregue. Sem mudanÃ§as em builds, tiers, pontos ou outros gastos de ouro.

## 3.40.2

- **MinÃ©rio Â· nÃ­vel mÃ¡ximo** em Modo. Escolha AutomÃ¡tico (padrÃ£o, usa a profissÃ£o) ou um Nv de 1 a 100. O limite selecionado restringe as jazidas e a regiÃ£o de busca, e tambÃ©m vale para coletas oportunistas no Upar. A autorizaÃ§Ã£o continua limitada pelo nÃ­vel real da profissÃ£o.
- **MineraÃ§Ã£o e Chefes + MineraÃ§Ã£o:** uma jazida sem movimento, barra ou recompensa libera a tentativa em cerca de 2,2 s e fica temporariamente bloqueada para procurar outra. Se o deslocamento ou a leitura do campo falhar, o bot refaz o percurso ou reconecta o radar. Um aviso antigo de coleta sem barra deixa de bloquear a busca apÃ³s 20 s.
- Depois de uma troca de servidor indisponÃ­vel, o bot volta a varrer o servidor atual enquanto aguarda a prÃ³xima oportunidade. A coleta com barra ativa, os reparos e a prioridade dos favoritos continuam protegidos. A coleta oportunista tambÃ©m encerra antes uma tentativa sem resposta.
- Atualize o Bot Completo, selecione o limite em Modo e clique em Aplicar modo e recarregar. Sem mudanÃ§as em builds, tiers, distribuiÃ§Ã£o de pontos ou gastos de ouro.

## 3.40.1

- **MineraÃ§Ã£o e Chefes + MineraÃ§Ã£o:** a autorizaÃ§Ã£o para coletar depende do nÃ­vel e do XP da ficha de MineraÃ§Ã£o do personagem atual. A ficha Ã© relida a cada 30 segundos entre aÃ§Ãµes, e a troca de personagem invalida a leitura anterior.
- NÃ­veis 1 e 2 buscam apenas o salÃ£o inicial e confirmam Ferro (Nv 1), Jade e Granada (Nv 2) pelo nome e pelo nÃ­vel. NÃ­veis mais altos usam as regiÃµes jÃ¡ mapeadas. O OCR rejeita leituras ambÃ­guas de nomes e dÃ­gitos. A busca caminha pela funÃ§Ã£o nativa do mapa sem converter uma falha de movimento em clique de coleta.
- A coleta oportunista no modo Upar tambÃ©m verifica a aba e o nÃ­vel da profissÃ£o antes de selecionar uma jazida.
- Atualize o Bot Completo e recarregue. Sem mudanÃ§as em builds, tiers, pontos ou gastos de ouro.

## 3.40.0

- **O bot continua rodando com a aba do jogo escondida.** O Chrome limita uma aba em segundo plano a um passo por minuto, e o jogo praticamente para: o VIRUS passou a noite de 20 para 21/12 sem upar porque outra aba ficou na frente. Agora, com o bot ligado, a pÃ¡gina toca um tom de 30 Hz quase sem volume, que vocÃª nÃ£o ouve, e o Chrome deixa de limitar a aba. Testado no jogo: 7 min com a aba escondida, o bot seguiu caÃ§ando e o personagem subiu de nÃ­vel. A aba mostra o Ã­cone de som enquanto o bot estÃ¡ ligado; desligado, o Ã¡udio para.
- Se o Chrome nÃ£o deixar o Ã¡udio comeÃ§ar sozinho, o log pede um clique na pÃ¡gina do jogo. Se a aba mesmo assim for limitada, o bot avisa no celular (no mÃ¡ximo uma vez a cada 30 min).
- Atualize o Bot Completo e recarregue. Sem mudanÃ§as em builds, tiers, pontos, ouro ou vendas.

## 3.39.3

- **MineraÃ§Ã£o e Chefes + MineraÃ§Ã£o:** acrescentam os salÃµes avanÃ§ados demonstrados com MineraÃ§Ã£o Nv 7, incluindo a regiÃ£o leste atÃ© (196,97) e a regiÃ£o sul atÃ© (110,149). A varredura adicional fica disponÃ­vel a partir do Nv 6 e se adapta ao tamanho da tela e Ã  posiÃ§Ã£o atual.
- Ao subir de nÃ­vel e reler a profissÃ£o, o bot refaz a cobertura para buscar tambÃ©m as jazidas recÃ©m-liberadas. Compra/conserto de ferramenta e margem de 60 s para troca de servidor no modo combinado continuam com as regras existentes.
- Atualize o Bot Completo e recarregue. Sem mudanÃ§as em builds, tiers, pontos ou gastos de ouro.

## 3.39.2

- **MineraÃ§Ã£o e Chefes + MineraÃ§Ã£o:** o leitor visual reconhece jazidas atÃ© Nv 9 e tÃ­tulos maiores, como Ouro RÃºnico. A coleta respeita o nÃ­vel real da profissÃ£o e a regiÃ£o mapeada. Um personagem com MineraÃ§Ã£o Nv 7 pode coletar jazidas reconhecidas atÃ© Nv 7.
- Atualize o Bot Completo e recarregue. Sem mudanÃ§as em builds, tiers, pontos ou gastos de ouro.

## 3.39.1

- **Upar e Chefes + Upar** com Follow ou `@vem` mantÃªm o grupo e farmam na faixa de nÃ­vel do personagem quando o lÃ­der estÃ¡ fora de um campo de XP ou o destino dele estÃ¡ inacessÃ­vel. O bot volta a seguir quando o campo fica disponÃ­vel. O mapa fixo manual continua prioritÃ¡rio no Follow comum.
- O log e `/follow status` indicam o farm temporÃ¡rio. O bot confere de novo o lÃ­der antes de confirmar a viagem e mantÃ©m as regras de acesso por chefe e de reencontro apÃ³s troca de servidor.
- Atualize o Bot Completo e recarregue a aba. Upar 0.33.1. Sem alteraÃ§Ãµes nos presets, tiers, pontos, compras ou configuraÃ§Ã£o padrÃ£o.

## 3.39.0

- **Upar e Chefes + Upar:** nova opÃ§Ã£o em **Ajustes â†’ Grupo ao upar â†’ Trocar automaticamente para uma party melhor**, inclusive para essas atividades na Rotina. ComeÃ§a marcada para preservar a configuraÃ§Ã£o anterior; desmarque para manter a party atual, mesmo com XP baixo ou parceiros ausentes. A preferÃªncia Ã© salva imediatamente, sem pausa ou recarga, e impede a confirmaÃ§Ã£o de uma troca automÃ¡tica ainda pendente.
- A busca solo continua obedecendo a **Gerenciar grupo**. O lÃ­der ainda pode aceitar pedidos compatÃ­veis, e a PT fixa formada permanece protegida. Follow e ordens explÃ­citas mantÃªm suas regras. No Upar separado, a preferÃªncia estÃ¡ no botÃ£o de configuraÃ§Ã£o.
- Atualize o **Completo 3.39.0** no Tampermonkey e recarregue. Fontes: Chefes **2.16.7**, Upar **0.33.0**. NÃ£o hÃ¡ atualizaÃ§Ã£o do solver Python, alteraÃ§Ã£o de builds/tiers, distribuiÃ§Ã£o de pontos ou gastos de ouro.
- VerificaÃ§Ã£o: **414 testes JavaScript passaram**, com build e sintaxe conferidos. As simulaÃ§Ãµes cobrem preferÃªncia salva/restaurada pelo painel, busca solo, manutenÃ§Ã£o da party inativa, duas leituras com a opÃ§Ã£o ligada, cancelamento durante consulta e antes da confirmaÃ§Ã£o de servidor, pedidos ao lÃ­der e proteÃ§Ã£o da PT fixa nos dois modos. Sem execuÃ§Ã£o desta versÃ£o no jogo.

## 3.38.4

- **MineraÃ§Ã£o e Chefes + MineraÃ§Ã£o:** a confirmaÃ§Ã£o de durabilidade encerra o reparo, mesmo com o aviso de quebra ainda na tela. A ficha de profissÃ£o Ã© atualizada se ainda exibir a durabilidade anterior.
- Aguarda a chegada ao Osric e a resposta do NPC antes de clicar novamente. O pagamento pendente continua em verificaÃ§Ã£o apÃ³s chefes, pausas e captcha, sem enviar outro clique de pagamento.
- Uma consulta periÃ³dica de favoritos sem horÃ¡rio imediato pode esperar atÃ© 30 s pelo conserto. O nascimento de um favorito e a janela de 10 s antes de um horÃ¡rio conhecido continuam prioritÃ¡rios.
- Atualize o Bot Completo e recarregue. O gasto continua autorizado apenas com a opÃ§Ã£o de conserto ligada e a ferramenta quebrada. Sem alteraÃ§Ãµes em builds, tiers ou distribuiÃ§Ã£o de pontos.

## 3.38.3

- **A regra por tier virou um perfil reutilizÃ¡vel por qualquer personagem.** Em **Vendas â†’ Perfil deste personagem**, escolha **Tradicional** ou **Tiers**. A escolha Ã© salva separadamente pelo nick e vale apÃ³s recarregar, sem alterar os outros personagens.
- **Tiers:** Valtor aceita somente T2 Ã‰pico/LendÃ¡rio A/B e T3 Ã‰pico A/B; T3 LendÃ¡rio A/B fica guardado; o restante vai ao Ferreiro. **Tradicional:** preserva o comportamento anterior, com Raro/Ã‰pico/LendÃ¡rio A/B no Valtor e somente comuns no Ferreiro.
- O Caio Ã© migrado para Tiers. Os demais comeÃ§am em Tradicional, inclusive quando o nick nÃ£o pode ser lido e nÃ£o existe escolha salva. NÃ£o hÃ¡ necessidade de editar o cÃ³digo nem recarregar ao trocar o perfil.
- Atualize o Completo e recarregue. Chefes 2.16.6 incluÃ­do. Testes cobrem a matriz de itens, troca pelo painel, isolamento entre nicks e persistÃªncia. Vendas sÃ£o irreversÃ­veis; confira o perfil antes de ligar.

## 3.38.2

- **Nova separaÃ§Ã£o das vendas por tier, raridade e categoria**, lendo `ITEM_DATA.tier` do jogo. O Valtor aceita somente **T2 Ã‰pico/LendÃ¡rio A ou B** e **T3 Ã‰pico A ou B**. Raros nÃ£o sÃ£o mais anunciados.
- **T3 LendÃ¡rio A ou B fica guardado** e nÃ£o vai ao Valtor nem ao Ferreiro. Todo equipamento fora dessas regras vai ao Ferreiro, inclusive T1, outras categorias e demais raridades.
- Itens melhores que o equipado, exceÃ§Ãµes e bloqueados pelo jogo continuam protegidos; refinados nÃ£o sÃ£o vendidos no Ferreiro. Itens elegÃ­veis ao Valtor nÃ£o sÃ£o desviados ao Ferreiro por banca cheia ou falha de anÃºncio.
- Atualize o Completo e recarregue. Chefes 2.16.5 incluÃ­do. Vendas sÃ£o aÃ§Ãµes irreversÃ­veis; revise os itens guardados antes de ligar. Sem mudanÃ§as em builds, tiers de personagem, pontos ou preÃ§os configurados.

## 3.38.1

- **Banca do Valtor:** o item que a manutenÃ§Ã£o da banca cancela volta Ã  venda antes dos outros itens da mochila, pela mÃ©dia menos 5%. Antes, a vaga liberada era ocupada pelo primeiro item da mochila e o item cancelado ficava esperando outra vaga. Visto no jogo com a 3.38.0: o Cajado Sombrio foi cancelado e o TalismÃ£ Celeste ocupou a vaga.
- Chefes 2.16.4. Atualize o Bot Completo e recarregue. Sem mudanÃ§as em builds, tiers, pontos ou na regra de quais anÃºncios sÃ£o cancelados.

## 3.38.0

- **RevisÃ£o geral do Bot Completo.** Corrige as falhas abaixo, encontradas lendo todos os mÃ³dulos. Atualize o Bot Completo e recarregue o jogo. Sem mudanÃ§as em builds, tiers, rotas de pontos ou padrÃµes de gasto de ouro.
- **Banca do Valtor:** **Liberar banca sozinho** nunca agia. Duas funÃ§Ãµes tinham o mesmo nome e a leitura do contador do painel apagava a leitura dos anÃºncios. Agora funciona, com uma regra mais calma: o bot cancela e reanuncia pela mÃ©dia menos 5% sÃ³ os anÃºncios 30% ou mais abaixo da mÃ©dia. Os que estÃ£o acima da mÃ©dia ficam, e sÃ³ saem como encalhados quando a banca enche (2 dias parados, por padrÃ£o). TambÃ©m renova os que estÃ£o para voltar pelo Correio. **AtenÃ§Ã£o:** a opÃ§Ã£o vem ligada, entÃ£o a partir desta versÃ£o o bot passa de fato a cancelar anÃºncios baratos demais (atÃ© **Banca Â· cancelar por rodada**, padrÃ£o 3). Se nÃ£o quiser, desligue **FunÃ§Ãµes â†’ Liberar banca sozinho**.
- **Farm de pontos:** nos presets sÃ³ habilidades, joias e PvP, o aviso de ouro e o de rank mÃ¡ximo de maestria ficavam abertos e travavam a distribuiÃ§Ã£o, as skills e a perseguiÃ§Ã£o. Agora o bot confirma esses dois avisos conhecidos em todos os presets e cancela qualquer outro. Um captcha ou pausa no meio da compra nÃ£o deixa mais a ficha ou a janela de habilidades aberta. Com falta de ouro, o bot nÃ£o reabre a janela a cada 30 s.
- **Perseguir chefes:** depois de captcha, sorteio ou morte no meio da aproximaÃ§Ã£o, o automÃ¡tico do jogo volta mesmo com o herÃ³i jÃ¡ perto do chefe. Antes ele ficava parado atÃ© o fim da luta.
- **/ligar do celular e @vem:** o bot religado assim nÃ£o Ã© mais desligado de novo em 250 ms por uma pausa antiga do observador de captcha.
- **Chefes + Pescaria:** volta a pescar quando as minhocas chegam a 200 tambÃ©m quando o dia comeÃ§ou sem minhocas. Um erro isolado da HUD nÃ£o suspende mais a pescaria do dia; trÃªs seguidos suspendem.
- **MineraÃ§Ã£o:** duas leituras vazias do mapa com mais de 45 s entre elas nÃ£o pausam mais a coleta.
- **Avisos no celular:** caixa de chat redesenhada (troca de aba, histÃ³rico carregado depois) nÃ£o repete avisos de venda e essÃªncia. O Alerta de Chat tambÃ©m ignora mensagens antigas redesenhadas.
- **Agenda e vigia:** com o bot pausado, a agenda nÃ£o recarrega a pÃ¡gina; troca de modo quando vocÃª ligar. O vigia nÃ£o recarrega mais em SobrevivÃªncia.
- **Dungeon Â· mapear:** um salto de mais de 400 px na gravaÃ§Ã£o (teleporte, morte) nÃ£o quebra mais o modelo. Salvo o modelo, fechar a aba nÃ£o deixa as outras abas presas no gravador. Um erro no salvamento automÃ¡tico fica visÃ­vel.
- **Painel:** a Dungeon salva continua escolhida enquanto a lista do jogo nÃ£o carrega, e Aplicar nÃ£o a troca mais pela primeira da lista. **Manter a CaÃ§ada ligada** aparece travada nos modos em que o bot a religa sozinho.
- **Menores:** botÃµes de fechar funcionam com o bot desligado, para Magnus, Fox e Valtor nÃ£o ficarem abertos. **Vender a cada** respeita o mÃ­nimo de 3 min em todos os caminhos. RelatÃ³rios e o registro do observador de captcha tÃªm teto para nÃ£o lotar o armazenamento do navegador. A confirmaÃ§Ã£o de compra em Preparar build espera atÃ© 1,2 s. Um erro 5xx do OCR conta como erro do serviÃ§o.
- **Mais leve:** a busca por captcha (a cada 1 s) e por queda de conexÃ£o (a cada 5 s) sÃ³ varre a pÃ¡gina elemento por elemento quando a frase aparece em algum lugar dela. A perseguiÃ§Ã£o de chefes lÃª o minimapa a cada 500 ms fora da arena, em vez de 100 ms. Sem mudanÃ§a no que o bot detecta.
- **CÃ³digo morto removido:** os ramos antigos de pontos do Upar, que nÃ£o rodavam no Completo (quem gasta pontos Ã© o farm), e variÃ¡veis sem uso.
- Inclui as versÃµes 3.37.1 a 3.37.3. Chefes 2.16.3, Upar 0.32.2, Observador de captcha 0.4.2, Alerta de Chat 1.1.1. Testes: 331 em tests/ e os test-*.js passam, com testes novos para cada falha corrigida. Validado sÃ³ em simulaÃ§Ã£o: confira no jogo a banca, o farm de pontos com os presets e a perseguiÃ§Ã£o.
## 3.37.3

- **O extrato de chefes passa de 200 para 50 lutas.** RelatÃ³rios antigos sÃ£o reduzidos ao carregar, sem alterar o total acumulado. A tabela pode mostrar os 50 registros; antes exibia apenas 10.
- O botÃ£o grande **Zerar relatÃ³rio** foi substituÃ­do por um botÃ£o pequeno **Zerar** ao lado de **Ãšltimos chefes**. Com confirmaÃ§Ã£o, ele zera todas as informaÃ§Ãµes do relatÃ³rio e atualiza o cartÃ£o imediatamente.
- **Chefes + Upar:** a entrada opcional em T3/Evento sem favorito agora exige **HP < 80%**. Com 79% entra; com 80% nÃ£o entra. Favoritos continuam primeiro, a opÃ§Ã£o continua desmarcada por padrÃ£o e o indicador de confirmaÃ§Ã£o permanece.
- Atualize o Completo, recarregue e ligue o bot. Inclui os ajustes da Tumba da 3.37.2 e Chefes 2.16.2. Sem mudanÃ§as em builds, tiers, pontos ou ouro.

## 3.37.2

- **Tumba testada no jogo com a 3.37.0 (20/12, HITMAKER):** 100% em 9,5 min. O bot fez a sequÃªncia de alavancas em 35 s, empurrou as 3 estÃ¡tuas, derrotou o chefe e pegou todas as moedas e baÃºs. Antes, a Tumba ficava parada em 29% por 35 min. Este ajuste corrige as duas falhas que apareceram nessa partida.
- **QuebrÃ¡vel que sÃ³ fica ao alcance mais tarde:** a Q1 fica no meio de uma coluna, e no comeÃ§o da partida o bot desistiu dela em 25 s. Agora, quando uma passagem nova abre (alavanca, placa ou parede), quebrÃ¡veis e estÃ¡tuas abandonados voltam Ã  fila, assim como baÃºs e moedas. A posiÃ§Ã£o de ataque passa a ser o ponto livre alcanÃ§Ã¡vel mais perto do quebrÃ¡vel, atÃ© 112 px. No jogo, a Q1 quebrou com o personagem a cerca de 96 px dela.
- **CÃ¢mara secreta feita de passagem:** quando o nÃºmero de cÃ¢maras no HUD cai, o bot marca a cÃ¢mara em que o personagem estÃ¡. Antes, ele tentou 4 vezes, por 80 s, confirmar uma cÃ¢mara jÃ¡ feita, enquanto a que faltava era outra.
- Dungeons 1.9.1. Atualize o Bot Completo e recarregue. Sem mudanÃ§as em builds, tiers, pontos, ouro ou configuraÃ§Ã£o.

## 3.37.1

- **O cartÃ£o Chefes nÃ£o fica mais travado em 200.** O painel e o monitor de atividade usam um total acumulado separado; a aba RelatÃ³rio continua guardando somente as Ãºltimas 200 lutas detalhadas para limitar o armazenamento.
- RelatÃ³rios antigos migram a partir da quantidade de lutas ainda presente no histÃ³rico. Lutas que jÃ¡ foram descartadas antes desta versÃ£o nÃ£o podem ser recuperadas. **Zerar relatÃ³rio** reinicia tambÃ©m o total.
- Atualize o Completo e recarregue. Inclui as melhorias de Dungeons da 3.37.0 e Chefes 2.16.1. Sem mudanÃ§as em builds, tiers, pontos, ouro ou na entrada de chefes.

## 3.37.0

- **Dungeon e Chefes + Dungeon: planejador de objetivos na Tumba, Galeria e Fornalha.** A rota gravada deixa de conduzir essas Dungeons e vira dica: a posiÃ§Ã£o de onde vocÃª quebrou cada parede passa a ser o primeiro ponto de ataque. As outras Dungeons continuam seguindo a rota gravada. Essa troca corrige trÃªs falhas. O bot pulava alavancas porque seguia o trajeto gravado e desistia em 4 s. Ignorava quebrÃ¡veis fora do trajeto. E ficava em loop atrÃ¡s de recompensas: a Tumba ficou 35 min parada em 29%.
- **Alavancas:** o bot pisa no centro, sai e entra de novo atÃ© o jogo confirmar, atÃ© 3 vezes por tentativa. O caminho desvia do gatilho das alavancas falsas e das alavancas da sequÃªncia fora de ordem. Na rota gravada, uma alavanca falsa acionada na gravaÃ§Ã£o nÃ£o Ã© mais objetivo.
- **QuebrÃ¡veis:** o bot ataca colado e alinhado ao quebrÃ¡vel, e nÃ£o mais de pontos diagonais a 64â€“128 px. Mira de novo a cada 2,5 s sem dano e troca de lado. Depois de 3 posiÃ§Ãµes sem dano, desiste sÃ³ daquele quebrÃ¡vel, em vez de pausar o bot.
- **Fim dos loops:** cada baÃº, moeda ou cÃ¢mara tem atÃ© 4 tentativas. O objetivo sÃ³ volta Ã  fila depois de um marco real, e uma sala que abre e fecha nÃ£o conta. O contador de baÃºs sÃ³ confirma o baÃº ao lado do personagem. Quebrar uma parede nÃ£o devolve Ã  fila baÃºs jÃ¡ confirmados.
- **Vigia e limite da partida:** 150 s sem avanÃ§o de objetivo ou 20 min de partida encerram a Dungeon. Dano em monstro comum nÃ£o conta mais como progresso. Em **Chefes + Dungeon**, o bot sai da Dungeon, volta aos chefes e sÃ³ tenta outra Dungeon depois de 30 min, sem ficar pausado lÃ¡ dentro. No modo **Dungeon**, continua pausando dentro da partida.
- **Rota gravada:** depois do apoio, o bot retoma no ponto mais prÃ³ximo, sem passar por cima de alavanca, quebrÃ¡vel ou botÃ£o pendente. Na entrada da cÃ¢mara do chefe, a caminhada jÃ¡ comeÃ§ada nÃ£o Ã© mais interrompida.
- **Testes:** corrige os 11 testes que falhavam desde a 3.35.0, 10 deles das proteÃ§Ãµes da 3.34.0 e 1 da parada da CaÃ§ada na Pescaria (3.33.1). Inclui testes novos para cada falha relatada.
- Dungeons 1.9.0. Atualize o Bot Completo e recarregue. Sem mudanÃ§as em builds, tiers, pontos, ouro ou configuraÃ§Ã£o. Validado em simulaÃ§Ã£o: a Tumba completa com este planejador ainda precisa ser conferida no jogo, em especial o ataque Ã s paredes com a mira e a saÃ­da pelo botÃ£o **Sair da tumba**.

## 3.36.0

- **Chefes + Upar mostra o resultado da entrada opcional em T3/Evento** ao lado do checkbox. O indicador persistente informa nome, HP e horÃ¡rio e diferencia **entrada solicitada**, **confirmada na arena correta** e **nÃ£o confirmada em 30 segundos**. Um clique nÃ£o Ã© mais apresentado como confirmaÃ§Ã£o.
- A confirmaÃ§Ã£o compara o nome do chefe com o minimapa, sem aceitar outra arena. Ao confirmar, envia aviso ntfy se os avisos estiverem habilitados. O histÃ³rico fica no navegador e continua disponÃ­vel apÃ³s recarregar.
- A regra de 70% e a prioridade dos favoritos nÃ£o mudaram. ValidaÃ§Ã£o real: a varredura percorreu T3 â†’ Evento â†’ Favoritos e, quando Abyssor chegou a 50% sem favorito, clicou em Entrar e iniciou o combate. Testes cobrem solicitaÃ§Ã£o, confirmaÃ§Ã£o, arena errada e timeout.
- Atualize o Completo e recarregue. Chefes 2.16.0 incluÃ­do. Se marcar a opÃ§Ã£o, clique em **Aplicar modo e recarregar** ou use Play/F8 para aplicar antes de esperar as entradas.

## 3.35.0

- Atualize o Completo e recarregue. Inclui as novidades da main atÃ© 3.34.0. Em **Modo â†’ Chefes + Upar**, o novo checkbox **Entrar em T3/Evento com HP â‰¤ 70%** permite entrar em chefes de T3 e da aba Evento com 70% ou menos de vida **mesmo sem favorito**. Fica **desmarcado (false) por padrÃ£o**.
- Favoritos continuam em primeiro lugar. Sem favorito disponÃ­vel, o bot consulta T3 e depois Evento; respeita chefes ignorados, HP ausente, botÃ£o desabilitado e as validaÃ§Ãµes do jogo. ApÃ³s uma varredura sem candidato, volta a Favoritos e aguarda 5 segundos antes de repetir, sem alternar abas em loop.
- Chefes 2.15.0 incluÃ­do no Completo e preserva as correÃ§Ãµes da 2.13.2. O teste de `procurarChefe` cobre prioridade de favorito, T3, Evento, HP exatamente 70%, HP acima, ignorado, desabilitado, retorno e pausa da varredura.

## 3.34.0

- **Dungeon e Chefes + Dungeon** retomam o mesmo passo apÃ³s um bloqueio. Novas gravaÃ§Ãµes preservam retornos em linha reta e registram alavancas ativadas e quebrÃ¡veis destruÃ­dos quando o jogo informa a mudanÃ§a. Rotas antigas continuam disponÃ­veis.
- **Tumba do FaraÃ³ Esquecido** reconhece alavancas no trajeto e verifica as placas das estÃ¡tuas. O bot se vira para o quebrÃ¡vel e tenta atÃ© trÃªs posiÃ§Ãµes se nÃ£o causar dano. Para uma parede, exige a abertura da passagem.
- BaÃºs, moedas e cÃ¢maras sem confirmaÃ§Ã£o saem da fila apÃ³s duas tentativas atÃ© uma abertura no mapa. Travamentos persistentes pausam o bot dentro da partida. Andar em cÃ­rculos nÃ£o reinicia o limite de 120 segundos sem progresso. Consulte o log antes de retomar.
- Atualize o Bot Completo e recarregue. Dungeons 1.8.0. Sem mudanÃ§as nas builds, tiers, pontos ou compras. ValidaÃ§Ã£o simulada com 12 testes e reproduÃ§Ã£o de uma rota de 466 passos em quatro velocidades. A conclusÃ£o da Tumba no jogo ainda precisa de validaÃ§Ã£o.

## 3.33.1

- **Chefes + Pescaria e Pescaria** reconhecem o botÃ£o Parar na barra compacta da CaÃ§ada. O bot aguarda o fim das ondas antes de entrar na Enseada e evita repetir o clique a cada 40 ms. A prioridade dos chefes e o limite de 200 minhocas para retomar apÃ³s esgotar as iscas continuam iguais.
- Atualize o Bot Completo e recarregue o jogo. O mÃ³dulo Chefes passa para 2.13.2. Sem mudanÃ§as em builds, tiers, pontos, ouro ou configuraÃ§Ã£o.

## 3.33.0

- Chefes 2.13.1 e Upar 0.32.1 passam a repor cada tipo de poÃ§Ã£o abaixo de 200, com a compra habilitada. Chefes + MineraÃ§Ã£o confere o estoque entre coletas. Uma leitura com estoque cheio nÃ£o adia a prÃ³xima compra por um minuto.
- Chocar ovos na Fox tambÃ©m funciona em MineraÃ§Ã£o, Pescaria, SobrevivÃªncia e durante o farm de poÃ§Ãµes, respeitando o intervalo de cinco minutos.
- O conserto opcional com Osric aceita qualquer preÃ§o positivo legÃ­vel com durabilidade zero. Quem jÃ¡ ativou a opÃ§Ã£o continua com ela ligada, mesmo se tinha um teto salvo. A reposiÃ§Ã£o antecipada e o conserto podem gastar mais ouro. Pontos, builds, tiers e a reserva de cura T3+ permanecem iguais.
- Atualize o script no Tampermonkey e recarregue o jogo. Confira as opÃ§Ãµes de compra e ovos em FunÃ§Ãµes e o conserto no modo de mineraÃ§Ã£o.

## 3.32.1

- A mineraÃ§Ã£o volta a clicar no Osric depois da aproximaÃ§Ã£o, alterna o alvo visual com a posiÃ§Ã£o gravada e espera o comando Consertar carregar no painel do Ferreiro. Quando o preÃ§o ultrapassa o teto, informa os dois valores. O teto e a exigÃªncia de durabilidade zero permanecem iguais.
- Atualize o Bot Completo e recarregue o jogo. Em Chefes + MineraÃ§Ã£o, a troca sÃ³ comeÃ§a e sÃ³ Ã© confirmada se faltarem mais de 60 segundos para o prÃ³ximo favorito. Com horÃ¡rio desconhecido ou favorito vivo, o bot permanece no servidor. A pausa de 10 segundos antes do chefe continua igual.
- A regra de troca de servidor da MineraÃ§Ã£o avulsa continua igual. Sem mudanÃ§as em builds, tiers, pontos ou limites de gastos de ouro.

## 3.32.0

- **Novo modo Chefes + Dungeon** (Modo e Rotina). Confere os chefes favoritos: se algum estiver vivo ou nascer em atÃ© 3 min, espera e entra, como em Chefes globais. Se nÃ£o, fecha a lista e faz uma Dungeon inteira (a escolhida em Modo, com rota gravada ou automÃ¡tico). Ao sair, confere os favoritos de novo e repete. Quando acabam as chaves, fica sÃ³ nos chefes globais atÃ© a virada do dia de BrasÃ­lia e entÃ£o volta a alternar. Erro para entrar na Dungeon pausa sÃ³ a parte da Dungeon por 30 min.
- A Dungeon nÃ£o Ã© interrompida por um chefe que nasÃ§a no meio dela, para nÃ£o perder a chave. Favoritos sem horÃ¡rio conhecido nÃ£o impedem a Dungeon. A build do modo vale para as duas atividades (padrÃ£o Build 1). O farm de poÃ§Ãµes comum nÃ£o interrompe o ciclo; o farm automÃ¡tico por falta de ouro continua valendo.
- Chefes 2.13.0, Dungeons 1.7.0. Atualize o Bot Completo, recarregue, escolha **Modo â†’ Chefes + Dungeon**, selecione a Dungeon e aplique. Testado em simulaÃ§Ã£o; ainda nÃ£o validado numa sessÃ£o real.

## 3.31.2

- **Modo automÃ¡tico de Dungeon pega o que estÃ¡ perto antes de ir longe.** Moedas, baÃºs e cÃ¢maras a atÃ© ~250 px de caminho sÃ£o coletados na hora. Antes, alavancas, quebrÃ¡veis e estÃ¡tuas tinham prioridade fixa, e o bot largava uma moeda ao lado para atravessar o mapa e voltar depois. A ordem obrigatÃ³ria das alavancas da sequÃªncia continua respeitada.
- Dungeons 1.6.2. Atualize o Bot Completo e recarregue.

## 3.31.1

- **Rota gravada nÃ£o abandona mais o trajeto quando o caminho estÃ¡ fechado.** Antes, sem caminho atÃ© o prÃ³ximo ponto (quebrÃ¡vel ou porta ainda fechados), o bot pulava pontos e, apÃ³s nove pulos, largava a rota de vez. Na Tumba isso aconteceu logo apÃ³s o primeiro minuto. Agora caminho fechado aciona o apoio do automÃ¡tico (atÃ© 20 s) e a rota Ã© retomada no ponto mais prÃ³ximo. SÃ³ desiste depois de 3 travas no mesmo ponto.
- Dungeons 1.6.1. Atualize o Bot Completo e recarregue.

## 3.31.0

- **Rota gravada com apoio do automÃ¡tico.** A gravaÃ§Ã£o guarda o trajeto, mas nÃ£o o ataque a quebrÃ¡veis, alavancas e estÃ¡tuas. Antes, o bot ficava parado diante do obstÃ¡culo por atÃ© 45 s e pulava o ponto. Agora, parado 5 s longe do prÃ³ximo ponto, ele passa a vez ao modo automÃ¡tico por atÃ© 20 s para resolver o obstÃ¡culo e depois retoma a rota no ponto mais prÃ³ximo. Se travar mais de 3 vezes no mesmo ponto, o automÃ¡tico termina a partida.
- Dungeons 1.6.0. Validado no jogo: na Tumba, a rota gravada parou no primeiro quebrÃ¡vel e o automÃ¡tico abriu a passagem. A retomada da rota apÃ³s o apoio foi testada em simulaÃ§Ã£o. Atualize o Bot Completo e recarregue.

## 3.30.6

- **A gravaÃ§Ã£o de Dungeon nÃ£o se perde mais ao trocar ou recarregar a aba.** Antes ela ficava sÃ³ na aba atual: fechar, reabrir ou abrir o jogo em outra aba apagava a partida gravada. Agora fica salva no navegador, e o modo de gravaÃ§Ã£o continua ativo atÃ© vocÃª clicar em **Voltar ao bot**.
- **O modelo Ã© salvo sozinho** ao sair da Dungeon depois que o HUD mostra 100%. A gravaÃ§Ã£o para nesse momento, entÃ£o uma segunda entrada nÃ£o se mistura com a primeira. **Salvar como modelo da Dungeon** continua disponÃ­vel para salvar antes.
- **Mapear esta Dungeon** sempre comeÃ§a uma gravaÃ§Ã£o nova. **Voltar ao bot** avisa se a gravaÃ§Ã£o ainda nÃ£o virou modelo. Atualize o Bot Completo e recarregue.

## 3.30.5

- **Todas as Dungeons do jogo** aparecem em **Modo â†’ Dungeon**, lidas da lista do prÃ³prio jogo (Cripta, Galeria, Castelo, Fornalha, MarÃ©s, Tumba, Gruta, NecrÃ³pole, RaÃ­zes e Bosque). Cada uma mostra a situaÃ§Ã£o: **rota gravada**, **automÃ¡tico** ou **sem rota Â· mapeie**.
- Para mapear nÃ£o Ã© preciso selecionar a Dungeon: o gravador identifica em qual vocÃª entrou e salva o modelo para ela. Escolher uma Dungeon sem rota e ligar o modo Dungeon nÃ£o troca mais para a Fornalha sem avisar: o bot para e pede o mapeamento.
- Dungeons 1.5.1. Atualize o Bot Completo e recarregue.

## 3.30.4

- Passo a passo de mapeamento no painel. Em **Modo â†’ Dungeon â†’ Como mapear**: clique em **Mapear esta Dungeon** fora da Dungeon, entre nela (a gravaÃ§Ã£o comeÃ§a sozinha), faÃ§a a partida inteira atÃ© os 100% e o baÃº, saia e clique em **Salvar como modelo da Dungeon** e em **Voltar ao bot**. O painel de gravaÃ§Ã£o mostra em que etapa vocÃª estÃ¡. Grave uma partida sÃ³ por modelo. Atualize o Bot Completo e recarregue.

## 3.30.3

- **Aprendizado de Dungeon** saiu do menu de Modo. A gravaÃ§Ã£o fica em **Modo â†’ Dungeon â†’ Mapear esta Dungeon** (ou **Apagar e remapear**), que abre o mesmo gravador com a ajuda de poÃ§Ãµes, skills e AutomÃ¡tico. GravaÃ§Ã£o de rotina continua no menu. Atualize o Bot Completo e recarregue.

## 3.30.2

- As opÃ§Ãµes de **Ajuda ao mapear** (PoÃ§Ãµes, Skills e buffs, AutomÃ¡tico) agora tambÃ©m aparecem em **Modo â†’ Dungeon**, logo abaixo dos botÃµes de modelo. Antes sÃ³ existiam dentro do painel do Aprendizado. Ã‰ a mesma configuraÃ§Ã£o nos dois lugares. Atualize o Bot Completo e recarregue.

## 3.30.1

- **Ajuda durante a gravaÃ§Ã£o** no painel do Aprendizado de Dungeon, com trÃªs opÃ§Ãµes independentes, todas ligadas por padrÃ£o: **PoÃ§Ãµes (sobrevivÃªncia)**, **Skills e buffs com inimigo perto** e **AutomÃ¡tico do jogo nas lutas**. Usa os limites de poÃ§Ã£o e as teclas de skills e buffs de Ajustes. VocÃª continua escolhendo o caminho. Os cliques do bot nÃ£o viram aÃ§Ãµes gravadas, mas o deslocamento feito pelo AutomÃ¡tico entra no trajeto. A ajuda segue ativa com a gravaÃ§Ã£o pausada e sÃ³ desliga o AutomÃ¡tico que ela mesma ligou.
- Atualize o Bot Completo e recarregue. Sem mudanÃ§as em gastos, builds, tiers ou pontos.

## 3.30.0

- **Dungeon com rota gravada.** Em **Modo â†’ Dungeon â†’ Mapear esta Dungeon** (ou **Modo â†’ Aprendizado de Dungeon**), entre na Dungeon e faÃ§a uma partida completa manualmente. No painel do Aprendizado, clique em **Salvar como modelo da Dungeon** e depois em **Voltar ao bot**. A partir daÃ­ o modo Dungeon refaz o seu trajeto, aperta os mesmos botÃµes do HUD e repete os cliques no campo. Quando aparece monstro perto, luta como antes e depois retoma a rota. Se a rota travar ou terminar antes dos 100%, o modo automÃ¡tico assume o que faltar.
- **Dungeons novas**: uma Dungeon que o bot ainda nÃ£o sabia fazer passa a aparecer no seletor como **rota gravada** quando houver modelo dela.
- **Exportar e importar** em Modo â†’ Dungeon. Importa um modelo exportado por outro jogador ou o JSON bruto do Aprendizado. Arquivos fora do formato sÃ£o recusados.
- **Apagar e remapear** remove a rota gravada local e abre o Aprendizado para gravar de novo. **Seguir a rota gravada quando houver** pode ser desmarcado para voltar ao automÃ¡tico.
- **Modelos compartilhados**: arquivos colocados em `modelos-dg/` entram embutidos no script e aparecem para todos que atualizarem. Um modelo local tem prioridade sobre o embutido. Veja `modelos-dg/README.md`.
- Dungeons 1.5.0. A rota Ã© simplificada sem se afastar mais de 28 px do trajeto gravado (Tumba real: 1.663 amostras em 781 pontos, 22 px de desvio mÃ¡ximo). A reproduÃ§Ã£o foi testada com a gravaÃ§Ã£o real da Tumba e em simulaÃ§Ã£o; ainda nÃ£o foi observada numa partida completa no jogo. Sem gastos novos; cada partida usa uma chave, como antes. Atualize o Bot Completo e recarregue.

## 3.29.1

- **Chefes + Pescaria** sÃ³ volta a pescar no mesmo dia depois de juntar **200 minhocas** na CaÃ§ada (antes 20). Atualize o Bot Completo e recarregue o jogo. Sem outras mudanÃ§as.

## 3.29.0

- **Valtor anunciava itens pelo preÃ§o em DenÃ¡rio.** O formulÃ¡rio de venda abre em DenÃ¡rio e o bot lia a mÃ©dia antes de a troca para Ouro valer. Resultado: anÃºncios como Arco Veloz Ã‰pico por 94 de ouro (mÃ©dia 2.740) e TalismÃ£ Celeste por 158 (mÃ©dia 12.539). Agora o bot confere que Ouro estÃ¡ marcado e que a mÃ©dia foi atualizada antes de ler; se nÃ£o confirmar, pula o item. TambÃ©m nunca anuncia abaixo de 30% da tabela da categoria.
- **FunÃ§Ãµes â†’ Liberar banca sozinho** (ligada por padrÃ£o). Em cada rodada de vendas, antes de anunciar: cancela e reanuncia anÃºncios 30% ou mais abaixo da mÃ©dia do jogo (preÃ§o errado) e 5% ou mais acima (alguÃ©m vendeu mais barato); com a banca cheia, libera os parados hÃ¡ mais de **Ajustes â†’ Banca Â· dias sem vender** (padrÃ£o 2), dos mais baratos para os mais caros; renova o que volta pelo Correio em menos de 24 h. No mÃ¡ximo **Banca Â· cancelar por rodada** (padrÃ£o 3), nunca com a mochila 95% cheia e nunca o mesmo item duas vezes em 24 h.
- **Modos combinados** (Chefes + Upar, Chefes + MineraÃ§Ã£o, Chefes + Pescaria) agora param a espera para vendas, ovos e reposiÃ§Ã£o de poÃ§Ãµes, do mesmo jeito que param pelo chefe. Antes nada disso rodava e a mochila, a banca e o estoque de poÃ§Ãµes se esgotavam. Na Pescaria, espera a linha terminar para nÃ£o perder a isca.
- **Sem ouro para poÃ§Ãµes**: liga sozinho o farm de poÃ§Ãµes no mapa mais fÃ¡cil atÃ© 250 de cada tipo, mesmo com a funÃ§Ã£o Farmar poÃ§Ãµes desligada e nos modos combinados. Os chefes ficam pausados durante o farm e voltam ao terminar. Aviso no ntfy.
- **PoÃ§Ãµes nos chefes T3+**: a antecipaÃ§Ã£o de **Vida T3+** (padrÃ£o 85%) passa a valer para todos os chefes globais T3 ou acima (Vulkaris, Lichmor, Sangrael, Cristalith, Asurak, Abyssor, Muralthor e os T4), nÃ£o sÃ³ Lichmor e Vulkaris. Nessas arenas a vida pode beber a cada 50 ms em vez de 100 ms. O jogo nÃ£o tem recarga de poÃ§Ã£o fora do PvP. Consumo maior nessas lutas; a reserva de 50 poÃ§Ãµes continua.
- **Chefes + Pescaria** volta a pescar no mesmo dia quando junta 20 minhocas na CaÃ§ada, sem repetir o aviso de fim do dia. Limite diÃ¡rio e pesqueiros esgotados continuam encerrando o dia.
- Chefes 2.13.0 e Upar 0.32.0. Gastos: ouro em poÃ§Ãµes (jÃ¡ existia), possÃ­veis taxas de anÃºncio ao reanunciar no Valtor. Sem mudanÃ§as em builds, tiers ou pontos. Atualize o Bot Completo, recarregue o jogo e religue **Anunciar no Valtor** em FunÃ§Ãµes se tiver desligado.
- ValidaÃ§Ã£o: 274 testes JavaScript e todos os `test-*.js` passaram. Leitura da banca conferida no jogo; o ciclo completo de cancelar e reanunciar ainda nÃ£o foi observado em partida.

## 3.28.6

- **Chefes + Pescaria parou de recarregar o jogo Ã  toa.** Durante a pesca, o painel continuava mostrando "abrindo a lista de chefes". O detector de travamento entendia isso como 2 min parado, tentava destravar e, na terceira vez em 10 min, recarregava a pÃ¡gina no meio da pesca (aviso "ARC: recarregando o jogo Â· travou 3 vezes em 10 min"). Agora a pesca mostra a fase atual (lanÃ§ando, aguardando mordida, fisgando, puxando), e Pescaria, Aguardando favorito, Favorito nasceu e Somente World Boss contam como estados normais. Uma lista de chefes realmente presa continua sendo detectada.
- Chefes 2.12.1. Sem mudanÃ§as em builds, tiers, pontos, gastos de ouro ou iscas. Atualize o Bot Completo e recarregue o jogo.

## 3.28.5

- **O painel nÃ£o depende mais da aba CAPTCHA para abrir.** Antes, se o Observador demorasse mais de 10 s ou falhasse, Modo, Rotina, comandos pelo celular e Chat nÃ£o eram montados. Agora o painel espera atÃ© 60 s e a aba CAPTCHA entra quando ficar pronta.
- **Nova opÃ§Ã£o Ajustes â†’ Recarregar sozinho se parar** (ligada por padrÃ£o). Com o bot ligado e sem nenhuma mudanÃ§a no painel por 15 min, recarrega a pÃ¡gina uma vez e o bot volta ligado. NÃ£o age com CAPTCHA na tela, em luta, dungeon, sorteio ou esperas por chefe. No mÃ¡ximo uma recarga a cada 30 min e trÃªs a cada 6 h; depois sÃ³ avisa no ntfy. Desligue em Ajustes se preferir controlar manualmente.
- **Agenda da Rotina**: uma falha ao trocar de atividade (ex.: dungeon ainda nÃ£o carregada) passa a aparecer no log em vez de interromper a agenda em silÃªncio.
- **Grupo**: marcas de ordens `@vem`/`@f5` com mais de um dia sÃ£o apagadas ao carregar, e uma marca corrompida nÃ£o gera mais erro a cada 500 ms.
- Testes desatualizados ajustados ao comportamento atual (13 funÃ§Ãµes no seletor, Pontos visÃ­vel em Chefes + Upar, `/f5` e `/vem` no Grupo e `/reload` local). ValidaÃ§Ã£o: **263 de 263 testes JavaScript** e todos os `test-*.js` passaram; build reproduzÃ­vel conferido.
- Sem mudanÃ§as em builds, tiers, distribuiÃ§Ã£o de pontos, gastos de ouro ou no solver. Atualize o Bot Completo e recarregue.

## 3.28.4

- **Lichmor e Vulkaris** ganham um limite prÃ³prio de vida de 85% nos quatro modos de chefes globais e na Rotina. Ajuste em **Ajustes â†’ PoÃ§Ãµes â†’ Vida T3**. Zero desativa a antecipaÃ§Ã£o. O ajuste nunca reduz um limite normal mais alto.
- **Economia**. Com 50 poÃ§Ãµes de vida ou menos, estoque desconhecido ou fora dessas arenas, vale o limite normal. T1, T2, outros chefes, mana, resistÃªncia, recargas e regras de compra permanecem iguais. O consumo extra nas duas arenas pode aumentar o custo de reposiÃ§Ã£o. Sem mudanÃ§as em builds ou pontos.
- Atualize o Bot Completo e recarregue o jogo. O ajuste jÃ¡ vem configurado.

## 3.28.3

- **World Boss + Pescaria** agora aparece como **Chefes + Pescaria** no painel e na Rotina. As configuraÃ§Ãµes salvas, a prioridade dos favoritos e os avisos ntfy continuam iguais.
- Atualize o Bot Completo e recarregue o jogo. NÃ£o Ã© preciso selecionar o modo novamente.

## 3.28.2

- Corrigida a primeira leitura de um membro em sala desconhecida, como uma arena. A revisÃ£o do grupo continua para os demais jogadores e reconhece o retorno ao campo. Vale em Upar, Chefes + Upar e nas atividades equivalentes da Rotina.
- Atualize o Completo e recarregue. Sem mudanÃ§as no painel, nos presets, nos tiers ou nos gastos de pontos e ouro.

## 3.28.1

- **Chefes + Upar** herda o preset de pontos salvo no Upar quando as builds coincidem. Vale para as duas atividades na Rotina. O controle Pontos fica visÃ­vel nos dois modos. Manual interrompe os gastos nos dois. Builds divergentes suspendem a distribuiÃ§Ã£o no misto sem apagar o plano.
- **AtenÃ§Ã£o ao atualizar**. Um plano jÃ¡ ativo passa a gastar pontos e, em maestrias, ouro no campo entre chefes. SÃ³ Farm com atributos da Build 1 altera INT e VIT compartilhadas. Os planos e custos dos tiers 1 a 3 foram preservados. A entrada em chefe interrompe novas compras. Os outros modos nÃ£o ganharam autorizaÃ§Ã£o para distribuir.
- **Painel** com abas ilustradas e botÃ£o flutuante de 46 px. Verde com â–¶ indica ligado e Ã¢mbar com â…¡ indica pausa. Clique para abrir, arraste para mover. Ajustes permite escolher a opacidade de 25% a 100% (padrÃ£o 85%). A posiÃ§Ã£o do botÃ£o Ã© independente da posiÃ§Ã£o do painel.
- Atualize apenas o Bot Completo e recarregue. Para evitar gastos automÃ¡ticos, pause antes da atualizaÃ§Ã£o e escolha Manual em Pontos.

## 3.28.0

- **World Boss + Pescaria** chega Ã  aba Modo e Ã  Rotina. O bot verifica os favoritos antes de pescar, interrompe a pesca 10 segundos antes de um nascimento previsto ou ao receber o aviso de nascimento de um favorito e sÃ³ volta apÃ³s conferir a lista novamente. A build do modo vale para as duas atividades, com Build 1 por padrÃ£o.
- **Pescaria e modo combinado** usam lotes menores quando restam poucas iscas. O modo combinado mantÃ©m os chefes ativos ao esgotar as minhocas, atingir o limite ou acabar os pesqueiros. Mochila cheia, bloqueio ou 90 segundos sem progresso suspendem a pesca sem anunciar uma conclusÃ£o.
- **ntfy** avisa no primeiro lanÃ§amento e no encerramento por personagem e dia de BrasÃ­lia. Pausas para chefes nÃ£o repetem os avisos. Use o tÃ³pico existente e habilite Avisos no celular.
- Atualize o Completo e recarregue. Em FunÃ§Ãµes, habilite a entrada nos favoritos. NÃ£o hÃ¡ compra de iscas, redistribuiÃ§Ã£o de pontos ou mudanÃ§a de tier.

## 3.27.0

- Em **FunÃ§Ãµes â†’ Manter a CaÃ§ada ligada**, a preferÃªncia passa a valer durante a MineraÃ§Ã£o, Chefes + MineraÃ§Ã£o e a coleta no Upar, inclusive na Rotina. O bot inicia as ondas e tenta retomÃ¡-las apÃ³s uma queda quando a opÃ§Ã£o estÃ¡ ligada. Upar deixa de reativar a preferÃªncia desligada. Dungeon e Pescaria continuam interrompendo as ondas.
- Atualize o Bot Completo e recarregue o jogo. MineraÃ§Ã£o e Chefes + MineraÃ§Ã£o escolhem setores ainda nÃ£o examinados entre 20,22 e 185,116 conforme a posiÃ§Ã£o e a tela, sem seguir cliques gravados. A troca de servidor ao final vem ligada para personagens solo. Desmarque em Modo para permanecer no servidor atual.
- O retorno ao Osric em 20,12 ocorre sÃ³ apÃ³s a quebra. Mesmo com 1 de durabilidade restante Ã© possÃ­vel continuar minerando. Inclui leitura visual de jazidas de nÃ­veis 3 a 5. O conserto opcional, antes restrito a Chefes + MineraÃ§Ã£o, usa a mesma preferÃªncia nos dois modos. Confira o limite por pagamento. NÃ£o hÃ¡ mudanÃ§a no teto, builds, tiers ou pontos.
- Os extremos da regiÃ£o vieram de uma gravaÃ§Ã£o manual. A coleta, o retorno e a troca de servidor foram simulados, ainda sem validaÃ§Ã£o automÃ¡tica no jogo.

## 3.26.0

- Atualize o Bot Completo e recarregue a aba. Em **Modo â†’ GravaÃ§Ã£o de rotina**, aplique o modo para gravar uma demonstraÃ§Ã£o manual com as automaÃ§Ãµes pausadas. Use **Marcar etapa** para notas opcionais e **Finalizar e baixar JSON** antes de fechar a aba.
- A gravaÃ§Ã£o local inclui trajeto, cliques, menus reconhecidos, Esc e setas. Pode ser pausada e retomada na mesma aba. O aprendizado de Dungeon mantÃ©m seus dados separados. Sem mudanÃ§as em builds, tiers, pontos ou gastos de ouro.

## 3.25.0

- Atualize o Bot Completo e recarregue. Em Chefes + MineraÃ§Ã£o, o conserto com Osric Ã© opcional e vem desligado. Se ativado, procura o Ferreiro com atÃ© 5% de durabilidade e permite gastos repetidos de atÃ© 3.200 de ouro por conserto por padrÃ£o. O teto Ã© configurÃ¡vel.
- Verifica a recuperaÃ§Ã£o da ferramenta antes de voltar Ã  coleta e mantÃ©m a prioridade dos chefes. Sem mudanÃ§as em builds, tiers, distribuiÃ§Ã£o de pontos ou mineraÃ§Ã£o avulsa. Testado com simulaÃ§Ãµes e captura do jogo, ainda sem validaÃ§Ã£o em partida.

## DocumentaÃ§Ã£o sem alteraÃ§Ã£o de versÃ£o

- **OCR no Windows** â€” [Como verificar a tarefa ARC-OCR apÃ³s o login](README.md#ocr-encerrado-apÃ³s-o-login). Documentado o ajuste local para executar a tarefa sem console usando `pythonw.exe` quando houver interrupÃ§Ã£o com `0xC000013A`. O instalador ainda registra `python.exe`. Cada PC afetado precisa conferir a aÃ§Ã£o no Agendador. Nenhuma mudanÃ§a no userscript, no leitor OCR ou no Linux.

## 3.24.1

- O Bot Completo verifica o OCR local a cada 10 segundos. Se o serviÃ§o voltar ou a sessÃ£o estiver encerrada com o bot ligado, ele inicia uma sessÃ£o automÃ¡tica sem precisar desligar e ligar o bot.
- A verificaÃ§Ã£o preserva sessÃµes ativas e pausadas, respeita o botÃ£o Desligado e nÃ£o inicia em SobrevivÃªncia. O serviÃ§o do Windows continua separado.
- Atualize o Completo no Tampermonkey e recarregue o jogo. Sem mudanÃ§as em builds, tiers, pontos ou gastos de ouro.

## 3.24.0

- Atualize somente o Completo, recarregue e ligue Chefes + MineraÃ§Ã£o. A agenda em memÃ³ria registra os prazos absolutos exibidos pelo jogo para cada favorito e interrompe a coleta **dez segundos antes do prÃ³ximo**. MantÃ©m a lista aberta na espera final e relembra os horÃ¡rios apÃ³s luta/sorteio. PrÃ³ximo favorito e horÃ¡rio aparecem no painel/log. Chefes 2.12.0 mantÃ©m o controlador ativo sem abrir janelas a cada segundo e aguarda a lista ainda carregando sem reabri-la.
- Avisos nativos de nascimento de favoritos antecipam a consulta, inclusive de eventos aleatÃ³rios. MudanÃ§as nos favoritos, relÃ³gio voltando e retorno apÃ³s longa interrupÃ§Ã£o invalidam os horÃ¡rios. Dados ausentes/vencidos usam reconsulta em atÃ© um minuto; carregamento e chefe vivo sem entrada disponÃ­vel usam 15 segundos. NÃ£o confunde o prazo de desaparecimento de um chefe vivo com seu prÃ³ximo nascimento.
- Corrige abertura de Menu/ProfissÃµes: seleciona o botÃ£o visÃ­vel correto em vez do contÃªiner `.rtp-menu`, com alternativa pela aÃ§Ã£o nativa de abrir ProfissÃµes. Reconhece `#profBox` durante Carregando, sem repetir a abertura, e volta a MineraÃ§Ã£o/InÃ­cio quando necessÃ¡rio. DÃ¡ tempo para os dados de XP/durabilidade chegarem e inclui o diagnÃ³stico da abertura no erro final.
- Reconhece Minas Profundas pelo mapa ativo e mantÃ©m a coleta no local sem pedir outra viagem. Fora das Minas, usa o botÃ£o nativo de viagem apÃ³s conferir a ferramenta. Reconhece o texto atual de picareta quebrada mesmo sem contador de durabilidade.
- MantÃ©m a perseguiÃ§Ã£o opcional da 3.23.0, builds, tiers, skills/buffs, pontos e gastos de ouro. Compra inicial de picareta continua opcional, desligada por padrÃ£o, por 5.000 de ouro. Solver Python sem alteraÃ§Ãµes. ValidaÃ§Ã£o por simulaÃ§Ã£o, sem sessÃ£o real no jogo nesta entrega.
- ValidaÃ§Ã£o: **244 de 247 testes JavaScript passaram**, com as mesmas trÃªs falhas antigas de comandos remotos `/f5`/`/reload`. Testes novos usam os seletores atuais do painel e cobrem abertura nativa/fallback, Carregando por cinco segundos, jÃ¡ nas Minas sem viagem, troca para InÃ­cio, agenda longa sem abrir janelas, interrupÃ§Ã£o dez segundos antes, evento aleatÃ³rio, favoritos alterados e controlador parado. Sintaxe e build reproduzÃ­vel conferidos.

## 3.23.0

- Atualize somente o Completo e recarregue. Nova opÃ§Ã£o **FunÃ§Ãµes â†’ Aproximar e perseguir chefes**, desligada por padrÃ£o, com preferÃªncia salva e alteraÃ§Ã£o imediata. Aproxima da posiÃ§Ã£o atual do chefe e acompanha novos deslocamentos em Chefes globais, Chefes de mapa, Upar, Chefes + Upar e Chefes + MineraÃ§Ã£o, inclusive pela Rotina. NÃ£o persegue mobs comuns nem muda a navegaÃ§Ã£o de Dungeon.
- Chefes 2.11.0 e Upar 0.31.1 nÃ£o religam o AutomÃ¡tico enquanto o novo motor estÃ¡ aproximando. Ao chegar perto, libera o combate normal. Pausa, morte, sorteio, alvo indisponÃ­vel e troca de iframe encerram a rota prÃ³pria; apÃ³s cinco segundos sem avanÃ§o, retoma o combate e espera cinco segundos para tentar outra aproximaÃ§Ã£o. Usa o caminho nativo do jogo; a coleta do baÃº mantÃ©m seu fluxo anterior.
- Corrige o loop de Chefes + MineraÃ§Ã£o que podia reabrir a lista a cada segundo e interromper Menu â†’ ProfissÃµes antes de viajar Ã s Minas. Fecha pelo controle do contÃªiner de Favoritos, reserva cinco segundos para a coleta apÃ³s cada consulta sem favorito e suspende cliques de mineraÃ§Ã£o durante as consultas. AutorizaÃ§Ã£o sem renovaÃ§Ã£o expira em atÃ© oito segundos; falha de fechamento fica explÃ­cita no painel/log.
- O novo teste com janelas que se substituem e carregam em etapas falhou na versÃ£o anterior por nÃ£o concluir a viagem; com a correÃ§Ã£o chega Ã s Minas, inicia a coleta e entra no favorito na consulta seguinte. Testes tambÃ©m cobrem controle de fechamento fora da janela de combate, preferÃªncia no menu, movimento do chefe, escala, distÃ¢ncia, pausa, morte, sorteio, iframe substituÃ­do, travamento e convivÃªncia com o AutomÃ¡tico. Sem sessÃ£o real no jogo nesta entrega.
- Preserva padrÃµes de skills/buffs, builds e tiers, distribuiÃ§Ã£o de pontos e gastos de ouro. No modo misto, a compra inicial de picareta continua opcional, desligada por padrÃ£o, por 5.000 de ouro. Solver Python sem alteraÃ§Ãµes.
- ValidaÃ§Ã£o: build reproduzÃ­vel e sintaxe conferidos; **229 de 232 testes JavaScript passaram**. Permanecem as mesmas trÃªs falhas antigas dos comandos remotos `/f5`/`/reload`, sem alteraÃ§Ã£o nesta entrega.

## 3.22.0

- Novo **Chefes + MineraÃ§Ã£o**: atualize o Completo, recarregue, escolha o modo e aplique. Usa os favoritos globais existentes; na espera, compartilha o motor de MineraÃ§Ã£o no primeiro andar das Minas Profundas. Chefes 2.10.0 interrompe a rota antes de entrar e durante luta/sorteio; o coletor sÃ³ age com autorizaÃ§Ã£o recente da busca dos favoritos e relÃª a profissÃ£o apÃ³s cada interrupÃ§Ã£o.
- Problemas de ferramenta, lotaÃ§Ã£o, limite horÃ¡rio ou coleta suspendem somente a mineraÃ§Ã£o, mantendo os chefes ativos. O painel/log informa o motivo. Corrija e pause/ligue para tentar novamente. O modo separado MineraÃ§Ã£o mantÃ©m sua parada completa nesses casos. A CaÃ§ada nÃ£o religa no modo misto.
- Corrige jazidas detectadas por imagem sem horÃ¡rio de leitura: agora sÃ£o reconhecidas como recentes e podem interromper uma busca em movimento. Impede usar um rÃ³tulo de canvas substituÃ­do para clicar no mapa seguinte, mesmo com dimensÃµes iguais.
- Build prÃ³pria com padrÃ£o **1** nas duas atividades; as escolhas antigas de outras builds sÃ£o preservadas. Sem distribuiÃ§Ã£o de pontos, compra de maestrias ou farm de poÃ§Ãµes na espera. Compra inicial de Picareta de Ferro continua desligada por padrÃ£o; quando autorizada, pode gastar **5.000 de ouro**, sem repetir a solicitaÃ§Ã£o na mesma sessÃ£o. Tiers, requisitos de nÃ­vel e solver Python permanecem iguais.
- Testes simulam favoritos, cancelamento da coleta, luta/sorteio, retorno Ã s Minas, pausa, lotaÃ§Ã£o, picareta, limite horÃ¡rio, configuraÃ§Ã£o/agenda, autorizaÃ§Ã£o expirada, leitura visual durante deslocamento e troca de canvas. Nenhuma sessÃ£o real no jogo foi executada nesta entrega.
- Build reproduzÃ­vel e sintaxe do Completo conferidos. **215 de 218 testes JavaScript passaram**; as trÃªs falhas de comandos remotos `/f5`/`/reload` tambÃ©m foram reproduzidas na main anterior. Os 12 cenÃ¡rios do novo teste de Chefes + MineraÃ§Ã£o passaram.

## 3.21.1

- O padrÃ£o de combate passa a ser **buffs: X** e **habilidades: 4,5,6,7,Q,E,Z**, compartilhado pelos modos do Completo. Inclui Chefes 2.9.14 e Dungeon 1.4.3, com os mesmos padrÃµes nos scripts separados.
- Atualize o Completo e recarregue. ConfiguraÃ§Ãµes salvas sÃ£o preservadas: para aplicar tambÃ©m num perfil jÃ¡ configurado, ajuste as duas listas em **Ajustes**. Novas configuraÃ§Ãµes recebem o padrÃ£o automaticamente.
- Sem alteraÃ§Ã£o na seleÃ§Ã£o de builds, tiers, distribuiÃ§Ã£o de pontos ou gastos de ouro. O solver Python nÃ£o precisa ser atualizado.
- Build reproduzÃ­vel e sintaxe dos scripts conferidos. Dos 101 testes JavaScript executados, 98 passaram; as mesmas trÃªs falhas de comandos `/f5`/`/reload` foram reproduzidas na main anterior. Sem teste ao vivo nesta alteraÃ§Ã£o.

## 3.21.0

- Atualize o Completo e recarregue. Inclui as correÃ§Ãµes de servidor do `@vem` da 3.20.1 e as cartas de chefe da 3.20.2. O **spot atual salvo** em Ajustes agora tambÃ©m Ã© usado por **Upar e Chefes + Upar** quando o personagem estÃ¡ no mesmo mapa: o bot vai Ã s coordenadas salvas e permanece farmando ali.
- Nesse mapa, o ponto salvo tem prioridade sobre densidade, disputa, baixo XP e ausÃªncia da lista recente de jogadores. Salvar outra coordenada atualiza o destino. Nos demais mapas, ao apagar o spot ou com coordenadas invÃ¡lidas, a escolha automÃ¡tica continua normalmente; o bot nÃ£o viaja atÃ© o mapa salvo apenas por causa dessa regra.
- O diagnÃ³stico e o painel identificam **spot salvo**. O farm de poÃ§Ãµes mantÃ©m o comportamento existente. O teste `test-spot-salvo.js` executa a funÃ§Ã£o real de navegaÃ§Ã£o de spot e cobre permanÃªncia, disputa, falta de dados, mudanÃ§a de mapa e retomada automÃ¡tica.

## 3.20.2

- Atualize o Completo e recarregue. Inclui o motor de Chefes 2.9.13. Em **Usar buffs e habilidades**, o bot tambÃ©m usa as cartas de chefe equipadas no GrimÃ³rio, nas vagas de teclas padrÃ£o `0`, `-` e `=`.
- Em Upar, Chefes + Upar, chefes de mapa e globais, verifica as cartas na rotina de combate. Alterna as vagas prontas quando termina a invocaÃ§Ã£o anterior. Ignora vagas vazias, desativadas ou em recarga, com intervalo mÃ­nimo de trÃªs segundos entre tentativas. NÃ£o equipa cartas nem muda as teclas.
- Testes simulados cobrem as trÃªs vagas, bloqueios, rotaÃ§Ã£o e continuidade das habilidades. Na verificaÃ§Ã£o ao vivo as vagas estavam vazias.

## 3.20.1

- Atualize o Completo em cada cliente, principalmente nos que ficaram em outro servidor, recarregue e envie uma nova ordem. O mÃ³dulo Upar 0.30.1 estÃ¡ incluÃ­do.
- `/vem` pelo ntfy e `@vem` no Grupo aceitam o servidor do lÃ­der por nome ou nÃºmero. A convocaÃ§Ã£o pode iniciar a troca antes de conhecer o mapa. O bot confere lÃ­der, grupo e servidor novamente antes de confirmar, registra a tentativa e procura o campo acessÃ­vel apÃ³s o reencontro.
- Se o jogo desfizer a PT, o cliente aguarda atÃ© cinco minutos por convite do mesmo lÃ­der no servidor de destino. NÃ£o envia convites automaticamente.
- Testes simulados cobrem Gama â†’ Ã”mega com e sem mapa, servidor numÃ©rico, lÃ­der offline e mudanÃ§a de destino durante a seleÃ§Ã£o. A transferÃªncia real entre clientes ainda precisa de validaÃ§Ã£o.

## 3.20.0

- Atualize o Completo somente apÃ³s validar e recarregue. Inclui `@vem`, `@f5`, `/reload` e o Farm sem ouro da 3.19.0. Na PT fixa, **somente o lÃ­der** convoca o grupo automaticamente quando um ou mais integrantes fixos online permanecem **15 segundos** marcados em outro campo de Up, inclusive quando esse estado estiver incorreto e o jogador estiver visÃ­vel por perto.
- A convocaÃ§Ã£o sÃ³ ocorre com o lÃ­der no mapa comum/fixo e usa o botÃ£o nativo **Convocar o grupo**. Se o estado corrigir antes do prazo, nenhuma aÃ§Ã£o Ã© feita. Offline, CaÃ§ada, outro servidor, arena, terceiros fora dos quatro nicks e Hitmaker nÃ£o disparam a regra.
- HÃ¡ no mÃ¡ximo uma tentativa automÃ¡tica por minuto, alÃ©m do cooldown nativo do jogo. O objetivo Ã© ressincronizar a PT sem convocaÃ§Ã£o em rajada. Testes cobrem divergÃªncia estÃ¡vel, correÃ§Ã£o antes do prazo, lideranÃ§a, arena, CaÃ§ada, servidor, terceiros e cooldown; nenhuma convocaÃ§Ã£o real Ã© enviada pela suÃ­te. No jogo, todos no mesmo mapa geraram zero chamadas em 20 segundos. A main 3.19.0 jÃ¡ apresentava trÃªs falhas antigas de teste sobre `/f5`/`/reload`; nÃ£o foram alteradas nesta entrega.

## 3.19.0

- Atualize o Bot Completo em cada navegador e recarregue o jogo. O mÃ³dulo Upar 0.29.1 jÃ¡ estÃ¡ incluÃ­do.
- Qualquer membro do Grupo pode enviar `@vem` para ligar Upar e seguir o lÃ­der, mesmo com o bot desligado. Desativa a agenda e prioriza o lÃ­der sobre mapa fixo, PT fixa e a preferÃªncia de troca automÃ¡tica de servidor. MantÃ©m os requisitos do jogo. `/follow off` encerra o acompanhamento.
- `@f5` recarrega os clientes do grupo. Ignora histÃ³rico e repetiÃ§Ãµes em dez segundos. Use apenas em grupos de confianÃ§a.
- **MudanÃ§a no ntfy** â€” `/vem` e `/f5` enviam as ordens ao Grupo. Para F5 individual use `/reload` ou o novo botÃ£o **F5 local**. BotÃµes F5 de notificaÃ§Ãµes antigas podem enviar a ordem coletiva.
- Upar, Build 1, Farm INT â†’ VIT, T1â€“T3 de todas as classes. Quando o jogo indica ouro insuficiente, reserva os pontos das compras pendentes anteriores e adianta apenas habilidades do preset com custo zero em ouro confirmado. Na prÃ³xima verificaÃ§Ã£o retoma a primeira prioridade pendente. MantÃ©m o gasto normal de ouro quando disponÃ­vel.

## 3.18.0

- Atualize o Completo e recarregue. Na PT fixa formada, **somente o lÃ­der** publica/atualiza o anÃºncio nativo enquanto houver vaga. O objetivo acompanha o mapa comum ou o mapa fixo configurado e o recado Ã© **PT fixa**. Vale no Upar e no Chefes + Upar com o motor compartilhado da 3.17.0.
- A renovaÃ§Ã£o respeita o limite nativo de **uma publicaÃ§Ã£o/atualizaÃ§Ã£o a cada 10 minutos**. PT 6/6, perda da lideranÃ§a, bot pausado, outro modo, Hitmaker ou party sem outro integrante fixo nÃ£o anunciam. Se o quadro jÃ¡ estiver aberto manualmente ou o botÃ£o estiver em recarga, o bot aguarda.
- O bot usa o controle Publicar/Atualizar do jogo, sem `sendChat` e sem chamada direta ao endpoint. O prÃ³prio servidor pode divulgar o anÃºncio no chat Geral conforme a regra nativa.
- Testes simulam publicaÃ§Ã£o, renovaÃ§Ã£o apÃ³s dez minutos, prevenÃ§Ã£o de duplicidade, PT cheia, lideranÃ§a, pausa, Hitmaker e recarga. Na instalaÃ§Ã£o real antes da integraÃ§Ã£o da 3.17.0, com Caio lÃ­der e vaga, o anÃºncio ficou com recado **PT fixa**, objetivo Picos Gelados e recarga de 9 minutos; nÃ£o houve repetiÃ§Ã£o em rajada.

## 3.17.0

- Atualize o Bot Completo pela main, recarregue e escolha **Modo â†’ Upar ou Chefes + Upar â†’ Mapa de caÃ§a**. Cada modo guarda **AutomÃ¡tico** ou **Mapa fixo** e seu prÃ³prio destino. AutomÃ¡tico mantÃ©m a progressÃ£o atual e Ã© o padrÃ£o na migraÃ§Ã£o; mapa fixo nÃ£o muda por nÃ­vel, Follow ou comparaÃ§Ã£o de XP e Ã© retomado apÃ³s voltar Ã  cidade/chefes. O seletor de Chefes de mapa permanece independente. Aplicar e Play/F8 reconhecem as novas escolhas.
- Upar 0.28.0 remove a rotina de caÃ§a separada do modo misto: Chefes + Upar passa pelo mesmo motor de progressÃ£o, PT fixa, grupo, spots, missÃµes e combate. MantÃ©m a lÃ³gica da 3.15.0 pelo menor nÃ­vel da PT e a limpeza de terceiros offline da 3.16.0, tambÃ©m durante a espera do modo misto. Destino fixo respeita nÃ­vel e acesso; indisponibilidade pausa com o motivo, sem trocar para outro mapa. No automÃ¡tico, indisponibilidade sem requisito de chefe permite usar um mapa anterior acessÃ­vel.
- Chefes 2.9.12 revoga a tarefa de campo antes de entrar num favorito, inclusive se uma nova autorizaÃ§Ã£o jÃ¡ tiver chegado enquanto um await antigo termina. Chefe de progressÃ£o jÃ¡ iniciado e seu baÃº sÃ£o concluÃ­dos antes de retomar favoritos. Luta/sorteio global e pausa suspendem o campo; depois retoma a escolha salva do modo misto.
- Grupo, PT fixa, troca de servidor e Modo Combate passam a ficar disponÃ­veis tambÃ©m no painel do modo misto e usam as preferÃªncias existentes. Revise PvP automÃ¡tico no Nv 50+. ManutenÃ§Ã£o e compras de poÃ§Ãµes usam as opÃ§Ãµes salvas em FunÃ§Ãµes; compras habilitadas podem gastar ouro. A distribuiÃ§Ã£o de atributos/habilidades/maestrias continua exclusiva de Upar. Builds (Build 1 padrÃ£o em Upar/misto), tiers e custos das aÃ§Ãµes permanecem iguais. Solver Python sem alteraÃ§Ãµes.
- Preserva nas fontes as correÃ§Ãµes de classe nas notificaÃ§Ãµes da 3.15.1; a versÃ£o do painel e do metadado passa a vir novamente da fonte Ãºnica do build, incluindo a correÃ§Ã£o da 3.15.2. Os 200 testes JavaScript passaram: simulam preferÃªncias independentes, mapas fixos, retorno Ã  cidade, menor nÃ­vel da PT em ambos os modos, cancelamento de viagem, favorito/CAPTCHA e baÃº de progressÃ£o. Sem rodada real no jogo nesta entrega.

## 3.16.0

- Atualize o Completo e recarregue. Inclui as correÃ§Ãµes da main atÃ© 3.15.2. Em uma PT fixa jÃ¡ formada, o personagem atual que for lÃ­der pode remover automaticamente **somente terceiros fora de Caio, VIRUS, 3nvull e Unm4ker** depois de 30 segundos offline contÃ­nuos.
- ReconexÃ£o antes do prazo zera a contagem. Integrantes fixos offline nunca sÃ£o removidos; terceiros online permanecem. Membros nÃ£o lÃ­deres nÃ£o executam kick, e Hitmaker/outros usuÃ¡rios fora da equipe ignoram a regra mesmo com PT fixa marcada.
- O kick usa o nick exato e aguarda a resposta do jogo; recusa nÃ£o Ã© registrada como remoÃ§Ã£o. Os testes simulam prazo, reconexÃ£o, lideranÃ§a, integrante fixo offline, terceiro online e Hitmaker. Nenhum kick real foi executado na validaÃ§Ã£o.
- Sem mudanÃ§a de builds, tiers, pontos ou ouro.

## 3.15.0

- Atualize o Completo e recarregue. PT fixa agora funciona por **integrantes, nÃ£o por lideranÃ§a**: Caio pode ser membro ou lÃ­der, e qualquer party contendo outro integrante fixo Ã© preservada. O prÃ³prio Caio tambÃ©m fica protegido quando estÃ¡ com VIRUS, 3nvull ou Unm4ker.
- A regra sÃ³ atua quando o personagem atual Ã© Caio, VIRUS, 3nvull ou Unm4ker. Hitmaker e outros terceiros ignoram PT fixa mesmo com o checkbox salvo. Com a opÃ§Ã£o ativa, os quatro nÃ£o aceitam convites nem anÃºncios de grupos comuns; convites de qualquer integrante fixo sÃ£o aceitos dentro do limite de 20 nÃ­veis.
- O mapa do Upar passa a ser o melhor liberado pelo **menor nÃ­vel vÃ¡lido entre os integrantes fixos presentes**. Os mais altos podem voltar de mapa e ficam com a puniÃ§Ã£o de XP do campo inferior, ajudando os menores a alcanÃ§ar o grupo e evitando que a diferenÃ§a ultrapasse 20. NÃ­vel desconhecido segura a navegaÃ§Ã£o; integrante ausente e terceiros nÃ£o bloqueiam.
- Follow nÃ£o pode desfazer uma PT fixa ao trocar de servidor nem levÃ¡-la a um mapa diferente do destino comum. Trocar de uma party comum para uma fixa exige duas leituras do anÃºncio. Play/F8 agora detecta PT fixa e todas as opÃ§Ãµes de grupo pendentes.
- A matriz de testes percorre os quatro personagens como usuÃ¡rio e como outro integrante/lÃ­der, Hitmaker com a opÃ§Ã£o ligada, diferenÃ§a de 20/21 nos convites, mapa comum subindo de 35 para 36/40, retorno do mais alto e Follow. Sem mudanÃ§a de builds, tiers, pontos ou ouro.

## 3.14.1

- Atualize o Bot Completo pela main e recarregue. O motor Dungeon 1.4.2 mantÃ©m quebrÃ¡veis da Tumba pendentes atÃ© confirmar a morte do objeto; nas paredes, exige tambÃ©m a abertura real da passagem no mapa. Aproxima pelo lado acessÃ­vel e nÃ£o aplica o prazo genÃ©rico de 40 segundos nem conclui o alvo apenas por proximidade ou desaparecimento do ator.
- Sem dano por 15 segundos, tenta outra posiÃ§Ã£o de ataque. ApÃ³s trÃªs tentativas sem avanÃ§o, pausa sem registrar conclusÃ£o; se a parede morreu e a passagem nÃ£o abriu em 10 segundos, pausa com esse motivo. Pausar e retomar reinicia o prazo da tentativa. A busca de pontos junto Ã  parede reutiliza Ã¡reas conectadas do mapa para evitar repetir caminhos impossÃ­veis.
- Confirmar a abertura recoloca moedas e baÃºs ignorados na busca. BaÃºs sem confirmaÃ§Ã£o continuam pendentes apÃ³s duas tentativas; na Tumba, a coleta Ã© conferida pelo estado individual do minimapa, evitando considerar outro aumento do contador como prova de abertura daquele baÃº.
- Os 189 testes JavaScript passaram. RegressÃµes simuladas cobrem a parede inicial, o primeiro ataque insuficiente, alvo com mais de 40 segundos, abertura atrasada, ator desaparecido, tentativas por posiÃ§Ãµes diferentes, coleta de moeda/baÃº e retomada apÃ³s pausa. A rodada real desta versÃ£o ainda precisa ser conferida.
- Nenhuma configuraÃ§Ã£o nova; solver Python, builds, tiers, pontos, ouro e consumo de chaves permanecem iguais. Preserva PT fixa e progressÃ£o por nÃ­vel da 3.14.0.

## 3.14.0

- Atualize o Completo e recarregue. Em **Upar â†’ Grupo e combate em campo**, o novo checkbox **PT fixa Â· Caio, VIRUS, 3nvull e Unm4ker** fica desmarcado por padrÃ£o. Sem ele, o modo solo nÃ£o usa a prioridade nem a proteÃ§Ã£o da PT do Caio.
- Com PT fixa ativa, as regras da 3.13.0 passam a valer: prioridade para convites/anÃºncios do Caio, proteÃ§Ã£o contra saÃ­da automÃ¡tica quando a diferenÃ§a Ã© de atÃ© 20 nÃ­veis e validaÃ§Ãµes de nick, vaga, faixa e party.
- A troca de mapa no Upar sÃ³ ocorre depois que todos os integrantes fixos presentes na PT â€” Caio, VIRUS, 3nvull e Unm4ker, exceto o prÃ³prio personagem â€” tÃªm o nÃ­vel mÃ­nimo do destino. NÃ­vel desconhecido aguarda; quem nÃ£o estÃ¡ na PT e jogadores fora dessa equipe nÃ£o bloqueiam. O Follow respeita a mesma condiÃ§Ã£o.
- Marcar PT fixa ativa Gerenciar grupo; desmarcar Gerenciar grupo desativa PT fixa. Sem mudanÃ§a de builds, tiers, pontos ou ouro. Inclui as correÃ§Ãµes da Tumba 3.13.1. Testes cobrem o limite exato do nÃ­vel, integrantes presentes/ausentes, solo, Follow e persistÃªncia do checkbox.

## 3.13.1

- Atualize o Bot Completo pela main e recarregue a aba. O motor Dungeon 1.4.1 entra na cÃ¢mara antes de ligar o AutomÃ¡tico e usar skills contra o chefe. A posiÃ§Ã£o atual de um chefe que veio atÃ© a ponte nÃ£o substitui o destino fixo da sala. Se o personagem sair da cÃ¢mara durante a luta, volta para dentro antes de retomar os ataques. MantÃ©m a verificaÃ§Ã£o de poÃ§Ãµes a cada 100 ms e pausa se nÃ£o conseguir entrar ou avanÃ§ar por 12 segundos.
- Corrige a Ãºltima estÃ¡tua da Tumba: empurra primeiro para a esquerda, usando a faixa lateral, e depois desce Ã  placa. Escolhe posiÃ§Ãµes de apoio que respeitam as paredes e o tamanho do personagem, aproxima com movimentos curtos e ajusta o alinhamento lateral para alcanÃ§ar o empurrÃ£o. Continua exigindo confirmaÃ§Ã£o da placa pelo jogo e mantendo as pausas por posiÃ§Ã£o invÃ¡lida ou falta de avanÃ§o.
- Os 177 testes JavaScript passaram. RegressÃµes simuladas cobrem a aproximaÃ§Ã£o da Ãºltima estÃ¡tua por trÃªs lados, as trÃªs placas com colisÃ£o do corpo/estÃ¡tua, entrada na cÃ¢mara nas trÃªs dungeons, retorno apÃ³s cair na ponte, chefe fora da sala e passagem bloqueada. NÃ£o foi realizada uma rodada automÃ¡tica no jogo nesta versÃ£o.
- Nenhuma configuraÃ§Ã£o nova; solver Python, builds (Dungeon mantÃ©m Build 2 configurÃ¡vel), tiers, pontos, ouro e consumo de chaves permanecem iguais.

## 3.13.0

- Atualize o Completo e recarregue a aba. Upar 0.24.0 prioriza a party cujo lÃ­der Ã© exatamente **Caio** quando a diferenÃ§a entre os nÃ­veis Ã© de atÃ© 20, inclusive 20. Estando nessa PT, a decisÃ£o automÃ¡tica nÃ£o sai por XP, inatividade, outra sala, CaÃ§ada, lÃ­der offline ou outro servidor. NÃ­vel temporariamente desconhecido mantÃ©m a PT por seguranÃ§a; 21 nÃ­veis confirmados restauram a regra normal.
- Solo, o bot aceita convite identificado do Caio sem exigir proximidade ou mesmo mapa. O quadro prioriza anÃºncios vÃ¡lidos do Caio em qualquer mapa, mesmo com uma vaga em outro servidor. PT cheia, faixa incompatÃ­vel, nick parecido e dados divergentes sÃ£o ignorados. Para sair de outra PT, exige um anÃºncio vÃ¡lido do Caio; a troca remota mantÃ©m duas leituras e as opÃ§Ãµes de grupo/servidor.
- As decisÃµes agora incluem o ID da party para invalidar uma leitura antiga se o grupo mudar. A saÃ­da automÃ¡tica aguarda a resposta do jogo e nÃ£o registra sucesso quando Ã© recusada.
- Sem alteraÃ§Ã£o de builds, tiers, pontos ou ouro. Inclui as dungeons Galeria e Tumba da 3.12.6. Os cenÃ¡rios estÃ£o em `test-grupo.js`; a conta disponÃ­vel Ã© do prÃ³prio Caio, portanto a proteÃ§Ã£o entre dois personagens foi validada por simulaÃ§Ã£o.

## 3.12.6

- Publicado na main: atualize o Bot Completo, recarregue e selecione **Modo â†’ Dungeon â†’ Tumba do FaraÃ³ Esquecido**. O motor Dungeon 1.4.0 adiciona a Tumba, preservando Galeria e Fornalha. O README passa a orientar a atualizaÃ§Ã£o pela main; o cÃ³digo validado e a versÃ£o 3.12.6 permanecem iguais.
- Empurra as trÃªs estÃ¡tuas pelas rotas mapeadas, usando as setas e a posiÃ§Ã£o atual dos objetos; a segunda usa uma faixa lateral junto Ã  parede. SÃ³ conclui cada empurrÃ£o quando a placa correspondente Ã© ativada pelo jogo. Faz a sequÃªncia A5 â†’ A3 â†’ A7 â†’ A6 â†’ A4, busca quebrÃ¡veis vivos e cÃ¢maras secretas, evita alavancas falsas e mÃ­micos e guarda o baÃº de vitÃ³ria para depois do chefe.
- A Tumba lÃª os blocos atuais pelo minimapa nativo para planejar portas e passagens. Pausa se essa leitura falhar, se uma estÃ¡tua sair do trajeto, nÃ£o avanÃ§ar ou nÃ£o houver objetivo alcanÃ§Ã¡vel por 90 segundos. NÃ£o altera a posiÃ§Ã£o de objetos nem solicita abertura de portas ao motor. A saÃ­da continua condicionada aos 100% do HUD.
- Corrige a identificaÃ§Ã£o de inimigos da onda da Galeria para aceitar `cacaId`, alÃ©m de `mpId` e `id`.
- A nova gravaÃ§Ã£o comprova conclusÃ£o manual em 100% com 8 moedas e 10 baÃºs. Os 169 testes JavaScript passaram; os testes com o mapa gravado cobrem as trÃªs placas, sequÃªncia, portas, quebrÃ¡veis, cÃ¢maras, baÃº de vitÃ³ria, saÃ­da e pausa. A rodada automÃ¡tica completa ainda precisa ser validada no jogo.
- Solver Python e configuraÃ§Ã£o de OCR permanecem iguais. Sem mudanÃ§a nos padrÃµes de build (Dungeon mantÃ©m Build 2, configurÃ¡vel), tiers, distribuiÃ§Ã£o de pontos ou ouro. Entradas e repetiÃ§Ã£o continuam gastando chaves pelo fluxo existente, com a CaÃ§ada em ondas bloqueada nesse modo.

## 3.12.5

- Atualize o Bot Completo, recarregue e selecione **Modo â†’ Dungeon â†’ Galeria Esquecida**. O motor Dungeon 1.3.0 adiciona a Galeria Ã  lista, preservando a Fornalha e mantendo dungeons nÃ£o mapeadas bloqueadas.
- A gravaÃ§Ã£o manual enviada confirma 100%: 5 moedas, 8 baÃºs, 4 alavancas, cÃ¢mara secreta e Terrogar. A automaÃ§Ã£o usa objetivos e estado atual do jogo; entra pela Entrada B somente quando o botÃ£o Ã© liberado, busca os inimigos da onda e consulta a colisÃ£o real antes de considerar a barreira aberta. NÃ£o solicita abertura de portas ao motor.
- Testes com o mapa e as transiÃ§Ãµes gravados cobrem cÃ¢mara secreta, Entrada B, barreira, alavancas, baÃº de vitÃ³ria, saÃ­da em 100% e pausa. A rodada automÃ¡tica completa ainda precisa ser validada no jogo.
- Sem mudanÃ§a nos padrÃµes de build, tiers ou distribuiÃ§Ã£o de pontos/ouro. A entrada e a repetiÃ§Ã£o continuam consumindo as chaves da Dungeon pelo fluxo existente, com a CaÃ§ada em ondas bloqueada durante esse modo.

## 3.12.4

- Atualize o Bot Completo e recarregue a aba. A Dungeon bloqueia a opÃ§Ã£o Manter a CaÃ§ada ligada, inclusive na Rotina completa. O bot confirma a parada das ondas antes da entrada e impede que a manutenÃ§Ã£o religue a CaÃ§ada entre partidas.
- A preferÃªncia salva para os demais modos Ã© preservada. Sem mudanÃ§as em builds, tiers, gastos de pontos ou ouro.

## 3.12.3

- Atualize o Completo e recarregue. Em Upar, Build 1, o perfil Farm com INT e VIT verifica a prÃ©via separada dos atributos e o saldo apÃ³s confirmar cada lote de atÃ© 25 pontos. A distribuiÃ§Ã£o funciona mesmo com habilidades em reserva.
- A identificaÃ§Ã£o usa a classe, os ranks e o tier do herÃ³i ativo quando disponÃ­veis. MantÃ©m os presets de T1 a T3 e a ordem das compras. Com Farm completo selecionado, avisos reconhecidos de ouro e rank mÃ¡ximo de maestria podem ser confirmados automaticamente. Esses gastos podem exigir Pedra para reverter. Manual nÃ£o gasta pontos.
- Testes simulados em `test-farm-atributos.js` com 87 pontos, as seis classes, pausa, Manual e troca de build.

## 3.12.2

- O ntfy filtra os Ãºltimos dez minutos pelo servidor. A verificaÃ§Ã£o usa o horÃ¡rio da resposta HTTP e deixa de depender do relÃ³gio do computador. A primeira consulta apÃ³s atualizar ou reativar registra o histÃ³rico sem executar ordens anteriores. Aguarde a primeira consulta antes de reenviar o comando.
- No Upar automÃ¡tico, uma oferta de chefe de mapa fora da faixa que permanecer aberta por oito segundos pode ser cancelada para retomar a progressÃ£o. O Follow tem prioridade. Se o caminho estiver bloqueado pelo chefe local, o bot volta a procurÃ¡-lo pelo mapa.

- Atualize o Completo e recarregue a aba. O Upar 0.23.3 conta apenas entradas confirmadas na luta do chefe de progressÃ£o. Falhas de abertura e botÃµes bloqueados deixam de consumir tentativas.
- ApÃ³s trÃªs entradas confirmadas em cinco minutos, o log indica o tempo restante atÃ© a prÃ³xima tentativa. A espera termina pelo relÃ³gio. Sem mudanÃ§as de builds, gastos ou chat.

## 3.12.1

- Atualize o Bot Completo e recarregue todas as abas do jogo. O Upar 0.23.2 remove o envio de mensagens no grupo e a publicaÃ§Ã£o de anÃºncios de lÃ­der que podiam aparecer no Geral. As opÃ§Ãµes antigas deixam de aparecer e sÃ£o ignoradas mesmo em perfis jÃ¡ salvos.
- Convites, pedidos de entrada, Follow e leitura do chat do sistema continuam disponÃ­veis. Sem alteraÃ§Ã£o de builds, tiers ou gastos.

## 3.12.0

- Atualize o Bot Completo, recarregue o jogo e selecione **Chefes + Upar**. Marque favoritos no jogo e mantenha a entrada em chefes habilitada. O novo modo usa o AutomÃ¡tico em um ponto de caÃ§a entre chefes globais e volta ao campo apÃ³s a luta e o sorteio.
- A SobrevivÃªncia fica ligada durante esse modo, sem alterar as preferÃªncias dos demais. Ajuste os limites das poÃ§Ãµes, usando zero para desativar cada tipo. Uma Ãºnica build para campo e arena, por padrÃ£o Build 1. Sem compra automÃ¡tica, distribuiÃ§Ã£o de pontos ou restriÃ§Ã£o nova de tier.

## 3.11.2

- Atualize o Bot Completo e recarregue a aba. No Follow, apÃ³s trocar de servidor, o convite exige o nome exato do lÃ­der. Convites sem identificaÃ§Ã£o ou com informaÃ§Ãµes divergentes ficam para confirmaÃ§Ã£o manual.
- Quando o grupo Ã© recriado no destino, o Follow confirma o lÃ­der e o servidor antes de salvar o novo ID e retomar a navegaÃ§Ã£o. A janela continua em cinco minutos. Motor Upar 0.23.1. Sem mudanÃ§as em builds, tiers ou gastos.

## 3.11.1

- Atualize o Bot Completo e recarregue a pÃ¡gina. Para registrar uma partida manual, aplique **Aprendizado de Dungeon** antes de entrar. Os mÃ³dulos automÃ¡ticos ficam desligados. Baixe o JSON na mesma aba antes de fechÃ¡-la. A Tumba ainda nÃ£o tem rota automÃ¡tica.
- Em Upar, selecionar Manual salva a escolha imediatamente e interrompe novos gastos automÃ¡ticos com atributos, habilidades e maestrias. Play e F8 verificam mudanÃ§as no plano. As compras jÃ¡ enviadas ao jogo nÃ£o sÃ£o revertidas. Os padrÃµes, builds e tiers da 3.11.0 permanecem disponÃ­veis.
- Dungeon 1.2.1 reaplica as setas apÃ³s 1,2 s de imobilidade longe do alvo. Recalcular a rota nÃ£o reinicia o contador do botÃ£o Destravar, acionado apÃ³s 9 s sem avanÃ§ar e com pelo menos 30 s entre cliques.

## 3.11.0

- Atualize o Completo e recarregue a aba. Corrigido o loop que abria e fechava Menu ao preparar a Build: a sequÃªncia Menu â†’ Habilidades agora espera a interface, nÃ£o clica para fechar um Menu jÃ¡ aberto e escolhe o botÃ£o Habilidades visÃ­vel dentro dele.
- `/follow` prioriza o botÃ£o nativo **Seguir lÃ­der** para ir ao campo dele, com fallback para a navegaÃ§Ã£o por mapa. No campo, procura spot livre e, se nÃ£o houver, usa o menos disputado em vez de esperar indefinidamente.
- Se o lÃ­der estiver em outro servidor e a troca estiver permitida em Upar, o bot usa o seletor e a confirmaÃ§Ã£o de servidor. Se a party se desfizer, mantÃ©m a transferÃªncia pendente por cinco minutos e sÃ³ aceita convite identificado do mesmo lÃ­der.
- Avisos de essÃªncia no ntfy agora reconhecem como um Ãºnico drop as mensagens **VocÃª ganhouâ€¦ no sorteio** e **Rodadaâ€¦: seu personagem ganhouâ€¦**. A deduplicaÃ§Ã£o usa minuto, nome e quantidade; outros drops e outros jogadores nÃ£o sÃ£o afetados.
- Upar 0.23.0. Sem alteraÃ§Ã£o de planos de Build, gastos de pontos ou ouro. Passaram 132 testes JavaScript, 9 testes Python e todos os scripts adicionais. A rodada real no Chrome confirmou uma Ãºnica sequÃªncia Menu â†’ Habilidades â†’ Build 1, sem loop. NÃ£o havia party/lÃ­der na conta: os fluxos de Follow foram validados em simulaÃ§Ã£o.

## 3.10.2

- Atualize o Completo e recarregue a aba. Com comandos ntfy ativos, envie `/follow` para priorizar o campo do lÃ­der no modo Upar. Todas as respostas de Follow trazem **Seguir**, **Status** e **Parar de seguir**.
- Adicionados `/follow status` e `/follow off`. Follow inicia desativado, mantÃ©m spot independente, respeita servidor e acesso ao campo e suspende as mudanÃ§as automÃ¡ticas de grupo. Sem alteraÃ§Ã£o de builds ou compra de pontos. Motor Upar 0.22.2.
- Testes locais de comandos e botÃµes sem publicar no ntfy.

## 3.10.1

- Atualize o Completo e recarregue a aba. O Upar 0.22.1 compara duas amostras de 45 s de XP do Sistema quando a maioria entre os dois campos estÃ¡ no anterior, com pelo menos dois colegas confirmados lÃ¡. Pode retornar se a vantagem medida passar de 15% ou testar o anterior se nÃ£o houver histÃ³rico e a projeÃ§Ã£o indicar pelo menos 25% de vantagem.
- RevisÃ£o de presenÃ§a e proteÃ§Ã£o contra trocas repetidas. Sem mudanÃ§a nos presets ou nos gastos de pontos. Testes simulam vantagem, desvantagem e migraÃ§Ã£o dos colegas.

## 3.10.0

- Bot Completo 3.10.0 e mÃ³dulo Upar 0.22.0. Atualize o Completo e recarregue o jogo. Em Modo â†’ Upar â†’ Grupo e combate em campo, revise os novos padrÃµes antes de ligar. NÃ£o ative o Upar avulso junto com o Completo.
- GestÃ£o de grupo, convites locais, chat de grupo, comparaÃ§Ã£o e troca entre servidores ficam ligados no Upar. AnÃºncio opcional de lÃ­der desligado. O algoritmo considera a presenÃ§a no campo, bÃ´nus de grupo, anÃºncios e evoluÃ§Ã£o do XP no Sistema.
- ProgressÃ£o por chefe registrado e destino liberado, ajuda breve com puniÃ§Ã£o e limite de repetiÃ§Ã£o dos avisos. Sem alteraÃ§Ã£o de gastos de builds ou atributos.
- Modo Combate automÃ¡tico ligado por padrÃ£o no campo a partir do nÃ­vel 50, sujeito ao mÃ­nimo do jogo. HÃ¡ risco de PvP. Duas quedas em cinco minutos suspendem por 30 minutos quando o jogo permite. Desmarcar o controle deixa o PvP atual sob responsabilidade do jogador.
- ValidaÃ§Ã£o local em interface simulada com `node test-grupo.js`. Sem rodada real no personagem.

## 3.9.0

- PreparaÃ§Ã£o pela aba Builds para as seis classes nos tiers 1 a 3, com pausa, inÃ­cio sem cÃ³pia, registro de compras, interrupÃ§Ã£o e retorno Ã  Build 1.
- Build 2 prioriza Joalheiro ou Pescador atÃ© o nÃ­vel 51. Ã‰ possÃ­vel comprar sÃ³ a profissÃ£o. O perfil antigo de DG no Upar migra para Manual.
- ComparaÃ§Ã£o de Arcanista com ranks de ataques e crÃ­tico e revisÃ£o dos Ã­ndices de alvo Ãºnico em [Builds](BUILDS.md).
- PreparaÃ§Ã£o validada em interface simulada. Falta validaÃ§Ã£o no jogo real.

## 3.8.0

- Nova aba **Builds** com 54 planos de evoluÃ§Ã£o, cobrindo seis classes, trÃªs tiers e trÃªs builds. Barra de World Boss baseada nas compras da Build 1.
- Upar pode investir em habilidades e maestrias da Build 2 de DG e Forja ou da Build 3 VIP de PvP quando o perfil correspondente estiver selecionado. Essas duas opÃ§Ãµes nÃ£o alteram atributos. Maestrias usam ouro.
- Removidas as opÃ§Ãµes Original e Simular. Ambas migram para Manual. Para ativar compras, escolha a build e o plano em Modo â†’ Upar, aplique e recarregue.
- Ajustada a abertura de Habilidades para o botÃ£o atual do jogo. Corrigida a seleÃ§Ã£o de pontos quando a build muda.
- IncluÃ­dos [critÃ©rios de otimizaÃ§Ã£o e testes controlados](BUILDS.md). A barra continua manual. NÃ£o houve mediÃ§Ã£o em partidas reais.

## DocumentaÃ§Ã£o Â· 18/12/2026

- Explicadas as cinco opÃ§Ãµes de distribuiÃ§Ã£o de pontos de Upar, incluindo o comportamento de Original e Simular no Tier 3.
- Corrigida a indicaÃ§Ã£o antiga de que toda distribuiÃ§Ã£o era manual.
- Criado este histÃ³rico com as versÃµes recentes. As prÃ³ximas mudanÃ§as devem atualizar este arquivo no mesmo commit.

## [3.7.1.1](https://github.com/cmestres/arc-bots/commit/0dea53719bc02adfcd1c9b4a304c9a08ca64153f)

- Novo modo **SobrevivÃªncia** para usar apenas poÃ§Ãµes, sem trocar a build. Ative **Tomar poÃ§Ãµes** em FunÃ§Ãµes e configure os limites em Ajustes.
- VerificaÃ§Ã£o de poÃ§Ãµes a cada 50 ms e de habilidades e reforÃ§os em Upar a cada 100 ms. Recargas e limitaÃ§Ãµes do navegador continuam valendo.

## [3.7.1](https://github.com/cmestres/arc-bots/commit/35c1b4619c836693deca3da58d8de870b1dffa3c)

- O bot ligado tenta fechar o Cupom RelÃ¢mpago pelo X em todos os modos, inclusive em quadros internos acessÃ­veis. NÃ£o depende do botÃ£o Resgatar. Com o bot desligado, a janela fica aberta.

## [3.7.0](https://github.com/cmestres/arc-bots/commit/5ec28b0603ea584b5bfa8b8d08197f53fd80616b)

- Adicionados 18 planos para seis classes nos Tiers 1 a 3, com Ritmo de CaÃ§a 5 e Fluxo Arcano 2.
- Novo seletor **Pontos Â· Build 1** em Upar. A opÃ§Ã£o Original continua limitada aos Tiers 1 e 2. Para usar o novo plano, selecione Farm ou SÃ³ habilidades e maestrias. Simular permite conferir a prÃ³xima compra.
- Farm distribui INT e depois VIT. Atributos sÃ£o compartilhados entre builds. Maestrias gastam ouro.

## [3.6.15](https://github.com/cmestres/arc-bots/commit/e2b8b1623c391658d7696a718a71c20d91bdfe44)

- A busca visual de jazidas deixou de pausar apenas por ultrapassar o limite de coordenadas do salÃ£o inicial.

## [3.6.14](https://github.com/cmestres/arc-bots/commit/f74a630af70af250f26d06df40fd2b7153c6c74b)

- MineraÃ§Ã£o com deslocamentos de atÃ© 20, 25 e 30 casas e leitura visual em movimento. O bot interrompe a exploraÃ§Ã£o se o personagem ficar imÃ³vel apÃ³s cinco tentativas.
