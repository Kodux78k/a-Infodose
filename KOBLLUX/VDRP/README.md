# Δ37 — base Δ35 · Living Header & Pulso

03 · Base original Δ35: cards, snapshots, layout, tema e edições mantidos. Sem splash ou Glass Mirror. Δ38 Almas Liber não integra esta entrega.

06 · Header: sticky com ocultação ao descer e retorno ao subir, tanto na Home quanto no iframe integrado; alça de recuperação. Fullscreen virtual ocupa o viewport e recolhe o header; toque na alça para recuperar. Não depende da Fullscreen API. Compacto/imersivo controla os cards do app por meio de postMessage; na calculadora simples ajusta espaçamento. Avatar DI usa o PNG original dentro de cápsula 3D translúcida.

09 · Pulso: botão de primeira prévia 7,8 s sem chave e sem nome obrigatório, uma vez por identidade/edição no navegador. Código feeling = 7,8 s; 78 = 78 s; 39 = 3,9 min = 234 s. Os códigos podem ser repetidos no laboratório e na prévia pública; um pulso ativo não reinicia. Começa no carregamento da sessão, continua fora do viewer e expira por relógio absoluto. Não acumula saldo. Linha do tempo no topo continua visível com header recolhido. Chaves completas 3697 e 783697 (Pro laboratório) preservadas. O nome é necessário na ativação por código. A prévia Pro pública continua sendo Design Edition.

PDF/Imprimir e PDF direto desabilitados em prévia; sandbox sem allow-downloads e window.print neutralizado. Copiar e checklist permanecem. Acesso completo restaura PDF. Bloqueio demonstrativo de frontend, contornável ao acessar HTML diretamente; não é DRM nem autenticação. O relógio do dispositivo pode ser alterado. Não há pagamento ou token real.

## Mídia
Campo opcional `sessionMedia` no catalog.json: `{ "type": "audio", "url": "assets/arquivo.mp3", "loop": false }` (ou video com MP4). Sem URL, nenhum player aparece. Reprodução manual; ao sair ou expirar a mídia é encerrada. Nenhuma trilha externa inventada. Execute `python sync_catalog.py` após alterar catálogo. Apps de outras origens precisam de bridge própria e regras de origem; este pack integra os três HTMLs locais.

## Publicação
Extraia todo o ZIP. index.html e index-alternativo.html são monólitos idênticos; index-modular.html usa assets/portal.css e portal.js. Preserva manifest; sem Service Worker. O pacote público não contém pro.html nem seu snapshot. O laboratório contém ambos. As imagens ainda são snapshots, não iframes vivos nos cards.

07 · Registro Vivo: SHA256.txt lista integridade. Testes e limitações descritos abaixo.

### Verificação
Chromium: duas edições, 320/393/820/1200 px nos dois modos; três cards; header Home e iframe (scroll real dentro de srcdoc), alça, fullscreen virtual, densidade interna, prévia inicial, códigos 39/78/feeling, retomada, expiração simulada e natural de 7,8 s, PDF desabilitado na prévia e reabilitado no acesso completo. Sem erros JS capturados. Navegação HTTPS bloqueada por política do ambiente; testes usaram iframe srcdoc, armazenamento em memória e adaptação de origem exclusivamente no harness. Não validado no Safari, hospedagem real, reprodução de mídia ou persistência entre recargas.
