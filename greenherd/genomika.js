/* GreenHerd – Genomika (19.12.2026, Vladimir)
   Rezultati genomskog testiranja (ST Genetics, Excel tabela). Jedna tabela može da ima uzorke sa više farmi:
   kolona sa nazivom farme razvrstava redove po stadima; bez te kolone ide sve u izabrano stado.
   Podaci: ghGenom (jedan dokument po grlu i obračunu), ghGenomUvoz (dnevnik uvezenih tabela). Ništa se ne briše automatski. */
let GEN=[],GXSEG="osn",GXSORT={k:"",d:-1},GXRANG="NET MERIT",GXUVOZI=null,GXP=null;
const GX_SEG=[["osn","Osnovno"],["zivot","1. Životinja i test"],["eko","2. Ekonomski indeksi"],["proiz","3. Proizvodnja"],["plod","4. Plodnost"],["telj","5. Teljenje"],["zdr","6. Zdravlje"],["lin","7. Linearne osobine"],["prot","8. Proteini mleka"],["mane","9. Nasledne mane"],["hap","10. Haplotipovi"],["robot","11. Robot indeks"],["doi","12. DOI"],["ost","Ostalo"]];
const GX_BOJA={zivot:"#fff3a6",eko:"#cfe0f5",proiz:"#d7efc4",plod:"#fde4d6",telj:"#d9cfae",zdr:"#e1f1f8",lin:"#f2cfd5",prot:"#ecebe6",mane:"#cfdcc4",hap:"#fde2e2",robot:"#dde9fb",doi:"#dcf3e1",ost:"#f2f2f2"};
const gxU=h=>String(h||"").toUpperCase().replace(/\s+/g," ").trim();
const GX_L={
 zivot:["REG ID","ID","BDATE","DATA TYPE","BREED","DIM","LACT","RPRO","AGE IN MONTHS","GINB","GEFI","TEST TYPE","CDCB","SIRE REG","SIRE NAAB","SIRE NAME","DAM REG","DAM ID","MGS REG ID","MGS NAAB","MGS NAME","AY BBR","BS BBR","GU BBR","HO BBR","JE BBR","DEAD/SOLD","DEAD/SOLD DATE","PROOF DATE","CI RANK","CI VALUE"],
 eko:["NET MERIT","TPI","CHEESE MERIT","FLUID MERIT","GRAZING MERIT","FEED EFFICIENCY","RFI","ECOFEED LIFE","ECOFEED HEIFER","ECOFEED COW","ECO2FEED","ECO$","JPI"],
 proiz:["MILK","FAT","PROTEIN","CFP","FAT PERCENT","PROTEIN PERCENT"],
 plod:["DAUGHTER PREGNANCY RATE","HEIFER CONCEPTION RATE","COW CONCEPTION RATE","FERTILITY INDEX"],
 telj:["DAUGHTER CALVING EASE","SIRE CALVING EASE","DAUGHTER STILLBIRTH","SIRE STILLBIRTH","FIRST SERVICE TO CONCEPTION"],
 zdr:["PRODUCTIVE LIFE","EFH REL","EFC REL","HEALTH INDEX","HEIFER LIVABILITY","LIVABILITY","EARLY FIRST CALVING","SOMATIC CELL SCORE","MASTITITS","MASTITIS","METRITIS","DISPLACED ABOMASUM","MILK FEVER","RETAINED PLACENTA","KETOSIS","RESISTANCE TO DIARRHEA","RESISTANCE TO RESPIRATORY DISEASE"],
 lin:["BDE","DFM","FLS","FTA","FTP","FUA","PTAT","RLR","RLS","RPA","RTP","RUH","RUW","STA","STR","TLG","TRW","UCL","UDP","UDC","FLC","JUI","HCC","STURDY","MATURE WEIGHT"],
 robot:["RCI","MILKING SPEED","EMS","BT","MILKING TEMPERAMENT SCORE"],
 doi:["DOI","OOC","VEI","VEA"]};
function gxSeg(h){const u=gxU(h).replace(/ \(\d+\)$/,"");if(/^(FARM|FARMA|HERD|STADO|OWNER|VLASNIK|KUPAC|KLIJENT)/.test(u))return"zivot";
 for(const k of ["zivot","eko","proiz","plod","telj","zdr","lin","robot","doi"])if(GX_L[k].includes(u))return k;
 if(/^DIGITAL /.test(u))return"lin";if(/^(HCD|HH\d|GART|SDE2)[^ ]*_GV$|^HH5 \*_GV$/.test(u))return"hap";if(/^(BCN|KCN|BLG|DGAT)/.test(u))return"prot";
 if(/_GV$|^POLLED$|^RED FACTOR/.test(u))return"mane";if(/^(HH[0-9BCDMPR]|HMW|HRR|AH[12C]$|BH[12DMPW]$|HBR|HCD|HDR|JH[12P]|JNS)/.test(u))return"hap";return"ost"}
/* nosilac mane: tekst „Carrier“, HCD = CD, kodovi nosilaca BLAD/Brachyspina/Citrulinemija/CVM/DUMPS */
function gxNos(r){const N=[];for(const [h,v] of Object.entries(r.v||{})){const s=gxSeg(h);if(s!=="mane"&&s!=="hap")continue;const u=gxU(h),x=String(v).trim().toUpperCase();
  if(x==="CARRIER"||(/^HCD/.test(u)&&x==="CD")||(/^BLAD/.test(u)&&x==="BL")||(/^BRACHY/.test(u)&&x==="BY")||(/^CITRUL/.test(u)&&x==="CN")||(/^CVM/.test(u)&&x==="CV")||(/^DUMPS/.test(u)&&x==="DP"))N.push(h.replace(/_GV$/i,"").replace(/^GART\//i,"").replace(/ \*$/,"").trim())}return N}
const gxRs=reg=>{const m=String(reg||"").toUpperCase().replace(/\s/g,"").match(/^[A-Z]{2}([A-Z]{3})0*(\d+)$/);return m?{dr:m[1],cif:m[2]}:null};
function gxNadjiGrlo(L,r){const k=gxRs(r.regId);if(k){const g=L.find(g=>[g.markica,g.idBroj,g.ib].some(x=>{const n=norm(x);return n&&n.length>=8&&n.endsWith(k.cif)}));if(g)return g}
 return r.ib?L.find(g=>norm(g.ib)===norm(r.ib))||null:null}
const gxBr=v=>{const n=typeof v==="number"?v:parseFloat(String(v).replace(",","."));return isNaN(n)?null:n};
const gxF=v=>v==null||v===""?"":typeof v==="number"?String(Math.round(v*100)/100).replace(".",","):esc(String(v));
/* najnoviji rezultat po grlu (ako je isto grlo testirano/obračunato više puta) */
function gxNajnoviji(){const M={};GEN.forEach(r=>{const k=norm(r.regId)||r.id,p=M[k];if(!p||String(r.cdcb||"")+String(r.proof||"")>String(p.cdcb||"")+String(p.proof||""))M[k]=r});return Object.values(M)}
function gxRang(L){const S=L.map(r=>({r,x:gxBr((r.v||{})[GXRANG])})).filter(o=>o.x!=null).sort((a,b)=>b.x-a.x),n=S.length,R={};
 const g1=Math.ceil(n/3),g2=Math.ceil(2*n/3),el=Math.max(1,Math.round(g1*0.2));S.forEach((o,i)=>{R[o.r.id]={rang:i+1,gr:i<g1?1:i<g2?2:3,elita:i<g1&&i<el}});return R}
/* ekonomski indeksi za grafikone (Vladimir 19.12.2026): prosek farme, 25% najboljih, 25% najgorih */
const GX_IND=[["NM$",/^(NET MERIT|NM\$|NM)$/],["FM$",/^(FLUID MERIT|FM\$|FM)$/],["TPI",/^(TPI|GTPI)$/],["CM$",/^(CHEESE MERIT|CM\$|CM)$/],["GM$",/^(GRAZING MERIT|GM\$|GM)$/],["HHP$",/^(HHP\$|HHP|HERD HEALTH PROFIT.*|HEALTHY HERD PROFIT.*)$/],["DWPI$",/^(DWPI\$|DWPI|DWP\$|DWP|DAIRY WELLNESS PROFIT.*)$/]];
function gxIndKol(K,re){return K.find(h=>re.test(gxU(h).replace(/ \(\d+\)$/,"")))}
function gxStat(L,h){const x=L.map(r=>gxBr((r.v||{})[h])).filter(v=>v!=null).sort((a,b)=>b-a),n=x.length;if(!n)return null;const q=Math.max(1,Math.round(n*0.25)),av=a=>a.reduce((s,v)=>s+v,0)/a.length;return{n,pr:av(x),top:av(x.slice(0,q)),dno:av(x.slice(n-q)),q}}
function gxGrafik(naz,S){const W=300,Hh=190,pl=8,pr=8,pt=34,pb=34,vr=[S.dno,S.pr,S.top],mn=Math.min(0,...vr),mx=Math.max(0,...vr),sp=(mx-mn)||1,y=v=>pt+(mx-v)/sp*(Hh-pt-pb),bw=62,gap=(W-pl-pr-3*bw)/4,
 B=[["25% najgorih",S.dno,"#8a8a8a"],["prosek farme",S.pr,"#1b1b1b"],["25% najboljih",S.top,"#b3001b"]],fm=v=>Math.round(v).toLocaleString("sr-RS");
 return`<svg viewBox="0 0 ${W} ${Hh}" class="izg" style="max-width:320px;margin:0"><text x="${W/2}" y="16" text-anchor="middle" class="izgt">${esc(naz)}</text><line x1="${pl}" x2="${W-pr}" y1="${y(0)}" y2="${y(0)}" stroke="#bbb"/>
 ${B.map(([n,v,c],i)=>{const x=pl+gap+i*(bw+gap),y0=y(0),y1=y(v);return`<rect x="${x}" y="${Math.min(y0,y1)}" width="${bw}" height="${Math.max(1,Math.abs(y1-y0))}" fill="${c}"/><text x="${x+bw/2}" y="${v>=0?y1-5:y1+13}" text-anchor="middle" class="izgv">${fm(v)}</text><text x="${x+bw/2}" y="${Hh-12}" text-anchor="middle" class="izga">${n}</text>`}).join("")}</svg>`}
function gxPregled(st,L,R,K){const gr=k=>Object.values(R).filter(x=>x.gr===k).length,el=Object.values(R).filter(x=>x.elita).length;
 const G2=GX_IND.map(([n,re])=>{const h=gxIndKol(K,re);return[n,h,h?gxStat(L,h):null]});
 return`<div class="card"><h2 style="margin-top:0">${esc(st.naziv||"")}</h2><div class="pbr"><div><b>${L.length}</b><small>testiranih grla</small></div><div><b>${gr(1)}</b><small>1. VO grupa</small></div><div><b>${gr(2)}</b><small>2. VO grupa</small></div><div><b>${gr(3)}</b><small>3. VO grupa</small></div><div><b>${el}</b><small>elita</small></div></div></div>
 <div class="card"><h3 style="margin-top:0">Prosek farme, 25% najboljih i 25% najgorih</h3><div style="display:flex;flex-wrap:wrap;gap:10px 18px">${G2.map(([n,h,S])=>S?`<div>${gxGrafik(n,S)}</div>`:`<div style="width:300px;height:150px;border:1px dashed #ccc;display:flex;align-items:center;justify-content:center;color:#888;text-align:center;padding:8px"><span><b>${n}</b><br><small>nema ove kolone u uvezenoj tabeli</small></span></div>`).join("")}</div>
 <p class="zn">Na svakom grafikonu su tri stuba: prosek 25% najgorih grla, prosek cele farme i prosek 25% najboljih grla, po tom indeksu.</p></div>`}
function genomika(){const st=STADA.find(s=>s.id===SID)||{},L=gxNajnoviji(),mozeUvoz=ME.admin||ME.tim;
 const kolone=[];const vid=new Set();L.forEach(r=>Object.keys(r.v||{}).forEach(h=>{if(!vid.has(h)){vid.add(h);kolone.push(h)}}));
 const rangKol=kolone.filter(h=>["eko","proiz","zdr","plod","robot","doi"].includes(gxSeg(h))&&L.some(r=>gxBr(r.v[h])!=null));if(rangKol.length&&!rangKol.includes(GXRANG))GXRANG=rangKol.includes("NET MERIT")?"NET MERIT":rangKol[0];
 const R=gxRang(L),seg=GXSEG==="osn"?[]:kolone.filter(h=>gxSeg(h)===GXSEG);
 let h=`<div class="card"><h2 style="margin-top:0">Genomika${st.naziv?" – "+esc(st.naziv):""}</h2><p class="zn" style="margin-top:0">Rezultati genomskog testiranja (ST Genetics). Tabela iz laboratorije se ubacuje dugmetom <b>Uvoz rezultata</b>; ako u tabeli ima uzoraka sa više farmi, program ih razvrsta po stadima.</p>
 <div class="bar">${mozeUvoz?'<button class="btn pri" data-act="gxuvoz">📥 Uvoz rezultata (Excel)</button>':""}${L.length?'<button class="btn" data-act="gxxls">Izvoz u Excel</button>':""}<button class="btn" data-act="gxlog">Uvezene tabele</button></div></div>`;
 if(!L.length)return h+`<div class="card"><p style="margin:0">Za ovo stado još nema genomskih rezultata.</p></div>`;
 const nos=L.filter(r=>gxNos(r).length).length;
 h+=gxPregled(st,L,R,kolone)+`<div class="card"><p class="zn" style="margin:0"><b>${nos}</b> ${nos===1?"grlo je nosilac":"grla su nosioci"} nasledne mane ili haplotipa (kolona „Nosilac“). Rang po koloni <select class="u" data-gx="rang" style="width:auto">${rangKol.map(k=>`<option${k===GXRANG?" selected":""}>${esc(k)}</option>`).join("")}</select> – privremeno, dok ne unesemo naš indeks. VO grupe su trećine po rangu; elita je 20% najboljih iz 1. VO grupe.</p></div>`;
 h+=`<div class="card nopr" style="padding:8px 16px"><div class="bar" style="flex-wrap:wrap">${GX_SEG.filter(([k])=>k==="osn"||kolone.some(x=>gxSeg(x)===k)).map(([k,n])=>`<button class="flt" data-act="gxseg" data-s="${k}" aria-pressed="${GXSEG===k}" style="${GX_BOJA[k]?"border-left:6px solid "+GX_BOJA[k]:""}">${n}</button>`).join("")}</div></div>`;
 const kol=[["ib","Broj"],["reg","REG ID"],["dr","Rođena"],["otac","Otac"],["grlo","U stadu"],["rang","Rang"],["gr","VO gr."],["nos","Nosilac"]].concat(seg.map(x=>["v:"+x,x]));
 const val=(r,k)=>{const q=R[r.id]||{};if(k==="ib")return r.ib;if(k==="reg")return r.regId;if(k==="dr")return r.datumRodj;if(k==="otac")return r.otac;if(k==="grlo")return r.grloId?"da":"";if(k==="rang")return q.rang??null;if(k==="gr")return q.gr??null;if(k==="nos")return gxNos(r).join(", ");return(r.v||{})[k.slice(2)]};
 let S=L.slice();const sk=GXSORT.k||"rang",sd=GXSORT.k?GXSORT.d:1;S.sort((a,b)=>{const x=val(a,sk),y=val(b,sk),nx=gxBr(x),ny=gxBr(y);if(nx!=null&&ny!=null)return(nx-ny)*sd;if(x==null||x==="")return 1;if(y==null||y==="")return-1;return String(x).localeCompare(String(y),"sr",{numeric:true})*sd});
 h+=`<div class="card"><div style="overflow-x:auto"><table class="izt" style="font-size:.78rem;width:100%"><thead><tr>${kol.map(([k,n])=>`<th data-act="gxsort" data-k="${esc(k)}" style="cursor:pointer;white-space:nowrap;${k.startsWith("v:")?"background:"+(GX_BOJA[GXSEG]||"#fff"):""}">${esc(n)}${GXSORT.k===k?(GXSORT.d>0?" ▲":" ▼"):""}</th>`).join("")}</tr></thead><tbody>
 ${S.map(r=>{const q=R[r.id]||{},ns=gxNos(r);return`<tr${q.elita?' style="background:#fff7d6"':""}>${kol.map(([k])=>{const v=val(r,k);if(k==="otac")return`<td style="white-space:nowrap"><span class="bikn">${esc(r.otac||"")}</span>${r.otacNaab?` <small>${esc(r.otacNaab)}</small>`:""}</td>`;if(k==="dr")return`<td style="white-space:nowrap">${esc(r.datumRodj?dmy(r.datumRodj):"")}</td>`;if(k==="grlo")return`<td>${r.grloId?"✓":'<span style="color:#b3001b" title="Grlo nije nađeno u stadu">nema</span>'}</td>`;if(k==="gr")return`<td><b>${q.gr||""}</b>${q.elita?' <span style="color:#b3001b;font-weight:800">elita</span>':""}</td>`;if(k==="nos")return`<td style="color:#b3001b;font-weight:700;white-space:nowrap">${esc(ns.join(", "))}</td>`;return`<td style="white-space:nowrap">${gxF(v)}</td>`}).join("")}</tr>`}).join("")}</tbody></table></div>
 <p class="zn">Klik na naslov kolone sortira tabelu. Žuto su grla iz elite. „nema“ znači da grlo iz tabele nije pronađeno u spisku grla ovog stada (proverite broj ili ušnu markicu).</p></div>`;return h}

/* ---------- uvoz Excel tabele ---------- */
function gxUvoz(){const inp=document.createElement("input");inp.type="file";inp.accept=".xlsx,.xls,.csv";inp.onchange=()=>{const f=inp.files[0];if(f)f.arrayBuffer().then(b=>gxObradi(b,f.name))};inp.click()}
async function gxObradi(buf,ime){const f={name:ime};try{
 const X=await xLib(),wb=X.read(buf,{cellDates:false});let R=null,hi=-1;
 for(const sn of wb.SheetNames){const T=X.utils.sheet_to_json(wb.Sheets[sn],{header:1,raw:true,defval:""});const i=T.findIndex(r=>r.some(c=>gxU(c)==="REG ID"));if(i>=0){R=T;hi=i;break}}
 if(!R){alert("U tabeli nema kolone „REG ID“. Proverite da li je to tabela sa rezultatima genomskog testiranja.");return}
 const H=[],bro={};R[hi].forEach((c,i)=>{let n=String(c).trim();if(!n){H.push("");return}if(bro[n]){bro[n]++;n=n+" ("+bro[n]+")"}else bro[n]=1;H.push(n)});
 const ix=n=>H.findIndex(x=>gxU(x)===n),iFar=H.findIndex(x=>/^(FARM|FARMA|HERD|STADO|OWNER|VLASNIK|KUPAC|KLIJENT)/.test(gxU(x)));
 const Rr=[];for(const r of R.slice(hi+1)){const reg=String(r[ix("REG ID")]??"").trim();if(!reg)continue;const v={};H.forEach((h,i)=>{if(!h)return;let x=r[i];if(x===""||x==null)return;if(typeof x==="string")x=x.trim();v[h]=x});
  Rr.push({regId:reg,ib:String(v.ID??"").replace(/\.0$/,""),farma:iFar>=0?String(r[iFar]??"").trim():"",datumRodj:xDat(v.BDATE&&typeof v.BDATE==="string"&&/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(v.BDATE)?v.BDATE.replace(/\//g,"."):v.BDATE),otac:String(v["SIRE NAME"]??"").trim(),otacNaab:String(v["SIRE NAAB"]??"").trim(),majka:String(v["DAM ID"]??v["DAM REG"]??"").trim(),cdcb:String(v.CDCB??"").trim(),proof:String(v["PROOF DATE"]??"").trim(),v})}
 if(!Rr.length){alert("U tabeli nema redova sa REG ID.");return}
 const F={};Rr.forEach(r=>{(F[r.farma]=F[r.farma]||[]).push(r)});let MAP={};try{MAP=JSON.parse(localStorage.getItem("ghGenFarme")||"{}")}catch(e){}
 try{const d=await db.doc("ghSifarnici/genomFarme").get();if(d.exists)MAP={...(d.data().map||{}),...MAP}}catch(e){}
 const pogodi=n=>{if(!n)return SID;const k=norm(n);if(MAP[k]&&STADA.some(s=>s.id===MAP[k]))return MAP[k];const s=STADA.find(s=>norm(s.naziv).includes(k)||k.includes(norm(s.naziv).slice(0,6)));return s?s.id:""};
 GXP={fajl:f.name,F,R:Rr,iFar};ED="gx";
 dlg("Uvoz genomskih rezultata",`<p>Tabela <b>${esc(f.name)}</b>: ${Rr.length} grla${iFar>=0?`, ${Object.keys(F).length} ${Object.keys(F).length===1?"farma":"farme"} (kolona „${esc(H[iFar])}“)`:", bez kolone sa farmom – sve ide u jedno stado"}.</p>
 <table class="izt" style="width:100%"><thead><tr><th>Farma u tabeli</th><th>Grla</th><th>Stado u programu</th></tr></thead><tbody>${Object.entries(F).map(([n,L],i)=>`<tr><td>${esc(n||"(nije navedena)")}</td><td>${L.length}</td><td><select class="u" data-gxf="${i}"><option value="">– ne uvoziti –</option>${STADA.map(s=>`<option value="${esc(s.id)}"${s.id===pogodi(n)?" selected":""}>${esc(s.naziv)}</option>`).join("")}</select></td></tr>`).join("")}</tbody></table>
 <p class="zn">Isto grlo sa istim obračunom (CDCB) se samo dopuni; nov obračun se čuva pored starog, a u prikazu je najnoviji. Ništa se ne briše.</p>`,`<button class="btn pri" data-act="gxsnimi">Uvezi</button><button class="btn" data-act="zat">Odustani</button>`)
 }catch(x){alert("Uvoz nije uspeo: "+(x.code||x.message))}}
async function gxSnimi(){if(!GXP)return;const ent=Object.entries(GXP.F),izb=ent.map((e,i)=>(document.querySelector(`[data-gxf="${i}"]`)||{}).value||"");
 if(!izb.some(Boolean)){alert("Nije izabrano nijedno stado.");return}const sad=new Date().toISOString(),uv=db.collection("ghGenomUvoz").doc(),MAP={};let b=db.batch(),n=0,uk=0,nad=0;const po={};
 try{for(let i=0;i<ent.length;i++){const sid=izb[i];if(!sid)continue;const [far,L]=ent[i];if(far)MAP[norm(far)]=sid;
   const GL=sid===SID&&G.length?G:(await db.collection("ghGrla").where("stadoId","==",sid).get()).docs.map(x=>({id:x.id,...x.data()}));
   for(const r of L){const g=gxNadjiGrlo(GL,r);if(g)nad++;const id=(norm(r.regId)+"_"+(norm(r.cdcb)||"X")).slice(0,140);
    b.set(db.doc("ghGenom/"+id),{stadoId:sid,grloId:g?g.id:"",regId:r.regId,ib:r.ib,farma:r.farma,datumRodj:r.datumRodj,otac:r.otac,otacNaab:r.otacNaab,majka:r.majka,cdcb:r.cdcb,proof:r.proof,v:r.v,fajl:GXP.fajl,uvozId:uv.id,ko:ME.mejl,izmenjeno:sad},{merge:true});uk++;po[sid]=(po[sid]||0)+1;if(++n%300===0){await b.commit();b=db.batch()}}}
  b.set(uv,{fajl:GXP.fajl,datum:sad,ko:ME.mejl,ukupno:uk,nadjeno:nad,stada:po});await b.commit();
  try{const s=JSON.parse(localStorage.getItem("ghGenFarme")||"{}");localStorage.setItem("ghGenFarme",JSON.stringify({...s,...MAP}))}catch(e){}
  if(ME.admin&&Object.keys(MAP).length)try{await db.doc("ghSifarnici/genomFarme").set({map:MAP},{merge:true})}catch(e){}
  GXP=null;zat();GXUVOZI=null;toast("📥 Uvezeno "+uk+" rezultata"+(uk-nad?" ("+(uk-nad)+" grla nije nađeno u stadu)":""));render()}catch(x){alert("Snimanje nije uspelo: "+(x.code||x.message))}}
async function gxLog(){try{const s=await db.collection("ghGenomUvoz").orderBy("datum","desc").limit(50).get();const L=s.docs.map(x=>x.data());const sn=id=>(STADA.find(s=>s.id===id)||{}).naziv||id;ED="gx";
 dlg("Uvezene tabele (genomika)",L.length?`<table class="izt" style="width:100%"><thead><tr><th>Datum</th><th>Fajl</th><th>Grla</th><th>Stada</th><th>Uvezao</th></tr></thead><tbody>${L.map(u=>`<tr><td style="white-space:nowrap">${esc(dmy(String(u.datum).slice(0,10)))}</td><td>${esc(u.fajl)}</td><td>${u.ukupno}${u.ukupno-u.nadjeno?` <small>(${u.ukupno-u.nadjeno} nije nađeno)</small>`:""}</td><td>${Object.entries(u.stada||{}).map(([k,v])=>esc(sn(k))+": "+v).join("<br>")}</td><td>${esc(u.ko)}</td></tr>`).join("")}</tbody></table>`:"<p>Još nije uvezena nijedna tabela.</p>",`<button class="btn" data-act="zat">Zatvori</button>`)}catch(x){alert("Spisak nije učitan: "+(x.code||x.message))}}
async function gxXls(){const X=await xLib(),L=gxNajnoviji(),R=gxRang(L),K=[];const vid=new Set();L.forEach(r=>Object.keys(r.v||{}).forEach(h=>{if(!vid.has(h)){vid.add(h);K.push(h)}}));
 const A=[["Rang ("+GXRANG+")","VO grupa","Elita","Nosilac mane","U stadu",...K],...L.sort((a,b)=>((R[a.id]||{}).rang||1e9)-((R[b.id]||{}).rang||1e9)).map(r=>{const q=R[r.id]||{};return[q.rang||"",q.gr||"",q.elita?"da":"",gxNos(r).join(", "),r.grloId?"da":"ne",...K.map(k=>(r.v||{})[k]??"")]})];
 const wb=X.utils.book_new(),ws=X.utils.aoa_to_sheet(A);X.utils.book_append_sheet(wb,ws,"Genomika");X.writeFile(wb,"Genomika - "+((STADA.find(s=>s.id===SID)||{}).naziv||"stado")+".xlsx")}
function gxKlik(a,t){if(a==="gxuvoz")gxUvoz();else if(a==="gxsnimi")gxSnimi();else if(a==="gxlog")gxLog();else if(a==="gxxls")gxXls();else if(a==="gxseg"){GXSEG=t.dataset.s;render()}else if(a==="gxsort"){const k=t.dataset.k;GXSORT=GXSORT.k===k?{k,d:-GXSORT.d}:{k,d:k==="rang"||k==="gr"?1:-1};render()}}
document.addEventListener("change",e=>{if(e.target&&e.target.dataset&&e.target.dataset.gx==="rang"){GXRANG=e.target.value;render()}});
