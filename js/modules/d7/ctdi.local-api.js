/* CTDI Local API Δ7 · same DOMRII index and narrative engine as the monolith. */
(()=>{'use strict';
if(window.CTDILocal)return;
const get=k=>{try{return localStorage.getItem(k)}catch{return null}};
const norm=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' ');
const DomriiMemory=(()=>{
  const CONFIG={maxDocuments:1500,maxDocumentChars:18000,maxSnippetChars:430,maxContextCards:12};
  const state={registry:[],identity:'Dual'};
  let unavailable=0, serial=null;
  // These helpers and score are from DOMRII V4.
  const escapeRegExp = v => String(v).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function looksSensitive(key, value){
  return /apikey|api_key|token|password|passwd|secret|authorization|bearer/i.test(String(key||"")+" "+String(value||""));
}

function tokenize(v){
  return [...new Set(String(v||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .match(/[a-z0-9à-ÿ]{3,}/gi)||[])];
}
function meaningfulTokens(v){
  const stop = new Set(["para","como","esse","essa","isso","esta","este","uma","umas","uns","dos","das","que","com","sem","por","sobre","entre","mais","menos","onde","quando","qual","quem","porque","aqui","agora","muito","muita","meu","minha","seu","sua","oi","dual"]);
  return tokenize(v).filter(t=>!stop.has(t));
}
function splitSentences(t){
  return String(t||"").replace(/\r/g,"").split(/(?<=[.!?])\s+|\n{2,}/).map(s=>s.trim()).filter(s=>s.length>=3);
}
function correlate(input){
  const inputTokens = meaningfulTokens(input);
  if (!inputTokens.length) return [];
  const now = Date.now();
  return state.registry.map(doc=>{
    const srcText = doc.title+" "+doc.text+" "+doc.question+" "+doc.tags.join(" ");
    const tokenSet = doc.tokens ||= new Set(meaningfulTokens(srcText));
    let overlap = 0;
    inputTokens.forEach(t=>{ if (tokenSet.has(t)) overlap++; });
    const titleTokens = meaningfulTokens(doc.title);
    let titleHit = 0;
    inputTokens.forEach(t=>{ if (titleTokens.includes(t)) titleHit++; });
    const identityHit = new RegExp(escapeRegExp(state.identity),"i").test(srcText) ? 1 : 0;
    const dualHit = /\bdual\b/i.test(srcText) ? 1 : 0;
    const recency = Math.max(0, 1 - ((now - Number(doc.updatedAt||now)) / (1000*60*60*24*30)));
    const questionHit=meaningfulTokens(doc.question).filter(t=>inputTokens.includes(t)).length; const score = overlap*3 + titleHit*2 + questionHit*(doc.refinement?18:2) + identityHit + recency;
    return {doc, score, overlap, identityHit, dualHit};
  }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score).slice(0, CONFIG.maxContextCards);
}
function makeSnippet(doc, input){
  const sentences = splitSentences(doc.text);
  const tokens = meaningfulTokens(input);
  let best = sentences[0] || doc.text.slice(0, CONFIG.maxSnippetChars);
  let bestScore = -1;
  sentences.forEach(s=>{
    const sTokens = new Set(meaningfulTokens(s));
    let score = 0;
    tokens.forEach(t=>{ if (sTokens.has(t)) score++; });
    if (score > bestScore){ bestScore = score; best = s; }
  });
  return best.slice(0, CONFIG.maxSnippetChars);
}

  function database(name,store){
    return new Promise((resolve,reject)=>{
      if(!window.indexedDB)return resolve([]);
      const req=indexedDB.open(name);let absent=false,closed=false;
      const timer=setTimeout(()=>{closed=true;reject(Error(name+' indisponível'))},4000);
      const finish=(fn,v)=>{clearTimeout(timer);closed=true;fn(v)};
      req.onupgradeneeded=()=>{absent=true;req.transaction.abort()};
      req.onerror=()=>finish(absent?resolve:reject,absent?[]:req.error);
      req.onblocked=()=>finish(reject,Error(name+' bloqueado'));
      req.onsuccess=()=>{
        const db=req.result;
        if(closed){db.close();return}
        if(!db.objectStoreNames.contains(store)){db.close();finish(resolve,[]);return}
        try{
          const rows=[],tx=db.transaction(store,'readonly');
          const cur=tx.objectStore(store).openCursor();
          cur.onsuccess=()=>{const item=cur.result;if(item&&rows.length<CONFIG.maxDocuments){rows.push(item.value);item.continue()}};
          tx.oncomplete=()=>{db.close();finish(resolve,rows)};
          tx.onerror=tx.onabort=()=>{db.close();finish(reject,tx.error)};
        }catch(e){db.close();finish(reject,e)}
      };
    });
  }
  async function scan(extra=[],identity='Dual',shared=true){
    if(serial){await serial;return scan(extra,identity,shared)}
    serial=(async()=>{
      const registry=[],seen=new Set(),objects=new WeakSet();let missed=0;
      function add(d,origin){
        if(!d||registry.length>=CONFIG.maxDocuments)return;
        if(typeof d==='string')d={text:d};
        if(typeof d!=='object'||objects.has(d))return;
        objects.add(d);
        if(Array.isArray(d)){for(const item of d)add(item,origin);return}
        const raw=[d.md,d.text,d.content,d.original,d.body,d.markdown,d.html,Array.isArray(d.blocks)?d.blocks.join('\n'):null].find(v=>typeof v==='string'&&v.trim());
        if(raw&&!seen.has(raw)&&!looksSensitive(d.name||d.title||'',raw)&&!/(?:verifica[cç][aã]o|\botp\b).{0,32}\d{4,8}/i.test(raw)){
          seen.add(raw);
          const app=/^\s*<(?:!doctype html|html|head|body|script|style|form|button)\b/i.test(raw)||/\.html?$/i.test(d.name||d.title||'');
          let text=raw;
          if(app){
            const t=document.createElement('template');t.innerHTML=raw;
            t.content.querySelectorAll('style,script,noscript,svg,template,iframe,object,embed,input').forEach(n=>n.remove());
            t.content.querySelectorAll('br,div,p,h1,h2,li').forEach(n=>n.after('\n'));
            text=t.content.textContent.trim();
          }
          text=text.slice(0,CONFIG.maxDocumentChars);
          if(text.trim()){
            const title=String(d.title||d.name||text.split('\n')[0].slice(0,75)||origin).slice(0,200);
            const counts=new Map();
            for(const w of meaningfulTokens(title))counts.set(w,5);
            for(const s of text.split(/[.!?\n]+/))for(const w of meaningfulTokens(s))if(w.length>3)counts.set(w,(counts.get(w)||0)+1);
            const tags=[...counts].sort((a,b)=>b[1]-a[1]).slice(0,7).map(x=>x[0]);
            registry.push({title,text,app,tags,origin,question:String(d.question||""),refinement:!!d.refinement,updatedAt:Number(d.updatedAt||d.savedAt||d.createdAt)||Date.parse(d.updatedAt||d.createdAt)||0});
          }
        }
        for(const key of ['documents','files','items','library','notes','pills','doses','records','entries','sources','docs','data']){
          if(d[key]&&typeof d[key]==='object')add(d[key],origin);
        }
      }
      add(extra,'CTDI · sessão');
      if(shared){
        // Same DOMRII document families, with explicit document-shaped keys.
        try{
          for(const key of Object.keys(localStorage)){
            if(!/^(?:tl_library_v1|sumbus_html_v1|di_doc_pills_v1|dom_r_infodose_v\d+|domrii_weave_d7:.*|(?:nebula|ifsw|tl|di|sumbus|domrii|kobllux|sarau|fofoteca|vault)[_.:-].*(?:library|pill|vault|gallery|galer|notes?|documents?|docs|sarau|fofoteca)|(?:sarau|fofoteca|d7_apps)(?:[_.:-].*)?)$/i.test(key))continue;
            if(/api.?key|token|auth|session|profile|config|password|secret|prefs|status|avatar|progress/i.test(key))continue;
            const raw=get(key);if(!raw)continue;
            let data;try{data=JSON.parse(raw)}catch{if(raw.length>60)data=raw}
            if(data)add(data,key);
          }
        }catch{missed++}
        try{if(parent!==window&&parent.location.origin===location.origin)add(parent.NebulaPills?.docs,'Pílulas · host')}catch{}
        
        for(const [db,store] of [['IFSWDelta7Vault','documents'],['NebulaStorage','files'],['nebula-db','pdfs']]){
          try{
            for(const d of await database(db,store)){
              if(!d||typeof d!=='object')continue;
              try{
                if(d._paras){const paras=typeof d._paras==='string'?JSON.parse(d._paras):d._paras;if(Array.isArray(paras))d.text=paras.map(x=>x.text||'').join('\n')}
                if(d.blob&&!d.text){
                  if(/\.pdf$/i.test(d.name)||d.type==='pdf'||d.blob.type==='application/pdf'){missed++;continue}
                  if(d.blob.size>1048576){missed++;continue}
                  d.text=await d.blob.text();
                }
                add(d,db);
              }catch{missed++}
            }
          }catch{missed++}
        }
      }
      state.registry=registry;state.identity=identity||'Dual';unavailable=missed;
      return registry;
    })().finally(()=>serial=null);
    return serial;
  }
  function related(q){
    return correlate(q).filter(x=>x.overlap>0).map(r=>({...r,snippet:makeSnippet(r.doc,q)}));
  }
  return Object.freeze({scan,related,terms:meaningfulTokens,split:splitSentences,get registry(){return state.registry},get unavailable(){return unavailable}});
})();

/* CTDI Δ7 · One Shot: uma resposta, até três trechos, referências recolhidas.
   Sem novo parser remoto, sem storage/captura de eventos global. */
const CTDINarrativa=(()=>{
  const labels=['Intro','Middle','End'];
  const canonical=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
  function units(text){
    const lines=String(text||'').replace(/\r\n?/g,'\n').split('\n'),out=[];
    let buffer=[],fence=null,table=false;
    function flush(){if(!buffer.length)return;const t=buffer.join('\n').trim();buffer=[];if(t)out.push(t)}
    for(const line of lines){
      const f=line.match(/^\s*(`{3,}|~{3,})/);
      if(fence){buffer.push(line);if(f&&f[1][0]===fence[0]&&f[1].length>=fence.length){fence=null;flush()}continue}
      if(f){flush();fence=f[1];buffer.push(line);continue}
      const row=/^\s*\|.*\|\s*$/.test(line);
      if(row){if(!table)flush();table=true;buffer.push(line);continue}
      if(table){flush();table=false}
      if(!line.trim()){flush();continue}
      if(/^\s*(?:#{1,6}\s|>|[-*+]\s|\d+\.\s)/.test(line)){flush();out.push(line);continue}
      buffer.push(line);
    }
    flush();
    const result=[];
    for(const t of out){
      if(/^\s*(?:`{3,}|~{3,}|\||#{1,6}\s|>|[-*+]\s|\d+\.\s)/.test(t)){result.push(t);continue}
      for(const sentence of t.split(/(?<=[.!?])\s+/u).map(s=>s.trim()).filter(Boolean)){
        const words=sentence.split(/\s+/u);
        if(words.length<=42){result.push(sentence);continue}
        // A long prose sentence may be divided at words; full source stays in References.
        let start=0;
        while(start<words.length){
          let end=Math.min(start+42,words.length);
          if(end<words.length){for(let i=end;i>=start+23;i--){if(/[,;:]$/.test(words[i-1])){end=i;break}}}
          result.push(words.slice(start,end).join(' '));start=end;
        }
      }
    }
    return result;
  }
  function duplicate(a,b){
    const x=canonical(a),y=canonical(b);return x===y||(Math.min(x.length,y.length)>=60&&(x.includes(y)||y.includes(x)));
  }
  function weave(blocks){
    const seen=[],pieces=[];
    for(const b of blocks){
      for(const t of units(b.text)){
        if(seen.some(v=>duplicate(v,t)))continue;
        seen.push(t);pieces.push({...b,text:t});
      }
    }
    if(!pieces.length)return [];
    // One per source first, then use distinct next fragments; no filler or invented text.
    const picks=[],origins=new Set();
    for(const p of pieces){const key=p.source||'';if(origins.has(key))continue;origins.add(key);picks.push(p);if(picks.length===3)break}
    for(const p of pieces){if(picks.length===3)break;if(!picks.includes(p))picks.push(p)}
    picks.sort((a,b)=>pieces.indexOf(a)-pieces.indexOf(b));
    return picks.map((b,i)=>({...b,stage:picks.length===2?(i?'End':'Intro'):labels[i]}));
  }
  return Object.freeze({units,duplicate,weave});
})();

function originalLocal(q,expand,original){const search=expand?original+' '+q:q;const hits=DomriiMemory.related(search).sort((a,b)=>{const exact=x=>x.doc.refinement&&norm(x.doc.question)===norm(original)?1:0;return exact(b)-exact(a)||b.score-a.score});const exact=hits.find(h=>h.doc.refinement&&norm(h.doc.question)===norm(original)&&norm(h.doc.text)!==norm(q));if(exact)return [{source:exact.doc.title,text:exact.doc.text}];const out=[],seen=new Set();for(const h of hits){const d=h.doc;const matches=DomriiMemory.terms(search);const pieces=DomriiMemory.split(d.text);const candidates=d.refinement?[d.text]:[h.snippet,...pieces,d.text];for(const t of candidates){if(!t||norm(t)===norm(q)||seen.has(norm(t)))continue;const hasMatch=DomriiMemory.terms(t).some(w=>matches.includes(w));if(!hasMatch&&!d.refinement)continue;seen.add(norm(t));out.push({source:d.title,text:t.slice(0,3500)});break}if(out.length>=3)break}return out}
function local(q,expand,original,excluded=[]){
 if(!expand){
   const raw=originalLocal(q,false,original);
   const blocks=CTDINarrativa.weave(raw);
   const references=raw.map(b=>{
     const match=DomriiMemory.registry.find(d=>d.title===b.source&&d.text.includes(b.text))||DomriiMemory.registry.find(d=>d.title===b.source);
     return {source:b.source,text:match?.text||b.text};
   });
   return {blocks:blocks.length?blocks:raw,references};
 }
 const search=expand?original+' '+q:q;
 const hits=DomriiMemory.related(search).sort((a,b)=>{
   const exact=x=>x.doc.refinement&&norm(x.doc.question)===norm(original)?1:0;
   return exact(b)-exact(a)||b.score-a.score
 });
 const seen=[...excluded],out=[],references=[];
 const terms=DomriiMemory.terms(search);
 for(const h of hits){
   const d=h.doc;
   const units=CTDINarrativa.units(d.text);
   // Preserve code/table blocks as units; rank the original text, not the truncated snippet.
   const candidates=units.map((t,i)=>({t,i,score:DomriiMemory.terms(t).filter(w=>terms.includes(w)).length}))
    .filter(x=>x.score||d.refinement).sort((a,b)=>b.score-a.score||a.i-b.i);
   const fresh=candidates.filter(x=>!CTDINarrativa.duplicate(x.t,q)&&!seen.some(t=>CTDINarrativa.duplicate(t,x.t)));
   if(!fresh.length)continue;
   // Select up to three distinct meaningful passages from a source, avoiding duplicated fragments.
   const chosen=[];
   for(const c of fresh){if(chosen.length===3)break;if(seen.some(t=>CTDINarrativa.duplicate(t,c.t)))continue;seen.push(c.t);chosen.push(c)}
   chosen.sort((a,b)=>a.i-b.i);
   const source=d.title;
   out.push(...chosen.map(c=>({source,text:c.t})));
   references.push({source,text:d.text});
   if(references.length===3)break;
 }
 return {blocks:CTDINarrativa.weave(out),references};
}
let tail=Promise.resolve();
const endpoint='ctdi://local/v1/chat/completions';
const response=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json;charset=utf-8'}});
async function request(input,init={}){
 if(String(typeof input==='string'?input:input?.url)!==endpoint)return response({error:{message:'Rota desconhecida'}},404);
 if(String(init.method||input?.method||'GET').toUpperCase()!=='POST')return response({error:{message:'Use POST'}},405);
 let body;try{body=typeof init.body==='string'?JSON.parse(init.body):init.body||JSON.parse(await input.text())}catch{return response({error:{message:'JSON inválido'}},400)}
 const text=body?.messages?.filter(m=>m.role==='user').at(-1)?.content;
 if(typeof text!=='string'||!text.trim())return response({error:{message:'Mensagem ausente'}},400);
 const context=body.local_context||{};
 const run=tail.then(async()=>{
   if(init.signal?.aborted)throw new DOMException('Abortado','AbortError');
   const shared=context.shared===true;
   let docs=Array.isArray(context.documents)?context.documents.slice(0,100):[];
   if(shared){try{const own=JSON.parse(get('ctdi.cr.di.ct.local.d7')||'{}');if(Array.isArray(own.docs))docs=[...docs,...own.docs]}catch{}}
   await DomriiMemory.scan(docs,get('di_userName')||'Dual',shared);
   if(init.signal?.aborted)throw new DOMException('Abortado','AbortError');
   const {blocks,references}=local(text,context.expanding===true,typeof context.intent==='string'?context.intent:text,Array.isArray(context.excluded)?context.excluded.slice(0,100):[]);
   const answer=blocks.map(b=>b.text).join('\n\n')||'Não encontrei um novo trecho correlacionado.';
   return response({object:'chat.completion',model:'ctdi-local-d7',choices:[{index:0,message:{role:'assistant',content:answer},finish_reason:'stop'}],ctdi:{documents:DomriiMemory.registry.length,blocks,references}})
 });
 tail=run.catch(()=>{});return run;
}
window.CTDILocal=Object.freeze({version:'D7',endpoint,fetch:request});
})();
