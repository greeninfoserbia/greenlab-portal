/* Vladimir 25.12.2026: grlo se prikazuje po ušnoj markici, farmski broj (IB) samo sitno – farme imaju svoje brojeve */
const ghMk=g=>g?(g.markica||g.idBroj||g.ib||""):"",ghMkR=r=>{const k=gxRs(r.regId);return k?"RS"+k.cif:(r.regId||r.ib||"")};
/* MALI KARTON GRLA (Vladimir 25.12.2026): klik na grlo u tabeli Genomika otvara prozor sa sažetkom:
   mali pedigre (tri kolena), majka i baba ako su u stadu, status (steona, u radu, pred teljenje…),
   proizvodnja zaključenih laktacija i zbirna napomena o lečenju. Dugme „Ceo karton“ otvara puni karton. */
function mkGrlo(ib){if(!ib)return null;const k=norm(ib);return G.find(x=>norm(x.ib)===k||(x.markica&&norm(x.markica)===k))||null}
function mkGen(g){if(!g)return null;const r=(GXR||[]).filter(x=>x.grloId===g.id).sort((a,b)=>String(b.cdcb||"").localeCompare(String(a.cdcb||"")))[0];return r||null}
const mkV=(r,h)=>{const v=r?gxBr((r.v||{})[h]):null;return v==null?"–":gxFm(v)};
/* status grla jednim redom: kategorija, reprodukcija, pred teljenje, laktacija */
function mkStatus(g){const s=stanje(g),dan=danas(),T=[];if(s.iskl)return`<b style="color:#b3001b">${esc(s.kat)}</b> od ${esc(dmy(s.iskl.d))}${[s.iskl.nacin,s.iskl.razlog].filter(Boolean).length?" – "+esc([s.iskl.nacin,s.iskl.razlog,s.iskl.razlog2].filter(Boolean).join(", ")):""}`;
 T.push(`<b>${esc(katP(s))}</b>`);if(s.lakt>0)T.push(`${s.lakt}. laktacija${s.dim!=null&&!s.suvo?`, ${s.dim}. dan`:""}`);if(s.suvo)T.push("suvostaj");
 const pred=s.st&&s.ocek?razl(s.ocek,dan):null;
 if(s.st)T.push(`<span style="color:#1b7a34;font-weight:700">steona</span>${s.dST!=null?` (${s.dST} dana)`:""}${s.ocek?`, teljenje oko <b>${esc(dmy(s.ocek))}</b>`:""}`);
 if(pred!=null&&pred>=0&&pred<=30)T.push(`<span style="color:#b3001b;font-weight:800">PRED TELJENJE (još ${pred} dana)</span>`);
 else if(!s.st)T.push(esc(s.rep));
 if(s.brVO)T.push(`osemenjavanja: ${s.brVO}${s.lv&&s.lv.d?`, poslednje ${esc(dmy(s.lv.d))}`:""}`);
 if(s.karM&&s.karM>=dan)T.push(`<span style="color:#b3001b">karenca mleko do ${esc(dmy(s.karM))}</span>`);
 return T.join(" · ")}
/* proizvodnja: zaključene laktacije */
function mkProizv(g){const L=(typeof nrLakt==="function"?nrLakt(g):[]).filter(x=>x.ml!=null);if(!L.length)return"";return`<table class="izt" style="font-size:.8rem;width:auto;margin:4px 0"><thead><tr><th>Laktacija</th><th>Teljenje</th><th>Mleko, kg</th><th>MM, kg</th><th>PT, kg</th><th>MM + PT, kg</th></tr></thead><tbody>${L.map(x=>`<tr><td>${x.l}.</td><td>${esc(dmy(x.t))}</td><td><b>${nrF(x.ml)}</b></td><td>${nrF(x.f)}</td><td>${nrF(x.p)}</td><td>${nrF(x.s)}</td></tr>`).join("")}</tbody></table>`}
/* lečenje zbirno */
function mkLecenje(g){const E=(EVG[g.id]||[]),Z={tretman:[],mastitis:[],papci:[],vet:[]};E.forEach(e=>{if(Z[e.vrsta])Z[e.vrsta].push(e)});const T=[];
 if(Z.tretman.length){const D={};Z.tretman.forEach(e=>{const d=String((e.p||{}).dijagnoza||"bez dijagnoze").trim();D[d]=(D[d]||0)+1});T.push(`<b>lečenje ${Z.tretman.length}×</b> (${Object.entries(D).sort((a,b)=>b[1]-a[1]).map(([d,k])=>esc(d)+(k>1?" "+k+"×":"")).join(", ")})`)}
 if(Z.mastitis.length)T.push(`<b>mastitis ${Z.mastitis.length}×</b>`);if(Z.papci.length)T.push(`obrada papaka ${Z.papci.length}×`);if(Z.vet.length)T.push(`ginekološki pregledi ${Z.vet.length}×`);
 const pos=[...Z.tretman,...Z.mastitis].map(e=>e.d||e.datum||"").filter(Boolean).sort().pop();
 return T.length?T.join(" · ")+(pos?`; poslednje lečenje ${esc(dmy(pos))}`:""):"Nema upisanih lečenja."}
/* jedna ćelija pedigrea */
function mkCel(nas,ime,dod){return`<div style="border:1px solid #ddd;border-left:4px solid ${nas==="Otac"||/otac|deda/i.test(nas)?"#1b1b1b":"#b3001b"};padding:4px 8px;margin:3px 0;background:#fff"><div style="font-size:.68rem;color:#777;text-transform:uppercase;letter-spacing:.5px">${nas}</div><div style="font-weight:700">${ime||"–"}</div>${dod?`<div style="font-size:.75rem;color:#444">${dod}</div>`:""}</div>`}
const mkBik=n=>n?`<span class="bikn">${esc(typeof nzBik==="function"?(nzBik(n)||n):n)}</span>`:"";
function gxMaliKarton(id){const r=(GXR||[]).find(x=>x.id===id);if(!r)return;const g=r.grloId?G.find(x=>x.id===r.grloId):null;ED="gxmk";
 const m=g?mkGrlo(g.majka):null,b=m?mkGrlo(m.majka):null,gm=mkGen(m),gb=mkGen(b);
 const om=(m&&m.otac)||(g&&g.otacMajke)||"",ob=b&&b.otac||(m&&m.otacMajke)||"";
 const gn=(x,rr)=>x?`${esc(ghMk(x))}${x.datumRodjenja?", rođena "+esc(dmy(x.datumRodjenja)):""}${rr?` · NM$ <b>${mkV(rr,"NET MERIT")}</b>`:""}`:"";
 const ped=`<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px 10px;align-items:center">
  <div>${mkCel("Grlo",`${esc(g?nzGrlo(g):ghMkR(r))}`,`NM$ <b>${mkV(r,"NET MERIT")}</b> · TPI ${mkV(r,"TPI")} · PL ${mkV(r,"PRODUCTIVE LIFE")}`)}</div>
  <div>${mkCel("Otac",mkBik((g&&g.otac)||r.otac),r.otacNaab?esc(r.otacNaab):"")}${mkCel("Majka",m?esc(ghMk(m)):esc((g&&g.majka)||r.majka||""),m?gn(m,gm).replace(esc(ghMk(m))+", ",""):"nije u stadu")}</div>
  <div>${mkCel("Deda po ocu",mkBik((bk((g&&g.otac)||r.otac)||{}).otac||""),"")}${mkCel("Otac majke (deda)",mkBik(om),"")}${mkCel("Baba (majka majke)",b?esc(ghMk(b)):esc((m&&m.majka)||""),b?gn(b,gb).replace(esc(ghMk(b))+", ",""):m?"nije u stadu":"")}${b||ob?mkCel("Otac babe",mkBik(ob),""):""}</div></div>`;
 let h=`<div style="max-width:760px"><p style="margin:0 0 6px">${g?mkStatus(g):'<b style="color:#b3001b">Grlo nije nađeno u stadu</b> (proverite broj ili ušnu markicu).'}</p>`;
 h+=`<h4 style="margin:10px 0 4px">Rezultat testa</h4><table class="izt" style="font-size:.8rem;width:auto"><thead><tr><th>NM$</th><th>TPI</th><th>Mleko, lb</th><th>MM, lb</th><th>PT, lb</th><th>PL</th><th>SCS</th><th>DPR</th><th>UDC</th><th>FLC</th><th>Rođena</th><th>CDCB</th></tr></thead><tbody><tr><td><b>${mkV(r,"NET MERIT")}</b></td><td>${mkV(r,"TPI")}</td><td>${mkV(r,"MILK")}</td><td>${mkV(r,"FAT")}</td><td>${mkV(r,"PROTEIN")}</td><td>${mkV(r,"PRODUCTIVE LIFE")}</td><td>${mkV(r,"SOMATIC CELL SCORE")}</td><td>${mkV(r,"DAUGHTER PREGNANCY RATE")}</td><td>${mkV(r,"UDC")}</td><td>${mkV(r,"FLC")}</td><td>${esc(r.datumRodj?dmy(r.datumRodj):"")}</td><td>${esc(r.cdcb||"")}</td></tr></tbody></table>`;
 h+=`<h4 style="margin:12px 0 4px">Mali pedigre</h4>${ped}`;
 if(g){const P=mkProizv(g);h+=`<h4 style="margin:12px 0 4px">Proizvodnja</h4>${P||'<p class="zn" style="margin:0">Nema zaključene laktacije.</p>'}`;
  if(m){const Pm=mkProizv(m);h+=`<h4 style="margin:12px 0 4px">Majka ${esc(ghMk(m))}</h4><p style="margin:0 0 4px">${mkStatus(m)}${gm?` · test NM$ <b>${mkV(gm,"NET MERIT")}</b>, mleko ${mkV(gm,"MILK")} lb`:""}</p>${Pm||'<p class="zn" style="margin:0">Majka nema zaključenu laktaciju u programu.</p>'}`}
  if(b){const Pb=mkProizv(b);h+=`<h4 style="margin:12px 0 4px">Baba ${esc(ghMk(b))}</h4><p style="margin:0 0 4px">${mkStatus(b)}${gb?` · test NM$ <b>${mkV(gb,"NET MERIT")}</b>`:""}</p>${Pb}`}
  h+=`<h4 style="margin:12px 0 4px">Lečenje</h4><p style="margin:0">${mkLecenje(g)}</p>`}
 h+="</div>";
 dlg(`Mali karton – ${esc(g?nzGrlo(g):ghMkR(r))}`,h,`${g?`<button class="btn pri" data-act="gxmkk" data-id="${esc(g.id)}">Ceo karton</button>`:""}<button class="btn" data-act="zat">Zatvori</button>`)}
