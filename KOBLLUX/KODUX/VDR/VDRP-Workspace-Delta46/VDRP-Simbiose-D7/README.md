# Vão de Ripa · Banco de Pulso Δ7

## 03 · Detectar
- Todas as edições exigem chave. Inicialmente aparece somente a Calculadora.
- Cada edição revelada recebe um presente inicial de 78 segundos de prévia.
- A prévia é gratuita; acesso completo requer ativação. Após expirar, o portal volta ao gate.

## 06 · Integrar
- Chaves locais de demonstração: Calculadora `369` (nova), Design `3697`, Pro `783697` (originais).
- A Calculadora ativada revela Design; Design ativada revela Pro.
- Créditos por identidade e edição, em localStorage; fallback em memória se indisponível.
- O saldo começa em 78 segundos por edição, é limitado a 78 segundos e diminui conforme o tempo de prévia efetivamente usado. Fechar o viewer preserva o saldo restante.
- A prévia mínima de 7,8 segundos é ilimitada, mesmo sem saldo. A duração é o maior valor entre saldo e mínimo; o mínimo não gera dívida.
- A prévia continua contando pelo relógio enquanto a sessão estiver aberta, inclusive em segundo plano. Ao retornar, expiração é verificada.
- Uso da edição desbloqueada credita 5% para a próxima edição bloqueada. Interações reais dentro do iframe renovam uma janela de atividade de 15 segundos; aba oculta não acumula. A primeira prévia de 78s já ocupa o teto, portanto novos créditos só aumentam o saldo após algum consumo.
- Os códigos especiais de tempo 78, 39 e feeling foram removidos para não contornar o banco. O acesso base anteriormente gratuito passa a exigir chave. Licenças Design/Pro existentes permanecem armazenadas, mas a revelação exige as anteriores.

## 09 · Expandir
- Toast de boas-vindas, notificação de edição revelada e marcos de saldo.
- Cards mostram saldo, prévia e chave; pílulas acompanham a coleção.
- Barra do timer renderizada por requestAnimationFrame, com scaleX e mudança suave de cor; progress nativo preservado para acessibilidade.
- Bridge em cada app envia atividade real e identificador da sessão. Preservados header virtual, densidade, tema, identidade, mídia e restrições de PDF existentes.

## 07 · Selar
- `index.html` e `index-alternativo.html`: monólitos sincronizados.
- `index-modular.html`: usa `assets/catalog.js`, `assets/portal.js`, `assets/portal.css`.
- Ajuste o objeto PULSE em portal.js e sincronize os scripts inline para alterar taxa, teto e mínimo. Após editar catalog.json, execute `python sync_catalog.py`.
- Extraia o ZIP inteiro e sirva por HTTP(S) na mesma origem, preferencialmente HTTPS. Exemplo local: `python -m http.server 8080`. Configure WhatsApp no catálogo se desejado; sem número, o link fica oculto.
- Preservado manifest, sem Service Worker. Os HTMLs de edição continuam presentes no pacote.
- Controle exclusivamente demonstrativo de frontend: chaves e arquivos são acessíveis pelo cliente, armazenamento e relógio podem ser alterados, não há autenticação, pagamento, sincronização entre dispositivos ou DRM. Para distribuição comercial real, implementar autorização e saldo no servidor.
- Verificação: sintaxe JS e consistência dos índices; navegação Chromium bloqueada por política do ambiente (`ERR_BLOCKED_BY_ADMINISTRATOR`), portanto fluxo real, Safari e animação visual não foram validados.
- SHA256.txt contém hashes reais dos arquivos do pacote.

## Simbiose · atualização
- Primeiro Pulso 78s, segundo recebe saldo de pelo menos 39s (sem apagar saldo maior), demais usam saldo ou mínimo de 7,8s.
- Depois de iniciar uma prévia, Gostei habilita Play no próprio card. Prévia interativa usa o mesmo saldo e restrições do viewer; não é licença permanente. Fechar preserva saldo não consumido. Um iframe de card por vez.
- Like persistente por identidade/edição. Simbiose expansível apresenta duas sugestões por edição curtida, até seis. Links externos abrem mediante clique em nova aba; destinos fornecidos pelo usuário, sem verificação de disponibilidade.
- Frases de Simbiose e toast de conexão; não há integração de conta externa.
- Índices monolíticos sincronizados com JS modular. Sintaxe validada; teste visual e toque iOS ainda pendentes.
