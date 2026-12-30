# ARC Bot Completo

## DG em Grupo · 3.43.165

Nova função **Modo → Função → DG em Grupo** para a dungeon **As Seis Prisões** (`ARC_ETAPAS`). Na mesma tela escolha uma das opções:

- **Sou líder do grupo** + **Nomes dos jogadores do grupo:** o bot confere `ARC_PARTY`; se você ainda não estiver em grupo (ou faltar alguém da lista), envia os convites de grupo para os nomes separados por vírgula, em ciclos, até a PT ficar completa. Depois abre a sala de **2, 4 ou 6 jogadores** (campo *Jogadores na sala*) e clica em **Criar sala**.
- **Grupo completo (PT desconhecida):** para quando você já está numa party cheia de desconhecidos; não convida ninguém e só entra na sala do líder.
- **Nenhuma das duas marcadas:** o bot apenas aguarda o convite do líder, aceita automaticamente e depois entra na sala dele.

As opções **Sou líder do grupo** e **Grupo completo** são mutuamente exclusivas: marcar uma deixa a outra cinza e desmarcada. Com a PT formada, o bot encontra a sala do líder na lista (ou cria a sua) e aguarda o preenchimento. Dentro da dungeon ele amplia o Automático para perseguir todas as ondas e o chefe, usa as skills do jogo, toma poções de Vida/Mana pelos limites de **Ajustes → Poções** (as poções são manuais nesta dungeon) e, ao fim de cada mapa, vota **Força** e leva o grupo até a barreira de luz. Os votos e a travessia são automáticos; o resumo da função aparece em **Modo em execução**.

**Para atualizar:** recarregue `arc-hardening/vtbox.js` (3.43.165) em `chrome://extensions` e dê F5. A Build da função segue a seleção de Build do Modo (padrão Build 1; se a Build 2 estiver sem habilidades na barra, cai para a Build 1 como na Dungeon solo). Nenhum ponto, ouro, barra ou tier é alterado.

## Diárias · 3.43.135

Escolha **Modo → Função → Diárias**, selecione a Dungeon no campo que aparece e clique em **Aplicar modo e recarregar**. Ao ligar o bot, ele executa a rotina do dia nesta ordem:

1. **Praça:** para a Caçada se estiver ativa e viaja para a Praça (`ARC_CASA`, padrão `portal7`).
2. **Pescaria:** na Praça, pesca na Enseada até as minhocas acabarem, a mochila encher ou os pesqueiros esgotarem. Se não houver vara no inventário e existir um botão de compra de vara na tela, o bot compra; no ARC 5.6 o jogo não exige vara e o bot segue normalmente.
3. **Dungeon:** volta à Praça, abre a janela das Dungeons e faz a Dungeon selecionada (mesmo motor do modo Dungeon, até acabarem as chaves ou a condição de parada).
4. **Pepitas:** volta à Praça, minera no salão inicial até completar as 10 pepitas do dia (ou o jogo avisar que acabaram). Ao concluir, pausa o bot e envia no ntfy **“ARC: rotina diária encerrada”**.

Na **3.43.136** o motor de Dungeon também inicia o ciclo no modo Diárias (antes ele só ligava em Dungeon e Chefes + Dungeon e o bot parava na Praça em “Diárias · Dungeon”).

A fase fica salva por personagem/dia de Brasília em `vtDiariasDiaV1`: um F5 no meio da rotina continua da fase atual; à meia-noite volta para a Pescaria. Se você ligar o bot de novo depois de a rotina do dia ter encerrado, ela recomeça pela Pescaria. As builds usadas em cada fase são as configuradas para Pescaria, Dungeon e Mineração (padrão Build 2). Para atualizar, recarregue `arc-hardening/vtbox.js` (3.43.135) em `chrome://extensions` e dê F5.

**Diárias automáticas (3.43.161):** em **Modo → Diárias automáticas (Brasília)** marque a opção, escolha o horário e clique em **Aplicar modo e recarregar** — pode manter a função atual (ex.: Upar). No horário, o bot guarda a função/configuração atuais, para o que está fazendo, roda Diárias e, ao concluir, recarrega de volta na mesma função. Vale uma vez por dia de Brasília; se já estiver em Diárias, não interrompe. Quando as Diárias rodam agendadas, não ficam pausadas ao final: voltam para a função anterior. O modo Diárias manual continua pausando e avisando no ntfy ao terminar.

## Morvo / montarias · 3.43.134

Com o bot ligado, a janela do **Morvo, o Mascarado** (aba Montarias, `#panelSkins` no modal da cidade) é fechada sozinha pelo X do slot, e o aviso “Escolha a sua montaria / Você precisa ter uma montaria” é cancelado em **Agora não**. Para atualizar, recarregue `arc-hardening/vtbox.js` (3.43.134) em `chrome://extensions` e dê F5.

## Janela Sobrevivência · 3.43.133

O painel **Sobrevivência** (`#sobWin`, aberto pela Rhea) pode ficar sobre o campo e bloquear os cliques; com o bot ligado ele é fechado automaticamente pelo `.sob-x`. Para atualizar, recarregue `arc-hardening/vtbox.js` (3.43.133) em `chrome://extensions` e dê F5.

## Evolução de Tier · 3.43.132

Com **Evoluir de Tier automaticamente** ligado e o bot **ligado**, ao chegar ao nível máximo do Tier o bot abre **Menu → Evolução**; se o clique físico falhar, usa `ARC_EVO.abrir()` como reserva, confere os requisitos e clica em **Evoluir**. Depois de evoluir, o herói recomeça no Nv 1 do próximo Tier. Sem requisitos (ex.: **Mapas da Caçada** pendentes) o bot registra o que falta e tenta de novo a cada minuto.

Para atualizar, recarregue `arc-hardening/vtbox.js` (3.43.132) em `chrome://extensions`, dê F5 no jogo e deixe o bot **LIGADO**. Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## Caçada e evolução de Tier · 3.43.131

No ARC 5.6 cada mapa/nível da Caçada (Normal, Veterano, Elite, Pesadelo, Calamidade, Apocalipse) precisa de `ARC_CACA_NV.meta()` ondas — 30 por padrão — para ser concluído e abrir o próximo. O bot agora detecta a conclusão, para a Caçada, recarrega os níveis do jogo, volta ao mapa-múndi e entra no próximo nível aberto, registrando o mapa para **Mapas da Caçada** da evolução de Tier. Se o próximo ainda não estiver liberado, tenta de novo em 1 minuto em vez de ficar preso no mesmo mapa. Quando a Caçada está na janela flutuante, o bot usa o botão **Parar caçada** de `#huntSolto`.

Para atualizar, recarregue `arc-hardening/vtbox.js` (3.43.131) em `chrome://extensions`, dê F5 no jogo e ligue o bot. Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## Avisos do ARC 5.6 · 3.43.129

Com o bot ligado, o aviso **Teto diário de Presa** (`#presaCapBox`) é fechado sozinho pelo botão **Entendi**, assim como os avisos de atualização do servidor `.arcUpdAvBox` (**Atualização em 10 minutos** e **Atualizando agora** — o bot prefere **Agora não**). Eles cobriam o centro da tela e podiam prender a confirmação da build ou a lista de chefes. No modo **Chefes globais**, com a aba do jogo em foco, o bot abre **Combate ao Chefe**, entra no favorito vivo e luta; confira também que o bot está **LIGADO** (painel/F8) e que a Build configurada já foi confirmada.

Para atualizar, recarregue `arc-hardening/vtbox.js` (3.43.129) em `chrome://extensions` e recarregue o jogo com F5. Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## Grupo Fixo e escolha de party · 3.43.128

Em **Modo → Upar** ou **Modo → Chefes + Upar**, abra **Grupo e combate em campo**. A opção **Grupo Fixo** tem um campo com os nomes dos participantes separados por vírgula (padrão `Caio, VIRUS, 3nvull, Unm4ker`). Ela vale para os personagens cujo nome está na lista.

Com **Grupo Fixo** marcado, o bot permanece no mesmo grupo e servidor: não troca de servidor, não remove ninguém da lista e abandona um líder que não esteja nela para formar o grupo fixo. O mapa é escolhido pelo menor nível entre os integrantes da lista presentes: todos farmam juntos até o mais fraco liberar o próximo mapa. Se ele ganhar o nível mas não migrar em 15 minutos, todos ficam no mapa inferior (ou voltam para ele) em vez de se separar. O líder, sempre um nome da lista, anuncia o mapa atual em intervalos aleatórios de 10–25 minutos, aceita pedidos compatíveis e convida jogadores do mesmo mapa (inclusive com o grupo já formado, pelo **Gerenciar grupo**). Jogadores fora da lista que ficarem 15 minutos seguidos offline ou em outro servidor são removidos; quem está apenas em outro mapa continua no grupo.

Sem **Grupo Fixo**, o bot procura o anúncio com o maior número de jogadores que consegue entrar, inclusive em outro servidor, e revê a procura a cada 20 minutos. Quando já está em grupo, prioriza farmar no mapa onde está a maior parte dos integrantes (salvo mapa manual/fixo escolhido em Modo); o limite de seis vagas segue o valor informado pelo jogo. As opções de **Convidar jogadores**, **Comparar servidores** e **Modo Combate** continuam valendo no grupo comum. Com **Grupo Fixo** marcado, **Comparar servidores e trocar se compensar** fica cinza e bloqueada, porque são incompatíveis: o Grupo Fixo nunca troca de servidor.

Para atualizar, recarregue `arc-hardening/vtbox.js` (3.43.130) em `chrome://extensions` e recarregue a aba do jogo; depois confira a lista em **Modo → Upar**. Sem mudanças em builds, pontos, ouro, AHK ou OCR.

## Evento · 3.43.0

Escolha **Modo → Evento**, confira a build e clique em **Aplicar modo e recarregar**. Depois ligue o bot. Ele upa no campo pelo mesmo motor do Upar e mantém o **Automático nativo**; o bot usa as **skills e buffs da barra** (todos os atalhos com skill alocada, por tecla física), mas não usa poções, cartas, vendas, ovos nem distribuição de pontos pelo bot, mesmo se essas opções estiverem ligadas nos outros modos.

Na espera, consulta somente a aba **Evento**. Entra no chefe quando o HP estiver **abaixo de 90%**: 89% entra; 90% não. Favoritos e chefes T3 não têm prioridade nesse modo. CAPTCHA e a proteção de conexão continuam ativos. Não há opção de pontos ou mapa fixo nesse modo.

## Evolução de Tier automática · 3.43.102

Em **Modo → Função → Upar** ou **Chefes + Upar**, use o switch **Evoluir de Tier automaticamente (Nv 100/200/400/600)**. A mudança é salva na hora, sem pausar nem recarregar: ligada, o bot abre **Menu → Evolução** e confirma sozinho ao atingir o nível máximo do Tier (o herói recomeça no Nv 1 do próximo Tier); desligada, o bot não evolui e você escolhe o momento. O switch fica só em **Modo** (a antiga opção **Funções → Evoluir de Tier sozinho** foi removida para não duplicar).

## Minerar (pepita) · 3.41.0

Escolha **Minerar (pepita)** em Modo e clique em **Aplicar modo e recarregar**. O bot minera como no modo Mineração (mesmas opções de conserto, troca de servidor e nível máximo), mas o objetivo são as **pepitas de ouro**: o jogo paga 8, 11, 14 ou 25 mil direto na carteira, até 10 por dia e por conta.

- Conta uma pepita quando a carteira sobe exatamente um desses valores; se um único crédito somar dois ou três prêmios (ex.: 25.000 + 8.000 = 33.000), cada pepita conta. Pepitas em sequência, mesmo com poucos segundos, contam separadas. Outros ganhos e o conserto não contam. Se a carteira não puder ser lida, usa as mensagens de pepita do chat (também uma por valor encontrado).
- Minera só o **Ferro Nv 1** que aparece na tela da entrada da mina, perto do Osric, sem atravessar a mina atrás de minérios maiores. O Ferro é o mais rápido e o mais comum, e cada jazida terminada é uma chance de pepita. O nível máximo de minério em Modo não muda isso.
- Quando o Ferro da tela acaba (4 s sem nenhum na tela; Ferro ocupado por outro jogador segura a troca por até 90 s), troca de servidor e recomeça na entrada, em loop, mesmo com a troca de servidor desmarcada nas opções. Fica ao menos 20 s em cada servidor. Sem troca disponível (por exemplo, em grupo), volta à entrada e espera o Ferro reaparecer.
- Depois de trocar de servidor, a ficha de profissão do personagem continua valendo: o bot não reabre **Profissões** só pela troca e volta a clicar no Ferro da tela nova cerca de 2 s mais cedo; XP e durabilidade seguem medidos a partir da última leitura real.
- A **Caçada** é parada antes de minerar e não é religada durante o Minerar (pepita), mesmo com **Manter a Caçada ligada** marcado; a opção continua valendo em Mineração, Chefes + Mineração e Upar.
- Uma pepita que nasce no chão tem prioridade sobre qualquer jazida.
- Ao completar 10 pepitas no dia, ou quando o jogo avisar que as de hoje acabaram, desliga o bot e manda um aviso no celular (com o ntfy configurado). O painel mostra **pepitas hoje N/10**.
- Sem ouro para consertar a picareta quebrada: com mais de 100 minhocas, o bot pesca até acabar as minhocas e volta a minerar. Sem minhocas, ou se depois da pescaria ainda faltar ouro, desliga e manda aviso no celular. Uma nova ida à pescaria só acontece 15 minutos depois da anterior.
- A contagem fica salva por personagem neste navegador e volta a zero à meia-noite de Brasília. Pepitas pegas em outro navegador ou personagem da mesma conta não entram na conta do bot, então o jogo pode encerrar antes.

## Escolha de party ao upar · 3.39.0

Em **Ajustes → Grupo ao upar**, desmarque **Trocar automaticamente para uma party melhor** para manter a party atual. Vale em **Upar** e **Chefes + Upar**, inclusive quando essas atividades são executadas na Rotina. A mudança é salva na hora, sem pausar nem recarregar, e vale também para uma comparação ou troca de servidor ainda não confirmada.

A opção começa **marcada**, preservando o comportamento anterior. Desmarcada, o bot não abandona a party por tamanho, XP baixo ou falta de parceiros no campo e não troca de servidor para procurar outra party. Quando estiver sozinho, ainda pode procurar grupo se **Gerenciar grupo** estiver ligado. O líder pode continuar aceitando pedidos compatíveis; a PT fixa formada continua protegida. Follow e ordens explícitas de grupo mantêm suas regras próprias.

Para atualizar, substitua o **ARC-Bot-Completo.user.js** no Tampermonkey e recarregue a aba. Não é necessário atualizar o solver Python. No Upar separado, a mesma preferência fica na sequência de perguntas do botão de configuração.

## Total de chefes · 3.37.3

O cartão **Chefes** mostra o total acumulado de lutas do relatório, sem limite. A aba **Relatório** detalha somente as últimas 50 lutas e informa o total separadamente. Relatórios antigos começam o total pela quantidade presente antes da redução do extrato; lutas descartadas antes da correção não são recuperáveis. O botão pequeno **Zerar**, ao lado de **Últimos chefes**, zera todas as informações do relatório após confirmação, incluindo o total.

## Poções, ovos e picareta · 3.33.0

Em **Funções**, ative **Comprar poções no Magnus** para repor vida, mana e resistência separadamente. Com menos de 200 de um tipo, o bot tenta comprar lotes de 50 até chegar perto de 500, conforme o ouro disponível. Com 199, chega a 499. Com 200, não compra. A reserva de 50 para a cura antecipada em chefes T3+ continua igual. Durante o farm forçado por falta de ouro, o bot aguarda o fim do farm para voltar a comprar.

**Chocar ovos (Fox)** vale em todos os modos, inclusive Sobrevivência. A cada cinco minutos, na próxima oportunidade segura, o bot tenta chocar até seis ovos e colocar até seis novos. Em Dungeon, aguarda a saída. Em coletas, espera a ação terminar.

**Atenção ao ouro**. Se o conserto automático já estava ligado, continua ligado e o teto salvo deixa de valer. Desmarque a opção se preferir aprovar o gasto manualmente.

## Evolução de Tier · 3.43.35

No nível máximo do Tier (T1 **100**, T2 **200**, T3 **400**, T4 **600**), o jogo para de dar XP; a evolução é manual em **Menu → Evolução → Evoluir → confirmar**. Com **Funções → Evoluir de Tier sozinho** ligado (padrão), o bot abre o menu ao chegar ao teto, confere se o botão **Evoluir** está liberado e confirma; depois do recarregamento do jogo o herói está no **Nv 1** do Tier seguinte e o bot continua o farm, refazendo a build configurada em Modo. Vale para **T2, T3 e T4**; se faltar requisito (por exemplo **Mapas da Caçada 6/10** ou **Relíquias 0/2** para o T3), o bot registra os pendentes no log e confere de novo a cada minuto. Funciona em Upar, Chefes + Upar, Chefes, Chefe de mapa e Farm de poções; não age em Evento, Dungeon, Pescaria, Mineração, Pepita, Sobrevivência nem nos chefes de coleta/mistura. O jogo zera nível, atributos, habilidades, maestrias e builds ao evoluir (itens e os atributos deles ficam).

## Chefes + Dungeon · 3.32.0

Em **Modo → Chefes + Dungeon**, escolha a Dungeon e aplique. O bot confere os favoritos: com algum vivo ou nascendo em até 3 minutos, espera e entra no chefe. Sem isso, faz uma Dungeon inteira e, ao sair, confere de novo. Quando as chaves acabam, segue só nos chefes globais até o dia seguinte.

## Dungeon com rota gravada · 3.37.0

1. **Modo → Dungeon**, escolha a Dungeon e clique em **Mapear esta Dungeon** (ou **Apagar e remapear**, se já houver rota). O jogo recarrega no Aprendizado.
2. Entre na Dungeon (a gravação começa sozinha, ● Gravando) e faça a partida inteira manualmente, até os 100% e o baú. Saia da Dungeon antes de salvar. Grave uma partida só por modelo. Em **Ajuda durante a gravação**, escolha se o bot toma poções, solta skills e liga o Automático nas lutas enquanto você anda. No fim, clique em **Salvar como modelo da Dungeon** e em **Voltar ao bot**.
3. Aplique o modo Dungeon e ligue o bot. Na **Tumba, Galeria e Fornalha**, quem decide é o planejador de objetivos (veja abaixo) e a gravação serve de dica. Nas outras Dungeons, ele refaz o trajeto gravado e luta quando houver monstros. Se o caminho fechar, tenta resolver o obstáculo e retoma no ponto mais próximo, sem passar por cima de alavanca, quebrável ou botão ainda pendente. Só o indicador de 100% do jogo conta como vitória.

Em Dungeon e Chefes + Dungeon, novos modelos guardam as ativações de alavancas e as destruições observadas pelo gravador. Os modelos anteriores continuam válidos. O bot procura alavancas junto ao trecho gravado e usa os objetos do mapa na Tumba. Se precisar remapear, exporte primeiro uma cópia da rota atual.

### Planejador de objetivos · 3.37.0

Nas Dungeons com perfil automático, o bot lê o estado do próprio jogo a cada passo: alavancas ativas, vida dos quebráveis, paredes do minimapa, baús marcados e o texto **Falta** do HUD. A partir disso, escolhe o próximo objetivo alcançável. Nada é dado por feito sem a confirmação do jogo.

- **Alavancas:** o bot pisa no centro e espera o jogo marcar a alavanca. Sem resposta, sai do gatilho e entra de novo, até 3 vezes por tentativa. O caminho desvia do gatilho das alavancas falsas e das alavancas da sequência fora de ordem.
- **Quebráveis:** o bot fica colado e alinhado ao quebrável, mira com a seta e ataca. Se o Automático virar o personagem para um monstro, mira de novo. O ponto de ataque é o lugar livre alcançável mais perto do quebrável, até 112 px. Sem dano em 7 s, troca de posição e, depois de 3 posições, deixa aquele quebrável para depois e segue com o resto; ele volta à fila quando uma passagem nova abre. Com rota gravada, a primeira posição é onde você estava quando a parede quebrou. Paredes fora do trajeto gravado também viram objetivo. O ataque usa o Automático do jogo e as skills, que só disparam com **Usar skills** ligado.
- **Baús, moedas e câmaras:** até 4 tentativas, com 15 s de intervalo. Depois, o objetivo só volta para a fila quando acontece um marco real: parede aberta, placa ou alavanca verdadeira acionada. Uma sala que abre e fecha não conta como marco. O aumento do contador "Baús N/T" só confirma o baú ao lado do personagem, e nunca um baú que o minimapa mostra fechado. Quebrar uma parede não devolve à fila um baú já confirmado.
- **Limites da partida:** 150 s sem avanço de objetivo encerram a partida. Avanço é % do HUD, moedas, baús, texto Falta, alavanca ou placa acionada, parede confirmada, dano em quebrável ou no chefe. Bater em monstro comum não conta, porque monstros que renascem prendiam o bot. Nenhuma partida passa de **20 min**.
- **Ao desistir:** em **Chefes + Dungeon**, o bot sai da Dungeon e volta aos chefes, e só tenta outra Dungeon depois de 30 min. Se não conseguir sair em 40 s, pausa. No modo **Dungeon**, pausa dentro da partida, como antes, e registra o motivo.

Use **Exportar modelo** para compartilhar e **Importar modelo** para usar o mapeamento de outro jogador. Modelos na pasta `modelos-dg/` do repositório vêm embutidos no script.

## Valtor, Ferreiro e manutenção · 3.38.3

Em **Vendas → Perfil deste personagem**, escolha uma regra reutilizável, salva separadamente pelo nick:

- **Tradicional:** Valtor anuncia Raro/Épico/Lendário A/B de qualquer tier; Ferreiro vende somente comuns.
- **Tiers:** Valtor aceita somente **T2 Épico ou Lendário A/B** e **T3 Épico A/B**. **T3 Lendário A/B fica guardado** e todo o restante vai ao **Ferreiro**.

O Caio é migrado para **Tiers**; os demais começam em **Tradicional**, mas podem escolher Tiers no painel. Se o nick não puder ser lido e não houver escolha salva, vale Tradicional. Continuam protegidos itens melhores que o equipado, exceções, itens bloqueados pelo jogo e refinados no Ferreiro. O tier é lido do `ITEM_DATA` do jogo, não do nome.

**Liberar banca sozinho** (Funções) cancela e reanuncia os anúncios 30% ou mais abaixo da média (os acima da média ficam), renova o que está para voltar pelo Correio e, com a banca cheia, libera os encalhados. Ajuste em **Ajustes → Banca · dias sem vender** e **Banca · cancelar por rodada**. Os modos combinados param para vendas, ovos e poções. Sem ouro para poções, o bot farma poções no mapa mais próximo do nível dentre os já liberados (sobe de mapa quando o personagem passa da faixa e enfrenta os chefes de progressão que travam o mapa) até 250 de cada e depois volta aos chefes. Desde a 3.43.14, as vendas do Valtor/Ferreiro também rodam na manutenção do Upar, do farm de poções e da Dungeon. **Vida T3+** vale para todos os chefes globais T3 ou acima.

## Autorrecuperação · 3.28.5

Em **Ajustes → Comandos pelo celular**, **Recarregar sozinho se parar** vem ligado. Se o bot estiver ligado e nada mudar no painel por 15 minutos, a página é recarregada e o bot volta ligado. CAPTCHA na tela, lutas, dungeons, sorteios e esperas por chefe não disparam a recarga. São no máximo uma recarga a cada 30 minutos e três a cada 6 horas; depois disso o bot só avisa no ntfy.

## Cura em Lichmor e Vulkaris · 3.28.4

Em **Ajustes → Poções → Vida T3 · Lichmor e Vulkaris (%)**, o padrão de 85% antecipa o uso de poção de vida enquanto o minimapa mostra uma dessas duas arenas e há mais de 50 poções de vida. O valor efetivo é o maior entre Vida e Vida T3. Para voltar ao comportamento anterior, defina Vida T3 como 0. Vida em 0 continua desativando a cura e desmarcar Tomar poções impede a antecipação.

A regra se aplica a Chefes globais, Chefes + Upar, Chefes + Mineração e Chefes + Pescaria, inclusive na Rotina. No campo, no sorteio e nos demais chefes continua valendo Vida. Sem identificar a arena ou o estoque, ou com 50 poções de vida ou menos, o bot também usa o limite normal. As poções restantes continuam disponíveis para a cura normal.

A verificação permanece em 50 ms, com intervalo variável de 0,7 s a 1,2 s por tipo e respeito à recarga do jogo. O ajuste não compra poções por conta própria. Se a reposição automática estiver ligada, o consumo adicional nessas duas lutas pode aumentar o ouro gasto na próxima reposição.

## Painel e pontos compartilhados · 3.28.1

Clique em **–** para recolher o painel. O botão flutuante verde com ▶ indica bot ligado. Âmbar com Ⅱ indica bot pausado. Clique para reabrir, arraste para reposicionar e use **Ajustes → Opacidade do botão** para escolher de 25% a 100%. Cada posição é salva separadamente no navegador. O botão principal e F8 continuam controlando a execução.

**Upar e Chefes + Upar usam o mesmo plano de pontos**, inclusive quando acionados pela Rotina. O plano salvo passa a valer no modo misto logo após atualizar, se as builds coincidirem. Para evitar gastos, pause antes da atualização e escolha **Manual** em Pontos. A opção vale para os dois modos. Para ativar o plano, selecione a mesma build em ambos, escolha o preset e aplique. Em outra build, Chefes + Upar preserva o preset e suspende a distribuição.

O bot só distribui durante a atividade de campo. No Upar, isso inclui o farm automático de poções (atividade `pocoes` com modo base Upar); Evento e os demais modos continuam sem distribuição automática. O favorito tem prioridade, e gastos já enviados ao jogo não podem ser desfeitos. Atributos compartilhados só mudam com **Farm · INT → VIT + habilidades** da Build 1. Maestrias podem gastar ouro e ranks máximos podem exigir Pedra para reverter. Nenhuma compra automática de pontos foi acrescentada aos outros modos. A aba Builds mantém sua preparação explícita.

## Chefes + Pescaria · 3.28.0

1. Atualize o Bot Completo, recarregue o jogo e marque os chefes favoritos no jogo.
2. Em **Funções**, habilite a entrada nos favoritos e **Avisos no celular (ntfy)**. Confira seu tópico ntfy em Ajustes.
3. Em **Modo → Chefes + Pescaria**, selecione a build, aplique e ligue o bot. Também é possível escolher esse modo na Rotina. O padrão é a Build 1. A build escolhida permanece ativa nas duas atividades para evitar atrasar a entrada no chefe.

O bot consulta os favoritos antes de sair para a Enseada. Na espera, pausa a Caçada para pescar. Se surgir um favorito, pode abandonar a linha atual e perder a isca já lançada. Para reduzir esse risco, reserva os 10 segundos anteriores a cada nascimento conhecido. Após a luta e o sorteio, confere os favoritos novamente antes de voltar a pescar.

Sem iscas, no limite diário ou com todos os pesqueiros esgotados, o painel indica **Somente World Boss**. O modo combinado continua selecionado para o dia seguinte. Com a mochila cheia, bloqueio ou 90 segundos sem progresso, resolva a causa e desligue e ligue o bot para tentar novamente. O bot não compra iscas.

Na Pescaria simples e no modo combinado, o ntfy usa o tópico existente. O primeiro lançamento e o encerramento após começar geram um aviso cada, por personagem e dia de Brasília, salvo no navegador. Pausas, recargas da página e lutas não geram novos avisos de início. Sem iscas desde o começo, não há aviso de uma pescaria que não aconteceu.

## Busca nas Minas Profundas · 3.32.1

Em **Funções → Manter a Caçada ligada**, escolha se o bot deve iniciar e retomar as ondas. Mineração, Chefes + Mineração e Upar com coleta de jazidas respeitam essa escolha, inclusive quando acionados pela Rotina. A manutenção usa a dificuldade de **Ajustes** e espera terminar a coleta antes de abrir a Caçada. Em Chefes + Mineração, o bot dá prioridade aos favoritos. Em Chefes globais, Chefes de mapa e no Bot de Chefes avulso, a Caçada fica sempre ligada; desde a 3.38.0 a chave aparece travada com **Sempre ligada neste modo**.

Em **Mineração** e **Chefes + Mineração**, a busca usa a região inicial entre 20,22 e 185,116 no primeiro andar. No Nv 1 ou 2, busca apenas o salão inicial (até 65,55). A partir do Nv 6, inclui também os corredores avançados gravados até 196,97 no leste e 110,149 no sul. Ao confirmar que a profissão subiu de nível, recomeça a cobertura para conferir as novas jazidas elegíveis. A cada parada o bot prioriza a jazida compatível mais próxima e escolhe o próximo setor conforme a posição atual e o tamanho da tela. O leitor visual reconhece jazidas até o nível 9, inclusive minérios com nomes maiores como Ouro Rúnico. A coleta é limitada pelo nível atual da profissão (por exemplo, do nível 1 ao 7 para Mineração Nv 7). O bot confere o nível e o XP da ficha de Mineração na entrada, relê a profissão entre ações a cada 30 segundos e descarta o nível anterior ao trocar de personagem. Nos níveis iniciais, reconhece Ferro no Nv 1 e Jade/Granada no Nv 2, exigindo nome e nível compatíveis. Em **Modo → Minério · nível máximo**, selecione **Automático** (padrão) ou um nível fixo de 1 a 100 e clique em **Aplicar modo e recarregar**. A busca e a coleta respeitam o menor valor entre o nível escolhido e o nível real da profissão. Também vale para a mineração oportunista do Upar. A cobertura é estimada e pode variar com obstáculos e rótulos ocultos. Os chefes favoritos continuam prioritários no modo combinado.

Quando uma jazida fica sem resposta por cerca de 2,2 s com o personagem parado, o bot deixa o ponto em espera por 20 s e procura outro alvo. Mantém uma coleta com barra ativa, reconecta a leitura do campo se ela falhar e refaz a varredura no servidor atual caso a troca esteja temporariamente indisponível.

Em **Chefes + Mineração**, a troca exige mais de 60 segundos até o próximo favorito. O bot verifica os horários antes de abrir a lista de servidores e novamente antes de confirmar. Se faltar um minuto ou menos, houver um favorito vivo ou faltar algum horário, continua minerando no mesmo servidor até a pausa habitual para o chefe. A Mineração avulsa segue sem essa restrição.

**Trocar servidor após varrer a região (solo)** começa marcada. Quando termina a busca sem encontrar outra jazida compatível, o bot tenta mudar de servidor e reinicia a busca no local em que o personagem aparecer. Em grupo ou com a opção desligada, continua no mesmo servidor. Se a troca falhar, espera pelo menos um minuto para tentar trocar novamente.

O conserto opcional só é solicitado com a picareta quebrada. O bot continua minerando e alternando servidores mesmo com 1 de durabilidade. Ao detectar a quebra por aviso ou durabilidade zero, procura Osric em 20,12 e exige a confirmação de durabilidade zero no Ferreiro antes de pagar. O conserto não tem limite de preço.

## Gravação de rotina · 3.26.0

1. Em **Modo**, selecione **Gravação de rotina** e clique em **Aplicar modo e recarregar**. O bot pausa e o gravador inicia nesta aba. Se houver uma gravação pausada, use **Retomar** ou **Nova gravação**.
2. Faça a rotina manualmente. Use **Marcar etapa** para explicar o objetivo de um clique, uma espera ou uma mudança de mapa. A nota é opcional e vai para o arquivo. O botão **−** recolhe o painel.
3. Use **Finalizar e baixar JSON** e envie o arquivo `arc-rotina-*.json` para análise. **Voltar ao bot** recarrega o modo anterior pausado.

O arquivo registra uma sequência com tempos em milissegundos, cliques na interface e no campo, Esc e setas, telas conhecidas, posição e mapa quando disponíveis. As posições são amostradas a cada 250 ms e apenas mudanças são salvas. Os cliques no canvas incluem posição relativa e dimensões. Um clique em um personagem desenhado pode não revelar o nome dele. Nesse caso, marque a etapa com o nome e o resultado esperado.

Os dados ficam no armazenamento de sessão desta aba, separados do aprendizado de Dungeon. O gravador ignora campos de texto e áreas de chat reconhecidas. Não captura vídeo nem envia o arquivo. Confira as notas antes de compartilhar. Baixe antes de fechar a aba ou substituir a gravação. Se atingir o limite local, a gravação pausa e o painel avisa. Para continuar em outro arquivo, baixe o atual e inicie uma nova gravação.

## Conserto com Osric · 3.25.0

Em **Mineração** ou **Chefes + Mineração**, marque **Consertar picareta quebrada com Osric (sem limite de ouro)** e clique em **Aplicar modo e recarregar**. A opção começa desligada em novas instalações.

Ao detectar a quebra, o bot procura Osric no primeiro salão das Minas e verifica o preço de **Consertar**. Não usa **Forjar**. Após o clique, confere se a durabilidade aumentou. Os favoritos continuam prioritários. O bot só paga se conseguir ler um preço positivo. Se o NPC não abrir ou o comando demorar para carregar, o bot faz tentativas limitadas antes do pagamento. Antes de clicar, o bot compara o preço com o ouro da carteira: sem saldo, não clica em **Consertar** e avisa quanto falta. Em Chefes + Mineração, uma falha suspende somente a mineração, e o bot tenta minerar de novo depois de 10 minutos (sem ouro para o conserto, só quando a carteira cobrir o preço). Antes de recarregar, confira qualquer pagamento pendente no jogo.

Sem XP no campo, o bot refaz a leitura e espera as jazidas renascerem 2 minutos por vez, até três vezes, antes de pausar. Quando o jogo avisa que a jazida **não está cedendo**, o bot deixa essa rocha de lado por 1 minuto e não conta a falha como campo esgotado. Uma **pepita de ouro** no chão tem prioridade sobre qualquer jazida, e as pepitas que caem ao terminar uma jazida aparecem no registro e no resumo da Mineração.

[Como escolher a distribuição de pontos no Upar](#pontos-no-modo-upar) · [Histórico de mudanças](CHANGELOG.md)

O Bot Completo reúne as atividades do jogo, a categoria **Rotina completa** e o **Alerta de Chat** em **um userscript e um painel**, incluindo agenda, rotina diária, notificações, Pescaria e comandos via ntfy. A versão atual está na [`main`](https://github.com/cmestres/arc-bots/tree/main), incluindo a integração das gravações da Galeria e da Tumba. As rodadas automáticas completas dessas duas dungeons ainda precisam de validação no jogo.

## Agenda dos chefes e abertura da Mineração · 3.24.0

Atualize somente **ARC-Bot-Completo.user.js**, recarregue e ligue **Chefes + Mineração**. A suspensão antiga é descartada ao recarregar. O solver Python não precisa ser atualizado.

O bot consulta os favoritos uma vez e memoriza o horário de reaparecimento de cada um pelo contador do jogo. Fecha a lista e minera até **dez segundos antes do próximo favorito**; então interrompe a coleta e abre a lista, mantendo-a aberta até liberar a entrada. Depois da luta e do sorteio, consulta os novos horários. O painel e o log mostram o próximo favorito e seu horário. A agenda fica em memória nesta aba e é refeita após recarregar; não assume que um chefe sempre terá o mesmo intervalo.

Avisos de nascimento de um favorito antecipam a consulta, inclusive em eventos aleatórios. Alterar favoritos, voltar após uma longa interrupção ou mudar o relógio para trás invalida a agenda. Sem horário confiável, usa uma reconsulta de até um minuto; lista ainda carregando ou chefe vivo indisponível usam 15 segundos. Uma lista já aberta pode ser conferida antes desses prazos. Durante a espera final não minera.

A abertura de Profissões usa o botão visível correto ou a própria ação de abrir o painel do jogo. Não trata o contêiner `.rtp-menu` como botão, não reabre **Carregando…** e seleciona **Mineração → Início** quando necessário. Espera os dados de XP e durabilidade antes de agir. Se já estiver nas Minas Profundas, identifica o mapa ativo, confere a ferramenta e coleta ali, sem solicitar nova viagem. Só usa **Ir para as Minas Profundas** quando está fora delas.

Mantém a perseguição de chefes da 3.23.0 e os padrões de builds, skills, buffs, tiers, distribuição de pontos e ouro. A compra inicial de picareta permanece opcional e desligada por padrão. Os testes são simulados; ainda falta conferir esta versão numa sessão real.

## Perseguir chefes · 3.23.0

Atualize **ARC-Bot-Completo.user.js** e recarregue. Em **Funções**, ligue **Aproximar e perseguir chefes** para manter o personagem perto do alvo e aproveitar skills que atingem ao redor do herói. A opção começa desligada, é salva no navegador e pode ser ligada/desligada durante a sessão, sem aplicar outro modo nem recarregar.

Vale para chefes globais e de mapa em **Chefes globais, Chefes de mapa, Upar, Chefes + Upar e Chefes + Mineração**, inclusive essas atividades pela Rotina. Usa a posição atual do chefe, se aproxima e retoma o Automático quando chega perto. Se ele se afastar, acompanha novamente. As skills e poções continuam com suas configurações e recargas. Pausa, morte, sorteio e troca de arena interrompem a perseguição. Sem avanço por cinco segundos, volta ao combate normal e aguarda cinco segundos antes de outra tentativa.

O movimento usa o caminho nativo do jogo. Paredes, colisões e habilidades do chefe podem impedir a aproximação; isso não garante sobrevivência nem que toda skill acerte. A navegação própria da Dungeon e a coleta do baú do chefe de mapa permanecem com seus controles existentes. Sem alteração em builds, tiers, pontos ou ouro. O solver Python não precisa ser atualizado.

## Chefes + Mineração · corrigido na 3.23.0

Atualize **ARC-Bot-Completo.user.js**, recarregue e escolha **Modo → Função → Chefes + Mineração**. Selecione seus favoritos no jogo e mantenha **Entrar nos chefes favoritos** ligado em Funções. Clique em **Aplicar modo e recarregar** e ligue o bot. Play/F8 também aplica uma seleção pendente antes de iniciar.

Sem favorito disponível, usa o motor do modo Mineração, respeita a opção de Caçada, abre **Menu → Profissões → Minas Profundas**, confere a picareta e minera no primeiro andar. Ferro exige profissão Nv 1; Jade e Granada, Nv 2. Ao aparecer um favorito, interrompe a coleta antes de entrar. Não minera durante a luta, o sorteio ou um desafio na tela. Depois retoma pelas Minas, relendo XP e durabilidade.

Na 3.22.0, a lista era reaberta a cada segundo e podia fechar Menu/Profissões antes de concluir a viagem. A 3.23.0 introduziu um intervalo de cinco segundos. A **3.24.0 substitui esse intervalo pela agenda memorizada descrita acima**, com interrupção dez segundos antes do próximo favorito. Uma falha ao fechar a janela aparece com o motivo no painel/log.

Picareta quebrada/ausente, mochila cheia, limite horário e falhas de coleta **suspendem somente a mineração**; os chefes continuam. O motivo aparece no painel e no log. Resolva o problema e pause/ligue o bot para tentar minerar novamente. Só conserta com a opção acima ativada. Não vende minérios automaticamente. A compra inicial de Picareta de Ferro permanece opcional e desligada por padrão: habilitá-la pode gastar **5.000 de ouro**, com uma única solicitação por sessão.

O modo tem **Build 1 por padrão**, configurável em Modo. Essa mesma build é usada na mineração e nos chefes. Não distribui pontos, compra maestrias nem inicia farm de poções na espera. As poções do combate respeitam Funções e Ajustes. Os perfis de builds dos modos separados são preservados, assim como tiers e as regras do jogo. Não precisa atualizar o solver Python.

A mineração também passa a registrar a hora das jazidas reconhecidas pela imagem, permitindo interromper o deslocamento de busca ao avistar uma jazida válida. Descarta rótulos de um canvas substituído antes de clicar em outro mapa de mesmo tamanho. A validação desta versão é simulada; falta conferir uma sessão real no jogo.

## Atalhos padrão · 3.21.1

Em novas configurações, **Ajustes → Buffs** usa apenas `X` e **Skills** usa `4,5,6,7,Q,E,Z`. As listas são compartilhadas entre os modos do Completo. Os scripts separados de Chefes e Dungeon usam o mesmo padrão.

Atualize **ARC-Bot-Completo.user.js** e recarregue o jogo. As preferências salvas no navegador são preservadas; se já usava o bot, altere essas duas listas em **Ajustes** para aplicar o novo padrão ao seu perfil. O solver Python não precisa ser atualizado.

## Mapa de caça e Upar compartilhado · 3.17.0

Atualize **ARC-Bot-Completo.user.js** pela main e recarregue. Em **Modo → Função**, escolha **Upar** ou **Chefes + Upar**. Nos dois aparece **Mapa de caça**, com **Automático · lógica de progressão** e **Mapa fixo**. Ao escolher fixo, selecione o mapa na lista, clique em **Aplicar modo e recarregar** e depois ligue com F8. Play/F8 também aplica uma escolha pendente antes de iniciar. Cada modo guarda sua própria preferência; a escolha de campo não altera o mapa salvo em Chefes de mapa.

**Automático** continua sendo o padrão para instalações novas e configurações antigas. Usa a progressão atual, incluindo o mapa comum pelo menor nível dos integrantes da PT fixa presentes. Mapas indisponíveis por motivos diferentes de chefe usam o anterior acessível. **Mapa fixo** mantém o destino mesmo depois de subir de nível e volta a ele após a cidade ou um chefe global. Tem prioridade sobre o destino do Follow e sobre comparações de XP entre mapas. Ainda respeita nível, acesso e o nível mínimo dos integrantes fixos; um destino inválido ou indisponível pausa com o motivo, sem escolher outro campo.

Chefes + Upar agora executa o mesmo motor de campo do Upar: progressão, PT fixa, gestão de grupo, escolha de spots, missões, Automático, skills, buffs e poções. A rotina antiga de espera separada foi removida. Ao aparecer um favorito, revoga a tarefa de campo antes de entrar; viagens antigas não continuam clicando após essa interrupção. Se já estiver enfrentando um chefe necessário para liberar um mapa, conclui esse encontro e coleta o baú antes de voltar à busca dos favoritos. Após luta e sorteio globais, retoma a opção de mapa salva para Chefes + Upar.

Revise **Grupo e combate em campo** também no modo misto: os mesmos controles de grupo, PT fixa, troca de servidor e Modo Combate automático passam a valer nele. As preferências existentes são preservadas, inclusive a opção de PvP no nível 50+. Manutenção e compras de poções obedecem às opções já salvas em Funções; compras habilitadas podem gastar ouro. Desde a 3.28.1, a distribuição segue o plano do Upar quando as builds coincidem. A mesma build selecionada para Chefes + Upar vale no campo e nos favoritos; o padrão permanece Build 1. Tiers e custos das ações continuam sendo os do jogo.

Não precisa atualizar o solver Python. As correções de classe nas notificações da 3.15.1 e a sincronização de versão da 3.15.2 foram preservadas nas fontes e no arquivo gerado. A validação desta entrega usa simulação; ainda falta conferir os dois modos numa rodada real.

## Paredes quebráveis e coleta pendente · 3.14.1

Atualize **ARC-Bot-Completo.user.js** pela main e recarregue o jogo. O motor Dungeon **1.4.2** mantém o quebrável como alvo até confirmar sua destruição. Nas paredes que bloqueiam passagem, também exige que os blocos da parede tenham desaparecido da colisão do mapa. Um ataque, chegar perto, acabar o prazo normal de um alvo ou o objeto sumir momentaneamente da lista não contam como conclusão.

O bot procura uma posição acessível junto à parede e continua atacando enquanto há dano. Se passar 15 segundos sem progresso, tenta outra posição; após três tentativas sem avanço, pausa com o motivo no painel e mantém o objetivo pendente. Se a parede morreu mas a passagem não abrir em 10 segundos, também pausa para conferência. A retomada após uma pausa reinicia esses prazos.

Quando a abertura é confirmada, moedas e baús antes ignorados voltam à busca. Um baú sem confirmação permanece pendente mesmo depois de duas tentativas: na Tumba, o bot confere o estado individual no minimapa, além do contador geral. Os testes cobrem dano insuficiente no primeiro ataque, abertura atrasada, desaparecimento do ator, novas tentativas de coleta e a geometria da parede inicial. A saída com prêmio continua exigindo 100% no jogo.

Sem configuração nova ou mudança no solver Python, builds, tiers, distribuição de pontos, ouro ou consumo de chaves. A atualização mantém as regras de PT fixa e progressão por nível da 3.14.0. A validação desta correção foi em simulação; falta conferir uma rodada real com esta versão.

## Câmara do chefe e última estátua · 3.13.1

Atualize **ARC-Bot-Completo.user.js** pela main e recarregue o jogo. O motor Dungeon **1.4.1** exige entrar na câmara antes de ligar o Automático e soltar skills contra o chefe. Usa os limites da sala quando o mapa os informa, com uma margem para atravessar a entrada; nos mapas antigos, aproxima da posição fixa da sala. Se o personagem voltar para a ponte durante a luta, interrompe os ataques e entra novamente. As poções continuam sendo verificadas a cada 100 ms. Se a passagem ficar inacessível ou não houver avanço por 12 segundos, pausa com o motivo no painel.

Na Tumba, a última estátua vai primeiro para a esquerda e depois desce até a placa. A aproximação escolhe uma posição de apoio fora das paredes e usa movimentos curtos para alinhar o personagem; isso corrige o caso em que ele ficava ao lado da estátua sem conseguir empurrar. Os testes agora consideram a colisão do corpo e da estátua, incluindo chegadas por três lados. A confirmação da placa pelo jogo continua obrigatória; uma estátua fora do trajeto ou sem avanço ainda causa pausa para conferência.

Nenhuma configuração nova é necessária. Build 2 configurável, tiers, pontos, ouro e consumo de chaves mantêm o comportamento anterior. O solver Python permanece igual. Estes ajustes foram validados em simulação; ainda falta conferir uma rodada real com esta versão.

## Tumba do Faraó Esquecido · 3.12.6

Na main, atualize **ARC-Bot-Completo.user.js**, recarregue e selecione **Modo → Dungeon → Tumba do Faraó Esquecido**. Aplique a seleção e ligue o bot. A Galeria e a Fornalha continuam disponíveis. A preferência de build é preservada; Dungeon continua usando **Build 2 por padrão**, podendo ser alterada no painel. Não há mudança na distribuição de pontos, tiers ou gastos de ouro.

O motor Dungeon **1.4.0** acrescenta as três estátuas e placas de pressão. O personagem anda para trás de cada estátua e a empurra com as setas, conferindo a posição atual a cada passo. Na segunda placa, usa a faixa lateral que evita a parede. Cada empurrão só termina quando o jogo confirma a placa ativada. Também segue a sequência **A5 → A3 → A7 → A6 → A4**, procura quebráveis vivos e câmaras secretas, evita alavancas falsas e mímicos e só tenta abrir o baú de vitória após derrotar o chefe.

As portas são consideradas abertas conforme a colisão atual do jogo. Se uma estátua sair do trajeto mapeado, não avançar ou a leitura do mapa ficar indisponível, o bot pausa com o motivo no painel. Objetivos sem rota por 90 segundos também pausam a Tumba para conferência. A saída com prêmio exige os **100%** mostrados pelo jogo. Entrada e repetição continuam gastando as chaves pelo fluxo existente; a Caçada em ondas permanece bloqueada em Dungeon.

A segunda gravação enviada contém a conclusão manual em **100%**, com **8 moedas e 10 baús**. Os testes simulam os empurrões no mapa gravado, a sequência, objetivos, portas, saída e pausa. **A rodada automática completa ainda precisa ser validada no jogo**; a gravação manual não comprova o funcionamento automático. O solver Python permanece igual: basta atualizar o userscript completo para testar esta versão.

## Galeria Esquecida · 3.12.5

Atualize **ARC-Bot-Completo.user.js**, recarregue e selecione **Modo → Dungeon → Galeria Esquecida**. Aplique a seleção e ligue o bot. A Fornalha de Brasgor continua disponível; dungeons fora da lista ainda exigem mapeamento próprio.

A Galeria usa a gravação manual concluída em 100% para validar mapa, objetivos e passagens. O motor coleta os objetivos da primeira zona, usa o botão **Entrar pela Entrada B** quando o jogo o libera, enfrenta a onda do ninho e só planeja a passagem pela barreira depois de confirmar a colisão aberta. As alavancas liberam a câmara secreta, o atalho e a sala do chefe. O baú de vitória entra na rota após a confirmação de derrota do chefe; a saída com prêmio continua condicionada aos 100%.

A validação automatizada usa o mapa e as transições do JSON enviado, com simulação dos estados do motor. A gravação comprova a conclusão manual; uma rodada automática desta versão ainda precisa ser conferida no jogo. Builds, tiers, pontos e ouro mantêm as configurações existentes; as entradas usam as chaves da Dungeon pelo fluxo normal.

## Dungeon e Caçada · 3.12.4

Em Dungeon, inclusive pela Rotina completa, **Funções → Manter a Caçada ligada** fica desligada e bloqueada. Antes de entrar, o bot solicita a parada das ondas ativas e verifica se terminaram. A manutenção entre entradas não reinicia a Caçada. A preferência dos demais modos é preservada.

## Chefes + Upar · 3.12.0

Marque os chefes globais favoritos no jogo e ative **Entrar nos chefes favoritos** em Funções. Escolha **Modo → Função → Chefes + Upar**, selecione a build, aplique e ligue com F8. A mesma build vale para o campo e para os chefes. O padrão é Build 1.

Quando nenhum favorito está disponível, o bot caça no campo. Desde a 3.17.0, usa o motor atual de Upar e a escolha **Mapa de caça → Automático ou Mapa fixo** descrita acima. Mantém Automático, spots, habilidades, buffs e poções e retoma a caça depois da luta e do sorteio global.

**Horário dos chefes (3.43.36):** em **Modo → Função → Chefes + Upar**, use **Adicionar faixa** para criar quantas faixas diárias quiser (horário de Brasília). Fora de todas elas, o bot continua no farm e não abre a lista de chefes nem a de T3/Evento; uma luta em andamento termina antes. Cada faixa aceita virar a meia-noite (22:00 às 02:00); início igual ao fim vale o dia todo; sem faixas (ou com todas vazias), os chefes são procurados o dia todo. Para apagar, use o ✕ da linha. Digite no formato HH:MM — desde a 3.43.38 também vale `2` (02:00), `0230` (02:30) ou `20h30` (20:30).

**Horário por nome do chefe:** em **Horário por nome do chefe**, use **Adicionar horário por chefe** e informe o nome do chefe (como aparece no jogo) e a faixa dele. A partir da 3.43.37, quando existe qualquer chefe nessa lista, **só os chefes assinalados** são procurados, cada um dentro das suas faixas: na faixa de um chefe o bot entra só nos assinalados que estão na hora; fora de todas as faixas deles, só farma e não abre a lista (as faixas gerais não são usadas). Favoritos não assinalados ficam de fora. Para o mesmo chefe ter mais de uma faixa, adicione uma linha para cada uma (o bot junta as faixas pelo nome, ignorando acentos, maiúsculas e ★). Sem horário por nome de chefe, valem as faixas gerais (vazio = dia todo). Essas regras também valem quando a Rotina executa Chefes + Upar e seguem o relógio do computador. Configurações antigas com início/fim simples continuam válidas e são migradas para uma faixa. Ao clicar em **LIGADO/F8** com uma alteração pendente, o bot aplica, recarrega e retoma ligado sozinho (3.43.38); se a alteração for inválida, o erro aparece no painel e no log.

**Agenda dinâmica de chefes (3.43.108):** em **Agenda dos chefes**, marque **Agenda dinâmica de chefes (sortear blocos de tempo)** e informe o **tempo total por dia nos chefes (horas)** entre 1h e 15h, em múltiplos de 30 min. O bot sorteia por dia blocos de 1h a 3h separados por pausas de 30 min a 3h; a soma diária é o total escolhido. O sorteio é guardado pelo dia e pela configuração (recarregar não muda os horários) e aparece em **Hoje: …**. As faixas manuais e o horário por nome do chefe ficam cinza e desligados enquanto a agenda dinâmica estiver ligada. Por padrão, 70% do tempo fica entre 05:00 e 00:00 e 30% na madrugada (00:00–05:00). Marque **Não realizar pela madrugada** para 100% entre 05:00 e 00:00, ou **Sortear aleatoriamente durante todo o dia** para blocos em qualquer horário; marcar uma dessas opções deixa a outra cinza. Fora dos blocos, o bot só farma.

**Pop-ups que atrapalham:** o bot fecha sozinho o **Cupom Relâmpago**, o **Mercador de Skins · Roleta** (`#rskBox`), o aviso de atualização da versão (**Entendi**, `#patchOverlay`), o aviso de aba descartada (`#arcAbaDescartada`) e o painel de perfil (`#arcPerfil`) que aparecem por cima do jogo; se a roleta ou um aviso ainda estiver animando, tenta de novo no próximo ciclo.

**Mapas de caça (ARC 5.6):** o Upar e os modos de campo usam as 14 salas novas (`portal71`–`portal84`), com faixas de nível de 30 a 50 níveis por mapa: Clareira do Alvorecer 1–30, Mata dos Sussurros 31–50, Catacumbas de Kazan 51–80, Santuário das Trevas 81–100, Picos Gelados 101–150, Cidadela Sombria 151–200, Salinas Malditas 201–250, Geleira Eterna 251–300, Forja do Abismo 301–350, Trono do Caos 351–400, Jardins Celestes 401–450, Floresta de Cristal 451–500, Ossário dos Titãs 501–550 e Fenda do Vazio 551–600. Mapas fixos, mapa do farm de poções e spot salvos com IDs antigos são migrados automaticamente para a sala nova. Os mapas 75–76 exigem Tier 2, 77–80 Tier 3 e 81–84 Tier 4 (o jogo valida). No chefe global da arena nova (`worldboss.js`), o bot clica no chefe para atacar, ataca primeiro os lacaios enquanto o chefe está imune, espera o chefe preso ser solto e só usa o botão **Entrar** antecipado quando faltam 10 s ou menos para a libertação (sem gastar skills nem ligar o Automático enquanto está preso).

A Sobrevivência fica ativa neste modo mesmo se **Tomar poções** estiver desligado nos outros modos. Em **Ajustes → Poções**, zero desativa o consumo do recurso correspondente. Caçada em ondas, vendas e farm de reposição de poções continuam fora desse modo. A distribuição de pontos segue o Upar na mesma build. Grupo e manutenção seguem as opções salvas. Confira o estoque e as preferências antes de ligar.

## Aprendizado de Dungeon · 3.11.1

1. Atualize o Bot Completo, desative outros bots na aba e recarregue o jogo. Antes de entrar, escolha **Modo → Dungeon**, selecione a Dungeon e clique em **Mapear esta Dungeon** (desde a 3.30.3 não há mais entrada separada no menu).
2. O gravador substitui os módulos do Bot Completo. Entre manualmente na dungeon que deseja mapear, como a Tumba. Espere **Gravando** e confira se a contagem de posições aumenta ao andar. Se aparecer **Pausado** por causa de uma partida anterior, baixe o arquivo antigo e use **Nova gravação**.
3. Jogue normalmente, inclusive nas lutas. Use **Marcar** se quiser destacar uma interação. O botão **−** recolhe o painel. A coleta observa o mapa a cada 200 ms e registra a rota, mudanças nos objetivos, objetos e passagens, cliques no canvas e botões do painel da Dungeon. Interações muito rápidas ou mecanismos não expostos pelo jogo podem não aparecer.
4. Ao concluir, use **Finalizar e baixar JSON**. Se já saiu da Dungeon, os dados continuam disponíveis na mesma aba. Envie o arquivo para análise. Use **Voltar ao bot** para recarregar com o painel normal.

O gravador mantém uma cópia temporária em sessionStorage na aba atual e salva a cada 2 s. Baixe o JSON antes de fechar a aba ou iniciar outra gravação. Se faltar espaço, a gravação pausa e o painel pede a exportação. O gravador não envia dados pela rede e não registra teclas ou conversas. Desde a 3.30.0, **Salvar como modelo da Dungeon** transforma a gravação numa rota que o modo Dungeon repete. Veja Dungeon com rota gravada, acima.

## Manual e Dungeon · 3.11.1

Atualize o userscript e recarregue a aba. Desative cópias antigas e o script separado de Upar se estiver usando o Completo.

Em **Modo → Upar ou Chefes + Upar → Pontos**, selecionar **Manual** salva a escolha imediatamente e interrompe novas compras de atributos, habilidades e maestrias, inclusive se o bot estiver ligado. Gastos já enviados ao jogo não são desfeitos. Para voltar à distribuição automática, escolha outro plano e aplique o modo. O uso de habilidades em combate continua independente da distribuição de pontos.

Na Dungeon, se o personagem estiver longe do alvo e não avançar, o bot solta e reaperta as setas após 1,2 s. Após 9 s de imobilidade, tenta o botão Destravar do jogo, com intervalo mínimo de 30 s entre cliques.

O Alerta de Chat usa palavras-chave configuráveis, envia pelo ntfy a conversa da pessoa e fica na aba **Chat**. Desabilite o userscript separado para evitar avisos duplicados. Os filtros de itens em Ajustes não alteram os alertas do Chat.

## Rotina completa 3.0

- **Pescaria:** entra em Menu → Pescaria, clica em Ir pescar, para a Caçada, escolhe pesqueiros reais da Enseada, confirma a isca **10x antes de cada lançamento**, fisga, deixa a agulha cruzar a faixa verde uma vez e puxa na segunda passagem. Sem minhocas, mochila cheia ou bloqueio do servidor, pausa com o motivo.
- **Agenda:** disponível somente na categoria **Rotina completa**. Janela padrão de 12h às 20h para Chefes globais e atividade alternativa configurável fora dela. A troca espera um ponto seguro. Pausa manual nunca é desfeita pela agenda. Modos isolados nunca trocam de atividade.
- **Builds na Rotina:** escolhidas pela atividade em execução, não pela categoria. Chefes/Upar/Mapa usam suas builds de combate; Dungeon e Pescaria usam as builds de coleta. Os controles de agenda só aparecem quando Rotina completa está selecionada.
- **Farm de poções e spot salvo:** farm de poções é uma função de fundo ativada em **Funções**, não um Modo. Com a compra desativada, quando alguma poção fica abaixo de 50, interrompe temporariamente a atividade e caça até **500 de vida, mana e resistência**, retomando a atividade anterior. Em **Ajustes → Farm de poções**, escolha o mapa ou vá até um ponto e clique em **Salvar spot atual**. O mesmo ponto também é usado por **Upar e Chefes + Upar** sempre que o personagem estiver nesse mapa: ele vai às coordenadas e permanece ali, sem trocar por disputa ou baixo XP. Em outros mapas ou sem spot válido, usa a escolha automática e não viaja até o mapa salvo só por essa regra.
- **Chefes de mapa:** limite diário configurável, com `0 = ilimitado`. Conta somente chefes cuja derrota foi confirmada pelo jogo. O contador reinicia às **00:00 de Brasília (`America/Sao_Paulo`)**, independentemente do fuso do computador.
- **T3/Evento com pouca vida:** em **Modo → Chefes + Upar → Entrar em T3/Evento com HP < 80% (mesmo sem favorito)**, o bot entra nesses chefes quando a vida estiver abaixo de 80%: 79% entra, 80% não. O checkbox fica **desmarcado (false) por padrão** e aparece somente nesse modo. Favoritos continuam primeiro; sem favorito disponível, consulta T3 e depois Evento. Respeita ignorados, HP ausente, botões bloqueados e regras do jogo. Após não encontrar candidato, volta a Favoritos e aguarda 5 segundos antes de nova varredura. Desde a 3.36.0, ao lado da opção aparece a última tentativa com nome, HP e horário: **solicitada**, **confirmada na arena correta** ou **não confirmada após 30 s**. Esse resultado fica salvo no navegador; a confirmação também pode gerar aviso ntfy. Marcar o checkbox exige **Aplicar modo e recarregar** ou Play/F8.
- **Notificações:** venda concluída no leilão e essência coletada têm filtros próprios e só disparam para o seu personagem (“Você” ou o nick exato). Anunciar um item não conta como venda; mensagens de terceiros são ignoradas. Se o jogo emitir “Você ganhou… no sorteio” e “Rodada…: seu nick ganhou…” para a mesma essência, somente um aviso é enviado; a deduplicação considera minuto, nome e quantidade.
- **Builds:** Upar, Chefes globais e Chefes de mapa usam Build 1 por padrão; Dungeon e Pescaria usam Build 2. Cada modo pode usar Build 1, 2 ou 3 (VIP). O painel informa a build exigida e a troca é confirmada em Menu → Habilidades antes de agir.
- **Caçada:** Dungeon e Pescaria só iniciam depois de confirmar que a Caçada parou; a troca de build também é confirmada pela seleção ativa.
- **Caçada contínua:** a hunt continua após **80.000 presas no dia** para manter o farm de drops, inclusive ovos. O painel mostra o contador do servidor apenas como informação. Em Mineração, Chefes + Mineração e Upar, ela religa se a opção estiver marcada. Dungeon e Pescaria apenas pausam a caça em andamento, sem apagar a preferência; ao sair desses modos, ela volta sozinha.
- **Equipamentos:** novas instalações usam somente `LENDÁRIO` no filtro de avisos. Preferências já salvas, inclusive `ALL`, são preservadas.
- **CAPTCHA:** Upar e Pescaria retomam após o desafio sem exigir arena. Cancelamento dentro de Dungeon não incrementa entradas liberadas. Uma sessão encerrada não desliga um novo Play enquanto o OCR é verificado.

A Pescaria usa os estados expostos pelo próprio jogo: `#pescaHud` para ações e `VT_MP.pesca.barra` para `{zona, agulha}`. Não depende de coordenadas fixas de tela nem de tempo fixo para puxar.


## Instalar e começar

No Windows, os cliques e as teclas do bot são **entrada do Windows via AutoHotkey** (`SendInput`); não são entrada física de hardware e o projeto não promete indetectabilidade.

1. Instale ou atualize somente [ARC-Bot-Completo.user.js](ARC-Bot-Completo.user.js) no Tampermonkey. No GitHub, abra **Raw**, copie todo o conteúdo para o script completo existente e salve.
2. Desative as cópias separadas de Chefes, Upar, Dungeons, Observador e qualquer outro bot nessa mesma aba. Recarregue o jogo e confirme que a versão do **ARC Bot Completo** corresponde à versão publicada no [histórico](CHANGELOG.md).
3. Inicie o OCR local com [Iniciar-OCR.bat](Iniciar-OCR.bat), no Windows, ou [Iniciar-OCR.sh](Iniciar-OCR.sh), no Linux. No Windows, `Iniciar-Bot.bat` sobe o `arc-cliques.ahk` e o OCR juntos; no Linux, [Iniciar-Bot.sh](Iniciar-Bot.sh) sobe os cliques físicos (`arc-cliques-linux.py`) e o OCR juntos (veja [Cliques físicos no Linux](#cliques-físicos-no-linux)). Para iniciar com o Windows, rode `Instalar-Autostart-Bot.bat` uma vez (ele cria um atalho em `shell:startup`). Na primeira instalação, prepare o Python conforme a seção abaixo.
   Na extensão, **acesso local pendente de permissão** ou **acesso local bloqueado pelo navegador** indica que a página não conseguiu consultar o serviço. O processo pode estar ativo mesmo assim. O painel só confirma **pronto, sem chave** após receber uma resposta válida.
4. Na aba **Modo**, escolha a função e ajuste as opções. Ao dar Play, o bot aplica qualquer seleção pendente — inclusive outro mapa fixo dentro de Chefes de mapa — e recarrega automaticamente; depois, dê Play novamente para iniciar. **Aplicar modo e recarregar** continua disponível para salvar sem ligar. O bot fica pausado após a troca. Saia de uma luta antes de trocar.
5. Em **Ajustes**, configure os limites de vida/mana/resistência e os atalhos de **buffs** e **skills** (usados pelo bot avulso). No Bot Completo, o bot usa **todos os atalhos da barra que tenham skill alocada**, em ordem da barra, disparando a **tecla física** do atalho (AHK; `isTrusted`, como teclado real) e usando o clique no botão só como reserva. A cooldown de cada atalho é lida pelo botão (`rcb-recarga`): quando a recarga termina, o atalho espera um atraso sorteado de 0,5–1,2 s (10% de chance de +0,4–1,2 s) para ser teclado de novo; entre duas teclas há 80–200 ms aleatórios. Coloque na barra do jogo as habilidades aprendidas que deseja usar.
6. Confira **OCR pronto, sem chave** na aba CAPTCHA. Ligue pelo botão principal ou **F8**. Ambos iniciam a auditoria automática quando o OCR está pronto; pausam e retomam a sessão sem zerar contadores.

| Modo | Comportamento e opções |
|---|---|
| **Upar** | Escolha mapa automático pela progressão ou mapa fixo. Procura spots, caça, entrega missões e enfrenta o chefe necessário ao acesso. O bot usa as **skills e buffs da barra** (todos os atalhos com skill alocada, por tecla física) e mantém o Automático do jogo (F); as poções ficam com o Automático. Em chefe de mapa, usa os atalhos de Chefes em qualquer classe. A [distribuição de pontos](#pontos-no-modo-upar) depende da opção escolhida. Equipamentos e barra ficam manuais. Gerencia grupos, compara servidores e pode ativar Modo Combate conforme as opções salvas. |
| **Evento** | Upa com o motor do Upar e o Automático nativo, usando skills e buffs da barra pelo bot; sem poções, cartas, vendas, ovos ou pontos pelo bot. Consulta só Evento e entra com HP < 90%. |
| **Chefes + Upar** | Prioriza os favoritos e usa o mesmo motor atual de campo do Upar na espera, com escolha própria de mapa automático ou fixo, grupo e spots. No campo, o bot usa as **skills e buffs da barra** (todos os atalhos com skill alocada, por tecla física) e mantém o Automático (F); as poções ficam com o Automático. Na luta com chefe, o bot usa habilidades, buffs e poções. Usa o preset do Upar quando a build coincide. |
| **Chefes + Mineração** | Prioriza os favoritos globais e minera no primeiro andar das Minas Profundas durante a espera. Uma falha na mineração suspende só a coleta. Usa build própria, com compra inicial de picareta opcional. |
| **Chefes globais** | Mantém o fluxo de favoritos, entrada, combate, sorteio e vendas do Bot de Chefes. Selecione os favoritos no jogo e habilite as funções desejadas no painel. |
| **Dungeon** | Oferece **Fornalha de Brasgor**, **Galeria Esquecida** e **Tumba do Faraó Esquecido**. Usa as mecânicas de cada mapa, incluindo Entrada B e onda do ninho na Galeria, estátuas e hieróglifos na Tumba. Repete até acabar as chaves; pode parar ao reunir os materiais da relíquia. Em bloqueio/manutenção, quatro falhas de entrada ou inconsistência nas estátuas da Tumba, pausa com o motivo no painel. |
| **Chefes de mapa** | Escolha o mapa diretamente; não há seleção por nível. Exibe o alvo salvo e repete as entradas. Inicia o combate com espera reduzida, usa Automático, skills, buffs e poções. Após a morte, guarda a posição do chefe, vai até esse ponto e coleta o baú antes da próxima entrada. Vitórias não enviam ntfy. O jogo ainda valida nível e desbloqueios; em indisponibilidade, aguarda e tenta novamente. |
| **Pescaria** | Para a Caçada, entra na Enseada, escolhe o pesqueiro, seleciona **10x** e só lança depois de confirmar o multiplicador. Cada lançamento usa 10 minhocas. Fisga, deixa a agulha cruzar a faixa verde uma vez e puxa na segunda passagem. Para por minhoca/mochila/erro e não vende peixes automaticamente. |

O botão/F8 aplica uma seleção de função ou opção pendente antes de ligar; sem alterações pendentes, controla o modo salvo. **Modo → Encerrar sessão e salvar relatório** pausa e pede ao navegador um JSON final compilado. Pausar não baixa relatório. Trocar manualmente de modo encerra a auditoria anterior e começa pausado após o recarregamento; trocas da agenda preservam a sessão.

Ao atualizar para **3.5.10**, se a versão anterior já havia desligado a Caçada nas 80 mil presas, reative **Funções → Manter a Caçada ligada**. Essa opção fica salva; depois de reativada, o bot mantém a Caçada sem bloquear pelo contador diário.

## Seguir o líder pelo ntfy

Envie `/follow` no tópico de comandos com o personagem em grupo como membro. A resposta e as consultas de Follow trazem os botões **Seguir**, **Status** e **Parar de seguir**. Correspondem a `/follow`, `/follow status` e `/follow off`. O comando é idempotente. Não liga o bot nem muda o modo selecionado.

Com Upar ligado, prioriza o campo acessível do líder, mesmo com punição. No mesmo servidor, usa primeiro o botão nativo **Seguir líder** e, se ele não estiver disponível, navega pelo mapa. No campo, mantém um spot próprio: prefere spots livres e, se todos estiverem ocupados, usa o menos disputado. Mantém a party. Se o líder for à cidade, entrar em Caçada, chefe ou Dungeon, ou se o campo dele não estiver acessível, o personagem farma temporariamente na própria faixa de nível. Quando o líder volta a um campo acessível, o bot retoma o Follow sem outro comando. Consulte `/follow status` para ver o destino temporário. O mapa fixo manual continua prioritário no Follow comum. A convocação `@vem` mantém sua precedência. Se o líder estiver em outro servidor e **Trocar de servidor** estiver permitido, usa o seletor do jogo e confirma a transferência. Se a party se desfizer, mantém a transferência pendente por cinco minutos e só aceita convite com o nome exato do mesmo líder. Se o grupo for recriado nesse prazo, o Follow salva o novo ID após confirmar o líder e o servidor de destino. A preferência fica no navegador por personagem e sobrevive ao F5. Fora dessa transferência, perder a party ou o líder por mais de um minuto de Upar restaura o controle automático. Desligar Follow preserva o farm. Não envia comandos pelo tópico público de avisos.

## Grupo e combate em campo

Em **Modo → Upar ou Chefes + Upar → Grupo e combate em campo**, revise as opções, aplique e recarregue. O envio ao Grupo fica restrito às ordens explícitas `/vem` e `/f5` via ntfy. Na PT fixa formada, somente o líder publica/atualiza o anúncio pelo quadro nativo enquanto houver vaga, no máximo uma vez a cada 10 minutos; o servidor pode divulgá-lo no Geral pela regra do jogo. Os demais modos não publicam anúncios. Convites, pedidos de entrada e Follow continuam disponíveis; mapa fixo tem prioridade sobre o destino do Follow. As opções automáticas do próprio jogo continuam independentes. Mantenha somente o Completo ativo no Tampermonkey.

- **PT fixa:** o checkbox **PT fixa · Caio, VIRUS, 3nvull e Unm4ker** fica desmarcado por padrão. Ao marcar, Gerenciar grupo é ativado; desmarcar Gerenciar grupo desativa PT fixa. A regra só atua quando o personagem atual é um desses quatro; Hitmaker e outros terceiros a ignoram mesmo com o checkbox salvo. A party é reconhecida pelos integrantes, não pela liderança: Caio pode ser membro ou líder, e qualquer party com outro integrante fixo é preservada, inclusive para o próprio Caio. Os quatro não aceitam convites nem anúncios comuns. Convites identificados de qualquer integrante fixo são aceitos quando a diferença é de até 20 níveis; acima disso o jogo impede a entrada e o bot não tenta. Para trocar uma party comum por uma fixa, exige duas leituras de um anúncio válido. Nicks parecidos, dados divergentes e grupos cheios são ignorados. Na PT fixa formada, o líder remove somente terceiros após **30 segundos offline contínuos**; voltar antes zera o prazo. Integrantes fixos offline nunca são removidos, terceiros online permanecem, e usuários não líderes ou fora da equipe não executam kick. Enquanto houver vaga, somente o líder renova o anúncio nativo a cada 10 minutos, usando o mapa comum e o recado **PT fixa**. PT 6/6, pausa, perda da liderança e recarga nativa interrompem a renovação; o quadro aberto manualmente não é alterado. Se integrantes fixos online ficarem **15 segundos** marcados em outro campo, somente o líder no destino comum/fixo clica em **Convocar o grupo**. Correção antes do prazo evita a ação; offline, Caçada, outro servidor, arena e terceiros não disparam. Há no máximo uma convocação automática por minuto.
- **Mapa comum:** Upar escolhe o melhor mapa liberado pelo **menor nível válido entre os integrantes fixos presentes**. Os personagens mais altos podem voltar de mapa e sofrem a punição de XP do campo inferior, permitindo que os menores os alcancem e reduzindo o risco de ultrapassar a diferença de 20. Quando o menor sobe de nível e libera outro campo, o destino comum também sobe. Nível desconhecido segura a navegação; integrante ausente e terceiros não bloqueiam. Follow não desfaz a PT ao trocar de servidor nem a leva para fora do mapa comum.
- O quadro é consultado na primeira oportunidade em campo, depois a cada 30 s solo, 45 s com 1 a 3 presentes em uma party ou 90 s com 4 ou 5. Com seis presentes, só acompanha a composição. Mudanças na quantidade antecipam a consulta. A contagem exclui offline, outra sala, outro servidor e Caçada. Presença não garante atividade.
- **Trocar automaticamente para uma party melhor:** fica em **Ajustes → Grupo ao upar**, marcada por padrão. Desmarcar impede abandonar a party atual por tamanho, XP ou inatividade, inclusive para procurar grupo em outro servidor. A busca quando estiver sozinho depende de **Gerenciar grupo**; o líder ainda pode aceitar pedidos. Os critérios a seguir para substituir uma party só valem com esta opção ligada.
- O bot usa os bônus do jogo e compara anúncios do mapa atual em todos os servidores listados. O tamanho anunciado é uma estimativa. A vaga do próprio personagem entra no cálculo. Um anúncio remoto comum tem desconto de 20% na estimativa e exige pelo menos três membros e duas leituras favoráveis com intervalo mínimo de 15 s; o anúncio de um integrante da PT fixa pode ter uma vaga. A troca passa pelo seletor do jogo e pode encerrar a party e recarregar. O bot procura de novo ao chegar. Uma vaga pode desaparecer. Há uma espera de 20 minutos entre tentativas de troca.
- O histórico do Sistema fornece o XP observado nos últimos dois intervalos de 45 s no mesmo campo e nível. Com pelo menos quatro ganhos na primeira janela, uma queda acima de 40% antecipa a revisão. A vantagem estimada exigida para substituir um grupo produtivo é normalmente 40%, sobe a 80% se a produção cresceu pelo menos 10% com quatro ganhos recentes e cai a 25% se houve a queda acima. São critérios de decisão. A medição não separa o XP de cada colega. O líder mantém o grupo enquanto houver parceiros no campo.
- No último nível da faixa, o bot consulta o registro de chefes. Na progressão, verifica o bloqueio do destino. Uma vitória já registrada continua valendo após reset. Ao ultrapassar a faixa, o bot prioriza o novo mapa. Se não houver concentração de colegas no anterior, pode ajudar por até 45 s se um colega ativo estiver no último nível, ninguém da party tiver sido identificado no destino e a estimativa local ainda atingir o equivalente a um jogador solo sem punição. A estimativa multiplica o número de presentes com sinais de atividade pelo fator de bônus e pela fração de XP restante, supondo produtividade individual igual. O percentual vem do histórico recente do Sistema ou do cálculo do próprio campo. O bot não volta para seguir um líder atrasado.
- Desde a 3.10.1, dois ou mais colegas online confirmados no mapa imediatamente anterior, em quantidade maior que no destino, podem justificar comparar os dois campos. O bot mede 45 s de XP creditado no Sistema por campo. O anterior precisa superar o destino em mais de 15% com pelo menos quatro ganhos na amostra. Se a sessão já começar no mapa novo, pode testar o anterior quando a estimativa de presença e punição indicar ao menos 25% de vantagem. A referência do destino vale cinco minutos, com nova avaliação no retorno e intervalo mínimo de cinco minutos entre tentativas de voltar. O desempenho pode variar com spot, deslocamento e Caçada. Não há retorno só com o rótulo genérico de outro mapa.
- **Risco de PvP**. No nível 50 ou no mínimo do jogo se for maior, o Modo Combate pode ser ativado no campo da faixa. Outros jogadores podem atacar e o jogo limita poções. Duas telas de queda em cinco minutos com Combate ativo disparam o desligamento assim que o jogo permitir e suspensão por 30 minutos. A tela não identifica sempre o agressor, por isso quedas por monstros também podem contar. PK obrigatório impede desligamento. Pausar o bot ou desmarcar a automação não desliga o PvP já ativo no jogo. Confira o botão Combate ao sair. Os 10% de XP extra por PvP não foram confirmados e não entram nas projeções.

Consulte a [configuração pública do ARC](https://arcmmo.com/api/drop-config), o [quadro de grupos](https://arcmmo.com/game/js/grupo_ro3.js?v=31), o [controle de PvP](https://arcmmo.com/game/js/pk.js?v=12) e o [cálculo de campo](https://arcmmo.com/game/js/up.js?v=1743). Para reproduzir os cenários simulados, execute `node test-grupo.js`.

## Pontos no modo Upar

No Farm INT → VIT da Build 1, se faltar ouro, o bot preserva os pontos das compras pendentes anteriores e adianta apenas habilidades gratuitas já previstas para o nível. Na verificação seguinte volta à prioridade original.

Na aba **Builds**, escolha em **1 · Escolher build e preset** a build do jogo (Build 1 Farm/Upar/Chefes, Build 2 DG + Pescaria focado em ouro ou Build 3 PvP VIP) e o preset de pontos. Marque **Salvar também no modo atual** para o bot usar a mesma build e o mesmo preset automaticamente no Upar/Chefes + Upar. O botão **Usar esta build agora** usa o herói ativo: saia do combate primeiro; o bot pausa, abre Habilidades, seleciona a build, escolhe começar do zero se estiver vazia, compra apenas os ranks pendentes até o nível atual e depois reorganiza a barra de skills na ordem de maior DPS do preset. **O bot não reseta a árvore:** se a build já tiver pontos fora do preset, resete manualmente no jogo se quiser; os pontos existentes são mantidos. **Um clique gasta pontos e ouro e aceita os avisos de custo e de rank máximo das maestrias.** Esses ranks podem exigir Pedra para reverter. Interromper impede novas compras e preserva as concluídas. Consulte o histórico antes de repetir. A seção **2 · Conferir o plano** só lê o plano, e **3 · Barra de skills** mostra a ordem calculada e permite conferir/ajustar a barra.

Na Build 2 (DG/Pescaria voltada a ouro) o ouro da pesca vem só do **Mestre das Águas** (6% por pescaria de 100 + 15×nível; peixe, Siri e Camarão são apenas troféus). O Pescador usa o mínimo para o ouro: **Paciência 5** (9 pts, −25% de espera), **Linha Forte 5** (9 pts, faixa verde mais larga para o bot não perder o peixe) e **Pesca Farta 2** (2 pts) = os 20 pontos exigidos pela árvore, mais **Mestre das Águas** (5 pts) = **25 pts**; a **Isca Certeira** fica de fora porque o bot fisga em milissegundos, e o **Faro de Raridade** só dá troféu. Guardar os 16 pontos que sobravam do Pescador antigo acelera **Delver** e **Arcanista**. No T1 (99 pontos) sobe **Pescador + Delver + Arcanista** e deixa **Joalheiro de fora**; do T2 em diante sobe **Pescador + Joalheiro + Delver + Arcanista**. Se quiser poupar o ouro de combate, marque **Build 2 no T1: comprar só a profissão** antes de clicar. A seção **2 · Conferir o plano** é independente e permite conferir todos os planos sem gastar. A preparação deixa o bot pausado e mantém atributos e modos salvos; para voltar à Build 1, escolha Build 1 e clique em **Usar esta build agora** (sem compras pendentes, não gasta pontos).

Para distribuir pontos, use **Modo → Upar ou Chefes + Upar → Build deste modo** e escolha a opção de **Pontos**. Aplique e recarregue, depois ligue o bot. A classe, o tier e o nível usados na execução são lidos do jogo. Confira os atalhos e monte a barra no jogo.

| Build | Opções além de Manual | Uso |
|---|---|---|
| 1 | Farm com habilidades e maestrias ou Farm com atributos também | Caça e Chefes globais. World Boss sugere uma barra de alvo único com as mesmas compras. |
| 2 | Joalheiro → DG | Profissão até o Nv 51, depois combate. Pescador está disponível apenas na preparação avulsa. |
| 3 VIP | PvP | Gladiador e Arcanista. Requer a terceira build liberada. |

**Manual** mantém os pontos intactos durante Upar e Chefes + Upar. As opções antigas Original, Simular e DG e Forja passam a Manual. Escolha explicitamente o novo perfil para investir em Joalheiro durante Upar. Na Build 1, **Farm · INT → VIT + habilidades** aplica atributos em lotes de até 25 e investe nas técnicas e maestrias. Esse perfil pode aceitar o aviso de ouro e a confirmação de rank máximo de maestria com nome e custo conferidos. O ouro gasto não é devolvido e ranks máximos podem exigir Pedra para reverter. Os demais perfis podem aguardar a confirmação no jogo.

**Atributos são compartilhados.** Só Farm com atributos na Build 1 distribui INT até 3,00× de conjuração ou 95 INT, depois VIT. É uma escolha de sobrevivência que sacrifica dano mágico nas classes mágicas. Use só habilidades se quiser controlar esse equilíbrio. Maestrias gastam ouro. Os valores do painel partem de um reset e supõem saldo disponível.

A abertura do farm dá rank 1 às primeiras técnicas e guarda pontos para Ritmo de Caça 5. Com ouro suficiente, chega ao máximo nos níveis 12, 13 e 14 conforme o tier. A rota inclui Fluxo Arcano 2. Veja [cálculos, limites e testes por tier](BUILDS.md).

## Cura, combate e tarefas de fundo

**Cartas de chefe** — Equipe até três no Grimório, aba Cartas, e mantenha **Usar buffs e habilidades** ligado. As vagas ao lado da mana usam por padrão `0`, `-` e `=`. Um `+` indica vaga vazia. No campo de Up e nos combates de chefes de mapa e globais, o bot alterna as cartas prontas, uma invocação por vez. Não usa cartas na Caçada separada, na Dungeon ou em arenas PvP. Não exige editar as listas de habilidades.

No Bot Completo, o ciclo de poções verifica vida, mana e resistência a cada **50 ms**, com intervalo variável de **0,7 s a 1,2 s por tipo**, inclusive em chefes T3+ e na Dungeon. Upar, Chefes + Upar e Sobrevivência também reagem às mudanças nas barras. Desde a 3.43.34, cada atalho da barra é usado pelo bot (tecla física) pouco depois de a recarga daquele atalho terminar: **0,5 s a 1,2 s** de atraso aleatório, com intervalo de **80–200 ms** entre duas teclas. A checagem roda a cada 100 ms também no campo (desde a 3.43.42, sem ser pulada por janelas ocultas no DOM). O Automático do jogo (F) continua ligado e também pode usar as skills; no farm de Upar e Chefes + Upar, as poções seguem os limites do Robô do jogo (F). Recarga, estoque, dano súbito, latência e suspensão da aba podem atrasar a cura ou a tecla. Em **Builds → Conferir / ajustar barra de skills**, o bot lê a barra real, mostra a ordem recomendada com os atalhos (`4:… · 5:…`) e pode ajustar sozinho pelo jogo (`ArcChar.setVtBarra`); com **Conferir ao ligar o bot** ligado, faz isso uma vez por ativação, sem checagens periódicas. A ordem recomendada é buff primeiro, Farm com área primeiro, World Boss por DPS, DG com até 2 habilidades de área e o resto alvo único, e PvP com controle/PvP primeiro; os planos cobrem T1–T4 (6 classes × 4 Tiers × 3 builds).

**Sobrevivência** fica em Modo → Função. Aplique o modo, ative **Tomar poções** em Funções e use **Ajustes → Poções** para definir cada limite de 0 a 100%. A poção é usada abaixo do limite. Zero desativa aquele tipo. Ligue com F8. O painel mostra os três percentuais. O modo não inicia ataques, troca de build, deslocamento, farm ou resolução automática de CAPTCHA. O automático do próprio jogo permanece como você o deixou. Pausa, CAPTCHA detectado e morte interrompem o uso de poções.

As funções **Ovos**, **Caçada** e reposição de poções são compartilhadas fora das lutas. Ovos tenta até **6 prontos e 6 novos** por visita. Vendas automáticas rodam no modo Chefes globais e, desde a 3.43.14, também na manutenção do Upar, do farm de poções e da Dungeon (fora de Sobrevivência, Pescaria e Mineração). Avisos usam o mesmo tópico ntfy; **Ajustes → Avisar raridades → ALL** envia os itens recebidos detectados no chat, inclusive comuns.

Em **Upar** e **Chefes + Upar**, desde a 3.43.15, o bot entrega as missões prontas (também durante o farm automático de poções) e confere **Menu → Conquistas** no início do modo e a cada 30 minutos: recebe o que já está pronto em cada categoria e o baú de nível do rodapé, que paga presa e ouro. Não persegue conquistas nem muda pontos escolhidos; os demais modos não mudam. Desde a 3.43.18, se uma janela do jogo ficar aberta sobre o campo (Mapa do Mundo, Ranking, menu Esc, ficha de Atributos, Habilidades, Missões ou Conquistas), o bot fecha a janela sozinho antes de seguir; não mexe durante luta, viagem ou arena. Na Praça (cidade), desde a 3.43.20, o Automático fica desligado para não bater nos bonecos de treino.

As varreduras pesadas continuam separadas: chat uma vez por segundo; detecção de CAPTCHA uma vez por segundo na espera e a cada 250 ms com desafio/resultado pendente. Os módulos inativos não navegam nem combatem. Trocar de modo recarrega a página para descartar tarefas e rotas antigas; pausar cancela continuações pendentes.

## Configurar o CAPTCHA automático pela primeira vez

São duas partes: **ARC-Bot-Completo.user.js no Chrome** e **serviço Python no mesmo computador**. O modo padrão não exige chave, API de IA ou pagamento por token. Quem já tem o OCR atual funcionando não precisa reinstalar dependências para atualizar esta versão dos scripts.

Com Python **3.12 de 64 bits** e o launcher `py`, abra o PowerShell na raiz do clone, onde está a pasta `audit`:

```powershell
py -3.12 -m venv .venv-audit
.\.venv-audit\Scripts\python.exe -m pip install -r .\audit\requirements-lock.txt
.\.venv-audit\Scripts\python.exe .\audit\iniciar_ocr.py
```

Espere a indicação de OCR pronto. Para iniciar de novo nos próximos dias, use **Iniciar-OCR.bat**. O launcher reutiliza uma instância já pronta e evita duplicatas. Confirme:

```powershell
Invoke-RestMethod -Uri 'http://127.0.0.1:8765/health' -TimeoutSec 5 | ConvertTo-Json
```

A resposta deve indicar `status: ready`, `auth_required: false`, `max_images_per_run: null` e `image_storage: none`. Não há chave para gerar ou colar. A opção `--require-token` existe para configuração avançada e não é necessária neste roteiro. Veja o [guia do OCR do zero](audit/README.md#instalação-inicial-no-windows-do-zero) para instalação do Python e diagnóstico; se usar o Bot Completo, ignore a instalação dos módulos separados descrita para rollback.

As leituras usam ddddocr local. Continuam as três tentativas por CAPTCHA, espera de 200–1000 ms antes da resposta e reentrada após esgotar o ciclo, sem limite global de horas/entradas. Os pixels concluídos são descartados; hashes e eventos permanecem no relatório. O registro informa o modo da atividade. Uma demonstração bem-sucedida não comprova acerto de 100% em todos os desafios.

Atualizar `audit/captcha_solver.py` significa substituir o arquivo no disco e reiniciar o serviço Python, sem editar código/chave manualmente. Isso só é necessário se o serviço mudou. Para esta atualização dos quatro modos, atualize o userscript e mantenha seu OCR atual em execução.

## Migração para um userscript e um painel

O arquivo de execução é **ARC-Bot-Completo.user.js**. Chefes, Upar, Dungeons e Observador permanecem separados como fontes para manutenção e uso legado; o build os integra com o coordenador de modos. No Bot Completo, Upar usa o combate compartilhado e pula as rotinas de build da Arqueira. O Upar instalado sozinho preserva seu comportamento original específico de classe.

A aba CAPTCHA mostra saúde do OCR e estado da sessão. O início ocorre pelo botão/F8 e o encerramento fica na aba Modo. Para diagnóstico avançado, os controles completos continuam no Observador separado.

Na versão 1.2.0, o **Alerta de Chat** também vem dentro do Bot Completo, na aba **Chat** do painel principal: palavras-chave, canais, tópico ntfy, opções, jogadores ignorados e últimos avisos, com o mesmo visual das outras abas. Na 1.2.1, o Observador passou a ignorar os campos do próprio painel (abas Chat, Ajustes e Vendas) ao procurar o CAPTCHA; antes, com uma dessas abas aberta, ele podia digitar a resposta no campo errado. Ele tem o próprio botão LIGADO/DESLIGADO, independente do F8, e não muda nada no Bot de Chefes nem no CAPTCHA. Se você usava o `ARC-Alerta-de-Chat.user.js` separado, desabilite-o no Tampermonkey (senão chegam dois avisos) e cadastre de novo as palavras e o tópico na aba Chat: o Tampermonkey guarda a configuração de cada script separada.

### Comandos pelo celular (v1.4.0)

### Comandos no chat de Grupo

Todos precisam do **Completo 3.19.0 ou superior** carregado. Qualquer integrante, inclusive alguém sem o bot, pode escrever uma ordem exata no Grupo. O script escuta mesmo com o painel desligado. Use em grupos de confiança.

| No Grupo | Pelo ntfy | Efeito |
|---|---|---|
| `@vem` | `/vem` | Liga Upar, desativa a agenda ativa e faz os membros seguirem o líder atual. O líder fica no Upar sem seguir a si mesmo. |
| `@f5` | `/f5` | Recarrega as páginas que receberam a ordem, inclusive a do remetente. Pode interromper atividades. |

O ntfy encaminha a mensagem só ao Grupo do personagem. Sem grupo, não envia. O envio depende da entrega pelo jogo. Para recarregar apenas a sua página, use `/reload` ou **F5 local**. Descarte notificações antigas cujo botão F5 ainda envia `/f5`. Use tópicos de comando individuais por personagem.

A convocação pode trocar de servidor mesmo com a troca automática desativada e prevalece sobre mapa fixo e PT fixa. Preserva o preset e as regras de acesso ao mapa. Aguarda até dois minutos para iniciar se houver encontro ou bloqueio. Depois segue as regras de reencontro do Follow. Use `/follow off` para parar de seguir. Reative a agenda manualmente se desejar. O chat carregado como histórico é ignorado e a repetição da mesma ordem em dez segundos é descartada.

### Comandos no celular

Com o tópico ntfy preenchido em **Ajustes**, o bot também lê o tópico **`<seu tópico>-cmd`** a cada 20 s e responde no seu tópico de avisos. Pode escrever do seu jeito ("tá trabalhando?", "manda o resumo", "desliga", "dá um f5") ou usar os comandos:

- `/status`: diz se o bot está **TRABALHANDO** de verdade, e não só ligado. Ele acompanha onda e estado da Caçada, o que está fazendo, chefes, prêmios, poções, eventos e CAPTCHA. Os outros vereditos são **PARADO** (ligado, mas nada mudou em 10 min), **PRESO NO CAPTCHA** (mais de 3 min na tela), **COM PROBLEMA** (travado/erro) e **DESLIGADO**.
- `/relatorio`, `/chat`, `/ajuda`.
- Ações: `/desligar`, `/ligar` (o mesmo que o botão liga/F8) e `/reload` (F5 local com aviso de retorno). Pergunta com "?" nunca executa ação ("tá desligado?" só consulta). Ordem que chega com mais de 10 min de atraso é ignorada.

Toda resposta traz botões: **Status · Relatório · Chat**; se houver problema, **Status · F5 local · Desligar**; se estiver desligado, **Status · Ligar · F5 local**. Quem souber o tópico `-cmd` pode desligar ou dar F5, então use um tópico difícil de adivinhar. Liga/desliga em **Ajustes → Comandos pelo celular**. Só responde com a aba do jogo aberta.

### Estrutura e build

- `ARC-Bot-de-Chefes.user.js`: módulo de chefes, combate, vendas, ovos e Caçada.
- `ARC-Bot-de-Upar.user.js`: navegação, spots e chefes de mapa, com adaptador genérico no unificado.
- `ARC-Bot-de-Dungeons.user.js`: rotas e mecânicas das dungeons mapeadas.
- `audit/ARC-Observador-Captcha.user.js`: CAPTCHA, OCR, tentativas e relatório.
- `ARC-Alerta-de-Chat.user.js`: alertas por palavras-chave e contexto da conversa via ntfy.
- `unificado/ponte-ahk.js`: ponte HTTP local com o AutoHotkey para cliques e teclas por **entrada do Windows via AutoHotkey** (`SendInput`, `isTrusted`). Não é entrada física de hardware nem há promessa de indetectabilidade.
- `unificado/runtime.js`: exclusividade dos motores, pausa, cancelamento de tarefas e configuração do modo.
- `unificado/modos.js`: tela inicial, seleção de alvo e encerramento da sessão.
- `unificado/integracao.js`: integração das abas Modo, CAPTCHA e Chat e saúde do OCR.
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
3. Recarregue o jogo. Deve existir apenas o painel **ARC Bot Completo**, com as abas **Modo**, **CAPTCHA** e **Chat**.
4. Não deixe o userscript completo e os módulos antigos habilitados ao mesmo tempo.

Os arquivos modulares continuam disponíveis para manutenção e rollback, mas a execução normal usa apenas o userscript completo.

### Retomada automática da sessão no Completo · 3.24.1

Com o bot ligado, a verificação de 10 segundos também inicia a sessão automática se ela estiver ausente ou encerrada e o OCR estiver pronto. Isso cobre o caso em que o serviço demora a iniciar após o login. Sessões ativas ou pausadas são preservadas. O botão Desligado e o modo Sobrevivência impedem a retomada. Se o processo do OCR estiver parado no Windows, ainda será preciso iniciar o serviço.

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

#### OCR encerrado após o login

Se a tarefa `ARC-OCR` iniciar no login e depois parar com `0xC000013A` (3221225786), verifique se o processo de console foi interrompido. Esse código sozinho não identifica a causa. Em uma instalação Windows, trocar apenas o executável da tarefa por `.venv-audit\Scripts\pythonw.exe` permitiu iniciar o serviço sem janela de console.

1. No Agendador de Tarefas, abra **ARC-OCR → Propriedades → Ações → Editar**. Anote o caminho original e confirme que `pythonw.exe` existe na mesma pasta.
2. Em **Programa/script**, substitua apenas `python.exe` por `pythonw.exe`. Preserve os argumentos, o diretório de trabalho e o gatilho de logon. Salve e reinicie a tarefa conforme indicado acima.
3. Verifique se a tarefa continua em execução e se a consulta a `/health` retorna `status` igual a `ready`. Repita a verificação no próximo login. O teste local confirmou a inicialização pelo Agendador. A validação após reiniciar o Windows ficou pendente.

**Atenção ao reinstalar.** O [instalador do Windows](unificado/Instalar-Autostart-Windows.ps1) ainda registra `python.exe` e pode desfazer esse ajuste. Confira a ação após reinstalar. Para reverter, restaure o executável original e reinicie a tarefa. A mudança é local a cada PC e dispensa atualização do Tampermonkey.

### Cliques físicos no Linux

No Windows quem move o mouse e aperta as teclas é o `arc-hardening/arc-cliques.ahk` (AutoHotkey). No Linux o mesmo serviço HTTP de `127.0.0.1:8766` é feito por [arc-hardening/arc-cliques-linux.py](arc-hardening/arc-cliques-linux.py), com o mesmo protocolo (`GET /ping` e `POST /acao`: `C|x|y|título`, `R`, `K|vk`, `D`, `U`). **O bot não muda**: ele testa a porta 8766 e usa o que estiver respondendo, então o Windows continua igual e não existe detecção de sistema operacional no código do userscript/extensão.

- **X11 ou XWayland:** instale `xdotool` (`sudo apt install xdotool`). O serviço também ativa a janela do Chrome pelo título antes do clique/tecla.
- **Wayland nativo:** o `xdotool` só enxerga janelas XWayland. Ou abra o Chrome com `--ozone-platform=x11`, ou use `ydotool` (daemon `ydotool` rodando e permissão udev; use `--backend ydotool` ou `ARC_CLIQUE_BACKEND=ydotool`). No Wayland o serviço não ativa a janela pelo título: deixe o Chrome focado.
- **Atalho único:** `./Iniciar-Bot.sh` sobe os cliques físicos e o OCR se ainda não estiverem rodando (equivale ao `Iniciar-Bot.bat`). Também dá para rodar só o serviço:
  ```bash
  .venv-audit/bin/python arc-hardening/arc-cliques-linux.py
  curl http://127.0.0.1:8766/ping   # {"ok":true,"dpiScale":1.0}
  ```
- **Escala da tela:** o padrão é `--dpi-scale 1.0` (escala 100% e zoom 100%). Em escala fracionária (125%/150%) ou se os cliques errarem o alvo, ajuste `--dpi-scale` (ou `ARC_CLIQUE_DPI_SCALE=1.25`) e, se preciso, `--no-activate`. A calibração depende do compositor/navegador; confira com o indicador de cliques do próprio jogo.
- Sem `xdotool`/`ydotool` o bot continua funcionando pelo fallback sintético (`isTrusted:false`).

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

## Validação desta entrega

Verificação da **3.21.0**: o novo `test-spot-salvo.js`, todos os demais scripts `test-*.js` e **9 testes Python passaram**. O teste dirige a função real `cuidarDoSpot` por coordenadas salvas, permanência com disputa, ausência de lista de jogadores, alteração de coordenadas, outro mapa, remoção/invalidação do salvo e retomada automática. No runner JavaScript, **187 de 190 testes passaram**; as três falhas antigas de `/f5`/`/reload` continuam herdadas da main 3.19 e não foram alteradas. O Chrome confirmou v3.21.0 com o bot ligado e `farmPocoesSpot: null`; portanto nenhum deslocamento real foi apresentado como teste desta regra.

Verificação da **3.20.0**: todos os testes de PT fixa, todos os scripts `test-*.js` e **9 testes Python passaram**. No runner JavaScript, **187 de 190 testes passaram**; as três falhas restantes são expectativas antigas de `/f5` versus `/reload`/F5 coletivo e foram reproduzidas isoladamente na main original 3.19.0 (`b045d4f`), sem o código desta entrega. A convocação automática foi testada por simulação com 15 segundos estáveis, correção antes do prazo, liderança, arena, Caçada, outro servidor, terceiros e cooldown. No Chrome, a v3.20.0 foi confirmada com todos no mesmo mapa; uma captura de 20 segundos registrou **zero** chamadas `/api/party/convene`. O bot permaneceu ligado.

Verificação da **3.18.0**: **190 testes no runner JavaScript e 9 testes Python passaram**, além de todos os scripts `test-*.js`. Os testes cobrem publicação pelo líder, mapa comum ou fixo, recado PT fixa, renovação após dez minutos, prevenção de duplicidade, PT 6/6, pausa, perda de liderança, Hitmaker e recarga nativa. Na instalação real antes da integração da 3.17.0, com Caio líder e vaga, o anúncio ficou com recado **PT fixa**, objetivo **Picos Gelados** e recarga de 9 minutos para a próxima atualização; não houve repetição em rajada. A build final integrada foi validada novamente por simulação.

Verificação da **3.17.0**: **200 testes JavaScript passaram**, incluindo preferências de campo independentes, Aplicar/F8, recusa de mapa fixo inválido, permanência após subir de nível, retorno à cidade, menor nível da PT nos dois modos, prioridade de favorito/CAPTCHA, cancelamento de uma viagem antiga mesmo após nova autorização e coleta do baú de progressão. Sintaxe e reprodução do build também conferidas. A verificação foi em simulação, sem uma rodada real desta versão.

Verificação da **3.16.0**: **180 testes no runner JavaScript e 9 testes Python passaram**, além de todos os scripts `test-*.js`. Os testes de kick cobrem 30 segundos offline contínuos, reconexão e reinício do prazo, integrante fixo offline, terceiro online, membro não líder e Hitmaker com a opção marcada. A assinatura real `ARC_PARTY.kick(nick)` foi inspecionada, mas nenhum kick real foi executado. O Chrome confirmou v3.16.0, bot desligado e PT fixa marcada, preservando a escolha do usuário; todos os integrantes estavam online.

Verificação da **3.15.0**: **180 testes no runner JavaScript e 9 testes Python passaram**, além de todos os scripts `test-*.js`. A matriz percorre os quatro nicks como usuário e como outro integrante/líder, Hitmaker com PT fixa marcada, convites de cada integrante, diferença de 20/21, grupos comuns recusados, duas leituras antes de trocar de party e mapa comum pelo menor nível. No Chrome, a party real continha Caio, VIRUS, 3nvull, Unm4ker e susuzinho. O botão principal foi testado com somente PT fixa pendente: salvou e recarregou sem ligar o bot; depois a opção foi desmarcada pelo mesmo fluxo e o valor salvo voltou a false. Nenhum deslocamento real foi executado; a sincronização de mapa entre os quatro foi validada por simulação.

Verificação da **3.14.1**: **189 testes JavaScript passaram**, incluindo primeira tentativa insuficiente contra uma parede, confirmação tardia da passagem, retomada de moeda e baú, baú sem confirmação após duas tentativas, aproximação pela geometria da parede inicial e retomada após pausa. Sintaxe e reprodução do build também conferidas. Os cenários foram simulados; a rodada real desta versão ainda precisa ser validada.

Verificação da **3.14.0**: **168 testes no runner JavaScript e 9 testes Python passaram**, além de todos os scripts `test-*.js`. Os testes cobrem PT fixa desligada por padrão, persistência do checkbox, proteção do Caio somente com a opção ativa, nível mínimo exato do destino, nível desconhecido, integrantes ausentes, terceiros fora da equipe e Follow. No Chrome, a versão 3.14.0 foi confirmada; o checkbox real apareceu desmarcado, ficou visível em Upar → Grupo e combate em campo e ativou Gerenciar grupo ao ser marcado. Ao final, a opção foi desmarcada sem salvar e o bot permaneceu desligado. A build final integrada com a correção 3.13.1 da Tumba foi recarregada novamente. As interações entre os quatro personagens foram simuladas.

Verificação da **3.13.1**: **177 testes JavaScript passaram**, incluindo entrada na câmara antes do combate, retorno após sair para a ponte, passagem bloqueada e aproximação da última estátua da Tumba por três lados. A simulação dos empurrões passou a considerar o tamanho do personagem e a colisão da estátua. Sintaxe e reprodução do build também conferidas. A versão ainda precisa de validação numa rodada real do jogo.

Verificação da **3.13.0**: **159 testes no runner JavaScript e 9 testes Python passaram**, além de todos os scripts `test-*.js`. O `test-grupo.js` cobre diferença de 20 e 21 níveis, líder offline/em Caçada/outro servidor, nível desconhecido, nick parecido, convites divergentes, PT cheia, anúncio em outro campo, saída recusada, troca remota e mudança do ID da party durante a leitura. O Chrome confirmou a versão 3.13.0 instalada e pausada antes da integração das dungeons 3.12.5/3.12.6; a versão final integrada foi recarregada novamente. A conta disponível pertence ao próprio Caio, portanto a interação entre dois personagens foi validada por simulação, não apresentada como teste real.

Verificação da **3.12.6**: **169 testes JavaScript passaram**, incluindo os scripts `test-*.js`, a reprodução dos estados das duas gravações e a simulação dos três empurrões no mapa da Tumba. A sintaxe e a reprodução do build também foram conferidas. Nenhuma rodada automática completa da Galeria ou da Tumba foi realizada no jogo nesta entrega.

Verificação da **3.11.0**: **132 testes JavaScript e 9 testes Python passaram**, além de todos os scripts `test-*.js`. No Chrome, com o Completo instalado e a aba recarregada sem cache, o modo Upar abriu Menu uma única vez, escolheu o Habilidades visível dentro dele, confirmou Build 1 e fechou a janela, sem alternância posterior. As duas frases de essência vistas no jogo foram reproduzidas no teste e geraram um único evento; outra essência continuou gerando aviso. Não havia party/líder na conta durante a rodada: teleporte nativo, fallback de mapa, escolha de spot, troca de servidor, reconvite e desligamento do Follow foram validados somente em simulação, não como teste real no jogo. O bot foi pausado ao final.

Verificação da **3.5.13** neste ambiente: **126 testes JavaScript e 9 testes Python passaram**. A suíte confirma farm como função temporária, navegação ao spot salvo e retomada da atividade original em 500/500/500. No Chrome, o farm deixou de aparecer como Modo, os controles de Ajustes foram exibidos e os filtros ficaram em somente lendários + essências, com o Alerta de Chat presente. Na **3.5.11**, a Caçada religou sozinha (`cfg.cacada: true`) e o contador avançou de 69.696 para 69.957 presas. Na verificação anterior da **3.5.10** em Windows, **123 testes JavaScript passaram** e, na suíte Python, **7 passaram e 2 encerraram com erro de conexão `WinError 10053`**, reproduzido também na main anterior (`86efd80`). As rodadas reais descritas a seguir pertencem às versões anteriores. No Chrome, a versão 3.5.2 aplicou a seleção pendente de Dungeon no primeiro Play, recarregou pausada e, no segundo Play, manteve o OCR ativo, confirmou a Build 2 e entrou na Fornalha de Brasgor. A rodada real avançou pelas alavancas A1, A2 e AS, sem navegação de chefe global, e foi pausada pelo operador. Os testes simulam DOM, navegação e estado do jogo; uma entrada real não garante sobrevivência, conclusão da Dungeon ou taxa de OCR em todas as rodadas. Na versão 3.5.3, a Pescaria real selecionou 10x, exibiu o custo de 10 minhocas e manteve o multiplicador na rodada seguinte. Na versão 3.5.4, o Play aplicou Cidadela Sombria (`portal49`) mesmo com Chefes de mapa já selecionado e a navegação real chegou à Arena de Nerûl, sem usar Trono das Cinzas. Na versão 3.5.5, os comandos via ntfy da main foram integrados e o combate real contra Nerûl manteve o Automático ativo, usou todas as skills e buffs configurados e recuperou vida. Na versão 3.5.9, o teste real de ponta a ponta contra Nerûl confirmou combate, morte, deslocamento/coleta do baú, retorno à Praça e nova luta automática. Antes de uma sessão longa, confira HP, skills e pausa.

```powershell
py -3.12 unificado\build.py --check
node --test tests/*.test.cjs
py -3.12 -m unittest discover -s tests -p "test_*.py"
```

O PDF e `audit/evidencia-observada.json` documentam as rodadas anteriores, sem novas alegações de teste ao vivo. O ZIP contém as fontes atuais e o manifesto de hashes.

## Aba do jogo em segundo plano

Desde a 3.40.0, com o bot ligado, a página toca um som de 30 Hz quase sem volume para o Chrome não limitar a aba quando ela fica escondida atrás de outra. A aba mostra o ícone de som. Se o log pedir, clique uma vez na página do jogo para o áudio começar. Se a aba ainda assim for limitada, o bot avisa no celular.
