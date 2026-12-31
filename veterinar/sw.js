/* GreenHerd Veterinar (29.12. i 31.12.2026): aplikacija se otvara odmah iz memorije telefona (radi bez interneta),
   a nova verzija se preuzima u pozadini kad ima interneta. Plan (podaci) čuva sama baza na telefonu. */
const C="vet-v2",CDN="vet-cdn-v1";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["./","./index.html","./manifest.webmanifest"]).catch(()=>{})))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(K=>Promise.all(K.filter(k=>k!==C&&k!==CDN).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 if(u.origin===location.origin){e.respondWith(caches.open(C).then(c=>c.match(r,{ignoreSearch:true}).then(x=>{const mrez=fetch(r,{cache:"no-cache"}).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>x);return x||mrez})));return}
 if(u.hostname==="www.gstatic.com"){e.respondWith(caches.open(CDN).then(c=>c.match(r).then(x=>x||fetch(r).then(res=>{if(res.ok||res.type==="opaque")c.put(r,res.clone());return res}))))}});
