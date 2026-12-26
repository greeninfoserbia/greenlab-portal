/* UTICAJ BIKOVA NA STADO i POREĐENJE BIKOVA (Vladimir, 26.12.2026, za Deltu)
   Za svakog oca: koliko ćerki ima, koliko ih je još na farmi, mleko ćerki danas prema vršnjakinjama (ista laktacija),
   laktacija ćerke prema majci (ako postoji), plodnost ćerki, izlučene ćerke i zdravlje (ako su bolesti upisane).
   Poređenje: do 3 bika jedan pored drugog, zeleno = bolje od proseka stada, crveno = slabije. Bik sa manje od 5 ćerki – rano za ocenu. */
let UBN=5,UBS=[],UBSO={k:"n",d:-1};
function ubPodaci(){const dan=danas(),M=new Map(),avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
 /* vršnjakinje: prosek dnevnog mleka po laktaciji (1, 2, 3+) za krave sa kontrolom u poslednjih 60 dana */
 const S=G.map(g=>({g,s:stanje(g)})),gr=s=>s.lakt>=3?3:s.lakt,ml=o=>o.s.kat==="Krava"&&o.s.ml&&o.s.ml.mleko!=null&&o.s.ml.d>=plus(dan,-60)&&!o.s.iskl,VR={};
 S.filter(ml).forEach(o=>{const k=gr(o.s);(VR[k]=VR[k]||[]).push(+o.s.ml.mleko)});const VA={};Object.keys(VR).forEach(k=>VA[k]=avg(VR[k]));
 const ima=v=>D.some(e=>e.vrsta===v),imaMast=ima("mastitis"),imaPap=ima("papci"),imaTr=ima("tretman");
 const red=()=>({n30:0,n:0,akt:0,isk:0,ml:[],mlD:[],lak:[],lakR:[],kr:0,st:0,io:[],sp:[],mast:0,pap:0,tr:0,god:0,mm:[],pt:[],scc:[],rci:[]});
 const sve=red();
 S.forEach(o=>{const g=o.g,s=o.s;if(!g.otac||pseudo(g.otac))return;const k=kbN(g.otac);if(!k)return;if(!M.has(k))M.set(k,{k,b:g.otac,...red()});const R=M.get(k);
  const st30=g.datumRodjenja&&razl(s.iskl?s.iskl.d:dan,g.datumRodjenja)>=913;[R,sve].forEach(r=>{r.n++;if(!s.iskl)r.akt++;if(st30){r.n30++;if(s.iskl)r.isk++}
   if(ml(o)){r.ml.push(+o.s.ml.mleko);r.mlD.push(+o.s.ml.mleko-VA[gr(s)]);if(o.s.ml.mm!=null)r.mm.push(+o.s.ml.mm);if(o.s.ml.prot!=null)r.pt.push(+o.s.ml.prot);if(o.s.ml.scc!=null)r.scc.push(+o.s.ml.scc)}
   if(typeof rbV==="function"){try{const v=rbV(g,"ml");if(v!=null&&v>=4000){r.lak.push(v)}}catch(e){}}
   if(s.kat==="Krava"&&!s.iskl){r.kr++;if(s.st){r.st++;if(s.brVO)r.io.push(s.brVO);if(s.konc&&s.dt)r.sp.push(razl(s.konc,s.dt))}}
   const E=EVG[g.id]||[];if(s.lakt>0){const t0=E.find(e=>e.vrsta==="teljenje"||e.vrsta==="pocetno");const od=t0?t0.datum:null,do_=s.iskl?s.iskl.d:dan;if(od)r.god+=Math.max(0,razl(do_,od))/365.25}
   r.mast+=E.filter(e=>e.vrsta==="mastitis").length;r.pap+=E.filter(e=>e.vrsta==="papci"&&Object.values(e.p||{}).some(v=>v&&v!=="Normalno")).length;r.tr+=E.filter(e=>e.vrsta==="tretman").length;
   const gx=(typeof GXR!=="undefined"?GXR:[]).find(x=>x.grloId===g.id);if(gx&&gx.v&&gx.v.RCI!=null&&gx.v.RCI!=="")r.rci.push(+gx.v.RCI)})});
 const f=r=>({...r,mlA:avg(r.ml),mlDA:avg(r.mlD),lakA:avg(r.lak),pSt:r.kr?r.st/r.kr*100:null,ioA:avg(r.io),spA:avg(r.sp),pIsk:r.n30>=3?r.isk/r.n30*100:null,mast100:imaMast&&r.god>2?r.mast/r.god*100:null,pap100:imaPap&&r.god>2?r.pap/r.god*100:null,mmA:avg(r.mm),ptA:avg(r.pt),sccA:avg(r.scc),rciA:avg(r.rci)});
 return{L:[...M.values()].map(f),S:f(sve),imaMast,imaPap,imaTr,VA}}
/* pokazatelji: [ključ, naziv, decimale, smer (1 više je bolje, -1 manje je bolje), jedinica] */
const UB_P=[["n","Ćerki ukupno",0,0,""],["akt","Ćerki danas na farmi",0,0,""],["pIsk","Izlučene ćerke (od onih starijih od 30 meseci)",0,-1," %"],["mlA","Mleko danas (kontrola)",1,1," kg"],["mlDA","Mleko prema vršnjakinjama",1,1," kg"],["mmA","Mlečna mast",2,1," %"],["ptA","Protein",2,1," %"],["sccA","Somatske ćelije",0,-1," hilj."],["lakA","Laktacija (305 dana)",0,1," kg"],["pSt","Steone krave",0,1," %"],["ioA","Indeks osemenjavanja",2,-1,""],["spA","Servis period",0,-1," dana"],["mast100","Mastitis na 100 krava godišnje",0,-1,""],["pap100","Problemi papaka na 100 krava godišnje",0,-1,""],["rciA","Robot indeks (RCI) ćerki",1,1,""]];
function ubFm(v,d,j){if(v==null||isNaN(v))return"–";if(Math.abs(v)<.05)v=0;return(d===0?Math.round(v).toLocaleString("sr-RS"):zr(v,d))+(j||"")}
function ubBoja(p,v,s){if(v==null||s==null||!p[3]||p[0]==="mlDA"&&false)return"";const d=(v-s)*p[3];const prag=p[0]==="pIsk"||p[0]==="pSt"?3:p[0]==="mlA"||p[0]==="mlDA"?0.5:p[0]==="sccA"?15:p[0]==="ioA"?0.1:p[0]==="spA"?4:p[0]==="lakA"?150:p[0]==="rciA"?1:p[0]==="mmA"||p[0]==="ptA"?0.03:5;
 return d>prag?"color:#1b7a34;font-weight:700":d<-prag?"color:#b3001b;font-weight:700":""}
function bikUticaj(){const P=ubPodaci(),sto=STADA.find(s=>s.id===SID)||{},S=P.S,L=P.L.filter(r=>r.n>=UBN);
 const vid=UB_P.filter(p=>p[0]==="n"||p[0]==="akt"||[S].concat(P.L).some(r=>r[p[0]]!=null&&!(p[0]==="mlDA"&&Math.abs(r.mlDA||0)<1e-9&&r===S)));
 const so=UBSO;L.sort((a,b)=>{const x=a[so.k],y=b[so.k];return((x==null?-1e9:x)-(y==null?-1e9:y))*so.d||b.n-a.n});
 const kr=r=>typeof nzBik==="function"&&nzBik(r.b)||r.b,KC={};P.L.forEach(r=>{const q=kr(r);KC[q]=(KC[q]||0)+1});const nz=r=>esc(KC[kr(r)]>1?r.b:kr(r));let sn=0;const H3=t=>`<h3>${++sn}. ${t}</h3>`;
 const izb=UBS.map(k=>P.L.find(r=>r.k===k)).filter(Boolean);
 const opc=P.L.slice().sort((a,b)=>b.n-a.n).map(r=>`<option value="${esc(r.k)}">${nz(r)} (${r.n})</option>`).join("");
 let h=`<div class="card nopr"><div class="bar" style="margin-bottom:8px"><button class="btn" data-act="izback">‹ Svi izveštaji</button><span class="sp"></span><button class="btn pri" data-act="izprint">Štampa / PDF</button></div>
 <div class="bar" style="flex-wrap:wrap;gap:8px"><label style="margin:0">Najmanje ćerki <select class="u" id="ubn" style="width:auto">${[1,3,5,10,20].map(x=>`<option${x===UBN?" selected":""}>${x}</option>`).join("")}</select></label>
 ${[0,1,2].map(i=>`<label style="margin:0">Bik ${i+1} za poređenje <select class="u ubs" data-i="${i}" style="width:auto;max-width:240px"><option value="">–</option>${opc.replace(`value="${esc(UBS[i]||"#")}"`,`value="${esc(UBS[i]||"#")}" selected`)}</select></label>`).join("")}</div></div>
 <div class="izdok"><div class="izz"><div class="izzl"><img src="../img/greenlab-znak.svg" alt="Greenlab"><div><b>Greenlab d.o.o.</b><br>Preradovićeva br. 4, Beograd</div></div><div class="izzr"><div style="text-align:right">${esc(sto.naziv||"")}${sto.vlasnik?"<br>"+esc(sto.vlasnik):""}</div><img src="../img/greenherd-logo/greenherd-ikona.svg" alt="GreenHerd"></div></div>
 <h1>Uticaj bika ili bikova na stado</h1><p class="izpod">${esc(sto.naziv||"")} · ${esc(dmy(danas()))}</p>${jeDemo()?'<p class="iznap">DEMO – simulacija: grla, bikovi i rezultati su izmišljeni, za prikaz rada programa.</p>':""}`;
 if(!P.L.length)return h+"<p>U ovom stadu nema grla sa upisanim ocem.</p></div>";
 /* ukratko */const mlB=L.filter(r=>r.ml.length>=5&&r.mlDA!=null).sort((a,b)=>b.mlDA-a.mlDA),isB=L.filter(r=>r.n30>=8&&r.pIsk!=null).sort((a,b)=>a.pIsk-b.pIsk);
 h+=`<div class="izuk"><div class="izukn">Ukratko</div><ul><li>U stadu je <b>${S.n.toLocaleString("sr-RS")}</b> ${F0(S.n,"grlo","grla","grla")} sa poznatim ocem, od <b>${P.L.length}</b> ${F0(P.L.length,"bika","bika","bikova")}. ${L.length} ${F0(L.length,"bik ima","bika imaju","bikova ima")} bar ${UBN} ${F0(UBN,"ćerku","ćerke","ćerki")}.</li>
 ${mlB.length>=2?`<li>Najviše mleka prema vršnjakinjama u istoj laktaciji daju ćerke bikova ${mlB.slice(0,3).map(r=>`<b>${nz(r)}</b> (${r.mlDA>0?"+":""}${zr(r.mlDA,1)} kg/dan)`).join(", ")}; najmanje ${mlB.slice(-2).reverse().map(r=>`<b>${nz(r)}</b> (${r.mlDA>0?"+":""}${zr(r.mlDA,1)} kg/dan)`).join(", ")}.</li>`:""}
 ${isB.length>=2?`<li>Ćerke najduže ostaju na farmi kod bikova ${isB.slice(0,2).map(r=>`<b>${nz(r)}</b> (izlučeno ${Math.round(r.pIsk)}%)`).join(", ")}, a najčešće odlaze kod ${isB.slice(-2).reverse().map(r=>`<b>${nz(r)}</b> (${Math.round(r.pIsk)}%)`).join(", ")}. Prosek stada: ${Math.round(S.pIsk)}%.</li>`:""}
 <li>Zeleno znači bolje od proseka stada, crveno slabije. Kod bika sa malo ćerki razlika može biti slučajna.</li></ul></div>`;
 /* poređenje */
 if(izb.length){h+=H3("Poređenje izabranih bikova")+`<table class="izt ubt" style="width:100%;font-size:.8rem"><thead><tr><th>Pokazatelj</th>${izb.map(r=>`<th style="text-align:right">${nz(r)}</th>`).join("")}<th style="text-align:right">Prosek stada</th></tr></thead><tbody>${vid.map(p=>`<tr><td>${p[1]}</td>${izb.map(r=>`<td style="text-align:right;${p[0]==="n"||p[0]==="akt"?"":ubBoja(p,r[p[0]],S[p[0]])}">${ubFm(r[p[0]],p[2],p[4])}</td>`).join("")}<td style="text-align:right">${p[0]==="n"||p[0]==="akt"?"":ubFm(S[p[0]],p[2],p[4])}</td></tr>`).join("")}</tbody></table>`;
  const zak=[];vid.filter(p=>p[3]).forEach(p=>{const V=izb.filter(r=>r[p[0]]!=null);if(V.length<2)return;V.sort((a,b)=>(b[p[0]]-a[p[0]])*p[3]);zak.push(`<b>${p[1].toLowerCase()}</b>: najbolji ${nz(V[0])}`)});
  if(zak.length)h+=`<p>${zak.slice(0,6).join("; ")}.</p>`;if(izb.some(r=>r.n<5))h+=`<p class="zn">Bik sa manje od 5 ćerki: rano za ocenu, rezultat može biti slučajan.</p>`}
 /* svi bikovi */
 const kol=vid;h+=H3("Svi bikovi sa bar "+UBN+" "+F0(UBN,"ćerkom","ćerke","ćerki"))+`<div class="tsk" style="max-height:60vh"><table class="izt ubt" style="font-size:.7rem;width:100%"><thead><tr><th>Bik</th>${kol.map(p=>`<th data-act="ubso" data-k="${p[0]}" style="cursor:pointer;text-align:right">${p[1]}${UBSO.k===p[0]?(UBSO.d<0?" ▼":" ▲"):""}</th>`).join("")}</tr></thead><tbody>
 <tr style="background:#f3f2ee"><td><b>Prosek stada</b></td>${kol.map(p=>`<td style="text-align:right"><b>${ubFm(S[p[0]],p[2],p[4])}</b></td>`).join("")}</tr>
 ${L.map(r=>`<tr><td><b>${nz(r)}</b></td>${kol.map(p=>`<td style="text-align:right;${p[0]==="n"||p[0]==="akt"?"":ubBoja(p,r[p[0]],S[p[0]])}">${ubFm(r[p[0]],p[2],p[4])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
 h+=H3("Kako smo računali")+`<ul><li><b>Mleko prema vršnjakinjama</b>: dnevno mleko ćerke na poslednjoj kontroli (u poslednjih 60 dana) minus prosek svih krava stada u istoj laktaciji (prva, druga, treća i starije). Tako se mlada ćerka ne poredi sa starijim kravama.</li><li><b>Izlučene ćerke</b>: od ćerki koje su napunile 30 meseci (ili su toliko imale kad su otišle), deo koji više nije na farmi (isključene ili nisu na novom spisku farme). Mlade ćerke se ne računaju, da bik sa mnogo teladi ne izgleda bolje nego što jeste.</li><li><b>Plodnost</b>: steone krave među ćerkama koje su sada na farmi, broj osemenjavanja po steonoj kravi i dani od teljenja do steonosti.</li>${P.imaMast||P.imaPap?`<li><b>Zdravlje</b>: broj slučajeva mastitisa i problema sa papcima, preračunat na 100 krava za godinu dana u laktaciji.</li>`:"<li>Za ovo stado nisu upisani mastitisi i nalazi papaka, pa se zdravlje ćerki još ne vidi. Čim se upišu, kolone se pojavljuju same.</li>"}<li>Što bik ima više ćerki, rezultat je pouzdaniji. Svaka nova tabela sa farme dopunjuje ovaj izveštaj.</li></ul></div>`;
 return h}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest('[data-act="ubso"],[data-act="izubik"]');if(!t)return;
 if(t.dataset.act==="izubik"){IZV="ubik";render();window.scrollTo(0,0);return}const k=t.dataset.k;UBSO=UBSO.k===k?{k,d:-UBSO.d}:{k,d:-1};render()});
document.addEventListener("change",e=>{const t=e.target;if(t.id==="ubn"){UBN=+t.value;render()}else if(t.classList&&t.classList.contains("ubs")){UBS[+t.dataset.i]=t.value;UBS=UBS.slice(0,3);render()}});
