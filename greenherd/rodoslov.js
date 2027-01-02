/* 1.1.2027 Vladimir: „poster digitalizujemo, da se pretražuje gde su koji bikovi, odmah na začetnika linije ili grane, bik unazad i po 10 kolena“; poster za štampu (~2 m × 1,30 m) iz istih podataka.
   Izvor: Vladimirov poster krvnih linija (avgust 2026) + baza procena bikova. Novi bikovi se sami smeštaju u liniju i granu preko oca. */
let RBD=null,RBDQ="",RBDS="",RBDL="",RBDG="",RBDN=0,RBDU=0;
const RBD_LIN=[["MRAG","#b3001b"],["WBC","#1f4e9a"],["MRAS","#1d7a3a"],["NEZ","#8a5a00"]],RBD_IME={MRAG:"MRAG",WBC:"WBC",MRAS:"MRAS",NEZ:"NEZAVISNA"};
async function rbUcitaj(){if(RBDU)return;RBDU=1;try{const v=(document.querySelector('meta[name="gl-verzija"]')||{}).content||Date.now(),r=await fetch("rodoslov.json?v="+v);if(!r.ok)throw Error(r.status);rbPostavi(await r.json())}catch(e){RBDU=0;toast("Rodoslov nije učitan ("+(e.message||e)+")")}render()}
/* veze očeva po posteru (Vladimir) */const RB_OTAC={n12:"40HO02025",n6:"n4"};
function rbPostavi(A){const R=new Map(),K=new Map();for(const a of A){const x={id:a[0],ime:a[1],g:+a[2]>2027?String(a[2]-100):a[2],o:a[3],m:a[4],L:a[5],G:a[6],p:a[7]};R.set(x.id,x)}
 for(const [id,o] of Object.entries(RB_OTAC))if(R.has(id)&&!R.get(id).o)R.get(id).o=o;
 for(const x of R.values())if(x.o&&R.has(x.o)){if(!K.has(x.o))K.set(x.o,[]);K.get(x.o).push(x.id)}
 for(const l of K.values())l.sort((a,b)=>(R.get(b).g||"").localeCompare(R.get(a).g||""));
 const P=new Map();/* najbliži predak sa postera (za stablo postera) */for(const x of R.values()){if(!x.p)continue;let y=R.get(x.o),i=0;while(y&&!y.p&&i<40){y=R.get(y.o);i++}P.set(x.id,y&&y.p?y.id:"")}
 const PK=new Map();for(const [id,par] of P){if(!par)continue;if(!PK.has(par))PK.set(par,[]);PK.get(par).push(id)}for(const l of PK.values())l.sort((a,b)=>(R.get(a).g||"9").localeCompare(R.get(b).g||"9")||R.get(a).ime.localeCompare(R.get(b).ime));
 RBD={R,K,P,PK}}
const rbB=id=>RBD&&RBD.R.get(id),rbKodB=x=>x&&!/^n\d/.test(x.id)?x.id:"",rbNm=s=>String(s||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
function rbPut(id){const o=[];let x=rbB(id),i=0;while(x&&i<60){o.push(x);x=rbB(x.o);i++}return o}
function rbLink(x,b){if(!x)return"";return`<a href="#" onclick="RBDS='${esc(x.id)}';RBDQ='';render();return false" style="${b?"font-weight:700;":""}color:inherit">${esc(x.ime)}</a>`}
function rbBlok(l){const R=RBD.R,g=[...R.values()].filter(x=>x.p&&x.L===l&&(x.G===x.id||!RBD.P.get(x.id)));return g.sort((a,b)=>(a.G===a.id)-(b.G===b.id)||(a.g||"0").localeCompare(b.g||"0")||a.ime.localeCompare(b.ime))}
const rbJeGr=id=>{const x=rbB(id);return x&&x.G===x.id};
function rbLinBoja(L){const c=RBD_LIN.find(l=>l[0]===L);return c?c[1]:"#777"}
function rbZnak(L){return L?`<span style="background:${rbLinBoja(L)};color:#fff;border-radius:3px;padding:1px 6px;font-size:11px;font-weight:700">${RBD_IME[L]||L}</span>`:`<span class="zn">bez linije</span>`}
/* glavna kartica */
function rbKart(){if(!RBD){rbUcitaj();return`<div class="card"><p>Učitavam rodoslov bikova…</p></div>`}
 const n=RBD.R.size,np=[...RBD.R.values()].filter(x=>x.p).length;
 let h=`<div class="card"><h2 style="margin-top:0">Rodoslov bikova</h2><p class="zn">Krvne linije holštajn bikova: ${np} bikova sa postera i ukupno ${n.toLocaleString("sr")} bikova sa precima i novim sinovima. Novi bik se sam smešta u liniju i granu preko svog oca.</p>
 <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><input placeholder="Upiši bika (ime ili NAAB) – crta se na platnu…" onchange="rbDodaj(this.value)" style="width:330px"> ${RBD_LIN.map(([l])=>`<button class="btn sm${RBDL===l?" pri":""}" style="border-left:5px solid ${rbLinBoja(l)}" onclick="RBDL=RBDL==='${l}'?'':'${l}';RBDS='';RBDQ='';RBDG='';render()">Linija ${RBD_IME[l]}</button>`).join(" ")} <button class="btn sm" onclick="rbPoster()" title="Poster krvnih linija za štampu, oko 2 m × 1,30 m">🖨 Poster za štampu</button></div></div>`;
 if(RBDQ)h+=rbTrazi();h+=rbPlatno();if(RBDS)h+=rbBik(RBDS);else if(RBDL)h+=rbLinija(RBDL);else if(!RBPL.length&&!RBDQ)h+=rbPregled();
 return h}
function rbTrazi(){const q=rbNm(RBDQ);const L=[...RBD.R.values()].filter(x=>rbNm(x.ime).includes(q)||x.id.toUpperCase().replace(/^0+/,"")===q.replace(/^0+/,"")).sort((a,b)=>b.p-a.p||(b.g||"").localeCompare(a.g||"")).slice(0,60);
 if(!L.length)return`<div class="card"><p>Nema bika „${esc(RBDQ)}“. Proveri ime ili NAAB.</p></div>`;
 return`<div class="card"><h3 style="margin-top:0">Više bikova odgovara „${esc(RBDQ)}“ (${L.length}${L.length===60?"+":""}) – izaberite <button class="btn sm" style="float:right" onclick="RBDQ='';render()">✕</button></h3><table class="tbl"><tr><th>Bik</th><th>NAAB</th><th>Rođen</th><th>Linija</th><th>Grana</th><th>Otac</th></tr>${L.map(x=>`<tr><td><button class="btn sm" onclick="rbNaPl('${esc(x.id)}');RBDQ='';render()" title="Na platno">➕</button> ${rbLink(x,x.p)}${x.p?" <small title=\"na posteru\">★</small>":""}</td><td>${esc(rbKodB(x))}</td><td>${esc(x.g)}</td><td>${rbZnak(x.L)}</td><td>${rbLink(rbB(x.G))}</td><td>${rbLink(rbB(x.o))}</td></tr>`).join("")}</table></div>`}
function rbPregled(){return`<div class="card"><h3 style="margin-top:0">Linije</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px">${RBD_LIN.map(([l,c])=>{const all=[...RBD.R.values()].filter(x=>x.L===l),gr=all.filter(x=>x.p&&x.G===x.id);return`<div style="border-top:5px solid ${c};background:#fff;padding:10px;border-radius:4px;cursor:pointer" onclick="RBDL='${l}';render()"><b style="font-size:17px">Linija ${RBD_IME[l]}</b><br>${all.length.toLocaleString("sr")} bikova · ${gr.length} grana<br><small class="zn">${gr.sort((a,b)=>(a.g||"0").localeCompare(b.g||"0")).slice(0,6).map(x=>esc(x.ime)).join(", ")}…</small></div>`}).join("")}</div>
 <p class="zn" style="margin-bottom:0">Klik na liniju otvara njene grane i stablo. Pretraga nalazi bilo kog bika: vidiš put do začetnika, rodoslov 10 kolena i sinove.</p></div>`}
/* Linija po Vladimirovom posteru: začetnik → glavne grane (kolone) → sinovi kao osnova → ispod njih; iz pravog pedigrea po ocu */
const RB_OSN={WBC:["7HO00058",["7HO00572","23HO00206","73HO00431"]],MRAS:["40HO02025",["n12","29HO02851","7HO00477","7HO00980"]],MRAG:["n4",null],NEZ:["9HO00719",null]};const RB_ZAMRLA={MRAG:1,NEZ:1};let RBPC=null;
/* sa Vladimirovog postera: slabo crveno polje = bik je bio prvi na TPI listi progeno testiranih bikova */const RB_TPI1=new Set(["7HO06417","14HO03831","7HO08081","7HO10524","7HO11351","29HO12209","1HO09527","1HO08784","29HO11111","29HO14142","29HO18225","203HO01468","551HO04119","551HO03529","551HO03591","203HO01513","200HO02792","777HO03753","7HO12165","7HO11314","200HO11186","7HO10606","29HO17553","7HO14454","151HO00681","14HO07770","551HO04474"]);/* sa postera: krupnim slovima izdvojeni značajni bikovi */const RB_ZNAC=new Set(["7HO02236","7HO05157","180HO09612","28HO00205","70HO00969","39HO00246","73HO01965","73HO02012","7HO09847","7HO05375","1HO07235","147HO01231","29HO10124","73HO02400","200HO03205","94HO13666","1HO08778","250HO01002","7HO01897","7HO04211","7HO05708","551HO03529","534HO00061","11HO08195","206HO00004","14HO04929","7HO11464","200HO07450","8HO02024","1HO01464","11HO04623","29HO17573","200HO02828","7HO12942","200HO10648","7HO12941","7HO12600","70HO00461","7HO08856","250HO13267","7HO13250","7HO12788","200HO10959","200HO10955","7HO15085","7HO15167","29HO18296","29HO10792","7HO12198","7HO11478","11HO03562","7HO11477","224HO02881","7HO12266","n429","29HO18343"]);const rbZnac=id=>RB_ZNAC.has(id)||RB_ZNAC.has(String(id).replace(/^5(?=\d{1,3}HO)/,""));
const rbTpi=id=>RB_TPI1.has(id)||RB_TPI1.has(String(id).replace(/^5(?=\d{1,3}HO)/,""));const rbTpiZ=id=>(rbZnac(id)?` <span title="Značajan bik – na posteru izdvojen krupnim slovima" style="color:#b8860b;font-size:13px">★</span>`:"")+(rbTpi(id)?` <span title="Bio prvi na TPI listi progeno testiranih bikova" style="background:#f4c7c7;color:#8a0000;border-radius:3px;padding:0 5px;font-size:11px;font-weight:700">TPI 1.</span>`:"");
function rbPc(id){if(!RBPC)RBPC=new Map();if(RBPC.has(id))return RBPC.get(id);RBPC.set(id,0);const x=rbB(id);let n=x&&x.p?1:0;for(const k of RBD.K.get(id)||[])n+=rbPc(k);RBPC.set(id,n);return n}
function rbZacetnik(l){if(RB_OSN[l])return RB_OSN[l][0];const T=[...RBD.R.values()].filter(x=>x.p&&x.L===l),c=new Map();for(const x of T)rbPut(x.id).forEach((y,i)=>{if(i)c.set(y.id,(c.get(y.id)||0)+1)});let b="",bd=-1;const mx=Math.max(0,...c.values());for(const [id,n] of c){if(n<mx*.9)continue;const d=rbPut(id).length;if(d>bd){bd=d;b=id}}return b}
const rbPoPc=(a,b)=>rbPc(b)-rbPc(a)||(rbB(a).g||"").localeCompare(rbB(b).g||"");
function rbGlGrane(id,l){if(l&&RB_OSN[l]&&RB_OSN[l][0]===id&&RB_OSN[l][1])return RB_OSN[l][1].filter(rbB);const s=(RBD.K.get(id)||[]).filter(k=>rbPc(k)>0).sort(rbPoPc),t=s.reduce((a,k)=>a+rbPc(k),0);const v=s.filter((k,i)=>i<4&&rbPc(k)>=Math.max(2,t*.08));for(const k of s)if(!v.includes(k)&&v.length<6&&(rbZnac(k)||rbTpi(k)))v.push(k);return v}
function rbIdi(id){return`onclick="RBDG='${esc(id)}';render();return false"`}
function rbKutija(x,st){return`<div style="border:2px solid ${st||"#333"};border-radius:6px;padding:5px 8px;background:${rbTpi(x.id)?"#f9dada":"#fff"};text-align:center"><a href="#" ${rbIdi(x.id)} style="font-weight:700;color:#222;text-decoration:none">${esc(x.ime)}</a>${rbTpiZ(x.id)}<br><small class="zn">${esc(x.g||"")} · ${rbPc(x.id)} ispod</small> <a href="#" title="Rodoslov bika" onclick="RBDS='${esc(x.id)}';render();return false">ⓘ</a></div>`}
function rbGrana(id,l){const x=rbB(id);if(!x)return"";const boja=rbLinBoja(l),gl=rbGlGrane(id,l),ost=(RBD.K.get(id)||[]).filter(k=>!gl.includes(k)&&rbPc(k)>0).sort(rbPoPc),put=rbPut(id).slice(1,6).reverse(),zac=rbZacetnik(l);
 let h=`<div class="card" style="border-top:5px solid ${boja}"><h3 style="margin-top:0">Linija ${RBD_IME[l]}${RB_ZAMRLA[l]?` <small style="background:#777;color:#fff;border-radius:3px;padding:1px 6px;font-size:12px">zamrla linija</small>`:""}${id!==zac?` – grana ${esc(x.ime)}`:""}</h3>`;
 if(put.length)h+=`<p class="zn" style="margin:0 0 8px">Iznad: ${put.map(y=>`<a href="#" ${rbIdi(y.id)}>${esc(y.ime)}</a>`).join(" → ")}${id!==zac&&zac?` · <a href="#" onclick="RBDG='';render();return false">↺ začetnik linije</a>`:""}</p>`;
 h+=`<div style="max-width:420px;margin:0 auto 6px">${rbKutija(x,boja)}</div>`;
 if(gl.length){h+=`<div style="display:grid;grid-template-columns:repeat(${gl.length},minmax(220px,1fr));gap:10px;overflow-x:auto;border-top:3px solid ${boja};padding-top:10px">`;
  for(const g of gl){const gx=rbB(g),sin=(RBD.K.get(g)||[]).filter(k=>rbPc(k)>0).sort(rbPoPc);
   h+=`<div style="background:#f6f6f6;border-radius:6px;padding:6px">${rbKutija(gx,boja)}<div style="margin-top:6px;display:flex;flex-direction:column;gap:5px">`;
   for(const k of sin.slice(0,14)){const kx=rbB(k),un=(RBD.K.get(k)||[]).filter(u=>rbPc(u)>0).sort(rbPoPc);
    h+=`<div style="background:${rbTpi(k)?"#f9dada":"#fff"};border-left:4px solid ${boja};padding:3px 6px"><a href="#" ${rbIdi(k)} style="font-weight:700">${esc(kx.ime)}</a>${rbTpiZ(k)} <small class="zn">${esc(kx.g||"")}</small>${un.length?`<div style="font-size:12px;line-height:1.5;margin-left:8px">${un.slice(0,6).map(u=>`└ <a href="#" ${rbIdi(u)}>${esc(rbB(u).ime)}</a>${rbTpiZ(u)} <small class="zn">${rbPc(u)>1?rbPc(u):""}</small>`).join("<br>")}${un.length>6?`<br><small class="zn">+ još ${un.length-6}</small>`:""}</div>`:""}</div>`}
   if(sin.length>14)h+=`<small class="zn">+ još ${sin.length-14} sinova – klik na granu</small>`;h+=`</div></div>`}
  h+=`</div>`}
 if(ost.length)h+=`<p style="margin-top:10px"><b>Ostali sinovi:</b> ${ost.map(k=>`<a href="#" ${rbIdi(k)}>${esc(rbB(k).ime)}</a>${rbTpiZ(k)} <small class="zn">${rbPc(k)}</small>`).join(", ")}</p>`;
 if(!gl.length&&!ost.length)h+=`<p class="zn">Nema sinova sa postera ispod ovog bika.</p>`;
 return h+`<p class="zn" style="margin-bottom:0">Broj = koliko bikova sa postera je ispod. Klik na ime = spusti se na tu granu; ⓘ = rodoslov bika. <span style="color:#b8860b">★</span> = značajan bik (na posteru krupnim slovima); <span style="background:#f4c7c7;color:#8a0000;border-radius:3px;padding:0 5px;font-size:11px;font-weight:700">TPI 1.</span> = bio prvi na TPI listi progeno testiranih bikova.</p></div>`}
function rbLinija(l){return rbGrana(RBDG&&rbB(RBDG)?RBDG:rbZacetnik(l),l)}
function rbStablo(id,d){const x=rbB(id);if(!x||d>30)return"";const ds=RBD.PK.get(id)||[],nov=(RBD.K.get(id)||[]).filter(k=>!rbB(k).p).length;
 return`<div style="margin-left:${d?16:0}px;border-left:${d?"1px solid #ccc":"0"};padding-left:${d?8:0}px;line-height:1.7">${rbLink(x,x.G===x.id)} <small class="zn">${esc(rbKodB(x))} ${esc(x.g)}${x.m&&rbB(x.m)?" · om: "+esc(rbB(x.m).ime):""}</small>${nov?` <a href="#" onclick="RBDS='${esc(id)}';render();return false"><small>+${nov}</small></a>`:""}${ds.map(k=>d&&false||!rbJeGr(k)?rbStablo(k,d+1):`<div style="margin-left:16px;padding-left:8px;border-left:1px solid #ccc">▸ grana <a href="#" onclick="RBDG='${esc(k)}';render();return false"><b>${esc(rbB(k).ime)}</b></a></div>`).join("")}</div>`}
function rbBik(id){const x=rbB(id);if(!x)return"";const put=rbPut(id),sin=RBD.K.get(id)||[],gr=rbB(x.G);
 let h=`<div class="card" style="border-top:5px solid ${rbLinBoja(x.L)}"><h2 style="margin-top:0">${esc(x.ime)} ${x.p?"<small title='na posteru'>★</small>":""}${rbTpiZ(x.id)}</h2>
 <p>${rbZnak(x.L)} ${rbKodB(x)?"· NAAB <b>"+esc(rbKodB(x))+"</b>":""} ${x.g?"· rođen "+esc(x.g):""} ${gr?"· grana <b>"+rbLink(gr)+"</b>":""} ${x.L?` · <a href="#" onclick="RBDL='${x.L}';RBDG='${esc(x.G)}';RBDS='';render();return false">otvori granu na stablu</a>`:""}</p>
 <h3>Krak unazad – od začetnika do bika (po ocu)</h3>${rbKrak(put,id)}
 <p class="zn">${put.length-1} kolena do najstarijeg poznatog pretka.</p></div>`;
 /* rodoslov 10 kolena: očeva linija + otac majke u svakom kolenu */
 const red=[];let y=x;for(let i=1;i<=10&&y;i++){const o=rbB(y.o),m=rbB(y.m);red.push([i,o,m,y]);y=o}
 h+=`<div class="card"><h3 style="margin-top:0">Rodoslov unazad 10 kolena</h3><table class="tbl"><tr><th>Koleno</th><th>Otac</th><th>NAAB</th><th>Rođen</th><th>Linija</th><th>Otac majke (kod bika iz prethodnog reda)</th></tr>${red.map(([i,o,m,c])=>`<tr><td>${i}.</td><td>${o?rbLink(o,o.G===o.id):"<span class='zn'>nepoznat</span>"}</td><td>${esc(rbKodB(o))}</td><td>${esc(o?o.g:"")}</td><td>${o?rbZnak(o.L):""}</td><td>${m?rbLink(m)+` <small class="zn">${esc(rbKodB(m))}</small> `+rbZnak(m.L):"<span class='zn'>–</span>"} <small class="zn">(majka bika ${esc(c.ime)})</small></td></tr>`).join("")}</table>
 ${rbPedigre(x)}</div>`;
 if(sin.length){const N=RBDN||40;h+=`<div class="card"><h3 style="margin-top:0">Sinovi (${sin.length})</h3><table class="tbl"><tr><th>Bik</th><th>NAAB</th><th>Rođen</th><th>Otac majke</th><th>Sinova</th></tr>${sin.slice(0,N).map(k=>{const s=rbB(k);return`<tr><td>${rbLink(s,s.p)}${s.p?" ★":""}</td><td>${esc(rbKodB(s))}</td><td>${esc(s.g)}</td><td>${rbLink(rbB(s.m))}</td><td>${(RBD.K.get(k)||[]).length||""}</td></tr>`}).join("")}</table>${sin.length>N?`<button class="btn sm" onclick="RBDN=${N+100};render()">Još…</button>`:""}</div>`}
 return h}
/* 2.1.2027 Vladimir: „kada tražimo nekog bika da iscrta njegov krak unazad“ – crtež od začetnika do bika, otac majke sa strane */
function rbKrak(put,id){const L=put.slice().reverse(),n=L.length;
 return`<div class="rbkr">${L.map((y,i)=>{const c=rbLinBoja(y.L),gr=y.G===y.id,ja=y.id===id,m=rbB(y.m),kol=n-1-i;
  return`${i?`<div class="rbsp" style="border-color:${c}"></div>`:""}<div class="rbrd"><div class="rbkl">${ja?"bik":kol+". koleno"}</div><div class="rbbx${gr?" gr":""}${ja?" ja":""}" style="--c:${c}" onclick="RBDS='${esc(y.id)}';render()" title="Otvori rodoslov ovog bika">${gr?'<div class="rbgr">GRANA</div>':""}<b>${esc(y.ime)}</b><small>${esc(rbKodB(y))}${y.g?" · "+esc(y.g):""}</small></div>${m?`<div class="rbom">otac majke<br><a href="#" onclick="RBDS='${esc(m.id)}';render();return false">${esc(m.ime)}</a> ${m.L?`<span style="color:${rbLinBoja(m.L)}">●</span>`:""}</div>`:""}</div>`}).join("")}</div>
 <p class="zn">${n-1} kolena od najstarijeg poznatog pretka. Boja = linija; okvir GRANA = začetnik grane sa postera; klik na bika otvara njegov rodoslov.</p>`}
/* pedigre u 4 kolena (samo bikovi: otac, otac majke, njihovi očevi...) */
function rbPedigre(x){const c=(id)=>{const b=rbB(id);return b?`${rbLink(b)}<br><small class="zn">${esc(rbKodB(b))} ${esc(b.g)}</small>`:"<span class='zn'>–</span>"};const o=rbB(x.o)||{},m=rbB(x.m)||{},oo=rbB(o.o)||{},om=rbB(o.m)||{},mo=rbB(m.o)||{},mm=rbB(m.m)||{};
 const box=(t,id,bg)=>`<div style="background:${bg};border-radius:4px;padding:5px 8px;margin:3px 0"><small class="zn">${t}</small><br>${c(id)}</div>`;
 return`<h3>Pedigre (bikovi u 3 kolena)</h3><div style="display:grid;grid-template-columns:repeat(3,minmax(180px,1fr));gap:8px;align-items:center">
 <div>${box("Bik",x.id,"#f3e6e8")}</div>
 <div>${box("Otac",x.o,"#e8eef8")}${box("Otac majke",x.m,"#f6efe3")}</div>
 <div>${box("Otac oca",o.o,"#e8eef8")}${box("Otac majke oca",o.m,"#f6efe3")}${box("Otac oca majke",m.o,"#e8eef8")}${box("Otac majke majke",m.m,"#f6efe3")}</div></div>`}
/* poster za štampu: ~2000 × 1300 mm, iz istih podataka */
function rbPoster(){if(!RBD)return;const w=window.open("","_blank");if(!w){toast("Pregledač je blokirao novi prozor");return}w.document.write(rbPosterHtml());w.document.close()}
function rbPosterHtml(){const R=RBD.R,red=[];
 const blok=(gid)=>{const out=[];const go=(id,d)=>{const x=R.get(id);out.push(`<div class="r d${Math.min(d,9)}${d?"":" g"}"><b>${esc(x.ime)}</b> <i>${esc(rbKodB(x))}${x.g?" · "+x.g:""}</i>${x.m&&R.get(x.m)&&d?`<s>om ${esc(R.get(x.m).ime)}</s>`:""}</div>`);for(const k of RBD.PK.get(id)||[]){if(rbJeGr(k)&&k!==gid){out.push(`<div class="r d${Math.min(d+1,9)} ref">▸ grana ${esc(R.get(k).ime)}</div>`)}else go(k,d+1)}};go(gid,0);return out.join("")};
 const sek=RBD_LIN.map(([l,c])=>{const B=rbBlok(l),sam=B.filter(x=>x.G!==x.id&&!(RBD.PK.get(x.id)||[]).length),bl=B.filter(x=>!sam.includes(x));
  return`<section style="--c:${c}"><h2>Linija ${RBD_IME[l]}</h2>${bl.map(g=>`<div class="bl">${blok(g.id)}</div>`).join("")}${sam.length?`<div class="bl zac"><b>Ostali bikovi linije:</b> ${sam.map(x=>esc(x.ime)+(rbKodB(x)?" <i>"+esc(rbKodB(x))+"</i>":"")).join(" · ")}</div>`:""}</section>`}).join("");
 const dat=new Date().toLocaleDateString("sr-Latn",{month:"long",year:"numeric"});
 return`<!DOCTYPE html><html lang="sr"><head><meta charset="utf-8"><title>Holštajn – krvne linije bikova</title><style>
 @page{size:2000mm 1300mm;margin:0}*{box-sizing:border-box}body{margin:0;font-family:"Segoe UI",Arial,sans-serif;color:#1a1a1a;background:#fff}
 .pl{width:2000mm;height:1300mm;padding:22mm 26mm 18mm;display:flex;flex-direction:column;background:linear-gradient(#fff,#faf8f4)}
 header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3mm solid #b3001b;padding-bottom:6mm;margin-bottom:8mm}
 header h1{font-family:Palatino,"Palatino Linotype",Georgia,serif;font-size:42mm;line-height:1;margin:0;letter-spacing:2mm}header h1 span{color:#b3001b}
 .lg{display:flex;gap:10mm;font-size:9mm;align-items:center}.lg b{display:inline-block;width:12mm;height:8mm;border-radius:1.5mm;vertical-align:middle;margin-right:3mm}
 .logo{text-align:right;font-size:7mm;color:#555}.logo b{font-family:Palatino,Georgia,serif;font-size:16mm;color:#1a1a1a;letter-spacing:1.5mm;display:block}
 main{flex:1 1 0;min-height:0;height:100%;column-count:7;column-gap:9mm;column-fill:auto;font-size:3.9mm;line-height:4.75mm;column-rule:.3mm solid #e2ddd3}
 section h2{break-after:avoid;margin:0 0 3mm;padding:2.5mm 4mm;background:var(--c);color:#fff;font-size:8mm;letter-spacing:1mm;border-radius:1.5mm}
 section{margin-bottom:5mm}.zac{font-size:3.2mm;color:#555;font-style:italic;margin:0 0 3mm;padding:0 2mm}
 .bl{break-inside:avoid-column;border-left:1.2mm solid var(--c);background:#fff;margin:0 0 3mm;padding:1.5mm 2mm 1.5mm 3mm;border-radius:0 1.5mm 1.5mm 0;box-shadow:0 .3mm .8mm rgba(0,0,0,.08)}
 .ref{color:var(--c);font-style:italic}.r{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.r i{font-style:normal;color:#777;font-size:3.3mm}.r s{text-decoration:none;color:#9a8f7a;font-size:3.1mm;margin-left:1.5mm}
 .g{font-size:5mm;line-height:6.4mm;color:var(--c);border-bottom:.3mm solid #e2ddd3;margin-bottom:.8mm;letter-spacing:.3mm}.g i{font-size:3.2mm}
 ${[1,2,3,4,5,6,7,8,9].map(d=>`.d${d}{padding-left:${d*2.6}mm;position:relative}.d${d}:before{content:"";position:absolute;left:${d*2.6-1.8}mm;top:0;height:2.1mm;width:1.3mm;border-left:.25mm solid #bbb;border-bottom:.25mm solid #bbb}`).join("")}
 footer{display:flex;justify-content:space-between;font-size:6mm;color:#555;border-top:.6mm solid #ccc;padding-top:4mm;margin-top:4mm}
 @media screen{body{background:#888}.pl{transform-origin:0 0;transform:scale(.2);margin:10px}.tip{position:fixed;top:8px;right:8px;background:#fff;padding:8px 12px;border-radius:6px;font:14px Arial;z-index:9}}@media print{.tip{display:none}}
 </style></head><body><div class="tip">Poster 2000 × 1300 mm. Štampa: Ctrl+P → Sačuvaj kao PDF (veličina papira iz dokumenta), pa u štampariju.</div><div class="pl">
 <header><div><h1>HOLŠTAJN <span>·</span> KRVNE LINIJE BIKOVA</h1><div class="lg" style="margin-top:5mm">${RBD_LIN.map(([l,c])=>`<span><b style="background:${c}"></b>Linija ${RBD_IME[l]}</span>`).join("")}<span style="color:#777">uvučeno = sin · om = otac majke · ${dat}</span></div></div>
 <div class="logo"><b>GREENLAB</b>Home of world's best genetics</div></header>
 <main>${sek}</main>
 <footer><span>Autor: dr vet. med. Vladimir Krstić · Greenlab · www.greenlab-serbia.com</span><span>Izvor: poster krvnih linija (Greenlab) i baza procena bikova · stablo po očevoj liniji</span></footer></div></body></html>`}
/* 2.1.2027 Vladimir: „cela kartica kao platno: ukucaš bika, on ti iscrta njegovu liniju; pa ukucaš koji su još bikovi blizu, od konkurencije i naši“ */
let RBPL=(()=>{try{return JSON.parse(localStorage.getItem("rbPlatno")||"[]")}catch(e){return[]}})();
const RB_KUCE={"7":"Select Sires (naš)","11":"Alta","29":"ABS","200":"Semex","1":"URUS"};
function rbKuca(x){const m=/^(\d{1,3})HO/.exec(x&&x.id||"");return m?(RB_KUCE[+m[1]+""]||"kod "+(+m[1])):""}
function rbPSnimi(){try{localStorage.setItem("rbPlatno",JSON.stringify(RBPL))}catch(e){}}
function rbNadji(v){const q=rbNm(v);if(!q)return[];const K=q.replace(/^0+/,"");return[...RBD.R.values()].filter(x=>rbNm(x.ime).includes(q)||x.id.toUpperCase().replace(/^0+/,"")===K).sort((a,b)=>(a.id.replace(/^0+/,"")===K?-1:0)-(b.id.replace(/^0+/,"")===K?-1:0)||(rbNm(a.ime)===q?-1:0)-(rbNm(b.ime)===q?-1:0)||b.p-a.p||(b.g||"").localeCompare(a.g||""))}
function rbDodaj(v){const L=rbNadji(v),q=rbNm(v);if(!L.length){toast("Nema bika „"+v+"“");return}
 const tacan=L.filter(x=>x.id.replace(/^0+/,"")===q.replace(/^0+/,"")||rbNm(x.ime)===q||rbNm(x.ime).replace(/ET$/,"")===q);
 if(tacan.length===1||L.length===1){rbNaPl((tacan[0]||L[0]).id);RBDQ=""}else{RBDQ=v}render()}
function rbNaPl(id){if(!RBPL.includes(id))RBPL.push(id);rbPSnimi()}
function rbSaPl(id){RBPL=RBPL.filter(x=>x!==id);rbPSnimi();render()}
/* zajednički predak dva bika po ocu */
function rbZaj(a,b){const pa=rbPut(a),pb=rbPut(b),ib=new Map(pb.map((x,i)=>[x.id,i]));for(let i=0;i<pa.length;i++)if(ib.has(pa[i].id))return{x:pa[i],da:i,db:ib.get(pa[i].id)};return null}
/* srodni kraci blizu (do 4. kolena) za prvog bika – predlog */
function rbSrodniBlizu(id,n){const put=rbPut(id),o=[];for(let k=1;k<=4&&k<put.length;k++){const otac=put[k],deca=(RBD.K.get(otac.id)||[]).filter(c=>c!==put[k-1].id).map(rbB);deca.sort((a,b)=>b.p-a.p||(RBD.K.get(b.id)||[]).length-(RBD.K.get(a.id)||[]).length);for(const d of deca.slice(0,2))o.push(d.id)}return o.slice(0,n||6)}
function rbPlatno(){if(!RBPL.length)return"";const T=RBPL.map(rbB).filter(Boolean);if(!T.length)return"";
 /* unija puteva; vrh = najniži zajednički predak svih (+1 iznad), ako postoji */
 const puts=T.map(t=>rbPut(t.id));let vrh=null;if(T.length>1){const s0=puts[0];for(const x of s0)if(puts.every(p=>p.some(y=>y.id===x.id))){vrh=x;break}}
 const N=new Map(),kids=new Map(),roots=[];
 for(const p of puts){let lim=p.length;if(vrh){const i=p.findIndex(y=>y.id===vrh.id);lim=Math.min(p.length,i+2)}else lim=Math.min(p.length,T.length>1?p.length:p.length);
  const seg=p.slice(0,lim);for(let i=0;i<seg.length;i++){const x=seg[i];if(!N.has(x.id))N.set(x.id,x);const par=seg[i+1];if(par){if(!kids.has(par.id))kids.set(par.id,new Set());kids.get(par.id).add(x.id)}else if(!roots.includes(x.id))roots.push(x.id)}}
 const cil=new Set(T.map(t=>t.id)),ispod=new Map();const br=id=>{if(ispod.has(id))return ispod.get(id);let n=cil.has(id)?1:0;for(const k of kids.get(id)||[])n+=br(k);ispod.set(id,n);return n};roots.forEach(br);
 /* raspored: listovi redom, roditelj u sredini */
 const X=new Map(),Y=new Map();let slot=0,maxD=0;const lay=(id,d)=>{Y.set(id,d);maxD=Math.max(maxD,d);const ks=[...(kids.get(id)||[])].sort((a,b)=>(N.get(a).g||"").localeCompare(N.get(b).g||""));if(!ks.length){X.set(id,slot++);return}ks.forEach(k=>lay(k,d+1));X.set(id,ks.reduce((s,k)=>s+X.get(k),0)/ks.length);if(cil.has(id)&&ks.length){/* traženi bik sa potomkom na platnu */}};
 roots.forEach(r=>{lay(r,0);slot+=.4});
 const W=172,H=58,bw=158,bh=42,sw=Math.max(1,slot)*W+20,sh=(maxD+1)*H+20;let svg="";
 for(const [p,ks] of kids)for(const k of ks){const x1=X.get(p)*W+10+bw/2,y1=Y.get(p)*H+10+bh,x2=X.get(k)*W+10+bw/2,y2=Y.get(k)*H+10,ym=(y1+y2)/2;svg+=`<path d="M${x1},${y1} V${ym} H${x2} V${y2}" fill="none" stroke="${rbLinBoja(N.get(k).L)}" stroke-width="${ispod.get(k)>1?3:1.6}"/>`}
 for(const [id,x] of N){const px=X.get(id)*W+10,py=Y.get(id)*H+10,c=rbLinBoja(x.L),t=cil.has(id),z=!t&&ispod.get(id)>1,gr=x.G===x.id,nm=x.ime.replace(/-ET$/,"");
  svg+=`<g style="cursor:pointer" onclick="RBDS='${esc(id)}';RBDQ='';render()"><title>${esc(x.ime)} ${esc(rbKodB(x))} ${esc(x.g)}${z?" – zajednički predak":""}</title><rect x="${px}" y="${py}" width="${bw}" height="${bh}" rx="5" fill="${t?c:z?"#fff4c2":"#fff"}" stroke="${z?"#d49b00":c}" stroke-width="${t||z||gr?2.5:1.2}"/><rect x="${px}" y="${py}" width="5" height="${bh}" fill="${c}"/><text x="${px+10}" y="${py+17}" font-size="11.5" font-weight="700" fill="${t?"#fff":"#1a1a1a"}">${esc(nm.length>22?nm.slice(0,21)+"…":nm)}</text><text x="${px+10}" y="${py+32}" font-size="10" fill="${t?"#f3f3f3":"#777"}">${esc(rbKodB(x))}${x.g?" · "+esc(x.g):""}${gr?" · GRANA":""}${t&&rbKuca(x)?" · "+esc(rbKuca(x)):""}</text></g>`}
 /* parovi */
 let par="";if(T.length>1){const rows=[];for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const z=rbZaj(T[i].id,T[j].id);rows.push([T[i],T[j],z])}
  par=`<h3>Koliko su udaljeni</h3><table class="tbl"><tr><th>Bik</th><th>Bik</th><th>Zajednički predak po ocu</th><th>Kolena (prvi / drugi)</th><th>Ocena</th></tr>${rows.map(([a,b,z])=>{const bl=z&&Math.min(z.da,z.db)<5;return`<tr><td>${rbLink(a)}</td><td>${rbLink(b)}</td><td>${z?rbLink(z.x,1):"<span class='zn'>nema u poznatom delu (različite linije)</span>"}</td><td>${z?z.da+" / "+z.db:""}</td><td>${!z?`<b style="color:#1d7a3a">daleko</b>`:bl?`<b style="color:#b3001b">blizu</b>`:`<b style="color:#1d7a3a">dovoljno daleko</b>`}</td></tr>`}).join("")}</table><p class="zn">Blizu = zajednički predak do 4. kolena bar kod jednog bika; dovoljno daleko = 5. koleno i dalje kod oba. Računa se samo očeva linija (otac, deda po ocu…).</p>`}
 return`<div class="card"><h3 style="margin-top:0">Platno</h3><div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px">${T.map(t=>`<span class="rbsc" style="border-left:4px solid ${rbLinBoja(t.L)}">${esc(t.ime)} <small>${esc(rbKodB(t))} ${esc(rbKuca(t))}</small> <a href="#" onclick="rbSaPl('${esc(t.id)}');return false" title="Skini sa platna">✕</a></span>`).join("")} <button class="btn sm" onclick="rbSrodniBlizu('${esc(T[0].id)}').forEach(rbNaPl);render()" title="Dodaje braću po ocu do 4. kolena (bikove sa postera i one sa najviše sinova)">+ srodni blizu</button> <button class="btn sm" onclick="RBPL=[];rbPSnimi();render()">Očisti platno</button></div>
 <div style="overflow:auto;max-height:78vh;border:1px solid #e6e0d4;border-radius:6px;background:#fcfbf8"><svg width="${sw}" height="${sh}" xmlns="http://www.w3.org/2000/svg" style="font-family:Segoe UI,Arial,sans-serif">${svg}</svg></div>
 <p class="zn">Puna boja = bikovi koje ste dodali; žuto = zajednički predak; deblja linija = krak kojim ide više bikova. Klik na bika otvara njegov rodoslov ispod.</p>${par}</div>`}
