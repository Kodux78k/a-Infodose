# Portal 008 R5 · Caderno de publicação (11/12/2026)

## Ordem do pulso

1. **Corpo / UNO:** o Orbe do nome define a semente e muda o movimento visual. O visitante tem a opção de lembrar um apelido no dispositivo antes do Google.
2. **Mente / DUAL:** recebe do ZPR os tokens do mesmo estado e espelha no Cérebro. Os arquétipos seguem os trechos do roteiro de Planejamento Cósmico presentes no catálogo.
3. **Espírito / TRINITY:** o Orbe inferior navega por toque/deslize, sem as setas decorativas; pressionar abre os metadados. Só depois de validar o mesmo estado nos três Orbes a próxima volta se abre. O selo local não é o recibo ION.

## Fronteira da conta

A ponte do apelido usa uma única preferência local, com escolha explícita e opção de remoção. Não envia o apelido ao Supabase. Não transmite credenciais ao Kard nem muda o sandbox. Login Google, cadastro por e-mail, senha e recuperação usam a sessão gerenciada pelo Supabase na página pai. A recuperação segue o retorno já usado pelo Portal e a sessão PKCE do SDK. Vozes e recibos privados continuam dependentes de conta autenticada.

## Evidência e preservação

- Prévia executada no RUN original do KBLX, além do Chromium em 320, 390 e 1280 px. Validação dos três Orbes e dois ciclos. No portal integrado, o apelido opt-in restaurou UNO após recarregar sem login, pôde ser removido e não abriu o ION.
- Cadastro, entrada e reset exercitados pelo SDK real com respostas controladas. Não houve mensagens reais, criação de contas de teste em produção ou alteração de configuração do Supabase.
- Cópia byte a byte da entrada anterior: `index.portal008-r2-backup-685126e.html`. SHA-256: `0a49af40b05621a6f5fc69b9724c45e5f705b4cb5c87ad44060d0e1a3c453278`. Os arquivos R2 continuam disponíveis.
- O SSML sustenta a sequência de vozes da interface; não é publicado aqui. As imagens originais e dados de conta não integram o commit.
431886697321b22dd7e285b938812acd593fe8cb1ba9929b0a36e69deeba3349  preview/index.html
623f8abca726d11d7830f41e3c32498be95f391db3893615f3f2e1cf0805b820  preview/kard-planejamento.008-triade-r5.html
71bd3ea4c8c6f3d7e0a37062b29950fb678ca90a8ca8945dfd49b20697893b2f  preview/orbe-front.008-triade-r5.mjs
4495e48fd33fa093ee49cc0f64e812928cd4c51d4d5064c9019dd1b8385f2bc5  preview/orbe-front.008-triade-r5.css
