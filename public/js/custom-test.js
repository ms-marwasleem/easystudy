/* CUSTOM TEST / REVIEW — the round «?» button on the map header (Ahmed 2026-12-10, every subject of Easy Study; Easy Words has its own words test).
   The child chooses: how many questions (10 / 30 / 50 / 70 / 90 / 100), which units / lessons, the way (Play = the normal question templates, QM in quiz.js; Exam paper = the exam paper
   template, exam.js) and the kinds of questions. NOTHING NEW IS WRITTEN: every question is an existing question of the chosen lessons (questions.json), built by
   the lessons' own loader (qBuildAll in quiz.js).
   Play  : the picked questions run through the quiz engine as ONE virtual lesson (qz.virtual, LESSON.virtual): same templates, same frame, same speakers. No stars, no coins, no
           progress is saved (award() calls ctAward, which only says well done).
   Paper : NO renderer of its own (Ahmed 2026-12-10). The paper is made of the MAIN questions (the numbered ones) of the subject's own review / assessment papers (the exam.json files that the map's red signs
           open: lesson exams, weekly, unit exams, only the units of the chosen lessons), each taken WHOLE (its inner items stay as the paper has them), drawn by exam.js = the same template as those papers.
           The kinds on offer come from those papers (ctPaperKind: choose / link / write / order / bond / clock / fill, only the ones that exist), the number = main questions.
   Play kinds (CT_KIND_OF): EVERY real question template of the subject is a kind of its own (choose / pick / yesno / circle / link / fill-in / write / split / build / arrange / order / bond / numline / clock ...); the chips show only the kinds that the CHOSEN lessons really have.
   Teaching pages (explain, story, sound, dialog story, Q&A) are never part of a Play test (CT_SKIP).
   COVERAGE (Ahmed 2026-12-17): the questions are spread evenly (ctSpread) over the chosen lessons, the parts (exercises) of each lesson and the kinds, so a test of the whole curriculum touches every lesson and every kind, with no question twice (fewer only when the pool is smaller than asked).
   A new Play question type must be added to CT_KIND_OF + CT_UI. A new paper atom type must be added to ctPaperKind. Look = the shared chips (pill cream wl-chip), THE green pill, theme tokens (css/custom-test.css). */
const CT_NS=[10,30,50,70,90,100];
const CTX={ id:'ct:run', mode:'play', pt:null, pool:null, poolFor:'', n:10, off:new Set(), sel:new Set(), L:{}, loaded:false };   // off = the kinds the child switched OFF (by default every kind of the chosen lessons is on)
try{ const s=JSON.parse(localStorage.getItem('es.ct')||'null'); if(s){ if(s.mode==='paper') CTX.mode='paper'; if(CT_NS.includes(s.n)) CTX.n=s.n; if(Array.isArray(s.off)) CTX.off=new Set(s.off); } }catch(e){}
const ctSave=()=>{ try{ localStorage.setItem('es.ct',JSON.stringify({mode:CTX.mode,n:CTX.n,off:[...CTX.off]})); }catch(e){} };
/* Play: the kind of a question = its real template. Templates that look and work the same share one kind (choice+mcq, circle+match, type+cloze, ring+ringword, bond+shadebond, shade+colour, numline+nline, tap+draw+paint+face). The order here = the order of the chips. */
const CT_KIND_OF={ choice:'choose', mcq:'choose', pick:'pick', yesno:'yesno', circle:'circle', match:'circle', letter:'letter', vowel:'vowel', check:'check', position:'position', ring:'ring', ringword:'ring', mistake:'mistake', underline:'underline',
  link:'link', type:'complete', cloze:'complete', write:'write', mwrite:'mwrite',
  bond:'bond', shadebond:'bond', shade:'shade', colour:'shade', bigger:'bigger', count:'count', line:'line', numline:'numline', nline:'numline', nlorder:'nlorder', calendar:'calendar', clock:'clock',
  first:'first', common:'common', build:'build', mad:'mad', split:'split', puzzle:'puzzle', arrange:'arrange', order:'order', tap:'act', draw:'act', paint:'act', face:'act' };
const CT_KINDS=[...new Set(Object.values(CT_KIND_OF))];
const CT_SKIP=new Set(['explain','mxlearn','story','sound','dstory','qa']);
const ctKindOf=t=>CT_KIND_OF[t]||t;
/* THE LABELS of this screen (one source, Arabic for every subject: the child's own language, like Easy Words; Ahmed 2026-12-10). Subject content (lesson names) stays in the subject's language. */
const CT_UI={ title:'اختبار / مراجعة', way:'الطريقة', play:'لعب', paper:'ورقة اختبار', count:'عدد الأسئلة', kinds:'نوع الأسئلة', choose:'اختيار من متعدد', link:'توصيل', write:'كتابة', order:'ترتيب', bond:'الروابط العددية', clock:'الساعة', fill:'تلوين', box:'كتابة في مربعات',
  pick:'اختيار الصورة', yesno:'صح أو خطأ', circle:'تحديد بدائرة', letter:'الحرف الأول', vowel:'الحركة المناسبة', check:'علّم الصح', position:'مكان الحرف', ring:'دوّر الحرف أو الكلمة', mistake:'صحّح الخطأ', underline:'ضع خطًا', complete:'أكمل', mwrite:'اكتب الجملة الرياضية', chart:'عدّ وقارن (صور ورسم بياني)', words:'العدد بالكلمات', compare:'قارن (< > =)', shade:'تلوين', bigger:'الأكبر والأصغر', count:'عدّ', line:'ترتيب الصف', numline:'خط الأعداد', nlorder:'رتّب الأعداد', calendar:'التقويم', first:'الحرف الأول من الصور', common:'الحرف المشترك', build:'كوّن كلمات', mad:'حروف المد', split:'تحليل الكلمات', puzzle:'دمج الحروف', arrange:'رتّب الحروف', act:'أنشطة', loading:'ثواني…',
  lessons:'الدروس', help:'اختار الوحدات أو الدروس اللي عايزة تراجعيها', unit:'الوحدة', start:'ابدأ', pickL:'اختاري درسًا', whole:'المنهج كامل', kindsHelp:'الأنواع بتظهر حسب الدروس اللي اخترتيها فوق. النوع الباهت مش موجود فيها.', noKind:'النوع ده مش موجود في الدروس اللي اخترتيها. اضغطي «المنهج كامل» أو اختاري دروسًا فيها منه.', lesson1:'درس', lessons3:'دروس', test:'اختبار',
  noqT:'ما فيش أسئلة', noq:'مفيش أسئلة من الأنواع دي في الدروس اللي اخترتيها. جرّبي دروسًا أو أنواعًا تانية.', fail:'مقدرناش نجهّز الاختبار. اتأكدي من الإنترنت وحاولي تاني.', back:'رجوع', great:'ممتاز!', oops:'أوبس!' };
const ctT=k=>CT_UI[k]||k;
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
  if(!SUBJECT) return; stopVoice(); show('ctest'); CTX.sel=new Set(); if(CTX.poolFor!==SUBJECT.id){ CTX.pool=null; CTX.poolFor=''; CTX.pt=null; CTX.L={}; CTX.LFor=''; } if(CTX.LFor!==SUBJECT.id){ CTX.L={}; CTX.LFor=SUBJECT.id; }
  const cur=curLessonOf(SUBJECT.lessons.filter(l=>!l.hidden&&l.file)); if(cur&&ctTree().some(x=>x.ls.some(l=>l.m===cur&&l.open))) CTX.sel.add(cur.id);
  ctDraw();
}
function ctDraw(){
  const sr=!!SUBJECT.rtl, body=$('#ctBody'), tree=ctTree(); $('#ctTitle').textContent=ctT('title'); body.scrollTop=0;
  const chip=(grp,val,label,on,extra)=>`<button type="button" class="pill cream wl-chip ct-chip${on?' on':''}" data-g="${grp}" data-v="${val}" aria-pressed="${!!on}"${extra||''}><i class="ct-tk" aria-hidden="true">✓</i>${label}</button>`;
  body.innerHTML=`<div class="ct-wrap" dir="rtl">
    <section class="ct-grp"><b>${ctT('way')}</b><div class="ct-chips">${chip('mode','play',ctT('play'),CTX.mode==='play')}${chip('mode','paper',ctT('paper'),CTX.mode==='paper')}</div></section>
    <section class="ct-grp"><b>${ctT('count')}</b><div class="ct-chips">${CT_NS.map(n=>chip('n',n,ctN(n),CTX.n===n)).join('')}</div></section>
    <section class="ct-grp"><b>${ctT('lessons')}</b><p class="ct-help">${ctT('help')}</p>
      <div class="ct-chips"><button type="button" class="pill yellow wl-chip ct-chip ct-whole" data-g="whole"><i class="ct-tk" aria-hidden="true">✓</i>${ctT('whole')}</button></div>
      <div class="ct-tree">${tree.map(({u,ls})=>`<div class="ct-unit"><button type="button" class="pill yellow wl-chip ct-chip ct-u" data-u="${u.unit}"><i class="ct-tk" aria-hidden="true">✓</i>${u.label?u.label:`${ctT('unit')} ${ctN(u.unit)}`}</button><div class="ct-chips">${ls.map(({m,open})=>`<button type="button" class="pill cream wl-chip ct-chip ct-l${CTX.sel.has(m.id)?' on':''}" data-l="${m.id}" data-u="${u.unit}"${open?'':' disabled'}><i class="ct-tk" aria-hidden="true">✓</i><b>${/review|revision|مراجعة/i.test(m.title||'')?'R':num(m.lesson)}</b><span dir="${sr?'rtl':'ltr'}">${mapLabel(m.title||'')}</span></button>`).join('')}</div></div>`).join('')}</div></section>
    <section class="ct-grp" id="ctKinds"></section></div>`;
  ctPaint();
}
// the KINDS group follows the way: Play = the game templates (4 kinds); Exam paper = the kinds that the subject's own papers have for the chosen units (loaded once per subject)
// Play: the kinds that the CHOSEN lessons really have (their raw question sets, loaded once per lesson: ctLesson)
const ctSelLessons=()=>ctTree().flatMap(x=>x.ls).filter(l=>l.open&&CTX.sel.has(l.m.id)).map(l=>l.m);
// INVENTORY (Ahmed 2026-12-21): the list shows EVERY kind of question the subject has (Play: from all its lessons, loaded once; Paper: from all its papers). A kind that the CHOSEN lessons / units do not have is shown faded and cannot be switched on (avail).
const ctAllLessons=()=>SUBJECT.lessons.filter(l=>!l.hidden&&l.file);
const ctAllLoaded=()=>ctAllLessons().every(m=>CTX.L[m.id]);
function ctPlayKinds(){ const have=new Set(), avail=new Set(), kindsOf=(m,into)=>{ const L=CTX.L[m.id]; if(L) L.sets.forEach(s=>{ if(!CT_SKIP.has(s.type)&&QM[s.type]&&(s.items||[]).length) into.add(ctKindOf(s.type)); }); };
  ctAllLessons().forEach(m=>kindsOf(m,have)); ctSelLessons().forEach(m=>kindsOf(m,avail));
  const list=CT_KINDS.filter(k=>have.has(k)||avail.has(k)), ok=list.filter(k=>avail.has(k)); let on=new Set(ok.filter(k=>!CTX.off.has(k))); if(!on.size) on=new Set(ok); return {list,avail,on}; }
function ctKindsNow(){ if(CTX.mode!=='paper') return ctPlayKinds(); if(!CTX.pool) return {list:[],avail:new Set(),on:new Set()};
  const us=ctSelUnits(), list=CT_PKINDS.filter(k=>CTX.pool.some(x=>x.kind===k)), avail=new Set(CTX.pool.filter(x=>us.has(x.unit)).map(x=>x.kind)), ok=list.filter(k=>avail.has(k)); let on=new Set((CTX.pt||ok).filter(k=>ok.includes(k))); if(!on.size) on=new Set(ok); return {list,avail,on}; }
function ctKinds(){
  const host=$('#ctKinds'); if(!host) return; const {list,avail,on}=ctKindsNow(), wait=CTX.mode==='paper'?!CTX.pool:(!ctAllLoaded()||ctSelLessons().some(m=>!CTX.L[m.id]));
  host.innerHTML=`<b>${ctT('kinds')}</b><p class="ct-help">${ctT('kindsHelp')}</p><p class="ct-note" role="status"></p><div class="ct-chips">${list.map(k=>`<button type="button" class="pill cream wl-chip ct-chip${on.has(k)?' on':''}" data-g="kind" data-v="${k}" aria-pressed="${on.has(k)}"${avail.has(k)?'':' aria-disabled="true"'}><i class="ct-tk" aria-hidden="true">✓</i>${ctT(k)}</button>`).join('')}${wait?`<span class="ct-help">${ctT('loading')}</span>`:''}</div>`;
  if(CTX.mode==='paper'&&!CTX.pool) ctLoadPool().then(()=>{ if(CTX.mode==='paper') { ctKinds(); ctPaint(true); } });
  if(CTX.mode!=='paper'){ const miss=ctAllLessons().filter(m=>!CTX.L[m.id]); if(miss.length) ctLoadMany(miss).then(()=>{ if(CTX.mode!=='paper'){ ctKinds(); ctPaint(true); } }); }
}
// the subject's lessons' question sets, a few at a time (cached in CTX.L; the app's own cache serves them again)
let ctLoading=null;
function ctLoadMany(ms){ if(ctLoading&&ctLoading.sid===SUBJECT.id) return ctLoading.p; const sid=SUBJECT.id, q=ms.slice(); const worker=async()=>{ while(q.length&&SUBJECT&&SUBJECT.id===sid) await ctLesson(q.shift()); };
  const p=Promise.all([worker(),worker(),worker(),worker()]).then(()=>{ if(ctLoading&&ctLoading.p===p) ctLoading=null; }); ctLoading={sid,p}; return p; }
const ctSelUnits=()=>new Set(ctTree().flatMap(x=>x.ls).filter(l=>CTX.sel.has(l.m.id)).map(l=>l.m.unit));
function ctPaint(noKinds){
  const body=$('#ctBody'); $$('.ct-l',body).forEach(b=>{ b.classList.toggle('on',CTX.sel.has(b.dataset.l)); b.setAttribute('aria-pressed',CTX.sel.has(b.dataset.l)); });
  $$('.ct-u',body).forEach(b=>{ const L=$$(`.ct-l:not([disabled])[data-u="${b.dataset.u}"]`,body); const on=L.length>0&&L.every(x=>CTX.sel.has(x.dataset.l)); b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); });
  { const all=$$('.ct-l:not([disabled])',body), w=$('.ct-whole',body); if(w){ const on=all.length>0&&all.every(x=>CTX.sel.has(x.dataset.l)); w.classList.toggle('on',on); w.setAttribute('aria-pressed',on); } }
  const n=CTX.sel.size, go=$('#ctStart'); $('#ctStart b').textContent=ctT('start'); $('#ctStart .ct-sum').textContent=n?`${ctN(n)} ${n>2&&n<11?ctT('lessons3'):ctT('lesson1')}`:ctT('pickL'); go.disabled=!n||(CTX.mode==='paper'&&CTX.pool&&!ctKindsNow().avail.size);
  if(!noKinds) ctKinds();
}
$('#ctBody').addEventListener('click',e=>{
  const c=e.target.closest('.ct-chip'), body=$('#ctBody');
  if(c&&c.dataset.g==='kind'&&c.getAttribute('aria-disabled')==='true'){ blip(300); const n=$('#ctKinds .ct-note'); if(n){ n.textContent=ctT('noKind'); n.classList.add('show'); clearTimeout(ctKinds.t); ctKinds.t=setTimeout(()=>n.classList.remove('show'),4200); } return; }   // a faded kind answers (not dead): why it is not on
  if(!c||c.disabled) return; blip(600);
  if(c.dataset.g==='whole'){ const L=$$('.ct-l:not([disabled])',body), all=L.every(x=>CTX.sel.has(x.dataset.l)); L.forEach(x=>all?CTX.sel.delete(x.dataset.l):CTX.sel.add(x.dataset.l)); ctPaint(); return; }   // THE WHOLE CURRICULUM: every open lesson of every unit, on / off
  if(c.dataset.g==='mode'){ CTX.mode=c.dataset.v; $$('[data-g="mode"]',body).forEach(x=>{ x.classList.toggle('on',x===c); x.setAttribute('aria-pressed',x===c); }); ctSave(); ctPaint(); return; }
  if(c.dataset.g==='n'){ CTX.n=+c.dataset.v; $$('[data-g="n"]',body).forEach(x=>{ x.classList.toggle('on',x===c); x.setAttribute('aria-pressed',x===c); }); ctSave(); return; }
  if(c.dataset.g==='kind'){ const k=c.dataset.v;
    if(CTX.mode==='paper'){ const on=new Set(ctKindsNow().on); if(on.has(k)&&on.size>1) on.delete(k); else on.add(k); CTX.pt=[...on]; ctPaint(); return; }
    { const {avail,on}=ctPlayKinds(); if(on.has(k)&&on.size>1) on.delete(k); else on.add(k); [...avail].forEach(x=>on.has(x)?CTX.off.delete(x):CTX.off.add(x)); ctSave(); ctPaint(); return; } }
  if(c.classList.contains('ct-u')){ const L=$$(`.ct-l:not([disabled])[data-u="${c.dataset.u}"]`,body), all=L.every(x=>CTX.sel.has(x.dataset.l)); L.forEach(x=>all?CTX.sel.delete(x.dataset.l):CTX.sel.add(x.dataset.l)); ctPaint(); return; }
  if(c.classList.contains('ct-l')){ const id=c.dataset.l; CTX.sel.has(id)?CTX.sel.delete(id):CTX.sel.add(id); ctPaint(); }
});

$('#ctStart').addEventListener('click',()=>{ if(!$('#ctStart').disabled){ blip(600); ctStart(); } });

/* ---------- making the test ---------- */
// a lesson's raw question sets (loaded once per lesson and subject). A "part" = one book exercise of the lesson.
async function ctLesson(m){
  if(CTX.L[m.id]) return CTX.L[m.id];
  const file=m.file.replace(/lesson\.json$/,'questions.json'); let sets=[];
  try{ const d=await get(file); sets=partSets(m,currSets(d.sets)); sets.forEach(s=>{ if(s._ct0==null) s._ct0=s.grp||''; s.grp='ct'+m.id+'-'+s.type+'-'+(s.page||0)+'-'+(s.ex==null?'':s.ex)+'-'+s._ct0; }); }catch(e){}   // one exercise per set of each lesson (the dots / the header are per exercise)
  return CTX.L[m.id]={m,file,sets};
}
// what counts as ONE question ("unit"): one item, or a whole board / link set / one-page set (all its answers go together). Counted from the raw sets, so a test of the whole curriculum builds only the picked ones.
function ctRawUnits(L){
  const out=[]; L.sets.forEach((s,si)=>{ const t=s.type, M=QM[t], its=s.items||[]; if(CT_SKIP.has(t)||!M||!its.length) return;
    const part=(s.book||'')+'|'+(s.page||0)+'|'+(s.ex==null?'':s.ex), base={kind:ctKindOf(t),lid:L.m.id,part,L,s,si};
    if(M.sheet==='board'){ if(t==='link'||its.some(it=>it.answer)) out.push({...base,whole:1,key:t+'|'+(s.task||'')+(s.center||'')+its.length}); return; }
    if(t==='colour'&&s.table) return; if(M.onePage&&s.scene){ out.push({...base,whole:1,key:t+'|'+(s.task||'')+its.length+(s.scene||'')}); return; }
    its.forEach((q,k)=>out.push({...base,k,key:t+'|'+String(q.word||q.stem||q.text||q.ask||(q.chunks||[]).join(' ')||q.pic||q.img||q.nums||q.n||si+'.'+k)})); });   // the same question twice (it is in two lessons) is asked once
  return out;
}
// EVEN SPREAD (Ahmed 2026-12-17): n questions taken in turns, kind after kind; for each kind from the lesson (paper) that has been used LEAST so far, and inside it from the part (exercise) used least; ties are random.
// So every chosen lesson, every part and every kind is touched before any is touched twice; nothing is asked twice; when the pool is smaller than n all of it is used.
function ctSpread(items,n,kinds){
  const seen=new Set(), cell={}, lc={}, pc={}; ctShuffle(items).forEach(x=>{ if(seen.has(x.key)) return; seen.add(x.key); ((cell[x.kind]=cell[x.kind]||{})[x.lid]=cell[x.kind][x.lid]||{})[x.part]=(cell[x.kind][x.lid][x.part]||[]).concat(x); });
  const take=k=>{ const ls=Object.keys(cell[k]||{}).filter(l=>Object.values(cell[k][l]).some(a=>a.length)); if(!ls.length) return null;
    const m=Math.min(...ls.map(l=>lc[l]||0)), l=ctShuffle(ls.filter(x=>(lc[x]||0)===m))[0], ps=Object.keys(cell[k][l]).filter(p=>cell[k][l][p].length), pm=Math.min(...ps.map(p=>pc[l+'|'+p]||0)), p=ctShuffle(ps.filter(x=>(pc[l+'|'+x]||0)===pm))[0];
    lc[l]=(lc[l]||0)+1; pc[l+'|'+p]=(pc[l+'|'+p]||0)+1; return cell[k][l][p].pop(); };
  const out=[]; let go=true; while(out.length<n&&go){ go=false; ctShuffle(kinds).forEach(k=>{ if(out.length>=n) return; const x=take(k); if(x){ out.push(x); go=true; } }); }
  return out;
}
async function ctStart(){
  if(CTX.mode==='paper') return ctStartPaper();
  const ms=ctSelLessons(); if(!ms.length) return; busy(true);
  try{
    if(/^math/.test(SUBJECT.id)&&typeof mathNumsLoad==='function') await mathNumsLoad();
    const Ls=await Promise.all(ms.map(ctLesson)), {on}=ctPlayKinds(), raw=Ls.flatMap(L=>ctRawUnits(L)).filter(u=>on.has(u.kind));
    const pick=ctSpread(raw,CTX.n,[...on]), by=new Map();   // lesson -> set -> what was picked of it
    pick.forEach(u=>{ let a=by.get(u.L); if(!a) by.set(u.L,a=new Map()); let b=a.get(u.s); if(!b) a.set(u.s,b={whole:false,ks:new Set(),kind:u.kind}); if(u.whole) b.whole=true; else b.ks.add(u.k); });
    const units=[]; let ord=0;
    by.forEach((a,L)=>{ const sets=[...a.keys()]; const es=qBuildAll(sets,L.file); es.forEach(q=>{ q._file=L.file; });   // only the picked sets are built (their pictures load, nothing else)
      sets.forEach(s=>{ const w=a.get(s), qs=es.filter(q=>q.set===s); (QM[s.type].sheet==='board'||w.whole?[qs]:qs.map(q=>[q])).forEach(grp=>{ if(!grp.length||grp[0].table||grp[0].together) return; if(!w.whole&&!w.ks.has(grp[0].k)) return;
        units.push({set:s,list:grp,g:w.kind,ord:Ls.indexOf(L)*1e5+L.sets.indexOf(s)*1e3+(grp[0].k||0)}); }); }); });
    const kinds=CT_KINDS.filter(k=>on.has(k)), picked=kinds.flatMap(k=>units.filter(u=>u.g===k).sort((x,y)=>x.ord-y.ord));
    busy(false);
    if(!picked.length){ message(ctT('noqT'),ctT('noq'),`<span class="car">${CAR('sad')}</span>`); return; }
    ctPlay(picked);
  }catch(e){ busy(false); message(ctT('oops'),ctT('fail')); }
}
// THE SHAPE OF THE OFFICIAL PAPERS (Ahmed 2026-12-21): the test copies the Assessments' Books' papers of the subject: (1) how often each form of question comes (profile.w = its share of ALL the main questions of the subject's papers),
// (2) where it comes in a paper (profile.pos = its average place from the top, 0..1), (3) the questions of one form follow the order of the units / lessons, like the book's papers go through their lessons.
function ctProfile(pool){
  const w={}, ps={}, grp={}; pool.forEach(x=>{ (grp[x.lid+'|'+x.part]=grp[x.lid+'|'+x.part]||[]).push(x); w[x.kind]=(w[x.kind]||0)+1; });
  Object.values(grp).forEach(a=>{ a.sort((p,q)=>p.idx-q.idx); a.forEach((x,i)=>{ (ps[x.kind]=ps[x.kind]||[]).push((i+.5)/a.length); }); });
  const pos={}; Object.keys(ps).forEach(k=>pos[k]=ps[k].reduce((p,q)=>p+q,0)/ps[k].length); return {w,pos};
}
// how many of each form: every form that is on offer gets one (a real paper has all its forms), the rest by the official shares (largest remainder), never more than the chosen units have
function ctQuota(w,kinds,n,cap){
  const q={}; kinds.forEach(k=>q[k]=0); let left=Math.min(n,kinds.reduce((a,k)=>a+cap[k],0)), act=kinds.slice();
  if(left>=kinds.length){ kinds.forEach(k=>q[k]=1); left-=kinds.length; act=act.filter(k=>q[k]<cap[k]); }
  while(left>0&&act.length){ const tw=act.reduce((a,k)=>a+(w[k]||1),0), raw=act.map(k=>({k,v:left*(w[k]||1)/tw})); let given=0;
    raw.forEach(r=>{ const g=Math.min(Math.floor(r.v),cap[r.k]-q[r.k]); q[r.k]+=g; given+=g; }); left-=given;
    if(!given){ raw.sort((a,b)=>(b.v%1)-(a.v%1)); for(const r of raw){ if(left<=0) break; if(q[r.k]<cap[r.k]){ q[r.k]++; left--; } } }
    act=act.filter(k=>q[k]<cap[k]); }
  return q;
}
async function ctStartPaper(){
  busy(true);
  try{
    const pool=await ctLoadPool(), us=ctSelUnits(), {on}=ctKindsNow(), prof=ctProfile(pool.filter(x=>!x.extra)), cand=pool.filter(x=>us.has(x.unit)&&on.has(x.kind));
    const kinds=[...on].filter(k=>cand.some(x=>x.kind===k)), cap={}; kinds.forEach(k=>cap[k]=new Set(cand.filter(x=>x.kind===k).map(x=>x.key)).size);
    const q=ctQuota(prof.w,kinds,CTX.n,cap), out=kinds.flatMap(k=>q[k]?ctSpread(cand.filter(x=>x.kind===k),q[k],[k]):[]);   // the same main question that two papers share is asked once (key = sig)
    busy(false);
    if(!out.length){ message(ctT('noqT'),ctT('noq'),`<span class="car">${CAR('sad')}</span>`); return; }
    ctPaper(out.sort((a,b)=>((prof.pos[a.kind]==null?.5:prof.pos[a.kind])-(prof.pos[b.kind]==null?.5:prof.pos[b.kind]))||(a.unit-b.unit)||(a.idx-b.idx)));   // forms in the official order, inside a form the units / lessons in order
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
const CT_PKINDS=['choose','circle','link','write','box','order','bond','clock','fill','chart','words','compare','complete'];   // = the forms of the papers' main questions (choose = options, circle = circle / tick the letter or word, box = letters in boxes, write = blanks, fill = colour)
// what a main question (exam block) asks the child to do: by its answer places (atoms are looked for inside rows / columns too)
function ctPaperKind(b){
  const f={}; const blank=t=>{ if(!/\[\[/.test(t)) return; f[/\[\[[^\]]*:(?:[a-z,]*,)?(?:box|circ)/.test(t)?'box':'write']=1; };
  const walk=a=>{ if(typeof a==='string') return blank(a); if(!a) return; if(a.t==='row'||a.t==='col') return (a.items||[]).forEach(walk);
    if(a.t==='link') f.link=1; else if(a.t==='order') f.order=1; else if(a.t==='bond') f.bond=1; else if(a.t==='clock') f.clock=1; else if(a.t==='fill') f.fill=1;
    else if(a.t==='mcq') f[/letters|words|paint|dots|ul/.test(a.style||'')?'circle':'choose']=1;
    else if(a.t==='text'||a.t==='pins') blank(JSON.stringify(a)); };
  (b.body||[]).forEach(walk); blank(b.text||'');
  return ['link','order','bond','clock','fill','circle','choose','box','write'].find(k=>f[k])||null;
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

/* THE NEW MATH FORMS IN THE PAPER (Ahmed 2026-12-22): the testOnly sets of the math lessons (questions.json, "testOnly":true: number in words, split into ten and ones, compare < > =, bar graph / count compare / pencil length (pictures),
   complete, colour the circles, match the expression) are also main questions of the paper test, English and Arabic math the same. Each item is turned into ONE exam block (the same atoms as the official papers: mcq / bond / fill / link),
   so exam.js draws it in the paper look. They are marked extra:1: the official shape (ctProfile = shares + places) is counted from the official papers only. Only math subjects have such sets. */
const CT_EXTRA_KIND=(s,it)=>{ if(s.type==='bond') return 'bond'; if(s.type==='link') return 'link'; if(s.type==='shade') return 'fill';
  if((it.pics||[]).length) return 'chart'; if((it.options||[]).join('')==='<>='||(it.options||[]).every(o=>/^[<>=]$/.test(o))) return 'compare';
  if(/words|بالكلمات/i.test(s.task||'')) return 'words'; return 'complete'; };
function ctExtraBlocks(s,base){
  const task=s.task||'', its=s.items||[], blk=(text,body,extra)=>({t:'q',text,body,...(extra||{})}), out=[];
  if(s.type==='link'){ const A=its.map(i=>String(i.word)), B=its.map(i=>String(i.text2)), ord=B.map((_,i)=>i);   // the right column in another order (shifted by one)
    const pm=its.length>1?[...ord.slice(1),ord[0]]:ord; out.push({k:'link',key:'link|'+A.join(),b:blk(task,[{t:'link',dir:'h',a:A,b:pm.map(i=>B[i]),pairs:A.map((_,i)=>[i,pm.indexOf(i)])}])}); return out; }
  if(s.type==='shade'){ its.forEach(it=>out.push({k:'fill',key:'fill|'+it.n+it.img,b:blk(task,[{t:'art',art:new URL(it.img,base).href,w:9},{t:'fill',n:it.n,total:s.slots||20,cols:10}])})); return out; }
  if(s.type==='bond'){ its.forEach(it=>{ const [a,b]=it.parts, other=a==null?b:a, v=n=>n==null?`[[${it.whole-other}:box]]`:String(n);
      out.push({k:'bond',key:'bond|'+it.whole+'|'+other,b:blk(task,[{t:'bond',top:String(it.whole),l:v(a),r:v(b)}])}); }); return out; }
  its.forEach(it=>{ if(!it.options) return; const body=[], pics=(it.pics||[]).map(p=>new URL(p,base).href); pics.forEach(p=>body.push({t:'art',art:p,w:15,frame:1}));
    let stemTxt=String(it.noStem?(it.ask||it.stem):it.stem); if(!/[\u0600-\u06FF]/.test(stemTxt)&&/[=<>+\-]/.test(stemTxt)) stemTxt='<span dir="ltr" style="unicode-bidi:bidi-override;direction:ltr;display:inline-block">'+stemTxt+'</span>';   // an equation reads left to right in Arabic math too
    const sayT=(task+(/[.!?؟]$/.test(task)?' ':'. ')+String(it.noStem?(it.ask||it.stem):it.stem)).replace(/_{2,}/g,'⌷').replace(/\s+/g,' ').trim();   // the spoken line = the head + the question itself (the paper's listen button reads it; clips: data/tts-clips.json)
    out.push({k:CT_EXTRA_KIND(s,it),key:'mcq|'+(s.task||'')+'|'+(it.stem||'')+pics.join(),b:blk(task,[...body,{t:'text',text:stemTxt,style:'xbigtxt'},{t:'mcq',opts:it.options,answer:it.answer,labels:'upper',style:/[\u0600-\u06FF]|[a-z]{3,}/i.test(it.options.join(''))?'words':'cells',stack:0}],{say:sayT})}); });
  return out;
}
async function ctExtraPool(official){
  if(!/^math/.test(SUBJECT.id)) return []; const sid=SUBJECT.id, ms=SUBJECT.lessons.filter(l=>!l.hidden&&l.file), res=[], q=ms.slice();
  const st=official[0]||{}, one=async m=>{ try{ const file=m.file.replace(/lesson\.json$/,'questions.json'), d=await get(file), base=new URL(file,location.href).href;
      (d.sets||[]).forEach((s,si)=>{ if(!s.testOnly||s.hidden) return; ctExtraBlocks(s,base).forEach((e,ei)=>res.push({unit:m.unit,kind:e.k,lid:file,part:'x'+si,key:e.key,b:e.b,style:st.style||'',fs:st.fs||null,lang:'',dir:null,sig:1,extra:1})); }); }catch(e){} };
  await Promise.all([0,1,2,3,4,5].map(async()=>{ while(q.length&&SUBJECT&&SUBJECT.id===sid) await one(q.shift()); })); return res;
}
function ctLoadPool(){
  if(CTX.pool&&CTX.poolFor===SUBJECT.id) return Promise.resolve(CTX.pool);
  const sid=SUBJECT.id, files=ctPaperFiles(), cache={};
  return Promise.all(files.map(async r=>{ try{ cache[r.file]=cache[r.file]||get(r.file); const d=await cache[r.file], base=new URL(r.file,location.href).href, out=[];
      (d.pages||[]).forEach((pg,pi)=>{ if(r.pages&&!r.pages.has(pi)) return; let arts=[], last=[]; (pg.blocks||[]).forEach(b=>{ if(b.t==='art'){ arts.push(b); return; } if(b.t==='section'||b.t==='clr'){ if(arts.length) last=arts; arts=[]; return; } if(b.t!=='q') return; const kind=ctPaperKind(b); if(!kind){ if(arts.length) last=arts; arts=[]; return; }
        // THE PICTURES OF A QUESTION (Ahmed 2026-12-22): the papers float their pictures as separate blocks before the question ("in the opposite picture"); a custom paper takes only the questions, so the picture(s) of the question go INSIDE it (the art blocks right before it, else the last ones above that the question points to), each in its own place under the question's line
        const pic=arts.length?arts:(/picture|opposite|you see|الصورة|المقابل|ترى|تراه/i.test(b.text||'')?last:[]); if(arts.length) last=arts; arts=[];
        const bb=pic.length?{...b,body:[...pic.map(a=>({t:'art',art:a.art,w:Math.min(a.w||14,18),frame:a.frame,cls:'xqpic'})),...(b.body||[])]}:b;
        out.push({unit:r.unit,kind,lid:r.file,part:pi,key:r.file.replace(/[^/]*$/,'')+JSON.stringify([b.text,b.body,pic.map(a=>a.art)]),b:ctAbs(bb,base),style:pg.style||'',fs:pg.fs||null,lang:d.lang||'',dir:new URL('.',base).href,sig:1}); }); });
      return out; }catch(e){ return []; } })).then(async a=>{ const pool=a.flat(), off=pool.slice(); pool.push(...await ctExtraPool(off)); pool.forEach((x,i)=>x.idx=i); if(SUBJECT&&SUBJECT.id===sid){ CTX.pool=pool; CTX.poolFor=sid; } return pool; });
}
function ctPaper(items){
  const title=ctT('test'), de=items.every(x=>x.lang==='de'), dirs=[...new Set(items.map(x=>x.dir).filter(Boolean))];
  const pages=items.map((x,i)=>({title:i?'':title,group:i+1,foot:1,style:x.style,fs:x.fs||undefined,blocks:[{...x.b,n:isAr()?num(i+1):String(i+1)}]}));   // one page per main question: openExam (d.pack) packs them onto sheets by what fits
  openExam({id:'ct:paper'},{title,data:{title,ratio:.707,virtual:true,pack:true,packs:dirs,lang:de?'de':undefined,pages}},1);   // packs = the papers' voice packs (English: the man's recorded voice for their own texts)
}
