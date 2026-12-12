/* 12.12.2026 Vladimir: na svakom izveštaju (prozor kartice u Poslovnoj bazi) – 🖨 Štampa i ✉ Pošalji mejlom.
   Štampa: sadržaj prozora u novi prozor sa istim stilovima → print (A4, bez dugmadi).
   Mejl: isti sadržaj sa stilovima upisanim u elemente (Gmail ne čita <style> ni SVG) – grafikoni idu kao slike u telu mejla. Šalje se preko Gmail-a (isti nalog kao podsetnici kupcima). */
(function(){
const $=s=>document.querySelector(s),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const naslov=()=>($("#plNaslov")&&$("#plNaslov").textContent.trim())||"Izveštaj";
const danas=()=>new Date().toLocaleDateString("sr-RS");
function okvir(){const b=$("#plB");if(!b)return null;const f=[...b.querySelectorAll("iframe")].find(x=>!x.hidden&&x.offsetParent);return {b,f}}
function cist(c){c.querySelectorAll("[hidden],script,button,select,input,textarea,.no-print").forEach(x=>x.remove());c.querySelectorAll("details").forEach(d=>d.setAttribute("open",""));return c}

function stampa(){const o=okvir();if(!o)return;if(o.f){try{o.f.contentWindow.print();return}catch(e){}}
  const st=[...document.querySelectorAll("style,link[rel=stylesheet]")].map(x=>x.outerHTML).join("");
  const c=cist(o.b.cloneNode(true));const w=window.open("","_blank");if(!w)return alert("Chrome je blokirao novi prozor – dozvolite iskačuće prozore za ovu stranu.");
  w.document.write('<!DOCTYPE html><html lang="sr"><head><meta charset="utf-8"><title>'+esc(naslov())+' – '+danas()+'</title>'+st+
   '<style>@page{size:A4;margin:10mm}html,body{background:#fff!important;margin:0}body{padding:0 4px;-webkit-print-color-adjust:exact;print-color-adjust:exact}.pl-b{overflow:visible!important;max-height:none!important}'+
   'h1.sm{font:700 18px Arial,sans-serif;margin:0 0 8px;color:#111}tr,img,svg{page-break-inside:avoid}</style></head><body><h1 class="sm">Greenlab DOO – '+esc(naslov())+' <span style="font-weight:400;font-size:13px">· '+danas()+'</span></h1><div class="pl-b" id="plB">'+c.innerHTML+'</div>'+
   '<script>window.onload=function(){setTimeout(function(){window.print()},300)}<\/script></body></html>');w.document.close()}

/* stilovi u elemente – za mejl */
const PROPS=["color","background-color","font-weight","font-size","font-style","text-align","white-space","vertical-align","padding-top","padding-right","padding-bottom","padding-left","margin-top","margin-bottom","border-radius","border-collapse"];
function inline(orig,cl){const A=[orig,...orig.querySelectorAll("*")],B=[cl,...cl.querySelectorAll("*")];
  for(let i=0;i<A.length&&i<B.length;i++){const a=A[i],b=B[i];if(a instanceof SVGElement&&a.tagName.toLowerCase()!=="svg")continue;const s=getComputedStyle(a);let t="";
    PROPS.forEach(p=>{const v=s.getPropertyValue(p);if(v&&v!=="normal"&&v!=="0px"&&v!=="rgba(0, 0, 0, 0)"&&v!=="auto")t+=p+":"+v+";"});
    ["top","right","bottom","left"].forEach(k=>{const w=s.getPropertyValue("border-"+k+"-width");if(parseFloat(w)>0&&s.getPropertyValue("border-"+k+"-style")!=="none")t+="border-"+k+":"+w+" "+s.getPropertyValue("border-"+k+"-style")+" "+s.getPropertyValue("border-"+k+"-color")+";"});
    const d=s.display;if(d==="none"){b.setAttribute("data-sm-x","1");continue}
    if(/grid|flex/.test(d)){t+="display:block;";[...b.children].forEach(ch=>ch.setAttribute("data-sm-ib","1"))}else if(d==="inline-block")t+="display:inline-block;";else if(d==="block"&&/^(SPAN|B|SMALL|STRONG|EM|A|LABEL|I)$/.test(b.tagName))t+="display:block;";
    if(b.tagName==="TABLE")t+="border-collapse:collapse;width:100%;";
    b.setAttribute("style",t+(b.getAttribute("data-sm-ib")?"display:inline-block;vertical-align:top;margin:3px;min-width:170px;":""))}
  cl.querySelectorAll("[data-sm-x]").forEach(x=>x.remove())}
function svgPng(svg){return new Promise(res=>{try{const r=svg.getBoundingClientRect(),W=Math.max(300,Math.round(r.width||900)),H=Math.round(W*(svg.viewBox&&svg.viewBox.baseVal&&svg.viewBox.baseVal.width?svg.viewBox.baseVal.height/svg.viewBox.baseVal.width:(r.height||300)/(r.width||900)));
  const k=svg.cloneNode(true);k.setAttribute("xmlns","http://www.w3.org/2000/svg");k.setAttribute("width",W);k.setAttribute("height",H);k.setAttribute("style","font-family:Arial,sans-serif;background:#fff");
  const src="data:image/svg+xml;base64,"+btoa(unescape(encodeURIComponent(new XMLSerializer().serializeToString(k)))),im=new Image();
  im.onload=()=>{const c=document.createElement("canvas");c.width=W*2;c.height=H*2;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);res({w:W,h:H,b64:c.toDataURL("image/png").split(",")[1]})};
  im.onerror=()=>res(null);im.src=src}catch(e){res(null)}})}

async function telo(){const o=okvir();if(!o)return null;if(o.f)return {greska:"Ovaj izveštaj je PDF – koristite 🖨 Štampa → Sačuvaj kao PDF, pa ga pošaljite kao prilog."};
  const c=o.b.cloneNode(true);inline(o.b,c);
  const SO=[...o.b.querySelectorAll("svg")].filter(s=>s.getBoundingClientRect().width>60),SC=[...c.querySelectorAll("svg")].filter((s,i)=>true);
  const slike=[];const svC=[...c.querySelectorAll("svg")],svO=[...o.b.querySelectorAll("svg")];
  for(let i=0;i<svO.length;i++){const so=svO[i],sc=svC[i];if(!sc)continue;if(so.getBoundingClientRect().width<60){sc.remove();continue}const p=await svgPng(so);if(!p){sc.remove();continue}
    const id="g"+i+"@greenlab";slike.push({id,b64:p.b64});const im=document.createElement("img");im.src="cid:"+id;im.width=Math.min(p.w,960);im.setAttribute("style","width:100%;max-width:"+Math.min(p.w,960)+"px;height:auto;display:block");sc.replaceWith(im)}
  cist(c);c.querySelectorAll("details").forEach(d=>{const v=document.createElement("div");v.innerHTML=d.innerHTML;v.setAttribute("style",d.getAttribute("style")||"");d.replaceWith(v)});
  c.querySelectorAll("summary").forEach(s=>{const v=document.createElement("div");v.innerHTML=s.innerHTML;v.setAttribute("style","font-weight:700;margin:6px 0");s.replaceWith(v)});
  const html='<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="font-family:Arial,sans-serif;font-size:13px;color:#111;background:#fff"><h2 style="margin:0 0 8px;font-size:18px;color:#111">Greenlab DOO – '+esc(naslov())+' <span style="font-weight:400;font-size:13px">· '+danas()+'</span></h2>'+c.innerHTML+
   '<p style="margin-top:16px;font-size:12px;color:#111">Izveštaj je napravljen u programu Greenlab App.</p></body></html>';
  return {html,slike}}

const b64=t=>{const u=typeof t==="string"?new TextEncoder().encode(t):t;let x="";for(let i=0;i<u.length;i+=0x8000)x+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(x)};
const lom=s=>s.replace(/.{76}/g,"$&\r\n");
async function mejl(){if(!window.GLDUG||!GLDUG.token)return alert("Slanje mejla nije spremno – osvežite stranu (Ctrl+F5).");
  const zad=localStorage.getItem("glSmTo")||"";let to=prompt("Kome da pošaljem izveštaj „"+naslov()+"“?\n(više adresa odvojite zarezom)",zad);if(to===null)return;to=to.trim();
  const A=to.split(/[,;\s]+/).filter(Boolean);if(!A.length||!A.every(m=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)))return alert("Neispravna mejl adresa.");
  const T=await telo();if(!T)return;if(T.greska)return alert(T.greska);
  if(!confirm("Poslati izveštaj „"+naslov()+"“ na:\n"+A.join("\n")+(T.slike.length?"\n\n(sa "+T.slike.length+" grafikon"+(T.slike.length>1?"a":"om")+")":"")+"?"))return;
  const NL="\r\n",gr="==GL"+Date.now().toString(36);
  let raw="To: "+A.join(", ")+NL+"Subject: =?UTF-8?B?"+b64("Greenlab – "+naslov()+" – "+danas())+"?="+NL+"MIME-Version: 1.0"+NL+"Content-Type: multipart/related; boundary=\""+gr+"\""+NL+NL+
    "--"+gr+NL+"Content-Type: text/html; charset=UTF-8"+NL+"Content-Transfer-Encoding: base64"+NL+NL+lom(b64(T.html))+NL;
  T.slike.forEach(s=>{raw+="--"+gr+NL+"Content-Type: image/png"+NL+"Content-Transfer-Encoding: base64"+NL+"Content-ID: <"+s.id+">"+NL+"Content-Disposition: inline; filename=\"grafikon.png\""+NL+NL+lom(s.b64)+NL});
  raw+="--"+gr+"--";
  const enc=b64(raw).replace(/[+]/g,"-").replace(/[/]/g,"_").replace(/=+$/,"");
  const sl=t=>fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send",{method:"POST",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify({raw:enc})});
  try{let t=await GLDUG.token(false),x=await sl(t);if(x.status===401){t=await GLDUG.token(true);x=await sl(t)}if(!x.ok){let m="";try{m=(await x.json()).error.message}catch(e){}throw new Error(x.status+" "+m)}
    localStorage.setItem("glSmTo",A.join(", "));alert("✓ Izveštaj poslat na "+A.join(", "))}
  catch(e){if(/popup-closed|cancelled-popup/.test(String(e&&e.code)))return;alert("Slanje nije uspelo: "+String(e&&e.message||e).slice(0,200))}}

function dugmad(){const h=$("#plOkvir .pl-h"),x=$("#plX");if(!h||!x||$("#smSt"))return;
  const mk=(id,t,tt,fn)=>{const b=document.createElement("button");b.type="button";b.id=id;b.className="u-b";b.textContent=t;b.title=tt;b.style.cssText="white-space:nowrap;font-weight:700";b.addEventListener("click",fn);h.insertBefore(b,x);return b};
  mk("smSt","🖨 Štampa","Štampaj ovaj izveštaj (ili Sačuvaj kao PDF)",stampa);mk("smMl","✉ Pošalji mejlom","Pošalji ovaj izveštaj mejlom",mejl)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",dugmad);else dugmad();
window.GLSM={stampa,mejl,telo};
})();
