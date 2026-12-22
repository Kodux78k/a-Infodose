const CACHE='infodose-uno-pwa-d7-rubi-v2';
const PATHS=['./index.html','./manifest.webmanifest','./perfis.css','./perfis.js','./symbolbar-uno.js','./symbolbar-uno.css','./rubiuno-backdrop.js','./rubiuno-backdrop.css','./uno-ancoras.json','./perfis-51.json','./icon-192.png','./icon-512.png','./maskable-512.png'];
const pathURLs=PATHS.map(p=>new URL(p,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PATHS))));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==self.location.origin || !u.href.startsWith(self.registration.scope))return;
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request).catch(()=>caches.match(new URL('./index.html',self.registration.scope).href)));return;
  }
  if(pathURLs.includes(u.href))e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)));
});
