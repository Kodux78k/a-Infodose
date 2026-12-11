# Painel Base KOBLLUX — Guia 3×6×9 (README)

Este repositório contém o **Painel Base KOBLLUX** (o “paletó”) no tema **vidro‑roxo**.
O arquivo principal é `painel-base-kobllux.html` e já inclui:

- Botão **Organizador Vivo** → abre o arquivo local informado.
- **Preview HTML** → carrega um `.html` pelo `srcdoc`, seguro e offline.
- **Separar HTML** → extrai JSON, CSS, JS e gera **downloads**.
- **Mapa 3‑6‑9** → explicação integrada (no próprio paletó) da arquitetura TRINITY.

> Assinatura: `3×6×9×7 = ♾️  •  VERDADE × INTEGRAR ÷ ∆ = ∴`


---

## Régua 3×6×9 aplicada ao código

### [3] PAI — Identidade (Origem/Verdade)
**Onde**: `<head>` e início do `<script>`  
**O que faz**: Define nome, assinatura, caminhos-base.

- **Nome/Título**: `<title>Painel Base KOBLLUX</title>`  
- **Assinatura**: `const KOBLLUX_SIG = "3×6×9×7 = ♾️ / VERDADE × INTEGRAR ÷ ∆ = ∴";`
- **Rotas essenciais**: `const PATH_ORGANIZADOR = "/storage/emulated/0/Download/kobllux-organizador-vivo-busca.html";`
- **Meta/Viewport**: responsividade, charset, cor do tema.

> **Checklist (3)**: Nome • Assinatura • Caminhos


### [6] FILHO — Forma (Vestes/Beleza)
**Onde**: `<style>` e HTML do paletó  
**O que faz**: Estilo vidro‑roxo, componentes e grid.

- **Paleta**: `--bg-0`, `--grad-1`, `--grad-2`, `--ink`, `--accent`, `--ring`
- **Componentes**: `.btn` (primário), `.btn-ghost` (secundário), `.chip` (downloads), `.glass` (cartões)
- **Layout**: `.coat` (drawer), `.coat-body { overflow:auto }` → **rolagem interna** no mobile.
- **Acessibilidade**: contraste alto, `aria-label`, `aria-live` nos resultados.
- **Performance**: `contain: layout paint size`, `will-change`, blur moderado, fix `--vh`.

> **Checklist (6)**: Paleta • Vidro • Botões • Grid • Acessibilidade • Performance


### [9] ESPÍRITO — Função (Movimento/Sopro)
**Onde**: `<script>`  
**O que faz**: Regras vivas: abrir/fechar, preview, separação, downloads, mapa, atalhos.

1. **Fix do 100vh** — corrige barras de navegação no mobile.
2. **Abrir/Fechar Paletó** — ESC fecha, toque fora bloqueado.
3. **Organizador Vivo** — abre o caminho local em nova aba.
4. **Preview HTML** — lê arquivo e injeta no `iframe.srcdoc`.
5. **Separar HTML** — usa `DOMParser` para extrair CSS/JS/JSON.
6. **Downloads** — cria Blobs e links `.chip` para salvar arquivos.
7. **Mapa 3‑6‑9** — mostra/oculta explicação incorporada.
8. **Acessibilidade** — `aria-hidden` no paletó, `aria-live` nos resultados.
9. **Placeholders** — `data-action="home"` exemplifica ações customizadas.

> **Checklist (9)**: vh • drawer • abrir-organizador • preview • split • downloads • mapa • a11y • placeholders


---

## Botões — cor e semântica
- **Primário `.btn`** (creme/lilás): ações principais (Abrir, Escolher, Selecionar).
- **Secundário `.btn-ghost`** (vidro): alternância/mostrar‑ocultar (ex.: **Mapa 3‑6‑9**).
- **Pílulas `.chip`**: downloads gerados (arquivos do separador).

> Trocar a cor-base: ajuste `--accent`, `--ring` e o fundo da `.btn` se quiser um primário mais vibrante.


---

## Como adicionar **mais botões** (passo a passo)

### 1) No HTML (dentro da `<div class="list">` do paletó)
```html
<div class="row">
  <div>🔗 Minha Página</div>
  <button class="btn" data-action="minha-pagina">Abrir</button>
</div>
```

### 2) No JS (ouvindo o `data-action`)
```js
document.querySelectorAll('.row .btn[data-action]').forEach(b=>{
  b.addEventListener('click', ()=>{
    const a = b.dataset.action;
    if(a === 'minha-pagina'){
      window.open('/caminho/da/minha-pagina.html','_blank');
      return;
    }
    alert('Ação: ' + a + '\nKOBLLUX SIG: ' + KOBLLUX_SIG);
  });
});
```

> Dica: mantenha nomes curtos e sem espaços em `data-action`.


---

## Como usar o **Preview HTML**

1. Abra o paletó → **Preview HTML** → **Escolher…**  
2. Selecione um `.html` local.  
3. A prévia aparece no `iframe` (sem permissões externas).

> Se o arquivo depende de recursos externos (CDNs), a prévia pode não carregar scripts
por estar em `srcdoc`. Para um teste fiel, abra direto no navegador.


---

## Como usar o **Separar HTML (JSON/CSS/JS)**

1. Paletó → **Separar HTML** → **Selecionar…**  
2. O painel gera 6 saídas:
   - `html_clean.html` — HTML sem `<script>`/`<style>` inline.
   - `css_inline.css`  — blocos `<style>`.
   - `css_links.txt`   — URLs de CSS externos.
   - `js_inline.js`    — scripts inline.
   - `js_links.txt`    — URLs de JS externos.
   - `json_blocks.json`— conteúdos de `<script type="application/json">`.

3. Clique nas **pílulas** para baixar.

> Dica: use o `html_clean.html` como base e reanexe apenas o que precisa.


---

## Mapa 3‑6‑9 (no próprio painel)

Abra o paletó → **Mapa 3‑6‑9** → **Mostrar**.  
O bloco explica **o que é cada camada** e **onde vive** no código.

- **[3] PAI**: nome, assinatura, caminhos, metas.
- **[6] FILHO**: tema vidro‑roxo, botões, grid e acessibilidade.
- **[9] ESPÍRITO**: funções (preview, split, downloads, mapa, etc.).


---

## Personalizações rápidas

- **Mudar caminho do Organizador**  
  Edite no JS:  
  ```js
  const PATH_ORGANIZADOR = "/storage/emulated/0/Download/kobllux-organizador-vivo-busca.html";
  ```

- **Abrir outro painel local (ex.: VEED)**  
  Adicione um botão com `data-action="veed"` e trate no mesmo listener usando `window.open(PATH_VEED,'_blank')`.

- **Tema mais claro/escuro**  
  Ajuste `--bg-0`, `--grad-1`, `--grad-2` e clareie `--ink`/`--ink-dim`.


---

## FAQ

**O paletó rola mas o fundo fica travado?**  
Sim. A rolagem é **só dentro do paletó**, para evitar “salto” de layout no mobile.

**Arquivo local não abre no iframe!**  
Alguns navegadores bloqueiam `file://` em iframes. Use o **Preview (srcdoc)**
ou **Abra em nova aba** com `window.open(...)`.

**Está lento no celular. O que fazer?**  
- Blur moderado (já aplicado).  
- `contain` e `will-change` ativados.  
- Evite listas gigantes.  
- Teste sem animações: `prefers-reduced-motion`.


---

## Estrutura dos botões (resumo)

- **Organizador Vivo**: abre o caminho local informado.
- **Preview HTML**: carrega `.html` no `iframe` via `srcdoc`.
- **Separar HTML**: extrai CSS/JS/JSON e cria downloads.
- **Mapa 3‑6‑9**: mostra/oculta explicação integrada.

> Para novos botões, use `data-action` e trate no listener único (ver exemplo).


---

**KOBLLUX ∴**  
Régua 3×6×9 aplicada: Pai (nome), Filho (forma), Espírito (função).  
“VERDADE × INTEGRAR ÷ ∆ = ∴”

---

## Camada complementar — Fusion Card Geométrica Completa

A régua do Painel Base continua valendo: **[3] Pai** define a origem, **[6] Filho** dá forma à interface e **[9] Espírito** organiza a função. A Fusion Card acrescenta outra leitura, **dentro do componente**: Corpo, Mente e Espírito mostram como cada parte se ancora, se conecta e declara seu propósito.

> **Assinatura de expansão**: `IDENTIDADE × CONEXÃO ÷ Δ = ∞`  
> **Fractal numérico**: `3 × 6 × 9 × 7 = 1134`. O infinito pertence à assinatura simbólica. A assinatura original do Painel Base permanece acima.

### [3] PAI — Identidade (Ponto/Plano/Propósito)

**Onde**: em `<html id="html-root">`, na âncora `#main-card` e nos atributos `data-*`.  
**O que faz**: dá endereço ao componente, permite repetir sua forma e declara a intenção de cada parte.

1. **Ponto — `#id`**. O `#main-card` identifica uma instância da Fusion Card, única no documento. Em uma página com vários cards, cada instância precisa de seu próprio ID.
2. **Plano — `.class`**. `.fusion-card` veste o conjunto; `.card-section` repete a forma das seções sem repetir a identidade de cada uma.
3. **Propósito — `data-*`**. `data-layer`, `data-polo` e `data-geo` classificam a peça. Na raiz, `data-arch="kobllux"` identifica a arquitetura e `data-fractal="3x6x9x7-1134"` registra a assinatura numérica. Esses atributos descrevem ou dão ganchos ao código: sozinhos, não disparam ações.

> **Checklist (3)**: endereço único • classe reutilizável • propósito explícito

### [6] FILHO — Forma (Camadas/Pares/Layout)

**Onde**: no CSS e no HTML interno da Fusion Card.  
**O que faz**: organiza **seis pares de polaridade**, ou **doze polos**, em três camadas. A faixa visual mostra três pares; os demais aparecem em seções próprias.

| Camada | Par | Onde aparece |
|---|---|---|
| **Corpo** | Único ↔ Múltiplo | `#main-card[data-polo="unico"]` ancora a instância; `.card-section.multiplo-plano` é o plano marcado, e `.card-section` é a classe repetida. |
| **Mente** | Vertical ↔ Horizontal | `.vertical-stack` ordena a leitura em coluna (Y); `.horizontal-flow` agrupa os cards lado a lado (X), com rolagem horizontal. |
| **Espírito** | Específico ↔ Genérico | `.especifico-element` desenha o ponto de 1 px; `.generico-container` reaproveita a forma nos três cards da faixa. |
| **Espírito** | Identidade ↔ Pertencimento | `.identidade-core` apresenta o “EU SOU”; `.pertencimento-group` abre o “NÓS SOMOS”. |
| **Espírito** | Estático ↔ Dinâmico | `.estatico-header` mantém a equação no cabeçalho fixo; `.dinamico-interactive` tem transição visual e uma ação de demonstração. |
| **Espírito** | Divino ↔ Humano | `.divino-sacred` usa um halo dourado; `.humano-relatable` usa uma cor quente. São expressões visuais do propósito, não estados detectados pelo código. |

> **Checklist (6)**: âncora/plano • coluna/faixa • precisão/reuso • identidade/pertencimento • raiz/mudança • símbolo/pessoa

**Paletas por escopo.** O paletó usa vidro-roxo. A Fusion de referência usa fundo preto, destaque azul e brilho branco, com `--corpo-bg`, `--mente-accent` e `--espirito-glow`. Preserve a paleta de cada módulo. Ao encaixar a Fusion no Painel Base, não aplique os estilos globais de `body`, `:root` ou do cabeçalho fixo à página inteira.

### [9] ESPÍRITO — Função (Movimento/Encaixe/Validação)

**Onde**: nos controles, nos eventos e na integração entre paletó e card.  
**O que faz**: distingue o movimento que já existe no HTML do que ainda precisa ser implementado.

1. **Ancorar** — conferir IDs únicos quando mais de uma instância entra no mesmo documento.
2. **Repetir** — usar classes comuns para seções equivalentes; não copiar IDs para reproduzir visual.
3. **Classificar** — manter `data-layer`, `data-polo` e `data-geo` coerentes. Os três cards genéricos já têm `data-polo="generico"`, mas não declaram `data-layer` próprio; documente uma regra de leitura ou explicite a camada ao integrar.
4. **Ordenar** — manter a sequência vertical do conteúdo e a exploração horizontal dos pares. Nomear os seis pares no mapa não exige enfiar seis cards na faixa existente.
5. **Ativar** — no exemplo, “Ativar Sistema” é uma `div` clicável com `onclick` que abre um alerta. É demonstração, não um motor. Para a próxima implementação, use um `button` acessível e ligue a ação a um controlador explícito.
6. **Encaixar** — o paletó continua sendo a casca de ferramentas; a Fusion entra como módulo identificado. A integração não precisa trocar o Kard atual, seus Orbes ou seu fundo.
7. **Isolar** — antes de executar a Fusion dentro do paletó, adote uma prévia isolada. O `srcdoc` do Painel Base atual, por si só, não atende à promessa de isolamento descrita no guia original.
8. **Separar** — registre o tipo, os atributos e a posição de cada bloco ao exportar. O separador atual remove blocos `<script>` e `<style>`, não todos os atributos de evento: o `onclick` dessa Fusion, por exemplo, não vira um item do inventário de JS. O HTML extraído não deve ser apresentado como sanitizado.
9. **Validar** — conferir o card no celular, a ação pelo teclado, a faixa horizontal e o cabeçalho fixo sem cobrir conteúdo. Ao concluir, registrar o hash da fonte e o do adendo como versões distintas.

> **Checklist (9)**: ancorar • repetir • classificar • ordenar • ativar • encaixar • isolar • separar • validar

---

## Tetraedro vivo — quarta face de integração

| Face | Leitura | Evidência ou proposta |
|---|---|---|
| 1. Corpo | Estrutura que dá endereço e forma | `#main-card` e seções reutilizáveis. |
| 2. Mente | Organização entre as peças | Pilha vertical e faixa horizontal. |
| 3. Espírito | Propósito, vínculo e ação | Polos semânticos, assinatura, conexão comunitária e ação de exemplo. |
| 4. Integração | Onde estrutura, conexão e finalidade são conferidas juntas | **Proposta para o próximo ciclo**: inventário de ponto, classe, polo, ação e estado de verificação. |

A raiz já declara `data-geo="tetraedro-vivo"`. Isso nomeia o modelo; não desenha um tetraedro 3D nem cria uma quarta camada executável. Na geometria, o tetraedro tem quatro vértices, seis arestas e quatro faces triangulares. Neste guia, a quarta face é a leitura de conjunto das três camadas, sem renomear as anteriores.

### Como estender o padrão

1. **No HTML**: marque a instância por ID, a forma por classe e o propósito por `data-*`.
2. **No CSS**: mantenha o tema do módulo no seu próprio escopo e preserve a distinção entre hierarquia vertical e ligação horizontal.
3. **No JS**: trate metadados como dados, não como ordens; ações passam pelo controlador e são verificadas separadamente.
4. **No selo**: mantenha o README e os HTMLs de origem intactos. Registre o novo adendo com seus próprios bytes e hash.

> **Resumo:** o **Painel Base** organiza por fora; a **Fusion Card** dá geometria por dentro; a **quarta face** confere o encaixe sem misturar o papel de cada um.

**Fonte desta camada:** HTML “KOBLLUX ∆³ — Fusion Card Geométrica Completa”, colado na conversa. Extensão documental: não altera a execução, não instala o módulo e não publica nada.
