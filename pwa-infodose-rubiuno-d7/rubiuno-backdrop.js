(()=>{'use strict';
const root=document.documentElement,layer=document.getElementById('nova_particulas');
if(!layer)return;
let last='',instance=null;const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function colors(){const s=getComputedStyle(document.body);const chosen=root.dataset.d7Profile;
const c2=(chosen?s.getPropertyValue('--kb-profile-primary'):s.getPropertyValue('--kob-L-primary')).trim()||'#22d3ee';
const c3=(chosen?s.getPropertyValue('--kb-profile-secondary'):s.getPropertyValue('--kob-L-secondary')).trim()||'#818cf8';
for(const [k,v] of [['--kb-c1','#fff'],['--kb-c2',c2],['--kb-c3',c3],['--kb-c4',c3]])if(root.style.getPropertyValue(k)!==v)root.style.setProperty(k,v);
return [c2,c3]}
function boot(force=false){const c=colors();if(!window.particlesJS||reduced.matches){layer.dataset.state=reduced.matches?'reduced-motion':'library-unavailable';last=c.join();return}
if(instance&&last===c.join()&&!force)return;
if(instance){try{instance.fn.vendors.destroypJS()}catch{};layer.replaceChildren();window.pJSDom=(window.pJSDom||[]).filter(x=>x.pJS!==instance)}
// Original NOVA particle configuration from HUB UNO orbe_veste_js; bound total on continuous tapping.
particlesJS('nova_particulas',{particles:{number:{value:60,density:{enable:true,value_area:900}},color:{value:c},shape:{type:'circle',stroke:{width:0}},opacity:{value:.55,random:true,anim:{enable:true,speed:.8,opacity_min:.15}},size:{value:2.6,random:true,anim:{enable:true,speed:2,size_min:.6}},line_linked:{enable:true,distance:130,color:c[1],opacity:.28,width:1},move:{enable:true,speed:1.8,direction:'none',random:true,straight:false,out_mode:'out',bounce:false}},interactivity:{detect_on:'window',events:{onhover:{enable:true,mode:['grab','bubble']},onclick:{enable:true,mode:'push'},resize:true},modes:{grab:{distance:180,line_linked:{opacity:.55}},bubble:{distance:200,size:4,duration:2,opacity:.7},push:{particles_nb:6}}},retina_detect:true});
instance=(window.pJSDom||[]).find(x=>x.pJS?.canvas?.el?.parentElement===layer)?.pJS||null;last=c.join();layer.dataset.state=instance?'active':'unconfirmed';}
boot();let queued=false;const observer=new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;const s=getComputedStyle(document.body);const chosen=root.dataset.d7Profile;const c=[(chosen?s.getPropertyValue('--kb-profile-primary'):s.getPropertyValue('--kob-L-primary')).trim()||'#22d3ee',(chosen?s.getPropertyValue('--kb-profile-secondary'):s.getPropertyValue('--kob-L-secondary')).trim()||'#818cf8'];if(c.join()!==last)boot()})});observer.observe(root,{attributes:true,attributeFilter:['style','data-d7-profile']});observer.observe(document.body,{attributes:true,attributeFilter:['data-mode','style']});
window.addEventListener('pointerup',()=>{try{const arr=instance?.particles?.array;if(arr&&arr.length>150)instance.fn.modes.removeParticles(arr.length-150)}catch{}},{passive:true});
window.addEventListener('load',()=>boot());reduced.addEventListener('change',()=>{if(reduced.matches){try{instance?.fn.vendors.destroypJS()}catch{};instance=null;layer.replaceChildren();layer.dataset.state='reduced-motion'}else boot(true)});
})();
