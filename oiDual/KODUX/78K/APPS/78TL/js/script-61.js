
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
