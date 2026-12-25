/* About: MY PATH timeline, revealed once as it scrolls into view. */
(function(){
"use strict";

/* ---------- MY PATH: reveal once in view; the line always ends at the 2026 node ---------- */
[].slice.call(document.querySelectorAll('.mp')).forEach(function(m){
  var box=m.querySelector('.mp-in'), last=m.querySelector('.now'), node=last.querySelector('.mp-node');
  function end(){ m.style.setProperty('--end',(box.offsetHeight-last.offsetTop-node.offsetTop-7)+'px'); }
  if('ResizeObserver' in window) new ResizeObserver(end).observe(box); end();
  if(!('IntersectionObserver' in window)){ m.classList.add('in'); return; }
  var io=new IntersectionObserver(function(es){ if(es[0].isIntersecting){ m.classList.add('in'); io.disconnect(); } },{threshold:.4}); io.observe(m);
});
})();
