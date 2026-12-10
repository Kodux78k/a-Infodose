# Rhythm Δ³ · Δ7 · Dual Tub 014

## UNO · Árvore e origem
```text
Fusion Forge v5 (ZIP reenviado)
├── index.html → #global-player → #player-frame-wrap
├── CSS original → .minimized
└── L7_0x07_ap_B_D3.js → Player.play / Player.minimize / Player.stop
Portal 07
├── 013 → versão de referência / preservada
└── 014 → index.html + kblx-tub.014.css + kblx-tub.014.mjs
```
ZIP SHA-256: `a0ae96bb4288d1c31df1517bb2dbe04bf11b01b3f54cbb6a24ca6c0e3539247b`.
Motor original Dual Mod v3 SHA-256: `b798d9ef2e97c6d4c03589984c8999af61884a594870414ed61dfb2b9bf05c19`.
Recibo anterior: `RECIBO-DELTA7-TUB-013.md`.

## DUO · Componente e execução
- Rodou `processHTML` pelo botão do motor original no Chromium, com o index do ZIP. Seis saídas registradas em `MOTOR-DELTA7-TUB-014.json`. O gancho de teste capturou as saídas sem abrir a prévia do HTML original nem permitir conexões externas. Não houve adaptador no pipeline.
- O componente mantém a arquitetura do Forge: player fora das abas, recolher sem desmontar, parar desmonta. CSS do Orbe preservado; reset global gerado pelo motor não aplicado. A moldura permanece visível, no visor ou no miniplayer.
- 320, 390 e 1280 px: faixa WAV de teste avançou no **mesmo iframe**, após recolher e mudar para Books. Voltar ao visor manteve o iframe. Parar e sair da conta desmontaram o player. Login simulado.
- Não testado: vídeo real do YouTube, comportamento ao trocar de aba do navegador, bloquear a tela ou fechar o site.

## TRINITY · Retroalimentação
Próxima semente: ensaiar um vídeo real incorporável, com sessão real, comparando o timestamp antes e depois de recolher e retornar. Registrar novo recibo sem sobrescrever este. Ver `SHA256SUMS-TUB-014.txt` para os hashes do patch.
