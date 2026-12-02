/* Greenlab – zajednički slogani za portal, porudžbenicu i poslovnu bazu.
   Svaki element sa atributom data-slogan dobija jedan slogan (menja se pri svakom otvaranju).
   Slogane menjate samo ovde. */
(function(){
  var SLOGANI=[
    "Genetika koja se vidi u štali.",
    "Od porudžbine do farme, bez greške.",
    "Svako grlo, svaka markica, na svom mestu.",
    "Mi brinemo o detaljima, vi o stadu.",
    "Bolja genetika, mirniji farmer.",
    "Pouzdan partner vaše farme.",
    "Kvalitet koji se meri u litrama."
  ];
  function postavi(){
    var s=SLOGANI[Math.floor(Math.random()*SLOGANI.length)];
    var el=document.querySelectorAll("[data-slogan]");
    for(var i=0;i<el.length;i++)el[i].textContent=s;
  }
  window.GL_SLOGANI=SLOGANI;
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",postavi);else postavi();
})();
