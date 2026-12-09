
/* Δ41 · Preserve original text. Optional Beauty, document tools and workspace. */
(() => {
    'use strict';
    const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    function render(text, name, type, options = {}) {
        if (type === 'html') return String(text);
        const {tools = true, workspace = false} = options;
        const raw = ['md','markdown','txt','text'].includes(type) ? window.KOBBeauty.render(text, name, true) : `<!doctype html>
<html lang="pt-BR" data-ifsw-beauty="41" data-tts-owner="session">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${esc(name)}</title>
    <style data-id="d41-txt">.d41-plain { white-space: pre-wrap; overflow-wrap: anywhere; font: 14px/1.7 ui-monospace, monospace; margin: 16px 0; }</style>
</head>
<body><main class="wrap"><div class="book-name" data-tts-ignore>${esc(name)}</div><article class="d41-plain"><p>${esc(text)}</p></article></main></body>
</html>`;
        const doc = new DOMParser().parseFromString(raw, 'text/html');
        doc.documentElement.dataset.ttsOwner = 'session';
        if(!doc.querySelector('[data-ifsw-beauty-css]')) {const st=doc.createElement('style'); st.dataset.ifswBeautyCss='';st.textContent=KOBBeauty.css;doc.head.append(st);}
        const originalWorkspace=doc.querySelector('.doc-workspace-acc');if(originalWorkspace)originalWorkspace.open=!!workspace;
        if (tools) {
            const bar = doc.createElement('nav');
            bar.setAttribute('data-tts-ignore', '');
            bar.className = 'd41-book-tools';
            bar.innerHTML = '<button type="button" data-action="d41_read">▷ Ler</button><button type="button" data-action="ttsStop">■ Parar</button><button type="button" data-action="ttsPrev">‹</button><button type="button" data-action="ttsNext">›</button><button type="button" data-action="d41_copy">⧉ Copiar</button><button type="button" data-action="d41_download">↓ Original</button><button type="button" data-action="d41_workspace">▣ Workspace</button>';
            (doc.querySelector('main') || doc.body).prepend(bar);
        }
        if (tools || workspace) {
            const panel = doc.createElement('section');
            panel.className = 'd41-workspace';
            panel.hidden = !workspace;
            panel.setAttribute('data-tts-ignore', '');
            panel.innerHTML = '<details><summary>Workspace · Use · Transforme · Devolva</summary><label>Rascunho independente<textarea rows="7"></textarea></label><button type="button" data-action="d41_transform">＋ Gerar nova pílula</button></details>';
            panel.querySelector('textarea').textContent = String(text);
            (doc.querySelector('main') || doc.body).append(panel);
        }
        const css = doc.createElement('style');
        css.dataset.id = 'd41-book-tools';
        css.textContent = '.d41-workspace[hidden]{display:none!important}.d41-book-tools{display:flex;gap:6px;overflow:auto;padding:8px 0;position:sticky;top:0;background:var(--bg,#0b1020);z-index:5}.d41-book-tools button,.d41-workspace button{flex:none;min-height:44px;border:1px solid #8799aa55;background:var(--panel,#121c2e);color:var(--ink,#fff);border-radius:12px;padding:8px 12px;cursor:pointer}.d41-workspace textarea{display:block;width:100%;color:inherit;background:transparent;border:1px solid #8799aa55;border-radius:12px;padding:10px}.d41-workspace{margin:18px 0;padding:12px;border:1px solid #8799aa55;border-radius:16px}';
        doc.head.append(css);
        return '<!doctype html>\n' + doc.documentElement.outerHTML;
    }
    window.Delta41Document = {render};
})();

