/* UNOS PODATAKA (Vladimir, 20.12.2026): četiri polja za prevlačenje fajlova – pedigre, genomsko testiranje, baza Srbije, podaci o biku.
   Fajl čita postojeći uvoz, pa se uvek prvo vidi pregled, a upisuje se tek na „Snimi“. Link vodi na javni sajt kuće po NAAB prefiksu (kuce.js), ništa se ne preuzima. */
const unTim=()=>ME.admin||!ME.gl,unMoze=()=>!ME.ro&&bikMoze();
const UN_P={pj:{n:"Pregled junica",o:"Tabela pregleda junica pred VO: broj grla, datum, težina, visina krsta, ispunjava li uslov i razlog. Ulazi u izveštaj Pregled junica pred VO.",a:".xlsx,.xls,.csv"},otk:{n:"Ocena telesne kondicije",o:"Tabela OTK: broj grla, datum i ocena od 1 do 5. Upisuje se kao događaj OTK kod svakog grla.",a:".xlsx,.xls,.csv"},lin:{n:"Linearna ocena",o:"Tabela linearne ocene: broj grla, datum, ukupna ocena i ocene za okvir, mlečnost, telo, noge i vime.",a:".xlsx,.xls,.csv"},grla:{n:"Spisak grla farme",o:"Excel ili PDF tabela grla farme (može posebno krave i posebno junice). Novi spisak je trenutno stanje; grlo kojeg nema na spisku dobija oznaku Nije na farmi.",a:".xlsx,.xls,.csv,.pdf"},ped:{n:"Pedigre",o:"PDF rodoslov sa Holstein USA (Family Tree Search), može više fajlova odjednom. Štampa: položeno (Landscape), razmera oko 50.",a:".pdf",vise:1},
 gen:{n:"Genomsko testiranje",o:"Excel tabela iz laboratorije sa kolonom REG ID. Stado se bira u sledećem koraku.",a:".xlsx,.xls,.csv",tim:1},
 srb:{n:"Genetska baza Srbije",o:"Excel tabela svih testiranih grla u Srbiji (april, avgust, decembar). Čuvaju se samo proseci.",a:".xlsx,.xls,.csv",tim:1},
 cdcb:{n:"Svet (CDCB)",o:"Excel tabela proseka testiranih grla u svetu po godini rođenja (april, avgust, decembar).",a:".xlsx,.xls,.csv",tim:1},
 /* 1.1.2027 Vladimir: posebno polje za cenovnik WWS (Excel sa cenama) – samo administrator; nabavne cene vidi samo naš tim */
 cen:{n:"Cenovnik WWS",o:"Excel cenovnik koji šalje World Wide Sires: bikovi, klase, nabavne cene konv./seks. i doze. Postaje nova aktivna ponuda, prethodna ostaje u arhivi. Cene vidi samo naš tim.",a:".xlsx,.xls,.csv",adm:1},
 bik:{n:"Podaci o biku",o:"PDF list bika (World Wide Sires), procena Select Sires (Excel ili CSV) ili naša tabela za unos bikova.",a:".pdf,.xlsx,.xls,.csv",vise:1}};
function unos(){if(!unMoze())return'<div class="card"><p>Unos nije dozvoljen za ovaj nalog.</p></div>';
 const tb=k=>`<button class="btn sm" data-act="uprtab" data-k="${k}">Tabela za unos</button>`,R={pj:tb("pj"),otk:tb("otk"),lin:tb("lin"),grla:"",cdcb:'<button class="btn sm" data-act="gxcdcbsp">Sve unete tabele</button>',ped:'<button class="btn sm" data-act="bnovi">Upiši ručno</button>',gen:'<button class="btn sm" data-act="gxlog">Uvezene tabele</button>',srb:"",cen:`<button class="btn sm" onclick="TAB='bik';SSK='cen';render();scrollTo(0,0)">Radna WWS i ponude</button>`,bik:'<button class="btn sm" data-act="bnovi">Upiši ručno</button> <button class="btn sm" data-act="bxtab">Tabela za unos bikova</button>'};
 /* 26.12.2026 Vladimir: sve na jednu stranu bez klizača, mesta za nova polja – manje pločice u jednom redu */
 return`<style>.unp{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;margin-bottom:10px}.unk{display:flex;flex-direction:column;margin:0;padding:10px 12px}.und{border:2px dashed #8a8a86;border-radius:8px;padding:10px 8px;text-align:center;cursor:pointer;background:#faf9f6;margin:6px 0;font-size:.85rem}.und:hover,.und:focus-visible,.und.na{border-color:#b3001b;background:#fff}.unk .zn{font-size:.76rem;line-height:1.3;margin:0 0 6px;flex:1}.unk .btn{margin-top:2px}</style>
 <div class="card" style="padding:8px 14px"><h2 style="margin:0;display:inline">Unos podataka</h2> <span class="zn" style="margin-left:10px">Prevucite fajl u polje ili kliknite na polje. Pre snimanja se uvek vidi šta će biti upisano.</span></div>
 <div class="unp">${Object.entries(UN_P).filter(([,p])=>(!p.tim||unTim())&&(!p.adm||ME.admin)).map(([k,p])=>`<div class="card unk"><h3 style="margin:0;font-size:1rem">${p.n}</h3><div class="und" data-un="${k}" data-act="unbiraj" role="button" tabindex="0"><b>Prevucite fajl ovde</b> ili kliknite</div><p class="zn">${p.o}</p><div>${R[k]}</div></div>`).join("")}</div>`}
async function unFajlovi(k,F){const p=UN_P[k];F=[...F];if(!p||!F.length)return;if(!unMoze()||(p.tim&&!unTim())){toast("Upis nije dozvoljen");return}
 const ok=F.filter(f=>p.a.split(",").some(e=>f.name.toLowerCase().endsWith(e)));if(!ok.length){alert(p.n+": očekuje se fajl "+p.a.replace(/,/g,", ")+".");return}
 if(ok.length<F.length)toast("Preskočeno fajlova pogrešne vrste: "+(F.length-ok.length));toast("Čitam fajl…");
 try{if(k==="pj"||k==="otk"||k==="lin"){if(ok.length>1)toast("Uzima se prvi fajl: "+ok[0].name);uprUvoz(k,ok[0]);return}if(k==="grla"){if(ok.length>1)toast("Uzima se prvi fajl: "+ok[0].name);if(/\.pdf$/i.test(ok[0].name))await unPdfGrla(ok[0]);else xUvoz(ok[0]);return}
  if(k==="cen"){if(!ME.admin){toast("Cenovnik uvozi samo administrator");return}if(ok.length>1)toast("Uzima se prvi fajl: "+ok[0].name);const X=await xLib(),wb=X.read(await ok[0].arrayBuffer(),{type:"array"});let A=null;for(const n of wb.SheetNames){const T=X.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:""});if(cnJe(T)>=0){A=T;break}}if(!A){alert("Ovo nije cenovnik WWS: u tabeli nema kolona NAAB CODE i SX_CUSTOMER PRICE.");return}await cnObradi(A,ok[0].name);return}
  if(k==="cdcb"){if(ok.length>1)toast("Uzima se prvi fajl: "+ok[0].name);cdObradi(await ok[0].arrayBuffer(),ok[0].name);return}
  if(k==="gen"||k==="srb"){if(ok.length>1)toast("Uzima se prvi fajl: "+ok[0].name);const b=await ok[0].arrayBuffer();await(k==="gen"?gxObradi:gxSrbObradi)(b,ok[0].name);return}
  const P=ok.filter(f=>/\.pdf$/i.test(f.name)),T=ok.filter(f=>!/\.pdf$/i.test(f.name));
  if(P.length){if(T.length)toast("Prvo PDF; tabelu "+T[0].name+" prevucite posle snimanja.");await ssPdfovi(P);return}
  const b=await T[0].arrayBuffer(),X=await xLib(),wb=X.read(b.slice(0),{type:"array"}),A=X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:""});
  if(A.some(r=>r.some(c=>/kratko ime/i.test(String(c))))){if(confirm("Tabela za unos bikova: "+T[0].name+"\n\nUpisati bikove u bazu? Postojeći bikovi se dopunjuju podacima iz tabele."))await bikXObradi(T[0])}else await ssObradi(b,T[0].name)
 }catch(x){alert("Fajl nije pročitan: "+(x.code||x.message||x))}}
function unBiraj(k){const p=UN_P[k],i=document.createElement("input");i.type="file";i.accept=p.a;i.multiple=!!p.vise;i.onchange=()=>unFajlovi(k,i.files);i.click()}
function unWws(){const v=gv("unw");if(!v){toast("Upišite ime ili NAAB kod bika.");return}const B=bk(v),S=(ssAkt().SVI||[]).find(r=>norm(r.Name)===norm(v)),n=kuKod(v)?v:B&&kuKod(B.naab)?B.naab:S?S.NAAB:"";
 if(!n){toast("Za „"+v+"“ nemamo NAAB kod. Upišite kod, npr. 7HO13250.");return}const L=kuLink(n);if(!L.k)toast("Prefiks "+kuPref(n)+" nije u šifarniku kuća, otvaram World Wide Sires.");else if(!L.dir)toast(L.k.n+": potražite "+kuKod(n).K);window.open(L.u||kuAdr(KU_WWS,n),"_blank","noopener")}
const UN_ACT=new Set(["unbiraj","unwws"]);
function unKlik(a,t){if(a==="unbiraj")unBiraj(t.dataset.un);else unWws()}
/* fajl ispušten pored polja ne sme da otvori novu stranu preko programa */
const unPolje=e=>e.target.closest&&e.target.closest("[data-un]"),unFajl=e=>e.dataTransfer&&[...e.dataTransfer.types].includes("Files");
document.addEventListener("dragover",e=>{if(!unFajl(e))return;e.preventDefault();const p=unPolje(e);e.dataTransfer.dropEffect=p?"copy":"none";document.querySelectorAll(".und.na").forEach(x=>{if(x!==p)x.classList.remove("na")});if(p)p.classList.add("na")});
document.addEventListener("dragleave",e=>{const p=unPolje(e);if(p&&!p.contains(e.relatedTarget))p.classList.remove("na")});
document.addEventListener("drop",e=>{if(!unFajl(e))return;e.preventDefault();const p=unPolje(e);if(p){p.classList.remove("na");unFajlovi(p.dataset.un,e.dataTransfer.files)}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="unw"){e.preventDefault();unWws()}else if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches("[data-un]")){e.preventDefault();unBiraj(e.target.dataset.un)}});
/* SPISAK GRLA IZ PDF-a (Vladimir 30.12.2026: „podaci o grlima su nam sada u PDF-u, treba nam mogućnost i za to“).
   PDF tabela se čita po položaju teksta na strani: red zaglavlja (Broj grla, Markica, Datum rođenja, Otac…) određuje kolone,
   ostali redovi se slažu ispod; zaglavlje koje se ponavlja na svakoj strani se preskače. Dobijena tabela ide istim putem kao Excel. */
/* 30.12.2026: PDF spisak grla – čita i „Evidenciju grla (poreklo)“: kolona ID, naslovi u dva reda, svako grlo u dva reda (šifra i ime oca). Tabela se prepisuje u naš oblik Excel tabele pa ide kroz isti uvoz. */
const UN_IBRE=/br\.?\s*grla|broj\s*grla|broj\s*[žz]ivotinje|[žz]ivotni\s*broj|farmski\s*broj|ušni\s*broj|^broj$|^ib$|^grlo$|^id$|^id\s*broj|^markica|^ušna\s*markica/i;
async function unPdfTabela(file){const L=await ssPdfLib(),d=await L.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;let K=null;const out=[];
 const jeZag=ln=>ln.length>=3&&ln.some(o=>UN_IBRE.test(o.s)||/^br\.?$/i.test(o.s)),bezCif=ln=>ln.every(o=>!/\d/.test(o.s)&&o.s.length<=14),kraj=s=>/^ukupno|page\s*\d+|strana\s*\d+|^\*\s*-|poslednjoj laktaciji/i.test(s);
 for(let p=1;p<=d.numPages;p++){const c=await (await d.getPage(p)).getTextContent(),it=c.items.filter(x=>String(x.str).trim()).map(x=>({x:x.transform[4],y:x.transform[5],w:x.width||0,s:String(x.str).trim()})).sort((a,b)=>b.y-a.y||a.x-b.x);
  const LN=[];it.forEach(o=>{const l=LN.find(l=>Math.abs(l.y-o.y)<=3);l?l.i.push(o):LN.push({y:o.y,i:[o]})});LN.forEach(l=>l.i.sort((a,b)=>a.x-b.x));
  const hz=LN.findIndex(l=>jeZag(l.i));let start=0;
  if(hz>=0){if(!K){const H=[];LN[hz].i.forEach(o=>{const h=H[H.length-1];if(h&&o.x-(h.x+h.w)<4)h.s+=" "+o.s,h.w=o.x+o.w-h.x;else H.push({...o})});
    /* drugi red naslova (npr. „Mleko“ / „kg“) */const n2=LN[hz+1];if(n2&&LN[hz].y-n2.y<14&&bezCif(n2.i))n2.i.forEach(o=>{const oc=o.x+o.w/2,h=H.find(h=>oc>=h.x-6&&oc<=h.x+h.w+12);if(h){h.s+=" "+o.s;h.w=Math.max(h.w,o.x+o.w-h.x)}});K=H}
   start=hz+1;const n2=LN[hz+1];if(n2&&LN[hz].y-n2.y<14&&bezCif(n2.i))start++}
  if(!K)continue;let pY=null;
  for(const l of LN.slice(start)){if(jeZag(l.i))continue;const t=l.i.map(o=>o.s).join(" ");if(kraj(t))continue;
   const r=K.map(()=>[]);l.i.forEach(o=>{const oc=o.x+o.w/2;let j=-1;for(let k=0;k<K.length;k++){const L0=k?(K[k-1].x+K[k-1].w+K[k].x)/2:-1e9,R0=k<K.length-1?(K[k].x+K[k].w+K[k+1].x)/2:1e9;if(oc>=L0&&oc<R0){j=k;break}}if(j<0){let bd=1e9;K.forEach((h,k)=>{const dd=Math.abs(h.x+h.w/2-oc);if(dd<bd){bd=dd;j=k}})}r[j].push(o.s)});
   const R=r.map(a=>a.join(" "));
   /* nastavak reda: prva kolona prazna, a odmah ispod prethodnog grla – dopisuje se (ime oca ispod šifre) */
   if(!R[0]&&out.length&&pY!=null&&pY-l.y<14){const P=out[out.length-1];R.forEach((v,k)=>{if(v)P[k]=P[k]?P[k]+" "+v:v});pY=null;continue}
   if(R.filter(Boolean).length>=2){out.push(R);pY=l.y}}}
 if(!K)throw new Error("u PDF-u nije nađen red sa naslovima kolona (Broj grla ili ID)");return[K.map(h=>h.s),...out]}
async function unPdfGrla(f){toast("Čitam PDF tabelu…");let A;try{A=await unPdfTabela(f)}catch(e){alert("PDF nije pročitan: "+e.message);return}if(A.length<2){alert("U PDF-u nisu nađeni redovi sa grlima.");return}
 const H=A[0].map(h=>String(h).toLowerCase().replace(/\s+/g," ").trim()),ix=re=>H.findIndex(h=>re.test(h)),uzmi=(r,j)=>j<0?"":String(r[j]||"").trim();
 const jB=ix(/br\.?\s*grla|broj\s*grla|broj\s*[žz]ivotinje|[žz]ivotni\s*broj|farmski\s*broj|ušni\s*broj|^broj$|^ib$|^grlo$/),jID=ix(/^id\b|^id\s*broj|markica/);
 if(jB<0&&jID<0){alert("U PDF-u nije nađena kolona sa brojem grla ni ID brojem. Kolone: "+A[0].join(" · "));return}
 const jOt=H.findIndex(h=>/otac/.test(h)&&!/maj/.test(h)),jOm=H.findIndex(h=>/maj[čc]in\s*otac|otac\s*majke/.test(h)),jMa=H.findIndex(h=>/^majka\b/.test(h)&&!/maj[čc]in/.test(h)),jMm=ix(/maj[čc]ina\s*majka|majka\s*majke/),
  jDr=ix(/datum|ro[dđ]/),jRa=ix(/^rasa/),jKl=ix(/^kl\.?$|klas/),jPol=ix(/^s$|^pol/),jJ=ix(/^j$|kategorij/);
 const sif=v=>{const m=String(v).match(/^([A-Za-z]{1,3}-\s?\d+)\s*(.*)$/);return m?[m[1].replace(/\s/g,"").toUpperCase(),m[2].trim()]:["",String(v).trim()]};
 const nrm=s=>String(s||"").toUpperCase().replace(/[\s.\-]/g,"");
 /* Vladimir 30.12.: uzima se samo ono što je u našoj tabeli za unos grla (tetovir, mleko i šifre V-/K- se ne uzimaju; HB- šifra oca ide u HB broj oca) */const Z=["Broj grla *","Ušna markica","ID broj","Kategorija pri unosu (krava/junica/tele/bik)","Datum rođenja","Rasa","Pol (ž/m)","Ocena klase","Majka","Otac (bik)","HB broj oca","Otac majke","Majka majke"],O=[Z];
 /* puno ime bika iz baze po šifri (u PDF-u su imena skraćena, npr. „T. BALISTO BOSMAN“) */const KM={};(typeof G!=="undefined"?G:[]).forEach(g=>{[["otacSifra","otac"],["otacMajkeSifra","otacMajke"]].forEach(([a,b])=>{if(g[a]&&g[b])KM[nrm(g[a])]=g[b]})});const ime0=x=>(x[0]&&KM[nrm(x[0])])||x[1]||x[0];
 for(const r of A.slice(1)){const id=uzmi(r,jID).split(/\s+/)[0];let ib=uzmi(r,jB);
  if(!ib&&id){const g=(typeof G!=="undefined"?G:[]).find(g=>[g.markica,g.idBroj].some(k=>nrm(k)===nrm(id)));ib=g?g.ib:(id.match(/\d{1,5}$/)||[""])[0]}
  if(!ib)continue;const so=sif(uzmi(r,jOt)),som=sif(uzmi(r,jOm)),jj=uzmi(r,jJ),pl=uzmi(r,jPol);
  O.push([ib,id,id,jJ<0?"":/\*|jun/i.test(jj)?"junica":/kra/i.test(jj)?"krava":jj?jj:"krava",uzmi(r,jDr),uzmi(r,jRa),/^m/i.test(pl)?"m":pl?"ž":"",uzmi(r,jKl),uzmi(r,jMa),ime0(so),/^HB-/i.test(so[0])?so[0]:"",ime0(som),uzmi(r,jMm)])}
 if(O.length<2){alert("U PDF-u nisu nađeni redovi sa grlima.");return}
 const X=await xLib(),wb=X.utils.book_new();X.utils.book_append_sheet(wb,X.utils.aoa_to_sheet(O),"Grla");const b=X.write(wb,{type:"array",bookType:"xlsx"}),ime=f.name.replace(/\.pdf$/i,"")+" (iz PDF-a).xlsx";
 const nJ=O.filter(r=>r[3]==="junica").length;
 if(!confirm(`PDF „${f.name}“: pročitano ${O.length-1} grla (krava ${O.length-1-nJ}, junica ${nJ}).\nPrepisano u našu tabelu za unos grla, samo kolone: ${Z.map(z=>z.replace(/ \*$| \(.*\)$/g,"")).join(" · ")}.\n\nU OK – nastavlja se uvoz (pre upisa sledi pregled).\nOtkaži – ništa se ne upisuje, samo se sačuva Excel tabela „${ime}“ da je pogledate.`)){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([b]));a.download=ime;a.click();return}
 xUvoz(new File([b],ime))}
