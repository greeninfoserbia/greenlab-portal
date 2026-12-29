/* GreenHerd lokalno – mali server na računaru (22.12.2026, probni rad na Vladimirovom računaru)
   - prikazuje program (fajlove portala) na http://localhost:17018/greenherd/
   - podaci se čitaju i pišu u C:\GREENHERD\PODACI\baza.json (radi bez interneta)
   - svaka izmena se upisuje i u C:\GREENHERD\LOG\izmene.jsonl (za kasnije slanje na internet)
   - pre prve izmene u danu pravi se rezervna kopija u C:\GREENHERD\REZERVA; ništa se ne briše
   - sluša samo na ovom računaru (127.0.0.1), spolja nije dostupan
   27.12.2026 (Vladimir): baza na internetu je glavna. Program radi direktno sa bazom na internetu (kad nema veze, sa kopijom u pregledaču,
   izmene se šalju same kad se veza vrati). Program se sam ažurira sa interneta (podesavanja.json: program = "internet"), a čuva se i ovde
   za rad bez interneta. Firebase biblioteke idu preko /_cdn/ i čuvaju se u CDN\. Stari rad sa baza.json: podesavanja.json rezim = "lokalno".
   Pokretanje: node server.js [folder programa] [koren podataka]  */
const http=require("http"),fs=require("fs"),path=require("path");
const PROG=path.resolve(process.argv[2]||path.join(__dirname,"..","..")),KOREN=process.argv[3]||"C:\\GREENHERD",PORT=17018;
const POD=path.join(KOREN,"PODACI"),REZ=path.join(KOREN,"REZERVA"),LOG=path.join(KOREN,"LOG"),BAZA=path.join(POD,"baza.json");
const PRG=path.join(KOREN,"PROGRAM"),CDN=path.join(KOREN,"CDN"),WEB="https://greeninfoserbia.github.io/greenlab-portal";
[POD,REZ,LOG,PRG,CDN].forEach(d=>fs.mkdirSync(d,{recursive:true}));
const podes=()=>{try{return JSON.parse(fs.readFileSync(path.join(KOREN,"podesavanja.json"),"utf8"))}catch(e){return{}}};
/* sa interneta, uz čuvanje kopije; bez interneta – sačuvana kopija */
async function saNeta(url,kes,ms){try{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||5000);const r=await fetch(url,{signal:c.signal,cache:"no-store"});clearTimeout(t);
  if(!r.ok)throw new Error("status "+r.status);const b=Buffer.from(await r.arrayBuffer());fs.mkdirSync(path.dirname(kes),{recursive:true});fs.writeFileSync(kes+".tmp",b);fs.renameSync(kes+".tmp",kes);return b}
 catch(e){if(fs.existsSync(kes))return fs.readFileSync(kes);return null}}
const SVEZE={};
const cdnUrl=b=>String(b).split("https://www.gstatic.com/").join("/_cdn/");
const dnevnik=t=>{const r=new Date().toLocaleString("sr-RS")+"  "+t+"\n";fs.appendFileSync(path.join(LOG,"dnevnik.txt"),r);process.stdout.write(r)};
let B=null;const ucitaj=()=>{B=fs.existsSync(BAZA)?JSON.parse(fs.readFileSync(BAZA,"utf8")):{napravljeno:null,kolekcije:{}}};ucitaj();
let rezDan="";const rezerva=()=>{const d=new Date().toISOString().slice(0,10);if(rezDan===d)return;rezDan=d;const f=path.join(REZ,"baza_"+d+".json");if(!fs.existsSync(f)&&fs.existsSync(BAZA)){fs.copyFileSync(BAZA,f);dnevnik("REZERVA: "+path.basename(f))}};
const sacuvaj=()=>{fs.writeFileSync(BAZA+".tmp",JSON.stringify(B));fs.renameSync(BAZA+".tmp",BAZA)};
/* pravila upisa su u greenherd/gh-lokalno-primeni.js (isti kod koristi i program) */
const {primeni:prim}=require(path.join(PROG,"greenherd","gh-lokalno-primeni.js")),primeni=op=>prim(B.kolekcije,op);
const TIP={".html":"text/html; charset=utf-8",".js":"application/javascript; charset=utf-8",".css":"text/css",".json":"application/json",".webmanifest":"application/manifest+json",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".svg":"image/svg+xml",".ico":"image/x-icon",".webp":"image/webp",".gif":"image/gif",".woff2":"font/woff2",".pdf":"application/pdf",".xls":"application/vnd.ms-excel"};
http.createServer((q,s)=>{const u=new URL(q.url,"http://localhost");
  const json=(c,o)=>{s.writeHead(c,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});s.end(JSON.stringify(o))};
  if(u.pathname==="/podaci/baza"){s.writeHead(200,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});return s.end(JSON.stringify(B))}
  if(u.pathname==="/podaci/stanje"){let korisnik="";try{korisnik=JSON.parse(fs.readFileSync(path.join(KOREN,"podesavanja.json"),"utf8")).korisnik||""}catch(e){}
    if(!korisnik){const D=B.kolekcije.dozvoljeni||{};korisnik=Object.keys(D).find(m=>D[m].uloga==="admin")||""}
    return json(200,{ok:true,preuzeto:B.napravljeno,korisnik,kolekcije:Object.fromEntries(Object.entries(B.kolekcije).map(([k,v])=>[k,Object.keys(v).length]))})}
  if(u.pathname==="/podaci/upis"&&q.method==="POST"){let t="";q.on("data",c=>{t+=c;if(t.length>50e6)q.destroy()});q.on("end",()=>{try{const L=JSON.parse(t).ops;if(!Array.isArray(L)||!L.length)throw new Error("nema izmena");
      rezerva();const pre=JSON.stringify(B.kolekcije);try{L.forEach(primeni)}catch(e){B.kolekcije=JSON.parse(pre);throw e}
      sacuvaj();fs.appendFileSync(path.join(LOG,"izmene.jsonl"),L.map(o=>JSON.stringify({vreme:new Date().toISOString(),...o})).join("\n")+"\n");json(200,{ok:true,n:L.length})}
    catch(e){dnevnik("ODBIJENA IZMENA: "+e.message);json(400,{ok:false,greska:e.message})}});return}
  if(u.pathname==="/podaci/rezim")return json(200,{rezim:podes().rezim==="lokalno"?"lokalno":"internet",program:podes().program==="internet"?"internet":"lokalno"});
  /* Firebase biblioteke: sa interneta, kopija u CDN\ za rad bez interneta */
  if(u.pathname.startsWith("/_cdn/")){const r=u.pathname.slice(5).replace(/\.\./g,"");/* 29.12.2026: biblioteke imaju verziju u adresi i ne menjaju se – ako postoje na računaru, ne traže se sa interneta */if(fs.existsSync(path.join(CDN,r))&&fs.statSync(path.join(CDN,r)).isFile()){s.writeHead(200,{"Content-Type":"application/javascript; charset=utf-8","Cache-Control":"no-cache"});return s.end(fs.readFileSync(path.join(CDN,r)))}saNeta("https://www.gstatic.com"+r,path.join(CDN,r),8000).then(b=>{if(!b){s.writeHead(404);return s.end()}s.writeHead(200,{"Content-Type":"application/javascript; charset=utf-8","Cache-Control":"no-cache"});s.end(b)});return}
  /* fajlovi programa */
  let p=decodeURIComponent(u.pathname);if(p.endsWith("/"))p+="index.html";const f=path.join(PROG,p);
  if(!f.startsWith(PROG)||/kljuc|\.git[\\/]|node_modules/i.test(f)){s.writeHead(403);return s.end()}
  const tip={"Content-Type":TIP[path.extname(f).toLowerCase()]||"application/octet-stream","Cache-Control":"no-cache"},
   posl=d=>{if(!d){s.writeHead(404);return s.end("nema")}if(/[\\/]index\.html$/i.test(p))d=Buffer.from(cdnUrl(d.toString("utf8")));s.writeHead(200,tip);s.end(d)};
  if(podes().program==="internet"){if(!path.join(PRG,p).startsWith(PRG)){s.writeHead(403);return s.end()}const kes=path.join(PRG,p),url=WEB+p.split("/").map(encodeURIComponent).join("/")+u.search;
    /* 29.12.2026 Vladimir: „na farmama je internet slab“ – program se odmah otvara iz kopije na računaru, a nova verzija se skida u pozadini (vidi se pri sledećem otvaranju) */
    if(fs.existsSync(kes)&&fs.statSync(kes).isFile()){posl(fs.readFileSync(kes));if(!SVEZE[kes]||Date.now()-SVEZE[kes]>60000){SVEZE[kes]=Date.now();saNeta(url,kes,60000).catch(()=>{})}return}
    saNeta(url,kes,30000).then(posl);return}
  fs.readFile(f,(e,d)=>posl(e?null:d))
}).listen(PORT,"127.0.0.1",()=>dnevnik("GreenHerd lokalno radi: http://localhost:"+PORT+"/greenherd/  (program: "+PROG+", podaci: "+POD+")"));
