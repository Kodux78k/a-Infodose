# iFSw FULL Δ65 · Soneto Original

Base: FULL Δ64 (Contextual, Classic Δ50 e Symbol Edition). Os três index são monolíticos; o bundle Tone está embutido e não precisa de CDN. Descompacte o ZIP inteiro para preservar os apps locais. O armazenamento, Fleet, Gallery, Symbol Bar, idle e identidade continuam com as chaves da Δ64.

## Origem e integração

Fonte: `KOB-HARD-Fusion-Headers-Delta7.3(1).html` (SHA-256: 8cdd707b0626e843d3a3e164f8445ae4990cdece50ba2707e2f09fe9aa88eda8).

- `sonoro-js`: núcleo musical v84 e perfil lexical v80, extraídos da fonte, incluindo escalas, timbres, parser letra→nota, eventos de frase, acordes por grau, condução de vozes, pedal, acordes-pivô, camadas, contracanto e crossfade de dois compassos.
- `kob-tone-inline`: Tone.js 14.8.49 original, mantido byte a byte, inclusive o aviso de licença do bundle fornecido. O JS de integração é legível, não minificado. A fonte não incluiu o arquivo de licença separado mencionado pelo cabeçalho do bundle.
- `assets/sonoro-kobhard.original.js`: cópia de referência do script original, não executada.
- `assets/soneto65.js`: núcleo musical portado e adaptador iFSw. Carrega Tone sob demanda. `assets/sonoro65.css`: estilo local do painel Soneto.
- O adaptador mantém o contrato `Delta62Soneto` para botões antigos e expõe `Delta65Soneto` e os métodos compatíveis de `KOBSonoro`. `KOBActive.title/text` lê a aba selecionada; o caminho assíncrono de reprodução também consulta Vault.
- Documento ativo MD/TXT: usa a URL renderizada da aba, depois a fonte do frame atual ou texto original/Vault. Não exige fusão. Ao trocar de documento e tocar o Soneto, cancela a trilha anterior e inicia a nova; tocar no mesmo novamente para. O Stop explícito encerra também o TTS.
- Música usa Tone.Part e o relógio de Tone, sem cancelar globalmente todos os eventos do Transport. A inicialização ajusta o BPM do Transport do host. Os SFX existentes são preservados e o toggle SFX não interrompe a partitura. A leitura e a partitura podem terminar em tempos diferentes. Não há sincronização fonema a fonema.
- No Cockpit Solar: painel recolhível Soneto com perfil, BPM, reverb, escala, timbre, forma de onda e botão Tocar documento ativo. Ajuste de escala/timbre na próxima execução; BPM/reverb ao vivo. Auto léxico retorna à correlação automática na próxima execução.
- O motor não altera a identidade global ao encontrar um arquétipo no texto: a troca musical é interna e a narração usa seu próprio motor de arquétipos. Não foram transplantados os sistemas Fractal/Semente/Espelho, os layouts KOB-HARD, seus outros players externos nem os controles de janela duplicados. A visualização de letras original foi substituída pela forma de onda e pelo perfil no Cockpit.

## Compatibilidade

O PluckSynth original usa AudioWorklet. Em HTTPS/localhost com AudioWorkletNode, usa o original. Quando o contexto não oferece AudioWorklet, usa um sintetizador de ataque curto como fallback exclusivamente para pluck, preservando os outros timbres e o arranjo. O navegador pode exigir gesto para liberar o áudio. Use o botão Soneto no header se necessário. Não foi acrescentada dependência de internet para o motor musical.

## Validação

152 scripts executáveis verificados com node --check; payloads JSON analisados. Testes Chromium headless, 320 px, com voz e armazenamento simulados, rede externa bloqueada. O ambiente também bloqueou navegação a HTTPS, localhost e file://; os testes de áudio rodaram no contexto não seguro about:blank com fallback pluck. O teste verificou eventos musicais, troca de perfil, camadas, sinal RMS não nulo no analisador, parada e navegação. Não equivale a escuta humana nem valida a qualidade do timbre PluckSynth original ou reprodução em Safari. O arquivo original foi preservado. Os ativos legados do pack continuam presentes; não devem ser carregados novamente junto com os scripts inline.

## Instalação

Substitua pelos arquivos da Δ65 mantendo o diretório apps. `index.html` (Contextual), `index-d50.html` (Classic), `index-symbol.html` (Symbol). Sem migração manual de armazenamento. Use `SHA256.txt` para conferir a integridade dos arquivos.
