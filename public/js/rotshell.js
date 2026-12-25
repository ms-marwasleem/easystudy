/* PORTRAIT ALWAYS on phones and tablets (Ahmed 2026-12-22).  Source of the INLINE script at the top of <head> in index.html and words.html (copied verbatim after "/*rotshell*/"; rot_check.js verifies the copy; inline so the first paint is not delayed).
   iOS cannot lock the screen, and a CSS-only turn of the page cannot work (vh/vw units, @media orientation/aspect queries and pointer coordinates
   all follow the real landscape screen). So a touch device in landscape opens rot.html (js/rot.js): a tiny SHELL page holding THIS SAME app in ONE
   iframe (name "es-rot") made portrait-sized (width = short side, height = long side) and turned 90 degrees with CSS, the way the device is turned.
   Inside the frame the app sees a real portrait screen: every layout rule, unit, query and drag/touch coordinate is exactly the portrait one.
   This file does three small things:
   - computer / laptop (mouse, hover) or any frame that is not ours: nothing.
   - phone/tablet (touch only) in landscape at start, or turned to landscape while the app runs: goes to rot.html (rot-words.html for Easy Words)?u=<this address>. PORTRAIT opens the page directly (Ahmed 2026-12-25: the always-on shell of 12-23 left a strip under the installed app and made the icon wrong; every install detail must stay in the page that iOS reads).
   - inside the turned frame (window.name es-rot): window.visualViewport becomes a still one, because the shell owns the keyboard (it shrinks the frame to the part above the keyboard); and window.__setSA receives the safe areas (the frame now covers the WHOLE screen, so its background reaches the screen edges).
   Guard: tools/check/rot_check.js. Rule: app/docs/RULES.md "Portrait only". */
(function(){
  try{
    if(window.name==='es-rot'){
      var vvs={get width(){return innerWidth},get height(){return innerHeight},offsetTop:0,offsetLeft:0,pageTop:0,pageLeft:0,scale:1,addEventListener:function(){},removeEventListener:function(){}};
      try{Object.defineProperty(window,'visualViewport',{configurable:true,get:function(){return vvs}})}catch(e){}
      window.__setSA=function(a){try{var st=document.documentElement.style;st.setProperty('--sa-t',a[0]+'px');st.setProperty('--sa-r',a[1]+'px');st.setProperty('--sa-b',a[2]+'px');st.setProperty('--sa-l',a[3]+'px')}catch(e){}};   // SAFE AREAS: the shell hands over the device insets (js/rot.js); inside a turned frame the browser's own env() is wrong. Every css rule reads var(--sa-t/-r/-b/-l) (theme.css)
      try{ if(window.parent.__rotSA) window.__setSA(window.parent.__rotSA); }catch(e){}
      try{ if(window.parent.navigator.standalone===true) Object.defineProperty(navigator,'standalone',{configurable:true,get:function(){return true}}); }catch(e){}   // the Home Screen app: the frame says so too
      return;
    }
    if(window.top!==window) return;
    if(navigator.webdriver&&!window.__shellTest) return;   // the automatic checks (tools/check) drive a touch page directly; only rot_check.js sets __shellTest
    if(!matchMedia('(pointer:coarse) and (hover:none)').matches) return;
    var base=location.href.replace(/[?#].*$/,'').replace(/[^\/]*$/,'');
    var land=function(){return innerWidth>innerHeight};
    var shell=function(){ location.replace(base+((/\/words(\.html)?$/.test(location.pathname)||/easywords/i.test(location.hostname))?'rot-words.html':'rot.html')+'?u='+encodeURIComponent(location.href)); };   // one static shell file per app (icon/name must be in the page itself)
    if(land()){ shell(); return; }   // PORTRAIT (the normal case) opens the app page DIRECTLY, as it always did: the shell frame was what left a strip under the installed app (Ahmed 2026-12-25)
    var go=function(){ setTimeout(function(){ if(land()) shell(); },250); };   // turned to landscape: reopen inside the shell
    addEventListener('orientationchange',go); addEventListener('resize',go);
  }catch(e){}
})();
