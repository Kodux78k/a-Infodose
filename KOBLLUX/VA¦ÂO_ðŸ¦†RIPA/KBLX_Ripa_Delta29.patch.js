/* Δ29 shared helpers; load before original engine. No global style resets. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const types = {'Painel de parede':'Painel','Porta ou frente de móvel':'Porta','Divisória':'Divisória','Mesa de escritório':'Mesa'};
  const suffix = (value,type) => {
    let v=String(value??'').trim();
    const old=/^(?:(?:meu|minha)\s+)?(?:painel(?: de parede)?|porta(?: \/ frente de móvel)?|divisória|mesa(?: de escritório)?)(?:\s+|$)/i;
    return v.replace(old,'').trim() || (types[type]==='Painel'?'ripado':'ripada');
  };
  const name = (type,part) => `${types[type]||'Painel'} ${String(part||'').trim()||(types[type]==='Painel'?'ripado':'ripada')}`;
  const prefixes = type => document.querySelectorAll('.d29-type').forEach(el=>el.textContent=types[type]||'Painel');
  const defaultSuffix = (type,part) => /^(ripado|ripada)$/i.test(part.trim()) || !part.trim() ? (types[type]==='Painel'?'ripado':'ripada') : part;
  function geometry(x){
    const wall=$('wall'), outer=wall?.closest('.wall-outer');if(!outer)return;
    if(Number.isFinite(x.width)&&Number.isFinite(x.length)&&x.width>0&&x.length>0){
      const ref= x.type==='Mesa de escritório'?1000:x.type==='Porta ou frente de móvel'?2400:2800;
      outer.style.setProperty('--d29-width-factor',String(x.width/ref));
      outer.style.setProperty('--d29-ratio',String(x.width/x.length));
      wall.style.removeProperty('height');
    }
    const open=x.gapHasWood===false||x.material==='open';
    outer.dataset.d29Open=String(open);$('secGabarito').dataset.d29Open=String(open);
    syncRuler();
  }
  function syncRuler(){const wall=$('wall');const outer=wall?.closest('.wall-outer');if(!outer)return;const h=wall.getBoundingClientRect().height;if(h>0)outer.style.setProperty('--d29-height',`${h}px`);}
  function openDocument(extras=false){$('secExport').open=true;if(extras)$('secMeasures').open=true;const target=$(extras?'secMeasures':'secExport');target.scrollIntoView({behavior:'smooth',block:'start'});if(extras) $('clientProperty')?.focus({preventScroll:true});}
  window.Ripa29={suffix,name,prefixes,defaultSuffix,geometry,openDocument};
  document.addEventListener('DOMContentLoaded',()=>{
    if(window.ResizeObserver&&$('wall'))new ResizeObserver(syncRuler).observe($('wall'));
    addEventListener('resize',syncRuler);
    $('stageDocumentBtn')?.addEventListener('click',()=>openDocument());
    $('d29ExtrasBtn')?.addEventListener('click',()=>openDocument(true));
    const handle=$('dragHeightHandle');
    if(handle&&!handle.dataset.d29Keyboard){handle.dataset.d29Keyboard='1';handle.addEventListener('keydown',e=>{if(!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();e.stopImmediatePropagation();window.setHeight(Math.max(10,Number($('inlineHeightCm').value)+(e.key==='ArrowUp'?1:-1)*(e.shiftKey?10:1)));},true);}
  });
})();
