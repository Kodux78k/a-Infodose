/* 78F Background Engine — portátil Δ7. Extraído da biblioteca, presets e BG0 do 78F.
   Nenhuma galeria, áudio, polling ou CSS global. */
(function(global){
  'use strict';
  if(global.KOBBackground?.version==='d7-portable-1')return;
  const KEYS={images:'di_bgImages',opacity:'di_bg_opacity',blend:'di_bg_blend',active:'di_bg_active',auto:'di_bg_auto'};
  const presets={ghost:[10,'luminosity'],vivid:[35,'overlay'],deep:[50,'multiply']};
  const blends=['normal','multiply','screen','overlay','soft-light','luminosity'];
  const labels=['Normal','Multiply (Escurecer)','Screen (Clarear)','Overlay (Realçar)','Soft Light (Suave)','Luminosity (Fantasma)'];
  const safeURL=value=>{
    if(typeof value!=='string')return '';
    if(/^data:image\/(?:png|jpeg|jpg|webp|gif|avif|bmp);base64,[A-Za-z0-9+/=]+$/i.test(value))return value;
    try{const u=new URL(value,location.href);return /^(https?:)$/.test(u.protocol)?u.href:'';}catch{return '';}
  };
  const cssURL=url=>url?'url('+JSON.stringify(url)+')':'none';
  const read=key=>{try{return localStorage.getItem(key)}catch{return null}};
  const images=()=>{try{const a=JSON.parse(read(KEYS.images)||'[]');return Array.isArray(a)?a:[]}catch{return []}};
  const state=()=>{
    const list=images(),raw=read(KEYS.active),i=raw===null||raw===''?-1:Number(raw);
    const active=(Number.isInteger(i)&&list[i]?.data?list[i]:list.find(x=>x?.active&&x.data))||{};
    const op=read(KEYS.opacity),number=op===null||op===''?18:Number(op);
    return {url:safeURL(active.data),label:active.name||active.id||'Nenhum',opacity:Number.isFinite(number)?Math.max(0,Math.min(100,number)):18,blend:blends.includes(read(KEYS.blend))?read(KEYS.blend):'overlay',auto:read(KEYS.auto)};
  };
  let mounted=null;
  function mount(options={}){
    if(mounted)return mounted;
    const controller=new AbortController(),signal=controller.signal;
    const listen=(node,type,fn)=>node.addEventListener(type,fn,{signal});
    const select=(value)=>typeof value==='string'?document.querySelector(value):value;
    let layer=select(options.layer)||document.getElementById('bg-layer-fixed');
    const ownLayer=!layer;
    if(!layer){layer=document.createElement('div');layer.id='bg-layer-fixed';document.body.prepend(layer);}
    const oldStyle=layer.getAttribute('style');
    if(ownLayer||options.configureLayer!==false)Object.assign(layer.style,{position:'fixed',inset:'0',zIndex:String(options.zIndex??0),backgroundSize:'cover',backgroundPosition:'center',backgroundRepeat:'no-repeat',pointerEvents:'none',filter:'saturate(1.05) contrast(1.02)',transition:'opacity .35s ease,background-image .45s ease,mix-blend-mode .35s ease'});
    let trigger=select(options.button),ownTrigger=!trigger;
    if(!trigger){trigger=document.createElement('button');trigger.type='button';trigger.textContent='🎛️';trigger.className='symbol-btn';trigger.style.cssText='width:44px;height:44px;border:1px solid currentColor;border-radius:50%;color:inherit;background:transparent;cursor:pointer';(select(options.mountTo)||document.body).append(trigger);}
    const oldAria=[trigger.getAttribute('aria-expanded'),trigger.getAttribute('aria-label'),trigger.getAttribute('aria-haspopup')];
    trigger.setAttribute('aria-label','Controles de background');trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false');
    const host=document.createElement('div');host.dataset.kobBgEngine='';document.body.append(host);
    const shadow=host.attachShadow({mode:'open'});
    shadow.innerHTML=`
      <style>
        :host{color-scheme:light dark}
        dialog{box-sizing:border-box;padding:0;border:0;border-inline-start:1px solid color-mix(in srgb,currentColor 12%,transparent);margin:0 0 0 auto;inset:0 0 0 auto;width:min(420px,100%);height:100%;height:100dvh;max-width:none;max-height:none;background:var(--kob-bg-panel,#fff);color:var(--kob-bg-ink,#1f2430);box-shadow:-30px 0 80px #0002;font:14px/1.45 Inter,system-ui,sans-serif;overflow:auto;border-radius:24px 0 0 24px}
        dialog::backdrop{background:#0003;backdrop-filter:blur(4px)}*{box-sizing:border-box}
        header{position:sticky;top:0;z-index:1;display:flex;align-items:center;justify-content:space-between;padding:calc(16px + env(safe-area-inset-top,0px)) 18px 12px;background:var(--kob-bg-panel,#fff);border-bottom:1px solid #8296aa30}
        h2{font-size:15px;text-transform:uppercase;letter-spacing:.12em;margin:0}
        .body{padding:18px 16px calc(18px + env(safe-area-inset-bottom,0px));display:grid;gap:14px}
        section{padding:14px;border:1px solid #8296aa40;border-radius:20px;background:color-mix(in srgb,var(--kob-bg-panel,#fff) 94%,var(--kob-voice-primary,#81d8d0))}
        label.row,.row{display:flex;justify-content:space-between;gap:10px;align-items:center;font-weight:700;margin-bottom:10px;font-size:13px}
        small{opacity:.68;overflow-wrap:anywhere}.desc{margin:0;opacity:.76;font-size:12px}
        button,select,input{font:inherit;color:inherit}button,select,.upload{border:1px solid #8296aa55;background:transparent;border-radius:12px;padding:10px;cursor:pointer}
        button:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid var(--kob-voice-primary,#81d8d0);outline-offset:2px}
        #close{width:44px;height:44px;font-size:24px;padding:0;border:0;border-radius:50%}
        input[type=range],select{width:100%;accent-color:var(--kob-voice-primary,#81d8d0)}
        .presets,.thumbs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
        [aria-pressed=true]{border-color:var(--kob-voice-primary,#81d8d0);outline:1px solid var(--kob-voice-primary,#81d8d0)}
        .thumb{height:72px;background-size:cover;background-position:center;overflow:hidden;text-align:left}
        .upload{display:block;text-align:center;margin-top:12px;position:relative}
        .upload input{position:absolute;width:1px;height:1px;opacity:0}
        .upload:focus-within{outline:2px solid var(--kob-voice-primary,#81d8d0)}
        #notice{min-height:1em;font-size:12px;color:inherit;margin:0}
        @media(max-width:360px){.presets,.thumbs{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media(prefers-color-scheme:dark){dialog,header{background:var(--kob-bg-panel,#151b24);color:var(--kob-bg-ink,#e7edf5)}section{background:color-mix(in srgb,var(--kob-bg-panel,#151b24) 94%,var(--kob-voice-primary,#81d8d0))}}
      </style>
      <dialog aria-labelledby="bgtitle"><header><h2 id="bgtitle">⚙️ Background Engine</h2><button type="button" id="close" aria-label="Fechar">×</button></header>
      <div class="body">
        <section><div class="row"><span>Background</span><small id="status">Nenhum</small></div><p class="desc">Camada fixa do app (z-index 0) e biblioteca local.</p></section>
        <section><label class="row" for="opacity"><span>Opacidade</span><small id="opval">18%</small></label><input id="opacity" type="range" min="0" max="100" value="18"></section>
        <section><label class="row" for="blend">Mix Blend Mode <small>CSS</small></label><select id="blend"></select></section>
        <section><div class="row">Presets de Estilo <small>BG</small></div><div class="presets"><button type="button" data-preset="ghost">Fantasma</button><button type="button" data-preset="vivid">Vívido</button><button type="button" data-preset="deep">Profundo</button></div></section>
        <section><div class="row">Biblioteca Local <small id="count">0</small></div><div class="thumbs" id="thumbs"></div><label class="upload">+ Fazer Upload de Imagem<input id="upload" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp"></label><button type="button" id="off" style="margin-top:10px">Ocultar fundo</button></section>
        <p id="notice" role="status"></p>
      </div></dialog>`;
    const $=id=>shadow.getElementById(id),dialog=shadow.querySelector('dialog');
    blends.forEach((b,i)=>{const o=document.createElement('option');o.value=b;o.textContent=labels[i];$('blend').append(o)});
    const msg=text=>{$('notice').textContent=text;};
    let lastLibrary='';
    const refresh=()=>{
      const s=state();
      layer.style.backgroundImage=cssURL(s.url);layer.style.opacity=String(s.opacity/100);layer.style.mixBlendMode=s.blend;
      $('status').textContent=s.label;$('opacity').value=String(s.opacity);$('opval').textContent=s.opacity+'%';$('blend').value=s.blend;
      for(const b of shadow.querySelectorAll('[data-preset]')){const v=presets[b.dataset.preset];b.setAttribute('aria-pressed',String(v[0]===s.opacity&&v[1]===s.blend));}
      const list=images(),fingerprint=JSON.stringify([list,s.url]);$('count').textContent=String(list.length);
      if(fingerprint!==lastLibrary){lastLibrary=fingerprint;$('thumbs').replaceChildren();
        list.forEach((item,index)=>{const url=safeURL(item?.data);if(!url)return;const b=document.createElement('button');b.type='button';b.className='thumb';b.style.backgroundImage=cssURL(url);b.title=String(item.name||'Background');b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(url===s.url));b.dataset.index=String(index);$('thumbs').append(b);});
      }
      return s;
    };
    function write(entries){
      try{for(const [k,v] of entries)localStorage.setItem(k,String(v));}
      catch(e){msg('Não foi possível salvar: armazenamento indisponível ou cheio.');refresh();return false;}
      const s=refresh();
      for(const [key] of entries)window.dispatchEvent(new CustomEvent('di:storage',{detail:{key}}));
      window.dispatchEvent(new CustomEvent('di:bg:sync',{detail:s}));msg('Salvo na biblioteca local.');return true;
    }
    function activate(index){
      const list=images();if(!list[index]||!safeURL(list[index].data))return false;
      list.forEach((x,i)=>{if(x&&typeof x==='object')x.active=i===index;});
      return write([[KEYS.images,JSON.stringify(list)],[KEYS.active,index]]);
    }
    function add(url,name='Background'){
      const valid=safeURL(url);if(!valid){msg('Imagem inválida. Use uma imagem raster ou URL HTTP(S).');return false;}
      const list=images();let i=list.findIndex(x=>safeURL(x?.data)===valid);
      if(i<0){list.unshift({id:'bg_'+Date.now()+'_'+Math.random().toString(16).slice(2,7),name:String(name),data:valid,active:true});i=0;}
      list.forEach((x,j)=>{if(x&&typeof x==='object')x.active=j===i;});
      const entries=[[KEYS.images,JSON.stringify(list)],[KEYS.active,i]];
      if(state().opacity===0)entries.push([KEYS.opacity,18]);
      return write(entries);
    }
    function open(){refresh();if(!dialog.open){dialog.showModal();trigger.setAttribute('aria-expanded','true');}}
    function close(){if(dialog.open)dialog.close();}
    listen(trigger,'click',open);listen($('close'),'click',close);listen(dialog,'close',()=>{trigger.setAttribute('aria-expanded','false');trigger.focus();});
    listen(dialog,'click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}});
    listen($('opacity'),'input',()=>write([[KEYS.opacity,$('opacity').value]]));
    listen($('blend'),'change',()=>{if(blends.includes($('blend').value))write([[KEYS.blend,$('blend').value]])});
    listen($('thumbs'),'click',e=>{const b=e.target.closest('[data-index]');if(b)activate(Number(b.dataset.index));});
    listen($('off'),'click',()=>write([[KEYS.opacity,0]]));
    for(const b of shadow.querySelectorAll('[data-preset]'))listen(b,'click',()=>{const v=presets[b.dataset.preset];write([[KEYS.opacity,v[0]],[KEYS.blend,v[1]]]);});
    listen($('upload'),'change',async e=>{const f=e.target.files?.[0];if(!f)return;if(!/^image\/(png|jpeg|webp|gif|avif|bmp)$/.test(f.type)||f.size>2*1024*1024){msg('Selecione imagem compatível de até 2 MB.');e.target.value='';return;}
      const reader=new FileReader();reader.onload=()=>{if(!signal.aborted)add(reader.result,f.name)};reader.onerror=()=>msg('Não consegui ler a imagem.');reader.readAsDataURL(f);e.target.value='';
    });
    listen(window,'storage',e=>{if(e.key===null||Object.values(KEYS).includes(e.key))refresh();});
    listen(window,'di:storage',e=>{if(!e.detail?.key||Object.values(KEYS).includes(e.detail.key))refresh()});
    listen(window,'di:bg:requestSync',refresh);
    function destroy(){controller.abort();host.remove();if(ownTrigger)trigger.remove();else ['aria-expanded','aria-label','aria-haspopup'].forEach((k,i)=>oldAria[i]===null?trigger.removeAttribute(k):trigger.setAttribute(k,oldAria[i]));if(ownLayer)layer.remove();else oldStyle===null?layer.removeAttribute('style'):layer.setAttribute('style',oldStyle);mounted=null;}
    mounted=Object.freeze({open,close,refresh,add,activate,destroy,layer,trigger,keys:KEYS});refresh();return mounted;
  }
  global.KOBBackground=Object.freeze({version:'d7-portable-1',mount,getState:state,keys:KEYS});
})(window);
