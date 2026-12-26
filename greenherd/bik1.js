/* IZVEŠTAJ O JEDNOM BIKU (Vladimir, 26.12.2026)
   Sve što baza zna o jednom biku: osemenjavanja i koncepcija, potomstvo (ženska, živa, izlučena i zašto),
   proizvodnja i plodnost ćerki prema proseku stada, ćerke prema majkama, genomski rezultati ćerki, spisak ćerki.
   Gde podatak nije upisan, izveštaj to kaže – ništa se ne izmišlja. */
let B1K="";
const b1Isti=(x,K)=>{if(!x||pseudo(x))return false;const a=kbN(x);if(a&&a===K)return true;const n=typeof nzBik==="function"?nzBik(x):"";return!!n&&n===(typeof nzBik==="function"?nzBik(K):"")};
/* spisak bikova: očevi grla i bikovi iz osemenjavanja */
function b1Spisak(){const M=new Map(),add=(x,f)=>{if(!x||pseudo(x))return;const k=kbN(x);if(!k)return;if(!M.has(k))M.set(k,{k,ime:(typeof nzBik==="function"&&nzBik(x))||x,c:0,vo:0});M.get(k)[f]++};
 G.forEach(g=>add(g.otac,"c"));D.forEach(e=>{const p=e.p||{};if((e.vrsta==="vo"||e.vrsta==="pripust"||e.vrsta==="pocetno")&&p.bik)add(p.bik,"vo")});
 const L=[...M.values()],KC={};L.forEach(r=>KC[r.ime]=(KC[r.ime]||0)+1);L.forEach(r=>{if(KC[r.ime]>1)r.ime=r.k});
 return L.sort((a,b)=>(b.c+b.vo)-(a.c+a.vo)||a.ime.localeCompare(b.ime))}
function b1Sel(){const L=b1Spisak();if(!B1K&&L.length)B1K=L[0].k;return`<label>Bik <select class="u" data-b1 style="width:auto;max-width:280px">${L.map(r=>`<option value="${esc(r.k)}"${r.k===B1K?" selected":""}>${esc(r.ime)} (${r.c} ${F0(r.c,"ćerka","ćerke","ćerki")}${r.vo?", "+r.vo+" osem.":""})</option>`).join("")}</select></label>`}
document.addEventListener("change",e=>{const t=e.target;if(t.matches&&t.matches("[data-b1]")){B1K=t.value;render()}});
/* osemenjavanja tim bikom i ishod */
function b1Osem(K){const dan=danas(),R={n:0,gr:new Set(),jun:{n:0,ok:0,no:0},kr:{n:0,ok:0,no:0},otv:0,sad:0,pocetno:0,pocSt:0};
 G.forEach(g=>{const E=(EVG[g.id]||[]).slice().sort((a,b)=>String(a.datum||"").localeCompare(String(b.datum||"")));let lakt=0;
  E.forEach((e,i)=>{const p=e.p||{};if(e.vrsta==="pocetno"){if(p.lakt!=null&&p.lakt!=="")lakt=+p.lakt;if(p.bik&&b1Isti(p.bik,K)){R.pocetno++;R.gr.add(g.id);if(p.steona==="da")R.pocSt++}return}
   if(e.vrsta==="teljenje"&&p.pobacaj!=="da"){lakt++;return}
   if((e.vrsta==="vo"||e.vrsta==="pripust")&&b1Isti(p.bik,K)){R.n++;R.gr.add(g.id);const o=lakt>0?R.kr:R.jun;o.n++;let ish=0;
    for(let j=i+1;j<E.length&&!ish;j++){const f=E[j],q=f.p||{};if(f.vrsta==="vo"||f.vrsta==="pripust")ish=-1;else if(f.vrsta==="vet"){const r=String(q.rezultat||"");if(/^steona/i.test(r))ish=1;else if(/^nije steona/i.test(r))ish=-1}
     else if(f.vrsta==="teljenje"){const dd=razl(f.datum,e.datum);ish=dd>=255&&dd<=300?1:-1}else if(f.vrsta==="iskljucenje")ish=2}
    if(ish===1)o.ok++;else if(ish===-1)o.no++;else if(ish===0&&razl(dan,e.datum)<60)R.sad++;else R.otv++}})});
 return R}
const B1GX=[["NET MERIT","NM$",0,1],["MILK","Mleko (PTA), lb",0,1],["FAT","Mast (PTA), lb",0,1],["PROTEIN","Protein (PTA), lb",0,1],["PRODUCTIVE LIFE","Dugovečnost (PL)",1,1],["SOMATIC CELL SCORE","Somatske ćelije (SCS)",2,-1],["DAUGHTER PREGNANCY RATE","Plodnost ćerki (DPR)",1,1],["COW CONCEPTION RATE","Koncepcija krava (CCR)",1,1],["HEIFER CONCEPTION RATE","Koncepcija junica (HCR)",1,1],["RCI","Robot indeks (RCI)",0,1],["PTAT","Tip (PTAT)",2,1],["UDC","Vime (UDC)",2,1],["FLC","Noge (FLC)",2,1]];
function bikJedan(){const sto=STADA.find(s=>s.id===SID)||{},L=b1Spisak();if(!B1K&&L.length)B1K=L[0].k;const B=L.find(r=>r.k===B1K);let sn=0;const H3=t=>`<h3>${++sn}. ${t}</h3>`;
 if(!B)return'<div class="card"><p style="margin:0">U ovom stadu nema upisanih bikova (očeva grla ni osemenjavanja).</p></div>';
 const K=B.k,ime=esc(B.ime),P=ubPodaci(),S=P.S,R=P.L.find(r=>r.k===K),dan=danas(),avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
 const CE=G.filter(g=>b1Isti(g.otac,K)),SC=new Map(CE.map(g=>[g.id,stanje(g)])),zen=CE.filter(g=>!/^m/i.test(String(g.pol||""))),muz=CE.length-zen.length,ziv=CE.filter(g=>!SC.get(g.id).iskl),isk=CE.filter(g=>SC.get(g.id).iskl);
 const raz={};isk.forEach(g=>{const i=SC.get(g.id).iskl,r=String(i.razlog||i.nacin||"nije upisan").trim()||"nije upisan";raz[r]=(raz[r]||0)+1});
 const O=b1Osem(K),pk=o=>o.ok+o.no>=1?Math.round(o.ok/(o.ok+o.no)*100):null,sv={ok:O.jun.ok+O.kr.ok,no:O.jun.no+O.kr.no};
 let h=zagDok(sto,"Izveštaj o biku: "+ime,`${esc(sto.naziv||"")} · ${esc(dmy(dan))}`);
 /* ukratko */const uk=[];
 uk.push(`Bik <b>${ime}</b> u stadu ima <b>${CE.length}</b> ${F0(CE.length,"potomka","potomka","potomaka")} sa upisanim ocem${CE.length?` (ženskih: ${zen.length}${muz?", muških: "+muz:""}); danas na farmi <b>${ziv.length}</b>, izlučeno ${isk.length}`:""}.`);
 if(O.pocetno)uk.push(`Pri unosu stada <b>${O.pocetno}</b> ${F0(O.pocetno,"grlo je","grla su","grla je")} poslednji put osemenjeno ovim bikom; od toga je <b>${O.pocSt}</b> ${F0(O.pocSt,"steono","steona","steonih")}.`);if(O.n)uk.push(`Upisano je <b>${O.n}</b> ${F0(O.n,"osemenjavanje","osemenjavanja","osemenjavanja")} ovim bikom (${O.gr.size} ${F0(O.gr.size,"grlo","grla","grla")}).${pk(sv)!=null?` Uspeh osemenjavanja gde je ishod poznat: <b>${pk(sv)}%</b> (${sv.ok} od ${sv.ok+sv.no}).`:""}`);else uk.push("Pojedinačna osemenjavanja ovim bikom (sa ishodom) nisu upisana, pa se uspeh osemenjavanja još ne može izračunati.");
 if(R&&R.mlDA!=null&&R.ml.length>=3)uk.push(`Ćerke u laktaciji daju <b>${R.mlDA>0?"+":""}${zr(R.mlDA,1)} kg</b> mleka dnevno prema vršnjakinjama u istoj laktaciji (${R.ml.length} ${F0(R.ml.length,"krava","krave","krava")} na kontroli).`);
 if(R&&R.pIsk!=null)uk.push(`Od ćerki starijih od 30 meseci izlučeno je <b>${Math.round(R.pIsk)}%</b>; prosek stada ${S.pIsk!=null?Math.round(S.pIsk)+"%":"–"}.`);
 h+=`<div class="izuk"><div class="izukn">Ukratko</div><ul>${uk.map(x=>`<li>${x}</li>`).join("")}</ul></div>`;
 /* osemenjavanja */
 h+=H3("Osemenjavanja i koncepcija");
 if(O.n){const red=(n,o)=>`<tr><td>${n}</td><td style="text-align:right">${o.n}</td><td style="text-align:right">${o.ok}</td><td style="text-align:right">${o.no}</td><td style="text-align:right"><b>${pk(o)!=null?pk(o)+"%":"–"}</b></td></tr>`;
  h+=`<table class="izt ubt" style="width:100%;font-size:.8rem"><thead><tr><th></th><th style="text-align:right">Osemenjavanja</th><th style="text-align:right">Ostale steone</th><th style="text-align:right">Nisu ostale steone</th><th style="text-align:right">Uspeh</th></tr></thead><tbody>${red("Junice",O.jun)}${red("Krave",O.kr)}${red("<b>Ukupno</b>",{n:O.n,...sv})}</tbody></table>
  <p class="zn">Uspeh se računa samo gde je ishod poznat (pregled na steonost, sledeće osemenjavanje ili teljenje). ${O.sad?`${O.sad} ${F0(O.sad,"osemenjavanje je","osemenjavanja su","osemenjavanja je")} skorije od 60 dana – ishod se još čeka. `:""}${O.otv?`Za ${O.otv} ishod nije upisan.`:""}</p>`}
 if(O.pocetno)h+=`<p>Iz početnog stanja stada (poslednje osemenjavanje pri unosu): <b>${O.pocetno}</b> ${F0(O.pocetno,"grlo","grla","grla")} osemenjeno ovim bikom, od toga ${O.pocSt} ${F0(O.pocSt,"steono","steona","steonih")}. Ovo nije uspeh osemenjavanja – za grla koja nisu ostala steona ranije osemenjavanje nije upisano.</p>`;if(!O.n)h+=`<p>Pojedinačna osemenjavanja ovim bikom nisu upisana. Kad farma upisuje osemenjavanja i preglede, ovde će se videti koncepcija kod junica i krava.</p>`;
 /* potomstvo */
 h+=H3("Potomstvo");
 h+=`<table class="izt ubt" style="width:100%;font-size:.8rem"><tbody><tr><td>Potomaka sa upisanim ocem</td><td style="text-align:right"><b>${CE.length}</b></td></tr><tr><td>Ženskih</td><td style="text-align:right">${zen.length}</td></tr>${muz?`<tr><td>Muških</td><td style="text-align:right">${muz}</td></tr>`:""}<tr><td>Danas na farmi (živih)</td><td style="text-align:right"><b>${ziv.length}</b></td></tr><tr><td>Od toga krava / junica i teladi</td><td style="text-align:right">${ziv.filter(g=>SC.get(g.id).lakt>0).length} / ${ziv.filter(g=>!SC.get(g.id).lakt).length}</td></tr><tr><td>Izlučeno</td><td style="text-align:right">${isk.length}</td></tr></tbody></table>`;
 if(isk.length)h+=`<p><b>Razlozi izlučenja:</b> ${Object.entries(raz).sort((a,b)=>b[1]-a[1]).map(([r,n])=>`${esc(r)} ${n}`).join(", ")}.</p>`;
 /* proizvodnja i plodnost prema stadu */
 h+=H3("Proizvodnja i plodnost ćerki prema proseku stada");
 if(R){const vid=UB_P.filter(p=>p[0]!=="n"&&p[0]!=="akt"&&(R[p[0]]!=null||S[p[0]]!=null));
  h+=`<table class="izt ubt" style="width:100%;font-size:.8rem"><thead><tr><th>Pokazatelj</th><th style="text-align:right">Ćerke bika</th><th style="text-align:right">Prosek stada</th><th style="text-align:right">Razlika</th></tr></thead><tbody>${vid.map(p=>{const v=R[p[0]],s=S[p[0]],d=v!=null&&s!=null?v-s:null;return`<tr><td>${p[1]}</td><td style="text-align:right;${ubBoja(p,v,s)}">${ubFm(v,p[2],p[4])}</td><td style="text-align:right">${ubFm(s,p[2],p[4])}</td><td style="text-align:right;${ubBoja(p,v,s)}">${d==null?"–":(d>0?"+":"")+ubFm(d,p[2],p[4])}</td></tr>`}).join("")}</tbody></table><p class="zn">Zeleno je bolje od proseka stada, crveno slabije. Mleko prema vršnjakinjama: ćerka se poredi sa kravama u istoj laktaciji.</p>`}
 else h+=`<p>Nema ćerki sa podacima o proizvodnji.</p>`;
 /* ćerke prema majkama */
 const CM=CE.map(g=>{let v=null;try{v=typeof rbV==="function"?rbV(g,"ml"):null}catch(e){}const m=g.mlekoMajke!=null&&g.mlekoMajke!==""?+g.mlekoMajke:null;return{g,v:v!=null&&v>=4000?v:null,m:m!=null&&m>=4000?m:null}}).filter(x=>x.v!=null&&x.m!=null);
 h+=H3("Ćerke prema majkama");
 if(CM.length){const dv=avg(CM.map(x=>x.v)),dm=avg(CM.map(x=>x.m)),bol=CM.filter(x=>x.v>x.m).length;h+=`<p>Za <b>${CM.length}</b> ${F0(CM.length,"ćerku","ćerke","ćerki")} poznata je i laktacija majke. Ćerke u proseku daju <b>${Math.round(dv).toLocaleString("sr-RS")} kg</b>, majke ${Math.round(dm).toLocaleString("sr-RS")} kg (razlika ${dv-dm>0?"+":""}${Math.round(dv-dm).toLocaleString("sr-RS")} kg). Bolje od majke: ${bol} od ${CM.length}. Prvotelka obično daje manje od starije majke, pa je i mala razlika dobar znak.</p>`}
 else h+=`<p>Nema ćerki kod kojih su upisane i laktacija ćerke i laktacija majke.</p>`;
 /* genomika ćerki */
 h+=H3("Genomski rezultati ćerki");
 const GX=(typeof GXR!=="undefined"?GXR:[]).filter(x=>x.grloId),ids=new Set(CE.map(g=>g.id)),GC=GX.filter(x=>ids.has(x.grloId));
 if(GC.length){const sr=(A,k)=>avg(A.map(x=>x.v&&x.v[k]).filter(v=>v!=null&&v!==""&&!isNaN(v)).map(Number));const OS=B1GX.filter(o=>sr(GC,o[0])!=null);
  h+=`<p>Genomski test ima <b>${GC.length}</b> ${F0(GC.length,"ćerka","ćerke","ćerki")}. Poređenje sa svim testiranim grlima stada (${GX.length}):</p><table class="izt ubt" style="width:100%;font-size:.8rem"><thead><tr><th>Osobina</th><th style="text-align:right">Ćerke bika</th><th style="text-align:right">Stado</th><th style="text-align:right">Razlika</th></tr></thead><tbody>${OS.map(o=>{const a=sr(GC,o[0]),b=sr(GX,o[0]),d=b!=null?a-b:null,c=d==null?"":d*o[3]>0?"color:#1b7a34;font-weight:700":d*o[3]<0?"color:#b3001b;font-weight:700":"";return`<tr><td>${o[1]}</td><td style="text-align:right;${c}">${zr(a,o[2])}</td><td style="text-align:right">${b!=null?zr(b,o[2]):"–"}</td><td style="text-align:right;${c}">${d==null?"–":(d>0?"+":"")+zr(d,o[2])}</td></tr>`}).join("")}</tbody></table>`}
 else h+=`<p>Nijedna ćerka ovog bika nema genomski test u bazi.</p>`;
 /* robot i ostalo */
 h+=H3("Robot i zdravlje");
 const zd=R&&(R.mast100!=null||R.pap100!=null);h+=`<p>${R&&R.rciA!=null?`Robot indeks (RCI) testiranih ćerki: <b>${zr(R.rciA,1)}</b> (stado ${S.rciA!=null?zr(S.rciA,1):"–"}). `:""}Podaci sa robota (vreme i brzina muže, broj muža dnevno, odbijanja) još se ne uvoze u program; kad se dogovori uvoz sa farmom, prikazaće se ovde za ćerke ovog bika.${zd?"":" Bolesti (mastitis, papci) nisu upisane za ćerke ovog bika."}</p>`;
 /* spisak ćerki */
 if(CE.length){const L2=CE.slice().sort((a,b)=>String(b.datumRodjenja||"").localeCompare(String(a.datumRodjenja||"")));const gxm=new Map(GC.map(x=>[x.grloId,x]));
  h+=H3("Spisak potomaka")+`<table class="izt ubt" style="width:100%;font-size:.74rem"><thead><tr><th>Broj</th><th>Rođena</th><th>Kategorija</th><th style="text-align:right">Mleko danas</th><th style="text-align:right">Laktacija 305</th><th style="text-align:right">NM$</th><th>Stanje</th></tr></thead><tbody>${L2.map(g=>{const s=SC.get(g.id),x=gxm.get(g.id);let v=null;try{v=typeof rbV==="function"?rbV(g,"ml"):null}catch(e){}
   return`<tr><td><b>${esc(g.ib||g.markica||g.idBroj||"")}</b></td><td>${esc(dmy(g.datumRodjenja||""))}</td><td>${s.lakt?s.lakt+". laktacija":esc(s.kat||g.kategorija||"")}</td><td style="text-align:right">${s.ml&&s.ml.mleko!=null&&s.ml.d>=plus(dan,-60)?zr(s.ml.mleko,1)+" kg":"–"}</td><td style="text-align:right">${v!=null&&v>=4000?Math.round(v).toLocaleString("sr-RS")+" kg":"–"}</td><td style="text-align:right">${x&&x.v&&x.v["NET MERIT"]!=null&&x.v["NET MERIT"]!==""?Math.round(+x.v["NET MERIT"]):"–"}</td><td>${s.iskl?`izlučena ${esc(dmy(s.iskl.d||""))}${s.iskl.razlog?" – "+esc(s.iskl.razlog):""}`:s.st?"steona":"na farmi"}</td></tr>`}).join("")}</tbody></table>`}
 return h+izKraj("Izveštaj je napravljen iz podataka upisanih u GreenHerd na dan izrade. Gde podatak nije upisan, to je navedeno; brojevi se menjaju sa novim kontrolama, osemenjavanjima i genomskim testovima.")}
