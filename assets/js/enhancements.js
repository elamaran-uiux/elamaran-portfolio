/* Refinements: IntersectionObserver reveals, About text interaction, footer name, cursor scroll trail */
(function(){
"use strict";
var root=document.documentElement, reduced=false;
try{reduced=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
var fine=false; try{fine=matchMedia('(hover:hover) and (pointer:fine)').matches}catch(e){}

/* split the About lead into words (text stays identical) */
var lead=document.getElementById('aboutLead'), words=[];
if(lead){
  var n=0;
  (function wrap(el){
    Array.prototype.slice.call(el.childNodes).forEach(function(node){
      if(node.nodeType===3){
        var f=document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(function(p){
          if(!p) return;
          if(/^\s+$/.test(p)){ f.appendChild(document.createTextNode(p)); return; }
          var sp=document.createElement('span'); sp.className='aw'; sp.style.setProperty('--i',n++); sp.textContent=p; f.appendChild(sp); words.push(sp);
        });
        el.replaceChild(f,node);
      } else if(node.nodeType===1){ wrap(node); }
    });
  })(lead);
}

/* reveal once when scrolled into view */
var targets=[].slice.call(document.querySelectorAll('.io, #aboutLead'));
function show(el){ el.classList.add('in'); }
if('IntersectionObserver' in window && root.classList.contains('anim')){
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if(e.isIntersecting){ show(e.target); io.unobserve(e.target); } });
  },{rootMargin:'0px 0px -12% 0px',threshold:0.15});
  targets.forEach(function(t){ io.observe(t); });
} else { targets.forEach(show); }

/* About: gentle proximity highlight under the mouse (desktop only) */
var about=document.querySelector('#about .about-copy');
if(lead && about && fine && !reduced){
  var raf=0, mx=0, my=0;
  function paint(){
    raf=0;
    for(var i=0;i<words.length;i++){
      var r=words[i].getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
      var d=Math.hypot(mx-cx,(my-cy)*1.6), p=Math.max(0,1-d/170);
      words[i].style.setProperty('--p',p.toFixed(3));
    }
  }
  about.addEventListener('mousemove',function(e){ mx=e.clientX; my=e.clientY; lead.classList.add('hovering'); if(!raf) raf=requestAnimationFrame(paint); });
  about.addEventListener('mouseleave',function(){ lead.classList.remove('hovering'); words.forEach(function(w){ w.style.setProperty('--p',0); }); });
}

/* cursor: green arrow trail that follows mouse movement and scrolling */
var trail=document.getElementById('cursorTrail');
if(trail && fine && !reduced){
  var px=-100, py=-100, lpx=-100, lpy=-100, lastY=window.scrollY, vx=0, vy=0, len=0, op=0, ang=0, running=false;
  function tick(){
    var y=window.scrollY, ds=y-lastY; lastY=y;
    var dx=px-lpx, dy=(py-lpy)+ds; lpx=px; lpy=py;
    vx+=(dx-vx)*0.28; vy+=(dy-vy)*0.28;
    var sp=Math.hypot(vx,vy);
    if(sp>0.6) ang=Math.atan2(vy,vx)*180/Math.PI-90;
    len+=(Math.min(sp*5.5,170)-len)*0.22;
    op+=((sp>1.2?0.85:0)-op)*0.12;
    if(len<0.6 && op<0.02){ trail.style.opacity=0; running=false; return; }
    var ux=sp>0.01?vx/sp:0, uy=sp>0.01?vy/sp:1, off=24;
    trail.style.height=len.toFixed(1)+'px';
    trail.style.opacity=op.toFixed(3);
    trail.style.transform='translate('+(px-ux*off).toFixed(1)+'px,'+(py-uy*off-len).toFixed(1)+'px) rotate('+ang.toFixed(1)+'deg)';
    requestAnimationFrame(tick);
  }
  function start(){ if(!running && px>=0){ running=true; requestAnimationFrame(tick); } }
  window.addEventListener('mousemove',function(e){ if(lpx<0){lpx=e.clientX;lpy=e.clientY;} px=e.clientX; py=e.clientY; start(); },{passive:true});
  window.addEventListener('scroll',start,{passive:true});
}
/* touch alternative: a soft green ripple where you tap */
if(!fine && !reduced){
  window.addEventListener('pointerdown',function(e){
    if(e.pointerType==='mouse') return;
    var r=document.createElement('span'); r.className='tap-ripple'; r.style.left=e.clientX+'px'; r.style.top=e.clientY+'px';
    document.body.appendChild(r); setTimeout(function(){ r.remove(); },650);
  },{passive:true});
}

/* nav: highlight the section in view */
var navMap={work:'work',about:'about',process:'process',ai:'process',journey:'journey',personal:'journey',contact:'contact'};
var navLinks=[].slice.call(document.querySelectorAll('.links a[href^="#"], .mobile-menu a.big'));
function setActive(id){
  navLinks.forEach(function(a){ var on=a.getAttribute('href')==='#'+id; a.classList.toggle('active',on); if(on) a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current'); });
}
if('IntersectionObserver' in window){
  var spy=new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if(e.isIntersecting){ setActive(navMap[e.target.id]); } });
  },{rootMargin:'-45% 0px -50% 0px',threshold:0});
  Object.keys(navMap).forEach(function(id){ var el=document.getElementById(id); if(el) spy.observe(el); });
  var top=document.getElementById('top');
  if(top) new IntersectionObserver(function(en){ if(en[0].isIntersecting) setActive(null); },{rootMargin:'-45% 0px -50% 0px'}).observe(top);
}
navLinks.forEach(function(a){ a.addEventListener('click',function(){ setActive(navMap[a.getAttribute('href').slice(1)]); }); });

/* Designing with AI: draw the path with scroll and light up each stage as it is reached */
var aiw=document.getElementById('aiFlow');
if(aiw){
  var stages=[].slice.call(aiw.querySelectorAll('.aiw-stage'));
  var setP=function(p){ aiw.style.setProperty('--p',p.toFixed(3)); stages.forEach(function(st,i){ st.classList.toggle('on', p>=(i+0.35)/stages.length); }); if(p>=0.999) aiw.classList.add('drawn'); };
  if(!root.classList.contains('anim')||!window.ScrollTrigger){ setP(1); }
  else { ScrollTrigger.create({trigger:aiw,start:'top 78%',end:'bottom 62%',scrub:0.6,onUpdate:function(t){ setP(Math.max(parseFloat(aiw.style.getPropertyValue('--p'))||0,t.progress)); }}); }
}
/* project gallery: mark reveal; cover drifts slightly with the cursor (fine pointers only) */
[].slice.call(document.querySelectorAll('.gallery .proj')).forEach(function(pr){
  if('IntersectionObserver' in window && root.classList.contains('anim')){ var o=new IntersectionObserver(function(en){ if(en[0].isIntersecting){ pr.classList.add('seen'); o.disconnect(); } },{threshold:.25}); o.observe(pr); } else pr.classList.add('seen');
  var med=pr.querySelector('.p-media'), img=pr.querySelector('.p-img img');
  if(!med||!img||!fine||reduced) return;
  med.addEventListener('pointermove',function(e){ var r=med.getBoundingClientRect(); img.style.setProperty('--mx',(((e.clientX-r.left)/r.width-.5)*-12).toFixed(1)+'px'); img.style.setProperty('--my',(((e.clientY-r.top)/r.height-.5)*-8).toFixed(1)+'px'); });
  med.addEventListener('pointerleave',function(){ img.style.setProperty('--mx','0px'); img.style.setProperty('--my','0px'); });
});

/* footer: visitor's local time (browser timezone via Intl, 12-hour, updates each minute) */
var lcClock=document.getElementById('localClock');
function paintClock(){
  if(!lcClock) return; var now=new Date();
  try{
    var parts=new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit',hour12:true,timeZoneName:'short'}).formatToParts(now), t='', tz='';
    parts.forEach(function(p){ if(p.type==='timeZoneName') tz=p.value; else if(p.type==='dayPeriod') t+=p.value.toUpperCase(); else t+=p.value; });
    lcClock.textContent=t.replace(/[\s,]+$/,'').trim()+(tz?' '+tz:'');
  }catch(e){ lcClock.textContent=now.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}); }
  lcClock.setAttribute('datetime', now.toISOString());
}
(function clockLoop(){ paintClock(); var n=new Date(); setTimeout(clockLoop, 60000-(n.getSeconds()*1000+n.getMilliseconds())+50); })();
document.addEventListener('visibilitychange',function(){ if(!document.hidden) paintClock(); });
})();
