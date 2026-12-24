# Δ7 — KOBLLUX Media Sync · TTS/SFX
Base: iFSW-K-z2 Trusted D7 (main, commit 9fa574bebcfe97d806404f7ebdac56153ced0455). Cópia experimental, nenhum commit/push efetuado. Originais intactos.

## 0x03 — Detectar
- Z1 e Z2 têm os mesmos módulos de controle TTS, SFX, KOBBus, guard e tema na base auditada (SHA-256 em comparacao.json).
- `DualTTS.set` / `DualSFX.set` gravavam localStorage e disparavam CustomEvent na própria janela. O evento não atravessa iframes. Compartilhar uma chave não atualiza a interface nem variáveis internas do outro JavaScript.
- KOBBus do host envia KOB_TTS_STATE para baixo, mas a Mônada não consome esse estado; canal KOB_SET_TTS não registra frames same-origin no mapa de peers. Não existe ponte equivalente de SFX.
- TTS Owner = document evita dupla leitura; não significa prioridade de preferência. Tema tem sincronizador independente.
- SFX podia continuar após await de inicialização de Tone, mesmo com toggle OFF; a transição possuía grafo separado. A Mônada atualizava card dots somente por eventos locais.

## 0x06 — Integrar
- `72b-media-sync.js` mantém DualTTS/DualSFX do iFSW como fonte única em tempo de execução, usando as preferências persistentes existentes.
- Mônada cooperativa: inicialização herda o pai, solicita alterações e recebe snapshot sem reemitir comando. Recepção silenciosa (sem bubble extra), atualização dos ícones e aria-pressed. Mônada avulsa mantém defaults e persistência antigos.
- Ponte direta nativa same-origin: somente iframe.win-frame conectado, URL real com origem e pathname de apps/universo/monada.html resolvido por document.baseURI; srcdoc, origem opaca ou externa e janelas desconhecidas rejeitados. Não é nova fronteira de segurança para scripts que já têm acesso same-origin. Sem alteração de sandbox, Vault, Beauty, mountTab ou restauração.
- O TTS continua usando suas APIs nativas de cancelamento e preserva owner. SFX: mute no grafo existente + release das vozes, verificação de estado/época após await, proteção contra inicialização duplicada. Saída de transições separada. Nenhum som novo foi adicionado. Soneto do host permanece independente como antes; a Mônada preserva seu stop() original. Não controla áudio de sites externos, mídia genérica ou apps importados sem integração.

## 0x09 — Expandir / testar
- Seis entradas modulares (incluindo aliases), oito arquivos monolíticos (3 famílias + Trusted + cópias de raiz) e apps/universo/monada.html corrigidos. O 78NP Session Glass separado não foi modificado.
- 30 verificações Node --check passaram (scripts alterados); teste VM reproduz divergência nas bases originais Z1/Z2 e aprova nove variantes de execução (módulos + oito monólitos). O teste usa os trechos reais dos motores em ambientes simulados: setters, snapshots, dots, cancelamento, mute assíncrono, múltiplos frames e rejeição. Não simula áudio audível nem todo DOM/render Safari.
- Chromium local não iniciou: wrapper existe mas o executável ausente. Nenhuma validação real de interação/áudio em navegador foi concluída nesta sessão. Reproduzir o teste: `node auditoria/media-sync-d7/test-media.cjs .` na raiz do pack. Para versões antigas, acrescente os caminhos Z1 e Z2 originais.
- Sirva a pasta como HTTP(S); não use file:// (origem opaca, bridge desativada por segurança). Ex.: `python3 -m http.server 8080`, abra http://localhost:8080/index-monada-trusted.html. Abra Mônada via Universo.
- 1. Toque TTS no iFSw, confira ambos os dots OFF e cancelamento de leitura; toque no card da Mônada e confira os dois ON. 2. Repita com SFX nos dois sentidos, inclusive ao mudar o tema/arquétipo; OFF não deve emitir efeito. 3. Feche/reabra a Mônada e recarregue a página; estado deve persistir. 4. Teste MD Beauty, Soneto, Tabelista, Vault e trusted HTML como regressão manual; não foram modificados pelo patch. 5. Repita no Safari iPhone e nas versões monolíticas, conectadas à pasta apps.
- Não apagar auditoria anterior: os hashes em auditoria/SHA256SUMS.txt são do pack-base anterior. Os hashes atualizados estão neste diretório.

## 0x07 — Selar
- media-sync.patch: diff da base Z2; alterações mínimas no próprio código, não substituição de motores.
- arquivos-alterados.json: hashes antes/depois.
- SHA256SUMS.txt: manifesto SHA-256 de toda a cópia atual (exceto o próprio manifesto).
- TEST-VM.txt e syntax.json: evidência efetivamente executada.
