/* CV: pestañas, filtros y globos de las gráficas.
   Las listas ya están escritas en la página; aquí solo se enseñan, se ocultan y se ordenan. */
(function(){
  var raiz=document.documentElement, LOC=raiz.lang, TXT=JSON.parse(document.getElementById('textos').textContent), TANDA=40;
  function t(k,v){return TXT[k].replace(/\{(\w+)\}/g,function(_,n){return v[n]})}
  function num(n){return Math.round(n).toLocaleString(LOC,{useGrouping:'always'})}
  function llano(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
  function todos(q,en){return [].slice.call((en||document).querySelectorAll(q))}

  /* ── listas con filtros ── */
  var paneles={};
  todos('.panel').forEach(function(p){
    var f=p.querySelector('form'), ul=p.querySelector('ul'); paneles[p.id]={caja:p,form:f}; if(!f) return;
    var filas=[].slice.call(ul.children).map(function(li,i){return {li:li,i:i,d:li.dataset}}), orden='', lim=TANDA;
    var cuenta=f.querySelector('[role=status]'), quitar=f.querySelector('[type=reset]');
    var mas=document.createElement('div'), boton=document.createElement('button'), vacio=document.createElement('p');
    mas.className='mas'; boton.className='btn'; boton.type='button'; mas.append(boton);
    vacio.className='vacio'; vacio.append(TXT.nada+' '); var otra=document.createElement('button'); otra.type='button'; otra.className='enlace'; otra.textContent=TXT.quitar; vacio.append(otra);
    vacio.hidden=mas.hidden=true; ul.after(vacio,mas);

    function pasa(x,v){
      for(var k in v){
        var a=v[k]; if(!a||a==='todos'||k==='orden') continue;
        if(k==='q'){ if(x.txt===undefined) x.txt=llano(x.li.textContent); if(!llano(a).split(/\s+/).every(function(w){return x.txt.indexOf(w)>=0})) return false; }
        else if(k==='desde'){ if(+x.d.anyo<+a) return false; }
        else if((' '+(x.d[k]||'')+' ').indexOf(' '+a+' ')<0) return false;
      }
      return true;
    }
    function pinta(){
      var v=Object.fromEntries(new FormData(f)), o=v.orden||'', n=0, suma=0;
      if(o!==orden){
        orden=o; filas.sort(o?function(a,b){return (+b.d[o]||0)-(+a.d[o]||0)||a.i-b.i}:function(a,b){return a.i-b.i});
        ul.append.apply(ul,filas.map(function(x){return x.li}));
      }
      filas.forEach(function(x){
        var si=pasa(x,v); x.li.hidden=!si;
        if(si){n++; suma+=+(x.d.citas||x.d.euros||0); x.li.classList.toggle('resto',n>lim)}
      });
      var txt=n===1?TXT.uno:t('varios',{n:num(n)});
      if(p.dataset.suma&&suma) txt=t(p.dataset.suma,{x:txt,c:num(suma)});
      if(cuenta.textContent!==txt) cuenta.textContent=txt;
      vacio.hidden=n>0; mas.hidden=n<=lim; boton.textContent=t('mas',{n:num(n-lim)});
      quitar.hidden=!parametros(f);
    }
    paneles[p.id].pinta=pinta;
    f.addEventListener('submit',function(e){e.preventDefault()});
    f.addEventListener('input',function(){lim=TANDA; pinta(); direccion()});
    f.addEventListener('reset',function(){setTimeout(function(){lim=TANDA; pinta(); direccion(); f.q.focus()})});
    otra.addEventListener('click',function(){f.reset()});
    boton.addEventListener('click',function(){
      var sig=todos('.resto',ul).filter(function(x){return !x.hidden})[0];
      lim=Infinity; pinta(); var foco=sig&&sig.querySelector('a'); if(foco) foco.focus({preventScroll:true});
    });
  });

  /* solo van a la dirección los filtros que cambian lo que se ve de entrada */
  function parametros(f){
    var q=new URLSearchParams();
    todos('[name]',f).forEach(function(c){
      if(c.type==='radio'){ if(c.checked&&!c.defaultChecked) q.set(c.name,c.value); }
      else if(c.type==='checkbox'){ if(c.checked) q.set(c.name,c.value); }
      else if(c.tagName==='SELECT'){ if(!c.options[c.selectedIndex].defaultSelected&&(c.value||c.querySelector('[selected]'))) q.set(c.name,c.value); }
      else if(c.value.trim()) q.set(c.name,c.value.trim());
    });
    return q.toString();
  }
  function activa(){var h=location.hash.slice(1); return paneles[h]?h:'publicaciones'}
  function direccion(){
    var f=paneles[activa()].form, q=f?parametros(f):'';
    history.replaceState(history.state,'',location.pathname+(q?'?'+q:'')+location.hash);
  }
  (function(){ /* filtros que ya vienen en la dirección */
    var x=paneles[activa()], q=new URLSearchParams(location.search); if(!x.form) return;
    todos('[name]',x.form).forEach(function(c){
      if(!q.has(c.name)) return; var v=q.get(c.name);
      if(c.type==='radio'||c.type==='checkbox') c.checked=c.value===v;
      else if(c.tagName!=='SELECT'||[].some.call(c.options,function(o){return o.value===v})) c.value=v;
    });
  })();

  /* ── pestañas ── */
  var barra=document.querySelector('.tabs');
  function abre(id){
    var p=paneles[id]; if(p.pinta&&!p.lista){p.lista=true; p.pinta()} /* cada lista se prepara al abrirla */
    raiz.dataset.tab=id;
    todos('a',barra).forEach(function(a){
      if(a.hash==='#'+id){a.setAttribute('aria-current','true'); barra.scrollLeft=a.offsetLeft-(barra.clientWidth-a.offsetWidth)/2}
      else a.removeAttribute('aria-current');
    });
  }
  barra.addEventListener('click',function(e){
    var a=e.target.closest('a'); if(!a||e.ctrlKey||e.metaKey||e.shiftKey) return; e.preventDefault();
    var id=a.hash.slice(1); if(id===raiz.dataset.tab) return;
    var pegada=barra.getBoundingClientRect().top<=1;
    history.pushState(null,'',location.pathname+a.hash); abre(id); direccion();
    if(pegada) paneles[id].caja.scrollIntoView();
  });
  addEventListener('popstate',function(){abre(activa())});
  abre(activa());

  /* ── gráficas: valores al pasar por encima o al tocar ── */
  todos('.chart').forEach(function(g){
    var caja=g.querySelector('.plot'), nombres=todos('.leyenda span',g).map(function(s){return [s.textContent,s.querySelector('i').getAttribute('style')]}), globo=document.createElement('div'), on=null;
    globo.className='tip'; globo.hidden=true; caja.append(globo);
    function cierra(){globo.hidden=true; if(on) on.classList.remove('on'); on=null}
    caja.addEventListener('pointerover',function(e){
      var c=e.target.closest('.col'); if(!c||c===on) return; cierra(); on=c; c.classList.add('on');
      var v=c.dataset.v.split(',').map(Number), h=document.createElement('b'); h.textContent=c.dataset.a; globo.replaceChildren(h);
      function linea(txt,n,color){
        var d=document.createElement('div'), b=document.createElement('b'); b.textContent=num(n);
        if(color){var i=document.createElement('i'); i.setAttribute('style',color); d.append(i)} d.append(txt,b); globo.append(d);
      }
      if(nombres.length>1){v.forEach(function(n,i){if(n) linea(nombres[i][0],n,nombres[i][1])}); linea(TXT.total,v.reduce(function(a,b){return a+b},0))}
      else linea(caja.dataset.serie,v[0]);
      globo.hidden=false;
      var x=c.offsetLeft+c.offsetWidth+8, w=globo.offsetWidth; if(x+w>caja.offsetWidth) x=c.offsetLeft-w-8;
      globo.style.left=Math.max(-30,x)+'px';
    });
    caja.addEventListener('pointerleave',function(e){if(e.pointerType!=='touch') cierra()});
    document.addEventListener('pointerdown',function(e){if(!caja.contains(e.target)) cierra()});
  });
})();
