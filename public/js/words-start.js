/* EASY WORDS — start: load the data, then the first screen (curriculum picker the first time, then the subject icons). */
/* the stars popup (js/words-popup.js) replaces the curriculum app's level-up for both tabs. The curriculum is chosen the first time here; later it is changed in the account / student settings. */
levelUp=function(id,isNew){ ewPopup(tab==='practice'?'practice':'words'); };
async function ewStart(){
  busy(true);
  try{ await ewLoad(); }catch(e){ busy(false); message('أوبس!','التطبيق ما اتحملش. اتأكد من النت وجرب تاني.'); $('#msgOk').onclick=()=>location.reload(); return; }
  try{ await ESET_P; }catch(e){}   // the school permission (dashboard) decides the child's curriculum
  try{ const k=kidNow(); EW.curr=k&&k.curr?currEff(k.curr):EW.curr; }catch(e){}
  ewDefs(); await cssReady;
  if(document.fonts&&document.fonts.ready) await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,350))]);
  $('#ewWlLogo').innerHTML=ewIcon('app'); paintHud(); kidPaint(); busy(false);
  if(!kidNow()||!EW.curr||!ewChoices().some(c=>c.id===EW.curr)){ landingOrWelcome(); } else{ openSubjects(); setTimeout(termNotice,1500); }
  setTimeout(()=>{ document.documentElement.classList.remove('ldfirst'); document.documentElement.classList.add('ldlive'); try{ localStorage.setItem('es.seen','1'); }catch(e){} },400);   // from now on the logo + bar are for in-app waits only
}
ewStart();
if('serviceWorker' in navigator&&/^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').then(swKick).catch(()=>{});   // keeps the app on the device (and the bell works): same file as the curriculum app
