/* PLAN ZA OSEMENITELJE (Vladimir 29.12.2026: „veterinari koji osemenjavaju ne znaju tačno koja krava se osemenjava kojim semenom i od koje kuće; treba im mala aplikacija na telefonu ili tabletu koja pokazuje kako se osemenjava grlo prema broju markice – bik za prvo i bik za drugo osemenjavanje“; „stacionarna aplikacija sa podacima, a da se apdejtuje kada bude imalo interneta“)
   Plan farme se pakuje u jedan mali dokument ghOsem/{stadoId}, koji aplikacija osemenitelj/ čuva na telefonu i osvežava kad ima interneta. */
function osemBik(s){s=String(s||"").trim();if(!s)return null;const q=norm(s),nb=typeof naabN==="function"?naabN(s):"";
 const b=(BIK||[]).find(x=>[x.naziv,x.kratko,typeof nzBik==="function"?nzBik(x.naziv):""].some(n=>n&&norm(n)===q)||(nb&&x.naab&&naabN(x.naab)===nb));
 const naab=(b&&b.naab)||(/^\d{3}[A-Z]{2}\d{5}$/.test(nb)?nb:"");let k="";try{const p=naab&&typeof kuPref==="function"?kuPref(naab):null,ku=p&&typeof kuca==="function"?kuca(p):null;k=ku?ku.n:""}catch(e){}
 return{n:s,naab,k,sx:/\b(sx|seks|sexed|gs|gender)\b/i.test(s)?1:0}}
/* PODSETNIK ZA VETERINARA (Vladimir 31.12.2026: „aplikacija za veterinare sa podsetnikom – eventualne intervencije i plan parenja za grlo, prva i druga opcija“; „da može da radi i bez interneta, a po potrebi da se apdejtuje kada bude bilo interneta“).
   Za svako grlo idu isti rokovi kao u Akcionim listama: pregled na steonost, pregled posle teljenja, očekivani estrus, za osemenjavanje, zasušenje, teljenje, kontrole i revakcinacije, karenca. */
function osemZad(g,s,P,d){const z=[],ad=(k,t,dt,i,x)=>{if(dt&&(dt<plus(d,-30)||dt>plus(d,60)))return;z.push({k,t,d:dt||"",...(i?{i}:{}),...(x||{})})};
 if(s.st&&s.ocek)ad("tel","Očekivano teljenje",s.ocek,s.lv&&s.lv.b?"bik "+s.lv.b:"");
 if(s.zaZas)ad("zas","Zasušiti",s.zaZas,s.ocek?"teljenje "+dmy(s.ocek):"");
 if(s.lv&&s.lv.d&&!s.st&&!s.otv&&(!s.vet||s.vet<s.lv.d))ad("vet","Pregled na steonost",plus(s.lv.d,P.potvrda),"VO "+dmy(s.lv.d)+(s.lv.b?", "+s.lv.b:""));
 if(s.kat==="Krava"&&s.dt&&s.dim!=null&&s.dim<=P.puerDo&&(!s.vet||s.vet<s.dt))ad("pue","Pregled posle teljenja",plus(s.dt,P.puerOd),"teljenje "+dmy(s.dt),{do:plus(s.dt,P.puerDo)});
 if(!s.st&&!s.ne){const z0=[s.lv&&s.lv.d,s.estrus].filter(Boolean).sort().pop();if(z0&&razl(d,z0)<=30)ad("est","Očekivan estrus",plus(z0,21),"od "+dmy(z0))}
 if(/za VO|Za osemenjavanje/.test(s.rep||""))ad("vo","Za osemenjavanje",d,s.rep);
 if(s.karM&&s.karM>=d)ad("kar","Karenca mleko do",s.karM);if(s.karS&&s.karS>=d)ad("kar","Karenca meso do",s.karS);
 (s.rok||[]).forEach(o=>{if(o&&o.d)ad("kon",o.r||"Kontrola",o.d)});
 /* 1.1.2027: i lista Problematične krave, kao u Akcionim listama (datum = dan kad krava prelazi granicu) */if(s.kat==="Krava"&&!s.suvo&&!s.st&&s.dt){const pd=plus(s.dt,P.problem+1);if(pd<=plus(d,60))z.push({k:"pro",t:"Problematična krava – "+(s.dim||0)+" dana u laktaciji, nije steona",d:pd,i:s.rep||""})}
 if(s.ne)z.push({k:"ne",t:"Ne osemenjavati",d:""});return z}
function osemPaket(){const Pp=par(),d=danas(),PM=new Map(Object.values(PLAN).map(p=>[p.grloId,p])),L=G.filter(aktivna).map(g=>({g,p:PM.get(g.id)||null,s:stanje(g)})).map(x=>({...x,z:osemZad(x.g,x.s,Pp,d)})).filter(x=>x.p||x.z.length);
 return L.map(({p,g,s,z})=>{p=p||{};const q=typeof PLAN2!=="undefined"?PLAN2[g.id]:null;const ob=b=>{const o=osemBik(b);if(!o)return o;try{const r=typeof inbriding==="function"?inbriding(g,b):null,q=typeof inbProv==="function"?inbProv(g,b):null;if(r&&r.f!=null)o.f=Math.round(r.f*100)/100;if(q&&q.blok&&q.blok.length)o.bl=(typeof inbPar==="function"?inbPar(q.blok[0]):"srodstvo")+", VO nije dozvoljen"}catch(e){}return o};
  return{id:g.id,ib:g.ib||"",m:g.markica||"",rf:g.rfid||"",kat:s.kat||"",rep:s.rep||"",b1:ob(p.bik1),b2:ob(p.bik2),...(p.bik3?{b3:ob(p.bik3)}:{}),n:p.napomena||"",iz:p.kuca||p.izvor||"",...(z.length?{z}:{}),...(q?{d1:ob(q.bik1),d2:ob(q.bik2),dn:q.napomena||"",diz:q.kuca||q.izvor||"drugi plan"}:{})}}).sort((a,b)=>String(a.ib).localeCompare(String(b.ib),"sr",{numeric:true}))}
async function osemPosalji(){if(ME.ro){toast("Pregled – slanje nije dozvoljeno");return}const st=STADA.find(s=>s.id===SID)||{},P=osemPaket();if(!P.length){toast("Nema grla sa planom parenja ni podsetnikom za slanje.");return}if(JSON.stringify(P).length>900000){toast("Paket je prevelik za jedan dokument – javite se za podelu po grupama.");return}
 /* 29.12.2026 Vladimir: velika farma (svoj program, npr. DelPro) – jedan nalog, osemenitelj samo vidi plan; mala farma – može odmah u aplikaciji da upiše osemenjavanje, šalje se u bazu kad ima interneta */
 const st0=STADA.find(s=>s.id===SID)||{};
 if(!confirm(`Poslati plan parenja i podsetnik u aplikaciju Green Alert?\n\nFarma: ${st.naziv||SID}\nGrla: ${P.length} (sa planom parenja: ${P.filter(x=>x.b1||x.b2).length}, sa podsetnikom: ${P.filter(x=>x.z).length})\n\nVeterinari i osemenitelji ih vide na telefonu ili tabletu, i bez interneta.`))return;
 const Lc=typeof LIC!=="undefined"?LIC[SID]:null,upisVO=Lc&&Lc.pristup?(typeof licDoz==="function"&&licDoz(Lc).includes("osemVO")):confirm(`Da li osemenitelj farme „${st.naziv||SID}“ sme da UPIŠE osemenjavanje u aplikaciji?\n\nU redu = DA (mala farma bez svog programa)\nOtkaži = NE, samo vidi plan (velika farma sa svojim programom, npr. DelPro)`);
 try{await db.doc("ghOsem/"+SID).set({upisVO,stadoId:SID,naziv:st.naziv||"",datum:danas(),izmenjeno:new Date().toISOString(),ko:ME.mejl||"",n:P.length,grla:P});toast("📱 Poslato u Green Alert ("+P.length+" grla"+(upisVO?", sa upisom osemenjavanja":", samo pregled")+")")}catch(e){toast("Nije poslato ("+(e.code||e.message)+")")}}
