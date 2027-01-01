/* KARTICA BIBLIOTEKA (Vladimir, 28.12.2026): važne stvari o genetici, zapisane jednom i na jednom mestu.
   Članci: EBV/PTA za krave (sa primerima), HHP$ indeks. Uz EBV ide kalkulator za izračunavanje na licu mesta. */
const BIB_O=[["NM$","NM$","$"],["HHP$","HHP$","$"],["PTAM","Mleko","kg"],["PTAF","Mlečna mast","kg"],["PTAP","Protein","kg"],["PL","Dugovečnost (PL)","mes."],["SCS","Somatske ćelije (SCS)",""],["DPR","Plodnost ćerki (DPR)","%"]];
const BIB_R=[["s","Otac krave"],["mgs","Otac majke"],["mggs","Otac majčine majke"],["d","Majka – samo ako ima genomski test"]];
const bibF=(x,d=0,bp)=>x==null||isNaN(x)?"–":(x>0&&!bp?"+":"")+x.toFixed(d).replace(".",",");
const bibN=v=>{v=String(v??"").trim().replace(",",".");return v===""||isNaN(+v)?null:+v};
function bibPopuni(r){const el=document.getElementById("bib_"+r+"_ime");if(!el)return;const n=el.value.trim().toLowerCase();if(!n)return;const b=(typeof BIK!=="undefined"?BIK:[]).find(b=>String(b.naziv||"").toLowerCase()===n);if(!b)return;const p=typeof ssPv==="function"?ssPv(b):null;if(!p){toast("Za ovog bika procena nije učitana – upišite vrednosti ručno");return}
 BIB_O.forEach(([k])=>{const i=document.getElementById("bib_"+r+"_"+k);if(i&&p.v[k]!=null&&p.v[k]!=="")i.value=String(p.v[k]).replace(".",",")});const rl=document.getElementById("bib_"+r+"_rel");if(rl&&p.v.Rel)rl.value=String(p.v.Rel).replace("%","");bibRac()}
function bibRac(){const g=(r,k)=>bibN((document.getElementById("bib_"+r+"_"+k)||{}).value),out=document.getElementById("bibRez");if(!out)return;
 const P=k=>g("p",k)??(k==="SCS"?2.9:0),imaD=BIB_O.some(([k])=>g("d",k)!=null);
 const rS=(g("s","rel")??0)/100,rM=(g("mgs","rel")??0)/100,rMM=(g("mggs","rel")??0)/100,rD=(g("d","rel")??0)/100;
 const relMajke=imaD?rD:rM/4+rMM/16,rel=(rS+relMajke)/4;
 const red=BIB_O.map(([k,n,j])=>{const s=g("s",k);let m;if(imaD&&g("d",k)!=null)m=g("d",k);else{const a=g("mgs",k),b=g("mggs",k);m=a==null&&b==null?null:0.5*(a??P(k))+0.25*(b??P(k))+0.25*P(k)}
  const e=s==null&&m==null?null:0.5*(s??P(k))+0.5*(m??P(k)),d=k==="SCS"?2:k==="PL"||k==="DPR"?1:0;return`<tr><td>${esc(n)}</td><td>${bibF(m,d,k==="SCS")}</td><td><b>${bibF(e,d,k==="SCS")}</b> ${e==null?"":esc(j)}</td></tr>`}).join("");
 out.innerHTML=`<table class="izfm"><thead><tr><th>Osobina</th><th>Procena majke</th><th>Procena krave (EBV)</th></tr></thead><tbody>${red}</tbody></table>
 <p style="margin:.6em 0 0"><b>Pouzdanost procene krave: ${Math.round(rel*100)}%</b> ${imaD?"(majka ima genomski test)":"(majka bez testa – procena iz njenih predaka)"}. Za poređenje: krava sa genomskim testom ima oko 70%.</p>
 <p style="margin:.3em 0 0;color:#555"><small>Prazno polje kod predaka program zamenjuje prosekom generacije (red ispod tabele; ako ga ne znate, ostavite 0 – to je prosek populacije za koju su bikovi procenjeni; za SCS prosek je oko 2,9).</small></p>`}
function bibKalk(){const ul=(r,k)=>`<input id="bib_${r}_${k}"${r==="p"&&k==="SCS"?" value=\"2,9\"":""} inputmode="decimal" oninput="bibRac()" style="width:4.6em">`;
 const imena=[...new Set((typeof BIK!=="undefined"?BIK:[]).map(b=>b.naziv).filter(Boolean))].sort();
 return`<div class="card" id="bibKalk"><h2 style="margin-top:0">Kalkulator: procena priplodne vrednosti krave bez testa</h2>
 <p>Upišite ime bika (program sam popuni vrednosti ako je bik u bazi i procena je učitana) ili upišite brojeve ručno sa kataloga. Pouzdanost se upisuje u procentima. Ako majka ima genomski test, upišite i njen red – tada se otac majke i otac majčine majke ne koriste.</p>
 <datalist id="bib_dl">${imena.map(n=>`<option value="${esc(n)}">`).join("")}</datalist>
 <div class="tw" style="overflow-x:auto"><table class="izfm"><thead><tr><th>Predak</th><th>Ime bika</th>${BIB_O.map(o=>`<th>${esc(o[1])}</th>`).join("")}<th>Pouzdanost %</th></tr></thead><tbody>
 ${BIB_R.map(([r,n])=>`<tr><td><b>${esc(n)}</b></td><td>${r==="d"?"–":`<input id="bib_${r}_ime" list="bib_dl" onchange="bibPopuni('${r}')" style="width:11em">`}</td>${BIB_O.map(o=>`<td>${ul(r,o[0])}</td>`).join("")}<td>${ul(r,"rel")}</td></tr>`).join("")}
 <tr><td><i>Prosek generacije</i></td><td></td>${BIB_O.map(o=>`<td>${ul("p",o[0])}</td>`).join("")}<td></td></tr>
 </tbody></table></div><h3>Rezultat</h3><div id="bibRez"></div>
 <p><button class="btn" onclick="bibPrimer()">Upiši primer</button> <button class="btn" onclick="bibBrisi()">Obriši polja</button></p></div>`}
function bibPrimer(){const V={s:{"NM$":1050,"HHP$":1150,PTAM:1100,PTAF:85,PTAP:45,PL:5.5,SCS:2.75,DPR:1.5,rel:75},mgs:{"NM$":750,"HHP$":800,PTAM:900,PTAF:60,PTAP:35,PL:4,SCS:2.85,DPR:0.5,rel:90},mggs:{"NM$":400,"HHP$":450,PTAM:500,PTAF:30,PTAP:20,PL:2.5,SCS:2.9,DPR:-0.5,rel:99}};
 Object.entries(V).forEach(([r,o])=>Object.entries(o).forEach(([k,v])=>{const i=document.getElementById("bib_"+r+"_"+k);if(i)i.value=String(v).replace(".",",")}));bibRac()}
function bibBrisi(){document.querySelectorAll("#bibKalk input").forEach(i=>i.value="");const sc=document.getElementById("bib_p_SCS");if(sc)sc.value="2,9";bibRac()}
const BIB_EBV=`<h2 style="margin-top:0">EBV i PTA – priplodna vrednost krave</h2>
<p><b>Šta je to.</b> Priplodna vrednost (EBV, <i>estimated breeding value</i>) govori koliko je grlo genetski bolje ili lošije od proseka populacije. U Americi se objavljuje PTA (<i>predicted transmitting ability</i>), što je polovina priplodne vrednosti – ono što grlo prenosi na potomstvo, jer svaki roditelj daje pola gena. Sve vrednosti u katalozima bikova i u genomskim testovima su PTA. Kad u programu piše „procena“ ili EBV za kravu, misli se na isto merilo kao kod bikova, da bi se mogli porediti i sabirati.</p>
<p><b>Od čega se sastoji procena krave.</b> Zvanična procena (USDA, CDCB) ima tri dela, i svaki ima svoju težinu prema tome koliko informacija nosi:</p>
<ul><li><b>Prosek roditelja</b> – (otac + majka) / 2. Ovo je jedino što postoji za junicu bez testa.</li>
<li><b>Sopstvena proizvodnja</b> – koliko krava odstupa od vršnjakinja u istom stadu, istoj godini i sezoni. Uzima se polovina tog odstupanja, korigovana za heritabilitet osobine.</li>
<li><b>Potomstvo</b> – ćerke krave, ako ih ima. Kod krava ovo je malo, kod bikova je to glavni deo.</li></ul>
<p><b>Kada majka nema test.</b> Tada se majka zameni procenom iz njenih predaka. Iz toga ispada pravilo koje se lako pamti:</p>
<p style="font-size:1.08em;padding:.5em .8em;background:#f5f5f2;border-left:4px solid #b3001b"><b>EBV krave ≈ ½ otac + ¼ otac majke + ⅛ otac majčine majke + ⅛ prosek generacije</b></p>
<p>Ako majka ima genomski test: <b>EBV krave = ½ otac + ½ majka</b>.</p>
<p><b>Pouzdanost.</b> Procena iz pedigrea je mnogo nesigurnija od testa. Pouzdanost proseka roditelja je (pouzdanost oca + pouzdanost majke) / 4. Za junicu čiji otac ima 99%, a majka nema test, to ispadne oko 30–35%. Genomski test daje oko 70%. Zato se i rođene sestre mogu dosta razlikovati – svaka dobija drugu polovinu gena od svakog roditelja, a to vidi samo test.</p>
<p><b>Uloga heritabiliteta.</b> Heritabilitet je već ugrađen u PTA bika i krave: zato bikovi imaju širok raspon za mleko, a uzak za plodnost (DPR 4%) ili preživljavanje (LIV 1–2%). Heritabilitet ne menja računicu ½ + ¼ + ⅛, ali utiče na dve stvari: koliko vredi sopstvena proizvodnja krave (kod niskog heritabiliteta skoro ništa) i koliko će se ćerke međusobno razlikovati. Za osobine niskog heritabiliteta pedigre i genomski test su skoro jedini izvor informacije.</p>
<h3>Primer 1 – junica bez testa</h3>
<table class="izfm"><thead><tr><th></th><th>NM$</th><th>Mleko kg</th><th>Pouzdanost</th></tr></thead><tbody>
<tr><td>Otac</td><td>+1050</td><td>+1100</td><td>75% (genomski mlad bik)</td></tr>
<tr><td>Otac majke</td><td>+750</td><td>+900</td><td>90%</td></tr>
<tr><td>Otac majčine majke</td><td>+400</td><td>+500</td><td>99%</td></tr>
<tr><td>Prosek generacije</td><td>0</td><td>0</td><td></td></tr>
<tr><td><b>Procena junice</b></td><td><b>½·1050 + ¼·750 + ⅛·400 + ⅛·0 = +763</b></td><td><b>½·1100 + ¼·900 + ⅛·500 = +838</b></td><td><b>oko 26%</b></td></tr></tbody></table>
<p>Pouzdanost: majka bez testa ima 90/4 + 99/16 ≈ 29%, junica (75 + 29) / 4 ≈ 26%.</p>
<h3>Primer 2 – ista junica, majka ima genomski test</h3>
<p>Majka: NM$ +620, mleko +700, pouzdanost 70%. Procena junice: ½·1050 + ½·620 = <b>+835 NM$</b>, mleko ½·1100 + ½·700 = <b>+900 kg</b>. Pouzdanost (75 + 70) / 4 ≈ <b>36%</b>. Vidi se da test majke malo menja broj, ali podiže sigurnost – a test same junice podiže je na oko 70%.</p>
<h3>Kako to koristimo u programu</h3>
<p>Za grla sa genomskim testom uzimamo test. Za grla bez testa program sam računa procenu iz pedigrea po ovom pravilu (majku iz stada računa iz njenog kartona, a ako je testirana uzima njen test) i uz nju piše nižu pouzdanost. Procena se vidi u kartonu grla i u delu 4 ove kartice. Kad se krave rangiraju za vrhunske, srednje i tovne grupe (VO grupe), gleda se prosek grupe, a ne pojedinačno grlo: greška procene kod jedne krave je velika, ali se kod grupe od 30–50 grla većim delom poništi.</p>
<p><small>Izvori: VanRaden i Wiggans 1991, Journal of Dairy Science 74:2737; Wiggans, VanRaden i Powell 1992, JDS 75:2834; Harris i Johnson 1998; USDA AIPL, procena krava sa nepoznatom majkom (2003). Svi su u kartici Izvori.</small></p>`;
const BIB_HHP=[["Proizvodnja","Protein 27,5% · Mlečna mast 18,8%",46],["Plodnost","DPR 11,2% · CCR 6,1%",17],["Zdravlje","Mastitis 6,5% · SCS 4,4% (niže je bolje) · Livabilnost 4,7% · Ketoza 0,4%",16],["Efikasnost hrane","RFI 4,7% (niže je bolje)",9],["Dugovečnost","PL 5,8%",6],["Eksterijer i noge","Dubina tela 2,8% i visina 1,9% (manje je bolje) · ugao karlice, širina karlice, visina vimena, plasman sisa",5]];
const BIB_HHPT=`<h2 style="margin-top:0">HHP$ – Healthy Herd Profit</h2>
<p><b>Šta je to.</b> HHP$ je ekonomski indeks firme Select Sires (zaštićeni naziv). Kao i NM$, izražen je u dolarima: koliko će ćerka bika doneti više profita tokom života od ćerke prosečnog bika. Razlika je u tome šta se nagrađuje: HHP$ daje veću težinu zdravlju, plodnosti i efikasnosti hrane, a gleda i telo krave – da ne bude prevelika.</p>
<p><b>Zašto je dobar za naše farme.</b> Kod nas je najveći trošak ono što NM$ slabije vidi: mastitis, ketoza, prazni dani, rano izlučenje i skupa hrana. HHP$ bira bikove čije ćerke rade dugo i bez problema, a ne samo one koje daju najviše mleka u prvoj laktaciji. Krupna krava jede više za održavanje, pa HHP$ blago kažnjava visinu i dubinu tela.</p>
<p><b>Kakvo potomstvo predviđa.</b> Ćerke bikova sa visokim HHP$: više proteina i masti u kilogramima, ređi mastitis i niži SCS, ranije steone posle teljenja, manje uginuća i izlučenja, isto mleko za manje hrane, srednje velike krave sa dobrim vimenom i nogama. Ne očekujte rekordnu laktaciju po kravi – očekujte više zdravih krava u stadu i veći profit po kravi godišnje.</p>
<h3>Koliko koja osobina učestvuje</h3>
<div class="tw" style="overflow-x:auto"><table class="izfm"><thead><tr><th>Grupa</th><th>Udeo</th><th></th><th>Osobine</th></tr></thead><tbody>
${BIB_HHP.map(([g,o,p])=>`<tr><td><b>${g}</b></td><td>${p}%</td><td style="min-width:120px"><div style="height:10px;width:${p*2}%;background:#b3001b;border-radius:2px"></div></td><td>${o}</td></tr>`).join("")}</tbody></table></div>
<p><small><b>Napomena:</b> Select Sires ne objavljuje tačnu formulu. Udeli su naša procena: izračunali smo HHP$ iz osobina 445 bikova Select Sires (slaganje sa objavljenim HHP$ 99,8%, prosečna greška 11 $) i pomnožili težine sa rasponom svake osobine. Select Sires piše da somatske ćelije i mastitis zajedno čine oko 19% indeksa, kod nas izlazi oko 11%, jer se SCS i mastitis delimično preklapaju. Procena se menja sa svakim novim proofom.</small></p>
<h3>Kako to koristimo u programu</h3>
<p>HHP$ se vidi u bazi bikova pored NM$. Kad farma izabere HHP$ kao odgajivački cilj, krave se rangiraju i bikovi biraju po istim težinama, da pravac odgajivanja bude isti za ženska grla i za bikove.</p>`;
function biblioteka(){setTimeout(bibRac,0);return`<div class="card"><h2 style="margin-top:0">Biblioteka</h2><p>Ovde su zapisane važne stvari o genetici i odgajivanju – kako se šta računa i zašto. Pišemo jednom, koristimo uvek.</p>
<p><a href="#bibE">1. EBV i PTA – priplodna vrednost krave</a> · <a href="#bibKalk">2. Kalkulator na licu mesta</a> · <a href="#bibH">3. HHP$ indeks</a> · <a href="#bibP">4. Procene iz pedigrea za ovu farmu</a> · <a href="#bibO">5. Grla bez oca</a> · <a href="#bibProt">6. Protokoli stada – šta kaže literatura</a> · <a href="#bibDP">7. Kako su složeni drugi programi (DelPro)</a></p></div>
<div class="card" id="bibE">${BIB_EBV}</div>${bibKalk()}<div class="card" id="bibH">${BIB_HHPT}</div>${typeof ppPregled==="function"?kartica(()=>ppPregled()):""}${typeof ppBezOca==="function"?kartica(()=>ppBezOca()):""}<div class="card" id="bibProt">${BIB_PROT}</div><div class="card" id="bibDP">${BIB_DP}</div>`}

/* 31.12.2026 Vladimir: literatura za ponavljajuće protokole stada i poređenje sa programom DelPro, na srpskom. Izvori su u kartici Izvori. */
const BIB_PROT=`<h2 style="margin-top:0">6. Protokoli stada – šta kaže literatura</h2>
<p>Ideja: program sam zakazuje poslove po pravilu (pregled sveže oteljene, pregled steonosti, zasušenje, obrezivanje papaka, vakcinacija), a oni odmah idu u Akcione liste i u Green Alert. Pre ugradnje su prikupljene vrednosti iz američke literature (univerziteti Cornell, Penn State, Wisconsin, Kentucky, Kansas State, Oklahoma State, Merck priručnik, AABP). Vrednosti su predlog i za svaku farmu mogu da se promene u Parametrima.</p>
<style>#bibProt table td,#bibProt table th{white-space:normal!important;vertical-align:top}#bibProt table td:first-child{white-space:nowrap!important}</style><table class="izt" style="width:100%"><thead><tr><th>Posao</th><th>Šta kaže literatura</th><th>Predlog</th></tr></thead><tbody>
<tr><td><b>Praćenje sveže oteljene</b></td><td>Svaki dan prvih 10 dana, posle jutarnje muže, sa merenjem temperature. Normalno 38,6–39,2 °C, groznica preko 39,4 °C. Krava izlazi iz praćenja posle 3 dana normalne temperature i najmanje 10 dana od teljenja.</td><td>svaki dan, 1.–10. dan</td></tr>
<tr><td><b>Prvi pregled steonosti</b></td><td>Ultrazvukom 28–35 dana posle VO (kod junica par dana ranije), rukom oko 38 dana.</td><td>32. dan posle VO</td></tr>
<tr><td><b>Potvrda steonosti</b></td><td>Oko 60 dana posle VO (Cornell 63 ± 3). Plod se najčešće gubi između 28. i 42. dana (11 %), zatim 6 % do 56. dana i 2 % do 98. dana.</td><td>60. dan posle VO</td></tr>
<tr><td><b>Dobrovoljni period čekanja</b></td><td>45–60 dana posle teljenja; jedna holandska analiza: duže od 45 dana prosečnoj kravi donosi gubitak.</td><td>50 dana</td></tr>
<tr><td><b>Zasušenje</b></td><td>60 dana je klasičan cilj; 40–45 dana je prihvatljivo, uz nešto manje mleka u sledećoj laktaciji i veći rizik od zaostale posteljice.</td><td>60 dana (menja se)</td></tr>
<tr><td><b>Obrezivanje papaka</b></td><td>Najmanje dva puta po laktaciji: pri zasušenju i između 60. i 150. dana, najbolje 80.–120. dana.</td><td>pri zasušenju i 100. dan</td></tr>
<tr><td><b>Vakcinacija</b></td><td>Nema jednog rasporeda za sve farme. Proliv teladi: 6 i 3 nedelje pre teljenja. Respiratorne bolesti i leptospiroza: 40–60 dana pre teljenja, dopunska doza jednom godišnje. J5 (mastitis): pri zasušenju, 30 dana kasnije i u poslednje 2 nedelje pred teljenje.</td><td>kalup; raspored određuje veterinar farme</td></tr>
</tbody></table>
<p class="zn">Istraživanja su rađena u SAD. Pre ugradnje u program vrednosti treba uporediti sa domaćom praksom i veterinarima na farmama.</p>`;
const BIB_DP=`<h2 style="margin-top:0">7. Kako su složeni drugi programi za stado – DelPro (DeLaval)</h2>
<p>DelPro je program švedske kompanije DeLaval. Prodaje se uz licencu, najčešće uz njihovu opremu za muženje; javnog priručnika i probne verzije nema. Iz javnih opisa proizvođača vidi se kako je program složen:</p>
<ul><li><b>Kontrolna tabla</b> – pregled farme po ključnim pokazateljima, „početak radnog dana“. Kod nas: <b>Početna</b> i <b>Pokazatelji</b>.</li>
<li><b>Spisak grla sa filterima i karton grla</b>. Kod nas: <b>Listing životinja</b> i <b>Repro status</b>.</li>
<li><b>Upis događaja</b> – osemenjavanje, pregled steonosti, lečenje. Kod nas: <b>Upis događaja</b>.</li>
<li><b>Liste „za pažnju“</b> – teljenje, zasušenje, osemenjavanje. Kod nas: <b>Akcione liste</b>.</li>
<li><b>Aplikacija za telefon (Companion)</b> – upis na licu mesta u štali. Kod nas: <b>Green Alert</b>.</li>
<li><b>Ponavljajući protokoli stada i radna uputstva</b> – program sam zakazuje poslove po pravilu. Kod nas: u pripremi (odeljak 6).</li>
<li><b>Modeli predviđanja</b> (reprodukcija, mastitis, ketoza) iz senzora i muznog sistema. Kod nas nema, jer zahtevaju senzore.</li>
<li><b>Doprinos krave broju somatskih ćelija u zbirnom mleku</b>. Kod nas: moguće iz kontrole mlečnosti.</li></ul>
<p>Izvori: <a href="https://www.delaval.com/en-gb/farm-solutions/farm-management/delaval-delpro/applications/delpro-farmmanager/" target="_blank" rel="noopener">DelPro FarmManager</a> · <a href="https://delaval.com/en-ca/explore/farm-management" target="_blank" rel="noopener">DelPro platforma</a> · <a href="https://delaval.com/en-ca/explore/farm-management/delaval-delpro/applications/delpro-companion" target="_blank" rel="noopener">DelPro Companion</a> · <a href="https://www.delaval.com/globalassets/en-master/bettle/delaval-plus/2025-update/delpro-farmmanager-and-companion-one-pager.pdf" target="_blank" rel="noopener">FarmManager i Companion (PDF)</a> · <a href="https://www.delaval.com/en-gb/farm-solutions/farm-management/delaval-delpro/how-to-videos/working-with-delpro-videos/" target="_blank" rel="noopener">video uputstva</a> · <a href="https://www.delaval.com/en-gb/farm-solutions/farm-management/delaval-delpro/biomodels/" target="_blank" rel="noopener">BioModels</a> (pregledano 31.12.2026).</p>`;
