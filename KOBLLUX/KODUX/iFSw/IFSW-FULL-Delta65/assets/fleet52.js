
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
        const scroll = root.querySelector('.d41-rail')?.scrollLeft || 0;
        root.replaceChildren(heading, rail);
        rail.scrollLeft = scroll;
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

