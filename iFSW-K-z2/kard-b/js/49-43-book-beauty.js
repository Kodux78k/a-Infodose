

/* 43 · Beauty v3.7 (Patched): Direct #root + Tabelista Pill + HTML Sandbox/Editor + Mini-Dots + Workspace Details */
(()=>{'use strict';if(window.KOBBeauty && window.KOBBeauty.version==='7.8-patched')return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function convertSourceToMD(raw){
  let t=String(raw||'').replace(/\r\n?/g,'\n').trim();
  if(!t)return '';
  if(/^\s*\{\\rtf1/i.test(t)){
    t=t.replace(/\\par[d]?\b/gi,'\n').replace(/\\line\b/gi,'\n').replace(/\\tab\b/gi,'  ')
       .replace(/\\'([0-9a-f]{2})/gi,(_,h)=>String.fromCharCode(parseInt(h,16)))
       .replace(/\\[a-z]+-?\d*\s?/gi,'').replace(/[{}]/g,'').trim();
  }
  const pyMatch=t.match(/^\s*(?:[a-zA-Z_]\w*\s*=\s*)?(\{[\s\S]*\}|\[[\s\S]*\])\s*;?\s*$/);
  if(pyMatch){
    try{
      const jsonish=pyMatch[1].replace(/\bTrue\b/g,'true').replace(/\bFalse\b/g,'false').replace(/\bNone\b/g,'null').replace(/'([^'\\]*(?:\\.[^'\\]*)*)'/g,(_,s)=>'"'+s.replace(/"/g,'\\"')+'"').replace(/,\s*([}\]])/g,'$1');
      const obj=JSON.parse(jsonish);
      const mdLines=['# Dicionário Convertido',''];
      const walk=(v,depth=0)=>{
        if(Array.isArray(v))v.forEach((it,idx)=>{if(it&&typeof it==='object'){mdLines.push('  '.repeat(depth)+'- Item '+(idx+1)+':');walk(it,depth+1);}else mdLines.push('  '.repeat(depth)+'- '+String(it));});
        else if(v&&typeof v==='object')Object.entries(v).forEach(([k,val])=>{if(val&&typeof val==='object'){mdLines.push('  '.repeat(depth)+'## '+k);walk(val,depth);}else mdLines.push('  '.repeat(depth)+'- **'+k+':** '+String(val));});
      };
      walk(obj);return mdLines.join('\n');
    }catch(_){}
  }
  if(/<auto>/i.test(t)){
    t=t.split('\n').map(l=>{
      if(!/<auto>/i.test(l))return l;
      const parts=l.split(/<auto>/i).map(x=>x.trim()).filter(Boolean);
      return parts.length>1?'1. **'+parts[0]+'**: '+parts.slice(1).join(' · '):l.replace(/<auto>/ig,'').trim();
    }).join('\n');
  }
  return t;
}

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
  let i = 0, inCode = false, codeLang = "", codeBuf = [];

  function flushCode() {
    if (!codeBuf.length && !inCode) return;
    const rawCode = codeBuf.join("\n");
    const pre = document.createElement("pre");
    pre.className = "md-code";
    const isHtml = codeLang === 'html' || codeLang === 'htm' || /^\s*<(?:!doctype|html|div|section|style|script|svg|button|h[1-6]|p|table)\b/i.test(rawCode);
    if (isHtml) pre.dataset.htmlBlock = "1";
    const code = document.createElement("code");
    if (codeLang) code.className = `lang-${codeLang}`;
    code.textContent = rawCode;
    pre.appendChild(code);
    out.push(pre.outerHTML);
    codeBuf = []; inCode = false; codeLang = "";
  }

  function pushBlock(tag, className, content) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (content) el.innerHTML = content;
    out.push(el.outerHTML);
  }

  while (i < lines.length) {
    const line = lines[i];
    const fenceOpen = line.match(/^\s*(?:```|''')\s*([\w-]*)\s*$/);
    if (!inCode && fenceOpen) { flushCode(); inCode = true; codeLang = (fenceOpen[1] || "").toLowerCase(); i++; continue; }
    if (inCode) {
      if (/^\s*(?:```|''')\s*$/.test(line)) flushCode();
      else codeBuf.push(line);
      i++; continue;
    }

    if(line.trim() && i+1<lines.length && /^\s*(?:=+|-+)\s*$/.test(lines[i+1])){pushBlock(/^\s*=/.test(lines[i+1])?'h1':'h2','',inlineMD(line.trim()));i+=2;continue;}
    if(/^\s*\$\$\s*$/.test(line)){let buf=[];i++;while(i<lines.length&&!/^\s*\$\$\s*$/.test(lines[i]))buf.push(lines[i++]);if(i<lines.length)i++;pushBlock('div','equation',esc(buf.join('\n')));continue;}
    const hMatch = line.match(/^\s*(#{1,6})\s+(.+)/);
    if (hMatch) { pushBlock(`h${hMatch[1].length}`, "", inlineMD(hMatch[2].trim())); i++; continue; }
    if (/^\s*(?:---|\*\*\*)\s*$/.test(line)) { pushBlock("hr", "hr", ""); i++; continue; }

    if (/^\s*>+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*>+/.test(lines[i])) {
        const m = lines[i].match(/^\s*(>+)\s?(.*)/);
        items.push({ level: m[1].length, text: m[2] });
        i++;
      }
      const rootBQ = document.createElement("blockquote"); rootBQ.className = "bq";
      let currentLevel = 1; const stack = [rootBQ];
      items.forEach(({ level, text }) => {
        while (level > currentLevel) { const inner = document.createElement("blockquote"); inner.className = "bq"; stack[stack.length - 1].appendChild(inner); stack.push(inner); currentLevel++; }
        while (level < currentLevel) { stack.pop(); currentLevel--; }
        const div = document.createElement("div"); div.className = "bq-line"; div.innerHTML = inlineMD(text);
        stack[stack.length - 1].appendChild(div);
      });
      out.push(rootBQ.outerHTML); continue;
    }

    const callMatch = line.match(/^\s*(::(info|warn|tip|note|success|danger)|::\.|:|\?)\s+(.*)/i);
    if (callMatch) {
      let marker = callMatch[1].toLowerCase();
      let kind = marker === "::." ? "aside" : marker === ":" ? "note" : marker === "?" ? "question" : (callMatch[2] || "info").toLowerCase();
      let textBuf = [callMatch[3]], j = i + 1;
      while (j < lines.length) {
        const next = lines[j].trim();
        if (!next || /^\s*(::(info|warn|tip|note|success|danger)|::\.|:|\?|#{1,6}|[-*+]|\d+\.)\s+/.test(next) || /^\|/.test(next) || /^```/.test(next)) break;
        textBuf.push(next); j++;
      }
      i = j; pushBlock("div", `callout ${kind}`, inlineMD(textBuf.join(" "))); continue;
    }

    // Princípio de Tabelista: reconhece TODA tabela e renderiza como lista Beauty + pílula para alternar p/ tabela normal
    if (/^\s*\|.*\|\s*$/.test(line)) {
      const rows = [];
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) rows.push(lines[i++].trim());
      const parsed = rows.map(r => r.slice(1, -1).split("|").map(c => c.trim()));
      const hasSep = parsed.length > 1 && parsed[1].every(c => /^:?-{3,}:?$/.test(c));
      const headers = hasSep ? parsed[0] : [];
      const dataRows = hasSep ? parsed.slice(2) : parsed;

      const card = document.createElement("div");
      card.className = "list-card tabelista-card";
      card.dataset.tabelistaMode = "list";

      const bar = document.createElement("div");
      bar.className = "tabelista-bar";
      bar.setAttribute("data-tts-ignore", "");
      bar.innerHTML = `<button type="button" class="dopamine-pill active" data-tabelista-toggle="1" title="Alternar entre Lista Tabelista e Tabela Normal">🧬 Tabelista · Lista</button><button type="button" class="copy-hint" data-beauty-copy="1">Copiar</button>`;

      const ol = document.createElement("ol");
      ol.className = "ol-neo md-list tabelista-list";
      dataRows.forEach(cells => {
        const li = document.createElement("li");
        let inner = '';
        if (headers.length) {
          inner = cells.map((c, ci) => c ? `<div class="tb-pair"><strong class="kv-key">${esc(headers[ci] || ('Col ' + (ci + 1)))}:</strong> <span>${inlineMD(c)}</span></div>` : '').filter(Boolean).join("");
        } else {
          inner = `<div class="tb-pair">${cells.filter(Boolean).map(c => inlineMD(c)).join(" · ")}</div>`;
        }
        if (inner.trim()) { li.innerHTML = `<div class="li-body">${inner}</div>`; ol.appendChild(li); }
      });

      const tblWrap = document.createElement("div");
      tblWrap.className = "table-scroll tabelista-table";
      tblWrap.hidden = true;
      const tbl = document.createElement("table");
      tbl.className = "md-table";
      parsed.forEach((cells, idx) => {
        if (idx === 1 && hasSep) return;
        const tr = document.createElement("tr");
        cells.forEach(c => { const cell = document.createElement(idx === 0 ? "th" : "td"); cell.innerHTML = inlineMD(c); tr.appendChild(cell); });
        tbl.appendChild(tr);
      });
      tblWrap.appendChild(tbl);
      card.append(bar, ol, tblWrap);
      out.push(card.outerHTML);
      continue;
    }

    const listMatch = line.match(/^\s*((?:[-*+])\s+|\d+\.\s+)(.*)/);
    if (listMatch) {
      const ordered = /^\s*\d+\.\s+/.test(line);
      const list = document.createElement(ordered ? "ol" : "ul");
      list.className = "md-list";
      while (i < lines.length) {
        const l = lines[i], m = l.match(/^\s*((?:[-*+])\s+|\d+\.\s+)(.*)/);
        if (!m || /^\s*\d+\.\s+/.test(l) !== ordered) break;
        const raw = m[2], task = raw.match(/^\s*\[( |x|X)\]\s*(.*)/), li = document.createElement("li");
        if (task) {
          list.classList.add("md-task");
          const box = document.createElement("input"); box.type = "checkbox"; box.checked = /x/i.test(task[1]); if (box.checked) box.setAttribute("checked", ""); box.disabled = true;
          const span = document.createElement("div"); span.className = "li-body"; span.innerHTML = inlineMD(task[2]);
          li.append(box, span);
        } else li.innerHTML = `<div class="li-body">${inlineMD(raw)}</div>`;
        list.appendChild(li); i++;
      }
      out.push(list.outerHTML); continue;
    }

    if (/[─│┌┐└┘╭╮╰╯═╬╠╣╦╩]/.test(line)) { let buf = []; while (i < lines.length && lines[i].trim() && /[─│┌┐└┘╭╮╰╯═╬╠╣╦╩]/.test(lines[i])) buf.push(lines[i++]); pushBlock('pre', 'md-code', esc(buf.join('\n'))); continue; }
    if (!line.trim()) { i++; continue; }
    const p = document.createElement("p"); p.innerHTML = inlineMD(line.trim()); out.push(p.outerHTML); i++;
  }
  flushCode();
  return out.join("\n\n");
}

function beautify(root){
  const doc=root.ownerDocument, q=s=>[...root.querySelectorAll(s)];
  for(const list of q('ul,ol')){if(list.closest('.no-beauty')||list.parentElement?.closest('li'))continue;list.classList.add(list.tagName==='OL'?'ol-neo':'ul-neo');if(!list.closest('.list-card')){const w=doc.createElement('div');w.className='list-card';list.before(w);w.append(list);}}
  for(const pre of q('pre')){
    if(pre.closest('.ascii-card,.no-beauty'))continue;
    const t=pre.textContent;
    if((t.match(/[─│┌┐└┘╭╮╰╯═╬╠╣╦╩]/g)||[]).length>=4){const f=doc.createElement('figure');f.className='ascii-card';pre.before(f);f.append(pre);continue;}
    if(pre.dataset.htmlBlock==='1' && !pre.querySelector('.html-pill-bar')){
      const bar=doc.createElement('div');bar.className='html-pill-bar';bar.setAttribute('data-tts-ignore','');
      bar.innerHTML='<button type="button" class="dopamine-pill active" data-html-preview="1">▶ Sandbox</button><button type="button" class="dopamine-pill sec-pill" data-html-editor="1">✎ Editor</button>';
      const sbox=doc.createElement('div');sbox.className='html-sandbox-box';sbox.hidden=true;sbox.innerHTML='<iframe class="html-sandbox-frame" sandbox="allow-scripts"></iframe>';
      const ebox=doc.createElement('div');ebox.className='html-editor-box';ebox.hidden=true;ebox.innerHTML='<textarea class="html-editor-ta" spellcheck="false"></textarea>';
      pre.prepend(bar);pre.append(sbox,ebox);
    }
  }
  for(const p of q('p,li,h1,h2,h3,h4,h5,h6')){
    if(p.closest('.no-beauty')||p.dataset.inlineProcessed)continue;
    p.dataset.inlineProcessed='1';
    if(p.tagName==='P'&&p.textContent.trim().endsWith('?'))p.classList.add('q-card');
    if(/^[^:\n]{3,}:\s*$/.test(p.textContent))p.classList.add('kv-head');
    const walker=doc.createTreeWalker(p,4), ns=[];
    while(walker.nextNode()){const n=walker.currentNode;if(!n.parentElement.closest('code,pre,button,a,strong,.chip,.span-paren'))ns.push(n);}
    for(const n of ns){
      const t=n.textContent,rx=/(\([^)\n]+\)|\[\[([^\[\]]+)\]\]|\[([^\[\]]+)\]|\b[\p{L}\p{N}_]+:(?=\s|$))/gu;
      let last=0,m;const frag=doc.createDocumentFragment();
      while((m=rx.exec(t))){frag.append(doc.createTextNode(t.slice(last,m.index)));const e=doc.createElement(m[0].endsWith(':')?'strong':'span');e.className=m[0].endsWith(':')?'kv-key':m[0].startsWith('(')?'span-paren':m[2]?'chip-btn':'chip';e.textContent=m[0];frag.append(e);last=rx.lastIndex;}
      if(last){frag.append(doc.createTextNode(t.slice(last)));n.replaceWith(frag);}
    }
  }
  for(const e of q('table')){if(!e.closest('.table-scroll')){const w=doc.createElement('div');w.className='table-scroll';e.before(w);w.append(e);}}
  for(const host of q('pre,blockquote,.callout,.equation,.list-card')){
    if(host.closest('.no-beauty')||host.querySelector(':scope > .copy-hint')||host.querySelector('.tabelista-bar .copy-hint'))continue;
    const b=doc.createElement('button');b.type='button';b.className='copy-hint';b.textContent='Copiar';b.dataset.beautyCopy='1';b.setAttribute('data-tts-ignore','');host.prepend(b);
  }
  const META_RX=/\b(princ[íi]pio|padr[ãa]o|sempre|universal|estrutura|arqu[eé]tipo|metacamada|ontol[óo]gico|atemporal)\b/i;
  const NOISE_RX=/(?:\b(?:hahah+|kkk+|rsrs+|aff+|tipo assim|tipo|saca|enfim|mano|cara|beleza|valeu|sei l[áa]|t[áa] ligado|entendeu|n[ée])\b|[?!]{2,})/i;
  const BADGES={meta:'🐴 META',ctx:'🐆 CTX',fact:'📌 FATO',noise:'🦭 RUÍDO'};
  for(const el of q('p,.list-card,.q-card,.callout,blockquote')){
    if(el.closest('.doc-workspace-acc'))continue;
    const txt=(el.innerText||'').trim();
    let layer='ctx';
    if(NOISE_RX.test(txt)||txt.split(/\s+/).length<=3)layer='noise';
    else if(META_RX.test(txt))layer='meta';
    else if(/\d/.test(txt)||/\b(dados|resultado|estudo|tabela|dicion[áa]rio)\b/i.test(txt))layer='fact';
    el.dataset.layer=layer; el.dataset.layerBadge=BADGES[layer];
  }
  return root;
}

const CSS=`
:root{--grad-a:#00f5ff;--grad-b:#b978ff;--bg:#070b14;--panel:#0c1120;--ink:#eaf6ff;--muted:#9db0cc;--radius:18px;--list-bg:color-mix(in oklab,var(--panel) 90%,black);--list-border:rgba(255,255,255,.14);--list-radius:16px;--list-marker-size:1.65rem;}
.theme-gold{--grad-a:#ffd54a;--grad-b:#ff8a00;--panel:#12100b;--bg:#0a0906;--ink:#fff6db;--muted:#d3c6a2}
.theme-thermal{--grad-a:#ff7ae6;--grad-b:#ff7a00;--panel:#160e15;--bg:#0b0710;--ink:#ffeefe;--muted:#d4bcd2}
*{box-sizing:border-box}html,body{margin:0;min-height:100%;background:var(--bg);color:var(--ink);font:400 15.5px/1.7 system-ui,-apple-system,sans-serif}
.wrap{width:100%;max-width:none;margin:0;padding:8px 0 36px}
.book-name{margin-inline:clamp(6px,2vw,12px);font-size:11px;letter-spacing:.13em;text-transform:uppercase;color:var(--muted);margin-bottom:10px}
#root.md{position:relative;background:rgba(255,255,255,.025);border:1px solid rgba(255,255,255,.1);border-radius:22px;padding:46px clamp(12px,3.6vw,18px) 20px;overflow-wrap:anywhere}
#root .root-mini-dots{position:absolute;top:12px;left:16px;z-index:20;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
#root .mini-dot{width:20px;height:20px;padding:0;border-radius:50%;border:1px solid color-mix(in srgb,var(--grad-a) 40%,rgba(255,255,255,.2));background:rgba(10,14,26,.85);color:var(--ink);font-size:11px;line-height:1;display:grid;place-items:center;cursor:pointer;transition:.16s ease}
#root .mini-dot:hover{transform:scale(1.15);border-color:var(--grad-a)}
#root .mini-dot.active-filter{background:var(--grad-a);color:#050811;border-color:transparent;box-shadow:0 0 10px var(--grad-a)}
#root .soneto-dot-root{position:absolute;top:12px;right:14px;z-index:20;width:34px;height:34px;border-radius:50%;border:1px solid color-mix(in srgb,var(--grad-a) 45%,rgba(255,255,255,.2));background:rgba(10,14,26,.88);color:var(--grad-a);font-size:15px;font-weight:800;display:grid;place-items:center;cursor:pointer;transition:.18s ease}
#root .soneto-dot-root.soneto-playing,[data-action="soneto"].soneto-playing{background:linear-gradient(135deg,var(--grad-a),var(--grad-b))!important;color:#050811!important;border-color:transparent!important}
#root.filter-active [data-layer].layer-hidden{display:none!important}
#root [data-layer]::after{content:attr(data-layer-badge);font-size:9px;font-family:ui-monospace,monospace;font-weight:800;opacity:.55;margin-left:6px}
details.doc-workspace-acc{border-radius:16px;background:rgba(12,17,32,.78);border:1px solid color-mix(in srgb,var(--grad-a) 32%,rgba(255,255,255,.12));margin:10px 0 16px;overflow:hidden}
details.doc-workspace-acc>summary{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;cursor:pointer;list-style:none}
details.doc-workspace-acc>summary::-webkit-details-marker{display:none}
.ws-sum-left{display:flex;align-items:center;gap:10px}.ws-sum-left h2{margin:0;font-size:1.05rem}.ws-sum-hint{font-size:10.5px;color:var(--muted);font-weight:700}
.chev{width:9px;height:9px;border-right:2px solid var(--grad-a);border-bottom:2px solid var(--grad-a);transform:rotate(-45deg);transition:.2s;flex-shrink:0}
details[open]>summary .chev{transform:rotate(45deg)}
.ws-body{padding:10px 12px 12px;border-top:1px solid rgba(255,255,255,.1);display:flex;flex-direction:column;gap:10px}
.ws-group{display:flex;flex-direction:column;gap:5px}
.ws-label{font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--grad-a)}
.ws-carousel{display:flex;align-items:center;gap:6px;overflow-x:auto;padding-bottom:4px;scroll-snap-type:x proximity}
.btn{appearance:none;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.07);color:var(--ink);border-radius:11px;min-height:32px;padding:5px 11px;font:700 11.5px/1.2 system-ui;cursor:pointer;display:inline-flex;align-items:center;gap:5px;flex:0 0 auto}
.btn.primary{background:linear-gradient(135deg,var(--grad-a),var(--grad-b));color:#050811;border-color:transparent;font-weight:800}
.btn.active-filter{background:var(--grad-a);color:#050811;border-color:transparent}
.dopamine-pill{appearance:none;border-radius:999px;padding:6px 14px;min-height:28px;font:800 11px/1 system-ui;letter-spacing:.03em;cursor:pointer;display:inline-flex;align-items:center;gap:6px;border:1px solid color-mix(in srgb,var(--grad-a) 50%,transparent);background:rgba(255,255,255,.08);color:var(--ink);transition:.18s ease}
.dopamine-pill.active{background:linear-gradient(135deg,var(--grad-a),var(--grad-b));color:#050811;border-color:transparent;box-shadow:0 4px 14px color-mix(in srgb,var(--grad-a) 35%,transparent)}
.dopamine-pill.sec-pill{border-color:color-mix(in srgb,var(--grad-b) 55%,transparent);color:var(--grad-b)}
.tabelista-bar,.html-pill-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px}
.html-sandbox-box{margin-top:10px;border-radius:12px;overflow:hidden;border:1px solid color-mix(in srgb,var(--grad-a) 45%,transparent);background:#fff}
.html-sandbox-frame{width:100%;height:240px;border:0;display:block;background:#fff}
.html-editor-box{margin-top:10px}
.html-editor-ta{width:100%;min-height:140px;border-radius:10px;border:1px solid var(--grad-b);background:#050811;color:#eaf6ff;font:500 12.5px/1.45 ui-monospace,monospace;padding:10px;resize:vertical}
.list-card{position:relative;background:var(--list-bg);border:1px solid var(--list-border);border-radius:var(--list-radius);padding:10px 14px;margin:10px 0}
.list-card ul,.list-card ol{margin:4px 0;padding:0;list-style:none}
.list-card li{display:grid;grid-template-columns:auto 1fr;gap:10px;align-items:start;padding:6px 0}.list-card .li-body{min-width:0;overflow-wrap:anywhere;line-height:1.55}.tb-pair{display:block;margin:2px 0}
.list-card ol.ol-neo{counter-reset:item}.list-card ol.ol-neo li{counter-increment:item}
.list-card ol.ol-neo li::before{content:counters(item,".");min-width:24px;height:24px;padding:0 6px;display:grid;place-items:center;font-weight:800;font-size:12px;border-radius:8px;background:linear-gradient(42deg,var(--grad-a),var(--grad-b));color:#050811}
.list-card ul.ul-neo>li::before{content:"";width:9px;height:9px;border-radius:4px;background:linear-gradient(42deg,var(--grad-a),var(--grad-b));margin-top:8px}
.kv-key{color:var(--grad-a);font-weight:800}.span-paren{padding:1px 6px;border-radius:6px;border:1px solid rgba(255,255,255,.15);font-size:.92em}
.chip,.chip-btn{display:inline-block;padding:1px 8px;border-radius:999px;background:linear-gradient(42deg,var(--grad-a),var(--grad-b));color:#050811;font-weight:800;font-size:.86em}
.q-card{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.12);border-left:3px solid var(--grad-b);border-radius:14px;padding:10px 12px;margin:10px 0}
pre.md-code{position:relative;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:12px 14px;overflow-x:auto;font:500 13px/1.5 ui-monospace,monospace;white-space:pre-wrap}
table.md-table{width:100%;border-collapse:collapse}table.md-table th,table.md-table td{border:1px solid rgba(255,255,255,.15);padding:8px 10px;text-align:left}table.md-table th{background:rgba(255,255,255,.07)}
.copy-hint{font-size:10px;font-weight:700;padding:3px 9px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:rgba(10,14,26,.9);color:var(--muted);cursor:pointer;float:right}
blockquote,.callout{border-left:3px solid var(--grad-a);background:rgba(255,255,255,.04);border-radius:12px;padding:10px 14px;margin:10px 0}
html[data-theme="day"]{--bg:#edf3f9;--panel:#fff;--ink:#18273c;--muted:#4d617a;--list-bg:#e0eaf3;--list-border:#c5d3e0;--grad-a:#0284c7;--grad-b:#8550a5;color-scheme:light}
html[data-theme="sunset"]{--bg:#201417;--panel:#302126;--ink:#ffe9d4;--muted:#dcc2b3;--list-bg:#302126;--grad-a:#ffb347;--grad-b:#f472b6}
/* Δ52 — Day only. Applies inside Beauty documents, including restored ones. */
html:is([data-theme="day"],[data-theme="light"]) {
  --d52-doc-action-bg: rgba(249, 251, 253, .92);
  --d52-doc-action-ink: #26374a;
  --d52-doc-action-border: rgba(40, 60, 82, .18);
}
html:is([data-theme="day"],[data-theme="light"]) :is(details.doc-workspace-acc,.d41-workspace,.d41-book-tools) {
  background: var(--d52-doc-action-bg) !important;
  color: var(--d52-doc-action-ink) !important;
  border-color: var(--d52-doc-action-border) !important;
  box-shadow: none !important;
}
html:is([data-theme="day"],[data-theme="light"]) :is(.doc-workspace-acc > summary,.ws-body,.ws-sum-hint,.ws-title) {
  color: var(--d52-doc-action-ink) !important;
  border-color: var(--d52-doc-action-border) !important;
}
html:is([data-theme="day"],[data-theme="light"]) :is(.copy-hint,.d41-book-tools button,.d41-workspace button,.doc-workspace-acc .btn,.root-mini-dots .mini-dot,.soneto-dot-root,.tabelista-bar .dopamine-pill,.html-pill-bar .dopamine-pill) {
  background: var(--d52-doc-action-bg) !important;
  color: var(--d52-doc-action-ink) !important;
  border: 1px solid var(--d52-doc-action-border) !important;
  box-shadow: none !important;
}
html:is([data-theme="day"],[data-theme="light"]) :is(.doc-workspace-acc .btn.active-filter,.doc-workspace-acc .btn.primary,.root-mini-dots .mini-dot.active-filter,.dopamine-pill.active,.soneto-dot-root.soneto-playing) {
  background: #d9eaf5 !important;
  color: #124d72 !important;
  border-color: #7ba9c3 !important;
}
html:is([data-theme="day"],[data-theme="light"]) .d41-workspace textarea {
  background: #fff9 !important;
  color: #26374a !important;
  border-color: var(--d52-doc-action-border) !important;
}

@media print{.root-mini-dots,.soneto-dot-root,.doc-workspace-acc,.copy-hint,.dopamine-pill{display:none!important}body,#root.md{background:#fff!important;color:#000!important;border:0!important;padding:0!important}}
`;

function buildWorkspace(){
  return `<div class="root-mini-dots" data-tts-ignore="">
    <button type="button" class="mini-dot" data-layer-filter="meta" title="Só Metacamada (Cavalo)">🐴</button>
    <button type="button" class="mini-dot" data-layer-filter="ctx" title="Só Contexto (Onça)">🐆</button>
    <button type="button" class="mini-dot" data-layer-filter="noise" title="Só Ruído / Fofoca (Foca)">🦭</button>
    <button type="button" class="mini-dot active-filter" data-layer-filter="all" title="Mostrar Tudo">♾</button>
    <button type="button" class="mini-dot" data-action="copiar-tudo" title="Copiar tudo">⧉</button>
  </div>
  <button type="button" class="soneto-dot-root" data-action="soneto" data-tts-ignore="" title="Soneto · tocar ou parar a trilha do documento">♬</button>
  <details class="acc doc-workspace-acc" data-tts-ignore="">
    <summary><span class="ws-sum-left"><span class="chev"></span><strong class="ws-title" style="font-size:1.05rem">⚡ Workspace &amp; Ações</strong></span><span class="ws-sum-hint">Gerar · Leitura · Estilos · Camadas</span></summary>
    <div class="ws-body">
      <div class="ws-group"><span class="ws-label">⚡ Gerar &amp; Exportar</span><div class="ws-carousel">
        <button type="button" class="btn primary" data-action="md">Salvar .md</button>
        <button type="button" class="btn" data-action="pdf">Imprimir PDF</button>
        <button type="button" class="btn" data-action="copiar-tudo">Copiar tudo</button>
      </div></div>
      <div class="ws-group"><span class="ws-label">📖 Leitura &amp; Estrutura</span><div class="ws-carousel">
        <button type="button" class="btn" data-action="abrir-tudo">Abrir tudo</button>
        <button type="button" class="btn" data-action="fechar-tudo">Fechar tudo</button>
        <button type="button" class="btn" data-action="proxima_cena">Próxima cena</button>
        <button type="button" class="btn" data-action="reiniciar">Topo</button>
      </div></div>
      <div class="ws-group"><span class="ws-label">🎨 Estilos</span><div class="ws-carousel">
        <button type="button" class="btn" data-style="blue">Blue-1</button>
        <button type="button" class="btn" data-style="gold">Gold</button>
        <button type="button" class="btn" data-style="thermal">Thermal</button>
      </div></div>
      <div class="ws-group"><span class="ws-label">🧬 Camadas &amp; Voz</span><div class="ws-carousel">
        <button type="button" class="btn active-filter" data-layer-filter="all">Tudo</button>
        <button type="button" class="btn" data-layer-filter="meta">🐴 Só Metacamada</button>
        <button type="button" class="btn" data-layer-filter="ctx">🐆 Só Contexto</button>
        <button type="button" class="btn" data-layer-filter="fact">📌 Só Fatos</button>
        <button type="button" class="btn" data-layer-filter="noise">🦭 Só Ruído</button>
        <button type="button" class="btn" data-action="soneto">♬ Soneto Sonoro</button>
      </div></div>
    </div>
  </details>`;
}

function render(text,name,markdown=true){
  const converted = convertSourceToMD(text);
  const root=document.createElement('article');
  root.id='root'; root.className='md';
  root.innerHTML=buildWorkspace()+(markdown?renderMarkdown(converted):String(converted).split(/\r?\n/).filter(x=>x.trim()).map(x=>'<p>'+esc(x)+'</p>').join(''));
  beautify(root);
  const ws=root.querySelector('.doc-workspace-acc');
  const firstH=[...root.querySelectorAll('h1,h2')].find(h=>!h.closest('.doc-workspace-acc'));
  if(firstH && ws && !ws.contains(firstH)) firstH.after(ws);
  return '<!doctype html><html lang="pt-BR" data-ifsw-beauty="7.6"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(name||'Livro Vivo')+'</title><style data-ifsw-beauty-css>'+CSS.replace(/<\/style/gi,'<\\/style')+'</style></head><body><main class="wrap"><div class="book-name" data-tts-ignore>'+esc(name||'Livro Vivo')+'</div>'+root.outerHTML+'</main></body></html>';
}
window.KOBBeauty={version:'7.8-patched',render,beautify,css:CSS,markdownToHTML:renderMarkdown,convertSourceToMD};
})();


