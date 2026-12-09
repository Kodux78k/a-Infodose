# Δ63 · Fleet Mini / Adaptive Reveal

Base: Δ62; três variantes, namespaces preservados.

- O botão + do header abre o compositor Nébula/clipboard na sessão atual; criação de sessão continua no StackWarp e no organizador. O atalho duplicado de colar da faixa extra fica oculto.
- Cards expandidos mantêm título que abre o organizador e usam mini-pílulas verticais, 38 × 65 px, com ícone de tipo e título truncado. Cada pílula seleciona e localiza a aba pelo motor Delta41Fleet.
- Header médio tem micropílulas de navegação da sessão; no completo Contextual mantém as abas com títulos. Symbol Bar recolhido tem rail de abas de todas as sessões.
- Idle adaptativo por componente (soft/deep em segundos): main 2,4/6; sessão 3,6/7,8; dock 4,8/9,6; Symbol Bar 3,6/7,8; Fleet 6/12. Multiplicadores 1/3/5 e decay de 78 s preservados. Reveal de 1,8 s a 68% de opacidade quando o header retorna; interação cancela reveal. Não altera scroll interno.
- Soneto, TTS, Gallery, X, persistência e dados originais preservados.

Validação: Chromium 320 px, três variantes, armazenamento simulado, navegação externa bloqueada. Boot, 2 abas em rails, seleção no Symbol Bar e abertura do compositor sem page errors. Não foram testados Safari, áudio real, persistência real nem todos os gestos de reveal/idle. Os ícones dos mini-cards são fallbacks por tipo, não thumbnails ou favicons remotos.
