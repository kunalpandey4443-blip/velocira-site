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

  /* count-up */
  var cnt=[].slice.call(d.querySelectorAll('[data-to]'));
  var cio='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;cio.unobserve(e.target);run(e.target)})},{threshold:.4}):null;
  function run(el){
    var to=parseFloat(el.getAttribute('data-to')),dec=+(el.getAttribute('data-dec')||0),suf=el.getAttribute('data-suf')||'',t0=null,dur=reduce?1:1800;
    function f(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/dur),v=to*(1-Math.pow(1-p,3));el.textContent=(dec?v.toFixed(dec):Math.round(v).toLocaleString('en-IN'))+suf;if(p<1)requestAnimationFrame(f)}
    requestAnimationFrame(f);
  }
  cnt.forEach(function(el){cio?cio.observe(el):0});

  /* lead form: email + WhatsApp */
  var WA='916306194479', ENDPOINT='https://formsubmit.co/ajax/info@velociramedia.in';
  d.querySelectorAll('form.lead-form').forEach(function(form){
    var err=form.querySelector('.ferr'), btn=form.querySelector('button[type=submit]');
    form.addEventListener('submit',function(ev){
      ev.preventDefault();
      if(form.elements._honey&&form.elements._honey.value)return;
      if(!form.checkValidity()){form.reportValidity();return}
      var v=function(n){return form.elements[n]?form.elements[n].value.trim():''};
      var data={name:v('name'),phone:v('phone'),email:v('email'),company:v('company'),service:v('service'),message:v('message'),
        _subject:'New enquiry from velociramedia.in: '+v('name'),_template:'table',_captcha:'false',_replyto:v('email')};
      var wa='https://wa.me/'+WA+'?text='+encodeURIComponent('Hi Velocira Media, I am '+data.name+(data.company?' from '+data.company:'')+'.\nNeed: '+(data.service||'a campaign')+'\n'+data.message+'\nPhone: '+data.phone+(data.email?'\nEmail: '+data.email:''));
      btn.disabled=true;var old=btn.textContent;btn.textContent='Sending...';err.classList.remove('show');
      var ctl=window.AbortController?new AbortController():null,to=setTimeout(function(){ctl&&ctl.abort()},9000);
      fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data),signal:ctl?ctl.signal:undefined})
        .then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(){return true},function(){return false})
        .then(function(ok){
          clearTimeout(to);btn.disabled=false;btn.textContent=old;
          var st=form.querySelector('.fstate');
          st.querySelector('.who').textContent=data.name.split(' ')[0];
          st.querySelector('.res').textContent=ok?'Your message is on its way to our email.':'We could not send the email, but you can still reach us on WhatsApp.';
          var a=st.querySelector('a.btn-wa');a.href=wa;
          form.classList.add('sent');
          setTimeout(function(){var w=null;try{w=window.open(wa,'_blank')}catch(e){}if(!w){location.href=wa}},1400);
        });
    });
  });
})();
