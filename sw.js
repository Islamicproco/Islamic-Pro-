/* Islamic Pro service worker, build 82.
   index.html is fetched from the network first (3.5 s limit) so every launch gets the newest app,
   and falls back to the saved copy when offline. Large data files are saved once and only
   downloaded again if their content changes. */
const VER='82',CORE_C='islamicpro-core-'+VER,BIG_C='islamicpro-big-19d2772c99';
const CORE=["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];
const BIG=["hp-abudawud.txt", "hp-bukhari.txt", "hp-dehlawi.txt", "hp-ibnmajah.txt", "hp-malik.txt", "hp-muslim.txt", "hp-nasai.txt", "hp-tirmidhi.txt", "nmaudio.txt", "nmvoice.txt", "wbwz.txt"];
const fresh=u=>new Request(u,{cache:'reload'});
self.addEventListener('install',e=>{e.waitUntil((async()=>{
 const c=await caches.open(CORE_C);await Promise.all(CORE.filter(u=>u!=='./').map(u=>c.add(fresh(u))));
 const b=await caches.open(BIG_C);
 for(const f of BIG){if(f!=='nmaudio.txt'&&f!=='nmvoice.txt')continue;if(await b.match(f))continue;const old=await caches.match(f);if(old)await b.put(f,old.clone());else try{await b.add(f)}catch(_){}}
 self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.indexOf('islamicpro-')===0&&k!==CORE_C&&k!==BIG_C)await caches.delete(k);await self.clients.claim()})())});
self.addEventListener('message',e=>{if(e.data==='warm')e.waitUntil((async()=>{const b=await caches.open(BIG_C);for(const f of BIG){try{if(await b.match(f))continue;const old=await caches.match(f);if(old)await b.put(f,old.clone());else await b.add(f)}catch(_){}}})())});
const same=(a,b)=>{if(!a||!b)return false;const e1=a.headers.get('etag'),e2=b.headers.get('etag');if(e1&&e2)return e1===e2;const l1=a.headers.get('last-modified'),l2=b.headers.get('last-modified');return !!(l1&&l2&&l1===l2&&a.headers.get('content-length')===b.headers.get('content-length'))};
async function page(e,r){const c=await caches.open(CORE_C);const cached=await c.match('index.html');
 const net=(async()=>{const n=await fetch('index.html',{cache:'no-cache'});if(!n||!n.ok)throw 0;if(!same(cached,n))await c.put('index.html',n.clone());return{n,changed:!same(cached,n)}})();
 const slow=new Promise(res=>setTimeout(()=>res(null),3500));
 try{const w=await Promise.race([net.then(x=>x,()=>null),slow]);
  if(w)return w.n;
  if(cached){e.waitUntil(net.then(x=>{if(x&&x.changed)return self.clients.matchAll().then(l=>l.forEach(c=>c.postMessage({type:'updated'})))}).catch(()=>{}));return cached}
  return (await net).n}catch(_){if(cached)return cached;return new Response('Offline',{status:503})}}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==self.location.origin)return;
 const name=u.pathname.split('/').pop();
 if(r.mode==='navigate'||name===''||name==='index.html'){e.respondWith(page(e,r));return}
 if(BIG.indexOf(name)>-1){e.respondWith((async()=>{const b=await caches.open(BIG_C);const m=await b.match(name);if(m)return m;const old=await caches.match(name);if(old){b.put(name,old.clone());return old}const n=await fetch(r);if(n&&n.ok&&n.type==='basic')b.put(name,n.clone());return n})());return}
 if(CORE.indexOf(name)>-1){e.respondWith((async()=>{const c=await caches.open(CORE_C);const m=await c.match(name);if(m)return m;const n=await fetch(r);if(n&&n.ok&&n.type==='basic')c.put(name,n.clone());return n})());return}
});
