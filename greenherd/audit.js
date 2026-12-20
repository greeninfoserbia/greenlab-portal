/* Genetski audit: tri tabele u obliku koji traži audit (Females, Bulls, 305), sa dva reda zaglavlja (opis + kod kolone).
   Podaci se uzimaju iz stada; ništa se ne upisuje u bazu. */
const AU_ZEM={SRB:"688",DEU:"276",USA:"840",NLD:"528",DNK:"208",CAN:"124",FRA:"250",ITA:"380",HUN:"348",CZE:"203",AUT:"040",HRV:"191",SVN:"705",BEL:"056",GBR:"826",ESP:"724",POL:"616",SVK:"703",CHE:"756",SWE:"752",BIH:"070",MKD:"807",MNE:"499",ROU:"642",BGR:"100"};
const AU_Z2={RS:"SRB",DE:"DEU",US:"USA",NL:"NLD",DK:"DNK",CA:"CAN",FR:"FRA",IT:"ITA",HU:"HUN",CZ:"CZE",AT:"AUT",HR:"HRV",SI:"SVN",BE:"BEL",GB:"GBR",ES:"ESP",PL:"POL",SK:"SVK",CH:"CHE",SE:"SWE",BA:"BIH",MK:"MKD",ME:"MNE",RO:"ROU",BG:"BGR"};
/* međunarodni oblik: rasa + zemlja (3 slova) + 12 cifara; RS7302702683 → HOSRB007302702683 */
function auRegI(x,ra){const s=String(x||"").toUpperCase().replace(/\s/g,"");let m=s.match(/^([A-Z]{2})([A-Z]{3})(\d{6,})$/);if(m)return s;m=s.match(/^([A-Z]{3})(\d{6,})$/);if(m&&AU_ZEM[m[1]])return(ra||"HO")+m[1]+m[2].padStart(12,"0");m=s.match(/^([A-Z]{2})(\d{6,12})$/);if(m&&AU_Z2[m[1]])return(ra||"HO")+AU_Z2[m[1]]+m[2].padStart(12,"0");return s}
/* broj bez slova, kao u obrascima 305 i Bulls: HOSRB007166164579 → 688007166164579 */
function auReg(x){const s=auRegI(x);let m=s.match(/^(?:[A-Z]{2})?([A-Z]{3})(\d{6,})$/);if(m&&AU_ZEM[m[1]])return AU_ZEM[m[1]]+m[2];m=s.match(/^(?:[A-Z]{2})?(\d{12,})$/);return m?m[1]:""}
const auRasa=r=>{const u=String(r||"").toUpperCase();return!u?"HO":/HOL[SŠ]|HOLST/.test(u)?(/CRVEN|RED/.test(u)?"RH":"HO"):/BELGIJ|BLUE/.test(u)?"BB":/SIMEN|FLECK/.test(u)?"SM":/D[ŽZ]ERS|JERS/.test(u)?"JE":/SMEĐ|SMED|BROWN|SWISS/.test(u)?"BS":/MONB|MONTB/.test(u)?"MO":/^[A-Z]{2}$/.test(u)?u:u.slice(0,2)};
const auRegG=g=>{const x=[g.idBroj,g.markica,g.tetovir,g.rfid].map(x=>String(x||"").trim()).find(x=>/^[A-Z]{2,5}\d{6,}$/i.test(x.replace(/\s/g,"")));return x?auRegI(x,auRasa(g.rasa)):""};
const auD=d=>{const m=String(d||"").match(/^(\d{4})-(\d\d)-(\d\d)/);return m?m[3]+"."+m[2]+"."+m[1]:""};
function auBikId(n){n=String(n||"").trim();if(!n)return"";const B=bk(n);return B?String(B.hbBroj||B.naab||auReg(B.regBroj)||B.naziv).trim():n}
function auZenska(){return G.filter(g=>{const s=stanje(g);return s.kat!=="Isključena"&&s.kat!=="Bik"&&s.kat!=="Muško tele"})}
/* poslednja laktacija: mleko, mast i protein do 305 dana; nezavršena se produžava poslednjom kontrolom do 305 dana */
function auLakt(g){const s=stanje(g);if(!s.dt)return null;const K=(EVG[g.id]||[]).filter(e=>e.vrsta==="kontrola"&&e.datum>=s.dt&&num((e.p||{}).mleko)>0);
 let pd=0,pm=null,pf=null,pp=null,ml=0,f=0,p=0,imS=true;for(const e of K){const dd=Math.min(razl(e.datum,s.dt),305);if(dd<=pd)continue;const m=num(e.p.mleko),mm=num(e.p.mm),pt=num(e.p.prot),kg=pm==null?m*dd:(pm+m)/2*(dd-pd);ml+=kg;if(mm==null||pt==null)imS=false;else{f+=kg*mm/100;p+=kg*pt/100;pf=mm;pp=pt}pd=dd;pm=m}
 if(pm!=null&&pd<305&&!s.suvo){const r=pm*(305-pd);ml+=r;if(imS&&pf!=null){f+=r*pf/100;p+=r*pp/100}}
 const dim=s.suvo&&s.datZas?razl(s.datZas,s.dt):razl(danas(),s.dt);return{dt:s.dt,lakt:s.lakt,ml:pm==null?0:Math.round(ml),f:imS&&f?Math.round(f):0,p:imS&&p?Math.round(p):0,dim}}
function auPodaci(){const Z=auZenska(),F=[],L=[],BI=new Set();
 Z.forEach(g=>{const s=stanje(g),T=[...new Set(s.tel||[])].filter(Boolean).sort(),ci=T.length>1?razl(T[T.length-1],T[T.length-2]):"",ib=String(g.ib||"").trim();
  const sid=auBikId(g.otac),mgs=auBikId(g.otacMajke),mmgs=auBikId(g.otacMajkeMajke),ls=s.lv&&s.lv.b?auBikId(kbN(s.lv.b)):"";[g.otac,g.otacMajke,g.otacMajkeMajke,s.lv&&s.lv.b?kbN(s.lv.b):""].forEach(n=>{if(String(n||"").trim())BI.add(String(n).trim())});
  const scc=s.ml&&num(s.ml.scc)!=null&&s.dt&&s.ml.d>=s.dt?num(s.ml.scc):"",dop=s.st&&s.konc&&s.dt?razl(s.konc,s.dt):"";
  F.push([/^\d+$/.test(ib)?+ib:ib,auRegG(g),sid,auD(g.datumRodjenja),mgs,mmgs,s.lakt||0,s.lv&&s.lv.d?auD(s.lv.d):"",ls,scc,ci,dop]);
  const l=auLakt(g);if(l)L.push([/^\d+$/.test(ib)?+ib:ib,auReg(auRegG(g))||"",Math.round(Date.parse(l.dt+"T00:00:00Z")/864e5)+25569,l.lakt,l.ml,l.f,l.p,l.dim])});
 const B=[];const vid=new Set();[...BI].forEach(n=>{const b=bk(n),id=auBikId(n);if(!id||vid.has(id))return;vid.add(id);const na=b&&b.naab?naabN(b.naab):"",st=na?String(+na.slice(0,3)):"";
  B.push([id,String(b?b.naziv:(/^\d+$/.test(n)?"":n)).toUpperCase().slice(0,8),"",b?auReg(b.regBroj)||String(b.regBroj||""):auReg(n),na,st,auRasa(b&&b.rasa),""])});
 return{F,B,L,bezReg:F.filter(r=>!r[1]).length,bezOca:F.filter(r=>!r[2]).length}}
const AU_ZAG={F:[["Barn ID","Registration","Sire Herdbook","Date of Birth","MGS ID","MMGS ID","Lactation","Last Insemination","AI Bull Herdook ID","SCC (optional)","Calving Interval (optional","Days Open (optional)"],["ID","REG1","SID","BDAT","MGSID","MMGS","LACT","HDAT","LSIR","SCC","CINT","DOPN"]],
 B:[["Herdbook ID","Name","","Registration","NAAB (optional)","Stud","Breed","Semen Type"],["Bulle","Kurzname","*","Reg","Secondary Id","KbStat","Rasse","Art"]],
 L:[["Barn ID","Registration ID","Las Calving Date","Lactation","305 MKG ME","305 FKG ME","305 EKG ME","Lactation Days"],["ID        ","REG1","FDAT","LACT","1TOTM","1TOTF","1TOTS","DIM  "]]};
const AU_LIST={F:"Tabelle1",B:"Bullen",L:"Report"},AU_FAJL={F:"Females",B:"Bulls",L:"305"};
async function auXls(k){const X=await xLib(),P=auPodaci(),A=[...AU_ZAG[k],...P[k]],wb=X.utils.book_new(),ws=X.utils.aoa_to_sheet(A);
 if(k==="L")for(let i=2;i<A.length;i++){const c=ws[X.utils.encode_cell({r:i,c:2})];if(c&&c.t==="n")c.z="dd.mm.yyyy"}
 X.utils.book_append_sheet(wb,ws,AU_LIST[k]);const far=((STADA.find(s=>s.id===SID)||{}).naziv||"stado").replace(/[\\/:*?"<>|]/g,"");X.writeFile(wb,AU_FAJL[k]+"_"+far+".xlsx")}
function auditKart(){const P=auPodaci();
 return`<div class="card"><h2 style="margin-top:0">Genetski audit</h2>
 <p>Za genetski audit farme šalju se tri tabele. Program ih pravi iz podataka stada, u istom obliku kao obrasci (dva reda zaglavlja: opis i kod kolone).</p>
 <div class="pbr"><div><b>${P.F.length}</b><small>ženskih grla (Females)</small></div><div><b>${P.B.length}</b><small>bikova (Bulls)</small></div><div><b>${P.L.length}</b><small>krava sa laktacijom (305)</small></div></div>
 <div class="bar" style="margin-top:10px"><button class="btn pri" data-act="auxls" data-k="F">📤 Females (krave i junice)</button><button class="btn pri" data-act="auxls" data-k="B">📤 Bulls (bikovi)</button><button class="btn pri" data-act="auxls" data-k="L">📤 305 (laktacije)</button></div>
 ${P.bezReg||P.bezOca?`<p class="zn" style="color:var(--red)">${P.bezReg?P.bezReg+" grla nema registarski broj (npr. HOSRB…). ":""}${P.bezOca?P.bezOca+" grla nema upisanog oca.":""} Dopunite ih u kartonu grla pre slanja.</p>`:""}
 <ul class="zn"><li><b>Females:</b> sva ženska grla u stadu – ušni broj, registarski broj, otac, datum rođenja, otac majke, otac majke majke, laktacija, poslednje osemenjavanje i bik, poslednje somatske ćelije (000/ml), poslednji međutelidbeni interval i servis period (ako je steona).</li>
 <li><b>Bulls:</b> svi bikovi koji se pojavljuju u tabeli Females, sa šifrom (HB broj, NAAB ili registarski broj), kratkim imenom do 8 slova, registarskim brojem, NAAB kodom i brojem osemenjivačkog centra.</li>
 <li><b>305:</b> poslednja laktacija svake krave – datum teljenja, broj laktacije, mleko, mast i protein u kg do 305 dana i broj dana laktacije. Nezavršena laktacija se produžava poslednjom kontrolom do 305 dana. Vrednosti nisu preračunate na zrelo doba (ME), to radi audit.</li></ul></div>`}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest('[data-act="auxls"]');if(t)auXls(t.dataset.k).catch(x=>alert("Tabela nije napravljena: "+(x.message||x)))});
