

/* BMXP block selection adapted for multiple documents */
function blockTools(){
 const semantic='h1,h2,h3,h4,h5,h6,p,li,blockquote,pre,td,th,[data-tts-block],[data-kob-content],.callout,.equation,.bq-line';
 const controls='button,input,textarea,select,a,[role="button"],[contenteditable]:not([contenteditable="false"])';
 const ignore='script,style,noscript,template,[hidden],[aria-hidden="true"],[data-kob-ignore],[data-tts-ignore],.kob-tts-ignore,#symbolBar,.kob-tts-dock,#main-header,.win-hdr,#tabSwitcherOverlay,dialog,#kob-tts-outline';
 const clean=s=>String(s||'').replace(/\u200B/g,'').replace(/\u00A0/g,' ').replace(/\s+/g,' ').trim();
 const visible=e=>{if(!e||e.closest(ignore)||e.closest(controls))return false;const w=e.ownerDocument.defaultView;if(!w)return false;const s=w.getComputedStyle(e);return s.display!=='none'&&s.visibility!=='hidden'&&e.getClientRects().length>0;};
 const direct=e=>clean(Array.from(e.childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent).join(' '));
 const text=e=>{if(!e)return '';const clone=e.cloneNode(true);clone.querySelectorAll(ignore+','+controls).forEach(n=>{if(n.matches('a')&&!n.matches(ignore))n.replaceWith(n.textContent);else n.remove();});if(e.querySelector(semantic))clone.querySelectorAll(semantic).forEach(n=>n.remove());return clean(clone.textContent);};
 const eligible=e=>visible(e)&&!!text(e);
 function scan(doc,root=doc.body){if(!root)return [];return [...root.querySelectorAll(semantic+',div,section,article,span')].filter(e=>{if(!eligible(e))return false;if(e.matches(semantic))return true;if(e.closest(semantic))return false;if(e.matches('span')&&e.parentElement&&eligible(e.parentElement)&&!e.parentElement.matches('body,html,main'))return false;if(e.querySelector(semantic+',div,section,article'))return !!direct(e);return !!direct(e);});}
 function pick(target,items){if(!target||target.closest(ignore)||target.closest(controls))return null;for(let n=target;n&&n.tagName!=='BODY'&&n.tagName!=='HTML';n=n.parentElement){if(items.includes(n))return n;}return null;}
 return {scan,pick,text,controls,ignore};
}
window.KOBBlockTools=blockTools();


