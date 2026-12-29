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

  /* cursor spotlight on dark sections */
  if(matchMedia('(pointer:fine)').matches&&!reduce){
    d.querySelectorAll('.on-dark').forEach(function(sec){
      var sp=d.createElement('div');sp.className='spot';sp.setAttribute('aria-hidden','true');sec.insertBefore(sp,sec.firstChild);
      sec.addEventListener('pointermove',function(e){var r=sec.getBoundingClientRect();sec.style.setProperty('--mx',(e.clientX-r.left)+'px');sec.style.setProperty('--my',(e.clientY-r.top)+'px')});
    });
  }

  /* network constellation */
  var cv=d.getElementById('netCanvas');
  if(cv&&cv.getContext){
    var cx=cv.getContext('2d'),W=0,H=0,pts=[],dpr=Math.min(2,window.devicePixelRatio||1),vis=true,mx=-999,my=-999;
    var cols=['255,107,90','255,179,64','39,211,238','59,108,255'];
    function size(){var r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);
      var n=Math.round(Math.min(260,Math.max(90,W*H/5200)));pts=[];
      for(var i=0;i<n;i++)pts.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.25,r:Math.random()*2+1.2,c:cols[i%4],p:Math.random()*6.28});}
    function frame(t){
      if(vis){
        cx.clearRect(0,0,W,H);
        for(var i=0;i<pts.length;i++){var a=pts[i];
          if(!reduce){a.x+=a.vx;a.y+=a.vy;if(a.x<0||a.x>W)a.vx*=-1;if(a.y<0||a.y>H)a.vy*=-1;}
          var tw=.55+.45*Math.sin(t/900+a.p);
          for(var k=i+1;k<pts.length;k++){var b=pts[k],dx=a.x-b.x,dy=a.y-b.y,dd=dx*dx+dy*dy;
            if(dd<12000){cx.strokeStyle='rgba('+a.c+','+(.4*(1-dd/12000))+')';cx.lineWidth=.7;cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(b.x,b.y);cx.stroke()}}
          var md=(a.x-mx)*(a.x-mx)+(a.y-my)*(a.y-my),boost=md<20000?1+(1-md/20000)*2.2:1;
          cx.fillStyle='rgba('+a.c+','+(1*tw)+')';cx.beginPath();cx.arc(a.x,a.y,a.r*boost,0,6.283);cx.fill();
        }
      }
      if(!reduce)requestAnimationFrame(frame);
    }
    size();addEventListener('resize',size);
    cv.parentNode.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top});
    cv.parentNode.addEventListener('pointerleave',function(){mx=my=-999});
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting}).observe(cv);
    requestAnimationFrame(frame);
  }

  /* live counters + growth charts */
  (function(){
    var els=[].slice.call(d.querySelectorAll('.live[data-live]'));
    if(!els.length)return;
    var state=els.map(function(e){var rb=+e.getAttribute('data-rand')||0;var sv=+e.getAttribute('data-base')+Math.round(Math.random()*rb);if(rb)e.textContent=sv.toLocaleString('en-US');return {e:e,v:sv,mn:+e.getAttribute('data-min'),mx:+e.getAttribute('data-max'),f:e.getAttribute('data-fmt')}});
    var fmt=function(n,f){return n.toLocaleString(f==='in'?'en-IN':'en-US')};
    var charts=[];
    d.querySelectorAll('.gchart').forEach(function(c){charts.push({c:c,k:c.getAttribute('data-kind'),t:reduce?1:0,started:reduce,vis:false})});
    var cur=function(k){var key=k==='rev'?'rev':'views';for(var i=0;i<state.length;i++){if(state[i].e.getAttribute('data-live')===key)return state[i]}return null};
    function draw(ch){
      var c=ch.c,r=c.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
      if(!r.width)return;
      if(c.width!==Math.round(r.width*dpr)){c.width=Math.round(r.width*dpr);c.height=Math.round(r.height*dpr)}
      var x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,r.width,r.height);
      var W=r.width,H=r.height,pl=8,pr=14,pt=14,pb=26,w=W-pl-pr,h=H-pt-pb;
      var s=cur(ch.k),base=s?+s.e.getAttribute('data-base'):1,top=base*1.05,val=s?s.v:base;
      var col=ch.k==='rev'?['#ff6b5a','#ffb340']:['#27d3ee','#3b6cff'];
      x.strokeStyle='rgba(255,255,255,.07)';x.lineWidth=1;
      for(var g=0;g<=4;g++){var gy=pt+h*g/4;x.beginPath();x.moveTo(pl,gy);x.lineTo(W-pr,gy);x.stroke()}
      var N=60,pts=[],t=ch.t,e=1-Math.pow(1-t,3);
      for(var i=0;i<=N;i++){var u=i/N;if(u>e)break;var y=Math.pow(u,2.1)*0.88+0.12*Math.pow(u,6);var yy=(y*val)/top;pts.push([pl+w*u,pt+h*(1-yy)])}
      if(pts.length<2)return;
      var lg=x.createLinearGradient(0,0,W,0);lg.addColorStop(0,col[0]);lg.addColorStop(1,col[1]);
      var ag=x.createLinearGradient(0,pt,0,pt+h);ag.addColorStop(0,col[1]+'66');ag.addColorStop(1,col[0]+'00');
      x.beginPath();x.moveTo(pts[0][0],pt+h);pts.forEach(function(p){x.lineTo(p[0],p[1])});x.lineTo(pts[pts.length-1][0],pt+h);x.closePath();x.fillStyle=ag;x.fill();
      x.beginPath();pts.forEach(function(p,i){i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])});x.strokeStyle=lg;x.lineWidth=3;x.lineJoin='round';x.lineCap='round';x.stroke();
      if(t>=1&&!reduce){var q=(performance.now()/2600)%1.35,i0=Math.max(0,Math.floor((q-.18)*N)),i1=Math.min(N,Math.floor(q*N));if(i1-i0>1){var sg=x.createLinearGradient(pts[i0][0],0,pts[i1][0],0);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(1,'rgba(255,255,255,.95)');x.beginPath();for(var k=i0;k<=i1;k++){k===i0?x.moveTo(pts[k][0],pts[k][1]):x.lineTo(pts[k][0],pts[k][1])}x.strokeStyle=sg;x.lineWidth=4;x.stroke()}}
      var L=pts[pts.length-1];
      if(t>=1){var pulse=(Math.sin(performance.now()/380)+1)/2;x.beginPath();x.arc(L[0],L[1],7+pulse*8,0,6.283);x.fillStyle=col[1]+'33';x.fill()}
      x.beginPath();x.arc(L[0],L[1],5,0,6.283);x.fillStyle='#fff';x.fill();
      x.fillStyle='#8f9abd';x.font='12px system-ui,sans-serif';x.textAlign='left';x.fillText('First campaign',pl,H-6);x.textAlign='right';x.fillText('Today',W-pr,H-6);
    }
    var last=0;
    function frame(now){
      charts.forEach(function(ch){if(!ch.vis)return;if(ch.t<1)ch.t=Math.min(1,ch.t+0.012);draw(ch)});
      requestAnimationFrame(frame);
    }
    if('IntersectionObserver' in window){
      var o2=new IntersectionObserver(function(es){es.forEach(function(en){charts.forEach(function(ch){if(ch.c===en.target)ch.vis=en.isIntersecting})})});
      charts.forEach(function(ch){o2.observe(ch.c)});
    }else charts.forEach(function(ch){ch.vis=true});
    if(reduce){charts.forEach(function(ch){ch.t=1;ch.vis=true;draw(ch)});window.addEventListener('resize',function(){charts.forEach(draw)});return}
    setTimeout(function(){charts.forEach(function(ch){ch.vis=true})},1200);
    requestAnimationFrame(frame);
    setInterval(function(){
      state.forEach(function(s){
        var k=s.e.getAttribute('data-live');
        if(s.lead===undefined)s.lead=!state.some(function(o){return o!==s&&o.e.getAttribute('data-live')===k&&o.lead});
        if(s.lead){s.v+=Math.round(s.mn+Math.random()*(s.mx-s.mn));state.forEach(function(o){if(o.e.getAttribute('data-live')===k)o.v=s.v})}
        s.e.textContent=fmt(s.v,s.f);
        s.e.classList.remove('tick');void s.e.offsetWidth;s.e.classList.add('tick');
      });
    },1000);
  })();
})();
