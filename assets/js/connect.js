/* Responsive frames: four solid frames reflow between a wide, a medium and a narrow layout, led by a lime resize handle.
   Phones and reduced motion get one still layout. */
(function(){
"use strict";
var box=document.querySelector('.rf'); if(!box) return;
var NS='http://www.w3.org/2000/svg', svg=document.createElementNS(NS,'svg'); box.appendChild(svg);
function rect(c){ var e=document.createElementNS(NS,'rect'); e.setAttribute('class',c); e.setAttribute('rx',3); svg.appendChild(e); return e; }
/* each frame: x, y, width, height; w is the layout width the handle holds */
var WIDE={w:200,f:[[0,0,126,72],[132,0,68,33],[132,39,68,33],[0,78,200,34]]};
var MID={w:142,f:[[0,0,142,52],[0,58,68,24],[74,58,68,24],[0,88,142,24]]};
var NARROW={w:72,f:[[0,0,72,40],[0,46,72,18],[0,70,72,18],[0,94,72,18]]};
var ORDER=[WIDE,MID,NARROW,MID], F=[0,1,2,3].map(function(n){ return rect('f'+n); }), handle=rect('handle');
handle.setAttribute('width',2); handle.setAttribute('height',22); handle.setAttribute('rx',1);
function clamp(v){ return v<0?0:v>1?1:v; }
function ease(t){ return t*t*t*(t*(6*t-15)+10); }
function mix(a,b,t){ return a+(b-a)*t; }
function set(e,v){ e.setAttribute('x',v[0].toFixed(2)); e.setAttribute('y',v[1].toFixed(2)); e.setAttribute('width',v[2].toFixed(2)); e.setAttribute('height',v[3].toFixed(2)); }
function ramp(t,a,b){ return ease(clamp((t-a)/(b-a))); }
/* the handle leads. The large and the base frame resize with it; the two small frames step aside while the
   layout changes and return in their new place, so nothing ever crosses */
function draw(A,B,t){
  var w=mix(A.w,B.w,ramp(t,0,.88));
  [0,3].forEach(function(n){ var q=ramp(t,n?.02:.06,n?.9:.94); var r=A.f[n].map(function(a,k){ return mix(a,B.f[n][k],q); }); r[2]=Math.min(r[2],w); set(F[n],r); });
  [1,2].forEach(function(n){
    var late=t>=.5, r=(late?B:A).f[n], o=A===B?1:late?ramp(t,.6+n*.04,.94):1-ramp(t,0,.34);
    set(F[n],[r[0],r[1],Math.max(0,Math.min(r[2],w-r[0])),r[3]]); F[n].style.opacity=o;
  });
  handle.setAttribute('x',(w+9).toFixed(2)); handle.setAttribute('y',45);
}
var MOVE=3000, STAGE=5000, phone=window.matchMedia('(max-width:640px)');
var still=!document.documentElement.classList.contains('anim'), clock=0, before=0, raf=0, visible=false, at=0;
function layout(){
  if(phone.matches){ svg.setAttribute('viewBox','0 0 83 112'); draw(NARROW,NARROW,1); return; }
  svg.setAttribute('viewBox','0 0 214 112');
  if(still) draw(WIDE,WIDE,1); else { paint(); play(); }
}
/* hold first, then move */
function paint(){ draw(ORDER[at],ORDER[(at+1)%4],clamp((clock-(STAGE-MOVE))/MOVE)); }
function frame(now){
  raf=0; if(!visible||still||phone.matches||document.hidden){ before=0; return; }
  if(before) clock+=Math.min(now-before,60); before=now;
  while(clock>=STAGE){ clock-=STAGE; at=(at+1)%4; }
  paint(); raf=requestAnimationFrame(frame);
}
function play(){ if(!raf&&!still&&!phone.matches) raf=requestAnimationFrame(frame); }
if(phone.addEventListener) phone.addEventListener('change',layout); layout();
new IntersectionObserver(function(es){ visible=es[0].isIntersecting; if(visible) play(); },{threshold:.2}).observe(box);
document.addEventListener('visibilitychange',function(){ if(!document.hidden&&visible) play(); });
})();
