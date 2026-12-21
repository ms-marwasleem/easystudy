/* QUESTIONS tab — the number models (box models in QM, quiz.js; drawn through qxGo). All use the sheet of quiz.js (task line, stars, speaker); their help is the bulb next to the answer place (bulb:0).
   Numbers are tapped on a keypad (or on "options"), never typed, so no keyboard opens. Right: celebrate + the answer is said, then on. Wrong: a shake, try again.
   numline = a row of numbers with gaps (book: write the missing number). item: {seq:[1,2,null,4,5,null]} (null = a gap, filled left to right) or {from:1,to:6,gaps:[2,5]} (gap indexes);
             optional "options":[3,6,2,9] (else a keypad 0-10, "max" on the item changes the top number).
   bond    = number tree (book: 5 -> 3 and ?). item: {whole:5, parts:[3,null]} or {whole:null, parts:[3,2]}: tap the missing number. optional "options".
   bigger  = pick the bigger / smaller number. item: {nums:[3,7], find:"bigger"|"smaller", dots:true}; "dots":true shows red dots under each number.
   count   = count the pictures and tap the number. item: {img:"../../pics/apple-toon.png", n:4, options:[3,4,5]} (no options = keypad 0-10); no "img" = red dots; "group":true = the picture already shows all n, shown once. Count pictures are ONE unit repeated: write "img":"../../pics/bee.png#4" (core.js cpicFill) — never a library picture per count. "cols" sets the pictures per row.
   mwrite  = the child WRITES a number sentence or an answer on lines (like the word writing), with the app's own keypad: 0-9 and + − = (no phone keyboard).
             item: {pics, ask, lead:"Addition sentence:", word:"3 + 4 = 7", tail:"bicycles" (a card after the lines), keys:"0123456789+−=" (default digits), askAudio, audio}
             a wrong key: the line shakes with a soft buzz; done: the full sentence is said (audio), then on.
   In link sets an item may have "dots":n instead of "pic" (red dots as the picture), e.g. dots <-> number, number ("word") <-> its word ("text2"). */
const M_WORDS=['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
const mW=n=>M_WORDS[n]!=null?M_WORDS[n]:String(n);
// n red dots (rows of 5) as a picture: a data URI, so link / count need no picture file
function mDots(n,img){ if(n===0) return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 80">${Array.from({length:10},(_,k)=>`<circle cx="${(k%5)*40+20}" cy="${Math.floor(k/5)*40+20}" r="14" fill="none" stroke="#9A8A7A" stroke-width="3"/>`).join('')}</svg>`); const R=5, rows=Math.ceil(n/R), s=40, w=R*s, h=rows*s;
  const c=Array.from({length:n},(_,k)=>`<circle cx="${(k%R)*s+s/2+(Math.floor(k/R)===rows-1?(R-(n-(rows-1)*R))*s/2:0)}" cy="${Math.floor(k/R)*s+s/2}" r="14" fill="#E0412C" stroke="#5A3418" stroke-width="3"/>`).join('');
  return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${c}</svg>`); }
// the keypad / options row; onPick(value, button) -> true when right
function mPad(box,values,onPick,drag){ const row=el('div','qmpad'+(drag?' qmdrag':'')); values.forEach(v=>{ const b=qChBtn(v); b.classList.add('qmn'); b.setAttribute('aria-label',String(v));
  b.addEventListener('click',()=>{ if(qz.busy) return; if(onPick(v,b)){ b.classList.add('on'); } else qxBad(b); }); row.append(b);
  if(drag&&typeof cardDrag==='function') cardDrag(b,String(v),drag.targets,t=>{ if(qz.busy) return; if(drag.drop(t,v,b)) b.classList.add('on'); else qxBad(b); },()=>!qz.busy); }); box.append(row); return row; }   // drag = {targets(), drop(target,v)}: the cards can also be DRAGGED to their place (Ahmed 2026-12-21), a tap still works
// Help: the answer shows faintly in the empty box for a moment, then is wiped; the question never says the answer on its own
function mHelp(box,getCell,getVal){ const h=helpBtn('qxhelp qmhelp');
  h.onclick=()=>{ if(qz.busy) return; const c=getCell(); if(!c) return; const b=$('b',c); b.textContent=getVal(); c.classList.add('peek'); setTimeout(()=>{ if(c.classList.contains('peek')){ c.classList.remove('peek'); if(c.classList.contains('gap')) b.textContent=''; } },1500); }; qHelpHost(h); }
const mKeys=(max=10)=>Array.from({length:max+1},(_,k)=>k);
const mShuffle=a=>{ a=a.slice(); for(let t=0;t<30;t++){ const b=a.slice().sort(()=>Math.random()-.5); if(b.some((v,k)=>v!==a[k])||a.length<2){ a=b; break; } } return a; };

function mNumline(box,q,s,run){
  const seq=q.seq||Array.from({length:q.to-q.from+1},(_,k)=>(q.gaps||[]).includes(k)?null:q.from+k), full=q.full||(q.from!=null?Array.from({length:q.to-q.from+1},(_,k)=>q.from+k):null);
  const ans=q.answers||seq.map((v,k)=>v==null?(full?full[k]:null):null).filter(v=>v!=null);   // with "seq" and no "answers": the gaps are filled from the run of numbers around them
  if(!q.answers&&!full){ const base=seq.find(v=>v!=null), bi=seq.indexOf(base); ans.length=0; seq.forEach((v,k)=>{ if(v==null) ans.push(base+(k-bi)); }); }
  q.word=q.word||seq.map((v,k)=>mW(v==null?ans[seq.slice(0,k).filter(x=>x==null).length]:v)).join(', ');
  const line=el('div','qmline'+(isAr()?' rtl':'')); line.style.setProperty('--n',seq.length); const cells=[];
  seq.forEach(v=>{ const c=el('div','qmcell'+(v==null?' gap':''),`<b>${v==null?'':v}</b>`); line.append(c); cells.push(c); });
  line.append(el('i','qmarrow')); box.append(line); let g=0; const gaps=cells.filter(c=>c.classList.contains('gap'));
  const cur=()=>{ gaps.forEach(c=>c.classList.remove('cur')); g=gaps.findIndex(c=>c.classList.contains('gap')); if(g<0) g=gaps.length; if(gaps[g]) gaps[g].classList.add('cur'); }; cur();
  const fill=(k,v)=>{ const c=gaps[k]; $('b',c).textContent=v; c.classList.remove('cur','gap'); c.classList.add('got'); blip(560+k*60,.05); cur(); if(g>=gaps.length) qxWin(line,q,1600); return true; };
  q.hush=1; mHelp(box,()=>gaps[g]&&gaps[g].classList.contains('gap')?gaps[g]:null,()=>ans[g]);
  mPad(box,q.options?mShuffle(q.options):mKeys(q.max||Math.max(10,...seq.filter(v=>v!=null),...ans)),(v)=>{
    if(v!==ans[g]) return false; return fill(g,v); },
    {targets:()=>gaps.filter(c=>c.classList.contains('gap')), drop:(t,v)=>{ const k=gaps.indexOf(t); if(k<0||v!==ans[k]) return false; return fill(k,v); }});   // DRAG the number card into its box (any box), or tap it
}
function mBond(box,q,s,run){   // ONE look for every language/subject: numbers are written in SQUARE boxes (Ahmed 2026-11-21); the shape never depends on a set's task text or flag

  const parts=q.parts, miss=q.whole==null?-1:parts.findIndex(v=>v==null), ans=miss<0?parts[0]+parts[1]:q.whole-parts[1-miss];
  q.word=q.word||`${mW(miss===0?ans:parts[0])} and ${mW(miss===1?ans:parts[1])} make ${mW(q.whole==null?ans:q.whole)}`;
  if(!q.ask) q.ask=`${miss===0?'what':mW(parts[0])} and ${miss===1?'what':mW(parts[1])} make ${q.whole==null?'what':mW(q.whole)}`;   // the question never says its own answer
  const sent=!!(s.sentence||q.sentence);   // the Assessments book prints "7 and ....... make 10": the question is that SENTENCE and the child types the missing number in its blank (no tree, no squares) - Ahmed 2026-12-04
  let t=el('div','qmbond box'); t.innerHTML=`<svg viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M50 20 L22 44 M50 20 L78 44"/></svg>`;
  const mk=(cls,v)=>{ const c=el('div','qmb '+cls+(v==null?' gap cur':''),`<b>${v==null?'':v}</b>`); t.append(c); return c; };
  const top=mk('top',q.whole), a=mk(isAr()?'r':'l',parts[0]), b=mk(isAr()?'l':'r',parts[1]); let target=q.whole==null?top:miss===0?a:b;
  if(!sent) box.append(t);
  if(/^write /i.test(s.task||'')||s.typed){
    // typed: the number is written straight into its own square (no writing line below, no word-line speaker); the speaker sits beside the question line and says the question (Ahmed 2026-11-16, both subjects)
    const [x,y,w]=[parts[0],parts[1],q.whole].map(v=>v==null?'?':v), qa=isAr()?(miss===0?`كم و${y} يُكوّنان ${w}؟`:miss===1?`${x} و كم يُكوّنان ${w}؟`:`${x} و ${y} يُكوّنان كم؟`):(miss===0?`? and ${y} make ${w}`:miss===1?`${x} and ? make ${w}`:`${x} and ${y} make ?`);
    const row=el('div','qmask'); row.dir=isAr()?'rtl':'ltr'; const sp=el('button','qsay qmaskb',typeof SAY_LN==='string'?SAY_LN:ICON.sound); sp.setAttribute('aria-label','Hear the question'); sp.onclick=()=>{ if(!qz.busy) qSay(); };
    if(sent){ const L=isAr()?['و','يُكوّنان']:['and','make'], num=v=>v==null?'':String(v); const gap=()=>{ const g=el('span','qmgap gap cur','<b></b>'); return g; };
      const sp1=el('span','qmaskt qmsent'); const seq=[[parts[0]],[L[0]],[parts[1]],[L[1]],[q.whole]]; let gp=null;
      seq.forEach(([v],k)=>{ if(k%2===1){ sp1.append(document.createTextNode(' '+v+' ')); return; } if(v==null){ gp=gap(); sp1.append(gp); } else sp1.append(document.createTextNode(num(v))); });
      row.append(sp,sp1); box.append(row); target=gp||target; t=row; }
    else { row.append(sp,el('span','qmaskt',qa)); box.insertBefore(row,t); }
    const qw=$('.qword'); if(qw) qw.hidden=true;
    qxWrite(box,q,s,run,String(ans),()=>{ $('b',target).textContent=ans; target.classList.remove('cur','gap'); target.classList.add('got'); qxWin(t,q,1600); });
    hideHint(); $$('.qxsay',box).forEach(x=>{ x.hidden=true; x.style.display='none'; });   // no "write here" bubble and no second speaker: the number goes straight into the square
    const line=$('.qxline',box); if(line){ line.classList.add('qmhide'); const wd=$('.qxw',line), tp=qxWrite.type;
      qxWrite.type=ch=>{ const before=$$('.lt.got',wd).length; tp(ch); const g=$$('.lt.got',wd); if(g.length>before) $('b',target).textContent=g.map(l=>l.textContent).join(''); else if(ch&&!/\s/.test(ch)) qxBad(t); };
      const inp=$('#qxin'); if(inp) inp.oninput=()=>{ const ch=inp.value.replace(/\s/g,'').slice(-1); inp.value=''; qxWrite.type(ch); }; }
    return; }
  q.hush=1; mHelp(box,()=>target.classList.contains('gap')?target:null,()=>ans);
  mPad(box,(q.options?mShuffle(q.options):mKeys(q.max||10)),(v)=>{ if(v!==ans) return false; $('b',target).textContent=v; target.classList.remove('cur','gap'); target.classList.add('got'); qxWin(t,q,1600); return true; });
}
function mBigger(box,q,s,run){
  // THE choice buttons (quiz.js qChBtn) in the usual choices row; no speaker before the answer (it would say the answer), the Help bulb lights the right one (Marwa 2026-11-04)
  const want=q.find==='smaller'?Math.min(...q.nums):Math.max(...q.nums); q.word=q.word||q.find||'bigger'; q.hush=1;
  const row=el('div','qxchoices qmbig'); q.nums.forEach(n=>{ const b=qChBtn(n); b.dataset.v=n; if(q.dots){ const d=el('span','qmbdots',`<img src="${mDots(n)}" alt="">`); const c=el('div','qmbcol'); c.append(b,d); row.append(c); } else row.append(b);
    b.addEventListener('click',()=>{ if(qz.busy) return; if(n!==want) return qxBad(b); b.classList.add('on'); $$('.qch',row).forEach(x=>x!==b&&x.classList.add('dim')); if(qCircleTask(s)) qRing(b); qxWin(b,q,1600); }); });
  box.append(row);
}
function mCount(box,q,s,run){
  const n=q.n; q.word=q.word||mW(n);  q.hush=1; const grid=el('div','qmcount'+(q.group||q.img?' grp':'')); grid.style.setProperty('--c',q.cols||Math.max(1,Math.min(n,5))); grid.style.setProperty('--r',Math.max(1,Math.ceil(n/(q.cols||Math.max(1,Math.min(n,5))))));
  if(q.img&&q.group){ const im=new Image(); im.src=R_Q(q.img); im.alt=''; grid.append(im); } else if(q.img){ const im=new Image(); im.alt=''; cpicMake(new URL(R_Q(q.img),location.href).href,n).then(u=>{ im.src=u; }); grid.append(im); }   // a unit without "#n": the ONE count-picture helper (core.js) repeats it n times else { const im=new Image(); im.src=mDots(n); im.alt=''; grid.append(im); }
  box.append(grid);
  if(/^write the number/i.test(s.task||'')||s.typed){
    if(s.both){ const duo=el('div','qxduo'); box.append(duo); const pre=el('div','qxline qxpre'); pre.append(qxWordEl(mW(n),null,false,true)); pre.style.order=2; duo.append(pre); }   // both places (number, word) show from the start   // the book's "write the number": the child types it (Help shows it faintly for a moment); "both":true = then types its word too
    qxWrite(box,q,s,run,String(n),s.both?(()=>{ q.word=mW(n); $$('.qxpre',box).forEach(x=>x.remove()); qxWrite(box,q,s,run,mW(n)); }):null); return; }
  mPad(box,(q.options?mShuffle(q.options):mKeys(q.max||Math.max(10,n))),(v)=>{ if(v!==n) return false; qxWin(grid,q,1600); return true; });
}
// an addition sentence written the other way round is right too: "3 + 4 = 7" -> "4 + 3 = 7" when the child starts with the second number (subtraction keeps its order)
const mSwapSum=(w,k)=>{ const m=String(w).match(/^(\d+) \+ (\d+) = (\d+)$/); return m&&m[1]!==m[2]&&k===m[2][0]&&k!==m[1][0]?`${m[2]} + ${m[1]} = ${m[3]}`:null; };
/* a word problem in ONE slide (Ahmed 2026-11-18): the child writes the sentence, then under it the answer choices appear ("Answer: ___") - item.then = {lead, options, answer, askAudio, askSay, audio, word} */
async function mThen(w,st,pad,q,line){ const t=q.then; q.stage=2; qz.busy=true; const run=qz.run; $$('.lt',line).forEach(x=>x.classList.remove('cur')); try{ await qSound(q.audio,q.word); }catch(e){} if(run!==qz.run) return;
  pad.hidden=true; const ans=el('div','qxline mwline mwans'); ans.append(el('span','mwlead',t.lead||'')); const blank=el('span','mwcard mwblank','\u00a0\u00a0\u00a0\u00a0'); ans.append(blank); st.append(ans);
  const chips=el('div','qxchoices mwchips'); w.append(chips); const opts=t.options, wordy=opts.some(o=>[...String(o)].length>2);
  opts.forEach((o,k)=>{ const b=qChBtn(o,wordy); b.dataset.k=k; b.addEventListener('click',()=>{ if(qz.busy||q.solved) return; hideHint(); if(k!==t.answer) return qxBad(b);
      blank.textContent=o; blank.classList.add('got'); $$('.qch',chips).forEach(x=>x!==b&&x.classList.add('dim')); q.audio=t.audio||q.audio; q.word=t.word||q.word; qxWin(ans,q,1700); }); chips.append(b); });
  qz.busy=false; q.sayFn=async()=>{ vStop(); if(q.solved) return qSound(q.audio,q.word); return t.askAudio?qSound(R_Q(t.askAudio),t.askSay||''):undefined; };
  if(qAuto(q)) q.sayFn(); }
function mWrite(box,q,s,run){
  const w=el('div','almcq mwrite'+(q.pics?' haspic':'')); box.append(w);
  if(q.pics){ const pc=el('div','alpics'); q.pics.forEach((p,k)=>{ const f=el('div','alfig'); const im=el('img','',''); im.src=p; im.alt=''; qPicFit(im,(q.picsTall||[])[k]); f.append(im); pc.append(f); }); w.append(pc); }
  const st=el('div','alstem'); w.append(st);
  const sp=el('button','qsay alsp',SAY_LN); sp.setAttribute('aria-label','Listen'); sp.onclick=()=>{ if(!qz.busy) q.sayFn(); };
  if(q.ask){ const a=el('p','alask',''); alToks(a,q.ask); a.append(' ',sp); st.append(a); } else st.append(sp);   // the listen icon at the end of the story (no line of its own)
  const line=el('div','qxline mwline'); if(q.lead) line.append(el('span','mwlead',q.lead));
  let wd=qxWordEl(q.word,null,false,!isAr()); line.append(wd); if(q.tail) line.append(el('span','mwcard',q.tail)); st.append(line);
  const cur=()=>{ $$('.lt',wd).forEach(x=>x.classList.remove('cur')); const n=qxNext(wd); if(n) n.classList.add('cur'); }; cur();
  const pad=el('div','qmpad mwkeys'); w.append(pad);
  [...(q.keys||s.keys||'1234567890')].forEach(k=>{ const b=qChBtn(k); b.classList.add('qmn'); b.dataset.v=k; b.setAttribute('aria-label',k==='−'?'minus':k==='+'?'plus':k==='='?'equals':k);
    b.addEventListener('click',()=>{ if(qz.busy||q.solved||qz.list[qz.i]!==q) return; hideHint(); let n=qxNext(wd); if(!n) return;
      if(k!==arDb(n.textContent)&&!$$('.lt.got',wd).length){ const sw=mSwapSum(q.word,k); if(sw){ q.word=sw; const nw=qxWordEl(sw,null,false,true); wd.replaceWith(nw); wd=nw; n=qxNext(wd); } }   // addition in either order is right: 4 + 3 = 7 as well as 3 + 4 = 7 (Marwa 2026-11-05)
      if(k===arDb(n.textContent)){ qxReveal(wd); blip(560+$$('.lt.got',wd).length*40,.05); cur(); if(qxDone(wd)){ if(q.then) mThen(w,st,pad,q,line); else qxWin(wd,q,1700); } }
      else { wsBad(n); qxBad(line); } }); pad.append(b); });
  q.sayFn=async()=>{ vStop(); if(q.askAudio&&!q.solved) return qSound(R_Q(q.askAudio),q.ask||''); if(q.ask&&!q.solved) return qSound(null,q.ask); return qSound(q.audio,q.word); };   // the auto-played part is the QUESTION only; the answer line plays on the speaker tap or after a right answer
  box._after=()=>{ if(qAuto(q)) return q.sayFn(); };
}
/* line = "Circle the answer" on a LINE of things (book 2-1 What's the Position?): item {unit | img, n (things, or equal slots of the strip), from:"front"|"back", at:k (the k-th thing from that end), group:true ("4 cats from the front") }.
   The child taps the k-th thing (for a group: its last one); right = the frame is drawn round it / round the group, wrong = shake. */
/* ONE source of number pronunciation (Ahmed 2026-11-21): data/math-numbers.json maps each number to its clip in the shared audio library (man voice), per subject (math / math-ar).
   Connect-question rectangles and number rows read it here; nothing else generates number clips. */
let _mn=null; const mathNumsLoad=()=>_mn?Promise.resolve(_mn):fetch('data/math-numbers.json').then(r=>r.ok?r.json():{}).catch(()=>({})).then(j=>_mn=j);
const mathNumSrc=n=>{ const t=_mn&&SUBJECT&&_mn[SUBJECT.id], f=t&&t[String(n)]; return f?'data/'+f:''; };
const arDb=s=>window.arDigitsBack?arDigitsBack(s):s;   // math-ar shows ٠-٩ (js/math-ar.js): turn shown digits back before comparing
const mEnds=()=>isAr()?['أمام','خلف']:['Front','Back'];   // Arabic book: Front at the RIGHT end (css .mlrtl)
const M_ORD_AR=['','الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر'];
const M_ORD_ARF=['','الأولى','الثانية','الثالثة','الرابعة','الخامسة','السادسة','السابعة','الثامنة','التاسعة','العاشرة'];
const mOrd=(k,fem)=>isAr()?((fem?M_ORD_ARF:M_ORD_AR)[k]||String(k)):({1:'1st',2:'2nd',3:'3rd'})[k]||k+'th';
// ordinal mode (book 2-2 "Where is it?"): q.items = the things (library pictures) in a row / column, q.target = the marked thing, q.from = which end counting starts, q.vert = a column,
// q.ends = ["Top","Bottom"] | ["Left","Right"]; the child picks 1st, 2nd, 3rd... (the right one is worked out from target and from).
function mLineOrd(box,q,s,run){
  q.hush=1; q.word=q.word||s.task||''; const n=q.items.length, fr=q.from!=='back', ends=q.ends||mEnds(), ans=fr?q.target+1:n-q.target;
  const w=el('div','mline mlord'+(q.vert?' mlv':'')+(!q.ends&&isAr()?' mlrtl':'')); w.style.setProperty('--n',n); const row=el('div','mlrow'); const lf=el('span','mlend',ends[0]), lb=el('span','mlend',ends[1]); const things=el('div','mlthings');
  q.items.forEach((it,i)=>{ const c=el('div','mlc'+(i===q.target?' mark':'')); const im=new Image(); im.alt=''; im.src=R_Q(it); c.append(im); things.append(c); });
  row.append(lf,things,lb); w.append(row); box.append(w);
  const chips=el('div','qxchoices mlchips'); for(let k=1;k<=n;k++){ const b=qChBtn(mOrd(k,q.fem)); b.dataset.v=k;
    b.addEventListener('click',()=>{ if(qz.busy||q.solved) return; if(k!==ans) return qxBad(b); b.classList.add('on'); $$('.qch',chips).forEach(x=>x!==b&&x.classList.add('dim')); (fr?lf:lb).classList.add('on'); qxWin(w,q,1600); }); chips.append(b); }
  w.append(chips); }
function mLine(box,q,s,run){
  if(q.items) return mLineOrd(box,q,s,run);
  q.hush=1; q.word=q.word||s.task||''; const n=q.n, fr=q.from!=='back';
  const w=el('div','mline'+(isAr()?' mlrtl':'')); w.style.setProperty('--n',n); const row=el('div','mlrow'); const lf=el('span','mlend',mEnds()[0]), lb=el('span','mlend',mEnds()[1]); const things=el('div','mlthings'+(q.img&&!q.unit?' strip':''));
  row.append(lf,things,lb); w.append(row); box.append(w); const btns=[];
  if(q.img&&!q.unit){ const im=new Image(); im.alt=''; im.src=R_Q(q.img); things.append(im); }
  for(let i=0;i<n;i++){ const b=el('button','mlt'); b.setAttribute('aria-label',String(i+1)); if(q.unit){ const im=new Image(); im.alt=''; im.src=R_Q(q.unit); b.append(im); } things.append(b); btns.push(b); }
  const target=fr?q.at-1:n-q.at;
  btns.forEach((b,i)=>b.addEventListener('click',()=>{ if(qz.busy||q.solved) return;
    if(i!==target){ if(fr?i<target:i>target){ b.classList.add('cnt'); b.dataset.n=fr?i+1:n-i; return; } return qxBad(b); }   // counting on the way to the answer (1st, 2nd, 3rd...) is not a mistake; only a thing after it is
   
    b.classList.add('cnt'); b.dataset.n=fr?i+1:n-i;   // the k-th thing gets its number like the ones before it (Ahmed 2026-12-04)
    const sl=q.group?(fr?[0,target]:[target,n-1]):[target,target]; const fb=el('div','mlframe'); fb.style.setProperty('--a',sl[0]); fb.style.setProperty('--b',sl[1]+1); things.append(fb);
    (fr?lf:lb).classList.add('on'); qxWin(w,q,1600); }));
}
QM.line={sheet:'box', noword:1, draw:mLine, help:(q,w)=>q.items?$$('.mlchips .qch',w).filter(b=>+b.dataset.v===(q.from!=='back'?q.target+1:q.items.length-q.target)):$$('.mlt',w).filter((b,i)=>i===(q.from!=='back'?q.at-1:q.n-q.at))};

/* nline = the book's NUMBER LINE 0-20 drawn by the template (Math 7-3). item {ask, options:[..], answer} = the line + a question ("4 more than 11"); item {pet:10, img?, ask, options, answer} = "How far did the cat go?":
   the numbered line on top and a bare line below with the pet standing at its number; the child taps the number. The question sits on a line with the speaker (like the typed bond). The line always runs left to right. */
function mNline(box,q,s,run){
  const X=i=>50+45*i, ans=q.answer, pet=q.pet!=null; q.hush=1; q.word=q.word||String(ans);
  const tk=(y,num)=>Array.from({length:21},(_,i)=>`<path d="M${X(i)} ${y-12} v26" stroke="#444" stroke-width="4"/>${num?`<text x="${X(i)}" y="${y-22}" text-anchor="middle" font-size="27" font-weight="700" fill="#333">${i}</text>`:''}`).join('')+`<path d="M30 ${y} H970" stroke="#444" stroke-width="5" stroke-linecap="round"/>`;
  const H=pet?290:110, img=R_Q(q.img||'../../pics/cat.png');
  const w=el('div','qmnl'); w.innerHTML=`<svg viewBox="0 0 1000 ${H}">${tk(70,1)}${pet?tk(250,0)+`<image href="${img}" x="${X(q.pet)-48}" y="120" width="96" height="116" preserveAspectRatio="xMidYMax meet"/>`:''}</svg>`;
  const row=el('div','qmask'); row.dir=isAr()?'rtl':'ltr'; const sp=el('button','qsay qmaskb',typeof SAY_LN==='string'?SAY_LN:ICON.sound); sp.setAttribute('aria-label','Hear the question'); sp.onclick=()=>{ if(!qz.busy) qSay(); };
  row.append(sp,el('span','qmaskt',q.ask||'')); box.append(row,w); const qw=$('.qword'); if(qw) qw.hidden=true;
  mPad(box,mShuffle(q.options),(v)=>{ if(v!==ans) return false; qxWin(w,q,1600); return true; });
}
/* nlorder = "Put the cards in order from least to greatest" (Math 7-3): the cards lie mixed; tap them from the least; each goes into the next box of the arrow row. item {cards:[15,12,17,13], find?:"greatest" to go the other way}. In Arabic the first box is at the right. */
function mNlorder(box,q,s,run){
  const want=q.cards.slice().sort((a,b)=>q.find==='greatest'?b-a:a-b); q.hush=1; q.word=q.word||want.join(', ');
  const row=el('div','qmask'); row.dir=isAr()?'rtl':'ltr'; const sp=el('button','qsay qmaskb',typeof SAY_LN==='string'?SAY_LN:ICON.sound); sp.setAttribute('aria-label','Hear the question'); sp.onclick=()=>{ if(!qz.busy) qSay(); };
  if(q.ask){ row.append(sp,el('span','qmaskt',q.ask)); box.append(row); }
  /* the cards lie on top as tiles; the child DRAGS each one into its box in the row under them (Ahmed 2026-12-21; same look as the lesson "Try"); a tap puts the card in the first open box if it belongs there */
  const qw=$('.qword'); if(qw) qw.hidden=true;   // ONE speaker only (the one beside the task): the second, centred one said the answer line
  const pool=el('div','qxchoices qmbig qmdrag qmtiles'); box.append(pool);
  const slots=el('div','qmline qmord'+(isAr()?' rtl':'')); slots.style.setProperty('--n',want.length); const cells=want.map(()=>{ const c=el('div','qmcell gap',`<b></b>`); slots.append(c); return c; }); cells[0].classList.add('cur'); box.append(slots);
  let n=0; const open=()=>cells.filter(c=>c.classList.contains('gap')), cur=()=>{ cells.forEach(c=>c.classList.remove('cur')); const f=open()[0]; if(f) f.classList.add('cur'); };
  const put=(b,v,k)=>{ b.classList.add('used','dim'); const c=cells[k]; $('b',c).textContent=v; c.classList.remove('cur','gap'); c.classList.add('got'); blip(560+n*60,.05); n++; cur(); if(n===want.length) qxWin(slots,q,1600); return true; };
  mShuffle(q.cards).forEach(v=>{ const b=qChBtn(v); b.dataset.v=v; b.addEventListener('click',()=>{ if(qz.busy||b.classList.contains('used')) return;
      const k=cells.findIndex(c=>c.classList.contains('gap')); if(v!==want[k]) return qxBad(b); put(b,v,k); });
    if(typeof cardDrag==='function') cardDrag(b,String(v),()=>open(),t=>{ if(qz.busy||b.classList.contains('used')) return; const k=cells.indexOf(t); if(k<0||want[k]!==v) return qxBad(b); put(b,v,k); },()=>!qz.busy);
    pool.append(b); });
}
QM.nline={sheet:'box', draw:mNline, help:(q,w)=>$$('.qmn',w).filter(b=>b.getAttribute('aria-label')===String(q.answer)).slice(0,1)};   // Help (every type has one, Ahmed 2026-12-18): the right number lights
QM.nlorder={sheet:'box', draw:mNlorder, help:(q,w)=>{ const want=q.cards.slice().sort((a,b)=>q.find==='greatest'?b-a:a-b), g=$$('.qmbig [data-v].used',w).length; return $$('.qmbig [data-v]:not(.used)',w).filter(b=>b.dataset.v===String(want[g])).slice(0,1); }};   // Help: the next card in order lights

/* calendar = the book's calendar (Math 7-6): the days 1..days in rows of seven under Sun..Sat (Arabic: the Arabic day names, the week runs from the RIGHT); item {days:31, gaps:[21,25,28,30], options:[..]}: the gaps are empty, the child fills them in
   order with the number buttons (a wrong number shakes). */
function mCalendar(box,q,s,run){
  const gaps=q.gaps, days=q.days||31, ar=isAr(); q.hush=1; q.word=q.word||gaps.join(', ');
  const heads=ar?['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const t=el('div','qmcal'+(ar?' rtl':'')); heads.forEach(h=>t.append(el('span','qmch',h))); const cells={};
  for(let d=1;d<=days;d++){ const g=gaps.includes(d), c=el('div','qmcd'+(g?' gap':''),`<b>${g?'':d}</b>`); t.append(c); cells[d]=c; }
  box.append(t); let g=0; cells[gaps[0]].classList.add('cur');
  q.hush=1; mHelp(box,()=>gaps[g]!=null&&cells[gaps[g]].classList.contains('gap')?cells[gaps[g]]:null,()=>gaps[g]);
  mPad(box,mShuffle(q.options),(v)=>{ if(v!==gaps[g]) return false; const c=cells[gaps[g]]; $('b',c).textContent=v; c.classList.remove('cur','gap'); c.classList.add('got'); blip(560+g*60,.05); g++;
    if(g<gaps.length) cells[gaps[g]].classList.add('cur'); else qxWin(t,q,1600); return true; });
}
QM.calendar={sheet:'box', bulb:0, draw:mCalendar};
QM.numline={sheet:'box', bulb:0, draw:mNumline};
QM.bond={sheet:'box', bulb:0, draw:mBond};
QM.bigger={sheet:'box', draw:mBigger, help:(q,w)=>{ const v=q.find==='smaller'?Math.min(...q.nums):Math.max(...q.nums); return $$('.qmbig .qch',w).filter(b=>+b.dataset.v===v); }};
QM.count={sheet:'box', draw:mCount, help:(q,w)=>$$('.qmn',w).filter(b=>b.getAttribute('aria-label')===String(q.n)).slice(0,1)};   // Help (keypad mode): the right number lights; typed mode has its own bulb (qxWrite)
// shade = the book's "Color the same number of things" (performance book): the picture of n things on top, a row of empty circles under it; the child taps circles to colour them,
// the star comes when exactly n are coloured (one tap more than n = shake, that circle stays empty; tap a coloured one to take it back). item {img "x.png#n" + group:true | img + n, n, slots (circles, default 10), audio, word}
function mShade(box,q,s,run){
  q.hush=1; const its=q.items||[q], slots=s.slots||10, scene=s.scene, done=its.map(()=>false);
  const wrap=el('div','qshd'+(scene?' scene':'')); wrap.style.setProperty('--n',its.length); { const nn=its.length, cc=nn<=3?nn:(nn===4?2:3), P=(k,v)=>wrap.style.setProperty(k,v); P('--cp',scene?1:cc); P('--rp',scene?1:Math.ceil(nn/cc)); P('--cl',scene?1:Math.min(nn,5)); P('--rl',1); }   // portrait: up to 3 per row; landscape: all in one row (css/math.css)
  if(scene){ const im=new Image(); im.src=R_Q(scene); im.alt=''; im.className='qshdscene'; wrap.append(im); }
  const rows=el('div','qshdrows'); wrap.append(rows);
  its.forEach((it,ix)=>{
    const card=el('div','qshdc'); const n=it.n;
    const pic=new Image(); pic.alt=''; pic.className='qshdpic';
    if(scene) pic.src=R_Q(it.icon); else if(it.group) pic.src=R_Q(it.img); else cpicMake(new URL(R_Q(it.img),location.href).href,n).then(u=>{ pic.src=u; });
    if(!scene) pic.addEventListener('load',()=>{ if(pic.naturalWidth) pic.style.width='calc('+(pic.naturalWidth/260).toFixed(3)+' * var(--zs-cell))'; });   /* every object = the SAME size on every page: the composed picture is scaled by the one cell token, never fitted to a box */
    const pw=el('div','qshdp'); pw.append(pic);
    const row=el('div','qshdcirc'); row.dataset.n=n;
    for(let i=0;i<slots;i++){ const b=el('button','qcirc'); b.setAttribute('aria-label','circle '+(i+1)); row.append(b);
      b.addEventListener('click',()=>{ if(qz.busy||q.solved||done[ix]) return;
        if(b.classList.contains('on')){ b.classList.remove('on'); return; }
        if($$('.qcirc.on',row).length>=n) return qxBad(b);
        b.classList.add('on'); { const k=$$('.qcirc.on',row).length, f=typeof mathNumSrc==='function'?mathNumSrc(k):''; vStop(); if(f) playFile(f).catch(()=>{}); else blip(520+k*40,.05); } /*    each circle says its number aloud (the count) */
        if($$('.qcirc.on',row).length===n){ done[ix]=true; row.classList.add('ok'); celebrate(row); if(done.every(Boolean)) setTimeout(()=>qxWin(wrap,q,1600),700); else if(it.audio) setTimeout(()=>playFile(R_Q(it.audio)).catch(()=>{}),700); } /*    the right count celebrates at once, then the answer is said */ }); }
    card.append(pw,row); rows.append(card); });
  box.append(wrap);
}
QM.shade={sheet:'box', onePage:1, draw:mShade, help:(q,w)=>{ const r=$$('.qshdcirc',w).find(x=>!x.classList.contains('ok')); return r?$$('.qcirc',r).filter((b,i)=>i<+r.dataset.n):[]; }};
// shadebond = the performance book's "Color the given number, then count the remaining uncoloured circles and write the number inside the box" (Math 1-4 p.10 q5): ONE question on ONE page:
// the number bond (whole over the given part n and an empty box) + a row of empty circles. Step 1 the child colours exactly n circles; step 2 (the keypad appears) he writes the remaining number in the empty box.
// item {whole:5, n:3, slots:5, audio, word}
function mShadeBond(box,q,s,run){
  const n=q.n, whole=q.whole, ans=whole-n, slots=q.slots||whole; q.hush=1; q.word=q.word||`${mW(n)} and ${mW(ans)} make ${mW(whole)}`;
  const t=el('div','qmbond box'); t.innerHTML=`<svg viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M50 20 L22 44 M50 20 L78 44"/></svg>`;
  const mk=(cls,v)=>{ const c=el('div','qmb '+cls+(v==null?' gap':''),`<b>${v==null?'':v}</b>`); t.append(c); return c; };
  mk('top',whole); mk(isAr()?'r':'l',n); const target=mk(isAr()?'l':'r',null);
  const row=el('div','qmcirc'); let stage=1;
  for(let i=0;i<slots;i++){ const b=el('button','qcirc'); b.setAttribute('aria-label','circle '+(i+1)); row.append(b);
    b.addEventListener('click',()=>{ if(qz.busy||q.solved||stage!==1) return;
      if(b.classList.contains('on')){ b.classList.remove('on'); return; }
      if($$('.qcirc.on',row).length>=n) return qxBad(b);
      b.classList.add('on'); { const k=$$('.qcirc.on',row).length, f=typeof mathNumSrc==='function'?mathNumSrc(k):''; vStop(); if(f) playFile(f).catch(()=>{}); else blip(520+k*40,.05); } /*    each circle says its number aloud (the count) */
      if($$('.qcirc.on',row).length===n){ stage=2; target.classList.add('cur'); mPad(box,mKeys(Math.max(whole,10)),(v)=>{ if(v!==ans) return false; $('b',target).textContent=v; target.classList.remove('cur','gap'); target.classList.add('got'); qxWin(t,q,1600); return true; }); } }); }
  box.append(t,row);
}
QM.shadebond={sheet:'box', draw:mShadeBond, help:(q,w)=>{ const off=$$('.qmcirc .qcirc:not(.on)',w); if($$('.qmcirc .qcirc.on',w).length<q.n) return off.slice(0,1); return $$('.qmn',w).filter(b=>b.getAttribute('aria-label')===String(q.whole-q.n)).slice(0,1); }};   // Help: the next circle, then the right number
QM.mwrite={sheet:'box', own:1, draw:mWrite, help:(q,w)=>{ if(q.stage===2) return $$('.mwchips .qch',w).filter(b=>+b.dataset.k===q.then.answer); const n=qxNext($('.mwline .qxw',w)); return n?$$('.mwkeys .qmn',w).filter(b=>b.dataset.v===arDb(n.textContent)):[]; }};


/* clock = the clock models (Arabic book unit 8, "قراءة الساعة"): ONE widget (clockWidget) used by the questions (QM.clock) and by the weekly papers (exam atom {t:"clock"}).
   item {h:6, m:0|30, mode, ask, options}:
     "set"  : the child sets BOTH hands for h:m (short hand = hours, long hand = minutes). He taps the clock where the selected hand must point; right = the hand stays (and the other hand is selected), wrong = shake.
     "long" : the short hand is already drawn; the child sets only the LONG hand ("نرسم العقرب الطويل").
     "read" : the clock shows h:m; the child picks the time from "options" (time words) — default 4 options made from h and m.
   The hour hand is checked to 15 degrees (half hours sit between two numbers), the minute hand to 30 degrees (the numbers). The numbers are DOM text, so math-ar shows Arabic-Indic digits like everywhere else. */
function clockTime(h,m){ return m===30?(isAr()?`الساعة ${h} ونصف`:`${h}:30`):(isAr()?`الساعة ${h}`:`${h} o'clock`); }
function clockWidget(o){
  const NS='http://www.w3.org/2000/svg', mode=o.mode||'set', h=o.h, m=o.m||0, hrA=((h%12)*30+m/2)%360, mnA=(m*6)%360;
  const w=el('div','clkw clk-'+mode), svg=document.createElementNS(NS,'svg'); svg.setAttribute('viewBox','0 0 200 200'); svg.setAttribute('class','clkface'); w.append(svg);
  const add=(tag,at,txt)=>{ const e=document.createElementNS(NS,tag); Object.keys(at).forEach(k=>e.setAttribute(k,at[k])); if(txt!=null) e.textContent=txt; svg.append(e); return e; };
  add('circle',{cx:100,cy:100,r:94,fill:'#fff',stroke:'#3a2a1a','stroke-width':5});
  for(let i=0;i<60;i++){ const a=i*6*Math.PI/180, big=i%5===0, r1=big?82:86; add('line',{x1:100+Math.sin(a)*r1,y1:100-Math.cos(a)*r1,x2:100+Math.sin(a)*90,y2:100-Math.cos(a)*90,stroke:'#3a2a1a','stroke-width':big?2.4:1}); }
  for(let i=1;i<=12;i++){ const a=i*30*Math.PI/180; add('text',{x:100+Math.sin(a)*68,y:100-Math.cos(a)*68+1,'text-anchor':'middle','dominant-baseline':'central','font-size':19,'font-weight':800,fill:'#3a2a1a','font-family':'inherit'},String(i)); }
  const hand=(len,wd,col,cls)=>add('line',{x1:100,y1:100,x2:100,y2:100-len,stroke:col,'stroke-width':wd,'stroke-linecap':'round',class:'clkh '+cls,style:'display:none'});
  const hr=hand(46,9,'#E0412C','clk-hr'), mn=hand(70,5.5,'#2E7DD1','clk-mn'); add('circle',{cx:100,cy:100,r:6,fill:'#3a2a1a'});
  const aim=add('circle',{cx:100,cy:100,r:7,fill:'#FFC94A',stroke:'#3a2a1a','stroke-width':2,style:'display:none'});
  const put=(e,a)=>{ e.setAttribute('transform',`rotate(${a} 100 100)`); e.style.display=''; };
  const st={hr:mode==='long'||mode==='read',mn:mode==='read',sel:mode==='long'?'mn':'hr',done:false};
  if(mode==='long'||mode==='read') put(hr,hrA); if(mode==='read') put(mn,mnA);
  const chips=el('div','clkchips'); w.append(chips);
  const mk=(k,t)=>{ const b=el('button','clkchip',t); b.dataset.k=k; b.onclick=()=>{ if(st.done) return; st.sel=k; sync(); }; chips.append(b); return b; };
  let bh,bm; if(mode==='set'){ bh=mk('hr',isAr()?'العقرب القصير (الساعات)':'Short hand (hours)'); bm=mk('mn',isAr()?'العقرب الطويل (الدقائق)':'Long hand (minutes)'); }
  const sync=()=>{ if(bh){ bh.classList.toggle('on',st.sel==='hr'); bh.classList.toggle('ok',st.hr); bm.classList.toggle('on',st.sel==='mn'); bm.classList.toggle('ok',st.mn); } };
  sync();
  const finish=()=>{ st.done=true; w.classList.add('clkdone'); o.onDone&&o.onDone(); };
  if(mode==='read'){
    const ops=o.options||[], row=el('div','clkopts'); w.append(row);
    ops.forEach(t=>{ const b=el('button','clkchip clkopt',t); b.onclick=()=>{ if(st.done) return; if(t!==o.answer){ o.onWrong&&o.onWrong(b); return; } b.classList.add('ok'); finish(); }; row.append(b); });
    chips.hidden=true;
  } else {
    svg.addEventListener('pointerdown',e=>{ if(st.done) return; const r=svg.getBoundingClientRect(), sx=200/r.width, dx=(e.clientX-r.left)*sx-100, dy=(e.clientY-r.top)*sx-100; if(Math.hypot(dx,dy)<14) return;
      const a=(Math.atan2(dx,-dy)*180/Math.PI+360)%360, k=st.sel; if(st[k]) return;
      const snap=k==='mn'?30:15, s=(Math.round(a/snap)*snap)%360, tgt=k==='mn'?mnA:hrA;
      if(s!==tgt){ o.onWrong&&o.onWrong(svg); return; }
      put(k==='mn'?mn:hr,tgt); st[k]=true; blip(640,.05); const other=k==='mn'?'hr':'mn'; if(mode==='set'&&!st[other]) st.sel=other; sync();
      if(st.hr&&st.mn) finish(); }); }
  w.hint=()=>{ if(st.done) return null; if(mode==='read'){ const b=$$('.clkopt',w).find(x=>x.textContent===o.answer); if(b){ b.classList.add('peek'); return ()=>b.classList.remove('peek'); } return null; }
    const k=st.sel, a=(k==='mn'?mnA:hrA)*Math.PI/180, r=k==='mn'?70:46; aim.setAttribute('cx',100+Math.sin(a)*r); aim.setAttribute('cy',100-Math.cos(a)*r); aim.style.display=''; return ()=>{ aim.style.display='none'; }; };
  return w;
}
function mClockOptions(h,m){ const set=new Set([clockTime(h,m)]); [[h,m===30?0:30],[h%12+1,m],[(h+10)%12+1,m],[(h+4)%12+1,m===30?0:30]].forEach(([a,b])=>{ if(set.size<4) set.add(clockTime(a,b)); }); return mShuffle([...set]); }
function mClock(box,q,s,run){
  q.hush=1; q.word=q.word||q.ask||s.task||''; const mode=q.mode||'set';
  const w=el('div','mclock'); box.append(w);
  if(q.ask){ const p=el('p','clkask',''); p.append(document.createTextNode(q.ask)); if(q.askAudio||q.ask){ const sp=el('button','qsay clkspk',SAY_LN); sp.setAttribute('aria-label','Listen'); sp.onclick=()=>qSay(); p.append(sp); box._after=()=>{ if(qAuto(q)) return qSay(); }; } w.append(p); }   // the question's own speaker sits INSIDE its line (it used to be a separate row above that took room and nobody knew what it was: Ahmed 2026-11-14)
  const opts=q.options||(mode==='read'?mClockOptions(q.h,q.m||0):null), ans=q.answer||clockTime(q.h,q.m||0);
  const wr=mode==='write';   // "write": the clock is shown (both hands) and the child TYPES the time in letter order ("8 o'clock", "half past 8"; Arabic "الساعة 8 ونصف"), the Help bulb shows the next letter, no choices (Ahmed 2026-11-20)
  const cw=clockWidget({h:q.h,m:q.m||0,mode:wr?'read':mode,options:wr?[]:opts,answer:ans,onWrong:t=>qxBad(t),onDone:()=>qxWin(w,q,1600)}); w.append(cw); q.clockEl=cw;
  if(wr){ $$('.clkopts',cw).forEach(x=>x.hidden=true); qxWrite(box,q,s,run,q.text); return; }
  const hb=helpBtn('qxhelp qmhelp'); let undo=null; hb.onclick=()=>{ if(qz.busy||q.solved) return; if(undo) undo(); undo=cw.hint(); setTimeout(()=>{ if(undo){ undo(); undo=null; } },1800); }; qHelpHost(hb);
}
QM.clock={sheet:'box', noword:1, bulb:0, draw:mClock};

/* mxlearn = the Lesson-tab EXPLANATION page of a math lesson (the tables of js/math-explain.js: number table / bond table / number line), shown INSIDE the unified question page
   (header zone + label place + centred active area). Content comes from LESSON.math (rows | bonds | line). It PLAYS BY ITSELF when the page opens (every row in order, like the original Listen); a tap on a row hears it alone. Done when every row was heard. */
function mxLearn(box,q,s,run){
  q.hush=1; q.word=' '; const M=LESSON.math||{}, B=M.bonds, LN=M.line, ROWS=LN?LN.rows:(B?B.rows:(M.rows||[])), heard=new Set(); mx.all++; mx.hook=i=>{ heard.add(i); };
  const scene=el('div','scene pics mx mxin'); let rows=[];
  /* the side rail of this page: Listen (play) / Stop + Restart, like the other animated lessons (Ahmed 2026-12-04: Numbers 6 to 10, Compare numbers and the other explanation pages had none) */
  let startFn=null; const rail=on=>{ if(!scene.isConnected||run!==qz.run) return; listenRail({on,stop:stopAll,play:again,again}); };
  const stopAll=()=>{ mx.all++; mx.run++; vStop(); $$('.mxin .on').forEach(x=>x.classList.remove('on')); $$('.mxin .mxline').forEach(x=>{ x.classList.remove('mxplay'); $$('.mxarrow',x).forEach(a=>a.parentNode.removeChild(a)); }); rail(false); };
  const again=()=>{ stopAll(); setTimeout(()=>{ if(startFn&&scene.isConnected&&run===qz.run) startFn(); },60); };
  window.mxQrail=rail; $('#lesson').classList.add('qrail'); setTimeout(()=>rail(false),0);
  const fin=()=>{ if(!q.solved&&heard.size>=ROWS.length){ q.solved=true; setTimeout(()=>{ if(run===qz.run) qxWin(scene,q,900,true); },900); } };
  const tap=(b,r,i)=>b.addEventListener('click',e=>{ if(e.isTrusted) mx.all++; heard.add(i); b.classList.add('heard'); mxSay(r,b).then(()=>{ if(run===qz.run) fin(); }); });
  if(LN){
    const line=el('div','mxline'); const end=(c,o)=>{ const b=el('button','mxend '+c,`${o.img?`<img src="${o.img}" alt="">`:''}<b>${o.word}</b>`); b.addEventListener('click',e=>{ if(e.isTrusted) mx.all++; mxSay(o,b); }); return b; };
    const stones=el('div','mxstones'); ROWS.forEach((r,i)=>{ const b=el('button','mxstone',`<b>${r.n}</b>`); b.style.background=MX_STONE[i]; b.style.setProperty('--k',i+1); b.setAttribute('aria-label',r.word); tap(b,r,i); stones.append(b); });
    const cap=el('button','mxcap',`<span>${LN.text}</span><i class="mxsay">${SAY_LN}</i>`); cap.addEventListener('click',e=>{ if(e.isTrusted) mx.all++; mxSay({audio:LN.textAudio},cap); });
    line.append(end('sm',LN.small),stones,end('bg',LN.big),cap); scene.append(line);
    box.append(scene);
    if(unlocked){ line.classList.add('mxplay'); $$('.mxend,.mxstone,.mxcap',line).forEach(x=>x.classList.remove('show')); }   // sound already allowed: hide now, the animation fills it in; sound still blocked: the whole picture stays shown until the first tap / Listen   // nothing of the picture is visible before the animation starts (it used to flash the whole picture first)
    startFn=()=>mxAnim().then(()=>{ if(run===qz.run) fin(); });
    whenSound(()=>setTimeout(()=>{ if(run!==qz.run||!scene.isConnected) return; startFn(); },450));
    return;
  }
  const grid=el('div','mxgrid'); grid.style.setProperty('--n',ROWS.length); scene.append(grid);
  ROWS.forEach((r,i)=>{ const b=B?mxBondRow(r,B.whole):el('button','mxrow',`<span class="mxdots"><img src="${mDots(r.n)}" alt=""></span><b class="mxnum">${r.n}</b><span class="mxword">${r.word}</span><i class="mxsay">${SAY_LN}</i>`);
    tap(b,r,i); grid.append(b); rows.push(b); });
  box.append(scene);
  startFn=async()=>{ rail(true); await mxSeq(rows); rail(false); };
  whenSound(()=>setTimeout(()=>{ if(run!==qz.run||!scene.isConnected) return; startFn(); },450));
}
QM.mxlearn={sheet:'box', own:1, noword:1, bulb:0, draw:mxLearn};
