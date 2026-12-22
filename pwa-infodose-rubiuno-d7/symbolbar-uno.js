(()=>{'use strict';
const row=document.querySelector('#symbolbar-uno'),list=document.querySelector('#symbolbar-uno-pages'),frame=document.querySelector('#uno-window-frame'),page=document.querySelector('#page-uno-hub');
const root='../KOBLLUX_RUBIUNO/09_HUB_UNO/';
const defs=[['home','Home UNO','house.svg'],['apps','Apps','layer-group.svg'],['stack','Stack','folder-open.svg'],['brain','Brain','brain.svg'],['chat','Chat','comments.svg'],['uno','SYSTEMA.UNO','yin-yang.svg'],['arq','Livro Vivo','star.svg'],['core','Core','bolt.svg'],['voz','Voz','microphone.svg'],['espelho','Espelho','eye.svg'],['aion','AION','aion_cerebro.svg'],['img','Imagem','image.svg']];
let anchors=new Map();
fetch('./uno-ancoras.json').then(r=>{if(!r.ok)throw Error('âncoras');return r.json()}).then(d=>{anchors=new Map(d.schedule_proposto.map(a=>[a.vista,a]));for(const b of list.querySelectorAll('button')){const a=anchors.get(b.dataset.unoView);if(!a)continue;b.dataset.arquetipo=a.arquetipo;b.dataset.opcode=a.opcode;b.dataset.frequencia=String(a.frequencia_registro_hz);b.dataset.geometria=a.geometria;b.style.setProperty('--uno-arc-color',a.cor);b.title=b.title+' · '+a.arquetipo+' · '+a.opcode;}}).catch(()=>{});
let pending='home',loaded=false,active=false,last='home',drag=null;
const title=document.querySelector('#uno-window-title'),status=document.querySelector('#uno-window-status');
function route(){if(!loaded)return; frame.contentWindow.postMessage({type:'KOBLLUX_UNO_NAV',view:pending},location.origin)}
function open(view){
 const def=defs.find(d=>d[0]===view);if(!def)return;
 pending=view;active=true;
 document.querySelectorAll('.kb-page').forEach(p=>p.classList.toggle('active',p===page));
 document.querySelectorAll('.kb-nav-btn').forEach(b=>b.classList.remove('active'));
 list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.unoView===view)));
 const a=anchors.get(view);title.textContent='UNO · '+def[1]+(a?' · '+a.arquetipo+' '+a.opcode:'');status.textContent='Abrindo '+def[1]+'…';
 if(!frame.getAttribute('src'))frame.src=root+'index.html';
 else route();
 try{localStorage.setItem('infodose:uno:lastView',view)}catch{}
}
function close(){
 active=false;list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));window.switchTab(last);
}
for(let i=0;i<defs.length;i+=4){const group=document.createElement('div');group.className='symbolbar-page';group.dataset.symbolbarPage=String(i/4+1);
 for(const [id,label,icon] of defs.slice(i,i+4)){const b=document.createElement('button');b.type='button';b.className='uno-tool-btn';b.dataset.unoView=id;b.title=label;b.setAttribute('aria-label','UNO: '+label);b.setAttribute('aria-pressed','false');const img=document.createElement('img');img.alt='';img.src=root+'icons/'+icon;const span=document.createElement('span');span.textContent=label;b.append(img,span);b.addEventListener('click',()=>open(id));group.append(b)}
 list.append(group)
}
for(const b of row.querySelectorAll('.kb-nav-btn'))b.addEventListener('click',()=>{last=b.dataset.tab;active=false;list.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'))});
document.querySelector('#uno-window-back').addEventListener('click',close);
for(const b of document.querySelectorAll('[data-uno-mirror]'))b.addEventListener('click',()=>{last='create';open(b.dataset.unoMirror)});
frame.addEventListener('load',()=>{loaded=true;route()});
window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==frame.contentWindow)return;const d=e.data;if(!d||d.type!=='KOBLLUX_UNO_NAV_ACK'||d.view!==pending)return;status.textContent=d.ok?'Vista '+pending+' ativa · janela preservada.':'Vista não confirmada no Hub.'});
/* horizontal mouse drag, native touch pan; stop existing vertical dock drag only on Symbolbar */
row.addEventListener('mousedown',e=>{e.stopPropagation();drag={x:e.clientX,scroll:row.scrollLeft,moved:false}});
row.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
row.addEventListener('click',e=>{if(drag?.moved){e.preventDefault();e.stopImmediatePropagation()}drag=null},true);
window.addEventListener('mousemove',e=>{if(!drag)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>8){drag.moved=true;row.scrollLeft=drag.scroll-dx}});
window.addEventListener('mouseup',()=>{if(drag?.moved){row.scrollTo({left:Math.round(row.scrollLeft/row.clientWidth)*row.clientWidth,behavior:'smooth'});setTimeout(()=>{drag=null},200)}else drag=null});
function hash(){if(location.hash==='#uno'){let v='home';try{v=localStorage.getItem('infodose:uno:lastView')||v}catch{};open(defs.some(d=>d[0]===v)?v:'home')}}
window.addEventListener('load',hash);window.addEventListener('hashchange',hash);
})();
