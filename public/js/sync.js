/* ACCOUNT SERVER SYNC (Marwa 2026-11-05: the parent's account is confirmed with a code sent to the email, no password; the code is asked
   only on a new device or after sign-out). Server = easystudy/server (Cloudflare Worker + D1), API contract in server/README.md.
   It is ON only when the settings have "api" (e.g. "/api", js/coins.js API()). No api, or the server can't be reached = the local
   version exactly as before (js/welcome.js keeps everything on this device). Kept on this device:
     es.session = {token, id, ref}  (the signed-in parent; window.ACCOUNT.token for js/coins.js)
     es.device  = a random id for this device (a referral pays only for a new device)
     es.progAt.<kid> = when this device last sent that child's progress (the newest copy wins) */
const SY={};
const syDevice=()=>{ let d=wlGet('es.device',null); if(!d){ d='d'+Date.now().toString(36)+Math.random().toString(36).slice(2,10); wlSet('es.device',d); } return d; };
const sySession=()=>wlGet('es.session',null);
async function syApi(){ try{ await ESET_P; }catch(e){} return API(); }
// one call; answer = {s: status, j: json} or null when the server can't be reached
async function syCall(path,body,method){ const base=await syApi(); if(!base) return null;
  const h={'Content-Type':'application/json'}, s=sySession(); if(s&&s.token) h.Authorization='Bearer '+s.token;
  try{ const r=await fetch(base+path,{method:method||(body?'POST':'GET'),headers:h,body:body?JSON.stringify(body):undefined}); let j={}; try{ j=await r.json(); }catch(e){}
    if(r.status===401&&s&&path.indexOf('/auth/')!==0){ syForget(); }   // the session ended (signed out elsewhere / blocked)
    return {s:r.status,j}; }catch(e){ return null; } }
function syForget(){ try{ localStorage.removeItem('es.session'); }catch(e){} if(window.ACCOUNT) delete ACCOUNT.token; }
const SYERR={'bad-email':'البريد الإلكتروني مش مكتوب صح','wait':'استنى دقيقة وبعدين اطلب كود جديد','too-many':'محاولات كتير. جرب تاني بكرة',
  'code-wrong':'الكود مش صح','code-expired':'الكود انتهى. اطلب كود جديد','blocked':'الحساب ده موقوف','mail-not-set':'إرسال الإيميل لسه مش متجهز','mail-failed':'الإيميل ما اتبعتش. جرب تاني'};

/* ---------- parent login (stage 1): a code to the email (server on) or the student stage opens below (server off / phone only / can't be reached) ---------- */
async function acctSubmit(a,err){
  WL.login=a; WL.pending=false;
  if(!(await syApi())||(!a.email&&!a.phone)){ WL.stage=2; return wlGo('main'); }   // no server yet: kept on this device
  // for now no confirmation (Ahmed 2026-11-15): a stored email OR mobile signs straight in to that account.
  // Ahmed 2026-11-20: an UNKNOWN email/mobile is NOT registered here: we only check it (nothing stored), the student stage opens, and the account
  // (parent + student) is created in one step when the student presses «هيا نبدأ» (syRegister, called from js/welcome.js).
  const ref=typeof refCode==='function'?refCode():null, who={email:a.email||'',phone:a.phone||''};
  const c=await syCall('/auth/login',{...who,check:1,device:syDevice()});
  const bad=r=>{ if(r&&r.j.error==='blocked'){ err(SYERR.blocked); return true; } if(r&&r.j.error==='too-many'){ err(SYERR['too-many']); return true; } return false; };
  if(!c||!c.j.ok){ if(bad(c)) return; WL.pending=true; WL.stage=2; return wlGo('main'); }   // offline / server trouble: go on locally, never show a server message
  if(c.j.blocked){ err(SYERR.blocked); return; }
  if(!c.j.exists){ WL.newAcct=true; WL.stage=2; return wlGo('main'); }   // new parent: nothing is saved yet
  const r=await syCall('/auth/login',{...who,curr:WL.pick||currPick()||{},ref,device:syDevice()});
  if(!r||!r.j.ok){ if(bad(r)) return; WL.pending=true; WL.stage=2; return wlGo('main'); }
  syTake(r.j.token,r.j.me); if(typeof codeAskSoon==='function') codeAskSoon();   // «عندك كود؟» after a sign-in (js/coins.js)
  if(r.j.me.kids.length&&!WL.adding&&!WL.after){ syRestore(r.j.me); return; }   // a registered parent: the children come back, straight into the app (child picker when more than one)
  syPushKids(); if(WL.after){ const go=WL.after; WL.after=null; go(); } else { WL.stage=2; wlGo('main'); }
}
// the end of a new parent's flow: create the account + first student in ONE call. Answer: true = created (session kept), false = failed (message shown by say)
async function syRegister(kd,say){
  const a=WL.login||{}, ref=typeof refCode==='function'?refCode():null;
  const r=await syCall('/auth/login',{email:a.email||'',phone:a.phone||'',register:1,kid:{id:kd.id,name:kd.name,grade:kd.grade,curr:kd.curr},curr:kd.curr,ref,device:syDevice(),src:typeof trkSrc==='function'?trkSrc():''});
  if(!r){ say('مفيش إنترنت دلوقتي. جرب تاني'); return false; }
  if(r.j.error==='exists'){ say('الإيميل أو الرقم ده مسجل قبل كده. ارجع واكتبه تاني عشان تدخل'); return false; }
  if(!r.j.ok){ say(SYERR[r.j.error]||'حصلت مشكلة وما اتسجلش الحساب. جرب تاني'); return false; }
  syTake(r.j.token,r.j.me); if(typeof trackSignup==='function') trackSignup(); if(typeof codeAskSoon==='function') codeAskSoon(); return true;
}
// the code step (drawn by wlDraw in js/welcome.js)
function syDrawCode(b){
  const a=SY.a||acct()||{};
  b.innerHTML=wlHead('كود التأكيد','Confirmation code')+`<form class="wl-form" novalidate>
    <p class="wl-note">بعتنا كود من ٦ أرقام على <b dir="ltr">${wlEsc(a.email)}</b>${SY.dev?` <small dir="ltr">(dev: ${SY.dev})</small>`:''}</p>
    <label><span>الكود <small>Code</small></span><input name="code" class="wl-code" dir="ltr" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></label>
    <p class="wl-err" hidden></p>
    <button class="pill wl-big wl-go green" type="submit"><span class="wl-ar">تأكيد</span><small>Confirm</small></button>
    <button class="pill cream wl-resend" type="button"><span class="wl-ar">ابعت كود تاني</span></button></form>`;
  const f=$('form',b), er=$('.wl-err',b), say=t=>{ er.textContent=t; er.hidden=false; };
  setTimeout(()=>f.code.focus(),60);
  $('.wl-resend',b).addEventListener('click',async()=>{ const r=await syCall('/auth/start',{email:a.email}); if(!r) return say('مفيش إنترنت دلوقتي');
    if(!r.j.ok) return say(SYERR[r.j.error]||'حصلت مشكلة'); SY.dev=r.j.devCode||''; say('اتبعت كود جديد'); });
  f.addEventListener('submit',async e=>{ e.preventDefault(); const code=f.code.value.trim();
    if(!/^[0-9٠-٩]{6}$/.test(code)) return wlBad(f,'code','اكتب الـ ٦ أرقام');
    const ref=typeof refCode==='function'?refCode():null;
    const r=await syCall('/auth/verify',{email:a.email,code,phone:a.phone,curr:WL.pick||currPick()||{},ref,device:syDevice()});
    if(!r) return say('مفيش إنترنت دلوقتي');
    if(!r.j.ok) return wlBad(f,r.j.error==='code-wrong'?'code':'',(SYERR[r.j.error]||'حصلت مشكلة')+(r.j.error==='code-wrong'&&r.j.left>=0?` (باقي ${r.j.left} محاولات)`:''));
    syTake(r.j.token,r.j.me);
    if(r.j.me.kids.length&&!WL.adding&&!WL.after){ syRestore(r.j.me); return; }   // a registered parent: their children come back, straight into the app (child picker when more than one)
    syPushKids(); if(WL.after){ const go=WL.after; WL.after=null; go(); } else { WL.stage=2; wlGo('main'); } });   // a new parent: the student stage opens
}
// keep the signed-in parent on this device
function syTake(token,me){ const old=acct()||{}; try{ localStorage.removeItem('es.ref'); }catch(e){}   // the link visit is used up by this sign-in / sign-up (no lasting tie)
  wlSet('es.session',{token,id:me.id,ref:me.ref});
  wlSet('es.account',{email:me.email,phone:me.phone||old.phone||'',created:me.created||old.created,id:me.id,ref:me.ref,notify:me.notify!==false});
  window.ACCOUNT={...acct(),id:me.id,token}; if(me.wallet&&typeof walletSave==='function') walletSave(me.wallet); }
// the server's children replace this device's: each child's progress goes to its own keys, the first child becomes the active one
function syRestore(me){
  const K=me.kids.map(k=>({id:k.id,name:k.name,grade:k.grade,curr:k.curr,created:k.created}));
  try{ me.kids.forEach(k=>{ const P={...(k.progress||{}),'es.unlocked':JSON.stringify(k.unlocked||[]),'es.freeused':JSON.stringify(k.freeused||[])};
    KID_KEYS.forEach(x=>{ if(P[x]!=null) localStorage.setItem(`es.kid.${k.id}.${x}`,P[x]); else localStorage.removeItem(`es.kid.${k.id}.${x}`); });
    wlSet('es.progAt.'+k.id,k.progressAt||0); });
    const f=K[0]; KID_KEYS.forEach(x=>{ const v=localStorage.getItem(`es.kid.${f.id}.${x}`); if(v==null) localStorage.removeItem(x); else localStorage.setItem(x,v); }); }catch(e){}
  wlSet('es.kids',K); wlSet('es.kid',K[0].id); currSave(K[0].curr); if(K.length>=1){ try{ sessionStorage.setItem('es.pick','1'); }catch(e){} } location.reload();
}
// send this device's children (name, grade, curriculum) to the server
function syPushKids(){ if(!sySession()) return; kids().forEach(k=>syCall('/kids/'+k.id,{name:k.name,grade:k.grade,curr:k.curr},'PUT')); }
// send the active child's progress (stars, map place, opened lessons, words); unlocks / free picks go through js/coins.js
function syPushProgress(){ const k=kidNow(); if(!k||!sySession()) return; if(typeof kidTerm==='function'&&kidTerm(k)==='t2') return;   // Term 2 progress stays on the device until the server keeps a progress set per term (it would overwrite the Term 1 progress there)
  const P={}, at=Date.now();   // (never put code after a // comment on the same line: that is what made sign-out stop in 2026-12-24)
  ['zoom-stars','zoom-opened','zoom-last','zoom-vocab'].forEach(x=>{ const v=localStorage.getItem(x); if(v!=null) P[x]=v; });
  const key=JSON.stringify(P); if(SY.lastProg===key) return; SY.lastProg=key;
  syCall('/kids/'+k.id+'/progress',{progress:P,at},'PUT').then(r=>{ if(r&&r.j.ok) wlSet('es.progAt.'+k.id,at); else SY.lastProg=null; }); }
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') syPushProgress(); });
setInterval(syPushProgress,120e3);

/* ---------- on app open: refresh from the server (children, newer progress from another device) ---------- */
// NO REFRESH IN FRONT OF THE CHILD (2026-12-08, Ahmed): data taken from the server (progress played on another device, school permission) never reloads the page while it is on screen
// (it looked like the app jumped back to the home screen by itself). The page reloads only once the app is in the background, so the next look is already up to date.
function syReloadHidden(){ if(document.hidden){ location.reload(); return; } if(window._syRel) return; window._syRel=1; document.addEventListener('visibilitychange',()=>{ if(document.hidden) location.reload(); }); }
async function syBoot(){
  const s=sySession(); if(!s||!s.token) return;
  const r=await syCall('/me'); if(!r||!r.j.ok) return;
  const me=r.j.me, local=kids(), ids=new Set(me.kids.map(k=>k.id)); let changed=false, regrant=false;
  if(me.ref){ const a=acct()||{}; if(a.ref!==me.ref){ wlSet('es.account',{...a,ref:me.ref}); wlSet('es.session',{...(sySession()||{}),ref:me.ref}); } window.ACCOUNT={...(window.ACCOUNT||acct()||{}),ref:me.ref}; }   // the invite link needs the parent's code
  // the school permission the admin gave (or took back) for a student: kept in the child's curriculum pick (curr.grant)
  me.kids.forEach(sk=>{ const lk=local.find(x=>x.id===sk.id); if(!lk||!lk.curr||!lk.curr.school) return; const g=sk.curr&&sk.curr.grant?1:0; if((lk.curr.grant?1:0)!==g){ if(g) lk.curr.grant=1; else lk.curr.grant=0; changed=true; const c=kidNow(); if(c&&c.id===lk.id) regrant=true; } });
  local.filter(k=>!ids.has(k.id)).forEach(k=>syCall('/kids/'+k.id,{name:k.name,grade:k.grade,curr:k.curr},'PUT').then(r=>{ if(r&&r.j&&r.j.deleted&&typeof kidDeleted==='function') kidDeleted(k.id); }));   // made offline (a student deleted on another device is dropped here)
  me.kids.filter(k=>!local.some(x=>x.id===k.id)).forEach(k=>{ local.push({id:k.id,name:k.name,grade:k.grade,curr:k.curr,created:k.created}); changed=true;
    try{ Object.entries(k.progress||{}).forEach(([x,v])=>localStorage.setItem(`es.kid.${k.id}.${x}`,v)); }catch(e){} wlSet('es.progAt.'+k.id,k.progressAt||0); });
  if(changed){ wlSet('es.kids',local); kidPaint(); if(regrant){ const c=kidNow(); if(c){ currSave(c.curr); syReloadHidden(); return; } } }
  // the active child played on another device later than this one sent: take that copy
  const cur=kidNow(), sk=cur&&me.kids.find(k=>k.id===cur.id);
  if(sk&&sk.progressAt>(wlGet('es.progAt.'+cur.id,0)||0)&&Object.keys(sk.progress||{}).length){
    try{ Object.entries(sk.progress).forEach(([x,v])=>localStorage.setItem(x,v)); }catch(e){} wlSet('es.progAt.'+cur.id,sk.progressAt); syReloadHidden(); }
}
syBoot();

/* ---------- account page: sign out (no email confirmation any more, Ahmed 2026-11-16) ---------- */
async function syMenuButtons(p,close){
  const list=$('.arows',p); if(!list||$('.wl-acct',list)) return;
  const b=el('button','arow wl-acct',`<i>${ACH.out}</i><b>تسجيل الخروج</b><s></s>`);
  list.append(b);
  b.addEventListener('click',async()=>{ close(); if(!confirm('تسجيل الخروج من الجهاز ده؟')) return;
    try{ const s=sySession(); if(s){ try{ syPushProgress(); }catch(e){} await syCall('/auth/signout',{}); } }catch(e){}   // whatever fails above, the device still signs out below
    try{ syForget(); }catch(e){}
    ['es.account','es.kids','es.kid','es.session'].forEach(k=>{ try{ localStorage.removeItem(k); }catch(e){} }); location.reload(); });
}

// a link opened while already signed in: tell the server (a fresh one-off pending referral for this parent), then forget it on this device
setTimeout(()=>{ const c=typeof refCode==='function'?refCode():null; if(c&&sySession()) syCall('/ref',{code:c},'POST').then(r=>{ if(r&&r.j&&r.j.ok) try{ localStorage.removeItem('es.ref'); }catch(e){} }); },1800);
