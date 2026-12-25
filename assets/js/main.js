(function(){
"use strict";
var root=document.documentElement;
var RESUME_URL='assets/resume/Elamaran_NG_UIUX_Resume.pdf';   /* replace this file to update the résumé */
var reduced=false; try{reduced=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
var hasGSAP=typeof window.gsap!=='undefined' && typeof window.ScrollTrigger!=='undefined';
var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

if(!hasGSAP||reduced){ root.classList.remove('anim'); }

/* ---------- theme: automatic 6 AM / 6 PM schedule + pull-cord override ---------- */
var cord=$('#themeCord'), meta=$('meta[name="theme-color"]'), OKEY='eg-theme-override';
function autoMode(d){ var h=d.getHours(); return (h>=6&&h<18)?'light':'dark'; }
function nextBoundary(d){ var n=new Date(d.getTime()), h=d.getHours(); if(h<6) n.setHours(6,0,0,0); else if(h<18) n.setHours(18,0,0,0); else { n.setDate(n.getDate()+1); n.setHours(6,0,0,0); } return n.getTime(); }
function readOverride(){ try{ var o=JSON.parse(localStorage.getItem(OKEY)||'null'); if(o&&(o.mode==='light'||o.mode==='dark')&&o.until>Date.now()) return o; localStorage.removeItem(OKEY); }catch(e){} return null; }
function wantedMode(){ var o=readOverride(); return o?o.mode:autoMode(new Date()); }
function syncTheme(){
  var light=root.getAttribute('data-mode')==='light', tip=light?'Pull for dark':'Pull for light';
  cord.setAttribute('aria-checked',light?'true':'false'); cord.title=tip; cord.querySelector('.cord-tip').textContent=tip;
  meta.setAttribute('content', light?'#F3F4EF':'#0A0A0A');
}
function setMode(m){ root.setAttribute('data-mode',m); syncTheme(); }
function applyMode(next,x,y){
  if(root.getAttribute('data-mode')===next) return;
  if(x!=null && document.startViewTransition && !reduced){
    var rad=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    var vt=document.startViewTransition(function(){setMode(next)});
    vt.ready.then(function(){ root.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+rad+'px at '+x+'px '+y+'px)']},{duration:900,easing:'cubic-bezier(.76,0,.24,1)',pseudoElement:'::view-transition-new(root)'}); }).catch(function(){});
  } else if(!reduced){ root.classList.add('mode-anim'); setMode(next); setTimeout(function(){root.classList.remove('mode-anim')},800); }
  else setMode(next);
}
var themeTimer=null;
function scheduleTheme(){
  clearTimeout(themeTimer);
  var wait=Math.max(1000, Math.min(nextBoundary(new Date())-Date.now()+1000, 15*60*1000));
  themeTimer=setTimeout(function(){ applyMode(wantedMode()); scheduleTheme(); }, wait);
}
function pullTheme(){
  var next=root.getAttribute('data-mode')==='dark'?'light':'dark';
  try{ localStorage.setItem(OKEY, JSON.stringify({mode:next, until:nextBoundary(new Date())})); }catch(e){}
  var k=cord.querySelector('.cord-knob').getBoundingClientRect();
  applyMode(next, k.left+k.width/2, k.top+k.height/2); scheduleTheme();
}
syncTheme(); scheduleTheme();
document.addEventListener('visibilitychange',function(){ if(!document.hidden){ applyMode(wantedMode()); scheduleTheme(); } });
(function(){
  var startY=null, pulled=0, dragged=false, suppressUntil=0;
  cord.addEventListener('pointerdown',function(e){ if(e.button!==0) return; startY=e.clientY; pulled=0; dragged=false; try{cord.setPointerCapture(e.pointerId)}catch(_){} cord.classList.add('dragging'); });
  cord.addEventListener('pointermove',function(e){ if(startY==null) return; var dy=Math.max(0,e.clientY-startY); if(dy>4) dragged=true; pulled=Math.min(70,dy*.8); cord.style.setProperty('--pull',pulled+'px'); });
  function end(fire){ if(startY==null) return; startY=null; cord.classList.remove('dragging'); cord.style.setProperty('--pull','0px'); if(dragged){ suppressUntil=Date.now()+400; if(fire && pulled>=24) pullTheme(); } }
  cord.addEventListener('pointerup',function(){ end(true); });
  cord.addEventListener('pointercancel',function(){ end(false); });
  cord.addEventListener('click',function(){ if(Date.now()<suppressUntil) return; cord.classList.remove('tug'); void cord.offsetWidth; cord.classList.add('tug'); pullTheme(); });
  cord.addEventListener('animationend',function(e){ if(e.animationName==='cordTug') cord.classList.remove('tug'); });
})();

/* ---------- toast ---------- */
var toastT; function toast(msg){ var t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(function(){t.classList.remove('show')},2600); }

/* ---------- résumé download ---------- */
/* ---------- résumé viewer: renders the embedded PDF in-page with PDF.js (works inside the sandboxed artifact frame) ---------- */
var PDFJS='assets/vendor/pdfjs/pdf.min.js', PDFJS_WORKER='assets/vendor/pdfjs/pdf.worker.min.js';
var rv=$('#resumeViewer'), rvPages=$('#rvPages'), rvStatus=$('#rvStatus'), rvLast=null, rvState='idle', pdfjsP=null;
function loadScript(src){ return new Promise(function(res,rej){ var sc=document.createElement('script'); sc.src=src; sc.onload=res; sc.onerror=function(){rej(new Error('script'))}; document.head.appendChild(sc); }); }
function getPdfjs(){
  if(!pdfjsP){
    pdfjsP=loadScript(PDFJS_WORKER).then(function(){ return loadScript(PDFJS); }).then(function(){ var lib=window.pdfjsLib; if(!lib) throw new Error('pdfjs'); lib.GlobalWorkerOptions.workerSrc=PDFJS_WORKER; return lib; });
    pdfjsP.catch(function(){ pdfjsP=null; });
  }
  return pdfjsP;
}
function saveResume(){
  /* standard browser download of the résumé file (on claude.ai this used the artifact's save-file service) */
  try{ var a=document.createElement('a'); a.href=RESUME_URL; a.download='Elamaran_NG_UIUX_Resume.pdf'; document.body.appendChild(a); a.click(); a.remove(); }catch(err){ toast('Email me for a copy of my résumé.'); }
}
function rvFail(){ rvState='idle'; rvStatus.innerHTML='The résumé viewer couldn’t load here.<br><button class="btn sm" id="rvSave" data-cursor="link">Save PDF</button>'; $('#rvSave').addEventListener('click',saveResume); }
function renderResume(){
  if(rvState!=='idle') return;
  rvState='loading'; rvPages.innerHTML=''; rvStatus.textContent='Loading résumé…';
  getPdfjs().then(function(lib){
    return lib.getDocument({url:RESUME_URL, isEvalSupported:false}).promise;
  }).then(function(pdf){
    var chain=Promise.resolve();
    for(var n=1;n<=pdf.numPages;n++) (function(n){
      chain=chain.then(function(){ return pdf.getPage(n); }).then(function(page){
        var base=page.getViewport({scale:1}), cssW=Math.min(820, rvPages.clientWidth||820), dpr=Math.min(window.devicePixelRatio||1,3);
        var vp=page.getViewport({scale:(cssW/base.width)*dpr*(cssW<600?2.6:1.25)});
        var c=document.createElement('canvas'); c.width=Math.floor(vp.width); c.height=Math.floor(vp.height);
        c.setAttribute('role','img'); c.setAttribute('aria-label','Résumé, page '+n+' of '+pdf.numPages);
        rvPages.appendChild(c);
        return page.render({canvasContext:c.getContext('2d'), viewport:vp}).promise.then(function(){ return page.getTextContent(); }).then(function(tc){
          var t=document.createElement('div'); t.className='rv-sr'; t.textContent=tc.items.map(function(it){return it.str}).join(' '); rvPages.appendChild(t);
        });
      });
    })(n);
    return chain;
  }).then(function(){ rvStatus.textContent=''; rvState='done'; }).catch(rvFail);
}
function openResume(){
  rvLast=document.activeElement; closeMenu();
  rv.classList.add('open'); rv.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; if(lenis) lenis.stop();
  $('#rvBody').scrollTop=0; renderResume();
  setTimeout(function(){ $('.rv-back').focus(); },60);
}
function closeResume(){
  if(!rv.classList.contains('open')) return;
  rv.classList.remove('open'); rv.setAttribute('aria-hidden','true'); rvPages.classList.remove('zoom'); $('#rvHint').textContent='Tap the page to zoom';
  document.body.style.overflow=''; if(lenis) lenis.start();
  if(rvLast && rvLast.focus) rvLast.focus();
}
$$('[data-resume]').forEach(function(b){ b.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); openResume(); }); });
$$('[data-rv-close]').forEach(function(b){ b.addEventListener('click',closeResume); });
$('#rvDownload').addEventListener('click',saveResume);
rvPages.addEventListener('click',function(e){ if(e.target.tagName==='CANVAS'){ var z=rvPages.classList.toggle('zoom'); $('#rvHint').textContent=z?'Tap the page to fit the screen':'Tap the page to zoom'; } });
document.addEventListener('keydown',function(e){ if(e.key==='Escape' && rv.classList.contains('open')) closeResume(); });

/* ---------- contact form: prepares an email or a WhatsApp message; nothing is sent or stored by this site ---------- */
var CONTACT_EMAIL='elamaranng7@gmail.com';
var WHATSAPP_NUMBER='917010805392';   /* the phone number already on this site (+91 70108 05392), digits only for wa.me */
var cf=$('#contactForm'), cfForm=$('#cfForm'), cfStatus=$('#cfStatus'), cfLast=null, cfTried=false;
var cfFields={
  name:{el:$('#cfName'),err:$('#cfNameErr'),check:function(v){ v=v.trim(); if(!v) return 'Please enter your full name.'; if(v.length<2) return 'Your name looks too short. Please enter your full name.'; return ''; }},
  phone:{el:$('#cfPhone'),err:$('#cfPhoneErr'),check:function(v){ v=v.trim(); if(!v) return 'Please enter your contact number.'; var d=v.replace(/\D/g,''); if(!/^\+?[\d\s().-]+$/.test(v)||d.length<7||d.length>15) return 'Please enter a valid phone number: 7 to 15 digits, with your country code if you’re outside India.'; return ''; }},
  email:{el:$('#cfEmail'),err:$('#cfEmailErr'),check:function(v){ v=v.trim(); if(!v) return 'Please enter your email address.'; if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'That email address doesn’t look right. Please check it, e.g. name@example.com.'; return ''; }},
  message:{el:$('#cfMsg'),err:$('#cfMsgErr'),check:function(v){ if(!v.trim()) return 'Please add a short message so I know how I can help.'; return ''; }}
};
function cfCheck(key){ var f=cfFields[key], msg=f.check(f.el.value); f.err.textContent=msg; f.el.setAttribute('aria-invalid',msg?'true':'false'); return !msg; }
function cfValidate(){ var first=null; Object.keys(cfFields).forEach(function(k){ if(!cfCheck(k)&&!first) first=cfFields[k].el; }); return first; }
Object.keys(cfFields).forEach(function(k){
  var f=cfFields[k];
  f.el.addEventListener('input',function(){ if(cfTried||f.el.getAttribute('aria-invalid')==='true') cfCheck(k); cfStatus.textContent=''; });
  f.el.addEventListener('blur',function(){ if(cfTried) cfCheck(k); });
});
var cfCount=$('#cfMsgCount'); cfFields.message.el.addEventListener('input',function(){ cfCount.textContent=cfFields.message.el.value.length+' / 1500'; });
function cfData(){ return {name:cfFields.name.el.value.trim(), phone:cfFields.phone.el.value.trim(), email:cfFields.email.el.value.trim(), message:cfFields.message.el.value.trim()}; }
function cfMailto(d){
  var body=['Hi Elamaran,','','You have a new message from your portfolio contact form.','','Name: '+d.name,'Contact number: '+d.phone,'Email: '+d.email,'','Message:',d.message].join('\r\n');
  return 'mailto:'+CONTACT_EMAIL+'?subject='+encodeURIComponent('New Portfolio Contact Message')+'&body='+encodeURIComponent(body);
}
function cfWhatsApp(d){
  var text=['Hi Elamaran, I’m reaching out from your portfolio.','','*Name:* '+d.name,'*Contact number:* '+d.phone,'*Email:* '+d.email,'','*Message:*',d.message].join('\n');
  return 'https://wa.me/'+WHATSAPP_NUMBER+'?text='+encodeURIComponent(text);
}
function cfOpen(url){ var a=document.createElement('a'); a.href=url; a.target='_blank'; a.rel='noopener noreferrer'; document.body.appendChild(a); a.click(); a.remove(); }
/* buttons act directly (no form submission), so they also work inside a sandboxed frame that blocks form submits */
cfForm.addEventListener('submit',function(e){ e.preventDefault(); });
$$('#cfForm input').forEach(function(inp,i,all){ inp.addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); (all[i+1]||cfFields.message.el).focus(); } }); });
function cfSend(via){
  cfTried=true;
  var bad=cfValidate();
  if(bad){ cfStatus.textContent=''; bad.focus(); return; }
  var d=cfData();
  if(via==='whatsapp'){
    cfOpen(cfWhatsApp(d));
    cfStatus.textContent='WhatsApp should now open with your message filled in. Please review it and tap Send in WhatsApp. It isn’t sent until you do.';
  } else {
    cfOpen(cfMailto(d));
    cfStatus.textContent='Your email app should now open with this message addressed to '+CONTACT_EMAIL+'. It isn’t sent until you press Send there. If nothing opened, you can write to '+CONTACT_EMAIL+' directly.';
  }
}
$$('[data-cf-send]').forEach(function(b){ b.addEventListener('click',function(){ cfSend(b.value); }); });
function cfFocusables(){ return [].slice.call(cf.querySelectorAll('button,input,textarea,[href]')).filter(function(x){ return !x.disabled && x.offsetParent!==null; }); }
function openContact(){
  cfLast=document.activeElement; closeMenu();
  cf.classList.add('open'); cf.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; if(lenis) lenis.stop();
  setTimeout(function(){ cfFields.name.el.focus(); },80);
}
function closeContact(){
  if(!cf.classList.contains('open')) return;
  cf.classList.remove('open'); cf.setAttribute('aria-hidden','true'); document.body.style.overflow=''; if(lenis) lenis.start();
  if(cfLast && cfLast.focus) cfLast.focus();
}
$$('[data-contact]').forEach(function(b){ b.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); openContact(); }); });
$$('[data-cf-close]').forEach(function(b){ b.addEventListener('click',closeContact); });
document.addEventListener('keydown',function(e){
  if(!cf.classList.contains('open')) return;
  if(e.key==='Escape'){ e.preventDefault(); closeContact(); return; }
  if(e.key==='Tab'){ var f=cfFocusables(); if(!f.length) return; var i=f.indexOf(document.activeElement);
    if(e.shiftKey && (i<=0)){ e.preventDefault(); f[f.length-1].focus(); } else if(!e.shiftKey && i===f.length-1){ e.preventDefault(); f[0].focus(); } }
});


/* ---------- clock ---------- */
function tick(){ if(!document.getElementById('clock')) return; try{ $('#clock').textContent=new Intl.DateTimeFormat('en-IN',{hour:'2-digit',minute:'2-digit',hour12:true,timeZone:'Asia/Kolkata'}).format(new Date())+' IST'; }catch(e){} }
tick(); setInterval(tick,30000);

/* ---------- mobile menu ---------- */
var menuBtn=$('#menuBtn'), mm=$('#mobileMenu');
function closeMenu(){ document.body.classList.remove('menu-open'); menuBtn.setAttribute('aria-expanded','false'); mm.setAttribute('aria-hidden','true'); if(lenis)lenis.start(); }
menuBtn.addEventListener('click',function(){ var o=document.body.classList.toggle('menu-open'); menuBtn.setAttribute('aria-expanded',o); mm.setAttribute('aria-hidden',!o); if(lenis){o?lenis.stop():lenis.start()} });

/* ---------- smooth scroll ---------- */
var lenis=null;
if(hasGSAP && !reduced && typeof window.Lenis!=='undefined'){
  try{
    lenis=new Lenis({duration:1.15,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t))},smoothWheel:true});
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(function(t){lenis.raf(t*1000)});
    gsap.ticker.lagSmoothing(0);
  }catch(e){lenis=null}
}
function goTo(target){ var el=typeof target==='string'?$(target):target; if(!el)return; if(lenis) lenis.scrollTo(el,{offset:target==='#top'?0:-70,duration:1.6}); else el.scrollIntoView({behavior:reduced?'auto':'smooth'}); }
$$('a[href^="#"]').forEach(function(a){ var h=a.getAttribute('href'); if(h.length<2)return; a.addEventListener('click',function(e){ var t=$(h); if(!t)return; e.preventDefault(); var wasOpen=document.body.classList.contains('menu-open'); closeMenu(); setTimeout(function(){goTo(h==='#top'?'#top':t)}, wasOpen?450:0); }); });
$('#toTop').addEventListener('click',function(){goTo('#top')});

/* ---------- nav hide on scroll ---------- */
var nav=$('#nav'), lastY=0;
function onScroll(){ var y=window.scrollY; nav.classList.toggle('scrolled',y>40); if(!document.body.classList.contains('menu-open')) lastY=y; }
window.addEventListener('scroll',onScroll,{passive:true});

/* ---------- cursor ---------- */
var fine=false; try{fine=matchMedia('(hover:hover) and (pointer:fine)').matches}catch(e){}
if(fine && !reduced){
  root.classList.add('has-cursor');
  var cur=$('#cursor'), dot=$('#cursorDot'), mx=innerWidth/2, my=innerHeight/2, cx=mx, cy=my;
  window.addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY;dot.style.transform='translate('+mx+'px,'+my+'px)'},{passive:true});
  (function loop(){ cx+=(mx-cx)*.16; cy+=(my-cy)*.16; cur.style.transform='translate('+cx+'px,'+cy+'px)'; requestAnimationFrame(loop); })();
  document.addEventListener('mouseover',function(e){ var t=e.target.closest('[data-cursor]'); cur.classList.toggle('is-view',!!t&&t.dataset.cursor==='view'); cur.classList.toggle('is-link',!!t&&t.dataset.cursor==='link'); });
  document.addEventListener('mouseleave',function(){cur.style.opacity=0;dot.style.opacity=0}); document.addEventListener('mouseenter',function(){cur.style.opacity=1;dot.style.opacity=1});
  /* magnetic buttons */
  $$('.btn, .brand-mark').forEach(function(b){
    b.addEventListener('mousemove',function(e){ var r=b.getBoundingClientRect(); var dx=(e.clientX-r.left-r.width/2)*.18, dy=(e.clientY-r.top-r.height/2)*.28; b.style.transform='translate('+dx+'px,'+dy+'px)'; b.style.transition='transform .2s'; });
    b.addEventListener('mouseleave',function(){ b.style.transform=''; b.style.transition='transform .8s cubic-bezier(.22,1,.36,1)'; });
  });
}

/* ---------- case studies ---------- */
var CS=window.PORTFOLIO_PROJECTS||{};
var drawer=$('#drawer'), body=$('#csBody'), lastFocus=null;
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function openCS(id){
  var c=CS[id]; if(!c)return; lastFocus=document.activeElement;
  var h='<div class="cs-cover"><img alt="" src="'+document.getElementById(c.img).src+'"></div><h3 class="cs-title" id="csTitle">'+esc(c.t)+'</h3><p class="cs-sum">'+esc(c.s)+'</p><div class="cs-facts">'+c.f.map(function(x){return '<div><span class="label">'+esc(x[0])+'</span><b>'+esc(x[1])+'</b></div>'}).join('')+'</div>';
  var n=0, num=function(){ n++; return '<span class="cs-n">0'+n+'</span>'; };
  if(c.p) h+='<div class="cs-block"><h4>'+num()+'Problem</h4><p class="cs-p">'+esc(c.p)+'</p></div>';
  c.b.forEach(function(b){ h+='<div class="cs-block"><h4>'+num()+esc(b[0])+'</h4><ul>'+b[1].map(function(li){return '<li>'+esc(li)+'</li>'}).join('')+'</ul></div>'; });
  if(c.o) h+='<div class="cs-block"><h4>'+num()+'Outcome</h4><div class="cs-out">'+c.o.map(function(x){return '<div'+(x[2]?' class="proj"':'')+'>'+(x[2]?'<em>Projected</em>':'')+'<b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span></div>'}).join('')+'</div>'+(c.on?'<p class="cs-p" style="margin-top:14px">'+esc(c.on)+'</p>':'')+'</div>';
  var cta=c.cta||{sub:'Screens, process and details on Behance',btn:'Open on Behance ↗'};
  h+='<div class="cs-cta"><p>View Full Case Study<span>'+esc(cta.sub)+'</span></p><a class="btn primary" href="'+esc(c.be)+'" target="_blank" rel="noopener noreferrer">'+esc(cta.btn)+'</a></div>';
  body.innerHTML=h; body.scrollTop=0; $('#csKicker').textContent=c.k;
  drawer.classList.add('open'); drawer.setAttribute('aria-hidden','false'); if(lenis)lenis.stop(); document.body.style.overflow='hidden';
  setTimeout(function(){ $('.close',drawer).focus(); },50);
}
function closeCS(){ drawer.classList.remove('open'); drawer.setAttribute('aria-hidden','true'); if(lenis)lenis.start(); document.body.style.overflow=''; if(lastFocus)lastFocus.focus(); }
$$('[data-open]').forEach(function(el){ el.addEventListener('click',function(){openCS(el.dataset.open)}); el.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){e.preventDefault();openCS(el.dataset.open)} }); });
/* project covers: a click goes to the same place as the card's one View Case Study link */
$$('[data-card-link]').forEach(function(el){ el.addEventListener('click',function(){ var a=$('.p-actions a',el.closest('.proj')); if(a) a.click(); }); });
$$('[data-close]',drawer).forEach(function(el){el.addEventListener('click',closeCS)});
var lb=$('#lightbox');
$('#lbImg').src=$('#certOpen img').src;
$$('[data-cert]').forEach(function(b){b.addEventListener('click',function(){$('#certOpen').click()})});
$('#certOpen').addEventListener('click',function(){ lastFocus=document.activeElement; lb.classList.add('open'); lb.setAttribute('aria-hidden','false'); if(lenis)lenis.stop(); $('.close',lb).focus(); });
function closeLB(){ lb.classList.remove('open'); lb.setAttribute('aria-hidden','true'); if(lenis)lenis.start(); if(lastFocus)lastFocus.focus(); }
lb.addEventListener('click',function(e){ if(e.target===lb||e.target.closest('[data-close]'))closeLB(); });
document.addEventListener('keydown',function(e){ if(e.key==='Escape'){ if(drawer.classList.contains('open'))closeCS(); if(lb.classList.contains('open'))closeLB(); if(document.body.classList.contains('menu-open'))closeMenu(); } });

/* ---------- word splitting ---------- */
function split(el){
  var out=document.createDocumentFragment();
  Array.prototype.slice.call(el.childNodes).forEach(function(n){
    if(n.nodeType===3){
      n.textContent.split(/(\s+)/).forEach(function(p){
        if(!p)return; if(/^\s+$/.test(p)){out.appendChild(document.createTextNode(' '));return;}
        var w=document.createElement('span'); w.className='w'; var i=document.createElement('span'); i.className='wi'; i.textContent=p; w.appendChild(i); out.appendChild(w);
      });
    } else if(n.nodeType===1){ var c=n.cloneNode(false); split(n); while(n.firstChild)c.appendChild(n.firstChild); out.appendChild(c); }
  });
  el.innerHTML=''; el.appendChild(out);
}

/* ---------- marquee (always) ---------- */
var mq=$('#marquee'), mqX=0, mqDir=-1, mqBoost=0;
function mqStep(){ var half=mq.scrollWidth/2; mqX+=(.6+mqBoost)*mqDir; if(mqX<=-half)mqX+=half; if(mqX>0)mqX-=half; mq.style.transform='translate3d('+mqX+'px,0,0)'; mqBoost*=.92; requestAnimationFrame(mqStep); }
if(!reduced) requestAnimationFrame(mqStep);
if(lenis){ lenis.on('scroll',function(e){ var v=e.velocity||0; if(Math.abs(v)>.2){ mqDir=v>0?-1:1; } mqBoost=Math.min(Math.abs(v)*.6,14); }); }

if(!hasGSAP||reduced){ var ld=$('#loader'); if(ld)ld.remove(); return; }

/* =================== GSAP MOTION =================== */
gsap.registerPlugin(ScrollTrigger);
var EASE='expo.out';
$$('[data-split]').forEach(split);

/* initial hidden states for scroll content */
$$('[data-split]').forEach(function(el){ gsap.set($$('.wi',el),{yPercent:110}); });
gsap.set('.fade',{autoAlpha:0,y:36});
gsap.set('.mask',{clipPath:'inset(100% 0% 0% 0%)'});

/* ---- loader + hero intro ---- */
var counter={v:0};
var intro=gsap.timeline({defaults:{ease:EASE}});
intro.to(counter,{v:100,duration:1.1,ease:'power2.inOut',onUpdate:function(){ $('#count').textContent=Math.round(counter.v); }})
  .to('#lbar',{scaleX:1,duration:1.1,ease:'power2.inOut'},0)
  .to('#loader',{yPercent:-100,duration:1.1,ease:'expo.inOut'},'+=.1')
  .add(function(){ var l=$('#loader'); if(l) l.style.pointerEvents='none'; })
  .to('.portrait',{clipPath:'inset(0% 0 0 0)',duration:1.6,ease:'expo.inOut'},'-=.75')
  .fromTo('#heroImg',{scale:1.35},{scale:1.08,duration:2.2,ease:EASE},'<')
  .to('.hero-title .ln > span',{y:0,duration:1.3,stagger:.09},'-=1.25')
  .to('.nav-in',{opacity:1,duration:1},'<')
  .to('.hero-meta > *',{opacity:1,duration:1,stagger:.08},'-=1.1')
  .fromTo('.hero-meta > *',{y:14},{y:0,duration:1,stagger:.08},'<')
  .to('.hero-title .ul path',{strokeDashoffset:0,duration:1.1,ease:'power3.inOut'},'-=.7')
  .to('.badge',{scale:1,duration:1.2,ease:'back.out(1.6)'},'-=.9')
  .fromTo(['.hero-intro','.hero-cta','.scroll-ind','.portrait-cap'],{opacity:0,y:24},{opacity:1,y:0,duration:1.1,stagger:.08},'-=1')
  .add(function(){ var l=$('#loader'); if(l) l.remove(); ScrollTrigger.refresh(); });

/* ---- hero parallax on scroll ---- */
gsap.to('#heroImg',{yPercent:-10,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
gsap.to('.hero-title',{yPercent:-14,opacity:.25,ease:'none',scrollTrigger:{trigger:'.hero',start:'30% top',end:'bottom top',scrub:true}});
gsap.to('.badge',{rotate:120,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});

/* ---- gentle pointer parallax on portrait ---- */
if(fine){
  var hp=$('.hero-portrait'), qx=gsap.quickTo('.portrait','x',{duration:1.2,ease:'power3'}), qy=gsap.quickTo('.portrait','y',{duration:1.2,ease:'power3'});
  $('.hero').addEventListener('mousemove',function(e){ var r=hp.getBoundingClientRect(); qx((e.clientX-(r.left+r.width/2))/r.width*-14); qy((e.clientY-(r.top+r.height/2))/r.height*-10); });
  $('.hero').addEventListener('mouseleave',function(){qx(0);qy(0)});
}

/* ---- split headings ---- */
$$('[data-split]').forEach(function(el){
  gsap.to($$('.wi',el),{yPercent:0,duration:1.25,ease:EASE,stagger:.045,scrollTrigger:{trigger:el,start:'top 86%',once:true}});
});
/* ---- fades ---- */
ScrollTrigger.batch('.fade',{start:'top 90%',once:true,onEnter:function(b){ gsap.to(b,{autoAlpha:1,y:0,duration:1.2,ease:EASE,stagger:.08,overwrite:true}); }});
/* ---- MY PATH card: fade up once, then its entries follow one by one ---- */
var pathCard=$('.path-card');
if(pathCard){
  gsap.timeline({scrollTrigger:{trigger:pathCard,start:'top 88%',once:true}})
    .fromTo(pathCard,{autoAlpha:0,y:24},{autoAlpha:1,y:0,duration:.9,ease:'power3.out',clearProps:'transform'})
    .fromTo($$('li',pathCard),{autoAlpha:0,y:10},{autoAlpha:1,y:0,duration:.6,ease:'power2.out',stagger:.12,clearProps:'transform'},'-=.5');
}
/* ---- mask reveals ---- */
$$('.mask').forEach(function(m){
  var inner=m.querySelector('img')||m.firstElementChild;
  var tl=gsap.timeline({scrollTrigger:{trigger:m.closest('.p-media,.about-photo,.cert-card')||m,start:'top 82%',once:true}});
  tl.to(m,{clipPath:'inset(0% 0% 0% 0%)',duration:1.5,ease:'expo.inOut'});
  if(inner && inner.closest('.p-img')){
    /* project covers: pause the CSS hover transition during the reveal, end at exactly 100%, then hand transform back to CSS */
    tl.fromTo(inner,{scale:1.25},{scale:1,duration:2,ease:EASE,immediateRender:true,onStart:function(){ inner.style.transition='none'; },onComplete:function(){ gsap.set(inner,{clearProps:'transform,scale'}); inner.style.transition=''; }},'<');
  } else if(inner) tl.from(inner,{scale:1.25,duration:2,ease:EASE},'<');
});
/* ---- project gallery: staggered entrances ---- */
$$('.gallery .proj').forEach(function(pr){ var med=pr.querySelector('.p-media'); if(!med) return; gsap.fromTo(med,{y:70,autoAlpha:0},{y:0,autoAlpha:1,duration:1.4,ease:EASE,clearProps:'transform,opacity,visibility',scrollTrigger:{trigger:pr,start:'top 86%',once:true}}); });
/* ---- scroll parallax on mockups & images ---- */
$$('[data-speed]').forEach(function(el){
  var s=parseFloat(el.dataset.speed);
  gsap.fromTo(el,{yPercent:-s},{yPercent:s,ease:'none',scrollTrigger:{trigger:el.closest('.p-media,.about-photo')||el,start:'top bottom',end:'bottom top',scrub:true}});
});
/* ---- counters ---- */
$$('[data-count]').forEach(function(el){
  var end=+el.dataset.count, o={v:0};
  ScrollTrigger.create({trigger:el,start:'top 92%',once:true,onEnter:function(){ gsap.to(o,{v:end,duration:1.8,ease:'power3.out',onUpdate:function(){el.textContent=Math.round(o.v)}}); }});
});
gsap.to('#vrail',{scaleY:1,ease:'none',scrollTrigger:{trigger:'#vtl',start:'top 70%',end:'bottom 60%',scrub:true}});
/* ---- process rail ---- */
gsap.to('#rail',{scaleY:1,ease:'none',scrollTrigger:{trigger:'#steps',start:'top 60%',end:'bottom 60%',scrub:true}});
$$('.step').forEach(function(s){ ScrollTrigger.create({trigger:s,start:'top 60%',onEnter:function(){s.classList.add('on')},onLeaveBack:function(){s.classList.remove('on')}}); });
/* ---- section background shift (sparingly) ---- */

window.addEventListener('load',function(){ScrollTrigger.refresh()});
})();
