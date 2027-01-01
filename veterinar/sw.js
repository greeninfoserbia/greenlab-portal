/* GreenHerd Veterinar (29.12. i 31.12.2026): aplikacija se otvara odmah iz memorije telefona (radi bez interneta),
   stranica se sa internetom uvek uzima nova (31.12.), bez interneta iz memorije. Plan (podaci) čuva sama baza na telefonu. */
const C="vet-v24",CDN="vet-cdn-v1",ST="vet-stanje";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["./","./index.html","./manifest.webmanifest"].map(p=>new Request(p,{cache:"reload"}))).catch(()=>{})))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(K=>Promise.all(K.filter(k=>k!==C&&k!==CDN&&k!==ST).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 /* 31.12.2026 Vladimir: „meni se ništa ne menja u aplikaciji“ – stranica se uzima prvo sa mreže (do 4 s), pa iz memorije; ostalo kao do sada */
 if(u.origin===location.origin&&(r.mode==="navigate"||/\/(index\.html)?$/.test(u.pathname))){e.respondWith(caches.open(C).then(c=>{const iz=()=>c.match(r,{ignoreSearch:true}).then(x=>x||c.match("./index.html"));return Promise.race([fetch(r,{cache:"no-store"}).then(res=>{if(res.ok)c.put("./index.html",res.clone());return res}),new Promise((_,n)=>setTimeout(()=>n(0),4000))]).catch(()=>iz().then(x=>x||fetch(r)))}));return}
 if(u.origin===location.origin){e.respondWith(caches.open(C).then(c=>c.match(r,{ignoreSearch:true}).then(x=>{const mrez=fetch(r,{cache:"no-cache"}).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>x);return x||mrez})));return}
 if(u.hostname==="www.gstatic.com"){e.respondWith(caches.open(CDN).then(c=>c.match(r).then(x=>x||fetch(r).then(res=>{if(res.ok||res.type==="opaque")c.put(r,res.clone());return res}))))}});

/* Green Alert (31.12.2026, Vladimir: „lampica na telefonu koja signalizira da ima upozorenja za današnji dan“):
   aplikacija pri svakom otvaranju ostavi broj poslova po danu; telefon povremeno probudi aplikaciju u pozadini (periodična sinhronizacija),
   pa se na ikonici vidi broj poslova za danas (sa onima koji kasne), a jednom dnevno stiže obaveštenje. */
const dan0=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
async function proveri(){try{const c=await caches.open(ST),r=await c.match("./__danas.json");if(!r)return;const j=await r.json(),t=dan0();let n=0,dn=0;
 for(const k in j.po||{}){if(k<=t)n+=j.po[k];if(k===t)dn+=j.po[k]}
 try{if(self.navigator.setAppBadge){if(n)await self.navigator.setAppBadge(n);else await self.navigator.clearAppBadge()}}catch(e){}
 if(!n||typeof Notification==="undefined"||Notification.permission!=="granted")return;const o=await c.match("./__obav.txt"),last=o?await o.text():"";if(last===t)return;
 await self.registration.showNotification("Green Alert – danas "+n+(n===1?" posao":" poslova"),{body:(n-dn?"Kasni: "+(n-dn)+" · ":"")+"Za danas: "+dn+(j.farma?" · "+j.farma:""),icon:"../img/greenalert-logo/greenalert-192.png",tag:"gh-danas",renotify:true});
 await c.put("./__obav.txt",new Response(t))}catch(e){}}
self.addEventListener("periodicsync",e=>{if(e.tag==="gh-danas")e.waitUntil(proveri())});
self.addEventListener("message",e=>{if(e.data==="proveri")e.waitUntil(proveri())});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(L=>L.length?L[0].focus():clients.openWindow("./")))});
