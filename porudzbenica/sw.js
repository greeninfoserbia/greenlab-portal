/* Greenlab – Kretanje robe: omogućava instalaciju kao aplikacije.
   Uvek prvo internet (najnovija verzija), a bez veze poslednja sačuvana strana.
   Podaci (Firebase) ne prolaze kroz ovo. */
const C="kr-v1";
self.addEventListener("install",e=>{self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(self.clients.claim())});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  e.respondWith(fetch(r,{cache:"no-cache"}).then(res=>{if(res.ok&&(r.mode==="navigate"||/\.(png|js|webmanifest)$/.test(u.pathname))){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(x=>x||(r.mode==="navigate"?caches.match("./"):undefined))))});
