/* VRSTE DOGAĐAJA (Vladimir, 20.12.2026): administrator sam pravi nove događaje i dodaje osobine za praćenje na postojeće.
   Čuva se u ghSifarnici/glavni: _dog = {ključ: {n, skr, f:[{k,n,t,s,ob,van}]}}. Važi za sva stada.
   Događaj i osobina koji se više ne koriste se sakriju (skr, van) – upisani podaci ostaju. */
let DGK=false;
const DG_T={n:"Broj",o:"Izbor iz spiska",d:"Da / ne",t:"Tekst",dt:"Datum",s:"Šifarnik"};
const EV_OSN=EV.map(e=>({...e,f:[...e.f]}));
const dgSl=(n,zauz)=>{const o="x_"+(String(n).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"dj").replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"").slice(0,40)||"polje");let k=o,i=2;while(zauz.includes(k))k=o+"_"+i++;return k};
const dgPolje=f=>[f.k,f.n,f.t,f.t==="o"||f.t==="s"||f.t==="n"?f.s||null:null,f.ob&&!f.van?1:0,f.van?1:0];
function evSpoji(){const X=SIFX._dog||{},L=EV_OSN.map(e=>({...e,f:[...e.f,...((X[e.k]||{}).f||[]).map(dgPolje)]}));
 const novi=Object.keys(X).filter(k=>!EV_OSN.some(e=>e.k===k)).sort((a,b)=>String(X[a].n).localeCompare(String(X[b].n),"sr")).map(k=>({k,n:X[k].n||k,i:"📌",skr:!!X[k].skr,svoj:true,f:(X[k].f||[]).map(dgPolje)}));
 const i=L.findIndex(e=>e.k==="pocetno");L.splice(i,0,...novi);EV.splice(0,EV.length,...L)}
/* raspon za broj, npr. "1-5" → [1,5] */
const dgRasp=s=>{const m=String(s||"").replace(/,/g,".").match(/^\s*(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)\s*$/);return m&&+m[1]<+m[2]?[+m[1],+m[2]]:null};
function evRaspon(def,p){for(const f of def.f){if(f[2]!=="n"||!f[3]||p[f[0]]==null)continue;const r=dgRasp(f[3]);if(r&&(p[f[0]]<r[0]||p[f[0]]>r[1]))return f[1]+": dozvoljeno je od "+zr(r[0])+" do "+zr(r[1])}return""}
const dgOpis=f=>f[1]+(f[4]?" *":"")+" ("+(f[2]==="o"?(f[3]||[]).join(" / "):f[2]==="s"?"šifarnik: "+SIFN(f[3]):f[2]==="n"&&f[3]?"broj "+f[3]:DG_T[f[2]].toLowerCase())+")";
/* 27.12.2026 Vladimir: vrste događaja se vide i menjaju i u Podešavanja → Šifarnici */
function dgSpisak(uSif){const N={};D.forEach(e=>{const r=N[e.vrsta]=N[e.vrsta]||{n:0,g:new Set(),d:""};r.n++;r.g.add(e.grloId);if(e.datum>r.d)r.d=e.datum});
 return`<div class="card"><div class="bar">${uSif?"":`<button class="btn" data-act="dgspis">‹ Upis događaja</button>`}<h2>Vrste događaja i osobine za praćenje</h2><span class="sp"></span>${ME.admin?'<button class="btn pri" data-act="dgnov">+ Novi događaj</button>':""}</div>
 <p class="zn" style="margin:8px 0 0">Događaji važe za sva stada. Brojevi u tabeli su za stado ${esc((st()||{}).naziv||"")}. * = obavezno polje.</p></div>
 <div class="card"><table><thead><tr><th>Događaj</th><th>Osobine koje se upisuju</th><th>Upisano</th><th>Grla</th><th>Poslednji upis</th>${ME.admin?"<th></th>":""}</tr></thead><tbody>${EV.filter(e=>e.k!=="pocetno").map(e=>{const r=N[e.k],P=e.f.filter(f=>!f[5]);return`<tr${e.skr?' style="color:#777"':""}><td><b>${esc(e.n)}</b>${e.svoj?' <span class="pill p">'+(e.skr?"sakriven":"dodat")+"</span>":""}</td><td class="wr">${esc(P.map(dgOpis).join(" · "))||"samo datum i komentar"}</td><td>${r?r.n:""}</td><td>${r?r.g.size:""}</td><td>${r?esc(dmy(r.d)):""}</td>${ME.admin?`<td><button class="btn sm" data-act="dged" data-k="${esc(e.k)}">${e.svoj?"Izmeni":"+ Osobina"}</button></td>`:""}</tr>`}).join("")}</tbody></table></div>`}
function dgForma(k){const X=k?(SIFX._dog||{})[k]||{}:{},osn=EV_OSN.find(e=>e.k===k);ED={t:"dg",k:k||"",osn,n:osn?osn.n:X.n||"",skr:!!X.skr,f:(X.f||[]).map(f=>({...f,o:f.t==="o"?(f.s||[]).join(", "):f.s||""}))};if(!ED.f.length)ED.f.push({n:"",t:"n",o:""});dgCrtaj()}
function dgPokupi(){const e=ED;if(!e.osn)e.n=gv("dgN");e.f.forEach((f,i)=>{if(!$("#dgn"+i))return;f.n=gv("dgn"+i);if(!f.k)f.t=gv("dgt"+i);const o=$("#dgo"+i);if(o)f.o=o.value.trim();f.ob=$("#dgb"+i).checked})}
function dgCrtaj(){const e=ED;
 const red=(f,i)=>f.van?`<tr style="color:#777"><td>${esc(f.n)}</td><td>${DG_T[f.t]}</td><td>sakriveno, upisani podaci ostaju</td><td></td><td><button class="btn sm" data-act="dgvan" data-i="${i}">Vrati</button></td></tr>`
  :`<tr><td><input class="u" id="dgn${i}" value="${esc(f.n)}" placeholder="npr. Ocena hoda"></td><td><select class="u" id="dgt${i}"${f.k?' disabled title="Vrsta se ne menja posle snimanja, zbog već upisanih podataka"':""}>${Object.entries(DG_T).map(([t,n])=>`<option value="${t}"${t===f.t?" selected":""}>${n}</option>`).join("")}</select></td>
  <td>${f.t==="o"?`<input class="u" id="dgo${i}" value="${esc(f.o||"")}" placeholder="vrednosti, odvojene zarezom">`:f.t==="n"?`<input class="u" id="dgo${i}" value="${esc(f.o||"")}" placeholder="raspon, npr. 1-5 (nije obavezno)">`:f.t==="s"?`<select class="u" id="dgo${i}">${SIFK().map(k=>`<option value="${esc(k)}"${k===f.o?" selected":""}>${esc(SIFN(k))}</option>`).join("")}</select>`:""}</td>
  <td style="text-align:center"><input type="checkbox" id="dgb${i}"${f.ob?" checked":""} aria-label="Obavezno"></td><td><button class="btn sm" data-act="dgvan" data-i="${i}">${f.k?"Sakrij":"Ukloni"}</button></td></tr>`;
 dlg(e.osn?esc(e.n)+" – dodatne osobine":e.k?"Izmena događaja":"Novi događaj",`${e.osn?`<p class="zn" style="margin:0 0 8px">Već se upisuje: ${esc(e.osn.f.map(f=>f[1]).join(", "))}. Ovde dodajete osobine koje nedostaju.</p>`:`<label>Naziv događaja *<input class="u" id="dgN" value="${esc(e.n)}" placeholder="npr. Šepavost"></label>`}
 <div class="sek">Osobine koje se upisuju</div><table class="izt" style="width:100%"><thead><tr><th>Naziv</th><th>Vrsta podatka</th><th>Vrednosti</th><th>Obavezno</th><th></th></tr></thead><tbody>${e.f.map(red).join("")}</tbody></table>
 <div class="bar" style="margin-top:8px"><button class="btn" data-act="dgdod">+ Dodaj osobinu</button></div><p class="zn" style="margin:8px 0 0">Datum, ko je izvršio i komentar postoje uz svaki događaj, ne treba ih dodavati.</p>`,
 `${e.k&&!e.osn?`<button class="btn" data-act="dgskr" style="margin-right:auto">${e.skr?"Vrati u upotrebu":"Sakrij događaj"}</button>`:""}<button class="btn" data-act="zat">Otkaži</button><button class="btn pri" data-act="dgsnimi">Snimi</button>`);
 e.f.forEach((f,i)=>{const t=$("#dgt"+i);if(t)t.onchange=()=>{dgPokupi();f.o="";dgCrtaj()}})}
async function dgSnimi(b){dgPokupi();const e=ED,F=e.f.filter(f=>f.n||f.k);if(!e.osn&&!e.n){toast("Upišite naziv događaja.");return}
 if(!e.osn&&EV.some(x=>x.k!==e.k&&norm(x.n)===norm(e.n))){toast("Događaj „"+e.n+"“ već postoji.");return}if(e.osn&&!F.length){toast("Dodajte bar jednu osobinu.");return}
 const im=new Set((e.osn?e.osn.f:[]).map(f=>norm(f[1]))),zauz=F.map(f=>f.k).filter(Boolean),R=[];
 for(const f of F){if(!f.n){toast("Svaka osobina mora da ima naziv.");return}if(im.has(norm(f.n))){toast("Osobina „"+f.n+"“ već postoji"+(f.van?" (sakrivena).":"."));return}im.add(norm(f.n));
  let s=null;if(f.t==="o"){s=[...new Set(String(f.o||"").split(/[,;]+/).map(x=>x.trim()).filter(Boolean))];if(s.length<2){toast(f.n+": upišite bar dve vrednosti, odvojene zarezom.");return}}
  else if(f.t==="n"&&f.o){if(!dgRasp(f.o)){toast(f.n+": raspon upišite kao 1-5.");return}s=f.o}else if(f.t==="s"){s=f.o||SIFK()[0]}
  const k=f.k||dgSl(f.n,zauz);zauz.push(k);R.push({k,n:f.n,t:f.t,s,ob:!!f.ob,van:!!f.van})}
 const k=e.k||dgSl(e.n,EV.map(x=>x.k)),z={f:R,ko:ME.mejl,izmenjeno:new Date().toISOString(),...(e.osn?{}:{n:e.n,skr:e.skr})};
 b.disabled=true;try{await db.doc("ghSifarnici/glavni").set({_dog:{[k]:z}},{merge:true});zat();DGK=true;render();toast("Snimljeno")}catch(x){toast("Nije snimljeno ("+(x.code||x.message)+")");b.disabled=false}}
const DG_ACT=new Set(["dgspis","dgnov","dged","dgdod","dgvan","dgskr","dgsnimi"]);
function dgKlik(a,t){if(a==="dgspis"){if(TAB==="upis"&&!DGK&&$("#uV"))upPokupi();DGK=!DGK;render();window.scrollTo(0,0);return}if(!ME.admin){toast("Događaje menja administrator");return}
 if(a==="dgnov")dgForma("");else if(a==="dged")dgForma(t.dataset.k);else if(a==="dgsnimi")dgSnimi(t);else{dgPokupi();const f=ED.f[+t.dataset.i];if(a==="dgdod")ED.f.push({n:"",t:"n",o:""});else if(a==="dgskr")ED.skr=!ED.skr;else if(f.k)f.van=!f.van;else ED.f.splice(+t.dataset.i,1);dgCrtaj();if(a==="dgskr")toast(ED.skr?"Događaj će biti sakriven posle „Snimi“":"Događaj se vraća posle „Snimi“")}}
/* klik na karticu Upis događaja uvek otvara upis */
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest('[data-act="tab"]'))DGK=false},true);
evSpoji();
