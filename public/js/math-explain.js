/* MATH lesson EXPLAIN tab (lesson.json "type": "math", "math": {rows:[{n, word, audio}]}) — the book's number table: red dots, the number, its word.
   One row per number; tap a row to hear the word (the speaker sits beside the word). Done (star) when every row was heard.
   The dots are drawn by mDots() (quiz-math.js), so no picture files. */
const mx={run:0,all:0,heard:{}};
window.mathStop=()=>{ mx.all++; mx.run++; };   // core.js stopVoice: leaving the lesson/tab ends the running animation/sequence (its timers and queued clips see a new token and quit)
const mxHeard=()=>mx.heard[LESSON.id]=mx.heard[LESSON.id]||{};
function mxMark(i,row){ const h=mxHeard(); h[i]=1; row.classList.add('heard'); if(inQ()){ if(mx.hook) mx.hook(i); return; } /* inside the question frame the page itself counts */ carFrac(Object.keys(h).length/(LESSON.math.bonds||LESSON.math.line||LESSON.math).rows.length); }
// the star comes only after the last row's sound has finished
function mxDone(){ if(inQ()) return; if(Object.keys(mxHeard()).length>=(LESSON.math.bonds||LESSON.math.line||LESSON.math).rows.length) award(LESSON.id,'read'); }
// "What makes N?" rows: while the sentence is said the dots pop in one by one (the CSS delay puts them at the word "make")
function mxPop(btn,on){ $$('.mxbond.pop').forEach(x=>x.classList.remove('pop')); if(on&&btn.classList.contains('mxbond')){ void btn.offsetWidth; btn.classList.add('pop'); } }
async function mxSay(r,btn){ vStop(); const run=++mx.run; btn.classList.add('on'); mxPop(btn,true); try{ await playFile((r.n!=null&&mathNumSrc(r.n))||r.audio); }catch(e){} if(run===mx.run){ btn.classList.remove('on'); setTimeout(()=>{ if(run===mx.run) mxPop(btn,false); },400); if(!btn.classList.contains('mxcap')) mxDone(); } }   // the sentence under the stones only says itself (it never ends the lesson / opens the star)
// "What makes N?" table: M.bonds = {whole:8, rows:[{a:1,b:7,audio}]}: red + blue dots in a frame, "1 and 7 make 8" (tap = the sentence is said)
function mxBondDots(a,b,bAt){ const R=5,s=40,n=a+b,rows=Math.ceil(n/R),W=Math.min(n,R)*s, flip=typeof isAr==='function'&&isAr();   // the red dots (a) come WITH the first number and the blue dots (b) WITH the second: each colour appears together (--dl = when its number is said); Arabic is mirrored: red at the right (front), like the red number
  const c=Array.from({length:n},(_,k)=>{ const x=(k%R)*s+s/2; return `<circle class="mxd" style="--dl:${k<a?0:(bAt||.6)}s" cx="${flip?W-x:x}" cy="${Math.floor(k/R)*s+s/2}" r="17" fill="${k<a?'#E0412C':'#2A7FD8'}" stroke="#5A3418" stroke-width="3"/>`; }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${rows*s}" preserveAspectRatio="xMidYMid meet">${c}</svg>`; }
function mxBondRow(r,whole){ return el('button','mxrow mxbond',`<span class="mxdots">${mxBondDots(r.a,r.b,r.bAt)}</span><span class="mxeq"><b class="r">${r.a}</b><i>${(LESSON.math.bonds||{}).and||'and'}</i><b class="b">${r.b}</b></span><span class="mxmk">${(LESSON.math.bonds||{}).mk||'make'} <b>${whole}</b></span><i class="mxsay">${SAY_LN}</i>`); }
// number line (M.line = {rows:[{n,word,audio}], small:{img,word,audio}, big:{...}, text, textAudio}): coloured stones 1..10, mouse = Smallest, elephant = Biggest; tap = said
const MX_STONE=['#E0412C','#2A7FD8','#F2B321','#2FA8A0','#8A5CC9','#F08A2C','#3FA34D','#D8396B','#E0412C','#8A5CC9'];
function showMathLine(){
  const L=LESSON.math.line, h=mxHeard(); stage.innerHTML=''; mx.run++;
  const scene=el('div','scene pics mx'), box=el('div','mxline'); const bind=(b,r,mark)=>{ b.addEventListener('click',e=>{ if(e.isTrusted) mx.all++; if(mark!=null) mxMark(mark,b); mxSay(r,b); }); return b; };
  const end=(c,o)=>bind(el('button','mxend '+c,`${o.img?`<img src="${o.img}" alt="">`:''}<b>${o.word}</b>`),o);
  const stones=el('div','mxstones'); L.rows.forEach((r,i)=>{ const b=bind(el('button','mxstone'+(h[i]?' heard':''),`<b>${r.n}</b>`),r,i); b.style.background=MX_STONE[i]; b.style.setProperty('--k',i+1);   /* the stones grow from 1 to 10 (small -> big) */ b.setAttribute('aria-label',r.word); stones.append(b); });
  const cap=bind(el('button','mxcap',`<span>${L.text}</span><i class="mxsay">${SAY_LN}</i>`),{audio:L.textAudio});
  box.append(end('sm',L.small),stones,end('bg',L.big),cap); scene.append(box); stage.append(scene); carFrac(Object.keys(h).length/L.rows.length);
  mxPlayRail(false,mxAnim); mxAuto(mxAnim);
  if(typeof bookTag==='function') bookTag();
}

/* Listen on the number line = a timed story (Ahmed 2026-11-12): mouse appears with "Smallest", stones 1..10 appear one by one with their number,
   elephant appears with "Biggest", then while the sentence is said an arrow is drawn left -> right above the numbers (one arrow per row of stones;
   on tall screens the two rows share the sentence time). Data only: audio and words come from LESSON.math.line. A tap on anything stops it. */
async function mxAnim(){
  const L=LESSON.math.line, box=$('.mxline'); if(!box) return; vStop(); const tok=++mx.all; mx.run++;
  const clean=()=>box.querySelectorAll('.mxarrow').forEach(a=>a.parentNode.removeChild(a));
  clean(); $$('.mxline .on').forEach(x=>x.classList.remove('on'));
  const sm=$('.mxend.sm'), bg=$('.mxend.bg'), stones=$$('.mxstone'), cap=$('.mxcap');
  box.classList.add('mxplay'); [sm,bg,...stones,cap].forEach(x=>x.classList.remove('show'));
  const live=()=>tok===mx.all, wait=ms=>new Promise(r=>setTimeout(r,ms));
  const say=async(a)=>{ try{ await playFile(a); }catch(e){} };
  mxPlayRail(true,mxAnim);
  const stop=()=>{ box.classList.remove('mxplay'); clean(); };
  await wait(250); if(!live()) return stop();
  sm.classList.add('show'); await say(L.small.audio); if(!live()) return stop(); await wait(250);
  for(let i=0;i<stones.length;i++){ if(!live()) return stop(); stones[i].classList.add('show'); await say(L.rows[i].audio); mxMark(i,stones[i]); await wait(120); }
  if(!live()) return stop(); await wait(150);
  bg.classList.add('show'); await say(L.big.audio); if(!live()) return stop(); await wait(300);
  cap.classList.add('show');
  const bb=box.getBoundingClientRect(), rows=[];
  stones.forEach(s=>{ const r=s.getBoundingClientRect(); let g=rows.find(x=>Math.abs(x.cy-(r.top+r.height/2))<r.height*.6); if(!g) rows.push(g={cy:r.top+r.height/2,top:r.top,l:r.left,r:r.right}); g.top=Math.min(g.top,r.top); g.l=Math.min(g.l,r.left); g.r=Math.max(g.r,r.right); });
  const done=say(L.textAudio);
  let ms=2900; for(let k=0;k<30&&!(vs.src&&vs.src.buffer);k++) await wait(30); if(vs.src&&vs.src.buffer) ms=vs.src.buffer.duration*1000;   // the sentence's real length (library clip or file)
  const dur=Math.max(600,ms*.92)/rows.length;
  const arrows=rows.map(g=>{ const a=el('div','mxarrow',`<svg viewBox="0 0 100 20" preserveAspectRatio="none"><line x1="2" y1="10" x2="90" y2="10" stroke="#fff" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="M82 2 L98 10 L82 18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`);
    a.style.cssText=`left:${g.l-bb.left}px;width:${g.r-g.l}px;top:${g.top-bb.top-28}px;--d:${dur}ms`; box.append(a); return a; });
  for(const a of arrows){ if(!live()) break; void a.offsetWidth; a.classList.add('draw'); await wait(dur); }
  await done; if(!live()) return stop();
  box.classList.remove('mxplay'); clean(); mxDone(); mxPlayRail(false,mxAnim);
  mxNext(tok);
}
// the listening lesson starts by itself when the student enters it (Ahmed 2026-11-21); whenSound waits for the first tap where the browser blocks sound; a tap before it starts cancels it
function mxAuto(go){ const id=LESSON&&LESSON.id, st=stage.firstChild, t=mx.all; whenSound(()=>setTimeout(()=>{ if(!LESSON||LESSON.id!==id||tab!=='read'||!st||!st.isConnected||t!==mx.all) return; go(); },350)); }
function showMathExplain(){
  if(LESSON.math.line) return showMathLine();
  const M=LESSON.math, h=mxHeard(); stage.innerHTML=''; mx.run++;
  const B=M.bonds, ROWS=B?B.rows:M.rows;
  const scene=el('div','scene pics mx'), grid=el('div','mxgrid'); grid.style.setProperty('--n',ROWS.length);
  scene.append(grid);
  ROWS.forEach((r,i)=>{ const b=B?mxBondRow(r,B.whole):el('button','mxrow'+(h[i]?' heard':''),
    `<span class="mxdots"><img src="${mDots(r.n)}" alt=""></span><b class="mxnum">${r.n}</b><span class="mxword">${r.word}</span><i class="mxsay">${SAY_LN}</i>`);
    if(B&&h[i]) b.classList.add('heard'); b.setAttribute('aria-label',B?`${r.a} and ${r.b} make ${B.whole}`:r.word); b.addEventListener('click',e=>{ if(e.isTrusted) mx.all++; mxMark(i,b); mxSay(r,b); }); grid.append(b); });
  stage.append(scene); carFrac(Object.keys(h).length/ROWS.length);
  mxPlayRail(false,mxAll); mxAuto(mxAll);
  if(typeof bookTag==='function') bookTag();
}
// Listen (the big green button): every row in order, each one after the last has finished; a tap on a row stops the sequence
// the page is read to its end by itself: on to the next slide, which reads by itself (unless the child interrupted: a tap, Pause, or his own slide move)
function mxNext(tok){ if(inQ()||tab!=='read'||rd.slideAuto===false||rd.page>=nPages()) return; setTimeout(()=>{ if(tok===mx.all&&tab==='read'&&!inQ()&&rd.slideAuto!==false) readGo(1,true); },900); }
async function mxSeq(els){ vStop(); const tok=++mx.all; for(const r of els){ if(tok!==mx.all) return; r.click(); await new Promise(x=>setTimeout(x,120)); while(tok===mx.all&&r.classList.contains('on')) await new Promise(x=>setTimeout(x,80)); await new Promise(x=>setTimeout(x,200)); } return tok; }
// the Listen button turns into Pause while the sound plays and back to Listen when it ends or is stopped (Ahmed 2026-11-16)
function mxPlayRail(on,go){ if(inQ()){ if(window.mxQrail) window.mxQrail(on); return; } setRail([on?{kind:'stop',icon:'pause',label:tr('Pause'),click:()=>{ rd.slideAuto=false; mx.all++; mx.run++; vStop(); mxPlayRail(false,go); }}:{kind:'go',icon:'play',label:tr('Listen'),click:()=>{ rd.slideAuto=true; go(); }},...mxTool()]); }
const mxAll=async()=>{ mxPlayRail(true,mxAll); const tk=await mxSeq($$('.mxgrid .mxrow')); if($('.mxgrid')) mxPlayRail(false,mxAll); if(tk) mxNext(tk); };

const mxTool=()=>LESSON.tool?[{kind:'tool',icon:'arcs',label:toolName(LESSON.tool),click:()=>toolOpen(LESSON.toolN)}]:[];
