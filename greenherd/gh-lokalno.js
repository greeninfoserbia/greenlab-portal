/* GreenHerd lokalno (22.12.2026): kad se program otvori sa http://localhost:17018, umesto baze na internetu
   koristi podatke sa ovog računara (C:\GREENHERD\PODACI preko lokalnog servera). Program se ne menja – ovo je zamena
   za ono malo funkcija Firebase-a koje GreenHerd koristi. Na internetu (github.io) ovaj fajl se ne učitava. */
(function(){
const P=window.ghLokPrimeni;
class Timestamp{constructor(s,n){this.seconds=s;this.nanoseconds=n||0}
  static fromMillis(ms){return new Timestamp(Math.floor(ms/1000),Math.round((ms%1000+1000)%1000*1e6))}
  static fromDate(d){return Timestamp.fromMillis(d.getTime())}static now(){return Timestamp.fromMillis(Date.now())}
  toMillis(){return this.seconds*1000+Math.floor(this.nanoseconds/1e6)}toDate(){return new Date(this.toMillis())}
  isEqual(o){return o instanceof Timestamp&&o.toMillis()===this.toMillis()}valueOf(){return String(this.toMillis()).padStart(16,"0")}toString(){return this.toDate().toString()}}
class GeoPoint{constructor(a,b){this.latitude=a;this.longitude=b}}
class FV{constructor(o){this.o=o}}
const FieldValue={delete:()=>new FV({__del:1}),serverTimestamp:()=>new FV({__srv:1}),increment:n=>new FV({__inc:n}),arrayUnion:(...a)=>new FV({__au:a.map(enk)}),arrayRemove:(...a)=>new FV({__ar:a.map(enk)})};
/* program -> zapis na disku */
function enk(v){if(v===undefined)return undefined;if(v===null)return null;if(v instanceof FV)return v.o;if(v instanceof Timestamp)return{__ts:v.toMillis()};if(v instanceof Date)return{__ts:v.getTime()};
  if(v instanceof GeoPoint)return{__geo:[v.latitude,v.longitude]};if(v&&v.__lokRef)return{__ref:v.path};if(Array.isArray(v))return v.map(enk).map(x=>x===undefined?null:x);
  if(typeof v==="object"){const o={};for(const k in v){const r=enk(v[k]);if(r!==undefined)o[k]=r}return o}if(typeof v==="number"&&!isFinite(v))return null;return v}
/* zapis na disku -> program */
function dek(v){if(Array.isArray(v))return v.map(dek);if(v&&typeof v==="object"){if("__ts" in v)return Timestamp.fromMillis(v.__ts);if("__geo" in v)return new GeoPoint(v.__geo[0],v.__geo[1]);if("__ref" in v)return DB.doc(v.__ref);
  const o={};for(const k in v)o[k]=dek(v[k]);return o}return v}
let K={},STANJE={},greska="";
const spremno=Promise.all([fetch("/podaci/baza",{cache:"no-store"}).then(r=>r.json()),fetch("/podaci/stanje",{cache:"no-store"}).then(r=>r.json())])
  .then(([b,s])=>{K=b.kolekcije||{};STANJE=s}).catch(e=>{greska="Lokalni podaci nisu učitani: "+e.message;console.error(greska)});
const greskaF=m=>{const e=new Error(m);e.code=m;return e};
const nId=()=>{const z="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";let s="";const r=crypto.getRandomValues(new Uint8Array(20));for(const x of r)s+=z[x%62];return s};
/* slušaoci (onSnapshot) */
const SL=new Set();const javi=kols=>{for(const l of SL)if(kols.has(l.kol))setTimeout(()=>{if(SL.has(l))l.okini()},0)};
async function posalji(ops){await spremno;if(greska)throw greskaF(greska);
  const r=await fetch("/podaci/upis",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ops})});const j=await r.json().catch(()=>({}));
  if(!r.ok||!j.ok)throw greskaF(j.greska||("upis nije uspeo ("+r.status+")"));
  const kols=new Set();for(const o of ops){P.primeni(K,o);kols.add(o.path.slice(0,o.path.lastIndexOf("/")))}javi(kols)}
const polje=(d,f)=>{if(f==="__name__"||(f&&f._docId))return d.__id;let c=d;for(const p of String(f).split(".")){if(c==null)return undefined;c=c[p]}return c};
const vr=x=>x&&typeof x==="object"&&"__ts" in x?x.__ts:x;
const uporedi=(a,b)=>{a=vr(a);b=vr(b);if(a===b)return 0;if(a===undefined||a===null)return -1;if(b===undefined||b===null)return 1;if(typeof a!==typeof b)return typeof a<typeof b?-1:1;return a<b?-1:1};
const prolazi=(d,[f,op,v])=>{const x=polje(d,f),w=enk(v),xv=vr(x),wv=vr(w),J=JSON.stringify;
  switch(op){case"==":return J(xv)===J(wv);case"!=":return x!==undefined&&J(xv)!==J(wv);case"<":return x!==undefined&&uporedi(x,w)<0;case"<=":return x!==undefined&&uporedi(x,w)<=0;
   case">":return x!==undefined&&uporedi(x,w)>0;case">=":return x!==undefined&&uporedi(x,w)>=0;case"in":return(w||[]).some(y=>J(vr(y))===J(xv));case"not-in":return x!==undefined&&!(w||[]).some(y=>J(vr(y))===J(xv));
   case"array-contains":return Array.isArray(x)&&x.some(y=>J(y)===J(w));case"array-contains-any":return Array.isArray(x)&&x.some(y=>(w||[]).some(z=>J(y)===J(z)))}throw greskaF("operator "+op+" nije podržan")};
function dSnap(ref,raw){return{id:ref.id,ref,exists:raw!==undefined,metadata:{fromCache:false,hasPendingWrites:false},data:()=>raw===undefined?undefined:dek(JSON.parse(JSON.stringify(raw))),get:f=>raw===undefined?undefined:dek(polje(raw,f))}}
class DocRef{constructor(path){this.__lokRef=1;this.path=path;const i=path.lastIndexOf("/");this.id=path.slice(i+1);this.parent=new ColRef(path.slice(0,i))}
  collection(s){return new ColRef(this.path+"/"+s)}
  async get(){await spremno;return dSnap(this,(K[this.parent.path]||{})[this.id])}
  set(d,o){return posalji([{op:"set",path:this.path,data:enk(d),merge:!!(o&&(o.merge||o.mergeFields))}])}
  update(a,b){let d=a;if(typeof a==="string"){d={};const L=[...arguments];for(let i=0;i<L.length;i+=2)d[L[i]]=L[i+1]}return posalji([{op:"update",path:this.path,data:enk(d)}])}
  delete(){return posalji([{op:"delete",path:this.path}])}
  onSnapshot(a,b,c){const next=typeof a==="function"?a:b,err=typeof a==="function"?b:c;const me=this;const l={kol:this.parent.path,okini(){try{next(dSnap(me,(K[me.parent.path]||{})[me.id]))}catch(e){console.error(e)}}};
    spremno.then(()=>{if(greska){if(err)err(greskaF(greska));return}SL.add(l);l.okini()});return()=>SL.delete(l)}
  isEqual(o){return o&&o.path===this.path}}
class Query{constructor(path,f,o,l){this.path=path;this._f=f||[];this._o=o||[];this._l=l}
  where(f,op,v){return new Query(this.path,[...this._f,[f,op,v]],this._o,this._l)}
  orderBy(f,s){return new Query(this.path,this._f,[...this._o,[f,s==="desc"?-1:1]],this._l)}
  limit(n){return new Query(this.path,this._f,this._o,n)}
  _rez(){const M=K[this.path]||{};let L=Object.keys(M).map(id=>Object.assign({__id:id},M[id]));for(const w of this._f)L=L.filter(d=>prolazi(d,w));
    for(const [f] of this._o)L=L.filter(d=>polje(d,f)!==undefined);
    L.sort((a,b)=>{for(const [f,s] of this._o){const r=uporedi(polje(a,f),polje(b,f));if(r)return r*s}return a.__id<b.__id?-1:a.__id>b.__id?1:0});
    if(this._l!==undefined)L=L.slice(0,this._l);
    const docs=L.map(d=>{const {__id,...raw}=d;return dSnap(new DocRef(this.path+"/"+__id),raw)});
    return{docs,size:docs.length,empty:!docs.length,forEach:f=>docs.forEach(f),docChanges:()=>docs.map((doc,i)=>({type:"added",doc,newIndex:i,oldIndex:-1})),metadata:{fromCache:false,hasPendingWrites:false},query:this}}
  async get(){await spremno;if(greska)throw greskaF(greska);return this._rez()}
  onSnapshot(a,b,c){const next=typeof a==="function"?a:b,err=typeof a==="function"?b:c;const me=this;const l={kol:this.path,okini(){try{next(me._rez())}catch(e){console.error(e)}}};
    spremno.then(()=>{if(greska){if(err)err(greskaF(greska));return}SL.add(l);l.okini()});return()=>SL.delete(l)}}
class ColRef extends Query{constructor(path){super(path);this.id=path.slice(path.lastIndexOf("/")+1)}
  doc(id){return new DocRef(this.path+"/"+(id===undefined?nId():id))}
  async add(d){const r=this.doc();await r.set(d);return r}}
class Batch{constructor(){this.ops=[]}
  set(r,d,o){this.ops.push({op:"set",path:r.path,data:enk(d),merge:!!(o&&(o.merge||o.mergeFields))});return this}
  update(r,d){this.ops.push({op:"update",path:r.path,data:enk(d)});return this}
  delete(r){this.ops.push({op:"delete",path:r.path});return this}
  commit(){return this.ops.length?posalji(this.ops):Promise.resolve()}}
const DB={collection:p=>new ColRef(p),doc:p=>new DocRef(p),batch:()=>new Batch(),enablePersistence:()=>Promise.resolve(),settings(){},
  runTransaction:async fn=>{const b=new Batch();const t={get:r=>r.get(),set:(r,d,o)=>(b.set(r,d,o),t),update:(r,d)=>(b.update(r,d),t),delete:r=>(b.delete(r),t)};const x=await fn(t);await b.commit();return x},
  collectionGroup:id=>{throw greskaF("collectionGroup nije podržan lokalno ("+id+")")}};
let KOR=null;const AL=new Set();
const AUTH={get currentUser(){return KOR},languageCode:"sr",
  onAuthStateChanged(cb){AL.add(cb);spremno.then(()=>{const m=STANJE.korisnik;KOR=m?{email:m,uid:"lokalno",emailVerified:true,getIdToken:async()=>"lokalno",getIdTokenResult:async()=>({claims:{}})}:null;if(!m&&!greska)greska="U podacima nema administratora (C:\\GREENHERD\\podesavanja.json → korisnik)";setTimeout(()=>cb(KOR),0)});return()=>AL.delete(cb)},
  signOut:async()=>{alert("Lokalni rad: odjava nije potrebna. Zatvorite prozor programa.")},
  signInWithEmailAndPassword:async()=>{throw greskaF("u lokalnom radu nema prijave")},
  createUserWithEmailAndPassword:async()=>{throw greskaF("Nalozi se otvaraju samo na internetu (github.io), ne u lokalnom radu.")},
  sendPasswordResetEmail:async()=>{throw greskaF("Mejl za lozinku šalje se samo sa interneta, ne u lokalnom radu.")},
  setPersistence:async()=>{}};
const firestoreF=Object.assign(()=>DB,{FieldValue,Timestamp,GeoPoint,FieldPath:{documentId:()=>({_docId:1})}});
const app=(opts,name)=>({name:name||"[DEFAULT]",options:opts||{},auth:()=>AUTH,firestore:()=>DB,delete:async()=>{}});
const apps=[];
window.firebase={apps,SDK_VERSION:"lokalno",initializeApp(o,n){const a=app(o,n);apps.push(a);return a},app(n){return apps.find(a=>a.name===(n||"[DEFAULT]"))||apps[0]},
  auth:Object.assign(()=>AUTH,{Auth:{Persistence:{LOCAL:"local",SESSION:"session",NONE:"none"}}}),firestore:firestoreF};
window.GH_LOKALNO=true;
/* oznaka na ekranu: radi se sa podacima sa ovog računara */
spremno.then(()=>{const d=document.createElement("div");d.id="ghLokOzn";
  d.style.cssText="position:fixed;left:8px;bottom:8px;z-index:99999;background:"+(greska?"#c8102e":"#0a7a3a")+";color:#fff;font:700 12px Arial;padding:5px 10px;border-radius:6px;box-shadow:0 1px 4px rgba(0,0,0,.3);pointer-events:none";
  d.textContent=greska?greska:"LOKALNO · podaci sa ovog računara"+(STANJE.preuzeto?" · preuzeto "+new Date(STANJE.preuzeto).toLocaleString("sr-RS"):"");
  const ok=()=>document.body.appendChild(d);document.body?ok():addEventListener("DOMContentLoaded",ok)});
})();
