/* Vladimir 25.12.2026: grlo se prikazuje po ušnoj markici, farmski broj (IB) samo sitno – farme imaju svoje brojeve */
const ghMk=g=>g?(g.markica||g.idBroj||g.ib||""):"",ghMkR=r=>{const k=gxRs(r.regId);return k?"RS"+k.cif:(r.regId||r.ib||"")};
/* MALI KARTON GRLA (Vladimir 25.12.2026): klik na grlo u tabeli Genomika otvara prozor sa sažetkom:
   mali pedigre (tri kolena), majka i baba ako su u stadu, status (steona, u radu, pred teljenje…),
   proizvodnja zaključenih laktacija i zbirna napomena o lečenju. Dugme „Ceo karton“ otvara puni karton. */
function mkGrlo(ib){if(!ib)return null;const k=norm(ib);return G.find(x=>norm(x.ib)===k||(x.markica&&norm(x.markica)===k))||null}
function mkGen(g){if(!g)return null;const r=(GXR||[]).filter(x=>x.grloId===g.id).sort((a,b)=>String(b.cdcb||"").localeCompare(String(a.cdcb||"")))[0];return r||null}
const mkV=(r,h)=>{const v=r?gxBr((r.v||{})[h]):null;return v==null?"–":gxFm(v)};
/* status grla jednim redom: kategorija, reprodukcija, pred teljenje, laktacija */
function mkStatus(g){const s=stanje(g),dan=danas(),T=[];if(s.iskl)return`<b style="color:#b3001b">${esc(s.kat)}</b> od ${esc(dmy(s.iskl.d))}${(()=>{const R=[s.iskl.nacin,s.iskl.razlog,s.iskl.razlog2].filter(x=>x&&!/^isklju[čc]ena$/i.test(String(x).trim()));return R.length?" – "+esc(R.join(", ")):""})()}`;
 T.push(`<b>${esc(katP(s))}</b>`);if(s.lakt>0)T.push(`${s.lakt}. laktacija${s.dim!=null&&!s.suvo?`, ${s.dim}. dan`:""}`);if(s.suvo)T.push("suvostaj");
 const pred=s.st&&s.ocek?razl(s.ocek,dan):null;
 if(s.st)T.push(`<span style="color:#1b7a34;font-weight:700">steona</span>${s.dST!=null?` (${s.dST} dana)`:""}${s.ocek?`, teljenje oko <b>${esc(dmy(s.ocek))}</b>`:""}`);
 if(pred!=null&&pred>=0&&pred<=30)T.push(`<span style="color:#b3001b;font-weight:800">PRED TELJENJE (još ${pred} dana)</span>`);
 else if(!s.st)T.push(esc(s.rep));
 if(s.brVO)T.push(`osemenjavanja: ${s.brVO}${s.lv&&s.lv.d?`, poslednje ${esc(dmy(s.lv.d))}`:""}`);
 if(s.karM&&s.karM>=dan)T.push(`<span style="color:#b3001b">karenca mleko do ${esc(dmy(s.karM))}</span>`);
 return T.join(" · ")}
/* proizvodnja: zaključene laktacije */
function mkProizv(g){const L=(typeof nrLakt==="function"?nrLakt(g):[]).filter(x=>x.ml!=null);if(!L.length)return"";return`<table class="izt" style="font-size:.8rem;width:auto;margin:4px 0"><thead><tr><th>Laktacija</th><th>Teljenje</th><th>Mleko, kg</th><th>MM, kg</th><th>PT, kg</th><th>MM + PT, kg</th></tr></thead><tbody>${L.map(x=>`<tr><td>${x.l}.</td><td>${esc(dmy(x.t))}</td><td><b>${nrF(x.ml)}</b></td><td>${nrF(x.f)}</td><td>${nrF(x.p)}</td><td>${nrF(x.s)}</td></tr>`).join("")}</tbody></table>`}
/* lečenje zbirno */
function mkLecenje(g){const E=(EVG[g.id]||[]),Z={tretman:[],mastitis:[],papci:[],vet:[]};E.forEach(e=>{if(Z[e.vrsta])Z[e.vrsta].push(e)});const T=[];
 if(Z.tretman.length){const D={};Z.tretman.forEach(e=>{const d=String((e.p||{}).dijagnoza||"bez dijagnoze").trim();D[d]=(D[d]||0)+1});T.push(`<b>lečenje ${Z.tretman.length}×</b> (${Object.entries(D).sort((a,b)=>b[1]-a[1]).map(([d,k])=>esc(d)+(k>1?" "+k+"×":"")).join(", ")})`)}
 if(Z.mastitis.length)T.push(`<b>mastitis ${Z.mastitis.length}×</b>`);if(Z.papci.length)T.push(`obrada papaka ${Z.papci.length}×`);if(Z.vet.length)T.push(`ginekološki pregledi ${Z.vet.length}×`);
 const pos=[...Z.tretman,...Z.mastitis].map(e=>e.d||e.datum||"").filter(Boolean).sort().pop();
 return T.length?T.join(" · ")+(pos?`; poslednje lečenje ${esc(dmy(pos))}`:""):"Nema upisanih lečenja."}
/* jedna ćelija pedigrea */
function mkCel(nas,ime,dod){return`<div style="border:1px solid #ddd;border-left:4px solid ${nas==="Otac"||/otac|deda/i.test(nas)?"#1b1b1b":"#b3001b"};padding:4px 8px;margin:3px 0;background:#fff"><div style="font-size:.68rem;color:#777;text-transform:uppercase;letter-spacing:.5px">${nas}</div><div style="font-weight:700">${ime||"–"}</div>${dod?`<div style="font-size:.75rem;color:#444">${dod}</div>`:""}</div>`}
const mkBik=n=>n?`<span class="bikn">${esc(typeof nzBik==="function"?(nzBik(n)||n):n)}</span>`:"";
function gxMaliKarton(id){const r=(GXR||[]).find(x=>x.id===id);if(!r)return;const g=r.grloId?G.find(x=>x.id===r.grloId):null;
 /* 25.12.2026: grlo iz stada otvara jedan (objedinjeni) karton; mali prozor ostaje samo za rezultat koji nije povezan sa grlom */
 if(g){KG=g.id;render();return}
 if(true){dlg(`Karton – ${esc(ghMkR(r))}`,`<p style="margin:0 0 6px"><b style="color:#b3001b">Grlo nije nađeno u stadu</b> (proverite broj ili ušnu markicu).</p>`+ktKarton(null,r),`<button class="btn" data-act="zat">Zatvori</button>`);return}
ED="gxmk";
 const m=g?mkGrlo(g.majka):null,b=m?mkGrlo(m.majka):null,gm=mkGen(m),gb=mkGen(b);
 const om=(m&&m.otac)||(g&&g.otacMajke)||"",ob=b&&b.otac||(m&&m.otacMajke)||"";
 const gn=(x,rr)=>x?`${esc(ghMk(x))}${x.datumRodjenja?", rođena "+esc(dmy(x.datumRodjenja)):""}${rr?` · NM$ <b>${mkV(rr,"NET MERIT")}</b>`:""}`:"";
 const ped=`<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px 10px;align-items:center">
  <div>${mkCel("Grlo",`${esc(g?nzGrlo(g):ghMkR(r))}`,`NM$ <b>${mkV(r,"NET MERIT")}</b> · TPI ${mkV(r,"TPI")} · PL ${mkV(r,"PRODUCTIVE LIFE")}`)}</div>
  <div>${mkCel("Otac",mkBik((g&&g.otac)||r.otac),r.otacNaab?esc(r.otacNaab):"")}${mkCel("Majka",m?esc(ghMk(m)):esc((g&&g.majka)||r.majka||""),m?gn(m,gm).replace(esc(ghMk(m))+", ",""):"nije u stadu")}</div>
  <div>${mkCel("Deda po ocu",mkBik((bk((g&&g.otac)||r.otac)||{}).otac||""),"")}${mkCel("Otac majke (deda)",mkBik(om),"")}${mkCel("Baba (majka majke)",b?esc(ghMk(b)):esc((m&&m.majka)||""),b?gn(b,gb).replace(esc(ghMk(b))+", ",""):m?"nije u stadu":"")}${b||ob?mkCel("Otac babe",mkBik(ob),""):""}</div></div>`;
 let h=`<div style="max-width:760px"><p style="margin:0 0 6px">${g?mkStatus(g):'<b style="color:#b3001b">Grlo nije nađeno u stadu</b> (proverite broj ili ušnu markicu).'}</p>`;
 h+=`<h4 style="margin:10px 0 4px">Rezultat testa</h4><table class="izt" style="font-size:.8rem;width:auto"><thead><tr><th>NM$</th><th>TPI</th><th>Mleko, lb</th><th>MM, lb</th><th>PT, lb</th><th>PL</th><th>SCS</th><th>DPR</th><th>UDC</th><th>FLC</th><th>Rođena</th><th>CDCB</th></tr></thead><tbody><tr><td><b>${mkV(r,"NET MERIT")}</b></td><td>${mkV(r,"TPI")}</td><td>${mkV(r,"MILK")}</td><td>${mkV(r,"FAT")}</td><td>${mkV(r,"PROTEIN")}</td><td>${mkV(r,"PRODUCTIVE LIFE")}</td><td>${mkV(r,"SOMATIC CELL SCORE")}</td><td>${mkV(r,"DAUGHTER PREGNANCY RATE")}</td><td>${mkV(r,"UDC")}</td><td>${mkV(r,"FLC")}</td><td>${esc(r.datumRodj?dmy(r.datumRodj):"")}</td><td>${esc(r.cdcb||"")}</td></tr></tbody></table>`;
 h+=`<h4 style="margin:12px 0 4px">Mali pedigre</h4>${ped}`;
 if(g){const P=mkProizv(g);h+=`<h4 style="margin:12px 0 4px">Proizvodnja</h4>${P||'<p class="zn" style="margin:0">Nema zaključene laktacije.</p>'}`;
  if(m){const Pm=mkProizv(m);h+=`<h4 style="margin:12px 0 4px">Majka ${esc(ghMk(m))}</h4><p style="margin:0 0 4px">${mkStatus(m)}${gm?` · test NM$ <b>${mkV(gm,"NET MERIT")}</b>, mleko ${mkV(gm,"MILK")} lb`:""}</p>${Pm||'<p class="zn" style="margin:0">Majka nema zaključenu laktaciju u programu.</p>'}`}
  if(b){const Pb=mkProizv(b);h+=`<h4 style="margin:12px 0 4px">Baba ${esc(ghMk(b))}</h4><p style="margin:0 0 4px">${mkStatus(b)}${gb?` · test NM$ <b>${mkV(gb,"NET MERIT")}</b>`:""}</p>${Pb}`}
  h+=`<h4 style="margin:12px 0 4px">Lečenje</h4><p style="margin:0">${mkLecenje(g)}</p>`}
 h+="</div>";
 dlg(`Mali karton – ${esc(g?nzGrlo(g):ghMkR(r))}`,h,`${g?`<button class="btn pri" data-act="gxmkk" data-id="${esc(g.id)}">Ceo karton</button>`:""}<button class="btn" data-act="zat">Zatvori</button>`)}

/* JEDAN KARTON GRLA (Vladimir 25.12.2026): sve na jednom mestu, složeno kao A4 strana za štampu.
   Redosled: podaci o grlu (gore u kartonu) → genomski test sa stubićima po našem kriterijumu i položaj grla prema proseku farme, Srbije i CDCB →
   proizvodnja grla → majka → kćerke (sa ocem) → pedigre → lečenje. */
const KT_BOJ=["#1e6fd9","#2e9d44","#e8b400","#d7261e"],KT_GRN=["Elita (nukleus)","1. VO grupa","2. VO grupa","3. VO grupa"];
/* uski stubići po osobini, boja = razred po našem kriterijumu; preko stubića crte: prosek farme (crna), Srbije (crvena isprekidana), CDCB za godište (plava tačkasta). Svaka osobina ima svoju razmeru. */
/* nivo osobine prema granicama kriterijuma: 0–1 = 3. VO, 1–2 = 2. VO, 2–3 = 1. VO, 3–4 = elita (nukleus); manja vrednost bolja kod „-“ */
function ktNivo(c,v){const [A,B,X]=c.p.map(Number),s=c.d==="-"?-1:1,a=A*s,b=B*s,x=X*s,w=v*s,k1=Math.abs(b-x)||1,k2=Math.abs(a-b)||1;
 if(w<=x)return Math.max(0.15,1-(x-w)/k1);if(w<=b)return 1+(w-x)/k1;if(w<=a)return 2+(w-b)/k2;return Math.min(4,3+(w-a)/k2)}
/* stubići (Vladimir 25.12.2026): bez linija, svi na gore, boja po grupi (26.12.2026: vrednost u minusu – crveni stubić); ispod tri kartice (naziv u svom redu, prosek, grlo prema proseku ▲/▼); širina = širina strane, slova kao tekst izveštaja */
function ktStub(S,LB){if(!S.length)return"";LB=LB||{};const Lm=70,cw=52,bw=18,W=Lm+S.length*cw+6,pt=22,A=112,y0=pt+A,Hc=y0+28,rh=21,kh=3*rh,gap=8,H=Hc+3*(kh+gap),
  mx=Math.max(2.6,...S.map(o=>ktNivo(o.c,o.v)))+0.12,yN=n=>y0-A*n/mx,yr=(g,r)=>Hc+g*(kh+gap)+r*rh;
 const st=S.map((o,i)=>{const n=ktNivo(o.c,o.v),cx=Lm+i*cw+cw/2,top=yN(n);
  const pr=(x,g)=>`<text x="${cx}" y="${yr(g,1)+15}" text-anchor="middle" font-size="14">${x==null?"–":gxFm(x)}</text>`;
  const rz=(ref,g)=>{if(ref==null)return`<text x="${cx}" y="${yr(g,2)+15}" text-anchor="middle" font-size="14" fill="#777">–</text>`;const d=o.v-ref,ist=Math.abs(d)<1e-9,bo=o.man?d<0:d>0;
   return`<text x="${cx}" y="${yr(g,2)+15}" text-anchor="middle" font-size="14" fill="${ist?"#555":bo?"#1b7a34":"#b3001b"}">${d>0?"+":d<0?"−":""}${gxFm(Math.abs(d))}${ist?"":bo?"▲":"▼"}</text>`};
  return`<rect x="${cx-bw/2}" y="${top.toFixed(1)}" width="${bw}" height="${(y0-top).toFixed(1)}" rx="2" fill="${o.v<0?"#d7261e":KT_BOJ[o.z]}"><title>${esc(o.c.s)}: ${gxFm(o.v)} – ${KT_GRN[o.z]}${o.v<0?" (vrednost u minusu)":""}</title></rect><text x="${cx}" y="${(top-6).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="700">${gxFm(o.v)}</text><text x="${cx}" y="${y0+19}" text-anchor="middle" font-size="14.5" font-weight="800">${esc(o.c.s)}</text>${pr(o.far,0)}${rz(o.far,0)}${pr(o.srb,1)}${rz(o.srb,1)}${pr(o.cd,2)}${rz(o.cd,2)}`}).join("");
 const NZ=["Prosek farme","Prosek Srbije"+(LB.s?" ("+LB.s+")":""),"CDCB baza prosek"+(LB.c?" ("+LB.c+")":"")];
 const KR=NZ.map((n,g)=>{const y=yr(g,0);return`<rect x="1" y="${y}" width="${W-2}" height="${kh}" rx="5" fill="#fff" stroke="#555" stroke-width="1.2"/><line x1="8" x2="${W-8}" y1="${y+2*rh}" y2="${y+2*rh}" stroke="#ddd"/><text x="10" y="${y+15}" font-size="14" font-weight="800">${esc(n)}</text><text x="10" y="${y+rh+15}" font-size="13" fill="#333">prosek</text><text x="10" y="${y+2*rh+15}" font-size="13" fill="#333">grlo ±</text>`}).join("");
 return`<div style="margin-top:6px;text-align:center"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:inline-block;max-width:100%;height:auto">${KR}<line x1="${Lm-6}" x2="${W-4}" y1="${y0}" y2="${y0}" stroke="#999"/>${st}</svg></div>`}
function ktS(r){
 const K=gxKrit(),KO=Object.keys(r.v||{}),SRA=gxSrbAkt(),CDA=typeof cdAkt==="function"?cdAkt():null,FL=gxNajnoviji(),S=[];
 K.k.forEach(c=>{const h=gxKkol(KO,c);if(!h)return;const v=gxBr(r.v[h]);if(v==null)return;const fv=FL.map(x=>gxBr((x.v||{})[h])).filter(x=>x!=null),man=c.d==="-";
  /* 25.12.2026 (Vladimir): merilo je vreme rođenja grla – Srbija za KVARTAL rođenja (ako u kvartalu ima bar 20 grla, inače godina), CDCB za godinu rođenja (CDCB nema kvartale) */
  const kv=gxKv(r.datumRodj),yG=cdGod(r),Q=((SRA&&SRA.kvartali)||{})[kv],sq=Q&&(Q.n||0)>=20?gxSrbVr({proseci:Q.p||{}},h):null,sg=typeof cdSrbGod==="function"?cdSrbGod(h):{},sy=sg[yG]&&sg[yG].v!=null?sg[yG].v:null;
  S.push({c,h,v,z:gxKrazred(c,v),man,far:fv.length?fv.reduce((a,b)=>a+b,0)/fv.length:null,srb:sq!=null?sq:sy,srbQ:sq!=null,cd:CDA&&yG?cdVr(CDA,h,yG,"p"):null})});
 const kv=gxKv(r.datumRodj),Qn=(((SRA&&SRA.kvartali)||{})[kv]||{}).n||0,YG=cdGod(r)||"",SL=S.some(o=>o.srbQ)?kv.replace(" Q",". ")+". kvartal":YG+".",SLt=S.some(o=>o.srbQ)?SL+" ("+Qn+" grla)":SL;
 return{S,SL,SLt,YG,FL}}
function ktGenom(r){if(!r)return`<div class="kts"><h3 class="ktn">Genomski test</h3><p class="zn" style="margin:0">Grlo nije genomski testirano.</p></div>`;
 const{S,SL,SLt,YG,FL}=ktS(r);
 const dif=(o,ref)=>{if(ref==null)return"<td>–</td>";const d=o.v-ref,bolje=o.man?d<0:d>0,b=Math.abs(d)<1e-9?"#555":bolje?"#1b7a34":"#b3001b";return`<td style="color:${b};font-weight:700">${d>0?"+":d<0?"−":""}${gxFm(Math.abs(d))}</td>`};
 const v=(x)=>`<td>${x==null?"–":gxFm(x)}</td>`;
 const tab=S.length?`<table class="izt ktt"><thead><tr><th></th>${S.map(o=>`<th>${esc(o.c.s)}</th>`).join("")}</tr></thead><tbody>
  <tr><td><b>Grlo</b></td>${S.map(o=>`<td><b>${gxFm(o.v)}</b></td>`).join("")}</tr>
  <tr><td>Razred</td>${S.map(o=>`<td><i class="ktr" style="background:${KT_BOJ[o.z]}"></i>${["Elita","1. VO","2. VO","3. VO"][o.z]}</td>`).join("")}</tr>
  
  <tr class="ktd"><td>± farma</td>${S.map(o=>dif(o,o.far)).join("")}</tr><tr class="ktd"><td>± Srbija</td>${S.map(o=>dif(o,o.srb)).join("")}</tr><tr class="ktd"><td>± CDCB</td>${S.map(o=>dif(o,o.cd)).join("")}</tr></tbody></table>`:"";
 const n=S.length,bf=S.filter(o=>o.far!=null&&(o.man?o.v<o.far:o.v>o.far)).length,bs=S.filter(o=>o.srb!=null&&(o.man?o.v<o.srb:o.v>o.srb)).length,bc=S.filter(o=>o.cd!=null&&(o.man?o.v<o.cd:o.v>o.cd)).length,nz=[0,1,2,3].map(j=>S.filter(o=>o.z===j).length);
 const zak=n?`<p style="margin:4px 0 0">Od ${n} osobina grlo je bolje od proseka farme u <b>${bf}</b>, od proseka Srbije za grla rođena ${SL} u <b>${bs}</b> i od CDCB proseka za ${YG}. godište u <b>${bc}</b>.</p>`:"";
 const RG=(gxRang(FL)||{})[r.id],gi=RG?(RG.elita?0:RG.gr):null,gp=gi!=null?`<span class="ktg" style="background:${KT_BOJ[gi]};${gi===2?"color:#1b1b1b":""}">${KT_GRN[gi]}</span>`:"";
 return`<div class="kts"><h3 class="ktn">Genomski test <small>CDCB ${esc(r.cdcb||"")}${r.datumRodj?" · rođena "+esc(dmy(r.datumRodj)):""}</small></h3>${ktStub(S,{s:SL.replace(". kvartal",". kv."),c:YG?YG+".":""})}</div>`}
function ktTek(g){const s=stanje(g);if(s.iskl||!(s.lakt>0)||s.noR)return"";return`<p style="margin:2px 0">Sada: <b>${s.lakt}. laktacija</b>${s.dt?`, teljenje ${esc(dmy(s.dt))}`:""}${s.dim!=null&&!s.suvo?`, ${s.dim}. dan`:""}${s.suvo?", suvostaj":""}${s.ml?` · poslednja kontrola ${esc(dmy(s.ml.d))}: <b>${zr(s.ml.mleko)} kg</b>`:""}</p>`}
function ktLakt(g){const P=mkProizv(g),T=ktTek(g);if(P)return T+P;return T+(g&&g.mlekoPoslLakt?`<p style="margin:2px 0">Poslednja laktacija (spisak farme): <b>${nrF(+g.mlekoPoslLakt)} kg</b> mleka.</p>`:"")}
function ktKcerke(g){if(!g)return"";const ms=[norm(g.ib),g.markica?norm(g.markica):null,g.idBroj?norm(g.idBroj):null].filter(Boolean),D=G.filter(x=>x.majka&&ms.includes(norm(x.majka))).sort((a,b)=>String(a.datumRodjenja||"").localeCompare(String(b.datumRodjenja||"")));
 if(!D.length)return`<p class="zn" style="margin:0">Nema kćerki u stadu.</p>`;
 return`<table class="izt ktt"><thead><tr><th>Kćerka</th><th>Rođena</th><th>Otac</th><th>Stanje</th><th>Laktacije</th><th>Mleko, kg</th><th>NM$ test</th></tr></thead><tbody>${D.map(d=>{const s=stanje(d),L=(typeof nrLakt==="function"?nrLakt(d):[]).filter(x=>x.ml!=null),gd=mkGen(d);
  const ml=L.length?L.map(x=>`${x.l}. ${nrF(x.ml)}`).join(" · "):d.mlekoPoslLakt?`posl. ${nrF(+d.mlekoPoslLakt)} (spisak)`:"–";
  return`<tr><td><b>${esc(ghMk(d))}</b></td><td>${esc(d.datumRodjenja?dmy(d.datumRodjenja):"")}</td><td>${mkBik(d.otac)||"–"}</td><td>${s.iskl?`<span style="color:#b3001b">${esc(s.kat)}</span>`:esc(katP(s))}</td><td>${s.lakt||(L.length||"–")}</td><td>${ml}</td><td>${gd?`<b>${mkV(gd,"NET MERIT")}</b>`:"–"}</td></tr>`}).join("")}</tbody></table>`}
/* srodnik u kartonu (Vladimir 25.12.2026): naziv grla, stanje (ako je isključena – razlog), genomski rezultati kao gore (vrednost i ± prema farmi, Srbiji, CDCB), proizvodnja */
function ktGenMini(r){const{S,SL,YG}=ktS(r);if(!S.length)return"";const TB=["#1e6fd9","#2e9d44","#9a7400","#d7261e"];
 const dif=(o,ref)=>{if(ref==null)return"<td>–</td>";const d=o.v-ref,bo=o.man?d<0:d>0;return`<td style="color:${Math.abs(d)<1e-9?"#555":bo?"#1b7a34":"#b3001b"};font-weight:700">${d>0?"+":d<0?"−":""}${gxFm(Math.abs(d))}</td>`};
 return`<div class="ktgm" style="overflow-x:auto"><table class="izt ktt ktm"><thead><tr><th>Genomika <small>(${esc(r.cdcb||"")})</small></th>${S.map(o=>`<th>${esc(o.c.s)}</th>`).join("")}</tr></thead><tbody>
  <tr><td><b>Vrednost</b></td>${S.map(o=>`<td style="color:${TB[o.z]};font-weight:800">${gxFm(o.v)}</td>`).join("")}</tr>
  <tr><td>± farma</td>${S.map(o=>dif(o,o.far)).join("")}</tr><tr><td>± Srbija (${esc(SL.replace(". kvartal",". kv."))})</td>${S.map(o=>dif(o,o.srb)).join("")}</tr><tr><td>± CDCB (${esc(YG)}.)</td>${S.map(o=>dif(o,o.cd)).join("")}</tr></tbody></table></div>`}
function ktSrodnik(x){const s=stanje(x),gx=mkGen(x);
 return`<div class="ktsr"><div class="ktsh"><b>${esc(nzGrlo(x))}</b>${x.datumRodjenja?` · rođena ${esc(dmy(x.datumRodjenja))}`:""}${x.otac?` · otac ${mkBik(x.otac)}`:""}</div>
  <p style="margin:1px 0 3px">${mkStatus(x)}</p>${gx?ktGenMini(gx):'<p class="zn" style="margin:0 0 2px">Nije genomski testirana.</p>'}${ktLakt(x)||'<p class="zn" style="margin:0">Nema upisane proizvodnje.</p>'}</div>`}
/* PUN PEDIGRE (Vladimir 25.12.2026): četiri kolena iznad grla – otac i majka sa svojim precima, sabijeno za A4 */
function ktPed(g,r){const T=drvo(g?g.ib:"",g?{}:{o:r&&r.otac,m:r&&r.majka,mo:r&&r.otacMajke},4);
 const ime=k=>{const n=T[k];if(!n||pseudo(n))return'<span style="color:#aaa">–</span>';const x=G.find(y=>norm(y.ib)===norm(n)||(y.markica&&norm(y.markica)===norm(n))||(y.idBroj&&norm(y.idBroj)===norm(n)));
  if(x)return`<b>${esc(ghMk(x))}</b>${x.datumRodjenja?` <small>${esc(String(x.datumRodjenja).slice(0,4))}</small>`:""}`;return k.slice(-1)==="o"||/^[A-Z][A-Z .'-]{2,}$/.test(String(n))&&!/^\D{2}\d{6,}/.test(String(n))?mkBik(n):`<b>${esc(n)}</b>`};
 const kl=(k,rs,niv)=>`<td rowspan="${rs}" class="ktp ktp${niv} ${k.slice(-1)==="o"?"kto":"ktm"}"><small>${["","Otac","Deda","Pradeda","Čukundeda"][niv]&&(k.slice(-1)==="o"?["","Otac","Deda","Pradeda","Čukundeda"][niv]:["","Majka","Baba","Prababa","Čukunbaba"][niv])}</small>${ime(k)}</td>`;
 const K=[];const rek=(p,niv)=>{if(niv>4)return;K.push([p+"o",niv]);rek(p+"o",niv+1);K.push([p+"m",niv]);rek(p+"m",niv+1)};
 const L=[];for(let i=0;i<16;i++)L.push([]);const put=(k,niv,start)=>{L[start].push(kl(k,16>>niv,niv));if(niv<4){put(k+"o",niv+1,start);put(k+"m",niv+1,start+(16>>(niv+1)))}};
 put("o",1,0);put("m",1,8);
 return`<table class="ktped"><tbody>${L.map(c=>`<tr>${c.join("")}</tr>`).join("")}</tbody></table>`}
function ktKarton(g,r){const st=STADA.find(s=>s.id===SID)||{},KTFOOT=k=>`<div class="ktfoot ${k}"><img src="../img/greenherd-logo/greenherd-ikona.svg" alt=""><div>GREENHERD · GREENLAB · ${esc(String(st.naziv||"").toUpperCase())}</div><div>IZVEŠTAJ ZA GRLO ${esc((g?nzGrlo(g):ghMkR(r)).toUpperCase())} · ${esc(dmy(danas()))}</div></div>`;const m=g?mkGrlo(g.majka):null,gm=mkGen(m);const cs=x=>String(x).replace(/\\/g,"\\\\").replace(/"/g,"\\\"").replace(/[<>]/g,""),L1="GREENHERD · GREENLAB · "+String(st.naziv||"").toUpperCase(),L2="IZVEŠTAJ ZA GRLO "+(g?nzGrlo(g):ghMkR(r)).toUpperCase()+" · "+dmy(danas());
 const PG=`<style>@media print{@page{margin:8mm 8mm 24mm 8mm;@bottom-center{content:url("${location.origin}${location.pathname.replace(/[^/]*$/,"")}../img/greenherd-logo/greenherd-32.png") "\\A ${cs(L1)}\\A ${cs(L2)}   ·   strana " counter(page) " od " counter(pages);white-space:pre;text-align:center;vertical-align:top;padding-top:3mm;border-top:0.5mm solid #b3001b;font:600 8.5pt "Segoe UI",Arial,sans-serif;color:#1b1b1b;letter-spacing:.04em}}.ktfoot{display:none!important}}</style>`;
 let h=PG+ktGenom(r)+KTFOOT("ktfoot1")+ktOcena(g,r).replace("<div class=\"kts\">","<div class=\"kts ktnova\">");
 if(g){h+=`<div class="kts"><h3 class="ktn">Proizvodnja izabranog grla</h3>${ktLakt(g)||'<p class="zn" style="margin:0">Nema zaključene laktacije.</p>'}</div>`;
  {const ph=typeof prodHtml==="function"?prodHtml(g,stanje(g)):"";h+=`<div class="kts"><h3 class="ktn">Kontrole mleka</h3>${ph||`<p class="zn" style="margin:0">Nema upisanih kontrola mleka.</p>`}</div>`}
  h+=`<div class="kts"><h3 class="ktn">Majka grla</h3>${m?ktSrodnik(m):`<p style="margin:0"><b>${esc(g.majka||"–")}</b> – majka nije u stadu.${g.mlekoMajke?` Mleko majke (spisak farme): <b>${nrF(+g.mlekoMajke)} kg</b>.`:""}</p>`}</div>`;
  {const ms=[norm(g.ib),g.markica?norm(g.markica):null,g.idBroj?norm(g.idBroj):null].filter(Boolean),Dk=G.filter(x=>x.majka&&ms.includes(norm(x.majka))).sort((a,b)=>String(a.datumRodjenja||"").localeCompare(String(b.datumRodjenja||"")));
  h+=`<div class="kts"><h3 class="ktn">Kćerke grla${Dk.length?` <small>(${Dk.length})</small>`:""}</h3>${Dk.length?Dk.map(ktSrodnik).join(""):'<p class="zn" style="margin:0">Nema kćerki u stadu.</p>'}</div>`}
  h+=ktFamilija(g);}
 /* 25.12.2026: otac po laboratoriji (SIRE NAME / SIRE NAAB) mora da se slaže sa ocem u evidenciji farme */
 {const ln=r&&r.v?String(r.v["SIRE NAME"]||"").trim():"",lc=r&&r.v?String(r.v["SIRE NAAB"]||"").trim():"",fo=g?String(g.otac||""):"";if(ln&&fo&&!norm(fo).includes(norm(ln)))h+=`<div class="upoz" style="border-color:#b3001b;background:#fef2f2;color:#7f1d1d;margin:6px 0"><b>⚠ Otac se ne slaže – proveriti:</b> laboratorija (genomski test) navodi oca <b>${esc(ln)}</b>${lc?" ("+esc(lc)+")":""}, a evidencija farme <b>${esc(fo)}</b>${g.otacSifra?" ("+esc(g.otacSifra)+")":""}.</div>`}
 h+=`<div class="kts"><h3 class="ktn">Pedigre</h3>${ktPed(g,r)}</div>`;
 return`<div class="ktk">${h}${KTFOOT("")}</div>`}

/* FAMILIJA U IZVEŠTAJU (Vladimir 25.12.2026): krava, ćerke, unuke… i poređenje familije sa stadom */
function ktFamilija(g){try{if(typeof famMreza!=="function")return"";const M=famMreza(),F=M.N.get(kanon(g.ib));const A=F?famSvi(F).filter(x=>x.n.g):[];
 if(A.length<2)return`<div class="kts"><h3 class="ktn">Familija</h3><p class="zn" style="margin:0">Grlo nema potomaka u stadu, pa familija još ne postoji.</p></div>`;
 const O=famOsob(),z=famZbir(A.map(x=>x.n.g),O),S=famZbir(G.filter(famZ),O),kol=Math.max(...A.map(x=>x.d))+1,f0=v=>v!=null?nrF(Math.round(v)):"–";
 const rd=A.map(({n,d})=>{const r=famGrlo(n.g,O),s=r.s;return`<tr${s.iskl?' style="color:#777"':""}><td style="padding-left:${6+d*18}px">${d?"└ ":""}<b>${esc(nzGrlo(n.g))}</b></td><td>${esc(dmy(n.g.datumRodjenja||""))}</td><td>${esc(s.iskl?"isključena":s.kat)}</td><td>${s.lakt||""}</td><td>${r.ml!=null?f0(r.ml)+" kg":""}</td></tr>`}).join("");
 const ml=z.ml!=null&&S.ml!=null?` Prosek mleka familije je <b>${f0(z.ml)} kg</b> (${z.nml} krava), a stada <b>${f0(S.ml)} kg</b> – ${z.ml>=S.ml?"▲ "+f0(z.ml-S.ml)+" kg više":"▼ "+f0(S.ml-z.ml)+" kg manje"}.`:"";
 return`<div class="kts"><h3 class="ktn">Familija <small>(${A.length} grla kroz ${kol} ${kol>1?"kolena":"koleno"}, aktivnih ${z.akt})</small></h3><p style="margin:0 0 6px">${ml||"Familija još nema zaključenih laktacija za poređenje sa stadom."}</p><table class="ktm"><thead><tr><th>Grlo</th><th>Rođena</th><th>Stanje</th><th>Lakt.</th><th>Mleko</th></tr></thead><tbody>${rd}</tbody></table></div>`}catch(e){return""}}
/* OCENA GRLA (Vladimir 25.12.2026): kratka analiza – proizvodnja i proizvodni vek prema proseku farme, genomika, kćerke */
let KTFP=null;
function ktMl(g){const L=(typeof nrLakt==="function"?nrLakt(g):[]).filter(x=>x.ml!=null);if(L.length)return L[L.length-1].ml;const v=+g.mlekoPoslLakt;return v>0?v:null}
function ktFarma(){const k=SID+"|"+G.length+"|"+(D||[]).length;if(KTFP&&KTFP.k===k)return KTFP;
 const K=G.filter(g=>{const s=stanje(g);return!s.iskl&&s.kat==="Krava"}),ml=K.map(ktMl).filter(v=>v!=null),la=K.map(g=>stanje(g).lakt).filter(v=>v>0),
  uz=K.map(g=>stanje(g).uz).filter(v=>v>0),gn=gxNajnoviji().map(r=>gxBr((r.v||{})["NET MERIT"])).filter(v=>v!=null),sr=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
 const bl={};K.forEach(g=>{const l=stanje(g).lakt,v=ktMl(g);if(l>0&&v!=null)(bl[l]=bl[l]||[]).push(v)});KTFP={k,bl:Object.fromEntries(Object.entries(bl).map(([l,a])=>[l,{ml:sr(a),n:a.length}])),n:K.length,ml:sr(ml),nml:ml.length,la:sr(la),uz:sr(uz),nm:sr(gn),nnm:gn.length};return KTFP}
/* PROCENA GRLA I ANALIZA (Vladimir 25.12.2026): numerisani delovi, ljudskim rečima, bez ponavljanja onoga što se vidi u grafikonu; na kraju predlog */
const KT_IME={"NM$":"NM$","FM$":"FM$","TPI":"TPI","MILK":"mleko","MM":"mlečna mast","PT":"protein","PL":"dužina proizvodnog veka (PL)","SCS":"somatske ćelije (SCS)","zMAS":"otpornost na mastitis","CCR":"plodnost krava (CCR)","HCR":"plodnost junica (HCR)","UDC":"vime (UDC)","FLC":"noge (FLC)"};
function ktOcena(g,r){if(!g)return"";const F=ktFarma(),s=stanje(g),T=[],pr=(a,b)=>Math.round((a/b-1)*100),fk=v=>nrF(v)+" kg",im=o=>KT_IME[o.c.s]||o.c.s,bol=(o,x)=>x!=null&&(o.man?o.v<x:o.v>x),slab=(o,x)=>x!=null&&(o.man?o.v>x:o.v<x);
 let pred=[];
 /* 1. genomika */
 if(r){const{S,SL,SLt,YG}=ktS(r),n=S.length;if(n){const bf=S.filter(o=>bol(o,o.far)).length,bs=S.filter(o=>bol(o,o.srb)).length,bc=S.filter(o=>bol(o,o.cd)).length;
   const jak=S.filter(o=>bol(o,o.far)&&bol(o,o.srb)&&bol(o,o.cd)),sl=S.filter(o=>slab(o,o.far));
   let x=`<b>Genomski profil.</b> Od ${n} osobina koje pratimo, grlo je bolje od proseka farme u <b>${bf}</b>, od proseka Srbije za grla rođena u istom periodu (${esc(SL)}, ${esc(String(SLt).replace(/^.*\(|\)$/g,""))}) u <b>${bs}</b>, a od američkog proseka (CDCB) za ${esc(YG)}. godište u <b>${bc}</b>. `;
   x+=bc>=n*0.6?"Grlo je dobro i po svetskim merilima za svoje godište.":bf>=n*0.6&&bs>=n*0.6?"Za naše prilike grlo je dobro, ali za svetskim nivoom svog godišta zaostaje.":bf<n*0.5?"Grlo je genetski slabije od većine grla na farmi.":"Grlo je na nivou farme.";
   x+=`<ul class="ktul">${jak.length?`<li>Jake strane (bolje od sva tri proseka): <b>${jak.map(im).join(", ")}</b>.</li>`:""}${sl.length?`<li>Slabije strane (ispod proseka farme): ${sl.map(o=>`<b>${im(o)}</b> (${gxFm(o.v)}, farma ${gxFm(o.far)})`).join(", ")}.</li>`:"<li>Nema osobine u kojoj je grlo ispod proseka farme.</li>"}</ul>`;T.push(x);
   if(sl.length)pred.push(`pri izboru bika tražiti bika koji popravlja <b>${sl.map(im).join(" i ")}</b>, uz obaveznu proveru srodstva`);
   const nm=S.find(o=>o.c.s==="NM$");if(nm&&bol(nm,nm.far)&&bol(nm,nm.srb))pred.push("grlo je vredno za dalju selekciju – ženski podmladak od njega zadržati na farmi");else if(nm&&slab(nm,nm.far))pred.push("od ovog grla ne treba praviti priplodni podmladak – bolje je osemeniti ga tovnim semenom")}}
 else{T.push("<b>Genomski profil.</b> Grlo nije genomski testirano, pa se njegova vrednost procenjuje samo po poreklu.");pred.push("genomski testirati grlo, ili bar njegovu žensku telad, da bi se znala prava vrednost")}
 /* 2. proizvodnja */
 const ml=ktMl(g),ist=s.lakt>0&&F.bl[s.lakt]&&F.bl[s.lakt].n>=10?F.bl[s.lakt]:null,pm=ist?ist.ml:F.ml;
 if(ml!=null&&pm){const p=pr(ml,pm);T.push(`<b>Proizvodnja.</b> Poslednja laktacija ${fk(ml)} mleka – ${Math.abs(p)<3?"na nivou proseka":p>0?`<b style="color:#1b7a34">${p}% iznad proseka ▲</b>`:`<b style="color:#b3001b">${-p}% ispod proseka ▼</b>`} ${ist?`krava u istoj (${s.lakt}.) laktaciji (${fk(pm)}, ${ist.n} krava)`:`krava na farmi (${fk(pm)}, ${F.nml} krava)`}.${r&&p<0?" Genetski potencijal za mleko treba uporediti sa ishranom i uslovima – deo razlike može biti i u držanju.":""}`)}
 else if(s.kat==="Krava")T.push("<b>Proizvodnja.</b> Nema upisane zaključene laktacije, pa se proizvodnja ne može porediti sa farmom.");
 else if(!s.iskl)T.push(`<b>Proizvodnja.</b> ${esc(katP(s))} – još nema proizvodnju.`);
 /* 3. proizvodni vek */
 if(s.iskl)T.push(`<b>Status.</b> Grlo nije više na farmi od ${esc(dmy(s.iskl.d))}${(()=>{const R=[s.iskl.nacin,s.iskl.razlog].filter(x=>x&&!/^isklju[čc]ena$/i.test(String(x).trim()));return R.length?" – "+esc(R.join(", "))+".":""})()}`);
 else if(s.kat==="Krava"){const l=s.lakt||0;if(l>0&&F.la)T.push(`<b>Proizvodni vek.</b> Grlo je u ${l}. laktaciji, ima ${zr(s.uz,1)} meseci; prosečna krava na farmi je u ${String(F.la.toFixed(1)).replace(".",",")}. laktaciji i ima ${zr(F.uz,1)} meseci – ${l>F.la+0.5?"grlo je duže u proizvodnji od proseka, što je dobar znak zdravlja i plodnosti":l<F.la-0.5?"grlo je mlađe od prosečne krave, pa se vek još ne može oceniti":"oko proseka farme"}.`);
  else if(F.uz&&s.uz)T.push(`<b>Proizvodni vek.</b> Grlo ima ${zr(s.uz,1)} meseci, a prosečna krava na farmi ${zr(F.uz,1)}. Broj laktacija nije upisan, pa vek ne možemo tačno oceniti – ${s.uz<F.uz?"grlo je mlađe od proseka":"grlo je starije od proseka, što govori da se dobro drži"}.`)}
 /* 4. potomstvo */
 const ms=[norm(g.ib),g.markica?norm(g.markica):null,g.idBroj?norm(g.idBroj):null].filter(Boolean),Dk=G.filter(x=>x.majka&&ms.includes(norm(x.majka)));
 if(!Dk.length)T.push("<b>Potomstvo.</b> Grlo nema kćerki u stadu.");
 else{const na=Dk.filter(x=>!stanje(x).iskl).length,km=Dk.map(ktMl).filter(v=>v!=null),kn=Dk.map(x=>{const q=mkGen(x);return q?gxBr((q.v||{})["NET MERIT"]):null}).filter(v=>v!=null),sr=a=>a.reduce((x,y)=>x+y,0)/a.length;
  let x=`<b>Potomstvo.</b> ${Dk.length} ${Dk.length===1?"kćerka":Dk.length<5?"kćerke":"kćerki"} u evidenciji, od toga ${na} na farmi.`;
  if(km.length&&F.ml){const p=pr(sr(km),F.ml);x+=` Kćerke koje su završile laktaciju (${km.length}) daju prosečno ${fk(sr(km))} – ${Math.abs(p)<3?"na nivou farme":p>0?`<b style="color:#1b7a34">${p}% iznad proseka ▲</b>`:`<b style="color:#b3001b">${-p}% ispod proseka ▼</b>`}.`}else x+=" Nijedna kćerka još nije završila laktaciju.";
  if(kn.length&&F.nm!=null){const d=sr(kn)-F.nm;x+=` Testirane kćerke (${kn.length}) imaju prosečan NM$ ${gxFm(sr(kn))}, što je ${gxFm(Math.abs(d))} $ ${d>=0?"bolje ▲":"slabije ▼"} od proseka farme.`}T.push(x)}
 /* 5. predlog */
 if(pred.length)T.push(`<b>Predlog.</b> ${pred.map((p,i)=>(i?"; ":"")+p).join("").replace(/^./,c=>c.toUpperCase())}.`);
 return`<div class="kts"><h3 class="ktn">Procena grla i analiza</h3><ol class="ktol">${T.map(x=>`<li>${x}</li>`).join("")}</ol><p class="zn" style="margin:4px 0 0">Kako čitati grafikon: ▲ bolje od proseka, ▼ slabije (kod SCS i zMAS manja vrednost je bolja). Mleko, MM i PT su u funtama (lb), kao u CDCB. Srbija – grla rođena u istom kvartalu kao ovo grlo; CDCB – isto godište.</p></div>`}
