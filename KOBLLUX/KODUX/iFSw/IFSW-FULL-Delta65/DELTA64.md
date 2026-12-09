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
