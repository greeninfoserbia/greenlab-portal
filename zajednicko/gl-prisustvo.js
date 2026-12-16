/* Greenlab App – prijave zaposlenih (8.12.2026)
   Svaki zaposleni (ne klijent) dok je aplikacija otvorena šalje „znak života“ na 3 min u kolekciju prijave/{sesija}:
   {mejl, ime, uredjaj, modul, od, do, kraj}. Jedna sesija = neprekidan rad na jednom uređaju (pauza > 10 min = nova sesija).
   Na mreži = poslednji znak pre manje od 7 min i aplikacija nije zatvorena.
   Administrator: početna strana „🟢 Ko je sada u aplikaciji“ (GLP.uzivo) i Podešavanja „Prijave zaposlenih“ (GLP.podesavanja). */
(function(){
"use strict";
if(!window.firebase||!firebase.apps||!firebase.apps.length)return;
const db=firebase.firestore(),auth=firebase.auth();
const KORAK=180e3,PRAG=7*60e3,PAUZA=10*60e3; /* 16.12.2026: znak na 3 min (bilo 90 s) – upola manje upisa i čitanja */
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const p2=n=>String(n).padStart(2,"0");
const vr=t=>{const d=new Date(t);return p2(d.getHours())+":"+p2(d.getMinutes())};
const dat=t=>{const d=new Date(t);return p2(d.getDate())+"."+p2(d.getMonth()+1)+"."};
const danasPoc=()=>{const d=new Date();d.setHours(0,0,0,0);return d.getTime()};
const traj=ms=>{const m=Math.max(0,Math.round(ms/60e3));return m<60?m+" min":Math.floor(m/60)+" h "+p2(m%60)+" min"};
function modul(){const p=location.pathname;return /\/porudzbenica\//.test(p)?"Kretanje robe":/\/poslovna\//.test(p)?"Poslovna baza":/\/narucivanje\//.test(p)?"":"Početna"}
function uredjaj(){const u=navigator.userAgent||"";const tab=/iPad|Tablet/i.test(u)||(/Android/i.test(u)&&!/Mobile/i.test(u))||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1);
  const tel=!tab&&/Mobi|iPhone|Android/i.test(u);const os=/Windows/.test(u)?"Windows":/Android/.test(u)?"Android":/iPhone|iPad|Mac/.test(u)?"Apple":/Linux/.test(u)?"Linux":"";
  const br=/Edg\//.test(u)?"Edge":/Chrome\//.test(u)?"Chrome":/Firefox\//.test(u)?"Firefox":/Safari\//.test(u)?"Safari":"";
  const app=(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)?"aplikacija":br;
  return (tab?"Tablet":tel?"Telefon":"Računar")+(os?" · "+os:"")+(app?" · "+app:"")}
let ja=null,tm=null;
function sesija(nova){let L=null;try{L=JSON.parse(localStorage.getItem("gl_ses")||"null")}catch(e){}const t=Date.now();
  if(nova||!L||L.mejl!==ja.mejl||t-L.do>PAUZA)L={id:ja.mejl.replace(/[^a-z0-9]/g,"_")+"_"+t.toString(36),mejl:ja.mejl,od:t,nova:true};else L.nova=false;
  L.do=t;try{localStorage.setItem("gl_ses",JSON.stringify({id:L.id,mejl:L.mejl,od:L.od,do:L.do}))}catch(e){}return L}
function puls(){if(!ja)return;const L=sesija(false);const md=modul();
  const d={mejl:ja.mejl,ime:ja.ime,uredjaj:uredjaj(),do:L.do,kraj:false};if(md)d.modul=md;if(L.nova)d.od=L.od;
  db.doc("prijave/"+L.id).set(d,{merge:true}).catch(()=>{})}
function kraj(){if(!ja)return;let L=null;try{L=JSON.parse(localStorage.getItem("gl_ses")||"null")}catch(e){}if(!L||L.mejl!==ja.mejl)return;
  const t=Date.now();try{localStorage.setItem("gl_ses",JSON.stringify({...L,do:t}))}catch(e){}db.doc("prijave/"+L.id).set({do:t,kraj:true},{merge:true}).catch(()=>{})}
async function odjava(){if(!ja)return;kraj();try{localStorage.removeItem("gl_ses")}catch(e){}ja=null;clearInterval(tm);await new Promise(r=>setTimeout(r,400))}
auth.onAuthStateChanged(async u=>{clearInterval(tm);if(!u){ja=null;return}const m=String(u.email||"").toLowerCase();if(!m)return;
  let d=null;try{const s=await db.doc("dozvoljeni/"+m).get();d=s.exists?s.data():null}catch(e){}
  if(!d||d.uloga==="klijent")return;ja={mejl:m,ime:d.ime||m.split("@")[0],admin:d.uloga==="admin"};
  puls();tm=setInterval(puls,KORAK)});
document.addEventListener("visibilitychange",()=>{if(!document.hidden)puls()});
addEventListener("pagehide",kraj);

/* ---------- prikaz (administrator) ---------- */
const st=document.createElement("style");st.textContent=`
.glp-u{display:flex;flex-wrap:wrap;gap:8px}
.glp-c{display:inline-flex;align-items:center;gap:8px;background:#fff;border:1px solid #e5e5e3;border-radius:999px;padding:6px 13px 6px 10px;font-size:.84rem}
.glp-c small{color:#6b6b6b;font-size:.74rem}
.glp-l{width:11px;height:11px;border-radius:50%;background:#bdbdbd;flex:none}
.glp-l.on{background:#16a34a;box-shadow:0 0 0 0 rgba(22,163,74,.6);animation:glpS 1.8s ease-out infinite}
@keyframes glpS{0%{box-shadow:0 0 0 0 rgba(22,163,74,.55)}70%{box-shadow:0 0 0 8px rgba(22,163,74,0)}100%{box-shadow:0 0 0 0 rgba(22,163,74,0)}}
.glp-c.off{opacity:.75}
.glp-t{width:100%;border-collapse:collapse;font-size:.84rem}.glp-t th,.glp-t td{text-align:left;padding:6px 8px;border-bottom:1px solid #eee;vertical-align:top}
.glp-t th{font-size:.7rem;text-transform:uppercase;letter-spacing:.06em;color:#666;font-weight:700}
.glp-f{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:4px 0 10px}.glp-f select{font:inherit;padding:6px 8px;border-radius:8px;border:1px solid #ccc}
`;document.head.appendChild(st);
function grupisi(S){const t=Date.now(),P={};S.forEach(s=>{const on=!s.kraj&&t-s.do<PRAG;const p=P[s.mejl]=P[s.mejl]||{mejl:s.mejl,ime:s.ime,on:false,do:0,od:Infinity,gde:""};
  if(on&&(!p.on||s.do>p.do)){p.gde=(s.modul||"")+(s.uredjaj?" · "+s.uredjaj.split(" · ")[0]:"")}p.on=p.on||on;if(s.do>p.do){p.do=s.do;if(!p.on)p.gde=(s.modul||"")+(s.uredjaj?" · "+s.uredjaj.split(" · ")[0]:"")}if(s.od<p.od)p.od=s.od;if(s.ime)p.ime=s.ime});
  return Object.values(P).sort((a,b)=>(b.on-a.on)||b.do-a.do)}
let uzUn=null;
function uzivo(el){if(!el)return;if(uzUn)uzUn();let S=[];
  const crtaj=()=>{const P=grupisi(S),dp=danasPoc();const on=P.filter(p=>p.on),bili=P.filter(p=>!p.on&&p.do>=dp);
    el.innerHTML=(P.length?'<div class="glp-u">'+on.map(p=>'<span class="glp-c" title="'+E(p.mejl)+'"><i class="glp-l on"></i><b>'+E(p.ime)+'</b><small>'+E(p.gde)+' · od '+vr(p.od)+'</small></span>').join("")
      +bili.map(p=>'<span class="glp-c off" title="'+E(p.mejl)+'"><i class="glp-l"></i>'+E(p.ime)+'<small>bio do '+vr(p.do)+'</small></span>').join("")+'</div>':'')
      +(!on.length?'<p style="margin:6px 0 0;color:#6b6b6b;font-size:.82rem">Trenutno niko nije u aplikaciji.</p>':'')};
  const sub=()=>{if(uzUn)uzUn();uzUn=db.collection("prijave").where("do",">=",Date.now()-14*3600e3).onSnapshot(q=>{S=q.docs.map(d=>d.data());crtaj()},e=>{el.innerHTML='<p style="color:#c8102e;font-size:.82rem">Prijave se ne mogu učitati ('+E(e.code||"greška")+').</p>'})};
  sub();setInterval(crtaj,30e3);setInterval(sub,3600e3)}
const harm=()=>{try{if(typeof window.podHarm==="function")window.podHarm()}catch(e){}}; /* 10.12.2026: odeljak se otvara i zatvara kao ostali u Podešavanjima */
let pdPer="7",pdKo="",pdS=null,pdT=0;
async function podesavanja(){const m=document.getElementById("main");if(!m)return;let box=document.getElementById("glpPod");
  if(!box){box=document.createElement("div");box.className="sec";box.id="glpPod";const nal=[...m.querySelectorAll(".sec h3")].find(h=>/^Nalog/.test(h.textContent.trim()));(nal?nal.closest(".sec"):null)?nal.closest(".sec").before(box):m.appendChild(box)}
  if(!pdS||Date.now()-pdT>60e3){box.innerHTML='<h3>🟢 Prijave zaposlenih</h3><p class="note">Učitavam…</p>';harm();
    try{const od=Date.now()-(+pdPer)*864e5;const q=await db.collection("prijave").where("od",">=",od).orderBy("od","desc").limit(1000).get();pdS=q.docs.map(d=>d.data());pdT=Date.now()}
    catch(e){box.innerHTML='<h3>🟢 Prijave zaposlenih</h3><p class="note" style="color:#c8102e">Nije učitano ('+E(e.code||"greška")+').</p>';harm();return}}
  const t=Date.now(),ljudi=[...new Map(pdS.map(s=>[s.mejl,s.ime||s.mejl])).entries()].sort((a,b)=>String(a[1]).localeCompare(String(b[1]),"sr"));
  const L=pdS.filter(s=>!pdKo||s.mejl===pdKo);
  box.innerHTML='<h3>🟢 Prijave zaposlenih <small>ko je kada ušao u aplikaciju i kada izašao</small></h3>'
   +'<div class="glp-f"><select id="glpPer"><option value="1">danas i juče</option><option value="7">poslednjih 7 dana</option><option value="30">poslednjih 30 dana</option></select><select id="glpKo"><option value="">svi zaposleni</option>'+ljudi.map(([m,n])=>'<option value="'+E(m)+'">'+E(n)+'</option>').join("")+'</select><button class="btn sitno" id="glpOsv" type="button">Osveži</button></div>'
   +(L.length?'<div style="overflow-x:auto"><table class="glp-t"><thead><tr><th>Zaposleni</th><th>Uređaj</th><th>Modul</th><th>Prijavio se</th><th>Izašao</th><th>Trajanje</th></tr></thead><tbody>'
     +L.map(s=>{const on=!s.kraj&&t-s.do<PRAG;return'<tr><td><b>'+E(s.ime||s.mejl)+'</b></td><td>'+E(s.uredjaj||"")+'</td><td>'+E(s.modul||"")+'</td><td>'+dat(s.od)+' '+vr(s.od)+'</td><td>'+(on?'<span style="color:#16a34a;font-weight:700">● radi sada</span>':dat(s.do)+' '+vr(s.do)+(s.kraj?'':' <small class="note" title="Aplikacija nije zatvorena dugmetom ili prozorom – ovo je poslednji znak života">(prekid)</small>'))+'</td><td>'+traj((on?t:s.do)-s.od)+'</td></tr>'}).join("")+'</tbody></table></div>'
     :'<p class="note">Nema prijava za izabrani period.</p>')
   +'<p class="note" style="margin:6px 0 0">Beleže se samo zaposleni, ne klijenti. Nova prijava se računa kad je aplikacija bila zatvorena ili neaktivna duže od 10 minuta.</p>';
  harm();box.querySelector("#glpPer").value=pdPer;box.querySelector("#glpKo").value=pdKo;
  box.querySelector("#glpPer").onchange=e=>{pdPer=e.target.value;pdS=null;podesavanja()};box.querySelector("#glpKo").onchange=e=>{pdKo=e.target.value;podesavanja()};box.querySelector("#glpOsv").onclick=()=>{pdS=null;podesavanja()}}
window.GLP={uzivo,podesavanja,odjava};
})();
