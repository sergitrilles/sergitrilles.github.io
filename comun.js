/* Lo que comparten todas las páginas: tema, idioma y pausa de las animaciones.
   El tema y la pausa ya vienen puestos desde la cabecera; aquí solo se cambian. */
(function(){
  var raiz=document.documentElement, $=function(id){return document.getElementById(id)};
  function lee(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function guarda(k,v){try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}

  /* tema: el del sistema hasta que se elige uno */
  function tema(t){
    raiz.dataset.theme=t;
    document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.content=t==='dark'?'#0F110F':'#EEF0EB'});
  }
  if(lee('theme')) tema(raiz.dataset.theme);
  $('tema').addEventListener('click',function(){tema(raiz.dataset.theme==='dark'?'light':'dark'); guarda('theme',raiz.dataset.theme)});
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change',function(e){if(!lee('theme')) tema(e.matches?'dark':'light')});

  /* idioma: se recuerda el elegido y se conservan la pestaña y los filtros */
  document.addEventListener('click',function(e){
    var a=e.target.closest('a[data-lang]'); if(!a) return;
    guarda('lang',a.dataset.lang);
    var q=new URLSearchParams(location.search); q.delete('lang'); q=q.toString();
    a.href=a.pathname+(q?'?'+q:'')+location.hash;
  });

  /* pausa de todo lo que se mueve solo */
  var b=$('pausa');
  if(b){
    var pinta=function(){
      var p=raiz.classList.contains('pausa');
      b.firstElementChild.textContent=p?b.dataset.pausa:'online';
      b.lastElementChild.textContent=p?b.dataset.seguir:b.dataset.parar;
      b.title=(p?b.dataset.seguir:b.dataset.parar);
    };
    b.addEventListener('click',function(){
      var p=raiz.classList.toggle('pausa'); guarda('pausa',p?'1':null); pinta();
      document.dispatchEvent(new CustomEvent('pausa',{detail:p}));
    });
    pinta();
  }
})();
