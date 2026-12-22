(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const storageKey='kobllux:infodose:perfis-d7:v1';
  const root=$('d7-profile-catalog'), select=$('d7-profile-select'), search=$('d7-profile-search');
  let profiles=[], chosen=null, loading=null, installPrompt=null;
  function stored(){try{return localStorage.getItem(storageKey)}catch{return null}}
  function save(name){try{localStorage.setItem(storageKey,name)}catch{}}
  function draw(p) {
    if(!p)return;
    chosen=p.nome;
    const [c1,c2]=p.cores_propostas;
    document.documentElement.style.setProperty('--kb-profile-primary',c1);
    document.documentElement.style.setProperty('--kb-profile-secondary',c2);
    document.documentElement.dataset.d7Profile=p.nome;
    root.dataset.perfil=p.nome;root.dataset.familia=p.familia;root.dataset.n=String(p.n);
    root.dataset.fase=String(p.fase_proposta_rad);
    select.value=p.nome;
    const pts=[];
    for(let i=0;i<=720;i++){
      const theta=i*Math.PI*2/720;
      const radius=77*Math.cos(p.n*theta);
      const a=theta+p.fase_proposta_rad;
      pts.push((i?'L':'M')+(100+radius*Math.cos(a)).toFixed(2)+','+(100+radius*Math.sin(a)).toFixed(2));
    }
    $('d7-profile-rose').setAttribute('d',pts.join(' ')+' Z');
    $('d7-profile-svg').setAttribute('aria-label','Rosa polar proposta de '+p.nome);
    const fields={name:p.nome,family:p.familia,symbol:p.simbolo_historico_ou_antologia??'não confirmado',latex:p.latex_proposto,n:String(p.n),phase:String(p.fase_proposta_rad)+' rad',freq:p.frequencia_registro,mod:String(p.modulacao_visual_hz)+' Hz (proposta visual)',color:c1+' / '+c2,note:p.nota};
    for(const [k,v] of Object.entries(fields)) $('d7-p-'+k).textContent=v;
    save(p.nome);
  }
  function options(q=''){
    const needle=q.trim().toLocaleLowerCase('pt-BR');
    const found=profiles.filter(p=>(p.nome+' '+p.familia).toLocaleLowerCase('pt-BR').includes(needle));
    select.replaceChildren();
    for(const p of found){const o=document.createElement('option');o.value=p.nome;o.textContent=p.nome+' · '+p.familia;select.append(o)}
    $('d7-profile-count').textContent=found.length+' de '+profiles.length+' perfis · 52º não confirmado';
    if(found.some(p=>p.nome===chosen))select.value=chosen;
    else if(found.length){select.value=found[0].nome;draw(found[0]);}
    else select.disabled=true;
    if(found.length)select.disabled=false;
  }
  async function load(){
    if(profiles.length)return;
    if(loading)return loading;
    loading=(async()=>{
      const response=await fetch('./perfis-51.json');
      if(!response.ok)throw Error('HTTP '+response.status);
      const data=await response.json();
      if(data.perfis.length!==51||new Set(data.perfis.map(p=>p.nome)).size!==51)throw Error('Catálogo incompleto');
      profiles=data.perfis;
      chosen=profiles.find(p=>p.nome===stored())?.nome||profiles[0].nome;
      options();draw(profiles.find(p=>p.nome===chosen));
    })();
    try{await loading}catch(e){$('d7-profile-count').textContent='Não foi possível carregar os perfis. Reabra para tentar de novo.'}
    finally{loading=null}
  }
  function openProfiles(){root.open=true;load();root.scrollIntoView({block:'start',behavior:'auto'})}
  root.addEventListener('toggle',()=>{if(root.open)load()});
  $('d7-profile-entry').addEventListener('click',openProfiles);
  select.addEventListener('change',()=>draw(profiles.find(p=>p.nome===select.value)));
  search.addEventListener('input',()=>options(search.value));
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('d7-install-status').textContent='Instalação disponível neste navegador.'});
  window.addEventListener('appinstalled',()=>{installPrompt=null;$('d7-install-status').textContent='Aplicativo instalado.'});
  $('d7-install-btn').addEventListener('click',async()=>{
    if(installPrompt){const prompt=installPrompt;installPrompt=null;await prompt.prompt();const res=await prompt.userChoice;$('d7-install-status').textContent=res.outcome==='accepted'?'Instalação solicitada.':'Instalação dispensada.'}
    else $('d7-install-status').textContent='No Chrome Android: menu ⋮ → Instalar app (ou Adicionar à tela inicial).';
  });
  if(matchMedia('(display-mode: standalone)').matches){$('d7-install-btn').hidden=true;$('d7-install-status').textContent='Modo aplicativo independente.'}
  if('serviceWorker' in navigator&&isSecureContext)navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});
  function route(){if(location.hash==='#perfis'){if(typeof switchTab==='function')switchTab('home');openProfiles()}else if(location.hash==='#midias'&&typeof switchTab==='function'){switchTab('shorts')}}
  window.addEventListener('hashchange',route);window.addEventListener('load',route);
})();
