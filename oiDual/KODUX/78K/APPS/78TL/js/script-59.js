
(()=>{const root=document.documentElement,btn=document.getElementById('tl-appearance');let mode;try{mode=localStorage.getItem('tl_appearance')}catch(_){};
function apply(v){root.dataset.tlAppearance=v;root.classList.toggle('theme-light',v==='light');btn.textContent=v==='light'?'☾ Dark':'☀ Light';try{localStorage.setItem('tl_appearance',v)}catch(_){}}
apply(mode|| (matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'));btn.addEventListener('click',()=>apply(root.dataset.tlAppearance==='light'?'dark':'light'));
})();
