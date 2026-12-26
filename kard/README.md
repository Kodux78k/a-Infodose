# Kard · Splash Δ7

Cópia da versão Splash Alça Dupla aprovada, sem alteração de geometria, motores ou conteúdo. O root splash.html continua sendo a mesma versão aprovada; kard/ é uma entrada alternativa.

- monolith.html: CSS/JS inline, com os caminhos relativos ajustados para a pasta kard/.
- index.html: modular, um CSS em css/bundle.css e um JavaScript em js/bundle.js. Os seis scripts clássicos mantêm ordem e momento de inicialização (parser-blocking ao fim do body). A diretiva strict do segundo script preserva seu escopo numa IIFE. Nenhum JSON foi convertido em código; não havia payload JSON separado nesta base.
- O ícone e a navegação portal continuam apontando à raiz do repositório (../icon-192.png e ../index.html). URLs relativas do fundo customizado usam a raiz como antes; absolutos, data e vetores permanecem conforme a lógica original. Vendor Tone externo original conserva o mesmo caminho. Estado local do Fusion Core é compartilhado por origem, usa as mesmas chaves.
- Nenhum runtime independente foi acrescentado. Não publicar com alteração do root salvo se expressamente aprovado.

Origem: splash-dual-handle-d7/splash-dual-handle-D7.html (versão aprovada). Teste Chromium 390 com rede externa bloqueada, áudio simulado; geometria, alça, dots, caminhos relativos e portal testados. Safari físico e áudio real não testados.
