const CACHE='kchat-bllue-katex-d7-shell-v1';
const scope=self.registration.scope;
const SHELL=['./index.html','./manifest.webmanifest','../pwa-infodose-rubiuno-d7/icon-192.png','../pwa-infodose-rubiuno-d7/icon-512.png','../pwa-infodose-rubiuno-d7/maskable-512.png'].map(x=>new URL(x,scope).href);
const CDN=new Set(["https://cdn.jsdelivr.net/npm/katex@0.19.1/dist/katex.min.js","https://cdn.jsdelivr.net/npm/katex@0.19.1/dist/katex.css","https://cdn.jsdelivr.net/npm/marked@15.0.12/marked.min.js", "https://cdn.jsdelivr.net/npm/dompurify@3.2.7/dist/purify.min.js", "https://cdn.jsdelivr.net/npm/highlight.js@11.10.0/build/highlight.min.js", "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js", "https://cdn.jsdelivr.net/npm/particles.js@2.0.0/particles.min.js", "https://fonts.googleapis.com/css2?family=Montserrat:wght@200;400;600;900&family=JetBrains+Mono:wght@400;700&display=swap"]);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL))));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 if(r.mode==='navigate'&&u.href.startsWith(scope)){e.respondWith(fetch(r).then(x=>{if(!x.ok)throw Error('offline');return x}).catch(()=>caches.match(SHELL[0])));return}
 if(!SHELL.includes(u.href)&&!(CDN.has(u.href)&&['script','style'].includes(r.destination)))return;
 e.respondWith((async()=>{const c=await caches.open(CACHE);try{const x=await fetch(r);if(x.ok||x.type==='opaque')await c.put(r,x.clone());return x}catch(err){const saved=await c.match(r);if(saved)return saved;throw err}})());
});
