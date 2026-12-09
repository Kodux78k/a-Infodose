

/* Δ41 · One fleet, native tabs. No second window engine. */
(() => {
    'use strict';
    if (window.Delta41Fleet) return;
    const C = window.IFSWCore;
    const el = id => document.getElementById(id);
    const overlay = el('tabSwitcherOverlay');
    const list = () => [...C.stackWrap.querySelectorAll(':scope > .session-window')];
    let pending = false;

    function label(win, index) {
        const tab = C.getActiveTab(win);
        return tab?.title || `Sessão ${index + 1}`;
    }

    function open(win) {
        if (!win?.isConnected) return;
        C.openTabSwitcher(win);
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
            fleetState.set(root, { open, railScroll: 0, miniScroll: 0 });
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
                    if (!win.isConnected || !C.getTabData(win).tabs.some(t => t.id === tab.id)) return;
                    if (C.state.activeWindow !== win || C.getTabData(win).activeId !== tab.id || win.matches('.minimized,.collapsed,.peeked') || win.dataset.suspended === 'true') {
                        C.setActiveTab(win, tab.id);
                    }
                    if (overlay.classList.contains('open')) C.closeTabSwitcher();
                    schedule();
                });
                group.append(button);
            });
            mini.append(group);
        });
        // Arrastar o rail não deve alternar o disclosure.
        mini.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); });
        summary.append(count, mini, total);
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
        if (focusedKey) [...mini.querySelectorAll('button')].find(b => b.dataset.fleetTabKey === focusedKey)?.focus({preventScroll: true});
        else if (summaryFocused) summary.focus({preventScroll: true});
    }

    function render(root, selected) {
        if (!root) return;
        const windows = list();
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
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'd41-ship';
            b.setAttribute('aria-pressed', String(win === selected));
            b.setAttribute('aria-label', `Sessão ${index + 1}: ${label(win, index)}, ${data.tabs.length} abas`);
            const title = document.createElement('strong');
            title.textContent = label(win, index);
            const mini = document.createElement('span');
            mini.className = 'd41-mini-tabs';
            mini.setAttribute('aria-hidden', 'true');
            data.tabs.slice(0, 9).forEach(tab => {
                const mark = document.createElement('i');
                mark.classList.toggle('active', tab.id === data.activeId);
                mini.append(mark);
            });
            const info = document.createElement('small');
            const state = win.classList.contains('minimized') ? 'Dock' : win.dataset.suspended === 'true' ? 'Suspensa' : 'Sessão';
            info.textContent = `${String(index + 1).padStart(2, '0')} · ${data.tabs.length} abas · ${state}`;
            b.append(title, mini, info);
            b.onclick = () => open(win);
            rail.append(b);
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

    function refresh() {
        pending = false;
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
    el('d41-fleet-btn').onclick = () => {
        const win = C.state.activeWindow || list()[0];
        if (win) open(win);
    };
    // Open minimized or suspended sessions using native lifecycle, only when a tab is chosen.
    window.Delta41Fleet = {refresh, open, list};
    schedule();
})();


