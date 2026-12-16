/* 43 · Beauty v3 block parser + Livro Vivo CSS · no autoBuild, no shell injection */
(()=>{'use strict';if(window.KOBBeauty)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function inlineMD(s){const parts=[];const hold=h=>'\uE000'+(parts.push(h)-1)+'\uE001';const safeURL=u=>{try{const v=new URL(u,document.baseURI);return /^https?:$/.test(v.protocol)?v.href:'';}catch(_){return '';}};
let text=String(s).replace(/`([^`]+)`/g,(_,t)=>hold('<code class="code-inline">'+esc(t)+'</code>'));
text=text.replace(/\[\[(sfx\|[^\]]+|btn:[\w:-]+(?:\|[^\]]*)?)\]\]/gi,(_,v)=>{const i=v.indexOf('|'),sfx=v.startsWith('sfx|'),act=sfx?v.slice(4):v.slice(4,i<0?undefined:i),label=sfx?act:i<0?act:v.slice(i+1);return hold('<button type="button" class="btn action" data-tts-ignore '+(sfx?'data-sfx':'data-action')+'="'+esc(act)+'">'+esc(label)+'</button>');});
text=text.replace(/(!?)\[([^\]]*)\]\(([^)]+)\)/g,(_,img,t,u)=>{const url=safeURL(u);return hold(!url?esc(t):img?'<img class="md-img" loading="lazy" alt="'+esc(t)+'" src="'+esc(url)+'">':'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(t)+'</a>');});
text=text.replace(/https?:\/\/[^\s<>]+/g,u=>{const url=safeURL(u);return url?hold('<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(u)+'</a>'):u;});
return esc(text).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/(^|[^*])\*([^*]+)\*(?!\*)/g,'$1<em>$2</em>').replace(/~~([^~]+)~~/g,'<del>$1</del>').replace(/\uE000(\d+)\uE001/g,(_,i)=>parts[+i]||'');}
  function renderMarkdown(md) {
    if (!md) return "";
    const lines = String(md).replace(/\r\n?/g, "\n").split("\n");
    const out = [];
    let i = 0;
    let inCode = false;
    let codeLang = "";
    let codeBuf = [];

    function flushCode() {
      if (!codeBuf.length && !inCode) return;
      const pre = document.createElement("pre");
      pre.className = "md-code";
      const code = document.createElement("code");
      if (codeLang) code.className = `lang-${codeLang}`;
      code.textContent = codeBuf.join("\n");
      pre.appendChild(code);
      out.push(pre.outerHTML);
      codeBuf = [];
      inCode = false;
      codeLang = "";
    }

    function pushBlock(tag, className, content) {
      const el = document.createElement(tag);
      if (className) el.className = className;
      if (content) el.innerHTML = content;
      out.push(el.outerHTML);
    }

    while (i < lines.length) {
      const line = lines[i];

      // Fences de código
      const fenceOpen = line.match(/^\s*(?:```|''')\s*([\w-]*)\s*$/);
      if (!inCode && fenceOpen) {
        flushCode();
        inCode = true;
        codeLang = fenceOpen[1] || "";
        i++;
        continue;
      }
      if (inCode) {
        const fenceClose = line.match(/^\s*(?:```|''')\s*$/);
        if (fenceClose) {
          flushCode();
        } else {
          codeBuf.push(line);
        }
        i++;
        continue;
      }

      // Setext + equations: Beauty Base / Livro Vivo.
      if(line.trim() && i+1<lines.length && /^\s*(?:=+|-+)\s*$/.test(lines[i+1])){pushBlock(/^\s*=/.test(lines[i+1])?'h1':'h2','',inlineMD(line.trim()));i+=2;continue;}
      if(/^\s*\$\$\s*$/.test(line)){let buf=[];i++;while(i<lines.length&&!/^\s*\$\$\s*$/.test(lines[i]))buf.push(lines[i++]);if(i<lines.length)i++;pushBlock('div','equation',esc(buf.join('\n')));continue;}
      // Headings
      const hMatch = line.match(/^\s*(#{1,6})\s+(.+)/);
      if (hMatch) {
        const level = hMatch[1].length;
        const text = inlineMD(hMatch[2].trim());
        pushBlock(`h${level}`, "", text);
        i++;
        continue;
      }

      // HR
      if (/^\s*(?:---|\*\*\*)\s*$/.test(line)) {
        pushBlock("hr", "hr", "");
        i++;
        continue;
      }

      // Blockquotes aninhados
      if (/^\s*>+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*>+/.test(lines[i])) {
          const m = lines[i].match(/^\s*(>+)\s?(.*)/);
          items.push({ level: m[1].length, text: m[2] });
          i++;
        }
        const rootBQ = document.createElement("blockquote");
        rootBQ.className = "bq";
        let currentLevel = 1;
        const stack = [rootBQ];
        items.forEach(({ level, text }) => {
          while (level > currentLevel) {
            const inner = document.createElement("blockquote");
            inner.className = "bq";
            stack[stack.length - 1].appendChild(inner);
            stack.push(inner);
            currentLevel++;
          }
          while (level < currentLevel) {
            stack.pop();
            currentLevel--;
          }
          const div = document.createElement("div");
          div.className = "bq-line";
          div.innerHTML = inlineMD(text);
          stack[stack.length - 1].appendChild(div);
        });
        out.push(rootBQ.outerHTML);
        continue;
      }

      // Callouts
      const callMatch = line.match(/^\s*(::(info|warn|tip|note|success|danger)|::\.|:|\?)\s+(.*)/i);
      if (callMatch) {
        let marker = callMatch[1].toLowerCase();
        let kind = "note";
        if (marker === "::.") kind = "aside";
        else if (marker === ":") kind = "note";
        else if (marker === "?") kind = "question";
        else kind = (callMatch[2] || "info").toLowerCase();

        let textBuf = [callMatch[3]];
        let j = i + 1;
        while (j < lines.length) {
          const next = lines[j].trim();
          if (!next) break;
          if (/^\s*(::(info|warn|tip|note|success|danger)|::\.|:|\?|#{1,6}|[-*+]|\d+\.)\s+/.test(next) || /^\|/.test(next) || /^```/.test(next)) break;
          textBuf.push(next);
          j++;
        }
        i = j;
        const content = inlineMD(textBuf.join(" "));
        pushBlock("div", `callout ${kind}`, content);
        continue;
      }

      // Tabelas
      if (/^\s*\|.*\|\s*$/.test(line)) {
        const rows = [];
        while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) {
          rows.push(lines[i].trim());
          i++;
        }
        const table = document.createElement("table");
        table.className = "md-table";
        rows.forEach((r, idx) => {
          const cells = r.slice(1, -1).split("|").map(c => c.trim());
          if (idx === 1 && cells.every(c => /^:?-{3,}:?$/.test(c))) return;
          const tr = document.createElement("tr");
          cells.forEach(c => {
            const cell = document.createElement(idx === 0 ? "th" : "td");
            cell.innerHTML = inlineMD(c);
            tr.appendChild(cell);
          });
          table.appendChild(tr);
        });
        out.push(table.outerHTML);
        continue;
      }

      // Listas
      const listMatch = line.match(/^\s*((?:[-*+])\s+|\d+\.\s+)(.*)/);
      if (listMatch) {
        const ordered = /^\s*\d+\.\s+/.test(line);
        const tag = ordered ? "ol" : "ul";
        const list = document.createElement(tag);
        list.className = "md-list";

        while (i < lines.length) {
          const l = lines[i];
          const m = l.match(/^\s*((?:[-*+])\s+|\d+\.\s+)(.*)/);
          if (!m || /^\s*\d+\.\s+/.test(l)!==ordered) break;
          const raw = m[2];
          const task = raw.match(/^\s*\[( |x|X)\]\s*(.*)/);
          const li = document.createElement("li");
          if (task) {
            list.classList.add("md-task");
            const box = document.createElement("input");
            box.type = "checkbox";
            box.checked = /x/i.test(task[1]); if(box.checked)box.setAttribute("checked", "");
            box.disabled = true;
            const span = document.createElement("span");
            span.innerHTML = inlineMD(task[2]);
            li.appendChild(box);
            li.appendChild(span);
          } else {
            li.innerHTML = inlineMD(raw);
          }
          list.appendChild(li);
          i++;
        }
        out.push(list.outerHTML);
        continue;
      }

      // Preserve unfenced box drawing (Beauty ASCII).
      if(/[─│┌┐└┘╭╮╰╯═╬╠╣╦╩]/.test(line)){let buf=[];while(i<lines.length&&lines[i].trim()&&/[─│┌┐└┘╭╮╰╯═╬╠╣╦╩]/.test(lines[i]))buf.push(lines[i++]);pushBlock('pre','md-code',esc(buf.join('\n')));continue;}
      // Parágrafos
      if (line.trim() === "") {
        i++;
        continue;
      }
      const p = document.createElement("p");
      p.innerHTML = inlineMD(line.trim());
      out.push(p.outerHTML);
      i++;
    }

    flushCode();
    return out.join("\n\n");
  }


function beautify(root){const doc=root.ownerDocument;const q=s=>[...root.querySelectorAll(s)];
for(const list of q('ul,ol')){if(list.closest('.no-beauty')||list.parentElement?.closest('li'))continue;list.classList.add(list.tagName==='OL'?'ol-neo':'ul-neo');if(!list.closest('.list-card')){const w=doc.createElement('div');w.className='list-card';list.before(w);w.append(list);}}
for(const pre of q('pre')){if(pre.closest('.ascii-card,.no-beauty'))continue;const t=pre.textContent;if((t.match(/[─│┌┐└┘╭╮╰╯═╬╠╣╦╩]/g)||[]).length>=4){const f=doc.createElement('figure');f.className='ascii-card';pre.before(f);f.append(pre);}}
for(const p of q('p,li,h1,h2,h3,h4,h5,h6')){if(p.closest('.no-beauty')||p.dataset.inlineProcessed)continue;p.dataset.inlineProcessed='1';if(p.tagName==='P'&&p.textContent.trim().endsWith('?'))p.classList.add('q-card');if(/^[^:\n]{3,}:\s*$/.test(p.textContent))p.classList.add('kv-head');const walker=doc.createTreeWalker(p,4);const ns=[];while(walker.nextNode()){const n=walker.currentNode;if(!n.parentElement.closest('code,pre,button,a,strong,.chip,.span-paren'))ns.push(n);}for(const n of ns){const t=n.textContent,rx=/(\([^)\n]+\)|\[\[([^\[\]]+)\]\]|\[([^\[\]]+)\]|\b[\p{L}\p{N}_]+:(?=\s|$))/gu;let last=0,m;const frag=doc.createDocumentFragment();while((m=rx.exec(t))){frag.append(doc.createTextNode(t.slice(last,m.index)));const e=doc.createElement(m[0].endsWith(':')?'strong':'span');e.className=m[0].endsWith(':')?'kv-key':m[0].startsWith('(')?'span-paren':m[2]?'chip-btn':'chip';e.textContent=m[0];frag.append(e);last=rx.lastIndex;}if(last){frag.append(doc.createTextNode(t.slice(last)));n.replaceWith(frag);}}}
for(const e of q('table')){if(!e.closest('.table-scroll')){const w=doc.createElement('div');w.className='table-scroll';e.before(w);w.append(e);}}
for(const host of q('pre,blockquote,.callout,.equation,.list-card')){if(host.closest('.no-beauty')||host.querySelector(':scope > .copy-hint'))continue;const b=doc.createElement('button');b.type='button';b.className='copy-hint';b.textContent='Copiar';b.dataset.beautyCopy='1';b.setAttribute('data-tts-ignore','');host.prepend(b);}return root;}
const CSS="\n/* ========== VARIÁVEIS BASE (Nebula) ========== */\n:root{\n  --grad-a:#78e3ff;\n  --grad-b:#b978ff;\n  --bg:#070b14;\n  --panel:#0c1120;\n  --ink:#eaf6ff;\n  --muted:#9db0cc;\n  --radius:18px;\n  --glow:0 0 20px rgba(120,240,255,.04) inset,0 0 60px rgba(180,120,255,.05);\n  --ring:0 0 0 1px rgba(255,255,255,.08) inset,0 0 40px rgba(102,255,255,.08);\n}\n\n/* ========== RESET + FUNDO ========== */\n*{box-sizing:border-box}\nhtml,body{height:100%;margin:0}\nbody{\n\n  color:var(--ink);\n  font:400 16px/1.65 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;\n}\n.wrap{max-width:900px;margin:0 auto;padding:20px}\n\n/* ========== CARDS (details.acc) ========== */\ndetails.acc{\n  border-radius:var(--radius);\n  background:rgba(255,255,255,.03);\n  border:1px solid rgba(255,255,255,.1);\n  box-shadow:var(--glow);\n  margin:14px 0;\n  transition:.25s all ease;\n}\ndetails.acc:hover{box-shadow:0 0 25px rgba(120,240,255,.08),0 0 80px rgba(180,120,255,.1);}\nsummary{\n  display:flex;align-items:center;gap:10px;\n  padding:14px 16px;cursor:pointer;\n}\nsummary::-webkit-details-marker{display:none}\nsummary h2{margin:0;font-size:1.2rem;color:var(--ink);text-shadow:0 0 12px rgba(120,240,255,.4);}\n.chev{\n  width:10px;height:10px;\n  border-right:2px solid var(--ink);\n  border-bottom:2px solid var(--ink);\n  transform:rotate(-45deg);\n  transition:.2s;\n}\ndetails[open] .chev{transform:rotate(45deg)}\n.sec{padding:0 16px 16px}\n\n/* ========== BLOCOS INTERNOS ========== */\nblockquote,.equation,.callout{\n  border-radius:12px;\n  padding:12px 14px;\n  margin:12px 0;\n  position:relative;\n}\n.copy-hint{\n  position:absolute;right:10px;top:10px;\n  font-size:.8rem;opacity:.6;\n  pointer-events:none;\n}\nblockquote{border-left:3px solid var(--grad-a);background:rgba(255,255,255,.03);}\n.equation{background:rgba(255,255,255,.03);font-family:ui-monospace,monospace;white-space:pre-wrap;}\n.callout{border-left:3px solid var(--grad-b);background:rgba(255,255,255,.03);}\n.callout.note{border-color:#7ad0ff}\n.callout.warn{border-color:#ffda7a}\n.callout.tip{border-color:#9ff7b9}\n.callout.aside{border-color:var(--muted)}\n.callout.success{border-color:#9ff7b9}\n.callout.danger{border-color:#ff9f9f}\n.callout.question{border-color:#b7a6ff}\n\n/* ========== CÓDIGO, TABELAS, LISTAS ========== */\npre.md-code{\n  position:relative;\n  background:rgba(255,255,255,.03);\n  border:1px solid rgba(255,255,255,.08);\n  padding:12px 14px;border-radius:12px;\n  overflow:auto;\n  font:500 13px/1.5 ui-monospace,SFMono-Regular,Consolas,monospace;\n  margin:12px 0;\n}\ncode.code-inline{background:rgba(255,255,255,.06);padding:.1rem .3rem;border-radius:6px;}\n\ntable.md-table{width:100%;border-collapse:collapse;margin:12px 0;border-radius:12px;overflow:hidden}\ntable.md-table th,table.md-table td{border:1px solid rgba(255,255,255,.12);padding:8px 10px;vertical-align:top}\ntable.md-table th{background:rgba(255,255,255,.06);font-weight:700}\n\nul.md-list,ol.md-list{padding-left:1.1rem;margin:10px 0}\nul.md-task{list-style:none;padding-left:0}\nul.md-task li{display:flex;gap:.5rem;align-items:flex-start;margin:6px 0}\nul.md-task input[type=checkbox]{accent-color:var(--grad-a);pointer-events:none}\n\n.hr{height:1px;border:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.2),transparent);margin:16px 0}\nimg.md-img{max-width:100%;display:block;margin:10px auto;border-radius:12px}\n\n/* ========== BOTÕES ========== */\n.btn{\n  display:inline-block;\n  border:1px solid rgba(255,255,255,.15);\n  background:linear-gradient(45deg,rgba(120,240,255,.15),rgba(180,120,255,.12));\n  border-radius:12px;\n  padding:.55rem .8rem;\n  color:var(--ink);\n  backdrop-filter:blur(8px);\n  box-shadow:0 0 20px rgba(120,240,255,.15);\n  cursor:pointer;\n  font:inherit;\n  transition:.25s ease;\n}\n.btn:hover{background:linear-gradient(45deg,rgba(120,240,255,.25),rgba(180,120,255,.2));}\n\n/* ========== FAB ========== */\n#fab{position:fixed;right:14px;bottom:14px;z-index:100;display:flex;flex-direction:column;gap:10px}\n.fab-btn{\n  width:56px;height:56px;border-radius:50%;\n  border:1px solid rgba(255,255,255,.14);\n  background:linear-gradient(42deg,var(--grad-a),var(--grad-b));\n  color:#000;font-weight:900;font-size:1.2rem;\n  cursor:pointer;box-shadow:var(--ring);\n}\n#fab .menu{display:none;position:absolute;right:62px;bottom:0;flex-direction:column;gap:8px}\n#fab.open .menu{display:flex}\n\n/* ========== TOASTS ========== */\n#toasts{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;gap:6px;z-index:99}\n.toast{background:rgba(0,0,0,.7);color:#fff;padding:10px 14px;border-radius:10px;animation:fade 2s forwards}\n@keyframes fade{0%{opacity:0;transform:translateY(10px)}15%{opacity:1;transform:translateY(0)}85%{opacity:1}100%{opacity:0;transform:translateY(-10px)}}\n\n/* ========== IMPORTER ========== */\n#imp{position:fixed;inset:0;display:none;z-index:50;background:rgba(0,0,0,.5);backdrop-filter:blur(10px)}\n#imp .panel{\n  position:absolute;bottom:0;left:0;right:0;\n  background:var(--panel);\n  border-top:1px solid rgba(255,255,255,.1);\n  border-radius:20px 20px 0 0;\n  padding:16px;\n}\n.tabs{display:flex;gap:10px;margin-bottom:10px}\n.tab{flex:1;text-align:center;padding:8px;border-radius:8px;background:rgba(255,255,255,.08);cursor:pointer}\n.tab.active{background:linear-gradient(42deg,var(--grad-a),var(--grad-b));color:#000;font-weight:700}\n.tab-content{display:none}\n.tab-content.active{display:block}\ntextarea{\n  width:100%;height:160px;\n  border-radius:10px;border:1px solid rgba(255,255,255,.1);\n  background:#0a0e18;color:var(--ink);\n  padding:12px;font:inherit;\n}\n\n/* ========== PRINT ========== */\n@page{size:A4;margin:18mm}\n@media print{#fab,#imp,#toasts,.copy-hint{display:none!important}body{background:#fff;color:#000}details.acc{background:#fff;border-color:#ddd;box-shadow:none}}\n\n\n  /* ===== Estilos para os elementos gerados pelo parser ===== */\n  /* (já existem no NEBULA_MIN_CORE, mas garantimos que estão aqui) */\n  .md-code {\n    background: rgba(255,255,255,.05);\n    border: 1px solid rgba(255,255,255,.1);\n    border-radius: 12px;\n    padding: 12px 14px;\n    overflow: auto;\n    font: 500 13px/1.5 ui-monospace, monospace;\n    margin: 12px 0;\n  }\n  .code-inline {\n    background: rgba(255,255,255,.08);\n    padding: .1rem .3rem;\n    border-radius: 6px;\n    font-size: .9em;\n  }\n  .md-table {\n    width: 100%;\n    border-collapse: collapse;\n    margin: 12px 0;\n    border-radius: 12px;\n    overflow: hidden;\n  }\n  .md-table th, .md-table td {\n    border: 1px solid rgba(255,255,255,.12);\n    padding: 8px 10px;\n    vertical-align: top;\n  }\n  .md-table th {\n    background: rgba(255,255,255,.06);\n    font-weight: 700;\n  }\n  .md-list, .md-task {\n    padding-left: 1.1rem;\n    margin: 10px 0;\n  }\n  .md-task {\n    list-style: none;\n    padding-left: 0;\n  }\n  .md-task li {\n    display: flex;\n    gap: .5rem;\n    align-items: flex-start;\n    margin: 6px 0;\n  }\n  .md-task input[type=checkbox] {\n    accent-color: var(--grad-a, #78e3ff);\n    pointer-events: none;\n    margin-top: 4px;\n  }\n  .bq {\n    border-left: 3px solid var(--grad-a, #78e3ff);\n    background: rgba(255,255,255,.03);\n    border-radius: 12px;\n    padding: 10px 12px;\n    margin: 12px 0;\n    position: relative;\n  }\n  .bq .bq-line {\n    margin: 6px 0;\n  }\n  .bq blockquote {\n    margin: 8px 0 8px 20px;\n    border-left: 2px solid rgba(255,255,255,.15);\n    padding-left: 10px;\n  }\n  .callout {\n    border-left: 3px solid var(--grad-b, #b978ff);\n    background: rgba(255,255,255,.03);\n    border-radius: 12px;\n    padding: 12px 14px;\n    margin: 12px 0;\n    position: relative;\n  }\n  .callout.note { border-color: #7ad0ff; }\n  .callout.warn { border-color: #ffda7a; }\n  .callout.tip  { border-color: #9ff7b9; }\n  .callout.aside { border-color: var(--muted, #9db0cc); }\n  .callout.success { border-color: #9ff7b9; }\n  .callout.danger { border-color: #ff9f9f; }\n  .callout.question { border-color: #b7a6ff; }\n  .copy-hint {\n    position: absolute;\n    right: 10px;\n    top: 10px;\n    font-size: .8rem;\n    opacity: .6;\n    pointer-events: none;\n  }\n  .md-img {\n    max-width: 100%;\n    display: block;\n    margin: 10px auto;\n    border-radius: 12px;\n  }\n  .hr {\n    height: 1px;\n    border: 0;\n    background: linear-gradient(90deg, transparent, rgba(255,255,255,.2), transparent);\n    margin: 16px 0;\n  }\n  /* Ajuste fino para previews */\n  .preview-markdown {\n    font-size: 13px;\n    line-height: 1.5;\n    max-height: 120px;\n    overflow: hidden;\n    mask-image: linear-gradient(to bottom, black 60%, transparent);\n    -webkit-mask-image: linear-gradient(to bottom, black 60%, transparent);\n  }\n  .preview-markdown h1, .preview-markdown h2, .preview-markdown h3 {\n    margin: 4px 0;\n    font-size: inherit;\n    font-weight: 600;\n  }\n  .preview-markdown p {\n    margin: 4px 0;\n  }\n  .reader-markdown {\n    padding: 16px;\n    max-width: 720px;\n    margin: 0 auto;\n  }\n  .reader-markdown h1 { font-size: 1.8rem; margin: 1.2rem 0 .6rem; }\n  .reader-markdown h2 { font-size: 1.5rem; margin: 1rem 0 .4rem; }\n  .reader-markdown h3 { font-size: 1.2rem; margin: .8rem 0 .3rem; }\n  .reader-markdown p { margin: .6rem 0; line-height: 1.6; }\n  .reader-markdown blockquote { margin: .8rem 0; }\n  .reader-markdown table { margin: 1rem 0; }\n  .reader-markdown ul, .reader-markdown ol { margin: .6rem 0; padding-left: 1.5rem; }\n  .reader-markdown .callout { margin: .8rem 0; }\n\n:root{--grad-a:#ff00ff;--grad-b:#00ffff;--bg:#07080c;--bg2:#0b0e16;--panel:#0e1220;--ink:#e8ecf6;--muted:#a2acc5;--gold:#f7d774;--cyan:#67e6ff;--blur:14px;--radius:18px;--maxw:900px;--pad:20px;--ring:0 0 0 1px rgba(255,255,255,.08) inset,0 0 40px rgba(102,255,255,.08);--glow:0 10px 30px rgba(0,0,0,.35),0 0 80px rgba(0,255,255,.08)}\n.theme-gold{--grad-a:#ffd54a;--grad-b:#ff8a00;--cyan:#ffd97a;--gold:#ffe08a;--panel:#12100b;--bg:#0a0906;--ink:#fff6db;--muted:#d3c6a2}\n.theme-thermal{--grad-a:#ff7ae6;--grad-b:#ff7a00;--cyan:#ffc29d;--gold:#ffc6f3;--panel:#160e15;--bg:#0b0710;--ink:#ffeefe;--muted:#d4bcd2}\n*{box-sizing:border-box}html,body{height:100%;margin:0}body{background:var(--bg);color:var(--ink);font:400 16px/1.65 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;overflow-x:hidden}\n.nebula{position:fixed;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(1200px 800px at 20% -10%, color-mix(in oklab, var(--grad-a) 20%, transparent), transparent 60%),radial-gradient(900px 700px at 110% 10%, color-mix(in oklab, var(--grad-b) 18%, transparent), transparent 50%)}\n.wrap{max-width:var(--maxw);margin:0 auto;padding:calc(12px + env(safe-area-inset-top)) var(--pad) calc(100px + env(safe-area-inset-bottom))}\ndetails.acc{border-radius:16px;background:linear-gradient(0deg,rgba(255,255,255,.02),rgba(255,255,255,.03)),var(--panel);border:1px solid rgba(255,255,255,.08);box-shadow:var(--glow);margin:14px 0}\nsummary{display:flex;align-items:center;gap:10px;padding:14px 16px;cursor:pointer}summary::-webkit-details-marker{display:none}.chev{width:10px;height:10px;border-right:2px solid var(--ink);border-bottom:2px solid var(--ink);transform:rotate(-45deg);transition:.2s}details[open] .chev{transform:rotate(45deg)}.sec{padding:0 16px 16px}\nblockquote,.equation,.blockcoach{border-radius:12px;padding:12px 14px;margin:12px 0;position:relative}.copy-hint{position:absolute;right:10px;top:10px;font-size:.8rem;opacity:.6}blockquote{border-left:3px solid var(--cyan);background:rgba(255,255,255,.03)}.equation{background:rgba(255,255,255,.03);font-family:ui-monospace,monospace}\n\n/* === Markdown+ blocks === */\npre.md-code{position:relative;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);\n  padding:12px 14px;border-radius:12px;overflow:auto;font:500 13px/1.5 ui-monospace,SFMono-Regular,Consolas,monospace;margin:12px 0}\npre.md-code .copy-hint{position:absolute;right:10px;top:10px;font-size:.8rem;opacity:.6}\ncode.code-inline{background:rgba(255,255,255,.06);padding:.1rem .3rem;border-radius:6px}\n\ntable.md-table{width:100%;border-collapse:collapse;margin:12px 0;border-radius:12px;overflow:hidden}\ntable.md-table th,table.md-table td{border:1px solid rgba(255,255,255,.12);padding:8px 10px;vertical-align:top}\ntable.md-table th{background:rgba(255,255,255,.06);font-weight:700}\n\nul.md-list,ol.md-list{padding-left:1.1rem;margin:10px 0}\nul.md-task{list-style:none;padding-left:0}\nul.md-task li{display:flex;gap:.5rem;align-items:flex-start;margin:6px 0}\nul.md-task input[type=checkbox]{accent-color:var(--cyan);pointer-events:none}\n\n.callout{border-left:3px solid var(--cyan);background:rgba(255,255,255,.03);border-radius:12px;padding:12px;margin:12px 0}\n.callout.warn{border-color:#ffda7a}\n.callout.tip{border-color:#9ff7b9}\n\n.hr{height:1px;border:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.2),transparent);margin:16px 0}\nimg.md-img{max-width:100%;display:block;margin:10px auto;border-radius:12px}\n.kbd{font:600 12px ui-monospace,monospace;background:rgba(255,255,255,.06);padding:.1rem .35rem;border-radius:6px;border:1px solid rgba(255,255,255,.12)}\n/* sem conflito: usa escopo mais específico, preservando V1 */\n:root{\n  --list-bg: color-mix(in oklab, var(--panel, #0e1220) 90%, black);\n  --list-border: color-mix(in oklab, var(--ink, #e8ecf6) 16%, transparent);\n  --list-shadow: 0 6px 24px rgba(0,0,0,.25), inset 0 0 0 1px var(--list-border);\n  --list-radius: 16px;\n  --list-marker-size: 1.65rem;\n  --list-muted: color-mix(in oklab, var(--ink, #e8ecf6) 62%, transparent);\n}\n\n/* wrapper visual */\n.list-card{ background:var(--list-bg); border-radius:var(--list-radius);\n  box-shadow:var(--list-shadow); border:1px solid var(--list-border);\n  padding:clamp(.6rem,.9rem,1rem); margin:.85rem 0; }\n.list-card ul, .list-card ol{ margin:.25rem 0; padding:0; list-style:none; }\n.list-card li{ display:grid; grid-template-columns:auto 1fr; gap:.65rem; align-items:start; padding:.35rem .25rem; }\n.list-card li > ul, .list-card li > ol{ margin-top:.35rem; margin-left:1.85rem; }\n\n/* ========= OL: numeração hierárquica ========= */\n.list-card ol.ol-neo{ counter-reset:item; }\n.list-card ol.ol-neo li{ counter-increment:item; }\n.list-card ol.ol-neo li::before{\n  /* hierarquia: 1, 1.1, 1.1.1 */\n  content:counters(item, \".\");\n  inline-size:auto; min-inline-size: var(--list-marker-size);\n  block-size: var(--list-marker-size);\n  padding:0 .55rem; display:grid; place-items:center;\n  font-weight:700; font-variant-numeric: tabular-nums;\n  border-radius:12px;\n  background:linear-gradient(42deg, var(--grad-a, #7effa1), var(--grad-b, #67e6ff));\n  color:#000; box-shadow:0 2px 10px rgba(0,0,0,.35);\n}\n/* reseta contador em sub-listas para formar 1.1, 1.2, etc. */\n.list-card ol.ol-neo ol{ counter-reset:item; }\n\n/* ========= UL: bullets padrão (diamante) ========= */\n.list-card ul.ul-neo:not(.style-dash):not([data-bullet=\"dash\"]) > li::before{\n  content:\"\";\n  inline-size:.9rem; block-size:.9rem; border-radius:8px;\n  background:linear-gradient(42deg, var(--grad-a, #7effa1), var(--grad-b, #67e6ff));\n  box-shadow:0 1px 6px rgba(0,0,0,.35), 0 0 0 1px color-mix(in oklab, #fff 14%, transparent);\n  translate:0 .15rem;\n}\n\n/* ========= UL: variante “traço-cápsula” ========= */\n.list-card ul.ul-neo.style-dash > li::before,\n.list-card ul.ul-neo[data-bullet=\"dash\"] > li::before{\n  content: attr(data-marker, \"–\"); /* pode trocar por texto: data-marker=\"TIP\" */\n  display:inline-grid; place-items:center;\n  inline-size:auto; min-inline-size:1.35rem; block-size:1.35rem;\n  padding:0 .6rem; border-radius:999px; font-weight:700;\n  letter-spacing:.02em;\n  background:linear-gradient(42deg, var(--grad-a, #7effa1), var(--grad-b, #67e6ff));\n  color:#000; box-shadow:0 2px 10px rgba(0,0,0,.35);\n}\n\n/* dica/legenda leve */\n.list-card .hint{ color:var(--list-muted); font-size:.9em; }\n\n/* ========= ASCII card (igual V1, com leve glow) ========= */\n.ascii-card{ background:var(--list-bg); border-radius:calc(var(--list-radius) + 2px);\n  border:1px solid var(--list-border); box-shadow:var(--list-shadow),\n  0 0 0 1px color-mix(in oklab, var(--grad-b, #67e6ff) 20%, transparent);\n  margin:1rem 0; overflow:auto; }\n.ascii-card pre{ margin:0; padding:1rem 1.1rem; line-height:1.35;\n  font:500 13.5px/1.35 ui-monospace, SFMono-Regular, Menlo, Consolas, \"Liberation Mono\", monospace; white-space:pre; tab-size:2; }\n.ascii-card .ascii-cap{ padding:.55rem .9rem .6rem; border-top:1px dashed var(--list-border); }\n/* Δ7.6 · scoped to generated document */\n.wrap{padding:16px clamp(12px,4vw,20px) 32px;overflow-wrap:anywhere}.md h1,.md h2,.md h3{color:var(--ink);line-height:1.25}.md h2{border-bottom:1px solid #ffffff20;padding-bottom:8px}.md p{margin:.7rem 0}.md .list-card li{display:list-item;list-style:none;position:relative;padding-left:2rem}.md .list-card li::before{position:absolute;left:0;top:.35rem}.md .list-card li>ul,.md .list-card li>ol{margin-left:0}.md .list-card .md-task li{padding-left:.25rem}.md .list-card .md-task li::before{display:none}.md .copy-hint{position:static;display:block;margin:0 0 4px auto;pointer-events:auto;cursor:pointer;background:#ffffff12;border:1px solid #ffffff22;color:var(--ink);border-radius:999px;padding:6px 12px;min-height:44px;font:600 11px system-ui}.md .btn.action{min-height:44px;max-width:100%;white-space:normal}.md .q-card{border:1px solid #ffffff20;border-left:3px solid var(--grad-b);padding:12px;border-radius:12px;background:#ffffff08}.md .kv-key{color:var(--grad-b)}.md .span-paren{color:var(--muted)}.md .chip,.md .chip-btn{display:inline-block;background:#ffffff10;border:1px solid #ffffff22;border-radius:999px;padding:0 7px}.md .table-scroll{overflow-x:auto}.md pre{max-width:100%;overflow:auto;white-space:pre-wrap}.md .ascii-card pre{white-space:pre}.book-name{font-size:11px;letter-spacing:.13em;text-transform:uppercase;color:var(--muted);overflow-wrap:anywhere;margin-bottom:20px}.md .equation{white-space:pre-wrap}.md .copy-hint:focus-visible{outline:2px solid var(--grad-b)}\n\nhtml[data-theme=\"day\"]{--bg:#edf3f9;--panel:#fff;--ink:#18273c;--muted:#4d617a;--list-bg:#e0eaf3;--list-border:#c5d3e0;--grad-a:#246fb3;--grad-b:#8550a5;color-scheme:light}html[data-theme=\"sunset\"]{--bg:#201417;--panel:#302126;--ink:#ffe9d4;--muted:#dcc2b3;--list-bg:#302126;--grad-a:#ffb347;--grad-b:#f472b6}html[data-theme=\"day\"] .md .copy-hint{background:#d0e1ee;border-color:#b4c8d9}html[data-theme=\"day\"] .md .callout,html[data-theme=\"day\"] .md pre{background:#dfe9f1} .md pre.md-code .copy-hint{position:static;display:block;margin-left:auto}\n";
function render(text,name,markdown=true){const root=document.createElement('article');root.className='md';root.innerHTML=markdown?renderMarkdown(text):String(text).split(/\r?\n/).filter(x=>x.trim()).map(x=>'<p>'+esc(x)+'</p>').join('');beautify(root);return '<!doctype html><html lang="pt-BR" data-ifsw-beauty="7.6"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(name||'Livro Vivo')+'</title></head><body><main class="wrap"><div class="book-name" data-tts-ignore>'+esc(name||'Livro Vivo')+'</div>'+root.outerHTML+'</main></body></html>';}
window.KOBBeauty={version:'7.6',render,beautify,css:CSS,markdownToHTML:renderMarkdown};
})();
