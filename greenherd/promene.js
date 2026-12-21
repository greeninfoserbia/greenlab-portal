/* PROMENE NA FARMI (Vladimir, 21.12.2026)
   Svaki novi spisak grla farme (tabela porekla, ghStanja) postaje trenutno stanje. Grlo kojeg nema na novom spisku
   dobija oznaku „Nije na farmi“ od datuma tog spiska: izlazi iz planova osemenjavanja, analiza i stanja stada.
   Razlog se upisuje u kartonu (događaj Isključenje). Poređenjem dva spiska pravi se izveštaj „Promene na farmi“. */
let NFC=null,PRF={a:"",b:""};
const nfSp=()=>{if(!NFC||NFC.J!==STJ){const L=STJ.filter(x=>x.datum&&(x.grla||[]).length).slice().sort((a,b)=>a.datum.localeCompare(b.datum)).map(x=>({x,d:x.datum,S:new Set(x.grla.map(g=>norm(g.id)).filter(Boolean))}));NFC={J:STJ,L}}return NFC.L};
/* datum od kog grlo nije na farmi, ili null */
function nfNema(g){const L=nfSp();if(L.length<2)return null;const I=[g.idBroj,g.markica].map(norm).filter(Boolean);if(!I.length)return null;let i=-1;L.forEach((x,j)=>{if(I.some(k=>x.S.has(k)))i=j});
 if(i<0||i===L.length-1)return null;const n=L[i+1];return(EVG[g.id]||[]).some(e=>e.vrsta!=="pocetno"&&e.datum>n.d)?null:n.d}
const prUz=(dat,d)=>dat?razl(d,dat)/30.44:null;
const prPoj=u=>u==null?"nepoznat":u<6?"0–6 meseci":u<12?"6–12 meseci":u<15?"12–15 meseci (pred VO)":u<24?"15–24 meseca":"preko 24 meseca";
const PR_POJ=["0–6 meseci","6–12 meseci","12–15 meseci (pred VO)","15–24 meseca","preko 24 meseca","nepoznat"];
function prIzv(){const st=STADA.find(s=>s.id===SID)||{},L=nfSp(),dan=danas();
 if(L.length>=2&&(!L.some(x=>x.d===PRF.a)||!L.some(x=>x.d===PRF.b)||PRF.a>=PRF.b)){PRF.a=L[L.length-2].d;PRF.b=L[L.length-1].d}
 const vrh=`<div class="card nopr"><div class="bar"><button class="btn" data-act="izback">‹ Svi izveštaji</button>${L.length>=2?`<span>Stari spisak</span><select id="prA">${L.map(x=>`<option value="${x.d}"${x.d===PRF.a?" selected":""}>${esc(dmy(x.d))}</option>`).join("")}</select><span>Novi spisak</span><select id="prB">${L.map(x=>`<option value="${x.d}"${x.d===PRF.b?" selected":""}>${esc(dmy(x.d))}</option>`).join("")}</select>`:""}<span class="sp"></span><button class="btn pri" data-act="izprint">Štampa / PDF</button></div></div>`;
 if(L.length<2)return vrh+zagDok(st,"Promene na farmi",esc(st.naziv||""))+`<p>Za ovaj izveštaj su potrebna bar dva spiska grla farme (tabela porekla). ${L.length?`Sada postoji samo spisak od ${esc(dmy(L[0].d))}.`:"Za ovo stado još nema nijednog spiska."} Kada stigne nova tabela i bude uneta, izveštaj se pravi sam.</p></div>`;
  const A=L.find(x=>x.d===PRF.a),B=L.find(x=>x.d===PRF.b),dB=B.d,ix=new Map();G.forEach(g=>[g.idBroj,g.markica].forEach(k=>{k=norm(k);if(k&&!ix.has(k))ix.set(k,g)}));
 const AG=A.x.grla,BG=B.x.grla,BM=new Map(BG.map(e=>[norm(e.id),e])),AS=A.S;
 const jun=e=>/junica/i.test(e.kat||""),god=n=>n+" "+F0(n,"grlo","grla","grla");
 const OT=AG.filter(e=>!BM.has(norm(e.id))).map(e=>{const g=ix.get(norm(e.id))||null,ev=g&&(EVG[g.id]||[]).find(x=>x.vrsta==="iskljucenje");return{e,g,j:jun(e),u:prUz(e.dat,A.d),r:ev?[(ev.p||{}).nacin,(ev.p||{}).razlog].filter(Boolean).join(", "):""}});
 const NV=BG.filter(e=>!AS.has(norm(e.id))),TEL=NV.filter(e=>e.dat&&e.dat>A.d),KAS=NV.filter(e=>!(e.dat&&e.dat>A.d));
 const OTEL=AG.filter(e=>jun(e)&&BM.has(norm(e.id))&&!jun(BM.get(norm(e.id))));
 const JB=BG.filter(jun).map(e=>({e,g:ix.get(norm(e.id))||null,p:prPoj(prUz(e.dat,dB))}));
 const cnt=(X,f)=>X.reduce((c,x)=>{const k=f(x);c[k]=(c[k]||0)+1;return c},{});
 let sn=0;const H3=t=>`<h3>${++sn}. ${t}</h3>`,OK=OT.filter(x=>!x.j),OJ=OT.filter(x=>x.j);
 const t=[];
 t.push(H3("Ukratko")+`<p>Na spisku od ${esc(dmy(A.d))} bilo je <b>${god(AG.length)}</b>, a na spisku od ${esc(dmy(dB))} ima ih <b>${BG.length}</b>. Za to vreme sa farme je otišlo <b>${god(OT.length)}</b> (${OK.length} ${F0(OK.length,"krava","krave","krava")} i ${OJ.length} ${F0(OJ.length,"junica","junice","junica")}). ${NV.length?`Na spisak je stiglo <b>${NV.length}</b> ${F0(NV.length,"novo grlo","nova grla","novih grla")}, a od toga je ${TEL.length} ${F0(TEL.length,"tele rođeno","teleta rođena","teladi rođeno")} posle prethodnog spiska.`:"<b>Na spisak nije stiglo nijedno novo grlo.</b>"} Otelilo se <b>${OTEL.length}</b> ${F0(OTEL.length,"junica","junice","junica")}.</p>`+
  nrTab(["","Grla"],[["Stari spisak",AG.length],["Otišlo sa farme",OT.length],["Novo na spisku",NV.length],["Novi spisak",BG.length]].map(r=>[r[0],String(r[1])]),"izfm izus"));
 const ras=cnt(OT,x=>x.r||"nije upisan");
 t.push(H3("Grla koja više nisu na farmi")+`<p>Ova grla su na spisku od ${esc(dmy(A.d))}, a na novom ih nema. U programu su označena kao <b>Nije na farmi</b> (od ${esc(dmy(dB))}) i ne ulaze u planove osemenjavanja, analize ni stanje stada. Iz spiska se ne vidi da li je grlo uginulo ili prodato. Razlog se upisuje u kartonu grla (događaj Isključenje iz stada), klikom na red u tabeli.</p>`+
  `<div class="izdv">`+nrTab(["Kategorija","Grla"],[["Krave",OK.length],["Junice",OJ.length]].map(r=>[r[0],String(r[1])]))+nrTab(["Razlog","Grla"],Object.entries(ras).sort((a,b)=>b[1]-a[1]).map(([k,v])=>[esc(k),String(v)]))+`</div>`+
  (OJ.length?`<p>Junice koje su otišle, po uzrastu na starom spisku: ${PR_POJ.filter(p=>OJ.some(x=>prPoj(x.u)===p)).map(p=>`${p} ${OJ.filter(x=>prPoj(x.u)===p).length}`).join(", ")}.</p>`:"")+
  (OK.length?`<p>Krave koje su otišle, po godini rođenja: ${Object.entries(cnt(OK,x=>(x.e.dat||"?").slice(0,4))).sort().map(([k,v])=>`${k}. ${v}`).join(", ")}.</p>`:""));
 const mes=cnt(TEL,e=>e.dat.slice(0,7));
 t.push(H3("Nova telad")+(TEL.length?`<p>Posle ${esc(dmy(A.d))} rođeno je i upisano <b>${TEL.length}</b> ${F0(TEL.length,"tele","teleta","teladi")} (spisak farme sadrži samo ženska grla).</p>`+nrTab(["Mesec rođenja","Teladi"],Object.keys(mes).sort().map(k=>[esc(k.slice(5,7)+"."+k.slice(0,4)+"."),String(mes[k])])):`<p><b>Na novom spisku nema nijednog teleta rođenog posle ${esc(dmy(A.d))}</b> Telad verovatno još nije upisana. Treba proveriti sa farmom.</p>`)+
  (KAS.length?`<p>Još ${god(KAS.length)} prvi put se pojavljuje na spisku, a rođeno je ranije. To su grla koja ranije nisu bila upisana.</p>`:""));
 const jp=cnt(JB,x=>x.p),stn=JB.filter(x=>x.g&&stanje(x.g).st).length;
 t.push(H3("Junice sada")+`<p>Na novom spisku je <b>${JB.length}</b> ${F0(JB.length,"junica","junice","junica")}. Od prethodnog spiska otelilo se ${OTEL.length} ${F0(OTEL.length,"junica","junice","junica")}, koje su sada krave.${stn?` Prema upisanim događajima, ${stn} ${F0(stn,"junica je steona","junice su steone","junica je steono")}.`:""}</p>`+
  nrTab(["Uzrast","Junica"],PR_POJ.filter(p=>jp[p]).map(p=>[p,String(jp[p])]))+((jp["preko 24 meseca"]||0)>JB.length*.2?`<p class="zn">Junica starijih od 24 meseca ima mnogo (${jp["preko 24 meseca"]}). Moguće je da se neka teljenja ne upisuju u tabelu farme.</p>`:""));
 const red=OT.slice().sort((a,b)=>(a.j-b.j)||String(a.e.dat).localeCompare(String(b.e.dat))).map(x=>({g:x.g&&x.g.id,c:[`<b>${esc(x.g?x.g.ib:(x.e.tet||""))}</b>`,esc(x.e.id),x.j?"junica":"krava",esc(dmy(x.e.dat)),esc(x.g&&x.g.klasa||""),esc(x.g?nzBik(x.g.otac)||"":""),x.r?esc(x.r):'<span class="zn">nije upisan</span>']}));
 t.push(H3("Spisak grla koja su otišla")+(red.length?nrTab(["Broj","ID","Kategorija","Rođena","Kl.","Otac","Razlog"],red):"<p>Nijedno grlo nije otišlo.</p>"));
 return vrh+zagDok(st,"Promene na farmi",`${esc(st.naziv||"")} · spisak od ${esc(dmy(A.d))} prema spisku od ${esc(dmy(dB))}`)+`<style>.izdv{display:flex;gap:18px;flex-wrap:wrap;align-items:flex-start}.izdv table,.izus{width:auto!important;min-width:220px}</style>`+t.join("")+"</div>"}
document.addEventListener("change",e=>{if(e.target.id==="prA"||e.target.id==="prB"){PRF[e.target.id==="prA"?"a":"b"]=e.target.value;render()}});
