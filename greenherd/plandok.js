/* PLAN PARENJA – CEO DOKUMENT NA VRHU KARTICE (Vladimir 31.12.2026: „ako je ovo plan parenja, predlažem da ovde ide onaj ceo dokument plan parenja, ili varijanta ako ih imamo“).
   Sačuvane varijante iz GreenMate-a (ghIzvestaji, vrsta gm) biraju se dugmetom; ★ je preporuka farme (ghStada.gmPreporuka).
   Kad nema sačuvanih varijanti, prikazuje se trenutni predlog iz GreenMate-a. Ispod ostaje spisak za osemenitelja. */
var PD=null;
async function pdUcitaj(sid){PD={sid,L:null,H:{},sel:PD&&PD.sid===sid?PD.sel:null,otv:PD&&PD.sid===sid?PD.otv:true};
 try{const s=await db.collection("ghIzvestaji").where("stadoId","==",sid).get();if(!PD||PD.sid!==sid)return;
  PD.L=s.docs.map(d=>({id:d.id,...d.data()})).filter(x=>x.vrsta==="gm"&&x.html).sort((a,b)=>(a.var||0)-(b.var||0));PD.L.forEach(x=>{PD.H[x.id]=x.html;delete x.html})}
 catch(e){if(PD&&PD.sid===sid){PD.L=[];PD.err=e.code||e.message}}
 if(TAB==="plan"&&!ED)render()}
function plDok(){if(typeof PLUR!=="undefined"&&PLUR)return"";if(!PD||PD.sid!==SID){pdUcitaj(SID);return`<div class="card nopr"><p class="zn" style="margin:0">Učitava se dokument plana parenja…</p></div>`}
 const st=STADA.find(s=>s.id===SID)||{},L=PD.L||[],prep=st.gmPreporuka;
 if(!PD.sel)PD.sel=(L.find(v=>v.id===prep)||L[L.length-1]||{}).id||"tren";
 const dug=[...L.map(v=>[v.id,(v.id===prep?"★ ":"")+"Var. "+(v.var||"?")+" · "+dmy(v.datum)]),["tren","Trenutni predlog (GreenMate)"]];
 const izb=dug.map(([id,n])=>`<button class="btn sm${PD.sel===id?" pri":""}" onclick="PD.sel='${esc(id)}';render()">${esc(n)}</button>`).join(" ");
 const v=L.find(x=>x.id===PD.sel),opis=v?`${esc(v.naziv||"")}${v.id===prep?" · <b>★ preporuka za farmu</b>":""}${v.ko?" · sačuvao "+esc(v.ko):""}`:"Predlog koji GreenMate sada računa iz podešavanja farme. Da biste ga zapamtili kao varijantu, u GreenMate-u kliknite „💾 Sačuvaj varijantu“.";
 let tel="";if(PD.otv){if(v){tel=`<iframe id="pdF" title="Dokument plana parenja" style="width:100%;height:78vh;border:1px solid #d9d4ca;border-radius:4px;background:#fff"></iframe>`;setTimeout(()=>{const f=$("#pdF");if(f&&f.dataset.id!==v.id){f.dataset.id=v.id;f.srcdoc=pdSkrol(PD.H[v.id]||"")}},0)}
  else{let h="";try{h=typeof gmIzv==="function"?gmIzv():""}catch(e){h=`<p class="err">Predlog nije izračunat (${esc(e.message)}).</p>`}tel=`<div id="pdT" style="max-height:78vh;overflow:auto;border:1px solid #d9d4ca;border-radius:4px;padding:10px 14px;background:#fff">${h||'<p class="zn">GreenMate još nema predlog za ovu farmu.</p>'}</div>`}}
 return`<div class="card"><div class="bar nopr"><h2 style="margin:0">📄 Dokument plana parenja</h2><span class="sp"></span>${PD.otv?`<button class="btn sm" onclick="pdStampa()">🖨 Štampaj dokument</button> `:""}<button class="btn sm" onclick="PD.otv=!PD.otv;render()">${PD.otv?"▲ Sakrij dokument":"▼ Prikaži dokument"}</button></div>
 <div class="nopr" style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 4px">${L.length?"":'<span class="zn" style="align-self:center">Još nema sačuvanih varijanti.</span>'}${izb}</div><p class="zn" style="margin:0 0 8px">${opis}</p>${tel}</div>
 <div class="sek nopr" style="margin:16px 0 6px">Spisak za osemenitelja – plan po grlu</div>`}
function pdStampa(){const v=PD&&(PD.L||[]).find(x=>x.id===PD.sel);let h;
 if(v)h=PD.H[v.id];else{const css=[...document.querySelectorAll("style")].map(x=>x.outerHTML).join("");let t="";try{t=gmIzv()}catch(e){}h=`<!DOCTYPE html><html lang="sr"><head><meta charset="utf-8"><base href="${esc(location.href)}"><title>Plan parenja</title>${css}</head><body>${t}</body></html>`}
 const w=window.open("","_blank");if(!w){toast("Pregledač je blokirao novi prozor");return}w.document.open();w.document.write(h||"");w.document.close();setTimeout(()=>{try{w.focus();w.print()}catch(e){}},600)}
/* 31.12.2026: i u ranije sačuvanim varijantama široka tabela se skroluje levo-desno umesto da ide do ivice */
function pdSkrol(h){const c="<style>@media screen{.izdok table.izt:has(thead th:nth-child(12)){display:block;max-width:100%;overflow-x:auto;padding-bottom:4px}.izdok table.izt:has(thead th:nth-child(12)) :is(td,th){white-space:nowrap!important;font-size:.8rem!important;padding:4px 6px!important}.izdok table.izt:has(thead th:nth-child(12)) td:first-child{white-space:normal!important;min-width:170px}}</style>";return h.includes("</head>")?h.replace("</head>",c+"</head>"):c+h}
