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
 frame.src=new URL('./kard-planejamento.008-triade-r5.html',import.meta.url).href;
 frame.addEventListener('load',()=>{publicarEstado();responderSemente('ler');});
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
 if(d?.rota===ROTA_SEMENTE){
  if(['ler','gravar','apagar'].includes(d.acao))responderSemente(d.acao,d.nome);
  return;
 }
 if(d?.rota===AUTH){
  if(d.acao==='estado')publicarEstado();
  else if(d.acao==='google'&&pronto&&!uid&&!ocupado)entrar();
  else if(['entrar','criar','recuperar'].includes(d.acao)&&pronto&&!uid&&!ocupado&&!emRecuperacao)abrirConta(d.acao);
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
 client.auth.onAuthStateChange((event,session)=>{
   if(event==='PASSWORD_RECOVERY'&&session?.user?.id){emRecuperacao=true;sessionStorage.setItem(marcaRecuperacao,session.user.id);setTimeout(()=>abrirConta('redefinir'),0);return;}
   if(emRecuperacao)return;
   if(event==='SIGNED_OUT'){loginSeq++;acesso(null);}
   else if(event==='SIGNED_IN'&&pronto&&!retornoRecuperacao)setTimeout(()=>{if(!uid)conferirConta();},0);
 });
 const inicial=(await client.auth.getSession()).data?.session;
 const marca=sessionStorage.getItem(marcaRecuperacao);
 if(!emRecuperacao&&marca){if(marca===inicial?.user?.id){emRecuperacao=true;abrirConta('redefinir');}else sessionStorage.removeItem(marcaRecuperacao);}
 if(retornoRecuperacao&&!emRecuperacao){abrirConta('invalido');return;}
 if(!emRecuperacao)await conferirConta();pronto=true;publicarEstado();
}
const ROTA_SEMENTE='KBLX-PORTAL-008-SEMENTE';
const CHAVE_SEMENTE='kblx.portal008.orbe.alias.v1';
const nomeSeguro=s=>{
  if(typeof s!=='string')return '';
  const n=s.trim().normalize('NFC');
  return n&&n!=='Convidado'&&/^[\p{L}\p{M}\p{N} ._'’-]{1,48}$/u.test(n)?n:'';
};
function responderSemente(operacao,valor){
 let estado='ok',nome='';
 try{
   if(operacao==='gravar'){const n=nomeSeguro(valor);if(!n)estado='invalido';else localStorage.setItem(CHAVE_SEMENTE,n);}
   if(operacao==='apagar')localStorage.removeItem(CHAVE_SEMENTE);
   nome=nomeSeguro(localStorage.getItem(CHAVE_SEMENTE));
 }catch{estado='indisponivel';}
 frame?.contentWindow?.postMessage({rota:ROTA_SEMENTE,acao:operacao,estado,nome},'*');
}

const retornoRecuperacao=new URL(location.href).searchParams.get('conta')==='redefinir';
const marcaRecuperacao='kblx-vdrp-008-conta-recuperacao';
let emRecuperacao=false, modoConta=null, enviado=false;
const dialogConta=$('kblxConta'), emailConta=$('kblxContaEmail'), senhaConta=$('kblxContaSenha');
const enviarConta=$('kblxContaEnviar'), statusConta=$('kblxContaStatus');
const textos={
 entrar:['Entrar por e-mail','Entrar'],criar:['Criar conta por e-mail','Criar conta'],
 recuperar:['Recuperar senha','Enviar link'],redefinir:['Escolher nova senha','Salvar nova senha'],
 invalido:['Link indisponível','']
};
function abrirConta(modo){
 modoConta=modo;enviado=false;
 const semEmail=['redefinir','invalido'].includes(modo), semSenha=['recuperar','invalido'].includes(modo);
 const [title,btn]=textos[modo];
 $('kblxContaTitulo').textContent=title;enviarConta.textContent=btn;
 for(const id of ['kblxContaEmailRotulo','kblxContaEmail'])$(id).hidden=semEmail;
 for(const id of ['kblxContaSenhaRotulo','kblxContaSenha'])$(id).hidden=semSenha;
 emailConta.value=senhaConta.value='';emailConta.required=!semEmail;senhaConta.required=!semSenha;
 senhaConta.autocomplete=modo==='entrar'?'current-password':'new-password';
 senhaConta.minLength=modo==='entrar'?1:8;
 statusConta.textContent=modo==='invalido'?'Abra o link no navegador onde você pediu a recuperação ou peça um novo link.':'';
 enviarConta.hidden=modo==='invalido';enviarConta.disabled=false;
 if(!dialogConta.open)dialogConta.showModal();
 if(modo!=='invalido')(semEmail?senhaConta:emailConta).focus();
}
async function fecharConta(){
 if(ocupado)return;
 if(emRecuperacao){
   ocupado=true;
   try{
     const {error}=await client.auth.signOut({scope:'local'});
     if(error)throw error;
     sessionStorage.removeItem(marcaRecuperacao);emRecuperacao=false;
   }catch{statusConta.textContent='Não foi possível sair da recuperação. Tente novamente.';return;}
   finally{ocupado=false;}
 }
 if(retornoRecuperacao||!pronto)location.replace(origem.href);
 else if(modoConta==='redefinir')location.replace(origem.href);
 else dialogConta.close();
}
$('kblxContaFechar').onclick=fecharConta;
dialogConta.addEventListener('cancel',e=>{e.preventDefault();fecharConta();});
dialogConta.addEventListener('close',()=>{emailConta.value=senhaConta.value='';});
$('kblxContaForm').addEventListener('submit',async e=>{
 e.preventDefault();
 if(!client||ocupado||enviado||!modoConta||modoConta==='invalido')return;
 if(modoConta==='redefinir'&&!emRecuperacao)return;
 if(modoConta!=='redefinir'&&(!pronto||uid||emRecuperacao))return;
 ocupado=true;enviarConta.disabled=true;statusConta.textContent='Aguarde…';
 const modo=modoConta,email=emailConta.value.trim(),password=senhaConta.value;
 senhaConta.value='';publicarEstado();
 try{
   if(modo==='entrar'){
     const {error}=await client.auth.signInWithPassword({email,password});if(error)throw error;
     await conferirConta();
     if(!uid)throw Error('Sessão não validada');
     dialogConta.close();
   }else if(modo==='criar'){
     const {error,data}=await client.auth.signUp({email,password,options:{emailRedirectTo:origem.href}});
     if(error)throw error;
     enviado=true;
     if(data?.session){await conferirConta();if(uid){dialogConta.close();return;}}
     statusConta.textContent='Confira o e-mail para confirmar a conta, se necessário.';
   }else if(modo==='recuperar'){
     const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:origem.href});
     if(error)throw error;
     enviado=true;statusConta.textContent='Se a conta puder ser recuperada, você receberá um link por e-mail.';
   }else if(modo==='redefinir'){
     const {error:validacao,data}=await client.auth.getUser();if(validacao||!data?.user?.id)throw Error('Sessão inválida');
     const {error}=await client.auth.updateUser({password});if(error)throw error;
     enviado=true;statusConta.textContent='Senha atualizada. Volte para entrar com a nova senha.';
   }
 }catch{
   statusConta.textContent=modo==='entrar'?'Não foi possível entrar. Confira os dados e a confirmação por e-mail.':
      modo==='criar'?'Não foi possível concluir o cadastro agora. Tente novamente mais tarde.':
      modo==='recuperar'?'Não foi possível solicitar o link agora. Tente novamente mais tarde.':'Não foi possível trocar a senha. Verifique o link e os requisitos da senha.';
 }finally{
   ocupado=false;enviarConta.disabled=enviado;publicarEstado();
 }
});

init().catch(()=>{$('acesso').textContent='Não foi possível iniciar o login.';});
