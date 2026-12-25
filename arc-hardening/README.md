# arc-hardening

Pacote pra tirar o bot do Tampermonkey, matar a assinatura do script e corrigir os eventos de ponteiro.

## Ordem

1. Rode `python renomear.py` na raiz do repositório. Ele salva o backup do userscript e gera `arc-hardening/vtbox.js` com o conteúdo de `gm-shim.js` e `humanizador.js` incorporado.
2. Em `chrome://extensions`, recarregue a vtbox. Na primeira instalação, use **Carregar sem compactação** e escolha a pasta `arc-hardening`.
3. Desative o userscript equivalente no Tampermonkey para evitar execução em duplicidade.
4. Atualize a aba do jogo. Com o serviço local pronto e sem autenticação, o indicador **OCR local** deve mostrar **pronto, sem chave**.

Para manter a integração, edite `gm-shim.js` e gere o bundle novamente. O Chrome carrega `bridge.js` e `background.js` separadamente pelo manifest; todas as requisições `GM_xmlhttpRequest` (saúde e `/solve` do OCR, ping/ação do AHK em `127.0.0.1:8766` e `ntfy.sh`) passam pela ponte/service worker, em HTTPS, no domínio principal e nos subdomínios.

A ponte AHK fica em `unificado/ponte-ahk.js`: para mudar cliques ou teclas físicos, edite esse módulo e rode `python unificado/build.py` (ou `--check`) antes de `python renomear.py`. O `build.py` também inclui os demais módulos de `unificado/`; não edite `ARC-Bot-Completo.user.js` à mão.

A leitura de imagem (`/solve`) também passa pela ponte agora. O servidor local ainda valida `Origin` quando ele existe (`audit/captcha_solver.py`, `origin_allowed`); o service worker costuma chamar sem `Origin`. Em HTTPS, confirme `OCR local` como **pronto, sem chave** no painel. Para os cliques físicos (`isTrusted`), mantenha `arc-cliques.ahk` rodando e confira `VTAHK._estado().online === true`. No Windows, `Iniciar-Bot.bat`, na raiz do repositório, inicia o `arc-cliques.ahk` e o OCR juntos; para o iniciar com o Windows, rode `Instalar-Autostart-Bot.bat` uma vez (cria o atalho em `shell:startup`). No Linux, `arc-cliques-linux.py` responde o mesmo protocolo em `127.0.0.1:8766` com `xdotool`/`ydotool`, e `Iniciar-Bot.sh` sobe cliques + OCR (veja o README da raiz).

## Versões

O número do bot (cabeçalho, painel e `GM_info`) sai de `vtbox.version` a cada build. A versão do `manifest.json` é a do pacote da extensão: aumente à mão quando mudar `manifest.json`, `bridge.js` ou `background.js`. Ela não acompanha o build para que gerar o bundle altere só `vtbox.js` e `vtbox.version`.

## Aviso

O humanizador procura o runtime por `VTRuntime`, `vtRuntime` ou `ARCCompletoRuntime`. Sem rodar o `renomear.py` ele ainda acha pelo terceiro nome. A pausa automática só ocorre em `globais`, `mapa`, `upar`, `chefesXP` e `pocoes`, fora de encontro/chefe; se algum modulo ainda travar com mensagem de pausa, suba o minimo de `rnd(1500, 9000)` para 4000.

## Protocolo pos-desban

- Nao bote no primeiro dia. Joga 2 ou 3 dias na mao, em horario comercial, com pausas reais.
- Depois, sessoes de 40 a 90 minutos. Nunca 24h.
- Deixe 7 a 8 horas por noite sem nada ligado.
- So Upar nas duas primeiras semanas.
- Nao fique trocando de servidor.
