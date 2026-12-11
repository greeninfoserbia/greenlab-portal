/* Greenlab – ❓ Pomoć (8.12.2026)
   Panel sa strane: 1) „Sledeći korak“ – vodič za Liniju (sam iz podataka zna dokle se stiglo)
                    2) „Uputstvo za ovu karticu“ – kratko objašnjenje + odeljci iz kartice Uputstva.
   „Pokaži mi“ vodi do mesta na ekranu (crveni okvir koji trepće + oblačić).
   Vodič (crna traka dole) se uključuje/isključuje u panelu; pamti se po osobi na ovom uređaju. */
(function(){
"use strict";
const $=s=>document.querySelector(s);
const ESC=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const G=()=>{try{return S}catch(e){return null}};

/* ---------- CSS ---------- */
const st=document.createElement("style");st.textContent=`
.gp-b{font:inherit;font-size:.8rem;font-weight:600;line-height:1.2;border:1.5px solid #111;background:#fff;color:#111;border-radius:8px;padding:5px 10px;cursor:pointer;white-space:nowrap;min-height:32px;margin-left:6px}
.gp-b:hover,.gp-b[aria-expanded="true"]{border-color:#c8102e;color:#c8102e}
.gp-b.plut{position:fixed;top:8px;right:120px;z-index:50}
.gp-p{position:fixed;top:0;right:0;bottom:0;width:min(390px,100vw);background:#fff;z-index:1200;box-shadow:-10px 0 34px rgba(0,0,0,.2);display:flex;flex-direction:column;transform:translateX(105%);transition:transform .2s ease;font-family:Tahoma,Verdana,"Segoe UI",sans-serif}
.gp-p.otv{transform:none}
.gp-h{display:flex;align-items:center;gap:8px;padding:12px 14px;background:#111;color:#fff}.gp-h b{flex:1;font-size:1rem}
.gp-h button{font:inherit;background:none;border:1px solid #555;color:#fff;border-radius:7px;padding:4px 10px;cursor:pointer}
.gp-t{flex:1;overflow:auto;padding:12px 14px 30px}
.gp-s{font-size:.7rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;border-bottom:1px solid #111;padding-bottom:4px;margin:14px 0 8px}
.gp-s:first-child{margin-top:0}
.gp-sad{border:2px solid #c8102e;border-radius:12px;padding:10px 12px;background:#fff5f6}
.gp-sad small{display:block;font-size:.7rem;color:#c8102e;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
.gp-sad h4{margin:2px 0 4px;font-size:1rem}.gp-sad p{margin:0 0 8px;font-size:.85rem;line-height:1.45;color:#333}
.gp-sad.gotovo{border-color:#16a34a;background:#f0fdf4}.gp-sad.gotovo small{color:#16a34a}
.gp-pk{font:inherit;font-weight:700;font-size:.85rem;background:#c8102e;color:#fff;border:0;border-radius:8px;padding:7px 12px;cursor:pointer}
.gp-l{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:2px}
.gp-l li{display:flex;gap:9px;align-items:flex-start;padding:6px 4px;border-radius:8px;font-size:.84rem;line-height:1.35}
.gp-l li i{flex:none;width:22px;height:22px;border-radius:50%;border:2px solid #c8cfc6;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:.72rem;font-weight:700;color:#888}
.gp-l li.ok i{background:#16a34a;border-color:#16a34a;color:#fff}.gp-l li.ok{color:#666}
.gp-l li.sad{background:#fff5f6}.gp-l li.sad i{border-color:#c8102e;background:#c8102e;color:#fff}.gp-l li.sad b{color:#c8102e}
.gp-l li small{display:block;color:#777;font-size:.74rem}
.gp-l li button{margin-left:auto;font:inherit;font-size:.72rem;border:1px solid #ccc;background:#fff;border-radius:6px;padding:2px 7px;cursor:pointer;white-space:nowrap}
.gp-n{font-size:.8rem;color:#666;line-height:1.45}
.gp-kr{background:#f6f6f4;border-radius:10px;padding:9px 11px;font-size:.86rem;line-height:1.5;margin-bottom:8px}
.gp-d{border:1px solid #e3e3e0;border-radius:10px;margin-bottom:6px;background:#fff}
.gp-d summary{cursor:pointer;padding:8px 11px;font-weight:700;font-size:.86rem}
.gp-d>div{padding:0 12px 10px;font-size:.84rem;line-height:1.5}.gp-d>div ol,.gp-d>div ul{padding-left:20px;margin:6px 0}
.gp-sw{display:flex;align-items:center;gap:8px;font-size:.84rem;margin:4px 0 2px;cursor:pointer}
.gp-sw input{width:18px;height:18px;accent-color:#c8102e}
.gp-bar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--gp-dole,70px) + 8px);z-index:900;background:#111;color:#fff;border-radius:14px;box-shadow:0 8px 26px rgba(0,0,0,.3);display:flex;align-items:center;gap:10px;padding:8px 10px 8px 14px;max-width:min(620px,calc(100vw - 16px));width:max-content;font-family:Tahoma,Verdana,sans-serif}
.gp-bar .tx{flex:1;min-width:0;cursor:pointer}.gp-bar small{display:block;font-size:.66rem;color:#f3a3b0;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
.gp-bar b{display:block;font-size:.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gp-bar .pr{height:3px;background:#444;border-radius:2px;margin-top:4px;overflow:hidden}.gp-bar .pr span{display:block;height:100%;background:#c8102e}
.gp-bar .x{background:none;border:0;color:#aaa;font-size:1.1rem;cursor:pointer;padding:2px 4px}
.gp-bar.gotovo small{color:#86efac}.gp-bar.gotovo .pr span{background:#16a34a}
.gp-pok{outline:3px solid #c8102e!important;outline-offset:3px;border-radius:8px;animation:gpPok 1s ease-in-out infinite}
@keyframes gpPok{50%{outline-color:rgba(200,16,46,.25);box-shadow:0 0 0 8px rgba(200,16,46,.15)}}
.gp-ob{position:fixed;z-index:1300;max-width:280px;background:#c8102e;color:#fff;border-radius:10px;padding:8px 11px;font-size:.84rem;line-height:1.4;box-shadow:0 8px 24px rgba(0,0,0,.25);font-family:Tahoma,Verdana,sans-serif}
.gp-ob::before{content:"";position:absolute;left:22px;top:-7px;border:7px solid transparent;border-top:0;border-bottom-color:#c8102e}
.gp-ob.gore::before{top:auto;bottom:-7px;border:7px solid transparent;border-bottom:0;border-top-color:#c8102e}
@media(max-width:600px){.gp-bar{width:calc(100vw - 16px)}}
`;document.head.appendChild(st);

/* ---------- uputstva po kartici ---------- */
const UP_ZA={
 pocetna:["Prvi put u aplikaciji","Prijava: mejl i lozinka","Zaglavlje i dugmad","Porudžbine iz aplikacije za klijente"],
 porudzbine:["Porudžbina korak po korak","Porudžbine iz aplikacije za klijente","Otpremnica i broj otpremnice","Brisanje i korpa"],
 utovar:["Linija i paking lista","Štampa na liniji","Gotovina – zatvaranje linije","Pozivi: telefon i Viber"],
 ruta:["Dan dostave – Ruta","Otpremnica i broj otpremnice","Napomena posle dostave","Gotovina – zatvaranje linije"],
 pregled:["Porudžbina korak po korak"],
 klijenti:["Rabat klijenta","Aplikacija za klijente – davanje pristupa","Novi kupac GreenPetVet"],
 poruke:["Poruke – razgovor sa klijentima"],
 novac:["Novac (administrator)","Gotovina – zatvaranje linije"],
 cash:["Novi kupac GreenPetVet","Gotovina – zatvaranje linije"],
 lager:["Lager"],interno:["Interni magacin komercijaliste"],radnilist:["Radni list"],
 komercijalisti:["Ko šta vidi","Prijava: mejl i lozinka"],podesavanja:["Prvi put u aplikaciji","Brisanje i korpa"],
 cenovnik:[],beleske:[],bikovi:[],markice:[],brojevi:[],problemi:["Brisanje i korpa"],statistika:[],uputstva:["Prvi put u aplikaciji"]};
function upNas(){try{return UPUT_NAS}catch(e){return[]}}
function savet(t){try{return SAVETI[t]||null}catch(e){return null}}
function tabNaz(t){try{return TAB_NAZ[t]||t}catch(e){return t}}

/* ---------- vodič za Liniju ---------- */
function ord(){return klijentiSaPor().map(k=>({k,p:porOf(k.id)})).filter(x=>x.p&&(x.p.ishod==="naruceno"||x.p.ishod==="n2"))}
function danDostave(){const L=linija(),dani=L?.dani||[],O=ord();
  const sa=dani.filter(d=>O.some(x=>x.k.dan===d));if(!sa.length)return dani[0]||"";
  return sa.find(d=>{const dd=dostava(d);if(!dd||dd.status==="u_toku")return true;return O.some(x=>x.k.dan===d&&!x.p.isporuceno)})||sa[sa.length-1]}
function koraci(){const S=G();if(!S)return null;
  if(!S.linijaId||(typeof posebna==="function"&&posebna(S.linijaId)))return{lin:false,K:[{id:"lin",t:"Izaberi liniju i mesec",o:"Gore u zaglavlju izaberi liniju (npr. Banat) i strelicama mesec.",ok:false,cilj:"#selLinija",tab:null}]};
  const L=linija();const ks=klijentiLinije();const poz=ks.filter(k=>porOf(k.id)?.ishod).length;const nep=ks.filter(k=>!porOf(k.id)?.ishod);
  const O=ord();let pak=[];try{pak=pakRows()}catch(e){}const bezK=pak.filter(r=>!r.kanister||r.predlog);
  let prip=[];try{prip=pakPripLista()}catch(e){}
  const dan=danDostave(),d=dan?dostava(dan):null,Od=O.filter(x=>x.k.dan===dan),neisp=Od.filter(x=>!x.p.isporuceno);
  const sviDani=(L?.dani||[]).filter(x=>O.some(o=>o.k.dan===x));const sviZatv=sviDani.length&&sviDani.every(x=>{const z=dostava(x);return z&&z.status!=="u_toku"});
  let kes=null;try{if(S.me&&typeof obZa==="function"){const r=obZa(S.me,S.linijaId);kes=(r.P||[]).length+(r.U||[]).length}}catch(e){}
  const pov=!!(S.paking?.[S.mesec]?.povrat);
  const K=[
   {id:"lin",t:"Izaberi liniju i mesec",o:"Linija "+(L?.naziv||"")+" · "+(typeof mLabel==="function"?mLabel(S.mesec):S.mesec),ok:true,cilj:"#selLinija"},
   {id:"poz",t:"Pozovi klijente i upiši porudžbine",o:poz+" od "+ks.length+" pozvano · "+O.length+" porudžbina",ok:ks.length>0&&!nep.length,
    sad:nep.length?"Sledeći za poziv: <b>"+ESC(nep[0].naziv)+"</b>"+(nep[0].mesto?" ("+ESC(nep[0].mesto)+")":"")+". Levo u spisku ga dodirni, pozovi i desno upiši ishod: naručio, ne treba ili pozvati ponovo. Još "+nep.length+" za poziv.":"",cilj:".lin-left",tab:"utovar",ob:"Ovde su klijenti linije. Filter „Nepozvani“ pokazuje koga još treba zvati."},
   {id:"kan",t:"Rasporedi seme po kanisterima",o:pak.length?(bezK.length?bezK.length+" bika bez potvrđenog kanistera":"svi bikovi u kanisterima"):"nema semena za pakovanje",ok:!!O.length&&!bezK.length,
    sad:bezK.length?"U paking listi izaberi kanister (K1–K5, višak u K6) za: <b>"+bezK.slice(0,3).map(r=>ESC(r.bik)).join(", ")+(bezK.length>3?"…":"")+"</b>, pa sačuvaj. Predlog iz prošlog meseca treba potvrditi.":"Unesi bar jednu porudžbinu – paking lista se pravi sama.",cilj:".pk-sek",tab:"utovar",ob:"Svaki bik u svoj kanister. Proveri i ostalu robu i N2 ispod."},
   {id:"pri",t:"Sve spakovano → Pripremljeno",o:prip.length?prip.length+" porudžbina čeka":"sve pripremljeno",ok:!!O.length&&!prip.length,
    sad:"Kad je kombi spakovan (seme, ostala roba, N2), pritisni „✓ Sve spakovano → Pripremljeno“ i izaberi ko je pakovao.",cilj:'[data-act="pakprip"]',tab:"utovar",ob:"Jednim dugmetom sve porudžbine linije prelaze u Pripremljeno."},
   {id:"start",t:"Započni dostavu"+(dan?" – "+dan:""),o:d?"započeto "+(d.vremePocetka||""):"ko vozi, vreme, km na polasku",ok:!!d,
    sad:"Kartica Ruta → dan <b>"+ESC(dan)+"</b> → „Započni dostavu“: ko vozi, vreme i početna kilometraža.",cilj:'[data-act="startdost"]',tab:"ruta",dan,ob:"Pritisni pre polaska."},
   {id:"isp",t:"Isporuka kod svakog klijenta",o:Od.length?(Od.length-neisp.length)+" od "+Od.length+" isporučeno":"",ok:!!d&&!neisp.length&&!!Od.length,
    sad:neisp.length?"Sledeća stanica: <b>"+ESC(neisp[0].k.naziv)+"</b>. Vodi me → kod klijenta Isporučeno (količine, cena, plaćanje).":"",cilj:".next",tab:"ruta",dan,ob:"Ovo je sledeća stanica: Vodi me, pa Isporučeno."},
   {id:"kraj",t:"Gotova dostava – zaključi dan",o:d&&d.status!=="u_toku"?"dan zaključen":"završna kilometraža",ok:!!d&&d.status!=="u_toku",
    sad:"Po povratku pritisni „Gotova dostava“ i upiši završnu kilometražu.",cilj:'[data-act="enddost"]',tab:"ruta",dan,ob:"Zaključi dan i upiši kilometražu."},
   (()=>{let L=[];try{L=linKonLista()}catch(e){}const sa=L.filter(p=>p.isporuka),po=L.filter(p=>p.konacno).length;return{id:"kon",t:"Konačan obračun porudžbina",o:L.length?po+" od "+L.length+" potvrđeno":"",ok:!!L.length&&L.every(p=>p.konacno),
    sad:"Po povratku, u Liniji okvir „Konačan obračun – po povratku“: za svaku porudžbinu proveri šta je stvarno isporučeno (N2, inseminete, količine). Ako ne valja ✏️ Ispravi, pa ✓ Potvrdi.",cilj:".lin-kon",tab:"utovar",ob:"Proveri i potvrdi svaku porudžbinu."}})(),
   {id:"kes",t:"Zatvori gotovinu",o:kes==null?"":kes?kes+" stavki gotovine čeka":"nema otvorene gotovine",ok:kes===0||(kes==null&&sviZatv),
    sad:"Odmah po povratku: u Liniji, okvir „Obračun gotovine“ → „✔ Zatvori gotovinu i razduži seme“ (faktura GreenPetVet, predaja novca).",cilj:".lin-obr",tab:"utovar",ob:"Gotovina se zatvara odmah po povratku sa terena."},
   {id:"pov",t:"Ostatak semena vrati u depo",o:pov?"povrat upisan":"",ok:pov,
    sad:"U okviru „Kontejner: spakovano, prodato, ostalo“ pritisni dugme za povrat – upisuje se šta je vraćeno u depo.",cilj:'[data-act="povrat"]',tab:"utovar",ob:"Upiši šta se vraća u depo."}];
  /* posle prvog nezavršenog koraka ništa ne može biti „gotovo“ osim izbora linije – vodič ne preskače */
  return{lin:true,K}}
function trenutni(R){return R.K.findIndex(k=>!k.ok)}

/* ---------- Pokaži mi ---------- */
let obEl=null,pokEl=null,pokT=null;
function skloniPok(){if(pokEl)pokEl.classList.remove("gp-pok");pokEl=null;if(obEl)obEl.remove();obEl=null;clearTimeout(pokT)}
function nadji(cilj){if(!cilj)return null;if(cilj.startsWith("h3:")){const t=cilj.slice(3);const h=[...document.querySelectorAll("#main h3")].find(x=>x.textContent.trim().startsWith(t));return h?(h.closest(".sec")||h):null}
  const e=document.querySelector(cilj);return e&&e.offsetParent!==null?e:e}
function idiNa(tab,dan){const S=G();if(!S||!tab)return false;let promena=false;
  if(dan&&S.rutaDan!==dan&&tab==="ruta"){S.rutaDan=dan;promena=true}
  if(S.tab!==tab){(S.hist=S.hist||[]).push(S.tab);S.tab=tab;promena=true}
  if(promena)try{render()}catch(e){}return promena}
function pokazi(k){skloniPok();zatvori();const pr=idiNa(k.tab,k.dan);
  setTimeout(()=>{const e=nadji(k.cilj);if(!e){toast2("To mesto se sada ne vidi na ekranu. "+(k.tab?"Otvori karticu "+tabNaz(k.tab)+".":""));return}
    e.scrollIntoView({behavior:"smooth",block:"center"});e.classList.add("gp-pok");pokEl=e;
    setTimeout(()=>{if(pokEl!==e)return;const r=e.getBoundingClientRect();const b=document.createElement("div");b.className="gp-ob";b.innerHTML="👉 "+ESC(k.ob||k.t);document.body.appendChild(b);obEl=b;
      const bw=b.offsetWidth,bh=b.offsetHeight;let x=Math.max(8,Math.min(innerWidth-bw-8,r.left+8)),y=r.bottom+10;if(y+bh>innerHeight-10){y=Math.max(8,r.top-bh-10);b.classList.add("gore")}b.style.left=x+"px";b.style.top=y+"px"},450);
    pokT=setTimeout(skloniPok,8000)},pr?350:30)}
document.addEventListener("pointerdown",e=>{const o=obEl;if(o&&!e.target.closest(".gp-ob"))setTimeout(()=>{if(obEl===o)skloniPok()},150)},true);
function toast2(t){try{toast(t)}catch(e){alert(t)}}

/* ---------- panel ---------- */
let P=null;
function kljuc(){const S=G();return "gl_vodic_"+String(S?.me||"x")}
function vodicUklj(){return localStorage.getItem(kljuc())!=="0"}
function panel(){if(P)return P;P=document.createElement("aside");P.className="gp-p";P.setAttribute("aria-label","Pomoć");P.innerHTML='<div class="gp-h"><b>❓ Pomoć</b><button type="button" data-gp="x">Zatvori ✕</button></div><div class="gp-t" id="gpT"></div>';document.body.appendChild(P);
  P.addEventListener("click",e=>{const b=e.target.closest("[data-gp]");if(!b)return;const a=b.dataset.gp;
    if(a==="x")zatvori();else if(a==="pok"){const R=koraci();const k=R&&R.K.find(x=>x.id===b.dataset.id);if(k)pokazi(k)}});
  P.addEventListener("change",e=>{if(e.target.id==="gpVod"){localStorage.setItem(kljuc(),e.target.checked?"1":"0");traka()}});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&P.classList.contains("otv"))zatvori()});return P}
function sadrzaj(){const S=G(),t=S?.tab||"pocetna";let h="";
  /* 1. sledeći korak */
  const lin=t==="utovar"||t==="ruta";
  if(lin){let R=null;try{R=koraci()}catch(e){console.warn(e)}
    if(R){const i=trenutni(R);h+='<div class="gp-s">Sledeći korak · Linija</div>';
      if(i<0)h+='<div class="gp-sad gotovo"><small>Sve urađeno</small><h4>Linija je završena za ovaj mesec ✓</h4><p>Pozivi, pakovanje, dostava, gotovina i povrat u depo su urađeni.</p></div>';
      else{const k=R.K[i];h+='<div class="gp-sad"><small>Sada · korak '+(i+1)+' od '+R.K.length+'</small><h4>'+ESC(k.t)+'</h4><p>'+(k.sad||ESC(k.o))+'</p>'+(k.cilj?'<button type="button" class="gp-pk" data-gp="pok" data-id="'+k.id+'">👉 Pokaži mi</button>':'')+'</div>'}
      h+='<ul class="gp-l">'+R.K.map((k,j)=>'<li class="'+(k.ok&&(i<0||j<i)?"ok":j===i?"sad":"")+'"><i>'+(k.ok&&(i<0||j<i)?"✓":j+1)+'</i><span>'+(j===i?"<b>"+ESC(k.t)+"</b>":ESC(k.t))+(k.o?'<small>'+ESC(k.o)+'</small>':'')+'</span>'+(k.cilj&&R.lin?'<button type="button" data-gp="pok" data-id="'+k.id+'" title="Pokaži gde se to radi">Gde?</button>':'')+'</li>').join("")+'</ul>';
      h+='<label class="gp-sw"><input type="checkbox" id="gpVod"'+(vodicUklj()?" checked":"")+'> Prikaži vodič dole na ekranu (crna traka)</label><p class="gp-n">Vodič sam prati podatke: kad uradiš korak, prelazi na sledeći. Ništa se ne čekira ručno.</p>'}}
  /* 2. uputstvo za karticu */
  const sv=savet(t),N=upNas(),naslovi=UP_ZA[t]||[];
  const odeljci=naslovi.map(n=>N.find(x=>String(x[0]).startsWith(n))).filter(Boolean);
  h+='<div class="gp-s">Uputstvo za ovu karticu · '+ESC(tabNaz(t))+'</div>';
  if(sv)h+='<div class="gp-kr">'+ESC(sv[1])+'</div>';
  if(odeljci.length)h+=odeljci.map((x,j)=>'<details class="gp-d"'+(j===0&&!sv?" open":"")+'><summary>'+ESC(x[0])+'</summary><div>'+x[1]+'</div></details>').join("");
  if(!sv&&!odeljci.length)h+='<p class="gp-n">Za ovu karticu još nema posebnog uputstva.</p>';
  const cp=N.find(x=>String(x[0]).startsWith("Česta pitanja"));if(cp)h+='<details class="gp-d"><summary>'+ESC(cp[0])+'</summary><div>'+cp[1]+'</div></details>';
  h+='<p class="gp-n" style="margin-top:12px">Sva uputstva su i u kartici <b>Uputstva</b>.</p>';
  return h}
function otvori(){panel();const h=sadrzaj();$("#gpT").innerHTML=h;P.dataset.h=h;{const S=G();P.dataset.tk=(S?.tab||"")+"|"+(S?.linijaId||"")+"|"+(S?.mesec||"")}P.classList.add("otv");const b=$("#glPom");if(b)b.setAttribute("aria-expanded","true");traka()}
function zatvori(){if(P)P.classList.remove("otv");const b=$("#glPom");if(b)b.setAttribute("aria-expanded","false");potpis="";traka()}

/* ---------- traka vodiča (dole) ---------- */
let bar=null,potpis="";
function traka(){const S=G();const t=S?.tab;const treba=S&&(t==="utovar"||t==="ruta")&&vodicUklj()&&!(P&&P.classList.contains("otv"));
  if(!treba){if(bar){bar.remove();bar=null;potpis=""}return}
  let R=null;try{R=koraci()}catch(e){return}if(!R)return;const i=trenutni(R),k=i<0?null:R.K[i];
  const nav=document.querySelector("nav.tabs");document.documentElement.style.setProperty("--gp-dole",(nav&&nav.getClientRects().length?nav.offsetHeight:0)+"px");
  const sig=t+"|"+i+"|"+(k?k.o+(k.sad||""):"");if(bar&&sig===potpis)return;potpis=sig;
  if(!bar){bar=document.createElement("div");bar.className="gp-bar";bar.setAttribute("role","status");document.body.appendChild(bar);
    bar.addEventListener("click",e=>{const a=e.target.closest("[data-gb]")?.dataset.gb;if(a==="x"){localStorage.setItem(kljuc(),"0");traka();toast2("Vodič je isključen. Uključuje se u ❓ Pomoć.");return}
      if(a==="pok"){const R2=koraci();const j=trenutni(R2);if(j>=0)pokazi(R2.K[j]);return}otvori()})}
  const pct=Math.round(100*(i<0?R.K.length:i)/R.K.length);
  bar.className="gp-bar"+(i<0?" gotovo":"");
  bar.innerHTML='<div class="tx" title="Otvori ceo spisak koraka"><small>'+(i<0?"Linija završena ✓":"Sledeći korak "+(i+1)+" od "+R.K.length)+'</small><b>'+ESC(k?k.t+(k.o?" · "+k.o:""):"Sve je urađeno za ovaj mesec")+'</b><div class="pr"><span style="width:'+pct+'%"></span></div></div>'+(k&&k.cilj?'<button type="button" class="gp-pk" data-gb="pok">👉 Pokaži mi</button>':'')+'<button type="button" class="x" data-gb="x" title="Sakrij vodič">✕</button>'}

/* ---------- dugme u zaglavlju ---------- */
function dugme(){if($("#glPom"))return;const b=document.createElement("button");b.id="glPom";b.type="button";b.className="gp-b";b.textContent="❓ Pomoć";b.title="Sledeći korak i uputstvo za karticu u kojoj ste";b.setAttribute("aria-expanded","false");
  b.addEventListener("click",()=>{if(P&&P.classList.contains("otv"))zatvori();else otvori()});
  const o=$("#glOsv");if(o)o.before(b);else{b.classList.add("plut");document.body.appendChild(b)}}
function start(){setTimeout(dugme,600);setInterval(()=>{const b=$("#glPom"),o=$("#glOsv");if(!b||(b.classList.contains("plut")&&o)){if(b)b.remove();dugme()}
  traka();if(P&&P.classList.contains("otv")){const S=G();const tk=(S?.tab||"")+"|"+(S?.linijaId||"")+"|"+(S?.mesec||"");const h=sadrzaj();if(P.dataset.tk!==tk||P.dataset.h!==h){const isti=P.dataset.tk===tk;P.dataset.tk=tk;P.dataset.h=h;const o=[...P.querySelectorAll("details")].map(d=>d.open);$("#gpT").innerHTML=h;if(isti)P.querySelectorAll("details").forEach((d,j)=>{if(o[j]!=null)d.open=o[j]})}}},1200)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
window.GLPomoc={otvori,zatvori,koraci};
})();
