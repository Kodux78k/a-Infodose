/* Splash Slot D7 — opt-in native DOM mount; pointer resize isolated from Card. */
(()=>{'use strict';
if(window.SplashSlot)return;
const instances=new WeakMap();
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function init(target='#splash-ui-slot',options={}){
 const slot=typeof target==='string'?document.querySelector(target):target;
 if(!(slot instanceof HTMLElement))return null;
 if(instances.has(slot))return instances.get(slot);
 const scroller=slot.querySelector('.splash-slot__scroll'),grip=slot.querySelector('.splash-slot__grip'),indicator=slot.querySelector('.splash-slot__size');
 const card=slot.closest('#mainCard'),body=slot.parentElement;
 if(!scroller||!grip||!indicator||!body)return null;
 const abort=new AbortController(),opts={signal:abort.signal};
 const persist=options.persist===true;
 const key=typeof options.storageKey==='string'?options.storageKey:'splash-slot-d7:'+location.pathname+':'+slot.id;
 let w=Number(options.width)||300,h=Number(options.height)||220,drag=null,active=false,lastW=0;
 if(persist)try{
  const saved=JSON.parse(localStorage.getItem(key)||'null');
  if(Number.isFinite(saved?.w)&&Number.isFinite(saved?.h)){w=saved.w;h=saved.h;}
 }catch(_){}
 function sizeLimits(){
  const room=body.clientWidth;
  const vh=window.visualViewport?.height||window.innerHeight;
  const maxW=Math.max(1,room||window.innerWidth-48);
  const maxH=Math.max(80,Math.floor(Math.min(vh*.6,520)));
  return {maxW,maxH};
 }
 function paint(save=false){
  if(!active)return;
  // Ignore the original Card's closed, dock or orb modes; don't alter saved size.
  if(!body.clientWidth||slot.getClientRects().length===0)return;
  const {maxW,maxH}=sizeLimits();
  const width=Math.round(clamp(w,Math.min(100,maxW),maxW)),height=Math.round(clamp(h,Math.min(100,maxH),maxH));
  slot.style.setProperty('--slot-width',width+'px');
  slot.style.setProperty('--slot-height',height+'px');
  indicator.textContent=width+' × '+height;
  grip.setAttribute('aria-label','Redimensionar painel '+width+' por '+height+' pixels. Use as setas.');
  if(save&&persist)try{localStorage.setItem(key,JSON.stringify({w:width,h:height}))}catch(_){}
  return {width,height};
 }
 function resize(width,height,save=true){
  const {maxW,maxH}=sizeLimits();
  w=clamp(Number.isFinite(width)?width:w,Math.min(100,maxW),maxW);
  h=clamp(Number.isFinite(height)?height:h,Math.min(100,maxH),maxH);
  return paint(save);
 }
 function stop(event){
  if(!drag||event&&event.pointerId!==drag.id)return;
  let id=drag.id;drag=null;
  try{if(grip.hasPointerCapture(id))grip.releasePointerCapture(id)}catch(_){}
  paint(true);
 }
 grip.addEventListener('pointerdown',e=>{
  if(!active||drag||e.pointerType==='mouse'&&e.button!==0)return;
  e.preventDefault();e.stopPropagation();
  const rect=slot.getBoundingClientRect();
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,w:rect.width,h:rect.height};
  grip.setPointerCapture(e.pointerId);
 },opts);
 grip.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  e.preventDefault();e.stopPropagation();
  resize(drag.w+e.clientX-drag.x,drag.h+e.clientY-drag.y,false);
 },opts);
 for(const name of ['pointerup','pointercancel','lostpointercapture'])grip.addEventListener(name,stop,opts);
 grip.addEventListener('keydown',e=>{
  const step=e.shiftKey?24:8,rect=slot.getBoundingClientRect();
  const dx=e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0;
  const dy=e.key==='ArrowDown'?step:e.key==='ArrowUp'?-step:0;
  if(!dx&&!dy)return;
  e.preventDefault();e.stopPropagation();resize(rect.width+dx,rect.height+dy);
 },opts);
 // Existing global TTS ignores controls; the mounted content itself remains readable.
 function mark(on){slot.hidden=!on;active=on;if(card)card.toggleAttribute('data-splash-slot-active',on);}
 const observer=new ResizeObserver(()=>{if(body.clientWidth!==lastW){lastW=body.clientWidth;paint();}});
 const viewport=window.visualViewport||window, onViewport=()=>paint();
 function mount(node){
  if(!(node instanceof Node)||!['1','11'].includes(String(node.nodeType))||active||scroller.childNodes.length)return false;
  if(node.contains(slot))return false;
  scroller.append(node);
  if(!scroller.hasChildNodes())return false;
  mark(true);observer.observe(body);viewport.addEventListener('resize',onViewport,opts);paint();
  return scroller;
 }
 function unmount(){
  stop();observer.disconnect();viewport.removeEventListener('resize',onViewport);
  const fragment=document.createDocumentFragment();while(scroller.firstChild)fragment.append(scroller.firstChild);
  mark(false);slot.style.removeProperty('--slot-width');slot.style.removeProperty('--slot-height');return fragment;
 }
 const controller=Object.freeze({mount,unmount,resize,get content(){return scroller},destroy(){const previous=unmount();abort.abort();instances.delete(slot);return previous;}});
 instances.set(slot,controller);return controller;
}
window.SplashSlot=Object.freeze({version:'D7',init});
})();
