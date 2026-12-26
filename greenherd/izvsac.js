/* GreenHerd – SAČUVANI IZVEŠTAJI FARME (Vladimir, 25.12.2026: "moram da imam te izveštaje u programu… neki folder sa izveštajima za farmu")
   Svaki zbirni izveštaj i očekivano potomstvo se pri pravljenju sam sačuva u ghIzvestaji (jedan zapis = jedan izveštaj, stadoId, datum, proof).
   Slike (znakovi) se ne čuvaju u bazi – pri otvaranju se vraćaju iz programa. Brisanje samo administrator. */
let IZS=null;
const IZS_VR={zbirni:"Zbirni genomski izveštaj",potomstvo:"Očekivano potomstvo – predlog bikova"};
async function izsUcitaj(){const sid=SID;IZS={sid,L:null};
 try{const s=await db.collection("ghIzvestaji").where("stadoId","==",sid).get();if(!IZS||IZS.sid!==sid)return;
  IZS.L=s.docs.map(d=>{const x=d.data();return{id:d.id,vrsta:x.vrsta,naziv:x.naziv,proof:x.proof,katalog:x.katalog,nGrla:x.nGrla,nAkt:x.nAkt,datum:x.datum,ko:x.ko}}).sort((a,b)=>String(b.datum).localeCompare(String(a.datum)))}
 catch(e){if(IZS&&IZS.sid===sid){IZS.L=[];IZS.gr=e.code||String(e)}}
 if(TAB==="izv"&&IZV==="sac")render()}
function izsDat(d){const x=new Date(d);return isNaN(x)?"":`${x.getDate()}.${x.getMonth()+1}.${x.getFullYear()}. ${String(x.getHours()).padStart(2,"0")}:${String(x.getMinutes()).padStart(2,"0")}`}
function izvSacuvani(){if(!IZS||IZS.sid!==SID)izsUcitaj();const st=STADA.find(s=>s.id===SID)||{},L=IZS&&IZS.L;
 return`<div class="card"><div class="bar"><button class="btn" data-act="izback">‹ Svi izveštaji</button><span class="sp"></span>${GXR.length?'<button class="btn" data-act="zbirni" data-k="1">📄 Novi zbirni izveštaj</button><button class="btn" data-act="zbirni" data-k="2">📄 Novo očekivano potomstvo</button>':'<span class="zn">Zbirni izveštaj i očekivano potomstvo prave se za farme sa genomskim testiranjem.</span>'}</div>
 <h2 style="margin:10px 0 4px">Sačuvani izveštaji – ${esc(st.naziv||"")}</h2><p class="zn" style="margin-top:0">Ovde su svi zbirni izveštaji i izveštaji o očekivanom potomstvu napravljeni za ovu farmu, najnoviji gore. Svaki se čuva tačno onakav kakav je bio na dan pravljenja – sa tadašnjim proofom i katalogom bikova. Za nove brojeve napravite novi izveštaj.</p>
 ${L==null?"<p>Učitavam…</p>":IZS.gr?`<p class="zn">Spisak nije učitan (${esc(IZS.gr)}).</p>`:!L.length?"<p>Za ovu farmu još nema sačuvanih izveštaja. Napravite ga dugmetom gore ili u kartici Genomika.</p>":
 `<div class="tw"><table><thead><tr><th>Napravljen</th><th>Izveštaj</th><th>Proof</th><th>Katalog bikova</th><th>Testirana grla</th><th>Napravio</th><th></th></tr></thead><tbody>${L.map(r=>`<tr><td>${izsDat(r.datum)}</td><td><b>${esc(r.naziv||IZS_VR[r.vrsta]||"")}</b></td><td>${esc(r.proof||"")}</td><td>${esc(r.katalog||"")}</td><td>${r.nGrla!=null?r.nGrla+(r.nAkt!=null?` (${r.nAkt} na farmi)`:""):""}</td><td class="zn">${esc(r.ko||"")}</td><td><button class="btn pri" data-act="izsotv" data-id="${esc(r.id)}">Otvori</button></td></tr>`).join("")}</tbody></table></div>`}</div>`}
/* čuvanje: slike zamenjene oznakama */
async function zbSacuvaj(vrsta,D,html,I){try{let h=html;Object.entries(I).forEach(([k,v])=>{if(v)h=h.split(v).join("§"+k+"§")});
 if(h.length>900000)return false;
 await db.collection("ghIzvestaji").add({stadoId:SID,vrsta,naziv:IZS_VR[vrsta],proof:D.proof||"",katalog:D.katNaz||"",nGrla:D.n,nAkt:D.nAkt,datum:new Date().toISOString(),ko:(ME&&ME.mejl)||"",html:h});
 IZS=null;if(TAB==="izv"&&IZV==="sac")render();return true}catch(e){console.error("izveštaj nije sačuvan",e);return false}}
async function izsOtvori(id){const w=window.open("","_blank");if(!w){alert("Pregledač je blokirao novi prozor. Dozvolite iskačuće prozore za ovu stranu.");return}
 w.document.write("<p style='font:14px Segoe UI,Arial;padding:20px'>Otvaram izveštaj…</p>");
 try{const d=await db.collection("ghIzvestaji").doc(id).get();if(!d.exists){w.document.body.innerHTML="<p style='font:14px Segoe UI,Arial;padding:20px'>Izveštaj nije pronađen.</p>";return}
  const I=await zbSlike();let h=d.data().html||"";Object.entries(I).forEach(([k,v])=>{h=h.split("§"+k+"§").join(v)});
  w.document.open();w.document.write(zbDugme(h));w.document.close()}
 catch(e){w.document.body.innerHTML="<p style='font:14px Segoe UI,Arial;padding:20px'>Izveštaj nije otvoren: "+String(e&&e.message||e).replace(/</g,"&lt;")+"</p>"}}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest('[data-act="izsac"],[data-act="izsotv"],[data-act="izszb"],[data-act="zbirni"]');if(!t)return;const a=t.dataset.act;if(a==="zbirni"){zbOtvori(+t.dataset.k);return}
 if(a==="izsac"){IZV="sac";render();window.scrollTo(0,0)}else if(a==="izsotv")izsOtvori(t.dataset.id);else if(a==="izszb")zbOtvori(+t.dataset.k)});

