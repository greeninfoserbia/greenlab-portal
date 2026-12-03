/* Greenlab – zajednički slogani za portal, kretanje robe i poslovnu bazu.
   Svaki element sa atributom data-slogan dobija jedan slogan (menja se pri svakom otvaranju).
   Slogane menjate samo ovde. */
(function(){
  /* Izvor: dokumenti\Greenlab - slogani.md (Greenlab digitalizacija) */
  var SLOGANI=[
    "Genetika koja raste sa vašom farmom.",
    "Testiramo. Biramo. Unapređujemo.",
    "Svaka generacija bolja od prethodne.",
    "Od danas – svaki broj tačan.",
    "Kad tržište traži jeftino, mi nudimo pametno.",
    "Ne prodajemo najjeftinije – prodajemo najisplativije.",
    "Danas kupujemo pametno, sutra prodajemo kvalitetno.",
    "Svaki fajl na svom mestu – svaka markica na svom uvu."
  ];
  function postavi(){
    var s=SLOGANI[Math.floor(Math.random()*SLOGANI.length)];
    var el=document.querySelectorAll("[data-slogan]");
    for(var i=0;i<el.length;i++)el[i].textContent=s;
  }
  window.GL_SLOGANI=SLOGANI;
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",postavi);else postavi();
})();
