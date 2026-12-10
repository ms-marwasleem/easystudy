/* CUSTOM TEST / REVIEW — the round «?» button on the map header (Ahmed 2026-12-10, every subject of Easy Study; Easy Words has its own words test).
   The child chooses: how many questions, which units / lessons, the way (Play = the normal question templates, QM in quiz.js; Exam paper = the exam paper
   template, exam.js) and the kinds of questions. NOTHING NEW IS WRITTEN: every question is an existing question of the chosen lessons (questions.json), built by
   the lessons' own loader (qBuildAll in quiz.js).
   Play  : the picked questions run through the quiz engine as ONE virtual lesson (qz.virtual, LESSON.virtual): same templates, same frame, same speakers. No stars, no coins, no
           progress is saved (award() calls ctAward, which only says well done).
   Paper : every picked question is turned into an exam block (CT_PAPER below = ONE converter per question type) and the paper is opened by openExam with the data in memory (ex.data).
   Kinds (CT_GROUP): choose / link / write / order. Teaching pages (explain, story, sound, dialog story, Q&A, drawing, colouring ...) are never part of a test (CT_SKIP).
   A new question type must be added to CT_GROUP (and, to appear on the paper, to CT_PAPER). Look = the shared chips (pill cream wl-chip), THE green pill, theme tokens (css/custom-test.css). */
const CTX={ id:'ct:run', mode:'play', n:10, types:new Set(['choose','link','write','order']), sel:new Set(), loaded:false };
try{ const s=JSON.parse(localStorage.getItem('es.ct')||'null'); if(s){ if(s.mode==='paper') CTX.mode='paper'; if([5,10,15,20].includes(s.n)) CTX.n=s.n; if(Array.isArray(s.types)&&s.types.length) CTX.types=new Set(s.types.filter(t=>['choose','link','write','order'].includes(t))); } }catch(e){}
const ctSave=()=>{ try{ localStorage.setItem('es.ct',JSON.stringify({mode:CTX.mode,n:CTX.n,types:[...CTX.types]})); }catch(e){} };
const CT_KINDS=['choose','link','write','order'];
const CT_GROUP={ choice:'choose', mcq:'choose', pick:'choose', yesno:'choose', bigger:'choose', circle:'choose', match:'choose', letter:'choose', vowel:'choose', check:'choose', count:'choose', position:'choose', ring:'choose', ringword:'choose', mistake:'choose', underline:'choose', line:'choose',
  link:'link',
  type:'write', write:'write', cloze:'write', bond:'write', mwrite:'write', numline:'write', nline:'write', calendar:'write', clock:'write', first:'write', common:'write', build:'write', mad:'write',
  order:'order', arrange:'order', split:'order', puzzle:'order', nlorder:'order' };
const CT_SKIP=new Set(['explain','mxlearn','story','sound','dstory','qa','draw','paint','tap','colour','face','shade','shadebond']);
const ctGroupOf=q=>q.set.type==='count'&&!q.options?'write':(CT_GROUP[q.set.type]||'choose');
const ctT=(ar,en)=>isAr()?ar:en;
const ctShuffle=a=>{ const b=a.slice(); for(let i=b.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [b[i],b[j]]=[b[j],b[i]]; } return b; };

/* ---------- the map button ---------- */
{ const nb=$('#map .navbtns'); if(nb&&!$('.ctbtn',nb)){ const b=el('button','rb ctbtn',ICON.quiz); b.id='ctBtn'; b.setAttribute('aria-label',ctT('اختبار / مراجعة','Test / Review')); b.addEventListener('click',()=>{ hideHint(); blip(600); ctOpen(); }); const after=$('.bookbtn',nb)||$('[data-go="subjects"]',nb); after.after(b); } }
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
  if(!SUBJECT) return; stopVoice(); show('ctest'); CTX.sel=new Set();
  const cur=curLessonOf(SUBJECT.lessons.filter(l=>!l.hidden&&l.file)); if(cur&&ctTree().some(x=>x.ls.some(l=>l.m===cur&&l.open))) CTX.sel.add(cur.id);
  ctDraw();
}
function ctDraw(){
  const ar=isAr(), body=$('#ctBody'), tree=ctTree(); $('#ctTitle').textContent=ctT('اختبار / مراجعة','Test / Review'); body.scrollTop=0;
  const chip=(grp,val,label,on,extra)=>`<button type="button" class="pill cream wl-chip ct-chip${on?' on':''}" data-g="${grp}" data-v="${val}"${extra||''}>${label}</button>`;
  const kindName={ choose:ctT('اختيار','Choose'), link:ctT('توصيل','Match'), write:ctT('كتابة','Write'), order:ctT('ترتيب','Order') };
  body.innerHTML=`<div class="ct-wrap" dir="${ar?'rtl':'ltr'}">
    <section class="ct-grp"><b>${ctT('الطريقة','Way')}</b><div class="ct-chips">${chip('mode','play',ctT('لعب','Play'),CTX.mode==='play')}${chip('mode','paper',ctT('ورقة اختبار','Exam paper'),CTX.mode==='paper')}</div></section>
    <section class="ct-grp"><b>${ctT('عدد الأسئلة','Number of questions')}</b><div class="ct-chips">${[5,10,15,20].map(n=>chip('n',n,num(n),CTX.n===n)).join('')}</div></section>
    <section class="ct-grp"><b>${ctT('نوع الأسئلة','Kinds of questions')}</b><div class="ct-chips">${CT_KINDS.map(k=>chip('kind',k,kindName[k],CTX.types.has(k))).join('')}</div></section>
    <section class="ct-grp"><b>${ctT('الدروس','Lessons')}</b><p class="ct-help">${ctT('اختر الوحدات أو الدروس التي تريد أن تراجعها','Pick the units or lessons you want to practise')}</p>
      <div class="ct-tree">${tree.map(({u,ls})=>`<div class="ct-unit"><button type="button" class="pill yellow wl-chip ct-chip ct-u" data-u="${u.unit}">${u.label?u.label:`${tr('Unit')} ${num(u.unit)}`}</button><div class="ct-chips">${ls.map(({m,open})=>`<button type="button" class="pill cream wl-chip ct-chip ct-l${CTX.sel.has(m.id)?' on':''}" data-l="${m.id}" data-u="${u.unit}"${open?'':' disabled'}><b>${/review|revision|مراجعة/i.test(m.title||'')?'R':num(m.lesson)}</b><span>${mapLabel(m.title||'')}</span></button>`).join('')}</div></div>`).join('')}</div></section>
    <div class="ct-go"><button type="button" class="pill green ct-start"><b>${ctT('ابدأ','Start')}</b><small class="ct-sum"></small></button></div></div>`;
  ctPaint();
}
function ctPaint(){
  const body=$('#ctBody'); $$('.ct-l',body).forEach(b=>b.classList.toggle('on',CTX.sel.has(b.dataset.l)));
  $$('.ct-u',body).forEach(b=>{ const L=$$(`.ct-l:not([disabled])[data-u="${b.dataset.u}"]`,body); b.classList.toggle('on',L.length>0&&L.every(x=>CTX.sel.has(x.dataset.l))); });
  const n=CTX.sel.size, go=$('.ct-start',body); $('.ct-sum',body).textContent=n?(isAr()?`${num(n)} ${n>2&&n<11?'دروس':'درس'}`:`${n} lesson${n>1?'s':''}`):ctT('اختر درسًا','Pick a lesson'); go.disabled=!n||!CTX.types.size;
}
$('#ctBody').addEventListener('click',e=>{
  const c=e.target.closest('.ct-chip'), go=e.target.closest('.ct-start'), body=$('#ctBody');
  if(go){ if(!go.disabled){ blip(600); ctStart(); } return; }
  if(!c||c.disabled) return; blip(600);
  if(c.dataset.g==='mode'){ CTX.mode=c.dataset.v; $$('[data-g="mode"]',body).forEach(x=>x.classList.toggle('on',x===c)); ctSave(); return; }
  if(c.dataset.g==='n'){ CTX.n=+c.dataset.v; $$('[data-g="n"]',body).forEach(x=>x.classList.toggle('on',x===c)); ctSave(); return; }
  if(c.dataset.g==='kind'){ const k=c.dataset.v; if(CTX.types.has(k)&&CTX.types.size>1) CTX.types.delete(k); else CTX.types.add(k); c.classList.toggle('on',CTX.types.has(k)); ctSave(); ctPaint(); return; }
  if(c.classList.contains('ct-u')){ const L=$$(`.ct-l:not([disabled])[data-u="${c.dataset.u}"]`,body), all=L.every(x=>CTX.sel.has(x.dataset.l)); L.forEach(x=>all?CTX.sel.delete(x.dataset.l):CTX.sel.add(x.dataset.l)); ctPaint(); return; }
  if(c.classList.contains('ct-l')){ const id=c.dataset.l; CTX.sel.has(id)?CTX.sel.delete(id):CTX.sel.add(id); ctPaint(); }
});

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
  const ls=ctShuffle(ctTree().flatMap(x=>x.ls).filter(l=>l.open&&CTX.sel.has(l.m.id))).slice(0,10).map(l=>l.m);   // at most 10 lessons are read per test (fast on a phone)
  if(!ls.length) return; busy(true);
  try{
    if(/^math/.test(SUBJECT.id)&&typeof mathNumsLoad==='function') await mathNumsLoad();
    const all=[]; let base=0;
    await Promise.all(ls.map(async(m,i)=>{ const file=m.file.replace(/lesson\.json$/,'questions.json'); try{ const d=await get(file), sets=currSets(d.sets);
      sets.forEach(s=>{ s.grp='ct'+i+'-'+s.type+'-'+(s.page||0)+'-'+(s.ex==null?'':s.ex)+'-'+(s.grp||''); });   // one exercise per set of each lesson (the dots / the header are per exercise)
      const es=qBuildAll(sets,file); es.forEach(q=>{ q._file=file; }); all[i]=es; }catch(e){ all[i]=[]; } }));
    let units=[]; all.forEach(es=>{ const u=ctUnits(es||[]); u.forEach(x=>x.ord+=base); base+=1e5; units.push(...u); });
    units=units.filter(u=>CTX.types.has(u.g));
    let picked;
    if(CTX.mode==='paper'){ const ok=units.filter(u=>CT_PAPER[u.set.type]), blocks=[];
      picked=ctPick(ok,CTX.n,[...CTX.types]).map(u=>({u,b:(()=>{ try{ return ctBlock(u); }catch(e){ return null; } })()})).filter(x=>x.b);
      if(picked.length<CTX.n){ const have=new Set(picked.map(x=>x.u)), more=ctPick(ok.filter(u=>!have.has(u)),CTX.n-picked.length*1,[...CTX.types]).map(u=>({u,b:(()=>{ try{ return ctBlock(u); }catch(e){ return null; } })()})).filter(x=>x.b); picked=picked.concat(more).slice(0,CTX.n); }
    } else picked=ctPick(units,CTX.n,[...CTX.types]);
    busy(false);
    if(!picked.length){ message(ctT('ما فيش أسئلة','No questions'),ctT('لا توجد أسئلة من هذه الأنواع في الدروس المختارة. جرّب دروسًا أو أنواعًا أخرى.','There are no questions of these kinds in the chosen lessons. Try other lessons or kinds.'),`<span class="car">${CAR('sad')}</span>`); return; }
    CTX.mode==='paper'?ctPaper(picked.map(x=>x.b),/(^|\/)german\//.test(picked[0].u.list[0]._file)):ctPlay(picked);
  }catch(e){ busy(false); message('Oops!',ctT('تعذّر تجهيز الاختبار. تحقق من الإنترنت وحاول مرة أخرى.','The test did not load. Check the internet and try again.')); }
}

/* ---------- PLAY: the quiz engine on a virtual lesson ---------- */
function ctPlay(units){
  const entries=units.flatMap(u=>u.list);
  CTX.n_run=units.length; qz.virtual=true; qz.sets=[...new Set(entries.map(q=>q.set))]; qz.all=entries; qz.list=entries; qz.file=entries[0]._file; qz.src='ct'; qz.i=0; qz.busy=false; qz.manual=false;
  LESSON={ id:CTX.id, virtual:1, tabs:['quiz'], tabLabels:{quiz:ctT('اختبار','Test')}, title:ctT('اختبار / مراجعة','Test / Review'), unit:'', lesson:'', scene:'', tool:null, toolN:5, lines:[], vocab:[] };
  stopVoice(); rd.halted=false; rd.hold=false; rd.done={}; player.bufs={}; player.ready=null; show('lesson');
  $('#lessonMeta').textContent=`${SUBJECT.name} · ${tr(COURSE.grade)} · ${tr(COURSE.term)}`; $('#lessonTitle').textContent=LESSON.title; $('#stage').style.setProperty('--scene','none');
  switchTab('quiz'); fitTitle();
}
// award(LESSON.id,...) is called when the last question is done: a test earns nothing, it says well done
function ctAward(id){
  if(id!==CTX.id||!LESSON||!LESSON.virtual) return false;
  qz.busy=false; honk(); setTimeout(()=>{ if(LESSON&&LESSON.virtual) message(tr('Great!'),ctT(`أنهيت ${num(CTX.n_run)} من الأسئلة! اضغط زر الاختبار في الخريطة لتبدأ اختبارًا جديدًا.`,`You finished ${CTX.n_run} questions! Tap the test button on the map to start a new one.`),`<span class="car">${CAR('happy')}</span>`); },450);
  return true;
}

/* ---------- EXAM PAPER: every question type -> one exam block (docs/EXAMS.md atoms) ---------- */
const ctRes=(q,p)=>{ if(!p||/^(https?:|\/|data:)/.test(p)) return p; const d=q._file.slice(0,q._file.lastIndexOf('/')+1); return p.startsWith(d)?p:d+p; };
const ctArt=(src,h)=>({t:'art',art:src,h:h||6});
const ctBl=(a,f)=>`[[${String(a)}${f?':'+f:''}]]`;
const ctLab=()=>isAr()?'none':'upper';   // Arabic papers do not letter the choices (A. B.)
// the hidden places of a "type" / "letter" word (the same rule as qGapWord)
function ctGaps(q){ const lw=q.letters&&q.letters[q.answer]!=null?String(q.letters[q.answer]):''; return q.gaps||(q.missing==null&&[...lw].length>1&&String(q.word).startsWith(lw)?[...lw].map((_,i)=>i):[q.missing||0]); }
const ctWordWith=(w,gaps,mk)=>glyphs(String(w)).map((g,i)=>gaps.includes(i)?mk(g):g).join('');
const CT_PAPER={
  choice(u){ const q=u.list[0]; if(!q.options||q.answer==null) return null; const body=[]; if(q.pic) body.push(ctArt(q.pic,5)); body.push({t:'mcq',opts:q.options,answer:q.answer,labels:'none',style:q.options.every(o=>[...String(o)].length<=2)?'letters':'words'}); return {ask:q.lead||'',body}; },
  mcq(u){ const q=u.list[0]; if(!q.options||q.answer==null) return null; const num_=q.options.every(o=>/^\s*[\d٠-٩]+\s*$/.test(String(o))); return {ask:q.stem||q.ask||'',body:[{t:'mcq',opts:q.options.map(String),answer:q.answer,labels:num_?'none':'upper',style:num_?'big':'words'}]}; },
  pick(u){ const q=u.list[0]; if(!q.pics||q.answer==null) return null; return {ask:q.word||'',body:[{t:'mcq',opts:q.pics.map(p=>({art:p,h:5})),answer:q.answer,labels:ctLab()}]}; },
  yesno(u){ const q=u.list[0], f=q.faces||(q.set&&q.set.faces), body=[]; if(q.pic) body.push(ctArt(q.pic,5)); body.push({t:'mcq',opts:f?['☺','☹']:['✔','✘'],answer:q.answer?0:1,labels:'none',style:'big'}); return {ask:q.word||'',body}; },
  bigger(u){ const q=u.list[0]; if(!q.nums) return null; const t=q.find==='smaller'?Math.min(...q.nums):Math.max(...q.nums); return {body:[{t:'mcq',opts:q.nums.map(String),answer:q.nums.indexOf(t),labels:'none',style:'big'}]}; },
  count(u){ const q=u.list[0]; if(!q.img||q.n==null) return null; const body=[ctArt(q.img,5)]; if(q.options) body.push({t:'mcq',opts:q.options.map(String),answer:q.options.map(Number).indexOf(+q.n),labels:'none',style:'big'}); else body.push({t:'text',text:ctBl(q.n,'box')}); return {body}; },
  letter(u){ const q=u.list[0]; if(!q.letters||q.answer==null||!q.word) return null; const body=[]; if(q.pic) body.push(ctArt(q.pic,5)); body.push({t:'text',text:ctWordWith(q.word,ctGaps(q),()=>'＿'),style:'xbigtxt'},{t:'mcq',opts:q.letters,answer:q.answer,labels:'none',style:'letters'}); return {body}; },
  vowel(u){ const q=u.list[0], ch=q.choices||(q.set&&q.set.choices); if(!ch||!q.pic||q.answer==null||ch.indexOf(q.answer)<0) return null; return {body:[ctArt(q.pic,5),{t:'mcq',opts:ch,answer:ch.indexOf(q.answer),labels:'none',style:'letters'}]}; },
  check(u){ const q=u.list[0]; if(!q.words||!q.ok) return null; return {body:[{t:'mcq',opts:q.words,answer:q.ok,labels:ctLab(),stack:true}]}; },
  type(u){ const q=u.list[0]; if(!q.word) return null; const body=[]; if(q.pic) body.push(ctArt(q.pic,5)); body.push({t:'text',text:ctWordWith(q.word,ctGaps(q),g=>ctBl(g,'box')),style:'xbigtxt'}); return {body,listen:!q.pic}; },
  write(u){ const q=u.list[0]; if(!q.word) return null; const body=[]; if(q.pic) body.push(ctArt(q.pic,5)); if(q.chips&&q.chips.length) body.push({t:'text',text:'( '+q.chips.join(' - ')+' )',style:'xbigtxt'}); body.push({t:'text',text:ctBl(q.word,'wide')}); return {body,listen:!q.pic}; },
  arrange(u){ const q=u.list[0]; if(!q.word||!q.scr) return null; const body=[]; if(q.pic) body.push(ctArt(q.pic,5)); body.push({t:'text',text:'( '+String(q.scr).split('').join(' - ')+' )',style:'xbigtxt'},{t:'text',text:ctBl(q.word,'wide')}); return {body}; },
  cloze(u){ const q=u.list[0]; if(!q.text) return null; const body=[]; if(q.bank&&q.bank.length) body.push({t:'text',text:'( '+q.bank.join(' - ')+' )',style:'xbigtxt'}); body.push({t:'text',text:String(q.text).replace(/\n/g,'<br>')}); return {body}; },
  bond(u){ const q=u.list[0]; if(q.whole==null||!q.parts||q.parts.length<2) return null; const [a,b]=q.parts; if(a==null&&b==null) return null; return {body:[{t:'bond',top:String(q.whole),l:a==null?ctBl(q.whole-b,'box'):String(a),r:b==null?ctBl(q.whole-a,'box'):String(b)}]}; },
  mwrite(u){ const q=u.list[0]; if(!q.word) return null; const w=String(q.word), alt=w.replace(/\s+/g,''), body=[]; if(q.pics&&q.pics[0]) body.push(ctArt(q.pics[0],5)); body.push({t:'text',text:ctBl(w===alt?w:w+'|'+alt,'wide')}); return {ask:[q.ask,q.lead].filter(Boolean).join(' '),body}; },
  order(u){ const q=u.list[0]; if(!q.chunks||q.chunks.length<2) return null; let w=ctShuffle(q.chunks); for(let k=0;k<6&&w.join('\u0001')===q.chunks.join('\u0001');k++) w=ctShuffle(q.chunks); const body=[]; if(q.img) body.push(ctArt(ctRes(q,q.img),5)); body.push({t:'order',words:w,answer:q.chunks.join(' '),end:q.end==null?'.':q.end}); return {body}; },
  link(u){ const s=u.set, its=u.list.map(q=>s.items[q.k]).filter(Boolean); if(its.length<2) return null;
    const A=its.map(it=>it.wpicSrc?{art:it.wpicSrc,w:6}:String(it.word)), B=its.map(it=>it.text2?String(it.text2):it.picSrc?{art:it.picSrc,w:6}:null); if(B.some(x=>!x)) return null;
    let perm=its.map((_,i)=>i); for(let k=0;k<8;k++){ perm=ctShuffle(perm); if(perm.some((p,i)=>p!==i)) break; }
    return {body:[{t:'link',dir:'v',a:A,b:perm.map(i=>B[i]),pairs:its.map((_,i)=>[i,perm.indexOf(i)])}]}; },
  circle(u){ return ctBoard(u); }, match(u){ return ctBoard(u); }
};
function ctBoard(u){ const s=u.set, its=s.items, opts=its.map(it=>it.picSrc?{art:it.picSrc,h:4.5}:it.word?String(it.word):null); if(its.length<2||opts.some(o=>!o)) return null;
  const ans=its.map((it,i)=>it.answer?i:-1).filter(i=>i>=0); if(!ans.length) return null;
  return {ask:s.center?`( ${s.center} )`:'',body:[{t:'mcq',opts,answer:ans,labels:ctLab(),cols:Math.min(its.length,4)}]}; }
// one exam block: the exercise's own header text + the question's own words, the picture, the answer place
function ctBlock(u){
  const f=CT_PAPER[u.set.type]; if(!f) return null; const b=f(u); if(!b||!b.body||!b.body.length) return null; const q=u.list[0], s=u.set;
  let audio=null; const ak=q.askAudio&&!Array.isArray(q.askAudio)?ctRes(q,q.askAudio):null;
  if(ak) audio=ak; else if((qListenQ(q)||b.listen)&&typeof q.audio==='string') audio=q.audio; else { const t=Array.isArray(s.taskSrc)?s.taskSrc[0]:s.taskSrc; if(t) audio=t; }
  return {t:'q',text:[s.task,b.ask].filter(Boolean).join(' '),audio,body:b.body};
}
function ctPaper(blocks,de){
  const arabicBar=isAr(), title=ctT('اختبار / مراجعة','Test / Review');
  const pages=blocks.map((b,i)=>({title:i?'':title+' · '+SUBJECT.name,group:i+1,foot:1,style:arabicBar?'bar':'',blocks:[{...b,n:isAr()?num(i+1):String(i+1)}]}));   // one page per question: openExam (d.pack) packs them onto sheets by what fits
  openExam({id:'ct:paper'},{title,data:{title,ratio:.707,virtual:true,pack:true,lang:de?'de':undefined,pages}},1);
}
