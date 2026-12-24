/* Δ7.4.1 · TTS ownership: passive documents inherit the session; active readers keep their voice. */
(() => {
    'use strict';
    if (window.Delta41TTS) return;
    const seen = new WeakSet();
    const ownApps = new Set([
      'universo/monada.html','universo/nanai.html','universo/ctdi.html',
      'universo/78F.html','universo/78Frames.html','universo/slice.html',
      'universo/dual-OEM-monolith.html','universo/aufabetty_output_v12bkup.html',
      'universo/Nebula-Player-Slicer-Acoes-Rapidas.html','universo/Nebula-Pro-Slicer-Acoes-Rapidas.html'
    ]);
    const passiveApps = new Set([
      'workspace-home.html','workspace-home-v2.html','universo/Texto-book.html',
      'universo/domrii.html','universo/entertainments.html','universo/nebula.html',
      'universo/LS-basic.html','universo/Receitas-Maria-Antonieta.html',
      'universo/SeÃ§Ã£o_1TTS.html','universo/ðŸ¦†⊕OEM-.html'
    ]);
    const validMode = m => ['auto','document','session'].includes(m) ? m : 'auto';
    function defaultMode(url) {
      try {
        const base = new URL('apps/',document.baseURI), u = new URL(url,document.baseURI);
        if(u.origin!==base.origin || !u.pathname.startsWith(base.pathname)) return 'auto';
        const path = decodeURIComponent(u.pathname.slice(base.pathname.length));
        return ownApps.has(path)?'document':passiveApps.has(path)?'session':'auto';
      } catch (_) { return 'auto'; }
    }
    function modeFor(tab) {
      if(!tab) return 'auto';
      const mode=validMode(tab.ttsOwner);
      if(tab.ttsOwnerExplicit===true || mode==='session') return mode;
      return defaultMode(tab.url);
    }
    function bind(frame,tab) {
      if(!frame) return;
      frame.dataset.ttsOwner=modeFor(tab);
      frame.dataset.ttsOwnerExplicit=tab?.ttsOwnerExplicit===true?'1':'0';
      frame.dataset.ttsOwnerUrl=tab?.url||'';
    }
    function docPolicy(win) {
      try {
        const doc=win.document;
        const p=doc.documentElement.dataset.ttsOwner || doc.body?.dataset.ttsOwner;
        return p==='session'||p==='document'?p:null;
      } catch (_) {return null;}
    }
    function localOwner(win) {
        try {
            const doc = win.document;
            const policy=docPolicy(win);
            if (policy === 'session') return false;
            if (policy === 'document') return true;
            // A switch by itself (DualTTS) is not a reader.
            return Boolean(win.IFSWCore || typeof win.KOBLLUX?.readClick==='function' ||
              typeof win.KOBBus?.speak==='function' || typeof win.TrinityTTS?.speak==='function' ||
              win.KOBMediaPeer?.stopOwned || doc.querySelector('[data-tts-owner="document"]'));
        } catch (_) { return false; }
    }
    function owns(frame) {
        if (!frame) return false;
        const w=frame.contentWindow;
        let mode=validMode(frame.dataset.ttsOwner);
        if(frame.dataset.ttsOwnerExplicit!=='1'){
          // Read the actual same-origin location, not a stale URL from a previous navigation.
          let actual;
          try{actual=w.location.href;}catch(_){}
          if(actual && actual!=='about:blank' && !/^(data:|blob:)/.test(actual)){
            const current=defaultMode(actual), declared=docPolicy(w);
            if(declared) mode=declared;
            else if(current!=='auto') mode=current;
            else if(frame.dataset.ttsOwnerUrl && new URL(frame.dataset.ttsOwnerUrl,document.baseURI).href!==actual) mode='auto';
            // Legacy document ownership must never silence a passive same-origin reader.
            else if(mode==='document'&&!localOwner(w))mode='auto';
          }
        }
        if (mode === 'document') return true;
        if (mode === 'session') return false;
        return localOwner(w);
    }
    function allow(frame, event) {
        if (owns(frame)) return false;
        if (event && typeof event === 'object') {
            if (seen.has(event)) return false;
            seen.add(event);
        }
        return true;
    }
    window.Delta41TTS = {owns, allow, localOwner,defaultMode,modeFor,bind,version:'7.4.1'};
})();
