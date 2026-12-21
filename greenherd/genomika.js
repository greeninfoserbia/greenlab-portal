/* GreenHerd – Genomika (19.12.2026, Vladimir)
   Rezultati genomskog testiranja (ST Genetics, Excel tabela). Jedna tabela može da ima uzorke sa više farmi:
   kolona sa nazivom farme razvrstava redove po stadima; bez te kolone ide sve u izabrano stado.
   Podaci: ghGenom (jedan dokument po grlu i obračunu), ghGenomUvoz (dnevnik uvezenih tabela). Ništa se ne briše automatski. */
let GXR=[],GXSEG="eko",GXSORT={k:"",d:-1},GXRANG="NET MERIT",GXUVOZI=null,GXP=null;
const GX_SEG=[["osn","Osnovno"],["zivot","1. Životinja i test"],["eko","2. Ekonomski indeksi"],["proiz","3. Proizvodnja"],["plod","4. Plodnost"],["telj","5. Teljenje"],["zdr","6. Zdravlje"],["lin","7. Linearne osobine"],["komp","7a. Kompozitni indeksi"],["prot","8. Proteini mleka"],["mane","9. Genetske anomalije"],["hap","10. Haplotipovi"],["robot","11. Robot indeks"],["doi","12. DOI"],["ost","Ostalo (bez boje)"]];
const GX_BOJA={zivot:"#fff3a6",eko:"#cfe0f5",proiz:"#d7efc4",plod:"#fde4d6",telj:"#d9cfae",zdr:"#e1f1f8",lin:"#f2cfd5",komp:"#e8b4bd",prot:"#ecebe6",mane:"#cfdcc4",hap:"#fde2e2",robot:"#dde9fb",doi:"#dcf3e1",ost:"#f2f2f2"};
const gxU=h=>String(h||"").toUpperCase().replace(/\s+/g," ").trim();
const GX_L={
 zivot:["REG ID","ID","BDATE","DATA TYPE","BREED","DIM","LACT","RPRO","AGE IN MONTHS","GINB","GEFI","TEST TYPE","CDCB","SIRE REG","SIRE NAAB","SIRE NAME","DAM REG","DAM ID","MGS REG ID","MGS NAAB","MGS NAME","AY BBR","BS BBR","GU BBR","HO BBR","JE BBR","DEAD/SOLD","DEAD/SOLD DATE","PROOF DATE","CI RANK","CI VALUE"],
 eko:["NET MERIT","FLUID MERIT","TPI","HHP$","HHP$ PROCENA","DWP$","CHEESE MERIT","GRAZING MERIT"], /* Vladimir 19.12.2026: indeksi su samo ovi; HHP$ i DWP$ se izračunavaju */
 proiz:["MILK","FAT","PROTEIN","CFP","FAT PERCENT","PROTEIN PERCENT"],
 plod:["DAUGHTER PREGNANCY RATE","HEIFER CONCEPTION RATE","COW CONCEPTION RATE","FERTILITY INDEX"],
 telj:["DAUGHTER CALVING EASE","SIRE CALVING EASE","DAUGHTER STILLBIRTH","SIRE STILLBIRTH","FIRST SERVICE TO CONCEPTION"],
 zdr:["PRODUCTIVE LIFE","EFH REL","EFC REL","HEALTH INDEX","HEIFER LIVABILITY","LIVABILITY","EARLY FIRST CALVING","SOMATIC CELL SCORE","MASTITITS","MASTITIS","METRITIS","DISPLACED ABOMASUM","MILK FEVER","RETAINED PLACENTA","KETOSIS","RESISTANCE TO DIARRHEA","RESISTANCE TO RESPIRATORY DISEASE"],
 lin:["BDE","DFM","FLS","FTA","FTP","FUA","PTAT","RLR","RLS","RPA","RTP","RUH","RUW","STA","STR","TLG","TRW","UCL","UDP"], /* linearna ocena (Vladimir 19.12.2026) */
 komp:["UDC","FLC","HCC"],
 hap:["HCD_GV","HH1_GV","HH3_GV","GART/HH4_GV","HH5 *_GV","SDE2/HH6_GV"],
 mane:["BLAD_GV","BRACHYSPINA_GV","CITRULLINEMIA_GV","CVM_GV","JH1_GV","DOMINANT RED_GV","DUMPS_GV","FACTOR XI_GV","FMO3_GV"], /* kompozitni indeksi (Vladimir 19.12.2026) */
 robot:["RCI","MILKING SPEED","EMS","BT","MILKING TEMPERAMENT SCORE"],
 doi:["DOI","OOC","VEI","VEA"]};
/* kolone bez boje u tabeli ST Genetics (Vladimir označio grupe bojama, 19.12.2026) idu u „Ostalo“; za nosioce mana gledaju se i one */
const GX_BEZ=new Set(["MW_GV","KCN AE_GV","JUI","MGS REG ID","MGS NAAB","MGS NAME","AY BBR","BS BBR","GU BBR","HO BBR","JE BBR","DEAD/SOLD","DEAD/SOLD DATE","CI RANK","CI VALUE","JPI","EFH REL","EFC REL","AH1_GV","AH2_GV","ARACHNOMELIA BS_GV","ARACHNOMELIA SM_GV","BH2_GV","POLLED","RED FACTOR_GV","SDM_GV","SLICK_GV","SMA_GV","WEAVER_GV","STURDY","MATURE WEIGHT"]);
function gxSeg(h){const u=gxU(h).replace(/ \(\d+\)$/,""),s=gxSegS(h);if(GX_BEZ.has(u)||/^DIGITAL /.test(u)||(s==="hap"&&!/_GV$/.test(u)))return"ost";return s}
function gxSegS(h){const u=gxU(h).replace(/ \(\d+\)$/,"");if(/^(FARM|FARMA|HERD|STADO|OWNER|VLASNIK|KUPAC|KLIJENT)/.test(u))return"zivot";
 for(const k of ["zivot","eko","proiz","plod","telj","zdr","lin","komp","robot","doi"])if(GX_L[k].includes(u))return k;
 if(/^DIGITAL /.test(u))return"lin";if(/^(HCD|HH\d|GART|SDE2)[^ ]*_GV$|^HH5 \*_GV$/.test(u))return"hap";if(/^(BCN|KCN|BLG|DGAT)/.test(u))return"prot";
 if(/_GV$|^POLLED$|^RED FACTOR/.test(u))return"mane";if(/^(HH[0-9BCDMPR]|HMW|HRR|AH[12C]$|BH[12DMPW]$|HBR|HCD|HDR|JH[12P]|JNS)/.test(u))return"hap";return"ost"}
/* nosilac mane: tekst „Carrier“, HCD = CD, kodovi nosilaca BLAD/Brachyspina/Citrulinemija/CVM/DUMPS */
function gxNosK(h,v){const u=gxU(h),x=String(v??"").trim().toUpperCase();return x==="CARRIER"||(/^HCD/.test(u)&&x==="CD")||(/^BLAD/.test(u)&&x==="BL")||(/^BRACHY/.test(u)&&x==="BY")||(/^CITRUL/.test(u)&&x==="CN")||(/^CVM/.test(u)&&x==="CV")||(/^DUMPS/.test(u)&&x==="DP")}
function gxNos(r){const N=[];for(const [h,v] of Object.entries(r.v||{})){const s=gxSegS(h);if(s!=="mane"&&s!=="hap")continue;
  if(gxNosK(h,v))N.push(h.replace(/_GV$/i,"").replace(/^GART\//i,"").replace(/ \*$/,"").trim())}return N}
const gxRs=reg=>{const m=String(reg||"").toUpperCase().replace(/\s/g,"").match(/^[A-Z]{2}([A-Z]{3})0*(\d+)$/);return m?{dr:m[1],cif:m[2]}:null};
function gxNadjiGrlo(L,r){const k=gxRs(r.regId);if(k){const g=L.find(g=>[g.markica,g.idBroj,g.ib].some(x=>{const n=norm(x);return n&&n.length>=8&&n.endsWith(k.cif)}));if(g)return g}
 return r.ib?L.find(g=>norm(g.ib)===norm(r.ib))||null:null}
const gxBr=v=>{const n=typeof v==="number"?v:parseFloat(String(v).replace(",","."));return isNaN(n)?null:n};
const gxF=v=>v==null||v===""?"":typeof v==="number"?String(Math.round(v*100)/100).replace(".",","):esc(String(v));
/* najnoviji rezultat po grlu (ako je isto grlo testirano/obračunato više puta) */
/* Aktivna = samo grla koja su sada na farmi; Istorija = sve što je ikad testirano (Vladimir 21.12.2026) */
let GXAI=localStorage.getItem("ghGxAI")||"akt";
function gxNaj(){const L=gxNajnoviji();if(GXAI==="ist")return L;const M=new Map(G.map(g=>[g.id,g]));return L.filter(r=>{const g=r.grloId&&M.get(r.grloId);return g?aktivna(g):!r.grloId&&!G.length})}
function gxNajnoviji(){const M={};GXR.forEach(r=>{const k=norm(r.regId)||r.id,p=M[k];if(!p||String(r.cdcb||"")+String(r.proof||"")>String(p.cdcb||"")+String(p.proof||""))M[k]=r});return Object.values(M)}
function gxRang(L){const S=L.map(r=>({r,x:gxBr((r.v||{})[GXRANG])})).filter(o=>o.x!=null).sort((a,b)=>b.x-a.x),n=S.length,R={};
 const g1=Math.ceil(n/3),g2=Math.ceil(2*n/3),el=Math.max(1,Math.round(g1*0.2));/* voGr = grupa određena kad je stigao rezultat; elita je najboljih 20% iz 1. grupe */const gr=S.map((o,i)=>o.r.voGr||(i<g1?1:i<g2?2:3)),im=S.some(o=>o.r.voGr),e1=im?Math.max(1,Math.round(gr.filter(x=>x===1).length*.2)):el;let k=0;S.forEach((o,i)=>{R[o.r.id]={rang:i+1,gr:gr[i],elita:gr[i]===1&&k++<e1}});return R}
/* ---------- Kriterijumi za VO grupe (Vladimir 19.12.2026, strana 4 izveštaja „Greenlab Genomic“) ----------
   Pragovi p=[Nukleus, Perspektivna, Radna]; smer "+" veća vrednost je bolja, "-" manja je bolja.
   "+": Nukleus > p0, Perspektivna p1–p0, Radna p2–p1, Neperspektivna < p2. "-": obrnuto.
   Čuva se u ghSifarnici/genomKriterijumi (menja samo administrator); podrazumevano GX_KRIT0. */
let GXPOG="rez",GXKX;
const GX_KRIT0={k:[
 ["INDEKSI","NM$","+",[300,200,0],"NET MERIT"],["INDEKSI","FM$","+",[300,200,0],"FLUID MERIT"],["INDEKSI","TPI","+",[2700,2500,2100],"TPI"],
 ["ROBOT INDEKS","RCI","+",[8,6,4],"RCI"],["ROBOT INDEKS","MS","+",[8,7,4],"MILKING SPEED"],["ROBOT INDEKS","BT","-",[7,7.5,8],"BT"],["ROBOT INDEKS","EMS","-",[4,4.5,5],"EMS"],["DOI INDEKS","DOI","+",[8,6,4],"DOI"],
 ["PROIZVODNJA","MILK","+",[500,300,-500],"MILK"],["PROIZVODNJA","MM","+",[40,20,0],"FAT"],["PROIZVODNJA","PT","+",[40,20,0],"PROTEIN"],
 ["ZDRAVLJE","PL","+",[2,1,-1],"PRODUCTIVE LIFE"],["ZDRAVLJE","SCS","-",[2.7,2.8,3],"SOMATIC CELL SCORE"],["ZDRAVLJE","zMAS","+",[2,1,-1],"MASTITIS"],
 ["PLODNOST","CCR","+",[2,1,-1],"COW CONCEPTION RATE"],["PLODNOST","HCR","+",[2,1,-1],"HEIFER CONCEPTION RATE"],
 ["TIP","UDC","+",[2,1,-1],"UDC"],["TIP","FLC","+",[2,1,-1],"FLC"]].map(([g,s,d,p,kol])=>({g,s,d,p,kol})),
 pr:["1. VO grupa predstavlja najbolju grupu genomski testiranih grla. Za ovu grupu se preporučuje korišćenje bikova visoke genetske vrednosti sa izraženim selekcijskim indeksima NM$, FM$, DWP$ i indeksima koji su važni za ispunjavanje odgajivačkog cilja farme. Preporuka je upotreba seksiranog semena bikova najviše priplodne vrednosti u najmanje 2 servisa. U slučaju potrebe u 3. servisu koristiti konvencionalno seme bikova iste priplodne vrednosti.",
  "2. VO grupa predstavlja radnu grupu grla koja imaju razvojno zadovoljavajuće priplodne vrednosti. Preporuka je upotreba seksiranog semena bikova dobre priplodne vrednosti, ekonomski prihvatljivije cene, koje se dobija u paketu sa genomskim testiranjem životinje, najmanje u 1 servisu. U slučaju potrebe u 2. ili 3. servisu koristiti konvencionalno seme bikova iste priplodne vrednosti.",
  "3. VO grupa predstavlja neperspektivnu grupu sa najlošijim vrednostima genomskog testiranja, koje se u većini ne uklapaju u odgajivački cilj farme. Potomstvo od ovih grla nije preporučljivo za ostanak na farmi. Ova grla mogu da se osemenjavaju u rasi ili tovnim semenom, da se prodaju kao steone junice ili da se prodaju u ranoj fazi života kako ne bi generisala dodatni trošak svojim odgojem."]};
const GX_KNAZ=["Nukleus","Perspektivna","Radna","Neperspektivna"],GX_KGR=["1. VO grupa","1. VO grupa","2. VO grupa","3. VO grupa"],GX_KBOJA=["#b3001b","#e2616f","#8a8a8a","#1b1b1b"];
const gxKrit=()=>(GXKX&&GXKX.k&&GXKX.k.length)?GXKX:GX_KRIT0;
const gxKbr=v=>String(v).replace(".",",");
function gxKopseg(c,i){const [a,b,x]=c.p,f=gxKbr,plus=c.d==="+";return plus?[`> ${f(a)}`,`${f(b)} do ${f(a)}`,`${f(x)} do ${f(b)}`,`< ${f(x)}`][i]:[`< ${f(a)}`,`${f(a)} do ${f(b)}`,`${f(b)} do ${f(x)}`,`> ${f(x)}`][i]}
/* razred jedne vrednosti: 0 Nukleus, 1 Perspektivna, 2 Radna, 3 Neperspektivna (za izveštaj i buduće rangiranje) */
function gxKrazred(c,v){const n=gxBr(v);if(n==null)return null;const [a,b,x]=c.p;return c.d==="+"?(n>a?0:n>b?1:n>x?2:3):(n<a?0:n<b?1:n<x?2:3)}
async function gxKucitaj(){try{const s=await db.doc("ghSifarnici/genomKriterijumi").get();GXKX=s.exists?s.data():null}catch(x){GXKX=null}if(!ED&&TAB==="gen")render()}
function gxKriterijumi(){if(GXKX===undefined){GXKX=null;gxKucitaj()}const K=gxKrit();let pg="";
 const red=K.k.map((c,i)=>{const prvi=i===0||K.k[i-1].g!==c.g,ng=K.k.filter(x=>x.g===c.g).length;
  return`<tr${prvi&&i?' style="border-top:2px solid #1b1b1b"':""}>${prvi?`<td rowspan="${ng}" style="font-weight:800;vertical-align:middle;background:#f4f4f4">${esc(c.g)}</td>`:""}<td><b>${esc(c.s)}</b></td>${[0,1,2,3].map(j=>`<td style="white-space:nowrap;text-align:center">${esc(gxKopseg(c,j))}</td>`).join("")}<td><small>${esc(c.kol||"")}</small></td></tr>`}).join("");
 return`<div class="card"><h3 style="margin-top:0">Kriterijumi za preliminarno rangiranje genomski testiranih grla</h3>
 <div style="overflow-x:auto"><table class="izt" style="font-size:.82rem;width:100%"><thead><tr><th rowspan="2"></th><th rowspan="2">Osobina</th><th colspan="2" style="text-align:center;background:#b3001b;color:#fff">1. VO grupa</th><th style="text-align:center;background:#8a8a8a;color:#fff">2. VO grupa</th><th style="text-align:center;background:#1b1b1b;color:#fff">3. VO grupa</th><th rowspan="2">Kolona u Excel tabeli</th></tr>
 <tr>${GX_KNAZ.map(n=>`<th style="text-align:center">${n.toUpperCase()}</th>`).join("")}</tr></thead><tbody>${red}</tbody></table></div>
 ${ME.admin?'<div class="bar" style="margin-top:10px"><button class="btn pri" data-act="gxkizm">Izmeni kriterijume</button></div>':""}
 <p class="zn">Kriterijumi su preuzeti iz izveštaja „Greenlab Genomic“ (strana 4). Kod BT, EMS i SCS manja vrednost je bolja. Kolona desno pokazuje iz koje kolone ST Genetics tabele program uzima vrednost.${GXKX&&GXKX.izmenjeno?" Poslednja izmena: "+esc(dmy(String(GXKX.izmenjeno).slice(0,10)))+(GXKX.ko?", "+esc(GXKX.ko):"")+".":""}</p></div>
 <div class="card"><h3 style="margin-top:0">Preporuke po grupama</h3>${K.pr.map((t,i)=>`<p style="border-left:5px solid ${[GX_KBOJA[0],GX_KBOJA[2],GX_KBOJA[3]][i]};padding-left:10px">${esc(t)}</p>`).join("")}</div>`}
function gxKizm(){const K=JSON.parse(JSON.stringify(gxKrit()));ED="gxk";
 dlg("Kriterijumi za VO grupe",`<p class="zn" style="margin-top:0">Upisuju se tri granice: Nukleus / Perspektivna / Radna. Ispod poslednje granice (ili iznad, kad je manja vrednost bolja) je Neperspektivna.</p>
 <div style="overflow-x:auto"><table class="izt" style="width:100%;font-size:.82rem"><thead><tr><th>Osobina</th><th>Bolja je</th><th>Nukleus</th><th>Perspektivna</th><th>Radna</th><th>Kolona u tabeli</th></tr></thead><tbody>
 ${K.k.map((c,i)=>`<tr><td><b>${esc(c.s)}</b></td><td><select class="u" data-gkd="${i}" style="width:auto"><option value="+"${c.d==="+"?" selected":""}>veća</option><option value="-"${c.d==="-"?" selected":""}>manja</option></select></td>${[0,1,2].map(j=>`<td><input class="u" data-gk="${i}_${j}" value="${esc(gxKbr(c.p[j]))}" style="width:80px" inputmode="decimal"></td>`).join("")}<td><input class="u" data-gkk="${i}" value="${esc(c.kol||"")}" style="width:170px"></td></tr>`).join("")}</tbody></table></div>
 <h4>Preporuke</h4>${K.pr.map((t,i)=>`<label><small>${i+1}. VO grupa</small><textarea class="u" data-gkp="${i}" rows="4" style="width:100%">${esc(t)}</textarea></label>`).join("")}`,
 `<button class="btn" data-act="zat">Odustani</button>${GXKX?'<button class="btn" data-act="gxkvrati">Vrati vrednosti iz izveštaja</button>':""}<button class="btn pri" data-act="gxksnimi">Snimi</button>`)}
async function gxKsnimi(vrati){let D;if(vrati){if(!confirm("Vratiti kriterijume na vrednosti iz izveštaja (strana 4)?"))return;D={k:GX_KRIT0.k,pr:GX_KRIT0.pr}}else{const K=JSON.parse(JSON.stringify(gxKrit())),q=s=>document.querySelector(s);
  for(let i=0;i<K.k.length;i++){const c=K.k[i];c.d=(q(`[data-gkd="${i}"]`)||{}).value||c.d;c.kol=((q(`[data-gkk="${i}"]`)||{}).value||"").trim();
   const p=[0,1,2].map(j=>gxBr((q(`[data-gk="${i}_${j}"]`)||{}).value));if(p.some(v=>v==null)){alert("Kod osobine "+c.s+" nije upisan broj.");return}
   if(c.d==="+"?!(p[0]>=p[1]&&p[1]>=p[2]):!(p[0]<=p[1]&&p[1]<=p[2])){alert("Kod osobine "+c.s+" granice nisu po redu (Nukleus, Perspektivna, Radna).");return}c.p=p}
  K.pr=K.pr.map((t,i)=>((q(`[data-gkp="${i}"]`)||{}).value||"").trim());D={k:K.k,pr:K.pr}}
 D.izmenjeno=new Date().toISOString();D.ko=ME.mejl;try{await db.doc("ghSifarnici/genomKriterijumi").set(D);GXKX=D;zat();toast("💾 Kriterijumi snimljeni");render()}catch(x){alert("Nije snimljeno: "+(x.code||x.message))}}
/* ekonomski indeksi za grafikone (Vladimir 19.12.2026): prosek farme, 25% najboljih, 25% najgorih */
const GX_IND=[["NM$",/^(NET MERIT|NM\$|NM)$/],["FM$",/^(FLUID MERIT|FM\$|FM)$/],["TPI",/^(TPI|GTPI)$/],["CM$",/^(CHEESE MERIT|CM\$|CM)$/],["GM$",/^(GRAZING MERIT|GM\$|GM)$/],["HHP$",/^(HHP\$|HERD HEALTH PROFIT.*|HEALTHY HERD PROFIT.*)$/],["DWPI$",/^(DWPI\$|DWPI|DWP\$|DWP|DAIRY WELLNESS PROFIT.*)$/]];
function gxIndKol(K,re){return K.find(h=>re.test(gxU(h).replace(/ \(\d+\)$/,"")))}
function gxStat(L,h){const x=L.map(r=>gxBr((r.v||{})[h])).filter(v=>v!=null).sort((a,b)=>b-a),n=x.length;if(!n)return null;const q=Math.max(1,Math.round(n*0.25)),av=a=>a.reduce((s,v)=>s+v,0)/a.length;return{n,pr:av(x),top:av(x.slice(0,q)),dno:av(x.slice(n-q)),q}}
function gxGrafik(naz,S){const W=300,Hh=200,pl=8,pr=8,pt=34,pb=48,vr=[S.dno,S.pr,S.top],mn=Math.min(0,...vr),mx=Math.max(0,...vr),sp=(mx-mn)||1,y=v=>pt+(mx-v)/sp*(Hh-pt-pb),bw=62,gap=(W-pl-pr-3*bw)/4,
 B=[["25% najgorih",S.dno,"#8a8a8a"],["prosek farme",S.pr,"#1b1b1b"],["25% najboljih",S.top,"#b3001b"]],fm=v=>Math.round(v).toLocaleString("sr-RS");
 return`<svg viewBox="0 0 ${W} ${Hh}" class="izg" style="max-width:320px;margin:0"><text x="${W/2}" y="16" text-anchor="middle" class="izgt">${esc(naz)}</text><line x1="${pl}" x2="${W-pr}" y1="${y(0)}" y2="${y(0)}" stroke="#bbb"/>
 ${B.map(([n,v,c],i)=>{const x=pl+gap+i*(bw+gap),y0=y(0),y1=y(v);return`<rect x="${x}" y="${Math.min(y0,y1)}" width="${bw}" height="${Math.max(1,Math.abs(y1-y0))}" fill="${c}"/><text x="${x+bw/2}" y="${v>=0?y1-5:y1+13}" text-anchor="middle" class="izgv">${fm(v)}</text><text x="${x+bw/2}" y="${Hh-12}" text-anchor="middle" class="izga">${n}</text>`}).join("")}</svg>`}
function gxBrojke(L,R){const gr=k=>Object.values(R).filter(x=>x.gr===k).length,el=Object.values(R).filter(x=>x.elita).length;return`<div class="pbr" style="margin:0"><div><b>${L.length}</b><small>testiranih grla</small></div><div><b>${gr(1)}</b><small>1. VO grupa</small></div><div><b>${gr(2)}</b><small>2. VO grupa</small></div><div><b>${gr(3)}</b><small>3. VO grupa</small></div><div><b>${el}</b><small>elita</small></div></div>`}
function gxPregled(st,L,R,K){const gr=k=>Object.values(R).filter(x=>x.gr===k).length,el=Object.values(R).filter(x=>x.elita).length;
 const G2=GX_IND.map(([n,re])=>{const h=gxIndKol(K,re);return[n,h,h?gxStat(L,h):null]});
 return`<div class="card"><h3 style="margin-top:0">Prosek farme, 25% najboljih i 25% najgorih</h3><div style="display:flex;flex-wrap:wrap;gap:10px 18px">${G2.map(([n,h,S])=>S?`<div>${gxGrafik(n,S)}</div>`:`<div style="width:300px;height:150px;border:1px dashed #ccc;display:flex;align-items:center;justify-content:center;color:#888;text-align:center;padding:8px"><span><b>${n}</b><br><small>nema ove kolone u uvezenoj tabeli</small></span></div>`).join("")}</div>
 <p class="zn">Na svakom grafikonu su tri stuba: prosek 25% najgorih grla, prosek cele farme i prosek 25% najboljih grla, po tom indeksu.</p></div>`}
/* ---------- gornji (nepokretni) deo i grafikon osobina po kriterijumima (Vladimir 19.12.2026) ---------- */
let GXKG="";
const GX_KB=["#1f5fbf","#2e9e48","#f2c200","#d7263d"]; /* Nukleus plava, Perspektivna zelena, Radna žuta, Neperspektivna crvena */
const GX_ALIAS={MASTITIS:["MASTITITS"]};
function gxKkol(K,c){const u=gxU(c.kol);if(!u)return null;const sv=[u,...(GX_ALIAS[u]||[])];return K.find(h=>sv.includes(gxU(h).replace(/ \(\d+\)$/,"")))||null}
const gxFm=v=>{const a=Math.abs(v);return a>=100?Math.round(v).toLocaleString("sr-RS"):a>=10?v.toFixed(1).replace(".",","):v.toFixed(2).replace(".",",")};
/* gornji red (nepokretan, jedan red, Vladimir 19.12.2026): Rezultati / Kriterijumi, grupe kolona, uvoz/izvoz */
/* jedan izbor grupe (Vladimir: bez dupliranja) – menja kolone tabele i grafikon; grupe bez kriterijuma nemaju grafikon */
const GX_KRAT={osn:"Osnovno",zivot:"Životinja",eko:"Ekonomski",proiz:"Proizvodnja",plod:"Plodnost",telj:"Teljenje",zdr:"Zdravlje",lin:"Linearne",komp:"Kompozitni indeksi",prot:"Proteini",mane:"Anomalije",hap:"Haplotipovi",robot:"Robot",doi:"DOI",ost:"Ostalo"};
const GX_RED=["eko","proiz","plod","telj","zdr","lin","komp","mane","hap","robot","doi"];
const GX_SEG2KG={osn:"INDEKSI",eko:"INDEKSI",proiz:"PROIZVODNJA",zdr:"ZDRAVLJE",plod:"PLODNOST",lin:"TIP",robot:"ROBOT INDEKS",doi:"DOI INDEKS"};
const gxKime=g=>g.split(" ").map((w,i)=>/^(DOI|TPI|RCI)$/.test(w)?w:i?w.toLowerCase():w.charAt(0)+w.slice(1).toLowerCase()).join(" ");
function gxVrh(st,L,R,K,mozeUvoz){const ch=(act,dk,dv,on,txt,boja,tip)=>`<button data-act="${act}" data-${dk}="${dv}" class="gxch${on?" on":""}"${tip?` title="${esc(tip)}"`:""}>${boja?`<i style="background:${boja}"></i>`:""}${txt}</button>`;
  const seg=GXPOG==="rez"&&L.length?GX_RED.filter(k=>K.some(x=>gxSeg(x)===k)).map(k=>ch("gxseg","s",k,GXSEG===k,GX_KRAT[k],GX_BOJA[k],(GX_SEG.find(x=>x[0]===k)||[])[1])).join(""):"";
 return`<style>.gxv{position:sticky;top:0;z-index:6;padding:5px 10px;margin-bottom:8px;box-shadow:0 2px 5px rgba(0,0,0,.10)}.gxv .rd{display:flex;flex-wrap:nowrap;align-items:center;gap:4px;overflow-x:auto;scrollbar-width:thin}
.gxch{font:inherit;font-size:.74rem;line-height:1;padding:5px 9px;border:1px solid #ddd;border-radius:12px;background:#fff;color:#333;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:5px;flex:none}.gxch:hover{border-color:#999}.gxch.on{background:#1b1b1b;color:#fff;border-color:#1b1b1b}.gxch i{width:8px;height:8px;border-radius:50%;display:inline-block;border:1px solid rgba(0,0,0,.15)}
.gxch.pri{border-color:#b3001b;color:#b3001b}.gxv .sep{width:1px;height:18px;background:#ddd;margin:0 4px;flex:none}.gxtab th{white-space:normal!important;font-size:.66rem;line-height:1.15;vertical-align:bottom;max-width:96px;min-width:34px;padding:4px 5px!important;overflow-wrap:normal;word-break:keep-all;hyphens:none}.gxtab td{padding:3px 6px!important}.gxts{overflow-x:auto;overflow-y:hidden;height:14px;margin-bottom:2px}.gxts div{height:1px}</style>
 <div class="card gxv"><div class="rd">${ch("gxpog","p","rez",GXPOG==="rez","Rezultati")}${ch("gxpog","p","krit",GXPOG==="krit","Kriterijumi VO")}${ch("gxpog","p","srb",GXPOG==="srb","Srbija")}${GXPOG!=="srb"?'<span class="sep"></span>'+ch("gxai","v","akt",GXAI==="akt","Aktivna","","Samo grla koja su sada na farmi")+ch("gxai","v","ist",GXAI==="ist","Istorija","","Sva testirana grla, i ona koja više nisu na farmi"):""}${seg?'<span class="sep"></span>'+seg:""}<span style="flex:1;min-width:8px"></span>
 ${mozeUvoz?'<button class="gxch pri" data-act="gxuvoz" title="Unos novih rezultata testiranja Greenlab (Excel tabela iz laboratorije)">📥 Uvoz Greenlab</button><button class="gxch pri" data-act="gxsrbuvoz" title="Unos nove tabele svih testiranih grla u Srbiji (april, avgust, decembar)">📥 Uvoz Srbija</button>':""}${L.length?'<button class="gxch" data-act="gxxls" title="Izvoz u Excel">Izvoz</button>':""}<button class="gxch" data-act="gxlog" title="Spisak uvezenih tabela">Uvezene tabele</button></div></div>`}
/* visina stubića: položaj vrednosti u odnosu na granice kriterijuma (Radna 25, Perspektivna 50, Nukleus 75 od 100) */
function gxKvis(c,v){const [a,b,x]=c.p,s=c.d==="+"?1:-1,t=[x-(b-x||1),x,b,a,a+(a-b||1)].map(q=>q*s),y=[4,25,50,75,100],w=v*s;if(w<=t[0])return 4;if(w>=t[4])return 100;
 for(let i=0;i<4;i++)if(w<=t[i+1]){const d=t[i+1]-t[i]||1;return y[i]+(w-t[i])/d*(y[i+1]-y[i])}return 100}
/* skraćenice osobina za grafikon */
const GX_SKR={"HHP$ PROCENA":"HHP$ procena","NET MERIT":"NM$","FLUID MERIT":"FM$","CHEESE MERIT":"CM$","GRAZING MERIT":"GM$","FAT PERCENT":"MM %","PROTEIN PERCENT":"PT %","DAUGHTER PREGNANCY RATE":"DPR","HEIFER CONCEPTION RATE":"HCR","COW CONCEPTION RATE":"CCR","FERTILITY INDEX":"FI",
 "DAUGHTER CALVING EASE":"DCE","SIRE CALVING EASE":"SCE","DAUGHTER STILLBIRTH":"DSB","SIRE STILLBIRTH":"SSB","FIRST SERVICE TO CONCEPTION":"FSTC","PRODUCTIVE LIFE":"PL","HEALTH INDEX":"HI","HEIFER LIVABILITY":"H LIV","LIVABILITY":"LIV","EARLY FIRST CALVING":"EFC",
 "SOMATIC CELL SCORE":"SCS","MASTITITS":"MAS","MASTITIS":"MAS","METRITIS":"MET","DISPLACED ABOMASUM":"DA","MILK FEVER":"MF","RETAINED PLACENTA":"RP","KETOSIS":"KET","RESISTANCE TO DIARRHEA":"DIAR","RESISTANCE TO RESPIRATORY DISEASE":"RESP",
 "MILKING SPEED":"MS","MILKING TEMPERAMENT SCORE":"MTS"};
/* osobine gde je manja vrednost bolja (za 25% najboljih) */
const GX_MANJE=new Set(["DAUGHTER CALVING EASE","SIRE CALVING EASE","DAUGHTER STILLBIRTH","SIRE STILLBIRTH","SOMATIC CELL SCORE","RFI","BT","EMS"]);
function gxOsobine(L,K,R,seg){
 /* sve brojčane osobine izabrane grupe; sa kriterijumom VO tri stubića (Sve, 25% najboljih, 1. VO), ostale dva (bez 1. VO) – Vladimir 19.12.2026 */
 const SRA=gxSrbAkt(),KR=gxKrit(),VG=GXVO||"1",V1=L.filter(r=>gxVoU(R[r.id],VG)),av=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null;
 const C=[];seg.forEach(h=>{const u=gxU(h).replace(/ \(\d+\)$/,""),c=KR.k.find(c=>gxKkol([h],c)),x0=L.map(r=>gxBr((r.v||{})[h])).filter(v=>v!=null);if(x0.length<L.length/2||!x0.length)return;
  const man=c?c.d==="-":GX_MANJE.has(u),x=x0.slice().sort((a,b)=>man?a-b:b-a),n=x.length,q=Math.max(1,Math.round(n*0.25));
  const B=[av(x),av(x.slice(0,q))];if(c){const v1=V1.map(r=>gxBr((r.v||{})[h])).filter(v=>v!=null);B.push(av(v1))}
  C.push({s:c?c.s:(GX_SKR[u]||h),pun:h,p:c?c.p:[],n,q,B,srb:gxSrbVr(SRA,h)})});
 if(!C.length)return`<div class="card gxgr"><div style="height:26px"></div><div style="height:288px;display:flex;align-items:center;justify-content:center;color:#999;font-size:.9rem">U ovoj grupi nema brojčanih osobina za grafikon – kolone su u tabeli ispod.</div></div>`;
 const BOJ=[["#8fd3f4","#3a8fd9"],["#ff8a65","#e53935"],["#9ccc65","#2e7d32"]],NAZ=["sve (prosek farme)","25% najboljih",GX_VON[VG]],KR3=["Sve","25% najb.",GX_VOK[VG]];
 const bw=C.length>7?30:46,ig=4,gap=C.length>7?22:34,gw=o=>o.B.length*bw+(o.B.length-1)*ig,X=[];let xx=gap;C.forEach(o=>{X.push(xx);xx+=gw(o)+gap});const W=Math.max(360,xx),H=270,pt=26,pb=52;
 const mOf=o=>Math.max(...o.p.map(Math.abs),...o.B.filter(v=>v!=null).map(Math.abs),o.srb!=null?Math.abs(o.srb):0)||1,Q=C.flatMap(o=>[...o.B,o.srb].filter(v=>v!=null).map(v=>v/mOf(o))),fp=Math.max(0,...Q),fn=Math.max(0,...Q.map(q=>-q)),A=H-pt-pb-16,gore=A*0.78,dole=A*0.22,u=Math.min(fp?gore/fp:1e9,fn?dole/fn:1e9),y0=pt+gore;
 const svg=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block;max-width:none"><defs>${BOJ.map((c,j)=>`<linearGradient id="gxg${j}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>`).join("")}</defs><line x1="0" x2="${W}" y1="${y0}" y2="${y0}" stroke="#777"/>
 ${C.map((o,i)=>{const x0=X[i],m=mOf(o),fs=bw<40?9:10;
  return o.B.map((v,j)=>{if(v==null)return"";const x=x0+j*(bw+ig),qv=v/m,hh=Math.max(2,Math.abs(qv)*u),yt=qv>=0?y0-hh:y0;
   return`<text x="${x+bw/2}" y="${H-40}" text-anchor="middle" font-size="${fs-1}" fill="#444">${bw<40?["Sve","25%",GX_VOK[VG].replace(". ",".")][j]:KR3[j]}</text><rect x="${x}" y="${yt}" width="${bw}" height="${hh}" fill="url(#gxg${j})" rx="4"><title>${esc(o.pun)} – ${NAZ[j]}: ${gxFm(v)}</title></rect>`}).join("")+(o.srb!=null?(()=>{const ys=y0-(o.srb/m)*u;return`<line x1="${x0-6}" x2="${x0+gw(o)+6}" y1="${ys}" y2="${ys}" stroke="#1b1b1b" stroke-width="2" stroke-dasharray="5 3"><title>Prosek Srbije – ${esc(o.pun)}: ${gxFm(o.srb)}</title></line><text x="${x0+gw(o)/2}" y="${H-7}" text-anchor="middle" font-size="${bw<40?10:11.5}" fill="#1b1b1b">Srbija <tspan font-weight="700">${gxFm(o.srb)}</tspan></text>`})():"")+o.B.map((v,j)=>{if(v==null)return"";const x=x0+j*(bw+ig),qv=v/m,hh=Math.max(2,Math.abs(qv)*u);return`<text x="${x+bw/2}" y="${qv>=0?y0-hh-5:y0+hh+13}" text-anchor="middle" font-size="${fs+2}" font-weight="700" fill="#111" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${gxFm(v)}</text>`}).join("")+`<text x="${x0+gw(o)/2}" y="${H-23}" text-anchor="middle" font-size="${bw<40?11:13}" font-weight="700"><title>${esc(o.pun)}</title>${esc(o.s)}</text>`}).join("")}</svg>`;
 const o0=C[0],kv=(j,t)=>`<span style="white-space:nowrap"><b style="color:${BOJ[j][1]}">■</b> ${NAZ[j]}: <b>${t}</b></span>`,ima1=C.some(o=>o.B.length===3);
 return`<div class="card gxgr"><div style="display:flex;flex-wrap:wrap;gap:6px 22px;font-size:.88rem;margin-bottom:4px;min-height:22px">${kv(0,o0.n+" testiranih grla")}${kv(1,o0.q+" grla")}${ima1?kv(2,V1.length+" grla"):""}${SRA?`<span style="white-space:nowrap"><b style="letter-spacing:-1px">- - -</b> prosek Srbije (${esc(gxSrbNaz(SRA))}, ${SRA.n} grla)</span>`:""}</div><div style="overflow-x:auto;overflow-y:hidden;height:288px">${svg}</div></div>`}
/* grafikon genetskih anomalija (Vladimir 19.12.2026): stubić na nuli; ako ima nosilaca – crveni stubić i broj nosilaca */
function gxMane(L,seg){const C=seg.map(h=>{const N=L.filter(r=>gxNosK(h,(r.v||{})[h]));return{h,s:h.replace(/_GV$/i,"").replace(/ \*$/,"").trim(),n:N.length,ko:N.map(r=>r.ib||r.regId)}});
 const bw=46,gap=30,W=Math.max(360,C.length*(bw+gap)+gap),H=270,pt=26,pb=52,A=H-pt-pb-16,y0=pt+A*0.78,mx=Math.max(1,...C.map(o=>o.n));
 const svg=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block;max-width:none"><defs><linearGradient id="gxgm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a65"/><stop offset="1" stop-color="#e53935"/></linearGradient></defs><line x1="0" x2="${W}" y1="${y0}" y2="${y0}" stroke="#777"/>
 ${C.map((o,i)=>{const x=gap+i*(bw+gap),hh=o.n?Math.max(8,o.n/mx*A*0.7):3,yt=y0-hh;
  return(o.n?`<rect x="${x}" y="${yt}" width="${bw}" height="${hh}" fill="url(#gxgm)" rx="4"><title>${esc(o.h)}: ${o.n} ${o.n===1?"nosilac":"nosioca"} – ${esc(o.ko.join(", "))}</title></rect><text x="${x+bw/2}" y="${yt-5}" text-anchor="middle" font-size="11" font-weight="700" fill="#c62828">${o.n}</text><text x="${x+bw/2}" y="${H-32}" text-anchor="middle" font-size="10" font-weight="700" fill="#c62828">${o.n===1?"nosilac":"nosioca"}</text>`
   :`<rect x="${x}" y="${y0-3}" width="${bw}" height="3" fill="#bbb" rx="1"><title>${esc(o.h)}: nema nosilaca</title></rect><text x="${x+bw/2}" y="${y0-8}" text-anchor="middle" font-size="10" fill="#888">0</text>`)
  +`<text x="${x+bw/2}" y="${H-8}" text-anchor="middle" font-size="${o.s.length>9?9:11}" font-weight="700"><title>${esc(o.h)}</title>${esc(o.s)}</text>`}).join("")}</svg>`;
 const uk=L.filter(r=>seg.some(h=>gxNosK(h,(r.v||{})[h]))).length;
 return`<div class="card gxgr"><div style="display:flex;flex-wrap:wrap;gap:6px 22px;font-size:.88rem;margin-bottom:4px;min-height:22px"><span><b>${L.length}</b> testiranih grla${GXVO?" – "+GX_VON[GXVO]:""}</span><span><b style="color:#e53935">■</b> ${GXSEG==="hap"?"nosilaca haplotipa":"nosilaca anomalije"}: <b>${uk}</b> ${uk===1?"grlo":"grla"}</span></div><div style="overflow-x:auto;overflow-y:hidden;height:288px">${svg}</div></div>`}
/* ---------- Izbor VO grupe i štampa listinga (Vladimir 20.12.2026) ---------- */
let GXVO="";
const GX_VON={"1":"1. VO grupa","2":"2. VO grupa","3":"3. VO grupa",e:"Elita"},GX_VOK={"1":"1. VO","2":"2. VO","3":"3. VO",e:"Elita"};
const gxVoU=(q,g)=>!!q&&(g==="e"?!!q.elita:String(q.gr)===g);
function gxVoRed(L,R){const ch=(v,n,k)=>`<button data-act="gxvo" data-v="${v}" class="gxch${GXVO===v?" on":""}">${n} <b>${k}</b></button>`;
 return`<div style="display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin-bottom:6px">${ch("","Sva grla",L.length)}${["1","2","3","e"].map(g=>ch(g,GX_VON[g],L.filter(r=>gxVoU(R[r.id],g)).length)).join("")}<span style="flex:1"></span><button class="gxch pri" data-act="gxvostampa" title="Štampa ili PDF spiska izabrane grupe">🖨 Štampaj listing – ${GXVO?GX_VON[GXVO]:"sve VO grupe"}</button></div>`}
/* listing: crno-crveno-belo, logo i adresa; „Sva grla“ štampa 1, 2. i 3. VO grupu, svaku od nove strane */
function gxVoHtml(){const st=STADA.find(s=>s.id===SID)||{},L=gxNaj(),R=gxRang(L),K=[];const vid=new Set();L.forEach(r=>Object.keys(r.v||{}).forEach(h=>{if(!vid.has(h)){vid.add(h);K.push(h)}}));
 const KR=gxKrit(),C=KR.k.map(c=>({c,h:gxKkol(K,c)})).filter(o=>o.h&&L.some(r=>gxBr((r.v||{})[o.h])!=null)),SRA=gxSrbAkt();
 const pros=(A,h)=>{const x=A.map(r=>gxBr((r.v||{})[h])).filter(v=>v!=null);return x.length?gxFm(x.reduce((s,v)=>s+v,0)/x.length):""};
 const dat=new Date().toLocaleDateString("sr-Latn-RS"),rk=GX_SKR[gxU(GXRANG)]||GXRANG;
 const str=(GXVO?[GXVO]:["1","2","3"]).map(g=>{const S=L.filter(r=>gxVoU(R[r.id],g)).sort((a,b)=>R[a.id].rang-R[b.id].rang),pr=KR.pr[g==="e"?0:+g-1]||"";
  const red=(n,f,k)=>`<tr class="${k||"pros"}"><td colspan="6">${n}</td>${C.map(o=>`<td class="b">${f(o.h)}</td>`).join("")}<td></td></tr>`;
  return`<section><header><img src="${new URL("../img/greenlab-logo.jpg",location.href).href}"><div><b>Greenlab d.o.o.</b><br>Preradovićeva br. 4, Beograd</div><div class="d"><b>${esc(st.naziv||"")}</b><br>${esc(dat)}</div></header>
  <h1>${GX_VON[g]} <span>${S.length} od ${L.length} testiranih grla</span></h1>
  <table><thead><tr><th>Rang</th><th>Broj grla</th><th>REG ID</th><th>Rođena</th><th>Otac</th><th>NAAB</th>${C.map(o=>`<th class="b">${esc(o.c.s)}</th>`).join("")}<th>Nosilac</th></tr></thead><tbody>
  ${S.map(r=>{const q=R[r.id];return`<tr><td>${q.rang}${q.elita&&g!=="e"?"*":""}</td><td><b>${esc(r.ib||"")}</b></td><td>${esc(r.regId||"")}</td><td>${esc(r.datumRodj?dmy(r.datumRodj):"")}</td><td><b>${esc(r.otac||"")}</b></td><td>${esc(r.otacNaab||"")}</td>${C.map(o=>`<td class="b">${gxF(gxBr((r.v||{})[o.h]))}</td>`).join("")}<td class="n">${esc(gxNos(r).join(", "))}</td></tr>`}).join("")}
  ${red("Prosek – "+GX_VON[g],h=>pros(S,h))}${red("Prosek farme",h=>pros(L,h))}${SRA?red("Prosek Srbije ("+esc(gxSrbNaz(SRA))+")",h=>{const v=gxSrbVr(SRA,h);return v==null?"":gxFm(v)}):""}</tbody></table>
  <p>Grla su poređana po ${esc(rk)}.${g==="1"?" Zvezdicom (*) su označena grla iz elite.":""}</p>${pr?`<p class="pr">${esc(pr)}</p>`:""}</section>`}).join("");
 return`<!doctype html><html lang="sr"><head><meta charset="utf-8"><title>${esc((GXVO?GX_VON[GXVO]:"VO grupe")+" - "+(st.naziv||""))}</title><style>@page{size:A4 landscape;margin:9mm 8mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;font:7.6pt/1.25 "Segoe UI",Arial,sans-serif;color:#111}
section+section{break-before:page}header{display:flex;align-items:center;gap:10px;border-bottom:2px solid #b3001b;padding-bottom:5px;font-size:9pt}header img{height:40px}header .d{margin-left:auto;text-align:right}h1{font-size:14pt;margin:8px 0 6px}h1 span{font-size:9.5pt;font-weight:400;color:#444;margin-left:8px}
table{border-collapse:collapse;width:100%}th{background:#1b1b1b;color:#fff;text-align:left;padding:3px;font-size:7pt}td{padding:2px 3px;border-bottom:1px solid #ddd;white-space:nowrap}.b{text-align:right}tr{break-inside:avoid}.n{color:#b3001b;font-weight:700;padding-left:6px}.pros td{font-weight:700;background:#f2f2f2;border-bottom:1px solid #bbb}p{margin:6px 0 0}.pr{border-left:4px solid #b3001b;padding-left:8px;font-size:8.5pt;break-inside:avoid}</style></head><body>${str}</body></html>`}
function gxVoStampa(){const s=document.getElementById("gxvofr");if(s)s.remove();const f=document.createElement("iframe");f.id="gxvofr";f.style.cssText="position:fixed;left:-9999px;top:0;width:1100px;height:700px;border:0";f.onload=()=>{f.contentWindow.focus();f.contentWindow.print()};f.srcdoc=gxVoHtml();document.body.appendChild(f)}
/* ekonomski indeksi po važnosti (Vladimir): NM$, FM$, TPI, HHP$, DWP$, pa ostalo */
const GX_EKO_RED=[/^(NET MERIT|NM\$)$/,/^(FLUID MERIT|FM\$)$/,/^(TPI|GTPI)$/,/^(HHP\$|HHP\$ PROCENA|HERD HEALTH PROFIT.*|HEALTHY HERD PROFIT.*)$/,/^(DWP\$|DWPI\$|DAIRY WELLNESS PROFIT.*)$/];
function genomika(){const st=STADA.find(s=>s.id===SID)||{},L=gxNaj(),mozeUvoz=ME.admin||ME.tim;
 if(GXSEG==="osn"||GXSEG==="zivot")GXSEG="eko";
 const kolone=[];const vid=new Set();L.forEach(r=>Object.keys(r.v||{}).forEach(h=>{if(!vid.has(h)){vid.add(h);kolone.push(h)}}));
 const rangKol=kolone.filter(h=>["eko","proiz","zdr","plod","robot","doi"].includes(gxSeg(h))&&L.some(r=>gxBr(r.v[h])!=null));if(rangKol.length&&!rangKol.includes(GXRANG))GXRANG=rangKol.includes("NET MERIT")?"NET MERIT":rangKol[0];
 if(GXSEG==="prot"||GXSEG==="ost")GXSEG="eko";/* Ostalo izbačeno (Vladimir) – kolone su u Izvozu u Excel */const R=gxRang(L),seg=GXSEG==="osn"?[]:kolone.filter(h=>gxSeg(h)===GXSEG||(GXSEG==="ost"&&gxSeg(h)==="prot"));/* proteini mleka su pod Ostalo (Vladimir) */{const Lr=GX_L[GXSEG]||[],ix=h=>{const i=Lr.indexOf(gxU(h).replace(/ \(\d+\)$/,""));return i<0?999:i},o=new Map(seg.map((h,i)=>[h,i]));seg.sort((a,b)=>ix(a)-ix(b)||o.get(a)-o.get(b))}if(GXSEG==="eko"){const pr=h=>{const u=gxU(h);const i=GX_EKO_RED.findIndex(re=>re.test(u));return i<0?99:i};seg.sort((a,b)=>pr(a)-pr(b))}
 let h=gxVrh(st,L,R,kolone,mozeUvoz);
 if(GXPOG==="krit")return h+gxKriterijumi();
 if(GXPOG==="srb")return h+gxSrbKartica(mozeUvoz);
 if(!L.length)return h+`<div class="card"><p style="margin:0">Za ovo stado još nema genomskih rezultata.</p></div>`;
 const nos=L.filter(r=>gxNos(r).length).length;
 const LV=GXVO?L.filter(r=>gxVoU(R[r.id],GXVO)):L;h+=GXSEG==="mane"||GXSEG==="hap"?gxMane(LV,seg):gxOsobine(L,kolone,R,seg);
 const kol=[["ib","Broj grla"],["reg","REG ID"],["dr","Rođena"],["otac","Otac"],["grlo","U stadu"],["rang","Rang"],["gr","VO gr."],["nos","Nosilac"]].concat(seg.map(x=>["v:"+x,x]));
 const val=(r,k)=>{const q=R[r.id]||{};if(k==="ib")return r.ib;if(k==="reg")return r.regId;if(k==="dr")return r.datumRodj;if(k==="otac")return r.otac;if(k==="grlo")return r.grloId?"da":"";if(k==="rang")return q.rang??null;if(k==="gr")return q.gr??null;if(k==="nos")return gxNos(r).join(", ");return(r.v||{})[k.slice(2)]};
 let S=LV.slice();const sk=GXSORT.k||"rang",sd=GXSORT.k?GXSORT.d:1;S.sort((a,b)=>{const x=val(a,sk),y=val(b,sk),nx=gxBr(x),ny=gxBr(y);if(nx!=null&&ny!=null)return(nx-ny)*sd;if(x==null||x==="")return 1;if(y==null||y==="")return-1;return String(x).localeCompare(String(y),"sr",{numeric:true})*sd});
 setTimeout(gxSkrol,0);h+=`<div class="card">${gxVoRed(L,R)}<div class="gxts" id="gxts"><div></div></div><div style="overflow-x:auto" id="gxtb"><table class="izt gxtab" style="font-size:.76rem;width:auto"><thead><tr>${kol.map(([k,n])=>`<th data-act="gxsort" data-k="${esc(k)}" style="cursor:pointer;${k.startsWith("v:")?"background:"+(GX_BOJA[GXSEG]||"#fff"):""}">${esc(k.startsWith("v:")?n.replace(/_GV$/i,"").replace(/ \*$/,""):n)}${strel(GXSORT.k?GXSORT:{k:"rang",d:1},k)}</th>`).join("")}</tr></thead><tbody>
 ${S.map(r=>{const q=R[r.id]||{},ns=gxNos(r);return`<tr${q.elita?' style="background:#fff7d6"':""}>${kol.map(([k])=>{const v=val(r,k);if(k==="otac")return`<td style="white-space:nowrap"><span class="bikn">${esc(r.otac||"")}</span>${r.otacNaab?` <small>${esc(r.otacNaab)}</small>`:""}</td>`;if(k==="dr")return`<td style="white-space:nowrap">${esc(r.datumRodj?dmy(r.datumRodj):"")}</td>`;if(k==="grlo")return`<td>${r.grloId?"✓":'<span style="color:#b3001b" title="Grlo nije nađeno u stadu">nema</span>'}</td>`;if(k==="gr")return`<td><b>${q.gr||""}</b>${q.elita?' <span style="color:#b3001b;font-weight:800">elita</span>':""}</td>`;if(k==="nos")return`<td style="color:#b3001b;font-weight:700;white-space:nowrap">${esc(ns.join(", "))}</td>`;return`<td style="white-space:nowrap">${gxF(v)}</td>`}).join("")}</tr>`}).join("")}</tbody></table></div>
 <p class="zn">Strelice ▲▼ u zaglavlju ređaju tabelu uzlazno ili silazno po toj osobini. Žuto su grla iz elite. „nema“ znači da grlo iz tabele nije pronađeno u spisku grla ovog stada (proverite broj ili ušnu markicu).</p></div>`;return h}

/* horizontalni skrol bar i na vrhu tabele */
function gxSkrol(){const a=document.getElementById("gxts"),b=document.getElementById("gxtb");if(!a||!b)return;a.firstChild.style.width=b.scrollWidth+"px";a.style.display=b.scrollWidth>b.clientWidth+2?"":"none";let z=0;a.onscroll=()=>{if(z){z=0;return}z=1;b.scrollLeft=a.scrollLeft};b.onscroll=()=>{if(z){z=0;return}z=1;a.scrollLeft=b.scrollLeft}}
/* ---------- Prosek Srbije (Vladimir 19.12.2026) ----------
   Tabela svih genomski testiranih grla u Srbiji izlazi 3 puta godišnje (april, avgust, decembar).
   Čuvaju se samo proseci kolona (ghGenomSrbija/{GGGG-MM}); najnovije izdanje je aktuelni prosek Srbije. */
let GXSRB;const GX_MES=["","januar","februar","mart","april","maj","jun","jul","avgust","septembar","oktobar","novembar","decembar"];
const gxSrbNaz=d=>d?(GX_MES[+String(d.mesec).slice(5,7)]||"")+" "+String(d.mesec).slice(0,4):"";
async function gxSrbUcitaj(){try{const s=await db.collection("ghGenomSrbija").get();GXSRB=s.docs.map(x=>({id:x.id,...x.data()}))}catch(x){GXSRB=[]}if(!ED&&TAB==="gen")render()}
function gxSrbAkt(){if(GXSRB===undefined){GXSRB=null;gxSrbUcitaj()}return(GXSRB||[]).slice().sort((a,b)=>String(b.mesec).localeCompare(String(a.mesec))||String(b.datumUnosa).localeCompare(String(a.datumUnosa)))[0]||null}
/* period važenja tabele: od meseca izlaska do sledećeg (april → avgust → decembar → april) */
function gxSrbPer(d){const g=+String(d.mesec).slice(0,4),m=+String(d.mesec).slice(5,7),n=m===4?[g,8]:m===8?[g,12]:[g+1,4],f=(m,g)=>String(m).padStart(2,"0")+"."+g;return f(m,g)+" – "+f(n[1],n[0])}
const gxKv=d=>{const x=xDat(d);return/^\d{4}-\d\d/.test(x)?x.slice(0,4)+" Q"+Math.ceil(+x.slice(5,7)/3):""};
/* tabela iz CDCB (npr. 2025_08_CDCB_Females SRB): nazivi kolona se prevode u nazive iz tabele ST Genetics */
const GX_CDCB={TPI_G:"TPI",MILK_GENPTA:"MILK",FAT_GENPTA:"FAT",PRO_GENPTA:"PROTEIN",FATPCT_GENPTA:"FAT PERCENT",PROPCT_GENPTA:"PROTEIN PERCENT",RFI_GENPTA:"RFI",FEEDEFFICIENCY:"FEED EFFICIENCY",NM_GEN:"NET MERIT",CM_GEN:"CHEESE MERIT",FM_GEN:"FLUID MERIT",PL_GENPTA:"PRODUCTIVE LIFE",LIV_GENPTA:"LIVABILITY",HLV_GENPTA:"HEIFER LIVABILITY",SCS_GENPTA:"SOMATIC CELL SCORE",DPR_GENPTA:"DAUGHTER PREGNANCY RATE",HCR_GENPTA:"HEIFER CONCEPTION RATE",CCR_GENPTA:"COW CONCEPTION RATE",EFC_GENPTA:"EARLY FIRST CALVING",FERTINDEX:"FERTILITY INDEX",MFV_GENPTA:"MILK FEVER",DAB_GENPTA:"DISPLACED ABOMASUM",KET_GENPTA:"KETOSIS",MAS_GENPTA:"MASTITITS",MET_GENPTA:"METRITIS",RPL_GENPTA:"RETAINED PLACENTA",HEALTHINDEX:"HEALTH INDEX",SCE_GENPTA:"SIRE CALVING EASE",DCE_GENPTA:"DAUGHTER CALVING EASE",SSB_GENPTA:"SIRE STILLBIRTH",DSB_GENPTA:"DAUGHTER STILLBIRTH",PTAT_GENPTA:"PTAT",STA_GENPTA:"STA",STR_GENPTA:"STR",BDE_GENPTA:"BDE",DFM_GENPTA:"DFM",RPA_GENPTA:"RPA",TRW_GENPTA:"TRW",RLS_GENPTA:"RLS",RLR_GENPTA:"RLR",FTA_GENPTA:"FTA",FLS_GENPTA:"FLS",FUA_GENPTA:"FUA",RUH_GENPTA:"RUH",RUW_GENPTA:"RUW",UCL_GENPTA:"UCL",UDP_GENPTA:"UDP",FTP_GENPTA:"FTP",RTP_GENPTA:"RTP",TLG_GENPTA:"TLG",FLC_G:"FLC",MSPD_GENPTA:"MILKING SPEED",UDC_G:"UDC",GEN_INB:"gINB",GEN_FUT_INB:"gEFI"};
function gxSrbVr(akt,h){if(!akt||!akt.proseci)return null;const p=akt.proseci;if(h===GX_HHPK)return gxHhpV(p);if(p[h]!=null)return p[h];const u=gxU(h);const k=Object.keys(p).find(k=>gxU(k)===u);return k?p[k]:null}
/* grafikon: stubić = broj testiranih grla po godini uzorkovanja, crvena linija = prosek osobine, isprekidana = linearni trend (težina = broj grla) */
let GXSRT="NET MERIT";
let GXSRG="";const GX_MK=["","jan","feb","mar","apr","maj","jun","jul","avg","sep","okt","nov","dec"];
function gxSrbTrend(akt,KL){const U=akt.uzorci||{},MS=akt.meseci||{},Y=Object.keys(U).filter(k=>/^\d{4}$/.test(k)).sort();if(Y.length<2)return"";
 const god=GXSRG&&Y.includes(GXSRG)&&Object.keys(MS).length?GXSRG:"";
 const G=god?Array.from({length:12},(_,i)=>({l:GX_MK[i+1],k:god+"-"+String(i+1).padStart(2,"0")})):(()=>{const a=[];for(let y=+Y[0];y<=+Y[Y.length-1];y++)a.push({l:String(y),k:String(y)});return a})(),D=god?MS:U;
 G.forEach((g,i)=>{g.i=i;g.n=(D[g.k]||{}).n||0;g.v=D[g.k]?gxSrbVr({proseci:D[g.k].p},GXSRT):null});
 const W=760,Hh=310,L=46,R=20,T=34,B=40,bw=(W-L-R)/G.length,x=i=>L+bw*i+bw/2,nM=Math.max(1,...G.map(g=>g.n)),yb=c=>Hh-B-(Hh-B-T)*0.38*c/nM;
 const P=G.filter(g=>g.v!=null),V=P.map(g=>g.v),lo=Math.min(...V),hi=Math.max(...V),sp=hi-lo||1,yl=a=>T+12+(Hh-B-T)*0.5*(1-(a-lo)/sp);
 let sw=0,sx=0,sy=0,sxx=0,sxy=0;P.forEach(g=>{const w=g.n,a=g.v,t=g.i;sw+=w;sx+=w*t;sy+=w*a;sxx+=w*t*t;sxy+=w*t*a});const k=P.length>1?(sw*sxy-sx*sy)/(sw*sxx-sx*sx||1):0,c0=sw?(sy-k*sx)/sw:0,tr=t=>c0+k*t;
 const ime=(KL.find(([h])=>h===GXSRT)||[,GXSRT])[1],jed=god?"mesečno":"godišnje";
 const svg=`<svg viewBox="0 0 ${W} ${Hh}" style="width:100%;max-width:${W}px;height:auto;max-height:calc(100vh - 300px);font-family:inherit" role="img" aria-label="Broj testiranih grla i prosek ${esc(ime)}">
 ${G.map(g=>`<rect x="${x(g.i)-bw*0.32}" y="${yb(g.n)}" width="${bw*0.64}" height="${Hh-B-yb(g.n)}" fill="#d6d3cc"/><text x="${x(g.i)}" y="${Hh-B-5}" text-anchor="middle" font-size="11" fill="#555">${g.n?g.n.toLocaleString("sr-RS"):""}</text><text x="${x(g.i)}" y="${Hh-B+16}" text-anchor="middle" font-size="12" fill="#111">${g.l}</text>`).join("")}
 <line x1="${L}" x2="${W-R}" y1="${Hh-B}" y2="${Hh-B}" stroke="#111"/>
 ${P.length>1?`<line x1="${x(P[0].i)}" x2="${x(P[P.length-1].i)}" y1="${yl(tr(P[0].i))}" y2="${yl(tr(P[P.length-1].i))}" stroke="#111" stroke-width="1.5" stroke-dasharray="6 4"/>`:""}
 <polyline points="${P.map(g=>x(g.i)+","+yl(g.v)).join(" ")}" fill="none" stroke="#b3001b" stroke-width="2.5"/>
 ${P.map(g=>`<circle cx="${x(g.i)}" cy="${yl(g.v)}" r="4" fill="#b3001b"><title>${g.l}${god?" "+god:""}: ${gxFm(g.v)} (${g.n} grla)</title></circle><text x="${x(g.i)}" y="${yl(g.v)-9}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b3001b">${gxFm(g.v)}</text>`).join("")}
 <text x="${L}" y="16" font-size="12" fill="#111"><tspan fill="#b3001b" font-weight="700">━ prosek ${esc(ime)}</tspan>   ${P.length>1?`<tspan>╌ trend: ${k>=0?"+":""}${gxFm(k)} ${jed}</tspan>   `:""}<tspan fill="#777">▮ broj testiranih grla</tspan></text></svg>`;
 const sel=Object.keys(MS).length?`<label style="margin-left:12px">Godina <select class="u" data-gx="srbgod" style="width:auto"><option value="">Sve godine</option>${Y.slice().reverse().map(y=>`<option value="${y}"${y===god?" selected":""}>${y} po mesecima</option>`).join("")}</select></label>`:"";
 const nap=`Stubić je broj grla čiji je uzorak primljen ${god?"tog meseca":"te godine"}, crvena linija prosek osobine tih grla, a isprekidana linija trend (${god?"meseci":"godine"} sa više grla više utiču). Vrednosti su iz ove procene.`;
 return`<div class="gxsrh"><h3 style="margin:0;font-size:.95rem;cursor:help" title="${esc(nap)}">Trend u Srbiji po ${god?"mesecu uzorkovanja, "+god+".":"godini uzorkovanja"} ⓘ</h3><label>Osobina <select class="u" data-gx="srbtr" style="width:auto">${KL.filter(([h])=>Y.some(y=>gxSrbVr({proseci:U[y].p},h)!=null)).map(([h,nn])=>`<option value="${esc(h)}"${h===GXSRT?" selected":""}>${nn}</option>`).join("")}</select></label>${sel}</div><div class="gxsrg">${svg}</div>`}
document.addEventListener("change",e=>{if(e.target&&e.target.dataset&&e.target.dataset.gx==="srbgod"){GXSRG=e.target.value;render()}});
document.addEventListener("change",e=>{if(e.target&&e.target.dataset&&e.target.dataset.gx==="srbtr"){GXSRT=e.target.value;render()}});
let GXSRV="god";
function gxSrbKartica(mozeUvoz){const akt=gxSrbAkt(),S=(GXSRB||[]).slice().sort((a,b)=>String(b.mesec).localeCompare(String(a.mesec)));
 const KL=[["NET MERIT","NM$"],["FLUID MERIT","FM$"],["TPI","TPI"],["CHEESE MERIT","CM$"],["GRAZING MERIT","GM$"],["MILK","Mleko"],["FAT","MM"],["PROTEIN","PT"],["PRODUCTIVE LIFE","PL"],["SOMATIC CELL SCORE","SCS"],["DAUGHTER PREGNANCY RATE","DPR"],["HEIFER CONCEPTION RATE","HCR"],["COW CONCEPTION RATE","CCR"],["UDC","UDC"],["FLC","FLC"],["RCI","RCI"],["DOI","DOI"]];
 const cel=p=>KL.map(([h])=>{const v=gxSrbVr({proseci:p},h);return`<td>${v==null?"–":gxFm(v)}</td>`}).join(""),zag=t=>`<thead><tr><th>${t}</th><th>Grla</th>${KL.map(([,n])=>`<th>${n}</th>`).join("")}</tr></thead>`;
 const uv=mozeUvoz?'<button class="btn pri" data-act="gxsrbuvoz">📥 Uvoz tabele za Srbiju (Excel)</button>':"";
 if(!akt)return`<div class="card"><h3 style="margin-top:0">Prosek za Republiku Srbiju</h3><p>${GXSRB===null?"Učitavam…":"Tabela za Srbiju još nije uneta."}</p>${uv}</div>`;
 const UZ=akt.uzorci||{},KV=akt.kvartali||{},imU=Object.keys(UZ).length,imK=Object.keys(KV).length,vr=imU&&imK?GXSRV:imU?"god":"kv";
 const tU=()=>`<div class="gxsrsk"><table class="izt" style="font-size:.8rem;width:auto">${zag("Uzorkovano")}<tbody>${Object.keys(UZ).sort((a,b)=>b.slice(0,4).localeCompare(a.slice(0,4))||a.length-b.length||b.localeCompare(a)).map(k=>{const q=UZ[k],god=!k.includes("-");return`<tr${god?' style="background:#f3f3f3"':""}><td style="white-space:nowrap">${god?"<b>"+esc(k)+"</b>":"&nbsp;&nbsp;"+["","jan–apr","maj–avg","sep–dec"][+k.slice(5)]}</td><td>${q.n}</td>${cel(q.p)}</tr>`}).join("")}</tbody></table></div>`;
 const tK=()=>`<div class="gxsrsk"><table class="izt" style="font-size:.8rem;width:auto">${zag("Rođena")}<tbody>${Object.keys(KV).sort().reverse().map(k=>`<tr><td style="white-space:nowrap"><b>${esc(k)}</b></td><td>${KV[k].n}</td>${cel(KV[k].p)}</tr>`).join("")}</tbody></table></div>`;
 return`<div class="card"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:4px 16px"><h3 style="margin:0">Srbija – ${esc(gxSrbPer(akt))} · ${akt.n.toLocaleString("sr-RS")} testiranih grla</h3><span class="zn" style="margin:0;white-space:nowrap">Poslednji unos: <b>${esc(dmy(String(((GXSRB||[]).slice().sort((x,y)=>String(y.datumUnosa).localeCompare(String(x.datumUnosa)))[0]||akt).datumUnosa).slice(0,10)))}</b> <button class="btn sm" data-act="gxsrbsp" style="margin-left:6px">Sve tabele (${S.length})</button></span></div>
 <div class="gxsrw">${imU?`<div class="gxsrl">${gxSrbTrend(akt,KL)}</div>`:""}
 ${imU||imK?`<div class="gxsrr"><div class="gxsrh"><h3 style="margin:0;font-size:.95rem;cursor:help" title="Vrednosti su iz ove procene (današnje), ne iz procene koja je važila u vreme uzorkovanja. Po godini: godina, pa periodi jan–apr, maj–avg i sep–dec. Po kvartalu rođenja: Q1 januar–mart, Q2 april–jun, Q3 jul–septembar, Q4 oktobar–decembar.">Proseci Srbije po grupama ⓘ</h3>${imU&&imK?`<div class="bar" style="margin:0"><button class="btn sm${vr==="god"?" pri":""}" data-act="gxsrv" data-v="god">Po godini uzorkovanja</button><button class="btn sm${vr==="kv"?" pri":""}" data-act="gxsrv" data-v="kv">Po kvartalu rođenja</button></div>`:""}</div>${vr==="god"?tU():tK()}</div>`:""}</div></div>
`}
/* spisak svih unetih tabela za Srbiju (prozor) */
function gxSrbSpisak(){const akt=gxSrbAkt(),S=(GXSRB||[]).slice().sort((a,b)=>String(b.mesec).localeCompare(String(a.mesec)));if(!akt)return;ED="gxs";
 dlg("Unete tabele za Srbiju",`<div style="overflow-x:auto"><table class="izt" style="width:auto;font-size:.85rem"><thead><tr><th>Mesec izlaska</th><th>Važi</th><th>Grla</th><th>Datum unosa</th><th>Fajl</th><th>Uneo</th></tr></thead><tbody>${S.map(d=>`<tr${d.id===akt.id?' style="background:#fff7d6"':""}><td><b>${esc(gxSrbNaz(d))}</b>${d.id===akt.id?" (aktuelno)":""}</td><td style="white-space:nowrap">${esc(gxSrbPer(d))}</td><td>${d.n}</td><td>${esc(dmy(String(d.datumUnosa).slice(0,10)))}</td><td>${esc(d.fajl||"")}</td><td>${esc(d.ko||"")}</td></tr>`).join("")}</tbody></table></div><p class="zn">Tabela sa svim genomski testiranim grlima u Srbiji stiže posle svakog proofa (april, avgust, decembar). Ona je istovremeno revizija vrednosti testiranih grla i osnova za prosek Srbije. Svaka tabela važi do izlaska sledeće; tabela najnovijeg perioda je aktuelni prosek, starije ostaju kao istorija. Čuvaju se samo proseci, ne podaci pojedinačnih grla.</p>`,`<button class="btn" data-act="zat">Zatvori</button>`)}
function gxSrbUvoz(){const inp=document.createElement("input");inp.type="file";inp.accept=".xlsx,.xls,.csv";inp.onchange=()=>{const f=inp.files[0];if(f)f.arrayBuffer().then(b=>gxSrbObradi(b,f.name))};inp.click()}
let GXSP=null;
async function gxSrbObradi(buf,ime){try{const X=await xLib(),wb=X.read(buf,{type:"array"});let A=null,hi=-1;
 for(const n of wb.SheetNames){const B=X.utils.sheet_to_json(wb.Sheets[n],{header:1,defval:""}),i=B.findIndex(r=>r.some(c=>gxU(c)==="REG ID"||gxU(c)==="ID17"));if(i>=0){A=B;hi=i;break}}
 if(!A){alert("U tabeli nije nađena kolona „REG ID“ (tabela ST Genetics) ni „id17“ (tabela CDCB).");return}
 const H0=A[hi].map(c=>String(c).trim()),cd=!H0.some(c=>gxU(c)==="REG ID"),H=cd?H0.map(c=>gxU(c)==="ID17"?"REG ID":GX_CDCB[gxU(c)]||""):H0,iR=H.findIndex(c=>gxU(c)==="REG ID"),R=A.slice(hi+1).filter(r=>String(r[iR]||"").trim());
 const P={},PN={};H.forEach((h,j)=>{if(!h||j===iR||/^(ID|BDATE|DIM|LACT|RPRO|AGE IN MONTHS|CDCB|PROOF DATE|DEAD\/SOLD DATE|.*BBR|.* REG|.*NAAB|.*REG ID|DAM ID)$/i.test(h))return;const x=R.map(r=>gxBr(r[j])).filter(v=>v!=null);if(x.length>=Math.max(10,R.length*0.05)){PN[h]=x.length;P[h]=+(x.reduce((s,v)=>s+v,0)/x.length).toFixed(4)}});
 const iB=H0.findIndex(c=>/^(BDATE|BIRTHDATE)$/.test(gxU(c))),iY=H0.findIndex(c=>/^BIRTH\W*YEAR$/.test(gxU(c))),iQ=H0.findIndex(c=>/^BIRTH\W*QUARTER$/.test(gxU(c))),KV={};
 const kvR=r=>{if(iY>=0&&iQ>=0){const y=String(r[iY]).trim(),q=(String(r[iQ]).match(/[1-4]/)||[""])[0];return/^20\d\d$|^19\d\d$/.test(y)&&q?y+" Q"+q:""}return iB>=0?gxKv(r[iB]):""};
 const grp=(fk,O)=>{const Gk={};R.forEach(r=>{[].concat(fk(r)||[]).forEach(k=>{if(k)(Gk[k]=Gk[k]||[]).push(r)})});Object.keys(Gk).forEach(k=>{const q={};Object.keys(P).forEach(h=>{const j=H.indexOf(h),x=Gk[k].map(r=>gxBr(r[j])).filter(v=>v!=null);if(x.length)q[h]=+(x.reduce((s,v)=>s+v,0)/x.length).toFixed(2)});O[k]={n:Gk[k].length,p:q}})};
 if(iB>=0||(iY>=0&&iQ>=0))grp(kvR,KV);
 /* datum prijema uzorka (Date_received, npr. 20251202) → godina i period uzorkovanja (1 = jan–apr, 2 = maj–avg, 3 = sep–dec) */
 const iD=H0.findIndex(c=>/^DATE[\W_]*RECEIVED$/.test(gxU(c))),UZ={},MS={};
 if(iD>=0)grp(r=>{const v=r[iD],d=typeof v==="number"&&v<1e6?xDat(v):String(v).replace(/^(\d{4})(\d\d)(\d\d)$/,"$1-$2-$3"),m=d.match(/^(20\d\d)-(\d\d)/);return m?[m[1],m[1]+"-"+(+m[2]<=4?1:+m[2]<=8?2:3)]:null},UZ);
 if(iD>=0)grp(r=>{const v=r[iD],d=typeof v==="number"&&v<1e6?xDat(v):String(v).replace(/^(\d{4})(\d\d)(\d\d)$/,"$1-$2-$3"),m=d.match(/^(20\d\d)-(\d\d)/);return m?m[1]+"-"+m[2]:null},MS);
 const u=gxU(ime),gm=u.match(/(20\d\d)[_\-. ]?(04|08|12)(?!\d)/),gm2=gm?null:u.match(/(?:^|\D)(04|08|12)[._\-](\d\d)(?!\d)/),god=gm?gm[1]:gm2?"20"+gm2[2]:(u.match(/20\d\d/)||[String(new Date().getFullYear())])[0],mm=gm?gm[2]:gm2?gm2[1]:/APRIL/.test(u)?"04":/AVGUST|AUGUST/.test(u)?"08":/DECEMB/.test(u)?"12":"";
 GXSP={fajl:ime,n:R.length,P,PN,KV,UZ,MS};ED="gxs";
 dlg("Uvoz tabele za Srbiju",`<p>Fajl: <b>${esc(ime)}</b>${cd?" (tabela CDCB)":""}<br>Grla u tabeli: <b>${R.length}</b> · kolona sa brojevima: <b>${Object.keys(P).length}</b>${Object.keys(KV).length?` · kvartala rođenja: <b>${Object.keys(KV).length}</b>${Object.keys(UZ).length?` · godina uzorkovanja: <b>${Object.keys(UZ).filter(k=>!k.includes("-")).length}</b>`:""}`:" · <b>nema datuma rođenja</b>, proseci po kvartalu se neće videti"}</p>
 <label>Mesec izlaska podataka <select class="u" id="gxsm" style="width:auto">${[["04","april"],["08","avgust"],["12","decembar"]].map(([k,n])=>`<option value="${k}"${k===mm?" selected":""}>${n}</option>`).join("")}</select></label>
 <label style="margin-left:12px">Godina <input class="u" id="gxsg" value="${god}" style="width:80px" inputmode="numeric"></label>
 <p class="zn">Posle snimanja ova tabela postaje osnova za aktuelni prosek Srbije. Čuvaju se samo proseci kolona.</p>`,`<button class="btn" data-act="zat">Odustani</button><button class="btn" data-act="gxsrbprik" title="Prikazuje tabelu samo na ovom ekranu, ništa ne upisuje u bazu">Prikaži bez snimanja</button><button class="btn pri" data-act="gxsrbsnimi">Snimi</button>`)}catch(x){alert("Tabela nije pročitana: "+(x.message||x))}}
/* prikaz bez upisa u bazu (npr. kad je baza privremeno nedostupna); nestaje posle osvežavanja strane */
function gxSrbPrik(){if(!GXSP)return;const m=(document.getElementById("gxsm")||{}).value,g=String((document.getElementById("gxsg")||{}).value||"").trim();if(!/^20\d\d$/.test(g)){alert("Upišite godinu (npr. 2026).");return}
 const id=g+"-"+m;GXSRB=(GXSRB||[]).filter(d=>d.id!==id).concat([{id,mesec:id,datumUnosa:new Date().toISOString(),ko:"nije snimljeno – samo prikaz",fajl:GXSP.fajl,n:GXSP.n,proseci:GXSP.P,brojGrla:GXSP.PN,kvartali:GXSP.KV||{},uzorci:GXSP.UZ||{},meseci:GXSP.MS||{}}]);GXSP=null;zat();GXPOG="srb";toast("Prikaz bez snimanja – posle osvežavanja strane nestaje");render()}
async function gxSrbSnimi(){if(!GXSP)return;const m=(document.getElementById("gxsm")||{}).value,g=String((document.getElementById("gxsg")||{}).value||"").trim();if(!/^20\d\d$/.test(g)){alert("Upišite godinu (npr. 2026).");return}
 const id=g+"-"+m;if((GXSRB||[]).some(d=>d.id===id)&&!confirm("Tabela za "+GX_MES[+m]+" "+g+" je već uneta. Zameniti je novom?"))return;
 try{await db.doc("ghGenomSrbija/"+id).set({mesec:id,datumUnosa:new Date().toISOString(),ko:ME.mejl,fajl:GXSP.fajl,n:GXSP.n,proseci:GXSP.P,brojGrla:GXSP.PN,kvartali:GXSP.KV||{},uzorci:GXSP.UZ||{},meseci:GXSP.MS||{}});GXSP=null;zat();toast("💾 Prosek Srbije snimljen ("+GX_MES[+m]+" "+g+")");GXSRB=undefined;render()}catch(x){alert("Nije snimljeno: "+(x.code||x.message))}}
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
async function gxXls(){const X=await xLib(),L=gxNaj(),R=gxRang(L),K=[];const vid=new Set();L.forEach(r=>Object.keys(r.v||{}).forEach(h=>{if(!vid.has(h)){vid.add(h);K.push(h)}}));
 const A=[["Rang ("+GXRANG+")","VO grupa","Elita","Nosilac mane","U stadu",...K],...L.sort((a,b)=>((R[a.id]||{}).rang||1e9)-((R[b.id]||{}).rang||1e9)).map(r=>{const q=R[r.id]||{};return[q.rang||"",q.gr||"",q.elita?"da":"",gxNos(r).join(", "),r.grloId?"da":"ne",...K.map(k=>(r.v||{})[k]??"")]})];
 const wb=X.utils.book_new(),ws=X.utils.aoa_to_sheet(A);X.utils.book_append_sheet(wb,ws,"Genomika");X.writeFile(wb,"Genomika - "+((STADA.find(s=>s.id===SID)||{}).naziv||"stado")+".xlsx")}
function gxKlik(a,t){if(a==="gxvo"){GXVO=t.dataset.v;render();return}if(a==="gxvostampa"){gxVoStampa();return}if(a==="gxuvoz")gxUvoz();else if(a==="gxsnimi")gxSnimi();else if(a==="gxlog")gxLog();else if(a==="gxxls")gxXls();else if(a==="gxkg"){GXKG=t.dataset.g;render()}else if(a==="gxsrbuvoz")gxSrbUvoz();else if(a==="gxsrbsnimi")gxSrbSnimi();else if(a==="gxpog"){GXPOG=t.dataset.p;render()}else if(a==="gxai"){GXAI=t.dataset.v;localStorage.setItem("ghGxAI",GXAI);render()}else if(a==="gxsrbprik")gxSrbPrik();else if(a==="gxsrbsp")gxSrbSpisak();else if(a==="gxsrv"){GXSRV=t.dataset.v;render()}else if(a==="gxkizm")gxKizm();else if(a==="gxksnimi")gxKsnimi();else if(a==="gxkvrati")gxKsnimi(true);else if(a==="gxseg"){GXSEG=t.dataset.s;render()}else if(a==="gxsort"){const k=t.dataset.k;GXSORT={k,d:SMER||(GXSORT.k===k?-GXSORT.d:k==="rang"||k==="gr"?1:-1)};render()}}
document.addEventListener("change",e=>{if(e.target&&e.target.dataset&&e.target.dataset.gx==="rang"){GXRANG=e.target.value;render()}});
