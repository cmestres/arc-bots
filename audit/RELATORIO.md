# ARC MMO - demonstração de fragilidade do CAPTCHA visual

**Caso:** ARC-CAPTCHA-001
**Data da observação:** 16/12/2026
**Escopo:** demonstração técnica de anti-automação. Implementação de correção fora do escopo.

## Resultado observado

Um desafio visual de quatro dígitos foi lido por um assistente com visão e aceito na primeira tentativa de envio. A interface liberou a entrada na arena do Krumdar.

| Medida | Resultado |
|---|---|
| Desafios observados | 1 |
| Respostas enviadas | 1 |
| Respostas aceitas pela interface | 1 |
| Candidato lido na imagem | 6213 |
| Indicador após o envio | Boss · Krumdar |
| Tempo de resolução | Não medido |
| Farm contínuo / recompensas | Não medidos |

**Conclusão sustentada:** o desafio observado não exigiu interpretação humana dos números para liberar o fluxo. O resultado demonstra a fragilidade dessa amostra como barreira visual contra automação.

**Conclusão ainda não sustentada:** taxa geral de 100%, farm ilimitado, sessão autônoma de uma hora ou vulnerabilidade na validação do servidor.

## Sequência da demonstração

1. O operador realizou login na conta disponibilizada para o teste.
2. O assistente abriu a lista de chefes e solicitou entrada no Krumdar pelos controles do jogo.
3. A interface apresentou “Confirm it's you” e “Type the numbers in the image”.
4. Após autorização do operador, o assistente leu **6213** diretamente da imagem e enviou uma resposta.
5. O desafio desapareceu e o minimapa passou a identificar **Boss · Krumdar**.

O login e a autorização operacional tiveram participação humana. A interpretação dos dígitos foi feita pelo assistente. Não foi realizada vitória prolongada sobre chefes nem mensuração de ganhos.

## Relação com o bot do Git

A base analisada foi o repositório `cmestres/arc-bots`, commit `3714e13aecbf5119e97f41fde99b764529fae42b`. O Bot de Chefes automatiza a seleção de favoritos, entrada, combate e poções.

No teste observado, o userscript não foi executado: seu fluxo de entrada foi reproduzido pela automação de interface do assistente. A PoC entregue adiciona ao bot um observador e um serviço OCR local para testar a continuidade automática em um novo ensaio.

O Bot de Chefes recebeu ajustes de compatibilidade PT/EN e abertura pelo ID atual do botão. O observador usa os controles do próprio bot para pausar e retomar a execução, sem duplicar a lógica de combate.

## PoC entregue

Fluxo automático preparado:

**Bot de Chefes -> CAPTCHA visível -> captura local -> dois modelos OCR -> uma resposta -> observação da entrada -> retomada do bot.**

- O OCR roda em `127.0.0.1`, com token local. A imagem não é enviada a um provedor externo.
- As leituras são sanitizadas para `0–9`; uma única candidata válida de quatro ou mais dígitos pode ser enviada, mesmo sem concordância dos dois modelos.
- Candidatas válidas divergentes causam abstenção; sanitização não é garantia de resposta correta.
- O ensaio tem duração máxima de **60 minutos**, teto de **12 entradas** e uma resposta por imagem de desafio.
- Há até 3 tentativas de CAPTCHA por chefe. Uma nova imagem após resposta recusada permite outra leitura. Esgotado o teto, o Observador fecha o desafio, ignora aquele chefe pelo restante do ensaio e deixa o bot aguardar outro favorito. Não repete uma resposta na mesma imagem.
- Na configuração atual (Bot 2.8.4 / Observador 0.2.6), compras e vendas ficam desligadas; ovos, Caçada e avisos no tópico ntfy registrado ficam ativos. A configuração antiga dos ensaios iniciais desligava também essas três funções.
- Falhas são acumuladas sem download intermediário. Ao encerrar ou atingir um limite, o relatório final JSON compila leituras, respostas, entradas observadas, desistências e erros por motivo, além dos eventos completos. O operador pode exportar as imagens e seus hashes separadamente.

Esses arquivos são instrumentos para uma nova reprodução. Seu funcionamento combinado em produção precisa ser validado; os testes locais não substituem esse ensaio.

## Evidências e rastreabilidade

`evidencia-observada.json` é uma transcrição estruturada do caso desta conversa. Não é um log do servidor. A captura visual original foi exibida na conversa e não está incluída como arquivo neste pacote.

O observador exporta evidências de novos ensaios com horário, estado, hash SHA-256 das imagens e eventos de tentativa/resultado. O token do serviço local não é incluído na exportação.

O teste sintético do OCR é identificado como sintético e deve ser mantido separado da evidência do jogo.

## Como demonstrar ao cliente

1. Seguir `audit/README.md` e iniciar um novo ensaio com os dois scripts e o OCR local.
2. Gravar a tela desde a configuração até a entrada após o CAPTCHA. Não expor senha, token local ou conversas de jogadores.
3. Exibir o modo automático, o contador de entradas e o limite de duração.
4. Ao final, exportar o JSON e as imagens. Relatar a quantidade exata de desafios, candidatos aceitos, falhas e interrupções.
5. Se houver continuidade automática no período, descrever a duração efetivamente observada. Não extrapolar para disponibilidade ou acurácia universais.

## Próxima contratação

Uma avaliação de correção pode revisar validação no servidor, vínculo entre desafio e ação/conta/sessão, expiração, uso único, limites por identidade e regras de combate/recompensa. Essa implementação não faz parte desta entrega.

Referências:

- [OWASP - Bot Management and Anti-Automation](https://cheatsheetseries.owasp.org/cheatsheets/Bot_Management_and_Anti-Automation_Cheat_Sheet.html)
- [OWASP - Authentication / CAPTCHA](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html#captcha)
- [DdddOcr - documentação do projeto](https://github.com/sml2h3/ddddocr)

## Validação adicional da integração com OCR local

Após a observação inicial, os dois userscripts foram instalados no Chrome e o serviço ddddocr foi executado localmente. Uma falha de captura foi corrigida copiando imagens já carregadas para PNG. Uma abstenção posterior foi reproduzida em uma imagem RGBA com fundo transparente. Ativar png_fix=True nos dois modelos fez ambos concordarem naquela amostra; a chamada local medida devolveu candidato em 43 ms, sem envio ao jogo nesse diagnóstico.

Na nova rodada automática, o painel registrou uma tentativa de entrada e uma liberação após CAPTCHA. A interface mostrou Chefe · Thalzor e, depois, o sorteio do chefe com o bot ligado. O operador também confirmou o funcionamento. O assistente não viu o desafio dessa rodada antes de sua resolução; o registro completo dessa entrada ainda não foi recolhido para este pacote.

Esta é uma validação inicial do fluxo combinado, baseada na interface observada. Não mede acurácia geral, uma hora de farm, ganhos ou a validação interna do servidor. O PDF mantém a observação inicial com visão; este adendo documenta a rodada posterior com OCR local.
