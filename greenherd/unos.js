/* UNOS PODATAKA (Vladimir, 20.12.2026): četiri polja za prevlačenje fajlova – pedigre, genomsko testiranje, baza Srbije, podaci o biku.
   Fajl čita postojeći uvoz, pa se uvek prvo vidi pregled, a upisuje se tek na „Snimi“. Link vodi na javni sajt kuće po NAAB prefiksu (kuce.js), ništa se ne preuzima. */
const unTim=()=>ME.admin||!ME.gl,unMoze=()=>!ME.ro&&bikMoze();
const UN_P={ped:{n:"Pedigre",o:"PDF rodoslov sa Holstein USA (Family Tree Search), može više fajlova odjednom. Štampa: položeno (Landscape), razmera oko 50.",a:".pdf",vise:1},
 gen:{n:"Genomsko testiranje",o:"Excel tabela iz laboratorije sa kolonom REG ID. Stado se bira u sledećem koraku.",a:".xlsx,.xls,.csv",tim:1},
 srb:{n:"Genetska baza Srbije",o:"Excel tabela svih testiranih grla u Srbiji (april, avgust, decembar). Čuvaju se samo proseci.",a:".xlsx,.xls,.csv",tim:1},
 bik:{n:"Podaci o biku",o:"PDF list bika (World Wide Sires), procena Select Sires (Excel ili CSV) ili naša tabela za unos bikova.",a:".pdf,.xlsx,.xls,.csv",vise:1}};
function unos(){if(!unMoze())return'<div class="card"><p>Unos nije dozvoljen za ovaj nalog.</p></div>';
 const R={ped:'<button class="btn sm" data-act="bnovi">Upiši ručno</button>',gen:"",srb:"",bik:'<button class="btn sm" data-act="bnovi">Upiši ručno</button> <button class="btn sm" data-act="bxtab">Tabela za unos bikova</button>'};
 return`<style>.unp{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}.und{border:2px dashed #8a8a86;border-radius:8px;padding:22px 14px;text-align:center;cursor:pointer;background:#faf9f6;margin:10px 0}.und:hover,.und:focus-visible,.und.na{border-color:#b3001b;background:#fff}.und b{display:block;margin-bottom:4px}@media(max-width:760px){.unp{grid-template-columns:1fr}}</style>
 <div class="card"><h2 style="margin:0">Unos podataka</h2><p class="zn" style="margin:4px 0 0">Prevucite fajl u odgovarajuće polje ili kliknite na polje i izaberite ga. Pre snimanja se uvek vidi šta će biti upisano.</p></div>
 <div class="unp">${Object.entries(UN_P).filter(([,p])=>!p.tim||unTim()).map(([k,p])=>`<div class="card"><h3 style="margin:0">${p.n}</h3><div class="und" data-un="${k}" data-act="unbiraj" role="button" tabindex="0"><b>Prevucite fajl ovde</b>ili kliknite za izbor</div><p class="zn" style="margin:0 0 8px">${p.o}</p>${R[k]}</div>`).join("")}</div>
 <div class="card"><h3 style="margin:0 0 6px">Bik na sajtu kuće</h3><div class="bar"><input class="u" id="unw" list="dl_bikovi" placeholder="Ime bika ili NAAB kod, npr. 7HO13250" style="flex:1;min-width:220px"><button class="btn pri" data-act="unwws">Otvori stranicu bika</button><button class="btn" data-act="kusif">Kuće i prefiksi</button></div><p class="zn" style="margin:6px 0 0">Sajt se bira po NAAB prefiksu: 7, 14 i 250 World Wide Sires, 11 Alta, 29 ABS. Kod kuća koje nemaju stranicu po kodu (Genex, Semex, STgenetics) otvara se spisak ili pretraga.</p></div>`}
async function unFajlovi(k,F){const p=UN_P[k];F=[...F];if(!p||!F.length)return;if(!unMoze()||(p.tim&&!unTim())){toast("Upis nije dozvoljen");return}
 const ok=F.filter(f=>p.a.split(",").some(e=>f.name.toLowerCase().endsWith(e)));if(!ok.length){alert(p.n+": očekuje se fajl "+p.a.replace(/,/g,", ")+".");return}
 if(ok.length<F.length)toast("Preskočeno fajlova pogrešne vrste: "+(F.length-ok.length));toast("Čitam fajl…");
 try{if(k==="gen"||k==="srb"){if(ok.length>1)toast("Uzima se prvi fajl: "+ok[0].name);const b=await ok[0].arrayBuffer();await(k==="gen"?gxObradi:gxSrbObradi)(b,ok[0].name);return}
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
