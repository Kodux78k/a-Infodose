# KOBLLUX · Creme Δ7
Módulos opt-in, sem executar um segundo aplicativo. Nenhum app ou rota existente é substituído por adicionar esta pasta. Nenhuma memória do usuário, chave ou arquivo do Códice incorporado está neste bundle.

| Módulo JS | CSS raiz | Uso |
|---|---|---|
| kob-symbol-pulse.js | css/d7/kob-symbol-pulse.css | KOBSymbolPulse.mount(root,{onPulse}); refresh/destroy |
| detected-cardpills.js | css/d7/detected-cardpills.css | KOBDetectedCardPills.mount(host,{onSelect}); refresh/destroy |
| kob-stage369.js | — | KOBStage369.label('intro'/'middle'/'ending') |
| splash-slot.js | css/d7/splash-slot.css | SplashSlot.init(slot,{width,height,persist:false}); mount(Element); resize/destroy |
| ctdi.local-api.js | — | CTDILocal.fetch(CTDILocal.endpoint,{method:'POST',body}); shared explícito |
| sarau.catalog.local.js | — | SarauCatalogLocal.mount(host); catálogo público opcional |
| monada.beauty.js + reader.beauty.js | css/d7/beauty-scoped.css | D7ReaderBeauty.render(text); renderer do acervo já autorizado |
| kob-bg-engine.js | incorporado no motor | KOBBackground.getState()/mount, escolha de BG DI |

Exemplo de CardPills:
    <link rel="stylesheet" href="/css/d7/detected-cardpills.css">
    <script src="/js/modules/d7/detected-cardpills.js"></script>
    <script>
    const pills=KOBDetectedCardPills.mount(document.querySelector('#documentos'),{
      onSelect: ({id}) => abrirDocumentoLocal(id)
    });
    pills.refresh([{id:1,title:'Documento',source:'Library',format:'MD'}]);
    </script>

As bibliotecas do dispositivo permanecem locais. Use a política de origem apropriada e não abra conteúdo de terceiros sem isolamento. Os motores que chamam a rede exigem a ação explícita correspondente. O módulo de Sarau usa apenas quatro prévias textuais públicas, com tamanho/hash conferidos, não os arquivos completos. Os consumidores devem evitar carregamento duplo. Os IDs e ações do aplicativo continuam a ser geridos pelo host.

SPLASH: o markup da candidata inclui .splash-slot, .splash-slot__scroll, .splash-slot__grip, .splash-slot__size. A classe inicia hidden; o host inicializa e monta apenas elementos DOM que controla. Não injete strings HTML desconhecidas. O cartão sem slot ativo permanece com a geometria original.
