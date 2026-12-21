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
