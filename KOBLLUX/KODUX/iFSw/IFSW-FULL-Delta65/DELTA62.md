# iFSw FULL Δ62 — Soneto & Adaptive Fleet

Base: FULL Δ61. Três índices monolíticos: Contextual (`index.html`), Classic (`index-d50.html`) e Symbol (`index-symbol.html`). Extraia o ZIP no mesmo domínio, preservando a origem e os parâmetros de workspace usados anteriormente. Não há migração de namespace ou exclusão de cofre nesta versão.

## 03 · Soneto
O dispatcher antigo executava SFX e voz, sem chamar um sintetizador musical. O novo `soneto62.js` reaproveita as escalas, o perfil lexical e a conversão letras → eventos do `sonoro-js` v84 de `Ifsw_kob_Unified-v5(1).html`. A síntese utiliza Web Audio independente, com melodia, graves, acordes leves e delay. Não depende da interface de fusão, de arquivos MP3 ou do Tone.Transport global. É uma adaptação leve, não o arranjo v84 completo (sem todas as camadas e crossfades por arquétipo). A trilha segue o relógio musical próprio e é encerrada junto com a fila de voz; não é sincronização fonema a fonema. Não foi fornecida uma trilha de áudio gravada para cada documento.

O Soneto no canto do Markdown e no header chama o mesmo dispatcher. A origem da leitura é a aba/documento: a troca de aba dentro da sessão não a interrompe; fechar a origem, parar TTS ou suspender a sessão encerra o Soneto. O navegador pode exigir gesto para autorizar áudio. Copiar tudo volta aos mini-dots do Beauty, com SVG e fallback de clipboard no host. O botão X nativo fecha a aba ativa se há várias; com uma única aba, fecha a sessão.

## 06 · Idle adaptativo
Soft/Deep: nível 1 = 3,6/7,8 s; nível 2 = 10,8/23,4 s; nível 3 = 18/39 s. Retornar intencionalmente ao componente em até 39 s (após alternar componente ou sair do idle) eleva o nível, limitado a 3. A ausência de interações relevantes por 78 s reduz um nível, até retornar ao nível 1. Movimento/scroll local pode despertar sem elevar a relevância. Memória local limitada a 100 registros por namespace; componentes removidos saem da fila em memória. Único intervalo de verificação (300 ms); nenhuma alteração no ciclo de suspensão das sessões, na fila de vídeos ou no player externo.

## 09 · Fleet
Summary mantém mini-abas; cards expandidos têm abas clicáveis independentes do botão do título. Título ou superfície do card abre o organizador da sessão. Botão de duas pílulas alterna entre cards e pílulas compactas. A seleção restaura a sessão, fecha o organizador quando necessário, rola até ela e destaca a borda; se estiver maximizada, informa tela cheia. Preferência de exibição armazenada por variante/workspace.

## 07 · Validação
Chromium headless a 320 px: três monolíticos iniciaram sem erros; X visível (30 px), fechamento de 2 para 1 aba preservando a sessão; cards e mini-abas; alternância para modo pílulas; destaque; promoções de idle 1→2→3; Soneto com AudioContext em execução e narração simulada, parando com o TTS; presença do botão copiar no HTML Beauty gerado. Não houve escuta humana do áudio, teste no Safari, validação de autoplay no iPhone, persistência real após recarga ou testes de todos os apps externos. Armazenamento simulado e rede externa bloqueada no teste.

Patches de referência em assets: layout62.css, idle62.js, fleet62.js, soneto62.js, symbol62.js, frame-bridge62-*.js, tts62-*.js, book-actions62-*.js, window-controls62-*.js. Já estão inline nos índices; não os carregue novamente. O README anterior permanece como histórico.
