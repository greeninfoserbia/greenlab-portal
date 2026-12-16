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
   ["K","Fali kg","Kilaža",true],["V","Niža","Visina",true],["Z","Zaostala","Tip",true],["M","Mršava","Tip",true],
   ["D","Debela","Tip",false],["B","Bikasta","Tip",false],["P","Potpasana","Tip",false],["O","Odlična","–",false],["U","U redu","–",false]].map(([k,naziv,osobina,ispod])=>({k,naziv,osobina,ispod}))},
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
function pcCrtaj(){const el=$("#pc");if(!el)return;if(!PC){el.innerHTML='<div class="card prazno">Učitavam parametre…</div>';pcUcitaj();return}
 const T=[["vo","🐄 Pregled junica pred VO"],["otk","⚖ OTK – ocena telesne kondicije"],["lin","📐 Linearna ocena"]];
 let h=`<div class="card"><div class="bar"><span class="ft" style="margin:0;border:0">${T.map(([k,n])=>`<button class="ftb" data-act="pct" data-t="${k}" aria-selected="${PCT===k}" style="border-radius:10px;border-bottom:1.5px solid var(--zel)">${n}</button>`).join("")}</span>
 <span class="zn">⚙ Parametri (norme) – važe za sve farme · ${PCI?"snimljeno u bazi"+(PC._vreme?" "+esc(dmy(String(PC._vreme).slice(0,10))):"")+(PC._ko?" · "+esc(PC._ko):""):"izvorne vrednosti iz literature (još nisu snimljene u bazu)"}</span><span class="sp"></span>
 <button class="btn sm" data-act="pcizv" title="Vrati ovu karticu na vrednosti iz literature">↺ Izvorne vrednosti</button><button class="btn pri" data-act="pcsnimi">💾 Snimi parametre</button></div></div>`;
 const P=PC[PCT],opste=a=>`<div class="sek">Opšte norme</div><table class="ko"><thead><tr><th>Parametar</th><th>Vrednost</th><th>Izvor</th></tr></thead><tbody>${a.map((r,i)=>`<tr><td>${esc(r[1])}</td><td>${pcIn(`opste.${i}.2`,r[2],"260px")}</td><td>${pcIn(`opste.${i}.3`,r[3],"300px")}</td></tr>`).join("")}</tbody></table>`;
 h+=`<div class="card">`;
 if(PCT==="vo"){h+=`<div class="sek">Norma po uzrastu – Holštajn junice (masa i visina grebena)</div><table class="ko"><thead><tr><th>Uzrast (mes.)</th><th>Masa od (kg)</th><th>Masa do (kg)</th><th>Greben od (cm)</th><th>Greben do (cm)</th><th>OTK</th><th>Napomena</th></tr></thead><tbody>${P.uzrast.map((r,i)=>`<tr><td>${esc(r.mes)}</td>${["kgOd","kgDo","grOd","grDo"].map(f=>`<td>${pcIn(`uzrast.${i}.${f}`,r[f],"90px")}</td>`).join("")}<td>${pcIn(`uzrast.${i}.otk`,r.otk,"100px")}</td><td>${pcIn(`uzrast.${i}.nap`,r.nap,"240px")}</td></tr>`).join("")}</tbody></table>
  <div style="height:10px"></div>${opste(P.opste)}
  <div class="sek" style="margin-top:16px">Ocene na pregledu (klik po grlu)</div><table class="ko"><thead><tr><th>Oznaka</th><th>Ocena</th><th>Osobina (grafikon)</th><th>Ulazi u „ne ispunjava uslov“</th></tr></thead><tbody>${P.ocene.map((r,i)=>`<tr><td>${esc(r.k)}</td><td>${pcIn(`ocene.${i}.naziv`,r.naziv,"140px")}</td><td>${pcIn(`ocene.${i}.osobina`,r.osobina,"110px")}</td><td style="text-align:center">${pcCb(`ocene.${i}.ispod`,r.ispod)}</td></tr>`).join("")}</tbody></table>`}
 else if(PCT==="otk"){h+=opste(P.opste)+`<div class="sek" style="margin-top:16px">Ciljna OTK po fazi</div><table class="ko"><thead><tr><th>Faza</th><th>OTK od</th><th>OTK do</th></tr></thead><tbody>${P.faze.map((r,i)=>`<tr><td>${pcIn(`faze.${i}.faza`,r.faza,"200px")}</td><td>${pcIn(`faze.${i}.od`,r.od,"80px")}</td><td>${pcIn(`faze.${i}.do`,r.do,"80px")}</td></tr>`).join("")}</tbody></table>
  <div class="sek" style="margin-top:16px">Kako se određuje ocena (pogled sa strane i odozad)</div><table class="ko"><thead><tr><th>Ocena</th><th>Šta se vidi</th></tr></thead><tbody>${P.opis.map((r,i)=>`<tr><td>${pcIn(`opis.${i}.ocena`,r.ocena,"70px")}</td><td>${pcIn(`opis.${i}.opis`,r.opis,"720px")}</td></tr>`).join("")}</tbody></table>`}
 else{h+=opste(P.opste)+`<div class="sek" style="margin-top:16px">Linearne osobine (WHFF 2026)</div><table class="ko"><thead><tr><th>Br.</th><th>Grupa</th><th>Osobina</th><th>1 =</th><th>9 =</th><th>Mera / referenca</th></tr></thead><tbody>${P.osobine.map((r,i)=>`<tr><td>${esc(r.br)}</td><td>${pcIn(`osobine.${i}.grupa`,r.grupa,"130px")}</td><td>${pcIn(`osobine.${i}.naziv`,r.naziv,"210px")}</td><td>${pcIn(`osobine.${i}.jedan`,r.jedan,"250px")}</td><td>${pcIn(`osobine.${i}.devet`,r.devet,"230px")}</td><td>${pcIn(`osobine.${i}.mera`,r.mera,"340px")}</td></tr>`).join("")}</tbody></table>`}
 h+=`<p class="note" style="margin-top:14px;color:var(--mut)"><b>Izvor:</b> ${esc(PC_LIT[PCT])}</p></div>`;el.innerHTML=h}
function pcPokupi(){const P=PC[PCT];document.querySelectorAll("#pc [data-pc]").forEach(i=>{const p=i.dataset.pc.split("."),o=P[p[0]][+p[1]];o[p[2]]=i.type==="checkbox"?i.checked:i.value.trim()})}
document.addEventListener("click",async ev=>{const t=ev.target.closest("[data-act]");if(!t)return;const a=t.dataset.act;
 if(a==="pct"){pcPokupi();PCT=t.dataset.t;pcCrtaj()}
 else if(a==="pcizv"){if(!confirm("Vratiti ovu karticu na vrednosti iz literature? (U bazi se menja tek kad kliknete „Snimi parametre“.)"))return;PC[PCT]=pcKl(PC_IZV[PCT]);pcCrtaj()}
 else if(a==="pcsnimi"){pcPokupi();t.disabled=true;try{const d={vo:PC.vo,otk:PC.otk,lin:PC.lin,ko:auth.currentUser.email,izmenjeno:new Date().toISOString()};await db.doc("parametri/procenaZivotinja").set(d);PC._ko=d.ko;PC._vreme=d.izmenjeno;PCI=true;toast("💾 Parametri snimljeni");pcCrtaj()}catch(x){toast("Nije snimljeno ("+(x.code||x.message)+")");t.disabled=false}}});
