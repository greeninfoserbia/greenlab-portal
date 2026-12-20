/* KONTROLA SRODSTVA PRI OSEMENJAVANJU (Vladimir, 20.12.2026): ukrštanje u srodstvu do zadatog kolena ne može da se upiše.
   Koleno se broji od krave i od bika: I = roditelji, II = babe i dede, III = prababe i pradede …
   Granica 3 = srodstvo III–III i svako jednako blisko ili bliže (npr. II–IV, isti zbir kolena, isti procenat).
   Podrazumevana granica je parametar stada (inbK), a menja se izborom uz upis; ne može ispod 3. */
const INB_R=["0","I","II","III","IV","V"],inbVO=v=>v==="vo"||v==="pripust";
const inbGr=k=>Math.min(5,Math.max(3,Math.round(+k)||Math.round(+par().inbK)||3));
const inbPar=z=>z.s===0?"bik je predak krave ("+INB_R[z.d]+" koleno)":z.d===0?"krava je predak bika ("+INB_R[z.s]+" koleno)":INB_R[z.d]+"–"+INB_R[z.s]+" koleno";
/* koliko je predaka poznato do kolena K (do 3. kolena ih je 14) */
const inbZna=(n,K)=>{const T=drvo(n,{},K);return Object.entries(T).filter(([p,v])=>p&&v&&!pseudo(v)).length};
/* {f, L:[zajednički preci, najbliži prvi], blok:[oni unutar granice], nema:"šta nedostaje u rodoslovu"} */
function inbProv(g,bik,k){const r=inbriding(g,bik)||{f:0,put:[]},K=inbGr(k),L=r.put.slice().sort((a,b)=>a.s+a.d-b.s-b.d),uk=2**(K+1)-2,zn=inbZna(g.ib,K),zb=inbZna(bik,K);
 return{f:r.f,txt:fTxt(r),K,L,blok:L.filter(z=>z.s+z.d<=2*K),uk,zn,zb,nema:zn<uk||zb<uk}}
const inbOpis=r=>{const V=[];r.L.forEach(z=>{const t=(z.s===0||z.d===0?"":z.ime+" – ")+inbPar(z);if(!V.includes(t))V.push(t)});return V.slice(0,4).join("; ")+(V.length>4?" i još "+(V.length-4):"")};
const inbPolje=(v,k)=>inbVO(v)?`<label>Kontrola srodstva do kolena<select class="u" id="inbK">${[3,4,5].map(x=>`<option value="${x}"${x===inbGr(k)?" selected":""}>${x}. koleno</option>`).join("")}</select></label><div class="s4" id="inbB"></div>`:"";
function inbPrikaz(R,bik){const el=$("#inbB");if(!el)return;bik=String(bik||"").trim();if(!bik||!R.length){el.innerHTML="";return}
 const k=gv("inbK"),X=R.map(g=>({g,r:inbProv(g,bik,k)})),B=X.filter(x=>x.r.blok.length),S=X.filter(x=>!x.r.blok.length&&x.r.f>0),N=X.filter(x=>x.r.nema),bo="#b3001b";
 const red=x=>`<div><b>${esc(x.g.ib)}</b>: inbriding <b>${x.r.txt}</b>, ${esc(inbOpis(x.r))}</div>`;
 el.innerHTML=(B.length?`<div role="alert" style="border:2px solid ${bo};background:#fdecee;color:${bo};padding:10px 12px;border-radius:6px"><b>UKRŠTANJE U SRODSTVU – UPIS NIJE DOZVOLJEN</b>${B.slice(0,30).map(red).join("")}${B.length>30?`<div>i još ${B.length-30} grla</div>`:""}</div>`:"")
  +(S.length?`<div style="color:${bo};margin-top:6px"><b>Dalje srodstvo, preko ${inbGr(k)}. kolena (upis je dozvoljen)</b>${S.slice(0,15).map(red).join("")}${S.length>15?`<div>i još ${S.length-15} grla</div>`:""}</div>`:"")
  +(!B.length&&!S.length?`<div style="margin-top:6px">Nema zajedničkih predaka u poznatom rodoslovu.</div>`:"")
  +(N.length?`<div style="margin-top:6px"><b>Rodoslov nije potpun, pa provera nije potpuna.</b> Poznato predaka do ${inbGr(k)}. kolena: bik ${X[0].r.zb} od ${X[0].r.uk}${X.length===1?", krava "+X[0].r.zn+" od "+X[0].r.uk:", a nepotpun rodoslov ima "+X.filter(x=>x.r.zn<x.r.uk).length+" od "+X.length+" grla"}.</div>`:"")}
let INBT=0;const inbZakazi=f=>{clearTimeout(INBT);INBT=setTimeout(f,200)};
function inbVeze(pf,grla){const b=$("#"+pf+"bik"),k=$("#inbK");if(!b||!k)return;const p=()=>{if($("#"+pf+"bik")===b)inbPrikaz(grla(),b.value)};b.addEventListener("input",()=>inbZakazi(p));b.addEventListener("change",p);k.addEventListener("change",p);const t=$("#uG");if(t&&pf==="uf_")t.addEventListener("input",()=>inbZakazi(p));p()}
