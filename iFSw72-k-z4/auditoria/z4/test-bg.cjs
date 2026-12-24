const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const files=process.argv.slice(2).length?process.argv.slice(2):['../../apps/universo/78F.html','../../apps/universo/78Frames.html'].map(p=>require('node:path').join(__dirname,p));
for(const path of files){
 const file=fs.readFileSync(path,'utf8');const src=file.match(/<script>\s*const catalogo78Frames = [\s\S]*?<\/script>/)[0].replace(/^<script>|<\/script>$/g,'');
 function run(seed){
  const writes=[],assignments=[],el=new Map(),listeners=new Map(),stored=new Map(Object.entries(seed||{}));
  function button(id){const classes=new Set();const style=new Proxy({}, {set(o,k,v){if(k==='backgroundImage')assignments.push([id,v]);o[k]=v;return true;}});
    return {style,value:'15',children:[],classList:{toggle(c,on){if(on===undefined)on=!classes.has(c);on?classes.add(c):classes.delete(c);return on;},contains:c=>classes.has(c)},addEventListener(){},setAttribute(){},getContext(){return {clearRect(){},fillRect(){},fillText(){}}},append(x){this.children.push(x)},replaceChildren(){this.children=[]}};
  }
  const document={getElementById(id){if(!el.has(id))el.set(id,button(id));return el.get(id)},createElement(id){return button(id)},querySelectorAll(){return []}};
  const localStorage={getItem(k){return stored.get(k)??null},setItem(k,v){writes.push(k);stored.set(k,String(v))}};
  const ctx={document,localStorage,console,CustomEvent:class{constructor(type,o){this.type=type;this.detail=o?.detail}},Image:class{set src(v){assignments.push(['FX',v])}},setTimeout,addEventListener(type,cb){(listeners.get(type)||listeners.set(type,[]).get(type)).push(cb)},dispatchEvent(e){for(const f of listeners.get(e.type)||[])f(e)}};
  ctx.window=ctx;vm.createContext(ctx);vm.runInContext(src,ctx);ctx.dispatchEvent({type:'DOMContentLoaded'});
  return {ctx,el,writes,assignments,stored};
 }
 let r=run();assert.deepEqual(r.writes,[]);assert.deepEqual(r.assignments,[['bg-layer-fixed','none']]);assert.equal(r.el.get('thumb-list')?.children.length||0,0);r.ctx.toggleDrawer();assert.equal(r.el.get('thumb-list').children.length,6);assert.equal(r.assignments.filter(([id,v])=>id==='button'&&v!=='none').length,0);r.ctx.setAsBg();assert.ok(r.el.get('bg-layer-fixed').style.backgroundImage.startsWith('url('));r.ctx.clearActiveBg();assert.equal(r.el.get('bg-layer-fixed').style.backgroundImage,'none');console.log('PASS no BG writes / no inactive thumbnails / no FX load / explicit activate+clear',path);
 r=run({di_bgImages:JSON.stringify([{name:'Ativo',data:'https://test.invalid/active.jpg',active:true},{name:'Inativo',data:'https://test.invalid/inactive.jpg',active:false}]),di_bg_active:'0',di_bg_opacity:'21',di_bg_blend:'multiply'});assert.deepEqual(r.writes,[]);assert.equal(r.el.get('bg-layer-fixed').style.opacity,'0.21');r.ctx.toggleDrawer();assert.ok(r.el.get('bg-layer-fixed').style.backgroundImage.includes('active.jpg'));assert.ok(!r.assignments.some(([id,v])=>v.includes('/inactive.jpg')));console.log('PASS restores active BG only and opacity, library open',path);
}
