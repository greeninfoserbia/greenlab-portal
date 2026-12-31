/* SLEDEĆI ROK (31.12.2026, Vladimir: "kada se unese neki događaj odmah da se preporuči datum kontrole prema parametrima;
   kriterijumi kao ponuđene opcije, a ostavlja se da se ručno može nešto promeniti").
   U Upisu događaja ispod polja: okvir sa ponuđenim rokovima po vrsti događaja i parametrima farme.
   Klik na opciju upisuje datum; datum i opis mogu ručno da se promene. Rok ide u događaj (p.rok, p.rokSta,
   ili u postojeće polje Kontrola / Revakcinacija) i odatle u akcionu listu Kontrole i u aplikaciju Veterinar. */
var ROK_POLJE={tretman:"kontrola",klinicki:"kontrola",hirurski:"kontrola",vakcinacija:"revak"};
function rokOpcije(vr,dat,P,f){const o=(n,dana,sta)=>({n,d:plus(dat,dana),sta:sta||n,dana}),R=[],I=[];
 const v=id=>{const e=document.getElementById("uf_"+id);return e?e.value:""};
 switch(vr){
  case"vo":case"pripust":
   R.push(o("Ultrazvuk",P.uzv||30,"Pregled na steonost – ultrazvuk"),o("Rektalni pregled",P.rekt||45,"Pregled na steonost – rektalno"),o("Estrus ako se ne primi",21,"Očekivan estrus – proveriti"));
   I.push("Ako se grlo primi, očekivano teljenje je oko "+dmy(plus(dat,P.gest)));break;
  case"vet":{const r=v("rezultat"),dST=num(v("danaST"));
   if(/^steona/i.test(r)){let konc=dST>0?plus(dat,-dST):null;
    if(!konc&&f&&f.length===1){const s=stanje(f[0]);konc=s.vo.length?s.vo[s.vo.length-1].d:null}
    if(konc){const tel=plus(konc,P.gest),zas=plus(tel,-P.suvo);I.push("Očekivano teljenje: <b>"+dmy(tel)+"</b> · zasušenje: <b>"+dmy(zas)+"</b>");
     R.push({n:"Zasušenje",d:zas,sta:"Zasušenje",dana:razl(zas,dat)},{n:"Teljenje",d:tel,sta:"Očekivano teljenje",dana:razl(tel,dat)})}
    else I.push("Za datum teljenja upišite dana steonosti ili upišite pregled za jedno grlo (uzima se poslednji VO).");
    R.push(o("Ponovna potvrda",30,"Ponovna potvrda steonosti"))}
   else if(/^nije steona/i.test(r))R.push(o("Estrus / za VO",21,"Za osemenjavanje – estrus"),o("Kontrolni pregled",14,"Kontrolni ginekološki pregled"));
   else if(/sumnja/i.test(r))R.push(o("Ponoviti pregled",14,"Ponoviti pregled na steonost"),o("Ponoviti pregled",21,"Ponoviti pregled na steonost"));
   break}
  case"teljenje":R.push(o("Puerperalni pregled",P.puerOd,"Pregled posle teljenja"),o("Puerperalni pregled – kasnije",P.puerDo,"Pregled posle teljenja"),o("Spremna za VO",P.vwp,"Za osemenjavanje posle teljenja"));break;
  case"tretman":case"mastitis":{const m=num(v("karM")),s=num(v("karS"));
   if(m>0||s>0)I.push("Karenca: "+[m>0?"mleko do <b>"+dmy(plus(dat,m))+"</b>":"",s>0?"meso do <b>"+dmy(plus(dat,s))+"</b>":""].filter(Boolean).join(" · ")+" (iz upisane karence"+(v("lek")?", lek "+esc(v("lek")):"")+").");
   else if(v("lek"))I.push("Za lek nije upisana karenca – proverite uputstvo leka.");
   R.push(o("Kontrola",3,"Kontrola posle lečenja"),o("Kontrola",5,"Kontrola posle lečenja"),o("Kontrola",7,"Kontrola posle lečenja"));
   if(m>0)R.push({n:"Kraj karence za mleko",d:plus(dat,m),sta:"Kraj karence – mleko",dana:m});break}
  case"vakcinacija":R.push(o("Druga doza",21,"Revakcinacija – druga doza"),o("Za 6 meseci",182,"Revakcinacija"),o("Za godinu dana",365,"Revakcinacija"));break;
  case"klinicki":R.push(o("Kontrola",3),o("Kontrola",7),o("Kontrola",14));break;
  case"hirurski":R.push(o("Kontrola",7),o("Skidanje konaca",10,"Skidanje konaca"),o("Skidanje konaca",14,"Skidanje konaca"));break;
  case"zasusenje":R.push(o("Pregled",14,"Pregled u suvostaju"),o("Prelazni period",P.suvo-21,"Prelazak u grupu pred teljenje"));break;
  case"uzorak":R.push(o("Rezultat",3,"Proveriti rezultat analize"),o("Rezultat",7,"Proveriti rezultat analize"));break;
  case"zalucenje":R.push(o("Vakcinacija teleta",14,"Vakcinacija teleta"),o("Merenje",30,"Merenje teleta"));break;
  default:R.push(o("Za 7 dana",7,"Kontrola"),o("Za 14 dana",14,"Kontrola"),o("Za 30 dana",30,"Kontrola"))}
 return{R:R.filter(x=>x.d&&x.d>=dat),I}}
function rokBox(UP){if(!UP.vrsta)return"";const own=ROK_POLJE[UP.vrsta],p=UP.p||{};
 return`<div class="s4" id="rokBox" style="border:1px solid #0d0d0d;border-left:4px solid #e0262f;border-radius:6px;padding:8px 12px;margin:4px 0">
 <div style="font-weight:700">📅 Sledeći rok <span class="zn" style="font-weight:400">– predlog po parametrima farme; kliknite opciju ili upišite ručno</span></div>
 <div id="rokInfo" class="zn" style="margin:4px 0"></div><div id="rokCh" style="display:flex;flex-wrap:wrap;gap:6px;margin:4px 0"></div>
 ${own?`<div class="zn">Datum ide u polje <b>${own==="revak"?"Revakcinacija (datum)":"Kontrola (datum)"}</b> iznad.</div>`:`<div class="g" style="margin-top:4px"><label>Datum roka<input class="u" type="date" id="uf_rok" value="${esc(p.rok||"")}"></label><label class="s3">Šta treba uraditi<input class="u" id="uf_rokSta" value="${esc(p.rokSta||"")}" placeholder="npr. Pregled na steonost – ultrazvuk"></label></div>`}</div>`}
function rokOsvezi(){const b=document.getElementById("rokBox");if(!b||typeof UP==="undefined")return;const dat=gv("uD")||danas(),P=par();
 let f=[];try{f=upGrla().map(x=>x.g).filter(Boolean)}catch(e){}
 const {R,I}=rokOpcije(UP.vrsta,dat,P,f),own=ROK_POLJE[UP.vrsta],cil=document.getElementById("uf_"+(own||"rok"));
 document.getElementById("rokInfo").innerHTML=I.join("<br>");
 document.getElementById("rokCh").innerHTML=R.map((x,i)=>`<button type="button" class="btn sm${cil&&cil.value===x.d?" pri":""}" data-rok="${i}">${esc(x.n)} · ${x.dana} d · ${esc(dmy(x.d))}</button>`).join("")||'<span class="zn">Nema predloga – upišite datum ručno.</span>';
 document.querySelectorAll("#rokCh [data-rok]").forEach(btn=>btn.onclick=()=>{const x=R[+btn.dataset.rok];if(cil)cil.value=x.d;const st=document.getElementById("uf_rokSta");if(st&&!own)st.value=x.sta;rokOsvezi()})}
document.addEventListener("input",e=>{const id=e.target&&e.target.id||"";if(/^(uD|uG|uf_)/.test(id)&&id!=="uf_rokSta")setTimeout(rokOsvezi,0)});
document.addEventListener("change",e=>{const id=e.target&&e.target.id||"";if(/^(uD|uf_)/.test(id))setTimeout(rokOsvezi,0)});
new MutationObserver(()=>{const b=document.getElementById("rokBox");if(b&&!b.dataset.ok){b.dataset.ok=1;rokOsvezi()}}).observe(document.documentElement,{childList:true,subtree:true});
