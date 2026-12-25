/* GreenHerd – CENOVNIK WORLD WIDE SIRES (Vladimir, 25.12.2026)
   "ubacujem cenovnik koji dobijam od Amerikanaca pa da se iz njega popunjavaju padajući meniji"
   Excel (Holstein … Internal Price List): kategorija bika (NXGEN, ELITE, PROGRAM, STANDARD, DISCOUNT), cena i EU doze za konvencionalno i seksirano seme.
   Uvoz: kartica Bikovi → isto dugme za uvoz (program sam prepozna cenovnik). Čuva se ceo u ghCenovnik (jedan zapis po uvozu), najnoviji važi.
   Cene vidi samo naš tim (pravila baze); klijent cenovnik ne učitava, pa mu program radi kao i do sada.
   Dostupan bik = najmanje CN_MIN EU doza. Vrednosti bikova i dalje su iz kataloga Select Sires, spojeno po NAAB broju. */
let CEN;const CN_MIN=100;
const cnK=n=>{const m=String(n||"").toUpperCase().replace(/[^0-9A-Z]/g,"").match(/^0*(\d{1,3})([A-Z]{2})0*(\d+)$/);return m?m[1]+m[2]+m[3]:""};
function cnPripremi(d){let J={};try{J=JSON.parse(d.podaci||"{}")}catch(e){}const M=new Map(Object.entries(J));return{n:M.size,M,datum:d.datum,fajl:d.fajl,mesec:d.mesec||"",dost:[...M.values()].filter(c=>c.euK>=CN_MIN||c.euS>=CN_MIN).length}}
async function cnUcitaj(){CEN=null;try{const s=await db.collection("ghCenovnik").orderBy("datum","desc").limit(1).get();CEN=s.empty?{n:0,M:new Map()}:cnPripremi(s.docs[0].data())}catch(e){CEN={n:0,M:new Map(),gr:e.code||String(e)}}try{SMB=null}catch(e){}try{if(TAB==="sim"||TAB==="bik")render()}catch(e){}}
function cnAkt(){if(CEN===undefined){CEN=null;if(typeof db!=="undefined")cnUcitaj();else CEN={n:0,M:new Map()}}return CEN||{n:0,M:new Map(),ceka:true}}
/* red cenovnika za bika: undefined = cenovnik nije učitan (gleda se ceo katalog), null = bika nema u cenovniku */
function cnRed(naab){const C=cnAkt();if(!C.n)return undefined;return C.M.get(cnK(naab))||null}
const cnDost=c=>!!c&&(c.euK>=CN_MIN||c.euS>=CN_MIN);
function cnOpis(c){if(!c)return"";const d=[];if(c.euS>=CN_MIN)d.push("seks.");if(c.euK>=CN_MIN)d.push("konv.");return[c.kat,d.join("/")].filter(Boolean).join(" · ")}
/* prepoznavanje i uvoz Excel-a */
function cnJe(A){return A.findIndex(r=>r.some(c=>String(c).trim()==="NAAB CODE")&&r.some(c=>String(c).trim()==="SX_CUSTOMER PRICE"))}
async function cnObradi(A,ime){const hi=cnJe(A),H=A[hi].map(c=>String(c).trim()),ix=k=>H.indexOf(k),n=v=>{const x=+String(v).replace(",",".");return isFinite(x)?x:0};
 const I={br:ix("BREED"),naab:ix("NAAB CODE"),ime:ix("SHORT NAME"),kat:ix("ACTIVE"),ec:ix("EC CODE"),cK:ix("CUSTOMER PRICE"),euK:ix("EU UNITS"),neK:ix("NON EU UNITS"),cS:ix("SX_CUSTOMER PRICE"),euS:ix("SX EU UNITS"),neS:ix("SX NON EU UNITS")};
 if(I.naab<0||I.euK<0||I.euS<0){alert("Ovo nije cenovnik koji program poznaje (nema kolona NAAB CODE, EU UNITS, SX EU UNITS).");return}
 const J={},kat={};let dost=0;A.slice(hi+1).forEach(r=>{if(I.br>=0&&String(r[I.br]).trim()!=="HO")return;const q=cnK(r[I.naab]);if(!q)return;
  const c={ime:String(r[I.ime]||"").trim(),kat:String(r[I.kat]||"").trim(),ec:String(r[I.ec]??"").trim(),cK:n(r[I.cK]),euK:n(r[I.euK]),neK:I.neK<0?0:n(r[I.neK]),cS:n(r[I.cS]),euS:n(r[I.euS]),neS:I.neS<0?0:n(r[I.neS])};J[q]=c;if(cnDost(c)){dost++;kat[c.kat]=(kat[c.kat]||0)+1}});
 const N=Object.keys(J).length;if(!N){alert("U fajlu nema holštajn bikova.");return}
 const mm=String(ime).match(/(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[ _-]?(20\d\d)/i),MS={jan:"01",feb:"02",mar:"03",apr:"04",may:"05",jun:"06",jul:"07",aug:"08",sep:"09",oct:"10",nov:"11",dec:"12"},mes=mm?mm[2]+"-"+MS[mm[1].toLowerCase()]:"";
 if(!confirm(`Cenovnik World Wide Sires${mes?" ("+mes+")":""}\n\nHolštajn bikova: ${N}\nDostupno za Srbiju (najmanje ${CN_MIN} EU doza): ${dost}\n${Object.entries(kat).sort((a,b)=>b[1]-a[1]).map(([k,v])=>"  "+k+": "+v).join("\n")}\n\nSnimiti cenovnik? Od sada se predlog bikova i padajući meniji pune samo dostupnim bikovima.`))return;
 await db.collection("ghCenovnik").add({datum:new Date().toISOString(),mesec:mes,fajl:String(ime).slice(0,200),ko:(ME&&ME.mejl)||"",n:N,dost,podaci:JSON.stringify(J)});
 alert("Cenovnik je snimljen.");CEN=undefined;try{SMB=null}catch(e){}cnAkt()}
