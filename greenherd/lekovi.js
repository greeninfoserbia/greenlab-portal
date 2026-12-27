/* LEKOVI I DOZE (27.12.2026, Vladimir: "lista lekova sa terapijskim normama prema vrsti životinje").
   Svaki broj je prepisan iz zvaničnog sažetka karakteristika leka (SPC), uz vezu ka izvoru.
   Program samo PREDLAŽE dozu i karencu; konačnu odluku donosi veterinar.
   Karenca važi za zemlju u kojoj je izdat sažetak – za Srbiju proveriti uputstvo u pakovanju.
   konc = mg aktivne supstance u 1 ml (ili u 1 tableti, kad je jed "tableta").
   Po vrsti: mg = mg/kg, put, traj = učestalost i trajanje, karM / karS = karenca mleko / meso (dana), nap = napomena. */
var LEKOVI=[
 {n:"Baytril 100 mg/ml injekcija",g:"Antibiotik",s:"enrofloksacin",konc:100,jed:"ml",
  izv:"Baytril 100 mg/ml solution for injection – SPC, Elanco, odobreno 05.10.2026 (UK VMD)",url:"https://www.vmd.defra.gov.uk/productinformationdatabase/files/SPC_Documents/SPC_116856.PDF",
  v:{"goveče":{mg:5,put:"s.c. ili sporo i.v.",traj:"1× dnevno, 3–5 dana (E. coli mastitis: sporo i.v. 2 dana)",karM:4,karS:12,nap:"karenca važi za s.c.; posle i.v.: meso 5, mleko 3 dana. Najviše 10 ml s.c. na jedno mesto."},
     ovca:{mg:5,put:"s.c.",traj:"1× dnevno, 3 dana",karM:3,karS:4,nap:"Najviše 6 ml na jedno mesto."},
     koza:{mg:5,put:"s.c.",traj:"1× dnevno, 3 dana",karM:4,karS:6,nap:"Najviše 6 ml na jedno mesto."},
     svinja:{mg:2.5,put:"i.m. (vrat, iza uha)",traj:"1× dnevno, 3 dana",karS:13,nap:"E. coli (creva, septikemija): 5 mg/kg. Najviše 3 ml na jedno mesto."}}},
 {n:"Synulox RTU injekcija (140 + 35 mg/ml)",g:"Antibiotik",s:"amoksicilin + klavulanska kiselina",konc:175,jed:"ml",
  izv:"Synulox Ready-To-Use 140 mg/ml + 35 mg/ml – SPC, Zoetis, odobreno 16.12.2025 (UK VMD)",url:"https://www.vmd.defra.gov.uk/productinformationdatabase/files/SPC_Documents/SPC_141401.PDF",
  v:{"goveče":{mg:8.75,put:"i.m.",traj:"1× dnevno, 3–5 dana",karM:3,karS:42,nap:"Karenca za mleko u sažetku: 60 sati (5. muža) – program računa 3 dana. Posle injekcije izmasirati mesto."},
     svinja:{mg:8.75,put:"i.m.",traj:"1× dnevno, 3–5 dana",karS:31},
     pas:{mg:8.75,put:"i.m. ili s.c.",traj:"1× dnevno, 3–5 dana"},
     "mačka":{mg:8.75,put:"i.m. ili s.c.",traj:"1× dnevno, 3–5 dana"}}},
 {n:"Synulox tablete 200/50 mg",g:"Antibiotik",s:"amoksicilin + klavulanska kiselina",konc:250,jed:"tableta",
  izv:"Synulox palatable tablets 200 mg/50 mg – SPC, Zoetis, odobreno 19.12.2025 (UK VMD)",url:"https://www.vmd.defra.gov.uk/productinformationdatabase/files/SPC_Documents/SPC_139531.PDF",
  v:{pas:{mg:12.5,put:"na usta",traj:"na 12 sati, obično 5–7 dana (hronična koža 10–20, hronični cistitis 10–28 dana)",nap:"Tabela u sažetku počinje od 8 kg; za manje životinje postoji manja tableta. Kod upornih infekcija disajnih puteva doza može da se udvostruči."},
     "mačka":{mg:12.5,put:"na usta",traj:"na 12 sati, obično 5–7 dana",nap:"Tabela u sažetku počinje od 8 kg; za manje životinje postoji manja tableta."}}},
 {n:"Marbocyl 10% injekcija",g:"Antibiotik",s:"marbofloksacin",konc:100,jed:"ml",
  izv:"Marbocyl 10% Solution for Injection for cattle and pigs – SPC, Vetoquinol (UK VMD)",url:"https://www.vmd.defra.gov.uk/productinformationdatabase/files/SPC_Documents/SPC_3064720.PDF",
  v:{"goveče":{mg:2,put:"i.m., s.c. ili i.v.",traj:"1× dnevno, 3–5 dana",karM:2,karS:6,nap:"Karenca za mleko u sažetku: 36 sati – program računa 2 dana. 1 ml na 50 kg."},
     svinja:{mg:2,put:"i.m.",traj:"1× dnevno, 3 dana",karS:4}}},
 {n:"Marbocyl P 5 mg tablete",g:"Antibiotik",s:"marbofloksacin",konc:5,jed:"tableta",
  izv:"Marbocyl P 5 mg tablet for dogs and cats – SPC, Vetoquinol (UK VMD)",url:"https://www.vmd.defra.gov.uk/productinformationdatabase/files/SPC_Documents/SPC_3060466.PDF",
  v:{pas:{mg:2,put:"na usta",traj:"1× dnevno; koža najmanje 5 dana (do 40), mokraćni putevi najmanje 10 (do 28), disajni putevi najmanje 7 (do 21)",nap:"1 tableta na 2,5 kg."},
     "mačka":{mg:2,put:"na usta",traj:"1× dnevno; koža i rane 3–5 dana, gornji disajni putevi 5 dana",nap:"1 tableta na 2,5 kg."}}},
 {n:"Marbocyl P 20 mg tablete",g:"Antibiotik",s:"marbofloksacin",konc:20,jed:"tableta",
  izv:"Marbocyl P 20 mg tablet for dogs – SPC, Vetoquinol (UK VMD)",url:"https://www.vmd.defra.gov.uk/productinformationdatabase/files/SPC_Documents/SPC_3060238.PDF",
  v:{pas:{mg:2,put:"na usta",traj:"1× dnevno; koža najmanje 5 dana (do 40), mokraćni putevi najmanje 10 (do 28), disajni putevi najmanje 7 (do 21)",nap:"1 tableta na 10 kg."}}},
 {n:"Metacam 20 mg/ml injekcija",g:"Protiv bolova i upale",s:"meloksikam",konc:20,jed:"ml",
  izv:"Metacam 20 mg/ml solution for injection for cattle, pigs and horses – SPC, Boehringer Ingelheim (UK VMD)",url:"https://www.vmd.defra.gov.uk/productinformationdatabase/files/SPC_Documents/SPC_2197778.PDF",
  v:{"goveče":{mg:0.5,put:"s.c. ili i.v.",traj:"jednokratno, uz antibiotik ili oralnu rehidraciju",karM:5,karS:15,nap:"2,5 ml na 100 kg."},
     svinja:{mg:0.4,put:"i.m.",traj:"jednokratno; po potrebi još jednom posle 24 sata",karS:5,nap:"2 ml na 100 kg."},
     konj:{mg:0.6,put:"i.v.",traj:"jednokratno",karS:5,nap:"3 ml na 100 kg. Nije odobren za kobile čije se mleko koristi za ljude."}}},
 {n:"Metacam 5 mg/ml injekcija (psi i mačke)",g:"Protiv bolova i upale",s:"meloksikam",konc:5,jed:"ml",
  izv:"Metacam 5 mg/ml solution for injection for dogs and cats – SPC, Boehringer Ingelheim (UK VMD)",url:"https://www.vmd.defra.gov.uk/productinformationdatabase/files/SPC_Documents/SPC_2177032.PDF",
  v:{pas:{mg:0.2,put:"s.c. (pre operacije i i.v.)",traj:"jednokratno; nastavak oralnim Metacam-om 0,1 mg/kg posle 24 sata",nap:"0,4 ml na 10 kg."},
     "mačka":{mg:0.2,put:"s.c.",traj:"jednokratno pre operacije; nastavak oralnim Metacam-om za mačke do 4 doze",nap:"Kad nema nastavka na usta (npr. divlje mačke): 0,3 mg/kg jednokratno."}}},
 {n:"Metacam 1,5 mg/ml oralna suspenzija za pse",g:"Protiv bolova i upale",s:"meloksikam",konc:1.5,jed:"ml",
  izv:"Metacam 1.5 mg/ml oral suspension for dogs – SPC, Boehringer Ingelheim (UK VMD)",url:"https://www.vmd.defra.gov.uk/productinformationdatabase/files/SPC_Documents/SPC_2177020.PDF",
  v:{pas:{mg:0.1,put:"na usta",traj:"1× dnevno; prvog dana dvostruka doza (0,2 mg/kg); prekinuti posle najviše 10 dana ako nema poboljšanja",nap:"Prikazana je doza održavanja. Kapaljkom: prvi dan 4 kapi po kg, zatim 2 kapi po kg."}}},
 {n:"Receptal injekcija (4 µg/ml)",g:"Hormon",s:"buserelin",konc:0.004,jed:"ml",
  izv:"Receptal 4 microgram/ml solution for injection – SPC, MSD (UK VMD)",url:"https://www.vmd.defra.gov.uk/productinformationdatabase/files/SPC_Documents/SPC_92720.PDF",
  v:{"goveče":{fiks:"2,5 ml (10 µg) ili 5 ml (20 µg) po životinji",put:"i.m., i.v. ili s.c.",traj:"jednokratno; folikularne ciste 5 ml; sinhronizacija 2,5 ml (dan 0 i dan 9); 11–13 dana posle VO 2,5 ml",karM:0,karS:0},
     svinja:{fiks:"2,5 ml (10 µg) po životinji",put:"i.m., i.v. ili s.c.",traj:"jednokratno",karS:0},
     konj:{fiks:"10 ml (40 µg) po životinji",put:"i.m., i.v. ili s.c.",traj:"jednokratno",karM:0,karS:0}}},
 {n:"Alamycin LA 200 mg/ml injekcija",g:"Antibiotik",s:"oksitetraciklin",konc:200,jed:"ml",
  izv:"Alamycin LA 200 mg/ml Solution for Injection for Cattle, Sheep and Pigs – SPC, Norbrook (UK VMD)",url:"https://www.vmd.defra.gov.uk/productinformationdatabase/files/SPC_Documents/SPC_138936.PDF",
  v:{"goveče":{mg:20,put:"duboko i.m.",traj:"jednokratno",karM:8,karS:41,nap:"1 ml na 10 kg. Najviše 20 ml na jedno mesto."},
     ovca:{mg:20,put:"duboko i.m.",traj:"jednokratno",karM:7,karS:24,nap:"Najviše 5 ml na jedno mesto."},
     svinja:{mg:20,put:"duboko i.m.",traj:"jednokratno",karS:20,nap:"Najviše 10 ml na jedno mesto. Prasići: 1. dan 0,2 ml, 7. dan 0,3 ml, 14. dan 0,4 ml, 21. dan 0,5 ml."}}},
 {n:"Finadyne 50 mg/ml injekcija",g:"Protiv bolova i upale",s:"fluniksin",konc:50,jed:"ml",
  izv:"Finadyne 50 mg/ml Solution for Injection – SPC, MSD (UK VMD)",url:"https://www.vmd.defra.gov.uk/productinformationdatabase/files/SPC_Documents/SPC_138828.PDF",
  v:{"goveče":{mg:2.2,put:"i.m. ili i.v.",traj:"1× dnevno, do 3 dana",karM:2,karS:31,nap:"Karenca važi za i.m. (mleko 36 sati – program računa 2 dana); posle i.v.: meso 4 dana, mleko 24 sata. Preko 8 ml i.m. podeliti na 2–3 mesta. 2 ml na 45 kg."},
     svinja:{mg:2.2,put:"i.m.",traj:"1× dnevno, do 3 dana",karS:24,nap:"Najviše 4 ml na jedno mesto."},
     konj:{mg:1.1,put:"i.v.",traj:"1× dnevno, do 5 dana",karS:5,nap:"Nije odobren za kobile čije se mleko koristi za ljude."}}},
 {n:"Dexadreson 2 mg/ml injekcija",g:"Protiv bolova i upale",s:"deksametazon",konc:2,jed:"ml",
  izv:"Dexadreson 2 mg/ml solution for injection – SPC, MSD (UK VMD)",url:"https://www.vmd.defra.gov.uk/productinformationdatabase/files/SPC_Documents/SPC_139329.PDF",
  v:{"goveče":{mg:0.06,put:"i.m.",traj:"prema težini stanja",karM:3,karS:8,nap:"1,5 ml na 50 kg kod upale i alergije. Ketoza: 5–10 ml i.m. Indukcija teljenja: 10 ml jednokratno posle 260. dana steonosti. Mleko 72 sata."},
     svinja:{mg:0.06,put:"i.m.",traj:"prema težini stanja",karS:2,nap:"1,5 ml na 50 kg."},
     konj:{mg:0.06,put:"i.v., i.m. ili u zglob",traj:"prema težini stanja",karS:8,nap:"1,5 ml na 50 kg; u zglob 1–5 ml."},
     pas:{mg:0.1,put:"i.m.",traj:"prema težini stanja",nap:"0,5 ml na 10 kg."},
     "mačka":{mg:0.1,put:"i.m.",traj:"prema težini stanja",nap:"0,5 ml na 10 kg."}}},
 {n:"Estrumate 250 µg/ml injekcija",g:"Hormon",s:"kloprostenol",konc:0.25,jed:"ml",
  izv:"Estrumate 250 micrograms/ml Solution for Injection – SPC, MSD (UK VMD)",url:"https://www.vmd.defra.gov.uk/productinformationdatabase/files/SPC_Documents/SPC_139509.PDF",
  v:{"goveče":{fiks:"2 ml (500 µg) po životinji",put:"i.m.",traj:"jednokratno; sinhronizacija: druga doza posle 11 dana ako nema estrusa; endometritis: po potrebi ponoviti posle 10–14 dana",karM:0,karS:1},
     koza:{fiks:"0,4–0,5 ml po životinji",put:"i.m.",traj:"jednokratno; sinhronizacija: druga doza posle 10–12 dana",karM:1,karS:2,nap:"Mleko 24 sata."},
     svinja:{fiks:"0,7 ml po životinji",put:"duboko i.m.",traj:"jednokratno, 1–2 dana pre očekivanog prašenja",karS:1}}},
 {n:"Lutalyse 5 mg/ml injekcija",g:"Hormon",s:"dinoprost",konc:5,jed:"ml",
  izv:"Lutalyse 5 mg/ml Solution for Injection – SPC, Zoetis (UK VMD)",url:"https://www.vmd.defra.gov.uk/productinformationdatabase/files/SPC_Documents/SPC_142490.PDF",
  v:{"goveče":{fiks:"5 ml (25 mg) po životinji",put:"i.m.",traj:"jednokratno; sinhronizacija: ponoviti posle 11 (10–12) dana, VO 78 sati posle druge injekcije",karM:0,karS:2},
     svinja:{fiks:"2 ml (10 mg) po životinji",put:"i.m.",traj:"jednokratno (u 72 sata pre očekivanog prašenja ili 24–48 sati posle)",karS:1},
     konj:{fiks:"1 ml (5 mg) po životinji",put:"i.m.",traj:"jednokratno",nap:"Tretirani konji se nikad ne smeju klati za ljudsku ishranu."}}},
 {n:"Calciject 40 (kalcijum)",g:"Mineral",s:"kalcijum glukonat + borglukonat",konc:0,jed:"ml",
  izv:"Calciject 40 Solution For Injection – SPC, Norbrook (UK VMD)",url:"https://www.vmd.defra.gov.uk/productinformationdatabase/files/SPC_Documents/SPC_140475.PDF",
  v:{"goveče":{fiks:"150–500 ml po kravi",put:"s.c. ili sporo i.v.",traj:"po potrebi",karM:0,karS:0}}},
 {n:"Glukoza 40% injekcija",g:"Infuzija",s:"glukoza",konc:400,jed:"ml",
  izv:"Glucose 40% w/v Solution for Injection – SPC (UK VMD)",url:"https://www.vmd.defra.gov.uk/productinformationdatabase/files/SPC_Documents/SPC_116024.PDF",
  v:{"goveče":{mg:400,put:"sporo i.v.",traj:"po potrebi ponoviti",karM:0,karS:0,nap:"1 ml na kg. Zagrejati na telesnu temperaturu."},
     ovca:{mg:400,put:"sporo i.v.",traj:"po potrebi ponoviti posle 6 sati",karM:0,karS:0,nap:"1 ml na kg."}}},
 {n:"Hartmann (Ringer laktat) infuzija",g:"Infuzija",s:"natrijum hlorid, kalijum hlorid, kalcijum hlorid, natrijum laktat",konc:0,jed:"ml",
  izv:"B. Braun Vet Care Hartmann's Lactated Ringers Solution for Infusion – SPC (UK VMD)",url:"https://www.vmd.defra.gov.uk/productinformationdatabase/files/SPC_Documents/SPC_2607666.PDF",
  v:{"goveče":{"fiks":"deficit 50 ml/kg (blaga) do 150 ml/kg (teška dehidracija)","put":"i.v.","traj":"brzina 15 ml/kg na sat (5–25); u šoku do 90 ml/kg na sat, ne duže od 1 sata","karS":0,"karM":0,"nap":"Prvo nadoknaditi polovinu deficita (najbolje za 6 sati), pa ponovo pregledati."},"konj":{"fiks":"deficit 50 ml/kg (blaga) do 150 ml/kg (teška dehidracija)","put":"i.v.","traj":"brzina 15 ml/kg na sat (5–25); u šoku do 90 ml/kg na sat, ne duže od 1 sata","karS":0,"karM":0,"nap":"Prvo nadoknaditi polovinu deficita (najbolje za 6 sati), pa ponovo pregledati."},"ovca":{"fiks":"deficit 50 ml/kg (blaga) do 150 ml/kg (teška dehidracija)","put":"i.v.","traj":"brzina 15 ml/kg na sat (5–25); u šoku do 90 ml/kg na sat, ne duže od 1 sata","karS":0,"karM":0,"nap":"Prvo nadoknaditi polovinu deficita (najbolje za 6 sati), pa ponovo pregledati."},"koza":{"fiks":"deficit 50 ml/kg (blaga) do 150 ml/kg (teška dehidracija)","put":"i.v.","traj":"brzina 15 ml/kg na sat (5–25); u šoku do 90 ml/kg na sat, ne duže od 1 sata","karS":0,"karM":0,"nap":"Prvo nadoknaditi polovinu deficita (najbolje za 6 sati), pa ponovo pregledati."},"svinja":{"fiks":"deficit 50 ml/kg (blaga) do 150 ml/kg (teška dehidracija)","put":"i.v.","traj":"brzina 15 ml/kg na sat (5–25); u šoku do 90 ml/kg na sat, ne duže od 1 sata","karS":0,"nap":"Prvo nadoknaditi polovinu deficita (najbolje za 6 sati), pa ponovo pregledati."},"pas":{"fiks":"deficit 50 ml/kg (blaga) do 150 ml/kg (teška dehidracija)","put":"i.v.","traj":"brzina 15 ml/kg na sat (5–25); u šoku do 90 ml/kg na sat, ne duže od 1 sata","nap":"Prvo nadoknaditi polovinu deficita (najbolje za 6 sati), pa ponovo pregledati."},"mačka":{"fiks":"deficit 50 ml/kg (blaga) do 150 ml/kg (teška dehidracija)","put":"i.v.","traj":"brzina 15 ml/kg na sat (5–25); u šoku do 60 ml/kg na sat, ne duže od 1 sata","nap":"Prvo nadoknaditi polovinu deficita (najbolje za 6 sati), pa ponovo pregledati."}}},
 {n:"Fiziološki rastvor 0,9% (NaCl) infuzija",g:"Infuzija",s:"natrijum hlorid",konc:0,jed:"ml",
  izv:"Sodium Chloride B. Braun Vet Care 9 mg/ml solution for infusion – SPC (UK VMD)",url:"https://www.vmd.defra.gov.uk/productinformationdatabase/files/SPC_Documents/SPC_505310.PDF",
  v:{"goveče":{"fiks":"održavanje: ispod 5 kg 80–120, 5–20 kg 50–80, 20–100 kg 30–50, preko 100 kg 10–30 ml/kg dnevno; plus deficit 40–120 ml/kg","put":"i.v.","traj":"u šoku: pas do 90, mačka do 60, konj i goveče 50–80 ml/kg na sat; dugotrajno 5–10 ml/kg na sat","karS":0,"karM":0},"konj":{"fiks":"održavanje: ispod 5 kg 80–120, 5–20 kg 50–80, 20–100 kg 30–50, preko 100 kg 10–30 ml/kg dnevno; plus deficit 40–120 ml/kg","put":"i.v.","traj":"u šoku: pas do 90, mačka do 60, konj i goveče 50–80 ml/kg na sat; dugotrajno 5–10 ml/kg na sat","karS":0,"karM":0},"ovca":{"fiks":"održavanje: ispod 5 kg 80–120, 5–20 kg 50–80, 20–100 kg 30–50, preko 100 kg 10–30 ml/kg dnevno; plus deficit 40–120 ml/kg","put":"i.v.","traj":"u šoku: pas do 90, mačka do 60, konj i goveče 50–80 ml/kg na sat; dugotrajno 5–10 ml/kg na sat","karS":0,"karM":0},"koza":{"fiks":"održavanje: ispod 5 kg 80–120, 5–20 kg 50–80, 20–100 kg 30–50, preko 100 kg 10–30 ml/kg dnevno; plus deficit 40–120 ml/kg","put":"i.v.","traj":"u šoku: pas do 90, mačka do 60, konj i goveče 50–80 ml/kg na sat; dugotrajno 5–10 ml/kg na sat","karS":0,"karM":0},"svinja":{"fiks":"održavanje: ispod 5 kg 80–120, 5–20 kg 50–80, 20–100 kg 30–50, preko 100 kg 10–30 ml/kg dnevno; plus deficit 40–120 ml/kg","put":"i.v.","traj":"u šoku: pas do 90, mačka do 60, konj i goveče 50–80 ml/kg na sat; dugotrajno 5–10 ml/kg na sat","karS":0},"pas":{"fiks":"održavanje: ispod 5 kg 80–120, 5–20 kg 50–80, 20–100 kg 30–50, preko 100 kg 10–30 ml/kg dnevno; plus deficit 40–120 ml/kg","put":"i.v.","traj":"u šoku: pas do 90, mačka do 60, konj i goveče 50–80 ml/kg na sat; dugotrajno 5–10 ml/kg na sat"},"mačka":{"fiks":"održavanje: ispod 5 kg 80–120, 5–20 kg 50–80, 20–100 kg 30–50, preko 100 kg 10–30 ml/kg dnevno; plus deficit 40–120 ml/kg","put":"i.v.","traj":"u šoku: pas do 90, mačka do 60, konj i goveče 50–80 ml/kg na sat; dugotrajno 5–10 ml/kg na sat"}}}
];
const LEK_GR=["Antibiotik","Protiv bolova i upale","Hormon","Vitamin","Mineral","Infuzija","Ostalo"];
const lekNadji=n=>{const x=norm(n);return x?LEKOVI.find(l=>norm(l.n)===x):null};
/* predlog doze: vraća {html, karM, karS} ili null */
function lekPredlog(naziv,vrsta,kg){const L=lekNadji(naziv);if(!L)return null;const vr=vrsta||"goveče",d=L.v[vr];
 const izv=`<a href="${L.url}" target="_blank" rel="noopener">izvor</a>`;
 if(!d)return{html:`<b>${esc(L.n)}</b> (${esc(L.s)}) – u sažetku nije naveden za vrstu „${esc(vr)}“. Odobren za: ${esc(Object.keys(L.v).join(", "))}. ${izv}`};
 const k=+String(kg||"").replace(",","."),mg=k>0&&d.mg?d.mg*k:0;let kol="",kolT="";
 if(mg){const q=mg/L.konc;const zt=Math.ceil(q*2-1e-9)/2;kolT=L.jed==="tableta"?`${zr(zt)} tbl.`:`${zr(Math.round(q*10)/10)} ml`;kol=L.jed==="tableta"&&Math.abs(zt-q)>0.05?`${zr(Math.round(q*10)/10)} tbl. (zaokruženo naviše na pola tablete: ${zr(zt)} tbl.)`:kolT;kol=` → za ${zr(k)} kg: <b>${kol}</b> (${zr(Math.round(mg))} mg)`}
 const kar=[d.karM!=null?"mleko "+d.karM+" d.":"",d.karS!=null?"meso "+d.karS+" d.":""].filter(Boolean).join(", ");
 return{kol:kolT,karM:d.karM,karS:d.karS,html:`<b>${esc(L.n)}</b> · ${esc(vr)}: <b>${d.fiks?esc(d.fiks):zr(d.mg)+" mg/kg"}</b>, ${esc(d.put)}, ${esc(d.traj)}${d.fiks?" (ne zavisi od težine)":kol||" – upišite težinu za izračun količine"}${kar?` · karenca: ${kar}`:""}${d.nap?`<br><span class="zn">${esc(d.nap)}</span>`:""}<br><span class="zn">Predlog iz sažetka karakteristika leka – dozu određuje veterinar; karencu za Srbiju proverite u uputstvu. </span>${izv}`}}
/* u formi Terapija / lečenje: predlog ispod polja, karenca se popuni ako je prazna */
function lekOsvezi(pref){const el=document.getElementById("lekPred_"+pref);if(!el)return;const lek=(document.getElementById(pref+"lek")||{}).value||"",kg=(document.getElementById(pref+"tezina")||{}).value||"",vr=el.dataset.vr||"goveče";
 const P=lekPredlog(lek,vr,kg);el.innerHTML=P?P.html:"";el.style.display=P?"":"none";if(!P)return;
 [["karM",P.karM],["karS",P.karS],["doza",P.kol]].forEach(([f,v])=>{const i=document.getElementById(pref+f);if(i&&v!=null&&v!==""&&(!i.value||i.classList.contains("auto"))){i.value=v;i.classList.add("auto")}})}
/* ručna izmena polja skida žutu oznaku – program ga više ne menja */
document.addEventListener("input",e=>{const id=e.target&&e.target.id||"";if(/^(df_|uf_)(doza|karM|karS)$/.test(id))e.target.classList.remove("auto")});
document.addEventListener("input",e=>{const id=e.target&&e.target.id||"";const m=id.match(/^(df_|uf_)(lek|tezina)$/);if(m)lekOsvezi(m[1])});
/* tabela u Šifarnicima */
/* vrste sa istom dozom i karencom idu u jedan okvir */
const lekGrupisi=L=>{const M=new Map();Object.entries(L.v).forEach(([vr,d])=>{const k=JSON.stringify([d.fiks,d.mg,d.karM,d.karS,d.put,d.traj,d.nap]);if(M.has(k))M.get(k)[0].push(vr);else M.set(k,[[vr],d])});return[...M.values()].map(([V,d])=>[V.join(", "),d])};
function lekTabela(){const kr=d=>[d.karM!=null?"mleko "+d.karM:"",d.karS!=null?"meso "+d.karS:""].filter(Boolean).join(", ");
 /* 27.12.2026 Vladimir: jedan red po leku, vrste jedna pored druge */
 return`<div class="card"><h2 style="margin:0 0 4px">Lekovi i doze po vrsti životinje</h2><p class="zn" style="margin:0 0 8px">Kad se u „Terapija / lečenje“ izabere lek sa ovog spiska, program predloži dozu za vrstu i težinu životinje i upiše karencu. Svaki broj je iz zvaničnog sažetka karakteristika leka (veza „SPC“). Prelaz mišem preko vrste pokazuje način davanja, trajanje i napomenu. Karenca je u danima.</p>
 <div style="max-height:70vh;overflow:auto;border:1px solid #ddd"><table style="width:100%;min-width:900px"><thead style="position:sticky;top:0"><tr><th style="width:12%">Grupa</th><th style="width:24%">Lek</th><th>Doza po vrsti životinje · karenca (dana)</th><th>Izvor</th></tr></thead><tbody>${LEKOVI.slice().sort((a,b)=>LEK_GR.indexOf(a.g)-LEK_GR.indexOf(b.g)||a.n.localeCompare(b.n,"sr")).map(L=>`<tr><td>${esc(L.g||"")}</td><td><b>${esc(L.n)}</b><br><span class="zn">${esc(L.s)}</span></td><td class="wr" style="white-space:normal">${lekGrupisi(L).map(([vr,d])=>`<span title="${esc(d.put+"; "+d.traj+(d.nap?" – "+d.nap:""))}" style="display:inline-block;border:1px solid #ccc;border-radius:4px;padding:2px 6px;margin:2px 4px 2px 0;background:#faf8f3;cursor:help"><b>${esc(vr)}</b> ${d.fiks?esc(d.fiks.length>34?d.fiks.slice(0,32)+"…":d.fiks):zr(d.mg)+" mg/kg"}${kr(d)?` <span class="zn">· ${kr(d)}</span>`:""}</span>`).join("")}</td><td><a href="${L.url}" target="_blank" rel="noopener">SPC</a></td></tr>`).join("")}</tbody></table></div></div>`}
