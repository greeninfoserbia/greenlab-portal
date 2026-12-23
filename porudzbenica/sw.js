/* Greenlab – Kretanje robe / Markice: instalacija kao aplikacije i rad BEZ INTERNETA.
   22.12.2026 Vladimir: „ceo program na računaru“ – svaki deo programa (i Firebase biblioteke) čuva se na računaru.
   Uvek prvo internet (najnovija verzija); ako veze nema ili je spora (preko 4 s) – sačuvana verzija sa računara.
   Podaci (Firebase baza) ne prolaze kroz ovo – njih čuva sama baza na računaru (enablePersistence). */
const C="kr-v2";
const SPOLJNI=/^https:\/\/(www\.gstatic\.com\/firebasejs\/|unpkg\.com\/leaflet@)/;
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["./","./?modul=markice","manifest.webmanifest","ikona-192.png","ikona-512.png"]).catch(()=>{})))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(K=>Promise.all(K.filter(k=>k!==C&&k.startsWith("kr-")).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const saVremenom=(p,ms)=>new Promise((ok,ne)=>{const t=setTimeout(()=>ne(new Error("sporo")),ms);p.then(r=>{clearTimeout(t);ok(r)},x=>{clearTimeout(t);ne(x)})});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
  const nas=u.origin===location.origin,spolj=SPOLJNI.test(r.url);if(!nas&&!spolj)return;
  if(nas&&/verzija\.json$/.test(u.pathname))return; /* provera nove verzije uvek ide na internet */
  const cuvaj=r.mode==="navigate"||spolj||/\.(png|jpe?g|svg|js|css|webmanifest|woff2?)$/.test(u.pathname);
  /* preuzimanje se ne prekida posle 4 s – nova verzija se sačuva u pozadini, a odmah se prikazuje sačuvana */
  const p=fetch(r,nas?{cache:"no-cache"}:{}).then(res=>{if(cuvaj&&(res.ok||res.type==="opaque")){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}return res});
  e.waitUntil(p.catch(()=>{}));
  e.respondWith(saVremenom(p,4000)
    .catch(()=>caches.match(r).then(x=>x||(r.mode==="navigate"?caches.match(r,{ignoreSearch:true}).then(y=>y||caches.match("./")):caches.match(r,{ignoreSearch:true})))));
});
