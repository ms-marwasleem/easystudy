/* CUSTOM TEST / REVIEW — the round «?» button on the map header (Ahmed 2026-12-10, every subject of Easy Study; Easy Words has its own words test).
   The child chooses: how many questions, which units / lessons, the way (Play = the normal question templates, QM in quiz.js; Exam paper = the exam paper
   template, exam.js) and the kinds of questions. NOTHING NEW IS WRITTEN: every question is an existing question of the chosen lessons (questions.json), built by
   the lessons' own loader (qBuildAll in quiz.js).
   Play  : the picked questions run through the quiz engine as ONE virtual lesson (qz.virtual, LESSON.virtual): same templates, same frame, same speakers. No stars, no coins, no
           progress is saved (award() calls ctAward, which only says well done).
   Paper : NO renderer of its own (Ahmed 2026-12-10). The paper is made of the MAIN questions (the numbered ones) of the subject's own review / assessment papers (the exam.json files that the map's red signs
           open: lesson exams, weekly, unit exams, only the units of the chosen lessons), each taken WHOLE (its inner items stay as the paper has them), drawn by exam.js = the same template as those papers.
           The kinds on offer come from those papers (ctPaperKind: choose / link / write / order / bond / clock / fill, only the ones that exist), the number = main questions.
   Play kinds (CT_GROUP): choose / link / write / order. Teaching pages (explain, story, sound, dialog story, Q&A, drawing, colouring ...) are never part of a Play test (CT_SKIP).
   A new Play question type must be added to CT_GROUP. A new paper atom type must be added to ctPaperKind. Look = the shared chips (pill cream wl-chip), THE green pill, theme tokens (css/custom-test.css). */
const CTX={ id:'ct:run', mode:'play', pt:null, pool:null, poolFor:'', n:10, types:new Set(['choose','link','write','order']), sel:new Set(), loaded:false };
try{ const s=JSON.parse(localStorage.getItem('es.ct')||'null'); if(s){ if(s.mode==='paper') CTX.mode='paper'; if([5,10,15,20].includes(s.n)) CTX.n=s.n; if(Array.isArray(s.types)&&s.types.length) CTX.types=new Set(s.types.filter(t=>['choose','link','write','order'].includes(t))); } }catch(e){}
const ctSave=()=>{ try{ localStorage.setItem('es.ct',JSON.stringify({mode:CTX.mode,n:CTX.n,types:[...CTX.types]})); }catch(e){} };
const CT_KINDS=['choose','link','write','order'];
const CT_GROUP={ choice:'choose', mcq:'choose', pick:'choose', yesno:'choose', bigger:'choose', circle:'choose', match:'choose', letter:'choose', vowel:'choose', check:'choose', count:'choose', position:'choose', ring:'choose', ringword:'choose', mistake:'choose', underline:'choose', line:'choose',
  link:'link',
  type:'write', write:'write', cloze:'write', bond:'write', mwrite:'write', numline:'write', nline:'write', calendar:'write', clock:'write', first:'write', common:'write', build:'write', mad:'write',
  order:'order', arrange:'order', split:'order', puzzle:'order', nlorder:'order' };
const CT_SKIP=new Set(['explain','mxlearn','story','sound','dstory','qa','draw','paint','tap','colour','face','shade','shadebond']);
const ctGroupOf=q=>q.set.type==='count'&&!q.options?'write':(CT_GROUP[q.set.type]||'choose');
/* THE LABELS of this screen (one source, Arabic for every subject: the child's own language, like Easy Words; Ahmed 2026-12-10). Subject content (lesson names) stays in the subject's language. */
const CT_UI={ title:'اختبار / مراجعة', way:'الطريقة', play:'لعب', paper:'ورقة اختبار', count:'عدد الأسئلة', kinds:'نوع الأسئلة', choose:'اختيار', link:'توصيل', write:'كتابة', order:'ترتيب', bond:'الروابط العددية', clock:'الساعة', fill:'تلوين', loading:'ثواني…',
  lessons:'الدروس', help:'اختار الوحدات أو الدروس اللي عايزة تراجعيها', unit:'الوحدة', start:'ابدأ', pick:'اختاري درسًا', lesson1:'درس', lessons3:'دروس', test:'اختبار',
  noqT:'ما فيش أسئلة', noq:'مفيش أسئلة من الأنواع دي في الدروس اللي اخترتيها. جرّبي دروسًا أو أنواعًا تانية.', fail:'مقدرناش نجهّز الاختبار. اتأكدي من الإنترنت وحاولي تاني.', back:'رجوع', great:'ممتاز!', oops:'أوبس!' };
const ctT=k=>CT_UI[k];
const ctN=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const ctShuffle=a=>{ const b=a.slice(); for(let i=b.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [b[i],b[j]]=[b[j],b[i]]; } return b; };

/* ---------- the map button ---------- */
{ const nb=$('#map .navbtns'); if(nb&&!$('.ctbtn',nb)){ const b=el('button','rb ctbtn',ICON.quiz); b.id='ctBtn'; b.setAttribute('aria-label',ctT('title')); b.addEventListener('click',()=>{ hideHint(); blip(600); ctOpen(); }); const after=$('.bookbtn',nb)||$('[data-go="subjects"]',nb); after.after(b); } }
$('#ctBack').addEventListener('click',()=>openMap());

/* ---------- the builder screen ---------- */
// the units and lessons of the open subject, with who may open them now (the same rules as the map: free trial, locked units, coins)
function ctTree(){
  const units=SUBJECT.units||[{unit:1}], lessons=SUBJECT.lessons.filter(l=>!l.hidden&&l.file), openOf=u=>!!u.exams||lessons.some(l=>l.unit===u.unit&&l.file);
  return units.map(u=>{ const ust=accessOf(u,openOf(u),'u:'+SUBJECT.id+':'+u.unit,units.indexOf(u),'unit').st;
    const ls=lessons.filter(l=>l.unit===u.unit).map(m=>{ const la=accessOf(m,!!m.file,'l:'+m.id), byUnit=la.st==='open'&&ust==='locked'&&!(ESET.items['l:'+m.id]||{}).st&&!coinUnlocked('l:'+m.id); return {m,open:la.st==='open'&&!byUnit}; });
    return {u,ls}; }).filter(x=>x.ls.length);
}
function ctOpen(){
  if(!SUBJECT) return; stopVoice(); show('ctest'); CTX.sel=new Set(); if(CTX.poolFor!==SUBJECT.id){ CTX.pool=null; CTX.poolFor=''; CTX.pt=null; }
  const cur=curLessonOf(SUBJECT.lessons.filter(l=>!l.hidden&&l.file)); if(cur&&ctTree().some(x=>x.ls.some(l=>l.m===cur&&l.open))) CTX.sel.add(cur.id);
  ctDraw();
}
function ctDraw(){
  const sr=!!SUBJECT.rtl, body=$('#ctBody'), tree=ctTree(); $('#ctTitle').textContent=ctT('title'); body.scrollTop=0;
  const chip=(grp,val,label,on,extra)=>`<button type="button" class="pill cream wl-chip ct-chip${on?' on':''}" data-g="${grp}" data-v="${val}" aria-pressed="${!!on}"${extra||''}><i class="ct-tk" aria-hidden="true">✓</i>${label}</button>`;
  body.innerHTML=`<div class="ct-wrap" dir="rtl">
    <section class="ct-grp"><b>${ctT('way')}</b><div class="ct-chips">${chip('mode','play',ctT('play'),CTX.mode==='play')}${chip('mode','paper',ctT('paper'),CTX.mode==='paper')}</div></section>
    <section class="ct-grp"><b>${ctT('count')}</b><div class="ct-chips">${[5,10,15,20].map(n=>chip('n',n,ctN(n),CTX.n===n)).join('')}</div></section>
    <section class="ct-grp" id="ctKinds"></section>
    <section class="ct-grp"><b>${ctT('lessons')}</b><p class="ct-help">${ctT('help')}</p>
      <div class="ct-tree">${tree.map(({u,ls})=>`<div class="ct-unit"><button type="button" class="pill yellow wl-chip ct-chip ct-u" data-u="${u.unit}"><i class="ct-tk" aria-hidden="true">✓</i>${u.label?u.label:`${ctT('unit')} ${ctN(u.unit)}`}</button><div class="ct-chips">${ls.map(({m,open})=>`<button type="button" class="pill cream wl-chip ct-chip ct-l${CTX.sel.has(m.id)?' on':''}" data-l="${m.id}" data-u="${u.unit}"${open?'':' disabled'}><i class="ct-tk" aria-hidden="true">✓</i><b>${/review|revision|مراجعة/i.test(m.title||'')?'R':num(m.lesson)}</b><span dir="${sr?'rtl':'ltr'}">${mapLabel(m.title||'')}</span></button>`).join('')}</div></div>`).join('')}</div></section></div>`;
  ctPaint();
}
// the KINDS group follows the way: Play = the game templates (4 kinds); Exam paper = the kinds that the subject's own papers have for the chosen units (loaded once per subject)
function ctKindsNow(){ if(CTX.mode!=='paper') return {list:CT_KINDS,on:CTX.types}; if(!CTX.pool) return {list:[],on:new Set()};
  const us=ctSelUnits(), have=new Set(CTX.pool.filter(x=>us.has(x.unit)).map(x=>x.kind)), list=CT_PKINDS.filter(k=>have.has(k)); let on=new Set((CTX.pt||list).filter(k=>list.includes(k))); if(!on.size) on=new Set(list); return {list,on}; }
function ctKinds(){
  const host=$('#ctKinds'); if(!host) return; const {list,on}=ctKindsNow();
  host.innerHTML=`<b>${ctT('kinds')}</b><div class="ct-chips">${list.map(k=>`<button type="button" class="pill cream wl-chip ct-chip${on.has(k)?' on':''}" data-g="kind" data-v="${k}" aria-pressed="${on.has(k)}"><i class="ct-tk" aria-hidden="true">✓</i>${ctT(k)}</button>`).join('')||(CTX.mode==='paper'&&!CTX.pool?`<span class="ct-help">${ctT('loading')}</span>`:'')}</div>`;
  if(CTX.mode==='paper'&&!CTX.pool) ctLoadPool().then(()=>{ if(CTX.mode==='paper') { ctKinds(); ctPaint(true); } });
}
const ctSelUnits=()=>new Set(ctTree().flatMap(x=>x.ls).filter(l=>CTX.sel.has(l.m.id)).map(l=>l.m.unit));
function ctPaint(noKinds){
  const body=$('#ctBody'); $$('.ct-l',body).forEach(b=>{ b.classList.toggle('on',CTX.sel.has(b.dataset.l)); b.setAttribute('aria-pressed',CTX.sel.has(b.dataset.l)); });
  $$('.ct-u',body).forEach(b=>{ const L=$$(`.ct-l:not([disabled])[data-u="${b.dataset.u}"]`,body); const on=L.length>0&&L.every(x=>CTX.sel.has(x.dataset.l)); b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); });
  const n=CTX.sel.size, go=$('#ctStart'); $('#ctStart b').textContent=ctT('start'); $('#ctStart .ct-sum').textContent=n?`${ctN(n)} ${n>2&&n<11?ctT('lessons3'):ctT('lesson1')}`:ctT('pick'); go.disabled=!n||(CTX.mode!=='paper'&&!CTX.types.size)||(CTX.mode==='paper'&&CTX.pool&&!ctKindsNow().list.length);
  if(!noKinds) ctKinds();
}
$('#ctBody').addEventListener('click',e=>{
  const c=e.target.closest('.ct-chip'), body=$('#ctBody');
  if(!c||c.disabled) return; blip(600);
  if(c.dataset.g==='mode'){ CTX.mode=c.dataset.v; $$('[data-g="mode"]',body).forEach(x=>{ x.classList.toggle('on',x===c); x.setAttribute('aria-pressed',x===c); }); ctSave(); ctPaint(); return; }
  if(c.dataset.g==='n'){ CTX.n=+c.dataset.v; $$('[data-g="n"]',body).forEach(x=>{ x.classList.toggle('on',x===c); x.setAttribute('aria-pressed',x===c); }); ctSave(); return; }
  if(c.dataset.g==='kind'){ const k=c.dataset.v;
    if(CTX.mode==='paper'){ const on=new Set(ctKindsNow().on); if(on.has(k)&&on.size>1) on.delete(k); else on.add(k); CTX.pt=[...on]; ctPaint(); return; }
    if(CTX.types.has(k)&&CTX.types.size>1) CTX.types.delete(k); else CTX.types.add(k); ctSave(); ctPaint(); return; }
  if(c.classList.contains('ct-u')){ const L=$$(`.ct-l:not([disabled])[data-u="${c.dataset.u}"]`,body), all=L.every(x=>CTX.sel.has(x.dataset.l)); L.forEach(x=>all?CTX.sel.delete(x.dataset.l):CTX.sel.add(x.dataset.l)); ctPaint(); return; }
  if(c.classList.contains('ct-l')){ const id=c.dataset.l; CTX.sel.has(id)?CTX.sel.delete(id):CTX.sel.add(id); ctPaint(); }
});

$('#ctStart').addEventListener('click',()=>{ if(!$('#ctStart').disabled){ blip(600); ctStart(); } });

/* ---------- making the test ---------- */
// a "unit" = what counts as ONE question: one item, or a whole board / link set (all its answers go together)
function ctUnits(entries){
  const out=[]; let cur=null;
  entries.forEach((q,ord)=>{ const t=q.set.type; if(CT_SKIP.has(t)||!QM[t]||q.table||q.together) return;
    if((QM[t]||{}).sheet==='board'){ if(cur&&cur.set===q.set) cur.list.push(q); else{ cur={set:q.set,list:[q],g:ctGroupOf(q),ord}; out.push(cur); } }
    else{ cur=null; out.push({set:q.set,list:[q],g:ctGroupOf(q),ord}); } });
  return out;
}
// n units shared out between the chosen kinds (one of each kind in turn), then shown in the lessons' own order, kind by kind
function ctPick(units,n,kinds){
  const seen=new Set(), key=u=>{ const q=u.list[0]; return u.set.type+'|'+(u.list.length>1?(u.set.task||'')+(u.set.center||'')+u.list.length:String(q.word||q.stem||q.text||q.ask||(q.chunks||[]).join(' ')||q.pic||q.img||q.nums||q.n||u.ord)); };   // the same question twice (it is in two lessons) is asked once
  const by={}; kinds.forEach(k=>by[k]=ctShuffle(units.filter(u=>u.g===k)).filter(u=>{ const kk=key(u); if(seen.has(kk)) return false; seen.add(kk); return true; })); const ks=kinds.filter(k=>by[k].length), out=[];
  while(out.length<n&&ks.some(k=>by[k].length)) ks.forEach(k=>{ if(out.length<n&&by[k].length) out.push(by[k].pop()); });
  return ks.flatMap(k=>out.filter(u=>u.g===k).sort((a,b)=>a.ord-b.ord));
}
async function ctStart(){
  if(CTX.mode==='paper') return ctStartPaper();
  const ls=ctShuffle(ctTree().flatMap(x=>x.ls).filter(l=>l.open&&CTX.sel.has(l.m.id))).slice(0,10).map(l=>l.m);   // at most 10 lessons are read per test (fast on a phone)
  if(!ls.length) return; busy(true);
  try{
    if(/^math/.test(SUBJECT.id)&&typeof mathNumsLoad==='function') await mathNumsLoad();
    const all=[]; let base=0;
    await Promise.all(ls.map(async(m,i)=>{ const file=m.file.replace(/lesson\.json$/,'questions.json'); try{ const d=await get(file), sets=partSets(m,currSets(d.sets));
      sets.forEach(s=>{ s.grp='ct'+i+'-'+s.type+'-'+(s.page||0)+'-'+(s.ex==null?'':s.ex)+'-'+(s.grp||''); });   // one exercise per set of each lesson (the dots / the header are per exercise)
      const es=qBuildAll(sets,file); es.forEach(q=>{ q._file=file; }); all[i]=es; }catch(e){ all[i]=[]; } }));
    let units=[]; all.forEach(es=>{ const u=ctUnits(es||[]); u.forEach(x=>x.ord+=base); base+=1e5; units.push(...u); });
    units=units.filter(u=>CTX.types.has(u.g));
    const picked=ctPick(units,CTX.n,[...CTX.types]);
    busy(false);
    if(!picked.length){ message(ctT('noqT'),ctT('noq'),`<span class="car">${CAR('sad')}</span>`); return; }
    ctPlay(picked);
  }catch(e){ busy(false); message(ctT('oops'),ctT('fail')); }
}
async function ctStartPaper(){
  busy(true);
  try{
    const pool=await ctLoadPool(), us=ctSelUnits(), {on}=ctKindsNow(), seen=new Set(), by={};
    ctShuffle(pool.filter(x=>us.has(x.unit)&&on.has(x.kind))).forEach(x=>{ if(seen.has(x.sig)) return; seen.add(x.sig); (by[x.kind]=by[x.kind]||[]).push(x); });   // the same main question that two papers share is asked once
    const ks=CT_PKINDS.filter(k=>by[k]), out=[];
    while(out.length<CTX.n&&ks.some(k=>by[k].length)) ks.forEach(k=>{ if(out.length<CTX.n&&by[k].length) out.push(by[k].pop()); });
    busy(false);
    if(!out.length){ message(ctT('noqT'),ctT('noq'),`<span class="car">${CAR('sad')}</span>`); return; }
    ctPaper(ks.flatMap(k=>out.filter(x=>x.kind===k).sort((a,b)=>a.idx-b.idx)));
  }catch(e){ busy(false); message(ctT('oops'),ctT('fail')); }
}

/* ---------- PLAY: the quiz engine on a virtual lesson ---------- */
function ctPlay(units){
  const entries=units.flatMap(u=>u.list);
  CTX.n_run=units.length; qz.virtual=true; qz.sets=[...new Set(entries.map(q=>q.set))]; qz.all=entries; qz.list=entries; qz.file=entries[0]._file; qz.src='ct'; qz.i=0; qz.busy=false; qz.manual=false;
  LESSON={ id:CTX.id, virtual:1, tabs:['quiz'], tabLabels:{quiz:ctT('test')}, title:ctT('title'), unit:'', lesson:'', scene:'', tool:null, toolN:5, lines:[], vocab:[] };
  stopVoice(); rd.halted=false; rd.hold=false; rd.done={}; player.bufs={}; player.ready=null; show('lesson');
  $('#lessonMeta').textContent=`${SUBJECT.name} · ${tr(COURSE.grade)} · ${tr(COURSE.term)}`; $('#lessonTitle').textContent=LESSON.title; $('#stage').style.setProperty('--scene','none');
  switchTab('quiz'); fitTitle();
}
// award(LESSON.id,...) is called when the last question is done: a test earns nothing, it says well done
function ctAward(id){
  if(id!==CTX.id||!LESSON||!LESSON.virtual) return false;
  qz.busy=false; honk(); setTimeout(()=>{ if(LESSON&&LESSON.virtual) message(ctT('great'),`أنهيتي ${ctN(CTX.n_run)} من الأسئلة! اضغطي زر الاختبار في الخريطة عشان تبدأي اختبار جديد.`,`<span class="car">${CAR('happy')}</span>`); },450);
  return true;
}

/* ---------- EXAM PAPER: the MAIN questions of the subject's own review / assessment papers, whole (docs/EXAMS.md) ---------- */
const CT_PKINDS=['choose','link','write','order','bond','clock','fill'];
// what a main question (exam block) asks the child to do: by its answer places (atoms are looked for inside rows / columns too)
function ctPaperKind(b){
  const f={}; const walk=a=>{ if(typeof a==='string'){ if(/\[\[/.test(a)) f.write=1; return; } if(!a) return; if(a.t==='row'||a.t==='col') return (a.items||[]).forEach(walk);
    if(a.t==='link') f.link=1; else if(a.t==='order') f.order=1; else if(a.t==='bond') f.bond=1; else if(a.t==='clock') f.clock=1; else if(a.t==='fill') f.fill=1; else if(a.t==='mcq') f.choose=1;
    else if(a.t==='text'||a.t==='pins'){ if(/\[\[/.test(JSON.stringify(a))) f.write=1; } };
  (b.body||[]).forEach(walk); if(/\[\[/.test(b.text||'')) f.write=1;
  return ['link','order','bond','clock','choose','write','fill'].find(k=>f[k])||null;
}
// a paper's relative paths (pictures, recordings, inline {{pictures}}) -> absolute, because the blocks of different papers share ONE sheet
const CT_MEDIA=/\.(svg|png|jpe?g|webp|mp3|wav|ogg|m4a)$/i;
function ctAbs(v,base){
  if(Array.isArray(v)) return v.map(x=>ctAbs(x,base)); if(v&&typeof v==='object'){ const o={}; for(const k in v) o[k]=ctAbs(v[k],base); return o; }
  if(typeof v!=='string') return v;
  if(CT_MEDIA.test(v)&&!/[\s\[\]{}<]/.test(v)&&!/^(data:|https?:)/.test(v)) return new URL(v,base).href;
  return v.replace(/\{\{([^}]*)\}\}/g,(m,g)=>CT_MEDIA.test(g)&&!/^(data:|https?:)/.test(g)?'{{'+new URL(g,base).href+'}}':m);
}
// the papers the map's red signs open: lesson exams, weekly assessments, unit exams (with their "only" pages)
function ctPaperFiles(){
  const m=new Map(), add=(unit,e)=>{ if(!e||!e.file) return; const k=unit+'|'+e.file; let r=m.get(k); if(!r){ r={unit,file:e.file,pages:e.only?new Set():null}; m.set(k,r); } if(!e.only) r.pages=null; else if(r.pages) e.only.forEach(i=>r.pages.add(i)); };
  SUBJECT.lessons.filter(l=>!l.hidden).forEach(l=>{ (l.exams||[]).forEach(e=>add(l.unit,e)); (l.weekly||[]).forEach(e=>add(l.unit,e)); });
  (SUBJECT.units||[]).forEach(u=>(u.exams||[]).forEach(e=>add(u.unit,e)));
  return [...m.values()];
}
function ctLoadPool(){
  if(CTX.pool&&CTX.poolFor===SUBJECT.id) return Promise.resolve(CTX.pool);
  const sid=SUBJECT.id, files=ctPaperFiles(), cache={};
  return Promise.all(files.map(async r=>{ try{ cache[r.file]=cache[r.file]||get(r.file); const d=await cache[r.file], base=new URL(r.file,location.href).href, out=[];
      (d.pages||[]).forEach((pg,pi)=>{ if(r.pages&&!r.pages.has(pi)) return; (pg.blocks||[]).forEach(b=>{ if(b.t!=='q') return; const kind=ctPaperKind(b); if(!kind) return;
        out.push({unit:r.unit,kind,b:ctAbs(b,base),style:pg.style||'',fs:pg.fs||null,lang:d.lang||'',dir:new URL('.',base).href,sig:r.file.replace(/[^/]*$/,'')+JSON.stringify([b.text,b.body])}); }); });
      return out; }catch(e){ return []; } })).then(a=>{ const pool=a.flat(); pool.forEach((x,i)=>x.idx=i); if(SUBJECT&&SUBJECT.id===sid){ CTX.pool=pool; CTX.poolFor=sid; } return pool; });
}
function ctPaper(items){
  const title=ctT('title'), de=items.every(x=>x.lang==='de'), dirs=[...new Set(items.map(x=>x.dir))];
  const pages=items.map((x,i)=>({title:i?'':title+' · '+SUBJECT.name,group:i+1,foot:1,style:x.style,fs:x.fs||undefined,blocks:[{...x.b,n:isAr()?num(i+1):String(i+1)}]}));   // one page per main question: openExam (d.pack) packs them onto sheets by what fits
  openExam({id:'ct:paper'},{title,data:{title,ratio:.707,virtual:true,pack:true,packs:dirs,lang:de?'de':undefined,pages}},1);   // packs = the papers' voice packs (English: the man's recorded voice for their own texts)
}
