// VO grupe po kodu programa (gxRang) – samo čita. node zb-vo.js [stadoId]
const start=require("./pravo.js"),fs=require("fs"),SID=process.argv[2]||"pusin-tornjos";
(async()=>{const{b,g,srv,E}=await start(18031);
 const r=await g.evaluate((sid)=>{ucitajPravo(sid);const L=gxNajnoviji(),R=gxRang(L);return{rang:typeof GXRANG!=="undefined"?GXRANG:"?",n:L.length,R}},SID);
 fs.writeFileSync("zb-vo-"+SID+".json",JSON.stringify(r));const c={};Object.values(r.R).forEach(x=>{const k=x.elita?"elita":"gr"+x.gr;c[k]=(c[k]||0)+1});console.log(SID,"rang po",r.rang,"| grla",r.n,c,E.slice(0,2));await b.close();srv.close()})();
