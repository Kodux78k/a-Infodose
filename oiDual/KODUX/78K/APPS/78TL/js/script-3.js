

function autoBuildNested(e) {
  closeImporter();
  const t = document.getElementById("root");
  t.innerHTML = "";
  const n = [];
  function newSectionAt(e, o) {
    const c = document.createElement("details");
    c.className = "acc";
    c.open = false;
    const s = document.createElement("summary");
    s.innerHTML = '<span class="chev"></span><h2>' + o + "</h2>";
    const a = document.createElement("div");
    a.className = "sec";
    c.append(s, a);
    const i = n.length ? n[n.length - 1].container : t;
    i.appendChild(c);
    n.push({ level: e, details: c, container: a });
  }
  function currentContainer() {
    return n.length ? n[n.length - 1].container : t;
  }
  const o = e.replace(/\r\n?/g, "\n").split("\n");
  tlBeginDocument(t, o, true);
  let c = 0,
    s = false,
    a = "",
    i = [];
  let l = false,
    r = 0;
  const d =
    /^\s*<\s*(iframe|video|audio|img|figure|div|section|article|embed|object|svg)\b/i;
  const flushParagraph = () => {
    if (!i.length) return;
    const e = i.join(" ").trim();
    if (/^\s*(?:export\s+)?function\s+\w+\s*\([^)]*\)\s*\{[^]*\}\s*$/.test(e)) {
      const t = document.createElement("div");
      t.className = "equation copyable fn";
      t.innerHTML =
        '<button type="button" class="copy-hint" contenteditable="false">Copiar</button>' +
        e;
      currentContainer().appendChild(t);
      i.length = 0;
      return;
    }
    if (/^\s*</.test(e) && d.test(e)) {
      const t = document.createElement("div");
      t.innerHTML = e;
      currentContainer().appendChild(t);
      i.length = 0;
      return;
    }
    const t = document.createElement("p");
    t.innerHTML = inlineMD(e);
    tlTrackEdit(t, c - i.length, c);
    currentContainer().appendChild(t);
    i.length = 0;
  };
  while (c < o.length) {
    let e = o[c];
    let t = e.replace(/[’‘]/g, "'");
    const d = e.match(/^\s*(#{1,6})\s+(.+?)\s*$/);
    if (d) {
      flushParagraph();
      const e = d[1].length,
        t = d[2].trim();
      while (n.length && n[n.length - 1].level >= e) n.pop();
      newSectionAt(e, t);
      tlTrackEdit(n.at(-1).details.querySelector("h2"), c, c + 1, d[1] + " ");
      c++;
      continue;
    }
    const u = t.match(/^\s*(?:```|''')([\w-]+)?\s*$/);
    if (!s && u) {
      flushParagraph();
      s = true;
      a = (u[1] || "").toLowerCase();
      c++;
      continue;
    }
    if (s) {
      const n = t.match(/^\s*(?:```|''')+\s*$/);
      if (n) {
        const e = document.createElement("pre");
        e.className = "md-code copyable";
        const t = document.createElement("button");
        t.type = "button";
        t.contentEditable = "false";
        t.className = "copy-hint";
        t.textContent = "Copiar";
        const n = document.createElement("code");
        if (a) n.className = "lang-" + a;
        n.textContent = i.join("\n");
        e.append(t, n);
        currentContainer().appendChild(e);
        i.length = 0;
        s = false;
        a = "";
      } else {
        i.push(e);
      }
      c++;
      continue;
    }
    if (!l) {
      const e = t.match(
        /^\s*(?:export\s+)?function\s+\w+\s*\([^)]*\)\s*\{\s*$/,
      );
      if (e) {
        flushParagraph();
        l = true;
        r = 1;
        i.length = 0;
        c++;
        continue;
      }
    }
    if (l) {
      i.push(e);
      const t = (e.match(/\{/g) || []).length;
      const n = (e.match(/\}/g) || []).length;
      r += t - n;
      c++;
      if (r <= 0) {
        const e = document.createElement("div");
        e.className = "equation copyable fn";
        e.innerHTML =
          '<button type="button" class="copy-hint" contenteditable="false">Copiar</button>' +
          escapeHtml(i.join("\\n"));
        currentContainer().appendChild(e);
        i.length = 0;
        l = false;
        r = 0;
      }
      continue;
    }
    if (/^\[\[(?:Gerardo369|demo-input)\]\]$/i.test(e.trim())) {
      flushParagraph();
      const gerardoCard = TLMakeDemoInput();
      tlTrackEdit(gerardoCard, c, c+1);
      currentContainer().appendChild(gerardoCard);
      c++;
      continue;
    }
    if (/^\s*<iframe\b/i.test(e)) {
      flushParagraph();
      const t = LVReadIframeAt(o, c);
      if (t) {
        currentContainer().appendChild(t.node);
        c = t.end;
        continue;
      }
      const n = document.createElement("p");
      n.textContent = e;
      currentContainer().appendChild(n);
      c++;
      continue;
    }
    if (/^\s*(?:---|\*\*\*)\s*$/.test(e)) {
      flushParagraph();
      const e = document.createElement("div");
      e.className = "hr";
      currentContainer().appendChild(e);
      c++;
      continue;
    }
    if (/^\s*>+/.test(e)) {
      flushParagraph();
      const blockStart = c;
      const e = [];
      while (c < o.length && /^\s*>+/.test(o[c])) {
        const t = o[c].match(/^\s*(>+)\s?(.*)$/);
        e.push({ level: t[1].length, text: t[2] });
        c++;
      }
      const t = document.createElement("blockquote");
      t.className = "bq copyable bq-l1";
      t.innerHTML =
        '<button type="button" class="copy-hint" contenteditable="false">Copiar</button>';
      let n = 1;
      const s = [t];
      e.forEach(({ level: e, text: t }) => {
        while (e > n) {
          const e = document.createElement("blockquote");
          e.className = "bq bq-l" + Math.min(n + 1, 3);
          s[s.length - 1].appendChild(e);
          s.push(e);
          n++;
        }
        while (e < n) {
          s.pop();
          n--;
        }
        const o = document.createElement("div");
        o.className = "bq-line";
        o.innerHTML = inlineMD(t);
        s[s.length - 1].appendChild(o);
      });
      tlTrackEdit(t, blockStart, c);
      currentContainer().appendChild(t);
      continue;
    }
    const m = t.match(
      /^\s*(::(info|warn|aside|question|tip|note|success|danger)|::\.|:|\?)\s+(.*)$/i,
    );
    if (m) {
      flushParagraph();
      let e = "note";
      if (m[1] === "::.") e = "aside";
      else if (m[1] === ":") e = "note";
      else if (m[1] === "?") e = "question";
      else e = (m[2] || "info").toLowerCase();
      let t = [m[3]];
      const calloutStart = c;
      let n = c + 1;
      while (n < o.length) {
        const e = o[n];
        const c = e.replace(/[’‘]/g, "'").trim();
        if (c === "") break;
        if (/^\s*(::(info|warn|aside|question|tip|note|success|danger)|::\.|:|\?)\s+/i.test(c))
          break;
        t.push(e.trim());
        n++;
      }
      c = n;
      const s = document.createElement("div");
      s.className = "callout copyable " + e;
      s.innerHTML =
        '<button type="button" class="copy-hint" contenteditable="false">Copiar</button>' +
        inlineMD(t.join(" "));
      tlTrackEdit(s, calloutStart, c);
      currentContainer().appendChild(s);
      continue;
    }
    if (/^\s*\$\$\s*$/.test(e)) {
      flushParagraph();
      c++;
      let e = "";
      while (c < o.length && !/^\s*\$\$\s*$/.test(o[c])) {
        e += o[c++] + "\\n";
      }
      const t = document.createElement("div");
      t.className = "equation copyable";
      t.innerHTML =
        '<button type="button" class="copy-hint" contenteditable="false">Copiar</button>' +
        escapeHtml(e.trim());
      currentContainer().appendChild(t);
      if (c < o.length) c++;
      continue;
    }
    const p = tlReadTable(o, c, true, tlSourceDocument);
    if (p) {
      flushParagraph();
      currentContainer().appendChild(p.table);
      tlTrackEdit(p.table, c, p.end, "", true);
      c = p.end;
      continue;
    }
    const h = e.match(/^\s*(?:([-*+])\s+|\d+\.\s+)(.+)$/);
    if (h) {
      flushParagraph();
      const t = /^\s*\d+\.\s+/.test(e);
      const n = document.createElement(t ? "ol" : "ul");
      n.className = "md-list";
      const listEnd = tlBindList(tlSourceDocument, n, c, o.length);
      while (c < listEnd) {
        const e = o[c];
        if (!/^\s*(?:[-*+]\s+|\d+\.\s+)/.test(e)) break;
        const t = e.replace(/^\s*(?:[-*+]\s+|\d+\.\s+)/, "");
        const s = t.match(/^\s*\[( |x|X)\]\s*(.*)$/);
        const a = document.createElement("li");
        a.className = "md-li";
        if (s) {
          if (!n.classList.contains("md-task")) n.classList.add("md-task");
          a.classList.add("md-task-item");
          const e = document.createElement("input");
          e.type = "checkbox";
          e.defaultChecked = /x/i.test(s[1]);
          e.disabled = true;
          const t = document.createElement("span");
          t.innerHTML = inlineMD(s[2]);
          tlTrackEdit(t, c, c + 1, o[c].slice(0, o[c].length - s[2].length));
          a.append(e, t);
        } else {
          a.innerHTML = inlineMD(t);
          tlTrackEdit(a, c, c + 1, e.slice(0, e.length - t.length));
        }
        n.appendChild(a);
        c++;
      }
      currentContainer().appendChild(n);
      continue;
    }
    if (e.trim() === "") {
      flushParagraph();
      c++;
      continue;
    }
    i.push(e.trim());
    c++;
  }
  flushParagraph();
  tlWriteListSource(tlSourceDocument);
  toast("Livro (aninhado) gerado!");
}
