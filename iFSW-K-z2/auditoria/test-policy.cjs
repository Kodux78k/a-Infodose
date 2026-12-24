/* Teste de política com DOM mínimo simulado: não substitui navegador real.
   Uso: node test-policy.cjs */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'..'), prefix='data:text/html;charset=utf-8,';
for(const file of ['iFSw72-KardB-Livro-Vivo-Linha-Unica.html','iFSw72-KardB-Soneto-Soft-Keys.html','monolito/iFSw72-KardB-Livro-Vivo-KOBLLUX-Session-Glass-D7.html','index-trusted.html','index.html']){
 const html=fs.readFileSync(path.join(dir,file),'utf8');
 const script=(id)=>{if(file.startsWith('index'))return fs.readFileSync(path.join(dir,'kard-b/js',id==='17-frame-bridge.js'?'52-17-frame-bridge.js':'42-04-tabs.js'),'utf8');const found=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)].find(m=>m[1].includes('data-engine="'+id+'"'));assert.ok(found,id);return found[2]};
 const attrs=new Map();
 const frame={dataset:{},getAttribute:k=>attrs.get(k)||null,setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k),addEventListener(){},contentWindow:{postMessage(){}}};
 Object.defineProperty(frame,'src',{get:()=>attrs.get('src'),set:v=>attrs.set('src',v)});
 Object.defineProperty(frame,'srcdoc',{get:()=>attrs.get('srcdoc'),set:v=>attrs.set('srcdoc',v)});
 let confirmed=true, prompts=0, count=0, revoked=[];
 const makeElement=()=>({dataset:{},textContent:'',setAttribute(){},append(){},prepend(){},remove(){}});
 class Parser{parseFromString(source){
  const beauty=/<html\b[^>]*\bdata-ifsw-beauty(?:[\s=>])/i.test(source);
  return {documentElement:{hasAttribute:k=>k==='data-ifsw-beauty'&&beauty,dataset:{},outerHTML:source},head:makeElement(),createElement:makeElement,querySelector:()=>null,querySelectorAll:()=>[]};
 }}
 const C={}; const ctx={console:{warn(){}},IFSWCore:C,Delta41Document:{layoutCSS:''},document:{baseURI:'https://local.test/',documentElement:{dataset:{ifswTrustMode:file==='index.html'?'safe':'explicit'}}},DOMParser:Parser,crypto:require('node:crypto').webcrypto,URL:class extends URL{static createObjectURL(){return 'blob:mock/'+(++count)} static revokeObjectURL(u){revoked.push(u)}},Blob,
  MutationObserver:class{observe(){}},addEventListener(){},queueMicrotask,confirm:()=>{prompts++;return confirmed;},blockTools:function(){},location:{origin:'https://local.test',href:'https://local.test/index.html',protocol:'https:'}};
 ctx.window=ctx;vm.createContext(ctx);vm.runInContext(script('17-frame-bridge.js'),ctx);
 vm.runInContext(script('04-tabs.js'),ctx);
 const B=C.frameBridge, entry=(source,format='html')=>({url:prefix+encodeURIComponent(source),format});
 const app=entry('<html><body>APP</body></html>');
 const md=entry('<html data-ifsw-beauty="7.6"><body>MD</body></html>','md');
 const mount=(tab,mode,sandbox)=>{C.mountTab(frame,tab);assert.equal(frame.dataset.ifswTrust,mode);assert.equal(attrs.has('sandbox'),sandbox);assert.equal(attrs.has('srcdoc'),false);};
 mount(app,'isolated',true);assert.equal(prompts,0);
 if(file==='index.html'){assert.equal(B.enabled(),false);assert.equal(B.authorize(app),false);assert.equal(prompts,0);console.log(file+': PASS — modo público sem autorização RAW');continue;}
 confirmed=false;assert.equal(B.authorize(app),false);mount(app,'isolated',true);
 confirmed=true;assert.equal(B.authorize(app),true);mount(app,'trusted',false);
 mount(md,'beauty',true);assert.equal(B.authorize({...md,format:'html'}),false);
 mount(app,'trusted',false);assert.equal(B.trusted({...app}),true);
 mount(entry('<html><body>APP MODIFICADO</body></html>'),'isolated',true);
 mount({...app,format:'md'},'isolated',true);
 mount({...app,format:undefined},'isolated',true);
 B.revoke(app);mount(app,'isolated',true);
 mount({url:'blob:foreign'},'isolated',true);
 mount({url:'https://example.com'},'navigation',false);
 C.mountTab(frame,{url:prefix+'%ZZ',format:'html'});assert.equal(frame.dataset.ifswTrust,'error');assert.equal(attrs.get('sandbox'),'');assert.ok(frame.srcdoc.includes('Falha'));
 C.mountTab(frame,{url:'javascript:alert(1)'});assert.equal(frame.dataset.ifswTrust,'error');assert.equal(attrs.get('sandbox'),'');
 assert.ok(revoked.length>0);assert.equal(prompts,2);
 // Instância nova: backup/restauração não importa a autorização anterior.
 ctx.IFSWCore.frameBridge.authorize(app);vm.runInContext(script('17-frame-bridge.js'),ctx);
 mount(app,'isolated',true);
 console.log(file+': PASS — 15 cenários de política e limpeza de Blob (DOM simulado)');
}
