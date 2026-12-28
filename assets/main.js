(function(){
  var d=document;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* contact popup */
  var dlg=d.getElementById('contactDialog');
  if(dlg){
    d.querySelectorAll('[data-open-contact]').forEach(function(b){b.addEventListener('click',function(){dlg.showModal?dlg.showModal():dlg.setAttribute('open','')})});
    d.querySelectorAll('[data-close-contact]').forEach(function(b){b.addEventListener('click',function(){dlg.close?dlg.close():dlg.removeAttribute('open')})});
    dlg.addEventListener('click',function(e){if(e.target===dlg&&dlg.close)dlg.close()});
  }

  /* mobile menu */
  var mb=d.querySelector('.menu-btn'), nl=d.querySelector('.navlinks');
  if(mb&&nl){mb.addEventListener('click',function(){var o=nl.classList.toggle('open');mb.setAttribute('aria-expanded',o);mb.textContent=o?'Close':'Menu'})}

  /* reading progress */
  var pg=d.getElementById('progress');
  function prog(){var h=d.documentElement.scrollHeight-innerHeight;if(pg)pg.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')'}
  addEventListener('scroll',prog,{passive:true});prog();

  /* gentle reveal */
  var rv=[].slice.call(d.querySelectorAll('.case,.svc a,.steps li,.sblock,.cbox,.facts,details,.sec-top,.founder,.reach,.prose,.tl-wrap,.close .wrap'));
  rv.forEach(function(el){el.classList.add('rv')});
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    rv.forEach(function(r){io.observe(r)});
    setTimeout(function(){rv.forEach(function(r){r.classList.add('in')})},7000);
  }else rv.forEach(function(r){r.classList.add('in')});

  /* odometer */
  d.querySelectorAll('.odo').forEach(function(o){
    var val=o.getAttribute('data-value'), suf=o.getAttribute('data-suffix')||'';
    o.innerHTML='';
    var rs=[];
    val.split('').forEach(function(ch){
      var r=d.createElement('span');r.className='reel-d';r.setAttribute('aria-hidden','true');
      var s=d.createElement('span');
      for(var i=0;i<10;i++){var n=d.createElement('i');n.textContent=i;s.appendChild(n)}
      r.appendChild(s);o.appendChild(r);rs.push({s:s,d:+ch});
    });
    var su=d.createElement('span');su.className='suf';su.setAttribute('aria-hidden','true');su.textContent=suf;o.appendChild(su);
    rs.forEach(function(r,i){
      if(reduce){r.s.style.transition='none'}
      setTimeout(function(){r.s.style.transform='translateY(-'+(r.d*10)+'%)'},reduce?0:300+i*220);
    });
  });

  /* campaign timeline scrubber */
  var tl=d.querySelector('.tl');
  if(tl){
    var ph=tl.querySelector('.playhead'), segs=[].slice.call(tl.querySelectorAll('.seg')), read=d.getElementById('tlRead');
    var base=read?read.textContent:'';
    var move=function(x){
      var r=tl.getBoundingClientRect(), px=Math.max(0,Math.min(r.width,x-r.left));
      ph.style.transform='translateX('+px+'px)';
      var hit=null;
      segs.forEach(function(s){var b=s.getBoundingClientRect();var on=x>=b.left&&x<=b.right;s.classList.toggle('hot',on);if(on)hit=s});
      if(read)read.textContent=hit?hit.getAttribute('data-read'):base;
    };
    var off=function(){segs.forEach(function(s){s.classList.remove('hot')});tl.classList.remove('touching');if(read)read.textContent=base};
    if(matchMedia('(min-width:961px)').matches){
      tl.addEventListener('pointermove',function(e){tl.classList.add('touching');move(e.clientX)});
      tl.addEventListener('pointerleave',off);
    }
    segs.forEach(function(s){
      s.addEventListener('focus',function(){segs.forEach(function(z){z.classList.toggle('hot',z===s)});if(read)read.textContent=s.getAttribute('data-read')});
      s.addEventListener('blur',off);
    });
  }
})();
