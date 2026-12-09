# iFSw FULL Δ64 — Active Soneto / Stable Fleet

Base Δ63: SHA-256 `a0ab3bd335b6c80520a42ef75fca31843db5a723b0c85e591ca99875b376baca`.

## Instalação
Extraia o ZIP sobre uma cópia da pasta anterior, preservando apps/ e o mesmo domínio. Os três índices estão completos, com patches inline. Não carregue os JS de assets novamente. Os namespaces anteriores, cofre e originais permanecem intactos; não há migração destrutiva.

## Soneto: documento ativo
O original v84 do arquivo Gemini usava `KOBActive.text` como fonte prioritária. A adaptação Δ62 dependia dos blocos enviados pelo iframe e da fila de TTS já iniciada. Δ64 resolve o documento pela sessão e ID da aba ativa. Extrai o texto da versão Beauty local (sem controles de UI), com fallback ao original no Vault ou blocos enviados pelo iframe. O Soneto do header Contextual/Symbol chama diretamente esse motor, sem aguardar uma mensagem do iframe. O botão interno do documento conserva o bridge validado. Clique em outro documento e acione Soneto para trocar de trilha; tocar de novo no mesmo documento para. A troca de aba sozinha não interrompe a leitura anterior.

O perfil lexical fornece BPM/escala/timbre; uma impressão não criptográfica do texto determina rotação de notas e transposição. O texto usado na síntese é limitado aos primeiros 48.000 caracteres para limitar a fila musical; o perfil considera o texto inteiro. Não é a reprodução integral do motor v84 nem de uma trilha gravada. Música independente de fusão e pode funcionar sem TTS. Se a narração não estiver disponível, há feedback. O navegador ainda pode bloquear áudio até um gesto autorizado. O áudio real e a ativação no Safari não foram testados.

Diagnóstico: `Delta62Soneto.activeSource()` retorna sessionId, tabId, título e perfil da trilha em reprodução. `Delta62Soneto.isPlaying()` indica a síntese ativa.

## Fleet e header
O render do Fleet compara a assinatura dos dados (sessão selecionada, aba ativa, lista de abas, estado). Não substitui os nós durante mutações irrelevantes. O teste manteve o toque durante cinco atualizações e confirmou a seleção após soltar. Os mini-cards expandidos conservam ícone/tooltip e título completo no topo do grupo. O botão + abre o compositor, os botões principais têm largura flexível e a faixa de mini-abas encolhe/rola independentemente. O X, status e navegação rápida permanecem.

## Idle Masters
Dois papéis de prioridade dinâmica. Na abertura, Main Header e Symbol Bar são os primeiros candidatos a mestre 1 e 2. Interações intencionais promovem o componente para mestre 1, o anterior pode passar a mestre 2. Componentes ocultos/minimizados são excluídos. Os tempos deep são no mínimo 78 e 39 s, respectivamente; soft corresponde a 70% desse piso ou ao tempo adaptativo maior. Os demais usam as regras 1/3/5 anteriores. Os mestres ainda podem entrar em idle quando o tempo termina: não é um bloqueio permanente de idle. `IFSWIdleFleet.state()` informa nível, fase, master, deepMs e softMs.

## Testes
Chromium headless, 320 px, três variantes: importação Nébula de MD e TXT com cofre simulado, troca de aba por clique real no summary durante atualizações, troca de sessão por mini-card expandido, perfil musical e troca de origem (Alegria.md: 156 BPM; Rede.txt: 138 BPM), parada, dois mestres na abertura e header sem overflow (302/302 px). 152 scripts inline verificados por node --check e JSONs válidos. Voz simulada, autoplay liberado no teste, rede externa bloqueada. Não testados áudio audível, reprodução do botão interno por gesto físico no Safari, persistência real, outros tamanhos ou navegação externa.


---

## Histórico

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

---

## Histórico anterior

# iFSw FULL Δ61 — Idle & Fleet Summary

Base: Δ60, SHA-256 verificado `b2beee9ae700e97be7ffcb0bc4e5c49c0e85b9f99bdb918a9a7df1c5eb1c5b8e`.

- Idle independente para Main Header, win-hdr e #dock: soft 3,6 s (fundo transparente), deep 7,8 s (header 38%, dock 28%). Interação ou alça desperta; scroll do conteúdo não controla o header. Nenhuma mudança de altura, geometria ou gestos.
- Fleet nativo `#d41-quick` e `#d41-fleet`: details/summary sem borda. Número de sessões à esquerda, mini-botões das abas de todas as sessões no meio (grupos por sessão, destaque da aba ativa), total de abas à direita. Mini-botões mantêm navegação mesmo com lista recolhida e não alternam o details. Estado de abertura salvo por variante/workspace; rail com scroll horizontal.
- Três índices completos, sem instalação adicional. Soneto, namespaces e dados anteriores preservados. Arquivos `assets/idle61.js`, `assets/idle-fleet61.css`, `assets/fleet61.js` são referências já embutidas; não carregue novamente.
- Extrair o pack mantendo apps/ e assets/. Os arquivos locais de apps continuam externos aos índices.

## Validação Δ61

As três variantes inicializaram no Chromium em 320 px, com armazenamento em memória e rede bloqueada. Testados idle e wake com tempos acelerados, colapso, seleção de mini-abas sem reabrir o disclosure, atualização de contagens, inclusão de sessão dinâmica e chave de estado fechado. Sintaxe e JSON internos validados. Safari, temporização física e persistência real após recarga ainda não testados.

## Histórico Δ60

# iFSw FULL Δ60 — Soneto no documento

Patch cirúrgico sobre Δ59 (SHA-256 verificado: `6bdd9a39bb2664cb11705f77f298b449ed805e136ebdcb5e86f3262bfe858084`).

- Contextual e Symbol: restaura o botão original `.soneto-dot-root` no canto superior direito do Markdown Beauty, inclusive TXT convertido. Mantém o Soneto do header e a mesma fila de voz/SFX.
- Documentos Beauty já salvos: ao montar o iframe, remove somente o seletor de ocultação antigo, quando presente. Não altera os arquivos originais nem o Vault.
- Classic já exibia o botão original; comportamento preservado.
- Não altera namespaces, preferências, Gallery, thumbnails, Symbol Bar ou layout da sessão. Workspace permanece removido.
- `assets/frame-bridge60.js` contém o patch autoritativo já embutido nos índices Contextual e Symbol; não carregar duas vezes.

## Histórico e instalação Δ59 (base preservada)

# iFSw FULL Δ59 — Pulse Gallery / Header Rollout

## Instalação

Extraia o ZIP preservando `apps/`, `assets/` e os ícones. Os três HTMLs já contêm seus scripts e CSS de execução. Não carregue novamente os arquivos de referência de `assets/` sobre o monolítico. Os aplicativos locais continuam em `apps/`.

| Entrada | Motor |
|---|---|
| `index.html` | Contextual: header inicia compacto, alça revela extras roláveis na primeira linha e títulos das abas centralizados na segunda. |
| `index-d50.html` | Classic: preserva o motor da alça Δ50 e os controles Beauty dentro do documento, com distribuição dos botões e rail extra no modo completo. |
| `index-symbol.html` | Contextual + toggle Presets/Abas no Symbol Bar. Quando está no modo Abas, não duplica o slider no header. |

## 03 — Detectar

Base verificada: IFSW-FULL-Delta58.zip, SHA-256 `30a6ea1120e783a819b4ec087f2bf074607c678fb21f2cf668d47417add59ecb`. Referência visual: `gallery-pill.css` e `ifsw-d48.override.css` do pack Δ48. Não se transplantou o runtime antigo.

## 06 — Integrar

- Controles nativos da janela preservados; status no extremo direito; gap de 4 px. URL e Go continuam ocultos para compatibilidade com o motor. Colar continua disponível no Top Actions e no rail completo.
- Um botão de tema por sessão, reaproveitando o original quando existe. Orb apenas na janela maximizada/fullscreen, na faixa extra Contextual e Symbol. Classic não ganha um segundo Orb.
- Na Contextual/Symbol: controles extras agrupados na primeira linha, scroll horizontal independente, e compactação total da faixa no estágio médio. Ações de documento respeitam a opção de ferramentas salva no documento. Copiar foi deslocado para o header principal; a ação do Hero permanece. Títulos dos chips centralizados, limitados a 28 caracteres, dots de aba ativa e TTS preservados.
- Metacamada alterna entre todos os blocos e os blocos já classificados como `meta`; não cria uma classificação nova se o documento não tiver essas tags. Soneto usa o motor existente. Workspace continua removido.
- Classic conserva a barra original de leitura dentro do documento e a estrutura de estados da Δ50. O novo rail contém tema/colar; não usa o motor contextual.

## 09 — Expandir

- Galeria: cor por card, títulos de apps em negrito e cor; documentos TXT/MD sem título sobreposto ao Hero. Mantidos blur 0,6 px e Day Fix. Ações nativas do Hero mantidas.
- Olho: modo leve padrão, sem iframe de preview. O modo ativo cria Hero e thumbs estáticos locais com sandbox e CSP; lazy render por interseção. Desativar remove todos os iframes de prévia (não interfere nos iframes das sessões). Preferência `ifsw:d59:thumbnails` compartilhada no domínio. Os payloads embutidos continuam presentes.
- Fone no Hero para TXT/MD com fonte disponível. Usa o Markdown original, converte para blocos de leitura e aciona a fila KOBLLUX. Não precisa abrir ou trocar a aba ativa. Quando a origem é uma aba aberta, mantém o ID da leitura e encerra ao fechar a aba ou suspender a sessão. Quando é só um arquivo do cofre, não cria aba, e a leitura pode ser parada pelo fone ou controle global. Não há reprodução de áudio de aplicativos externos.
- Symbol Bar: após 3,6 s de inatividade, fundo reduzido; após 7,8 s, opacidade 0,32. Interação restaura. Sem blur adicional. Menu original mantido. Na alternativa, botão após o menu alterna presets e abas da sessão focada. Presets não são sobrescritos.
- Mesmo domínio: Contextual e Classic conservam as chaves Δ56 existentes (mesma rota ou `?workspace=...`). Symbol recebe namespace independente `:d59:symbol:`. Cofre, identidade e preferências globais compartilhados. Instâncias com a mesma variante e o mesmo identificador compartilham o snapshot; use `?workspace=nome` para separá-las.

## 07 — Selar

- 49 scripts Contextual, 48 Classic, 49 Symbol validados por Node; JSONs internos válidos.
- Chromium real, injeção do HTML em about:blank, localStorage simulado, navegação externa bloqueada: três variantes inicializaram sem pageerror. A 393 px, header sem overflow e um tema na sessão inicial.
- Teste Contextual 320 px: header 318/318 px, rail 130/302 px (rolável), compacto esconde rail e abas. Fone inicia leitura com outra aba ativa, mock de voz registra bloco, fechar origem encerra. Olho 0 → 2 → 0 iframes de preview. Toggle Symbol mudou modo e mostrou aba.
- Não testados: áudio real, Safari/iOS, persistência real após recarga, todas as funções de apps externos, gestos físicos, suspensão/reabertura real, filtro meta em documentos variados e desempenho GPU. Não é um benchmark de performance.
- Patches autoritativos desta versão: `layout59.css`, `header59.js`, `header59-classic.js`, `view-actions59.js`, `frame-bridge59.js`, `gallery59.js`, `symbol59.js`, `main59.js`, `tts59-*.js`, `core59-symbol.js`. Os arquivos anteriores são referência histórica.

## Validação Δ60

Chromium: três índices inicializados sem pageerror no harness com localStorage em memória e rede externa bloqueada. Documento Markdown gerado e inspecionado: um botão Soneto, display grid, top 12px, right 14px, data-action soneto, sem Workspace. Contextual e Symbol: barra interna permanece oculta, inclusive após simular a regra antiga em documento salvo. Classic: barra interna preservada. Áudio real e Safari não testados nesta rodada.


# Δ63 · Fleet Mini / Adaptive Reveal

Base: Δ62; três variantes, namespaces preservados.

- O botão + do header abre o compositor Nébula/clipboard na sessão atual; criação de sessão continua no StackWarp e no organizador. O atalho duplicado de colar da faixa extra fica oculto.
- Cards expandidos mantêm título que abre o organizador e usam mini-pílulas verticais, 38 × 65 px, com ícone de tipo e título truncado. Cada pílula seleciona e localiza a aba pelo motor Delta41Fleet.
- Header médio tem micropílulas de navegação da sessão; no completo Contextual mantém as abas com títulos. Symbol Bar recolhido tem rail de abas de todas as sessões.
- Idle adaptativo por componente (soft/deep em segundos): main 2,4/6; sessão 3,6/7,8; dock 4,8/9,6; Symbol Bar 3,6/7,8; Fleet 6/12. Multiplicadores 1/3/5 e decay de 78 s preservados. Reveal de 1,8 s a 68% de opacidade quando o header retorna; interação cancela reveal. Não altera scroll interno.
- Soneto, TTS, Gallery, X, persistência e dados originais preservados.

Validação: Chromium 320 px, três variantes, armazenamento simulado, navegação externa bloqueada. Boot, 2 abas em rails, seleção no Symbol Bar e abertura do compositor sem page errors. Não foram testados Safari, áudio real, persistência real nem todos os gestos de reveal/idle. Os ícones dos mini-cards são fallbacks por tipo, não thumbnails ou favicons remotos.


---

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
