/* Greenlab App – zajednički čitač fajlova i prepoznavanje dokumenata (8.12.2026).
   Sve se radi u pregledaču, besplatno: Excel/CSV (SheetJS), PDF (pdf.js), Word (mammoth),
   slike i skenovi (Tesseract OCR + QR sa fiskalnog računa). Originali se čuvaju u C:\GREENLAB APP
   (File System Access API – Chrome/Edge na računaru). Koriste ga Poslovna baza i Kretanje robe (Lager). */
(function(){
"use strict";
const SRC=(document.currentScript&&document.currentScript.src)||location.href;
const LIB=new URL("../porudzbenica/",SRC).href;
const NAS_PIB=["104414747"];

/* ---------- biblioteke (učitavaju se tek kad zatrebaju) ---------- */
const uc={};
function skripta(src,ime){if(window[ime])return Promise.resolve(window[ime]);if(uc[src])return uc[src];
  return uc[src]=new Promise((ok,ne)=>{const s=document.createElement("script");s.src=src;s.onload=()=>ok(window[ime]);s.onerror=()=>{delete uc[src];ne(new Error("Nije učitana biblioteka "+ime+" (proverite internet)."))};document.head.appendChild(s)})}
const libXlsx=()=>skripta(LIB+"xlsx.full.min.js","XLSX");
const libPdf=()=>skripta(LIB+"pdf.min.js","pdfjsLib").then(p=>{if(!p.GlobalWorkerOptions.workerSrc||!/^https?:/.test(p.GlobalWorkerOptions.workerSrc))p.GlobalWorkerOptions.workerSrc=LIB+"pdf.worker.min.js";return p});
const libWord=()=>skripta("https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js","mammoth");
const libOcr=()=>skripta("https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js","Tesseract");
const libQr=()=>skripta("https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js","jsQR");

/* ---------- tekst ---------- */
const CIR={"А":"A","Б":"B","В":"V","Г":"G","Д":"D","Ђ":"Đ","Е":"E","Ж":"Ž","З":"Z","И":"I","Ј":"J","К":"K","Л":"L","Љ":"LJ","М":"M","Н":"N","Њ":"NJ","О":"O","П":"P","Р":"R","С":"S","Т":"T","Ћ":"Ć","У":"U","Ф":"F","Х":"H","Ц":"C","Ч":"Č","Џ":"DŽ","Ш":"Š"};
function lat(s){return String(s??"").replace(/[\u0400-\u04FF]/g,c=>{const u=c.toUpperCase(),l=CIR[u];if(l===undefined)return c;return c===u?l:l.toLowerCase()})}
/* ključ za poređenje: latinica, velika slova, bez kvačica */
function kljuc(s){return lat(s).toUpperCase().replace(/[ČĆ]/g,"C").replace(/Š/g,"S").replace(/Ž/g,"Z").replace(/Đ/g,"DJ")}
function nazivKljuc(s){return kljuc(s).replace(/[^A-Z0-9]+/g," ").trim()}

/* broj u srpskom ili engleskom zapisu: 1.234.567,89 / 1,234,567.89 / 1234,5 */
function broj(v){if(typeof v==="number")return isFinite(v)?v:null;let s=String(v??"").replace(/[\s\u00a0']/g,"");if(!s)return null;
  const neg=/^-|-$|^\(.*\)$/.test(s);s=s.replace(/[^\d.,]/g,"");if(!/\d/.test(s))return null;
  const lc=s.lastIndexOf(","),ld=s.lastIndexOf("."),nc=(s.match(/,/g)||[]).length,nd=(s.match(/\./g)||[]).length;
  if(lc>-1&&ld>-1){if(lc>ld)s=s.replace(/\./g,"").replace(",",".");else s=s.replace(/,/g,"")}
  else if(lc>-1){s=nc>1?s.replace(/,/g,""):s.replace(",",".")}
  else if(ld>-1){if(nd>1||(s.length-ld-1===3&&ld>0))s=s.replace(/\./g,"")}
  const n=parseFloat(s);return isFinite(n)?(neg?-n:n):null}

/* datum → "GGGG-MM-DD" */
function datumIso(v){if(v instanceof Date&&!isNaN(v))return v.getFullYear()+"-"+String(v.getMonth()+1).padStart(2,"0")+"-"+String(v.getDate()).padStart(2,"0");
  const s=String(v??"");let m=s.match(/(20\d\d)-(\d\d)-(\d\d)/);if(m)return ok(+m[1],+m[2],+m[3]);
  m=s.match(/(\d{1,2})\s?[.\/-]\s?(\d{1,2})\s?[.\/-]\s?(\d{4}|\d{2})(?!\d)/);if(m){let g=+m[3];if(g<100)g+=2000;return ok(g,+m[2],+m[1])}
  return null;
  function ok(g,me,d){return g>=2000&&g<=2100&&me>=1&&me<=12&&d>=1&&d<=31?g+"-"+String(me).padStart(2,"0")+"-"+String(d).padStart(2,"0"):null}}
function sviDatumi(s){const R=[],re=/(\d{1,2})\s?[.\/-]\s?(\d{1,2})\s?[.\/-]\s?(20\d\d|\d\d)(?!\d)|(20\d\d)-(\d\d)-(\d\d)/g;let m;while((m=re.exec(s))){const d=datumIso(m[0]);if(d)R.push(d)}return R}
const fmtD=iso=>iso?iso.slice(8,10)+"."+iso.slice(5,7)+"."+iso.slice(0,4)+".":"";

/* poslednji broj u redu (iznosi su obično na kraju reda) */
function brojeviURedu(l){l=lat(l).replace(/\d{1,2}\s?[.\/]\s?\d{1,2}\s?[.\/]\s?(20)?\d\d\.?(\s+\d{1,2}:\d{2}(:\d{2})?)?/g," ").replace(/\b\d{3}-\d{5,13}-\d{2}\b/g," ").replace(/\b\d{9,}\b/g," ").replace(/\b\d{1,2}:\d{2}(:\d{2})?\b/g," ");
  return (l.match(/-?\(?\d{1,3}(?:[.,\s\u00a0]\d{3})*(?:[.,]\d{1,2})?\)?-?|-?\d+(?:[.,]\d+)?/g)||[]).map(broj).filter(n=>n!==null)}
/* iznos posle oznake: traži red sa oznakom, uzima poslednji iznos u tom redu ili u sledećem */
function poOznaci(redovi,oznake,opt={}){const K=redovi.map(kljuc);
  for(const o of oznake){const re=o instanceof RegExp?o:new RegExp(o);
    for(let i=0;i<K.length;i++){if(!re.test(K[i]))continue;
      const posle=K[i].slice(K[i].search(re)).replace(re,"");
      let n=brojeviURedu(posle).filter(x=>opt.sviBrojevi||!jeGodinaIliProc(x,posle));
      if(!n.length&&i+1<K.length)n=brojeviURedu(K[i+1]).filter(x=>opt.sviBrojevi||!jeGodinaIliProc(x,K[i+1]));
      if(n.length)return opt.prvi?n[0]:n[n.length-1]}}
  return null}
function jeGodinaIliProc(x,l){return (Number.isInteger(x)&&x>=1990&&x<=2100&&!/\d[.,]\d{2}\b/.test(l))||new RegExp("\\b"+x+"\\s?%").test(l)}
function tekstPosle(redovi,oznake){const K=redovi.map(kljuc);for(const o of oznake){const re=new RegExp(o);for(let i=0;i<K.length;i++){const m=K[i].match(re);if(m){const ost=redovi[i].slice(m.index+m[0].length).replace(/^[\s:.\-–#]+/,"").trim();if(ost)return ost;if(i+1<redovi.length&&redovi[i+1].trim())return redovi[i+1].trim()}}}return""}

/* ---------- vrste dokumenata ---------- */
const VRSTE=[
 {id:"ulazni",naziv:"Ulazni račun",folder:"01 ULAZNI RACUNI SEF",grupa:"novac",tip:"dok"},
 {id:"izlazni",naziv:"Izlazna faktura (SEF)",folder:"09 IZLAZNI RACUNI SEF",grupa:"novac",tip:"dok"},
 {id:"fiskalni",naziv:"Fiskalni račun",folder:"02 FISKALNI RACUNI",grupa:"novac",tip:"dok"},
 {id:"izvod_din",naziv:"Izvod – dinarski",folder:"03 IZVODI DINARSKI",grupa:"novac",tip:"izvod"},
 {id:"izvod_dev",naziv:"Izvod – devizni",folder:"04 IZVODI DEVIZNI",grupa:"novac",tip:"izvod"},
 {id:"swift",naziv:"SWIFT potvrda",folder:"05 SWIFT POTVRDE",grupa:"novac",tip:"dok"},
 {id:"predracun",naziv:"Predračun / avans",folder:"06 PREDRACUNI I AVANSI",grupa:"novac",tip:"dok"},
 {id:"jci",naziv:"Uvoz – JCI",folder:"07 UVOZ JCI",grupa:"novac",tip:"dok"},
 {id:"plate",naziv:"Obračun plata",folder:"08 OBRACUN PLATA",grupa:"novac",tip:"dok",mesecno:true},
 {id:"ostalo",naziv:"Ostalo",folder:"99 OSTALO",grupa:"novac",tip:"dok"},
 {id:"kuf",naziv:"KUF",folder:"10 KUF",grupa:"analiza",tip:"tab",mesecno:true},
 {id:"kif",naziv:"KIF",folder:"11 KIF",grupa:"analiza",tip:"tab",mesecno:true},
 {id:"promet_art",naziv:"Promet po artiklima",folder:"12 PROMET PO ARTIKLIMA",grupa:"analiza",tip:"tab",mesecno:true},
 {id:"promet_kl",naziv:"Promet po klijentima",folder:"13 PROMET PO KLIJENTIMA",grupa:"analiza",tip:"tab",mesecno:true},
 {id:"lager",naziv:"Lager lista",folder:"14 LAGER LISTA",grupa:"analiza",tip:"tab"},
 {id:"cenovnik",naziv:"Cenovnik",folder:"15 CENOVNIK",grupa:"analiza",tip:"tab"}];
const VR=Object.fromEntries(VRSTE.map(v=>[v.id,v]));
VR.izvod_din.mesecno=VR.izvod_dev.mesecno=true;
const NEJASNI="90 NEJASNI FAJLOVI";

/* bodovanje: ime fajla jače (+3), sadržaj (+2) */
const PRAV=[
 ["swift",/SWIFT|\bMT ?103\b|:32A:|:59A?:|BENEFICIAR|NALOG ZA (PLACANJE|PRENOS) (U|PREMA) INOSTR|PLACANJE (U|PREMA) INOSTRANSTV|DEVIZNI NALOG/],
 ["izvod",/\bIZVOD\b|IZVOD (BR|BROJ|RACUNA)|STATEMENT OF ACCOUNT|PRETHODNO STANJE|NOVO STANJE/],
 ["fiskalni",/FISKALNI RACUN|PFR (VREME|BROJ)|SUF\.PURS|KRAJ FISKALNOG|ESIR (BROJ|VREME)/],
 ["predracun",/PREDRACUN|PROFAKTUR|PROFORMA|PRO FORMA|AVANSN[AIOU]/],
 ["jci",/JEDINSTVENA CARINSKA|\bJCI\b|CARINSK[AE] DEKLARACIJ|DEKLARACIJA ZA (UVOZ|STAVLJANJE)/],
 ["kuf",/KNJIGA (PRIMLJENIH|ULAZNIH)|\bKUF\b|EVIDENCIJA PRIMLJENIH|PRIMLJENIH RACUNA/],
 ["kif",/KNJIGA (IZDATIH|IZLAZNIH)|\bKIF\b|EVIDENCIJA IZDATIH|IZDATIH RACUNA/],
 ["lager",/LAGER|STANJE ZALIHA|STANJE ROBE|STANJE MAGACINA|POPISN/],
 ["cenovnik",/CENOVNIK|CJENIK|PRICE ?LIST/],
 ["promet_kl",/PO (KUPCIMA|KUPCU|PARTNERIMA|PARTNERU|KOMITENTIMA|KLIJENTIMA)|PROMET (KUPACA|PARTNERA|KLIJENATA)|PRODAJA PO (KUPC|PARTNER|KLIJENT)/],
 ["promet_art",/PO ARTIKLIMA|PROMET ARTIKALA|PRODAJA PO ARTIKL|PROMET PO ROBI|PO PROIZVODIMA/],
 ["plate",/OBRACUN (ZARADA|PLATA)|REKAPITULACIJA (ZARADA|OBRACUNA)|PLATNI LISTIC|BRUTO 2|PLATE|ZARADE/],
 ["ulazni",/\bFAKTURA\b|\bRACUN\b|RACUN BR|BROJ RACUNA|BROJ FAKTURE|INVOICE|SISTEM E-?FAKTURA|SEF/]];

function prepoznaj(ime,tekst,jeTabela,qr){const I=kljuc(ime),T=kljuc(String(tekst||"").slice(0,6000)),B={};
  PRAV.forEach(([id,re])=>{let b=0;if(re.test(I))b+=3;if(re.test(T))b+=2;if(b)B[id]=b});
  if((qr||[]).some(q=>/suf\.purs\.gov\.rs/i.test(q)))B.fiskalni=(B.fiskalni||0)+5;
  if(B.izvod&&B.swift&&!/SWIFT|MT ?103|:32A:/.test(I+T))delete B.swift;
  if(B.izvod&&/IZVOD\s*(BR|RACUNA)|BROJ IZVODA|IZVOD BROJ/.test(T)){B.izvod+=4;delete B.ulazni} /* 11.12.2026: NLB izvodi */
  if(B.ulazni&&(B.plate||B.fiskalni||B.predracun||B.jci||B.swift||B.kuf||B.kif))delete B.ulazni;   // „račun“ je u skoro svakom dokumentu
  if(B.kuf&&B.kif){if(/KUF|PRIMLJENIH|ULAZNIH/.test(I))delete B.kif;else if(/KIF|IZDATIH|IZLAZNIH/.test(I))delete B.kuf}
  if(B.promet_art&&B.promet_kl){if(/ARTIK/.test(I))delete B.promet_kl;else if(/KUP|PARTNER|KLIJENT|KOMITENT/.test(I))delete B.promet_art}
  if(!jeTabela){["kuf","kif","lager","cenovnik","promet_kl","promet_art"].forEach(k=>{if(B[k])B[k]-=1})}
  const L=Object.entries(B).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
  if(!L.length)return{vrsta:"",sigurno:false,razlog:"Ne prepoznajem vrstu dokumenta."};
  let v=L[0][0];const sig=!(L[1]&&L[1][1]===L[0][1]);
  if(v==="izvod")v=jeDevizno(I+" "+T)?"izvod_dev":"izvod_din";
  return{vrsta:v,sigurno:sig,razlog:sig?"":"Moglo bi biti: "+L.slice(0,2).map(x=>(VR[x[0]]||{naziv:x[0]}).naziv).join(" ili ")+"."}}
function jeDevizno(K){if(/DEVIZN|FOREIGN CURRENCY|DEVIZNOG RACUNA|SALDO\s+U\s+VALUTI|KONTO:?\s*\d{6}|OPSTI DEVIZNI|00-701-0041161/.test(K))return true;const d=(K.match(/\b(EUR|USD|CHF|GBP)\b/g)||[]).length,r=(K.match(/\b(RSD|DIN)\b/g)||[]).length;return d>r&&d>2}

/* ---------- čitanje fajla ---------- */
const EXT=ime=>(String(ime).match(/\.([a-z0-9]+)$/i)||["",""])[1].toLowerCase();
async function procitaj(file,napredak){const ext=EXT(file.name),n=napredak||(()=>{});
  const R={ime:file.name,ext,velicina:file.size,tekst:"",listovi:[],qr:[],skenirano:false,greska:""};
  try{
   if(["xlsx","xls","xlsm","ods","csv"].includes(ext)){n("Čitam tabelu…");const X=await libXlsx();
     const wb=X.read(await file.arrayBuffer(),{type:"array",cellDates:true,codepage:65001});
     wb.SheetNames.forEach(sn=>{const rows=X.utils.sheet_to_json(wb.Sheets[sn],{header:1,raw:true,defval:""}).map(r=>r.map(c=>c instanceof Date?fmtD(datumIso(c)):c));
       if(rows.some(r=>r.some(c=>c!=="")))R.listovi.push({ime:sn,redovi:rows})});
     R.tekst=R.listovi.map(l=>l.redovi.map(r=>r.join(" ")).join("\n")).join("\n")}
   else if(ext==="pdf"){n("Čitam PDF…");const P=await libPdf();const doc=await P.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;
     const redovi=[],tx=[];
     for(let p=1;p<=doc.numPages;p++){const pg=await doc.getPage(p);const tc=await pg.getTextContent();const r=pdfRedovi(tc.items);redovi.push(...r);tx.push(r.map(x=>x.join("  ")).join("\n"))}
     R.tekst=tx.join("\n");if(redovi.length)R.listovi.push({ime:"PDF",redovi});
     if(R.tekst.replace(/\s/g,"").length<40){R.skenirano=true;R.listovi=[];
       for(let p=1;p<=Math.min(doc.numPages,4);p++){n("Sken – strana "+p+" od "+Math.min(doc.numPages,4)+"…");const pg=await doc.getPage(p);const vp=pg.getViewport({scale:2.2});const c=document.createElement("canvas");c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext("2d"),viewport:vp}).promise;
         const q=await citajQr(c);if(q)R.qr.push(q);R.tekst+=(await ocr(c,n))+"\n"}}}
   else if(ext==="docx"){n("Čitam Word…");const M=await libWord();R.tekst=(await M.extractRawText({arrayBuffer:await file.arrayBuffer()})).value||""}
   else if(["txt","xml","mt103","fin"].includes(ext)){R.tekst=await file.text()}
   else if(["jpg","jpeg","png","webp","bmp","gif"].includes(ext)||/^image\//.test(file.type)){R.skenirano=true;n("Čitam sliku…");
     const c=await slikaUCanvas(file);const q=await citajQr(c);if(q)R.qr.push(q);R.tekst=await ocr(c,n)}
   else if(ext==="doc")R.greska="Stari Word format (.doc) – sačuvajte ga kao .docx ili PDF.";
   else if(["heic","heif"].includes(ext))R.greska="Format slike HEIC (iPhone) pregledač ne čita – pošaljite kao JPG.";
   else R.greska="Ovu vrstu fajla (."+ext+") program ne čita.";
  }catch(e){console.error(e);R.greska="Fajl nije pročitan: "+(e&&e.message||e)}
  R.tekst=String(R.tekst||"").replace(/\r/g,"");return R}

/* PDF stavke → redovi sa ćelijama (po visini, pa po x; veći razmak = nova ćelija) */
function pdfRedovi(items){const I=items.filter(i=>i.str&&i.str.trim()).map(i=>({s:i.str,x:i.transform[4],y:i.transform[5],w:i.width||i.str.length*4,h:Math.abs(i.transform[3])||8}));
  I.sort((a,b)=>b.y-a.y||a.x-b.x);const L=[];
  I.forEach(i=>{const r=L.find(l=>Math.abs(l.y-i.y)<=Math.max(2,i.h*0.35));if(r)r.it.push(i);else L.push({y:i.y,it:[i]})});
  L.sort((a,b)=>b.y-a.y);
  return L.map(l=>{l.it.sort((a,b)=>a.x-b.x);const c=[];let last=null;
    l.it.forEach(i=>{if(last&&i.x-(last.x+last.w)<Math.max(3,i.h*0.6))c[c.length-1]+=(i.x-(last.x+last.w)>0.8?" ":"")+i.s;else c.push(i.s);last=i});
    return c.map(s=>s.trim()).filter(Boolean)})}

async function slikaUCanvas(file){let bm;try{bm=await createImageBitmap(file,{imageOrientation:"from-image"})}catch(e){bm=await new Promise((ok,ne)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>ne(new Error("Slika nije pročitana."));im.src=URL.createObjectURL(file)})}
  const W=bm.width,H=bm.height,k=Math.min(1,2400/Math.max(W,H));const c=document.createElement("canvas");c.width=Math.round(W*k);c.height=Math.round(H*k);c.getContext("2d").drawImage(bm,0,0,c.width,c.height);return c}
async function citajQr(c){try{const Q=await libQr();const pok=[c];if(Math.max(c.width,c.height)>1400){const m=document.createElement("canvas"),k=1200/Math.max(c.width,c.height);m.width=c.width*k;m.height=c.height*k;m.getContext("2d").drawImage(c,0,0,m.width,m.height);pok.push(m)}
  for(const x of pok){const d=x.getContext("2d").getImageData(0,0,x.width,x.height);const r=Q(d.data,x.width,x.height,{inversionAttempts:"attemptBoth"});if(r&&r.data)return r.data}}catch(e){}return""}
let _ocrW=null;
async function ocr(c,n){const T=await libOcr();n&&n("Prepoznajem slova (prvi put traje duže)…");
  if(!_ocrW)_ocrW=T.createWorker(["srp_latn","srp","eng"],1,{logger:m=>{if(n&&m.status==="recognizing text")n("Prepoznajem slova… "+Math.round((m.progress||0)*100)+"%")}});
  const w=await _ocrW;const r=await w.recognize(c);return (r&&r.data&&r.data.text)||""}

/* QR sa fiskalnog računa (suf.purs.gov.rs/v/?vl=…): iznos i vreme se čitaju tačno, bez OCR-a */
function fiskalQr(url){try{const u=new URL(url);if(!/suf\.purs\.gov\.rs/i.test(u.hostname))return null;const vl=u.searchParams.get("vl");if(!vl)return null;
  const b=Uint8Array.from(atob(vl.replace(/ /g,"+").replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));if(b.length<44)return null;
  const dv=new DataView(b.buffer);const asc=(o,l)=>String.fromCharCode(...b.slice(o,o+l));
  const req=asc(1,8),sig=asc(9,8),tot=dv.getUint32(17,true),tt=dv.getUint32(21,true);
  const iznos=Number(dv.getBigUint64(25,true))/10000,ms=Number(dv.getBigUint64(33,false)),inv=b[41],tr=b[42];
  const d=new Date(ms);if(!(iznos>0&&iznos<1e9)||isNaN(d)||d.getFullYear()<2020||d.getFullYear()>2100)return null;
  return{broj:req+"-"+sig+"-"+tot,iznos,datum:datumIso(d),vreme:d.toTimeString().slice(0,5),povracaj:tr===1,vrstaRacuna:["Promet","Predračun","Kopija","Obuka","Avans"][inv]||"",url}}catch(e){return null}}

/* ---------- izdvajanje podataka ---------- */
const OZ={
 iznos:["UKUPAN IZNOS ZA PLACANJE","IZNOS ZA PLACANJE","UKUPNO ZA PLACANJE","ZA UPLATU","ZA PLACANJE","UKUPNO SA PDV","UKUPAN IZNOS SA PDV","UKUPNA VREDNOST SA PDV","UKUPAN IZNOS","UKUPNO","TOTAL AMOUNT","AMOUNT DUE","\\bTOTAL\\b","\\bIZNOS\\b","AMOUNT"],
 pdv:["UKUPAN IZNOS PDV","UKUPAN PDV","UKUPNO PDV","IZNOS PDV","PDV UKUPNO","UKUPAN IZNOS POREZA","IZNOS POREZA","OBRACUNATI PDV","\\bPDV\\b","\\bVAT\\b"],
 osn:["UKUPNA OSNOVICA","OSNOVICA ZA PDV","UKUPNO BEZ PDV","IZNOS BEZ PDV","VREDNOST BEZ PDV","\\bOSNOVICA\\b","NETO IZNOS"],
 broj:["BROJ RACUNA","BROJ FAKTURE","RACUN BROJ","FAKTURA BROJ","RACUN BR\\.?","FAKTURA BR\\.?","BR\\. RACUNA","BR\\. FAKTURE","PREDRACUN BROJ","PREDRACUN BR\\.?","PROFAKTURA BR\\.?","INVOICE NO\\.?","INVOICE NUMBER","PFR BROJ RACUNA","BROJ DOKUMENTA","\\bBROJ\\b"],
 datum:["DATUM PROMETA","DATUM IZDAVANJA","DATUM RACUNA","DATUM FAKTURE","DATUM DOKUMENTA","PFR VREME","DATUM IZVODA","NA DAN","ZA DAN","\\bDATUM\\b","\\bDATE\\b"]};
const FIRMA=/\b(D\.?\s?O\.?\s?O\.?|A\.?\s?D\.?|DOOEL|PR\b|S\.?Z\.?R\.?|S\.?T\.?R\.?|Z\.?Z\.?|GMBH|LTD|LLC|INC|S\.?R\.?O\.?|B\.?V\.?|SAS|SRL|S\.?P\.?A\.?|KFT)\b/;
const MI=/GREENLAB|GREEN LAB/;

function pibovi(redovi){const R=[];redovi.forEach((l,i)=>{const K=kljuc(l);let m;const re=/(?:PIB|VAT|PORESKI IDENTIFIKACIONI BROJ)[^0-9]{0,15}(\d{9})(?!\d)/g;while((m=re.exec(K)))R.push({pib:m[1],i});
  if(/^\s*\d{9}\s*$/.test(K))R.push({pib:K.trim(),i,golo:true})});return R.filter(x=>!NAS_PIB.includes(x.pib))}

/* 11.12.2026: NLB izvodi – brojevi u formatu 207,875.22; vrednost stoji u redu ispod/iznad oznake.
   Prihvata se samo ako važi: prethodno − duguje + potražuje = novo (±0,05). */
function nlbIzvod(redovi,K,F,vrsta){const N=l=>(String(l||"").match(/-?\d{1,3}(?:,\d{3})*\.\d{2}(?!\d)/g)||[]).map(x=>+x.replace(/,/g,""));
  const nadji=re=>K.findIndex(l=>re.test(l)),slaze=(p,d,q,n)=>p!=null&&d!=null&&q!=null&&n!=null&&Math.abs(p-d+q-n)<0.05;
  const R={};
  let i=nadji(/PRETHODNI SALDO U VALUTI/);
  if(i>=0){ /* devizni NLB */
    const blizu=k=>{if(k<0)return null;for(const d of[0,-1,1,-2]){const n=N(redovi[k+d]);if(n.length===1&&!(d!==0&&/SALDO/.test(K[k+d]||"")))return n[0]}return null};
    R.prethodno=blizu(i);R.novo=blizu(nadji(/NOVI SALDO U VALUTI/));
    /* 12.12.2026: „Promet“ = 4 kolone (din. teret, valuta teret, din. korist, valuta korist), često po jedna u redu */
    const p=K.findIndex(l=>/^PROMET\b/.test(l)||/(^|\s)PROMET(\s|$)/.test(l)&&N(l).length>=1);
    if(p>=0){const x=[];for(let k=p;k<Math.min(redovi.length,p+6)&&x.length<4;k++){if(k>p&&/SALDO/.test(K[k]))break;x.push(...N(redovi[k]))}
      const dev=/VALUTA:?\s*\d{3}\s+(EUR|USD|CHF|GBP)/.test(K.join(" "));
      const prob=x.length>=4?(dev?[[1,3],[0,2]]:[[0,2],[1,3]]):x.length>=2?[[0,1]]:[];
      for(const[di,qi] of prob){if(R.prethodno==null||R.novo==null||Math.abs(R.prethodno-x[di]+x[qi]-R.novo)<0.05){R.duguje=x[di];R.potrazuje=x[qi];break}}}
    else if(R.prethodno!=null&&R.prethodno===R.novo){R.duguje=0;R.potrazuje=0}
    const v=(K.join(" ").match(/VALUTA:?\s*\d{3}\s+([A-Z]{3})/)||[])[1];if(v)R.valuta=v;
    const bi=(K.join(" ").match(/BROJ IZVODA:?\s*(\d{1,4})/)||[])[1];if(bi)R.broj=bi}
  else{ /* dinarski NLB */
    i=nadji(/PRETHODNO STANJE/);
    if(i>=0){const S=[];for(let k=Math.max(0,i-4);k<Math.min(redovi.length,i+6);k++)S.push(...N(redovi[k]));
      const ok=(p,d,q,n)=>Math.abs(p-d+q-n)<0.05&&(p||n||d||q);
      for(let k=0;k+3<S.length&&R.novo==null;k++){const[x,y,z,t]=S.slice(k,k+4);
        if(ok(x,y,z,t)){R.prethodno=x;R.duguje=y;R.potrazuje=z;R.novo=t}        /* pregledač: prethodno duguje potražuje novo */
        else if(ok(y,z,t,x)){R.novo=x;R.prethodno=y;R.duguje=z;R.potrazuje=t}}  /* raspored: novo, pa prethodno duguje potražuje */
      /* dan samo sa uplatama ili samo sa isplatama – prazna kolona se ne štampa */
      for(let k=0;k+2<S.length&&R.novo==null;k++){const[x,y,z]=S.slice(k,k+3);
        if(ok(x,0,y,z))Object.assign(R,{prethodno:x,duguje:0,potrazuje:y,novo:z});else if(ok(x,y,0,z))Object.assign(R,{prethodno:x,duguje:y,potrazuje:0,novo:z});
        else if(ok(y,0,z,x))Object.assign(R,{novo:x,prethodno:y,duguje:0,potrazuje:z});else if(ok(y,z,0,x))Object.assign(R,{novo:x,prethodno:y,duguje:z,potrazuje:0})}
      if(R.novo==null){const u=K.findIndex(l=>/UKUPNO DINARA/.test(l)),c=u>=0?N(redovi[u]):[];
        if(c.length>=2)for(const x of S)for(const t of S)if(x!==t&&ok(x,c[0],c[1],t)&&R.novo==null){R.prethodno=x;R.duguje=c[0];R.potrazuje=c[1];R.novo=t}}}}
  if(R.novo==null&&R.prethodno!=null&&R.duguje!=null&&R.potrazuje!=null)R.novo=Math.round((R.prethodno-R.duguje+R.potrazuje)*100)/100;
  if(R.duguje==null&&R.prethodno!=null&&R.novo!=null&&R.prethodno===R.novo){R.duguje=0;R.potrazuje=0}
  if(slaze(R.prethodno,R.duguje,R.potrazuje,R.novo)){Object.assign(F,R);F.partner="NLB Komercijalna banka";return true}
  return false}
function izdvoji(vrsta,R){const redovi=R.tekst.split("\n").map(s=>s.trim()).filter(Boolean),K=redovi.map(kljuc),F={};
  const v=VR[vrsta]||{tip:"dok"};
  if(v.tip==="tab")return izdvojiTabelu(vrsta,R);
  if(v.tip==="izvod"){
    const mb=K.join("\n").match(/IZVOD[A-Z ]{0,20}(?:BR(?:OJ)?\.?|NO\.?|#)?\s*[:.]?\s*(\d{1,4})\b/);if(mb)F.broj=mb[1];
    F.datum=datumOznaka(redovi,["NA DAN","ZA DAN","DATUM IZVODA","STANJE NA DAN","\\bDATUM\\b"])||sviDatumi(R.tekst)[0]||null;
    F.prethodno=poOznaci(redovi,["PRETHODNO STANJE","POCETNO STANJE","STARO STANJE","OPENING BALANCE","PREDHODNO STANJE"]);
    F.novo=poOznaci(redovi,["NOVO STANJE","KONACNO STANJE","ZAVRSNO STANJE","STANJE NA KRAJU","CLOSING BALANCE","SALDO NA KRAJU"]);
    F.duguje=poOznaci(redovi,["UKUPNO DUGUJE","UKUPNE ISPLATE","UKUPNO NA TERET","PROMET DUGUJE","UKUPNO ZADUZENJE","\\bDUGUJE\\b"]);
    F.potrazuje=poOznaci(redovi,["UKUPNO POTRAZUJE","UKUPNE UPLATE","UKUPNO U KORIST","PROMET POTRAZUJE","UKUPNO ODOBRENJE","\\bPOTRAZUJE\\b"]);
    F.valuta=vrsta==="izvod_dev"?valutaIz(K.join(" "),"EUR"):"RSD";
    F.partner=/NLB/.test(K.join(" "))?"NLB Komercijalna banka":(redovi.find(l=>/BANKA|BANK\b/.test(kljuc(l)))||"").slice(0,60);
    /* 12.12.2026: novi NLB dinarski izvod – „Staro stanje / Promet / Novo stanje“, iznosi kao =298.156,89 (redom: na teret, u korist, staro, novo – provereno nizom 269–282) */
    const novi=(()=>{const si=K.findIndex(l=>/STARO STANJE/.test(l));if(si<0||!K.some(l=>/NOVO STANJE/.test(l)))return false;F.prethodno=F.novo=F.duguje=F.potrazuje=null;
      const A=[];for(let k=si;k<Math.min(redovi.length,si+30)&&A.length<4;k++)(redovi[k].match(/=\s*-?\d{1,3}(?:\.\d{3})*,\d{2}/g)||[]).forEach(x=>{if(A.length<4)A.push(+x.replace(/[=\s.]/g,"").replace(",","."))});
      const am=l=>(String(l||"").match(/=\s*-?\d{1,3}(?:\.\d{3})*,\d{2}/g)||[]).map(x=>+x.replace(/[=\s.]/g,"").replace(",","."));
      const ok=(p,d,q,n)=>Math.abs(p-d+q-n)<0.05;
      /* pregledač (pdf.js): „Staro stanje: =x“ / „Promet: =d =q“ / „Novo stanje: =n“ u istom redu */
      {const rs=am(redovi[si]),rp=am(redovi[K.findIndex(l=>/^PROMET:/.test(l))]),rn=am(redovi[K.findIndex(l=>/^NOVO STANJE/.test(l))]);
       if(rs.length===1&&rp.length===2&&rn.length===1&&ok(rs[0],rp[0],rp[1],rn[0])){F.prethodno=rs[0];F.duguje=rp[0];F.potrazuje=rp[1];F.novo=rn[0];A.length=0}}
      const bm=K.join("\n").match(/BROJ IZVODA:?\s*(\d{1,4})/);if(bm)F.broj=bm[1];const dz=K.join("\n").match(/DATUM IZVODA:?\s*(\d{2})\.(\d{2})\.(\d{2,4})/);if(dz)F.datum=(dz[3].length===2?"20"+dz[3]:dz[3])+"-"+dz[2]+"-"+dz[1];
      if(F.novo==null&&A.length<4)return false;
      const P=F.novo!=null?[]:[[2,0,1,3]];for(const[pi,di,qi,ni] of P)if(ok(A[pi],A[di],A[qi],A[ni])){F.prethodno=A[pi];F.duguje=A[di];F.potrazuje=A[qi];F.novo=A[ni];break}
      if(F.novo==null||!ok(F.prethodno,F.duguje,F.potrazuje,F.novo))return false;
      const bi=K.findIndex(l=>/^BROJ IZVODA/.test(l));if(bi>0&&/^\d{1,4}$/.test(redovi[bi-1]))F.broj=redovi[bi-1];
      const dk=K.findIndex(l=>/^DATUM KNJIZENJA/.test(l)),dm=dk>=0&&String(redovi[dk+1]||"").match(/^(\d{2})\.(\d{2})\.(\d{2,4})$/);if(dm)F.datum=(dm[3].length===2?"20"+dm[3]:dm[3])+"-"+dm[2]+"-"+dm[1];
      F.partner="NLB Komercijalna banka";return true})();
    if(!novi&&/NLB/.test(K.join(" "))&&!nlbIzvod(redovi,K,F,vrsta))F.novo=null;
    const nej=[];if(!F.datum)nej.push("datum");if(F.novo==null)nej.push("novo stanje");
    return{polja:F,nejasno:nej}}
  if(vrsta==="swift"){const T=K.join("\n");
    const m=T.match(/:32A:\s*(\d{2})(\d{2})(\d{2})\s*([A-Z]{3})\s*([\d.,]+)/);
    if(m){F.datum=datumIso("20"+m[1]+"-"+m[2]+"-"+m[3]);F.valuta=m[4];F.iznos=broj(m[5])}
    /* 11.12.2026: NLB šalje SWIFT u ISO 20022 obliku (pacs.008): „Interbank Settlement Amount: 11984,“ */
    if(/PACS\.008|INTERBANK SETTLEMENT AMOUNT/.test(T)){const g=re=>{const x=T.match(re);return x?x[1].trim():""};
      const iz=g(/(?:INTERBANK SETTLEMENT|INSTRUCTED) AMOUNT:?\s*([\d.,]+)/);if(iz)F.iznos=broj(iz.replace(/,$/,""));
      const v=g(/INTERBANK SETTLEMENT CURRENCY:?\s*([A-Z]{3})/)||g(/\bCURRENCY:?\s*([A-Z]{3})/);if(v)F.valuta=v;
      const d=g(/INTERBANK SETTLEMENT DATE:?\s*(\d{6})/);if(d)F.datum=datumIso("20"+d.slice(0,2)+"-"+d.slice(2,4)+"-"+d.slice(4,6));
      const pol=re=>{const i=redovi.findIndex(l=>re.test(kljuc(l)));if(i<0)return"";let v=redovi[i].slice(redovi[i].lastIndexOf(":")+1).trim();if(!v&&redovi[i+1]&&!/:/.test(redovi[i+1]))v=redovi[i+1].trim();return v.replace(/\s+/g," ")};
      F.partner=pol(/CREDITOR\s+NAME/).slice(0,70)||F.partner;F.svrha=pol(/REMITTANCE\s+INFORMATION|UNSTRUCTURED/).slice(0,120)||F.svrha;
      const mi=g(/MESSAGE IDENTIFICATION:?\s*(\d{6,})/);if(mi)F.broj=mi}
    if(F.iznos==null)F.iznos=poOznaci(redovi,["IZNOS NALOGA","IZNOS","AMOUNT","INSTRUCTED AMOUNT"]);
    if(!F.valuta)F.valuta=valutaIz(T,"EUR");
    if(!F.datum)F.datum=datumOznaka(redovi,["DATUM VALUTE","VALUE DATE","DATUM IZVRSENJA","DATUM"])||sviDatumi(R.tekst)[0]||null;
    const b=T.match(/:59[AF]?:\s*(?:\/[^\n]*\n)?([^\n]+)/);if(!F.partner)F.partner=b?b[1].trim():tekstPosle(redovi,["KORISNIK PLACANJA","BENEFICIARY CUSTOMER","BENEFICIARY","PRIMALAC","KORISNIK"]).slice(0,70);
    const s=T.match(/:70:\s*([^\n]+)/);if(!F.svrha)F.svrha=s?s[1].trim():tekstPosle(redovi,["SVRHA (PLACANJA|DOZNAKE)","REMITTANCE INFORMATION","DETAILS OF PAYMENT"]).slice(0,120);
    const nej=[];if(F.iznos==null)nej.push("iznos");if(!F.datum)nej.push("datum");if(!F.partner)nej.push("primalac");
    return{polja:F,nejasno:nej}}
  /* računi, predračuni, JCI, fiskalni, ostalo */
  const qf=(R.qr||[]).map(fiskalQr).find(Boolean);
  if(qf){F.datum=qf.datum;F.iznos=qf.povracaj?-qf.iznos:qf.iznos;F.broj=qf.broj;F.valuta="RSD";F.qr=qf.url}
  if(!F.datum)F.datum=datumOznaka(redovi,OZ.datum)||sviDatumi(R.tekst)[0]||null;
  if(F.iznos==null)F.iznos=poOznaci(redovi,OZ.iznos);
  F.pdv=poOznaci(redovi,OZ.pdv);F.osnovica=poOznaci(redovi,OZ.osn);
  if(F.pdv!=null&&F.iznos!=null&&Math.abs(F.pdv)>=Math.abs(F.iznos))F.pdv=null;
  if(F.osnovica!=null&&F.iznos!=null&&Math.abs(F.osnovica)>Math.abs(F.iznos))F.osnovica=null;
  if(F.pdv==null&&F.osnovica!=null&&F.iznos!=null){const p=Math.round((F.iznos-F.osnovica)*100)/100;if(p>=0)F.pdv=p}
  if(!F.broj){const b=tekstPosle(redovi,OZ.broj).split(/\s{2,}|\s(?=DATUM)/i)[0];if(b&&/\d/.test(b))F.broj=b.replace(/^(BR\.?|BROJ)\s*/i,"").slice(0,40)}
  if(!F.valuta)F.valuta=valutaIz(K.join(" "),"RSD");
  const P=pibovi(redovi);if(P.length){F.pib=P[0].pib;
    if(P[0].golo&&redovi[P[0].i+1])F.partner=redovi[P[0].i+1].slice(0,70)}
  if(!F.partner){const lbl=tekstPosle(redovi,["PRODAVAC","DOBAVLJAC","IZDAVALAC RACUNA","IZDAVALAC","SUPPLIER","SELLER","\\bFROM\\b"]);if(lbl&&!MI.test(kljuc(lbl)))F.partner=lbl.slice(0,70)}
  if(!F.partner){const f=redovi.find(l=>FIRMA.test(kljuc(l))&&!MI.test(kljuc(l))&&l.length<90);if(f)F.partner=f}
  if(!F.partner&&P.length){const l=redovi[P[0].i-1];if(l&&!MI.test(kljuc(l)))F.partner=l.slice(0,70)}
  if(F.partner)F.partner=F.partner.replace(/\s*(PIB|MB|MATICNI).*$/i,"").replace(/^[\s:.\-–]+/,"").trim();
  F.svrha=vrsta==="fiskalni"?"":"";
  const nej=[];if(!F.datum)nej.push("datum");if(F.iznos==null)nej.push("iznos");
  if(["ulazni","predracun"].includes(vrsta)&&!F.partner&&!F.pib)nej.push("prodavac");
  if(vrsta==="fiskalni"&&!qf&&R.skenirano)nej.push("QR kod (iznos proverite)");
  return{polja:F,nejasno:nej}}
function datumOznaka(redovi,oz){const K=redovi.map(kljuc);for(const o of oz){const re=new RegExp(o);for(let i=0;i<K.length;i++){if(re.test(K[i])){const d=sviDatumi(redovi[i].slice(K[i].search(re)))[0]||(redovi[i+1]?sviDatumi(redovi[i+1])[0]:null);if(d)return d}}}return null}
function valutaIz(K,pod){const m={};(K.match(/\b(EUR|USD|CHF|GBP|RSD)\b/g)||[]).forEach(v=>m[v]=(m[v]||0)+1);if(/\bDIN\b|DINAR/.test(K))m.RSD=(m.RSD||0)+1;const L=Object.entries(m).sort((a,b)=>b[1]-a[1]);return L.length?L[0][0]:pod}

/* ---------- tabele (KUF, KIF, promet, lager, cenovnik) ---------- */
const ULOGE=[["pib",/^PIB|\bPIB\b/],["datum",/DATUM/],["sifra",/^SIF|SIFRA|^ID$|^RB ART|KATALOSK/],["jm",/^J\.?\s?M\.?$|^JED|JEDINICA MERE|^JM\b/],
 ["osnovica",/OSNOVIC|BEZ PDV|NETO|VREDNOST BEZ/],["pdv",/^PDV|IZNOS PDV|\bPDV\b|POREZ/],["cena",/CENA|PRICE/],["kolicina",/KOLICIN|^KOL\b|^KOL\.|STANJE|KOMADA|DOZA|^KOM$/],
 ["naziv",/NAZIV|ARTIK|OPIS|PROIZVOD|ROBA|KUPAC|PARTNER|KOMITENT|DOBAVLJAC|PRODAVAC|KLIJENT|NAME/],["broj",/BROJ|^BR\b|^BR\.|DOKUMENT|RACUN|FAKTUR/],
 ["iznos",/IZNOS|VREDNOST|UKUPNO|PROMET|SA PDV|ZA UPLATU|DUGUJE|POTRAZUJE|SALDO|TOTAL/]];
const ULOGA_NAZ={naziv:"Naziv",sifra:"Šifra",jm:"JM",kolicina:"Količina",cena:"Cena",osnovica:"Osnovica",pdv:"PDV",iznos:"Iznos",datum:"Datum",broj:"Broj",pib:"PIB"};
function nadjiZaglavlje(redovi){let naj={i:-1,h:0};for(let i=0;i<Math.min(redovi.length,40);i++){const r=redovi[i]||[];let h=0;r.forEach(c=>{const k=kljuc(c).trim();if(k&&k.length<45&&ULOGE.some(u=>u[1].test(k)))h++});if(h>naj.h)naj={i,h}}return naj.h>=2?naj.i:-1}
function uloge(zag){const U={};(zag||[]).forEach((c,j)=>{const k=kljuc(c).trim();if(!k)return;for(const [u,re] of ULOGE){if(!(u in U)&&re.test(k)){U[u]=j;break}}});return U}
function izdvojiTabelu(vrsta,R){let best=null;
  (R.listovi||[]).forEach(l=>{const zi=nadjiZaglavlje(l.redovi);if(zi<0)return;const kol=l.redovi[zi].map(c=>String(c??"").trim());const U=uloge(kol);
    const red=[];for(let i=zi+1;i<l.redovi.length;i++){const r=l.redovi[i];if(!r||!r.some(c=>String(c).trim()!==""))continue;if(r.length<2&&!r.some(c=>broj(c)!==null))continue;red.push(r.map(c=>typeof c==="number"?c:String(c??"").trim()))}
    if(!best||red.length>best.redovi.length)best={list:l.ime,kolone:kol,uloge:U,redovi:red}});
  const F={},nej=[];
  if(!best){nej.push("zaglavlje tabele");return{polja:F,nejasno:nej,tabela:null}}
  F.period=periodIz(R.tekst,best);F.datum=F.period.do||F.period.od||null;
  F.zbir=zbirTabele(best);F.redova=F.zbir.redova;
  if(!("naziv" in best.uloge)&&!("sifra" in best.uloge)&&!("broj" in best.uloge))nej.push("kolona naziv");
  if(!["kolicina","iznos","osnovica","pdv","cena"].some(u=>u in best.uloge))nej.push("kolona sa brojevima");
  if(!F.redova)nej.push("redovi");
  return{polja:F,nejasno:nej,tabela:best}}
function jeZbirRed(r,U){const z=/^\s*(UKUPNO|SVEGA|TOTAL|ZBIR|SVEUKUPNO|UKUPAN PROMET)\b/;return r.some(c=>typeof c==="string"&&z.test(kljuc(c)))}
function zbirTabele(T){const U=T.uloge,Z={redova:0};["kolicina","osnovica","pdv","iznos"].forEach(u=>{if(u in U)Z[u]=0});
  T.redovi.forEach(r=>{if(jeZbirRed(r,U))return;Z.redova++;["kolicina","osnovica","pdv","iznos"].forEach(u=>{if(u in U){const n=broj(r[U[u]]);if(n!==null)Z[u]+=n}})});
  Object.keys(Z).forEach(k=>{if(k!=="redova")Z[k]=Math.round(Z[k]*100)/100});return Z}
function periodIz(tekst,T){const K=kljuc(tekst).slice(0,4000);let m=K.match(/(?:ZA PERIOD|PERIOD|OD DATUMA|OD)\s*:?\s*(\d{1,2}\s?[.\/-]\s?\d{1,2}\s?[.\/-]\s?\d{2,4})\.?\s*(?:-|DO|DO DATUMA|–)\s*(\d{1,2}\s?[.\/-]\s?\d{1,2}\s?[.\/-]\s?\d{2,4})/);
  if(m)return{od:datumIso(m[1]),do:datumIso(m[2])};
  m=K.match(/(?:NA DAN|STANJE NA DAN|ZAKLJUCNO SA|DATUM)\s*:?\s*(\d{1,2}\s?[.\/-]\s?\d{1,2}\s?[.\/-]\s?\d{2,4})/);if(m){const d=datumIso(m[1]);return{od:d,do:d}}
  if(T&&"datum" in T.uloge){const D=T.redovi.map(r=>datumIso(r[T.uloge.datum])).filter(Boolean).sort();if(D.length)return{od:D[0],do:D[D.length-1]}}
  const s=sviDatumi(tekst.slice(0,3000));if(s.length)return{od:s[0],do:s[s.length-1]};return{od:null,do:null}}

/* ---------- glavna obrada jednog fajla ---------- */
async function obradi(file,napredak,silom){const R=await procitaj(file,napredak);const hash=await sha(file);
  if(R.greska)return{file,hash,R,vrsta:silom||"",polja:{},nejasno:[R.greska],razlog:R.greska};
  const jeTab=["xlsx","xls","xlsm","ods","csv"].includes(R.ext)||(R.listovi[0]&&R.listovi[0].redovi.filter(r=>r.length>=3).length>=8);
  const pr=silom?{vrsta:silom,sigurno:true}:prepoznaj(file.name,R.tekst,jeTab,R.qr);
  if(!pr.vrsta)return{file,hash,R,vrsta:"",polja:{},nejasno:["vrsta dokumenta"],razlog:pr.razlog};
  const iz=izdvoji(pr.vrsta,R);const nej=iz.nejasno.slice();if(!pr.sigurno)nej.unshift("vrsta");
  const razlog=(pr.razlog?pr.razlog+" ":"")+(iz.nejasno.length?"Nisam pronašao: "+iz.nejasno.join(", ")+".":"");
  return{file,hash,R,vrsta:pr.vrsta,polja:iz.polja,tabela:iz.tabela||null,nejasno:nej,razlog:razlog.trim()}}
async function sha(file){try{const b=await crypto.subtle.digest("SHA-256",await file.arrayBuffer());return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}catch(e){return file.name+"_"+file.size}}

/* ---------- arhiva na računaru: C:\GREENLAB APP ---------- */
const IDB="greenlab-app";
function idb(){return new Promise((ok,ne)=>{const r=indexedDB.open(IDB,1);r.onupgradeneeded=()=>r.result.createObjectStore("h");r.onsuccess=()=>ok(r.result);r.onerror=()=>ne(r.error)})}
async function idbGet(k){const d=await idb();return new Promise(ok=>{const t=d.transaction("h").objectStore("h").get(k);t.onsuccess=()=>ok(t.result);t.onerror=()=>ok(null)})}
async function idbSet(k,v){const d=await idb();return new Promise(ok=>{const t=d.transaction("h","readwrite");t.objectStore("h").put(v,k);t.oncomplete=()=>ok(true);t.onerror=()=>ok(false)})}
const arhivaPodrzana=()=>!!window.showDirectoryPicker;
/* stanje: "nema-podrske" | "nije-izabran" | "treba-dozvola" | "ok" */
async function arhivaStanje(){if(!arhivaPodrzana())return{st:"nema-podrske"};const h=await idbGet("arhiva");if(!h)return{st:"nije-izabran"};
  let p="prompt";try{p=await h.queryPermission({mode:"readwrite"})}catch(e){}return{st:p==="granted"?"ok":"treba-dozvola",ime:h.name}}
/* poziva se iz klika (dugme) */
async function arhivaPovezi(novi){if(!arhivaPodrzana())throw new Error("Ovaj pregledač ne može da upisuje u folder. Koristite Chrome ili Edge na računaru.");
  let h=novi?null:await idbGet("arhiva");
  if(!h){h=await window.showDirectoryPicker({id:"greenlab-app",mode:"readwrite",startIn:"desktop"});
    const im=[];for await(const k of h.keys())im.push(k);
    if(!im.includes("01 ULAZNI RACUNI SEF")&&!/GREENLAB APP/i.test(h.name)&&!confirm("Izabrani folder „"+h.name+"“ nije GREENLAB APP.\nIzaberite C:\\GREENLAB APP.\n\nKoristiti ipak ovaj folder?"))return null;
    await idbSet("arhiva",h)}
  if(await h.queryPermission({mode:"readwrite"})!=="granted"&&await h.requestPermission({mode:"readwrite"})!=="granted")return null;
  return h}
async function arhivaH(){const s=await arhivaStanje();return s.st==="ok"?idbGet("arhiva"):null}
const cisto=s=>String(s||"").replace(/[\\/:*?"<>|\u0000-\u001f]+/g," ").replace(/\s+/g," ").trim().slice(0,90);
function imeZaArhivu(vrsta,F,orig){const ext=EXT(orig)?"."+EXT(orig):"";const v=VR[vrsta];if(!v)return orig;
  const d=F.datum||(F.period&&(F.period.do||F.period.od))||"";
  let n="";if(v.tip==="izvod")n=d+" Izvod"+(F.broj?" "+F.broj:"");
  else if(v.tip==="tab")n=(F.period&&F.period.od&&F.period.do&&F.period.od!==F.period.do?F.period.od+" do "+F.period.do:d)+" "+v.naziv;
  else n=d+" "+(F.partner||"")+(F.broj?" "+F.broj:"");
  n=cisto(n);return n.length>12?n+ext:orig}
/* upis originala: <pregrada>\<godina>\<godina-mesec>\ime ; vraća putanju ili "" */
async function arhivaUpisi(file,folder,mesec,ime){const h=await arhivaH();if(!h)return"";
  let d=await h.getDirectoryHandle(folder,{create:true});const delovi=[folder];
  if(mesec){d=await d.getDirectoryHandle(mesec.slice(0,4),{create:true});d=await d.getDirectoryHandle(mesec,{create:true});delovi.push(mesec.slice(0,4),mesec)}
  let n=cisto(ime)||"dokument",b=n.replace(/(\.[^.]+)$/,""),e=(n.match(/(\.[^.]+)$/)||["",""])[1],i=1;
  while(true){try{await d.getFileHandle(n);i++;n=b+" ("+i+")"+e}catch(x){break}}
  const fh=await d.getFileHandle(n,{create:true});const w=await fh.createWritable();await w.write(file);await w.close();
  delovi.push(n);return delovi.join("\\")}
async function arhivaFajl(put){const h=await arhivaH();if(!h||!put)return null;const p=put.split("\\");let d=h;for(let i=0;i<p.length-1;i++)d=await d.getDirectoryHandle(p[i]);return (await d.getFileHandle(p[p.length-1])).getFile()}
async function arhivaObrisi(put){const h=await arhivaH();if(!h||!put)return false;const p=put.split("\\");let d=h;try{for(let i=0;i<p.length-1;i++)d=await d.getDirectoryHandle(p[i]);await d.removeEntry(p[p.length-1]);return true}catch(e){return false}}
async function arhivaPremesti(put,folder,mesec,ime){const f=await arhivaFajl(put);if(!f)return"";const n=await arhivaUpisi(f,folder,mesec,ime);if(n)await arhivaObrisi(put);return n}

/* ---------- upis dokumenta u bazu (unos + unosDetalji) i originala u arhivu ---------- */
/* upis u bazu + original u arhivu */
async function upisi(db,email,rez,status,toast){const danas=()=>datumIso(new Date());toast=toast||(()=>{});const F=rez.polja||{},v=VR[rez.vrsta];const cist=o=>{const r={};Object.keys(o).forEach(k=>{if(o[k]!==undefined&&!(typeof o[k]==="number"&&isNaN(o[k])))r[k]=o[k]});return r};
  const mesec=(F.datum||F.period?.do||danas()).slice(0,7);const ime=imeZaArhivu(rez.vrsta,F,rez.file.name);
  let putanja="";try{putanja=await arhivaUpisi(rez.file,status==="ok"&&v?v.folder:NEJASNI,status==="ok"?mesec:"",ime)}catch(e){console.warn(e);toast("Original nije sačuvan u folder: "+(e.message||e))}
  const ref=db.collection("unos").doc();
  const meta=cist({vrsta:rez.vrsta||"",ime:rez.file.name,putanja,hash:rez.hash,velicina:rez.file.size,datum:F.datum||null,mesec,partner:F.partner||"",pib:F.pib||"",broj:F.broj!=null?String(F.broj):"",
    iznos:F.iznos??null,pdv:F.pdv??null,osnovica:F.osnovica??null,valuta:F.valuta||"",svrha:F.svrha||"",prethodno:F.prethodno??null,novo:F.novo??null,duguje:F.duguje??null,potrazuje:F.potrazuje??null,
    period:F.period||null,zbir:F.zbir||null,qr:F.qr||"",status,razlog:status==="ok"?"":rez.razlog||"",ocr:!!rez.R?.skenirano,uneo:email,vreme:Date.now()});
  let tj=rez.tabela?JSON.stringify(rez.tabela):"",skr=false;
  if(tj.length>900000){const T=Object.assign({},rez.tabela);T.redovi=T.redovi.slice(0,Math.floor(T.redovi.length*850000/tj.length));tj=JSON.stringify(T);skr=true}
  const b=db.batch();b.set(ref,meta);b.set(db.doc("unosDetalji/"+ref.id),{tekst:String(rez.R?.tekst||"").slice(0,150000),tabela:tj,skraceno:skr});await b.commit();
  return{id:ref.id,putanja}}


window.GLC={upisi,VRSTE,VR,NEJASNI,ULOGA_NAZ,lat,kljuc,nazivKljuc,broj,datumIso,fmtD,obradi,procitaj,prepoznaj,izdvoji,izdvojiTabelu,zbirTabele,uloge,jeZbirRed,fiskalQr,
  libPdf,arhivaPodrzana,arhivaStanje,arhivaPovezi,arhivaUpisi,arhivaFajl,arhivaObrisi,arhivaPremesti,imeZaArhivu,_test:{poOznaci,pibovi,periodIz,nadjiZaglavlje,pdfRedovi}};
})();
