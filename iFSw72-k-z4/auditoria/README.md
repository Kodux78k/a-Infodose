# KOBLLUX Native First · iFSw72-K-z1 · Trust Δ7
23/12/2026 · origem: Kodux78k/a-Infodose, commit e1ee9e466d8af9581911b0609197d4aad2c71480.
137 arquivos do GitHub recuperados e validados individualmente pelo Git blob SHA-1; nenhum commit ou publicação foi feito. Cópia de teste.

## 03 · Detectar
- index.html e index-monada.html eram idênticos exceto pela referência 99-kblx-ponte-ligada.js, inexistente no commit consultado. O catálogo Universo já tem apps/universo/monada.html.
- Monólitos da raiz duplicam Soneto Soft Keys e Linha Única em monolito/. Mantidos para compatibilidade. Ifsw72kardB.html e o nome literal iFSw72K*.html também são aliases idênticos. Windows não aceita * em nome de arquivo; ignore esse alias e use Ifsw72kardB.html.
- Monólitos Kard em monolito/ apontavam para vendor/, config.js e apps/ relativos ao subdiretório, onde não existem. Adicionado base href="../" somente nesses arquivos.
- Frame Bridge 17 era isolado no Kard principal, mas Nanai legado removia o sandbox de todos os Blobs.
- Mônada possui dois caminhos antigos de restauração com srcdoc sem sandbox; corrigidos snapshots restaurados, incluindo escape de ampersands. O resto do motor legado precisa de auditoria funcional.
- 78NP é motor diferente; não transplantamos Frame Bridge 17 nele. Sua versão embutida no Session Glass permanece payload original. O iframe de motor que usa allow-scripts + allow-same-origin requer revisão de origem em rodada futura.
- CSS: inspeção estrutural (chaves balanceadas), sem reset visual, minificação ou remoção em massa. Diferenças CSS/JS modular e monólitos inventariadas em COMPARACAO-MODULAR.json, não fundidas automaticamente.
- O manifesto histórico kard-b/manifesto.json foi preservado como registro de separação original; seus hashes não descrevem a versão nova. Consulte SHA256SUMS.txt e AUDIT.json.

## 06 · Integrar
- index.html: HTML importado isolado; sem opção RAW.
- index-trusted.html: mesmo motor modular, autorização explícita de HTML importado; não libera Markdown/Beauty.
- index-monada.html: chama o catálogo original para abrir Mônada; não apaga sessões existentes, procura evitar janela duplicada.
- index-monada-trusted.html: a mesma entrada com opção de confiança no shell Kard.
- Monólitos Kard Linha-Unica, Soneto-Soft-Keys e Livro-Vivo-KOBLLUX-Session-Glass-D7: política explícita HTML Trusted; Markdown/TXT seguem isolados. Motores específicos permanecem.
- 78NP-KOBLLUX-Session-Glass-D7: motor separado, apenas links PWA corrigidos.

Política: RAW por confirmação para bytes exatos do HTML, mantida em memória até reload. Cadeado para aprovar/revogar; cancelar mantém sandbox. mountTab valida URL e isola Blob/data avulso; falha de decode abre erro inerte, sem fallback RAW. Restore/suspend recupera aba canônica; backup não concede confiança. Preview Vault RAW requer HTML não-Beauty e confirmação; previews de MD e miniaturas mantêm isolamento. O adaptador Mônada usa Delta41Universe; não tenta reconstruir funcionalidades desconhecidas do arquivo perdido. Criados manifests PWA básicos para links existentes e corrigidos ícones, sem SW novo.

Limites: isto não é certificação de segurança do domínio. Apps nativos do catálogo, CDNs carregadas pelo Hub e URLs da mesma origem possuem permissões do navegador. Alguns apps legados têm motores próprios e não passam pelo controle de confiança do shell. HTML confiável pode acessar dados da origem; não autorize desconhecidos nem distribua Trusted como modo público. Revogar não desfaz ações já executadas. CSP, política de mesma origem, iframe ancestral e contexto file:// podem limitar funcionamento. Nenhuma alteração de servidor. Payloads JSON, loaders e bibliotecas existentes foram preservados; não foram auditados recursivamente como apps executáveis.

## 09 · Expandir — roteiro de teste
1. Extraia em destino separado; não substitua produção.
2. Sirva a pasta pai por HTTP (por exemplo python -m http.server 8080). Abra /iFSw72-K-z1/index.html.
3. Importe MD com lista, tabela, KaTeX, bloco HTML; teste Tabelista, voz, Soneto, tema, resize, minimizar e restaurar.
4. No index-trusted.html, importe HTML próprio, confirme acesso sem sandbox; testar storage. Recusa deve abrir isolado.
5. Revogue pelo cadeado, alterne abas e suspenda/restaure. Reload deve eliminar autorização.
6. Abra os três monólitos Kard, depois o 78NP separado. Confira o 78NP integrado no Glass.
7. Abra índices Mônada: confira janela canônica, restore, TTS. Mônada legado não tem botão Trusted interno.
8. Teste Safari iPhone e Chromium real antes de publicar. Rode node auditoria/test-policy.cjs para a política simulada.

## 07 · Selar
491 blocos JS verificados com node --check; zero erros encontrados. 423 blocos CSS passaram na checagem de chaves (não valida semântica). 60 cenários simulados de política nas quatro entradas Trusted, mais teste de modo público. Nenhum navegador real validado: Chromium executável indisponível. Verificações não garantem ausência de regressão visual/áudio. Consulte AUDIT.json, TEST-POLICY.txt, COMPARACAO-MODULAR.json, CHANGES.json, changes.patch, GIT-TREE.json, SHA256SUMS.txt. 
