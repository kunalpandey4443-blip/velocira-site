(function(){
  var root=document.documentElement;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=window.matchMedia('(pointer:fine)').matches;

  /* ---- contact popup (works without animation settings) ---- */
  var dlg=document.getElementById('contactDialog');
  function openDlg(){ if(dlg.showModal){dlg.showModal()}else{dlg.setAttribute('open','')} }
  function closeDlg(){ if(dlg.close){dlg.close()}else{dlg.removeAttribute('open')} }
  document.querySelectorAll('[data-open-contact]').forEach(function(b){b.addEventListener('click',openDlg)});
  document.querySelectorAll('[data-close-contact]').forEach(function(b){b.addEventListener('click',closeDlg)});
  dlg.addEventListener('click',function(e){ if(e.target===dlg) closeDlg(); });

  /* ---- scroll progress ---- */
  var bar=document.getElementById('progress');
  function prog(){
    var h=document.documentElement.scrollHeight-window.innerHeight;
    bar.style.transform='scaleX('+(h>0?Math.min(window.scrollY/h,1):0)+')';
  }
  window.addEventListener('scroll',prog,{passive:true}); prog();

  if(reduce) return;

  /* ---- pointer effects ---- */
  if(fine){
    var raf;
    window.addEventListener('pointermove',function(e){
      cancelAnimationFrame(raf);
      raf=requestAnimationFrame(function(){
        document.body.style.setProperty('--mx',e.clientX+'px');
        document.body.style.setProperty('--my',e.clientY+'px');
      });
    },{passive:true});

    /* poster tilt */
    document.querySelectorAll('.tilt').forEach(function(el){
      el.addEventListener('pointermove',function(e){
        var r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
        el.style.setProperty('--rx',(-y*10).toFixed(2)+'deg');
        el.style.setProperty('--ry',(x*12).toFixed(2)+'deg');
      });
      el.addEventListener('pointerleave',function(){el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')});
    });

    /* hero parallax */
    var collage=document.getElementById('collage');
    if(collage){
      var layers=collage.querySelectorAll('.depth');
      window.addEventListener('pointermove',function(e){
        var x=e.clientX/window.innerWidth-.5,y=e.clientY/window.innerHeight-.5;
        layers.forEach(function(l){
          var d=parseFloat(l.dataset.depth)||10;
          l.style.transform='translate('+(x*d*-1.6).toFixed(1)+'px,'+(y*d*-1.6).toFixed(1)+'px)';
        });
      },{passive:true});
    }

    /* magnetic buttons */
    document.querySelectorAll('.magnet').forEach(function(b){
      b.addEventListener('pointermove',function(e){
        var r=b.getBoundingClientRect();
        b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.18).toFixed(1)+'px,'+((e.clientY-r.top-r.height/2)*.28).toFixed(1)+'px)';
      });
      b.addEventListener('pointerleave',function(){b.style.transform=''});
    });
  }

  if(!('IntersectionObserver' in window)) return;
  root.classList.add('js');

  /* ---- reveal ---- */
  var els=document.querySelectorAll('.rv,.step,.sec-label');
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(!en.isIntersecting) return;
      en.target.classList.add('in'); io.unobserve(en.target);
    });
  },{threshold:.12,rootMargin:'0px 0px -40px 0px'});
  els.forEach(function(el){ if(el.classList.contains('rv')||el.classList.contains('step')||el.classList.contains('sec-label')) io.observe(el); });

  /* ---- count-up ---- */
  function countUp(el){
    var target=parseFloat(el.dataset.count),dec=parseInt(el.dataset.decimals||'0',10),
        suffix=el.dataset.suffix||'',comma=el.dataset.format==='comma',dur=1700,t0=null;
    function fmt(v){var s=comma?Math.round(v).toLocaleString('en-US'):v.toFixed(dec);return s+suffix}
    function tick(t){
      if(!t0)t0=t;
      var p=Math.min((t-t0)/dur,1),e=1-Math.pow(1-p,4);
      el.textContent=fmt(target*e);
      if(p<1)requestAnimationFrame(tick);else el.textContent=fmt(target);
    }
    requestAnimationFrame(tick);
  }
  var co=new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if(en.isIntersecting){countUp(en.target);co.unobserve(en.target)} });
  },{threshold:.4});
  document.querySelectorAll('[data-count]').forEach(function(el){co.observe(el)});

  /* safety net: never leave content hidden */
  setTimeout(function(){document.querySelectorAll('.rv,.step,.sec-label').forEach(function(el){el.classList.add('in')})},5000);
})();
