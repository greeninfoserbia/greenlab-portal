/* Greenlab App · Kretanje robe · kartica Lager: „Lager robe“ (8.12.2026)
   Svi artikli iz cenovnika po kategorijama, sa poljem za novo stanje i datumom stanja.
   „Ubaci lager listu“ (Excel/PDF iz knjigovodstva) sama popuni polja; isti fajl se upisuje i u
   Poslovnu bazu (Unos podataka) i čuva u C:\GREENLAB APP\14 LAGER LISTA – ne unosi se dva puta.
   Upis ide u postojeću kolekciju „zalihe“ (isto kao „Upiši lager“), pa sve ostalo radi kao do sada. */
(function(){
"use strict";
const L={unos:{},od:"",otv:{},nenadj:[],izvor:"",alias:null,radi:""};
const K=s=>window.GLC?GLC.nazivKljuc(s):String(s||"").toUpperCase();

function stanje(n){const z=zalihaInfo(n);return z&&z.kol!==null?z.kol-z.prod:null}
function html(){if(!S.admin)return"";if(!L.od)L.od=danas();
  const n=Object.keys(L.unos).length;
  const grupe=PR_GRUPE.map(g=>{const A=prArt(g);if(!A.length)return"";const un=A.filter(a=>a.naziv in L.unos).length,up=A.filter(a=>stanje(a.naziv)!==null).length;
    return `<details class="lgr-g"${L.otv[g]||un?" open":""} data-lgr-g="${esc(g)}"><summary><b>${esc(g)}</b> <small>${A.length} art.${up?" · lager upisan za "+up:""}${un?" · <b style=\"color:var(--warn)\">novo: "+un+"</b>":""}</small></summary>
      <div style="overflow-x:auto"><table><thead><tr><th>Artikal</th><th class="n">Stanje sada</th><th class="n" style="width:120px">Novo stanje</th></tr></thead><tbody>${A.map(a=>{const s=stanje(a.naziv),z=S.zalihe[a.naziv],u=L.unos[a.naziv];
        return `<tr${u!==undefined?' class="lgr-nov"':""}><td>${esc(a.naziv)}${z&&z.od?`<br><span class="note">od ${esc(fmtD(z.od))}</span>`:""}</td><td class="n">${s===null?"–":"<b>"+s+"</b>"}</td><td class="n"><input class="lgr-in" data-lgr-a="${esc(a.naziv)}" inputmode="decimal" value="${u!==undefined?esc(String(u).replace(".",",")):""}" placeholder="${s===null?"":s}" aria-label="Novo stanje ${esc(a.naziv)}"></td></tr>`}).join("")}</tbody></table></div></details>`}).join("");
  return `<style>.lgr-g{border:1px solid var(--line,#e5e5e3);border-radius:10px;margin:6px 0;padding:4px 10px;background:#fff}.lgr-g summary{cursor:pointer;padding:6px 0}.lgr-in{width:100px;font:inherit;padding:6px 8px;border:1.5px solid #c8cfc6;border-radius:8px;text-align:right}
   tr.lgr-nov td{background:#fff8e1}.lgr-top{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;margin-bottom:8px}.lgr-top label{display:grid;gap:3px;font-size:.82rem;font-weight:600}.lgr-top input[type=date]{font:inherit;padding:7px 9px;border:1.5px solid #c8cfc6;border-radius:8px}
   .lgr-nn{background:#fff3cd;border-radius:9px;padding:8px 12px;margin:8px 0;font-size:.9rem}.lgr-nn select{font:inherit;font-size:.85rem;max-width:260px}</style>
  <div class="sec"><h3>Unos lagera robe <small>svi artikli po kategorijama · upiši novo stanje ili ubaci lager listu iz knjigovodstva</small></h3>
   <div class="lgr-top"><label>Stanje na dan<input type="date" id="lgrOd" value="${esc(L.od)}"></label>
    <label class="btn" style="cursor:pointer">📄 Ubaci lager listu (Excel / PDF)<input type="file" id="lgrFajl" accept=".xlsx,.xls,.csv,.ods,.pdf" hidden></label>
    <button class="btn" data-lgr="poslovna">⤵ Poslednja lager lista iz Poslovne baze</button></div>
   ${L.radi?`<p class="note"><b>${esc(L.radi)}</b></p>`:""}
   ${L.izvor?`<p class="note" style="margin:4px 0">Popunjeno iz: <b>${esc(L.izvor)}</b> – proverite žuta polja pa pritisnite „Sačuvaj“.</p>`:""}
   ${L.nenadj.length?`<div class="lgr-nn"><b>Nisu pronađeni u cenovniku (${L.nenadj.length}):</b> izaberite artikal – program pamti za sledeći put, ili ostavite prazno (preskače se).
     <table style="margin-top:6px"><tbody>${L.nenadj.slice(0,60).map((r,i)=>`<tr><td>${esc(r.naziv)}</td><td class="n">${esc(r.kol)}</td><td><select data-lgr-nn="${i}"><option value="">– preskoči –</option>${PR_GRUPE.map(g=>`<optgroup label="${esc(g)}">${prArt(g).map(a=>`<option>${esc(a.naziv)}</option>`).join("")}</optgroup>`).join("")}</select></td></tr>`).join("")}</tbody></table>${L.nenadj.length>60?`<p class="note">… i još ${L.nenadj.length-60}</p>`:""}</div>`:""}
   ${grupe||'<p class="note">Cenovnik je prazan.</p>'}
   <div class="lgr-top" style="margin-top:10px"><button class="btn pri" data-lgr="sacuvaj"${n?"":" disabled"}>✔ Sačuvaj novo stanje${n?" ("+n+")":""}</button>${n?'<button class="btn" data-lgr="ponisti">Poništi unete</button>':""}</div>
   <p class="note" style="margin:0">Novo stanje važi od izabranog dana: program od tada oduzima sve što je isporučeno. Rezervacije ostaju. Prazno polje = ne menja se.</p></div>`}

async function aliasi(){if(L.alias)return L.alias;try{const s=await db.doc("lagerAlias/mapa").get();L.alias=s.exists?JSON.parse(s.data().json||"{}"):{}}catch(e){L.alias={}}return L.alias}
async function popuni(T,izvor){const A=S.art.filter(a=>a.aktivan!==false),al=await aliasi();const U=T.uloge;
  if(!("kolicina" in U)){toast("U tabeli nije pronađena kolona sa količinom/stanjem.");return}
  const ix=U.naziv!=null?U.naziv:U.sifra;if(ix==null){toast("U tabeli nije pronađena kolona sa nazivom artikla.");return}
  const mapa={};A.forEach(a=>mapa[K(a.naziv)]=a.naziv);const nn=[];let n=0;const sab={};
  T.redovi.forEach(r=>{if(GLC.jeZbirRed(r,U))return;const naz=String(r[ix]??"").trim();const kol=GLC.broj(r[U.kolicina]);if(!naz||kol===null)return;
    const k=K(naz);let a=mapa[k]||al[k];
    if(!a){const c=A.filter(x=>{const kx=K(x.naziv);return kx.length>3&&(k.includes(kx)||kx.includes(k))});if(c.length===1)a=c[0].naziv}
    if(a&&mapa[K(a)]){sab[a]=(sab[a]||0)+kol}else nn.push({naziv:naz,kol,k})});
  Object.entries(sab).forEach(([a,kol])=>{L.unos[a]=Math.round(kol*1000)/1000;n++});
  L.nenadj=nn;L.izvor=izvor;PR_GRUPE.forEach(g=>{if(prArt(g).some(a=>a.naziv in L.unos))L.otv[g]=true});
  toast("Popunjeno "+n+" artikala"+(nn.length?" · "+nn.length+" nije pronađeno":""))}

async function izFajla(f){if(!window.GLC){toast("Čitač fajlova nije učitan.");return}
  L.radi="Čitam "+f.name+"…";render();
  try{const rez=await GLC.obradi(f,p=>{L.radi=p;const e=document.querySelector(".lgr-top+p b");if(e)e.textContent=p},"lager");
    if(!rez.tabela){L.radi="";render();toast("U fajlu nije pronađena tabela lagera. "+(rez.razlog||""));return}
    const pd=rez.polja.period;if(pd&&(pd.do||pd.od))L.od=pd.do||pd.od;
    /* isti fajl i u Poslovnu bazu (samo jednom) */
    let dup=null;try{const q=await db.collection("unos").where("hash","==",rez.hash).limit(1).get();dup=q.docs[0]||null}catch(e){}
    if(!dup){try{await GLC.upisi(db,firebase.auth().currentUser?.email||S.me||"",rez,"ok",toast)}catch(e){console.warn(e)}}
    L.radi="";await popuni(rez.tabela,f.name+(pd&&pd.do?" (stanje "+fmtD(pd.do)+")":""))}
  catch(e){L.radi="";toast("Fajl nije pročitan: "+(e.message||e))}render()}
async function izPoslovne(){L.radi="Tražim poslednju lager listu…";render();
  try{const q=await db.collection("unos").where("vrsta","==","lager").get();const D=q.docs.map(d=>({id:d.id,...d.data()})).filter(d=>d.status==="ok").sort((a,b)=>String(b.datum||"").localeCompare(String(a.datum||""))||(b.vreme||0)-(a.vreme||0));
    if(!D.length){L.radi="";render();toast("U Poslovnoj bazi još nema lager liste.");return}
    const d=D[0];const s=await db.doc("unosDetalji/"+d.id).get();const T=s.exists&&s.data().tabela?JSON.parse(s.data().tabela):null;
    if(!T){L.radi="";render();toast("Lager lista nema tabelu.");return}
    if(d.datum)L.od=d.datum;L.radi="";await popuni(T,d.ime+(d.datum?" (stanje "+fmtD(d.datum)+")":""))}
  catch(e){L.radi="";toast("Nije pročitano: "+(e.code||e.message))}render()}
async function sacuvaj(){const E=Object.entries(L.unos);if(!E.length)return;const od=L.od||danas();
  if(!confirm("Upisati novo stanje za "+E.length+" artikala, na dan "+fmtD(od)+"?"))return;let ok=0;
  for(const [a,kol] of E){const z=S.zalihe[a];if(await write(db.doc("zalihe/"+(z&&z.id||slug(a))),{rezervacije:z?.rezervacije||[],bik:a,kolicina:kol,od,napomena:L.izvor?"lager lista: "+L.izvor:"",uneo:S.me||"",izmenjeno:new Date().toISOString()}))ok++}
  L.unos={};L.nenadj=[];L.izvor="";toast("Lager upisan: "+ok+" artikala");render()}

document.addEventListener("click",e=>{const b=e.target.closest("[data-lgr]");if(!b)return;const a=b.dataset.lgr;
  if(a==="sacuvaj")sacuvaj();else if(a==="ponisti"){L.unos={};L.nenadj=[];L.izvor="";render()}else if(a==="poslovna")izPoslovne()});
document.addEventListener("change",async e=>{const t=e.target;
  if(t.id==="lgrFajl"){const f=t.files[0];t.value="";if(f)izFajla(f);return}
  if(t.id==="lgrOd"){L.od=t.value||danas();return}
  if(t.dataset&&t.dataset.lgrNn!=null){const r=L.nenadj[+t.dataset.lgrNn];if(!r||!t.value)return;
    L.unos[t.value]=Math.round(((L.unos[t.value]||0)+r.kol)*1000)/1000;const al=await aliasi();al[r.k]=t.value;
    try{await db.doc("lagerAlias/mapa").set({json:JSON.stringify(al),izmenjeno:Date.now()})}catch(x){}
    L.nenadj.splice(+t.dataset.lgrNn,1);render();return}});
document.addEventListener("input",e=>{const t=e.target;if(!t.dataset||t.dataset.lgrA==null)return;const v=t.value.trim();
  if(v==="")delete L.unos[t.dataset.lgrA];else{const n=window.GLC?GLC.broj(v):parseFloat(v.replace(",","."));if(n!==null&&!isNaN(n))L.unos[t.dataset.lgrA]=n}
  t.closest("tr")?.classList.toggle("lgr-nov",t.dataset.lgrA in L.unos);const sb=document.querySelector('[data-lgr="sacuvaj"]');if(sb){const n=Object.keys(L.unos).length;sb.disabled=!n;sb.textContent="✔ Sačuvaj novo stanje"+(n?" ("+n+")":"")}});
document.addEventListener("toggle",e=>{const d=e.target;if(d.dataset&&d.dataset.lgrG)L.otv[d.dataset.lgrG]=d.open},true);
window.LGR={html};
})();
