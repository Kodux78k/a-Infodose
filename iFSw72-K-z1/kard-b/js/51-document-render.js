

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
        doc.documentElement.dataset.kobDocumentTools = tools ? 'on' : 'off';
        doc.documentElement.dataset.kobDocumentWorkspace = (tools && workspace) ? 'on' : 'off';
        if (!tools || !workspace) doc.querySelectorAll('.doc-workspace-acc,.d41-workspace').forEach(n=>n.remove());
        if (!tools) doc.querySelectorAll('.root-mini-dots,.soneto-dot-root').forEach(n=>n.remove());
        if (tools) {
            const bar = doc.createElement('nav');
            bar.setAttribute('data-tts-ignore', '');
            bar.className = 'd41-book-tools';
            bar.innerHTML = '<button type="button" data-action="d41_read">▷ Ler</button><button type="button" data-action="ttsStop">■ Parar</button><button type="button" data-action="ttsPrev">‹</button><button type="button" data-action="ttsNext">›</button><button type="button" data-action="d41_copy">⧉ Copiar</button><button type="button" data-action="d41_download">↓ Original</button>';
            (doc.querySelector('#root.md') || doc.querySelector('main') || doc.body).append(bar);
        }
        if (doc.querySelector('#root.md')) {
            const root = doc.querySelector('#root.md');
            const row = root.querySelector('.root-mini-dots');
            const soneto = root.querySelector('.soneto-dot-root');
            const actions = root.querySelector('.d41-book-tools');
            if (row && actions) {
                const header = doc.createElement('div');
                header.className = 'd68-sticky-tools';
                header.setAttribute('data-tts-ignore', '');
                root.prepend(header);
                header.append(row);
                if (soneto) header.append(soneto);
                header.append(actions);
                placeSpeechIcons(header, row);
            }
        }
        const css = doc.createElement('style');
        css.dataset.id = 'd41-book-tools';
        css.textContent = '.d41-workspace[hidden]{display:none!important}.d41-book-tools{display:flex;gap:6px;overflow:auto;padding:8px 0;position:sticky;top:0;background:var(--bg,#0b1020);z-index:5}.d41-book-tools button,.d41-workspace button{flex:none;min-height:44px;border:1px solid #8799aa55;background:var(--panel,#121c2e);color:var(--ink,#fff);border-radius:12px;padding:8px 12px;cursor:pointer}.d41-workspace textarea{display:block;width:100%;color:inherit;background:transparent;border:1px solid #8799aa55;border-radius:12px;padding:10px}.d41-workspace{margin:18px 0;padding:12px;border:1px solid #8799aa55;border-radius:16px}';
        doc.head.append(css);
        const globalActions = doc.createElement('style');
        globalActions.dataset.d54Actions = '';
        globalActions.textContent = "/* \u039454 \u2014 global Beauty action language, scoped to document controls. */\nhtml { --d54-action-bg: rgba(255,255,255,.07); --d54-action-ink: var(--ink,#e4ecff); --d54-action-line: rgba(255,255,255,.15); }\nhtml:is([data-theme=\"day\"],[data-theme=\"light\"]) { --d54-action-bg: rgba(120,140,160,.10); --d54-action-ink:#26374a; --d54-action-line:rgba(60,80,100,.18); }\n.d41-book-tools { display:flex!important; flex-wrap:nowrap!important; gap:6px!important; overflow-x:auto!important; background:transparent!important; backdrop-filter:none!important; padding:6px 2px!important; }\nhtml .d41-book-tools button,html .d41-workspace button,html .doc-workspace-acc .btn,html .copy-hint { flex:0 0 auto; border-radius:999px!important; background:var(--d54-action-bg)!important; color:var(--d54-action-ink)!important; border:1px solid var(--d54-action-line)!important; box-shadow:none!important; }\nhtml .d41-book-tools button { min-height:36px!important; padding:6px 11px!important; font-size:11px!important; }\nhtml:is([data-theme=\"day\"],[data-theme=\"light\"]) :is(.d41-book-tools button,.d41-workspace button,.doc-workspace-acc .btn,.copy-hint) { background:var(--d54-action-bg)!important; color:var(--d54-action-ink)!important; border-color:var(--d54-action-line)!important; }\nhtml:is([data-theme=\"day\"],[data-theme=\"light\"]) :is(.doc-workspace-acc .btn.active-filter,.doc-workspace-acc .btn.primary) { background:#d9eaf5!important; color:#124d72!important; }\n";
        doc.head.append(globalActions);
        const layout = doc.createElement('style');
        layout.dataset.kobDocLayout = '';
        layout.textContent = layoutCSS;
        doc.head.append(layout);
        return '<!doctype html>\n' + doc.documentElement.outerHTML;
    }
    // Reaproveita as ações da ponte em uma única linha, inclusive em documentos salvos.
    function placeSpeechIcons(header, row) {
        const icons = [
            ['d41_read', 'Ler', '<path d="M7 4v16l13-8z"/>'],
            ['ttsStop', 'Parar leitura', '<rect x="6" y="6" width="12" height="12" rx="2"/>'],
            ['ttsPrev', 'Trecho anterior', '<path d="M17 4 4 12l13 8z"/>'],
            ['ttsNext', 'Próximo trecho', '<path d="M7 4v16l13-8z"/>'],
            ['d41_download', 'Baixar original', '<path d="M11 3h2v10h4l-5 5-5-5h4zM4 18h2v3h12v-3h2v5H4z"/>']
        ];
        for (const [action, label, shape] of icons) {
            const button = header.querySelector(`button[data-action="${action}"]`);
            if (!button) continue;
            button.classList.add('mini-dot', 'd41-speech-icon');
            button.title = label;
            button.setAttribute('aria-label', label);
            button.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">' + shape + '</svg>';
            if (button.parentElement !== row) row.append(button);
        }
        const tools = header.querySelector('.d41-book-tools');
        if (row.querySelector('[data-action="copiar-tudo"]')) {
            tools?.querySelector('[data-action="d41_copy"]')?.remove();
        }
        if (tools && !tools.querySelector('button')) tools.remove();
    }

    const layoutCSS = `
html[data-ifsw-beauty] body > main.wrap { width:100%; max-width:none; margin:0; padding:8px 0 36px; }
html[data-ifsw-beauty] #root.md { margin-inline:0; padding-inline:clamp(12px,3.6vw,18px); }
html[data-ifsw-beauty] #root.md:has(> .d68-sticky-tools),
html[data-kob-document-tools="off"] #root.md { padding-top:8px !important; }
html[data-ifsw-beauty] #root > .d68-sticky-tools {
  position:sticky; top:0; z-index:30; display:grid; align-items:center;
  grid-template-columns:minmax(0,1fr) auto; gap:4px 8px; margin:0 0 10px;
  padding:4px 0; background:var(--bg,#0b1020); border-bottom:1px solid var(--list-border,#8799aa44);
}
html[data-ifsw-beauty] #root .d68-sticky-tools > .root-mini-dots {
  grid-column:1; position:static !important; display:flex !important; flex-wrap:nowrap;
  min-width:0; overflow-x:auto; scrollbar-width:none; gap:6px;
}
html[data-ifsw-beauty] #root .d68-sticky-tools > .soneto-dot-root {
  grid-column:2; grid-row:1; position:static !important; margin:0 !important;
}
html[data-ifsw-beauty] #root .d68-sticky-tools > .d41-book-tools {
  grid-column:1 / -1; position:static !important; margin:0;
}
html[data-ifsw-beauty] #root .d68-sticky-tools .mini-dot { flex:0 0 30px; width:30px; height:30px; }
@media print { html[data-ifsw-beauty] #root > .d68-sticky-tools { display:none !important; } }
`;
    window.Delta41Document = {render,layoutCSS,placeSpeechIcons};
})();


