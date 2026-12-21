
(() => {
'use strict';
/* OEM · motor e classificação */
const motor369 = {
  merge(a,b){
    const s1=a.split(/[.!?]+/).filter(s=>s.trim());
    const s2=b.split(/[.!?]+/).filter(s=>s.trim());
    const max=Math.max(s1.length,s2.length);
    let res='';
    for(let i=0;i<max;i++){
      const p=i%3;
      if(p===0&&s1[i])res+=s1[i].trim()+'. ';
      else if(p===1&&s2[i])res+=s2[i].trim()+'. ';
      else if(p===2&&s1[i])res+=s1[i].trim()+'. ';
      else if(s2[i])res+=s2[i].trim()+'. ';
    }
    return res;
  }
};
const G_META_RX = /\b(princ[íi]pio|padr[ãa]o|sempre|universal|estrutura|arquétipo|arqu[eé]tipo|metacamada|atemporal|transversal|qualquer contexto|aplica[çc][aá]vel)\b/i;
const G_NOISE_RX = /\b(hahah+|kkk+|aff+|nem vem|tipo assim|n[ée]\?|entendeu\?|tá ligado|tipo|saca|enfim|tipo\?)\b/i;
function splitIntoSentences(text){
  return String(text||'').replace(/\s+/g,' ').split(/(?<=[.!?…])\s+/).map(s=>s.trim()).filter(s=>s.length>0);
}
function classifyGerardo(s){
  const low=s.toLowerCase();
  const wordCount=s.split(/\s+/).length;
  if(G_NOISE_RX.test(low))return'noise';
  if(G_META_RX.test(low))return'meta';
  if(/\b(aconteceu|descobri|percebi|encontrei|resultado|dados|estudo|pesquisa|mudou|novo|nova|hoje|agora|lan[çc]ou|criou|produziu)\b/.test(low))return'fact';
  if(/\b(significa|importante|essencial|ponto|n[úu]cleo|eixo|impacto|por isso|isso muda|sentido)\b/.test(low))return'meaning';
  if(wordCount<=5)return'noise';
  if(/\d/.test(s))return'fact';
  return'ctx';
}


const by=id=>document.getElementById(id);
const headerActions=document.querySelector('#tl2-header .tl2-actions');
const modes=document.querySelector('#tl2-header .tl2-modes');
if(modes && headerActions){
  headerActions.append(modes);
  modes.style.cssText='display:flex;flex:none;align-items:center;white-space:nowrap';
  headerActions.prepend(by('tl2-doc-soneto'));
  headerActions.prepend(headerActions.querySelector('[data-tl2="tts"]'));
}
const panel=by('ge'), note=by('ge-note'), out=by('ge-out'), title=by('ge-title');
let timer, target='A', original='', layer='all', reading=null;
function notify(message){
  (panel.open?panel:document.body).append(note);
  note.textContent=message;
  clearTimeout(timer);
  timer=setTimeout(()=>note.textContent='',2700);
}
function current(){
  if(document.querySelector('#root .welcome')) return '';
  return (typeof tlSourceMarkdown==='function' ? tlSourceMarkdown() : null) ||
    (typeof tlCleanBook!=='undefined' && tlCleanBook?.lines?.join('\n')) || getCurrentMarkdown() || '';
}
const names={A:'Semente',B:'Espelho'};
for(const [key,name] of Object.entries(names)){
  const section=document.createElement('section');
  section.dataset.field=key;
  section.innerHTML=`<div class="ge-row"><strong>${name}</strong><button data-ge="readField" aria-label="Ouvir ${name}">▷ Ouvir</button></div>
    <textarea id="ge-${key}" rows="3" aria-label="${name}" placeholder="Texto, Markdown ou link HTTPS"></textarea>
    <input type="file" hidden accept=".txt,.md,.markdown,.html,.htm">
    <div class="ge-row"><button data-ge="paste">Colar</button><button data-ge="import">Importar</button><button data-ge="fieldPill">＋ Pílula</button><button class="go" data-ge="send">Enviar ${name}</button></div>`;
  const file=section.querySelector('input');
  file.onchange=async()=>{
    const f=file.files[0]; file.value='';
    if(!f)return;
    try{by('ge-'+key).value=await f.text();notify(name+' · '+f.name)}
    catch{notify('Falha ao ler o arquivo.')}
  };
  by('ge-fields').append(section);
}
const a=by('ge-A'), b=by('ge-B');
function library(){
  const docs=JSON.parse(localStorage.getItem(LIB_NS)||'[]');
  if(!Array.isArray(docs))throw Error('Biblioteca inválida');
  return docs;
}
function refresh(){
  const strip=by('ge-books');strip.replaceChildren();
  try{
    for(const doc of library()){
      if(!doc?.md)continue;
      const chip=document.createElement('button');
      chip.textContent=(doc.kind==='pill'?'◉ ':'▤ ')+doc.title;
      chip.onclick=()=>{by('ge-'+target).value=doc.md;notify('Carregado em '+names[target])};
      strip.append(chip);
    }
    if(!strip.childElementCount)strip.textContent='Sem documentos salvos.';
  }catch{strip.textContent='TL Library indisponível.'}
}
function save(md,caption,kind){
  if(!md?.trim()){notify('Não há texto para salvar.');return false}
  const now=new Date().toISOString();
  const doc={id:'doc_'+Date.now()+'_'+Math.random().toString(36).slice(2,8),
    title:caption.trim()||md.match(/^#\s+(.+)/m)?.[1]||md.trim().split('\n')[0].slice(0,55),
    createdAt:now,updatedAt:now,bytes:new Blob([md]).size,kind,md};
  try{
    libSave([doc,...library()]);
    if(!library().some(d=>d.id===doc.id && d.md===md))throw Error();
  }catch(e){notify(e.name==='QuotaExceededError'?'Sem espaço local. Texto mantido no editor.':'Não foi possível confirmar o salvamento.');return false}
  if(kind==='doc')try{localStorage.setItem('tl_last_doc_id',doc.id)}catch{}
  refresh();notify((kind==='pill'?'Pílula salva':'Documento salvo')+' na TL Library');
  return true;
}
function count(){
  by('ge-count').textContent=out.value.length+' caracteres · '+(layer==='all'?'texto completo':'recorte · Tudo restaura o original');
}
function showLayer(key){
  if(layer==='all')original=out.value;
  layer=key;
  out.value=key==='all'?original:splitIntoSentences(original).filter(s=>{
    const type=classifyGerardo(s);
    return (type==='meaning'?'ctx':type)===key;
  }).join('\n\n');
  out.readOnly=key!=='all';
  for(const el of panel.querySelectorAll('[data-layer]'))el.setAttribute('aria-pressed',String(el.dataset.layer===key));
  count();
}
function result(value){
  if(!value.trim())return notify('Preencha o campo primeiro.');
  layer='all';out.value=value;showLayer('all');out.scrollIntoView({block:'center'});notify('Resultado atualizado');
}
out.oninput=count;
by('ge-mode').onchange=()=>by('ge-hint').textContent=by('ge-mode').value==='369'?'Seleção parcial para prosa. Pode omitir frases e separar links.':'Preserva os dois textos na ordem acima.';
function stop(){
  if(!reading)return;
  reading.textContent='▷ Ouvir';reading=null;
  speechSynthesis.cancel();
}
function read(text,btn){
  const same=reading===btn;stop();if(same)return;
  if(!window.speechSynthesis)return notify('Voz indisponível.');
  const clean=text.replace(/<[^>]*>/g,' ').replace(/\[\[sfx\|.*?\]\]/gi,' ').replace(/\[\[btn:[^|\]]+\|([^\]]+)\]\]/gi,'$1').trim();
  if(!clean)return notify('Sem texto para narrar.');
  const u=new SpeechSynthesisUtterance(clean);
  u.lang='pt-BR';reading=btn;btn.textContent='■ Parar';
  u.onend=u.onerror=e=>{if(reading===btn){reading=null;btn.textContent='▷ Ouvir';if(e.type==='error')notify('Voz indisponível.')}};
  speechSynthesis.cancel();speechSynthesis.speak(u);
}
panel.onclose=()=>{stop();if(panel.contains(note))document.body.append(note)};
function open(){
  if(panel.open)return;
  refresh();panel.showModal();panel.scrollTop=0;
}
panel.addEventListener('click',async e=>{
  const btn=e.target.closest('button');if(!btn)return;
  if(btn.dataset.layer)return showLayer(btn.dataset.layer);
  const section=btn.closest('[data-field]'), field=section?.querySelector('textarea');
  switch(btn.dataset.ge){
    case 'close':panel.close();break;
    case 'current':{
      const md=current();if(!md.trim())return notify('Abra um documento primeiro.');
      by('ge-'+target).value=md;notify('Documento em '+names[target]);break;
    }
    case 'swap':[a.value,b.value]=[b.value,a.value];notify('Campos invertidos');break;
    case 'paste':
      try{const txt=await navigator.clipboard.readText();field.setRangeText(txt,field.selectionStart,field.selectionEnd,'end');notify('Colado')}
      catch{field.focus();notify('Toque e segure no campo para colar.')}break;
    case 'import':section.querySelector('input').click();break;
    case 'fieldPill':save(field.value,'','pill');break;
    case 'send':result(field.value);break;
    case 'toA':case 'toB':
      target=btn.dataset.ge.slice(-1);
      for(const el of panel.querySelectorAll('[data-ge^="to"]'))el.setAttribute('aria-pressed',String(el===btn));break;
    case 'readField':read(field.value,btn);break;
    case 'read':read(out.value,btn);break;
    case 'date':
      if(out.readOnly)return notify('Selecione Tudo para editar.');
      out.setRangeText(new Date().toLocaleDateString('pt-BR'),out.selectionStart,out.selectionEnd,'end');count();break;
    case 'merge':
      if(!a.value.trim()||!b.value.trim())return notify('Preencha Semente e Espelho.');
      result(by('ge-mode').value==='369'?motor369.merge(a.value,b.value):a.value+'\n\n'+b.value);break;
    case 'pill':save(out.value,title.value,'pill');break;
    case 'create':{
      if(!out.value.trim())return notify('Envie um texto ou faça a fusão.');
      const md=TLUniversalSource(out.value);
      if(!save(md,title.value,'doc'))return;
      stop();panel.close();
      try{
        by('srcText').value=md;window.autoBuild(md);
        if(title.value.trim()&&by('docTitle'))by('docTitle').value=title.value.trim();
        notify('Documento salvo na TL Library');
      }catch{notify('Documento salvo. Falha ao abrir.')}
      break;
    }
  }
});
window.addEventListener('click',e=>{
  const btn=e.target.closest?.('button');if(!btn)return;
  if (btn.closest('#ge,.tl-gerardo-entry,.tl-universal-actions')) {
    btn.classList.add('ge-tap');
    setTimeout(()=>btn.classList.remove('ge-tap'),185);
  }
  if(btn.matches('.ge-open,[data-action="save"],[data-tl2="tts"]')){
    e.preventDefault();e.stopImmediatePropagation();
    if(btn.matches('.ge-open')){
      const draft=btn.closest('form')?.querySelector('textarea')?.value;
      if(draft?.trim()) a.value=draft;
      open();
    }
    else if(btn.dataset.action==='save')save(current(),by('docTitle')?.value||'','doc');
    else if(window.geToggleVoice)window.geToggleVoice();
    else notify('Voz indisponível.');
  }
},true);
})();
