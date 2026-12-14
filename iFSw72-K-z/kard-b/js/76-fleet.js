



/* Δ41 · One fleet, native tabs. No second window engine. */
(() => {
    'use strict';
    if (window.Delta41Fleet) return;
    const C = window.IFSWCore;
    const el = id => document.getElementById(id);
    const overlay = el('tabSwitcherOverlay');
    const list = () => [...C.stackWrap.querySelectorAll(':scope > .session-window')];
    let pending = false;
    const railSignatures = new WeakMap();
    const fleetSignatures = new WeakMap();
    // Keep the same DOM between pointerdown and click. Lifecycle/idle mutations
    // are not a reason to rebuild the navigator.
    function signature(windows, selected) {
        return JSON.stringify(windows.map(win => {
            const d = C.getTabData(win);
            return [win.id, win === selected, d.activeId,
                win.classList.contains('minimized'), C.isMaximized(win),
                win.dataset.suspended, d.tabs.map(t => [t.id, t.title, t.format])];
        }));
    }
    const symbolRail = document.createElement("div");
    symbolRail.id = "d63-symbol-fleet";
    symbolRail.setAttribute("aria-label", "Abas de todas as sessões");
    document.getElementById("toggleBtn")?.after(symbolRail);

    function label(win, index) {
        const tab = C.getActiveTab(win);
        return tab?.title || `Sessão ${index + 1}`;
    }

    function open(win) {
        if (!win?.isConnected) return;
        C.openTabSwitcher(win);
    }

    // Δ62 · Reveal a selected tab in its actual session, not just in the gallery.
    let highlightTimer;
    function selectTab(win,tabId) {
        if(!win?.isConnected || !C.getTabData(win).tabs.some(t=>t.id===tabId))return;
        // Native fullscreen needs an exit before locating a different window.
        const full = document.fullscreenElement;
        if(full && !full.contains(win) && document.exitFullscreen) {
            document.exitFullscreen().catch(()=>{});
        }
        const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
        if(overlay.classList.contains('open')) C.closeTabSwitcher();
        for(const other of list())if(other!==win&&C.isMaximized(other)&&!other.classList.contains('minimized'))C.setDocked(other,'fleet-focus');
        if(win.classList.contains('minimized'))C.restoreWindow(win.id);
        if(C.getTabData(win).activeId!==tabId || win.dataset.suspended==='true') C.setActiveTab(win,tabId);
        else {win.classList.remove('collapsed','peeked');C.bringToFront(win);C.syncShell();C.scheduleSave?.();}
        const max=C.isMaximized(win);
        const bounds=win.getBoundingClientRect();
        const offscreen=bounds.top>innerHeight-70||bounds.bottom<60;
        window.toast?.(max?'Aba em tela cheia':offscreen?'Aba localizada · indo até a sessão':'Aba selecionada');
        if(!max)win.scrollIntoView({behavior:reduced?'auto':'smooth',block:'nearest'});
        document.querySelectorAll('.d62-locate').forEach(n=>n.classList.remove('d62-locate'));
        win.classList.add('d62-locate');clearTimeout(highlightTimer);
        highlightTimer=setTimeout(()=>win.classList.remove('d62-locate'),1300);
        schedule();
    }

    // Δ61 · Estado do disclosure por variante e workspace.
    const fleetState = new WeakMap();
    function storageKey(root) {
        const scope = C.namespace || `${location.pathname}:${new URLSearchParams(location.search).get('workspace') || 'default'}`;
        return `ifsw:idle-fleet:open:${scope}:${root.id}`;
    }
    function getFleetState(root) {
        if (!fleetState.has(root)) {
            let open = true;
            try { open = localStorage.getItem(storageKey(root)) !== '0'; } catch {}
            fleetState.set(root, { open, railScroll: 0, miniScroll: 0, pills: false });
        }
        return fleetState.get(root);
    }
    function makeSummary(root, windows, selected, heading, rail) {
        const state = getFleetState(root);
        const previous = root.querySelector('.if-fleet-details');
        if (previous) state.open = previous.open;
        // Um render pode ocorrer antes do evento toggle assíncrono.
        // Persiste também o estado lido do disclosure anterior.
        try {
            const value = state.open ? '1' : '0';
            if (localStorage.getItem(storageKey(root)) !== value) localStorage.setItem(storageKey(root), value);
        } catch {}
        const prevRail = previous?.querySelector('.d41-rail');
        const prevMini = previous?.querySelector('.if-fleet-mini');
        if (prevRail && previous.open) state.railScroll = prevRail.scrollLeft;
        if (prevMini) state.miniScroll = prevMini.scrollLeft;
        const focused = document.activeElement;
        const focusedKey = previous?.contains(focused) ? focused.dataset?.fleetTabKey : null;
        const focusInRail = prevRail?.contains(focused);
        const summaryFocused = focused === previous?.querySelector('summary');
        const details = document.createElement('details');
        details.className = 'if-fleet-details';
        details.open = state.open;
        const summary = document.createElement('summary');
        summary.className = 'if-fleet-summary';
        summary.innerHTML = '<svg class="if-fleet-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>';
        const count = heading.querySelector('strong');
        count.className = 'if-fleet-count';
        const total = heading.querySelector('span');
        total.className = 'if-fleet-total';
        const mini = document.createElement('span');
        mini.className = 'if-fleet-mini';
        mini.setAttribute('role', 'group');
        mini.setAttribute('aria-label', 'Abas de todas as sessões');
        windows.forEach((win, index) => {
            const data = C.getTabData(win);
            const group = document.createElement('span');
            group.className = 'if-fleet-mini-group';
            group.dataset.selected = String(win === selected);
            group.setAttribute('role', 'group');
            group.setAttribute('aria-label', `Sessão ${index + 1}: ${label(win, index)}`);
            data.tabs.forEach(tab => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'if-fleet-mini-tab';
                button.dataset.fleetTabKey = `${win.id}:${tab.id}`;
                button.title = tab.title || 'Aba';
                button.setAttribute('aria-label', `Sessão ${index + 1}: ${button.title}`);
                button.setAttribute('aria-current', String(tab.id === data.activeId));
                button.innerHTML = '<i aria-hidden="true"></i>';
                button.addEventListener('click', event => {
                    // Não dispara o toggle nativo de summary nem recria a aba selecionada.
                    event.preventDefault();
                    event.stopPropagation();
                    selectTab(win,tab.id);
                });
                group.append(button);
            });
            mini.append(group);
        });
        // Arrastar o rail não deve alternar o disclosure.
        mini.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); });
        const toggle=document.createElement('button');toggle.type='button';toggle.className='d62-fleet-pills';
        toggle.title='Alternar cards / pílulas da StackWarp';toggle.setAttribute('aria-label',toggle.title);
        toggle.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="7" height="16" rx="3.5"/><rect x="14" y="4" width="7" height="16" rx="3.5"/></svg>';
        const pillsKey=storageKey(root)+':pills';
        try{state.pills=localStorage.getItem(pillsKey)==='1';}catch{}
        function paintMode(){rail.classList.toggle('d62-pills-mode',state.pills);toggle.setAttribute('aria-pressed',String(state.pills));}
        toggle.onclick=e=>{e.preventDefault();e.stopPropagation();state.pills=!state.pills;try{localStorage.setItem(pillsKey,state.pills?'1':'0');}catch{}if(!details.open)details.open=true;paintMode();};
        paintMode();summary.append(count, mini, toggle,total);
        details.append(summary, rail);
        root.replaceChildren(details);
        mini.scrollLeft = state.miniScroll;
        if (details.open) rail.scrollLeft = state.railScroll;
        mini.addEventListener('scroll', () => { state.miniScroll = mini.scrollLeft; }, { passive: true });
        rail.addEventListener('scroll', () => { if (details.open) state.railScroll = rail.scrollLeft; }, { passive: true });
        details.addEventListener('toggle', () => {
            if (!details.isConnected) return;
            state.open = details.open;
            if (details.open) rail.scrollLeft = state.railScroll;
            try { localStorage.setItem(storageKey(root), state.open ? '1' : '0'); } catch {}
        });
        if (focusedKey) [...(focusInRail ? rail : mini).querySelectorAll('button')].find(b => b.dataset.fleetTabKey === focusedKey)?.focus({preventScroll: true});
        else if (summaryFocused) summary.focus({preventScroll: true});
    }

    function render(root, selected) {
        if (!root) return;
        const windows = list();
        root.setAttribute('data-tts-ignore','');
        const sig = signature(windows, selected);
        if (fleetSignatures.get(root) === sig && root.querySelector('.if-fleet-details')) return;
        fleetSignatures.set(root, sig);
        const heading = document.createElement('div');
        heading.className = 'd41-caption';
        const name = document.createElement('strong');
        name.textContent = `SESSÕES · ${windows.length}`;
        const total = document.createElement('span');
        total.textContent = `${windows.reduce((n, w) => n + C.getTabData(w).tabs.length, 0)} abas`;
        heading.append(name, total);
        const rail = document.createElement('div');
        rail.className = 'd41-rail';
        windows.forEach((win, index) => {
            const data = C.getTabData(win);
            const b = document.createElement('div');
            b.className = 'd41-ship d62-ship';
            b.dataset.selected=String(win===selected);
            const title = document.createElement('button');
            title.type='button';title.className='d62-ship-title';title.textContent=label(win,index);
            title.title='Abrir abas de '+label(win,index);
            title.onclick=()=>open(win);
            const mini = document.createElement('div');
            mini.className = 'd62-ship-tabs';mini.setAttribute('role','group');mini.setAttribute('aria-label','Abas da sessão');
            data.tabs.forEach(tab=>{
                const button=document.createElement('button');button.type='button';button.className='d62-ship-tab';
                button.title=tab.title||'Aba';button.setAttribute('aria-label',button.title);button.setAttribute('aria-current',String(tab.id===data.activeId));
                const icon=document.createElement('span');icon.className='d63-pill-icon';icon.textContent=/\.(md|txt|markdown)$/i.test(button.title)?'≡':/\.html?$/i.test(button.title)?'◇':'◉';
                button.append(icon); // Full title is already in the card heading and accessible tooltip.
                button.dataset.fleetTabKey=`${win.id}:${tab.id}`;button.onclick=e=>{e.preventDefault();e.stopPropagation();selectTab(win,tab.id);};mini.append(button);
            });
            const info=document.createElement('small');
            const state=win.classList.contains('minimized')?'Dock':win.dataset.suspended==='true'?'Suspensa':C.isMaximized(win)?'Fullscreen':'Sessão';
            info.textContent=`${data.tabs.length} abas · ${state}`;
            b.append(title,mini,info);b.addEventListener('click',e=>{if(!e.target.closest('button'))open(win);});rail.append(b);
        });
        const add = document.createElement('button');
        add.type = 'button';
        add.textContent = '+ Sessão';
        add.onclick = () => {
            const win = C.getWin(C.createSessionWindow({src: 'about:blank', title: 'Nova sessão'}));
            if (win) open(win);
        };
        rail.append(add);
        makeSummary(root, windows, selected, heading, rail);
    }

    function fillQuickRail(rail, windows, selected) {
        const sig = signature(windows, selected);
        if (railSignatures.get(rail) === sig) return;
        railSignatures.set(rail, sig);
        rail.setAttribute('data-tts-ignore','');
        const scroll = rail.scrollLeft;
        rail.replaceChildren();
        for (const win of windows) {
            const data = C.getTabData(win);
            const group = document.createElement('span');
            group.className = 'if-fleet-mini-group';
            group.dataset.selected = String(win===selected);
            for (const tab of data.tabs) {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'if-fleet-mini-tab';
                btn.dataset.fleetTabKey = `${win.id}:${tab.id}`;
                btn.title = tab.title || 'Aba';
                btn.setAttribute('aria-label', btn.title);
                btn.setAttribute('aria-current', String(tab.id===data.activeId));
                btn.innerHTML = '<i aria-hidden="true"></i>';
                btn.onclick = event => {
                    event.preventDefault();
                    event.stopPropagation();
                    selectTab(win, tab.id);
                };
                group.append(btn);
            }
            rail.append(group);
        }
        rail.scrollLeft = scroll;
    }
    // Δ68 · One combined clipboard/+ action in each header density.
    function ensurePaste(rail, win) {
        if (!rail || rail.querySelector(':scope > .d68-paste')) return;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'd68-paste';
        button.dataset.action = 'paste';
        button.title = 'Colar ou importar nesta sessão';
        button.setAttribute('aria-label', button.title);
        button.setAttribute('data-tts-ignore', '');
        button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5H6a2 2 0 0 0-2 2v13a1 1 0 0 0 1 1h13a2 2 0 0 0 2-2v-4M9 3h6v4H9zM12 14v6m-3-3h6M19 4v6m-3-3h6"/></svg>';
        button.onclick = event => {
            event.preventDefault();
            event.stopPropagation();
            C.nebula?.pasteFromClipboard(win);
        };
        rail.prepend(button);
    }
    function refreshQuick() {
        const windows = list();
        fillQuickRail(symbolRail, windows, C.state.activeWindow);
        for (const win of windows) {
            const controls = win.querySelector('.win-hdr > .win-controls');
            if (!controls) continue;
            let rail = controls.querySelector('.d63-win-quick');
            if (!rail) {
                rail = document.createElement('div');
                rail.className = 'd63-win-quick';
                rail.setAttribute('aria-label', 'Abas desta sessão');
                controls.insertBefore(rail, controls.querySelector('.state-badge'));
            }
            fillQuickRail(rail, [win], win);
            controls.querySelector(':scope > .d63-import')?.remove();
            ensurePaste(rail, win);
            ensurePaste(win.querySelector('.win-hdr > .d51-tabs'), win);
        }
    }
    function refresh() {
        pending = false;
        refreshQuick();
        render(el('d41-quick'), C.state.activeWindow);
        if (overlay.classList.contains('open')) render(el('d41-fleet'), C.state.currentSwitcherWin);
    }
    function schedule() {
        if (pending) return;
        pending = true;
        requestAnimationFrame(refresh);
    }
    new MutationObserver(schedule).observe(C.stackWrap, {childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'data-state']});
    new MutationObserver(schedule).observe(overlay, {attributes: true, attributeFilter: ['class']});
    new MutationObserver(schedule).observe(el('tabGrid'), {childList: true});
    window.addEventListener('ifsw:tabs-change', schedule);
    window.addEventListener('ifsw:ready', schedule);
    window.addEventListener('session:mode-change',schedule);
    window.addEventListener('session:state-change',schedule);
    window.addEventListener('session:restored',schedule);
    C.stackWrap.addEventListener('pointerdown',schedule,{passive:true});
    el('d41-fleet-btn').onclick = () => {
        const win = C.state.activeWindow || list()[0];
        if (win) open(win);
    };
    // Open minimized or suspended sessions using native lifecycle, only when a tab is chosen.
    window.Delta41Fleet = {refresh, open, list, selectTab};
    schedule();
})();




