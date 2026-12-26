/* GreenHerd – SAČUVANI IZVEŠTAJI FARME (Vladimir, 25.12.2026: "moram da imam te izveštaje u programu… neki folder sa izveštajima za farmu")
   Svaki zbirni izveštaj i očekivano potomstvo se pri pravljenju sam sačuva u ghIzvestaji (jedan zapis = jedan izveštaj, stadoId, datum, proof).
   Slike (znakovi) se ne čuvaju u bazi – pri otvaranju se vraćaju iz programa. Brisanje samo administrator. */
let IZS=null;
const IZS_VR={zbirni:"Zbirni genomski izveštaj",potomstvo:"Očekivano potomstvo – predlog bikova",vo:"Pregled junica pred VO",farm:"Genetski napredak i rezultati farme",fam:"Izveštaj o familiji krave",svef:"Familije krava",prom:"Promene na farmi",bik:"Realni rezultati bikova",cilj:"Odgajivački ciljevi farme",mapa:"Mapa puta",ubik:"Uticaj bika ili bikova na stado"};
async function izsUcitaj(){const sid=SID;IZS={sid,L:null};
 try{const s=await db.collection("ghIzvestaji").where("stadoId","==",sid).get();if(!IZS||IZS.sid!==sid)return;
  IZS.L=s.docs.map(d=>{const x=d.data();return{id:d.id,vrsta:x.vrsta,naziv:x.naziv,proof:x.proof,katalog:x.katalog,nGrla:x.nGrla,nAkt:x.nAkt,datum:x.datum,ko:x.ko}}).sort((a,b)=>String(b.datum).localeCompare(String(a.datum)))}
 catch(e){if(IZS&&IZS.sid===sid){IZS.L=[];IZS.gr=e.code||String(e)}}
 if(TAB==="arh")render()}
function izsDat(d){const x=new Date(d);return isNaN(x)?"":`${x.getDate()}.${x.getMonth()+1}.${x.getFullYear()}. ${String(x.getHours()).padStart(2,"0")}:${String(x.getMinutes()).padStart(2,"0")}`}
function izvSacuvani(){if(IZPR&&IZPR.arh&&IZPR.sid===SID&&TAB==="arh")return izPrikaz(1);if(!IZS||IZS.sid!==SID)izsUcitaj();const st=STADA.find(s=>s.id===SID)||{},L=IZS&&IZS.L;
 return`<div class="card"><h2 style="margin:0 0 4px">Arhiva izveštaja – ${esc(st.naziv||"")}</h2><p class="zn" style="margin-top:0">Ovde su izveštaji sačuvani za ovu farmu, najnoviji gore. Svaki je sačuvan tačno onakav kakav je bio na dan pravljenja – sa tadašnjim podacima, proofom i katalogom bikova; kasnije promene ga ne menjaju. Za nove brojeve napravite novi izveštaj u kartici Izveštaji.</p>
 ${L==null?"<p>Učitavam…</p>":IZS.gr?`<p class="zn">Spisak nije učitan (${esc(IZS.gr)}).</p>`:!L.length?"<p>Za ovu farmu još nema sačuvanih izveštaja. U kartici Izveštaji izaberite izveštaj, pa dugme 💾 Sačuvaj u arhivu.</p>":
 `<div class="tw"><table><thead><tr><th>Napravljen</th><th>Izveštaj</th><th>Proof</th><th>Katalog bikova</th><th>Testirana grla</th><th>Napravio</th><th></th></tr></thead><tbody>${L.map(r=>`<tr><td>${izsDat(r.datum)}</td><td><b>${esc(r.naziv||IZS_VR[r.vrsta]||"")}</b></td><td>${esc(r.proof||"")}</td><td>${esc(r.katalog||"")}</td><td>${r.nGrla!=null?r.nGrla+(r.nAkt!=null?` (${r.nAkt} na farmi)`:""):""}</td><td class="zn">${esc(r.ko||"")}</td><td><button class="btn pri" data-act="izsotv" data-id="${esc(r.id)}">Otvori</button></td></tr>`).join("")}</tbody></table></div>`}</div>`}
/* čuvanje: slike zamenjene oznakama */
async function zbSacuvaj(vrsta,D,html,I){try{let h=html;Object.entries(I).forEach(([k,v])=>{if(v)h=h.split(v).join("§"+k+"§")});
 if(h.length>900000)return false;
 await db.collection("ghIzvestaji").add({stadoId:SID,vrsta,naziv:IZS_VR[vrsta],proof:D.proof||"",katalog:D.katNaz||"",nGrla:D.n,nAkt:D.nAkt,datum:new Date().toISOString(),ko:(ME&&ME.mejl)||"",html:h});
 IZS=null;if(TAB==="arh")render();return true}catch(e){console.error("izveštaj nije sačuvan",e);return false}}
/* 26.12.2026: izveštaj (zbirni, iz arhive) prikazuje se u programu, u okviru – ne u novom prozoru */
let IZPR=null;
function izPrikaz(nazad){const p=IZPR;if(p.msg)return`<div class="card"><p style="margin:0">${esc(p.msg)}</p></div>`;const h=p.html.replace(/<body([^>]*)>/,'<body$1><style>@media screen{body{max-width:190mm;margin:6mm auto!important;padding:0 6mm}}</style>');
 setTimeout(()=>{const f=document.getElementById("izfr");if(f&&!f.dataset.ok){f.dataset.ok=1;f.srcdoc=h;f.onload=()=>{try{f.style.height=(f.contentDocument.documentElement.scrollHeight+30)+"px"}catch(e){}}}},0);
 return`${nazad?`<div class="card nopr" style="padding:8px 14px"><div class="bar" style="margin:0"><button class="btn" data-act="izsnaz">← Nazad na arhivu</button><b>${esc(p.naslov||"")}</b><span class="sp"></span><button class="btn pri" data-act="izprint">Štampa / PDF</button></div></div>`:""}<div class="card" style="padding:0;overflow:hidden"><iframe id="izfr" title="Izveštaj" style="width:100%;height:1400px;border:0;display:block;background:#fff"></iframe></div>`}
async function izsOtvori(id){const sid=SID;TAB="arh";IZPR={arh:id,sid,tab:"arh",msg:"Otvaram izveštaj…"};render();scrollTo(0,0);
 try{const d=await db.collection("ghIzvestaji").doc(id).get();if(!d.exists){IZPR={arh:id,sid,tab:"arh",msg:"Izveštaj nije pronađen."};render();return}
  const I=await zbSlike(),X=d.data();let h=X.html||"";Object.entries(I).forEach(([k,v])=>{h=h.split("§"+k+"§").join(v)});
  IZPR={arh:id,sid,tab:"arh",html:h,naslov:(IZS_VR[X.vrsta]||X.naslov||"Izveštaj")+(X.datum?" · "+dmy(String(X.datum).slice(0,10)):"")};render()}
 catch(e){IZPR={arh:id,sid,tab:"arh",msg:"Izveštaj nije otvoren: "+String(e&&e.message||e)};render()}}
async function izsOtvoriStaro(id){const w=window.open("","_blank");if(!w){alert("Pregledač je blokirao novi prozor. Dozvolite iskačuće prozore za ovu stranu.");return}
 w.document.write("<p style='font:14px Segoe UI,Arial;padding:20px'>Otvaram izveštaj…</p>");
 try{const d=await db.collection("ghIzvestaji").doc(id).get();if(!d.exists){w.document.body.innerHTML="<p style='font:14px Segoe UI,Arial;padding:20px'>Izveštaj nije pronađen.</p>";return}
  const I=await zbSlike();let h=d.data().html||"";Object.entries(I).forEach(([k,v])=>{h=h.split("§"+k+"§").join(v)});
  w.document.open();w.document.write(zbDugme(h));w.document.close()}
 catch(e){w.document.body.innerHTML="<p style='font:14px Segoe UI,Arial;padding:20px'>Izveštaj nije otvoren: "+String(e&&e.message||e).replace(/</g,"&lt;")+"</p>"}}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest('[data-act="izsac"],[data-act="izsotv"],[data-act="izszb"],[data-act="zbirni"],[data-act="izsnaz"]');if(!t)return;const a=t.dataset.act;if(a==="zbirni"){zbOtvori(+t.dataset.k);return}if(a==="izsnaz"){IZPR=null;render();scrollTo(0,0);return}
 if(a==="izsac"){TAB="arh";IZV=null;render();window.scrollTo(0,0)}else if(a==="izsotv")izsOtvori(t.dataset.id);else if(a==="izszb")zbOtvori(+t.dataset.k)});


/* ---- IZBOR IZVEŠTAJA (Vladimir 26.12.2026): kartica Izveštaji – izbor farme i vrste, izveštaj se dobije odmah, čuva se u arhivu samo na „Sačuvaj“ ---- */
const IZ_VRSTE=()=>[...(GXR.length?[["zbirni","Zbirni genomski izveštaj (novi prozor)"],["potomstvo","Očekivano potomstvo (novi prozor)"]]:[]),["cilj","Odgajivački ciljevi farme"],["mapa","Mapa puta"],["farm","Genetski napredak i rezultati farme"],["ubik","Uticaj bika ili bikova na stado"],["bik","Realni rezultati bikova"],["fam","Izveštaj o familiji krave"],["prom","Promene na farmi"],["vo","Pregled junica pred VO"],["gres","Greške u tabelama – proveri"]];
function izSel(){const V=IZ_VRSTE(),moze=IZV&&IZV!=="sac"&&IZS_VR[IZV]&&!jeDemo()&&ME&&!ME.ro;
 return`<div class="card nopr" style="padding:10px 14px"><div class="bar" style="flex-wrap:wrap;gap:8px;margin:0"><b style="font-size:1.05rem">Izveštaji</b><label>Farma <select class="u" data-izst style="width:auto">${STADA.map(x=>`<option value="${esc(x.id)}"${x.id===SID?" selected":""}>${esc(x.naziv)}</option>`).join("")}</select></label><label>Izveštaj <select class="u" data-izt style="width:auto"><option value="">– izaberite izveštaj –</option>${V.map(([k,n])=>`<option value="${k}"${IZV===k||(IZV==="svef"&&k==="fam")?" selected":""}>${n}</option>`).join("")}</select></label>${/* 26.12.2026 Vladimir: izbor za štampu – cilj i vremenski okvir */IZV==="cilj"||IZV==="mapa"?`<label>Odgajivački cilj <select class="u" data-mp="k" style="width:auto">${CILJ.map(x=>`<option value="${x.k}"${x.k===mpCilj().k?" selected":""}>${x.n}</option>`).join("")}</select></label>`:""}${IZV==="mapa"?`<label>Vremenski okvir <select class="u" data-mp="h" style="width:auto">${[1,2,3,4,5].map(x=>`<option value="${x}"${x===MP.h?" selected":""}>${x} ${x===1?"godina":x<5?"godine":"godina"}</option>`).join("")}</select></label>`:""}<span class="sp"></span>${IZV&&IZV!=="sac"?'<button class="btn" data-act="izprint">Štampa / PDF</button>':""}${moze?'<button class="btn pri" data-act="izsnimi">💾 Sačuvaj u arhivu</button>':""}</div><p class="zn" style="margin:6px 0 0;font-size:.8rem">Izveštaj se pravi sa današnjim podacima (${esc(dmy(danas()))}). Kad ga sačuvate, u arhivi ostaje tačno takav, sa datumom – novi podaci i novi proof ga ne menjaju; za nove brojeve napravite novi.</p></div>`}
document.addEventListener("change",e=>{const t=e.target;if(t.matches&&t.matches("[data-izst]")){if(t.value!==SID){izborStada(t.value)}return}
 if(t.matches&&t.matches("[data-izt]")){const v=t.value;if(v==="zbirni"||v==="potomstvo"){zbOtvori(v==="potomstvo"?2:1);return}
  if(v==="gres"){TAB="gres";KG=null;IZV=null;render();scrollTo(0,0);return}if(v==="prom")PRSJ={};if(v==="bik")RBB="";IZV=v||null;render();scrollTo(0,0)}});
async function izSnimi(btn){if(!IZV||!IZS_VR[IZV]||jeDemo()||!ME||ME.ro){toast("Čuvanje nije dozvoljeno");return}if(IZV==="zbirni"||IZV==="potomstvo"){if(!(IZPR&&IZPR.html&&window.__zbSac)){toast("Sačekajte da se izveštaj napravi");return}btn.disabled=true;const ok=await window.__zbSac();btn.textContent=ok?"✓ Sačuvano u arhivi":"Nije sačuvano";if(!ok)btn.disabled=false;return}const m=document.querySelector("#main");if(!m)return;
 const c=m.cloneNode(true);c.querySelectorAll(".nopr,button,select,input,.tabs,.tabs2").forEach(x=>x.remove());
 const css=[...document.querySelectorAll("style")].map(x=>x.outerHTML).join(""),h=`<!DOCTYPE html><html lang="sr"><head><meta charset="utf-8"><base href="${esc(location.href)}"><title>${esc(IZS_VR[IZV])}</title>${css}</head><body>${c.innerHTML}</body></html>`;
 if(h.length>900000){toast("Izveštaj je prevelik za arhivu – smanjite izbor (period, grupa) pa sačuvajte");return}
 btn.disabled=true;try{await db.collection("ghIzvestaji").add({stadoId:SID,vrsta:IZV,naziv:IZS_VR[IZV],proof:"",katalog:"",datum:new Date().toISOString(),ko:(ME&&ME.mejl)||"",html:h});IZS=null;toast("💾 Sačuvano u arhivu izveštaja farme")}catch(x){toast("Nije sačuvano ("+(x.code||x.message)+")");btn.disabled=false}}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest('[data-act="izsnimi"]');if(t)izSnimi(t)});
