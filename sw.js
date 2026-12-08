/* Greenlab App – instalacija na desktop/telefon i rad bez interneta (8.12.2026).
   Naše strane: uvek prvo internet (najnovija verzija), bez veze poslednja sačuvana.
   Biblioteke sa CDN-a (Firebase, Excel/PDF/Word čitači, OCR i jezici): sačuvaju se pri prvom korišćenju,
   pa čitanje fajlova radi i bez interneta. Podatke (Firebase) čuva i šalje sama baza kad se veza vrati.
   Kretanje robe (porudzbenica/) ima svoj sw.js. */
const C="gl-app-v1",CDN="gl-cdn-v1";
self.addEventListener("install",e=>{self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(self.clients.claim())});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
  if(u.origin===location.origin){
    e.respondWith(fetch(r,{cache:"no-cache"}).then(res=>{if(res.ok&&(r.mode==="navigate"||/\.(png|jpg|js|webmanifest|css)$/.test(u.pathname))){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})
      .catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||(r.mode==="navigate"?caches.match("./",{ignoreSearch:true}):undefined))));return}
  if(/(^|\.)cdn\.jsdelivr\.net$|^www\.gstatic\.com$|^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open(CDN).then(c=>c.match(r).then(x=>x||fetch(r).then(res=>{if(res.ok||res.type==="opaque")c.put(r,res.clone());return res}))))}});
