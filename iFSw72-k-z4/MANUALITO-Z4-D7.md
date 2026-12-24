# iFSw72-k-z4 · MANUALITO Δ7

> “Se eu tiver com o iFSw carregado e der um refresh na página, alguns scripts eu acredito que não estão carregando.” — Kodux

**Release:** Z4 completa, construída a partir da árvore Z3 `7a4c40a015dffae2bd39ae2cf0e0e647e3fcf05d`. A Z3 permanece no lugar. Não é um patch: descompacte a pasta inteira.

## Z4.1 · Correção de voz em iframes

- Texto Book é um formatador, não possui sintetizador próprio: a voz vem do iFSw e a leitura começa no bloco clicado da prévia.
- Na aba, o controle **Voz · iFSw** força a leitura pelo host; **Voz · Doc** reserva a fala para o documento; **Voz · Auto** detecta o leitor. O catálogo agora classifica os apps da pasta e corrige a classificação automática antiga, sem apagar as abas.
- Mônada, Nanai, CTDI, 78Frames e os demais leitores conhecidos mantêm sua própria política de voz, sem adicionar um segundo motor.
- Em um iframe com outra origem (inclusive www.infodose.com.br versus kodux78k.github.io), o navegador impede o acesso ao texto. A leitura só funciona se o documento tiver leitor próprio ou a ponte cooperativa já autorizada. Trusted não altera a regra de mesma origem.
- Se houver ruído durante a narração, teste com SFX desligado, mantendo TTS ativo. O efeito de transição por arquétipo foi preservado; sem a gravação do ruído não é possível distinguir efeito sonoro de artefato da voz nativa.

## 0x03 · DETECTAR

Os sintomas têm três áreas diferentes. Interrupção de TTS pode ser causada por concorrência entre documentos, evento duplicado ou cancelamento; não há medição de Safari que prove uma causa exclusiva. A abertura automática da Mônada e os retries de fala foram removidos do fluxo de boot revisado. O restore agora compara snapshots local/IndexedDB e evita salvar quando o cofre não pôde ser confirmado. O catálogo 78F monta miniaturas sem requisitar imagens inativas; somente o BG selecionado é ativado.

## 0x06 · INTEGRAR

### Escolha o ponto de entrada

| Arquivo | Para quê |
|---|---|
| [index-monada-trusted.html](index-monada-trusted.html) | **Seu teste principal**: Mônada + autorização explícita de imports próprios |
| [index-monada-trusted-monolito.html](index-monada-trusted-monolito.html) | Mesmo host, CSS e runtime incorporados; conserva vendor, config e apps da pasta |
| [index.html](index.html) | Standard com isolamento |
| [index-trusted.html](index-trusted.html) | Trusted sem entrada Mônada |
| [index-monada.html](index-monada.html) | Mônada no modo standard |
| [monolito/](monolito/) | Variantes Livro Vivo, Soft Keys e Glass da base |

Para usar no iPhone, abra a URL HTTPS do host publicado. Para teste local, extraia o ZIP inteiro e sirva a pasta por HTTP (exemplo abaixo). Abrir pelo app Arquivos com file:// pode limitar IndexedDB, módulos, mídia e comunicação de iframes.

```sh
python3 -m http.server 8080
```

Execute na pasta que contém `iFSw72-k-z4/`, e abra `http://localhost:8080/iFSw72-k-z4/index-monada-trusted.html`.

### Universo

- [Mônada](apps/universo/monada.html): Livro Vivo e render documental; pipeline de leitura, arquétipos, interação e voz.
- [Nanai](apps/universo/nanai.html): runtime de leitura em rolagem; usa o motor de transição/SFX existente.
- [CTDI · MetaLux](apps/universo/ctdi.html): indexação/importação e consulta documental local; teste o botão de voz após ligar TTS.
- [78F](apps/universo/78F.html) e [78Frames integral](apps/universo/78Frames.html): gestão de BG ativo com carregamento preguiçoso; BG/FX inativos não recebem imagem no boot.
- Os demais apps, templates, ícones, payloads, CSS e configurações da Z3 permanecem no pacote; outros ambientes/78NP não receberam substituição nesta release.

### Sincronização

O host é a autoridade de TTS/SFX para Mônada, Nanai e CTDI locais cooperativos. O broker confere origem, caminho e iframe ativo no DOM. Quem inicia a leitura recebe a posse; apenas uma leitura cooperativa é ativa por vez. Abrir um peer ou sincronizar pontos não cancela uma fala alheia. Um comando explícito de parada/cancelamento encerra a sessão sem repetição automática. O motor sonoro existente é reutilizado; sem motor musical adicional.

O modo trusted não é um bypass geral: autorize exclusivamente HTML de sua autoria/confiável. Aplicações externas ou imports isolados não recebem acesso ao broker. Não exponha chaves privadas em config.js.

### Abas e dados

O endereço faz parte do namespace do workspace da Z3/Z4. Na primeira abertura do **mesmo tipo de index**, na mesma origem e no mesmo contexto, Z4 tenta importar o snapshot correspondente de Z3 sem alterar o anterior. URLs dos apps Universo na origem são redirecionadas para a Z4. A mudança de origem, perfil, iframe pai, tipo de index ou workspace explícito pode impedir a migração. A versão monolitada tem seu próprio endereço; não presume que todas as abas do index modular aparecerão nela. Exporte as abas/documentos antes de substituir URLs. Preferências com chaves globais de mesma origem podem continuar compartilhadas. A Z4 não apaga a Z3.

## 0x09 · EXPANDIR / ROTEIRO DE VALIDAÇÃO

1. Abra `index-monada-trusted.html`; mantenha a Z3 disponível como fallback.
2. Na introdução Markdown, clique **uma vez** no mesmo bloco; espere terminar. Deve falar uma vez; não recomeçar após interrupção.
3. Deixe Mônada e 78Frames abertas. Leia no iFSw, depois na Mônada. A troca de posse deve encerrar a leitura anterior sem replay. Abra Nanai/CTDI e teste novamente.
4. Desligue TTS em Mônada e confira o host. Ligue no host e confira Mônada/Nanai. Desligue SFX, troque arquétipo; nenhum efeito de transição deve soar. Ligue e alterne arquétipo: teste o SFX que já existe na base, após gesto do usuário.
5. Crie três abas, minimize uma e restaure outra; faça refresh. Compare a lista de abas e o estado com o que salvou.
6. Em 78F, limpe o BG; faça refresh. Depois escolha uma imagem, mude a opacidade e recarregue. Deve restaurar só a ativa. Abra a lista e escolha outra; confira em Network que inativas não são requisitadas por este motor.
7. Repita no Safari/iOS e Chromium. Teste o monólito principal separadamente. Se faltar uma imagem ou SFX, anote URL e erros de rede; alguns ativos originais são remotos, e a disponibilidade deles depende da rede/cache/gesto do navegador.
8. Se houver regressão, volte ao endereço anterior da Z3; evite limpar o cofre para diagnosticar. Envie nome do index, aparelho, passo, console e se a Mônada estava ativa.

### Testes automatizados

Na raiz da Z4, execute:

```sh
for f in auditoria/z4/test-*.cjs; do node "$f" || exit 1; done
python3 auditoria/z4/check-scripts.py
sha256sum -c SHA256SUMS-Z4.txt
```

Resultados em [auditoria/z4/RESULTADOS.txt](auditoria/z4/RESULTADOS.txt) e [SINTAXE.txt](auditoria/z4/SINTAXE.txt). Testes por simulação do DOM, speechSynthesis, storage e frames; não constituem teste real de áudio/navegação em iPhone. Auditorias anteriores mantidas como histórico, não como prova dos testes atuais.

## 0x07 · SELAR — Registro Vivo Δ7

- Base: Z3 completa, 164 blobs previamente conferidos com o Git.
- Entrega: pasta Z4 autônoma em dependências locais, com ativos remotos originais quando já previstos. Nenhum arquivo da Z3 precisa ser substituído.
- Integridade: `SHA256SUMS-Z4.txt` registra cada arquivo da release (exceto o próprio manifesto).
- Metadados/diff: `auditoria/z4/RELEASE.json`.
- Ritmo operacional: detectar → integrar → expandir → selar (3–6–9–7).
