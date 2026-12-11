const BUCKET='planejamento-cosmico-008';
const vozes=new Set(["ATLAS", "AION", "NOVA", "PULSE", "SOLUS", "SERENA", "VITALIS", "KAOS", "RHEA", "ARTEMIS", "GENUS", "KODUX", "BLLUE", "KOBLLUX", "LUMINE", "JESUS"]);
export function ligarPlanejamento(card,host,cliente){
 let uid=null,frame=null,geracao=0;
 function reset(){
   geracao++;
   frame?.remove(); frame=null;
 }
 function montar(){
   if(!uid || !card.open){reset();return;}
   if(frame)return;
   frame=document.createElement('iframe');
   frame.title='Kard · Orbe do Planejamento Cósmico';
   frame.setAttribute('sandbox','allow-scripts');
   frame.setAttribute('allow','autoplay');
   frame.referrerPolicy='no-referrer';
   frame.src=new URL('./kard-planejamento.008.html',import.meta.url);
   host.replaceChildren(frame);
 }
 card.addEventListener('toggle',montar);
 addEventListener('message',async e=>{
   const dados=e.data, clienteAtivo=cliente();
   if(!uid||!card.open||!frame||!clienteAtivo||e.origin!=='null'||e.source!==frame.contentWindow||
      dados?.rota!=='KBLX-PORTAL-008-VOZ'||!vozes.has(dados.nome)||!Number.isSafeInteger(dados.req))return;
   const ordem=++geracao, destino=e.source;
   let bytes=null;
   try{
     const {data,error}=await clienteAtivo.storage.from(BUCKET).download(dados.nome.toLowerCase()+'.mp3');
     if(!error && data?.size>0 && data.size<2_000_000)bytes=await data.arrayBuffer();
   }catch{}
   if(ordem!==geracao||!uid||!card.open||frame?.contentWindow!==destino)return;
   destino.postMessage({rota:'KBLX-PORTAL-008-VOZ',req:dados.req,bytes},'*',bytes?[bytes]:[]);
 });
 return {sessao(novo){
   if(uid!==novo)reset();
   uid=novo;card.hidden=!uid;if(!uid)card.open=false;
   else montar();
 }};
}
