/* Greenlab · Poslovna baza · 📧 Mejl greenlab.biz.serbia (11.12.2026)
   Klik „Preuzmi sa mejla“ → Google prozor (nalog greenlab.biz.serbia, dozvola za čitanje) → program pročita nove mejlove:
   - poznati pošiljaoci (banka, špediteri, naši nalozi) → prilozi idu u „Dokumenti“ (isti čitač kao ručno ubacivanje),
     originali u C:\GREENLAB APP po vrsti; mejl dobija oznaku GL-OBRADJENO
   - GREENSCAN (fiskalni račun sa linkom) → upis direktno iz QR linka (PFR broj, iznos, vreme)
   - nepoznati pošiljaoci → spam, uz spisak „poslato u spam“ i dugme Vrati (pošiljalac postaje poznat)
   - Google obaveštenja (@google.com) se ne diraju.
   Stanje: Firestore poslovna/mejl {dozvoljeni, spam[], dnevnik[], poslednje}. */
(function(){
"use strict";
const BIZ="greenlab.biz.serbia@gmail.com",OZN="GL-OBRADJENO",G=window.GLC,$=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const POZNATI={"ebankizvod@nlb.rs":"NLB banka – izvodi","devppnaknada@nlbkb.rs":"NLB – devizni platni promet","devizno.swift@nlb.rs":"NLB – SWIFT poruke","office@aktiv5.rs":"Aktiv5 špedicija (JCI)","sistemsped@gmail.com":"Sistemsped špedicija (JCI)"};
const DOMENI=/@(nlb\.rs|nlbkb\.rs|aktiv5\.rs)$/i; /* 11.12.2026: filter u wwsires prosleđuje sve adrese ovih domena */
const NASI=/^(greenlab\.[a-z.]*serbia|wwsires\.serbia|greeninfoserbia)@gmail\.com$/i;
const GUGL=/@([a-z0-9-]+\.)*google\.com$/i;
/* komercijalisti: mejl → ime (podesavanja/komercijalisti: pristupMejl, mejl1, mejl2) */
let KOM={};async function komUcitaj(){try{const d=await db.doc("podesavanja/komercijalisti").get();const o={};((d.exists&&d.data().lista)||[]).forEach(p=>{const ime=[p.ime,p.prezime].filter(Boolean).join(" ")||p.naziv||"";[p.gmail,p.pristupMejl,p.mejl1,p.mejl2].forEach(m=>{m=String(m||"").trim().toLowerCase();if(m&&ime)o[m]=ime})});KOM=o}catch(e){}}
let db,auth,toast,S={dozvoljeni:{},spam:[],dnevnik:[],poslednje:null},UC=false,RADI=false,PORUKA="";

/* ---------- Google prijava (posebna Firebase instanca, glavna prijava se ne menja) ---------- */
/* K = nalog sa kojim se trenutno radi: biz (čitanje + oznake + spam) ili wwsires (SAMO čitanje – jednokratni uvoz starih) */
const NAL={biz:{mail:BIZ,kljuc:"glGmBiz",app:"gmailbiz",scope:"gmail.modify"},ww:{mail:"wwsires.serbia@gmail.com",kljuc:"glGmWw",app:"gmailww",scope:"gmail.readonly"}};let K=NAL.biz;
async function token(nov){try{const o=JSON.parse(sessionStorage.getItem(K.kljuc)||"null");if(!nov&&o&&o.t&&o.do>Date.now()+60000)return o.t}catch(e){}
  let a;try{a=firebase.app(K.app)}catch(e){a=firebase.initializeApp(firebase.app().options,K.app)}
  const p=new firebase.auth.GoogleAuthProvider();p.addScope("https://www.googleapis.com/auth/"+K.scope);p.setCustomParameters({prompt:nov?"consent":"select_account",login_hint:K.mail});
  const r=await a.auth().signInWithPopup(p),t=r&&r.credential&&r.credential.accessToken;if(!t)throw new Error("Google nije dao dozvolu za čitanje mejla");
  const ko=String(r.user&&r.user.email||"").toLowerCase();
  if(ko!==K.mail){try{await a.auth().signOut()}catch(e){}throw new Error("Izabran je nalog "+ko+" – treba izabrati "+K.mail)}
  sessionStorage.setItem(K.kljuc,JSON.stringify({t,do:Date.now()+50*60000}));return t}
let TOK="";
async function gm(put,opt){opt=opt||{};const f=()=>fetch("https://gmail.googleapis.com/gmail/v1/users/me/"+put,{method:opt.method||"GET",headers:Object.assign({Authorization:"Bearer "+TOK},opt.body?{"Content-Type":"application/json"}:{}),body:opt.body?JSON.stringify(opt.body):undefined});
  let r=await f();if(r.status===401){TOK=await token(true);r=await f()}
  if(!r.ok){let m="";try{m=(await r.json()).error.message}catch(e){}throw new Error("Gmail "+r.status+" "+m)}return r.status===204?{}:r.json()}

/* ---------- pomoćno ---------- */
const b64u=s=>{const b=atob(String(s).replace(/-/g,"+").replace(/_/g,"/"));const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const txt=s=>new TextDecoder("utf-8").decode(b64u(s));
function delovi(p,o){if(p.parts&&p.parts.length)p.parts.forEach(q=>delovi(q,o));else o.push(p);return o}
const zag=(m,n)=>((m.payload.headers||[]).find(h=>h.name.toLowerCase()===n)||{}).value||"";
const adresa=f=>{const m=String(f).match(/<([^>]+)>/);return(m?m[1]:String(f)).trim().toLowerCase()};
const datum=ms=>new Date(+ms).toLocaleString("sr-Latn-RS",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"});
function telo(m){const D=delovi(m.payload,[]);let p=D.find(x=>x.mimeType==="text/plain"&&x.body&&x.body.data&&!x.filename);
  if(p)return txt(p.body.data);p=D.find(x=>x.mimeType==="text/html"&&x.body&&x.body.data&&!x.filename);
  return p?txt(p.body.data).replace(/<br\s*\/?>/gi,"\n").replace(/<\/p>/gi,"\n").replace(/<[^>]+>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/[ \t]+/g," ").trim():""}
const SKIP=/\.(p7s|ics|vcf|htm|html|gif)$/i;
async function prilozi(m){const out=[];for(const p of delovi(m.payload,[])){if(!p.filename||SKIP.test(p.filename))continue;
    if(/^image\//.test(p.mimeType)&&(p.body.size||0)<8000)continue; /* logotipi iz potpisa */
    const data=p.body.attachmentId?(await gm("messages/"+m.id+"/attachments/"+p.body.attachmentId)).data:p.body.data;if(!data)continue;
    out.push(new File([b64u(data)],p.filename,{type:p.mimeType||"application/octet-stream"}))}
  return out}
async function sacuvaj(){try{await db.doc("poslovna/mejl").set(S)}catch(e){console.warn("mejl stanje",e)}}

/* QR fiskalnog računa – sopstveno čitanje (ne zavisi od keša gl-citac.js); vreme je big-endian */
function qr(url){try{let vl=(String(url).match(/[?&]vl=([^&\s]+)/)||[])[1];if(!vl)return null;vl=decodeURIComponent(vl).replace(/ /g,"+").replace(/-/g,"+").replace(/_/g,"/");
  const b=Uint8Array.from(atob(vl),c=>c.charCodeAt(0));if(b.length<44)return null;const dv=new DataView(b.buffer),asc=(o,l)=>String.fromCharCode(...b.slice(o,o+l));
  const iznos=Number(dv.getBigUint64(25,true))/10000,d=new Date(Number(dv.getBigUint64(33,false)));if(!(iznos>0&&iznos<1e9)||isNaN(d)||d.getFullYear()<2020||d.getFullYear()>2100)return null;
  const p2=n=>String(n).padStart(2,"0");return{broj:asc(1,8)+"-"+asc(9,8)+"-"+dv.getUint32(17,true),iznos,datum:d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate()),vreme:p2(d.getHours())+":"+p2(d.getMinutes()),povracaj:b[42]===1,vrstaRacuna:["Promet","Predračun","Kopija","Obuka","Avans"][b[41]]||"",url}}catch(e){return null}}
/* ---------- jedan mejl ---------- */
async function greenscan(m,tekst,fajlovi,od){const ko=KOM[od]||"";const url=(tekst.match(/https:\/\/suf\.purs\.gov\.rs\/v\/\?vl=[A-Za-z0-9%+\/=_-]+/)||[])[0];
  const q=url&&(qr(url)||G.fiskalQr(decodeURIComponent(url)));
  if(!q){if(fajlovi.length){const r=await GLU.dodaj(fajlovi,{tiho:true,auto:true});return r.map(x=>x.ime+": "+x.poruka)}return[url?"⚠ QR link nije pročitan – kliknite ↻ Obradi ponovo ili ubacite račun ručno":"GREENSCAN mejl bez QR linka i bez slike – preskočeno"]}
  const hash="pfr:"+q.broj;const ima=(GLU.lista()||[]).find(d=>d.hash===hash);if(ima)return["fiskalni "+q.broj+" je već upisan – preskočeno"];
  const mesec=q.datum.slice(0,7);let putanja="";
  if(fajlovi[0]){try{putanja=await G.arhivaUpisi(fajlovi[0],"02 FISKALNI RACUNI",mesec,q.datum+" fiskalni "+q.broj.slice(-12)+" "+Math.round(q.iznos)+" din."+((fajlovi[0].name.split(".").pop())||"jpg"))}catch(e){}}
  const ref=db.collection("unos").doc(),b=db.batch();
  b.set(ref,{vrsta:"fiskalni",ime:fajlovi[0]?fajlovi[0].name:"GREENSCAN "+q.broj,putanja,hash,datum:q.datum,mesec,partner:"",pib:"",broj:q.broj,iznos:q.povracaj?-q.iznos:q.iznos,pdv:null,osnovica:null,valuta:"RSD",
    svrha:(q.vrstaRacuna||"")+" · "+q.vreme,qr:url,status:"ok",razlog:"",ocr:false,uneo:"GREENSCAN"+(ko?" – "+ko:" (mejl)"),poslao:ko,poslaoMejl:od||"",vreme:Date.now()});
  b.set(db.doc("unosDetalji/"+ref.id),{tekst:tekst.slice(0,20000),tabela:"",skraceno:false});await b.commit();
  return[(ko?"👤 "+ko+" · ":"")+"fiskalni "+G.fmtD(q.datum)+" "+q.vreme+" · "+q.iznos.toLocaleString("sr-Latn-RS",{minimumFractionDigits:2})+" din"+(putanja?" · 📁 slika sačuvana":"")]}

async function obradiMejl(id,LBL){const m=await gm("messages/"+id+"?format=full"),od=adresa(zag(m,"from")),naslov=zag(m,"subject")||"(bez naslova)";
  const zapis={id,od,naslov,datum:+m.internalDate,vreme:Date.now(),rez:[]};
  if(GUGL.test(od)){await gm("messages/"+id+"/modify",{method:"POST",body:{addLabelIds:[LBL]}});return null} /* Google obaveštenja – ne diramo */
  const poznat=KOM[od]||POZNATI[od]||S.dozvoljeni[od]||NASI.test(od)||DOMENI.test(od);
  if(!poznat){await gm("messages/"+id+"/modify",{method:"POST",body:{addLabelIds:["SPAM"],removeLabelIds:["INBOX"]}});
    S.spam.unshift({id,od,naslov,datum:zapis.datum,vreme:zapis.vreme});S.spam=S.spam.slice(0,150);return{spam:1}}
  const tekst=telo(m),fajlovi=await prilozi(m);
  if((NASI.test(od)||KOM[od])&&/fiskaln/i.test(naslov+" "+tekst.slice(0,200))&&/GREENSCAN|suf\.purs/i.test(tekst))zapis.rez=await greenscan(m,tekst,fajlovi,od);
  else if(fajlovi.length){const r=await GLU.dodaj(fajlovi,{tiho:true,auto:true});zapis.rez=r.map(x=>x.ime+": "+x.poruka)}
  else if(tekst.trim().length>40){const f=new File([naslov+"\n"+datum(zapis.datum)+"\nOd: "+od+"\n\n"+tekst],(naslov.replace(/[\\/:*?"<>|]+/g," ").slice(0,60)||"mejl")+".txt",{type:"text/plain"});
    const r=await GLU.dodaj([f],{tiho:true,auto:true});zapis.rez=r.map(x=>"tekst mejla: "+x.poruka)}
  else zapis.rez=["nema priloga ni teksta – samo označeno"];
  await gm("messages/"+id+"/modify",{method:"POST",body:{addLabelIds:[LBL],removeLabelIds:["UNREAD"]}});
  S.dnevnik.unshift(zapis);S.dnevnik=S.dnevnik.slice(0,120);return{ok:1}}

async function preuzmi(){if(RADI)return;RADI=true;K=NAL.biz;PORUKA="Prijava na Google (nalog "+BIZ+")…";crtaj();
  let n={ok:0,spam:0,gr:0};
  try{TOK=await token(false);const ar=await G.arhivaStanje();if(ar.st!=="ok"&&ar.st!=="nema-podrske"&&!confirm("Folder C:\\GREENLAB APP nije povezan – originali iz mejlova se NEĆE sačuvati, samo podaci.\n\nNastaviti? (Otkaži, pa u „Šta je stiglo“ poveži folder.)")){RADI=false;PORUKA="";crtaj();return}
    PORUKA="Čitam mejlove…";crtaj();await komUcitaj();
    const L=await gm("labels");let lb=(L.labels||[]).find(x=>x.name===OZN);if(!lb)lb=await gm("labels",{method:"POST",body:{name:OZN,labelListVisibility:"labelShow",messageListVisibility:"show"}});
    const R=await gm("messages?maxResults=40&q="+encodeURIComponent("in:inbox -label:"+OZN));const ids=(R.messages||[]).map(x=>x.id).reverse();
    if(!ids.length)PORUKA="Nema novih mejlova.";
    for(let i=0;i<ids.length;i++){PORUKA="Obrađujem mejl "+(i+1)+" od "+ids.length+"…";crtaj();
      try{const r=await obradiMejl(ids[i],lb.id);if(r&&r.ok)n.ok++;if(r&&r.spam)n.spam++}catch(e){console.error(e);n.gr++;S.dnevnik.unshift({id:ids[i],od:"?",naslov:"greška",datum:Date.now(),vreme:Date.now(),rez:["Greška: "+(e.message||e)]})}}
    S.poslednje={vreme:Date.now(),ko:auth.currentUser.email,ok:n.ok,spam:n.spam,gr:n.gr};await sacuvaj();
    if(ids.length)PORUKA="✓ Gotovo: upisano iz "+n.ok+" mejl"+(n.ok===1?"a":"ova")+(n.spam?" · u spam "+n.spam:"")+(n.gr?" · greška "+n.gr:"")+(R.nextPageToken?" · ima još – kliknite ponovo":"");
  }catch(e){const k=String(e&&(e.code||"")),m=String(e&&e.message||e);console.warn("mejl",e);
    PORUKA=/popup-closed|cancelled-popup/.test(k)?"Prijava prekinuta.":/popup-blocked/.test(k)?"Pregledač je blokirao Google prozor – dozvolite iskačuće prozore pa ponovo.":
      /has not been used|disabled|accessNotConfigured/.test(m)?"Gmail API nije uključen za ovaj projekat.":"⚠ "+m.slice(0,240)}
  RADI=false;crtaj();if(window.renderPregled)try{window.renderPregled()}catch(e){}}

/* ---------- jednokratni uvoz starih sa wwsires (od 20.11.2026; do 19.11. uneto u deviz tabelu) – SAMO čitanje, na wwsires se ništa ne menja ---------- */
const STARI_Q="from:(nlb.rs OR nlbkb.rs OR aktiv5.rs OR sistemsped) has:attachment after:2026/11/19";let STOP=false;
async function stari(){if(RADI)return;K=NAL.ww;try{TOK=await token(false)}catch(e){K=NAL.biz;const k=String(e&&(e.code||""));PORUKA=/popup-blocked/.test(k)?"Chrome je blokirao Google prozor – gore desno u adresnoj traci kliknite ikonicu blokiranog prozora → Uvek dozvoli, pa ponovo.":/popup-closed|cancelled/.test(k)?"Prijava prekinuta.":"⚠ "+String(e.message||e).slice(0,200);crtaj();return}
  RADI=true;STOP=false;K=NAL.ww;S.stari=S.stari||{ids:{},n:0};S.stari.ids=S.stari.ids||{};let n=0,gr=0;
  try{const ar=await G.arhivaStanje();if(ar.st!=="ok"&&!confirm("Folder C:\\GREENLAB APP nije povezan – originali se NEĆE sačuvati, samo podaci. Nastaviti?")){RADI=false;K=NAL.biz;crtaj();return}
    PORUKA="Tražim stare mejlove…";crtaj();let ids=[],pt="";
    do{const R=await gm("messages?maxResults=500&q="+encodeURIComponent(STARI_Q)+(pt?"&pageToken="+pt:""));ids.push(...(R.messages||[]).map(x=>x.id));pt=R.nextPageToken||""}while(pt);
    ids=ids.reverse().filter(id=>!S.stari.ids[id]);const uk=ids.length;if(!uk)PORUKA="Nema novih starih mejlova – sve je već uvezeno.";
    for(let i=0;i<uk&&!STOP;i++){const id=ids[i];PORUKA="Uvoz starih: "+(i+1)+" od "+uk+" (upisano "+n+")…";crtaj();
      try{const m=await gm("messages/"+id+"?format=full"),od=adresa(zag(m,"from"));
        if(!(DOMENI.test(od)||POZNATI[od])){S.stari.ids[id]=1;continue} /* samo ono što je poslala banka/špediter – ne naši odgovori u istoj prepisci */
        const f=await prilozi(m);
        if(f.length){const r=await GLU.dodaj(f,{tiho:true,auto:true});if(r.some(x=>x.st==="ok"))n++}
        S.stari.ids[id]=1;S.stari.n=(S.stari.n||0)+1;if(i%10===9)await sacuvaj()}
      catch(e){console.error(e);gr++;if(/Gmail 4(01|03)/.test(e.message))throw e}}
    S.stari.vreme=Date.now();await sacuvaj();
    if(uk)PORUKA=(STOP?"⏸ Prekinuto – ":"✓ Uvoz starih gotov – ")+"upisano iz "+n+" mejlova"+(gr?" · greška "+gr:"")+(STOP?" · klik na Uvezi stare nastavlja gde je stalo":"")+" · pregled u „Šta je stiglo“ (nejasni čekaju obradu)";
  }catch(e){const k=String(e&&(e.code||"")),m=String(e&&e.message||e);PORUKA=/popup-closed|cancelled-popup/.test(k)?"Prijava prekinuta.":"⚠ "+m.slice(0,240);try{await sacuvaj()}catch(z){}}
  RADI=false;K=NAL.biz;crtaj()}
async function vrati(id){const x=S.spam.find(s=>s.id===id);if(!x||RADI)return;K=NAL.biz;
  try{TOK=await token(false);await gm("messages/"+id+"/modify",{method:"POST",body:{addLabelIds:["INBOX"],removeLabelIds:["SPAM"]}});
    for(const s of S.spam.filter(s=>s.od===x.od&&s.id!==id)){try{await gm("messages/"+s.id+"/modify",{method:"POST",body:{addLabelIds:["INBOX"],removeLabelIds:["SPAM"]}})}catch(e){}}
    S.dozvoljeni[x.od]=x.od;S.spam=S.spam.filter(s=>s.od!==x.od);await sacuvaj();toast("Vraćeno – "+x.od+" je sada poznat pošiljalac. Kliknite Preuzmi sa mejla.");crtaj()}
  catch(e){toast("Nije vraćeno: "+(e.message||e))}}
async function ponovo(id){if(RADI)return;K=NAL.biz;try{TOK=await token(false);const L=await gm("labels"),lb=(L.labels||[]).find(x=>x.name===OZN);
    if(lb)await gm("messages/"+id+"/modify",{method:"POST",body:{removeLabelIds:[lb.id]}});S.dnevnik=S.dnevnik.filter(d=>d.id!==id);await preuzmi()}catch(e){toast("Nije uspelo: "+(e.message||e))}}
async function ukloni(od){if(!confirm("Ukloniti "+od+" sa spiska poznatih pošiljalaca?\nNjegovi novi mejlovi će ići u spam."))return;delete S.dozvoljeni[od];await sacuvaj();crtaj()}

/* ---------- prikaz (prozor pločice) ---------- */
function html(){const P=S.poslednje;
  const sp=S.spam.slice(0,40);let dn=S.dnevnik.slice(0,60).map(d=>Object.assign({},d));
  return `<div class="ml">
  <p style="margin:0 0 10px">Program čita <b>${BIZ}</b> i prilozi sami idu u bazu, a originali se čuvaju u C:\\GREENLAB APP. Pošiljaoci koje ne poznaje idu u spam.</p>
  <div class="ml-akc"><button class="u-b pri" data-ml="preuzmi" ${RADI?"disabled":""}>📥 Preuzmi sa mejla</button>${RADI&&K===NAL.ww?'<button class="u-b cr" data-ml="stop">⏸ Prekini uvoz</button>':'<button class="u-b" data-ml="stari"'+(RADI?" disabled":"")+'>🗂 Uvezi stare sa wwsires (od 20.11.2026)'+(S.stari&&S.stari.n?" · već "+S.stari.n:"")+'</button>'}
   <span class="note">${PORUKA?esc(PORUKA):P?"Poslednje preuzimanje: "+esc(datum(P.vreme))+" · upisano "+P.ok+(P.spam?" · u spam "+P.spam:""):"Još nije preuzimano. Prvi put Google pita za dozvolu – izaberite <b>"+BIZ+"</b>, pa „Napredno“ → „Idi na …“ i štiklirajte čitanje mejla."}</span></div>
  ${(()=>{const K=t=>String(t).replace(/^[^:]*\.(pdf|xml|jpe?g|png|txt)[^:]*:\s*/i,"").replace(/br\. ([^,]+), (\d{2}\.\d{2})\.\d{4}\.?, novo stanje /,"Izvod $1 · $2. · stanje ").replace(/\s*·\s*📁 sačuvano/," ✓");const vid={};dn=dn.filter(d=>{const k=(d.od||"")+"|"+(d.rez||[]).join("|");if(vid[k]){vid[k].x=(vid[k].x||1)+1;return false}vid[k]=d;return true});dn.forEach(d=>d.rezK=(d.rez||[]).map(K));return""})()}${dn.length?`<h4>Šta je stiglo</h4><div class="scr" style="max-height:40vh"><table class="gt"><thead><tr><th>Stiglo</th><th>Od / naslov</th><th>Šta je program uradio</th></tr></thead><tbody>${dn.map(d=>`<tr><td style="white-space:nowrap">${esc(datum(d.datum))}</td><td><b>${esc(POZNATI[d.od]||d.od)}</b>${d.x?" <b>×"+d.x+"</b>":""} <span class="note">· ${esc(d.naslov)}</span></td><td class="note" style="white-space:nowrap">${(d.rezK||[]).map(esc).join(" · ")}${d.id&&!RADI?` <button class="u-b" style="padding:1px 8px;font-size:.78rem" data-ml="ponovo" data-id="${esc(d.id)}">↻ Obradi ponovo</button>`:""}</td></tr>`).join("")}</tbody></table></div>`:""}
  <h4>Poslato u spam ${S.spam.length?"("+S.spam.length+")":""}</h4>
  ${sp.length?`<div class="scr" style="max-height:30vh"><table class="gt"><tbody>${sp.map(s=>`<tr><td>${esc(datum(s.datum))}</td><td><b>${esc(s.od)}</b> <span class="note">· ${esc(s.naslov)}</span></td><td><button class="u-b" data-ml="vrati" data-id="${esc(s.id)}">↩ Vrati</button></td></tr>`).join("")}</tbody></table></div><p class="note">„Vrati“ vraća mejl u sanduče, a pošiljalac postaje poznat – njegovi prilozi se od tada upisuju.</p>`:'<p class="note">Ništa.</p>'}
  <h4>Poznati pošiljaoci</h4><ul class="ml-poz">${Object.entries(POZNATI).map(([a,n])=>`<li><b>${esc(n)}</b> <span class="note">${esc(a)}</span></li>`).join("")}<li><b>Sve adrese</b> <span class="note">@nlb.rs, @nlbkb.rs, @aktiv5.rs</span></li><li><b>Komercijalisti</b> <span class="note">mejlovi iz kartice Komercijalisti (GREENSCAN sa njihovih telefona)</span></li><li><b>Naši nalozi</b> <span class="note">greenlab…serbia, wwsires.serbia – ono što sami prosledite, i GREENSCAN</span></li>${Object.keys(S.dozvoljeni).map(a=>`<li><b>${esc(a)}</b> <span class="note">vraćen iz spama</span> <button class="u-b cr" data-ml="ukloni" data-od="${esc(a)}">✕</button></li>`).join("")}</ul>
  </div>`}
function crtaj(){const i=$("#plInfo");if(i&&!i.hidden&&i.dataset.k==="mejl")i.innerHTML=html();
  const k=document.querySelector('[data-pl="mejl"]');if(k){const p=ploca(),v=k.querySelector(".pl-v"),s=k.querySelector(".pl-s");if(v)v.textContent=p.v;if(s)s.textContent=p.s}}
function ploca(){const P=S.poslednje;if(RADI)return{v:"preuzimam…",s:PORUKA,b:""};
  if(!P)return{v:"preuzmi",s:"banka, špediteri, GREENSCAN – klik pa „Preuzmi sa mejla“",b:"s"};
  const d=new Date(P.vreme),dan=d.toDateString()===new Date().toDateString();
  return{v:dan?"✓ danas":"poslednje "+d.toLocaleDateString("sr-Latn-RS"),s:"upisano "+P.ok+(S.spam.length?" · u spamu "+S.spam.length:"")+" · klik: preuzmi nove",b:dan?"z":"c"}}

const CSS=`.ml h4{margin:16px 0 6px;font-size:.95rem}.ml-akc{display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:#f6f8f5;border-radius:10px;padding:10px 12px}
.ml-poz{list-style:none;margin:0;padding:0;display:grid;gap:4px;font-size:.9rem}.ml-poz .u-b{padding:1px 8px;font-size:.8rem;margin-left:6px}`;
window.GLM={init(o){db=o.db;auth=o.auth;toast=o.toast;const s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);
    document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-ml]");if(!b)return;const a=b.dataset.ml;
      if(a==="preuzmi")preuzmi();else if(a==="vrati")vrati(b.dataset.id);else if(a==="ukloni")ukloni(b.dataset.od);else if(a==="ponovo")ponovo(b.dataset.id);else if(a==="stari")stari();else if(a==="stop"){STOP=true;PORUKA="Prekidam posle ovog mejla…";crtaj()}});
    db.doc("poslovna/mejl").get().then(s=>{if(s.exists)S=Object.assign(S,s.data());S.dozvoljeni=S.dozvoljeni||{};S.spam=S.spam||[];S.dnevnik=S.dnevnik||[];UC=true;crtaj();if(window.renderPregled)try{window.renderPregled()}catch(e){}}).catch(e=>console.warn("poslovna/mejl",e))},
  html,ploca,crtaj,preuzmi};
})();
