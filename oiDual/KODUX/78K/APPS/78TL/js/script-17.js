(() => {
  "use strict";
  if (window.__TEXT_BEAUTY_V3__) return;
  window.__TEXT_BEAUTY_V3__ = true;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) =>
    s.replace(
      /[&<>"']/g,
      (m) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[m],
    );
  document.addEventListener("keydown",e=>{
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==="e") {
      e.preventDefault();
      window.TLSetBookEditor?.(!tlBookEditOn);
    }
  });
  const processInline = (root = document) => {
    const targets = $$("p, li, h1, h2, h3, h4, h5, h6", root).filter(
      (n) => !n.closest("pre, code, .no-beauty"),
    );
    const rxKV = /(^|\s)([A-Za-zÀ-ÿ0-9_]+):(?=\s|$)/g;
    const rxParen = /\(([^\n)]+)\)/g;
    const rxChip = /\[\[([^[\]]+)\]\]|\[([^[\]]+)\]/g;
    for (const el of targets) {
      if (el.dataset.inlineProcessed === "1") continue;
      el.dataset.inlineProcessed = "1";
      const html = el.innerHTML;
      if (/<pre|<code|contenteditable/i.test(html)) continue;
      let out = html;
      out = out.replace(
        rxKV,
        (m, sp, key) => `${sp}<strong class="kv-key">${key}:</strong>`,
      );
      out = out.replace(
        rxParen,
        (m, inside) => `<span class="span-paren">(${inside})</span>`,
      );
      out = out.replace(rxChip, (m, dbl, sgl) => {
        const label = (dbl || sgl || "").trim();
        if (dbl && /^sfx\|/i.test(label)) {
          const effect = esc(label.slice(4).trim());
          return `<button type="button" class="btn action sfx-btn" data-sfx="${effect}">🔊 ${effect}</button>`;
        }
        return `<span class="${dbl ? "chip-btn" : "chip"}" data-chip="${esc(label)}">${esc(label)}</span>`;
      });
      el.innerHTML = out;
    }
  };
  const processQuestions = (root = document) => {
    const paras = $$("p", root).filter(
      (n) => !n.closest(".q-card, pre, code, .no-beauty"),
    );
    for (const p of paras) {
      const txt = (p.innerText || "").trim();
      if (txt.endsWith("?") && !p.dataset.qProcessed) {
        p.dataset.qProcessed = "1";
        const wrap = document.createElement("div");
        wrap.className = "q-card";
        wrap.innerHTML = `<div class="q-ico">?</div><div class="q-body">${esc(txt)}</div>`;
        p.replaceWith(wrap);
      }
    }
  };
  const beautifyFlow = (root = document) => {
    const container = root.querySelector(".flow-text") || root;
    $$("p", container).forEach((p) => {
      const t = (p.innerText || "").trim();
      if (/^[^:\n]{3,}:\s*$/.test(t)) {
        p.classList.add("kv-head");
      }
      if (t.length > 600 && t.includes(". ")) {
        const mark = t.indexOf(". ", Math.floor(t.length / 2));
        if (mark > 0) {
          const a = t.slice(0, mark + 1),
            b = t.slice(mark + 1);
          const p2 = p.cloneNode();
          p2.textContent = b.trim();
          p.textContent = a.trim();
          p.insertAdjacentElement("afterend", p2);
        }
      }
    });
  };
  const enableCopyLists = (root = document) => {
    for (const card of $$(".list-card", root)) {
      if (card.querySelector(":scope > .copy-badge")) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "copy-badge";
      button.contentEditable = "false";
      button.textContent = "Copiar";
      card.prepend(button);
    }
  };
  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("button.copy-badge");
    const card = button?.parentElement;
    if (!card?.classList.contains("list-card")) return;
    const list = card.querySelector(":scope > :is(ul, ol)");
    if (!list) return;
    const txt = [...list.querySelectorAll("li")]
      .map((li) => {
        const clone = li.cloneNode(true);
        clone
          .querySelectorAll(".copy-badge, ul, ol")
          .forEach((child) => child.remove());
        return clone.textContent.trim();
      })
      .join("\n");
    tlCopyText(txt, button);
  });
  const renderRawHTML = (root = document) => {
    $$("pre code", root).forEach((code) => {
      const cls = (code.className || "").toLowerCase();
      if (cls.includes("language-html-raw") || cls.includes("lang-html-raw")) {
        const raw = code.textContent;
        const box = document.createElement("div");
        box.className = "raw-html-card";
        box.innerHTML = `<div class="raw-note">HTML/SVG renderizado a partir de bloco <code>html-raw</code></div>`;
        const slot = document.createElement("div");
        slot.className = "raw-slot";
        slot.innerHTML = raw;
        box.appendChild(slot);
        const pre = code.closest("pre");
        pre.replaceWith(box);
      }
    });
    $$("div[data-raw-html]", root).forEach((div) => {
      const raw = div.textContent;
      const box = document.createElement("div");
      box.className = "raw-html-card";
      const slot = document.createElement("div");
      slot.className = "raw-slot";
      slot.innerHTML = raw;
      box.appendChild(slot);
      div.replaceWith(box);
    });
  };
  document.addEventListener(
    "click",
    (e) => {
      const chip = e.target.closest(".chip, .chip-btn");
      if (chip) {
        const label = chip.dataset.chip || chip.textContent.trim();
        const ev = new CustomEvent("chip:click", {
          detail: { label: label, source: "text-beauty-v3" },
        });
        document.dispatchEvent(ev);
      }
    },
    { passive: true },
  );
  const run = (ctx = document) => {
    processInline(ctx);
    processQuestions(ctx);
    beautifyFlow(ctx);
    enableCopyLists(ctx);
    renderRawHTML(ctx);
  };
  if (window.__RENDERBUS__?.on) {
    window.__RENDERBUS__.on("after", run, {
      name: "text-beauty-v3",
      priority: 96,
    });
  } else {
    document.readyState === "loading"
      ? document.addEventListener("DOMContentLoaded", () => run(document))
      : run(document);
    new MutationObserver((m) =>
      m.forEach(
        (x) =>
          x.addedNodes &&
          x.addedNodes.forEach((n) => n.nodeType === 1 && run(n)),
      ),
    ).observe(document.body, { childList: true, subtree: true });
  }
})();
