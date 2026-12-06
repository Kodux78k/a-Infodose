# KBLX · Vão de Ripa — Δ29

## 03 · Detectar
Duas bases: `Vao_de_Ripa_3D_113kb-OK.html` (comercial, enviada pelo usuário) e `Vao_de_Ripa_3D_v28_Delta_Compacto.html` (cliente, sem preços). O problema da geometria era a altura limitada/escala dependente da própria altura.

## 06 · Integrar
- Escala estável por largura, preset e modo de visualização. Diminuir a altura diminui o desenho; não reduz a largura quando apenas a altura muda.
- Grid atrás do palco e régua lateral sincronizada por ResizeObserver; alça vertical externa, arraste original e teclado (setas, Shift para 10 cm).
- Vão com madeira nos espaços (2ª cor) ou vazado sem fundo; toque repetido na paleta inverte as cores. Na edição cliente, os antigos modos de chapa contínua e parede existente são simplificados respectivamente para madeira no vão e vazado; conferir projetos antigos antes de cortar material.
- Prefixo fixo por aplicação; complemento editável e salvo. Nome completo composto na ficha e na exportação. Complementos genéricos ripado/ripada flexionam conforme o tipo.
- Cliente no header; Extras abre identificação; Ficha abre documento; Orçar/Cotar continua disponível.
- Comercial: R$78/h como referência técnica, R$380 no modo fechado/diária, ambos editáveis e independentes. A fonte tinha R$95/h e R$380/diária. R$78 foi interpretado como valor horário, não como nova diária. Contatos WhatsApp fictícios removidos; cadastrar os oficiais nas constantes do motor antes da publicação.
- Cliente: nenhuma tarifa financeira incorporada.

## 09 · Aplicar
Os dois HTMLs finais são monólitos: basta abrir. CSS e JS separados são componentes do patch, mas **não bastam sozinhos**: há alterações no HTML e nas rotinas do motor. Para reproduzir, use as bases exatas em `bases/`, execute `python build_delta29.py bases .` (Python 3). Alternativamente, aplique o diff correspondente à base com `patch arquivo-base.html < Delta29_comercial.diff` ou `Delta29_cliente.diff` (use uma cópia). Não injete os módulos novamente no monólito já atualizado.

O CSS é identificado por `data-patch="KBLX_Ripa_Delta29"`; o JS por `data-module="KBLX_Ripa_Delta29"`. Remover o CSS geométrico desfaz a correção de escala; remover o JS sem reverter a integração quebra as chamadas Ripa29. Para rollback, restaure a base. A edição cliente mantém o patch estético V25 separado da geometria.

Os nomes de classes KBABTN/KBAF/KBA não estavam definidos nas bases e não foram inventados como contrato. Foram preservadas as classes originais e usados seletores d29 locais.

## 07 · Validação
Chromium, HTML carregado diretamente, armazenamento simulado, requisições externas bloqueadas. Duas versões × três larguras (320/393/820) × quatro presets × dois modos = 48 verificações de redução de altura de 30%, largura constante e proporção. Verificados também toggle de madeira, nome, ficha, dados do cliente, três temas, taxas independentes na comercial, ausência de R$ na cliente e IDs únicos. Não foram verificados Safari/iFSw real, envio WhatsApp, impressão física e persistência após recarga real. Script `test_delta29.py` incluído (requer Playwright e Chromium).
