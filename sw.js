// Bei Änderungen an der App die Nummer erhöhen.
const V='satt-7',F=['./','index.html','style.css','data.js','extra.js','units.js','ai.js','sport.js','say.js','week.js','app.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','lib/zxing.js','lib/zxing_reader.wasm'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('satt-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
