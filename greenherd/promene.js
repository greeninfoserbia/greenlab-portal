/* PROMENE NA FARMI (Vladimir, 21.12.2026)
   Svaki novi spisak grla farme (tabela porekla, ghStanja) postaje trenutno stanje. Grlo kojeg nema na novom spisku
   dobija oznaku „Nije na farmi“ od datuma tog spiska: izlazi iz planova osemenjavanja, analiza i stanja stada.
   Razlog se upisuje u kartonu (događaj Isključenje). Poređenjem dva spiska pravi se izveštaj „Promene na farmi“. */
let NFC=null,PRF={a:"",b:""};
/* 30.12.2026: više tabela istog datuma (npr. posebno krave i posebno junice) = JEDNO stanje farme – spajaju se, da grla iz jedne tabele ne dobiju „Nije na farmi“ zbog druge */
const nfSp=()=>{if(!NFC||NFC.J!==STJ){const D=new Map();STJ.filter(x=>x.datum&&(x.grla||[]).length).forEach(x=>{const o=D.get(x.datum)||{x,d:x.datum,S:new Set()};x.grla.forEach(g=>{const k=norm(g.id);if(k)o.S.add(k)});D.set(x.datum,o)});const L=[...D.values()].sort((a,b)=>a.d.localeCompare(b.d));NFC={J:STJ,L}}return NFC.L};
/* datum od kog grlo nije na farmi, ili null */
function nfNema(g){const L=nfSp();if(L.length<2)return null;const I=[g.idBroj,g.markica].map(norm).filter(Boolean);if(!I.length)return null;let i=-1;L.forEach((x,j)=>{if(I.some(k=>x.S.has(k)))i=j});
 if(i<0||i===L.length-1)return null;const n=L[i+1];return(EVG[g.id]||[]).some(e=>e.vrsta!=="pocetno"&&e.datum>n.d)?null:n.d}
const prUz=(dat,d)=>dat?razl(d,dat)/30.44:null;
const prPoj=u=>u==null?"nepoznat":u<6?"0–6 meseci":u<12?"6–12 meseci":u<15?"12–15 meseci (pred VO)":u<24?"15–24 meseca":"preko 24 meseca";
const PR_POJ=["0–6 meseci","6–12 meseci","12–15 meseci (pred VO)","15–24 meseca","preko 24 meseca","nepoznat"];
/* KRETANJE IZMEĐU FARMI (Vladimir 21.12.2026): kod farmi istog vlasnika uvek se po broju markice proverava
   da li je grlo prešlo sa jedne farme na drugu. Spiskovi druge farme čitaju se jednom, kad se izveštaj otvori. */
const PR_GRUPE=[["topola-delta","petrovic-salas"]];let PRSJ={};
function prSestre(){const g=PR_GRUPE.find(x=>x.includes(SID));if(!g)return[];
 return g.filter(i=>i!==SID).map(i=>{if(!(i in PRSJ)){PRSJ[i]=null;try{db.collection("ghStanja").where("stadoId","==",i).get().then(s=>{PRSJ[i]=s.docs.map(d=>d.data());if(IZV==="prom")render()}).catch(()=>{PRSJ[i]="x";if(IZV==="prom")render()})}catch(e){PRSJ[i]="x"}}
  const s=STADA.find(x=>x.id===i)||{};return{id:i,naziv:s.naziv||i,L:PRSJ[i]}})}
function prIzv(){const st=STADA.find(s=>s.id===SID)||{},L=nfSp(),dan=danas();
 if(L.length>=2&&(!L.some(x=>x.d===PRF.a)||!L.some(x=>x.d===PRF.b)||PRF.a>=PRF.b)){PRF.a=L[L.length-2].d;PRF.b=L[L.length-1].d}
 const vrh=`<div class="card nopr"><div class="bar"><button class="btn" data-act="izback">‹ Svi izveštaji</button>${L.length>=2?`<span>Stari spisak</span><select id="prA">${L.map(x=>`<option value="${x.d}"${x.d===PRF.a?" selected":""}>${esc(dmy(x.d))}</option>`).join("")}</select><span>Novi spisak</span><select id="prB">${L.map(x=>`<option value="${x.d}"${x.d===PRF.b?" selected":""}>${esc(dmy(x.d))}</option>`).join("")}</select>`:""}<span class="sp"></span><button class="btn pri" data-act="izprint">Štampa / PDF</button></div></div>`;
 if(L.length<2)return vrh+zagDok(st,"Promene na farmi",esc(st.naziv||""))+`<p>Za ovaj izveštaj su potrebna bar dva spiska grla farme (tabela porekla). ${L.length?`Sada postoji samo spisak od ${esc(dmy(L[0].d))}.`:"Za ovo stado još nema nijednog spiska."} Kada stigne nova tabela i bude uneta, izveštaj se pravi sam.</p></div>`;
  const A=L.find(x=>x.d===PRF.a),B=L.find(x=>x.d===PRF.b),dB=B.d,ix=new Map();G.forEach(g=>[g.idBroj,g.markica].forEach(k=>{k=norm(k);if(k&&!ix.has(k))ix.set(k,g)}));
 const AG=A.x.grla,BG=B.x.grla,BM=new Map(BG.map(e=>[norm(e.id),e])),AS=A.S;
 const jun=e=>/junica/i.test(e.kat||""),god=n=>n+" "+F0(n,"grlo","grla","grla");
 const OT=AG.filter(e=>!BM.has(norm(e.id))).map(e=>{const g=ix.get(norm(e.id))||null,ev=g&&(EVG[g.id]||[]).find(x=>x.vrsta==="iskljucenje");return{e,g,j:jun(e),u:prUz(e.dat,A.d),r:ev?[(ev.p||{}).nacin,(ev.p||{}).razlog].filter(Boolean).join(", "):""}});
 const SE=prSestre(),SEM=new Map();SE.forEach(s=>Array.isArray(s.L)&&s.L.forEach(x=>(x.grla||[]).forEach(e=>{const k=norm(e.id);if(!k)return;if(!SEM.has(k))SEM.set(k,[]);SEM.get(k).push({s:s.naziv,d:x.datum})})));
 const otisla=e=>(SEM.get(norm(e.id))||[]).filter(y=>y.d>A.d).sort((a,b)=>a.d.localeCompare(b.d))[0],dosla=e=>(SEM.get(norm(e.id))||[]).filter(y=>y.d<=dB).sort((a,b)=>b.d.localeCompare(a.d))[0];
 OT.forEach(x=>{const m=otisla(x.e);if(m){x.pre=m;if(!x.r)x.r="prešla na farmu "+m.s}});
 const NV=BG.filter(e=>!AS.has(norm(e.id))),NSE=NV.map(e=>({e,m:dosla(e)})).filter(x=>x.m),TEL=NV.filter(e=>e.dat&&e.dat>A.d&&!dosla(e)),KAS=NV.filter(e=>!(e.dat&&e.dat>A.d)&&!dosla(e)),OPR=OT.filter(x=>x.pre);
 const OTEL=AG.filter(e=>jun(e)&&BM.has(norm(e.id))&&!jun(BM.get(norm(e.id))));
 const JB=BG.filter(jun).map(e=>({e,g:ix.get(norm(e.id))||null,p:prPoj(prUz(e.dat,dB))}));
 const cnt=(X,f)=>X.reduce((c,x)=>{const k=f(x);c[k]=(c[k]||0)+1;return c},{});
 let sn=0;const H3=t=>`<h3>${++sn}. ${t}</h3>`,OK=OT.filter(x=>!x.j),OJ=OT.filter(x=>x.j);
 const t=[];
 t.push(H3("Ukratko")+`<p>Na spisku od ${esc(dmy(A.d))} bilo je <b>${god(AG.length)}</b>, a na spisku od ${esc(dmy(dB))} ima ih <b>${BG.length}</b>. Za to vreme sa farme je otišlo <b>${god(OT.length)}</b> (${OK.length} ${F0(OK.length,"krava","krave","krava")} i ${OJ.length} ${F0(OJ.length,"junica","junice","junica")}). ${NV.length?`Na spisak je stiglo <b>${NV.length}</b> ${F0(NV.length,"novo grlo","nova grla","novih grla")}, a od toga je ${TEL.length} ${F0(TEL.length,"tele rođeno","teleta rođena","teladi rođeno")} posle prethodnog spiska.`:"<b>Na spisak nije stiglo nijedno novo grlo.</b>"} Otelilo se <b>${OTEL.length}</b> ${F0(OTEL.length,"junica","junice","junica")}.</p>`+
  nrTab(["","Grla"],[["Stari spisak",AG.length],["Otišlo sa farme",OT.length],["Novo na spisku",NV.length],["Novi spisak",BG.length]].map(r=>[r[0],String(r[1])]),"izfm izus"));
 if(SE.length){const nz=SE.map(s=>esc(s.naziv)).join(", "),ucit=SE.some(s=>s.L===null),gr=SE.filter(s=>s.L==="x"),bez=SE.filter(s=>Array.isArray(s.L)&&!s.L.length);
  let h=`<p>Farma ${esc(st.naziv||"")} i ${nz} imaju istog vlasnika. Zato je svako grlo koje je otišlo i svako novo grlo provereno po broju markice i na spiskovima te farme.</p>`;
  if(ucit)h+=`<p>Spiskovi farme ${nz} se učitavaju…</p>`;
  else if(gr.length)h+=`<p class="zn">Spiskovi farme ${gr.map(s=>esc(s.naziv)).join(", ")} nisu dostupni sa ovim nalogom, pa kretanje između farmi nije provereno.</p>`;
  else if(bez.length)h+=`<p class="zn">Za farmu ${bez.map(s=>esc(s.naziv)).join(", ")} još nema nijednog spiska, pa kretanje nije moglo da se proveri.</p>`;
  else{const sp=SE.map(s=>`${esc(s.naziv)}: ${s.L.map(x=>esc(dmy(x.datum))).sort().join(", ")}`).join("; ");
   h+=OPR.length||NSE.length?`<p>Sa ove farme na ${nz} prešlo je <b>${god(OPR.length)}</b>, a sa ${nz} na ovu farmu <b>${god(NSE.length)}</b>. Ta grla nisu gubitak za vlasnika i ne računaju se u izlučenje. Grla koja su došla ne računaju se kao nova telad.</p>`+
    nrTab(["Broj","ID","Kategorija","Rođena","Kretanje","Spisak druge farme"],OPR.map(x=>({g:x.g&&x.g.id,c:[`<b>${esc(x.g?x.g.ib:(x.e.tet||""))}</b>`,esc(x.e.id),x.j?"junica":"krava",esc(dmy(x.e.dat)),"otišla na "+esc(x.pre.s),esc(dmy(x.pre.d))]})).concat(NSE.map(x=>{const g=ix.get(norm(x.e.id));return{g:g&&g.id,c:[`<b>${esc(g?g.ib:(x.e.tet||""))}</b>`,esc(x.e.id),jun(x.e)?"junica":"krava",esc(dmy(x.e.dat)),"došla sa "+esc(x.m.s),esc(dmy(x.m.d))]}})))
    :`<p><b>Nijedno grlo nije prešlo sa jedne farme na drugu.</b> Nijedan broj markice sa ovih spiskova nije pronađen na spiskovima farme ${nz}. Sva grla koja su otišla napustila su oba imanja.</p>`;
   h+=`<p class="izpod">Provereni spiskovi druge farme: ${sp}</p>`}
  t.push(H3("Kretanje između farmi")+h)}
 t.push(prKom({A,dB,AG,BG,BM,OT,OK,OJ,TEL,KAS,OTEL,JB,ix,jun,cnt,H3}));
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
/* KOMENTAR I PREPORUKE (Vladimir 21.12.2026): poslovna zapažanja iz razlike dva spiska. Sve se računa iz samih spiskova i kartona grla. */
function prKom(o){const{A,dB,AG,BG,BM,TEL,KAS,OTEL,JB,ix,jun,cnt,H3}=o,OT=o.OT.filter(x=>!x.pre),OK=o.OK.filter(x=>!x.pre),OJ=o.OJ.filter(x=>!x.pre),npr=o.OT.length-OT.length,god0=n=>n+" "+F0(n,"grlo","grla","grla"),pr=(a,b)=>b?Math.round(a/b*100):0,f1=v=>String(Math.round(v*10)/10).replace(".",","),F=n=>Number(n).toLocaleString("sr-RS");
 const mes=Math.max(.5,razl(dB,A.d)/30.44),god=12/mes,KA=AG.filter(e=>!jun(e)),KB=BG.filter(e=>!jun(e)),ost=KA.filter(e=>BM.has(norm(e.id))),gg=e=>ix.get(norm(e.id))||null;
 const Z=[],P=[];
 /* 1. izlazak krava */
 const sk=pr(OK.length,KA.length),skg=Math.round(sk*god);
 Z.push(`<b>Izlazak krava.</b> Za oko ${Math.round(mes)} meseci farmu je napustilo ${OK.length} od ${KA.length} krava sa starog spiska${npr?` (ne računa${npr===1?" se 1 grlo koje je prešlo":"ju se "+god0(npr)+" koja su prešla"} na drugu farmu istog vlasnika)`:""}, odnosno ${sk}%. Preračunato na godinu, to je oko ${skg}% krava. ${skg>40?"To je visoko. Ovakav tempo zahteva veliki broj junica za zamenu i podiže troškove remonta.":skg>=25?"To je nivo koji stado može da nadoknadi sopstvenim junicama, ako je odgoj junica uredan.":"To je umeren izlazak, pa stado ima prostora za strožu selekciju."}`);
 /* starost i klasa krava koje su otišle */
 const mlade=OK.filter(x=>x.u!=null&&x.u<48).length,mladeU=KA.filter(e=>{const u=prUz(e.dat,A.d);return u!=null&&u<48}).length;
 if(OK.length>=10){const pm=pr(mlade,OK.length),pu=pr(mladeU,KA.length);Z.push(`<b>Starost krava koje su otišle.</b> Mlađih od četiri godine bilo je ${mlade} (${pm}% krava koje su otišle), dok je u stadu takvih krava bilo ${pu}%. ${pm>=pu+10?"Mlade krave odlaze češće nego što bi se očekivalo po njihovom udelu u stadu. Rano izlučenje znači da se trošak odgoja junice ne vraća, pa razloge treba proveriti pre svega (plodnost, vime, noge, posledice teljenja).":pm<=pu-10?"Odlaze uglavnom starije krave, što je očekivan i zdrav obrazac izlučenja.":"Starosna struktura krava koje su otišle odgovara strukturi stada."}`);
  if(pm>=pu+10)P.push("Proveriti razloge izlučenja mladih krava (prva i druga laktacija) i uporediti ih po bikovima i periodu teljenja.")}
 const kl=L=>{const x=L.map(gg).filter(g=>g&&g.klasa);return{n:x.length,d:x.filter(g=>/^I[A]?$/.test(g.klasa)).length}},ko=kl(OK.map(x=>x.e)),kr=kl(ost);
 if(ko.n>=10&&kr.n>=10){const a=pr(ko.d,ko.n),b=pr(kr.d,kr.n);if(Math.abs(a-b)>=8)Z.push(`<b>Klasa krava koje su otišle.</b> Među kravama koje su otišle ${a}% je I ili IA klase, a među kravama koje su ostale ${b}%. ${a>b?"Iz stada odlaze i bolje ocenjene krave, pa izlučenje nije vođeno samo kvalitetom grla.":"Odlaze uglavnom slabije ocenjene krave, što je dobar znak selekcije."}`)}
 const mk=L=>{const x=L.map(gg).map(g=>g&&+g.mlekoPoslLakt).filter(v=>v>0);return{n:x.length,s:x.length?x.reduce((a,b)=>a+b,0)/x.length:0}},mo=mk(OK.map(x=>x.e)),mr=mk(ost);
 if(mo.n>=15&&mr.n>=15){const r=pr(mo.s-mr.s,mr.s);Z.push(`<b>Proizvodnja krava koje su otišle.</b> U poslednjoj laktaciji dale su u proseku ${F(Math.round(mo.s))} kg mleka, a krave koje su ostale ${F(Math.round(mr.s))} kg (${r>0?"+":""}${r}%). ${r<=-8?"Izlučuju se pretežno slabije proizvodne krave, što je ekonomski opravdano.":r>=-3?"Krave koje su otišle nisu bile slabije po mleku od onih koje su ostale. To znači da izlučenje nije bilo po proizvodnji, nego po zdravlju ili plodnosti, i da stado gubi i dobre muzare.":"Krave koje su otišle bile su nešto slabije po mleku, ali razlika nije velika. Glavni razlozi izlučenja su verovatno zdravlje i plodnost."}`);if(r>=-3)P.push("Uvesti upis razloga izlučenja za svako grlo. Kod dobrih muzara koje odlaze to je najvažniji podatak za upravljanje zdravljem stada.")}
 /* bikovi čije ćerke češće odlaze */
 const oc={},oo={};KA.forEach(e=>{const g=gg(e);if(!g||!g.otac)return;oc[g.otac]=(oc[g.otac]||0)+1});OK.forEach(x=>{const g=x.g;if(!g||!g.otac)return;oo[g.otac]=(oo[g.otac]||0)+1});
 const B=Object.keys(oo).filter(b=>oc[b]>=10&&oo[b]>=5&&oo[b]/oc[b]>=1.5*sk/100).sort((a,b)=>oo[b]/oc[b]-oo[a]/oc[a]).slice(0,4);
 if(B.length){Z.push(`<b>Bikovi čije ćerke češće odlaze.</b> ${B.map(b=>`${esc(nzBik(b)||b)}: otišlo ${oo[b]} od ${oc[b]} ćerki (${pr(oo[b],oc[b])}%)`).join("; ")}. Prosek stada je ${sk}%. Ovo još nije dokaz da je bik loš, jer zavisi i od godine i grupe teljenja, ali ove linije treba pratiti.`);P.push("Za bikove čije ćerke natprosečno odlaze pogledati izveštaj „Realni rezultati bikova“ i pre novih narudžbina proveriti zdravstvene osobine (DPR, SCS, Livability).")}
 /* zamena */
 const tok=OK.length,priliv=OTEL.length,bil=priliv-tok;
 Z.push(`<b>Zamena krava junicama.</b> Za isto vreme otelilo se ${priliv} ${F0(priliv,"junica","junice","junica")}, a otišlo je ${tok} ${F0(tok,"krava","krave","krava")}. ${bil>=0?`Junice su nadoknadile izlazak i broj krava je ${KB.length>=KA.length?"porastao":"ostao približno isti"} (${KA.length} → ${KB.length}).`:`Junice nisu nadoknadile izlazak (manjak ${-bil}), pa je broj krava pao sa ${KA.length} na ${KB.length}.`}`);
 const jz=JB.filter(x=>/15–24|preko 24/.test(x.p)).length,potr=Math.round(tok*god);
 Z.push(`<b>Junice za narednu godinu.</b> Na farmi je ${jz} ${F0(jz,"junica starija","junice starije","junica starijih")} od 15 meseci, koje bi trebalo da se otele u narednih godinu dana. Ako krave nastave da odlaze istim tempom, godišnje će trebati oko ${potr} junica za zamenu. ${jz>=potr*1.15?"Junica ima dovoljno, pa postoji višak za prodaju ili za strožu selekciju (genomsko testiranje i izbor najboljih).":jz>=potr*.9?"Junica ima tačno koliko treba, bez rezerve. Svaki gubitak junica sada direktno smanjuje broj krava.":"Junica nema dovoljno da se održi broj krava. Treba smanjiti izlazak krava ili obezbediti junice na drugi način."}${(()=>{const j24=JB.filter(x=>x.p==="preko 24 meseca").length;return j24>JB.length*.2&&jz>=potr*.9?` Ova procena je nesigurna, jer ${j24} od tih junica ima više od 24 meseca i deo njih je verovatno već oteljen. Bez njih ostaje ${jz-j24}, što ${jz-j24>=potr*.9?"je i dalje dovoljno":"nije dovoljno za zamenu"}.`:""})()}`);
 if(jz<potr*.9)P.push("Napraviti plan remonta za narednih 12 meseci (broj junica, prvo teljenje, izlučenje) i proveriti da li se broj krava može održati.");
 /* junice koje su otišle */
 if(OJ.length){const t0=OJ.filter(x=>x.u!=null&&x.u<6).length,t15=OJ.filter(x=>x.u!=null&&x.u>=15).length,ju=AG.filter(jun).length;
  Z.push(`<b>Gubici junica.</b> Otišlo je ${OJ.length} od ${ju} ${F0(ju,"junice","junice","junica")} (${pr(OJ.length,ju)}%). ${t0?`${t0} su bile telad mlađa od šest meseci. `:""}${t15?`${t15} su bile starije od 15 meseci, dakle u fazi kada je odgoj već skoro završen i kada je gubitak najskuplji. `:""}${t15>=OJ.length/2?"Pošto pretežno odlaze starije junice, treba proveriti da li su prodate kao višak ili su izlučene zbog plodnosti.":""}`);
  if(t0>=5)P.push("Pratiti zdravlje i uginuća teladi do šest meseci (pojenje kolostrumom, proliv, pneumonija) i upisivati uzrok.");
  if(t15>=OJ.length/2)P.push("Za junice starije od 15 meseci koje su otišle utvrditi da li su prodate ili izlučene, i ako su izlučene zbog plodnosti, proveriti program osemenjavanja junica.")}
 /* telad */
 if(TEL.length){const mm=cnt(TEL,e=>e.dat.slice(0,7)),K=Object.keys(mm).sort(),pros=TEL.length/Math.max(1,K.length),posl=mm[K[K.length-1]]||0,na100=Math.round(TEL.length*god/Math.max(1,KB.length)*100);
  Z.push(`<b>Nova telad.</b> Upisano je ${TEL.length} ženske teladi, u proseku ${f1(pros)} mesečno, odnosno oko ${na100} ženske teladi godišnje na 100 krava. ${posl<pros*.6?`U poslednjem mesecu (${K[K.length-1].slice(5,7)}.${K[K.length-1].slice(0,4)}.) upisano je samo ${posl}, što verovatno znači da telad sa kraja perioda još nije upisana. `:""}Broj teladi je osnova za remont za dve godine, pa ga treba uporediti sa brojem teljenja.`)}
 else{Z.push(`<b>Nova telad.</b> Na novom spisku nema nijednog teleta rođenog posle starog spiska. Farma ne može da bude bez teljenja ${Math.round(mes)} meseci, pa je jasno da telad nije upisivana u evidenciju. Bez tog podatka nije moguće planirati remont ni pratiti genetski napredak.`);P.push("Hitno sa farmom i matičnom službom dogovoriti redovno upisivanje teladi u evidenciju porekla.")}
 /* junice preko 24 m */
 const j24=JB.filter(x=>x.p==="preko 24 meseca").length;
 if(j24>JB.length*.1)Z.push(`<b>Starije junice.</b> Na spisku je ${j24} junica starijih od 24 meseca (${pr(j24,JB.length)}% svih junica). Kod holštajna prvo teljenje treba da bude oko 24. meseca. Deo tih junica su verovatno krave čije teljenje nije upisano u tabelu farme, a ostale su junice koje kasne sa osemenjavanjem i nose dodatni trošak ishrane bez proizvodnje.`),P.push("Proveriti junice starije od 24 meseca: koje su se otelile (ispraviti evidenciju), koje su steone, a koje nisu ni osemenjene.");
 /* podaci */
 const los=AG.filter(e=>!/^[A-Z]{2}\d{10,11}$/.test(norm(e.id))).length,bez=OT.filter(x=>!x.r).length;
 const dq=[];if(KAS.length)dq.push(`${KAS.length} ${F0(KAS.length,"grlo se","grla se","grla se")} prvi put pojavljuje na spisku iako je rođeno ranije`);if(los)dq.push(`${los} ${F0(los,"grlo ima","grla imaju","grla imaju")} neispravan ušni broj`);if(bez)dq.push(bez===OT.length?`ni za jedno od ${OT.length} grla koja su otišla nije upisan razlog izlaska`:`za ${bez} od ${OT.length} grla koja su otišla nije upisan razlog`);
 if(dq.length){Z.push(`<b>Kvalitet evidencije.</b> ${dq.join(", ")}. Analize u ovom izveštaju zavise od tačnosti spiska, pa ove propuste treba ispraviti sa farmom.`);if(bez)P.push("Od farme tražiti razlog i način izlaska (uginuće, klanje, prodaja za priplod) za svako grlo sa spiska u poslednjem odeljku ovog izveštaja.")}
 return H3("Komentar i ocena")+`<ol class="przk">${Z.map(z=>`<li>${z}</li>`).join("")}</ol>${P.length?H3("Preporuke")+`<ol class="przk">${P.map(p=>`<li>${p}</li>`).join("")}</ol>`:""}<style>.przk li{margin:0 0 7px}</style>`}
document.addEventListener("change",e=>{if(e.target.id==="prA"||e.target.id==="prB"){PRF[e.target.id==="prA"?"a":"b"]=e.target.value;render()}});
