# Modelos de Dungeon compartilhados

Cada arquivo `.json` desta pasta é um modelo `arc-dg-modelo-v1` e entra embutido no `ARC-Bot-Completo.user.js` ao rodar `python3 unificado/build.py`. Todos que atualizarem o script passam a ver a Dungeon como **rota gravada** no seletor do modo Dungeon.

Para compartilhar um mapeamento:

1. No jogo, use **Modo → Aprendizado de Dungeon**, faça uma Dungeon completa manualmente e clique em **Salvar como modelo da Dungeon**.
2. Volte ao bot e use **Modo → Dungeon → Exportar modelo**.
3. Coloque o arquivo aqui com o nome da Dungeon (ex.: `tumba.json`), rode o build e publique com uma entrada no CHANGELOG.

Um modelo local, gravado ou importado, tem prioridade sobre o embutido da mesma Dungeon. **Apagar e remapear** remove só a cópia local.
