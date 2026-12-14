const V='islamicpro-web-v75';
const CORE=["index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "nmaudio.txt"];
const BIG=["hp-abudawud.txt", "hp-bukhari.txt", "hp-dehlawi.txt", "hp-ibnmajah.txt", "hp-malik.txt", "hp-muslim.txt", "hp-nasai.txt", "hp-tirmidhi.txt"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V&&k.indexOf('islamicpro-web-')===0)await caches.delete(k);await self.clients.claim()})())});
self.addEventListener('message',e=>{if(e.data==='warm')e.waitUntil((async()=>{const c=await caches.open(V);for(const f of BIG){try{if(!(await c.match(f)))await c.add(f)}catch(_){}}})())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==self.location.origin)return;
e.respondWith((async()=>{const c=await caches.open(V);const m=await c.match(r.mode==='navigate'?'index.html':r,{ignoreSearch:true});if(m)return m;
try{const n=await fetch(r);if(n&&n.ok&&n.type==='basic'){const name=u.pathname.split('/').pop();if(CORE.indexOf(name)>-1||BIG.indexOf(name)>-1)c.put(r,n.clone())}return n}
catch(err){if(r.mode==='navigate'){const x=await c.match('index.html');if(x)return x}return new Response('Offline',{status:503})}})())});
