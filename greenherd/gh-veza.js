/* GreenHerd desktop (27.12.2026): program radi direktno sa bazom na internetu. Kad nema interneta radi sa kopijom u pregledaču,
   a izmene se same šalju čim se veza vrati. Ovde je samo oznaka dole levo i oznaka desktop verzije. */
(function(){window.GH_LOKALNO=true;window.GH_DESKTOP_NET=true;
function oznaka(){let d=document.getElementById("ghLokOzn");if(!d){d=document.createElement("div");d.id="ghLokOzn";d.className="nopr";document.body.appendChild(d)}
 const on=navigator.onLine;d.style.cssText="position:fixed;left:8px;bottom:8px;z-index:99999;color:#fff;font:700 12px Arial;padding:5px 10px;border-radius:6px;box-shadow:0 1px 4px rgba(0,0,0,.3);pointer-events:none;background:"+(on?"#0a7a3a":"#b35a00");
 d.textContent=on?"DESKTOP · baza na internetu, uživo":"BEZ INTERNETA · rad sa kopijom na računaru – izmene se šalju same kad se veza vrati"}
addEventListener("online",oznaka);addEventListener("offline",oznaka);document.body?oznaka():addEventListener("DOMContentLoaded",oznaka)})();
