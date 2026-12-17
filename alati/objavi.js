/* Greenlab App – priprema objave: nova oznaka verzije u svim stranama + verzija.json.
   Pokretanje iz korena repozitorijuma:  node alati/objavi.js   (pa git commit + push)
   - <meta name="gl-verzija" content="…">  → nova verzija (dugme „Osveži“ to poredi sa verzija.json)
   - ?v=GLV ili ?v=<10 cifara> kod naših skripti → nova verzija (pregledač učitava nove fajlove)
   - <!--GLVER-->…<!--/GLVER--> (Kretanje robe) → datum i vreme objave */
const fs=require("fs");
const V=String(Math.floor(Date.now()/1000)),d=new Date(),p=n=>String(n).padStart(2,"0");
const VR=p(d.getDate())+"."+p(d.getMonth()+1)+"."+d.getFullYear()+" "+p(d.getHours())+":"+p(d.getMinutes());
for(const f of ["index.html","poslovna/index.html","kalkulacije/index.html","porudzbenica/index.html","narucivanje/index.html","green-customer/index.html","greenvet/index.html","greenherd/index.html"]){
  let s=fs.readFileSync(f,"utf8");
  s=s.replace(/(<meta name="gl-verzija" content=")[^"]*(")/,"$1"+V+"$2")
     .replace(/(src="[^"]*\.js\?v=)(GLV|\d{10})"/g,"$1"+V+'"')
     .replace(/<!--GLVER-->[^<]*<!--\/GLVER-->/g,"<!--GLVER-->"+VR+"<!--/GLVER-->");
  fs.writeFileSync(f,s)}
fs.writeFileSync("verzija.json",JSON.stringify({v:V,vreme:VR})+"\n");
console.log("Verzija",V,VR);
