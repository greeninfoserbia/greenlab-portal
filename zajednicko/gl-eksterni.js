/* Greenlab App – „💾 Kopiraj podatke na eksterni disk“ (8.12.2026, samo administrator, računar sa Chrome/Edge)
   Kopira ceo C:\GREENLAB APP (dokumenti, noćne kopije baze, arhitektura) na eksterni disk.
   Kopiraju se samo novi i promenjeni fajlovi; na eksternom disku se ništa ne briše.
   Ne kopira se: _PROGRAM\node_modules i kljuc.json (ključ baze ostaje samo na ovom računaru).
   Izvor (C:\GREENLAB APP) je folder povezan u Poslovnoj bazi; odredište se bira jednom i pamti. */
(function(){
"use strict";
const IDB="greenlab-app",PRESKOCI=new Set(["node_modules","kljuc.json",".git"]);
function idb(){return new Promise((ok,ne)=>{const r=indexedDB.open(IDB,1);r.onupgradeneeded=()=>r.result.createObjectStore("h");r.onsuccess=()=>ok(r.result);r.onerror=()=>ne(r.error)})}
async function iGet(k){const d=await idb();return new Promise(ok=>{const t=d.transaction("h").objectStore("h").get(k);t.onsuccess=()=>ok(t.result);t.onerror=()=>ok(null)})}
async function iSet(k,v){const d=await idb();return new Promise(ok=>{const t=d.transaction("h","readwrite");t.objectStore("h").put(v,k);t.oncomplete=()=>ok(true);t.onerror=()=>ok(false)})}
async function dozvola(h){if(!h)return false;try{if(await h.queryPermission({mode:"readwrite"})==="granted")return true;return await h.requestPermission({mode:"readwrite"})==="granted"}catch(e){return false}}
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const mb=b=>(b/1048576).toFixed(1).replace(".",",")+" MB";
const fmt=t=>{const d=new Date(t),p=n=>String(n).padStart(2,"0");return p(d.getDate())+"."+p(d.getMonth()+1)+"."+d.getFullYear()+" u "+p(d.getHours())+":"+p(d.getMinutes())};

const st=document.createElement("style");st.textContent=`
.gle{background:#fff;border:1px solid #e5e5e3;border-radius:10px;padding:8px 12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.gle .t{flex:1;min-width:200px}.gle .op{max-width:330px;font-size:.68rem;line-height:1.3;color:#6b6b6b;text-align:right}.gle .t b{display:block;font-size:.88rem}.gle .t small{color:#6b6b6b;font-size:.8rem;display:block;margin-top:2px}
.gle .pr{height:6px;background:#eee;border-radius:3px;overflow:hidden;margin-top:6px}.gle .pr span{display:block;height:100%;background:#16a34a;width:0;transition:width .2s}
.gle .ok{color:#16a34a}.gle .err{color:#c8102e}.gle .mn{font:inherit;font-size:.75rem;border:0;background:none;text-decoration:underline;color:#555;cursor:pointer;padding:2px}
`;document.head.appendChild(st);

let radi=false,el=null;
function poruka(h,cls){const s=el.querySelector(".st");s.className="st "+(cls||"");s.innerHTML=h}
function napredak(p){const s=el.querySelector(".pr");s.hidden=p==null;if(p!=null)s.firstChild.style.width=Math.round(p*100)+"%"}
function osnovno(){const z=localStorage.getItem("gl_eks_posl");return z?"Poslednji put kopirano "+E(fmt(+z))+".":"Još nije kopirano."}
async function kopirajFolder(od,na,stat,put){for await(const[ime,h]of od.entries()){if(PRESKOCI.has(ime))continue;const p=put?put+" › "+ime:ime;
    if(h.kind==="directory"){const d=await na.getDirectoryHandle(ime,{create:true});await kopirajFolder(h,d,stat,p)}
    else{const f=await h.getFile();stat.ukupno++;stat.mbUk+=f.size;let isti=false;
      try{const g=await(await na.getFileHandle(ime)).getFile();isti=g.size===f.size&&g.lastModified>=f.lastModified}catch(e){}
      if(isti)stat.isto++;else{const w=await(await na.getFileHandle(ime,{create:true})).createWritable();await w.write(f);await w.close();stat.novo++;stat.mbNovo+=f.size}
      if(stat.ukupno%15===0){poruka("Kopiram… "+stat.ukupno+" fajlova · <small>"+E(p)+"</small>");napredak(stat.procena?Math.min(.98,stat.ukupno/stat.procena):null)}}}}
async function prebroj(od){let n=0;for await(const[ime,h]of od.entries()){if(PRESKOCI.has(ime))continue;n+=h.kind==="directory"?await prebroj(h):1}return n}
async function kreni(nov){if(radi)return;radi=true;const b=el.querySelector(".kp");b.disabled=true;
  try{
    /* izvor: C:\GREENLAB APP */
    let izv=await iGet("arhiva");
    if(!izv){poruka("Izaberite folder <b>C:\\GREENLAB APP</b> (izvor kopije).");izv=await showDirectoryPicker({id:"greenlab-app",mode:"readwrite",startIn:"desktop"});await iSet("arhiva",izv)}
    if(!await dozvola(izv)){poruka("Bez dozvole za C:\\GREENLAB APP kopija ne može.","err");return}
    /* odredište: eksterni disk */
    let cilj=nov?null:await iGet("eksterni");
    if(cilj){try{await cilj.queryPermission({mode:"readwrite"});for await(const _ of cilj.keys())break}catch(e){cilj=null;poruka("Eksterni disk nije priključen ili je promenjen. Priključite ga, pa izaberite folder na njemu.","err")}}
    if(!cilj){alert("Izaberite EKSTERNI DISK i na njemu folder za kopiju.\n\nPredlog: na eksternom disku napravite folder „GREENLAB APP KOPIJA“ (dugme „Nova fascikla“ u prozoru), uđite u njega i kliknite „Izaberi fasciklu“.\n\nIzbor se pamti – sledeći put samo kliknete dugme.");
      cilj=await showDirectoryPicker({id:"greenlab-eksterni",mode:"readwrite"});
      if(cilj.name==="GREENLAB APP"&&!confirm("Izabrali ste folder „GREENLAB APP“ – to je verovatno izvor na disku C, a ne eksterni disk.\nNastaviti ipak?"))return;
      await iSet("eksterni",cilj)}
    if(!await dozvola(cilj)){poruka("Bez dozvole za eksterni disk kopija ne može.","err");return}
    poruka("Brojim fajlove…");napredak(0);
    const stat={ukupno:0,isto:0,novo:0,mbUk:0,mbNovo:0,procena:await prebroj(izv)};
    await kopirajFolder(izv,cilj,stat,"");
    localStorage.setItem("gl_eks_posl",String(Date.now()));napredak(1);
    poruka("✓ Gotovo: <b>"+stat.novo+"</b> novih ili promenjenih fajlova ("+mb(stat.mbNovo)+"), "+stat.isto+" već je bilo na disku. Ukupno na disku: "+stat.ukupno+" fajlova, "+mb(stat.mbUk)+". Folder: <b>"+E(cilj.name)+"</b>.","ok");
    setTimeout(()=>napredak(null),1500)}
  catch(e){if(e&&e.name==="AbortError")poruka(osnovno());else poruka("Kopiranje nije uspelo: "+E(e&&e.message||e)+". Proverite da je disk priključen i pokušajte ponovo.","err");napredak(null)}
  finally{radi=false;b.disabled=false}}
function postavi(kontejner){if(!kontejner)return;el=kontejner;
  if(!window.showDirectoryPicker){el.innerHTML='<div class="gle"><div class="t"><b>💾 Kopija na eksterni disk</b><small>Radi samo na računaru, u Chrome-u ili Edge-u.</small></div></div>';return}
  el.innerHTML='<div class="gle"><div class="t"><b>💾 Kopija na eksterni disk</b><small class="st">'+osnovno()+'</small><div class="pr" hidden><span></span></div></div><small class="op">Ceo C:\\GREENLAB APP: dokumenti, kopije baze (svako veče u 22:00) i arhitektura. Kopiraju se samo novi i promenjeni fajlovi.</small><div style="display:grid;gap:2px;justify-items:end"><button class="btn pri kp" type="button" style="min-height:30px;padding:4px 12px;font-size:.8rem">💾 Kopiraj podatke</button><button class="mn" type="button">izaberi drugi disk / folder</button></div></div>';
  el.querySelector(".kp").onclick=()=>kreni(false);el.querySelector(".mn").onclick=()=>kreni(true)}
window.GLEks={postavi};
})();
