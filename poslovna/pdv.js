/* Greenlab · Poslovna baza · 🧾 PDV po kvartalima (12.12.2026, Vladimir)
   Greenlab plaća PDV tromesečno; rok = 15. u mesecu posle kvartala.
   Izlazni PDV = izlazne SEF fakture (bez storniranih/odbijenih), ulazni PDV = ulazne SEF fakture + fiskalni računi,
   PDV na uvoz = stavka „carinski PDV“ sa faktura špeditera (Aktiv 5 / Sistem Šped).
   Uplate PDV-a = izvodi NLB, račun 840-0000714112843 (noćno čitanje → poslovna/pdv).
   Projekcija za tekući kvartal: do danas + prosečan dnevni PDV poslednjih 61 dan × preostali dani kvartala. */
(function(){
"use strict";
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const f0=n=>Math.round(n||0).toLocaleString("sr-Latn-RS");
const dIso=d=>d?String(d).slice(0,10).split("-").reverse().join(".")+".":"";
const BAD=/Storno|Cancel|Reject|Deleted|Mistake/i;
const MES=["jan","feb","mar","apr","maj","jun","jul","avg","sep","okt","nov","dec"];
const P={doc:null,uc:false,god:String(new Date().getFullYear()),q:null,uv:{},uvR:new Set(),vreme:null};
const lista=()=>{try{return(window.GLU&&GLU.lista())||[]}catch(e){return[]}};
const getDb=()=>{try{return typeof db!=="undefined"?db:null}catch(e){return null}};
/* 12.12.2026 Vladimir: podsetnik svaki dan dok se ne plati – akontacija poreza na dobit do 15. u mesecu (plaćao kaznu zbog kašnjenja), PDV do 15. posle kvartala.
   Uplata se prepoznaje iz izvoda (noćno čitanje); dok izvod ne stigne može se ručno potvrditi „Platio sam“ (poslovna/podsetnici). */
const MNZ=["JANUAR","FEBRUAR","MART","APRIL","MAJ","JUN","JUL","AVGUST","SEPTEMBAR","OKTOBAR","NOVEMBAR","DECEMBAR"];
const AKO={racun:"840-0000711211843-73",model:"97",poziv:"8705090000007708072",prim:"Porez na dobit pravnih lica"};
function akMes(u){const t=String(u[3]||"").toUpperCase(),y=String(u[0]).slice(0,4);let m=MNZ.findIndex(n=>new RegExp("\\b"+n+"\\b").test(t));if(m<0){const x=t.match(/\b(\d{1,2})\/(20\d\d)\b/);if(x)return x[2]+"-"+String(+x[1]).padStart(2,"0")}
  return m>=0?y+"-"+String(m+1).padStart(2,"0"):String(u[0]).slice(0,7)}

/* 12.12.2026 Vladimir: plaćanja karticom firme → da li stoji e-faktura na SEF-u. PDV se odbija samo uz e-fakturu (fiskalni račun nije dovoljan).
   Restoran = trošak reprezentacije, PDV se ne odbija. Gorivo: 3 teretna vozila → odbija se uz e-fakturu. Šalje samo Metro – ostale treba tražiti. */
const KSK=/platne kartice|^ATM|^storno|raiffeisen|^RS\d\d /i,
  KRE=/RESTORAN|RESTAURANT|KAFANA|^S?UR |PIKNIK|ZAVICAJ|PAPA JOE|RIBARSKO|MALI RAJ|PANONSKI MORNAR|BANIJA|KUDIN MOST|CARDA|TERASA|SAFRAN|CHATEAU|HELVECIJA|BORIK|PICERIJ|CAFF?E|HOTEL|PIVNIC|GRILL|ROSTILJ|SALON BGD/i,
  KPU=/\bMOL\b|\bOMV\b|LUKOIL|\bNIS\b|PETROL|^BP |GAZPROM|\bEKO\b|AVIA|EUROPA 3M|^TM \d|PUMPA/i;
function kVrsta(t){return KSK.test(t)?"skip":KRE.test(t)?"rest":KPU.test(t)?"gor":"ost"}
function kartice(od,kraj){if(!P.doc||!P.doc.kartice)return null;const UL=lista().filter(d=>d.vrsta==="ulazni"&&d.status==="ok"&&!BAD.test(d.sefStatus||"")),iskor=new Set();
  return P.doc.kartice.filter(k=>k[0]>=od&&k[0]<=kraj).map(k=>{const v=kVrsta(k[2]);let ef=null;if(v!=="skip"&&v!=="rest"){const t=new Date(k[0]).getTime();
    ef=UL.find(d=>!iskor.has(d.id)&&Math.abs((+d.iznos||0)-k[1])<=1&&(()=>{const x=(new Date(String(d.datum).slice(0,10)).getTime()-t)/864e5;return x>=-5&&x<=20})())||null;if(ef)iskor.add(ef.id)}
    return {dat:k[0],iz:k[1],t:k[2],v,ef,pdv:Math.round(k[1]/6)}})}
function kartHtml(S){const L=kartice(S.od,S.kraj);if(!L)return "";const VN={gor:"⛽ Gorivo",ost:"🛒 Ostalo",rest:"🍽 Restoran",skip:"🏦 Banka/bankomat"};
  const g=v=>L.filter(x=>x.v===v),sum=(A,f)=>A.reduce((a,x)=>a+f(x),0),bez=L.filter(x=>(x.v==="gor"||x.v==="ost")&&!x.ef),sa=L.filter(x=>x.ef);
  const pl=(n,A,b,c)=>'<div style="border-left-color:'+c+'"><span>'+n+'</span><b>'+f0(sum(A,x=>x.iz))+'</b><small>'+A.length+' plaćanja'+(b?' · '+b:'')+'</small></div>';
  const tr=x=>'<tr><td>'+dIso(x.dat)+'</td><td>'+esc(x.t)+'</td><td>'+VN[x.v]+'</td><td class="r">'+f0(x.iz)+'</td><td class="r">'+(x.v==="gor"||x.v==="ost"?(x.ef?'':'<b>'+f0(x.pdv)+'</b>'):'–')+'</td><td>'+(x.ef?'✓ e-faktura '+esc(kratko(x.ef.partner||x.ef.ime||"")):x.v==="rest"?'trošak – PDV se ne odbija':x.v==="skip"?'nije nabavka':'<b style="color:#c8102e">⚠ tražiti e-fakturu</b>')+'</td></tr>';
  return '<div style="border:1.5px solid #ddd;border-left:5px solid #c8102e;border-radius:10px;padding:8px 10px;margin-bottom:10px;background:#fff;color:#111"><b>Plaćanja karticom firme Q'+(S.i+1)+' – e-fakture</b> · PDV se odbija samo uz e-fakturu sa SEF-a, fiskalni račun nije dovoljan'+
   '<div class="pdv-z" style="margin-top:6px">'+pl("⚠ Bez e-fakture (gorivo + ostalo)",bez,'mogući PDV <b>'+f0(sum(bez,x=>x.pdv))+'</b>',"#c8102e")+pl("✓ Sa e-fakturom",sa,"","#2e7d32")+pl("🍽 Restorani (trošak)",g("rest"),"PDV se ne odbija","#888")+pl("⛽ Gorivo – teretna vozila",g("gor"),"odbija se uz e-fakturu","#b45309")+'</div>'+
   (L.filter(x=>x.v!=="skip").length?'<details'+(bez.length?' open':'')+' style="margin-top:6px"><summary><b>Spisak plaćanja ('+L.filter(x=>x.v!=="skip").length+')</b></summary><div style="overflow-x:auto"><table class="gt pdv-t"><thead><tr><th>Datum</th><th>Prodavac</th><th>Vrsta</th><th class="r">Iznos</th><th class="r">PDV bez e-fakt.</th><th>Stanje</th></tr></thead><tbody>'+
    [...bez,...sa,...g("rest")].sort((a,b)=>a.dat<b.dat?1:-1).map(tr).join("")+'</tbody></table></div></details>':'')+
   '<p class="pdv-n">Za svako „⚠ tražiti e-fakturu“: javiti prodavcu PIB 104414747 da fakturu pošalje preko SEF-a. Pumpe (MOL, OMV, NIS, Lukoil) šalju e-fakturu uz flotnu karticu ili registraciju firme. Uparivanje: iznos ±1 din, e-faktura od 5 dana pre do 20 dana posle plaćanja. Mogući PDV ≈ iznos/6 (stopa 20%).</p></div>'}
function kartPods(){const d=new Date(),dan=d.toISOString().slice(0,10),od=new Date(d-40*864e5).toISOString().slice(0,10),do_=new Date(d-5*864e5).toISOString().slice(0,10);
  const L=kartice(od,do_);if(!L)return null;const B=L.filter(x=>(x.v==="gor"||x.v==="ost")&&!x.ef);if(!B.length)return null;
  return {id:"kart",k:"pdv",t:"🧾 Traži e-fakture",v:B.length+" bez e-fakture",s:"mogući PDV ≈ "+f0(B.reduce((a,x)=>a+x.pdv,0))+" din · poslednjih 40 dana",b:"c"}}
function podsetnici(){ucitaj();const L=[],d=new Date(),dan=d.toISOString().slice(0,10),mes=dan.slice(0,7),dd=+dan.slice(8,10);if(!P.doc)return L;
  const A=(P.doc.uplate||[]).filter(u=>u[2]==="porez na dobit"),rc=P.ruc||{},plA=A.some(u=>akMes(u)===mes)||(rc.akontacija||{})[mes];
  if(!plA){const iz=A.length?A[A.length-1][1]:60000,ost=15-dd;L.push({id:"ak",k:"pdv",t:"⏰ Akontacija poreza",v:ost>0?"rok 15. · još "+ost+" d.":ost===0?"DANAS JE ROK!":"KASNI "+(-ost)+" dana",s:f0(iz)+" din za "+MES[+mes.slice(5,7)-1]+" · "+AKO.racun,b:"c",mes,iz,ost})}
  const {Q}=kv(dan.slice(0,4)),{Q:Qp}=kv(String(+dan.slice(0,4)-1));[...Qp,...Q].forEach(q=>{if(q.stanje!=="zavrsen"||q.placeno||q.uplata<=0)return;const kraj=new Date(q.kraj),dani=Math.round((new Date(dan)-kraj)/864e5);if(dani>75)return;
    const k=q.od.slice(0,4)+"-Q"+(q.i+1);if((rc.pdv||{})[k])return;const ost=Math.round((new Date(q.rok)-new Date(dan))/864e5);
    L.push({id:"pdv",k:"pdv",t:"⏰ PDV za Q"+(q.i+1)+" "+q.od.slice(0,4),v:ost>0?"rok "+dIso(q.rok).slice(0,6)+" · još "+ost+" d.":ost===0?"DANAS JE ROK!":"KASNI "+(-ost)+" dana",s:f0(q.uplata)+" din · 840-0000714112843-10",b:"c",kq:k,iz:q.uplata,ost})});
  const kp=kartPods();if(kp)L.push(kp);
  return L}
function rucnoUcitaj(){if(P.rucU)return;P.rucU=true;const D=getDb();if(!D)return;D.doc("poslovna/podsetnici").get().then(x=>{P.ruc=x.exists?x.data():{};crtaj()}).catch(()=>{P.ruc={}})}
function platio(vrsta,kljuc){const D=getDb();if(!D)return;if(!confirm("Potvrđujete da je uplaćeno? Podsetnik će nestati (proveriće se i kroz izvod)."))return;const o={};o[vrsta]={};o[vrsta][kljuc]=new Date().toISOString().slice(0,10);
  D.doc("poslovna/podsetnici").set(o,{merge:true}).then(()=>{P.ruc=P.ruc||{};P.ruc[vrsta]=Object.assign({},P.ruc[vrsta]||{},o[vrsta]);crtaj()}).catch(x=>alert("Nije sačuvano: "+(x.code||x.message)))}
function ucitaj(){rucnoUcitaj();if(P.uc)return;P.uc=true;const D=getDb();if(!D)return;D.doc("poslovna/pdv").get().then(x=>{P.doc=x.exists?x.data():null;crtaj()}).catch(()=>{})}
const spediter=d=>d.vrsta==="ulazni"&&/AKTIV\s*5|SISTEM\s*[SŠ]PED/i.test((d.partner||"")+" "+(d.ime||""));
function uvoz(d){if(d.id in P.uv)return P.uv[d.id];if(!P.uvR.has(d.id)){P.uvR.add(d.id);const D=getDb();if(D)D.doc("unosDetalji/"+d.id).get().then(x=>{let v=0;try{const T=x.exists?JSON.parse(x.data().tabela||"null"):null;(T&&T.redovi||[]).forEach(q=>{if(/carinski\s*pdv|pdv\s*iz\s*obra[čc]una?\s*carinsk/i.test(String(q[0])))v+=+q[4]||0})}catch(e){}P.uv[d.id]=v;crtaj()}).catch(()=>{P.uv[d.id]=0})}return 0}
/* grupe ulaznog (odbitnog) PDV-a – po dobavljaču */
const GU=[["Uvoz robe – PDV plaćen na carini",null],["Sačma za MA KO",/DUNAVKA/i],["Gorivo",/KNEZ\s*PETROL|NIS\b|LUKOIL|OMV|MOL\b/i],["Tečni azot",/MESSER/i],["Seme – domaći dobavljači",/SEMEX|INSTITUT ZA STO[ČC]ARSTVO|GENETSK/i],
 ["Analize i genomski testovi (VSI, NIVS)",/NAU[ČC]NI INSTITUT|LABORATOR|\bVSI\b|SPECIJALISTI[ČC]KI INSTITUT|VETERINARSKI INSTITUT/i],["Špediteri, kuriri, transport",/AKTIV\s*5|SISTEM\s*[SŠ]PED|AKS|DHL|KURIR|PO[ŠS]TA|FEDEX|FLYING/i],["Telefon i internet",/\bA1\b|YETTEL|TELEKOM|\bMTS\b|SBB/i],
 ["Knjigovodstvo i konsalting",/GOODWILL|KNJIGOVOD|KONSALT|NEGOSAVA/i],["Oprema, kancelarija, štampa",/LAPTOP|METRO|MINI-BOJ|KANJEVAC|GRAFI|RAKI[ĆC] PLAST|KERECKI|VANAS/i],["Poslovni prostor",/ENERGOPROJEKT/i],["(rezervisano)",null],["Ostali dobavljači",null]];
const KR=[[/SEMEX/i,"Semex"],[/INSTITUT ZA STO/i,"Institut za stočarstvo"],[/NAU[ČC]NI INSTITUT/i,"NIVS Novi Sad"],[/\bVSI\b|VETERINARSKI INSTITUT|SPECIJALISTI[ČC]KI INSTITUT/i,"VSI Kraljevo"],[/KNEZ PETROL/i,"Knez Petrol"],[/DUNAVKA/i,"Dunavka"],[/MESSER/i,"Messer"],[/AKS/i,"AKS"],[/DHL/i,"DHL"],[/\bA1\b/i,"A1"],[/YETTEL/i,"Yettel"],[/GOODWILL/i,"Goodwill (knjigovođa)"],[/NEGOSAVA/i,"Prevent Pro"],[/ENERGOPROJEKT/i,"Energoprojekt"],[/LAPTOP/i,"Laptop centar"],[/METRO/i,"Metro"],[/MINI-BOJ/i,"Mini-Boj"],[/RAKI[ĆC]/i,"Rakić plast"],[/KERECKI/i,"Kerecki"],[/VANAS/i,"Vanas"],[/KANJEVAC/i,"Duga (štampa)"],[/AKTIV/i,"Aktiv 5"],[/SISTEM/i,"Sistem Šped"]];
const kratko=n=>{const k=KR.find(x=>x[0].test(n||""));return k?k[1]:kratko0(n)};
const kratko0=n=>String(n||"?").replace(/DRUŠTVO ZA PROIZVODNJU[^A-Z]*PROMET I USLUGE\s*/i,"").replace(/PREDUZE[ĆC]E ZA PROIZVODNJU,?\s*TRGOVINU I USLUGE\s*/i,"").replace(/\b(DOO|D\.O\.O\.|AD|A\.D\.|BEOGRAD.*|ZEMUN.*)$/i,"").trim().slice(0,22);
function ulGrupe(god,q){const od=god+"-"+String(q*3+1).padStart(2,"0"),do_=god+"-"+String(q*3+3).padStart(2,"0"),G=GU.map(g=>({n:g[0],p:0,k:0,d:new Set()}));
  lista().forEach(d=>{if(d.status!=="ok"||BAD.test(d.sefStatus||"")||(d.valuta||"RSD")!=="RSD")return;const m=String(d.datum||"").slice(0,7);if(m<od||m>do_)return;
    if(d.vrsta==="fiskalni")return;/* fiskalni isečak nije osnov za odbitak PDV-a */if(d.vrsta!=="ulazni")return;const ime=(d.partner||d.ime||"");
    if(spediter(d)){const v=uvoz(d);if(v){G[0].p+=v;G[0].k++;G[0].d.add(kratko(ime))}}
    if(!(+d.pdv))return;let i=GU.findIndex(g=>g[1]&&g[1].test(ime));if(i<0)i=12;G[i].p+=+d.pdv||0;G[i].k++;G[i].d.add(kratko(ime))});
  return G.filter(g=>Math.round(g.p))}
function racun(god){const L=lista().filter(d=>d.status==="ok"&&!BAD.test(d.sefStatus||"")&&(d.valuta||"RSD")==="RSD"&&String(d.datum||"").startsWith(god));
  const M=Array.from({length:12},()=>({iz:0,ul:0,uv:0})),dn={};let fali=0;
  for(const d of L){const m=+String(d.datum).slice(5,7)-1,p=+d.pdv||0,k=String(d.datum).slice(0,10);dn[k]=dn[k]||{iz:0,ul:0,uv:0};
    if(d.vrsta==="izlazni"){M[m].iz+=p;dn[k].iz+=p}
    else if(d.vrsta==="ulazni"){M[m].ul+=p;dn[k].ul+=p;if(spediter(d)){if(!(d.id in P.uv))fali++;const v=uvoz(d);M[m].uv+=v;dn[k].uv+=v}}}
  return {M,dn,fali}}
function kv(god){const {M,dn,fali}=racun(god),dan=new Date().toISOString().slice(0,10),U=(P.doc&&P.doc.uplate||[]).filter(u=>u[2]==="PDV");
  return {fali,dn,Q:[0,1,2,3].map(i=>{const m=M.slice(i*3,i*3+3),s=k=>m.reduce((a,x)=>a+x[k],0),od=god+"-"+String(i*3+1).padStart(2,"0")+"-01",kraj=new Date(Date.UTC(+god,i*3+3,0)).toISOString().slice(0,10);
    const rok=(i===3?(+god+1)+"-01":god+"-"+String(i*3+4).padStart(2,"0"))+"-15",doPl=(i===3?(+god+1)+"-03":god+"-"+String(i*3+6).padStart(2,"0"))+"-01";
    const upl=U.filter(u=>u[0]>kraj&&u[0]<doPl),q={i,od,kraj,rok,iz:s("iz"),ul:s("ul"),uv:s("uv"),M:m,upl,placeno:upl.reduce((a,u)=>a+u[1],0)};q.za=q.iz-q.ul-q.uv;
    q.stanje=dan<od?"buduci":dan<=kraj?"tekuci":"zavrsen";
    if(q.stanje==="tekuci"){const d0=new Date(Date.now()-60*864e5).toISOString().slice(0,10);let r={iz:0,ul:0,uv:0};for(const k in dn)if(k>=d0&&k<=dan){r.iz+=dn[k].iz;r.ul+=dn[k].ul;r.uv+=dn[k].uv}
      const ost=Math.max(0,Math.round((new Date(kraj)-new Date(dan))/864e5));q.ost=ost;q.pr={iz:q.iz+r.iz/61*ost,ul:q.ul+r.ul/61*ost,uv:q.uv+r.uv/61*ost};q.pr.za=q.pr.iz-q.pr.ul-q.pr.uv}
    return q}).reduce((A,q)=>{const c=A.length?A[A.length-1].dalje:0;q.prenos=c;q.zaUk=q.za+c;q.uplata=Math.max(0,q.zaUk);q.dalje=q.stanje==="buduci"?c:Math.min(0,q.zaUk);if(q.pr){q.pr.zaUk=q.pr.za+c;q.pr.uplata=Math.max(0,q.pr.zaUk)}A.push(q);return A},[])}}
const CSS=`<style>#plInfo .pdv-t td,#plInfo .pdv-t th{white-space:nowrap;color:#111}#plInfo .pdv-t .r{text-align:right}#plInfo .pdv-t tr.cr td{background:#fdecec}#plInfo .pdv-t tr.tk td{background:#fff7e0}#plInfo .pdv-t tr.pr td{background:#fffbeb;font-style:italic}
#plInfo .pdv-z{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin-bottom:10px}#plInfo .pdv-z div{border:1.5px solid #ddd;border-left:5px solid #1e3a8a;border-radius:10px;padding:8px 10px;background:#fff;color:#111}
#plInfo .pdv-z span{display:block;font-size:.78rem;color:#111}#plInfo .pdv-z b{display:block;font-size:1.25rem;color:#111}#plInfo .pdv-z small{color:#111;font-size:.74rem}#plInfo .pdv-n{font-size:.8rem;color:#111;margin:6px 0 0}</style>`;
/* grafikon: kumulativno kroz kvartal – ukupni PDV, odbitni PDV, PDV za uplatu (+ projekcija isprekidano) */
function graf(q,dn){const D=[],t0=new Date(q.od+"T00:00:00Z"),t1=new Date(q.kraj+"T00:00:00Z"),dan=new Date().toISOString().slice(0,10);let a={iz:0,od:0};
  for(let t=new Date(t0);t<=t1;t.setUTCDate(t.getUTCDate()+1)){const k=t.toISOString().slice(0,10);if(k>dan)break;const x=dn[k];if(x){a.iz+=x.iz;a.od+=x.ul+x.uv}D.push([k,a.iz,a.od,a.iz-a.od])}
  if(!D.length)return"";const N=Math.round((t1-t0)/864e5)+1,W=760,H=200,L=70,R=12,T=12,B=24,pr=q.pr,mx=Math.max(1,...D.map(r=>r[1]),pr?pr.iz:0),mn=Math.min(0,...D.map(r=>r[3]));
  const X=i=>L+(W-L-R)*i/(N-1),Y=v=>T+(H-T-B)*(1-(v-mn)/(mx-mn)),pl=(k,c)=>'<polyline fill="none" stroke="'+c+'" stroke-width="2.5" points="'+D.map((r,i)=>X(i).toFixed(1)+","+Y(r[k]).toFixed(1)).join(" ")+'"/>';
  const n=D.length-1,last=D[n];let g="";for(let j=0;j<=4;j++){const v=mn+(mx-mn)*j/4;g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#e5e7eb"/><text x="'+(L-6)+'" y="'+(Y(v)+4)+'" text-anchor="end" font-size="11" fill="#111">'+(v/1e6).toFixed(2).replace(".",",")+' M</text>'}
  for(let m=0;m<3;m++){const d=Math.round((Date.UTC(+q.od.slice(0,4),+q.od.slice(5,7)-1+m,1)-t0)/864e5);g+='<line x1="'+X(d)+'" x2="'+X(d)+'" y1="'+T+'" y2="'+(H-B)+'" stroke="#d1d5db" stroke-dasharray="3 3"/><text x="'+(X(d)+4)+'" y="'+(H-8)+'" font-size="11" fill="#111">'+MES[+q.od.slice(5,7)-1+m]+'</text>'}
  const pj=pr?[[1,pr.iz,"#1e3a8a"],[2,pr.ul+pr.uv,"#2e7d32"],[3,pr.za,"#c8102e"]].map(([k,v,c])=>'<line x1="'+X(n)+'" y1="'+Y(last[k])+'" x2="'+X(N-1)+'" y2="'+Y(v)+'" stroke="'+c+'" stroke-width="2" stroke-dasharray="6 4"/>').join(""):"";
  return '<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Kretanje PDV-a kroz kvartal">'+g+pl(1,"#1e3a8a")+pl(2,"#2e7d32")+pl(3,"#c8102e")+pj+'<circle cx="'+X(n)+'" cy="'+Y(last[3])+'" r="4" fill="#c8102e"/></svg>'+
   '<div style="font-size:.8rem;color:#111;display:flex;gap:14px;flex-wrap:wrap"><span><b style="color:#1e3a8a">━</b> ukupni PDV</span><span><b style="color:#2e7d32">━</b> odbitni PDV</span><span><b style="color:#c8102e">━</b> PDV za uplatu</span>'+(pr?'<span>- - - projekcija do '+dIso(q.kraj)+'</span>':'')+'</div>'}
function html(){ucitaj();P.vreme=new Date();const god=P.god,{Q,fali,dn}=kv(god),dan=new Date().toISOString().slice(0,10),T=Q.find(q=>q.stanje==="tekuci");
  const S=Q[P.q!=null?P.q:T?T.i:Q.filter(q=>q.stanje==="zavrsen").length-1]||Q[0],imaD=!!P.doc,od=q=>q.ul+q.uv;
  const nepl=imaD?Q.filter(q=>q.stanje==="zavrsen"&&q.rok<dan&&!q.placeno&&q.uplata>0):[],plG=Q.reduce((a,q)=>a+q.placeno,0);
  const cips='<div style="display:flex;gap:6px;align-items:center;margin-bottom:8px;flex-wrap:wrap"><b style="color:#111">Kvartal:</b>'+Q.map(q=>'<button type="button" class="u-b'+(q===S?' pri':'')+'" data-pdvq="'+q.i+'">Q'+(q.i+1)+(q.stanje==="tekuci"?' • u toku':'')+'</button>').join("")+'<select data-pdv="god" aria-label="Godina">'+[...new Set(lista().map(d=>String(d.datum||"").slice(0,4)).filter(y=>/^20\d\d$/.test(y)))].sort().map(y=>'<option'+(y===god?' selected':'')+'>'+y+'</option>').join("")+'</select><span style="margin-left:auto;font-size:.78rem;color:#111">osveženo '+P.vreme.toLocaleTimeString("sr-Latn-RS",{hour:"2-digit",minute:"2-digit"})+' · menja se čim stigne nova faktura</span></div>';
  const zag='<div class="pdv-z"><div><span>Ukupni PDV (obračunati) Q'+(S.i+1)+'</span><b>'+f0(S.iz)+'</b><small>iz izlaznih faktura</small></div>'+
   '<div style="border-left-color:#2e7d32"><span>Odbitni PDV Q'+(S.i+1)+'</span><b>'+f0(od(S))+'</b><small>ulazne '+f0(S.ul)+' + uvoz '+f0(S.uv)+'</small></div>'+
   '<div style="border-left-color:#c8102e;background:#fff5f5"><span>PDV za uplatu Q'+(S.i+1)+(S.stanje==="tekuci"?' – do danas':'')+'</span><b>'+f0(S.uplata)+' din</b><small>'+(S.pr?'projekcija do '+dIso(S.kraj)+' <b>'+f0(S.pr.uplata)+' din</b>':S.placeno?'plaćeno '+f0(S.placeno)+' ('+S.upl.map(u=>dIso(u[0])).join(", ")+')':'rok '+dIso(S.rok))+'</small></div>'+
   (S.prenos?'<div style="border-left-color:#2e7d32"><span>Preneti višak PDV-a iz Q'+(S.i)+'</span><b>'+f0(-S.prenos)+' din</b><small>umanjuje uplatu · za uplatu '+(S.pr?'(projekcija)':'')+': <b>'+f0(S.pr?S.pr.uplata:S.uplata)+' din</b></small></div>':"")+'<div style="border-left-color:#b45309"><span>Rok prijave i uplate</span><b>'+dIso(S.rok)+'</b><small>uplaćeno PDV '+god+': '+f0(plG)+(P.doc?' (izvodi do '+dIso(P.doc.izvodiDo)+')':'')+'</small></div></div>';
  const upoz=nepl.map(q=>'<div style="border:2px solid #c8102e;background:#fdecec;border-radius:8px;padding:6px 10px;margin-bottom:8px;color:#111"><b>⚠ Q'+(q.i+1)+' '+god+': uplata PDV-a nije nađena u izvodima</b> – PDV za uplatu '+f0(q.za)+' din, rok je bio '+dIso(q.rok)+' Proverite da li je plaćeno sa drugog računa ili kompenzacijom.</div>').join("");
  const red=q=>{const st=q.stanje==="buduci"?"–":q.stanje==="tekuci"?"u toku":q.placeno?"✓ plaćen":!imaD?"…":q.rok<dan&&q.uplata>0?"⚠ nije nađena uplata":q.uplata>0?"za uplatu":"višak → Q"+(q.i===3?"1":q.i+2);
    const cls=q.stanje==="tekuci"?"tk":imaD&&q.stanje==="zavrsen"&&!q.placeno&&q.rok<dan&&q.za>0?"cr":"";
    return '<tr class="'+cls+'"><td><b>Q'+(q.i+1)+'</b> '+MES[q.i*3]+'–'+MES[q.i*3+2]+'</td><td class="r">'+f0(q.iz)+'</td><td class="r">'+f0(od(q))+'</td><td class="r">'+f0(q.za)+'</td><td class="r">'+(q.prenos?f0(q.prenos):"–")+'</td><td class="r"><b>'+(q.stanje==="buduci"?"–":f0(q.uplata))+'</b></td><td class="r" title="'+esc(q.upl.map(u=>dIso(u[0])).join(", "))+'">'+(q.placeno?f0(q.placeno)+' <small>'+q.upl.map(u=>dIso(u[0]).slice(0,6)).join(", ")+'</small>':"–")+'</td><td class="r">'+(q.placeno?f0(q.placeno-q.uplata):"–")+'</td><td>'+dIso(q.rok)+'</td><td><b>'+st+'</b></td></tr>'+
     (q.pr?'<tr class="pr"><td>Q'+(q.i+1)+' projekcija</td><td class="r">'+f0(q.pr.iz)+'</td><td class="r">'+f0(q.pr.ul+q.pr.uv)+'</td><td class="r">'+f0(q.pr.za)+'</td><td class="r">'+(q.prenos?f0(q.prenos):"–")+'</td><td class="r"><b>'+f0(q.pr.uplata)+'</b></td><td></td><td></td><td>'+dIso(q.rok)+'</td><td>projekcija</td></tr>':"")};
  const mes=Q.flatMap(q=>q.M.map((m,k)=>({m,n:q.i*3+k}))).filter(x=>x.m.iz||x.m.ul||x.m.uv);
  const ob=(()=>{const UG=ulGrupe(god,S.i),IG=(P.doc&&P.doc.izlazniGrupe||{})[god+"-Q"+(S.i+1)]||[],sU=UG.reduce((a,g)=>a+g.p,0),sI=IG.reduce((a,g)=>a+g[3],0),ost=S.iz-sI,pq=Q[S.i-1];
   const lv='<table class="gt pdv-t"><thead><tr><th>Ulazni (odbitni) PDV – grupa</th><th>Dobavljači</th><th class="r">PDV</th></tr></thead><tbody>'+UG.map(g=>'<tr><td>'+esc(g.n)+'</td><td style="max-width:190px;overflow:hidden;text-overflow:ellipsis" title="'+esc([...g.d].join(", "))+'">'+esc([...g.d].join(", ")||(g.k+" računa"))+'</td><td class="r">'+f0(g.p)+'</td></tr>').join("")+'<tr style="border-top:2px solid #111"><td colspan="2"><b>Ukupno ulazni PDV</b></td><td class="r"><b>'+f0(sU)+'</b></td></tr></tbody></table>';
   const dv='<table class="gt pdv-t"><thead><tr><th>Izlazni PDV – grupa robe</th><th class="r">Stopa</th><th class="r">Osnovica</th><th class="r">PDV</th></tr></thead><tbody>'+IG.map(g=>'<tr><td>'+esc(g[0])+'</td><td class="r">'+g[2]+' %</td><td class="r">'+f0(g[1])+'</td><td class="r">'+f0(g[3])+'</td></tr>').join("")+
     (Math.abs(ost)>=1?'<tr><td colspan="3">'+(IG.length?'Fakture posle '+dIso(P.doc.izlazniDo)+' (razvrstavaju se noću) i zaokruživanje':'Izlazne fakture (grupe se računaju noću)')+'</td><td class="r">'+f0(ost)+'</td></tr>':'')+'<tr style="border-top:2px solid #111"><td colspan="3"><b>Ukupno izlazni PDV</b></td><td class="r"><b>'+f0(S.iz)+'</b></td></tr></tbody></table>';
   const z=(t,v,b,c)=>'<tr'+(c?' style="background:'+c+'"':'')+'><td>'+t+'</td><td class="r">'+(b?'<b>'+f0(v)+'</b>':f0(v))+'</td></tr>';
   const zb='<table class="gt pdv-t" style="max-width:640px"><tbody>'+z("Izlazni PDV (sa naših faktura)",S.iz)+z("− Ulazni PDV (odbitni)",-sU)+z("= <b>PDV za uplatu "+(S.stanje==="tekuci"?"do danas":"za Q"+(S.i+1))+"</b>",S.iz-sU,1,"#fff5f5")+
     (S.pr?z("+ projekcija izlaznog PDV-a do "+dIso(S.kraj)+" (još "+S.ost+" dana)",S.pr.iz-S.iz)+z("− projekcija ulaznog PDV-a do "+dIso(S.kraj),-(S.pr.ul+S.pr.uv-S.ul-S.uv))+z("= <b>Projekcija PDV-a za uplatu za Q"+(S.i+1)+"</b>",S.pr.za,1,"#fdecec"):"")+
     (S.prenos?z("− preneti višak PDV-a iz Q"+S.i+" (povraćaj se ne traži)",S.prenos):"")+z("= <b>Za uplatu do "+dIso(S.rok)+(S.pr?" (projekcija)":"")+"</b>",S.pr?S.pr.uplata:S.uplata,1,"#fdecec")+((S.pr?S.pr.zaUk:S.zaUk)<0?z("višak se prenosi u sledeći kvartal",S.pr?S.pr.zaUk:S.zaUk):"")+'</tbody></table>';
   return '<div style="border:1.5px solid #ddd;border-radius:10px;padding:8px 10px;margin-bottom:10px;background:#fff"><b style="color:#111;display:block;margin-bottom:6px">Obračun PDV-a za Q'+(S.i+1)+' '+god+'</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start">'+lv+dv+'</div><div style="margin-top:10px">'+zb+'</div>'+
    '<p class="pdv-n">Ulazni PDV se odbija samo sa faktura koje nisu odbijene ni stornirane. Projekcija: prosek poslednja 2 meseca (dnevno) × preostali dani kvartala. '+(Math.abs(sU-(S.ul+S.uv))>1?'Napomena: zbir grupa se razlikuje od odbitnog PDV-a za '+f0(sU-(S.ul+S.uv))+' (fiskalni računi u stranoj valuti).':'')+'</p></div>'})();
  const ak=(()=>{const A=(P.doc&&P.doc.uplate||[]).filter(u=>u[2]==="porez na dobit"&&String(u[0]).startsWith(god));if(!A.length)return"";const sA=A.reduce((a,u)=>a+u[1],0);
    return '<div style="border:1.5px solid #ddd;border-left:5px solid #b45309;border-radius:10px;padding:8px 10px;margin-bottom:10px;background:#fff;color:#111"><b>Akontacije poreza na dobit '+god+'</b> – nisu PDV, plaćaju se mesečno (račun 840-0000711211843)<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">'+
     A.map(u=>{const km=akMes(u),kasno=String(u[0]).slice(0,7)===km&&+String(u[0]).slice(8,10)>15;return '<span style="border:1px solid '+(kasno?'#c8102e':'#ddd')+';border-radius:6px;padding:2px 8px;white-space:nowrap'+(kasno?';background:#fdecec':'')+'" title="za '+MES[+km.slice(5,7)-1]+'">'+dIso(u[0])+' <b>'+f0(u[1])+'</b>'+(kasno?' ⚠ posle 15.':'')+'</span>'}).join("")+'</div><div style="margin-top:6px">Ukupno '+A.length+' uplata: <b>'+f0(sA)+' din</b> · prosečno '+f0(sA/A.length)+' din</div></div>'})();
  const pod=podsetnici().filter(p=>p.id!=="kart").map(p=>'<div style="border:2px solid #c8102e;background:#fdecec;border-radius:8px;padding:8px 10px;margin-bottom:8px;color:#111;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><b>'+esc(p.id==="ak"?"⏰ Akontacija poreza na dobit za "+MES[+p.mes.slice(5,7)-1]:p.t)+' – '+esc(p.v)+'</b><span>'+(p.id==="ak"?'iznos <b>'+f0(p.iz)+'</b> · račun <b>'+AKO.racun+'</b> · model <b>'+AKO.model+'</b> · poziv na broj <b>'+AKO.poziv+'</b> · primalac '+AKO.prim:'iznos <b>'+f0(p.iz)+'</b> · račun <b>840-0000714112843-10</b> · model 97')+'</span><button class="u-b" style="margin-left:auto" data-pdvpl="'+(p.id==="ak"?"akontacija|"+p.mes:"pdv|"+p.kq)+'">✓ Platio sam</button></div>').join("");
  return CSS+cips+pod+zag+upoz+ob+kartHtml(S)+ak+'<div style="border:1.5px solid #ddd;border-radius:10px;padding:8px 10px;margin-bottom:10px;background:#fff"><b style="color:#111;display:block">Kretanje PDV-a kroz Q'+(S.i+1)+' '+god+'</b>'+graf(S,dn)+'</div>'+
   '<div style="overflow-x:auto"><table class="gt pdv-t"><thead><tr><th>Kvartal</th><th class="r">Ukupni PDV</th><th class="r">Odbitni PDV</th><th class="r">Razlika</th><th class="r">Preneti višak</th><th class="r">Za uplatu</th><th class="r">Plaćeno</th><th class="r">Razlika uplate</th><th>Rok</th><th>Stanje</th></tr></thead><tbody>'+Q.map(red).join("")+'</tbody></table></div>'+
   '<h4 style="margin:12px 0 4px;color:#111">Po mesecima</h4><div style="overflow-x:auto"><table class="gt pdv-t"><thead><tr><th>Mesec</th><th class="r">Ukupni PDV</th><th class="r">Odbitni PDV</th><th class="r">od toga uvoz</th><th class="r">PDV za uplatu</th></tr></thead><tbody>'+mes.map(x=>'<tr><td>'+MES[x.n]+' '+god+'</td><td class="r">'+f0(x.m.iz)+'</td><td class="r">'+f0(x.m.ul+x.m.uv)+'</td><td class="r">'+f0(x.m.uv)+'</td><td class="r"><b>'+f0(x.m.iz-x.m.ul-x.m.uv)+'</b></td></tr>').join("")+'</tbody></table></div>'+
   '<p class="pdv-n">Ukupni PDV = PDV iz izlaznih SEF faktura. Odbitni PDV = ulazne SEF fakture (nisu odbijene ni stornirane) + carinski PDV sa faktura špeditera. Fiskalni isečci nisu osnov za odbitak PDV-a. PDV za uplatu = ukupni − odbitni. Uplate iz izvoda (840-0000714112843). Razlika = plaćeno − izračunato.'+(fali?" Čitam carinski PDV ("+fali+" faktura)…":"")+'</p>'}
function crtaj(){const i=$("#plInfo");if(i&&!i.hidden&&i.dataset.k==="pdv")i.innerHTML=html();document.dispatchEvent(new Event("gl-pdv"))}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-pdvq]");if(b){P.q=+b.dataset.pdvq;crtaj()}const p=e.target.closest&&e.target.closest("[data-pdvpl]");if(p){const [v,k]=p.dataset.pdvpl.split("|");platio(v,k)}});
document.addEventListener("change",e=>{const t=e.target;if(t&&t.dataset&&t.dataset.pdv==="god"){P.god=t.value;P.q=null;crtaj()}});
window.GLPDV={html,crtaj,podsetnici,otvori(){ucitaj()},ploca(){ucitaj();const {Q}=kv(String(new Date().getFullYear())),T=Q.find(q=>q.stanje==="tekuci"),dan=new Date().toISOString().slice(0,10),N=!P.doc?[]:Q.filter(q=>q.stanje==="zavrsen"&&q.rok<dan&&!q.placeno&&q.uplata>0);
  return {T,N,ok:!!P.doc}}};
})();
