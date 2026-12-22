# arc-hardening

Pacote pra tirar o bot do Tampermonkey, matar a assinatura do script e corrigir os eventos de ponteiro.

## Ordem

1. Rode `python renomear.py` na raiz do repo (ele faz backup sozinho).
2. Copie o `ARC-Bot-Completo.user.js` renomeado para dentro de `arc-hardening/`.
3. Abra `chrome://extensions`, ligue o modo desenvolvedor, clique em "Carregar sem compactacao" e escolha a pasta.
4. Desligue o Tampermonkey para o arcmmo, senao roda duas vezes.
5. Abra o jogo e confira o console: nao pode ter erro vermelho.

## Aviso

O humanizador procura o runtime por `VTRuntime`, `vtRuntime` ou `ARCCompletoRuntime`. Sem rodar o `renomear.py` ele ainda acha pelo terceiro nome. Se algum modulo travar com mensagem de pausa, suba o minimo de `rnd(1500, 9000)` para 4000.

## Protocolo pos-desban

- Nao bote no primeiro dia. Joga 2 ou 3 dias na mao, em horario comercial, com pausas reais.
- Depois, sessoes de 40 a 90 minutos. Nunca 24h.
- Deixe 7 a 8 horas por noite sem nada ligado.
- So Upar nas duas primeiras semanas.
- Nao fique trocando de servidor.
