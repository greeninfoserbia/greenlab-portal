/* PROIZVODNI VEK (Vladimir, 20.12.2026): broj meseci u laktaciji, od prvog teljenja. Suvostaj se ne računa.
   Vek teče od datuma rođenja do isključenja, ili do prvog novog spiska stada (ghStanja) na kome grla više nema.
   Grlo koje nije na spisku i dalje se vodi kao živo dok se ne potvrdi suprotno – zaustavlja se samo brojanje.
   Raniji datumi teljenja koji nisu upisani se procenjuju: prvo teljenje sa PV_T1 meseci (krave sa poznatim 1. teljenjem u Topoli: medijana 24,2). Procena nosi oznaku ~. */
const PV_T1=24,PV_M=30.4375;let STJ=[],PVC=null;
const pvSpisak=L=>L.map(x=>({d:x.datum,S:new Set((x.grla||[]).map(g=>norm(g.id)).filter(Boolean))})).filter(x=>x.d&&x.S.size).sort((a,b)=>a.d.localeCompare(b.d));
function pvKraj(g,s){if(s.iskl)return{d:s.iskl.d,zasto:s.iskl.auto?"nije na farmi":"isključena"};const L=PVC.L,I=[g.idBroj,g.markica].map(norm).filter(Boolean);let i=-1;L.forEach((x,j)=>{if(I.some(k=>x.S.has(k)))i=j});
 const n=i>=0&&L[i+1];if(n&&!(EVG[g.id]||[]).some(e=>e.vrsta!=="pocetno"&&e.datum>n.d))return{d:n.d,zasto:"nije na spisku"};return{d:danas(),tece:true}}
/* {ziv: životni vek mes., pv: proizvodni vek mes. (null = nije se telila), pr: procena, kraj, prvo: prvo teljenje} */
function pvek(g){if(!PVC||PVC.G!==G||PVC.D!==D||PVC.J!==STJ||PVC.dan!==danas()||PVC.P!==par().suvo)PVC={G,D,J:STJ,dan:danas(),P:par().suvo,L:pvSpisak(STJ),M:new Map()};let r=PVC.M.get(g.id);if(r)return r;
 const s=stanje(g),kraj=pvKraj(g,s),T=[...new Set((s.tel||[]).filter(t=>t&&t<=kraj.d))].sort(),Z=(EVG[g.id]||[]).filter(e=>e.vrsta==="zasusenje").map(e=>e.datum).sort(),sv=+par().suvo||60;
 r={ziv:g.datumRodjenja&&kraj.d>=g.datumRodjenja?razl(kraj.d,g.datumRodjenja)/PV_M:null,pv:null,pr:false,kraj,prvo:T[0]||null};
 if(T.length){let dana=0;T.forEach((t,i)=>{const sl=T[i+1],z=Z.find(x=>x>=t&&(!sl||x<sl)&&x<=kraj.d);let do_=z||(sl?plus(sl,-sv):kraj.d);if(!z){if(sl)r.pr=true;else if(s.suvo){r.pr=true;if(s.ocek)do_=[plus(s.ocek,-sv),kraj.d].sort()[0]}}dana+=Math.max(0,razl(do_,t))});
  const fali=Math.max(0,(+s.lakt||0)-T.length);if(fali){r.pr=true;const p1=g.datumRodjenja&&plus(g.datumRodjenja,PV_T1*PV_M);if(p1&&p1<T[0]){dana+=Math.max(0,razl(T[0],p1)-fali*sv);r.prvo=null;r.p1=p1}else r.nep=true}
  r.pv=dana/PV_M}
 PVC.M.set(g.id,r);return r}
const pvZ=v=>v==null?null:Math.round(v*10)/10,pvTxt=r=>r.pv==null?"":(r.pr?"~ ":"")+zr(r.pv,1)+" mes.";
const pvKarton=(g,f)=>{const r=pvek(g);return f("Životni vek",r.ziv==null?"":zr(r.ziv,1)+" mes."+(r.kraj.tece?"":" (do "+esc(dmy(r.kraj.d))+", "+r.kraj.zasto+")"))+(r.pv==null?"":f("Proizvodni vek (u laktaciji)",pvTxt(r)+(r.nep?" (najmanje)":"")))};
