/* ZBIRNI GENOMSKI IZVEŠTAJ + OČEKIVANO POTOMSTVO – pravi dva HTML/PDF fajla iz zb-podaci.json */
const fs=require("fs"),path=require("path");
const D=require("./zb-podaci.json");
const DIR=__dirname.replace(/\\/g,"/"),OUTD="G:/My Drive/GREENLAB CLAUDE/GREENHERD PREGLED/";
const b64=f=>"data:"+(f.endsWith(".png")?"image/png":f.endsWith(".svg")?"image/svg+xml":"image/jpeg")+";base64,"+fs.readFileSync(f).toString("base64");
const LG=b64("C:/Claude/greenlab-portal/img/greenlab-logo.jpg"),GH=b64("C:/Claude/greenlab-portal/img/greenherd-logo/greenherd-ikona.svg"),NX=b64(DIR+"/nxgen-360.png");
const GH32=b64("C:/Claude/greenlab-portal/img/greenherd-logo/greenherd-24.png");const LGF=b64(DIR+"/greenlab-40.png"),GHF=b64("C:/Claude/greenlab-portal/img/greenherd-logo/greenherd-48.png");
const danas=new Date(),dmy=`${danas.getDate()}.${danas.getMonth()+1}.${danas.getFullYear()}.`;
const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const TT=Object.fromEntries(D.T.map(t=>[t.k,t]));
const dec=k=>["NM$","TPI","CM$","Mleko","Mast","Protein"].includes(k)?0:["PL","LIV","DPR","CCR","HCR","DCE"].includes(k)?1:2;
const fm=(v,k)=>v==null||isNaN(v)?"–":(Math.abs(v)<Math.pow(10,-dec(k))/2?0:+v).toLocaleString("sr-RS",{minimumFractionDigits:dec(k),maximumFractionDigits:dec(k)});
const fmd=(v,k)=>{if(v==null||isNaN(v))return"–";const s=TT[k]?TT[k].smer:1,bo=v*s>0,nul=Math.abs(v)<Math.pow(10,-dec(k))/2;return nul?`<span class="d0">0</span>`:`<span class="${bo?"dp":"dm"}">${v>0?"+":"−"}${fm(Math.abs(v),k)}${bo?" ▲":" ▼"}</span>`};
const kvN=kv=>kv.replace(/(\d{4}) Q(\d)/,"$2. kv. $1.");
const p1=v=>(+v).toLocaleString("sr-RS",{maximumFractionDigits:3});const n0=v=>Math.round(v).toLocaleString("sr-RS");
const st=D.naziv||"";
const KOL=["NM$","TPI","Mleko","Mast","Protein","PL","DPR","CCR","HCR","SCS","UDC","FLC"];
const JED={"NM$":"$","CM$":"$","Mleko":"kg","Mast":"kg","Protein":"kg","PL":"mes.","DPR":"%","CCR":"%","HCR":"%","LIV":"%"};
const bikIme=b=>`<b>${esc(b.ime)}</b>${b.nx?` <img class="nx" src="${NX}" alt="NxGEN">`:""}`;
/* ---------- zajednički stil ---------- */
const CSS=(naslov)=>`<style>
@page:first{@top-left{content:none}@top-center{content:none}@top-right{content:none}}@page{size:A4;margin:22mm 14mm 26mm 14mm;
 @top-left{content:url("${LGF}");vertical-align:bottom;padding-bottom:2mm}
 @top-center{content:"${naslov.toUpperCase()} · ${st.toUpperCase()}";font:600 7.5pt "Segoe UI",Arial,sans-serif;color:#555;letter-spacing:.08em;vertical-align:bottom;padding-bottom:4mm}
 @top-right{content:url("${GHF}");vertical-align:bottom;padding-bottom:1mm}
 @bottom-center{content:url("${GH32}") "\\AGREENLAB TEAM\\A Aleksandar Vidić, dipl. ing. stočarstva · 062 404 076   ·   Vladimir Krstić, dr vet. med. · 063 404 005\\A wsires.serbia@gmail.com · www.greenlab-serbia.com   ·   strana " counter(page) " od " counter(pages);white-space:pre;text-align:center;vertical-align:top;padding-top:1.5mm;border-top:.5mm solid #b3001b;font:500 7.8pt "Segoe UI",Arial,sans-serif;color:#1b1b1b;line-height:1.45}}
*{box-sizing:border-box}body{font:10pt/1.45 "Segoe UI",Arial,sans-serif;color:#1b1b1b;margin:0}
h1{font:700 21pt Palatino Linotype,Palatino,Georgia,serif;margin:0 0 2mm;letter-spacing:.02em}h2{font:700 13pt "Segoe UI",Arial,sans-serif;margin:7mm 0 2.5mm;padding-bottom:1.2mm;border-bottom:.5mm solid #b3001b;break-after:avoid}h3{font-size:10.5pt;margin:4mm 0 1.5mm;break-after:avoid}
.sub{color:#555;font-size:10pt;margin:0 0 4mm}.nova{break-before:page}
table{border-collapse:collapse;width:100%;font-size:8.6pt;margin:1mm 0 2mm;break-inside:auto}th{background:#1b1b1b;color:#fff;font-weight:600;padding:1.4mm 1.2mm;text-align:center;-webkit-print-color-adjust:exact;print-color-adjust:exact}
td{padding:1.1mm 1.2mm;border-bottom:.2mm solid #ddd;text-align:center;white-space:nowrap}td.w{white-space:normal}td:first-child,th:first-child{text-align:left}tr{break-inside:avoid}
tr.srb td{color:#444;background:#f6f6f4;font-size:8pt}tr.cd td{color:#1f5fbf;background:#f3f6fb;font-size:8pt}tr.zb td{font-weight:700;border-top:.4mm solid #1b1b1b}
.dp{color:#1b7a34;font-weight:600}.dm{color:#b3001b;font-weight:600}.d0{color:#666}
.kut{border:.3mm solid #1b1b1b;border-radius:2mm;padding:3mm 4mm;margin:2mm 0 3mm;break-inside:avoid}.kut.cr{border-color:#b3001b;border-left:2mm solid #b3001b}
.brojke{display:flex;gap:3mm;margin:3mm 0}.brojke div{flex:1;border:.3mm solid #1b1b1b;border-radius:2mm;padding:2mm 3mm}.brojke b{display:block;font:700 17pt Palatino Linotype,Georgia,serif;color:#b3001b}.brojke small{color:#444;font-size:8pt}
ol,ul{margin:1mm 0 2mm 5mm;padding-left:3mm}li{margin:.8mm 0}
img.nx{height:11px;vertical-align:-1px;margin-left:2px}.zn{color:#555;font-size:8.3pt}.opc{break-inside:avoid;margin-bottom:4mm}
.opc h3{background:#1b1b1b;color:#fff;padding:1.6mm 3mm;margin:3mm 0 1mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.tri{display:grid;grid-template-columns:1.25fr 1fr 1fr 1fr;border:.3mm solid #1b1b1b;border-radius:2mm;overflow:hidden;font-size:8.6pt;break-inside:avoid;margin:2mm 0 3mm}
.tri>div{padding:1.1mm 2mm;border-bottom:.2mm solid #ddd;text-align:center}.tri>div.l{text-align:left;background:#f6f6f4;-webkit-print-color-adjust:exact;print-color-adjust:exact}.tri>div.h{background:#1b1b1b;color:#fff;font-weight:600;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.tri>div.h img.nx{background:#fff;border-radius:2px;padding:0 2px}.tri .ex{font-size:7.6pt;color:#555}
.potpis{margin-top:6mm;border-top:.3mm solid #1b1b1b;padding-top:3mm;break-inside:avoid}.potpis b{font-size:11pt}
</style>`;
const zag=(naslov,pod)=>`<div style="display:flex;align-items:center;gap:5mm;margin-bottom:3mm"><img src="${LG}" style="height:16mm"><div style="flex:1"><h1>${naslov}</h1><div class="sub">${pod}</div></div><img src="${GH}" style="height:20mm"></div>`;
const potpis=`<div class="potpis"><b>Greenlab team</b><br>Aleksandar Vidić, dipl. ing. stočarstva · <b>062 404 076</b><br>Vladimir Krstić, dr vet. med. · <b>063 404 005</b><br>wsires.serbia@gmail.com · www.greenlab-serbia.com</div>`;
/* ---------- brojke za tekst ---------- */
const H=D.herd,kv=D.kvT,kv10=kv.filter(k=>k.n>=10);
const best=kv10.slice().sort((a,b)=>b.t["NM$"].f-a.t["NM$"].f)[0],worst=kv10.slice().sort((a,b)=>a.t["NM$"].f-b.t["NM$"].f)[0];
const G=D.godT,gPrv=G.find(g=>g.n>=10)||G[0],gPos=G[G.length-1];
const napGod=(gPos.t["NM$"].f-gPrv.t["NM$"].f)/((+gPos.god)-(+gPrv.god)||1),cdNap=(gPos.t["NM$"].c-gPrv.t["NM$"].c)/((+gPos.god)-(+gPrv.god)||1);
const ekvGod=v=>{const L=D.cdYr.map(([y,x])=>[+y,x]).sort((a,b)=>a[0]-b[0]);for(let i=1;i<L.length;i++)if(v<=L[i][1])return L[i-1][0]+(v-L[i-1][1])/(L[i][1]-L[i-1][1]);return L[L.length-1][0]};
const zaost=(+gPos.god)-ekvGod(gPos.t["NM$"].f);
const sl=D.slab.slice(0,4),jak=D.slab.slice().reverse().filter(x=>x.z>0).slice(0,3);
/* ---------- grafikon NM$ po kvartalima ---------- */
const graf=()=>{const W=690,Hh=235,L=46,Rr=10,Tt=26,Bb=34,S=kv,xs=i=>L+(W-L-Rr)/S.length*(i+.5),bw=(W-L-Rr)/S.length*.46;
 const V=S.flatMap(k=>[k.t["NM$"].f,k.t["NM$"].s,k.t["NM$"].c]).filter(v=>v!=null),lo=Math.min(0,...V),hi=Math.max(...V),r=Math.ceil((hi-lo)/100)*100,lo2=Math.floor(lo/100)*100,y=v=>Tt+(Hh-Tt-Bb)*(1-(v-lo2)/(r+ (lo-lo2)||1));
 const yy=v=>Tt+(Hh-Tt-Bb)*(1-(v-lo2)/((Math.ceil(hi/100)*100)-lo2));
 const tk=[];for(let q=lo2;q<=Math.ceil(hi/100)*100;q+=100)tk.push(q);
 const lin=(k,c,da)=>{const P=S.map((s,i)=>[i,s.t["NM$"][k]]).filter(p=>p[1]!=null);return`<polyline points="${P.map(p=>xs(p[0]).toFixed(1)+","+yy(p[1]).toFixed(1)).join(" ")}" fill="none" stroke="${c}" stroke-width="2.2"${da?` stroke-dasharray="${da}"`:""}/>`+P.map(p=>`<circle cx="${xs(p[0]).toFixed(1)}" cy="${yy(p[1]).toFixed(1)}" r="2.6" fill="${c}"/>`).join("")};
 return`<svg viewBox="0 0 ${W} ${Hh}" style="width:100%;height:auto;font-family:Segoe UI,Arial">${tk.map(q=>`<line x1="${L}" x2="${W-Rr}" y1="${yy(q)}" y2="${yy(q)}" stroke="${q===0?"#999":"#e5e5e5"}"/><text x="${L-5}" y="${yy(q)+3.5}" text-anchor="end" font-size="9" fill="#444">${q}</text>`).join("")}
 ${S.map((s,i)=>{const v=s.t["NM$"].f;return`<rect x="${xs(i)-bw/2}" y="${Math.min(yy(v),yy(0))}" width="${bw}" height="${Math.abs(yy(v)-yy(0))}" fill="#b3001b" opacity=".85"/><text x="${xs(i)}" y="${v>=0?yy(v)-4:yy(v)+11}" text-anchor="middle" font-size="9" font-weight="700">${n0(v)}</text><text x="${xs(i)}" y="${Hh-Bb+13}" text-anchor="middle" font-size="8.6">${s.kv.replace(" ","\u00a0")}</text><text x="${xs(i)}" y="${Hh-Bb+24}" text-anchor="middle" font-size="7.8" fill="#666">${s.n} gr.</text>`}).join("")}
 ${lin("s","#1b1b1b","5 3")}${lin("c","#1f5fbf")}
 <text x="${L}" y="12" font-size="9.5"><tspan fill="#b3001b" font-weight="700">■ ${esc(st)} (stubići)</tspan>   <tspan font-weight="700">- - Srbija, isti kvartal rođenja</tspan>   <tspan fill="#1f5fbf" font-weight="700">━ CDCB (SAD), isto godište</tspan></text></svg>`};
/* ---------- tabela jedne godine ---------- */
const godTab=g=>{const Q=kv.filter(k=>k.god===g.god);
 const red=(naz,get,cls)=>`<tr${cls?` class="${cls}"`:""}><td>${naz}</td>${KOL.map(k=>`<td>${fm(get(k),k)}</td>`).join("")}</tr>`;
 const rows=Q.map(k=>`<tr><td><b>${kvN(k.kv)}</b> <span class="zn">${k.n} gr.${k.akt<k.n?` (${k.akt} na farmi)`:""}</span></td>${KOL.map(c=>`<td>${fm(k.t[c].f,c)}</td>`).join("")}</tr><tr class="srb"><td>± Srbija${k.srbN?` <span class="zn">(${n0(k.srbN)} gr.)</span>`:""}</td>${KOL.map(c=>`<td>${k.t[c].s==null?"–":fmd(k.t[c].f-k.t[c].s,c)}</td>`).join("")}</tr>`).join("");
 return`<table><thead><tr><th>${g.god}.</th>${KOL.map(k=>`<th>${k}${JED[k]?`<br><small>${JED[k]}</small>`:""}</th>`).join("")}</tr></thead><tbody>${rows}
 ${red(`Farma ${g.god}. <span class="zn">${g.n} gr.</span>`,k=>g.t[k].f,"zb")}${red(`Srbija ${g.god}.`,k=>g.t[k].s,"srb")}${red(`CDCB ${g.god}.`,k=>g.t[k].c,"cd")}</tbody></table>`};
const godKom=g=>{const Q=kv.filter(k=>k.god===g.god&&k.n>=5);if(!Q.length)return"";const b=Q.slice().sort((a,c)=>c.t["NM$"].f-a.t["NM$"].f)[0],o=b.oc.map(x=>x[0]+" ("+x[1]+")").join(", ");
 const dS=g.t["NM$"].s!=null?g.t["NM$"].f-g.t["NM$"].s:null,dC=g.t["NM$"].c!=null?g.t["NM$"].f-g.t["NM$"].c:null;
 return`<p>Grla rođena ${g.god}. imaju prosečan NM$ <b>${n0(g.t["NM$"].f)} $</b>${dS!=null?`, što je ${dS>=0?"<b>"+n0(dS)+" $ više</b>":"<b>"+n0(-dS)+" $ manje</b>"} od proseka Srbije`:""}${dC!=null?`, a ${dC>=0?n0(dC)+" $ više":n0(-dC)+" $ manje"} od američkog proseka istog godišta`:""}. ${Q.length>1?`Najjači kvartal je <b>${kvN(b.kv)}</b> (NM$ ${n0(b.t["NM$"].f)}), kada su najviše korišćeni ${esc(o)}.`:`Najviše grla je iz kvartala ${kvN(b.kv)}, kada su korišćeni ${esc(o)}.`}</p>`};
/* ======================= IZVEŠTAJ 1 ======================= */
const lid=D.vod;
const vodTab=`<table><thead><tr><th>#</th><th>Grlo</th><th>Rođena</th><th>Otac</th><th>NM$</th><th>TPI</th><th style="text-align:left">Jake strane</th><th style="text-align:left">Na šta paziti</th></tr></thead><tbody>${lid.map((r,i)=>`<tr><td>${i+1}</td><td><b>${esc(r.mk)}</b></td><td>${kvN(r.kv)}</td><td>${esc(r.otac)}</td><td><b>${n0(r.nm)}</b></td><td>${n0(r.tpi)}</td><td class="w" style="text-align:left">${r.J.map(x=>x[1]).join(", ")||"–"}</td><td class="w" style="text-align:left">${r.S.map(x=>x[1]).join(", ")||"–"}</td></tr>`).join("")}</tbody></table>`;
const ocTab=`<table><thead><tr><th>Otac</th><th>Kćeri</th><th>Rođene</th>${["NM$","Mleko","Mast","Protein","PL","DPR","SCS","UDC"].map(k=>`<th>${k}${JED[k]?`<br><small>${JED[k]}</small>`:""}</th>`).join("")}</tr></thead><tbody>${D.oc.map(o=>`<tr><td><b>${esc(o.o)}</b></td><td>${o.n}</td><td class="zn">${o.kv[0]===o.kv[o.kv.length-1]?kvN(o.kv[0]):kvN(o.kv[0])+" – "+kvN(o.kv[o.kv.length-1])}</td>${["NM$","Mleko","Mast","Protein","PL","DPR","SCS","UDC"].map(k=>`<td>${fm(o.t[k],k)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const ocV=D.oc.slice(0,3),ocS=D.oc.slice(-3).reverse();
const stTab=`<table><thead><tr><th>Osobina</th><th>Prosek stada</th><th>± Srbija</th><th>± CDCB (SAD)</th><th>Ocena</th></tr></thead><tbody>${D.slab.slice().sort((a,b)=>b.z-a.z).map(s=>`<tr><td>${esc(TT[s.k].ime)} <span class="zn">(${s.k})</span></td><td>${fm(H[s.k].m,s.k)} ${JED[s.k]||""}</td><td>${fmd(s.dS,s.k)}</td><td>${fmd(s.dC,s.k)}</td><td>${s.z>0.15?'<span class="dp">jaka strana</span>':s.z<-0.4?'<span class="dm">slabost – popravljati</span>':s.z<-0.15?'<span class="dm">ispod svetskog nivoa</span>':"u nivou"}</td></tr>`).join("")}</tbody></table>`;
const inb=`<p>Prosečan genomski inbriding grla na farmi je <b>${fm(D.inbA,"PL")}%</b>, a najveći <b>${fm(D.inbMax,"PL")}%</b>. Genomski inbriding se meri na DNK i uvek je veći od inbridinga iz pedigrea, jer obuhvata i srodstvo starih predaka holštajn rase. Zato se ovi brojevi ne porede direktno sa granicom od 6,25%.</p>
<p>Granica od <b>6,25%</b> važi za <b>parenje</b>: toliki inbriding dobija tele kada se pare grla u srodstvu nivoa rođaka u prvom kolenu (npr. bik je sin dede krave po ocu). Parenje polusestre i polubrata daje 12,5%, a oca i kćeri 25% – to se ne radi.</p>
<table style="width:auto"><thead><tr><th>Inbriding teleta iz parenja</th><th>Primer srodstva</th><th>Gubitak po kravi tokom života*</th><th>Na 100 krava</th></tr></thead><tbody>
${[[3.125,"rođaci u drugom kolenu",""],[6.25,"rođaci u prvom kolenu – <b>gornja dozvoljena granica</b>",""],[12.5,"polubrat i polusestra – <b>ne dozvoliti</b>","dm"],[25,"otac i kći – <b>ne dozvoliti</b>","dm"]].map(([p,t,c])=>`<tr><td><b class="${c}">${p1(p)}%</b></td><td class="w" style="text-align:left">${t}</td><td>${n0(p*22)}–${n0(p*24)} $</td><td>${n0(p*2200)}–${n0(p*2400)} $</td></tr>`).join("")}</tbody></table>
<p class="zn">* Svaki 1% inbridinga smanjuje životni neto prihod krave za 22–24 $ (manje mleka, kraći proizvodni vek, slabija plodnost). Izvor: Smith, Cassell i Pearson (1998), Journal of Dairy Science 81:2729; VanRaden i Smith, Virginia Tech. Iznosi su u dolarima iz vremena istraživanja – danas je gubitak veći.</p>`;
const opcije=[["A","Najveća zarada","Bikovi sa najvišim NM$ u katalogu. Kćeri donose najviše novca tokom života – kroz mleko, komponente, zdravlje i vek. Ovo je izbor za brz genetski napredak cele farme.",D.optA],
 ["B","Popravka slabosti farme",`Bikovi koji najviše popravljaju ono gde farma zaostaje: <b>${sl.map(s=>TT[s.k].ime).join(", ")}</b>, a pri tome ne gube na zaradi (NM$ iznad ${n0(D.medNM)} $).`,D.optB],
 ["C","Mleko, mast i protein",`Bikovi sa najviše kilograma masti i proteina (CFP), uz dobar proizvodni vek (PL ≥ 1,5) i niske somatske ćelije. Za farmu koja mleko prodaje po komponentama.`,D.optC],...(D.optD&&D.optD.length?[["D","Za 2. VO grupu – povoljnija cena","Bikovi visoke vrednosti iz donje polovine cena ponude, konvencionalno seme. Namenjeni radnoj grupi krava: kćeri ostaju na farmi, a seme je jeftinije.",D.optD]]:[])];
const bikRed=b=>`<tr><td>${bikIme(b)}<br><span class="zn">${esc(b.naab)} · ${esc(b.stack.slice(0,2).join(" × "))}</span></td><td><b>${n0(b.v["NM$"])}</b></td><td>${n0(b.v.TPI)}</td><td>${fm(b.v.Mleko,"Mleko")}</td><td>${fm(b.cfp,"Mast")}</td><td>${fm(b.v.PL,"PL")}</td><td>${fm(b.v.DPR,"DPR")}</td><td>${fm(b.v.SCS,"SCS")}</td><td>${fm(b.v.UDC,"UDC")}</td><td>${fm(b.gfi,"PL")}%</td><td>${esc(b.beta||"–")}</td></tr>`;
const opcHtml=([o,naz,opis,L])=>`<div class="opc"><h3>Opcija ${o} – ${naz}</h3><p style="margin:1mm 0">${opis}</p><table><thead><tr><th>Bik</th><th>NM$</th><th>TPI</th><th>Mleko<br><small>kg</small></th><th>Mast+prot.<br><small>kg</small></th><th>PL</th><th>DPR</th><th>SCS</th><th>UDC</th><th>GFI</th><th>Beta-kazein</th></tr></thead><tbody>${L.map(bikRed).join("")}</tbody></table></div>`;
const nNx=[...D.optA,...D.optB,...D.optC,...(D.optD||[])].filter(b=>b.nx).length;
const konf6=b=>b.konf.filter(x=>x.f>=6.25).length,svi3=[...D.optA,...D.optB,...D.optC,...(D.optD||[])],sviCisti=svi3.every(b=>!konf6(b)),nKonf=svi3.filter(b=>konf6(b));
const srodTxt=sviCisti?"${srodTxt}":`kod ${nKonf.map(b=>esc(b.ime)+" ("+konf6(b)+" krava)").join(", ")} ima krava sa kojima bi parenje dalo 6,25% ili više – te krave se pare drugim bikom`;
const PROOF=`Svi brojevi važe za genomski proof CDCB 12-2026 i katalog Select Sires decembar 2026. Svaki novi proof (april, avgust, decembar) menja vrednosti grla i bikova, pa se izveštaj i svako uparivanje računaju iznova.`;
/* ---------- STRATEGIJA: tri VO grupe ---------- */
const VO=D.vo,M1=D.maj1,NXS=D.nxS,vS=VO.reduce((a,v)=>a+v.n,0);
const vt=(v,k)=>fm(v.t[k],k);
const grKut=(v,boja,naslov,tekst,bik)=>`<div class="kut" style="border-left:2mm solid ${boja}"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:4mm"><b style="font-size:11pt">${naslov}</b><span><b style="font:700 15pt Palatino Linotype,Georgia,serif;color:${boja}">${v.n}</b> <span class="zn">grla na farmi · NM$ ${n0(v.min)} do ${n0(v.max)} $, prosek <b>${n0(v.t["NM$"])} $</b></span></span></div><p style="margin:1.5mm 0">${tekst}</p><p style="margin:0"><b>Bik:</b> ${bik}</p></div>`;
const strat=(kratko)=>`${kratko?"<h2>Naša strategija: stado u tri grupe</h2>":`<h2 class="nova">Naša strategija: stado u tri grupe</h2>`}
<p>Na osnovu genomskih rezultata stado delimo u tri grupe. Svaka grupa ima svoj zadatak i svog bika. Tako novac za seme ide tamo gde donosi najviše, a farma iz generacije u generaciju dobija bolje krave. Od ${D.nAkt} testiranih grla na farmi:</p>
${grKut(VO[0],"#1b7a34","1. VO grupa – najvrednija grla",`Iz ove grupe stvaramo sledeće generacije muznih krava${VO[0].elita?`. U njoj je i <b>${VO[0].elita} grla elite</b>`:""}. Na ova grla idemo <b>bikovima iz NxGEN klase, seksiranim semenom</b>, da bi se dobila ženska telad. Istovremeno <b>majke grla iz 1. VO grupe</b> automatski prelaze u 1. VO grupu krava, kandidata za osemenjavanje seksiranim semenom bikova visoke priplodne vrednosti.${M1.n?` Na farmi je sada <b>${M1.n} takvih majki</b>${M1.bezTesta?`, od toga ${M1.bezTesta} bez genomskog testa`:""}.`:""}`,`NxGEN, seksirano seme <img class="nx" src="${NX}" alt="NxGEN">`)}
${grKut(VO[1],"#1f5fbf","2. VO grupa – radna grupa",`Krave koje su u rovu i proizvode mleko u štali. Njihove kćeri ostaju na farmi, ali za njih nije potreban najskuplji bik. Preporučuje se bik više priplodne vrednosti sa ekonomski prihvatljivijom cenom, najčešće konvencionalno seme.`,`bik visoke vrednosti, povoljnije cene (konvencionalno seme)`)}
${grKut(VO[2],"#b3001b","3. VO grupa – potomstvo ne zadržavamo",`Grla čije potomstvo ne želimo da zadržimo na farmi. Osemenjavaju se semenom tovnih rasa: tele je vrednije za prodaju, krava ostaje u proizvodnji, a mesto u stadu ostaje za kćeri najboljih krava.`,`tovna rasa`)}
<p class="zn">Grupe su trećine testiranih grla poređanih po NM$. Granice važe za ovo stado i menjaju se sa svakim novim testiranjem.</p>`;
/* ---------- NxGEN ---------- */
const nxDod=NXS.nm-NXS.nmOst;
const nxSek=`<h2 class="nova">NxGEN – zašto se farmi višestruko isplati <img class="nx" src="${NX}" alt="NxGEN" style="height:15px"></h2>
<p><b>NxGEN</b> je program Select Sires-a koji farmama daje prvi pristup najboljim mladim genomskim bikovima, pre nego što izađu na šire tržište. Za vlasnika to znači sledeće:</p><ol>
<li><b>Više zarade od svake kćeri.</b> U katalogu Select Sires (decembar 2026) ima ${NXS.n} NxGEN bikova od ${NXS.uk}. Njihov prosečan NM$ je <b>${n0(NXS.nm)} $</b>, a ostalih bikova ${n0(NXS.nmOst)} $. To je <b>${n0(nxDod)} $ više po biku</b>, a kćerka nasleđuje polovinu: oko ${n0(nxDod/2)} $ više po kćeri tokom života, odnosno <b>${n0(nxDod/2*100)} $ na 100 kćeri</b>. Od 20 bikova sa najvišim NM$ u katalogu, njih ${NXS.top20} su NxGEN.</li>
<li><b>Brži napredak.</b> Najbolji bikovi se koriste ranije, pa se razmak između generacija skraćuje i farma brže sustiže svetski nivo.</li>
<li><b>Više od mleka.</b> NxGEN bikovi imaju prosečno ${fm(NXS.t.PL[0],"PL")} meseci proizvodnog veka (ostali ${fm(NXS.t.PL[1],"PL")}), više masti (${fm(NXS.t.Mast[0],"Mast")} prema ${fm(NXS.t.Mast[1],"Mast")} kg) i proteina (${fm(NXS.t.Protein[0],"Protein")} prema ${fm(NXS.t.Protein[1],"Protein")} kg). Većina nosi i dodatne oznake: iskorišćenje hrane (FeedPRO), otpornost na mastitis i pogodnost za robotsku mužu.</li>
<li><b>Seksirano seme.</b> Iz najboljih grla dobijaju se ženska telad, pa se stado brže obnavlja iz 1. VO grupe.</li>
<li><b>Mogućnost prodaje genetike.</b> Članovi programa mogu najbolje potomstvo da ponude Select Sires-u. Elitna junica ili bikovsko tele sa takve farme vredi mnogo više od proseka.</li></ol><p>NxGEN bikovi se koriste na osnovu ugovora sa World Wide Sires. Ugovor i nabavku semena za farmu sređujemo mi.</p>
<p class="zn">Izvor: Select Sires, program NxGEN (selectsires.com/nxgen); proseci izračunati iz kataloga Select Sires, decembar 2026.</p>`;
/* ---------- PRILOG: simulacija sa tri bika ---------- */
const sviP=[...D.optA,...D.optB,...D.optC,...(D.optD||[])],bX=sviP.filter(b=>b.nx).sort((a,b)=>b.v["NM$"]-a.v["NM$"])[0];
const bY=D.optA.filter(b=>!b.nx).sort((a,b)=>b.v["NM$"]-a.v["NM$"])[0],bZ=[...D.optC,...D.optB].filter(b=>!b.nx&&b!==bY).sort((a,b)=>b.cfp-a.cfp)[0];
const P3=[bX,bY,bZ].filter(Boolean),PK=["NM$","TPI","Mleko","Mast","Protein","PL","DPR","SCS","UDC"];
const zbog=b=>{const L=PK.filter(k=>!["NM$","TPI"].includes(k)).map(k=>({k,z:TT[k].smer*(b.v[k]-H[k].m)/(D.bsd[k]||1)})).sort((a,c)=>c.z-a.z).slice(0,2);return L.map(x=>TT[x.k].ime).join(" i ")};
const simTab=v=>`<table style="font-size:8pt;margin:0 0 1.5mm"><thead><tr><th>Kćeri od majki iz ${v.gr}. VO grupe <span style="font-weight:400">(prosek majki)</span></th>${P3.map(b=>`<th>${esc(b.ime)}${b.nx?` <img class="nx" src="${NX}" alt="NxGEN" style="background:#fff;border-radius:2px;padding:0 2px">`:""}</th>`).join("")}</tr></thead><tbody>
${PK.filter(k=>k!=="TPI").map(k=>`<tr><td>${esc(TT[k].ime)} <span class="zn">(${fm(v.t[k],k)}${JED[k]?" "+JED[k]:""})</span></td>${P3.map(b=>{const x=b.v[k];if(x==null||v.t[k]==null)return"<td>–</td>";const e=(x+v.t[k])/2;return`<td><b>${fm(e,k)}</b> ${fmd(e-v.t[k],k)}</td>`}).join("")}</tr>`).join("")}
<tr class="zb"><td>Više zarade na 100 kćeri <span class="zn">(prema majkama, ceo život)</span></td>${P3.map(b=>`<td>${n0((b.v["NM$"]-v.t["NM$"])/2*100)} $</td>`).join("")}</tr></tbody></table>`;
const prilog=P3.length===3?`<h2 class="nova">Prilog: simulacija sa tri bika na grupama ove farme</h2>
<p>Primer šta tri bika iz ponude World Wide Sires / Select Sires donose kada se pare sa grlima iz 1. i 2. VO grupe ove farme. Kćerka dobija polovinu vrednosti od oca i polovinu od majke. Uz svaku vrednost je promena prema majkama (▲ bolje, ▼ slabije). Tačan plan za svako grlo pravimo zajedno sa vama, u programu, na licu mesta.</p>
<div class="brojke">${P3.map(b=>`<div><span style="font-weight:700">${esc(b.ime)}</span>${b.nx?` <img class="nx" src="${NX}" alt="NxGEN">`:""}<b>${n0(b.v["NM$"])} $</b><small>NM$ bika · najjači u: ${zbog(b)}</small></div>`).join("")}</div>
${simTab(VO[0])}${simTab(VO[1])}
<div class="kut cr"><b>Šta se vidi iz tabela.</b> Sa bikom <b>${esc(bX.ime)}</b> <img class="nx" src="${NX}" alt="NxGEN"> kćeri iz 1. VO grupe imaju NM$ oko <b>${n0((bX.v["NM$"]+VO[0].t["NM$"])/2)} $</b>, što je ${n0((bX.v["NM$"]-VO[0].t["NM$"])/2*100)} $ više na 100 kćeri prema njihovim majkama. Kod 2. VO grupe razlika je još veća, <b>${n0((bX.v["NM$"]-VO[1].t["NM$"])/2*100)} $ na 100 kćeri</b>, jer su majke slabije. ${esc(bY.ime)} daje ${Math.abs(bY.v["NM$"]-bX.v["NM$"])<=bX.v["NM$"]*0.1?"sličnu":(bY.v["NM$"]<bX.v["NM$"]?"manju":"veću")} zaradu, a ${esc(bZ.ime)} najviše kilograma masti i proteina (${fm(bZ.cfp,"Mast")} kg kod bika). ${P3.every(b=>!konf6(b))?"Nijedno od ovih parenja ne prelazi 6,25% inbridinga sa grlima na farmi.":"Za krave u srodstvu sa nekim od ovih bikova bira se drugi bik."}</div>`:"";
const izreka=`<div style="margin:8mm 0 2mm;padding:4mm 6mm;border-top:.3mm solid #1b1b1b;border-bottom:.3mm solid #1b1b1b;text-align:center;break-inside:avoid"><div style="font:italic 400 13pt Palatino Linotype,Palatino,Georgia,serif">„Najbolje vreme da posadiš drvo bilo je pre dvadeset godina. Drugo najbolje vreme je danas.“</div><div class="zn" style="margin-top:1.5mm">Kineska izreka</div></div>`;
const I1=`<!doctype html><html lang="sr"><head><meta charset="utf-8"><title>Zbirni genomski izveštaj – ${esc(st)}</title>${CSS("Zbirni genomski izveštaj")}</head><body>
${zag("Zbirni genomski izveštaj stada",`${esc(st)} · ${dmy} · rezultati CDCB 12-2026`)}
<div class="brojke"><div><b>${D.n}</b><small>testiranih grla (istorija)</small></div><div><b>${D.nAkt}</b><small>testiranih grla na farmi (aktivna)</small></div><div><b>${kv.length}</b><small>kvartala rođenja, ${kv[0].kv.slice(0,4)}–${kv[kv.length-1].kv.slice(0,4)}.</small></div><div><b>${n0(H["NM$"].m)} $</b><small>prosečan NM$ aktivnih grla</small></div></div>
<h2>Ukratko</h2><ol>
${H["NM$"].dS>=0?`<li><b>Farma je bolja od proseka Srbije.</b> Aktivna grla imaju u proseku <b>${n0(H["NM$"].dS)} $ veći NM$</b> od grla u Srbiji rođenih u istom kvartalu. To je dobar temelj.</li>`:`<li><b>Farma je ispod proseka Srbije.</b> Aktivna grla imaju u proseku <b>${n0(-H["NM$"].dS)} $ manji NM$</b> od grla u Srbiji rođenih u istom kvartalu. Tu je najveća prilika: pravim izborom bikova razlika se nadoknađuje već u sledećoj generaciji.</li>`}
<li><b>Za američkim prosekom zaostaje oko ${fm(zaost,"PL")} ${zaost>=1.5&&zaost<5?"godine":"godina"}.</b> Grla rođena ${gPos.god}. imaju NM$ ${n0(gPos.t["NM$"].f)}, koliko je američka populacija imala oko ${Math.round(ekvGod(gPos.t["NM$"].f))}. U proseku je razlika ${n0(-H["NM$"].dC)} $ po grlu za isto godište.</li>
<li><b>${napGod<=0?"Napretka po godištima nema.":napGod>cdNap?"Napredak postoji i brži je od sveta.":"Napredak postoji, ali je sporiji od sveta."}</b> Od ${gPrv.god}. do ${gPos.god}. NM$ raste prosečno <b>${n0(napGod)} $ godišnje</b>, dok američki prosek raste ${n0(cdNap)} $ godišnje. Najbolji kvartal je <b>${kvN(best.kv)}</b> (NM$ ${n0(best.t["NM$"].f)}), najslabiji <b>${kvN(worst.kv)}</b> (${n0(worst.t["NM$"].f)}).</li>
<li><b>Slabosti stada su ${sl.map(s=>TT[s.k].ime).join(", ")}.</b> Tu je razlika prema svetskom nivou najveća i tu izbor bika donosi najviše.</li>
<li><b>Razlika unutar stada je velika.</b> Najboljih 25% aktivnih grla ima prosečan NM$ <b>${n0(D.topNM)} $</b>, a najslabijih 25% (${D.dnoN} grla) samo <b>${n0(D.dnoNM)} $</b>. Od najboljih treba dobiti sledeću generaciju, a najslabija osemeniti tovnim semenom.</li>
</ol>
<h3>NM$ po kvartalu rođenja – farma, Srbija i SAD</h3>${graf()}
<p class="zn">NM$ (Net Merit) je procena koliko dolara više (ili manje) grlo donosi tokom života od prosečnog grla rase. Mleko, mast i protein su preračunati u kilograme. Srbija – grla rođena u istom kvartalu (najmanje 20 grla); CDCB – sva testirana grla u SAD istog godišta.</p>
${strat(false)}<h2 class="nova">Pregled po godinama i kvartalima</h2>
<p>Grla su grupisana po kvartalu rođenja. Za svaki kvartal je prvi red prosek farme, a drugi razlika prema proseku Srbije za isti kvartal (▲ bolje, ▼ slabije; kod SCS manja vrednost je bolja). Na dnu svake godine su zbir farme, prosek Srbije i američki prosek za to godište.</p>
${G.map(g=>`<h3>Godište ${g.god}.</h3>${godKom(g)}${godTab(g)}`).join("")}
<h2 class="nova">Poređenje kvartala</h2>
<div class="kut"><p style="margin:0 0 1.5mm"><b>${kvN(best.kv)}</b> (${best.n} grla) je najbolji kvartal sa NM$ <b>${n0(best.t["NM$"].f)}</b>, a <b>${kvN(worst.kv)}</b> (${worst.n} grla) najslabiji sa <b>${n0(worst.t["NM$"].f)}</b>. Razlika od ${n0(best.t["NM$"].f-worst.t["NM$"].f)} $ po grlu nastala je izborom bikova:</p>
<ul><li>${kvN(best.kv)}: ${best.oc.map(x=>`<b>${esc(x[0])}</b> (${x[1]})`).join(", ")}</li><li>${kvN(worst.kv)}: ${worst.oc.map(x=>`<b>${esc(x[0])}</b> (${x[1]})`).join(", ")}</li></ul>
<table style="margin-top:2mm"><thead><tr><th>Kvartal</th>${KOL.map(k=>`<th>${k}</th>`).join("")}</tr></thead><tbody><tr><td><b>${kvN(best.kv)}</b></td>${KOL.map(k=>`<td>${fm(best.t[k].f,k)}</td>`).join("")}</tr><tr><td><b>${kvN(worst.kv)}</b></td>${KOL.map(k=>`<td>${fm(worst.t[k].f,k)}</td>`).join("")}</tr><tr class="zb"><td>Razlika</td>${KOL.map(k=>`<td>${fmd(best.t[k].f-worst.t[k].f,k)}</td>`).join("")}</tr></tbody></table></div>
<p>Deo razlike je opšti napredak rase: američki prosek je od ${worst.god}. do ${best.god}. porastao za ${n0(best.t["NM$"].c-worst.t["NM$"].c)} $. Farma je u istom periodu napredovala za ${n0(best.t["NM$"].f-worst.t["NM$"].f)} $ – ${best.t["NM$"].f-worst.t["NM$"].f>best.t["NM$"].c-worst.t["NM$"].c?"brže od sveta, i tako smanjuje zaostatak":"sporije od sveta, pa se zaostatak povećava"}.</p>
<p>Pouka je jednostavna: kvartal je dobar onoliko koliko su dobri bikovi koji su tada korišćeni. Kada se bik bira po genomskim rezultatima i potrebama farme, napredak se vidi već u sledećoj generaciji.</p>
<h2>Očevi – ko je vukao napred</h2>
<p>Očevi sa najmanje tri testirane kćeri na farmi, poređani po NM$ kćeri. Najbolje rezultate daju <b>${ocV.map(o=>esc(o.o)).join(", ")}</b>, a najslabije <b>${ocS.map(o=>esc(o.o)).join(", ")}</b>.</p>${ocTab}
<h2 class="nova">Grla koja vuku napred</h2>
<p>Petnaest aktivnih grla sa najvišim NM$. Jake strane i slabosti su u odnosu na prosek stada. Ova grla treba osemenjavati seksiranim semenom najboljih bikova, a od njih zadržati žensku telad – to je najbrži put do bolje farme.</p>${vodTab}
<div class="kut cr"><b>Savet za najslabija grla:</b> ${D.dnoN} aktivnih grla sa najnižim NM$ (prosek ${n0(D.dnoNM)} $) ne treba koristiti za priplodni podmladak. Osemeniti ih tovnim semenom – tele je vrednije, a mesto u stadu ostaje za kćeri najboljih krava.</div>
<h2>Jake i slabe strane stada</h2>${stTab}
<p class="zn">Ocena se daje prema razlici od američkog proseka istog godišta, merenoj rasponom vrednosti bikova u katalogu – tako se porede i osobine sa različitim jedinicama.</p>
<h2 class="nova">Inbriding</h2>${inb}
<h2>Predlog bikova</h2>
<p>${D.cenOk?`Bikovi su izabrani samo iz ponude World Wide Sires koja je dostupna za Srbiju – bikovi koji ispunjavaju naša pravila za mleko, TPI, NM$, somatske ćelije, proizvodni vek i koncepciju, sa dovoljno EU doza (${D.nDostS} bikova sa seksiranim i ${D.nDostK} sa konvencionalnim semenom). Vrednosti bikova su iz kataloga Select Sires (decembar 2026).`:`Bikovi su izabrani iz kataloga Select Sires (decembar 2026, ${D.nBik} bikova, seksirano seme).`} Za svaku opciju su po tri bika različitih očinskih linija. Svaki bik je proveren prema očevima krava na farmi: nijedan predloženi bik nije u bliskom srodstvu sa grlima na farmi, pa nijedno parenje ne prelazi 6,25%.${nNx?` Bikovi sa oznakom <img class="nx" src="${NX}" alt="NxGEN"> pripadaju ekskluzivnom programu NxGEN.`:""}</p>
${opcije.map(opcHtml).join("")}<div class="kut"><b>NxGEN</b> <img class="nx" src="${NX}" alt="NxGEN"> – u katalogu ${NXS.n} od ${NXS.uk} bikova, sa prosečnim NM$ ${n0(NXS.nm)} $ (ostali ${n0(NXS.nmOst)} $). Zato u svakoj opciji ima bar jedan NxGEN bik, namenjen grlima iz 1. VO grupe. Više o programu i primer sa tri bika su u izveštaju <b>Očekivano potomstvo</b>.</div>
${D.srod.length?`<p class="zn">Bikovi iz kataloga koji su u srodstvu sa delom krava na ovoj farmi – za te krave ih ne koristiti: ${D.srod.map(b=>`${esc(b.ime)} (${b.zab?b.zab+" krava 12,5% ili više":b.gr+" krava 6,25%"})`).join(", ")}.</p>`:""}
<div class="kut"><b>Šta dalje.</b> Uz ovaj izveštaj ide drugi – <b>Očekivano potomstvo</b> – sa tačnim proračunom šta svaki od predloženih bikova donosi u sledećoj generaciji na ovoj farmi. Na osnovu oba izveštaja pravimo plan osemenjavanja za svako grlo pojedinačno, pratimo rezultate kroz GreenHerd i svake godine pokazujemo koliko je farma napredovala.</div>
<p class="zn" style="margin-top:5mm">${PROOF}</p><div style="break-inside:avoid">${izreka}${potpis}</div></body></html>`;
/* ======================= IZVEŠTAJ 2 ======================= */
const OK=["NM$","TPI","CM$","Mleko","Mast","Protein","Mast %","Prot. %","PL","LIV","DPR","CCR","HCR","SCS","Mastitis","PTAT","UDC","FLC"];
const triOpc=([o,naz,opis,L])=>{const cel=[];cel.push(`<div class="h l">Osobina <span class="ex">(prosek stada)</span></div>`,...L.map(b=>`<div class="h">${esc(b.ime)}${b.nx?` <img class="nx" src="${NX}" alt="NxGEN">`:""}</div>`));
 OK.forEach(k=>{const h=H[k];if(!h||h.m==null)return;cel.push(`<div class="l">${esc(TT[k].ime)} <span class="ex">(${fm(h.m,k)}${JED[k]?" "+JED[k]:""})</span></div>`);L.forEach(b=>{const v=b.v[k];if(v==null){cel.push("<div>–</div>");return}const e=(v+h.m)/2;cel.push(`<div><b>${fm(e,k)}</b> ${fmd(e-h.m,k)}</div>`)})});
 cel.push(`<div class="l"><b>Očekivani inbriding kćeri</b> <span class="ex">(GFI bika)</span></div>`,...L.map(b=>`<div><b>${fm(b.gfi,"PL")}%</b></div>`));
 const gmin=Math.min(...L.map(b=>b.gfi));cel.push(`<div class="l">Trošak većeg inbridinga <span class="ex">(prema najnižem od tri, na 100 kćeri)</span></div>`,...L.map(b=>`<div>${b.gfi-gmin<0.05?"<b>najniži</b>":`${n0((b.gfi-gmin)*2200)}–${n0((b.gfi-gmin)*2400)} $`}</div>`));
 cel.push(`<div class="l">Krave u srodstvu <span class="ex">(parenje 6,25% i više)</span></div>`,...L.map(b=>`<div>${b.konf.filter(x=>x.f>=6.25).length?`<span class="dm">${b.konf.filter(x=>x.f>=6.25).length}</span>`:'<span class="dp">nema</span>'}</div>`));
 cel.push(`<div class="l"><b>Više zarade kćeri</b> <span class="ex">(prema proseku stada, 100 kćeri, ceo život)</span></div>`,...L.map(b=>`<div><b>${n0((b.v["NM$"]-H["NM$"].m)/2*100)} $</b></div>`));
 const pop=L.map(b=>{const P=sl.map(s=>s.k).filter(k=>b.v[k]!=null&&TT[k].smer*(b.v[k]-H[k].m)>0);return P.length?P.map(k=>TT[k].ime).join(", "):"–"});
 cel.push(`<div class="l">Popravlja slabosti stada</div>`,...pop.map(p=>`<div class="ex" style="color:#1b1b1b">${p}</div>`));
 return`<div class="opc"><h3>Opcija ${o} – ${naz}</h3><div class="tri">${cel.join("")}</div></div>`};
const sviB=[...D.optA,...D.optB,...D.optC,...(D.optD||[])],bNM=sviB.slice().sort((a,b)=>b.v["NM$"]-a.v["NM$"])[0],bG=sviB.slice().sort((a,b)=>a.gfi-b.gfi)[0];
const I2=`<!doctype html><html lang="sr"><head><meta charset="utf-8"><title>Očekivano potomstvo – ${esc(st)}</title>${CSS("Očekivano potomstvo – predlog bikova")}</head><body>
${zag("Očekivano potomstvo",`Predlog bikova za ${esc(st)} · ${dmy}`)}
<div class="kut"><b>Kako je računato.</b> Kćerka dobija polovinu gena od oca i polovinu od majke. Zato je očekivana vrednost kćeri jednaka <b>polovini zbira</b> vrednosti bika i proseka majki. Za majke je uzet prosek ${D.nAkt} genomski testiranih grla koja su sada na farmi. Pored svake vrednosti je promena prema sadašnjem proseku stada (▲ bolje, ▼ slabije; kod SCS manja vrednost je bolja).</div>
${strat(true)}${opcije.map(triOpc).join("")}${nxSek}${prilog}
<h2 class="nova">Inbriding – koliko košta i koliko je dozvoljeno</h2>
<p>Inbriding je srodstvo roditelja. Malo srodstva ne može se izbeći jer su svi holštajni u daljem srodstvu, ali svaki procenat više košta. Istraživanja na američkim farmama pokazuju da <b>svaki 1% inbridinga smanjuje životni neto prihod krave za 22–24 $</b>: krava daje manje mleka, kraće ostaje u stadu i teže ostaje steona.</p>
<table style="width:auto"><thead><tr><th>Inbriding teleta</th><th>Gubitak po kravi</th><th>Na 100 krava</th><th>Ocena</th></tr></thead><tbody>
${[[1,"","mali"],[3.125,"","prihvatljivo"],[6.25,"","<b>gornja dozvoljena granica</b>"],[12.5,"dm","<b>ne dozvoliti</b>"]].map(([p,c,o])=>`<tr><td><b class="${c}">${p1(p)}%</b></td><td>${n0(p*22)}–${n0(p*24)} $</td><td>${n0(p*2200)}–${n0(p*2400)} $</td><td>${o}</td></tr>`).join("")}</tbody></table>
<p>Parenje koje daje <b>6,25%</b> je još dozvoljeno, ali i tada farma gubi oko <b>${n0(6.25*22)}–${n0(6.25*24)} $ po kravi</b>, odnosno <b>${n0(6.25*2200)}–${n0(6.25*2400)} $ na svakih 100 krava</b>. Zato pravimo plan po grlu, a ne „jedan bik za celo stado“.</p>
<p><b>GFI</b> u tabelama je očekivani genomski inbriding kćeri bika kada se pari sa prosečnom populacijom holštajna. Od predloženih bikova najniži GFI ima <b>${esc(bG.ime)}</b> (${fm(bG.gfi,"PL")}%). Svaki bik je proveren i prema očevima krava na ovoj farmi – <b>${sviCisti?"nijedno parenje sa predloženim bikovima ne daje 6,25% ili više":srodTxt}</b>.</p>
<p class="zn">Izvor za trošak inbridinga: Smith, Cassell i Pearson (1998), Journal of Dairy Science 81:2729; VanRaden i Smith, Virginia Tech. Iznosi su u dolarima iz vremena istraživanja – danas je gubitak veći. Vrednosti bikova: katalog Select Sires, decembar 2026 (CDCB baza 2025).</p>
<h2>Zašto raditi sa nama</h2><ol>
<li><b>Odluka na osnovu podataka farme, ne kataloga.</b> Svaki predlog je izračunat za vaša grla – zna se šta svaki bik popravlja i koliko vredi.</li>
<li><b>Bez skrivenog inbridinga.</b> Svaki bik se proverava prema ocu svake krave pre osemenjavanja.</li>
<li><b>Najbolja genetika na svetu.</b> Select Sires i World Wide Sires, uključujući ekskluzivni program NxGEN.</li>
<li><b>Praćenje rezultata.</b> Kroz GreenHerd vidite stado, genomiku i napredak svake generacije.</li>
<li><b>Jedan od najboljih bikova u ovom predlogu, ${esc(bNM.ime)}</b>, daje kćeri sa NM$ oko ${n0((bNM.v["NM$"]+H["NM$"].m)/2)} $ – na 100 kćeri to je oko <b>${n0((bNM.v["NM$"]-H["NM$"].m)/2*100)} $</b> više nego što bi donele kćeri sa sadašnjim prosekom stada.</li></ol>
<p class="zn" style="margin-top:5mm">${PROOF}</p><div style="break-inside:avoid">${izreka}${potpis}</div></body></html>`;
fs.writeFileSync(DIR+"/zb-izvestaj1.html",I1);fs.writeFileSync(DIR+"/zb-izvestaj2.html",I2);
/* PDF */
const p=require("C:/Users/User/AppData/Local/Temp/claude/s/107436690221/scratchpad/pw/node_modules/puppeteer-core");
(async()=>{const b=await p.launch({executablePath:"C:/Program Files/Google/Chrome/Application/chrome.exe",headless:"new",args:["--allow-file-access-from-files"]});const g=await b.newPage();
 for(const [f,ime] of [["zb-izvestaj1.html","30 ZBIRNI GENOMSKI IZVESTAJ - "+st],["zb-izvestaj2.html","31 OCEKIVANO POTOMSTVO - PREDLOG BIKOVA - "+st]]){await g.goto("file:///"+DIR+"/"+f,{waitUntil:"load"});await new Promise(r=>setTimeout(r,400));
  const out=OUTD+ime.replace(/[\\/:*?"<>|()]/g,"").replace(/\s+/g," ").trim()+".pdf";await g.pdf({path:out,format:"A4",printBackground:true,preferCSSPageSize:true});console.log(out)}
 await b.close()})();
