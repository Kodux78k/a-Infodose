# Rhythm ∆³ · selo ∆7 · Portal 07 / Dual Tub 015

## UNO · Árvore e rastro

```text
Fusion Forge → index.html / L7_0x07_ap_B_D3.js / 0x00_iniciar_B_D8.css
Dual-SSK → index_SND_fusi_v6mini.html / infodose-iai-orb-v40 e v49
Dual Fusion V7 → HTML colado (referência, não é ZIP)
Hypervision Matriz → matriz-ui.js / ponte.py (contrato local)
Portal 014 → Portal 015 / index.html + kblx-tub.015.css + kblx-tub.015.mjs
```

| Fonte conferida | Bytes | SHA-256 |
|---|---:|---|
| Forge, ZIP reenviado (cópia anterior idêntica) | 166263 | `a0ae96bb4288d1c31df1517bb2dbe04bf11b01b3f54cbb6a24ca6c0e3539247b` |
| Dual-SSK, ZIP | 583097 | `015c8dee157c73660e2fe41801662afcf68f3bfb765b2da3ef50c43f444a077e` |
| Hypervision D7 Matriz 008, ZIP | 407261 | `d3f68e1d920b3c8d09e45ce51116f4568d3006150a6ecf6993731296cd099407` |
| Dual Fusion V7, texto HTML | 113727 | `6a3e9a5a333ddf00f0a6e56bcacc0f8a84585a998ff2f4dd12d9734798460c00` |

KXK RSSMB Dual: não identifiquei arquivo com nome/assinatura suficiente no lote localizado. Não atribuo a ele código de outro ZIP. Três ZIPs únicos abertos, uma duplicata do Forge conferida por hash e um HTML complementar.

## DUO · Componente, teste e conectores

- **Quebra comprovada / visual:** a 014 carregava miniatura só no visor e deixava o trilho com rótulos. Forge L7, linhas 269–303, monta uma capa 16:9 por vídeo com largura de 82vw e encaixe horizontal. A 015 restaura as capas, o toque para Play e o fundo cromático dos tokens do Orbe quando a miniatura falha.
- **Quebra comprovada / recolher:** a 013 retirava o iframe ao mudar de card. A 014 corrigiu o áudio, mas seu modo recolhido ainda tinha quadro alto. A 015 segue a caixa de 260×60 encontrada em Forge CSS, linhas 108–115, e em Dual-SSK v6mini, linhas 127–134. Mesmo iframe, controles Expandir e Parar.
- **Fronteira comprovada / ponte local:** Hypervision `matriz-ui.js`, linhas 4 e 15–18, só permite HTTP em `127.0.0.1` e chama `/api/matriz/`. É um conector de outra aplicação, incompatível com o Portal HTTPS sem backend próprio. Não foi instalado no Portal; não é a causa do corte do áudio.
- **Dependências de origem, não regressões diagnosticadas:** Forge e Dual-SSK usam CDN de CSS/scripts e guardam cache/perfis no armazenamento local. Não copiei CDN, inicialização automática, chaves de cache nem rotinas de fetch de catálogo. CSS mestre, Supabase Auth, biblioteca protegida e política de conteúdo permanecem iguais à 014; os únicos hosts de mídia já eram YouTube e sua CDN de miniaturas. Sem adaptador.
- **Execução:** rodei o Dual Mod original, com o index 015 e rede externa bloqueada, no Chromium. Ele gerou quatro saídas. O reset global dele não foi aplicado; registrar árvore e hashes não equivale a substituir o código fonte. Evidência em `MOTOR-DELTA7-TUB-015.json`.
- **Testes 320/390/1280 px:** miniaturas simuladas aparecem; swipe real enviado pelo navegador em 320/390 move só o carrossel, não muda o painel; pílula 260×60; áudio local avança no mesmo iframe ao recolher e abrir Books; expandir, parar e logout passaram. O YouTube ao vivo e a sessão real não foram testados.

## TRINITY · Retroalimentação
A próxima volta reabre o rastro a partir deste recibo: conferir vídeo real com autorização de sessão e localizar a origem exata KXK RSSMB Dual, sem converter a lacuna em equivalência. Preservar 014 e o recibo anterior. O patch não contém dados de usuário.
