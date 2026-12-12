/* Greenlab · Poslovna baza · 📒 Kartice partnera (12.12.2026)
   Ulazne (dobavljači) i izlazne (kupci) fakture na jednom mestu: ukupno za period, spisak partnera,
   klik na partnera = njegova kartica (po mesecima + sve fakture). Izvor: dokumenti u bazi (SEF + ručno uneti).
   Stornirane, odbijene i otkazane fakture se ne računaju. */
(function(){
"use strict";
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const f0=n=>Math.round(n||0).toLocaleString("sr-Latn-RS"),f2=n=>(n||0).toLocaleString("sr-Latn-RS",{minimumFractionDigits:2,maximumFractionDigits:2});
const dIso=d=>d?String(d).slice(0,10).split("-").reverse().join(".")+".":"";
const MES=["januar","februar","mart","april","maj","jun","jul","avgust","septembar","oktobar","novembar","decembar"];
const BAD=/Storno|Cancel|Reject|Deleted|Mistake/i;
const ST={smer:"sve",god:String(new Date().getFullYear()),mes:"",q:"",otv:null};

const kljuc=d=>(d.pib&&String(d.pib).trim())||String(d.partner||"?").toUpperCase().replace(/\s+/g," ").trim();
/* stare godine sa SEF-a (2022–2025): jedan sažet dokument po godini poslovna/sefArhiva-GGGG, čita se tek kad se otvori kartica */
const ARH={L:[],ucitano:false};
const KL={pib:{},ime:{},lin:{},ok:false};const nIme=t=>String(t||"").toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^A-Z0-9]/g,"");
function kontakt(d){const k=(d.pib&&KL.pib[String(d.pib).trim()])||KL.ime[nIme(d.partner||d.naziv)];return k||null}
function telovi(k){const T=[];(k.kontakti||[]).forEach(c=>{[c.tel,c.tel2].forEach(t=>{if(t&&String(t).trim())T.push({t:String(t).trim(),ime:c.ime||((c.imeL||"")+" "+(c.prezime||"")).trim()})})});return T}
const telLink=x=>'<a href="tel:'+esc(x.t.replace(/[^0-9+]/g,""))+'" class="pk-tel">📞 '+esc(x.t)+'</a>'+(x.ime?' <span class="note">'+esc(x.ime)+'</span>':"");
function arhiva(){if(ARH.ucitano)return;ARH.ucitano=true;let D=null;try{D=typeof db!=="undefined"?db:null}catch(e){}if(!D)return;
  Promise.all([D.collection("linije").get(),D.collection("klijenti").get()]).then(([L,K])=>{L.docs.forEach(x=>KL.lin[x.id]=x.data().naziv||x.id);K.docs.forEach(x=>{const o=x.data();if(o.pib)KL.pib[String(o.pib).trim()]=o;KL.ime[nIme(o.naziv)]=KL.ime[nIme(o.naziv)]||o});KL.ok=true;crtaj();dugCrtaj()}).catch(()=>{});const g0=new Date().getFullYear();
  Promise.all([2022,2023,2024,2025].filter(g=>g<g0).map(g=>D.doc("poslovna/sefArhiva-"+g).get().then(x=>x.exists?x.data().red||[]:[]).catch(()=>[]))).then(R=>{
    ARH.L=[].concat(...R).map(q=>({id:"a-"+q[0]+"-"+q[1],arhiva:true,izvor:"SEF",status:"ok",vrsta:q[0]==="u"?"ulazni":"izlazni",sefId:q[1],datum:q[2],broj:q[3],partner:q[4],pib:q[5],iznos:q[6],osnovica:q[7],pdv:q[8],sefStatus:q[9],putanja:q[10],valuta:q[11]}));if(ARH.L.length){crtaj();grsCrtaj()}})}
function svi(){let L=[];try{L=(window.GLU&&GLU.lista())||[]}catch(e){}if(ARH.L.length){const ima=new Set(L.map(d=>d.sefId&&d.vrsta+d.sefId).filter(Boolean));L=L.concat(ARH.L.filter(d=>!ima.has(d.vrsta+d.sefId)))}return L.filter(d=>d.status==="ok"&&(d.vrsta==="ulazni"||d.vrsta==="izlazni"))}
const vazi=d=>!BAD.test(d.sefStatus||"");
const uPeriodu=d=>(!ST.god||String(d.datum||"").startsWith(ST.god))&&(!ST.mes||String(d.datum||"").slice(0,7)===ST.mes);
const zbir=L=>L.reduce((a,d)=>{a.n++;a.iznos+=+d.iznos||0;a.osn+=+d.osnovica||0;a.pdv+=+d.pdv||0;return a},{n:0,iznos:0,osn:0,pdv:0});

function partneri(L){const P={};L.forEach(d=>{const k=kljuc(d);const p=P[k]||(P[k]={k,naziv:d.partner||"?",pib:d.pib||"",ul:[],iz:[]});
  if((d.partner||"").length>p.naziv.length)p.naziv=d.partner;(d.vrsta==="ulazni"?p.ul:p.iz).push(d)});return Object.values(P)}

function filteri(godine){const meseci=ST.god?MES.map((m,i)=>[ST.god+"-"+String(i+1).padStart(2,"0"),m]):[];
  return `<div class="pk-f">${[["sve","Sve fakture"],["ulazni","Ulazne · dobavljači"],["izlazni","Izlazne · kupci"]].map(([k,t])=>`<button class="yr" data-pk="smer" data-v="${k}" aria-pressed="${ST.smer===k}">${t}</button>`).join("")}
   <select data-pk="god" aria-label="Godina"><option value="">Sve godine</option>${godine.map(g=>`<option${g===ST.god?" selected":""}>${g}</option>`).join("")}</select>
   <select data-pk="mes" aria-label="Mesec"${ST.god?"":" disabled"}><option value="">Cela godina</option>${meseci.map(([v,m])=>`<option value="${v}"${v===ST.mes?" selected":""}>${m}</option>`).join("")}</select></div>`}
function kartice(ul,iz){const U=zbir(ul),I=zbir(iz);const k=(t,z,c)=>`<div class="pk-z ${c}"><span>${t}</span><b>${f0(z.iznos)} din</b><small>${z.n} faktura · osnovica ${f0(z.osn)} · PDV ${f0(z.pdv)}</small></div>`;
  return `<div class="pk-zr">${ST.smer!=="izlazni"?k("Ulazne fakture (troškovi, nabavka)",U,"ul"):""}${ST.smer!=="ulazni"?k("Izlazne fakture (prodaja)",I,"iz"):""}${ST.smer==="sve"?`<div class="pk-z"><span>Razlika (izlazne − ulazne, osnovica)</span><b>${f0(I.osn-U.osn)} din</b><small>samo fakture – bez plata, gotovine i uvoza</small></div>`:""}</div>`}

function spisak(){const S=svi(),godine=[...new Set(S.map(d=>String(d.datum||"").slice(0,4)).filter(Boolean))].sort().reverse();
  const L=S.filter(d=>vazi(d)&&uPeriodu(d)),ul=L.filter(d=>d.vrsta==="ulazni"),iz=L.filter(d=>d.vrsta==="izlazni"),izb=S.filter(d=>!vazi(d)&&uPeriodu(d)).length;
  const q=ST.q.trim().toUpperCase();
  let P=partneri(L).filter(p=>(ST.smer==="sve"||(ST.smer==="ulazni"?p.ul.length:p.iz.length))&&(!q||(p.naziv+" "+p.pib).toUpperCase().includes(q)));
  P.forEach(p=>{p.U=zbir(p.ul);p.I=zbir(p.iz)});P.sort((a,b)=>(ST.smer==="ulazni"?b.U.iznos-a.U.iznos:ST.smer==="izlazni"?b.I.iznos-a.I.iznos:(b.U.iznos+b.I.iznos)-(a.U.iznos+a.I.iznos)));
  const kol=ST.smer!=="izlazni",kol2=ST.smer!=="ulazni";
  return filteri(godine)+kartice(ul,iz)+`
   <div class="pk-q"><input type="search" id="pkQ" placeholder="🔍 Traži partnera ili PIB (npr. AKS)" value="${esc(ST.q)}"><span class="note">${P.length} partnera · klik na partnera = njegova kartica${izb?" · "+izb+" storniranih/odbijenih nije uračunato":""}</span></div>
   <div class="scr" style="max-height:52vh"><table class="gt pk-t"><thead><tr><th>Partner</th>${kol2?'<th>Telefon · linija</th>':""}${kol?'<th class="r">Ulazne</th><th class="r">Iznos ulaznih</th>':""}${kol2?'<th class="r">Izlazne</th><th class="r">Iznos izlaznih</th>':""}</tr></thead><tbody>
   ${P.slice(0,400).map(p=>`<tr class="kl" data-pk="otv" data-v="${esc(p.k)}"><td><b>${esc(p.naziv)}</b> <span class="note">${p.pib?"· PIB "+esc(p.pib):""}</span></td>${kol2?(()=>{const k=kontakt(p);if(!k)return'<td class="note">'+(KL.ok?"nije u bazi klijenata":"")+'</td>';const T=telovi(k);return'<td>'+(T[0]?telLink(T[0]):'<span style="color:#c8102e!important">nema telefona</span>')+(k.linijaId?' <span class="note">· 🚚 '+esc(KL.lin[k.linijaId]||k.linijaId)+'</span>':"")+'</td>'})():""}${kol?`<td class="r">${p.U.n||""}</td><td class="r">${p.U.n?f0(p.U.iznos):""}</td>`:""}${kol2?`<td class="r">${p.I.n||""}</td><td class="r">${p.I.n?f0(p.I.iznos):""}</td>`:""}</tr>`).join("")||'<tr><td class="note" colspan="5">Nema faktura za izabrani period.</td></tr>'}
   </tbody></table></div><p class="note">Iznosi su sa PDV-om, u dinarima, iz SEF-a i ručno unetih računa.</p>`}

function kartica(k){const S=svi().filter(d=>kljuc(d)===k);if(!S.length){ST.otv=null;return spisak()}
  const godine=[...new Set(svi().map(d=>String(d.datum||"").slice(0,4)).filter(Boolean))].sort().reverse();
  const L=S.filter(d=>uPeriodu(d)).sort((a,b)=>String(b.datum||"").localeCompare(String(a.datum||""))),V=L.filter(vazi),ul=V.filter(d=>d.vrsta==="ulazni"),iz=V.filter(d=>d.vrsta==="izlazni");
  const naz=S.reduce((a,d)=>(d.partner||"").length>a.length?d.partner:a,""),pib=(S.find(d=>d.pib)||{}).pib||"";
  const M={};V.forEach(d=>{const m=String(d.datum||"").slice(0,7);const x=M[m]||(M[m]={u:0,i:0,nu:0,ni:0});if(d.vrsta==="ulazni"){x.u+=+d.iznos||0;x.nu++}else{x.i+=+d.iznos||0;x.ni++}});
  const mm=Object.keys(M).sort().reverse(),sm=ST.smer;ST.smer=ul.length&&iz.length?"sve":ul.length?"ulazni":"izlazni";const kk=kartice(ul,iz);ST.smer=sm;
  return `<div class="pk-h"><button class="u-b" data-pk="nazad">‹ Svi partneri</button><div class="pk-hn"><h3>${esc(naz)}</h3>${(()=>{const k=kontakt({pib,partner:naz});if(!k)return"";const T=telovi(k),m=[k.mejl,...(k.kontakti||[]).map(c=>c.mejl1)].filter(Boolean);return'<div class="pk-kon">'+T.map(telLink).join("<br>")+(T.length?"":'<span style="color:#c8102e!important">nema telefona – upisati u Klijenti</span>')+(m.length?'<br>'+m.map(x=>'<a href="mailto:'+esc(x)+'">✉ '+esc(x)+'</a>').join(" "):"")+'<br><span>'+(k.linijaId?"🚚 "+esc(KL.lin[k.linijaId]||k.linijaId)+" · ":"")+"📍 "+esc([k.adresa,k.mesto].filter(Boolean).join(", "))+'</span></div>'})()}<p>${pib?"PIB "+esc(pib)+" · ":""}${ul.length&&iz.length?"i dobavljač i kupac":ul.length?"dobavljač":"kupac"}</p></div></div>
   ${filteri(godine)}${kk}
   ${/AKTIV\s*5|SISTEM\s*SPED|ŠPEDIC|SPEDIC/i.test(naz)?spedHtml(ul):""}
   ${pozTab(pib||k)}${fakTab(L)}`}
/* 12.12.2026 Vladimir: po fakturi – faktura, uplate jedna ispod druge (plavo), preostali dug (crveno). Uplate: poslovna/placanja {do, f:{idFakture:[[datum,iznos,"komp"?]]}} iz izvoda */
const PLC={doc:null,uc:false};
function plcUcitaj(){if(PLC.uc)return;PLC.uc=true;let D=null;try{D=typeof db!=="undefined"?db:null}catch(e){}if(!D)return;D.doc("poslovna/placanja").get().then(x=>{PLC.doc=x.exists?x.data():null;crtaj();if(DG.popK&&!$("#pkPop")?.hidden)dugPop(DG.popK)}).catch(()=>{})}
/* Vladimir 12.12.: pozajmice Greenlab → kupac (likvidnost) i dodatne uplate (GPV troši kroz ambulantu pa plaća račune) – odvojeno od duga po fakturama */
function pozTab(k){plcUcitaj();const L=PLC.doc&&PLC.doc.pozajmice&&PLC.doc.pozajmice[k];if(!L||!L.length)return"";const d=L.filter(q=>q[2]==="d"),v=L.filter(q=>q[2]==="v"),sd=d.reduce((a,q)=>a+q[1],0),sv=v.reduce((a,q)=>a+q[1],0);
  return `<h4>Pozajmice za likvidnost – Greenlab je dao (odvojeno od duga po fakturama)</h4>
   <p style="margin:2px 0 6px;font-size:1rem">Greenlab pozajmio <b>${f0(sd)}</b> · vraćeno <b style="color:#0b4fb3!important">${f0(sv)}</b> · ostalo da vrati <b style="color:#c8102e!important">${f0(Math.max(0,sd-sv))}</b> din</p>
   <details><summary>Sve isplate i povrati (${L.length})</summary><div class="scr" style="max-height:30vh"><table class="gt"><thead><tr><th>Datum</th><th>Šta</th><th class="r">Iznos</th><th>Opis iz izvoda</th></tr></thead><tbody>${L.map(q=>'<tr><td>'+dIso(q[0])+'</td><td>'+(q[2]==="d"?"Greenlab dao":'<span style="color:#0b4fb3!important">vraćeno</span>')+'</td><td class="r"><b'+(q[2]==="v"?' style="color:#0b4fb3!important"':"")+'>'+f2(q[1])+'</b></td><td>'+esc(q[3]||"bez opisa")+'</td></tr>').join("")}</tbody></table></div></details>`}
function fakTab(L){plcUcitaj();const P=PLC.doc,F=(P&&P.f)||{},od=P&&P.od||"9999",doo=P&&P.do||"";const obe=new Set(L.map(d=>d.vrsta)).size>1;let sF=0,sU=0,sD=0,nema=0;
  const red=L.map(d=>{const ok=vazi(d),dev=d.valuta&&d.valuta!=="RSD",iz=+d.iznos||0,pl=F[d.id]||[],u=pl.reduce((a,q)=>a+q[1],0);
    const pozn=ok&&!dev&&String(d.datum||"")>=od.slice(0,4)+"-01-01";const dug=pozn?Math.max(0,iz-u):0;if(ok&&!dev){sF+=iz;sU+=u;sD+=dug;if(!pozn)nema++}
    const up=pl.length?pl.map(q=>'<div style="color:#0b4fb3!important;white-space:nowrap">'+dIso(q[0]).slice(0,6)+' '+(q[2]?"kompenzacija":"uplata")+' <b style="color:#0b4fb3!important">'+f2(q[1])+'</b></div>').join(""):'<span class="note">'+(!ok?"":dev?"devizno – vidi Devizni dug":!pozn?"nema izvoda za taj period":doo&&String(d.datum||"")>doo?"izvodi posle "+dIso(doo).slice(0,6)+" još nisu uneti":"nema uplate")+'</span>';
    const dg=!ok?'<span class="note">'+esc(({Rejected:"odbijena",Storno:"stornirana",Cancelled:"otkazana"})[d.sefStatus]||"poništena")+'</span>':dev||!pozn?"":dug>0.5?'<b style="color:#c8102e!important">'+f2(dug)+'</b>':'<b>✓ plaćeno</b>';
    const kas=ok&&dug>0.5&&d.rok&&d.rok<new Date().toISOString().slice(0,10),kd=kas?Math.floor((new Date(new Date().toISOString().slice(0,10))-new Date(d.rok))/864e5):0,crv=kas&&d.vrsta==="izlazni"&&kd>(DG.g||0);
    return `<tr class="kl" data-pk="fak" data-v="${esc(d.id)}" title="Klik: stavke fakture"${ok?(crv?' style="background:#fdecec"':""):' style="opacity:.55"'}><td${ok?"":' style="text-decoration:line-through"'}><b>${esc(d.broj||"")}</b>${obe?" · "+(d.vrsta==="ulazni"?"ulazna":"izlazna"):""}</td><td>${dIso(d.datum)}</td><td class="r"><b>${f2(iz)}</b>${dev?" "+esc(d.valuta):""}</td><td style="white-space:normal">${up}</td><td class="r">${dg}</td><td${kas?' style="color:#c8102e!important;font-weight:700"':""}>${dIso(d.rok)}${kas?' · kasni '+kd+' d':""}${d.rok&&d.datum&&d.rok<d.datum?' <span title="Rok u fakturi je pre datuma fakture – greška u fakturi">⚠</span>':""}</td></tr>`}).join("");
  return `<h4>Fakture (${L.length})</h4>
   <p style="margin:2px 0 6px;font-size:1rem">Fakturisano <b>${f0(sF)}</b> · uplaćeno <b style="color:#0b4fb3!important">${f0(sU)}</b> · preostali dug <b style="color:#c8102e!important">${f0(sD)}</b> din${nema?' <span class="note">('+nema+' faktura pre 2026 – za njih nema izvoda)</span>':""}</p>
   <div class="scr" style="max-height:46vh"><table class="gt pk-ft"><thead><tr><th>Faktura</th><th>Datum</th><th class="r">Iznos fakture</th><th>Uplaćeno</th><th class="r">Preostali dug</th><th>Rok</th></tr></thead><tbody>${red}</tbody></table></div>
   <p class="note">${P?"Uplate iz izvoda banke do "+dIso(doo)+" Kasnije uplate se pojavljuju kad se unesu novi izvodi.":"Uplate se učitavaju…"}</p>`}

function html(){return `<div class="pk">${ST.otv?kartica(ST.otv):spisak()}</div>`}
function crtaj(){const i=$("#plInfo");if(!i||i.hidden||i.dataset.k!=="par")return;const f=document.activeElement&&document.activeElement.id,pos=f==="pkQ"?document.activeElement.selectionStart:0;
  i.innerHTML=html();if(f==="pkQ"){const x=$("#pkQ");if(x){x.focus();try{x.setSelectionRange(pos,pos)}catch(e){}}}}
function broj(v){const L=svi().filter(d=>vazi(d)&&(!v||d.vrsta===v)&&String(d.datum||"").startsWith(String(new Date().getFullYear())));return new Set(L.map(kljuc)).size}

const CSS=`.pk-f{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:10px}.pk-f select{font:inherit;padding:6px 8px;border:1.5px solid #c8cfc6;border-radius:8px}
.pk-zr{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin-bottom:10px}.pk-z{border:1.5px solid var(--line,#ddd);border-radius:10px;padding:10px 12px;background:#fff}
.pk-z span{display:block;font-size:.8rem;color:var(--mut,#666)}.pk-z b{display:block;font-size:1.3rem;margin:2px 0}.pk-z small{color:var(--mut,#666)}.pk-z.ul{border-left:5px solid #c8102e}.pk-z.iz{border-left:5px solid #2e7d32}
.pk-q{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:6px}.pk-q input{font:inherit;padding:8px 10px;border:1.5px solid #c8cfc6;border-radius:8px;min-width:260px;flex:0 1 380px}
.pk-t tr.kl{cursor:pointer}.pk-t tr.kl:hover td{background:#f6f8f5}.pk h4{margin:14px 0 6px}
#pkPop{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9999;display:flex;align-items:flex-start;justify-content:center;padding:4vh 2vw}#pkPop[hidden]{display:none}
.pkp-b{background:#fff;color:#111;border-radius:14px;width:min(900px,96vw);max-height:90vh;overflow:auto;padding:14px 16px;box-shadow:0 10px 40px rgba(0,0,0,.3)}.pkp-h{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;margin-bottom:8px}.pkp-z{margin:0 0 10px;font-size:.9rem;display:flex;gap:8px;flex-wrap:wrap;align-items:center}#pkPop td,#pkPop th{color:#111;font-size:.85rem}
.pk-kon{font-size:.85rem;line-height:1.5;margin-top:3px}.pk-kon a,.pk-tel{color:#1f5a32!important;font-weight:600;text-decoration:none}
#pkPop .dg-dot,.dg-dot{display:inline-block;width:10px;height:10px;border-radius:50%;background:#dc2626;vertical-align:middle;margin-right:2px}.dg-dot.sv{animation:dgp 1.4s infinite}@keyframes dgp{0%{box-shadow:0 0 0 0 rgba(220,38,38,.75)}70%{box-shadow:0 0 0 8px rgba(220,38,38,0)}100%{box-shadow:0 0 0 0 rgba(220,38,38,0)}}.dg-c{display:inline-block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:bottom}.pk .pk-dg{table-layout:fixed;width:100%}.pk .pk-dg td,.pk .pk-dg th{max-width:none!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pk .pk-ft td{vertical-align:top;white-space:nowrap!important;max-width:none!important}.pk .gt td{white-space:nowrap;max-width:440px;overflow:hidden;text-overflow:ellipsis;border-bottom:1px solid #aebcb0!important}.pk .gt tr:hover td{background:#f3f7f2}.pk .gt td br{display:none}.pk .gt td .note{margin-left:5px}
.pk-h{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin:0 0 8px}.pk-hn{text-align:right}.pk-hn h3{margin:0;font-size:1.25rem;color:#111}.pk-hn p{margin:2px 0 0;font-size:.8rem;color:#111}
.pk-zr{grid-template-columns:repeat(auto-fit,minmax(165px,1fr))!important;gap:6px!important;margin-bottom:8px!important}.pk-z{padding:6px 10px!important;border-radius:8px!important}.pk-z span{font-size:.74rem!important}.pk-z b{font-size:1.05rem!important;margin:1px 0!important}.pk-z small{font-size:.72rem}
.pk,.pk .note,.pk-z span,.pk-z small,.pk td,.pk th,.pk p{color:#111!important}.pk-z.ul b{color:#111}`;
/* 12.12.2026 Vladimir: klik na fakturu → prozor sa artiklima iz te fakture (2026: unosDetalji; 2022–2025: XML iz foldera) */
const STAV={};
function xmlStavke(tx){const x=new DOMParser().parseFromString(tx,"application/xml"),T=(e,n)=>{const q=e&&e.getElementsByTagNameNS("*",n);return q&&q[0]?q[0].textContent.trim():""};
  const L=[...x.getElementsByTagNameNS("*","InvoiceLine"),...x.getElementsByTagNameNS("*","CreditNoteLine")];
  return{kolone:["Artikal","Kol.","JM","Cena","Iznos","PDV %"],redovi:L.map(l=>{const q=l.getElementsByTagNameNS("*","InvoicedQuantity")[0]||l.getElementsByTagNameNS("*","CreditedQuantity")[0];
    const it=l.getElementsByTagNameNS("*","Item")[0];return[T(it,"Name"),q?+q.textContent:"",q?q.getAttribute("unitCode")||"":"",+T(l.getElementsByTagNameNS("*","Price")[0],"PriceAmount")||"",+T(l,"LineExtensionAmount")||"",T(it,"Percent")]})}}
async function stavke(d){if(STAV[d.id])return STAV[d.id];let T=null;
  if(!d.arhiva){try{const D=typeof db!=="undefined"?db:null;const s=D&&await D.doc("unosDetalji/"+d.id).get();T=s&&s.exists?JSON.parse(s.data().tabela||"null"):null}catch(e){}}
  if((!T||!T.redovi||!T.redovi.length)&&d.putanja&&window.GLC&&GLC.arhivaFajl){try{const f=await GLC.arhivaFajl(String(d.putanja).replace(/\.pdf$/i,".xml"));if(f)T=xmlStavke(await f.text())}catch(e){}}
  return STAV[d.id]=T||{kolone:[],redovi:[],nema:true}}
const n2=v=>v===""||v==null||isNaN(+v)?esc(v):(+v).toLocaleString("sr-Latn-RS",{maximumFractionDigits:2});
async function fakPop(id){const d=svi().find(x=>x.id===id);if(!d)return;let o=$("#pkPop");if(!o){o=document.createElement("div");o.id="pkPop";document.body.appendChild(o)}
  const glava=`<div class="pkp-b"><div class="pkp-h"><div><b>${esc(d.partner||"")}</b><br>${d.vrsta==="ulazni"?"Ulazna":"Izlazna"} faktura <b>${esc(d.broj||"")}</b> · ${dIso(d.datum)}</div><button class="u-b" data-pk="pzat" aria-label="Zatvori">✕</button></div>
    <div class="pkp-z">Osnovica <b>${f2(d.osnovica)}</b> · PDV <b>${f2(d.pdv)}</b> · Ukupno <b>${f2(d.iznos)} ${esc(d.valuta&&d.valuta!=="RSD"?d.valuta:"din")}</b>${d.putanja?' <button class="u-b" data-pk="ppdf" data-v="'+esc(id)+'">📄 Otvori PDF</button>':""}</div><div id="pkpS"><p>učitavam stavke…</p></div></div>`;
  o.innerHTML=glava;o.hidden=false;const T=await stavke(d);const el=$("#pkpS");if(!el)return;
  if(T.nema||!T.redovi.length){el.innerHTML='<p>Stavke nisu dostupne'+(d.arhiva?' – XML fajl se čita iz foldera C:\\GREENLAB APP (radi na računaru sa povezanim folderom).':'.')+'</p>';return}
  el.innerHTML=`<table class="gt"><thead><tr>${T.kolone.map((k,i)=>'<th'+(i?' class="r"':'')+'>'+esc(k)+'</th>').join("")}</tr></thead><tbody>${T.redovi.map(r=>'<tr>'+r.map((v,i)=>'<td'+(i?' class="r"':'')+'>'+(i?n2(v):esc(v))+'</td>').join("")+'</tr>').join("")}</tbody></table><p>${T.redovi.length} stavki</p>`}
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("[data-pk]");if(e.target.id==="pkPop"){e.target.hidden=true;return}if(!b)return;
  if(b.dataset.pk==="fak")fakPop(b.dataset.v);else if(b.dataset.pk==="pzat"){$("#pkPop").hidden=true}
  else if(b.dataset.pk==="ppdf"){const d=svi().find(x=>x.id===b.dataset.v);try{const f=await GLC.arhivaFajl(d.putanja);if(!f)throw 0;const u=URL.createObjectURL(f);window.open(u,"_blank");setTimeout(()=>URL.revokeObjectURL(u),60000)}catch(x){alert("PDF nije dostupan na ovom računaru (folder C:\\GREENLAB APP).")}}});
/* 12.12.2026 Vladimir: špediter – svaka faktura = jedan uvoz, razdvojeno: carina, PDV na uvoz, takse, prevoz, troškovi trećih lica, NJIHOVA usluga, PDV na njihov račun */
const SK=[["car","Carina"],["pdvU","PDV na uvoz"],["tak","Takse"],["prev","Prevoz"],["tre","Troškovi trećih lica"],["skl","Skladište"],["usl","Njihova usluga"]];
function spKat(n){n=String(n||"");return /carinski\s*pdv/i.test(n)?"pdvU":/^\s*carina/i.test(n)?"car":/taks/i.test(n)?"tak":/vozarin|transport|prevoz/i.test(n)?"prev":/tro[sš]ak po ra[cč]un/i.test(n)?"tre":/magacin|skladi|manipulativ/i.test(n)?"skl":"usl"}
const SPJ={};
function spedHtml(F){const fal=F.filter(d=>!STAV[d.id]);if(fal.length&&!SPJ.radi){SPJ.radi=true;Promise.all(fal.map(stavke)).then(()=>{SPJ.radi=false;crtaj()})}
  if(fal.length)return '<h4>🚚 Troškovi po uvozu</h4><p>učitavam stavke '+(F.length-fal.length)+' / '+F.length+'…</p>';
  const D=(dev()||{}).d||{},FK=(D.fakture||[]).map(q=>({jci:String(q[10]||"").replace(/\D/g,"").replace(/^0+/,""),t:q[0]+" "+q[2]+(q[9]?" – "+q[9]:"")})).filter(q=>q.jci);
  const R=F.slice().sort((a,b)=>String(b.datum||"").localeCompare(String(a.datum||""))).map(d=>{const T=STAV[d.id]||{redovi:[]},z={pdv20:0};SK.forEach(([k])=>z[k]=0);const J=new Set();
    (T.redovi||[]).forEach(q=>{const k=spKat(q[0]),v=+q[4]||0;z[k]+=v;if(+q[5]>0)z.pdv20+=v*(+q[5])/100;const m=String(q[0]).match(/\d{4,5}-\d{4}-(\d{6})/);if(m)J.add(m[1].replace(/^0+/,""))});
    const roba=[...J].map(j=>{const x=FK.find(q=>q.jci===j||q.jci.endsWith(j)||j.endsWith(q.jci));return x?x.t:""}).filter(Boolean);
    return{d,z,J:[...J],roba,nema:!(T.redovi||[]).length}});
  const U={pdv20:0,iz:0};SK.forEach(([k])=>U[k]=0);R.forEach(x=>{SK.forEach(([k])=>U[k]+=x.z[k]);U.pdv20+=x.z.pdv20;U.iz+=+x.d.iznos||0});
  const n=R.length||1,usl=x=>x.z.usl+x.z.skl;
  return `<h4>🚚 Troškovi po uvozu (${R.length} faktura)</h4><div class="pk-zr"><div class="pk-z ul"><span>Njihova usluga (bez PDV)</span><b>${f0(U.usl+U.skl)} din</b><small>prosečno ${f0((U.usl+U.skl)/n)} din po uvozu</small></div><div class="pk-z"><span>Carina + PDV na uvoz</span><b>${f0(U.car+U.pdvU)} din</b><small>carina ${f0(U.car)} · PDV uvoz ${f0(U.pdvU)}</small></div><div class="pk-z"><span>Takse, prevoz, treća lica</span><b>${f0(U.tak+U.prev+U.tre)} din</b><small>takse ${f0(U.tak)} · prevoz ${f0(U.prev)} · treći ${f0(U.tre)}</small></div><div class="pk-z iz"><span>Ukupno plaćeno njima</span><b>${f0(U.iz)} din</b><small>od toga PDV 20% ${f0(U.pdv20)}</small></div></div>
   <div class="scr" style="max-height:46vh"><table class="gt pk-t"><thead><tr><th>Datum</th><th>Faktura</th><th>JCI · roba</th><th class="r">Carina</th><th class="r">PDV uvoz</th><th class="r">Takse</th><th class="r">Prevoz</th><th class="r">Treća lica</th><th class="r"><b>Njihova usluga</b></th><th class="r">PDV 20%</th><th class="r">Ukupno</th></tr></thead><tbody>
   ${R.map(x=>`<tr class="kl" data-pk="fak" data-v="${esc(x.d.id)}"><td>${dIso(x.d.datum)}</td><td>${esc(x.d.broj||"")}</td><td title="${esc(x.roba.join(" | "))}">${x.J.length?"JCI "+esc(x.J.join(", ")):""}${x.roba.length?" · "+esc(x.roba[0]):""}${x.nema?"stavke nedostupne":""}</td><td class="r">${x.z.car?f0(x.z.car):""}</td><td class="r">${x.z.pdvU?f0(x.z.pdvU):""}</td><td class="r">${x.z.tak?f0(x.z.tak):""}</td><td class="r">${x.z.prev?f0(x.z.prev):""}</td><td class="r">${x.z.tre?f0(x.z.tre):""}</td><td class="r"><b>${f0(usl(x))}</b></td><td class="r">${f0(x.z.pdv20)}</td><td class="r"><b>${f0(x.d.iznos)}</b></td></tr>`).join("")}
   <tr><td colspan="3"><b>UKUPNO</b></td><td class="r"><b>${f0(U.car)}</b></td><td class="r"><b>${f0(U.pdvU)}</b></td><td class="r"><b>${f0(U.tak)}</b></td><td class="r"><b>${f0(U.prev)}</b></td><td class="r"><b>${f0(U.tre)}</b></td><td class="r"><b>${f0(U.usl+U.skl)}</b></td><td class="r"><b>${f0(U.pdv20)}</b></td><td class="r"><b>${f0(U.iz)}</b></td></tr></tbody></table></div>
   <p>Njihova usluga = naša usluga, bankarska garancija, formulari, zahtevi, prijava robe, skladište. Treća lica = troškovi koje samo prefakturišu (aerodrom, skladište, inspekcija). Pređite mišem preko JCI da vidite robu. Klik na red = sve stavke i PDF.</p>`}
/* 12.12.2026 Vladimir: 📞 Dugovanja kupaca – po danima kašnjenja (30/60/90/120/150/365/730), telefon, linija.
   Izvor: poslovna/dugovanja {stanje:"YYYY-MM-DD", red:[[pib,naziv,broj,datum,rok,otvoreno]]} = otvorene stavke od knjigovođe (IOS),
   + izlazne SEF fakture posle tog datuma, umanjene za uplate iz izvoda (kad izvodi stignu). Bez početnog stanja ništa se ne izmišlja. */
const DG={doc:null,ucit:false,kor:"120",g:119,lin:"",otv:{}};
/* 12.12.2026 Vladimir: pragovi uključuju i taj dan (120 dana = kasni 120 ili više, tj. >119); podrazumevano 120 */const KOR=[["sve","Svi dužnici",0],["30","30+ dana",29],["60","60+ dana",59],["90","90+ dana",89],["120","120+ dana",119],["150","150+ dana",149],["365","1+ godina",364],["730","2+ godine",729]];
function dugUcitaj(){if(DG.ucit)return;DG.ucit=true;let D=null;try{D=typeof db!=="undefined"?db:null}catch(e){}if(!D)return;D.doc("poslovna/dugovanja").get().then(x=>{DG.doc=x.exists?x.data():null;dugCrtaj();document.dispatchEvent(new Event("gl-dug"))}).catch(()=>{})}
function dugStavke(){const d0=DG.doc;if(!d0||!d0.stanje)return null;const dan=new Date().toISOString().slice(0,10),dd=(a,b)=>Math.floor((new Date(a)-new Date(b))/864e5);
  const L=(d0.red||[]).map(q=>({pib:String(q[0]||""),naziv:q[1],broj:q[2],datum:q[3],rok:q[4]||q[3],iznos:+q[5]||0}));
  svi().filter(d=>d.vrsta==="izlazni"&&vazi(d)&&String(d.datum||"")>d0.stanje&&!d.placeno).forEach(d=>L.push({pib:String(d.pib||""),naziv:d.partner,broj:d.broj,datum:d.datum,rok:d.rok&&d.rok>=d.datum?d.rok:d.datum,iznos:+d.iznos||0,id:d.id}));
  const U=d0.usaglaseno||{};L.forEach(x=>x.dana=dd(dan,x.rok));return L.filter(x=>x.iznos>0.5&&!(U[x.pib||x.naziv]&&String(x.datum)<=U[x.pib||x.naziv]))}
/* ✓ Usaglašeno: Vladimir kaže da je kupac na nuli (gotovina, kompenzacija...) → sve fakture do danas se brišu iz duga, nove se opet računaju */
function dugUsag(k,ponisti){const dan=new Date().toISOString().slice(0,10);if(!ponisti&&!confirm("Kupac je izmiren – stanje 0 na dan "+dIso(dan)+"?\nSve njegove fakture do danas se skidaju iz duga."))return;
  const U=Object.assign({},DG.doc.usaglaseno||{});if(ponisti)delete U[k];else U[k]=dan;DG.doc.usaglaseno=U;dugCrtaj();const po=$("#pkPop");if(po&&!ponisti)po.hidden=true;
  db.doc("poslovna/dugovanja").update({usaglaseno:U}).catch(e=>alert("Nije sačuvano: "+e.message))}
function dugHtml(){dugUcitaj();const L=dugStavke();
  if(!L)return '<div class="pk"><h3>📞 Dugovanja kupaca</h3><p><b>Čeka početno stanje.</b> Program ne zna ko je šta platio dok ne dobije <b>otvorene stavke kupaca od knjigovođe</b> (IOS na dan 30.11.2026, sa brojem fakture, datumom, rokom i neplaćenim iznosom). Spustite taj Excel/PDF u ZA CLAUDE – upisujem ga, a od tada program sam dodaje nove fakture sa SEF-a i skida uplate iz izvoda.</p><p>Tada ovde: kupci poređani po najdužem kašnjenju, grupe <b>preko 30 / 60 / 90 / 120 / 150 dana, preko 1 i preko 2 godine</b>, sa telefonom (klik = poziv), mejlom i linijom; i izbor po liniji dostave.</p></div>';
  const P={};L.forEach(x=>{const k=x.pib||x.naziv;const p=P[k]||(P[k]={k,naziv:x.naziv,pib:x.pib,st:[],uk:0,pr:0,max:-1e9});p.st.push(x);p.uk+=x.iznos;if(x.dana>0)p.pr+=x.iznos;p.max=Math.max(p.max,x.dana)});
  let A=Object.values(P);A.forEach(p=>{const k=kontakt({pib:p.pib,partner:p.naziv});p.kon=k;p.lin=k&&k.linijaId?KL.lin[k.linijaId]||k.linijaId:""});
  const lin=[...new Set(A.map(p=>p.lin).filter(Boolean))].sort();if(DG.lin)A=A.filter(p=>p.lin===DG.lin);
  const kor=KOR.map(([id,t,g])=>{const S=A.filter(p=>id==="sve"?p.max>0:p.max>g);return{id,t,n:S.length,s:S.reduce((a,p)=>a+p.st.filter(x=>x.dana>g).reduce((b,x)=>b+x.iznos,0),0)}});
  const g=(KOR.find(q=>q[0]===DG.kor)||KOR[0])[2];DG.P={};A.forEach(p=>DG.P[p.k]=p);DG.g=g;const V=A.filter(p=>DG.kor==="sve"?p.max>0:p.max>g).sort((a,b)=>(dugOpN(b.k)>0)-(dugOpN(a.k)>0)||b.max-a.max||b.pr-a.pr);
  const nd=DG.doc.nedostaju?String(DG.doc.nedostaju).split(",").reduce((o,n)=>{n=+n;const l=o[o.length-1];if(l&&l[1]===n-1)l[1]=n;else o.push([n,n]);return o},[]).map(([x,y])=>x===y?x:x+"–"+y).join(", "):"";
  return `<div class="pk"><p style="margin:0 0 6px">Fakture: SEF do danas · uplate: izvodi do <b>${dIso(DG.doc.uplateDo||DG.doc.stanje)}</b>${nd?' · <b style="color:#c8102e!important">fale izvodi br. '+esc(nd)+'</b>':""}</p>
   <div class="pk-f">${kor.map(k=>`<button class="u-b${DG.kor===k.id?" on":""}" data-pk="dkor" data-v="${k.id}" style="${DG.kor===k.id?"background:#111;color:#fff":""}">${k.t} <b>${k.n}</b> · ${f0(k.s)}</button>`).join("")}
   <select data-pk="dlin" aria-label="Linija"><option value="">Sve linije</option>${lin.map(l=>'<option'+(l===DG.lin?" selected":"")+'>'+esc(l)+'</option>').join("")}</select></div>
   <p style="margin:4px 0 8px;padding:6px 10px;background:#fdecec;border-left:4px solid #c8102e;border-radius:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b>${DG.kor==="sve"?"Prikaz: svi kupci sa dospelim, a neplaćenim računima":"Prikaz: zaostala plaćanja "+(g+1)+" ili više dana posle valute (roka plaćanja)"}</b> · crveno = računi u tom kašnjenju</p>
   <div class="scr" style="max-height:60vh"><table class="gt pk-t pk-dg"><colgroup><col style="width:31%"><col style="width:16%"><col style="width:11%"><col style="width:8%"><col style="width:12%"><col style="width:12%"><col style="width:10%"></colgroup><thead><tr><th>Kupac</th><th>Telefon</th><th>Linija</th><th class="r">Kasni</th><th class="r">${g?(g>=364?Math.round((g+1)/365)+"+ god.":(g+1)+"+ dana"):"Dospelo"}</th><th class="r">Ukupno duguje</th><th>Zvao</th></tr></thead><tbody>
   ${V.map(p=>{const T=p.kon?telovi(p.kon):[],Z=(DG.doc.pozvan||{})[p.k],SG=g?p.st.filter(x=>x.dana>g):p.st,sg=g?SG.reduce((a,x)=>a+x.iznos,0):p.pr,ost=p.st.length-SG.length;
     return `<tr class="kl" data-pk="dpop" data-v="${esc(p.k)}"${dugOpN(p.k)?' style="background:#fff7f7"':""}><td title="${esc(p.naziv)}">${dugOpBadge(p.k)}<b>${esc(p.naziv)}</b></td><td>${T[0]?'<a href="tel:'+esc(T[0].t.replace(/[^0-9+]/g,""))+'" class="pk-tel">📞 '+esc(T[0].t)+'</a>':'<span style="color:#c8102e!important">nema tel.</span>'}</td><td title="${esc(p.lin)}">${esc(p.lin)}</td><td class="r" style="color:${p.max>90?"#c8102e":"#111"}!important;font-weight:700">${p.max} d</td><td class="r"><b>${f0(sg)}</b></td><td class="r">${f0(p.uk)}</td><td>${Z?'<button class="u-b" data-pk="dpop" data-v="'+esc(p.k)+'" title="'+esc(Z.n||"")+'" style="background:#fdecec;padding:2px 6px"><span class="dg-dot'+(Z.d===new Date().toISOString().slice(0,10)?' sv':'')+'"></span> '+dIso(Z.d).slice(0,6)+'</button>':'<button class="u-b" style="padding:2px 6px" data-pk="dzvao" data-v="'+esc(p.k)+'" title="Upiši poziv">☐ Zvao</button>'}</td></tr>`
   }).join("")||'<tr><td colspan="7">Nema dužnika u ovoj grupi.</td></tr>'}
   </tbody></table></div><p>Klik na kupca = njegova kartica duga. Klik na broj telefona = poziv. ☐ Zvao = upiši poziv.</p>
   ${Object.keys(DG.doc.usaglaseno||{}).length?`<details><summary>Usaglašeni kupci (${Object.keys(DG.doc.usaglaseno).length})</summary><table class="gt"><tbody>${Object.entries(DG.doc.usaglaseno).map(([k,d])=>{const n=(svi().find(x=>String(x.pib||x.partner)===k)||{}).partner||k;return '<tr><td>'+esc(n)+'</td><td>na nuli od '+dIso(d)+'</td><td><button class="u-b" data-pk="dusagx" data-v="'+esc(k)+'">poništi</button></td></tr>'}).join("")}</tbody></table></details>`:""}
   ${(DG.doc.nepovezane||[]).length?`<details><summary>Uplate koje program nije mogao da poveže sa kupcem (${DG.doc.nepovezane.length} · ${f0(DG.doc.nepovezane.reduce((a,q)=>a+q[2],0))} din)</summary><div class="scr" style="max-height:30vh"><table class="gt"><tbody>${DG.doc.nepovezane.map(q=>'<tr><td>'+dIso(q[0])+'</td><td>'+esc(q[1])+'</td><td class="r">'+f0(q[2])+'</td><td>'+esc(q[3])+'</td></tr>').join("")}</tbody></table></div></details>`:""}
   ${(DG.doc.preplate||[]).length?`<details><summary>Kupci koji su 2026. platili više nego što je fakturisano – verovatno stari dug iz 2025. (${DG.doc.preplate.length})</summary><table class="gt"><tbody>${DG.doc.preplate.sort((a,b)=>b[2]-a[2]).map(q=>'<tr><td>'+esc(q[1])+'</td><td class="r">'+f0(q[2])+'</td></tr>').join("")}</tbody></table></details>`:""}</div>`}
/* 12.12.2026 Vladimir: čekiranje „zvao za plaćanje“ (datum + kratka napomena) */
function dugZvao(k,brisi){const Z=Object.assign({},DG.doc.pozvan||{}),dan=new Date().toISOString().slice(0,10),x=Z[k];
  if(brisi){if(!x||!confirm("Obrisati poslednji poziv ("+dIso(x.d)+")?"))return;const h=(x.h||[]).slice();if(h.length){const[d,n]=h.shift();Z[k]={d,n,h}}else delete Z[k]}
  else{const n=prompt("Zvao za plaćanje – šta je rekao? (npr. platiće do 20.12.) – može i prazno","");if(n===null)return;const h=x?[[x.d,x.n||""],...(x.h||[])].slice(0,20):[];Z[k]={d:dan,n:n.trim().slice(0,80),h}}
  DG.doc.pozvan=Z;dugCrtaj();if(!$("#pkPop")?.hidden&&DG.popK===k)dugPop(k);db.doc("poslovna/dugovanja").update({pozvan:Z}).catch(e=>alert("Nije sačuvano: "+e.message))}
/* 12.12.2026 Vladimir: obaveštenje o dugovanju – mejl kupcu (Gmail, dozvola gmail.send) i štampa */
function dugUpl(x){plcUcitaj();const S=svi();const d=(x.id&&S.find(y=>y.id===x.id))||S.find(y=>y.vrsta==="izlazni"&&y.broj===x.broj&&(!x.pib||String(y.pib||"")===x.pib));const L=(d&&PLC.doc&&PLC.doc.f&&PLC.doc.f[d.id])||[];const i=d?Math.abs(+d.iznos||0):null;const u=L.length?L.reduce((a,q)=>a+(+q[1]||0),0):(i!=null?Math.max(0,i-x.iznos):0);return{L,u}}
function dugIzn(x){const S=svi();const d=(x.id&&S.find(y=>y.id===x.id))||S.find(y=>y.vrsta==="izlazni"&&y.broj===x.broj&&(!x.pib||String(y.pib||"")===x.pib));return d?Math.abs(+d.iznos||0):null}
function dugObav(k,stampa){const p=DG.P[k],dan=new Date().toISOString().slice(0,10),L=p.st.slice().sort((a,b)=>String(a.datum).localeCompare(String(b.datum)));
  const B="#1f5a32",td='style="border-bottom:1px solid #d5ddd6;padding:6px 8px;white-space:nowrap"',tr='style="border-bottom:1px solid #d5ddd6;padding:6px 8px;text-align:right;white-space:nowrap"',th='style="background:'+B+';color:#fff;padding:7px 8px;text-align:left;font-weight:600;white-space:nowrap"',thr='style="background:'+B+';color:#fff;padding:7px 8px;text-align:right;font-weight:600;white-space:nowrap"';
  const LOGO="https://greeninfoserbia.github.io/greenlab-portal/img/greenlab-logo.jpg",nd=p.uk-p.pr,G=DG.g||0,nG=L.filter(x=>x.dana>G).length;
  return '<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;color:#111;max-width:720px">'
   +'<table style="width:100%;border-collapse:collapse;border-bottom:3px solid '+B+';margin-bottom:18px"><tr><td style="padding:0 0 10px;vertical-align:middle"><img src="'+LOGO+'" alt="Greenlab" style="height:54px"></td>'
   +'<td style="padding:0 0 10px;text-align:right;font-size:12px;color:#333;vertical-align:middle"><b style="font-size:14px;color:'+B+'">GREENLAB DOO</b><br>Žiča 53, 36101 Kraljevo<br>PIB 104414747 · MB 20154870<br>Tel. 062 404 073</td></tr></table>'
   +'<p style="margin:0 0 4px;font-size:12px;color:#555">Kraljevo, '+dIso(dan)+'</p>'
   +'<p style="margin:0 0 16px">Za: <b>'+esc(p.naziv)+'</b></p>'
   +'<p class="dg-nas" style="margin:0 0 14px;font-size:16px;font-weight:700;color:'+B+';letter-spacing:.02em">'+(dugOpN(k)>=1?(dugOpN(k)+1)+'. podsetnik o otvorenim računima':'Ljubazni podsetnik o otvorenim računima')+'</p>'
   +'<p>Poštovani,</p>'
   +'<p>pre svega želimo da Vam se zahvalimo na saradnji i poverenju koje nam ukazujete. Veoma cenimo što ste deo kruga naših partnera.</p>'
   +'<p>Ovim putem želimo da Vas podsetimo da su, prema našoj evidenciji, sledeći računi još uvek otvoreni:</p>'
   +'<table style="border-collapse:collapse;font-size:13px;width:100%;margin:6px 0 12px"><tr><th '+th+'>Račun</th><th '+th+'>Datum</th><th '+th+'>Valuta plaćanja</th><th '+thr+'>Kasni</th><th '+thr+'>Iznos računa</th><th '+thr+'>Preostalo za uplatu</th></tr>'
   +L.map(x=>'<tr'+(x.dana>G?' style="background:#fdecec;color:#9b0d23"':x.dana>0?'':' style="color:#555"')+'><td '+td+'>'+esc(x.broj||"")+'</td><td '+td+'>'+dIso(x.datum)+'</td><td '+td+'>'+dIso(x.rok)+(x.dana>0?'':' <span style="font-size:11px">(nije dospelo)</span>')+'</td><td '+tr+'>'+(x.dana>0?(x.dana>G?'<b>'+x.dana+' dana</b>':x.dana+' dana'):'–')+'</td><td '+tr+'>'+(dugIzn(x)==null?"–":f2(dugIzn(x)))+'</td><td '+tr+'><b>'+f2(x.iznos)+'</b></td></tr>').join("")
   +'<tr><td '+td+' colspan="5"><b>Ukupno otvoreno</b></td><td '+tr+'><b>'+f2(p.uk)+' RSD</b></td></tr>'
   +(nd>0.5?'<tr><td '+td+' colspan="5">od toga dospelo za plaćanje</td><td '+tr+'><b style="color:'+B+'">'+f2(p.pr)+' RSD</b></td></tr>':'')+'</table>'
   +(nG?'<p style="margin:0 0 12px;font-size:13px"><span style="display:inline-block;width:12px;height:12px;background:#fdecec;border:1px solid #9b0d23;vertical-align:middle"></span> Crveno su označeni računi kojima je valuta (rok plaćanja) istekla'+(G?' pre '+(G+1)+' ili više dana':'')+' – njihovo izmirenje Vas posebno molimo.</p>':'')
   +'<p>Bili bismo Vam veoma zahvalni ako biste '+(nd>0.5?'dospeli iznos':'navedeni iznos')+' uplatili na naš tekući račun <b>205-0000000173709-45</b> (NLB Komercijalna banka), uz broj računa u pozivu na broj.</p>'
   +'<p>Redovno izmirenje obaveza omogućava nam da i mi na vreme izmirujemo obaveze prema našim dobavljačima, kako bismo Vam i ubuduće obezbedili pouzdano snabdevanje i kvalitetnu uslugu.</p>'
   +'<p style="font-size:13px;color:#333">Uplate su proknjižene zaključno sa '+dIso(DG.doc.uplateDo||DG.doc.stanje)+' Ukoliko ste u međuvremenu izvršili uplatu, molimo Vas da ovaj podsetnik smatrate bespredmetnim, uz naše izvinjenje. Ako primetite bilo kakvo neslaganje, slobodno nas pozovite – rado ćemo zajedno uskladiti stanje.</p>'
   +'<p>Još jednom Vam zahvaljujemo i radujemo se nastavku uspešne saradnje.</p>'
   +'<p style="margin-top:18px">S poštovanjem,<br><b>Greenlab doo Kraljevo</b><br><span style="font-family:Segoe Script,Brush Script MT,cursive;font-size:20px;color:#1f3a8a">Vladimir Krstić</span><br><span style="font-size:13px">Vladimir Krstić</span></p>'
   +(stampa?'<table style="width:100%;margin-top:36px;font-size:12px;color:#333"><tr><td style="width:50%"></td><td style="text-align:center;border-top:1px solid #333;padding-top:4px">M.P. &nbsp;&nbsp;&nbsp; Potpis ovlašćenog lica</td></tr></table>':'')
   +'</div>'}

function dugPreg(k){const p=DG.P&&DG.P[k];if(!p)return;const o=$("#pkPop");if(!o)return;const kon=p.kon||{},M=[kon.mejl,...(kon.kontakti||[]).map(c=>c.mejl1)].filter(Boolean);
  o.innerHTML='<div class="pkp-b" style="width:min(860px,96vw)"><div class="pkp-h"><div><div style="font-size:.8rem;font-weight:700;letter-spacing:.05em;color:#1f5a32">PODSETNIK KLIJENTU – tačno ovo dobija klijent</div><b>'+esc(p.naziv)+'</b> <span class="note">'+(M.length?"✉ "+esc(M[0]):'<span style="color:#c8102e">nema mejla – može samo štampa</span>')+'</span></div><button class="u-b" data-pk="pzat" aria-label="Zatvori">✕</button></div>'
   +'<p style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px"><button class="u-b" data-pk="dnaz" data-v="'+esc(k)+'">← Nazad</button><button class="u-b" style="background:#111;color:#fff" data-pk="dstamp" data-v="'+esc(k)+'">🖨 Štampaj</button><button class="u-b" style="background:#1d4ed8;color:#fff" data-pk="dmejl" data-v="'+esc(k)+'">✉ Pošalji mejlom</button></p>'
   +'<style>#pkPop .dg-dok b{font-weight:700!important}#pkPop .dg-dok .dg-nas{font-weight:700!important;font-size:16px!important}#pkPop .dg-dok td,#pkPop .dg-dok th{font-size:13px!important}#pkPop .dg-dok th{color:#fff!important}</style><div class="dg-dok" style="border:1px solid #ccc;border-radius:8px;padding:28px 32px;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.08)">'+dugObav(k,true)+'</div></div>';o.hidden=false;o.querySelector(".pkp-b").scrollTop=0}
function dugStampa(k){setTimeout(()=>{if(confirm("Da li je ovaj podsetnik predat ili poslat klijentu?\n\nOK = upiši kao opomenu br. "+(dugOpN(k)+1)+"\nOtkaži = samo sam pogledao/odštampao"))dugOpomena(k,"štampa")},1500);const w=window.open("","_blank");if(!w)return alert("Pregledač je blokirao novi prozor – dozvolite iskačuće prozore.");
  w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Podsetnik – '+esc(DG.P[k].naziv)+'</title><style>@page{size:A4;margin:0}body{margin:0;padding:16mm 18mm}</style></head><body>'+dugObav(k,true)+'</body></html>');w.document.close();setTimeout(()=>{w.focus();w.print()},300)}
async function dugToken(nov){try{const o=JSON.parse(sessionStorage.getItem("glGm")||"null");if(!nov&&o&&o.t&&o.do>Date.now()+60000)return o.t}catch(e){}
  let a;try{a=firebase.app("gmail")}catch(e){a=firebase.initializeApp(firebase.app().options,"gmail")}
  const pr=new firebase.auth.GoogleAuthProvider();pr.addScope("https://www.googleapis.com/auth/gmail.send");pr.setCustomParameters({prompt:nov?"consent":"select_account"});
  const x=await a.auth().signInWithPopup(pr),t=x&&x.credential&&x.credential.accessToken;if(!t)throw new Error("Google nije dao dozvolu za slanje");
  sessionStorage.setItem("glGm",JSON.stringify({t,do:Date.now()+50*60000,ko:String(x.user&&x.user.email||"")}));return t}
async function dugMejl(k){const p=DG.P[k],kon=p.kon||{},M=[kon.mejl,...(kon.kontakti||[]).map(c=>c.mejl1)].filter(Boolean);
  let to=prompt("Mejl kupca "+p.naziv+(M.length?"":" (nije upisan u Klijenti – upišite adresu)")+":",M[0]||"");if(to===null)return;to=to.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to))return alert("Neispravna mejl adresa.");
  const st=DG.doc.uplateDo||DG.doc.stanje,star=(Date.now()-new Date(st))/864e5>3;
  if(!confirm("Poslati obaveštenje o dugovanju ("+f0(p.uk)+" din, "+p.st.length+" faktura) na "+to+"?"+(star?"\n\n⚠ PAŽNJA: uplate su proverene samo do "+dIso(st)+" (nedostaju izvodi). Kupac je možda u međuvremenu platio.":"")))return;
  const NL="\r\n",b64=t=>{const u=new TextEncoder().encode(t);let x="";for(let i=0;i<u.length;i+=0x8000)x+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(x)};
  const raw="To: "+to+NL+"Subject: =?UTF-8?B?"+b64("Greenlab – ljubazni podsetnik o otvorenim računima")+"?="+NL+"MIME-Version: 1.0"+NL+"Content-Type: text/html; charset=UTF-8"+NL+"Content-Transfer-Encoding: base64"+NL+NL+b64(dugObav(k)).replace(/.{76}/g,"/* 12.12.2026 Vladimir: klik na dužnika → prozor sa njegovom karticom duga */"+NL);
  const enc=b64(raw).replace(/[+]/g,"-").replace(/[/]/g,"_").replace(/=+$/,"");
  const sl=t=>fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send",{method:"POST",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify({raw:enc})});
  try{let t=await dugToken(false),x=await sl(t);if(x.status===401){t=await dugToken(true);x=await sl(t)}if(!x.ok){let m="";try{m=(await x.json()).error.message}catch(e){}throw new Error(x.status+" "+m)}
    dugZvaoUpis(k,"✉ poslat mejl na "+to);dugOpomena(k,"mejl");alert("✓ Poslato na "+to+"\nUpisana opomena br. "+dugOpN(k))}
  catch(e){if(/popup-closed|cancelled-popup/.test(String(e&&e.code)))return;alert("Slanje nije uspelo: "+String(e&&e.message||e).slice(0,200))}}
/* 12.12.2026 Vladimir: brojač poslatih opomena (podsetnika); kupci sa opomenom idu na vrh liste */
const dugOpN=k=>((DG.doc&&DG.doc.opomene||{})[k]||[]).length;
const dugOpBadge=k=>{const n=dugOpN(k);if(!n)return"";const L=DG.doc.opomene[k],z=L[L.length-1];return '<span title="Poslato opomena: '+n+' · poslednja '+dIso(z[0])+' ('+z[1]+')" style="display:inline-block;min-width:20px;height:20px;line-height:20px;border-radius:50%;background:#c8102e;color:#fff!important;font-weight:700;font-size:.78rem;text-align:center;margin-right:6px;vertical-align:middle">'+n+'</span>'};
function dugOpomena(k,kako,brisi){const O=Object.assign({},DG.doc.opomene||{}),L=(O[k]||[]).slice();if(brisi)L.pop();else L.push([new Date().toISOString().slice(0,10),kako]);if(L.length)O[k]=L;else delete O[k];DG.doc.opomene=O;dugCrtaj();if(DG.popK===k&&!$("#pkPop")?.hidden&&!$("#pkPop .dg-dok"))dugPop(k);db.doc("poslovna/dugovanja").update({opomene:O}).catch(e=>alert("Opomena nije sačuvana: "+e.message))}
function dugZvaoUpis(k,n){const Z=Object.assign({},DG.doc.pozvan||{}),x=Z[k],h=x?[[x.d,x.n||""],...(x.h||[])].slice(0,20):[];Z[k]={d:new Date().toISOString().slice(0,10),n,h};DG.doc.pozvan=Z;dugCrtaj();if(DG.popK===k)dugPop(k);db.doc("poslovna/dugovanja").update({pozvan:Z}).catch(()=>{})}
/* 12.12.2026 Vladimir: klik na dužnika → prozor sa njegovom karticom duga */
function dugKartica(k){const o=$("#pkPop");if(o)o.hidden=true;const t=document.createElement("span");t.dataset.pl="kkup";t.hidden=true;document.body.appendChild(t);t.click();t.remove();ST.god="";ST.mes="";ST.otv=k;crtaj();const i=$("#plB");if(i)i.scrollTop=0;const p=$("#plInfo");if(p)p.scrollIntoView({block:"start"})}
function dugPop(k){const p=DG.P&&DG.P[k];if(!p)return;DG.popK=k;let o=$("#pkPop");if(!o){o=document.createElement("div");o.id="pkPop";document.body.appendChild(o)}
  const g=DG.g||0,T=p.kon?telovi(p.kon):[],Z=(DG.doc.pozvan||{})[k],dan=new Date().toISOString().slice(0,10),pg=p.st.filter(x=>x.dana>g).reduce((a,x)=>a+x.iznos,0);
  const poz=Z?[[Z.d,Z.n||""],...(Z.h||[])]:[];
  o.innerHTML=`<div class="pkp-b"><div class="pkp-h"><div><div style="font-size:.8rem;font-weight:700;letter-spacing:.05em;color:#c8102e">KARTICA DUGOVANJA</div><b style="font-size:1.15rem">${esc(p.naziv)}</b><br>${T.length?T.map(telLink).join(" · "):'<span style="color:#c8102e">nema telefona – upisati u Klijenti</span>'}${p.lin?" · 🚚 "+esc(p.lin):""}</div><button class="u-b" data-pk="pzat" aria-label="Zatvori">✕</button></div>
   <p style="font-size:1.05rem;margin:6px 0">Ukupno duguje <b style="color:#c8102e">${f0(p.uk)}</b> · dospelo <b>${f0(p.pr)}</b>${g?" · "+(g+1)+"+ dana <b>"+f0(pg)+"</b>":""} · najstarije kašnjenje <b>${p.max} dana</b>${(()=>{if(!PLC.doc)return"";const F=PLC.doc.f||{};let z=null,n=0,su=0;svi().forEach(d=>{if(d.vrsta!=="izlazni"||(String(d.pib||"")!==p.pib&&d.partner!==p.naziv))return;(F[d.id]||[]).forEach(q=>{if(q[2]==="komp")return;n++;su+=+q[1]||0;if(!z||q[0]>z[0])z=q})});return z?' · <span style="color:#1d4ed8">uplate 2026: <b>'+n+'×, '+f0(su)+'</b> · poslednja '+dIso(z[0])+' <b>'+f0(z[1])+'</b></span>':' · <b style="color:#c8102e">nema nijedne uplate u 2026.</b>'})()}</p>
   <p style="margin:2px 0 4px;font-size:.85rem"><span style="display:inline-block;width:12px;height:12px;background:#fdecec;border:1px solid #c8102e;vertical-align:middle"></span> crveno = ${g?"zaostalo plaćanje "+(g+1)+" ili više dana posle valute":"dospelo, a nije plaćeno"} <span class="note">(menja se selektorom u Dugovanjima)</span></p><div style="max-height:46vh;overflow:auto"><table class="gt" style="width:100%"><thead><tr><th>Faktura</th><th>Datum</th><th>Rok</th><th class="r">Kasni</th><th class="r">Iznos računa</th><th>Uplaćeno</th><th class="r">Duguje</th></tr></thead><tbody>
   ${p.st.slice().sort((a,b)=>b.dana-a.dana).map(x=>`<tr${x.dana>g?' style="background:#fdecec"':""}><td><b>${esc(x.broj||"")}</b></td><td>${dIso(x.datum)}</td><td>${dIso(x.rok)}</td><td class="r" style="color:${x.dana>90?"#c8102e":"#111"};font-weight:700">${x.dana>0?x.dana+" d":"u roku"}</td><td class="r">${(()=>{const i=dugIzn(x);return i==null?"–":f0(i)})()}</td><td style="color:#1d4ed8">${(()=>{const U=dugUpl(x);if(!U.u)return"–";const t=U.L.map(q=>dIso(q[0]).slice(0,6)+" "+(q[2]==="komp"?"kompenz. ":"")+f0(q[1])).join(" · ");return'<span title="'+esc(t)+'"><b>'+f0(U.u)+'</b>'+(U.L.length?' <small>('+(U.L.length>1?U.L.length+" upl., posl. ":"")+dIso(U.L[U.L.length-1][0]).slice(0,6)+")</small>":"")+"</span>"})()}</td><td class="r"><b style="color:#c8102e">${f0(x.iznos)}</b></td></tr>`).join("")}</tbody></table></div>
   ${(()=>{const O=(DG.doc.opomene||{})[k]||[];return '<h4 style="margin:12px 0 4px">'+dugOpBadge(k)+'Opomene (podsetnici)</h4>'+(O.length?'<p style="margin:0;white-space:nowrap">'+O.map((q,i)=>(i+1)+'. opomena '+dIso(q[0])+' ('+esc(q[1])+')').join(" · ")+' <button class="u-b" data-pk="dopx" data-v="'+esc(k)+'" style="font-size:.75rem;padding:2px 8px">obriši poslednju</button></p>':'<p class="note">Nije poslata nijedna opomena.</p>')})()}
   <h4 style="margin:12px 0 4px">📞 Pozivi</h4>${poz.length?'<table class="gt"><tbody>'+poz.map((q,i)=>'<tr><td><span class="dg-dot'+(i===0&&q[0]===dan?' sv':'')+'"></span> Pozvan '+dIso(q[0])+'</td><td>'+esc(q[1]||"")+'</td></tr>').join("")+'</tbody></table>':'<p class="note">Još nije zvan.</p>'}
   <p style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="u-b" style="background:#111;color:#fff" data-pk="dzvao" data-v="${esc(k)}">📞 Zvao danas</button>${Z?'<button class="u-b" data-pk="dzvaox" data-v="'+esc(k)+'">Obriši poslednji poziv</button>':""}<button class="u-b" style="background:#1f5a32;color:#fff" data-pk="dpreg" data-v="${esc(k)}">📄 Podsetnik klijentu</button><button class="u-b" style="background:#1d4ed8;color:#fff" data-pk="dkart" data-v="${esc(k)}">📒 Otvori karticu kupca</button><button class="u-b" data-pk="dusag" data-v="${esc(k)}">✓ Usaglašeno – na nuli</button></p></div>`;
  o.hidden=false}
function dugCrtaj(){const i=$("#plInfo");if(i&&!i.hidden&&i.dataset.k==="dug")i.innerHTML=dugHtml()}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-pk]");if(!b||e.target.closest("a"))return;if(b.dataset.pk==="dkor"){DG.kor=b.dataset.v;dugCrtaj()}else if(b.dataset.pk==="dotvk"){DG.otv[b.dataset.v]=!DG.otv[b.dataset.v];dugCrtaj()}else if(b.dataset.pk==="dusag"){dugUsag(b.dataset.v)}else if(b.dataset.pk==="dusagx"){dugUsag(b.dataset.v,true)}else if(b.dataset.pk==="dzvao"){dugZvao(b.dataset.v)}else if(b.dataset.pk==="dzvaox"){dugZvao(b.dataset.v,true)}else if(b.dataset.pk==="dpop"){dugPop(b.dataset.v)}else if(b.dataset.pk==="dmejl"){dugMejl(b.dataset.v)}else if(b.dataset.pk==="dstamp"){dugStampa(b.dataset.v)}else if(b.dataset.pk==="dkart"){dugKartica(b.dataset.v)}else if(b.dataset.pk==="dpreg"){dugPreg(b.dataset.v)}else if(b.dataset.pk==="dopx"){if(confirm("Obrisati poslednju upisanu opomenu?"))dugOpomena(b.dataset.v,"",true)}else if(b.dataset.pk==="dnaz"){dugPop(b.dataset.v)}});
document.addEventListener("change",e=>{if(e.target.dataset&&e.target.dataset.pk==="dlin"){DG.lin=e.target.value;dugCrtaj()}});
window.GLDUG={html:dugHtml,crtaj:dugCrtaj,otvori(){arhiva();dugUcitaj()},ploca(){dugUcitaj();const L=dugStavke();if(!L)return null;const s=L.filter(x=>x.dana>30).reduce((a,x)=>a+x.iznos,0);return{s,n:new Set(L.filter(x=>x.dana>30).map(x=>x.pib||x.naziv)).size}}};
window.GLK={init(){const s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);
    document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-pk]");if(!b||b.tagName==="SELECT")return;const a=b.dataset.pk;
      if(a==="smer"){ST.smer=b.dataset.v;crtaj()}else if(a==="otv"){ST.otv=b.dataset.v;crtaj();const i=$("#plB");if(i)i.scrollTop=0}else if(a==="nazad"){ST.otv=null;crtaj()}});
    document.addEventListener("change",e=>{const t=e.target;if(!t.dataset||!t.dataset.pk)return;if(t.dataset.pk==="god"){ST.god=t.value;ST.mes=""}else if(t.dataset.pk==="mes")ST.mes=t.value;crtaj()});
    document.addEventListener("input",e=>{if(e.target.id==="pkQ"){ST.q=e.target.value;clearTimeout(ST._t);ST._t=setTimeout(crtaj,200)}})},
  html,crtaj,broj,otvori(m){arhiva();ST.otv=null;ST.q="";ST.smer=m||"sve"}};

/* ===== 🌍 Devizni dobavljači – iz tabele Devize (poslovna/godine → deviz): fakture, uplate, avansi, dug ===== */
const DS={otv:null};
const dk=n=>String(n||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]/g," ").trim().split(/\s+/)[0]||"?";
function dev(){let G=null;try{G=(typeof GOD!=="undefined"&&GOD)||null}catch(e){}if(!G)return null;const g=Object.keys(G).sort().reverse().find(y=>G[y]&&G[y].deviz);return g?{god:g,d:G[g].deviz}:null}
function dobavljaci(D){const P={};const uzmi=n=>{const k=dk(n);return P[k]||(P[k]={k,naziv:n,val:"",fak:[],upl:[],av:[]})};
  (D.fakture||[]).forEach(r=>{const p=uzmi(r[0]);if(String(r[0]).length>p.naziv.length)p.naziv=r[0];p.val=p.val||r[1];p.fak.push(r)});
  (D.placanja||[]).forEach(r=>{const p=uzmi(r[2]);p.val=p.val||r[1];p.upl.push(r)});
  (D.avansi||[]).forEach(r=>uzmi(r[0]).av.push(r));
  return Object.values(P).map(p=>{p.dug=p.fak.reduce((a,r)=>a+(+r[7]||0),0);p.fakt=p.fak.reduce((a,r)=>a+(+r[5]||0),0);p.uplS=p.upl.reduce((a,r)=>a+(+r[4]||0),0);p.din=p.upl.reduce((a,r)=>a+(+r[5]||0),0);
    p.avO=p.av.filter(r=>/^Otvoren/i.test(r[6]||"")).reduce((a,r)=>a+(+r[4]||0),0);const dan=new Date().toISOString().slice(0,10);p.kasni=p.fak.filter(r=>+r[7]>0&&r[4]&&r[4]<dan).length;return p})}
const fv=(n,v)=>(n||0).toLocaleString("sr-Latn-RS",{minimumFractionDigits:2,maximumFractionDigits:2})+" "+(v||"");
function devHtml(){const x=dev();if(!x)return '<div class="pk"><p class="note">Tabela Devize još nije učitana (Uvoz podataka).</p></div>';const D=x.d,P=dobavljaci(D);
  if(DS.otv){const p=P.find(q=>q.k===DS.otv);if(p)return devKartica(p,D,x.god);DS.otv=null}
  P.sort((a,b)=>b.dug-a.dug||b.uplS-a.uplS);const sum=v=>P.filter(p=>p.val===v);const kurs=D.kurs||{};
  const uk=["EUR","USD"].map(v=>{const L=sum(v),d=L.reduce((a,p)=>a+p.dug,0),u=L.reduce((a,p)=>a+p.uplS,0);return `<div class="pk-z ul"><span>Dug u ${v}</span><b>${fv(d,v)}</b><small>≈ ${f0(d*(kurs[v]||0))} din · uplaćeno ${x.god}: ${fv(u,v)}</small></div>`}).join("");
  const AO=(D.avansi||[]).filter(q=>/^Otvoren/i.test(q[6]||"")).sort((a,b)=>String(b[3]).localeCompare(String(a[3])));
  const avS=["EUR","USD"].map(v=>{const L=AO.filter(q=>q[1]===v);return L.length?`<div class="pk-z iz"><span>Avansi otvoreni ${v}</span><b>${fv(L.reduce((a,q)=>a+(+q[4]||0),0),v)}</b><small>${L.length} plaćeno unapred – čeka robu, fakturu i JCI</small></div>`:""}).join("");
  const avT=AO.length?`<h4 style="margin:12px 0 6px">💶 Avansna plaćanja – čeka robu (${AO.length})</h4><div class="scr"><table class="gt pk-t"><thead><tr><th>Datum</th><th>Dobavljač</th><th>Predračun</th><th class="r">Iznos</th><th>Šta čeka</th></tr></thead><tbody>${AO.map(q=>`<tr class="kl" data-pk="dotv" data-v="${esc(dk(q[0]))}"><td>${dIso(q[3])}</td><td><b>${esc(q[0])}</b></td><td>${esc(q[2])}</td><td class="r"><b>${fv(+q[4]||0,q[1])}</b>${q[5]?' <span class="note">('+f0(q[5])+' din)</span>':""}</td><td class="note"${/NIJE NAĐENA/.test(q[6])?' style="color:#c8102e!important"':""}>${esc(String(q[6]||"").replace(/^Otvoreno\s*–\s*/,"").replace(/\s*\((SWIFT|izvod)\)/g,"").replace(/(\d{2}\.\d{2})\.2026/g,"$1.").replace(/avans po drugom predračunu /,"avans "))}</td></tr>`).join("")}</tbody></table></div><h4 style="margin:14px 0 6px">Dobavljači – dug</h4>`:"";
  return `<div class="pk"><div class="pk-zr">${uk}${avS}</div>${avT}${D.stanje?'<p class="note" style="margin:0 0 8px">Stanje tabele: '+esc(D.stanje)+' · kurs EUR '+(kurs.EUR||"–")+' · USD '+(kurs.USD||"–")+'</p>':""}
   <div class="scr" style="max-height:56vh"><table class="gt pk-t"><thead><tr><th>Dobavljač</th><th class="r">Fakturisano</th><th class="r">Uplaćeno ${x.god}</th><th class="r">Dug</th><th class="r">Avans otvoren</th><th>Napomena</th></tr></thead><tbody>
   ${P.map(p=>`<tr class="kl" data-pk="dotv" data-v="${esc(p.k)}"><td><b>${esc(p.naziv)}</b> <span class="note">· ${p.fak.length} faktura · ${p.upl.length} uplata</span></td><td class="r">${fv(p.fakt,p.val)}</td><td class="r">${fv(p.uplS,p.val)}</td><td class="r"${p.dug>0?' style="color:#c8102e!important;font-weight:700"':""}>${p.dug>0?fv(p.dug,p.val):"–"}</td><td class="r">${p.avO?fv(p.avO,p.val):""}</td><td class="note">${p.kasni?"⚠ "+p.kasni+" posle roka":""}${(D.pravila||{})[p.naziv]?" · rok plaćanja "+D.pravila[p.naziv]+" mes.":""}</td></tr>`).join("")}
   </tbody></table></div><p class="note">Iz tabele „Banka i devize“. Nove uplate dolaze iz deviznih izvoda i SWIFT poruka.</p></div>`}
function devKartica(p,D,god){const v=p.val;const dan=new Date().toISOString().slice(0,10);
  const F=p.fak.slice().sort((a,b)=>String(b[3]||"").localeCompare(String(a[3]||""))),U=p.upl.slice().sort((a,b)=>String(b[0]).localeCompare(String(a[0])));
  return `<div class="pk"><div class="pk-h"><button class="u-b" data-pk="dnazad">‹ Svi devizni dobavljači</button><div class="pk-hn"><h3>${esc(p.naziv)}</h3><p>valuta ${esc(v)}${(D.pravila||{})[p.naziv]?" · rok plaćanja "+D.pravila[p.naziv]+" mes.":""}</p></div></div>
   <div class="pk-zr"><div class="pk-z ul"><span>Dug</span><b>${fv(p.dug,v)}</b><small>${p.kasni?"⚠ "+p.kasni+" faktura posle roka":"nema faktura posle roka"}</small></div>
    <div class="pk-z iz"><span>Uplaćeno ${god}</span><b>${fv(p.uplS,v)}</b><small>${f0(p.din)} din · ${p.upl.length} uplata</small></div>
    <div class="pk-z"><span>Fakturisano</span><b>${fv(p.fakt,v)}</b><small>${p.fak.length} faktura${p.avO?" · avans otvoren "+fv(p.avO,v):""}</small></div></div>
   <h4>Fakture</h4><div class="scr" style="max-height:38vh"><table class="gt"><thead><tr><th>Datum</th><th>Broj</th><th class="r">Iznos</th><th class="r">Plaćeno</th><th class="r">Ostalo</th><th>Rok</th><th>JCI</th><th>Napomena</th></tr></thead><tbody>
   ${F.map(r=>`<tr><td>${dIso(r[3])}</td><td>${esc(r[2])}</td><td class="r">${fv(r[5],"")}</td><td class="r">${fv(r[6],"")}</td><td class="r"${+r[7]>0?' style="color:#c8102e!important;font-weight:700"':""}>${+r[7]>0?fv(r[7],""):"–"}</td><td${+r[7]>0&&r[4]&&r[4]<dan?' style="color:#c8102e!important"':""}>${dIso(r[4])}</td><td class="note">${esc(r[10]||"")}</td><td class="note">${esc(r[9]||"")}</td></tr>`).join("")}</tbody></table></div>
   <h4>Uplate</h4>${U.length?`<div class="scr" style="max-height:30vh"><table class="gt"><thead><tr><th>Datum</th><th>Za fakturu</th><th class="r">Iznos</th><th class="r">Dinara</th><th class="r">Kurs</th></tr></thead><tbody>
   ${U.map(r=>`<tr><td>${dIso(r[0])}</td><td>${esc(r[3]||"")}</td><td class="r">${fv(r[4],v)}</td><td class="r">${r[5]?f0(r[5]):"<span class='note'>čeka izvod</span>"}</td><td class="r">${r[5]&&r[4]?(r[5]/r[4]).toFixed(4).replace(".",","):""}</td></tr>`).join("")}</tbody></table></div>`:'<p class="note">Nema uplata u tabeli.</p>'}
   ${p.av.length?`<h4>Avansi</h4><table class="gt"><tbody>${p.av.map(r=>`<tr><td>${dIso(r[3])}</td><td>${esc(r[2])}</td><td class="r">${fv(r[4],v)}</td><td class="note">${esc(r[6]||"")}</td></tr>`).join("")}</tbody></table>`:""}</div>`}
function devCrtaj(){const i=$("#plInfo");if(i&&!i.hidden&&i.dataset.k==="dvz")i.innerHTML=devHtml()}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-pk]");if(!b)return;if(b.dataset.pk==="dotv"){DS.otv=b.dataset.v;devCrtaj();const i=$("#plB");if(i)i.scrollTop=0}else if(b.dataset.pk==="dnazad"){DS.otv=null;devCrtaj()}});
window.GLD={html:devHtml,crtaj:devCrtaj,otvori(){DS.otv=null},ploca(){const x=dev();if(!x)return null;const P=dobavljaci(x.d);const e=P.filter(p=>p.val==="EUR").reduce((a,p)=>a+p.dug,0),u=P.filter(p=>p.val==="USD").reduce((a,p)=>a+p.dug,0);return{e,u,n:P.filter(p=>p.dug>0).length}}};
/* ===== 12.12.2026 Vladimir: ⚠ Greške u fakturama – program sam proverava svaku fakturu ===== */
const GS={smer:"izlazni",god:String(new Date().getFullYear())};
function greske(d){const G=[],dan=864e5;
  if(d.rok&&d.datum&&d.rok<d.datum)G.push("rok ("+dIso(d.rok)+") je pre datuma fakture");
  else if(d.rok&&d.datum&&(new Date(d.rok)-new Date(d.datum))/dan>200)G.push("rok predugačak: "+Math.round((new Date(d.rok)-new Date(d.datum))/dan)+" dana");
  if(!d.rok&&d.vrsta==="izlazni"&&(d.vrstaDok||"faktura")==="faktura")G.push("nema roka plaćanja");
  if(d.osnovica!=null&&d.pdv!=null&&d.iznos!=null&&Math.abs((+d.osnovica)+(+d.pdv)-(+d.iznos))>1)G.push("osnovica + PDV ≠ ukupno (razlika "+f2((+d.osnovica)+(+d.pdv)-(+d.iznos))+")");
  if(!(+d.iznos>0)&&!/knjižno|credit/i.test(d.vrstaDok||""))G.push("iznos je "+f2(+d.iznos||0));
  if(!d.pib)G.push("nema PIB-a kupca/dobavljača");
  return G}
function grsLista(){const S=svi().filter(d=>vazi(d)&&d.izvor==="SEF"),L=[];const vid={};
  S.forEach(d=>{const k=d.vrsta+"|"+(d.pib||d.partner)+"|"+String(d.broj||"").trim();if(d.broj)(vid[k]=vid[k]||[]).push(d)});
  S.forEach(d=>{const G=greske(d);const k=d.vrsta+"|"+(d.pib||d.partner)+"|"+String(d.broj||"").trim();if(d.broj&&vid[k].length>1)G.push("isti broj fakture "+vid[k].length+" puta");if(G.length)L.push({d,G})});
  return L.sort((a,b)=>String(b.d.datum||"").localeCompare(String(a.d.datum||"")))}
function grsHtml(){const SVE=grsLista(),god=[...new Set(svi().map(d=>String(d.datum||"").slice(0,4)).filter(Boolean))].sort().reverse(),A=SVE.filter(x=>String(x.d.datum||"").startsWith(GS.god)),L=A.filter(x=>x.d.vrsta===GS.smer),nI=A.filter(x=>x.d.vrsta==="izlazni").length,nU=A.length-nI;
  const tip={};L.forEach(x=>x.G.forEach(g=>{const t=g.replace(/\s*[\(:].*$/,"").replace(/\d+/g,"").trim();tip[t]=(tip[t]||0)+1}));
  return `<div class="pk"><div class="pk-f"><select data-pk="gsg" aria-label="Godina">${god.map(g=>'<option'+(g===GS.god?" selected":"")+'>'+g+'</option>').join("")}</select><button class="u-b${GS.smer==="izlazni"?" on":""}" data-pk="gsm" data-v="izlazni">Izlazne – naše greške (${nI})</button><button class="u-b${GS.smer==="ulazni"?" on":""}" data-pk="gsm" data-v="ulazni">Ulazne – greške dobavljača (${nU})</button></div>
   <p>${Object.entries(tip).map(([t,n])=>"<b>"+n+"</b> × "+esc(t)).join(" · ")||"Nema grešaka."}</p>
   <div class="scr" style="max-height:60vh"><table class="gt pk-t"><thead><tr><th>Datum</th><th>Broj</th><th>${GS.smer==="izlazni"?"Kupac":"Dobavljač"}</th><th class="r">Ukupno</th><th>Rok</th><th>Greška</th></tr></thead><tbody>
   ${L.map(x=>`<tr class="kl" data-pk="fak" data-v="${esc(x.d.id)}"><td>${dIso(x.d.datum)}</td><td>${esc(x.d.broj||"")}</td><td>${esc(x.d.partner||"")}</td><td class="r">${f2(x.d.iznos)}</td><td>${dIso(x.d.rok)}</td><td style="color:#c8102e!important">${x.G.map(esc).join(" · ")}</td></tr>`).join("")||'<tr><td colspan="6">Nema grešaka.</td></tr>'}
   </tbody></table></div><p>Klik na red = stavke i PDF fakture. Izlazne greške treba reći onome ko izdaje fakture; ulazne – dobavljaču.</p></div>`}
function grsCrtaj(){const i=$("#plInfo");if(i&&!i.hidden&&i.dataset.k==="grs")i.innerHTML=grsHtml()}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-pk=gsm]");if(b){GS.smer=b.dataset.v;grsCrtaj()}});document.addEventListener("change",e=>{if(e.target.dataset&&e.target.dataset.pk==="gsg"){GS.god=e.target.value;grsCrtaj()}});
window.GLG={html:grsHtml,crtaj:grsCrtaj,otvori(){arhiva();GS.god=String(new Date().getFullYear())},broj(){const A=grsLista(),y=String(new Date().getFullYear());return A.filter(x=>x.d.vrsta==="izlazni"&&String(x.d.datum||"").startsWith(y)).length}};

})();
