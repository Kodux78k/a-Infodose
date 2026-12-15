
/* Δ41 · TTS ownership. Do not forward document-owned speech back into the parent. */
(() => {
    'use strict';
    if (window.Delta41TTS) return;
    const seen = new WeakSet();
    function localOwner(win) {
        try {
            const doc = win.document;
            const policy = doc.documentElement.dataset.ttsOwner || doc.body?.dataset.ttsOwner;
            if (policy === 'session') return false;
            if (policy === 'document') return true;
            return Boolean(win.IFSWCore || win.KOBLLUX?.readClick || win.KOBBus || win.DualTTS || win.TrinityTTS || doc.querySelector('[data-tts-owner="document"]'));
        } catch (_) { return false; }
    }
    function owns(frame) {
        if (!frame) return false;
        if (frame.dataset.ttsOwner === 'document') return true;
        if (frame.dataset.ttsOwner === 'session') return false;
        return localOwner(frame.contentWindow);
    }
    function allow(frame, event) {
        if (owns(frame)) return false;
        if (event && typeof event === 'object') {
            if (seen.has(event)) return false;
            seen.add(event);
        }
        return true;
    }
    window.Delta41TTS = {owns, allow, localOwner};
})();

