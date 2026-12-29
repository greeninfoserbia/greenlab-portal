/* GREENMATE (Vladimir 29.12.2026: „napravimo naš program Green Mate“, „naš sistem grupisanja ubaci u program“)
   Plan parenja krava po krava. Grla i VO grupe su iste kao u Odabiru grla (isti cilj, isti indeks, ista podela),
   bikovi po grupi su isti kao u Planu parenja – simulacija (klasa cenovnika WWS, seksirano za 1. grupu junica).
   Za svako grlo program bira do 3 bika:
   – samo bikovi odobreni za uvoz u EU (EU status 1–4 iz mesečne WWS tabele svih bikova) – pravilo uvoza semena;
   – očekivani inbriding teleta ispod granice (srodstvo iz stada, iz baze bikova i iz lanca očeva u Banci bikova);
   – bez parenja nosilaca iste genetske mane (haplotipovi HH1–HH6, HCD, CVM, brahispina…): bik nosilac × otac krave nosilac = ne;
     bik nosilac × otac majke nosilac = upozorenje;
   – prvi izbor je bik grupe, ako za to grlo prolazi pravila; inače sledeći bik iste grupe.
   Plan može da se preuzme u Excel i da se upiše u Plan parenja (bik za 1. i 2. osemenjavanje). */
let GM={lim:6.25,n:3,cap:25,sta:1,red:1};
/* 29.12.2026 – podešavanja pre uparivanja, kao u WMS-u: udeo jednog bika (preporuka WMS: najviše 25 % grla), zaštita gabarita, zadržavanje crvene boje */
const GM_CAP=[[15,"15 %"],[20,"20 %"],[25,"25 % (preporuka)"],[35,"35 %"],[50,"50 %"],[0,"bez ograničenja"]],GM_STA=1;
const gmBr=x=>{const n=parseFloat(String(x??"").replace(",","."));return isFinite(n)?n:null};
/* visina krave iz pedigrea: ½ oca + ¼ oca majke (PTA STA iz Banke bikova) */
const gmStaK=g=>{const o=gmBr((gmRed(g.otac)||{}).STA),m=gmBr((gmRed(g.otacMajke)||{}).STA);return o==null&&m==null?null:(o||0)/2+(m||0)/4};
/* crvena boja: bik crven (ime …-RED) ili nosilac crvene (RC); grlo crveno: rasa crveni holštajn ili crven otac */
const gmCrv=v=>!!v&&(/(^|[-\s])RED(\b|$)/i.test(v.Name||"")||/-RED\b/i.test(v["Registration Name"]||"")),gmRc=v=>!!v&&/(^|\s)RC(\s|$)/.test(v.Recesivi||"");
const gmCrvG=g=>/crven/i.test(g.rasa||"")||gmCrv(gmRed(g.otac));
const GM_LIM=[[3.125,"3,125 % (strogo)"],[4.5,"4,5 %"],[6.25,"6,25 % (uobičajeno)"],[8,"8 %"]];
/* oznake nosilaca genetskih mana u WWS tabeli (…C = nosilac); T… = testiran slobodan, RC/PC/PP su boja i bezrožnost, nisu mane */
const GM_NOS=/^(HH[1-6]C|HMWC|CV|BY|CD|MW|BL|DP|DR1)$/,GM_NZ={HMWC:"HCD (holesterol)",CV:"CVM",BY:"brahispina",CD:"holesterol (CD)",MW:"mulefoot",BL:"BLAD",DP:"DUMPS",DR1:"DR1"};
const gmNz=t=>GM_NZ[t]||t.replace(/C$/,""),gmN=s=>String(s||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
let GMI=null,GMIS=null,GMB=new Map(),GMC=new Map();
function gmIdx(){if(GMI&&GMIS===SSP)return GMI;GMIS=SSP;GMB=new Map();GMC=new Map();const ime=new Map(),reg=new Map();((SSP&&SSP.R)||[]).forEach(v=>{const a=gmN(v.Name),b=gmN(v["Registration Name"]);if(a&&!ime.has(a))ime.set(a,v);if(b&&!reg.has(b))reg.set(b,v)});GMI={ime,reg};return GMI}
/* red bika iz Banke bikova po NAAB šifri, kratkom imenu ili punom imenu (i preko naše baze bikova) */
function gmRed(n){if(!n)return null;const s=String(n).trim(),I=gmIdx();if(typeof ssNaab==="function"&&ssNaab(s)){const v=ssNadji(s);if(v)return v}
 const k=gmN(s);let v=I.ime.get(k)||I.reg.get(k);if(v)return v;const B=typeof bk==="function"?bk(s):null;if(B){if(B.naab&&ssNaab(B.naab)){v=ssNadji(B.naab);if(v)return v}v=I.ime.get(gmN(B.kratko))||I.reg.get(gmN(B.naziv));if(v)return v}return null}
/* svi preci sa putanjom (do 5. kolena): bik iz Banke → lanac očeva (otac, otac majke, deda po majci); grlo → stado i baza bikova */
function gmPut(n,d,out,put){if(!n||d>5)return;if(typeof pseudo==="function"&&pseudo(n))return;const v=gmRed(n),k=v?"B:"+odBk(v.NAAB):"N:"+gmN(typeof kanon==="function"?kanon(n):n);if(k==="N:"||put.includes(k))return;const P=[...put,k];out.push({k,d,ime:v?v.Name:String(n),put:P});
 if(v){const S=String(v["Sire Stack"]||"").split(/\s+X\s+/i).map(x=>x.trim()).filter(Boolean);if(S[0])gmPut(S[0],d+1,out,P);if(S[1])gmPut(S[1],d+2,out,[...P,"D:"+k]);if(S[2])gmPut(S[2],d+3,out,[...P,"D:"+k,"DD:"+k])}
 else{const r=typeof rod==="function"?rod(n):{o:"",m:""};if(r.o)gmPut(r.o,d+1,out,P);if(r.m)gmPut(r.m,d+1,out,P)}}
const gmPreciB=b=>{const k=b.naab||b.n;if(!GMB.has(k)){const o=[];gmPut(b.naab||b.n,0,o,[]);GMB.set(k,o)}return GMB.get(k)};
const gmPreciG=g=>{if(!GMC.has(g.id)){const o=[];const r=typeof rod==="function"?rod(g.ib):{o:"",m:""},k="G:"+g.id,P=[k];const o1=r.o||g.otac,m1=r.m||g.majka;if(o1)gmPut(o1,1,o,P);if(m1)gmPut(m1,1,o,P);else if(g.otacMajke)gmPut(g.otacMajke,2,o,[...P,"M:"+k]);GMC.set(g.id,o)}return GMC.get(g.id)};
/* očekivani inbriding teleta (Wright): zbir (½)^(n1+n2+1) po zajedničkim precima, putanje bez zajedničkih posrednika */
function gmF(g,b){const A=gmPreciB(b),C=gmPreciG(g),M=new Map();C.forEach(c=>{if(!M.has(c.k))M.set(c.k,[]);M.get(c.k).push(c)});let f=0;const Z=[];
 A.forEach(a=>{const L=M.get(a.k);if(!L)return;L.forEach(c=>{const s=new Set(a.put.slice(0,-1));if(c.put.slice(0,-1).some(x=>s.has(x)))return;f+=.5**(a.d+c.d+1);Z.push({ime:a.ime,a:a.d,c:c.d})})});
 let f2=0;try{const r=typeof inbriding==="function"?inbriding(g,b.n):null;f2=r&&r.f?r.f/100:0}catch(e){}
 const ff=Math.max(f,f2)*100;Z.sort((x,y)=>x.a+x.c-y.a-y.c);return{f:ff,Z}}
const gmNos=v=>v?String((v.Haplotipovi||"")+" "+(v.Recesivi||"")).split(/\s+/).filter(t=>GM_NOS.test(t)):[];
function gmRec(g,b){const nb=gmNos(b.v);if(!nb.length)return{ne:[],up:[]};const o=gmNos(gmRed(g.otac)),om=gmNos(gmRed(g.otacMajke));return{ne:nb.filter(t=>o.includes(t)),up:nb.filter(t=>om.includes(t)&&!o.includes(t))}}
const gmPct=f=>f==null?"–":nrF(f,2)+" %",gmCls=f=>f>=GM.lim?"r":f>=3.125?"y":"z";
function gmRac(){gmIdx();const R=odRac();if(!R.L.length)return{R,X:[]};const PL=odPlanRac(R);if(!PL)return{R,X:[],nema:1};
 const V=new Map();((SSP&&SSP.R)||[]).forEach(v=>{if(v.NAAB)V.set(v.NAAB,v)});const eu=typeof ssEu==="function"?ssEu:()=>true;const X=[],U=new Map(),N=PL.G.reduce((a,g)=>a+g.X.length,0),lim=GM.cap?Math.max(1,Math.ceil(N*GM.cap/100)):0;
 PL.G.forEach(gr=>{const C=(gr.cand||[]).map(b=>({...b,v:V.get(b.naab)||gmRed(b.naab)})).filter(b=>b.v&&eu(b.v)),prvi=gr.b&&!gr.tov?C.find(b=>b.naab===gr.b.naab):null,red=prvi?[prvi,...C.filter(b=>b!==prvi)]:C;
  gr.X.forEach(x=>{const izb=[],bilo=new Set(),pre=[],sk=GM.sta?gmStaK(x.g):null,crv=GM.red&&gmCrvG(x.g),red2=crv?[...red.filter(b=>gmCrv(b.v)),...red.filter(b=>!gmCrv(b.v)&&gmRc(b.v)),...red.filter(b=>!gmCrv(b.v)&&!gmRc(b.v))]:red;for(const b of red2){if(izb.length>=GM.n)break;const kk=odBk(b.naab);if(bilo.has(kk))continue;
    if(odSrod(x.g,b)){pre.push(b.n+": otac ili otac majke grla");continue}const F=gmF(x.g,b),rc=gmRec(x.g,b);
    if(F.f>=GM.lim){pre.push(b.n+": inbriding "+gmPct(F.f));continue}
    if(!x.g.otac&&gmNos(b.v).length){pre.push(b.n+": nosilac "+gmNos(b.v).map(gmNz).join(", ")+", a otac grla nije poznat");continue}
    const bs=gmBr(b.v&&b.v.STA);if(sk!=null&&bs!=null&&sk>=GM_STA&&bs>=GM_STA){pre.push(b.n+": visok bik za visoko grlo");continue}
    if(!izb.length&&lim&&(U.get(kk)||0)>=lim){pre.push(b.n+": već ima "+GM.cap+" % grla");continue}if(rc.ne.length){pre.push(b.n+": nosilac "+rc.ne.map(gmNz).join(", ")+" kao i otac grla");continue}
    bilo.add(kk);if(!izb.length)U.set(kk,(U.get(kk)||0)+1);izb.push({b,F,rc,al:typeof odAlJe==="function"&&odAlJe(b.naab,gr.sx),crv:crv?(gmCrv(b.v)?"crven bik":gmRc(b.v)?"nosilac crvene":"bik nije crven"):""})}
   X.push({x,gr,izb,pre:pre.slice(0,3),tov:gr.tov,crv,sk})})});
 X.sort((a,b)=>a.x.r-b.x.r);return{R,PL,X}}
function gmBikT(z,sx){if(!z)return'<span class="zn">–</span>';const u=[];if(z.rc.up.length)u.push("otac majke je nosilac "+z.rc.up.map(gmNz).join(", "));if(z.al)u.push("limitirana isporuka");if(z.crv&&z.crv!=="crven bik")u.push(z.crv);
 return`<b>${esc(z.b.n)}</b> <span class="pill ${gmCls(z.F.f)}">${gmPct(z.F.f)}</span><br><small class="zn">${esc(z.b.naab||"")}${z.b.r?" · "+esc(z.b.r.kat):""}${sx?" · seks.":""}</small>${u.length?`<br><small style="color:#b3001b">⚠ ${esc(u.join("; "))}</small>`:""}`}
function greenmate(){if(!G.length)return`<div class="card"><h2 style="margin-top:0">GreenMate</h2><p>Izaberite farmu gore.</p></div>`;
 const {R,X,nema}=gmRac(),c=R.c,ok=X.filter(y=>y.izb.length||y.tov),bez=X.filter(y=>!y.izb.length&&!y.tov);
 const set=`<label>Najveći inbriding teleta: <select onchange="GM.lim=+this.value;render()">${GM_LIM.map(([v,n])=>`<option value="${v}"${v===GM.lim?" selected":""}>${n}</option>`).join("")}</select></label> <label>Bikova po grlu: <select onchange="GM.n=+this.value;render()">${[1,2,3].map(v=>`<option${v===GM.n?" selected":""}>${v}</option>`).join("")}</select></label> <label>Najviše grla po biku (1. izbor): <select onchange="GM.cap=+this.value;render()">${GM_CAP.map(([v,n])=>`<option value="${v}"${v===GM.cap?" selected":""}>${n}</option>`).join("")}</select></label> <label><input type="checkbox"${GM.sta?" checked":""} onchange="GM.sta=this.checked?1:0;render()"> Zaštita gabarita</label> <label><input type="checkbox"${GM.red?" checked":""} onchange="GM.red=this.checked?1:0;render()"> Zadrži crvenu boju</label>`;
 let h=`<div class="card"><h2 style="margin-top:0">GreenMate – plan parenja krava po krava</h2><p style="margin:.3em 0">Grla i VO grupe su iz <a href="#" onclick="TAB='odab';render();return false">Odabira grla</a>: cilj „<b>${esc(c.n)}</b>“, ${esc(((OD_F.find(x=>x[0]===OD.f)||[,""])[1]||"").toLowerCase())}. Za svako grlo program predlaže do ${GM.n} bika: prvo bika grupe, a ako za to grlo ne prolazi pravila, sledećeg bika iste grupe.</p>
 <p class="zn" style="margin:.3em 0">Pravila: samo bikovi odobreni za uvoz u EU · očekivani inbriding teleta ispod granice · bik i otac grla ne smeju biti nosioci iste genetske mane, a grlu bez poznatog oca ne ide bik nosilac · bik ne sme biti otac ni otac majke grla · jedan bik kao prvi izbor najviše za ${GM.cap?GM.cap+" % grla":"bez ograničenja"}${GM.sta?" · zaštita gabarita: bik sa visinom (STA) +1 i više ne ide grlu čija je visina iz pedigrea +1 i više":""}${GM.red?" · crvenim grlima prvo crveni bikovi, pa nosioci crvene":""}. Uz bika je inbriding teleta: <span class="pill z">ispod 3,125 %</span> <span class="pill y">3,125 % i više</span></p>
 <div class="bar" style="flex-wrap:wrap;gap:8px">${set}<span class="sp"></span>${X.length?`<button class="btn" onclick="gmXls()">⬇ Excel</button>${!ME.ro&&!jeDemo()?`<button class="btn pri" onclick="gmUpis(this)">Upiši u Plan parenja</button>`:""}`:""}</div>${jeDemo()?`<p class="zn" style="margin:.4em 0 0">Demo farma se samo gleda: plan može da se preuzme u Excel, ali se ne upisuje.</p>`:""}</div>`;
 if(!R.L.length)return h+`<div class="card"><p>Nema grla sa testom ni sa procenom iz pedigrea u ovom izboru.</p></div>`;
 if(nema)return h+`<div class="card"><p>Nema bikova za predlog: mesečna WWS tabela svih bikova nije učitana.</p></div>`;
 const Fs=ok.filter(y=>y.izb[0]).map(y=>y.izb[0].F.f),avF=Fs.length?Fs.reduce((a,b)=>a+b,0)/Fs.length:null,U=new Map();
 ok.forEach(y=>{const z=y.izb[0];if(!z)return;const k=z.b.naab+(y.gr.sx?"s":"k");if(!U.has(k))U.set(k,{b:z.b,sx:y.gr.sx,n:0,gr:new Set()});const u=U.get(k);u.n++;u.gr.add(y.gr.n)});
 const P=odRoiP(),dz=u=>Math.ceil(u.n/(u.sx?P.crS:P.crK));
 h+=`<div class="card"><h3 style="margin-top:0">Ukratko</h3><p>U planu je <b>${X.length}</b> grla: za <b>${ok.length}</b> postoji predlog${bez.length?`, za <b style="color:#b3001b">${bez.length}</b> nijedan bik ne prolazi pravila (vidi napomenu u spisku)`:""}. Prosečan očekivani inbriding teleta uz prvog bika: <b>${gmPct(avF)}</b>.</p>
 <div class="tw" style="max-height:340px;overflow:auto"><table class="izfm"><thead><tr><th>Bik – prvi izbor</th><th>Klasa</th><th>Seme</th><th>Grla</th><th>Doze (procena)</th><th>Grupe</th></tr></thead><tbody>${[...U.values()].sort((a,b)=>b.n-a.n).map(u=>`<tr><td><b>${esc(u.b.n)}</b><br><small class="zn">${esc(u.b.naab||"")}</small></td><td>${esc(u.b.r?u.b.r.kat:"")}</td><td>${u.sx?"seksirano":"konvencionalno"}</td><td>${u.n}</td><td>${dz(u)}</td><td class="wr"><small>${esc([...u.gr].join(", "))}</small></td></tr>`).join("")}</tbody></table></div>
 <p class="zn"><small>Doze: grla ÷ uspeh osemenjavanja (${nrF(P.crK*100,0)} % konvencionalno, ${nrF(P.crS*100,0)} % seksirano), kao u „Doze i isplativost“.</small></p></div>`;
 h+=`<div class="card"><h3 style="margin-top:0">Spisak grla (${X.length})</h3><div class="tw" style="max-height:620px;overflow:auto"><table class="izfm"><thead><tr><th>#</th><th>Grlo</th><th>Kategorija</th><th>VO</th><th>Indeks</th><th>Grupa · seme</th>${[1,2,3].slice(0,GM.n).map(i=>`<th>${i}. bik</th>`).join("")}<th>Napomena</th></tr></thead><tbody>
 ${X.map(y=>`<tr><td>${y.x.r}</td><td><a href="#" data-act="kotv" data-id="${esc(y.x.g.id)}"><b>${esc(y.x.g.ib)}</b></a><br><small class="zn">otac ${esc(nzBik(y.x.g.otac||"")||"–")}</small></td><td>${esc(y.x.s.kat||"")}</td><td>${y.x.vo}.</td><td><b>${famF(y.x.i,0)}</b></td><td class="wr">${esc(y.gr.n)}<br><small class="zn">${y.tov?"tovno seme":y.gr.sx?"seksirano":"konvencionalno"}</small></td>${[0,1,2].slice(0,GM.n).map(i=>`<td class="wr">${y.tov&&!i?"<b>tovna rasa</b>":gmBikT(y.izb[i],y.gr.sx)}</td>`).join("")}<td class="wr"><small>${y.izb[0]&&y.gr.b&&y.izb[0].b.naab!==y.gr.b.naab?esc("Bik grupe ("+y.gr.b.n+") ne prolazi pravila za ovo grlo. "):""}${!y.izb.length&&!y.tov?'<b style="color:#b3001b">Nijedan bik ne prolazi pravila.</b> ':""}${y.izb[0]&&y.izb[0].F.Z.length?esc("Zajednički predak: "+[...new Set(y.izb[0].F.Z.map(z=>z.ime))].slice(0,2).join(", ")+". "):""}${esc(y.pre.length&&!y.izb.length?y.pre.join("; "):"")}</small></td></tr>`).join("")}</tbody></table></div></div>`;
 return h}
async function gmXls(){try{const X0=await xLib(),{R,X}=gmRac(),st=STADA.find(s=>s.id===SID)||{};
 const A=[["Rang","Broj grla","Ušna markica","Kategorija","Status","Otac","Otac majke","VO grupa","Indeks cilja","Grupa","Seme",...[1,2,3].slice(0,GM.n).flatMap(i=>[i+". bik",i+". bik NAAB",i+". bik inbriding %"]),"Napomena"],
  ...X.map(y=>[y.x.r,y.x.g.ib||"",y.x.g.markica||"",y.x.s.kat||"",y.x.s.rep||"",y.x.g.otac||"",y.x.g.otacMajke||"",y.x.vo,Math.round(y.x.i),y.gr.n,y.tov?"tovno":y.gr.sx?"seksirano":"konvencionalno",...[0,1,2].slice(0,GM.n).flatMap(i=>{const z=y.izb[i];return z?[z.b.n,z.b.naab||"",+z.F.f.toFixed(2)]:["","",""]}),
   [...(y.izb[0]&&y.izb[0].rc.up.length?["otac majke nosilac "+y.izb[0].rc.up.map(gmNz).join(", ")]:[]),...(y.izb[0]&&y.izb[0].al?["limitirana isporuka"]:[]),...(!y.izb.length&&!y.tov?["nijedan bik ne prolazi pravila"]:[])].join("; ")])];
 const wb=X0.utils.book_new(),ws=X0.utils.aoa_to_sheet(A);X0.utils.book_append_sheet(wb,ws,"GreenMate");
 X0.utils.book_append_sheet(wb,X0.utils.aoa_to_sheet([["GreenMate – plan parenja krava po krava"],["Farma: "+(st.naziv||SID)],["Cilj: "+R.c.n],["Najveći inbriding teleta: "+String(GM.lim).replace(".",",")+" %"],["Samo bikovi odobreni za uvoz u EU; bez parenja nosilaca iste genetske mane."],["Datum: "+dmy(danas())],["Proof se menja svakog meseca – plan proveriti posle novog proofa."]]),"Uputstvo");
 X0.writeFile(wb,"GreenMate - plan parenja - "+(st.naziv||SID).replace(/[\\/:*?"<>|]/g,"")+" - "+dmy(danas())+".xlsx")}catch(e){toast("Izvoz nije uspeo ("+(e.message||e)+")")}}
async function gmUpis(btn){if(jeDemo()||ME.ro)return;const {X}=gmRac(),L=X.filter(y=>y.izb.length);if(!L.length){toast("Nema predloga za upis.");return}
 const ima=L.filter(y=>PLAN[y.x.g.id]).length;if(!confirm(`U Plan parenja upisuje se ${L.length} grla (1. i 2. bik iz GreenMate predloga).${ima?`\n${ima} grla već ima plan – njihov plan biće zamenjen.`:""}\n\nNastaviti?`))return;
 btn.disabled=true;let ok=0;try{for(let i=0;i<L.length;i+=400){const D=L.slice(i,i+400),b=db.batch();D.forEach(y=>{const z=y.izb,nap=[y.gr.n,y.gr.sx?"seksirano":"konvencionalno",...(z[2]?["rezerva: "+z[2].b.n]:[])].join(", ");b.set(db.doc("ghPlan/"+SID+"_"+y.x.g.id),planZapis(y.x.g,z[0].b.n,z[1]?z[1].b.n:"",nap,"GreenMate"))});await b.commit();ok+=D.length}TAB="plan";render();toast("Upisan plan za "+ok+" grla")}catch(x){alert("Upisano "+ok+" od "+L.length+" grla. Greška: "+(x.code||x.message));btn.disabled=false}}
