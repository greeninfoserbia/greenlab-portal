/* ===== Interni chat „Tim“ – 10.12.2026 (Vladimir: predlog od 8.12.2026, tekst + fotografije, admin može da pregleda privatne) =====
   timPoruke/{auto}: {raz:"tim" | "p:Ime1|Ime2", od, tekst, slika (id u timSlike), t (ms), vreme}
   timSlike/{id}: {d: dataURL (jpeg, najviše 1280px), t}
   timCitao/{ime}: {[raz]: t poslednje pročitane}
   Klijenti ovo ne vide (posebne kolekcije, kartica samo u Kretanju robe). */
(function(){
const TIM_DANA=90;
let timUn=null,timCUn=null,timPrvi=true;
S.timL=S.timL||[];S.timCit=S.timCit||{};S.timImg=S.timImg||{};
const tE=s=>esc(String(s??""));
const timRazId=(a,b)=>"p:"+[a,b].sort((x,y)=>x.localeCompare(y,"sr")).join("|");
const timClanovi=r=>r==="tim"?null:r.slice(2).split("|");
const timVidi=r=>r==="tim"||(timClanovi(r)||[]).includes(S.me)||!!S.admin;
const timNaziv=r=>{if(r==="tim")return"Greenlab tim";const c=timClanovi(r)||[];return c.includes(S.me)?(c.find(x=>x!==S.me)||S.me):c.join(" ↔ ")};
const timVr=t=>{const d=new Date(t),n=new Date();const hm=d.toLocaleTimeString("sr-Latn-RS",{hour:"2-digit",minute:"2-digit"});if(d.toDateString()===n.toDateString())return hm;const j=new Date(n);j.setDate(n.getDate()-1);if(d.toDateString()===j.toDateString())return"juče "+hm;return d.toLocaleDateString("sr-Latn-RS",{day:"numeric",month:"numeric"})+" "+hm};
const timDan=t=>new Date(t).toLocaleDateString("sr-Latn-RS",{weekday:"long",day:"numeric",month:"long"});
/* 10.12.2026: članovi iz kartice Komercijalisti (aktivni), imenom kako ga program koristi (isto kao meIzPrijave) – bez duplikata */
const timClanSpisak=()=>{const K=S.kom||[],lw=x=>String(x||"").trim().toLowerCase(),L=(S.komList||[]).filter(x=>x&&x.aktivan!==false&&(x.ime||x.prezime)).map(z=>K.find(n=>lw(n)===lw(z.ime))||K.find(n=>lw(n)===lw(kmIme(z)))||String(z.ime||kmIme(z)).trim());
  const V=new Map();(L.length?L:K).filter(Boolean).forEach(n=>{const k=lw(n).replace(/\s+/g,"");if(!V.has(k))V.set(k,n)});return[...V.values()].filter(n=>lw(n)!==lw(S.me)).sort((a,b)=>a.localeCompare(b,"sr"))};
function timNeproc(r){const c=num(S.timCit[r]);return S.timL.filter(m=>m.raz===r&&m.od!==S.me&&num(m.t)>c).length}
function timRazgovori(){const R={tim:{raz:"tim",posl:null}};S.timL.forEach(m=>{if(!timVidi(m.raz))return;R[m.raz]=R[m.raz]||{raz:m.raz};R[m.raz].posl=m});
  if(S.timK&&!R[S.timK]&&timVidi(S.timK))R[S.timK]={raz:S.timK,posl:null};return Object.values(R)}
function timBedz(){try{const n=timRazgovori().filter(x=>x.raz==="tim"||(timClanovi(x.raz)||[]).includes(S.me)).reduce((a,x)=>a+timNeproc(x.raz),0),b=document.getElementById("nbTim");if(b){b.hidden=!n;b.textContent=n}}catch(e){}}
window.timStart=function(){if(timUn||!(typeof db!=="undefined")||!S.me)return;
  const od=Date.now()-TIM_DANA*864e5;
  timUn=db.collection("timPoruke").where("t",">=",od).orderBy("t").onSnapshot(q=>{const pre=new Set(S.timL.map(m=>m.id));S.timL=q.docs.map(d=>({id:d.id,...d.data()}));
    if(!timPrvi){const nove=S.timL.filter(m=>!pre.has(m.id)&&m.od!==S.me&&(m.raz==="tim"||(timClanovi(m.raz)||[]).includes(S.me)));const x=nove[nove.length-1];
      if(x&&!(S.tab==="tim"&&S.timK===x.raz))toast("💬 Tim · "+(x.raz==="tim"?"":"privatno · ")+x.od+": "+(x.tekst||"📷 fotografija").slice(0,80))}
    timPrvi=false;timBedz();if(S.tab==="tim"&&!document.activeElement?.matches?.("#timTx"))render();else if(S.tab==="tim")timNitOsvezi()},e=>{console.warn("timPoruke",e);S.timGreska=e.code||e.message;if(S.tab==="tim")render()});
  timCUn=db.doc("timCitao/"+S.me).onSnapshot(s=>{S.timCit=s.exists?s.data():{};timBedz()},e=>console.warn("timCitao",e))};
function timProcitano(r){const L=S.timL.filter(m=>m.raz===r);const t=L.length?num(L[L.length-1].t):0;if(!t||num(S.timCit[r])>=t)return;if(!(r==="tim"||(timClanovi(r)||[]).includes(S.me)))return;
  S.timCit[r]=t;timBedz();db.doc("timCitao/"+S.me).set({[r]:t},{merge:true}).catch(e=>console.warn(e))}
function timNitHtml(r){const L=S.timL.filter(m=>m.raz===r);if(!L.length)return'<div class="tim-pr">Još nema poruka. Napiši prvu.</div>';let h="",dan="";
  L.forEach(m=>{const d=new Date(num(m.t)).toDateString();if(d!==dan){dan=d;h+='<div class="tim-dan">'+tE(timDan(num(m.t)))+'</div>'}const ja=m.od===S.me;
    h+='<div class="tim-m'+(ja?' ja':'')+'">'+(ja?'':'<i>'+tE(m.od)+'</i>')+(m.tekst?'<span>'+tE(m.tekst).replace(/\n/g,"<br>")+'</span>':'')+(m.slika?'<img class="tim-sl" data-tims="'+tE(m.slika)+'" alt="fotografija" src="'+(S.timImg[m.slika]||"")+'">':'')
      +'<small>'+tE(timVr(num(m.t)))+(S.admin?' <a href="#" data-timdel="'+tE(m.id)+'" title="Obriši poruku">×</a>':'')+'</small></div>'});return h}
function timSlikeUcitaj(){document.querySelectorAll("img[data-tims]").forEach(im=>{const id=im.dataset.tims;if(S.timImg[id]){if(!im.src||im.src===location.href)im.src=S.timImg[id];return}if(S.timImg[id]===0)return;S.timImg[id]=0;
  db.doc("timSlike/"+id).get().then(s=>{if(s.exists){S.timImg[id]=s.data().d;document.querySelectorAll('img[data-tims="'+id+'"]').forEach(x=>x.src=S.timImg[id])}}).catch(e=>{console.warn(e);delete S.timImg[id]})})}
function timNitOsvezi(){const w=document.getElementById("timW");if(!w||!S.timK)return;const dole=w.scrollHeight-w.scrollTop-w.clientHeight<60;w.innerHTML=timNitHtml(S.timK);timSlikeUcitaj();if(dole)w.scrollTop=w.scrollHeight;timProcitano(S.timK)}
window.renderTim=function(){if(!S.me){$("#main").innerHTML='<div class="sec"><h3>Tim</h3><p class="note">Prvo izaberi svoje ime.</p></div>';return}timStart();
  const R=timRazgovori().sort((a,b)=>(a.raz==="tim"?-1:b.raz==="tim"?1:0)||num(b.posl?.t)-num(a.posl?.t)),k=S.timK&&timVidi(S.timK)?S.timK:"";
  const moj=x=>x.raz==="tim"||(timClanovi(x.raz)||[]).includes(S.me);
  const li=x=>{const n=moj(x)?timNeproc(x.raz):0,p=x.posl;return'<button type="button" class="tim-li'+(x.raz===k?' akt':'')+'" data-timk="'+tE(x.raz)+'"><span class="tim-av'+(x.raz==="tim"?' g':'')+'">'+tE(x.raz==="tim"?"GL":timNaziv(x.raz).split(/\s+/).map(w=>w[0]).join("").slice(0,2).toUpperCase())+'</span><span class="tim-t"><b>'+tE(timNaziv(x.raz))+(moj(x)?'':' <small class="tim-pg">👁 pregled</small>')+'</b><small>'+tE(p?((p.od===S.me?"Ti: ":(x.raz==="tim"?p.od+": ":""))+(p.tekst||"📷 fotografija")):"")+'</small></span><span class="tim-v">'+tE(p?timVr(num(p.t)):"")+(n?'<i class="tim-br">'+n+'</i>':'')+'</span></button>'};
  const G=R.filter(x=>x.raz==="tim"),P=R.filter(x=>x.raz!=="tim"&&moj(x)),A=R.filter(x=>x.raz!=="tim"&&!moj(x));
  let h='<div class="tim-w'+(k?' otv':'')+'"><div class="tim-zag"><b>Tim</b><small>interno · samo zaposleni</small></div><div class="tim-oz">INTERNO – VIDE SAMO ZAPOSLENI</div>'
   +(S.timGreska?'<p class="tim-gr">Baza ne dozvoljava interni chat ('+tE(S.timGreska)+'). Javi Claude-u.</p>':'')
   +'<div class="tim-tela"><div class="tim-lista"><div class="tim-sek">Grupa</div>'+G.map(li).join("")+'<div class="tim-sek">Privatno</div>'+(P.length?P.map(li).join(""):'<p class="note" style="margin:4px 12px">Još nema privatnih razgovora.</p>')
   +'<select id="timNovi" aria-label="Novi privatni razgovor"><option value="">+ Novi privatni razgovor…</option>'+timClanSpisak().map(n=>'<option>'+tE(n)+'</option>').join("")+'</select>'
   +(A.length?'<div class="tim-sek">Privatni razgovori drugih (samo administrator)</div>'+A.map(li).join(""):'')+'</div><div class="tim-nit">';
  if(k){const c=timClanovi(k),moj2=k==="tim"||(c||[]).includes(S.me);
    h+='<div class="tim-nzag"><button type="button" class="btn sitno" data-timk="">‹</button><span><b>'+tE(timNaziv(k))+'</b><small>'+(k==="tim"?'grupa · svi zaposleni':moj2?'privatno · administrator može da pregleda':'pregled privatnog razgovora: '+tE(c.join(" i ")))+'</small></span></div>'
     +'<div class="tim-msgs" id="timW">'+timNitHtml(k)+'</div>'
     +(moj2?'<div class="tim-unos"><label class="tim-foto" title="Pošalji fotografiju">📷<input type="file" id="timFoto" accept="image/*" hidden></label><textarea id="timTx" rows="1" maxlength="2000" placeholder="'+(k==="tim"?'Poruka timu…':'Poruka…')+'">'+tE(S.timTxt||"")+'</textarea><button type="button" class="tim-sal" data-timsend="1" title="Pošalji">➤</button></div>':'<p class="note" style="margin:8px">Samo pregled – ne možeš da pišeš u tuđem privatnom razgovoru.</p>')}
  else h+='<div class="tim-prazno">Izaberi razgovor levo.</div>';
  h+='</div></div></div>';$("#main").innerHTML=h;
  const w=document.getElementById("timW");if(w){w.scrollTop=w.scrollHeight;timSlikeUcitaj();setTimeout(()=>{w.scrollTop=w.scrollHeight},300)}if(k)timProcitano(k);
  const t=document.getElementById("timTx");if(t&&S.timFok){t.focus();t.setSelectionRange(t.value.length,t.value.length)}};
async function timPosalji(slikaId){const r=S.timK;if(!r)return;const t=document.getElementById("timTx"),tx=String(t?.value||"").trim();if(!tx&&!slikaId){t?.focus();return}
  const o={raz:r,od:S.me,tekst:tx.slice(0,2000),t:Date.now(),vreme:firebase.firestore.FieldValue.serverTimestamp()};if(slikaId)o.slika=slikaId;
  if(!(await write(db.collection("timPoruke").doc(),o)))return;if(tx){S.timTxt="";if(t)t.value=""}}
function timSmanji(f){return new Promise((ok,ne)=>{const im=new Image(),u=URL.createObjectURL(f);im.onload=()=>{const M=1280,s=Math.min(1,M/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);let q=.72,d=c.toDataURL("image/jpeg",q);while(d.length>700000&&q>.3){q-=.12;d=c.toDataURL("image/jpeg",q)}ok(d)};im.onerror=()=>{URL.revokeObjectURL(u);ne(new Error("Fotografija se ne može otvoriti"))};im.src=u})}
async function timFoto(f){if(!f||!S.timK)return;try{toast("Šaljem fotografiju…");const d=await timSmanji(f),ref=db.collection("timSlike").doc();if(!(await write(ref,{d,t:Date.now(),od:S.me})))return;S.timImg[ref.id]=d;await timPosalji(ref.id)}catch(e){toast("Fotografija nije poslata: "+(e.message||e))}}
document.addEventListener("click",e=>{const a=e.target.closest("[data-timk]");if(a){e.preventDefault();S.timK=a.dataset.timk;S.timTxt="";render();return}
  if(e.target.closest("[data-timsend]")){e.preventDefault();timPosalji();return}
  const d=e.target.closest("[data-timdel]");if(d){e.preventDefault();if(S.admin&&confirm("Obrisati ovu poruku?"))db.doc("timPoruke/"+d.dataset.timdel).delete().catch(x=>toast("Greška: "+x.message));return}
  const im=e.target.closest("img.tim-sl");if(im&&im.src){const o=document.createElement("div");o.className="tim-uvec";o.innerHTML='<img src="'+im.src+'" alt="">';o.onclick=()=>o.remove();document.body.appendChild(o)}},true);
document.addEventListener("change",e=>{if(e.target.id==="timNovi"&&e.target.value){S.timK=timRazId(S.me,e.target.value);render()}if(e.target.id==="timFoto"&&e.target.files?.[0]){timFoto(e.target.files[0]);e.target.value=""}});
document.addEventListener("input",e=>{if(e.target.id==="timTx"){S.timTxt=e.target.value;e.target.style.height="auto";e.target.style.height=Math.min(120,e.target.scrollHeight)+"px"}});
document.addEventListener("focusin",e=>{if(e.target.id==="timTx")S.timFok=true});
document.addEventListener("focusout",e=>{if(e.target.id==="timTx")setTimeout(()=>{if(document.activeElement?.id!=="timTx")S.timFok=false},50)});
document.addEventListener("keydown",e=>{if(e.target.id==="timTx"&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();timPosalji()}});
/* pokretanje: čim je poznato ime korisnika (za crveni broj i obaveštenja i kad kartica nije otvorena) */
setInterval(()=>{if(!timUn&&(typeof db!=="undefined")&&S.me&&firebase.auth?.().currentUser)timStart()},3000);
const st=document.createElement("style");st.textContent=`
.tim-w{max-width:1100px;margin:0 auto;background:#fff;border:1.5px solid #1c1c1c;border-radius:16px;overflow:hidden;display:flex;flex-direction:column;height:calc(100vh - 190px);min-height:420px}
.tim-zag{background:#111;color:#fff;padding:10px 14px;display:flex;align-items:baseline;gap:10px}.tim-zag b{font-size:1.1rem}.tim-zag small{opacity:.8}
.tim-oz{background:#c8102e;color:#fff;font-size:.7rem;font-weight:700;letter-spacing:.06em;text-align:center;padding:4px}
.tim-gr{background:#fef2f2;color:#991b1b;margin:0;padding:8px 12px;font-weight:600}
.tim-tela{flex:1;display:grid;grid-template-columns:320px 1fr;min-height:0}
.tim-lista{border-right:1px solid #e5e5e2;overflow-y:auto;background:#fafaf8}
.tim-sek{font-size:.68rem;font-weight:700;letter-spacing:.1em;color:#888;padding:10px 14px 4px;text-transform:uppercase}
.tim-li{display:flex;gap:10px;align-items:center;width:100%;padding:10px 14px;border:0;border-bottom:1px solid #ececea;background:#fff;text-align:left;cursor:pointer;font:inherit}
.tim-li.akt{background:#eef2ff}.tim-li:hover{background:#f3f4f6}
.tim-av{width:38px;height:38px;border-radius:50%;background:#111;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;flex:none;font-size:.85rem}.tim-av.g{background:#c8102e}
.tim-t{flex:1;min-width:0}.tim-t b{display:block;font-size:.92rem}.tim-t small{display:block;font-size:.78rem;color:#666;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tim-pg{color:#1d4ed8!important;display:inline!important;font-weight:400}
.tim-v{font-size:.7rem;color:#888;text-align:right;display:grid;justify-items:end;gap:3px}
.tim-br{background:#c8102e;color:#fff;border-radius:10px;font-size:.7rem;font-weight:700;padding:1px 7px;font-style:normal}
#timNovi{margin:10px 14px;width:calc(100% - 28px);border:1.5px dashed #999;border-radius:10px;padding:8px;background:#fff}
.tim-nit{display:flex;flex-direction:column;min-height:0;background:#f6f6f4}
.tim-nzag{display:flex;gap:10px;align-items:center;padding:8px 12px;background:#fff;border-bottom:1px solid #e5e5e2}.tim-nzag b{display:block}.tim-nzag small{color:#666;font-size:.75rem}
.tim-nzag .btn{display:none}
.tim-msgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:7px}
.tim-m{max-width:75%;align-self:flex-start;padding:7px 10px;border-radius:12px;font-size:.92rem;line-height:1.35;background:#fff;border:1px solid #e3e3e0;word-wrap:break-word}
.tim-m i{display:block;font-style:normal;font-size:.7rem;color:#c8102e;margin-bottom:2px;font-weight:700}
.tim-m small{display:block;text-align:right;font-size:.66rem;color:#999;margin-top:2px}.tim-m small a{color:#c8102e;text-decoration:none;font-weight:700;margin-left:6px}
.tim-m.ja{align-self:flex-end;background:#111;color:#fff;border-color:#111}.tim-m.ja small{color:#bbb}
.tim-sl{display:block;max-width:240px;max-height:240px;border-radius:8px;margin-top:4px;cursor:zoom-in;background:#ddd;min-width:80px;min-height:60px}
.tim-dan{align-self:center;font-size:.7rem;color:#777;background:#e9e9e6;border-radius:8px;padding:2px 10px}
.tim-pr,.tim-prazno{margin:auto;color:#888}
.tim-unos{display:flex;gap:6px;padding:8px;border-top:1px solid #ddd;background:#fff;align-items:flex-end}
.tim-unos textarea{flex:1;border:1.5px solid #bbb;border-radius:18px;padding:8px 12px;font:inherit;resize:none;min-height:38px}
.tim-foto{width:38px;height:38px;border-radius:50%;background:#f1f1ef;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:1.1rem;flex:none}
.tim-sal{width:38px;height:38px;border-radius:50%;background:#111;color:#fff;border:0;font-size:1rem;cursor:pointer;flex:none}
.tim-uvec{position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:9999;display:flex;align-items:center;justify-content:center;cursor:zoom-out}.tim-uvec img{max-width:95vw;max-height:95vh}
@media (max-width:760px){.tim-w{height:calc(100vh - 150px);border-radius:10px}.tim-tela{grid-template-columns:1fr}.tim-w.otv .tim-lista{display:none}.tim-w:not(.otv) .tim-nit{display:none}.tim-nzag .btn{display:inline-block}}`;
document.head.appendChild(st);
})();
