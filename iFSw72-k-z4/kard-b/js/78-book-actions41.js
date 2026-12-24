
/* Δ41 · Reuse the existing document-action dispatcher and single speech queue. */
(() => {
    'use strict';
    const C = window.IFSWCore;
    const actions = window.KOBBookActions?.actions;
    if (!actions) return;
    const tabFor = frame => C.getActiveTab(frame.closest('.session-window'));
    async function original(frame) {
        const tab = tabFor(frame);
        if (typeof tab?.originalText === 'string') return {text:tab.originalText, name:tab.title};
        return tab?.docId ? C.vault.get(tab.docId) : null;
    }
    Object.assign(actions, {
        d41_read(frame, data) {
            if (!window.DualTTS?.get() || Delta41TTS.owns(frame)) return;
            if (Array.isArray(data.blocks) && data.blocks.every(t => typeof t === 'string') && data.blocks.length) {
                window.KOBLLUX.readRemoteBlocks(frame, data.blocks, 0);
            } else {
                window.KOBLLUX.rebuildBlocks();
                window.KOBLLUX.startSpeech();
            }
        },
        async d41_copy(frame) {
            const tab = tabFor(frame);
            window.toast?.(await C.nebula.copyOriginal(tab) ? 'Original copiado.' : 'Original indisponível.');
        },
        async d41_download(frame) {
            const doc = await original(frame);
            if (doc) C.vault.download(doc);
            else window.toast?.('Original indisponível.');
        },
        d41_workspace() {}, // The child toggles its own panel without forwarding speech.
        async d41_transform(frame, data) {
            if (!String(data.text || '').trim()) return;
            const win = frame.closest('.session-window');
            const source = tabFor(frame);
            await C.nebula.ingest(data.text, win, {name:'Transformação · ' + source.title, type:source.format === 'md' ? 'md' : 'txt', tools:true, workspace:false});
        }
    });
})();

