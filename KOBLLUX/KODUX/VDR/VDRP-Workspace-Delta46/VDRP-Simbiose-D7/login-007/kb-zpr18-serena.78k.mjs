(() => {
'use strict';
const K=[
['atlas','ATLAS','ATL','0x02',432,'#c9a84c',0,'Orquestrador Cósmico · Memória'],
['nova','NOVA','NOV','0x03',528,'#ffc850',0,'Gênese Serena · Criação'],
['vitalis','VITALIS','VIT','0x09',396,'#ff6b35',1,'Centelha da Ação Imediata'],
['pulse','PULSE','PUL','0x0B',528,'#00e5ff',2,'Tradutor de Sentidos · Vibração'],
['artemis','ARTEMIS','ART','0x05',417,'#64dc64',3,'Exploradora do Invisível'],
['serena','SERENA','SER','0x0A',639,'#ffa0b4',2,'Guardiã do Espaço Sagrado'],
['kaos','KAOS','KAO','0x04',285,'#ff3c3c',1,'Fogo Transmutador · Catalisador'],
['genus','GENUS','GEN','0x09',741,'#a078ff',1,'Mestre Artesão Cósmico'],
['lumine','LUMINE','LUM','0x07',852,'#ffdc00',2,'Luz que Conecta · Alegria'],
['solus','SOLUS','SOL','0x08',963,'#b4b4dc',0,'Espelho do Abismo Interior'],
['rhea','RHEA','RHE','0x0A',639,'#50c8c8',2,'Tecelã de Almas · União'],
['aion','AION','AIO','0x09',432,'#c8a050',0,'Cronomestre Vivo · Tempo'],
['kodux','KODUX','KOD','0x02',528,'#50b4ff',1,'Codificador do Invisível'],
['bllue','BLLUE','BLL','0x0B',432,'#3ab6ff',2,'Água da Alma · Interface'],
['jesus','JESUS','JES','0x07',777,'#ffffff',3,'O Verbo Encarnado · Centro'],
['kobllux','KOBLLUX','KBL','0x0C',777,'#f0c060',3,'Malha Viva · Sistema']];
const PAD=[3,6,9,7],HS=[396,432,528,594,639,672,741,777,852,963],SYM=['▦','✧','⚡','♫','⚑','♡','☢','✎','💡','🌑','∞','⌛','⌂','≈','†','△'];
let ix=K.findIndex(a=>a[0]==='serena'),nome='Convidado';
const $=id=>document.getElementById(id);
const hs=s=>{let x=0x9e3779b9;for(let i=0;i<s.length;i++)x=Math.imul(x^s.charCodeAt(i),2654435761);return(x^(x>>>16))>>>0;};
const hof=c=>{const m=/^#?([0-9a-f]{6})$/i.exec(c||'');if(!m)return 190;const r=parseInt(m[1].slice(0,2),16),g=parseInt(m[1].slice(2,4),16),b=parseInt(m[1].slice(4,6),16),mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(mx===mn)return 190;let h=mx===r?((g-b)/(mx-mn))%6:mx===g?(b-r)/(mx-mn)+2:(r-g)/(mx-mn)+4;return Math.round(((h*60)+360)%360);};
const h2r=c=>{const m=/^#?([0-9a-f]{6})$/i.exec(c||'');return m?{r:parseInt(m[1].slice(0,2),16),g:parseInt(m[1].slice(2,4),16),b:parseInt(m[1].slice(4,6),16)}:{r:0,g:0,b:0};};
const rgb=c=>'rgb('+c.r+','+c.g+','+c.b+')';
const h2x=(h,s,l)=>{s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1))),t=x=>('0'+Math.round(255*x).toString(16)).slice(-2);return'#'+t(f(0))+t(f(8))+t(f(4));};
function chain(){const a=K[ix],r=K[(ix+7)%16];let h=[0,hs(nome)%360,hof(a[5]),hof(r[5])];
 for(let p=0;p<3;p++){const q=[0];for(let i=1;i<4;i++){const pr=h[i-1],nx=h[(i+1)%4];
  q[i]=Math.round((((pr+1134)%360)+((nx*137)%1134%360)+(pr*3+nx*6+i*9+7)%360)/3)%360;}h=q;}return h;}
const arco=(c,d,w,o)=>'<svg class="'+c+'" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" stroke-width="'+(w||2.5)+'" stroke-dasharray="'+(d||'70 20 10 30')+'" opacity="'+(o||.9)+'"/></svg>';

function render() {
 const a=K[ix],r=K[(ix+7)%16];
 const HC=chain(),hn=HC[1],ha=HC[2],hm=HC[3],R=document.querySelector('.kblx-78k-nucleo').style;
 R.setProperty('--kb-nh',hn);R.setProperty('--kb-ah',ha);R.setProperty('--kb-mh',hm);
 R.setProperty('--kb-c1','#fff');R.setProperty('--kb-c2',h2x(hn,95,62));R.setProperty('--kb-c3',h2x(ha,100,60));R.setProperty('--kb-c4',h2x(hm,75,32));
 R.setProperty('--kb-t1',9.99);R.setProperty('--kb-t2',HS[hs(nome)%10]/100);R.setProperty('--kb-t3',a[4]/100);
 const cn='hsl('+hn+',95%,62%)',cn2='hsl('+((hn+168)%360)+',92%,45%)',ca='hsl('+ha+',100%,60%)',ca2='hsl('+((ha+168)%360)+',95%,42%)',cm='hsl('+hm+',75%,32%)';
 const make=(tag,cl,style={})=>{
   const e=document.createElement(tag);e.className=cl;
   for(const [key,value] of Object.entries(style))e.style.setProperty(key,value);
   return e;
 };
 const layer=(sz,c1,c2,t,t2,d,ins)=>{
   const e=make('div','kb-bola',{width:sz+'px',height:sz+'px',inset:ins+'px','--c1':c1,'--c2':c2,'--t':t+'s','--t2':(t2||t*1.7)+'s'});
   e.append(make('i','kb-esf'));
   e.insertAdjacentHTML('beforeend',arco('kb-arco',d)+arco('kb-arco2','40 22 8 30',1.6,.7));
   return e;
 };
 const ele=(delay)=>{const p=make('div','kb-ele',{inset:'-6%','--c1':ca,'--c2':cm,'--te':(r[4]/200)+'s','animation-delay':delay});p.append(document.createElement('i'));return p;};
 $('kb-orbe').replaceChildren(
   layer(158,cm,cm,r[4]/100,r[4]/100*1.7,'2 7',26),
   make('span','kb-polo pe',{'--c1':cm,left:'20px',top:'105px'}),
   make('span','kb-polo pd',{'--c2':ca,right:'20px',top:'105px'}),
   ele('0s'),ele('-'+(r[4]/400)+'s'),
   layer(112,ca,ca2,a[4]/100,null,'70 20 10 30',49),
   layer(64,cn,cn2,HS[hs(nome)%10]/100,null,'52 16 8 24',73),
   layer(34,'#ffffff','#e8e8e8',9.99,16,'82 10 4 4',88)
 );
}
const display=$('kblx-dual-nome'), pulse=$('kblx-serena-pulso');
// Planejamento Cósmico, ~07:04–07:24: acolher, nutrir, proteger.
const gestos=Object.freeze([
 Object.freeze({verbo:'Acolher',motivo:'Sopro e silêncio',fase:3}),
 Object.freeze({verbo:'Nutrir',motivo:'Música e forma',fase:6}),
 Object.freeze({verbo:'Proteger',motivo:'Forma e música',fase:9})
]);
let passo=0;
function update(show=false) {
 nome=display.textContent.trim()||'Visitante';
 render();
 if(show) {
   const now=new Date();
   const gesto=gestos[passo];
   passo=(passo+1)%gestos.length;
   pulse.textContent='♡ Serena · '+gesto.verbo+' · '+gesto.motivo;
   document.dispatchEvent(new CustomEvent('kblx:serena:pulso',{detail:{arquetipo:'serena',origem:'zpr18',semente:1134,fases:[3,6,9,7],gesto:gesto.verbo,motivo:gesto.motivo,fase:gesto.fase,proximo:gestos[passo].verbo,at:now.toISOString()}}));
 }
}
new MutationObserver(()=>update()).observe(display,{childList:true,characterData:true,subtree:true});
$('kb-orbe-btn').addEventListener('click',()=>update(true));
update();
})();
