/* The turning shell (rot.html). See js/rotshell.js for the whole idea. Holds the app (address in ?u=, same origin only) in one iframe "es-rot":
   Always used on touch devices (portrait too, so a turn never reloads the app). Landscape = the frame is portrait-sized (width = available height, height = available width) and turned -90deg (device turned counter-clockwise, screen.orientation.angle 90)
   or +90deg (angle 270 / -90); portrait = the frame fills the screen. Safe areas stay around the frame; the keyboard shrinks the frame (virtual width when turned). */
(function(){
  var f=document.getElementById('rotf'), p=document.getElementById('rotp');
  var words=false, u=location.href.replace(/[^\/]*$/,'')+'index.html';
  try{ var q=new URLSearchParams(location.search).get('u'); if(q){ var x=new URL(q,location.href); if(x.origin===location.origin&&!/rot\.html$/.test(x.pathname)) u=x.href; } }catch(e){}
  words=/words\.html/.test(u)||/easywords/i.test(location.hostname);
  var bg=words?'#69b8f0':'#FFA926';   // the app's own html background (index.html / words.html)
  document.documentElement.style.background=bg; document.body.style.background=bg; f.style.background=bg;
  document.title=words?'EasyWords':'EasyStudy';
  var angle=function(){
    try{ if(screen.orientation&&typeof screen.orientation.angle==='number') return screen.orientation.angle; }catch(e){}
    return typeof window.orientation==='number'?window.orientation:90;
  };
  var layout=function(){
    var W=innerWidth,H=innerHeight,cs=getComputedStyle(p),s=f.style;
    var t=parseFloat(cs.paddingTop)||0,r=parseFloat(cs.paddingRight)||0,b=parseFloat(cs.paddingBottom)||0,l=parseFloat(cs.paddingLeft)||0;
    var vv=window.visualViewport,kb=0;
    if(vv){ kb=Math.max(0,H-vv.height-vv.offsetTop); if(kb<100) kb=0; }
    if(W<=H){ s.left='0px';s.top='0px';s.width=W+'px';s.height=(H-kb)+'px';s.transform='none'; }
    else{
      var aw=W-l-r, ah=H-t-b-kb, a=angle();
      s.left=l+'px';s.top=t+'px';s.width=ah+'px';s.height=aw+'px';
      s.transform=(a===270||a===-90)?'translate('+aw+'px,0) rotate(90deg)':'translate(0,'+ah+'px) rotate(-90deg)';
    }
  };
  layout();
  try{ var x2=new URL(u); history.replaceState(null,'',x2.pathname+x2.search+x2.hash); }catch(e){}   // the address bar / Add to Home Screen show the app's own address (opening it comes back through the shell)
  f.src=u;
  var again=function(){ layout(); setTimeout(layout,150); setTimeout(layout,500); };
  addEventListener('resize',again); addEventListener('orientationchange',again);
  if(window.visualViewport){ visualViewport.addEventListener('resize',layout); visualViewport.addEventListener('scroll',function(){ if(visualViewport.offsetTop>0) scrollTo(0,0); layout(); }); }
})();
