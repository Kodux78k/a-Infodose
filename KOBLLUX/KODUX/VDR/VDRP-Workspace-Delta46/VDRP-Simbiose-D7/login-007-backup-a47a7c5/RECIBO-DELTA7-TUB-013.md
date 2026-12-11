# Δ7 · Dual Tub 013

- Origem visual: Fusion OS Vision Ultimate v5 Forge, ZIP MD5 `4d7e8253b3bd395e4de5ce984906b194`; Stream `#view-dualtube` e script `L7_0x07_ap_B_D3.js`. O original usa `aspect-video`, largura de cartão `82vw` limitada a `max-w-sm` e encaixe horizontal.
- Transdução: 16:9, limite de 24rem, largura de faixa limitada pelo card, escala responsiva, CSS local KB/KBLX sobre as cinco folhas originais do Orbe, sem Tailwind, reset novo ou adaptador.
- O visor abre como capa visível, com miniatura do YouTube quando disponível. Play abre o vídeo dentro do mesmo card em iframe sem cookies de personalização por padrão. Voltar, trocar sinal, mudar de card ou sair da sessão desmonta o iframe.
- Proteção de rede: CSP autoriza miniaturas de i.ytimg.com e iframe de www.youtube-nocookie.com; sem novo CDN de CSS. O link direto é só alternativa caso o dono do vídeo impeça a incorporação.
- Testes com Chromium em 320, 390 e 1280 px: login simulado, tela de visitante sem os painéis, card centralizado, proporção 16:9, capa mesmo sem miniatura, troca de sinal, iframe com resposta simulada e desmontagem ao fechar. O teste não comprova reprodução no YouTube nem autenticação real.
- Este pacote não altera login, Dual Books, Codeblocks ou serviços. Ver SHA256SUMS-TUB-013.txt para os arquivos do patch e a base 012 para os demais.
