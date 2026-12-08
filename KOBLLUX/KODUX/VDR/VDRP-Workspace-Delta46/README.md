# VDRP · Workspace Δ45

## Abrir
Extraia todo o ZIP na mesma pasta e sirva via HTTP(S). `index.html` é o portal com as chaves locais; `index-full.html` é a demonstração com tudo liberado sem gravar novas licenças; `IFSW-D45.html` abre a SessionWindow independente. `index-modular.html` usa assets externos locais, `index-alternativo.html` espelha o monólito normal. Não publique o Full como proteção comercial.

## 03 · Detectar
Chaves demonstrativas: Calculadora `369`, Design `3697`, Pro `783697`, iFSw `IFSW` (independente da progressão). Informe sua identidade para ativar. O container #identityKeys exibe estado por app e não mostra o código bruto. O estado fica em localStorage por nome normalizado; não é autenticação nem verificação de pagamento. Full não altera os flags de licenciamento automaticamente.

## 06 · Integrar
VDRP: cards, pílulas, snapshots e três apps originais preservados. Banco de Pulso e regras de ativação da versão Workspace anteriores. Maximize CSS, header recolhível, alça puxável/clicável, botão de retorno e compacto/imersivo; resize em cinza translúcido, sem glow. Mínimo de resize do portal: 240×120 px. A sessão não é recarregada ao expandir/recolher.
Seletores: .session-resize::after, .sym-inline-controls, .inline-handle, .sym-density, .sym-expanded, #sessionHandle, #viewerCollapse, #identityKeys.

## 09 · Expandir
IFSW-D45 parte de index 2.html (Δ41) e recupera os seis módulos HTML embutidos em A€iFSw.html (Δ39) para apps/universo/. Reutiliza o motor nativo IFSWCore, StackWarp, dock, tab switcher, fleet, Nébula, Vault, perfil, voz e SFX. Novas pílulas no header por sessão (.d45-pills), alça (.d45-grip), botão de retorno ao stack e bio (#d45-bio). O contador de abas e o organizador de naves originais continuam presentes. Use + no header da sessão ou no painel para criar abas, cole URLs na barra ou use o importador existente. A troca de aba segue o motor original: pode recarregar seu conteúdo, diferentemente de maximizar/recolher. O perfil/bio é local. Os snapshots de sessão Δ45 usam uma chave própria; não migram automaticamente os antigos. No portal, o namespace de sessão é compartilhado entre card e viewer por identidade.

Os arquivos KardHomee2.html e KardiFSw8076.html referenciados pela Δ41 não foram enviados; em vez de fingir que estão presentes, a Home inicial usa apps/workspace-home.html e o Universo utiliza os seis módulos originais recuperados. Links externos e dependências CDN são os originais ou URLs indicadas; alguns sites impedem iframe. Os módulos recuperados podem ter referências externas ou locais que não vieram no anexo; não houve auditoria completa deles.

## 07 · Selar
Sintaxe dos scripts principais verificada por Node. Chromium: teste com HTML injetado e armazenamento simulado — portal normal (2 cards, 4 pílulas), ativação 369 (Design revelada), alça e retorno; Full (4 cards, 4 ativos); IFSW bootstrap, criação de aba, maximize, alça, retorno ao stack. HTTP local bloqueado pelo ambiente, portanto carregamento real dos apps, persistência real após reload, CDN e Safari/iPhone pendentes. SHA256.txt registra arquivos do pack. Para recriar índices: python sync_catalog.py e python sync_indexes.py.

Use, transforme, devolva do seu jeito, sempre único, sempre seu.

## Δ46 · Day / Symbol Pills / Splash

- `assets/ifsw-day.override.css`: adicionar após o último CSS da iFSw Δ45. O monólito já contém o override. Corrige os tokens de Day/Light e o seletor de abas; o header e a superfície da sessão ficam sem backdrop-filter em todos os temas.
- `#symbol-buttons-container`: atalhos URL compactos 44 × 48 px, ícone 26 px, nome acessível. O JS original de atalhos foi ajustado no monólito; conserva a busca por ícones 192 do manifesto e usa SVG de fallback se a rede/CORS falhar. CSS sozinho não altera a estrutura interna dos botões da Δ45.
- VDRP: splash CSS de 780 ms, SVG original inline em splash, logo e identidade. Favicon SVG data URI; Apple Touch Icon PNG preservado. O splash não captura cliques.
- `IFSW-D45.html` conserva o nome físico por compatibilidade com catálogo e abas salvas, mas contém a revisão Δ46.
- `index-full.html` continua demonstrativo e desbloqueado. Os aplicativos internos não foram modificados.
- Testes: Node --check em 45 scripts inline; Chromium com DOM estático e scripts/iframes removidos confirmou Day, Night, Sunset, header transparente, backdrop none, largura das pílulas e fim do splash com reduced motion. Navegação file:// bloqueada pelo ambiente; integração real, ícones remotos e Safari pendentes.
