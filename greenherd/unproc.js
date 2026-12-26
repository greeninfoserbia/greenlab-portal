/* UNOS PROCENA IZ TABELE (Vladimir, 26.12.2026): pregled junica, ocena telesne kondicije (OTK) i linearna ocena.
   Svako polje ima svoju tabelu za unos (dugme „Tabela za unos“). Program prepozna grla po broju (IB, markica, ID broj, tetovir),
   pokaže šta će biti upisano i tek na „Snimi“ upisuje događaje: pregledj, otk, lin. Grla koja nisu u stadu se preskaču. */
const UPR={
 pj:{n:"Pregled junica",v:"pregledj",zag:["Broj grla","Datum pregleda","Težina kg","Visina krsta cm","Ispunjava uslov za VO (da/ne)","Razlog ako ne ispunjava","Ocenjivač","Napomena"],
  k:[["tezina","Težina kg","n"],["visina","Visina cm","n"],["uslov","Uslov za VO","t"],["razlog","Razlog","t"],["ocenjivac","Ocenjivač","t"],["nap","Napomena","t"]]},
 otk:{n:"Ocena telesne kondicije",v:"otk",zag:["Broj grla","Datum ocene","OTK (1–5)","Ocenjivač","Napomena"],
  k:[["otk","OTK","n"],["ocenjivac","Ocenjivač","t"],["nap","Napomena","t"]]},
 lin:{n:"Linearna ocena",v:"lin",zag:["Broj grla","Datum ocene","Ukupna ocena","Okvir","Mlečnost","Telo","Noge i papci","Vime","Ocenjivač","Napomena"],
  k:[["uk","Ukupna","n"],["okvir","Okvir","n"],["mlec","Mlečnost","n"],["telo","Telo","n"],["noge","Noge","n"],["vime","Vime","n"],["ocenjivac","Ocenjivač","t"],["nap","Napomena","t"]]}};
let UPR_P=null;
async function uprTabela(k){const p=UPR[k];if(!p)return;try{const X=await xLib(),wb=X.utils.book_new(),ws=X.utils.aoa_to_sheet([p.zag]);ws["!cols"]=p.zag.map(z=>({wch:Math.max(12,z.length+2)}));X.utils.book_append_sheet(wb,ws,"Unos");
 X.writeFile(wb,p.n+" - tabela za unos.xlsx")}catch(e){alert("Tabela nije napravljena: "+(e&&e.message||e))}}
const uprNb=v=>String(v??"").replace(/\s+/g,"").replace(/^0+/,"").toUpperCase();
function uprGrlo(b){const x=uprNb(b);if(!x)return null;const dig=x.replace(/\D/g,"");
 return G.find(g=>[g.ib,g.markica,g.idBroj,g.tetovir].some(v=>uprNb(v)===x))||(dig.length>=4?G.find(g=>[g.ib,g.markica,g.idBroj,g.tetovir].some(v=>{const d=uprNb(v).replace(/\D/g,"");return d&&(d===dig||(dig.length>=5&&d.endsWith(dig)))})):null)||null}
function uprDatum(v){if(v==null||v==="")return null;if(typeof v==="number"&&v>20000&&v<80000){const d=new Date(Math.round((v-25569)*864e5));return d.toISOString().slice(0,10)}
 if(v instanceof Date&&!isNaN(v))return v.toISOString().slice(0,10);const s=String(v).trim();let m=s.match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})/);if(m)return`${m[3]}-${m[2].padStart(2,"0")}-${m[1].padStart(2,"0")}`;m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[0]:null}
async function uprUvoz(k,f){const p=UPR[k];try{const X=await xLib(),wb=X.read(await f.arrayBuffer(),{type:"array"}),ws=wb.Sheets[wb.SheetNames[0]],A=X.utils.sheet_to_json(ws,{header:1,raw:true,defval:""});
 let hi=A.findIndex(r=>r.some(c=>/broj/i.test(String(c))));if(hi<0)hi=0;const Z=A[hi].map(c=>String(c).toLowerCase()),col=(...re)=>Z.findIndex(z=>re.some(r=>r.test(z)));
 const cB=col(/broj/),cD=col(/datum/),M={tezina:col(/težin|tezin/),visina:col(/visin/),uslov:col(/ispunjava|uslov/),razlog:col(/razlog/),ocenjivac:col(/ocenjiva/),nap:col(/napomen/),otk:col(/otk|kondicij/),uk:col(/ukupn|final/),okvir:col(/okvir|frame/),mlec:col(/mlečn|mlecn|dairy/),telo:col(/^telo|body|rump/),noge:col(/noge|feet/),vime:col(/vime|udder/)};
 const R=[];for(const r of A.slice(hi+1)){const b=cB>=0?r[cB]:"";if(String(b).trim()==="")continue;const g=uprGrlo(b),d=cD>=0?uprDatum(r[cD]):null,q={};
  p.k.forEach(([kk,,t])=>{const c=M[kk];if(c==null||c<0)return;let v=r[c];if(v===""||v==null)return;if(t==="n"){v=num(String(v));if(v==null||isNaN(v))return}else v=String(v).trim();q[kk]=v});
  if(k==="pj"&&q.uslov!=null)q.uslov=/^n/i.test(q.uslov)?"ne":"da";R.push({b:String(b).trim(),g,d:d||danas(),q,bezD:!d})}
 if(!R.length){alert(p.n+": u tabeli nema redova sa brojem grla.");return}UPR_P={k,f:f.name,R};uprPregled()}catch(e){alert(p.n+": tabela nije pročitana – "+(e&&e.message||e))}}
function uprPregled(){const P=UPR_P;if(!P)return;const p=UPR[P.k],ok=P.R.filter(x=>x.g&&Object.keys(x.q).length),ne=P.R.filter(x=>!x.g),pr=P.R.filter(x=>x.g&&!Object.keys(x.q).length),bezD=P.R.filter(x=>x.bezD).length,moze=!jeDemo()&&unMoze();
 dlg(`${p.n} – provera pre upisa`,`<p style="margin-top:0">Fajl <b>${esc(P.f)}</b>: ${P.R.length} redova. Biće upisano <b>${ok.length}</b>${ne.length?`, nije pronađeno u stadu ${ne.length}`:""}${pr.length?`, bez ocena ${pr.length}`:""}.${bezD?` Kod ${bezD} nema datuma – uzima se današnji.`:""}</p>
 <div class="tsk" style="max-height:50vh"><table class="pkt"><thead><tr><th>Grlo</th><th>Datum</th>${p.k.map(c=>`<th>${c[1]}</th>`).join("")}</tr></thead><tbody>${P.R.map(x=>`<tr${x.g?"":' style="color:#b3001b"'}><td><b>${esc(x.b)}</b>${x.g?"":" (nije u stadu)"}</td><td>${esc(dmy(x.d))}</td>${p.k.map(c=>`<td>${x.q[c[0]]!=null?esc(String(x.q[c[0]]).replace(".",",")):""}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`,
 (moze&&ok.length?`<button class="btn pri" data-act="uprsnimi">💾 Snimi ${ok.length}</button>`:`<small class="zn">${jeDemo()?"Demo: ne snima se.":!ok.length?"Nema šta da se upiše.":"Upis nije dozvoljen."}</small>`)+'<button class="btn" data-act="zat">Zatvori</button>')}
async function uprSnimi(btn){const P=UPR_P;if(!P||jeDemo()||!unMoze())return;const p=UPR[P.k],ok=P.R.filter(x=>x.g&&Object.keys(x.q).length);if(!ok.length)return;btn.disabled=true;btn.textContent="Upisujem…";
 try{const sad=new Date().toISOString();let b=db.batch(),n=0;for(const x of ok){const q={...x.q};const izv=q.ocenjivac||"";
   b.set(db.collection("ghDogadjaji").doc(),{stadoId:SID,grloId:x.g.id,ib:x.g.ib||"",datum:x.d,vrsta:p.v,p:q,izvrsio:izv,komentar:"uvoz iz tabele: "+P.f,ko:ME.mejl,kreirano:sad});if(++n%400===0){await b.commit();b=db.batch()}}
  await b.commit();UPR_P=null;zat();toast(`${p.n}: upisano ${ok.length}`)}catch(e){btn.disabled=false;btn.textContent="💾 Snimi";alert("Upis nije uspeo: "+(e&&e.message||e))}}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest('[data-act="uprtab"],[data-act="uprsnimi"]');if(!t)return;if(t.dataset.act==="uprtab")uprTabela(t.dataset.k);else uprSnimi(t)});
/* pregledi junica iz tabele ulaze u izveštaj „Pregled junica pred VO“ kao procene po datumu */
function uprSesije(){const M={};D.filter(e=>e.vrsta==="pregledj").forEach(e=>{const g=G.find(z=>z.id===e.grloId);if(!g)return;const p=e.p||{},k=e.datum+"|"+(p.ocenjivac||"");
 const s=M[k]=M[k]||{id:"pj-"+k,stadoId:SID,vrsta:"vo",datum:e.datum,ocenjivac:p.ocenjivac||"",napomena:"unos iz tabele",grla:[]};
 const st=g.datumRodjenja?Math.round(razl(e.datum,g.datumRodjenja)/30.4*10)/10:null;s.grla.push({broj:g.ib||g.markica||"",idBroj:g.idBroj||"",starost:st,tezina:p.tezina,visina:p.visina,oc:p.uslov==="ne"?[(r=>/kg|težin|tezin/i.test(r)?"K":/niž|niz|visin/i.test(r)?"V":/zaost/i.test(r)?"Z":/mrša|mrsa/i.test(r)?"M":"N")(String(p.razlog||""))]:[],nap:[p.tezina!=null?p.tezina+" kg":"",p.visina!=null?p.visina+" cm":"",p.razlog||"",p.nap||""].filter(Boolean).join(", "),grloId:g.id})});return Object.values(M)}
