/* Greenlab App – pretraga u padajućim menijima (8.12.2026).
   Svaki padajući meni sa više od 10 stavki (artikli, bikovi, klijenti…) umesto obične liste otvara
   polje za kucanje: lista se sužava na stavke koje sadrže ukucana slova (više reči = sve moraju da postoje,
   š/č/ć/ž/đ može i bez kvačica). Enter bira prvu, strelice biraju, Esc zatvara.
   Izbor radi isto kao u običnom meniju (šalje change), pa ostatak programa ne zna za razliku.
   Isključenje za pojedinačni meni: atribut data-bez-trazi. */
(function(){
 const MIN=10,norm=s=>String(s||"").toLowerCase().replace(/đ/g,"dj").normalize("NFD").replace(/[̀-ͯ]/g,"");
 const css=document.createElement("style");css.textContent=`
 .glt{position:fixed;z-index:99999;background:#fff;border:1.5px solid #111;border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,.22);display:flex;flex-direction:column;overflow:hidden;font-family:inherit}
 .glt input{font:inherit;font-size:1rem;padding:10px 12px;border:0;border-bottom:1.5px solid #e5e5e3;outline:none;min-height:44px}
 .glt ul{list-style:none;margin:0;padding:4px 0;overflow:auto;flex:1}
 .glt li{padding:8px 12px;cursor:pointer;font-size:.95rem;line-height:1.25}.glt li.g{font-size:.8rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#1f2a22;cursor:default;padding:9px 12px 4px;background:#f0f0ed;border-top:1px solid #e2e2de;white-space:nowrap;font-family:"Segoe UI",Arial,sans-serif}
 .glt li.a{background:#111;color:#fff}.glt li.s{font-weight:700}.glt li.d{color:#aaa;cursor:default}.glt .n{padding:12px;color:#6b6b6b;font-size:.9rem}
 .glt b.m{background:#fde68a;color:inherit;font-weight:inherit}.glt li.a b.m{background:#c8102e;color:#fff}`;
 document.head.appendChild(css);
 let box=null,sel=null,akt=-1,vid=[];
 const ok=s=>s&&s.tagName==="SELECT"&&!s.multiple&&!s.disabled&&!s.hasAttribute("data-bez-trazi")&&s.options.length>MIN;
 function zatvori(fokus){if(!box)return;box.remove();box=null;const s=sel;sel=null;if(fokus&&s)try{s.focus({preventScroll:true})}catch(e){}}
 function oznaci(t,q){const W=q.split(/\s+/).filter(Boolean);if(!W.length)return esc(t);const n=norm(t);let m=new Array(t.length).fill(false);
  W.forEach(w=>{let i=n.indexOf(w);while(i>=0){for(let k=i;k<i+w.length&&k<t.length;k++)m[k]=true;i=n.indexOf(w,i+1)}});
  let o="",u=false;for(let i=0;i<t.length;i++){if(m[i]&&!u){o+='<b class="m">';u=true}if(!m[i]&&u){o+="</b>";u=false}o+=esc(t[i])}return o+(u?"</b>":"")}
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 function crtaj(){const q=norm(box.querySelector("input").value).trim(),W=q.split(/\s+/).filter(Boolean),ul=box.querySelector("ul");vid=[];let h="",gr=null;
  /* prvo: svaka ukucana reč je početak neke reči u nazivu; ako tako nema ničega – bilo gde u nazivu */
  const poc=(n,W)=>{const R=n.split(/[^a-z0-9]+/);return W.every(w=>R.some(r=>r.startsWith(w)))},sad=(n,W)=>W.every(w=>n.includes(w));
  const pog=W.length&&[...sel.options].some(o=>o.value!==""&&poc(norm(o.textContent),W))?poc:sad;
  [...sel.options].forEach((o,i)=>{if(o.hidden)return;const t=o.textContent.trim();if(o.value===""&&W.length)return;
   const g=o.parentNode.tagName==="OPTGROUP"?o.parentNode.label:"";if(W.length&&!pog(norm(t),W))return;
   if(g!==gr){gr=g;if(g)h+='<li class="g">'+esc(g)+'</li>'}vid.push(i);
   h+='<li data-i="'+i+'" class="'+(o.disabled?"d":"")+(i===sel.selectedIndex?" s":"")+'">'+oznaci(t,q)+'</li>'});
  ul.innerHTML=h||'<div class="n">Nema stavke sa „'+esc(box.querySelector("input").value)+'“.</div>';
  akt=W.length?vid.findIndex(i=>!sel.options[i].disabled):vid.indexOf(sel.selectedIndex);aktiviraj(false)}
 function aktiviraj(sk){box.querySelectorAll("li.a").forEach(l=>l.classList.remove("a"));if(akt<0)return;const l=box.querySelector('li[data-i="'+vid[akt]+'"]');if(l){l.classList.add("a");l.scrollIntoView({block:"nearest"})}}
 function izaberi(i){const o=sel.options[i];if(!o||o.disabled)return;const s=sel,pr=s.selectedIndex;s.selectedIndex=i;zatvori(true);
  if(pr!==i){s.dispatchEvent(new Event("input",{bubbles:true}));s.dispatchEvent(new Event("change",{bubbles:true}))}}
 function pos(){if(!box||!sel)return;const r=sel.getBoundingClientRect(),vw=innerWidth,vh=(window.visualViewport?visualViewport.height:innerHeight),w=Math.min(Math.max(r.width,300),vw-16);
  const ispod=vh-r.bottom,iznad=r.top,dole=ispod>=240||ispod>=iznad,vis=Math.min(420,Math.max(160,(dole?ispod:iznad)-12));
  box.style.left=Math.max(8,Math.min(r.left,vw-w-8))+"px";box.style.width=w+"px";box.style.maxHeight=vis+"px";
  box.style.top=dole?(r.bottom+4)+"px":"";box.style.bottom=dole?"":(innerHeight-r.top+4)+"px"}
 function otvori(s,slovo){zatvori();sel=s;
  box=document.createElement("div");box.className="glt";box.setAttribute("role","dialog");box.innerHTML='<input type="search" autocomplete="off" placeholder="Ukucajte deo naziva…" aria-label="Pretraga"><ul role="listbox"></ul>';
  document.body.appendChild(box);pos();const inp=box.querySelector("input");if(slovo)inp.value=slovo;crtaj();inp.focus();
  inp.addEventListener("input",crtaj);
  inp.addEventListener("keydown",e=>{const sl=()=>{let k=akt;do{k+=e.key==="ArrowDown"?1:-1}while(k>=0&&k<vid.length&&sel.options[vid[k]].disabled);if(k>=0&&k<vid.length){akt=k;aktiviraj()}};
   if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();sl()}else if(e.key==="Enter"){e.preventDefault();if(akt>=0)izaberi(vid[akt])}else if(e.key==="Escape"){e.preventDefault();zatvori(true)}else if(e.key==="Tab"){zatvori()}});
  box.addEventListener("mousedown",e=>{if(e.target.tagName!=="INPUT")e.preventDefault()});
  box.addEventListener("click",e=>{const l=e.target.closest("li[data-i]");if(l)izaberi(+l.dataset.i)})}
 /* klik ili dodir na meni → naša lista umesto obične */
 const uhvati=e=>{const s=e.target.closest&&e.target.closest("select");if(!ok(s))return;if(e.button>0)return;e.preventDefault();if(box&&sel===s){zatvori(true);return}s.focus({preventScroll:true});otvori(s)};
 document.addEventListener("mousedown",uhvati,true);
 let t0=null;document.addEventListener("touchstart",e=>{const t=e.touches[0];t0=t?[t.clientX,t.clientY]:null},{capture:true,passive:true});
 document.addEventListener("touchend",e=>{const s=e.target.closest&&e.target.closest("select");if(!ok(s))return;const t=e.changedTouches[0];if(t0&&t&&Math.hypot(t.clientX-t0[0],t.clientY-t0[1])>10)return;e.preventDefault();otvori(s)},{capture:true,passive:false});
 /* sa tastature: slovo, razmak, Alt+strelica ili Enter na meniju otvara pretragu */
 document.addEventListener("keydown",e=>{const s=document.activeElement;if(box||!ok(s)||e.ctrlKey||e.metaKey)return;
  if(e.key.length===1&&!e.altKey){e.preventDefault();otvori(s,e.key===" "?"":e.key)}else if((e.altKey&&e.key==="ArrowDown")||e.key==="Enter"||e.key==="F4"){e.preventDefault();otvori(s)}},true);
 const van=e=>{if(box&&!box.contains(e.target)&&!(sel&&sel.contains(e.target)))zatvori()};document.addEventListener("mousedown",van);document.addEventListener("touchstart",van,{passive:true});
 addEventListener("resize",pos);if(window.visualViewport)visualViewport.addEventListener("resize",pos);document.addEventListener("scroll",e=>{if(box&&!box.contains(e.target))pos()},true);
})();
