/* Existing KOBBeauty renderer, explicit iframe consent. No external resources load while parsing. */
(()=>{'use strict';if(window.D7ReaderBeauty)return;
const make=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls||'';if(text!=null)e.textContent=text;return e};
function render(text,{frames=true}={}){
 const box=make('div','d7-beauty');
 box.append(NebulaMonada.renderContent(String(text||''),false));
 if(frames){for(const a of box.querySelectorAll('a[href]')){
  let u;try{u=new URL(a.href);if(!/^https?:$/.test(u.protocol))continue}catch{continue}
  a.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(a.nextElementSibling?.classList.contains('frame-consent'))return;
   const notice=make('section','frame-consent');notice.setAttribute('role','status');notice.append(make('p','','Carregar iframe de '+u.hostname+'?'));
   const yes=make('button','','Carregar iframe'),no=make('button','','Só o link'),external=make('a','','Abrir fora');external.href=u.href;external.target='_blank';external.rel='noopener noreferrer';
   for(const b of [yes,no])b.type='button';yes.onclick=()=>{const frame=make('iframe');frame.title=a.textContent||u.hostname;frame.referrerPolicy='no-referrer';frame.setAttribute('sandbox','allow-scripts');frame.src=u.href;notice.replaceChildren(frame);const close=make('button','','Fechar iframe');close.onclick=()=>notice.remove();notice.append(close)};no.onclick=()=>notice.remove();notice.append(yes,no,external);a.after(notice);
  });
 }}
 return box;
}
window.D7ReaderBeauty=Object.freeze({render});
})();
