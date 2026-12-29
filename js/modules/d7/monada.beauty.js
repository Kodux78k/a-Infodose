
/* Uma marca no começo da linha é formatação, não um comando. */
(() => {
  'use strict';
  const aliases = Object.freeze({
    info:'info', warn:'warn', aviso:'warn', aside:'aside', question:'question', pergunta:'question',
    success:'success', sucesso:'success', sucsses:'success', sucess:'success',
    tip:'tip', note:'note', danger:'danger', meta:'meta', ritual:'ritual'
  });

  const kindFor = key => Object.hasOwn(aliases, key) ? aliases[key] : null;

  function detect(line, {quotes = false} = {}) {
    const value = String(line);
    if (quotes) {
      const quote = value.match(/^\s*>\s*\[([a-z]+)\](?:[ \t]+(.*)|[ \t]*)$/i);
      const kind = quote && kindFor(quote[1].toLowerCase());
      if (kind && ['question','info','warn','aside','success'].includes(kind)) {
        return {kind, text:quote[2] || '', quote:true};
      }
    }
    if (/^[ \t]*::\.[ \t]*$/.test(value)) return {close:true};
    const match = value.match(/^\s*(::[a-z]+|::\.|:|\?)[ \t]+(.*)$/i);
    if (!match) return null;
    const token = match[1].toLowerCase();
    const kind = token === '?' ? 'question' : token === ':' ? 'note' :
      token === '::.' ? 'aside' : kindFor(token.slice(2));
    return kind ? {kind, text:match[2]} : null;
  }

  function markQuote(quote) {
    const opening = quote.querySelector(':scope > .bq-line');
    const node = opening?.firstChild;
    if (node?.nodeType !== Node.TEXT_NODE) return false;
    const prefix = node.data.match(/^\s*\[([a-z]+)\](?=\s|$)\s*/i);
    const mark = prefix && detect('> [' + prefix[1] + ']', {quotes:true});
    if (!mark) return false;
    node.deleteData(0,prefix[0].length);
    quote.classList.add('callout', 'beauty-semantic', mark.kind);
    const label = document.createElement('span');
    label.className = 'beauty-callout-label';
    label.setAttribute('data-tts-ignore','');
    label.textContent = names[mark.kind];
    quote.prepend(label);
    return true;
  }

  const names = Object.freeze({info:'Info', warn:'Atenção', aside:'À parte', question:'°',
    success:'Sucesso', tip:'Dica', note:'Nota', danger:'Importante', meta:'Meta', ritual:'Ritual'});
  window.BeautySemantica = Object.freeze({detect, markQuote, names});
})();


/* Estrutura do slice.html: título/separador; parágrafo como fallback. */
window.NebulaVisualSlice = (() => {
  function sections(value) {
    const parts = [];
    let lines = [], fence = '';
    const push = () => {
      const content = lines.join('\n').trim();
      if (content) parts.push(content);
      lines = [];
    };
    for (const line of String(value).replace(/\r\n?/g, '\n').split('\n')) {
      const mark = line.match(/^\s{0,3}(`{3,}|~{3,})/);
      if (mark) {
        if (!fence) fence = mark[1][0];
        else if (fence === mark[1][0]) fence = '';
        lines.push(line);
        continue;
      }
      if (!fence && /^\s{0,3}#{1,6}\s+/.test(line)) push();
      if (!fence && /^\s*---+\s*$/.test(line)) { push(); continue; }
      lines.push(line);
    }
    push();
    const source = parts[0] || '';
    return parts.length === 1 && !/^\s*#/.test(source) && !/^\s{0,3}(`{3,}|~{3,})/m.test(source)
      ? source.split(/\n\s*\n/).filter(x => x.trim())
      : parts;
  }

  function paragraphs(value) {
    return sections(value).flatMap(section => {
      const ps = section.split(/\n{2,}|(?<=[.!?])\s{1,}(?=[A-ZÁÉÍÓÚ])/g)
        .map(t => t.replace(/^#+\s*/, '').trim())
        .filter(t => t.length > 0)
        .flatMap(t => t.length > 500
          ? Array.from({length: Math.ceil(t.length / 400)}, (_, i) => ({text: t.slice(i * 400, (i + 1) * 400), page: 1}))
          : [{text: t, page: 1}]);
      if (ps.length) ps[0].visualSlice = section;
      return ps;
    });
  }


  // Trechos breves podem compartilhar uma página, sem fundir a fila de voz.
  function isShortLine(value) {
    const text = String(value || '').trim();
    return text.length > 0 && text.length <= 52 &&
      !/[\n\r]/.test(text) &&
      !/^(?:#{1,6}\s|[-+*]\s|\d+[.)]\s|[>|`~]|::|---|\[\[|\!\[)/.test(text) &&
      !/[:?]$/.test(text);
  }

  function compactParagraphs(root) {
    if (document.getElementById('nebulaSliceDialog')?.dataset.readDensity !== 'compact') return;
    let group = null;
    for (const node of Array.from(root.children)) {
      if (node.tagName !== 'P' || node.classList.length || !isShortLine(node.textContent)) {
        group = null;
        continue;
      }
      if (!group || group.children.length >= 6 || group.textContent.length + node.textContent.length > 165) {
        group = document.createElement('div');
        group.className = 'ns-compact-lines';
        node.before(group);
      }
      group.append(node);
    }
    for (const group of root.querySelectorAll(':scope > .ns-compact-lines')) {
      if (group.children.length === 1) group.replaceWith(group.firstChild);
    }
  }

  function nodes(source) {
    const out = document.createDocumentFragment();
    let list = null, fence = '', code = [];
    function append(tag, text, target = out) {
      const node = document.createElement(tag);
      node.textContent = text;
      target.append(node);
      return node;
    }
    for (const line of source.split('\n')) {
      const delim = line.match(/^\s{0,3}(`{3,}|~{3,})/);
      if (delim && (!fence || fence === delim[1][0])) {
        if (fence) { append('pre', code.join('\n')); code = []; fence = ''; }
        else { list = null; fence = delim[1][0]; }
        continue;
      }
      if (fence) { code.push(line); continue; }
      const item = line.match(/^\s*(?:[-*+]\s+|\d+\.\s+)(.*)$/);
      if (item) {
        const tag = /^\s*\d+\./.test(line) ? 'ol' : 'ul';
        if (list?.localName !== tag) list = append(tag, '');
        append('li', item[1], list);
        continue;
      }
      list = null;
      if (!line.trim()) continue;
      const heading = line.match(/^\s{0,3}(#{1,6})\s+(.*)$/);
      if (heading) append('h' + Math.min(6, heading[1].length + 2), heading[2]);
      else if (/^\s*>/.test(line)) append('blockquote', line.replace(/^\s*>\s?/, ''));
      else append('p', line);
    }
    if (fence && code.length) append('pre', code.join('\n'));
    const content = document.createElement('div');
    content.append(out);
    compactParagraphs(content);
    out.append(...content.childNodes);
    return out;
  }
  return { paragraphs, nodes, isShortLine, compactParagraphs };
})();



/* Mônada original: parser e composição Beauty reutilizados, só no modo visual.
   A página e a fila de voz continuam as do Slice. */
window.NebulaMonada = (() => {
  'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function inlineMD(s){const parts=[];const hold=h=>'\uE000'+(parts.push(h)-1)+'\uE001';const safeURL=u=>{try{const v=new URL(u,document.baseURI);return /^https?:$/.test(v.protocol)?v.href:'';}catch(_){return '';}};
let text=String(s).replace(/`([^`]+)`/g,(_,t)=>hold('<code class="code-inline">'+esc(t)+'</code>'));
text=text.replace(/\[\[(sfx\|[^\]]+|btn:[\w:-]+(?:\|[^\]]*)?)\]\]/gi,(_,v)=>{const i=v.indexOf('|'),sfx=v.startsWith('sfx|'),act=sfx?v.slice(4):v.slice(4,i<0?undefined:i),label=sfx?act:i<0?act:v.slice(i+1);return hold('<button type="button" class="btn action" data-tts-ignore '+(sfx?'data-sfx':'data-action')+'="'+esc(act)+'">'+esc(label)+'</button>');});
text=text.replace(/(!?)\[([^\]]*)\]\(([^)]+)\)/g,(_,img,t,u)=>{const url=safeURL(u);return hold(!url?esc(t):img?'<img class="md-img" loading="lazy" alt="'+esc(t)+'" src="'+esc(url)+'">':'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(t)+'</a>');});
text=text.replace(/https?:\/\/[^\s<>]+/g,u=>{const url=safeURL(u);return url?hold('<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(u)+'</a>'):u;});
return esc(text).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/(^|[^*])\*([^*]+)\*(?!\*)/g,'$1<em>$2</em>').replace(/~~([^~]+)~~/g,'<del>$1</del>').replace(/\uE000(\d+)\uE001/g,(_,i)=>parts[+i]||'');}
  function renderMarkdown(md, headingOffset = 0) {
    if (!md) return "";
    const lines = String(md).replace(/\r\n?/g, "\n").split("\n");
    const out = [];
    let i = 0;
    let inCode = false;
    let codeLang = "";
    let fence = "";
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
      fence = "";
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
      const fenceOpen = line.match(/^\s{0,3}(`{3,}|~{3,}|'{3,})\s*([\w-]*)\s*$/);
      if (!inCode && fenceOpen) {
        flushCode();
        inCode = true;
        fence = fenceOpen[1];
        codeLang = fenceOpen[2] || "";
        i++;
        continue;
      }
      if (inCode) {
        const fenceClose = fenceOpen && !fenceOpen[2] && fenceOpen[1][0] === fence[0] &&
          fenceOpen[1].length >= fence.length;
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
        // O leitor corrido usava h3–h6: mantém o contrato do CSS anterior.
        const level = Math.min(6, hMatch[1].length + headingOffset);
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

      // Callouts decorativos. Ações do documento são um canal separado.
      const call = window.BeautySemantica.detect(line);
      if (call?.close) { i++; continue; }
      if (call) {
        const text = [call.text];
        let next = i + 1;
        while (next < lines.length) {
          const value = lines[next].trim();
          if (!value || window.BeautySemantica.detect(value, {quotes:true}) ||
              /^(?:#{1,6}\s|[-*+]\s|\d+\.\s|[>|]|[`~]{3}|\$\$)/.test(value)) break;
          text.push(value);
          next++;
        }
        const label = document.createElement('span');
        label.className = 'beauty-callout-label';
        label.setAttribute('data-tts-ignore','');
        label.textContent = window.BeautySemantica.names[call.kind] || '';
        pushBlock('div', 'callout beauty-semantic ' + call.kind, label.outerHTML + inlineMD(text.join(' ')));
        i = next;
        continue;
      }

      // Tabelas
      if (/^\s*\|.*\|\s*$/.test(line)) {
        const rows = [];
        while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) {
          rows.push(lines[i].trim());
          i++;
        }
        const parsed = rows.map(r => r.slice(1, -1).split("|").map(c => c.trim()));
        const hasSep = parsed.length > 1 && parsed[1].every(c => /^:?-{3,}:?$/.test(c));
        const headers = hasSep ? parsed[0] : [];
        const dataRows = hasSep ? parsed.slice(2) : parsed;

        const card = document.createElement("div");
        card.className = "list-card tabelista-card";
        card.dataset.tabelistaMode = "list";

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

        card.append(ol);
        out.push(card.outerHTML);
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

  const stages = ['intro', 'middle', 'ending'];
  function renderContent(source, compact = false, headingOffset = 0) {
    const template = document.createElement('template');
    template.innerHTML = renderMarkdown(source, headingOffset);
    const article = document.createElement('article');
    article.className = 'md';
    for (const img of template.content.querySelectorAll('img')) {
      img.replaceWith(document.createTextNode(img.alt || ''));
    }
    article.replaceChildren(template.content);
    beautify(article);
    // O Slice é leitura: não despacha ações contidas em um arquivo do Vault.
    article.querySelectorAll('button').forEach(button => {
      if (button.matches('.copy-hint')) button.remove();
      else {
        const label = document.createElement('span');
        label.className = 'ns-inline-pill';
        label.textContent = button.textContent;
        button.replaceWith(label);
      }
    });
    // O rótulo só é sintaxe na abertura de uma citação, nunca no meio da prosa.
    for (const quote of article.querySelectorAll('blockquote.bq')) {
      const opening = quote.firstElementChild;
      const text = opening?.firstChild;
      if (!opening?.matches('.bq-line') || text?.nodeType !== Node.TEXT_NODE) continue;
      const prefix = text.data.match(/^\s*\[question\](?=\s|$)\s*/i);
      if (!prefix) { window.BeautySemantica.markQuote(quote); continue; }
      text.deleteData(0, prefix[0].length);
      quote.classList.add('beauty-question');
      const label = document.createElement('span');
      label.className = 'beauty-question-label';
      label.textContent = '°';
      label.setAttribute('aria-label', 'Pergunta');
      label.setAttribute('data-tts-ignore', '');
      quote.prepend(label);
    }
    if (compact) window.NebulaVisualSlice.compactParagraphs(article);
    return article;
  }

  function render(source, { single = false } = {}) {
    const article = renderContent(source, true);
    const page = document.createElement('section');
    page.className = 'ns-monada-page';
    const children = Array.from(article.children);
    const groups = single && children.length ? [children] : children.map(node => [node]);
    groups.forEach((nodes, index) => {
      const card = document.createElement('div');
      card.className = 'ns-monada-block';
      card.dataset.stage = stages[index % stages.length];
      card.append(...nodes);
      page.append(card);
    });
    return page;
  }
  return { render, renderContent };
})();
