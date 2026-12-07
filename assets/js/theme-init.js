(function(){
  var r=document.documentElement, d=new Date(), h=d.getHours(), m=(h>=6&&h<18)?'light':'dark';
  /* 6:00 AM - 6:00 PM light, otherwise dark, by the visitor's own device clock and timezone. A manual pull of the cord overrides until the next 6 AM / 6 PM boundary. */
  try{ var o=JSON.parse(localStorage.getItem('eg-theme-override')||'null'); if(o&&(o.mode==='light'||o.mode==='dark')&&o.until>Date.now()) m=o.mode; else localStorage.removeItem('eg-theme-override'); }catch(e){}
  r.setAttribute('data-mode', m);
  try{ if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) r.classList.remove('anim'); }catch(e){}
})();
