/* ADMIN DASHBOARD (Marwa 2026-11-05, docs/coins-and-admin.md). Edits ONE settings object (same shape as data/settings.json):
   coins (on/off, prices, share types), access.free (the free policy for a new child), items (state + price per subject / unit / lesson).
   Settings are read from and saved to the server only (GET/PUT api/admin/settings); no device copy.
   Accounts + stats read this device (es.account, es.kids, es.wallet.*) until the server API exists (GET /api/admin/accounts, /stats). */
// ONE dashboard for both apps (2026-11-21): admin.html opens on Easy Study, admin.html?app=words on Easy Words (window.ADMIN_WORDS, set in admin.html before this file).
// Every call to the server carries ?app=words on the Easy Words side; the users are the same people in both.
const AQ=p=>window.ADMIN_WORDS?p+(p.includes('?')?'&':'?')+'app=words':p;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const get=u=>fetch(u,{cache:'no-store'}).then(r=>{ if(!r.ok) throw new Error(u); return r.json(); });
const lsGet=(k,d)=>{ try{ const v=JSON.parse(localStorage.getItem(k)||'null'); return v==null?d:v; }catch(e){ return d; } };
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ar=n=>String(n);   // English digits everywhere in the dashboard
let LOCKED=false, S=null, FILE=null, COURSE=null, GRADES=[], dirty=false;
const toast=t=>{ const o=$('#toast'); o.textContent=t; o.hidden=false; clearTimeout(toast.t); toast.t=setTimeout(()=>o.hidden=true,/^ما اتحفظش/.test(t)?6000:1800); };
/* autosave: every change is saved about a second later (no save button); the server copy is read back to be sure */
let saveT=null, saving=false, saveAgain=false;
const stat=(t,bad)=>{ const o=$('#saveSt'); if(o){ o.textContent=t; o.className=bad?'bad':''; } };
const mark=()=>{ dirty=true; stat('جارٍ الحفظ…'); clearTimeout(saveT); saveT=setTimeout(doSave,700); };

async function boot(){
  FILE=await get(window.ADMIN_WORDS?'data/words/settings.json':'data/settings.json').catch(()=>({coins:{},access:{free:{mode:'first',count:1}},items:{}}));
  const API=FILE.api||'/api'; S={api:API};
  const live=await api('/admin/settings');   // THE real settings, kept on the server; nothing is kept on this device
  LOCKED=!(live&&live.coins);
  S=LOCKED?JSON.parse(JSON.stringify(FILE)):live; S.api=API;
  if(LOCKED) stat('الحفظ متوقف',1);
  S.coins=S.coins||{}; S.access=S.access||{}; S.access.free=S.access.free||{}; S.items=S.items||{};
  const F=S.access.free; F.mode='first'; delete F.perSubject; if(F.count==null||F.count>5) F.count=1; F.per=F.per||{}; F.list=F.list||[];   // free = first lessons of unit 1 per subject
  S.coins.referral=S.coins.referral||{on:false,coins:15}; if(S.coins.shareCoins==null) S.coins.shareCoins=1; if(!S.coins.dailyCap||S.coins.dailyCap>20) S.coins.dailyCap=20; if(!S.coins.lessonCost) S.coins.lessonCost=3;
  S.subs=S.subs||{}; S.subs.prices=S.subs.prices||{}; S.currOff=S.currOff||{}; S.schoolPerm=S.schoolPerm||{}; S.terms=S.terms||{}; S.promos=S.promos||[]; if(S.promoOn==null) S.promoOn=true;
  Object.keys(S.items).forEach(k=>{ if(isT2Item(k)) return; if(S.items[k].st!=='soon') delete S.items[k]; else S.items[k]={st:'soon'}; });   // old open/locked/price options removed: only "soon" is kept (Term 1; Term 2 items keep open / soon / locked)
  if(typeof aoDraw==='function') aoDraw();   // 2026-12-18: admin-notice options drawn as soon as the saved settings are here (a later draw step failing must not leave the defaults showing)
  COURSE=await get('data/course.json');
    COURSE.subjects=COURSE.subjects.filter(s=>!s.hidden);   // hidden:true in data/course.json = subject switched off for now (German, Science); remove the flag to restore
  const CJ=await get('data/curriculum.json').catch(()=>({grades:[],types:[]})); GRADES=CJ.grades.filter(g=>g.open!==false); CTYPES=CJ.types||[]; window.CSCH=CJ.schools||[];
  await Promise.all(COURSE.subjects.filter(s=>s.file).map(async s=>{ const d=await get(s.file).catch(()=>null); if(!d) return;
    s.units=d.units||[]; s.lessons=(d.lessons||[]).map(l=>({...l,id:`${s.id}-${l.folder}`,built:!!l.title})); }));
  if(window.ADMIN_WORDS){   // EASY WORDS dashboard: only the subjects that have words, only the lessons that have a words tab, "built" = open in data/words/words.json
    const W=await get('data/words/words.json').catch(()=>({})), WS=['arabic','en-ol','en-al'];
    COURSE.subjects=COURSE.subjects.filter(s=>WS.includes(s.id));
    COURSE.subjects.forEach(s=>{ s.lessons=(s.lessons||[]).filter(l=>!(l.tabs&&!l.tabs.includes('words'))&&!/^(test|تقييم|اختبار)/i.test(l.title||l.planned||''))
      .map(l=>({...l,built:!!l.built&&!(W.skip||[]).includes(l.id)&&!!(W.all||(W.open||[]).includes(l.id))}));
      if(s.id==='arabic') s.lessons=s.lessons.filter(l=>l.unit<=4);   // no النحو / final assessments in Easy Words (they have no words)
      s.units=(s.units||[]).filter(u=>s.lessons.some(l=>l.unit===u.unit)); });
  }
  $('#where').textContent=LOCKED?'مش قادرين نجيب الإعدادات الحالية دلوقتي، فالحفظ متوقف عشان ما يتمسحش حاجة. اتأكدي من الإنترنت ومن كلمة السر (زرار «كلمة السر») وافتحي الصفحة تاني.':'';
  await t2Load(); puInit(); drawSettings(); drawTree(); drawPromos(); drawUsers(); drawStats(); drawReports(); if(typeof aoDraw==='function') aoDraw();
  if(S.api){ const [ac,st]=await Promise.all([api('/admin/accounts'),api('/admin/stats')]); if(ac&&ac.accounts){ SRV.accounts=ac.accounts; drawUsers(); loadSubs(); } if(st&&st.hist){ SRV.stats=st; drawStats(); }
    if(st&&st.promoUses){ SRV.promoUses=st.promoUses; drawPromos(); }
    apState(); loadReports(); loadTrack().then(()=>drawUsers());
    if(!ac&&!LOCKED) $('#where').textContent='المستخدمين والإحصائيات مش ظاهرين دلوقتي. اتأكدي من الإنترنت وكلمة السر.'+admErr(); }
}


/* ---------- settings page ---------- */
let CTYPES=[];
const NUMS=[];   // credits are gone (Ahmed 2026-12-07): no price / reward / daily-cap fields
const TERMS_ALL=[['t1','الترم الأول'],['t2','الترم الثاني']], TERMS=TERMS_ALL.filter(x=>x[0]==='t1');   // جدول المستخدمين: الترم الأول بس
const PRICE_TERMS=window.ADMIN_WORDS?TERMS:TERMS_ALL;   // الأسعار: الترمين (Ahmed 2027-01-01). الترم التاني في Easy Study بس، وتطبيق /t2 بيقرا p1:t2 و p1:t2m
function drawSettings(){ $('#u-grade').innerHTML=GRADES.map(g=>`<option value="${esc(g.id)}">${esc(g.ar)}</option>`).join('');
  const C=S.coins, B=S.subs;
  $('#c-enabled').checked=!!C.enabled; $('#c-parentGate').checked=C.parentGate!==false;
  NUMS.forEach(k=>$('#c-'+k).value=C[k]!=null?C[k]:'');
  $('#c-wa').value=S.whatsapp||''; $('#c-email').value=S.adminEmail||''; $('#s-name').value=B.name||''; $('#s-link').value=B.link||'';
  $('#c-shareText').value=C.shareText||''; $('#c-shareUrl').value=C.shareUrl||'';
  $('#s-on').checked=!!B.on; $('#p-on').checked=S.promoOn!==false;
  $('#f-count').value=S.access.free.count; drawPrices(); drawFreePer(); drawCurr(); drawSchools(); drawTerms(); drawDevices(); drawWa();
}
// curricula on/off (S.currOff[id]=true = closed in the signup / student step)
function drawCurr(){ const box=$('#curr-on'); box.innerHTML=CTYPES.map(t=>`<div class="row" data-t="${t.id}"><b class="nm">${esc(t.id==='private'?'لغات':t.ar)}</b><label class="sw"><input type="checkbox"${S.currOff[t.id]?'':' checked'}><span></span> متاح</label></div>`).join('');
  $$('.row',box).forEach(r=>$('input',r).addEventListener('change',e=>{ if(e.target.checked) delete S.currOff[r.dataset.t]; else S.currOff[r.dataset.t]=true; mark(); })); }
// schools: "needs permission" or "open" (S.schoolPerm[id] = true | false; nothing saved = the school's own default in data/curriculum.json)
const schoolPerm=id=>{ if(S.schoolPerm&&S.schoolPerm[id]!=null) return !!S.schoolPerm[id]; const c=(window.CSCH||[]).find(x=>x.id===id); return !!(c&&c.perm); };
const schoolName=id=>((window.CSCH||[]).find(x=>x.id===id)||{}).ar||id||'';
function drawSchools(){ const box=$('#school-perm'); if(!box) return; const L=window.CSCH||[];
  box.innerHTML=L.length?`<div class="utwrap"><table class="utbl sctbl"><thead><tr><th>المدرسة</th><th>محتاجة سماح</th></tr></thead><tbody>`+L.map(c=>`<tr data-sc="${esc(c.id)}"><td><b>${esc(c.ar)}</b></td><td><label class="sw"><input type="checkbox"${schoolPerm(c.id)?' checked':''}><span></span></label></td></tr>`).join('')+`</tbody></table></div>`:'<p class="empty">مفيش مدارس.</p>';
  $$('tr[data-sc]',box).forEach(r=>$('input',r).addEventListener('change',e=>{ S.schoolPerm[r.dataset.sc]=e.target.checked; mark(); drawUsers(); })); }
// terms (Ahmed 2026-12-23): S.terms = {t2:{enabled}, active:'t1'|'t2'}; the apps read it as settings.terms (js/terms.js); nothing saved = data/terms.json
function drawTerms(){ const box=$('#term-set'); if(!box) return; const T=S.terms=S.terms||{}, on=!!(T.t2&&T.t2.enabled), act=T.active==='t2'?'t2':'t1';
  box.innerHTML=`<div class="utwrap"><table class="utbl sctbl"><tbody><tr><td><b>تفعيل الترم التاني</b></td><td><label class="sw"><input type="checkbox" id="t2on"${on?' checked':''}><span></span></label></td></tr><tr><td><b>الترم الافتراضي للطلاب الجدد</b></td><td><select id="tact" class="u-in"><option value="t1"${act==='t1'?' selected':''}>الترم الأول</option><option value="t2"${act==='t2'?' selected':''}>الترم التاني</option></select></td></tr></tbody></table></div>`;
  $('#t2on',box).addEventListener('change',e=>{ T.t2=T.t2||{}; T.t2.enabled=e.target.checked; mark(); });
  $('#tact',box).addEventListener('change',e=>{ T.active=e.target.value; mark(); }); }
function drawPrices(){ const P=S.subs.prices, box=$('#prices'), rows=[];
  GRADES.forEach(g=>PRICE_TERMS.flatMap(([t,tn])=>[[t,tn],[t+'m',t==='t1'?'اشتراك شهري (30 يوم)':tn+' شهري (30 يوم)']]).forEach(([t,tn])=>{ const k=g.id+':'+t, p=P[k]||{}, fin=p.discOn&&+p.disc>0?+p.disc:(+p.price||0);
    rows.push(`<div class="row prc" data-k="${k}"><b class="nm">${esc(g.ar)} — ${tn}</b>
      <label>السعر <input type="number" min="0" data-f="price" value="${p.price!=null?p.price:''}" placeholder="500"></label>
      <label class="sw"><input type="checkbox" data-f="discOn"${p.discOn?' checked':''}><span></span> خصم</label>
      <label>بعد الخصم <input type="number" min="0" data-f="disc" value="${p.disc!=null?p.disc:''}" placeholder="300"${p.discOn?'':' disabled'}></label>
      <em class="fin">${fin?'يدفع '+ar(fin)+' جنيه':'—'}</em></div>`); }));
  box.innerHTML=rows.join('')||'<p class="empty">مفيش سنوات دراسية.</p>';
  $$('.prc',box).forEach(r=>{ const k=r.dataset.k; $$('[data-f]',r).forEach(i=>i.addEventListener(i.type==='checkbox'?'change':'input',()=>{ const f=i.dataset.f, p=P[k]=P[k]||{};
    p[f]=f==='discOn'?i.checked:(i.value===''?undefined:+i.value); mark(); if(f==='discOn'){ drawPrices(); return; }
    const q=P[k], fin=q.discOn&&+q.disc>0?+q.disc:(+q.price||0); $('.fin',r).textContent=fin?'يدفع '+ar(fin)+' جنيه':'—'; })); });
}
function drawFreePer(){ const per=S.access.free.per;
  $('#free-per').innerHTML=COURSE.subjects.filter(s=>s.lessons).map(s=>`<div class="row frp" data-s="${s.id}"><b class="nm">${esc(s.name)}</b><input type="number" min="0" value="${per[s.id]!=null?per[s.id]:''}" placeholder="${S.access.free.count}" aria-label="${esc(s.name)}"></div>`).join('');
  $$('#free-per .frp').forEach(r=>$('input',r).addEventListener('input',e=>{ const v=e.target.value; if(v==='') delete per[r.dataset.s]; else per[r.dataset.s]=+v; mark(); })); }
$('#c-enabled').addEventListener('change',e=>{ S.coins.enabled=e.target.checked; mark(); });
$('#c-parentGate').addEventListener('change',e=>{ S.coins.parentGate=e.target.checked; mark(); });
$('#s-on').addEventListener('change',e=>{ S.subs.on=e.target.checked; mark(); });
$('#p-on').addEventListener('change',e=>{ S.promoOn=e.target.checked; mark(); });
NUMS.forEach(k=>$('#c-'+k).addEventListener('input',e=>{ S.coins[k]=+e.target.value||0; mark(); }));
$('#c-wa').addEventListener('input',e=>{ S.whatsapp=e.target.value.trim(); mark(); });
$('#c-email').addEventListener('input',e=>{ S.adminEmail=e.target.value.trim(); mark(); });
$('#s-name').addEventListener('input',e=>{ S.subs.name=e.target.value; mark(); });
$('#s-link').addEventListener('input',e=>{ S.subs.link=e.target.value.trim(); mark(); });
// devices limit of Term 2, per STUDENT (Ahmed 2027-01-01): S.devices = {on, max, removals (per 30 days), minutes (code life), one (one device at a time per subscribed student)}; a missing key = DEV_DEF. Read by Term 2's own Worker.
const DEV_DEF={on:true,max:3,removals:2,minutes:10,one:true};
const devVal=k=>{ const v=(S.devices||{})[k]; return v==null||v===''?DEV_DEF[k]:v; };
function drawDevices(){ const box=$('#dev-set'); if(!box) return;
  const sw=(k,t)=>`<tr><td><b>${t}</b></td><td><label class="sw"><input type="checkbox" data-v="${k}"${devVal(k)?' checked':''}><span></span></label></td></tr>`;
  const num=(k,t,a,b)=>`<tr><td><b>${t}</b></td><td><input type="number" class="u-in" data-v="${k}" min="${a}" max="${b}" value="${devVal(k)}"></td></tr>`;
  box.innerHTML=`<div class="utwrap"><table class="utbl sctbl"><tbody>${sw('on','تشغيل حد الأجهزة')}${num('max','أقصى عدد أجهزة للطالب',1,20)}${num('removals','مرات حذف جهاز للطالب كل 30 يوم',0,50)}${num('minutes','مدة كود إضافة جهاز (بالدقايق)',1,60)}${sw('one','جهاز واحد في نفس الوقت للطالب المشترك')}</tbody></table></div>`;
  $$('[data-v]',box).forEach(i=>i.addEventListener('change',()=>{ const k=i.dataset.v; let v=i.checked;
    if(i.type==='number'){ v=Math.round(+i.value); if(i.value===''||!(v>=+i.min&&v<=+i.max)) v=Math.min(+i.max,Math.max(+i.min,i.value===''?DEV_DEF[k]:v||0)); i.value=v; }
    S.devices={...(S.devices||{}),[k]:v}; mark(); })); }
if(window.ADMIN_WORDS) $('#dev-card').remove();   // Term 2 is in Easy Study only
/* WhatsApp texts (2026-12-10): S.waTexts {perm,invite,school}; empty/missing = the app's own default (WA_DEF in js/coins.js, copied here) */
const WA_FIELDS=[['perm','طلب السماح من المدرسة','برجاء السماح لى باستخدام المدرسة على {app} :\n{link}','{app} اسم التطبيق · {link} لينك التطبيق · {school} اسم المدرسة'],
 ['invite','دعوة مدرسة','اشتركوا لنا في التطبيق ده عشان الأولاد تستفيد\n{link}','{link} لينك التطبيق'],
 ['school','طلب إضافة مدرسة (بيوصل لواتساب الإدارة)','طلب إضافة مدرسة لتطبيق easy study\n\nاسم المدرسة: {school}\nاسم المسؤول: {who}\nوظيفة المسؤول: {job}\nرقم المسؤول: {tel}','{school} اسم المدرسة · {who} اسم المسؤول · {job} الوظيفة · {tel} الرقم']];
function drawWa(){ const box=$('#wa-list'); if(!box) return; S.waTexts=S.waTexts||{};
  box.innerHTML=WA_FIELDS.map(([k,t,d,h])=>`<label class="wide">${esc(t)} <small dir="auto">(${esc(h)})</small><textarea rows="${k==='school'?6:3}" data-wa="${k}">${esc(S.waTexts[k]!=null&&S.waTexts[k]!==''?S.waTexts[k]:d)}</textarea><button type="button" class="ghost" data-war="${k}">الرجوع للأصلي</button></label>`).join('');
  $$('[data-wa]',box).forEach(x=>x.addEventListener('input',()=>{ const d=WA_FIELDS.find(f=>f[0]===x.dataset.wa)[2]; if(x.value.trim()===''||x.value===d) delete S.waTexts[x.dataset.wa]; else S.waTexts[x.dataset.wa]=x.value; mark(); }));
  $$('[data-war]',box).forEach(b=>b.addEventListener('click',()=>{ delete S.waTexts[b.dataset.war]; mark(); drawWa(); })); }
$('#c-shareText').addEventListener('input',e=>{ S.coins.shareText=e.target.value; mark(); });
$('#c-shareUrl').addEventListener('input',e=>{ S.coins.shareUrl=e.target.value; mark(); });
$('#f-count').addEventListener('input',e=>{ S.access.free.count=+e.target.value||0; mark(); drawFreePer(); });

/* ---------- lessons page: tree subject > unit > lesson, multi-select, open | soon ----------
   Default: a built lesson is open, an unbuilt one is "soon". Only "soon" is stored (S.items[id]={st:'soon'}); open = no entry. */
const SEL=new Set(), OPEN=new Set();   // OPEN = expanded subject/unit ids (collapsed by default)
const kidsOf=s=>(s.units||[]).map(u=>({u,ls:(s.lessons||[]).filter(l=>l.unit===u.unit&&!l.hidden)}));
function lessonOpen(l){ return l.built&&!(S.items['l:'+l.id]||{}).st; }
function stOf(kind,s,u,ls,l){
  if(s.t2) return t2State(kind,s,u,ls,l);
  if(kind==='les') return lessonOpen(l)?'open':'soon';
  const own=(S.items[kind==='subj'?'s:'+s.id:`u:${s.id}:${u.unit}`]||{}).st==='soon';
  const L=kind==='subj'?(s.lessons||[]).filter(x=>!x.hidden):ls, n=L.filter(lessonOpen).length;
  if(own||!n) return 'soon'; return n===L.length?'open':'mixed'; }
const STLBL={open:'مفتوح',soon:'قريبًا',mixed:'مختلط',locked:'مقفول',auto:'تلقائي'};
function row(cls,id,name,built,st,par){ return `<div class="it ${cls}" data-id="${id}"${par?` data-par="${par}"`:''}><input type="checkbox" class="sel"${SEL.has(id)?' checked':''} aria-label="تعليم">${cls==='les'?'':'<b class="car">◂</b>'}<i class="dot${built?' b':''}"></i><span class="nm" title="${esc(name)}">${esc(name)}</span><span class="stb ${st}">${STLBL[st]}</span></div>`; }
// the subjects of one curriculum: its type's list (+ English AL for the experimental one); لغات = the base book of every private school + the school's own subjects
function currSubjects(id){ const ty=CTYPES.find(c=>c.id===id)||{}; if(id!=='private'&&ty.subjects) return ty.subjects.concat(id==='tajribi'?['en-al']:[]);
  const out=[]; (window.CSCH||[]).forEach(sc=>{ const b=CTYPES.find(c=>c.id===sc.base)||{}; out.push(...(b.subjects||[]),...(sc.subjects||[])); }); return out; }
function drawTree(){
  const SUBJ=treeSubjects(), sel=$('#l-subj'), cur=sel.value; sel.innerHTML='<option value="">كل المواد</option>'+(window.ADMIN_WORDS?`<optgroup label="حسب المنهج">${(CTYPES||[]).map(c=>`<option value="c:${c.id}">${esc(c.id==='private'?'لغات':c.ar||c.id)}</option>`).join('')}</optgroup>`:'')+SUBJ.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join(''); sel.value=cur;
  const inSel=s=>!sel.value||s.id===sel.value||(sel.value.startsWith('c:')&&currSubjects(sel.value.slice(2)).includes(s.id));   // a curriculum (عام / تجريبي) shows its subjects
  $('#tree').innerHTML=SUBJ.filter(inSel).map(s=>{
    let h=row('subj','s:'+s.id,s.name,s.t2?s.lessons.some(l=>l.built):!!s.lessons,s.lessons?stOf('subj',s):'soon');
    kidsOf(s).forEach(({u,ls})=>{ h+=row('unit',`u:${s.id}:${u.unit}`,u.label||`الوحدة ${ar(u.unit)}`,ls.some(l=>l.built),stOf('unit',s,u,ls),'s:'+s.id);
      ls.forEach(l=>h+=row('les','l:'+l.id,`${ar(l.lesson)}. ${l.title||l.planned||'—'}`,l.built,stOf('les',s,u,ls,l),`u:${s.id}:${u.unit}`)); });
    return h; }).join('')||t2Empty();
  $$('#tree .it').forEach(r=>$('.sel',r).addEventListener('change',e=>{ const id=r.dataset.id, on=e.target.checked, rows=$$('#tree .it'), i=rows.indexOf(r), cls=r.classList.contains('subj')?'subj':r.classList.contains('unit')?'unit':'les';
    const set=(x,v)=>{ v?SEL.add(x.dataset.id):SEL.delete(x.dataset.id); $('.sel',x).checked=v; }; set(r,on);
    if(cls!=='les') for(let k=i+1;k<rows.length;k++){ const c=rows[k].classList; if(c.contains('subj')||(cls==='unit'&&c.contains('unit'))) break; set(rows[k],on); }
    bulkInfo(); }));
  $$('#tree .it:not(.les)').forEach(r=>r.addEventListener('click',e=>{ if(e.target.closest('.sel')) return; const id=r.dataset.id; OPEN.has(id)?OPEN.delete(id):OPEN.add(id); applyOpen(); }));
  applyOpen(); bulkInfo();
}
function applyOpen(){   // a unit shows only when its subject is open, a lesson only when its unit and subject are open
  $$('#tree .it').forEach(r=>{ const p=r.dataset.par; let hide=false;
    if(p){ hide=!OPEN.has(p); if(!hide&&r.classList.contains('les')) hide=!OPEN.has('s:'+p.split(':')[1]); }
    r.classList.toggle('cl',hide); r.classList.toggle('xo',OPEN.has(r.dataset.id)); }); }
function bulkInfo(){ const n=SEL.size; $('#bulk-n').textContent=n?'معلّم '+ar(n):'مفيش حاجة معلّمة'; $$('#bulk button').forEach(b=>b.disabled=!n); }
$$('#bulk button').forEach(b=>b.addEventListener('click',()=>{ const st=b.dataset.st; if(LTERM==='t2') return t2Bulk(st);
  SEL.forEach(id=>{ if(st==='soon') S.items[id]={st:'soon'}; else delete S.items[id]; });
  SEL.clear(); mark(); drawTree(); toast(st==='soon'?'اتحطت "قريبًا"':st==='open'?'اتفتحت (اللي جاهز بس)':'اتلغى التعليم'); }));
$('#l-subj').addEventListener('change',drawTree);

/* ---------- lessons page, Term 2 (Ahmed 2027-01-01): open | soon | locked | automatic ----------
   The lesson list is Term 2's own (t2/course.json, written by its build); nothing is copied here. Its ids are the ones the /t2 app reads in settings.items:
   s:t2-<subject>, u:t2-<subject>:<unit>, l:t2-<subject>-<lesson>. Rule (same as /t2 access.ts): lesson wins over unit, unit over subject; a lesson with no content (a unit test: no unit.exam) is always "soon";
   no entry = automatic (free trial / share / subscription decide). Term 1 items are never touched here. */
let LTERM='t1', T2SUBJ=[];
const isT2Item=k=>/^[sul]:t2-/.test(k);
async function t2Load(){ if(window.ADMIN_WORDS) return;   // Term 2 is in Easy Study only
  const c=await get('t2/course.json').catch(()=>null), list=(c&&Array.isArray(c.subjects)&&c.subjects)||[];
  T2SUBJ=list.map(s=>{ const id='t2-'+s.id, units=s.units||[]; return {id,t2:true,name:s.arabic||(s.tag?`${s.name} ${s.tag}`:s.name),units:units.map(u=>({unit:u.id,label:u.name})),
    lessons:units.flatMap(u=>(u.lessons||[]).map((l,i)=>({id:`${id}-${l.id}`,unit:u.id,lesson:i+1,title:l.name,built:!!(l.kind==='test'?u.exam:l.file)})))}; }); }
const treeSubjects=()=>LTERM==='t2'?T2SUBJ:COURSE.subjects;
const t2Empty=()=>LTERM==='t2'?'<p class="empty">دروس الترم التاني هتظهر هنا بعد نشر نسخة الترم التاني الجديدة.</p>':'';
const t2Say=k=>(S.items[k]||{}).st;
function t2LessonState(s,l){ return !l.built?'soon':t2Say('l:'+l.id)||t2Say(`u:${s.id}:${l.unit}`)||t2Say('s:'+s.id)||'auto'; }
function t2State(kind,s,u,ls,l){ if(kind==='les') return t2LessonState(s,l);
  const L=(kind==='subj'?s.lessons:ls).filter(x=>x.built), got=new Set(L.map(x=>t2LessonState(s,x)));   // lessons with no content yet do not count
  return got.size===1?[...got][0]:got.size?'mixed':'soon'; }
function t2Bulk(st){ if(st) SEL.forEach(id=>{ if(st==='auto') delete S.items[id]; else S.items[id]={st}; });
  SEL.clear(); if(st) mark(); drawTree(); toast({open:'اتفتحت للكل (اللي جاهز بس)',soon:'اتحطت "قريبًا"',locked:'اتقفلت',auto:'رجعت تلقائي'}[st]||'اتلغى التعليم'); }
function lessonsTerm(t){ LTERM=t; SEL.clear(); $('#l-subj').value=''; $$('#p-lessons [data-term]').forEach(x=>x.hidden=x.dataset.term!==t); drawTree(); }
if(window.ADMIN_WORDS) $('#l-term').hidden=true;
$('#l-term').addEventListener('change',e=>lessonsTerm(e.target.value));

/* ---------- promo codes (Marwa 2026-11-05): S.promos = [{code, what, target, uses, max, until, on, note}] — js/coins.js PROMO CODES ---------- */
const WHAT=[['lesson','درس واحد'],['any','أي درس يختاره المستخدم'],['unit','وحدة كاملة'],['subject','مادة كاملة']];   // 'percent' (discount) is its own code TYPE, chosen in "نوع الكود"
const promoNorm=c=>String(c||'').toUpperCase().replace(/[\s\-_]/g,'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const newCode=()=>{ const a='ABCDEFGHJKMNPQRSTUVWXYZ23456789', b=crypto.getRandomValues(new Uint8Array(8)); return [...b].map(x=>a[x%a.length]).join(''); };
function targets(what,cur){   // the <option>s for "what it opens"
  if(what==='all'||what==='any'||what==='percent'||what==='term'||what==='month') return '<option value="">—</option>';
  const S2=COURSE.subjects.filter(s=>s.lessons);
  if(what==='subject') return S2.map(s=>`<option value="${s.id}"${cur===s.id?' selected':''}>${esc(s.name)}</option>`).join('');
  return S2.map(s=>`<optgroup label="${esc(s.name)}">`+(what==='unit'
    ?(s.units||[]).map(u=>{ const id=`u:${s.id}:${u.unit}`; return `<option value="${id}"${cur===id?' selected':''}>${esc(u.label||'الوحدة '+ar(u.unit))}</option>`; }).join('')
    :(s.lessons||[]).filter(l=>!l.hidden&&l.built).map(l=>{ const id='l:'+l.id; return `<option value="${id}"${cur===id?' selected':''}>${ar(l.unit)}-${ar(l.lesson)} ${esc(l.title)}</option>`; }).join(''))+'</optgroup>').join(''); }
const firstTarget=what=>{ const m=targets(what,'').match(/<option value="([^"]*)"/); return m?m[1]:''; };
function promoUses(c){ if(SRV.promoUses) return (SRV.promoUses.find(x=>x.code===c)||{}).n||0; return lsGet('es.promoUses',{})[c]||0; }
const PT_TYPE=p=>p.what==='percent'?'خصم '+(+p.pct||0)+'%':p.what==='term'?'اشتراك ترم':p.what==='month'?'اشتراك شهر':p.what==='all'?'نوع قديم':'فتح دروس';
const PT_USE=p=>p.uses==='many'?'كل طالب مرة':'مرة واحدة';
/* the list: ONE compact bordered row per code (2026-12-18); tap a row = open the form window, the switch on the row turns the code on/off */
function drawPromos(){ const box=$('#promos'), P=S.promos;
  $('#promoWhere').textContent=SRV.promoUses?'عدد مرات الاستخدام لكل المستخدمين.':'عدد مرات الاستخدام مش ظاهر دلوقتي.';
  if(!P.length){ box.innerHTML='<p class="empty">مفيش أكواد لسه.</p>'; return; }
  box.innerHTML=`<div class="prrow h"><span>الكود</span><span>النوع</span><span>الترم</span><span>الاستخدام</span><span>الأقصى</span><span>آخر يوم</span><span>ملاحظة</span><span>شغّال</span><span>اتستخدم</span></div>`+P.map((p,i)=>{ const c=promoNorm(p.code), dup=P.findIndex(x=>promoNorm(x.code)===c)!==i, n=promoUses(c), old=p.until&&new Date().toISOString().slice(0,10)>p.until;
    return `<div class="prrow${p.on===false||old||p.what==='all'?' off':''}${dup||!c?' bad':''}" data-i="${i}" tabindex="0" role="button">
      <b class="c" dir="ltr">${esc(p.code)||'—'}</b><span>${PT_TYPE(p)}</span><span>${p.what==='term'||p.what==='month'?(p.term==='t2'?'الترم التاني':'الترم الأول'):'—'}</span><span>${PT_USE(p)}</span><span>${p.uses==='many'&&+p.max>0?ar(p.max):'—'}</span>
      <span>${old?'<b class="pr-old">انتهى</b> ':''}${p.until?esc(p.until):'دايمًا'}</span><span class="nt">${esc(p.note||'')}</span>
      <label class="sw" title="شغال"><input type="checkbox" data-k="on"${p.on!==false?' checked':''}><span></span></label><b>${ar(n)}</b></div>`; }).join('');
  $$('.prrow[data-i]',box).forEach(r=>{ const i=+r.dataset.i;
    $('.sw',r).addEventListener('click',e=>e.stopPropagation());
    $('input[data-k=on]',r).addEventListener('change',e=>{ S.promos[i].on=e.target.checked; mark(); drawPromos(); });
    r.addEventListener('click',()=>openPromo(i)); r.addEventListener('keydown',e=>{ if(e.key==='Enter') openPromo(i); }); });
}
/* the form window of one code (new or existing): works on a copy, «حفظ» writes it into S.promos (autosave then saves it) */
function promoForm(p,dup,isNew){ return `<h3>${isNew?'كود جديد':'تعديل الكود'}</h3>
  <div class="pr-top"><label class="sw" title="شغال"><input type="checkbox" data-k="on"${p.on!==false?' checked':''}><span></span> شغّال</label>
    <input type="text" data-k="code" class="pr-code${dup||!promoNorm(p.code)?' bad':''}" dir="ltr" value="${esc(p.code)}" aria-label="الكود" maxlength="32"></div>
  ${dup?'<p class="pr-warn">الكود ده متكرر، غيّريه.</p>':''}
  ${p.what==='all'?'<p class="pr-warn">النوع ده (فتح كل المواد) اتلغى والكود متعطّل. <button type="button" class="ghost pr-conv">حوّليه لفتح اشتراك ترم</button></p>':''}
  <div class="grid pr-grid">
    <label>نوع الكود <select data-k="type"><option value="open"${p.what!=='percent'&&p.what!=='term'&&p.what!=='month'?' selected':''}>فتح دروس</option><option value="percent"${p.what==='percent'?' selected':''}>خصم على سعر الاشتراك</option><option value="term"${p.what==='term'?' selected':''}>فتح اشتراك ترم بالكامل</option><option value="month"${p.what==='month'?' selected':''}>فتح اشتراك شهر واحد</option></select></label>
    ${p.what==='percent'?`<label>نسبة الخصم % <small>(من 1 لـ 100، 100 = الاشتراك ببلاش)</small><input type="number" min="1" max="100" data-k="pct" value="${+p.pct>0?p.pct:''}" placeholder="مثلًا 20"></label>`
    :p.what==='term'||p.what==='month'?`<label>الترم <small>(${p.what==='month'?'كل المواد، 30 يوم ولحد 31 أغسطس بالكتير':'كل المواد، لحد 31 أغسطس'})</small><select data-k="term"><option value="t1"${p.term!=='t2'?' selected':''}>الترم الأول</option><option value="t2"${p.term==='t2'?' selected':''}>الترم التاني</option></select></label>`
    :p.what==='all'?`<label>بيفتح <input type="text" value="كل المواد (نوع قديم، متعطّل)" disabled></label>`:`<label>بيفتح <select data-k="what">${WHAT.map(([v,l])=>`<option value="${v}"${p.what===v?' selected':''}>${l}</option>`).join('')}</select></label>`}
    <label${p.what==='all'||p.what==='any'||p.what==='percent'||p.what==='term'||p.what==='month'?' hidden':''}>${{lesson:'الدرس',unit:'الوحدة',subject:'المادة'}[p.what]||''} <select data-k="target">${targets(p.what,p.target)}</select></label>
    <label>الاستخدام <select data-k="uses"><option value="once"${p.uses!=='many'?' selected':''}>مرة واحدة بس</option><option value="many"${p.uses==='many'?' selected':''}>أكتر من مرة (كل طالب مرة)</option></select></label>
    <label${p.uses==='many'?'':' hidden'}>أقصى عدد <small>(فاضي = من غير حد)</small><input type="number" min="0" data-k="max" value="${+p.max>0?p.max:''}"></label>
    <label>آخر يوم <small>(فاضي = دايمًا)</small><span class="dwrap${p.until?'':' empty'}"><input type="date" data-k="until" value="${esc(p.until||'')}"><em>دايمًا</em>${p.until?'<button type="button" class="dclr" title="مسح التاريخ">×</button>':''}</span></label>
    <label>ملاحظة <input type="text" data-k="note" value="${esc(p.note||'')}" placeholder="لمين الكود ده"></label>
  </div>
  <div class="mact"><button type="button" class="pri" data-m="save">حفظ</button><button type="button" data-m="x">إلغاء</button>${isNew?'':'<button type="button" class="u-del" data-m="del">حذف الكود</button>'}</div>`; }
function openPromo(i){ const isNew=i<0, w=isNew?{code:newCode(),what:'lesson',target:firstTarget('lesson'),uses:'once',max:0,until:'',on:true,note:''}:JSON.parse(JSON.stringify(S.promos[i]));
  const dupOf=()=>{ const c=promoNorm(w.code); return !!c&&S.promos.some((x,j)=>j!==i&&promoNorm(x.code)===c); };
  const draw=()=>{ uModal(promoForm(w,dupOf(),isNew),'big'); const m=$('#u-modal-in');
    $$('[data-k]',m).forEach(inp=>inp.addEventListener(inp.tagName==='SELECT'||inp.type==='checkbox'||inp.type==='date'?'change':'input',()=>{ const k=inp.dataset.k;
      if(k==='type'){ if(inp.value==='percent'){ w.what='percent'; w.target=''; w.pct=+w.pct>0?w.pct:10; delete w.term; } else if(inp.value==='term'||inp.value==='month'){ w.what=inp.value; w.target=''; w.term=w.term||'t1'; delete w.pct; } else { w.what='lesson'; w.target=firstTarget('lesson'); delete w.pct; delete w.term; } return draw(); }
      w[k]=k==='on'?inp.checked:k==='max'||k==='pct'?Math.min(k==='pct'?100:1e9,Math.max(0,+inp.value||0)):k==='code'?inp.value.toUpperCase().replace(/\s/g,''):inp.value;
      if(k==='code'&&inp.value!==w.code){ const at=inp.selectionStart; inp.value=w.code; try{ inp.setSelectionRange(at,at); }catch(e){} }
      if(k==='what') w.target=w.what==='all'||w.what==='any'?'':firstTarget(w.what);
      if(['what','uses','until'].includes(k)) draw(); else if(k==='code') inp.classList.toggle('bad',dupOf()||!promoNorm(w.code)); }));
    const cv=$('.pr-conv',m); if(cv) cv.addEventListener('click',e=>{ e.preventDefault(); w.what='term'; w.target=''; w.term=termNow(); delete w.pct; draw(); });
    const dc=$('.dclr',m); if(dc) dc.addEventListener('click',e=>{ e.preventDefault(); w.until=''; draw(); });
    $('[data-m=save]',m).onclick=()=>{ if(!promoNorm(w.code)) return toast('اكتبي الكود'); if(dupOf()) return toast('الكود ده متكرر، غيّريه');
      if(isNew) S.promos.unshift(w); else S.promos[i]=w; mark(); drawPromos(); uClose(); };
    const dl=$('[data-m=del]',m); if(dl) dl.onclick=()=>{ if(!confirm('تمسحي الكود '+S.promos[i].code+'؟')) return; S.promos.splice(i,1); mark(); drawPromos(); uClose(); }; };
  draw(); }
$('#addPromo').addEventListener('click',()=>openPromo(-1));
$$('#ptabs button').forEach(b=>b.addEventListener('click',()=>{ $$('#ptabs button').forEach(x=>x.classList.toggle('on',x===b)); $$('[data-ptp]').forEach(c=>c.hidden=c.dataset.ptp!==b.dataset.pt); if(b.dataset.pt==='sch') scLoad(); }));

/* ---------- SCHOOL promo codes (2026-12-18): own tab inside the promo codes; server table school_codes (GET/POST api/admin/school-codes, POST api/admin/school-code/<CODE>) ---------- */
let SC={codes:[],uses:[]};
const scToday=()=>new Date().toISOString().slice(0,10);
const scState=c=>!c.on?'off':(c.until&&scToday()>c.until)?'old':c.used>=(c.uses==='many'?(+c.max>0?+c.max:1e9):1)?'full':'free';
const SC_ST={off:'متعطّل',old:'منتهي',full:'مستخدم بالكامل',free:'متاح'};
async function scLoad(){ const r=await api('/admin/school-codes'); if(r&&r.codes){ SC=r; } scDraw(); }
function scDraw(){ const sel=$('#sc-f-school'), cur=sel.value; sel.innerHTML='<option value="">كل المدارس</option>'+(window.CSCH||[]).map(s=>`<option value="${esc(s.id)}">${esc(s.ar)}</option>`).join(''); sel.value=cur;
  const q=$('#sc-f-q').value.trim().toLowerCase(), fs=sel.value, fst=$('#sc-f-st').value, fw=$('#sc-f-what').value;
  const useBy={}; SC.uses.forEach(u=>{ (useBy[u.code]=useBy[u.code]||[]).push(((u.child||'')+' '+(u.parent||'')+' '+(u.email||'')+' '+(u.phone||'')).toLowerCase()); });
  const L=SC.codes.filter(c=>(!fs||c.school===fs)&&(!fw||c.what===fw)&&(!fst||(fst==='used'?c.used>0:fst==='free'?c.used===0&&scState(c)==='free':scState(c)==='off'||scState(c)==='old'))&&(!q||c.code.toLowerCase().includes(q)||(c.note||'').toLowerCase().includes(q)||(useBy[c.code]||[]).some(t=>t.includes(q))));
  const used=L.filter(c=>c.used>0).length;
  $('#scSum').textContent=`${ar(L.length)} كود · مستخدم ${ar(used)} · غير مستخدم ${ar(L.length-used)}`;
  $('#scTbl').innerHTML=`<thead><tr><th>الكود</th><th>المدرسة</th><th>النوع</th><th>الترم</th><th>الاستخدام</th><th>الأقصى</th><th>آخر يوم</th><th>ملاحظة</th><th>الحالة</th><th>اتستخدم</th></tr></thead><tbody>`+(L.length?L.map(c=>`<tr class="scr" data-c="${esc(c.code)}" tabindex="0"><td dir="ltr"><b>${esc(c.code)}</b></td><td>${esc(schoolName(c.school))}</td><td>${c.what==='month'?'شهر':'ترم'}</td><td>${c.term==='t2'?'التاني':'الأول'}</td><td>${PT_USE(c)}</td><td>${c.uses==='many'&&+c.max>0?ar(c.max):'—'}</td><td>${c.until?esc(c.until):'دايمًا'}</td><td>${esc(c.note||'')}</td><td><span class="stb ${scState(c)==='free'?'open':''}">${SC_ST[scState(c)]}</span></td><td>${ar(c.used)}</td></tr>`).join(''):'<tr><td colspan="10"><p class="empty">مفيش أكواد بالفلتر ده.</p></td></tr>')+'</tbody>';
  $$('#scTbl .scr').forEach(r=>{ const open=()=>scEdit(r.dataset.c); r.addEventListener('click',open); r.addEventListener('keydown',e=>{ if(e.key==='Enter') open(); }); });
  const codes=new Set(L.map(c=>c.code)), U=SC.uses.filter(u=>codes.has(u.code));
  $('#scUses').innerHTML=`<thead><tr><th>الكود</th><th>المدرسة</th><th>النوع</th><th>الطالب</th><th>ولي الأمر</th><th>الوقت</th></tr></thead><tbody>`+(U.length?U.map(u=>`<tr><td dir="ltr"><b>${esc(u.code)}</b></td><td>${esc(schoolName(u.school))}</td><td>${u.what==='month'?'شهر':'ترم'}</td><td>${esc(u.child||'')}</td><td dir="ltr">${esc(u.parent||'')}<br>${esc(u.email||'')} ${esc(u.phone||'')}</td><td>${fmt(u.at)}</td></tr>`).join(''):'<tr><td colspan="6"><p class="empty">لسه ما حدش استخدم كود.</p></td></tr>')+'</tbody>'; }
['sc-f-school','sc-f-st','sc-f-what'].forEach(id=>$('#'+id).addEventListener('change',scDraw)); $('#sc-f-q').addEventListener('input',scDraw);
function scEdit(code){ const c=SC.codes.find(x=>x.code===code); if(!c) return;
  uModal(`<h3>الكود <span dir="ltr">${esc(c.code)}</span></h3><p class="hint">${esc(schoolName(c.school))} · ${c.what==='month'?'اشتراك شهر':'اشتراك ترم'} · اتستخدم ${ar(c.used)}</p>
    <label class="sw"><input type="checkbox" id="sce-on"${c.on?' checked':''}><span></span> شغّال</label>
    <label>آخر يوم <small>(فاضي = دايمًا)</small><input type="date" id="sce-until" value="${esc(c.until||'')}"></label>
    <label>ملاحظة <input type="text" id="sce-note" value="${esc(c.note||'')}" maxlength="80"></label>
    <div class="mact"><button type="button" class="pri" data-m="save">حفظ</button><button type="button" data-m="x">إلغاء</button>${c.used?'':'<button type="button" class="u-del" data-m="del">حذف الكود</button>'}</div>`,'sm');
  $('#u-modal-in [data-m=save]').onclick=async()=>{ const r=await apiPost('/admin/school-code/'+c.code,{on:$('#sce-on').checked,until:$('#sce-until').value,note:$('#sce-note').value}); if(!r||!r.ok) return toast('ما اتحفظش'); uClose(); scLoad(); };
  const dl=$('#u-modal-in [data-m=del]'); if(dl) dl.onclick=async()=>{ if(!confirm('تمسحي الكود '+c.code+'؟')) return; const r=await apiPost('/admin/school-code/'+c.code,{delete:1}); if(!r||!r.ok) return toast('ما اتمسحش'); uClose(); scLoad(); }; }
$('#scNew').addEventListener('click',()=>{ const L=window.CSCH||[]; if(!L.length) return toast('مفيش مدارس في المناهج');
  uModal(`<h3>أكواد مدرسة جديدة</h3>
    <label>المدرسة <select id="scn-school">${L.map(s=>`<option value="${esc(s.id)}">${esc(s.ar)}</option>`).join('')}</select></label>
    <label>عدد الأكواد <input type="number" id="scn-count" min="1" max="500" value="10"></label>
    <label>النوع <select id="scn-what"><option value="term">اشتراك ترم كامل</option><option value="month">اشتراك شهر واحد</option></select></label>
    <label>الترم <select id="scn-term"><option value="t1">الترم الأول</option><option value="t2">الترم التاني</option></select></label>
    <label>الاستخدام <select id="scn-uses"><option value="once">كل كود لطالب واحد بس (مرة واحدة)</option><option value="many">كود واحد لأكتر من طالب (كل طالب مرة)</option></select></label>
    <label id="scn-maxw" hidden>أقصى عدد طلاب للكود <small>(فاضي = من غير حد)</small><input type="number" id="scn-max" min="0"></label>
    <label>آخر يوم <small>(فاضي = دايمًا؛ الاشتراك بينتهي 31 أغسطس في كل الأحوال)</small><input type="date" id="scn-until"></label>
    <label>ملاحظة <input type="text" id="scn-note" maxlength="80" placeholder="مثلًا: دفعة أولى"></label>
    <div class="mact"><button type="button" class="pri" data-m="go">توليد وحفظ</button><button type="button" data-m="x">إلغاء</button></div>`);
  $('#scn-uses').addEventListener('change',e=>{ $('#scn-maxw').hidden=e.target.value!=='many'; });
  $('#u-modal-in [data-m=go]').onclick=async e=>{ const btn=e.target; btn.disabled=true;
    const sch=$('#scn-school').value, r=await apiPost('/admin/school-codes',{school:sch,count:+$('#scn-count').value,what:$('#scn-what').value,term:$('#scn-term').value,uses:$('#scn-uses').value,max:+$('#scn-max').value||0,until:$('#scn-until').value,note:$('#scn-note').value});
    btn.disabled=false; if(!r||!r.ok) return toast('ما اتولّدتش، راجعي الأرقام');
    uModal(`<h3>اتولّد ${ar(r.codes.length)} كود</h3><p class="hint">${esc(schoolName(sch))}</p><textarea id="scn-out" rows="10" dir="ltr" readonly style="width:100%">${r.codes.join('\n')}</textarea><div class="mact"><button type="button" class="pri" id="scn-copy">نسخ الأكواد</button><button type="button" data-m="x">تم</button></div>`);
    $('#scn-copy').onclick=async()=>{ const t=r.codes.join('\n'); try{ await navigator.clipboard.writeText(t); toast('اتنسخت'); }catch(x){ $('#scn-out').select(); document.execCommand&&document.execCommand('copy'); toast('اتنسخت'); } };
    scLoad(); }; });

/* ---------- accounts + stats (this device until the server) ---------- */
const fmt=t=>{ try{ return new Date(t).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'}); }catch(e){ return t; } };
// with a server (settings "api"): the real lists come from GET api/admin/accounts and api/admin/stats (same shapes as the local ones below)
const tokGet=()=>{ try{ return localStorage.getItem('es.adminToken')||''; }catch(e){ return ''; } };
const hdr=()=>{ const t=tokGet(), h={'Content-Type':'application/json'}; if(t) h.Authorization='Bearer '+t; return h; }; // no-domain admin: ADMIN_TOKEN as Bearer
const api=(path,body)=>S.api?fetch(S.api+AQ(path)+(body?'':(AQ(path).includes('?')?'&':'?')+'_='+Date.now()),{method:body?'PUT':'GET',cache:'no-store',credentials:'include',headers:hdr(),body:body?JSON.stringify(body):undefined}).then(async r=>{ if(r.ok) return r.json(); const j=await r.json().catch(()=>({})); ADM_ERR.push(path+' → '+r.status+(j.error?' '+j.error:'')+(j.detail?' ('+j.detail+')':'')); return null; }).catch(e=>{ ADM_ERR.push(path+' → '+(e&&e.message||'no answer')); return null; }):Promise.resolve(null);   // 2026-12-24: the reason a call failed is kept and shown under the message
const ADM_ERR=[], admErr=()=>ADM_ERR.length?' [التفاصيل: '+[...new Set(ADM_ERR)].slice(-3).join(' | ')+']':'';
let SRV={subs:null,accounts:null,stats:null,promoUses:null,reports:null};
function accounts(){ if(SRV.accounts) return SRV.accounts; const a=lsGet('es.account',null); if(!a) return []; return [{...a,kids:lsGet('es.kids',[])}]; }
const subRow=(kid,t)=>(SRV.subs||[]).find(x=>x.child===kid&&x.term.split(':')[1]===t);
/* ---------- users tab (2026-11-16): one column per fact, every cell edits in place and saves at once, a live search / picker under each column, ON/OFF switch per student and term ---------- */
const nrm=t=>String(t==null?'':t).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase().replace(/\s+/g,' ').trim();
const fmtD=t=>{ if(!t) return ''; const d=new Date(t); if(isNaN(d)) return ''; const p=n=>String(n).padStart(2,'0'); return ar(p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear()); };
const gradeName=id=>{ const g=GRADES.find(x=>x.id===id); return g?g.ar:(id||''); };
const gradeOpts=sel=>GRADES.map(g=>`<option value="${esc(g.id)}"${g.id===sel?' selected':''}>${esc(g.ar)}</option>`).join('');
const appCell=a=>{ const f=(n,t,src)=>t?`<span class="stb open" title="${src==='inferred'?'مستنتج من نشاط قديم':'آخر دخول '}${fmtD(t)}">${n}</span>`:''; return (f('إيزي ستادي',a.s_last,a.s_src)+f('إيزي ووردز',a.w_last,a.w_src))||'—'; };
const DEVU={app:['تطبيق','open'],gone:['غالبًا شاله',''],web:['موقع',''],unknown:['غير معروف','']};   // 2026-12-23: how this account opens the app (server dev_use; app / probably removed after 30 days / website / unknown)
const devCell=a=>{ const d=DEVU[a.dev_use]||DEVU.unknown; return `<span class="stb ${d[1]}"${a.dev_last?` title="آخر فتح ${fmtD(a.dev_last)}"`:''}>${d[0]}</span>`; };
const mailOf=a=>a.email&&!/@phone\.local$/.test(a.email)?a.email:'';
const UF={}, UD={date:{},kdate:{},sdate:{}};   // UF = text typed under a column; UD = from / to days picked under a date column
function subState(r){ const t=Date.now(); if(r&&r.st==='active'&&r.until>t) return 'on'; if(r&&r.st==='pending'&&r.until>t) return 'wait'; return 'off'; }
const dayMs=(v,end)=>{ if(!v) return 0; const d=new Date(v+'T00:00:00'); return d.getTime()+(end?864e5-1:0); };
const inRange=(t,c)=>{ const f=dayMs(UD[c].from), e=dayMs(UD[c].to,true); if(!f&&!e) return true; if(!t) return false; const x=new Date(t).getTime(); return (!f||x>=f)&&(!e||x<=e); };
const hasKF=()=>UF.kid||UF.kdate||UD.kdate.from||UD.kdate.to||UF.sub||UD.sdate.from||UD.sdate.to;
// under the sign-up date: where the account came from (?src=) + the first lesson it opened, how many lessons and shares (js/track.js)
function trkNote(a){ const t=SRV.track&&SRV.track.accounts&&SRV.track.accounts[a.id]||{}, src=a.src||t.src||''; if(!src&&!t.lessons&&!t.shares) return '';
  return `<small class="u-trk" dir="auto">${src?'المصدر: '+esc(src):''}${t.first?'<br>أول درس: '+fmtD(t.first):''}${t.lessons?'<br>دروس: '+ar(t.lessons):''}${t.shares?'<br>مشاركات: '+ar(t.shares):''}</small>`; }
function drawUsers(){ const A=accounts(), box=$('#users'), srv=!!SRV.accounts, all=nrm($('#u-q').value);
  $('#u-where').textContent=srv?'اكتبي في أي خانة وهتتحفظ على طول.':'قائمة المستخدمين مش ظاهرة دلوقتي. اتأكدي من الإنترنت وكلمة السر وافتحي الصفحة تاني.'+admErr();
  const rows=A.map((a,i)=>({a,idx:i+1,kids:(a.kids||[]).map(k=>({k,sub:TERMS.map(x=>x[0]).flatMap(t=>[t,t+'m']).map(t=>{ const r=subRow(k.id,t); return {t,r,st:subState(r)}; })}))}));
  const L=rows.filter(o=>{ const a=o.a;
    if(UF.num&&!nrm(o.idx).includes(UF.num)) return false; if(UF.email&&!nrm(mailOf(a)).includes(UF.email)) return false; if(UF.phone&&!nrm(a.phone).includes(UF.phone)) return false; if(!inRange(a.created,'date')) return false; if(UF.dev&&(a.dev_use||'unknown')!==UF.dev) return false; if(UF.app){ const s=!!a.s_last, w=!!a.w_last; if(UF.app==='study'&&!(s&&!w)) return false; if(UF.app==='words'&&!(w&&!s)) return false; if(UF.app==='both'&&!(s&&w)) return false; if(UF.app==='none'&&(s||w)) return false; }
    o.show=o.kids.filter(x=>(!UF.kid||nrm(x.k.name+' '+gradeName(x.k.grade)).includes(UF.kid))&&inRange(x.k.created,'kdate')
      &&(!UF.sub||(UF.sub==='on'?x.sub.some(s=>s.st==='on'):!x.sub.some(s=>s.st==='on')))&&((!UD.sdate.from&&!UD.sdate.to)||x.sub.some(s=>inRange(s.r&&s.r.at,'sdate'))));
    if(all){ const hay=nrm(o.idx+' '+fmtD(a.created)+' '+mailOf(a)+' '+a.phone+' '+o.kids.map(x=>x.k.name+' '+gradeName(x.k.grade)).join(' ')); if(!hay.includes(all)) return false; }
    return hasKF()?o.show.length>0:true; });
  $('#u-count').textContent=ar(L.length)+' مستخدم';
  $('#u-add-go').disabled=!srv;
  if(!L.length){ box.innerHTML='<tr><td colspan="12"><p class="empty">'+(A.length?'مفيش نتيجة.':'مفيش حسابات مسجلة لسه.')+'</p></td></tr>'; return; }
  const dis=srv?'':' disabled';
  box.innerHTML=L.map(o=>{ const a=o.a, K=hasKF()?o.show:o.kids, n=K.length+1, P=a.id||'';
    const first=`<td rowspan="${n}" class="u-n"><b>${ar(o.idx)}</b></td><td rowspan="${n}" class="u-dt">${fmtD(a.created)||'—'}${trkNote(a)}</td>
      <td rowspan="${n}"><input class="u-in" data-f="email" dir="ltr" type="email" value="${esc(mailOf(a))}" placeholder="—"${dis}></td>
      <td rowspan="${n}"><input class="u-in" data-f="phone" dir="ltr" type="tel" value="${esc(a.phone||'')}" placeholder="—"${dis}></td><td rowspan="${n}" class="u-dt">${appCell(a)}</td><td rowspan="${n}" class="u-dt">${devCell(a)}</td>`;
    const last=`<td rowspan="${n}" class="u-act"><button type="button" class="u-del" data-a="del"${dis}>حذف</button></td>`;
    const rowsK=K.map((x,j)=>{ const k=x.k, g=k.grade||'p1', blk=f=>x.sub.map(s=>`<div class="trm" data-k="${esc(k.id)}" data-g="${esc(g)}" data-t="${s.t}">${f(s)}</div>`).join('');
      return `<tr data-p="${esc(P)}" data-k="${esc(k.id)}">`+(j?'':first)+`<td class="u-kc"><input class="u-in" data-f="kid" value="${esc(k.name)}"${dis}><select class="u-in" data-f="grade"${dis}>${gradeOpts(g)}</select>${window.ADMIN_WORDS?'':`<button type="button" class="ghost" data-a="dev"${dis}>الأجهزة</button>`}<button type="button" class="u-del u-kdel" data-a="delk"${dis}>حذف الطالب</button>${k.school?`<small class="u-sch">${esc(schoolName(k.school))}</small>${schoolPerm(k.school)?`<label class="sw u-grant"><input type="checkbox" data-a="grant"${k.grant?' checked':''}${dis}><span></span> مسموح له بمنهج المدرسة</label>`:''}`:''}</td><td class="u-dt">${fmtD(k.created)||'—'}</td>`+
        `<td>${blk(s=>`<label class="sw"><input type="checkbox" data-a="tog"${s.st==='on'?' checked':''}${dis}><span></span></label><span class="nm">${/m$/.test(s.t)?'فتح شهر':TNAME[s.t]}</span><span class="stb ${s.st==='on'?'open':''}">${s.st==='on'?'مشترك':s.st==='wait'?'منتظر':'غير مشترك'}</span>${s.st==='on'&&s.r&&s.r.until?`<small class="sbpr">حتى ${fmtD(s.r.until)}</small>`:''}${s.r&&s.r.promo?`<small class="sbpr">${s.r.by==='promo'?'فُعّل بكود':'كود'}: <b dir="ltr">${esc(s.r.promo)}</b>${s.r.by==='promo'?'':' · '+ar(s.r.price||0)+' جنيه'}</small>`:s.r&&s.r.price?`<small class="sbpr">${ar(s.r.price)} جنيه</small>`:''}`)}</td>`+
        `<td class="u-dt">${blk(s=>fmtD(s.r&&s.r.at)||'—')}</td>`+
        `<td>${blk(s=>s.r&&s.r.receipt?`<button type="button" class="ghost" data-a="rc">عرض الإيصال</button>`:'—')}</td>`+(j?'':last)+'</tr>'; }).join('');
    const addRow=`<tr data-p="${esc(P)}" class="u-addk">`+(K.length?'':first)+`<td colspan="6" class="u-akc"><button type="button" class="ghost" data-a="addk"${dis}>+ إضافة طالب</button></td>`+(K.length?'':last)+'</tr>';
    return rowsK+addRow; }).join(''); }
const refreshUsers=async()=>{ const ac=await api('/admin/accounts'); if(ac&&ac.accounts) SRV.accounts=ac.accounts; await loadSubs(); };
$('#u-q').addEventListener('input',drawUsers);
$$('.u-f').forEach(i=>i.addEventListener('input',()=>{ UF[i.dataset.c]=i.tagName==='SELECT'?i.value:nrm(i.value); drawUsers(); }));
$$('.u-d').forEach(i=>i.addEventListener('input',()=>{ UD[i.dataset.c][i.dataset.e]=i.value; drawUsers(); }));
$$('.u-dclr').forEach(b=>b.addEventListener('click',()=>{ const c=b.dataset.c; UD[c]={}; $$(`.u-d[data-c="${c}"]`).forEach(i=>i.value=''); drawUsers(); }));
/* a small window (receipt picture, rejection message, confirm): no browser pop-ups, which some phones and browsers block */
function uModal(html,cls){ const m=$('#u-modal'); $('#u-modal-in').className='u-modal-in '+(cls||''); $('#u-modal-in').innerHTML=html; m.hidden=false; return m; }
const uClose=()=>{ $('#u-modal').hidden=true; $('#u-modal-in').innerHTML=''; };
$('#u-modal').addEventListener('click',e=>{ if(e.target.id==='u-modal'||e.target.closest('[data-m="x"]')) uClose(); });
const ask=(msg,yes)=>new Promise(res=>{ uModal(`<p class="u-q">${esc(msg)}</p><div class="u-btns"><button type="button" class="pri" data-m="y">${esc(yes||'أيوه')}</button><button type="button" class="ghost" data-m="x">لأ</button></div>`,'sm'); let done=false;
  $('#u-modal-in').querySelector('[data-m=y]').onclick=()=>{ done=true; uClose(); res(true); }; const o=new MutationObserver(()=>{ if($('#u-modal').hidden){ o.disconnect(); if(!done) res(false); } }); o.observe($('#u-modal'),{attributes:true,attributeFilter:['hidden']}); });
const U_ERR={'bad-email':'الإيميل مش مظبوط','need-contact':'لازم إيميل أو موبايل','email-taken':'الإيميل ده لحساب تاني','phone-taken':'الموبايل ده لحساب تاني','bad-name':'اكتبي اسم الطالب'};
const showReceipt=async(child,term)=>{ const x=await post(`/admin/sub/${child}/${term}/receipt`);
  uModal(x&&x.receipt?`<img src="${x.receipt}" alt="" class="u-rc"><div class="u-btns"><button type="button" class="ghost" data-m="x">إغلاق</button></div>`:`<p class="empty">الإيصال مش متاح.</p><div class="u-btns"><button type="button" class="ghost" data-m="x">إغلاق</button></div>`,'big'); };
// every cell saves the moment it changes (email, mobile, student name, grade)
$('#users').addEventListener('change',async e=>{ const i=e.target.closest('.u-in'), tg=e.target.closest('[data-a=tog]'), gr=e.target.closest('[data-a=grant]');
  if(gr){ const id=gr.closest('tr').dataset.k, on=gr.checked; gr.disabled=true; const x=await post('/admin/kid/'+id+'/grant',{on});
    if(x&&x.ok){ toast(on?'اتدّى له السماح بمنهج المدرسة':'اتشال منه السماح'); const a=accounts().find(q=>q.id===gr.closest('tr').dataset.p), k=a&&a.kids.find(q=>q.id===id); if(k) k.grant=on?1:0; } else { toast('ما اتحفظش، جربي تاني'); gr.checked=!on; }
    gr.disabled=false; return; }
  if(tg){ const r=tg.closest('.trm'), on=tg.checked; tg.disabled=true;
    const x=on?await post('/admin/sub/grant',{child:r.dataset.k,term:r.dataset.g+':'+r.dataset.t}):await post('/admin/sub',{child:r.dataset.k,term:r.dataset.g+':'+r.dataset.t,action:'close'});
    if(x&&x.ok) toast(on?'الاشتراك اتفعّل':'الاشتراك اتوقف'); else toast(x&&x.error==='admin-only'?'كلمة السر مش مظبوطة':on?'ما اتفعّلش، جربي تاني':'ما اتوقفش، جربي تاني');
    await loadSubs(); return; }
  if(!i||i.disabled) return; const tr=i.closest('tr'), f=i.dataset.f, pid=tr.dataset.p, a=accounts().find(x=>x.id===pid); let x;
  if(f==='kid'||f==='grade'){ const k=a&&a.kids.find(q=>q.id===tr.dataset.k), nm=tr.querySelector('[data-f=kid]').value.trim(), gr=tr.querySelector('[data-f=grade]').value;
    if(!nm){ toast('اكتبي اسم الطالب'); return drawUsers(); } x=await post('/admin/kid/'+tr.dataset.k,{name:nm,grade:gr}); if(x&&x.ok&&k){ k.name=nm; k.grade=gr; if(f==='grade') drawUsers(); } }
  else { const row=tr.parentNode.querySelector(`tr[data-p="${pid}"]`), g=n=>row.querySelector(`[data-f="${n}"]`).value.trim(); x=await post('/admin/user/'+pid,{email:g('email'),phone:g('phone')}); if(x&&x.ok&&a){ a.email=g('email'); a.phone=g('phone'); } }
  if(x&&x.ok) toast('اتحفظ'); else { toast(U_ERR[x&&x.error]||'ما اتحفظش، جربي تاني'); await refreshUsers(); drawUsers(); } });
$('#users').addEventListener('click',async e=>{ const b=e.target.closest('[data-a]'); if(!b||b.disabled||b.dataset.a==='tog') return; const tr=b.closest('tr'), pid=tr.dataset.p;
  if(b.dataset.a==='del'){ if(!(await ask('حذف المستخدم ده نهائيًا؟ هيتمسح معاه الطلاب والاشتراكات والإيصالات والكريدتس في التطبيقين (Easy Study وEasy Words)، ومفيش رجوع.','احذف'))) return; const x=await post('/admin/user/'+pid+'/delete',{}); if(x&&x.ok){ toast('اتحذف'); await refreshUsers(); } else toast('ما اتحذفش، جربي تاني'); return; }
  if(b.dataset.a==='delk'){ const nm=tr.querySelector('[data-f=kid]').value.trim()||'الطالب'; if(!(await ask('حذف الطالب «'+nm+'» نهائيًا؟ هيتمسح تقدمه واشتراكاته وإيصالاته في التطبيقين (Easy Study وEasy Words). حساب ولي الأمر والطلاب التانيين مش هيتأثروا، ومفيش رجوع.','حذف الطالب'))) return;
    b.disabled=true; const x=await post('/admin/kid/'+tr.dataset.k+'/delete',{}); if(x&&x.ok){ toast('اتحذف الطالب'); await refreshUsers(); } else { b.disabled=false; toast('ما اتحذفش، جربي تاني'); } return; }
  if(b.dataset.a==='rc'){ const r=b.closest('.trm'); return showReceipt(r.dataset.k,r.dataset.g+':'+r.dataset.t); }
  if(b.dataset.a==='addk'){ const c=b.parentNode; c.innerHTML=`<input class="u-in" data-f="nn" placeholder="اسم الطالب الجديد"><select class="u-in" data-f="ng">${gradeOpts('p1')}</select><button type="button" class="pri" data-a="addk-go">إضافة</button><button type="button" class="ghost" data-a="addk-x">إلغاء</button>`; c.querySelector('input').focus(); return; }
  if(b.dataset.a==='addk-x') return drawUsers();
  if(b.dataset.a==='addk-go'){ const c=b.parentNode, nm=c.querySelector('[data-f=nn]').value.trim(), gr=c.querySelector('[data-f=ng]').value; if(!nm) return toast('اكتبي اسم الطالب');
    b.disabled=true; const x=await post('/admin/user/'+pid+'/kid',{name:nm,grade:gr}); if(x&&x.ok){ toast('اتضاف الطالب'); await refreshUsers(); } else { b.disabled=false; toast(U_ERR[x&&x.error]||'ما اتضافش، جربي تاني'); } } });
$('#u-form').addEventListener('submit',async e=>{ e.preventDefault(); const f=e.target, er=$('.u-err',f), v=n=>f.elements[n].value.trim(); er.hidden=true;
  const body={email:v('email'),phone:v('phone'),kid:v('kid'),grade:v('grade')};
  if(!body.email&&!body.phone){ er.textContent='اكتبي الإيميل أو الموبايل'; er.hidden=false; return; } if(!body.kid){ er.textContent='اكتبي اسم الطالب'; er.hidden=false; return; }
  const x=await post('/admin/user',body); if(!x||!x.ok){ er.textContent=U_ERR[x&&x.error]||'ما اتضافش، جربي تاني'; er.hidden=false; return; }
  f.reset(); toast('اتضاف المستخدم'); await refreshUsers(); });
// «الأجهزة» beside a STUDENT (Ahmed 2027-01-01, Term 2 devices limit, per student): the student's registered devices + «تصفير الأجهزة». Nothing is deleted: a reset only marks the devices as removed.
const DEV_KIND={iphone:'آيفون',ipad:'آيباد',android:'موبايل أندرويد',tablet:'تابلت أندرويد',windows:'كمبيوتر ويندوز',mac:'كمبيوتر ماك',computer:'كمبيوتر'};
async function devicesOpen(kid,name){ const r=await post('/admin/kid/'+kid+'/devices'), L=(r&&r.devices)||[], x='<button type="button" class="ghost" data-m="x">إغلاق</button>';
  const body=!r||!r.ok?'<p class="empty">الأجهزة مش ظاهرة دلوقتي. جرّب تاني بعد شوية.</p>':!r.ready?'<p class="empty">حد الأجهزة لسه ما اشتغلش. هيشتغل مع نشر الترم التاني.</p>':!L.length?'<p class="empty">مفيش أجهزة مسجلة.</p>':
    `<div class="utwrap"><table class="utbl"><thead><tr><th>الجهاز</th><th>اتسجل</th><th>آخر استخدام</th></tr></thead><tbody>${L.map(d=>`<tr><td>${esc(d.name||DEV_KIND[d.kind]||'جهاز')}</td><td class="u-dt">${fmtD(d.added)||'—'}</td><td class="u-dt">${fmtD(d.seen)||'—'}</td></tr>`).join('')}</tbody></table></div>`;
  uModal(`<h3>أجهزة الطالب ${esc(name)}</h3>${body}<div class="u-btns">${L.length?'<button type="button" class="u-del" data-m="reset">تصفير الأجهزة</button>':''}${x}</div>`,'big');
  const b=$('#u-modal-in [data-m=reset]'); if(b) b.onclick=async()=>{ if(!(await ask('تصفير كل أجهزة الطالب ده؟ أول جهاز يفتح بعدها هيتسجل من غير كود.','تصفير'))) return;
    const q=await post('/admin/kid/'+kid+'/devices/reset',{}); toast(q&&q.ok&&q.ready?'الأجهزة اتصفّرت':'ما اتصفّرتش، جرّب تاني'); devicesOpen(kid,name); }; }
$('#users').addEventListener('click',e=>{ const b=e.target.closest('[data-a=dev]'); if(b&&!b.disabled) { const r=b.closest('tr'); devicesOpen(r.dataset.k,$('[data-f=kid]',r).value.trim()); } });

/* ---------- term subscriptions (server only; docs/subscriptions-spec.md): pending receipts first, activate / reject / close, grant with no receipt ---------- */
const termNow=()=>/2/.test((COURSE&&COURSE.term)||'')?'t2':'t1', TNAME={t1:'الترم الأول',t2:'الترم التاني',t1m:'شهري',t2m:'شهري'};
const STN={pending:'منتظر المراجعة',active:'مفعّل',rejected:'مرفوض',closed:'مقفول'};
const post=(path,body)=>fetch(S.api+AQ(path),{method:body?'POST':'GET',credentials:'include',headers:hdr(),body:body?JSON.stringify(body):undefined}).then(r=>r.json()).catch(()=>null);
const subOf=id=>{ const r=(SRV.subs||[]).filter(x=>x.child===id&&x.st==='active'&&x.until>Date.now()); return r.length?'مفعّل: '+r.map(x=>TNAME[x.term.split(':')[1]]).join('، '):'بدون اشتراك'; };
async function loadSubs(){ if(!S.api){ drawSubs(); return; } const r=await post('/admin/subs?st=all'); if(r&&r.subs){ SRV.subs=r.subs; } drawSubs(); drawUsers(); }
const SB_MSG='مقدرناش نتأكد من الدفع. ابعت صورة الإيصال تاني من صفحة اشتراكاتي.';
function drawSubs(){ const box=$('#subsList'), all=$('#sb-all').checked; $('#sb-lbl').textContent=all?'كل الاشتراكات':'بإنتظار التفعيل'; const L=(SRV.subs||[]).filter(x=>all||x.st==='pending');
  $('#sb-where').textContent=SRV.subs?'الإيصالات المرفوعة من التطبيق. التفعيل بيفضل لحد 31 أغسطس، والرفض بيقفل الدروس فورًا وبيبعت رسالتك لولي الأمر.':'الاشتراكات مش ظاهرة دلوقتي. اتأكدي من الإنترنت وكلمة السر.';
  box.innerHTML=L.length?`<div class="utwrap"><table class="utbl sbtbl"><thead><tr><th>المستخدم</th><th>الطالب</th><th>الترم</th><th>تاريخ الاشتراك</th><th>الإيصال</th><th>الحالة</th><th>الإجراء</th></tr></thead><tbody>`+L.map(x=>`<tr data-c="${esc(x.child)}" data-t="${esc(x.term)}">
    <td dir="ltr" class="u-tx">${esc(x.email||'')}${x.email&&x.phone?'<br>':''}${esc(x.phone||'')}</td><td><b>${esc(x.name)}</b>${x.inv?`<small>جاي من دعوة: ${esc(x.inv)}</small>`:''}</td><td>${TNAME[x.term.split(':')[1]]||esc(x.term)}${x.by==='promo'?'':x.price||x.promo?`<small>${ar(x.price)} جنيه</small>`:''}${x.promo?`<small>الكود: <b dir="ltr">${esc(x.promo)}</b></small>`:''}</td><td class="u-dt">${fmtD(x.at)||'—'}</td>
    <td>${x.receipt?'<button type="button" class="ghost" data-act="rc">عرض الإيصال</button>':'—'}</td><td><span class="stb ${x.st==='active'?'open':''}">${STN[x.st]||x.st}</span>${x.by==='promo'?'<small>فُعّل بكود</small>':''}${x.st==='active'&&x.by==='admin'&&!x.receipt?'<small>بواسطة الأدمن</small>':''}${x.st==='rejected'&&x.note?`<small>${esc(x.note)}</small>`:''}</td>
    <td class="sb-act">${x.st!=='active'?'<button type="button" class="pri" data-act="activate">تفعيل</button>':''}${x.st==='pending'||x.st==='active'?'<button type="button" class="u-del" data-act="reject">رفض</button>':''}</td></tr>`).join('')+'</tbody></table></div>':'<p class="empty">مفيش اشتراكات هنا.</p>'; }
$('#subsList').addEventListener('click',async e=>{ const b=e.target.closest('[data-act]'); if(!b||b.disabled) return; const r=b.closest('tr'), c=r.dataset.c, t=r.dataset.t, act=b.dataset.act, row=(SRV.subs||[]).find(x=>x.child===c&&x.term===t)||{};
  if(act==='rc') return showReceipt(c,t);
  if(act==='activate'){ b.disabled=true; const x=await post('/admin/sub',{child:c,term:t,action:'activate'}); if(x&&x.ok) toast('الاشتراك اتفعّل'); else { const g=await post('/admin/sub/grant',{child:c,term:t}); toast(g&&g.ok?'الاشتراك اتفعّل':'ما اتفعّلش، جربي تاني'); } return loadSubs(); }
  if(act==='reject'){ uModal(`<h3>رفض الاشتراك</h3><p class="u-q">اكتبي سبب الرفض لـ <b>${esc(row.name||'')}</b>. هتوصل لولي الأمر كإشعار في التطبيق وعلى الإيميل المسجل.</p><textarea id="u-rmsg" rows="4">${esc(SB_MSG)}</textarea>
      <div class="u-btns"><button type="button" class="u-del" data-m="send">رفض وإرسال الرسالة</button><button type="button" class="ghost" data-m="x">إلغاء</button></div>`);
    $('#u-modal-in [data-m=send]').onclick=async()=>{ const msg=$('#u-rmsg').value.trim()||SB_MSG; const x=await post('/admin/sub',{child:c,term:t,action:'reject',message:msg}); uClose();
      toast(x&&x.ok?(x.mailed?'اترفض واتبعتت الرسالة في التطبيق وعلى الإيميل':'اترفض واتبعتت الرسالة في التطبيق'):'ما اترفضش، جربي تاني'); loadSubs(); }; } });
$('#sb-all').addEventListener('change',drawSubs);
$('#u-form').addEventListener('submit',async e=>{ e.preventDefault(); const f=e.target, er=$('.u-err',f), v=n=>f.elements[n].value.trim(); er.hidden=true;
  const body={email:v('email'),phone:v('phone'),kid:v('kid'),grade:v('grade')};
  if(!body.email&&!body.phone){ er.textContent='اكتبي الإيميل أو الموبايل'; er.hidden=false; return; } if(!body.kid){ er.textContent='اكتبي اسم الطالب'; er.hidden=false; return; }
  const x=await post('/admin/user',body); if(!x||!x.ok){ er.textContent=U_ERR[x&&x.error]||'ما اتضافش، جربي تاني'; er.hidden=false; return; }
  f.reset(); toast('اتضاف المستخدم'); await refreshUsers(); });

function wallets(){ const out=[]; try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k.startsWith('es.wallet.')) out.push(lsGet(k,{bal:0,hist:[]})); } }catch(e){} return out; }
const KIND={promo:'برومو كود',share:'مشاركة',gift:'هدية',referral:'تسجيل من رابطه',refsub:'اشتراك من رابطه','unlock-lesson':'فتح درس','unlock-unit':'فتح وحدة'};
/* traffic sources (2026-12-18): one row per ?src= value, from GET /admin/track (js/track.js sends the events from both apps) */
async function loadTrack(){ const r=await api('/admin/track'); if(!r||!r.rows) return; SRV.track=r; const T={visits:0,signups:0,receipts:0,paid:0,lessonAccts:0,lessons:0,shares:0};
  r.rows.forEach(x=>Object.keys(T).forEach(k=>T[k]+=x[k]||0));
  const tr=x=>`<tr><td dir="ltr"><b>${esc(x.src)}</b></td>${['visits','signups','receipts','paid','lessonAccts','lessons','shares'].map(k=>`<td>${ar(x[k]||0)}</td>`).join('')}</tr>`;
  $('#tr-body').innerHTML=r.rows.length?r.rows.map(tr).join('')+tr({src:'المجموع',...T}):'<tr><td colspan="8"><p class="empty">مفيش بيانات لسه.</p></td></tr>'; }
function drawStats(){
  const A=accounts(), W=wallets(), H=SRV.stats?SRV.stats.hist:W.flatMap(w=>w.hist||[]).sort((a,b)=>b.at-a.at);
  const earned=H.filter(h=>h.n>0).reduce((a,h)=>a+h.n,0), spent=-H.filter(h=>h.n<0).reduce((a,h)=>a+h.n,0), shares=H.filter(h=>h.k==='share');
  const today=new Date().toDateString(), newToday=A.filter(a=>a.created&&new Date(a.created).toDateString()===today).length;
  const K=[['حسابات أولياء الأمور',A.length,'users'],['حسابات اليوم',newToday,'users'],['الطلاب',A.reduce((a,x)=>a+x.kids.length,0),'users'],['المشاركات',shares.length,'shares','shares'],
    ['كريدتس اتكسبت',earned,'shares','acc'],['كريدتس اتصرفت',spent,'shares','spend'],['دروس اتفتحت',H.filter(h=>h.k==='unlock-lesson').length,'shares','spend']];
  const U=(SRV.stats&&SRV.stats.appUse)||null; if(U){ K.push(['يستخدمون إيزي ستادي',U.study||0,'users'],['يستخدمون إيزي ووردز',U.words||0,'users'],['يستخدمون الاثنين',U.both_||0,'users'],['إيزي ستادي فقط',U.only_study||0,'users'],['إيزي ووردز فقط',U.only_words||0,'users'],['نشطون آخر ٧ أيام',U.active7||0,'users']); }
  const DU=SRV.stats&&SRV.stats.devUse; if(DU){ const pr=DU.parents||{}, dv=DU.devices||{}, row=(l,a,b,c,d)=>`<tr><td><b>${l}</b></td><td>${ar(a||0)}</td><td>${ar(b||0)}</td><td>${ar(c||0)}</td><td>${ar(d==null?'—':d)}</td></tr>`;
    $('#du-body').innerHTML=row('مستخدمين (حسابات)',pr.app,pr.gone,pr.web,pr.unknown)+row('أجهزة',dv.app,dv.gone,dv.web,null); }
  $('#kpis').innerHTML=K.map(([l,v,p,h])=>`<button type="button" class="kpi" data-go="${p}" data-h="${h||''}"><b>${ar(v)}</b><span>${l}</span></button>`).join('');
  $$('#kpis .kpi').forEach(b=>b.addEventListener('click',()=>{ if(b.dataset.h) SH.t=b.dataset.h; showTab(b.dataset.go); if(b.dataset.go==='shares') drawShares(); }));
  drawShares();
  const name=id=>{ const t=(S.coins.shares||[]).find(x=>x.id===id); return t?t.ar:id||''; };
  $('#hist').innerHTML=H.length?`<div class="row hr h"><span>الوقت</span><span>النوع</span><span>التفاصيل</span><span>كريدتس</span></div>`+H.slice(0,40).map(h=>`<div class="row hr"><span>${fmt(h.at)}</span><span>${KIND[h.k]||h.k}</span><span>${esc(h.k==='share'?name(h.t):h.k==='promo'?(h.code?h.code+' · ':'')+(h.id||''):h.id||'')}</span><b dir="ltr">${h.k==='promo'?'—':(h.n>0?'+':'')+h.n}</b></div>`).join(''):'<p class="empty">مفيش حركات كريدتس على الجهاز ده لسه.</p>';
}

/* ---------- the shares tab (Ahmed 2026-11-16): who shared, the credits each account earned / spent, what they bought with them and how many lessons were opened with credits.
   Same data as the stats list (server: GET api/admin/stats hist, each row has the account's email / mobile and the child's name; no server: this device's wallets). ---------- */
const SH={t:'acc'};
function shHist(){ const A=accounts(); if(SRV.stats) return SRV.stats.hist.map(h=>({...h,acc:h.pid||h.parent||''}));
  return wallets().flatMap(w=>(w.hist||[]).map(h=>({...h,acc:'device',email:(A[0]&&mailOf(A[0]))||'',phone:(A[0]&&A[0].phone)||''}))); }
const shWho=h=>{ const m=h.email&&!/@phone\.local$/.test(h.email)?h.email:'', p=h.phone||''; return [m,p].filter(Boolean).join(' · ')||h.parent||'—'; };
function shItem(id){ id=String(id||''); if(!id) return '—';
  const lid=id.replace(/^l:/,''); for(const s of (COURSE&&COURSE.subjects)||[]){ const l=(s.lessons||[]).find(x=>x.id===lid); if(l) return s.name+' · الدرس '+ar(l.lesson)+' '+(l.title||l.planned||''); }
  const u=id.match(/^u:([\w-]+):(\d+)$/); if(u){ const s=((COURSE&&COURSE.subjects)||[]).find(x=>x.id===u[1]); return (s?s.name+' · ':'')+'الوحدة '+ar(u[2]); }
  return id; }
function drawShares(){ const box=$('#sh-body'); if(!box) return; const H=shHist(), q=nrm($('#sh-q').value), T=SH.t;
  $$('#sh-tabs button').forEach(b=>b.classList.toggle('on',b.dataset.h===T));
  $('#sh-where').textContent=SRV.stats?'':'الأرقام دي من الجهاز ده بس لحد ما السيرفر يشتغل.';
  const sharesName=id=>{ const t=(S.coins.shares||[]).find(x=>x.id===id); return t?t.ar:id||''; };
  const hit=s=>!q||nrm(s).includes(q); let head='', rows=[];
  if(T==='acc'){ const M={}; H.forEach(h=>{ const o=M[h.acc]=M[h.acc]||{who:shWho(h),earn:0,spent:0,sh:0,les:0,uni:0,bal:h.bal,last:0,items:[]};
      if(h.n>0) o.earn+=h.n; else o.spent-=h.n; if(h.k==='share') o.sh++; if(h.k==='unlock-lesson'){ o.les++; o.items.push(shItem(h.id)); } if(h.k==='unlock-unit'){ o.uni++; o.items.push(shItem(h.id)); } o.last=Math.max(o.last,h.at||0); });
    head='<tr><th>الحساب</th><th>مشاركات</th><th>كريدتس اتكسبت</th><th>كريدتس اتصرفت</th><th>الرصيد</th><th>دروس اتفتحت</th><th>وحدات اتفتحت</th><th>صرفها في</th></tr>';
    rows=Object.values(M).sort((a,b)=>b.last-a.last).filter(o=>hit(o.who+' '+o.items.join(' '))).map(o=>`<tr><td dir="ltr" class="u-tx">${esc(o.who)}</td><td>${ar(o.sh)}</td><td>${ar(o.earn)}</td><td>${ar(o.spent)}</td><td>${o.bal==null?'—':ar(o.bal)}</td><td>${ar(o.les)}</td><td>${ar(o.uni)}</td><td>${o.items.length?o.items.map(esc).join('<br>'):'—'}</td></tr>`); }
  else if(T==='shares'){ head='<tr><th>الوقت</th><th>الحساب</th><th>اتشارك عن طريق</th><th>كريدتس</th></tr>';
    rows=H.filter(h=>h.k==='share'&&hit(shWho(h)+' '+sharesName(h.t))).map(h=>`<tr><td>${fmt(h.at)}</td><td dir="ltr" class="u-tx">${esc(shWho(h))}</td><td>${esc(sharesName(h.t))}</td><td>+${ar(h.n)}</td></tr>`); }
  else { head='<tr><th>الوقت</th><th>الحساب</th><th>الطالب</th><th>اتفتح إيه</th><th>كريدتس</th></tr>';
    rows=H.filter(h=>/^unlock/.test(h.k)&&hit(shWho(h)+' '+(h.kid||'')+' '+shItem(h.id))).map(h=>`<tr><td>${fmt(h.at)}</td><td dir="ltr" class="u-tx">${esc(shWho(h))}</td><td>${esc(h.kid||'—')}</td><td>${esc(shItem(h.id))}</td><td>${ar(-h.n)}</td></tr>`); }
  $('#sh-head').innerHTML=head; $('#sh-count').textContent=ar(rows.length)+(T==='acc'?' حساب':' حركة');
  box.innerHTML=rows.length?rows.join(''):'<tr><td colspan="8"><p class="empty">مفيش بيانات لسه.</p></td></tr>'; }
$$('#sh-tabs button').forEach(b=>b.addEventListener('click',()=>{ SH.t=b.dataset.h; drawShares(); })); $('#sh-q').addEventListener('input',drawShares);

/* ---------- reports (2026-11-06): "report a problem" flags from the app (js/report.js). Server: GET api/admin/reports, POST api/admin/report/<id>; no server: this device's es.reports ---------- */
const RPTAB={read:'الدرس',words:'الكلمات',quiz:'أسئلة الكتاب',booklet:'الكُتيب',workbook:'كتاب التقييمات',grammar:'القواعد',exam:'ورقة تقييم'};
const RPKIND={answer:'الإجابة غلط',picture:'الصورة غلط',sound:'الصوت غلط',text:'كلمة مكتوبة غلط',other:'حاجة تانية'};
const apiPost=(path,body)=>fetch(S.api+AQ(path),{method:'POST',credentials:'include',headers:hdr(),body:JSON.stringify(body)}).then(r=>r.ok?r.json():null).catch(()=>null);
async function loadReports(){ const r=await api('/admin/reports?status=all'); if(r&&r.reports){ SRV.reports=r.reports; drawReports(); } }
function reportList(){ if(SRV.reports) return SRV.reports;
  return lsGet('es.reports',[]).map(r=>({id:r.id,at:r.at,status:r.done?'done':'open',subject:r.ctx.subject,unit:r.ctx.unit,lesson:r.ctx.lesson,tab:r.ctx.tab,page:r.ctx.page,ex:r.ctx.ex,kind:r.kind,comment:r.comment,ctx:r.ctx})).reverse(); }
function rpPlace(r){ const c=r.ctx||{}, o=[]; o.push(c.subjectName||r.subject||'');
  if(r.unit!==''&&r.unit!=null) o.push('الوحدة '+ar(r.unit)); if(c.lessonNo!=null&&c.lessonNo!=='') o.push('الدرس '+ar(c.lessonNo)); else if(r.lesson) o.push(r.lesson);
  if(c.lessonTitle) o.push('«'+c.lessonTitle+'»'); if(r.tab) o.push('التبويب: '+(c.tabName||RPTAB[r.tab]||r.tab)); if(c.title) o.push(c.title); if(c.part&&r.tab==='exam') o.push(c.part);
  if(r.page!==''&&r.page!=null) o.push('صفحة '+ar(r.page)); if(r.ex!==''&&r.ex!=null) o.push('سؤال '+ar(r.ex)); else if(c.qp) o.push('السؤال رقم '+ar(c.qp)+(c.qpn?' من '+ar(c.qpn):'')+' في التمرين'); else if(c.qi) o.push('السؤال رقم '+ar(c.qi)+(c.qn?' من '+ar(c.qn):'')+' في التبويب');   // old reports: the number was the place in the whole tab, so it says so
  if(c.word) o.push('الكلمة: '+c.word); if(c.readPage) o.push('صفحة الشاشة '+ar(c.readPage)); return o.filter(Boolean).join(' — '); }
/* who sent the report (2026-12-08): name + email / mobile + the student; tapping opens that account in المستخدمين. Old reports without an account show «غير معروف». */
function repWho(r){ const kid=r.ctx&&r.ctx.child&&r.ctx.child.name, hint=r.p_email||r.p_phone||r.parent||'';
  if(!r.pid&&!r.parent) return '<p class="rep-who none">المبلّغ: غير معروف</p>';
  const bits=[r.parent,r.p_email,r.p_phone].filter(Boolean).map(esc).join(' — ')||'حساب';
  return `<p class="rep-who"><button type="button" class="rep-u" data-pid="${esc(r.pid||'')}" data-hint="${esc(hint)}">المبلّغ: ${bits}${kid?' — الطالب: '+esc(kid):''}</button></p>`; }
/* deep link per report (2026-12-18): opens the reported place in the browser; the app reads ?go=<subject>/<lesson folder>/<tab>[/p<book page>] (js/deeplink.js). iPhone opens links in Safari, never inside the installed Home Screen app (iOS cannot jump into a PWA). */
const RPORIGIN={study:'https://easystudy.marwasleem.workers.dev',words:'https://easywords.marwasleem.workers.dev'};
function repLink(r){ const g=r.ctx&&r.ctx.go; if(r.app==='words'||window.ADMIN_WORDS) return ''; if(!g||/^\/*$/.test(g)||!g.split('/')[0]) return ''; const u=RPORIGIN.study+'/?go='+encodeURIComponent(g).replace(/%2F/g,'/');
  return `<p class="rep-who"><a class="rep-go" href="${esc(u)}" target="_blank" rel="noopener">فتح مكان البلاغ في التطبيق ↗</a></p>`; }
function goUser(pid,hint){ const q=$('#u-q'); if(q) q.value=hint||''; showTab('users'); drawUsers();
  const sel='#users tr[data-p="'+String(pid).replace(/"/g,'')+'"]';
  setTimeout(()=>{ const tr=pid&&$(sel); if(!tr) return; tr.scrollIntoView({block:'center',behavior:'smooth'}); $$(sel).forEach(x=>x.classList.add('u-hl')); setTimeout(()=>$$('#users .u-hl').forEach(x=>x.classList.toggle('u-hl',false)),3500); },150); }
function drawReports(){
  const all=reportList(), st=$('#rp-status').value, sj=$('#rp-subj'), cur=sj.value, q=$('#rp-q').value.trim().toLowerCase();
  const subs=[...new Set(all.map(r=>r.subject).filter(Boolean))];
  sj.innerHTML='<option value="">كل المواد</option>'+subs.map(x=>`<option value="${esc(x)}">${esc(((COURSE&&COURSE.subjects.find(s=>s.id===x))||{}).name||x)}</option>`).join(''); sj.value=subs.includes(cur)?cur:'';
  const open=all.filter(r=>r.status!=='done').length, b=$('#repBadge'); b.hidden=!open; b.textContent=ar(open);
  const L=all.filter(r=>(st==='all'||(st==='done')===(r.status==='done'))&&(!sj.value||r.subject===sj.value)&&(!q||(r.comment+' '+rpPlace(r)).toLowerCase().includes(q)));
  $('#rp-count').textContent=ar(L.length)+' بلاغ';
  $('#reports').innerHTML=L.length?L.map(r=>`<div class="rep${r.status==='done'?' done':''}" data-id="${esc(r.id)}">
    <div class="rep-top"><b>${esc(rpPlace(r))}</b><span class="rep-at">${fmt(r.at)}</span></div>
    ${r.kind?`<span class="rep-kind">${esc(RPKIND[r.kind]||r.kind)}</span>`:''}${r.comment?`<p class="rep-c">${esc(r.comment)}</p>`:'<p class="rep-c none">من غير تعليق</p>'}
    ${repWho(r)}
    ${repLink(r)}
    ${r.ctx&&r.ctx.task?`<p class="rep-t">${esc(r.ctx.task)}</p>`:''}
    <div class="rep-act"><button data-s="${r.status==='done'?'open':'done'}">${r.status==='done'?'رجّعيه مفتوح':'اتحل ✓'}</button></div></div>`).join(''):'<p class="empty">مفيش بلاغات.</p>';
  $$('#reports .rep-u').forEach(b=>b.addEventListener('click',()=>goUser(b.dataset.pid,b.dataset.hint)));
  $$('#reports .rep').forEach(d=>$('.rep-act button',d).addEventListener('click',async e=>{ const id=d.dataset.id, s=e.target.dataset.s;
    if(SRV.reports){ const ok=await apiPost('/admin/report/'+id,{status:s}); if(!ok) return toast('مش متاح دلوقتي، حاولي تاني'); if(s==='done') toast(ok.told?'اتحلّت، واتبعت إشعار لصاحب البلاغ':'اتحلّت، والإشعار في التطبيق عند صاحب البلاغ'); const r=SRV.reports.find(x=>x.id===id); if(r) r.status=s; }
    else { const q2=lsGet('es.reports',[]), r=q2.find(x=>x.id===id); if(r){ r.done=s==='done'?1:0; localStorage.setItem('es.reports',JSON.stringify(q2)); } }
    drawReports(); }));
}
['rp-status','rp-subj'].forEach(i=>$('#'+i).addEventListener('change',drawReports)); $('#rp-q').addEventListener('input',drawReports);

/* the notification link picker: subject > unit > lesson or exam > tab. Builds ?go=<subject>[/<lesson folder>[/<tab>]] | /x-<exam id> | unit-<n> (js/deeplink.js reads it). Only built lessons are listed. */
const PU_TABS={read:'الدرس',words:'الكلمات',quiz:'أسئلة الكتاب',booklet:'الكُتيب',workbook:'كتاب التقييمات',grammar:'القواعد'};
const PU_APP=[['@notifications','صفحة الإشعارات'],['@subscription','صفحة الاشتراك'],['@invite','دعوة صديق (الكريدت)'],['@account','حساب ولي الأمر']];   // places of the app that are not a subject (js/deeplink.js)
/* the link picker is a COLLAPSED TREE (Ahmed 2026-12-23): subject > unit > lessons + that unit's tests / revisions (no book pages); a unit that only holds papers (e.g. English AL «Final Revision» with Model 1..5) opens to its papers.
   Picking a leaf fills the link: ?go=<subject>[/<lesson folder>[/<tab>]] | /x-<exam id> | /unit-<n> | @place (js/deeplink.js reads it). A lesson also offers its tabs. Only built lessons are listed. */
let PU_SEL='';   // the chosen link (go value, '' = the app's home page)
function puUnitName(u){ return u.label||u.title||('الوحدة '+ar(u.unit)); }
function puTabsOf(l){ const ks=(l.tabs&&l.tabs.length?l.tabs:Object.keys(l.pages||{}).filter(k=>(l.pages[k]||[]).length)); return ks.filter(k=>PU_TABS[k]); }
function puLink(go){ PU_SEL=go||''; $('#pu-url').value=PU_SEL?'/?go='+PU_SEL:''; let nm=''; document.querySelectorAll('#pu-tree .pu-leaf').forEach(b=>{ const on=b.dataset.go===PU_SEL; b.classList.toggle('on',on); if(on&&!nm) nm=b.dataset.name; }); $('#pu-pick').textContent=PU_SEL?'المختار: '+nm:'المختار: الصفحة الرئيسية للتطبيق (من غير مكان)'; }
function puLeaf(go,name,cls){ return `<button type="button" class="pu-leaf ${cls||''}" data-go="${esc(go)}" data-name="${esc(name)}">${esc(name)}</button>`; }
const puNode=(title,inner,cls)=>`<details class="pu-n ${cls||''}"><summary>${esc(title)}</summary><div class="pu-in">${inner}</div></details>`;
function puUnitHtml(s,un){ let h=puLeaf(s.id+'/unit-'+un.unit,'خريطة '+puUnitName(un)+' كلها','map');
  (s.lessons||[]).filter(l=>l.unit===un.unit&&l.built&&!l.hidden).forEach(l=>{
    const tabs=puTabsOf(l), ex=(l.exams||[]);
    h+=puNode('الدرس '+ar(l.lesson)+' — '+l.title,puLeaf(s.id+'/'+l.folder,'الدرس '+ar(l.lesson)+' من أوله')+tabs.map(k=>puLeaf(s.id+'/'+l.folder+'/'+k,'الدرس '+ar(l.lesson)+' › '+PU_TABS[k])).join('')+ex.map(e=>puLeaf(s.id+'/x-'+e.id,'اختبار: '+(e.title||e.label)+' (مع الدرس '+ar(l.lesson)+')','ex')).join(''),'les'); });
  (un.exams||[]).forEach(e=>{ h+=puLeaf(s.id+'/x-'+e.id,(un.exams.length>1?puUnitName(un)+' › ':'اختبار: ')+(e.title||e.label),'ex'); });
  return h; }
function puInit(){ if(!COURSE||!COURSE.subjects.some(x=>x.lessons)||$('#pu-tree').dataset.ok) return;   // waits for the lesson lists
  $('#pu-tree').dataset.ok=1;
  let h=puLeaf('','الصفحة الرئيسية للتطبيق (من غير مكان)','home')+(window.ADMIN_WORDS?'':PU_APP.map(([g,n])=>puLeaf(g,n)).join(''));
  COURSE.subjects.filter(x=>x.lessons).forEach(s=>{ h+=puNode(s.name,(s.units||[]).map(un=>puNode(puUnitName(un),puUnitHtml(s,un),'unit')).join(''),'subj'); });
  $('#pu-tree').innerHTML=h; puLink(''); }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('#pu-tree .pu-leaf'); if(b) puLink(b.dataset.go); });

/* ---------- notifications (2026-11-09): written and sent by hand only. Server: GET api/admin/push, POST api/admin/push/send, POST api/admin/push/deliver/<id> ---------- */
async function loadPush(){ const r=await api('/admin/push'); const c=$('#pu-count');
  if(!r){ c.textContent='الإشعارات مش متاحة دلوقتي. اتأكدي من الإنترنت وكلمة السر.'; $('#pu-list').innerHTML=''; return; }
  const st=r.stats||{}; c.textContent=ar(r.subs)+' جهاز مفعّل الإشعارات'+(st.parents?' ('+ar(st.parents)+' حساب)':'')+'\n📲 نزّلوا التطبيق على الشاشة الرئيسية: '+ar(st.installs||0)+' جهاز'+(st.installParents?' ('+ar(st.installParents)+' حساب)':'')+' — بتتحسب من التحديث ده، وأي جهاز بيتحسب أول مرة يفتح فيها التطبيق من الأيقونة'+(r.ready?'':'\n⚠️ الإشعارات لسه مش جاهزة للإرسال')+(PU_RES?'\n'+PU_RES:''); c.style.whiteSpace='pre-line';
  $('#pu-list').innerHTML=r.msgs.length?r.msgs.map(m=>`<div class="rep"><div class="rep-top"><b>${esc(m.title)}</b><span class="rep-at">${fmt(m.at)}</span></div><p class="rep-c">${esc(m.body)}</p>${m.im?'<span class="rep-kind">📷 مع صورة</span> ':''}<span class="rep-kind">وصلت لـ ${ar(m.sent)} جهاز${m.gone?' — اتشال '+ar(m.gone)+' جهاز مقفول':''}</span></div>`).join(''):'<p class="empty">لسه ما بعتّيش حاجة.</p>'; }
/* the picture of a notification (2026-12-08): shrunk here to at most 720 px wide and a JPEG under ~100 KB; the server keeps it with the message */
let PU_IMG='', PU_CODES={}, PU_RES='';   // PU_RES = the result of the last sending, stays on the page
function puShrink(file){ return new Promise(res=>{ const im=new Image(), u=URL.createObjectURL(file); im.onload=()=>{ URL.revokeObjectURL(u);
  let w=im.naturalWidth, h=im.naturalHeight, k=Math.min(1,720/w,720/h); w=Math.round(w*k); h=Math.round(h*k);
  const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,w,h); x.drawImage(im,0,0,w,h);
  let q=.85, d=c.toDataURL('image/jpeg',q); while(d.length>140000&&q>.4){ q-=.1; d=c.toDataURL('image/jpeg',q); }
  if(d.length>140000){ const c2=document.createElement('canvas'); c2.width=Math.round(w*.7); c2.height=Math.round(h*.7); c2.getContext('2d').drawImage(c,0,0,c2.width,c2.height); d=c2.toDataURL('image/jpeg',.6); }
  res(d.length>148000?'':d); }; im.onerror=()=>res(''); im.src=u; }); }
function puImgSet(d){ PU_IMG=d||''; $('#pu-imgprev').hidden=!PU_IMG; if(PU_IMG) $('#pu-imgthumb').src=PU_IMG; if(!PU_IMG) $('#pu-img').value=''; }
$('#pu-img').addEventListener('change',async e=>{ const f=e.target.files[0]; if(!f) return puImgSet(''); const d=await puShrink(f); if(!d) toast('الصورة مش مناسبة، جربي صورة تانية'); puImgSet(d); });
$('#pu-imgdel').addEventListener('click',()=>puImgSet(''));
$('#pu-send').addEventListener('click',async()=>{
  const title=$('#pu-title').value.trim(), body=$('#pu-body').value.trim(), url=$('#pu-url').value.trim(); if(!title||!body) return toast('اكتبي العنوان والنص');
  if(!S.api) return toast('مش متاح دلوقتي، حاولي تاني');
  if(!confirm('تبعتي الإشعار ده لكل الأجهزة المفعّلة؟\n\n'+title+'\n'+body)) return;
  const btn=$('#pu-send'); btn.disabled=true;
  try{ const r=await apiPost('/admin/push/send',{title,body,url,img:PU_IMG}); if(!r||!r.id) return toast('ماتبعتش');
    let left=1, tries=0; PU_CODES={}; while(left>0&&tries++<200){ const d=await apiPost('/admin/push/deliver/'+r.id,{}); if(!d) { toast('وقف في النص، دوسي ابعت تاني'); break; } left=d.left; Object.entries(d.codes||{}).forEach(([k,v])=>PU_CODES[k]=(PU_CODES[k]||0)+v); btn.textContent='بيتبعت… باقي '+ar(left); }
    $('#pu-title').value=$('#pu-body').value=''; puImgSet(''); const cs=Object.entries(PU_CODES); const good=cs.filter(([k])=>k>=200&&k<300).reduce((a,[,v])=>a+v,0), dead=(PU_CODES[404]||0)+(PU_CODES[410]||0), bad=cs.filter(([k])=>!(k>=200&&k<300)&&k!=404&&k!=410);
    PU_RES='آخر إرسال: ظهر في صفحة الإشعارات جوه التطبيق لكل المستخدمين. '+(cs.length?'على الموبايل نفسه: وصل لـ '+ar(good)+' جهاز'+(dead?'، '+ar(dead)+' اشتراكهم انتهى واتشالوا':'')+(bad.length?'، واترفض من خدمة الإشعارات: '+bad.map(([k,v])=>ar(v)+' (رد '+k+')').join('، '):'')+'.':'على الموبايل نفسه: مفيش ولا جهاز مفعّل الإشعارات.'); toast(good?'اتبعت':'شوفي نتيجة الإرسال'); }
  finally{ btn.disabled=false; btn.textContent='ابعت لكل الأجهزة'; loadPush(); } });

/* ---------- tabs + save / download / reset ---------- */
function showTab(p,keep){ const b=$('#tabs button[data-p="'+p+'"]'); if(!b) return; $$('#tabs button').forEach(x=>x.classList.toggle('on',x===b)); $$('.page').forEach(q=>q.hidden=q.id!=='p-'+p); if(!keep){ try{ localStorage.setItem('es.adminTab',p); }catch(e){} try{ history.replaceState(null,'','#'+p); }catch(e){} }
  if(p==='push'&&typeof puInit==='function') puInit();
  if(keep) return; if(p==='stats') drawStats(); if(p==='users') drawUsers(); if(p==='subs') drawSubs(); if(p==='push'){ puInit(); loadPush(); if(typeof aoDraw==='function'&&S) aoDraw(); } if(p==='editors') edLoad(); }
$$('#tabs button').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.p)));
{ let t=location.hash.replace('#',''); if(!t){ try{ t=localStorage.getItem('es.adminTab')||''; }catch(e){} } if(t) showTab(t,true); }   // a refresh stays on the same tab
async function doSave(){ if(LOCKED||!dirty) return; if(saving){ saveAgain=true; return; } saving=true; dirty=false; const snap=JSON.stringify(S);
  try{ let st=0,r=null; try{ const x=await fetch(S.api+AQ('/admin/settings'),{method:'PUT',cache:'no-store',credentials:'include',headers:hdr(),body:snap}); st=x.status; r=await x.json().catch(()=>null); }catch(e){ st=-1; }
    if(!(st===200&&r&&r.ok)){ dirty=true; stat('ما اتحفظش',1); return toast(st===-1?'ما اتحفظش: مفيش اتصال بالسيرفر':(st===401||st===403)?'ما اتحفظش: كلمة السر مش مظبوطة':'ما اتحفظش: السيرفر رجّع خطأ ('+st+(r&&r.error?' '+r.error:'')+')'); }
    const back=await api('/admin/settings'), A=JSON.parse(snap);   // read it back from the server: success is shown only if it is really there
    const same=k=>JSON.stringify(back&&back[k]||null)===JSON.stringify(A[k]||null);
    if(!(back&&back.coins&&same('coins')&&same('subs')&&same('promos')&&same('schoolPerm')&&same('terms')&&same('adminNotify'))){ dirty=true; stat('ما اتحفظش بشكل مؤكد',1); return toast('ما اتحفظش بشكل مؤكد: السيرفر ما رجّعش اللي اتكتب'); }
    if(!saveAgain&&!dirty) stat('اتحفظ ✓'); }
  finally{ saving=false; if(saveAgain){ saveAgain=false; clearTimeout(saveT); saveT=setTimeout(doSave,300); } } }
addEventListener('pagehide',()=>{ if(dirty&&!LOCKED&&S){ try{ fetch(S.api+AQ('/admin/settings'),{method:'PUT',keepalive:true,credentials:'include',headers:hdr(),body:JSON.stringify(S)}); }catch(e){} } });

$$('#stabs button').forEach(b=>b.addEventListener('click',()=>{ $$('#stabs button').forEach(x=>x.classList.toggle('on',x===b)); $$('#p-settings [data-st]').forEach(c=>c.hidden=c.dataset.st!==b.dataset.s); }));
$$('#p-settings [data-st]').forEach(c=>c.hidden=c.dataset.st!=='contact');
boot().catch(e=>{ $('#where').textContent='الصفحة ما اتحمّلتش كاملة، افتحيها تاني.'; });

/* admin password (ADMIN_TOKEN) for use without a domain: kept on this device, sent as Authorization Bearer */
{ const b=document.getElementById('tok'); if(b){ b.hidden=!!tokGet();   // shown only while no password is saved
  b.addEventListener('click',()=>{ const v=prompt('اكتبي كلمة سر لوحة الإدارة.',''); if(v===null) return; try{ if(v.trim()) localStorage.setItem('es.adminToken',v.trim()); else localStorage.removeItem('es.adminToken'); }catch(e){} location.reload(); }); } }

/* ---- المحررين (2026-11-26): editors of the sound / picture libraries. They live on the library Worker (easystudy-recorder); the dashboard signs in there as "admin" with the same admin code. ---- */
const ED={url:'https://easystudy-recorder.marwasleem.workers.dev',tok:''};
const ED_LIBS=[['ar','مكتبة أصوات العربي'],['en','مكتبة أصوات الإنجليزي'],['pics','مكتبة الصور']], ED_MODES=[['ready','الأصوات الجاهزة'],['rec','تسجيل الأصوات']], ED_TABS=[['words','تاب الكلمات'],['texts','تاب محتوى الدروس']], ED_SPLIT=[['split','تعديل تقسيمة الكلمة']];
async function edApi(method,path,body){
  if(!ED.tok){ const r=await fetch(ED.url+'/api/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({user:'admin',pw:tokGet()})}).catch(()=>null); const d=r&&await r.json().catch(()=>null); if(!d||!d.token) return null; ED.tok=d.token; }
  const r=await fetch(ED.url+path,{method,headers:{'x-token':ED.tok,...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined}).catch(()=>null);
  if(r&&r.status===401){ ED.tok=''; return edApi(method,path,body); }
  return r?{ok:r.ok,status:r.status,data:await r.json().catch(()=>({}))}:null;
}
const edChecks=(sel,list,on)=>list.map(([v,t])=>`<label class="sw"><input type="checkbox" data-${sel}="${v}"${on&&on.includes(v)?' checked':''}><span></span> ${t}</label>`).join('');
const edPick=(root,sel)=>[...root.querySelectorAll(`[data-${sel}]`)].filter(c=>c.checked).map(c=>c.dataset[sel]);
async function edLoad(){
  edNotices();
  $('#ed-perm-new').innerHTML='<div>'+edChecks('lib',ED_LIBS)+'</div><div>'+edChecks('mode',ED_MODES)+'</div><div>'+edChecks('tab',ED_TABS,['words','texts'])+edChecks('split',ED_SPLIT,[])+'</div>';
  const r=await edApi('GET','/api/users'), b=$('#ed-body');
  if(!r||!r.ok){ b.innerHTML='<tr><td colspan="6">تعذر الاتصال بخادم المكتبة (تأكدي من كلمة السر)</td></tr>'; return; }
  const us=r.data.users||[]; b.innerHTML=us.length?us.map(u=>`<tr data-u="${esc(u.user)}"><td dir="ltr"><b>${esc(u.user)}</b></td><td>${edChecks('lib',ED_LIBS,u.libs)}</td><td>${edChecks('mode',ED_MODES,u.modes)}</td><td>${edChecks('tab',ED_TABS,u.tabs||['words','texts'])+edChecks('split',ED_SPLIT,u.split?['split']:[])}</td><td><input type="text" dir="ltr" class="ed-pw" placeholder="تغيير الباسورد" autocomplete="off"></td><td><button type="button" data-a="save">حفظ</button> <button type="button" class="u-del" data-a="del">حذف</button></td></tr>`).join(''):'<tr><td colspan="6">لا يوجد محررين بعد</td></tr>';
  const s=await edApi('GET','/api/source'); edSrc(s&&s.data);
}
function edSrc(s){ s=s||{}; $('#ed-src').innerHTML=[['ar','العربي'],['en','الإنجليزي']].map(([l,t])=>`<div class="sw" style="gap:.6rem"><b>${t}:</b> <button type="button" data-src="${l}:ready" class="${(s[l]||'ready')==='ready'?'sel':''}">طبّق الأصوات الجاهزة</button> <button type="button" data-src="${l}:recorded" class="${s[l]==='recorded'?'sel':''}">طبّق الأصوات المسجلة</button></div>`).join(''); }
$('#ed-add').addEventListener('click',async()=>{ const u=$('#ed-u').value.trim().toLowerCase(), p=$('#ed-p').value.trim(), m=$('#ed-msg');
  if(!/^[a-z0-9_.\-]{2,32}$/.test(u)) return m.textContent='اسم المستخدم: حروف إنجليزي وأرقام (2 إلى 32)';
  if(p.length<6) return m.textContent='الباسورد 6 حروف على الأقل';
  const r=await edApi('POST','/api/users',{user:u,pw:p,libs:edPick($('#ed-perm-new'),'lib'),modes:edPick($('#ed-perm-new'),'mode'),tabs:edPick($('#ed-perm-new'),'tab'),split:edPick($('#ed-perm-new'),'split').length>0});
  if(r&&r.ok){ m.textContent='اتضاف المحرر ✓'; $('#ed-u').value=''; $('#ed-p').value=''; edLoad(); } else m.textContent=r&&r.status===409?'اليوزر ده موجود':'ما اتضافش، جربي تاني'; });
$('#ed-body').addEventListener('click',async e=>{ const b=e.target.closest('button'); if(!b) return; const tr=b.closest('tr'), u=tr.dataset.u, m=$('#ed-msg');
  if(b.dataset.a==='del'){ if(!(await ask('حذف المحرر «'+u+'» نهائيًا؟ هيتسجّل خروجه فورًا.','حذف'))) return; const r=await edApi('DELETE','/api/users/'+encodeURIComponent(u)); m.textContent=r&&r.ok?'اتحذف ✓':'ما اتحذفش'; edLoad(); }
  if(b.dataset.a==='save'){ const pw=tr.querySelector('.ed-pw').value.trim(); if(pw&&pw.length<6) return m.textContent='الباسورد 6 حروف على الأقل';
    const r=await edApi('PUT','/api/users/'+encodeURIComponent(u),{libs:edPick(tr,'lib'),modes:edPick(tr,'mode'),tabs:edPick(tr,'tab'),split:edPick(tr,'split').length>0,...(pw?{pw}:{})}); m.textContent=r&&r.ok?'اتحفظت الصلاحيات ✓':'ما اتحفظتش'; if(r&&r.ok) edLoad(); } });
$('#ed-src').addEventListener('click',async e=>{ const b=e.target.closest('[data-src]'); if(!b) return; const [l,v]=b.dataset.src.split(':'); const r=await edApi('PUT','/api/source',{[l]:v}); if(r&&r.ok){ edSrc(r.data); toast('اتطبّق على التطبيقين'); } else toast('ما اتطبقش، جربي تاني'); });
const NT_T={split:'تقسيمة مقاطع','sound':'تسجيل/رفع صوت','sound-mute':'كتم صوت','sound-del':'حذف صوت'};
async function edNotices(){ const r=await edApi('GET','/api/notices'), L=(r&&r.ok&&r.data.items)||[], bd=$('#edBadge'); if(bd){ bd.hidden=!L.length; bd.textContent=L.length; } const c=$('#ed-notices-card'); if(!c) return; c.hidden=!L.length;
  $('#ed-notices').innerHTML=L.map(x=>`<div class="row" style="gap:.6rem;align-items:center"><span>${NT_T[x.type]||esc(x.type)} (${x.lib==='ar'?'عربي':'إنجليزي'}): <b dir="auto">${esc(String(x.label||''))}</b>${x.parts?' ('+esc(x.parts.join('-'))+')':''} — ${esc(x.by||'')}</span><button type="button" data-nt="${esc(x.id)}">تم</button></div>`).join(''); }
$('#ed-notices')&&$('#ed-notices').addEventListener('click',async e=>{ const b=e.target.closest('[data-nt]'); if(!b) return; await edApi('DELETE','/api/notices?id='+encodeURIComponent(b.dataset.nt)); edNotices(); });
edNotices();
if(!$('#p-editors').hidden) edLoad();   // opened straight on this tab (refresh / #editors)


/* ---------- ADMIN notifications + red counters (2026-12-08, Ahmed) ----------
   Counters: الاشتراكات = subscriptions waiting for activation; المستخدمين = accounts created since this device last opened the tab (first run: nothing counts).
   Push: this page is installed on the phone's Home Screen; the button below subscribes THIS device (service worker admin/sw-admin.js, scope /admin/). Server: POST /admin/push/sub-admin. */
const NB_KEY='es.adminUsersSeen';
function nbUpdate(){
  const seen=+(localStorage.getItem(NB_KEY)||0); if(!seen) localStorage.setItem(NB_KEY,String(Date.now()));
  const us=seen?(SRV.accounts||[]).filter(a=>(typeof a.created==='string'?Date.parse(a.created):+a.created)>seen).length:0, sb=(SRV.subs||[]).filter(x=>x.st==='pending').length;
  const set=(id,n)=>{ const b=$(id); if(b){ b.hidden=!n; b.textContent=n>99?'99+':ar(n); } };
  set('#usBadge',us); set('#sbBadge',sb);
  const rp=(SRV.reports||[]).filter(r=>r.status==='open').length;   // open reports count too (the icon badge = users + waiting subscriptions + open reports)
  try{ if(navigator.setAppBadge){ (us+sb+rp)?navigator.setAppBadge(us+sb+rp):navigator.clearAppBadge(); } }catch(e){}
  try{ caches.open('adm-state').then(c=>c.put('/__since',new Response(String(+(localStorage.getItem(NB_KEY)||0))))); }catch(e){}   // for the service worker (badge while the page is closed)
}
const nbSeenUsers=()=>{ localStorage.setItem(NB_KEY,String(Date.now())); nbUpdate(); };
$('#tabs button[data-p="users"]').addEventListener('click',()=>setTimeout(nbSeenUsers,50));
const _drawU=drawUsers, _drawS=drawSubs;
drawUsers=function(){ const r=_drawU.apply(this,arguments); nbUpdate(); return r; };
drawSubs=function(){ const r=_drawS.apply(this,arguments); nbUpdate(); return r; };
let nbBusy=false;
async function nbRefresh(){ if(nbBusy||!S.api||LOCKED||document.hidden) return; nbBusy=true; try{ await refreshUsers(); await loadReports(); nbUpdate(); }catch(e){} nbBusy=false; }
setInterval(nbRefresh,60000); document.addEventListener('visibilitychange',()=>{ if(!document.hidden) nbRefresh(); });
const apIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const apStand=navigator.standalone===true||(matchMedia&&matchMedia('(display-mode: standalone)').matches);
const apKey=k=>{ const p='='.repeat((4-k.length%4)%4), r=atob((k+p).replace(/-/g,'+').replace(/_/g,'/')); return Uint8Array.from(r,c=>c.charCodeAt(0)); };
// NOTE (2026-12-22 root cause): navigator.serviceWorker.ready never resolves here, because scope /admin/ does NOT cover the page /admin.html and no other worker controls it: the button hung silently. So we wait on the registration's own worker, with a time limit.
async function apReg(){ const reg=await navigator.serviceWorker.register('admin/sw-admin.js',{scope:'/admin/'}); if(reg.active) return reg;
  const w=reg.installing||reg.waiting; if(!w) throw new Error('الـ worker مش موجود بعد التسجيل');
  await new Promise((ok,no)=>{ const t=setTimeout(()=>no(new Error('الـ worker ما اشتغلش خلال ١٠ ثواني (الحالة: '+w.state+')')),10000); const chk=()=>{ if(w.state==='activated'){ clearTimeout(t); ok(); } else if(w.state==='redundant'){ clearTimeout(t); no(new Error('الـ worker اتلغى')); } }; w.addEventListener('statechange',chk); chk(); });
  return reg; }
const apLog=t=>{ const o=$('#ap-testout'); if(o){ o.hidden=false; o.textContent=t; } };
/* the button can say «شغّالة» while the server no longer holds this device (it drops a device that Apple says is dead) or holds it with an old key: once per opening the device is saved again, and renewed when needed (2026-12-23) */
let AP_SYNC=false;
async function apSync(sub){ if(AP_SYNC) return; AP_SYNC=true;
  try{ const k=await post('/push/key'); if(!k||!k.key){ AP_SYNC=false; return; } const want=apKey(k.key), c=sub.options&&sub.options.applicationServerKey, same=!c||(new Uint8Array(c).length===want.length&&new Uint8Array(c).every((v,i)=>v===want[i]));
    const save=s=>apiPost('/admin/push/sub-admin',{endpoint:s.endpoint}); let r=same?await save(sub):null;
    if(same&&!r){ AP_SYNC=false; return; }
    if(!same||(r.isNew&&localStorage.getItem('es.adminPushEp')===sub.endpoint)){ const old=sub.endpoint, reg=await apReg(); await sub.unsubscribe(); await apiPost('/admin/push/sub-admin',{endpoint:old,off:1}); sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:want}); await save(sub); }
    localStorage.setItem('es.adminPushEp',sub.endpoint);
  }catch(e){ apLog('الجهاز محتاج يتفعّل تاني: دوسي «وقّفي» وبعدين «فعّلي» ('+String(e&&e.message||e).slice(0,100)+')'); } }
async function apState(){
  const st=$('#ap-st'), b=$('#ap-btn'); if(!st) return;
  if(!('serviceWorker' in navigator)||!('PushManager' in window)&&!apIOS){ st.textContent='المتصفح ده مش بيدعم الإشعارات'; b.hidden=true; return; }
  if(apIOS&&!apStand){ st.textContent='افتحي الداشبورد من أيقونة الشاشة الرئيسية الأول (مش من Safari)'; b.hidden=true; return; }
  let sub=null; try{ const r=await navigator.serviceWorker.getRegistration('/admin/'); sub=r&&await r.pushManager.getSubscription(); }catch(e){}
  const on=!!sub&&Notification.permission==='granted';
  st.textContent=on?'إشعارات الأدمن شغّالة على الجهاز ده':(Notification.permission==='denied'?'الإشعارات متقفلة من إعدادات الجهاز':'الإشعارات مش مفعّلة على الجهاز ده');
  if(on&&S&&S.api&&!LOCKED) apSync(sub);
  b.hidden=false; b.textContent=on?'وقّفي إشعارات الأدمن':'فعّلي إشعارات الأدمن'; b.dataset.on=on?'1':''; }
$('#ap-btn').addEventListener('click',async()=>{
  const b=$('#ap-btn'); b.disabled=true; let step='';
  try{
    if(b.dataset.on){ step='وقف'; const reg=await apReg(), cur=await reg.pushManager.getSubscription(); if(cur){ await apiPost('/admin/push/sub-admin',{endpoint:cur.endpoint,off:1}); await cur.unsubscribe(); } toast('اتوقفت'); }
    else{
      // iOS shows the permission prompt ONLY when it is asked straight from the tap: so this is the very first thing, before any await
      apLog('الخطوة ١: الإذن…'); step='الإذن'; if(typeof Notification==='undefined') return toast('الجهاز ده مش بيدعم الإشعارات هنا: افتحي الداشبورد من أيقونة الشاشة الرئيسية');
      const perm=Notification.permission==='default'?await Notification.requestPermission():Notification.permission;
      if(perm==='denied') return toast('الإشعارات متقفلة: إعدادات الآيفون ← الإشعارات ← Admin ← اسمحي بالإشعارات');
      if(perm!=='granted') return toast('ما وافقتيش على الإذن');
      apLog('الخطوة ٢: إذن الإشعارات = '+perm+'. تسجيل الـ service worker…'); step='تسجيل الخدمة'; const reg=await apReg();
      apLog('الخطوة ٣: الـ worker اشتغل. بنجيب مفتاح السيرفر…'); step='مفتاح السيرفر'; const k=await post('/push/key'); if(!k||!k.key){ apLog('فشل عند «مفتاح السيرفر»: السيرفر ما ردّش أو مفتاح VAPID مش متضبط'); return; }
      apLog('الخطوة ٤: بنشترك عند Apple…'); step='الاشتراك'; const cur=await reg.pushManager.getSubscription(), s=cur||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:apKey(k.key)});
      apLog('الخطوة ٥: الاشتراك تم ('+new URL(s.endpoint).host+'). بنحفظ الجهاز على السيرفر…'); step='حفظ الجهاز'; const r=await apiPost('/admin/push/sub-admin',{endpoint:s.endpoint}); if(r&&r.ok){ localStorage.setItem('es.adminPushEp',s.endpoint); apLog('✔ اتفعّلت: الجهاز اتسجّل على السيرفر. دوسي «جرّبي إشعار الأدمن دلوقتي».'); toast('اتفعّلت'); } else apLog('فشل عند «حفظ الجهاز»: السيرفر رفض الطلب (كلمة السر/الدخول؟)');
    }
  }catch(e){ apLog('فشل عند «'+step+'»: '+String(e&&e.name||'')+' — '+String(e&&e.message||e).slice(0,160)); toast('ما اتفعلتش ('+step+')'); }
  finally{ b.disabled=false; apState(); } });
$('#ap-test').addEventListener('click',async()=>{ const b=$('#ap-test'), o=$('#ap-testout'); b.disabled=true; o.hidden=false; o.textContent='بنبعت…';
  try{ const r=await apiPost('/admin/push/test',{}); if(!r){ o.textContent='السيرفر ما ردّش: اتأكدي من الإنترنت وكلمة السر'; return; }
    if(!r.keys){ o.textContent='مفاتيح الإشعارات (VAPID) مش متضبطة على السيرفر'; return; }
    const why=d=>d.status>=200&&d.status<300?'اتقبل من خدمة الإشعارات ✔ (المفروض يظهر على الموبايل خلال ثواني)':d.status===404||d.status===410?'الاشتراك ده منتهي واتشال: دوسي «فعّلي إشعارات الأدمن» تاني':d.status===403||d.status===401?'خدمة الإشعارات رفضت مفتاح السيرفر (VAPID): اتأكدي من VAPID_SUBJECT ('+(r.subject||'')+')':d.status===0?'مفيش رد من خدمة الإشعارات '+(d.text||''):'رد غريب '+d.status+' '+(d.text||'');
    o.textContent=r.devices.length?r.devices.map((d,i)=>'جهاز '+ar(i+1)+' ('+d.host+'): '+why(d)).join('\n'):'مفيش ولا جهاز أدمن متسجّل على السيرفر. دوسي «فعّلي إشعارات الأدمن» من أيقونة Admin على الشاشة الرئيسية.';
  }catch(e){ o.textContent='حصل خطأ: '+String(e&&e.message||e).slice(0,80); } finally{ b.disabled=false; } });
apState();
if('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message',e=>{ const d=e.data||{}; if(d.type==='admin-refresh') nbRefresh(); if(d.type==='admin-go'){ const g=(/[?&]go=(\w+)/.exec(d.url)||[])[1]; if(g) showTab(g); nbRefresh(); } });
{ const g=(/[?&]go=(\w+)/.exec(location.search)||[])[1]; if(g&&$('#tabs button[data-p="'+g+'"]')) setTimeout(()=>showTab(g),400); }

/* which admin notices reach the phone (2026-12-09): S.adminNotify {signup,sub,share,remind,remindHours}; saved with the settings (autosave); read by the Worker (adminOpts) from the Easy Study settings */
function aoDraw(){ const o=(S&&S.adminNotify)||{}, c=$('#ap-opts'); if(!c) return; c.hidden=!!window.ADMIN_WORDS;
  $('#ao-signup').checked=o.signup!==false; $('#ao-sub').checked=o.sub!==false; $('#ao-report').checked=o.report!==false; $('#ao-share').checked=o.share===true; $('#ao-remind').checked=o.remind!==false; $('#ao-hours').value=String(o.remindHours||12); $('#ao-hours').disabled=!$('#ao-remind').checked; }
['signup','sub','report','share','remind'].forEach(k=>$('#ao-'+k).addEventListener('change',e=>{ S.adminNotify=S.adminNotify||{}; S.adminNotify[k]=e.target.checked; $('#ao-hours').disabled=!$('#ao-remind').checked; mark(); }));
$('#ao-hours').addEventListener('change',e=>{ S.adminNotify=S.adminNotify||{}; S.adminNotify.remindHours=+e.target.value; mark(); });
aoDraw(); $('#tabs button[data-p="push"]').addEventListener('click',aoDraw);
