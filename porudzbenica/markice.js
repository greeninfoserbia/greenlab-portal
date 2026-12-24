/* GREENLAB · Kartica „Markice“ – program za markice (laser EzCAD) u aplikaciji Kretanje robe.
   Prenet iz lokalnog programa „GREENLAB PROGRAM MARKICE“ (6.12.2026).
   - Baza brojeva = brojevi od Uprave iz kartice Brojevi (kolekcija brojeviFajlovi) + spiskovi klijenata (ubacuju se u Radni fajl).
   - Gotove tabele se čuvaju u kolekciji markiceFajlovi (brojevi + status: pripremljen / na_stampi / odstampan).
   - Tabela za laser se pravi tačno po matricama sa lasera (Excel 97-2003) i preuzima pod stalnim imenom koje EzCAD čita.
   Brojevi se nikad ne računaju – samo prenose (iz baze se vraćaju tačno oni brojevi koji su uvezeni i provereni kontrolnom cifrom). */
"use strict";
/* Strane goveđe markice (Vladimir 23.12.2026): oznaka zemlje umesto RS; brojevi se slažu od pozadi, najviše MK_STR_CIF cifara, ako ih ima manje štampa se koliko ima. Bar kod: 0 + ISO broj zemlje + ceo broj na 12 cifara + kraj. */
const MK_DRZ={DE:"276",AT:"040",HU:"348",CZ:"203",DK:"208",SK:"703",SI:"705",HR:"191",PL:"616",NL:"528",BE:"056",LU:"442",FR:"250",IT:"380",ES:"724",PT:"620",CH:"756",RO:"642",BG:"100",GR:"300",EL:"300",IE:"372",GB:"826",UK:"826",SE:"752",FI:"246",NO:"578",EE:"233",LV:"428",LT:"440",BA:"070",ME:"499",MK:"807"};
const MK_STR_CIF=10;
const mkStrani=x=>{const m=String(x??"").toUpperCase().replace(/[\s\-._\/]+/g,"").match(/^([A-Z]{2})(\d{4,15})$/);return m&&MK_DRZ[m[1]]?m:null};
const mkStrIzT=(z,ceo,bar)=>{const v=String(ceo).slice(2),q=String(bar).slice(4,16).replace(/^0+/,"");return z+(q.length>v.length?q:v)};
const mkSaDrz=k=>mkStrani(k)?String(k):"RS"+k;
const mkGovVr=kraj=>(b,s)=>{if(!MK_DRZ[s])return["RS",b.slice(0,6),b.slice(6),"068800"+b+kraj,"RS"+b];const v=b.slice(-MK_STR_CIF);return[s,v.slice(0,-4)||" ",v.slice(-4),"0"+MK_DRZ[s]+b.slice(-12).padStart(12,"0")+kraj,s+v]};
const MK_TIPOVI=[
 {id:"goveda_stampa",naziv:"Goveda – prvo obeležavanje",vrsta:"Goveda",izvor:"uprava",kontingent:true,poFajlu:500,prefiks:"GOVEDA",ponovi:2,
  fajl:"Goveda_stampa.xls",list:"STAMPA",po:2,pref:"D",cif:10,kol:["DRZ","6","4","BAR","CEO"],vr:b=>["RS",b.slice(0,6),b.slice(6),"068800"+b+"07","RS"+b]},
 {id:"ovce_stampa",naziv:"Ovce – prvo obeležavanje",vrsta:"Ovce",izvor:"uprava",kontingent:true,poFajlu:10000,prefiks:"OVCE",
  fajl:"Ovce_stampa.xls",list:"Sheet1",po:4,mpb:2,pref:"M",kolPref:{CEO:"PAR"},cif:9,kol:["CEO","5","4","BAR"],vr:b=>[b,b.slice(0,5),b.slice(5),"173"+b]}, /* 10.12.2026 Vladimirova tabela koja radi: 4 broja u redu, svaki broj jednom; kolone PAR1_CEO, M1_5, M1_4, M1_BAR … PAR4_CEO, M4_5, M4_4, M4_BAR; slovo I je u kalupu */
 {id:"svinje_stampa",naziv:"Svinje",vrsta:"Svinje",izvor:"uprava",kontingent:true,poFajlu:2000,prefiks:"SVINJE",
  fajl:"Svinje_stampa.xls",list:"STAMPA",po:6,pref:"S",cif:9,kol:["5","4","BAR"],vr:b=>[b.slice(0,5),b.slice(5),b]},
 {id:"svinje_zute",naziv:"Svinje žute – privatna gazdinstva",vrsta:"Svinje",izvor:"uprava",kontingent:true,poFajlu:10000,prefiks:"SVINJE_ZUTE",boja:true,
  fajl:"Svinje_stampa_ZUTE.xls",list:"STAMPA",po:6,pref:"S",cif:9,kol:["5","4","BAR"],vr:b=>[b.slice(0,5),b.slice(5),b]},
 {id:"svinje_bele",naziv:"Svinje bele – farme",vrsta:"Svinje",izvor:"uprava",kontingent:true,poFajlu:10000,prefiks:"SVINJE_BELE",boja:true,
  fajl:"Svinje_stampa_BELE.xls",list:"STAMPA",po:6,pref:"S",cif:9,kol:["5","4","BAR"],vr:b=>[b.slice(0,5),b.slice(5),b]},
 {id:"goveda_duplikati",naziv:"Goveda – duplikati sa II",vrsta:"Duplikati goveda",izvor:"uprava",
  fajl:"Goveda_duplikati.xls",list:"STAMPA",po:2,pref:"D",cif:10,strane:true,kol:["DRZ","6","4","BAR","CEO"],vr:mkGovVr("02")},
 {id:"goveda_duplikati_bez_II",naziv:"Goveda – selekcijske (bez II)",vrsta:"Goveda",izvor:"klijenti",
  fajl:"Goveda_duplikati_bez_II.xls",list:"STAMPA",po:2,pref:"D",cif:10,strane:true,kol:["DRZ","6","4","BAR","CEO"],vr:mkGovVr("07")},
 {id:"ovce_duplikati",naziv:"Ovce – duplikati",vrsta:"Ovce",izvor:"klijenti",
  fajl:"Ovce_duplikati.xls",list:"Sheet1",po:4,pref:"M",kolPref:{CEO:"PAR"},cif:9,slovo:true,kol:["SLOVO","CEO","5","4","BAR"],vr:(b,s)=>[String(s||"I").toUpperCase(),b,b.slice(0,5),b.slice(5),"173"+b]}, /* 13.12.2026 Vladimir: vraćena kolona Mn_SLOVO (slovo iz spiska, podrazumevano I) – EzCAD polje za slovo vezati za M1_SLOVO…M4_SLOVO */ /* 10.12.2026 Vladimir: isti raspored kao Ovce_stampa (PARn_CEO, Mn_5, Mn_4, Mn_BAR) */ /* slovo je promenljivo (I, H, K…) i broj markica kako je naručeno – iz spiska */
 /* 9.12.2026: selekcijske markice – štampa u dva reda; parametri se zadaju u Radnom fajlu (nema unosa tabela) */
 {id:"sel_okrugle",naziv:"Selekcijske – okrugle",vrsta:"Selekcijske markice",izvor:"parametri",sel:{max:2,samoSlova:true},
  fajl:"Okrugle_stampa.xls",list:"STAMPA",po:9,poFiks:true,pref:"S",cif:4,kol:["2","4"],vr:(b,s)=>[s,b]},
 /* 9.12.2026: okrugle za farme – tri reda: FARMA (fiksno), naziv farme do 8 znakova, broj 4 cifre; samo muške, 9 na kalupu */
 {id:"sel_okrugle_farme",naziv:"Selekcijske – okrugle selekcijske",vrsta:"Selekcijske markice",izvor:"parametri",sel:{tri:5,max:10,centar:true,pred1:"FARMA"}, /* 23.12.2026: kalup OKRUGLE STAMPA ZA FARME.ezd čita S#_5, S#_10, S#_4 (27 kolona) iz ovog fajla */
  fajl:"Okrugle_stampa_ za farme.xls",list:"STAMPA",po:9,poFiks:true,pref:"S",cif:4,kol:["5","10","4"],vr:(b,s)=>mkSelTri(s,b,5,10)},
 {id:"sel_c76",naziv:"Selekcijske – C-76",vrsta:"Selekcijske markice",izvor:"parametri",sel:{tri:10,max:15,centar:true}, /* 23.12.2026 Vladimir: tri reda – gornje polje do 10, ime farme do 15, broj; kalup C76 STAMPA.ezd čita S#_10, S#_15, S#_4 */
  fajl:"C76_stampa.xls",list:"STAMPA",po:6,poFiks:true,ponovi:2,goreDole:true,pref:"S",cif:4,kol:["10","15","4"],vr:(b,s)=>mkSelTri(s,b,10,15)},
 {id:"sel_trakaste",naziv:"Selekcijske – trakaste",vrsta:"Selekcijske markice",izvor:"parametri",sel:{max:2},
  fajl:"STAMPA_TRAKASTA.xls",list:"STAMPA",get po(){return mkSelPo(this.id)},pref:"S",cif:4,kol:["2","4"],vr:(b,s)=>[s,b]},
];
/* gornji red kraći od 10 znakova: dopuni razmacima levo i desno → tekst na sredini, slova iste širine kao kad ima svih 10 */
/* sve kolone jednog reda tabele: S1_10, S1_4, S2_10, S2_4 … (koliko markica u redu × kolone jedne markice) */
const mkKolIme=(t,i,k)=>((t.kolPref&&t.kolPref[k])||t.pref)+i+"_"+k;
function mkKolSve(t){const o=[];for(let j=1;j<=t.po;j++)t.kol.forEach(k=>o.push(mkKolIme(t,j,k)));return o.join(", ")}
/* tri reda: s = "1. red¦2. red" → [1. red na sredini 8, 2. red na sredini 10, broj] */
function mkSelTri(s,b,n1=8,n2=10){const q=String(s).split("¦");return q.length>1?[mkSelCentar(q[0],n1),mkSelCentar(q[1],n2),b]:[mkSelCentar("",n1),mkSelCentar(q[0],n2),b]}
function mkSelCentar(t,n){t=String(t||"");const p=Math.max(0,n-t.length),l=Math.floor(p/2);return " ".repeat(l)+t+" ".repeat(p-l)}
function mkSelPo(id){try{const v=+JSON.parse(localStorage.getItem("mkSelPo")||"{}")[id];return v>0?v:1}catch(e){return 1}}
const MK_KRATKO={goveda_stampa:"Goveda",ovce_stampa:"Ovce",svinje_stampa:"Svinje – neraspoređene",svinje_zute:"Svinje žute",svinje_bele:"Svinje bele",goveda_duplikati:"Dupl. goveda II",goveda_duplikati_bez_II:"Selekcijske goveda",ovce_duplikati:"Dupl. ovce",sel_okrugle:"Sel. okrugle",sel_okrugle_farme:"Sel. okrugle selekcijske",sel_c76:"Sel. C-76",sel_trakaste:"Sel. trakaste"};
const MK_PO={svinje_stampa:{k:1000,max:10000,def:1000},svinje_zute:{k:1000,max:10000,def:10000},svinje_bele:{k:1000,max:10000,def:10000},ovce_stampa:{k:1000,max:10000,def:10000},goveda_stampa:{k:100,max:2000,def:500}};
const mkPoVr=t=>{let v=0;try{v=+JSON.parse(localStorage.getItem("mkPo")||"{}")[t.id]}catch(e){}return v>0?v:(MK_PO[t.id]?.def||t.poFajlu)};
const mkPoSnimi=(t,v)=>{try{const o=JSON.parse(localStorage.getItem("mkPo")||"{}");o[t.id]=v;localStorage.setItem("mkPo",JSON.stringify(o))}catch(e){}};
const MK_SEG=[["stampa","🖨 Štampa"],["stanje","Stanje"],["baza","Baza brojeva"],["radni","Radni fajl"],["spremno","Pripremljeni fajlovi"],["odst","Odštampani fajlovi"],["zaduz","Zaduživanje brojeva"],["radnilist","Radni list"],["greske","Greške"],["matrice","Matrice"],["uputstvo","📖 Uputstvo"]];
const MK_OPIS={stampa:"šta je sada na laseru",stanje:"zaduženo, odštampano, preostalo",baza:"fajlovi od Uprave",radni:"izrada fajlova za laser",spremno:"spremni za štampu, po redu",odst:"gotovi fajlovi",zaduz:"zaduživanje brojeva",radnilist:"koliko je odštampano, ko, laser",greske:"greške u spiskovima klijenata",matrice:"kako izgledaju tabele za laser",uputstvo:"kako se radi"};
const mkT=id=>MK_TIPOVI.find(t=>t.id===id);
const mkBr=n=>num(n).toLocaleString("sr");
const mkP2=n=>String(n).padStart(2,"0");
const mkDanas=()=>{const d=new Date();return mkP2(d.getDate())+"-"+mkP2(d.getMonth()+1)+"-"+d.getFullYear()};
const mkDatT=v=>{if(!v)return"";const d=new Date(v);return mkP2(d.getDate())+"."+mkP2(d.getMonth()+1)+"."+d.getFullYear()};
const mkVreme=v=>{if(!v)return"";const d=new Date(v);return d.toLocaleDateString("sr")+" "+mkP2(d.getHours())+":"+mkP2(d.getMinutes())};
S.mkSeg=S.mkSeg||"meni"; /* 16.12.2026: Markice se uvek otvaraju na glavnom meniju (i kao modul) */ S.mkTip=S.mkTip||"goveda_stampa";S.mkSpTip=S.mkSpTip||"goveda_stampa";

// ---------- SheetJS (učitava se tek kad zatreba) ----------
let _mkX=null;
function mkXlsx(){if(window.XLSX)return Promise.resolve(window.XLSX);if(_mkX)return _mkX;
  _mkX=new Promise((ok,ne)=>{const s=document.createElement("script");s.src="xlsx.full.min.js";s.onload=()=>ok(window.XLSX);s.onerror=()=>{_mkX=null;ne(new Error("Nije učitana Excel biblioteka (internet?)"))};document.head.appendChild(s)});return _mkX}

// ---------- podaci ----------
async function mkUcitaj(sila){
  if(S.mk&&!sila)return S.mk;
  try{const q=await db.collection("markiceFajlovi").get();const A0=q.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>String(b.vreme).localeCompare(String(a.vreme)));S.mkSvi=A0;const A=A0.filter(mkMoj);S.mk={fajlovi:A.filter(f=>f.status!=="sirov"&&f.status!=="greska"),sirovi:A.filter(f=>f.status==="sirov"),greske:A.filter(f=>f.status==="greska")};clearTimeout(window.__mkOg);window.__mkOg=setTimeout(()=>mkOgledalo(),5000)}
  catch(e){console.warn(e);S.mk={fajlovi:[],sirovi:[],greska:String(e.message||e)}}
  return S.mk}
function mkIstorija(t){const s=new Set(),G=/^svinje_(stampa|zute|bele)$/.test(t.id)?["svinje_stampa","svinje_zute","svinje_bele"]:[t.id];(S.mk?.fajlovi||[]).filter(f=>G.includes(f.tip)).forEach(f=>(f.brojevi||[]).forEach(b=>s.add(b)));return s}

// ---------- čitanje spiskova (isto kao lokalni program) ----------
async function mkRedoviIzFajla(file){
  const ime=file.name||"";
  if(/\.(xlsx|xls|xlsm|ods)$/i.test(ime)){const X=await mkXlsx();const wb=X.read(await file.arrayBuffer(),{type:"array",raw:false});const R=[];
    wb.SheetNames.forEach(n=>X.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:false,defval:""}).forEach((r,i)=>R.push({izv:(wb.SheetNames.length>1?n+" ":"")+"red "+(i+1),r:r.map(x=>String(x).trim()),c:r.map(x=>String(x).trim()).filter(Boolean)})));return mkPosleZaglavlja(R)}
  if(/\.pdf$/i.test(ime)||file.type==="application/pdf")return mkPosleZaglavlja(await mkRedoviIzPdf(file));
  return mkRedoviIzTeksta(await file.text())}
// PDF od klijenta (Vladimir 7.12.2026): tekst sa strane se slaže u redove po visini, a u redu u ćelije po položaju s leva na desno
let _mkPdf=null;
function mkPdfLib(){if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);if(_mkPdf)return _mkPdf;
  _mkPdf=new Promise((ok,ne)=>{const s=document.createElement("script");s.src="pdf.min.js";s.onload=()=>{window.pdfjsLib.GlobalWorkerOptions.workerSrc="pdf.worker.min.js";ok(window.pdfjsLib)};s.onerror=()=>{_mkPdf=null;ne(new Error("Nije učitana PDF biblioteka (internet?)"))};document.head.appendChild(s)});return _mkPdf}
async function mkRedoviIzPdf(file){const L=await mkPdfLib(),doc=await L.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise,R=[];
  for(let s=1;s<=doc.numPages;s++){const it=(await (await doc.getPage(s)).getTextContent()).items.filter(x=>String(x.str).trim());
    const red=[];it.forEach(x=>{const y=x.transform[5],xx=x.transform[4];let r=red.find(q=>Math.abs(q.y-y)<3);if(!r)red.push(r={y,c:[]});r.c.push({x:xx,s:String(x.str).trim()})});
    red.sort((a,b)=>b.y-a.y).forEach((q,i)=>{const r=q.c.sort((a,b)=>a.x-b.x).map(z=>z.s);R.push({izv:(doc.numPages>1?"str. "+s+" ":"")+"red "+(i+1),r,c:r.filter(Boolean)})})}
  if(!R.length)throw new Error("U PDF-u nema teksta (verovatno je skeniran kao slika) – tražite od klijenta Excel.");
  return R}
function mkRedoviIzTeksta(tx){return mkPosleZaglavlja(String(tx||"").split(/\r?\n/).map((l,i)=>{const r=l.split(/[;\t,]/).map(x=>x.trim());return{izv:"red "+(i+1),r,c:r.filter(Boolean)}}))}
// narudžbenica: ako postoji zaglavlje tabele (R.BR / BROJ…), čita se samo ispod njega (da telefon i sl. ne uđu kao broj).
// Količina (koliko puta se štampa isti broj) se uzima SAMO iz kolone čije zaglavlje je KOM / KOLIČINA / EARTAG_TYPE… (Vladimir 7.12.2026)
const MK_KOM_ZAG=/^(KOM\.?|KOMADA|BROJ KOMADA|KOL\.?|KOLI[CČ]INA|PUTA|EARTAG_TYPE)$/i;
function mkPosleZaglavlja(R){const h=R.findIndex(r=>r.c.some(x=>/^(R\.?\s*BR\.?|BROJ|BROJ MARKICE|EARTAG|ID_ANIMAL|SLOVO)$/i.test(x)||MK_KOM_ZAG.test(x)));if(h<0)return R;
  const H=R[h].r||R[h].c,ki=H.findIndex(x=>MK_KOM_ZAG.test(x));return R.slice(h+1).map(x=>ki>=0&&x.r?{...x,kom:x.r[ki]}:x)}
function mkAnaliziraj(t,redovi){
  const zap=[],upoz=[],greske=[],G=[],re=new RegExp("^(?:RS)?([A-Z])?(\\d{"+(t.cif-3)+","+t.cif+"})([A-Z])?$","i");
  // Spiskovi klijenata su šaroliki (Vladimir 7.12.2026): RSH123456789, H123456789, 123456789H, „RS H 123 456 789“,
  // broj u jednoj koloni a slovo u drugoj, RS u posebnoj koloni… – sve se svodi na slovo + broj (RS se podrazumeva).
  const N=x=>String(x).replace(/\s+/g,""),N2=x=>String(x).replace(/[\s\-._\/]+/g,"");
  // duplikati (Vladimir 7.12.2026): 1 ili 2 kao cifra više na kraju broja = broj kopija (H1234567892 → H123456789 dva puta)
  const reK=t.kontingent?null:new RegExp("^(?:RS)?([A-Z])?(\\d{"+t.cif+"})([12])([A-Z])?$","i");
  const SL=x=>{const y=N(x).replace(/^RS(?=[A-Z]$)/i,"");return /^[A-Z]$/i.test(y)?y.toUpperCase():""};
  redovi.forEach(({izv,c,kom:kk})=>{if(!c.length)return;
    if(t.strane){c=c.slice(); // oznaka zemlje u posebnoj koloni (DE | 0123456789) → jedno polje
      for(let i=0;i<c.length-1;i++){const z=String(c[i]).trim().toUpperCase();if(MK_DRZ[z]&&/^[\d\s\-.\/]{4,}$/.test(String(c[i+1]))&&mkStrani(z+c[i+1])){c[i+1]=z+c[i+1];c[i]=""}}}
    const nadji=C=>{const B=[];C.forEach((x,i)=>{const st=t.strane&&mkStrani(x);if(st){B.push({0:st[0],1:st[1],2:st[2],i,kx:0,str:1});return}let m=N(x).match(re),kx=0;if(!m){const mm=N2(x).match(re);if(mm&&mm[2].length===t.cif)m=mm}
      if(!m&&reK){const y=N2(x).match(reK);if(y){m=[y[0],y[1],y[2],y[4]];kx=+y[3]}}
      if(m)B.push(Object.assign(m,{i,kx}))});return B};
    let brojevi=nadji(c);
    // „3 H123456789“, „H123456781 x2“ u jednom polju → razdvoji po razmaku i pokušaj ponovo
    if(!brojevi.length&&c.some(x=>/\s/.test(x))){const c2=c.flatMap(x=>String(x).split(/\s+/)).filter(Boolean),b2=nadji(c2);if(b2.length){c=c2;brojevi=b2}}
    // slovo iz susedne kolone (pre ili posle broja), pa bilo gde u redu
    const slovoZa=i=>SL(c[i-1]||"")||SL(c[i+1]||"")||SL(c[i-2]||"")||(c.map(SL).find(Boolean)||"");
    // koliko puta: kolona KOM/KOLIČINA iz zaglavlja, ili oznaka uz broj („x2“, „2 kom“, „2 puta“)
    const km=String(kk??"").trim(),oz=c.map(x=>String(x).match(/^(?:x|×)\s*([1-9])$|^([1-9])\s*(?:x|×|kom\.?|komada|puta)$/i)).find(Boolean);
    const kom=/^[1-9]$/.test(km)?+km:oz?+(oz[1]||oz[2]):1;
    if(!brojevi.length){
      if(c.some(x=>/\d{6,}/.test(x)))upoz.push(izv+": nije prepoznat broj ("+c.join(" ")+")");
      else if(c.some(x=>/^(RS)?[A-Z]$/i.test(x.replace(/\s+/g,"")))){greske.push(izv+": ima samo slovo „"+c.join(" ")+"“, a nema broja. Proverite spisak (možda je broj obrisan).");G.push([izv,c.join(" | "),"Ima samo slovo, a nema broja","Tražiti od klijenta ceo broj markice"])}
      return}
    const uRedu=new Set(); // isti broj napisan dva puta u istom redu (npr. „H123456789 | RSH123456789“) = jedan broj
    brojevi.forEach(m=>{const b=m[2],s=(m[1]||m[3]||(m.str?"":slovoZa(m.i))||"").toUpperCase();
      if(uRedu.has(s+b))return;uRedu.add(s+b);
      if(!m.str&&b.length<t.cif){greske.push(izv+": broj "+b+" ima "+b.length+" cifara, a treba "+t.cif+" (možda je Excel obrisao nulu na početku). Ispravite spisak.");G.push([izv,c.join(" | "),"Broj ima "+b.length+" cifara, a treba "+t.cif,"Proveriti broj – verovatno fali nula na početku"]);return}
      if(t.slovo&&!s){greske.push(izv+": broj "+b+" nema slovo firme (I, F, K, H…).");G.push([izv,c.join(" | "),"Broj nema slovo (I, F, K, H…)","Tražiti od klijenta slovo sa markice"]);return}
      const desno=t.kontingent?null:c.slice(m.i+1).find(x=>/^[1-9]$/.test(String(x).trim())); // R.br je levo od broja i ne računa se
      const k=/^[1-9]$/.test(km)?+km:oz?kom:m.kx?m.kx:desno?+desno:1;
      for(let i=0;i<k;i++)zap.push((m.str||t.slovo||t.kontingent?s:"")+b)})});
  if(t.kontingent){const vid=new Set(),dup=[];zap.forEach(k=>{if(vid.has(k))dup.push(k);vid.add(k)});
    if(dup.length){greske.push(dup.length+" brojeva se ponavlja u spisku (npr. "+dup.slice(0,5).join(", ")+"). Kod prvog obeležavanja svaki broj sme samo jednom.");dup.forEach(k=>G.push(["",k,"Broj se ponavlja","Kod prvog obeležavanja broj sme samo jednom – štampa se jednom"]))}}
  else if(zap.length){ // duplikati (Vladimir 7.12.2026): isti broj najviše 2 puta (ispale obe markice), nikad više; oba primerka idu jedan do drugog
    const br=new Map();zap.forEach(k=>br.set(k,(br.get(k)||0)+1));
    const vise=[...br].filter(([,n])=>n>2);if(vise.length){greske.push(vise.length+" brojeva se traži više od 2 puta (npr. "+vise.slice(0,5).map(([k,n])=>k+" × "+n).join(", ")+"). Isti broj se štampa najviše dva puta – ispravite spisak.");vise.forEach(([k,n])=>G.push(["",mkSaDrz(k),"Broj se traži "+n+" puta","Isti broj najviše 2 puta (obe markice) – izbačen iz štampe, proveriti sa klijentom"]))}
    const dva=[...br].filter(([,n])=>n===2).length;if(dva)upoz.push(dva+" brojeva se štampa dva puta (obe markice).");
    zap.length=0;br.forEach((n,k)=>{for(let i=0;i<n;i++)zap.push(k)})}
  // spisak bez pogrešnih: kod prvog obeležavanja svaki broj jednom, kod duplikata izbačeni brojevi koji se traže više od 2 puta
  const izb=new Set(G.filter(g=>/više|puta/.test(g[2])).map(g=>String(g[1]).replace(/^RS/,"")));
  const zapBez=t.kontingent?[...new Set(zap)]:zap.filter(k=>!izb.has(k));
  if(t.strane){const V=new Map();new Set(zap.filter(mkStrani)).forEach(k=>{const z=mkRazdvoji(t,k),p=z.s+z.b.slice(-MK_STR_CIF);V.set(p,[...(V.get(p)||[]),k])});
    const ns=[...V.values()].flat().length;if(ns)upoz.push(ns+" stranih brojeva – na markici je najviše poslednjih "+MK_STR_CIF+" cifara.");
    [...V].filter(([,L])=>L.length>1).forEach(([p,L])=>upoz.push("⚠ "+L.join(" i ")+" na markici izgledaju isto ("+p+") – proverite spisak."))}
  return{zap,upoz,greske,G,zapBez}}
// izveštaj o greškama (Excel) – šta je izbačeno iz štampe i zašto (Vladimir 7.12.2026)
async function mkGreskeFajl(t,p){const X=await mkXlsx(),A=[["Red u spisku","Šta piše u spisku","Greška","Šta uraditi"],...(p.G||[])];
  const ws=X.utils.aoa_to_sheet(A);ws["!cols"]=[{wch:14},{wch:34},{wch:36},{wch:60}];const wb=X.utils.book_new();X.utils.book_append_sheet(wb,ws,"Greske");
  X.writeFile(wb,String(p.izvor||"spisak").replace(/[\\/:*?"<>|]+/g,"")+"_GRESKE_"+mkDanas()+".xlsx")}
// zapis „I710945001“ → slovo + broj
const mkRazdvoji=(t,k)=>{if(t.sel){const i=String(k).lastIndexOf("|");return i<0?{s:"",b:String(k)}:{s:String(k).slice(0,i),b:String(k).slice(i+1)}}const m=String(k).match(/^([A-Z]{0,2})(\d+)$/);return m?{s:m[1],b:m[2]}:{s:"",b:String(k)}};

// ---------- tabela za laser ----------
function mkRedovi(t,brojevi){
  /* C-76: 3 para na kalupu – gore ženske (pozicije 1–3), dole muške (4–6), isti broj iznad i ispod */
  if(t.goreDole){const H=[];for(let i=1;i<=t.po;i++)t.kol.forEach(k=>H.push(mkKolIme(t,i,k)));const pr=H.map(()=>" "),rows=[H,pr.slice()],n=t.po/2,Z=brojevi.map(k=>mkRazdvoji(t,k));
    for(let i=0;i<Z.length;i+=n){const g=[];for(let j=0;j<n;j++){const z=Z[i+j];g.push(...(z?t.vr(z.b,z.s):t.kol.map(()=>" ")))}rows.push([...g,...g])}rows.push(pr.slice());return rows}
  const zap=[];brojevi.forEach(k=>{for(let i=0;i<(t.ponovi||1);i++)zap.push(mkRazdvoji(t,k))});
  const H=[];for(let i=1;i<=t.po;i++)t.kol.forEach(k=>H.push(mkKolIme(t,i,k)));
  const prazan=H.map(()=>" "),rows=[H,prazan.slice()];
  // duplikati goveda (matrica sa lasera): par (isti broj 2× – EARTAG_TYPE 2) uvek ceo red D1=D2; pojedinačni se slažu po dva u red
  if(t.po===2&&!t.ponovi){let cek=null;for(let i=0;i<zap.length;i++){const z=zap[i],sl=zap[i+1];
      if(sl&&sl.b===z.b&&sl.s===z.s){rows.push([...t.vr(z.b,z.s),...t.vr(z.b,z.s)]);i++}
      else if(cek){rows.push([...t.vr(cek.b,cek.s),...t.vr(z.b,z.s)]);cek=null}else cek=z}
    if(cek)rows.push([...t.vr(cek.b,cek.s),...t.kol.map(()=>" ")]);
    rows.push(prazan.slice());return rows}
  for(let i=0;i<zap.length;i+=t.po){const r=[];for(let j=0;j<t.po;j++){const z=zap[i+j];r.push(...(z?t.vr(z.b,z.s):t.kol.map(()=>" ")))}rows.push(r)}
  rows.push(prazan.slice());return rows}
async function mkPreuzmiXls(t,brojevi,ime,samoPreuzmi){
  if(t&&MK_SKR.includes(t.id)){alert("Neraspoređene svinje se ne šalju u laser.\nPrvo ih raspodelite u ŽUTE ili BELE.");return false}
  const X=await mkXlsx(),RR=brojevi&&brojevi.redovi?brojevi.redovi:mkRedovi(t,brojevi);const ws=X.utils.aoa_to_sheet(RR);
  Object.keys(ws).forEach(k=>{if(k[0]!=="!"){ws[k].t="s";ws[k].v=String(ws[k].v);ws[k].z="@"}});
  const wb=X.utils.book_new();X.utils.book_append_sheet(wb,ws,t.list);
  // za štampu (stalno ime koje EzCAD čita) upis direktno u izabrani folder – prepisuje stari fajl (bez „(1)“ u imenu)
  // fajl na redu: ime iz matrice, Excel 97-2003; Read only postavlja korisnik ručno (pregledač ne sme da menja atribute – Vladimir 7.12.2026)
  if(ime===t.fajl&&!samoPreuzmi&&(await mkMostStanje()).ok){const buf=X.write(wb,{bookType:"biff8",type:"array"});
    let o;try{const r=await fetch(MK_MOST+"/upisi?ime="+encodeURIComponent(ime)+"&opis="+encodeURIComponent((t.id||"")+" "+(brojevi&&brojevi.length?mkBrPrik(t,brojevi[0])+"–"+mkBrPrik(t,brojevi[brojevi.length-1])+" ("+brojevi.length+")":"")),{method:"POST",body:new Blob([buf])});o=await r.json()}catch(e){o={ok:false,greska:e.message||String(e)}}
    if(!o.ok)throw new Error("MOST nije upisao „"+ime+"“: "+(o.greska||"nepoznato")+".\n\nProverite da li je prozor Greenlab MOST otvoren na ovom računaru.");
    S.mkDirIme="MOST";return"folder"}
  if(ime===t.fajl&&!samoPreuzmi){const d=await mkFolder(false);if(d){const buf=X.write(wb,{bookType:"biff8",type:"array"});
    try{const fh=await d.getFileHandle(ime,{create:true}),w=await fh.createWritable();await w.write(new Blob([buf]));await w.close()}
    catch(e){throw new Error("Ne mogu da zamenim „"+ime+"“ u folderu "+d.name+" – stari fajl je verovatno Read only (samo za čitanje). Skinite Read only (desni klik → Svojstva → odčekirajte „Samo za čitanje“) pa kliknite ponovo Za štampu.")}
    return"folder"}}
  X.writeFile(wb,ime,{bookType:"biff8"})}
// ---------- folder koji EzCAD čita (pamti se u pregledaču ovog računara) ----------
const mkIdb=(fn)=>new Promise((ok,ne)=>{const r=indexedDB.open("glMarkice",1);r.onupgradeneeded=()=>r.result.createObjectStore("k");r.onerror=()=>ne(r.error);r.onsuccess=()=>{const tx=r.result.transaction("k","readwrite"),st=tx.objectStore("k"),q=fn(st);tx.oncomplete=()=>ok(q&&q.result);tx.onerror=()=>ne(tx.error)}});
async function mkFolder(izaberi){
  if(!window.showDirectoryPicker)return null;
  let d=null;try{d=await mkIdb(s=>s.get("dir"))}catch(e){}
  if(izaberi||!d){if(!izaberi)return null;try{d=await showDirectoryPicker({id:"ezcad",mode:"readwrite"})}catch(e){return null}await mkIdb(s=>s.put(d,"dir"));S.mkDirIme=d.name;return d}
  S.mkDirIme=d.name;
  try{if(await d.queryPermission({mode:"readwrite"})!=="granted"&&await d.requestPermission({mode:"readwrite"})!=="granted")return null}catch(e){return null}
  return d}
const mkFolderIme=async()=>{try{const d=await mkIdb(s=>s.get("dir"));S.mkDirIme=d?d.name:""}catch(e){S.mkDirIme=""}return S.mkDirIme};

// ---------- brojevi iz baze (kartica Brojevi) ----------
async function mkBrojeviIzBaze(f){
  if(num(f.delova)>0){const L=[];for(let k=0;k<num(f.delova);k++){const d=await db.doc("brojeviDelovi/"+f.id+"_"+k).get();if(d.exists)L.push(...(d.data().brojevi||[]))}return L}
  const L=[];(f.segmenti||[]).forEach(s=>{const a=brDeo(s.od),b=brDeo(s.do);if(a&&b&&brIsti(a,b)&&a.n!==b.n){for(let n=a.n;n<=b.n;n++)L.push(brSastavi(a,n))}else L.push(s.od)});return L}
const mkTipZaVrstu=v=>({Goveda:"goveda_stampa",Ovce:"ovce_stampa",Svinje:"svinje_stampa","Duplikati goveda":"goveda_duplikati"})[v];

// ---------- crtanje (u stilu ostalih kartica) ----------
const mkSegHtml=(L,izb,atr,kl)=>'<div class="seg-l nv-seg'+(kl?" "+kl:"")+'">'+L.map(([k,n])=>'<button type="button" data-'+atr+'="'+k+'" aria-pressed="'+(izb===k)+'">'+n+'</button>').join("")+'</div>';
const mkPlocice=L=>'<div class="tiles st-tiles">'+L.map(([v,n,c,sub])=>'<div class="tile st-t" style="--c:'+(c||"#111")+'"><b>'+v+'</b><span>'+n+'</span>'+(sub?'<small>'+sub+'</small>':"")+'</div>').join("")+'</div>';
/* 16.12.2026 Vladimir: u svakoj kartici Markica dugme ‹ NAZAD na glavni meni Markica */
const MK_NAZ='<button type="button" class="btn mk-naz" data-mkseg="meni" title="Nazad na glavni meni Markica">‹ NAZAD</button>';
async function renderMarkice(){
  const m=$("#main");if(!S.mk||!S.brBaza){m.innerHTML='<div class="sec"><p class="note">Učitavanje…</p></div>';await Promise.all([mkUcitaj(),brBazaUcitaj()]);if(S.tab!=="markice")return}
  /* 16.12.2026 Vladimir: Markice se uvek otvaraju na glavnom meniju (ne same na Štampi) */
  // izgled kao ostale kartice (npr. Novac): crno-beli prekidači podkartica, pa okviri .sec
  const jz=typeof mkJezHtml==="function"; // jezik (mk-jezik.js, 7.12.2026)
  /* 16.12.2026 Vladimir: bez reda podkartica – glavni meni (pločice), u kartici samo ‹ NAZAD + naziv */
  if(!S.mkSeg||!MK_SEG.some(x=>x[0]===S.mkSeg))S.mkSeg="meni";const naSt=(S.mk.fajlovi||[]).some(f=>f.status==="na_stampi");
  let h=(S.mkSeg==="meni"?'<div class="mk-mh"><h2>Markice</h2>'+(jz?mkJezHtml():"")+'</div><div class="mk-meni">'+MK_SEG.map(([id,nz])=>'<button type="button" class="mk-pl'+(id==="stampa"&&naSt?" mk-pl-c":"")+'" data-mkseg="'+id+'"><b>'+esc(id==="stampa"&&naSt?"🖨 ŠTAMPA – u toku":nz)+'</b><small>'+esc(MK_OPIS[id]||"")+'</small></button>').join("")+'</div>'
   :S.mkSeg==="radnilist"?'<div class="mk-nav">'+MK_NAZ+'</div>':'<div class="mk-nav">'+MK_NAZ+'<h2>'+esc((MK_SEG.find(x=>x[0]===S.mkSeg)||["",""])[1])+'</h2></div>')
   +(S.mk.greska?'<div class="sec"><p class="note" style="color:#c8102e;margin:0">Kolekcija markica nije dostupna: '+esc(S.mk.greska)+'</p></div>':"")+'<div id="mkSad"></div>';
  m.innerHTML='<div class="mk-wrap">'+h+'</div>';if(typeof nazadBar==="function")nazadBar();
  if(jz)mkJezVezi(m);
  mkVisina();
  {const mo=document.querySelector(".top .month");if(mo)mo.style.display=S.mkSeg==="radnilist"?"":"none"} // Radni list (premešten u Markice 7.12.2026) bira mesec gore
  
  m.querySelectorAll("[data-mkseg]").forEach(b=>b.onclick=()=>{S.mkSeg=b.dataset.mkseg;renderMarkice()});
  if(S.mkSeg!=="stampa"){mkKamStop();mkGlasStop()}
  $("#mkSad").classList.toggle("mk-pop",S.mkSeg==="stampa"); /* 14.12.2026 Vladimir: Štampa = veliki iskačući prozor preko celog programa */ // kamera radi samo dok je otvorena Štampa
  if(S.mkSeg==="meni"){$("#mkSad").innerHTML="";return}
  const f={stampa:mkStampa,stanje:mkStanje,baza:mkBaza,radni:mkRadni,spremno:mkSpremno,odst:mkOdst,zaduz:el=>mkZaduz(el),radnilist:el=>renderRadniList(el),greske:mkGreske,matrice:mkMatrice,uputstvo:el=>typeof mkUputstvo==="function"?mkUputstvo(el):""}[S.mkSeg]||mkStanje;
  try{await f($("#mkSad"))}catch(e){$("#mkSad").innerHTML='<div class="sec"><p class="note" style="color:#c8102e">'+esc(e.message||e)+'</p></div>'}}

/* ---------- 🖨 ŠTAMPA (14.12.2026 Vladimir): pregledan ekran za rad na laseru – krupni brojevi, šta je u laseru, Odštampano, šta sledi ---------- */
const mkRedTip=t=>(S.mk.fajlovi||[]).filter(x=>x.tip===t.id&&(x.status==="pripremljen"||(x.status==="na_stampi"&&mkMoj(x)))).sort(mkRedSort);
/* 23.12.2026: selekcijske (tekst¦tekst|broj) se prikazuju čitljivo: „GREENLAB · FARMA PUSIN · 3704“ */
const mkBrPrik=(t,k)=>{if(t&&t.sel){const z=mkRazdvoji(t,k);return String(z.s).split("¦").map(x=>x.trim()).filter(Boolean).concat(z.b?[z.b]:[]).join(" · ")}return(t.pref==="S"||(t.strane&&mkStrani(k))?"":"RS")+String(k).replace(/^RS/i,"")};
const mkKom=(t,f)=>(f.brojevi||[]).length*(t.mpb||t.ponovi||1);
/* 14.12.2026 Vladimir: Štampa sama puni Radni list (dan, artikal, komada, ko je štampao, sa kog lasera) */
const MK_RL_ART={goveda_stampa:"MARKICA GOVEDA ULTRA",goveda_duplikati:"MARKICA GOVEDA DUPLIKAT",goveda_duplikati_bez_II:"SELEKCIJSKA MARKICA ULTRA GOVEDA",ovce_stampa:"MARKICA OVCE MINISHEEP",ovce_duplikati:"MARKICA OVCE DUPLIKAT",svinje_bele:"MARKICA SVINJE M10 BELA",svinje_zute:"MARKICA SVINJE M10 ŽUTA",svinje_stampa:"MARKICA SVINJE M10 BELA",sel_c76:"SELEKCIJSKA C-76",sel_okrugle:"SELEKCIJSKA OKRUGLA",sel_okrugle_farme:"SELEKCIJSKA OKRUGLA ZA FARME",sel_trakaste:"SELEKCIJSKA TRAKASTA"}; /* goveda_stampa: privremeno ULTRA – čeka Vladimirovu potvrdu */
const mkLaser=()=>{const m=String((window.firebase&&firebase.auth().currentUser&&firebase.auth().currentUser.email)||"").toLowerCase();return m==="greenlab.serbia@gmail.com"?"LASER1":/\+laser2@/.test(m)?"LASER2":/\+laser(\d+)@/.test(m)?"LASER"+m.match(/\+laser(\d+)@/)[1]:(m.split("@")[0]||"?")};
const mkJeLaser=()=>/^LASER\d/.test(mkLaser());
/* 21.12.2026 Vladimir (LASER2): sve je na webu, pa su se LASER1 i LASER2 mešali – laser na Štampi vidi i vodi SAMO svoje fajlove na štampi; pripremljeni ostaju zajednički, uzima ih laser koji ih prvi pošalje u laser. Admin (nije laser) vidi sve. */
/* 22.12.2026 Vladimir: LASER1 i LASER2 su NEZAVISNE mašine. Fajl dobija oznaku lasera čim se napravi (baza brojeva, sirovi, pripremljeni);
   laser vidi i dira samo svoje fajlove. Stari fajlovi bez oznake vide se kao do sada. Od 01.01.2027. oznaka je obavezna: fajl pravi samo laserski nalog. */
const MK_OBAVEZNO="2027-01-01";
const mkVl=f=>String(f&&(f.laser||f.naStampiLaser)||"");
const mkMoj=f=>!mkJeLaser()||!/^LASER\d/.test(mkVl(f))||mkVl(f)===mkLaser();
const mkLasP=()=>mkJeLaser()?{laser:mkLaser()}:{};
/* nalog koji nije laser: do 01.01.2027. pita jednom, posle toga ne može da pravi fajlove */
function mkSmePraviti(){if(mkJeLaser())return true;
  if(new Date().toISOString().slice(0,10)>=MK_OBAVEZNO){alert("Fajlovi za štampu se prave samo na računaru lasera (LASER1 ili LASER2).\n\nUđite u računar tog lasera i napravite fajl tamo.");return false}
  if(S.mkBezLasOk)return true;
  if(!confirm("Ovaj nalog nije laser, pa fajl neće imati oznaku lasera.\nOd 01.01.2027. fajlovi se prave samo na računaru lasera.\n\nNastaviti?"))return false;
  S.mkBezLasOk=true;return true}
/* brojevi prvog obeležavanja (kontingent) koji su već u fajlu DRUGOG lasera – vraća {k,f} ili null */
function mkTudji(t,L){if(!t||!t.kontingent||!mkJeLaser()||!(L||[]).length)return null;const ja=mkLaser(),A=S.mkSvi||[];
  if(!S._mkTM||S._mkTM.A!==A||S._mkTM.ja!==ja){const M=new Map();A.forEach(f=>{const l=mkVl(f),tf=mkT(f.tip);if(!/^LASER\d/.test(l)||l===ja||!tf||!tf.kontingent||f.status==="greska")return;(f.brojevi||[]).forEach(k=>{const x=String(k).replace(/^RS/i,"");if(!M.has(x))M.set(x,f)})});S._mkTM={A,ja,M}}
  const M=S._mkTM.M;for(const k of L){const f=M.get(String(k).replace(/^RS/i,""));if(f)return{k,f}}return null}
function mkTudjiStop(t,L){const x=mkTudji(t,L);if(!x)return false;alert("⛔ STOP – broj "+x.k+" je već na "+mkVl(x.f)+".\n\nFajl: "+(x.f.ime||x.f.id)+"\n\nFajl NIJE napravljen. Brojevi jednog lasera ne smeju da idu na drugi laser.");return true}
/* 21.12.2026: računar se veže za svoj laser (pamti se na računaru, pri prvoj prijavi laserskim nalogom) – ako se na njemu prijavi drugi nalog, Štampa upozorava crveno */
const mkOvajLaser=()=>{let v=String(localStorage.getItem("mkOvajLaser")||"");if(!v&&mkJeLaser()){v=mkLaser();try{localStorage.setItem("mkOvajLaser",v)}catch(e){}}return v};
const mkRadnik=()=>String(localStorage.getItem("mkRadnik")||"").trim();
async function mkRlKopija(){if(!mkJeLaser()||!(S.mkMost&&S.mkMost.ok))return;try{const dt=typeof danas==="function"?danas():new Date().toISOString().slice(0,10);
  const q=await db.collection("radnilist").where("datum","==",dt).get(),red=["datum;vreme;laser;radnik;artikal;komada;fajl;napomena"];
  q.docs.map(d=>d.data()).filter(x=>x.laser===mkLaser()).sort((a,b)=>String(a.vremeOd||a.vreme).localeCompare(String(b.vremeOd||b.vreme))).forEach(x=>(x.stavke||[]).forEach(st=>red.push([x.datum,String(x.vremeOd||x.vreme||"").slice(11,16)+"-"+String(x.vreme||"").slice(11,16),x.laser,x.ko||"",st.a,st.k,x.fajl||"",x.napomena||""].map(v=>String(v).replace(/;/g,",")).join(";"))));
  await fetch(MK_MOST+"/sacuvaj?folder=RADNI%20LIST&ime="+encodeURIComponent("RADNI_LIST_"+dt+"_"+mkLaser()+".csv"),{method:"POST",body:"\ufeff"+red.join("\r\n")})}catch(e){console.warn("radni list kopija",e)}}
async function mkRlUpis(t,f,brojeva,dod){const mp=t.mpb||t.ponovi||1,k=Math.round(brojeva*mp);if(!k)return;
  /* 14.12.2026: zbirno – jedan red po danu + fajlu + laseru + radniku (+1 kalup samo dodaje komade); umetak (NAZAD) ide u poseban red */
  const v=new Date(),dat=typeof danas==="function"?danas():v.toISOString().slice(0,10),ko=mkRadnik()||S.me||mkLaser(),las=mkLaser();
  const kl=String(ko).toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g,"").slice(0,20)||"x",id="a"+dat.replace(/-/g,"")+"_"+String(f.id||"f").slice(0,40)+"_"+las.replace(/[^A-Za-z0-9]/g,"")+"_"+kl+((dod&&dod.umetak)?"_"+dod.umetak+v.getTime().toString(36):"");
  const ref=db.doc("radnilist/"+id),art=MK_RL_ART[t.id]||t.naziv;
  try{await db.runTransaction(async tx=>{const d=await tx.get(ref);
      if(d.exists){const x=d.data(),st=(x.stavke||[{a:art,k:0}]).slice();st[0]={a:st[0].a||art,k:num(st[0].k)+k};tx.update(ref,{stavke:st,vreme:v.toISOString(),...(dod&&dod.brojevi?{brojevi:(x.brojevi||[]).concat(dod.brojevi)}:{})})}
      else tx.set(ref,{datum:dat,stavke:[{a:art,k}],ko,laser:las,tip:t.id,fajl:f.ime||"",fajlId:f.id,auto:true,vremeOd:v.toISOString(),vreme:v.toISOString(),...(dod||{})})});S.mkDanas=null;clearTimeout(window.__mkRlK);window.__mkRlK=setTimeout(mkRlKopija,3000)}
  catch(e){toast("Radni list nije upisan: "+(e.message||e))}}
/* 24.12.2026 Vladimir: HID evidencija – HID nema raspon (uvek isti broj), pa se broji koliko je kalupa odštampano za koji HID.
   Jedan HID kalup = 12 markica (6 muških + 6 ženskih) = 6 pari = 6 životinja. U Radni list se upisuju ŽIVOTINJE (Vladimir: „računa se po jednoj životinji“). HID broj (12 cifara) i farma se čitaju iz imena kalupa u EzCAD-u. */
const MK_HID_KALUP=6; /* broji se po životinji (par = muška + ženska): 6 po kalupu */
const mkHidIzImena=ime=>{const n=String(ime||"").replace(/^\s*-Lite\s*-\s*/i,"").replace(/\.ezd$/i,"").trim(),m=n.match(/\d{12}/);
  return{hid:m?m[0]:"",farma:n.replace(/\d{12}/,"").replace(/HID/ig," ").replace(/[_\-]+/g," ").replace(/\s+/g," ").trim()||"?",kalup:n}};
async function mkHidUpis(ime,dlt,total){const h=mkHidIzImena(ime);
  if(!h.hid){mkBip();try{fetch(MK_MOST+"/log",{method:"POST",body:"HID NIJE upisano – u imenu kalupa nema HID broja ("+(ime||"")+") Mark "+total})}catch(e){}
    alert("⛔ HID kalup „"+h.kalup+"“ nema HID broj (12 cifara) u imenu!\n\nOvaj kalup NIJE upisan u evidenciju. Ako je to radni kalup (RADNI, MATRICA), NE ŠTAMPATI. Zaustavite laser i otvorite pravi HID kalup.");return}
  /* štampa se ono što je u EzCAD-u – upisuje se taj HID; ako je u meniju izabran drugi, STOP upozorenje */
  const iz=mkHidIzb();if(iz&&mkHidKljuc(iz)!==mkHidKljuc(h)){mkBip();setTimeout(()=>alert("⛔ STOP – u EzCAD-u je otvoren „"+h.kalup+"“, a u HID ŠTAMPI je izabran "+iz.farma+" "+iz.hid+"!\n\nUpisano je na kalup koji je stvarno odštampan ("+h.farma+" "+h.hid+"). Proverite koji HID treba da se štampa."),50)}
  const k=dlt*MK_HID_KALUP;
  try{const uk=await mkHidDodaj(h,k,{kalupa:dlt});
    try{fetch(MK_MOST+"/log",{method:"POST",body:"HID +"+dlt+" kalup ("+k+" kom) "+h.farma+" "+h.hid+" danas "+uk+" Mark "+total})}catch(e){}
    toast("HID "+h.farma+" "+h.hid+": +"+k+" kom · danas "+mkBr(uk)+" kom ("+mkBr(uk)+" muških + "+mkBr(uk)+" ženskih)");
    const el=document.getElementById("mkSad");if(el&&!document.getElementById("mkDlg"))setTimeout(()=>mkStampa(el),800)}
  catch(e){mkBip();alert("HID nije upisan u Radni list: "+(e.message||e))}}
async function mkOdstampaj(t,f){const L=mkRedTip(t),nx=L.find(x=>x.id!==f.id&&x.status==="pripremljen");
  if(!confirm("Da li je „"+f.ime+"“ odštampan do kraja?\n\nDA = ide u Odštampane fajlove"+(nx?", a sledeći „"+nx.ime+"“ se ODMAH upisuje u folder za laser kao „"+t.fajl+"“.":". Za ovu vrstu nema više pripremljenih fajlova.")))return false;
  let gde=null,gr=null;if(nx){try{gde=await mkPreuzmiXls(t,nx.brojevi,t.fajl)}catch(e){gr=e.message||String(e)}}
  {const n=(f.brojevi||[]).length,pre=Math.min(n,Math.max(0,num(f.stampanoDo)));if(n>pre)await mkRlUpis(t,f,n-pre)}
  try{await db.doc("markiceFajlovi/"+f.id).update({status:"odstampan",odstampanVreme:new Date().toISOString(),odstampao:mkRadnik()||S.me||"",laser:mkLaser(),stampanoDo:(f.brojevi||[]).length});
    if(nx&&!gr)await db.doc("markiceFajlovi/"+nx.id).update({status:"na_stampi",naStampiOd:new Date().toISOString(),naStampiKo:S.me||"",naStampiLaser:mkLaser()})}catch(e){toast("Nije sačuvano: "+(e.message||e))}
  if(mkJeLaser()&&S.mkMost&&S.mkMost.ok)try{fetch(MK_MOST+"/sacuvaj?folder=ODSTAMPANO&ime="+encodeURIComponent(mkTxtIme(f)),{method:"POST",body:"\ufeff"+f.ime+"\r\n"+t.naziv+" · "+mkLaser()+" · odštampano "+new Date().toLocaleString("sr-RS")+" · "+(mkRadnik()||"")+"\r\n"+(f.brojevi||[]).length+" brojeva\r\n\r\n"+(f.brojevi||[]).join("\r\n")})}catch(e){}
  await mkUcitaj(true);renderMarkice();
  if(gr)alert("✓ "+f.ime+" → odštampani.\n\n✗ Sledeći fajl NIJE upisan u folder:\n"+gr);
  else if(nx)gde==="folder"?toast("✓ "+f.ime+" → odštampani · na štampi: "+nx.ime):alert("✓ "+f.ime+" → odštampani.\n\nSledeći je preuzet kao „"+t.fajl+"“ – premestite ga u folder koji EzCAD čita (ili u Pripremljenim jednom kliknite „Za štampu“ i izaberite folder C:\\MARKICE, pa ide samo).");
  else mkStopDlg(t,f);return true}
/* 14.12.2026 Vladimir: najkritičnije – kraj fajla: sledeći se sam povlači iz baze; ako ga nema → STOP upozorenje (u laseru je još STARI fajl) */
function mkBip(){try{const A=new (window.AudioContext||window.webkitAudioContext)();[0,.35,.7].forEach(t0=>{const o=A.createOscillator(),g=A.createGain();o.frequency.value=880;o.connect(g);g.connect(A.destination);g.gain.value=.25;o.start(A.currentTime+t0);o.stop(A.currentTime+t0+.22)})}catch(e){}}
function mkStopDlg(t,f){mkBip();const o=mkDlg("⛔ STOP – SLEDEĆI FAJL NIJE NAPRAVLJEN","#c8102e",'<div style="font-size:1.4rem;line-height:1.45;margin-top:10px"><b>'+esc(t.naziv)+'</b>: fajl <b>'+esc(f.ime)+'</b> je odštampan do kraja.<br><br>'
   +'<span style="color:#c8102e;font-weight:900">U bazi NEMA sledećeg napravljenog fajla.</span> U laseru je i dalje STARI fajl – <b>NE POKREĆITE LASER</b>, jer bi ponovo štampao iste brojeve.<br><br>'
   +'Prvo napravite sledeći fajl (Markice → <b>Radni fajl</b> / <b>Pripremljeni fajlovi</b>). Čim bude napravljen, na ekranu Štampa kliknite „⬇ Pošalji u laser“.</div>'
   +'<div style="margin-top:16px"><button type="button" class="btn pri" data-dlg-ok style="font-size:1.4rem;padding:12px 26px;font-weight:800">Razumem</button></div>');
  o.querySelector("[data-dlg-ok]").onclick=mkDlgZatvori}
/* vrste kod kojih je fajl danas završen, a ništa nije na štampi ni pripremljeno */
const mkStopUg=()=>{if(!Array.isArray(S.mkStopUg)){let a=[];try{a=JSON.parse(localStorage.getItem("mkStopUg")||"[]")}catch(e){}S.mkStopUg=Array.isArray(a)?a:[]}return S.mkStopUg};
const mkStopTipovi=()=>{const F=S.mk.fajlovi||[],sad=Date.now();return MK_TIPOVI.filter(t=>!F.some(x=>x.tip===t.id&&((x.status==="na_stampi"&&mkMoj(x))||x.status==="pripremljen"))).map(t=>[t,F.filter(x=>x.tip===t.id&&x.status==="odstampan"&&(!mkJeLaser()||!x.laser||x.laser===mkLaser())&&x.odstampanVreme&&sad-new Date(x.odstampanVreme)<14*3600e3).sort((a,b)=>String(b.odstampanVreme).localeCompare(String(a.odstampanVreme)))[0]]).filter(x=>x[1])};
async function mkPosalji(t,f){let gde;try{gde=await mkPreuzmiXls(t,f.brojevi,t.fajl)}catch(e){alert(e.message||e);return}
  try{await db.doc("markiceFajlovi/"+f.id).update({status:"na_stampi",naStampiOd:new Date().toISOString(),naStampiKo:S.me||"",naStampiLaser:mkLaser()})}catch(e){toast("Nije sačuvano: "+(e.message||e))}
  await mkUcitaj(true);renderMarkice();toast(gde==="folder"?"✓ U laseru: "+f.ime:"✓ Preuzeto kao „"+t.fajl+"“ – premestite u C:\\MARKICE")}
/* ilustracija kalupa: pozicije kao u tabeli za laser (D1–D2, M1–M4, S1–S6) sa brojevima koji su sledeći */
/* 14.12.2026 Vladimir: kalup kao slika – markice poređane kao na laseru, sa onim što laser upisuje (iz tabele za laser); tačka kontrole uz kameru */
const mkCrte=v=>{let h=0,o="";const z=String(v);for(let i=0;i<z.length*3+18;i++){h=(h*31+z.charCodeAt(i%z.length)+i)%997;o+='<i style="display:inline-block;height:100%;width:'+(1+h%3)+'px;margin-right:'+(1+(h>>2)%2)+'px;background:#111"></i>'}return o};
/* goveda (D): prava markica po slici iz ZA CLAUDE (20261203_122551.jpg) – ženska: rupa, MPŠV, RS+6 cifara, krupno 4 cifre; muška: dugme, isto + barkod */
function mkGovSvg(pol,muska,poz){const B=String(pol.BAR||"");let x=22,h=7,bar="";if(muska)for(let i=0;x<178;i++){h=(h*37+B.charCodeAt(i%Math.max(1,B.length))+i)%101;const w=1+h%3;if(i%2===0)bar+='<rect x="'+x+'" y="157" width="'+w+'" height="22" fill="#2a2a12"/>';x+=w+(1+(h>>3)%2)}
  return '<svg viewBox="0 0 200 236" style="width:100%;max-width:240px;display:block;margin:0 auto" role="img" aria-label="'+(muska?"muška":"ženska")+' markica '+esc(pol.CEO||"")+'">'
   +'<path d="M62,96 L62,42 Q62,6 100,6 Q138,6 138,42 L138,96 Q190,96 193,122 L193,222 Q193,232 183,232 L17,232 Q7,232 7,222 L7,122 Q10,96 68,96 Z" fill="#f2df1c" stroke="#9a8a00" stroke-width="2"/>'
   +(muska?'<circle cx="100" cy="40" r="20" fill="#e6d10e" stroke="#9a8a00" stroke-width="2"/><circle cx="100" cy="36" r="11" fill="#f2df1c" stroke="#9a8a00" stroke-width="1.5"/>':'<circle cx="100" cy="42" r="7" fill="#6b5f00"/>')
   +'<text x="100" y="'+(muska?120:126)+'" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="19" fill="#2a2a12">MPŠV</text>'
   +'<text x="100" y="'+(muska?152:162)+'" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="'+(muska?31:33)+'" fill="#2a2a12">'+esc(String(pol.DRZ||"RS")+(pol["6"]||""))+'</text>'+bar
   +'<text x="100" y="'+(muska?226:224)+'" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="'+(muska?50:64)+'" fill="#2a2a12">'+esc(pol["4"]||"")+'</text>'
   +'<text x="10" y="112" font-family="Arial" font-weight="700" font-size="12" fill="#0a5a2a">'+poz+'</text></svg>'}
function mkMarkica(t,poz,k,i){if(k&&t.pref==="D"){const z=mkRazdvoji(t,k),V=t.vr(z.b,z.s),pol={};t.kol.forEach((c,j)=>pol[c]=V[j]);
    return '<div style="text-align:center">'+mkGovSvg(pol,(i||0)%2===1,poz)+'<div style="color:#fff;font-size:.95rem;margin-top:2px">'+((i||0)%2===1?"muška (dugme)":"ženska (rupa)")+'</div></div>'}
  if(!k)return '<div style="border:2px dashed #aaa;border-radius:18px;min-height:150px;display:flex;align-items:center;justify-content:center;color:#888;font-size:1.1rem;background:#f4f4f4">'+poz+'<br>prazno</div>';
  const z=mkRazdvoji(t,k),V=t.vr(z.b,z.s),K=t.kol,pol={};K.forEach((c,i)=>pol[c]=V[i]);
  const bela=t.id==="svinje_bele",boja=bela?"#ffffff":"#f5d90a",ok=t.sel&&t.sel.samoSlova;
  const sit=K.filter(c=>!["4","BAR","SLOVO","CEO","DRZ"].includes(c)).map(c=>pol[c]).filter(x=>x&&String(x).trim());
  return '<div style="position:relative;border:2px solid #333;border-radius:'+(ok?"50%":"18px 18px 26px 26px")+';background:'+boja+';padding:12px 10px 10px;text-align:center;min-height:150px;box-shadow:inset 0 -6px 0 rgba(0,0,0,.08)">'
   +'<div style="position:absolute;top:6px;left:50%;transform:translateX(-50%);width:16px;height:16px;border-radius:50%;background:#fff;border:2px solid #333"></div>'
   +'<div style="display:flex;justify-content:space-between;font-size:.85rem;font-weight:800;color:#0a5a2a;margin-top:8px"><span>'+poz+'</span>'+(pol.DRZ?'<span style="color:#000;font-size:1rem">'+esc(pol.DRZ)+'</span>':'')+(pol.SLOVO?'<span style="color:#000;font-size:1.2rem;border:2px solid #000;border-radius:6px;padding:0 6px">'+esc(pol.SLOVO)+'</span>':'')+'</div>'
   +(sit.length?'<div style="font-size:clamp(1.3rem,2.1vw,2rem);font-weight:900;line-height:1.05;letter-spacing:.04em;font-family:Arial,sans-serif;margin-top:4px">'+sit.map(esc).join("<br>")+'</div>':'')
   +(pol["4"]?'<div style="font-size:clamp(1.6rem,2.6vw,2.4rem);font-weight:900;font-family:Arial,sans-serif;line-height:1.05;letter-spacing:.04em">'+esc(pol["4"])+'</div>':'')
   +(pol.BAR?'<div style="height:30px;margin:6px auto 0;display:flex;justify-content:center;overflow:hidden;max-width:96%">'+mkCrte(pol.BAR)+'</div><div style="font-size:.72rem;font-family:monospace">'+esc(pol.BAR)+'</div>':'')
   +(pol.CEO&&pol.CEO!==pol.BAR?'<div style="font-size:.8rem;font-weight:700;margin-top:2px">'+esc(pol.CEO)+'</div>':'')+'</div>'}
function mkKalup(t,f){const b=f.brojevi||[],d=Math.min(b.length,Math.max(0,num(f.stampanoDo)));if(d>=b.length)return"";const pon=t.ponovi||1,mp=t.mpb||1,po=t.po||1;
  const P=[];for(let i=0;i<po;i++){const k=b[d+Math.floor(i/pon)];P.push([t.pref+(i+1),k])}
  const kol=t.pref==="D"?2:Math.min(po,po===6?3:po===9?5:4),kb=mkKb(t),kn=Math.floor(d/kb)+1;
  return '<div style="height:100%;box-sizing:border-box;border:3px solid #555;border-radius:14px;padding:12px 14px;background:#5b6168"><div style="font-size:1.2rem;font-weight:800;margin-bottom:10px;color:#fff">🧩 KALUP BR. '+mkBr(kn)+' – SLEDEĆE NA LASERU <span style="font-weight:400;font-size:1rem">· uporedite sa kamerom'+(mp>1?' · svaki broj ×'+mp+' (gornja i donja ploča)':"")+'</span></div>'
   +'<div style="display:grid;grid-template-columns:repeat('+kol+',minmax(0,1fr));gap:12px">'+P.map(([poz,k],i)=>mkMarkica(t,poz,k,i)).join("")+'</div></div>'}
/* sve mora da stane na ekran: smanjuje se dok ne stane (najmanje 45 %) */
function mkFit(el){if(!el||!el.classList.contains("mk-pop"))return;const s=el.querySelector(":scope>.sec");if(!s)return;let z=+localStorage.getItem("mkStZum")||0.75;s.style.zoom=z;
  for(let i=0;i<14&&el.scrollHeight>el.clientHeight+2&&z>0.45;i++){z=Math.round((z-0.05)*100)/100;s.style.zoom=z}}
addEventListener("resize",()=>{const e=document.getElementById("mkSad");if(e&&e.classList.contains("mk-pop"))mkFit(e)});
function mkKamStop(){try{if(window.__mkKS)window.__mkKS.getTracks().forEach(t=>t.stop())}catch(e){}window.__mkKS=null}
async function mkKamStart(){const v=document.getElementById("mkKamV"),p=document.getElementById("mkKamP"),sel=document.getElementById("mkKamSel");if(!v)return;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){p.textContent="Ovaj pregledač ne podržava kameru.";return}
  try{if(!window.__mkKS||!window.__mkKS.active){const id=localStorage.getItem("mkKamId");window.__mkKS=await navigator.mediaDevices.getUserMedia({video:id?{deviceId:{exact:id},width:{ideal:1280},height:{ideal:720}}:{width:{ideal:1280},height:{ideal:720}},audio:false})}
    v.srcObject=window.__mkKS}
  catch(e){p.textContent="Kamera nije pronađena ili nije dozvoljena – proverite da je kamerica uključena u USB i dozvolite kameru (ikonica 📷 u adresnoj traci). "+(e.name||"");localStorage.removeItem("mkKamId");return}
  try{const D=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==="videoinput"),cur=window.__mkKS.getVideoTracks()[0]?.getSettings().deviceId;
    sel.innerHTML=D.map((d,i)=>'<option value="'+esc(d.deviceId)+'"'+(d.deviceId===cur?" selected":"")+'>'+esc(d.label||("Kamera "+(i+1)))+'</option>').join("");sel.hidden=D.length<2;
    sel.onchange=()=>{localStorage.setItem("mkKamId",sel.value);mkKamStop();mkKamStart()}}catch(e){}}
/* 22.12.2026 Vladimir: Štampa redizajn – manje informacija; gore fajl i raspon, pa šta je sada na kalupu / odštampano / ostalo;
   u sredini markice kakve izlaze sa lasera i pored kamera (veličina se podešava); dole akciona dugmad. */
function mkStCss(){if(document.getElementById("mkStCss"))return;const s=document.createElement("style");s.id="mkStCss";s.textContent=
 '.mks-top{display:flex;justify-content:space-between;align-items:center;gap:10px 16px;flex-wrap:wrap;margin:0 0 8px}'
+'.mks-top .t{font-size:clamp(1.1rem,1.7vw,1.5rem);font-weight:900;white-space:nowrap}.mks-top .t i{font-style:normal;color:#c8102e}'
+'.mks-top .alati{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.mks-top .btn{font-size:1rem;padding:6px 12px;font-weight:700}'
+'.mks-ko{font-size:1rem}.mks-ko input{font-size:1.1rem;padding:3px 8px;border:2px solid #111;border-radius:8px;width:180px}.mks-ko input.p{border-color:#c8102e}'
+'.mks-dan{font-size:1rem;white-space:nowrap}.mks-dan b{font-size:1.5rem;color:#0a7a3a}'
+'.mks-f{border:3px solid #111;border-radius:14px;overflow:hidden;background:#fff;margin:0 0 10px}'
+'.mks-h{display:flex;justify-content:space-between;align-items:baseline;gap:6px 18px;flex-wrap:wrap;background:#111;color:#fff;padding:8px 16px}'
+'.mks-h .n{font-size:clamp(1.5rem,2.4vw,2.3rem);font-weight:900;text-transform:uppercase;letter-spacing:.02em}'
+'.mks-h .r{font-size:clamp(1.3rem,2vw,2rem);font-weight:800;font-family:Tahoma,Arial,sans-serif;white-space:nowrap}.mks-h .r small{font-size:.6em;font-weight:400;color:#ddd;margin-left:8px}'
+'.mks-s{display:grid;grid-template-columns:1.5fr 1fr 1fr;gap:0;border-bottom:2px solid #111}'
+'.mks-s>div{padding:8px 16px;border-right:2px solid #111}.mks-s>div:last-child{border-right:0}'
+'.mks-s .l{font-size:.95rem;font-weight:800;color:#444;text-transform:uppercase;letter-spacing:.04em}'
+'.mks-s .v{font-size:clamp(1.5rem,2.5vw,2.5rem);font-weight:900;font-family:Tahoma,Arial,sans-serif;line-height:1.1;white-space:nowrap}'
+'.mks-s .m{font-size:1.05rem;font-weight:700}'
+'.mks-bar{height:12px;background:#ddd}.mks-bar>div{height:100%;background:#0a7a3a}'
+'.mks-f{display:flex;flex-direction:column}.mk-pop>.sec:has(.mks-p){width:1504px;max-width:100%;box-sizing:border-box;margin:0 auto;padding:4px 6px!important}.mks-p{order:9;display:flex;flex-wrap:wrap;justify-content:center;gap:8px;padding:6px;background:#e9ecef;border-top:2px solid #111}.mks-kr{border:3px solid var(--b);border-radius:10px;overflow:hidden;background:var(--b)}.mks-p .kt{color:#fff;font-size:1rem;height:36px;padding:0 8px;display:flex;justify-content:space-between;align-items:center;white-space:nowrap}.mks-p .kt b{font-size:1.45rem;font-weight:900}.mks-p .kt .btn{color:#111;background:#fff;padding:0 9px}.mks-sl3{position:relative;width:480px;height:360px;overflow:hidden;display:flex}'
+'.mks-k{border:3px solid #555;border-radius:12px;padding:10px 12px;background:#5b6168}.mks-k .kt{font-size:1.1rem;font-weight:800;color:#fff;margin:0 0 8px}'
+'.mks-c{border:3px solid #111;border-radius:12px;padding:8px;background:#111;display:flex;flex-direction:column}.mks-c .kt{color:#fff;font-weight:800;font-size:1.1rem;margin:0 0 6px}'
+'.mks-c video{width:100%;flex:1;min-height:160px;border-radius:8px;background:#333;object-fit:contain}'
+'.mks-odn{display:flex;justify-content:center;align-items:center;gap:8px;font-size:.95rem;color:#333;padding:0 10px 6px}.mks-odn .btn{font-size:.95rem;padding:3px 10px}'
+'.mks-a{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center;padding:10px;border-top:2px solid #111;background:#0a7a3a}.mks-a .btn{background:#fff;color:#111;border:3px solid #111;box-shadow:0 2px 0 rgba(0,0,0,.35)}'
+'.mks-a .btn{font-size:clamp(1.1rem,1.6vw,1.45rem);padding:14px 20px;font-weight:900}'
+'.mks-a .gl{background:#0a7a3a;border-color:#fff;color:#fff;font-size:clamp(1.3rem,2vw,1.9rem);padding:14px 30px}'
+'.mks-a .cr{border:3px solid #c8102e;color:#c8102e;background:#fff5f5}.mks-a .cn{border:3px solid #111}.mks-a>div{display:flex;gap:10px;flex-wrap:wrap}.mks-a .de{justify-content:flex-end}.mks-a .pk{font-size:1.9rem;line-height:1.1;padding:8px 26px;text-align:center}.mks-a .pk small{display:block;font-size:1rem;color:#c8102e;margin-top:3px}'
+'.mks-sl{font-size:1.15rem;padding:8px 16px;border-top:2px dashed #bbb}.mks-sl.x{background:#fdecee;color:#c8102e;font-weight:900;border-top:3px solid #c8102e}'
+'.mks-v{padding:10px 16px;border-top:2px solid #111;display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:1.05rem}'
+'.mks-v input{font-size:1.3rem;padding:6px 10px;width:240px;border:2px solid #111;border-radius:8px}'
+'.mks-mostw{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.mks-most{font-size:1rem;border:2px solid #0a7a3a;border-radius:8px;padding:3px 8px;white-space:nowrap}.mks-most.n{border-color:#bbb;color:#777}.mks-mostw .btn{font-size:.95rem;padding:4px 10px;font-weight:800}'
+'@media(max-width:900px){.mks-s{grid-template-columns:1fr}.mks-s>div{border-right:0;border-bottom:1px solid #ccc}}';
 document.head.appendChild(s)}
/* 23.12.2026 Vladimir: Štampa se otvara PRAZNA, bira se šta se štampa i vidi se samo taj fajl; neraspoređene svinje se ne vide */
/* 23.12.2026 Vladimir: svaka vrsta fajla svoja boja u izboru Štampe, da se ne pomeša */
const MK_BOJA=id=>({svinje_bele:["#ffffff","#111"],svinje_zute:["#f5d90a","#111"],goveda_stampa:["#f28c28","#111"],goveda_duplikati:["#1d4ed8","#fff"],goveda_duplikati_bez_II:["#1e3a8a","#fff"],ovce_stampa:["#15803d","#fff"],ovce_duplikati:["#166534","#fff"],sel_c76:["#c8102e","#fff"],sel_okrugle:["#7c3aed","#fff"],sel_okrugle_farme:["#6d28d9","#fff"],sel_trakaste:["#4b5563","#fff"]})[id]||["#e5e7eb","#111"];
const MK_SKR=["svinje_stampa"];
function mkStampa(el){mkStCss();if(S.mkStIzb===undefined)S.mkStIzb=localStorage.getItem("mkStIzb")||null;const F=S.mk.fajlovi||[],NS=F.filter(f=>f.status==="na_stampi"&&mkMoj(f)&&!MK_SKR.includes(f.tip)).sort((a,b)=>String(a.naStampiOd||"").localeCompare(String(b.naStampiOd||"")));
  const vr=v=>{if(!v)return"";const d=new Date(v);return mkP2(d.getHours())+":"+mkP2(d.getMinutes())+" · "+mkDatT(v)};
  const K='style="border:3px solid #111;border-radius:14px;padding:14px 20px;margin:0 0 10px;background:#fff"';
  if(!S.mkDanas){S.mkDanas={n:0,ucitava:1};const dt=typeof danas==="function"?danas():new Date().toISOString().slice(0,10);db.collection("radnilist").where("datum","==",dt).get().then(q=>{const A={},L={};let n=0;q.docs.forEach(d=>{const x=d.data();if(mkJeLaser()&&x.laser!==mkLaser())return;(x.stavke||[]).forEach(st=>{n+=num(st.k);A[st.a]=(A[st.a]||0)+num(st.k);if(x.laser)L[x.laser]=(L[x.laser]||0)+num(st.k)})});S.mkDanas={n,A,L};if(S.tab==="markice"&&S.mkSeg==="stampa"&&!document.activeElement?.matches?.("input"))mkStampa(el)}).catch(()=>{S.mkDanas={n:0,A:{},L:{},gr:1}})}
  const DN=["NEDELJA","PONEDELJAK","UTORAK","SREDA","ČETVRTAK","PETAK","SUBOTA"],sad=new Date(),DS=S.mkDanas||{};
  const kamOn=localStorage.getItem("mkKam")==="1",glOn=localStorage.getItem("mkGlas")==="1";
  /* gore: jedan red – laser i datum, ko štampa, danas odštampano, alati */
  let h='<div class="mks-top"><div class="t">🖨 ŠTAMPA · '+(mkJeLaser()?'<i>'+esc(mkLaser())+'</i>':'<span style="color:#555">PREGLED</span>')+' · '+DN[sad.getDay()]+' '+mkP2(sad.getDate())+'.'+mkP2(sad.getMonth()+1)+'.</div>'
   +'<label class="mks-ko">Ko štampa: <input id="mkRadnikIn" class="'+(mkRadnik()?"":"p")+'" value="'+esc(mkRadnik())+'" placeholder="ime radnika"></label>'
   +'<div class="mks-mostw">'+mkMostHtml()+'</div>'
   +'<div class="mks-dan">Danas: <b>'+(DS.ucitava?"…":mkBr(DS.n||0))+'</b> markica</div>'
   +'<div class="alati"><button type="button" class="btn" data-mkst-zum="-1" title="Sitnije">A−</button><button type="button" class="btn" data-mkst-zum="1" title="Krupnije">A+</button>'
   +'<button type="button" class="btn" data-mkst-glas title="Izgovorite: ŠTAMPA (kalup gotov, +1) ili NAZAD" style="'+(glOn?'background:#0a7a3a;color:#fff;border-color:#0a7a3a':'')+'">🎤'+(glOn?" UKLJ.":"")+'</button><span id="mkGlasSt" style="font-weight:700;color:#0a7a3a"></span>'
   +'<button type="button" class="btn" data-mkst-dijag title="Dijagnostika: kalupi, tabele, EzCAD">🩺</button><button type="button" class="btn" data-mkst-kam>'+(kamOn?"📷 Isključi":"📷 Kamera")+'</button>'
   +'<button type="button" class="btn" data-mkst-ceo>'+(document.fullscreenElement?"✕ Ceo ekran":"⛶ Ceo ekran")+'</button>'
   +'<button type="button" class="btn" data-mkst-zat style="border:2px solid #111">✕ Zatvori</button></div></div>';
  if(localStorage.getItem("mkDijagDan")===mkDanD()&&+localStorage.getItem("mkDijagGr")>0)h+='<div style="border:3px solid #c8102e;border-radius:12px;padding:8px 14px;margin:0 0 8px;background:#fdecee;font-size:1.15rem;font-weight:800;color:#c8102e">⚠ Jutarnja provera je imala '+localStorage.getItem("mkDijagGr")+' grešaka, a štampa je nastavljena. <button type="button" class="btn" data-mkst-dijag style="margin-left:8px">🩺 Proveri ponovo</button></div>';
  {const ov=mkOvajLaser();if(ov&&ov!==mkLaser())h+='<div style="border:4px solid #c8102e;border-radius:14px;padding:12px 18px;margin:0 0 10px;background:#fdecee;font-size:1.3rem;line-height:1.4"><b style="color:#c8102e;font-size:1.6rem">⛔ OVAJ RAČUNAR JE '+esc(ov)+'</b><br>Sada ste prijavljeni kao <b>'+esc(mkJeLaser()?mkLaser():String((firebase.auth().currentUser||{}).email||"?"))+'</b>. Odjavite se i prijavite nalogom za '+esc(ov)+', inače se štampa upisuje pogrešnom laseru. <button type="button" class="btn" id="mkOvajPromeni" style="font-size:1rem;margin-left:8px">Računar je sada '+esc(mkJeLaser()?mkLaser():"bez lasera")+'</button></div>'}
  const IZB=NS.find(f=>f.id===S.mkStIzb)||null;
  if(IZB){const t=mkT(IZB.tip);h+='<div style="display:flex;gap:10px;align-items:center;margin:0 0 8px;font-size:1.15rem"><b>Štampa se:</b> <span style="font-weight:900;font-size:1.3rem;padding:4px 14px;border:3px solid #111;border-radius:10px;background:'+MK_BOJA(t&&t.id)[0]+';color:'+MK_BOJA(t&&t.id)[1]+'">'+esc(t?(MK_KRATKO[t.id]||t.naziv):IZB.tip)+(mkBRiz(IZB)?" br"+mkP2(mkBRiz(IZB)):"")+'</span><button type="button" class="btn" data-mkst-prom style="font-weight:700">⇄ Promeni fajl</button></div>'}
  else if(NS.length)h+='<div '+K+'><div style="font-size:clamp(1.6rem,2.6vw,2.3rem);font-weight:900;margin-bottom:10px">Šta se štampa?</div>'+NS.map(f=>{const t=mkT(f.tip),b=f.brojevi||[],d=Math.min(b.length,Math.max(0,num(f.stampanoDo)));return '<button type="button" class="btn" data-mkst-izb="'+esc(f.id)+'" style="display:block;width:100%;text-align:left;font-size:1.5rem;padding:14px 18px;margin:0 0 10px;border:4px solid #111;border-radius:12px;background:'+MK_BOJA(t&&t.id)[0]+';color:'+MK_BOJA(t&&t.id)[1]+'"><b>'+esc(t?(MK_KRATKO[t.id]||t.naziv):f.tip)+(mkBRiz(f)?" br"+mkP2(mkBRiz(f)):"")+'</b> · sledeći <b>'+esc(d<b.length&&t?mkBrPrik(t,b[d]):"–")+'</b> · ostalo '+mkBr(b.length-d)+' od '+mkBr(b.length)+'</button>'}).join("")+'<div style="color:#555;font-size:1rem">Posle izbora potvrđujete poslednji odštampani broj, pa se vidi samo taj fajl.</div></div>';
  if(false)h+='<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 8px"><b>Na štampi ('+NS.length+'):</b>'+NS.map(f=>{const t=mkT(f.tip);return '<button type="button" class="btn" data-mkst-izb="'+esc(f.id)+'" style="font-size:1rem;padding:6px 12px;font-weight:700;'+(f===IZB?'background:#111;color:#fff;border-color:#111':'')+'">'+esc(t?(MK_KRATKO[t.id]||t.naziv):f.tip)+(mkBRiz(f)?' br'+mkP2(mkBRiz(f)):'')+'</button>'}).join("")+'</div>';
  /* 24.12.2026 Vladimir: STOP poruka se prikazuje, ali može da se ugasi (✕ UGASI). Pamti se po fajlu, pa se za sledeći završen fajl poruka opet pojavi. */
  mkStopTipovi().filter(([,f])=>!mkStopUg().includes(f.id)).forEach(([t,f])=>{h+='<div '+K.replace("#111","#c8102e").replace("#fff","#fdecee")+'><button type="button" class="btn" data-mkst-stopug="'+esc(f.id)+'" style="float:right;margin:0 0 6px 12px;font-size:1.1rem;font-weight:800" title="Skloni ovu poruku">✕ UGASI</button><div style="font-size:clamp(1.6rem,2.6vw,2.3rem);font-weight:900;color:#c8102e">⛔ STOP – '+esc(t.naziv.toUpperCase())+'</div><div style="font-size:1.25rem;margin-top:6px;line-height:1.4">Fajl <b>'+esc(f.ime)+'</b> je odštampan do kraja ('+esc(vr(f.odstampanVreme))+').<br><b style="color:#c8102e">Sledeći fajl NIJE napravljen.</b> U laseru je još STARI fajl – <b>ne pokrećite laser</b>. Prvo napravite sledeći fajl (Radni fajl).</div></div>'});
  h+=mkHidHtml(); /* 24.12.2026 HID ŠTAMPA */
  if(!NS.length)h+='<div '+K+'><div style="font-size:1.7rem;font-weight:800">🖨 Trenutno ništa nije na štampi</div><div style="font-size:1.15rem;margin-top:4px">Ispod su fajlovi koji su sledeći na redu – kliknite „Pošalji u laser“.</div></div>';
  NS.filter(f=>f===IZB).forEach(f=>{const t=mkT(f.tip);if(!t)return;const b=f.brojevi||[],n=b.length,d=Math.min(n,Math.max(0,num(f.stampanoDo))),mp=t.mpb||t.ponovi||1,kb=mkKb(t),uk=Math.ceil(n/kb),kn=Math.min(uk,Math.floor(d/kb)+1);
    const L=mkRedTip(t),nx=L.find(x=>x.id!==f.id&&x.status==="pripremljen"),vise=S.mkStVise===f.id,sp=S.mkStSp===f.id,P=s=>esc(mkBrPrik(t,s));
    const kOd=b[d],kDo=b[Math.min(n,d+kb)-1],um=!!(f.umetak&&(f.umetak.brojevi||[]).length),odn=Math.min(75,Math.max(25,+localStorage.getItem("mkStOdnos")||50));
    h+='<div class="mks-f">'
     +'<div class="mks-h"><div class="n">'+esc(MK_KRATKO[t.id]||t.naziv)+(mkBRiz(f)?' · fajl br. '+mkP2(mkBRiz(f)):'')+'</div><div class="r">'+(n?P(b[0])+' – '+P(b[n-1]):"–")+'<small>'+mkBr(n)+' br. · '+mkBr(mkKom(t,f))+' markica</small></div></div>'
     +'<div class="mks-s">'
       +'<div><div class="l">Sada na kalupu · '+mkBr(kn)+' od '+mkBr(uk)+'</div><div class="v">'+(d<n?P(kOd)+(kDo&&kDo!==kOd?' – '+P(kDo):''):'<span style="color:#0a7a3a">✓ sve odštampano</span>')+'</div><div class="m">'+(kb>1?kb+' broja u kalupu':'1 broj u kalupu')+(mp>1?' · svaki ×'+mp:'')+'</div></div>'
       +'<div><div class="l">Odštampano</div><div class="v" style="color:#0a7a3a">'+mkBr(d)+' br.</div><div class="m">'+mkBr(d*mp)+' markica'+(d?' · poslednji '+P(b[d-1]):'')+'</div></div>'
       +'<div><div class="l">Ostalo za štampu</div><div class="v" style="color:#c8102e">'+mkBr(n-d)+' br.</div><div class="m">'+mkBr((n-d)*mp)+' markica</div></div></div>'
     +'<div class="mks-bar"><div style="width:'+(n?Math.round(d/n*100):0)+'%"></div></div>'
     +mkPakHtml(t,f) /* 24.12.2026 pakovanje ovaca */+mkDupHtml(t,f)+mkGdupHtml(t,f)
     +(um?'<div style="padding:10px 10px 0">'+mkUmetakHtml(t,f)+'</div>':'')
     +'<div class="mks-p">'
       +'<div class="mks-kr" style="--b:#0a7a3a"><div class="kt"><b>1 · NA REDU</b><span>kalup '+mkBr(kn)+'</span></div><div class="mks-sl3" style="background:#5b6168">'+mkKalupMali(t,f)+'</div></div>'
       +'<div class="mks-kr" style="--b:#1d4ed8"><div class="kt"><b>2 · KALUP</b><span>iz EzCAD-a</span></div><div class="mks-sl3" style="background:#fff"><canvas id="mkEzSl" width="960" height="720" style="display:none;width:100%;height:100%"></canvas><div id="mkEzSlP" style="color:#c8102e;font-size:1rem;margin:auto;padding:10px;text-align:center"></div></div></div>'
       +'<div class="mks-kr" style="--b:#c2570c"><div class="kt"><b>3 · KAMERA</b>'+(kamOn?'<span style="display:flex;gap:4px;align-items:center"><select id="mkKamSel" style="width:64px!important;min-width:0;padding:2px;margin:0;font-size:.8rem" title="Izbor kamere"></select> <button type="button" class="btn" style="padding:0 9px" onclick="mkKamPom(event,1.12)" title="Šire">−</button> <button type="button" class="btn" style="padding:0 9px" onclick="mkKamPom(event,.89)" title="Bliže">+</button></span>':'')+'</div>'
       +'<div class="mks-sl3" style="background:#333">'+(kamOn?'<video id="mkKamV" autoplay muted playsinline onclick="mkKamPom(event)" title="Kliknite na sredinu kalupa"></video><div id="mkKamP" style="position:absolute;left:6px;bottom:4px;color:#ffb3b3;font-size:1rem"></div>':'<button type="button" class="btn" data-mkst-kam style="margin:auto;font-size:1.1rem;padding:8px 16px;font-weight:700;color:#111;background:#fff">📷 Uključi kameru</button>')+'</div></div></div>'
     +'<div class="mks-a"><div class="le">'
       +(d<n&&!um&&!(mkAutoOn()&&S.mkMost&&S.mkMost.ok&&S.mkMost.ezcad&&S.mkMost.ezcad.ok)?'<button type="button" class="btn gl" data-mkst-plus="'+esc(f.id)+'" title="Kliknite posle svakog odštampanog kalupa (ili recite ŠTAMPA)">✓ ODŠTAMPANO (+1)</button>':'')
       +(d>0&&!um?'<button type="button" class="btn cn" data-mkst-nazad="'+esc(f.id)+'" title="Kalup ponovo u laser (greška, loš otisak)">↩ VRATI NAZAD</button>':'')
       +'<button type="button" class="btn cr" data-mkst-gr="'+esc(f.id)+'" title="Nešto nije dobro odštampano – izaberite grešku">⚠ GREŠKA</button>'
       +'</div><div class="sr">'+(d>0&&d<n&&!um?'<button type="button" class="btn pk" data-mkst-prekid="'+esc(f.id)+'" title="Štampa staje (kraj dana, kvar). U laser ide samo ostatak, kalup ostaje na redu 2.">⏸ PREKID<small>OBAVEZNO POTVRDI PRE ZATVARANJA KARTICE!</small></button>':'')+'</div><div class="de">'
       +(MK_HITNO?'<button type="button" class="btn cr" data-mkst-hitno="'+esc(f.id)+'">⚡ HITNO</button>':'')
       +'<button type="button" class="btn cn" data-mkst-odst="'+esc(f.id)+'" style="background:#111;color:#fff;text-align:center;line-height:1.15" title="Ceo fajl je gotov – ide u Odštampane, a sledeći fajl sam ide u laser">✓ CEO FAJL JE GOTOV<small style="display:block;font-size:.95rem;font-weight:700;margin-top:3px;color:#ffd54a">klikni samo na kraju fajla</small></button>'
       +'<button type="button" class="btn" data-mkst-vise="'+esc(f.id)+'" title="Ispravka broja, spisak, ponovni upis">'+(vise?"✕ Zatvori ispravku":"✎ ISPRAVKA BROJA")+'</button></div></div>'
     +(vise?'<div class="mks-v"><b>Ispravka:</b> poslednji odštampani broj ili koliko je brojeva gotovo <input data-mkst-in="'+esc(f.id)+'" inputmode="numeric" placeholder="npr. 7152601900 ili 85"><button type="button" class="btn" data-mkst-upisi="'+esc(f.id)+'" style="font-weight:700">Upiši</button>'
       +(f.stampanoVreme?'<span style="color:#555">upisano '+esc(vr(f.stampanoVreme))+'</span>':'')
       +'<span style="flex-basis:100%"></span><button type="button" class="btn" data-mkst-sp="'+esc(f.id)+'">'+(sp?"Sakrij spisak":"📋 Spisak brojeva")+'</button><button type="button" class="btn" data-mkst-pon="'+esc(f.id)+'" title="Ceo fajl ponovo u folder za laser">⬇ Ponovo upiši u laser</button>'
       +(d===0?'<button type="button" class="btn" data-mkst-skini="'+esc(f.id)+'">↶ Skini sa štampe</button>':'')+'<span style="color:#555">na štampi od '+esc(vr(f.naStampiOd))+' · '+esc(t.fajl)+'</span></div>':'')
     +(sp?'<div style="max-height:220px;overflow:auto;border-top:1px solid #ccc;padding:10px;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:4px 18px;font-size:1.3rem;font-family:Tahoma,Arial,sans-serif">'+b.map((k,i)=>'<div style="white-space:nowrap;'+(i<d?'color:#0a7a3a':'')+'"><span style="color:#888;font-size:1rem">'+(i+1)+'.</span> <b>'+P(k)+'</b></div>').join("")+'</div>':'')
     +(nx?'<div class="mks-sl">Sledeći fajl: <b>'+esc(nx.ime)+'</b> · '+mkBr((nx.brojevi||[]).length)+' br. · '+P((nx.brojevi||[])[0]||"")+' – '+P((nx.brojevi||[]).slice(-1)[0]||"")+'</div>'
       :'<div class="mks-sl x">⚠ SLEDEĆI FAJL NIJE NAPRAVLJEN – napravite ga pre kraja ovog fajla (Radni fajl), inače štampa '+esc(MK_KRATKO[t.id]||t.naziv)+' staje.</div>')
     +'</div>'});
  const cek=MK_TIPOVI.filter(t=>!MK_SKR.includes(t.id)&&!NS.some(f=>f.tip===t.id)).map(t=>[t,mkRedTip(t).find(x=>x.status==="pripremljen")]).filter(x=>x[1]);
  if(cek.length&&!IZB)h+='<div '+K.replace("#111","#bbb")+'><div style="font-size:1.3rem;font-weight:800;margin-bottom:8px">Sledeće za laser (nije na štampi)</div>'
    +cek.map(([t,f])=>'<div style="display:flex;justify-content:space-between;align-items:center;gap:14px;padding:10px 0;border-top:1px solid #ddd;flex-wrap:wrap"><div style="font-size:1.2rem"><b>'+esc(t.naziv)+'</b> · '+esc(f.ime)+' · '+mkBr((f.brojevi||[]).length)+' brojeva<br><span style="font-size:1.35rem;font-weight:800">'+esc(mkBrPrik(t,(f.brojevi||[])[0]||""))+' – '+esc(mkBrPrik(t,(f.brojevi||[]).slice(-1)[0]||""))+'</span></div><button type="button" class="btn" data-mkst-pos="'+esc(f.id)+'" style="font-size:1.2rem;padding:12px 20px;font-weight:700">⬇ Pošalji u laser</button></div>').join("")+'</div>';
  el.innerHTML='<div class="sec" style="padding:10px 12px">'+h+'</div>';mkHidVezi(el);mkPakVezi(el);mkDupVezi(el);mkGdupVezi(el);
  const nadji=id=>F.find(x=>x.id===id),on=(s,fn)=>el.querySelectorAll(s).forEach(fn);
  if(!S.mkMost||Date.now()-S.mkMost.t>15000)mkMostStanje().then(o=>{if(o.ok&&!el.querySelector(".mks-most:not(.n)"))mkStampa(el)});
  mkMostPrati(el);
  on("[data-mkst-stopug]",b=>b.onclick=()=>{const id=b.dataset.mkstStopug;S.mkStopUg=mkStopUg().filter(x=>x!==id).concat(id).slice(-50);try{localStorage.setItem("mkStopUg",JSON.stringify(S.mkStopUg))}catch(e){}mkStampa(el)});
  on("[data-mkst-dijag]",b=>b.onclick=()=>mkDijagDlg(el,false));
  if(mkJeLaser()&&localStorage.getItem("mkDijagDan")!==mkDanD()&&!document.getElementById("mkDlg")&&!S.mkDijagOtv){S.mkDijagOtv=1;setTimeout(()=>{S.mkDijagOtv=0;if(localStorage.getItem("mkDijagDan")!==mkDanD())mkDijagDlg(el,true)},400)}
  on("[data-mkst-sim]",b=>b.onclick=async()=>{try{await fetch(MK_MOST+"/sim/mark",{method:"POST",body:""})}catch(e){toast("MOST ne odgovara")}});
  on("[data-mkst-kam]",b=>b.onclick=()=>{if(kamOn){localStorage.setItem("mkKam","0");mkKamStop()}else localStorage.setItem("mkKam","1");mkStampa(el)});
  if(kamOn)mkKamStart();
  on("[data-mkst-zum]",b=>b.onclick=()=>{const z=Math.min(1.2,Math.max(0.4,Math.round(((+localStorage.getItem("mkStZum")||0.75)+0.05*(+b.dataset.mkstZum))*100)/100));localStorage.setItem("mkStZum",z);toast("Veličina "+Math.round(z*100)+" %");mkFit(el)});
  on("[data-mkst-odn]",b=>b.onclick=()=>{const o=Math.min(75,Math.max(25,(+localStorage.getItem("mkStOdnos")||50)+(+b.dataset.mkstOdn)));localStorage.setItem("mkStOdnos",o);mkStampa(el)});
  on("[data-mkst-izb]",b=>b.onclick=async()=>{const f=nadji(b.dataset.mkstIzb);if(!f)return;const t=mkT(f.tip),bb=f.brojevi||[],d=Math.min(bb.length,Math.max(0,num(f.stampanoDo)));
    const ok=d===0?confirm("Počinje štampa: "+(MK_KRATKO[f.tip]||f.tip)+"\nPrvi broj: "+(t?mkBrPrik(t,bb[0]):"")+"\n\nNijedan broj iz ovog fajla još nije odštampan – tačno?\nOK = tačno · Otkaži = upisaću ispravku"):confirm("Proverite poslednju odštampanu markicu ("+(MK_KRATKO[f.tip]||f.tip)+"):\n\nPOSLEDNJI ODŠTAMPANI: "+(t?mkBrPrik(t,bb[d-1]):"")+"\nodštampano "+mkBr(d)+" od "+mkBr(bb.length)+", sledeći "+(d<bb.length&&t?mkBrPrik(t,bb[d]):"–")+"\n\nDa li je tačno?\nOK = tačno, nastavljamo · Otkaži = upisaću ispravku");
    S.mkStIzb=f.id;localStorage.setItem("mkStIzb",f.id);if(ok){try{await db.doc("markiceFajlovi/"+f.id).update({potvrdjenoVreme:new Date().toISOString(),potvrdio:mkRadnik()||S.me||""})}catch(e){}}else S.mkStVise=f.id;mkStampa(el)});
  on("[data-mkst-prom]",b=>b.onclick=()=>{S.mkStIzb=null;localStorage.removeItem("mkStIzb");mkStampa(el)});
  on("[data-mkst-vise]",b=>b.onclick=()=>{S.mkStVise=S.mkStVise===b.dataset.mkstVise?null:b.dataset.mkstVise;mkStampa(el)});
  requestAnimationFrame(()=>mkProzor(el));
  {const c=el.querySelector("#mkEzSl"),q=window.__mkEzP;if(c&&q&&q.width===960){c.getContext("2d").drawImage(q,0,0);c.style.display="block"}}
  {const v=el.querySelector("#mkKamV");if(v){mkKamPrim();v.onloadedmetadata=()=>mkFit(el)}}
  mkFit(el);
  el.querySelector("[data-mkst-zat]").onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen()}catch(e){}S.mkSeg="meni";renderMarkice()};
  el.querySelector("[data-mkst-ceo]").onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else{await el.requestFullscreen()}}catch(e){toast("Ceo ekran nije dozvoljen: "+(e.message||e))}};
  if(!window.__mkFsV){window.__mkFsV=1;document.addEventListener("fullscreenchange",()=>{if(S.tab==="markice"&&S.mkSeg==="stampa"&&$("#mkSad"))mkStampa($("#mkSad"));else if(typeof mkVisina==="function")mkVisina()})}
  if(!document.fullscreenElement&&typeof mkVisina==="function")mkVisina();
  el.querySelector("[data-mkst-glas]").onclick=()=>{if(glOn){localStorage.setItem("mkGlas","0");mkGlasStop()}else localStorage.setItem("mkGlas","1");mkStampa(el)};
  if(glOn)mkGlasStart(el);
  on("[data-mkst-gr]",b=>b.onclick=()=>{const f=nadji(b.dataset.mkstGr);if(f)mkGreskaDlg(el,mkT(f.tip),f)});
  on("[data-mkst-nazad]",b=>b.onclick=()=>{const f=nadji(b.dataset.mkstNazad);if(f)mkNazadDlg(el,mkT(f.tip),f)});
  on("[data-mkst-hitno]",b=>b.onclick=()=>{const f=nadji(b.dataset.mkstHitno);if(f)mkHitnoDlg(el,mkT(f.tip),f)});
  on("[data-mkst-nast]",b=>b.onclick=async()=>{const f=nadji(b.dataset.mkstNast);if(!f)return;b.disabled=true;await mkUmetakKraj(el,mkT(f.tip),f,true)});
  on("[data-mkst-odus]",b=>b.onclick=async()=>{const f=nadji(b.dataset.mkstOdus);if(!f)return;if(!confirm("Odustati od umetka? U laser se vraća ostatak fajla, ništa se ne upisuje u Radni list."))return;b.disabled=true;await mkUmetakKraj(el,mkT(f.tip),f,false)});
  {const ob=el.querySelector("#mkOvajPromeni");if(ob)ob.onclick=()=>{const n=mkJeLaser()?mkLaser():"";if(!confirm(n?"Da li je ovaj računar od sada "+n+"?\n\nŠtampa na njemu će se upisivati za "+n+".":"Odvezati ovaj računar od lasera "+mkOvajLaser()+"?"))return;try{n?localStorage.setItem("mkOvajLaser",n):localStorage.removeItem("mkOvajLaser")}catch(e){}mkStampa(el)}}
  {const ri=el.querySelector("#mkRadnikIn");if(ri)ri.onchange=()=>{localStorage.setItem("mkRadnik",ri.value.trim());toast(ri.value.trim()?"✓ Štampa: "+ri.value.trim():"Ime radnika obrisano");mkStampa(el)}}
  on("[data-mkst-odst]",b=>b.onclick=async()=>{const f=nadji(b.dataset.mkstOdst);if(!f)return;b.disabled=true;const ok=await mkOdstampaj(mkT(f.tip),f);if(!ok)b.disabled=false});
  on("[data-mkst-sp]",b=>b.onclick=()=>{S.mkStSp=S.mkStSp===b.dataset.mkstSp?null:b.dataset.mkstSp;mkStampa(el)});
  on("[data-mkst-pon]",b=>b.onclick=async()=>{const f=nadji(b.dataset.mkstPon);if(!f)return;const t=mkT(f.tip);if(num(f.stampanoDo)>0&&!confirm("U laser se upisuje CEO fajl od početka, a već je odštampano "+mkBr(num(f.stampanoDo))+" brojeva.\n\nZa nastavak posle prekida koristite ⏸ PREKID. Nastaviti ipak?"))return;try{const g=await mkPreuzmiXls(t,f.brojevi,t.fajl);toast(g==="folder"?"✓ Ponovo upisano: "+t.fajl:"✓ Preuzeto kao „"+t.fajl+"“")}catch(e){alert(e.message||e)}});
  const upisi=async id=>{const f=nadji(id);if(!f)return;const t=mkT(f.tip),b=f.brojevi||[],v=String(el.querySelector('[data-mkst-in="'+id+'"]').value||"").trim().toUpperCase().replace(/^RS/,"").replace(/\s/g,"");if(!v)return;
    let d=-1;const cif=v.replace(/\D/g,"");
    if(cif.length>=7){const i=b.findIndex(k=>String(k).toUpperCase().replace(/^RS/,"")===v||String(k).replace(/\D/g,"")===cif||(t.strane&&mkStrani(k)&&cif===mkStrani(k)[2].slice(-MK_STR_CIF)));if(i<0){alert("Broj "+v+" nije u ovom fajlu.\n\nProverite broj na markici.");return}d=i+1}
    else{d=+cif;if(!(d>=0&&d<=b.length)){alert("U fajlu ima "+b.length+" brojeva – upišite broj od 0 do "+b.length+".");return}}
    if(!mkRadnik()){alert("Prvo gore upišite ko štampa (ime radnika).");return}
    await mkStNapred(el,t,f,d)};
  on("[data-mkst-prekid]",b=>b.onclick=async()=>{const f=nadji(b.dataset.mkstPrekid);if(!f)return;b.disabled=true;if(!(await mkPrekid(0,mkT(f.tip),f)))b.disabled=false;else{S.mkStIzb=null;localStorage.removeItem("mkStIzb");mkStampa(el)}});
  on("[data-mkst-plus]",b=>b.onclick=async()=>{const f=nadji(b.dataset.mkstPlus);if(!f)return;b.disabled=true;await mkPlusKalup(el,f)});
  on("[data-mkst-skini]",b=>b.onclick=async()=>{const f=nadji(b.dataset.mkstSkini);if(!f||!confirm("Skinuti „"+f.ime+"“ sa štampe i vratiti ga u Pripremljene (ništa nije odštampano)?"))return;const D=firebase.firestore.FieldValue.delete();try{await db.doc("markiceFajlovi/"+f.id).update({status:"pripremljen",naStampiOd:D,naStampiKo:D,naStampiLaser:D,skinutSaStampe:new Date().toISOString()});await mkUcitaj(true);toast("↶ Vraćeno u Pripremljene: "+f.ime);mkStampa(el)}catch(e){toast("Nije sačuvano: "+(e.message||e))}});
  on("[data-mkst-upisi]",b=>b.onclick=()=>upisi(b.dataset.mkstUpisi));
  on("[data-mkst-in]",i=>i.onkeydown=e=>{if(e.key==="Enter")upisi(i.dataset.mkstIn)});
  on("[data-mkst-pos]",b=>b.onclick=async()=>{const f=nadji(b.dataset.mkstPos);if(!f)return;b.disabled=true;await mkPosalji(mkT(f.tip),f)});
}
/* 22.12.2026 Vladimir: MOST – mali program na laserskom računaru (alati/most/GreenlabMost.exe, localhost:17017).
   Upisuje tabele u folder za laser i čita brojač „Total num“ iz EzCAD-a; kad brojač poraste, aplikacija sama upisuje +1 kalup (prekidač AUTO +1). */
const MK_MOST="http://localhost:17017";
async function mkMostStanje(sila){const s=S.mkMost;if(!sila&&s&&Date.now()-s.t<15000)return s;
  let o={ok:false};try{const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),3000);/* 23.12.2026 LASER2: MOST ponekad odgovara sporije (traži prozor EzCAD-a) – čeka se 3 s */const r=await fetch(MK_MOST+"/stanje",{cache:"no-store",signal:ac.signal});clearTimeout(tm);o=await r.json()}catch(e){o={ok:false}}
  o.t=Date.now();S.mkMost=o;return o}
/* 24.12.2026 Vladimir: AUTO +1 je STALNO uključen i zelen, ne može da se ugasi (ranije je pamćen u Chrome-u i jedan klik ga je gasio bez pitanja). */
const mkAutoOn=()=>true;
/* Pošto se više ne gasi, +1 se upisuje samo kad je u EzCAD-u otvoren kalup iste vrste kao izabrani fajl. "" = u redu, "HID" = HID kalup (ne broji se), inače naziv pogrešnog kalupa. */
const mkKalupNeOdg=(fajl,tip)=>{const n=String(fajl||"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(!n)return"";const naz=String(fajl).replace(/^\s*-Lite\s*-\s*/i,"").trim();
  if(/HID/.test(n))return"HID";const rec=MK_EZD_REC[tip];return rec&&!n.includes(rec)?naz:""};
function mkMostHtml(){const s=S.mkMost;if(!s||!s.ok)return '<span class="mks-most n" title="Program Greenlab MOST nije pokrenut na ovom računaru – tabele se upisuju kao do sada, +1 se klikće ručno">MOST ✕</span>';
  const e=s.ezcad||{};return '<span class="mks-most" title="Greenlab MOST '+esc(s.most||"")+(s.sim?" – PROBA":"")+'">🔗 '+(s.sim?"PROBA · ":"")+(e.ok?'EzCAD · Mark <b id="mkMark">'+mkBr(e.total)+'</b>':'<span style="color:#c8102e">'+esc(e.greska||"EzCAD?")+'</span>')+'</span>'
   /* 24.12.2026 Vladimir: AUTO +1 je uvek uključen – oznaka se ne prikazuje */''
   +(s.sim?'<button type="button" class="btn" data-mkst-sim title="Glumi jedan odštampan kalup">🧪 Probni Mark</button>':'')}
function mkMostPrati(el){if(window.__mkMostTm)return;let preth=null,radi=false;
  window.__mkMostTm=setInterval(async()=>{if(!(S.tab==="markice"&&S.mkSeg==="stampa"&&document.getElementById("mkSad"))){clearInterval(window.__mkMostTm);window.__mkMostTm=null;return}
    if(radi)return;radi=true;try{let o;try{const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),2500);const r=await fetch(MK_MOST+"/brojac",{cache:"no-store",signal:ac.signal});clearTimeout(tm);o=await r.json()}catch(e){o=null}
      if(!o){window.__mkMostPad=(window.__mkMostPad||0)+1;/* tek posle 3 uzastopna neuspeha MOST se prikazuje kao isključen */if(window.__mkMostPad>=3&&S.mkMost&&S.mkMost.ok){S.mkMost={ok:false,t:Date.now()};mkStampa($("#mkSad"))}return}window.__mkMostPad=0;
      if(!S.mkMost||!S.mkMost.ok){await mkMostStanje(true);mkStampa($("#mkSad"));return}
      S.mkMost.ezcad=o;const mk=document.getElementById("mkMark");if(mk&&o.ok)mk.textContent=mkBr(o.total);
      if(!o.ok){preth=null;return}
      if(preth===null||o.total<preth){preth=o.total;return}
      const dlt=o.total-preth;preth=o.total;if(!dlt||!mkAutoOn()||!mkJeLaser()&&!S.mkMost.sim)return;
      /* 24.12.2026 Vladimir: HID se broji uvek kad je otvoren HID kalup (12 markica = 6 pari po kalupu), bez obzira koji je fajl izabran – upis u Radni list */
      if(/HID/i.test(String(o.fajl||""))){await mkHidUpis(o.fajl,dlt,o.total);return}
      const NS=(S.mk.fajlovi||[]).filter(f=>f.status==="na_stampi"&&mkMoj(f)),f0=NS.find(f=>f.id===S.mkStIzb);
      if(!f0){mkBip();alert("⛔ Laser je odštampao kalup, a u Štampi nije izabran fajl!\n\nZaustavite laser, u Štampi izaberite fajl koji je u EzCAD-u, pa ispravite broj (dugme ISPRAVKA BROJA).");return}
      if(f0.umetak&&(f0.umetak.brojevi||[]).length){mkBip();toast("EzCAD: odštampan umetak – kliknite Nastavi kad je gotov");return}
      const los=mkKalupNeOdg(o.fajl,f0.tip);
      if(los){try{fetch(MK_MOST+"/log",{method:"POST",body:"auto NIJE upisano (kalup "+(o.fajl||"")+") "+(f0.ime||"")+" Mark "+o.total})}catch(e){}
        if(los==="HID")toast("HID kalup – ne upisuje se u „"+f0.ime+"“");
        else{mkBip();alert("⛔ STOP – u EzCAD-u je otvoren „"+los+"“, a na štampi je „"+f0.ime+"“!\n\nOvaj kalup NIJE upisan. Zaustavite laser i otvorite pravi kalup.")}
        return}
      for(let i=0;i<dlt;i++){const f=(S.mk.fajlovi||[]).find(x=>x.id===f0.id),b=f&&f.brojevi||[];if(!f)break;
        if(num(f.stampanoDo)>=b.length){mkBip();alert("⛔ STOP – laser je štampao, a fajl „"+f.ime+"“ je već odštampan do kraja!\n\nU laseru je možda STARI fajl. Zaustavite laser.");break}
        await mkPlusKalup($("#mkSad"),f)}
      try{fetch(MK_MOST+"/log",{method:"POST",body:"auto +"+dlt+" "+(f0.ime||"")+" Mark "+o.total})}catch(e){}
    }finally{radi=false}},1000)}
/* 🩺 DIJAGNOSTIKA (22.12.2026 Vladimir): svako jutro pre početka štampe – kalupi (isti kao zapamćeni ispravni, zaštićeni), tabele (Excel 97-2003, nisu menjane posle upisa),
   EzCAD (pokrenut, brojač, otvoren kalup prave vrste), disk. Sigurne popravke radi MOST (vraća ispravan kalup, izmenjeni čuva); ostalo ide kao izveštaj za Claude-a. */
const MK_EZD_REC={goveda_stampa:"GOVED",goveda_duplikati:"GOVED",goveda_duplikati_bez_II:"GOVED",ovce_stampa:"OVC",ovce_duplikati:"OVC",svinje_stampa:"SVIN",svinje_zute:"SVIN",svinje_bele:"SVIN",sel_c76:"C76",sel_okrugle:"OKRUG",sel_okrugle_farme:"OKRUG",sel_trakaste:"TRAK"};
const mkDanD=()=>{const d=new Date();return d.getFullYear()+"-"+mkP2(d.getMonth()+1)+"-"+mkP2(d.getDate())};
function mkDijagApp(){const P=[],NS=(S.mk.fajlovi||[]).filter(f=>f.status==="na_stampi"&&mkMoj(f)&&f.id===S.mkStIzb),e=(S.mkMost||{}).ezcad||{};
  P.push({grupa:"Aplikacija",naziv:"Prijava",stanje:mkJeLaser()?"ok":"greska",opis:mkJeLaser()?"prijavljen "+mkLaser():"nalog nije laser – prijavite se nalogom lasera"});
  const ov=mkOvajLaser();if(ov&&mkJeLaser()&&ov!==mkLaser())P.push({grupa:"Aplikacija",naziv:"Računar i laser",stanje:"greska",opis:"ovaj računar je "+ov+", a prijavljen je "+mkLaser()});
  P.push({grupa:"Aplikacija",naziv:"Ko štampa",stanje:mkRadnik()?"ok":"upoz",opis:mkRadnik()||"nije upisano ime radnika"});
  NS.forEach(f=>{const t=mkT(f.tip),rec=MK_EZD_REC[f.tip];if(!t)return;
    if(e.ok&&rec)P.push({grupa:"EzCAD",naziv:"Kalup za "+(MK_KRATKO[t.id]||t.naziv),stanje:String(e.fajl||"").toUpperCase().replace(/[^A-Z0-9]/g,"").includes(rec)?"ok":"greska",opis:"u EzCAD-u je otvoren „"+(e.fajl||"?")+"“"+(String(e.fajl||"").toUpperCase().replace(/[^A-Z0-9]/g,"").includes(rec)?"":" – a na štampi je "+(MK_KRATKO[t.id]||t.naziv)+"! Otvorite pravi kalup.")});
    const b=f.brojevi||[],d=Math.min(b.length,num(f.stampanoDo));if(d>=b.length)P.push({grupa:"Aplikacija",naziv:f.ime,stanje:"greska",opis:"odštampan do kraja, a i dalje je na štampi – kliknite CEO FAJL JE GOTOV"})});
  if(!NS.length)P.push({grupa:"Aplikacija",naziv:"Na štampi",stanje:"upoz",opis:"ništa nije na štampi"});
  return P}
async function mkDijagDlg(el,auto){const o=mkDlg("🩺 Dijagnostika"+(auto?" – jutarnja provera":""),"#111",'<p style="font-size:1.2rem">Proveravam…</p>');
  const s=await mkMostStanje(true);let D=null;
  if(s.ok){try{D=await (await fetch(MK_MOST+"/dijagnostika",{cache:"no-store"})).json()}catch(e){D=null}}
  const P=(D&&D.provere||[{grupa:"MOST",naziv:"Greenlab MOST",stanje:"greska",opis:"nije pokrenut na ovom računaru – pokrenite ikonicu GREENLAB MOST"}]).concat(mkDijagApp());
  const gr=P.filter(x=>x.stanje==="greska").length,uz=P.filter(x=>x.stanje==="upoz").length,boja={ok:"#0a7a3a",upoz:"#b35c00",greska:"#c8102e"},zn={ok:"✓",upoz:"⚠",greska:"✕"};
  const grupe=[...new Set(P.map(x=>x.grupa))];
  const telo='<div style="font-size:1.5rem;font-weight:900;margin:10px 0;color:'+(gr?"#c8102e":uz?"#b35c00":"#0a7a3a")+'">'+(gr?"✕ "+gr+" "+(gr===1?"greška":"grešaka")+" – štampa ne sme da počne dok se ne poprave":uz?"⚠ Sve radi, "+uz+" upozorenja":"✓ Sve je u redu – štampa može da počne")+'</div>'
    +grupe.map(g=>'<div style="font-weight:800;font-size:1.1rem;margin:12px 0 4px;text-transform:uppercase;color:#444">'+esc(g)+'</div>'+P.filter(x=>x.grupa===g).map((x,i)=>'<div style="display:flex;gap:10px;align-items:center;padding:6px 10px;border-left:6px solid '+boja[x.stanje]+';background:'+(x.stanje==="ok"?"#f3faf5":x.stanje==="upoz"?"#fff7ec":"#fdecee")+';margin:0 0 4px;border-radius:6px"><b style="color:'+boja[x.stanje]+';font-size:1.2rem;width:20px">'+zn[x.stanje]+'</b><div style="flex:1"><b>'+esc(x.naziv)+'</b><br><span style="font-size:.95rem">'+esc(x.opis)+'</span></div>'
      +(x.popravka?'<button type="button" class="btn" data-dj-pop="'+esc(x.popravka)+'" data-dj-ime="'+esc(x.ime||"")+'" style="font-weight:800">'+(x.popravka==="zapamti"?"Zapamti kalupe kao ispravne":x.popravka==="zakljucaj"?"🔒 Zaštiti":"🔧 Popravi")+'</button>':'')+'</div>').join("")).join("")
    +'<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;border-top:2px solid #111;padding-top:12px"><button type="button" class="btn" data-dj-ponovo style="font-weight:800">↻ Proveri ponovo</button>'
    +(s.ok?'<button type="button" class="btn" data-dj-izv title="Izveštaj ide u C:\GREENLAB MARKICE\LOG i na Drive – Claude na laseru ga pročita i reši">📄 Izveštaj za Claude-a</button>':'')
    +'<button type="button" class="btn '+(gr?"":"pri")+'" data-dj-ok style="margin-left:auto;font-weight:800">'+(gr?"Nastavi ipak (upisuje se)":"✓ U redu")+'</button></div>'
    +'<p class="note" style="margin-top:8px">'+(D?"Kalupi: "+esc(D.kalupi)+" · Tabele: "+esc(D.tabele):"")+'</p>';
  const box=o.querySelector("div>div");box.innerHTML=box.firstElementChild.outerHTML+telo;box.querySelector("[data-dlg-x]").onclick=mkDlgZatvori;
  const kraj=()=>{try{fetch(MK_MOST+"/log",{method:"POST",body:"dijagnostika "+(auto?"jutarnja ":"")+"greške "+gr+" upoz "+uz+(gr?" – NASTAVLJENO IPAK ("+(mkRadnik()||S.me||"")+")":"")})}catch(e){}};
  box.querySelector("[data-dj-ponovo]").onclick=()=>mkDijagDlg(el,auto);
  box.querySelector("[data-dj-ok]").onclick=()=>{if(gr&&!confirm("Ima "+gr+" grešaka. Nastaviti štampu ipak?\n\nOvo se upisuje u dnevnik MOSTA."))return;localStorage.setItem("mkDijagDan",mkDanD());localStorage.setItem("mkDijagGr",String(gr));kraj();mkDlgZatvori();if(el)mkStampa(el)};
  box.querySelectorAll("[data-dj-pop]").forEach(b=>b.onclick=async()=>{const sta=b.dataset.djPop,ime=b.dataset.djIme;
    if(sta==="zapamti"&&!confirm("Zapamtiti SADAŠNJE kalupe kao ispravne?\n\nUradite to samo kad ste proverili da su svi kalupi dobri (probna štampa). Posle toga svaka izmena kalupa se prijavljuje kao greška."))return;
    if(sta==="kalup"&&!confirm("Vratiti „"+ime+"“ na zapamćeni ispravan kalup?\n\nIzmenjeni se čuva u REZERVA\\KALUPI\\IZMENJENI. Kalup mora biti zatvoren u EzCAD-u."))return;
    b.disabled=true;let r;try{r=await (await fetch(MK_MOST+"/popravi?sta="+encodeURIComponent(sta)+"&ime="+encodeURIComponent(ime),{method:"POST",body:""})).json()}catch(e){r={ok:false,greska:e.message||String(e)}}
    alert((r.ok?"✓ ":"✕ ")+(r.poruka||r.greska||""));mkDijagDlg(el,auto)});
  const iz=box.querySelector("[data-dj-izv]");if(iz)iz.onclick=async()=>{const NS=(S.mk.fajlovi||[]).filter(f=>f.status==="na_stampi"&&mkMoj(f));
    const t="IZVEŠTAJ ZA CLAUDE-A – "+new Date().toLocaleString("sr-RS")+"\nLaser: "+mkLaser()+" · radnik: "+(mkRadnik()||"-")+" · aplikacija v"+(window.GL_VERZIJA||"")+"\n\nNA ŠTAMPI:\n"+(NS.map(f=>"- "+f.ime+" ("+f.tip+") odštampano "+num(f.stampanoDo)+" od "+(f.brojevi||[]).length).join("\n")||"- ništa")
      +"\n\nPROVERE:\n"+P.map(x=>(x.stanje==="ok"?"OK   ":x.stanje==="upoz"?"UPOZ ":"GREŠKA ")+x.grupa+" · "+x.naziv+" – "+x.opis).join("\n")
      +"\n\nZa Claude-a: pročitaj ovaj izveštaj i dnevnik MOSTA (C:\\GREENLAB MARKICE\\LOG), utvrdi uzrok grešaka i predloži popravku Vladimiru. Ne menjaj kalupe bez kopije i potvrde.";
    let r;try{r=await (await fetch(MK_MOST+"/izvestaj",{method:"POST",body:t})).json()}catch(e){r={ok:false}}
    alert(r.ok?"✓ Izveštaj sačuvan:\n"+r.fajl+(r.kopija?"\n\nKopija na Drive-u:\n"+r.kopija:"")+"\n\nNa ovom računaru recite Claude-u: „Pročitaj poslednji izveštaj dijagnostike i reši“.":"✕ Izveštaj nije sačuvan – MOST ne odgovara.")}}
/* OGLEDALO (22.12.2026 Vladimir: svi fajlovi lasera i na njegovom računaru): pripremljeni -> PRIPREMLJENI\<fajl>.txt (posle štampe prelazi u ODSTAMPANO),
   baza brojeva tog lasera -> BAZA BROJEVA\<fajl>.txt, celo stanje lasera jednom dnevno -> STANJE\stanje_<datum>_<laser>.json. Šalje se samo kad se nešto promeni. */
const mkTxtIme=f=>String(f.ime||f.id).replace(/\.xlsx?$/i,"").replace(/[\\/:*?"<>|]+/g,"_")+".txt";
async function mkOgledalo(){try{if(!mkJeLaser())return;const s=await mkMostStanje();if(!s.ok)return;const ja=mkLaser(),dan=mkDanD();
  const moji=(S.mkSvi||[]).filter(f=>mkVl(f)===ja),P=moji.filter(f=>f.status==="pripremljen"||f.status==="na_stampi");
  const kljuc=dan+"|"+moji.map(f=>f.id+":"+f.status+":"+num(f.stampanoDo)).join(",");if(kljuc===S.mkOgK)return;
  const red=f=>{const t=mkT(f.tip);return (f.ime||f.id)+"\r\n"+(t?t.naziv:f.tip)+" · "+ja+" · "+(f.status==="na_stampi"?"NA ŠTAMPI, odštampano "+num(f.stampanoDo):"pripremljen")+" · "+(f.brojevi||[]).length+" brojeva\r\n\r\n"+(f.brojevi||[]).join("\r\n")};
  let telo=P.map(f=>"@@FAJL|PRIPREMLJENI|"+mkTxtIme(f)+"\n"+red(f)+"\n").join("");
  const B=(S.brBaza&&S.brBaza.fajlovi||[]).filter(f=>f.laser===ja),og=new Set(JSON.parse(localStorage.getItem("mkOgBaza")||"[]"));
  for(const f of B){if(og.has(f.id))continue;try{const L=await mkBrojeviIzBaze(f);telo+="@@FAJL|BAZA BROJEVA|"+mkTxtIme({ime:(f.datum||"")+"_"+(f.vrsta||"")+"_"+(f.naziv||f.id),id:f.id})+"\n"+(f.naziv||"")+"\r\n"+(f.vrsta||"")+" · "+ja+" · uneto "+(f.datum||"")+" · "+L.length+" brojeva\r\n\r\n"+L.join("\r\n")+"\n";og.add(f.id)}catch(e){}}
  telo+="@@FAJL|STANJE|stanje_"+dan+"_"+ja+".json\n"+JSON.stringify({laser:ja,vreme:new Date().toISOString(),fajlovi:moji,bazaBrojeva:B.map(f=>({id:f.id,naziv:f.naziv,vrsta:f.vrsta,datum:f.datum,n:f.n,prvi:f.prvi,poslednji:f.poslednji}))})+"\n";
  telo+="@@KRAJ|PRIPREMLJENI|"+P.map(mkTxtIme).join(";")+"\n";
  const r=await (await fetch(MK_MOST+"/ogledalo",{method:"POST",body:telo})).json();if(r.ok){S.mkOgK=kljuc;localStorage.setItem("mkOgBaza",JSON.stringify([...og]))}}catch(e){console.warn("ogledalo",e)}}
/* markice sledećeg kalupa, onakve kakve izlaze sa lasera (bez naslova – naslov je u okviru) */
/* 23.12.2026 Vladimir: tri iste slike u jednom redu na dnu – brojevi, kalup iz EzCAD-a, kamera (svaka 480×360, isti raspored kao ploča) */
function mkKalupMali(t,f){const b=f.brojevi||[],d=Math.min(b.length,Math.max(0,num(f.stampanoDo)));if(d>=b.length)return '<div style="color:#0a7a3a;font-weight:900;font-size:1.3rem;margin:auto;text-align:center">✓ Fajl je odštampan do kraja</div>';
  const pon=t.ponovi||1,po=t.po||1,kol=t.pref==="D"||(t.pref==="S"&&po===6)||po===4?2:Math.min(po,po===6?3:po===9?5:4),red=Math.ceil(po/kol),cw=(472-4*(kol-1))/kol-8,ch=(352-4*(red-1))/red-6,boja=t.id==="svinje_bele"?"#ffffff":"#f5d90a";let h="";
  for(let i=0;i<po;i++){const k=b[d+Math.floor(i/pon)],poz=t.pref+(i+1);if(!k){h+='<div style="border:2px dashed #aaa;border-radius:8px;color:#777;display:flex;align-items:center;justify-content:center">'+poz+' prazno</div>';continue}
    const z=mkRazdvoji(t,k),V=t.vr(z.b,z.s),pol={};t.kol.forEach((c,j)=>pol[c]=V[j]);
    const R=t.kol.filter(c=>!["4","BAR","SLOVO","CEO","DRZ"].includes(c)).map(c=>String(pol[c]==null?"":pol[c]).trim()).filter(Boolean).map(s=>[s,1]);if(t.strane)R.unshift([String(pol.DRZ),.8]);if(pol["4"])R.push([String(pol["4"]),1.6]);if(!R.length)R.push([String(pol.CEO||pol.BAR||k),1]);
    const uk=R.reduce((a,x)=>a+x[1],0);
    h+='<div style="position:relative;background:'+boja+';color:#000;border:2px solid #222;border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Arial,sans-serif;font-weight:900;line-height:1;overflow:hidden;white-space:nowrap">'
      +'<span style="position:absolute;left:4px;top:2px;font-size:11px;color:#0a5a2a">'+poz+'</span>'+(pol.SLOVO?'<span style="position:absolute;right:4px;top:2px;font-size:14px">'+esc(pol.SLOVO)+'</span>':'')
      +R.map(([s,u])=>'<div style="font-size:'+Math.floor(Math.min(ch*.96*u/uk,cw/(s.length*.76),96))+'px">'+esc(s)+'</div>').join("")+'</div>'}
  return '<div style="display:grid;width:100%;height:100%;box-sizing:border-box;padding:4px;gap:4px;grid-template-columns:repeat('+kol+',minmax(0,1fr));grid-auto-rows:minmax(0,1fr)">'+h+'</div>'}
/* iseca iz slike EzCAD-a samo markice (crveno na radnoj površini); ako ih ne nađe, prikazuje belu ploču */
/* 23.12.2026 Vladimir: prozor aplikacije se skupi tačno na širinu tri slike (jednom po izabranom fajlu; samo kad je aplikacija svoj prozor na laseru) */
function mkProzor(el){const s=el.querySelector(":scope>.sec"),p=el.querySelector(".mks-p");if(!s||!p){S.mkProz=null;return}
  if(S.mkProz===S.mkStIzb||!mkJeLaser()||document.fullscreenElement||!matchMedia("(display-mode: standalone)").matches)return;S.mkProz=S.mkStIzb;
  const z=+localStorage.getItem("mkStZum")||.75,w=Math.ceil(1504*z)+62,h=Math.ceil(s.scrollHeight*z)+66;
  try{window.resizeTo(Math.min(screen.availWidth,w+outerWidth-innerWidth),Math.min(screen.availHeight,h+outerHeight-innerHeight))}catch(e){}}
function mkEzIseci(im,cv){const W=im.naturalWidth,H=im.naturalHeight,x0=Math.round(W*.2),x1=Math.round(W*.865),y0=Math.round(H*.19),y1=Math.round(H*.86),w=x1-x0,h=y1-y0;
  let L=w,R=-1,T=h,B=-1,n=0;try{const p=document.createElement("canvas");p.width=w;p.height=h;const g=p.getContext("2d",{willReadFrequently:true});g.drawImage(im,x0,y0,w,h,0,0,w,h);const a=g.getImageData(0,0,w,h).data;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(a[i]>200&&a[i+1]<70&&a[i+2]<70){n++;if(x<L)L=x;if(x>R)R=x;if(y<T)T=y;if(y>B)B=y}}}catch(e){n=0}
  let sx,sy,sw,sh;if(n>60){const m=Math.round(W*.008);sx=x0+L-m;sy=y0+T-m;sw=R-L+2*m;sh=B-T+2*m}else{sx=Math.round(W*.365);sy=Math.round(H*.205);sw=Math.round(W*.335);sh=Math.round(H*.64)}
  cv.width=960;cv.height=720;const k=Math.min(960/sw,720/sh),c=cv.getContext("2d");c.fillStyle="#fff";c.fillRect(0,0,960,720);c.imageSmoothingQuality="high";c.drawImage(im,sx,sy,sw,sh,(960-sw*k)/2,(720-sh*k)/2,sw*k,sh*k)}
/* kamera: vidi se samo ploča; klik na sliku = to mesto u sredinu, − i + = šire/bliže (pamti se na ovom računaru) */
function mkKamIz(){let o;try{o=JSON.parse(localStorage.getItem("mkKamIz"))}catch(e){}return Object.assign({x:.508,y:.32,h:.54},o||{})}
function mkKamPrim(){const v=document.getElementById("mkKamV");if(!v)return;const o=mkKamIz();v.style.cssText="position:absolute;left:50%;top:50%;width:auto;max-width:none;min-height:0;flex:none;border-radius:0;height:"+(100/o.h)+"%;transform:translate("+(-o.x*100)+"%,"+(-o.y*100)+"%)"}
function mkKamPom(e,z){const o=mkKamIz(),g=(a,q,b)=>Math.min(b,Math.max(a,q));if(z)o.h=g(.2,o.h*z,1);else{const r=document.getElementById("mkKamV").getBoundingClientRect();o.x=g(0,(e.clientX-r.left)/r.width,1);o.y=g(0,(e.clientY-r.top)/r.height,1)}localStorage.setItem("mkKamIz",JSON.stringify(o));mkKamPrim()}
function mkKalupMarkice(t,f){const b=f.brojevi||[],d=Math.min(b.length,Math.max(0,num(f.stampanoDo)));if(d>=b.length)return '<div style="color:#fff;font-size:1.3rem;padding:20px;text-align:center">✓ Fajl je odštampan do kraja</div>';
  const pon=t.ponovi||1,po=t.po||1,P=[];for(let i=0;i<po;i++){const k=b[d+Math.floor(i/pon)];P.push([t.pref+(i+1),k])}
  const kol=t.pref==="D"?2:Math.min(po,po===6?3:po===9?5:4);
  return '<div style="display:grid;grid-template-columns:repeat('+kol+',minmax(0,1fr));gap:10px">'+P.map(([poz,k],i)=>mkMarkica(t,poz,k,i)).join("")+'</div>'}

/* ↩ NAZAD i ⚡ HITNO (14.12.2026 Vladimir): u laser se upisuje kratak fajl samo sa tim kalupom/brojevima;
   kad se odštampa, „Nastavi“ vraća u laser OSTATAK fajla (od prvog neodštampanog broja) – laser kreće od prve strane i nastavlja gde je stao */
/* 14.12.2026 Vladimir: „ti automatski zapamti koji je zadnji broj odštampan i koji je kalup po redu“ – EzCAD ne javlja nazad, pa svaki kalup = klik „+1“ ili glas ŠTAMPA */
async function mkStNapred(el,t,f,d){const b=f.brojevi||[];
  if(!mkRadnik()){alert("Prvo gore upišite ko štampa (ime radnika).");return}
  {const pre=Math.min(b.length,Math.max(0,num(f.stampanoDo)));if(d!==pre)await mkRlUpis(t,f,d-pre)}
  try{const v=new Date().toISOString();await db.doc("markiceFajlovi/"+f.id).update({stampanoDo:d,stampanoVreme:v,stampanoKo:mkRadnik()||S.me||""});f.stampanoDo=d;f.stampanoVreme=v;
    const kb=mkKb(t);toast("✓ Kalup "+Math.ceil(d/kb)+" od "+Math.ceil(b.length/kb)+" · poslednji "+(d?mkBrPrik(t,b[d-1]):"–"));mkStampa(el);if(d===b.length&&b.length)await mkOdstampaj(t,f)}catch(e){toast("Nije sačuvano: "+(e.message||e))}}
/* #15 (21.12.2026 LASER2, 22.12. Vladimir): kalup u EzCAD-u se NIKAD ne čuva i uvek stoji na Line no. 2.
   Pri prekidu aplikacija upisuje u tabelu za laser samo ostatak fajla (od prvog neodštampanog broja), pa nastavak opet kreće od reda 2. */
async function mkPrekid(_,t,f){const b=f.brojevi||[],d=Math.min(b.length,Math.max(0,num(f.stampanoDo)));if(d<=0||d>=b.length)return false;const ost=b.slice(d);
  if(!confirm("PREKID ŠTAMPE – "+f.ime+"\n\nOdštampano: "+mkBr(d)+" br. (poslednji "+mkBrPrik(t,b[d-1])+")\nOstatak: "+mkBr(ost.length)+" br., prvi "+mkBrPrik(t,ost[0])+"\n\nDa li je poslednji odštampani broj tačan? Ako nije, prvo ga ispravite (polje Ispravka).\n\nDA = u laser se upisuje samo ostatak."))return false;
  let gde;try{gde=await mkPreuzmiXls(t,ost,t.fajl)}catch(e){alert("✗ Ostatak NIJE upisan:\n"+(e.message||e));return false}
  try{await db.doc("markiceFajlovi/"+f.id).update({prekidi:firebase.firestore.FieldValue.arrayUnion({vreme:new Date().toISOString(),od:d,prvi:ost[0],laser:mkLaser(),ko:mkRadnik()||S.me||""})})}catch(e){}
  alert((gde==="folder"?"✓ U folder za laser upisan je OSTATAK fajla":"✓ Ostatak je preuzet kao „"+t.fajl+"“ – premestite ga u folder koji EzCAD čita")+" (od broja "+mkBrPrik(t,ost[0])+").\n\nU EzCAD-u:\n1. Zatvorite kalup BEZ čuvanja (pitanje „Save?“ → No / Ne).\n2. Kad nastavljate, otvorite kalup ponovo – kreće od reda 2, a to je broj "+mkBrPrik(t,ost[0])+".\n\nU aplikaciji fajl ostaje na štampi i nastavlja se brojanje kalupa.");
  return true}
async function mkPlusKalup(el,f){const t=mkT(f.tip),b=f.brojevi||[],d=Math.min(b.length,Math.max(0,num(f.stampanoDo)));if(d>=b.length)return;const d1=Math.min(b.length,d+mkKb(t));await mkStNapred(el,t,f,d1);try{mkPakPosle(t,f,d,d1)}catch(e){console.warn("pakovanje",e)}}
const MK_HITNO=false; /* 14.12.2026 Vladimir: HITNO za sada ne – „idemo regularno“; kod ostaje spreman */
const mkKb=t=>Math.max(1,Math.round((t.po||1)/(t.ponovi||1)));
const mkMojNS=()=>{const N=(S.mk.fajlovi||[]).filter(f=>f.status==="na_stampi"&&mkMoj(f));return N.find(f=>f.naStampiLaser===mkLaser())||N[0]};
function mkUmetakHtml(t,f){const u=f.umetak;if(!u||!(u.brojevi||[]).length)return"";const nz=u.vrsta==="nazad",c=nz?"#b35c00":"#c8102e";
  return '<div style="margin-top:16px;border:4px solid '+c+';border-radius:14px;padding:14px 18px;background:'+(nz?"#fff4e5":"#fdecee")+'">'
   +'<div style="font-size:clamp(1.6rem,2.6vw,2.4rem);font-weight:900;color:'+c+'">'+(nz?"↩ U LASERU JE PONOVLJENI KALUP":"⚡ U LASERU SU HITNI BROJEVI")+'</div>'
   +'<div style="font-size:clamp(1.3rem,2vw,1.9rem);font-weight:800;margin:8px 0">'+u.brojevi.map(k=>esc(mkBrPrik(t,k))).join(" · ")+'</div>'
   +'<div style="font-size:1.15rem;margin-bottom:10px">Odštampajte ovo na laseru, pa kliknite (ili recite „ŠTAMPA“) – u laser se vraća ostatak fajla od broja <b>'+esc(mkBrPrik(t,(f.brojevi||[])[Math.min((f.brojevi||[]).length-1,Math.max(0,num(f.stampanoDo)))]||""))+'</b>.</div>'
   +'<div style="display:flex;gap:12px;flex-wrap:wrap"><button type="button" class="btn pri" data-mkst-nast="'+esc(f.id)+'" style="font-size:1.4rem;padding:12px 24px;font-weight:800">✓ ODŠTAMPANO – nastavi štampu</button>'
   +'<button type="button" class="btn" data-mkst-odus="'+esc(f.id)+'" style="font-size:1.1rem;padding:12px 18px">✕ Odustani</button></div></div>'}
async function mkUmetakSalji(el,t,f,brojevi,vrsta){if(!brojevi.length)return;
  if(!mkRadnik()){alert("Prvo gore upišite ko štampa (ime radnika).");return}
  let gde;try{gde=await mkPreuzmiXls(t,brojevi,t.fajl)}catch(e){alert(e.message||e);return}
  const u={vrsta,brojevi,vreme:new Date().toISOString(),laser:mkLaser(),ko:mkRadnik()};
  try{await db.doc("markiceFajlovi/"+f.id).update({umetak:u});f.umetak=u}catch(e){toast("Nije sačuvano: "+(e.message||e))}
  mkDlgZatvori();
  if(gde!=="folder")alert("Fajl je preuzet kao „"+t.fajl+"“ – premestite ga u C:\\MARKICE (zamenite stari).");else toast((vrsta==="nazad"?"↩ U laseru: ponovljeni kalup":"⚡ U laseru: hitni brojevi")+" ("+brojevi.length+")");
  mkStampa(el)}
async function mkUmetakKraj(el,t,f,odstampano){const u=f.umetak||{},b=f.brojevi||[],d=Math.min(b.length,Math.max(0,num(f.stampanoDo))),ost=b.slice(d);
  let gr=null;if(ost.length){try{const g=await mkPreuzmiXls(t,ost,t.fajl);if(g!=="folder")alert("Ostatak fajla je preuzet kao „"+t.fajl+"“ – premestite ga u C:\\MARKICE.")}catch(e){gr=e.message||String(e)}}
  if(odstampano&&(u.brojevi||[]).length)await mkRlUpis(t,f,u.kom?u.kom/(t.mpb||t.ponovi||1):u.brojevi.length,{napomena:u.vrsta==="nazad"?"ponovljen kalup (greška u štampi)":"hitno / naknadno",umetak:u.vrsta||"",brojevi:u.brojevi});
  try{await db.doc("markiceFajlovi/"+f.id).update({umetak:firebase.firestore.FieldValue.delete(),...(odstampano?{umeci:firebase.firestore.FieldValue.arrayUnion({...u,gotovo:new Date().toISOString()})}:{})});delete f.umetak}catch(e){toast("Nije sačuvano: "+(e.message||e))}
  if(gr)alert("✗ Ostatak fajla NIJE upisan u folder:\n"+gr);else toast(ost.length?"✓ Laser nastavlja od "+mkBrPrik(t,ost[0]):"✓ Gotovo – u fajlu nema više brojeva");
  await mkUcitaj(true);mkStampa(el)}
function mkDlgZatvori(){const o=document.getElementById("mkDlg");if(o)o.remove();S.mkDlgSalji=null}
function mkDlg(naslov,boja,telo){mkDlgZatvori();const o=document.createElement("div");o.id="mkDlg";
  o.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px";
  o.innerHTML='<div style="background:#fff;border:4px solid '+boja+';border-radius:16px;padding:20px 24px;max-width:900px;width:100%;max-height:90vh;overflow:auto"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><div style="font-size:2rem;font-weight:900;color:'+boja+'">'+naslov+'</div><button type="button" class="btn" data-dlg-x style="font-size:1.3rem;padding:6px 14px">✕</button></div>'+telo+'</div>';
  document.body.appendChild(o);o.querySelector("[data-dlg-x]").onclick=mkDlgZatvori;o.onclick=e=>{if(e.target===o)mkDlgZatvori()};return o}
/* 16.12.2026 Vladimir: ⚠ GREŠKA U ŠTAMPI – iskačući prozor: koja greška → „Ponavljamo lošu štampu ovog kalupa“ ili „U redu je, idemo dalje“.
   Kasnije ga otvara i kamera sama (mkGreskaDlg(el,t,f,vrsta)). Greška se beleži u markiceFajlovi/{id}.greskeStampe[] */
const MK_GRESKE=[["deo","Nije odštampan deo markice","npr. RS broj, MPŠV, barkod"],["pomeren","Pomeren kalup","cela štampa pomerena"],["bled","Bled ili slab otisak","laser slabo pekao"],["broj","Pogrešan broj","broj ne odgovara spisku"],["stao","Laser stao usred kalupa","nije završio kalup"],["drugo","Nešto drugo","upišite šta"]];
const MK_GR_PORUKA={deo:"Nije odštampan deo markice (npr. RS broj)!",pomeren:"Pomeren kalup – nije dobra štampa!",bled:"Bled ili slab otisak – nije dobra štampa!",broj:"Pogrešan broj na markici!",stao:"Laser je stao usred kalupa!"};
function mkGreskaDlg(el,t,f,vrsta){document.getElementById("mkGrD")?.remove();const kb=mkKb(t),b=f.brojevi||[],d=Math.min(b.length,Math.max(0,num(f.stampanoDo))),kal=Math.max(1,Math.ceil(d/kb)),pon=t.ponovi||1;
  const kb0=Math.max(0,(kal-1)*kb),KB=b.slice(kb0,Math.min(kb0+kb,b.length)),POZ=[];for(let p=0;p<(t.po||1);p++){const k=KB[Math.floor(p/pon)];if(k!=null)POZ.push({p,k,ime:(t.pref||"")+(p+1)+(t.pref==="D"?(p%2?" · muška":" · ženska"):"")})}
  const sel=new Set();let tx="";
  const o=document.createElement("div");o.id="mkGrD";o.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;font-family:Tahoma,Arial,sans-serif";
  const B="font:inherit;font-size:1.15rem;padding:12px 16px;border:2px solid #111;border-radius:10px;background:#fff;cursor:pointer;text-align:left";
  const korak1=()=>'<div style="font-size:1.4rem;font-weight:800;color:#c8102e;margin-bottom:4px">⚠ Šta nije u redu?</div><div style="color:#333;margin-bottom:10px">'+esc(t.naziv)+' · kalup '+mkBr(kal)+'</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'+MK_GRESKE.map(([k,n,o2])=>'<button type="button" data-grv="'+k+'" style="'+B+'"><b>'+n+'</b><br><small style="color:#555">'+o2+'</small></button>').join("")+'</div>'
    +'<div style="display:flex;gap:8px;justify-content:space-between;margin-top:14px;flex-wrap:wrap"><button type="button" data-grceo style="'+B+';font-size:1rem">↻ Ceo fajl ponovo u laser</button><button type="button" data-grx style="'+B+';font-size:1rem">Zatvori</button></div>';
  const korak2=v=>{const svi=sel.size===POZ.length,deo=sel.size>0&&!svi&&!t.goreDole;
    return '<div style="font-size:1.45rem;font-weight:900;color:#c8102e;margin-bottom:2px">⚠ '+esc(v==="drugo"?(tx||"Greška u štampi"):MK_GR_PORUKA[v])+'</div><div style="color:#333;margin-bottom:10px">'+esc(t.naziv)+' · kalup '+mkBr(kal)+'</div>'
    +(v==="drugo"?'<input id="mkGrTx" value="'+esc(tx)+'" placeholder="Šta nije u redu?" style="font:inherit;font-size:1.1rem;padding:8px 10px;border:2px solid #111;border-radius:8px;width:100%;box-sizing:border-box;margin-bottom:10px">':"")
    +'<div style="font-weight:700;margin:4px 0 6px">Na kojoj markici je greška? <span style="font-weight:400;color:#555">(kliknite jednu ili više)</span> <button type="button" data-grsve style="font:inherit;font-size:.9rem;padding:2px 10px;border:1px solid #111;border-radius:6px;background:#fff;cursor:pointer">'+(svi?"Poništi":"Sve")+'</button></div>'
    +'<div style="display:grid;grid-template-columns:repeat('+Math.min(POZ.length,t.pref==="D"?2:3)+',1fr);gap:8px;margin-bottom:12px">'+POZ.map(z=>{const on=sel.has(z.p);return '<button type="button" data-grp="'+z.p+'" style="font:inherit;padding:10px;border:3px solid '+(on?"#c8102e":"#999")+';border-radius:10px;background:'+(on?"#fee2e2":"#fffbe6")+';cursor:pointer"><div style="font-size:.85rem;color:#555">'+esc(z.ime)+'</div><div style="font-size:1.15rem;font-weight:800">'+esc(mkBrPrik(t,z.k))+'</div>'+(on?'<div style="color:#c8102e;font-weight:800">✗ greška</div>':"")+'</button>'}).join("")+'</div>'
    +(sel.size?'<div style="margin-bottom:12px;font-size:1rem;color:#333">„Ponavljamo štampu“: u laser idu brojevi <b>samo za označene markice</b>. Dobre izvadite, praznu markicu stavite na označeno mesto.</div>':"")
    +'<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px"><button type="button" data-grpon style="'+B+';border-color:#b35c00;color:#b35c00;font-weight:900;text-align:center">↩ Ponavljamo štampu</button><button type="button" data-grsn style="'+B+';border-color:#0a7a3a;color:#0a7a3a;font-weight:900;text-align:center">💾 Snimi i idi dalje</button><button type="button" data-grdalje style="'+B+';text-align:center">Idi dalje</button></div>'};
  const kutija=h=>{o.innerHTML='<div style="background:#fff;border:3px solid #c8102e;border-radius:16px;padding:18px 22px;width:min(680px,100%);max-height:92vh;overflow:auto">'+h+'</div>'};
  const beleži=async(v,odluka)=>{try{await db.doc("markiceFajlovi/"+f.id).update({greskeStampe:firebase.firestore.FieldValue.arrayUnion({vrsta:v,naziv:v==="drugo"?tx:MK_GR_PORUKA[v],tekst:tx||"",kalup:kal,markice:POZ.filter(z=>sel.has(z.p)).map(z=>z.ime.split(" ")[0]+" "+z.k),odluka,vreme:new Date().toISOString(),ko:mkRadnik()||S.me||"",laser:mkLaser()})})}catch(e){console.warn("greska upis",e)}};
  const idi2=v=>{kutija(korak2(v));const tI=o.querySelector("#mkGrTx");if(tI)tI.oninput=()=>{tx=tI.value};
    o.querySelectorAll("[data-grp]").forEach(x=>x.onclick=()=>{const p=+x.dataset.grp;sel.has(p)?sel.delete(p):sel.add(p);idi2(v)});
    o.querySelector("[data-grsve]").onclick=()=>{if(sel.size===POZ.length)sel.clear();else POZ.forEach(z=>sel.add(z.p));idi2(v)};
    o.querySelector("[data-grdalje]").onclick=()=>o.remove();
    o.querySelector("[data-grsn]").onclick=async()=>{if(!sel.size&&!confirm("Niste označili markicu sa greškom. Snimiti ipak?"))return;o.remove();await beleži(v,"snimljeno, nastavljeno");toast("💾 Greška snimljena – idemo dalje")};
    o.querySelector("[data-grpon]").onclick=async()=>{if(!sel.size){alert("Označite markicu (ili „Sve“) na kojoj je greška.");return}if(!d){alert("Još ništa nije upisano kao odštampano – nema kalupa za ponavljanje.");return}
      const samo=!t.goreDole&&sel.size<POZ.length;o.remove();await beleži(v,samo?"ponovljene označene markice":"ponovljen ceo kalup");
      if(!samo){mkUmetakSalji(el,t,f,KB,"nazad");return}
      if(!mkRadnik()){alert("Prvo gore upišite ko štampa (ime radnika).");return}
      const R=mkRedovi(t,KB),H=R[0],red=[];for(let p=0;p<t.po;p++){const z=POZ.find(q=>q.p===p);const c=t.kol.length;for(let c0=0;c0<c;c0++)red.push(z&&sel.has(p)?R[2][p*c+c0]:" ")}
      let gde;try{gde=await mkPreuzmiXls(t,{redovi:[H,R[1],red,R[R.length-1]]},t.fajl)}catch(e){alert(e.message||e);return}
      const u={vrsta:"nazad",brojevi:[...new Set(POZ.filter(z=>sel.has(z.p)).map(z=>z.k))],kom:sel.size,vreme:new Date().toISOString(),laser:mkLaser(),ko:mkRadnik()};
      try{await db.doc("markiceFajlovi/"+f.id).update({umetak:u});f.umetak=u}catch(e){toast("Nije sačuvano: "+(e.message||e))}
      if(gde!=="folder")alert("Fajl je preuzet kao „"+t.fajl+"“ – premestite ga u C:\\MARKICE (zamenite stari).");else toast("↩ U laseru: samo označene markice ("+sel.size+")");mkStampa(el)}};
  kutija(korak1());o.querySelectorAll("[data-grv]").forEach(x=>x.onclick=()=>idi2(x.dataset.grv));o.querySelector("[data-grx]").onclick=()=>o.remove();
  o.querySelector("[data-grceo]").onclick=async()=>{o.remove();try{const g=await mkPreuzmiXls(t,f.brojevi,t.fajl);toast(g==="folder"?"✓ Ponovo upisano: "+t.fajl:"✓ Preuzeto kao „"+t.fajl+"“")}catch(e){alert(e.message||e)}};
  document.body.appendChild(o);if(vrsta)idi2(vrsta)}
function mkNazadDlg(el,t,f){const b=f.brojevi||[],d=Math.min(b.length,Math.max(0,num(f.stampanoDo))),kb=mkKb(t);
  if(f.umetak){alert("U laseru je već umetak – prvo ga završite (Nastavi) ili odustanite.");return}
  const K=[];for(let e=d;e>0&&K.length<12;e-=kb)K.push(b.slice(Math.max(0,e-kb),e));
  if(!K.length){alert("Još ništa nije upisano kao odštampano.\n\nUpišite poslednji odštampani broj (polje „Upiši“), ili koristite ⚡ HITNO i ukucajte broj koji treba ponoviti.");return}
  const o=mkDlg("↩ NAZAD – koji kalup ponovo?","#b35c00",'<div style="font-size:1.15rem;margin:8px 0 12px">Označen je <b>poslednji odštampani kalup</b>. Možete označiti i ranije. Kliknite „Pošalji u laser“ ili recite <b>„ŠTAMPA“</b>.</div>'
    +'<div style="display:grid;gap:8px">'+K.map((g,i)=>'<label style="display:flex;gap:14px;align-items:center;border:2px solid #111;border-radius:10px;padding:10px 14px;font-size:1.5rem;font-weight:800;cursor:pointer"><input type="checkbox" data-k="'+i+'"'+(i?"":" checked")+' style="width:26px;height:26px"><span style="font-size:1rem;font-weight:400;color:#555;min-width:110px">'+(i?i+1+". unazad":"poslednji")+'</span>'+g.map(k=>esc(mkBrPrik(t,k))).join(" · ")+'</label>').join("")+'</div>'
    +'<div style="display:flex;gap:12px;margin-top:16px"><button type="button" class="btn pri" data-dlg-ok style="font-size:1.5rem;padding:12px 26px;font-weight:800">↩ Pošalji u laser</button></div>');
  const salji=()=>{const L=[];[...o.querySelectorAll("[data-k]")].filter(c=>c.checked).map(c=>+c.dataset.k).sort((a,b)=>b-a).forEach(i=>L.push(...K[i]));if(!L.length){alert("Označite bar jedan kalup.");return}mkUmetakSalji(el,t,f,L,"nazad")};
  o.querySelector("[data-dlg-ok]").onclick=salji;S.mkDlgSalji=salji}
function mkHitnoDlg(el,t,f){if(f.umetak){alert("U laseru je već umetak – prvo ga završite (Nastavi) ili odustanite.");return}
  if(t.sel){alert("Za selekcijske markice HITNO još nije podešeno – napravite novi fajl u Pripremi.");return}
  const o=mkDlg("⚡ HITNO – unesi broj","#c8102e",'<div style="font-size:1.15rem;margin:8px 0 12px">'+esc(t.naziv)+': upišite broj koji je promakao ili hitno treba – <b>svaki broj u novom redu</b> ('+t.cif+' cifara'+(t.slovo?', može sa slovom napred, npr. I710945001':'')+', RS nije potrebno).</div>'
    +'<textarea data-dlg-in rows="5" style="width:100%;font-size:1.8rem;font-weight:800;padding:10px;border:3px solid #111;border-radius:10px;font-family:Tahoma,Arial,sans-serif"></textarea>'
    +'<div data-dlg-gr style="color:#c8102e;font-size:1.2rem;font-weight:700;margin-top:6px"></div>'
    +'<div style="display:flex;gap:12px;margin-top:14px"><button type="button" class="btn pri" data-dlg-ok style="font-size:1.5rem;padding:12px 26px;font-weight:800">⚡ Pošalji u laser</button></div>');
  const ta=o.querySelector("[data-dlg-in]");setTimeout(()=>ta.focus(),50);
  const salji=()=>{const L=[],G=[];String(ta.value||"").split(/[\n,;]+/).map(x=>x.trim().toUpperCase().replace(/^RS/,"").replace(/[\s.\-]/g,"")).filter(Boolean).forEach(x=>{if(t.strane&&mkStrani(x)){L.push(x);return}const m=x.match(/^([A-Z]?)(\d+)$/);if(!m||m[2].length!==t.cif||(m[1]&&!t.slovo))G.push(x);else L.push(t.slovo?(m[1]||"I")+m[2]:m[2])});
    if(G.length){o.querySelector("[data-dlg-gr]").textContent="Neispravno ("+t.cif+" cifara): "+G.join(", ");return}if(!L.length){o.querySelector("[data-dlg-gr]").textContent="Upišite bar jedan broj.";return}
    const ima=new Set((f.brojevi||[]).map(String)),van=L.filter(k=>!ima.has(k));if(van.length&&!confirm("Ovi brojevi NISU u fajlu na štampi:\n"+van.join(", ")+"\n\nIpak štampati?"))return;
    mkUmetakSalji(el,t,f,L,"hitno")};
  o.querySelector("[data-dlg-ok]").onclick=salji;S.mkDlgSalji=salji}
/* 🎤 glasovne komande (Chrome, srpski): ŠTAMPA = potvrdi/nastavi, NAZAD = ponovi kalup, HITNO = unos broja, ODUSTANI = zatvori prozor */
function mkGlasStop(){S.mkGlasRadi=0;try{if(window.__mkGR)window.__mkGR.abort()}catch(e){}window.__mkGR=null}
function mkGlasStart(el){const st=document.getElementById("mkGlasSt"),SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){if(st){st.style.color="#c8102e";st.textContent="Ovaj pregledač ne podržava glas – koristite Chrome."}return}
  S.mkGlasEl=el;if(window.__mkGR){if(st)st.textContent="🎤 slušam…"+(S.mkGlasZad?" (čuo: „"+S.mkGlasZad+"“)":"");return}
  const r=new SR();r.lang="sr-RS";r.continuous=true;r.interimResults=false;r.maxAlternatives=3;window.__mkGR=r;S.mkGlasRadi=1;
  const pis=x=>{const s=document.getElementById("mkGlasSt");if(s)s.textContent=x};pis("🎤 slušam…");
  r.onresult=e=>{const res=e.results[e.results.length-1];const alt=[...res].map(a=>a.transcript.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"dj")).join(" | ");
    const k=MK_HITNO&&/hitn|хитн/.test(alt)?"hitno":/nazad|назад/.test(alt)?"nazad":/odust|otkaz|одуст|откаж/.test(alt)?"odustani":/stamp|штамп|shtamp/.test(alt)?"stampa":"";
    S.mkGlasZad=res[0].transcript.trim();pis("🎤 čuo: „"+S.mkGlasZad+"“"+(k?" → "+k.toUpperCase():""));if(k)mkGlasKomanda(k)};
  r.onerror=e=>{if(e.error==="not-allowed"){localStorage.setItem("mkGlas","0");pis("Mikrofon nije dozvoljen (ikonica 🎤 u adresnoj traci).");S.mkGlasRadi=0}};
  r.onend=()=>{window.__mkGR=null;if(S.mkGlasRadi&&localStorage.getItem("mkGlas")==="1"&&S.tab==="markice"&&S.mkSeg==="stampa")setTimeout(()=>{if(!window.__mkGR&&S.mkGlasRadi)mkGlasStart(S.mkGlasEl)},300)};
  try{r.start()}catch(e){}}
function mkGlasKomanda(k){const el=S.mkGlasEl||$("#mkSad"),f=mkMojNS();
  if(k==="odustani"){mkDlgZatvori();return}
  if(k==="stampa"){if(S.mkDlgSalji){S.mkDlgSalji();return}if(f&&f.umetak){mkUmetakKraj(el,mkT(f.tip),f,true);return}
    if(f){if(S.mkGlasZadnje&&Date.now()-S.mkGlasZadnje<4000){toast("Već upisano – sačekajte sledeći kalup.");return}S.mkGlasZadnje=Date.now();mkPlusKalup(el,f)}else toast("Ništa nije na štampi.");return}
  if(!f){toast("Ništa nije na štampi.");return}
  if(k==="nazad")mkNazadDlg(el,mkT(f.tip),f);else if(k==="hitno")mkHitnoDlg(el,mkT(f.tip),f)}

// STANJE: spisak vrsta (Vladimir 6.12.2026): Goveda, Ovce, Svinje, Svinje HID, Duplikati goveda, Duplikati ovce, Selekcijske goveda
const MK_STANJE=[["Goveda",["goveda_stampa"]],["Ovce",["ovce_stampa"]],["Svinje",["svinje_stampa","svinje_zute","svinje_bele"]],["Duplikati goveda",["goveda_duplikati"]],["Duplikati ovce",["ovce_duplikati"]],["Selekcijske goveda",["goveda_duplikati_bez_II"]],["Selekcijske C-76",["sel_c76"],1],["Selekcijske okrugle",["sel_okrugle"],1],["Selekcijske okrugle selekcijske",["sel_okrugle_farme"],1],["Selekcijske trakaste",["sel_trakaste"],1]];
/* selekcijske (9.12.2026): nema HID/zaduženja – broji se ono što je upisano u Radni list kao odštampano */
function mkStanje(el){
  const F=S.mk.fajlovi,B=S.brBaza?.fajlovi||[];
  const za=t=>{const L=F.filter(f=>f.tip===t.id),z=s=>L.filter(f=>f.status===s).reduce((a,f)=>a+num(f.n),0);
    const sir=t.kontingent?0:(S.mk.sirovi||[]).filter(f=>f.tip===t.id).reduce((a,f)=>a+num(f.n),0);
    return{zad:t.boja?0:((t.izvor==="uprava"?B.filter(f=>f.vrsta===t.vrsta).reduce((a,f)=>a+num(f.n),0):0)+sir)||L.reduce((a,f)=>a+num(f.n),0),pr:z("pripremljen"),ns:z("na_stampi"),od:z("odstampan"),fp:L.filter(f=>f.status==="pripremljen").length,fo:L.filter(f=>f.status==="odstampan").length}};
  try{rlPretplati()}catch(e){}
  const rlN=n=>{try{return rlSve().reduce((a,x)=>a+(x.stavke||[]).filter(s=>s.a===n).reduce((b,s)=>b+num(s.k),0),0)}catch(e){return 0}};
  const R=MK_STANJE.map(([naz,ids,rl])=>{const r={naz,ima:ids.length>0||!!rl,rl:!!rl,zad:0,pr:0,ns:0,od:0,fp:0,fo:0};ids.forEach(id=>{const x=za(mkT(id));for(const k in x)r[k]+=x[k]});return r});
  const sum=k=>R.filter(r=>!r.rl).reduce((a,r)=>a+r[k],0),proc=r=>r.zad?Math.round(r.od/r.zad*100):0;
  const traka=r=>'<span class="mk-tr" title="odštampano '+mkBr(r.od)+' od '+mkBr(r.zad)+'"><i style="width:'+Math.min(100,proc(r))+'%;background:#16a34a"></i><i style="width:'+(r.zad?Math.min(100-proc(r),(r.pr+r.ns)/r.zad*100):0)+'%;background:#bbf7d0"></i></span>'+proc(r)+'%';
  el.innerHTML=mkPlocice([[mkBr(sum("zad")),"Zaduženo","#111"],[mkBr(sum("pr")),"Pripremljeno","#2563eb"],[mkBr(sum("ns")),"Na štampi","#eab308"],[mkBr(sum("od")),"Odštampano","#16a34a"],[mkBr(Math.max(0,sum("zad")-sum("od"))),"Preostalo","#c8102e"]])
    +'<div class="sec"><h3>Stanje po vrsti markica <small>broj brojeva</small></h3><div class="mk-sk mk-sk3"><table class="mk-t mk-st"><thead><tr><th>Vrsta</th><th class="n">Zaduženo</th><th class="n">Pripremljeno</th><th class="n">Na štampi</th><th class="n">Odštampano</th><th class="n">Preostalo</th><th>Odštampano</th></tr></thead><tbody>'
    +R.map(r=>r.rl?'<tr><td>'+esc(r.naz)+'</td><td class="n">—</td><td class="n" title="'+r.fp+' fajl(ova)">'+mkBr(r.pr)+'</td><td class="n">'+mkBr(r.ns)+'</td><td class="n" title="'+r.fo+' fajl(ova)"><b>'+mkBr(r.od)+'</b></td><td class="n">—</td><td><small class="note">fajlovi iz programa</small></td></tr>':r.ima?'<tr><td>'+esc(r.naz)+'</td><td class="n">'+mkBr(r.zad)+'</td><td class="n" title="'+r.fp+' fajl(ova)">'+mkBr(r.pr)+'</td><td class="n">'+mkBr(r.ns)+'</td><td class="n" title="'+r.fo+' fajl(ova)">'+mkBr(r.od)+'</td><td class="n">'+mkBr(Math.max(0,r.zad-r.od))+'</td><td>'+traka(r)+'</td></tr>'
      :'<tr class="mk-nema"><td>'+esc(r.naz)+'</td><td colspan="6">matrica još nije uneta</td></tr>').join("")+'</tbody></table></div>'
    +'<p class="note" style="margin:6px 0 0">Potvrda „Odštampano“ u Pripremljenim fajlovima automatski prebacuje fajl u odštampane.</p></div>'
    // „Kome je otišao broj?“ – premešteno iz kartice Brojevi (Vladimir 7.12.2026)
    +'<div class="sec br-okv" style="--c:#0f766e;--cb:#ecfdf5"><h3>🔎 Kome je otišao broj?</h3><div style="display:flex;gap:8px"><input id="brQ" placeholder="npr. RS7179651000, barkod ili broj čipa" value="'+esc(S.brQ||"")+'" style="flex:1;min-width:0;max-width:420px;font-family:ui-monospace,Consolas,monospace" autocomplete="off"><button class="btn pri" data-brq="1">Traži</button></div><div id="brRez" style="margin-top:8px">'+(S.brRez||"")+'</div></div>'}

// BAZA BROJEVA: jedno polje za sve ulazne (sirove) fajlove – program prepozna vrstu i razvrsta (Vladimir 6.12.2026)
//  • prvo obeležavanje od Uprave (ovce, goveda, svinje) → baza brojeva (kartica Brojevi, brUvoz)
//  • duplikati goveda od Uprave, duplikati ovce i goveda bez II od klijenata → markiceFajlovi status „sirov“
const MK_OKVIRI=[["Goveda","Goveda – prvo obeležavanje (Uprava)","goveda_stampa"],["Ovce","Ovce – prvo obeležavanje (Uprava)","ovce_stampa"],["Svinje","Svinje (Uprava)","svinje_stampa"],
  ["Duplikati goveda","Duplikati goveda sa II (Uprava)","goveda_duplikati"],["","Selekcijske goveda (klijenti)","goveda_duplikati_bez_II"],["","Duplikati ovce (klijenti)","ovce_duplikati"]];
function mkPrepoznaj(ime,redovi){
  const N=String(ime).toUpperCase(),T=redovi.map(r=>r.c.join(" ")).join("\n").toUpperCase();
  if(/RSG\d/.test(T)||/SVINJ/.test(N))return"baza";
  if(/BOVINE_DUPLICATE|EARTAG_TYPE/.test(N+" "+T))return"goveda_duplikati";
  const o=mkAnaliziraj(mkT("ovce_duplikati"),redovi),g=mkAnaliziraj(mkT("goveda_duplikati_bez_II"),redovi);
  const ovce=/OVC|OVAC|RSI\d/.test(N+" "+T)||o.zap.length>g.zap.length;
  if(ovce)return /DUPL/.test(N)||(o.zap.length&&o.zap.length<3000&&!/RSI\d/.test(T))?"ovce_duplikati":"baza";
  if(/SELEK/.test(N+" "+T))return"goveda_duplikati_bez_II"; /* selekcijske goveda = matrica bez II (Vladimir 7.12.2026) */
  if(/DUPL/.test(N))return"goveda_duplikati";
  return g.zap.length>1000?"baza":"goveda_duplikati_bez_II"}
// AUTOMATIKA (Vladimir 6.12.2026): ubačen fajl se sam razvrsta i odmah pretvori u tabele za laser (Pripremljeni fajlovi).
// Staje samo kad ima grešaka u spisku ili kad kartica Brojevi traži potvrdu – tada fajl ostaje u listi ispod polja.
async function mkAuto(u,rez){
  if(u.tip!=="baza"){const t=mkT(u.tip),a=mkAnaliziraj(t,u.R);
    if(!a.zap.length){u.razlog="nema brojeva za „"+t.naziv+"“";return false}
    if(a.greske.length){u.razlog=a.greske.length+" grešaka – npr. "+a.greske[0];return false}
    const id="s"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),baz=u.f.name.replace(/\.[^.]+$/,"");
    await db.doc("markiceFajlovi/"+id).set({status:"sirov",tip:t.id,ime:u.f.name,brojevi:a.zap,n:new Set(a.zap).size,markica:a.zap.length*(t.ponovi||t.mpb||1),prvi:a.zap[0],poslednji:a.zap[a.zap.length-1],greske:0,uvezao:S.me||"",vreme:new Date().toISOString(),obradjen:false,...mkLasP()});
    const n=await mkKreiraj(t,a.zap,{naz:mkImeDupl(t,baz),izvor:baz,sirovId:id});if(!n){u.razlog="tabele nisu napravljene";return false}
    rez.push("✓ "+u.f.name+" → "+t.naziv+": "+n+" tabela, "+mkBr(new Set(a.zap).size)+" brojeva ("+mkBr(a.zap.length*(t.ponovi||t.mpb||1))+" markica)"+(a.upoz.length?" · "+a.upoz.length+" upozorenja":""));return true}
  if(typeof brUvoz!=="function"){u.razlog="baza brojeva nije učitana – osvežite stranicu";return false}
  await brBazaUcitaj(true);const pre=new Set((S.brBaza?.fajlovi||[]).map(f=>f.id));
  const fv=S.brForm,uvr=u.vr||S.mkUVr;if(uvr)S.brForm={...(S.brForm||{}),vr:uvr};
  try{await brUvoz([u.f])}finally{S.brForm=fv}await brBazaUcitaj(true);
  const nova=(S.brBaza?.fajlovi||[]).filter(f=>!pre.has(f.id));
  if(!nova.length){rez.push("⚠ "+u.f.name+" → čeka potvrdu u Bazi brojeva (ispod polja za ubacivanje) (vrsta/datum ili kontrolna cifra)");return true}
  for(const nf of nova){const tid=mkTipZaVrstu(nf.vrsta);if(!tid){rez.push("✓ "+u.f.name+" → baza brojeva ("+nf.vrsta+")");continue}
    const t=mkT(tid),L=await mkBrojeviIzBaze(nf),a=mkAnaliziraj(t,L.map(x=>({izv:"",c:[x]}))),ist=mkIstorija(t),Z=a.zap.filter(k=>!ist.has(k));
    if(!Z.length){rez.push("✓ "+u.f.name+" → baza ("+nf.vrsta+"); svi brojevi su već ranije pretvoreni");continue}
    const n=await mkKreiraj(t,Z,{izvor:nf.naziv||u.f.name});if(!n){rez.push("⛔ "+u.f.name+" – tabele NISU napravljene (vidi poruku)");continue}
    rez.push("✓ "+u.f.name+" → baza ("+nf.vrsta+") i "+n+" tabela po "+mkBr(mkPoVr(t))+" brojeva ("+mkBr(Z.length)+" brojeva)")}
  return true}
const MK_UTIP={Goveda:[["baza","Goveda – prvo obeležavanje (Uprava)"],["goveda_duplikati","Duplikati za goveda sa II (Uprava)"],["goveda_duplikati_bez_II","Selekcijske za goveda (klijenti)"]],
  Ovce:[["baza","Ovce – prvo obeležavanje (Uprava)"],["ovce_duplikati","Duplikati za ovce (klijenti)"]],
  Svinje:[["baza","Svinje (Uprava)"]],
  "Selekcijske markice":[["sel_okrugle","Okrugle markice"],["sel_okrugle_farme","Okrugle selekcijske"],["sel_c76","C-76"],["sel_trakaste","Trakaste markice"]]};
// Oba izbora su OBAVEZNA (Vladimir 7.12.2026) + program dodatno proveri fajl; ako se ne slaže sa izborom → staje i pita.
const mkUIzborHtml=()=>{const v=S.mkUVr||"",L=v?MK_UTIP[v]:[];
  return '<div class="mk-po mk-uizb"><label>1. Vrsta životinje <select id="mkUVr"><option value="">— izaberite —</option>'+Object.keys(MK_UTIP).map(k=>'<option value="'+k+'"'+(k===v?" selected":"")+'>'+k+'</option>').join("")+'</select></label>'
   +'<label>2. Tip štampe <select id="mkUTip"'+(v?"":" disabled")+'><option value="">'+(v?"— izaberite —":"— prvo izaberite vrstu —")+'</option>'+L.map(([k,n])=>'<option value="'+k+'"'+(k==="-"?" disabled":"")+(k===S.mkUTip?" selected":"")+'>'+esc(n)+'</option>').join("")+'</select></label></div>'};
const mkUSpreman=()=>!!(S.mkUVr&&S.mkUTip&&MK_UTIP[S.mkUVr]?.some(x=>x[0]===S.mkUTip));
const mkUNaziv=(vr,tip)=>{const x=(MK_UTIP[vr]||[]).find(y=>y[0]===tip)||[].concat(...Object.values(MK_UTIP)).find(y=>y[0]===tip);return x?x[1]:tip};
function mkVrPogodi(ime,R,tip){if(tip&&tip!=="baza"&&mkT(tip)){const v=mkT(tip).vrsta.toLowerCase();return Object.keys(MK_UTIP).find(k=>v.includes(k.toLowerCase()))||""}
  const T=(String(ime)+"\n"+R.map(r=>r.c.join(" ")).join("\n")).toUpperCase();
  if(/RSG\d|SVINJ/.test(T))return"Svinje";if(/RSI\d|OVC|OVAC/.test(T))return"Ovce";if(/BOVINE|GOVED|GOVEĐ/.test(T))return"Goveda";return""}
async function mkUlaz(files){if(!mkSmePraviti())return;
  if(!mkUSpreman()){toast("Prvo izaberite 1. Vrsta životinje i 2. Tip štampe");return}
  const vr=S.mkUVr,tip=S.mkUTip,L=[];
  for(const f of files){try{const R=await mkRedoviIzFajla(f),g=mkPrepoznaj(f.name,R),gv=mkVrPogodi(f.name,R,g),u={f,R,tip,vr};
      if(gv&&gv!==vr)u.razlog="Izabrali ste „"+vr+"“, a fajl liči na „"+gv+"“. Proverite pa kliknite Sačuvaj.";
      else if(g!==tip)u.razlog="Izabrali ste „"+mkUNaziv(vr,tip)+"“, a fajl liči na „"+mkUNaziv(gv||vr,g)+"“. Proverite pa kliknite Sačuvaj.";
      L.push(u)}catch(e){L.push({f,greska:String(e.message||e)})}}
  /* 22.12.2026 Vladimir: greška svedena na minimum – pre obrade uvek potvrda šta je prepoznato */
  {const ok=L.filter(u=>!u.greska&&!u.razlog);if(ok.length){const opis=ok.map(u=>{let n=0,p="",z="";try{if(tip!=="baza"){const a=mkAnaliziraj(mkT(tip),u.R);n=new Set(a.zap).size;p=a.zap[0]||"";z=a.zap[a.zap.length-1]||""}else{const B=u.R.map(r=>r.c.join(" ")).join(" ").match(/RS[A-Z]?\d{6,}/g)||[];n=B.length;p=B[0]||"";z=B[B.length-1]||""}}catch(e){}
      return "• "+u.f.name+"\n   "+mkUNaziv(vr,tip)+(n?" · "+mkBr(n)+" brojeva":"")+(p?" · "+p+" – "+z:"")}).join("\n\n");
    if(!confirm("PROVERITE PRE ČUVANJA"+(mkJeLaser()?" – "+mkLaser():"")+"\n\n"+opis+"\n\nDa li je ovo tačno (vrsta, broj i raspon)?\nDA = čuva se i pravi tabele za laser.\nOTKAŽI = ništa se ne čuva."))return;S.brPotvrdjeno=Date.now()}}
  S.mkUVr="";S.mkUTip=""; // sledeći fajl traži novi izbor
  const rez=[],ost=[];S.mkRadi="Obrađujem "+L.length+" fajl(ova)…";renderMarkice();
  const fv=S.mkUVr;S.mkUVr=vr; // brUvoz koristi izabranu vrstu
  try{for(const u of L){if(u.greska||u.razlog){ost.push(u);continue}try{if(!(await mkAuto(u,rez)))ost.push(u)}catch(e){u.razlog=String(e.message||e);ost.push(u)}}}finally{S.mkUVr=fv}
  S.mkRadi="";S.mkUlazRez=rez;S.mkUlaz=[...(S.mkUlaz||[]),...ost];await mkUcitaj(true);renderMarkice()}
function mkUlazHtml(){const U=S.mkUlaz||[],RZ=S.mkUlazRez||[];
  const top=(S.mkRadi?'<p class="note" style="margin:6px 0 0;color:#2563eb">⏳ '+esc(S.mkRadi)+'</p>':"")+(RZ.length?'<div class="mk-msg" style="background:#f0fdf4;border:1.5px solid #15803d;color:#14532d">'+RZ.map(esc).join("<br>")+'<br><a href="#" id="mkIdiSp">→ Pripremljeni fajlovi</a></div>':"");
  if(!U.length)return top;
  const opc=v=>'<option value="baza"'+(v==="baza"?" selected":"")+'>Prvo obeležavanje (Uprava) → baza brojeva</option>'+MK_TIPOVI.filter(t=>!t.kontingent).map(t=>'<option value="'+t.id+'"'+(v===t.id?" selected":"")+'>'+esc(t.naziv)+'</option>').join("");
  return top+'<p class="note" style="margin:8px 0 0;color:#c8102e">Ovi fajlovi NISU automatski obrađeni – proverite vrstu ili spisak:</p><div class="mk-sk" style="max-height:none;margin-top:4px"><table class="mk-t"><thead><tr><th>Fajl</th><th>Prepoznato kao</th><th class="n">Brojeva</th><th>Provera</th><th></th></tr></thead><tbody>'
    +U.map((u,i)=>{if(u.greska)return '<tr><td>'+esc(u.f.name)+'</td><td colspan="3" style="color:#c8102e">ne mogu da pročitam: '+esc(u.greska)+'</td><td class="n"><button class="btn sitno" data-mkuo="'+i+'">×</button></td></tr>';
      const a=u.tip==="baza"?null:mkAnaliziraj(mkT(u.tip),u.R);
      return '<tr><td>'+esc(u.f.name)+'</td><td><select data-mkut="'+i+'">'+opc(u.tip)+'</select></td><td class="n">'+(a?mkBr(new Set(a.zap).size):"–")+'</td><td>'+(a?(a.greske.length?'<span style="color:#c8102e">'+a.greske.length+' grešaka</span>':'<span style="color:#15803d">u redu</span>')+(a.upoz.length?' · '+a.upoz.length+' upoz.':""):'<span class="note">proverava kartica Brojevi</span>')+(u.razlog?'<br><small style="color:#c8102e">'+esc(u.razlog)+'</small>':"")+'</td><td class="n"><button class="btn sitno pri" data-mkus="'+i+'">Sačuvaj</button> <button class="btn sitno" data-mkuo="'+i+'" title="Ukloni">×</button></td></tr>'}).join("")
    +'</tbody></table></div>'+(U.length>1?'<div style="margin-top:6px"><button class="btn pri" id="mkUsve">Sačuvaj sve</button></div>':"")}
async function mkUlazSacuvaj(i){const u=S.mkUlaz[i];if(!u||u.greska)return false;
  if(u.tip==="baza"){if(typeof brUvoz!=="function"){toast("Baza brojeva nije učitana – osvežite stranicu");return false}
    const pre=(S.brPrip||[]).length;await brUvoz([u.f]);await brBazaUcitaj(true);
    if((S.brPrip||[]).length>pre){toast("„"+u.f.name+"“ čeka potvrdu u Bazi brojeva (ispod polja za ubacivanje) (vrsta/datum)");}else toast("✓ "+u.f.name+" → baza brojeva");return true}
  const t=mkT(u.tip),a=mkAnaliziraj(t,u.R);
  if(a.greske.length&&!confirm("„"+u.f.name+"“ ima "+a.greske.length+" grešaka (npr. "+a.greske[0]+").\n\nSačuvati ipak? Greške će se videti i pri obradi."))return false;
  if(!a.zap.length){toast("U fajlu nema brojeva za „"+t.naziv+"“");return false}
  const id="s"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  await db.doc("markiceFajlovi/"+id).set({status:"sirov",tip:t.id,ime:u.f.name,brojevi:a.zap,n:new Set(a.zap).size,markica:a.zap.length*(t.ponovi||t.mpb||1),prvi:a.zap[0],poslednji:a.zap[a.zap.length-1],greske:a.greske.length,uvezao:S.me||"",vreme:new Date().toISOString(),obradjen:false,...mkLasP()});
  toast("✓ "+u.f.name+" → "+t.naziv);return true}
// BAZA BROJEVA – ubacivanje neobrađenih fajlova od Uprave: samo se čuvaju (Vladimir 7.12.2026); izrada je u Radnom fajlu
const MK_BVR=[["Goveda","Goveda – prvo obeležavanje"],["Ovce","Ovce – prvo obeležavanje"],["Svinje","Svinje"],["goveda_duplikati","Duplikati goveda sa II"]];
async function mkBazaUlaz(files,izbP){if(!mkSmePraviti())return;
  const izb=izbP||S.mkBVr;if(!izb){toast("Prvo izaberite vrstu fajla");return[]}
  const naz=(MK_BVR.find(x=>x[0]===izb)||[])[1]||izb,rez=[],nov=[];S.mkRadi="Čuvam "+files.length+" fajl(ova)…";renderMarkice();
  try{for(const f of files){try{const R=await mkRedoviIzFajla(f),g=mkPrepoznaj(f.name,R),gv=mkVrPogodi(f.name,R,g),ocek=izb==="goveda_duplikati"?"goveda_duplikati":"baza",ovr=izb==="goveda_duplikati"?"Goveda":izb;
      if(((gv&&gv!==ovr)||g!==ocek)&&!confirm("„"+f.name+"“ ne liči na „"+naz+"“ ("+(gv||"?")+", "+mkUNaziv(gv||ovr,g)+").\n\nDa li ipak da ga sačuvam kao „"+naz+"“?")){rez.push("✕ "+f.name+" – nije sačuvan");continue}
      if(izb==="goveda_duplikati"){const t=mkT(izb),a=mkAnaliziraj(t,R);if(!a.zap.length){rez.push("✕ "+f.name+" – nema brojeva");continue}
        const id="s"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
        await db.doc("markiceFajlovi/"+id).set({status:"sirov",tip:t.id,ime:f.name,brojevi:a.zap,n:new Set(a.zap).size,markica:a.zap.length*(t.ponovi||t.mpb||1),prvi:a.zap[0],poslednji:a.zap[a.zap.length-1],greske:a.greske.length,uvezao:S.me||"",vreme:new Date().toISOString(),obradjen:false,...mkLasP()});nov.push("s:"+id);
        rez.push("✓ "+f.name+" → "+naz+": "+mkBr(new Set(a.zap).size)+" brojeva"+(a.greske.length?" · "+a.greske.length+" grešaka (videće se u Radnom fajlu)":""));continue}
      if(typeof brUvoz!=="function"){rez.push("✕ "+f.name+" – baza brojeva nije učitana – osvežite stranicu");continue}
      await brBazaUcitaj(true);const pre=new Set((S.brBaza?.fajlovi||[]).map(x=>x.id)),fv=S.brForm;S.brForm={...(S.brForm||{}),vr:izb};
      try{await brUvoz([f])}finally{S.brForm=fv}await brBazaUcitaj(true);
      const nova=(S.brBaza?.fajlovi||[]).filter(x=>!pre.has(x.id));nova.forEach(x=>nov.push("b:"+x.id));
      rez.push(nova.length?"✓ "+f.name+" → "+naz+": "+mkBr(nova.reduce((a,x)=>a+num(x.n),0))+" brojeva":"⚠ "+f.name+" → čeka potvrdu u Bazi brojeva (ispod polja za ubacivanje) (vrsta/datum ili kontrolna cifra)")}
    catch(e){rez.push("✕ "+f.name+" – "+(e.message||e))}}}
  finally{S.mkRadi="";S.mkBRez=rez;if(izbP)rez.forEach(x=>toast(x));await mkUcitaj(true);renderMarkice()}
  return nov}
function mkBaza(el){
  const B=(S.brBaza?.fajlovi||[]).filter(f=>MK_OKVIRI.some(o=>o[0]&&o[0]===f.vrsta)),SV=S.mk.sirovi||[];
  const obr=(t,f)=>{const ist=mkIstorija(t);if(!ist.size)return 0;let n=0;(f.segmenti||[]).forEach(s=>{const a=brDeo(s.od),b=brDeo(s.do);if(a&&b&&brIsti(a,b)){for(let x=a.n;x<=b.n;x++){const k=brSastavi(a,x).replace(/^RS(71)?/,(_m,g)=>g?"71":"");if(ist.has(k))n++}}});return n};
  const red=(r)=>'<tr'+(r.gotov?' class="mk-gotov" title="Pretvoren u pripremljene fajlove"':'')+'><td>'+esc(r.dat)+'</td><td>'+esc(r.ime)+'</td><td class="n">'+mkBr(r.n)+'</td><td class="mk-mono">'+esc(r.od)+' – '+esc(r.do)+'</td><td class="n">'+(r.gotov?'<a href="#" class="mk-idisp">✓ Pripremljeni fajlovi</a>':r.obr)+'</td><td class="n">'+(r.gotov?'':'<button class="btn sitno pri" '+r.dug+'>Obradi</button>')+(r.del||"")+'</td></tr>';
  const BV=S.mkBVr||"";
  el.innerHTML='<div class="sec"><h3>Ubaci neobrađen fajl od Uprave <small>fajl se samo čuva – fajlove za laser pravite u <a href="#" id="mkIdiRadni">Radnom fajlu</a></small></h3>'
   +'<div class="mk-po mk-uizb"><label>Vrsta fajla <select id="mkBVr"><option value="">— izaberite —</option>'+MK_BVR.map(([k,n])=>'<option value="'+k+'"'+(k===BV?" selected":"")+'>'+esc(n)+'</option>').join("")+'</select></label></div>'
   +'<label class="mk-drop'+(BV?"":" mk-off")+'" id="mkBDrop">Prevucite ovde fajl od Uprave (Excel, CSV) ili <u>kliknite da izaberete</u><input type="file" id="mkBF" accept=".xlsx,.xls,.csv,.txt,.pdf" multiple hidden></label>'
   +(S.mkBRez?.length?'<div class="mk-msg" style="background:#f0fdf4;border:1.5px solid #15803d;color:#14532d">'+S.mkBRez.map(esc).join("<br>")+'</div>':"")+(S.mkRadi?'<p class="note" style="margin:6px 0 0;color:#2563eb">⏳ '+esc(S.mkRadi)+'</p>':"")+(typeof brPripHtml==="function"?brPripHtml():"")+'</div>'
   +(()=>{ // Vladimir 7.12.2026: kao ostale tabele – gore izbor vrste, ispod jedna tabela
    const OK=MK_OKVIRI.filter(([v,,tid])=>v||SV.some(f=>f.tip===tid));if(!OK.some(o=>o[2]===S.mkBTab))S.mkBTab=OK[0][2];
    const redovi=([v,naz,tid])=>{const t=mkT(tid);return[...B.filter(f=>v&&f.vrsta===v).map(f=>{const o=obr(t,f);return{dat:datC(f.datum||""),k:String(f.datum||"")+String(f.vreme||""),ime:f.naziv||"",n:f.n,od:f.prvi||"",do:f.poslednji||"",gotov:!!(o&&o>=num(f.n)),obr:mkBr(o),dug:'data-mkobr="'+esc(f.id)+'"',del:' <button class="btn sitno" data-brprint="'+esc(f.id)+'" title="Štampaj za registrator">🖨</button>'+(S.admin?' <button class="btn sitno" data-brdel="'+esc(f.id)+'" title="Obriši">×</button>':"")}}),
      ...SV.filter(f=>f.tip===tid).map(f=>({dat:mkDatT(f.vreme),k:String(f.vreme||""),ime:f.ime,n:f.n,od:f.prvi||"",do:f.poslednji||"",gotov:!!f.obradjen,obr:'<span style="color:#c8102e">ne</span>',dug:'data-mksir="'+f.id+'"',del:S.admin?' <button class="btn sitno" data-mksdel="'+f.id+'" title="Obriši">×</button>':""}))].sort((a,b)=>b.k.localeCompare(a.k))};
    const izb=OK.find(o=>o[2]===S.mkBTab),R=redovi(izb);
    return mkSegHtml(OK.map(o=>[o[2],MK_KRATKO[o[2]]+' ('+(o===izb?R:redovi(o)).length+')']),S.mkBTab,"mkbt","mk-mali")
     +'<div class="sec"><h3>'+esc(izb[1])+' <small>'+R.length+' fajl(ova) · '+mkBr(R.reduce((a,r)=>a+num(r.n),0))+' brojeva · najnoviji gore</small></h3>'+(R.length?'<div class="mk-sk mk-sk2"><table class="mk-t"><thead><tr><th>Datum</th><th>Fajl</th><th class="n">Brojeva</th><th>Od – do</th><th class="n">Obrađeno</th><th></th></tr></thead><tbody>'+R.map(red).join("")+'</tbody></table></div>':'<p class="note" style="margin:0">Nema fajlova.</p>')+'</div>'})();
  el.querySelectorAll("[data-mkbt]").forEach(b=>b.onclick=()=>{S.mkBTab=b.dataset.mkbt;renderMarkice()});
  el.querySelectorAll(".mk-idisp").forEach(a=>a.onclick=e=>{e.preventDefault();S.mkSeg="spremno";renderMarkice()});
  $("#mkIdiRadni").onclick=e=>{e.preventDefault();S.mkSeg="radni";renderMarkice()};
  $("#mkBVr").onchange=e=>{S.mkBVr=e.target.value;S.mkBRez=[];renderMarkice()};
  $("#mkBF").onclick=e=>{if(!S.mkBVr){e.preventDefault();toast("Prvo izaberite vrstu fajla")}};$("#mkBF").onchange=e=>{const L=[...(e.target.files||[])];if(L.length)mkBazaUlaz(L)};
  const bd=$("#mkBDrop");bd.ondragover=e=>{e.preventDefault();bd.classList.add("on")};bd.ondragleave=()=>bd.classList.remove("on");bd.ondrop=e=>{e.preventDefault();bd.classList.remove("on");const L=[...e.dataTransfer.files];if(L.length)mkBazaUlaz(L)};
  const posle=async()=>{await mkUcitaj(true);renderMarkice()};
  el.querySelectorAll("[data-mkobr]").forEach(b=>b.onclick=async()=>{const f=B.find(x=>x.id===b.dataset.mkobr);S.mkTip=mkTipZaVrstu(f.vrsta);mkIzborIzTipa(S.mkTip);S.mkSeg="radni";S.mkIzBaze="b:"+f.id;S.mkProv=null;renderMarkice()});
  el.querySelectorAll("[data-mksir]").forEach(b=>b.onclick=()=>{const f=SV.find(x=>x.id===b.dataset.mksir);S.mkTip=f.tip;mkIzborIzTipa(f.tip);S.mkSeg="radni";S.mkIzBaze=null;S.mkProv=null;S.mkSirov=f.id;renderMarkice()});
  el.querySelectorAll("[data-mksdel]").forEach(b=>b.onclick=async()=>{const f=SV.find(x=>x.id===b.dataset.mksdel);if(!confirm("Obrisati sirovi fajl „"+f.ime+"“?"))return;try{await db.doc("markiceFajlovi/"+f.id).delete()}catch(e){toast("Nije obrisano")}posle()})}

// Veze za polje „Ubaci fajlove“ (sada u Radnom fajlu, Vladimir 7.12.2026)
function mkUlazVeze(el){
  $("#mkUTxtBtn").onclick=()=>{const tx=$("#mkUTxt").value;if(!tx.trim()){toast("Nalepite brojeve u polje");return}const ime="Nalepljeno "+mkDanas()+".txt";mkUlaz([new File([tx],ime,{type:"text/plain"})])};
  if($("#mkIdiSp"))$("#mkIdiSp").onclick=e=>{e.preventDefault();S.mkSeg="spremno";S.mkUlazRez=[];renderMarkice()};
  $("#mkUF").onclick=e=>{if(!mkUSpreman()){e.preventDefault();toast("Prvo izaberite 1. Vrsta životinje i 2. Tip štampe")}};const fUF=e=>{const L=[...(e.target.files||[])];if(L.length)mkUlaz(L)};$("#mkUF").onchange=fUF;
  const d=$("#mkUDrop");d.ondragover=e=>{e.preventDefault();d.classList.add("on")};d.ondragleave=()=>d.classList.remove("on");d.ondrop=e=>{e.preventDefault();d.classList.remove("on");const L=[...e.dataTransfer.files];if(L.length)mkUlaz(L)};
  el.querySelectorAll("[data-mkut]").forEach(s=>s.onchange=()=>{S.mkUlaz[+s.dataset.mkut].tip=s.value;renderMarkice()});
  el.querySelectorAll("[data-mkuo]").forEach(b=>b.onclick=()=>{S.mkUlaz.splice(+b.dataset.mkuo,1);renderMarkice()});
  const posle=async()=>{await mkUcitaj(true);renderMarkice()};
  el.querySelectorAll("[data-mkus]").forEach(b=>b.onclick=async()=>{b.disabled=true;const i=+b.dataset.mkus;try{const rz=[];if(await mkAuto(S.mkUlaz[i],rz)||await mkUlazSacuvaj(i))S.mkUlaz.splice(i,1);S.mkUlazRez=rz}catch(e){toast("Nije sačuvano: "+(e.message||e))}posle()});
  if($("#mkUsve"))$("#mkUsve").onclick=async()=>{for(let i=S.mkUlaz.length-1;i>=0;i--){try{if(await mkUlazSacuvaj(i))S.mkUlaz.splice(i,1)}catch(e){toast("Nije sačuvano: "+(e.message||e))}}posle()};
}
function mkIzborIzTipa(tid){const t=mkT(tid);if(!t)return;if(t.kontingent){S.mkUVr=t.vrsta;S.mkUTip="baza"}else{S.mkUTip=tid;S.mkUVr=mkVrPogodi("",[],tid)}}
const mkTipIzIzbora=()=>mkUSpreman()?(S.mkUTip==="baza"?mkTipZaVrstu(S.mkUVr):S.mkUTip):"";
function mkPoVeze(t){const s=$("#mkPo");if(!s)return;s.onchange=()=>{let v=s.value;if(v==="drugo"){v=+prompt("Koliko brojeva u jednom fajlu?",S.mkPoIzabr||mkPoVr(t))||0}else v=+v;
  if(!(v>0)){s.value=S.mkPoIzabr?String(S.mkPoIzabr):"";return}S.mkPoIzabr=v;mkPoSnimi(t,v);renderMarkice()}}
// „po 1“ = svaki broj jednom, „po 2“ = svaki broj dva puta (jedan do drugog), prazno = kako piše u spisku (Vladimir 7.12.2026)
const mkPoBrVr=t=>S.mkPoBr||""; /* duplikati: kako je naručeno (jedan ili dva ista, različita slova) – bez nametanja para */
function mkPoBroju(t,L){const pb=mkPoBrVr(t);if(t.kontingent||!pb||pb==="s")return L;const U=[...new Set(L)];return pb==="2"?U.flatMap(k=>[k,k]):U}
function mkRadniIzbor(el){if($("#mkPoBr"))$("#mkPoBr").onchange=e=>{S.mkPoBr=e.target.value;renderMarkice()};$("#mkUVr").onchange=e=>{S.mkUVr=e.target.value;S.mkUTip="";S.mkPoIzabr=null;S.mkPoBr="";S.mkProv=null;S.mkIzBaze=null;renderMarkice()};$("#mkUTip").onchange=e=>{S.mkUTip=e.target.value;S.mkPoIzabr=null;S.mkPoBr="";S.mkProv=null;S.mkIzBaze=null;renderMarkice()}}
function mkKritHtml(t){if(S.mkUVr&&!MK_UTIP[S.mkUVr])S.mkUVr=""; /* prevedena vrednost iz menija (7.12.2026) */const v=S.mkUVr||"",L=MK_UTIP[v]||[];let vel;
  if(!t)vel='<select disabled><option>— prvo izaberite tip —</option></select>';
  else if(t.kontingent){const P=MK_PO[t.id]||{k:100,max:5000},cv=S.mkPoIzabr||0,O=[...(P.dod||[])];for(let x=P.k;x<=P.max;x+=P.k)O.push(x);mkVelike(O);if(cv&&!O.includes(cv))O.push(cv);O.sort((a,b)=>a-b);
    vel='<select id="mkPo"'+(cv?"":' style="border-color:#c8102e"')+'>'+(cv?"":'<option value="" selected>— izaberite —</option>')+O.map(x=>'<option value="'+x+'"'+(x===cv?" selected":"")+'>'+mkBr(x)+' brojeva</option>').join("")+'<option value="drugo">drugo…</option></select><small class="note">po '+mkBr(P.k)+' (prošli put: '+mkBr(mkPoVr(t))+')</small>'}
  else vel='<div class="mk-t" style="padding:6px 8px">ceo spisak u jedan fajl</div>';
  if(t&&t.sel)vel='<div class="mk-t" style="padding:6px 8px">ceo niz u jedan fajl</div>';const poBr=t&&!t.kontingent&&!t.sel?'<label>4. Markica od svakog broja<select id="mkPoBr"><option value="s"'+(!mkPoBrVr(t)||mkPoBrVr(t)==="s"?" selected":"")+'>kako piše u spisku</option><option value="1"'+(mkPoBrVr(t)==="1"?" selected":"")+'>po 1 markica</option><option value="2"'+(mkPoBrVr(t)==="2"?" selected":"")+'>po 2 markice (par)</option></select></label>':"";
  return '<div class="sec mk-krit"><h3>Kriterijumi</h3>'
   +'<label>1. Vrsta životinje<select id="mkUVr"><option value="">— izaberite —</option>'+Object.keys(MK_UTIP).map(k=>'<option value="'+k+'"'+(k===v?" selected":"")+'>'+k+'</option>').join("")+'</select></label>'
   +'<label>2. Tip markice<select id="mkUTip"'+(v?"":" disabled")+'><option value="">'+(v?"— izaberite —":"— prvo izaberite vrstu —")+'</option>'+L.map(([k,n])=>'<option value="'+k+'"'+(k==="-"?" disabled":"")+(k===S.mkUTip?" selected":"")+'>'+esc(n)+'</option>').join("")+'</select></label>'
   +'<label>3. Veličina fajla'+vel+'</label>'+poBr+'</div>'}
// RADNI FAJL: izrada tabela za laser
// ---------- c) narudžbe klijenata iz aplikacije ----------
const MK_NAR_ART={goveda_duplikati_bez_II:a=>/^SELEKCIJSKA MARKICA/i.test(a)&&/GOVED/i.test(a),ovce_duplikati:a=>/OVCE DUPLIKAT/i.test(a)};
async function mkNarUcitaj(sila){if(S.mkNar&&!sila)return S.mkNar;
  try{const q=await db.collection("narudzbe").get();S.mkNar=q.docs.map(d=>({id:d.id,...d.data()}));S.mkNarGr=""}catch(e){S.mkNar=[];S.mkNarGr=String(e.message||e)}return S.mkNar}
function mkNarZa(t){const f=MK_NAR_ART[t.id];if(!f)return[];const U={};(S.mk.fajlovi||[]).forEach(x=>(x.narudzbe||[]).forEach(id=>U[id]=x));
  return (S.mkNar||[]).filter(n=>n.status!=="odbijeno").map(n=>{const B=(n.stavke||[]).filter(s=>f(String(s.bik||""))).flatMap(s=>s.brojevi||[]).map(x=>String(x).trim()).filter(Boolean);
    return B.length?{id:n.id,klijent:n.klijent||"",klijentId:n.klijentId||"",hitno:!!n.hitno,vreme:n.vreme||"",brojevi:B,u:U[n.id]}:null}).filter(Boolean).sort((a,b)=>(b.hitno?1:0)-(a.hitno?1:0)||String(a.vreme).localeCompare(String(b.vreme)))}
// Vladimir 7.12.2026: ZBIRNI FAJL – jednostavno: dugme „Zbirni fajl“, ubacuje se jedno po jedno (tabela klijenta ili narudžba iz aplikacije),
// na kraju „Napravi fajl“ i to je to. Uz fajl ide spisak ko je naručio od koje markice (za razdvajanje i slanje brzom poštom).
function mkKlInfo(id,ime){const K=S.klijentiSvi||[],n=String(ime||"").trim().toLowerCase(),k=K.find(x=>x.id===id)||(n&&K.find(x=>String(x.naziv||"").trim().toLowerCase()===n));
  return k?{klijentId:k.id,adr:[k.adresa,k.mesto].filter(Boolean).join(", "),tel:((k.kontakti||[]).map(c=>String(c.tel||c.tel2||"").trim()).find(Boolean))||""}:{klijentId:id||"",adr:"",tel:""}}
function mkNarHtml(t){if(!MK_NAR_ART[t.id])return"";const Z=S.mkZb&&S.mkZb.tip===t.id?S.mkZb:null;
  if(!Z)return '<div style="margin-top:12px;padding-top:10px;border-top:1px dashed #94a3b8;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span class="note">c) …ili više klijenata u jedan fajl:</span><button class="btn pri" id="mkZbOtv">📦 Zbirni fajl – '+esc(MK_KRATKO[t.id]||t.naziv)+'</button></div>';
  const U=new Set(Z.L.map(x=>x.id)),W=mkNarZa(t).filter(n=>!n.u&&!U.has(n.id)),uk=Z.L.reduce((a,x)=>a+x.brojevi.length,0);
  const dl='<datalist id="mkKlDl">'+(S.klijentiSvi||[]).map(k=>'<option value="'+esc(k.naziv||"")+'">').join("")+'</datalist>';
  return '<div class="sec" style="margin-top:12px;border:2px solid #15803d"><h3>📦 Zbirni fajl – '+esc(t.naziv)+' <small>ubacujte jedno po jedno, na kraju „Napravi fajl“</small></h3>'+dl
   +(Z.L.length?'<div class="mk-sk"><table class="mk-t"><thead><tr><th class="n">#</th><th>Klijent</th><th class="n">Brojeva</th><th>Odakle</th><th></th></tr></thead><tbody>'
     +Z.L.map((x,i)=>'<tr><td class="n">'+(i+1)+'</td><td>'+(x.dod?'<input list="mkKlDl" data-mkzbime="'+i+'" value="'+esc(x.klijent)+'" placeholder="ime klijenta" style="width:100%;min-width:160px">':(x.hitno?'🔴 ':'')+esc(x.klijent))+'</td><td class="n">'+mkBr(x.brojevi.length)+'</td><td>'+(x.dod?'tabela: '+esc(x.fajl):'narudžba iz aplikacije')+'</td><td class="n"><button class="btn sitno" data-mkzbx="'+i+'" title="Izbaci iz zbirnog">×</button></td></tr>').join("")+'</tbody></table></div>'
    :'<p class="note" style="margin:0 0 6px">Još ništa nije ubačeno.</p>')
   +'<div style="margin-top:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><label class="btn">+ Ubaci tabelu klijenta<input type="file" id="mkZbF" accept=".xlsx,.xls,.csv,.txt,.pdf" multiple hidden></label>'
   +(W.length?'<span class="note">ili narudžbu iz aplikacije:</span>'+W.map(n=>'<button class="btn sitno" data-mkzbn="'+esc(n.id)+'" title="'+mkBr(n.brojevi.length)+' brojeva · '+esc(mkDatT(n.vreme))+'">+ '+(n.hitno?'🔴 ':'')+esc(n.klijent)+' ('+mkBr(n.brojevi.length)+')</button>').join(""):'')+'</div>'
   +'<div style="margin-top:12px;display:flex;gap:8px;align-items:center"><button class="btn pri" id="mkZbNapravi"'+(Z.L.length?'':' disabled')+'>✓ Napravi fajl ('+Z.L.length+' klijen'+(Z.L.length===1?'t':'ata')+' · '+mkBr(uk)+' brojeva)</button><button class="btn" id="mkZbOdust">Odustani</button></div></div>'}
async function mkZbTabela(t,files){const Z=S.mkZb;
  for(const f of files){try{const R=await mkRedoviIzFajla(f),a=mkAnaliziraj(t,R);if(!a.zap.length&&!a.G.length){toast("„"+f.name+"“: nema brojeva za „"+t.naziv+"“");continue}
      const ime=f.name.replace(/\.[^.]+$/,"");Z.L.push({id:"d"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),dod:true,fajl:f.name,klijent:ime,redovi:R,brojevi:a.zap})}
    catch(e){toast("„"+f.name+"“ ne mogu da pročitam: "+(e.message||e))}}
  renderMarkice()}
// „Napravi fajl“: provera (pogrešni se sami izbace – izveštaj ide u Greške) pa odmah pravljenje fajla
async function mkZbNapravi(t){const L=S.mkZb.L;if(!L.length)return;
  const P=L.map(n=>({n,a:mkAnaliziraj(t,n.redovi?n.redovi.map(x=>({...x,izv:n.klijent+" – "+x.izv})):n.brojevi.map((b,i)=>({izv:n.klijent+" – red "+(i+1),r:[b],c:[b]})))})),sp=k=>[].concat(...P.map(x=>x.a[k]||[]));
  S.mkProv={tip:t.id,izvor:L.length===1?L[0].klijent:"Zbirni_"+L.length+"_klijenata",zap:sp("zap"),zapBez:sp("zapBez"),greske:sp("greske"),upoz:sp("upoz"),G:sp("G"),
    narudzbe:P.map(x=>({id:x.n.id,dod:!!x.n.dod,klijent:x.n.klijent,hitno:!!x.n.hitno,...mkKlInfo(x.n.klijentId,x.n.klijent),brojevi:[...new Set(x.a.zap)]}))};
  mkCrtajProveru();const b=$("#mkNapravi");if(b)b.click();else $("#mkRez")?.scrollIntoView({behavior:"smooth"})}
// ko je naručio od koje markice: novi klijent = nova stavka (od = redni broj prve markice njegove porudžbine)
function mkVlasnici(L,N){const V=[];let pre=null;L.forEach((b,i)=>{const o=N.find(x=>x.brojevi.includes(b)),k=o?o.id:"";if(k!==pre){V.push({od:i+1,klijent:o?o.klijent:"?",hitno:!!(o&&o.hitno),narudzba:o&&!o.dod?k:"",adr:o?.adr||"",tel:o?.tel||""});pre=k}});
  V.forEach((v,j)=>v.n=(V[j+1]?V[j+1].od:L.length+1)-v.od);return V}
function mkIzvKlijenti(t,f){const B=f.brojevi||[],V=f.vlasnici||[],e=x=>String(x??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const R=B.map((b,i)=>{const v=V.find(x=>x.od===i+1);return'<tr'+(v?' class="nov"':'')+'><td class="c">'+Math.ceil((i+1)/(t.po||1))+'</td><td class="c">'+(i+1)+'</td><td class="m">RS'+e(b)+'</td><td>'+(v?'<b>'+e(v.klijent)+'</b>'+(v.hitno?' <span class="h">HITNO</span>':'')+' <small>('+v.n+' br.)</small>'+(v.adr||v.tel?'<br><small>'+e([v.adr,v.tel].filter(Boolean).join(" · "))+'</small>':''):'')+'</td></tr>'}).join("");
  const w=window.open("","_blank");if(!w){toast("Pregledač je blokirao novi prozor – dozvolite iskačuće prozore");return}
  w.document.write('<!DOCTYPE html><html lang="sr"><head><meta charset="utf-8"><title>Spisak po klijentima – '+e(f.ime)+'</title><style>body{font:12pt Arial,sans-serif;margin:16px}h1{font-size:15pt;margin:0 0 4px}p{margin:0 0 10px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #444;padding:4px 8px}th{background:#eee;text-align:left}td.c{text-align:center;width:70px}td.m{font-family:Consolas,monospace}tr.nov td{border-top:2.5px solid #000}.h{color:#c8102e;font-weight:bold}small{color:#555}.bar{margin-bottom:10px}@media print{.bar{display:none}}</style></head><body>'
   +'<div class="bar"><button onclick="window.print()" style="font-size:15px;padding:8px 16px">🖨 Štampaj</button></div><h1>'+e(t.naziv)+' – spisak po klijentima</h1><p>Fajl: <b>'+e(f.ime)+'</b> · '+B.length+' brojeva · '+V.length+' klijent(a) · '+e(mkDatT(f.vreme))+'</p>'
   +'<h2 style="font-size:13pt;margin:4px 0 6px">Za slanje (brza pošta)</h2><table style="margin-bottom:18px"><thead><tr><th>#</th><th>Klijent</th><th>Adresa</th><th>Telefon</th><th>Markice br.</th><th>Brojeva</th><th>Spakovano</th></tr></thead><tbody>'
   +V.map((v,j)=>'<tr><td class="c">'+(j+1)+'</td><td><b>'+e(v.klijent)+'</b>'+(v.hitno?' <span class="h">HITNO</span>':'')+'</td><td>'+e(v.adr||"")+'</td><td>'+e(v.tel||"")+'</td><td class="c">'+v.od+' – '+(v.od+v.n-1)+'</td><td class="c">'+v.n+'</td><td class="c">☐</td></tr>').join("")+'</tbody></table>'
   +'<h2 style="font-size:13pt;margin:4px 0 6px">Sve markice redom</h2><table><thead><tr><th>Red u tabeli</th><th>Markica br.</th><th>Broj</th><th>Naručio</th></tr></thead><tbody>'+R+'</tbody></table></body></html>');w.document.close()}
async function mkRadni(el){
  const tid=mkTipIzIzbora();
  const omot=(levo,t)=>'<div class="mk-rgrid"><div>'+levo+'</div>'+mkKritHtml(t)+'</div>';
  if(!tid){el.innerHTML=omot('<div class="sec"><h3>Brojevi</h3><p class="note" style="margin:0">Prvo desno, u okviru <b>Kriterijumi</b>, izaberite vrstu životinje i tip markice. Zatim ovde izaberite neobrađeni fajl iz Baze brojeva ili ubacite tabelu klijenta.</p></div>',null);mkRadniIzbor(el);return}
  if(S.mkTip!==tid){S.mkTip=tid;S.mkIzBaze=null;S.mkProv=null;S.mkPoIzabr=null}
  if(mkT(tid).kontingent&&!S.mkPoIzabr){el.innerHTML=omot('<div class="sec"><h3>Brojevi</h3><p class="note" style="margin:0">Desno, u okviru <b>Kriterijumi</b>, izaberite još <b>3. Veličina fajla</b>.</p></div>',mkT(tid));mkRadniIzbor(el);mkPoVeze(mkT(tid));return}
  const t=mkT(tid);if(t.sel){el.innerHTML=omot(mkSelHtml(t),t);mkRadniIzbor(el);mkSelVeze(t);return}if(MK_NAR_ART[t.id])await mkNarUcitaj();
  // neobrađeni fajlovi iz Baze brojeva: od Uprave (kartica Brojevi) + sačuvani sirovi fajlovi ovog tipa
  const LB=t.izvor==="uprava"?(S.brBaza?.fajlovi||[]).filter(f=>f.vrsta===t.vrsta).map(f=>({v:"b:"+f.id,k:String(f.datum||"")+String(f.vreme||""),t:(f.naziv||"")+" – "+mkBr(f.n)+" br. ("+datC(f.datum||"")+")"})):[];
  const LS=(S.mk.sirovi||[]).filter(f=>f.tip===t.id).map(f=>({v:"s:"+f.id,k:String(f.vreme||""),t:(f.obradjen?"✓ ":"")+f.ime+" – "+mkBr(f.n)+" br. ("+mkDatT(f.vreme)+")"}));
  const LL=[...LB,...LS].sort((x,y)=>y.k.localeCompare(x.k));
  let h='<div class="sec"><h3>Brojevi – '+esc(t.naziv)+'</h3>';
  if(t.izvor==="uprava"||LL.length)h+='<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;margin-bottom:8px"><label class="f" style="margin:0">a) Izaberite neobrađeni fajl iz Baze brojeva<select id="mkBazaSel" style="min-width:360px"><option value="">'+(LL.length?"— izaberite fajl —":"— u Bazi brojeva nema fajlova za ovaj tip —")+'</option>'+LL.map(x=>'<option value="'+esc(x.v)+'"'+(x.v===S.mkIzBaze?" selected":"")+'>'+esc(x.t)+'</option>').join("")+'</select></label><button class="btn" id="mkBazaBtn">Učitaj</button></div>';
  h+='<p class="note" style="margin:4px 0">'+(t.izvor==="uprava"||LL.length?"b) ":"")+'…ili ubacite fajl direktno:</p>'+(t.id==="ovce_duplikati"?'<div class="mk-msg" style="background:#eff6ff;border:1.5px solid #1d4ed8;color:#1e3a8a;margin:4px 0 8px"><b>Napomena – duplikati za ovce:</b> broj može biti napisan na bilo koji način, program ga uvek svodi na isti broj: <span class="mk-mono">RSH123456789 · H123456789 · 123456789H · RS H 123 456 789</span>, ili broj, slovo i RS u različitim kolonama. <b>Oznaka države RS se podrazumeva</b> – spisak može biti i bez nje. Isti broj se štampa najviše dva puta (ispale obe markice).</div>':'')+'<label class="mk-drop" id="mkDrop">Prevucite ovde fajl (od Uprave ili tabelu klijenta – Excel, CSV) ili <u>kliknite da ga izaberete gde je</u><input type="file" id="mkFajl" accept=".xlsx,.xls,.csv,.txt,.pdf" hidden></label>'
   +'<details style="margin-top:8px"><summary class="note" style="cursor:pointer">…ili nalepite brojeve (npr. iz mejla klijenta)</summary><textarea id="mkTxt" rows="4" style="width:100%;font-family:Consolas,monospace" placeholder="jedan broj po redu, može i sa slovom: 214231569 F"></textarea><button class="btn sitno" id="mkTxtBtn" style="margin-top:6px">Proveri nalepljeno</button></details>'+mkNarHtml(t);
  h+='</div><div id="mkRez"></div>';
  el.innerHTML=omot(h,t);mkRadniIzbor(el);
  mkPoVeze(t);
  if($("#mkZbOtv"))$("#mkZbOtv").onclick=()=>{S.mkZb={tip:t.id,L:[]};renderMarkice()};
  if($("#mkZbOdust"))$("#mkZbOdust").onclick=()=>{if(S.mkZb.L.length&&!confirm("Odustati od zbirnog fajla?"))return;S.mkZb=null;renderMarkice()};
  if($("#mkZbF"))$("#mkZbF").onchange=e=>{const F=[...(e.target.files||[])];e.target.value="";if(F.length)mkZbTabela(t,F)};
  el.querySelectorAll("[data-mkzbn]").forEach(b=>b.onclick=()=>{const n=mkNarZa(t).find(x=>x.id===b.dataset.mkzbn);if(n){S.mkZb.L.push(n);renderMarkice()}});
  el.querySelectorAll("[data-mkzbx]").forEach(b=>b.onclick=()=>{S.mkZb.L.splice(+b.dataset.mkzbx,1);renderMarkice()});
  el.querySelectorAll("[data-mkzbime]").forEach(i=>i.onchange=()=>{const x=S.mkZb.L[+i.dataset.mkzbime];if(x)x.klijent=i.value.trim()||x.klijent});
  if($("#mkZbNapravi"))$("#mkZbNapravi").onclick=()=>mkZbNapravi(t);
  const proveri=async(redovi,izvor,dod)=>{$("#mkRez").innerHTML='<div class="sec"><p class="note">Proveravam…</p></div>';S.mkProv={tip:t.id,izvor,...mkAnaliziraj(t,redovi),...(dod||{})};mkCrtajProveru()};
  const izSirovog=f=>proveri((f.brojevi||[]).map((b,i)=>({izv:"red "+(i+1),c:[b]})),String(f.ime).replace(/\.[^.]+$/,""),{sirovId:f.id});
  if($("#mkBazaBtn"))$("#mkBazaBtn").onclick=async()=>{const v=$("#mkBazaSel").value;if(!v)return;S.mkIzBaze=v;const id=v.slice(2);
    if(v[0]==="s"){const f=(S.mk.sirovi||[]).find(x=>x.id===id);if(f)izSirovog(f);return}
    const f=S.brBaza.fajlovi.find(x=>x.id===id);$("#mkRez").innerHTML='<div class="sec"><p class="note">Učitavam brojeve iz baze…</p></div>';const L=await mkBrojeviIzBaze(f);proveri(L.map((x,i)=>({izv:"red "+(i+1),c:[x]})),f.naziv||"baza")};
  // tabela klijenta: kontrola da li se slaže sa izabranom vrstom i tipom
  const nesklad=(ime,R)=>{const g=mkPrepoznaj(ime,R),gv=mkVrPogodi(ime,R,g),vr=S.mkUVr,tp=S.mkUTip;
    if(gv&&gv!==vr)return"Izabrali ste „"+vr+"“, a tabela liči na „"+gv+"“.";if(g!==tp)return"Izabrali ste „"+mkUNaziv(vr,tp)+"“, a tabela liči na „"+mkUNaziv(gv||vr,g)+"“.";return""};
  const fajl=async f=>{if(t.izvor==="uprava"){const nov=await mkBazaUlaz([f],t.kontingent?t.vrsta:"goveda_duplikati");if(nov.length){S.mkIzBaze=nov[0];S.mkProv=null;renderMarkice()}return}
    try{const R=await mkRedoviIzFajla(f);proveri(R,f.name.replace(/\.[^.]+$/,""),{nesklad:nesklad(f.name,R)})}catch(e){$("#mkRez").innerHTML='<div class="sec"><p class="note" style="color:#c8102e">Ne mogu da pročitam fajl: '+esc(e.message||e)+'</p></div>'}};
  if($("#mkFajl")){$("#mkFajl").onchange=e=>{if(e.target.files[0])fajl(e.target.files[0])};
    const d=$("#mkDrop");d.ondragover=e=>{e.preventDefault();d.classList.add("on")};d.ondragleave=()=>d.classList.remove("on");d.ondrop=e=>{e.preventDefault();d.classList.remove("on");if(e.dataTransfer.files[0])fajl(e.dataTransfer.files[0])};
    $("#mkTxtBtn").onclick=()=>{const R=mkRedoviIzTeksta($("#mkTxt").value);proveri(R,"nalepljeno",{nesklad:nesklad("",R)})}}
  if(S.mkSirov){const f=(S.mk.sirovi||[]).find(x=>x.id===S.mkSirov);S.mkSirov=null;if(f){S.mkIzBaze="s:"+f.id;if($("#mkBazaSel"))$("#mkBazaSel").value=S.mkIzBaze;await izSirovog(f);return}}
  if(S.mkIzBaze&&!S.mkProv&&$("#mkBazaBtn"))$("#mkBazaBtn").click();else if(S.mkProv&&S.mkProv.tip===t.id)mkCrtajProveru()}
function mkCrtajProveru(){
  const p=S.mkProv,t=mkT(p.tip);if(!p.zap0){p.zap0=p.zap;p.zapBez0=p.zapBez||p.zap}
  // duplikati (Vladimir 7.12.2026): ništa se ne ispravlja – ispravni idu u štampu, pogrešni se sami izbace i za njih ide izveštaj klijentu
  if(!t.kontingent&&p.greske.length&&p.G&&p.G.length&&!p.izbaceno&&p.zapBez0&&p.zapBez0.length){p.izbaceno=p.G;p.greske=[]}
  p.zap=mkPoBroju(t,p.izbaceno?p.zapBez0:p.zap0);p.zapBez=mkPoBroju(t,p.zapBez0);
  const ist=mkIstorija(t),raz=[...new Set(p.zap)],vec=raz.filter(k=>ist.has(k));
  if(!p.zap.length&&!p.greske.length)p.greske.push("U spisku nije pronađen nijedan broj za „"+t.naziv+"“. Da li je izabrana prava vrsta markica?");
  const H=[];for(let i=1;i<=t.po;i++)t.kol.forEach(k=>H.push(mkKolIme(t,i,k)));const r1=mkRedovi(t,p.zap.slice(0,t.po))[2]||[];
  const sledBR=(()=>{let n=1;(S.mk.fajlovi||[]).filter(f=>f.tip===t.id).forEach(f=>{const m=String(f.ime).match(/_BR(\d+)_/i);if(m)n=Math.max(n,+m[1]+1)});return n})();
  const markica=p.zap.length*(t.ponovi||t.mpb||1);
  let h='<div class="sec"><h3>3. Provera: '+esc(p.izvor)+'</h3>'+mkPlocice([[mkBr(raz.length),"Različitih brojeva"],[mkBr(markica),"Markica"],[mkBr(Math.ceil(markica/t.po)),"Redova u tabeli"],[esc(p.zap[0]||"–"),"Prvi"],[esc(p.zap[p.zap.length-1]||"–"),"Poslednji"]]);
  if(p.nesklad)h+='<div class="mk-msg err"><b>⚠ Kontrola:</b> '+esc(p.nesklad)+' Proverite izbor u koraku 1.</div>';
  if(p.greske.length)h+='<div class="mk-msg err"><b>Greške ('+p.greske.length+')</b>:<ul>'+p.greske.slice(0,40).map(e=>'<li>'+esc(e)+'</li>').join("")+'</ul>'
    +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><span class="note" style="align-self:center">Ispravite spisak i ubacite ga ponovo – <b>ili</b></span>'
    +(p.zapBez&&p.zapBez.length?'<button class="btn sitno pri" id="mkIzbaci">Izbaci pogrešne i napravi fajl ('+mkBr(p.zapBez.length)+' markica)</button>':'<span class="note">nema ispravnih brojeva za štampu</span>')+'</div></div>';
  if(p.izbaceno)h+='<div class="mk-msg warn"><b>Izbačeno iz štampe: '+p.izbaceno.length+'</b> (ostali brojevi idu u štampu):<ul>'+p.izbaceno.slice(0,30).map(g=>'<li>'+esc((g[0]?g[0]+": ":"")+g[1]+" – "+g[2])+'</li>').join("")+'</ul>'
    +'Izveštaj za klijenta (<span class="mk-mono">'+esc(String(p.izvor||"spisak")+"_GRESKE_"+mkDanas()+".xlsx")+'</span>) se preuzima sam kad kliknete „Napravi“ i čuva se u kartici <b>Greške</b>, odakle ga šaljete klijentu. <button class="btn sitno" id="mkGrOpet">📧 Preuzmi izveštaj za klijenta</button></div>';
  if(p.upoz.length)h+='<div class="mk-msg warn"><b>Proverite:</b><ul>'+p.upoz.slice(0,30).map(e=>'<li>'+esc(e)+'</li>').join("")+'</ul></div>';
  if(vec.length)h+='<div class="mk-msg warn">'+mkBr(vec.length)+' od '+mkBr(raz.length)+' brojeva je već ranije pretvoreno u tabele za „'+esc(t.naziv)+'“ (npr. '+vec.slice(0,3).map(esc).join(", ")+').</div>';
  h+='<p class="note" style="margin:8px 0 2px">Prvi red tabele za laser:</p><div style="overflow-x:auto"><table class="mk-t mk-mono"><tr>'+H.map(x=>'<th>'+esc(x)+'</th>').join("")+'</tr><tr>'+r1.map(x=>'<td>'+esc(x)+'</td>').join("")+'</tr></table></div>';
  if(!p.greske.length){const pr=vec.length?'<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="mkPresk"'+(t.kontingent?" checked":"")+'> preskoči već napravljene</label>':"";
    h+=t.kontingent?'<div class="mk-red"><span class="note" style="align-self:center">Naziv: <b class="mk-mono">'+esc(mkImeKont(t,p.zap.slice(0,Math.max(1,S.mkPoIzabr||t.poFajlu)),sledBR))+'</b> …</span><label class="f">Prvi BR<input id="mkBR" type="number" min="1" value="'+sledBR+'" style="width:70px"></label>'+pr+'<span class="note" id="mkKol"></span><span style="flex:1"></span><button class="btn pri" id="mkNapravi">Napravi tabele</button></div>'
      :'<div class="mk-red"><label class="f">Naziv fajla<input id="mkNaz" value="'+esc(t.fajl.replace(".xls","")+"_"+p.izvor.replace(/[^\wčćšđžČĆŠĐŽ .-]+/g,"")+"_"+mkDanas())+'" style="width:380px"></label>'+pr+'<span style="flex:1"></span><button class="btn pri" id="mkNapravi">Napravi tabelu</button></div>'}
  $("#mkRez").innerHTML=h+'</div>';
  const kol=()=>{if(!$("#mkPo"))return;const n=($("#mkPresk")?.checked?raz.length-vec.length:raz.length);$("#mkKol").textContent=mkBr(+$("#mkPo").value)+" u fajlu → "+Math.ceil(n/Math.max(1,+$("#mkPo").value||1))+" fajlova"};
  if($("#mkPo")){$("#mkPo").oninput=kol;kol()}if($("#mkPresk"))$("#mkPresk").onchange=kol;
  if($("#mkIzbaci"))$("#mkIzbaci").onclick=async()=>{if(!confirm("Izbaciti "+(p.G||[]).length+" pogrešnih stavki iz štampe i napraviti fajl od ostalih?\n\nPreuzeće se Excel sa spiskom grešaka (šta je izbačeno i zašto)."))return;
    try{await mkGreskeFajl(t,p)}catch(e){toast("Spisak grešaka nije preuzet: "+(e.message||e))}
    p.izbaceno=p.G;p.greske=[];mkCrtajProveru()};
  if($("#mkGrOpet"))$("#mkGrOpet").onclick=e=>{e.preventDefault();mkGreskeFajl(t,{...p,G:p.izbaceno}).catch(x=>toast(x.message||x))};
  if($("#mkNapravi"))$("#mkNapravi").onclick=()=>{if(p.nesklad&&!confirm(p.nesklad+"\n\nDa li ste sigurni da pravite „"+t.naziv+"“?"))return;
    if(p.izbaceno&&p.izbaceno.length&&!p.izvPreuzet){p.izvPreuzet=1;mkGreskeFajl(t,{...p,G:p.izbaceno}).catch(x=>toast("Izveštaj nije preuzet: "+(x.message||x)))}
    mkNapravi(t,p,vec)}}
async function mkKreiraj(t,L,o){if(!mkSmePraviti()||mkTudjiStop(t,L))return 0;
  const v=new Date().toISOString(),delovi=[];
  if(t.kontingent){const n=Math.max(1,o.po||mkPoVr(t));let br=Math.max(1,o.br||mkSledBR(t));const naz=(o.naz||t.prefiks+"_"+new Date().getFullYear()).replace(/[\\/:*?"<>|]+/g,"").trim();
    for(let i=0;i<L.length;i+=n,br++){const d=L.slice(i,i+n);delovi.push({ime:mkImeKont(t,d,br),brojevi:d})}}
  else delovi.push({ime:(o.naz||t.fajl).replace(/[\\/:*?"<>|]+/g,"").replace(/\.xls$/i,"").trim()+".xls",brojevi:L});
  for(const d of delovi){const id="m"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    await db.doc("markiceFajlovi/"+id).set({tip:t.id,ime:d.ime,brojevi:d.brojevi,n:new Set(d.brojevi).size,markica:d.brojevi.length*(t.ponovi||t.mpb||1),prvi:d.brojevi[0],poslednji:d.brojevi[d.brojevi.length-1],status:"pripremljen",izvor:o.izvor||"",napravio:S.me||"",vreme:v,...mkLasP()});
    S.mk.fajlovi.push({tip:t.id,ime:d.ime,brojevi:d.brojevi,status:"pripremljen",...mkLasP()})}
  if(o.sirovId){try{await db.doc("markiceFajlovi/"+o.sirovId).update({obradjen:true,obradjenVreme:v})}catch(e){}}
  return delovi.length}
const MK_STARO=/^[A-Z]+_\d{4}_BR\d+_/; // stari naziv: SVINJE_2026_BR01_...
const mkDatIme=v=>{const d=v?new Date(v):new Date();return mkP2(d.getDate())+"-"+mkP2(d.getMonth()+1)+"-"+d.getFullYear()};
const mkImeKont=(t,d,br,v)=>t.fajl.replace(/\.xls$/i,"")+(mkJeLaser()?"_"+mkLaser().replace(/^LASER/,"L"):"")+"_br"+mkP2(br)+"_"+mkRazdvoji(t,d[0]).b+"-"+mkRazdvoji(t,d[d.length-1]).b+"_"+mkDatIme(v)+".xls";
// REFORMATIRAJ (Vladimir 7.12.2026): svi NEISKORIŠĆENI (pripremljeni) fajlovi jedne vrste se spoje i ponovo podele
// na novi broj brojeva u fajlu. Na štampi / odštampani se ne diraju. Prvo se upišu novi, tek onda brišu stari.
const mkBRiz=f=>{const m=String(f.ime).match(/_BR(\d+)_/i);return m?+m[1]:0};
function mkRefHtml(t,L){const P=MK_PO[t.id]||{k:100,max:5000},O=[...(P.dod||[])];for(let x=P.k;x<=P.max;x+=P.k)O.push(x);mkVelike(O);
  const sad=[...new Set(L.map(f=>num(f.n)))];
  return '<div class="mk-red" style="margin:0 0 8px;align-items:center;gap:8px;flex-wrap:wrap"><b>⟳ Reformatiraj</b> sve neiskorišćene ('+L.length+' fajlova, sada '+sad.map(mkBr).join(" / ")+' u fajlu) na '
   +'<select id="mkRefPo"><option value="">— izaberite —</option>'+(()=>{const uk=L.filter(f=>f.status==="pripremljen").reduce((x,f)=>x+(f.brojevi||[]).length,0);return uk?'<option value="'+uk+'">★ SVE u jedan fajl ('+mkBr(uk)+' brojeva)</option>':''})()+O.map(x=>'<option value="'+x+'">'+mkBr(x)+' brojeva</option>').join("")+'</select> u fajlu '
   +'<button class="btn sitno pri" id="mkRef">Reformatiraj</button></div>'}
async function mkReformatiraj(t,L,po){if(!mkSmePraviti())return;
  const X=[...L].sort((a,b)=>mkBRiz(a)-mkBRiz(b)||String(a.prvi||"").localeCompare(String(b.prvi||""))),B=[].concat(...X.map(f=>f.brojevi||[]));
  if(!B.length){toast("Nema brojeva za reformatiranje");return}
  const br0=Math.min(...X.map(mkBRiz).filter(x=>x>0))||1,nn=Math.ceil(B.length/po);
  if(!confirm("Reformatirati "+X.length+" neiskorišćenih fajlova ("+mkBr(B.length)+" brojeva)\nu "+nn+" fajlova po "+mkBr(po)+" brojeva?\n\nPrvi: "+mkImeKont(t,B.slice(0,po),br0)+"\n\nStari fajlovi se brišu."))return;
  const v=new Date().toISOString(),nova=[];S.mkRadi="Reformatiram…";
  try{for(let i=0,br=br0;i<B.length;i+=po,br++){const d=B.slice(i,i+po),id="m"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
      await db.doc("markiceFajlovi/"+id).set({tip:t.id,ime:mkImeKont(t,d,br),brojevi:d,n:new Set(d).size,markica:d.length*(t.ponovi||t.mpb||1),prvi:d[0],poslednji:d[d.length-1],status:"pripremljen",izvor:"reformatirano",napravio:S.me||"",vreme:v,...mkLasP()});nova.push(id)}}
  catch(e){for(const id of nova){try{await db.doc("markiceFajlovi/"+id).delete()}catch(_){}}S.mkRadi="";toast("Nije urađeno (ništa nije promenjeno): "+(e.message||e));await mkUcitaj(true);renderMarkice();return}
  let ob=0;for(const f of X){try{await db.doc("markiceFajlovi/"+f.id).delete();ob++}catch(e){}}
  S.mkRadi="";mkPoSnimi(t,po);toast(ob===X.length?"✓ Reformatirano: "+nova.length+" fajlova po "+mkBr(po):"⚠ Novi fajlovi su napravljeni, ali "+(X.length-ob)+" starih nije obrisano – obrišite ih ručno");
  await mkUcitaj(true);renderMarkice()}
const mkSledBR=t=>{let n=1;(S.mk.fajlovi||[]).filter(f=>f.tip===t.id).forEach(f=>{const m=String(f.ime).match(/_BR(\d+)_/i);if(m)n=Math.max(n,+m[1]+1)});return n};
const mkImeDupl=(t,izvor)=>t.fajl.replace(".xls","")+"_"+String(izvor).replace(/[^\wčćšđžČĆŠĐŽ .-]+/g,"")+"_"+mkDanas();
async function mkNapravi(t,p,vec){
  const b=$("#mkNapravi");b.disabled=true;b.textContent="Pravim…";
  let L=p.zap;if($("#mkPresk")?.checked){const V=new Set(vec);L=L.filter(k=>!V.has(k))}
  if(!L.length){toast("Svi brojevi su već ranije napravljeni – nema šta da se pravi");b.disabled=false;b.textContent="Napravi";return}
  const v=new Date().toISOString(),delovi=[];
  if(t.kontingent){const n=Math.max(1,S.mkPoIzabr||+$("#mkPo")?.value||t.poFajlu);let br=Math.max(1,+$("#mkBR").value||1);const naz=($("#mkNaz")?.value||t.prefiks+"_"+new Date().getFullYear()).replace(/[\\/:*?"<>|]+/g,"").trim();
    for(let i=0;i<L.length;i+=n,br++){const d=L.slice(i,i+n);delovi.push({ime:mkImeKont(t,d,br),brojevi:d})}}
  else delovi.push({ime:($("#mkNaz").value||t.fajl).replace(/[\\/:*?"<>|]+/g,"").replace(/\.xls$/i,"").trim()+".xls",brojevi:L});
  try{for(const d of delovi){const id="m"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
      await db.doc("markiceFajlovi/"+id).set({tip:t.id,ime:d.ime,brojevi:d.brojevi,n:new Set(d.brojevi).size,markica:d.brojevi.length*(t.ponovi||t.mpb||1),prvi:d.brojevi[0],poslednji:d.brojevi[d.brojevi.length-1],status:"pripremljen",izvor:p.izvor,napravio:S.me||"",vreme:v,...mkLasP(),...(p.narudzbe?{narudzbe:p.narudzbe.filter(x=>!x.dod).map(x=>x.id),vlasnici:mkVlasnici(d.brojevi,p.narudzbe)}:{})})}}
  catch(e){toast("Nije sačuvano: "+(e.message||e));b.disabled=false;b.textContent="Napravi";return}
  toast("✓ Napravljeno "+delovi.length+" "+(delovi.length===1?"tabela":"tabela")+" · "+mkBr(L.length)+" brojeva");
  if(p.izbaceno&&p.izbaceno.length){try{await db.doc("markiceFajlovi/g"+Date.now().toString(36)).set({status:"greska",tip:t.id,izvor:p.izvor||"",n:p.izbaceno.length,stampano:L.length,G:p.izbaceno.map(g=>({red:String(g[0]||""),pise:String(g[1]||""),greska:String(g[2]||""),uradi:String(g[3]||"")})),napravio:S.me||"",vreme:v,poslato:""})}catch(e){toast("Izveštaj o greškama nije sačuvan u kartici Greške: "+(e.message||e))}}
  if(p.sirovId){try{await db.doc("markiceFajlovi/"+p.sirovId).update({obradjen:true,obradjenVreme:v})}catch(e){}}
  if(p.narudzbe){S.mkZb=null;await mkNarUcitaj(true)}
  S.mkProv=null;S.mkIzBaze=null;S.mkUVr="";S.mkUTip="";S.mkPoIzabr=null;S.mkPoBr="";S.mkSpTip=t.id;S.mkSeg="spremno";await mkUcitaj(true);renderMarkice()}

// PRIPREMLJENI FAJLOVI: čekaju laser; preuzimanje pod stalnim imenom za EzCAD; potvrda odštampanog
// PRIPREMLJENI FAJLOVI (Vladimir 7.12.2026): štampa STROGO PO REDU – beo je samo fajl koji je na redu, ostali sivi.
// Komande su u traci iznad zaglavlja (traka i zaglavlje stoje dok se spisak pomera) i rade za ČEKIRANE redove.
const mkRedSort=(a,b)=>(a.status==="na_stampi"?0:1)-(b.status==="na_stampi"?0:1)||(mkBRiz(a)||1e9)-(mkBRiz(b)||1e9)||String(a.vreme||"").localeCompare(String(b.vreme||""))||String(a.ime).localeCompare(String(b.ime),undefined,{numeric:true});
// Excel sa rasporedom svih brojeva u fajlu (pregled za ljude, nije za laser)
async function mkExcelRaspored(t,f){
  const X=await mkXlsx(),B=f.brojevi||[],pun=b=>t.kontingent?"RS"+b:String(b),zap=[];
  B.forEach(b=>{for(let i=0;i<(t.ponovi||1);i++)zap.push(pun(b))});
  const R=[["Red",...Array.from({length:t.po},(_,i)=>"Mesto "+(i+1))]];
  for(let i=0,r=1;i<zap.length;i+=t.po,r++)R.push([r,...Array.from({length:t.po},(_,j)=>zap[i+j]||"")]);
  const S2=[["R.br.","Broj"],...B.map((b,i)=>[i+1,pun(b)])];
  const wb=X.utils.book_new(),w1=X.utils.aoa_to_sheet(R),w2=X.utils.aoa_to_sheet(S2);
  w1["!cols"]=[{wch:6},...Array.from({length:t.po},()=>({wch:16}))];w2["!cols"]=[{wch:7},{wch:16}];
  X.utils.book_append_sheet(wb,w1,"Raspored");X.utils.book_append_sheet(wb,w2,"Spisak");
  X.writeFile(wb,String(f.ime).replace(/\.xls$/i,"")+"_raspored.xlsx")}
function mkSpremno(el){
  const t=mkT(S.mkSpTip),F=S.mk.fajlovi,ce=x=>F.filter(f=>f.tip===x.id&&(f.status==="pripremljen"||f.status==="na_stampi"));
  const L=ce(t).sort(mkRedSort),A=L[0],dat=f=>mkDatT(f.vreme);
  if(!S.mkCek||S.mkCek.tip!==t.id)S.mkCek={tip:t.id,ids:new Set()};
  const CK=S.mkCek.ids;[...CK].forEach(id=>{if(!L.some(f=>f.id===id))CK.delete(id)});
  const datRed=i=>(i===0||dat(L[i])!==dat(L[i-1]))?'<tr class="mk-dat"><td colspan="5">'+esc(dat(L[i])||"bez datuma")+' <small>· '+L.filter(f=>dat(f)===dat(L[i])).length+' fajl(ova)</small></td></tr>':"";
  const ns=A&&A.status==="na_stampi";
  const traka='<tr class="mk-bar"><th colspan="5"><div class="mk-barin">'
    +'<button class="btn sitno pri" data-mkcmd="stampa" title="Upisuje čekirani fajl pod imenom '+esc(t.fajl)+' koje EzCAD čita">⬇ '+(ns?"Ponovo za štampu":"Za štampu")+'</button>'
    +'<button class="btn sitno'+(ns?" pri":"")+'" data-mkcmd="odst">✓ Odštampan</button>'
    +'<button class="btn sitno" data-mkcmd="kop" title="Preuzima fajl za laser – fajl na redu pod imenom iz matrice ('+esc(t.fajl)+'), ostale pod svojim imenom">📋 Kopiraj</button>'
    +'<button class="btn sitno" data-mkcmd="xl" title="Excel sa rasporedom svih brojeva">📊 Excel</button>'
    +'<button class="btn sitno" data-mkcmd="mejl" title="Šalje čekirani fajl (Excel 97-2003) na '+MK_MEJL+'">📧 Mejl</button>'
    +(L.some(f=>f.vlasnici)?'<button class="btn sitno" data-mkcmd="izv" title="Spisak za štampu: ime klijenta pored prve markice iz njegove porudžbine">🧾 Spisak po klijentima</button>':"")
    +(S.admin?'<button class="btn sitno" data-mkcmd="del">× Obriši</button>':"")
    +'<span class="note" id="mkCekN">'+(CK.size?"čekirano: "+CK.size:"čekirajte red")+'</span>'
    +(A?'<span class="note" style="margin-left:auto">na redu: <b class="mk-mono">▶ '+esc(A.ime)+'</b> → štampa se kao <b class="mk-mono">'+esc(t.fajl)+'</b>'+(ns?' · na štampi od '+esc(mkVreme(A.naStampiOd)):"")+'</span>':"")
    +'</div></th></tr>';
  let h='<div style="margin:0 0 8px"><select data-mkspsel data-bez-trazi style="font:inherit;font-size:1rem;padding:5px 10px;border:1.5px solid #111;border-radius:8px;min-width:280px">'+MK_TIPOVI.map(x=>'<option value="'+x.id+'"'+(x.id===t.id?" selected":"")+'>'+esc(MK_KRATKO[x.id]+' ('+ce(x).length+(F.some(f=>f.tip===x.id&&f.status==="na_stampi")?' · na štampi':'')+')')+'</option>').join("")+'</select></div>' /* 16.12.2026 Vladimir: vrste kao padajući meni */
   +(t.kontingent&&L.some(f=>MK_STARO.test(f.ime))?'<div class="mk-msg warn">'+L.filter(f=>MK_STARO.test(f.ime)).length+' fajlova ima stari naziv (npr. '+esc(L.find(f=>MK_STARO.test(f.ime)).ime)+'). <button class="btn sitno pri" id="mkPreim">Preimenuj po novom pravilu</button></div>':"")
   +'<div class="sec"><h3>Čekaju na štampu ('+L.length+') <small>štampa se po redu – beo je fajl koji je na redu</small></h3>'+(t.id==="svinje_stampa"?mkRaspHtml(L.filter(f=>f.status==="pripremljen")):"")+(t.kontingent&&L.length>1?mkRefHtml(t,L.filter(f=>f.status==="pripremljen")):"")
   +(L.length?'<div class="mk-sk mk-sk2"><table class="mk-t"><thead>'+traka+'<tr><th class="mk-ck"><input type="checkbox" id="mkCkSve" title="Čekiraj sve"'+(CK.size&&CK.size===L.length?" checked":"")+'></th><th>Fajl</th><th class="n">Brojeva</th><th>Od – do</th><th>Napravio</th></tr></thead><tbody>'
     +L.map((f,i)=>datRed(i)+'<tr class="'+(i===0?"mk-akt":"mk-siv")+(CK.has(f.id)?" mk-cek":"")+'"><td class="mk-ck"><input type="checkbox" data-mkck="'+f.id+'"'+(CK.has(f.id)?" checked":"")+'></td><td class="mk-mono">'+(i===0?'▶ <b>'+esc(t.fajl)+'</b> <small class="note">('+esc(f.ime)+')</small>':esc(f.ime))+(i===0&&ns?' <small class="note">(na štampi)</small>':"")+'</td><td class="n">'+mkBr(f.n)+'</td><td class="mk-mono">'+esc(f.prvi||"")+' – '+esc(f.poslednji||"")+'</td><td>'+esc(f.napravio||"")+' '+esc(mkVreme(f.vreme))+'</td></tr>').join("")+'</tbody></table></div>'
     :'<p class="note">Nema tabela koje čekaju. Napravite ih u kartici <b>Radni fajl</b>.</p>')
   +'</div>';
  el.innerHTML=h;
  const fb=document.createElement("div");fb.className="sec mk-fold";el.prepend(fb);
  const crtajF=()=>{fb.innerHTML=window.showDirectoryPicker?'Folder koji EzCAD čita: <b class="mk-mono">'+(S.mkDirIme?esc(S.mkDirIme):'nije izabran')+'</b> <button class="btn sitno'+(S.mkDirIme?"":" pri")+'" id="mkDirBtn">📁 '+(S.mkDirIme?"Promeni":"Izaberi")+' folder</button> <small class="note">'+(S.mkDirIme?'„Za štampu“ upisuje '+esc(t.fajl)+' direktno ovde i prepisuje stari.':'Izaberite folder iz koga EzCAD čita tabele – inače fajl ide u Preuzimanja.')+'</small>':'<small class="note">Ovaj pregledač ne može da upisuje u folder – koristite Edge ili Chrome. Fajl ide u Preuzimanja.</small>';
    const b=$("#mkDirBtn");if(b)b.onclick=async()=>{await mkFolder(true);crtajF()}};
  if(S.mkDirIme===undefined)mkFolderIme().then(crtajF);else crtajF();
  const nadji=id=>F.find(f=>f.id===id),azur=async(id,o,poruka)=>{try{await db.doc("markiceFajlovi/"+id).update(o);if(poruka)toast(poruka)}catch(e){toast("Nije sačuvano: "+(e.message||e))}CK.clear();await mkUcitaj(true);renderMarkice()};
  el.querySelectorAll("[data-mkspsel]").forEach(b=>b.onchange=()=>{S.mkSpTip=b.value;renderMarkice()});
  // čekiranje
  const brojac=()=>{const n=$("#mkCekN");if(n)n.textContent=CK.size?"čekirano: "+CK.size:"čekirajte red";const sv=$("#mkCkSve");if(sv)sv.checked=CK.size&&CK.size===L.length};
  el.querySelectorAll("[data-mkck]").forEach(c=>c.onchange=()=>{const id=c.dataset.mkck;if(c.checked)CK.add(id);else CK.delete(id);c.closest("tr").classList.toggle("mk-cek",c.checked);brojac()});
  if($("#mkCkSve"))$("#mkCkSve").onchange=e=>{el.querySelectorAll("[data-mkck]").forEach(c=>{c.checked=e.target.checked;if(c.checked)CK.add(c.dataset.mkck);else CK.delete(c.dataset.mkck);c.closest("tr").classList.toggle("mk-cek",c.checked)});brojac()};
  // komande iz trake – samo za čekirane redove
  const samoNaRedu=()=>{const sel=L.filter(f=>CK.has(f.id));if(!sel.length){toast("Čekirajte red ▶ "+(A?A.ime:""));return null}
    if(sel.length>1||sel[0].id!==A.id){toast("Štampa ide po redu – čekirajte samo ▶ "+A.ime);return null}return A};
  el.querySelectorAll("[data-mkcmd]").forEach(b=>b.onclick=async()=>{const c=b.dataset.mkcmd,sel=L.filter(f=>CK.has(f.id));
    if(c==="stampa"){const f=samoNaRedu();if(!f)return;let gde;try{gde=await mkPreuzmiXls(t,f.brojevi,t.fajl)}catch(e){alert(e.message||e);return}
      await azur(f.id,{status:"na_stampi",naStampiOd:new Date().toISOString(),naStampiKo:S.me||"",naStampiLaser:mkLaser()});
      alert((gde==="folder"?"✓ Upisano u folder "+S.mkDirIme+" kao „"+t.fajl+"“ (Excel 97-2003).":"✓ Preuzeto kao „"+t.fajl+"“ (Excel 97-2003) – premestite ga u folder koji EzCAD čita.")+"\n\nU EzCAD-u otvorite kalup – brojač mora biti na redu 2 (kalup se posle štampe ne čuva).\n\nNa redu: "+f.ime);return}
    /* 13.12.2026 Vladimir: posle „Odštampan“ sledeći fajl ODMAH ide u folder za laser (zamenjuje odštampani) – bez ručnog „Za štampu“ */
    if(c==="odst"){const f=samoNaRedu();if(!f)return;const nx=L.find(x=>x.id!==f.id&&x.status==="pripremljen");
      if(!confirm("Da li je „"+f.ime+"“ odštampan do kraja?\n\nDA = ide u Odštampane fajlove"+(nx?", a sledeći „"+nx.ime+"“ se ODMAH upisuje u folder za laser kao „"+t.fajl+"“.":". Za ovu vrstu nema više pripremljenih fajlova.")))return;
      let gde=null,gr=null;if(nx){try{gde=await mkPreuzmiXls(t,nx.brojevi,t.fajl)}catch(e){gr=e.message||String(e)}}
      try{await db.doc("markiceFajlovi/"+f.id).update({status:"odstampan",odstampanVreme:new Date().toISOString(),odstampao:S.me||""});
        if(nx&&!gr)await db.doc("markiceFajlovi/"+nx.id).update({status:"na_stampi",naStampiOd:new Date().toISOString(),naStampiKo:S.me||"",naStampiLaser:mkLaser()})}catch(e){toast("Nije sačuvano: "+(e.message||e))}
      CK.clear();await mkUcitaj(true);renderMarkice();
      if(gr)alert("✓ "+f.ime+" → odštampani.\n\n✗ Sledeći fajl NIJE upisan u folder:\n"+gr);
      else if(nx)gde==="folder"?toast("✓ "+f.ime+" → odštampani · na štampi: "+nx.ime):alert("✓ "+f.ime+" → odštampani.\n\nSledeći je preuzet kao „"+t.fajl+"“ – premestite ga u folder koji EzCAD čita (ili u Pripremljenim jednom kliknite „Za štampu“ i izaberite folder C:\\MARKICE, pa ide samo).");
      else toast("✓ "+f.ime+" → odštampani · nema više pripremljenih");return}
    if(!sel.length){toast("Čekirajte red(ove)");return}
    if(c==="kop"){for(const f of sel)await mkPreuzmiXls(t,f.brojevi,A&&f.id===A.id?t.fajl:f.ime,true).catch(e=>toast(e.message||e));return}
    if(c==="mejl"){await mkMejl(t,sel);return}
    if(c==="xl"){for(const f of sel)await mkExcelRaspored(t,f).catch(e=>toast(e.message||e));return}
    if(c==="izv"){const X=sel.filter(f=>f.vlasnici);if(!X.length){toast("Čekirani fajl nije napravljen iz narudžbi klijenata");return}X.forEach(f=>mkIzvKlijenti(t,f));return}
    if(c==="del"){if(!confirm("Obrisati "+sel.length+" tabel(a)? Brojevi se vraćaju kao neobrađeni.\n\n"+sel.slice(0,5).map(f=>f.ime).join("\n")+(sel.length>5?"\n…":"")))return;
      let n=0;for(const f of sel){try{await db.doc("markiceFajlovi/"+f.id).delete();n++}catch(e){}}toast("Obrisano: "+n);CK.clear();await mkUcitaj(true);renderMarkice()}});
  if($("#mkPreim"))$("#mkPreim").onclick=async()=>{const X=L.filter(f=>MK_STARO.test(f.ime));
    const pr=X[0],m=pr.ime.match(/_BR(\d+)_/i);if(!confirm("Preimenovati "+X.length+" fajlova?\n\nnpr. "+pr.ime+"\n→ "+mkImeKont(t,pr.brojevi,+m[1],pr.vreme)))return;
    let n=0;for(const f of X){const mm=f.ime.match(/_BR(\d+)_/i);if(!mm||!(f.brojevi||[]).length)continue;try{await db.doc("markiceFajlovi/"+f.id).update({ime:mkImeKont(t,f.brojevi,+mm[1],f.vreme),staroIme:f.ime});n++}catch(e){toast("Nije sačuvano: "+(e.message||e));break}}
    toast("✓ Preimenovano "+n+" fajlova");await mkUcitaj(true);renderMarkice()};
  if($("#mkRef"))$("#mkRef").onclick=async()=>{const po=+$("#mkRefPo").value;if(!po){toast("Prvo izaberite koliko brojeva u fajlu");$("#mkRefPo").focus();return}
    const b=$("#mkRef");b.disabled=true;b.textContent="Radim…";await mkReformatiraj(t,L.filter(f=>f.status==="pripremljen"),po)};
}
// uvoz gotovih tabela (npr. kontingent koji je napravio lokalni program) – vrsta po imenu fajla i zaglavlju
async function mkUvoz(files){if(!mkSmePraviti())return;
  const X=await mkXlsx();let ok=0;const los=[];
  for(const f of files){try{
    const wb=X.read(await f.arrayBuffer(),{type:"array"}),rows=X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:false,defval:""}),H=JSON.stringify(rows[0]||[]);
    const kand=MK_TIPOVI.filter(t=>{const h=[];for(let i=1;i<=t.po;i++)t.kol.forEach(k=>h.push(mkKolIme(t,i,k)));return JSON.stringify(h)===H});
    const n=f.name.toLowerCase();let t=kand.find(t=>t.kontingent&&new RegExp(t.prefiks+"_\\d{4}_BR","i").test(f.name))||kand.filter(t=>n.includes(t.fajl.replace(".xls","").toLowerCase())).sort((a,b)=>b.fajl.length-a.fajl.length)[0]||(kand.length===1?kand[0]:null);
    if(!t){los.push(f.name+" (ne znam vrstu – kolone: "+(rows[0]||[]).slice(0,3).join(",")+"…)");continue}
    const L=[];for(let i=2;i<rows.length;i++)for(let j=0;j<t.po;j++){const c=rows[i].slice(j*t.kol.length,(j+1)*t.kol.length);if(c.every(x=>String(x).trim()===""))continue;const g=k=>String(c[t.kol.indexOf(k)]||"");
      const b=t.strane&&MK_DRZ[g("DRZ")]?mkStrIzT(g("DRZ"),g("CEO"),g("BAR")):t.kol.includes("CEO")?g("CEO").replace(/^RS/,""):(t.kol.includes("6")?g("6")+g("4"):g("5")+g("4"));L.push((t.slovo?g("SLOVO"):"")+b)}
    let br=L;if(t.ponovi>1)br=L.filter((x,i)=>i%t.ponovi===0);
    if(t.id==="ovce_stampa"||t.id==="svinje_stampa"){/* slovo firme iz Uprave nije u tabeli – uzima se iz baze (I za ovce, G za svinje) */const sl=(S.brBaza?.fajlovi||[]).find(x=>x.vrsta===t.vrsta)?.prvi?.match(/^RS([A-Z])/)?.[1]||"";br=br.map(x=>sl+x)}
    if(F_imaIme(f.name)){los.push(f.name+" (već uvezen)");continue}
    const id="m"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    await db.doc("markiceFajlovi/"+id).set({tip:t.id,ime:f.name,brojevi:br,n:new Set(br).size,markica:br.length*(t.ponovi||t.mpb||1),prvi:br[0]||"",poslednji:br[br.length-1]||"",status:"pripremljen",izvor:"uvoz gotove tabele",napravio:S.me||"",vreme:new Date().toISOString(),...mkLasP()});ok++}
    catch(e){los.push(f.name+" ("+(e.message||e)+")")}}
  toast("Uvezeno "+ok+" tabela"+(los.length?" · nije: "+los.length:""));if(los.length)alert("Nije uvezeno:\n"+los.join("\n"));await mkUcitaj(true);renderMarkice()}
const F_imaIme=ime=>(S.mk?.fajlovi||[]).some(f=>f.ime===ime);

// ODŠTAMPANI FAJLOVI
function mkOdst(el){
  const L=S.mk.fajlovi.filter(f=>f.status==="odstampan").sort((a,b)=>String(b.odstampanVreme).localeCompare(String(a.odstampanVreme)));
  el.innerHTML=MK_TIPOVI.map(t=>{const X=L.filter(f=>f.tip===t.id);if(!X.length)return"";return '<div class="sec"><h3>'+esc(t.naziv)+' <small>'+X.length+' fajl(ova) · '+mkBr(X.reduce((a,f)=>a+num(f.n),0))+' brojeva</small></h3><div class="mk-sk"><table class="mk-t"><thead><tr><th>Fajl</th><th class="n">Brojeva</th><th>Od – do</th><th>Odštampano</th><th></th></tr></thead><tbody>'
    +X.map(f=>'<tr><td class="mk-mono">'+esc(f.ime)+'</td><td class="n">'+mkBr(f.n)+'</td><td class="mk-mono">'+esc(f.prvi||"")+' – '+esc(f.poslednji||"")+'</td><td>'+esc(mkVreme(f.odstampanVreme))+' · '+esc(f.odstampao||"")+'</td><td class="n">'+(f.vlasnici?'<button class="btn sitno" data-mkizv2="'+f.id+'" title="Spisak po klijentima">🧾</button> ':'')+'<button class="btn sitno" data-mkdl2="'+f.id+'">⬇ Preuzmi</button></td></tr>').join("")+'</tbody></table></div></div>'}).join("")||'<div class="sec"><p class="note">Još ništa nije odštampano.</p></div>';
  el.querySelectorAll("[data-mkizv2]").forEach(b=>b.onclick=()=>{const f=S.mk.fajlovi.find(x=>x.id===b.dataset.mkizv2);mkIzvKlijenti(mkT(f.tip),f)});
  el.querySelectorAll("[data-mkdl2]").forEach(b=>b.onclick=()=>{const f=S.mk.fajlovi.find(x=>x.id===b.dataset.mkdl2);mkPreuzmiXls(mkT(f.tip),f.brojevi,f.ime).catch(e=>toast(e.message||e))})}

// GREŠKE (Vladimir 7.12.2026): svaki spisak iz kog su izbačeni pogrešni brojevi ostaje ovde; odavde se izveštaj šalje klijentu
const mkGrA=f=>(f.G||[]).map(g=>[g.red,g.pise,g.greska,g.uradi]);
function mkGreske(el){
  const L=(S.mk.greske||[]).slice().sort((a,b)=>String(b.vreme).localeCompare(String(a.vreme)));
  const nep=L.filter(f=>!f.poslato).length;
  el.innerHTML='<div class="sec"><h3>Greške u spiskovima klijenata <small>'+L.length+' izveštaj(a)'+(nep?' · <b style="color:#c8102e">'+nep+' nije poslato</b>':'')+'</small></h3>'
    +'<p class="note" style="margin:0 0 8px">Ispravni brojevi su otišli u štampu, a ovi su izbačeni. „📧 Pošalji“ preuzme Excel izveštaj i otvori mejl – priložite preuzeti Excel i pošaljite.</p>'
    +(L.length?'<div class="mk-sk"><table class="mk-t"><thead><tr><th>Datum</th><th>Spisak</th><th>Vrsta</th><th class="n">Štampano</th><th class="n">Izbačeno</th><th>Mejl klijenta</th><th>Poslato</th><th></th></tr></thead><tbody>'
    +L.map(f=>'<tr'+(f.poslato?' class="mk-gotov"':'')+'><td>'+esc(mkDatT(f.vreme))+'</td><td class="mk-mono">'+esc(f.izvor)+'<details><summary class="note">šta je izbačeno</summary><ul style="margin:4px 0">'+(f.G||[]).map(g=>'<li>'+esc((g.red?g.red+": ":"")+g.pise+" – "+g.greska)+'</li>').join("")+'</ul></details></td><td>'+esc(mkT(f.tip)?.naziv||f.tip)+'</td><td class="n">'+mkBr(f.stampano||0)+'</td><td class="n">'+mkBr(f.n)+'</td>'
      +'<td><input data-mkgmail="'+f.id+'" type="email" placeholder="mejl klijenta" value="'+esc(f.mejl||"")+'" style="width:190px"></td>'
      +'<td>'+(f.poslato?'✓ '+esc(mkDatT(f.poslato)):'<span style="color:#c8102e">nije</span>')+'</td>'
      +'<td class="n" style="white-space:nowrap"><button class="btn sitno pri" data-mkgsend="'+f.id+'">📧 Pošalji</button> <button class="btn sitno" data-mkgxl="'+f.id+'">⬇ Excel</button>'
      +(f.poslato?'':' <button class="btn sitno" data-mkgok="'+f.id+'" title="Označi kao poslato">✓</button>')+(S.admin?' <button class="btn sitno" data-mkgdel="'+f.id+'" title="Obriši">×</button>':'')+'</td></tr>').join("")+'</tbody></table></div>'
    :'<p class="note">Nema grešaka – svi spiskovi su bili ispravni.</p>')+'</div>';
  const nadji=id=>L.find(x=>x.id===id),azur=async(id,o)=>{try{await db.doc("markiceFajlovi/"+id).update(o);Object.assign(nadji(id),o)}catch(e){toast("Nije sačuvano: "+(e.message||e))}};
  const xl=f=>mkGreskeFajl(mkT(f.tip),{izvor:f.izvor,G:mkGrA(f)});
  el.querySelectorAll("[data-mkgmail]").forEach(i=>i.onchange=()=>azur(i.dataset.mkgmail,{mejl:i.value.trim()}));
  el.querySelectorAll("[data-mkgxl]").forEach(b=>b.onclick=()=>xl(nadji(b.dataset.mkgxl)).catch(e=>toast(e.message||e)));
  el.querySelectorAll("[data-mkgok]").forEach(b=>b.onclick=async()=>{await azur(b.dataset.mkgok,{poslato:new Date().toISOString()});mkGreske(el)});
  el.querySelectorAll("[data-mkgdel]").forEach(b=>b.onclick=async()=>{if(!confirm("Obrisati ovaj izveštaj o greškama?"))return;try{await db.doc("markiceFajlovi/"+b.dataset.mkgdel).delete();S.mk.greske=S.mk.greske.filter(x=>x.id!==b.dataset.mkgdel);mkGreske(el)}catch(e){toast(e.message||e)}});
  el.querySelectorAll("[data-mkgsend]").forEach(b=>b.onclick=async()=>{const f=nadji(b.dataset.mkgsend),mejl=(el.querySelector('[data-mkgmail="'+f.id+'"]')?.value||"").trim();
    try{await xl(f)}catch(e){toast(e.message||e)}
    const tel="Poštovani,\n\nu Vašem spisku za štampu markica („"+f.izvor+"“) "+mkBr(f.stampano||0)+" brojeva je ispravno i ide u štampu.\nSledeći brojevi NISU štampani jer u spisku nisu ispravni:\n\n"
      +(f.G||[]).map(g=>"- "+(g.red?g.red+": ":"")+g.pise+" – "+g.greska+" ("+g.uradi+")").join("\n")+"\n\nMolimo Vas da nam pošaljete ispravne brojeve.\nDetaljan spisak je u prilogu (Excel).\n\nSrdačan pozdrav,\nGreenlab";
    location.href="mailto:"+encodeURIComponent(mejl)+"?subject="+encodeURIComponent("Greške u spisku markica – "+f.izvor)+"&body="+encodeURIComponent(tel);
    if(!f.poslato&&confirm("Da li je mejl poslat klijentu?\n\nDA = izveštaj se označava kao poslat."))await azur(f.id,{poslato:new Date().toISOString(),mejl});mkGreske(el)})}

// MATRICE: raspored kolona po vrsti (po tabelama sa lasera) + provera matrice sa lasera
function mkMatrice(el){
  el.innerHTML='<div class="sec"><h3>Matrice po vrsti markica <small>tabele sa lasera po kojima se pravi svaki fajl · Excel 97-2003 · red 2 i poslednji red prazni</small></h3><div style="overflow-x:auto"><table class="mk-t"><thead><tr><th>Vrsta</th><th>Fajl koji EzCAD čita</th><th>List</th><th class="n">U redu</th><th>Kolone jedne markice</th></tr></thead><tbody>'
    +MK_TIPOVI.map(t=>'<tr><td>'+esc(t.naziv)+'</td><td class="mk-mono">'+esc(t.fajl)+'</td><td>'+esc(t.list)+'</td><td class="n">'+t.po+(t.ponovi?' <small class="note">(par)</small>':"")+'</td><td class="mk-mono" style="white-space:normal;max-width:520px">'+mkKolSve(t)+' <small class="note">('+(t.po*t.kol.length)+' kolona)</small></td></tr>').join("")+'</tbody></table></div>'
    +'<div style="margin-top:10px"><label class="btn sitno">Proveri matricu sa lasera (.xls)<input type="file" id="mkMatF" accept=".xls,.xlsx" multiple hidden></label></div><div id="mkMatRez"></div></div>';
  $("#mkMatF").onchange=async e=>{const X=await mkXlsx(),out=[];
    for(const f of e.target.files){const wb=X.read(await f.arrayBuffer(),{type:"array"}),list=wb.SheetNames[0],rows=X.utils.sheet_to_json(wb.Sheets[list],{header:1,raw:false,defval:""});
      const n=f.name.toLowerCase().replace(/\s+/g,"_"),t=MK_TIPOVI.filter(t=>n.includes(t.fajl.replace(".xls","").toLowerCase())).sort((a,b)=>b.fajl.length-a.fajl.length)[0];
      if(!t){out.push('<li>'+esc(f.name)+': ne znam vrstu po imenu</li>');continue}
      const R=[];for(let i=2;i<rows.length-1;i++)for(let j=0;j<t.po;j++){const c=rows[i].slice(j*t.kol.length,(j+1)*t.kol.length);if(c.every(x=>x===" "||x===""))continue;const g=k=>String(c[t.kol.indexOf(k)]||"");R.push((t.slovo?g("SLOVO"):"")+(t.strane&&MK_DRZ[g("DRZ")]?mkStrIzT(g("DRZ"),g("CEO"),g("BAR")):t.kol.includes("CEO")?g("CEO").replace(/^RS/,""):(t.kol.includes("6")?g("6")+g("4"):g("5")+g("4"))))}
      const br=t.ponovi>1?R.filter((x,i)=>i%t.ponovi===0):R,nova=mkRedovi(t,br),isto=JSON.stringify(nova)===JSON.stringify(rows)&&list===t.list;
      out.push('<li>'+esc(f.name)+': '+(isto?'<b style="color:#15803d">✓ program pravi istu tabelu</b> ('+mkBr(R.length)+' markica)':'<b style="color:#c8102e">razlika</b>'+(list!==t.list?' – list „'+esc(list)+'“, a program „'+esc(t.list)+'“':""))+'</li>')}
    $("#mkMatRez").innerHTML='<ul>'+out.join("")+'</ul>'}}

// POVRATAK U MARKICE: iz Markica otvorena druga kartica → gore „✕ Zatvori · nazad u Markice“;
// vraća na istu podkarticu (S.mkSeg) i isto mesto na strani (Vladimir 6.12.2026)
document.addEventListener("click",e=>{if(e.target.closest?.('[data-tab="markice"]'))S.mkSeg="meni"},true);
document.addEventListener("click",e=>{if(S.tab==="markice"&&e.target.closest?.("[data-tab]"))S.mkScroll=($("#main")||{}).scrollTop||window.scrollY},true);
const _mkNazadBar=nazadBar;
nazadBar=function(){_mkNazadBar();document.body.classList.toggle("gl-rl",S.tab==="markice"&&S.mkSeg==="radnilist"); /* 16.12.2026 Radni list: bez traka za pomeranje, okvir najširi */const b=$("#nazadBar");if(!b||S.tab==="markice")return;
  if(S.hist?.length&&S.hist[S.hist.length-1]==="markice"){const n=b.querySelector('[data-act="nazad"]');if(n){n.classList.add("mk-zatv");n.innerHTML="✕ Zatvori<small> · nazad u Markice</small>"}}};
const _mkRender=renderMarkice;
renderMarkice=async function(){const y=S.mkScroll;S.mkScroll=0;await _mkRender();if(y)setTimeout(()=>window.scrollTo(0,y),0)};

// radni okvir ide od vrha do fusnote (donje trake sa karticama), sa malim razmakom
function mkVisina(){const w=document.querySelector(".mk-wrap");if(!w)return;const n=document.querySelector("nav.tabs"),r=n&&n.getBoundingClientRect(),dno=r&&r.top>innerHeight/2?r.top:innerHeight;
  // Vladimir 7.12.2026: kad je sadržaj veći od prozora – traka za pomeranje UNUTAR programa (okvir ostaje do donje trake)
  let hh=Math.max(300,dno-w.getBoundingClientRect().top-16);w.style.height=hh+"px";w.style.minHeight="";
  const M=$("#main"),vise=Math.max(document.documentElement.scrollHeight-innerHeight,M?M.scrollHeight-M.clientHeight:0);if(vise>0)w.style.height=Math.max(300,hh-vise-2)+"px"}
addEventListener("resize",()=>{if(S.tab==="markice")mkVisina()});

// ---------- SELEKCIJSKE MARKICE: parametri u Radnom fajlu (9.12.2026) ----------
function mkSelHtml(t){const e=esc,P=S.mkSel&&S.mkSel.tip===t.id?S.mkSel:(S.mkSel={tip:t.id,tekst:"",od:"",do:"",naz:""});const ok=t.sel.samoSlova,fa=t.sel.farma;
  if(t.sel.tri){const p1=P.tekst2!=null?P.tekst2:(t.sel.pred1||"");return '<div class="sec mk-sel"><h3>Parametri – '+e(t.naziv)+'</h3>'
   +'<p class="note" style="margin:0 0 8px">Markica ima tri reda: <b>1. red</b> tekst do '+t.sel.tri+' znakova, <b>2. red</b> tekst do '+t.sel.max+' znakova, <b>3. red</b> broj od 4 cifre. <b>1. red upišite samo ako treba</b> – ako ostane prazan, to mesto na markici je prazno. Kraći tekst se stavlja na sredinu.'+(t.goreDole?' Na kalupu 3 para: gore ženske, dole muške, isti broj.':'')+'</p>'
   +'<div class="mk-self"><label class="f">1. red (ako treba) – do '+t.sel.tri+' znakova<input id="mkSelT2" maxlength="'+t.sel.tri+'" value="'+e(p1)+'" style="text-transform:uppercase;font-family:Consolas,monospace;font-size:1.1rem" placeholder="npr. FARMA"></label>'
   +'<label class="f">2. red – do '+t.sel.max+' znakova<input id="mkSelT" maxlength="'+t.sel.max+'" value="'+e(P.tekst)+'" style="text-transform:uppercase;font-family:Consolas,monospace;font-size:1.1rem" placeholder="npr. MOKRIN"></label>'
   +'<label class="f">3. red – broj od<input id="mkSelOd" inputmode="numeric" maxlength="4" value="'+e(P.od)+'" placeholder="0001"></label><label class="f">do<input id="mkSelDo" inputmode="numeric" maxlength="4" value="'+e(P.do)+'" placeholder="0100"></label>'
   +'<label class="f">Na kalupu<div class="mk-t" style="padding:6px 8px">'+t.po+' markica u redu'+(t.ponovi?' ('+(t.po/t.ponovi)+' para)':'')+' · '+(t.po*t.kol.length)+' kolona</div></label>'
   +'<label class="f">Naziv fajla<input id="mkSelNaz" value="'+e(P.naz)+'" placeholder="'+e(t.fajl.replace(/[.]xls$/,""))+'"></label></div>'
   +'<div id="mkSelPrev"></div><button class="btn pri" id="mkSelNapravi" style="margin-top:8px">Napravi tabelu za laser</button>'
   +'<p class="note" style="margin:6px 0 0">Excel 97-2003, list STAMPA, kolone '+mkKolSve(t)+' – ide u Pripremljene fajlove.</p></div>'}
  return '<div class="sec mk-sel"><h3>Parametri – '+e(t.naziv)+'</h3>'
   +'<p class="note" style="margin:0 0 8px">Markica ima dva reda: <b>gore</b> '+(ok?'jedno ili dva slova':'tekst do 10 znakova (reč, slova i brojevi…)')+', <b>dole</b> broj '+(t.sel.cif?'do '+t.sel.cif+' cifara (broj cifara kako upišete, najmanje 4: 1 → 0001, 000001 → 000001)':'od 4 cifre')+'.'+(t.sel.centar?' Kraći tekst se stavlja na sredinu, a slova ostaju iste širine kao kada ima svih 10 znakova.':'')+'</p>'
   +'<div class="mk-self"><label class="f">Gornji red – '+(ok?'1 ili 2 slova':'do 10 znakova')+'<input id="mkSelT" maxlength="'+t.sel.max+'" value="'+e(P.tekst)+'" style="text-transform:uppercase;font-family:Consolas,monospace;font-size:1.1rem" placeholder="'+(ok?'npr. AB':'npr. FARMA ili AB 12')+'"></label>'
   +'<label class="f">Donji red – od broja<input id="mkSelOd" inputmode="numeric" maxlength="'+(t.sel.cif||4)+'" value="'+e(P.od)+'" placeholder="0001"></label><label class="f">do broja<input id="mkSelDo" inputmode="numeric" maxlength="'+(t.sel.cif||4)+'" value="'+e(P.do)+'" placeholder="0100"></label>'
   +(t.poFiks?'<label class="f">Na kalupu<div class="mk-t" style="padding:6px 8px">'+t.po+' markica u redu'+(t.ponovi?' ('+(t.po/t.ponovi)+' para – gore ženske, dole muške, isti broj)':'')+' · '+(t.po*t.kol.length)+' kolona</div></label>':'<label class="f">Markica u jednom redu tabele<select id="mkSelPo">'+[1,2,3,4,5,6,8,9,10].map(n=>'<option'+(n===t.po?' selected':'')+'>'+n+'</option>').join("")+'</select></label>')
   +'<label class="f">Naziv fajla<input id="mkSelNaz" value="'+e(P.naz)+'" placeholder="'+e(t.fajl.replace(/\.xls$/,""))+'"></label></div>'
   +'<div id="mkSelPrev"></div><button class="btn pri" id="mkSelNapravi" style="margin-top:8px">Napravi tabelu za laser</button>'
   +'<p class="note" style="margin:6px 0 0">Tabela se pravi u obliku kao i do sada (Excel 97-2003, list STAMPA, kolone '+mkKolSve(t)+') i ide u Pripremljene fajlove.</p></div>'}
function mkSelCitaj(t){const T=String($("#mkSelT")?.value||"").toUpperCase(),od=String($("#mkSelOd")?.value||"").trim(),dd=String($("#mkSelDo")?.value||"").trim();const T2=String($("#mkSelT2")?.value||"").toUpperCase();S.mkSel={tip:t.id,tekst:T,tekst2:T2,od,do:dd,naz:String($("#mkSelNaz")?.value||"").trim()};
  const G=[];const tx=t.sel.centar?T:T.trim();if(/[|¦]/.test(T+T2))G.push("Znak | ne može u tekst.");if(!tx.trim())G.push(t.sel.tri?"Upišite 2. red.":"Upišite gornji red.");else if(tx.length>t.sel.max)G.push((t.sel.tri?"2. red":"Gornji red")+" ima najviše "+t.sel.max+" znakova.");else if(t.sel.samoSlova&&!/^[A-ZČĆŽŠĐ]{1,2}$/.test(tx))G.push("Gornji red na okruglim markicama: jedno ili dva slova (bez brojeva i razmaka).");
  const mc=t.sel.cif||4,nc=Math.max(4,od.length,dd.length),rx=new RegExp("^[0-9]{1,"+mc+"}$");if(!rx.test(od)||!rx.test(dd))G.push("Upišite brojeve od i do (do "+mc+" cifara).");else if(+dd<+od)G.push("Broj „do“ mora biti veći ili jednak broju „od“.");else if(+dd-+od+1>10000)G.push("Najviše 10.000 markica u jednom fajlu.");
  if(t.sel.tri&&T2.length>t.sel.tri)G.push("1. red ima najviše "+t.sel.tri+" znakova.");const sx=t.sel.tri?T2.trim()+"¦"+tx.trim():tx;
  const L=G.length?[]:Array.from({length:+dd-+od+1},(_,i)=>sx+"|"+String(+od+i).padStart(nc,"0"));return{G,L,tx,T2}}
function mkSelPrikaz(t){const r=mkSelCitaj(t),el=$("#mkSelPrev");if(!el)return r;if(r.G.length){el.innerHTML='<div class="mk-msg" style="color:#c8102e">'+r.G.map(esc).join("<br>")+'</div>';return r}
  const pr=[r.L[0],r.L[1],r.L[r.L.length-1]].filter((x,i,a)=>x&&a.indexOf(x)===i);const g=(t.sel.tri?mkSelCentar(r.T2.trim(),t.sel.tri)+"~":"")+(t.sel.centar?mkSelCentar(t.sel.tri?r.tx.trim():r.tx,t.sel.max):r.tx);
  el.innerHTML='<div class="mk-selp"><b>'+mkBr(r.L.length)+' brojeva'+(t.ponovi?' · '+mkBr(r.L.length*t.ponovi)+' markica':'')+'</b> · '+esc(r.L[0].split("|")[1])+' – '+esc(r.L[r.L.length-1].split("|")[1])+'<div class="mk-selm">'+pr.map((x,i)=>'<span class="'+(t.sel.samoSlova?'okr':'')+'"><i>'+esc(g).replace(/ /g,"&nbsp;").replace("~","<br>")+'</i><i>'+esc(x.split("|")[1])+'</i></span>'+(i===pr.length-2&&r.L.length>pr.length?'<em>…</em>':'')).join('')+'</div></div>';return r}
function mkSelVeze(t){["mkSelT","mkSelT2","mkSelOd","mkSelDo","mkSelNaz"].forEach(id=>{const i=$("#"+id);if(i)i.oninput=()=>mkSelPrikaz(t)});
  const po=$("#mkSelPo");if(po)po.onchange=()=>{try{const o=JSON.parse(localStorage.getItem("mkSelPo")||"{}");o[t.id]=+po.value;localStorage.setItem("mkSelPo",JSON.stringify(o))}catch(e){}};
  mkSelPrikaz(t);
  $("#mkSelNapravi").onclick=async()=>{const r=mkSelPrikaz(t);if(r.G.length){toast(r.G[0]);return}
    if(!confirm(t.naziv+(t.sel.tri?"\n1. red: "+(r.T2.trim()?"„"+r.T2.trim()+"“":"PRAZNO")+"\n2. red: „":"\nGornji red: „")+r.tx+"“\nBrojevi: "+r.L[0].split("|")[1]+" – "+r.L[r.L.length-1].split("|")[1]+" ("+r.L.length+" markica)\n\nNapraviti tabelu za laser?"))return;
    const b=$("#mkSelNapravi");b.disabled=true;b.textContent="Pravim…";
    try{await mkKreiraj(t,r.L,{naz:S.mkSel.naz||t.fajl,izvor:"parametri: "+(t.sel.tri&&r.T2.trim()?r.T2.trim()+" / ":"")+r.tx.trim()+" "+r.L[0].split("|")[1]+"–"+r.L[r.L.length-1].split("|")[1]})}catch(e){toast("Nije sačuvano: "+(e.message||e));b.disabled=false;b.textContent="Napravi tabelu za laser";return}
    toast("✓ Napravljena tabela · "+mkBr(r.L.length)+" markica");S.mkSel=null;S.mkUVr="";S.mkUTip="";S.mkSpTip=t.id;S.mkSeg="spremno";await mkUcitaj(true);renderMarkice()}}
(function(){const st=document.createElement("style");st.textContent='.mk-self{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.mk-self .f{margin:0}.mk-selp{margin-top:8px;padding:8px 10px;border:1.5px solid #16a34a;border-radius:10px;background:#f0fdf4}.mk-selm{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:6px}.mk-selm span{display:flex;flex-direction:column;align-items:center;border:2px solid #f59e0b;background:#fde047;border-radius:6px;padding:4px 8px;font-family:Consolas,monospace;font-weight:700;font-size:1rem;line-height:1.25}.mk-selm span.okr{border-radius:50%;width:64px;height:64px;justify-content:center;padding:0}.mk-selm em{font-style:normal;color:#666}';document.head.appendChild(st)})();

/* 9.12.2026: veće veličine fajla u izborima (Reformatiraj i 3. Veličina fajla) */
function mkVelike(O){[5000,10000,20000,25000,30000].forEach(x=>{if(!O.includes(x))O.push(x)});O.sort((a,b)=>a-b);return O}

/* 9.12.2026: SVINJE – raspodela neraspoređenih brojeva na ŽUTE (privatna gazdinstva) i BELE (farme).
   Uzima sledećih N brojeva po redu iz neraspoređenih (Svinje – Uprava), pravi fajl Svinje_stampa_ZUTE / _BELE (Excel 97-2003),
   a ostatak neraspoređenih vraća na početno stanje (po 2.000 u fajlu). */
function mkRaspHtml(L){const uk=L.reduce((a,f)=>a+(f.brojevi||[]).length,0);if(!uk)return"";
  return '<div class="mk-rasp"><b>🐖 Raspodela svinja</b> <small>neraspoređeno: '+mkBr(uk)+' brojeva</small><div class="mk-red" style="margin:6px 0 0;align-items:center;gap:8px;flex-wrap:wrap">Uzmi sledećih <select id="mkRaspN">'+[1000,2000,5000,10000,20000,25000,30000].filter(x=>x<=uk).concat(uk>30000||![1000,2000,5000,10000,20000,25000,30000].includes(uk)?[uk]:[]).map(x=>'<option value="'+x+'"'+(x===Math.min(10000,uk)?' selected':'')+'>'+mkBr(x)+(x===uk?' (sve)':'')+'</option>').join("")+'</select> brojeva → '
   +'<select id="mkRaspB"><option value="" selected>– izaberite boju –</option><option value="svinje_zute">🟡 ŽUTE – privatna gazdinstva</option><option value="svinje_bele">⚪ BELE – farme</option></select> <button class="btn sitno pri" id="mkRaspOk">Napravi fajl</button></div>'
   +'<p class="note" style="margin:4px 0 0">Ostatak neraspoređenih se vraća na početno stanje – po 2.000 brojeva u fajlu.</p></div>'}
async function mkRaspodeli(){if(!mkSmePraviti())return;const t0=mkT("svinje_stampa"),tid=$("#mkRaspB")?.value,tc=mkT(tid),N=+($("#mkRaspN")?.value||0);if(!tid){alert("Izaberite boju: ŽUTE ili BELE.");return}if(!tc||!N)return;
  const X=(S.mk.fajlovi||[]).filter(f=>f.tip==="svinje_stampa"&&f.status==="pripremljen").sort((a,b)=>mkBRiz(a)-mkBRiz(b)||String(a.prvi||"").localeCompare(String(b.prvi||""))),B=[].concat(...X.map(f=>f.brojevi||[]));
  if(!B.length){toast("Nema neraspoređenih brojeva");return}const d=B.slice(0,N),ost=B.slice(N),br=mkSledBR(tc),PO=2000;
  if(!confirm(tc.naziv+"\n"+mkBr(d.length)+" brojeva: "+d[0]+" – "+d[d.length-1]+"\nFajl: "+mkImeKont(tc,d,br)+"\n(za štampu: "+tc.fajl+")\n\nOstatak neraspoređenih: "+mkBr(ost.length)+" brojeva → "+Math.ceil(ost.length/PO)+" fajlova po "+mkBr(PO)+".\nStari neraspoređeni fajlovi ("+X.length+") se brišu.\n\nNastaviti?"))return;
  const v=new Date().toISOString(),nova=[],nid=()=>"m"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);S.mkRadi="Raspoređujem…";
  try{let id=nid();await db.doc("markiceFajlovi/"+id).set({tip:tc.id,ime:mkImeKont(tc,d,br),brojevi:d,n:new Set(d).size,markica:d.length,prvi:d[0],poslednji:d[d.length-1],status:"pripremljen",izvor:"raspodela svinja",napravio:S.me||"",vreme:v,...mkLasP()});nova.push(id);
    const br0=Math.min(...X.map(mkBRiz).filter(x=>x>0))||1;for(let i=0,b=br0;i<ost.length;i+=PO,b++){const q=ost.slice(i,i+PO);id=nid();await db.doc("markiceFajlovi/"+id).set({tip:t0.id,ime:mkImeKont(t0,q,b),brojevi:q,n:new Set(q).size,markica:q.length,prvi:q[0],poslednji:q[q.length-1],status:"pripremljen",izvor:"raspodela svinja – ostatak",napravio:S.me||"",vreme:v,...mkLasP()});nova.push(id)}}
  catch(e){for(const id of nova){try{await db.doc("markiceFajlovi/"+id).delete()}catch(_){}}S.mkRadi="";toast("Nije urađeno (ništa nije promenjeno): "+(e.message||e));await mkUcitaj(true);renderMarkice();return}
  let ob=0;for(const f of X){try{await db.doc("markiceFajlovi/"+f.id).delete();ob++}catch(e){}}
  S.mkRadi="";toast(ob===X.length?"✓ "+tc.naziv+": "+mkBr(d.length)+" brojeva · ostatak vraćen na po 2.000":"⚠ Fajlovi su napravljeni, ali "+(X.length-ob)+" starih nije obrisano – obrišite ih ručno");S.mkSpTip=tc.id;await mkUcitaj(true);renderMarkice()}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#mkRaspOk");if(!b)return;e.preventDefault();e.stopPropagation();b.disabled=true;b.textContent="Radim…";mkRaspodeli().finally(()=>{b.disabled=false;b.textContent="Napravi fajl"})},true);
(function(){const st=document.createElement("style");st.textContent='.mk-rasp{margin:0 0 10px;padding:8px 10px;border:2px solid #ca8a04;border-radius:10px;background:#fefce8}';document.head.appendChild(st)})();

/* 9.12.2026 (Vladimir): sve svinjske markice odštampane do sada bile su BELE → odštampani fajlovi „Svinje“ prelaze u „Svinje bele“. Jednom, automatski (admin). */
(function(){const u0=mkUcitaj;mkUcitaj=async function(){const r=await u0.apply(this,arguments);try{if(S.admin&&!S._mkSvB){const L=(S.mk?.fajlovi||[]).filter(f=>f.tip==="svinje_stampa"&&f.status==="odstampan"&&f.id);if(L.length){S._mkSvB=true;let n=0;for(const f of L){try{await db.doc("markiceFajlovi/"+f.id).update({tip:"svinje_bele",tipRanije:"svinje_stampa"});f.tip="svinje_bele";n++}catch(e){}}if(n)toast("Odštampane svinjske markice ("+n+" fajl.) prebačene u „Svinje bele“");S._mkSvB=false}}}catch(e){}return r}})();

/* 10.12.2026 (Vladimir): 📧 Mejl – čekirani fajl(ovi) na wwsires.serbia@gmail.com.
   Pregledač ne može sam da pošalje mejl sa prilogom (nema servera): na tabletu/telefonu otvara deljenje (Gmail sa prilogom),
   na računaru preuzima fajl i otvara Gmail sa upisanom adresom i naslovom – fajl se samo prevuče u mejl. Adresa se kopira u clipboard. */
const MK_NL=String.fromCharCode(10);const MK_MEJL="wwsires.serbia@gmail.com";
async function mkMejl(t,sel){if(!sel.length){toast("Čekirajte fajl");return}
  const X=await mkXlsx(),F=sel.map(f=>{const ws=X.utils.aoa_to_sheet(mkRedovi(t,f.brojevi||[]));Object.keys(ws).forEach(k=>{if(k[0]!=="!"){ws[k].t="s";ws[k].v=String(ws[k].v);ws[k].z="@"}});
    const wb=X.utils.book_new();X.utils.book_append_sheet(wb,ws,t.list);const ime=String(f.ime||t.fajl).replace(/[.]xlsx?$/i,"")+".xls";
    return new File([X.write(wb,{bookType:"biff8",type:"array"})],ime,{type:"application/vnd.ms-excel"})});
  const nasl="Markice – "+(F.length===1?F[0].name:F.length+" fajla"),tekst="U prilogu: "+F.map(x=>x.name).join(", ")+MK_NL+MK_NL+"Greenlab";
  {const g=await glPokusajGmail(MK_MEJL,nasl,tekst,F);if(g===true||g==="odustao")return}
  try{await navigator.clipboard.writeText(MK_MEJL)}catch(e){}
  const dodir=matchMedia("(pointer:coarse)").matches;
  if(dodir&&navigator.canShare&&navigator.canShare({files:F})){try{await navigator.share({files:F,title:nasl,text:tekst});toast("Adresa "+MK_MEJL+" je kopirana – nalepite je u polje Za");return}catch(e){if(e&&e.name==="AbortError")return}}
  F.forEach(x=>{const a=document.createElement("a");a.href=URL.createObjectURL(x);a.download=x.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)});
  window.open("https://mail.google.com/mail/?view=cm&fs=1&to="+encodeURIComponent(MK_MEJL)+"&su="+encodeURIComponent(nasl)+"&body="+encodeURIComponent(tekst),"_blank");
  alert("Fajl "+F.map(x=>x.name).join(", ")+" je preuzet (Preuzimanja)."+MK_NL+MK_NL+"Otvoren je Gmail sa adresom "+MK_MEJL+" i naslovom – prevucite fajl iz Preuzimanja u mejl (ili spajalica 📎) i pošaljite.")}

/* ===== 10.12.2026 (Vladimir): ZADUŽIVANJE BROJEVA – raspon brojeva markica se pridružuje klijentu kome je poslat.
   Čuva se u kartici klijenta: klijenti/{id}.markiceZad = [{id,tip,vrsta,od,do,n,datum,ko,mejl,poslato,fajlId,napomena}]
   Mejl za slanje brojeva: klijenti/{id}.mejlBrojevi (posebno polje radi sigurnosti), predlog iz kartice klijenta. */
const mkZK=()=>(S.klijentiSvi&&S.klijentiSvi.length?S.klijentiSvi:S.klijenti)||[];
function mkZSvi(){const R=[];mkZK().forEach(k=>(k.markiceZad||[]).forEach(z=>R.push({...z,k})));return R.sort((a,b)=>String(b.vreme||b.datum||"").localeCompare(String(a.vreme||a.datum||"")))}
function mkZMejlOd(k){if(!k)return"";if((k.mejlBrojevi||"").trim())return k.mejlBrojevi.trim();if((k.mejl||"").trim())return k.mejl.trim();const c=(k.kontakti||[]).find(c=>(c.mejl1||"").trim()||(c.mejl2||"").trim());return c?((c.mejl1||"").trim()||(c.mejl2||"").trim()):""}
const mkZCif=x=>String(x||"").toUpperCase().replace(/^RS/,"").replace(/[^0-9]/g,"");
function mkZaduz(el){const e=esc,P=S.mkZ=S.mkZ||{kl:"",mejl:"",tip:"",fajl:"",od:"",do:"",dat:danas(),nap:""};
  const K=mkZK().slice().sort((a,b)=>String(a.naziv).localeCompare(String(b.naziv),"sr"));
  const F=(S.mk.fajlovi||[]).filter(f=>P.tip&&f.tip===P.tip&&(f.brojevi||[]).length).sort((a,b)=>String(b.vreme||"").localeCompare(String(a.vreme||"")));
  const Z=mkZSvi(),n=P.fajl?((F.find(f=>f.id===P.fajl)||{}).brojevi||[]).length:mkZBroj(P.od,P.do,P.tip);
  let h='<div class="sec mkz-f"><h3>📤 Zaduživanje brojeva <small>raspon markica pridružen klijentu kome je poslat</small></h3><div class="mkz-g">'
   +'<label class="f mkz-kl">Klijent<input id="mkzKl" list="mkzKlL" value="'+e(P.kl)+'" placeholder="počnite da kucate naziv" autocomplete="off"><datalist id="mkzKlL">'+K.map(k=>'<option value="'+e(k.naziv)+'">').join("")+'</datalist></label>'
   +'<label class="f">Mejl za slanje brojeva<input id="mkzMe" type="email" value="'+e(P.mejl)+'" placeholder="iz kartice klijenta"></label>'
   +'<label class="f">Vrsta markica<select id="mkzTip"><option value="">— izaberite —</option>'+MK_TIPOVI.filter(t=>t.id!=="svinje_stampa").map(t=>'<option value="'+e(t.id)+'"'+(t.id===P.tip?" selected":"")+'>'+e(MK_KRATKO[t.id]||t.naziv)+'</option>').join("")+'</select></label>'
   +'<label class="f">Iz fajla (nije obavezno)<select id="mkzFa"><option value="">— ručno od–do —</option>'+F.slice(0,200).map(f=>'<option value="'+e(f.id)+'"'+(f.id===P.fajl?" selected":"")+'>'+e(f.ime+" · "+f.brojevi[0]+" – "+f.brojevi[f.brojevi.length-1]+" · "+mkBr(f.brojevi.length))+'</option>').join("")+'</select></label>'
   +'<label class="f">Od broja<input id="mkzOd" value="'+e(P.od)+'" placeholder="npr. RS7179651000" style="font-family:Consolas,monospace"></label>'
   +'<label class="f">Do broja<input id="mkzDo" value="'+e(P.do)+'" placeholder="npr. RS7179651099" style="font-family:Consolas,monospace"></label>'
   +'<label class="f">Datum<input id="mkzDt" type="date" value="'+e(P.dat)+'"></label>'
   +'<label class="f">Napomena<input id="mkzNp" value="'+e(P.nap)+'" placeholder="npr. porudžbina, kurir…"></label>'
   +'</div><div class="mkz-a"><b id="mkzN">'+(n?mkBr(n)+' brojeva':'')+'</b><button class="btn" data-mkz="zad">✓ Zaduži</button><button class="btn pri" data-mkz="zadm">✓ Zaduži i pošalji mejlom</button>'
   +'<span style="margin-left:auto;display:flex;gap:6px"><button class="btn sitno" data-mkz="god">📊 Pregled po mesecima</button></span></div></div>';
  h+='<div class="sec"><h3>Poslato klijentima <small>'+Z.length+' · poslednje prvo · klik na klijenta = sve za tog klijenta</small></h3>'
   +(Z.length?'<div class="gpv-skr mkz-skr"><table class="gt-t gpv-t1"><thead><tr><th>Datum</th><th>Klijent</th><th>Vrsta</th><th>Od – do</th><th class="n">Kom</th><th>Mejl</th><th></th></tr></thead><tbody>'
    +Z.map(z=>'<tr><td>'+e(datC(z.datum))+'</td><td><span class="kes-lnk" data-mkzkl="'+e(z.k.id)+'" role="button" tabindex="0">'+e(z.k.naziv)+'</span></td><td>'+e(z.vrsta||"")+'</td><td class="mk-mono">'+e(z.od)+' – '+e(z.do)+'</td><td class="n">'+mkBr(z.n||0)+'</td><td>'+(z.poslato?'<span class="gt-ok" title="'+e(z.mejl||"")+'">✓ '+e(datC(String(z.poslato).slice(0,10)))+'</span>':'<small class="note">nije</small>')+'</td><td style="white-space:nowrap;text-align:right"><button class="btn sitno" data-mkzm="'+e(z.k.id)+'|'+e(z.id)+'" title="Pošalji fajl sa brojevima mejlom">📧</button>'+(S.admin?' <button class="btn sitno" data-mkzx="'+e(z.k.id)+'|'+e(z.id)+'" title="Obriši zaduženje">×</button>':'')+'</td></tr>').join("")
    +'</tbody></table></div>':'<p class="note" style="margin:0">Još nema zaduženja.</p>')+'</div>';
  el.innerHTML=h;
  const cit=()=>{P.kl=$("#mkzKl").value;P.mejl=$("#mkzMe").value.trim();P.tip=$("#mkzTip").value;P.fajl=$("#mkzFa").value;P.od=$("#mkzOd").value.trim().toUpperCase();P.do=$("#mkzDo").value.trim().toUpperCase();P.dat=$("#mkzDt").value||danas();P.nap=$("#mkzNp").value.trim()};
  const kl=()=>mkZK().find(k=>String(k.naziv).trim().toLowerCase()===String(P.kl).trim().toLowerCase());
  $("#mkzKl").onchange=()=>{cit();const k=kl();if(k){P.mejl=mkZMejlOd(k);$("#mkzMe").value=P.mejl}};
  $("#mkzTip").onchange=()=>{cit();P.fajl="";mkZaduz(el)};
  $("#mkzFa").onchange=()=>{cit();const f=F.find(x=>x.id===P.fajl);if(f){P.od=f.brojevi[0];P.do=f.brojevi[f.brojevi.length-1]}mkZaduz(el)};
  ["mkzOd","mkzDo"].forEach(id=>$("#"+id).oninput=()=>{cit();const m=mkZBroj(P.od,P.do,P.tip);$("#mkzN").textContent=P.fajl?"":(m?mkBr(m)+" brojeva":"")});
  el.querySelectorAll("[data-mkz]").forEach(b=>b.onclick=async()=>{cit();const a=b.dataset.mkz;
    if(a==="god")return mkZGod();
    const k=kl();if(!k){toast("Izaberite klijenta sa spiska");$("#mkzKl").focus();return}
    if(!P.tip){toast("Izaberite vrstu markica");return}
    const f=P.fajl?F.find(x=>x.id===P.fajl):null,cnt=f?f.brojevi.length:mkZBroj(P.od,P.do,P.tip);
    if(!P.od||!P.do||!cnt){toast("Raspon od – do nije ispravan: isti oblik broja, „do“ veće od „od“ (kod ovaca prva cifra je kontrolna)");$("#mkzOd").focus();return}
    if(a==="zadm"&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(P.mejl)){toast("Upišite mejl za slanje brojeva");$("#mkzMe").focus();return}
    const t=mkT(P.tip),z={id:"z"+Date.now().toString(36),tip:P.tip,vrsta:MK_KRATKO[P.tip]||t.naziv,od:P.od,do:P.do,n:cnt,datum:P.dat,vreme:new Date().toISOString(),ko:S.me||"",mejl:P.mejl||"",fajlId:P.fajl||"",napomena:P.nap||""};
    const pr=mkZSvi().filter(x=>x.tip===z.tip&&mkZPreklop(x,z));if(pr.length&&!confirm("Ovi brojevi su već (delom) zaduženi:"+MK_NL+pr.slice(0,5).map(x=>x.k.naziv+" · "+x.od+" – "+x.do).join(MK_NL)+MK_NL+MK_NL+"Ipak zadužiti?"))return;
    if(!confirm("Zadužiti "+k.naziv+MK_NL+z.vrsta+": "+z.od+" – "+z.do+" ("+mkBr(cnt)+" kom)?"))return;
    const upd={markiceZad:firebase.firestore.FieldValue.arrayUnion(z)};if(P.mejl&&P.mejl!==(k.mejlBrojevi||""))upd.mejlBrojevi=P.mejl;
    try{await db.doc("klijenti/"+k.id).set(upd,{merge:true})}catch(x){toast("Nije sačuvano: "+(x.message||x));return}
    k.markiceZad=[...(k.markiceZad||[]),z];if(upd.mejlBrojevi)k.mejlBrojevi=P.mejl;toast("✓ Zaduženo: "+k.naziv);
    if(a==="zadm")await mkZMejl(k,z);
    S.mkZ={kl:"",mejl:"",tip:P.tip,fajl:"",od:"",do:"",dat:danas(),nap:""};mkZaduz(el)});
  el.querySelectorAll("[data-mkzkl]").forEach(b=>b.onclick=()=>mkZKlijent(b.dataset.mkzkl));
  el.querySelectorAll("[data-mkzm]").forEach(b=>b.onclick=async()=>{const[ki,zi]=b.dataset.mkzm.split("|"),k=mkZK().find(x=>x.id===ki),z=(k?.markiceZad||[]).find(x=>x.id===zi);if(!k||!z)return;
    let m=mkZMejlOd(k);m=prompt("Mejl za slanje brojeva – "+k.naziv,m||"");if(m==null)return;m=m.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)){toast("Neispravan mejl");return}
    if(m!==(k.mejlBrojevi||"")){try{await db.doc("klijenti/"+k.id).set({mejlBrojevi:m},{merge:true});k.mejlBrojevi=m}catch(x){}}
    await mkZMejl(k,{...z,mejl:m});mkZaduz(el)});
  el.querySelectorAll("[data-mkzx]").forEach(b=>b.onclick=async()=>{const[ki,zi]=b.dataset.mkzx.split("|"),k=mkZK().find(x=>x.id===ki),z=(k?.markiceZad||[]).find(x=>x.id===zi);if(!k||!z)return;
    if(!confirm("Obrisati zaduženje?"+MK_NL+k.naziv+" · "+z.od+" – "+z.do))return;
    try{await db.doc("klijenti/"+k.id).update({markiceZad:firebase.firestore.FieldValue.arrayRemove(z)})}catch(x){toast("Nije obrisano: "+(x.message||x));return}
    k.markiceZad=(k.markiceZad||[]).filter(x=>x.id!==z.id);toast("Obrisano");mkZaduz(el)})}
/* fajl sa brojevima za klijenta (Excel 97-2003: Rb, Broj markice) → Gmail/deljenje kao kod dugmeta 📧 Mejl */
async function mkZMejl(k,z){const f=z.fajlId?(S.mk.fajlovi||[]).find(x=>x.id===z.fajlId):null,L=f?(f.brojevi||[]):mkZIzFajlova(z);
  if(!L.length){toast("Raspon je prevelik ili neispravan za fajl");return}
  const X=await mkXlsx(),ws=X.utils.aoa_to_sheet([["Rb","Broj markice"],...L.map((b,i)=>[String(i+1),String(b)])]);Object.keys(ws).forEach(c=>{if(c[0]!=="!"){ws[c].t="s";ws[c].v=String(ws[c].v);ws[c].z="@"}});
  const wb=X.utils.book_new();X.utils.book_append_sheet(wb,ws,"BROJEVI");const ime=("Brojevi_"+String(k.naziv).replace(/[^A-Za-z0-9ČĆŽŠĐčćžšđ]+/g,"_")+"_"+(z.vrsta||"")+"_"+mkZCif(z.od)+"-"+mkZCif(z.do)).replace(/[^A-Za-z0-9ČĆŽŠĐčćžšđ_-]+/g,"_")+".xls";
  const fl=new File([X.write(wb,{bookType:"biff8",type:"array"})],ime,{type:"application/vnd.ms-excel"});
  const nasl="Brojevi markica – "+(z.vrsta||"")+" "+z.od+" – "+z.do,tekst="Poštovani,"+MK_NL+MK_NL+"u prilogu su brojevi markica: "+(z.vrsta||"")+", "+z.od+" – "+z.do+" ("+mkBr(L.length)+" kom)."+MK_NL+MK_NL+"Greenlab";
  const g=await glPokusajGmail(z.mejl||"",nasl,tekst,[fl]);if(g==="odustao")return;
  let ok=g===true;if(!ok)try{await navigator.clipboard.writeText(z.mejl||"")}catch(e){}
  if(!ok)if(matchMedia("(pointer:coarse)").matches&&navigator.canShare&&navigator.canShare({files:[fl]})){try{await navigator.share({files:[fl],title:nasl,text:tekst});ok=true}catch(e){if(e&&e.name==="AbortError")return}}
  if(!ok){const a=document.createElement("a");a.href=URL.createObjectURL(fl);a.download=ime;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);
    window.open("https://mail.google.com/mail/?view=cm&fs=1&to="+encodeURIComponent(z.mejl||"")+"&su="+encodeURIComponent(nasl)+"&body="+encodeURIComponent(tekst),"_blank");
    alert("Fajl "+ime+" je preuzet."+MK_NL+MK_NL+"Otvoren je Gmail za "+(z.mejl||"")+" – prevucite fajl u mejl i pošaljite.")}
  // upiši da je poslato
  try{const k2=mkZK().find(x=>x.id===k.id)||k,A=(k2.markiceZad||[]).map(x=>x.id===z.id?{...x,poslato:new Date().toISOString(),mejl:z.mejl||x.mejl}:x);await db.doc("klijenti/"+k.id).set({markiceZad:A},{merge:true});k2.markiceZad=A}catch(e){}}
/* iskačući prozori */
function mkZPop(nasl,html){let d=document.getElementById("mkzPop");if(d)d.remove();d=document.createElement("div");d.id="mkzPop";
  d.innerHTML='<div class="mkz-pb"><div class="mkz-ph"><b>'+nasl+'</b><button class="btn sitno" data-mkzz="1">✕ Zatvori</button></div><div class="mkz-pc">'+html+'</div></div>';
  d.onclick=e=>{if(e.target===d||e.target.closest("[data-mkzz]"))d.remove()};document.body.appendChild(d)}
function mkZKlijent(id){const k=mkZK().find(x=>x.id===id);if(!k)return;const Z=(k.markiceZad||[]).slice().sort((a,b)=>String(b.vreme||b.datum).localeCompare(String(a.vreme||a.datum)));const e=esc,T={};Z.forEach(z=>T[z.vrsta]=(T[z.vrsta]||0)+num(z.n));
  mkZPop("👤 "+e(k.naziv),'<p class="note" style="margin:0 0 6px">Mejl za slanje brojeva: <b>'+e(mkZMejlOd(k)||"—")+'</b> · ukupno '+mkBr(Z.reduce((a,z)=>a+num(z.n),0))+' kom · '+Object.entries(T).map(([v,n])=>e(v)+' '+mkBr(n)).join(" · ")+'</p>'
   +(Z.length?'<div class="gpv-skr"><table class="gt-t gpv-t1"><thead><tr><th>Datum</th><th>Vrsta</th><th>Od – do</th><th class="n">Kom</th><th>Mejl</th><th>Napomena</th></tr></thead><tbody>'+Z.map(z=>'<tr><td>'+e(datC(z.datum))+'</td><td>'+e(z.vrsta||"")+'</td><td class="mk-mono">'+e(z.od)+' – '+e(z.do)+'</td><td class="n">'+mkBr(z.n||0)+'</td><td>'+(z.poslato?'✓ '+e(datC(String(z.poslato).slice(0,10))):'—')+'</td><td><small>'+e(z.napomena||"")+'</small></td></tr>').join("")+'</tbody></table></div>':'<p class="note">Nema zaduženja.</p>'))}
function mkZGod(){const g=String(S.mkZGod||new Date().getFullYear()),Z=mkZSvi().filter(z=>String(z.datum||"").startsWith(g)),V=[...new Set(Z.map(z=>z.vrsta||""))].sort((x,y)=>x.localeCompare(y,"sr")),e=esc,T={};
  Z.forEach(z=>{const mm=+String(z.datum).slice(5,7);T[z.vrsta||""]=T[z.vrsta||""]||Array(13).fill(0);T[z.vrsta||""][mm]+=num(z.n)});
  const MS=["","jan","feb","mar","apr","maj","jun","jul","avg","sep","okt","nov","dec"],kol=m=>V.reduce((a,v)=>a+T[v][m],0),uk=v=>T[v].reduce((a,b)=>a+b,0),c=x=>x?mkBr(x):"";
  mkZPop("📊 Zaduženo brojeva – "+e(g)+'. <button class="btn sitno" onclick="S.mkZGod='+(+g-1)+';mkZGod()">‹ '+(+g-1)+'</button> <button class="btn sitno" onclick="S.mkZGod='+(+g+1)+';mkZGod()">'+(+g+1)+' ›</button>',
   Z.length?'<div class="gpv-skr"><table class="gt-t gpv-t1 mkz-god"><thead><tr><th>Artikal</th>'+MS.slice(1).map(x=>'<th class="n">'+x+'</th>').join("")+'<th class="n">Zbir</th></tr></thead><tbody>'
    +V.map(v=>'<tr><td>'+e(v)+'</td>'+MS.slice(1).map((x,i)=>'<td class="n">'+c(T[v][i+1])+'</td>').join("")+'<td class="n"><b>'+mkBr(uk(v))+'</b></td></tr>').join("")
    +'</tbody><tfoot><tr><td>Ukupno</td>'+MS.slice(1).map((x,i)=>'<td class="n">'+c(kol(i+1))+'</td>').join("")+'<td class="n">'+mkBr(Z.reduce((a,z)=>a+num(z.n),0))+'</td></tr></tfoot></table></div><p class="note" style="margin:6px 0 0">Klijenata: '+new Set(Z.map(z=>z.k.id)).size+' · zaduženja: '+Z.length+'</p>':'<p class="note">Za '+e(g)+'. nema zaduženja.</p>')}
(function(){const st=document.createElement("style");st.textContent=".mkz-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px}.mkz-g .f{margin:0}.mkz-kl{grid-column:span 2}.mkz-a{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px}.mkz-skr{max-height:max(240px,calc(100vh - 520px))}#mkzPop{position:fixed;inset:0;background:rgba(15,23,42,.35);z-index:60;display:flex;justify-content:flex-end}.mkz-pb{background:#fff;width:min(980px,98vw);height:100%;display:flex;flex-direction:column;box-shadow:-6px 0 24px rgba(0,0,0,.2)}.mkz-ph{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 14px;border-bottom:2px solid #111}.mkz-pc{padding:10px 14px;overflow:auto;flex:1}.mkz-pc .gpv-skr{max-height:none}";document.head.appendChild(st)})();
/* „Kome je otišao broj?“ nalazi i zaduženja (raspon od–do) */
addEventListener("load",()=>{const b0=window.brKome;if(typeof b0!=="function")return;window.brKome=async function(q){const H=await b0(q);try{mkZSvi().forEach(z=>{if(mkZSadrzi(z,q))H.push({klijent:z.k.naziv,izvor:"zaduživanje brojeva"+(z.poslato?" · poslato mejlom":""),artikal:z.vrsta||"",od:z.od,do:z.do,datum:z.datum||""})})}catch(e){}return H}});
/* 10.12.2026: brojevi sa kontrolnom cifrom (ovce RS+slovo+K+8 cifara, goveda RS71+K+8, ili samo K+8 cifara za ovce):
   redni broj = poslednjih 8 cifara, kontrolna cifra se ne broji i računa se za svaki broj (brKontrola). */
function mkZP(x,tip,obican){const s=(typeof brNorm==="function"?brNorm(x):String(x||"").toUpperCase().replace(/\s+/g,""));
  const r=!obican&&typeof brRS==="function"?brRS(s):null;if(r)return{pre:r.p,ser:BigInt(r.n),w:r.w,kon:1};
  if(!obican&&/^\d{9}$/.test(s)&&/ovce|svinje/.test(tip||""))return{pre:"",ser:BigInt(s.slice(1)),w:8,kon:1};
  const m=s.match(/^([A-Z]*)(\d+)$/);return m?{pre:m[1],ser:BigInt(m[2]),w:m[2].length,kon:0}:null}
const mkZIsti=(a,b)=>a&&b&&a.pre===b.pre&&a.w===b.w&&a.kon===b.kon;
function mkZPar(od,dd,tip){let a=mkZP(od,tip),b=mkZP(dd,tip);if(!mkZIsti(a,b)){a=mkZP(od,tip,1);b=mkZP(dd,tip,1)}return[a,b]}
function mkZBroj(od,dd,tip){const[a,b]=mkZPar(od,dd,tip);if(!mkZIsti(a,b))return 0;const n=b.ser-a.ser+1n;return n>0n&&n<1000000n?Number(n):0}
function mkZNiz(od,dd,tip){const a=mkZPar(od,dd,tip)[0],n=mkZBroj(od,dd,tip);if(!n||n>100000)return[];const L=[];
  for(let i=0;i<n;i++){const ser=String(a.ser+BigInt(i)).padStart(a.w,"0");L.push(a.kon?(/^RS[A-Z]$/.test(a.pre)?"RS "+a.pre.slice(2):a.pre)+brKontrola(ser)+ser:a.pre+ser)}return L}
function mkZPreklop(x,y){const[a1,a2]=mkZPar(x.od,x.do,x.tip),[b1,b2]=mkZPar(y.od,y.do,y.tip);if(!mkZIsti(a1,b1)||!a2||!b2)return false;return a1.ser<=b2.ser&&b1.ser<=a2.ser}
function mkZSadrzi(z,q){const[a,b]=mkZPar(z.od,z.do,z.tip),c=mkZP(q,z.tip,a&&!a.kon);if(!a||!b||!c||c.w!==a.w||c.kon!==a.kon||(c.pre&&a.pre&&c.pre!==a.pre))return false;return a.ser<=c.ser&&c.ser<=b.ser}

/* brojevi raspona iz postojećih fajlova iste vrste (goveda/ovce/svinje) – „brojevi se ne računaju, nego prenose“;
   ako ih nema dovoljno – računaju se (kontrolna cifra) */
function mkZIzFajlova(z){const fam=String(z.tip||"").split("_")[0],n=num(z.n)||mkZBroj(z.od,z.do,z.tip),S1=new Set(),L=[];
  ((S.mk&&S.mk.fajlovi)||[]).filter(f=>String(f.tip||"").split("_")[0]===fam).forEach(f=>(f.brojevi||[]).forEach(b=>{if(!S1.has(b)&&mkZSadrzi(z,b)){S1.add(b);L.push(b)}}));
  L.sort((a,b)=>{const x=mkZP(a,z.tip),y=mkZP(b,z.tip);return x&&y?(x.ser<y.ser?-1:x.ser>y.ser?1:0):0});
  return L.length>=n?L:mkZNiz(z.od,z.do,z.tip)} /* kontrolna cifra je ista za goveda, ovce i svinje (Luhn nad „71“+8 cifara – provereno na 50.000 brojeva svinja 10.12.2026) */

/* ===== 10.12.2026: direktno slanje mejla SA PRILOGOM preko Gmail-a (Gmail API, dozvola gmail.send).
   Prijava Google nalogom ide u posebnoj Firebase instanci („gmail“) – glavna prijava u aplikaciju se ne menja.
   Token važi ~1 sat (sessionStorage). Ako Google prijava ili Gmail API nisu uključeni u Firebase/Google Cloud – vraća false
   i program radi kao ranije (preuzme fajl i otvori Gmail). */
function glB64(u8){let s="";for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)}
const glB64t=t=>glB64(new TextEncoder().encode(t));
const GL_RADNI_MEJL="wwsires.serbia@gmail.com";
async function glGmailToken(nov){try{const o=JSON.parse(sessionStorage.getItem("glGm")||"null");if(!nov&&o&&o.t&&o.do>Date.now()+60000)return o.t}catch(e){}
  let a;try{a=firebase.app("gmail")}catch(e){a=firebase.initializeApp(firebase.app().options,"gmail")}
  const p=new firebase.auth.GoogleAuthProvider();p.addScope("https://www.googleapis.com/auth/gmail.send");p.setCustomParameters({prompt:nov?"consent":"select_account",login_hint:GL_RADNI_MEJL}); /* 10.12.2026 Vladimir: radni mejl = wwsires.serbia; greenlab.info.serbia samo za bazu */
  const r=await a.auth().signInWithPopup(p),t=r&&r.credential&&r.credential.accessToken;if(!t)throw new Error("Google nije dao dozvolu za slanje");
  const ko=String(r.user&&r.user.email||"").toLowerCase();if(ko&&ko!==GL_RADNI_MEJL&&!confirm("Mejl će otići sa adrese "+ko+", a radna adresa je "+GL_RADNI_MEJL+"."+MK_NL+MK_NL+"U redu = ipak pošalji sa "+ko+MK_NL+"Otkaži = ne šalji (pa izaberi "+GL_RADNI_MEJL+")")){try{await a.auth().signOut()}catch(e){}const er=new Error("izabran drugi nalog");er.code="auth/popup-closed-by-user";throw er}
  sessionStorage.setItem("glGm",JSON.stringify({t,do:Date.now()+50*60000,ko}));return t}
async function glGmailSalji(to,naslov,tekst,files){
  const NL2=String.fromCharCode(13,10),gr="glgr"+Date.now().toString(36);
  let raw="To: "+to+NL2+"Subject: =?UTF-8?B?"+glB64t(naslov)+"?="+NL2+"MIME-Version: 1.0"+NL2+"Content-Type: multipart/mixed; boundary=\""+gr+"\""+NL2+NL2
   +"--"+gr+NL2+"Content-Type: text/plain; charset=UTF-8"+NL2+"Content-Transfer-Encoding: base64"+NL2+NL2+glB64t(tekst)+NL2;
  for(const f of files){const b=glB64(new Uint8Array(await f.arrayBuffer())).replace(/.{76}/g,"$&"+NL2);
    raw+="--"+gr+NL2+"Content-Type: "+(f.type||"application/octet-stream")+"; name=\"=?UTF-8?B?"+glB64t(f.name)+"?=\""+NL2+"Content-Disposition: attachment; filename=\"=?UTF-8?B?"+glB64t(f.name)+"?=\""+NL2+"Content-Transfer-Encoding: base64"+NL2+NL2+b+NL2}
  raw+="--"+gr+"--";const enc=btoa(unescape(encodeURIComponent(raw))).replace(/[+]/g,"-").replace(/[/]/g,"_").replace(/=+$/,"");
  const posl=async t=>fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send",{method:"POST",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify({raw:enc})});
  let t=await glGmailToken(false),r=await posl(t);if(r.status===401){t=await glGmailToken(true);r=await posl(t)}
  if(!r.ok){let m="";try{m=(await r.json()).error.message}catch(e){}throw new Error("Gmail: "+r.status+" "+m)}return true}
/* pokušaj direktnog slanja; vraća true ako je poslato */
async function glPokusajGmail(to,naslov,tekst,files){if(!to)return false;if(localStorage.getItem("glGmIskljuceno")==="1")return false;
  try{toast("Šaljem mejl na "+to+"…");await glGmailSalji(to,naslov,tekst,files);toast("✓ Poslato na "+to+" (prilog: "+files.map(f=>f.name).join(", ")+")");return true}
  catch(e){const k=String(e&&(e.code||"")),m=String(e&&e.message||e);console.warn("gmail",e);
    if(/popup-closed|cancelled-popup/.test(k))return"odustao";
    if(/operation-not-allowed|unauthorized-domain|configuration-not-found/.test(k)||/has not been used|disabled|accessNotConfigured|403/.test(m)){
      alert("Direktno slanje sa prilogom još nije uključeno ("+(k||m).slice(0,120)+")."+MK_NL+MK_NL+"Sada će se fajl preuzeti i otvoriti Gmail – prevucite fajl u mejl."+MK_NL+"Za uključivanje: Podešavanje direktnog slanja – Claude zna korake.");return false}
    alert("Slanje nije uspelo: "+m.slice(0,200)+MK_NL+MK_NL+"Fajl će se preuzeti i otvoriće se Gmail.");return false}}
/* 10.12.2026: jasniji okviri polja za unos u Markicama (Vladimir: „da bude lako za unos“) */
(function(){const st=document.createElement("style");st.textContent=".mk-wrap input:not([type=checkbox]):not([type=radio]):not([type=file]),.mk-wrap select,.mk-wrap textarea{border:1.5px solid #64748b!important;background:#fff!important;border-radius:8px}.mk-wrap input:not([type=checkbox]):not([type=radio]):focus,.mk-wrap select:focus,.mk-wrap textarea:focus{border-color:#1d4ed8!important;box-shadow:0 0 0 3px rgba(37,99,235,.18)!important;outline:none}.mk-wrap input::placeholder{color:#94a3b8;opacity:1}";document.head.appendChild(st)})();

/* 23.12.2026 Vladimir: ispod crteža kalupa slika prozora EzCAD-a iz MOST-a (/slika), osvežava se na 2 s */
setInterval(()=>{const i=document.getElementById("mkEzSl");if(!i||i.dataset.uc==="1")return;i.dataset.uc="1";const p=document.getElementById("mkEzSlP"),im=new Image();im.crossOrigin="anonymous";im.onload=()=>{mkEzIseci(im,i);i.style.display="block";if(p)p.textContent="";window.__mkEzP=i;i.dataset.uc="0"};im.onerror=()=>{i.style.display="none";if(p)p.textContent="Slika EzCAD-a nije dostupna (EzCAD spušten ili zatvoren, ili stari MOST bez slike).";i.dataset.uc="0"};im.src=MK_MOST+"/slika?t="+Date.now()},2000);

/* ===== 24.12.2026 Vladimir: HID ŠTAMPA – padajući meni za izbor HID-a, brojač kese/kutije i labele =====
   HID nema raspon: uvek isti broj. 1 kalup = 12 markica = 6 muških + 6 ženskih = 6 kom (1 kom = 1 životinja = 1 par).
   Pakovanje: kesa 200 muških + kesa 200 ženskih (= 200 kom); 5 + 5 kesa = kutija 1000 kom. Labela kese 50×25 mm, labela kutije 60×40 mm.
   Evidencija je u Radnom listu (tip "svinje_hid", polja hid, farma) – ukupno po HID-u se računa iz svih zapisa. */
const MK_HID_KESA=200,MK_HID_KUTIJA=1000;
/* spisak HID kalupa sa LASER2 (sa-lasera2\kalupi, 24.12.2026); dopunjuje se sam iz Radnog lista i iz kalupa otvorenog u EzCAD-u */
const MK_HID_SPISAK=["AVLAVE_HID_721280002446","CARNEX BECEJ_HID_801003006112","CARNEX VRBAS 1_HID_804827003513","CARNEX VRBAS 2_HID_804819004081","DELTA HID_BANATSKO SELO_802123001322","DELTA HID_HALOVO_715921001684","DELTA HID_NUKLEUS_715921001684","DELTA HID_NUKLEUS_801798005832","DELTA HID_PETROVIC_804363004230","DELTA HID_VLADIMIROVAC_800082003818","DOKIVET HID1_804908001519","DOKIVET HID2_804908001501","IMT1_HID_800651000062","IMT2_HID_800635000329","KNEZAGRARVET_HID_801771005155","KRUSEVC VS_HID_721026000332","MOKRINVET_HID_802166008176","SOMBOR_HID_803901000569","UNIONVES MUSTAPIC_HID_722847002036","UNIONVES TRNOVCE_HID_709476000829","VOGANJ_HID_803502003095","VTULUS_HID_803707021470"];
const mkHidKljuc=h=>h.hid+"|"+h.farma;
function mkHidSvi(){const M={};MK_HID_SPISAK.map(mkHidIzImena).forEach(h=>M[mkHidKljuc(h)]=h);
  (S.rl||[]).filter(x=>x.tip==="svinje_hid"&&x.hid).forEach(x=>{const h={hid:x.hid,farma:x.farma||"?",kalup:x.fajl||""};if(!M[mkHidKljuc(h)])M[mkHidKljuc(h)]=h});
  const e=(S.mkMost||{}).ezcad||{};if(e.ok&&/HID/i.test(String(e.fajl||""))){const h=mkHidIzImena(e.fajl);if(h.hid&&!M[mkHidKljuc(h)])M[mkHidKljuc(h)]=h}
  return Object.values(M).sort((a,b)=>a.farma.localeCompare(b.farma,"sr"))}
const mkHidIzb=()=>{const k=S.mkHidIzb!==undefined?S.mkHidIzb:(S.mkHidIzb=localStorage.getItem("mkHidIzb")||"");return mkHidSvi().find(h=>mkHidKljuc(h)===k)||null};
/* ukupno, danas i poslednji datum štampe za jedan HID (svi laseri) */
function mkHidStanje(h){const dt=typeof danas==="function"?danas():new Date().toISOString().slice(0,10);let uk=0,dn=0,kal=0,zad="";
  (S.rl||[]).filter(x=>x.tip==="svinje_hid"&&x.hid===h.hid&&(x.farma||"?")===h.farma).forEach(x=>{const k=(x.stavke||[]).reduce((a,s)=>a+num(s.k),0);uk+=k;kal+=num(x.kalupa);if(x.datum===dt)dn+=k;if(String(x.vreme||"")>zad)zad=String(x.vreme||"")});
  const kesa=Math.floor(uk/MK_HID_KESA)+1,uKesi=uk%MK_HID_KESA,kutija=Math.floor(uk/MK_HID_KUTIJA)+1,kesaUKut=Math.floor((uk%MK_HID_KUTIJA)/MK_HID_KESA)+1;
  return{uk,dn,kal,zad,kesa,uKesi,kutija,kesaUKut}}
/* zajednički upis u Radni list (automatski iz EzCAD-a ili ručno) */
async function mkHidDodaj(h,k,dod){const v=new Date(),dat=typeof danas==="function"?danas():v.toISOString().slice(0,10),ko=mkRadnik()||S.me||mkLaser(),las=mkLaser();
  const kl=String(ko).toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g,"").slice(0,20)||"x",ref=db.doc("radnilist/h"+dat.replace(/-/g,"")+"_"+h.hid+"_"+h.farma.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,20)+"_"+las.replace(/[^A-Za-z0-9]/g,"")+"_"+kl),art="MARKICA SVINJE HID";
  const pre=mkHidStanje(h).uk;let uk=k;
  await db.runTransaction(async tx=>{const d=await tx.get(ref);
    if(d.exists){const x=d.data(),st=(x.stavke||[{a:art,k:0}]).slice();uk=num(st[0].k)+k;st[0]={a:st[0].a||art,k:uk};tx.update(ref,{stavke:st,vreme:v.toISOString(),kalupa:num(x.kalupa)+num(dod.kalupa),rucno:num(x.rucno)+num(dod.rucno)})}
    else tx.set(ref,{datum:dat,stavke:[{a:art,k}],ko,laser:las,tip:"svinje_hid",hid:h.hid,farma:h.farma,fajl:h.kalup||"",kalupa:num(dod.kalupa),rucno:num(dod.rucno),auto:!dod.rucno,napomena:"HID "+h.hid+" "+h.farma,vremeOd:v.toISOString(),vreme:v.toISOString()})});
  S.mkDanas=null;clearTimeout(window.__mkRlK);window.__mkRlK=setTimeout(mkRlKopija,3000);
  /* pun kesa / kutija – upozorenje sa labelom */
  const posle=pre+k;
  if(k>0&&Math.floor(posle/MK_HID_KUTIJA)>Math.floor(pre/MK_HID_KUTIJA)){mkBip();const n=Math.floor(posle/MK_HID_KUTIJA);setTimeout(()=>mkHidLabDlg(h,"kutija",{br:n,kom:MK_HID_KUTIJA,ost:posle%MK_HID_KUTIJA}),300)}
  /* 24.12.2026 Vladimir: na kese se labela ne lepi (providne su, u kutiji) – samo poruka; dugme Labela kese ostaje za kesu koja ide sama */
  else if(k>0&&Math.floor(posle/MK_HID_KESA)>Math.floor(pre/MK_HID_KESA)){mkBip();const n=Math.floor(posle/MK_HID_KESA),ost=posle%MK_HID_KESA;setTimeout(()=>alert("🛍 KESA "+n+" JE PUNA – "+h.farma+" "+h.hid+"\n\n200 muških u jednu kesu, 200 ženskih u drugu – zatvorite kese i stavite u kutiju."+(ost?"\n\nIz poslednjeg kalupa "+ost+" kom ide već u sledeću kesu.":"")),300)}
  return uk}
function mkHidHtml(){if(!mkJeLaser()&&!(S.mkMost&&S.mkMost.sim))return"";try{rlPretplati()}catch(e){}
  if(!S.rl&&!S.__hidCek){S.__hidCek=1;const tm=setInterval(()=>{if(S.rl){clearInterval(tm);S.__hidCek=0;const el=document.getElementById("mkSad");if(el&&S.mkSeg==="stampa")mkStampa(el)}},500);setTimeout(()=>clearInterval(tm),20000)}
  const L=mkHidSvi(),h=mkHidIzb(),e=(S.mkMost||{}).ezcad||{},ot=e.ok&&/HID/i.test(String(e.fajl||""))?mkHidIzImena(e.fajl):null;
  let x='<div class="mks-hid" style="border:3px solid #be185d;border-radius:14px;padding:12px 18px;margin:0 0 10px;background:#fdf2f8">'
   +'<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><b style="font-size:1.5rem;color:#be185d">🐷 HID ŠTAMPA</b>'
   +'<select id="mkHidSel" style="font-size:1.2rem;padding:6px 10px;min-width:340px;font-weight:700"><option value="">— izaberite HID —</option>'+L.map(o=>'<option value="'+esc(mkHidKljuc(o))+'"'+(h&&mkHidKljuc(o)===mkHidKljuc(h)?" selected":"")+'>'+esc(o.farma+" · "+o.hid)+'</option>').join("")+'</select>'
   +(h?'<button type="button" class="btn" data-hid-x title="HID se više ne štampa">✕ Ne štampam HID</button>':'')+'</div>';
  if(h){const s=mkHidStanje(h),los=ot&&mkHidKljuc(ot)!==mkHidKljuc(h);
    x+=(los?'<div style="margin-top:8px;padding:8px 12px;border:3px solid #c8102e;border-radius:10px;background:#fdecee;color:#c8102e;font-weight:900;font-size:1.2rem">⛔ U EzCAD-u je otvoren „'+esc(ot.kalup)+'“, a izabran je '+esc(h.farma+" "+h.hid)+'! Otvorite pravi kalup.</div>':'')
     +(ot&&!los?'<div style="margin-top:6px;color:#0a7a3a;font-weight:800">✓ U EzCAD-u je otvoren pravi kalup: '+esc(ot.kalup)+'</div>':'')
     +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-top:10px">'
     +'<div><div style="color:#555">HID</div><div style="font-size:1.6rem;font-weight:900">'+esc(h.hid)+'</div><div style="font-weight:700">'+esc(h.farma)+'</div></div>'
     +'<div><div style="color:#555">Danas</div><div style="font-size:1.6rem;font-weight:900;color:#0a7a3a">'+mkBr(s.dn)+' kom</div><div>'+mkBr(s.dn)+' muških + '+mkBr(s.dn)+' ženskih</div></div>'
     +'<div><div style="color:#555">Kesa br. '+s.kesa+' (u kutiji '+s.kesaUKut+'. od 5)</div><div style="font-size:1.6rem;font-weight:900">'+mkBr(s.uKesi)+' / '+MK_HID_KESA+'</div><div style="height:12px;border:1px solid #be185d;border-radius:6px;background:#fff;overflow:hidden"><div style="height:100%;width:'+Math.round(s.uKesi/MK_HID_KESA*100)+'%;background:#be185d"></div></div></div>'
     +'<div><div style="color:#555">Kutija br. '+s.kutija+'</div><div style="font-size:1.6rem;font-weight:900">'+mkBr(s.uk%MK_HID_KUTIJA)+' / '+MK_HID_KUTIJA+'</div><div>ukupno '+mkBr(s.uk)+' kom</div></div></div>'
     +'<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px"><button type="button" class="btn" data-hid-lab="kutija" style="font-weight:800">🏷 Labela kutije</button>'
     +'<button type="button" class="btn" data-hid-ruc title="Upis štampe koja nije zabeležena (npr. pre objave) ili ispravka">✎ Ručni upis / ispravka</button>'
     +'<span style="color:#555;align-self:center">1 kalup = 12 markica = 6 kom · upisuje se samo posle svakog kalupa</span></div>'}
  else x+='<div style="margin-top:6px;color:#555">Izaberite HID koji se štampa. Program svaki odštampan HID kalup sam upisuje (+6 kom).</div>';
  return x+'</div>'}
function mkHidVezi(el){const sel=el.querySelector("#mkHidSel");if(!sel)return;
  sel.onchange=()=>{S.mkHidIzb=sel.value;try{localStorage.setItem("mkHidIzb",sel.value)}catch(e){}mkStampa(el)};
  const bx=el.querySelector("[data-hid-x]");if(bx)bx.onclick=()=>{S.mkHidIzb="";try{localStorage.setItem("mkHidIzb","")}catch(e){}mkStampa(el)};
  el.querySelectorAll("[data-hid-lab]").forEach(b=>b.onclick=()=>{const h=mkHidIzb();if(!h)return;const s=mkHidStanje(h),kut=b.dataset.hidLab==="kutija";
    mkHidLabDlg(h,b.dataset.hidLab,kut?{br:Math.max(1,s.uk%MK_HID_KUTIJA?s.kutija:s.kutija-1),kom:s.uk%MK_HID_KUTIJA||(s.uk?MK_HID_KUTIJA:0)}:{br:Math.max(1,s.uKesi?s.kesa:s.kesa-1),kom:s.uKesi||(s.uk?MK_HID_KESA:0)})});
  const br=el.querySelector("[data-hid-ruc]");if(br)br.onclick=async()=>{const h=mkHidIzb();if(!h)return;
    const v=prompt("Ručni upis za "+h.farma+" "+h.hid+"\n\nKoliko KOMADA (1 kom = 1 par = muška + ženska) dodati za danas?\nKalupa × 6 = komada. Za ispravku naniže upišite minus, npr. -6.","");if(v===null)return;
    const k=Math.round(+String(v).replace(",","."));if(!k||!isFinite(k)){alert("Upišite ceo broj komada, npr. 60 ili -6.");return}
    if(!confirm((k>0?"Dodati ":"Oduzeti ")+Math.abs(k)+" kom za "+h.farma+" "+h.hid+" (danas)?"))return;
    try{const uk=await mkHidDodaj(h,k,{rucno:k});try{fetch(MK_MOST+"/log",{method:"POST",body:"HID RUČNO "+k+" kom "+h.farma+" "+h.hid+" ("+(mkRadnik()||S.me||"")+")"})}catch(e){}toast("Upisano: "+k+" kom · danas "+mkBr(uk)+" kom");mkStampa(el)}catch(e){alert("Nije upisano: "+(e.message||e))}}}
/* LABELE – pregled i štampa (za sada preko običnog prozora za štampu; kad stigne Zebra ZD220d, ista labela ide na nju) */
/* 24.12.2026 Vladimir: dole na labeli umesto logoa – naziv firme i kontakt, krupnije, u dva reda (logo na 203 dpi nečitljiv) */
const MK_FIRMA={naziv:"GREENLAB d.o.o.",kontakt:"office: 062404073 · wwsires.serbia@gmail.com"}; /* Vladimir 24.12.2026 */
const mkLabDno=(dod,datum)=>{const k=MK_FIRMA.kontakt,kf=k.length<=34?3:k.length<=40?2.6:2.3;return '<div style="border-top:.4mm solid #000;padding-top:.5mm;line-height:1.12"><div style="display:flex;justify-content:space-between;align-items:baseline"><span style="white-space:nowrap;font-size:3.9mm;font-weight:900;margin-right:1.5mm">'+esc(MK_FIRMA.naziv)+'</span><span style="white-space:nowrap;font-size:2.6mm;font-weight:700">'+esc(datum)+'</span></div><div style="font-size:'+kf+'mm;font-weight:700;white-space:nowrap;overflow:hidden">'+esc(k)+'</div></div>'}; /* Vladimir 24.12.2026: GREENLAB deo koliko može veći */
const mkHidLogo=w=>'<img src="'+(window.MK_HID_LOGO_URL||new URL("../img/greenlab-logo.jpg",location.href).href)+'" style="height:'+w+'mm;width:auto;filter:grayscale(1) brightness(.6) contrast(8);vertical-align:middle;margin-right:1.2mm">'; /* logo crno-beli – termalni labelar štampa samo crno */
/* QR na kutiji (24.12.2026 Vladimir: „sve što treba da zna kad se skenira, i naziv farme“): GREENLAB;HID;broj HID-a;farma;K broj kutije;komada;datum
   – samo ASCII (Č→C…), čita ga 2D skener (Sunmi) i telefon */
const mkAscii=x=>String(x||"").replace(/[ČĆ]/g,"C").replace(/[čć]/g,"c").replace(/Š/g,"S").replace(/š/g,"s").replace(/Ž/g,"Z").replace(/ž/g,"z").replace(/Đ/g,"DJ").replace(/đ/g,"dj").replace(/;/g,",");
const mkHidQrTekst=(h,o)=>["GREENLAB","SVINJE BELE HID",h.hid,mkAscii(h.farma),"K"+o.br,o.kom,mkAscii(o.datum||"")].join(";");
function mkHidLabHtml(h,vrsta,o){const d=o.datum||mkDatT(new Date().toISOString()),fz=(n,a,b,c)=>h.farma.length<=n?a:h.farma.length<=n+4?b:c;
  /* 24.12.2026 Vladimir: isti raspored kao ovce – gore SVINJE BELE, ispod farma i HID (font kao brojevi kod ovaca), red KUTIJA/KESA, dole naziv i kontakt */
  const gore='<div style="white-space:nowrap"><span style="font-size:5.2mm;font-weight:900">SVINJE</span> <span style="font-size:2.6mm;font-weight:700">BELE</span></div>'
    +'<div style="font-size:'+fz(7,3.6,3,2.5)+'mm;font-weight:900;white-space:nowrap;overflow:hidden;margin-top:.4mm">HID '+esc(h.farma)+'</div>' /* Vladimir 24.12.2026: HID ispred farme */
    +'<div style="font-size:4mm;font-weight:900;white-space:nowrap">'+esc(h.hid)+'</div>';
  const okv='<div class="lab" style="width:60mm;height:40mm;box-sizing:border-box;padding:1.5mm 2.5mm;font-family:Arial,sans-serif;color:#000;background:#fff;display:flex;flex-direction:column;justify-content:flex-start;overflow:hidden">';
  const red=(l,r)=>'<div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:1.5mm"><span style="font-size:3.6mm;font-weight:900;white-space:nowrap;margin-right:2mm">'+l+'</span><span style="font-size:3.6mm;font-weight:900;white-space:nowrap">'+r+'</span></div>';
  const dno='<div style="margin-top:auto"></div>'+mkLabDno("",d)+'</div>';
  if(vrsta==="kesa")return okv+'<div style="display:flex;flex-direction:column;gap:.6mm">'+gore+'</div>'+red("KESA "+o.br,o.kom+" "+(o.pol==="Ž"?"ŽENSKIH":"MUŠKIH"))+dno;
  return okv+'<div style="display:flex;gap:2mm;align-items:flex-start"><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:.6mm">'+gore+'</div>'
    +'<div class="qr" data-kod="'+esc(mkHidQrTekst(h,{...o,datum:d}))+'" style="width:20.5mm;height:20.5mm;flex:none"></div></div>'
    +red("KUTIJA "+o.br,o.kom+" kom")+dno}
function mkHidQrSvg(t){const q=window.qrcode(0,"M");q.addData(t);q.make();const n=q.getModuleCount();let p="";for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))p+="M"+c+" "+r+"h1v1h-1z";
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+n+' '+n+'" shape-rendering="crispEdges" style="width:100%;height:100%;display:block"><path d="'+p+'" fill="#000"/></svg>'}
function mkHidBarkod(root){const f=()=>root.querySelectorAll("div.qr").forEach(e=>{try{e.innerHTML=mkHidQrSvg(e.dataset.kod)}catch(x){e.textContent="QR?"}});
  if(window.qrcode)return Promise.resolve(f());if(!window.__mkQr){window.__mkQr=new Promise(r=>{const sc=document.createElement("script");sc.src="https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js";sc.onload=r;sc.onerror=r;document.head.appendChild(sc)})}return window.__mkQr.then(f)}
function mkHidLabDlg(h,vrsta,o){const s=mkHidStanje(h),dz=s.zad?mkDatT(s.zad):mkDatT(new Date().toISOString());const st={br:o.br||1,kom:o.kom||(vrsta==="kutija"?MK_HID_KUTIJA:MK_HID_KESA),datum:dz};
  const crt=()=>{const p=document.getElementById("mkHidPrev");if(!p)return;p.innerHTML=vrsta==="kesa"?['M','Ž'].map(pol=>'<div style="display:inline-block;margin:0 10px 10px 0;border:1px dashed #999;zoom:2">'+mkHidLabHtml(h,"kesa",{...st,pol})+'</div>').join(""):'<div style="display:inline-block;border:1px dashed #999;zoom:2">'+mkHidLabHtml(h,"kutija",st)+'</div>';mkHidBarkod(p)};
  const pun=o.ost!==undefined;
  const telo=(pun?'<div style="font-size:1.4rem;font-weight:900;color:#be185d;margin:10px 0">'+(vrsta==="kutija"?"📦 KUTIJA "+o.br+" JE PUNA – 1000 kom (5 kesa muških + 5 kesa ženskih)":"🛍 KESA "+o.br+" JE PUNA – 200 muških + 200 ženskih")+(o.ost?'<br><span style="font-size:1.1rem;color:#111">Iz poslednjeg kalupa '+o.ost+' kom ide već u sledeću '+(vrsta==="kutija"?"kutiju":"kesu")+'.</span>':'')+'</div>':'')
    +'<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end;margin:10px 0"><label>'+(vrsta==="kutija"?"Kutija br.":"Kesa br.")+'<br><input id="mkHlBr" type="number" min="1" value="'+st.br+'" style="width:90px;font-size:1.1rem"></label>'
    +'<label>Komada<br><input id="mkHlKom" type="number" min="1" value="'+st.kom+'" style="width:100px;font-size:1.1rem"></label>'
    +'<label>Datum<br><input id="mkHlDat" value="'+esc(st.datum)+'" style="width:130px;font-size:1.1rem"></label>'
    +'<span style="color:#555">'+(vrsta==="kesa"?"2 labele: kesa MUŠKIH i kesa ŽENSKIH · 60×40 mm (ista rolna kao za kutiju)":"1 labela · 60×40 mm · datum = dan kad je odštampana poslednja markica")+'</span></div>'
    +'<div id="mkHidPrev" style="background:#eee;padding:14px;border-radius:10px;margin:8px 0"></div>'
    +'<div style="display:flex;gap:10px;margin-top:10px"><button type="button" class="btn pri" id="mkHlStampa" style="font-size:1.2rem;font-weight:800">🖨 Štampaj label'+(vrsta==="kesa"?"e":"u")+'</button><button type="button" class="btn" id="mkHlZat">Zatvori</button></div>'
    +'<p class="note" style="margin-top:8px">Probna labela: dok ne stigne Zebra ZD220d štampa se na običnom štampaču. Na Zebri se u prozoru za štampu bira „ZDesigner ZD220“ i veličina labele.</p>';
  const ov=mkDlg("🏷 "+(vrsta==="kutija"?"Labela kutije":"Labele kese")+" · "+esc(h.farma),"#be185d",telo);
  const rd=()=>{st.br=Math.max(1,+ov.querySelector("#mkHlBr").value||1);st.kom=Math.max(1,+ov.querySelector("#mkHlKom").value||1);st.datum=ov.querySelector("#mkHlDat").value||dz;crt()};
  ov.querySelectorAll("#mkHlBr,#mkHlKom,#mkHlDat").forEach(i=>i.oninput=rd);ov.querySelector("#mkHlZat").onclick=mkDlgZatvori;crt();
  ov.querySelector("#mkHlStampa").onclick=()=>{rd();const w=window.open("","mkHidLab","width=520,height=420");if(!w){alert("Prozor za štampu je blokiran – dozvolite iskačuće prozore za ovaj sajt.");return}
    const vel="60mm 40mm",lab=vrsta==="kesa"?["M","Ž"].map(pol=>mkHidLabHtml(h,"kesa",{...st,pol})).join('<div style="break-after:page"></div>'):mkHidLabHtml(h,"kutija",st);
    const tmp=document.createElement("div");tmp.innerHTML=lab;mkHidBarkod(tmp).then(()=>{w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Labela HID</title><style>@page{size:'+vel+';margin:0}html,body{margin:0;padding:0}.lab{break-inside:avoid}</style></head><body>'+tmp.innerHTML+'<script>window.onload=function(){setTimeout(function(){window.print()},300)}<\/script></body></html>');w.document.close()});
    try{fetch(MK_MOST+"/log",{method:"POST",body:"HID labela "+vrsta+" br "+st.br+" "+st.kom+" kom "+h.farma+" "+h.hid})}catch(e){}}}

/* ===== 24.12.2026 Vladimir: PAKOVANJE OVACA – kesa 60 brojeva (Double ID = 120 markica), kutija 8 kesa = 480 brojeva = 960 markica.
   Svaka kesa ima SVOJ raspon i svoju labelu (neko naruči i jednu kesu). Kese se broje od početka fajla.
   Kalup ima 4 broja → svaki 13. kalup deli kese (2 broja u jednu, 2 u sledeću) – Štampa to unapred javlja. Labele na istoj rolni 60×40 mm. */
/* Vladimir 24.12.2026: „hoću ono gde ne može da dođe do greške“ → kesa 60 brojeva = 15 celih kalupa (kalup nikad ne deli kesu), kutija 8 kesa = 480 */
const MK_PAK={ovce_stampa:{kesa:60,kutija:480,naziv:"OVCE · DOUBLE ID",kr:"OVCE",pod:"DOUBLE ID"},
 /* Vladimir 24.12.2026: svinje bele i žute – 50 u kesi, kutija 1000 = 20 kesa (žute se obično raspakuju); 1 broj = 1 markica */
 svinje_bele:{kesa:50,kutija:1000,mp:1,naziv:"SVINJE BELE",kr:"SVINJE",pod:"BELE"},svinje_zute:{kesa:50,kutija:1000,mp:1,naziv:"SVINJE ŽUTE",kr:"SVINJE",pod:"ŽUTE"},
 /* Vladimir 24.12.2026: selekcijske – jedan klijent po fajlu, samo kese (bez kutija). Okrugle (i farmske): laser štampa samo muške, 9 u kalupu, ženske idu blanko u kesu (100 pari = 100 muških štampanih + 100 ženskih blanko); pakuje se 20 na crnom kalupu, 5 kalupa = 100 u kesi. C-76: laser 3 para, pakovanje 10 pari na kalupu, kesa 50 pari. */
 sel_okrugle:{kesa:100,kutija:1e9,bezKut:true,mp:1,par:true,naziv:"OKRUGLE",kr:"OKRUGLE",pod:""},sel_okrugle_farme:{kesa:100,kutija:1e9,bezKut:true,mp:1,par:true,naziv:"OKRUGLE FARMSKE",kr:"OKRUGLE",pod:"FARMSKE"},sel_c76:{kesa:50,kutija:1e9,bezKut:true,mp:2,par:true,naziv:"C-76",kr:"C-76",pod:"SELEKCIJSKE"}};
const mkPakKs=p=>p.kesa||p.kutija; /* bez kesa: kesa = kutija */
function mkPakStanje(t,f){const p=MK_PAK[t&&t.id];if(!p)return null;const b=f.brojevi||[],n=b.length,d=Math.min(n,Math.max(0,num(f.stampanoDo))),kb=mkKb(t);
  const K=mkPakKs(p),kesa=Math.floor(d/K)+1,uKesi=d%K,kutija=Math.floor(d/p.kutija)+1,kesaUKut=Math.floor((d%p.kutija)/K)+1,kes=Math.ceil(n/K);
  const g=Math.ceil(d/K)*K,deli=d<n&&g>d&&g<Math.min(n,d+kb)?g:0; /* granica kese unutar sledećeg kalupa */
  return{p,n,d,kb,kesa,uKesi,kutija,kesaUKut,kes,deli}}
function mkPakHtml(t,f){const s=mkPakStanje(t,f);if(!s)return"";const P=i=>esc(mkBrPrik(t,(f.brojevi||[])[i]||""));if(!s.p.kesa)return mkPakHtmlKut(t,f,s,P);
  return '<div style="margin:8px 10px 0;border:3px solid #15803d;border-radius:12px;padding:8px 14px;background:#f0fdf4;display:flex;gap:16px;align-items:center;flex-wrap:wrap">'
   +(t.sel?'<label style="font-weight:800;font-size:1.1rem">🎨 Boja '+mkSelBojaSel(f.id,mkSelBojaGet(f),'data-selboja="'+esc(f.id)+'"')+'</label>':'')+'<b style="font-size:1.25rem;color:#15803d">🛍 Kesa '+s.kesa+' od '+s.kes+'</b><span style="font-size:1.2rem"><b>'+s.uKesi+'</b> / '+s.p.kesa+(s.p.par?' pari':s.p.mp===1?' kom':' brojeva')+'</span>'
   +'<div style="width:160px;height:12px;border:1px solid #15803d;border-radius:6px;background:#fff;overflow:hidden"><div style="height:100%;width:'+Math.round(s.uKesi/s.p.kesa*100)+'%;background:#15803d"></div></div>'
   +(s.p.bezKut?'':'<span>📦 Kutija '+s.kutija+' · kesa '+s.kesaUKut+'. od '+(s.p.kutija/s.p.kesa)+'</span>')
   +'<span style="margin-left:auto;display:flex;gap:8px"><button type="button" class="btn" data-pak-lab="kesa" data-pak-f="'+esc(f.id)+'" style="font-weight:800">🏷 Labela kese</button>'+(s.p.bezKut&&s.kes<2?'':'<button type="button" class="btn" data-pak-lab="kutija" data-pak-f="'+esc(f.id)+'" style="font-weight:800">🏷 Labela kutije</button>')+'</span>'
   +(s.deli?'<div style="flex-basis:100%;font-size:1.25rem;font-weight:900;color:#b35c00">✂ OVAJ KALUP DELI KESE: '+P(s.d)+(s.deli-1>s.d?' – '+P(s.deli-1):'')+' → kesa '+s.kesa+' · '+P(s.deli)+(Math.min(s.n,s.d+s.kb)-1>s.deli?' – '+P(Math.min(s.n,s.d+s.kb)-1):'')+' → kesa '+(s.kesa+1)+'</div>':'')+'</div>'}
function mkPakHtmlKut(t,f,s,P){const K=s.p.kutija,kraj=Math.min(s.n,s.d+s.kb)-1;
  return '<div style="margin:8px 10px 0;border:3px solid #15803d;border-radius:12px;padding:8px 14px;background:#f0fdf4;display:flex;gap:16px;align-items:center;flex-wrap:wrap">'
   +'<b style="font-size:1.25rem;color:#15803d">📦 Kutija '+s.kesa+' od '+s.kes+'</b><span style="font-size:1.2rem"><b>'+s.uKesi+'</b> / '+K+' kom</span>'
   +'<div style="width:160px;height:12px;border:1px solid #15803d;border-radius:6px;background:#fff;overflow:hidden"><div style="height:100%;width:'+Math.round(s.uKesi/K*100)+'%;background:#15803d"></div></div>'
   +'<span style="margin-left:auto"><button type="button" class="btn" data-pak-lab="kutija" data-pak-f="'+esc(f.id)+'" style="font-weight:800">🏷 Labela kutije</button></span>'
   +(s.deli?'<div style="flex-basis:100%;font-size:1.25rem;font-weight:900;color:#b35c00">✂ OVAJ KALUP DELI KUTIJE: '+P(s.d)+(s.deli-1>s.d?' – '+P(s.deli-1):'')+' → kutija '+s.kesa+' · '+P(s.deli)+(kraj>s.deli?' – '+P(kraj):'')+' → kutija '+(s.kesa+1)+'</div>':'')+'</div>'}
function mkPakVezi(el){el.querySelectorAll("[data-selboja]").forEach(x=>x.onchange=()=>{const f=(S.mk.fajlovi||[]).find(y=>y.id===x.dataset.selboja);if(f){mkSelBojaSet(f,x.value);x.style.border=x.value?"":"3px solid #c8102e";toast(x.value?"Boja: "+x.value:"Boja nije izabrana")}});el.querySelectorAll("[data-pak-lab]").forEach(b=>b.onclick=()=>{const f=(S.mk.fajlovi||[]).find(x=>x.id===b.dataset.pakF);if(!f)return;const t=mkT(f.tip),s=mkPakStanje(t,f);if(!s)return;
  const kut=b.dataset.pakLab==="kutija",vel=kut?s.p.kutija:s.p.kesa,br=Math.max(1,s.d%vel?Math.floor(s.d/vel)+1:Math.floor(s.d/vel));mkPakLabDlg(t,f,kut?"kutija":"kesa",br)})}
/* posle +1 kalupa: kesa/kutija završena → pištanje i labela */
async function mkPakPosle(t,f,d0,d1){if(MK_GDUP[t&&t.id]){const s=mkGdupStanje(t,f);if(!s||d1<=d0)return;const J=[];s.V.forEach((v,i)=>{const k=v.od-1+v.n;if(k>d0&&k<=d1)J.push(i)});if(J.length){mkBip();setTimeout(()=>mkGdupLabDlg(t,f,J[0],true,J),400)}return}if(MK_DUP[t&&t.id]){if(d1>=(f.brojevi||[]).length&&d0<d1){mkBip();setTimeout(()=>mkDupLabDlg(t,f,true),400)}return}const p=MK_PAK[t&&t.id];if(!p||d1<=d0)return;const n=(f.brojevi||[]).length;
  const kraj=v=>Math.floor(d1/v)>Math.floor(d0/v)||(d1>=n&&d0<n&&n%v);
  if(!p.bezKut&&kraj(p.kutija)){mkBip();const br=d1>=n&&n%p.kutija?Math.ceil(n/p.kutija):Math.floor(d1/p.kutija);setTimeout(()=>mkPakLabDlg(t,f,"kutija",br,true),400)}
  else if(p.kesa&&kraj(p.kesa)){mkBip();const br=d1>=n&&n%p.kesa?Math.ceil(n/p.kesa):Math.floor(d1/p.kesa);setTimeout(()=>mkPakLabDlg(t,f,"kesa",br,true),400)}}
function mkPakRaspon(t,f,vrsta,br){const p=MK_PAK[t.id],v=vrsta==="kutija"?p.kutija:p.kesa,b=f.brojevi||[],i0=(br-1)*v,i1=Math.min(b.length,br*v)-1;return{i0,i1,nb:Math.max(0,i1-i0+1),od:mkBrPrik(t,b[i0]||""),do_:mkBrPrik(t,b[i1]||"")}}
/* Vladimir 24.12.2026: na kutiji fali broj markica – dva reda: KUTIJA n | 8 KESA, pa 480 br. · 960 mark. */
const mkPakKutRed=(br,ks,nb,nm,kom)=>'<div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:.5mm;line-height:1"><span style="font-size:3.6mm;font-weight:900;white-space:nowrap">KUTIJA '+br+'</span><span style="font-size:3.6mm;font-weight:900;white-space:nowrap">'+ks+' KESA</span></div><div style="text-align:right;font-size:3.3mm;font-weight:900;white-space:nowrap;margin-top:.6mm;line-height:1">'+(kom?nb+' kom':nb+' br. · '+nm+' mark.')+'</div>';
/* Vladimir 24.12.2026: selekcijske imaju boje – bira se u Štampi za ceo fajl (pamti se na ovom računaru), ide na labelu i u QR; bez boje labela se ne štampa */
const MK_SEL_BOJE=["CRVENA","ZELENA","PLAVA","BELA","NARANDŽASTA","ROZE"];
const mkSelBojaSve=()=>{try{return JSON.parse(localStorage.getItem("mkSelBoja")||"{}")}catch(e){return{}}};
const mkSelBojaGet=f=>(f&&mkSelBojaSve()[f.id])||"";
const mkSelBojaSet=(f,b)=>{const o=mkSelBojaSve();if(b)o[f.id]=b;else delete o[f.id];localStorage.setItem("mkSelBoja",JSON.stringify(o))};
const mkSelBojaSel=(id,b,atr)=>'<select '+atr+' style="font-size:1.1rem;font-weight:800;'+(b?'':'border:3px solid #c8102e;')+'"><option value="">– izaberite boju –</option>'+MK_SEL_BOJE.map(x=>'<option'+(x===b?' selected':'')+'>'+x+'</option>').join("")+'</select>';
/* selekcijske: tekst (farma) jednom, ispod raspon brojeva od – do */
function mkPakSelRasp(t,f,r){const b=f.brojevi||[],a=mkRazdvoji(t,b[r.i0]||""),z=mkRazdvoji(t,b[r.i1]||""),tx=x=>String(x.s||"").split("¦").map(y=>y.trim()).filter(Boolean).join(" · ") /* Vladimir: gornje polje je promenljivo (tekst klijenta) – odvojeno tačkom od imena farme */,ta=tx(a),tz=tx(z);
  const fz=x=>x.length<=10?3.6:x.length<=14?3:x.length<=18?2.5:2.1,red=x=>'<div style="font-size:'+fz(x)+'mm;font-weight:900;white-space:nowrap;overflow:hidden;line-height:1.05;margin-top:0">'+esc(x)+'</div>';
  const bo=mkSelBojaGet(f);return '<div style="font-size:3.4mm;font-weight:900;white-space:nowrap;line-height:1.05;margin-top:0;'+(bo?'':'color:#c8102e')+'">'+(bo?esc(bo):'BOJA ?')+'</div>'+(ta?red(ta):'')+(tz&&tz!==ta?red(tz):'')+'<div style="font-size:4.2mm;font-weight:900;white-space:nowrap;line-height:1.05;margin-top:.2mm">'+esc(a.b||r.od)+' – '+esc(z.b||r.do_)+'</div>'}
function mkPakLabHtml(t,f,vrsta,br,datum){const p=MK_PAK[t.id],r=mkPakRaspon(t,f,vrsta,br),mp=p.mp||t.mpb||t.ponovi||2,fb=mkBRiz(f);
  const qr=["GREENLAB",mkAscii(p.kr+(p.mp&&p.pod?" "+p.pod:"")+(t.sel?" "+mkSelBojaGet(f):"")),vrsta==="kutija"?"KUTIJA":"KESA",r.od,r.do_,r.nb,r.nb*mp,mkAscii(datum)].join(";");
  return '<div class="lab" style="width:60mm;height:40mm;box-sizing:border-box;padding:1.5mm 2.5mm;font-family:Arial,sans-serif;color:#000;background:#fff;display:flex;flex-direction:column;justify-content:flex-start;overflow:hidden">'
   +'<div style="display:flex;gap:2mm;align-items:flex-start"><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:.6mm">'
   /* Vladimir 24.12.2026: bez OD/DO, OVCE krupno, DOUBLE ID sitnije */
   +'<div style="white-space:nowrap;'+(t.sel?'line-height:1.05':'')+'"><span style="font-size:'+(t.sel&&(p.kr+(p.pod||"")).length<=12?4.4:(p.kr+(p.pod||"")).length>13?3.9:(p.kr+(p.pod||"")).length>12?4.2:5.2)+'mm;font-weight:900">'+esc(p.kr)+'</span> <span style="font-size:'+((p.kr+(p.pod||"")).length>13?2:(p.kr+(p.pod||"")).length>12?2.2:2.6)+'mm;font-weight:700">'+esc(p.pod||"")+'</span></div>'
   +(t.sel?mkPakSelRasp(t,f,r):'<div style="font-size:4mm;font-weight:900;white-space:nowrap;margin-top:.4mm">'+esc(r.od)+'</div><div style="font-size:4mm;font-weight:900;white-space:nowrap">'+esc(r.do_)+'</div>')+'</div>'
   /* Vladimir 24.12.2026: kesa – donji red KESA 1/8 · br · mark., ispod QR-a KUTIJA n; kutija – KUTIJA n · 8 KESA · br */
   +'<div class="qr" data-kod="'+esc(qr)+'" style="width:20.5mm;height:20.5mm;flex:none"></div></div>' /* Vladimir 24.12.2026: bez natpisa ispod QR-a */
   +(vrsta==="kutija"&&p.bezKut?'<div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:1.5mm"><span style="font-size:3.6mm;font-weight:900;white-space:nowrap;margin-right:2mm">KUTIJA · '+Math.ceil(r.nb/p.kesa)+' KESE</span><span style="font-size:3.6mm;font-weight:900;white-space:nowrap">'+r.nb+(p.par?' pari':' kom')+'</span></div>' /* Vladimir 24.12.2026: više kesa selekcijskih ide u kutiju – cela porudžbina */:vrsta==="kutija"&&!p.kesa?'<div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:1.5mm"><span style="font-size:3.6mm;font-weight:900;white-space:nowrap;margin-right:2mm">KUTIJA '+br+'</span><span style="font-size:3.6mm;font-weight:900;white-space:nowrap">'+r.nb+' kom</span></div>':vrsta==="kutija"?mkPakKutRed(br,Math.ceil(r.nb/p.kesa),r.nb,r.nb*mp,p.mp===1):'<div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:1.5mm"><span style="font-size:3.6mm;font-weight:900;white-space:nowrap;margin-right:2mm">'+(vrsta==="kutija"?"KUTIJA "+br:"KESA "+(p.bezKut?br+"/"+Math.ceil((f.brojevi||[]).length/p.kesa):(((br-1)%(p.kutija/p.kesa))+1)+"/"+(p.kutija/p.kesa)))+'</span><span style="font-size:3.3mm;font-weight:900;white-space:nowrap">'+(vrsta==="kutija"?Math.ceil(r.nb/p.kesa)+' KESA · '+r.nb+' br.':(p.par?r.nb+' pari':p.mp===1?r.nb+' kom':r.nb+' br. · '+(r.nb*mp)+' mark.'))+'</span></div>')
   +'<div style="margin-top:auto"></div>'+mkLabDno(fb?"fajl br"+mkP2(fb):"",datum)+'</div>'}
function mkLabStampaj(labs,opis){const w=window.open("","mkLab","width=520,height=420");if(!w){alert("Prozor za štampu je blokiran – dozvolite iskačuće prozore za ovaj sajt.");return}
  const tmp=document.createElement("div");tmp.innerHTML=labs.join('<div style="break-after:page"></div>');
  mkHidBarkod(tmp).then(()=>{w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Labela</title><style>@page{size:60mm 40mm;margin:0}html,body{margin:0;padding:0}.lab{break-inside:avoid}</style></head><body>'+tmp.innerHTML+'<script>window.onload=function(){setTimeout(function(){window.print()},300)}<\/script></body></html>');w.document.close()});
  try{fetch(MK_MOST+"/log",{method:"POST",body:"labela "+opis})}catch(e){}}
function mkPakLabDlg(t,f,vrsta,br,auto){const p=MK_PAK[t.id];if(!p)return;const kes=Math.ceil((f.brojevi||[]).length/p.kesa),iKut=!!(p.bezKut&&vrsta==="kesa"&&kes>1);const v=vrsta==="kutija"?p.kutija:p.kesa,maks=Math.max(1,Math.ceil((f.brojevi||[]).length/v));const st={br:Math.min(maks,Math.max(1,br||1)),datum:mkDatT(new Date().toISOString())};
  const telo=(auto?'<div style="font-size:1.4rem;font-weight:900;color:#15803d;margin:10px 0">'+(vrsta==="kutija"?"📦 KUTIJA "+st.br+" JE PUNA":"🛍 KESA "+st.br+" JE PUNA")+' – zalepite labelu</div>':'')
   +'<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end;margin:10px 0"><label>'+(vrsta==="kutija"?"Kutija br.":"Kesa br.")+' (1–'+maks+')<br><input id="mkPlBr" type="number" min="1" max="'+maks+'" value="'+st.br+'" style="width:100px;font-size:1.1rem"></label>'+(t.sel?'<label>Boja<br>'+mkSelBojaSel("",mkSelBojaGet(f),'id="mkPlBoja"')+'</label>':'')+'<label>Datum<br><input id="mkPlDat" value="'+esc(st.datum)+'" style="width:130px;font-size:1.1rem"></label><span style="color:#555">60×40 mm · QR: vrsta, od, do, brojeva, markica, datum</span></div>'
   +'<div id="mkPlPrev" style="background:#eee;padding:14px;border-radius:10px;margin:8px 0"></div>'
   +(iKut?'<div id="mkPlKutP" style="display:none;font-size:1.25rem;font-weight:900;color:#b35c00;margin:6px 0">📦 OVO JE POSLEDNJA KESA – sve '+kes+' kese idu u KUTIJU, zalepite i labelu kutije</div>':'')
   +'<div style="display:flex;gap:10px;margin-top:10px"><button type="button" class="btn pri" id="mkPlSt" style="font-size:1.2rem;font-weight:800">🖨 Štampaj labelu</button>'+(iKut?'<button type="button" class="btn pri" id="mkPlSK" style="font-size:1.2rem;font-weight:800;display:none">🖨 Kesa + kutija</button><button type="button" class="btn" id="mkPlK" style="font-weight:800">📦 Labela kutije</button>':'')+'<button type="button" class="btn" id="mkPlZat">Zatvori</button></div>';
  const ov=mkDlg("🏷 "+(vrsta==="kutija"?"Labela kutije":"Labela kese")+" · "+esc(p.naziv),"#15803d",telo);
  const crt=()=>{const pv=ov.querySelector("#mkPlPrev");pv.innerHTML='<div style="display:inline-block;border:1px dashed #999;zoom:2">'+mkPakLabHtml(t,f,vrsta,st.br,st.datum)+'</div>';mkHidBarkod(pv)};
  const rd=()=>{const bq=ov.querySelector("#mkPlBoja");if(bq){mkSelBojaSet(f,bq.value);bq.style.border=bq.value?"":"3px solid #c8102e";const pb=document.querySelector('[data-selboja="'+f.id+'"]');if(pb)pb.value=bq.value}st.br=Math.min(maks,Math.max(1,+ov.querySelector("#mkPlBr").value||1));st.datum=ov.querySelector("#mkPlDat").value||st.datum;crt()};
  ov.querySelectorAll("#mkPlBr,#mkPlDat,#mkPlBoja").forEach(i=>i.oninput=i.onchange=rd);
  const zad=()=>{const z=iKut&&st.br>=kes;["#mkPlKutP","#mkPlSK"].forEach(q=>{const e=ov.querySelector(q);if(e)e.style.display=z?"":"none"})};if(iKut){zad();ov.querySelector("#mkPlBr").addEventListener("input",zad);
    ov.querySelector("#mkPlK").onclick=()=>{rd();mkPakLabDlg(t,f,"kutija",1)};
    ov.querySelector("#mkPlSK").onclick=()=>{rd();if(t.sel&&!mkSelBojaGet(f)){alert("Izaberite BOJU markica pre štampe labele.");return}mkLabStampaj([mkPakLabHtml(t,f,"kesa",st.br,st.datum),mkPakLabHtml(t,f,"kutija",1,st.datum)],p.kr+" kesa "+st.br+" + kutija "+(f.ime||""))}}ov.querySelector("#mkPlZat").onclick=mkDlgZatvori;crt();
  ov.querySelector("#mkPlSt").onclick=()=>{rd();if(t.sel&&!mkSelBojaGet(f)){alert("Izaberite BOJU markica pre štampe labele.");return}const r=mkPakRaspon(t,f,vrsta,st.br);mkLabStampaj([mkPakLabHtml(t,f,vrsta,st.br,st.datum)],p.kr+" "+vrsta+" "+st.br+" "+r.od+"-"+r.do_+" "+(f.ime||""))}}

/* ===== 24.12.2026 Vladimir: DUPLIKATI OVACA – cela porudžbina (fajl) ide u JEDNU kesu.
   Labela kese (60×40, isti izgled kao ovce): OVCE DUPLIKATI, naručilac, broj duplikata, QR; spisak svih brojeva na A4 papiru u kesi. */
const MK_DUP={ovce_duplikati:{kr:"OVCE",pod:"DUPLIKATI"}};
const mkDupNar=f=>{let n=String(f.nar||f.narucilac||f.ime||"").replace(/\.(xls|xlsx|csv|txt)$/i,"").replace(/ovce|duplikati?|_dupl\w*/ig," ").replace(/[_]+/g," ").replace(/\s+/g," ").trim();return n||"?"};
function mkDupHtml(t,f){if(!MK_DUP[t&&t.id])return"";const b=f.brojevi||[],n=b.length,d=Math.min(n,Math.max(0,num(f.stampanoDo)));
  return '<div style="margin:8px 10px 0;border:3px solid #166534;border-radius:12px;padding:8px 14px;background:#f0fdf4;display:flex;gap:16px;align-items:center;flex-wrap:wrap">'
   +'<b style="font-size:1.25rem;color:#166534">🛍 Cela porudžbina u jednu kesu</b><span style="font-size:1.2rem">'+esc(mkDupNar(f))+' · <b>'+mkBr(n)+'</b> duplikata · odštampano '+mkBr(d)+'</span>'
   +'<span style="margin-left:auto;display:flex;gap:8px"><button type="button" class="btn" data-dup-lab="'+esc(f.id)+'" style="font-weight:800">🏷 Labela kese</button><button type="button" class="btn" data-dup-sp="'+esc(f.id)+'" style="font-weight:800">📄 Spisak za kesu (A4)</button></span></div>'}
function mkDupVezi(el){el.querySelectorAll("[data-dup-lab]").forEach(b=>b.onclick=()=>{const f=(S.mk.fajlovi||[]).find(x=>x.id===b.dataset.dupLab);if(f)mkDupLabDlg(mkT(f.tip),f)});
  el.querySelectorAll("[data-dup-sp]").forEach(b=>b.onclick=()=>{const f=(S.mk.fajlovi||[]).find(x=>x.id===b.dataset.dupSp);if(f)mkDupSpisak(mkT(f.tip),f,mkDupNar(f),mkDatT(new Date().toISOString()))})}
function mkDupLabHtml(t,f,nar,datum){const p=MK_DUP[t.id],n=(f.brojevi||[]).length;
  /* Vladimir 24.12.2026: OVCE DUPLIKATI · KOMADA n · 1 KESA · dole naziv i telefon (bitan je samo ukupan broj odštampanih) */
  const qr=["GREENLAB",p.kr+" "+p.pod,"KOMADA",n,mkAscii(nar),mkAscii(datum)].join(";");
  return '<div class="lab" style="width:60mm;height:40mm;box-sizing:border-box;padding:1.5mm 2.5mm;font-family:Arial,sans-serif;color:#000;background:#fff;display:flex;flex-direction:column;justify-content:flex-start;overflow:hidden">'
   +'<div style="display:flex;gap:2mm;align-items:flex-start"><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:.6mm">'
   +'<div style="white-space:nowrap"><span style="font-size:5.2mm;font-weight:900">'+esc(p.kr)+'</span> <span style="font-size:2.6mm;font-weight:700">'+esc(p.pod)+'</span></div>'
   +'<div style="font-size:'+(nar.length<=12?4:nar.length<=16?3.3:2.7)+'mm;font-weight:900;white-space:nowrap;overflow:hidden;margin-top:.8mm">'+esc(nar)+'</div></div>' /* Vladimir: i ime klijenta ko je naručio */
   +'<div class="qr" data-kod="'+esc(qr)+'" style="width:20.5mm;height:20.5mm;flex:none"></div></div>'
   +'<div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:1mm;line-height:1"><span style="white-space:nowrap"><span style="font-size:2.8mm;font-weight:700">KOMADA </span><span style="font-size:6mm;font-weight:900">'+n+'</span></span><span style="font-size:3.6mm;font-weight:900;white-space:nowrap">1 KESA</span></div>'
   +'<div style="margin-top:auto"></div>'+mkLabDno("",datum)+'</div>'}
function mkDupLabDlg(t,f,auto){const st={nar:mkDupNar(f),datum:mkDatT(new Date().toISOString())};
  const telo=(auto?'<div style="font-size:1.4rem;font-weight:900;color:#166534;margin:10px 0">✓ PORUDŽBINA JE ODŠTAMPANA – sve u jednu kesu, zalepite labelu i stavite spisak</div>':'')
   +'<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end;margin:10px 0"><label>Naručilac<br><input id="mkDlNar" value="'+esc(st.nar)+'" style="width:260px;font-size:1.1rem"></label><label>Datum<br><input id="mkDlDat" value="'+esc(st.datum)+'" style="width:130px;font-size:1.1rem"></label><span style="color:#555">60×40 mm · '+mkBr((f.brojevi||[]).length)+' kom · '+esc(f.ime||"")+' · naručilac ide u QR i na spisak</span></div>'
   +'<div id="mkDlPrev" style="background:#eee;padding:14px;border-radius:10px;margin:8px 0"></div>'
   +'<div style="display:flex;gap:10px;margin-top:10px;flex-wrap:wrap"><button type="button" class="btn pri" id="mkDlSt" style="font-size:1.2rem;font-weight:800">🖨 Štampaj labelu</button><button type="button" class="btn" id="mkDlSp" style="font-size:1.2rem;font-weight:800">📄 Spisak za kesu (A4)</button><button type="button" class="btn" id="mkDlZat">Zatvori</button></div>';
  const ov=mkDlg("🏷 Labela kese · Ovce duplikati","#166534",telo);
  const crt=()=>{const pv=ov.querySelector("#mkDlPrev");pv.innerHTML='<div style="display:inline-block;border:1px dashed #999;zoom:2">'+mkDupLabHtml(t,f,st.nar,st.datum)+'</div>';mkHidBarkod(pv)};
  const rd=()=>{st.nar=ov.querySelector("#mkDlNar").value.trim()||"?";st.datum=ov.querySelector("#mkDlDat").value||st.datum;crt()};
  ov.querySelectorAll("#mkDlNar,#mkDlDat").forEach(i=>i.oninput=rd);ov.querySelector("#mkDlZat").onclick=mkDlgZatvori;crt();
  ov.querySelector("#mkDlSt").onclick=()=>{rd();mkLabStampaj([mkDupLabHtml(t,f,st.nar,st.datum)],"duplikati "+st.nar+" "+(f.brojevi||[]).length+" "+(f.ime||""))};
  ov.querySelector("#mkDlSp").onclick=()=>{rd();mkDupSpisak(t,f,st.nar,st.datum)}}
/* ===== 24.12.2026 Vladimir: DUPLIKATI GOVEDA – štampaju se iz baze, u jednom fajlu ima više klijenata.
   Za svakog klijenta jedna kesa i labela: GOVEDA DUPLIKATI, naziv klijenta, KOMADA n (markica). Podaci iz f.vlasnici (od = redni broj prve markice klijenta, n = komada). */
const MK_GDUP={goveda_duplikati:{kr:"GOVEDA",pod:"DUPLIKATI"}};
function mkGdupStanje(t,f){if(!MK_GDUP[t&&t.id])return null;const V=(f.vlasnici||[]).filter(v=>v&&v.n>0),n=(f.brojevi||[]).length,d=Math.min(n,Math.max(0,num(f.stampanoDo))),kb=mkKb(t);
  let j=V.findIndex(v=>d<v.od-1+v.n);if(j<0)j=V.length-1;const v=V[j]||null,u=v?Math.max(0,d-(v.od-1)):0;
  const kraj=v?v.od-1+v.n:0,deli=v&&d<n&&kraj>d&&kraj<Math.min(n,d+kb)?kraj:0;return{V,n,d,kb,j,v,u,deli}}
function mkGdupHtml(t,f){const s=mkGdupStanje(t,f);if(!s)return"";
  if(!s.V.length)return '<div style="margin:8px 10px 0;border:3px solid #1d4ed8;border-radius:12px;padding:8px 14px;background:#eff6ff;font-size:1.15rem">👤 Ovaj fajl nema spisak klijenata – labela se pravi ručno (🏷 Labela klijenta).<span style="margin-left:12px"><button type="button" class="btn" data-gdup-lab="'+esc(f.id)+'" style="font-weight:800">🏷 Labela klijenta</button></span></div>';
  const P=i=>esc(mkBrPrik(t,(f.brojevi||[])[i]||"")),V=s.V,v=s.v;
  return '<div style="margin:8px 10px 0;border:3px solid #1d4ed8;border-radius:12px;padding:8px 14px;background:#eff6ff;display:flex;gap:16px;align-items:center;flex-wrap:wrap">'
   +'<b style="font-size:1.25rem;color:#1d4ed8">👤 Klijent '+(s.j+1)+' od '+V.length+'</b><span style="font-size:1.25rem;font-weight:900">'+esc(v.klijent)+'</span><span style="font-size:1.2rem"><b>'+s.u+'</b> / '+v.n+' kom</span>'
   +'<div style="width:160px;height:12px;border:1px solid #1d4ed8;border-radius:6px;background:#fff;overflow:hidden"><div style="height:100%;width:'+Math.round(s.u/v.n*100)+'%;background:#1d4ed8"></div></div>'
   +'<span style="margin-left:auto;display:flex;gap:8px"><button type="button" class="btn" data-gdup-lab="'+esc(f.id)+'" style="font-weight:800">🏷 Labela klijenta</button><button type="button" class="btn" data-gdup-sve="'+esc(f.id)+'" style="font-weight:800">🏷 Sve labele ('+V.length+')</button></span>'
   +(s.deli?'<div style="flex-basis:100%;font-size:1.25rem;font-weight:900;color:#b35c00">✂ OVAJ KALUP DELI KLIJENTE: '+P(s.d)+(s.deli-1>s.d?' – '+P(s.deli-1):'')+' → '+esc(v.klijent)+' · '+P(s.deli)+(Math.min(s.n,s.d+s.kb)-1>s.deli?' – '+P(Math.min(s.n,s.d+s.kb)-1):'')+' → '+esc((V[s.j+1]||{}).klijent||"sledeći")+'</div>':'')+'</div>'}
function mkGdupVezi(el){const F=id=>(S.mk.fajlovi||[]).find(x=>x.id===id);
  el.querySelectorAll("[data-gdup-lab]").forEach(b=>b.onclick=()=>{const f=F(b.dataset.gdupLab);if(f){const t=mkT(f.tip),s=mkGdupStanje(t,f);mkGdupLabDlg(t,f,s?s.j:0)}});
  el.querySelectorAll("[data-gdup-sve]").forEach(b=>b.onclick=()=>{const f=F(b.dataset.gdupSve);if(!f)return;const t=mkT(f.tip),s=mkGdupStanje(t,f),dt=mkDatT(new Date().toISOString());if(!s||!s.V.length)return;
    if(!confirm("Štampati "+s.V.length+" labela (po jedna za svakog klijenta)?"))return;mkLabStampaj(s.V.map(v=>mkGdupLabHtml(t,v.klijent,v.n,dt)),"goveda duplikati sve labele "+s.V.length+" "+(f.ime||""))})}
function mkGdupLabHtml(t,nar,n,datum){const p=MK_GDUP[t.id]||{kr:"GOVEDA",pod:"DUPLIKATI"};nar=String(nar||"?");
  const qr=["GREENLAB",p.kr+" "+p.pod,"KOMADA",n,mkAscii(nar),mkAscii(datum)].join(";");
  return '<div class="lab" style="width:60mm;height:40mm;box-sizing:border-box;padding:1.5mm 2.5mm;font-family:Arial,sans-serif;color:#000;background:#fff;display:flex;flex-direction:column;justify-content:flex-start;overflow:hidden">'
   +'<div style="display:flex;gap:2mm;align-items:flex-start"><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:.6mm">'
   +'<div style="white-space:nowrap"><span style="font-size:4.1mm;font-weight:900">'+esc(p.kr)+'</span> <span style="font-size:2.1mm;font-weight:700">'+esc(p.pod)+'</span></div>'
   +'<div style="font-size:'+(nar.length<=12?3.8:nar.length<=16?3.1:nar.length<=22?2.5:2.1)+'mm;font-weight:900;line-height:1.15;max-height:9mm;overflow:hidden;margin-top:.8mm;word-break:break-word">'+esc(nar)+'</div></div>'
   +'<div class="qr" data-kod="'+esc(qr)+'" style="width:20.5mm;height:20.5mm;flex:none"></div></div>'
   +'<div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:1mm;line-height:1"><span style="white-space:nowrap"><span style="font-size:2.8mm;font-weight:700">KOMADA </span><span style="font-size:6mm;font-weight:900">'+n+'</span></span><span style="font-size:3.6mm;font-weight:900;white-space:nowrap">1 KESA</span></div>'
   +'<div style="margin-top:auto"></div>'+mkLabDno("",datum)+'</div>'}
function mkGdupLabDlg(t,f,j,auto,J){J=J||[];const s=mkGdupStanje(t,f)||{V:[]},V=s.V,st={j:Math.max(0,Math.min(V.length-1,j||0)),datum:mkDatT(new Date().toISOString())};
  const v0=V[st.j]||{klijent:"",n:(f.brojevi||[]).length};st.nar=v0.klijent;st.n=v0.n;
  const telo=(auto?(J.length>1?'<div style="font-size:1.4rem;font-weight:900;color:#1d4ed8;margin:10px 0">✓ ODŠTAMPANO '+J.length+' KLIJENTA U OVOM KALUPU – svako u svoju kesu: '+J.map(i=>esc(V[i].klijent)+' ('+V[i].n+')').join(", ")+'</div>':'<div style="font-size:1.4rem;font-weight:900;color:#1d4ed8;margin:10px 0">✓ '+esc(st.nar)+' JE ODŠTAMPAN – '+st.n+' kom u jednu kesu, zalepite labelu</div>'):'')
   +'<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end;margin:10px 0">'+(V.length?'<label>Klijent<br><select id="mkGdK" style="font-size:1.1rem;max-width:340px">'+V.map((v,i)=>'<option value="'+i+'"'+(i===st.j?' selected':'')+'>'+(i+1)+'. '+esc(v.klijent)+' ('+v.n+')</option>').join("")+'</select></label>':'')
   +'<label>Naziv na labeli<br><input id="mkGdN" value="'+esc(st.nar)+'" style="width:240px;font-size:1.1rem"></label><label>Komada<br><input id="mkGdKom" type="number" min="1" value="'+st.n+'" style="width:90px;font-size:1.1rem"></label><label>Datum<br><input id="mkGdD" value="'+esc(st.datum)+'" style="width:130px;font-size:1.1rem"></label></div>'
   +'<div id="mkGdPrev" style="background:#eee;padding:14px;border-radius:10px;margin:8px 0"></div>'
   +'<div style="display:flex;gap:10px;margin-top:10px"><button type="button" class="btn pri" id="mkGdSt" style="font-size:1.2rem;font-weight:800">🖨 Štampaj labelu</button>'+(J.length>1?'<button type="button" class="btn pri" id="mkGdSve" style="font-size:1.2rem;font-weight:800">🖨 Štampaj labele za sve ('+J.length+')</button>':'')+'<button type="button" class="btn" id="mkGdZat">Zatvori</button></div>';
  const ov=mkDlg("🏷 Labela klijenta · Goveda duplikati","#1d4ed8",telo);
  const crt=()=>{const pv=ov.querySelector("#mkGdPrev");pv.innerHTML='<div style="display:inline-block;border:1px dashed #999;zoom:2">'+mkGdupLabHtml(t,st.nar,st.n,st.datum)+'</div>';mkHidBarkod(pv)};
  const rd=()=>{st.nar=ov.querySelector("#mkGdN").value.trim()||"?";st.n=Math.max(1,+ov.querySelector("#mkGdKom").value||1);st.datum=ov.querySelector("#mkGdD").value||st.datum;crt()};
  const sk=ov.querySelector("#mkGdK");if(sk)sk.onchange=()=>{const v=V[+sk.value];if(v){ov.querySelector("#mkGdN").value=v.klijent;ov.querySelector("#mkGdKom").value=v.n}rd()};
  ov.querySelectorAll("#mkGdN,#mkGdKom,#mkGdD").forEach(i=>i.oninput=rd);ov.querySelector("#mkGdZat").onclick=mkDlgZatvori;crt();
  ov.querySelector("#mkGdSt").onclick=()=>{rd();mkLabStampaj([mkGdupLabHtml(t,st.nar,st.n,st.datum)],"goveda duplikati "+st.nar+" "+st.n+" "+(f.ime||""))};
  const sv=ov.querySelector("#mkGdSve");if(sv)sv.onclick=()=>{rd();mkLabStampaj(J.map(i=>mkGdupLabHtml(t,V[i].klijent,V[i].n,st.datum)),"goveda duplikati "+J.length+" klijenta "+(f.ime||""))}}
/* A4 spisak brojeva za kesu – običan štampač */
function mkDupSpisak(t,f,nar,datum){const b=f.brojevi||[],p=MK_DUP[t.id]||{kr:"",pod:""};const w=window.open("","mkSpisak","width=820,height=900");if(!w){alert("Prozor za štampu je blokiran – dozvolite iskačuće prozore za ovaj sajt.");return}
  w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Spisak – '+esc(nar)+'</title><style>@page{size:A4;margin:12mm}body{font-family:Arial,sans-serif;margin:0}h1{font-size:20px;margin:0 0 4px}.m{font-size:13px;margin:0 0 10px}.g{display:grid;grid-template-columns:repeat(4,1fr);gap:2px 14px;font-size:14px}.g div{border-bottom:1px solid #ddd;padding:2px 0;white-space:nowrap}.g span{color:#888;font-size:11px;display:inline-block;width:30px}</style></head><body>'
   +'<h1>GREENLAB d.o.o. – '+esc(p.kr+" "+p.pod)+'</h1><div class="m"><b>Za: '+esc(nar)+'</b> · '+b.length+' duplikata · '+esc(datum)+' · fajl: '+esc(f.ime||"")+'<br>'+esc(MK_FIRMA.kontakt)+'</div>'
   +'<div class="g">'+b.map((k,i)=>'<div><span>'+(i+1)+'.</span><b>'+esc(mkBrPrik(t,k))+'</b></div>').join("")+'</div>'
   +'<script>window.onload=function(){setTimeout(function(){window.print()},300)}<\/script></body></html>');w.document.close();
  try{fetch(MK_MOST+"/log",{method:"POST",body:"spisak duplikata "+nar+" "+b.length+" "+(f.ime||"")})}catch(e){}}
