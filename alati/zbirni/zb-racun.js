/* ZBIRNI GENOMSKI IZVEŠTAJ – proračun (samo čita farme.json i katalog bikova). node zb-racun.js [stadoId] */
const fs=require("fs"),SID=process.argv[2]||"pusin-tornjos";
const F=require("./farme.json"),O=F[SID];
const iso=d=>String(d||"").slice(0,10);
const kvOf=d=>{const m=iso(d).match(/^(\d{4})-(\d\d)/);return m?m[1]+" Q"+Math.ceil(+m[2]/3):""};
const num=v=>{if(v==null||v==="")return null;const x=+String(v).replace(",",".");return isFinite(x)?x:null};
const avg=a=>{const x=a.filter(v=>v!=null);return x.length?x.reduce((s,v)=>s+v,0)/x.length:null};
const sd=a=>{const x=a.filter(v=>v!=null),m=avg(x);return x.length>1?Math.sqrt(x.reduce((s,v)=>s+(v-m)**2,0)/(x.length-1)):null};
/* osobine: lab kolona, kolona kataloga, kratko ime, ljudsko ime, smer (1 veće bolje, -1 manje bolje), jedinica, lbs->kg */
const T=[
 ["NET MERIT","NM$","NM$","neto zarada (NM$)",1,"$"],
 ["TPI","TPI","TPI","TPI",1,""],
 ["CHEESE MERIT","CM$","CM$","sirna zarada (CM$)",1,"$"],
 ["MILK","PTAM","Mleko","mleko",1,"kg",1],
 ["FAT","PTAF","Mast","mlečna mast",1,"kg",1],
 ["PROTEIN","PTAP","Protein","protein",1,"kg",1],
 ["FAT PERCENT","PTAF%","Mast %","% masti",1,"%"],
 ["PROTEIN PERCENT","PTAP%","Prot. %","% proteina",1,"%"],
 ["PRODUCTIVE LIFE","PL","PL","dužina proizvodnog veka",1,"mes."],
 ["LIVABILITY","LIV","LIV","preživljavanje krava",1,"%"],
 ["DAUGHTER PREGNANCY RATE","DPR","DPR","steonost kćeri (DPR)",1,"%"],
 ["COW CONCEPTION RATE","CCR","CCR","koncepcija krava",1,"%"],
 ["HEIFER CONCEPTION RATE","HCR","HCR","koncepcija junica",1,"%"],
 ["SOMATIC CELL SCORE","SCS","SCS","somatske ćelije",-1,""],
 ["MASTITITS","MAST","Mastitis","otpornost na mastitis",1,""],
 ["PTAT","PTAT","PTAT","eksterijer (tip)",1,""],
 ["UDC","UDC","UDC","vime",1,""],
 ["FLC","FLC","FLC","noge",1,""],
 ["DAUGHTER CALVING EASE","DCE","DCE","lakoća teljenja kćeri",-1,"%"],
];
const LBS=0.4536;
const tv=(o,t)=>{const v=num(o[t[0]]);return v==null?null:(t[6]?v*LBS:v)};
/* grla i genomika */
const G=new Map(O.ghGrla.map(g=>[g.id,g]));
const ISK=new Set(O.ghDogadjaji.filter(e=>e.vrsta==="iskljucenje").map(e=>e.grloId));
const R=O.ghGenom.map(x=>{const g=G.get(x.grloId)||{};const dr=g.datumRodjenja||x.datumRodj;return{gid:x.id,id:x.grloId,mk:g.markica||"",ib:g.ib||x.ib,dr,kv:kvOf(dr),god:iso(dr).slice(0,4),akt:!ISK.has(x.grloId),v:x.v||{},otac:String((x.v||{})["SIRE NAME"]||x.otac||"").trim(),naab:String((x.v||{})["SIRE NAAB"]||"").trim(),inb:num((x.v||{})["gINB"]),efi:num((x.v||{})["gEFI"])}}).filter(r=>r.kv);
const A=R.filter(r=>r.akt);
/* Srbija po kvartalu, CDCB po godini */
const SRB=(F.ghGenomSrbija.find(d=>d.id==="2026-12")||{}).kvartali||{};
const CD=((F.ghSifarnici.find(x=>x.id==="cdcbProseci")||{}).izdanja||{})["2026-12"]||{god:{}};
const srbKv=(kv,t)=>{const k=SRB[kv];if(!k||!k.n||k.n<20)return null;const v=num(k.p[t[0]]);return v==null?null:(t[6]?v*LBS:v)};
const srbGod=(god,t)=>{let s=0,n=0;for(const q of[1,2,3,4]){const k=SRB[god+" Q"+q];if(k&&k.n){const v=num(k.p[t[0]]);if(v!=null){s+=v*k.n;n+=k.n}}}return n?(t[6]?s/n*LBS:s/n):null};
const cdGod=(god,t)=>{const y=CD.god[god];if(!y)return null;const v=num(y.p[t[0]]);return v==null?null:(t[6]?v*LBS:v)};
/* tabela po kvartalima */
const KV=[...new Set(R.map(r=>r.kv))].sort();
const sred=(L,t)=>avg(L.map(r=>tv(r.v,t)));
const kvT=KV.map(kv=>{const L=R.filter(r=>r.kv===kv),god=kv.slice(0,4);return{kv,god,n:L.length,akt:L.filter(r=>r.akt).length,inb:avg(L.map(r=>r.inb)),srbN:(SRB[kv]||{}).n||0,
 t:Object.fromEntries(T.map(t=>[t[2],{f:sred(L,t),s:srbKv(kv,t),c:cdGod(god,t)}])),
 oc:Object.entries(L.reduce((m,r)=>{if(r.otac)m[r.otac]=(m[r.otac]||0)+1;return m},{})).sort((a,b)=>b[1]-a[1]).slice(0,4)}});
const GOD=[...new Set(R.map(r=>r.god))].sort();
const godT=GOD.map(god=>{const L=R.filter(r=>r.god===god);return{god,n:L.length,akt:L.filter(r=>r.akt).length,inb:avg(L.map(r=>r.inb)),t:Object.fromEntries(T.map(t=>[t[2],{f:sred(L,t),s:srbGod(god,t),c:cdGod(god,t)}]))}});
/* aktivno stado: proseci i SD, poređenje sa CDCB istog godišta (prosek razlika po grlu) */
const herd=Object.fromEntries(T.map(t=>{const x=A.map(r=>tv(r.v,t));const dc=A.map(r=>{const a=tv(r.v,t),c=cdGod(r.god,t);return a==null||c==null?null:a-c});const ds=A.map(r=>{const a=tv(r.v,t),s=srbKv(r.kv,t)??srbGod(r.god,t);return a==null||s==null?null:a-s});return[t[2],{m:avg(x),sd:sd(x),dC:avg(dc),dS:avg(ds),n:x.filter(v=>v!=null).length}]}));
/* katalog bikova */
/* cenovnik WWS: zbCen(naab) -> {kat,cK,euK,cS,euS} ili null; undefined = cenovnik nije učitan (tada se gleda ceo katalog) */
const zbCen=/*CEN*/(()=>{const p=__dirname+"/cen-ho.json";if(!fs.existsSync(p))return()=>undefined;const J=JSON.parse(fs.readFileSync(p,"utf8"));const k=n=>{const m=String(n||"").toUpperCase().replace(/[^0-9A-Z]/g,"").match(/^0*(\d{1,3})([A-Z]{2})0*(\d+)$/);return m?m[1]+m[2]+m[3]:""};return n=>J[k(n)]||null})();
const csv=fs.readFileSync("C:/Users/User/Desktop/genomic za greenbazu/select-sires-holstein-12-2026.csv","utf8").replace(/^\ufeff/,"");
const par=l=>{const o=[];let c="",q=false;for(const ch of l){if(ch==="\""){q=!q}else if(ch===","&&!q){o.push(c);c=""}else c+=ch}o.push(c);return o};
const CL=csv.split(/\r?\n/).filter(Boolean),H=par(CL[0]);
const B=CL.slice(1).map(par).map(r=>{const o={};H.forEach((h,i)=>o[h]=r[i]);return o}).map(o=>({naab:o.NAAB,ime:o.Name,reg:o["Registration Name"],lin:o["Lineups/Designations"]||"",nx:/NXGEN/.test(o["Lineups/Designations"]||""),stack:(o["Sire Stack"]||"").split(/\s+x\s+/i).map(s=>s.trim()).filter(Boolean),efi:num(o.EFI),gfi:num(o.GFI),rel:num(o.Rel),beta:o["Beta-Casein"],kapa:o["Kappa-Casein"],sexed:/GENDER_SELECTED/.test(o["Lineups/Designations"]||""),
 v:Object.fromEntries(T.map(t=>{const x=num(o[t[1]]);return[t[2],x==null?null:(t[6]?x*LBS:x)]})),cfp:num(o.CFP)!=null?num(o.CFP)*LBS:null}));
/* srodstvo bik – krava: otac bika / MGS bika prema ocu krave */
const nz=s=>String(s||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
const isti=(lab,st)=>{const a=nz(lab),b=nz(st);if(!a||!b||b.length<4)return false;return a===b||a.endsWith(b)||b.endsWith(a)};
const rizik=(b,r)=>{const [s,mgs,mggs]=b.stack;if(s&&isti(r.otac,s))return 12.5;if(isti(r.otac,b.ime))return 25;if(mgs&&isti(r.otac,mgs))return 6.25;if(mggs&&isti(r.otac,mggs))return 3.125;return 0};
B.forEach(b=>{const rz=A.map(r=>rizik(b,r));b.zab=rz.filter(x=>x>=12.5).length;b.gr=rz.filter(x=>x>=6.25&&x<12.5).length;b.r3=rz.filter(x=>x>0&&x<6.25).length;b.zabPct=A.length?b.zab/A.length*100:0});
/* slabosti farme: osobine (bez zbirnih indeksa) gde je stado najviše ispod CDCB, u jedinicama SD kataloga */
const bsd=Object.fromEntries(T.map(t=>[t[2],sd(B.map(b=>b.v[t[2]]))]));
const SAMO=["Mleko","Mast","Protein","PL","LIV","DPR","CCR","HCR","SCS","Mastitis","UDC","FLC","PTAT","DCE"];
const slab=SAMO.map(k=>{const t=T.find(x=>x[2]===k),h=herd[k];if(h.dC==null)return null;return{k,ime:t[3],z:t[4]*h.dC/(bsd[k]||1),dC:h.dC,dS:h.dS}}).filter(Boolean).sort((a,b)=>a.z-b.z);
const slabK=slab.slice(0,4).map(x=>x.k);
/* izbor bikova */
/* dostupnost po cenovniku: najmanje 100 EU doza */
const ZB_MIN_DOZA=100;
B.forEach(b=>{const c=zbCen(b.naab);b.cen=c||null;b.imaCen=c!==undefined;b.dostS=c===undefined?true:!!(c&&c.ok!==false&&c.euS>=(c.min||ZB_MIN_DOZA));b.dostK=c===undefined?true:!!(c&&c.ok!==false&&c.euK>=(c.min||ZB_MIN_DOZA));/* ok = pravila cenovnika i nije ALLOCATED */if(c&&c.kat==="NXGEN")b.nx=true;b.kat=c?c.kat:""});
const CEN_OK=B.some(b=>b.imaCen);
const ok=b=>b.sexed&&b.dostS&&b.v["NM$"]!=null&&b.zabPct<10&&b.gfi!=null;
const P=B.filter(ok);
const izaberi=(ocena,uslov)=>{const L=P.filter(uslov||(()=>true)).map(b=>({b,o:ocena(b)})).filter(x=>x.o!=null).sort((x,y)=>y.o-x.o);const out=[],linije=new Set();
 for(const {b} of L){if(out.length>=3)break;const lin=nz(b.stack[0]);if(linije.has(lin))continue;out.push(b);linije.add(lin)}
 if(!out.some(b=>b.nx)){const nx=L.slice(0,12).find(x=>x.b.nx&&!linije.has(nz(x.b.stack[0])));if(nx)out[2]=nx.b}
 return out};
const medNM=(()=>{const x=P.map(b=>b.v["NM$"]).sort((a,b)=>a-b);return x[Math.floor(x.length*0.6)]})();
const optA=izaberi(b=>b.v["NM$"]);
const zImp=b=>slabK.reduce((s,k)=>{const t=T.find(x=>x[2]===k),v=b.v[k];return v==null?s:s+t[4]*(v-herd[k].m)/(bsd[k]||1)},0);
const optB=izaberi(zImp,b=>b.v["NM$"]>=medNM&&!optA.includes(b));
const optC=izaberi(b=>b.cfp,b=>b.v.PL>=1.5&&b.v.SCS<=2.9&&!optA.includes(b)&&!optB.includes(b));
/* 2. VO grupa: konvencionalno seme sa EU dozama, cena do sredine ponude, najviši NM$, različite linije, bez NxGEN */
const kCene=B.filter(b=>b.dostK&&b.cen&&b.cen.cK>0).map(b=>b.cen.cK).sort((a,b)=>a-b),kMed=kCene.length?kCene[Math.floor(kCene.length/2)]:null;
const optD=(()=>{if(!CEN_OK||kMed==null)return[];const L=B.filter(b=>b.dostK&&!b.nx&&b.v["NM$"]!=null&&b.gfi!=null&&b.zabPct<10&&b.cen&&b.cen.cK>0&&b.cen.cK<=kMed&&![...optA,...optB,...optC].includes(b)).sort((x,y)=>y.v["NM$"]-x.v["NM$"]);const o=[],ln=new Set();for(const b of L){if(o.length>=3)break;const l=nz(b.stack[0]);if(ln.has(l))continue;o.push(b);ln.add(l)}return o})();
/* vodeća i najslabija grla (aktivna) po NM$; jake/slabe strane prema proseku stada (±0,75 SD) */
const strane=r=>{const J=[],S=[];SAMO.forEach(k=>{const t=T.find(x=>x[2]===k),v=tv(r.v,t),h=herd[k];if(v==null||h.sd==null)return;const z=t[4]*(v-h.m)/h.sd;if(z>=0.75)J.push([k,t[3],z]);else if(z<=-0.75)S.push([k,t[3],z])});return{J:J.sort((a,b)=>b[2]-a[2]).slice(0,4),S:S.sort((a,b)=>a[2]-b[2]).slice(0,3)}};
const nmK=T[0];const As=A.filter(r=>tv(r.v,nmK)!=null).sort((a,b)=>tv(b.v,nmK)-tv(a.v,nmK));
const q=Math.max(1,Math.round(As.length*0.25));
const vod=As.slice(0,15).map(r=>({...r,nm:tv(r.v,nmK),tpi:tv(r.v,T[1]),...strane(r)}));
const dno=As.slice(-q);
/* očevi sa bar 3 testirane kćeri */
const oc=Object.entries(R.reduce((m,r)=>{if(r.otac)(m[r.otac]=m[r.otac]||[]).push(r);return m},{})).filter(([,L])=>L.length>=3).map(([o,L])=>({o,n:L.length,t:Object.fromEntries(T.map(t=>[t[2],sred(L,t)])),kv:[...new Set(L.map(r=>r.kv))].sort()})).sort((a,b)=>b.t["NM$"]-a.t["NM$"]);
[...optA,...optB,...optC,...optD].forEach(b=>{b.konf=A.map(r=>({mk:r.mk,otac:r.otac,f:rizik(b,r)})).filter(x=>x.f>=3.125)});
const cdYr=Object.keys(CD.god).map(y=>[y,cdGod(y,T[0])]).filter(x=>x[1]!=null);
const srod=B.filter(b=>b.zab>0||b.gr>0).map(b=>({ime:b.ime,nx:b.nx,stack:b.stack,zab:b.zab,gr:b.gr}));
/* VO grupe po programu (gxRang), samo aktivna grla */
const VOF=JSON.parse(fs.readFileSync(__dirname+"/zb-vo-"+SID+".json","utf8")).R;
const KLJ=["NM$","TPI","Mleko","Mast","Protein","PL","DPR","SCS","UDC"];
const voGr=r=>(VOF[r.gid]||{}).gr||0;
const vo=[1,2,3].map(gr=>{const L=A.filter(r=>voGr(r)===gr);return{gr,n:L.length,elita:L.filter(r=>(VOF[r.gid]||{}).elita).length,t:Object.fromEntries(T.map(t=>[t[2],sred(L,t)])),min:Math.min(...L.map(r=>tv(r.v,T[0]))),max:Math.max(...L.map(r=>tv(r.v,T[0])))}});
/* majke grla iz 1.VO koje su na farmi */
const n10=x=>String(x||"").replace(/\D/g,"").slice(-10);const GM=new Map(O.ghGrla.map(g=>[n10(g.markica),g]));
const maj=new Map();A.filter(r=>voGr(r)===1).forEach(r=>{const g=G.get(r.id)||{},m=GM.get(n10(g.majka));if(m&&!ISK.has(m.id))maj.set(m.id,m)});
const RT=new Map(R.map(r=>[r.id,r]));const majL=[...maj.values()];
const maj1={n:majL.length,test:majL.filter(m=>RT.has(m.id)).length,gr:[1,2,3].map(gr=>majL.filter(m=>RT.has(m.id)&&voGr(RT.get(m.id))===gr).length),bezTesta:majL.filter(m=>!RT.has(m.id)).length};
/* NxGEN u katalogu */
const nxL=B.filter(b=>b.nx&&b.v["NM$"]!=null),neL=B.filter(b=>!b.nx&&b.v["NM$"]!=null),top20=B.filter(b=>b.v["NM$"]!=null).sort((a,b)=>b.v["NM$"]-a.v["NM$"]).slice(0,20);
const nxS={n:nxL.length,uk:B.length,nm:avg(nxL.map(b=>b.v["NM$"])),nmOst:avg(neL.map(b=>b.v["NM$"])),top20:top20.filter(b=>b.nx).length,t:Object.fromEntries(KLJ.map(k=>[k,[avg(nxL.map(b=>b.v[k])),avg(neL.map(b=>b.v[k]))]])),pro:nxL.filter(b=>/PRO/.test(b.lin)).length};
const out={vo,maj1,nxS,srod,cdYr,SID,naziv:(F.stada.find(s=>s.id===SID)||{}).naziv,n:R.length,nAkt:A.length,T:T.map(t=>({k:t[2],ime:t[3],smer:t[4],jed:t[5]})),kvT,godT,herd,slab,slabK,optA,optB,optC,optD,cenOk:CEN_OK,nDostS:B.filter(b=>b.sexed&&b.dostS).length,nDostK:B.filter(b=>b.dostK).length,vod,dnoN:dno.length,dnoNM:avg(dno.map(r=>tv(r.v,nmK))),topNM:avg(As.slice(0,q).map(r=>tv(r.v,nmK))),oc,inbA:avg(A.map(r=>r.inb)),inbMax:Math.max(...A.map(r=>r.inb).filter(v=>v!=null)),inbOver:A.filter(r=>r.inb!=null&&r.inb>avg(A.map(x=>x.inb))+2).length,bsd,medNM,nBik:B.length,nPool:P.length};
fs.writeFileSync("zb-podaci.json",JSON.stringify(out,null,1));
/* kontrolni ispis */
console.log(out.naziv,"testirano",out.n,"aktivno",out.nAkt,"| kvartala",KV.length,KV.join(","));
kvT.forEach(k=>console.log(k.kv,"n",k.n,"akt",k.akt,"NM",k.t["NM$"].f?.toFixed(0),"srb",k.t["NM$"].s?.toFixed(0),"cd",k.t["NM$"].c?.toFixed(0),"| očevi",k.oc.map(x=>x.join(":")).join(" ")));
console.log("STADO (aktivno) NM",herd["NM$"].m.toFixed(1),"dC",herd["NM$"].dC.toFixed(1),"dS",herd["NM$"].dS?.toFixed(1));
console.log("slabosti:",slab.map(s=>s.k+" "+s.z.toFixed(2)).join(", "));
const pb=b=>`${b.ime}${b.nx?" [NxGEN]":""} NM ${b.v["NM$"]} TPI ${b.v.TPI} CFP ${b.cfp?.toFixed(0)} PL ${b.v.PL} SCS ${b.v.SCS} DPR ${b.v.DPR} GFI ${b.gfi} stack ${b.stack.join(">")} zab ${b.zab} 6,25:${b.gr}`;
console.log("A:",optA.map(pb).join("\n   "));console.log("B:",optB.map(pb).join("\n   "));console.log("C:",optC.map(pb).join("\n   "));
console.log("vodeća:",vod.slice(0,5).map(r=>r.mk+" NM "+r.nm.toFixed(0)+" "+r.otac).join(" | "));
console.log("očevi:",oc.slice(0,6).map(o=>o.o+" n"+o.n+" NM "+o.t["NM$"].toFixed(0)).join(" | "),"... ukupno",oc.length);
console.log("inb stado",out.inbA.toFixed(2),"max",out.inbMax,"| pool bikova",P.length,"od",B.length,"| medNM",medNM);
const zz=B.filter(b=>b.zab>0||b.gr>0);console.log("bikova sa srodstvom:",zz.length,zz.slice(0,8).map(b=>b.ime+" ("+b.stack.join(">")+") 12,5%:"+b.zab+" 6,25%:"+b.gr).join(" | "));
const imena=[...new Set(A.map(r=>r.otac))];console.log("očevi krava:",imena.join(", "));
const st=[...new Set(B.flatMap(b=>b.stack))];console.log("očevi iz kataloga koji se poklapaju sa očevima krava:",imena.filter(o=>st.some(s=>isti(o,s))).join(", "));
