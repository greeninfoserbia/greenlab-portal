/* Greenlab App – dugme „🔄 Osveži“ u zaglavlju (8.12.2026).
   Klik = učitava najnoviju verziju (bez Ctrl+Shift+R). Kad je objavljena nova verzija
   (verzija.json se razlikuje od <meta name="gl-verzija"> ove strane), dugme postaje crveno:
   „Nova verzija – osveži“. Provera na 3 minuta i kad se aplikacija vrati u prvi plan. */
(function(){
"use strict";
const SRC=(document.currentScript&&document.currentScript.src)||location.href;
const VURL=new URL("../verzija.json",SRC).href;
const mv=document.querySelector('meta[name="gl-verzija"]');const MOJA=mv?mv.content:"";
/* ukloni pomoćni parametar posle osvežavanja */
try{const u=new URL(location.href);if(u.searchParams.has("osv")){u.searchParams.delete("osv");history.replaceState(history.state,"",u.pathname+(u.search||"")+u.hash)}}catch(e){}
const st=document.createElement("style");st.textContent=`.gl-osv{font:inherit;font-size:.8rem;font-weight:600;line-height:1.2;border:1.5px solid #111;background:#fff;color:#111;border-radius:8px;padding:5px 10px;cursor:pointer;white-space:nowrap;min-height:32px}
.gl-osv:hover{border-color:#c8102e;color:#c8102e}.gl-osv.nova{background:#c8102e;border-color:#c8102e;color:#fff;animation:glOsvP 1.6s ease-in-out infinite}
.gl-osv.plut{position:fixed;top:8px;right:8px;z-index:50}@keyframes glOsvP{50%{box-shadow:0 0 0 6px rgba(200,16,46,.25)}}`;document.head.appendChild(st);
function postavi(){if(document.getElementById("glOsv"))return;const b=document.createElement("button");b.id="glOsv";b.type="button";b.className="gl-osv";b.textContent="🔄 Osveži";b.title="Učitaj najnoviju verziju aplikacije";b.addEventListener("click",osvezi);
  const ver=document.querySelector(".gl-ver-h"),sp=document.querySelector(".top .wrap .sp"),hw=document.querySelector("header .w"),tw=document.querySelector(".top .wrap");
  if(ver)ver.after(b);else if(sp)sp.after(b);else if(hw)hw.appendChild(b);else if(tw)tw.appendChild(b);else{b.classList.add("plut");document.body.appendChild(b)}}
async function osvezi(){const b=document.getElementById("glOsv");if(b){b.disabled=true;b.textContent="🔄 Osvežavam…"}
  if(navigator.onLine!==false){
    try{if(navigator.serviceWorker){const R=await navigator.serviceWorker.getRegistrations();await Promise.all(R.map(r=>r.update().catch(()=>{})))}}catch(e){}
    try{if(window.caches){const K=await caches.keys();await Promise.all(K.filter(n=>!/cdn/.test(n)).map(n=>caches.delete(n)))}}catch(e){}}
  window.__glIzlaz=true;const u=new URL(location.href);u.searchParams.set("osv",Date.now().toString(36));location.replace(u.href)}
async function proveri(){if(!MOJA||navigator.onLine===false)return;try{const r=await fetch(VURL+"?t="+Date.now(),{cache:"no-store"});if(!r.ok)return;const j=await r.json();
  const b=document.getElementById("glOsv");if(!b||!j||!j.v||String(j.v)===MOJA||b.classList.contains("nova"))return;
  /* 25.12.2026: objava ne menja svaku stranu – crveno samo ako je baš ova strana na sajtu novija od učitane */
  try{const p=await fetch(location.pathname+"?t="+Date.now(),{cache:"no-store"});if(p.ok){const m=(await p.text()).match(/<meta name="gl-verzija" content="([^"]*)"/);if(m&&m[1]===MOJA)return}}catch(x){}
  {b.classList.add("nova");b.textContent="🔄 Nova verzija – osveži";b.title="Objavljena je nova verzija ("+(j.vreme||"")+"). Kliknite da je učitate."}}catch(e){}}
function start(){postavi();setTimeout(proveri,4000);setInterval(proveri,180000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)proveri()})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
/* zaglavlje se ponekad iscrta ponovo – vrati dugme ako nestane */
setInterval(()=>{if(!document.getElementById("glOsv"))postavi()},5000);
/* Zaštita od slučajnog zatvaranja (9.12.2026): u instaliranoj aplikaciji ✕ u naslovnoj traci prvo pita.
   Prelazak na drugu stranu aplikacije (linkovi, Osveži, odjava) ne pita – postavlja window.__glIzlaz. */
const app=()=>{try{return matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: minimal-ui)").matches||matchMedia("(display-mode: window-controls-overlay)").matches||matchMedia("(display-mode: fullscreen)").matches}catch(e){return false}};
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a[href]");if(!a)return;try{const u=new URL(a.href,location.href);if(u.origin===location.origin&&a.target!=="_blank")window.__glIzlaz=true;setTimeout(()=>{window.__glIzlaz=false},3000)}catch(x){}},true);
/* Isti prozor za sve module (19.12.2026, Vladimir): u instaliranoj aplikaciji na računaru svaki prozor se pri otvaranju
   postavi na istu veličinu i isto mesto – malo manji od ekrana, sa razmakom gore/dole i levo/desno – da se prozori tačno preklapaju.
   Ne radi u običnoj kartici pregledača, na celom ekranu (kiosk) ni na telefonu/tabletu. Sadržaj se pomera klizačem unutar prozora. */
const prozorApp=()=>{try{return matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: minimal-ui)").matches||matchMedia("(display-mode: window-controls-overlay)").matches}catch(e){return false}};
function poravnaj(){try{if(!prozorApp())return;const S=screen,W=S.availWidth,H=S.availHeight;if(W<1000||matchMedia("(pointer: coarse)").matches)return;
  const mx=Math.round(W*.02),my=Math.round(H*.03),L=(S.availLeft||0)+mx,T=(S.availTop||0)+my,w=W-2*mx,h=H-2*my;
  if(Math.abs(screenX-L)>4||Math.abs(screenY-T)>4)window.moveTo(L,T);if(Math.abs(outerWidth-w)>4||Math.abs(outerHeight-h)>4)window.resizeTo(w,h)}catch(e){}}
poravnaj();window.addEventListener("load",()=>setTimeout(poravnaj,150));
window.addEventListener("beforeunload",e=>{if(window.__glIzlaz||!app())return;e.preventDefault();e.returnValue="";return ""});
})();
