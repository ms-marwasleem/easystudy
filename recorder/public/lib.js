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

/* ---------- the list of words/syllables (same files the app ships) ---------- */
async function buildUnits(){
 units=[];
 if(LIBN==='ar'){
  const d=await (await fetch('items.json')).json();
  units.push({sec:'الكلمات والمقاطع'}); d.words.forEach(w=>units.push({key:w.id,label:w.w,path:w.f,parts:w.parts.map(p=>({t:p.t,path:p.f})),splitId:w.id.replace(':','_')}));
  units.push({sec:'صوتيات الأسئلة'}); d.prompts.forEach(p=>units.push({key:p.f,label:p.text,path:p.f}));
 }else{
  const d=await (await fetch('en-items.json')).json();
  d.lessons.forEach(l=>{ units.push({sec:l.title}); l.items.forEach(i=>units.push({key:i.path,label:i.label,path:i.path,parts:i.parts&&i.parts.length?i.parts.map(p=>({t:p.t,path:p.path})):null,splitId:hex(i.path).slice(-60)})); });
  units.push({sec:'Shared questions'}); (d.shared.entries||[]).forEach(i=>units.push({key:i.path,label:i.label||i.text,path:i.path}));
 }
}
/* ---------- data from the Worker ---------- */
async function load(){
 for(const st of ['rec','rdy']){ recs[st]={}; if(me.admin||(me.libs.includes(LIBN)&&me.modes.includes(st==='rec'?'rec':'ready'))){ const d=await (await LA.api('GET',`/api/lib/${LIBN}/${st}`)).json(); (d.items||[]).forEach(m=>{ recs[st][m.id]=m; }); } }
 if(me.admin){ src=await (await LA.api('GET','/api/source')).json(); const s=await (await LA.api('GET',`/api/lib/${LIBN}/split`)).json(); pend=s.pending||{}; live=s.live||{}; }
}
const entry=(st,key)=>recs[st][idOf(st,key)];
const has=(st,u,grp)=>{ const e=entry(st,grp?'grp:'+u.key:'w:'+u.key); if(st==='rec') return !!(e&&!e.mute); if(e) return !e.mute; return true; }; // ready: the shipped file counts unless muted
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
 const key=grp?'grp:'+u.key:'w:'+u.key, meta={path:grp?'grp:'+u.path:u.path,label:u.label}; if(grp) meta.parts=u.parts.map(p=>p.path);
 try{ const r=await LA.api('PUT',`/api/lib/${LIBN}/${st}/${idOf(st,key)}?meta=${encodeURIComponent(JSON.stringify(meta))}`,blob,(blob.type||'audio/webm').split(';')[0]||'audio/webm');
  if(!r.ok) return say('لم يتم الحفظ'); await load(); render(); say('تم الحفظ ✓','ok'); }catch(e){ if(e.message!=='auth') say('لم يتم الحفظ، تأكد من الإنترنت'); }
}
async function remove(st,u,grp){
 const key=grp?'grp:'+u.key:'w:'+u.key, id=idOf(st,key);
 try{
  if(st==='rec') await LA.api('DELETE',`/api/lib/${LIBN}/rec/${id}`);
  else { const meta={path:grp?'grp:'+u.path:u.path,label:u.label}; if(grp) meta.parts=u.parts.map(p=>p.path); await LA.api('PUT',`/api/lib/${LIBN}/rdy/${id}?mute=1&meta=${encodeURIComponent(JSON.stringify(meta))}`,''); }  // ready: silence this file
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
/* the buttons of one row, all on the right side of the page: listen · upload · record (recorded tab only) · delete the sound (never the word itself) */
function btns(st,u,grp){
 const b=mk('span','btns'), ex=has(st,u,grp);
 b.append(btn('play','سماع','mine'+(ex?'':' off'),ev=>listen(st,u,grp,ev.currentTarget)));
 b.append(upBtn(st,u,grp));
 if(st==='rec') b.append(micBtn(st,u,grp));
 b.append(btn('del','حذف الصوت','rec',()=>remove(st,u,grp)));
 if(st==='rdy'&&entry('rdy',grp?'grp:'+u.key:'w:'+u.key)) b.append(btn('back','رجوع للأصلي','',()=>restore(u,grp)));
 return b;
}
/* ---------- one unit = word (label, frame, buttons) + syllables (label, frame, buttons), then a separating line ---------- */
function unitEl(u){
 const box=mk('div','unit');
 const r1=mk('div','row'), c1=mk('div','cell'); c1.append(mk('div','lab',LIBN==='ar'?'الكلمة':'Word')); const f1=mk('div','frame '+(has(store,u,false)?'ok':'no'),''); f1.textContent=u.label; c1.append(f1); r1.append(c1,btns(store,u,false)); box.append(r1);
 if(u.parts&&u.parts.length){
  const r2=mk('div','row'), c2=mk('div','cell'); c2.append(mk('div','lab',LIBN==='ar'?'المقاطع':'Syllables'));
  const grpOk=store==='rec'?has('rec',u,true):true;   // recorded: the one recording of all syllables; ready: the shipped syllable files
  const txt=(pend[u.splitId]?pend[u.splitId].parts:(live[u.splitId]?live[u.splitId].parts:u.parts.map(p=>p.t))).join(' - ');
  const f2=mk(me.admin&&LIBN==='ar'?'input':'div','frame syl '+((store==='rec'?has('rec',u,true):has('rdy',u,true))?'ok':'no')); if(me.admin&&LIBN==='ar'){ f2.type='text'; f2.value=txt; f2.onchange=async()=>{ const arr=sylList(f2.value); if(!arr.length) return; await LA.api('PUT',`/api/lib/${LIBN}/split/${u.splitId}`,{word:u.label,parts:arr}); await load(); render(); say('تم حفظ التقسيم ✓ اضغط «طبّق التقسيمة» لتطبيقه على التطبيق','ok'); }; } else f2.textContent=txt;
  c2.append(f2); r2.append(c2,btns(store,u,true)); box.append(r2);
  if(me.admin&&LIBN==='ar'&&pend[u.splitId]) box.append(mk('div','tag','تقسيم جديد بانتظار «طبّق التقسيمة»'));
 }
 return box;
}
const NAMES={rec:'أصوات مسجلة',rdy:'أصوات جاهزة'};
function render(){
 if(busyRec) return;
 const y=scrollY, q=($('#q')&&$('#q').value||'').trim().toLowerCase(), L=$('#list'); L.innerHTML='';
 let sec=null, n=0;
 for(const u of units){
  if(u.sec){ sec=mk('details','sec'); sec.open=LIBN==='ar'; const s=mk('summary','',u.sec); sec.append(s); sec._has=false; sec._tit=u.sec; L.append(sec); continue; }
  if(q&&!(u.label||'').toLowerCase().includes(q)&&!(u.path||'').toLowerCase().includes(q)) continue;
  if(q&&sec) sec.open=true;
  sec.append(unitEl(u)); sec._has=true; n++;
 }
 [...L.querySelectorAll('details')].forEach(d=>{ if(!d._has) d.remove(); });
 $('#count').textContent=n+' / '+units.filter(u=>!u.sec).length;
 scrollTo(0,y);
}
function chrome(){
 const modes=me.admin?['rec','rdy']:['rec','rdy'].filter(s=>me.modes.includes(s==='rec'?'rec':'ready'));
 if(!modes.includes(store)) store=modes[0]||'rec';
 const t=$('#tabs'); t.innerHTML=''; if(modes.length>1||me.admin) modes.forEach(s=>{ const b=mk('button','tab'+(s===store?' on':''),NAMES[s]); b.onclick=()=>{ store=s; chrome(); render(); }; t.append(b); }); else t.append(mk('b','tab on',NAMES[modes[0]]));
 const nav=$('#nav'); nav.innerHTML=''; if(me.admin){ [['index.html','مكتبة العربي','ar'],['en.html','مكتبة الإنجليزي','en'],['pics.html','مكتبة الصور','']].forEach(([h,tx,l])=>{ if(l===LIBN) nav.append(mk('b','',tx)); else nav.append(Object.assign(mk('a','',tx),{href:h})); }); }
 const adm=$('#admin'); adm.innerHTML=''; adm.hidden=!me.admin;
 if(me.admin){
  const cur=src[LIBN]||'ready', w=mk('div','srcbox'); w.append(mk('span','',`التطبيق يستخدم الآن: <b>${cur==='ready'?'الأصوات الجاهزة':'الأصوات المسجلة'}</b>`));
  [['ready','طبّق الأصوات الجاهزة'],['recorded','طبّق الأصوات المسجلة']].forEach(([v,tx])=>{ const b=mk('button','btn'+(cur===v?' sel':''),tx); b.onclick=async()=>{ const r=await LA.api('PUT','/api/source',{[LIBN]:v}); if(r.ok){ src=await r.json(); chrome(); say('تم التطبيق على التطبيق مباشرة ✓','ok'); } else say('تعذر التطبيق'); }; w.append(b); });
  const np=Object.keys(pend).length, sb=LIBN!=='ar'?null:mk('button','btn',`طبّق التقسيمة${np?' ('+np+')':''}`); if(sb){ sb.disabled=!np; sb.onclick=async()=>{ const r=await LA.api('POST',`/api/lib/${LIBN}/split/apply`); const d=await r.json(); await load(); render(); chrome(); say(d.ok?`تم تطبيق ${d.applied} تقسيم على التطبيق مباشرة ✓`:'تعذر','ok'); }; w.append(sb); }
  const lo=mk('button','x','تسجيل الخروج'); lo.onclick=()=>LA.out(); w.append(lo); adm.append(w);
 }
}
async function enter(m){
 me=m;
 if(!(me.admin||me.libs.includes(LIBN))||(!me.admin&&!me.modes.length)){ document.body.innerHTML=''; return; }   // no permission = a blank page
 if(!units.length) await buildUnits();
 try{ await load(); chrome(); render(); }catch(e){ say('تعذر تحميل المحتوى'); }
}
$('#q').oninput=()=>render();
LA.start(enter);
