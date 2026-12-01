const strip = document.querySelector('.ws-mod .ws-strip');
for (const [slug,name] of Object.entries({"workspace": "workspace", "pilulas": "pillsSection", "espaco": "sonoroSection", "slicer": "s0", "chat": "s3", "lexico": "s2", "cortex": "cortexSection", "dualtube": "dualtubeSection", "origem": "s1", "os": "koblluxOS", "symbolbar": "symbolBar", "carrossel": "sbCarousel", "stack": "stackWrap", "factory": "mxd-factory", "header": "main-header2-wrap", "loader": "loader", "copy": "sbCopy", "livro": "livro", "beauty": "beauty", "books": "books"})) {
  const link=document.createElement('a'); link.className='ws-chip'; link.href='../'+slug+'/index.html'; link.textContent=slug; strip.append(link);
}

const form=document.querySelector('#customForm'), list=document.querySelector('#customList'), viewer=document.querySelector('#customViewer'), frame=viewer.querySelector('iframe'), statusMsg=document.querySelector('#customStatus');
const storeKey='cp:workspace:construcoes:v1';
let items=[];
try { const data=JSON.parse(localStorage.getItem(storeKey)||'[]'); if(Array.isArray(data))items=data; } catch {}
function render(){
  list.replaceChildren();
  for(const item of items){
    const open=document.createElement('button');open.textContent=item.name;
    open.onclick=()=>{
      frame.removeAttribute('srcdoc');frame.removeAttribute('src');
      if(item.mode==='URL')frame.src=item.source;
      else if(item.mode==='HTML')frame.srcdoc=item.source;
      else { const pre=document.createElement('pre');pre.style.whiteSpace='pre-wrap';pre.textContent=item.source;frame.srcdoc='<meta charset=utf-8>'+pre.outerHTML;}
      viewer.showModal();
    };
    list.append(open);
  }
}
viewer.querySelector('button').onclick=()=>viewer.close();
viewer.onclose=()=>{frame.removeAttribute('srcdoc');frame.src='about:blank';};
form.onsubmit=e=>{
  e.preventDefault();const item=Object.fromEntries(new FormData(form));item.name=item.name.trim();if(!item.name)return;
  if(item.mode==='URL'){try{if(!['https:','http:'].includes(new URL(item.source).protocol))throw Error();}catch{statusMsg.textContent='Informe uma URL HTTP ou HTTPS.';return;}}
  const next=[...items.filter(x=>x.name!==item.name),item];
  try{localStorage.setItem(storeKey,JSON.stringify(next));items=next;render();statusMsg.textContent='Construção salva';}catch{statusMsg.textContent='Armazenamento indisponível ou cheio';}
};
render();
