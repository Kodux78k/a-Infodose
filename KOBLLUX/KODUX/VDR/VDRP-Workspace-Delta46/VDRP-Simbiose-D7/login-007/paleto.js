(() => {
  'use strict';
  const root=document.getElementById('kbPaletoRaiz');
  if(!root||root.dataset.pronto)return;
  root.dataset.pronto='sim';
  const q=id=>root.querySelector('#kbPaleto'+id);
  const dialog=q('Painel'), picker=q('Arquivo'), close=q('Fechar'), opener=q('Abrir');
  const frame=q('Frame'), estado=q('Estado'), links=q('Downloads');
  const limite=4*1024*1024;
  const urls=new Set();
  let acao='preview', versao=0;
  opener.addEventListener('click',()=>{if(!dialog.open){dialog.showModal();close.focus();}});
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{if(!dialog.open)opener.focus({preventScroll:true});});
  function limparDownloads(){for(const url of urls)URL.revokeObjectURL(url);urls.clear();links.replaceChildren();}
  addEventListener('pagehide',e=>{if(!e.persisted)limparDownloads();});
  dialog.addEventListener('click',e=>{
    const b=e.target.closest('button[data-kb-acao]');
    if(!b)return;
    const a=b.dataset.kbAcao;
    if(a==='mapa'){
      const m=q('Mapa');m.hidden=!m.hidden;b.setAttribute('aria-expanded',String(!m.hidden));b.textContent=m.hidden?'Mostrar':'Ocultar';
      return;
    }
    if(!['preview','split','organizador'].includes(a))return;
    acao=a;picker.value='';picker.click();
  });
  const permitidos=new Set('article aside b blockquote br caption code dd del div dl dt em figcaption figure footer h1 h2 h3 h4 h5 h6 header hr i kbd li main mark nav ol p pre s samp section small span strong sub sup table tbody td tfoot th thead tr u ul var'.split(' '));
  const ignorar=new Set('script style link meta base title iframe frame embed object svg math template audio video picture img source noscript'.split(' '));
  // Renderiza apenas texto e marcação estática permitida: não reaproveita elementos ou atributos do arquivo.
  function documentoEstatico(source) {
    const dest=document.createElement('template');
    let count=0;
    function copiar(orig,dst,depth) {
      if(depth>63)return;
      for(const node of orig.childNodes){
        if(++count>12000)return;
        if(node.nodeType===Node.TEXT_NODE){dst.append(document.createTextNode(node.data));continue;}
        if(node.nodeType!==Node.ELEMENT_NODE||ignorar.has(node.localName))continue;
        const tag=node.localName;
        if(node.namespaceURI!=='http://www.w3.org/1999/xhtml')continue;
        if(permitidos.has(tag)){
          const el=document.createElement(tag);
          if((tag==='td'||tag==='th'))for(const attr of ['colspan','rowspan']){
            const n=Number(node.getAttribute(attr));if(Number.isInteger(n)&&n>=1&&n<=30)el.setAttribute(attr,String(n));
          }
          dst.append(el);copiar(node,el,depth+1);
        } else copiar(node,dst,depth+1);
      }
    }
    copiar(source,dest.content,0);
    const csp="default-src 'none'; base-uri 'none'; form-action 'none'";
    return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+csp+'"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Prévia estática KOBLLUX</title></head><body>'+dest.innerHTML+'</body></html>';
  }
  function inventariar(base) {
    const itens=[];
    const walker=document.createTreeWalker(base,NodeFilter.SHOW_ELEMENT);
    let node,ordem=0;
    while((node=walker.nextNode())){
      ordem++;
      const tag=node.localName, atributos=Object.fromEntries(Array.from(node.attributes,a=>[a.name,a.value]));
      const tipo=(atributos.type||'').trim().toLowerCase();
      if(tag==='script'||tag==='style'||(tag==='link'&&(atributos.rel||'').toLowerCase().split(/\s+/).includes('stylesheet'))){
        const categoria=tag==='script'?(/^(application|text)\/(?:[^;]+\+)?json(?:\s*;.*)?$/.test(tipo)?'json':atributos.src?'js-link':'js-inline'):tag==='style'?'css-inline':'css-link';
        itens.push({ordem,tag,categoria,atributos,texto:node.textContent});
      }
      const eventos=Object.fromEntries(Object.entries(atributos).filter(([nome])=>nome.startsWith('on')));
      if(Object.keys(eventos).length)itens.push({ordem,tag,categoria:'evento-inline',atributos:eventos});
    }
    return itens;
  }
  function baixar(nome,tipo,conteudo){
    const url=URL.createObjectURL(new Blob([conteudo],{type:tipo+';charset=utf-8'}));urls.add(url);
    const a=document.createElement('a');a.href=url;a.download=nome;a.textContent=nome;links.append(a);
  }
  picker.addEventListener('change',async()=>{
    const f=picker.files?.[0], atual=++versao, tipo=acao;
    if(!f)return;
    try {
      if(!/\.html?$/i.test(f.name)||f.size>limite)throw new Error('Escolha um arquivo .html ou .htm de até 4 MiB.');
      const bytes=await f.arrayBuffer(); if(atual!==versao)return;
      const inert=document.createElement('template');
      inert.innerHTML=new TextDecoder().decode(bytes);
      if(tipo!=='split'){
        frame.srcdoc=documentoEstatico(inert.content);
        q('Preview').hidden=false;
        estado.textContent=(tipo==='organizador'?'Organizador em leitura estática: ':'Prévia estática: ')+f.name;
        return;
      }
      const itens=inventariar(inert.content);
      const digest=globalThis.crypto?.subtle?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join(''):null;
      if(atual!==versao)return;
      const get=(cat,key)=>itens.filter(x=>x.categoria===cat).map(x=>key?x.atributos[key]||'':x.texto);
      const js=itens.filter(x=>x.categoria==='json').map(x=>{
        try{return {...x,dados:JSON.parse(x.texto)};}catch{return {...x,erro:'JSON inválido'};}
      });
      limparDownloads();
      baixar('html_estatico.html','text/html',documentoEstatico(inert.content));
      baixar('css_inline.css','text/plain',get('css-inline').join('\n\n'));
      baixar('css_links.txt','text/plain',get('css-link','href').join('\n'));
      baixar('js_inline.js','text/plain',get('js-inline').join('\n\n'));
      baixar('js_links.txt','text/plain',get('js-link','src').join('\n'));
      baixar('json_blocks.json','application/json',JSON.stringify(js,null,2));
      baixar('inventario-369.json','application/json',JSON.stringify({fonte:{nome:f.name,bytes:f.size,sha256:digest},ordem:'travessia de elementos no DOM inerte; não é posição em bytes',blocos:itens},null,2));
      q('Digest').textContent=digest?'SHA-256: '+digest:'SHA-256 indisponível neste contexto. Abra em navegador compatível.';
      q('Saidas').hidden=false;
      estado.textContent=f.name+' · 7 saídas. Extratos para inspeção; não executar o JS exportado automaticamente.';
    }catch(err){if(atual===versao)estado.textContent=err instanceof Error?err.message:'Não foi possível ler o HTML.';}
  });
})();
