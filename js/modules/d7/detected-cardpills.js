/* KOB Δ7 — CardPills · UI only. No scanner, storage, or network. */
(function(g){
'use strict';
if(g.KOBDetectedCardPills)return;
const mounted=new WeakMap();
function mount(host,opts={}){
 if(typeof host==='string')host=document.querySelector(host);
 if(!host||host.nodeType!==1)throw new TypeError('Elemento host necessário');
 if(mounted.has(host))return mounted.get(host);
 const doc=host.ownerDocument, root=doc.createElement('section');
 root.className='kob-detected-pills';root.setAttribute('aria-label','Documentos detectados');
 const rail=doc.createElement('div');rail.className='kdp-rail';
 const status=doc.createElement('small');status.className='kdp-count';status.setAttribute('aria-live','polite');
 const nav=doc.createElement('nav');nav.className='kdp-nav';root.append(status,rail,nav);host.append(root);let dead=false,rows=[],page=0;const pageSize=Math.max(6,Math.min(60,Number(opts.pageSize)||24));
 function el(tag,cls,value){const x=doc.createElement(tag);if(cls)x.className=cls;if(value!==undefined)x.textContent=String(value);return x}
 function button(cls,label,fn){const b=el('button',cls);b.type='button';b.setAttribute('aria-label',label);b.addEventListener('click',event=>{event.stopPropagation();fn(event)});return b}
 function refresh(records){if(dead)return;rows=Array.isArray(records)?records.filter(x=>x&&x.id!=null):[];page=0;draw()}
 function draw(){
  if(dead)return;status.textContent=rows.length+' documento(s) · '+new Set(rows.map(r=>r.source||r.origin||'Origem não indicada')).size+' origem(ns)';
  const priorScroll=rail.scrollLeft,frag=doc.createDocumentFragment();
  const start=page*pageSize;rows.slice(start,start+pageSize).forEach((r,i)=>{i+=start;
   const title=String(r.title||r.name||'Documento'),source=String(r.source||r.origin||'Origem não indicada'),format=String(r.format||r.type||'DOC').toUpperCase().slice(0,10);
   const meta=Object.freeze({id:r.id,title,source,format});
   const card=el('article','kdp-card');card.classList.toggle('is-active',r.active===true);
   const cover=button('kdp-cover','Selecionar '+title,()=>{if(typeof opts.onSelect==='function')opts.onSelect(meta)});
   cover.disabled=typeof opts.onSelect!=='function';if(cover.disabled)cover.setAttribute('aria-label','Documento '+title);cover.setAttribute('aria-pressed',String(r.active===true));
   cover.append(el('small','kdp-format',format),el('span','kdp-symbol','▤'),el('small','kdp-index',String(i+1).padStart(2,'0')));
   if(opts.allowText===true&&typeof r.preview==='string'&&r.preview)cover.append(el('span','kdp-excerpt',r.preview.slice(0,260)));
   const caption=el('div','kdp-caption');caption.append(el('strong','kdp-title',title),el('small','kdp-source',source));card.append(cover,caption);
   if(typeof opts.onPreview==='function'){const preview=button('kdp-preview','Visualizar '+title,()=>opts.onPreview(meta));preview.textContent='◎';card.append(preview)}
   frag.append(card)
  });
  if(!rows.length)frag.append(el('p','kdp-empty','Nenhum documento detectado.'));
  rail.replaceChildren(frag);rail.scrollLeft=priorScroll;nav.replaceChildren();const pages=Math.ceil(rows.length/pageSize);if(pages>1){const prev=button('kdp-page','Página anterior',()=>{page--;draw();rail.scrollLeft=0}),next=button('kdp-page','Próxima página',()=>{page++;draw();rail.scrollLeft=0});prev.textContent='‹';next.textContent='›';prev.disabled=page===0;next.disabled=page===pages-1;nav.append(prev,el('small','',String(page+1)+' / '+pages),next)}
 }
 function destroy(){if(dead)return;dead=true;root.remove();mounted.delete(host)}
 const api=Object.freeze({refresh,destroy});mounted.set(host,api);refresh(opts.records||[]);return api
}
g.KOBDetectedCardPills=Object.freeze({mount});
})(window);
