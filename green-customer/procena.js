/* Green Customer – Procena životinja: PARAMETRI (norme) za OTK, linearnu ocenu i pregled junica pred VO.
   Čuva se u bazi: parametri/procenaZivotinja. Važi za sve farme. Ako u bazi nema ništa – prikazuju se izvorne vrednosti iz literature.
   Unos ocena (polja / Excel uvoz) dolazi posle, na osnovu ovih parametara. 16.12.2026 */
const PC_IZV=(()=>{const kg=l=>Math.round(l*0.4536),cm=i=>Math.round(i*2.54);
 const H={8:[491,522,43,44],9:[544,580,44,44],10:[595,635,45,46],11:[646,692,46,46],12:[696,747,46,47],13:[749,804,47,48],14:[800,860,48,49],15:[851,917,49,50],16:[901,972,50,50]};
 return{
 vo:{
  uzrast:Object.keys(H).map(m=>({mes:+m,kgOd:kg(H[m][0]),kgDo:kg(H[m][1]),grOd:cm(H[m][2]),grDo:cm(H[m][3]),otk:+m===12?"2,8 – 3,0":"",nap:+m===13?"plan farme: VO sa 13 meseci":""})),
  opste:[
   ["prirOd","Dnevni prirast – od (kg/dan)","0,77","Cornell / Hoffman"],
   ["prirDo","Dnevni prirast – do (kg/dan)","0,82","Cornell / Hoffman"],
   ["voMesOd","Prvo osemenjavanje – od (meseci)","13","GOP Holštajn, Institut za stočarstvo"],
   ["voMesDo","Prvo osemenjavanje – do (meseci)","15","GOP Holštajn, Institut za stočarstvo"],
   ["voKg","Prvo osemenjavanje – najmanja masa (kg)","370","GOP Holštajn, Institut za stočarstvo"],
   ["voZrela","Masa pri VO – udeo mase odrasle krave (%)","55","Cornell / Elanco"],
   ["telMesOd","Prvo telenje – od (meseci)","22","GOP / Cornell"],
   ["telMesDo","Prvo telenje – do (meseci)","24","GOP / Cornell"],
   ["telKg","Masa junice pri telenju (kg)","567","Cornell / Elanco"],
   ["telGr","Visina grebena pri telenju – najmanje (cm)","137","Cornell / Elanco"],
   ["telOtk","OTK pri telenju","3,5","Cornell / Elanco"],
   ["kravaGr","Odrasla krava – visina grebena (cm)","145","GOP Holštajn"],
   ["kravaKg","Odrasla krava – masa (kg)","650","GOP Holštajn"]],
  ocene:[
   ["K","Fali kg","Težina",true],["V","Niža","Visina",true],["Z","Zaostala","Tip",true],["M","Mršava","Tip",true],
   ["D","Debela","Tip",false],["B","Bikasta","Tip",false],["P","Potpasana","Tip",false],["O","Odlična","Tip",false],["U","U redu","–",false]].map(([k,naziv,osobina,ispod])=>({k,naziv,osobina,ispod}))},
 otk:{
  opste:[
   ["skala","Skala ocene","1 – 5, korak 0,25","Cornell / Elanco (Ferguson, Penn 1994)"],
   ["gubitak","Najveći dozvoljen pad OTK u ranoj laktaciji","1,0","Cornell / Elanco"],
   ["telVisoko","Pri telenju – previsoko (loše) iznad","4,0","Cornell / Elanco"],
   ["telNisko","Pri telenju – prenisko (loše) ispod","3,0","Cornell / Elanco"],
   ["ucestalost","Učestalost ocenjivanja","jednom mesečno, ili bar 20% stada","FAZOS Osijek"]],
  faze:[["Telenje","3,5","3,75"],["Rana laktacija","2,25","2,5"],["Sredina laktacije","2,5","3,0"],["Kasna laktacija","3,0","3,5"],["Zasušenje","3,5","3,75"],["Junica 12 meseci","2,8","3,0"],["Junica pred telenje","3,5","3,5"]].map(([faza,od,do_])=>({faza,od,do:do_})),
  opis:[
   ["5,0","Sve koštane izbočine zaobljene, zatrpane masnim tkivom."],
   ["4,75","Kukovi se jedva vide."],["4,5","Bočna linija ravna, sedalne kosti zatrpane mašću."],["4,25","Vrhovi kratkih rebara se jedva vide."],
   ["4,0","Ni krsni ni repni ligament se ne vide; bočna linija ravna."],["3,75","Krsni ligament se jedva vidi, repni se ne vidi."],["3,5","Krsni ligament se vidi, repni se jedva vidi."],
   ["3,25","Linija kuk – bočni deo – sedalna kost u obliku slova U; vide se i krsni i repni ligament."],
   ["3,0","Linija u obliku slova V (spljošteno); kukovi zaobljeni."],["2,75","V linija; kukovi uglasti, sedalne kosti obložene."],["2,5","Sedalne kosti uglaste, napipava se masni jastučić."],
   ["2,25","Nema masnog jastučića; rebra (nabori) vidljiva do polovine od kičme ka boku."],["2,0","Nabori kratkih rebara vidljivi do ¾ puta."],["< 2,0","Bočni deo izražen, kičma testerasta – krava mršava."]].map(([ocena,opis])=>({ocena,opis}))},
 lin:{
  opste:[
   ["skala","Skala","1 – 9 (5 = srednje, nije uvek idealno)","WHFF 2026"],
   ["kada","Kada se ocenjuju prvotelke","od 30. do 150. dana prve laktacije","GOP Holštajn"],
   ["grupe","Grupe osobina","Okvir · Mlečni karakter · Noge · Vime","GOP Holštajn / WHFF"]],
  osobine:[
   ["Okvir","Visina (krsta)","niska","visoka","3 cm po poenu"],
   ["Okvir","Širina grudi","uska","široka","13–29 cm, 2 cm po poenu"],
   ["Okvir","Dubina tela","plitka","duboka","najdublja tačka iza grudi"],
   ["Mlečni karakter","Struktura (oštrina) rebara","zbijena, gruba","otvorena, ravna, duga","ugao i razmak rebara"],
   ["Okvir","Ugao karlice","sedalne kosti +4 cm više od kukova","−12 cm niže","3 = ravno; 2 cm po poenu"],
   ["Okvir","Širina karlice","uska","široka","10–26 cm između sedalnih kostiju"],
   ["Noge","Zadnje noge pozadi","papci jako napolje","paralelno","pogled odozadi"],
   ["Noge","Zadnje noge sa strane","prave (160°)","sabljaste (134°)","4–6 srednje (147°)"],
   ["Noge","Ugao papka","nizak (15°)","strm (65°)","5 = 45°"],
   ["Noge","Prednje noge (položaj papaka)","papci napolje","paralelno","pogled spreda"],
   ["Noge","Lokomocija (hod)","kratak korak, jako zabacivanje","dug korak, bez zabacivanja","korak × odstupanje"],
   ["Vime","Prednji pripoj vimena","slab, labav","jak, čvrst","ugao i dužina pripoja"],
   ["Vime","Položaj prednjih sisa","van četvrti","unutra","pogled odozadi"],
   ["Vime","Dužina sisa","kratke","duge","najkraća zadnja sisa; 2,5–8 cm, 0,6 cm po poenu"],
   ["Vime","Dubina vimena","duboko (ispod skočnog zgloba)","plitko","2 = u visini skočnog zgloba; 3 cm po poenu"],
   ["Vime","Visina zadnjeg vimena","nisko","visoko","2 cm po poenu, sredina = 4"],
   ["Vime","Centralni ligament","slab (+1 cm)","jak (−6 cm)","dubina brazde"],
   ["Vime","Položaj zadnjih sisa","van četvrti","unutra, ukrštene (9)","4 = sredina, 8 = dodiruju se"],
   ["Vime","Ravnoteža vimena","zadnji deo dublji","prednji deo dublji","pod vimena sa strane"],
   ["Okvir","Telesna kondicija","1–3 mršava","7–9 previše debela","4–6 srednje"]].map(([grupa,naziv,jedan,devet,mera],i)=>({br:i+1,grupa,naziv,jedan,devet,mera}))}}})();
const PC_LIT={
 vo:"Cornell University / Elanco – „Body Condition Scoring for Dairy Replacement Heifers“, Chart 1 (P. Hoffman, University of Wisconsin-Madison; preračunato iz lb i inča). Institut za stočarstvo Beograd-Zemun – Glavni odgajivački program, Holštajn (2020–2024).",
 otk:"Cornell University / Elanco – „Body Condition Scoring in Dairy Cattle“ (dijagram: Ferguson, Univ. of Pennsylvania, 1994). FAZOS Osijek – Sustav ocjene tjelesne kondicije. HPSS – Ocjenjivanje tjelesne kondicije krava.",
 lin:"WHFF – Linear Trait Definitions 2026 (Svetska holštajn-frizijska federacija). Institut za stočarstvo – GOP Holštajn (grupe osobina, rok ocene). VGUK Križevci – Priručnik za ocjenu vanjštine krava."};
let PC=null,PCT="vo",PCI=false; // PC = parametri (iz baze ili izvorni), PCI = da li su iz baze
const pcKl=o=>JSON.parse(JSON.stringify(o));
async function pcUcitaj(){try{const s=await db.doc("parametri/procenaZivotinja").get();const d=s.exists?s.data():null;
 PC=pcKl(PC_IZV);if(d){["vo","otk","lin"].forEach(k=>{if(d[k])PC[k]=d[k]});PC._ko=d.ko;PC._vreme=d.izmenjeno;PCI=true}else PCI=false}catch(e){PC=pcKl(PC_IZV);PCI=false;toast("Parametri nisu učitani iz baze ("+(e.code||e.message)+") – prikazane izvorne vrednosti")}pcCrtaj()}
const pcIn=(p,v,w)=>`<input class="u" data-pc="${p}" value="${esc(v??"")}"${w?` style="width:${w}"`:""}>`;
const pcCb=(p,v)=>`<input type="checkbox" data-pc="${p}"${v?" checked":""}>`;
function pcParam(){ let h=`<div class="bar" style="margin-bottom:10px"><span class="zn">⚙ Parametri (norme) – važe za sve farme · ${PCI?"snimljeno u bazi"+(PC._vreme?" "+esc(dmy(String(PC._vreme).slice(0,10))):"")+(PC._ko?" · "+esc(PC._ko):""):"izvorne vrednosti iz literature (još nisu snimljene u bazu)"}</span><span class="sp"></span>
 <button class="btn sm" data-act="pcizv" title="Vrati ovu karticu na vrednosti iz literature">↺ Izvorne vrednosti</button><button class="btn pri" data-act="pcsnimi">💾 Snimi parametre</button></div>`;
 const P=PC[PCT],opste=a=>`<div class="sek">Opšte norme</div><table class="ko"><thead><tr><th>Parametar</th><th>Vrednost</th><th>Izvor</th></tr></thead><tbody>${a.map((r,i)=>`<tr><td>${esc(r[1])}</td><td>${pcIn(`opste.${i}.2`,r[2],"260px")}</td><td>${pcIn(`opste.${i}.3`,r[3],"300px")}</td></tr>`).join("")}</tbody></table>`;
 
 if(PCT==="vo"){h+=`<div class="sek">Norma po uzrastu – Holštajn junice (masa i visina grebena)</div><table class="ko"><thead><tr><th>Uzrast (mes.)</th><th>Masa od (kg)</th><th>Masa do (kg)</th><th>Greben od (cm)</th><th>Greben do (cm)</th><th>OTK</th><th>Napomena</th></tr></thead><tbody>${P.uzrast.map((r,i)=>`<tr><td>${esc(r.mes)}</td>${["kgOd","kgDo","grOd","grDo"].map(f=>`<td>${pcIn(`uzrast.${i}.${f}`,r[f],"90px")}</td>`).join("")}<td>${pcIn(`uzrast.${i}.otk`,r.otk,"100px")}</td><td>${pcIn(`uzrast.${i}.nap`,r.nap,"240px")}</td></tr>`).join("")}</tbody></table>
  <div style="height:10px"></div>${opste(P.opste)}
  <div class="sek" style="margin-top:16px">Ocene na pregledu (klik po grlu)</div><table class="ko"><thead><tr><th>Oznaka</th><th>Ocena</th><th>Osobina (grafikon)</th><th>Ulazi u „ne ispunjava uslov“</th></tr></thead><tbody>${P.ocene.map((r,i)=>`<tr><td>${esc(r.k)}</td><td>${pcIn(`ocene.${i}.naziv`,r.naziv,"140px")}</td><td>${pcIn(`ocene.${i}.osobina`,r.osobina,"110px")}</td><td style="text-align:center">${pcCb(`ocene.${i}.ispod`,r.ispod)}</td></tr>`).join("")}</tbody></table>`}
 else if(PCT==="otk"){h+=opste(P.opste)+`<div class="sek" style="margin-top:16px">Ciljna OTK po fazi</div><table class="ko"><thead><tr><th>Faza</th><th>OTK od</th><th>OTK do</th></tr></thead><tbody>${P.faze.map((r,i)=>`<tr><td>${pcIn(`faze.${i}.faza`,r.faza,"200px")}</td><td>${pcIn(`faze.${i}.od`,r.od,"80px")}</td><td>${pcIn(`faze.${i}.do`,r.do,"80px")}</td></tr>`).join("")}</tbody></table>
  <div class="sek" style="margin-top:16px">Kako se određuje ocena (pogled sa strane i odozad)</div><table class="ko"><thead><tr><th>Ocena</th><th>Šta se vidi</th></tr></thead><tbody>${P.opis.map((r,i)=>`<tr><td>${pcIn(`opis.${i}.ocena`,r.ocena,"70px")}</td><td>${pcIn(`opis.${i}.opis`,r.opis,"720px")}</td></tr>`).join("")}</tbody></table>`}
 else{h+=opste(P.opste)+`<div class="sek" style="margin-top:16px">Linearne osobine (WHFF 2026)</div><table class="ko"><thead><tr><th>Br.</th><th>Grupa</th><th>Osobina</th><th>1 =</th><th>9 =</th><th>Mera / referenca</th></tr></thead><tbody>${P.osobine.map((r,i)=>`<tr><td>${esc(r.br)}</td><td>${pcIn(`osobine.${i}.grupa`,r.grupa,"130px")}</td><td>${pcIn(`osobine.${i}.naziv`,r.naziv,"210px")}</td><td>${pcIn(`osobine.${i}.jedan`,r.jedan,"250px")}</td><td>${pcIn(`osobine.${i}.devet`,r.devet,"230px")}</td><td>${pcIn(`osobine.${i}.mera`,r.mera,"340px")}</td></tr>`).join("")}</tbody></table>`}
 h+=`<p class="note" style="margin-top:14px;color:var(--mut)"><b>Izvor:</b> ${esc(PC_LIT[PCT])}</p></div>`;return h}
function pcPokupi(){const P=PC[PCT];document.querySelectorAll("#pc [data-pc]").forEach(i=>{const p=i.dataset.pc.split("."),o=P[p[0]][+p[1]];o[p[2]]=i.type==="checkbox"?i.checked:i.value.trim()})}
document.addEventListener("click",async ev=>{const t=ev.target.closest("[data-act]");if(!t)return;const a=t.dataset.act;
 if(a==="pct"){pcPokupi();PCT=t.dataset.t;pcCrtaj()}
 else if(a==="pcizv"){if(!confirm("Vratiti ovu karticu na vrednosti iz literature? (U bazi se menja tek kad kliknete „Snimi parametre“.)"))return;PC[PCT]=pcKl(PC_IZV[PCT]);pcCrtaj()}
 else if(a==="pcsnimi"){pcPokupi();t.disabled=true;try{const d={vo:PC.vo,otk:PC.otk,lin:PC.lin,ko:auth.currentUser.email,izmenjeno:new Date().toISOString()};await db.doc("parametri/procenaZivotinja").set(d);PC._ko=d.ko;PC._vreme=d.izmenjeno;PCI=true;toast("💾 Parametri snimljeni");pcCrtaj()}catch(x){toast("Nije snimljeno ("+(x.code||x.message)+")");t.disabled=false}}});

/* ===== UNOS OCENA (16.12.2026): u programu ili preko Excel tabele (preuzmi → popuni → uvezi).
   procene/{id} = {farmaId, vrsta:"vo"|"otk"|"lin", datum, ocenjivac, napomena, grla:[…], n, ko, kreirano, izmenjeno} ===== */
let PCV="pregledi",PR={farma:null,uc:false,L:[]},PE=null;
const PC_VR={vo:"Pregled junica pred VO",otk:"OTK – ocena telesne kondicije",lin:"Linearna ocena"};
const pcMark=m=>String(m??"").replace(/\s+/g,"").toUpperCase();
const pcNum=v=>{const x=parseFloat(String(v??"").replace(",","."));return isNaN(x)?null:x};
const pcZ=x=>x==null||x===""?"":String(x).replace(".",",");
const pcDan=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const pcMes=(dr,d)=>dr&&d?Math.round((new Date(d)-new Date(dr))/864e5/30.4375*10)/10:null;
function pcNadji(b){b=pcMark(b);if(!b)return null;let z=Z.find(z=>pcMark(z.markica)===b);if(z)return z;let L=Z.filter(z=>pcMark(z.idBroj)===b);if(L.length===1)return L[0];L=Z.filter(z=>z.markica&&pcMark(z.markica).endsWith(b));return L.length===1?L[0]:null}
const pcOc=()=>PC.vo.ocene,pcOs=()=>PC.lin.osobine;
// kolone tabele (isto za Excel i za unos u programu)
/* 17.12.2026 Vladimir: pred VO – identifikacija po BROJU UŠNE MARKICE, pa Visina, Težina, Tip i Komentar (zapažanje sa terena) */
const PC_VOS=[["visina","Visina",["Visina"]],["tezina","Težina",["Težina","Kilaža"]],["tip","Tip",["Tip"]]];
const pcVoOps=os=>pcOc().filter(o=>os.includes(o.osobina));
const PC_REC={K:/fali|lak[sš]|kil|\bkg\b/i,V:/ni[zž]|nisk/i,Z:/zaosta/i,M:/mr[sš]av/i,D:/debel|deblj|ugoj/i,B:/bikast/i,P:/potpas/i,O:/odli[cč]/i};
function pcTumaci(t){t=String(t||"");return pcOc().filter(o=>o.k!=="U"&&(PC_REC[o.k]||new RegExp(String(o.naziv).slice(0,5),"i")).test(t)).map(o=>o.k)}
function pcVoKol(g,os){const kod=new Set(pcVoOps(os).map(o=>o.k));return(g.oc||[]).find(c=>kod.has(c))||""}
function pcKol(v){const K=[["broj","Broj ušne markice"],["idBroj","ID broj"]];
 if(v==="vo")return[["broj","Broj ušne markice"],...PC_VOS.map(([k,n])=>["vos:"+k,n]),["nap","Komentar (zapažanje)"]];
 if(v==="otk")return[...K,["kat","Kategorija"],["faza","Faza"],["dan","Dan laktacije"],["ocena","OTK (1–5)"],["nap","Napomena"]];
 return[...K,["dan","Dan laktacije"],...pcOs().map((o,i)=>["l:"+i,(i+1)+". "+o.naziv]),["nap","Napomena"]]}
function pcPrazan(g,v){if(v==="vo")return!g.broj; /* pred VO: svako upisano grlo je pregledano (prazno = u redu) */if(v==="otk")return g.ocena==null&&!g.nap;return!(g.lin||[]).some(x=>x!=null)&&!g.nap}
function pcPredlog(v,d){const Zv=Z.filter(z=>!z.uginula);let L;
 if(v==="vo")L=Zv.map(z=>({z,m:pcMes(z.datumRodjenja,d)})).filter(x=>x.m!=null&&x.m>=8&&x.m<17).sort((a,b)=>b.m-a.m).map(x=>x.z);
 else if(v==="otk")L=Zv.filter(z=>/krava|prvotelka/i.test(z.kategorija||""));
 else L=Zv.filter(z=>/prvotelka/i.test(z.kategorija||"")||String((z.podaci||{})["Broj laktacije"]||"").trim()==="1");
 return L.map(z=>pcGrlo(z,{},d))}
function pcGrlo(z,g,d){g.broj=g.broj||(z?z.markica||z.idBroj||"":"");if(z){g.zid=z.id;g.idBroj=g.idBroj||z.idBroj||"";g.kat=g.kat||z.kategorija||"";const m=pcMes(z.datumRodjenja,d);if(m!=null)g.starost=m}return g}
// --- lista pregleda
async function pcLista(){PR.farma=FA;PR.uc=true;pcCrtaj();try{const s=await db.collection("procene").where("farmaId","==",FA).get();PR.L=s.docs.map(d=>({id:d.id,...d.data()})).filter(x=>x.farmaId===FA)}catch(e){PR.L=[];toast("Pregledi nisu učitani ("+(e.code||e.message)+")")}PR.uc=false;pcCrtaj()}
function pcRez(p){const G=p.grla||[];if(p.vrsta==="vo"){const isp=new Set(pcOc().filter(o=>o.ispod).map(o=>o.k)),n=G.filter(g=>(g.oc||[]).some(k=>isp.has(k))).length;return`ne ispunjava uslov: <b>${n}</b> (${G.length?pcZ(Math.round(n/G.length*1000)/10):0}%)`}
 const a=p.vrsta==="otk"?G.map(g=>g.ocena).filter(x=>x!=null):G.flatMap(g=>(g.lin||[]).filter(x=>x!=null));return a.length?`prosečna ocena <b>${pcZ((a.reduce((x,y)=>x+y,0)/a.length).toFixed(2))}</b>`:""}
function pcCrtaj(){const el=$("#pc");if(!el)return;if(!PC){el.innerHTML='<div class="card prazno">Učitavam parametre…</div>';pcUcitaj();return}
 if(PR.farma!==FA&&!PR.uc){pcLista();return}
 const T=[["vo","🐄 Pregled junica pred VO"],["otk","⚖ OTK – ocena telesne kondicije"],["lin","📐 Linearna ocena"]];
 let h=`<div class="card"><div class="bar"><span class="ft" style="margin:0;border:0">${T.map(([k,n])=>`<button class="ftb" data-act="pct" data-t="${k}" aria-selected="${PCT===k}" style="border-radius:10px;border-bottom:1.5px solid var(--zel)">${n}</button>`).join("")}</span><span class="sp"></span>
 <button class="btn sm" data-act="pcxt" title="Preuzmi Excel tabelu za unos (sa spiskom grla ove farme)">📄 Tabela za unos (Excel)</button><button class="btn sm" data-act="pcxu" title="Uvezi popunjenu Excel tabelu">📥 Uvezi Excel</button><button class="btn pri sm" data-act="pcnov">+ Novi pregled</button>
 <button class="btn sm" data-act="pcv" aria-pressed="${PCV==="param"}" style="${PCV==="param"?"background:var(--ink);color:#fff":""}" title="Parametri (norme) za ovu procenu">⚙ Parametri</button></div></div>`;
 if(PCV==="param")h+=`<div class="card">${pcParam()}`;
 else{const L=PR.L.filter(p=>p.vrsta===PCT).sort((a,b)=>String(b.datum).localeCompare(String(a.datum)));
  h+=`<div class="card">${PR.uc?'<div class="prazno">Učitavam…</div>':L.length?`<table><thead><tr><th>Datum pregleda</th><th>Ocenjivač</th><th>Grla</th><th>Rezime</th><th>Napomena</th><th>Upisao</th></tr></thead><tbody>${L.map(p=>`<tr data-pe="${esc(p.id)}"><td>${esc(dmy(p.datum))}</td><td>${esc(p.ocenjivac||"")}</td><td>${(p.grla||[]).length}</td><td>${pcRez(p)}</td><td>${esc(p.napomena||"")}</td><td class="zn">${esc(p.ko||"")}</td></tr>`).join("")}</tbody></table>`:`<div class="prazno">Još nema upisanih pregleda – ${esc(PC_VR[PCT])}.<br>Unos: <b>+ Novi pregled</b> (direktno u programu) ili <b>📄 Tabela za unos</b> → popunite u Excelu → <b>📥 Uvezi Excel</b>.</div>`}</div>`}
 el.innerHTML=h}
// --- Excel: tabela za unos
async function pcTabela(){let X;try{X=await xLib()}catch(e){toast(e.message);return}const v=PCT,f=farma(),K=pcKol(v),d=pcDan();
const G=v==="vo"?[]:pcPredlog(v,d),val=(g,k)=>k==="starost"?pcZ(g.starost):g[k]??"";
 const A=[["GREENLAB – "+PC_VR[v]+" – tabela za unos"],["Farma:",(f.kompanija?f.kompanija+" – ":"")+f.naziv],["Datum pregleda:",""],["Ocenjivač:",""],["Napomena:",""],[],K.map(k=>k[1]),...G.map(g=>K.map(([k])=>k.startsWith("oc:")||k.startsWith("l:")?"":val(g,k)))];
 const ws=X.utils.aoa_to_sheet(A);ws["!cols"]=K.map(([k,n])=>({wch:k==="nap"?30:k.startsWith("oc:")?Math.max(7,n.length+1):Math.max(10,Math.min(26,n.length+2))}));
 const U=[["UPUTSTVO – "+PC_VR[v]],[],["1. Upišite datum pregleda (npr. 15.12.2026) i ime ocenjivača gore u tabeli „Unos“."],...(v==="vo"?[]:[["2. Spisak grla je popunjen iz kartice Životinje; grla koja nisu pregledana ostavite prazna (ne uvoze se), nova dopišite na dno."]])];
 if(v==="vo"){U.push(["2. Svaki red = jedno pregledano grlo. Obavezan je BROJ UŠNE MARKICE (može i samo kraj broja ili ID broj)."],["3. Visina / Težina / Tip: upišite reč iz tabele ispod; prazno = u redu."],["4. Komentar (zapažanje): slobodan tekst sa terena. Program sam prepozna reči fali kg, niža, zaostala, mršava, debela, bikasta, potpasana, odlična."],["5. Može i tabela sa terena sa samo dve kolone: Broj ušne markice i Zapažanje."],[],["Kolona","Šta se upisuje","Ulazi u „ne ispunjava uslov“"],...PC_VOS.flatMap(([,n,os])=>pcVoOps(os).map(o=>[n,o.naziv,o.ispod?"DA":"ne"])),[],["Uzrast (mes.)","Masa od–do (kg)","Greben od–do (cm)"],...PC.vo.uzrast.map(r=>[r.mes,r.kgOd+" – "+r.kgDo,r.grOd+" – "+r.grDo]))}
 else if(v==="otk"){U.push(["3. OTK upišite od 1 do 5, sa korakom 0,25 (npr. 3,25). Faza: jedna od navedenih."],[],["Faza","Cilj OTK od","do"],...PC.otk.faze.map(r=>[r.faza,r.od,r.do]),[],["Ocena","Šta se vidi"],...PC.otk.opis.map(r=>[r.ocena,r.opis]))}
 else U.push(["3. Svaku osobinu ocenite od 1 do 9. Prvotelke se ocenjuju od 30. do 150. dana laktacije."],[],["Br.","Osobina","Grupa","1 =","9 =","Mera"],...pcOs().map(o=>[o.br,o.naziv,o.grupa,o.jedan,o.devet,o.mera]));
 U.push([],["Izvor: "+PC_LIT[v]]);const wu=X.utils.aoa_to_sheet(U);wu["!cols"]=[{wch:22},{wch:40},{wch:24},{wch:28},{wch:28},{wch:30}];
 const wb=X.utils.book_new();X.utils.book_append_sheet(wb,ws,"Unos");X.utils.book_append_sheet(wb,wu,"Uputstvo");
 X.writeFile(wb,("Unos - "+PC_VR[v]+" - "+f.naziv).replace(/[\\/:*?"<>|]/g,"-")+".xlsx");toast(v==="vo"?"📄 Tabela preuzeta – upišite brojeve markica i zapažanja":"📄 Tabela preuzeta ("+G.length+" grla)")}
// --- Excel: uvoz popunjene tabele → otvara se unos na proveru, snima se tek na „Snimi“
function pcUvoz(){const i=document.createElement("input");i.type="file";i.accept=".xlsx,.xls,.xlsm,.ods";i.onchange=async()=>{const fl=i.files[0];if(!fl)return;
 try{const X=await xLib(),wb=X.read(await fl.arrayBuffer(),{type:"array",cellDates:true}),ws=wb.Sheets["Unos"]||wb.Sheets[wb.SheetNames[0]],R=X.utils.sheet_to_json(ws,{header:1,raw:true,defval:""});
  const hi=R.findIndex(r=>r.some(c=>/markic/i.test(String(c))));if(hi<0){toast("U fajlu nema kolone „Broj ušne markice“.");return}
  const glava=k=>{const r=R.slice(0,hi).find(r=>String(r[0]).trim().toLowerCase().startsWith(k));return r?r[1]:""};
  let d=glava("datum");if(d instanceof Date)d=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  else if(typeof d==="number"){const x=new Date(Math.round((d-25569)*864e5));d=x.toISOString().slice(0,10)}
  else{const m=String(d).trim().match(/^(\d{1,2})[.\/](\d{1,2})[.\/](\d{4})/);d=m?m[3]+"-"+m[2].padStart(2,"0")+"-"+m[1].padStart(2,"0"):""}
  const H=R[hi].map(c=>String(c).trim().toLowerCase()),K=pcKol(PCT),ix=K.map(([,n])=>H.indexOf(n.toLowerCase())),G=[];
  if(PCT==="vo"){const kol=re=>H.findIndex(h=>re.test(h)),iM=kol(/markic/),iV=kol(/^visin/),iT=kol(/te[zž]in|kila/),iP=kol(/^tip/),iK=kol(/koment|zapa[zž]|napom|opis/),dd=d||pcDan();
   R.slice(hi+1).forEach(r=>{const c=j=>j<0?"":String(r[j]??"").trim(),b=c(iM).replace(/\.0$/,"");if(!b)return;const kom=c(iK),oc=[...new Set(pcTumaci([c(iV),c(iT),c(iP),kom].join(" ")))],g={broj:b,oc};if(kom)g.nap=kom;const z=pcNadji(b);if(z&&z.markica)g.broj=z.markica;G.push(pcGrlo(z,g,dd))})}
  else
  R.slice(hi+1).forEach(r=>{const g={};K.forEach(([k],j)=>{if(ix[j]<0)return;const c=r[ix[j]],t=String(c??"").trim();
   if(k.startsWith("oc:")){if(t)(g.oc=g.oc||[]).push(k.slice(3))}else if(k.startsWith("l:")){const n=pcNum(t);(g.lin=g.lin||Array(pcOs().length).fill(null))[+k.slice(2)]=n}
   else if(["starost","obim","visina","masa","dan","ocena"].includes(k)){const n=pcNum(t);if(n!=null)g[k]=n}else if(t)g[k]=t});
   if(!g.broj||pcPrazan(g,PCT))return;const z=pcNadji(g.broj);G.push(pcGrlo(z,g,d||pcDan()))});
  if(!G.length){toast("U tabeli nema popunjenih grla.");return}
  PE={vrsta:PCT,datum:d||pcDan(),ocenjivac:String(glava("ocenjiva")||"").trim(),napomena:String(glava("napomena")||"").trim(),grla:G,izvor:fl.name};pcUnos();toast("Učitano "+G.length+" grla – proverite i kliknite „Snimi pregled“")}
 catch(e){toast("Fajl nije pročitan ("+e.message+")")}};i.click()}
// --- unos u programu
function pcNovi(){const d=pcDan();PE={vrsta:PCT,datum:d,ocenjivac:"",napomena:"",grla:[]};pcUnos()}
function pcUnos(){const st0=$("#peT")?$("#peT").scrollTop:0,e=PE,v=e.vrsta,K=pcKol(v),nb=e.grla.filter(g=>!pcNadji(g.broj)).length;
 const ii=(i,k,val,w,ph)=>`<input class="u" data-pe="${i}.${k}" value="${esc(val??"")}" style="width:${w};min-width:0"${ph?` placeholder="${ph}"`:""}>`;
 const red=(g,i)=>{const z=pcNadji(g.broj);let c=`<td style="color:var(--mut)">${i+1}</td><td>${ii(i,"broj",g.broj,"130px")}${z?"":` <span class="ugt" title="Nije nađeno u kartici Životinje">?</span>`}</td><td class="zn">${esc(g.idBroj||"")} ${esc(z?z.kategorija||"":"")}</td>`;
  if(v==="vo")c+=`<td>${g.starost!=null?pcZ(g.starost):""}</td>`+PC_VOS.map(([k,n,os])=>{const cur=pcVoKol(g,os),o=pcOc().find(x=>x.k===cur);return`<td><select class="u" data-pe="${i}.vos:${k}" style="width:120px;min-width:0;${o&&o.ispod?"background:#fee2e2;border-color:var(--red);color:var(--red)":o?"background:#dcfce7;border-color:var(--zel)":""}"><option value="">u redu</option>${pcVoOps(os).map(x=>`<option value="${esc(x.k)}"${x.k===cur?" selected":""}>${esc(x.naziv)}</option>`).join("")}</select></td>`}).join("");
  else if(v==="otk")c+=`<td><select class="u" data-pe="${i}.faza" style="width:170px;min-width:0"><option value=""></option>${PC.otk.faze.map(f=>`<option${g.faza===f.faza?" selected":""}>${esc(f.faza)}</option>`).join("")}</select></td><td>${ii(i,"dan",pcZ(g.dan),"60px")}</td><td><select class="u" data-pe="${i}.ocena" style="width:80px;min-width:0"><option value=""></option>${Array.from({length:17},(_,j)=>1+j*.25).map(x=>`<option value="${x}"${g.ocena===x?" selected":""}>${pcZ(x.toFixed(2))}</option>`).join("")}</select></td>`;
  else c+=`<td>${ii(i,"dan",pcZ(g.dan),"55px")}</td>`+pcOs().map((o,j)=>`<td>${ii(i,"l"+j,(g.lin||[])[j]??"","34px")}</td>`).join("");
  return`<tr>${c}<td>${ii(i,"nap",g.nap,v==="vo"?"300px":"170px")}</td><td><button class="x" data-act="pedel" data-i="${i}" title="Ukloni red">✕</button></td></tr>`};
 const hd=v==="vo"?"<th>Starost</th>"+PC_VOS.map(x=>`<th>${x[1]}</th>`).join(""):v==="otk"?"<th>Faza</th><th>Dan lakt.</th><th>OTK</th>":"<th>Dan lakt.</th>"+pcOs().map((o,j)=>`<th title="${esc(o.naziv)}: 1 = ${esc(o.jedan)}, 9 = ${esc(o.devet)}">${j+1}</th>`).join("");
 $("#dlg").innerHTML=`<div class="ov" id="ov"><div class="box" style="max-width:${v==="lin"?"1500px":"1250px"}" role="dialog" aria-modal="true">
 <div class="bh"><h3>${e.id?"✏":"+"} ${esc(PC_VR[v])} · ${esc(farma().naziv)}</h3><button class="btn sm" data-act="zatvori">✕ Zatvori</button></div>
 <div class="bb"><div class="g" style="grid-template-columns:170px 1fr 2fr"><label>Datum pregleda<input class="u" type="date" id="peD" value="${esc(e.datum)}"></label><label>Ocenjivač<input class="u" id="peO" value="${esc(e.ocenjivac)}"></label><label>Napomena<input class="u" id="peN" value="${esc(e.napomena)}"></label></div>
 ${e.izvor?`<p class="note">Uvezeno iz: <b>${esc(e.izvor)}</b>${nb?` · <span style="color:var(--red)">${nb} grla nije nađeno u kartici Životinje (?) – proverite broj</span>`:""}</p>`:""}
 ${v==="vo"?`<p class="note" style="color:var(--mut)">Upišite <b>broj ušne markice</b> (može kraj broja ili ID) i Enter. Visina / Težina / Tip: prazno = u redu; <span style="color:var(--red)">crveno</span> = ne ispunjava uslov. U <b>Komentar</b> upišite zapažanje sa terena – program sam prepozna fali kg, niža, zaostala, mršava, debela, bikasta, potpasana, odlična.</p>`:v==="lin"?`<p class="note" style="color:var(--mut)">Osobine 1–20 (pređite mišem preko broja za naziv): ${pcOs().map((o,j)=>`${j+1}. ${esc(o.naziv)}`).join(" · ")}</p>`:""}
 <div id="peT" style="overflow:auto;max-height:60vh"><table class="ko"><thead><tr><th>#</th><th>Broj ušne markice</th><th>ID / kategorija</th>${hd}<th>${v==="vo"?"Komentar (zapažanje)":"Napomena"}</th><th></th></tr></thead><tbody>${e.grla.map(red).join("")}</tbody></table></div>
 <div class="bar" style="margin-top:10px"><input class="trazi" id="peB" placeholder="Broj markice ili ID broj…" style="min-width:200px"><button class="btn sm" data-act="peadd">+ Dodaj grlo</button><button class="btn sm" data-act="pesva" title="Ubaci sva grla iz kartice Životinje za ovu procenu">${v==="vo"?"+ Ubaci junice 8–17 m":"+ Ubaci spisak iz Životinja"}</button><span class="zn">${e.grla.length} redova</span></div></div>
 <div class="bf">${e.id?`<button class="btn del" data-act="pebr" style="margin-right:auto">🗑 Obriši pregled</button>`:""}<button class="btn" data-act="zatvori">Otkaži</button><button class="btn pri" data-act="pesn">💾 Snimi pregled</button></div></div></div>`;
 $("#peT").scrollTop=st0;if(v==="vo")document.querySelectorAll('#dlg [data-pe$=".nap"],#dlg select[data-pe*="vos:"]').forEach(x=>x.onchange=()=>{const i=+x.dataset.pe.split(".")[0];pePokupi();if(x.tagName==="INPUT"){const g=PE.grla[i],p=pcTumaci(g.nap);PC_VOS.forEach(([,,os])=>{if(!pcVoKol(g,os)){const k=p.find(c=>pcVoOps(os).some(o=>o.k===c));if(k)(g.oc=g.oc||[]).push(k)}})}pcUnos()});const b=$("#peB");b.onkeydown=ev=>{if(ev.key==="Enter")document.querySelector('[data-act="peadd"]').click()};$("#peD").onchange=()=>{pePokupi();PE.grla.forEach(g=>{const z=pcNadji(g.broj);if(z)pcGrlo(z,g,PE.datum)});pcUnos()}}
function pePokupi(){const e=PE;if(!e||!$("#peD"))return;e.datum=$("#peD").value;e.ocenjivac=$("#peO").value.trim();e.napomena=$("#peN").value.trim();
 document.querySelectorAll("#dlg [data-pe]").forEach(x=>{const[i,k]=x.dataset.pe.split("."),g=e.grla[+i];if(!g)return;const t=x.value.trim();
  if(k.startsWith("vos:")){const os=(PC_VOS.find(x=>x[0]===k.slice(4))||[])[2]||[],kod=new Set(pcVoOps(os).map(o=>o.k));g.oc=(g.oc||[]).filter(c=>!kod.has(c));if(t)g.oc.push(t)}
  else if(k==="broj"){if(pcMark(t)!==pcMark(g.broj)){g.broj=t;delete g.zid;delete g.idBroj;delete g.kat;const z=pcNadji(t);if(z){if(z.markica)g.broj=z.markica;pcGrlo(z,g,e.datum)}}}
  else if(k[0]==="l"&&/^l\d+$/.test(k)){(g.lin=g.lin||Array(pcOs().length).fill(null))[+k.slice(1)]=pcNum(t)}
  else if(["obim","visina","masa","dan","ocena"].includes(k)){const n=pcNum(t);if(n==null)delete g[k];else g[k]=n}else{if(t)g[k]=t;else delete g[k]}})}
async function peSnimi(b){pePokupi();const e=PE;if(!e.datum){toast("Upišite datum pregleda.");return}
 if(e.vrsta==="otk"&&e.grla.some(g=>g.ocena!=null&&(g.ocena<1||g.ocena>5))){toast("OTK mora biti od 1 do 5.");return}
 if(e.vrsta==="lin"&&e.grla.some(g=>(g.lin||[]).some(x=>x!=null&&(x<1||x>9)))){toast("Linearne ocene moraju biti od 1 do 9.");return}
 const G=e.grla.filter(g=>g.broj&&!pcPrazan(g,e.vrsta)).map(g=>JSON.parse(JSON.stringify(g)));if(!G.length){toast("Nijedno grlo nema ocenu.");return}
 b.disabled=true;const sad=new Date().toISOString(),d={farmaId:FA,vrsta:e.vrsta,datum:e.datum,ocenjivac:e.ocenjivac,napomena:e.napomena,grla:G,n:G.length,ko:auth.currentUser.email,izmenjeno:sad};if(e.izvor)d.izvor=e.izvor;
 try{if(e.id)await db.doc("procene/"+e.id).set(d,{merge:true});else{d.kreirano=sad;await db.collection("procene").doc().set(d)}toast("💾 Pregled snimljen ("+G.length+" grla)");PE=null;$("#dlg").innerHTML="";PR.farma=null;pcCrtaj()}
 catch(x){toast("Nije snimljeno ("+(x.code||x.message)+")");b.disabled=false}}
document.addEventListener("click",async ev=>{const tr=ev.target.closest("tr[data-pe]");if(tr&&!ev.target.closest("[data-act]")){const p=PR.L.find(x=>x.id===tr.dataset.pe);if(p){PE=JSON.parse(JSON.stringify(p));pcUnos()}return}
 const t=ev.target.closest("[data-act]");if(!t)return;const a=t.dataset.act;
 if(a==="pcv"){if(PCV==="param")pcPokupi();PCV=PCV==="param"?"pregledi":"param";pcCrtaj()}
 else if(a==="pcnov")pcNovi();else if(a==="pcxt")pcTabela();else if(a==="pcxu")pcUvoz();
 else if(a==="peoc"){pePokupi();const g=PE.grla[+t.dataset.i],k=t.dataset.k;g.oc=g.oc||[];g.oc=g.oc.includes(k)?g.oc.filter(x=>x!==k):[...g.oc,k];if(k==="U"&&g.oc.includes("U"))g.oc=["U"];else if(k!=="U")g.oc=g.oc.filter(x=>x!=="U");pcUnos()}
 else if(a==="pedel"){pePokupi();PE.grla.splice(+t.dataset.i,1);pcUnos()}
 else if(a==="peadd"){pePokupi();const b=$("#peB").value.trim();if(!b)return;const z=pcNadji(b);if(z&&PE.grla.some(g=>g.zid===z.id)){toast("To grlo je već na spisku.");return}PE.grla.push(pcGrlo(z,{broj:z?"":b},PE.datum));if(!z)toast("Grlo „"+b+"“ nije nađeno u Životinjama – dodato po broju.");pcUnos();const n=$("#peB");n.focus()}
 else if(a==="pesva"){pePokupi();const ima=new Set(PE.grla.map(g=>g.zid).filter(Boolean)),N=pcPredlog(PE.vrsta,PE.datum).filter(g=>!ima.has(g.zid));PE.grla.push(...N);toast("Dodato "+N.length+" grla");pcUnos()}
 else if(a==="pesn")peSnimi(t);
 else if(a==="pebr"){if(!confirm("Obrisati ceo pregled od "+dmy(PE.datum)+" ("+PE.grla.length+" grla)? Ovo se ne može vratiti."))return;try{await db.doc("procene/"+PE.id).delete();toast("Pregled obrisan");PE=null;$("#dlg").innerHTML="";PR.farma=null;pcCrtaj()}catch(x){toast("Nije obrisano ("+(x.code||x.message)+")")}}});
