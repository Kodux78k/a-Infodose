/* Dual symbolic pulse: native, scoped enhancement of already-rendered text.
   Legacy reference: Dual_App_io100_0_base_improved_cleaned_Updated_noSplashPLAYER-12,
   transformarSimbolosAvancado(), bracket/emoji behavior; ASCII operators are
   an explicit conservative extension, not the old commented-out ASCII block. */
(function(global) {
  'use strict';
  if (global.KOBSymbolPulse) return;
  const instances = new WeakMap();
  const skip = [
    'a','button','input','textarea','select','option','label','summary','code','pre','kbd',
    'samp','var','table','math','svg','style','script','template','noscript','iframe',
    '[role="button"]:not([data-pulse-container])','[role="link"]','[tabindex]:not([data-pulse-container])','[contenteditable]:not([contenteditable="false"])',
    '.katex','.MathJax','.math','.math-inline','.math-display','.ascii-card','.no-beauty',
    '.symbol-btn','.symbol-button','.emoji-button','.response-button','[data-action]:not([data-pulse-container])',
    '[data-kob-pulse-ignore]','[data-kob-symbol-pulse]'
  ].join(',');
  const protectedText = /(?:`{1,3}[^\n]*?`{1,3}|\$\$[^]*?\$\$|\$[^\n$]+\$|\\\([^]*?\\\)|\\\[[^]*?\\\]|!?\[[^\]\n]+\]\([^\n]*?\)|!?\[[^\]\n]+\]\[[^\]\n]*\]|\[[^\]\n]+\](?=:\s)|(?:https?:\/\/|mailto:|www\.)[^\s<>]+|\\\[[^\]\n]*\])/gu;
  const pattern = /\[\[[^\[\]\r\n]{1,120}\]\]|\[[^\[\]\r\n]{1,120}\]|(?:[0-9#*]\uFE0F?\u20E3)|(?:\p{Regional_Indicator}{2})|(?:\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?(?:\u200D\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?)*)(?:[\u{E0020}-\u{E007E}]+\u{E007F})?|(?:◇|◆|✦|◉|◌|꩜|Φ|◑|◘|∞|⊕)|(?:<=>|<->|=>|->|<-|\+\/-|::)/gu;
  const boundary = /^[\s.,;:!?(){}"'“”‘’—–]$/u;
  const ascii = /^(?:<=>|<->|=>|->|<-|\+\/-|::)$/u;
  const extraSymbol = /^(?:◇|◆|✦|◉|◌|꩜|Φ|◑|◘|∞|⊕)$/u;
  function tokenSpans(text) {
    const blocked = Array.from(text.matchAll(protectedText), m => [m.index,m.index+m[0].length]);
    const output = [];
    for (const match of text.matchAll(pattern)) {
      const token = match[0], start = match.index, end = start + token.length;
      if (blocked.some(([a,b]) => start < b && end > a)) continue;
      if (/^\[\s*\]$/.test(token) || /^\[[xX]\]$/.test(token)) continue;
      if (token[0]==='[' && (text[start-1]==='[' || text[end]===']')) continue;
      if (ascii.test(token) || extraSymbol.test(token)) {
        if (start && !boundary.test(text[start-1])) continue;
        if (end<text.length && !boundary.test(text[end])) continue;
        if (token==='::' && (text[start-1]===':' || text[end]===':')) continue;
      }
      output.push({token,start,end});
    }
    return output;
  }
  function findTitle(element,root) {
    const explicit = element.closest('[data-title],[data-pulse-title]');
    if(explicit && root.contains(explicit)) return explicit.getAttribute('data-pulse-title') || explicit.getAttribute('data-title') || '';
    let node = element;
    while(node && node!==root) {
      for(let prev=node.previousElementSibling; prev; prev=prev.previousElementSibling) {
        if(prev.matches('h1,h2,h3,h4,h5,h6')) return prev.textContent.trim();
        const headers=prev.querySelectorAll('h1,h2,h3,h4,h5,h6');
        if(headers.length) return headers[headers.length-1].textContent.trim();
      }
      if(node.matches('h1,h2,h3,h4,h5,h6')) return node.textContent.trim();
      node=node.parentElement;
    }
    return root.getAttribute('data-pulse-title') || root.getAttribute('data-title') || '';
  }
  function mount(root,options) {
    if(!root || root.nodeType!==1) throw new TypeError('KOBSymbolPulse.mount requires a content element');
    if(instances.has(root)) {
      const found=instances.get(root); found.refresh(); return found;
    }
    if(!options || typeof options.onPulse!=='function') throw new TypeError('onPulse callback required');
    const doc=root.ownerDocument;
    const controller=new AbortController();
    const created=new Set();
    let destroyed=false;
    function refresh() {
      if(destroyed) return 0;
      for(const node of created) if(!root.contains(node)) created.delete(node);
      const nodes=[];
      const walker=doc.createTreeWalker(root,NodeFilter.SHOW_TEXT,{
        acceptNode(node) {
          const parent=node.parentElement;
          return parent && !parent.closest(skip) && node.data.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
        }
      });
      while(walker.nextNode()) nodes.push(walker.currentNode);
      let count=0;
      for(const node of nodes) {
        const parent=node.parentElement, raw=node.data;
        if(!parent || !root.contains(node) || parent.closest(skip)) continue;
        const spans=tokenSpans(raw);
        if(!spans.length) continue;
        const block=parent.closest(options.contextSelector || 'p,li,blockquote,h1,h2,h3,h4,h5,h6,.response-block,.renderResponse,.output-block,article,section');
        const context=(block&&root.contains(block)?block:parent).textContent.trim();
        const title=findTitle(parent,root);
        const fragment=doc.createDocumentFragment();
        let last=0;
        for(const {token,start,end} of spans) {
          if(last<start) fragment.append(doc.createTextNode(raw.slice(last,start)));
          const button=doc.createElement('button');
          button.type='button';
          button.className='kob-symbol-pulse';
          button.setAttribute('data-kob-symbol-pulse','');
          button.setAttribute('aria-label','Expandir pulso: '+token);
          button.textContent=token;
          for(const type of ['keydown','keyup']) button.addEventListener(type,event=>{
            if(event.key==='Enter' || event.key===' ') event.stopPropagation();
          },{signal:controller.signal});
          button.addEventListener('click',event=>{
            event.stopPropagation();
            options.onPulse({token,context,title});
          },{signal:controller.signal});
          fragment.append(button); created.add(button); last=end; count++;
        }
        if(last<raw.length) fragment.append(doc.createTextNode(raw.slice(last)));
        node.replaceWith(fragment);
      }
      return count;
    }
    function destroy() {
      if(destroyed) return;
      destroyed=true; controller.abort();
      const parents=new Set();
      for(const node of created) if(root.contains(node)) {
        parents.add(node.parentNode);
        node.replaceWith(doc.createTextNode(node.textContent));
      }
      for(const parent of parents) parent.normalize();
      created.clear(); instances.delete(root);
    }
    const api={refresh,destroy};
    instances.set(root,api); refresh(); return api;
  }
  global.KOBSymbolPulse=Object.freeze({mount,tokenSpans});
})(window);
