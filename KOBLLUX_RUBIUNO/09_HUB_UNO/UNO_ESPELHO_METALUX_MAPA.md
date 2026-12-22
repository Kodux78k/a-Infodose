# UNO · ESPELHO METALUX — Mapa de integração

## Objetivo

Unificar a entrada e a saída conversacional do Hub em um único canal UNO. A Home, o Chat principal, o campo AION e o reconhecimento de voz encaminham mensagens ao mesmo orquestrador. As respostas e os estados do ciclo são publicados no `#chatFeed` (e no `#home-feed`, quando presente).

## Fluxo de execução

```text
HOME #homeInput ───────┐
CHAT #chatInputTA ─────┼──> KBLX UNO GATE
AION #aionChatInput ───┤        │
VOZ / transcrição ─────┘        ▼
                         0x03 DETECTAR
                         texto / imagem / arquivo / intenção
                                │
                                ▼
                         0x06 INTEGRAR
                         histórico + LocalStorage + Databook
                         + contexto de sessão
                                │
                   ┌────────────┴─────────────┐
                   ▼                          ▼
             UNO LOCAL                    MOTORES EXTERNOS
             Ollama /api/chat              rotas do Brain
                   │                     serial ou paralelo
                   └────────────┬─────────────┘
                                ▼
                         0x09 META LUX
                         correlação e síntese
                                │
                                ▼
                         0x07 SELAR
                         metadados + SHA-256
                         + atualização da memória
                                │
                                ▼
                     #chatFeed / #home-feed
                                │
                                └──> novo ciclo
```

## Arquivos alterados ou adicionados

| Arquivo | Alteração |
|---|---|
| `index.html` | Remove o painel flutuante UNO antigo e carrega o novo orquestrador no final da página. A estrutura do Chat e da Home é preservada. |
| `kblx_uno_metalux.js` | Novo núcleo conversacional: recebe mensagens da Home, Chat, AION e voz; consulta o motor local; correlaciona Databook e LocalStorage; distribui para motores externos; registra metadados e exibe a resposta no feed central. |
| `kblx_espelho_pack.js` | Mantém a camada híbrida; adiciona escolha de execução externa em série ou em paralelo e controles no Brain para habilitar Ollama, endpoint, modelo local, visão local e motores externos. |
| `UNO_ESPELHO_METALUX_MAPA.md` | Este documento de arquitetura, instalação, configuração e limitações. |

Os demais arquivos e diretórios do pacote original foram preservados.

## O que é compartilhado

- `#homeInput` e `#chatInputTA` usam o mesmo `KBLX_METALUX.submit()`.
- `#aionChatInput` também é encaminhado ao mesmo método; as mensagens AION passam a aparecer no feed UNO.
- A função global `handleUserMessage()` é redirecionada ao orquestrador, cobrindo os fluxos existentes que chamam essa função, inclusive a transcrição de voz do navegador.
- O seletor de anexos do Chat/Home e o seletor de imagens já existente no Hub alimentam a mesma fila compartilhada.
- `feedPush()` continua sendo o ponto de persistência e renderização do histórico `uno:chat:v1`.

## Memória e correlação local

1. O histórico conversacional é lido e gravado na chave `uno:chat:v1`.
2. O ciclo é contado em `kblx:uno:cycle:v1`.
3. O módulo consulta `databook/manifest.json` e até três livros com correspondência lexical por tokens; não usa embeddings vetoriais neste módulo.
4. O contexto auxiliar `dual.openrouter.training`, quando existente, é usado como referência textual. Isso é recuperação de contexto (RAG simples), não treinamento nem alteração dos pesos do modelo.
5. Os metadados dos últimos 100 ciclos ficam em `kblx:uno:metadata:v1`; o último contexto fica em `kblx:uno:context`.
6. O SHA-256 é calculado sobre a estrutura serializada dos metadados do ciclo. Se Web Crypto não estiver disponível, o registro é marcado como `sem-hash` — o sistema não inventa um selo.

A expressão aritmética permanece `3×6×9×7 = 1134`. O símbolo de infinito representa continuidade, não substitui o resultado numérico.

## Motores externos: série e paralelo

No painel Brain, em **CAMADA HÍBRIDA**, escolha:

- **Em série · consulta todas**: chama cada rota externa configurada uma após a outra; ao final, tenta uma síntese MetaLux usando o último motor que respondeu.
- **Paralelo · consulta todas**: chama as rotas configuradas ao mesmo tempo; ao final, tenta a síntese MetaLux.

As rotas são configuradas no mesmo painel híbrido. Para consultar modelos realmente diferentes, configure modelos distintos nas rotas e use uma chave/provedor compatível com esses modelos. Se apenas uma rota distinta estiver configurada, apenas um motor será consultado.

Se a síntese falhar, o sistema devolve o conjunto de respostas recebido, sem declarar um consenso que não foi produzido.

## Tipos de entrada nesta versão

- Texto: Home, Chat e campo AION.
- Imagens: PNG, JPEG, WEBP e GIF, até 5 MB por arquivo. São encaminhadas aos motores externos que aceitem visão. O UNO local só recebe os dados da imagem quando `localVision` estiver explicitamente habilitado e o modelo Ollama escolhido suportar visão.
- Arquivos de texto/código: TXT, MD, JSON, CSV, HTML, JS, CSS, Python, YAML, XML e LOG; leitura limitada a 22.000 caracteres por arquivo.
- Voz: usa o reconhecimento de fala já existente no navegador; a transcrição entra no mesmo orquestrador.

Limites desta entrega: anexos de áudio são identificados, mas não transcritos automaticamente; PDF e DOCX não têm extrator nesta versão; vídeo não está implementado como entrada multimodal. O limite por mensagem é de até oito anexos.

## Instalação e primeira execução

1. Extraia o ZIP mantendo a pasta `09_HUB_UNO` e toda a sua estrutura.
2. Entre nessa pasta em um terminal.
3. Inicie um servidor HTTP local, por exemplo:

   ```bash
   python3 -m http.server 3697
   ```

4. Abra `http://localhost:3697` no mesmo computador onde o Hub está servido.
5. Confirme que o Ollama está ativo e que o modelo local configurado existe (`uno` é o padrão inicial desta integração).
6. No Brain, configure a chave externa, os modelos/rotas e a seção **UNO LOCAL · ESPELHO** (endpoint `http://localhost:11434`, modelo `uno` por padrão).
7. Escolha **Em série** ou **Paralelo** em CAMADA HÍBRIDA.
8. Faça um primeiro teste no `#homeInput` e outro no `#chatInputTA`. Ambos devem abrir/usar o mesmo `#chatFeed`.

### Atenção à conexão local

O navegador acessa o Hub na porta `3697` e o Ollama na porta `11434`. Como são origens/portas diferentes, a política CORS do Ollama pode bloquear a chamada. Se isso ocorrer, permita na configuração do serviço Ollama a origem usada pelo navegador (por exemplo, `http://localhost:3697` e/ou `http://127.0.0.1:3697`) e reinicie o serviço. A configuração exata depende de como o Ollama foi instalado no sistema.

Não abra o `index.html` diretamente como `file://`; use um servidor HTTP local para que os arquivos do Databook sejam carregados corretamente.

## Configuração avançada do UNO local

O módulo expõe `window.KBLX_METALUX` no navegador. Exemplos para o console de desenvolvedor:

```javascript
// Ver configuração atual
KBLX_METALUX.config();

// Alterar endpoint, nome do modelo e opções locais
KBLX_METALUX.configure({
  localBase: 'http://localhost:11434',
  localModel: 'uno',
  localEnabled: true,
  localVision: false,
  externalEnabled: true,
  speak: false
});

// Consultar ciclo e últimos metadados
KBLX_METALUX.cycle();
KBLX_METALUX.metadata();
```

Use `localVision: true` somente depois de selecionar/instalar no Ollama um modelo que aceite imagens. O modelo `uno` é apenas o padrão do pacote; a capacidade visual depende do modelo instalado.

## Verificações feitas nesta entrega

- Integridade do ZIP original conferida antes da edição.
- Sintaxe JavaScript validada com `node --check` para os dois arquivos JavaScript alterados e o novo módulo.
- HTML verificado quanto aos principais IDs e à remoção do painel flutuante UNO antigo.
- ZIP final será validado novamente após a compactação.

Não foi possível testar uma inferência real contra o Ollama do computador do usuário nem validar credenciais externas nesta sessão. A chamada efetiva depende de o serviço local estar ativo, da configuração CORS e das credenciais/modelos disponíveis no Brain.
