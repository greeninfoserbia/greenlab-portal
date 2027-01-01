/* CENE NA BERZI (Vladimir 1.1.2027: „uzmi cene sa berze trenutno kod nas… otvori karticu Cene na berzi: žitarice, životinje živa vaga, polutke“).
   Javni podaci: Produktna berza Novi Sad (nedeljni izveštaj), STIPS – Sistem tržišnih informacija poljoprivrede Srbije (nedeljni bilten), NBS (kurs), RZS i štampa (mleko).
   Cene se upisuju ovde kad izađe novi izveštaj; svaki izvor je i u Literaturi (Cene na tržištu). ROI kalkulator u GreenMate-u uzima cenu teladi i kurs odavde. */
const BERZA={
 dat:"1.1.2027",
 kurs:{usd:110.8595,eur:117.4335,dat:"31.12.2026",iz:"Narodna banka Srbije, srednji kurs",url:"https://webappcenter.nbs.rs/ExchangeRateWebApp/ExchangeRate/CurrentMiddleRate"},
 zit:{n:"Žitarice i uljarice – Produktna berza Novi Sad",per:"nedelja 21–25.12.2026",iz:"Produktna berza Novi Sad, nedeljni izveštaj (preneo Agroservis)",url:"https://agroservis.rs/produktna-berza-novi-sad-nedeljni-izveptaj-28-12-2026/",
  zag:["Proizvod","Cena bez PDV","Sa PDV","Promena","Napomena"],
  red:[["Pšenica",22.05,24.26,"+1,61 %","raspon 21,80–22,30; 78 % prometa"],["Kukuruz",20.27,22.29,"−1,19 %","20,20–20,30, bez analize na aflatoksin"],["Soja (zrno)",67.00,73.70,"+3,08 %","malo ponude"],["Stočni ječam",19.60,21.56,"","početkom nedelje, zatim bez prometa"],["Suncokretova sačma",27.15,null,"","ponuda 27,00–27,30, bez zaključenih poslova"]]},
 stoka:{n:"Životinje – živa vaga",per:"bilten br. 51, 14–20.12.2026",iz:"STIPS – Ministarstvo poljoprivrede, nedeljni bilten (preneo Agroservis)",url:"https://agroservis.rs/jagnjad-sve-skuplja-pred-praznike-prasad-do-450-a-telad-do-1-100-dinara-po-kilogramu/",
  zag:["Kategorija","Stočne pijace","Klanice"],
  red:[["Telad 80–160 kg","800–1.100","720–1.100"],["Tovni bikovi preko 500 kg","410","400–550"],["Tovna junad preko 480 kg","–","410–480"],["Krave za klanje","220–280","225–300"],["Prasad 16–25 kg","330–450","319–450"],["Tovljenici 80–120 kg","230–280","170–250"],["Tovljenici preko 120 kg","190–300","160–260"],["Jagnjad","470–600","450–550"],["Ovce","170–250","180–200"]]},
 hrana:{n:"Stočna hrana – pijace i silosi",per:"STIPS, kraj oktobra – decembar 2026",iz:"STIPS – Ministarstvo poljoprivrede (preneo Agroservis)",url:"https://agroservis.rs/jagnjad-sve-skuplja-pred-praznike-prasad-do-450-a-telad-do-1-100-dinara-po-kilogramu/",
  zag:["Hranivo","Cena","Gde"],
  red:[["Sojina sačma 44 %","100–110","Kikinda, Užice, Loznica"],["Suncokretova sačma 33 %","42–58","Kikinda, Užice, Loznica"],["Sojino zrno","65","silos Subotica"],["Stočno brašno","37","Sremska Mitrovica"],["Kukuruz (pijaca)","31–33","Pančevo, Užice, Loznica"],["Pšenica (silos)","23","Loznica"],["Lucerka u balama","30–32","Leskovac, Kikinda"]]},
 polut:{n:"Polutke i meso",per:"",iz:"STIPS ne objavljuje nedeljnu cenu polutki",url:"",
  zag:["Proizvod","Cena","Napomena"],
  red:[["Juneće polutke","–","nema javne nedeljne cene; upisaćemo kad dobijemo cenu klanice"],["Svinjske polutke","≈ 350–430","ponude klanica i oglasi, jesen 2026 – nije zvanična cena"]]},
 mleko:{n:"Otkupna cena mleka",per:"decembar 2026",iz:"RZS (maj 2026) i štampa (decembar 2026)",url:"https://smederevouzivo.rs/2026/12/17/mleko-u-srbiji-na-granici-isplativosti-polovina-stocara-bi-mogla-da-odustane-od-proizvodnje/",
  zag:["Stavka","din/l","Napomena"],
  red:[["Prosečna otkupna cena","≈ 42–47","decembar 2026, po izjavama proizvođača; mlekare najavile pad"],["Male farme","35–36",""],["Velike farme","52–55","po kvalitetu i količini"],["Premija države","19","po litru, posebno"],["RZS, poslednji zvanični podatak","49,73","maj 2026"]]},
 /* za ROI: cena teleta – sredina raspona u klanicama za telad 80–160 kg */
 tele:{min:720,max:1100,kg:80}
};
const berTele=()=>(BERZA.tele.min+BERZA.tele.max)/2,berTeleUsd=kg=>Math.round((kg||BERZA.tele.kg)*berTele()/BERZA.kurs.usd);
function cenaBerza(){const B=BERZA,f=v=>v==null?"–":typeof v==="number"?nrF(v,2):esc(v),src=o=>`<p class="zn" style="margin:4px 0 0;font-size:.78rem">Izvor: ${o.url?`<a href="${o.url}" target="_blank" rel="noopener">${esc(o.iz)}</a>`:esc(o.iz)}${o.per?" · "+esc(o.per):""}</p>`;
 const kart=(o,jed,w)=>`<div class="card" style="margin:0${w?";grid-column:span "+w:""}"><h3 style="margin:0 0 6px">${esc(o.n)}</h3>${jed?`<p class="zn" style="margin:0 0 6px;font-size:.8rem">${jed}</p>`:""}<div class="tw" style="max-height:360px;overflow:auto"><table class="bert"><thead><tr>${o.zag.map((h,i)=>`<th${i&&!/Napomena|Gde/.test(h)?' class="r"':""}>${h}</th>`).join("")}</tr></thead><tbody>${o.red.map(r=>`<tr>${r.map((c,i)=>`<td${i&&!/Napomena|Gde/.test(o.zag[i])?' class="r"':""}>${i===0?"<b>"+esc(c)+"</b>":f(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>${src(o)}</div>`;
 return`<style>table.bert{width:100%;font-size:.84rem;border-collapse:collapse}table.bert th,table.bert td{padding:4px 7px;white-space:normal!important}table.bert .r{text-align:right;white-space:nowrap!important}@media(max-width:900px){#ber .card{grid-column:auto!important}}</style><div class="card"><div class="bar" style="flex-wrap:wrap;gap:8px;margin:0"><h2 style="margin:0">Cene na berzi</h2><span class="sp"></span><span class="zn">Stanje: <b>${esc(B.dat)}</b> · kurs NBS ${esc(B.kurs.dat)}: 1 $ = ${nrF(B.kurs.usd,2)} din, 1 € = ${nrF(B.kurs.eur,2)} din</span></div>
 <p class="zn" style="margin:6px 0 0">Cene sa domaćeg tržišta, iz javnih nedeljnih izveštaja. Služe za proračune u programu (ROI kalkulator u GreenMate-u uzima cenu teladi i kurs dolara odavde). Osvežavaju se kad izađe novi izveštaj.</p></div>
 <div id="ber" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(420px,1fr));gap:12px;margin-top:12px">${kart(B.zit,"din/kg",2)}${kart(B.polut,"din/kg")}${kart(B.stoka,"din/kg žive vage, dominantne cene po regionima")}${kart(B.mleko,"")}${kart(B.hrana,"din/kg")}</div>`}
