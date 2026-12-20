/* FAMILIJE KRAVA (Vladimir, 20.12.2026): ženska linija – krava, ispod nje ćerke, pa njihove ćerke, sa proizvodnjom i praćenim osobinama,
   i zbir cele familije po mleku, mlečnoj masti i proteinu. Rodonačelnica je najstarija poznata majka, i kad sama nije u stadu.
   Proseci se računaju samo iz grla izabranog stada; podatak o mleku majke van stada se vidi, ali ne ulazi u prosek. */
let FAMK=null,FAMQ="",FAMN=2,FAMSO={k:"ml",d:-1},FMC=null;
const famZ=g=>!/^m/i.test(g.pol||"");
function famMreza(){if(FMC&&FMC.G===G&&FMC.B===BIK&&FMC.D===D)return FMC;const N=new Map(),cv=(k,ime)=>{let n=N.get(k);if(!n){n={k,ime,g:null,m:null,deca:[],mlR:null};N.set(k,n)}return n};
 G.filter(famZ).forEach(g=>{cv(kanon(g.ib),g.ib).g=g});
 G.filter(famZ).forEach(g=>{let x=g.ib,n=N.get(kanon(x));const put=new Set([n.k]);for(let i=0;i<12;i++){const mm=rod(x).m;if(!mm)break;const k=kanon(mm);if(!k||put.has(k))break;put.add(k);const p=cv(k,pseudo(mm)?"nepoznata majka":mm);
   if(!i){const v=num(g.mlekoMajke);if(v>0&&(p.mlR==null||v>p.mlR))p.mlR=v}if(!n.m){n.m=p;p.deca.push(n)}n=p;x=mm}});
 N.forEach(n=>n.deca.sort((a,b)=>String((a.g||{}).datumRodjenja||"").localeCompare(String((b.g||{}).datumRodjenja||""))||String(a.ime).localeCompare(String(b.ime),"sr",{numeric:true})));
 return FMC={G,B:BIK,D,N,koreni:[...N.values()].filter(n=>!n.m)}}
/* sve jedinke od krave naniže: [{n, d: koleno}] */
function famSvi(n){const L=[],vid=new Set();(function ide(x,d){if(vid.has(x.k))return;vid.add(x.k);L.push({n:x,d});x.deca.forEach(c=>ide(c,d+1))})(n,0);return L}
/* praćene osobine: mastitis, papci i sve što je administrator dodao u Vrste događaja */
const famBr=(g,v)=>(EVG[g.id]||[]).filter(e=>e.vrsta===v).length;
function famOsob(){const L=[{k:"mast",n:"Mastitis",f:g=>famBr(g,"mastitis"),b:1},{k:"papci",n:"Papci",f:g=>famBr(g,"papci"),b:1}];
 EV.filter(e=>e.k!=="pocetno").forEach(e=>{if(e.svoj&&!e.skr)L.push({k:e.k,n:e.n,f:g=>famBr(g,e.k),b:1});if(e.skr)return;e.f.filter(f=>f[2]==="n"&&!f[5]&&String(f[0]).startsWith("x_")).forEach(f=>L.push({k:e.k+"."+f[0],n:e.n+": "+f[1],f:g=>famPr((EVG[g.id]||[]).filter(x=>x.vrsta===e.k).map(x=>num((x.p||{})[f[0]])))}))});return L}
const famPr=L=>{const x=L.filter(v=>v!=null&&!isNaN(v));return x.length?x.reduce((a,b)=>a+b,0)/x.length:null};
/* podaci jednog grla; mast i protein su ponderisani mlekom iz kontrola */
function famGrlo(g,O){const K=(EVG[g.id]||[]).filter(e=>e.vrsta==="kontrola").map(e=>e.p||{}),s=stanje(g),po=f=>{let a=0,b=0;K.forEach(p=>{const v=num(p[f]),m=num(p.mleko);if(v!=null&&m>0){a+=v*m;b+=m}});return b?a/b:null};
 const ml0=num(g.mlekoPoslLakt),ml=ml0>0?ml0:null,mm=po("mm"),pt=po("prot"),r={s,pv:pvek(g).pv,ml,kd:famPr(K.map(p=>num(p.mleko))),mm,pt,sc:famPr(K.map(p=>num(p.scc))),kmm:ml&&mm?ml*mm/100:null,kpt:ml&&pt?ml*pt/100:null,krava:s.lakt>0||!!s.dt||ml!=null};O.forEach(o=>{r[o.k]=o.f(g)});return r}
/* zbir grupe grla: proseci samo iz grla koja imaju podatak */
function famZbir(GL,O){const R=GL.map(g=>famGrlo(g,O)),K=R.filter(r=>r.krava),z={n:GL.length,akt:R.filter(r=>!r.s.iskl).length,krava:K.length,nml:R.filter(r=>r.ml!=null).length,nkd:R.filter(r=>r.kd!=null).length};
 ["pv","ml","kd","mm","pt","sc","kmm","kpt"].forEach(k=>z[k]=famPr(R.map(r=>r[k])));z.smm=R.reduce((a,r)=>a+(r.ml||0),0);O.forEach(o=>z[o.k]=o.b?R.reduce((a,r)=>a+r[o.k],0):famPr(R.map(r=>r[o.k])));return z}
const famF=(v,d)=>v==null?"":v.toLocaleString("sr-RS",{minimumFractionDigits:d,maximumFractionDigits:d});
const famRaz=(v,p,d,obr)=>{if(v==null||p==null)return"";const r=+(v-p).toFixed(d);return r?`<span style="color:${(obr?r>0:r<0)?"#b3001b":"#111"}">${r>0?"+":"−"}${famF(Math.abs(r),d)}</span>`:"0"};
const famKol=[["pv","Proizv. vek mes.",1],["ml","Mleko kg (posl. lakt.)",0],["kd","Mleko kg/dan",1],["mm","MM %",2],["pt","PT %",2],["kmm","MM kg",0],["kpt","PT kg",0],["sc","SĆ 000/ml",0]];
const famCel=(r,O)=>famKol.map(([k,,d])=>`<td>${famF(r[k],d)}</td>`).join("")+O.map(o=>`<td>${o.b?r[o.k]||"":famF(r[o.k],1)}</td>`).join("");
const famOdn=(z,S,O)=>famKol.map(([k,,d])=>`<td>${famRaz(z[k],S[k],d,k==="sc")}</td>`).join("")+O.map(()=>"<td></td>").join("");
const FAM_KOL=["Krava","Ćerke","Unuke","Praunuke","Čukununuke"];
function familije(){const M=famMreza(),O=famOsob(),F=FAMK&&M.N.get(FAMK);if(F)return famJedna(F,O);
 const S=famZbir(G.filter(famZ),O),q=norm(FAMQ);let L=M.koreni.map(n=>{const A=famSvi(n),GL=A.filter(x=>x.n.g).map(x=>x.n.g);return{n,A,GL,kol:Math.max(...A.map(x=>x.d))+1}}).filter(f=>f.GL.length>1&&f.kol>1);const sve=L.length;
 if(q)L=L.filter(f=>f.A.some(x=>norm(x.n.ime).includes(q)||(x.n.g&&[x.n.g.markica,x.n.g.ime,x.n.g.idBroj].some(v=>norm(v).includes(q)))));
 L.forEach(f=>f.z=famZbir(f.GL,O));if(!q)L=L.filter(f=>(S.nml?f.z.nml:f.z.nkd)>=FAMN);
 const g=f=>FAMSO.k==="ime"?f.n.ime:FAMSO.k==="kol"?f.kol:f.z[FAMSO.k];L.sort((a,b)=>{const x=g(a),y=g(b);if(x==null)return y==null?0:1;if(y==null)return-1;return(typeof x==="number"?x-y:String(x).localeCompare(String(y),"sr",{numeric:true}))*FAMSO.d});
 const th=(k,n)=>`<th data-act="famsort" data-k="${esc(k)}" style="cursor:pointer;white-space:nowrap">${esc(n)}${strel(FAMSO,k)}</th>`;
 return`<div class="card"><div class="bar"><h2 style="margin:0">Familije krava</h2><span class="sp"></span><input class="trazi" id="famq" placeholder="Broj krave ili markica" value="${esc(FAMQ)}"><label style="margin:0">Najmanje krava sa podatkom o mleku <select class="u" id="famn" style="width:auto">${[1,2,3,5].map(x=>`<option${x===FAMN?" selected":""}>${x}</option>`).join("")}</select></label></div>
 <p class="zn" style="margin:6px 0 0">Familija je ženska linija: krava, njene ćerke, pa njihove ćerke. U stadu ih je ${sve} sa dva ili više grla, prikazano ${Math.min(L.length,300)}${L.length>300?" od "+L.length:""}. Klik otvara familiju. Što je više krava sa podatkom, prosek je pouzdaniji.</p></div>
 <div class="card">${L.length?`<table><thead><tr>${th("ime","Rodonačelnica")}${th("kol","Kolena")}${th("n","Grla")}${th("akt","Aktivna")}${th("nml","Sa laktacijom")}${famKol.map(([k,n])=>th(k,n)).join("")}${O.map(o=>th(o.k,o.n)).join("")}</tr></thead><tbody>
 <tr style="background:#fff7d6"><td><b>Celo stado</b></td><td></td><td>${S.n}</td><td>${S.akt}</td><td>${S.nml}</td>${famCel(S,O)}</tr>
 ${L.slice(0,300).map(f=>`<tr data-act="famotv" data-k="${esc(f.n.k)}" style="cursor:pointer"><td><b>${esc(f.n.ime)}</b>${f.n.g?"":' <span class="zn">nije u stadu</span>'}</td><td>${f.kol}</td><td>${f.z.n}</td><td>${f.z.akt}</td><td>${f.z.nml||""}</td>${famCel(f.z,O)}</tr>`).join("")}</tbody></table>`:`<div class="prazno">${sve?"Nema familija za ovaj izbor.":"U ovom stadu nijedna majka nije povezana sa ćerkama. Upišite broj majke u podatke o grlu."}</div>`}</div>`}
function famJedna(F,O){const A=famSvi(F),GL=A.filter(x=>x.n.g).map(x=>x.n.g),z=famZbir(GL,O),S=famZbir(G.filter(famZ),O),md=Math.max(...A.map(x=>x.d)),pr=`<td colspan="3"></td>`;
 const naz=d=>FAM_KOL[d]||(d+1)+". koleno",zag=`<th>Grlo</th><th>Rođena</th><th>Otac</th><th>Stanje</th><th>Lakt.</th>${famKol.map(k=>`<th>${k[1]}</th>`).join("")}${O.map(o=>`<th>${esc(o.n)}</th>`).join("")}`;
 const red=({n,d})=>{const uv=`padding-left:${9+d*22}px`,ch=d?'<span style="color:#999">└ </span>':"";if(!n.g)return`<tr style="color:#666"><td style="${uv}">${ch}<b>${esc(n.ime)}</b></td><td></td><td>${esc(rod(n.ime).o&&!pseudo(rod(n.ime).o)?kbN(rod(n.ime).o):"")}</td><td>nije u stadu</td><td></td><td></td><td>${n.mlR?`<i title="Iz podataka ćerke, ne ulazi u prosek">(${famF(n.mlR,0)})</i>`:""}</td>${'<td></td>'.repeat(famKol.length-2+O.length)}</tr>`;
  const r=famGrlo(n.g,O),s=r.s;return`<tr data-pg="${esc(n.g.id)}" style="cursor:pointer${s.iskl?";color:#777":""}"><td style="${uv}">${ch}<b>${esc(n.g.ib)}</b></td><td>${esc(dmy(n.g.datumRodjenja||""))}</td><td>${esc(n.g.otac?kbN(n.g.otac):"")}</td><td>${esc(s.iskl?"isključena"+(s.iskl.razlog?" – "+s.iskl.razlog:""):s.kat)}</td><td>${s.kat==="Krava"||s.lakt?s.lakt||"":""}</td>${famCel(r,O)}</tr>`};
 const kz=d=>{const X=A.filter(x=>x.d===d&&x.n.g).map(x=>x.n.g),q=famZbir(X,O);return`<tr><td><b>${naz(d)}</b></td><td>${A.filter(x=>x.d===d).length}</td><td>${q.n}</td><td>${q.akt}</td><td>${q.nml||""}</td>${famCel(q,O)}</tr>`};
 return`<div class="card"><div class="bar"><button class="btn nopr" data-act="famsve">‹ Sve familije</button><h2 style="margin:0">Familija krave ${esc(F.ime)}</h2><span class="sp"></span>${F.m?`<button class="btn nopr" data-act="famotv" data-k="${esc(F.m.k)}">Majka: ${esc(F.m.ime)}</button>`:""}<button class="btn nopr" data-act="izprint">Štampa</button></div>
 <div class="pbr" style="margin-top:10px">${[[z.n,"grla u stadu, kroz "+(md+1)+" "+(md?"kolena":"koleno")],[z.akt,"aktivnih"],[famF(z.ml,0)||"–","mleko kg, prosek "+z.nml+" krava"],[famF(z.mm,2)||"–","mlečna mast %"],[famF(z.pt,2)||"–","protein %"]].map(([a,b])=>`<div><b>${a}</b><small>${b}</small></div>`).join("")}</div></div>
 <div class="card"><h3 style="margin:0 0 8px">Zbir familije po kolenima</h3><table><thead><tr><th>Koleno</th><th>Poznato</th><th>U stadu</th><th>Aktivna</th><th>Sa laktacijom</th>${famKol.map(k=>`<th>${k[1]}</th>`).join("")}${O.map(o=>`<th>${esc(o.n)}</th>`).join("")}</tr></thead><tbody>${Array.from({length:md+1},(_,d)=>kz(d)).join("")}
 <tr style="background:#f1f1ef;font-weight:700"><td>Cela familija</td><td>${A.length}</td><td>${z.n}</td><td>${z.akt}</td><td>${z.nml||""}</td>${famCel(z,O)}</tr><tr><td>Prosek stada</td><td></td><td>${S.n}</td><td>${S.akt}</td><td>${S.nml||""}</td>${famCel(S,O)}</tr><tr><td>Razlika prema stadu</td><td></td>${pr}${famOdn(z,S,O)}</tr></tbody></table></div>
 <div class="card"><h3 style="margin:0 0 8px">Krava, ćerke, unuke…</h3><table><thead><tr>${zag}</tr></thead><tbody>${A.map(red).join("")}</tbody></table>
 <p class="zn" style="margin:8px 0 0">Klik na grlo otvara karton. Mleko u zagradi je podatak o majci koja nije u ovom stadu i ne ulazi u prosek. MM i PT su iz kontrola mleka, a kilogrami se računaju kad postoje i laktacija i kontrola. Kod osobina stoji broj upisanih događaja.</p></div>`}
const FAM_ACT=new Set(["famsort","famotv","famsve","famkar"]);
function famKlik(a,t){if(a==="famsort"){const k=t.dataset.k;FAMSO={k,d:SMER||(FAMSO.k===k?-FAMSO.d:k==="ime"?1:-1)};render();return}if(a==="famsve")FAMK=null;else if(a==="famotv"){FAMK=t.dataset.k;KG=null}else{const g=G.find(x=>x.id===KG);if(!g)return;FAMK=kanon(g.ib);KG=null;TAB="fam"}render();window.scrollTo(0,0)}
let FAMT=0;document.addEventListener("input",e=>{if(e.target.id!=="famq")return;FAMQ=e.target.value;const p=e.target.selectionStart;clearTimeout(FAMT);FAMT=setTimeout(()=>{if(TAB!=="fam"||FAMK)return;render();const q=$("#famq");if(q){q.focus();q.setSelectionRange(p,p)}},250)});
document.addEventListener("change",e=>{if(e.target.id==="famn"){FAMN=+e.target.value;render()}});
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest('[data-act="tab"],[data-act="pidi"]'))FAMK=null},true);
