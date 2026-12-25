/* The turning shell (rot.html). See js/rotshell.js for the whole idea. Holds the app (address in ?u=, same origin only) in one iframe "es-rot":
   Always used on touch devices (portrait too, so a turn never reloads the app). Landscape = the frame is portrait-sized (width = available height, height = available width) and turned -90deg (device turned counter-clockwise, screen.orientation.angle 90)
   or +90deg (angle 270 / -90); portrait = the frame fills the screen. The frame covers the WHOLE screen and the device safe areas are passed to the app as --sa-* (window.__setSA); the keyboard shrinks the frame (virtual width when turned). */
(function(){
  var f=document.getElementById('rotf'), p=document.getElementById('rotp');
  var words=false, u=location.href.replace(/[^\/]*$/,'')+'index.html';
  try{ var q=new URLSearchParams(location.search).get('u'); if(q){ var x=new URL(q,location.href); if(x.origin===location.origin&&!/rot(-words)?\.html$/.test(x.pathname)) u=x.href; } }catch(e){}
  words=/words\.html/.test(u)||/easywords/i.test(location.hostname);
  var bg=words?'#69b8f0':'#FFA926';   // the app's own html background (index.html / words.html)
  document.documentElement.style.background=bg; document.body.style.background=bg; f.style.background=bg;
  document.title=words?'EasyWords':'EasyStudy';
  var angle=function(){
    try{ if(screen.orientation&&typeof screen.orientation.angle==='number') return screen.orientation.angle; }catch(e){}
    return typeof window.orientation==='number'?window.orientation:90;
  };
  // THE FRAME MUST REACH THE REAL SCREEN EDGES (2026-12-24, Ahmed, 2nd report: an orange strip ~60pt under the map / every page in the installed iPhone app, shell colour showing under the app).
  // On the installed iOS app innerHeight / 100% can be SHORTER than the screen, so the frame (sized from them) stopped above the bottom. Only in the installed app (standalone) the frame takes the biggest of
  // innerHeight, the large viewport (100lvh/100lvw probe) and the real screen side, if that is at most 120px more (a windowed iPad is never stretched). Guard: tools/check/safe_area_check.js (screen taller than viewport).
  var stand=false; try{ stand=window.navigator.standalone===true||matchMedia('(display-mode:standalone)').matches||matchMedia('(display-mode:fullscreen)').matches; }catch(e){}
  var pr=document.createElement('div'); pr.style.cssText='position:fixed;left:0;top:0;width:100lvw;height:100lvh;visibility:hidden;pointer-events:none'; document.body.appendChild(pr);
  var reach=function(cur,probe,real){ if(!stand) return cur; var best=cur; [probe,real].forEach(function(v){ if(v>best&&v-cur<=120) best=v; }); return best; };
  var layout=function(){
    var W=innerWidth,H=innerHeight,cs=getComputedStyle(p),s=f.style;
    var lg=Math.max(screen.width||0,screen.height||0),sm=Math.min(screen.width||0,screen.height||0),portrait=W<=H;
    var H0=H; if(portrait){ H=reach(H,pr.offsetHeight,lg); } else { H=reach(H,pr.offsetHeight,sm); W=reach(W,pr.offsetWidth,lg); }
    window.__rotBox=[W,H];
    var t=parseFloat(cs.paddingTop)||0,r=parseFloat(cs.paddingRight)||0,b=parseFloat(cs.paddingBottom)||0,l=parseFloat(cs.paddingLeft)||0;
    var vv=window.visualViewport,kb=0;
    if(vv){ kb=Math.max(0,H0-vv.height-vv.offsetTop); if(kb<100) kb=0; }
    var bb=kb?0:b, sa;   // keyboard open: the home bar is under it, no bottom inset
    // THE FRAME ALWAYS COVERS THE WHOLE SCREEN (2026-12-24, Ahmed: a strip of another colour under the app): the safe areas are NOT left around the frame any more (the plain shell colour showed there);
    // the shell hands the 4 device insets, turned to the frame's own sides, to the app (window.__setSA -> --sa-t/-r/-b/-l in theme.css) and the app keeps its content clear of them while its background reaches the edges.
    if(portrait){
      s.left='0px';s.top='0px';s.width='100%';s.height=(H-kb)+'px';s.transform='none'; sa=[t,r,bb,l];
    }else{
      var fw=H-kb, a=angle();
      s.left='0px';s.top='0px';s.width=fw+'px';s.height=W+'px';
      if(a===270||a===-90){ s.transform='translate('+W+'px,0) rotate(90deg)'; sa=[r,bb,l,t]; }   // local top = screen right, right = bottom, bottom = left, left = top
      else{ s.transform='translate(0,'+fw+'px) rotate(-90deg)'; sa=[l,t,r,bb]; }                 // local top = screen left, right = top, bottom = right, left = bottom
    }
    window.__rotSA=sa;
    try{ if(f.contentWindow&&f.contentWindow.__setSA) f.contentWindow.__setSA(sa); }catch(e){}
  };
  layout();
  try{ var x2=new URL(u); history.replaceState(null,'',x2.pathname+x2.search+x2.hash); }catch(e){}   // the address bar / Add to Home Screen show the app's own address (opening it comes back through the shell)
  f.src=u;
  var again=function(){ layout(); setTimeout(layout,150); setTimeout(layout,500); };
  addEventListener('resize',again); addEventListener('orientationchange',again);
  if(window.visualViewport){ visualViewport.addEventListener('resize',layout); visualViewport.addEventListener('scroll',function(){ if(visualViewport.offsetTop>0) scrollTo(0,0); layout(); }); }
})();
