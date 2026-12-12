/* Greenlab · Poslovna baza · 🧾 PDV po kvartalima (12.12.2026, Vladimir)
   Greenlab plaća PDV tromesečno; rok = 15. u mesecu posle kvartala.
   Izlazni PDV = izlazne SEF fakture (bez storniranih/odbijenih), ulazni PDV = ulazne SEF fakture + fiskalni računi,
   PDV na uvoz = stavka „carinski PDV“ sa faktura špeditera (Aktiv 5 / Sistem Šped).
   Uplate PDV-a = izvodi NLB, račun 840-0000714112843 (noćno čitanje → poslovna/pdv).
   Projekcija za tekući kvartal: do danas + prosečan dnevni PDV poslednjih 61 dan × preostali dani kvartala. */
(function(){
"use strict";
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const f0=n=>Math.round(n||0).toLocaleString("sr-Latn-RS");
const dIso=d=>d?String(d).slice(0,10).split("-").reverse().join(".")+".":"";
const BAD=/Storno|Cancel|Reject|Deleted|Mistake/i;
const MES=["jan","feb","mar","apr","maj","jun","jul","avg","sep","okt","nov","dec"];
const P={doc:null,uc:false,god:String(new Date().getFullYear()),uv:{},uvR:new Set()};
const lista=()=>{try{return(window.GLU&&GLU.lista())||[]}catch(e){return[]}};
const getDb=()=>{try{return typeof db!=="undefined"?db:null}catch(e){return null}};
function ucitaj(){if(P.uc)return;P.uc=true;const D=getDb();if(!D)return;D.doc("poslovna/pdv").get().then(x=>{P.doc=x.exists?x.data():null;crtaj()}).catch(()=>{})}
const spediter=d=>d.vrsta==="ulazni"&&/AKTIV\s*5|SISTEM\s*[SŠ]PED/i.test((d.partner||"")+" "+(d.ime||""));
function uvoz(d){if(d.id in P.uv)return P.uv[d.id];if(!P.uvR.has(d.id)){P.uvR.add(d.id);const D=getDb();if(D)D.doc("unosDetalji/"+d.id).get().then(x=>{let v=0;try{const T=x.exists?JSON.parse(x.data().tabela||"null"):null;(T&&T.redovi||[]).forEach(q=>{if(/carinski\s*pdv/i.test(String(q[0])))v+=+q[4]||0})}catch(e){}P.uv[d.id]=v;crtaj()}).catch(()=>{P.uv[d.id]=0})}return 0}
function racun(god){const L=lista().filter(d=>d.status==="ok"&&!BAD.test(d.sefStatus||"")&&(d.valuta||"RSD")==="RSD"&&String(d.datum||"").startsWith(god));
  const M=Array.from({length:12},()=>({iz:0,ul:0,uv:0})),dn={};let fali=0;
  for(const d of L){const m=+String(d.datum).slice(5,7)-1,p=+d.pdv||0,k=String(d.datum).slice(0,10);dn[k]=dn[k]||{iz:0,ul:0,uv:0};
    if(d.vrsta==="izlazni"){M[m].iz+=p;dn[k].iz+=p}
    else if(d.vrsta==="ulazni"||d.vrsta==="fiskalni"){M[m].ul+=p;dn[k].ul+=p;if(spediter(d)){if(!(d.id in P.uv))fali++;const v=uvoz(d);M[m].uv+=v;dn[k].uv+=v}}}
  return {M,dn,fali}}
function kv(god){const {M,dn,fali}=racun(god),dan=new Date().toISOString().slice(0,10),U=(P.doc&&P.doc.uplate||[]).filter(u=>u[2]==="PDV");
  return {fali,Q:[0,1,2,3].map(i=>{const m=M.slice(i*3,i*3+3),s=k=>m.reduce((a,x)=>a+x[k],0),od=god+"-"+String(i*3+1).padStart(2,"0")+"-01",kraj=new Date(Date.UTC(+god,i*3+3,0)).toISOString().slice(0,10);
    const rok=(i===3?(+god+1)+"-01":god+"-"+String(i*3+4).padStart(2,"0"))+"-15",doPl=(i===3?(+god+1)+"-03":god+"-"+String(i*3+6).padStart(2,"0"))+"-01";
    const upl=U.filter(u=>u[0]>kraj&&u[0]<doPl),q={i,od,kraj,rok,iz:s("iz"),ul:s("ul"),uv:s("uv"),M:m,upl,placeno:upl.reduce((a,u)=>a+u[1],0)};q.za=q.iz-q.ul-q.uv;
    q.stanje=dan<od?"buduci":dan<=kraj?"tekuci":"zavrsen";
    if(q.stanje==="tekuci"){const d0=new Date(Date.now()-60*864e5).toISOString().slice(0,10);let r={iz:0,ul:0,uv:0};for(const k in dn)if(k>=d0&&k<=dan){r.iz+=dn[k].iz;r.ul+=dn[k].ul;r.uv+=dn[k].uv}
      const ost=Math.max(0,Math.round((new Date(kraj)-new Date(dan))/864e5));q.ost=ost;q.pr={iz:q.iz+r.iz/61*ost,ul:q.ul+r.ul/61*ost,uv:q.uv+r.uv/61*ost};q.pr.za=q.pr.iz-q.pr.ul-q.pr.uv}
    return q})}}
const CSS=`<style>#plInfo .pdv-t td,#plInfo .pdv-t th{white-space:nowrap;color:#111}#plInfo .pdv-t .r{text-align:right}#plInfo .pdv-t tr.cr td{background:#fdecec}#plInfo .pdv-t tr.tk td{background:#fff7e0}#plInfo .pdv-t tr.pr td{background:#fffbeb;font-style:italic}
#plInfo .pdv-z{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:10px}#plInfo .pdv-z div{border:1.5px solid #ddd;border-left:5px solid #1e3a8a;border-radius:10px;padding:8px 10px;background:#fff;color:#111}
#plInfo .pdv-z span{display:block;font-size:.78rem;color:#111}#plInfo .pdv-z b{display:block;font-size:1.25rem;color:#111}#plInfo .pdv-z small{color:#111;font-size:.74rem}#plInfo .pdv-n{font-size:.8rem;color:#111;margin:6px 0 0}</style>`;
function html(){ucitaj();const god=P.god,{Q,fali}=kv(god),dan=new Date().toISOString().slice(0,10),T=Q.find(q=>q.stanje==="tekuci"),plG=Q.reduce((a,q)=>a+q.placeno,0);
  const imaD=!!P.doc,nepl=imaD?Q.filter(q=>q.stanje==="zavrsen"&&q.rok<dan&&!q.placeno&&q.za>0):[];
  const zag=`<div class="pdv-z">${T?`<div style="border-left-color:#b45309"><span>Q${T.i+1} ${god} – do danas</span><b>${f0(T.za)} din</b><small>izlazni ${f0(T.iz)} − ulazni ${f0(T.ul)} − uvoz ${f0(T.uv)}</small></div>
    <div style="border-left-color:#c8102e"><span>Q${T.i+1} – projekcija do ${dIso(T.kraj)}</span><b>${f0(T.pr.za)} din</b><small>još ${T.ost} dana po proseku poslednja 2 meseca</small></div>
    <div><span>Rok uplate za Q${T.i+1}</span><b>${dIso(T.rok)}</b><small>prijava i uplata do 15. posle kvartala</small></div>`:""}
    <div style="border-left-color:#2e7d32"><span>Uplaćeno PDV ${god}</span><b>${f0(plG)} din</b><small>${P.doc?"iz izvoda do "+dIso(P.doc.izvodiDo):"učitavam izvode…"}</small></div></div>`;
  const upoz=nepl.map(q=>`<div style="border:2px solid #c8102e;background:#fdecec;border-radius:8px;padding:6px 10px;margin-bottom:8px;color:#111"><b>⚠ Q${q.i+1} ${god}: uplata PDV-a nije nađena u izvodima</b> – procena ${f0(q.za)} din, rok je bio ${dIso(q.rok)} Proverite da li je plaćeno sa drugog računa ili kompenzacijom.</div>`).join("");
  const red=q=>{const st=q.stanje==="buduci"?"–":q.stanje==="tekuci"?"u toku":q.placeno?"✓ plaćeno":!imaD?"…":q.rok<dan&&q.za>0?"⚠ nije nađena uplata":q.za>0?"za uplatu do "+dIso(q.rok):"povraćaj";
    const cls=q.stanje==="tekuci"?"tk":imaD&&q.stanje==="zavrsen"&&!q.placeno&&q.rok<dan&&q.za>0?"cr":"";
    return `<tr class="${cls}"><td><b>Q${q.i+1}</b> ${MES[q.i*3]}–${MES[q.i*3+2]}</td><td class="r">${f0(q.iz)}</td><td class="r">${f0(q.ul)}</td><td class="r">${f0(q.uv)}</td><td class="r"><b>${f0(q.za)}</b></td><td class="r">${q.placeno?f0(q.placeno):"–"}</td><td>${q.upl.map(u=>dIso(u[0])).join(", ")||"–"}</td><td class="r">${q.placeno?f0(q.placeno-q.za):"–"}</td><td>${dIso(q.rok)}</td><td><b>${st}</b></td></tr>`+
      (q.pr?`<tr class="pr"><td>Q${q.i+1} projekcija</td><td class="r">${f0(q.pr.iz)}</td><td class="r">${f0(q.pr.ul)}</td><td class="r">${f0(q.pr.uv)}</td><td class="r"><b>${f0(q.pr.za)}</b></td><td></td><td></td><td></td><td>${dIso(q.rok)}</td><td>procena do ${dIso(q.kraj)}</td></tr>`:"")};
  const mes=Q.flatMap(q=>q.M.map((m,k)=>({m,n:q.i*3+k}))).filter(x=>x.m.iz||x.m.ul||x.m.uv);
  const god2=[...new Set(lista().map(d=>String(d.datum||"").slice(0,4)).filter(y=>/^20\d\d$/.test(y)))].sort();
  return CSS+zag+upoz+`<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px"><b style="color:#111">PDV po kvartalima</b><select data-pdv="god" aria-label="Godina">${god2.map(y=>`<option${y===god?" selected":""}>${y}</option>`).join("")}</select></div>
   <div style="overflow-x:auto"><table class="gt pdv-t"><thead><tr><th>Kvartal</th><th class="r">Izlazni PDV</th><th class="r">Ulazni PDV</th><th class="r">PDV uvoz</th><th class="r">Za uplatu</th><th class="r">Plaćeno</th><th>Datum uplate</th><th class="r">Razlika</th><th>Rok</th><th>Stanje</th></tr></thead><tbody>${Q.map(red).join("")}</tbody></table></div>
   <h4 style="margin:12px 0 4px;color:#111">Po mesecima</h4><div style="overflow-x:auto"><table class="gt pdv-t"><thead><tr><th>Mesec</th><th class="r">Izlazni PDV</th><th class="r">Ulazni PDV</th><th class="r">PDV uvoz</th><th class="r">Razlika</th></tr></thead><tbody>${mes.map(x=>`<tr><td>${MES[x.n]} ${god}</td><td class="r">${f0(x.m.iz)}</td><td class="r">${f0(x.m.ul)}</td><td class="r">${f0(x.m.uv)}</td><td class="r"><b>${f0(x.m.iz-x.m.ul-x.m.uv)}</b></td></tr>`).join("")}</tbody></table></div>
   <p class="pdv-n">Procena iz SEF faktura, fiskalnih računa i carinskog PDV-a sa faktura špeditera; uplate iz izvoda (račun 840-0000714112843). Razlika = plaćeno − procena (ulazne van SEF-a, npr. gorivo na fiskalni, nisu sve uvek unete).${fali?" Čitam carinski PDV ("+fali+" faktura)…":""}</p>`}
function crtaj(){const i=$("#plInfo");if(i&&!i.hidden&&i.dataset.k==="pdv")i.innerHTML=html();document.dispatchEvent(new Event("gl-pdv"))}
document.addEventListener("change",e=>{const t=e.target;if(t&&t.dataset&&t.dataset.pdv==="god"){P.god=t.value;crtaj()}});
window.GLPDV={html,crtaj,otvori(){ucitaj()},ploca(){ucitaj();const {Q}=kv(String(new Date().getFullYear())),T=Q.find(q=>q.stanje==="tekuci"),dan=new Date().toISOString().slice(0,10),N=!P.doc?[]:Q.filter(q=>q.stanje==="zavrsen"&&q.rok<dan&&!q.placeno&&q.za>0);
  return {T,N,ok:!!P.doc}}};
})();
