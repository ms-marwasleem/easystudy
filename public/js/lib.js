/* LIBRARY — plays the sounds Ahmed records/uploads in the audio library (Cloudflare Worker "easystudy-recorder") straight away.
   The library keeps, per recording, the file it replaces in the app (path, under data/), optional "alt" extra paths and "parts"
   (one recording of several syllables, cut here at the pauses). The app asks for a tiny list of what exists (the manifest), then
   fetches only the sound being played; each sound has its own versioned address, so the browser keeps it. If the library cannot be
   reached, or a sound is not in it, the file shipped inside the app is used. Works for any language: it only matches paths. */
const tokMs=(n,d)=>{ const v=parseFloat(getComputedStyle(document.documentElement).getPropertyValue(n)); return v>0?v:d; };   // a timing token from theme.css (milliseconds)
const LIB = { url:'https://easystudy-recorder.marwasleem.workers.dev', man:null, at:0, idx:{}, bufs:{}, groups:{}, tries:0 };

function libIndex(man){
  const idx={};
  Object.entries(man||{}).forEach(([id,m])=>{
    if(!m||!m.ts) return;
    if(m.parts&&m.parts.length) m.parts.forEach((p,i)=>{ idx[p]={id,ts:m.ts,part:i,n:m.parts.length,mute:m.mute}; });
    else [m.path].concat(m.alt||[]).forEach(p=>{ if(p&&!/^grp:/.test(p)) idx[p]={id,ts:m.ts,mute:m.mute}; });
  });
  return idx;
}
/* Requests to the library are kept to a minimum: the list (manifest) is saved on the device and used as is; it is asked for again only
   when the child moves to another screen (libNav) and the last check is older than LIB_EVERY, never in the middle of a question.
   Each sound has a versioned address; its bytes are kept on the device (Cache Storage) and downloaded again only when its number changes. */
const LIB_EVERY=60000;
try{ const s=JSON.parse(localStorage.getItem('es-libman2')||'null'); if(s&&s.man){ LIB.man=s.man; LIB.idx=libIndex(s.man); LIB.at=s.at||0; } }catch(e){}
function libRefresh(){   // one small request for the list, in the background; later sounds use the new list
  if(LIB.pending) return LIB.pending;
  LIB.pending=Promise.race([fetch(LIB.url+'/pub/active',{cache:'no-cache'}).then(r=>{ if(!r.ok) throw 0; return r.json(); }),new Promise((_,no)=>setTimeout(no,2500))])
    .then(m=>{ libSplitsLoad(); LIB.man=m; LIB.idx=libIndex(m); LIB.tries=0; try{ localStorage.setItem('es-libman2',JSON.stringify({man:m,at:Date.now()})); }catch(e){} }).catch(()=>{ LIB.tries++; })
    .finally(()=>{ LIB.at=Date.now(); LIB.pending=null; });
  return LIB.pending;
}
/* SPLITS applied from the library («طبّق التقسيمة»): {ar:{<id>:{word,parts:[text]}}}. A word of an Arabic lesson with an applied split gets those syllables at once;
   a syllable that already has a file keeps it, a new one points at syl-ar/<codepoints>.mp3 (silent until it is recorded/uploaded and the library lists it). */
try{ LIB.splits=JSON.parse(localStorage.getItem('es-libsplit')||'null'); }catch(e){}
function libSplitsLoad(){ fetch(LIB.url+'/pub/splits',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(d=>{ if(d){ LIB.splits=d; try{ localStorage.setItem('es-libsplit',JSON.stringify(d)); }catch(e){} } }).catch(()=>{}); }
function libSplitFix(vocab){
  const S=LIB.splits&&LIB.splits.ar; if(!S||!vocab) return;
  const byWord={}; Object.values(S).forEach(x=>{ if(x&&x.word&&x.parts&&x.parts.length) byWord[x.word]=x.parts; });
  vocab.forEach(v=>{ const np=byWord[v.word]; if(!np||!v.parts||!/syl-ar|words\//.test(JSON.stringify(v.parts)+JSON.stringify(v.audio||''))) return;
    const old={}; v.parts.forEach(p=>{ if(p.audio) old[p.t]=p.audio; }); const a=typeof v.audio==='object'&&v.audio?v.audio.word:v.audio, hx=t=>[...t].map(c=>c.codePointAt(0).toString(16)).join('-');
    const ref=JSON.stringify(v.parts)+JSON.stringify(v.audio||''), pm=/"([^"]*?)(?:syl-ar\/|arabic\/)/.exec(ref), pre=pm?pm[1]:'../../';   // fixPaths may already have made the paths absolute: keep the same prefix
    v.parts=np.map(t=>t.trim()===''?{t}:{t,audio:old[t]||(np.length===1&&a?a:pre+'syl-ar/'+hx(t)+'.mp3')}); });
}
function libSync(){
  if(LIB.man) return LIB.pending||Promise.resolve();   // a saved list exists: use it, no waiting, no request
  if(LIB.tries>=2&&Date.now()-LIB.at<60000) return Promise.resolve();   // library down: don't make every sound wait
  return libRefresh();
}
function libNav(){ if(Date.now()-LIB.at>LIB_EVERY) libRefresh(); }
async function libBytes(url){   // sound bytes: from the device when kept, else downloaded once and kept
  try{ if(self.caches){ const c=await caches.open('es-lib'), hit=await c.match(url); if(hit) return hit.arrayBuffer();
    const r=await fetch(url); if(!r.ok) throw 0; c.put(url,r.clone()).catch(()=>{}); return r.arrayBuffer(); } }catch(e){}
  const r=await fetch(url); if(!r.ok) throw 0; return r.arrayBuffer();
}

const libPath=url=>{ const m=/(?:^|\/)data\/(.+?)(?:\?.*)?$/.exec(url||''); return m?decodeURIComponent(m[1]):null; };

/* ---- clean-up that the import step used to do: cut silence at both ends, even out the loudness ---- */
function libPCM(buf){ const d=buf.getChannelData(0); if(buf.numberOfChannels<2) return d.slice(); const o=new Float32Array(d.length);
  for(let c=0;c<buf.numberOfChannels;c++){ const x=buf.getChannelData(c); for(let i=0;i<o.length;i++) o[i]+=x[i]/buf.numberOfChannels; } return o; }
function libFrames(d,sr){ const f=Math.round(sr*.01), n=Math.floor(d.length/f), db=new Float32Array(n);
  for(let i=0;i<n;i++){ let s=0; for(let k=i*f;k<(i+1)*f;k++) s+=d[k]*d[k]; db[i]=10*Math.log10(s/f+1e-12); } return {db,f}; }
function libMake(ctx,d,sr,a,b){   // samples a..b -> trimmed, normalised AudioBuffer
  const {db,f}=libFrames(d.subarray(a,b),sr); let s=0,e=db.length-1;
  while(s<e&&db[s]<-45) s++; while(e>s&&db[e]<-45) e--;
  const from=Math.max(0,a+(s-5)*f), to=Math.min(d.length,a+(e+6)*f); if(to-from<sr*.08) return null;
  const out=new Float32Array(to-from+Math.round(sr*.04)); let pk=0,sq=0,n=0;
  for(let i=from;i<to;i++){ out[i-from]=d[i]; const v=Math.abs(d[i]); if(v>pk) pk=v; if(v>.01){ sq+=d[i]*d[i]; n++; } }
  const rms=n?Math.sqrt(sq/n):.1, g=Math.min(.1/rms,.9/(pk||1),8); for(let i=0;i<out.length;i++) out[i]*=g;
  const r=ctx.createBuffer(1,out.length,sr); r.copyToChannel(out,0); return r;
}
function libCut(d,sr,n){   // find n sounds separated by pauses; several thresholds are tried until the count matches
  let pk=0; for(let i=0;i<d.length;i++){ const v=Math.abs(d[i]); if(v>pk) pk=v; }
  const off=-20*Math.log10(pk||1), {db,f}=libFrames(d,sr);
  for(const th of [-35,-40,-30,-45,-25]) for(const pause of [.30,.22,.40,.15,.5]){
    const segs=[]; let st=-1,quiet=0; const minQ=Math.round(pause/.01);
    for(let i=0;i<=db.length;i++){
      const loud=i<db.length&&db[i]+off>th;
      if(loud){ if(st<0) st=i; quiet=0; } else if(st>=0){ quiet++; if(quiet>=minQ||i===db.length){ const end=i-quiet+1; if(end-st>=8) segs.push([st,end]); st=-1; quiet=0; } }
    }
    if(segs.length===n) return segs.map(([a,b])=>[Math.max(0,(a-6)*f),Math.min(d.length,(b+6)*f)]);
  }
  return null;
}
// the sound for a file of the app from the library, or null (then the app's own file is used)
async function libBuffer(url,ctx){
  const path=libPath(url); if(!path) return null;
  await libSync(); const e=LIB.idx[path]; if(!e) return null;
  if(e.mute) return ctx.createBuffer(1,1,22050);   // a ready sound switched off in the library: silence
  const key=path+'@'+e.ts; if(LIB.bufs[key]) return LIB.bufs[key];
  LIB.bufs[key]=(async()=>{
    try{
      const raw=await libBytes(`${LIB.url}/pub/a/${e.id}?v=${e.ts}`).then(b=>decodeSnd(ctx,b));
      const d=libPCM(raw), sr=raw.sampleRate;
      if(e.part==null) return libMake(ctx,d,sr,0,d.length);
      const gk=e.id+'@'+e.ts+'#'+e.n; if(!LIB.groups[gk]) LIB.groups[gk]=libCut(d,sr,e.n);
      const segs=LIB.groups[gk]; return segs?libMake(ctx,d,sr,segs[e.part][0],segs[e.part][1]):null;
    }catch(err){ return null; }
  })();
  const b=await LIB.bufs[key]; if(!b) delete LIB.bufs[key]; return b;
}


/* SENTENCES WITH VARIABLES — en-shared/q/index.json lists entries {path,template,params,vals}; their own mp3 is NOT shipped. The sentence is built here from
   pieces said once: the template's fixed parts (en-shared/t) and each value (en-shared/v), played one after the other. A recording of the whole
   sentence in the library (same path) still wins. A new combination needs no new file. */
const COMP={map:null};
async function composeMap(url){
  if(!COMP.map) COMP.map=(async()=>{ const m={};
    try{ const base=(url.match(/^(.*?\/)data\//)||['',''])[1]; const d=await (await fetch(base+'data/en-shared/q/index.json')).json();
      const T={}; d.templates.forEach(t=>T[t.id]=t);
      d.entries.forEach(e=>{ const t=T[e.template]; if(t&&t.parts&&e.vals) m[e.path]=t.parts.map(x=>x.path||e.vals[x.v]); }); }catch(e){}
    try{ const base=(url.match(/^(.*?\/)data\//)||['',''])[1]; const d=await (await fetch(base+'data/audio-compose.json')).json(); Object.assign(m,d.map||{}); }catch(e){}   // audio-compose.json: any path -> the library clips it is built from (equations = number + plus/minus/equals clips; same sentence = one clip)
    return m; })();
  return COMP.map;
}
async function composeFiles(url){ const p=libPath(url); if(!p) return null;
  const m=await composeMap(url); const l=m[p]; if(!l) return null;
  return l.map(f=>url.replace(/data\/.+?(\?.*)?$/,'data/'+f)); }

/* APP UPDATES — index.html carries APP_V (set when the app is published, see sync.sh); version.json says the newest. When the child moves
   to another screen the app quietly checks (a small file), and reloads itself on the home screen, where nothing can be lost
   (never during a question or while sound plays). On a local copy without APP_V nothing happens. */
const APPV={at:0,newer:false,ready:false};
async function appNav(screen){
  libNav(); const c=navigator.serviceWorker&&navigator.serviceWorker.controller; try{ c&&c.postMessage('nav'); }catch(e){}   // 'nav' also makes sw.js check for a newer version in the background
  if(!window.APP_V||!/^https?:/.test(location.protocol)) return;
  if(!APPV.newer&&Date.now()-APPV.at>LIB_EVERY){ APPV.at=Date.now();
    try{ const v=await (await fetch('version.json',{cache:'no-cache'})).json(); if(v&&v.v&&v.v!==window.APP_V){ APPV.newer=true; try{ c&&c.postMessage('sync'); }catch(e){} } else if(v&&v.v) sessionStorage.removeItem('es.vtry'); }catch(e){} }
  appSwap();
}
// the newer version is shown on the home screen, where nothing can be lost (never during a question or while sound plays). With the app kept on the device
// (sw.js) the new files are downloaded in the background first: the page waits for the message 'es-updated' (the whole new copy is on the device) and then
// swaps with no loading wait. Without sw.js (or a local copy) it reloads as soon as a newer version is seen.
function appSwap(){
  if(!window.APP_V||!(APPV.newer||APPV.ready)) return;
  if(navigator.serviceWorker&&navigator.serviceWorker.controller&&!APPV.ready) return;
  // 2026-12-03 (Ahmed: after the home page showed, the loading screen came back again and again): the newer version is NEVER swapped in
  // in front of the child. It is swapped while the app is in the background (hidden), so the next look at the app is already new.
  if(document.visibilityState!=='hidden'){ APPV.wait=true; return; }
  // at most 2 reloads in a row for an update: if the new page still is not there, the app simply goes on with this one (2026-11-07)
  let n=0; try{ n=+sessionStorage.getItem('es.vtry')||0; sessionStorage.setItem('es.vtry',n+1); }catch(e){ n=9; } if(n>=2) return;
  location.reload();
}
// at the start, behind the loading screen: a newer version is fetched first, then the page reloads ONCE (loading screen -> new app), instead of opening the old app and swapping later
async function freshFirst(){
  const c=navigator.serviceWorker&&navigator.serviceWorker.controller; if(!window.APP_V||!c||!/^https?:/.test(location.protocol)) return false;
  try{ if(sessionStorage.getItem('es.fresh')==='1'){ sessionStorage.removeItem('es.fresh'); return false; } }catch(e){ return false; }
  const r=await new Promise(ok=>{ const ch=new MessageChannel(); ch.port1.onmessage=m=>ok(m.data); try{ c.postMessage('fresh',[ch.port2]); }catch(e){ ok('same'); } setTimeout(()=>ok('same'),4000); });   // 2026-12-03: at most 4 s behind the loading screen (was 27 s); a slower update shows next time
  if(r!=='new') return false;
  try{ sessionStorage.setItem('es.fresh','1'); }catch(e){ return false; }
  location.reload(); return true;
}
// sw.js tells the page when the whole new version is on the device ('es-updated') and how far keeping everything for no-internet use has got ('es-sync')
if('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message',e=>{ const d=e.data; if(!d) return;
  if(d.type==='es-sync'){ window.ES_SYNC=d; dlBar(d); }
  if(d.type==='es-updated'&&d.v&&window.APP_V&&d.v!==window.APP_V){ APPV.ready=true; appSwap(); } });
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden'&&APPV.wait) appSwap(); });
// after sw.js is registered: asks for a check now, and (where the browser allows) for checks while the app is closed and when the connection comes back
// WHICH FILES THIS DEVICE KEEPS (2026-12-17, Ahmed): the files of the subjects the children on this device use (every child's curriculum + the chosen one); sw.js downloads those, and when a child's
// curriculum is changed in the settings (currSave) or a child is added (wlSet es.kids) it is told again, fetches the new subject's files and drops the ones nobody needs any more.
function swNeed(){ try{ const c=navigator.serviceWorker&&navigator.serviceWorker.controller; if(!c||typeof currPlan!=='function'||typeof CURR==='undefined'||!CURR) return;
  const ps=(typeof kids==='function'?kids():[]).map(k=>k&&k.curr).filter(Boolean), cp=currPick(); if(cp) ps.unshift(cp);   // the chosen child's curriculum first: its files are downloaded first
  const set=new Set(); ps.forEach(p=>{ const pl=currPlan(p); if(pl) pl.subjects.forEach(s=>set.add(s)); });
  try{ if(termOn('t2')){ [...set].forEach(s=>set.add('t2:'+s)); set.add('t2'); } }catch(e){}   // Term 2 visible: its files are kept on the device too, so the switch also works offline (js/terms.js)
  c.postMessage({type:'need',list:[...set]}); }catch(e){} }
// the percentage of keeping the app on the device (2026-12-17): a thin strip at the bottom while the files come (the first time on this device, or when a new subject's files are fetched after a curriculum change). Updates of a few files stay silent.
function dlBar(d){ try{ let done=false; try{ done=localStorage.getItem('es.dl')==='1'; }catch(e){}
  const el=document.getElementById('dlbar');
  if(d.phase==='ready'){ try{ localStorage.setItem('es.dl','1'); localStorage.removeItem('es.dlp'); }catch(e){} if(el) el.remove(); return; }
  if(d.phase==='idle'||d.phase==='library'){ return; }
  if(d.phase==='wait'&&(done||!(window.__dlPct||+localStorage.getItem('es.dlp'))) ){ if(el) el.remove(); return; }   // stopped (no internet): shown only while the first full download is unfinished
  if(d.phase!=='wait'&&(!d.total||(done&&d.total-d.done<20e6))){ return; }
  let pct=window.__dlPct||0; try{ pct=Math.max(pct,+localStorage.getItem('es.dlp')||0); }catch(e){}
  if(d.total) pct=Math.max(pct,Math.min(100,Math.floor(100*d.done/d.total))); window.__dlPct=pct; try{ localStorage.setItem('es.dlp',pct); }catch(e){}   // never goes backwards, also after the app was closed
  let b=el; if(!b){ b=document.createElement('div'); b.id='dlbar'; b.setAttribute('role','progressbar');
    b.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:80;height:5px;background:rgba(40,24,10,.35);pointer-events:none';   // a thin line on the very bottom edge: covers no button, tab or content (Ahmed 2026-12-17)
    b.innerHTML='<div class="dlt" style="position:absolute;left:6px;bottom:7px;padding:1px 8px;border-radius:99px;background:rgba(40,24,10,.7);color:#fff;font:700 .62rem/1.4 system-ui,sans-serif;direction:rtl;white-space:nowrap"></div><i style="display:block;height:100%;width:0;background:#FFCB2E;transition:width .3s"></i>'; document.body.appendChild(b); }
  b.firstChild.textContent=(d.phase==='wait'?'مستني الإنترنت لإكمال تجهيز التطبيق ':'جاري تجهيز التطبيق للعمل بدون إنترنت ')+pct+'%'; b.querySelector('i').style.width=pct+'%'; }catch(e){} }
// OFFLINE ONLY IN THE INSTALLED APP (Ahmed 2026-12-25): sw.js (offline copy, sounds/pictures on the device, background sync) is registered ONLY when the page runs as the Home Screen / installed app.
// In a normal browser tab nothing is kept on the device and an old copy left by an earlier version is removed once. (esInstalled also tells the shell frame: rotshell.js copies navigator.standalone into the frame.)
function esInstalled(){ try{ return navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches); }catch(e){ return false; } }
function esSwStart(){ try{
  if(!('serviceWorker' in navigator)||!/^https?:/.test(location.protocol)) return;
  if(esInstalled()){ navigator.serviceWorker.register('sw.js').then(swKick).catch(()=>{}); return; }
  navigator.serviceWorker.getRegistrations().then(r=>{ if(!r.length) return; return Promise.all(r.map(x=>x.unregister())).then(()=>{ try{ if(window.caches) caches.keys().then(k=>k.forEach(n=>caches.delete(n))); indexedDB.deleteDatabase('es-data'); indexedDB.deleteDatabase('es-shell'); localStorage.removeItem('es.dl'); localStorage.removeItem('es.dlp'); }catch(e){} }); }).catch(()=>{});
}catch(e){} }
function swKick(reg){ try{ if(reg.sync) reg.sync.register('es-sync').catch(()=>{}); if(reg.periodicSync) reg.periodicSync.register('es-update',{minInterval:6*3600*1000}).catch(()=>{}); }catch(e){}
  setTimeout(()=>{ try{ const c=navigator.serviceWorker.controller||reg.active; swNeed(); if(c) c.postMessage('sync'); }catch(e){} },3000);   // not while the app is opening: the page's own files go first
  // a long download goes on in the background: while it is not finished, the page reminds sw.js every 20 s (a phone may stop it when idle)
  setInterval(()=>{ try{ if(localStorage.getItem('es.dl')==='1') return; const c=navigator.serviceWorker.controller; if(c&&(!window.ES_SYNC||window.ES_SYNC.phase!=='ready')) c.postMessage('sync'); }catch(e){} },20000); }   // only until the first complete download (es.dl); later checks cost one tiny request and happen at the start and at most every 10 minutes (sw.js)
// a connection that comes back: check at once
addEventListener('online',()=>{ try{ const c=navigator.serviceWorker&&navigator.serviceWorker.controller; if(c) c.postMessage('sync'); }catch(e){} });

/* chipDrag: a word piece (order questions, explainer Try) can be TAPPED or DRAGGED onto the sentence line (Marwa 2026-11-03).
   A drag that ends on/near `target` = the same as a tap (b.click()); anywhere else = the piece goes back. The pager ignores these chips (book.js own list). */
function chipDrag(b,target,ok){
  b.style.touchAction='none';
  b.addEventListener('click',e=>{ if(b._skip){ e.stopImmediatePropagation(); e.preventDefault(); } },true);
  b.addEventListener('pointerdown',e=>{ if(e.button||b.disabled||b.classList.contains('used')||(ok&&!ok())) return; const sx=e.clientX, sy=e.clientY; let gh=null;
    const mv=ev=>{ const dx=ev.clientX-sx, dy=ev.clientY-sy;
      if(!gh&&Math.hypot(dx,dy)>8){ const r=b.getBoundingClientRect(); gh=b.cloneNode(true); gh.classList.add('chipghost');
        Object.assign(gh.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',margin:0,zIndex:999,pointerEvents:'none'}); document.body.append(gh); b.style.opacity=.35; }
      if(gh){ ev.preventDefault(); gh.style.transform=`translate(${dx}px,${dy}px) scale(1.06)`; } };
    const up=ev=>{ removeEventListener('pointermove',mv); removeEventListener('pointerup',up); removeEventListener('pointercancel',up);
      if(!gh) return; gh.remove(); b.style.opacity=''; b._skip=true; setTimeout(()=>b._skip=false,80);
      const t=typeof target==='function'?target():target, r=t&&t.getBoundingClientRect(), m=40;
      if(ev.type==='pointerup'&&r&&ev.clientX>r.left-m&&ev.clientX<r.right+m&&ev.clientY>r.top-m&&ev.clientY<r.bottom+m){ b._skip=false; b.click(); b._skip=true; } };
    addEventListener('pointermove',mv,{passive:false}); addEventListener('pointerup',up); addEventListener('pointercancel',up); });
}
/* cardDrag: THE drag-a-number-card template (Ahmed 2026-12-21; math Try / Exercise: fill the number strip, put the cards in order).
   src = the card (HTML button or SVG group); label = the number shown on the dragged copy; targets() = the places it may land (elements);
   drop(target) -> true when right (the caller writes it into the place). A tap/click stays a working fallback (the caller keeps its own click listener). Wrong place / nowhere = the card stays. */
function cardDrag(src,label,targets,drop,ok){
  src.style.touchAction='none';
  src.addEventListener('click',e=>{ if(src._skip){ e.stopImmediatePropagation(); e.preventDefault(); } },true);
  src.addEventListener('pointerdown',e=>{ if(e.button||src.disabled||src.classList.contains('used')||(ok&&!ok())) return; const sx=e.clientX, sy=e.clientY; let gh=null, r0=null;
    const mv=ev=>{ const dx=ev.clientX-sx, dy=ev.clientY-sy;
      if(!gh&&Math.hypot(dx,dy)>8){ r0=src.getBoundingClientRect(); gh=document.createElement('div'); gh.className='cdghost'; gh.textContent=label;
        Object.assign(gh.style,{position:'fixed',left:r0.left+'px',top:r0.top+'px',width:r0.width+'px',height:r0.height+'px',margin:0,zIndex:999,pointerEvents:'none'}); document.body.append(gh); src.style.opacity=.35; }
      if(gh){ ev.preventDefault(); gh.style.transform=`translate(${dx}px,${dy}px) scale(1.08)`; } };
    const up=ev=>{ removeEventListener('pointermove',mv); removeEventListener('pointerup',up); removeEventListener('pointercancel',up);
      if(!gh) return; gh.remove(); src.style.opacity=''; src._skip=true; setTimeout(()=>src._skip=false,80);
      if(ev.type!=='pointerup') return; const m=24; let best=null, bd=1e9;
      (targets()||[]).forEach(t=>{ const r=t.getBoundingClientRect(); if(ev.clientX>r.left-m&&ev.clientX<r.right+m&&ev.clientY>r.top-m&&ev.clientY<r.bottom+m){ const d=Math.hypot(ev.clientX-(r.left+r.right)/2,ev.clientY-(r.top+r.bottom)/2); if(d<bd){ bd=d; best=t; } } });
      if(best) drop(best); };
    addEventListener('pointermove',mv,{passive:false}); addEventListener('pointerup',up); addEventListener('pointercancel',up); });
}
