/* NOTIFICATIONS (2026-11-09, Ahmed): a small bell on the subjects page lets a parent allow notifications on this device.
   Notifications are written and sent ONLY by hand from the admin page (admin.html -> الإشعارات); the app and the server never send by themselves.
   Needs settings "api" (the server keeps the devices) and the service worker (sw.js shows the message). iPhone / iPad: only when the app was added to the
   Home Screen (iOS 16.4+): then the bell shows a short "add to Home Screen" note instead. Looks: css/push.css. */
const PUSH={sub:null};
const PUT={
  ar:{on:'الإشعارات شغّالة. دوس تاني لو عايز توقفها',off:'فعّل الإشعارات',denied:'الإشعارات متقفلة من إعدادات المتصفح',ios:'عشان الإشعارات تشتغل على الآيفون / الآيباد: افتح قائمة المشاركة واختار "إضافة إلى الشاشة الرئيسية"، وافتح التطبيق منها وبعدين دوس على الجرس',fail:'مقدرناش نفعّل الإشعارات، جرّب تاني'},
  en:{on:'Notifications are on. Tap again to turn them off',off:'Turn on notifications',denied:'Notifications are blocked in the browser settings',ios:'On iPhone / iPad: open the Share menu, choose "Add to Home Screen", open the app from there, then tap the bell',fail:'Could not turn notifications on, try again'}};
const puT=()=>PUT.ar;   // the home page has no subject language yet: Egyptian Arabic (parents)
const puIOS=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const puStandalone=()=>navigator.standalone===true||(matchMedia&&matchMedia('(display-mode: standalone)').matches);
const puCan=()=>!!API()&&'serviceWorker' in navigator&&esInstalled()&&/^https?:/.test(location.protocol)&&(puIOS()?true:('PushManager' in window&&'Notification' in window));
const puKey=k=>{ const p='='.repeat((4-k.length%4)%4), r=atob((k+p).replace(/-/g,'+').replace(/_/g,'/')); return Uint8Array.from(r,c=>c.charCodeAt(0)); };
async function puReg(){ return navigator.serviceWorker.ready; }
async function puCurrent(){ try{ if(!('PushManager' in window)) return null; return await (await puReg()).pushManager.getSubscription(); }catch(e){ return null; } }
function puPaint(){ const b=$('#pushBtn'); if(!b) return; const on=!!PUSH.sub&&Notification.permission==='granted';
  b.classList.toggle('on',on); b.title=b.ariaLabel=on?puT().on:puT().off; }
async function puToggle(){
  const T=puT();
  if(puIOS()&&!puStandalone()) return message('🔔',T.ios);   // iOS only allows it from the Home Screen app
  if(PUSH.sub){ const e=PUSH.sub.endpoint; try{ await PUSH.sub.unsubscribe(); }catch(x){} PUSH.sub=null; apiCall('/push/unsub',{endpoint:e}); puPaint(); return; }
  if(Notification.permission==='denied') return message('🔔',T.denied);
  let step='الإذن';
  try{
    const perm=await Notification.requestPermission(); if(perm!=='granted'){ puPaint(); return message('🔔','الإذن = '+perm+': الإشعارات ما اتفعلتش'); }   // asked only now, after a tap
    step='مفتاح السيرفر'; const k=await apiCall('/push/key'); if(!k||!k.key) throw new Error('السيرفر ما ردّش أو مفتاح الإشعارات مش متضبط');
    step='تجهيز الـ service worker'; const reg=await Promise.race([puReg(),new Promise((_,no)=>setTimeout(()=>no(new Error('الـ service worker مش جاهز بعد ١٠ ثواني: اقفلي التطبيق وافتحيه تاني')),10000))]);
    step='الاشتراك عند Apple/Google'; const s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:puKey(k.key)});
    step='حفظ الجهاز على السيرفر'; const r=await apiCall('/push/sub',{endpoint:s.endpoint}); if(!r||!r.ok) throw new Error('السيرفر رفض حفظ الجهاز'+(r&&r.error?' ('+r.error+')':''));
    PUSH.sub=s; try{ localStorage.setItem('es.pushEp',s.endpoint); }catch(x){} puPaint();
  }catch(e){ message('🔔',T.fail+'\n('+step+': '+String(e&&e.message||e).slice(0,100)+')'); }
}
/* «جرّبي إشعار على الجهاز ده» (2026-12-22): shows the REAL state step by step (permission, worker, subscription, saved on the server, what Apple/Google answer to a test push) and renews a dead subscription by itself.
   Needed because the switch could look on while the server held no device (or a device that Apple no longer accepts). Returns the lines to show. */
async function puSelfTest(say){
  const L=[], add=t=>{ L.push(t); if(say) say(L.join('\n')); };
  try{
    if(typeof Notification==='undefined'||!('PushManager' in window)) return add('✘ الجهاز/المتصفح ده مش بيدعم الإشعارات (على الآيفون لازم من أيقونة الشاشة الرئيسية)'),L;
    add('١) إذن الإشعارات: '+Notification.permission); if(Notification.permission!=='granted') return add('✘ الإذن مش «granted»: فعّلي المفتاح الأول'),L;
    const k=await apiCall('/push/key'); if(!k||!k.key) return add('✘ السيرفر ما ردّش أو مفتاح الإشعارات مش متضبط عليه'),L; add('٢) السيرفر رد بمفتاح الإشعارات ✔');
    const reg=await Promise.race([puReg(),new Promise((_,no)=>setTimeout(()=>no(new Error('الـ service worker مش جاهز بعد ١٠ ثواني')),10000))]); add('٣) الـ service worker شغّال ✔');
    const want=puKey(k.key); let sub=await reg.pushManager.getSubscription();
    const same=s=>{ const c=s&&s.options&&s.options.applicationServerKey; return !!c&&new Uint8Array(c).length===want.length&&new Uint8Array(c).every((v,i)=>v===want[i]); };
    const fresh=async why=>{ try{ if(sub) await sub.unsubscribe(); }catch(x){} sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:want}); add('↻ اشتراك جديد اتعمل ('+why+')'); };
    if(!sub) await fresh('مكانش فيه اشتراك على الجهاز رغم إن المفتاح أخضر'); else if(!same(sub)) await fresh('الاشتراك القديم بمفتاح مختلف'); else add('٤) اشتراك الجهاز موجود ومطابق لمفتاح السيرفر ✔');
    PUSH.sub=sub;
    const save=async()=>{ const r=await apiCall('/push/sub',{endpoint:sub.endpoint}); return r&&r.ok; };
    if(!await save()) return add('✘ السيرفر رفض/ما حفظش الجهاز (/push/sub)'),L; add('٥) الجهاز اتحفظ على السيرفر ✔');
    let t=await apiCall('/push/selftest',{endpoint:sub.endpoint}); if(!t) return add('✘ السيرفر ما ردّش على التجربة'),L; if(!t.keys) return add('✘ مفاتيح VAPID مش متضبطة على السيرفر'),L;
    if(!t.stored){ await save(); }
    if([400,401,403,404,410].includes(t.status)){ add('٦) '+t.host+' ردّ '+t.status+(t.text?' ('+t.text+')':'')+' → بنجدّد الاشتراك'); await fresh('رد '+t.status); if(!await save()) return add('✘ مش قادر يحفظ الجهاز الجديد'),L; t=await apiCall('/push/selftest',{endpoint:sub.endpoint})||{status:0}; }
    if(t.status>=200&&t.status<300) add('✔ '+t.host+' قبل الإشعار (رد '+t.status+'): المفروض يظهر على الموبايل خلال ثواني. لو ما ظهرش: إعدادات الآيفون ← الإشعارات ← التطبيق، وتأكدي إن «السماح بالإشعارات» شغّال.');
    else add('✘ '+t.host+' ردّ '+t.status+(t.text?' ('+t.text+')':'')+(t.status===0?' (مفيش رد)':''));
    puPaint();
  }catch(e){ add('✘ خطأ: '+String(e&&e.name||'')+' — '+String(e&&e.message||e).slice(0,140)); }
  return L; }
/* the bell on the home page (Ahmed 2026-11-17): shows the unread count and opens the notifications page (js/subs.js); it is there even when device notifications are not possible.
   The on / off switch moved into that page. */
function puBadge(){ const b=$('#pushBtn'); if(!b) return; const n=typeof subNews==='function'?subNews().length:0; let d=$('.pushdot',b);
  if(!n){ if(d) d.remove(); b.classList.remove('unread'); b.setAttribute('aria-label','الإشعارات'); return; }
  if(!d){ d=document.createElement('i'); d.className='pushdot'; b.appendChild(d); }
  d.textContent=n>99?'99+':(typeof num==='function'?num(n):n); b.classList.add('unread'); b.setAttribute('aria-label','الإشعارات ('+n+')'); }
/* saves this device on the server. When the server answers «new» for a device it already had, it had dropped it (Apple / Google said the subscription is dead): a fresh subscription is made and saved instead (2026-12-23). */
async function puSave(){ if(!PUSH.sub) return false; let r=await apiCall('/push/sub',{endpoint:PUSH.sub.endpoint}); if(!r||!r.ok) return false;
  let had=''; try{ had=localStorage.getItem('es.pushEp')||''; }catch(e){}
  if(r.isNew&&had===PUSH.sub.endpoint) try{ const k=await apiCall('/push/key'); if(k&&k.key){ const reg=await puReg(); await PUSH.sub.unsubscribe(); PUSH.sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:puKey(k.key)}); r=await apiCall('/push/sub',{endpoint:PUSH.sub.endpoint}); } }catch(e){ PUSH.sub=await puCurrent(); puPaint(); return false; }
  try{ if(r&&r.ok) localStorage.setItem('es.pushEp',PUSH.sub.endpoint); }catch(e){}
  return !!(r&&r.ok); }
/* a device subscribed with an OLD server key (or whose subscription ran out) can never receive anything, and the server drops it after the first failed push (2026-12-22):
   at every start the device's subscription is compared with the server's current key; when it differs it is renewed with the same permission (no new question). */
async function puFresh(){ try{
  const k=await apiCall('/push/key'); if(!k||!k.key||!PUSH.sub) return;
  const cur=PUSH.sub.options&&PUSH.sub.options.applicationServerKey, want=puKey(k.key), same=cur&&new Uint8Array(cur).length===want.length&&new Uint8Array(cur).every((v,i)=>v===want[i]);
  const gone=PUSH.sub.expirationTime&&PUSH.sub.expirationTime<Date.now();
  if(same&&!gone) return;
  try{ await PUSH.sub.unsubscribe(); }catch(x){}
  PUSH.sub=await (await puReg()).pushManager.subscribe({userVisibleOnly:true,applicationServerKey:want}); puPaint();
}catch(e){} }
async function puInit(){
  try{ if(navigator.clearAppBadge) navigator.clearAppBadge(); }catch(e){}   // opening the app clears the icon's red dot (set by sw.js on a push)
  if($('#pushBtn')) return;
  const b=document.createElement('button'); b.id='pushBtn'; b.className='pushbtn rb'; b.type='button'; b.setAttribute('aria-label','الإشعارات');
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21a2 2 0 0 0 4 0"/></svg>';
  b.addEventListener('click',()=>{ if(typeof notifsPage==='function') notifsPage(); }); $('#subjects').appendChild(b);
  puBadge(); pmFetch();   // the messages first: they never wait for the device's push set-up (serviceWorker.ready may stay pending for a long time while the app is still downloading)
  if(puCan()){ PUSH.sub=await puCurrent(); if(PUSH.sub&&Notification.permission==='granted'){ await puFresh(); if(PUSH.sub)PUSH.saved=await puSave(); } }   // links an already-subscribed device to the signed-in account (targeted notices)
}
// back to the app (an installed app is not restarted, only shown again): the bell gets the new messages at once and the icon's dot is cleared
document.addEventListener('visibilitychange',()=>{ if(document.hidden||!$('#pushBtn')) return; pmFetch(); try{ if(navigator.clearAppBadge) navigator.clearAppBadge(); }catch(e){} });
/* THE MESSAGES in the notifications page (2026-12-08): the messages the admin sent (with their picture, if any) are listed in the app too, so a picture that the phone's
   banner does not show (iPhone) is still seen here. Fetched when the page opens / the home page starts, kept on the device (es.pushMsgs), read marks in es.pushSeen. */
function pmAll(){ try{ return JSON.parse(localStorage.getItem('es.pushMsgs')||'[]'); }catch(e){ return []; } }
function pmSeen(){ try{ return JSON.parse(localStorage.getItem('es.pushSeen')||'[]'); }catch(e){ return []; } }
function pmNotices(){ const S=new Set(pmSeen()); return pmAll().map(m=>({k:{id:'push',name:''},key:'m'+m.id,t:m.at,r:{st:'msg',seen:S.has(m.id),title:m.title,body:m.body,img:m.img,url:m.url,id:m.id}})); }
function pmMark(keys){ const S=new Set(pmSeen()); pmNotices().forEach(x=>{ if(!keys||keys.includes('push|'+x.key)) S.add(x.r.id); }); try{ localStorage.setItem('es.pushSeen',JSON.stringify([...S].slice(-200))); }catch(e){} }
async function pmFetch(){ try{ const r=await apiCall('/push/list'); if(r&&r.msgs){
  // a device that never saw a message before (new install): only messages older than a week count as read, so a message just sent still shows on the bell
  if(localStorage.getItem('es.pushMsgs')===null&&localStorage.getItem('es.pushSeen')===null) localStorage.setItem('es.pushSeen',JSON.stringify(r.msgs.filter(m=>Date.now()-m.at>7*864e5).map(m=>m.id)));
  localStorage.setItem('es.pushMsgs',JSON.stringify(r.msgs.map(m=>({...m,img:m.img?new URL(m.img,API()).href:''})))); if(typeof puBadge==='function') puBadge(); if(typeof nfSync==='function') nfSync(); } }catch(e){} }
/* a tap on a device notification while the app is open: the service worker (sw.js notificationclick) sends the link here and the app goes there without a reload.
   The link is ?go=... (js/deeplink.js, EasyStudy) or another address of this app. It answers on the port so the worker knows it was handled. */
if('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message',e=>{ const d=e.data; if(!d||d.type!=='es-go') return;
  try{ if(e.ports&&e.ports[0]) e.ports[0].postMessage('ok'); }catch(x){}
  try{ const u=new URL(d.url,location.href); if(u.origin!==location.origin) return;
    $$('.acctpage').forEach(p=>p.hidden=true);
    const go=u.searchParams.get('go');
    if(go&&typeof deepGo==='function') deepGo(go); else if(u.pathname+u.search!==location.pathname+location.search) location.href=u.href; }catch(x){} });
// the settings (api address) arrive a moment after the page opens
if(typeof ESET_P!=='undefined') ESET_P.then(()=>puInit()).catch(()=>{}); else puInit();

/* THE NOTIFICATIONS REMINDER (Ahmed 2026-11-20, changed 2026-12-23): one calm popup (parent-account look) asks to turn notifications on, in the INSTALLED app only.
   It first shows after sign-up, then AGAIN every 3 days counted from the LAST TIME THE POPUP WAS SHOWN (es.pushAskedAt), not from the last app open: a parent who opens after 5 days sees it at once, and the 3 days restart.
   It stops for good once notifications are on (permission granted + this device subscribed), and is never shown in a browser tab, when the browser blocked notifications, on the welcome / sign-up screens, or over a lesson (only on the subjects page).
   Both buttons just close it (the next one comes 3 days later); closing with X / outside counts too. Wording: Easy Study speaks to a woman (فعّلي), Easy Words to a man (فعّل). */
const PU_EVERY=3*864e5;
async function puAsk(force){
  try{
    if(!puStandalone()||!puCan()||typeof coinPopPro!=='function'||!('Notification' in window)) return;
    if(Notification.permission==='denied') return;
    if(Notification.permission==='granted'&&(PUSH.sub||await puCurrent())) return;   // already on: the reminder is finished
    if(!force&&Date.now()-wlGet('es.pushAskedAt',0)<PU_EVERY) return;
    if(document.hidden||!wlGet('es.kid',0)) return;   // not signed up yet
    const sj=$('#subjects'); if(!sj||sj.hidden||getComputedStyle(sj).display==='none'||$('.overlay:not([hidden])')) return;   // only on the subjects page, never over another popup
    wlSet('es.pushAskedAt',Date.now());
    const man=document.documentElement.dataset.theme==='words', en=man?'فعّل':'فعّلي';
    const done=()=>{ coinClose(); };
    coinPopPro(`<div class="pu-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21a2 2 0 0 0 4 0"/></svg></div>
      <h2 class="outline">${en} الإشعارات</h2><p class="msg-text">${en} الإشعارات لتصلك الدروس الجديدة والمراجعات والاختبارات والعروض</p>
      <button class="pill" data-en>${en} الإشعارات</button><button class="pill cream" data-later>لاحقًا</button>`,p=>{
      $('[data-en]',p).addEventListener('click',async()=>{ done(); await puToggle(); });
      $('[data-later]',p).addEventListener('click',done); });
  }catch(e){}
}
// at every start (after the device state is known) and every return to the app: the reminder checks itself (puAsk decides if 3 days passed)
setTimeout(()=>{ try{ puAsk(); }catch(e){} },4000);
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) setTimeout(()=>{ try{ puAsk(); }catch(e){} },1500); });
