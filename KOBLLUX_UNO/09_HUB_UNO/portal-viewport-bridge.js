(()=>{'use strict';const views=new Set(['home','apps','stack','brain','chat','uno','arq','core','voz','espelho','aion','img']);
window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||parent===window)return;const d=e.data;if(!d||d.type!=='KOBLLUX_UNO_NAV'||!views.has(d.view))return;
const btn=document.querySelector('.tab[data-nav="'+d.view+'"]');if(btn)btn.click();setTimeout(()=>parent.postMessage({type:'KOBLLUX_UNO_NAV_ACK',view:d.view,ok:!!document.getElementById('v-'+d.view)?.classList.contains('active')},e.origin),350);
});
})();
