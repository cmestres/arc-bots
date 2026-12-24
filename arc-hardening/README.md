# arc-hardening

Pacote pra tirar o bot do Tampermonkey, matar a assinatura do script e corrigir os eventos de ponteiro.

## Ordem

1. Rode `python renomear.py` na raiz do repositório. Ele salva o backup do userscript e gera `arc-hardening/vtbox.js` com o conteúdo de `gm-shim.js` e `humanizador.js` incorporado.
2. Em `chrome://extensions`, recarregue a vtbox. Na primeira instalação, use **Carregar sem compactação** e escolha a pasta `arc-hardening`.
3. Desative o userscript equivalente no Tampermonkey para evitar execução em duplicidade.
4. Atualize a aba do jogo. Com o serviço local pronto e sem autenticação, o indicador **OCR local** deve mostrar **pronto, sem chave**.

Para manter a integração, edite `gm-shim.js` e gere o bundle novamente. O Chrome carrega `bridge.js` e `background.js` separadamente pelo manifest. Apenas o GET de saúde local usa essa ponte, em HTTPS, no domínio principal e nos subdomínios.

A ponte AHK fica em `unificado/ponte-ahk.js`: para mudar cliques ou teclas físicos, edite esse módulo e rode `python unificado/build.py` (ou `--check`) antes de `python renomear.py`. O `build.py` também inclui os demais módulos de `unificado/`; não edite `ARC-Bot-Completo.user.js` à mão.

A leitura de imagem (`/solve`) não usa a ponte e só funciona em `https://arcmmo.com` e `https://www.arcmmo.com`. Em outro subdomínio, o indicador pode mostrar **pronto** e a leitura falhar. O limite é do servidor local, não do script: a lista de origens fica em `audit/captcha_solver.py`, linha 23 (`origin_allowed`). Uma correção futura deve ser feita no servidor, não no `vtbox.js`.

## Versões

O número do bot (cabeçalho, painel e `GM_info`) sai de `vtbox.version` a cada build. A versão do `manifest.json` é a do pacote da extensão: aumente à mão quando mudar `manifest.json`, `bridge.js` ou `background.js`. Ela não acompanha o build para que gerar o bundle altere só `vtbox.js` e `vtbox.version`.

## Aviso

O humanizador procura o runtime por `VTRuntime`, `vtRuntime` ou `ARCCompletoRuntime`. Sem rodar o `renomear.py` ele ainda acha pelo terceiro nome. A pausa automática só ocorre em `globais`, `mapa`, `upar` e `chefesXP`, fora de encontro/chefe; se algum modulo ainda travar com mensagem de pausa, suba o minimo de `rnd(1500, 9000)` para 4000.

## Protocolo pos-desban

- Nao bote no primeiro dia. Joga 2 ou 3 dias na mao, em horario comercial, com pausas reais.
- Depois, sessoes de 40 a 90 minutos. Nunca 24h.
- Deixe 7 a 8 horas por noite sem nada ligado.
- So Upar nas duas primeiras semanas.
- Nao fique trocando de servidor.
