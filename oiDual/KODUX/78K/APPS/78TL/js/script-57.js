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