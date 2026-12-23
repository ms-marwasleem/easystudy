/* TERMS (Ahmed 2026-12-23) — the school term of a student. ONE place for: which terms exist and are visible, the term of the student, switching, the selector under the logo
   and the «Term 2 is available» notice. Rules: a term shows only when it is enabled (data/terms.json, the dashboard setting settings.terms overrides it) AND its course file has built subjects;
   until then NOTHING of Term 2 is visible and none of its files are downloaded. A student's term is kid.term ('t2' or nothing = Term 1); a new student starts in the active term.
   Progress of Term 2 is kept apart from Term 1 (key prefix es.kid.<id>.t2.). The term follows the app's course file: COURSE.term decides the subscription term (subs.js subTermNow). */
let TERMS=null, T2COURSE=null;
const TERM_DEF={active:'t1',terms:[{id:'t1',en:'Term 1',ar:'الترم الأول',enabled:true,course:'data/course.json'},{id:'t2',en:'Term 2',ar:'الترم التاني',enabled:false,course:'term2/data/course.json'}]};
const termCfg=id=>{ const t=(TERMS||TERM_DEF).terms.find(x=>x.id===id)||{}, o=((typeof ESET!=='undefined'&&ESET&&ESET.terms)||{})[id]; return {...t,enabled:o&&o.enabled!=null?!!o.enabled:!!t.enabled}; };
async function termsLoad(){
  try{ TERMS=await get('data/terms.json'); }catch(e){ TERMS=TERM_DEF; }
  try{ if(typeof ESET_P!=='undefined') await ESET_P; }catch(e){}
  try{ if(termCfg('t2').enabled) T2COURSE=await get(termCfg('t2').course||'term2/data/course.json'); }catch(e){ T2COURSE=null; }
  try{ if(termOn('t2')&&typeof SUBT!=='undefined'&&!SUBT.some(x=>x[0]==='t2')) SUBT.push(['t2','الترم التاني'],['t2m','اشتراك شهري']); }catch(e){}   // the subscription page offers Term 2 (when the dashboard has its price)
}
const termOn=id=>id==='t1'||(termCfg(id).enabled&&!!T2COURSE&&(T2COURSE.subjects||[]).some(s=>s&&!s.hidden));
const termList=()=>((TERMS||TERM_DEF).terms).filter(t=>termOn(t.id));
function termActive(){ try{ const o=(typeof ESET!=='undefined'&&ESET&&ESET.terms&&ESET.terms.active)||(TERMS||TERM_DEF).active; return termOn(o)?o:'t1'; }catch(e){ return 't1'; } }
const kidTerm=k=>(k&&k.term==='t2'&&termOn('t2'))?'t2':'t1';
const kidKeyPrefix=k=>k?`es.kid.${k.id}.${kidTerm(k)==='t2'?'t2.':''}`:'es.kid.';
const termCourseFile=()=>kidTerm(typeof kidNow==='function'?kidNow():null)==='t2'?termCfg('t2').course:'data/course.json';
// change the student's term: Term 1 and Term 2 progress each stay under their own keys, then the app opens again on the other term
function termSwitch(to){ const cur=kidNow(); if(!cur||kidTerm(cur)===to) return; const next={...cur,term:to};
  try{ KID_KEYS.forEach(k=>{ const v=localStorage.getItem(k), a=kidKeyPrefix(cur)+k; if(v==null) localStorage.removeItem(a); else localStorage.setItem(a,v);
    const n=localStorage.getItem(kidKeyPrefix(next)+k); if(n==null) localStorage.removeItem(k); else localStorage.setItem(k,n); }); }catch(e){}
  const K=kids(), k=K.find(x=>x.id===cur.id); if(k){ k.term=to; k.t2seen=true; wlSet('es.kids',K); if(typeof syPushKids==='function') syPushKids(); } location.reload(); }
function termDlg(title,sub,buttons){
  let o=document.getElementById('termDlg'); if(o) o.remove();
  o=document.createElement('div'); o.id='termDlg'; o.className='tdlg'; o.setAttribute('role','dialog');
  o.innerHTML=`<div class="tcard"><h3>${title}</h3>${sub?`<p>${sub}</p>`:''}<div class="tbtns">${buttons.map((b,i)=>`<button type="button" class="pill ${b.on?'':'cream'}" data-i="${i}">${b.label}</button>`).join('')}</div></div>`;
  o.addEventListener('click',e=>{ const b=e.target.closest('[data-i]'); if(b){ o.remove(); buttons[+b.dataset.i].go(); } else if(e.target===o){ o.remove(); } });
  document.body.appendChild(o); }
// the selector under the logo: shown only when there is more than one visible term (today: never)
function termPicker(){ const k=kidNow(), cur=kidTerm(k);
  termDlg('اختار الترم','',termList().map(t=>({label:t.ar+' · '+t.en,on:t.id===cur,go:()=>termSwitch(t.id)}))); }
function termHello(id){ const s=document.getElementById(id); if(!s) return; const many=termList().length>1; s.classList.toggle('tsel',many); s.onclick=many?termPicker:null; if(many) s.setAttribute('role','button'); else s.removeAttribute('role'); }
// once, when Term 2 first becomes available to a student who is still on Term 1
function termNotice(){ try{ const k=kidNow(); if(!k||!termOn('t2')||kidTerm(k)==='t2'||k.t2seen) return;
  const mark=()=>{ const K=kids(), x=K.find(y=>y.id===k.id); if(x){ x.t2seen=true; wlSet('es.kids',K); } };
  termDlg('الترم التاني متاح!','تحبي تنتقلي للترم التاني دلوقتي؟ تقدر ترجع للترم الأول في أي وقت من تحت اللوجو.',[{label:'انتقل للترم التاني',on:1,go:()=>{ mark(); termSwitch('t2'); }},{label:'أكمل الترم الأول',go:mark}]); }catch(e){} }
