const $=s=>document.getElementById(s);
const ARQS=new Set(['ATLAS','NOVA','VITALIS','PULSE','ARTEMIS','SERENA','KAOS','GENUS','LUMINE','SOLUS','RHEA','AION','KODUX','BLLUE','JESUS','KOBLLUX']);
const ROTA='KBLX-PORTAL-008-VOZ', origem=new URL('./index.html',import.meta.url);
const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
let client, frame, uid=null, seq=0, loginSeq=0, atual=null, pronto=false, ocupado=false, aviso='';
const AUTH='KBLX-PORTAL-008-AUTH';
function publicarEstado(){
 frame?.contentWindow?.postMessage({rota:AUTH,acao:'estado',pronto,logado:Boolean(uid),ocupado,aviso},'*');
}
function montar(){
 frame=document.createElement('iframe');
 frame.title='Kard do Orbe KOBLLUX';
 frame.setAttribute('sandbox','allow-scripts');frame.setAttribute('allow','autoplay');
 frame.referrerPolicy='no-referrer';
 frame.src=new URL('./kard-planejamento.008-r2.html',import.meta.url).href;
 frame.addEventListener('load',publicarEstado);
 $('orbe').replaceChildren(frame);
}
function acesso(id){
 if(uid!==id||!frame){seq++;montar();}
 uid=id;
 $('acesso').textContent=id?'Sessão validada. Escolha um arquétipo e toque em Ouvir.':'Explore o Orbe. Entre com Google para ouvir as vozes privadas.';
 $('ion').hidden=!id;publicarEstado();
 $('ion').open=false;atual=null;$('recibo').hidden=true;$('verificar').hidden=true;
 for(const s of ['fingerprint','anterior'])$(s).textContent='';
 $('selo').textContent='O recibo aparece quando você pede uma voz.';
}
async function conferirConta(){
 const tentativa=++loginSeq;
 let user;
 try{ user=(await client.auth.getUser()).data?.user; }catch{}
 if(tentativa!==loginSeq)return;
 acesso(user?.id&&user.is_anonymous===false?user.id:null);
}
addEventListener('message',async e=>{
 const d=e.data;
 if(e.origin!=='null'||e.source!==frame?.contentWindow)return;
 if(d?.rota===AUTH){
  if(d.acao==='estado')publicarEstado();
  else if(d.acao==='google'&&pronto&&!uid&&!ocupado)entrar();
  else if(d.acao==='sair'&&pronto&&uid&&!ocupado)sair();
  return;
 }
 if(d?.rota!==ROTA||!ARQS.has(d.nome)||!Number.isSafeInteger(d.req))return;
 const destino=e.source, ordem=++seq;
 let bytes=null, r=null, evento=null;
 try{
   if(!uid||!client)throw Error('login');
   const arquivo=await client.storage.from('planejamento-cosmico-008').download(d.nome.toLowerCase()+'.mp3');
   if(ordem!==seq)return;
   if(arquivo.error||!arquivo.data?.size||arquivo.data.size>=2_000_000)throw Error('arquivo');
   const candidato=await arquivo.data.arrayBuffer(), binario=await hash(candidato);
   if(ordem!==seq)return;
   evento=crypto.randomUUID();
   const res=await client.rpc('kblx_ion008_registrar',{p_arquetipo:d.nome,p_evento:evento,p_binario_sha256:binario});
   if(res.error||!/^[a-f0-9]{64}$/.test(res.data?.fingerprint||''))throw Error('recibo');
   r=res.data;bytes=candidato;
 }catch{}
 if(ordem!==seq||destino!==frame?.contentWindow)return;
 destino.postMessage({rota:ROTA,req:d.req,bytes},'*',bytes?[bytes]:[]);
 if(!uid)return;
 if(r){
   atual={evento,r};$('recibo').hidden=false;$('verificar').hidden=false;
   $('fingerprint').textContent=r.fingerprint;$('anterior').textContent=r.anterior??'Origem';
   $('selo').textContent=d.nome+' · pulso '+r.ordem+' selado pelo servidor.';
 }else{
   atual=null;$('recibo').hidden=true;$('verificar').hidden=true;
   $('selo').textContent='Voz indisponível: não foi possível validar arquivo e recibo.';
 }
});
$('verificar').onclick=async()=>{
 const pedido=atual;if(!uid||!pedido)return;
 $('verificar').disabled=true;
 try{
  const {data,error}=await client.rpc('kblx_ion008_verificar',{p_evento:pedido.evento});
  if(atual===pedido)$('selo').textContent=!error&&data?.valido&&data?.fingerprint===pedido.r.fingerprint?'Recibo válido no servidor.':'Não foi possível confirmar o recibo.';
 }catch{if(atual===pedido)$('selo').textContent='Não foi possível confirmar o recibo.';}
 finally{$('verificar').disabled=false;}
};
async function entrar(){
 ocupado=true;aviso='Abrindo o Google…';publicarEstado();
 try{
  const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:origem.href}});
  if(error)throw error;
 }catch{ocupado=false;aviso='Google indisponível. Tente novamente.';publicarEstado();}
}
async function sair(){
 ocupado=true;aviso='';publicarEstado();
 try{
  const {error}=await client.auth.signOut({scope:'local'});
  if(error)throw error;
  loginSeq++;acesso(null);
 }catch{aviso='Não foi possível encerrar a sessão.';}
 finally{ocupado=false;publicarEstado();}
}
async function init(){
 montar();
 if(!isSecureContext||!window.VDRP_CONFIG||!window.supabase){$('acesso').textContent='Não foi possível conectar o login.';return;}
 const config=window.VDRP_CONFIG;
 const storage={
   getItem:k=>(k.endsWith('-code-verifier')?localStorage:sessionStorage).getItem(k),
   setItem:(k,v)=>(k.endsWith('-code-verifier')?localStorage:sessionStorage).setItem(k,v),
   removeItem:k=>(k.endsWith('-code-verifier')?localStorage:sessionStorage).removeItem(k)
 };
 client=window.supabase.createClient(config.projectUrl,config.publishableKey,{auth:{flowType:'pkce',storage,storageKey:'kblx-vdrp-008',autoRefreshToken:true,persistSession:true,detectSessionInUrl:true}});
 client.auth.onAuthStateChange(event=>{
   if(event==='SIGNED_OUT'){loginSeq++;acesso(null);}
   else if(event==='SIGNED_IN')setTimeout(()=>{if(!uid)conferirConta();},0);
 });
 await conferirConta();pronto=true;publicarEstado();
}
init().catch(()=>{$('acesso').textContent='Não foi possível iniciar o login.';});
