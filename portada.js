/* Portada: dibujos de los proyectos y productos, fotos en grande y copiar el correo */
(function(){
  var raiz=document.documentElement, $=function(id){return document.getElementById(id)};
  var TXT=JSON.parse($('textos').textContent), LOC=raiz.lang;
  function t(k,v){return TXT[k].replace(/\{(\w+)\}/g,function(_,n){return v[n]})}
  function num(n){return Number(n).toLocaleString(LOC,{maximumFractionDigits:1})}

  /* copiar el correo, sin que el botón cambie de tamaño */
  var c=$('copia');
  c.addEventListener('click',function(){
    if(!navigator.clipboard){location.href='mailto:'+c.dataset.correo; return}
    navigator.clipboard.writeText(c.dataset.correo).then(function(){
      var antes=c.dataset.texto||(c.dataset.texto=c.textContent);
      c.style.minWidth=c.offsetWidth+'px'; c.textContent=TXT.copiado;
      clearTimeout(c.reloj); c.reloj=setTimeout(function(){c.textContent=antes},1600);
    },function(){location.href='mailto:'+c.dataset.correo});
  });

  /* ── dibujos: cada baldosa enseña, en pequeño, lo que hace ── */
  var NS='http://www.w3.org/2000/svg', VERDE='#2FBF71', PASO={}, prisa={}, visible={};
  function el(tag,a,padre){
    var e=document.createElementNS(NS,tag);
    for(var k in a){ if(k==='fill'||k==='stroke') e.style[k]=a[k]; else e.setAttribute(k,a[k]); }
    padre.appendChild(e); return e;
  }
  function panel(k){var v=document.querySelector('.viz[data-viz="'+k+'"]'); return {caja:v,svg:v.querySelector('svg'),pie:v.querySelector('small')}}
  function mezcla(a,b,k){return a+(b-a)*k}
  function suave(k){k=Math.max(0,Math.min(1,k)); return k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2}

  /* LIA: los dispositivos entrenan, mandan su actualización y reciben el modelo común */
  (function(){
    var V=panel('lia'), C=[120,31], D=[[20,13],[20,49],[66,55],[174,55],[220,13],[220,49]], cajas=[], bolas=[], ronda=1, f=0;
    D.forEach(function(d){el('line',{x1:d[0],y1:d[1],x2:C[0],y2:C[1],'class':'ln'},V.svg)});
    D.forEach(function(d){cajas.push(el('rect',{x:d[0]-7,y:d[1]-5.5,width:14,height:11,rx:2.5,fill:'var(--panel)',stroke:'var(--lia)','stroke-width':1.6},V.svg))});
    el('circle',{cx:C[0],cy:C[1],r:13,fill:'var(--lia)',opacity:.16},V.svg);
    var centro=el('circle',{cx:C[0],cy:C[1],r:7,fill:'var(--lia)'},V.svg);
    D.forEach(function(){bolas.push(el('circle',{r:2.8,fill:'var(--lia)',opacity:0},V.svg))});
    function pie(){V.pie.textContent=t('lia',{n:ronda})}
    pie();
    PASO.lia=function(ahora,dt){
      f+=dt/(prisa.lia?1300:2800); if(f>=1){f-=1;ronda++;pie()}
      bolas.forEach(function(b,i){
        var d=D[i], ida=f<.5, k=suave(ida?(f-i*.03)/.34:(f-.56)/.36), a=ida?d:C, z=ida?C:d;
        b.setAttribute('cx',mezcla(a[0],z[0],k)); b.setAttribute('cy',mezcla(a[1],z[1],k));
        b.setAttribute('opacity',k>0&&k<1?1:0); b.style.fill=ida?'var(--lia)':VERDE;
        cajas[i].style.fill=f>.92?'color-mix(in srgb,'+VERDE+' 45%,var(--panel))':'var(--panel)';
      });
      centro.setAttribute('r',f>.4&&f<.58?9:7);
    };
  })();

  /* CoIoTIA: comunidades de dispositivos que se pasan un micro-modelo */
  (function(){
    var V=panel('coi'), C=[[38,34],[120,28],[202,36]], grupos=[], de=0, f=0;
    C.forEach(function(c,j){
      var g=[]; for(var i=0;i<6;i++){var a=i/6*Math.PI*2+j, r=i%2?16:11; g.push(el('circle',{cx:c[0]+Math.cos(a)*r,cy:c[1]+Math.sin(a)*r*.85,r:3.1,fill:'#7B3FD0'},V.svg))}
      el('circle',{cx:c[0],cy:c[1],r:4,fill:'#181B30'},V.svg); grupos.push(g);
    });
    var modelo=el('rect',{width:11,height:9,rx:2,fill:'#F29E0C'},V.svg);
    function pie(){V.pie.textContent=t('coi',{k:(de+1)%3+1})}
    pie();
    PASO.coi=function(ahora,dt){
      f+=dt/(prisa.coi?1000:2100); if(f>=1){f-=1;de=(de+1)%3;pie()}
      var a=C[de], b=C[(de+1)%3], k=suave(f/.7);
      modelo.setAttribute('x',mezcla(a[0],b[0],k)-5.5);
      modelo.setAttribute('y',mezcla(a[1],b[1],k)-Math.sin(k*Math.PI)*(de===2?-14:20)-4.5);
      grupos.forEach(function(g,j){var on=j===(de+1)%3&&f>.7; g.forEach(function(n){n.style.fill=on?'#F29E0C':'#7B3FD0'})});
    };
  })();

  /* Sucre: un programa de bloques que se ejecuta paso a paso */
  (function(){
    var V=panel('sucre'), bloques=[], paso=0, acum=0;
    var ICONO=['M-4.5,-6.5L7,0L-4.5,6.5Z','M2,-7L7,-5V-2L3.6,-3.4V4.2A3.4,2.8 0 1,1 2,1.8Z','M5.6,-3.6A6.6,6.6 0 1,0 6.6,1.4H4.2A4.3,4.3 0 1,1 3.8,-2L1.8,0H7.4V-5.6Z','M0,-7A7,7 0 1,0 0,7A7,7 0 1,0 0,-7ZM0,-4.8V4.8A4.8,4.8 0 1,1 0,-4.8Z','M-5.5,-5.5H5.5V5.5H-5.5Z'];
    ICONO.forEach(function(d,i){
      var x=12+i*46;
      if(i) el('line',{x1:x-14,y1:32,x2:x,y2:32,'class':'ln','stroke-width':2.5},V.svg);
      bloques.push([el('rect',{x:x,y:15,width:33,height:33,rx:8,'stroke-width':1.6},V.svg), el('path',{d:d,transform:'translate('+(x+16.5)+' 31.5)','fill-rule':'evenodd'},V.svg)]);
    });
    function pinta(){
      bloques.forEach(function(b,i){var on=i===paso; b[0].style.fill=on?'#FF6A3D':'var(--panel)'; b[0].style.stroke=on?'#FF6A3D':'var(--panel-m)'; b[1].style.fill=on?'#1C0A04':'var(--panel-t)'});
      V.pie.textContent=t('sucre',{i:paso+1});
    }
    pinta();
    PASO.sucre=function(ahora,dt){acum+=dt; if(acum>=(prisa.sucre?340:800)){acum=0;paso=(paso+1)%bloques.length;pinta()}};
  })();

  /* SEnviro: humedad de las últimas 48 h y riesgo de mildiu con datos reales de Open-Meteo */
  (function(){
    var V=panel('senviro');
    V.pie.textContent=TXT.senviroSinDatos;
    fetch('https://api.open-meteo.com/v1/forecast?latitude=40.16&longitude=-0.16&current=temperature_2m&hourly=relative_humidity_2m,precipitation,temperature_2m&past_days=2&forecast_days=1&timezone=Europe%2FMadrid')
      .then(function(r){return r.ok?r.json():null}).then(function(d){
        if(!d||!d.current) return;
        var H=d.hourly, i=H.time.indexOf(d.current.time.slice(0,13)+':00'); if(i<0) i=H.time.length-1;
        var tramo=function(k,n){return H[k].slice(Math.max(0,i-n+1),i+1).filter(function(v){return v!==null})};
        var suma=function(a){return a.reduce(function(x,y){return x+y},0)}, media=function(a){return suma(a)/a.length};
        var hum=tramo('relative_humidity_2m',48), lluvia=suma(tramo('precipitation',48)), tm=media(tramo('temperature_2m',24)), hm=media(hum.slice(-24)), mes=+d.current.time.slice(5,7);
        /* regla de los tres dieces: más de 10 °C y de 10 mm con la viña brotada */
        var riesgo=(mes>=11||mes<=3)?'reposo':(tm>=10&&lluvia>=10)?'alto':(tm>=10&&(lluvia>=3||hm>=85))?'medio':'bajo';
        var p=hum.map(function(v,j){return (6+j/(hum.length-1)*226).toFixed(1)+','+(58-v/100*50).toFixed(1)}), linea='M'+p.join('L'), fin=p[p.length-1].split(',');
        el('line',{x1:6,x2:234,y1:18,y2:18,'class':'ln','stroke-dasharray':'3 4'},V.svg);
        el('path',{d:linea+'L232,62L6,62Z',fill:'var(--vine)','fill-opacity':.16},V.svg);
        el('path',{d:linea,fill:'none',stroke:'var(--vine)','stroke-width':2,'stroke-linejoin':'round'},V.svg);
        el('circle',{cx:fin[0],cy:fin[1],r:3.4,fill:'var(--vine)'},V.svg);
        V.pie.textContent=t('senviro',{riesgo:TXT[riesgo],t:num(d.current.temperature_2m),r:num(lluvia)});
      }).catch(function(){});
  })();

  /* un solo reloj: se para cuando no hay nada a la vista, con la pausa o si se pide menos movimiento */
  var quieto=matchMedia('(prefers-reduced-motion: reduce)'), pedido=0, antes=0;
  function puede(){return !quieto.matches&&!raiz.classList.contains('pausa')&&!document.hidden&&Object.keys(visible).some(function(k){return visible[k]})}
  function reloj(ahora){
    pedido=0; if(!puede()) return;
    if(!antes||ahora-antes>30){var dt=Math.min(80,ahora-(antes||ahora)); antes=ahora; for(var k in PASO) if(visible[k]) PASO[k](ahora,dt)}
    pedido=requestAnimationFrame(reloj);
  }
  function arranca(){if(!pedido&&puede()){antes=0; pedido=requestAnimationFrame(reloj)}}
  Object.keys(PASO).forEach(function(k){PASO[k](0,0)});
  var ojo=new IntersectionObserver(function(es){es.forEach(function(e){visible[e.target.dataset.viz]=e.isIntersecting}); arranca()});
  document.querySelectorAll('.brand').forEach(function(b){
    var v=b.querySelector('.viz'), k=v.dataset.viz; if(PASO[k]) ojo.observe(v);
    b.addEventListener('pointerenter',function(){prisa[k]=1}); b.addEventListener('pointerleave',function(){prisa[k]=0});
  });
  document.addEventListener('visibilitychange',arranca); document.addEventListener('pausa',arranca); quieto.addEventListener('change',arranca);

  /* fotos de los talleres, en grande */
  var lb=$('lb');
  document.querySelectorAll('.fotos a').forEach(function(a){
    a.addEventListener('click',function(e){
      if(e.ctrlKey||e.metaKey||e.shiftKey) return; e.preventDefault();
      var im=lb.querySelector('img'); im.src=a.href; im.alt=a.querySelector('img').alt;
      lb.querySelector('figcaption').textContent=a.dataset.cap; lb.showModal();
    });
  });
  $('lbCerrar').addEventListener('click',function(){lb.close()});
  lb.addEventListener('click',function(e){if(e.target===lb) lb.close()});

  /* tantas publicaciones como quepan en la baldosa, sin huecos ni cortes */
  var ul=$('ultimas'), ancha=matchMedia('(min-width:1001px)');
  function encaja(){
    var li=[].slice.call(ul.children); li.forEach(function(x){x.hidden=false});
    if(!ancha.matches) return;
    var lim=ul.getBoundingClientRect().bottom+1, fin=li.map(function(x){return x.getBoundingClientRect().bottom});
    li.forEach(function(x,i){x.hidden=i>2&&fin[i]>lim});
  }
  encaja(); if(document.fonts) document.fonts.ready.then(encaja);
  var r; addEventListener('resize',function(){clearTimeout(r); r=setTimeout(encaja,120)});
})();
