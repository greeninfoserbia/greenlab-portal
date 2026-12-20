/* NAZIV GRLA po američkom obrascu (Vladimir, 20.12.2026): naziv farme + skraćeno ime oca + naziv grla (dok grlo nema svoje ime: broj markice).
   Ne upisuje se, nego se uvek računa: kad se ispravi otac, ime ili naziv farme, naziv je odmah tačan svuda.
   Farma = farma rođenja: polje „Farma rođenja“ kod grla, inače kratak naziv stada; uvezeno grlo (markica druge zemlje) bez te farme nosi „UVOZ“. */
const NZ_IZ={"PINE-TREE MESSI":"MESSI","COME ON":"COME ON","MIRABELL SOUND SYSTEM":"SOUND SYSTEM","BOMAZ TOP DOG-ET":"TOP DOG","D. OH MY GOD-ET":"OH MY GOD","LA-CA-DE-LE DULCE NOCHE-E":"DULCE NOCHE"};
const nzVel=s=>String(s||"").toLocaleUpperCase("sr-Latn").replace(/\s+/g," ").trim();
/* M.RESOLVE TRY ME-ET → TRY ME, E-T. J CHAGRIN-ET → CHAGRIN, SAUNA P RC SAN PP RC → SAN */
function nzBik(n){if(!n||pseudo(n))return"";const B=bk(n);if(B&&B.kratko)return nzVel(B.kratko);const x=nzVel(B?B.naziv:n),et=/[-\s]ET$/.test(x);if(NZ_IZ[x])return NZ_IZ[x];
 if(B&&!et&&((B.punoIme&&nzVel(B.punoIme)!==x)||(B.naab&&!B.punoIme)))return x;
 const W=x.split(" "),rep=/^(ET|TW|ETN|ETS|ETM|TV|TL|RED|P|PP|PRC|RDC|RC|PO|POS|CRI|E|\d+)$/;let w=W.map(v=>v);
 while(w.length){let z=w.pop().replace(/-$/,"");for(;;){const m=z.match(/^(.+)-(ET|RED|P|PP|E|CRI)$/);if(!m)break;z=m[1]}if(!rep.test(z)||!w.length)return z.replace(/^[A-Z]{1,3}\./,"")||x}return x}
const nzStado=s=>s?nzVel(s.prefiks||String(s.naziv||"").replace(/\(.*?\)/g,"").split(" – ")[0]):"";
const nzUvoz=g=>{const m=String(g.markica||g.idBroj||"").toUpperCase().match(/^([A-Z]{2})\s?\d{6,}/);return!!m&&m[1]!=="RS"};
const nzGrlo=g=>[g.farmaRodj?nzVel(g.farmaRodj):nzUvoz(g)?"UVOZ":nzStado(STADA.find(s=>s.id===g.stadoId)||st()),nzBik(g.otac),nzVel(g.ime||g.markica||g.idBroj||g.ib)].filter(Boolean).join(" ");
