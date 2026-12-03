/* SOUND LIBRARY page (Arabic: index.html, English: en.html). Two tabs under the subject:
   «أصوات مسجلة» (rec)  = sounds recorded/uploaded here; starts empty; word + its syllables are ONE unit, units separated by a line; per word AND per syllables: listen, upload, record, delete-the-sound.
   «أصوات جاهزة» (rdy)  = the sounds the app uses today (the files shipped in the app); per word AND per syllables: listen, upload, delete (no record); a deleted ready sound is muted, ↩ brings the shipped one back.
   Input frame: light green when the sound exists, grey when not. The admin also gets: choice of what the apps play (ready / recorded), split editing and «طبّق التقسيمة».
   Everything is saved on the Worker straight away; the apps read the newest list every minute, no publish needed. */
const $=(s,r=document)=>r.querySelector(s);
const mk=(t,c,h)=>{ const e=document.createElement(t); if(c) e.className=c; if(h!=null) e.innerHTML=h; return e; };
const LIBN=document.body.dataset.lib, APP='https://easystudy.marwasleem.workers.dev/data/';
const ICON={
 play:'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>',
 mic:'<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>',
 del:'<svg viewBox="0 0 24 24"><path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>',
 up:'<svg viewBox="0 0 24 24"><path d="M12 16V5"/><path d="M7 9l5-5 5 5"/><path d="M5 19h14"/></svg>',
 back:'<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>'
};
let me=null, units=[], store='rec', recs={rec:{},rdy:{}}, src={}, pend={}, live={}, cur=null, micBlocked=false, busyRec=false, mt;
const say=(m,k)=>{ const e=$('#msg'); e.textContent=m||''; e.className=k||''; clearTimeout(mt); if(m&&k==='ok') mt=setTimeout(()=>say(''),3000); };
const hex=t=>[...t].map(c=>c.codePointAt(0).toString(16)).join('-');
const idOf=(st,key)=>{ const k=key.replace(/[\/:]/g,'~'), id=st+'~'+LIBN+'~'+k; if(/^[\w~.\-]{1,190}$/.test(id)) return id; let h=0; for(const c of key) h=(h*31+c.codePointAt(0))>>>0; return st+'~'+LIBN+'~h'+h.toString(36)+k.slice(-60).replace(/[^\w~.\-]/g,'_'); };
const sylList=t=>t.split(/[-–—،,]/).map(x=>x.trim()).filter(Boolean);

/* ---------- the lists (built by tools/lib-data/build_lib_data.py from the app data): subjects, words (+syllables), texts ---------- */
let DATA={subjects:[],words:[],texts:[]}, subj='', sect='words';
async function buildUnits(){
 DATA=await (await fetch('lib-'+LIBN+'.json')).json();
 const mkU=(w,isText)=>({kind:w.kind,lesson:w.lesson,key:w.key,label:w.label,path:w.path,alt:w.alt||[],subs:w.subs,miss:w.miss,text:isText,parts:w.parts&&w.parts.length?w.parts.map(p=>({t:p.t,path:p.path,miss:p.miss})):null,splitId:LIBN==='ar'?w.key.replace(':','_'):hex(w.path).slice(-60)});
 DATA.W=DATA.words.map(w=>mkU(w,false)); DATA.T=DATA.texts.map(w=>mkU(w,true)); units=DATA.W.concat(DATA.T);
}
/* ---------- data from the Worker ---------- */
async function load(){
 for(const st of ['rec','rdy']){ recs[st]={}; if(me.admin||(me.libs.includes(LIBN)&&me.modes.includes(st==='rec'?'rec':'ready'))){ const d=await (await LA.api('GET',`/api/lib/${LIBN}/${st}`)).json(); (d.items||[]).forEach(m=>{ recs[st][m.id]=m; }); } }
 if(me.admin){ src=await (await LA.api('GET','/api/source')).json(); }
 if(me.admin||me.split){ const s=await (await LA.api('GET',`/api/lib/${LIBN}/split`)).json(); pend=s.pending||{}; live=s.live||{}; }
}
const entry=(st,key)=>recs[st][idOf(st,key)];
const has=(st,u,grp)=>{ const e=entry(st,grp?'grp:'+u.key:'w:'+u.key); if(st==='rec') return !!(e&&!e.mute); if(e) return !e.mute; return grp?!u.parts.some(p=>p.miss):!u.miss; }; // ready: the shipped file counts unless muted
const shippedUrl=p=>APP+p;
function stop(){ if(cur){ cur.pause(); cur=null; } }
function playUrl(u,btn){ stop(); const a=new Audio(u); cur=a; btn&&btn.classList.add('on'); const done=()=>btn&&btn.classList.remove('on'); a.onended=done; a.onerror=()=>{ done(); say('تعذر تشغيل الصوت'); }; a.play().catch(done); return a; }
async function blobUrl(st,key){ const r=await LA.api('GET',`/api/lib/${LIBN}/${st}/${idOf(st,key)}`); return r.ok?URL.createObjectURL(await r.blob()):null; }
async function listen(st,u,grp,btn){
 if(grp){ const e=entry(st,'grp:'+u.key);
  if(e&&!e.mute){ const url=await blobUrl(st,'grp:'+u.key); return url&&playUrl(url,btn); }
  if(st==='rdy'&&!e){ stop(); btn&&btn.classList.add('on'); for(const p of u.parts){ if(entry('rdy','w:'+p.path)&&entry('rdy','w:'+p.path).mute) continue; const url=entry('rdy','w:'+p.path)?await blobUrl('rdy','w:'+p.path):shippedUrl(p.path); await new Promise(r=>{ const a=new Audio(url); cur=a; a.onended=r; a.onerror=r; a.play().catch(r); }); } btn&&btn.classList.remove('on'); }
  return; }
 const e=entry(st,'w:'+u.key);
 if(e&&!e.mute){ const url=await blobUrl(st,'w:'+u.key); return url&&playUrl(url,btn); }
 if(st==='rdy'&&!e) return playUrl(shippedUrl(u.path),btn);
 say('لا يوجد صوت');
}
async function save(st,u,grp,blob){
 if(blob.size<1500) return say('التسجيل قصير جدا. اضغط على المايك واستمر ثم تكلم');
 say('جاري الحفظ...');
 const key=grp?'grp:'+u.key:'w:'+u.key, meta={path:grp?'grp:'+u.path:u.path,label:u.label}; if(grp) meta.parts=u.parts.map(p=>p.path); else if(u.alt&&u.alt.length) meta.alt=u.alt;
 try{ const r=await LA.api('PUT',`/api/lib/${LIBN}/${st}/${idOf(st,key)}?meta=${encodeURIComponent(JSON.stringify(meta))}`,blob,(blob.type||'audio/webm').split(';')[0]||'audio/webm');
  if(!r.ok) return say('لم يتم الحفظ'); await load(); render(); say('تم الحفظ ✓','ok'); }catch(e){ if(e.message!=='auth') say('لم يتم الحفظ، تأكد من الإنترنت'); }
}
async function remove(st,u,grp){
 const key=grp?'grp:'+u.key:'w:'+u.key, id=idOf(st,key);
 try{
  if(st==='rec') await LA.api('DELETE',`/api/lib/${LIBN}/rec/${id}`);
  else { const meta={path:grp?'grp:'+u.path:u.path,label:u.label}; if(grp) meta.parts=u.parts.map(p=>p.path); else if(u.alt&&u.alt.length) meta.alt=u.alt; await LA.api('PUT',`/api/lib/${LIBN}/rdy/${id}?mute=1&meta=${encodeURIComponent(JSON.stringify(meta))}`,''); }  // ready: silence this file
  await load(); render(); say('تم حذف الصوت','ok'); }catch(e){ say('تعذر الحذف'); }
}
async function restore(u,grp){ try{ await LA.api('DELETE',`/api/lib/${LIBN}/rdy/${idOf('rdy',grp?'grp:'+u.key:'w:'+u.key)}`); await load(); render(); say('رجع الصوت الأصلي','ok'); }catch(e){ say('تعذر'); } }

/* ---------- buttons ---------- */
function btn(icon,title,cls,fn){ const b=mk('button','ib '+(cls||''),ICON[icon]); b.title=title; b.setAttribute('aria-label',title); if(fn) b.onclick=fn; return b; }
function upBtn(st,u,grp){ const l=mk('label','ib',ICON.up); l.title='رفع ملف صوتي'; const i=mk('input'); i.type='file'; i.accept='audio/*'; i.onchange=async()=>{ if(i.files[0]) await save(st,u,grp,i.files[0]); i.value=''; }; l.append(i); return l; }
function micBtn(st,u,grp){
 const el=mk('button','ib rec',ICON.mic); el.title='اضغط واستمر للتسجيل'; el.setAttribute('aria-label','تسجيل'); el.oncontextmenu=e=>e.preventDefault();
 if(micBlocked||!(navigator.mediaDevices&&window.MediaRecorder)){ const l=mk('label','ib rec',ICON.mic); const i=mk('input'); i.type='file'; i.accept='audio/*'; i.onchange=async()=>{ if(i.files[0]) await save(st,u,grp,i.files[0]); i.value=''; }; l.append(i); return l; }
 let s=null; const end=()=>{ if(s){ const x=s; s=null; if(x.rec&&x.rec.state!=='inactive') x.rec.stop(); else x.cancel=true; } };
 el.onpointerdown=async e=>{ e.preventDefault(); if(s) return; const x={cancel:false,rec:null}; s=x; try{ el.setPointerCapture(e.pointerId); }catch(_){}
  let stream; try{ stream=await navigator.mediaDevices.getUserMedia({audio:true}); }catch(err){ s=null; micBlocked=true; render(); return say('لم يسمح المتصفح بالمايك. اسمح له من إعدادات الموقع أو ارفع ملفا'); }
  if(x.cancel||s!==x){ stream.getTracks().forEach(t=>t.stop()); return say('أفلتّ الزر قبل ما يبدأ التسجيل'); }
  const rec=new MediaRecorder(stream), ch=[]; x.rec=rec; busyRec=true; el.classList.add('live'); say('● جاري التسجيل... أفلت الزر عند الانتهاء','rec');
  rec.ondataavailable=ev=>ev.data.size&&ch.push(ev.data);
  rec.onstop=async()=>{ stream.getTracks().forEach(t=>t.stop()); clearTimeout(tm); busyRec=false; el.classList.remove('live'); s=null; await save(st,u,grp,new Blob(ch,{type:rec.mimeType||'audio/webm'})); };
  const tm=setTimeout(()=>{ if(rec.state!=='inactive') rec.stop(); },30000); rec.start(); };
 el.onpointerup=end; el.onpointercancel=end; el.onlostpointercapture=end; return el;
}
/* the buttons of one row, starting at the RIGHT edge of the page (the page is RTL, so the first one in the code is the rightmost): listen · record (recorded tab only) · upload · delete the sound (never the word itself) · restore (ready tab, after a change); all the same size */
function btns(st,u,grp){
 const b=mk('span','btns'), ex=has(st,u,grp);
 b.append(btn('play','سماع','mine'+(ex?'':' off'),ev=>listen(st,u,grp,ev.currentTarget)));
 if(st==='rec') b.append(micBtn(st,u,grp));
 b.append(upBtn(st,u,grp));
 b.append(btn('del','حذف الصوت','rec',()=>remove(st,u,grp)));
 if(st==='rdy'&&entry('rdy',grp?'grp:'+u.key:'w:'+u.key)) b.append(btn('back','رجوع للأصلي','',()=>restore(u,grp)));
 return b;
}
/* ---------- one unit = word (label, frame, buttons) + syllables (label, frame, buttons), then a separating line; a text = one frame with the whole text ---------- */
function unitEl(u){
 const box=mk('div','unit');
 const r1=mk('div','row'), c1=mk('div','cell'); if(!u.text) c1.append(mk('div','lab',LIBN==='ar'?'الكلمة':'Word')); else if(u.kind&&/^reading-/.test(u.kind)) c1.append(mk('div','lab',(u.kind==='reading-slow'?'قراءة بطيئة':'قراءة عادية')+' — '+u.lesson)); const f1=mk('div',u.text?'frame txt '+(has(store,u,false)?'ok':'no'):'wordtxt '+(has(store,u,false)?'ok':'no'),''); f1.textContent=u.label; if(u.text) f1.dir=LIBN==='ar'?'rtl':'ltr'; c1.append(f1); r1.append(btns(store,u,false),c1); box.append(r1);
 if(!u.text&&u.parts&&u.parts.length){
  const r2=mk('div','row'), c2=mk('div','cell'); c2.append(mk('div','lab',LIBN==='ar'?'المقاطع':'Syllables'));
  const txt=(pend[u.splitId]?pend[u.splitId].parts:(live[u.splitId]?live[u.splitId].parts:u.parts.map(p=>p.t))).join(' - ');
  const f2=mk((me.admin||me.split)?'input':'div','frame syl '+(has(store,u,true)?'ok':'no')); if(me.admin||me.split){ f2.type='text'; f2.value=txt; f2.dir=LIBN==='ar'?'rtl':'ltr'; f2.title='عدّلي التقسيم واكتبي المقاطع بينها -'; f2.onchange=async()=>{ const arr=sylList(f2.value); if(!arr.length) return; await LA.api('PUT',`/api/lib/${LIBN}/split/${u.splitId}`,{word:u.label,parts:arr}); await load(); render(); say(me.admin?'تم حفظ التقسيم ✓ اضغط «طبّق التقسيمة» لتطبيقه على التطبيق':'تم حفظ التقسيم ✓ وصل للأدمن ليطبّقه','ok'); }; } else f2.textContent=txt;
  c2.append(f2); r2.append(btns(store,u,true),c2); box.append(r2);
  if((me.admin||me.split)&&pend[u.splitId]) box.append(mk('div','tag','تقسيم جديد بانتظار «طبّق التقسيمة»'));
 }
 return box;
}
const NAMES={rec:'أصوات مسجلة',rdy:'أصوات جاهزة'}, SECT={words:'الكلمات',texts:'محتوى الدروس'};
const sects=()=>['words','texts'].filter(k=>me.admin||!me.tabs||me.tabs.includes(k));
function render(){
 if(busyRec) return;
 const y=scrollY, q=($('#q')&&$('#q').value||'').trim().toLowerCase(), L=$('#list'); L.innerHTML='';
 const all=(sect==='texts'?DATA.T:DATA.W).filter(u=>u.subs.includes(subj)), list=q?all.filter(u=>(u.label||'').toLowerCase().includes(q)||(u.path||'').toLowerCase().includes(q)):all;
 // a long list is drawn in pieces so the page stays light
 const frag=document.createDocumentFragment(); let i=0; const CH=60;
 const more=()=>{ list.slice(i,i+CH).forEach(u=>frag.append(unitEl(u))); i+=CH; L.insertBefore(frag,L.querySelector('.moreb')); if(i>=list.length){ const m=L.querySelector('.moreb'); m&&m.remove(); } };
 if(list.length>CH){ const mb=mk('button','btn moreb','عرض المزيد'); mb.onclick=more; L.append(mb); }
 more();
 $('#count').textContent=list.length+' / '+all.length;
 scrollTo(0,y);
}
function chrome(){
 const modes=me.admin?['rec','rdy']:['rec','rdy'].filter(s=>me.modes.includes(s==='rec'?'rec':'ready'));
 if(!modes.includes(store)) store=modes[0]||'rec';
 if(!subj) subj=DATA.subjects[0].id; if(!sects().includes(sect)) sect=sects()[0];
 const t=$('#tabs'); t.innerHTML=''; if(modes.length>1||me.admin) modes.forEach(s=>{ const b=mk('button','tab'+(s===store?' on':''),NAMES[s]); b.onclick=()=>{ store=s; chrome(); render(); }; t.append(b); }); else t.append(mk('b','tab on',NAMES[modes[0]]));
 const st=$('#subtabs'); st.innerHTML=''; DATA.subjects.forEach(s=>{ const b=mk('button','tab'+(s.id===subj?' on':''),s.name); b.onclick=()=>{ subj=s.id; chrome(); render(); }; st.append(b); });
 const sc=$('#secttabs'); sc.innerHTML=''; sects().forEach(k=>{ const b=mk('button','tab sub'+(k===sect?' on':''),SECT[k]); b.onclick=()=>{ sect=k; chrome(); render(); }; sc.append(b); });
 const nav=$('#nav'); nav.innerHTML=''; if(me.admin){ [['index.html','مكتبة العربي','ar'],['en.html','مكتبة الإنجليزي','en'],['pics.html','مكتبة الصور','']].forEach(([h,tx,l])=>{ if(l===LIBN) nav.append(mk('b','',tx)); else nav.append(Object.assign(mk('a','',tx),{href:h})); }); }
 const adm=$('#admin'); adm.innerHTML=''; adm.hidden=!me.admin;
 if(me.admin){
  const cur=src[LIBN]||'ready', w=mk('div','srcbox'); w.append(mk('span','',`التطبيق يستخدم الآن: <b>${cur==='ready'?'الأصوات الجاهزة':'الأصوات المسجلة'}</b>`));
  [['ready','طبّق الأصوات الجاهزة'],['recorded','طبّق الأصوات المسجلة']].forEach(([v,tx])=>{ const b=mk('button','btn'+(cur===v?' sel':''),tx); b.onclick=async()=>{ const r=await LA.api('PUT','/api/source',{[LIBN]:v}); if(r.ok){ src=await r.json(); chrome(); say('تم التطبيق على التطبيق مباشرة ✓','ok'); } else say('تعذر التطبيق'); }; w.append(b); });
  const np=Object.keys(pend).length, sb=mk('button','btn',`طبّق التقسيمة${np?' ('+np+')':''}`); if(sb){ sb.disabled=!np; sb.onclick=async()=>{ const r=await LA.api('POST',`/api/lib/${LIBN}/split/apply`); const d=await r.json(); await load(); render(); chrome(); say(d.ok?`تم تطبيق ${d.applied} تقسيم على التطبيق مباشرة ✓`:'تعذر','ok'); }; w.append(sb); }
  const nb=mk('div','srcbox'); nb.id='notices'; adm.append(nb); LA.api('GET','/api/notices').then(r=>r.json()).then(d=>{ const L=(d.items||[]).filter(x=>x.lib===LIBN), T={split:'تقسيمة مقاطع',sound:'تسجيل/رفع صوت','sound-mute':'كتم صوت','sound-del':'حذف صوت'}; if(!L.length) return; nb.append(mk('b','',`🔔 ${L.length} تغيير بانتظار التطبيق`)); const ul=mk('div','lab',''); ul.innerHTML=L.slice(0,8).map(x=>`${T[x.type]||x.type}: ${(x.label||'').toString().replace(/</g,'&lt;')}${x.parts?' ('+x.parts.join('-')+')':''} — ${x.by}`).join('<br>'); nb.append(ul); const cb=mk('button','btn','تم'); cb.onclick=async()=>{ for(const x of L) await LA.api('DELETE','/api/notices?id='+x.id); nb.innerHTML=''; }; nb.append(cb); }).catch(()=>{});
  const lo=mk('button','x','تسجيل الخروج'); lo.onclick=()=>LA.out(); w.append(lo); adm.append(w);
 }
}
async function enter(m){
 me=m;
 if(!(me.admin||me.libs.includes(LIBN))||(!me.admin&&(!me.modes.length||(me.tabs&&!me.tabs.length)))){ document.body.innerHTML=''; return; }   // no permission = a blank page
 if(!units.length) await buildUnits();
 try{ await load(); chrome(); render(); }catch(e){ say('تعذر تحميل المحتوى'); }
}
$('#q').oninput=()=>render();
LA.start(enter);
