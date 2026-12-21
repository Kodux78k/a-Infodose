// ===== SCRIPT 1 / 62 =====
(()=>{"use strict";const STYLE_ID="INLINE_CSS_RENDER_V1";function appendCSS(css){if(!css||!css.trim())return;let s=document.getElementById(STYLE_ID);if(!s){s=document.createElement("style");s.id=STYLE_ID;document.head.appendChild(s)}s.appendChild(document.createTextNode("\n"+css))}window.CSS_INNER={applyFromDOM(){let css="";document.querySelectorAll('style[data-inline], [data-css-inline], pre[data-lang="css"], code.language-css, pre code.css').forEach(el=>{const t=(el.textContent||"").trim();if(t)css+="\n"+t});appendCSS(css)},applyFromHTML(html){if(!html)return;const re=/<style[^>]*>([\s\S]*?)<\/style>/gi;let m,css="";while(m=re.exec(html)){css+="\n"+(m[1]||"")}appendCSS(css)}};document.addEventListener("DOMContentLoaded",()=>CSS_INNER.applyFromDOM())})();

// ===== SCRIPT 2 / 62 =====
const $ = (e, t = document) => t.querySelector(e),
  $$ = (e, t = document) => [...t.querySelectorAll(e)];
const toast = (e) => {
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = e;
  document.body.querySelector("#toasts").appendChild(t);
  setTimeout(() => t.remove(), 2e3);
};
function toggleReading(e) {
  const t = document.documentElement;
  const n = typeof e === "boolean" ? e : !t.classList.contains("reading");
  t.classList.toggle("reading", n);
  localStorage.setItem("tl_reading", n ? "1" : "0");
  toast(n ? "Modo leitura" : "Modo editor");
}
document.getElementById("btn-reading").onclick = () => toggleReading();
document.getElementById("read-exit").onclick = () => toggleReading(false);
window.addEventListener("keydown", (e) => {
  if (e.target?.isContentEditable || e.target?.matches?.("input,textarea,select") || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "Escape") toggleReading(false);
  if (e.key.toLowerCase() === "r") toggleReading();
  if (e.key.toLowerCase() === "t") cycleTheme();
});
const THEMES = ["blue", "gold", "thermal"];
function setTheme(e) {
  document.documentElement.classList.remove("theme-gold", "theme-thermal");
  if (e === "gold") document.documentElement.classList.add("theme-gold");
  if (e === "thermal") document.documentElement.classList.add("theme-thermal");
  localStorage.setItem("tl_theme", e);
  updateThemeLabel();
}
function currentTheme() {
  return localStorage.getItem("tl_theme") || "blue";
}
function updateThemeLabel() {
  const e = { blue: "Blue‑1", gold: "Gold", thermal: "Thermal" };
  document.getElementById("btn-theme").textContent =
    "Tema: " + e[currentTheme()];
}
function cycleTheme() {
  const e = (THEMES.indexOf(currentTheme()) + 1) % THEMES.length;
  setTheme(THEMES[e]);
  toast(
    "Tema: " +
      (THEMES[e] === "blue"
        ? "Blue‑1"
        : THEMES[e] === "gold"
          ? "Gold"
          : "Thermal"),
  );
}
document.getElementById("btn-theme").onclick = cycleTheme;
document.getElementById("fab-toggle").onclick = () =>
  document.getElementById("fab").classList.toggle("open");
document.getElementById("btn-imp").onclick = () => openImporter();
document.getElementById("btn-pdf").onclick = () => window.print();
function openImporter() {
  document.getElementById("imp").style.display = "block";
}
function closeImporter() {
  document.getElementById("imp").style.display = "none";
  document.dispatchEvent(new Event('tl:importer-close'));
}
document.querySelectorAll(".tab").forEach(
  (e) =>
    (e.onclick = () => {
      document
        .querySelectorAll(".tab,.tab-content")
        .forEach((e) => e.classList.remove("active"));
      e.classList.add("active");
      document.getElementById("tab-" + e.dataset.tab).classList.add("active");
    }),
);
let rec;
if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
  const e = window.SpeechRecognition || window.webkitSpeechRecognition;
  rec = new e();
  rec.lang = "pt-BR";
  rec.continuous = true;
  rec.interimResults = true;
  rec.onresult = (e) => {
    let t = "";
    for (let n = e.resultIndex; n < e.results.length; ++n)
      t += e.results[n][0].transcript + (e.results[n].isFinal ? ". " : "");
    document.getElementById("audioOutput").value = t;
  };
  rec.onerror = () => toast("Erro/Permissão negada");
} else toast("STT não suportado.");
document.getElementById("startRec").onclick = () => {
  try {
    rec.start();
    toast("Gravando...");
  } catch {
    toast("Não suportado");
  }
};
document.getElementById("stopRec").onclick = () => {
  try {
    rec.stop();
    toast("Parado");
  } catch {}
};
function exportMD_deprecated() {
  const e = [];
  document.querySelectorAll("#root details.acc").forEach((t) => {
    const n = t.querySelector("summary h2");
    if (n) e.push("# " + n.textContent.trim());
    (
      window.TLMonadaD7?.contentNodes(t.querySelector(":scope > .sec")) ||
      t.querySelectorAll(":scope > .sec > *")
    ).forEach((t) => {
      if (t.matches("p")) e.push(t.innerText.trim());
      else if (t.matches("blockquote"))
        e.push("> " + t.innerText.replace("Copiar", "").trim());
      else if (t.matches("pre.md-code"))
        e.push(
          "```\n" + (t.querySelector("code")?.textContent || "") + "\n```",
        );
      else if (t.matches(".equation"))
        e.push("$$\n" + t.innerText.replace("Copiar", "").trim() + "\n$$");
      else if (t.matches("ul.md-task")) {
        t.querySelectorAll("li").forEach((t) => {
          const n = t.querySelector("input[type=checkbox]");
          const o = t.innerText.replace("Copiar", "").trim();
          e.push(`- [${n && n.checked ? "x" : " "}] ${o}`);
        });
      } else if (t.matches("ul,ol")) {
        const n = t.matches("ol");
        let o = 1;
        t.querySelectorAll("li").forEach((t) => {
          const s = t.innerText.trim();
          e.push((n ? o++ + ". " : "- ") + s);
        });
      } else if (t.matches("table.md-table")) {
        e.push(tlTableMarkdown(t));
      }
    });
  });
  const t = new Blob([e.join("\n\n")], { type: "text/markdown" });
  const n = document.createElement("a");
  n.href = URL.createObjectURL(t);
  n.download = "export.md";
  n.click();
  URL.revokeObjectURL(n.href);
  toast(".md exportado");
}
function LVReadIframeAt(e, t) {
  if (!/^\s*<iframe\b/i.test(e[t] || "")) return null;
  let n = "";
  for (let o = t; o < e.length && o < t + 24; o++) {
    if (o > t && /^\s*(?:#{1,6}\s|[`~]{3}|[-*+]\s|\d+\.\s|::)/.test(e[o]))
      return null;
    n += (o === t ? "" : "\n") + e[o];
    if (!/<\/iframe\s*>/i.test(n)) continue;
    if (!/^\s*<iframe\b[\s\S]*?<\/iframe\s*>\s*$/i.test(n)) return null;
    const s = document.createElement("template");
    s.innerHTML = n.trim();
    const c = [...s.content.childNodes].filter(
      (e) => e.nodeType !== 3 || e.textContent.trim(),
    );
    if (c.length !== 1 || c[0].nodeName !== "IFRAME") return null;
    const a = c[0];
    const l = a.hasAttribute("srcdoc");
    if (!a.hasAttribute("src") && !l) return null;
    let i;
    if (!l) {
      try {
        i = new URL(a.getAttribute("src"), document.baseURI);
      } catch (e) {
        return null;
      }
      if (!/^https?:$/.test(i.protocol)) return null;
    }
    const r = document.createElement("iframe");
    if (l) {
      r.setAttribute(
        "sandbox",
        "allow-scripts allow-forms allow-modals allow-popups allow-downloads",
      );
      r.srcdoc = a.getAttribute("srcdoc");
    } else r.src = i.href;
    r.title = a.getAttribute("title") || "Conteúdo incorporado";
    r.loading = a.getAttribute("loading") === "eager" ? "eager" : "lazy";
    for (const e of [
      "width",
      "height",
      "allow",
      "allowfullscreen",
      "referrerpolicy",
      "sandbox",
    ]) {
      if (a.hasAttribute(e) && !(l && e === "sandbox"))
        r.setAttribute(e, a.getAttribute(e));
    }
    const d = document.createElement("div");
    d.className = "lv-iframe-card";
    d.appendChild(r);
    return { node: d, end: o + 1 };
  }
  return null;
}
function LVHasOtherRaw(e) {
  let t = "";
  for (const n of String(e || "")
    .replace(/\r\n?/g, "\n")
    .split("\n")) {
    const e = n.match(/^\s*(`{3,}|~{3,}|'{3,})/);
    if (e) {
      if (!t) t = e[1];
      else if (e[1][0] === t[0] && e[1].length >= t.length) t = "";
      continue;
    }
    if (
      !t &&
      /^\s*<(?:div|figure|video|audio|svg|object|embed|table|section|article|img|pre|code|details|blockquote)\b/i.test(
        n,
      )
    )
      return true;
  }
  return false;
}
function autoBuild(e) {
  closeImporter();
  const t = document.getElementById("root");
  t.innerHTML = "";
  const n = 14;
  let o = 0,
    s = 0;
  let c = null;
  function newSection(e) {
    o++;
    const n = document.createElement("details");
    n.className = "acc";
    n.open = false;
    const c = document.createElement("summary");
    c.innerHTML =
      '<span class="chev"></span><h2>' + (e || "Seção " + o) + "</h2>";
    const a = document.createElement("div");
    a.className = "sec";
    n.append(c, a);
    t.appendChild(n);
    s = 0;
    return n;
  }
  function ensureSection(e) {
    if (!c) c = newSection(e || "Seção 1");
    if (s >= n) {
      c = newSection(getSummary(c) + " (cont.)");
    }
    return c;
  }
  function getSummary(e) {
    const t = e.querySelector("summary h2");
    return t ? t.textContent : "Seção";
  }
  function appendToSection(e) {
    ensureSection();
    c.lastChild.appendChild(e);
    s++;
  }
  const a = e.replace(/\r\n?/g, "\n").split("\n");
  tlBeginDocument(t, a);
  let l = 0,
    i = false,
    r = "",
    d = [];
  let u = false,
    m = 0;
  const flushParagraph = () => {
    if (!d.length) return;
    const e = d.join(" ").trim();
    if (/^\s*(?:export\s+)?function\s+\w+\s*\([^)]*\)\s*\{[^]*\}\s*$/.test(e)) {
      const t = document.createElement("div");
      t.className = "equation copyable fn";
      t.innerHTML =
        '<button type="button" class="copy-hint" contenteditable="false">Copiar</button>' +
        e;
      appendToSection(t);
      d.length = 0;
      return;
    }
    const t = document.createElement("p");
    t.innerHTML = inlineMD(e);
    tlTrackEdit(t, l - d.length, l);
    appendToSection(t);
    d.length = 0;
  };
  while (l < a.length) {
    let e = a[l];
    let t = e.replace(/[’‘]/g, "'");
    const n = t.match(/^\s*(?:```|''')([\w-]+)?\s*$/);
    if (!i && n) {
      flushParagraph();
      i = true;
      r = (n[1] || "").toLowerCase();
      l++;
      continue;
    }
    if (i) {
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
        if (r) n.className = "lang-" + r;
        n.textContent = d.join("\n");
        e.append(t, n);
        appendToSection(e);
        d.length = 0;
        i = false;
        r = "";
      } else {
        d.push(e);
      }
      l++;
      continue;
    }
    if (!u) {
      const e = t.match(
        /^\s*(?:export\s+)?function\s+\w+\s*\([^)]*\)\s*\{\s*$/,
      );
      if (e) {
        flushParagraph();
        u = true;
        m = 1;
        d.length = 0;
        l++;
        continue;
      }
    }
    if (u) {
      d.push(e);
      const t = (e.match(/\{/g) || []).length;
      const n = (e.match(/\}/g) || []).length;
      m += t - n;
      l++;
      if (m <= 0) {
        const e = document.createElement("div");
        e.className = "equation copyable fn";
        e.innerHTML =
          '<button type="button" class="copy-hint" contenteditable="false">Copiar</button>' +
          escapeHtml(d.join("\\n"));
        appendToSection(e);
        d.length = 0;
        u = false;
        m = 0;
      }
      continue;
    }
    if (/^\[\[(?:Gerardo369|demo-input)\]\]$/i.test(e.trim())) {
      flushParagraph();
      const gerardoCard = TLMakeDemoInput();
      tlTrackEdit(gerardoCard, l, l+1);
      appendToSection(gerardoCard);
      l++;
      continue;
    }
    if (/^\s*<iframe\b/i.test(e)) {
      flushParagraph();
      const t = LVReadIframeAt(a, l);
      if (t) {
        appendToSection(t.node);
        l = t.end;
        continue;
      }
      const n = document.createElement("p");
      n.textContent = e;
      appendToSection(n);
      l++;
      continue;
    }
    const o = e.match(/^\s*(#{1,6})\s+(.+?)\s*$/);
    if (o) {
      flushParagraph();
      c = newSection(o[2].trim());
      tlTrackEdit(c.querySelector("h2"), l, l + 1, o[1] + " ");
      l++;
      continue;
    }
    if (/^\s*(?:---|\*\*\*)\s*$/.test(e)) {
      flushParagraph();
      const e = document.createElement("div");
      e.className = "hr";
      appendToSection(e);
      l++;
      continue;
    }
    if (/^\s*>+/.test(e)) {
      flushParagraph();
      const blockStart = l;
      const e = [];
      while (l < a.length && /^\s*>+/.test(a[l])) {
        const t = a[l].match(/^\s*(>+)\s?(.*)$/);
        e.push({ level: t[1].length, text: t[2] });
        l++;
      }
      const t = document.createElement("blockquote");
      t.className = "bq copyable bq-l1";
      t.innerHTML =
        '<button type="button" class="copy-hint" contenteditable="false">Copiar</button>';
      let n = 1;
      const o = [t];
      e.forEach(({ level: e, text: t }) => {
        while (e > n) {
          const e = document.createElement("blockquote");
          e.className = "bq bq-l" + Math.min(n + 1, 3);
          o[o.length - 1].appendChild(e);
          o.push(e);
          n++;
        }
        while (e < n) {
          o.pop();
          n--;
        }
        const s = document.createElement("div");
        s.className = "bq-line";
        s.innerHTML = inlineMD(t);
        o[o.length - 1].appendChild(s);
      });
      tlTrackEdit(t, blockStart, l);
      appendToSection(t);
      continue;
    }
    const s = t.match(
      /^\s*(::(info|warn|aside|question|tip|note|success|danger)|::\.|:|\?)\s+(.*)$/i,
    );
    if (s) {
      flushParagraph();
      let e = "note";
      if (s[1] === "::.") e = "aside";
      else if (s[1] === ":") e = "note";
      else if (s[1] === "?") e = "question";
      else e = (s[2] || "info").toLowerCase();
      let t = [s[3]];
      const calloutStart = l;
      let n = l + 1;
      while (n < a.length) {
        const e = a[n];
        const o = e.replace(/[’‘]/g, "'").trim();
        if (o === "") break;
        if (/^\s*(::(info|warn|aside|question|tip|note|success|danger)|::\.|:|\?)\s+/i.test(o))
          break;
        t.push(e.trim());
        n++;
      }
      l = n;
      const o = document.createElement("div");
      o.className = "callout copyable " + e;
      o.innerHTML =
        '<button type="button" class="copy-hint" contenteditable="false">Copiar</button>' +
        inlineMD(t.join(" "));
      tlTrackEdit(o, calloutStart, l);
      appendToSection(o);
      continue;
    }
    if (/^\s*\$\$\s*$/.test(e)) {
      flushParagraph();
      l++;
      let e = "";
      while (l < a.length && !/^\s*\$\$\s*$/.test(a[l])) {
        e += a[l++] + "\\n";
      }
      const t = document.createElement("div");
      t.className = "equation copyable";
      t.innerHTML =
        '<button type="button" class="copy-hint" contenteditable="false">Copiar</button>' +
        escapeHtml(e.trim());
      appendToSection(t);
      if (l < a.length) l++;
      continue;
    }
    const p = tlReadTable(a, l, true, tlSourceDocument);
    if (p) {
      flushParagraph();
      appendToSection(p.table);
      tlTrackEdit(p.table, l, p.end, "", true);
      l = p.end;
      continue;
    }
    const f = e.match(/^\s*(?:([-*+])\s+|\d+\.\s+)(.+)$/);
    if (f) {
      flushParagraph();
      const t = /^\s*\d+\.\s+/.test(e);
      const n = document.createElement(t ? "ol" : "ul");
      n.className = "md-list";
      const listEnd = tlBindList(tlSourceDocument, n, l, a.length);
      while (l < listEnd) {
        const e = a[l];
        if (!/^\s*(?:[-*+]\s+|\d+\.\s+)/.test(e)) break;
        const t = e.replace(/^\s*(?:[-*+]\s+|\d+\.\s+)/, "");
        const o = t.match(/^\s*\[( |x|X)\]\s*(.*)$/);
        const s = document.createElement("li");
        s.className = "md-li";
        if (o) {
          if (!n.classList.contains("md-task")) n.classList.add("md-task");
          s.classList.add("md-task-item");
          const e = document.createElement("input");
          e.type = "checkbox";
          e.defaultChecked = /x/i.test(o[1]);
          e.disabled = true;
          const t = document.createElement("span");
          t.innerHTML = inlineMD(o[2]);
          tlTrackEdit(t, l, l + 1, a[l].slice(0, a[l].length - o[2].length));
          s.append(e, t);
        } else {
          s.innerHTML = inlineMD(t);
          tlTrackEdit(s, l, l + 1, e.slice(0, e.length - t.length));
        }
        n.appendChild(s);
        l++;
      }
      appendToSection(n);
      continue;
    }
    if (e.trim() === "") {
      flushParagraph();
      l++;
      continue;
    }
    d.push(e.trim());
    l++;
  }
  flushParagraph();
  tlWriteListSource(tlSourceDocument);
  toast("Livro gerado!");
}
function escapeHtml(e) {
  return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function autoLink(e) {
  try {
    const t = new URL(e);
    return `<a href="${t.href}" target="_blank" rel="noopener">${t.href}</a>`;
  } catch {
    return e;
  }
}

let tlSourceDocument = null;
let tlBookEditOn = false;
let tlEditSaveTimer = 0;
let tlEditSequence = 0;

function tlBeginDocument(root, lines, nested = false) {
  if (tlBookEditOn) window.TLSetBookEditor?.(false, false);
  clearTimeout(tlEditSaveTimer);
  tlSourceDocument = { root, lines: [...lines], changes: [], nested };
}

function tlTrackEdit(node, start, end, prefix = '', table = false) {
  if (!node || !tlSourceDocument || start < 0 || end <= start) return;
  const key = String(++tlEditSequence);
  node.dataset[table ? 'tlSourceTable' : 'tlEditable'] = key;
  tlSourceDocument.changes.push({key, node, start, end, prefix, table});
}

function tlSourceMarkdown(insertion) {
  const d = tlSourceDocument;
  if (!d || !d.root.isConnected || d.root.querySelector('.welcome')) return null;
  const lines = [...d.lines];
  const edits = [];
  for (const record of d.changes) {
    const {key, node, start, end, prefix, table} = record;
    const live = d.root.contains(node) ? node : d.root.querySelector('[data-tl-editable="' + key + '"]');
    if (!live) continue;
    if (!table && 'text' in record) {
      edits.push({start,end,md:prefix + (/^#/.test(prefix) ? escapeHtml(record.text) : record.text).replace(/\s*\n\s*/g, ' ')});
    }
  }
  if (insertion) edits.push({start:insertion.at,end:insertion.at,md:'\n'+insertion.markdown+'\n',insert:true});
  for (const {start,end,md} of edits.sort((a,b)=>b.start-a.start || Number(Boolean(a.insert))-Number(Boolean(b.insert)) || a.end-b.end)) {
    lines.splice(start,end-start,...md.split('\n'));
  }
  return lines.join('\n');
}

function tlSaveLocalEdits() {
  clearTimeout(tlEditSaveTimer);
  tlEditSaveTimer = setTimeout(()=>{
    const md = tlSourceMarkdown();
    if (md !== null) window.TLResumeD7?.saveEdited?.(md);
  }, 180);
}

document.addEventListener('input', event => {
  const target = event.target.closest?.('[data-tl-editable]');
  if (!tlBookEditOn || !target || !tlSourceDocument?.root.contains(target)) return;
  const record = tlSourceDocument.changes.find(item => item.key === target.dataset.tlEditable);
  if (record) { record.text = target.textContent; tlSaveLocalEdits(); }
});

document.addEventListener('click', event => {
  if (tlBookEditOn && event.target.closest?.('#root summary [data-tl-editable]')) event.preventDefault();
});



const tlTableSource = new WeakMap();


function tlWriteListSource(book) {
  if (!book?.convertedRows) return;
  const md = book.lines.join('\n');
  const editor = document.getElementById('srcText');
  if (editor) editor.value = md;
  window.__current_md = md;
}
function tlTableCells(line) {
  const text = line.trim().replace(/^[-*+]\s*(?=\|)/, '').slice(1, -1);
  const cells = [];
  let start = 0;
  let escaped = false;
  for (let i = 0; i < text.length; i++) {
    if (escaped) { escaped = false; continue; }
    if (text[i] === '\\') { escaped = true; continue; }
    const tail = text.slice(i);
    // Só protege construções fechadas; pontuação incompleta não come a próxima coluna.
    const fenced = tail.match(/^(`+)(?!`)[\s\S]*?(?<!`)\1(?!`)/);
    const token = tail.match(/^\[\[[^\]]*\]\]/);
    const inline = fenced || token;
    if (inline) { i += inline[0].length - 1; continue; }
    if (text[i] === '|') {
      cells.push(text.slice(start, i).trim());
      start = i + 1;
    }
  }
  cells.push(text.slice(start).trim());
  return cells;
}

function tlReadTable(lines, start, render = true, book = null) {
  const pipe = /^\s*\|.*\|\s*$/;
  if (!pipe.test(lines[start])) return null;
  const sep = lines[start + 1];
  const cells = sep && pipe.test(sep) ? tlTableCells(sep) : [];
  const hasRule = cells.length > 0 && cells.every(cell => /^:?-{3,}:?$/.test(cell));
  const align = hasRule ? cells : [];
  const rows = [tlTableCells(lines[start])];
  const first = start + (hasRule ? 2 : 1);
  let end = first;
  const marked = /^\s*-\s*\|.*\|\s*$/;
  const nextHeader = i => pipe.test(lines[i] || '') && pipe.test(lines[i+1] || '') &&
    tlTableCells(lines[i+1]).every(cell => /^:?-{3,}:?$/.test(cell));
  let limit = first;
  while (limit < lines.length && (pipe.test(lines[limit]) ||
         (hasRule && marked.test(lines[limit])))) {
    if (nextHeader(limit)) break;
    limit++;
  }
  // O leitor de listas consome as linhas de dados quando o modo MD está ativo.
  const canSwitch = !!book && hasRule && limit > first;
  const asList = canSwitch;
  if (asList) {
    for (let i = first; i < limit; i++) {
      const value = lines[i].replace(/^(\s*)(?:-\s*)?\|/, '$1- |');
      if (value !== lines[i]) book.convertedRows = true;
      book.lines[i] = lines[i] = value;
    }
  } else {
    while (end < limit) rows.push(tlTableCells(lines[end++]));
  }
  if (!render) return {rows, align, end};
  const table = tlMakeTable(rows);
  tlTableSource.set(table, lines.slice(start, end));
  if (canSwitch) {
    const toolbar = table.createCaption();
    toolbar.className = 'tl-table-toolbar';
    toolbar.dataset.ttsIgnore = '';
    const button = document.createElement('button');
    button.type = 'button';
    const state = {table, button, book, first, limit, list:null, body:null};
    book.pendingTable = state;
    button.textContent = 'Tabela';
    button.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      tlConvertRows(state);
    });
    toolbar.append(button);
  }
  return {table, end};
}

function tlTableMarkdown(table) {
  return (tlTableSource.get(table) || []).join('\n');
}

function tlBindList(book, list, index, length) {
  const state = book.pendingTable;
  if (!state || state.first !== index) return length;
  state.list = list;
  delete book.pendingTable;
  return state.limit;
}

function tlConvertRows(state) {
  const {table, list, button, book, first, limit} = state;
  if (!table.isConnected || !list?.isConnected || book !== tlSourceDocument) return;
  const showTable = !state.body;
  const top = button.getBoundingClientRect().top;
  const rows = [];
  for (let i = first; i < limit; i++) {
    const edit = book.changes?.find(item => item.start === i && !item.table && 'text' in item);
    const row = (edit ? edit.prefix + edit.text : book.lines[i])
      .replace(/^(\s*)-\s*(?=\|)/, '$1');
    if (edit) edit.prefix = showTable ? '' : '- ';
    book.lines[i] = showTable ? row : row.replace(/^(\s*)\|/, '$1- |');
    if (showTable) rows.push(tlTableCells(row));
  }
  if (showTable) {
    const body = table.createTBody();
    tlFillRows(body, rows, false);
    state.body = body;
  } else {
    state.body.remove();
    state.body = null;
  }
  list.hidden = showTable;
  list.toggleAttribute('data-tl-rows-hidden', showTable);
  button.textContent = showTable ? 'Tabelista' : 'Tabela';
  const markdown = tlSourceMarkdown();
  if (markdown) {
    const editor = document.getElementById('srcText');
    if (editor) editor.value = markdown;
    window.__current_md = markdown;
    window.TLResumeD7?.saveEdited?.(markdown);
  }
  requestAnimationFrame(() => {
    if (!button.isConnected) return;
    const shift = button.getBoundingClientRect().top - top;
    if (Math.abs(shift) > 1) window.scrollBy(0, shift);
  });
}

async function tlCopyText(e, t) {
  try {
    await navigator.clipboard.writeText(e);
    const n = t.dataset.copyLabel || t.textContent;
    t.dataset.copyLabel = n;
    t.textContent = "Copiado!";
    clearTimeout(t.tlCopyTimer);
    t.tlCopyTimer = setTimeout(() => {
      t.textContent = n;
    }, 1200);
  } catch {
    toast("Não foi possível copiar.");
  }
}
function tlMakeTable(rows) {
  const table = document.createElement('table');
  table.className = 'md-table';
  tlFillRows(table.createTHead(), rows.slice(0, 1), true);
  if (rows.length > 1) tlFillRows(table.createTBody(), rows.slice(1), false);
  return table;
}

function tlFillRows(section, rows, header) {
  for (const values of rows) {
    const row = section.insertRow();
    for (const raw of values) {
      const cell = document.createElement(header ? 'th' : 'td');
      if (header) cell.scope = 'col';
      cell.innerHTML = inlineMD(raw.replace(/\\\|/g, '|'));
      row.append(cell);
    }
  }
}

// Gerardo · URLs explícitas em Markdown, sem abrir nada antes do toque.
function TLGerardoURL(raw, relative = false) {
  try {
    raw = String(raw).trim();
    if (!/^https?:\/\//i.test(raw) && !(relative && /^(?:\/(?!\/)|\.\.?\/)/.test(raw))) return null;
    const url = new URL(raw, document.baseURI);
    return /^https?:$/.test(url.protocol) && !url.username && !url.password ? url : null;
  } catch (_) { return null; }
}

function TLGerardoInline(text) {
  const slots = [];
  const slot = html => '\uE062' + (slots.push(html) - 1) + '\uE063';
  const clean = String(text).replace(/\uE062|\uE063/g, '');
  const input = clean
    // Δ7 · Protege rótulos de botão antes das substituições de Markdown.
    .replace(/(`[^`\n]*`)|\[\[btn:([\p{L}\p{M}0-9_-]+)(?:\|((?:\[\[btn:[^\]\n]*\]\]|[^\]\n])*))?\]\]/giu,
      (raw, code, id, label) => {
        if (code) return !/\[\[btn:/i.test(code) ? code : slot('<code class="code-inline">' + escapeHtml(code.slice(1,-1)) + '</code>');
        const action = id.normalize('NFD').replace(/\p{M}/gu, '');
        return slot('<button type="button" class="btn action" data-action="' +
          action + '">' + escapeHtml(label || id) + '</button>');
      })
    .replace(/\[\[btn:url:(https?:\/\/[^\s|\]]+)\|([^\]\n]+)\]\]/gi, (all, raw, title) => {
      const url = TLGerardoURL(raw);
      if (!url) return all;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn action tl-gerardo-url';
      button.dataset.tlGerardoUrl = url.href;
      button.textContent = title.trim() || url.hostname;
      return slot(button.outerHTML);
    })
    .replace(/(!?)\[([^\]\n]+)\]\(([^)\n]+)\)/g, (all, image, title, raw) => {
      if (!image && /^action:[a-z0-9_-]+$/i.test(raw)) return all;
      const url = TLGerardoURL(raw, true);
      if (!url) return slot(escapeHtml(all));
      const element = document.createElement(image ? 'img' : 'a');
      if (image) {
        element.className = 'md-img';
        element.alt = title;
        element.loading = 'lazy';
        element.src = url.href;
      } else {
        element.href = url.href;
        element.target = '_blank';
        element.rel = 'noopener noreferrer';
        element.textContent = title;
      }
      return slot(element.outerHTML);
    });
  return { input, output: html => html.replace(/\uE062(\d+)\uE063/g, (_, index) => slots[Number(index)] || '') };
}

function inlineMD(e) {
  const protectedText = TLGerardoInline(e);
  e = escapeHtml(protectedText.input);
  e = e.replace(
    /`([^`]+)`/g,
    (e, t) => `<code class="code-inline">${t}</code>`,
  );
  e = e.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  e = e.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");
  e = e.replace(/~~([^~]+)~~/g, "<del>$1</del>");
  e = e.replace(/\bhttps?:\/\/[^\s)]+/g, (e) => autoLink(e));
  e = e.replace(
    /\[([^\]]+)\]\(action:([a-z0-9_-]+)\)/gi,
    (e, t, n) =>
      `<button class="btn action" data-action="${n}">${escapeHtml(t)}</button>`,
  );
  return protectedText.output(e);
}
(function () {
  setTheme(localStorage.getItem("tl_theme") || "blue");
  if (localStorage.getItem("tl_reading") === "1")
    document.documentElement.classList.add("reading");
})();
(function () {
  if (!("speechSynthesis" in window)) {
    console.warn("SpeechSynthesis não suportado");
    return;
  }
  window.__tts_on = false;
  let e = null;
  function pickPTBRVoice() {
    const e = speechSynthesis.getVoices();
    const t =
      e.find((e) => /pt[-_]BR/i.test(e.lang)) ||
      e.find((e) => /pt/i.test(e.lang));
    return t || e[0] || null;
  }
  function ensureVoice() {
    if (!e) {
      e = pickPTBRVoice();
    }
  }
  function speakText(t) {
    if (!window.__tts_on) {
      if (window.toast) toast("Ative a Voz");
      return;
    }
    if (!t || !t.trim()) return;
    ensureVoice();
    speechSynthesis.cancel();
    const n = new SpeechSynthesisUtterance(t);
    if (e) n.voice = e;
    n.lang = (e && e.lang) || "pt-BR";
    n.rate = 1;
    n.pitch = 1;
    n.volume = 1;
    speechSynthesis.speak(n);
  }
  function stopTTS() {
    speechSynthesis.cancel();
  }
  function getSelectedText() {
    return (window.getSelection && String(window.getSelection())) || "";
  }
  function setTTS(e) {
    window.__tts_on = !!e;
    const t = document.getElementById("btn-tts");
    if (t) t.textContent = "Voz: " + (window.__tts_on ? "On" : "Off");
    if (window.toast) toast(window.__tts_on ? "Voz ativada" : "Voz desativada");
  }
  document.addEventListener("click", (e) => {
    if (e.target && e.target.id === "btn-tts") {
      setTTS(!window.__tts_on);
      return;
    }
    if (e.target && e.target.id === "btn-tts-sel") {
      const e = getSelectedText();
      if (e) speakText(e);
      else if (window.toast) toast("Selecione um trecho primeiro");
      return;
    }
    if (e.target && e.target.id === "btn-tts-stop") {
      stopTTS();
      return;
    }
    if (tlBookEditOn || e.target.closest?.("#root") || !window.__tts_on) return;
    const t = e.target.closest(
      "p, li, blockquote, .coach, .callout, .equation, pre, td, th",
    );
    if (!t) return;
    if (e.target.closest("button,a,.emoji-btn,.chip,.btn,#fab,.menu,#ttsDock"))
      return;
    let n = t.innerText || "";
    n = n.replace("Copiar", "").trim();
    if (n) speakText(n);
  });
  if ("speechSynthesis" in window) {
    speechSynthesis.onvoiceschanged = () => {
      if (!e) e = pickPTBRVoice();
    };
  }
  window.__tts = { set: setTTS, speak: speakText, stop: stopTTS };
})();
document.addEventListener("click", (e) => {
  const t = e.target.closest?.("button.copy-hint");
  const n = t?.parentElement;
  if (n?.classList.contains("copyable")) copy(n);
});
async function copy(e) {
  const t = (e.innerText || "").replace("Copiar", "").trim();
  try {
    await navigator.clipboard.writeText(t);
    toast("Copiado");
  } catch (e) {
    console.warn("copy fail", e);
  }
}
async function pasteSrcText() {
  try {
    const e = await navigator.clipboard.readText();
    const t = document.getElementById("srcText");
    if (t) {
      t.value = e || "";
      toast("Colado do clipboard");
    }
  } catch (e) {
    console.warn("paste fail", e);
    toast("Falha ao colar");
  }
}


// ===== SCRIPT 3 / 62 =====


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


// ===== SCRIPT 4 / 62 =====

// O Demo Input continua no próprio card e não altera o documento.
function TLMakeDemoInput() {
  const form = document.createElement('form');
  form.className = 'tl-demo-input-card';
  form.dataset.noMonada = '';
  form.dataset.ttsIgnore = '';
  const label = document.createElement('label');
  label.textContent = 'Escreva no card';
  const field = document.createElement('textarea');
  field.rows = 4;
  field.placeholder = 'Escreva ou cole texto ou Markdown…';
  label.append(field);
  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'btn action';
  submit.textContent = 'Colocar';
  const preview = document.createElement('div');
  preview.className = 'tl-demo-inline-preview';
  preview.hidden = true;
  let timer = 0;

  function render() {
    clearTimeout(timer);
    const input = field.value.trim();
    preview.replaceChildren();
    preview.hidden = !input;
    if (!input) return;
    const lines = input.slice(0, 65536).split(/\r?\n/);
    let list = null, paragraph = null, fence = null;
    function append(tag, text, className) {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.innerHTML = inlineMD(text);
      preview.append(node);
      return node;
    }
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const marker = line.match(/^\s*(`{3,}|~{3,}|'{3,})/);
      if (marker) {
        if (!fence) fence = {char:marker[1][0],width:marker[1].length,node:append('pre',undefined,'md-code')};
        else if (marker[1][0] === fence.char && marker[1].length >= fence.width) fence = null;
        else fence.node.textContent += line + '\n';
        paragraph = list = null;
        continue;
      }
      if (fence) { fence.node.textContent += line + '\n'; continue; }
      const parsed = tlReadTable(lines,i);
      if (parsed) {
        const table = parsed.table.matches('table') ? parsed.table : parsed.table.querySelector('table');
        if (table) {
          const copy = table.cloneNode(true);
          copy.querySelectorAll('[contenteditable]').forEach(el=>el.removeAttribute('contenteditable'));
          preview.append(copy);
        }
        i = parsed.end - 1;
        paragraph = list = null;
        continue;
      }
      const item = line.match(/^\s*(?:([-*+])|\d+\.)\s+(.+)$/);
      if (item) {
        const tag = item[1] ? 'ul' : 'ol';
        if (list?.localName !== tag) list = append(tag,undefined,'md-list');
        const li = document.createElement('li');
        li.className = 'md-li';
        li.innerHTML = inlineMD(item[2]);
        list.append(li);
        paragraph = null;
        continue;
      }
      list = null;
      const heading = line.match(/^\s*(#{1,6})\s+(.*)$/);
      const callout = line.match(/^\s*::(info|warn|aside|question|tip|note|success|danger)\s+(.+)$/i);
      const quote = line.match(/^\s*>+\s*(.*)$/);
      if (!line.trim() || heading || callout || quote || /^\s*---+\s*$/.test(line)) {
        paragraph = null;
        if (heading) append('h'+heading[1].length,heading[2]);
        else if (callout) append('div',callout[2],'callout '+callout[1].toLowerCase());
        else if (quote) append('blockquote',quote[1],'bq');
        else if (line.trim()) append('hr');
        continue;
      }
      if (!paragraph) paragraph = append('p');
      if (paragraph.childNodes.length) paragraph.append(' ');
      const template = document.createElement('template');
      template.innerHTML = inlineMD(line.trim());
      paragraph.append(template.content);
    }
  }
  field.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(render, 120);
  });
  form.addEventListener('submit', event => { event.preventDefault(); render(); });
  form.append(label, submit, preview);
  return form;
}

const DEMO_MD = "# Gerardo 369\n\n[[Gerardo369]]\n";
const ACTIONS={demo(){ autoBuild(DEMO_MD); },gerar(){const v=(document.getElementById("srcText")?.value||"").trim();autoBuild(v||DEMO_MD)},nested(){const v=(document.getElementById("srcText")?.value||"").trim();if(typeof autoBuildNested==="function")autoBuildNested(v||DEMO_MD);else autoBuild(v||DEMO_MD)},importar(){if(typeof openImporter==="function")openImporter()},md(){if(typeof window.exportMD==="function")window.exportMD()},pdf(){window.print()},reading(){if(typeof toggleReading==="function")toggleReading()},theme(){if(typeof cycleTheme==="function")cycleTheme()},limpar(){const r=document.getElementById("root");if(r)r.innerHTML="";toast&&toast("Limpou")},tts(){window.TLReadBook?.();},"tts-sel"(){document.getElementById("btn-tts-sel")?.click()},"tts-stop"(){document.getElementById("btn-tts-stop")?.click()}};document.addEventListener("click",e=>{const a=e.target.closest("[data-action]");if(!a)return;const act=a.dataset.action;if(act&&ACTIONS[act]){e.preventDefault();ACTIONS[act](a)}});

// ===== SCRIPT 5 / 62 =====
const LIB_NS = "tl_library_v1";
function libLoad() {
  try {
    return JSON.parse(localStorage.getItem(LIB_NS) || "[]");
  } catch {
    return [];
  }
}
function libSave(arr) {
  localStorage.setItem(LIB_NS, JSON.stringify(arr));
}
function libAdd(doc) {
  const arr = libLoad();
  arr.unshift(doc);
  libSave(arr);
}
function libDel(id) {
  libSave(libLoad().filter((d) => d.id !== id));
}
function libUpdate(id, patch) {
  libSave(
    libLoad().map((d) => (d.id === id ? Object.assign({}, d, patch) : d)),
  );
}
function analyzeMD(md) {
  const words = (md.match(/\S+/g) || []).length;
  const headings = (md.match(/^\s*#/gm) || []).length;
  const code = (md.match(/^\s*```/gm) || []).length;
  const quotes = (md.match(/^\s*>/gm) || []).length;
  return { words: words, headings: headings, code: code, quotes: quotes };
}
function buildMDFromDOM() {
  const source = tlSourceMarkdown();
  if (source !== null) return source;
  const parts = [];
  document.querySelectorAll("#root details.acc").forEach((d) => {
    const h = d.querySelector("summary h2");
    if (h) parts.push("# " + h.textContent.trim());
    (
      window.TLMonadaD7?.contentNodes(d.querySelector(":scope > .sec")) ||
      d.querySelectorAll(":scope > .sec > *")
    ).forEach((node) => {
      if (
        node.matches(".lv-iframe-card,.lv-fluid-frame-card") &&
        node.querySelector("iframe")
      ) {
        const frame = node.querySelector("iframe");
        const clean = document.createElement("iframe");
        for (const attr of [
          "src",
          "srcdoc",
          "title",
          "loading",
          "width",
          "height",
          "allow",
          "allowfullscreen",
          "referrerpolicy",
          "sandbox",
        ]) {
          if (frame.hasAttribute(attr))
            clean.setAttribute(attr, frame.getAttribute(attr));
        }
        parts.push(
          "<iframe" +
            Array.from(
              clean.attributes,
              (a) =>
                " " +
                a.name +
                '="' +
                a.value
                  .replace(/&/g, "&amp;")
                  .replace(/"/g, "&quot;")
                  .replace(/</g, "&lt;")
                  .replace(/>/g, "&gt;")
                  .replace(/\r/g, "&#13;")
                  .replace(/\n/g, "&#10;") +
                '"',
            ).join("") +
            "></iframe>",
        );
      } else if (node.matches("p")) parts.push(node.innerText.trim());
      else if (node.matches("blockquote"))
        parts.push("> " + node.innerText.replace("Copiar", "").trim());
      else if (node.matches("pre.md-code"))
        parts.push(
          "```\n" + (node.querySelector("code")?.textContent || "") + "\n```",
        );
      else if (node.matches(".equation"))
        parts.push(
          "$$\n" + node.innerText.replace("Copiar", "").trim() + "\n$$",
        );
      else if (node.matches("ul.md-task")) {
        node.querySelectorAll("li").forEach((li) => {
          const chk = li.querySelector("input[type=checkbox]");
          const t = li.innerText.replace("Copiar", "").trim();
          parts.push(`- [${chk && chk.checked ? "x" : " "}] ${t}`);
        });
      } else if (node.matches("ul,ol")) {
        const isOl = node.matches("ol");
        let idx = 1;
        node.querySelectorAll("li").forEach((li) => {
          const txt = li.innerText.trim();
          parts.push((isOl ? idx++ + ". " : "- ") + txt);
        });
      } else if (node.matches("table.md-table")) {
        parts.push(
          tlTableMarkdown(node),
        );
      }
    });
  });
  return parts.join("\n\n");
}
function getCurrentMarkdown() {
  return tlSourceMarkdown() ?? (window.__current_md?.trim() ? window.__current_md : buildMDFromDOM());
}
window.exportMD = function () {
  const md = buildMDFromDOM();
  const blob = new Blob([md], { type: "text/markdown" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  const basename =
    (window.__current_title || "export")
      .replace(/[\\\/:*?"<>|]+/g, "-")
      .slice(0, 80) || "export";
  a.download = basename + ".md";
  a.click();
  URL.revokeObjectURL(a.href);
  toast && toast(".md exportado");
};
function ensureMasterBlock() {
  const root = document.getElementById("root");
  if (!root) return;
  let mb = document.getElementById("masterBlock");
  if (!mb) {
    mb = document.createElement("div");
    mb.id = "masterBlock";
    mb.className = "master-block";
    root.prepend(mb);
  }
  const safeTitle = (window.__current_title || "").replace(
    /[<>&]/g,
    (s) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[s],
  );
  mb.innerHTML = `<div class="row">\n    <input id="docTitle" class="title" placeholder="Título do documento" value="${safeTitle}">\n    <button class="btn" data-action="copiar-tudo">Copiar tudo</button>\n    <button class="btn" data-action="tts">TTS On/Off</button>\n    <button class="btn" data-action="md">Exportar .md</button>\n    <button class="btn" data-action="pdf">Imprimir (PDF)</button>\n    <button class="btn" data-action="abrir-tudo">Abrir tudo</button>\n    <button class="btn" data-action="fechar-tudo">Fechar tudo</button>\n    <button class="btn" data-action="save">Salvar</button>\n  </div>`;
}
function openAll() {
  document
    .querySelectorAll("#root details.acc")
    .forEach((d) => (d.open = true));
}
function closeAll() {
  document
    .querySelectorAll("#root details.acc")
    .forEach((d) => (d.open = false));
}
async function copyAll() {
  const md = getCurrentMarkdown();
  try {
    await navigator.clipboard.writeText(md);
    toast && toast("Conteúdo copiado");
  } catch (e) {
    console.warn(e);
  }
}
function saveCurrent() {
  const md = getCurrentMarkdown();
  const titleInput = document.getElementById("docTitle");
  const title =
    (titleInput && titleInput.value.trim()) ||
    md.match(/^\s*#\s+(.+)$/m)?.[1] ||
    "Sem título";
  const now = new Date().toISOString();
  const id = "doc_" + Date.now();
  const doc = {
    id: id,
    title: title,
    md: md,
    createdAt: now,
    updatedAt: now,
    bytes: md.length,
  };
  libAdd(doc);
  localStorage.setItem("tl_last_doc_id", id);
  toast && toast("Salvo em Stacks");
}
function preprocessMD(text) {
  const lines = String(text || "")
    .replace(/\r\n?/g, "\n")
    .split("\n");
  const out = [];
  let i = 0;
  while (i < lines.length) {
    let l = lines[i];
    let norm = l.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
    if (/^\s*::aside\b/i.test(norm)) {
      l = l.replace(/^\s*::aside\b/i, "::.");
      norm = l.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
    }
    if (/^\s*::\.\s*$/.test(norm)) {
      l = "::. ";
      norm = l;
    }
    if (
      /^\s*(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*=\s*(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>\s*\{\s*$/.test(
        norm,
      )
    ) {
      const buf = [l];
      let depth = (l.match(/\{/g) || []).length - (l.match(/\}/g) || []).length;
      i++;
      while (i < lines.length) {
        buf.push(lines[i]);
        depth +=
          (lines[i].match(/\{/g) || []).length -
          (lines[i].match(/\}/g) || []).length;
        i++;
        if (depth <= 0) break;
      }
      out.push("$$");
      out.push(...buf);
      out.push("$$");
      continue;
    }
    let m = norm.match(
      /^[\"']\s*((?:export\s+)?function\s+[A-Za-z_$][\w$]*\s*\([^)]*\)\s*\{[^}]*\})\s*[\"']\s*$/,
    );
    if (m) {
      out.push("$$");
      out.push(m[1]);
      out.push("$$");
      i++;
      continue;
    }
    let m2 = norm.match(
      /^[\"']\s*((?:const|let|var)\s+[A-Za-z_$][\w$]*\s*=\s*(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>\s*(?:\{[^}]*\}|[^;]+;?))\s*[\"']\s*$/,
    );
    if (m2) {
      out.push("$$");
      out.push(m2[1]);
      out.push("$$");
      i++;
      continue;
    }
    if (
      /^\s*(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*=\s*(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>\s*(?:\{[^}]*\}|[^;]+;?)\s*$/.test(
        norm,
      )
    ) {
      out.push("$$");
      out.push(l);
      out.push("$$");
      i++;
      continue;
    }
    out.push(l);
    i++;
  }
  return out.join("\n");
}
(function () {
  if (typeof window.autoBuild === "function") {
    const __orig = window.autoBuild;
    window.autoBuild = function (text) {
      text = preprocessMD(text || "");
      window.__current_md = text;
      window.__current_title =
        (text.match(/^\s*#\s+(.+)$/m) || [])[1] || document.title || "";
      __orig(text);
      ensureMasterBlock();
    };
  }
  if (typeof window.autoBuildNested === "function") {
    const __origN = window.autoBuildNested;
    window.autoBuildNested = function (text) {
      text = preprocessMD(text || "");
      window.__current_md = text;
      window.__current_title =
        (text.match(/^\s*#\s+(.+)$/m) || [])[1] || document.title || "";
      __origN(text);
      ensureMasterBlock();
    };
  }
})();
function renderWelcome() {
  const name =
    localStorage.getItem("tl_user_name") ||
    localStorage.getItem("di_userName") ||
    "";
  const root = document.getElementById("root");
  const stacks = libLoad();
  const cards = stacks
    .map((d) => {
      const a = analyzeMD(d.md);
      const dt = new Date(
        d.updatedAt || d.createdAt || Date.now(),
      ).toLocaleString();
      return `\n    <div class="stack-card">\n      <h4>${escapeHtml(d.title || "Sem título")}</h4>\n      <div class="meta">${dt} · ${a.words} palavras</div>\n      <div class="row">\n        <button class="btn" data-action="open-doc" data-id="${d.id}">Abrir</button>\n        <button class="btn" data-action="rename-doc" data-id="${d.id}">Renomear</button>\n        <button class="btn" data-action="analisar-doc" data-id="${d.id}">Analisar</button>\n        <button class="btn" data-action="md-doc" data-id="${d.id}">Exportar .md</button>\n        <button class="btn" data-action="del-doc" data-id="${d.id}">Excluir</button>\n      </div>\n    </div>`;
    })
    .join("");
  root.innerHTML = `\n  <details class="acc" open>\n    <summary><span class="chev"></span><h2>👋 Boas‑vindas${name ? ", " + escapeHtml(name) : ""}</h2></summary>\n    <div class="sec">\n      <div class="welcome">\n        <div class="row" style="gap:8px;align-items:center;">\n          <input id="welcomeName" class="field" placeholder="Seu nome" value="${escapeHtml(name)}"/>\n          <button class="btn" data-action="save-name">Salvar nome</button>\n          <button class="btn" data-action="importar">Enviar Documento</button>\n          <div class="tl-gerardo-entry"><button class="btn" data-action="demo" title="Gerar demo">Gerardo 369</button><button type="button" class="ge-open">Gerardo Editor</button></div>\n          <button class="btn" data-action="nested">Gerar (aninhado)</button>\n          <button class="btn" data-action="md">Exportar .md</button>\n          <button class="btn" data-action="pdf">Imprimir (PDF)</button>\n          <button class="btn" data-action="reading">Modo Leitura</button>\n          <button class="btn" data-action="theme">Trocar Tema</button>\n        </div>\n        <div class="small" style="margin-top:8px">Stacks salvos no dispositivo:</div>\n        <div class="stack-grid">${cards || '<div class="small" style="opacity:.8">Sem documentos salvos ainda.</div>'}</div>\n      </div>\n    </div>\n  </details>`;
}
window.ACTIONS = window.ACTIONS || {};
Object.assign(ACTIONS, {
  back() {
    try {
      if (history.length > 1) {
        history.back();
      } else {
        renderWelcome();
      }
    } catch (e) {
      renderWelcome();
    }
  },
  "abrir-tudo"() {
    openAll();
  },
  "fechar-tudo"() {
    closeAll();
  },
  "copiar-tudo"() {
    copyAll();
  },
  save() {
    saveCurrent();
  },
  "open-doc"(el) {
    const id = el?.dataset?.id;
    const doc = libLoad().find((d) => d.id === id);
    if (!doc) return;
    autoBuild(doc.md);
  },
  "del-doc"(el) {
    const id = el?.dataset?.id;
    libDel(id);
    renderWelcome();
    toast && toast("Documento removido");
  },
  "rename-doc"(el) {
    const id = el?.dataset?.id;
    const doc = libLoad().find((d) => d.id === id);
    if (!doc) return;
    const novo = prompt("Novo título", doc.title) || "";
    if (novo.trim()) {
      libUpdate(id, {
        title: novo.trim(),
        updatedAt: new Date().toISOString(),
      });
      renderWelcome();
      toast && toast("Renomeado");
    }
  },
  "analisar-doc"(el) {
    const id = el?.dataset?.id;
    const doc = libLoad().find((d) => d.id === id);
    if (!doc) return;
    const a = analyzeMD(doc.md);
    toast &&
      toast(
        `Palavras: ${a.words} · H1+: ${a.headings} · Código: ${a.code} · Citações: ${a.quotes}`,
      );
  },
  "md-doc"(el) {
    const id = el?.dataset?.id;
    const doc = libLoad().find((d) => d.id === id);
    if (!doc) return;
    const blob = new Blob([doc.md], { type: "text/markdown" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = (doc.title || "documento") + ".md";
    a.click();
    URL.revokeObjectURL(a.href);
  },
  "save-name"() {
    const el = document.getElementById("welcomeName");
    const v = ((el && el.value) || "").trim();
    if (v) {
      localStorage.setItem("tl_user_name", v);
      toast && toast("Nome salvo");
    } else {
      localStorage.removeItem("tl_user_name");
      toast && toast("Nome limpo");
    }
    renderWelcome();
  },
  home() {
    renderWelcome();
  },
  welcome() {
    renderWelcome();
  },
});
document.addEventListener("DOMContentLoaded", () => {
  renderWelcome();
});


// ===== SCRIPT 6 / 62 =====
(()=>{"use strict";const $=(q,r=document)=>r.querySelector(q);function ensureHomeInMaster(){const area=$("#masterActions");if(!area)return;if(!area.querySelector('[data-act="home"]')){const b=document.createElement("button");b.className="chip";b.textContent="Home";b.dataset.act="home";area.insertBefore(b,area.firstChild)}const block=$("#masterBlock")||document;if(!block.dataset.boundHomeAct){block.dataset.boundHomeAct="1";block.addEventListener("click",e=>{const t=e.target.closest('[data-act="home"]');if(!t)return;if(window.ACTIONS&&typeof ACTIONS.home==="function"){ACTIONS.home();return}const acc=$("#stackHost details.acc")||$("#stackHost");if(acc){try{acc.open=true}catch{}acc.scrollIntoView({behavior:"smooth",block:"start"})}else window.scrollTo({top:0,behavior:"smooth"})},true)}}document.addEventListener("DOMContentLoaded",ensureHomeInMaster)})();

// ===== SCRIPT 7 / 62 =====
window.FAB_MINI=window.FAB_MINI||{mode:"replace",include_back:false,labels:{autogerar:"Auto‑Gerar",pdf:"PDF",tts:"TTS",home:"Home",back:"Voltar"},autogerar:{before:null,run:null}};

// ===== SCRIPT 8 / 62 =====
(()=>{"use strict";const $=(q,r=document)=>r.querySelector(q);const ARQ=window.ARQ||(window.ARQ={current:(localStorage.getItem("tl_arq")||"madeira").toLowerCase(),map:{madeira:{a:"#36f6a2",b:"#00ffa8",name:"Madeira"},agua:{a:"#67e6ff",b:"#3bd3ff",name:"Água"},fogo:{a:"#ff7a00",b:"#ff3366",name:"Fogo"},terra:{a:"#c8a46e",b:"#8a6c3d",name:"Terra"},metal:{a:"#dfe7ff",b:"#a0b7ff",name:"Metal"}}});function applyArq(name){name=(name||"").toLowerCase();const cfg=ARQ.map[name]||ARQ.map.madeira;ARQ.current=name in ARQ.map?name:"madeira";localStorage.setItem("tl_arq",ARQ.current);const root=document.documentElement;root.style.setProperty("--orb-a",cfg.a);root.style.setProperty("--orb-b",cfg.b);document.body.dataset.arq=ARQ.current;if(window.toast)toast("Arquétipo: "+(cfg.name||name));window.dispatchEvent(new CustomEvent("archetypechange",{detail:{name:ARQ.current,colors:cfg}}))}function ensureOrb(){const fab=$("#fab");if(!fab)return;let orb=$("#orb2d");if(!orb){orb=document.createElement("button");orb.id="orb2d";orb.title="Abrir apps";fab.appendChild(orb)}orb.classList.add("orb");orb.type="button";orb.setAttribute("aria-label","Abrir apps");let picker=$("#orb-picker");if(!picker){picker=document.createElement("div");picker.id="orb-picker";picker.innerHTML=`\n      <button class="chip" data-arq="madeira">Madeira</button>\n      <button class="chip" data-arq="agua">Água</button>\n      <button class="chip" data-arq="fogo">Fogo</button>\n      <button class="chip" data-arq="terra">Terra</button>\n      <button class="chip" data-arq="metal">Metal</button>\n    `;fab.appendChild(picker)}orb.addEventListener("click",()=>fab.classList.toggle("open"));let pressTimer=null;orb.addEventListener("pointerdown",()=>{clearTimeout(pressTimer);pressTimer=setTimeout(()=>fab.classList.toggle("show-picker"),500)});["pointerup","pointerleave","pointercancel"].forEach(evt=>orb.addEventListener(evt,()=>clearTimeout(pressTimer)));picker.addEventListener("click",e=>{const b=e.target.closest("[data-arq]");if(!b)return;applyArq(b.dataset.arq);fab.classList.remove("show-picker")})}document.addEventListener("DOMContentLoaded",()=>{ensureOrb();applyArq(ARQ.current)});window.ARQ=Object.assign(ARQ,{set:applyArq,cycle(){const list=Object.keys(ARQ.map);const i=Math.max(0,list.indexOf(ARQ.current));const next=list[(i+1)%list.length];applyArq(next)}})})();

// ===== SCRIPT 9 / 62 =====
(()=>{"use strict";const $=(q,r=document)=>r.querySelector(q);const HERBIE=window.HERBIE||(window.HERBIE={preset:(localStorage.getItem("herbiePreset")||"blue").toLowerCase(),presets:{blue:{a:"#67e6ff",b:"#3bd3ff",name:"Blue"},gold:{a:"#f7d774",b:"#ffcc55",name:"Gold"},thermal:{a:"#ff7a00",b:"#ff3366",name:"Thermal"}},setPreset(name){name=(name||"").toLowerCase();const p=this.presets[name]||this.presets.blue;this.preset=name in this.presets?name:"blue";localStorage.setItem("herbiePreset",this.preset);const root=document.documentElement;root.style.setProperty("--orb-a",p.a);root.style.setProperty("--orb-b",p.b);window.dispatchEvent(new CustomEvent("herbiechange",{detail:{name:this.preset,colors:p}}));if(window.toast)toast("Preset: "+(p.name||name))},setButtonsOpacity(v){const val=Math.max(.2,Math.min(1,Number(v)||.92));document.documentElement.style.setProperty("--fab-btn-opacity",String(val));localStorage.setItem("herbieBtnOpacity",String(val))},cyclePresets(){const list=Object.keys(this.presets);const i=list.indexOf(this.preset);this.setPreset(list[(i+1)%list.length])}});function enhancePicker(){const fab=$("#fab");if(!fab)return;let picker=$("#orb-picker");if(!picker)return;if(!picker.querySelector(".row-presets")){const row=document.createElement("div");row.className="row-presets";row.style.marginTop="6px";row.innerHTML=`\n      <button class="chip" data-preset="blue">Blue</button>\n      <button class="chip" data-preset="gold">Gold</button>\n      <button class="chip" data-preset="thermal">Thermal</button>`;picker.appendChild(row);picker.addEventListener("click",e=>{const b=e.target.closest("[data-preset]");if(!b)return;HERBIE.setPreset(b.dataset.preset);fab.classList.remove("show-picker")})}}document.addEventListener("DOMContentLoaded",()=>{const savedOpacity=parseFloat(localStorage.getItem("herbieBtnOpacity")||"0");if(savedOpacity>0){HERBIE.setButtonsOpacity(savedOpacity)}enhancePicker();HERBIE.setPreset(HERBIE.preset)});window.HERBIE=HERBIE})();

// ===== SCRIPT 10 / 62 =====
(()=>{"use strict";const $=(q,r=document)=>r.querySelector(q);const RX_RAW_OPEN=/^\s*<\s*(div|figure|iframe|video|audio|svg|object|embed|table|section|article|img|pre|code|details|blockquote)\b/i;const RX_RAW_SELF=/^\s*<(img|hr|br|embed|source|track|col|meta|link)\b[^>]*\/?>\s*$/i;const RX_DIVIDER=/^\s*(?:---|\*\*\*)\s*$/;const RX_HEADING=/^\s*(#{1,6})\s+(.+)$/;const RX_CALL=/^\s*(::(?:info|warn|tip|note|meta|ritual|success|danger|aside|question)|::\.|:|\?)\s+(.*)$/i;function appendRaw(to,html){const tmp=document.createElement("div");tmp.innerHTML=html;[...tmp.childNodes].forEach(n=>to.appendChild(n))}function rawAwareBuild(text){const root=$("#root");if(!root)return;root.innerHTML="";const lines=String(text||"").replace(/\r\n?/g,"\n").split("\n");let i=0,sec=null,blocks=0,sawH=false;function newSection(title){const det=document.createElement("details");det.className="acc";det.open=false;const sum=document.createElement("summary");sum.innerHTML=`<span class="chev"></span><h2>${title||"Seção"}</h2>`;const cont=document.createElement("div");cont.className="sec";det.append(sum,cont);root.appendChild(det);sec=det;blocks=0}function ensureSection(){if(!sec)newSection("Seção 1");if(blocks>=14)newSection(sec.querySelector("h2").textContent+" (cont.)")}function push(el){ensureSection();sec.lastChild.appendChild(el);blocks++}const flush=buf=>{if(!buf.length)return;const s=buf.join(" ").trim();if(/^\s*</.test(s)&&RX_RAW_OPEN.test(s)){const d=document.createElement("div");appendRaw(d,s);push(d)}else{const p=document.createElement("p");p.innerHTML=window.inlineMD?window.inlineMD(s):s;push(p)}buf.length=0};while(i<lines.length){const line=lines[i];if(RX_DIVIDER.test(line)){flush([]);newSection();i++;continue}const mH=line.match(RX_HEADING);if(mH){flush([]);newSection(mH[2].trim());sawH=true;i++;continue}const mC=line.match(RX_CALL);if(mC){flush([]);let marker=(mC[1]||"").toLowerCase();let kind;if(marker==="::."){kind="aside"}else if(marker===":"){kind="note"}else if(marker==="?"){kind="question"}else{if(marker.startsWith("::")){marker=marker.slice(2)}kind=marker||"note"}const div=document.createElement("div");div.className=`callout ${kind} copyable`;div.innerHTML=`<button type="button" class="copy-hint" contenteditable="false">Copiar</button>`+(window.inlineMD?window.inlineMD(mC[2]):mC[2]);push(div);i++;continue}if(/^\s*<iframe\b/i.test(line)){const media=LVReadIframeAt(lines,i);if(media){push(media.node);i=media.end;continue}const literal=document.createElement("p");literal.textContent=line;push(literal);i++;continue}if(RX_RAW_OPEN.test(line)){let tag=(line.match(RX_RAW_OPEN)||[])[1]||"div";const rxClose=new RegExp(`</\\s*${tag}\\s*>`,"i");const buf=[line];i++;if(!rxClose.test(line)&&!RX_RAW_SELF.test(line)){while(i<lines.length&&!rxClose.test(lines[i])&&!RX_RAW_SELF.test(lines[i])){buf.push(lines[i]);i++}if(i<lines.length){buf.push(lines[i]);i++}}const d=document.createElement("div");appendRaw(d,buf.join("\n"));push(d);continue}const mOpen=line.match(/^\s*(?:```|''')\s*([\w-]+)?\s*$/);if(mOpen){const lang=(mOpen[1]||"").toLowerCase();i++;const code=[];while(i<lines.length&&!/^\s*(?:```|''')+\s*$/.test(lines[i])){code.push(lines[i]);i++}if(i<lines.length)i++;const pre=document.createElement("pre");pre.className="md-code copyable";const hint=document.createElement("button");hint.type="button";hint.contentEditable="false";hint.className="copy-hint";hint.textContent="Copiar";const c=document.createElement("code");if(lang)c.className="lang-"+lang;c.textContent=code.join("\n");pre.append(hint,c);push(pre);continue}if(line.trim()===""){flush([]);i++;continue}const acc=[];acc.push(line.trim());i++;while(i<lines.length&&lines[i].trim()!==""){if(RX_HEADING.test(lines[i])||RX_DIVIDER.test(lines[i])||RX_CALL.test(lines[i])||RX_RAW_OPEN.test(lines[i]))break;acc.push(lines[i].trim());i++}flush(acc)}if(!sawH){const h=root.querySelector("details.acc summary h2");if(h&&(!h.textContent||/^Seção/.test(h.textContent)))h.textContent="Documento"}root.querySelectorAll("details.acc").forEach((d,idx)=>{const cap=d.querySelector("figcaption");const h=d.querySelector("summary h2");if(cap&&h&&/^Se/i.test(h.textContent||""))h.textContent=cap.textContent.trim();if(!cap&&h&&/^Se/i.test(h.textContent||""))h.textContent=idx===0?"Visão":`Bloco ${idx+1}`})}(function(){const orig=window.autoBuild;if(typeof orig!=="function"||orig.__rawAwareWrapped)return;window.autoBuild=function(text){try{const hasRaw=LVHasOtherRaw(text);if(hasRaw){return rawAwareBuild(text)}}catch{}return orig(text)};window.autoBuild.__rawAwareWrapped=true})()})();

// ===== SCRIPT 11 / 62 =====
(()=>{"use strict";const $=(q,r=document)=>r.querySelector(q);function getActiveRoot(){const picks=['[data-pane="active"]',".stack .doc.active",".pane.active","#renderOut","#mdOut","#viewer","#content","#root","main","article"];for(const sel of picks){const el=$(sel);if(el)return el}return document.body}async function runKaTeXActive(){try{const call=root=>{if(typeof window.KaTeXRender==="function")return window.KaTeXRender(root);if(typeof window.renderMathInElement==="function"){window.renderMathInElement(root||document.body,{delimiters:[{left:"$$",right:"$$",display:true},{left:"\\[",right:"\\]",display:true},{left:"$",right:"$",display:false},{left:"\\(",right:"\\)",display:false}],throwOnError:false,ignoredTags:["script","noscript","style","textarea","code","pre"]})}};await call(getActiveRoot());(window.toast||console.log)("Σ KaTeX: render no painel ativo ✓")}catch(e){console.warn("[FAB_KATEX]",e);(window.toast||console.warn)("Falha ao renderizar KaTeX")}}function ensureAction(){window.ACTIONS=window.ACTIONS||{};if(typeof window.ACTIONS.katex!=="function"){window.ACTIONS.katex=()=>runKaTeXActive()}}function ensureFabButton(){const menu=document.querySelector("#fab .menu");if(!menu)return;if(menu.querySelector('[data-action="katex"]'))return;const b=document.createElement("button");b.className="btn";b.dataset.action="katex";b.title="Render KaTeX (painel ativo)";b.textContent="Σ KaTeX";menu.appendChild(b)}function bindFabClicks(){const menu=document.querySelector("#fab .menu");if(!menu||menu.dataset.kxBound)return;menu.dataset.kxBound="1";menu.addEventListener("click",e=>{const t=e.target.closest('[data-action="katex"]');if(!t)return;e.preventDefault();ensureAction();window.ACTIONS.katex()},true)}function watchFab(){const container=document.querySelector("#fab");if(!container||container.__kxObs)return;const obs=new MutationObserver(()=>{ensureAction();ensureFabButton();bindFabClicks()});obs.observe(container,{childList:true,subtree:true});container.__kxObs=obs}function boot(){ensureAction();ensureFabButton();bindFabClicks();watchFab()}if(document.readyState!=="loading")boot();else document.addEventListener("DOMContentLoaded",boot)})();

// ===== SCRIPT 12 / 62 =====
(()=>{"use strict";if(window.__LIST_BEAUTY_V2__)return;window.__LIST_BEAUTY_V2__=true;const q=(s,r=document)=>[...r.querySelectorAll(s)];const wrapLists=(root=document)=>{const lists=q("ul,ol",root).filter(el=>{if(el.closest("nav,menu,.no-beauty,.editor,.toolbar"))return false;if(el.classList.contains("ul-neo")||el.classList.contains("ol-neo"))return false;return true});for(const el of lists){const isOL=el.tagName==="OL";el.classList.add(isOL?"ol-neo":"ul-neo");if(!el.parentElement.classList.contains("list-card")){const wrap=document.createElement("div");wrap.className="list-card";el.replaceWith(wrap);wrap.appendChild(el)}}};const asciiScore=t=>{const box=/[─│┌┐└┘╭╮╰╯═╬╠╣╦╩]+/g,grid=/[-_=+*#\\/|]{3,}/g;const L=t.split("\n");let h=0;for(const ln of L){if(box.test(ln)||grid.test(ln)||ln.trim().startsWith("> "))h++}return h>=Math.max(2,Math.ceil(L.length*.2))};const enhanceASCII=(root=document)=>{const cand=new Set([...q("pre",root),...q('code.language-text, code[class*="language-plaintext"]',root)]);q("p",root).forEach(p=>{const x=p.innerText||"";if(x.includes("\n")&&asciiScore(x))cand.add(p)});for(const el of cand){if(el.closest(".ascii-card,.no-beauty"))continue;const txt=(el.innerText||"").trim();if(!asciiScore(txt))continue;const fig=document.createElement("figure");fig.className="ascii-card";const pre=document.createElement("pre");pre.textContent=txt;fig.appendChild(pre);if(!el.closest("pre")){const fc=document.createElement("figcaption");fc.className="ascii-cap";fc.textContent="ASCII • renderizado em bloco";fig.appendChild(fc)}el.replaceWith(fig)}};const applyDashCapsuleByAttr=(root=document)=>{q("ul.ul-neo",root).forEach(ul=>{if(ul.matches('.style-dash,[data-bullet="dash"]'))return})};const run=(ctx=document)=>{wrapLists(ctx);enhanceASCII(ctx);applyDashCapsuleByAttr(ctx)};if(window.__RENDERBUS__?.on){window.__RENDERBUS__.on("after",run,{name:"list-ascii-beauty-v2",priority:95})}else{document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>run(document)):run(document);new MutationObserver(m=>m.forEach(x=>x.addedNodes&&x.addedNodes.forEach(n=>n.nodeType===1&&run(n)))).observe(document.body,{childList:true,subtree:true})}})();

// ===== SCRIPT 13 / 62 =====


(()=>{'use strict';
const esc = s => String(s||'')
  .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

function applySetext(lines,i){
  // Detecta "Título\n=====" (H1) ou "Subtítulo\n-----" (H2)
  if(i+1 < lines.length){
    const next = lines[i+1].trim();
    if(/^=+$/.test(next)) return { level: 1, text: lines[i].trim(), skip: 2 };
    if(/^-+$/.test(next)) return { level: 2, text: lines[i].trim(), skip: 2 };
  }
  return null;
}

// ------- Flat: sobrescreve helpers do autoBuild se existirem -------
if(typeof window.autoBuild==='function'){
  const abSrc = window.autoBuild.toString();
  if(!abSrc.includes('__TITLES_PATCHED__')){
    const _autoBuild = window.autoBuild;
    window.autoBuild = function(text){
      // wrap original com Setext + escape em H2
      const lines = String(text||'').replace(/\r\n?/g,'\n').split('\n');
      let i=0, rebuilt=[];
      while(i<lines.length){
        const l = lines[i];
        const set = applySetext(lines,i);
        if(set){ // converte para ATX
          rebuilt.push('#'.repeat(set.level)+' '+set.text);
          i+=set.skip; continue;
        }
        rebuilt.push(l); i++;
      }
      // sinaliza patch
      const marker='__TITLES_PATCHED__';
      const saved = window.__current_md;
      window.__current_md = (rebuilt.join('\n'));
      const out = _autoBuild(window.__current_md);
      // corrige todos os <summary><h2> com escape
      document.querySelectorAll('#root details.acc summary h2').forEach(h=>{
        h.innerHTML = esc(h.textContent||'');
      });
      window.__current_md = saved;
      return out;
    }
  }
}

// ------- Nested: adiciona escape no momento de criar seção -------
if(typeof window.autoBuildNested==='function'){
  const __origN = window.autoBuildNested;
  window.autoBuildNested = function(text){
    const escText = t => esc(t).replace(/\s+#+\s*$/,''); // remove hashes finais
    // monkey-patch: intercepta newSectionAt com escape
    const create = (lvl, title)=>{
      const details = document.createElement('details');
      details.className='acc'; details.open=false;
      const sum=document.createElement('summary');
      sum.innerHTML='<span class="chev"></span><h2>'+ escText(title) +'</h2>';
      const cont=document.createElement('div'); cont.className='sec';
      details.append(sum, cont);
      return {details, cont};
    };
    // roda original, depois faz um passe extra pros h2 existentes
    const out = __origN(text);
    document.querySelectorAll('#root details.acc summary h2').forEach(h=>{
      h.innerHTML = esc(h.textContent||'');
    });
    return out;
  }
}
})();



// ===== SCRIPT 14 / 62 =====
(()=>{"use strict";function looksTitle(line){const t=line.trim();if(t.length<80&&/^[A-ZÁÂÃÀÉÊÍÓÔÕÚÜÇ0-9][^.!?]{2,}$/.test(t))return true;return false}function isSubtitle(line){const t=line.trim();return t.length<90&&/[:—–-]\s+/.test(t)}function bulletsNormalize(line){return line.replace(/^\s*(\d+)[\)\]]\s+/,"$1. ").replace(/^\s*[•·]\s+/,"- ")}function markdownifyPlain(text){const L=String(text||"").replace(/\r\n?/g,"\n").split("\n");if(/^\s*#\s+/.test(text))return text;let out=[],seenH1=false,i=0;while(i<L.length){let line=L[i];if(/^\s*[—–-]{6,}\s*$/.test(line)){out.push("");out.push("---");out.push("");i++;continue}if(!seenH1&&looksTitle(line)){out.push("# "+line.trim());out.push("");seenH1=true;i++;continue}if(isSubtitle(line)&&seenH1){out.push("## "+line.trim());out.push("");i++;continue}line=bulletsNormalize(line);const def=line.match(/^\s*([A-ZÁÂÃÀÉÊÍÓÔÕÚÜÇ].{1,40}):\s+(.+)$/);if(def){out.push(":"+def[1]+" — "+def[2]);i++;continue}if(/[{;}=].{0,}$/.test(line)&&(line.includes("function")||line.includes("=>"))){const buf=[line];i++;while(i<L.length&&L[i].trim()){buf.push(L[i]);i++;if(buf.length>1&&/;\s*$/.test(buf[buf.length-1]))break}out.push("```js");out.push(...buf);out.push("```");out.push("");continue}out.push(line);i++}return out.join("\n")}if(typeof window.preprocessMD==="function"){const __orig=window.preprocessMD;window.preprocessMD=function(text){let t=String(text||"");const lacksHeaders=!/^\s*#{1,6}\s+/m.test(t)&&!/^\s*\S+\n[-=]{3,}\s*$/m.test(t);const manyWords=(t.match(/\S+/g)||[]).length>40;if(lacksHeaders&&manyWords)t=markdownifyPlain(t);return __orig(t)}}})();

// ===== SCRIPT 15 / 62 =====
(()=>{"use strict";const STYLE_ID="INLINE_CSS_RENDER_SAFE_V2";function appendSafe(css){if(!css||!css.trim())return;let s=document.getElementById(STYLE_ID);if(!s){s=document.createElement("style");s.id=STYLE_ID;document.head.appendChild(s)}s.appendChild(document.createTextNode("\n"+css))}window.CSS_INNER_SAFE={applyFromDOM(root=document){let css="";root.querySelectorAll("style[data-inline]").forEach(el=>{const t=(el.textContent||"").trim();if(t)css+="\n"+t});appendSafe(css)},applyFromHTML(html){if(!html)return;const re=/<style[^>]*\bdata-inline\b[^>]*>([\s\S]*?)<\/style>/gi;let m,css="";while(m=re.exec(html))css+="\n"+(m[1]||"");appendSafe(css)}};document.addEventListener("DOMContentLoaded",()=>CSS_INNER_SAFE.applyFromDOM())})();

// ===== SCRIPT 16 / 62 =====
(()=>{"use strict";function loadOnceCSS(href,id){return new Promise(ok=>{if(document.getElementById(id))return ok();const l=document.createElement("link");l.id=id;l.rel="stylesheet";l.href=href;l.onload=ok;document.head.appendChild(l)})}function loadOnceJS(src,id){return new Promise(ok=>{if(document.getElementById(id))return ok();const s=document.createElement("script");s.id=id;s.src=src;s.defer=true;s.onload=ok;document.head.appendChild(s)})}async function ensureKaTeX(){if(window.renderMathInElement)return;const CDN="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist";await loadOnceCSS(`${CDN}/katex.min.css`,"katex_css");await loadOnceJS(`${CDN}/katex.min.js`,"katex_js");await loadOnceJS(`${CDN}/contrib/auto-render.min.js`,"katex_auto_js")}async function run(root){await ensureKaTeX();if(typeof window.KaTeXRender==="function")return window.KaTeXRender(root||document.body);if(window.renderMathInElement)window.renderMathInElement(root||document.body,{delimiters:[{left:"$$",right:"$$",display:true},{left:"$begin:math:display$",right:"\\$end:math:display$",display:true},{left:"$",right:"$",display:false},{left:"$begin:math:text$",right:"\\$end:math:text$",display:false}],throwOnError:false,ignoredTags:["script","noscript","style","textarea","code","pre"]})}["autoBuild","autoBuildNested"].forEach(name=>{const f=window[name];if(typeof f==="function"&&!f.__kxKaTeXWrapped){window[name]=function(text){const out=f(text);run(document.getElementById("root"));return out};window[name].__kxKaTeXWrapped=true}})})();

// ===== SCRIPT 17 / 62 =====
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


// ===== SCRIPT 18 / 62 =====
(()=>{"use strict";if(window.__KOBLLUX_HOTFIX_BUNDLE_V1__)return;window.__KOBLLUX_HOTFIX_BUNDLE_V1__=true;const $=(q,r=document)=>r.querySelector(q);function _libLoad(){try{return JSON.parse(localStorage.getItem("tl_library_v1")||"[]")}catch{return[]}}function _libSave(arr){localStorage.setItem("tl_library_v1",JSON.stringify(arr))}function _upsertDoc(doc){const arr=_libLoad();const idx=arr.findIndex(d=>d.id===doc.id);if(idx>=0)arr[idx]=doc;else arr.unshift(doc);_libSave(arr)}async function _openText(md){window.__current_md=md||"";const builder=window.TLResumeD7?.preferredBuilder?.()||window.autoBuild;if(typeof builder==="function")builder(md)}window.exportMD=function(){const md=typeof buildMDFromDOM==="function"?buildMDFromDOM():window.__current_md||"";const blob=new Blob([md],{type:"text/markdown;charset=utf-8"});const a=document.createElement("a");const base=(window.__current_title||"export").replace(/[\\\/:*?"<>|]+/g,"-").slice(0,80)||"export";a.download=base+".md";a.href=URL.createObjectURL(blob);a.style.display="none";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1200);if(window.toast)toast(".md exportado")};const _fi=document.getElementById("fileInput");if(_fi&&!_fi.dataset._ctxFix){_fi.dataset._ctxFix="1";_fi.addEventListener("change",async e=>{const f=e.target.files?.[0];if(!f||!/\.pdf$/i.test(f.name))return;const prev=document.getElementById("filePreview");if(prev)prev.textContent="Lendo "+f.name+"...";window.__current_doc_id=null;window.__current_title=(f.name||"Documento").replace(/\.(pdf|txt|md|markdown|html|htm)$/i,"");if(/\.(pdf)$/i.test(f.name)&&window.pdfjsLib){try{const buf=await f.arrayBuffer();const pdf=await pdfjsLib.getDocument({data:buf}).promise;let txt="";for(let i=1;i<=pdf.numPages;i++){const p=await pdf.getPage(i);const c=await p.getTextContent();txt+=c.items.map(it=>it.str).join(" ")+"\n"}await _openText(txt)}catch(err){console.warn("[upload pdf] falhou:",err);await _openText("");if(window.toast)toast("Falha ao ler PDF")}}else{const txt=await f.text();await _openText(txt)}},{capture:true})}(function(){window.saveCurrent=function(){const md=typeof getCurrentMarkdown==="function"?getCurrentMarkdown():window.__current_md||"";const ti=document.getElementById("docTitle");const titleFromH1=md.match(/^\s*#\s+(.+)$/m)?.[1];const title=ti&&ti.value.trim()||titleFromH1||(window.__current_title||"Sem título");const now=(new Date).toISOString();const arr=_libLoad();const existing=arr.find(d=>d.id===window.__current_doc_id);const id=window.__current_doc_id||(self.crypto?.randomUUID?"doc_"+crypto.randomUUID():"doc_"+Date.now());const doc={id:id,title:title,md:md,bytes:md.length,createdAt:existing?.createdAt||now,updatedAt:now};_upsertDoc(doc);window.__current_doc_id=id;window.__current_title=title;localStorage.setItem("tl_last_doc_id",id);if(window.toast)toast(existing?"Atualizado em Stacks":"Salvo em Stacks")}})();if(window.ACTIONS&&!window.ACTIONS.__koblluxFixed){const _oldOpen=window.ACTIONS["open-doc"];window.ACTIONS["open-doc"]=function(el){const id=el?.dataset?.id;const doc=_libLoad().find(d=>d.id===id);if(!doc)return;window.__current_doc_id=id;window.__current_title=doc.title||"";window.__current_md=doc.md||"";_openText(doc.md)};window.ACTIONS["md-doc"]=function(el){const id=el?.dataset?.id;const doc=_libLoad().find(d=>d.id===id);if(!doc)return;const blob=new Blob([doc.md||""],{type:"text/markdown;charset=utf-8"});const a=document.createElement("a");a.download=(doc.title||"documento")+".md";a.href=URL.createObjectURL(blob);a.style.display="none";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1200)};window.ACTIONS.__koblluxFixed=true}window.forceHardRefresh=function(){(async()=>{try{const keys=await caches.keys();await Promise.all(keys.map(k=>caches.delete(k)))}catch{}if("serviceWorker"in navigator){try{const regs=await navigator.serviceWorker.getRegistrations();await Promise.all(regs.map(r=>r.unregister()))}catch{}}location.reload()})()}})();

// ===== SCRIPT 19 / 62 =====


(()=>{'use strict';
if(window.__KOBLLUX_TTS_PATCH_V1__) return;
window.__KOBLLUX_TTS_PATCH_V1__ = true;

const synth = window.speechSynthesis;
let speaking = false, paused = false;
let currentUtter = null;

/* ===== Botão ON/OFF ===== */
const fab = document.createElement('button');
fab.id = 'ttsToggle';
fab.textContent = '🔊';
fab.style.cssText = `
position:fixed;top:66px;right:16px;z-index:99999;
border:none;border-radius:50%;width:32px;height:32px;
font-size:24px;cursor:pointer;
background:linear-gradient(42deg,#0f0,#0ff);
box-shadow:0 0 12px rgba(0,255,255,.4);
`;
fab.title = 'TTS: desligado';
document.body.appendChild(fab);

/* ===== Funções ===== */
function readAll(){
  if(speaking) return;
  const area = document.querySelector('#renderArea, main, article, #book') || document.body;
  const blocks = [...area.querySelectorAll('h1,h2,h3,p,li,blockquote,section,div')]
    .map(x => x.innerText.trim()).filter(Boolean);
  if(!blocks.length){ toast?.('Nada para ler'); return; }

  speaking = true; paused = false;
  fab.style.background = 'linear-gradient(42deg,#0ff,#0f0)';
  fab.title = 'TTS: ligado';

  let i = 0;
  const readNext = ()=>{
    if(!speaking || i>=blocks.length){ stopTTS(); return; }
    const text = blocks[i];
    currentUtter = new SpeechSynthesisUtterance(text);
    currentUtter.lang = 'pt-BR';
    currentUtter.rate = 1.0;
    currentUtter.pitch = 1.0;
    currentUtter.volume = 1.0;

    const el = area.querySelectorAll('h1,h2,h3,p,li,blockquote,section,div')[i];
    if(el){ el.style.outline='2px solid #0ff'; el.scrollIntoView({behavior:'smooth',block:'center'}); }

    currentUtter.onend = ()=>{
      if(el) el.style.outline='none';
      i++; readNext();
    };
    synth.speak(currentUtter);
  };
  readNext();
}

function stopTTS(){
  if(currentUtter) synth.cancel();
  speaking = false; paused = false;
  fab.style.background = 'linear-gradient(42deg,#0f0,#0ff)';
  fab.title = 'TTS: desligado';
}

/* ===== Botão toggle ===== */
fab.addEventListener('click', ()=>{
  if(!speaking){ readAll(); }
  else{ stopTTS(); toast?.('Leitura parada'); }
});

/* ===== Teclas rápidas (opcional) ===== */
document.addEventListener('keydown', e=>{
  if(e.key==='F2'){ fab.click(); } // F2 = liga/desliga
});

})();



// ===== SCRIPT 20 / 62 =====
document.addEventListener("DOMContentLoaded",()=>{const root=document.querySelector("#reader,#app")||document.body;root.dataset.koblluxRoot="1";window.applyRGX?.(root);});

// ===== SCRIPT 21 / 62 =====
let MDGEN_GLITCH_MODE=true;let __mdgen_lastBytes=null;let __mdgen_filename=null;function tryFindTextarea(){return document.querySelector('#srcText, #src, textarea[name="src"], textarea')}function decodeBytes(ab,label){try{const dec=new TextDecoder(label||(MDGEN_GLITCH_MODE?"windows-1252":"utf-8"),{fatal:false});return dec.decode(new Uint8Array(ab))}catch(e){console.warn("Decoder falhou, fallback utf-8",e);return new TextDecoder("utf-8").decode(new Uint8Array(ab))}}function setTextarea(text){const ta=tryFindTextarea();if(!ta)return;ta.value=text;ta.focus();ta.setSelectionRange(0,Math.min(text.length,2e3))}function generateSmartMD(input,opts={}){const o=Object.assign({title:"Documento Convertido",addHeaderButtons:true,addMeta:true},opts||{});let txt=String(input||"").replace(/\r\n?/g,"\n").replace(/[“”]/g,'"').replace(/[’‘]/g,"'").replace(/'''/g,"```");if(!/^#\s/m.test(txt)){txt=`# ${o.title}\n\n`+txt}const lines=txt.split("\n"),OUT=[];let i=0;const KEY_WARN=/\b(atenç(ã|a)o|cuidado|risco|quebra|bug|perigo)\b/i;const KEY_INFO=/\b(nota|observa(ç|c)[aã]o|info|dica|lembrete)\b/i;const KEY_ASIDE=/\b(contexto|bastidor|extra|observa(ç|c)[aã]o lateral)\b/i;const KEY_OK=/\b(sucesso|ok|pronto|feito)\b/i;const KEY_Q=/\?\s*$/;function push(s){OUT.push(s)}while(i<lines.length){let line=lines[i];if(/^\s*```/.test(line)){push(line);i++;while(i<lines.length&&!/^\s*```/.test(lines[i]))push(lines[i++]);if(i<lines.length)push(lines[i++]);continue}const mFn=line.match(/^\s*["“”](.+function\s+[a-zA-Z_$][\w$]*\s*\([^)]*\)\s*\{.*\})["“”]\s*$/);if(mFn){push("```js");push(mFn[1]);push("```");i++;continue}const plain=line.trim();if(plain){if(KEY_WARN.test(plain)){push(`::warn ${plain}`);i++;continue}if(KEY_ASIDE.test(plain)){push(`::aside ${plain}`);i++;continue}if(KEY_INFO.test(plain)){push(`::info ${plain}`);i++;continue}if(KEY_OK.test(plain)){push(`: ${plain}`);i++;continue}if(KEY_Q.test(plain)){push(`? ${plain}`);i++;continue}}push(line);i++}let md=OUT.join("\n");md=md.replace(/(^|\n)::(info|warn|aside|pulse|loop)\s*\n+([^:\n>][^\n]+(?:\n(?!::(info|warn|aside|pulse|loop)\b)[^\n]+)*)/gi,(m,pre,kind,body)=>`${pre}::${kind} ${body.replace(/\s*\n\s*/g," ").trim()}`);md=md.replace(/(^|\n)\|([^\n]+)\|\n\|([ :\-|]+)\|\n((?:\|[^\n]+\|\n?)+)/g,(m,pre,headerRow,sepRow,bodyRows)=>{const headers=headerRow.split("|").map(s=>s.trim());let keyIdx=-1;for(let i=0;i<headers.length;i++){const h=headers[i];if(/\(key\)|\[key\]|\*$/i.test(h)||/\b(chave|key)\b/i.test(h)){keyIdx=i;headers[i]=h.replace(/\s*(\(key\)|\[key\]|\*)\s*$/i,"");break}}const body=bodyRows.trim().split("\n").map(r=>r.trim()).filter(Boolean).map(r=>{const cells=r.replace(/^\|/,"").replace(/\|$/,"").split("|").map(s=>s.trim());if(keyIdx>=0&&keyIdx<cells.length){const c=cells[keyIdx];cells[keyIdx]=/^\(.*\)$/.test(c)?c:`(${c})`}return"- | "+cells.join(" | ")+" |"}).join("\n");return`${pre}|${headers.join(" | ")}|\n|${sepRow}|\n${body}\n`});if(o.addHeaderButtons){md=md.replace(/^#\s+.+$/m,h1=>`${h1}\n\n[[btn:gerar|Gerar]] [[btn:nested|Gerar (aninhado)]] [[btn:md|Salvar .md]] [[btn:pdf|Imprimir PDF]]\n`)}if(o.addMeta){md+=`\n\n::aside Documento gerado por MD Smart Generator (BUGADÃO v3)`}return md}function installExportMD_ListTable(){if(window.exportMD)return;window.exportMD=function(){const root=document.getElementById("root");if(!root){alert("Sem root");return}const parts=[];root.querySelectorAll("details.acc").forEach((d,secIdx)=>{const h=d.querySelector("summary h2");if(h){const mark="#".repeat(secIdx===0?1:2);parts.push(`${mark} ${h.textContent.trim()}`)}(window.TLMonadaD7?.contentNodes(d.querySelector(":scope > .sec"))||d.querySelectorAll(":scope > .sec > *")).forEach(el=>{if(el.matches("p"))parts.push(el.innerText.replace("Copiar","").trim());else if(el.matches("blockquote"))parts.push("> "+el.innerText.replace("Copiar","").trim());else if(el.matches(".callout")){const t=el.className.match(/\b(info|warn|aside|question|tip|note|success|danger|aside|question)\b/);const kind=t?t[1]==="note"?":":t[1]==="question"?"?":t[1]==="aside"?"::aside":"::"+t[1]:": ";parts.push(`${kind} `+el.innerText.replace("Copiar","").trim())}else if(el.matches("pre.md-code")){const code=el.querySelector("code")?.textContent||"";parts.push("```\n"+code+"\n```")}else if(el.matches("table.md-table")){parts.push(tlTableMarkdown(el,true))}else if(el.matches("ul,ol")){el.querySelectorAll("li").forEach(li=>parts.push("- "+li.innerText.trim()))}})});const blob=new Blob([parts.join("\n\n")],{type:"text/markdown"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="export_listTable.md";a.click();URL.revokeObjectURL(a.href);(window.toast||console.log)(".md exportado (lista-tabela)")}}function installUploadStagingBugadao(opts={}){const o=Object.assign({inputSelector:"input[type=file], #upload, #fileUpload, .upload-input"},opts||{});const inputs=Array.from(document.querySelectorAll(o.inputSelector));const ta=tryFindTextarea();inputs.forEach(inp=>{if(inp.dataset.mdgenUpload==="1")return;inp.dataset.mdgenUpload="1";inp.addEventListener("change",ev=>{const f=ev.target.files&&ev.target.files[0];if(!f)return;__mdgen_filename=f.name;const reader=new FileReader;reader.readAsArrayBuffer(f);reader.onload=()=>{__mdgen_lastBytes=reader.result;const text=decodeBytes(__mdgen_lastBytes,MDGEN_GLITCH_MODE?"windows-1252":"utf-8");setTextarea(text);(window.toast||console.log)(`Upload carregado no input (staging, ${MDGEN_GLITCH_MODE?"GLITCH 1252":"UTF-8"})`)}},false)})}function mountMDGeneratorUI(){const tab=document.querySelector("#tab-text")||document.body;if(tab.querySelector(".btn-converter"))return;const ta=tryFindTextarea();const bar=document.createElement("div");bar.style.display="flex";bar.style.gap="8px";bar.style.marginTop="8px";bar.style.flexWrap="wrap";const b1=document.createElement("button");b1.className="btn btn-converter";b1.textContent="Converter → MD";b1.onclick=()=>{const raw=ta&&ta.value?ta.value:"";const md=generateSmartMD(raw||"# Documento\n\nTexto aqui...");if(ta){ta.value=md;ta.focus();ta.setSelectionRange(0,md.length)}(window.toast||console.log)("Texto convertido para MD")};const b2=document.createElement("button");b2.className="btn btn-gen-inteligente";b2.textContent="Converter+Gerar";b2.onclick=()=>{const raw=ta&&ta.value?ta.value:"";const md=generateSmartMD(raw||"# Documento\n\nTexto aqui...");if(typeof window.autoBuild==="function"){window.autoBuild(md);(window.toast||console.log)("Convertido e renderizado (ARN)")}else{alert(md)}};const wrap=document.createElement("label");wrap.style.display="inline-flex";wrap.style.alignItems="center";wrap.style.gap="6px";const cb=document.createElement("input");cb.type="checkbox";cb.checked=true;cb.title="Glitch Mode (windows-1252)";const sp=document.createElement("span");sp.textContent="😵‍💫 Glitch Mode";cb.onchange=()=>{MDGEN_GLITCH_MODE=cb.checked;if(__mdgen_lastBytes){const text=decodeBytes(__mdgen_lastBytes,MDGEN_GLITCH_MODE?"windows-1252":"utf-8");setTextarea(text);(window.toast||console.log)(`Re-decodificado ${__mdgen_filename||""} → ${MDGEN_GLITCH_MODE?"GLITCH 1252":"UTF-8"}`)}};wrap.appendChild(cb);wrap.appendChild(sp);bar.appendChild(b1);bar.appendChild(b2);bar.appendChild(wrap);tab.appendChild(bar)}function autoMountBugadao(){mountMDGeneratorUI();installUploadStagingBugadao();installExportMD_ListTable();console.info("[MD Smart Generator · BUGADÃO v3] pronto.")}window.addEventListener("DOMContentLoaded",autoMountBugadao);

// ===== SCRIPT 22 / 62 =====


(()=>{ // IIFE – instala somente uma vez
  if(window.__KOB_TTS_V2_ACTIVE){ console.debug('[KOBLLUX TTS] já ativo'); return; }
  window.__KOB_TTS_V2_ACTIVE = true;

  const DOCKED = true;          // true = dock vertical fixo
  const DRAG_ENABLED = true;    // arrastar e lembrar posição
  const POS_KEY = 'kob_tts_dock_pos_v1';

  // ——— Mitigar conflito com TTS antigo ———
  try{
    if('speechSynthesis' in window){ window.speechSynthesis.cancel(); }
    if(window.__tts && typeof window.__tts.stop === 'function'){ try{ window.__tts.stop(); }catch(e){} }
    window.__tts = { set:()=>{}, speak:()=>{}, stop:()=>{} }; // no-op legacy
  }catch(e){}

  const synth = ('speechSynthesis' in window) ? window.speechSynthesis : null;
  if(!synth){ console.warn('[KOBLLUX TTS] SpeechSynthesis não disponível'); return; }

  // ——— Seletores tolerantes para raiz renderizada/analisada ———
  const ROOT_SELECTORS = ['#root','[data-analyzer-output]','.analyzer-output','#render','main','.content'];
  const getRoot = ()=> {
    for(const sel of ROOT_SELECTORS){
      const el = document.querySelector(sel);
      if(el) return el;
    }
    return document.body;
  };

  // ——— UI ———
  const ensurePanel = ()=>{
    let wrap = document.querySelector('.kob-tts-panel');
    let btnT = document.getElementById('btn-tts');
    let btnS = document.getElementById('btn-tts-sel');
    let btnX = document.getElementById('btn-tts-stop');
    let btnPrev = document.getElementById('btn-tts-prev');
    let btnNext = document.getElementById('btn-tts-next');
    let status = document.querySelector('[data-tts-status]');

    if(!(btnT && btnS && btnX && status)){
      wrap = document.createElement('div');
      wrap.className = 'kob-tts-panel' + (DOCKED ? ' is-dock' : '');
      wrap.innerHTML = DOCKED
        ? `
          <button id="btn-tts"       type="button" title="Ativar/Desativar leitura contínua" aria-pressed="false">🔊</button>
          <button id="btn-tts-prev"  type="button" title="Bloco anterior">◀</button>
          <button id="btn-tts-next"  type="button" title="Próximo bloco">▶</button>
          <button id="btn-tts-sel"   type="button" title="Ler apenas seleção">✂︎</button>
          <button id="btn-tts-stop"  type="button" title="Parar voz">■</button>
          <small data-tts-status>Pronto.</small>
        `
        : `
          <button id="btn-tts"       type="button" title="Ativar/Desativar leitura contínua">Voz: Off</button>
          <button id="btn-tts-prev"  type="button" title="Bloco anterior">◀</button>
          <button id="btn-tts-next"  type="button" title="Próximo bloco">▶</button>
          <button id="btn-tts-sel"   type="button" title="Ler apenas seleção">Ler seleção</button>
          <button id="btn-tts-stop"  type="button" title="Parar voz">Parar</button>
          <small data-tts-status>Pronto.</small>
        `;
      document.body.appendChild(wrap);
      btnT   = wrap.querySelector('#btn-tts');
      btnS   = wrap.querySelector('#btn-tts-sel');
      btnX   = wrap.querySelector('#btn-tts-stop');
      btnPrev= wrap.querySelector('#btn-tts-prev');
      btnNext= wrap.querySelector('#btn-tts-next');
      status = wrap.querySelector('[data-tts-status]');
    }else if(DOCKED){
      const w = btnT.closest('.kob-tts-panel'); if(w) w.classList.add('is-dock');
      btnT.textContent='🔊'; if(btnPrev) btnPrev.textContent='◀'; if(btnNext) btnNext.textContent='▶';
      btnS.textContent='✂︎'; btnX.textContent='■';
    }

    return {wrap, btnT, btnS, btnX, btnPrev, btnNext, status};
  };

  // ——— Toast seguro ———
  const toastSafe = (msg)=> { try{ if(typeof window.toast==='function') window.toast(msg); }catch(e){} };

  // ——— Voz ———
  let voice = null;
  const pickVoice = ()=>{
    const vs = synth.getVoices() || [];
    return vs.find(v=>/pt[-_]BR/i.test(v.lang))
        || vs.find(v=>/pt/i.test(v.lang))
        || vs[0] || null;
  };
  const ensureVoice = ()=> { if(!voice) voice = pickVoice(); };
  synth.onvoiceschanged = ()=> { if(!voice) voice = pickVoice(); };

  // ——— Estado TTS ———
  let blocks = [];        // [{ node, text }]
  let currentIndex = 0;
  let speaking = false;
  let utterance = null;
  let errorStreak = 0;
  const MAX_ERRORS = 3;

  // ——— Utils ———
  const setLabel = (btn, on)=>{
    if(!btn) return;
    if(DOCKED){ btn.setAttribute('aria-pressed', on ? 'true' : 'false'); btn.textContent = '🔊'; }
    else{ btn.textContent = 'Voz: ' + (on ? 'On' : 'Off'); }
  };
  const setStatus = (el, txt)=> { if(el) el.textContent = txt; };
  const clearHighlight = ()=> document.querySelectorAll('[data-tts-current]').forEach(el=>el.removeAttribute('data-tts-current'));
  const highlightCurrent = ()=>{
    clearHighlight();
    if(!blocks.length) return;
    const b = blocks[currentIndex]; if(!b || !b.node) return;
    b.node.setAttribute('data-tts-current','true');
    try{ b.node.scrollIntoView({behavior:'smooth', block:'center'});}catch(e){}
  };

  const BUILD_NODE_SEL = [
    'h1','h2','h3','h4','h5','h6',
    'p','li','blockquote','.callout',
    'pre.md-code','codeblock','table.md-table td','table.md-table th'
  ].join(',');

  const buildBlocksFromDOM = ()=>{
    const root = getRoot();
    const nodes = root.querySelectorAll(BUILD_NODE_SEL);
    const list = [];
    nodes.forEach(node=>{
      let text = (node.innerText || '').replace(/\bCopiar\b/g,'').trim();
      if(!text) return;
      list.push({ node, text });
    });
    blocks = list;
    currentIndex = 0;
    errorStreak = 0;
    setStatus(ui.status, blocks.length ? `TTS pronto: ${blocks.length} blocos.` : 'Nenhum bloco válido.');
    if(blocks.length) toastSafe('TTS pronto: ' + blocks.length + ' blocos');
  };

  const stopInternal = ()=>{
    speaking = false; errorStreak = 0;
    try{ synth.cancel(); }catch(e){}
    if(utterance){ try{ utterance.onend=null; utterance.onerror=null; }catch(e){}; utterance=null; }
    clearHighlight(); setLabel(ui.btnT, false); setStatus(ui.status, 'TTS parado.');
  };

  const speakCurrent = ()=>{
    if(!blocks.length) buildBlocksFromDOM();
    if(!blocks.length){ stopInternal(); return; }

    if(currentIndex < 0) currentIndex = 0;
    if(currentIndex >= blocks.length){ stopInternal(); toastSafe('Fim dos blocos'); return; }

    const b = blocks[currentIndex];
    if(!b || !b.text || !b.text.trim()){
      errorStreak++;
      if(errorStreak > MAX_ERRORS){ toastSafe('Muitos blocos vazios/erro. Pausado.'); stopInternal(); return; }
      currentIndex++; speakCurrent(); return;
    }

    try{ synth.cancel(); }catch(e){}
    ensureVoice();

    utterance = new SpeechSynthesisUtterance(b.text.trim());
    if(voice) utterance.voice = voice;
    utterance.lang = (voice && voice.lang) || 'pt-BR';
    utterance.rate = 1.0; utterance.pitch = 1.0; utterance.volume = 1.0;

    utterance.onend   = ()=>{ if(!speaking) return; currentIndex++; speakCurrent(); };
    utterance.onerror = ()=>{ if(!speaking) return; errorStreak++; (errorStreak>MAX_ERRORS)?(toastSafe('Erros seguidos. Pausado.'), stopInternal()):(currentIndex++, speakCurrent()); };

    highlightCurrent();
    setStatus(ui.status, `Lendo ${currentIndex+1}/${blocks.length}…`);
    synth.speak(utterance);
  };

  // ——— Controles ———
  const toggle = ()=>{
    if(speaking){ stopInternal(); toastSafe('Voz desativada'); return; }
    speaking = true; setLabel(ui.btnT, true);
    if(!blocks.length) buildBlocksFromDOM();
    speakCurrent(); toastSafe('Voz ativada');
  };
  const speakSelection = ()=>{
    const text = (window.getSelection && String(window.getSelection())) || '';
    const t = text.trim();
    if(!t){ toastSafe('Selecione um trecho primeiro'); return; }
    ensureVoice(); try{ synth.cancel(); }catch(e){}
    const u = new SpeechSynthesisUtterance(t);
    if(voice) u.voice = voice;
    u.lang = (voice && voice.lang) || 'pt-BR';
    u.rate = 1.0; u.pitch = 1.0; u.volume = 1.0;
    synth.speak(u);
  };
  const nextBlock = ()=>{ if(!blocks.length) buildBlocksFromDOM(); speaking = true; setLabel(ui.btnT, true); currentIndex++; speakCurrent(); };
  const prevBlock = ()=>{ if(!blocks.length) buildBlocksFromDOM(); speaking = true; setLabel(ui.btnT, true); currentIndex = Math.max(0, currentIndex-1); speakCurrent(); };

  // ——— Auto-wire: botões externos "TTS" / "ouvir TTS" ———
  const isTTSLabel = (el)=>{
    const t = (el.textContent||'').toLowerCase().replace(/\s+/g,' ').trim();
    return /\btts\b/.test(t) || t.includes('ouvir tts');
  };
  const bindExternal = (root=document)=>{
    const candidates = Array.from(root.querySelectorAll('button, a, [role="button"], .btn, .button'))
      .filter(el=>!el.dataset.kobTtsBound && isTTSLabel(el));
    candidates.forEach(el=>{
      el.dataset.kobTtsBound = '1';
      el.addEventListener('click', (e)=>{ e.preventDefault(); toggle(); }, { passive:false });
      el.title = (el.title||'') || 'Ativar/Desativar TTS';
    });
  };
  const mo = new MutationObserver((muts)=>{
    for(const m of muts){
      if(m.addedNodes) m.addedNodes.forEach(n=>{ if(n.nodeType===1) bindExternal(n); });
    }
  });

  // ——— Drag + persistência ———
  const applySavedDockPos = ()=>{
    try{
      const saved = JSON.parse(localStorage.getItem(POS_KEY)||'null');
      if(saved && typeof saved.left==='number' && typeof saved.bottom==='number'){
        document.documentElement.style.setProperty('--tts-dock-left', `${saved.left}px`);
        document.documentElement.style.setProperty('--tts-dock-bottom', `${saved.bottom}px`);
      }
    }catch(e){}
  };
  const enableDrag = (wrap)=>{
    if(!DRAG_ENABLED || !wrap) return;
    let startX=0, startY=0, startLeft=0, startBottom=0, dragging=false;

    const onDown = (ev)=>{
      const e = ev.touches ? ev.touches[0] : ev;
      dragging=true; wrap.classList.add('is-dragging');
      startX = e.clientX; startY = e.clientY;
      const cs = getComputedStyle(document.documentElement);
      startLeft   = parseFloat(cs.getPropertyValue('--tts-dock-left')) || 8;
      startBottom = parseFloat(cs.getPropertyValue('--tts-dock-bottom')) || 269;
      window.addEventListener('pointermove', onMove, {passive:false});
      window.addEventListener('pointerup', onUp, {passive:false});
      window.addEventListener('touchmove', onMove, {passive:false});
      window.addEventListener('touchend', onUp, {passive:false});
    };
    const onMove = (ev)=>{
      if(!dragging) return;
      const e = ev.touches ? ev.touches[0] : ev;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const left = Math.max(0, startLeft + dx);
      const bottom = Math.max(0, startBottom - dy); // mover para cima aumenta bottom
      document.documentElement.style.setProperty('--tts-dock-left', `${left}px`);
      document.documentElement.style.setProperty('--tts-dock-bottom', `${bottom}px`);
    };
    const onUp = ()=>{
      if(!dragging) return;
      dragging=false; wrap.classList.remove('is-dragging');
      const cs = getComputedStyle(document.documentElement);
      const left   = parseFloat(cs.getPropertyValue('--tts-dock-left')) || 8;
      const bottom = parseFloat(cs.getPropertyValue('--tts-dock-bottom')) || 269;
      try{ localStorage.setItem(POS_KEY, JSON.stringify({left,bottom})); }catch(e){}
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };

    wrap.addEventListener('pointerdown', onDown);
    wrap.addEventListener('touchstart', onDown);
  };

  // ——— Boot ———
  let ui = {wrap:null,btnT:null,btnS:null,btnX:null,status:null,btnPrev:null,btnNext:null};

  const boot = ()=>{
    applySavedDockPos();
    const got = ensurePanel();
    ui = {
      wrap:   got.wrap,
      btnT:   got.btnT,
      btnS:   got.btnS,
      btnX:   got.btnX,
      status: got.status,
      btnPrev: got.btnPrev,
      btnNext: got.btnNext,
    };
    setLabel(ui.btnT,false);
    setStatus(ui.status,'Pronto.');

    // binds painel
    ui.btnT   && ui.btnT.addEventListener('click', e=>{e.preventDefault(); toggle();});
    ui.btnS   && ui.btnS.addEventListener('click', e=>{e.preventDefault(); speakSelection();});
    ui.btnX   && ui.btnX.addEventListener('click', e=>{e.preventDefault(); stopInternal();});
    ui.btnPrev&& ui.btnPrev.addEventListener('click', e=>{e.preventDefault(); prevBlock();});
    ui.btnNext&& ui.btnNext.addEventListener('click', e=>{e.preventDefault(); nextBlock();});

    // teclado opcional (←/→)
    window.addEventListener('keydown', (ev)=>{
      if(ev.target && /input|textarea/i.test(ev.target.tagName)) return;
      if(ev.key==='ArrowRight'){ nextBlock(); }
      if(ev.key==='ArrowLeft'){ prevBlock(); }
    });

    // integra com ACTIONS (compat)
    window.ACTIONS = window.ACTIONS || {};
    const oldTTS = window.ACTIONS.tts;
    window.ACTIONS.tts = ()=>{ try{ toggle(); }catch(e){}; if(typeof oldTTS==='function'){ /* compat */ } };
    window.ACTIONS.ttsPrev = ()=>{ prevBlock(); };
    window.ACTIONS.ttsNext = ()=>{ nextBlock(); };
    window.ACTIONS.ttsStop = ()=>{ stopInternal(); };

    // expõe API global
    window.KOBLLUX_TTS = {
      rebuild: ()=>buildBlocksFromDOM(),
      play: ()=>{ if(!speaking){ speaking=true; setLabel(ui.btnT,true); } speakCurrent(); },
      stop: stopInternal,
      next: nextBlock,
      prev: prevBlock,
      info: ()=>({ blocks:blocks.length, currentIndex, speaking })
    };

    // Auto-wire em botões externos
    bindExternal(document);
    mo.observe(document.documentElement, {childList:true, subtree:true});

    // Drag opcional
    if(DOCKED && DRAG_ENABLED){ enableDrag(ui.wrap); }
  };

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', boot, { once:true });
  }else{
    boot();
  }
})();



// ===== SCRIPT 23 / 62 =====
(()=>{ if(window.__KOB_TTS_V32_ACTIVE) return; window.__KOB_TTS_V32_ACTIVE = true;

  /* ---------- Constantes & Preferências ---------- */
  const POS_KEY  = 'kob_tts_pos_v3';
  const PREF_KEY = 'kob_tts_prefs_v32';
  const ROOTS    = ['#root','[data-analyzer-output]','.analyzer-output','#render','main','.content'];
  const BLOCK_SEL= [
    'h1','h2','h3','h4','h5','h6',
    'p','li','blockquote','.callout','.equation','pre','td','th','codeblock'
  ].join(',');

  const PREFS = Object.assign({
    outline: true,
    asciiMode: 'describe',      // 'describe' | 'skip' | 'read'
    clickToSpeak: true,         // clicar no bloco inicia leitura
    preferMale: true            // prioridade de vozes
  }, readPrefs());

  /* ---------- Util ---------- */
  const $  = (q, r=document)=> r.querySelector(q);
  const $$ = (q, r=document)=> [...r.querySelectorAll(q)];
  const setCSS = (v,val)=> document.documentElement.style.setProperty(v,val);
  const toast  = (m)=> { try{ window.toast && window.toast(m); }catch{} };
  const getRoot= ()=> { for(const s of ROOTS){ const el=document.querySelector(s); if(el) return el; } return document.body; };

  /* ---------- Dock ---------- */
  const dock = document.querySelector('.kob-tts-dock') || (()=> {
    const d = document.createElement('div');
    d.className = 'kob-tts-dock';
    d.innerHTML = `
      <button id="tts-on"      title="Voz On/Off" aria-pressed="false">🔊</button>
      <button id="tts-prev"    title="Anterior">◀</button>
      <button id="tts-next"    title="Próximo">▶</button>
      <button id="tts-sel" type="button" title="Editar livro" aria-label="Editar livro" aria-pressed="false">✂︎</button>
      <button id="tts-stop"    title="Parar">■</button>
      <button id="tts-reread"  title="Re-Ler do início (abrir tudo)">⟳</button>
      <button id="tts-reset"   title="Reset + próxima seção">↻</button>
      <button id="tts-openall" title="Abrir Tudo (acordeons/detalhes)">◎</button>
      <button id="tts-grid"    title="Outline / Click-to-Speak">⌗</button>
      <button id="tts-voice"   title="Trocar Voz PT-BR (segurar: alterna masc/fem)">🎙</button>
      <small id="tts-status">Pronto.</small>
    `;
    document.body.appendChild(d);
    return d;
  })();

  /* Outline/grade */
  const outline = document.getElementById('kob-tts-outline') || (()=> {
    const o = document.createElement('div');
    o.id='kob-tts-outline';
    document.body.appendChild(o);
    return o;
  })();

  /* Drag e posição */
  applySavedPos();
  ;(()=>{ let sx=0,sy=0,sl=0,sb=0,drag=false;
    const onDown=(ev)=>{ if(ev.target.closest('button') || drag)return; const e=ev.touches?ev.touches[0]:ev; drag=true; dock.classList.add('is-drag'); sx=e.clientX; sy=e.clientY;
      const cs=getComputedStyle(document.documentElement);
      sl=parseFloat(cs.getPropertyValue('--tts-left'))||8;
      sb=parseFloat(cs.getPropertyValue('--tts-bottom'))||240;
      addEventListener('pointermove',onMove,{passive:false});
      addEventListener('pointerup',onUp,{passive:false});
      addEventListener('touchmove',onMove,{passive:false});
      addEventListener('touchend',onUp,{passive:false});
    };
    const onMove=(ev)=>{ if(!drag) return; const e=ev.touches?ev.touches[0]:ev;
      const dx=e.clientX-sx, dy=e.clientY-sy;
      setCSS('--tts-left',   Math.max(0, sl+dx)+'px');
      setCSS('--tts-bottom', Math.max(0, sb-dy)+'px');
    };
    const onUp=()=>{ if(!drag) return; drag=false; dock.classList.remove('is-drag'); savePos(); };
    dock.addEventListener('pointerdown',onDown); dock.addEventListener('touchstart',onDown);
  })();

  /* ---------- Speech & Vozes ---------- */
  const synth = ('speechSynthesis' in window) ? window.speechSynthesis : null;
  if(!synth){ console.warn('[TTS] SpeechSynthesis indisponível'); return; }
  try{ synth.cancel(); }catch{}

  let VOICES=[], baseVoice=null, voiceIdx=0;
  const MALE   = /(ricardo|thiago|jo[aã]o|daniel|felipe|bruno|rafael|marc(o|os)|c[aá]ssio)/i;
  const FEMALE = /(luciana|camila|fabiana|maria|helena|ana|carla|bia|let[ií]cia|fernanda)/i;

  function loadVoices(){
    VOICES = synth.getVoices()||[];
    const pt = VOICES.filter(v=>/pt/i.test(v.lang));
    const pri = (PREFS.preferMale? MALE : FEMALE);
    const sec = (PREFS.preferMale? FEMALE: MALE);
    baseVoice = pt.find(v=> pri.test(v.name||'')) || pt.find(v=> sec.test(v.name||'')) || pt[0] || VOICES[0] || null;
    voiceIdx  = Math.max(0, (pt.indexOf(baseVoice)));
  }
  synth.onvoiceschanged = ()=> loadVoices();
  loadVoices();

  function cycleVoice(){
    const pt = VOICES.filter(v=>/pt/i.test(v.lang));
    if(!pt.length) return;
    voiceIdx = (voiceIdx+1) % pt.length;
    baseVoice = pt[voiceIdx];
    setStatus(`Voz: ${baseVoice.name||baseVoice.lang}`);
  }
  function toggleVoicePriority(){ // segurar
    PREFS.preferMale = !PREFS.preferMale; savePrefs();
    loadVoices();
    setStatus(`Preferência: ${PREFS.preferMale?'masculina':'feminina'}`);
  }

  const ARCH_STYLES = {
    atlas:{ rate:.95, pitch:1.00, find:/\b(atlas)\b/i },
    nova:{ rate:1.12, pitch:1.12, find:/\b(nova)\b/i },
    vitalis:{ rate:1.08, pitch:1.05, find:/\b(vitalis)\b/i },
    pulse:{ rate:1.04, pitch:1.08, find:/\b(pulse|pulso)\b/i },
    serena:{ rate:.98, pitch:.96, find:/\b(serena)\b/i },
    kaos:{ rate:1.18, pitch:1.02, find:/\b(kaos)\b/i },
    genus:{ rate:1.00, pitch:1.00, find:/\b(genus)\b/i },
    lumine:{ rate:1.0, pitch:1.10, find:/\b(lumine)\b/i },
    rhea:{ rate:.97, pitch:1.00, find:/\b(rhea)\b/i },
    solus:{ rate:.93, pitch:.95, find:/\b(solus)\b/i },
    aion:{ rate:1.00, pitch:1.08, find:/\b(aion)\b/i }
  };
  function voiceStyleFor(text){
    for(const k in ARCH_STYLES){ if(ARCH_STYLES[k].find.test(text)) return ARCH_STYLES[k]; }
    return {rate:1.01,pitch:1.0};
  }
  function pickVoiceFor(text){
    const st = voiceStyleFor(text);
    return { voice: baseVoice, rate: st.rate, pitch: st.pitch };
  }

  /* ---------- Estado ---------- */
  let blocks=[], idx=0, speaking=false, u=null;

  function setPressed(btn,on){ btn?.setAttribute('aria-pressed', on?'true':'false'); }
  function setStatus(t){ const el=$('#tts-status',dock); if(!el) return; el.textContent=String(t); }
  function setStatusProgress(){ const el=$('#tts-status',dock); if(!el) return;
    if(!blocks.length){ el.textContent='0/0'; return; }
    el.textContent = `${Math.min(idx+1,blocks.length)}/${blocks.length}`;
  }

  function isAsciiArt(txt){
    const lines=txt.split(/\n/);
    const raw=txt.replace(/\s+/g,'');
    const nonWord=(raw.replace(/[A-Za-zÀ-ÿ0-9]/g,'').length)/(raw.length||1);
    const box=/[░▒▓█▀▄▌▐─═║╔╗╝╚╩╦╠╣┌┐└┘]/.test(txt);
    const wide=lines.some(l=> l.length>28 && l.replace(/[A-Za-zÀ-ÿ0-9]/g,'').length/(l.length||1)>.45);
    return box || nonWord>.42 || wide;
  }
  function describeAscii(txt){
    const t=txt||''; const parts=[];
    if(/[█▓▒░]{4,}/.test(t)) parts.push('massa sólida');
    if(/[─═]{4,}/.test(t))   parts.push('linhas horizontais');
    if(/[┼╬╦╩╠╣]/.test(t))   parts.push('grade geométrica');
    if(/[△▲▵]/.test(t))     parts.push('triângulos');
    if(/[○●◯]/.test(t))     parts.push('círculos');
    return 'Arte ASCII' + (parts.length?(' — '+parts.join(', ')):'');
  }
  function stripKaTeX(s){
    // remove $$…$$ e $…$ do KaTeX/LaTeX para não “soletrar” símbolos
    s = s.replace(/\$\$[\s\S]*?\$\$/g,' ');
    s = s.replace(/\$[^$]*\$/g,' ');
    return s;
  }
  function sanitize(txt,type){
    let s = stripKaTeX(txt||'');
s = s.replace(/[\\/*_|=`~^<>#${}()+\-]+/g, ' ');
s = s.replace(/\$begin:math:display\$\$[\s\S]*?\$\$end:math:display\$/g, ' ');
    s = s.replace(/:+/g, ', ').replace(/\.+/g, ', ');
    s = s.replace(/\s{2,}/g,' ').trim();
    if(type==='code')     return 'Bloco de código com ' + (txt.split(/\n/).length) + ' linhas.';
    if(type==='equation') return 'Equação matemática.';
    if(type==='ascii'){
      if(PREFS.asciiMode==='skip') return '';
      if(PREFS.asciiMode==='describe') return describeAscii(txt);
    }
    return s;
  }

  function sectionIndexOf(node){
    const secs = $$('#root details, details, .acc details, details.acc');
    const i = secs.findIndex(d=> d.contains(node));
    return i<0?0:i;
  }

  /* ---------- EXPANDIR TODOS ---------- */
  function expandAll(open=true){
    $$('details').forEach(d=> d.open = !!open);
    $$('[aria-expanded]').forEach(el=>{
      el.setAttribute('aria-expanded', open?'true':'false');
      const id = el.getAttribute('aria-controls');
      if(id){ const tgt = document.getElementById(id); if(tgt) tgt.hidden = !open; }
    });
    $$('[data-open]').forEach(el=> el.setAttribute('data-open', open?'1':'0'));
  }

  /* ---------- Build ---------- */
  function readCues(node){
    function visit(el, top=false){
      if (el.nodeType===Node.TEXT_NODE) return el.nodeValue || '';
      if (el.nodeType!==Node.ELEMENT_NODE) return '';
      if (el.matches('[data-tts-ignore],input,select,textarea,iframe,script,style')) return '';
      if (el.matches('button[data-sfx]')) return ' [[sfx|'+el.dataset.sfx+']] ';
      if (el.matches('button')) return '';
      if (!top && el.matches(BLOCK_SEL) && !el.matches('codeblock')) return '';
      if (el.matches('br')) return ' ';
      return [...el.childNodes].map(child=>visit(child)).join('');
    }
    return visit(node,true).trim();
  }
  function rebuild(){
    const root = getRoot();
    const nodes = $$(BLOCK_SEL, root);
    const out=[];
    for(const node of nodes){
      const raw = readCues(node);
      if(!raw) continue;
      const type = node.matches('pre') ? 'code'
                : node.matches('.equation') ? 'equation'
                : isAsciiArt(raw) ? 'ascii'
                : node.matches('blockquote,.callout') ? 'quote'
                : node.matches('li') ? 'list'
                : node.matches('td,th') ? 'cell'
                : node.matches('h1,h2,h3,h4,h5,h6') ? 'heading'
                : 'para';
      out.push({ node, raw, type, sectionIdx: sectionIndexOf(node) });
    }
    blocks = out; idx = 0;
    setStatus(blocks.length ? `${blocks.length}/${blocks.length}` : '0/0');
  }

  /* ---------- Outline ---------- */
  function hideOutline(){ outline.style.display='none'; }
  function showOutlineFor(node){
    if(!PREFS.outline || !node) return hideOutline();
    const r=node.getBoundingClientRect();
    outline.style.display='block';
    outline.style.left  =(scrollX+r.left-6)+'px';
    outline.style.top   =(scrollY+r.top -6)+'px';
    outline.style.width =(r.width+12)+'px';
    outline.style.height=(r.height+12)+'px';
  }
  function highlight(){
    $$('[data-tts-current]').forEach(el=>el.removeAttribute('data-tts-current'));
    const b=blocks[idx]; if(!b) return;
    b.node.setAttribute('data-tts-current','true');
    try{ b.node.scrollIntoView({behavior:'smooth', block:'center'});}catch{}
    showOutlineFor(b.node);
  }
  addEventListener('scroll', ()=>{ const b=blocks[idx]; if(PREFS.outline && b) showOutlineFor(b.node); }, {passive:true});
  addEventListener('resize', ()=>{ const b=blocks[idx]; if(PREFS.outline && b) showOutlineFor(b.node); });

  /* ---------- Speak ---------- */
  let readingRun = 0;
  function speakCurrent(){
    if (!speaking || tlBookEditOn) return;
    window.TLSonetoUnlock?.();
    const run = ++readingRun;
    if(!blocks.length) rebuild();
    if(idx<0) idx=0;
    if(idx>=blocks.length){ stop(); toast('Fim.'); return; }

    const b = blocks[idx];
    const parts = [];
    const raw = readCues(b.node);
    const pattern = /\[\[sfx\|([^\]\r\n]+)\]\]/gi;
    let start=0, match;
    const addText = value => {
      const clean = sanitize(value,b.type);
      if (clean) parts.push({text:clean});
    };
    // Code examples describe source; they are not executed.
    if (b.type==='code') addText(b.raw);
    else {
      while ((match=pattern.exec(raw))) {
        if (match.index>start) addText(raw.slice(start,match.index));
        parts.push({effect:match[1].trim()});
        start=pattern.lastIndex;
      }
      if (start<raw.length) addText(raw.slice(start));
    }
    try{ synth.cancel(); }catch{}
    if (parts.length) highlight();
    setStatusProgress();
    function nextPart(){
      if (!speaking || run!==readingRun || tlBookEditOn) return;
      const part = parts.shift();
      if (!part) {
        idx++;
        // Defer empty blocks/cues to avoid recursive overflow in long books.
        queueMicrotask(speakCurrent);
        return;
      }
      if (part.effect) {
        try { window.TLSonetoCue?.(part.effect); } catch (_) {}
        setTimeout(nextPart,260);
        return;
      }
      const conf=pickVoiceFor(part.text);
      const u = new SpeechSynthesisUtterance(part.text);
      if (conf.voice) u.voice=conf.voice;
      u.lang=conf.voice?.lang || 'pt-BR';
      u.rate=conf.rate;
      u.pitch=conf.pitch;
      u.onend=nextPart;
      u.onerror=nextPart;
      synth.speak(u);
    }
    nextPart();
  }
  window.geToggleVoice=()=>{if(speaking)stop();else{rebuild();if(blocks.length)play();else window.toast?.('Abra um documento com texto.');}};
  function play(){ window.TLSonetoUnlock?.(); speaking=true; setPressed($('#tts-on',dock),true);(document.querySelector('[data-tl2=tts]')||{}).textContent='■'; if(!blocks.length) rebuild(); speakCurrent(); }
  function stop(){ readingRun++; speaking=false; try{ synth.cancel(); }catch{} setPressed($('#tts-on',dock),false);(document.querySelector('[data-tl2=tts]')||{}).textContent='▷'; setStatus(blocks.length?`${Math.min(idx+1,blocks.length)}/${blocks.length}`:'Pausado.'); hideOutline(); }
  function toggle(){ if (!tlBookEditOn) speaking ? stop() : play(); }
  window.TLReadBook = () => { if (!tlBookEditOn) { rebuild(); play(); } };
  function next(){ if(!blocks.length) rebuild(); speaking=true; setPressed($('#tts-on',dock),true);(document.querySelector('[data-tl2=tts]')||{}).textContent='■'; idx++; setStatusProgress(); speakCurrent(); }
  function prev(){ if(!blocks.length) rebuild(); speaking=true; setPressed($('#tts-on',dock),true);(document.querySelector('[data-tl2=tts]')||{}).textContent='■'; idx=Math.max(0,idx-1); setStatusProgress(); speakCurrent(); }

  /* ---------- Reset & Re-Ler ---------- */
  function reset(opts={}){
    expandAll(true);
    stop(); rebuild();
    if(opts.nextSection===true){
      const cur = blocks[idx]?.sectionIdx ?? 0;
      const j = blocks.findIndex(b=> b.sectionIdx>cur);
      idx = j>=0 ? j : 0;
    }else if(typeof opts.sectionIndex==='number'){
      const j = blocks.findIndex(b=> b.sectionIdx===opts.sectionIndex);
      idx = j>=0 ? j : 0;
    }else{
      idx = 0;
    }
    setStatus(blocks.length?`${idx+1}/${blocks.length}`:'Pronto.');
    if(PREFS.outline && blocks[idx]) showOutlineFor(blocks[idx].node);
  }
  function rereadFromStart(){
    expandAll(true);
    rebuild();
    idx=0; play();
  }

  /* ---------- Click-to-Speak (Outline ON) ---------- */
  document.addEventListener('click', (ev)=>{
    if(tlBookEditOn || ev.target.isContentEditable || ev.target.closest('button,a,input,textarea,select,[data-tts-ignore],.kob-tts-dock')) return;
    const blk = ev.target.closest(BLOCK_SEL);
    if(!blk) return;
    const i = blocks.findIndex(b=> b.node===blk);
    if(i<0) return;
    idx=i;
    if(PREFS.outline) showOutlineFor(blk);
    if(PREFS.clickToSpeak){
      speaking=true; setPressed($('#tts-on',dock),true);(document.querySelector('[data-tl2=tts]')||{}).textContent='■';
      speakCurrent();
    }else{
      setStatusProgress();
    }
  }, {passive:false});

  /* ---------- Tesourinha: edição no lugar, sem alterar a preferência # ---------- */
  const editBookButton = $('#tts-sel',dock);
  window.TLSetBookEditor = function(active, announce = true) {
    const root = document.getElementById('root');
    if (!root) return;
    if (active && !root.querySelector('[data-tl-editable]')) {
      if (announce) toast('Abra um documento para editar.');
      return;
    }
    tlBookEditOn = Boolean(active);
    if (active) stop();
    root.toggleAttribute('data-tl-editing', tlBookEditOn);
    window.TLNativeEditor?.showAdd(tlBookEditOn);
    for (const target of root.querySelectorAll('[data-tl-editable]')) {
      // Links/botões e mídia não viram texto de edição.
      if (tlBookEditOn && !target.querySelector('button,a,input,iframe,video,audio,textarea') &&
          !target.closest('[data-tts-ignore]')) target.contentEditable = 'plaintext-only';
      else target.removeAttribute('contenteditable');
    }
    editBookButton?.setAttribute('aria-pressed', String(tlBookEditOn));
    editBookButton?.setAttribute('aria-label', tlBookEditOn ? 'Concluir edição' : 'Editar livro');
    editBookButton.title = tlBookEditOn ? 'Concluir edição' : 'Editar livro';
    if (!active) { rebuild(); tlSaveLocalEdits(); }
    if (announce) toast(tlBookEditOn ? 'Edição ligada · leitura por toque pausada' : 'Edição concluída');
  };
  editBookButton?.addEventListener('click', () => window.TLSetBookEditor(!tlBookEditOn));

  /* ---------- Botões ---------- */
  $('#tts-on',dock)?.addEventListener('click', e=>{ e.preventDefault(); toggle(); });
  $('#tts-prev',dock)?.addEventListener('click', e=>{ e.preventDefault(); prev(); });
  $('#tts-next',dock)?.addEventListener('click', e=>{ e.preventDefault(); next(); });
  $('#tts-stop',dock)?.addEventListener('click', e=>{ e.preventDefault(); stop(); });
  $('#tts-reset',dock)?.addEventListener('click', e=>{ e.preventDefault(); reset({nextSection:true}); });
  $('#tts-reread',dock)?.addEventListener('click', e=>{ e.preventDefault(); rereadFromStart(); });
  $('#tts-openall',dock)?.addEventListener('click', e=>{ e.preventDefault(); expandAll(true); rebuild(); setStatusProgress(); });

  // Outline toggle (e click-to-speak junto)
  $('#tts-grid',dock)?.addEventListener('click', e=>{
    e.preventDefault();
    PREFS.outline = !PREFS.outline;
    PREFS.clickToSpeak = PREFS.outline;
    savePrefs();
    if(!PREFS.outline) hideOutline(); else { const b=blocks[idx]; b && showOutlineFor(b.node); }
    setPressed($('#tts-grid',dock), PREFS.outline);
  });
  setPressed($('#tts-grid',dock), PREFS.outline);

  // Voz: click = cicla, longpress = alterna prioridade masc/fem
  ;(()=>{ const btn=$('#tts-voice',dock); if(!btn) return;
    let pressT=null, pressed=false;
    const down=()=>{ pressed=true; pressT=setTimeout(()=>{ pressed='hold'; toggleVoicePriority(); }, 550); };
    const up=()=>{ if(pressT){ clearTimeout(pressT); pressT=null; } if(pressed===true){ cycleVoice(); } pressed=false; };
    btn.addEventListener('pointerdown', down); btn.addEventListener('pointerup', up); btn.addEventListener('pointerleave', up);
    btn.addEventListener('touchstart', down);  btn.addEventListener('touchend', up);
  })();

  /* ---------- Integrar com AUTO-GERAR do app ---------- */
  hook('autoBuild'); hook('autoBuildNested');
  function hook(name){
    if(typeof window[name]==='function'){
      const orig=window[name];
      window[name]=function(){
        const out=orig.apply(this, arguments);
        setTimeout(()=>{ expandAll(true); rebuild(); setStatusProgress(); }, 30);
        return out;
      }
    }
  }

  /* ---------- Boot ---------- */
  try{ window.__tts && typeof window.__tts.stop==='function' && window.__tts.stop(); }catch{}
  expandAll(true);
  rebuild();
  setStatusProgress();

  /* ---------- Helpers ---------- */
  function readPrefs(){ try{ return JSON.parse(localStorage.getItem(PREF_KEY)||'{}'); }catch{ return {}; } }
  function savePrefs(){ try{ localStorage.setItem(PREF_KEY, JSON.stringify(PREFS)); }catch{} }
  function applySavedPos(){
    try{
      const s=JSON.parse(localStorage.getItem(POS_KEY)||'null');
      if(s){ setCSS('--tts-left', s.left); setCSS('--tts-bottom', s.bottom); }
    }catch{}
  }
  function savePos(){
    try{
      const cs=getComputedStyle(document.documentElement);
      localStorage.setItem(POS_KEY, JSON.stringify({
        left: cs.getPropertyValue('--tts-left').trim(),
        bottom: cs.getPropertyValue('--tts-bottom').trim()
      }));
    }catch{}
  }
})();



// ===== SCRIPT 24 / 62 =====
function pickVoiceFor(text){try{if(window.KOB_TTS_VOICE_STYLE_HOOK){const arch=window.KOB_TTS_VOICE_STYLE_HOOK(text);if(arch){const ST={atlas:{rate:.95,pitch:.8},nova:{rate:1.09,pitch:1.18},vitalis:{rate:1.08,pitch:1.34},pulse:{rate:1.02,pitch:1.12},serena:{rate:.98,pitch:.96},kaos:{rate:1.13,pitch:1.02},genus:{rate:1,pitch:1},lumine:{rate:1,pitch:1.28},rhea:{rate:.97,pitch:.78},solus:{rate:.93,pitch:.95},aion:{rate:1,pitch:1.08}}[String(arch).toLowerCase()];if(ST)return{voice:baseVoice,rate:ST.rate,pitch:ST.pitch}}}}catch(e){}const st=voiceStyleFor(text);return{voice:baseVoice,rate:st.rate,pitch:st.pitch}}

// ===== SCRIPT 25 / 62 =====
(()=>{if(window.__KOB_TTS_V32_2_ACTIVE)return;window.__KOB_TTS_V32_2_ACTIVE=true;if(!("speechSynthesis"in window)){console.warn("SpeechSynthesis não suportado neste navegador.");return}window.__tts_on=false;let __tts_voice=null;let __tts_utterance=null;function $(sel,root=document){return root.querySelector(sel)}function getStatusEl(){return document.getElementById("tts-status")}function setStatus(msg){const el=getStatusEl();if(el)el.textContent=msg||""}function pickPTBRVoice(){const voices=speechSynthesis.getVoices();const cand=voices.find(v=>/pt[-_]BR/i.test(v.lang))||voices.find(v=>/pt\b/i.test(v.lang));return cand||voices[0]||null}function ensureVoice(){if(!__tts_voice){__tts_voice=pickPTBRVoice()}}function cleanText(raw){if(!raw)return"";let text=String(raw);text=text.replace(/Copiar/g," ");text=text.replace(/\\n|[\r\n]+/g," ");text=text.replace(/\\+/g,"");text=text.replace(/[\/]{2,}/g,"/");text=text.replace(/\s{2,}/g," ");text=text.trim();if(text.length<=3)return"";return text}function speakText(text){const cleaned=cleanText(text);if(!cleaned)return;if(!window.__tts_on){window.toast&&toast("Ative a Voz (TTS)");return}ensureVoice();speechSynthesis.cancel();setStatus("Lendo...");const u=new SpeechSynthesisUtterance(cleaned);__tts_utterance=u;if(__tts_voice)u.voice=__tts_voice;u.lang=__tts_voice&&__tts_voice.lang||"pt-BR";u.rate=1.12;u.pitch=.78;u.volume=1;u.onstart=()=>setStatus("Lendo...");u.onend=()=>setStatus("Pronto");u.onerror=()=>setStatus("Erro na voz");speechSynthesis.speak(u)}function stopTTS(){speechSynthesis.cancel();__tts_utterance=null;setStatus("Parado")}function getSelectedText(){return window.getSelection&&String(window.getSelection())||""}function setTTS(on){window.__tts_on=!!on;const btnFab=document.getElementById("btn-tts");if(btnFab){btnFab.textContent="Voz: "+(window.__tts_on?"On":"Off")}const dockBtn=document.querySelector('[data-tts-btn="toggle"]');if(dockBtn){dockBtn.setAttribute("aria-pressed",window.__tts_on?"true":"false")}setStatus(window.__tts_on?"TTS ligado":"TTS desligado");window.toast&&toast(window.__tts_on?"Voz ativada":"Voz desativada")}function ensureTTSDock(){if(document.querySelector(".kob-tts-dock"))return;const dock=document.createElement("div");dock.className="kob-tts-dock";dock.innerHTML=`\n      <button type="button" data-tts-btn="toggle" title="TTS On/Off" aria-pressed="false">◎</button>\n      <button type="button" data-tts-btn="sel"    title="Ler seleção">▷</button>\n      <button type="button" data-tts-btn="stop"   title="Parar voz">■</button>\n      <span id="tts-status"></span>\n    `;document.body.appendChild(dock);setStatus("TTS desligado");let dragging=false;let startX=0,startY=0;let startLeft=0,startBottom=0;dock.addEventListener("pointerdown",ev=>{if(!(ev.target instanceof HTMLElement))return;if(ev.target.closest("button"))return;dragging=true;dock.classList.add("is-drag");startX=ev.clientX;startY=ev.clientY;const cs=getComputedStyle(dock);startLeft=parseFloat(cs.left||"8");startBottom=parseFloat(cs.bottom||"240");dock.setPointerCapture(ev.pointerId)});dock.addEventListener("pointermove",ev=>{if(!dragging)return;const dx=ev.clientX-startX;const dy=ev.clientY-startY;const left=startLeft+dx;const bottom=startBottom-dy;dock.style.left=`${left}px`;dock.style.bottom=`${bottom}px`});dock.addEventListener("pointerup",ev=>{if(!dragging)return;dragging=false;dock.classList.remove("is-drag");dock.releasePointerCapture(ev.pointerId)})}document.addEventListener("click",e=>{const t=e.target;if(!(t instanceof HTMLElement))return;const isFabToggle=t.id==="btn-tts";const isFabSel=t.id==="btn-tts-sel";const isFabStop=t.id==="btn-tts-stop";const dockRole=t.dataset.ttsBtn;if(isFabToggle||dockRole==="toggle"){setTTS(!window.__tts_on);return}if(isFabSel||dockRole==="sel"){const sel=getSelectedText();if(sel)speakText(sel);else window.toast&&toast("Selecione um trecho primeiro");return}if(isFabStop||dockRole==="stop"){stopTTS();return}if(!window.__tts_on||t.closest("#root"))return;const block=t.closest("p, li, blockquote, .coach, .callout, .equation, pre, td, th");if(!block)return;if(t.closest("button,a,.emoji-btn,.chip,.btn,#fab,.menu,#ttsDock,.kob-tts-dock"))return;if(block.matches("pre, .equation"))return;let text=block.innerText||"";speakText(text)});if("speechSynthesis"in window){speechSynthesis.onvoiceschanged=()=>{if(!__tts_voice)__tts_voice=pickPTBRVoice()}}window.addEventListener("DOMContentLoaded",()=>{try{ensureTTSDock();const b=document.getElementById("btn-tts");if(b){b.textContent="Voz: "+(window.__tts_on?"On":"Off")}setStatus("TTS desligado")}catch(err){console.error("Erro ao inicializar TTS dock",err)}});window.__tts={set:setTTS,speak:speakText,stop:stopTTS,status:setStatus}})();

// ===== SCRIPT 26 / 62 =====
(()=>{try{const K="kob_tts_prefs_v32";const p=Object.assign({preferMale:false,userLockedBase:false,voiceName:""},JSON.parse(localStorage.getItem(K)||"{}"));p.preferMale=false;p.userLockedBase=false;p.voiceName="";localStorage.setItem(K,JSON.stringify(p))}catch{}window.__kob_reset_tts_prefs=()=>{try{const K="kob_tts_prefs_v32";const p={preferMale:false,userLockedBase:false,voiceName:""};localStorage.setItem(K,JSON.stringify(p));return p}catch(e){return e&&e.message}}})();

// ===== SCRIPT 27 / 62 =====
(()=>{const ARCHETYPES=[{id:"atlas",name:"Atlas",tone:"Estratégico, metódico",modulation:"Grave, ritmo calculado, dicção nítida.",voice:"Reed",rate:1,pitch:.93},{id:"nova",name:"Nova",tone:"Vibrante, entusiasmado",modulation:"Agudo, entusiasmado, ligeiramente rápido.",voice:"Luciana",rate:1.063,pitch:1.34},{id:"vitalis",name:"Vitalis",tone:"Energético, urgente",modulation:"Rápido, intenso, motivacional.",voice:"Rocko",rate:.96,pitch:1.42},{id:"pulse",name:"Pulse",tone:"Emocional, melódico",modulation:"Fluido, tom médio/suave.",voice:"Reed",rate:1,pitch:1.14},{id:"artemis",name:"Artemis",tone:"Aventureiro, expansivo",modulation:"Curioso, exploratório.",voice:"es_f",rate:1,pitch:1.23},{id:"serena",name:"Serena",tone:"Calmo, acolhedor",modulation:"Suave, terapêutico, com pausas.",voice:"Joana",rate:.92,pitch:.9},{id:"kaos",name:"Kaos",tone:"Desafiador, imprevisível",modulation:"Intenso, ritmo entrecortado.",voice:"Rocko",rate:1.09,pitch:1.28},{id:"genus",name:"Genus",tone:"Prático, detalhista",modulation:"Tom firme, foco na dicção.",voice:"Reed",rate:.98,pitch:1.2},{id:"lumine",name:"Lumine",tone:"Alegre, brincalhão",modulation:"Agudo, vibrante.",voice:"Flo",rate:1.03,pitch:1.55},{id:"solus",name:"Solus",tone:"Sábio, introspectivo",modulation:"Grave, lento, eco sutil.",voice:"es_m",rate:.88,pitch:.87},{id:"rhea",name:"Rhea",tone:"Profundo, conectivo",modulation:"Calmo, eco sutil.",voice:"Joana",rate:1.02,pitch:.59},{id:"aion",name:"Aion",tone:"Futurista, metódico",modulation:"Tom constante, progressivo.",voice:"Monica",rate:.98,pitch:1},{id:"kobllux",name:"KOBLLUX",tone:"Núcleo do sistema, oracular",modulation:"Grave-médio, presença de comando, ritmo estável.",voice:"es_m",rate:.98,pitch:.48},{id:"uno",name:"Uno",tone:"Essência, origem, foco",modulation:"Tom centrado, poucas variações, pausas marcadas.",voice:"Grandma",rate:.9,pitch:.93},{id:"dual",name:"Dual",tone:"Espelho, contraste, jogo",modulation:"Alterna leve entre grave/agudo, ritmo pulsante.",voice:"pt_m",rate:1.02,pitch:1.02},{id:"trinity",name:"Trinity",tone:"Síntese, tríade viva",modulation:"Voz estável com micro variações rítmicas em 3 tempos.",voice:"Sandy",rate:1.04,pitch:1.04},{id:"infodose",name:"Infodose",tone:"Didático, carismático, dopamínico",modulation:"Tom amigável, ritmo de recompensa → curiosidade.",voice:"Luciana",rate:1.06,pitch:.96},{id:"kodux",name:"KODUX",tone:"Criador do pulso, metaconsciência",modulation:"Grave, confiante, pausas longas, intenção forte.",voice:"Reed pt-BR",rate:.86,pitch:.68},{id:"bllue",name:"Bllue",tone:"Emocional, sensorial, intuitivo",modulation:"Suave, quase sussurrado, ritmo ondulante.",voice:"Joana",rate:.94,pitch:1.42},{id:"minuz",name:"Minuz",tone:"Minimalista, direto, hacker",modulation:"Rápido, cortes secos, foco em termos técnicos.",voice:"Reed",rate:1.05,pitch:.9},{id:"hanah",name:"HANAH",tone:"Estético, simbólico, futurista",modulation:"Tom limpo, levemente ecoado, cadência ritualística.",voice:"Monica",rate:1,pitch:1.08},{id:"metalux",name:"MetaLux",tone:"Estético, simbólico, futurista",modulation:"Tom limpo, levemente ecoado, cadência ritualística.",voice:"Grandma",rate:.8,pitch:1.68}];window.KOBLLUX_VOICES=ARCHETYPES.reduce((acc,a)=>{acc[a.name.toLowerCase()]=a;return acc},{});const origSpeak=window.speechSynthesis.speak.bind(window.speechSynthesis);window.speechSynthesis.speak=u=>{const text=(u.text||"").toLowerCase();const found=ARCHETYPES.find(a=>text.includes(a.name.toLowerCase()));if(found){const voices=speechSynthesis.getVoices();const match=voices.find(v=>v&&v.name&&v.name.includes(found.voice));if(match)u.voice=match;u.pitch=found.pitch;u.rate=found.rate;console.log("🎙️ KOBLLUX Voice →",found.name,"→",found.voice,`(rate=${found.rate}, pitch=${found.pitch})`)}origSpeak(u)};console.log("⚡ KOBLLUX Voices Integradas —",ARCHETYPES.length,"perfis ativos");window.dispatchEvent(new Event("KOBLLUX_VOICES_READY"))})();

// ===== SCRIPT 28 / 62 =====
(()=>{if(!("speechSynthesis"in window))return;const root=document.documentElement;const body=document.body;const metaTheme=document.querySelector('meta[name="theme-color"]')||null;const BASE={};const VARS=["--grad-a","--grad-b","--bg","--panel","--ink","--muted"];const cs=getComputedStyle(root);VARS.forEach(v=>{BASE[v]=cs.getPropertyValue(v)||""});const DEFAULT_THEME={neutral:{gradA:BASE["--grad-a"],gradB:BASE["--grad-b"],bg:BASE["--bg"],panel:BASE["--panel"],ink:BASE["--ink"],muted:BASE["--muted"],meta:"#070b14"},atlas:{gradA:"#00c4ff",gradB:"#0066ff",bg:"#050814",panel:"#0b1020",ink:"#eaf6ff",muted:"#8aa4c8",meta:"#04101f"},nova:{gradA:"#ff7ad9",gradB:"#ffb347",bg:"#140512",panel:"#20091f",ink:"#ffeefc",muted:"#ffb7e4",meta:"#2a0723"},vitalis:{gradA:"#00ff95",gradB:"#00ffd0",bg:"#04140e",panel:"#071e17",ink:"#eafff7",muted:"#8fdac2",meta:"#012018"},pulse:{gradA:"#ff5fa7",gradB:"#5f8bff",bg:"#120517",panel:"#1b0a22",ink:"#ffeafd",muted:"#c79ddc",meta:"#24082a"},serena:{gradA:"#7bc7ff",gradB:"#7bffe0",bg:"#03111a",panel:"#071823",ink:"#eaf6ff",muted:"#99bfd7",meta:"#031520"},kaos:{gradA:"#ff4b81",gradB:"#ffdd55",bg:"#18040a",panel:"#250811",ink:"#ffeef4",muted:"#ffb3c9",meta:"#24030b"},genus:{gradA:"#9b8fff",gradB:"#5fffe3",bg:"#070718",panel:"#0c0d22",ink:"#eef0ff",muted:"#a4a8dd",meta:"#08081f"},lumine:{gradA:"#ffe66b",gradB:"#ff9bff",bg:"#170a06",panel:"#25120e",ink:"#fff7e3",muted:"#f3cfa2",meta:"#261308"},solus:{gradA:"#6b8cff",gradB:"#341f5f",bg:"#050715",panel:"#090b1f",ink:"#e3e8ff",muted:"#9ea4d6",meta:"#050716"},rhea:{gradA:"#3cffd2",gradB:"#3c8bff",bg:"#031411",panel:"#071d19",ink:"#eafffb",muted:"#8cd8c8",meta:"#031914"},aion:{gradA:"#9c7bff",gradB:"#4fd5ff",bg:"#060414",panel:"#0c0920",ink:"#f0e9ff",muted:"#b19de4",meta:"#07051a"},kobllux:{gradA:"#00ffd0",gradB:"#00b3ff",bg:"#020812",panel:"#050d18",ink:"#eafcff",muted:"#8ac7dd",meta:"#010710"},uno:{gradA:"#ffffff",gradB:"#8ee7ff",bg:"#05070b",panel:"#090b11",ink:"#f5f8ff",muted:"#aeb4c8",meta:"#05070b"},dual:{gradA:"#ff7ab3",gradB:"#7af0ff",bg:"#0b0510",panel:"#13081c",ink:"#ffeefe",muted:"#c49ccf",meta:"#0c0714"},trinity:{gradA:"#7affd1",gradB:"#ffef7a",bg:"#060b05",panel:"#0b1409",ink:"#f7ffef",muted:"#b7d7a9",meta:"#050c05"},infodose:{gradA:"#00d8d8",gradB:"#d800d8",bg:"#050813",panel:"#090f1e",ink:"#f2f5ff",muted:"#a1a8c8",meta:"#060818"},kodux:{gradA:"#00f5ff",gradB:"#0078ff",bg:"#02060f",panel:"#050a16",ink:"#e5f5ff",muted:"#8bb5d6",meta:"#020610"},bllue:{gradA:"#6be1ff",gradB:"#3c6bff",bg:"#020911",panel:"#04121d",ink:"#e7f6ff",muted:"#8fbad3",meta:"#020b13"},minuz:{gradA:"#b7b7b7",gradB:"#4b4b4b",bg:"#050505",panel:"#101010",ink:"#f3f3f3",muted:"#a5a5a5",meta:"#050505"},hanah:{gradA:"#ffb3f8",gradB:"#70d7ff",bg:"#130514",panel:"#1c0b1e",ink:"#ffeefe",muted:"#c9a4d8",meta:"#160819"},metalux:{gradA:"#f5ff8a",gradB:"#8af5ff",bg:"#080b02",panel:"#101507",ink:"#f9ffe6",muted:"#c6d39b",meta:"#090d03"},cooplux:{gradA:"#ff9b6b",gradB:"#ffde6b",bg:"#120606",panel:"#1d0b0a",ink:"#fff4ea",muted:"#e5b7a1",meta:"#170807"},fitlux:{gradA:"#7cffaf",gradB:"#7cbcff",bg:"#04140a",panel:"#071c11",ink:"#e9fff2",muted:"#9fd0aa",meta:"#04150c"}};const THEMES=Object.assign({},DEFAULT_THEME,window.KOB_VOICE_THEME||{});function setVar(name,value){if(value!=null&&value!==""){root.style.setProperty(name,value)}}function applyTheme(id){const key=id&&String(id).toLowerCase()||"neutral";const cfg=THEMES[key]||THEMES.neutral;setVar("--grad-a",cfg.gradA);setVar("--grad-b",cfg.gradB);setVar("--bg",cfg.bg);setVar("--panel",cfg.panel);setVar("--ink",cfg.ink);setVar("--muted",cfg.muted);if(metaTheme&&cfg.meta)metaTheme.setAttribute("content",cfg.meta);if(key==="neutral"){body.removeAttribute("data-voice-arch")}else{body.setAttribute("data-voice-arch",key)}}window.KOB_APPLY_VOICE_THEME=applyTheme;function detectArchFromUtterance(u){const t=(u&&u.text||"").toLowerCase();if(!t)return null;if(window.KOBLLUX_VOICES){for(const k in window.KOBLLUX_VOICES){if(!Object.prototype.hasOwnProperty.call(window.KOBLLUX_VOICES,k))continue;const arch=window.KOBLLUX_VOICES[k];const name=String(arch.name||k).toLowerCase();if(t.includes("["+name)||t.includes(name+"]")||t.includes(name+" —")||t.includes("## "+name)||t.includes(name)){return(arch.id||name||k).toLowerCase()}}}for(const k in THEMES){if(k==="neutral")continue;if(t.includes(k.toLowerCase()))return k.toLowerCase()}return null}const prevSpeak=window.speechSynthesis.speak.bind(window.speechSynthesis);const prevCancel=window.speechSynthesis.cancel.bind(window.speechSynthesis);window.speechSynthesis.speak=function(u){try{const archId=detectArchFromUtterance(u);if(archId){applyTheme(archId)}else{}}catch(e){console.warn("[KOB_VOICE_THEME_PATCH] erro ao detectar arquétipo",e)}return prevSpeak(u)};window.speechSynthesis.cancel=function(){try{applyTheme(null)}catch{}return prevCancel()};applyTheme(null)})();

// ===== SCRIPT 29 / 62 =====
(()=>{if(window.__KOBLLUX_VOICE_THEME_PATCH__)return;window.__KOBLLUX_VOICE_THEME_PATCH__=true;const COLOR_MAP={kobllux:{primary:"#00d8d8",secondary:"#d800d8",accent:"#39FFB6",bg_soft:"rgba(0,216,216,0.08)",glow:"0 0 18px rgba(0,216,216,0.55)"},cooplux:{primary:"#39FFB6",secondary:"#00d8d8",accent:"#ffffff",bg_soft:"rgba(57,255,182,0.10)",glow:"0 0 16px rgba(57,255,182,0.60)"},fitlux:{primary:"#FFC857",secondary:"#FFE39A",accent:"#22252f",bg_soft:"rgba(255,200,87,0.12)",glow:"0 0 16px rgba(255,200,87,0.70)"},atlas:{primary:"#6CCFF6",secondary:"#1B4965",accent:"#CAE9FF",bg_soft:"rgba(108,207,246,0.10)",glow:"0 0 14px rgba(108,207,246,0.55)"},nova:{primary:"#FF6FB5",secondary:"#FFD6E8",accent:"#FFE066",bg_soft:"rgba(255,111,181,0.12)",glow:"0 0 16px rgba(255,111,181,0.65)"},vitalis:{primary:"#00F5A0",secondary:"#00D9F5",accent:"#0b1720",bg_soft:"rgba(0,245,160,0.10)",glow:"0 0 18px rgba(0,245,160,0.65)"},pulse:{primary:"#A259FF",secondary:"#2D1B69",accent:"#F1E4FF",bg_soft:"rgba(162,89,255,0.12)",glow:"0 0 18px rgba(162,89,255,0.70)"},serena:{primary:"#7AD3A8",secondary:"#154734",accent:"#EAFBF3",bg_soft:"rgba(122,211,168,0.12)",glow:"0 0 16px rgba(122,211,168,0.65)"},kaos:{primary:"#FF5C8A",secondary:"#3D000F",accent:"#FFD6E0",bg_soft:"rgba(255,92,138,0.12)",glow:"0 0 20px rgba(255,92,138,0.75)"},genus:{primary:"#4EE1A0",secondary:"#193A3A",accent:"#E1FFF2",bg_soft:"rgba(78,225,160,0.10)",glow:"0 0 16px rgba(78,225,160,0.65)"},lumine:{primary:"#FFE066",secondary:"#FF9F1C",accent:"#2F2F40",bg_soft:"rgba(255,224,102,0.16)",glow:"0 0 18px rgba(255,224,102,0.75)"},rhea:{primary:"#00B894",secondary:"#055E55",accent:"#D1FFF6",bg_soft:"rgba(0,184,148,0.14)",glow:"0 0 16px rgba(0,184,148,0.65)"},solus:{primary:"#4B6584",secondary:"#0B1420",accent:"#E3EFFA",bg_soft:"rgba(75,101,132,0.16)",glow:"0 0 14px rgba(75,101,132,0.65)"},aion:{primary:"#00A8E8",secondary:"#001F54",accent:"#C4F1FF",bg_soft:"rgba(0,168,232,0.14)",glow:"0 0 16px rgba(0,168,232,0.70)"},uno:{primary:"#FFFFFF",secondary:"#BBBBBB",accent:"#FFFFFF",bg_soft:"rgba(255,255,255,0.05)",glow:"0 0 16px rgba(255,255,255,0.35)"},dual:{primary:"#FF9F1C",secondary:"#2EC4B6",accent:"#f5f5f5",bg_soft:"rgba(255,159,28,0.10)",glow:"0 0 14px rgba(255,159,28,0.65)"},trinity:{primary:"#00d8d8",secondary:"#FFE066",accent:"#ffffff",bg_soft:"rgba(0,216,216,0.09)",glow:"0 0 18px rgba(0,216,216,0.70)"},infodose:{primary:"#39FFB6",secondary:"#FFE066",accent:"#11141c",bg_soft:"rgba(57,255,182,0.12)",glow:"0 0 18px rgba(57,255,182,0.75)"},kodux:{primary:"#FF6FB5",secondary:"#5B2C6F",accent:"#FDEBFF",bg_soft:"rgba(91,44,111,0.18)",glow:"0 0 16px rgba(255,111,181,0.70)"},bllue:{primary:"#4A90E2",secondary:"#142850",accent:"#E3F2FF",bg_soft:"rgba(74,144,226,0.14)",glow:"0 0 16px rgba(74,144,226,0.70)"},minuz:{primary:"#FF3366",secondary:"#111111",accent:"#FFE3ED",bg_soft:"rgba(255,51,102,0.16)",glow:"0 0 16px rgba(255,51,102,0.75)"},hanah:{primary:"#FFB6C1",secondary:"#3C1F3C",accent:"#FFE9F0",bg_soft:"rgba(255,182,193,0.16)",glow:"0 0 16px rgba(255,182,193,0.70)"},metalux:{primary:"#B0E0E6",secondary:"#202733",accent:"#F0FBFF",bg_soft:"rgba(176,224,230,0.16)",glow:"0 0 18px rgba(176,224,230,0.70)"}};const root=document.documentElement;const body=document.body;function normalizeKey(s){return String(s||"").normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().replace(/[^a-z0-9]/g,"")}function detectArchKeyFromText(text){if(!text)return null;const raw=String(text);const trimmed=raw.trim();const lowAll=trimmed.toLowerCase();const m=trimmed.match(/^\[([^\]]+)\]/);if(m){const namePart=m[1].split("—")[0].split("-")[0].trim();const k=normalizeKey(namePart);if(COLOR_MAP[k])return k}for(const key of Object.keys(COLOR_MAP)){if(lowAll.includes(key))return key}try{if(window.KOB_TTS_VOICE_STYLE_HOOK){const arch=window.KOB_TTS_VOICE_STYLE_HOOK(raw);const k=normalizeKey(arch);if(COLOR_MAP[k])return k}}catch(e){}return null}function applyColorTheme(key){const cfg=COLOR_MAP[key];if(!cfg)return;root.style.setProperty("--kob-voice-primary",cfg.primary||"#00d8d8");root.style.setProperty("--kob-voice-secondary",cfg.secondary||cfg.primary||"#d800d8");root.style.setProperty("--kob-voice-accent",cfg.accent||"#ffffff");root.style.setProperty("--kob-voice-bg-soft",cfg.bg_soft||"rgba(0,0,0,0.25)");root.style.setProperty("--kob-voice-glow",cfg.glow||"0 0 0 transparent");if(body){body.setAttribute("data-voice-arch",key)}try{window.dispatchEvent(new CustomEvent("KOB_VOICE_COLOR",{detail:{id:key,color:cfg}}))}catch(e){}}const prevSpeak=window.speechSynthesis.speak.bind(window.speechSynthesis);window.speechSynthesis.speak=function(u){try{if(u instanceof SpeechSynthesisUtterance){const key=detectArchKeyFromText(u.text||"");if(key){applyColorTheme(key);console.log("🎨 KOBLLUX THEME →",key)}}}catch(e){console.warn("KOBLLUX_VOICE_THEME_PATCH error:",e)}return prevSpeak(u)};console.log("⚡ KOBLLUX_VOICE_THEME_PATCH ativo — cores dinâmicas por arquétipo")})();

// ===== SCRIPT 30 / 62 =====
(()=>{if(window.__KOB_THEME_TRANSITION_SOFT_OVERRIDE__)return;window.__KOB_THEME_TRANSITION_SOFT_OVERRIDE__=true;const css=`\n  :root{\n    /* duração padrão da transição de tema (pode ajustar aqui) */\n    --kob-voice-theme-duration: 6600ms;\n  }\n\n  /* Tudo que costuma mudar de cor quando o tema troca */\n  body,\n  .nebula,\n  .nebula-bg,\n  .page,\n  .page-inner,\n  details.acc,\n  .btn,\n  #fab,\n  .kob-tts-dock,\n  .kob-tts-panel.is-dock {\n    transition:\n      background-color var(--kob-voice-theme-duration) ease-in-out,\n      background        var(--kob-voice-theme-duration) ease-in-out,\n      box-shadow        var(--kob-voice-theme-duration) ease-in-out,\n      border-color      var(--kob-voice-theme-duration) ease-in-out,\n      color             var(--kob-voice-theme-duration) ease-in-out;\n  }\n  `;const style=document.createElement("style");style.id="KOB_THEME_TRANSITION_SOFT_CSS";style.textContent=css;document.head.appendChild(style);console.log("🎨 KOB_THEME_TRANSITION_SOFT_OVERRIDE ativo (fade ~1.1s)")})();

// ===== SCRIPT 31 / 62 =====
(()=>{if(window.__KOB_BG_FADE_OVERRIDE__)return;window.__KOB_BG_FADE_OVERRIDE__=true;const css=`\n  :root{\n    --kob-voice-theme-duration: 7800ms;\n  }\n\n  /* Fade suave pro fundo principal e o glow nebuloso */\n  body,\n  .nebula{\n    transition:\n      background-color var(--kob-voice-theme-duration) ease-in-out !important,\n      background        var(--kob-voice-theme-duration) ease-in-out !important,\n      box-shadow        var(--kob-voice-theme-duration) ease-in-out !important,\n      color             var(--kob-voice-theme-duration) ease-in-out !important,\n      filter            var(--kob-voice-theme-duration) ease-in-out !important;\n  }\n  `;const style=document.createElement("style");style.id="KOB_BG_FADE_CSS";style.textContent=css;document.head.appendChild(style);console.log("🎨 KOB_BG_FADE_OVERRIDE ativo (body + .nebula com fade ~1.2s)")})();

// ===== SCRIPT 32 / 62 =====
(()=>{if(window.__KOB_BUTTON_FADE_AND_TTS_SHADOW_PATCH__)return;window.__KOB_BUTTON_FADE_AND_TTS_SHADOW_PATCH__=true;const css=`\n  :root{\n    /* usa o mesmo timing do tema de voz, ou define aqui se quiser independente */\n    --kob-voice-theme-duration: 1100ms;\n  }\n\n  /* Fades suaves para botões, chips e afins */\n  .btn,\n  .chip,\n  button,\n  #fab,\n  .fab,\n  .menu button,\n  details.acc,\n  details.acc summary,\n  .kob-tts-dock button,\n  .kob-tts-panel.is-dock button{\n    transition:\n      background-color var(--kob-voice-theme-duration) ease-in-out,\n      background        var(--kob-voice-theme-duration) ease-in-out,\n      border-color      var(--kob-voice-theme-duration) ease-in-out,\n      color             var(--kob-voice-theme-duration) ease-in-out,\n      box-shadow        var(--kob-voice-theme-duration) ease-in-out;\n  }\n\n  /* Shadow mais discreto pro dock de TTS */\n  .kob-tts-dock{\n    box-shadow:\n      0 6px 14px rgba(0,0,0,.30),\n      inset 0 0 0 1px rgba(255,255,255,.04) !important;\n  }\n  `;const style=document.createElement("style");style.id="KOB_BUTTON_FADE_AND_TTS_SHADOW_CSS";style.textContent=css;document.head.appendChild(style);console.log("🎨 KOB_BUTTON_FADE_AND_TTS_SHADOW_PATCH ativo (fade botões + shadow TTS suave)")})();

// ===== SCRIPT 33 / 62 =====
(()=>{"use strict";function looksLikeRTF(text){if(!text)return false;const t=String(text).slice(0,250);if(/^\s*{\\rtf1/i.test(t))return true;if(/\\rtf1\\ansi/.test(t))return true;const slashCount=(t.match(/\\/g)||[]).length;if(slashCount>12&&/\\(fonttbl|colortbl|viewkind|pard|stylesheet)\b/.test(t))return true;return false}function decodeRTF(raw){if(!raw)return"";let txt=String(raw);txt=txt.replace(/\r\n?/g,"\n");txt=txt.replace(/\\par[d]?\b/g,"\n").replace(/\\line\b/g,"\n");txt=txt.replace(/\\'([0-9a-fA-F]{2})/g,(_,hex)=>{const code=parseInt(hex,16);return Number.isFinite(code)?String.fromCharCode(code):""});txt=txt.replace(/\\u(-?\d+)\??/g,(_,num)=>{let code=parseInt(num,10);if(!Number.isFinite(code))return"";if(code<0)code=65536+code;try{return String.fromCharCode(code)}catch{return""}});txt=txt.replace(/\\[a-zA-Z]+-?\d*(?:\s)?/g,"");txt=txt.replace(/[{}]/g,"");txt=txt.replace(/\n{3,}/g,"\n\n");return txt.trim()}if(typeof window.autoBuild==="function"){const orig=window.autoBuild;window.autoBuild=function(text){let t=text;if(looksLikeRTF(t)){try{const decoded=decodeRTF(t);window.__current_md=decoded;t=decoded;window.__current_title=(decoded.match(/^\s*#\s+(.+)$/m)||[])[1]||window.__current_title;window.toast&&toast("RTF decodificado → MD")}catch(e){console.warn("[RTF_RENDER] erro ao decodificar RTF",e)}}return orig(t)}}if(typeof window.autoBuildNested==="function"){const origN=window.autoBuildNested;window.autoBuildNested=function(text){let t=text;if(looksLikeRTF(t)){try{const decoded=decodeRTF(t);window.__current_md=decoded;t=decoded;window.__current_title=(decoded.match(/^\s*#\s+(.+)$/m)||[])[1]||window.__current_title;window.toast&&toast("RTF decodificado → MD")}catch(e){console.warn("[RTF_RENDER] erro ao decodificar RTF (nested)",e)}}return origN(t)}}window.RTF_RENDER={looksLike:looksLikeRTF,decode:decodeRTF}})();

// ===== SCRIPT 34 / 62 =====
(()=>{"use strict";function initAsciiCarousel(root=document){const marks=[...root.querySelectorAll("p")].filter(p=>p.textContent.trim().toLowerCase().startsWith("::anim"));for(const mark of marks){const cfg=mark.textContent.trim().slice(6).trim();const ms=(/(\d{2,5})/.exec(cfg)||[])[1]||1200;const frames=[];let n=mark.nextSibling;while(n&&!(n.nodeType===1&&n.matches("p")&&n.textContent.trim().toLowerCase()==="::end")){if(n.nodeType===1&&(n.matches("figure.ascii-card")||n.matches('pre[class*="language-ascii"],pre.language-text'))){frames.push(n)}n=n.nextSibling}if(!frames.length)continue;const wrap=document.createElement("div");wrap.className="ascii-anim";wrap.dataset.interval=ms;mark.replaceWith(wrap);frames.forEach(f=>wrap.appendChild(f));if(n&&n.textContent.trim().toLowerCase()==="::end")n.remove();setupAnim(wrap,+ms)}}function setupAnim(wrap,ms){const frames=[...wrap.children];frames.forEach((el,i)=>{el.style.display=i?"none":"block";el.classList.add("ascii-frame")});let i=0,playing=true,t=null;function step(){if(!playing)return;frames[i].style.display="none";i=(i+1)%frames.length;frames[i].style.display="block";t=setTimeout(step,ms)}t=setTimeout(step,ms);const ctrl=document.createElement("button");ctrl.className="anim-ctrl";ctrl.textContent="⏸︎";ctrl.onclick=()=>{playing=!playing;ctrl.textContent=playing?"⏸︎":"▶︎";if(playing){t=setTimeout(step,ms)}else{clearTimeout(t)}};wrap.prepend(ctrl)}document.addEventListener("DOMContentLoaded",()=>initAsciiCarousel(document));new MutationObserver(m=>m.forEach(x=>x.addedNodes&&x.addedNodes.forEach(n=>n.nodeType===1&&initAsciiCarousel(n)))).observe(document.body,{childList:true,subtree:true})})();

// ===== SCRIPT 35 / 62 =====
(()=>{"use strict";function looksLikeRTF(text){if(!text)return false;const t=String(text).slice(0,250);if(/^\s*{\\rtf1/i.test(t))return true;if(/\\rtf1\\ansi/.test(t))return true;const slashCount=(t.match(/\\/g)||[]).length;if(slashCount>12&&/\\(fonttbl|colortbl|viewkind|pard|stylesheet)\b/.test(t))return true;return false}function looksLikeHTML(text){if(!text)return false;const t=String(text).slice(0,400);if(/<!DOCTYPE html/i.test(t))return true;if(/<html[\s>]/i.test(t))return true;if(/<body[\s>]/i.test(t))return true;const tagCount=(t.match(/<\w+/g)||[]).length;return tagCount>5}function decodeRTF(raw){if(!raw)return"";let txt=String(raw);txt=txt.replace(/\r\n?/g,"\n");txt=txt.replace(/\\par[d]?\b/g,"\n").replace(/\\line\b/g,"\n");txt=txt.replace(/\\'([0-9a-fA-F]{2})/g,(_,hex)=>{const code=parseInt(hex,16);return Number.isFinite(code)?String.fromCharCode(code):""});txt=txt.replace(/\\u(-?\d+)\??/g,(_,num)=>{let code=parseInt(num,10);if(!Number.isFinite(code))return"";if(code<0)code=65536+code;try{return String.fromCharCode(code)}catch{return""}});txt=txt.replace(/\\[a-zA-Z]+-?\d*(?:\s)?/g,"");txt=txt.replace(/[{}]/g,"");txt=txt.replace(/\n{3,}/g,"\n\n");return txt.trim()}function htmlToPlain(mdLike){let t=String(mdLike||"");t=t.replace(/<br\s*\/?>/gi,"\n").replace(/<\/p>/gi,"\n\n").replace(/<\/div>/gi,"\n").replace(/<\/li>/gi,"\n");t=t.replace(/<li[^>]*>/gi,"- ");t=t.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi,(_m,g)=>"\n# "+g.trim()+"\n").replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi,(_m,g)=>"\n## "+g.trim()+"\n").replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi,(_m,g)=>"\n### "+g.trim()+"\n");t=t.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi,(_m,g)=>{const inner=g.replace(/<[^>]+>/g,"").trim();return inner?"\n> "+inner+"\n":"\n"});t=t.replace(/<style[\s\S]*?<\/style>/gi,"").replace(/<script[\s\S]*?<\/script>/gi,"").replace(/<[^>]+>/g,"");t=t.replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'");t=t.replace(/[ \t]+\n/g,"\n").replace(/\n{3,}/g,"\n\n");return t.trim()}function preprocessMaybe(text){let t=text;if(!t)return t;if(looksLikeRTF(t)){try{const decoded=decodeRTF(t);window.__current_md=decoded;window.__current_title=(decoded.match(/^\s*#\s+(.+)$/m)||[])[1]||window.__current_title;window.toast&&toast("RTF decodificado → MD");return decoded}catch(e){console.warn("[RTF/HTML_RENDER] erro RTF",e);return t}}if(looksLikeHTML(t)){try{const plain=htmlToPlain(t);window.__current_md=plain;window.__current_title=(plain.match(/^\s*#\s+(.+)$/m)||[])[1]||window.__current_title;window.toast&&toast("HTML limpo → texto");return plain}catch(e){console.warn("[RTF/HTML_RENDER] erro HTML",e);return t}}return t}if(typeof window.autoBuild==="function"){const orig=window.autoBuild;window.autoBuild=function(text){const t=preprocessMaybe(text);return orig(t)}}if(typeof window.autoBuildNested==="function"){const origN=window.autoBuildNested;window.autoBuildNested=function(text){const t=preprocessMaybe(text);return origN(t)}}window.RTF_RENDER={looksLikeRTF:looksLikeRTF,looksLikeHTML:looksLikeHTML,decodeRTF:decodeRTF,htmlToPlain:htmlToPlain}})();

// ===== SCRIPT 36 / 62 =====
(function(){const fab=document.getElementById("fab");const toggle=document.getElementById("fab-toggle");if(!fab||!toggle)return;document.addEventListener("click",e=>{const a=e.target.closest("[data-action]");if(a&&fab.classList.contains("open"))fab.classList.remove("open")});document.addEventListener("click",e=>{const withinFab=e.target.closest("#fab");if(!withinFab&&fab.classList.contains("open"))fab.classList.remove("open")},true)})();

// ===== SCRIPT 37 / 62 =====
function convertSourceToMD(raw){if(!raw)return"";if(/^{\\rtf/i.test(raw)){raw=raw.replace(/\\par[d]?/g,"\n").replace(/\\tab/g,"\t").replace(/\\'[0-9a-fA-F]{2}/g," ").replace(/\\[a-zA-Z]+\d*/g,"").replace(/[{}]/g,"").replace(/\n{2,}/g,"\n\n")}let text=raw.replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/\r\n?/g,"\n").trim();text=text.replace(/(?:^|\n)#[^\n]*\n#[^\n]*\n\s*([\w\W]*?)\n\s*<auto>\n([\w\W]*?)(?=\n{2,}|$)/g,function(_,headerLine,dataBlock){const header=headerLine.split("|").map(s=>s.trim()).filter(Boolean);if(!header.length)return _;const sep="|"+header.map(()=>"---").join("|")+"|";const rows=dataBlock.split("\n").map(l=>l.trim()).filter(l=>l&&!l.startsWith("#")).map(l=>{const cols=l.split("|").map(s=>s.trim());return"| "+cols.join(" | ")+" |"});return"\n| "+header.join(" | ")+" |\n"+sep+"\n"+rows.join("\n")+"\n"});text=text.replace(/\[\[btn:([a-z0-9_-]+)(?:\|([^\]]+))?\]\]/gi,function(_,act,label){return'<button class="btn action" data-action="'+act+'">'+(label||act)+"</button>"});text=text.replace(/\[voz:\s*([^\]]+)\s*\]/gi,"[voz:$1]").replace(/\[arch:\s*([^\]]+)\s*\]/gi,"[arch:$1]");const fences=(text.match(/```/g)||[]).length;if(fences%2===1)text+="\n```";return text}document.addEventListener("click",e=>{const btn=e.target.closest("#btn-converter");if(!btn)return;const ta=document.getElementById("srcText");if(!ta)return;const md=convertSourceToMD(ta.value||"");ta.value=md;if(window.toast)toast("Convertido (RTF→MD, tabelista, tokens, botões)")});

// ===== SCRIPT 38 / 62 =====
(function(){const fab=document.getElementById("fab");if(!fab)return;fab.addEventListener("click",e=>{const btn=e.target.closest("[data-action]");if(!btn)return;setTimeout(()=>{fab.classList.remove("open")},0)})})();

// ===== SCRIPT 39 / 62 =====
(()=>{if(window.__FORCE_LUCIANA_ARQ_OVERRIDE_V4__)return;window.__FORCE_LUCIANA_ARQ_OVERRIDE_V4__=true;if(!("speechSynthesis"in window))return;const synth=window.speechSynthesis;const PT=v=>/^pt/i.test(v.lang||"");const ES=v=>/^es/i.test(v.lang||"");const NORM=s=>String(s||"").normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase();function getVoicesSafe(){try{return synth.getVoices()||[]}catch{return[]}}const VOICE_MAP=Object.assign({Atlas:"pt_m",Nova:"Luciana",Vitalis:"Rocko",Pulse:"es_m",Artemis:"Monica",Serena:"Joana",Kaos:"Rocko",Genus:"pt_m",Lumine:"Monica",Solus:"es_m",Rhea:"Joana",Aion:"Monica"},window.ARQ_VOICE_MAP||{});window.ARQ_VOICE_MAP=VOICE_MAP;const NAME_F_PT=/(luciana|vitor[ioa]|camila|maria|sofia|joana)/i;const NAME_M_PT=/(daniel|reed|ricardo|miguel|thiago|henrique|felipe|jo[aã]o)/i;const NAME_F_ES=/(conchita|m[oó]nica|monica|paulina|luz)/i;const NAME_M_ES=/(jorge|fred|diego|sebasti[aá]n|sebastian)/i;function pickBySpec(spec,vs){if(!spec)return null;const s=String(spec).trim().toLowerCase();if(s==="pt_f")return vs.find(v=>PT(v)&&NAME_F_PT.test(v.name||""))||vs.find(PT)||null;if(s==="pt_m")return vs.find(v=>PT(v)&&NAME_M_PT.test(v.name||""))||vs.find(PT)||null;if(s==="es_f")return vs.find(v=>ES(v)&&NAME_F_ES.test(v.name||""))||vs.find(ES)||null;if(s==="es_m")return vs.find(v=>ES(v)&&NAME_M_ES.test(v.name||""))||vs.find(ES)||null;if(s==="pt")return vs.find(PT)||null;if(s==="es")return vs.find(ES)||null;const exact=vs.find(v=>NORM(v.name)===NORM(spec));if(exact)return exact;return vs.find(v=>NORM(v.name).includes(NORM(spec)))||null}const ARCH_RE=/^\s*\[\s*([a-zA-Z0-9_]+)\s*\]/;function applyArchetypeVoice(u,vs){try{const m=(u.text||"").match(ARCH_RE);if(!m)return false;const rawArch=m[1];const archKey=rawArch[0].toUpperCase()+rawArch.slice(1).toLowerCase();const spec=VOICE_MAP[archKey];if(!spec)return false;const v=pickBySpec(spec,vs);if(v){u.voice=v;if(!u.lang&&v.lang)u.lang=v.lang;return true}return false}catch{return false}}const NATIVE_SPEAK=window.__KOB_NATIVE_SPEAK__||synth.speak.bind(synth);const NATIVE_CANCEL=window.__KOB_NATIVE_CANCEL__||synth.cancel.bind(synth);window.__KOB_NATIVE_SPEAK__=NATIVE_SPEAK;window.__KOB_NATIVE_CANCEL__=NATIVE_CANCEL;let VOICES=getVoicesSafe();let ready=!!VOICES.length;const Q=[];let polTimer=null;let tries=0;function refreshVoices(){VOICES=getVoicesSafe();if(VOICES.length){ready=true;drainQueue();if(polTimer){clearInterval(polTimer);polTimer=null}}}function ensureVoices(){if(ready)return;if(typeof synth.onvoiceschanged==="object"){synth.onvoiceschanged=refreshVoices}if(!polTimer){polTimer=setInterval(()=>{tries++;refreshVoices();if(ready||tries>40){clearInterval(polTimer);polTimer=null}},150)}}function wireUtterance(u){try{if(u.__kob_wired_v4)return;u.__kob_wired_v4=true;applyArchetypeVoice(u,VOICES)}catch(e){console.warn("FORCE_LUCIANA_ARQ_OVERRIDE_v4 wireUtterance error",e)}}function drainQueue(){while(Q.length){const u=Q.shift();if(u.__kob_spoken_v4)continue;wireUtterance(u);u.__kob_spoken_v4=true;NATIVE_SPEAK(u)}}synth.speak=function(u){if(!(u instanceof SpeechSynthesisUtterance))return NATIVE_SPEAK(u);ensureVoices();if(!ready||!VOICES.length){Q.push(u);return}wireUtterance(u);return NATIVE_SPEAK(u)};synth.cancel=function(){Q.length=0;return NATIVE_CANCEL()};refreshVoices();window.setArchetypeVoiceMap=m=>Object.assign(VOICE_MAP,m||{})})();

// ===== SCRIPT 40 / 62 =====
(()=>{"use strict";if(!("speechSynthesis"in window)){console.warn("KOB_TTS_ARCH_GATILHO_PATCH_V1: SpeechSynthesis não disponível.");return}if(window.__KOB_TTS_ARCH_GATILHO_PATCH_V1__)return;window.__KOB_TTS_ARCH_GATILHO_PATCH_V1__=true;const synth=window.speechSynthesis;const prevSpeak=synth.speak.bind(synth);const VOICE_MAP=window.ARQ_VOICE_MAP||{};const ARCH_KEYS=Object.keys(VOICE_MAP);if(!ARCH_KEYS.length){console.warn("KOB_TTS_ARCH_GATILHO_PATCH_V1: VOICE_MAP vazio, nada a fazer.")}const DEFAULT_TRIGGERS={Atlas:[/\bupa[-\s]*atlas\b/i,/\bportal\s*\[\s*atlas\s*\]/i],Nova:[/\bvia\s*\[\s*nova\s*\]/i,/\bmente nova\b/i],Lumine:[/\blumine\b/i,/\barch[-\s]*lumine\b/i]};const TRIGGERS=Object.assign({},DEFAULT_TRIGGERS,window.ARQ_TRIGGERS||{});window.ARQ_TRIGGERS=TRIGGERS;const PT=v=>/^pt\b/i.test(v.lang||"");const ES=v=>/^es\b/i.test(v.lang||"");const NORM=s=>String(s||"").normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase();function getVoicesSafe(){try{return synth.getVoices()||[]}catch{return[]}}function pickBySpec(spec,vs){if(!spec)return null;const s=String(spec).trim().toLowerCase();const NAME_F_PT=/(luciana|vitor[ioa]|camila|maria|sofia|joana)/i;const NAME_M_PT=/(daniel|reed|ricardo|miguel|thiago|henrique|felipe|jo[aã]o)/i;const NAME_F_ES=/(conchita|m[oó]nica|monica|paulina|luz)/i;const NAME_M_ES=/(jorge|fred|diego|sebasti[aá]n|sebastian)/i;if(s==="pt_f")return vs.find(v=>PT(v)&&NAME_F_PT.test(v.name||""))||vs.find(PT)||null;if(s==="pt_m")return vs.find(v=>PT(v)&&NAME_M_PT.test(v.name||""))||vs.find(PT)||null;if(s==="es_f")return vs.find(v=>ES(v)&&NAME_F_ES.test(v.name||""))||vs.find(ES)||null;if(s==="es_m")return vs.find(v=>ES(v)&&NAME_M_ES.test(v.name||""))||vs.find(ES)||null;if(s==="pt")return vs.find(PT)||null;if(s==="es")return vs.find(ES)||null;const exact=vs.find(v=>NORM(v.name)===NORM(spec));if(exact)return exact;return vs.find(v=>NORM(v.name).includes(NORM(spec)))||null}function detectArchetypeKey(text){if(!text||!ARCH_KEYS.length)return null;const raw=String(text);const lower=raw.toLowerCase();for(const key of ARCH_KEYS){const n=key.toLowerCase();const bracket=new RegExp(`[$begin:math:display$\\\\(\\\\{<]+\\\\s*${n}\\\\s*[\\$end:math:display$\\)\\}>]+`);if(bracket.test(lower))return key;const header=new RegExp(`^\\s*${n}\\s*[:\\-–—·>]`);if(header.test(lower))return key;const middle=new RegExp(`[\\s\\|:>\\-\\[]${n}[\\s\\|<\\-:!,.?]`);if(middle.test(lower))return key;const arr=TRIGGERS[key]||[];for(const rx of arr){try{if(rx.test(raw)||rx.test(lower))return key}catch(e){}}}return null}function stripArchetypeTags(text,key){if(!text||!key)return text;const n=key.toLowerCase();const genericBrackets=new RegExp(`[\\[$begin:math:text$\\\\{<]+\\\\s*${n}\\\\s*[\\\\]\\$end:math:text$\\}>]+\\s*`,"ig");let out=text.replace(genericBrackets,"");const header=new RegExp(`^\\s*${n}\\s*[:\\-–—·>]\\s*`,"i");out=out.replace(header,"");return out.trim()||text}synth.speak=function(u){try{if(u instanceof SpeechSynthesisUtterance&&ARCH_KEYS.length){let text=String(u.text||"");const arch=detectArchetypeKey(text);if(arch){const voices=getVoicesSafe();const spec=VOICE_MAP[arch];const v=spec?pickBySpec(spec,voices):null;if(v){u.voice=v;if(!u.lang&&v.lang)u.lang=v.lang;u.__kob_arch=arch;u.text=stripArchetypeTags(text,arch);console.log("🎙️ ARCH_GATILHO",arch,"→",v.name,v.lang)}}}}catch(e){console.warn("KOB_TTS_ARCH_GATILHO_PATCH_V1 error",e)}return prevSpeak(u)};console.log("⚡ KOB_TTS_ARCH_GATILHO_PATCH_V1 ativo — tags & gatilhos de arquétipo liberados")})();

// ===== SCRIPT 41 / 62 =====
window.ARQ_VOICE_MAP={Atlas:"pt_m",Nova:"pt_f",Ion:"es_m",Solus:"es_m",Artemis:"es_f",Pulse:"es_m"};window.ARQ_TRIGGERS={Atlas:[/\bUPA-ATLAS\b/i,/\bPORTAL\s*\[\s*ATLAS\s*\]/i,"BASE ATLAS","ATLAS NA BASE"],Nova:[/\bMENTE NOVA\b/i,/\bTRINDADE\s+NOVA\b/i,"NOVA ARQUETÍPICA","NOVA EM CENA"],Aion:["MODO ION","ION EM CARGA","IONIZAR O CAMPO","ION FLUXO","AI·ON LIGADO"],Solus:["EIXO SOLUS","SOLUS CENTRAL","SOLUS NO COMANDO","SOLUS EM ÓRBITA","DECISÃO SOLUS"],Artemis:["ALVO ARTEMIS","MIRA ARTEMIS","ARTEMIS EM CAÇA","FOCO ARTEMIS","RITUAL ARTEMIS"],Pulse:["PULSO ATIVO","PULSE 3·6·9","RITMO DO PULSE","BPM DO PULSE","PULSE NO BPM"]};

// ===== SCRIPT 42 / 62 =====
(function(){const fallbackArchetypes=[{id:"kobllux",name:"KOBLLUX",tone:"Núcleo do sistema, oracular",modulation:"Grave-médio, presença de comando, ritmo estável.",voice:"Luciana",lang:"pt-BR",rate:.98,pitch:.48,color:"#22D3EE",theme:{primary:"#22D3EE",secondary:"#7dd3fc",bgSoft:"radial-gradient(circle at 30% 20%, rgba(34,211,238,.08), transparent)",glow:"0 0 18px rgba(34,211,238,.55)"}}];const ARCHETYPES=Array.isArray(window.ARCHETYPES)&&window.ARCHETYPES.length?window.ARCHETYPES:fallbackArchetypes;window.ARCHETYPES=ARCHETYPES;window.KOBLLUX_VOICES=ARCHETYPES.reduce((acc,a)=>{acc[String(a.name||a.id||"").toLowerCase()]=a;acc[String(a.id||"").toLowerCase()]=a;return acc},window.KOBLLUX_VOICES||{});const els={voiceSelect:document.getElementById("voiceSelect"),rateRange:document.getElementById("rateRange"),rateOut:document.getElementById("rateOut"),pitchRange:document.getElementById("pitchRange"),pitchOut:document.getElementById("pitchOut"),voiceCount:document.getElementById("voiceCount"),archSelect:document.getElementById("archSelect"),archStatus:document.getElementById("archStatus"),archUserBadge:document.getElementById("archUserBadge"),saveArchBtn:document.getElementById("saveArchBtn"),exportArchBtn:document.getElementById("exportArchBtn")};const ARCH_KEY="di_nebula_arch_v1";const safeUserName=name=>{const v=String(name||localStorage.getItem("di_userName")||window.di_userName||"Convidado").trim();return v||"Convidado"};const normalize=v=>String(v||"").trim().toLowerCase().replace(/\s+/g,"_").replace(/[^a-z0-9_\-]/g,"");const storageKeyForUser=userName=>`${ARCH_KEY}:${normalize(userName)||"convidado"}`;const readSavedArch=userName=>{try{const raw=localStorage.getItem(storageKeyForUser(userName));return raw?JSON.parse(raw):null}catch(err){console.warn("[ARCH] leitura falhou",err);return null}};const writeSavedArch=(userName,payload)=>{localStorage.setItem(storageKeyForUser(userName),JSON.stringify(payload));localStorage.setItem("di_nebula_arch_last",JSON.stringify(payload));window.dispatchEvent(new CustomEvent("KOBLLUX_ARCH_SAVED",{detail:payload}))};const resolveArch=userName=>{const saved=readSavedArch(userName);if(saved?.arch?.id){const match=ARCHETYPES.find(a=>normalize(a.id)===normalize(saved.arch.id)||normalize(a.name)===normalize(saved.arch.id));if(match)return{...match,...saved.arch}}const direct=ARCHETYPES.find(a=>normalize(a.id)===normalize(userName)||normalize(a.name)===normalize(userName));if(direct)return direct;return ARCHETYPES[0]||{id:normalize(userName)||"custom",name:String(userName||"Custom").toUpperCase(),voice:"",lang:"",rate:1.01,pitch:.871}};const getPlaybackState=()=>({voice:els.voiceSelect?.value||"",rate:+(els.rateRange?.value||1),pitch:+(els.pitchRange?.value||1)});const applyArchToPlayback=(arch,{persist:persist=false}={})=>{if(!arch)return;if(els.archSelect&&arch.id)els.archSelect.value=arch.id;if(els.archUserBadge)els.archUserBadge.textContent=`user: ${safeUserName()}`;if(els.archStatus){els.archStatus.textContent=`${arch.name||arch.id} · id: ${arch.id} · voice: ${arch.voice||"—"}`}const voiceName=arch.voice||"";if(voiceName&&els.voiceSelect){const opt=[...els.voiceSelect.options].find(o=>String(o.value).toLowerCase()===String(voiceName).toLowerCase());if(opt)els.voiceSelect.value=opt.value}if(typeof arch.rate==="number"&&els.rateRange){els.rateRange.value=String(arch.rate);if(els.rateOut)els.rateOut.textContent=`${Number(arch.rate).toFixed(1)}×`}if(typeof arch.pitch==="number"&&els.pitchRange){els.pitchRange.value=String(arch.pitch);if(els.pitchOut)els.pitchOut.textContent=Number(arch.pitch).toFixed(2)}if(arch.theme){document.documentElement.style.setProperty("--kob-voice-primary",arch.theme.primary||"#22D3EE");document.documentElement.style.setProperty("--kob-voice-secondary",arch.theme.secondary||"#7dd3fc");document.documentElement.style.setProperty("--kob-voice-glow",arch.theme.glow||"0 0 18px rgba(34,211,238,.55)");document.documentElement.style.setProperty("--kob-voice-bg-soft",arch.theme.bgSoft||"transparent")}if(persist){saveCurrentArch()}};const populateArchOptions=()=>{if(!els.archSelect||els.archSelect.options.length)return;ARCHETYPES.forEach(a=>{const opt=document.createElement("option");opt.value=String(a.id||a.name||"");opt.textContent=a.name||a.id||"—";els.archSelect.appendChild(opt)})};const refreshArchStatus=()=>{const userName=safeUserName();const currentArch=resolveArch(userName);if(els.archUserBadge)els.archUserBadge.textContent=`user: ${userName}`;if(els.archSelect&&ARCHETYPES.length){populateArchOptions();els.archSelect.value=currentArch.id}if(els.archStatus){const saved=readSavedArch(userName);els.archStatus.textContent=saved?`Salvo em ${userName} · ${saved.arch?.name||saved.arch?.id||"—"} (${saved.arch?.id||"—"})`:`Ativo para ${userName} · ${currentArch.name||currentArch.id}`}return currentArch};const saveCurrentArch=()=>{const userName=safeUserName();const archId=els.archSelect?.value||resolveArch(userName).id;const arch=ARCHETYPES.find(a=>String(a.id)===String(archId))||resolveArch(userName);const playback=getPlaybackState();const payload={userName:userName,archId:arch.id,savedAt:(new Date).toISOString(),arch:{...arch,playback:playback,userName:userName}};writeSavedArch(userName,payload);if(els.archStatus){els.archStatus.textContent=`Salvo em ${userName} · ${arch.name||arch.id} (${arch.id})`}return payload};const exportCurrentArch=()=>{const userName=safeUserName();const saved=readSavedArch(userName)||saveCurrentArch();const payload=saved?.arch?saved:saveCurrentArch();const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`${normalize(userName)}_${normalize(payload.arch?.id||"arch")}.json`;document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url)};const mountArchUI=()=>{const current=refreshArchStatus();if(!els.archSelect)return;populateArchOptions();if(current?.id)els.archSelect.value=current.id;applyArchToPlayback(current,{persist:false});els.archSelect.addEventListener("change",()=>{const arch=ARCHETYPES.find(a=>String(a.id)===String(els.archSelect.value));if(arch){applyArchToPlayback(arch,{persist:false});saveCurrentArch()}});els.saveArchBtn?.addEventListener("click",()=>{const saved=saveCurrentArch();if(saved){els.archStatus&&(els.archStatus.textContent=`Salvo em ${saved.userName} · ${saved.arch?.name||saved.archId} (${saved.archId})`)}});els.exportArchBtn?.addEventListener("click",exportCurrentArch);["voiceSelect","rateRange","pitchRange"].forEach(id=>{const el=document.getElementById(id);if(!el)return;el.addEventListener("change",()=>{refreshArchStatus()});el.addEventListener("input",()=>{refreshArchStatus()})});window.addEventListener("KOBLLUX_ARCH_REQUEST_REFRESH",refreshArchStatus)};const patchUpdateInterface=()=>{const original=window.updateInterface;if(typeof original==="function"&&!original.__archPatched){const wrapped=function(name){const result=original.apply(this,arguments);try{refreshArchStatus()}catch(err){console.warn("[ARCH] refresh falhou",err)}return result};wrapped.__archPatched=true;window.updateInterface=wrapped}};const boot=()=>{mountArchUI();patchUpdateInterface();refreshArchStatus();const userName=safeUserName();const saved=readSavedArch(userName);if(saved?.arch){applyArchToPlayback(saved.arch,{persist:false})}else{const guessed=resolveArch(userName);applyArchToPlayback(guessed,{persist:false});saveCurrentArch()}};if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",boot,{once:true})}else{boot()}window.NEBULA_ARCH={getUserName:safeUserName,get:readSavedArch,save:saveCurrentArch,export:exportCurrentArch,list:()=>ARCHETYPES.slice()}})();

// ===== SCRIPT 43 / 62 =====
(function KOB_MINIMAL_HEADER_BRIDGE(){"use strict";if(window.__KOB_MINIMAL_HEADER_ACTIVE__)return;window.__KOB_MINIMAL_HEADER_ACTIVE__=true;var ARC={ATLAS:{n:"Atlas",c1:"#78e3ff",c2:"#b978ff",sig:[57,[0,4,7,12,7,4],.12,.09,"triangle"]},NOVA:{n:"Nova",c1:"#ff6b6b",c2:"#ffb347",sig:[57,[0,7,11,16,11],.15,.08,"sine"]},VITALIS:{n:"Vitalis",c1:"#4ecdc4",c2:"#45b7d1",sig:[57,[0,7,4,0,-5],.1,.05,"triangle"]},PULSE:{n:"Pulse",c1:"#a8e6cf",c2:"#d4a5a5",sig:[45,[0,3,7,10,7,3],.12,.06,"square"]},ARTEMIS:{n:"Artemis",c1:"#ffd93d",c2:"#ff9f1c",sig:[45,[0,3,7,12,15],.14,.08,"sine"]},SERENA:{n:"Serena",c1:"#b8e1ff",c2:"#a0b9ff",sig:[57,[0,4,9,14,9,4],.16,.1,"sine"]},KAOS:{n:"Kaos",c1:"#ff8066",c2:"#b624ff",sig:[33,[0,1,3,8,3,1,0],.09,.04,"sawtooth"]},GENUS:{n:"Genus",c1:"#95e1d3",c2:"#f38181",sig:[45,[0,3,7,8,7,3],.13,.08,"sine"]},LUMINE:{n:"Lumine",c1:"#f9f3b2",c2:"#ffe69b",sig:[57,[0,4,9,12,16,12],.11,.06,"triangle"]},SOLUS:{n:"Solus",c1:"#ffb347",c2:"#ff8c42",sig:[45,[0,2,7,2,-5],.2,.14,"sine"]},RHEA:{n:"Rhea",c1:"#b5eaea",c2:"#80b3ff",sig:[57,[0,5,7,12,7,5,0],.13,.09,"sine"]},AION:{n:"Aion",c1:"#c79aff",c2:"#9f7aff",sig:[45,[0,3,8,12,8,3],.14,.09,"sine"]},KODUX:{n:"Kodux",c1:"#F97316",c2:"#fb923c",sig:[33,[0,3,6,3,0,-5],.1,.05,"sawtooth"]},BLLUE:{n:"Bllue",c1:"#8fd3ff",c2:"#b8e1ff",sig:[45,[0,3,7,6,3,0],.12,.07,"triangle"]},JESUS:{n:"Jesus",c1:"#FFD700",c2:"#FFB84D",sig:[57,[0,7,12,19,12],.22,.16,"sine"]},KOBLLUX:{n:"KOBLLUX",c1:"#22D3EE",c2:"#0E7C9E",sig:[57,[0,3,7,10,14,10],.15,.09,"triangle"]},INFODOSE:{n:"Infodose",c1:"#22C55E",c2:"#166534",sig:[57,[0,2,5,7,9,12,9],.11,.06,"sine"]}};var ARCH_LIST=Object.keys(ARC);window.KOB_SONETO_ARCH=(localStorage.getItem("di_activeArch")||"KOBLLUX").toUpperCase();if(!ARC[window.KOB_SONETO_ARCH])window.KOB_SONETO_ARCH="KOBLLUX";function getUserHash(){var rawName=window.FC_STATE&&window.FC_STATE.user||localStorage.getItem("di_userName")||localStorage.getItem("tl_user_name")||document.documentElement.dataset.diName||"Convidado";var clean=String(rawName).trim()||"Convidado";var seed=0;for(var i=0;i<clean.length;i++)seed+=clean.charCodeAt(i);return{name:clean,seed:seed,h1:seed%360,h2:seed*37%360}}function hexToRgb(h){h=String(h).replace("#","");if(h.length===3)h=h.split("").map(function(c){return c+c}).join("");return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}function mix(a,b,t){var A=hexToRgb(a),B=hexToRgb(b);return"#"+A.map(function(v,i){return Math.round(v+(B[i]-v)*t).toString(16).padStart(2,"0")}).join("")}var root=document.documentElement;var statusEl=document.getElementById("kob-header-status");var activeDocId=null;function applyLayers(activeArch){var uHash=getUserHash();var A=ARC[String(activeArch||"KOBLLUX").toUpperCase()]||ARC.KOBLLUX;var baseC1="hsl("+uHash.h1+", 88%, 58%)";var baseC2="hsl("+uHash.h2+", 82%, 48%)";var archAccent=mix(A.c1,A.c2,.35);root.style.setProperty("--kob-hash-c1",baseC1);root.style.setProperty("--kob-hash-c2",baseC2);root.style.setProperty("--kob-L-primary",baseC1);root.style.setProperty("--kob-L-secondary",archAccent);root.style.setProperty("--kob-L-a1",A.c1);root.style.setProperty("--kob-L-a2",A.c2);var btn=document.getElementById("kob-soneto-arch-btn");if(btn){btn.style.setProperty("--pill-base-1",baseC1);btn.style.setProperty("--pill-base-2",baseC2);btn.style.setProperty("--pill-arch-accent",archAccent);btn.title=A.n+" · "+uHash.name}if(statusEl&&!activeDocId){statusEl.textContent=A.n+" · Analisando"}}var KOBSonoro=window.KOBSonoro=window.KOBSonoro||{};var SND={started:false,lead:null};async function ensureAudio(){if(SND.started)return true;if(typeof Tone==="undefined")return false;try{await Tone.start()}catch(e){}try{var lim=new Tone.Limiter(-2).toDestination();var rev=new Tone.Reverb({decay:3.5,wet:.4}).connect(lim);var del=new Tone.FeedbackDelay("8n",.25).connect(rev);SND.lead=new Tone.PolySynth(Tone.Synth,{oscillator:{type:"triangle"},envelope:{attack:.02,decay:.3,sustain:.2,release:1.2}}).connect(del);SND.lead.volume.value=-8;SND.started=true;return true}catch(e){return false}}function mtof(m){return 440*Math.pow(2,(m-69)/12)}KOBSonoro.transition=async function(arch){var a=String(arch||window.KOB_SONETO_ARCH||"KOBLLUX").toUpperCase();var sig=(ARC[a]||ARC.KOBLLUX).sig;if(!await ensureAudio())return;try{SND.lead.set({oscillator:{type:sig[4]}})}catch(e){}try{SND.lead.releaseAll(Tone.now())}catch(e){}var t=Tone.now()+.05;sig[1].forEach(function(off){var f=mtof(sig[0]+off);try{SND.lead.triggerAttackRelease(f,sig[2],t)}catch(e){}t+=sig[3]})};function setArch(name,silent){name=String(name||"KOBLLUX").toUpperCase();if(!ARC[name])name="KOBLLUX";window.KOB_SONETO_ARCH=name;localStorage.setItem("di_activeArch",name);if(document.body){document.body.setAttribute("data-arch",name.toLowerCase());document.body.setAttribute("data-voice-arch",name.toLowerCase())}applyLayers(name);if(typeof window.KOB_APPLY_VOICE_THEME==="function"){try{window.KOB_APPLY_VOICE_THEME(name.toLowerCase())}catch(e){}}try{window.dispatchEvent(new CustomEvent("kob:arch",{detail:{arch:name,hash:getUserHash()}}))}catch(e){}if(!silent){try{KOBSonoro.transition(name)}catch(e){}}return name}var archBtn=document.getElementById("kob-soneto-arch-btn");if(archBtn){archBtn.addEventListener("click",function(e){e.stopPropagation();var i=ARCH_LIST.indexOf(window.KOB_SONETO_ARCH);var next=ARCH_LIST[(i+1)%ARCH_LIST.length];setArch(next,false);if(typeof window.toast==="function")window.toast("◐ "+ARC[next].n)})}var DOC_PILLS_KEY="di_doc_pills_v1";var docPills=[];var trackEl=document.getElementById("kobDocPillsTrack");var quickInput=document.getElementById("kobQuickFileInput");var quickBtn=document.getElementById("kob-quick-upload-btn");var dropOverlay=document.getElementById("kob-drop-overlay");function loadDocPills(){try{docPills=JSON.parse(localStorage.getItem(DOC_PILLS_KEY)||"[]")}catch(e){docPills=[]}}function saveDocPills(){try{localStorage.setItem(DOC_PILLS_KEY,JSON.stringify(docPills))}catch(e){if(typeof window.toast==="function")window.toast("Storage cheio")}}function getExtColor(name){var ext=(String(name).split(".").pop()||"").toLowerCase();if(ext==="md"||ext==="markdown")return"#22D3EE";if(ext==="html"||ext==="htm")return"#F97316";return"#A78BFA"}function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}function openDocInMonolith(doc){if(!doc)return;activeDocId=doc.id;window.__current_doc_id=doc.id;window.__current_title=doc.title||doc.name.replace(/\.(txt|md|markdown|html|htm|rtf)$/i,"");window.__current_md=doc.content;var ta=document.getElementById("srcText");if(ta)ta.value=doc.content;const builder=window.TLResumeD7?.preferredBuilder?.()||window.autoBuild;if(typeof builder==="function")builder(doc.content);if(statusEl)statusEl.textContent="Doc · "+doc.name;renderDocPills()}function removeDocPill(id){docPills=docPills.filter(function(d){return d.id!==id});if(activeDocId===id){activeDocId=null;var A=ARC[window.KOB_SONETO_ARCH]||ARC.KOBLLUX;if(statusEl)statusEl.textContent=A.n+" · Analisando"}saveDocPills();renderDocPills()}function renderDocPills(){if(!trackEl)return;trackEl.innerHTML="";docPills.forEach(function(doc){var pill=document.createElement("div");pill.className="kob-doc-pill"+(doc.id===activeDocId?" active":"");pill.title=doc.name;pill.innerHTML='<span class="ext-dot" style="background:'+getExtColor(doc.name)+'"></span>'+'<span class="doc-name">'+esc(doc.title||doc.name)+"</span>"+'<span class="close-doc" data-del="'+doc.id+'" title="Fechar pílula">×</span>';pill.addEventListener("click",function(e){if(e.target&&e.target.dataset&&e.target.dataset.del){e.stopPropagation();removeDocPill(e.target.dataset.del);return}openDocInMonolith(doc)});trackEl.appendChild(pill)})}function ingestFile(file){if(!file)return;var reader=new FileReader;reader.onload=function(ev){var content=String(ev.target.result||"");var title="";if(/\.html?$/i.test(file.name)||file.type==="text/html"){const parsed=(new DOMParser).parseFromString(content,"text/html");title=(parsed.title||file.name.replace(/\.html?$/i,"")||"HTML").replace(/\s+/g," ").trim();const safeTitle=title.replace(/[<>]/g,"").replace(/^[#]+\s*/,"")||"HTML";const encoded=esc(content).replace(/\r/g,"&#13;").replace(/\n/g,"&#10;");content="# "+safeTitle+'\n\n<iframe title="'+esc(title)+'" srcdoc="'+encoded+'" loading="eager" allowfullscreen></iframe>'}var doc={title:title,id:"pill_"+Date.now()+"_"+Math.random().toString(36).slice(2,6),name:file.name||"doc.txt",content:content,updatedAt:Date.now()};docPills.unshift(doc);if(docPills.length>18)docPills.length=18;saveDocPills();openDocInMonolith(doc);if(typeof window.toast==="function")window.toast("+ Pílula: "+doc.name)};reader.readAsText(file)}if(quickBtn&&quickInput){quickBtn.addEventListener("click",function(e){e.stopPropagation();quickInput.click()});quickInput.addEventListener("change",function(e){var files=Array.from(e.target.files||[]);files.forEach(ingestFile);quickInput.value=""})}var modalFile=document.getElementById("fileInput");if(modalFile&&!modalFile.dataset.kobPillBound){modalFile.dataset.kobPillBound="1";modalFile.addEventListener("change",function(e){var f=e.target.files&&e.target.files[0];if(f&&!/\.(pdf)$/i.test(f.name)){ingestFile(f)}})}if(dropOverlay){window.addEventListener("dragover",function(e){e.preventDefault();dropOverlay.classList.add("active")});window.addEventListener("dragleave",function(e){if(!e.relatedTarget)dropOverlay.classList.remove("active")});window.addEventListener("drop",function(e){e.preventDefault();dropOverlay.classList.remove("active");var files=Array.from(e.dataTransfer&&e.dataTransfer.files||[]);files.forEach(ingestFile)})}window.addEventListener("di:interface:update",function(){applyLayers(window.KOB_SONETO_ARCH)});window.applyArch=function(n){return setArch(n,false)};window.KOBSoneto={version:"1.4-header-bridge",get arch(){return window.KOB_SONETO_ARCH},setArch:function(n){return setArch(n,false)},list:function(){return ARCH_LIST.slice()},transition:function(a){return KOBSonoro.transition(a)}};loadDocPills();setArch(window.KOB_SONETO_ARCH,true);renderDocPills()})();

// ===== SCRIPT 44 / 62 =====

{"css-3":[{"inicio":0,"fonte":"/* =========================================================\n"},{"inicio":61,"fonte":"   ALMASLIBER / iFSw — UNIFIED CORE  (u-base / clamp edition)\n"},{"inicio":123,"fonte":"   HEADER + SESSION + DOCK + MAXIMIZE/MINIMIZE + TABS\n"},{"inicio":177,"fonte":"   Conversão: 1u ≈ 10px no caso base (--u-base ≈ 10px)\n"},{"inicio":232,"fonte":"   ========================================================= */\n"},{"inicio":296,"fonte":":root {\n"},{"inicio":304,"fonte":"  /* ── UNIDADE-BASE FLUIDA (portada da FULL) ── */\n"},{"inicio":356,"fonte":"  --u-base: clamp(3px, calc(100vw / 44), 20px);\n\n"},{"inicio":405,"fonte":"  --safe-top: env(safe-area-inset-top, 0px);\n"},{"inicio":450,"fonte":"  --safe-right: env(safe-area-inset-right, 0px);\n"},{"inicio":499,"fonte":"  --safe-bottom: env(safe-area-inset-bottom, 0px);\n"},{"inicio":550,"fonte":"  --safe-left: env(safe-area-inset-left, 0px);\n"},{"inicio":597,"fonte":"\n"},{"inicio":598,"fonte":"  /* ── Tokens convertidos px → calc(var(--u-base) * N/10) ── */\n"},{"inicio":663,"fonte":"  --topbar-h:          calc(var(--u-base) * 5.8);\n"},{"inicio":713,"fonte":"  --header-h:          calc(var(--u-base) * 5.2);\n"},{"inicio":763,"fonte":"  --session-radius:    calc(var(--u-base) * 2.9);\n"},{"inicio":813,"fonte":"  --session-gap:       calc(var(--u-base) * 2.0);\n"},{"inicio":863,"fonte":"  --collapsed-h:       calc(var(--u-base) * 5.2);\n"},{"inicio":913,"fonte":"  --peek-h:            calc(var(--u-base) * 17.8);\n"},{"inicio":964,"fonte":"  --resize-hit:        0px;\n"},{"inicio":992,"fonte":"  --resize-corner:     calc(var(--u-base) * 5.4);\n"},{"inicio":1042,"fonte":"  --dock-bottom-gap:   calc(var(--u-base) * 8.0);\n  --dock-offset-x:     calc(var(--u-base) * -1.2);\n"},{"inicio":1143,"fonte":"\n"},{"inicio":1144,"fonte":"  /* z-index permanece abstrato — não escala */\n"},{"inicio":1192,"fonte":"  --z-base: 0;\n"},{"inicio":1207,"fonte":"  --z-content: 100;\n"},{"inicio":1227,"fonte":"  --z-header-system: 900;\n"},{"inicio":1253,"fonte":"  --z-header-main: 910;\n"},{"inicio":1277,"fonte":"  --z-session: 1000;\n  --z-session-header: 1010;\n"},{"inicio":1326,"fonte":"  --z-session-controls: 1020;\n"},{"inicio":1356,"fonte":"  --z-maximized: 94000;\n"},{"inicio":1380,"fonte":"  --z-maximized-header: 94010;\n"},{"inicio":1411,"fonte":"  --z-maximized-controls: 94020;\n"},{"inicio":1444,"fonte":"  --z-resize: 94030;\n"},{"inicio":1465,"fonte":"  --z-dock: 97000;\n"},{"inicio":1484,"fonte":"  --z-tab-switcher: 98000;\n}\n"},{"inicio":1513,"fonte":"* { box-sizing: border-box; }\n"},{"inicio":1543,"fonte":"html, body {\n"},{"inicio":1556,"fonte":"  width: 100%;\n"},{"inicio":1571,"fonte":"  min-width: 0;\n"},{"inicio":1587,"fonte":"  min-height: 100%;\n"},{"inicio":1607,"fonte":"  margin: 0;\n"},{"inicio":1620,"fonte":"  padding: 0;\n  overflow-x: hidden;\n"},{"inicio":1656,"fonte":"}\n"},{"inicio":1658,"fonte":"html { overflow-y: auto; -webkit-overflow-scrolling: touch; }\n"},{"inicio":1720,"fonte":"body {\n"},{"inicio":1727,"fonte":"  min-height: 100dvh;\n"},{"inicio":1749,"fonte":"  background: radial-gradient(circle at 50% 0%, #2a2a35 0%, #0f0f15 100%);\n"},{"inicio":1824,"fonte":"  color: #fff;\n"},{"inicio":1839,"fonte":"  font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif;\n}\n"},{"inicio":1941,"fonte":"body.ui-safe-vertical {\n"},{"inicio":1965,"fonte":"  padding-top: var(--safe-top);\n"},{"inicio":1997,"fonte":"  padding-bottom: var(--safe-bottom);\n"},{"inicio":2035,"fonte":"}\n"},{"inicio":2037,"fonte":"body.ui-immersive { padding: 0; overflow: hidden !important; }\n"},{"inicio":2100,"fonte":"#kxtsk-shell {\n"},{"inicio":2115,"fonte":"  position: relative;\n  width: 100%;\n"},{"inicio":2152,"fonte":"  min-height: 100dvh;\n"},{"inicio":2174,"fonte":"  overflow: visible;\n"},{"inicio":2195,"fonte":"  z-index: var(--z-base);\n"},{"inicio":2221,"fonte":"}\n"},{"inicio":2223,"fonte":".shell{margin-top: auto;}\n"},{"inicio":2249,"fonte":".almasliber, .almasliber .shell, #main-content {\n"},{"inicio":2298,"fonte":"  position: relative;\n  width: 100%;\n"},{"inicio":2335,"fonte":"  min-width: 0;\n"},{"inicio":2351,"fonte":"}\n"},{"inicio":2353,"fonte":".almasliber { min-height: 100dvh; }\n"},{"inicio":2389,"fonte":"/* HEADER SYSTEM */\n"},{"inicio":2409,"fonte":".topbar {\n"},{"inicio":2419,"fonte":"  position: relative;\n"},{"inicio":2441,"fonte":"  width: 100%;\n \n"},{"inicio":2458,"fonte":"  height: var(--topbar-h);\n"},{"inicio":2485,"fonte":"  min-height: var(--topbar-h);\n"},{"inicio":2516,"fonte":"  display: flex;\n"},{"inicio":2533,"fonte":"  align-items: center;\n"},{"inicio":2556,"fonte":"  justify-content: space-between;\n"},{"inicio":2590,"fonte":"  gap: calc(var(--u-base) * 1.2);\n"},{"inicio":2624,"fonte":"  padding: 0 calc(var(--u-base) * 1.2);\n  z-index: var(--z-header-system);\n"},{"inicio":2699,"fonte":"  isolation: isolate;\n"},{"inicio":2721,"fonte":"}\n"},{"inicio":2723,"fonte":"#system-topbar { z-index: var(--z-header-system); }\n"},{"inicio":2775,"fonte":"#main-header { z-index: var(--z-header-main); }\n"},{"inicio":2823,"fonte":"#main-header.header-visible {\n"},{"inicio":2853,"fonte":"  transform: translateY(0);\n"},{"inicio":2881,"fonte":"  opacity: 1;\n  pointer-events: auto;\n"},{"inicio":2919,"fonte":"}\n"},{"inicio":2921,"fonte":"#main-header.header-hidden {\n"},{"inicio":2950,"fonte":"  transform: translateY(-100%);\n"},{"inicio":2982,"fonte":"  opacity: 0;\n"},{"inicio":2996,"fonte":"  pointer-events: none;\n"},{"inicio":3020,"fonte":"}\n"},{"inicio":3022,"fonte":"#main-header { transition: transform .25s ease, opacity .2s ease; }\n.brand, .brandX, .os-brand {\n"},{"inicio":3119,"fonte":"  flex: 0 0 auto;\n"},{"inicio":3137,"fonte":"  display: flex;\n"},{"inicio":3154,"fonte":"  align-items: center;\n"},{"inicio":3177,"fonte":"  min-width: 0;\n"},{"inicio":3193,"fonte":"  font-weight: 800;\n"},{"inicio":3213,"fonte":"}\n"},{"inicio":3215,"fonte":".brandX { gap: calc(var(--u-base) * 0.7); font-size: calc(var(--u-base) * 1.3); letter-spacing: 1.3px; }\n.badgeX { font-size: calc(var(--u-base) * 0.9); opacity: .55; }\n"},{"inicio":3384,"fonte":".top-actions {\n"},{"inicio":3399,"fonte":"  min-width: 0;\n"},{"inicio":3415,"fonte":"  flex: 1 1 auto;\n"},{"inicio":3433,"fonte":"  display: flex;\n"},{"inicio":3450,"fonte":"  align-items: center;\n"},{"inicio":3473,"fonte":"  justify-content: flex-end;\n"},{"inicio":3502,"fonte":"  gap: calc(var(--u-base) * 0.8);\n}\n"},{"inicio":3538,"fonte":".icon-btn, .soft-btn, .launcher-btn, .win-go-btn {\n"},{"inicio":3589,"fonte":"  flex: 0 0 auto;\n"},{"inicio":3607,"fonte":"  border: 0;\n"},{"inicio":3620,"fonte":"  border-radius: calc(var(--u-base) * 1.2);\n"},{"inicio":3664,"fonte":"  min-height: calc(var(--u-base) * 3.0);\n"},{"inicio":3705,"fonte":"  display: inline-flex;\n"},{"inicio":3729,"fonte":"  align-items: center;\n  justify-content: center;\n"},{"inicio":3779,"fonte":"  color: #fff;\n"},{"inicio":3794,"fonte":"  cursor: pointer;\n"},{"inicio":3813,"fonte":"  font-weight: 600;\n"},{"inicio":3833,"fonte":"  touch-action: manipulation;\n"},{"inicio":3863,"fonte":"  -webkit-tap-highlight-color: transparent;\n"},{"inicio":3907,"fonte":"}\n"},{"inicio":3909,"fonte":".icon-btn { width: calc(var(--u-base) * 3.4); height: calc(var(--u-base) * 3.4); padding: 0; background: rgba(255,255,255,.08); }\n.soft-btn { padding: calc(var(--u-base) * 1.0) calc(var(--u-base) * 1.2); background: rgba(255,255,255,.08); }\n"},{"inicio":4150,"fonte":".launcher-btn { padding: calc(var(--u-base) * 1.0) calc(var(--u-base) * 1.2); background: rgba(0,242,255,.12); border: 1px solid rgba(0,242,255,.3); }\n"},{"inicio":4301,"fonte":".win-go-btn { padding: calc(var(--u-base) * 1.0) calc(var(--u-base) * 1.2); background: rgba(0,242,255,.12); }\n"},{"inicio":4412,"fonte":".icon-btn:active, .win-controls button:active, .dock-bubble:active { transform: scale(.94); }\n"},{"inicio":4506,"fonte":".win-navrow {\n"},{"inicio":4520,"fonte":"  display: flex;\n"},{"inicio":4537,"fonte":"  align-items: center;\n"},{"inicio":4560,"fonte":"  gap: calc(var(--u-base) * 0.8);\n  flex: 1 1 auto;\n"},{"inicio":4612,"fonte":"  min-width: 0;\n"},{"inicio":4628,"fonte":"  max-width: calc(var(--u-base) * 34);\n"},{"inicio":4667,"fonte":"  padding: 0 calc(var(--u-base) * 1.6) calc(var(--u-base) * 1.0);\n"},{"inicio":4733,"fonte":"}\n"},{"inicio":4735,"fonte":".win-urlbar {\n"},{"inicio":4749,"fonte":"  flex: 1 1 auto;\n"},{"inicio":4767,"fonte":"  min-width: 0;\n  padding: calc(var(--u-base) * 1.1) calc(var(--u-base) * 1.3);\n"},{"inicio":4847,"fonte":"  border-radius: calc(var(--u-base) * 1.3);\n"},{"inicio":4891,"fonte":"  border: 1px solid rgba(255,255,255,.12);\n"},{"inicio":4934,"fonte":"  background: rgba(255,255,255,.06);\n"},{"inicio":4971,"fonte":"  color: #fff;\n"},{"inicio":4986,"fonte":"  outline: none;\n"},{"inicio":5003,"fonte":"  font-size: calc(var(--u-base) * 1.0);\n"},{"inicio":5043,"fonte":"}\n.win-urlbar::placeholder { color: rgba(255,255,255,.45); }\n"},{"inicio":5104,"fonte":".win-urlbar:focus {\n"},{"inicio":5124,"fonte":"  border-color: rgba(0,242,255,.45);\n"},{"inicio":5161,"fonte":"  background: rgba(255,255,255,.09);\n"},{"inicio":5198,"fonte":"  box-shadow: 0 0 0 calc(var(--u-base) * 0.3) rgba(0,242,255,.08);\n"},{"inicio":5265,"fonte":"}\n"},{"inicio":5267,"fonte":"main, #main-content { position: relative; z-index: var(--z-content); }\n"},{"inicio":5338,"fonte":"#stackWrap {\n  position: relative;\n"},{"inicio":5373,"fonte":"  width: 100%;\n"},{"inicio":5388,"fonte":"  max-width: calc(var(--u-base) * 80);\n"},{"inicio":5427,"fonte":"  min-height: calc(100dvh - var(--topbar-h));\n"},{"inicio":5473,"fonte":"  margin: 0 auto;\n"},{"inicio":5491,"fonte":"  padding: 0;\n"},{"inicio":5505,"fonte":"  display: flex;\n"},{"inicio":5522,"fonte":"  flex-direction: column;\n  gap: var(--session-gap);\n"},{"inicio":5575,"fonte":"  overflow: visible;\n"},{"inicio":5596,"fonte":"  z-index: var(--z-content);\n"},{"inicio":5625,"fonte":"  isolation: isolate;\n"},{"inicio":5647,"fonte":"}\n"},{"inicio":5649,"fonte":"/* SESSION WINDOW */\n"},{"inicio":5670,"fonte":".session-window {\n"},{"inicio":5688,"fonte":"  position: relative;\n  width: 100%;\n"},{"inicio":5725,"fonte":"  height: calc(100dvh - var(--topbar-h));\n"},{"inicio":5767,"fonte":"  min-height: 0;\n"},{"inicio":5784,"fonte":"  margin: 0;\n"},{"inicio":5797,"fonte":"  padding: 0;\n"},{"inicio":5811,"fonte":"  display: flex;\n"},{"inicio":5828,"fonte":"  flex-direction: column;\n"},{"inicio":5854,"fonte":"  overflow: hidden;\n  background: rgba(30,30,35,.40);\n"},{"inicio":5908,"fonte":"  backdrop-filter: blur(calc(var(--u-base) * 2.0));\n"},{"inicio":5960,"fonte":"  -webkit-backdrop-filter: blur(calc(var(--u-base) * 2.0));\n"},{"inicio":6020,"fonte":"  border: 1px solid rgba(255,255,255,.08);\n"},{"inicio":6063,"fonte":"  border-radius: var(--session-radius);\n"},{"inicio":6103,"fonte":"  z-index: var(--z-session);\n"},{"inicio":6132,"fonte":"  transition: height .28s cubic-bezier(.16,1,.3,1), width .28s cubic-bezier(.16,1,.3,1), transform .28s ease, opacity .28s ease;\n"},{"inicio":6261,"fonte":"}\n.session-window .win-hdr {\n"},{"inicio":6290,"fonte":"  position: absolute;\n"},{"inicio":6312,"fonte":"  top: 0;\n"},{"inicio":6322,"fonte":"  left: 0;\n"},{"inicio":6333,"fonte":"  right: 0;\n"},{"inicio":6345,"fonte":"  width: 100%;\n"},{"inicio":6360,"fonte":"  height: var(--header-h);\n"},{"inicio":6387,"fonte":"  min-height: var(--header-h);\n  display: flex;\n"},{"inicio":6435,"fonte":"  align-items: center;\n"},{"inicio":6458,"fonte":"  padding: calc(var(--u-base) * 1.0) calc(var(--u-base) * 1.4);\n"},{"inicio":6522,"fonte":"  z-index: var(--z-session-header);\n"},{"inicio":6558,"fonte":"  background: transparent;\n"},{"inicio":6585,"fonte":"  user-select: none;\n"},{"inicio":6606,"fonte":"  -webkit-user-select: none;\n"},{"inicio":6635,"fonte":"  pointer-events: none;\n  touch-action: manipulation;\n"},{"inicio":6689,"fonte":"  isolation: isolate;\n"},{"inicio":6711,"fonte":"}\n"},{"inicio":6713,"fonte":".win-controls {\n"},{"inicio":6729,"fonte":"  position: relative;\n"},{"inicio":6751,"fonte":"  z-index: var(--z-session-controls);\n"},{"inicio":6789,"fonte":"  flex: 0 0 auto;\n"},{"inicio":6807,"fonte":"  display: flex;\n  align-items: center;\n"},{"inicio":6847,"fonte":"  gap: calc(var(--u-base) * 0.7);\n"},{"inicio":6881,"fonte":"  pointer-events: auto;\n"},{"inicio":6905,"fonte":"}\n"},{"inicio":6907,"fonte":".win-controls button {\n"},{"inicio":6930,"fonte":"  width: calc(var(--u-base) * 3.0);\n"},{"inicio":6966,"fonte":"  height: calc(var(--u-base) * 3.0);\n"},{"inicio":7003,"fonte":"  min-width: calc(var(--u-base) * 3.0);\n  min-height: calc(var(--u-base) * 3.0);\n"},{"inicio":7084,"fonte":"  padding: 0;\n"},{"inicio":7098,"fonte":"  display: grid;\n"},{"inicio":7115,"fonte":"  place-items: center;\n"},{"inicio":7138,"fonte":"  border: 0;\n"},{"inicio":7151,"fonte":"  border-radius: 50%;\n"},{"inicio":7173,"fonte":"  background: rgba(255,255,255,.10);\n"},{"inicio":7210,"fonte":"  color: #fff;\n  cursor: pointer;\n"},{"inicio":7244,"fonte":"  font-family: \"Noto Sans Symbols 2\", \"Noto Sans Symbols\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif;\n"},{"inicio":7362,"fonte":"  font-size: calc(var(--u-base) * 1.7);\n"},{"inicio":7402,"fonte":"  font-weight: 300;\n"},{"inicio":7422,"fonte":"  line-height: 1;\n"},{"inicio":7440,"fonte":"  touch-action: manipulation;\n"},{"inicio":7470,"fonte":"  -webkit-tap-highlight-color: transparent;\n"},{"inicio":7514,"fonte":"}\n.win-controls button:hover { background: rgba(255,255,255,.17); }\n"},{"inicio":7582,"fonte":"/* Tab counter button */\n"},{"inicio":7607,"fonte":".win-controls .tab-counter {\n"},{"inicio":7636,"fonte":"  width: auto;\n"},{"inicio":7651,"fonte":"  min-width: calc(var(--u-base) * 3.0);\n"},{"inicio":7691,"fonte":"  padding: 0 calc(var(--u-base) * 1.0);\n"},{"inicio":7731,"fonte":"  border-radius: calc(var(--u-base) * 2.0);\n"},{"inicio":7775,"fonte":"  background: rgba(0,242,255,.15);\n  font-size: calc(var(--u-base) * 1.2);\n"},{"inicio":7850,"fonte":"  font-weight: 600;\n"},{"inicio":7870,"fonte":"  color: #7af;\n"},{"inicio":7885,"fonte":"  letter-spacing: 0.3px;\n"},{"inicio":7910,"fonte":"}\n"},{"inicio":7912,"fonte":".session-window .win-frame {\n"},{"inicio":7941,"fonte":"  position: absolute;\n"},{"inicio":7963,"fonte":"  inset: 0;\n  width: 100%;\n"},{"inicio":7990,"fonte":"  height: 100%;\n"},{"inicio":8006,"fonte":"  min-width: 0;\n"},{"inicio":8022,"fonte":"  min-height: 0;\n"},{"inicio":8039,"fonte":"  border: 0;\n"},{"inicio":8052,"fonte":"  background: transparent;\n"},{"inicio":8079,"fonte":"  z-index: 1;\n"},{"inicio":8093,"fonte":"  display: block;\n}\n"},{"inicio":8113,"fonte":".session-window.collapsed {\n"},{"inicio":8141,"fonte":"  height: var(--collapsed-h) !important;\n"},{"inicio":8182,"fonte":"  min-height: var(--collapsed-h) !important;\n"},{"inicio":8227,"fonte":"  overflow: hidden !important;\n"},{"inicio":8258,"fonte":"}\n"},{"inicio":8260,"fonte":".session-window.collapsed .win-frame { visibility: hidden; pointer-events: none; }\n"},{"inicio":8343,"fonte":".session-window.peeked {\n  height: var(--peek-h) !important;\n"},{"inicio":8404,"fonte":"  min-height: var(--peek-h) !important;\n"},{"inicio":8444,"fonte":"}\n"},{"inicio":8446,"fonte":".session-window.peeked .win-frame { visibility: visible; pointer-events: auto; }\n"},{"inicio":8527,"fonte":".session-window.minimized {\n"},{"inicio":8555,"fonte":"  position: absolute !important;\n"},{"inicio":8588,"fonte":"  width: 1px !important;\n"},{"inicio":8613,"fonte":"  height: 1px !important;\n  min-width: 1px !important;\n"},{"inicio":8668,"fonte":"  min-height: 1px !important;\n"},{"inicio":8698,"fonte":"  opacity: 0 !important;\n"},{"inicio":8723,"fonte":"  pointer-events: none !important;\n"},{"inicio":8758,"fonte":"  transform: scale(.90) translateY(50px);\n"},{"inicio":8800,"fonte":"  overflow: hidden !important;\n"},{"inicio":8831,"fonte":"}\n"},{"inicio":8833,"fonte":".session-window.maximized {\n  position: fixed !important;\n"},{"inicio":8891,"fonte":"  inset: 0 !important;\n"},{"inicio":8914,"fonte":"  width: 100vw !important;\n"},{"inicio":8941,"fonte":"  height: 100dvh !important;\n"},{"inicio":8970,"fonte":"  min-width: 0 !important;\n"},{"inicio":8997,"fonte":"  min-height: 0 !important;\n"},{"inicio":9025,"fonte":"  max-width: none !important;\n"},{"inicio":9055,"fonte":"  max-height: none !important;\n  margin: 0 !important;\n"},{"inicio":9110,"fonte":"  padding: 0 !important;\n"},{"inicio":9135,"fonte":"  border: 0 !important;\n"},{"inicio":9159,"fonte":"  border-radius: 0 !important;\n"},{"inicio":9190,"fonte":"  overflow: hidden !important;\n"},{"inicio":9221,"fonte":"  z-index: var(--z-maximized) !important;\n"},{"inicio":9263,"fonte":"  transition: none !important;\n"},{"inicio":9294,"fonte":"}\n.session-window.maximized .win-hdr {\n"},{"inicio":9333,"fonte":"  position: absolute !important;\n"},{"inicio":9366,"fonte":"  inset: 0 0 auto 0 !important;\n"},{"inicio":9398,"fonte":"  width: 100% !important;\n"},{"inicio":9424,"fonte":"  height: var(--header-h) !important;\n"},{"inicio":9462,"fonte":"  z-index: var(--z-maximized-header) !important;\n"},{"inicio":9511,"fonte":"  pointer-events: none !important;\n"},{"inicio":9546,"fonte":"}\n.session-window.maximized .win-controls { pointer-events: auto !important; z-index: var(--z-maximized-controls) !important; }\n"},{"inicio":9674,"fonte":".session-window.maximized .win-frame {\n"},{"inicio":9713,"fonte":"  position: absolute !important;\n"},{"inicio":9746,"fonte":"  inset: 0 !important;\n"},{"inicio":9769,"fonte":"  width: 100% !important;\n"},{"inicio":9795,"fonte":"  height: 100% !important;\n"},{"inicio":9822,"fonte":"  z-index: 1 !important;\n"},{"inicio":9847,"fonte":"}\n"},{"inicio":9849,"fonte":"body.has-maximized { overflow: hidden !important; }\n"},{"inicio":9901,"fonte":"body.has-maximized .topbar { pointer-events: none; }\n"},{"inicio":9954,"fonte":"body.has-maximized .session-window.maximized .win-controls,\n"},{"inicio":10014,"fonte":"body.has-maximized .session-window.maximized .win-hdr { pointer-events: auto; }\n"},{"inicio":10094,"fonte":"/* Resize handles */\n"},{"inicio":10115,"fonte":".session-window .resize-handle {\n"},{"inicio":10148,"fonte":"  position: absolute;\n"},{"inicio":10170,"fonte":"  z-index: var(--z-resize);\n  background: transparent;\n"},{"inicio":10225,"fonte":"  touch-action: none;\n"},{"inicio":10247,"fonte":"  user-select: none;\n"},{"inicio":10268,"fonte":"  -webkit-user-select: none;\n"},{"inicio":10297,"fonte":"}\n"},{"inicio":10299,"fonte":".session-window .resize-y { left: 0; right: 0; bottom: 0; height: var(--resize-hit); cursor: ns-resize; }\n"},{"inicio":10405,"fonte":".session-window .resize-x { top: var(--header-h); right: 0; bottom: 0; width: var(--resize-hit); cursor: ew-resize; }\n"},{"inicio":10523,"fonte":".session-window .resize-corner { right: 0; bottom: 0; width: var(--resize-corner); height: var(--resize-corner); cursor: nwse-resize; }\n.session-window .resize-corner::before {\n"},{"inicio":10700,"fonte":"  content: \"\";\n"},{"inicio":10715,"fonte":"  position: absolute;\n"},{"inicio":10737,"fonte":"  right: calc(var(--u-base) * 1.0);\n"},{"inicio":10773,"fonte":"  bottom: calc(var(--u-base) * 1.0);\n"},{"inicio":10810,"fonte":"  width: calc(var(--u-base) * 1.6);\n"},{"inicio":10846,"fonte":"  height: calc(var(--u-base) * 1.6);\n"},{"inicio":10883,"fonte":"  border-radius: 50%;\n  background: rgba(255,255,255,.18);\n"},{"inicio":10942,"fonte":"  border: 1px solid rgba(255,255,255,.25);\n"},{"inicio":10985,"fonte":"  box-shadow: 0 0 calc(var(--u-base) * 1.4) rgba(0,242,255,.18);\n"},{"inicio":11050,"fonte":"  pointer-events: none;\n"},{"inicio":11074,"fonte":"}\n"},{"inicio":11076,"fonte":".session-window.maximized .resize-handle { display: none !important; }\n"},{"inicio":11147,"fonte":".session-window.suspended .win-frame { display: none; }\n"},{"inicio":11203,"fonte":".session-window.suspended::after {\n  content: \"⏸\";\n"},{"inicio":11254,"fonte":"  position: absolute;\n"},{"inicio":11276,"fonte":"  top: 50%;\n"},{"inicio":11288,"fonte":"  left: 50%;\n"},{"inicio":11301,"fonte":"  transform: translate(-50%, -50%);\n"},{"inicio":11337,"fonte":"  font-size: calc(var(--u-base) * 2.0);\n"},{"inicio":11377,"fonte":"  opacity: .3;\n"},{"inicio":11392,"fonte":"  pointer-events: none;\n}\n"},{"inicio":11418,"fonte":"/* SESSION LIFECYCLE — indicador visual de estado */\n"},{"inicio":11471,"fonte":".session-window.state-idle { filter: saturate(.82); }\n"},{"inicio":11525,"fonte":".session-window.state-idle .win-hdr::before {\n"},{"inicio":11571,"fonte":"  content: \"\";\n"},{"inicio":11586,"fonte":"  position: absolute;\n"},{"inicio":11608,"fonte":"  top: calc(var(--u-base) * 0.8);\n"},{"inicio":11642,"fonte":"  right: calc(var(--u-base) * 0.8);\n  width: calc(var(--u-base) * 0.6);\n"},{"inicio":11714,"fonte":"  height: calc(var(--u-base) * 0.6);\n"},{"inicio":11751,"fonte":"  border-radius: 50%;\n"},{"inicio":11773,"fonte":"  background: rgba(255, 200, 60, .75);\n"},{"inicio":11812,"fonte":"  pointer-events: none;\n"},{"inicio":11836,"fonte":"}\n"},{"inicio":11838,"fonte":".session-window.state-loading .win-hdr::before {\n"},{"inicio":11887,"fonte":"  content: \"\";\n  position: absolute;\n"},{"inicio":11924,"fonte":"  top: calc(var(--u-base) * 0.8);\n"},{"inicio":11958,"fonte":"  right: calc(var(--u-base) * 0.8);\n"},{"inicio":11994,"fonte":"  width: calc(var(--u-base) * 0.6);\n"},{"inicio":12030,"fonte":"  height: calc(var(--u-base) * 0.6);\n"},{"inicio":12067,"fonte":"  border-radius: 50%;\n"},{"inicio":12089,"fonte":"  background: rgba(0, 242, 255, .8);\n"},{"inicio":12126,"fonte":"  animation: session-loading-pulse 1s ease-in-out infinite;\n  pointer-events: none;\n"},{"inicio":12210,"fonte":"}\n"},{"inicio":12212,"fonte":"@keyframes session-loading-pulse {\n"},{"inicio":12247,"fonte":"  0%, 100% { opacity: .3; }\n"},{"inicio":12275,"fonte":"  50% { opacity: 1; }\n"},{"inicio":12297,"fonte":"}\n"},{"inicio":12299,"fonte":"/* DOCK */\n"},{"inicio":12310,"fonte":"#dock {\n  position: fixed;\n"},{"inicio":12337,"fonte":"  left: var(--dock-offset-x);\n"},{"inicio":12367,"fonte":"  bottom: calc(var(--dock-bottom-gap) + var(--safe-bottom));\n"},{"inicio":12428,"fonte":"  z-index: var(--z-dock);\n"},{"inicio":12454,"fonte":"  display: flex;\n"},{"inicio":12471,"fonte":"  flex-direction: column;\n"},{"inicio":12497,"fonte":"  align-items: center;\n"},{"inicio":12520,"fonte":"  gap: calc(var(--u-base) * 1.0);\n  padding: calc(var(--u-base) * 1.2) calc(var(--u-base) * 1.0);\n"},{"inicio":12618,"fonte":"  border-radius: calc(var(--u-base) * 2.4);\n"},{"inicio":12662,"fonte":"  background: rgba(0,0,0,.55);\n"},{"inicio":12693,"fonte":"  backdrop-filter: blur(calc(var(--u-base) * 1.5));\n"},{"inicio":12745,"fonte":"  -webkit-backdrop-filter: blur(calc(var(--u-base) * 1.5));\n"},{"inicio":12805,"fonte":"  border: 1px solid rgba(255,255,255,.1);\n"},{"inicio":12847,"fonte":"}\n"},{"inicio":12849,"fonte":"#dock:empty { opacity: 0; pointer-events: none; }\n.dock-bubble {\n"},{"inicio":12914,"fonte":"  width: calc(var(--u-base) * 4.2);\n"},{"inicio":12950,"fonte":"  height: calc(var(--u-base) * 4.2);\n"},{"inicio":12987,"fonte":"  display: grid;\n"},{"inicio":13004,"fonte":"  place-items: center;\n"},{"inicio":13027,"fonte":"  border-radius: 50%;\n"},{"inicio":13049,"fonte":"  background: rgba(255,255,255,.10);\n"},{"inicio":13086,"fonte":"  border: 1px solid rgba(255,255,255,.20);\n  color: #fff;\n"},{"inicio":13144,"fonte":"  cursor: pointer;\n"},{"inicio":13163,"fonte":"  font-family: \"Noto Sans Symbols 2\", \"Noto Sans Symbols\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif;\n"},{"inicio":13281,"fonte":"  font-size: calc(var(--u-base) * 1.9);\n"},{"inicio":13321,"fonte":"  line-height: 1;\n"},{"inicio":13339,"fonte":"  touch-action: manipulation;\n"},{"inicio":13369,"fonte":"}\n"},{"inicio":13371,"fonte":"/* TAB SWITCHER OVERLAY */\n.tab-switcher-overlay {\n"},{"inicio":13422,"fonte":"  position: fixed;\n"},{"inicio":13441,"fonte":"  inset: 0;\n"},{"inicio":13453,"fonte":"  z-index: var(--z-tab-switcher);\n"},{"inicio":13487,"fonte":"  background: rgba(0,0,0,0.7);\n"},{"inicio":13518,"fonte":"  backdrop-filter: blur(calc(var(--u-base) * 1.0));\n"},{"inicio":13570,"fonte":"  display: none;\n"},{"inicio":13587,"fonte":"  align-items: center;\n  justify-content: center;\n"},{"inicio":13637,"fonte":"  padding: calc(var(--u-base) * 2.0);\n"},{"inicio":13675,"fonte":"  opacity: 0;\n"},{"inicio":13689,"fonte":"  transition: opacity .25s ease;\n"},{"inicio":13722,"fonte":"}\n"},{"inicio":13724,"fonte":".tab-switcher-overlay.open {\n"},{"inicio":13753,"fonte":"  display: flex;\n"},{"inicio":13770,"fonte":"  opacity: 1;\n}\n"},{"inicio":13786,"fonte":".tab-switcher-panel {\n"},{"inicio":13808,"fonte":"  background: rgba(30,30,40,0.95);\n"},{"inicio":13843,"fonte":"  backdrop-filter: blur(calc(var(--u-base) * 2.0));\n"},{"inicio":13895,"fonte":"  border: 1px solid rgba(255,255,255,0.1);\n"},{"inicio":13938,"fonte":"  border-radius: calc(var(--u-base) * 3.2);\n"},{"inicio":13982,"fonte":"  max-width: calc(var(--u-base) * 64);\n"},{"inicio":14021,"fonte":"  width: 100%;\n  max-height: 80vh;\n"},{"inicio":14056,"fonte":"  padding: calc(var(--u-base) * 2.4) calc(var(--u-base) * 2.0) calc(var(--u-base) * 2.0);\n"},{"inicio":14146,"fonte":"  box-shadow: 0 calc(var(--u-base) * 2.0) calc(var(--u-base) * 6.0) rgba(0,0,0,0.7);\n"},{"inicio":14231,"fonte":"  overflow-y: auto;\n"},{"inicio":14251,"fonte":"}\n"},{"inicio":14253,"fonte":".tab-switcher-panel .panel-header {\n"},{"inicio":14289,"fonte":"  display: flex;\n"},{"inicio":14306,"fonte":"  justify-content: space-between;\n  align-items: center;\n"},{"inicio":14363,"fonte":"  margin-bottom: calc(var(--u-base) * 1.8);\n"},{"inicio":14407,"fonte":"}\n"},{"inicio":14409,"fonte":".tab-switcher-panel .panel-header h2 {\n"},{"inicio":14448,"fonte":"  font-size: calc(var(--u-base) * 1.8);\n"},{"inicio":14488,"fonte":"  font-weight: 700;\n"},{"inicio":14508,"fonte":"  letter-spacing: 0.5px;\n"},{"inicio":14533,"fonte":"}\n.tab-switcher-panel .panel-actions {\n"},{"inicio":14572,"fonte":"  display: flex;\n"},{"inicio":14589,"fonte":"  gap: calc(var(--u-base) * 1.0);\n"},{"inicio":14623,"fonte":"}\n"},{"inicio":14625,"fonte":".tab-switcher-panel .panel-actions button {\n"},{"inicio":14669,"fonte":"  background: rgba(255,255,255,0.08);\n"},{"inicio":14707,"fonte":"  border: 0;\n"},{"inicio":14720,"fonte":"  border-radius: calc(var(--u-base) * 3.0);\n  padding: calc(var(--u-base) * 0.8) calc(var(--u-base) * 1.6);\n"},{"inicio":14828,"fonte":"  color: #fff;\n"},{"inicio":14843,"fonte":"  font-size: calc(var(--u-base) * 1.3);\n"},{"inicio":14883,"fonte":"  font-weight: 500;\n"},{"inicio":14903,"fonte":"  cursor: pointer;\n"},{"inicio":14922,"fonte":"  display: flex;\n"},{"inicio":14939,"fonte":"  align-items: center;\n"},{"inicio":14962,"fonte":"  gap: calc(var(--u-base) * 0.6);\n}\n"},{"inicio":14998,"fonte":".tab-switcher-panel .panel-actions button:hover { background: rgba(255,255,255,0.15); }\n"},{"inicio":15086,"fonte":".tab-grid {\n"},{"inicio":15098,"fonte":"  display: grid;\n"},{"inicio":15115,"fonte":"  grid-template-columns: repeat(auto-fill, minmax(calc(var(--u-base) * 18), 1fr));\n"},{"inicio":15198,"fonte":"  gap: calc(var(--u-base) * 1.2);\n"},{"inicio":15232,"fonte":"}\n"},{"inicio":15234,"fonte":".tab-card {\n  background: rgba(255,255,255,0.05);\n"},{"inicio":15284,"fonte":"  border: 1px solid rgba(255,255,255,0.08);\n"},{"inicio":15328,"fonte":"  border-radius: calc(var(--u-base) * 1.8);\n"},{"inicio":15372,"fonte":"  padding: calc(var(--u-base) * 1.4) calc(var(--u-base) * 1.2);\n"},{"inicio":15436,"fonte":"  cursor: pointer;\n"},{"inicio":15455,"fonte":"  transition: background .15s, transform .15s;\n"},{"inicio":15502,"fonte":"  display: flex;\n"},{"inicio":15519,"fonte":"  flex-direction: column;\n  gap: calc(var(--u-base) * 0.6);\n"},{"inicio":15579,"fonte":"  position: relative;\n"},{"inicio":15601,"fonte":"}\n"},{"inicio":15603,"fonte":".tab-card:hover { background: rgba(255,255,255,0.10); transform: scale(1.01); }\n"},{"inicio":15683,"fonte":".tab-card.active { border-color: #4af; background: rgba(0,150,255,0.12); }\n"},{"inicio":15758,"fonte":".tab-card .tab-title {\n"},{"inicio":15781,"fonte":"  font-size: calc(var(--u-base) * 1.3);\n"},{"inicio":15821,"fonte":"  font-weight: 600;\n  white-space: nowrap;\n"},{"inicio":15864,"fonte":"  overflow: hidden;\n"},{"inicio":15884,"fonte":"  text-overflow: ellipsis;\n"},{"inicio":15911,"fonte":"}\n"},{"inicio":15913,"fonte":".tab-card .tab-url {\n"},{"inicio":15934,"fonte":"  font-size: calc(var(--u-base) * 1.0);\n"},{"inicio":15974,"fonte":"  opacity: 0.5;\n"},{"inicio":15990,"fonte":"  white-space: nowrap;\n  overflow: hidden;\n"},{"inicio":16033,"fonte":"  text-overflow: ellipsis;\n"},{"inicio":16060,"fonte":"}\n"},{"inicio":16062,"fonte":".tab-card .tab-close {\n"},{"inicio":16085,"fonte":"  position: absolute;\n"},{"inicio":16107,"fonte":"  top: calc(var(--u-base) * 0.6);\n"},{"inicio":16141,"fonte":"  right: calc(var(--u-base) * 0.6);\n"},{"inicio":16177,"fonte":"  width: calc(var(--u-base) * 2.4);\n  height: calc(var(--u-base) * 2.4);\n"},{"inicio":16250,"fonte":"  border-radius: 50%;\n"},{"inicio":16272,"fonte":"  border: 0;\n"},{"inicio":16285,"fonte":"  background: rgba(255,0,0,0.2);\n"},{"inicio":16318,"fonte":"  color: #f66;\n"},{"inicio":16333,"fonte":"  display: grid;\n"},{"inicio":16350,"fonte":"  place-items: center;\n"},{"inicio":16373,"fonte":"  cursor: pointer;\n  opacity: 0;\n"},{"inicio":16406,"fonte":"  transition: opacity .15s;\n"},{"inicio":16434,"fonte":"  font-size: calc(var(--u-base) * 1.4);\n"},{"inicio":16474,"fonte":"}\n"},{"inicio":16476,"fonte":".tab-card:hover .tab-close { opacity: 1; }\n"},{"inicio":16519,"fonte":".tab-card .tab-close:hover { background: rgba(255,0,0,0.4); }\n"},{"inicio":16581,"fonte":".tab-card .tab-fav {\n"},{"inicio":16602,"fonte":"  position: absolute;\n  top: calc(var(--u-base) * 0.6);\n"},{"inicio":16658,"fonte":"  left: calc(var(--u-base) * 0.6);\n"},{"inicio":16693,"fonte":"  width: calc(var(--u-base) * 2.4);\n"},{"inicio":16729,"fonte":"  height: calc(var(--u-base) * 2.4);\n"},{"inicio":16766,"fonte":"  border-radius: 50%;\n"},{"inicio":16788,"fonte":"  border: 0;\n"},{"inicio":16801,"fonte":"  background: transparent;\n"},{"inicio":16828,"fonte":"  color: #fa0;\n  display: grid;\n"},{"inicio":16860,"fonte":"  place-items: center;\n"},{"inicio":16883,"fonte":"  cursor: pointer;\n"},{"inicio":16902,"fonte":"  font-size: calc(var(--u-base) * 1.4);\n"},{"inicio":16942,"fonte":"  opacity: 0.4;\n"},{"inicio":16958,"fonte":"  transition: opacity .15s;\n"},{"inicio":16986,"fonte":"}\n"},{"inicio":16988,"fonte":".tab-card .tab-fav.active { opacity: 1; }\n.tab-card .tab-fav:hover { opacity: 1; }\n"},{"inicio":17071,"fonte":"/* Responsive */\n"},{"inicio":17088,"fonte":"@media (max-width: 600px) {\n"},{"inicio":17116,"fonte":"  :root { --session-radius: calc(var(--u-base) * 2.2); --session-gap: calc(var(--u-base) * 1.0); }\n"},{"inicio":17215,"fonte":"  .session-window { width: 100%; }\n"},{"inicio":17250,"fonte":"  .tab-grid { grid-template-columns: 1fr 1fr; }\n"},{"inicio":17298,"fonte":"}\n"},{"inicio":17300,"fonte":"@media (hover:none) and (pointer:coarse) {\n  .session-window .resize-corner { width: calc(var(--u-base) * 5.8); height: calc(var(--u-base) * 5.8); }\n"},{"inicio":17449,"fonte":"  .tab-card .tab-close { opacity: 1; }\n"},{"inicio":17488,"fonte":"}\n"},{"inicio":17490,"fonte":"/* /* style  */\n"},{"inicio":17506,"fonte":"\n"},{"inicio":17507,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":17566,"fonte":"   DUAL CORE · GLOBAL TOKENS\n"},{"inicio":17595,"fonte":"═══════════════════════════════════════════════════════ */\n:root {\n"},{"inicio":17662,"fonte":"    color-scheme: dark;\n"},{"inicio":17686,"fonte":"    --bg: #050507;\n"},{"inicio":17705,"fonte":"    --panel:\n"},{"inicio":17718,"fonte":"        rgba(18, 18, 22, .82);\n"},{"inicio":17749,"fonte":"    --panel-solid:\n"},{"inicio":17768,"fonte":"        #121216;\n"},{"inicio":17785,"fonte":"    --border:\n        rgba(255, 255, 255, .10);\n"},{"inicio":17833,"fonte":"    --text:\n"},{"inicio":17845,"fonte":"        #f5f5f7;\n"},{"inicio":17862,"fonte":"    --muted:\n"},{"inicio":17875,"fonte":"        rgba(255, 255, 255, .52);\n"},{"inicio":17909,"fonte":"    --cyan:\n"},{"inicio":17921,"fonte":"        #00e5ff;\n"},{"inicio":17938,"fonte":"    --purple:\n        #bf5af2;\n"},{"inicio":17969,"fonte":"    --gold:\n"},{"inicio":17981,"fonte":"        #ffd60a;\n"},{"inicio":17998,"fonte":"    --input-bg:\n"},{"inicio":18014,"fonte":"        rgba(255, 255, 255, .055);\n"},{"inicio":18049,"fonte":"    --button-bg:\n"},{"inicio":18066,"fonte":"        rgba(255, 255, 255, .07);\n"},{"inicio":18100,"fonte":"    --topbar-bg:\n        rgba(5, 5, 7, .82);\n"},{"inicio":18145,"fonte":"    --dock-bg:\n"},{"inicio":18160,"fonte":"        rgba(10, 10, 13, .92);\n"},{"inicio":18191,"fonte":"    --shadow:\n"},{"inicio":18205,"fonte":"        0 10px 40px\n"},{"inicio":18225,"fonte":"        rgba(0, 0, 0, .35);\n"},{"inicio":18253,"fonte":"    --radius:\n"},{"inicio":18267,"fonte":"        18px;\n    --transition:\n"},{"inicio":18299,"fonte":"        .25s ease;\n"},{"inicio":18318,"fonte":"}\n"},{"inicio":18320,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":18379,"fonte":"   LIGHT\n"},{"inicio":18388,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":18447,"fonte":"html[data-theme=\"light\"] {\n"},{"inicio":18474,"fonte":"    color-scheme: light;\n    --bg:\n"},{"inicio":18509,"fonte":"        #f5f5f7;\n"},{"inicio":18526,"fonte":"    --panel:\n"},{"inicio":18539,"fonte":"        rgba(255, 255, 255, .85);\n"},{"inicio":18573,"fonte":"    --panel-solid:\n"},{"inicio":18592,"fonte":"        #ffffff;\n"},{"inicio":18609,"fonte":"    --border:\n"},{"inicio":18623,"fonte":"        rgba(0, 0, 0, .08);\n    --text:\n"},{"inicio":18663,"fonte":"        #1a1a1e;\n"},{"inicio":18680,"fonte":"    --muted:\n"},{"inicio":18693,"fonte":"        rgba(0, 0, 0, .50);\n"},{"inicio":18721,"fonte":"    --cyan:\n"},{"inicio":18733,"fonte":"        #007aff;\n"},{"inicio":18750,"fonte":"    --purple:\n"},{"inicio":18764,"fonte":"        #af52de;\n    --gold:\n"},{"inicio":18793,"fonte":"        #d4a017;\n"},{"inicio":18810,"fonte":"    --input-bg:\n"},{"inicio":18826,"fonte":"        rgba(0, 0, 0, .035);\n"},{"inicio":18855,"fonte":"    --button-bg:\n"},{"inicio":18872,"fonte":"        rgba(0, 0, 0, .045);\n"},{"inicio":18901,"fonte":"    --topbar-bg:\n"},{"inicio":18918,"fonte":"        rgba(255, 255, 255, .82);\n    --dock-bg:\n"},{"inicio":18967,"fonte":"        rgba(255, 255, 255, .92);\n"},{"inicio":19001,"fonte":"    --shadow:\n"},{"inicio":19015,"fonte":"        0 10px 40px\n"},{"inicio":19035,"fonte":"        rgba(0, 0, 0, .10);\n"},{"inicio":19063,"fonte":"}\n"},{"inicio":19065,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":19124,"fonte":"   RESET\n═══════════════════════════════════════════════════════ */\n"},{"inicio":19192,"fonte":"* {\n"},{"inicio":19196,"fonte":"    box-sizing:\n"},{"inicio":19212,"fonte":"        border-box;\n"},{"inicio":19232,"fonte":"    -webkit-tap-highlight-color:\n"},{"inicio":19265,"fonte":"        transparent;\n"},{"inicio":19286,"fonte":"}\n"},{"inicio":19288,"fonte":"html,\nbody {\n"},{"inicio":19301,"fonte":"    margin:\n"},{"inicio":19313,"fonte":"        0;\n"},{"inicio":19324,"fonte":"    padding:\n"},{"inicio":19337,"fonte":"        0;\n"},{"inicio":19348,"fonte":"    width:\n"},{"inicio":19359,"fonte":"        100%;\n"},{"inicio":19373,"fonte":"    min-height:\n        100%;\n"},{"inicio":19403,"fonte":"    background:\n"},{"inicio":19419,"fonte":"        var(--bg);\n"},{"inicio":19438,"fonte":"    color:\n"},{"inicio":19449,"fonte":"        var(--text);\n"},{"inicio":19470,"fonte":"    font-family:\n"},{"inicio":19487,"fonte":"        -apple-system,\n"},{"inicio":19510,"fonte":"        BlinkMacSystemFont,\n        \"SF Pro Display\",\n"},{"inicio":19564,"fonte":"        \"SF Pro Text\",\n"},{"inicio":19587,"fonte":"        Inter,\n"},{"inicio":19602,"fonte":"        system-ui,\n"},{"inicio":19621,"fonte":"        sans-serif;\n"},{"inicio":19641,"fonte":"    transition:\n"},{"inicio":19657,"fonte":"        background-color\n"},{"inicio":19682,"fonte":"        var(--transition),\n"},{"inicio":19709,"fonte":"        color\n"},{"inicio":19723,"fonte":"        var(--transition);\n"},{"inicio":19750,"fonte":"}\n"},{"inicio":19752,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":19811,"fonte":"   APP\n"},{"inicio":19818,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":19877,"fonte":".dual-app {\n"},{"inicio":19889,"fonte":"    min-height:\n"},{"inicio":19905,"fonte":"        100vh;\n"},{"inicio":19920,"fonte":"    background:\n"},{"inicio":19936,"fonte":"        var(--bg);\n"},{"inicio":19955,"fonte":"    color:\n"},{"inicio":19966,"fonte":"        var(--text);\n"},{"inicio":19987,"fonte":"}\n"},{"inicio":19989,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":20048,"fonte":"   HEADER FLUTUANTE\n"},{"inicio":20068,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":20127,"fonte":".topbar {\n"},{"inicio":20137,"fonte":"    position:\n"},{"inicio":20151,"fonte":"        fixed;\n"},{"inicio":20166,"fonte":"    top:\n"},{"inicio":20175,"fonte":"        0;\n"},{"inicio":20186,"fonte":"    left:\n"},{"inicio":20196,"fonte":"        0;\n"},{"inicio":20207,"fonte":"    right:\n"},{"inicio":20218,"fonte":"        0;\n"},{"inicio":20229,"fonte":"    z-index:\n"},{"inicio":20242,"fonte":"        1000;\n"},{"inicio":20256,"fonte":"    display:\n"},{"inicio":20269,"fonte":"        flex;\n"},{"inicio":20283,"fonte":"    align-items:\n"},{"inicio":20300,"fonte":"        center;\n"},{"inicio":20316,"fonte":"    justify-content:\n"},{"inicio":20337,"fonte":"        space-between;\n"},{"inicio":20360,"fonte":"    min-height:\n"},{"inicio":20376,"fonte":"        56px;\n"},{"inicio":20390,"fonte":"    padding:\n"},{"inicio":20403,"fonte":"        10px 16px;\n"},{"inicio":20422,"fonte":"    background:\n"},{"inicio":20438,"fonte":"        var(--topbar-bg);\n"},{"inicio":20464,"fonte":"    border-bottom:\n"},{"inicio":20483,"fonte":"        1px solid\n"},{"inicio":20501,"fonte":"        var(--border);\n"},{"inicio":20524,"fonte":"    backdrop-filter:\n"},{"inicio":20545,"fonte":"        blur(24px);\n"},{"inicio":20565,"fonte":"    -webkit-backdrop-filter:\n"},{"inicio":20594,"fonte":"        blur(24px);\n"},{"inicio":20614,"fonte":"    transform:\n"},{"inicio":20629,"fonte":"        translateY(0);\n"},{"inicio":20652,"fonte":"    transition:\n"},{"inicio":20668,"fonte":"        transform\n"},{"inicio":20686,"fonte":"        .32s\n"},{"inicio":20699,"fonte":"        cubic-bezier(.22, 1, .36, 1),\n"},{"inicio":20737,"fonte":"        opacity\n"},{"inicio":20753,"fonte":"        .25s\n"},{"inicio":20766,"fonte":"        ease,\n"},{"inicio":20780,"fonte":"        background\n"},{"inicio":20799,"fonte":"        var(--transition),\n"},{"inicio":20826,"fonte":"        border-color\n"},{"inicio":20847,"fonte":"        var(--transition);\n"},{"inicio":20874,"fonte":"}\n"},{"inicio":20876,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":20935,"fonte":"   HEADER ESCONDIDO DURANTE SCROLL DOWN\n"},{"inicio":20975,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":21034,"fonte":".topbar.header-hidden {\n"},{"inicio":21058,"fonte":"    transform:\n"},{"inicio":21073,"fonte":"        translateY(\n"},{"inicio":21093,"fonte":"            calc(-100% - 12px)\n"},{"inicio":21124,"fonte":"        );\n"},{"inicio":21135,"fonte":"    opacity:\n"},{"inicio":21148,"fonte":"        .15;\n"},{"inicio":21161,"fonte":"    pointer-events:\n"},{"inicio":21181,"fonte":"        none;\n"},{"inicio":21195,"fonte":"}\n"},{"inicio":21197,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":21256,"fonte":"   HEADER VISÍVEL\n"},{"inicio":21274,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":21333,"fonte":".topbar.header-visible {\n"},{"inicio":21358,"fonte":"    transform:\n"},{"inicio":21373,"fonte":"        translateY(0);\n"},{"inicio":21396,"fonte":"    opacity:\n"},{"inicio":21409,"fonte":"        1;\n"},{"inicio":21420,"fonte":"    pointer-events:\n"},{"inicio":21440,"fonte":"        auto;\n"},{"inicio":21454,"fonte":"}\n"},{"inicio":21456,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":21515,"fonte":"   BRAND\n"},{"inicio":21524,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":21583,"fonte":".brandX {\n"},{"inicio":21593,"fonte":"    display:\n"},{"inicio":21606,"fonte":"        flex;\n"},{"inicio":21620,"fonte":"    align-items:\n"},{"inicio":21637,"fonte":"        center;\n"},{"inicio":21653,"fonte":"    gap:\n"},{"inicio":21662,"fonte":"        10px;\n"},{"inicio":21676,"fonte":"    font-weight:\n"},{"inicio":21693,"fonte":"        700;\n"},{"inicio":21706,"fonte":"    letter-spacing:\n"},{"inicio":21726,"fonte":"        .08em;\n"},{"inicio":21741,"fonte":"}\n"},{"inicio":21743,"fonte":".badgeX {\n"},{"inicio":21753,"fonte":"    padding:\n"},{"inicio":21766,"fonte":"        5px 9px;\n"},{"inicio":21783,"fonte":"    border-radius:\n"},{"inicio":21802,"fonte":"        999px;\n"},{"inicio":21817,"fonte":"    background:\n"},{"inicio":21833,"fonte":"        var(--button-bg);\n"},{"inicio":21859,"fonte":"    color:\n"},{"inicio":21870,"fonte":"        var(--muted);\n"},{"inicio":21892,"fonte":"    font-size:\n"},{"inicio":21907,"fonte":"        10px;\n"},{"inicio":21921,"fonte":"    letter-spacing:\n"},{"inicio":21941,"fonte":"        .08em;\n"},{"inicio":21956,"fonte":"}\n"},{"inicio":21958,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":22017,"fonte":"   THEME DOT\n"},{"inicio":22030,"fonte":"   UMA ÚNICA BOLINHA\n"},{"inicio":22051,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":22110,"fonte":".theme-dot {\n"},{"inicio":22123,"fonte":"    position:\n"},{"inicio":22137,"fonte":"        relative;\n"},{"inicio":22155,"fonte":"    width:\n"},{"inicio":22166,"fonte":"        30px;\n"},{"inicio":22180,"fonte":"    height:\n"},{"inicio":22192,"fonte":"        30px;\n"},{"inicio":22206,"fonte":"    padding:\n"},{"inicio":22219,"fonte":"        0;\n"},{"inicio":22230,"fonte":"    border:\n"},{"inicio":22242,"fonte":"        1px solid\n"},{"inicio":22260,"fonte":"        var(--border);\n"},{"inicio":22283,"fonte":"    border-radius:\n"},{"inicio":22302,"fonte":"        50%;\n"},{"inicio":22315,"fonte":"    background:\n"},{"inicio":22331,"fonte":"        var(--button-bg);\n"},{"inicio":22357,"fonte":"    color:\n"},{"inicio":22368,"fonte":"        var(--text);\n"},{"inicio":22389,"fonte":"    cursor:\n"},{"inicio":22401,"fonte":"        pointer;\n"},{"inicio":22418,"fonte":"    display:\n"},{"inicio":22431,"fonte":"        grid;\n"},{"inicio":22445,"fonte":"    place-items:\n"},{"inicio":22462,"fonte":"        center;\n"},{"inicio":22478,"fonte":"    transition:\n"},{"inicio":22494,"fonte":"        transform\n"},{"inicio":22512,"fonte":"        .2s ease,\n"},{"inicio":22530,"fonte":"        background\n"},{"inicio":22549,"fonte":"        var(--transition),\n"},{"inicio":22576,"fonte":"        border-color\n"},{"inicio":22597,"fonte":"        var(--transition),\n"},{"inicio":22624,"fonte":"        box-shadow\n"},{"inicio":22643,"fonte":"        var(--transition);\n"},{"inicio":22670,"fonte":"}\n"},{"inicio":22672,"fonte":".theme-dot::before {\n"},{"inicio":22693,"fonte":"    content:\n"},{"inicio":22706,"fonte":"        \"\";\n"},{"inicio":22718,"fonte":"    width:\n"},{"inicio":22729,"fonte":"        10px;\n"},{"inicio":22743,"fonte":"    height:\n"},{"inicio":22755,"fonte":"        10px;\n"},{"inicio":22769,"fonte":"    border-radius:\n"},{"inicio":22788,"fonte":"        50%;\n"},{"inicio":22801,"fonte":"    background:\n"},{"inicio":22817,"fonte":"        var(--cyan);\n"},{"inicio":22838,"fonte":"    box-shadow:\n"},{"inicio":22854,"fonte":"        0 0 12px\n"},{"inicio":22871,"fonte":"        var(--cyan);\n"},{"inicio":22892,"fonte":"    transition:\n"},{"inicio":22908,"fonte":"        all\n"},{"inicio":22920,"fonte":"        var(--transition);\n"},{"inicio":22947,"fonte":"}\n"},{"inicio":22949,"fonte":".theme-dot:hover {\n"},{"inicio":22968,"fonte":"    transform:\n"},{"inicio":22983,"fonte":"        scale(1.08);\n"},{"inicio":23004,"fonte":"    border-color:\n"},{"inicio":23022,"fonte":"        var(--cyan);\n"},{"inicio":23043,"fonte":"    box-shadow:\n"},{"inicio":23059,"fonte":"        0 0 20px\n"},{"inicio":23076,"fonte":"        color-mix(\n"},{"inicio":23095,"fonte":"            in srgb,\n"},{"inicio":23116,"fonte":"            var(--cyan) 20%,\n"},{"inicio":23145,"fonte":"            transparent\n"},{"inicio":23169,"fonte":"        );\n"},{"inicio":23180,"fonte":"}\n"},{"inicio":23182,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":23241,"fonte":"   CONTENT\n"},{"inicio":23252,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":23311,"fonte":"#main-content {\n"},{"inicio":23327,"fonte":"    padding-top:\n"},{"inicio":23344,"fonte":"        56px;\n"},{"inicio":23358,"fonte":"    opacity:\n"},{"inicio":23371,"fonte":"        1;\n"},{"inicio":23382,"fonte":"    visibility:\n"},{"inicio":23398,"fonte":"        visible;\n"},{"inicio":23415,"fonte":"    pointer-events:\n"},{"inicio":23435,"fonte":"        auto;\n"},{"inicio":23449,"fonte":"    max-height:\n"},{"inicio":23465,"fonte":"        50000px;\n"},{"inicio":23482,"fonte":"    overflow:\n"},{"inicio":23496,"fonte":"        hidden;\n"},{"inicio":23512,"fonte":"    transition:\n"},{"inicio":23528,"fonte":"        opacity\n"},{"inicio":23544,"fonte":"        .35s\n"},{"inicio":23557,"fonte":"        ease,\n"},{"inicio":23571,"fonte":"        max-height\n"},{"inicio":23590,"fonte":"        .35s\n"},{"inicio":23603,"fonte":"        ease,\n"},{"inicio":23617,"fonte":"        visibility\n"},{"inicio":23636,"fonte":"        .35s\n"},{"inicio":23649,"fonte":"        ease,\n"},{"inicio":23663,"fonte":"        padding\n"},{"inicio":23679,"fonte":"        .35s\n"},{"inicio":23692,"fonte":"        ease;\n"},{"inicio":23706,"fonte":"}\n"},{"inicio":23708,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":23767,"fonte":"   HEADER COLLAPSE\n"},{"inicio":23786,"fonte":"   CLIQUE NO HEADER\n"},{"inicio":23806,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":23865,"fonte":"#main-content.hidden {\n"},{"inicio":23888,"fonte":"    opacity:\n"},{"inicio":23901,"fonte":"        0;\n"},{"inicio":23912,"fonte":"    visibility:\n"},{"inicio":23928,"fonte":"        hidden;\n"},{"inicio":23944,"fonte":"    pointer-events:\n"},{"inicio":23964,"fonte":"        none;\n"},{"inicio":23978,"fonte":"    max-height:\n"},{"inicio":23994,"fonte":"        0;\n"},{"inicio":24005,"fonte":"    padding-top:\n"},{"inicio":24022,"fonte":"        0;\n"},{"inicio":24033,"fonte":"    padding-bottom:\n"},{"inicio":24053,"fonte":"        0;\n"},{"inicio":24064,"fonte":"}\n"},{"inicio":24066,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":24125,"fonte":"   CONTENT\n"},{"inicio":24136,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":24195,"fonte":".content {\n"},{"inicio":24206,"fonte":"    width:\n"},{"inicio":24217,"fonte":"        min(\n"},{"inicio":24230,"fonte":"            900px,\n"},{"inicio":24249,"fonte":"            100%\n"},{"inicio":24266,"fonte":"        );\n"},{"inicio":24277,"fonte":"    margin:\n"},{"inicio":24289,"fonte":"        0 auto;\n"},{"inicio":24305,"fonte":"    padding:\n"},{"inicio":24318,"fonte":"        28px 18px 120px;\n"},{"inicio":24343,"fonte":"}\n"},{"inicio":24345,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":24404,"fonte":"   PANELS\n"},{"inicio":24414,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":24473,"fonte":".panel,\n"},{"inicio":24481,"fonte":".card,\n"},{"inicio":24488,"fonte":".modal,\n"},{"inicio":24496,"fonte":".drawer,\n"},{"inicio":24505,"fonte":".sidebar,\n"},{"inicio":24515,"fonte":".sheet,\n"},{"inicio":24523,"fonte":".deck,\n"},{"inicio":24530,"fonte":".overlay-panel,\n"},{"inicio":24546,"fonte":".fractal-block,\n"},{"inicio":24562,"fonte":".preview-card {\n"},{"inicio":24578,"fonte":"    background:\n"},{"inicio":24594,"fonte":"        var(--panel);\n"},{"inicio":24616,"fonte":"    color:\n"},{"inicio":24627,"fonte":"        var(--text);\n"},{"inicio":24648,"fonte":"    border:\n"},{"inicio":24660,"fonte":"        1px solid\n"},{"inicio":24678,"fonte":"        var(--border);\n"},{"inicio":24701,"fonte":"    border-radius:\n"},{"inicio":24720,"fonte":"        var(--radius);\n"},{"inicio":24743,"fonte":"    box-shadow:\n"},{"inicio":24759,"fonte":"        var(--shadow);\n"},{"inicio":24782,"fonte":"    backdrop-filter:\n"},{"inicio":24803,"fonte":"        blur(20px);\n"},{"inicio":24823,"fonte":"    -webkit-backdrop-filter:\n"},{"inicio":24852,"fonte":"        blur(20px);\n"},{"inicio":24872,"fonte":"    transition:\n"},{"inicio":24888,"fonte":"        background\n"},{"inicio":24907,"fonte":"        var(--transition),\n"},{"inicio":24934,"fonte":"        border-color\n"},{"inicio":24955,"fonte":"        var(--transition),\n"},{"inicio":24982,"fonte":"        color\n"},{"inicio":24996,"fonte":"        var(--transition),\n"},{"inicio":25023,"fonte":"        box-shadow\n"},{"inicio":25042,"fonte":"        var(--transition);\n"},{"inicio":25069,"fonte":"}\n"},{"inicio":25071,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":25130,"fonte":"   FIELD\n"},{"inicio":25139,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":25198,"fonte":".field {\n"},{"inicio":25207,"fonte":"    display:\n"},{"inicio":25220,"fonte":"        grid;\n"},{"inicio":25234,"fonte":"    gap:\n"},{"inicio":25243,"fonte":"        8px;\n"},{"inicio":25256,"fonte":"    margin-bottom:\n"},{"inicio":25275,"fonte":"        18px;\n"},{"inicio":25289,"fonte":"}\n"},{"inicio":25291,"fonte":".field label {\n"},{"inicio":25306,"fonte":"    color:\n"},{"inicio":25317,"fonte":"        var(--muted);\n"},{"inicio":25339,"fonte":"    font-size:\n"},{"inicio":25354,"fonte":"        12px;\n"},{"inicio":25368,"fonte":"    font-weight:\n"},{"inicio":25385,"fonte":"        600;\n"},{"inicio":25398,"fonte":"}\n"},{"inicio":25400,"fonte":"textarea,\n"},{"inicio":25410,"fonte":"input,\n"},{"inicio":25417,"fonte":"select {\n"},{"inicio":25426,"fonte":"    width:\n"},{"inicio":25437,"fonte":"        100%;\n"},{"inicio":25451,"fonte":"    padding:\n"},{"inicio":25464,"fonte":"        14px;\n"},{"inicio":25478,"fonte":"    border:\n"},{"inicio":25490,"fonte":"        1px solid\n"},{"inicio":25508,"fonte":"        var(--border);\n"},{"inicio":25531,"fonte":"    border-radius:\n"},{"inicio":25550,"fonte":"        14px;\n"},{"inicio":25564,"fonte":"    outline:\n"},{"inicio":25577,"fonte":"        none;\n"},{"inicio":25591,"fonte":"    background:\n"},{"inicio":25607,"fonte":"        var(--input-bg);\n"},{"inicio":25632,"fonte":"    color:\n"},{"inicio":25643,"fonte":"        var(--text);\n"},{"inicio":25664,"fonte":"    font:\n"},{"inicio":25674,"fonte":"        inherit;\n"},{"inicio":25691,"fonte":"}\n"},{"inicio":25693,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":25752,"fonte":"   DEMO\n"},{"inicio":25760,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":25819,"fonte":".demo {\n"},{"inicio":25827,"fonte":"    min-height:\n"},{"inicio":25843,"fonte":"        1200px;\n"},{"inicio":25859,"fonte":"    padding:\n"},{"inicio":25872,"fonte":"        24px;\n"},{"inicio":25886,"fonte":"}\n"},{"inicio":25888,"fonte":"\n"},{"inicio":25889,"fonte":" */\n"},{"inicio":25893,"fonte":"/* style  */\n"},{"inicio":25906,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":25965,"fonte":"   DUAL CORE · GLOBAL TOKENS\n"},{"inicio":25994,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":26053,"fonte":":root {\n"},{"inicio":26061,"fonte":"    color-scheme: dark;\n"},{"inicio":26085,"fonte":"    --bg: #050507;\n"},{"inicio":26104,"fonte":"    --panel:\n"},{"inicio":26117,"fonte":"        rgba(18, 18, 22, .82);\n"},{"inicio":26148,"fonte":"    --panel-solid:\n"},{"inicio":26167,"fonte":"        #121216;\n"},{"inicio":26184,"fonte":"    --border:\n"},{"inicio":26198,"fonte":"        rgba(255, 255, 255, .10);\n"},{"inicio":26232,"fonte":"    --text:\n"},{"inicio":26244,"fonte":"        #f5f5f7;\n"},{"inicio":26261,"fonte":"    --muted:\n"},{"inicio":26274,"fonte":"        rgba(255, 255, 255, .52);\n"},{"inicio":26308,"fonte":"    --cyan:\n"},{"inicio":26320,"fonte":"        #00e5ff;\n"},{"inicio":26337,"fonte":"    --purple:\n"},{"inicio":26351,"fonte":"        #bf5af2;\n"},{"inicio":26368,"fonte":"    --gold:\n"},{"inicio":26380,"fonte":"        #ffd60a;\n"},{"inicio":26397,"fonte":"    --input-bg:\n"},{"inicio":26413,"fonte":"        rgba(255, 255, 255, .055);\n"},{"inicio":26448,"fonte":"    --button-bg:\n"},{"inicio":26465,"fonte":"        rgba(255, 255, 255, .07);\n"},{"inicio":26499,"fonte":"    --topbar-bg:\n"},{"inicio":26516,"fonte":"        rgba(5, 5, 7, .82);\n"},{"inicio":26544,"fonte":"    --dock-bg:\n"},{"inicio":26559,"fonte":"        rgba(10, 10, 13, .92);\n"},{"inicio":26590,"fonte":"    --shadow:\n"},{"inicio":26604,"fonte":"        0 calc(var(--u-base) * 1.0) calc(var(--u-base) * 4.0)\n"},{"inicio":26666,"fonte":"        rgba(0, 0, 0, .35);\n"},{"inicio":26694,"fonte":"    --radius:\n"},{"inicio":26708,"fonte":"        calc(var(--u-base) * 1.8);\n"},{"inicio":26743,"fonte":"    --transition:\n"},{"inicio":26761,"fonte":"        .25s ease;\n"},{"inicio":26780,"fonte":"}\n"},{"inicio":26782,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":26841,"fonte":"   LIGHT\n"},{"inicio":26850,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":26909,"fonte":"html[data-theme=\"light\"] {\n"},{"inicio":26936,"fonte":"    color-scheme: light;\n"},{"inicio":26961,"fonte":"    --bg:\n"},{"inicio":26971,"fonte":"        #f5f5f7;\n"},{"inicio":26988,"fonte":"    --panel:\n"},{"inicio":27001,"fonte":"        rgba(255, 255, 255, .85);\n"},{"inicio":27035,"fonte":"    --panel-solid:\n"},{"inicio":27054,"fonte":"        #ffffff;\n"},{"inicio":27071,"fonte":"    --border:\n"},{"inicio":27085,"fonte":"        rgba(0, 0, 0, .08);\n"},{"inicio":27113,"fonte":"    --text:\n"},{"inicio":27125,"fonte":"        #1a1a1e;\n"},{"inicio":27142,"fonte":"    --muted:\n"},{"inicio":27155,"fonte":"        rgba(0, 0, 0, .50);\n"},{"inicio":27183,"fonte":"    --cyan:\n"},{"inicio":27195,"fonte":"        #007aff;\n"},{"inicio":27212,"fonte":"    --purple:\n"},{"inicio":27226,"fonte":"        #af52de;\n"},{"inicio":27243,"fonte":"    --gold:\n"},{"inicio":27255,"fonte":"        #d4a017;\n"},{"inicio":27272,"fonte":"    --input-bg:\n"},{"inicio":27288,"fonte":"        rgba(0, 0, 0, .035);\n"},{"inicio":27317,"fonte":"    --button-bg:\n"},{"inicio":27334,"fonte":"        rgba(0, 0, 0, .045);\n"},{"inicio":27363,"fonte":"    --topbar-bg:\n"},{"inicio":27380,"fonte":"        rgba(255, 255, 255, .82);\n"},{"inicio":27414,"fonte":"    --dock-bg:\n"},{"inicio":27429,"fonte":"        rgba(255, 255, 255, .92);\n"},{"inicio":27463,"fonte":"    --shadow:\n"},{"inicio":27477,"fonte":"        0 calc(var(--u-base) * 1.0) calc(var(--u-base) * 4.0)\n"},{"inicio":27539,"fonte":"        rgba(0, 0, 0, .10);\n"},{"inicio":27567,"fonte":"}\n"},{"inicio":27569,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":27628,"fonte":"   RESET\n"},{"inicio":27637,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":27696,"fonte":"* {\n"},{"inicio":27700,"fonte":"    box-sizing:\n"},{"inicio":27716,"fonte":"        border-box;\n"},{"inicio":27736,"fonte":"    -webkit-tap-highlight-color:\n"},{"inicio":27769,"fonte":"        transparent;\n"},{"inicio":27790,"fonte":"}\n"},{"inicio":27792,"fonte":"html,\n"},{"inicio":27798,"fonte":"body {\n"},{"inicio":27805,"fonte":"    margin:\n"},{"inicio":27817,"fonte":"        0;\n"},{"inicio":27828,"fonte":"    padding:\n"},{"inicio":27841,"fonte":"        0;\n"},{"inicio":27852,"fonte":"    width:\n"},{"inicio":27863,"fonte":"        100%;\n"},{"inicio":27877,"fonte":"    min-height:\n"},{"inicio":27893,"fonte":"        100%;\n"},{"inicio":27907,"fonte":"    background:\n"},{"inicio":27923,"fonte":"        var(--bg);\n"},{"inicio":27942,"fonte":"    color:\n"},{"inicio":27953,"fonte":"        var(--text);\n"},{"inicio":27974,"fonte":"    font-family:\n"},{"inicio":27991,"fonte":"        -apple-system,\n"},{"inicio":28014,"fonte":"        BlinkMacSystemFont,\n"},{"inicio":28042,"fonte":"        \"SF Pro Display\",\n"},{"inicio":28068,"fonte":"        \"SF Pro Text\",\n"},{"inicio":28091,"fonte":"        Inter,\n"},{"inicio":28106,"fonte":"        system-ui,\n"},{"inicio":28125,"fonte":"        sans-serif;\n"},{"inicio":28145,"fonte":"    transition:\n"},{"inicio":28161,"fonte":"        background-color\n"},{"inicio":28186,"fonte":"        var(--transition),\n"},{"inicio":28213,"fonte":"        color\n"},{"inicio":28227,"fonte":"        var(--transition);\n"},{"inicio":28254,"fonte":"}\n"},{"inicio":28256,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":28315,"fonte":"   APP\n"},{"inicio":28322,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":28381,"fonte":".dual-app {\n"},{"inicio":28393,"fonte":"    min-height:\n"},{"inicio":28409,"fonte":"        100vh;\n"},{"inicio":28424,"fonte":"    background:\n"},{"inicio":28440,"fonte":"        var(--bg);\n"},{"inicio":28459,"fonte":"    color:\n"},{"inicio":28470,"fonte":"        var(--text);\n"},{"inicio":28491,"fonte":"}\n"},{"inicio":28493,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":28552,"fonte":"   HEADER FLUTUANTE\n"},{"inicio":28572,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":28631,"fonte":".topbar {\n"},{"inicio":28641,"fonte":"    position:\n"},{"inicio":28655,"fonte":"        fixed;\n"},{"inicio":28670,"fonte":"    top:\n"},{"inicio":28679,"fonte":"        0;\n"},{"inicio":28690,"fonte":"    left:\n"},{"inicio":28700,"fonte":"        0;\n"},{"inicio":28711,"fonte":"    right:\n"},{"inicio":28722,"fonte":"        0;\n"},{"inicio":28733,"fonte":"    z-index:\n"},{"inicio":28746,"fonte":"        1000;\n"},{"inicio":28760,"fonte":"    display:\n"},{"inicio":28773,"fonte":"        flex;\n"},{"inicio":28787,"fonte":"    align-items:\n"},{"inicio":28804,"fonte":"        center;\n"},{"inicio":28820,"fonte":"    justify-content:\n"},{"inicio":28841,"fonte":"        space-between;\n"},{"inicio":28864,"fonte":"    min-height:\n"},{"inicio":28880,"fonte":"        calc(var(--u-base) * 5.6);\n"},{"inicio":28915,"fonte":"    padding:\n"},{"inicio":28928,"fonte":"        calc(var(--u-base) * 1.0) calc(var(--u-base) * 1.6);\n"},{"inicio":28989,"fonte":"    background:\n"},{"inicio":29005,"fonte":"        var(--topbar-bg);\n"},{"inicio":29031,"fonte":"    border-bottom:\n"},{"inicio":29050,"fonte":"        1px solid\n"},{"inicio":29068,"fonte":"        var(--border);\n"},{"inicio":29091,"fonte":"    backdrop-filter:\n"},{"inicio":29112,"fonte":"        blur(calc(var(--u-base) * 2.4));\n"},{"inicio":29153,"fonte":"    -webkit-backdrop-filter:\n"},{"inicio":29182,"fonte":"        blur(calc(var(--u-base) * 2.4));\n"},{"inicio":29223,"fonte":"    transform:\n"},{"inicio":29238,"fonte":"        translateY(0);\n"},{"inicio":29261,"fonte":"    transition:\n"},{"inicio":29277,"fonte":"        transform\n"},{"inicio":29295,"fonte":"        .32s\n"},{"inicio":29308,"fonte":"        cubic-bezier(.22, 1, .36, 1),\n"},{"inicio":29346,"fonte":"        opacity\n"},{"inicio":29362,"fonte":"        .25s\n"},{"inicio":29375,"fonte":"        ease,\n"},{"inicio":29389,"fonte":"        background\n"},{"inicio":29408,"fonte":"        var(--transition),\n"},{"inicio":29435,"fonte":"        border-color\n"},{"inicio":29456,"fonte":"        var(--transition);\n"},{"inicio":29483,"fonte":"}\n"},{"inicio":29485,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":29544,"fonte":"   HEADER ESCONDIDO DURANTE SCROLL DOWN\n"},{"inicio":29584,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":29643,"fonte":".topbar.header-hidden {\n"},{"inicio":29667,"fonte":"    transform:\n"},{"inicio":29682,"fonte":"        translateY(\n"},{"inicio":29702,"fonte":"            calc(-100% - calc(var(--u-base) * 1.2))\n"},{"inicio":29754,"fonte":"        );\n"},{"inicio":29765,"fonte":"    opacity:\n"},{"inicio":29778,"fonte":"        .15;\n"},{"inicio":29791,"fonte":"    pointer-events:\n"},{"inicio":29811,"fonte":"        none;\n"},{"inicio":29825,"fonte":"}\n"},{"inicio":29827,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":29886,"fonte":"   HEADER VISÍVEL\n"},{"inicio":29904,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":29963,"fonte":".topbar.header-visible {\n"},{"inicio":29988,"fonte":"    transform:\n"},{"inicio":30003,"fonte":"        translateY(0);\n"},{"inicio":30026,"fonte":"    opacity:\n"},{"inicio":30039,"fonte":"        1;\n"},{"inicio":30050,"fonte":"    pointer-events:\n"},{"inicio":30070,"fonte":"        auto;\n"},{"inicio":30084,"fonte":"}\n"},{"inicio":30086,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":30145,"fonte":"   BRAND\n"},{"inicio":30154,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":30213,"fonte":".brandX {\n"},{"inicio":30223,"fonte":"    display:\n"},{"inicio":30236,"fonte":"        flex;\n"},{"inicio":30250,"fonte":"    align-items:\n"},{"inicio":30267,"fonte":"        center;\n"},{"inicio":30283,"fonte":"    gap:\n"},{"inicio":30292,"fonte":"        calc(var(--u-base) * 1.0);\n"},{"inicio":30327,"fonte":"    font-weight:\n"},{"inicio":30344,"fonte":"        700;\n"},{"inicio":30357,"fonte":"    letter-spacing:\n"},{"inicio":30377,"fonte":"        .08em;\n"},{"inicio":30392,"fonte":"}\n"},{"inicio":30394,"fonte":".badgeX {\n"},{"inicio":30404,"fonte":"    padding:\n"},{"inicio":30417,"fonte":"        calc(var(--u-base) * 0.5) calc(var(--u-base) * 0.9);\n"},{"inicio":30478,"fonte":"    border-radius:\n"},{"inicio":30497,"fonte":"        999px;\n"},{"inicio":30512,"fonte":"    background:\n"},{"inicio":30528,"fonte":"        var(--button-bg);\n"},{"inicio":30554,"fonte":"    color:\n"},{"inicio":30565,"fonte":"        var(--muted);\n"},{"inicio":30587,"fonte":"    font-size:\n"},{"inicio":30602,"fonte":"        calc(var(--u-base) * 1.0);\n"},{"inicio":30637,"fonte":"    letter-spacing:\n"},{"inicio":30657,"fonte":"        .08em;\n"},{"inicio":30672,"fonte":"}\n"},{"inicio":30674,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":30733,"fonte":"   THEME DOT\n"},{"inicio":30746,"fonte":"   UMA ÚNICA BOLINHA\n"},{"inicio":30767,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":30826,"fonte":".theme-dot {\n"},{"inicio":30839,"fonte":"    position:\n"},{"inicio":30853,"fonte":"        relative;\n"},{"inicio":30871,"fonte":"    width:\n"},{"inicio":30882,"fonte":"        calc(var(--u-base) * 3.0);\n"},{"inicio":30917,"fonte":"    height:\n"},{"inicio":30929,"fonte":"        calc(var(--u-base) * 3.0);\n"},{"inicio":30964,"fonte":"    padding:\n"},{"inicio":30977,"fonte":"        0;\n"},{"inicio":30988,"fonte":"    border:\n"},{"inicio":31000,"fonte":"        1px solid\n"},{"inicio":31018,"fonte":"        var(--border);\n"},{"inicio":31041,"fonte":"    border-radius:\n"},{"inicio":31060,"fonte":"        50%;\n"},{"inicio":31073,"fonte":"    background:\n"},{"inicio":31089,"fonte":"        var(--button-bg);\n"},{"inicio":31115,"fonte":"    color:\n"},{"inicio":31126,"fonte":"        var(--text);\n"},{"inicio":31147,"fonte":"    cursor:\n"},{"inicio":31159,"fonte":"        pointer;\n"},{"inicio":31176,"fonte":"    display:\n"},{"inicio":31189,"fonte":"        grid;\n"},{"inicio":31203,"fonte":"    place-items:\n"},{"inicio":31220,"fonte":"        center;\n"},{"inicio":31236,"fonte":"    transition:\n"},{"inicio":31252,"fonte":"        transform\n"},{"inicio":31270,"fonte":"        .2s ease,\n"},{"inicio":31288,"fonte":"        background\n"},{"inicio":31307,"fonte":"        var(--transition),\n"},{"inicio":31334,"fonte":"        border-color\n"},{"inicio":31355,"fonte":"        var(--transition),\n"},{"inicio":31382,"fonte":"        box-shadow\n"},{"inicio":31401,"fonte":"        var(--transition);\n"},{"inicio":31428,"fonte":"}\n"},{"inicio":31430,"fonte":".theme-dot::before {\n"},{"inicio":31451,"fonte":"    content:\n"},{"inicio":31464,"fonte":"        \"\";\n"},{"inicio":31476,"fonte":"    width:\n"},{"inicio":31487,"fonte":"        calc(var(--u-base) * 1.0);\n"},{"inicio":31522,"fonte":"    height:\n"},{"inicio":31534,"fonte":"        calc(var(--u-base) * 1.0);\n"},{"inicio":31569,"fonte":"    border-radius:\n"},{"inicio":31588,"fonte":"        50%;\n"},{"inicio":31601,"fonte":"    background:\n"},{"inicio":31617,"fonte":"        var(--cyan);\n"},{"inicio":31638,"fonte":"    box-shadow:\n"},{"inicio":31654,"fonte":"        0 0 calc(var(--u-base) * 1.2)\n"},{"inicio":31692,"fonte":"        var(--cyan);\n"},{"inicio":31713,"fonte":"    transition:\n"},{"inicio":31729,"fonte":"        all\n"},{"inicio":31741,"fonte":"        var(--transition);\n"},{"inicio":31768,"fonte":"}\n"},{"inicio":31770,"fonte":".theme-dot:hover {\n"},{"inicio":31789,"fonte":"    transform:\n"},{"inicio":31804,"fonte":"        scale(1.08);\n"},{"inicio":31825,"fonte":"    border-color:\n"},{"inicio":31843,"fonte":"        var(--cyan);\n"},{"inicio":31864,"fonte":"    box-shadow:\n"},{"inicio":31880,"fonte":"        0 0 calc(var(--u-base) * 2.0)\n"},{"inicio":31918,"fonte":"        color-mix(\n"},{"inicio":31937,"fonte":"            in srgb,\n"},{"inicio":31958,"fonte":"            var(--cyan) 20%,\n"},{"inicio":31987,"fonte":"            transparent\n"},{"inicio":32011,"fonte":"        );\n"},{"inicio":32022,"fonte":"}\n"},{"inicio":32024,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":32083,"fonte":"   CONTENT\n"},{"inicio":32094,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":32153,"fonte":"#main-content {\n"},{"inicio":32169,"fonte":"    padding-top:\n"},{"inicio":32186,"fonte":"        calc(var(--u-base) * 5.6);\n"},{"inicio":32221,"fonte":"    opacity:\n"},{"inicio":32234,"fonte":"        1;\n"},{"inicio":32245,"fonte":"    visibility:\n"},{"inicio":32261,"fonte":"        visible;\n"},{"inicio":32278,"fonte":"    pointer-events:\n"},{"inicio":32298,"fonte":"        auto;\n"},{"inicio":32312,"fonte":"    max-height:\n"},{"inicio":32328,"fonte":"        calc(var(--u-base) * 5000);\n"},{"inicio":32364,"fonte":"    overflow:\n"},{"inicio":32378,"fonte":"        hidden;\n"},{"inicio":32394,"fonte":"    transition:\n"},{"inicio":32410,"fonte":"        opacity\n"},{"inicio":32426,"fonte":"        .35s\n"},{"inicio":32439,"fonte":"        ease,\n"},{"inicio":32453,"fonte":"        max-height\n"},{"inicio":32472,"fonte":"        .35s\n"},{"inicio":32485,"fonte":"        ease,\n"},{"inicio":32499,"fonte":"        visibility\n"},{"inicio":32518,"fonte":"        .35s\n"},{"inicio":32531,"fonte":"        ease,\n"},{"inicio":32545,"fonte":"        padding\n"},{"inicio":32561,"fonte":"        .35s\n"},{"inicio":32574,"fonte":"        ease;\n"},{"inicio":32588,"fonte":"}\n"},{"inicio":32590,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":32649,"fonte":"   HEADER COLLAPSE\n"},{"inicio":32668,"fonte":"   CLIQUE NO HEADER\n"},{"inicio":32688,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":32747,"fonte":"#main-content.hidden {\n"},{"inicio":32770,"fonte":"    opacity:\n"},{"inicio":32783,"fonte":"        0;\n"},{"inicio":32794,"fonte":"    visibility:\n"},{"inicio":32810,"fonte":"        hidden;\n"},{"inicio":32826,"fonte":"    pointer-events:\n"},{"inicio":32846,"fonte":"        none;\n"},{"inicio":32860,"fonte":"    max-height:\n"},{"inicio":32876,"fonte":"        0;\n"},{"inicio":32887,"fonte":"    padding-top:\n"},{"inicio":32904,"fonte":"        0;\n"},{"inicio":32915,"fonte":"    padding-bottom:\n"},{"inicio":32935,"fonte":"        0;\n"},{"inicio":32946,"fonte":"}\n"},{"inicio":32948,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":33007,"fonte":"   CONTENT\n"},{"inicio":33018,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":33077,"fonte":".content {\n"},{"inicio":33088,"fonte":"    width:\n"},{"inicio":33099,"fonte":"        min(\n"},{"inicio":33112,"fonte":"            calc(var(--u-base) * 90),\n"},{"inicio":33150,"fonte":"            100%\n"},{"inicio":33167,"fonte":"        );\n"},{"inicio":33178,"fonte":"    margin:\n"},{"inicio":33190,"fonte":"        0 auto;\n"},{"inicio":33206,"fonte":"    padding:\n"},{"inicio":33219,"fonte":"        calc(var(--u-base) * 2.8) calc(var(--u-base) * 1.8) calc(var(--u-base) * 12.0);\n"},{"inicio":33307,"fonte":"}\n"},{"inicio":33309,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":33368,"fonte":"   PANELS\n"},{"inicio":33378,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":33437,"fonte":".panel,\n"},{"inicio":33445,"fonte":".card,\n"},{"inicio":33452,"fonte":".modal,\n"},{"inicio":33460,"fonte":".drawer,\n"},{"inicio":33469,"fonte":".sidebar,\n"},{"inicio":33479,"fonte":".sheet,\n"},{"inicio":33487,"fonte":".deck,\n"},{"inicio":33494,"fonte":".overlay-panel,\n"},{"inicio":33510,"fonte":".fractal-block,\n"},{"inicio":33526,"fonte":".preview-card {\n"},{"inicio":33542,"fonte":"    background:\n"},{"inicio":33558,"fonte":"        var(--panel);\n"},{"inicio":33580,"fonte":"    color:\n"},{"inicio":33591,"fonte":"        var(--text);\n"},{"inicio":33612,"fonte":"    border:\n"},{"inicio":33624,"fonte":"        1px solid\n"},{"inicio":33642,"fonte":"        var(--border);\n"},{"inicio":33665,"fonte":"    border-radius:\n"},{"inicio":33684,"fonte":"        var(--radius);\n"},{"inicio":33707,"fonte":"    box-shadow:\n"},{"inicio":33723,"fonte":"        var(--shadow);\n"},{"inicio":33746,"fonte":"    backdrop-filter:\n"},{"inicio":33767,"fonte":"        blur(calc(var(--u-base) * 2.0));\n"},{"inicio":33808,"fonte":"    -webkit-backdrop-filter:\n"},{"inicio":33837,"fonte":"        blur(calc(var(--u-base) * 2.0));\n"},{"inicio":33878,"fonte":"    transition:\n"},{"inicio":33894,"fonte":"        background\n"},{"inicio":33913,"fonte":"        var(--transition),\n"},{"inicio":33940,"fonte":"        border-color\n"},{"inicio":33961,"fonte":"        var(--transition),\n"},{"inicio":33988,"fonte":"        color\n"},{"inicio":34002,"fonte":"        var(--transition),\n"},{"inicio":34029,"fonte":"        box-shadow\n"},{"inicio":34048,"fonte":"        var(--transition);\n"},{"inicio":34075,"fonte":"}\n"},{"inicio":34077,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":34136,"fonte":"   FIELD\n"},{"inicio":34145,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":34204,"fonte":".field {\n"},{"inicio":34213,"fonte":"    display:\n"},{"inicio":34226,"fonte":"        grid;\n"},{"inicio":34240,"fonte":"    gap:\n"},{"inicio":34249,"fonte":"        calc(var(--u-base) * 0.8);\n"},{"inicio":34284,"fonte":"    margin-bottom:\n"},{"inicio":34303,"fonte":"        calc(var(--u-base) * 1.8);\n"},{"inicio":34338,"fonte":"}\n"},{"inicio":34340,"fonte":".field label {\n"},{"inicio":34355,"fonte":"    color:\n"},{"inicio":34366,"fonte":"        var(--muted);\n"},{"inicio":34388,"fonte":"    font-size:\n"},{"inicio":34403,"fonte":"        calc(var(--u-base) * 1.2);\n"},{"inicio":34438,"fonte":"    font-weight:\n"},{"inicio":34455,"fonte":"        600;\n"},{"inicio":34468,"fonte":"}\n"},{"inicio":34470,"fonte":"textarea,\n"},{"inicio":34480,"fonte":"input,\n"},{"inicio":34487,"fonte":"select {\n"},{"inicio":34496,"fonte":"    width:\n"},{"inicio":34507,"fonte":"        100%;\n"},{"inicio":34521,"fonte":"    padding:\n"},{"inicio":34534,"fonte":"        calc(var(--u-base) * 1.4);\n"},{"inicio":34569,"fonte":"    border:\n"},{"inicio":34581,"fonte":"        1px solid\n"},{"inicio":34599,"fonte":"        var(--border);\n"},{"inicio":34622,"fonte":"    border-radius:\n"},{"inicio":34641,"fonte":"        calc(var(--u-base) * 1.4);\n"},{"inicio":34676,"fonte":"    outline:\n"},{"inicio":34689,"fonte":"        none;\n"},{"inicio":34703,"fonte":"    background:\n"},{"inicio":34719,"fonte":"        var(--input-bg);\n"},{"inicio":34744,"fonte":"    color:\n"},{"inicio":34755,"fonte":"        var(--text);\n"},{"inicio":34776,"fonte":"    font:\n"},{"inicio":34786,"fonte":"        inherit;\n"},{"inicio":34803,"fonte":"}\n"},{"inicio":34805,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":34864,"fonte":"   DEMO\n"},{"inicio":34872,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":34931,"fonte":".demo {\n"},{"inicio":34939,"fonte":"    min-height:\n"},{"inicio":34955,"fonte":"        calc(var(--u-base) * 120);\n"},{"inicio":34990,"fonte":"    padding:\n"},{"inicio":35003,"fonte":"        calc(var(--u-base) * 2.4);\n"},{"inicio":35038,"fonte":"}\n"},{"inicio":35040,"fonte":"    .session-window.suspended .win-frame { display: none; }\n"},{"inicio":35100,"fonte":"    .session-window.suspended::after {\n"},{"inicio":35139,"fonte":"      content: '🌐';\n"},{"inicio":35160,"fonte":"      position: absolute;\n"},{"inicio":35186,"fonte":"      top: 50%;\n"},{"inicio":35202,"fonte":"      left: 50%;\n"},{"inicio":35219,"fonte":"      transform: translate(-50%, -50%);\n"},{"inicio":35259,"fonte":"      font-size: calc(var(--u-base) * 2.0);\n"},{"inicio":35303,"fonte":"      opacity: 0.3;\n"},{"inicio":35323,"fonte":"      pointer-events: none;\n"},{"inicio":35351,"fonte":"    }\n"},{"inicio":35357,"fonte":"    .session-window.minimized { display: none; }\n"},{"inicio":35406,"fonte":"    .dock-bubble { cursor: pointer; }\n"},{"inicio":35444,"fonte":"    * {\n"},{"inicio":35452,"fonte":"    scrollbar-width: none !important;\n"},{"inicio":35490,"fonte":"    -ms-overflow-style: none !important;\n"},{"inicio":35531,"fonte":"    -webkit-tap-highlight-color: transparent !important;\n"},{"inicio":35588,"fonte":"    -webkit-touch-callout: none !important;\n"},{"inicio":35632,"fonte":"}\n"},{"inicio":35634,"fonte":"*::-webkit-scrollbar {\n"},{"inicio":35657,"fonte":"    display: none !important;\n"},{"inicio":35687,"fonte":"    width: 0 !important;\n"},{"inicio":35712,"fonte":"    height: 0 !important;\n"},{"inicio":35738,"fonte":"}\n"},{"inicio":35740,"fonte":"/* ═══════════════════════════════════════════════════════\n"},{"inicio":35799,"fonte":"   SCALE SLIDER (controle manual de --u-base)\n"},{"inicio":35845,"fonte":"═══════════════════════════════════════════════════════ */\n"},{"inicio":35904,"fonte":".ui-scale-control {\n"},{"inicio":35924,"fonte":"  display: flex;\n"},{"inicio":35941,"fonte":"  align-items: center;\n"},{"inicio":35964,"fonte":"  justify-content: center;\n"},{"inicio":35991,"fonte":"  position: relative;\n"},{"inicio":36013,"fonte":"  padding: calc(var(--u-base) * 0.4);\n"},{"inicio":36051,"fonte":"  border-radius: 50%;\n"},{"inicio":36073,"fonte":" \n"},{"inicio":36075,"fonte":"  backdrop-filter: blur(calc(var(--u-base) * 0.8));\n"},{"inicio":36127,"fonte":"  -webkit-backdrop-filter: blur(calc(var(--u-base) * 0.8));\n"},{"inicio":36187,"fonte":"  border: none;\n"},{"inicio":36203,"fonte":"}\n"},{"inicio":36205,"fonte":".scale-slider {\n"},{"inicio":36221,"fonte":"  width: 42px;\n"},{"inicio":36236,"fonte":"  height: 18px;\n"},{"inicio":36252,"fonte":"  margin: 0;\n"},{"inicio":36265,"fonte":"  padding: 0;\n"},{"inicio":36279,"fonte":"  cursor: pointer;\n"},{"inicio":36298,"fonte":"  opacity: .72;\n"},{"inicio":36314,"fonte":"  transform: scale(.72);\n"},{"inicio":36339,"fonte":"  transform-origin: center;\n"},{"inicio":36367,"fonte":"  transition: transform .18s ease, opacity .18s ease, filter .18s ease;\n"},{"inicio":36439,"fonte":"}\n"},{"inicio":36441,"fonte":".scale-slider:hover,\n"},{"inicio":36462,"fonte":".scale-slider:focus,\n"},{"inicio":36483,"fonte":".scale-slider:active {\n"},{"inicio":36506,"fonte":"  transform: scale(1.65);\n"},{"inicio":36532,"fonte":"  opacity: 1;\n"},{"inicio":36546,"fonte":"  filter: brightness(1.15);\n"},{"inicio":36574,"fonte":"  z-index: 9999;\n"},{"inicio":36591,"fonte":"}\n"},{"inicio":36593,"fonte":".scale-slider::-webkit-slider-runnable-track {\n"},{"inicio":36640,"fonte":"  height: 3px;\n"},{"inicio":36655,"fonte":"  border-radius: 999px;\n"},{"inicio":36679,"fonte":"  background: rgba(255,255,255,.22);\n"},{"inicio":36716,"fonte":"}\n"},{"inicio":36718,"fonte":".scale-slider::-webkit-slider-thumb {\n"},{"inicio":36756,"fonte":"  appearance: none;\n"},{"inicio":36776,"fonte":"  width: 10px;\n"},{"inicio":36791,"fonte":"  height: 10px;\n"},{"inicio":36807,"fonte":"  margin-top: -3.5px;\n"},{"inicio":36829,"fonte":"  border-radius: 50%;\n"},{"inicio":36851,"fonte":"  background: currentColor;\n"},{"inicio":36879,"fonte":"  cursor: grab;\n"},{"inicio":36895,"fonte":"}\n"},{"inicio":36897,"fonte":".scale-slider:active::-webkit-slider-thumb { cursor: grabbing; }\n"},{"inicio":36962,"fonte":".scale-slider::-moz-range-track {\n"},{"inicio":36996,"fonte":"  height: 3px;\n"},{"inicio":37011,"fonte":"  border-radius: 999px;\n"},{"inicio":37035,"fonte":"  background: rgba(255,255,255,.22);\n"},{"inicio":37072,"fonte":"}\n"},{"inicio":37074,"fonte":".scale-slider::-moz-range-thumb {\n"},{"inicio":37108,"fonte":"  width: 10px;\n"},{"inicio":37123,"fonte":"  height: 10px;\n"},{"inicio":37139,"fonte":"  border: 0;\n"},{"inicio":37152,"fonte":"  border-radius: 50%;\n"},{"inicio":37174,"fonte":"  background: currentColor;\n"},{"inicio":37202,"fonte":"}\n"},{"inicio":37204,"fonte":"\n"},{"inicio":37205,"fonte":"/* ============================================================\n"},{"inicio":37269,"fonte":"   TAB SWITCHER · compact cards / quick links / theme-aware\n"},{"inicio":37329,"fonte":"   ============================================================ */\n"},{"inicio":37396,"fonte":".tab-switcher-overlay{background:rgba(12,18,28,.48);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px)}\n"},{"inicio":37511,"fonte":".tab-switcher-panel{background:var(--panel-solid,rgba(22,29,40,.88));color:var(--text);border:1px solid var(--border,rgba(255,255,255,.14));box-shadow:0 24px 70px rgba(0,0,0,.24);max-width:min(94vw,680px);max-height:min(82dvh,760px);padding:clamp(14px,3vw,22px);border-radius:28px}\n"},{"inicio":37793,"fonte":".tab-switcher-panel .panel-header{align-items:center;margin-bottom:14px;gap:12px}\n"},{"inicio":37875,"fonte":".tab-switcher-panel .panel-header h2{font-size:clamp(14px,3.5vw,18px);letter-spacing:.01em}\n"},{"inicio":37967,"fonte":".tab-switcher-panel .panel-actions button{min-height:36px;padding:0 13px;background:var(--button-bg,rgba(255,255,255,.08));color:var(--text);border:1px solid var(--border,rgba(255,255,255,.12));border-radius:999px;font-size:12px}\n"},{"inicio":38197,"fonte":".tab-grid{grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr));gap:9px}\n"},{"inicio":38284,"fonte":".tab-card{min-width:0;padding:12px 11px 10px;background:var(--button-bg,rgba(255,255,255,.045));border-color:var(--border,rgba(255,255,255,.1));border-radius:17px;gap:7px;transition:transform .18s ease,border-color .18s ease,background .18s ease}\n"},{"inicio":38531,"fonte":".tab-card:hover{transform:translateY(-2px);background:var(--panel,rgba(255,255,255,.08));border-color:var(--cyan,rgba(0,150,255,.4))}\n"},{"inicio":38665,"fonte":".tab-card.active{background:color-mix(in srgb,var(--cyan,#00aaff) 10%,var(--panel-solid,#fff));border-color:var(--cyan,#00aaff)}\n"},{"inicio":38794,"fonte":".tab-card .tab-card-inner{display:flex;align-items:flex-start;gap:8px;min-width:0}\n"},{"inicio":38877,"fonte":".tab-card .tab-card-main{flex:1;min-width:0;overflow:hidden}\n"},{"inicio":38938,"fonte":".tab-card .tab-card-head{display:flex;align-items:center;gap:8px;min-width:0;padding:0 52px 0 0}\n"},{"inicio":39035,"fonte":".tab-card .tab-favicon{width:27px;height:27px;flex:0 0 27px;display:grid;place-items:center;border-radius:9px;background:var(--input-bg,rgba(128,128,128,.12));color:var(--cyan,#00aaff);font-size:13px}\n"},{"inicio":39236,"fonte":".tab-card .tab-card-info{min-width:0;flex:1;overflow:hidden}\n"},{"inicio":39297,"fonte":".tab-card .tab-title{display:block;max-width:100%;font-size:12px;line-height:1.28;font-weight:700;white-space:normal;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere;padding:0;margin:0}\n"},{"inicio":39542,"fonte":".tab-card .tab-url{display:block;margin-top:3px;font-size:10px;line-height:1.3;color:var(--muted);opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n"},{"inicio":39710,"fonte":".tab-card .tab-status{font-size:10px;color:var(--muted);margin-top:7px}\n"},{"inicio":39782,"fonte":".tab-card .tab-card-actions{position:absolute;top:8px;right:8px;display:flex;gap:4px}\n"},{"inicio":39868,"fonte":".tab-card .tab-action{position:static;width:29px;height:29px;min-height:29px;display:grid;place-items:center;border:1px solid var(--border,rgba(255,255,255,.12));border-radius:50%;background:var(--panel-solid,rgba(0,0,0,.12));color:var(--text);font-size:13px;opacity:.82;cursor:pointer}\n"},{"inicio":40155,"fonte":".tab-card .tab-action:hover,.tab-card .tab-action:focus-visible{opacity:1;transform:scale(1.06)}\n"},{"inicio":40252,"fonte":".tab-card .tab-fav{color:#d89a16}.tab-card .tab-fav.active{color:#d89a16;background:rgba(245,180,35,.13);opacity:1}\n"},{"inicio":40368,"fonte":".tab-card .tab-copy{color:var(--cyan,#168bd1)}\n"},{"inicio":40415,"fonte":".tab-card .tab-close{color:var(--muted);background:var(--panel-solid,rgba(0,0,0,.12));opacity:.82}\n"},{"inicio":40514,"fonte":".tab-new-composer{display:none;margin:0 0 14px;padding:13px;border:1px solid var(--border,rgba(128,128,128,.18));border-radius:18px;background:var(--input-bg,rgba(128,128,128,.06))}\n"},{"inicio":40696,"fonte":".tab-new-composer.open{display:block;animation:tabComposerIn .2s ease both}\n"},{"inicio":40772,"fonte":"@keyframes tabComposerIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}\n"},{"inicio":40868,"fonte":".tab-new-label{font-size:10px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:var(--muted);margin-bottom:8px}\n"},{"inicio":40998,"fonte":".tab-new-row{display:flex;gap:7px;align-items:center}\n"},{"inicio":41052,"fonte":".tab-new-row input{min-width:0;flex:1;height:42px;padding:0 12px;border-radius:12px;background:var(--panel-solid,#fff);color:var(--text);border:1px solid var(--border,rgba(128,128,128,.22));font-size:12px}\n"},{"inicio":41258,"fonte":".tab-new-row button{min-height:42px;padding:0 14px;border-radius:12px;background:var(--cyan,#168bd1);color:#fff;font-size:12px;font-weight:800}\n"},{"inicio":41402,"fonte":".tab-quick-links{display:flex;gap:7px;overflow-x:auto;padding:10px 1px 2px;scrollbar-width:none}\n"},{"inicio":41499,"fonte":".tab-quick-link{flex:0 0 auto;max-width:190px;min-height:34px;padding:0 11px;border-radius:999px;background:var(--button-bg,rgba(128,128,128,.1));border:1px solid var(--border,rgba(128,128,128,.18));color:var(--text);font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n"},{"inicio":41790,"fonte":".tab-quick-link.is-fav{border-color:rgba(218,160,25,.4)}\n"},{"inicio":41847,"fonte":".tab-quick-empty{font-size:10px;color:var(--muted);padding:8px 2px}\n"},{"inicio":41915,"fonte":"html[data-theme=\"light\"] .tab-switcher-overlay,body[data-mode=\"light\"] .tab-switcher-overlay{background:rgba(235,241,248,.58)}\n"},{"inicio":42042,"fonte":"html[data-theme=\"light\"] .tab-switcher-panel,body[data-mode=\"light\"] .tab-switcher-panel{background:rgba(255,255,255,.94);color:#17202b;border-color:rgba(20,35,55,.12);box-shadow:0 24px 70px rgba(28,48,72,.18)}\n"},{"inicio":42253,"fonte":"html[data-theme=\"light\"] .tab-card,body[data-mode=\"light\"] .tab-card{background:rgba(245,248,252,.9);border-color:rgba(20,35,55,.1)}\n"},{"inicio":42386,"fonte":"html[data-theme=\"light\"] .tab-card.active,body[data-mode=\"light\"] .tab-card.active{background:rgba(0,122,255,.08)}\n"},{"inicio":42501,"fonte":"html[data-theme=\"light\"] .tab-card .tab-action,body[data-mode=\"light\"] .tab-card .tab-action{background:rgba(255,255,255,.94);color:#243448;border-color:rgba(20,35,55,.12)}\n"},{"inicio":42674,"fonte":"html[data-theme=\"light\"] .tab-new-row input,body[data-mode=\"light\"] .tab-new-row input{background:#fff;color:#17202b}\n"},{"inicio":42792,"fonte":"/* Slider thumb: small glass-orb with luminous fragment */\n"},{"inicio":42851,"fonte":".ui-scale-control{background:transparent}\n"},{"inicio":42893,"fonte":".scale-slider{width:58px;height:22px;opacity:.95;transform:scale(.9)}\n"},{"inicio":42963,"fonte":".scale-slider::-webkit-slider-runnable-track{height:4px;background:linear-gradient(90deg,var(--cyan,#00aaff),var(--purple,#af52de),rgba(128,128,128,.22));border-radius:99px}\n"},{"inicio":43137,"fonte":".scale-slider::-webkit-slider-thumb{width:17px;height:17px;margin-top:-6.5px;border:1px solid rgba(255,255,255,.78);background:radial-gradient(circle at 30% 25%,#fff 0 12%,#d9f8ff 18%,#7edfff 38%,#9678ff 68%,#44316f 100%);box-shadow:inset -3px -3px 6px rgba(20,18,65,.45),inset 2px 2px 4px rgba(255,255,255,.8),0 2px 9px rgba(0,150,255,.4);}\n"},{"inicio":43479,"fonte":".scale-slider::-moz-range-track{height:4px;background:linear-gradient(90deg,var(--cyan,#00aaff),var(--purple,#af52de),rgba(128,128,128,.22));border-radius:99px}\n"},{"inicio":43640,"fonte":".scale-slider::-moz-range-thumb{width:17px;height:17px;border:1px solid rgba(255,255,255,.78);background:radial-gradient(circle at 30% 25%,#fff 0 12%,#d9f8ff 18%,#7edfff 38%,#9678ff 68%,#44316f 100%);box-shadow:inset -3px -3px 6px rgba(20,18,65,.45),inset 2px 2px 4px rgba(255,255,255,.8),0 2px 9px rgba(0,150,255,.4)}"}],"css-7":[{"inicio":0,"fonte":"/* ===== Tokens extras (card / orb) ===== */\n"},{"inicio":45,"fonte":"    :root {\n"},{"inicio":57,"fonte":"      --neon-cyan: #00f2ff; --neon-purple: #bd00ff; --neon-gold: #ffd700;\n"},{"inicio":131,"fonte":"      --neon-danger: #ff2a6d; --neon-success: #00ff9d;\n"},{"inicio":186,"fonte":"      --font-ui: 'Montserrat', sans-serif; --font-code: 'JetBrains Mono', monospace;\n"},{"inicio":271,"fonte":"      --glass-surface: rgba(18,18,22,0.65); --glass-border: rgba(255,255,255,0.06);\n"},{"inicio":355,"fonte":"      --ease-overshoot: cubic-bezier(0.34, 1.3, 0.64, 1);\n"},{"inicio":413,"fonte":"      --ease-smooth: cubic-bezier(0.23, 1, 0.32, 1);\n      --kob-voice-primary: #00f2ff; --kob-voice-secondary: #bd00ff;\n"},{"inicio":534,"fonte":"      --orb-primary: #78e3ff; --orb-secondary: #b978ff; --orb-accent: #ffffff;\n"},{"inicio":613,"fonte":"      --orb-speed: 4s; --orb-spin-speed: 12s;\n"},{"inicio":659,"fonte":"    }"}],"js-0":[{"inicio":0,"fonte":"/* SOURCE: https://kodux78k.github.io/a-Infodose/js/modules/iFSw-base-nephesh.js */\n"},{"inicio":84,"fonte":"(function () {\n"},{"inicio":99,"fonte":"  'use strict';\n"},{"inicio":115,"fonte":"  const ROOT = document.documentElement;\n"},{"inicio":156,"fonte":"  const THEME_KEY = 'dual-theme';\n"},{"inicio":190,"fonte":"  const stackWrap = document.getElementById('stackWrap');\n"},{"inicio":248,"fonte":"  const dock = document.getElementById('dock');\n"},{"inicio":296,"fonte":"  const timers = new Map();\n  const sessionStore = new Map();\n"},{"inicio":358,"fonte":"  const suspendedQueue = [];\n"},{"inicio":387,"fonte":"  const MAX_SUSPENDED = 5;\n"},{"inicio":414,"fonte":"  let counter = 1;\n"},{"inicio":433,"fonte":"  let activeWindow = null;\n"},{"inicio":460,"fonte":"  const tabDataMap = new WeakMap();\n"},{"inicio":496,"fonte":"  const SessionState = {\n"},{"inicio":521,"fonte":"    CREATED:   'created',\n"},{"inicio":547,"fonte":"    LOADING:   'loading',\n"},{"inicio":573,"fonte":"    ACTIVE:    'active',\n"},{"inicio":598,"fonte":"    IDLE:      'idle',\n"},{"inicio":621,"fonte":"    SUSPENDED: 'suspended',\n"},{"inicio":649,"fonte":"    CLOSED:    'closed'\n"},{"inicio":673,"fonte":"  };\n"},{"inicio":678,"fonte":"  const Tier = {\n"},{"inicio":695,"fonte":"    FREE:    'free',\n"},{"inicio":716,"fonte":"    PRO:     'pro',\n"},{"inicio":736,"fonte":"    PREMIUM: 'premium'\n"},{"inicio":759,"fonte":"  };\n"},{"inicio":764,"fonte":"  const TIER_LIMITS = {\n"},{"inicio":788,"fonte":"    [Tier.FREE]:    { maxActive: 2, maxSuspended: 3,  maxSessions: 5  },\n"},{"inicio":861,"fonte":"    [Tier.PRO]:     { maxActive: 4, maxSuspended: 6,  maxSessions: 12 },\n"},{"inicio":934,"fonte":"    [Tier.PREMIUM]: { maxActive: 8, maxSuspended: 12, maxSessions: 30 }\n"},{"inicio":1006,"fonte":"  };\n  const IDLE_AFTER_MS = 45000;\n"},{"inicio":1042,"fonte":"  const SUSPEND_AFTER_IDLE_MS = 90000;\n"},{"inicio":1081,"fonte":"  let currentTier = Tier.FREE;\n"},{"inicio":1112,"fonte":"  const sessionMeta = new Map();\n"},{"inicio":1145,"fonte":"  function currentLimits() {\n"},{"inicio":1174,"fonte":"    return TIER_LIMITS[currentTier] || TIER_LIMITS[Tier.FREE];\n"},{"inicio":1237,"fonte":"  }\n"},{"inicio":1241,"fonte":"  function countByStates(...states) {\n    let n = 0;\n"},{"inicio":1294,"fonte":"    sessionMeta.forEach(meta => { if (states.includes(meta.state)) n++; });\n"},{"inicio":1370,"fonte":"    return n;\n"},{"inicio":1384,"fonte":"  }\n"},{"inicio":1388,"fonte":"  function setSessionState(id, state) {\n"},{"inicio":1428,"fonte":"    const win = getWin(id);\n"},{"inicio":1456,"fonte":"    const meta = sessionMeta.get(id) || { createdAt: Date.now() };\n"},{"inicio":1523,"fonte":"    meta.state = state;\n    if (state === SessionState.ACTIVE || state === SessionState.LOADING) {\n"},{"inicio":1622,"fonte":"      meta.lastActive = Date.now();\n"},{"inicio":1658,"fonte":"    }\n"},{"inicio":1664,"fonte":"    if (state === SessionState.CLOSED) {\n"},{"inicio":1705,"fonte":"      sessionMeta.delete(id);\n"},{"inicio":1735,"fonte":"    } else {\n"},{"inicio":1748,"fonte":"      sessionMeta.set(id, meta);\n"},{"inicio":1781,"fonte":"    }\n    if (win) {\n"},{"inicio":1802,"fonte":"      win.dataset.state = state;\n"},{"inicio":1835,"fonte":"      win.classList.remove(\n"},{"inicio":1863,"fonte":"        'state-created', 'state-loading', 'state-active',\n"},{"inicio":1921,"fonte":"        'state-idle', 'state-suspended', 'state-closed'\n"},{"inicio":1977,"fonte":"      );\n"},{"inicio":1986,"fonte":"      win.classList.add('state-' + state);\n"},{"inicio":2029,"fonte":"    }\n    window.dispatchEvent(\n"},{"inicio":2061,"fonte":"      new CustomEvent('session:state-change', { detail: { id, state } })\n"},{"inicio":2134,"fonte":"    );\n"},{"inicio":2141,"fonte":"  }\n"},{"inicio":2145,"fonte":"  function getSessionState(id) {\n"},{"inicio":2178,"fonte":"    return sessionMeta.get(id)?.state || null;\n"},{"inicio":2225,"fonte":"  }\n"},{"inicio":2229,"fonte":"  function touchSession(id) {\n    const meta = sessionMeta.get(id);\n"},{"inicio":2297,"fonte":"    if (!meta) return;\n"},{"inicio":2320,"fonte":"    meta.lastActive = Date.now();\n"},{"inicio":2354,"fonte":"    if (meta.state === SessionState.IDLE) {\n"},{"inicio":2398,"fonte":"      setSessionState(id, SessionState.ACTIVE);\n"},{"inicio":2446,"fonte":"    }\n"},{"inicio":2452,"fonte":"  }\n"},{"inicio":2456,"fonte":"  function leastRecentlyActiveSession(excludeId) {\n    let oldestId = null;\n"},{"inicio":2532,"fonte":"    let oldestTime = Infinity;\n"},{"inicio":2563,"fonte":"    sessionMeta.forEach((meta, id) => {\n"},{"inicio":2603,"fonte":"      if (id === excludeId) return;\n"},{"inicio":2639,"fonte":"      const win = getWin(id);\n"},{"inicio":2669,"fonte":"      if (win && isMaximized(win)) return;\n"},{"inicio":2712,"fonte":"      if (meta.state !== SessionState.ACTIVE &&\n"},{"inicio":2760,"fonte":"          meta.state !== SessionState.IDLE &&\n          meta.state !== SessionState.LOADING) return;\n"},{"inicio":2861,"fonte":"      const t = meta.lastActive || 0;\n"},{"inicio":2899,"fonte":"      if (t \u003c oldestTime) {\n"},{"inicio":2927,"fonte":"        oldestTime = t;\n"},{"inicio":2951,"fonte":"        oldestId = id;\n"},{"inicio":2974,"fonte":"      }\n"},{"inicio":2982,"fonte":"    });\n"},{"inicio":2990,"fonte":"    return oldestId;\n  }\n"},{"inicio":3015,"fonte":"  function enforceActiveBudget(excludeId) {\n"},{"inicio":3059,"fonte":"    const limits = currentLimits();\n"},{"inicio":3095,"fonte":"    let guard = 0;\n"},{"inicio":3114,"fonte":"    while (\n"},{"inicio":3126,"fonte":"      countByStates(SessionState.ACTIVE, SessionState.LOADING, SessionState.IDLE) >= limits.maxActive &&\n"},{"inicio":3231,"fonte":"      guard++ \u003c 50\n"},{"inicio":3250,"fonte":"    ) {\n      const victim = leastRecentlyActiveSession(excludeId);\n"},{"inicio":3318,"fonte":"      if (!victim) break;\n"},{"inicio":3344,"fonte":"      suspendSession(victim);\n"},{"inicio":3374,"fonte":"    }\n"},{"inicio":3380,"fonte":"  }\n"},{"inicio":3384,"fonte":"  function setTier(tier) {\n"},{"inicio":3411,"fonte":"    if (!TIER_LIMITS[tier]) return;\n"},{"inicio":3447,"fonte":"    currentTier = tier;\n    enforceActiveBudget();\n"},{"inicio":3498,"fonte":"  }\n"},{"inicio":3502,"fonte":"  setInterval(() => {\n"},{"inicio":3524,"fonte":"    const now = Date.now();\n"},{"inicio":3552,"fonte":"    sessionMeta.forEach((meta, id) => {\n"},{"inicio":3592,"fonte":"      const win = getWin(id);\n"},{"inicio":3622,"fonte":"      if (!win) return;\n"},{"inicio":3646,"fonte":"      if (isMaximized(win)) {\n        touchSession(id);\n"},{"inicio":3702,"fonte":"        return;\n"},{"inicio":3718,"fonte":"      }\n"},{"inicio":3726,"fonte":"      if (meta.state === SessionState.ACTIVE &&\n"},{"inicio":3774,"fonte":"          now - (meta.lastActive || 0) > IDLE_AFTER_MS) {\n"},{"inicio":3832,"fonte":"        setSessionState(id, SessionState.IDLE);\n"},{"inicio":3880,"fonte":"      } else if (meta.state === SessionState.IDLE &&\n"},{"inicio":3933,"fonte":"                 now - (meta.lastActive || 0) > SUSPEND_AFTER_IDLE_MS) {\n        suspendSession(id);\n"},{"inicio":4034,"fonte":"      }\n"},{"inicio":4042,"fonte":"    });\n"},{"inicio":4050,"fonte":"  }, 10000);\n"},{"inicio":4063,"fonte":"  window.SessionLifecycle = {\n"},{"inicio":4093,"fonte":"    States: SessionState,\n"},{"inicio":4119,"fonte":"    Tiers: Tier,\n"},{"inicio":4136,"fonte":"    getState: getSessionState,\n    listSessions() {\n"},{"inicio":4188,"fonte":"      return [...sessionMeta.entries()].map(([id, meta]) => ({ id, ...meta }));\n"},{"inicio":4268,"fonte":"    },\n"},{"inicio":4275,"fonte":"    setTier,\n"},{"inicio":4288,"fonte":"    getTier: () => currentTier,\n"},{"inicio":4320,"fonte":"    touch: touchSession,\n"},{"inicio":4345,"fonte":"    suspend: id => suspendSession(id),\n"},{"inicio":4384,"fonte":"    restore: id => restoreSession(id),\n    close: id => destroySession(id),\n"},{"inicio":4460,"fonte":"    limits: () => currentLimits()\n"},{"inicio":4494,"fonte":"  };\n"},{"inicio":4499,"fonte":"  const $ = (sel, root = document) => root.querySelector(sel);\n"},{"inicio":4562,"fonte":"  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];\n"},{"inicio":4634,"fonte":"  function getWin(id) { return document.getElementById(id); }\n"},{"inicio":4696,"fonte":"  function isMaximized(win) { return !!win?.classList.contains('maximized'); }\n"},{"inicio":4775,"fonte":"  const zStack = [];\n  function bringToFront(win) {\n"},{"inicio":4827,"fonte":"    if (!win) return;\n"},{"inicio":4849,"fonte":"    const index = zStack.indexOf(win);\n"},{"inicio":4888,"fonte":"    if (index !== -1) zStack.splice(index, 1);\n"},{"inicio":4935,"fonte":"    zStack.push(win);\n"},{"inicio":4957,"fonte":"    zStack.forEach((item, i) => {\n"},{"inicio":4991,"fonte":"      if (!item.classList.contains('maximized')) {\n"},{"inicio":5042,"fonte":"        item.style.zIndex = String(1000 + i * 10);\n      }\n"},{"inicio":5101,"fonte":"    });\n"},{"inicio":5109,"fonte":"    setActiveWindow(win);\n"},{"inicio":5135,"fonte":"  }\n"},{"inicio":5139,"fonte":"  function setActiveWindow(win) {\n"},{"inicio":5173,"fonte":"    if (activeWindow === win) return;\n"},{"inicio":5211,"fonte":"    activeWindow = win;\n"},{"inicio":5235,"fonte":"    syncGlobalHeader();\n  }\n"},{"inicio":5263,"fonte":"  function syncGlobalHeader() {\n"},{"inicio":5295,"fonte":"    const urlInput = document.getElementById('urlInputNav');\n"},{"inicio":5356,"fonte":"    const count = document.getElementById('globalTabCount');\n"},{"inicio":5417,"fonte":"    if (!activeWindow) {\n"},{"inicio":5442,"fonte":"      if (urlInput) urlInput.value = '';\n"},{"inicio":5483,"fonte":"      if (count) count.textContent = '0';\n"},{"inicio":5525,"fonte":"      return;\n    }\n"},{"inicio":5545,"fonte":"    const data = getTabData(activeWindow);\n"},{"inicio":5588,"fonte":"    const activeTab = data.tabs.find(t => t.id === data.activeId);\n"},{"inicio":5655,"fonte":"    if (urlInput) {\n"},{"inicio":5675,"fonte":"      urlInput.value = activeTab?.url || '';\n"},{"inicio":5720,"fonte":"    }\n"},{"inicio":5726,"fonte":"    if (count) {\n"},{"inicio":5743,"fonte":"      count.textContent = String(data.tabs.length);\n    }\n"},{"inicio":5801,"fonte":"  }\n"},{"inicio":5805,"fonte":"  function getTabData(win) {\n"},{"inicio":5834,"fonte":"    if (!tabDataMap.has(win)) {\n"},{"inicio":5866,"fonte":"      const initialUrl = win.querySelector('.win-frame')?.src || 'https://www.infodose.com.br/splash';\n"},{"inicio":5969,"fonte":"      const tabs = [{ id: 'tab-' + Date.now(), url: initialUrl, title: 'Nova Aba', fav: false }];\n"},{"inicio":6067,"fonte":"      const activeId = tabs[0].id;\n"},{"inicio":6102,"fonte":"      tabDataMap.set(win, { tabs, activeId });\n    }\n"},{"inicio":6155,"fonte":"    return tabDataMap.get(win);\n"},{"inicio":6187,"fonte":"  }\n"},{"inicio":6191,"fonte":"  function saveTabs(win) {\n"},{"inicio":6218,"fonte":"    const data = tabDataMap.get(win);\n"},{"inicio":6256,"fonte":"    if (!data || !win?.id) return;\n"},{"inicio":6291,"fonte":"    try {\n"},{"inicio":6301,"fonte":"      localStorage.setItem('dual_tabs_' + win.id, JSON.stringify(data));\n    } catch (_) {}\n"},{"inicio":6393,"fonte":"    // Contrato observável: Session Window é dona das abas; State Core\n"},{"inicio":6464,"fonte":"    // recebe o evento e persiste o snapshot global sem reler cliques da UI.\n"},{"inicio":6541,"fonte":"    try {\n"},{"inicio":6551,"fonte":"      window.dispatchEvent(new CustomEvent('ifsw:tabs-change', {\n"},{"inicio":6616,"fonte":"        detail: {\n"},{"inicio":6634,"fonte":"          sessionId: win.id,\n"},{"inicio":6663,"fonte":"          activeId: data.activeId,\n          tabs: data.tabs.map(tab => ({ ...tab }))\n"},{"inicio":6749,"fonte":"        }\n"},{"inicio":6759,"fonte":"      }));\n"},{"inicio":6770,"fonte":"    } catch (_) {}\n"},{"inicio":6789,"fonte":"  }\n"},{"inicio":6793,"fonte":"  function loadTabs(win) {\n"},{"inicio":6820,"fonte":"    try {\n"},{"inicio":6830,"fonte":"      const raw = localStorage.getItem('dual_tabs_' + win.id);\n      if (raw) {\n"},{"inicio":6910,"fonte":"        const data = JSON.parse(raw);\n"},{"inicio":6948,"fonte":"        if (data && data.tabs && data.tabs.length) {\n"},{"inicio":7001,"fonte":"          tabDataMap.set(win, data);\n"},{"inicio":7038,"fonte":"          return true;\n"},{"inicio":7061,"fonte":"        }\n"},{"inicio":7071,"fonte":"      }\n"},{"inicio":7079,"fonte":"    } catch (_) {}\n    return false;\n"},{"inicio":7116,"fonte":"  }\n"},{"inicio":7120,"fonte":"  function getActiveTab(win) {\n"},{"inicio":7151,"fonte":"    const data = tabDataMap.get(win);\n"},{"inicio":7189,"fonte":"    if (!data) return null;\n"},{"inicio":7217,"fonte":"    return data.tabs.find(t => t.id === data.activeId) || data.tabs[0] || null;\n"},{"inicio":7297,"fonte":"  }\n"},{"inicio":7301,"fonte":"  function setActiveTab(win, tabId) {\n    const data = tabDataMap.get(win);\n"},{"inicio":7377,"fonte":"    if (!data) return;\n"},{"inicio":7400,"fonte":"    const exists = data.tabs.some(t => t.id === tabId);\n"},{"inicio":7456,"fonte":"    if (!exists) return;\n"},{"inicio":7481,"fonte":"    data.activeId = tabId;\n"},{"inicio":7508,"fonte":"    saveTabs(win);\n"},{"inicio":7527,"fonte":"    renderTabCounter(win);\n"},{"inicio":7554,"fonte":"    syncGlobalHeader();\n    const frame = win.querySelector('.win-frame');\n"},{"inicio":7629,"fonte":"    const tab = getActiveTab(win);\n"},{"inicio":7664,"fonte":"    if (frame && tab) {\n"},{"inicio":7688,"fonte":"      frame.src = tab.url || 'about:blank';\n"},{"inicio":7732,"fonte":"    }\n"},{"inicio":7738,"fonte":"  }\n"},{"inicio":7742,"fonte":"  function addTab(win, url = '') {\n"},{"inicio":7777,"fonte":"    const data = tabDataMap.get(win);\n    if (!data) return;\n"},{"inicio":7838,"fonte":"    const newTab = {\n"},{"inicio":7859,"fonte":"      id: 'tab-' + Date.now(),\n"},{"inicio":7890,"fonte":"      url: url || 'https://www.infodose.com.br/splash',\n"},{"inicio":7946,"fonte":"      title: url ? url.replace(/^https?:\\/\\//, '').split('/')[0] : 'Nova Aba',\n"},{"inicio":8025,"fonte":"      fav: false\n"},{"inicio":8042,"fonte":"    };\n"},{"inicio":8049,"fonte":"    data.tabs.push(newTab);\n    data.activeId = newTab.id;\n"},{"inicio":8108,"fonte":"    saveTabs(win);\n"},{"inicio":8127,"fonte":"    renderTabCounter(win);\n"},{"inicio":8154,"fonte":"    syncGlobalHeader();\n"},{"inicio":8178,"fonte":"    const frame = win.querySelector('.win-frame');\n"},{"inicio":8229,"fonte":"    if (frame) frame.src = newTab.url;\n"},{"inicio":8268,"fonte":"    closeTabSwitcher();\n"},{"inicio":8292,"fonte":"  }\n  function removeTab(win, tabId) {\n"},{"inicio":8331,"fonte":"    const data = tabDataMap.get(win);\n"},{"inicio":8369,"fonte":"    if (!data || data.tabs.length \u003c= 1) return;\n"},{"inicio":8417,"fonte":"    const index = data.tabs.findIndex(t => t.id === tabId);\n"},{"inicio":8477,"fonte":"    if (index === -1) return;\n"},{"inicio":8507,"fonte":"    data.tabs.splice(index, 1);\n"},{"inicio":8539,"fonte":"    if (data.activeId === tabId) {\n"},{"inicio":8574,"fonte":"      data.activeId = data.tabs[Math.min(index, data.tabs.length - 1)].id;\n    }\n"},{"inicio":8655,"fonte":"    saveTabs(win);\n"},{"inicio":8674,"fonte":"    renderTabCounter(win);\n"},{"inicio":8701,"fonte":"    syncGlobalHeader();\n"},{"inicio":8725,"fonte":"    const frame = win.querySelector('.win-frame');\n"},{"inicio":8776,"fonte":"    const active = getActiveTab(win);\n"},{"inicio":8814,"fonte":"    if (frame && active) frame.src = active.url;\n"},{"inicio":8863,"fonte":"    if (document.getElementById('tabSwitcherOverlay').classList.contains('open')) {\n      renderTabSwitcher(win);\n"},{"inicio":8977,"fonte":"    }\n"},{"inicio":8983,"fonte":"  }\n"},{"inicio":8987,"fonte":"  function updateTabUrl(win, tabId, newUrl) {\n"},{"inicio":9033,"fonte":"    const data = tabDataMap.get(win);\n"},{"inicio":9071,"fonte":"    if (!data) return;\n"},{"inicio":9094,"fonte":"    const tab = data.tabs.find(t => t.id === tabId);\n"},{"inicio":9147,"fonte":"    if (!tab) return;\n    tab.url = newUrl;\n"},{"inicio":9191,"fonte":"    tab.title = newUrl.replace(/^https?:\\/\\//, '').split('/')[0] || 'Nova Aba';\n"},{"inicio":9271,"fonte":"    saveTabs(win);\n"},{"inicio":9290,"fonte":"    syncGlobalHeader();\n"},{"inicio":9314,"fonte":"    if (data.activeId === tabId) {\n"},{"inicio":9349,"fonte":"      const frame = win.querySelector('.win-frame');\n"},{"inicio":9402,"fonte":"      if (frame) frame.src = newUrl;\n"},{"inicio":9439,"fonte":"    }\n    if (document.getElementById('tabSwitcherOverlay').classList.contains('open')) {\n"},{"inicio":9529,"fonte":"      renderTabSwitcher(win);\n"},{"inicio":9559,"fonte":"    }\n"},{"inicio":9565,"fonte":"  }\n"},{"inicio":9569,"fonte":"  function toggleFav(win, tabId) {\n"},{"inicio":9604,"fonte":"    const data = tabDataMap.get(win);\n"},{"inicio":9642,"fonte":"    if (!data) return;\n"},{"inicio":9665,"fonte":"    const tab = data.tabs.find(t => t.id === tabId);\n    if (!tab) return;\n"},{"inicio":9740,"fonte":"    tab.fav = !tab.fav;\n"},{"inicio":9764,"fonte":"    saveTabs(win);\n"},{"inicio":9783,"fonte":"    if (document.getElementById('tabSwitcherOverlay').classList.contains('open')) {\n"},{"inicio":9867,"fonte":"      renderTabSwitcher(win);\n"},{"inicio":9897,"fonte":"    }\n"},{"inicio":9903,"fonte":"  }\n"},{"inicio":9907,"fonte":"  function renderTabCounter(win) {\n    const data = tabDataMap.get(win);\n"},{"inicio":9980,"fonte":"    if (!data) return;\n"},{"inicio":10003,"fonte":"    const btn = win.querySelector('.tab-counter');\n"},{"inicio":10054,"fonte":"    if (btn) btn.textContent = data.tabs.length;\n"},{"inicio":10103,"fonte":"  }\n"},{"inicio":10107,"fonte":"  let currentSwitcherWin = null;\n"},{"inicio":10140,"fonte":"  function openTabSwitcher(win) {\n"},{"inicio":10174,"fonte":"    currentSwitcherWin = win;\n    document.getElementById('tabNewComposer')?.classList.remove('open');\n"},{"inicio":10277,"fonte":"    const overlay = document.getElementById('tabSwitcherOverlay');\n"},{"inicio":10344,"fonte":"    const title = document.getElementById('tabSwitcherTitle');\n"},{"inicio":10407,"fonte":"    title.textContent = 'Abas — ' + (win.querySelector('.win-title')?.textContent || 'janela');\n"},{"inicio":10503,"fonte":"    renderTabSwitcher(win);\n"},{"inicio":10531,"fonte":"    overlay.classList.add('open');\n"},{"inicio":10566,"fonte":"    overlay.onclick = function(e) {\n"},{"inicio":10602,"fonte":"      if (e.target === overlay) closeTabSwitcher();\n    };\n"},{"inicio":10661,"fonte":"  }\n"},{"inicio":10665,"fonte":"  function closeTabSwitcher() {\n"},{"inicio":10697,"fonte":"    document.getElementById('tabSwitcherOverlay').classList.remove('open');\n"},{"inicio":10773,"fonte":"    currentSwitcherWin = null;\n"},{"inicio":10804,"fonte":"  }\n"},{"inicio":10808,"fonte":"  function renderTabSwitcher(win) {\n"},{"inicio":10844,"fonte":"    const grid = document.getElementById('tabGrid');\n    const data = tabDataMap.get(win);\n"},{"inicio":10935,"fonte":"    if (!data) {\n"},{"inicio":10952,"fonte":"      grid.innerHTML = `\u003cdiv class=\"tab-empty\">\u003cdiv class=\"tab-empty-icon\">◌\u003c/div>\u003cdiv class=\"tab-empty-title\">Nenhuma aba\u003c/div>\u003cdiv class=\"tab-empty-text\">Abra uma nova aba para começar.\u003c/div>\u003c/div>`;\n"},{"inicio":11154,"fonte":"      return;\n"},{"inicio":11168,"fonte":"    }\n"},{"inicio":11174,"fonte":"    grid.innerHTML = '';\n"},{"inicio":11199,"fonte":"    data.tabs.forEach(tab => {\n"},{"inicio":11230,"fonte":"      const card = document.createElement('div');\n      card.className = 'tab-card' + (tab.id === data.activeId ? ' active' : '');\n"},{"inicio":11361,"fonte":"      card.dataset.tabId = tab.id;\n"},{"inicio":11396,"fonte":"      card.innerHTML = `\n"},{"inicio":11421,"fonte":"        \u003cdiv class=\"tab-card-inner\">\n"},{"inicio":11458,"fonte":"          \u003cdiv class=\"tab-card-main\">\n"},{"inicio":11496,"fonte":"            \u003cdiv class=\"tab-card-head\">\n"},{"inicio":11536,"fonte":"              \u003cdiv class=\"tab-favicon\">${tab.favicon || '◉'}\u003c/div>\n"},{"inicio":11603,"fonte":"              \u003cdiv class=\"tab-card-info\">\n                \u003cdiv class=\"tab-title\">${tab.title || 'Nova Aba'}\u003c/div>\n"},{"inicio":11717,"fonte":"                \u003cdiv class=\"tab-url\">${tab.url || ''}\u003c/div>\n"},{"inicio":11777,"fonte":"              \u003c/div>\n"},{"inicio":11798,"fonte":"            \u003c/div>\n"},{"inicio":11817,"fonte":"            \u003cdiv class=\"tab-status\">${tab.id === data.activeId ? '\u003cspan class=\"tab-active-dot\">\u003c/span> Ativa' : ''}\u003c/div>\n"},{"inicio":11939,"fonte":"          \u003c/div>\n"},{"inicio":11956,"fonte":"          \u003cdiv class=\"tab-card-actions\">\n"},{"inicio":11997,"fonte":"            \u003cbutton type=\"button\" class=\"tab-action tab-fav ${tab.fav ? 'active' : ''}\" data-tabid=\"${tab.id}\" title=\"${tab.fav ? 'Remover favorito' : 'Favoritar aba'}\" aria-label=\"${tab.fav ? 'Remover favorito' : 'Favoritar aba'}\">${tab.fav ? '★' : '☆'}\u003c/button>\n            \u003cbutton type=\"button\" class=\"tab-action tab-copy\" data-tabid=\"${tab.id}\" title=\"Copiar link\" aria-label=\"Copiar link\">⧉\u003c/button>\n"},{"inicio":12402,"fonte":"            \u003cbutton type=\"button\" class=\"tab-action tab-close\" data-tabid=\"${tab.id}\" title=\"Fechar aba\" aria-label=\"Fechar aba\">×\u003c/button>\n"},{"inicio":12542,"fonte":"          \u003c/div>\n"},{"inicio":12559,"fonte":"        \u003c/div>\n"},{"inicio":12574,"fonte":"      `;\n"},{"inicio":12583,"fonte":"      card.addEventListener('click', function(e) {\n"},{"inicio":12634,"fonte":"        if (e.target.closest('.tab-close') || e.target.closest('.tab-fav') || e.target.closest('.tab-copy')) return;\n"},{"inicio":12751,"fonte":"        setActiveTab(win, tab.id);\n        closeTabSwitcher();\n"},{"inicio":12814,"fonte":"      });\n"},{"inicio":12824,"fonte":"      const closeBtn = card.querySelector('.tab-close');\n"},{"inicio":12881,"fonte":"      closeBtn.addEventListener('click', function(e) {\n"},{"inicio":12936,"fonte":"        e.preventDefault(); e.stopPropagation();\n"},{"inicio":12985,"fonte":"        removeTab(win, tab.id);\n"},{"inicio":13017,"fonte":"      });\n"},{"inicio":13027,"fonte":"      const favBtn = card.querySelector('.tab-fav');\n      favBtn.addEventListener('click', function(e) {\n"},{"inicio":13133,"fonte":"        e.preventDefault(); e.stopPropagation();\n"},{"inicio":13182,"fonte":"        toggleFav(win, tab.id);\n"},{"inicio":13214,"fonte":"      });\n"},{"inicio":13224,"fonte":"      card.querySelector('.tab-copy')?.addEventListener('click', async function(e) {\n"},{"inicio":13309,"fonte":"        e.preventDefault(); e.stopPropagation();\n"},{"inicio":13358,"fonte":"        await copyTabUrl(tab.url || '');\n"},{"inicio":13399,"fonte":"        this.textContent = '✓';\n        setTimeout(() => { if (this.isConnected) this.textContent = '⧉'; }, 900);\n"},{"inicio":13513,"fonte":"      });\n"},{"inicio":13523,"fonte":"      grid.appendChild(card);\n"},{"inicio":13553,"fonte":"    });\n"},{"inicio":13561,"fonte":"  }\n"},{"inicio":13565,"fonte":"  async function copyTabUrl(url) {\n"},{"inicio":13600,"fonte":"    if (!url) return;\n"},{"inicio":13622,"fonte":"    try {\n      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(url);\n"},{"inicio":13731,"fonte":"      else {\n"},{"inicio":13744,"fonte":"        const area = document.createElement('textarea');\n"},{"inicio":13801,"fonte":"        area.value = url; area.style.position = 'fixed'; area.style.opacity = '0';\n"},{"inicio":13884,"fonte":"        document.body.appendChild(area); area.select(); document.execCommand('copy'); area.remove();\n"},{"inicio":13985,"fonte":"      }\n"},{"inicio":13993,"fonte":"      window.dispatchEvent(new CustomEvent('dual:toast', { detail: { message: 'Link copiado' } }));\n"},{"inicio":14093,"fonte":"    } catch (_) {}\n  }\n"},{"inicio":14116,"fonte":"  function collectQuickLinks(ownerWin) {\n"},{"inicio":14157,"fonte":"    const map = new Map();\n"},{"inicio":14184,"fonte":"    document.querySelectorAll('.session-window:not(.tab-switcher-overlay)').forEach(session => {\n"},{"inicio":14281,"fonte":"      try {\n"},{"inicio":14293,"fonte":"        const raw = localStorage.getItem('dual_tabs_' + session.id);\n"},{"inicio":14362,"fonte":"        const saved = raw ? JSON.parse(raw) : null;\n"},{"inicio":14414,"fonte":"        (saved?.tabs || []).forEach(tab => {\n          if (!tab?.url) return;\n"},{"inicio":14492,"fonte":"          const key = tab.url.trim();\n"},{"inicio":14530,"fonte":"          if (!key) return;\n"},{"inicio":14558,"fonte":"          const old = map.get(key) || {};\n"},{"inicio":14600,"fonte":"          map.set(key, { url:key, title:tab.title || key.replace(/^https?:\\/\\//,'').split('/')[0], fav:!!(old.fav || tab.fav), current:session === ownerWin && saved.activeId === tab.id });\n"},{"inicio":14789,"fonte":"        });\n"},{"inicio":14801,"fonte":"      } catch (_) {}\n"},{"inicio":14822,"fonte":"    });\n    return [...map.values()].sort((a,b) => Number(b.fav)-Number(a.fav) || Number(b.current)-Number(a.current));\n"},{"inicio":14942,"fonte":"  }\n"},{"inicio":14946,"fonte":"  function renderQuickLinks(win) {\n"},{"inicio":14981,"fonte":"    const host = document.getElementById('tabQuickLinks');\n"},{"inicio":15040,"fonte":"    if (!host) return;\n"},{"inicio":15063,"fonte":"    const links = collectQuickLinks(win);\n"},{"inicio":15105,"fonte":"    host.innerHTML = '';\n"},{"inicio":15130,"fonte":"    if (!links.length) {\n      host.innerHTML = '\u003cdiv class=\"tab-quick-empty\">Ainda não há links salvos em outras abas. Você pode colar um endereço acima.\u003c/div>';\n"},{"inicio":15293,"fonte":"      return;\n"},{"inicio":15307,"fonte":"    }\n"},{"inicio":15313,"fonte":"    links.slice(0,18).forEach(item => {\n"},{"inicio":15353,"fonte":"      const b = document.createElement('button');\n"},{"inicio":15403,"fonte":"      b.type = 'button'; b.className = 'tab-quick-link' + (item.fav ? ' is-fav' : '');\n"},{"inicio":15490,"fonte":"      b.textContent = (item.fav ? '★ ' : '') + item.title;\n"},{"inicio":15549,"fonte":"      b.title = item.url;\n      b.addEventListener('click', () => {\n"},{"inicio":15617,"fonte":"        const input = document.getElementById('tabNewUrl');\n"},{"inicio":15677,"fonte":"        if (input) input.value = item.url;\n"},{"inicio":15720,"fonte":"        host.querySelectorAll('.tab-quick-link').forEach(x => x.classList.remove('selected'));\n"},{"inicio":15815,"fonte":"        b.classList.add('selected');\n"},{"inicio":15852,"fonte":"      });\n"},{"inicio":15862,"fonte":"      host.appendChild(b);\n"},{"inicio":15889,"fonte":"    });\n  }\n"},{"inicio":15901,"fonte":"  function openNewTabComposer() {\n"},{"inicio":15935,"fonte":"    if (!currentSwitcherWin) return;\n"},{"inicio":15972,"fonte":"    const composer = document.getElementById('tabNewComposer');\n"},{"inicio":16036,"fonte":"    const input = document.getElementById('tabNewUrl');\n"},{"inicio":16092,"fonte":"    const active = getActiveTab(currentSwitcherWin);\n"},{"inicio":16145,"fonte":"    if (input) input.value = active?.url || 'https://www.infodose.com.br/splash';\n"},{"inicio":16227,"fonte":"    composer?.classList.add('open');\n    renderQuickLinks(currentSwitcherWin);\n"},{"inicio":16306,"fonte":"    setTimeout(() => input?.focus(), 80);\n"},{"inicio":16348,"fonte":"  }\n"},{"inicio":16352,"fonte":"  function createTabFromComposer() {\n"},{"inicio":16389,"fonte":"    if (!currentSwitcherWin) return;\n"},{"inicio":16426,"fonte":"    const input = document.getElementById('tabNewUrl');\n"},{"inicio":16482,"fonte":"    let url = (input?.value || '').trim();\n"},{"inicio":16525,"fonte":"    if (!url) return;\n    if (!/^(https?:|about:|blob:)/i.test(url)) url = 'https://' + url;\n"},{"inicio":16618,"fonte":"    addTab(currentSwitcherWin, url);\n"},{"inicio":16655,"fonte":"  }\n"},{"inicio":16659,"fonte":"\n"},{"inicio":16660,"fonte":"  function syncShell() {\n"},{"inicio":16685,"fonte":"    const maximized = !!document.querySelector('.session-window.maximized:not(.minimized)');\n"},{"inicio":16778,"fonte":"    document.body.classList.toggle('has-maximized', maximized);\n"},{"inicio":16842,"fonte":"    document.body.classList.toggle('ui-immersive', maximized);\n  }\n"},{"inicio":16909,"fonte":"  function suspendSession(id) {\n"},{"inicio":16941,"fonte":"    const win = getWin(id);\n"},{"inicio":16969,"fonte":"    if (!win) return;\n"},{"inicio":16991,"fonte":"    const frame = win.querySelector('.win-frame');\n"},{"inicio":17042,"fonte":"    if (!frame) {\n"},{"inicio":17060,"fonte":"      setSessionState(id, SessionState.SUSPENDED);\n"},{"inicio":17111,"fonte":"      return;\n    }\n"},{"inicio":17131,"fonte":"    let snapshot = null;\n"},{"inicio":17156,"fonte":"    try {\n"},{"inicio":17166,"fonte":"      const doc = frame.contentDocument;\n"},{"inicio":17207,"fonte":"      if (doc) snapshot = doc.documentElement.outerHTML;\n"},{"inicio":17264,"fonte":"    } catch (_) {}\n"},{"inicio":17283,"fonte":"    sessionStore.set(id, { url: frame.src, snapshot });\n"},{"inicio":17339,"fonte":"    frame.remove();\n    win.dataset.suspended = 'true';\n"},{"inicio":17395,"fonte":"    win.classList.add('suspended');\n"},{"inicio":17431,"fonte":"    setSessionState(id, SessionState.SUSPENDED);\n"},{"inicio":17480,"fonte":"    if (!suspendedQueue.includes(id)) suspendedQueue.push(id);\n"},{"inicio":17543,"fonte":"    while (suspendedQueue.length > MAX_SUSPENDED) {\n"},{"inicio":17595,"fonte":"      const oldest = suspendedQueue.shift();\n"},{"inicio":17640,"fonte":"      destroySession(oldest);\n"},{"inicio":17670,"fonte":"    }\n  }\n"},{"inicio":17680,"fonte":"  function restoreSession(id) {\n"},{"inicio":17712,"fonte":"    const win = getWin(id);\n"},{"inicio":17740,"fonte":"    if (!win) return;\n"},{"inicio":17762,"fonte":"    const data = sessionStore.get(id);\n"},{"inicio":17801,"fonte":"    if (!data) {\n"},{"inicio":17818,"fonte":"      setSessionState(id, SessionState.ACTIVE);\n"},{"inicio":17866,"fonte":"      return;\n    }\n"},{"inicio":17886,"fonte":"    enforceActiveBudget(id);\n"},{"inicio":17915,"fonte":"    setSessionState(id, SessionState.LOADING);\n"},{"inicio":17962,"fonte":"    const frame = document.createElement('iframe');\n"},{"inicio":18014,"fonte":"    frame.className = 'win-frame';\n"},{"inicio":18049,"fonte":"    frame.dataset.runtime = 'nav';\n"},{"inicio":18084,"fonte":"    if (data.snapshot) {\n"},{"inicio":18109,"fonte":"      frame.srcdoc = data.snapshot;\n    } else {\n"},{"inicio":18158,"fonte":"      frame.src = data.url || 'https://www.infodose.com.br/splash';\n"},{"inicio":18226,"fonte":"    }\n"},{"inicio":18232,"fonte":"    frame.addEventListener('load', () => setSessionState(id, SessionState.ACTIVE), { once: true });\n"},{"inicio":18332,"fonte":"    win.appendChild(frame);\n"},{"inicio":18360,"fonte":"    win.dataset.suspended = 'false';\n"},{"inicio":18397,"fonte":"    win.classList.remove('suspended');\n"},{"inicio":18436,"fonte":"    sessionStore.delete(id);\n    const index = suspendedQueue.indexOf(id);\n"},{"inicio":18511,"fonte":"    if (index !== -1) suspendedQueue.splice(index, 1);\n"},{"inicio":18566,"fonte":"  }\n"},{"inicio":18570,"fonte":"  function toggleCollapse(id) {\n"},{"inicio":18602,"fonte":"    const win = getWin(id); if (!win) return;\n"},{"inicio":18648,"fonte":"    if (isMaximized(win)) { win.classList.remove('maximized'); win.style.zIndex = ''; syncShell(); }\n"},{"inicio":18749,"fonte":"    win.classList.toggle('collapsed'); win.classList.remove('peeked');\n"},{"inicio":18820,"fonte":"    if (win.classList.contains('collapsed') && win.dataset.suspended === 'true') restoreSession(id);\n    bringToFront(win); syncShell();\n"},{"inicio":18957,"fonte":"  }\n"},{"inicio":18961,"fonte":"  function togglePeek(id) {\n"},{"inicio":18989,"fonte":"    const win = getWin(id); if (!win) return;\n"},{"inicio":19035,"fonte":"    if (isMaximized(win)) { win.classList.remove('maximized'); win.style.zIndex = ''; syncShell(); }\n"},{"inicio":19136,"fonte":"    win.classList.toggle('peeked');\n"},{"inicio":19172,"fonte":"    if (win.classList.contains('peeked')) {\n"},{"inicio":19216,"fonte":"      win.classList.remove('collapsed');\n      if (win.dataset.suspended === 'true') restoreSession(id);\n"},{"inicio":19321,"fonte":"    }\n"},{"inicio":19327,"fonte":"    bringToFront(win); syncShell();\n"},{"inicio":19363,"fonte":"  }\n"},{"inicio":19367,"fonte":"  function maximizeWindow(id) {\n"},{"inicio":19399,"fonte":"    const win = getWin(id); if (!win) return;\n"},{"inicio":19445,"fonte":"    if (isMaximized(win)) {\n"},{"inicio":19473,"fonte":"      win.classList.remove('maximized'); win.style.zIndex = '';\n      if (win.dataset.suspended === 'true') restoreSession(id);\n"},{"inicio":19601,"fonte":"      bringToFront(win); syncShell(); return;\n"},{"inicio":19647,"fonte":"    }\n"},{"inicio":19653,"fonte":"    win.classList.remove('collapsed','peeked','minimized','header-hidden','resizing');\n"},{"inicio":19740,"fonte":"    ['top','left','right','bottom','width','height','maxWidth','maxHeight'].forEach(p => win.style[p] = '');\n"},{"inicio":19849,"fonte":"    if (win.dataset.suspended === 'true') restoreSession(id);\n"},{"inicio":19911,"fonte":"    win.classList.add('maximized'); win.style.zIndex = '94000';\n"},{"inicio":19975,"fonte":"    bringToFront(win); syncShell();\n  }\n"},{"inicio":20015,"fonte":"  function minimizeWindow(id) {\n"},{"inicio":20047,"fonte":"    const win = getWin(id); if (!win) return;\n"},{"inicio":20093,"fonte":"    timers.delete(id);\n"},{"inicio":20116,"fonte":"    win.classList.remove('maximized','collapsed','peeked','header-hidden','resizing');\n"},{"inicio":20203,"fonte":"    syncShell();\n"},{"inicio":20220,"fonte":"    suspendSession(id);\n"},{"inicio":20244,"fonte":"    win.classList.add('minimized');\n    document.getElementById('dock-' + id)?.remove();\n"},{"inicio":20333,"fonte":"    const bubble = document.createElement('button');\n"},{"inicio":20386,"fonte":"    bubble.type = 'button'; bubble.className = 'dock-bubble'; bubble.id = 'dock-' + id;\n"},{"inicio":20474,"fonte":"    bubble.title = 'Restaurar janela'; bubble.setAttribute('aria-label', 'Restaurar janela');\n"},{"inicio":20568,"fonte":"    bubble.textContent = '۞';\n"},{"inicio":20598,"fonte":"    bubble.addEventListener('click', function(e) {\n"},{"inicio":20649,"fonte":"      e.preventDefault(); e.stopPropagation();\n"},{"inicio":20696,"fonte":"      win.classList.remove('minimized');\n      if (win.dataset.suspended === 'true') restoreSession(id);\n"},{"inicio":20801,"fonte":"      bringToFront(win);\n"},{"inicio":20826,"fonte":"      requestAnimationFrame(() => { bringToFront(win); syncShell(); });\n"},{"inicio":20898,"fonte":"      bubble.remove();\n"},{"inicio":20921,"fonte":"    });\n"},{"inicio":20929,"fonte":"    dock?.appendChild(bubble);\n"},{"inicio":20960,"fonte":"    syncShell();\n"},{"inicio":20977,"fonte":"  }\n  function closeWindow(id) { destroySession(id); }\n"},{"inicio":21032,"fonte":"  function destroySession(id) {\n"},{"inicio":21064,"fonte":"    const win = getWin(id);\n"},{"inicio":21092,"fonte":"    setSessionState(id, SessionState.CLOSED);\n"},{"inicio":21138,"fonte":"    document.getElementById('dock-' + id)?.remove();\n"},{"inicio":21191,"fonte":"    win?.remove();\n"},{"inicio":21210,"fonte":"    sessionStore.delete(id);\n"},{"inicio":21239,"fonte":"    const index = suspendedQueue.indexOf(id);\n    if (index !== -1) suspendedQueue.splice(index, 1);\n"},{"inicio":21340,"fonte":"    tabDataMap.delete(win);\n"},{"inicio":21368,"fonte":"    syncShell();\n"},{"inicio":21385,"fonte":"    if (activeWindow === win) setActiveWindow(null);\n"},{"inicio":21438,"fonte":"  }\n"},{"inicio":21442,"fonte":"  function handleHeaderClick(e, id) {\n"},{"inicio":21480,"fonte":"    if (e.target.closest('.win-controls') || e.target.closest('button') || e.target.closest('input') || e.target.closest('.win-navrow')) return;\n"},{"inicio":21625,"fonte":"    const win = getWin(id); if (!win) return;\n    bringToFront(win);\n"},{"inicio":21694,"fonte":"    const old = timers.get(id);\n"},{"inicio":21726,"fonte":"    if (old) { clearTimeout(old); timers.delete(id); maximizeWindow(id); return; }\n"},{"inicio":21809,"fonte":"    const timer = setTimeout(() => { timers.delete(id); togglePeek(id); }, 250);\n"},{"inicio":21890,"fonte":"    timers.set(id, timer);\n"},{"inicio":21917,"fonte":"  }\n"},{"inicio":21921,"fonte":"  function makeResizeHandles(win) {\n"},{"inicio":21957,"fonte":"    if (win.dataset.resizeReady === '1') return;\n    win.dataset.resizeReady = '1';\n"},{"inicio":22041,"fonte":"    const hy = document.createElement('div'); hy.className = 'resize-handle resize-y';\n"},{"inicio":22128,"fonte":"    const hx = document.createElement('div'); hx.className = 'resize-handle resize-x';\n"},{"inicio":22215,"fonte":"    const hc = document.createElement('div'); hc.className = 'resize-handle resize-corner';\n"},{"inicio":22307,"fonte":"    win.append(hy, hx, hc);\n"},{"inicio":22335,"fonte":"    bindResizeY(win, hy);\n"},{"inicio":22361,"fonte":"    bindResizeX(win, hx);\n"},{"inicio":22387,"fonte":"    bindResizeCorner(win, hc);\n  }\n"},{"inicio":22422,"fonte":"  function freeFromMaximize(win, rect) {\n"},{"inicio":22463,"fonte":"    if (isMaximized(win)) {\n"},{"inicio":22491,"fonte":"      win.classList.remove('maximized');\n"},{"inicio":22532,"fonte":"      win.style.position = 'fixed';\n"},{"inicio":22568,"fonte":"      win.style.left = Math.max(0, rect.left) + 'px';\n"},{"inicio":22622,"fonte":"      win.style.top = Math.max(0, rect.top) + 'px';\n"},{"inicio":22674,"fonte":"      win.style.right = 'auto';\n      win.style.bottom = 'auto';\n"},{"inicio":22739,"fonte":"      win.style.width = Math.min(rect.width, window.innerWidth) + 'px';\n"},{"inicio":22811,"fonte":"      win.style.height = Math.min(rect.height, window.innerHeight) + 'px';\n"},{"inicio":22886,"fonte":"      win.style.maxWidth = 'none'; win.style.maxHeight = 'none';\n"},{"inicio":22951,"fonte":"      if (win.dataset.suspended === 'true') restoreSession(win.id);\n"},{"inicio":23019,"fonte":"    }\n"},{"inicio":23025,"fonte":"    win.classList.remove('collapsed','peeked');\n"},{"inicio":23073,"fonte":"    win.classList.add('resizing');\n    syncShell();\n"},{"inicio":23125,"fonte":"  }\n"},{"inicio":23129,"fonte":"  function finishResize(win) { win.classList.remove('resizing'); syncShell(); }\n"},{"inicio":23209,"fonte":"  function bindResizeY(win, handle) {\n"},{"inicio":23247,"fonte":"    let active = false, pointerId = null, startY = 0, startH = 0;\n"},{"inicio":23313,"fonte":"    handle.addEventListener('pointerdown', function(e) {\n"},{"inicio":23370,"fonte":"      if (e.button != null && e.button !== 0) return;\n"},{"inicio":23424,"fonte":"      const rect = win.getBoundingClientRect();\n      active = true; pointerId = e.pointerId;\n"},{"inicio":23518,"fonte":"      startY = e.clientY; startH = rect.height;\n"},{"inicio":23566,"fonte":"      freeFromMaximize(win, rect);\n"},{"inicio":23601,"fonte":"      handle.setPointerCapture?.(pointerId);\n"},{"inicio":23646,"fonte":"      e.preventDefault();\n"},{"inicio":23672,"fonte":"      const move = ev => {\n"},{"inicio":23699,"fonte":"        if (!active || ev.pointerId !== pointerId) return;\n"},{"inicio":23758,"fonte":"        ev.preventDefault();\n        const next = Math.max(44, Math.min(window.innerHeight, startH + (ev.clientY - startY)));\n"},{"inicio":23884,"fonte":"        win.style.height = next + 'px';\n"},{"inicio":23924,"fonte":"      };\n"},{"inicio":23933,"fonte":"      const up = ev => {\n"},{"inicio":23958,"fonte":"        if (ev && ev.pointerId !== pointerId) return;\n"},{"inicio":24012,"fonte":"        active = false;\n"},{"inicio":24036,"fonte":"        window.removeEventListener('pointermove', move);\n"},{"inicio":24093,"fonte":"        window.removeEventListener('pointerup', up);\n        window.removeEventListener('pointercancel', up);\n"},{"inicio":24203,"fonte":"        finishResize(win);\n"},{"inicio":24230,"fonte":"      };\n"},{"inicio":24239,"fonte":"      window.addEventListener('pointermove', move, { passive: false });\n"},{"inicio":24311,"fonte":"      window.addEventListener('pointerup', up);\n"},{"inicio":24359,"fonte":"      window.addEventListener('pointercancel', up);\n"},{"inicio":24411,"fonte":"    }, { passive: false });\n"},{"inicio":24439,"fonte":"  }\n  function bindResizeX(win, handle) {\n"},{"inicio":24481,"fonte":"    let active = false, pointerId = null, startX = 0, startW = 0;\n"},{"inicio":24547,"fonte":"    handle.addEventListener('pointerdown', function(e) {\n"},{"inicio":24604,"fonte":"      if (e.button != null && e.button !== 0) return;\n"},{"inicio":24658,"fonte":"      const rect = win.getBoundingClientRect();\n"},{"inicio":24706,"fonte":"      active = true; pointerId = e.pointerId;\n"},{"inicio":24752,"fonte":"      startX = e.clientX; startW = rect.width;\n"},{"inicio":24799,"fonte":"      freeFromMaximize(win, rect);\n      handle.setPointerCapture?.(pointerId);\n"},{"inicio":24879,"fonte":"      e.preventDefault();\n"},{"inicio":24905,"fonte":"      const move = ev => {\n"},{"inicio":24932,"fonte":"        if (!active || ev.pointerId !== pointerId) return;\n"},{"inicio":24991,"fonte":"        ev.preventDefault();\n"},{"inicio":25020,"fonte":"        const next = Math.max(280, Math.min(window.innerWidth, startW + (ev.clientX - startX)));\n"},{"inicio":25117,"fonte":"        win.style.width = next + 'px';\n"},{"inicio":25156,"fonte":"      };\n      const up = ev => {\n"},{"inicio":25190,"fonte":"        if (ev && ev.pointerId !== pointerId) return;\n"},{"inicio":25244,"fonte":"        active = false;\n"},{"inicio":25268,"fonte":"        window.removeEventListener('pointermove', move);\n"},{"inicio":25325,"fonte":"        window.removeEventListener('pointerup', up);\n"},{"inicio":25378,"fonte":"        window.removeEventListener('pointercancel', up);\n"},{"inicio":25435,"fonte":"        finishResize(win);\n"},{"inicio":25462,"fonte":"      };\n"},{"inicio":25471,"fonte":"      window.addEventListener('pointermove', move, { passive: false });\n"},{"inicio":25543,"fonte":"      window.addEventListener('pointerup', up);\n"},{"inicio":25591,"fonte":"      window.addEventListener('pointercancel', up);\n"},{"inicio":25643,"fonte":"    }, { passive: false });\n"},{"inicio":25671,"fonte":"  }\n"},{"inicio":25675,"fonte":"  function bindResizeCorner(win, handle) {\n"},{"inicio":25718,"fonte":"    let active = false, pointerId = null, startX = 0, startY = 0, startW = 0, startH = 0;\n"},{"inicio":25808,"fonte":"    handle.addEventListener('pointerdown', function(e) {\n"},{"inicio":25865,"fonte":"      if (e.button != null && e.button !== 0) return;\n"},{"inicio":25919,"fonte":"      const rect = win.getBoundingClientRect();\n"},{"inicio":25967,"fonte":"      active = true; pointerId = e.pointerId;\n"},{"inicio":26013,"fonte":"      startX = e.clientX; startY = e.clientY;\n"},{"inicio":26059,"fonte":"      startW = rect.width; startH = rect.height;\n"},{"inicio":26108,"fonte":"      freeFromMaximize(win, rect);\n"},{"inicio":26143,"fonte":"      handle.setPointerCapture?.(pointerId);\n"},{"inicio":26188,"fonte":"      e.preventDefault();\n"},{"inicio":26214,"fonte":"      const move = ev => {\n"},{"inicio":26241,"fonte":"        if (!active || ev.pointerId !== pointerId) return;\n"},{"inicio":26300,"fonte":"        ev.preventDefault();\n"},{"inicio":26329,"fonte":"        const width = Math.max(280, Math.min(window.innerWidth, startW + (ev.clientX - startX)));\n"},{"inicio":26427,"fonte":"        const height = Math.max(44, Math.min(window.innerHeight, startH + (ev.clientY - startY)));\n"},{"inicio":26526,"fonte":"        win.style.width = width + 'px'; win.style.height = height + 'px';\n"},{"inicio":26600,"fonte":"      };\n"},{"inicio":26609,"fonte":"      const up = ev => {\n"},{"inicio":26634,"fonte":"        if (ev && ev.pointerId !== pointerId) return;\n"},{"inicio":26688,"fonte":"        active = false;\n"},{"inicio":26712,"fonte":"        window.removeEventListener('pointermove', move);\n"},{"inicio":26769,"fonte":"        window.removeEventListener('pointerup', up);\n"},{"inicio":26822,"fonte":"        window.removeEventListener('pointercancel', up);\n"},{"inicio":26879,"fonte":"        finishResize(win);\n"},{"inicio":26906,"fonte":"      };\n"},{"inicio":26915,"fonte":"      window.addEventListener('pointermove', move, { passive: false });\n"},{"inicio":26987,"fonte":"      window.addEventListener('pointerup', up);\n"},{"inicio":27035,"fonte":"      window.addEventListener('pointercancel', up);\n"},{"inicio":27087,"fonte":"    }, { passive: false });\n"},{"inicio":27115,"fonte":"  }\n"},{"inicio":27119,"fonte":"  function wireSession(win) {\n"},{"inicio":27149,"fonte":"    if (!win || win.dataset.wired === '1') return;\n"},{"inicio":27200,"fonte":"    win.dataset.wired = '1';\n"},{"inicio":27229,"fonte":"    win.addEventListener('pointerdown', () => touchSession(win.id), { passive: true });\n"},{"inicio":27317,"fonte":"    if (!loadTabs(win)) {\n"},{"inicio":27343,"fonte":"      const frame = win.querySelector('.win-frame');\n"},{"inicio":27396,"fonte":"      const src = frame ? frame.src : 'https://www.infodose.com.br/splash';\n"},{"inicio":27472,"fonte":"      const tabs = [{ id: 'tab-' + Date.now(), url: src, title: src.replace(/^https?:\\/\\//, '').split('/')[0] || 'Nova Aba', fav: false }];\n"},{"inicio":27612,"fonte":"      tabDataMap.set(win, { tabs, activeId: tabs[0].id });\n"},{"inicio":27671,"fonte":"      saveTabs(win);\n"},{"inicio":27692,"fonte":"    }\n"},{"inicio":27698,"fonte":"    renderTabCounter(win);\n"},{"inicio":27725,"fonte":"    makeResizeHandles(win);\n"},{"inicio":27753,"fonte":"    const header = $('.win-hdr', win);\n"},{"inicio":27792,"fonte":"    header?.addEventListener('click', e => handleHeaderClick(e, win.id));\n"},{"inicio":27866,"fonte":"    const controls = $('.win-controls', win);\n"},{"inicio":27912,"fonte":"    controls?.addEventListener('click', function(e) {\n"},{"inicio":27966,"fonte":"      e.preventDefault(); e.stopPropagation();\n"},{"inicio":28013,"fonte":"      const btn = e.target.closest('button');\n"},{"inicio":28059,"fonte":"      if (!btn) return;\n"},{"inicio":28083,"fonte":"      const action = btn.dataset.action;\n"},{"inicio":28124,"fonte":"      if (action === 'collapse') toggleCollapse(win.id);\n"},{"inicio":28181,"fonte":"      else if (action === 'maximize') maximizeWindow(win.id);\n"},{"inicio":28243,"fonte":"      else if (action === 'minimize') minimizeWindow(win.id);\n"},{"inicio":28305,"fonte":"      else if (action === 'close') closeWindow(win.id);\n"},{"inicio":28361,"fonte":"      else if (action === 'tab-switcher') openTabSwitcher(win);\n"},{"inicio":28425,"fonte":"    });\n"},{"inicio":28433,"fonte":"    const input = $('.win-urlbar', win);\n"},{"inicio":28474,"fonte":"    const go = $('.win-go-btn', win);\n"},{"inicio":28512,"fonte":"    go?.addEventListener('click', function(e) {\n"},{"inicio":28560,"fonte":"      e.preventDefault(); e.stopPropagation();\n"},{"inicio":28607,"fonte":"      if (!input) return;\n"},{"inicio":28633,"fonte":"      let url = input.value.trim();\n"},{"inicio":28669,"fonte":"      if (!url) return;\n"},{"inicio":28693,"fonte":"      if (!/^https?:\\/\\//i.test(url)) url = 'https://' + url;\n"},{"inicio":28755,"fonte":"      const activeTab = getActiveTab(win);\n"},{"inicio":28798,"fonte":"      if (activeTab) updateTabUrl(win, activeTab.id, url);\n"},{"inicio":28857,"fonte":"      input.value = url;\n"},{"inicio":28882,"fonte":"    });\n"},{"inicio":28890,"fonte":"    input?.addEventListener('keydown', function(e) {\n"},{"inicio":28943,"fonte":"      if (e.key === 'Enter') { e.stopPropagation(); go?.click(); }\n"},{"inicio":29010,"fonte":"    });\n"},{"inicio":29018,"fonte":"    const frame = win.querySelector('.win-frame');\n"},{"inicio":29069,"fonte":"    frame?.addEventListener('load', function() {\n"},{"inicio":29118,"fonte":"      try {\n"},{"inicio":29130,"fonte":"        const doc = this.contentDocument;\n"},{"inicio":29172,"fonte":"        if (doc && doc.title) {\n"},{"inicio":29204,"fonte":"          const data = tabDataMap.get(win);\n"},{"inicio":29248,"fonte":"          const active = getActiveTab(win);\n"},{"inicio":29292,"fonte":"          if (active) { active.title = doc.title; saveTabs(win); }\n"},{"inicio":29359,"fonte":"        }\n"},{"inicio":29369,"fonte":"      } catch (_) {}\n"},{"inicio":29390,"fonte":"      if (this.src) {\n"},{"inicio":29412,"fonte":"        const data = tabDataMap.get(win);\n"},{"inicio":29454,"fonte":"        const active = getActiveTab(win);\n"},{"inicio":29496,"fonte":"        if (active && active.url !== this.src) { active.url = this.src; saveTabs(win); }\n"},{"inicio":29585,"fonte":"        const localInput = win.querySelector('.win-urlbar');\n"},{"inicio":29646,"fonte":"        if (localInput) localInput.value = this.src;\n"},{"inicio":29699,"fonte":"        syncGlobalHeader();\n"},{"inicio":29727,"fonte":"      }\n"},{"inicio":29735,"fonte":"    });\n"},{"inicio":29743,"fonte":"    frame?.addEventListener('click', function() {\n"},{"inicio":29793,"fonte":"      if (!win.classList.contains('maximized')) bringToFront(win);\n"},{"inicio":29860,"fonte":"    });\n"},{"inicio":29868,"fonte":"    const active = getActiveTab(win);\n"},{"inicio":29906,"fonte":"    if (frame && active && frame.src !== active.url) frame.src = active.url;\n"},{"inicio":29983,"fonte":"    if (frame && active) {\n"},{"inicio":30010,"fonte":"      const localInput = win.querySelector('.win-urlbar');\n"},{"inicio":30069,"fonte":"      if (localInput) localInput.value = active.url;\n"},{"inicio":30122,"fonte":"    }\n"},{"inicio":30128,"fonte":"    if (!activeWindow) setActiveWindow(win);\n"},{"inicio":30173,"fonte":"    const hdr = win.querySelector('.win-hdr');\n"},{"inicio":30220,"fonte":"    if (hdr) {\n"},{"inicio":30235,"fonte":"      const badge = document.createElement('span');\n"},{"inicio":30287,"fonte":"      badge.className = 'state-badge';\n"},{"inicio":30326,"fonte":"      badge.textContent = '●';\n"},{"inicio":30357,"fonte":"      hdr.appendChild(badge);\n"},{"inicio":30387,"fonte":"      const observer = new MutationObserver(() => {\n"},{"inicio":30439,"fonte":"        const state = win.dataset.state || 'created';\n"},{"inicio":30493,"fonte":"        const colors = {\n"},{"inicio":30518,"fonte":"          active: '#39ffb6',\n"},{"inicio":30547,"fonte":"          loading: '#00e5ff',\n"},{"inicio":30577,"fonte":"          idle: '#ffd700',\n"},{"inicio":30604,"fonte":"          suspended: '#ff6b6b',\n"},{"inicio":30636,"fonte":"          created: '#aaa',\n"},{"inicio":30663,"fonte":"          closed: '#555'\n"},{"inicio":30688,"fonte":"        };\n"},{"inicio":30699,"fonte":"        const labels = {\n"},{"inicio":30724,"fonte":"          active: 'ATIVO',\n"},{"inicio":30751,"fonte":"          loading: 'CARREGANDO',\n"},{"inicio":30784,"fonte":"          idle: 'OCIOSO',\n"},{"inicio":30810,"fonte":"          suspended: 'SUSPENSO',\n"},{"inicio":30843,"fonte":"          created: 'CRIADO',\n"},{"inicio":30872,"fonte":"          closed: 'FECHADO'\n"},{"inicio":30900,"fonte":"        };\n"},{"inicio":30911,"fonte":"        badge.textContent = `●`;\n"},{"inicio":30944,"fonte":"        badge.style.color = colors[state] || '#aaa';\n"},{"inicio":30997,"fonte":"        badge.style.background = colors[state] + '33';\n"},{"inicio":31052,"fonte":"      });\n"},{"inicio":31062,"fonte":"      observer.observe(win, { attributes: true, attributeFilter: ['data-state'] });\n"},{"inicio":31146,"fonte":"      observer.takeRecords();\n"},{"inicio":31176,"fonte":"    }\n"},{"inicio":31182,"fonte":"  }\n"},{"inicio":31186,"fonte":"  function createSessionWindow({ title = '//', src = 'https://www.infodose.com.br' } = {}) {\n"},{"inicio":31279,"fonte":"    const id = 'session-' + Date.now() + '-' + counter++;\n"},{"inicio":31337,"fonte":"    const win = document.createElement('section');\n"},{"inicio":31388,"fonte":"    win.className = 'session-window peeked';\n"},{"inicio":31433,"fonte":"    win.id = id;\n"},{"inicio":31450,"fonte":"    win.innerHTML = `\n"},{"inicio":31472,"fonte":"      \u003cdiv class=\"win-hdr\">\n"},{"inicio":31500,"fonte":"        \u003cdiv class=\"win-controls\">\n"},{"inicio":31535,"fonte":"          \u003cbutton type=\"button\" data-action=\"collapse\" title=\"Colapsar\" aria-label=\"Colapsar\">−\u003c/button>\n"},{"inicio":31640,"fonte":"          \u003cbutton type=\"button\" data-action=\"tab-switcher\" class=\"tab-counter\">1\u003c/button>\n"},{"inicio":31730,"fonte":"          \u003cbutton type=\"button\" data-action=\"maximize\" title=\"Maximizar\" aria-label=\"Maximizar\">⛶\u003c/button>\n"},{"inicio":31837,"fonte":"          \u003cbutton type=\"button\" data-action=\"minimize\" title=\"Minimizar\" aria-label=\"Minimizar\">۞\u003c/button>\n"},{"inicio":31944,"fonte":"          \u003cbutton type=\"button\" data-action=\"close\" title=\"Fechar\" aria-label=\"Fechar\">×\u003c/button>\n"},{"inicio":32042,"fonte":"        \u003c/div>\n"},{"inicio":32057,"fonte":"        \u003cdiv class=\"win-navrow\" style=\"flex:2;min-width:0;pointer-events:auto;\">\n"},{"inicio":32138,"fonte":"          \u003cinput class=\"win-urlbar\" type=\"text\" value=\"${src}\" placeholder=\"Digite uma URL...\" spellcheck=\"false\" autocomplete=\"off\">\n"},{"inicio":32272,"fonte":"          \u003cbutton class=\"win-go-btn\" type=\"button\">Go\u003c/button>\n"},{"inicio":32335,"fonte":"        \u003c/div>\n"},{"inicio":32350,"fonte":"      \u003c/div>\n"},{"inicio":32363,"fonte":"      \u003ciframe class=\"win-frame\" data-runtime=\"nav\" src=\"${src}\">\u003c/iframe>\n"},{"inicio":32437,"fonte":"    `;\n"},{"inicio":32444,"fonte":"    stackWrap.appendChild(win);\n"},{"inicio":32476,"fonte":"    setSessionState(id, SessionState.CREATED);\n"},{"inicio":32523,"fonte":"    enforceActiveBudget(id);\n"},{"inicio":32552,"fonte":"    setSessionState(id, SessionState.LOADING);\n"},{"inicio":32599,"fonte":"    const newFrame = win.querySelector('.win-frame');\n"},{"inicio":32653,"fonte":"    newFrame?.addEventListener('load', () => setSessionState(id, SessionState.ACTIVE), { once: true });\n"},{"inicio":32757,"fonte":"    wireSession(win);\n"},{"inicio":32779,"fonte":"    bringToFront(win);\n"},{"inicio":32802,"fonte":"    return id;\n"},{"inicio":32817,"fonte":"  }\n"},{"inicio":32821,"fonte":"  function applyTheme(theme) {\n"},{"inicio":32852,"fonte":"    const next = theme === 'light' ? 'light' : 'dark';\n"},{"inicio":32907,"fonte":"    ROOT.dataset.theme = next;\n"},{"inicio":32938,"fonte":"    try { localStorage.setItem(THEME_KEY, next); } catch (_) {}\n"},{"inicio":33002,"fonte":"    $$('.theme-dot').forEach(btn => {\n"},{"inicio":33040,"fonte":"      if (btn.textContent.includes('☀') || btn.textContent.includes('🌙')) {\n"},{"inicio":33117,"fonte":"        btn.textContent = next === 'light' ? '☀️' : '🌙';\n"},{"inicio":33175,"fonte":"      }\n"},{"inicio":33183,"fonte":"    });\n"},{"inicio":33191,"fonte":"    window.dispatchEvent(new CustomEvent('dual:theme-change', { detail: { theme: next } }));\n"},{"inicio":33284,"fonte":"  }\n"},{"inicio":33288,"fonte":"  function getInitialTheme() {\n"},{"inicio":33319,"fonte":"    try { const saved = localStorage.getItem(THEME_KEY); if (saved === 'light' || saved === 'dark') return saved; } catch (_) {}\n"},{"inicio":33448,"fonte":"    return 'dark';\n"},{"inicio":33467,"fonte":"  }\n"},{"inicio":33471,"fonte":"  window.DualTheme = {\n"},{"inicio":33494,"fonte":"    set: applyTheme,\n"},{"inicio":33515,"fonte":"    toggle() { applyTheme(ROOT.dataset.theme === 'light' ? 'dark' : 'light'); },\n"},{"inicio":33596,"fonte":"    get() { return ROOT.dataset.theme || 'dark'; }\n"},{"inicio":33647,"fonte":"  };\n"},{"inicio":33652,"fonte":"  // Botões internos continuam com o tema Dual legado\n"},{"inicio":33706,"fonte":"  $$('.theme-dot:not(#theme-dot-canon)').forEach(btn => {\n"},{"inicio":33764,"fonte":"    btn.addEventListener('click', e => {\n"},{"inicio":33805,"fonte":"      e.preventDefault();\n"},{"inicio":33831,"fonte":"      e.stopPropagation();\n"},{"inicio":33858,"fonte":"      DualTheme.toggle();\n"},{"inicio":33884,"fonte":"    });\n"},{"inicio":33892,"fonte":"  });\n"},{"inicio":33898,"fonte":"  // SVG principal passa a controlar o ciclo Solar\n"},{"inicio":33949,"fonte":"  const canonicalThemeBtn = document.getElementById('theme-dot-canon');\n"},{"inicio":34021,"fonte":"  canonicalThemeBtn?.addEventListener('click', e => {\n"},{"inicio":34075,"fonte":"    e.preventDefault();\n"},{"inicio":34099,"fonte":"    e.stopPropagation();\n"},{"inicio":34124,"fonte":"    try {\n"},{"inicio":34134,"fonte":"      if (typeof App !== 'undefined' && App.cycleSolar) {\n"},{"inicio":34192,"fonte":"        App.cycleSolar();\n"},{"inicio":34218,"fonte":"      } else {\n"},{"inicio":34233,"fonte":"        DualTheme.toggle();\n"},{"inicio":34261,"fonte":"      }\n"},{"inicio":34269,"fonte":"    } catch (err) {\n"},{"inicio":34289,"fonte":"      DualTheme.toggle();\n"},{"inicio":34315,"fonte":"      console.warn('[GLOBAL SOLAR THEME]', err);\n"},{"inicio":34364,"fonte":"    }\n"},{"inicio":34370,"fonte":"  });\n"},{"inicio":34376,"fonte":"  applyTheme(getInitialTheme());\n"},{"inicio":34409,"fonte":"  const navInput = document.getElementById('urlInputNav');\n"},{"inicio":34468,"fonte":"  const goNavBtn = document.getElementById('goNavBtn');\n"},{"inicio":34524,"fonte":"  const globalTabBtn = document.getElementById('globalTabBtn');\n"},{"inicio":34588,"fonte":"  const globalNewTabBtn = document.getElementById('globalNewTabBtn');\n"},{"inicio":34658,"fonte":"  function applyGlobalUrl() {\n"},{"inicio":34688,"fonte":"    if (!navInput || !activeWindow) return;\n"},{"inicio":34732,"fonte":"    let url = navInput.value.trim();\n"},{"inicio":34769,"fonte":"    if (!url) return;\n"},{"inicio":34791,"fonte":"    if (!/^https?:\\/\\//i.test(url)) url = 'https://' + url;\n"},{"inicio":34851,"fonte":"    const activeTab = getActiveTab(activeWindow);\n"},{"inicio":34901,"fonte":"    if (activeTab) updateTabUrl(activeWindow, activeTab.id, url);\n"},{"inicio":34967,"fonte":"    navInput.value = url;\n"},{"inicio":34993,"fonte":"  }\n"},{"inicio":34997,"fonte":"  navInput?.addEventListener('keydown', e => { if (e.key === 'Enter') applyGlobalUrl(); });\n"},{"inicio":35089,"fonte":"  goNavBtn?.addEventListener('click', applyGlobalUrl);\n"},{"inicio":35144,"fonte":"  // Abas globais da janela ativa\n"},{"inicio":35178,"fonte":"  globalTabBtn?.addEventListener('click', function(e) {\n"},{"inicio":35234,"fonte":"    e.preventDefault();\n"},{"inicio":35258,"fonte":"    e.stopPropagation();\n"},{"inicio":35283,"fonte":"    if (!activeWindow) return;\n"},{"inicio":35314,"fonte":"    openTabSwitcher(activeWindow);\n"},{"inicio":35349,"fonte":"  });\n"},{"inicio":35355,"fonte":"  // Nova aba pela barra global\n"},{"inicio":35387,"fonte":"  globalNewTabBtn?.addEventListener('click', function(e) {\n"},{"inicio":35446,"fonte":"    e.preventDefault();\n"},{"inicio":35470,"fonte":"    e.stopPropagation();\n"},{"inicio":35495,"fonte":"    if (!activeWindow) return;\n"},{"inicio":35526,"fonte":"    openTabSwitcher(activeWindow);\n"},{"inicio":35561,"fonte":"    // Reutiliza o compositor original de novas abas\n"},{"inicio":35614,"fonte":"    requestAnimationFrame(() => {\n"},{"inicio":35648,"fonte":"      document.getElementById('newTabBtn')?.click();\n"},{"inicio":35701,"fonte":"    });\n"},{"inicio":35709,"fonte":"  });\n"},{"inicio":35715,"fonte":"  document.getElementById('newTabBtn')?.addEventListener('click', function() {\n"},{"inicio":35794,"fonte":"    openNewTabComposer();\n"},{"inicio":35820,"fonte":"  });\n"},{"inicio":35826,"fonte":"  document.getElementById('tabCreateConfirm')?.addEventListener('click', createTabFromComposer);\n"},{"inicio":35923,"fonte":"  document.getElementById('tabNewUrl')?.addEventListener('keydown', e => {\n"},{"inicio":35998,"fonte":"    if (e.key === 'Enter') { e.preventDefault(); createTabFromComposer(); }\n"},{"inicio":36074,"fonte":"  });\n"},{"inicio":36080,"fonte":"  document.getElementById('closeTabSwitcher')?.addEventListener('click', closeTabSwitcher);\n"},{"inicio":36172,"fonte":"  document.getElementById('openKobBtn')?.addEventListener('click', () => createSessionWindow());\n"},{"inicio":36269,"fonte":"  const HEADER = document.getElementById('main-header');\n"},{"inicio":36326,"fonte":"  const MAIN = document.getElementById('main-content');\n"},{"inicio":36382,"fonte":"  HEADER?.addEventListener('click', e => {\n"},{"inicio":36425,"fonte":"    if (e.target.closest('button') || e.target.closest('input') || e.target.closest('.win-navrow') || e.target.closest('.theme-dot')) return;\n"},{"inicio":36567,"fonte":"    MAIN?.classList.toggle('hidden');\n"},{"inicio":36605,"fonte":"    const collapsed = MAIN?.classList.contains('hidden');\n"},{"inicio":36663,"fonte":"    HEADER.classList.toggle('is-collapsed', collapsed);\n"},{"inicio":36719,"fonte":"    window.dispatchEvent(new CustomEvent('dual:content-collapse', { detail: { collapsed } }));\n"},{"inicio":36814,"fonte":"  });\n"},{"inicio":36820,"fonte":"  let lastScrollY = window.scrollY, ticking = false;\n"},{"inicio":36873,"fonte":"  const SCROLL_THRESHOLD = 8;\n"},{"inicio":36903,"fonte":"  function updateHeader() {\n"},{"inicio":36931,"fonte":"    if (!HEADER) return;\n"},{"inicio":36956,"fonte":"    const current = window.scrollY;\n"},{"inicio":36992,"fonte":"    if (current \u003c= 10) { HEADER.classList.remove('header-hidden'); HEADER.classList.add('header-visible'); lastScrollY = current; ticking = false; return; }\n"},{"inicio":37149,"fonte":"    if (current > lastScrollY + SCROLL_THRESHOLD) {\n"},{"inicio":37201,"fonte":"      HEADER.classList.remove('header-visible'); HEADER.classList.add('header-hidden');\n"},{"inicio":37289,"fonte":"    } else if (current \u003c lastScrollY - SCROLL_THRESHOLD) {\n"},{"inicio":37348,"fonte":"      HEADER.classList.remove('header-hidden'); HEADER.classList.add('header-visible');\n"},{"inicio":37436,"fonte":"    }\n"},{"inicio":37442,"fonte":"    lastScrollY = current; ticking = false;\n"},{"inicio":37486,"fonte":"  }\n"},{"inicio":37490,"fonte":"  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(updateHeader); ticking = true; } }, { passive: true });\n"},{"inicio":37628,"fonte":"  $$('.session-window').forEach(win => {\n"},{"inicio":37669,"fonte":"    wireSession(win);\n"},{"inicio":37691,"fonte":"    const hasFrame = !!win.querySelector('.win-frame');\n"},{"inicio":37747,"fonte":"    setSessionState(win.id, hasFrame ? SessionState.ACTIVE : SessionState.CREATED);\n"},{"inicio":37831,"fonte":"    if (!activeWindow) setActiveWindow(win);\n"},{"inicio":37876,"fonte":"  });\n"},{"inicio":37882,"fonte":"  syncGlobalHeader();\n"},{"inicio":37904,"fonte":"  syncShell();\n"},{"inicio":37919,"fonte":"  window.createSessionWindow = createSessionWindow;\n"},{"inicio":37971,"fonte":"  window.togglePeek = togglePeek;\n"},{"inicio":38005,"fonte":"  window.toggleCollapse = toggleCollapse;\n"},{"inicio":38047,"fonte":"  window.maximizeWindow = maximizeWindow;\n"},{"inicio":38089,"fonte":"  window.minimizeWindow = minimizeWindow;\n"},{"inicio":38131,"fonte":"  window.closeWindow = closeWindow;\n"},{"inicio":38167,"fonte":"  window.syncShellMode = syncShell;\n"},{"inicio":38203,"fonte":"\n"},{"inicio":38204,"fonte":"  // Bridge público para o SW Persist adotar sessões reconstruídas.\n"},{"inicio":38272,"fonte":"  // Reutiliza wireSession original: carrega dual_tabs_\u003cid> no WeakMap\n"},{"inicio":38343,"fonte":"  // e mantém cada Tab Switcher associado à sua própria Session Window.\n"},{"inicio":38415,"fonte":"  window.__wireSessionAdopt = function () {\n"},{"inicio":38459,"fonte":"    $$('.session-window:not(.tab-switcher-overlay)').forEach(win => {\n"},{"inicio":38529,"fonte":"      if (!win.id) return;\n"},{"inicio":38556,"fonte":"      wireSession(win);\n"},{"inicio":38580,"fonte":"      const hasFrame = !!win.querySelector('.win-frame');\n"},{"inicio":38638,"fonte":"      if (!sessionMeta.has(win.id)) {\n"},{"inicio":38676,"fonte":"        setSessionState(win.id, hasFrame ? SessionState.ACTIVE : SessionState.SUSPENDED);\n"},{"inicio":38766,"fonte":"      }\n"},{"inicio":38774,"fonte":"      if (!activeWindow && hasFrame) setActiveWindow(win);\n"},{"inicio":38833,"fonte":"    });\n"},{"inicio":38841,"fonte":"    syncGlobalHeader();\n"},{"inicio":38865,"fonte":"    syncShell();\n"},{"inicio":38882,"fonte":"  };\n"},{"inicio":38887,"fonte":"  window.IFSWTabs = Object.freeze({\n"},{"inicio":38923,"fonte":"    version: '1.1.0-tabs-contract',\n"},{"inicio":38959,"fonte":"    openSwitcher: win => openTabSwitcher(win),\n"},{"inicio":39006,"fonte":"    closeSwitcher: closeTabSwitcher,\n"},{"inicio":39043,"fonte":"    getActiveWindow: () => activeWindow,\n"},{"inicio":39084,"fonte":"    getSnapshot: win => {\n"},{"inicio":39110,"fonte":"      if (!win) return null;\n"},{"inicio":39139,"fonte":"      const data = tabDataMap.get(win);\n"},{"inicio":39179,"fonte":"      return data ? { sessionId: win.id, activeId: data.activeId, tabs: data.tabs.map(tab => ({ ...tab })) } : null;\n"},{"inicio":39296,"fonte":"    },\n"},{"inicio":39303,"fonte":"    getActiveTab: win => win ? getActiveTab(win) : (activeWindow ? getActiveTab(activeWindow) : null),\n"},{"inicio":39406,"fonte":"    setActive: (win, tabId) => setActiveTab(win, tabId),\n"},{"inicio":39463,"fonte":"    add: (win, url) => addTab(win, url || ''),\n"},{"inicio":39510,"fonte":"    remove: (win, tabId) => removeTab(win, tabId),\n"},{"inicio":39561,"fonte":"    toggleFavorite: (win, tabId) => toggleFav(win, tabId),\n"},{"inicio":39620,"fonte":"    updateUrl: (win, tabId, url) => updateTabUrl(win, tabId, url)\n"},{"inicio":39686,"fonte":"  });\n"},{"inicio":39692,"fonte":"\n"},{"inicio":39693,"fonte":"  console.log('🚀 Almasliber OS — Core com Abas, Snapshot e Badge de Estado (corrigido) carregado. u-base: ' + getComputedStyle(document.documentElement).getPropertyValue('--u-base'));\n"},{"inicio":39878,"fonte":"})();"}],"js-1":[{"inicio":0,"fonte":"/* ═══════════════════════════════════════════════════════════════\n"},{"inicio":67,"fonte":"   u-base persistence — salva e restaura --u-base no localStorage\n"},{"inicio":133,"fonte":"   ─ Colar DEPOIS do core, ANTES de \u003c/body>\n"},{"inicio":177,"fonte":"   ─ Chave: 'u_base_value'\n"},{"inicio":204,"fonte":"   ─ Valor: número em px (ex.: 14, 10.5)\n"},{"inicio":245,"fonte":"   ═══════════════════════════════════════════════════════════════ */\n"},{"inicio":315,"fonte":"(function () {\n"},{"inicio":330,"fonte":"  'use strict';\n  const LS_KEY = 'u_base_value';\n"},{"inicio":379,"fonte":"  const ROOT = document.documentElement;\n"},{"inicio":420,"fonte":"\n"},{"inicio":421,"fonte":"  /* ─────────── 1) RESTAURA ANTES DO PRIMEIRO PAINT ───────────\n"},{"inicio":486,"fonte":"     Roda o mais cedo possível. Se houver valor salvo, aplica\n"},{"inicio":548,"fonte":"     inline (sobrescreve o clamp). Se não, remove inline (clamp age). */\n"},{"inicio":621,"fonte":"  function restore() {\n"},{"inicio":644,"fonte":"    let v = null;\n"},{"inicio":662,"fonte":"    try { v = localStorage.getItem(LS_KEY); } catch (_) {}\n"},{"inicio":721,"fonte":"    if (v != null && v !== '' && !Number.isNaN(parseFloat(v))) {\n"},{"inicio":786,"fonte":"      ROOT.style.setProperty('--u-base', parseFloat(v) + 'px');\n"},{"inicio":850,"fonte":"    } else {\n"},{"inicio":863,"fonte":"      ROOT.style.removeProperty('--u-base');\n"},{"inicio":908,"fonte":"    }\n"},{"inicio":914,"fonte":"  }\n"},{"inicio":918,"fonte":"\n"},{"inicio":919,"fonte":"  /* ─────────── 2) SALVA O VALOR ATUAL DO SLIDER ─────────── */\n"},{"inicio":984,"fonte":"  function save(value) {\n"},{"inicio":1009,"fonte":"    const v = (value != null ? value : readSlider());\n"},{"inicio":1063,"fonte":"    if (v == null || Number.isNaN(v)) return;\n"},{"inicio":1109,"fonte":"    try { localStorage.setItem(LS_KEY, String(v)); } catch (_) {}\n"},{"inicio":1175,"fonte":"  }\n"},{"inicio":1179,"fonte":"\n"},{"inicio":1180,"fonte":"  function readSlider() {\n    const input = document.querySelector('.scale-slider');\n"},{"inicio":1265,"fonte":"    if (!input) return null;\n"},{"inicio":1294,"fonte":"    const v = parseFloat(input.value);\n"},{"inicio":1333,"fonte":"    return Number.isNaN(v) ? null : v;\n"},{"inicio":1372,"fonte":"  }\n"},{"inicio":1376,"fonte":"\n"},{"inicio":1377,"fonte":"  /* ─────────── 3) SINCRONIZA O SLIDER COM O VALOR SALVO ───────────\n"},{"inicio":1447,"fonte":"     Se restauramos `14px`, o slider precisa mostrar 14 (não 10).\n     Isso roda quando o slider já existe no DOM. */\n"},{"inicio":1565,"fonte":"  function syncSliderToRestored() {\n"},{"inicio":1601,"fonte":"    const input = document.querySelector('.scale-slider');\n"},{"inicio":1660,"fonte":"    if (!input) return;\n"},{"inicio":1684,"fonte":"    let v = null;\n"},{"inicio":1702,"fonte":"    try { v = localStorage.getItem(LS_KEY); } catch (_) {}\n"},{"inicio":1761,"fonte":"    if (v != null && v !== '' && !Number.isNaN(parseFloat(v))) {\n"},{"inicio":1826,"fonte":"      input.value = String(parseFloat(v));\n    }\n"},{"inicio":1875,"fonte":"    /* liga listeners de salvamento */\n"},{"inicio":1914,"fonte":"    if (input.dataset.ubaseWired === '1') return;\n"},{"inicio":1964,"fonte":"    input.dataset.ubaseWired = '1';\n"},{"inicio":2000,"fonte":"    input.addEventListener('input', function () { save(this.value); });\n"},{"inicio":2072,"fonte":"    input.addEventListener('change', function () { save(this.value); });\n"},{"inicio":2145,"fonte":"    /* duplo clique = reset para o clamp */\n"},{"inicio":2189,"fonte":"    input.addEventListener('dblclick', function () {\n      try { localStorage.removeItem(LS_KEY); } catch (_) {}\n"},{"inicio":2302,"fonte":"      ROOT.style.removeProperty('--u-base');\n"},{"inicio":2347,"fonte":"      /* re-sincroniza o slider com o valor efetivo do clamp */\n"},{"inicio":2411,"fonte":"      requestAnimationFrame(() => {\n"},{"inicio":2447,"fonte":"        const effective = parseFloat(getComputedStyle(ROOT).getPropertyValue('--u-base'));\n"},{"inicio":2538,"fonte":"        if (!Number.isNaN(effective)) this.value = String(effective);\n"},{"inicio":2608,"fonte":"      });\n"},{"inicio":2618,"fonte":"    });\n  }\n"},{"inicio":2630,"fonte":"\n"},{"inicio":2631,"fonte":"  /* ─────────── 4) BOOT ─────────── */\n"},{"inicio":2671,"fonte":"  /* Restaura IMEDIATAMENTE (o \u003cscript> já está no fim do body,\n"},{"inicio":2735,"fonte":"     então a página está parseada — dá pra aplicar antes do primeiro paint). */\n"},{"inicio":2815,"fonte":"  restore();\n"},{"inicio":2828,"fonte":"\n"},{"inicio":2829,"fonte":"  /* Sincroniza o slider + listeners quando o DOM estiver pronto.\n     Como o \u003cscript> está no fim do body, o DOM já existe; mas\n"},{"inicio":2958,"fonte":"     garantimos via rAF para evitar corrida com o core. */\n"},{"inicio":3017,"fonte":"  requestAnimationFrame(() => {\n"},{"inicio":3049,"fonte":"    syncSliderToRestored();\n"},{"inicio":3077,"fonte":"    save(); // se estiver vazio e o slider estiver em 10, salva 10 (opcional, idempotente)\n"},{"inicio":3168,"fonte":"  });\n"},{"inicio":3174,"fonte":"\n"},{"inicio":3175,"fonte":"  /* Rede de segurança: salva no unload / aba escondida */\n  window.addEventListener('beforeunload', () => save());\n"},{"inicio":3291,"fonte":"  document.addEventListener('visibilitychange', () => {\n"},{"inicio":3347,"fonte":"    if (document.visibilityState === 'hidden') save();\n"},{"inicio":3402,"fonte":"  });\n"},{"inicio":3408,"fonte":"\n"},{"inicio":3409,"fonte":"  /* API mínima (opcional, útil no console) */\n"},{"inicio":3456,"fonte":"  window.UBaseStore = {\n"},{"inicio":3480,"fonte":"    get() { try { return parseFloat(localStorage.getItem(LS_KEY)); } catch (_) { return NaN; } },\n    set(v) { save(v); ROOT.style.setProperty('--u-base', parseFloat(v) + 'px'); syncSliderToRestored(); },\n"},{"inicio":3685,"fonte":"    clear() {\n"},{"inicio":3699,"fonte":"      try { localStorage.removeItem(LS_KEY); } catch (_) {}\n"},{"inicio":3759,"fonte":"      ROOT.style.removeProperty('--u-base');\n"},{"inicio":3804,"fonte":"    }\n"},{"inicio":3810,"fonte":"  };\n"},{"inicio":3815,"fonte":"})();"}],"js-2":[{"inicio":0,"fonte":"/* ═══════════════════════════════════════════════════════════════════\n"},{"inicio":71,"fonte":"   iFSw — PERSIST + AUDIO-GUARD  (override de fechamento)\n"},{"inicio":129,"fonte":"   ─ Colar DEPOIS do core e do u-base-store, ANTES de \u003c/body>\n"},{"inicio":191,"fonte":"   ─\n"},{"inicio":196,"fonte":"   FUNÇÕES:\n"},{"inicio":208,"fonte":"   1) Persiste session-window (URL, tabs, classe, posição, audio-state)\n"},{"inicio":280,"fonte":"      em localStorage['dual_sessions_v1']\n"},{"inicio":322,"fonte":"   2) Restaura no load (recria as que faltam, re-aquece o core)\n   3) Detecta áudio tocando (postMessage + mediaSession + atributo)\n"},{"inicio":454,"fonte":"   4) Impede idle/suspend/minimize-dock de matar áudio ativo\n"},{"inicio":515,"fonte":"   ═══════════════════════════════════════════════════════════════════ */\n"},{"inicio":589,"fonte":"(function (global) {\n"},{"inicio":610,"fonte":"  'use strict';\n"},{"inicio":626,"fonte":"  if (global.__IFSW_PERSIST_AUDIO__) return;\n"},{"inicio":671,"fonte":"  global.__IFSW_PERSIST_AUDIO__ = true;\n"},{"inicio":711,"fonte":"\n"},{"inicio":712,"fonte":"  /* ─────────── CONFIG ─────────── */\n"},{"inicio":751,"fonte":"  const LS_SESSIONS   = 'dual_sessions_v1';\n"},{"inicio":795,"fonte":"  const LS_TABS_PFX   = 'dual_tabs_';\n"},{"inicio":833,"fonte":"  const SESSION_SEL   = '.session-window:not(.tab-switcher-overlay)';\n"},{"inicio":903,"fonte":"  const INITIAL_ID    = 'session-iframe';\n"},{"inicio":945,"fonte":"  const SAVE_DEBOUNCE = 250;\n"},{"inicio":974,"fonte":"  const AUDIO_POLL_MS = 2000;   // fallback de poll (mediaSession)\n"},{"inicio":1041,"fonte":"  const AUDIO_STALE_MS = 8000;  // se não receber update por 8s, considera parado (evita \"grudar\" true)\n\n"},{"inicio":1146,"fonte":"  /* ─────────── ESTADO ─────────── */\n"},{"inicio":1185,"fonte":"  // Mapa: id → { playing: bool, source: 'postMessage'|'mediaSession'|'attr', at: ts }\n"},{"inicio":1272,"fonte":"  const audioState = new Map();\n"},{"inicio":1304,"fonte":"  const stack = document.getElementById('stackWrap');\n"},{"inicio":1358,"fonte":"\n"},{"inicio":1359,"fonte":"  /* ═══════════════════════════════════════════════════════════\n"},{"inicio":1424,"fonte":"     1) AUDIO DETECTION\n     ═══════════════════════════════════════════════════════════ */\n"},{"inicio":1516,"fonte":"\n"},{"inicio":1517,"fonte":"  /* 1a) postMessage bridge (recomendado — o app do iframe reporta)\n"},{"inicio":1585,"fonte":"     O iframe manda: window.parent.postMessage({type:'ifsw:media', playing:true}, '*')\n"},{"inicio":1672,"fonte":"     Aqui só associamos ao iframe mais próximo via event.source */\n"},{"inicio":1739,"fonte":"  window.addEventListener('message', function (ev) {\n"},{"inicio":1792,"fonte":"    const d = ev.data;\n"},{"inicio":1815,"fonte":"    if (!d || d.type !== 'ifsw:media') return;\n    // identifica a session dona desse iframe\n"},{"inicio":1908,"fonte":"    const iframe = [...document.querySelectorAll('iframe.win-frame')].find(f => f.contentWindow === ev.source);\n"},{"inicio":2020,"fonte":"    if (!iframe) return;\n"},{"inicio":2045,"fonte":"    const win = iframe.closest('.session-window');\n"},{"inicio":2096,"fonte":"    if (!win) return;\n"},{"inicio":2118,"fonte":"    setAudio(win.id, !!d.playing, 'postMessage');\n"},{"inicio":2168,"fonte":"    win.dataset.audio = d.playing ? '1' : '0';\n"},{"inicio":2215,"fonte":"  }, false);\n\n"},{"inicio":2229,"fonte":"  /* 1b) atributo data-audio=\"1\" — você pode setar manualmente (ex.: via devtools ou se injetar script no app) */\n"},{"inicio":2343,"fonte":"  function readAttr() {\n"},{"inicio":2367,"fonte":"    document.querySelectorAll(SESSION_SEL).forEach(win => {\n"},{"inicio":2427,"fonte":"      if (win.dataset.audio === '1') setAudio(win.id, true, 'attr');\n"},{"inicio":2496,"fonte":"    });\n"},{"inicio":2504,"fonte":"  }\n"},{"inicio":2508,"fonte":"\n  /* 1c) mediaSession heurístico — o browser expõe metadata global.\n"},{"inicio":2577,"fonte":"     Não sabemos de qual iframe veio, mas se estiver tocando, marcamos\n"},{"inicio":2648,"fonte":"     a session *ativa* (focused/última com pointerdown) como \"com áudio\".\n"},{"inicio":2722,"fonte":"     É fallback, não confiável sozinho. */\n"},{"inicio":2765,"fonte":"  function readMediaSession() {\n"},{"inicio":2797,"fonte":"    try {\n"},{"inicio":2807,"fonte":"      if (!('mediaSession' in navigator)) return;\n"},{"inicio":2857,"fonte":"      const st = navigator.mediaSession.playbackState; // 'playing' | 'paused' | 'none'\n      if (st === 'playing' && global.__lastActiveSessionId) {\n"},{"inicio":3007,"fonte":"        setAudio(global.__lastActiveSessionId, true, 'mediaSession');\n"},{"inicio":3077,"fonte":"      }\n"},{"inicio":3085,"fonte":"    } catch (_) {}\n"},{"inicio":3104,"fonte":"  }\n"},{"inicio":3108,"fonte":"\n"},{"inicio":3109,"fonte":"  /* 1d) Áudio do próprio parent (AudioContext global) — cobre se o parent\n"},{"inicio":3184,"fonte":"     também tocar (ex.: TTS do próprio OS via speechSynthesis) */\n  function readParentSpeech() {\n"},{"inicio":3282,"fonte":"    try {\n"},{"inicio":3292,"fonte":"      if (typeof speechSynthesis !== 'undefined' && speechSynthesis.speaking) {\n"},{"inicio":3372,"fonte":"        // marca o parent como \"tocando\" — não é session, mas impede o idle global\n"},{"inicio":3455,"fonte":"        global.__parentSpeaking = true;\n"},{"inicio":3495,"fonte":"      } else {\n"},{"inicio":3510,"fonte":"        global.__parentSpeaking = false;\n"},{"inicio":3551,"fonte":"      }\n    } catch (_) {}\n"},{"inicio":3578,"fonte":"  }\n"},{"inicio":3582,"fonte":"\n"},{"inicio":3583,"fonte":"  /* setter central */\n"},{"inicio":3606,"fonte":"  function setAudio(id, playing, source) {\n"},{"inicio":3649,"fonte":"    if (!id) return;\n"},{"inicio":3670,"fonte":"    const prev = audioState.get(id);\n"},{"inicio":3707,"fonte":"    audioState.set(id, { playing: !!playing, source: source || (prev && prev.source) || 'unknown', at: Date.now() });\n    // reflete no DOM pra CSS/inspeção\n"},{"inicio":3864,"fonte":"    const win = document.getElementById(id);\n"},{"inicio":3909,"fonte":"    if (win) win.dataset.audio = playing ? '1' : '0';\n"},{"inicio":3963,"fonte":"    // se voltou a tocar, \"acorda\" a sessão (sai de idle)\n"},{"inicio":4021,"fonte":"    if (playing && win) {\n"},{"inicio":4047,"fonte":"      const st = win.dataset.state;\n"},{"inicio":4083,"fonte":"      if (st === 'idle' && global.SessionLifecycle) global.SessionLifecycle.touch(id);\n"},{"inicio":4170,"fonte":"    }\n  }\n"},{"inicio":4180,"fonte":"\n"},{"inicio":4181,"fonte":"  function isPlaying(id) {\n"},{"inicio":4208,"fonte":"    const s = audioState.get(id);\n"},{"inicio":4242,"fonte":"    if (!s || !s.playing) return false;\n"},{"inicio":4282,"fonte":"    // stale check — evita \"grudar\" true se o iframe parou de reportar\n"},{"inicio":4353,"fonte":"    if (Date.now() - s.at > AUDIO_STALE_MS) {\n"},{"inicio":4399,"fonte":"      audioState.set(id, { ...s, playing: false });\n      return false;\n"},{"inicio":4471,"fonte":"    }\n"},{"inicio":4477,"fonte":"    return true;\n"},{"inicio":4494,"fonte":"  }\n"},{"inicio":4498,"fonte":"\n"},{"inicio":4499,"fonte":"  /* limpa audioState quando a session sai do DOM */\n"},{"inicio":4552,"fonte":"  function pruneAudioState() {\n"},{"inicio":4583,"fonte":"    const alive = new Set([...document.querySelectorAll(SESSION_SEL)].map(w => w.id));\n    [...audioState.keys()].forEach(id => { if (!alive.has(id)) audioState.delete(id); });\n"},{"inicio":4760,"fonte":"  }\n"},{"inicio":4764,"fonte":"\n"},{"inicio":4765,"fonte":"  /* ═══════════════════════════════════════════════════════════\n"},{"inicio":4830,"fonte":"     2) HOOK NO SessionLifecycle DO CORE\n"},{"inicio":4871,"fonte":"     Impede que sessões com áudio virem IDLE/SUSPENDED.\n"},{"inicio":4927,"fonte":"     O core atual NÃO tem callback público pra isso, mas o\n"},{"inicio":4986,"fonte":"     setInterval dele chama setSessionState(..., 'idle') e\n     suspendSession(id). Vamos interceptar via monkey-patch.\n"},{"inicio":5106,"fonte":"     ═══════════════════════════════════════════════════════════ */\n"},{"inicio":5174,"fonte":"  function installAudioGuard() {\n"},{"inicio":5207,"fonte":"    if (!global.SessionLifecycle) return;\n"},{"inicio":5249,"fonte":"\n"},{"inicio":5250,"fonte":"    /* 2a) patch em suspend: se tocar áudio, NÃO suspende */\n"},{"inicio":5311,"fonte":"    const _suspend = global.SessionLifecycle.suspend;\n"},{"inicio":5365,"fonte":"    if (typeof _suspend === 'function') {\n      global.SessionLifecycle.suspend = function (id) {\n"},{"inicio":5463,"fonte":"        if (isPlaying(id)) {\n"},{"inicio":5492,"fonte":"          console.debug('[audio-guard] suspend bloqueado para', id, '(áudio tocando)');\n"},{"inicio":5580,"fonte":"          return;\n"},{"inicio":5598,"fonte":"        }\n"},{"inicio":5608,"fonte":"        return _suspend.call(this, id);\n"},{"inicio":5648,"fonte":"      };\n"},{"inicio":5657,"fonte":"    }\n\n"},{"inicio":5664,"fonte":"    /* 2b) patch em touch — sempre permitido (acorda), sem mudança */\n"},{"inicio":5734,"fonte":"\n"},{"inicio":5735,"fonte":"    /* 2c) patch no minimizeWindow global (que chama suspendSession) */\n"},{"inicio":5807,"fonte":"    if (typeof global.minimizeWindow === 'function' && !global.minimizeWindow.__audioGuarded) {\n"},{"inicio":5903,"fonte":"      const _min = global.minimizeWindow;\n"},{"inicio":5945,"fonte":"      global.minimizeWindow = function (id) {\n"},{"inicio":5991,"fonte":"        if (isPlaying(id)) {\n          // NÃO suspende — só esconde com CSS e joga no dock\n"},{"inicio":6082,"fonte":"          const win = document.getElementById(id);\n"},{"inicio":6133,"fonte":"          if (win) {\n"},{"inicio":6154,"fonte":"            win.classList.add('minimized', 'audio-minimized');\n"},{"inicio":6217,"fonte":"            // esconde mas NÃO remove o iframe — áudio continua\n"},{"inicio":6281,"fonte":"            win.style.position = 'absolute';\n"},{"inicio":6326,"fonte":"            win.style.width = '1px';\n"},{"inicio":6363,"fonte":"            win.style.height = '1px';\n            win.style.opacity = '0';\n"},{"inicio":6438,"fonte":"            win.style.pointerEvents = 'none';\n"},{"inicio":6484,"fonte":"            win.style.overflow = 'hidden';\n"},{"inicio":6527,"fonte":"            // registra no dock\n"},{"inicio":6559,"fonte":"            addDockBubble(id);\n"},{"inicio":6590,"fonte":"          }\n"},{"inicio":6602,"fonte":"          return;\n"},{"inicio":6620,"fonte":"        }\n        return _min.call(this, id);\n"},{"inicio":6666,"fonte":"      };\n"},{"inicio":6675,"fonte":"      global.minimizeWindow.__audioGuarded = true;\n"},{"inicio":6726,"fonte":"    }\n"},{"inicio":6732,"fonte":"\n"},{"inicio":6733,"fonte":"    /* 2d) patch no destroy: mantém o padrão */\n"},{"inicio":6781,"fonte":"  }\n"},{"inicio":6785,"fonte":"\n  /* bubble de dock \"manual\" (o core cria um ao minimizar; aqui replicamos\n"},{"inicio":6861,"fonte":"     pra quando o áudio-guard bloqueia o suspend) */\n"},{"inicio":6914,"fonte":"  function addDockBubble(id) {\n"},{"inicio":6945,"fonte":"    const dock = document.getElementById('dock');\n"},{"inicio":6995,"fonte":"    if (!dock) return;\n"},{"inicio":7018,"fonte":"    if (document.getElementById('dock-' + id)) return;\n"},{"inicio":7073,"fonte":"    const bubble = document.createElement('button');\n"},{"inicio":7126,"fonte":"    bubble.type = 'button';\n    bubble.className = 'dock-bubble audio-dot';\n"},{"inicio":7202,"fonte":"    bubble.id = 'dock-' + id;\n"},{"inicio":7232,"fonte":"    bubble.title = 'Restaurar janela (áudio ativo)';\n"},{"inicio":7285,"fonte":"    bubble.setAttribute('aria-label', 'Restaurar janela');\n"},{"inicio":7344,"fonte":"    bubble.textContent = '🎵';\n"},{"inicio":7375,"fonte":"    bubble.addEventListener('click', function (e) {\n"},{"inicio":7427,"fonte":"      e.preventDefault(); e.stopPropagation();\n"},{"inicio":7474,"fonte":"      const win = document.getElementById(id);\n      if (win) {\n"},{"inicio":7538,"fonte":"        win.classList.remove('minimized', 'audio-minimized');\n"},{"inicio":7600,"fonte":"        win.style.position = '';\n"},{"inicio":7633,"fonte":"        win.style.width = '';\n"},{"inicio":7663,"fonte":"        win.style.height = '';\n"},{"inicio":7694,"fonte":"        win.style.opacity = '';\n"},{"inicio":7726,"fonte":"        win.style.pointerEvents = '';\n"},{"inicio":7764,"fonte":"        win.style.overflow = '';\n      }\n"},{"inicio":7805,"fonte":"      bubble.remove();\n"},{"inicio":7828,"fonte":"    });\n"},{"inicio":7836,"fonte":"    dock.appendChild(bubble);\n"},{"inicio":7866,"fonte":"  }\n"},{"inicio":7870,"fonte":"\n"},{"inicio":7871,"fonte":"  /* ═══════════════════════════════════════════════════════════\n"},{"inicio":7936,"fonte":"     3) PERSISTÊNCIA DE SESSÕES\n     ═══════════════════════════════════════════════════════════ */\n"},{"inicio":8036,"fonte":"\n"},{"inicio":8037,"fonte":"  function serialize(win) {\n"},{"inicio":8065,"fonte":"    if (!win || win.id === 'tabSwitcherOverlay') return null;\n"},{"inicio":8127,"fonte":"    const frame = win.querySelector('.win-frame');\n"},{"inicio":8178,"fonte":"    let url = null, srcdoc = null;\n"},{"inicio":8213,"fonte":"    if (frame) {\n"},{"inicio":8230,"fonte":"      if (frame.src && !frame.src.startsWith('about:') && !frame.src.startsWith('blob:')) url = frame.src;\n      else if (frame.srcdoc) srcdoc = frame.srcdoc.slice(0, 50000);\n"},{"inicio":8405,"fonte":"    }\n"},{"inicio":8411,"fonte":"    let tabs = null;\n"},{"inicio":8432,"fonte":"    // Prefer the live Session Window API; localStorage remains the\n"},{"inicio":8500,"fonte":"    // compatibility fallback for legacy/restored windows.\n"},{"inicio":8559,"fonte":"    try {\n"},{"inicio":8569,"fonte":"      const live = global.IFSWTabs?.getSnapshot?.(win);\n"},{"inicio":8625,"fonte":"      if (live && Array.isArray(live.tabs) && live.tabs.length) {\n        tabs = { tabs: live.tabs, activeId: live.activeId };\n"},{"inicio":8752,"fonte":"      }\n"},{"inicio":8760,"fonte":"    } catch (_) {}\n"},{"inicio":8779,"fonte":"    if (!tabs) {\n"},{"inicio":8796,"fonte":"      try {\n"},{"inicio":8808,"fonte":"        const raw = localStorage.getItem(LS_TABS_PFX + win.id);\n"},{"inicio":8872,"fonte":"        if (raw) {\n"},{"inicio":8891,"fonte":"          const parsed = JSON.parse(raw);\n          if (parsed && Array.isArray(parsed.tabs) && parsed.tabs.length) tabs = parsed;\n"},{"inicio":9022,"fonte":"        }\n"},{"inicio":9032,"fonte":"      } catch (_) {}\n"},{"inicio":9053,"fonte":"    }\n"},{"inicio":9059,"fonte":"    if (!tabs) {\n"},{"inicio":9076,"fonte":"      const fallbackUrl = url || 'https://www.infodose.com.br/splash';\n"},{"inicio":9147,"fonte":"      const fallbackTab = {\n"},{"inicio":9175,"fonte":"        id: 'tab-restored-' + win.id,\n        url: fallbackUrl,\n"},{"inicio":9239,"fonte":"        title: fallbackUrl.replace(/^https?:\\/\\//, '').split('/')[0] || 'Nova Aba',\n"},{"inicio":9323,"fonte":"        fav: false\n"},{"inicio":9342,"fonte":"      };\n"},{"inicio":9351,"fonte":"      tabs = { tabs: [fallbackTab], activeId: fallbackTab.id };\n"},{"inicio":9415,"fonte":"      try { localStorage.setItem(LS_TABS_PFX + win.id, JSON.stringify(tabs)); } catch (_) {}\n"},{"inicio":9508,"fonte":"    }\n"},{"inicio":9514,"fonte":"    const cls = [...win.classList].filter(c =>\n      ['peeked','collapsed','maximized','minimized','suspended','audio-minimized'].includes(c)\n"},{"inicio":9656,"fonte":"    );\n"},{"inicio":9663,"fonte":"    const stylePos = {};\n"},{"inicio":9688,"fonte":"    ['left','top','right','bottom','width','height','position','opacity','pointerEvents'].forEach(p => {\n"},{"inicio":9793,"fonte":"      if (win.style[p]) stylePos[p] = win.style[p];\n"},{"inicio":9845,"fonte":"    });\n"},{"inicio":9853,"fonte":"    const a = audioState.get(win.id);\n"},{"inicio":9891,"fonte":"    return {\n      id: win.id,\n"},{"inicio":9922,"fonte":"      isInitial: win.id === INITIAL_ID,\n"},{"inicio":9962,"fonte":"      url, srcdoc,\n"},{"inicio":9981,"fonte":"      tabs,\n"},{"inicio":9993,"fonte":"      cls,\n"},{"inicio":10004,"fonte":"      state: win.dataset.state || null,\n"},{"inicio":10044,"fonte":"      audio: a ? { playing: a.playing, source: a.source } : null,\n"},{"inicio":10110,"fonte":"      stylePos,\n      order: [...stack.children].indexOf(win)\n"},{"inicio":10172,"fonte":"    };\n"},{"inicio":10179,"fonte":"  }\n"},{"inicio":10183,"fonte":"\n"},{"inicio":10184,"fonte":"  function saveSessions() {\n"},{"inicio":10212,"fonte":"    if (!stack) return;\n"},{"inicio":10236,"fonte":"    const list = [];\n"},{"inicio":10257,"fonte":"    stack.querySelectorAll(SESSION_SEL).forEach(win => {\n      const s = serialize(win);\n"},{"inicio":10346,"fonte":"      if (s) list.push(s);\n"},{"inicio":10373,"fonte":"    });\n"},{"inicio":10381,"fonte":"    try {\n"},{"inicio":10391,"fonte":"      localStorage.setItem(LS_SESSIONS, JSON.stringify(list));\n"},{"inicio":10454,"fonte":"    } catch (e) {\n"},{"inicio":10472,"fonte":"      try {\n"},{"inicio":10484,"fonte":"        const light = list.map(({ srcdoc, ...rest }) => rest);\n        localStorage.setItem(LS_SESSIONS, JSON.stringify(light));\n"},{"inicio":10613,"fonte":"        console.warn('[persist] quota — salvando sem srcdoc');\n"},{"inicio":10676,"fonte":"      } catch (_) {}\n"},{"inicio":10697,"fonte":"    }\n"},{"inicio":10703,"fonte":"  }\n"},{"inicio":10707,"fonte":"\n"},{"inicio":10708,"fonte":"  let saveTimer = null;\n"},{"inicio":10732,"fonte":"  function scheduleSave() { clearTimeout(saveTimer); saveTimer = setTimeout(saveSessions, SAVE_DEBOUNCE); }\n\n"},{"inicio":10841,"fonte":"  /* reconstrói o HTML de uma session a partir do registro salvo */\n"},{"inicio":10909,"fonte":"  function buildSession(s) {\n"},{"inicio":10938,"fonte":"    const win = document.createElement('section');\n"},{"inicio":10989,"fonte":"    win.className = ['session-window', ...(s.cls || [])].join(' ');\n"},{"inicio":11057,"fonte":"    win.id = s.id;\n"},{"inicio":11076,"fonte":"    if (s.state) win.dataset.state = s.state;\n"},{"inicio":11122,"fonte":"    if (s.audio && s.audio.playing) win.dataset.audio = '1';\n    // restaura posição inline (se houver)\n"},{"inicio":11226,"fonte":"    Object.entries(s.stylePos || {}).forEach(([k, v]) => { win.style[k] = v; });\n"},{"inicio":11307,"fonte":"\n"},{"inicio":11308,"fonte":"    // tabs (o core lê de localStorage no wire)\n"},{"inicio":11356,"fonte":"    if (s.tabs) {\n"},{"inicio":11374,"fonte":"      try { localStorage.setItem(LS_TABS_PFX + s.id, JSON.stringify(s.tabs)); } catch (_) {}\n"},{"inicio":11467,"fonte":"    }\n"},{"inicio":11473,"fonte":"    const tabsCount = s.tabs && s.tabs.tabs ? s.tabs.tabs.length : 1;\n    const activeTab = s.tabs && s.tabs.tabs ? (s.tabs.tabs.find(t => t.id === s.tabs.activeId) || s.tabs.tabs[0]) : null;\n"},{"inicio":11665,"fonte":"    const src = (activeTab && activeTab.url) || s.url || 'https://www.infodose.com.br/splash';\n"},{"inicio":11760,"fonte":"\n"},{"inicio":11761,"fonte":"    win.innerHTML = `\n"},{"inicio":11783,"fonte":"      \u003cdiv class=\"win-hdr\">\n"},{"inicio":11811,"fonte":"        \u003cdiv class=\"win-controls\">\n"},{"inicio":11846,"fonte":"          \u003cbutton type=\"button\" data-action=\"collapse\" title=\"Colapsar\" aria-label=\"Colapsar\">−\u003c/button>\n"},{"inicio":11951,"fonte":"          \u003cbutton type=\"button\" data-action=\"tab-switcher\" class=\"tab-counter\">${tabsCount}\u003c/button>\n          \u003cbutton type=\"button\" data-action=\"maximize\" title=\"Maximizar\" aria-label=\"Maximizar\">⛶\u003c/button>\n"},{"inicio":12159,"fonte":"          \u003cbutton type=\"button\" data-action=\"minimize\" title=\"Minimizar\" aria-label=\"Minimizar\">۞\u003c/button>\n"},{"inicio":12266,"fonte":"          \u003cbutton type=\"button\" data-action=\"close\" title=\"Fechar\" aria-label=\"Fechar\">×\u003c/button>\n"},{"inicio":12364,"fonte":"        \u003c/div>\n"},{"inicio":12379,"fonte":"        \u003cdiv class=\"win-navrow\" style=\"flex:2;min-width:0;pointer-events:auto;\">\n"},{"inicio":12460,"fonte":"          \u003cinput class=\"win-urlbar\" type=\"text\" value=\"${(src || '').replace(/\"/g,'&quot;')}\" placeholder=\"Digite uma URL...\" spellcheck=\"false\" autocomplete=\"off\">\n"},{"inicio":12625,"fonte":"          \u003cbutton class=\"win-go-btn\" type=\"button\">Go\u003c/button>\n"},{"inicio":12688,"fonte":"        \u003c/div>\n      \u003c/div>\n"},{"inicio":12716,"fonte":"      ${s.srcdoc\n"},{"inicio":12733,"fonte":"        ? `\u003ciframe class=\"win-frame\" data-runtime=\"nav\" srcdoc=\"${s.srcdoc.replace(/\"/g,'&quot;')}\">\u003c/iframe>`\n"},{"inicio":12844,"fonte":"        : `\u003ciframe class=\"win-frame\" data-runtime=\"nav\" src=\"${(src || 'about:blank').replace(/\"/g,'&quot;')}\">\u003c/iframe>`}\n"},{"inicio":12967,"fonte":"    `;\n"},{"inicio":12974,"fonte":"    // mantém audioState sincronizado\n"},{"inicio":13012,"fonte":"    if (s.audio && s.audio.playing) {\n"},{"inicio":13050,"fonte":"      setAudio(s.id, true, s.audio.source || 'restored');\n    }\n"},{"inicio":13114,"fonte":"    return win;\n"},{"inicio":13130,"fonte":"  }\n"},{"inicio":13134,"fonte":"\n"},{"inicio":13135,"fonte":"  function restoreSessions() {\n"},{"inicio":13166,"fonte":"    if (!stack) return;\n"},{"inicio":13190,"fonte":"    let list = [];\n"},{"inicio":13209,"fonte":"    try { list = JSON.parse(localStorage.getItem(LS_SESSIONS) || '[]'); } catch (_) {}\n    if (!Array.isArray(list) || !list.length) return;\n"},{"inicio":13350,"fonte":"    list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));\n"},{"inicio":13408,"fonte":"\n"},{"inicio":13409,"fonte":"    let created = 0;\n"},{"inicio":13430,"fonte":"    list.forEach(s => {\n"},{"inicio":13454,"fonte":"      if (!s || !s.id) return;\n"},{"inicio":13485,"fonte":"      if (s.id === INITIAL_ID) return; // já está no HTML\n"},{"inicio":13543,"fonte":"      if (document.getElementById(s.id)) return;\n      const node = buildSession(s);\n"},{"inicio":13628,"fonte":"      stack.appendChild(node);\n"},{"inicio":13659,"fonte":"      created++;\n"},{"inicio":13676,"fonte":"    });\n"},{"inicio":13684,"fonte":"\n"},{"inicio":13685,"fonte":"    // Também adota a janela inicial e as reconstruídas. O bridge chama\n"},{"inicio":13757,"fonte":"    // wireSession original, que hidrata o WeakMap por ID de janela.\n"},{"inicio":13826,"fonte":"    adoptSessions();\n    scheduleSave();\n"},{"inicio":13867,"fonte":"  }\n"},{"inicio":13871,"fonte":"\n"},{"inicio":13872,"fonte":"  /* wire mínimo em sessions restauradas (mesmo contrato do core) */\n"},{"inicio":13941,"fonte":"  function adoptSessions() {\n"},{"inicio":13970,"fonte":"    if (typeof global.__wireSessionAdopt === 'function') return global.__wireSessionAdopt();\n"},{"inicio":14063,"fonte":"    // fallback: liga controles manualmente\n"},{"inicio":14107,"fonte":"    document.querySelectorAll(SESSION_SEL).forEach(win => {\n      if (win.dataset.adopted === '1') return;\n"},{"inicio":14214,"fonte":"      if (win.dataset.wired === '1') return;\n"},{"inicio":14259,"fonte":"      win.dataset.adopted = '1';\n"},{"inicio":14292,"fonte":"      wireRestoredSession(win);\n"},{"inicio":14324,"fonte":"    });\n"},{"inicio":14332,"fonte":"  }\n"},{"inicio":14336,"fonte":"\n"},{"inicio":14337,"fonte":"  function wireRestoredSession(win) {\n    // controles\n"},{"inicio":14392,"fonte":"    win.querySelector('.win-controls')?.addEventListener('click', function (e) {\n"},{"inicio":14473,"fonte":"      const btn = e.target.closest('button'); if (!btn) return;\n"},{"inicio":14537,"fonte":"      const a = btn.dataset.action;\n"},{"inicio":14573,"fonte":"      if (a === 'collapse' && global.toggleCollapse) global.toggleCollapse(win.id);\n"},{"inicio":14657,"fonte":"      else if (a === 'maximize' && global.maximizeWindow) global.maximizeWindow(win.id);\n"},{"inicio":14746,"fonte":"      else if (a === 'minimize' && global.minimizeWindow) global.minimizeWindow(win.id);\n"},{"inicio":14835,"fonte":"      else if (a === 'close' && global.closeWindow) global.closeWindow(win.id);\n      else if (a === 'tab-switcher') {\n"},{"inicio":14954,"fonte":"        // Abre o switcher ligado exatamente a esta janela.\n"},{"inicio":15014,"fonte":"        if (global.IFSWTabs?.openSwitcher) global.IFSWTabs.openSwitcher(win);\n"},{"inicio":15092,"fonte":"      }\n"},{"inicio":15100,"fonte":"    });\n"},{"inicio":15108,"fonte":"    // urlbar + go\n"},{"inicio":15127,"fonte":"    const input = win.querySelector('.win-urlbar');\n"},{"inicio":15179,"fonte":"    const go = win.querySelector('.win-go-btn');\n    go?.addEventListener('click', function (e) {\n"},{"inicio":15277,"fonte":"      e.preventDefault(); e.stopPropagation();\n"},{"inicio":15324,"fonte":"      if (!input) return;\n"},{"inicio":15350,"fonte":"      let url = input.value.trim(); if (!url) return;\n"},{"inicio":15404,"fonte":"      if (!/^https?:\\/\\//i.test(url)) url = 'https://' + url;\n"},{"inicio":15466,"fonte":"      const frame = win.querySelector('.win-frame');\n"},{"inicio":15519,"fonte":"      if (frame) frame.src = url;\n"},{"inicio":15553,"fonte":"      input.value = url;\n      // atualiza tab salva\n"},{"inicio":15606,"fonte":"      try {\n"},{"inicio":15618,"fonte":"        const raw = localStorage.getItem(LS_TABS_PFX + win.id);\n"},{"inicio":15682,"fonte":"        if (raw) {\n"},{"inicio":15701,"fonte":"          const d = JSON.parse(raw);\n"},{"inicio":15738,"fonte":"          const idx = d.tabs.findIndex(t => t.id === d.activeId);\n"},{"inicio":15804,"fonte":"          if (idx >= 0) { d.tabs[idx].url = url; d.tabs[idx].title = url.replace(/^https?:\\/\\//,'').split('/')[0]; localStorage.setItem(LS_TABS_PFX + win.id, JSON.stringify(d)); }\n"},{"inicio":15984,"fonte":"        }\n      } catch (_) {}\n"},{"inicio":16015,"fonte":"      scheduleSave();\n"},{"inicio":16037,"fonte":"    });\n"},{"inicio":16045,"fonte":"    input?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.stopPropagation(); go?.click(); } });\n"},{"inicio":16156,"fonte":"    // touch no pointerdown\n"},{"inicio":16184,"fonte":"    win.addEventListener('pointerdown', () => {\n"},{"inicio":16232,"fonte":"      if (global.SessionLifecycle) global.SessionLifecycle.touch(win.id);\n"},{"inicio":16306,"fonte":"    }, { passive: true });\n  }\n"},{"inicio":16337,"fonte":"\n"},{"inicio":16338,"fonte":"  /* ═══════════════════════════════════════════════════════════\n"},{"inicio":16403,"fonte":"     4) OBSERVERS / HOOKS\n"},{"inicio":16429,"fonte":"     ═══════════════════════════════════════════════════════════ */\n"},{"inicio":16497,"fonte":"\n"},{"inicio":16498,"fonte":"  function observeStack() {\n"},{"inicio":16526,"fonte":"    if (!stack) return;\n    const mo = new MutationObserver(() => { scheduleSave(); pruneAudioState(); });\n"},{"inicio":16633,"fonte":"    mo.observe(stack, { childList: true, subtree: true, attributes: true, attributeFilter: ['class','id','data-state','data-audio'] });\n"},{"inicio":16769,"fonte":"  }\n"},{"inicio":16773,"fonte":"\n"},{"inicio":16774,"fonte":"  function hookCreateButton() {\n"},{"inicio":16806,"fonte":"    const btn = document.getElementById('openKobBtn');\n"},{"inicio":16861,"fonte":"    if (!btn || btn.dataset.persistHook === '1') return;\n"},{"inicio":16918,"fonte":"    btn.dataset.persistHook = '1';\n    btn.addEventListener('click', () => {\n"},{"inicio":16995,"fonte":"      setTimeout(scheduleSave, 300);\n"},{"inicio":17032,"fonte":"      setTimeout(() => { adoptSessions(); readAttr(); }, 400);\n"},{"inicio":17095,"fonte":"    }, { passive: true });\n"},{"inicio":17122,"fonte":"  }\n"},{"inicio":17126,"fonte":"\n"},{"inicio":17127,"fonte":"  function hookLastActiveSession() {\n"},{"inicio":17164,"fonte":"    document.addEventListener('pointerdown', function (e) {\n      const win = e.target.closest && e.target.closest('.session-window:not(.tab-switcher-overlay)');\n"},{"inicio":17326,"fonte":"      if (win) global.__lastActiveSessionId = win.id;\n"},{"inicio":17380,"fonte":"    }, { passive: true, capture: true });\n"},{"inicio":17422,"fonte":"\n"},{"inicio":17423,"fonte":"    // Contrato explícito: o core de abas emite mudança semântica;\n"},{"inicio":17490,"fonte":"    // a persistência global apenas captura o snapshot da Session Window.\n"},{"inicio":17564,"fonte":"    global.addEventListener('ifsw:tabs-change', function (event) {\n"},{"inicio":17631,"fonte":"      const id = event.detail && event.detail.sessionId;\n      if (!id || !document.getElementById(id)) return;\n"},{"inicio":17743,"fonte":"      scheduleSave();\n"},{"inicio":17765,"fonte":"    });\n"},{"inicio":17773,"fonte":"  }\n"},{"inicio":17777,"fonte":"\n"},{"inicio":17778,"fonte":"  /* ═══════════════════════════════════════════════════════════\n"},{"inicio":17843,"fonte":"     5) BOOT\n"},{"inicio":17856,"fonte":"     ═══════════════════════════════════════════════════════════ */\n\n"},{"inicio":17925,"fonte":"  function boot() {\n"},{"inicio":17945,"fonte":"    // 1) restaura sessions (após core ter rodado)\n"},{"inicio":17996,"fonte":"    setTimeout(() => {\n"},{"inicio":18019,"fonte":"      restoreSessions();\n"},{"inicio":18044,"fonte":"      adoptSessions();\n"},{"inicio":18067,"fonte":"      setTimeout(saveSessions, 120);\n"},{"inicio":18104,"fonte":"    }, 60);\n\n"},{"inicio":18117,"fonte":"    // 2) instala guard de áudio (depois do core — pra monkey-patch pegar as refs certas)\n"},{"inicio":18207,"fonte":"    setTimeout(installAudioGuard, 100);\n"},{"inicio":18247,"fonte":"\n"},{"inicio":18248,"fonte":"    // 3) observers + hooks\n"},{"inicio":18276,"fonte":"    observeStack();\n"},{"inicio":18296,"fonte":"    hookCreateButton();\n"},{"inicio":18320,"fonte":"    hookLastActiveSession();\n    readAttr();\n"},{"inicio":18365,"fonte":"\n"},{"inicio":18366,"fonte":"    // 4) poll de fallback (mediaSession + speech + attr)\n"},{"inicio":18424,"fonte":"    setInterval(() => {\n"},{"inicio":18448,"fonte":"      readMediaSession();\n"},{"inicio":18474,"fonte":"      readParentSpeech();\n"},{"inicio":18500,"fonte":"      readAttr();\n"},{"inicio":18518,"fonte":"    }, AUDIO_POLL_MS);\n\n"},{"inicio":18542,"fonte":"    // 5) salva no unload\n"},{"inicio":18568,"fonte":"    window.addEventListener('beforeunload', saveSessions);\n"},{"inicio":18627,"fonte":"    document.addEventListener('visibilitychange', () => {\n"},{"inicio":18685,"fonte":"      if (document.visibilityState === 'hidden') saveSessions();\n"},{"inicio":18750,"fonte":"    });\n"},{"inicio":18758,"fonte":"\n"},{"inicio":18759,"fonte":"    console.log('%c[persist+audio] override instalado', 'background:#0f0;color:#000;padding:2px 6px;border-radius:4px;font-weight:700');\n  }\n"},{"inicio":18900,"fonte":"\n"},{"inicio":18901,"fonte":"  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);\n"},{"inicio":18995,"fonte":"  else boot();\n"},{"inicio":19010,"fonte":"\n"},{"inicio":19011,"fonte":"  /* ═══════════════════════════════════════════════════════════\n"},{"inicio":19076,"fonte":"     6) API PÚBLICA (pra debug/manual)\n"},{"inicio":19115,"fonte":"     ═══════════════════════════════════════════════════════════ */\n  global.IFSWPersist = {\n"},{"inicio":19208,"fonte":"    save: saveSessions,\n"},{"inicio":19232,"fonte":"    restore: restoreSessions,\n"},{"inicio":19262,"fonte":"    clear() { try { localStorage.removeItem(LS_SESSIONS); } catch (_) {} },\n"},{"inicio":19338,"fonte":"    dump() { try { return JSON.parse(localStorage.getItem(LS_SESSIONS) || '[]'); } catch (_) { return []; } },\n"},{"inicio":19449,"fonte":"    /* áudio */\n"},{"inicio":19465,"fonte":"    setAudio(id, playing, source) { setAudio(id, playing, source || 'manual'); },\n"},{"inicio":19547,"fonte":"    isPlaying,\n    listAudio() { return [...audioState.entries()].map(([id, v]) => ({ id, ...v })); }\n"},{"inicio":19649,"fonte":"  };\n"},{"inicio":19654,"fonte":"})(window);"}]}


// ===== SCRIPT 45 / 62 =====

(() => {
  const library = document.getElementById('d7-folhas-do-runtime').content;
  const modules = JSON.parse(document.getElementById('d7-modulos-do-runtime').textContent);
  function readModule(name) {
    const chunks = modules[name];
    let offset = 0;
    return chunks.map(({inicio, fonte}) => {
      if (inicio !== offset) throw new Error('Trecho fora de ordem em ' + name);
      offset += fonte.length;
      return fonte;
    }).join('');
  }
  for (let i = 0; i < 13; i++) {
    const source = library.querySelector('[data-runtime-index="' + i + '"]');
    const style = source ? source.cloneNode(true) : document.createElement('style');
    if (!source) {
      style.dataset.runtimeModule = 'css';
      style.dataset.runtimeIndex = i;
      style.textContent = readModule('css-' + i);
    }
    document.head.appendChild(style);
  }
  for (let i = 0; i < 3; i++) {
    const script = document.createElement('script');
    script.dataset.runtimeModule = 'js';
    script.dataset.runtimeIndex = i;
    script.textContent = readModule('js-' + i);
    document.body.appendChild(script);
  }
})();


// ===== SCRIPT 46 / 62 =====
(function () {
  "use strict";
  if (window.__TL2_HEADER__) return;
  window.__TL2_HEADER__ = true;
  const A = { title: "TL_V2", text: "" };
  const LIM = 22;
  const short = (t) => {
    t = String(t || "").trim();
    return t.length > LIM ? t.slice(0, LIM - 1) + "…" : t;
  };
  function paint() {
    const t = document.getElementById("tl2-title-text");
    const h = document.getElementById("tl2-title-hint");
    if (t) t.textContent = short(A.title) || "TL_V2";
    if (h) h.textContent = A.text ? A.text.length + " ch" : "—";
    document.title = A.title ? A.title + " · TL_V2" : "TL_V2";
  }
  window.KOBActive = {
    get title() {
      return A.title;
    },
    get text() {
      return A.text;
    },
    set(title, text) {
      A.title = String(title || "TL_V2");
      if (text != null) A.text = String(text);
      paint();
      try {
        window.dispatchEvent(
          new CustomEvent("kob:active-changed", {
            detail: { title: A.title, text: A.text },
          }),
        );
      } catch (e) {}
    },
    doc(d) {
      if (!d) return;
      this.set(String(d.name || "").replace(/\.[^.]+$/, ""), d.content || "");
    },
  };
  function watchDocTitle() {
    const inp = document.getElementById("docTitle");
    if (!inp) return false;
    if (inp.__tl2Bound) return true;
    inp.__tl2Bound = "1";
    inp.addEventListener("input", () => {
      A.title = inp.value.trim() || "TL_V2";
      paint();
    });
    if (inp.value.trim()) A.title = inp.value.trim();
    paint();
    return true;
  }
  [300, 1200, 3e3].forEach((t) => setTimeout(watchDocTitle, t));
  if (typeof window.autoBuild === "function") {
    const orig = window.autoBuild;
    window.autoBuild = function (text) {
      const r = orig.apply(this, arguments);
      const t = String(text || "");
      const h1 = (t.match(/^\s*#\s+(.+)$/m) || [])[1] || "TL_V2";
      A.title = h1.replace(/\s+#+\s*$/, "").trim();
      A.text = t;
      paint();
      setTimeout(watchDocTitle, 60);
      return r;
    };
  }
  document.getElementById("tl2-header").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tl2]");
    if (b) {
      const act = b.dataset.tl2;
      if (act === "copy") {
        const md =
          typeof window.getCurrentMarkdown === "function"
            ? window.getCurrentMarkdown()
            : A.text || "";
        if (md)
          navigator.clipboard
            .writeText(md)
            .then(() => {
              window.toast && toast("Copiado");
            })
            .catch(() => {});
      }
      if (act === "download") {
        if (typeof window.exportMD === "function") window.exportMD();
      }
      if (act === "tts") {
        if (window.ACTIONS && typeof window.ACTIONS.tts === "function")
          window.ACTIONS.tts();
      }
      if (act === "music") {
        e.preventDefault();
        toggleTrack();
      }
      if (act === "track-import") {
        e.preventDefault();
        document.getElementById("tl2-track-file")?.click();
      }
      return;
    }
    if (e.target.closest("#tl2-cockpit")) {
      try {
        window.dispatchEvent(new CustomEvent("kob:cockpit:open"));
      } catch (err) {}
      window.toast && toast("Cockpit sonoro: aguarda Fase 2 (Soneto)");
      return;
    }
    if (e.target.closest("#tl2-title")) {
      const inp = document.getElementById("docTitle");
      if (inp) {
        inp.focus();
        inp.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }
  });
  const trackBtn = document.getElementById("tl2-track-toggle");
  const trackFile = document.getElementById("tl2-track-file");
  let trackPlaying = false;
  function paintTrackState(on) {
    trackPlaying = !!on;
    if (trackBtn) {
      trackBtn.classList.toggle("is-playing", trackPlaying);
      trackBtn.setAttribute("aria-pressed", String(trackPlaying));
      trackBtn.textContent = trackPlaying ? "Ⅱ" : "♫";
      trackBtn.title = trackPlaying
        ? "Pausar trilha (TTS e SFX continuam)"
        : "Ligar trilha";
    }
    const cb = document.getElementById("tl2-track");
    if (cb && cb.checked !== trackPlaying) cb.checked = trackPlaying;
  }
  function toggleTrack() {
    try {
      const mpc = window.KOBMPC;
      const isOn =
        mpc && typeof mpc.isPlaying === "function"
          ? mpc.isPlaying()
          : trackPlaying;
      if (isOn) {
        if (mpc && typeof mpc.stop === "function") mpc.stop();
        else window.dispatchEvent(new CustomEvent("kob:track:pause"));
        paintTrackState(false);
        window.toast && window.toast("Trilha pausada · voz e SFX continuam");
      } else {
        if (mpc && typeof mpc.play === "function") {
          Promise.resolve(mpc.play()).then(() =>
            paintTrackState(!!(mpc.isPlaying && mpc.isPlaying())),
          );
        } else {
          window.dispatchEvent(
            new CustomEvent("kob:track:request", {
              detail: { text: A.text, title: A.title, when: "now" },
            }),
          );
          paintTrackState(true);
        }
        window.toast && window.toast("Trilha ativada");
      }
    } catch (err) {
      console.warn("[TL2 track]", err);
      window.toast && window.toast("Não foi possível controlar a trilha");
    }
  }
  window.addEventListener("kob:track:state", (e) =>
    paintTrackState(!!(e.detail && e.detail.playing)),
  );
  window.addEventListener("kob:track:request", () =>
    setTimeout(() => {
      const mpc = window.KOBMPC;
      if (mpc && typeof mpc.isPlaying === "function")
        paintTrackState(mpc.isPlaying());
    }, 180),
  );
  window.addEventListener("kob:track:pause", () => {
    try {
      window.KOBMPC && window.KOBMPC.stop && window.KOBMPC.stop();
    } catch (e) {}
    paintTrackState(false);
  });
  if (trackFile)
    trackFile.addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        const data =
          parsed.kit || parsed.project || parsed.track || parsed.data || parsed;
        if (
          !data ||
          !Array.isArray(data.pads) ||
          data.pads.length !== 16 ||
          !data.patterns
        ) {
          throw new Error(
            "Este JSON não parece um projeto de trilha MPC com 16 pads e patterns A/B/C/D.",
          );
        }
        if (!window.KOBMPC || typeof window.KOBMPC.load !== "function") {
          throw new Error(
            "O motor MPC ainda não está pronto. Tente novamente.",
          );
        }
        if (window.KOBMPC.isPlaying && window.KOBMPC.isPlaying())
          window.KOBMPC.stop();
        const ok = window.KOBMPC.load(data);
        if (!ok) throw new Error("O MPC não conseguiu carregar esse JSON.");
        try {
          localStorage.setItem("tl2:track-json", JSON.stringify(data));
        } catch (err) {}
        try {
          localStorage.setItem("tl2:track-name", file.name);
        } catch (err) {}
        if (window.KOBActive)
          window.KOBActive.set(file.name.replace(/\.[^.]+$/, ""), A.text);
        paintTrackState(false);
        window.dispatchEvent(
          new CustomEvent("kob:track:loaded", {
            detail: { name: file.name, bpm: data.bpm || 108 },
          }),
        );
        window.toast && window.toast("Trilha-base importada: " + file.name);
      } catch (err) {
        console.error("[TL2 JSON import]", err);
        window.toast &&
          window.toast(
            "JSON não importado: " + (err.message || "formato inválido"),
          );
      } finally {
        e.target.value = "";
      }
    });
  try {
    const saved = localStorage.getItem("tl2:track-json");
    if (saved) {
      const data = JSON.parse(saved);
      if (data && Array.isArray(data.pads) && data.pads.length === 16) {
        const wait = () => {
          if (window.KOBMPC && typeof window.KOBMPC.load === "function") {
            try {
              window.KOBMPC.load(data);
            } catch (e) {}
          } else setTimeout(wait, 250);
        };
        setTimeout(wait, 300);
      }
    }
  } catch (e) {}
  const MODE_KEY = "tl2:mode";
  let mode = { narrate: false, sfx: false, track: false };
  try {
    Object.assign(mode, JSON.parse(localStorage.getItem(MODE_KEY) || "{}"));
  } catch (e) {}
  const paintMode = () => {
    ["narrate", "sfx", "track"].forEach((k) => {
      const cb = document.getElementById("tl2-" + k);
      if (cb) cb.checked = !!mode[k];
    });
  };
  ["narrate", "sfx", "track"].forEach((k) => {
    const cb = document.getElementById("tl2-" + k);
    if (cb)
      cb.addEventListener("change", () => {
        mode[k] = cb.checked;
        try {
          localStorage.setItem(MODE_KEY, JSON.stringify(mode));
        } catch (e) {}
        window.dispatchEvent(
          new CustomEvent("kob:mode-changed", { detail: { ...mode } }),
        );
        if (k === "track") {
          if (mode.track) toggleTrack();
          else {
            try {
              window.KOBMPC && window.KOBMPC.stop && window.KOBMPC.stop();
            } catch (err) {}
            paintTrackState(false);
          }
        }
      });
  });
  paintMode();
  window.KOBActiveMode = {
    get() {
      return { ...mode };
    },
  };
  paint();
  console.log("[TL2] header 2 + KOBActive prontos");
})();


// ===== SCRIPT 47 / 62 =====
(function(){"use strict";if(window.KOBTextEvents)return;function archNames(){const names=new Set;try{const V=window.KOBLLUX_VOICES||{};Object.keys(V).forEach(k=>{const n=V[k].name||k;names.add(String(n));if(V[k].id)names.add(String(V[k].id))})}catch(e){}try{(window.ARCHETYPES||[]).forEach(a=>{if(a.name)names.add(String(a.name));if(a.id)names.add(String(a.id))})}catch(e){}["Atlas","Nova","Vitalis","Pulse","Artemis","Serena","Kaos","Genus","Lumine","Solus","Rhea","Aion","KOBLLUX","Kodux","Bllue","Infodose"].forEach(n=>names.add(n));return Array.from(names).sort((a,b)=>b.length-a.length)}const ARCH_RE_CACHE={};function archRe(){const key=archNames().join("|");if(ARCH_RE_CACHE.key===key)return ARCH_RE_CACHE.re;const names=archNames().map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));const re=new RegExp("(?:^|[\\s\\[\\](){}<>|·—\\-:])("+names.join("|")+")(?:[\\s\\]\\[(){}<>|·—\\-:!?.,;]|$)","gi");ARCH_RE_CACHE.key=key;ARCH_RE_CACHE.re=re;ARCH_RE_CACHE.names=names;return re}const RX_BTN=/\[\[btn:([a-zA-Z0-9_\-:]+)(?:\|([^\]]+))?\]\]/g;const RX_LINK=/\[([^\]]+)\]\(action:([a-zA-Z0-9_\-:]+)\)/g;const RX_SFX=/\[\[sfx\|([^\]]+)\]\]/gi;const RX_SFX2=/SFX\s*[\/:\-—]\s*([^\n\]]+)/gi;const RX_BUG=/Documento\s+(?:gerado|convertido)\s+por\s+MD\s+Smart\s+Generator\s*\(?BUGAD[ÃA]O[^)\n]*\)?/i;function parse(md){let text=String(md||"");const events=[];let offsetCounter=0;const codeBlocks=[];text=text.replace(/(^|\n)(```[\s\S]*?```)(?=\n|$)/g,(m,pre,block)=>{codeBlocks.push(block);return pre+"\0CODE"+(codeBlocks.length-1)+"\0"});text=text.replace(RX_BTN,(m,action,label)=>{const ev={type:"action",action:action,label:label||action,offset:offsetCounter};events.push(ev);return""});text=text.replace(RX_LINK,(m,label,action)=>{events.push({type:"action",action:action,label:label,offset:offsetCounter});return""});text=text.replace(RX_SFX,(m,desc)=>{events.push({type:"sfx",desc:desc.trim(),offset:offsetCounter});return""});text=text.replace(/^(?:\s*)SFX\s*[\/:\-—]\s*(.+)$/gim,(m,desc)=>{events.push({type:"sfx",desc:desc.trim(),offset:offsetCounter});return""});archNames().sort((a,b)=>b.length-a.length).forEach(name=>{const esc=name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");const re=new RegExp("\\[\\[\\s*("+esc+")\\s*\\]\\]|\\[\\s*("+esc+")\\s*\\]|\\*\\*\\s*("+esc+")\\s*\\*\\*","gi");text=text.replace(re,(m,a,b,c,idx)=>{const arch=(a||b||c||name).toUpperCase();events.push({type:"arch",arch:arch,offset:offsetCounter+idx});return" "})});text=text.replace(RX_BUG,m=>{events.push({type:"track",when:"afterNarration",offset:offsetCounter});return""});text=text.replace(/\u0000CODE(\d+)\u0000/g,(_,i)=>codeBlocks[+i]||"");text=text.replace(/[ \t]+/g," ").replace(/\n{3,}/g,"\n\n").trim();events.sort((a,b)=>a.offset-b.offset);events.forEach(ev=>{if(ev.offset>text.length)ev.offset=text.length});return{text:text,events:events}}function cleanForTTS(s){let out=String(s||"");const names=archNames().slice().sort((a,b)=>b.length-a.length);names.forEach(name=>{const esc=name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");const re=new RegExp("\\[\\[\\s*"+esc+"\\s*\\]\\]|\\[\\s*"+esc+"\\s*\\]|\\*\\*\\s*"+esc+"\\s*\\*\\*","gi");out=out.replace(re," ")});out=out.replace(/\[\[(?:btn:[^\]]+|sfx\|[^\]]+)\]\]/gi," ");return out.replace(/\s{2,}/g," ").trim()}function dispatch(ev,ctx){ctx=ctx||{};try{if(ev.type==="arch"){window.dispatchEvent(new CustomEvent("kob:arch",{detail:{arch:ev.arch,origin:"text-events"}}))}if(ev.type==="sfx"){window.dispatchEvent(new CustomEvent("kob:sfx",{detail:{desc:ev.desc}}))}if(ev.type==="track"){window.dispatchEvent(new CustomEvent("kob:track:request",{detail:{when:ev.when,text:ctx.text,title:ctx.title}}))}if(ev.type==="action"){if(window.ACTIONS&&typeof window.ACTIONS[ev.action]==="function"){window.ACTIONS[ev.action]({dataset:{},textContent:ev.label})}window.dispatchEvent(new CustomEvent("kob:action",{detail:{action:ev.action,label:ev.label}}))}}catch(e){console.warn("[KOBTextEvents] dispatch",ev,e)}}window.KOBTextEvents={parse:parse,cleanForTTS:cleanForTTS,dispatch:dispatch,archNames:archNames};console.log("[TL2] KOBTextEvents pronto · "+archNames().length+" arquétipos")})();

// ===== SCRIPT 48 / 62 =====

(function(){
  'use strict';
  if(!('speechSynthesis' in window)) return;
  if(window.__TL2_TTS_REJECT__) return;
  window.__TL2_TTS_REJECT__ = true;

  const orig = speechSynthesis.speak.bind(speechSynthesis);
  speechSynthesis.speak = function(u){
    try{
      if(u instanceof SpeechSynthesisUtterance && u.text){
        const cleaned = window.KOBTextEvents.cleanForTTS(u.text);
        if(cleaned !== u.text) u.text = cleaned;
      }
    }catch(e){}
    return orig(u);
  };
  console.log('[TL2] TTS rejeitor de nomes de arquétipo ativo');
})();


// ===== SCRIPT 49 / 62 =====
(function(){"use strict";if(window.__TL2_TTS_MUSICAL__)return;window.__TL2_TTS_MUSICAL__=true;if(!("speechSynthesis"in window))return;var origSpeak=speechSynthesis.speak.bind(speechSynthesis);var RX_INLINE=/\[\[(?:sfx\|([^\]]+)|btn:[a-zA-Z0-9_\-:]+(?:\|[^\]]*)?)\]\]/gi;function buildArchRe(){try{if(window.KOBTextEvents&&typeof window.KOBTextEvents.archNames==="function"){var names=window.KOBTextEvents.archNames();if(names&&names.length){var escaped=names.map(function(n){return String(n).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")});return new RegExp("(?:^|[\\s\\[\\](){}<>|·—\\-:])(?:"+escaped.join("|")+")(?:[\\s\\]\\[(){}<>|·—\\-:!?.,;]|$)","gi")}}}catch(e){}return null}function detectArchs(text){var found=[];var seen={};var re=buildArchRe();if(!re||!text)return found;String(text).replace(re,function(m,name){var key=String(name).toUpperCase();if(!seen[key]){seen[key]=true;found.push(key)}return m});return found}function fireArchs(archs){if(!archs||!archs.length)return;archs.forEach(function(a,i){setTimeout(function(){try{window.dispatchEvent(new CustomEvent("kob:arch",{detail:{arch:a,origin:"tts-musical"}}))}catch(e){}try{if(window.KOBSonoro&&typeof window.KOBSonoro.transition==="function"){window.KOBSonoro.transition(a)}}catch(e){}},i*150)})}function fireSfx(desc){try{window.dispatchEvent(new CustomEvent("kob:sfx",{detail:{desc:desc}}))}catch(e){}try{if(window.KOBSonoro&&typeof window.KOBSonoro.sfx==="function"){window.KOBSonoro.sfx(desc)}}catch(e){}}speechSynthesis.speak=function(u){try{if(u&&u instanceof SpeechSynthesisUtterance&&typeof u.text==="string"&&u.text){var raw=u.text;var archs=detectArchs(raw);var hasSfx=/\[\[sfx\|[^\]]+\]\]/.test(raw);if(archs.length){fireArchs(archs);if(!hasSfx){console.log("[TTS Musical] Sem SFX explícito — melodia do arquétipo ativa")}}var sfxPoints=[];var clean="";var last=0;var m;RX_INLINE.lastIndex=0;while((m=RX_INLINE.exec(raw))!==null){clean+=raw.slice(last,m.index);if(m[1]!==undefined&&m[1]!==null){var frac=m.index/Math.max(1,raw.length);sfxPoints.push({desc:String(m[1]).trim(),frac:frac,fired:false,timer:null})}last=RX_INLINE.lastIndex}clean+=raw.slice(last);u.text=clean;if(sfxPoints.length){var rate=u.rate&&u.rate>0?Number(u.rate):1;var prevBoundary=u.onboundary;var prevEnd=u.onend;var prevError=u.onerror;var targetsComputed=false;var finalLen=0;function fireIfDue(charIndex){for(var k=0;k<sfxPoints.length;k++){var p=sfxPoints[k];if(!p.fired&&charIndex>=Math.round(p.frac*finalLen)){p.fired=true;if(p.timer){clearTimeout(p.timer);p.timer=null}fireSfx(p.desc)}}}u.onboundary=function(ev){try{if(!targetsComputed){finalLen=u.text&&u.text.length?u.text.length:clean.length;targetsComputed=true}var ci=ev&&typeof ev.charIndex==="number"?ev.charIndex:-1;if(ci>=0)fireIfDue(ci)}catch(e){}if(prevBoundary){try{prevBoundary.call(u,ev)}catch(e){}}};function clearAllTimers(){for(var k=0;k<sfxPoints.length;k++){if(sfxPoints[k].timer){clearTimeout(sfxPoints[k].timer);sfxPoints[k].timer=null}}}u.onend=function(ev){clearAllTimers();for(var k=0;k<sfxPoints.length;k++){var p=sfxPoints[k];if(!p.fired){p.fired=true;fireSfx(p.desc)}}if(prevEnd){try{prevEnd.call(u,ev)}catch(e){}}};u.onerror=function(ev){clearAllTimers();if(prevError){try{prevError.call(u,ev)}catch(e){}}};var estTotalMs=Math.max(800,Math.round(clean.length*80/rate));for(var k2=0;k2<sfxPoints.length;k2++){(function(point){var atMs=Math.round(point.frac*estTotalMs)+200;point.timer=setTimeout(function(){if(!point.fired){point.fired=true;point.timer=null;fireSfx(point.desc)}},atMs)})(sfxPoints[k2])}}}}catch(e){try{console.warn("[tl2-tts-musical]",e)}catch(e2){}}return origSpeak(u)};console.log("[TL2] ✅ TTS Musical ativo — sem auto-trilha, SFX limpo, fallback de melodia")})();

// ===== SCRIPT 50 / 62 =====

// Liga KOBTextEvents aos motores de áudio quando eles existirem.
// Na Fase 1 só loga; na Fase 2 (Soneto) e Fase 3 (MPC) vira real.
(function(){
  'use strict';
  window.addEventListener('kob:arch', (e)=>{
    const a = e.detail && e.detail.arch;
    if(!a) return;
    // Soneto (Fase 2)
    if(window.KOBSonoro && typeof window.KOBSonoro.transition === 'function'){
      try{ window.KOBSonoro.transition(a); }catch(err){ console.warn('[tl2 bridge] soneto', err); }
    } else {
      console.debug('[tl2 bridge] arch', a, '— Soneto ainda não conectado');
    }
  });
  window.addEventListener('kob:sfx', (e)=>{
    const d = e.detail && e.detail.desc;
    if(window.KOBSonoro && typeof window.KOBSonoro.sfx === 'function'){
      try{ window.KOBSonoro.sfx(d); }catch(err){}
    } else {
      console.debug('[tl2 bridge] sfx', d, '— motor ainda não conectado');
    }
  });
  window.addEventListener('kob:track:request', (e)=>{
    if(window.KOBMPC && typeof window.KOBMPC.loadPreset === 'function'){
      try{ window.KOBMPC.loadPreset(e.detail); }catch(err){}
    } else {
      console.debug('[tl2 bridge] track', e.detail, '— MPC ainda não conectado');
    }
  });
})();


// ===== SCRIPT 51 / 62 =====
(function(){"use strict";if(window.__TL2_SONORO__)return;window.__TL2_SONORO__=true;window.KOBLoadTone=window.KOBLoadTone||function(){let p=null;function wait(res,t){if(typeof Tone!=="undefined"&&Tone)return res(Tone);if(t<=0)return res(null);setTimeout(()=>wait(res,t-1),100)}return function(){if(typeof Tone!=="undefined"&&Tone)return Promise.resolve(Tone);if(p)return p;p=new Promise(res=>{const el=document.getElementById("kob-tone-inline");const code=el?el.textContent||"":"";if(code&&code.length>1e3){try{const u=URL.createObjectURL(new Blob([code],{type:"application/javascript"}));const s=document.createElement("script");s.src=u;s.onload=()=>{URL.revokeObjectURL(u);wait(res,30)};s.onerror=()=>{p=null;res(null)};document.head.appendChild(s);return}catch(e){}}const s2=document.createElement("script");s2.src="https://cdnjs.cloudflare.com/ajax/libs/tone/14.8.49/Tone.min.js";s2.onload=()=>wait(res,30);s2.onerror=()=>{p=null;res(null)};document.head.appendChild(s2)});return p}}();const MODES={ionian:[0,2,4,5,7,9,11],dorian:[0,2,3,5,7,9,10],phrygian:[0,1,3,5,7,8,10],lydian:[0,2,4,6,7,9,11],mixolydian:[0,2,4,5,7,9,10],aeolian:[0,2,3,5,7,8,10],locrian:[0,1,3,5,6,8,10],harmMinor:[0,2,3,5,7,8,11],pentMaj:[0,2,4,7,9],pentMin:[0,3,5,7,10],wholetone:[0,2,4,6,8,10],blues:[0,3,5,6,7,10],hirajoshi:[0,2,3,7,8]};const ARCH_MUSIC={ATLAS:["dorian","triangle",.55],NOVA:["lydian","sine",.6],VITALIS:["mixolydian","triangle",.45],PULSE:["pentMin","square",.3],ARTEMIS:["aeolian","sine",.65],SERENA:["pentMaj","sine",.7],KAOS:["phrygian","triangle",.6],GENUS:["harmMinor","sine",.59],LUMINE:["ionian","triangle",.5],SOLUS:["hirajoshi","sine",.8],RHEA:["mixolydian","sine",.55],AION:["harmMinor","sine",.7],KODUX:["phrygian","sawtooth",.47],BLLUE:["blues","triangle",.5],JESUS:["ionian","sine",.75],KOBLLUX:["dorian","triangle",.5],INFODOSE:["mixolydian","sine",.55]};const TONIC={ATLAS:0,NOVA:0,VITALIS:0,PULSE:-1,ARTEMIS:-1,SERENA:0,KAOS:-2,GENUS:-1,LUMINE:0,SOLUS:-1,RHEA:0,AION:-1,KODUX:-2,BLLUE:-1,JESUS:0,KOBLLUX:0,INFODOSE:0};const BASE_MIDI=57;const mtof=m=>440*Math.pow(2,(m-69)/12);let audio={ready:false,reverb:null,delay:null,limiter:null,transitionSynth:null,sfx:{},bpm:120,rev:.5};async function init(){if(audio.ready)return true;await window.KOBLoadTone();if(typeof Tone==="undefined")return false;try{await Tone.start()}catch(e){}try{audio.limiter=new Tone.Limiter(-2).toDestination();audio.reverb=new Tone.Reverb({decay:2.8,wet:audio.rev}).connect(audio.limiter);audio.delay=new Tone.FeedbackDelay("8n",.28).connect(audio.reverb);audio.transitionSynth=new Tone.PolySynth(Tone.Synth,{oscillator:{type:"triangle"},envelope:{attack:.02,decay:.25,sustain:.15,release:.9}}).connect(audio.delay);audio.transitionSynth.volume.value=-8;audio.sfx.bubble=new Tone.Synth({oscillator:{type:"sine"},envelope:{attack:.01,decay:.15,sustain:0,release:.2}}).connect(audio.reverb);audio.sfx.crystal=new Tone.PolySynth(Tone.FMSynth,{harmonicity:3,modulationIndex:6,envelope:{attack:.005,decay:.4,sustain:0,release:1.2}}).connect(audio.reverb);audio.sfx.impact=new Tone.MembraneSynth({pitchDecay:.05,octaves:4,envelope:{attack:.001,decay:.3,sustain:0,release:.4}}).connect(audio.limiter);audio.sfx.noise=new Tone.NoiseSynth({noise:{type:"white"},envelope:{attack:.001,decay:.2,sustain:0,release:.3}}).connect(audio.reverb);audio.sfx.portal=new Tone.Synth({oscillator:{type:"sawtooth"},envelope:{attack:.15,decay:.4,sustain:.2,release:.8}}).connect(audio.delay);try{Tone.Transport.bpm.value=audio.bpm}catch(e){}audio.ready=true;return true}catch(e){console.warn("[KOBSonoro] init",e);return false}}async function transition(arch){if(!await init())return;const a=String(arch||"KOBLLUX").toUpperCase();const am=ARCH_MUSIC[a]||ARCH_MUSIC.KOBLLUX;const iv=MODES[am[0]]||MODES.dorian;const oc=(TONIC[a]||0)*12;const root=BASE_MIDI+oc;const notes=[root,root+iv[2],root+iv[4],root+12];const now=Tone.now();try{audio.transitionSynth.releaseAll(now);notes.forEach((n,i)=>audio.transitionSynth.triggerAttackRelease(mtof(n),.18,now+i*.1))}catch(e){}if(audio.reverb&&audio.reverb.wet)audio.reverb.wet.rampTo(am[2]||.5,.3)}async function sfx(desc){if(!await init())return;const d=String(desc||"").toLowerCase();const now=Tone.now();try{if(/bolha|bubble|gota|pingo/.test(d)){const base=600+Math.random()*400;audio.sfx.bubble.triggerAttackRelease(base,.12,now);audio.sfx.bubble.triggerAttackRelease(base*1.5,.1,now+.08)}else if(/cristal|crystal|vidro|sino/.test(d)){[800,1200,1600].forEach((f,i)=>audio.sfx.crystal.triggerAttackRelease(f,.3,now+i*.04))}else if(/impacto|impact|pancada|batida|thud|boom/.test(d)){audio.sfx.impact.triggerAttackRelease("C1",.2,now)}else if(/sopro|whoosh|ruído|noise|ventania/.test(d)){audio.sfx.noise.triggerAttackRelease(.25,now)}else if(/portal|transição|transition|reverso|reverse/.test(d)){audio.sfx.portal.frequency.cancelScheduledValues(now);audio.sfx.portal.frequency.setValueAtTime(200,now);audio.sfx.portal.frequency.exponentialRampToValueAtTime(1800,now+.5);audio.sfx.portal.triggerAttackRelease("A3",.4,now)}else{audio.sfx.bubble.triggerAttackRelease(800,.1,now);audio.sfx.bubble.triggerAttackRelease(1200,.1,now+.08)}}catch(e){}}function cockpit(){let p=document.getElementById("tl2-sonoro-cockpit");if(!p){p=document.createElement("div");p.id="tl2-sonoro-cockpit";p.style.cssText="position:fixed;bottom:16px;left:16px;z-index:9995;width:min(300px,90vw);background:rgba(8,10,20,.96);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:12px;font:600 .72rem/1.4 ui-monospace,monospace;color:#e8ecf6;backdrop-filter:blur(16px);box-shadow:0 20px 60px rgba(0,0,0,.6);display:none";p.innerHTML=`\n        <div style="display:flex;justify-content:space-between;margin-bottom:8px">\n          <span style="color:#78e3ff;letter-spacing:.14em">🎼 SONETO · COCKPIT</span>\n          <button data-cp-close style="background:none;border:0;color:inherit;font-size:16px;cursor:pointer;padding:0 4px">×</button>\n        </div>\n        <div style="display:flex;flex-direction:column;gap:8px">\n          <label>BPM <span data-cp-bpm-v>${audio.bpm}</span>\n            <input type="range" data-cp="bpm" min="60" max="180" value="${audio.bpm}" style="width:100%">\n          </label>\n          <label>Reverb <span data-cp-rev-v>${Math.round(audio.rev*100)}%</span>\n            <input type="range" data-cp="reverb" min="0" max="100" value="${Math.round(audio.rev*100)}" style="width:100%">\n          </label>\n          <div style="display:flex;gap:6px">\n            <button data-cp-test="trans" style="flex:1;background:rgba(120,227,255,.15);border:1px solid #78e3ff;color:#78e3ff;border-radius:8px;padding:6px;font:inherit;cursor:pointer">Transição</button>\n            <button data-cp-test="sfx" style="flex:1;background:rgba(255,120,200,.15);border:1px solid #ff78c8;color:#ff78c8;border-radius:8px;padding:6px;font:inherit;cursor:pointer">SFX</button>\n          </div>\n          <div style="font-size:.62rem;opacity:.55;text-align:center">Testes: transição usa o arquétipo do título; SFX toca "bolha cristalina".</div>\n        </div>`;document.body.appendChild(p);p.addEventListener("click",e=>{if(e.target.matches("[data-cp-close]")){p.style.display="none";return}const t=e.target.dataset.cpTest;if(t==="trans")transition(window.KOBActive&&window.KOBActive.title||"KOBLLUX");if(t==="sfx")sfx("bolha cristalina ascendente")});p.addEventListener("input",e=>{const k=e.target.dataset.cp;if(!k)return;const v=Number(e.target.value);if(k==="bpm"){audio.bpm=v;try{Tone.Transport.bpm.value=v}catch(_){}p.querySelector("[data-cp-bpm-v]").textContent=v}if(k==="reverb"){audio.rev=v/100;if(audio.reverb&&audio.reverb.wet)audio.reverb.wet.rampTo(audio.rev,.1);p.querySelector("[data-cp-rev-v]").textContent=v+"%"}})}p.style.display=p.style.display==="block"?"none":"block"}window.KOBSonoro={init:init,transition:transition,sfx:sfx,cockpit:cockpit,toggleCockpit:cockpit,playText:async(text,title)=>{if(window.KOBMPC&&typeof window.KOBMPC.playText==="function"){return window.KOBMPC.playText(text,title)}await transition((title||"KOBLLUX").toUpperCase());return false},isPlaying:()=>!!(window.KOBMPC&&window.KOBMPC.isPlaying&&window.KOBMPC.isPlaying()),get profile(){return null},get bpm(){return audio.bpm},set bpm(v){audio.bpm=v;try{Tone.Transport.bpm.value=v}catch(e){}}};window.addEventListener("kob:cockpit:open",cockpit);console.log("[TL2] KOBSonoro Lite pronto")})();

// ===== SCRIPT 52 / 62 =====
(function(){"use strict";if(window.__TL2_TEXT_BRIDGE__)return;window.__TL2_TEXT_BRIDGE__=true;if(window.KOBTextEvents&&window.KOBTextEvents.cleanForTTS){const orig=window.KOBTextEvents.cleanForTTS;window.KOBTextEvents.cleanForTTS=function(s){let out=orig(s);out=out.replace(/^#+\s+/gm,"").replace(/\*\*([^*]+)\*\*/g,"$1").replace(/\*([^*]+)\*/g,"$1").replace(/`([^`]+)`/g,"$1").replace(/^>\s?/gm,"").replace(/^[-*+]\s+/gm,"").replace(/^\d+\.\s+/gm,"").replace(/\[([^\]]+)\]\([^)]+\)/g,"$1");return out.replace(/\s{2,}/g," ").trim()}}let currentEvents=[];let currentCleanText="";function parse(text){if(!text||!window.KOBTextEvents)return;try{const parsed=window.KOBTextEvents.parse(text);currentEvents=parsed.events||[];currentCleanText=parsed.text||"";if(window.KOBActive)window.KOBActive.parsed={text:currentCleanText,events:currentEvents};console.debug("[TextBridge] "+currentEvents.length+" eventos · "+currentCleanText.length+" chars limpos")}catch(e){console.warn("[TextBridge]",e)}}window.addEventListener("kob:active-changed",e=>{const text=e.detail&&e.detail.text;if(text)parse(text)});let dispatchedThisRun=false;if("speechSynthesis"in window){const orig=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=function(u){if(u instanceof SpeechSynthesisUtterance){dispatchedThisRun=false;const onEnd=u.onend;u.onend=function(ev){if(onEnd)onEnd.call(u,ev);setTimeout(()=>{if(!speechSynthesis.speaking&&!speechSynthesis.pending&&!dispatchedThisRun){dispatchedThisRun=true;const tracks=currentEvents.filter(e=>e.type==="track");tracks.forEach(ev=>{try{window.KOBTextEvents.dispatch(ev,{text:currentCleanText,title:window.KOBActive&&window.KOBActive.title})}catch(err){}})}},350)}}return orig(u)}}window.KOBTextBridge={parse:parse,get events(){return currentEvents.slice()},get cleanText(){return currentCleanText},dispatchArch(arch){window.KOBTextEvents&&window.KOBTextEvents.dispatch({type:"arch",arch:arch},{})},dispatchSfx(desc){window.KOBTextEvents&&window.KOBTextEvents.dispatch({type:"sfx",desc:desc},{})},dispatchAll(){currentEvents.forEach(ev=>{try{window.KOBTextEvents.dispatch(ev,{text:currentCleanText,title:window.KOBActive&&window.KOBActive.title})}catch(e){}})}};console.log("[TL2] TextBridge pronto")})();

// ===== SCRIPT 53 / 62 =====
(function(){"use strict";if(window.__TL2_MPC__)return;window.__TL2_MPC__=true;const mtof=m=>440*Math.pow(2,(m-69)/12);const loadTone=()=>window.KOBLoadTone?window.KOBLoadTone():Promise.resolve(typeof Tone!=="undefined"?Tone:null);const S={pads:[],patterns:{A:[],B:[],C:[],D:[]},noteMap:{A:{},B:{},C:{},D:{}},song:{order:["A","B","A","C"],reps:2},bpm:108,swing:0,currentPattern:"A",masterFX:{drive:0,driveOn:false,chorusWet:0,chorusOn:false,delayWet:0,delayFb:.3,delayOn:false,reverbWet:0,reverbDecay:2.5,reverbOn:false,filterCutoff:2e4},v8:{velocity:{},silence:{enabled:false,amount:"beat",tail:true}},v83:{tension:{enabled:false,scale:1,bias:"start"},fills:{enabled:false,len:4,rise:true}},v9:{enabled:false,N_bars:4,f_start:350,f_end:18e3,Q:1.5,G_base:.4,G_peak:.9,quadraturePeriod:4,targetQuadratures:["D"]}};let A={ready:false,gain:null,filter:null,dist:null,chorus:null,delay:null,reverb:null};let padVoices=[];let playing=false;let stepCounter=0;function P(name,cls,midi,opts){return Object.assign({name:name,class:cls,midi:midi,gate:.3,synthType:"subtractive",wave:"sine",harmonics:[1,.5,.3,.2,.1],noiseType:"white",fmRatio:2,fmIndex:5,filter:{type:"lowpass",cutoff:2e3,res:1,envAmount:0},ampEnv:{a:.001,d:.2,s:0,r:.1},filterEnv:{a:.001,d:.1,s:0,r:.1},pitchEnv:{amount:0,time:.05},click:{enabled:false,level:.5,decay:.015,filterFreq:3e3},volume:.85,mute:false},opts||{})}function defaultPreset(){const pads=[P("KICK","pad-kick",36,{wave:"sine",pitchEnv:{amount:24,time:.05},filter:{type:"lowpass",cutoff:1200,res:1,envAmount:1500},ampEnv:{a:.001,d:.35,s:0,r:.12},click:{enabled:true,level:.65,decay:.012,filterFreq:3500}}),P("SNARE","pad-snare",48,{wave:"triangle",filter:{type:"bandpass",cutoff:1800,res:2,envAmount:800},ampEnv:{a:.001,d:.16,s:0,r:.08},click:{enabled:true,level:.9,decay:.14,filterFreq:1800}}),P("HAT CL","pad-hat",72,{synthType:"noise",filter:{type:"highpass",cutoff:8e3,res:1,envAmount:0},ampEnv:{a:.001,d:.05,s:0,r:.02}}),P("HAT OP","pad-hat",72,{synthType:"noise",gate:.4,filter:{type:"highpass",cutoff:6500,res:1,envAmount:0},ampEnv:{a:.001,d:.4,s:0,r:.3}}),P("CLAP","pad-snare",52,{synthType:"noise",filter:{type:"bandpass",cutoff:1500,res:3,envAmount:0},ampEnv:{a:.001,d:.15,s:0,r:.1}}),P("PERC 1","pad-perc",55,{wave:"triangle",pitchEnv:{amount:12,time:.03},filter:{type:"bandpass",cutoff:2e3,res:4,envAmount:0},ampEnv:{a:.001,d:.12,s:0,r:.08}}),P("PERC 2","pad-perc",67,{synthType:"fm",fmRatio:3.5,fmIndex:8,filter:{type:"bandpass",cutoff:3e3,res:2,envAmount:0},ampEnv:{a:.001,d:.1,s:0,r:.06}}),P("CONTRA","pad-kick",28,{wave:"sine",pitchEnv:{amount:12,time:.06},filter:{type:"lowpass",cutoff:400,res:1,envAmount:0},ampEnv:{a:.001,d:.5,s:0,r:.2}}),P("BASS","pad-bass",36,{wave:"sawtooth",gate:.4,filter:{type:"lowpass",cutoff:600,res:4,envAmount:2500},ampEnv:{a:.005,d:.3,s:.3,r:.2}}),P("LEAD","pad-lead",60,{synthType:"fm",fmRatio:2,fmIndex:6,gate:.5,filter:{type:"lowpass",cutoff:4e3,res:2,envAmount:2e3},ampEnv:{a:.02,d:.4,s:.5,r:.4}}),P("KICK 2","pad-kick",34,{wave:"sine",gate:.4,pitchEnv:{amount:30,time:.06},filter:{type:"lowpass",cutoff:900,res:1,envAmount:2e3},ampEnv:{a:.001,d:.4,s:0,r:.15},click:{enabled:true,level:.75,decay:.015,filterFreq:4500}}),P("SNARE 2","pad-snare",50,{wave:"triangle",filter:{type:"bandpass",cutoff:2200,res:2,envAmount:1e3},ampEnv:{a:.001,d:.2,s:0,r:.1},click:{enabled:true,level:.85,decay:.18,filterFreq:2500}}),P("HAT TIGHT","pad-hat",74,{synthType:"noise",gate:.04,filter:{type:"highpass",cutoff:9500,res:2,envAmount:0},ampEnv:{a:.001,d:.03,s:0,r:.015}}),P("RIM","pad-perc",64,{synthType:"fm",fmRatio:5,fmIndex:4,gate:.08,filter:{type:"bandpass",cutoff:3500,res:3,envAmount:0},ampEnv:{a:.001,d:.06,s:0,r:.04}}),P("BASS 2","pad-bass",33,{synthType:"additive",harmonics:[1,.7,.4,.2,.1],gate:.4,filter:{type:"lowpass",cutoff:800,res:3,envAmount:2e3},ampEnv:{a:.005,d:.3,s:.4,r:.2}}),P("LEAD 2","pad-lead",67,{wave:"sawtooth",gate:.4,filter:{type:"lowpass",cutoff:3e3,res:6,envAmount:3e3},ampEnv:{a:.01,d:.3,s:.4,r:.3}})];const empty=()=>Array.from({length:16},()=>Array(16).fill(0));const A_=empty(),B_=empty(),C_=empty(),D_=empty();[0,4,8,12].forEach(s=>A_[0][s]=1);[4,12].forEach(s=>A_[1][s]=1);[0,2,4,6,8,10,12,14].forEach(s=>A_[2][s]=1);[0,8].forEach(s=>A_[8][s]=1);[0,4,8,12].forEach(s=>B_[0][s]=1);[4,12].forEach(s=>B_[1][s]=1);[0,2,4,6,8,10,12,14].forEach(s=>B_[2][s]=1);[2,6,10,14].forEach(s=>B_[3][s]=1);[0,8].forEach(s=>B_[8][s]=1);[0,4,8,12,14].forEach(s=>C_[0][s]=1);[4,12].forEach(s=>C_[1][s]=1);[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].forEach(s=>C_[2][s]=1);[0,8].forEach(s=>C_[8][s]=1);[4,12].forEach(s=>C_[9][s]=1);[0,8].forEach(s=>D_[0][s]=1);[0,4,8,12].forEach(s=>D_[2][s]=1);[4,12].forEach(s=>D_[9][s]=1);return{pads:pads,patterns:{A:A_,B:B_,C:C_,D:D_},song:{order:["A","B","A","C"],reps:2},bpm:108,currentPattern:"A",masterFX:{filterCutoff:2e4,reverbOn:true,reverbWet:.28,reverbDecay:2.8,delayOn:false,chorusOn:false,driveOn:false}}}class PadVoice{constructor(pad){this.pad=pad;this.build()}build(){this.dispose();const p=this.pad;this.out=new Tone.Gain(p.mute?0:p.volume!=null?p.volume:.85).connect(A.gain);this.filter=new Tone.Filter({type:p.filter.type||"lowpass",frequency:p.filter.cutoff||2e3,Q:p.filter.res||1,rolloff:-24}).connect(this.out);this.ampEnv=new Tone.AmplitudeEnvelope({attack:p.ampEnv.a||.001,decay:p.ampEnv.d||.2,sustain:p.ampEnv.s||0,release:p.ampEnv.r||.1}).connect(this.filter);if(p.synthType==="fm")this.osc=new Tone.FMOscillator({type:"sine",modulationType:"sine",harmonicity:p.fmRatio||2,modulationIndex:p.fmIndex||5}).connect(this.ampEnv).start();else if(p.synthType==="additive")this.osc=new Tone.Oscillator({type:"custom",partials:p.harmonics||[1,.5,.3,.2,.1]}).connect(this.ampEnv).start();else if(p.synthType==="noise")this.osc=new Tone.Noise({type:p.noiseType||"white"}).connect(this.ampEnv).start();else this.osc=new Tone.Oscillator({type:p.wave||"sawtooth"}).connect(this.ampEnv).start();if(p.click&&p.click.enabled){this.clickFilter=new Tone.Filter({type:"highpass",frequency:p.click.filterFreq||3e3,Q:1}).connect(this.out);this.clickSynth=new Tone.NoiseSynth({noise:{type:"white"},envelope:{attack:.001,decay:p.click.decay||.015,sustain:0,release:.005}}).connect(this.clickFilter);this.clickSynth.volume.value=Tone.gainToDb(p.click.level||.5)}}trigger(time,vel,midiOverride){const p=this.pad,gate=p.gate||.3;const midi=midiOverride!=null?midiOverride:p.midi;if(this.osc.frequency){const f0=mtof(midi);if(p.pitchEnv&&p.pitchEnv.amount>0){const fPeak=f0*Math.pow(2,p.pitchEnv.amount/12);this.osc.frequency.cancelScheduledValues(time);this.osc.frequency.setValueAtTime(fPeak,time);this.osc.frequency.exponentialRampToValueAtTime(f0,time+(p.pitchEnv.time||.05))}else{this.osc.frequency.cancelScheduledValues(time);this.osc.frequency.setValueAtTime(f0,time)}}this.ampEnv.triggerAttackRelease(gate,time,Math.min(1.5,vel||1));if(this.clickSynth)this.clickSynth.triggerAttackRelease(p.click.decay||.015,time)}dispose(){[this.osc,this.ampEnv,this.filter,this.clickSynth,this.clickFilter,this.out].forEach(n=>n&&n.dispose&&n.dispose());this.osc=this.ampEnv=this.filter=this.clickSynth=this.clickFilter=this.out=null}}async function init(){if(A.ready)return true;await loadTone();if(typeof Tone==="undefined")return false;try{await Tone.start()}catch(e){}try{A.gain=new Tone.Gain(.7);A.filter=new Tone.Filter({frequency:S.masterFX.filterCutoff||2e4,type:"lowpass",Q:.5,rolloff:-12});A.dist=new Tone.Distortion({distortion:S.masterFX.drive||0,wet:S.masterFX.driveOn?1:0});A.chorus=new Tone.Chorus({frequency:1.5,delayTime:3.5,depth:.7,wet:S.masterFX.chorusOn?S.masterFX.chorusWet:0});A.chorus.start();A.delay=new Tone.FeedbackDelay({delayTime:60/(S.bpm||108)/2,feedback:S.masterFX.delayFb||.3,wet:S.masterFX.delayOn?S.masterFX.delayWet:0});A.reverb=new Tone.Reverb({decay:S.masterFX.reverbDecay||2.5,wet:S.masterFX.reverbOn?S.masterFX.reverbWet:0});const lim=new Tone.Limiter(-1);A.gain.chain(A.filter,A.dist,A.chorus,A.delay,A.reverb,lim);lim.toDestination();padVoices=S.pads.map(p=>new PadVoice(p));A.ready=true;return true}catch(e){console.warn("[KOBMPC] init",e);return false}}function stop(){if(!playing)return;try{Tone.Transport.stop();Tone.Transport.cancel()}catch(e){}playing=false;stepCounter=0;window.dispatchEvent(new CustomEvent("kob:track:state",{detail:{playing:false}}))}async function play(){if(playing)return;if(!await init())return;try{Tone.Transport.cancel();Tone.Transport.bpm.value=S.bpm||108}catch(e){}Tone.Transport.position=0;stepCounter=0;Tone.Transport.scheduleRepeat(time=>{const step=stepCounter%16;const bar=Math.floor(stepCounter/16);let key=S.currentPattern;if(S.song.order&&S.song.order.length){const reps=S.song.reps||1;const idx=Math.floor(bar/reps)%S.song.order.length;key=S.song.order[idx]}const row=S.patterns[key];if(row){const nmRow=S.noteMap[key]||{};for(let i=0;i<Math.min(16,row.length);i++){if(row[i]&&row[i][step]>0){const voice=padVoices[i];if(voice){const cell=row[i][step];const vel=cell===2?.95:.72;const mo=nmRow[i]&&nmRow[i][step]!=null?nmRow[i][step]:null;try{voice.trigger(time,vel,mo)}catch(e){}}}}}stepCounter++},"16n");Tone.Transport.start("+0.1");playing=true;window.dispatchEvent(new CustomEvent("kob:track:state",{detail:{playing:true}}))}function load(json){if(!json)return false;try{if(json.pads&&json.pads.length===16)S.pads=JSON.parse(JSON.stringify(json.pads));if(json.patterns){S.patterns=JSON.parse(JSON.stringify(json.patterns));["A","B","C","D"].forEach(k=>{if(!S.patterns[k])S.patterns[k]=Array.from({length:16},()=>Array(16).fill(0))})}if(json.notes)S.noteMap=JSON.parse(JSON.stringify(json.notes));if(json.song)S.song=Object.assign(S.song,json.song);if(json.bpm)S.bpm=json.bpm;if(json.swing!=null)S.swing=json.swing;if(json.currentPattern)S.currentPattern=json.currentPattern;if(json.masterFX)S.masterFX=Object.assign(S.masterFX,json.masterFX);if(A.ready){padVoices.forEach(v=>v&&v.dispose&&v.dispose());padVoices=S.pads.map(p=>new PadVoice(p))}return true}catch(e){console.warn("[KOBMPC] load",e);return false}}function loadDefault(){return load(defaultPreset())}loadDefault();window.KOBMPC={init:init,load:load,loadPreset:load,loadDefault:loadDefault,play:play,stop:stop,playText:async(text,title)=>{await play();return true},isPlaying:()=>playing,get state(){return S},get playing(){return playing}};window.addEventListener("kob:track:request",e=>{if(!playing){play()}window.toast&&toast("🎵 MPC tocando ("+S.bpm+" BPM)")});console.log("[TL2] KOBMPC engine pronto · "+S.pads.length+" pads · preset default house")})();

// ===== SCRIPT 54 / 62 =====
(function(){"use strict";if(window.__TL2_INTERATIVO__)return;window.__TL2_INTERATIVO__=true;const $=(s,r=document)=>r.querySelector(s);const toast=window.toast||(m=>{try{console.log("[toast]",m)}catch(e){}});let masterVol=.8;function applyVol(){try{if(typeof Tone!=="undefined"&&Tone&&Tone.Master){Tone.Master.volume.rampTo(Tone.gainToDb(masterVol),.1)}}catch(e){}}window.__setMasterVol=v=>{masterVol=Math.max(0,Math.min(1.5,v));applyVol()};window.__getMasterVol=()=>masterVol;const RX_TOKEN=/\[\[(sfx\|[^\]]+|btn:[a-zA-Z0-9_\-:]+(?:\|[^\]]*)?)\]\]/g;function skipParent(el){let p=el;while(p&&p.nodeType===1){const t=p.tagName;if(t==="BUTTON"||t==="CODE"||t==="PRE"||t==="SCRIPT"||t==="STYLE"||t==="TEXTAREA"||t==="INPUT")return true;p=p.parentElement}return false}function replaceTextNode(node){const text=node.nodeValue;if(!text||!RX_TOKEN.test(text))return;RX_TOKEN.lastIndex=0;const frag=document.createDocumentFragment();let last=0,m;while((m=RX_TOKEN.exec(text))!==null){if(m.index>last)frag.appendChild(document.createTextNode(text.slice(last,m.index)));const inner=m[1];if(inner.indexOf("sfx|")===0){const desc=inner.slice(4).trim();const btn=document.createElement("button");btn.type="button";btn.className="btn action sfx-btn";btn.setAttribute("data-sfx",desc);btn.textContent="🔊 "+desc;frag.appendChild(btn)}else{const rest=inner.slice(4);const pipe=rest.indexOf("|");const act=(pipe>=0?rest.slice(0,pipe):rest).trim();const label=(pipe>=0?rest.slice(pipe+1):act).trim();const btn=document.createElement("button");btn.type="button";btn.className="btn action";btn.setAttribute("data-action",act);btn.textContent=label||act;frag.appendChild(btn)}last=RX_TOKEN.lastIndex}if(last<text.length)frag.appendChild(document.createTextNode(text.slice(last)));if(node.parentNode)node.parentNode.replaceChild(frag,node)}let scanning=false;function scan(root){if(!root||scanning)return;scanning=true;try{const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(n){if(!n.nodeValue)return NodeFilter.FILTER_REJECT;if(skipParent(n.parentElement))return NodeFilter.FILTER_REJECT;RX_TOKEN.lastIndex=0;return RX_TOKEN.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);nodes.forEach(replaceTextNode)}catch(e){}scanning=false}const obs=new MutationObserver(muts=>{muts.forEach(m=>{m.addedNodes.forEach(n=>{if(n.nodeType===1)scan(n)})})});if(document.body)obs.observe(document.body,{childList:true,subtree:true});function bootScan(){if(document.body){scan(document.body)}else{setTimeout(bootScan,100)}}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bootScan);else bootScan();function addAction(name,fn){try{if(typeof ACTIONS!=="undefined")ACTIONS[name]=fn}catch(e){}try{window.ACTIONS=window.ACTIONS||{};window.ACTIONS[name]=fn}catch(e){}F_ACTIONS[name]=fn}const F_ACTIONS={};addAction("track_toggle",()=>{const mpc=window.KOBMPC;if(mpc&&mpc.isPlaying&&mpc.isPlaying())mpc.stop();else if(mpc&&mpc.play)Promise.resolve(mpc.play());else window.dispatchEvent(new CustomEvent("kob:track:request",{detail:{when:"now"}}))});addAction("track_import",()=>document.getElementById("tl2-track-file")?.click());addAction("gerar_livro",()=>{const v=(document.getElementById("srcText")?.value||"").trim();if(typeof window.autoBuild==="function")window.autoBuild(v||(typeof DEMO_MD!=="undefined"?DEMO_MD:""));else toast("Abra o importador para inserir o texto-base.")});addAction("testar_arquetipo",()=>{if(window.ACTIONS&&typeof window.ACTIONS.chk_arquetipos==="function")window.ACTIONS.chk_arquetipos()});addAction("exportar_md",()=>{if(typeof window.exportMD==="function")window.exportMD();else toast("Exportação Markdown indisponível.")});addAction("imprimir_pdf",()=>window.print());addAction("play_trilha",el=>{if(window.KOBMPC&&typeof window.KOBMPC.play==="function"){Promise.resolve(window.KOBMPC.play()).then(()=>window.dispatchEvent(new CustomEvent("kob:track:state",{detail:{playing:!!(window.KOBMPC.isPlaying&&window.KOBMPC.isPlaying())}})));toast("▶ Trilha ligada (MPC)")}else{window.dispatchEvent(new CustomEvent("kob:track:request",{detail:{when:"now"}}));toast("▶ Trilha solicitada")}});addAction("pause_trilha",el=>{if(window.KOBMPC&&typeof window.KOBMPC.stop==="function")window.KOBMPC.stop();else window.dispatchEvent(new CustomEvent("kob:track:pause"));window.dispatchEvent(new CustomEvent("kob:track:state",{detail:{playing:false}}));toast("⏸ Trilha pausada · TTS e SFX continuam")});addAction("mais_volume",()=>{masterVol=Math.min(1.5,masterVol+.15);applyVol();toast("🔊 Volume: "+Math.round(masterVol*100)+"%")});addAction("menos_volume",()=>{masterVol=Math.max(0,masterVol-.15);applyVol();toast("🔉 Volume: "+Math.round(masterVol*100)+"%")});addAction("proxima_cena",()=>{const hs=Array.from(document.querySelectorAll("#root h1, #root h2, #root h3, #root h4, .sec h2"));const next=hs.find(h=>h.getBoundingClientRect().top>100);if(next){next.scrollIntoView({behavior:"smooth",block:"start"});toast("➜ "+(next.textContent||"").trim().slice(0,40))}else if(window.ACTIONS&&typeof window.ACTIONS.ttsNext==="function"){window.ACTIONS.ttsNext()}else toast("Fim do livro 🏁")});addAction("reiniciar",()=>{window.scrollTo({top:0,behavior:"smooth"});try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}const reread=document.getElementById("tts-reread");if(reread)reread.click();else if(window.KOBLLUX_TTS&&typeof window.KOBLLUX_TTS.rebuild==="function")window.KOBLLUX_TTS.rebuild();toast("↻ Recomeçou do topo")});addAction("chk_som",()=>{const t=typeof Tone!=="undefined";const s=!!window.KOBSonoro;const m=!!window.KOBMPC;toast("🔊 Som: Tone="+(t?"✓":"✗")+" Soneto="+(s?"✓":"✗")+" MPC="+(m?"✓":"✗"));if(window.KOBSonoro&&window.KOBSonoro.sfx)window.KOBSonoro.sfx("bolha cristalina ascendente")});addAction("chk_arquetipos",()=>{const names=window.KOBTextEvents&&window.KOBTextEvents.archNames?window.KOBTextEvents.archNames():["KOBLLUX"];const evs=window.KOBTextBridge?window.KOBTextBridge.events.length:"n/d";const arch=names.find(n=>String(n).toLowerCase()==="vitalis")||names[0]||"KOBLLUX";if(window.KOBTextEvents)window.KOBTextEvents.dispatch({type:"arch",arch:String(arch).toUpperCase()},{});else window.dispatchEvent(new CustomEvent("kob:arch",{detail:{arch:String(arch).toUpperCase(),origin:"button-test"}}));if(window.KOBSonoro&&window.KOBSonoro.transition)window.KOBSonoro.transition(String(arch).toUpperCase());toast("🎭 Teste de arquétipo: "+arch+" · "+names.length+" registrados · eventos: "+evs)});addAction("chk_sfx",()=>{if(window.KOBSonoro&&window.KOBSonoro.sfx){window.KOBSonoro.sfx("portal transicao");toast("✨ SFX OK — tocou portal")}else toast("❌ KOBSonoro.sfx não disponível")});addAction("chk_botoes",()=>{const n=document.querySelectorAll("button.btn.action").length;toast("🔘 "+n+" botões ativos na página")});addAction("chk_voz",()=>{const on=!!window.__tts_on;const sp="speechSynthesis"in window;toast("👄 Voz: "+(on?"ligada":"desligada")+" · speechSynthesis="+(sp?"✓":"✗"));if(!on&&window.ACTIONS&&typeof window.ACTIONS.tts==="function")window.ACTIONS.tts()});["doc_nome","tag_ecossistema","tag_modo","tag_uso","cena_titulo","ident_arquetipos","ident_fluxo","estilo_microacao","tema","ARCH1","ARCH2","ARCH3","ARCH4","narrador","falainicial","sentir","caos","exp2","pedido","fechofala","resultado","sec_titulo","sec_resumo","sec_ponto2","sec_ponto3","sec_contexto","sec_acao","ritual_nome","ritual_contexto","ritual_passo1","ritual_passo2","ritual_mantra","chk_dor","chk_virada","chk_callouts","chk_titulos","chk_identidade","ex_nota"].forEach(name=>{addAction(name,el=>{const label=el&&el.textContent?el.textContent.trim():name;toast("✏️ Editável: "+label.slice(0,40))})});document.addEventListener("click",e=>{const sfxBtn=e.target.closest&&e.target.closest("[data-sfx]");if(sfxBtn){e.preventDefault();const desc=sfxBtn.getAttribute("data-sfx")||"";if(window.KOBSonoro&&typeof window.KOBSonoro.sfx==="function"){window.KOBSonoro.sfx(desc)}else{window.dispatchEvent(new CustomEvent("kob:sfx",{detail:{desc:desc}}))}toast("🔊 "+desc);return}const a=e.target.closest&&e.target.closest("[data-action]");if(!a)return;const act=a.getAttribute("data-action");if(!act)return;let originalHas=false;try{if(typeof ACTIONS!=="undefined"&&ACTIONS[act])originalHas=true}catch(e){}if(originalHas)return;if(F_ACTIONS[act]){e.preventDefault();F_ACTIONS[act](a)}},true);const iv=setInterval(()=>{if(typeof Tone!=="undefined"&&Tone&&Tone.Master){clearInterval(iv);applyVol()}},500);setTimeout(()=>clearInterval(iv),15e3);console.log("[TL2] Interatividade Total pronta — SFX viram botões, todas as ações respondem")})();

// ===== SCRIPT 55 / 62 =====
(function(){"use strict";if(window.__KOB_TRANSITION_MELODY_V1__)return;window.__KOB_TRANSITION_MELODY_V1__=true;const mtof=m=>440*Math.pow(2,(m-69)/12);const SIG={ATLAS:{root:24,notes:[0,4,7,12,7,4],dur:.12,gap:.09,wave:"triangle"},NOVA:{root:57,notes:[0,7,11,16,11],dur:.15,gap:.08,wave:"sine"},VITALIS:{root:67,notes:[0,7,4,0,-5],dur:.1,gap:.05,wave:"triangle"},PULSE:{root:87,notes:[0,3,7,10,7,3],dur:.12,gap:.06,wave:"square"},ARTEMIS:{root:45,notes:[0,3,7,12,15],dur:.14,gap:.08,wave:"sine"},SERENA:{root:32,notes:[0,4,9,14,9,4],dur:.16,gap:.1,wave:"sine"},KAOS:{root:33,notes:[0,1,3,8,3,1,0],dur:.09,gap:.04,wave:"sawtooth"},GENUS:{root:60,notes:[0,3,7,8,7,3],dur:.13,gap:.08,wave:"sine"},LUMINE:{root:78,notes:[0,4,9,12,16,12],dur:.11,gap:.06,wave:"triangle"},SOLUS:{root:39,notes:[0,2,7,2,-5],dur:.2,gap:.14,wave:"sine"},RHEA:{root:55,notes:[0,5,7,12,7,5,0],dur:.13,gap:.09,wave:"sine"},AION:{root:45,notes:[0,3,8,12,8,3],dur:.14,gap:.09,wave:"sine"},KODUX:{root:39,notes:[0,3,6,3,0,-5],dur:.1,gap:.05,wave:"sawtooth"},BLLUE:{root:69,notes:[0,3,7,6,3,0],dur:.12,gap:.07,wave:"triangle"},JESUS:{root:57,notes:[0,7,12,19,12],dur:.22,gap:.16,wave:"sine"},KOBLLUX:{root:48,notes:[0,3,7,10,14,10],dur:.15,gap:.09,wave:"triangle"},INFODOSE:{root:57,notes:[0,2,5,7,9,12,9],dur:.11,gap:.06,wave:"sine"}};let graph=null;async function ensureGraph(){if(graph)return graph;await window.KOBLoadTone();if(typeof Tone==="undefined")return null;try{await Tone.start()}catch(_){}try{const lim=new Tone.Limiter(-2).toDestination();const rev=new Tone.Reverb({decay:2.8,wet:.45}).connect(lim);const delay=new Tone.FeedbackDelay("8n",.25).connect(rev);const poly=new Tone.PolySynth(Tone.Synth,{oscillator:{type:"triangle"},envelope:{attack:.01,decay:.25,sustain:.1,release:1}}).connect(delay);poly.volume.value=-8;poly.maxPolyphony=12;graph={poly:poly,rev:rev};return graph}catch(e){console.warn("[melody]",e);return null}}async function play(arch){const a=String(arch||"KOBLLUX").toUpperCase();const sig=SIG[a]||SIG.KOBLLUX;const g=await ensureGraph();if(!g)return;try{g.poly.set({oscillator:{type:sig.wave}})}catch(_){}try{g.poly.releaseAll(Tone.now())}catch(_){}try{const playing=window.KOBSonoro&&window.KOBSonoro.isPlaying&&window.KOBSonoro.isPlaying();g.rev.wet.rampTo(playing?.35:.55,.15)}catch(_){}let t=Tone.now()+.05;sig.notes.forEach(offset=>{const freq=mtof(sig.root+offset);try{g.poly.triggerAttackRelease(freq,sig.dur,t)}catch(_){}t+=sig.gap})}let tries=0;(function boot(){if(window.KOBSonoro){window.KOBSonoro.transition=play;console.log("%c[KOB-TRANSITION v1]%c 17 melodias distintas instaladas","background:#50c8c8;color:#000;padding:2px 6px;border-radius:3px","color:#50c8c8");return}if(++tries>50)return;setTimeout(boot,200)})();window.KOBTransition={play:play,signatures:SIG,preview(arch){play(arch)}}})();

// ===== SCRIPT 56 / 62 =====
(()=>{"use strict";if(window.LVIframeResizeD7)return;const e="#root,.lv-content,.nested-view";const t=new WeakMap;let i=null,r=0;function bindTarget(e,t){if(!e.id){let t;do{t="tl-resize-window-"+ ++r}while(document.getElementById(t));e.id=t}t.setAttribute("aria-controls",e.id)}function naturalWidth(e,t){const i=e.parentElement;if(!i)return 0;const r=getComputedStyle(i);let n=i.clientWidth-(parseFloat(r.paddingLeft)||0)-(parseFloat(r.paddingRight)||0);if(t==="organic"&&i.id==="root")n-=24;return Math.max(0,Math.min(viewportWidth(),n))}function fitWidth(e,t,i,r,n){const a=t;const o=a<=i?(i-a)/2:(n-a)/2-r;e.toggleAttribute("data-tl-compact-width",a<=180);return{actual:a,offset:o}}function isAtFullWidth(e,t){const i=naturalWidth(e,t);return i>0&&e.getBoundingClientRect().width>=i-2}function clearWidth(e,t){const i=t==="organic";for(const t of i?["tlWidth","tlEdge"]:["lvWidth","lvEdge"])delete e.dataset[t];for(const t of i?["--tl-organic-width","--tl-organic-left"]:["--lv-fluid-width","--lv-fluid-left"])e.style.removeProperty(t);e.removeAttribute("data-tl-compact-width")}function sizeContent(e,t){return t==="organic"?e.querySelector(":scope > .tl-organic-body"):e.querySelector("iframe.lv-iframe-resizable")}function isAtFullSize(e,t){if(!isAtFullWidth(e,t))return false;const i=sizeContent(e,t);if(!i)return false;const r=t==="organic"?e:i;const n=t==="organic"?"tlHeight":"lvHeight";const a=r.dataset[n];if(a===undefined)return true;const o=i.getBoundingClientRect().height;if(o<=2)return false;const l=i.scrollTop,s=i.scrollLeft;let c;delete r.dataset[n];try{c=i.getBoundingClientRect().height}finally{r.dataset[n]=a;if(t==="organic"){i.scrollTop=l;i.scrollLeft=s}}return c>0&&o>=c-2}function clearSize(e,t){const i=sizeContent(e,t);clearWidth(e,t);e.removeAttribute("data-tl-compact-height");if(t==="organic"){delete e.dataset.tlHeight;e.style.removeProperty("--tl-organic-height")}else if(i){delete i.dataset.lvHeight;i.style.removeProperty("--lv-iframe-height")}}const n=new WeakMap;function cycleFor(e){let t=n.get(e);if(!t){t={phase:"ready",pickedHeight:null,textScroll:null};n.set(e,t)}return t}function phase(e,t,i){cycleFor(e).phase=i;e.dataset.tlWindowState=i;const r={ready:"Colapsar",custom:"Colapsar",restored:"Colapsar",collapsed:"Abrir picked",picked:"Restaurar 100% da largura e altura",expanded:"Abrir tela cheia",fullscreen:"Sair da tela cheia"}[i];if(t){t.setAttribute("aria-label",r+"; arraste para redimensionar");t.setAttribute("aria-pressed",String(i==="fullscreen"));t.title=r+" · Arraste ↘ para ajustar; Home restaura."}}function markManual(e,t){const i=cycleFor(e);i.pickedHeight=null;i.textScroll=null;phase(e,t,"custom")}function setCycleHeight(e,t,i,r){if(t==="organic"){const t=clampHeight(r);e.dataset.tlHeight=String(t);e.style.setProperty("--tl-organic-height",t+"px");e.toggleAttribute("data-tl-compact-height",t<=56)}else setHeight(i,r)}function naturalHeight(e,t,i){const r=t==="organic"?e:i;const n=t==="organic"?"tlHeight":"lvHeight";const a=r.dataset[n];if(a===undefined)return i.getBoundingClientRect().height;const o=i.scrollTop,l=i.scrollLeft;delete r.dataset[n];try{return i.getBoundingClientRect().height}finally{r.dataset[n]=a;if(t==="organic"){i.scrollTop=o;i.scrollLeft=l}}}function advance(e,t,i){const r=cycleFor(e);const n=sizeContent(e,i);if(!n)return false;if(r.phase==="expanded"){if(!isAtFullSize(e,i)){clearSize(e,i);phase(e,t,"expanded");return false}return true}if(r.phase==="picked"){clearSize(e,i);phase(e,t,"expanded");return false}if(r.phase==="collapsed"){setCycleHeight(e,i,n,r.pickedHeight||1);if(i==="organic"&&r.textScroll){n.scrollTop=r.textScroll.top;n.scrollLeft=r.textScroll.left}phase(e,t,"picked");return false}const a=n.getBoundingClientRect().height;const o=naturalHeight(e,i,n);const l=Math.max(1,Math.min(300,o*.6));r.pickedHeight=a>2&&a<o-2?a:l;if(i==="organic")r.textScroll={top:n.scrollTop,left:n.scrollLeft};setCycleHeight(e,i,n,0);phase(e,t,"collapsed");return false}function getCycle(e){const t=n.get(e);return t?{phase:t.phase==="fullscreen"?"restored":t.phase,pickedHeight:t.pickedHeight,textScroll:t.textScroll}:null}function restoreCycle(e,t,i){if(!i||!t)return;const r=cycleFor(e);r.pickedHeight=Number.isFinite(i.pickedHeight)&&i.pickedHeight>0?Math.min(maximumHeight(),i.pickedHeight):null;r.textScroll=i.textScroll&&Number.isFinite(i.textScroll.top)?{top:i.textScroll.top,left:Number(i.textScroll.left)||0}:null;const n=["ready","custom","restored","collapsed","picked","expanded"];phase(e,t,n.includes(i.phase)?i.phase:"ready")}const a={bindTarget:bindTarget,isAtFullWidth:isAtFullWidth,clearWidth:clearWidth,isAtFullSize:isAtFullSize,clearSize:clearSize,phase:phase,markManual:markManual,advance:advance,fitWidth:fitWidth,getCycle:getCycle,restoreCycle:restoreCycle};const viewportWidth=()=>Math.max(1,document.documentElement.clientWidth||innerWidth);const maximumHeight=()=>Math.max(400,Math.floor(innerHeight*2));const clampHeight=e=>Math.max(0,Math.min(maximumHeight(),Math.round(e)));const clampWidth=e=>Math.min(viewportWidth(),Math.max(Math.min(120,viewportWidth()),Math.round(e)));function positionWidth(e,t){const i=viewportWidth();const r=clampWidth(t);const n=e.parentElement;if(!n)return;const a=n.getBoundingClientRect();const o=getComputedStyle(n);const l=parseFloat(o.paddingLeft)||0;const s=parseFloat(o.paddingRight)||0;const c=parseFloat(o.borderLeftWidth)||0;const d=Math.max(0,n.clientWidth-l-s);const u=a.left+c+l;const f=fitWidth(e,r,d,u,i);e.dataset.lvWidth=String(r);e.dataset.lvEdge=r>=i-1?"true":"false";e.style.setProperty("--lv-fluid-width",f.actual+"px");e.style.setProperty("--lv-fluid-left",f.offset+"px")}function setHeight(e,t){const i=clampHeight(t);e.dataset.lvHeight=String(i);e.style.setProperty("--lv-iframe-height",i+"px");e.parentElement?.toggleAttribute("data-tl-compact-height",i<=56)}function reset(e,t){e.removeAttribute("data-tl-compact-width");e.removeAttribute("data-tl-compact-height");delete e.dataset.lvWidth;delete e.dataset.lvEdge;e.style.removeProperty("--lv-fluid-width");e.style.removeProperty("--lv-fluid-left");delete t.dataset.lvHeight;t.style.removeProperty("--lv-iframe-height")}function exitFullscreen(){if(!i)return;const{card:e,grip:t,placeholder:r,popover:n}=i;i=null;if(n){try{e.hidePopover()}catch(e){}e.removeAttribute("popover")}delete e.dataset.lvFullscreen;r?.remove();document.documentElement.removeAttribute("data-lv-fluid-lock");phase(e,t,"restored");if(e.isConnected)window.TLResumeD7?.saveView?.();if(e.isConnected&&e.dataset.lvWidth){positionWidth(e,e.dataset.lvEdge==="true"?viewportWidth():Number(e.dataset.lvWidth))}}function toggleFullscreen(e,t,restore=false){if(i?.card===e){if(!restore)exitFullscreen();return}if(i)exitFullscreen();if(!restore&&!advance(e,t,"iframe"))return;window.TLMonadaD7?.exitFullscreen?.();const r=e.getBoundingClientRect();const n=document.createElement("div");n.className="lv-fluid-placeholder";n.setAttribute("data-no-monada","");n.setAttribute("aria-hidden","true");n.style.height=r.height+"px";e.before(n);i={card:e,grip:t,placeholder:n,popover:false};e.dataset.lvFullscreen="true";document.documentElement.setAttribute("data-lv-fluid-lock","");if(typeof e.showPopover==="function"){try{e.setAttribute("popover","manual");e.showPopover();i.popover=true}catch(t){e.removeAttribute("popover")}}phase(e,t,"fullscreen");if(!restore)window.TLResumeD7?.saveView?.()}function attach(r){if(!(r instanceof HTMLIFrameElement)||!r.closest(e))return;if(r.closest(".session-window,.no-iframe-resize")||r.hasAttribute("data-no-iframe-resize"))return;if(t.has(r))return;const n=r.parentElement;if(!n||!n.matches("div,figure,section,article")||n.matches(e+",.sec")||n.querySelectorAll("iframe").length!==1)return;n.classList.add("lv-fluid-frame-card");r.classList.add("lv-iframe-resizable");if(!r.hasAttribute("loading"))r.setAttribute("loading","lazy");let a=r.nextElementSibling;if(!a?.matches("[data-lv-iframe-resize-handle]")){a=document.createElement("button");a.type="button";a.className="lv-iframe-resize-handle";a.setAttribute("data-lv-iframe-resize-handle","");a.setAttribute("data-tts-ignore","");r.after(a)}t.set(r,a);bindTarget(n,a);phase(n,a,"ready");let o=null;let l=0;a.addEventListener("pointerdown",e=>{if(o||!e.isPrimary||e.button!==0)return;o={id:e.pointerId,x:e.clientX,y:e.clientY,width:n.getBoundingClientRect().width,height:r.getBoundingClientRect().height,moved:false};a.setAttribute("data-resize-engaged","");try{a.setPointerCapture(e.pointerId)}catch(e){}e.preventDefault();e.stopPropagation()});a.addEventListener("pointermove",e=>{if(!o||e.pointerId!==o.id)return;const t=e.clientX-o.x,l=e.clientY-o.y;if(!o.moved&&Math.hypot(t,l)<5)return;o.moved=true;if(i?.card!==n){if(Math.abs(t)>3||Math.abs(l)>3)markManual(n,a);r.setAttribute("data-lv-dragging","");if(Math.abs(t)>3)positionWidth(n,o.width+2*t);if(Math.abs(l)>3)setHeight(r,o.height+l)}e.preventDefault();e.stopPropagation()});function finish(e){if(!o||e.pointerId!==o.id)return;const t=e.type==="pointerup"&&!o.moved;o=null;l=Date.now()+500;a.removeAttribute("data-resize-engaged");r.removeAttribute("data-lv-dragging");if(a.hasPointerCapture(e.pointerId))a.releasePointerCapture(e.pointerId);if(t)toggleFullscreen(n,a);e.stopPropagation()}for(const e of["pointerup","pointercancel","lostpointercapture"])a.addEventListener(e,finish);a.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();if(Date.now()>l)toggleFullscreen(n,a)});a.addEventListener("keydown",e=>{if(e.key==="Escape"&&i?.card===n){exitFullscreen();e.preventDefault();e.stopPropagation();return}if(!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;e.preventDefault();e.stopPropagation();if(i?.card===n)exitFullscreen();markManual(n,a);if(e.key==="Home"){reset(n,r);return}if(e.key==="End"){positionWidth(n,viewportWidth());return}if(e.key==="ArrowLeft"||e.key==="ArrowRight")positionWidth(n,n.getBoundingClientRect().width+(e.key==="ArrowLeft"?-24:24));else setHeight(r,r.getBoundingClientRect().height+(e.key==="ArrowUp"?-24:24))})}function scan(e=document){if(!e.querySelectorAll)return;if(e.matches?.("iframe"))attach(e);for(const t of e.querySelectorAll("iframe"))attach(t)}function relayout(){for(const e of document.querySelectorAll(".lv-fluid-frame-card[data-lv-width]")){if(i?.card!==e&&e.getClientRects().length)positionWidth(e,e.dataset.lvEdge==="true"?viewportWidth():Number(e.dataset.lvWidth))}}function start(){scan();new MutationObserver(e=>{if(i&&!i.card.isConnected)exitFullscreen();for(const t of e)for(const e of t.addedNodes)if(e.nodeType===Node.ELEMENT_NODE)scan(e)}).observe(document.body,{childList:true,subtree:true});addEventListener("resize",relayout,{passive:true});document.addEventListener("toggle",e=>{if(e.target.matches?.("details")&&e.target.open)requestAnimationFrame(relayout)},true);document.addEventListener("keydown",e=>{if(e.key==="Escape"&&i){e.preventDefault();exitFullscreen()}},true)}function restoreFullscreen(frame){
  attach(frame);
  const grip = t.get(frame);
  if (!grip) return;
  for (let el=frame.parentElement; el; el=el.parentElement) {
    if (el.matches('details.acc')) el.open = true;
  }
  toggleFullscreen(frame.parentElement,grip,true);
}
window.LVIframeResizeD7={scan:scan,exitFullscreen:exitFullscreen,relayout:relayout,windowButton:a,restoreFullscreen};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start()})();

// ===== SCRIPT 57 / 62 =====
(()=>{"use strict";if(window.TLMonadaD7)return;const e=["intro","middle","ending"];const t="details,summary,hr,.hr,script,style,template,button,form,.master-block,.welcome,.stack-grid,.stack-card,.no-beauty,[data-no-monada],.tl-organic-card,.lv-fluid-frame-card,.session-window,.tl-native-list-window,.list-card,ul,ol";
  const NATIVE_LIST = ".list-card,ul,ol";
  const LIST_WINDOW = ".tl-native-list-window";
  const r="iframe,video,audio,object,embed,canvas,svg,form,input,textarea,select,details";const n="p,blockquote,pre,ul,ol,table,figure,h1,h2,h3,h4,h5,h6,.callout,.equation,.blockcoach,.list-card,.ascii-card,.table-scroll,.response-block,.tabelista-card,.q-card";const o=new WeakMap,a=new WeakMap,i=new WeakMap,s=new Set;let l=false,c=null,d=null,u=false;function scheduleLayout(){if(u)return;u=true;requestAnimationFrame(()=>{u=false;relayout()})}const viewport=()=>Math.max(1,document.documentElement.clientWidth||innerWidth);const heightLimit=()=>Math.max(400,Math.round(innerHeight*2));const clamp=(e,t,r)=>Math.max(t,Math.min(r,e));function partition(e){const t=[];let r=[],n=0;const cost=e=>Math.max(75,Math.min(4500,(e.textContent||"").trim().length));const flush=()=>{if(r.length){t.push(r);r=[];n=0}};for(const t of e){const e=cost(t);const o=t.matches?.("h1,h2,h3,h4,h5,h6,.kv-head")||/^\s*[^:\n]{3,50}:\s*$/.test(t.textContent||"");if(r.length&&(n>=2e3||r.length>=8||n>=1150&&n+e>2700||o&&n>=900))flush();r.push(t);n+=e}flush();if(t.length>1){const e=t[t.length-1],r=t[t.length-2];const n=e.reduce((e,t)=>e+cost(t),0);const o=r.reduce((e,t)=>e+cost(t),0);if(n<600&&o+n<=3200&&e.length+r.length<=12){r.push(...t.pop())}}return t}function eligible(e,o){if(e.matches(t)||e.matches(r)||e.querySelector(r)||e.closest(".no-beauty,[data-no-monada]"))return false;if(e.matches(n))return true;return!o&&e.tagName==="DIV"&&!!e.textContent.trim()&&!e.querySelector("button,a[data-action]")}const node=(e,t)=>{const r=document.createElement(e);r.className=t;return r};function masterRadius(e){if(!e.matches("details.acc[data-tl-section]"))return;const t=e.getBoundingClientRect().width;if(t<=0)return;const r=Math.max(1,viewport()-Math.min(150,viewport()));const n=clamp((viewport()-t)/r,0,1);const o=(16+28*n).toFixed(1)+"px";if(e.style.getPropertyValue("--tl-master-radius")!==o)e.style.setProperty("--tl-master-radius",o)}function width(e,t){const r=viewport(),n=clamp(Math.round(t),Math.min(150,r),r);const o=e.parentElement;if(!o||!o.getClientRects().length)return;const a=o.getBoundingClientRect(),i=getComputedStyle(o);const s=parseFloat(i.paddingLeft)||0,l=parseFloat(i.paddingRight)||0,c=parseFloat(i.borderLeftWidth)||0;const d=Math.max(0,o.clientWidth-s-l),u=a.left+c+s;const f=window.LVIframeResizeD7.windowButton.fitWidth(e,n,d,u,r);e.dataset.tlWidth=String(n);e.dataset.tlEdge=String(n>=r-1);e.style.setProperty("--tl-organic-width",f.actual+"px");e.style.setProperty("--tl-organic-left",f.offset+"px");if(e.matches("details.acc")){const t=e.querySelector(":scope > .sec"),n=e.getBoundingClientRect(),o=Math.max(1,r-24);if(t){t.style.setProperty("--tl-independent-width",o+"px");t.style.setProperty("--tl-independent-left",(r-o)/2-n.left-e.clientLeft+"px")}masterRadius(e)}}function height(e,t){const r=clamp(Math.round(t),0,heightLimit());e.dataset.tlHeight=String(r);e.style.setProperty("--tl-organic-height",r+"px");e.toggleAttribute("data-tl-compact-height",r<=56)}function reset(e){e.removeAttribute("data-tl-compact-width");e.removeAttribute("data-tl-compact-height");for(const t of["tlWidth","tlEdge","tlHeight"])delete e.dataset[t];for(const t of["--tl-organic-width","--tl-organic-left","--tl-organic-height"])e.style.removeProperty(t);requestAnimationFrame(relayout)}function exitFull(){if(!c)return;const{card:e,grip:t,placeholder:r}=c;c=null;if(e.hasAttribute("popover")){try{e.hidePopover()}catch(e){}e.removeAttribute("popover")}delete e.dataset.tlFullscreen;r.remove();document.documentElement.removeAttribute("data-tl-organic-lock");window.LVIframeResizeD7?.windowButton?.phase(e,t,"restored");requestAnimationFrame(relayout)}function toggleFull(e,t){if(c?.card===e){exitFull();return}if(c)exitFull();const r=window.LVIframeResizeD7?.windowButton;if(r&&!r.advance(e,t,"organic")){requestAnimationFrame(relayout);return}window.LVIframeResizeD7?.exitFullscreen?.();const n=node("div","tl-organic-placeholder");n.setAttribute("data-no-monada","");n.setAttribute("aria-hidden","true");n.style.height=e.getBoundingClientRect().height+"px";e.before(n);c={card:e,grip:t,placeholder:n};e.dataset.tlFullscreen="true";document.documentElement.setAttribute("data-tl-organic-lock","");if(typeof e.showPopover==="function"){try{e.setAttribute("popover","manual");e.showPopover()}catch(t){e.removeAttribute("popover")}}if(r)r.phase(e,t,"fullscreen");else{t.setAttribute("aria-pressed","true");t.setAttribute("aria-label","Sair da tela cheia do card Mônada")}}const f=new WeakMap;function installGrip(card,body,section=false,list=false){
    const grip=node('button','tl-organic-grip');grip.type='button';grip.setAttribute('data-tts-ignore','');grip.setAttribute('data-no-monada','');
    window.LVIframeResizeD7?.windowButton?.bindTarget(card,grip);
    grip.setAttribute('aria-label',section?'Redimensionar seção; toque para minimizar ou restaurar filhos':'Redimensionar card Mônada; toque restaura largura e altura ou abre tela cheia');
    grip.title=section?'Arraste para redimensionar a seção; toque minimiza/restaura filhos; Home restaura':'Arraste ↘; toque restaura 100% da largura e altura; em 100% de ambas, tela cheia. Home restaura';
    if(!section){
      const control=window.LVIframeResizeD7?.windowButton;
      if(control)control.phase(card,grip,'ready');
      else grip.setAttribute('aria-pressed','false');
    }
    if(list){
      grip.setAttribute('aria-label','Redimensionar lista; toque para recolher ou restaurar');
      grip.title='Arraste para redimensionar a lista; toque para recolher ou restaurar. Home volta ao tamanho original.';
    }
    let drag=null,suppressed=0,listHeight;
    const tap=()=>{
      if(list){
        if(card.dataset.tlHeight==='0'){
          if(listHeight){height(card,Number(listHeight));}
          else{
            delete card.dataset.tlHeight;
            card.style.removeProperty('--tl-organic-height');
            card.removeAttribute('data-tl-compact-height');
          }
          grip.setAttribute('aria-pressed','false');
        }else{
          listHeight=card.dataset.tlHeight;
          height(card,0);
          grip.setAttribute('aria-pressed','true');
        }
        return;
      }
      if(!section){toggleFull(card,grip);return;}
      const control=window.LVIframeResizeD7?.windowButton;
      const children=Array.from(body.querySelectorAll('.tl-organic-card,.lv-fluid-frame-card'));
      if(!control||!children.length)return;
      const saved=f.get(card);
      if(saved){
        for(const [child,state] of saved){
          if(!child.isConnected)continue;
          const {owner,key,prop,value,css,compact,cycle,handle}=state;
          if(value===undefined)delete owner.dataset[key];else owner.dataset[key]=value;
          if(css)owner.style.setProperty(prop,css);else owner.style.removeProperty(prop);
          child.toggleAttribute('data-tl-compact-height',compact);
          control.restoreCycle(child,handle,cycle);
        }
        f.delete(card);
      }else{
        const snapshot=new Map();
        for(const child of children){
          const organic=child.matches('.tl-organic-card');
          const owner=organic?child:child.querySelector('iframe.lv-iframe-resizable');
          const handle=child.querySelector(':scope > .tl-organic-grip,:scope > .lv-iframe-resize-handle');
          if(!owner||!handle)continue;
          const key=organic?'tlHeight':'lvHeight',prop=organic?'--tl-organic-height':'--lv-iframe-height';
          snapshot.set(child,{owner,key,prop,value:owner.dataset[key],css:owner.style.getPropertyValue(prop),compact:child.hasAttribute('data-tl-compact-height'),cycle:control.getCycle(child),handle});
          if(child.dataset.tlWindowState!=='collapsed'){
            control.markManual(child,handle);
            control.advance(child,handle,organic?'organic':'iframe');
          }
        }
        f.set(card,snapshot);
      }
      const minimized=f.has(card);
      card.toggleAttribute('data-tl-group-minimized',minimized);
      grip.setAttribute('aria-pressed',String(minimized));
      requestAnimationFrame(relayout);
    };
    grip.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||drag)return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,w:card.getBoundingClientRect().width,h:body.getBoundingClientRect().height,moved:false};
      grip.setAttribute('data-resize-engaged','');
      try{grip.setPointerCapture(e.pointerId);}catch(_){}
      e.preventDefault();e.stopPropagation();
    });
    grip.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.moved&&Math.hypot(dx,dy)<5)return;
      drag.moved=true;
      if(c?.card!==card){
        if(!section&&!list&&(Math.abs(dx)>3||Math.abs(dy)>3))window.LVIframeResizeD7?.windowButton?.markManual(card,grip);
        if(Math.abs(dx)>3)width(card,drag.w+2*dx);
        // Closed accordions stay closed while resizing width; vertical resize opens them.
        if(Math.abs(dy)>3){
          if(section&&!card.open){card.open=true;drag.h=body.getBoundingClientRect().height;}
          height(card,drag.h+dy);
          if(list)grip.setAttribute('aria-pressed',String(card.dataset.tlHeight==='0'));
        }
        if(section)requestAnimationFrame(relayout);
      }
      e.preventDefault();e.stopPropagation();
    });
    const finish=e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const isTap=e.type==='pointerup'&&!drag.moved;drag=null;suppressed=Date.now()+500;
      grip.removeAttribute('data-resize-engaged');
      if(grip.hasPointerCapture(e.pointerId))grip.releasePointerCapture(e.pointerId);
      if(isTap)tap();
      e.stopPropagation();
    };
    for(const t of ['pointerup','pointercancel','lostpointercapture'])grip.addEventListener(t,finish);
    grip.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(Date.now()>suppressed)tap();});
    grip.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&c?.card===card){exitFull();e.preventDefault();e.stopPropagation();return;}
      if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      e.preventDefault();e.stopPropagation();
      if(c?.card===card)exitFull();
      if(!section&&!list)window.LVIframeResizeD7?.windowButton?.markManual(card,grip);
      if(e.key==='Home'){
        reset(card);
        if(list)grip.setAttribute('aria-pressed','false');
        return;
      }
      if(e.key==='End')width(card,viewport());
      else if(e.key==='ArrowLeft'||e.key==='ArrowRight')width(card,card.getBoundingClientRect().width+(e.key==='ArrowLeft'?-24:24));
      else{if(section&&!card.open)card.open=true;height(card,body.getBoundingClientRect().height+(e.key==='ArrowUp'?-24:24));}
      if(list)grip.setAttribute('aria-pressed',String(card.dataset.tlHeight==='0'));
      if(section)requestAnimationFrame(relayout);
    });
    return grip;
  }

  function attachSection(e){if(o.has(e))return;const t=e.querySelector(":scope > summary"),r=e.querySelector(":scope > .sec");if(!t||!r)return;const n=installGrip(e,r,true);t.append(n);t.addEventListener("click",e=>{if(e.target.closest?.(".tl-organic-grip"))e.preventDefault()},true);e.setAttribute("data-tl-section","");o.set(e,n);masterRadius(e);if(d){d.observe(e);s.add(e)}}function createCard(e){const t=node("div","tl-organic-card tl-monada-block ns-monada-block");const r=node("div","tl-organic-body");e[0].before(t);r.append(...e);const n=e.length>1;t.dataset.tlKind=n?"group":"single";t.append(r);const o=installGrip(t,r);t.append(o);a.set(t,{body:r,grip:o});return t}function attachNativeList(list){
    const card=node('div','tl-native-list-window');
    const body=node('div','tl-native-list-body');
    list.before(card);
    body.append(list);
    card.append(body,installGrip(card,body,false,true));
  }
  function composePage(container,directRoot=false){
    const result=[];let run=[];
    const flush=()=>{for(const nodes of partition(run))result.push(createCard(nodes));run=[];};
    for(const child of Array.from(container.children)){
      if(eligible(child,directRoot))run.push(child);
      else{
        flush();
        if(child.matches(NATIVE_LIST)&&!child.closest('.no-beauty,[data-no-monada],'+LIST_WINDOW)){
          attachNativeList(child);
        }
      }
    }
    flush();
    const existing=Array.from(container.children).filter(child=>child.matches('.tl-organic-card'));
    existing.forEach((card,i)=>card.dataset.stage=e[i%e.length]);
    if(!directRoot){
      container.classList.toggle('tl-monada-page',existing.length>0);
      container.classList.toggle('ns-monada-page',existing.length>0);
    }
    return existing;
  }
  function contentNodes(container){
    if(!container)return [];
    // Unwrap only our own visual grouping, not the inner structure of notes/lists/frames.
    return Array.from(container.children).flatMap(child=>
      child.matches(LIST_WINDOW)?Array.from(child.querySelector(':scope > .tl-native-list-body')?.children||[]):
      child.matches('.tl-organic-card')?Array.from(child.querySelector(':scope > .tl-organic-body')?.children||[]):
      child.matches('details, .tl-organic-placeholder, .lv-fluid-placeholder, .tl-organic-grip')?[]:[child]);
  }

  function render(e=document.getElementById("root")){if(!e)return[];if(c&&!c.card.isConnected)exitFull();for(const t of s){if(!e.contains(t)){d?.unobserve(t);s.delete(t)}}const t=composePage(e,true);for(const r of e.querySelectorAll("details.acc")){attachSection(r);const e=r.querySelector(":scope > .sec");if(e)t.push(...composePage(e))}return t}function relayout(){if(c&&!c.card.isConnected)exitFull();for(const e of document.querySelectorAll("#root details.acc[data-tl-section]")){const t=e.querySelector(":scope > .sec");if(!t)continue;masterRadius(e);if(!e.hasAttribute("data-tl-width")){t.style.removeProperty("--tl-independent-width");t.style.removeProperty("--tl-independent-left");continue}if(!e.open||!e.getClientRects().length)continue;const r=e.getBoundingClientRect();const n=Math.max(1,viewport()-24);t.style.setProperty("--tl-independent-width",n+"px");t.style.setProperty("--tl-independent-left",(viewport()-n)/2-r.left-e.clientLeft+"px")}for(const e of document.querySelectorAll("#root [data-tl-width]")){if(c?.card!==e&&e.getClientRects().length)width(e,e.dataset.tlEdge==="true"?viewport():Number(e.dataset.tlWidth))}window.LVIframeResizeD7?.relayout?.()}function schedule(){if(l)return;l=true;requestAnimationFrame(()=>{l=false;render()})}function init(){const e=document.getElementById("root");if(!e)return;if(typeof ResizeObserver==="function"){d=new ResizeObserver(e=>{for(const t of e){const e=t.contentRect.width;if(i.get(t.target)!==e){i.set(t.target,e);scheduleLayout()}}});d.observe(e)}render(e);new MutationObserver(schedule).observe(e,{childList:true,subtree:true});addEventListener("resize",relayout,{passive:true});window.visualViewport?.addEventListener("resize",relayout,{passive:true});document.addEventListener("toggle",e=>{if(e.target.matches?.("details")&&e.target.open)requestAnimationFrame(relayout)},true);document.addEventListener("keydown",e=>{if(e.key==="Escape"&&c){e.preventDefault();exitFull()}},true)}window.TLMonadaD7={render:render,composePage:composePage,contentNodes:contentNodes,partition:partition,relayout:relayout,exitFullscreen:exitFull,stages:[...e]};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init()})();

// ===== SCRIPT 58 / 62 =====
(() => {
  "use strict";
  if (window.TLResumeD7) return;
  const KEY = "infodose::v3::tl_resume_d7";
  const VIEW = KEY + "::view";
  const MODE = KEY + "::mode";
  const LAYOUTS = KEY + "::layouts";
  const DB = "TLResumeD7";
  let active = null,
    generation = 0,
    depth = 0,
    restoring = false,
    viewTimer = 0,
    alerted = false,
    dbPromise = null,
    pendingViewStamp = 0;
  const readKey = (key) => {
    try {
      return JSON.parse(localStorage.getItem(key) || "null");
    } catch (_) {
      return null;
    }
  };
  const writeKey = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_) {
      return false;
    }
  };
  const root = () => document.getElementById("root");
  const sections = () =>
    Array.from(root()?.querySelectorAll("details.acc") || []);
  const showingDoc = () =>
    !!root() && !root().querySelector(".welcome") && root().children.length > 0;
  const isRecord = (r) =>
    r && Number.isFinite(r.stamp) && (typeof r.content === "string" || r.ref);
  const stacks = () => {
    try {
      return typeof libLoad === "function"
        ? libLoad()
        : readKey("tl_library_v1") || [];
    } catch (_) {
      return [];
    }
  };
  const pills = () => {
    const value = readKey("di_doc_pills_v1");
    return Array.isArray(value) ? value : [];
  };
  function resolve(ref) {
    if (!ref) return null;
    const doc = (ref.kind === "pill" ? pills() : stacks()).find(
      (d) => d.id === ref.id,
    );
    if (!doc) return null;
    const content = ref.kind === "pill" ? doc.content : doc.md;
    return typeof content === "string"
      ? { content: content, title: doc.name || doc.title || "" }
      : null;
  }
  function findRef(content) {
    const id = window.__current_doc_id;
    if (!id) return null;
    for (const kind of ["stack", "pill"]) {
      const ref = { kind: kind, id: id },
        doc = resolve(ref);
      if (doc && doc.content === content) return ref;
    }
    return null;
  }
  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("IndexedDB indisponível"));
        return;
      }
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains("state"))
          req.result.createObjectStore("state");
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error("IndexedDB bloqueado"));
    });
    return dbPromise;
  }
  async function dbWrite(record) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("state", "readwrite");
      tx.objectStore("state").put(record, "last");
      tx.oncomplete = resolve;
      tx.onabort = tx.onerror = () => reject(tx.error);
    });
  }
  async function dbRead() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const req = db
        .transaction("state", "readonly")
        .objectStore("state")
        .get("last");
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  function saveRecord(record) {
    if (
      (record.ref || record.content.length <= 131072) &&
      writeKey(KEY, record)
    )
      return;
    dbWrite(record)
      .then(() => {
        if (active?.stamp === record.stamp)
          writeKey(KEY, { stamp: record.stamp, db: true });
      })
      .catch(() => {
        if (!alerted) {
          alerted = true;
          window.toast?.(
            "Não foi possível guardar o último documento neste dispositivo.",
          );
        }
      });
  }
  async function loadRecord() {
    const local = readKey(KEY);
    const stored = await Promise.race([
      dbRead().catch(() => null),
      new Promise((resolve) => setTimeout(() => resolve(null), 1200)),
    ]);
    const candidates = [local, stored]
      .filter(isRecord)
      .sort((a, b) => b.stamp - a.stamp);
    if (candidates.length) return candidates[0];
    let id;
    try {
      id = localStorage.getItem("tl_last_doc_id");
    } catch (_) {}
    const ref = id ? { kind: "stack", id: id } : null;
    return resolve(ref) ? { stamp: Date.now(), mode: "flat", ref: ref } : null;
  }
  function digest(text) {
    let n = 2166136261;
    for (let i = 0; i < text.length; i++) {
      n ^= text.charCodeAt(i);
      n = Math.imul(n, 16777619);
    }
    return (n >>> 0).toString(36);
  }
  function viewKey(record) {
    if (!record) return "";
    return (
      record.mode +
      ":" +
      (record.ref
        ? record.ref.kind + ":" + record.ref.id
        : digest(record.content || ""))
    );
  }
  function preferredBuilder() {
    const mode = restoring ? active?.mode : readKey(MODE) || active?.mode;
    return mode === "nested" && typeof window.autoBuildNested === "function"
      ? window.autoBuildNested
      : window.autoBuild;
  }
  function targets() {
    return Array.from(
      root()?.querySelectorAll(
        "details.acc,.tl-organic-card,.lv-fluid-frame-card",
      ) || [],
    );
  }
  function info(card) {
    const section = card.matches("details.acc"),
      frame = card.matches(".lv-fluid-frame-card");
    const body = section
      ? card.querySelector(":scope > .sec")
      : frame
        ? card.querySelector("iframe")
        : card.querySelector(":scope > .tl-organic-body");
    const label = section
      ? card.querySelector(":scope > summary h2")?.textContent
      : frame
        ? body?.getAttribute("src")
        : body?.textContent;
    const kind = section ? "section" : frame ? "iframe" : "organic";
    return {
      section: section,
      frame: frame,
      body: body,
      kind: kind,
      sig: digest(kind + ":" + (label || "")),
    };
  }
  function layoutSnapshot() {
    const control = window.LVIframeResizeD7?.windowButton;
    return targets()
      .flatMap((card, i) => {
        const k = info(card),
          w = k.frame ? card.dataset.lvWidth : card.dataset.tlWidth;
        const h = k.frame ? k.body?.dataset.lvHeight : card.dataset.tlHeight;
        const edge = k.frame ? card.dataset.lvEdge : card.dataset.tlEdge;
        const cycle = k.section ? null : control?.getCycle(card);
        const scroll = !k.frame ? k.body?.scrollTop || 0 : 0;
        if (
          w === undefined &&
          h === undefined &&
          !scroll &&
          (!cycle || cycle.phase === "ready")
        )
          return [];
        return [
          {
            i: i,
            sig: k.sig,
            w: w,
            h: h,
            edge: edge,
            cycle: cycle,
            scroll: scroll,
            fullscreen: k.frame && card.hasAttribute("data-lv-fullscreen"),
          },
        ];
      })
      .slice(0, 300);
  }
  function applyLayout(view) {
    const control = window.LVIframeResizeD7?.windowButton;
    if (!Array.isArray(view?.windows)) return;
    const all = targets(),
      maxH = Math.max(400, innerHeight * 2),
      maxW = Math.max(1, document.documentElement.clientWidth);
    let fullscreen;
    const numeric = (v) =>
      v !== undefined && v !== null && Number.isFinite(Number(v));
    for (const record of view.windows) {
      const card = all[record.i];
      if (!card) continue;
      const k = info(card);
      if (k.sig !== record.sig) continue;
      if (k.frame && record.fullscreen) fullscreen = k.body;
      if (numeric(record.w)) {
        const key = k.frame ? "lvWidth" : "tlWidth",
          edge = k.frame ? "lvEdge" : "tlEdge";
        card.dataset[key] = String(
          Math.max(1, Math.min(maxW, Number(record.w))),
        );
        card.dataset[edge] = record.edge === "true" ? "true" : "false";
      }
      if (numeric(record.h) && k.body) {
        const h = Math.max(0, Math.min(maxH, Number(record.h)));
        const owner = k.frame ? k.body : card;
        owner.dataset[k.frame ? "lvHeight" : "tlHeight"] = String(h);
        owner.style.setProperty(
          k.frame ? "--lv-iframe-height" : "--tl-organic-height",
          h + "px",
        );
        card.toggleAttribute("data-tl-compact-height", h <= 56);
      }
      if (!k.section) {
        const grip = card.querySelector(
          k.frame
            ? ":scope > .lv-iframe-resize-handle"
            : ":scope > .tl-organic-grip",
        );
        control?.restoreCycle(card, grip, record.cycle);
      }
    }
    window.TLMonadaD7?.relayout?.();
    if (fullscreen) window.LVIframeResizeD7?.restoreFullscreen?.(fullscreen);
    for (const record of view.windows) {
      const card = all[record.i];
      if (!card || !record.scroll) continue;
      const k = info(card);
      if (k.sig === record.sig && !k.frame && k.body)
        k.body.scrollTop = record.scroll;
    }
  }
  function previousView(record) {
    const byKey = readKey(LAYOUTS) || {};
    return byKey[viewKey(record)] || null;
  }
  function applyOpen(view) {
    if (Array.isArray(view?.open)) {
      const open = new Set(view.open);
      sections().forEach((d, i) => (d.open = open.has(i)));
    }
  }
  function saveView() {
    if (
      !active ||
      restoring ||
      !showingDoc() ||
      pendingViewStamp === active.stamp
    )
      return;
    const view = {
      stamp: active.stamp,
      open: sections()
        .map((d, i) => (d.open ? i : -1))
        .filter((i) => i >= 0),
      scroll: window.scrollY || 0,
      windows: layoutSnapshot(),
    };
    writeKey(VIEW, view);
    const key = viewKey(active),
      map = readKey(LAYOUTS) || {};
    delete map[key];
    map[key] = view;
    for (const old of Object.keys(map).slice(0, -6)) delete map[old];
    writeKey(LAYOUTS, map);
  }
  function scheduleView() {
    clearTimeout(viewTimer);
    viewTimer = setTimeout(saveView, 160);
  }
  function capture(content, mode) {
    if (!content.trim() || !showingDoc()) return;
    const ref = findRef(content);
    active = {
      stamp: Math.max(Date.now(), (active?.stamp || 0) + 1),
      mode: mode,
      title: window.__current_title || "",
      ...(ref ? { ref: ref } : { content: content }),
    };
    writeKey(MODE, mode);
    saveRecord(active);
    clearTimeout(viewTimer);
    const current = active.stamp,
      prior = previousView(active);
    pendingViewStamp = current;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (active?.stamp !== current) return;
        if (prior) {
          applyOpen(prior);
          applyLayout(prior);
          if (Number.isFinite(prior.scroll)) window.scrollTo(0, prior.scroll);
        }
        pendingViewStamp = 0;
        saveView();
      }),
    );
  }
  function hook(name, mode) {
    const original = window[name];
    if (typeof original !== "function") return;
    window[name] = function (content) {
      const outer = depth === 0;
      if (outer && !restoring) {
        saveView();
        generation++;
      }
      depth++;
      try {
        const result = original.apply(this, arguments);
        if (outer && !restoring && typeof content === "string")
          capture(content, mode);
        return result;
      } finally {
        depth--;
      }
    };
  }
  hook("autoBuild", "flat");
  hook("autoBuildNested", "nested");
  function addResumeButton() {
    const welcome = root()?.querySelector(".welcome");
    if (!welcome || !active || welcome.querySelector("[data-tl-resume]"))
      return;
    if (active.ref && !resolve(active.ref)) return;
    const row = welcome.querySelector(".row");
    if (!row) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn";
    button.setAttribute("data-tl-resume", "");
    button.textContent = "Retomar último";
    button.addEventListener("click", () => restore(active));
    row.appendChild(button);
  }
  async function restore(record) {
    if (!isRecord(record)) return false;
    const value = record.ref
      ? resolve(record.ref)
      : { content: record.content, title: record.title };
    if (!value || !value.content.trim()) return false;
    const last = readKey(VIEW);
    const oldView = last?.stamp === record.stamp ? last : previousView(record);
    active = record;
    pendingViewStamp = 0;
    restoring = true;
    try {
      window.__current_doc_id = record.ref?.id || null;
      window.__current_title = value.title || record.title || "";
      const editor = document.getElementById("srcText");
      if (editor) editor.value = value.content;
      const pill =
        record.ref?.kind === "pill"
          ? Array.from(
              document.querySelectorAll("#kobDocPillsTrack [data-del]"),
            )
              .find((el) => el.dataset.del === record.ref.id)
              ?.closest(".kob-doc-pill")
          : null;
      if (pill) pill.click();
      else {
        const builder =
          record.mode === "nested" ? window.autoBuildNested : window.autoBuild;
        if (typeof builder !== "function") return false;
        builder(value.content);
      }
      if (Array.isArray(oldView?.open)) applyOpen(oldView);
      else if (sections()[0]) sections()[0].open = true;
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
      applyLayout(oldView);
      if (Number.isFinite(oldView?.scroll)) window.scrollTo(0, oldView.scroll);
      writeKey(MODE, record.mode);
      return true;
    } catch (error) {
      console.warn("[TLResumeD7]", error);
      return false;
    } finally {
      restoring = false;
    }
  }
  async function init() {
    const startingGeneration = generation;
    const record = await loadRecord();
    if (generation !== startingGeneration) return;
    if (record) {
      active = record;
      if (!(await restore(record))) addResumeButton();
    }
  }
  function boot() {
    const el = root();
    if (el) {
      new MutationObserver(addResumeButton).observe(el, {
        childList: true,
        subtree: true,
      });
      new MutationObserver(scheduleView).observe(el, {
        attributes: true,
        subtree: true,
        attributeFilter: [
          "data-tl-width",
          "data-tl-height",
          "data-lv-width",
          "data-lv-height",
          "data-tl-window-state",
        ],
      });
      el.addEventListener("scroll", scheduleView, true);
    }
    document.addEventListener(
      "toggle",
      (event) => {
        if (event.target.closest?.("#root details.acc")) scheduleView();
      },
      true,
    );
    window.addEventListener("scroll", scheduleView, { passive: true });
    window.addEventListener("pagehide", saveView);
    init().catch((error) => console.warn("[TLResumeD7]", error));
  }

  function saveEdited(content) {
    if (!active || restoring || typeof content !== 'string' || !showingDoc()) return;
    const old = active.ref ? resolve(active.ref)?.content : active.content;
    if (content === old) return;
    active = {...active, content, ref:null, stamp:Math.max(Date.now(), active.stamp+1)};
    pendingViewStamp = 0;
    saveRecord(active);
    saveView();
  }
  window.TLResumeD7 = {
    saveEdited,
    restore: restore,
    getCurrent: () => active,
    saveView: saveView,
    preferredBuilder: preferredBuilder,
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();


// ===== SCRIPT 59 / 62 =====

(()=>{const root=document.documentElement,btn=document.getElementById('tl-appearance');let mode;try{mode=localStorage.getItem('tl_appearance')}catch(_){};
function apply(v){root.dataset.tlAppearance=v;root.classList.toggle('theme-light',v==='light');btn.textContent=v==='light'?'☾ Dark':'☀ Light';try{localStorage.setItem('tl_appearance',v)}catch(_){}}
apply(mode|| (matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'));btn.addEventListener('click',()=>apply(root.dataset.tlAppearance==='light'?'dark':'light'));
})();


// ===== SCRIPT 60 / 62 =====

(() => {
  'use strict';
  const root = document.getElementById('root');
  window.TLNativeEditor = {showAdd(active) {
    root.querySelectorAll('.tl-gerardo-block-add').forEach(button => button.remove());
    if (!active) {
      if (context && !context.demo) closeImporter();
      return;
    }
    for (const record of tlSourceDocument?.changes || []) {
      const block = record.node;
      if (!root.contains(block) || !block.matches('summary > :is(h1,h2,h3,h4,h5,h6)')) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn tl-gerardo-block-add';
      button.dataset.ttsIgnore = '';
      button.dataset.noMonada = '';
      button.setAttribute('contenteditable', 'false');
      button.setAttribute('aria-label', 'Abrir Gerardo 369 depois deste bloco');
      button.title = 'Colar ou importar nesta seção';
      button.setAttribute('aria-label', 'Abrir Gerardo 369 neste título');
      button.textContent = '＋';
      button.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        openEntry(record, false, button);
      });
      block.parentElement.append(button);
    }
  }};
  const importer = document.getElementById('imp');
  const sourceField = document.getElementById('srcText');
  const textPanel = document.getElementById('tab-text');
  const flat = document.getElementById('tl-auto-flat');
  const nested = document.getElementById('tl-auto-nested');
  const destination = document.createElement('small');
  destination.className = 'tl-auto-destination';
  const status = document.createElement('small');
  status.className = 'tl-auto-status';
  status.setAttribute('role','status');
  const importButton = document.createElement('button');
  importButton.className = 'btn tl-auto-import';
  importButton.type = 'button';
  importButton.textContent = '＋ Importar';
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.id = 'tl-auto-input-file';
  fileInput.dataset.mdgenUpload = '1';
  fileInput.accept = '.txt,.md,.markdown,.html,.htm,text/plain,text/markdown,text/html';
  fileInput.hidden = true;
  textPanel.prepend(destination);
  textPanel.append(importButton, fileInput, status);
  let context = null, pickerRun = 0;
  const labels = { flat:flat.textContent, nested:nested.textContent };
  function resetEntry() {
    if (!context) return;
    const {draft,trigger} = context;
    context = null;
    pickerRun++;
    delete importer.dataset.tlAutoContext;
    sourceField.value = draft;
    status.textContent = '';
    destination.textContent = '';
    flat.textContent = labels.flat;
    nested.textContent = labels.nested;
    if (trigger?.isConnected) trigger.focus({preventScroll:true});
  }
  document.addEventListener('tl:importer-close', resetEntry);
  function openEntry(record = null, demo = false, trigger = document.activeElement) {
    if (!demo && (!tlBookEditOn || !tlSourceDocument)) return;
    if (context) return;
    context = {record, doc:tlSourceDocument, demo, draft:sourceField.value, trigger};
    pickerRun++;
    importer.dataset.tlAutoContext = demo ? 'demo' : 'insert';
    destination.textContent = demo ? 'Gerardo 369 · Auto‑Gerar' :
      record ? 'Inserir depois do bloco escolhido' : 'Adicionar ao final do documento';
    if (!demo) flat.textContent = record ? 'Inserir depois do bloco' : 'Adicionar ao final';
    sourceField.value = '';
    importer.querySelector('[data-tab="text"]').click();
    openImporter();
    sourceField.focus();
  }
  window.TLGerardoOpen = trigger => openEntry(null, true, trigger);
  importButton.onclick = () => fileInput.click();
  fileInput.addEventListener('change', async event => {
    event.stopImmediatePropagation();
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (!file || !context) return;
    if (!/\.(txt|md|markdown|html|htm)$/i.test(file.name)) {
      status.textContent = 'Escolha um arquivo TXT ou Markdown.';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      status.textContent = 'O limite por arquivo é 2 MB.';
      return;
    }
    const run = ++pickerRun;
    try {
      const text = (await file.text()).replace(/^\uFEFF/, '');
      if (!context || run !== pickerRun) return;
      sourceField.value = sourceField.value.trim() ? sourceField.value.trimEnd() + '\n\n' + text : text;
      status.textContent = file.name + ' carregado.';
      sourceField.focus();
    } catch (_) {
      if (context && run === pickerRun) status.textContent = 'Não consegui ler o arquivo.';
    }
  });

  importer.addEventListener('click', event => {
    if (!context) return;
    const clicked = event.target.closest('#tl-auto-flat,#tl-auto-nested,.btn-gen-inteligente');
    if (!clicked) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const session = context;
    let text = sourceField.value.trim();
    if (!text) { status.textContent = 'Cole um texto ou importe um arquivo.'; sourceField.focus(); return; }
    if (clicked.classList.contains('btn-gen-inteligente') && typeof generateSmartMD === 'function') {
      text = generateSmartMD(text);
    }
    // Conteúdo vindo do Gerardo é texto/Markdown; não executar HTML colado.
    const input = TLUniversalSource(text);
    if (session.demo) {
      closeImporter();
      (clicked===nested ? autoBuildNested : autoBuild)(input);
      return;
    }
    if (!tlBookEditOn || tlSourceDocument !== session.doc) { closeImporter(); return; }
    const currentMarkdown = tlSourceMarkdown();
    if (currentMarkdown === null) return;
    const book = session.record
      ? tlSourceMarkdown({at:session.record.end, markdown:input})
      : currentMarkdown.trimEnd() + '\n\n' + input + '\n';
    const build = session.doc.nested ? autoBuildNested : autoBuild;
    const lastY = window.scrollY;
    closeImporter();
    build(book);
    window.TLSetBookEditor?.(true, false);
    tlSaveLocalEdits();
    requestAnimationFrame(() => window.scrollTo({top:lastY,behavior:'instant'}));
    toast('Informações inseridas no documento.');
  }, true);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !context) return;
    event.preventDefault();
    event.stopPropagation();
    closeImporter();
  }, true);

  const preview = document.getElementById('tl-gerardo-preview');
  const previewFrame = preview.querySelector('iframe');
  preview.addEventListener('close', () => previewFrame.removeAttribute('src'));
  root.addEventListener('click', event => {
    const btn = event.target.closest('button[data-tl-gerardo-url]');
    if (!btn || preview.open) return;
    event.preventDefault();
    event.stopPropagation();
    if (tlBookEditOn) return;
    const url = TLGerardoURL(btn.dataset.tlGerardoUrl);
    if (!url) return;
    preview.querySelector('h2').textContent = btn.textContent.trim() || url.hostname;
    preview.querySelector('a').href = url.href;
    previewFrame.title = btn.textContent.trim() || 'Prévia do link';
    previewFrame.src = url.href;
    preview.showModal();
  }, true);

  // Camada de melodia independente do MPC. Nenhum áudio começa sozinho.
  const button=document.getElementById('tl2-doc-soneto');
  let ctx, output, sources=[], finish=0, generation=0;
  function unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try { ctx ||= new Audio(); if (ctx.state==='suspended') ctx.resume().catch(()=>{}); } catch (_) {}
  }
  window.TLSonetoUnlock = unlock;
  window.TLSonetoCue = desc => {
    if (window.Tone && typeof window.KOBSonoro?.sfx==='function') return window.KOBSonoro.sfx(desc);
    unlock();
    if (!ctx || ctx.state==='closed') return;
    const tag=String(desc).toLowerCase();
    const down=/impacto|batida|grave|explos/.test(tag);
    const first=ctx.currentTime+.01;
    const freqs=down?[160,77]:/cristal|brilho|sino/.test(tag)?[620,830,1040]:[330,470];
    freqs.forEach((freq,index)=>{
      const start=first+index*.055, length=down?.14:.19;
      const osc=ctx.createOscillator(), env=ctx.createGain();
      osc.type=down?'triangle':'sine';
      osc.frequency.setValueAtTime(freq,start);
      osc.frequency.exponentialRampToValueAtTime(freq*(down?.57:1.18),start+length);
      env.gain.setValueAtTime(.001,start);
      env.gain.exponentialRampToValueAtTime(.13,start+.015);
      env.gain.exponentialRampToValueAtTime(.001,start+length);
      osc.connect(env).connect(ctx.destination);
      osc.start(start); osc.stop(start+length+.01);
      osc.onended=()=>{osc.disconnect();env.disconnect();};
    });
  };
  function stop(){
    generation++;
    clearTimeout(finish);
    for (const oscillator of sources) { try { oscillator.stop(); } catch (_) {} }
    sources=[];
    output?.disconnect();
    output=null;
    button.setAttribute('aria-pressed','false');
    button.title='Tocar soneto do documento';
    button.setAttribute('aria-label',button.title);
  }
  button.addEventListener('click',async ()=>{
    if (output) { stop(); return; }
    const md = tlSourceMarkdown();
    if (!md?.trim()) { toast('Abra um documento para tocar o soneto.'); return; }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) { toast('Áudio indisponível neste navegador.'); return; }
    const run=++generation;
    try {
      ctx ||= new Audio();
      await ctx.resume();
      if (run!==generation) return;
      // Usa o texto do livro, não os descritores de efeitos ou o HTML incorporado.
      const words=(md.replace(/^\s*<iframe\b.*$/gim,'')
        .replace(/\[\[[^\]\n]*\]\]/g,'')
        .match(/[\p{L}]{2,}/gu)||[]).slice(0,48);
      if (!words.length) { toast('O documento não tem texto para gerar a melodia.'); return; }
      const mpcBpm=Number(window.KOBMPC?.state?.bpm);
      const beat=60/(Number.isFinite(mpcBpm)?Math.min(170,Math.max(55,mpcBpm)):100);
      const scale=[0,2,4,7,9];
      output=ctx.createGain();
      output.gain.value=.17;
      output.connect(ctx.destination);
      const first=ctx.currentTime+.06;
      words.forEach((word,i)=>{
        const start=first+i*beat/2;
        const value=[...word.toLowerCase()].reduce((acc,c)=>acc+c.codePointAt(0),0);
        const note=scale[value%scale.length]+(i%8<4?0:12);
        const oscillator=ctx.createOscillator(), envelope=ctx.createGain();
        oscillator.type='sine';
        oscillator.frequency.value=216*Math.pow(2,note/12);
        envelope.gain.setValueAtTime(.001,start);
        envelope.gain.exponentialRampToValueAtTime(.48,start+.025);
        envelope.gain.exponentialRampToValueAtTime(.001,start+beat*.72);
        oscillator.connect(envelope).connect(output);
        oscillator.start(start);
        oscillator.stop(start+beat*.74);
        oscillator.onended=()=>{ oscillator.disconnect(); envelope.disconnect(); };
        sources.push(oscillator);
      });
      button.setAttribute('aria-pressed','true');
      button.title='Parar soneto do documento';
      button.setAttribute('aria-label',button.title);
      finish=setTimeout(stop,1000*(words.length*beat/2+beat));
    } catch (_) { stop(); toast('Não consegui iniciar o soneto.'); }
  });
  window.addEventListener('pagehide',stop);
})();


// ===== SCRIPT 61 / 62 =====

function TLUniversalSource(value){
 const text=String(value??'').trim();
 const attr=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\r/g,'&#13;').replace(/\n/g,'&#10;');
 if(/^https:\/\/[^\s<>]+$/i.test(text)){
  try{const u=new URL(text);return '<iframe src="'+attr(u.href)+'" title="'+attr(u.hostname)+'" loading="lazy" allowfullscreen></iframe>\n\n[Abrir fora]('+u.href.replace(/\(/g,'%28').replace(/\)/g,'%29')+')';}catch(_){}
 }
 if(/^\s*(?:<!doctype\s+html|<html\b|<body\b|<head\b)/i.test(text))return '<iframe title="HTML importado" srcdoc="'+attr(text)+'" loading="lazy" allowfullscreen></iframe>';
 return text;
}
function TLUniversalCard(){
 const form=document.createElement('form');form.className='tl-demo-input-card';form.dataset.noMonada='';form.dataset.ttsIgnore='';
 form.innerHTML='<label>Escreva no card<textarea rows="4" placeholder="Cole texto, Markdown, HTML ou HTTPS…"></textarea></label><div class="tl-universal-actions"><button type="button" class="btn" aria-label="Importar arquivo">＋</button><input type="file" hidden accept=".txt,.md,.markdown,.html,.htm"><button type="submit" class="btn action">⚡ Gerar</button></div><small class="tl-universal-status" role="status"></small>';
 const field=form.querySelector('textarea'),file=form.querySelector('input'),status=form.querySelector('small');
 form.querySelector('button').onclick=()=>file.click();
 const edit=document.createElement('button');
 edit.type='button';edit.className='ge-open';edit.textContent='Editor';
 
 form.querySelector('.tl-universal-actions').insertBefore(edit,form.querySelector('[type=submit]'));
 file.addEventListener('change',async e=>{e.stopPropagation();const f=file.files[0];file.value='';if(!f)return;try{field.value=await f.text();status.textContent=f.name+' · pronto para gerar';}catch(_){status.textContent='Não consegui ler o arquivo.';}});
 form.addEventListener('submit',e=>{e.preventDefault();const input=TLUniversalSource(field.value);if(!input){status.textContent='Cole ou importe conteúdo.';return;}
 const editor=document.getElementById('srcText');let book=input,build=window.autoBuild;
 if(typeof tlSourceDocument!=='undefined'&&tlSourceDocument&&typeof tlSourceMarkdown==='function'){
 const doc=tlSourceDocument,record=doc.changes.find(r=>r.node===form);const current=tlSourceMarkdown();
 if(record&&current!==null){book=tlSourceMarkdown({at:record.end,markdown:input});build=doc.nested?window.autoBuildNested:window.autoBuild;}
 }
 if(editor)editor.value=book;build(book);
 });return form;
}
(()=>{for(const name of ['autoBuild','autoBuildNested']){const original=window[name];if(typeof original==='function')window[name]=function(value,...args){return original.call(this,TLUniversalSource(value),...args);};}
 if(typeof TLMakeDemoInput==='function')window.TLMakeDemoInput=TLUniversalCard;
 else if(typeof ACTIONS!=='undefined')ACTIONS.demo=()=>{const root=document.getElementById('root');const existing=root.querySelector('.tl-demo-input-card');if(existing){existing.querySelector('textarea').focus();return;}const host=document.createElement('details');host.className='acc';host.open=true;host.innerHTML='<summary>Gerardo 369</summary><div class="sec"></div>';host.querySelector('.sec').append(TLUniversalCard());root.prepend(host);};
})();


// ===== SCRIPT 62 / 62 =====

(() => {
'use strict';
/* OEM · motor e classificação */
const motor369 = {
  merge(a,b){
    const s1=a.split(/[.!?]+/).filter(s=>s.trim());
    const s2=b.split(/[.!?]+/).filter(s=>s.trim());
    const max=Math.max(s1.length,s2.length);
    let res='';
    for(let i=0;i<max;i++){
      const p=i%3;
      if(p===0&&s1[i])res+=s1[i].trim()+'. ';
      else if(p===1&&s2[i])res+=s2[i].trim()+'. ';
      else if(p===2&&s1[i])res+=s1[i].trim()+'. ';
      else if(s2[i])res+=s2[i].trim()+'. ';
    }
    return res;
  }
};
const G_META_RX = /\b(princ[íi]pio|padr[ãa]o|sempre|universal|estrutura|arquétipo|arqu[eé]tipo|metacamada|atemporal|transversal|qualquer contexto|aplica[çc][aá]vel)\b/i;
const G_NOISE_RX = /\b(hahah+|kkk+|aff+|nem vem|tipo assim|n[ée]\?|entendeu\?|tá ligado|tipo|saca|enfim|tipo\?)\b/i;
function splitIntoSentences(text){
  return String(text||'').replace(/\s+/g,' ').split(/(?<=[.!?…])\s+/).map(s=>s.trim()).filter(s=>s.length>0);
}
function classifyGerardo(s){
  const low=s.toLowerCase();
  const wordCount=s.split(/\s+/).length;
  if(G_NOISE_RX.test(low))return'noise';
  if(G_META_RX.test(low))return'meta';
  if(/\b(aconteceu|descobri|percebi|encontrei|resultado|dados|estudo|pesquisa|mudou|novo|nova|hoje|agora|lan[çc]ou|criou|produziu)\b/.test(low))return'fact';
  if(/\b(significa|importante|essencial|ponto|n[úu]cleo|eixo|impacto|por isso|isso muda|sentido)\b/.test(low))return'meaning';
  if(wordCount<=5)return'noise';
  if(/\d/.test(s))return'fact';
  return'ctx';
}


const by=id=>document.getElementById(id);
const headerActions=document.querySelector('#tl2-header .tl2-actions');
const modes=document.querySelector('#tl2-header .tl2-modes');
if(modes && headerActions){
  headerActions.append(modes);
  modes.style.cssText='display:flex;flex:none;align-items:center;white-space:nowrap';
  headerActions.prepend(by('tl2-doc-soneto'));
  headerActions.prepend(headerActions.querySelector('[data-tl2="tts"]'));
}
const panel=by('ge'), note=by('ge-note'), out=by('ge-out'), title=by('ge-title');
let timer, target='A', original='', layer='all', reading=null;
function notify(message){
  (panel.open?panel:document.body).append(note);
  note.textContent=message;
  clearTimeout(timer);
  timer=setTimeout(()=>note.textContent='',2700);
}
function current(){
  if(document.querySelector('#root .welcome')) return '';
  return (typeof tlSourceMarkdown==='function' ? tlSourceMarkdown() : null) ||
    (typeof tlCleanBook!=='undefined' && tlCleanBook?.lines?.join('\n')) || getCurrentMarkdown() || '';
}
const names={A:'Semente',B:'Espelho'};
for(const [key,name] of Object.entries(names)){
  const section=document.createElement('section');
  section.dataset.field=key;
  section.innerHTML=`<div class="ge-row"><strong>${name}</strong><button data-ge="readField" aria-label="Ouvir ${name}">▷ Ouvir</button></div>
    <textarea id="ge-${key}" rows="3" aria-label="${name}" placeholder="Texto, Markdown ou link HTTPS"></textarea>
    <input type="file" hidden accept=".txt,.md,.markdown,.html,.htm">
    <div class="ge-row"><button data-ge="paste">Colar</button><button data-ge="import">Importar</button><button data-ge="fieldPill">＋ Pílula</button><button class="go" data-ge="send">Enviar ${name}</button></div>`;
  const file=section.querySelector('input');
  file.onchange=async()=>{
    const f=file.files[0]; file.value='';
    if(!f)return;
    try{by('ge-'+key).value=await f.text();notify(name+' · '+f.name)}
    catch{notify('Falha ao ler o arquivo.')}
  };
  by('ge-fields').append(section);
}
const a=by('ge-A'), b=by('ge-B');
function library(){
  const docs=JSON.parse(localStorage.getItem(LIB_NS)||'[]');
  if(!Array.isArray(docs))throw Error('Biblioteca inválida');
  return docs;
}
function refresh(){
  const strip=by('ge-books');strip.replaceChildren();
  try{
    for(const doc of library()){
      if(!doc?.md)continue;
      const chip=document.createElement('button');
      chip.textContent=(doc.kind==='pill'?'◉ ':'▤ ')+doc.title;
      chip.onclick=()=>{by('ge-'+target).value=doc.md;notify('Carregado em '+names[target])};
      strip.append(chip);
    }
    if(!strip.childElementCount)strip.textContent='Sem documentos salvos.';
  }catch{strip.textContent='TL Library indisponível.'}
}
function save(md,caption,kind){
  if(!md?.trim()){notify('Não há texto para salvar.');return false}
  const now=new Date().toISOString();
  const doc={id:'doc_'+Date.now()+'_'+Math.random().toString(36).slice(2,8),
    title:caption.trim()||md.match(/^#\s+(.+)/m)?.[1]||md.trim().split('\n')[0].slice(0,55),
    createdAt:now,updatedAt:now,bytes:new Blob([md]).size,kind,md};
  try{
    libSave([doc,...library()]);
    if(!library().some(d=>d.id===doc.id && d.md===md))throw Error();
  }catch(e){notify(e.name==='QuotaExceededError'?'Sem espaço local. Texto mantido no editor.':'Não foi possível confirmar o salvamento.');return false}
  if(kind==='doc')try{localStorage.setItem('tl_last_doc_id',doc.id)}catch{}
  refresh();notify((kind==='pill'?'Pílula salva':'Documento salvo')+' na TL Library');
  return true;
}
function count(){
  by('ge-count').textContent=out.value.length+' caracteres · '+(layer==='all'?'texto completo':'recorte · Tudo restaura o original');
}
function showLayer(key){
  if(layer==='all')original=out.value;
  layer=key;
  out.value=key==='all'?original:splitIntoSentences(original).filter(s=>{
    const type=classifyGerardo(s);
    return (type==='meaning'?'ctx':type)===key;
  }).join('\n\n');
  out.readOnly=key!=='all';
  for(const el of panel.querySelectorAll('[data-layer]'))el.setAttribute('aria-pressed',String(el.dataset.layer===key));
  count();
}
function result(value){
  if(!value.trim())return notify('Preencha o campo primeiro.');
  layer='all';out.value=value;showLayer('all');out.scrollIntoView({block:'center'});notify('Resultado atualizado');
}
out.oninput=count;
by('ge-mode').onchange=()=>by('ge-hint').textContent=by('ge-mode').value==='369'?'Seleção parcial para prosa. Pode omitir frases e separar links.':'Preserva os dois textos na ordem acima.';
function stop(){
  if(!reading)return;
  reading.textContent='▷ Ouvir';reading=null;
  speechSynthesis.cancel();
}
function read(text,btn){
  const same=reading===btn;stop();if(same)return;
  if(!window.speechSynthesis)return notify('Voz indisponível.');
  const clean=text.replace(/<[^>]*>/g,' ').replace(/\[\[sfx\|.*?\]\]/gi,' ').replace(/\[\[btn:[^|\]]+\|([^\]]+)\]\]/gi,'$1').trim();
  if(!clean)return notify('Sem texto para narrar.');
  const u=new SpeechSynthesisUtterance(clean);
  u.lang='pt-BR';reading=btn;btn.textContent='■ Parar';
  u.onend=u.onerror=e=>{if(reading===btn){reading=null;btn.textContent='▷ Ouvir';if(e.type==='error')notify('Voz indisponível.')}};
  speechSynthesis.cancel();speechSynthesis.speak(u);
}
panel.onclose=()=>{stop();if(panel.contains(note))document.body.append(note)};
function open(){
  if(panel.open)return;
  refresh();panel.showModal();panel.scrollTop=0;
}
panel.addEventListener('click',async e=>{
  const btn=e.target.closest('button');if(!btn)return;
  if(btn.dataset.layer)return showLayer(btn.dataset.layer);
  const section=btn.closest('[data-field]'), field=section?.querySelector('textarea');
  switch(btn.dataset.ge){
    case 'close':panel.close();break;
    case 'current':{
      const md=current();if(!md.trim())return notify('Abra um documento primeiro.');
      by('ge-'+target).value=md;notify('Documento em '+names[target]);break;
    }
    case 'swap':[a.value,b.value]=[b.value,a.value];notify('Campos invertidos');break;
    case 'paste':
      try{const txt=await navigator.clipboard.readText();field.setRangeText(txt,field.selectionStart,field.selectionEnd,'end');notify('Colado')}
      catch{field.focus();notify('Toque e segure no campo para colar.')}break;
    case 'import':section.querySelector('input').click();break;
    case 'fieldPill':save(field.value,'','pill');break;
    case 'send':result(field.value);break;
    case 'toA':case 'toB':
      target=btn.dataset.ge.slice(-1);
      for(const el of panel.querySelectorAll('[data-ge^="to"]'))el.setAttribute('aria-pressed',String(el===btn));break;
    case 'readField':read(field.value,btn);break;
    case 'read':read(out.value,btn);break;
    case 'date':
      if(out.readOnly)return notify('Selecione Tudo para editar.');
      out.setRangeText(new Date().toLocaleDateString('pt-BR'),out.selectionStart,out.selectionEnd,'end');count();break;
    case 'merge':
      if(!a.value.trim()||!b.value.trim())return notify('Preencha Semente e Espelho.');
      result(by('ge-mode').value==='369'?motor369.merge(a.value,b.value):a.value+'\n\n'+b.value);break;
    case 'pill':save(out.value,title.value,'pill');break;
    case 'create':{
      if(!out.value.trim())return notify('Envie um texto ou faça a fusão.');
      const md=TLUniversalSource(out.value);
      if(!save(md,title.value,'doc'))return;
      stop();panel.close();
      try{
        by('srcText').value=md;window.autoBuild(md);
        if(title.value.trim()&&by('docTitle'))by('docTitle').value=title.value.trim();
        notify('Documento salvo na TL Library');
      }catch{notify('Documento salvo. Falha ao abrir.')}
      break;
    }
  }
});
window.addEventListener('click',e=>{
  const btn=e.target.closest?.('button');if(!btn)return;
  if (btn.closest('#ge,.tl-gerardo-entry,.tl-universal-actions')) {
    btn.classList.add('ge-tap');
    setTimeout(()=>btn.classList.remove('ge-tap'),185);
  }
  if(btn.matches('.ge-open,[data-action="save"],[data-tl2="tts"]')){
    e.preventDefault();e.stopImmediatePropagation();
    if(btn.matches('.ge-open')){
      const draft=btn.closest('form')?.querySelector('textarea')?.value;
      if(draft?.trim()) a.value=draft;
      open();
    }
    else if(btn.dataset.action==='save')save(current(),by('docTitle')?.value||'','doc');
    else if(window.geToggleVoice)window.geToggleVoice();
    else notify('Voz indisponível.');
  }
},true);
})();
