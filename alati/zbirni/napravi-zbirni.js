/* Pravi greenherd/zbirni.js iz skripti zb-racun.js i zb-html.js (iste formule kao u pregledu na Drive-u).
   U programu: podaci iz trenutnog stada, najnoviji proof (gxNajnoviji), VO grupe (gxRang), Srbija (GXSRB), CDCB (CDX) i katalog Select Sires (SSP).
   node alati/zbirni/napravi-zbirni.js */
const fs=require("fs"),D=__dirname;
const rac=fs.readFileSync(D+"/zb-racun.js","utf8"),htm=fs.readFileSync(D+"/zb-html.js","utf8");
const isec=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);if(i<0||j<0)throw new Error("nema: "+a.slice(0,40)+" / "+b.slice(0,40));return s.slice(i,j)};
const Z=(s,a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error("("+n+") "+a.slice(0,70));return s.replace(a,()=>b)};
const ZS=(s,a,b)=>s.split(a).join(b);
/* ---------- proračun ---------- */
let r=isec(rac,"const iso=","fs.writeFileSync(\"zb-podaci.json\"");
r=Z(r,'const G=new Map(O.ghGrla.map(g=>[g.id,g]));','const GLX=G.filter(famZ),GM0=new Map(GLX.map(g=>[g.id,g]));');
r=Z(r,'const ISK=new Set(O.ghDogadjaji.filter(e=>e.vrsta==="iskljucenje").map(e=>e.grloId));','const ISK=new Set(GLX.filter(g=>!aktivna(g)).map(g=>g.id));');
r=Z(r,'const R=O.ghGenom.map(x=>{const g=G.get(x.grloId)||{};','const GXN=gxNajnoviji().filter(x=>x.grloId&&GM0.has(x.grloId));const R=GXN.map(x=>{const g=GM0.get(x.grloId)||{};');
r=Z(r,'const SRB=(F.ghGenomSrbija.find(d=>d.id==="2026-12")||{}).kvartali||{};','const SRB=(zbSrbDoc()||{}).kvartali||{};');
r=Z(r,'const CD=((F.ghSifarnici.find(x=>x.id==="cdcbProseci")||{}).izdanja||{})["2026-12"]||{god:{}};','const CDK=zbCdKljuc(),CD=(CDX||{})[CDK]||{god:{}};');
r=Z(r,'const csv=fs.readFileSync(','/*csv*/const csv0=(');
r=r.replace(/\/\*csv\*\/const csv0=\([^\n]*\n/,"");
r=r.replace(/const par=l=>[^\n]*\n/,"").replace(/const CL=csv\.split[^\n]*\n/,"");
r=Z(r,'const B=CL.slice(1).map(par).map(r=>{const o={};H.forEach((h,i)=>o[h]=r[i]);return o}).map(o=>','const SSX=ssAkt(),B=(SSX.R||[]).filter(o=>ssKuca(o.NAAB)==="Select Sires"&&String(o.Name||"").trim()).map(o=>');
r=Z(r,'const VOF=JSON.parse(fs.readFileSync(__dirname+"/zb-vo-"+SID+".json","utf8")).R;','const VOF=gxRang(gxNajnoviji());');
r=Z(r,'const GM=new Map(O.ghGrla.map(','const GM=new Map(GLX.map(');
r=Z(r,'const g=G.get(r.id)||{},m=GM.get(','const g=GM0.get(r.id)||{},m=GM.get(');
r=Z(r,'naziv:(F.stada.find(s=>s.id===SID)||{}).naziv','naziv:(STADA.find(s=>s.id===SID)||{}).naziv,proof:zbProofNaz(GXN),katNaz:zbMesNaz(SSX.mesec||""),cdNaz:CDK');
r=r.replace(/const zbCen=\/\*CEN\*\/[^\n]*\n/,"const zbCen=n=>cnRed(n);\n");
if(/\bF\.|\bO\.|fs\.|require\(/.test(r))throw new Error("ostao fajl u proračunu: "+(r.match(/.{40}(\bF\.|\bO\.|fs\.|require\().{40}/)||[""])[0]);
/* ---------- izgled ---------- */
let h=isec(htm,"const danas=new Date()","fs.writeFileSync(DIR+\"/zb-izvestaj1.html\"");
h=ZS(h,"katalog Select Sires (decembar 2026","katalog Select Sires (${D.katNaz}");
h=ZS(h,"kataloga Select Sires (decembar 2026","kataloga Select Sires (${D.katNaz}");
h=ZS(h,"U katalogu Select Sires (decembar 2026)","U katalogu Select Sires (${D.katNaz})");
h=ZS(h,"genomski proof CDCB 12-2026 i katalog Select Sires decembar 2026","genomski proof CDCB ${D.proof} i katalog Select Sires ${D.katNaz}");
h=ZS(h,"rezultati CDCB 12-2026","rezultati CDCB ${D.proof}");
h=h.replace(/katalog Select Sires, decembar 2026 \(CDCB baza 2025\)/g,"katalog Select Sires, ${D.katNaz}").replace(/kataloga Select Sires, decembar 2026/g,"kataloga Select Sires, ${D.katNaz}");
if(/decembar 2026|12-2026/.test(h))throw new Error("ostao fiksni datum: "+(h.match(/.{50}(decembar 2026|12-2026).{20}/)||[""])[0]);
if(/\bfs\.|require\(/.test(h))throw new Error("ostao fajl u izgledu");
const out=`/* GreenHerd – ZBIRNI GENOMSKI IZVEŠTAJ i OČEKIVANO POTOMSTVO (Vladimir, 25.12.2026)
   Napravljeno alatom alati/zbirni/napravi-zbirni.js iz zb-racun.js i zb-html.js – menjati tamo, pa ponovo pokrenuti.
   Sve se računa iz trenutnih podataka: najnoviji genomski proof grla, VO grupe, proseci Srbije i CDCB i najnoviji katalog Select Sires.
   Svaki novi proof menja vrednosti grla i bikova, pa izveštaj nema nijednu fiksnu tvrdnju. */
const ZB_MES=["januar","februar","mart","april","maj","jun","jul","avgust","septembar","oktobar","novembar","decembar"];
function zbMesNaz(m){const x=String(m||"").match(/^(\\d{4})-(\\d\\d)/);return x?ZB_MES[+x[2]-1]+" "+x[1]:String(m||"")}
function zbProofNaz(L){const c={};L.forEach(r=>{const p=String(r.cdcb||r.proof||"").replace(/\\D/g,"");if(p.length>=6)c[p.slice(4,6)+"-"+p.slice(0,4)]=(c[p.slice(4,6)+"-"+p.slice(0,4)]||0)+1});const k=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];return k?k[0]:""}
function zbSrbDoc(){const L=(GXSRB||[]).slice().sort((a,b)=>String(b.id).localeCompare(String(a.id)));return L[0]||null}
function zbCdKljuc(){return Object.keys(CDX||{}).sort().pop()||""}
function zbRacun(){
${r}return out}
function zbHtml(D,IMG){const {LG,GH,NX,GH32,LGF,GHF}=IMG;
${h}return{I1,I2}}
/* slike kao data: adrese (margine strane ih traže) */
let ZBIMG=null;
async function zbSlike(){if(ZBIMG)return ZBIMG;const u=f=>fetch(f).then(r=>r.blob()).then(b=>new Promise(o=>{const fr=new FileReader();fr.onload=()=>o(fr.result);fr.readAsDataURL(b)}));
 const [LG,GH,NX,GH32,LGF,GHF]=await Promise.all(["../img/greenlab-logo.jpg","../img/greenherd-logo/greenherd-ikona.svg","../img/nxgen-360.png","../img/greenherd-logo/greenherd-24.png","../img/greenlab-40.png","../img/greenherd-logo/greenherd-48.png"].map(u));
 return ZBIMG={LG,GH,NX,GH32,LGF,GHF}}
/* dugme za štampu na vrhu prozora (ne štampa se) */
function zbDugme(html){const dug='<div class="zbdug" style="position:fixed;top:10px;right:10px;z-index:9;display:flex;gap:8px"><button onclick="print()" style="font:600 13px Segoe UI,Arial;background:#b3001b;color:#fff;border:0;border-radius:6px;padding:9px 16px;cursor:pointer">ŠTAMPA / PDF</button></div><style>@media print{.zbdug{display:none!important}}@media screen{body{max-width:190mm;margin:10mm auto!important;padding:0 6mm}}</style>';return html.replace("<body>","<body>"+dug)}
/* otvaranje: koji = 1 zbirni, 2 očekivano potomstvo */
async function zbOtvori(koji){const w=window.open("","_blank");if(!w){alert("Pregledač je blokirao novi prozor. Dozvolite iskačuće prozore za ovu stranu.");return}
 w.document.write("<p style='font:14px Segoe UI,Arial;padding:20px'>Pravim izveštaj…</p>");
 try{const S=ssAkt();cnAkt();for(let i=0;i<40&&CEN===null;i++)await new Promise(r=>setTimeout(r,250));for(let i=0;i<60&&S.ceka&&!(SSP&&SSP.R&&SSP.R.length);i++)await new Promise(r=>setTimeout(r,250));
  if(!SSP||!SSP.R||!SSP.R.length){w.document.body.innerHTML="<p style='font:14px Segoe UI,Arial;padding:20px'>Katalog bikova Select Sires nije učitan. Uvezite ga u kartici Bikovi (Select Sires) pa pokušajte ponovo.</p>";return}
  if(!gxNajnoviji().filter(x=>x.grloId).length){w.document.body.innerHTML="<p style='font:14px Segoe UI,Arial;padding:20px'>Za ovo stado nema genomskih rezultata.</p>";return}
  const D=zbRacun(),I=await zbSlike(),H=zbHtml(D,I);let html=koji===2?H.I2:H.I1;

  zbSacuvaj(koji===2?"potomstvo":"zbirni",D,html,I);w.document.open();w.document.write(zbDugme(html));w.document.close()}
 catch(e){console.error(e);w.document.body.innerHTML="<p style='font:14px Segoe UI,Arial;padding:20px'>Izveštaj nije napravljen: "+String(e&&e.message||e).replace(/</g,"&lt;")+"</p>"}}
`;
fs.writeFileSync(D+"/../../greenherd/zbirni.js",out);console.log("greenherd/zbirni.js",out.length,"znakova");
