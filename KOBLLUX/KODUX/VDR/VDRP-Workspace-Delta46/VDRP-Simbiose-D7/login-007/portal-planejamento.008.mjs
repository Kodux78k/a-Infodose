import { ligarPlanejamento } from "./kblx-planejamento.008.mjs";
import { ligarCodeblocks } from "./kblx-codeblocks.012.mjs";
import { ligarEstante } from "./kblx-estante-identidade.008.mjs";
import { criarMotorOrbe } from "./orbe.mjs";
const $=id=>document.getElementById(id);
const mail=$("kb-fin"), pwd=$("kblx-vdr-senha"), nick=$("kblx-vdr-nome"), submit=$("kblx-submit"), orb=$("kblx-orbe");

const dual=$("kblx-dual"),summary=$("kblx-dual-cab");
const paramsEntrada=new URL(location.href).searchParams;
if(["code","error","error_code"].some(k=>paramsEntrada.has(k))||location.hash)dual.open=true;
function relógioDual(){
 const atual=new Date();
 $("kblx-dual-hora").textContent=new Intl.DateTimeFormat("pt-BR",{hour:"2-digit",minute:"2-digit",hour12:false}).format(atual);
 $("kblx-dual-rede").textContent=navigator.onLine?"ONLINE":"OFFLINE";
}
relógioDual();setInterval(relógioDual,10000);
window.addEventListener("online",relógioDual);window.addEventListener("offline",relógioDual);
dual.addEventListener("toggle",()=>{summary.setAttribute("aria-label",(dual.open?"Fechar":"Abrir")+" o acesso do Vão de Ripa");});
const form=$("kblx-form"), login=$("kblx-google"), cadastro=$("kblx-cadastrar"), reset=$("kblx-recuperar");
const route = new URL("./index.html",import.meta.url); // Endpoint OAuth preservado em login-007.
const callback = () => route.href;
const recoveryURL = () => {const u=new URL(route);u.searchParams.set("modo","redefinir");return u.href;};
const say=m=>{$("kblx-status").textContent=m;};
let client, settings=null, mode="login", busy=false, user=null, seq=0, timer, recovery=false;
const APP_ID="008";
const scopedSeed = {
 getItem:k=>window.localStorage.getItem("kblx.portal008."+k),
 setItem:(k,v)=>window.localStorage.setItem("kblx.portal008."+k,v)
};
const localSeed=scopedSeed;
const orbSign=crypto?.subtle?criarMotorOrbe(crypto,localSeed):null;
function updateOrb(){
  clearTimeout(timer); const tag=++seq;
  timer=setTimeout(async()=>{
    if(!orbSign)return;
    try{
     const shape=await orbSign(user?.email??(mail.validity.valid?mail.value:""),user?.user_metadata?.display_name??(mode==="signup"?nick.value:""));
     if(tag!==seq)return;
     for(const [k,v] of Object.entries({"--kblx-orbe-giro":shape.giro+"deg","--kblx-orbe-arco":shape.arco,"--kblx-orbe-centro":shape.centro}))orb.style.setProperty(k,String(v));
     if(!orb.classList.contains("kblx-reduced-motion")) {const rings=orb.querySelector("svg");rings.getAnimations().forEach(a=>a.cancel());rings.animate([{opacity:.75},{opacity:1},{opacity:.75}],{duration:shape.periodo,iterations:1});}
    }catch{/* Identidade visual opcional: nunca afeta a conta. */}
  },130);
}
if(matchMedia("(prefers-reduced-motion: reduce)").matches)orb.classList.add("kblx-reduced-motion");
mail.addEventListener("input",updateOrb);nick.addEventListener("input",updateOrb);
function drawMode(next){
 mode=next;pwd.value="";
 const entering=next==="login",signing=next==="signup",changing=next==="update",emailOnly=next==="recover";
 $("kblx-titulo").textContent={login:"Entre no seu espaço",signup:"Crie sua conta grátis",recover:"Recupere o acesso",update:"Defina sua nova senha"}[next]; 
 $("kblx-rotulo-nome").hidden=!signing;
 $("kblx-rotulo-email").hidden=changing;mail.disabled=changing;
 $("kblx-rotulo-senha").hidden=emailOnly;pwd.disabled=emailOnly;
 pwd.autocomplete=entering?"current-password":"new-password";
 pwd.minLength=(signing||changing)?8:0;
 $("kblx-ou").hidden=!entering;$("kblx-google-wrap").hidden=!entering;
 cadastro.hidden=!entering;reset.hidden=!entering;
 $("kblx-voltar").hidden=entering||changing;
 submit.textContent={login:"Entrar",signup:"Criar conta",recover:"Enviar link de recuperação",update:"Salvar nova senha"}[next];
 reconcile();updateOrb();
}
function reconcile(){
 submit.disabled=busy||!client||((mode==="signup")&&settings?.disable_signup!==false);
 login.disabled=busy||settings?.external?.google!==true;
 cadastro.disabled=busy||settings?.disable_signup!==false;
 reset.disabled=busy||!client;
}
const estante=ligarEstante();
const cardBiblioteca=$("kblx-biblioteca-card"), cardTab=$("kblx-tab-card");
const cardCode=$("kblx-codeblocks-card");
const codeblocks=ligarCodeblocks(cardCode,()=>client);
const planejamento=ligarPlanejamento($("kblx-planejamento-card"),$("kblx-planejamento-montagem"),()=>client);
const cardsCentral=[dual,cardBiblioteca,cardTab,cardCode];
function abrirCentral(card){
 for(const outro of cardsCentral)if(outro!==card)outro.open=false;
 card.open=true;
}
for(const card of cardsCentral)card.addEventListener("toggle",()=>{
 if(card.open)for(const outro of cardsCentral)if(outro!==card)outro.open=false;
});
const pista=$("kblx-pista");
const atalhos=[...pista.querySelectorAll("[data-kblx-painel]")];
const paineisDaPista=[cardBiblioteca,cardTab,cardCode];
function sincronizarPista(){
 atalhos.forEach((botao,i)=>botao.setAttribute("aria-pressed",String(paineisDaPista[i].open)));
}
for(const card of paineisDaPista)card.addEventListener("toggle",sincronizarPista);
atalhos.forEach((botao,i)=>botao.addEventListener("click",()=>abrirCentral(paineisDaPista[i])));
function trocarPorDirecao(avancar){
 if(!user||recovery||$("apps").hidden)return;
 const i=paineisDaPista.findIndex(p=>p.open);
 const alvo=paineisDaPista[i<0?0:Math.min(2,Math.max(0,i+(avancar?1:-1)))];
 if(!alvo.open)abrirCentral(alvo);
}
let toque=null;
pista.addEventListener("pointerdown",e=>{
 if(e.pointerType==='mouse'||!e.isPrimary||e.target.closest('button,a,input'))return;
 toque={id:e.pointerId,x:e.clientX,y:e.clientY};
 pista.setPointerCapture(e.pointerId);
});
pista.addEventListener("pointercancel",()=>{toque=null;});
pista.addEventListener("pointerup",e=>{
 if(toque?.id!==e.pointerId)return;
 const dx=e.clientX-toque.x,dy=e.clientY-toque.y;toque=null;
 if(Math.abs(dx)>=40&&Math.abs(dx)>Math.abs(dy)*1.4)trocarPorDirecao(dx<0);
});
pista.addEventListener("keydown",e=>{
 if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;
 e.preventDefault();trocarPorDirecao(e.key==="ArrowRight");atalhos[paineisDaPista.findIndex(p=>p.open)]?.focus();
});
function showAccount(next){
 const tinhaSessao=Boolean(user)&&!recovery;
 user=next??null;
 $("kblx-dual-nome").textContent=user?.user_metadata?.display_name|| (user?"Sua conta":"Visitante");
 $("apps").hidden=!user||recovery;
 document.body.toggleAttribute("data-kblx-biblioteca",Boolean(user)&&!recovery);
 estante.sessao(Boolean(user)&&!recovery);
 codeblocks.sessao(user&&!recovery?user.id:null);
 planejamento.sessao(user&&!recovery&&!user.is_anonymous?user.id:null);
 if(user&&!recovery&&!tinhaSessao){abrirCentral(cardBiblioteca);
   requestAnimationFrame(()=>{if(user&&!recovery&&cardBiblioteca.open)$("kblx-edicoes").focus({preventScroll:true});});
 }else if(!user||recovery){cardBiblioteca.open=false;cardTab.open=false;cardCode.open=false;if(recovery||tinhaSessao)abrirCentral(dual);}

 form.hidden=Boolean(user)&&!recovery;
 $("kblx-conta").hidden=!user||recovery;
 $("kblx-free").hidden=!user||recovery;
 $("kblx-conta-nome").textContent=user?(user.user_metadata?.display_name||"Sua conta"):"";
 $("kblx-biblioteca-status").textContent=!user||recovery?"Entre para abrir sua biblioteca.":"Sessão ativa.";
 for(const id of ["kblx-pro-estado","kblx-plus-estado"])$(id).textContent=user&&!recovery?"COMPRA INDISPONÍVEL":"SEM LIBERAÇÃO";
 if(user&&!recovery){pwd.value="";mail.value="";nick.value="";$("kblx-titulo").textContent="Sua conta";}
 updateOrb();
}
cadastro.onclick=()=>{if(cadastro.disabled)return;say("");drawMode("signup");mail.focus();};
reset.onclick=()=>{say("");drawMode("recover");mail.focus();};
$("kblx-voltar").onclick=()=>{say("");drawMode("login");mail.focus();};
async function requireUser(){
 const verified=await client.auth.getUser();
 if(verified.error||!verified.data.user){showAccount(null);throw Error("Não foi possível validar a sessão.");}
 showAccount(verified.data.user);
 return verified.data.user;
}
form.addEventListener("submit",async e=>{
 e.preventDefault();if(!client||busy||submit.disabled||!form.reportValidity())return;
 busy=true;reconcile();
 try{
  const email=mail.value.trim();const password=pwd.value;
  if(mode==="signup"){
   const {error}=await client.auth.signUp({email,password,options:{emailRedirectTo:callback(),data:{display_name:nick.value.trim()}}});
   if(error)throw error;pwd.value="";say("Se o endereço puder receber um cadastro, confira o e-mail para confirmar sua conta.");
  }else if(mode==="recover"){
   const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:recoveryURL()});
   if(error)throw error;say("Se houver uma conta com este e-mail, você receberá as instruções de recuperação.");
  }else if(mode==="update"){
   if(!recovery)throw Error("Abra o link de recuperação primeiro.");
   const {error}=await client.auth.updateUser({password});
   if(error)throw error;
   await client.auth.signOut({scope:"local"});recovery=false;showAccount(null);drawMode("login");
   say("Senha atualizada. Entre novamente com a nova senha.");
  }else{
   const {error}=await client.auth.signInWithPassword({email,password});if(error)throw error;
   await requireUser();
   say("Login validado.");
  }
 }catch(e){
  if(mode==="login"){pwd.value="";say("Não foi possível entrar. Confira o e-mail e a senha, ou solicite a recuperação.");}
  else say("Não foi possível concluir. Confira os dados e tente novamente.");
 }finally{busy=false;reconcile();}
});
login.onclick=async()=>{
 if(!client||busy||login.disabled)return;
 busy=true;reconcile();
 try{const {error}=await client.auth.signInWithOAuth({provider:"google",options:{redirectTo:callback()}});if(error)throw error;}
 catch{say("Não foi possível iniciar o Google. Tente novamente.");busy=false;reconcile();}
};
$("kblx-sair").onclick=async()=>{
 if(busy||!client)return;busy=true;reconcile();
 try {const {error}=await client.auth.signOut({scope:"local"});if(error)throw error;showAccount(null);drawMode("login");say("Você saiu da sua conta.");}
 catch{say("Não foi possível encerrar a sessão. Tente novamente.");}
 finally{busy=false;reconcile();}
};
async function init(){
 if(!isSecureContext||!window.supabase||!window.VDRP_CONFIG){say("Abra a entrada por HTTPS ou localhost. O login não funciona como arquivo local.");return;}
 const ss=window.sessionStorage;
 // Keep PKCE verifiers per browser origin so email callbacks can open in a new tab.
 // Sessions and bearer tokens belong only in sessionStorage.
 const pkceStorage={
  getItem:k=>k.endsWith("-code-verifier")?localStorage.getItem(k):ss.getItem(k),
  setItem:(k,v)=>k.endsWith("-code-verifier")?localStorage.setItem(k,v):ss.setItem(k,v),
  removeItem:k=>k.endsWith("-code-verifier")?localStorage.removeItem(k):ss.removeItem(k)
 };
 const cfg=window.VDRP_CONFIG;
 const params=new URL(location.href).searchParams;
 const recoveryRequested=params.get("modo")==="redefinir"&&params.has("code");
 client=window.supabase.createClient(cfg.projectUrl,cfg.publishableKey,{auth:{flowType:"pkce",storage:pkceStorage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:"kblx-vdrp-"+APP_ID}});
 client.auth.onAuthStateChange((event,session)=>{
  if(event==="PASSWORD_RECOVERY")recovery=true;
  if(event==="SIGNED_OUT"&&!busy){recovery=false;showAccount(null);drawMode("login");}
  if(event==="TOKEN_REFRESHED"&&session?.user&&user)user=session.user;
 });
 const sessionTask=client.auth.getSession();
 try{
  const resp=await fetch(cfg.projectUrl+"/auth/v1/settings",{headers:{apikey:cfg.publishableKey},cache:"no-store"});
  if(resp.ok)settings=await resp.json();
 }catch{/* Login still works; unavailable providers stay disabled. */}
 const notices=[];
 if(settings?.disable_signup!==false)notices.push("O autocadastro ainda não está habilitado neste projeto.");
 if(settings?.external?.google!==true)notices.push("O Google ainda não está configurado.");
 $("kblx-provedores").textContent=notices.join(" ");$("kblx-provedores").hidden=!notices.length;
 reconcile();const {data,error}=await sessionTask;
 if(error){say("Não foi possível validar o link ou a sessão.");return;}
 if(data.session){
  recovery=recovery||recoveryRequested;
  await requireUser();
  if(recovery){drawMode("update");say("Defina a nova senha para continuar.");}
  else say("Sessão validada.");
 }else say(params.has("error")||params.has("error_code")?"O link não pôde ser validado. Solicite outro pela tela de entrada.":"Entre com sua conta para continuar.");
}
init().catch(()=>{say("Não foi possível inicializar o login. Verifique sua conexão ou as permissões de armazenamento do navegador.");});
