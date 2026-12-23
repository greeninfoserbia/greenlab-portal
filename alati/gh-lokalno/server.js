/* GreenHerd lokalno – mali server na računaru (22.12.2026, probni rad na Vladimirovom računaru)
   - prikazuje program (fajlove portala) na http://localhost:17018/greenherd/
   - podaci se čitaju i pišu u C:\GREENHERD\PODACI\baza.json (radi bez interneta)
   - svaka izmena se upisuje i u C:\GREENHERD\LOG\izmene.jsonl (za kasnije slanje na internet)
   - pre prve izmene u danu pravi se rezervna kopija u C:\GREENHERD\REZERVA; ništa se ne briše
   - sluša samo na ovom računaru (127.0.0.1), spolja nije dostupan
   Pokretanje: node server.js [folder programa] [koren podataka]  */
const http=require("http"),fs=require("fs"),path=require("path");
const PROG=path.resolve(process.argv[2]||path.join(__dirname,"..","..")),KOREN=process.argv[3]||"C:\\GREENHERD",PORT=17018;
const POD=path.join(KOREN,"PODACI"),REZ=path.join(KOREN,"REZERVA"),LOG=path.join(KOREN,"LOG"),BAZA=path.join(POD,"baza.json");
[POD,REZ,LOG].forEach(d=>fs.mkdirSync(d,{recursive:true}));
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
  /* fajlovi programa */
  let p=decodeURIComponent(u.pathname);if(p.endsWith("/"))p+="index.html";const f=path.join(PROG,p);
  if(!f.startsWith(PROG)||/kljuc|\.git[\\/]|node_modules/i.test(f)){s.writeHead(403);return s.end()}
  fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);return s.end("nema")}s.writeHead(200,{"Content-Type":TIP[path.extname(f).toLowerCase()]||"application/octet-stream","Cache-Control":"no-cache"});s.end(d)})
}).listen(PORT,"127.0.0.1",()=>dnevnik("GreenHerd lokalno radi: http://localhost:"+PORT+"/greenherd/  (program: "+PROG+", podaci: "+POD+")"));
