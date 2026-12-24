/* TRAFFIC SOURCE TRACKING + META PIXEL (Ahmed 2026-12-18; both apps; rules in docs/RULES.md "Traffic source").
   - ?src=<place> in the address is read ONCE on the first visit and kept in es.src (first touch, never overwritten); none = direct.
   - It is sent with: the first open of a device (visit), account creation (js/sync.js syRegister), a subscription receipt (js/subs.js), and every in-app Share press.
   - Per account the server also counts the lessons opened (the first one has the time; a lesson once per account) and the shares (server: POST /track, dashboard: الإحصائيات > مصادر الزيارات).
   - Meta Pixel 1993262392057539 (the SAME pixel in Easy Study and Easy Words): PageView, CompleteRegistration (sign-up), Subscribe (receipt sent), ViewContent (a lesson opened), custom «Share».
     Only the source and a lesson id are sent to it, never a name, e-mail or phone. No internet / blocked = nothing happens (the app never waits for it). */
const PIXEL_ID='1993262392057539';
(function(){ try{ const s=new URLSearchParams(location.search).get('src'); if(s&&!localStorage.getItem('es.src')){ const v=String(s).trim().toLowerCase(); if(/^[\w.-]{1,40}$/.test(v)) localStorage.setItem('es.src',JSON.stringify({v,at:Date.now()})); } }catch(e){} })();
const trkSrc=()=>{ try{ return (JSON.parse(localStorage.getItem('es.src')||'null')||{}).v||''; }catch(e){ return ''; } };
// the pixel loader (Meta's standard snippet); fbq queues calls until the script has loaded
(function(f,b,e,v,n,t,s){ if(f.fbq) return; n=f.fbq=function(){ n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments); }; if(!f._fbq) f._fbq=n; n.push=n; n.loaded=!0; n.version='2.0'; n.queue=[];
  setTimeout(()=>{ try{ t=b.createElement(e); t.async=!0; t.src=v; s=b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t,s); }catch(x){} },2500); })(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');   // after the first screen is up (no loading page waits for it)
try{ fbq('init',PIXEL_ID); fbq('track','PageView'); }catch(e){}
const fbx=(ev,data,custom)=>{ try{ const d={...(data||{})}; const s=trkSrc(); if(s) d.source=s; fbq(custom?'trackCustom':'track',ev,d); }catch(e){} };
async function trkPost(kind,extra){ try{ await ESET_P; }catch(e){} const base=typeof API==='function'?API():''; if(!base) return;
  const h={'Content-Type':'application/json'}, s=typeof sySession==='function'?sySession():null; if(s&&s.token) h.Authorization='Bearer '+s.token;
  try{ fetch(base+'/track',{method:'POST',headers:h,keepalive:true,body:JSON.stringify({kind,src:trkSrc(),dev:typeof syDevice==='function'?syDevice():'',...(extra||{})})}).catch(()=>{}); }catch(e){} }
// the first open of this device (once)
(function(){ try{ if(localStorage.getItem('es.trkV')) return; localStorage.setItem('es.trkV','1'); }catch(e){ return; } setTimeout(()=>trkPost('visit'),1200); })();
// opened from the Home Screen (installed app): counted once per device (and the account is added the first time a parent is signed in there); dashboard الإشعارات > الإحصائيات
(function(){ try{ const sa=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches; if(!sa) return; setTimeout(()=>{ try{ const has=typeof sySession==='function'&&sySession()&&sySession().token, k=localStorage.getItem('es.trkI'); if(k==='2'||(k==='1'&&!has)) return; localStorage.setItem('es.trkI',has?'2':'1'); trkPost('install'); }catch(e){} },3000); }catch(e){} })();
/* app or website (2026-12-23, Ahmed): every start (and every return to the app) tells the server whether this device is open from the Home Screen («app») or in a browser tab («web»), at most once every 6 hours per mode
   (again at once when a parent signed in since). The server keeps the LAST time per device: dashboard الإحصائيات + the «الجهاز» column of المستخدمين (app / website / probably removed after 30 days without a Home Screen open). */
function trkOpen(){ try{ const mode=(navigator.standalone===true||matchMedia('(display-mode: standalone)').matches)?'app':'web', has=!!(typeof sySession==='function'&&sySession()&&sySession().token), k='es.trkO.'+mode;
  let o={}; try{ o=JSON.parse(localStorage.getItem(k)||'{}')||{}; }catch(e){}
  if(o.t&&Date.now()-o.t<6*36e5&&(o.s||!has)) return; localStorage.setItem(k,JSON.stringify({t:Date.now(),s:has?1:0})); trkPost('open',{mode}); }catch(e){} }
setTimeout(trkOpen,3500); document.addEventListener('visibilitychange',()=>{ if(!document.hidden) setTimeout(trkOpen,800); });
function trackLesson(id){ if(!id) return; fbx('ViewContent',{content_ids:[String(id)],content_type:'lesson'}); trkPost('lesson',{lesson:String(id)}); }
function trackShare(){ fbx('Share',{},true); trkPost('share'); }
function trackSignup(){ fbx('CompleteRegistration'); }
function trackReceipt(value){ fbx('Subscribe',{value:+value||0,currency:'EGP'}); }
