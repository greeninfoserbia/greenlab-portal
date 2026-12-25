/* GREŠKE U TABELAMA – PROVERI (Vladimir, 25.12.2026)
   Program sam traži podatke koji ne mogu biti tačni ili se ne slažu između tabela.
   Ništa se ne briše i ništa se ne menja samo od sebe: sumnjiv podatak ostaje u bazi, ali je označen „⚠ proveri“
   dok neko ne klikne „Provereno“. Oznake iz uvoza tabela stoje u grlu (polje proveri), a provere iz ovog modula
   računaju se svaki put iz podataka. „Provereno“ se pamti u ghSifarnici/provereno_<stado>. */
let GRS={f:"otv",o:"sve",q:""},GRSP=null,GRSPS=null,GRSC=null;
const GRS_O=[["v","Visoko","#b3001b"],["s","Srednje","#c26a00"],["i","Za znanje","#5a5a5a"]];
async function grsPUcitaj(){if(GRSPS===SID&&GRSP)return;GRSPS=SID;GRSP={};if(SID===DEMO_ID)return;try{const d=await db.doc("ghSifarnici/provereno_"+SID).get();GRSP=d.exists?(d.data().k||{}):{}}catch(e){GRSP={}}if(TAB==="izv"||KG)render()}
const grsNm=s=>String(s||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
const grsDan=(a,b)=>Math.round(Math.abs(new Date(a)-new Date(b))/864e5);
function grsLista(){if(GRSC&&GRSC.G===G&&GRSC.D===D&&GRSC.S===STJ&&GRSC.X===GXR&&GRSC.dan===danas())return GRSC.L;
 const L=[],dan=danas(),add=(o,g,k,sta,uB,uT,izv,x)=>L.push({o,gid:g?g.id:"",ib:g?g.ib:(x&&x.ib)||"",mk:g?(g.markica||g.idBroj||""):(x&&x.mk)||"",k:k+"|"+(g?g.id:(x&&x.id)||""),sta,uB:uB??"",uT:uT??"",izv:izv||""});
 const MK=new Map(),IB=new Map();G.forEach(g=>{[g.markica,g.idBroj].forEach(k=>{k=grsNm(k);if(k){if(!MK.has(k))MK.set(k,[]);if(!MK.get(k).includes(g))MK.get(k).push(g)}});const i=grsNm(g.ib);if(i){if(!IB.has(i))IB.set(i,[]);IB.get(i).push(g)}});
 /* 1. oznake iz uvoza tabela */
 G.forEach(g=>(g.proveri||[]).forEach((p,i)=>add(p.o||"s",g,"uvoz"+(p.id||i),p.sta||"Sumnjiv podatak iz tabele",p.uB,p.uT,p.izv?"uvoz: "+p.izv+(p.d?" ("+dmy(String(p.d).slice(0,10))+")":""):"uvoz tabele")));
 /* 2. dupli brojevi */
 IB.forEach((A,k)=>{if(A.length>1)A.forEach(g=>add("v",g,"dupIb","Isti broj grla ima više grla u stadu",A.map(x=>`${x.ib} · ${x.markica||"bez markice"}${x.datumRodjenja?" · rođ. "+dmy(x.datumRodjenja):""}`).join("<br>"),"","spisak grla"))});
 MK.forEach((A,k)=>{if(A.length>1)A.forEach(g=>add("v",g,"dupMk","Ista markica / ID broj na više grla",A.map(x=>`${x.ib} · ${x.markica||x.idBroj}`).join("<br>"),"","spisak grla"))});
 /* 3. osnovni podaci grla */
 G.forEach(g=>{const m=String(g.markica||"").toUpperCase().replace(/\s/g,"");
  if(!g.datumRodjenja)add("i",g,"bezDr","Nema datum rođenja","–","","spisak grla");else if(g.datumRodjenja>dan)add("v",g,"budDr","Datum rođenja je u budućnosti",dmy(g.datumRodjenja),"","spisak grla");
  if(m&&/^RS/.test(m)&&!/^RS\d{10}$/.test(m))add("s",g,"mkOblik","Markica nije u obliku RS + 10 cifara",esc(g.markica),"","spisak grla")});
 /* 4. baza prema spiskovima farme (datum rođenja) */
 const S1=[];(STJ||[]).forEach(s=>(s.grla||[]).forEach(z=>{const A=MK.get(grsNm(z.id));if(!A||!z.dat)return;A.forEach(g=>{if(!g.datumRodjenja||g.datumRodjenja===z.dat)return;const r=grsDan(g.datumRodjenja,z.dat);const nz=s.naziv||dmy(s.datum||"");if(r<=1){S1.push(g);return}add(r>30?"v":"s",g,"drSp"+(s.id||nz),`Datum rođenja se razlikuje od spiska farme (${r} dana)`,dmy(g.datumRodjenja),dmy(z.dat),"spisak: "+nz)})}));
 if(S1.length){const U=[...new Set(S1)];U.forEach(g=>add("i",g,"drSp1","Datum rođenja se razlikuje od spiska farme za 1 dan (verovatno prenos datuma iz Excel-a)",dmy(g.datumRodjenja),"±1 dan","spiskovi farme"))}
 /* 5. majka i teljenja */
 G.forEach(g=>{const mn=grsNm(g.majka);if(mn){const A=MK.get(mn)||(mn.length<8?IB.get(mn):null)||[];const m=A.length===1?A[0]:null;
   if(m&&m.id!==g.id){if(/^m/i.test(m.pol||""))add("v",g,"majM","Majka je u bazi upisana kao muško grlo",esc(m.ib)+" ("+esc(m.pol)+")","","poreklo");
    else if(m.datumRodjenja&&g.datumRodjenja&&new Date(g.datumRodjenja)-new Date(m.datumRodjenja)<450*864e5)add("v",g,"majMl","Majka je premlada (rođena manje od 15 meseci pre ćerke)",`grlo rođ. ${dmy(g.datumRodjenja)}`,`majka ${esc(m.ib)} rođ. ${dmy(m.datumRodjenja)}`,"poreklo")}}
  const E=EVG[g.id]||[];if(!g.datumRodjenja)return;const pre=E.filter(e=>e.datum&&e.datum<g.datumRodjenja&&e.vrsta!=="pocetno");if(pre.length)add("v",g,"evPre","Događaj upisan pre rođenja grla",`rođ. ${dmy(g.datumRodjenja)}`,pre.slice(0,3).map(e=>esc(e.vrsta)+" "+dmy(e.datum)).join(", "),"događaji");
  const T=[...E.filter(e=>e.vrsta==="teljenje").map(e=>e.datum),...E.filter(e=>e.vrsta==="pocetno"&&(e.p||{}).datumTeljenja&&+(e.p||{}).lakt===1).map(e=>e.p.datumTeljenja)].filter(Boolean).sort();
  if(T[0]){const mes=(new Date(T[0])-new Date(g.datumRodjenja))/2629800000;if(mes<18)add("v",g,"tel1","Prvo teljenje premlado ("+nrF(mes,1)+" mes.)",`rođ. ${dmy(g.datumRodjenja)}`,`teljenje ${dmy(T[0])}`,"događaji");if(/^m/i.test(g.pol||""))add("v",g,"telM","Teljenje upisano za muško grlo",esc(g.pol),dmy(T[0]),"događaji")}
  E.forEach(e=>{if(e.vrsta!=="kontrola")return;const p=e.p||{},ml=num(p.mleko),mm=num(p.mm),pt=num(p.prot);const z=[];if(ml!=null&&(ml>75||ml<0))z.push("mleko "+zr(ml)+" kg");if(mm!=null&&mm>0&&(mm<2||mm>7))z.push("MM "+zr(mm)+"%");if(pt!=null&&pt>0&&(pt<2||pt>5))z.push("protein "+zr(pt)+"%");if(z.length)add("s",g,"ko"+e.datum,"Nemoguća vrednost u kontroli mleka",dmy(e.datum),z.join(", "),"kontrola")})});
 /* 6. genomika */
 if(typeof gxNajnoviji==="function"&&G.length)gxNajnoviji().forEach(r=>{if(r.grloId)return;const x={ib:r.ib,mk:r.regId,id:r.regId};
  if(r.grloPog)add("v",null,"gxPog","Genomski rezultat je bio vezan za drugo grlo sa istim kratkim brojem (veza se više ne koristi)",esc(r.grloPog),`test: ${esc(r.regId)}, rođ. ${dmy(r.datumRodj||"")}`,"genomika",x);
  else add("s",null,"gxNema","Testirano grlo nije pronađeno u spisku farme",`REG ID ${esc(r.regId)}`,`rođ. ${dmy(r.datumRodj||"")}, otac ${esc(r.otac||"")}`,"genomika",x)});
 const R={v:0,s:1,i:2};L.sort((a,b)=>R[a.o]-R[b.o]||String(a.ib).localeCompare(String(b.ib),"sr",{numeric:true}));
 GRSC={G,D,S:STJ,X:GXR,dan,L};return L}
const grsOk=x=>!!(GRSP&&GRSP[x.k]);
const grsZaGrlo=g=>grsLista().filter(x=>x.gid===g.id&&!grsOk(x));
const grsZnak=g=>{if(!G.length)return"";const n=grsZaGrlo(g).filter(x=>x.o!=="i").length;return n?` <span class="pill y" title="Podaci za proveru: ${n}" style="font-size:.72rem;padding:0 6px">⚠ proveri</span>`:""};
function grsKarton(g){const L=grsZaGrlo(g);if(!L.length)return"";grsPUcitaj();
 return`<div class="upoz" style="border-color:#c26a00;background:#fff8ec"><b>⚠ Podaci za proveru (${L.length})</b><ul style="margin:4px 0 0 18px;padding:0">${L.map(x=>`<li>${esc(x.sta)}${x.uB?": u bazi <b>"+x.uB+"</b>":""}${x.uT?", u tabeli/izvoru <b>"+x.uT+"</b>":""} <small class="zn">(${esc(x.izv)})</small>${ME.admin?` <button class="btn sm nopr" data-act="grsok" data-k="${esc(x.k)}">Provereno</button>`:""}</li>`).join("")}</ul></div>`}
function greskeIzv(){grsPUcitaj();const st=STADA.find(s=>s.id===SID)||{},A=grsLista(),q=norm(GRS.q);
 const L=A.filter(x=>(GRS.f==="sve"||(GRS.f==="otv"?!grsOk(x):grsOk(x)))&&(GRS.o==="sve"||x.o===GRS.o)&&(!q||norm(x.ib+" "+x.mk+" "+x.sta).includes(q)));
 const br=o=>A.filter(x=>x.o===o&&!grsOk(x)).length,TIP={};A.filter(x=>!grsOk(x)).forEach(x=>{TIP[x.sta.replace(/\s*\(.*\)$/,"")]=(TIP[x.sta.replace(/\s*\(.*\)$/,"")]||0)+1});
 const b=(k,v,t,on)=>`<button class="flt" data-act="grsf" data-k="${k}" data-v="${v}" aria-pressed="${on}">${t}</button>`;
 return`<div class="card nopr"><div class="bar"><button class="btn" data-act="izback">‹ Svi izveštaji</button><span class="sp"></span><button class="btn" data-act="grsxls">Izvoz u Excel</button><button class="btn pri" data-act="izprint">Štampa / PDF</button></div></div>
 <div class="card"><h2 style="margin:0 0 4px">Greške u tabelama – proveri</h2><p class="zn" style="margin:0 0 10px">${esc(st.naziv||"")} · ${esc(dmy(danas()))} Program sam traži podatke koji ne mogu biti tačni ili se ne slažu između tabela (spisak farme, poreklo, događaji, kontrole, genomika). <b>Ništa nije obrisano ni promenjeno</b>: podatak ostaje u bazi sa oznakom <span class="pill y" style="font-size:.72rem;padding:0 6px">⚠ proveri</span> dok se ne proveri na farmi. Kad je provereno, kliknite „Provereno“; ako je podatak pogrešan, ispravite ga u kartonu grla.</p>
 <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px">${GRS_O.map(([o,n,c])=>`<div style="border:1px solid #ddd;border-left:5px solid ${c};border-radius:8px;padding:6px 14px;min-width:120px"><small>${n}</small><div style="font-size:1.5rem;font-weight:800;color:${c}">${br(o)}</div></div>`).join("")}<div style="border:1px solid #ddd;border-radius:8px;padding:6px 14px"><small>Provereno</small><div style="font-size:1.5rem;font-weight:800">${A.filter(grsOk).length}</div></div></div>
 ${Object.keys(TIP).length?`<p style="margin:0 0 8px;font-size:.9rem"><b>Šta je nađeno:</b> ${Object.entries(TIP).sort((a,b)=>b[1]-a[1]).map(([t,n])=>esc(t)+" <b>"+n+"</b>").join(" · ")}</p>`:""}
 <div class="bar nopr" style="margin-bottom:6px">${b("f","otv","Za proveru",GRS.f==="otv")}${b("f","ok","Provereno",GRS.f==="ok")}${b("f","sve","Sve",GRS.f==="sve")}<span class="sep"></span>${b("o","sve","Sva ozbiljnost",GRS.o==="sve")}${GRS_O.map(([o,n])=>b("o",o,n,GRS.o===o)).join("")}<input class="trazi" id="grsQ" placeholder="Traži broj ili markicu…" value="${esc(GRS.q)}" style="max-width:220px"></div>
 ${L.length?`<div class="sc" style="max-height:70vh"><table class="izt" style="width:100%"><thead><tr><th>Ozbiljnost</th><th>Grlo</th><th>Markica / REG ID</th><th>Šta nije u redu</th><th>U bazi</th><th>U tabeli / izvoru</th><th>Odakle</th><th class="nopr"></th></tr></thead><tbody>${L.slice(0,1500).map(x=>{const o=GRS_O.find(q=>q[0]===x.o);return`<tr${x.gid?` data-act="kotv" data-id="${esc(x.gid)}" style="cursor:pointer"`:""}><td><b style="color:${o[2]}">${o[1]}</b></td><td><b>${esc(x.ib)}</b></td><td>${esc(x.mk)}</td><td>${esc(x.sta)}</td><td>${x.uB}</td><td>${x.uT}</td><td><small>${esc(x.izv)}</small></td><td class="nopr">${ME.admin?(grsOk(x)?`<small>✓ ${esc((GRSP[x.k]||{}).ko||"")}</small>`:`<button class="btn sm" data-act="grsok" data-k="${esc(x.k)}">Provereno</button>`):""}</td></tr>`}).join("")}</tbody></table></div>${L.length>1500?`<p class="zn">Prikazano prvih 1.500 od ${L.length}; ceo spisak je u Izvozu u Excel.</p>`:""}`:`<div class="prazno">${A.length?"Nema stavki za ovaj izbor.":"Nije nađena nijedna greška u podacima ove farme."}</div>`}</div>`}
async function grsKlik(a,t){if(a==="grsf"){GRS[t.dataset.k]=t.dataset.v;render();return}
 if(a==="grsok"){if(!ME.admin){toast("Samo administrator potvrđuje proveru");return}const k=t.dataset.k,v={ko:ME.mejl,d:new Date().toISOString()};GRSP=GRSP||{};GRSP[k]=v;render();
  if(SID===DEMO_ID)return;try{await db.doc("ghSifarnici/provereno_"+SID).set({k:{[k]:v}},{merge:true});toast("Označeno kao provereno")}catch(x){delete GRSP[k];render();toast("Nije sačuvano ("+(x.code||x.message)+")")}return}
 if(a==="grsxls"){try{const X=await xLib(),st=STADA.find(s=>s.id===SID)||{},L=grsLista(),O={v:"Visoko",s:"Srednje",i:"Za znanje"},sk=s=>String(s).replace(/<br>/g," | ").replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&lt;/g,"<").replace(/&gt;/g,">");
  const ws=X.utils.aoa_to_sheet([["Ozbiljnost","Grlo","Markica / REG ID","Šta nije u redu","U bazi","U tabeli / izvoru","Odakle","Provereno"],...L.map(x=>[O[x.o],x.ib,x.mk,x.sta,sk(x.uB),sk(x.uT),x.izv,grsOk(x)?"da – "+GRSP[x.k].ko:""])]);ws["!cols"]=[10,10,18,60,30,30,26,22].map(w=>({wch:w}));const wb=X.utils.book_new();X.utils.book_append_sheet(wb,ws,"Za proveru");X.writeFile(wb,"Greske u tabelama - "+(st.naziv||"stado")+".xlsx")}catch(x){toast("Izvoz nije uspeo")}}}
document.addEventListener("input",e=>{if(e.target.id==="grsQ"){GRS.q=e.target.value;clearTimeout(window.__grsT);window.__grsT=setTimeout(()=>{const p=e.target.selectionStart;render();const q=document.getElementById("grsQ");if(q){q.focus();q.setSelectionRange(p,p)}},300)}});
