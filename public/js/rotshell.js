/* PORTRAIT ALWAYS on phones and tablets (Ahmed 2026-12-22).  Source of the INLINE script at the top of <head> in index.html and words.html (copied verbatim after "/*rotshell*/"; rot_check.js verifies the copy; inline so the first paint is not delayed).
   iOS cannot lock the screen, and a CSS-only turn of the page cannot work (vh/vw units, @media orientation/aspect queries and pointer coordinates
   all follow the real landscape screen). So a touch device in landscape opens rot.html (js/rot.js): a tiny SHELL page holding THIS SAME app in ONE
   iframe (name "es-rot") made portrait-sized (width = short side, height = long side) and turned 90 degrees with CSS, the way the device is turned.
   Inside the frame the app sees a real portrait screen: every layout rule, unit, query and drag/touch coordinate is exactly the portrait one.
   This file does three small things:
   - computer / laptop (mouse, hover) or any frame that is not ours: nothing.
   - phone/tablet (touch only) in landscape at start, or turned to landscape while the app runs: goes to rot.html?u=<this address> (once; a turn in the middle of a question starts the app again).
   - inside the turned frame (window.name es-rot): window.visualViewport becomes a still one, because the shell owns the keyboard (it shrinks the frame to the part above the keyboard).
   Guard: tools/check/rot_check.js. Rule: app/docs/RULES.md "Portrait only". */
(function(){
  try{
    if(window.name==='es-rot'){
      var vvs={get width(){return innerWidth},get height(){return innerHeight},offsetTop:0,offsetLeft:0,pageTop:0,pageLeft:0,scale:1,addEventListener:function(){},removeEventListener:function(){}};
      try{Object.defineProperty(window,'visualViewport',{configurable:true,get:function(){return vvs}})}catch(e){}
      return;
    }
    if(window.top!==window) return;
    if(!matchMedia('(pointer:coarse) and (hover:none)').matches) return;
    var land=function(){return innerWidth>innerHeight};
    var base=location.href.replace(/[?#].*$/,'').replace(/[^\/]*$/,'');
    var shell=function(){ location.replace(base+'rot.html?u='+encodeURIComponent(location.href)); };
    if(land()){ shell(); return; }
    var go=function(){ setTimeout(function(){ if(land()) shell(); },250); };   // turned later: reopen inside the shell
    addEventListener('orientationchange',go); addEventListener('resize',go);
  }catch(e){}
})();
