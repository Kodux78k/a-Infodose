# iFSw Δ72 · Kard B Final Claro OK · Modular

Abra `Ifsw72kardB.html` pelo servidor local do SPCK, com a pasta `kard-b/` ao lado.
Para substituir sua versão em uso sem mudar a lista de abas, mantenha o endereço
anterior (mesmo nome do HTML, pasta, porta e navegador). Faça backup antes de trocar.

- `kard-b/css/`: folhas de estilo na ordem original, incluindo `kard-main-layer.css`.
- `kard-b/js/`: scripts clássicos na ordem original; não adicionar async/defer.
- `kard-b/payloads/`: dados inertes do HTML e seus carregadores.
- `monolito/`: o mesmo Final Claro OK com o CSS do Kard já aplicado.
- `kard-b/manifesto.json`: ordem e hashes dos blocos.

O CSS sobe o palco do card normal para 8000, sem fazer a área vazia captar toques.
Orb, HUD/Snap e sessão maximizada conservam as camadas originais.
A ponte de áudio veio do seu Final Claro OK; nenhum script de voz foi trocado.

Se seu projeto já usa `config.js` e `vendor/supabase.js`, mantenha esses arquivos
ao lado do HTML. Este ZIP não publica nada nem configura Supabase.

## Diagnóstico do Click-to-Speech

No Chromium, com a voz simulada, o clique acionou a leitura na página,
num iframe de mesma origem e num HTML importado. O z-index 8000 por si só
não reproduziu o silêncio.

O comportamento que consegui reproduzir: na versão Badge Áudio anterior,
desligar o TTS dentro do HTML importado também desligava o TTS global.
Isso veio da ponte de sincronização: o iframe enviava IFSW_AUDIO_REQUEST,
e o app aplicava a mudança na configuração global. Com o global em OFF,
outros toques ficam mudos. O Final Claro OK mantém a ponte original:
no mesmo teste, desligar o TTS no documento não desligou o global.

Isso confirma um caminho que causava o silêncio no build anterior. Sem o
estado do aparelho no momento da falha, não confirma que foi exatamente
esse o caminho no iPhone.
