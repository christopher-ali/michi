const C='michi-v2',F=['./','index.html','offline.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const h=new URL(e.request.url).hostname;if(e.request.method!='GET'||/huggingface|hf\.co/.test(h))return;
const net=()=>fetch(e.request).then(r=>{const k=r.clone();if(r.ok)caches.open(C).then(c=>c.put(e.request,k));return r});
e.respondWith(h=='cdn.jsdelivr.net'?caches.match(e.request).then(m=>m||net()):net().catch(()=>caches.match(e.request)))});
