/* Greenlab App · Poslovna baza · kartica „Unos podataka“ (8.12.2026)
   Ubaciš fajl → program sam prepozna vrstu, pročita podatke i upiše ih; original sačuva u C:\GREENLAB APP.
   Nejasan fajl → pitanje „U obradu“ / „Zanemari“. Samo administrator (Poslovna baza je samo za administratora). */
(function(){
"use strict";
const G=window.GLC,$=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const f2=n=>n==null||n===""||isNaN(n)?"–":Number(n).toLocaleString("sr-Latn-RS",{minimumFractionDigits:2,maximumFractionDigits:2});
const f0=n=>n==null||isNaN(n)?"–":Math.round(n).toLocaleString("sr-Latn-RS");
const danas=()=>G.datumIso(new Date());
const MES=["januar","februar","mart","april","maj","jun","jul","avgust","septembar","oktobar","novembar","decembar"];
const mesNaz=m=>m?MES[+m.slice(5,7)-1]+" "+m.slice(0,4):"";
const pretMes=m=>{let g=+m.slice(0,4),me=+m.slice(5,7)-1;if(!me){g--;me=12}return g+"-"+String(me).padStart(2,"0")};
const U={lista:[],ucitano:false,obrada:[],fajlovi:{},f:{vrsta:"",mesec:"",q:""},mesec:danas().slice(0,7),ar:{st:"?"},radi:false};
let db,auth,toast;

const CSS=`#unos{margin:14px 0 40px}#unos .card h3 small{font-weight:400;color:var(--mut);font-size:.82rem}
.u-ar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-radius:10px;padding:10px 14px;margin-bottom:12px;font-size:.92rem}
.u-ar.ok{background:#e8f5e9;color:#1b5e20}.u-ar.ne{background:#fff3cd;color:#5c3d00}.u-ar.siv{background:#f1f1f0;color:#555}
.u-drop{display:block;border:2px dashed #9aa39a;border-radius:10px;background:#fff;padding:8px 12px;text-align:left;cursor:pointer;transition:.15s;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.u-drop.na{border-color:var(--red);background:#fff5f6}.u-drop b{font-size:1rem}.u-drop p{display:inline;margin:0 0 0 8px;color:var(--mut);font-size:.85rem}
.u-ob{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:6px}.u-ob li{background:#fff;border:1px solid var(--line);border-left:5px solid #bbb;border-radius:9px;padding:8px 12px;font-size:.9rem;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.u-ob li.ok{border-left-color:#2e7d32}.u-ob li.nej{border-left-color:#e0a800;background:#fffaf0}.u-ob li.gr{border-left-color:var(--red)}.u-ob li.dup,.u-ob li.zan{opacity:.65}
.u-ob .im{font-weight:600;word-break:break-all}.u-ob .st{color:var(--mut)}.u-ob .bt{margin-left:auto;display:flex;gap:6px}
.u-b{font:inherit;font-weight:600;font-size:.88rem;border-radius:8px;padding:6px 12px;border:1.5px solid var(--g);background:#fff;color:var(--g);cursor:pointer}.u-b.pri{background:var(--g);color:#fff}.u-b.cr{border-color:var(--red);color:var(--red)}
.u-pl{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px}.u-pl button{font:inherit;text-align:left;background:#fff;border:1.5px solid var(--line);border-radius:10px;padding:9px 11px;cursor:pointer}
.u-pl button b{display:block;font-size:.92rem}.u-pl button span{display:block;font-size:.78rem;color:var(--mut)}.u-pl button.kasni{border-color:var(--red);background:#fff5f6}.u-pl button.kasni span.k{color:var(--red);font-weight:600}
.u-pl button[aria-pressed=true]{outline:2.5px solid var(--g)}.u-gr{font-size:.8rem;font-weight:700;letter-spacing:.06em;color:var(--mut);margin:10px 0 6px;text-transform:uppercase}
.u-fl{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px}.u-fl select,.u-fl input{font:inherit;padding:7px 9px;border:1.5px solid #c8cfc6;border-radius:8px}
.u-st{display:inline-block;font-size:.75rem;font-weight:700;border-radius:6px;padding:1px 7px}.u-st.ok{background:#e8f5e9;color:#1b5e20}.u-st.nej{background:#fff3cd;color:#7a5b00}
#unos tr.kl{cursor:pointer}#unos tr.kl:hover td{background:#f6f8f5}
.u-mod{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:20;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 10px}
.u-mod>div{background:#fff;border-radius:14px;max-width:880px;width:100%;padding:18px 20px;box-shadow:0 8px 30px rgba(0,0,0,.3)}
.u-mod h3{margin:0 0 4px}.u-pol{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin:12px 0}
.u-pol label{display:grid;gap:3px;font-size:.82rem;color:var(--mut);font-weight:600}.u-pol input,.u-pol select{font:inherit;font-size:.95rem;color:var(--ink);padding:8px 9px;border:1.5px solid #c8cfc6;border-radius:8px}
.u-pol input.fali{border-color:#e0a800;background:#fffaf0}.u-raz{background:#fff3cd;color:#5c3d00;border-radius:9px;padding:8px 12px;font-size:.9rem}
.u-tb{overflow:auto;max-height:340px;border:1px solid var(--line);border-radius:8px}.u-tb table{border-collapse:collapse;font-size:.8rem}.u-tb td,.u-tb th{border-bottom:1px solid #eee;padding:3px 6px;white-space:nowrap}.u-tb th{background:#f4f4f2;position:sticky;top:0}
.u-tb select{font:inherit;font-size:.78rem;padding:2px}.u-dno{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.u-dno .sp{flex:1}
.u-txt{white-space:pre-wrap;font-size:.78rem;max-height:220px;overflow:auto;background:#f7f7f5;border-radius:8px;padding:8px}`;

/* ---------- podaci ---------- */
function slusaj(){if(U.ucitano)return;U.ucitano=true;
  db.collection("unos").onSnapshot(s=>{U.lista=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>String(b.datum||"").localeCompare(String(a.datum||""))||(b.vreme||0)-(a.vreme||0));if(aktivna())render();if(U.cb)U.cb(U.lista)},
   e=>{U.greska=e.code==="permission-denied"?"Baza ne dozvoljava čitanje unetih dokumenata (pravila).":"Greška: "+(e.code||e.message);if(aktivna())render()})}
const aktivna=()=>!$("#unos").hidden;
const cist=o=>{const r={};Object.keys(o).forEach(k=>{if(o[k]!==undefined&&!(typeof o[k]==="number"&&isNaN(o[k])))r[k]=o[k]});return r};

/* ---------- prikaz ---------- */
async function render(){const el=$("#unos");if(!el)return;U.ar=await G.arhivaStanje();
  const fok=document.activeElement&&document.activeElement.id;
  el.innerHTML=podsetnikHtml()+arHtml()+`<div class="card">
   <label class="u-drop" id="uDrop" tabindex="0"><b>📥 Prevuci fajlove ovde</b><p>ili klikni · PDF, Excel, Word, slike · više odjednom</p><input type="file" id="uFile" multiple hidden></label>
   ${U.obrada.length?`<ul class="u-ob">${U.obrada.map(obHtml).join("")}</ul>${U.obrada.some(x=>["ok","dup","zan","gr"].includes(x.st))?'<p style="margin:8px 0 0"><button class="u-b" data-u="ocisti">Skloni završene sa spiska</button></p>':""}`:""}</div>
   ${cekaHtml()}${plociceHtml()}${obracunHtml()}${listaHtml()}`;
  if(fok&&document.getElementById(fok)){const x=document.getElementById(fok);x.focus();if(x.setSelectionRange&&x.value)x.setSelectionRange(x.value.length,x.value.length)}}
function arHtml(){const a=U.ar;
  if(a.st==="ok")return `<div class="u-ar ok">📁 Originali se čuvaju u folderu <b>${esc(a.ime)}</b> (po vrsti, godini i mesecu). <span style="flex:1"></span><button class="u-b" data-u="arnovi">Promeni folder</button></div>`;
  if(a.st==="nema-podrske")return `<div class="u-ar siv">ℹ Na ovom uređaju se upisuju samo podaci, bez originala. Originali se čuvaju kada unosite sa računara u Chrome-u ili Edge-u (folder C:\\GREENLAB APP).</div>`;
  if(a.st==="treba-dozvola")return `<div class="u-ar ne">📁 Treba dozvola za folder <b>${esc(a.ime)}</b> da bi se sačuvali originali. <span style="flex:1"></span><button class="u-b pri" data-u="arpovezi">Dozvoli pristup</button></div>`;
  if(a.st==="nije-izabran")return `<div class="u-ar ne">📁 Povežite folder <b>C:\\GREENLAB APP</b> – samo jednom. Tu se čuvaju originali (PDF, slike, Excel). <span style="flex:1"></span><button class="u-b pri" data-u="arpovezi">Poveži folder</button></div>`;
  return ""}
function obHtml(x,i){const v=G.VR[x.rez?.vrsta];const cls={ok:"ok",nej:"nej",gr:"gr",dup:"dup",zan:"zan"}[x.st]||"";
  let st=esc(x.poruka||"");let bt="";
  if(x.st==="nej")bt=`<span class="bt"><button class="u-b pri" data-u="uobradu" data-i="${i}">U obradu</button><button class="u-b" data-u="zanemari" data-i="${i}">Zanemari</button></span>`;
  if(x.st==="ok"&&x.id)bt=`<span class="bt"><button class="u-b" data-u="otvori" data-id="${esc(x.id)}">Pogledaj / ispravi</button></span>`;
  return `<li class="${cls}"><span class="im">${x.st==="nej"?"⚠ Nejasan fajl: ":""}${esc(x.ime)}</span><span class="st">${v&&x.st!=="nej"?"<b>"+esc(v.naziv)+"</b> · ":""}${st}</span>${bt}</li>`}
function cekaHtml(){const L=U.lista.filter(d=>d.status==="nejasno");if(!L.length)return"";
  return `<div class="card" style="border-left:5px solid #e0a800"><h3>⚠ Čeka obradu <small>${L.length} · nejasni fajlovi poslati u obradu – otvorite, dopunite i potvrdite</small></h3><table class="gt"><tbody>${L.map(d=>`<tr class="kl" data-u="otvori" data-id="${esc(d.id)}"><td>${esc(d.ime)}</td><td>${esc(G.VR[d.vrsta]?.naziv||"vrsta nije poznata")}</td><td class="note">${esc(d.razlog||"")}</td></tr>`).join("")}</tbody></table></div>`}
/* podsetnik: šta fali od dokumenata (mesečni rok 10. u mesecu, rupe u brojevima izvoda, nejasni) */
function podsetnik(){const d=danas(),m=d.slice(0,7),pm=pretMes(m),dan=+d.slice(8,10),god=d.slice(0,4),P=[];
  const rok=dan>10?"kasni":"rok 10. "+MES[+m.slice(5,7)-1];
  /* 12.12.2026: KUF, KIF, promet po artiklima/klijentima i plate više se ne traže – izveštaji se pune iz SEF-a i izvoda; fiskalni nisu obavezni svaki mesec */
  if(U.dugNed===undefined){U.dugNed=null;db.doc("poslovna/dugovanja").get().then(x=>{U.dugNed=x.exists?String(x.data().nedostaju||""):null;if(aktivna())render()}).catch(()=>{})}
  ["ulazni"].forEach(v=>{if(!poslednji(v).some(x=>x.mesec===pm))P.push({k:dan>10,t:G.VR[v].naziv+" za "+mesNaz(pm)+" – nijedan nije unet",r:rok,v})});
  ["izvod_din","izvod_dev"].forEach(v=>{const L=poslednji(v).filter(x=>String(x.datum||"").startsWith(god));
    if(!L.length&&!(v==="izvod_din"&&U.dugNed!=null)){P.push({k:true,t:G.VR[v].naziv+": u "+god+". još nijedan",r:"",v});return}
    if(v==="izvod_din"&&U.dugNed!=null){if(U.dugNed)P.push({k:true,t:G.VR[v].naziv+": fale brojevi "+U.dugNed,r:"",v})}   // noćno čitanje svih izvoda (i iz starog foldera)
    else{/* svaki račun i valuta imaju svoje brojeve (npr. EUR 504309, USD 504309, RSD 404311) */const GR={};L.forEach(x=>{const m=String(x.ime||x.putanja||"").match(/\b(RSD|EUR|USD|CHF|GBP)\s+(\d{6})\b/);const k=m?m[1]+" "+m[2]:(x.valuta||"");(GR[k]=GR[k]||[]).push(parseInt(x.broj,10))});
     for(const k in GR){const B=[...new Set(GR[k].filter(n=>n>0))].sort((a,b)=>a-b),R=[];for(let i=1;i<B.length;i++)if(B[i]-B[i-1]>1)R.push(B[i]-B[i-1]===2?String(B[i]-1):(B[i-1]+1)+"–"+(B[i]-1));
      if(R.length)P.push({k:true,t:G.VR[v].naziv+(k?" ("+k+")":"")+": fale brojevi "+R.slice(0,12).join(", ")+(R.length>12?" …":""),r:"",v})}}
    if(!L.length)return;const z=L.map(x=>x.datum).sort().pop();const st=Math.round((new Date(d)-new Date(z))/864e5);if(st>7)P.push({k:false,t:G.VR[v].naziv+": poslednji je od "+G.fmtD(z)+" ("+st+" dana)",r:"",v})});
  {const L=poslednji("lager"),z=L.map(x=>x.datum).filter(Boolean).sort().pop();if(!z)P.push({k:false,t:"Lager lista: još nije uneta",r:"",v:"lager"});else if((new Date(d)-new Date(z))/864e5>31)P.push({k:false,t:"Lager lista: poslednja od "+G.fmtD(z),r:"",v:"lager"})}
  if(!poslednji("cenovnik").length)P.push({k:false,t:"Cenovnik: još nije unet",r:"",v:"cenovnik"});
  const n=U.lista.filter(x=>x.status==="nejasno").length;if(n)P.unshift({k:true,t:n+" nejasn"+(n===1?"i fajl čeka":"ih fajlova čeka")+" obradu (dole)",r:"",v:""});
  return P}
function podsetnikHtml(){if(!U.lista.length&&!U.ucitano)return"";const P=podsetnik();
  if(!P.length)return `<div class="card" style="border-left:5px solid #2e7d32"><h3>✓ Svi dokumenti su dostavljeni <small>za ${mesNaz(pretMes(danas().slice(0,7)))}</small></h3></div>`;
  return `<div class="card" style="border-left:5px solid var(--red)"><h3>🔔 Šta fali – dokumenti koje treba dostaviti <small>${P.length} · klik = spisak te vrste</small></h3><ul style="margin:0;padding-left:0;list-style:none;display:grid;gap:4px">${P.map(p=>`<li><button class="u-b${p.k?" cr":""}" style="text-align:left;width:100%;font-weight:${p.k?700:500}" data-u="${p.v?"pl":""}" data-v="${p.v}">${p.k?"⚠ ":"• "}${esc(p.t)}${p.r?` <small style="font-weight:400">(${esc(p.r)})</small>`:""}</button></li>`).join("")}</ul></div>`}
function poslednji(v){return U.lista.filter(d=>d.vrsta===v&&d.status==="ok")}
function pokriva(d,m){if(d.mesec===m)return true;const p=d.period;return !!(p&&p.od&&p.do&&p.od.slice(0,7)<=m&&p.do.slice(0,7)>=m)}
function kasni(v){if(!G.VR[v].mesecno)return"";const d=danas(),m=d.slice(0,7),pm=pretMes(m);if(+d.slice(8,10)<=10)return"";
  return poslednji(v).some(x=>pokriva(x,pm))?"":"Nema za "+mesNaz(pm)}
function plociceHtml(){const t=danas().slice(0,7);const pl=g=>G.VRSTE.filter(v=>v.grupa===g).map(v=>{const L=poslednji(v.id),k=kasni(v.id),ov=L.filter(x=>pokriva(x,t)).length,za=L[0];
   return `<button data-u="pl" data-v="${v.id}" aria-pressed="${U.f.vrsta===v.id}" class="${k?"kasni":""}"><b>${esc(v.naziv)}</b><span>${za?"poslednje: "+esc(G.fmtD(za.datum)||"–"):"još ništa"}${ov?" · ovaj mesec: "+ov:""}</span>${k?`<span class="k">${esc(k)}</span>`:""}</button>`}).join("");
  return `<div class="card"><h3>Šta je uneto <small>crveno = mesečni podatak za prošli mesec nije unet (rok 10. u mesecu) · klik = spisak</small></h3><div class="u-gr">Novac i troškovi</div><div class="u-pl">${pl("novac")}</div><div class="u-gr">Analiza (izvozi iz knjigovodstva)</div><div class="u-pl">${pl("analiza")}</div></div>`}

/* PDV na uvoz = stavka „carinski PDV“ na fakturama špeditera (Aktiv 5 / Sistem Šped) – čita se iz unosDetalji, jednom po fakturi */
const PDVU={},PDVUr=new Set();
function pdvUvoz(L){let s=0,fali=0;L.forEach(d=>{if(d.id in PDVU)s+=PDVU[d.id];else{fali++;if(!PDVUr.has(d.id)){PDVUr.add(d.id);db.doc("unosDetalji/"+d.id).get().then(x=>{let v=0;try{const T=x.exists?JSON.parse(x.data().tabela||"null"):null;(T&&T.redovi||[]).forEach(q=>{if(/carinski\s*pdv/i.test(String(q[0])))v+=+q[4]||0})}catch(e){}PDVU[d.id]=v;if(aktivna())render()}).catch(()=>{PDVU[d.id]=0})}}});return{s,fali}}
/* mesečni obračun iz unetih podataka */
function obracunHtml(){const m=U.mesec,BADS=/Storno|Cancel|Reject|Deleted|Mistake/i,vid=new Set(),ok=U.lista.filter(d=>{if(d.status!=="ok"||BADS.test(d.sefStatus||""))return false;
    if(/^izvod/.test(d.vrsta)){const k=d.vrsta+"|"+d.broj+"|"+d.datum+"|"+(d.valuta||"")+"|"+d.potrazuje+"|"+d.duguje;if(vid.has(k))return false;vid.add(k)}return true});
  const meseci=[...new Set(ok.map(d=>d.mesec).filter(Boolean).concat([danas().slice(0,7)]))].sort().reverse();
  const u=(v)=>ok.filter(d=>d.vrsta===v&&d.mesec===m);
  const sum=(L,p)=>L.reduce((a,d)=>a+(Number(d[p])||0),0);
  const poVal=L=>{const o={};L.forEach(d=>{const v=d.valuta||"RSD";o[v]=(o[v]||0)+(Number(d.iznos)||0)});return Object.entries(o).map(([v,n])=>f2(n)+" "+v).join(" · ")||"–"};
  const tab=v=>ok.filter(d=>d.vrsta===v&&pokriva(d,m));
  const R=[];
  const dok=(v,naz,bezPdv)=>{const L=u(v);if(!L.length&&bezPdv==="skrij")return;R.push([naz,L.length,L.length?poVal(L):"–",L.length&&!bezPdv?f2(sum(L.filter(d=>(d.valuta||"RSD")==="RSD"),"pdv")):"–",""])};
  dok("izlazni","Izlazne fakture");dok("ulazni","Ulazne fakture");dok("fiskalni","Fiskalni računi");dok("predracun","Predračuni (devizno)",true);dok("jci","Uvoz – JCI",true);
  {const L=u("swift");R.push(["SWIFT plaćanja",L.length,L.length?poVal(L):"–","",""])}
  ["izvod_din","izvod_dev"].forEach(v=>{const A=u(v).slice().sort((a,b)=>String(a.datum).localeCompare(String(b.datum))||(Number(a.broj)||0)-(Number(b.broj)||0));const V=[...new Set(A.map(d=>d.valuta||"RSD"))];
    if(!A.length){R.push([G.VR[v].naziv,0,"–","",""]);return}
    V.forEach(val=>{const L=A.filter(d=>(d.valuta||"RSD")===val),z=L[L.length-1];R.push([(v==="izvod_dev"?"Izvod devizni "+(val==="RSD"?"RSD":val):"Izvod dinarski"),L.length,"+"+f0(sum(L,"potrazuje"))+" / −"+f0(sum(L,"duguje"))+" "+val,"","br. "+(L.length>3?L[0].broj+"–"+L[L.length-1].broj:L.map(d=>d.broj).join(", "))+(z&&z.novo!=null?" · stanje "+f0(z.novo)+" ("+G.fmtD(z.datum).slice(0,6)+")":"")])})});
  const tb=(v)=>{const L=tab(v);const z=k=>L.reduce((a,d)=>a+(Number(d.zbir?.[k])||0),0);const ima=k=>L.some(d=>d.zbir&&k in d.zbir);
    R.push([G.VR[v].naziv,L.length,L.length?(ima("osnovica")?"osnovica "+f2(z("osnovica")):ima("iznos")?f2(z("iznos")):ima("kolicina")?"kol. "+f0(z("kolicina")):"–"):"–",L.length&&ima("pdv")?f2(z("pdv")):"–",L.length?L.reduce((a,d)=>a+(d.zbir?.redova||0),0)+" redova":""]);return L};
  const nR=R.length,kuf=tb("kuf"),kif=tb("kif");tb("promet_art");tb("promet_kl");const nema=R.slice(nR).filter(q=>!q[1]).map(q=>q[0]);for(let i=R.length-1;i>=nR;i--)if(!R[i][1])R.splice(i,1);
  const pdvUl=kuf.length&&kuf.some(d=>d.zbir&&"pdv" in d.zbir)?kuf.reduce((a,d)=>a+(Number(d.zbir.pdv)||0),0):sum(u("ulazni"),"pdv")+sum(u("fiskalni"),"pdv");
  const pdvIz=kif.length&&kif.some(d=>d.zbir&&"pdv" in d.zbir)?kif.reduce((a,d)=>a+(Number(d.zbir?.pdv)||0),0):sum(u("izlazni").filter(d=>(d.valuta||"RSD")==="RSD"),"pdv");
  return `<div class="card"><h3>Mesečni obračun <small>iz unetih dokumenata · osnova za obračun i analizu</small></h3>
   <div class="u-fl"><select id="uMes" aria-label="Mesec">${meseci.map(x=>`<option value="${x}"${x===m?" selected":""}>${mesNaz(x)}</option>`).join("")}</select></div>
   <div style="overflow-x:auto"><table class="gt"><thead><tr><th>Stavka</th><th class="r">Dok.</th><th class="r">Iznos / promet</th><th class="r">PDV</th><th>Napomena</th></tr></thead><tbody>
   ${R.map(r=>`<tr><td>${esc(r[0])}</td><td class="r">${r[1]||""}</td><td class="r">${esc(r[2])}</td><td class="r">${esc(r[3])}</td><td class="note">${esc(r[4])}</td></tr>`).join("")}
   <tr><td>PDV ovaj mesec</td><td></td><td class="r">${f0(pdvIz)} − ${f0(pdvUl)}</td><td class="r">${f2(pdvIz-pdvUl)}</td><td class="note">informativno</td></tr>
   ${(()=>{/* Greenlab plaća PDV tromesečno (Vladimir 12.12.2026) */const g=m.slice(0,4),q=Math.floor((+m.slice(5,7)-1)/3),M=[0,1,2].map(k=>g+"-"+String(q*3+k+1).padStart(2,"0")),NZ=["jan","feb","mar","apr","maj","jun","jul","avg","sep","okt","nov","dec"];
     const rsd=d=>(d.valuta||"RSD")==="RSD",pI=ok.filter(d=>d.vrsta==="izlazni"&&M.includes(d.mesec)&&rsd(d)).reduce((a,d)=>a+(+d.pdv||0),0),pU0=ok.filter(d=>(d.vrsta==="ulazni"||d.vrsta==="fiskalni")&&M.includes(d.mesec)&&rsd(d)).reduce((a,d)=>a+(+d.pdv||0),0),
       UV=pdvUvoz(ok.filter(d=>d.vrsta==="ulazni"&&M.includes(d.mesec)&&/AKTIV\s*5|SISTEM\s*[SŠ]PED/i.test(d.partner||d.ime||""))),pU=pU0+UV.s,r=pI-pU;
     return `<tr style="border-top:2px solid #111"><td><b>PDV kvartal Q${q+1} (${NZ[q*3]}–${NZ[q*3+2]})</b></td><td></td><td class="r">${f0(pI)} − ${f0(pU0)} − uvoz ${f0(UV.s)}${UV.fali?" …":""}</td><td class="r"><b style="color:${r>0?"#c8102e":"#111"}!important">${f2(r)}</b></td><td class="note" title="Plaća se tromesečno. PDV na uvoz iz faktura špeditera. Zvaničnu prijavu radi knjigovođa.">${r>0?"za uplatu":"povraćaj"} · procena</td></tr>`})()}
   </tbody></table></div></div>`}

function listaHtml(){const F=U.f,q=G.kljuc(F.q||"");
  const meseci=[...new Set(U.lista.map(d=>d.mesec).filter(Boolean))].sort().reverse();
  const L=U.lista.filter(d=>(!F.vrsta||d.vrsta===F.vrsta)&&(!F.mesec||pokriva(d,F.mesec))&&(!q||G.kljuc([d.ime,d.partner,d.broj,d.pib,d.svrha].join(" ")).includes(q)));
  return `<div class="card" id="uLista"><h3>Uneti dokumenti <small>${L.length} · klik na red = pogledaj, ispravi ili obriši</small></h3>
   <div class="u-fl"><select id="uFV" aria-label="Vrsta"><option value="">Sve vrste</option>${G.VRSTE.map(v=>`<option value="${v.id}"${F.vrsta===v.id?" selected":""}>${esc(v.naziv)}</option>`).join("")}</select>
   <select id="uFM" aria-label="Mesec"><option value="">Svi meseci</option>${meseci.map(x=>`<option value="${x}"${F.mesec===x?" selected":""}>${mesNaz(x)}</option>`).join("")}</select>
   <input id="uFQ" type="search" placeholder="Traži partnera, broj, PIB…" value="${esc(F.q||"")}"></div>
   ${U.greska?`<p class="note" style="color:var(--red)">${esc(U.greska)}</p>`:""}
   ${L.length?`<div class="scr"><table class="gt"><thead><tr><th>Datum</th><th>Vrsta</th><th>Partner / opis</th><th class="r">Iznos</th><th class="r">PDV</th><th></th></tr></thead><tbody>
   ${L.slice(0,400).map(d=>{const v=G.VR[d.vrsta];const iz=v?.tip==="izvod"?(d.novo!=null?"stanje "+f2(d.novo):""):v?.tip==="tab"?(d.zbir?.osnovica!=null?f2(d.zbir.osnovica):d.zbir?.iznos!=null?f2(d.zbir.iznos):(d.zbir?.redova||0)+" redova"):f2(d.iznos);
     const op=v?.tip==="tab"?(d.period?.od?G.fmtD(d.period.od)+(d.period.do&&d.period.do!==d.period.od?" – "+G.fmtD(d.period.do):""):"")+" · "+d.ime:v?.tip==="izvod"?"Izvod "+(d.broj||"")+" · "+(d.partner||""):(d.partner||d.ime)+(d.broj?" · "+d.broj:"");
     return `<tr class="kl" data-u="otvori" data-id="${esc(d.id)}"><td>${esc(G.fmtD(d.datum))}</td><td>${esc(v?.naziv||"?")}</td><td>${esc(op)}</td><td class="r">${esc(iz)}${d.valuta&&d.valuta!=="RSD"&&v?.tip!=="tab"?" "+esc(d.valuta):""}</td><td class="r">${d.pdv!=null?f2(d.pdv):d.zbir?.pdv!=null?f2(d.zbir.pdv):""}</td><td>${d.status==="nejasno"?'<span class="u-st nej">čeka</span>':d.putanja?"📁":""}</td></tr>`}).join("")}</tbody></table></div>${L.length>400?'<p class="note">Prikazano prvih 400 – suzite izbor.</p>':""}`:'<p class="note">Nema dokumenata za ovaj izbor.</p>'}</div>`}

/* ---------- obrada fajlova ---------- */
async function dodaj(files,opt){files=[...files];opt=opt||{};if(!files.length)return[];if(!U.ar)U.ar=await G.arhivaStanje();
  if(!opt.tiho&&U.ar.st==="nije-izabran"||U.ar.st==="treba-dozvola"){if(!confirm("Folder C:\\GREENLAB APP nije povezan – originali se NEĆE sačuvati, samo podaci.\n\nNastaviti? (Otkaži, pa „"+(U.ar.st==="nije-izabran"?"Poveži folder":"Dozvoli pristup")+"“ gore.)"))return}
  const P=files.map(f=>new Promise(res=>U.obrada.push({ime:f.name,file:f,st:"ceka",poruka:"čeka…",auto:!!opt.auto,kraj:res})));render();if(!U.radi)red();return Promise.all(P)}
async function red(){U.radi=true;
  for(const x of U.obrada){if(x.st!=="ceka")continue;x.st="radi";x.poruka="čitam…";osvezi();
    try{const rez=await G.obradi(x.file,p=>{x.poruka=p;osveziRed(x)});x.rez=rez;
      const dup=U.lista.find(d=>d.hash===rez.hash);
      if(dup){x.st="dup";x.poruka="već uneto ("+(G.VR[dup.vrsta]?.naziv||"")+", "+G.fmtD(dup.datum)+") – preskočeno";x.id=dup.id}
      else if(rez.nejasno.length){x.st="nej";x.poruka=rez.razlog||"Nisam siguran šta je u fajlu."}
      else{x.poruka="upisujem…";osveziRed(x);x.id=await upisi(rez,"ok");x.st="ok";x.poruka=opis(rez)+(rez._put?" · 📁 sačuvano":"")}
    }catch(e){console.error(e);x.st="gr";x.poruka="Greška: "+(e&&e.message||e)}
    /* 11.12.2026: sa mejla – nejasan fajl ide pravo u „Čeka obradu“ (ništa se ne gubi) */
    if(x.auto&&x.st==="nej"){try{x.id=await upisi(x.rez,"nejasno");x.st="ok";x.poruka="⚠ nejasno – čeka obradu u Šta je stiglo"}catch(e){x.st="gr";x.poruka="Greška: "+(e.message||e)}}
    if(x.kraj){x.kraj({ime:x.ime,st:x.st,poruka:x.poruka,id:x.id});x.kraj=null}
    osvezi()}
  U.radi=false}
function opis(rez){const F=rez.polja,v=G.VR[rez.vrsta];
  if(v.tip==="izvod")return "br. "+(F.broj||"?")+", "+G.fmtD(F.datum)+", novo stanje "+f2(F.novo)+" "+(F.valuta||"");
  if(v.tip==="tab")return (F.period?.od?G.fmtD(F.period.od)+(F.period.do!==F.period.od?" – "+G.fmtD(F.period.do):""):"")+" · "+(F.redova||0)+" redova"+(F.zbir?.osnovica!=null?" · osnovica "+f2(F.zbir.osnovica):F.zbir?.iznos!=null?" · iznos "+f2(F.zbir.iznos):"");
  return G.fmtD(F.datum)+" · "+(F.partner||"")+(F.broj?" · "+F.broj:"")+" · "+f2(F.iznos)+" "+(F.valuta||"")+(F.pdv!=null?" (PDV "+f2(F.pdv)+")":"")}
let _ot=null;function osvezi(){clearTimeout(_ot);_ot=setTimeout(()=>{if(aktivna())render()},60)}
function osveziRed(x){const i=U.obrada.indexOf(x),li=document.querySelectorAll(".u-ob li")[i];if(li){const s=li.querySelector(".st");if(s)s.textContent=x.poruka}}

async function upisi(rez,status){const r=await G.upisi(db,auth.currentUser.email,rez,status,toast);U.fajlovi[r.id]=rez.file;rez._put=r.putanja;return r.id}

/* ---------- prozor: pogledaj / ispravi ---------- */
async function otvori(id){const d=U.lista.find(x=>x.id===id);if(!d)return;
  let det={};try{const s=await db.doc("unosDetalji/"+id).get();det=s.exists?s.data():{}}catch(e){}
  let T=null;try{T=det.tabela?JSON.parse(det.tabela):null}catch(e){}
  const M=document.createElement("div");M.className="u-mod";document.body.appendChild(M);const st={vrsta:d.vrsta,T};
  const zatvori=()=>{M.remove();document.removeEventListener("keydown",kd)};const kd=e=>{if(e.key==="Escape")zatvori()};document.addEventListener("keydown",kd);
  const fali=k=>(d.status==="nejasno"&&(d[k]==null||d[k]===""))?" fali":"";
  const inp=(k,naz,tip,val)=>`<label>${naz}<input data-k="${k}" ${tip==="n"?'inputmode="decimal"':tip==="d"?'type="date"':""} value="${esc(tip==="n"?(val==null?"":String(val).replace(".",",")):val??"")}" class="${fali(k).trim()}"></label>`;
  function polja(){const v=G.VR[st.vrsta]||{tip:"dok"};let h=`<div class="u-pol"><label>Vrsta dokumenta<select data-k="vrsta"><option value="">– izaberi –</option>${G.VRSTE.map(x=>`<option value="${x.id}"${x.id===st.vrsta?" selected":""}>${esc(x.naziv)}</option>`).join("")}</select></label>`;
    if(v.tip==="tab"){h+=inp("pod","Period od","d",d.period?.od)+inp("pdo","Period do","d",d.period?.do)+`</div>`;
      if(st.T){const Z=G.zbirTabele(st.T);h+=`<p class="note" style="margin:0 0 6px">Proverite šta je koja kolona (izbor iznad kolone). Zbir: ${Z.redova} redova${Z.kolicina!=null?" · količina "+f0(Z.kolicina):""}${Z.osnovica!=null?" · osnovica "+f2(Z.osnovica):""}${Z.pdv!=null?" · PDV "+f2(Z.pdv):""}${Z.iznos!=null?" · iznos "+f2(Z.iznos):""}</p>
        <div class="u-tb"><table><thead><tr>${st.T.kolone.map((k,j)=>{const u=Object.keys(st.T.uloge).find(x=>st.T.uloge[x]===j)||"";return `<th><select data-kol="${j}"><option value="">–</option>${Object.entries(G.ULOGA_NAZ).map(([x,n])=>`<option value="${x}"${x===u?" selected":""}>${n}</option>`).join("")}</select><br>${esc(k)}</th>`}).join("")}</tr></thead>
        <tbody>${st.T.redovi.slice(0,15).map(r=>`<tr>${st.T.kolone.map((k,j)=>`<td>${esc(r[j]??"")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>${st.T.redovi.length>15?`<p class="note">… još ${st.T.redovi.length-15} redova</p>`:""}${det.skraceno?'<p class="note" style="color:var(--red)">Tabela je bila prevelika – sačuvan je samo deo redova.</p>':""}`}
      else h+='<p class="note">Tabela nije pronađena u fajlu. Ako je ovo tabela, ubacite Excel verziju.</p>'}
    else if(v.tip==="izvod")h+=inp("datum","Datum izvoda","d",d.datum)+inp("broj","Broj izvoda","t",d.broj)+inp("partner","Banka","t",d.partner)+inp("valuta","Valuta","t",d.valuta||(st.vrsta==="izvod_dev"?"EUR":"RSD"))+inp("prethodno","Prethodno stanje","n",d.prethodno)+inp("potrazuje","Priliv (potražuje)","n",d.potrazuje)+inp("duguje","Odliv (duguje)","n",d.duguje)+inp("novo","Novo stanje","n",d.novo)+`</div>`;
    else h+=inp("datum","Datum","d",d.datum)+inp("partner",st.vrsta==="swift"?"Primalac":"Prodavac / partner","t",d.partner)+inp("pib","PIB","t",d.pib)+inp("broj","Broj dokumenta","t",d.broj)+inp("iznos","Iznos (ukupno)","n",d.iznos)+inp("pdv","PDV","n",d.pdv)+inp("osnovica","Osnovica (bez PDV)","n",d.osnovica)+inp("valuta","Valuta","t",d.valuta||"RSD")+(st.vrsta==="swift"?inp("svrha","Svrha plaćanja","t",d.svrha):"")+`</div>`;
    return h}
  function crtaj(){M.innerHTML=`<div role="dialog" aria-modal="true" aria-label="Dokument"><h3>${esc(d.ime)}</h3>
    <p class="note" style="margin:0">Uneo ${esc(d.uneo||"")} · ${d.vreme?new Date(d.vreme).toLocaleString("sr-Latn-RS"):""}${d.ispravio?" · ispravio "+esc(d.ispravio):""}${d.putanja?" · 📁 "+esc(d.putanja):" · original nije sačuvan"}${d.ocr?" · pročitano sa slike":""}</p>
    ${d.status==="nejasno"?`<p class="u-raz">⚠ ${esc(d.razlog||"Nejasan fajl.")} Dopunite žuta polja i potvrdite.</p>`:""}
    <div id="uPolja">${polja()}</div>
    ${det.tekst?`<details><summary class="note">Pročitani tekst iz fajla</summary><div class="u-txt">${esc(det.tekst.slice(0,20000))}</div></details>`:""}
    <div class="u-dno"><button class="u-b pri" data-m="sacuvaj">✔ ${d.status==="nejasno"?"Potvrdi i upiši":"Sačuvaj izmene"}</button>${(d.putanja&&U.ar.st==="ok")||U.fajlovi[id]?'<button class="u-b" data-m="original">Otvori original</button>':""}<span class="sp"></span><button class="u-b cr" data-m="obrisi">🗑 Obriši</button><button class="u-b" data-m="zatvori">Zatvori</button></div></div>`}
  crtaj();
  M.addEventListener("click",async e=>{if(e.target===M)return zatvori();const b=e.target.closest("[data-m]");if(!b)return;const m=b.dataset.m;
    if(m==="zatvori")return zatvori();
    if(m==="original"){try{const f=U.fajlovi[id]||await G.arhivaFajl(d.putanja);if(!f)return toast("Original nije dostupan na ovom računaru.");const url=URL.createObjectURL(f);window.open(url,"_blank");setTimeout(()=>URL.revokeObjectURL(url),60000)}catch(x){toast("Original nije pronađen u folderu.")}return}
    if(m==="obrisi"){if(!confirm("Obrisati ovaj dokument iz baze?"))return;let i=false;if(d.putanja&&U.ar.st==="ok")i=confirm("Obrisati i original iz foldera?\n"+d.putanja+"\n\nOK = obriši i original · Otkaži = original ostaje");
      try{const bb=db.batch();bb.delete(db.doc("unos/"+id));bb.delete(db.doc("unosDetalji/"+id));await bb.commit();if(i)await G.arhivaObrisi(d.putanja);toast("Obrisano.");zatvori()}catch(x){toast("Nije obrisano: "+(x.code||x.message))}return}
    if(m==="sacuvaj"){const v=G.VR[st.vrsta];if(!v)return toast("Izaberite vrstu dokumenta.");
      const val=k=>{const el=M.querySelector(`[data-k="${k}"]`);return el?el.value.trim():undefined};const num=k=>{const s=val(k);return s===undefined?undefined:(s===""?null:G.broj(s))};
      const nov={vrsta:st.vrsta,status:"ok",razlog:"",ispravio:auth.currentUser.email,izmenjeno:Date.now()};
      if(v.tip==="tab"){nov.period={od:val("pod")||null,do:val("pdo")||null};nov.datum=nov.period.do||nov.period.od||d.datum||null;if(st.T)nov.zbir=G.zbirTabele(st.T)}
      else{nov.datum=val("datum")||null;["partner","broj","valuta","svrha","pib"].forEach(k=>{const x=val(k);if(x!==undefined)nov[k]=x});["iznos","pdv","osnovica","prethodno","novo","duguje","potrazuje"].forEach(k=>{const x=num(k);if(x!==undefined)nov[k]=x})}
      if(!nov.datum)return toast("Upišite datum.");
      if(v.tip==="dok"&&nov.iznos==null)return toast("Upišite iznos.");
      if(v.tip==="izvod"&&nov.novo==null)return toast("Upišite novo stanje.");
      nov.mesec=nov.datum.slice(0,7);
      if(d.putanja&&U.ar.st==="ok"){const cilj=v.folder+"\\"+nov.mesec.slice(0,4)+"\\"+nov.mesec+"\\";if(!d.putanja.startsWith(cilj)){try{const np=await G.arhivaPremesti(d.putanja,v.folder,nov.mesec,G.imeZaArhivu(st.vrsta,Object.assign({},d,nov),d.ime));if(np)nov.putanja=np}catch(x){console.warn(x)}}}
      try{const bb=db.batch();bb.update(db.doc("unos/"+id),cist(nov));if(st.T&&st.Tmenjano)bb.set(db.doc("unosDetalji/"+id),{tabela:JSON.stringify(st.T)},{merge:true});await bb.commit();toast("Sačuvano.");zatvori()}catch(x){toast("Nije sačuvano: "+(x.code||x.message))}}});
  M.addEventListener("change",e=>{const t=e.target;
    if(t.dataset.k==="vrsta"){st.vrsta=t.value;$("#uPolja").innerHTML=polja();return}
    if(t.dataset.kol!=null&&st.T){const j=+t.dataset.kol,u=t.value;Object.keys(st.T.uloge).forEach(k=>{if(st.T.uloge[k]===j||k===u)delete st.T.uloge[k]});if(u)st.T.uloge[u]=j;st.Tmenjano=true;$("#uPolja").innerHTML=polja()}});
}

/* ---------- događaji ---------- */
function veze(){const el=$("#unos");
  /* 12.12.2026 Vladimir: ne klikati „Dozvoli pristup“ svaki put – dozvola za folder se traži sama na prvi klik bilo gde (Chrome nudi „Dozvoli pri svakoj poseti“) */
  const prvi=async()=>{document.removeEventListener("pointerdown",prvi,true);try{const a=await G.arhivaStanje();if(a.st==="treba-dozvola"){await G.arhivaPovezi(false);U.ar=await G.arhivaStanje();if(aktivna())render()}}catch(e){}};
  document.addEventListener("pointerdown",prvi,true);
  el.addEventListener("click",async e=>{const b=e.target.closest("[data-u]");if(!b)return;const a=b.dataset.u;
    if(a==="arpovezi"||a==="arnovi"){try{const h=await G.arhivaPovezi(a==="arnovi");if(h)toast("Folder povezan: "+h.name)}catch(x){if(x.name!=="AbortError")toast(x.message||String(x))}render();return}
    if(a==="ocisti"){U.obrada=U.obrada.filter(x=>!["ok","dup","zan","gr"].includes(x.st));render();return}
    if(a==="pl"){U.f.vrsta=U.f.vrsta===b.dataset.v?"":b.dataset.v;await render();$("#uLista")?.scrollIntoView({behavior:"smooth",block:"start"});return}
    if(a==="otvori"){otvori(b.dataset.id);return}
    if(a==="zanemari"){const x=U.obrada[+b.dataset.i];x.st="zan";x.poruka="zanemareno – nije upisano";render();return}
    if(a==="uobradu"){const x=U.obrada[+b.dataset.i];b.disabled=true;try{const id=await upisi(x.rez,"nejasno");x.st="ok";x.id=id;x.poruka="poslato u obradu – dopunite i potvrdite";
      await new Promise(r=>setTimeout(r,400));render();otvori(id)}catch(z){toast("Nije upisano: "+(z.code||z.message));b.disabled=false}return}});
  el.addEventListener("change",e=>{const t=e.target;if(t.id==="uFile"){dodaj(t.files);t.value="";return}
    if(t.id==="uMes"){U.mesec=t.value;render()}if(t.id==="uFV"){U.f.vrsta=t.value;render()}if(t.id==="uFM"){U.f.mesec=t.value;render()}});
  el.addEventListener("input",e=>{if(e.target.id==="uFQ"){U.f.q=e.target.value;clearTimeout(U._q);U._q=setTimeout(render,250)}});
  el.addEventListener("dragover",e=>{const d=e.target.closest("#uDrop");if(d){e.preventDefault();d.classList.add("na")}});
  el.addEventListener("dragleave",e=>{const d=e.target.closest("#uDrop");if(d)d.classList.remove("na")});
  el.addEventListener("drop",e=>{const d=e.target.closest("#uDrop");if(!d)return;e.preventDefault();d.classList.remove("na");dodaj(e.dataTransfer.files)});
  el.addEventListener("keydown",e=>{if(e.target.id==="uDrop"&&(e.key==="Enter"||e.key===" ")){e.preventDefault();$("#uFile").click()}})}

window.GLU={init(o){db=o.db;auth=o.auth;toast=o.toast;const s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);veze()},
  prikazi(){slusaj();render()},
  /* 11.12.2026: pločice Poslovne baze */
  start(cb){U.cb=cb;slusaj()},lista(){return U.lista},filter(v){U.f.vrsta=v||""},dodaj(f,o){return dodaj(f,o)},obrada(){return U.obrada}};
})();
