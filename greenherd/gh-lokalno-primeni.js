/* GreenHerd lokalno: pravila upisa (set, set merge, update, delete) – isti kod koriste lokalni server i program (22.12.2026) */
(function(){
const jeObj=v=>!!v&&typeof v==="object"&&!Array.isArray(v)&&!("__ts" in v)&&!("__del" in v)&&!("__geo" in v)&&!("__ref" in v)&&!("__b64" in v)&&!("__srv" in v)&&!("__inc" in v)&&!("__au" in v)&&!("__ar" in v);
const isti=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const posebno=(st,v)=>{if(v&&typeof v==="object"&&!Array.isArray(v)){if(v.__del)return undefined;if(v.__srv)return{__ts:Date.now()};if(v.__inc!==undefined)return(typeof st==="number"?st:0)+v.__inc;
  const A=Array.isArray(st)?st:[];if(v.__au)return A.concat(v.__au.filter(x=>!A.some(y=>isti(x,y))));if(v.__ar)return A.filter(y=>!v.__ar.some(x=>isti(x,y)))}return v};
const cisto=v=>{if(Array.isArray(v))return v.map(cisto);if(v&&typeof v==="object"){if(!jeObj(v)){const r=posebno(undefined,v);return r&&typeof r==="object"&&!Array.isArray(r)&&!jeObj(r)?r:cisto(r)}
  const o={};for(const k in v){const r=cisto(v[k]);if(r!==undefined)o[k]=r}return o}return v};
const spoji=(st,nov)=>{const o=Object.assign({},jeObj(st)?st:{});for(const k in nov){const v=nov[k];if(jeObj(v))o[k]=spoji(o[k],v);else{const r=posebno(o[k],v);if(r===undefined)delete o[k];else o[k]=Array.isArray(r)?cisto(r):r}}return o};
function primeni(K0,op){const i=op.path.lastIndexOf("/"),kol=op.path.slice(0,i),id=op.path.slice(i+1);if(!kol||!id)throw new Error("los put "+op.path);
  const K=K0[kol]||(K0[kol]={}),st=K[id];
  if(op.op==="delete"){delete K[id];return}
  if(op.op==="set"){K[id]=op.merge?spoji(st,op.data):cisto(op.data);return}
  if(op.op==="update"){if(st===undefined)throw new Error("NEMA DOKUMENTA "+op.path);const o=JSON.parse(JSON.stringify(st));
    for(const k in op.data){const p=k.split(".");let c=o;for(let j=0;j<p.length-1;j++){if(!jeObj(c[p[j]]))c[p[j]]={};c=c[p[j]]}
      const v=op.data[k],r=jeObj(v)?cisto(v):posebno(c[p[p.length-1]],v);if(r===undefined)delete c[p[p.length-1]];else c[p[p.length-1]]=r}
    K[id]=o;return}
  throw new Error("nepoznata operacija "+op.op)}
const API={primeni,spoji,cisto};
if(typeof module!=="undefined"&&module.exports)module.exports=API;else window.ghLokPrimeni=API;
})();
