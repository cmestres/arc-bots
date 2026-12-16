# ARC MMO — scripts de automação (Tampermonkey)

| Script | Versão | O que faz |
|---|---|---|
| `ARC-Bot-de-Chefes.user.js` | 2.8.2 | Entra nos chefes favoritos (prioridade total), usa buffs/habilidades/poções, repõe poções no Magnus, mantém a Caçada ligada, choca ovos e, enquanto espera, anuncia no Valtor (Raro/Épico/Lendário, Categoria A/B, por ouro) e vende comuns no Ferreiro — nunca vende item da sua classe melhor que o equipado; exceções configuráveis no painel. Se aparecer captcha, pausa tudo e avisa no celular até você resolver. Painel com abas e chaves liga/desliga. Liga/desliga: **F8**. |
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


## Demonstração de CAPTCHA

Consulte o [guia de instalação e execução](audit/README.md) para a demonstração com o Bot de Chefes e OCR local, sem API paga. O ensaio é limitado a uma hora e até 12 entradas. O [relatório](audit/RELATORIO.md) distingue a evidência observada dos testes locais.

- [Pacote completo da demonstração](output/arc-captcha-demonstracao.zip)
- [Relatório em PDF](output/pdf/ARC-CAPTCHA-001.pdf)
